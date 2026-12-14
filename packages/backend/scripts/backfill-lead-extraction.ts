/**
 * One-shot: re-extract lead fields from conversation history without Zoho writes.
 *
 * Use after relaxing Zoho extraction guards so DNI/modality/period/etc. that were
 * discarded while email (or another required) was missing get persisted.
 *
 * Examples:
 *   npx tsx scripts/backfill-lead-extraction.ts --tenant-id cmm8mflz3000spc48sc48dcud --dry-run
 *   npx tsx scripts/backfill-lead-extraction.ts --tenant-id cmm8mflz3000spc48sc48dcud --apply
 *   npx tsx scripts/backfill-lead-extraction.ts --lead-id cmxk9xv3400dnrz945154sjr5 --apply
 */
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { prisma } from '../src/config/database';
import { LeadExtractionService, ExtractedLeadData } from '../src/services/lead-extraction.service';
import { LeadProfileService } from '../src/services/lead-profile.service';

const IUDI_TENANT_ID = 'cmm8mflz3000spc48sc48dcud';

const TRACKED_KEYS = [
  'firstName',
  'lastName',
  'fullName',
  'email',
  'dni',
  'offerInterest',
  'modalityInterest',
  'periodInterest',
  'intentLevel',
] as const;

type Args = {
  tenantId: string;
  leadId?: string;
  dryRun: boolean;
  apply: boolean;
  limit?: number;
  messageTake: number;
  onlyIncomplete: boolean;
};

function parseArgs(argv: string[]): Args {
  const get = (flag: string) => {
    const i = argv.indexOf(flag);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const has = (flag: string) => argv.includes(flag);

  const tenantId = get('--tenant-id') || IUDI_TENANT_ID;
  const leadId = get('--lead-id');
  const limitRaw = get('--limit');
  const takeRaw = get('--message-take');
  const dryRun = has('--dry-run') || !has('--apply');
  const apply = has('--apply');

  if (has('--apply') && has('--dry-run')) {
    throw new Error('Use either --dry-run or --apply, not both');
  }

  return {
    tenantId,
    leadId,
    dryRun: apply ? false : dryRun,
    apply,
    limit: limitRaw ? Number(limitRaw) : undefined,
    messageTake: takeRaw ? Number(takeRaw) : 80,
    onlyIncomplete: !has('--all-leads'),
  };
}

function snapshotLead(lead: Record<string, any>) {
  const out: Record<string, any> = {};
  for (const k of TRACKED_KEYS) out[k] = lead[k] ?? null;
  return out;
}

function nonEmpty(v: unknown): boolean {
  return v !== null && v !== undefined && String(v).trim() !== '';
}

function diffFields(
  before: Record<string, any>,
  extracted: ExtractedLeadData,
): { wouldFill: Record<string, any>; skipped: string[] } {
  const wouldFill: Record<string, any> = {};
  const skipped: string[] = [];

  for (const k of TRACKED_KEYS) {
    const next = (extracted as any)[k];
    if (!nonEmpty(next)) continue;
    const prev = before[k];
    if (k === 'intentLevel') {
      if (next !== prev) wouldFill[k] = next;
      continue;
    }
    if (k === 'offerInterest' || k === 'modalityInterest' || k === 'periodInterest') {
      if (next !== prev) wouldFill[k] = next;
      continue;
    }
    // name/email/dni: merge only fills empties
    if (!nonEmpty(prev)) wouldFill[k] = next;
    else skipped.push(`${k}(kept)`);
  }

  for (const [k, v] of Object.entries(extracted)) {
    if (TRACKED_KEYS.includes(k as any)) continue;
    if (!nonEmpty(v)) continue;
    wouldFill[`custom:${k}`] = v;
  }

  return { wouldFill, skipped };
}

function isIncompleteLead(lead: Record<string, any>): boolean {
  return (
    !nonEmpty(lead.email) ||
    !nonEmpty(lead.dni) ||
    !nonEmpty(lead.modalityInterest) ||
    !nonEmpty(lead.periodInterest) ||
    !nonEmpty(lead.offerInterest) ||
    !nonEmpty(lead.firstName) ||
    !nonEmpty(lead.lastName)
  );
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  console.log('Backfill lead extraction', {
    tenantId: args.tenantId,
    leadId: args.leadId || null,
    mode: args.apply ? 'APPLY' : 'DRY-RUN',
    messageTake: args.messageTake,
    onlyIncomplete: args.onlyIncomplete,
    limit: args.limit ?? null,
  });

  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY missing');
  }
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL missing');
  }

  const leads = await prisma.lead.findMany({
    where: {
      tenantId: args.tenantId,
      ...(args.leadId ? { id: args.leadId } : {}),
    },
    include: {
      conversations: {
        orderBy: { updatedAt: 'desc' },
        take: 3,
        include: {
          messages: {
            where: { direction: 'in' },
            orderBy: { createdAt: 'desc' },
            take: 1,
            select: { text: true, createdAt: true },
          },
        },
      },
    },
    orderBy: { updatedAt: 'desc' },
    ...(args.limit ? { take: args.limit } : {}),
  });

  const candidates = leads.filter((lead) => {
    if (args.onlyIncomplete && !isIncompleteLead(lead)) return false;
    const conv = lead.conversations.find((c) => c.messages.length > 0);
    return !!conv;
  });

  console.log(`Leads loaded: ${leads.length}; candidates: ${candidates.length}`);

  let scanned = 0;
  let withChanges = 0;
  let applied = 0;
  let errors = 0;

  for (const lead of candidates) {
    scanned++;
    const conversation = lead.conversations.find((c) => c.messages.length > 0)!;
    const latestMessage = conversation.messages[0].text || '(sin texto)';
    const before = snapshotLead(lead);

    try {
      const extracted = await LeadExtractionService.extract({
        tenantId: lead.tenantId,
        conversationId: conversation.id,
        leadId: lead.id,
        latestMessage,
        profileName: lead.whatsappProfileName || lead.name || null,
        messageTake: args.messageTake,
      });

      const { wouldFill, skipped } = diffFields(before, extracted);
      const changeCount = Object.keys(wouldFill).length;

      if (changeCount === 0) {
        console.log(`— ${lead.id} ${lead.name || lead.phone} → sin campos nuevos`);
        continue;
      }

      withChanges++;
      console.log(`★ ${lead.id} ${lead.name || lead.phone}`);
      console.log(`  before: ${JSON.stringify(before)}`);
      console.log(`  extract: ${JSON.stringify(extracted)}`);
      console.log(`  fill: ${JSON.stringify(wouldFill)}${skipped.length ? ` skip=${skipped.join(',')}` : ''}`);

      if (args.apply) {
        await LeadProfileService.mergeExtractedData(lead.id, extracted);
        applied++;
        console.log(`  ✓ merged`);
      }
    } catch (err: any) {
      errors++;
      console.error(`✗ ${lead.id}: ${err?.message || err}`);
    }

    // gentle pacing for OpenAI
    await new Promise((r) => setTimeout(r, 250));
  }

  console.log('\nSummary', {
    scanned,
    withChanges,
    applied: args.apply ? applied : 0,
    errors,
    mode: args.apply ? 'APPLY' : 'DRY-RUN',
  });

  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await prisma.$disconnect();
  process.exit(1);
});
