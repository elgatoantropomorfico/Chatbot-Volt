import crypto from 'crypto';
import { prisma } from '../config/database';
import { ZohoService } from './zoho.service';
import { LeadProfileService } from './lead-profile.service';
import { fuzzyMatchPicklist, PicklistOption } from '../utils/fuzzy-match';
import {
  buildConversationNoteTitle,
  isZohoFallbackLastName,
  normalizePhoneDigits,
  parseWhatsAppProfileName,
  resolveZohoLastName,
  ZOHO_FALLBACK_LAST_NAME,
  ZOHO_NOTE_MAX_CHARS,
  type ZohoReviewReason,
} from '../utils/zoho-wa-name';

const LOCK_TTL_MS = 90_000;

/**
 * Corte para batch automático (cron / "Correr parcial ahora").
 * Solo conversaciones con actividad del cliente en o después de esta fecha (Córdoba 2026-12-14 00:00).
 * Los casos anteriores se cargan solo a mano desde Leads (Zoho · Parcial / Cerrado).
 */
export const ZOHO_AUTO_SYNC_CUTOFF = new Date('2026-12-14T03:00:00.000Z'); // 00:00 ART

export type ZohoSyncMode = 'closed' | 'partial';

export class ZohoSyncService {
  /**
   * Sync latest conversation. `mode` optional:
   * - explicit 'closed' | 'partial' from panel buttons
   * - if omitted, auto: closed when ready, else partial
   */
  static async syncLeadToZoho(
    leadId: string,
    tenantId: string,
    modeOverride?: ZohoSyncMode,
  ): Promise<{ action: 'created' | 'updated' | 'skipped'; zohoContactId?: string; mode?: ZohoSyncMode }> {
    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) throw new Error('Lead not found');

    const conversation = await prisma.conversation.findFirst({
      where: { leadId, tenantId },
      orderBy: { updatedAt: 'desc' },
    });
    if (!conversation) {
      throw new Error('No conversation found for lead');
    }

    const mode: ZohoSyncMode =
      modeOverride ||
      (LeadProfileService.isReadyForZoho(lead as any) ? 'closed' : 'partial');

    return this.syncConversationToZoho({
      tenantId,
      conversationId: conversation.id,
      mode,
    });
  }

  /**
   * Sync one conversation → Contacts + Note + tags (Parcial/Cerrado).
   * Tenant-gated by active zoho_crm integration. No historical backfill.
   */
  static async syncConversationToZoho(params: {
    tenantId: string;
    conversationId: string;
    mode: ZohoSyncMode;
  }): Promise<{ action: 'created' | 'updated' | 'skipped'; zohoContactId?: string; mode?: ZohoSyncMode }> {
    const { tenantId, conversationId, mode } = params;

    const integration = await prisma.integration.findFirst({
      where: { tenantId, type: 'zoho_crm', status: 'active' },
    });
    if (!integration) {
      throw new Error(`No active Zoho integration for tenant ${tenantId}`);
    }

    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, tenantId },
      include: {
        lead: true,
        messages: { orderBy: { createdAt: 'asc' }, take: 500 },
      },
    });
    if (!conversation) throw new Error('Conversation not found');

    const lead = conversation.lead;

    // Closed contact must not be degraded by a late partial
    if (mode === 'partial' && conversation.zohoSyncKind === 'closed') {
      console.log(`⏭️ Skip partial: conversation ${conversationId} already closed in Zoho`);
      return { action: 'skipped', zohoContactId: lead.zohoContactId || undefined, mode };
    }

    // Soft lock against concurrent daily/closed races
    const now = Date.now();
    if (
      conversation.zohoSyncLockAt &&
      now - conversation.zohoSyncLockAt.getTime() < LOCK_TTL_MS
    ) {
      await this.markReview(conversation.id, lead.id, 'LOCK_HELD', 'Sync lock held');
      return { action: 'skipped', mode };
    }
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { zohoSyncLockAt: new Date() },
    });

    const config = JSON.parse(integration.configEncrypted);
    const zoho = new ZohoService(config);

    try {
      const history = this.formatHistory(conversation.messages);
      const historyHash = crypto.createHash('md5').update(history).digest('hex');

      if (
        conversation.zohoNoteId &&
        conversation.zohoHistoryHash === historyHash &&
        conversation.zohoSyncKind === (mode === 'closed' ? 'closed' : conversation.zohoSyncKind) &&
        mode === 'partial' &&
        conversation.zohoSyncStatus === 'synced'
      ) {
        console.log(`⏭️ Skip partial: history unchanged for ${conversationId}`);
        await this.clearLock(conversation.id);
        return { action: 'skipped', zohoContactId: lead.zohoContactId || undefined, mode };
      }

      if (history.length > ZOHO_NOTE_MAX_CHARS) {
        await this.markReview(
          conversation.id,
          lead.id,
          'NOTE_TOO_LONG',
          `Note length ${history.length} > ${ZOHO_NOTE_MAX_CHARS}`,
        );
        return { action: 'skipped', mode };
      }

      // Resolve / create contact
      const resolved = await this.resolveOrCreateContact({
        zoho,
        lead,
        tenantId,
        mode,
      });

      if (resolved.kind === 'review') {
        await this.markReview(conversation.id, lead.id, resolved.reason, resolved.message);
        return { action: 'skipped', mode };
      }

      let { zohoContactId, action } = resolved;

      // Update mapped fields (never blank existing Zoho data with empties)
      const payload = await this.buildPayload(lead, tenantId, mode);
      if (Object.keys(payload).length > 0) {
        try {
          await zoho.updateContact(zohoContactId, payload);
        } catch (err: any) {
          // ID stale en Volt → limpiar y re-resolver por teléfono
          if (ZohoService.isInvalidIdError(err)) {
            console.warn(`⚠️ Zoho contact id inválido ${zohoContactId} — re-resolviendo`);
            await prisma.lead.update({
              where: { id: lead.id },
              data: { zohoContactId: null },
            });
            lead.zohoContactId = null;
            const again = await this.resolveOrCreateContact({
              zoho,
              lead,
              tenantId,
              mode,
            });
            if (again.kind === 'review') {
              await this.markReview(conversation.id, lead.id, again.reason, again.message);
              return { action: 'skipped', mode };
            }
            zohoContactId = again.zohoContactId;
            action = again.action;
            if (Object.keys(payload).length > 0) {
              await zoho.updateContact(zohoContactId, payload);
            }
          } else {
            throw err;
          }
        }
      }

      // Note create / update
      const noteTitle = buildConversationNoteTitle(conversation.id);
      let noteId = conversation.zohoNoteId;
      if (noteId) {
        try {
          await zoho.updateNote(noteId, { title: noteTitle, content: history || '(sin mensajes)' });
        } catch {
          // Nota vieja inválida → crear otra
          noteId = await zoho.createNote({
            zohoContactId,
            title: noteTitle,
            content: history || '(sin mensajes)',
          });
        }
      } else {
        noteId = await zoho.createNote({
          zohoContactId,
          title: noteTitle,
          content: history || '(sin mensajes)',
        });
      }

      // Tags
      await this.applyTags(zoho, zohoContactId, mode, conversation.id, lead.id);

      const syncHash = LeadProfileService.calculateSyncHash(lead);
      await prisma.$transaction([
        prisma.conversation.update({
          where: { id: conversation.id },
          data: {
            zohoNoteId: noteId,
            zohoSyncKind: mode === 'closed' ? 'closed' : 'partial',
            zohoSyncStatus: 'synced',
            zohoHistoryHash: historyHash,
            zohoLastSyncAt: new Date(),
            zohoLastError: null,
            zohoReviewReason: null,
            zohoSyncLockAt: null,
          },
        }),
        prisma.lead.update({
          where: { id: lead.id },
          data: {
            zohoContactId,
            zohoSyncStatus: 'synced',
            zohoLastSyncAt: new Date(),
            zohoLastError: null,
            zohoSyncHash: syncHash,
            zohoReviewReason: null,
          },
        }),
      ]);

      console.log(
        `✅ Zoho ${mode} sync conversation=${conversationId} contact=${zohoContactId} note=${noteId} action=${action}`,
      );
      return { action, zohoContactId, mode };
    } catch (err: any) {
      const errorMsg = err.response?.data
        ? JSON.stringify(err.response.data)
        : err.message || 'Unknown error';
      const reason: ZohoReviewReason | null =
        err.code === 'TAGS_MISSING' ? 'TAGS_MISSING' : null;

      console.error(`❌ Zoho sync failed conversation=${conversationId}:`, errorMsg.slice(0, 300));

      await prisma.conversation.update({
        where: { id: conversation.id },
        data: {
          zohoSyncStatus: reason ? 'needs_review' : 'error',
          zohoLastError: errorMsg.slice(0, 500),
          zohoReviewReason: reason,
          zohoSyncLockAt: null,
        },
      });
      await prisma.lead.update({
        where: { id: lead.id },
        data: {
          zohoSyncStatus: reason ? 'needs_review' : 'error',
          zohoLastError: errorMsg.slice(0, 500),
          zohoReviewReason: reason,
        },
      });

      throw new Error(`Zoho sync failed: ${errorMsg}`);
    }
  }

  /** Cordoba calendar day key YYYY-MM-DD */
  static cordobaDayKey(d = new Date()): string {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Argentina/Cordoba',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(d);
    const get = (t: string) => parts.find((p) => p.type === t)?.value || '';
    return `${get('year')}-${get('month')}-${get('day')}`;
  }

  /** True if a finished cron run already exists today (Cordoba) for this tenant. */
  static async hasCronRunToday(tenantId: string): Promise<boolean> {
    const dayKey = this.cordobaDayKey();
    // Approx window: last 36h then filter by Cordoba day (avoids TZ math in SQL)
    const since = new Date(Date.now() - 36 * 60 * 60 * 1000);
    const runs = await prisma.zohoSyncRun.findMany({
      where: {
        tenantId,
        triggeredBy: 'cron',
        startedAt: { gte: since },
        status: { not: 'running' },
      },
      select: { startedAt: true },
    });
    return runs.some((r) => this.cordobaDayKey(r.startedAt) === dayKey);
  }

  static async listRuns(tenantId: string, limit = 30) {
    return prisma.zohoSyncRun.findMany({
      where: { tenantId },
      orderBy: { startedAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 100),
    });
  }

  static maskPhone(phone: string | null | undefined): string {
    if (!phone) return '—';
    const d = phone.replace(/\D/g, '');
    if (d.length < 4) return '***';
    return `***${d.slice(-4)}`;
  }

  /**
   * Run partial batch for one tenant and persist a detailed ZohoSyncRun log.
   */
  static async runPartialBatchForTenant(params: {
    tenantId: string;
    triggeredBy: 'cron' | 'manual';
    triggeredByUserId?: string | null;
  }): Promise<{
    runId: string;
    status: string;
    candidates: number;
    synced: number;
    skipped: number;
    errors: number;
    needsReview: number;
  }> {
    const { tenantId, triggeredBy, triggeredByUserId } = params;

    const run = await prisma.zohoSyncRun.create({
      data: {
        tenantId,
        triggeredBy,
        triggeredByUserId: triggeredByUserId || null,
        status: 'running',
      },
    });

    const details: Array<Record<string, any>> = [];
    let synced = 0;
    let skipped = 0;
    let errors = 0;
    let needsReview = 0;

    try {
      // Solo actividad post-corte: backlog viejo queda para carga manual en panel
      const conversations = await prisma.conversation.findMany({
        where: {
          tenantId,
          zohoSyncKind: { not: 'closed' },
          lastCustomerMessageAt: { gte: ZOHO_AUTO_SYNC_CUTOFF },
          OR: [
            { zohoSyncStatus: { in: ['pending', 'error', 'needs_review'] } },
            { zohoSyncKind: 'partial' },
            { zohoSyncKind: 'none' },
          ],
        },
        orderBy: { updatedAt: 'desc' },
        take: 200,
        select: { id: true, leadId: true, zohoSyncKind: true, zohoSyncStatus: true, zohoHistoryHash: true },
      });

      for (const conv of conversations) {
        const lead = await prisma.lead.findUnique({ where: { id: conv.leadId } });
        const base = {
          conversationId: conv.id,
          leadId: conv.leadId,
          phoneMasked: this.maskPhone(lead?.phone),
          beforeKind: conv.zohoSyncKind,
          beforeStatus: conv.zohoSyncStatus,
        };

        if (!lead?.phone) {
          skipped += 1;
          details.push({ ...base, result: 'skipped', reason: 'NO_PHONE' });
          continue;
        }

        const mode: ZohoSyncMode =
          LeadProfileService.isReadyForZoho(lead as any) &&
          !isZohoFallbackLastName(lead.lastName)
            ? 'closed'
            : 'partial';

        try {
          const result = await this.syncConversationToZoho({
            tenantId,
            conversationId: conv.id,
            mode,
          });

          const after = await prisma.conversation.findUnique({
            where: { id: conv.id },
            select: {
              zohoSyncKind: true,
              zohoSyncStatus: true,
              zohoNoteId: true,
              zohoReviewReason: true,
              zohoLastError: true,
            },
          });

          if (after?.zohoSyncStatus === 'needs_review') {
            needsReview += 1;
            details.push({
              ...base,
              mode,
              result: 'needs_review',
              reason: after.zohoReviewReason || 'REVIEW',
              detail: after.zohoLastError?.slice(0, 200),
              zohoContactId: result.zohoContactId || lead.zohoContactId || null,
              noteId: after.zohoNoteId || null,
            });
          } else if (result.action === 'skipped') {
            skipped += 1;
            details.push({
              ...base,
              mode,
              result: 'skipped',
              reason: 'UNCHANGED_OR_LOCKED_OR_ALREADY_CLOSED',
              zohoContactId: result.zohoContactId || lead.zohoContactId || null,
              noteId: after?.zohoNoteId || null,
            });
          } else {
            synced += 1;
            details.push({
              ...base,
              mode,
              result: result.action,
              afterKind: after?.zohoSyncKind,
              afterStatus: after?.zohoSyncStatus,
              zohoContactId: result.zohoContactId || null,
              noteId: after?.zohoNoteId || null,
            });
          }
        } catch (err: any) {
          errors += 1;
          const after = await prisma.conversation.findUnique({
            where: { id: conv.id },
            select: { zohoSyncStatus: true, zohoReviewReason: true, zohoLastError: true, zohoNoteId: true },
          });
          if (after?.zohoSyncStatus === 'needs_review') needsReview += 1;
          details.push({
            ...base,
            mode,
            result: 'error',
            reason: after?.zohoReviewReason || 'SYNC_ERROR',
            detail: (after?.zohoLastError || err.message || 'error').slice(0, 240),
            noteId: after?.zohoNoteId || null,
          });
        }
      }

      const candidates = conversations.length;
      let status: 'success' | 'partial' | 'failed' | 'skipped' = 'success';
      if (candidates === 0) status = 'skipped';
      else if (errors > 0 && synced === 0 && needsReview === 0) status = 'failed';
      else if (errors > 0 || needsReview > 0) status = 'partial';

      const summary =
        candidates === 0
          ? `Sin candidatos post-corte (${ZOHO_AUTO_SYNC_CUTOFF.toISOString()}). El backlog anterior se carga a mano desde Leads.`
          : `Candidatos ${candidates} · sync ${synced} · skip ${skipped} · review ${needsReview} · error ${errors} · corte ${ZOHO_AUTO_SYNC_CUTOFF.toISOString().slice(0, 10)}`;

      await prisma.zohoSyncRun.update({
        where: { id: run.id },
        data: {
          finishedAt: new Date(),
          status,
          candidates,
          synced,
          skipped,
          errors,
          needsReview,
          summary,
          detailsJson: details,
        },
      });

      return { runId: run.id, status, candidates, synced, skipped, errors, needsReview };
    } catch (err: any) {
      await prisma.zohoSyncRun.update({
        where: { id: run.id },
        data: {
          finishedAt: new Date(),
          status: 'failed',
          summary: (err.message || 'Batch failed').slice(0, 500),
          detailsJson: details,
          errors: errors + 1,
        },
      });
      throw err;
    }
  }

  /**
   * Daily partial for all Zoho tenants. At most 1 cron pass per tenant per Cordoba day
   * (persisted via ZohoSyncRun — survives worker restarts).
   */
  static async runDailyPartialCron(): Promise<{
    tenants: number;
    ran: number;
    skippedAlreadyRan: number;
    totals: { synced: number; skipped: number; errors: number; needsReview: number };
  }> {
    const integrations = await prisma.integration.findMany({
      where: { type: 'zoho_crm', status: 'active' },
      select: { tenantId: true },
    });

    let ran = 0;
    let skippedAlreadyRan = 0;
    const totals = { synced: 0, skipped: 0, errors: 0, needsReview: 0 };

    for (const { tenantId } of integrations) {
      if (await this.hasCronRunToday(tenantId)) {
        skippedAlreadyRan += 1;
        continue;
      }
      const result = await this.runPartialBatchForTenant({
        tenantId,
        triggeredBy: 'cron',
      });
      ran += 1;
      totals.synced += result.synced;
      totals.skipped += result.skipped;
      totals.errors += result.errors;
      totals.needsReview += result.needsReview;
    }

    return { tenants: integrations.length, ran, skippedAlreadyRan, totals };
  }

  // ── internals ───────────────────────────────────────────────────

  private static formatHistory(
    messages: Array<{ direction: string; text: string; createdAt: Date }>,
  ): string {
    if (!messages.length) return '';
    return messages
      .map((m) => {
        const who = m.direction === 'inbound' ? 'Cliente' : 'Bot';
        const ts = m.createdAt.toISOString();
        return `[${ts}] ${who}: ${m.text || ''}`.trimEnd();
      })
      .join('\n');
  }

  private static async buildPayload(
    lead: Record<string, any>,
    tenantId: string,
    mode: ZohoSyncMode,
  ): Promise<Record<string, any>> {
    const fieldConfigs = await prisma.zohoFieldConfig.findMany({
      where: { tenantId, isActive: true },
      orderBy: { sortOrder: 'asc' },
    });

    const payload: Record<string, any> = {};

    for (const fc of fieldConfigs) {
      const zohoField = fc.zohoField;
      const options = (fc.optionsJson as unknown as PicklistOption[]) || [];

      if (fc.fixedValue) {
        // Fixed values only on create-ish full sync; still send on closed.
        // On partial, skip inventing Fuente/Fecha if contact already exists — still OK to send once.
        if (fc.fixedValue === '__TODAY__') {
          if (mode === 'closed' || !lead.zohoContactId) {
            payload[zohoField] = new Date().toISOString().split('T')[0];
          }
        } else if (mode === 'closed' || !lead.zohoContactId) {
          payload[zohoField] = fc.fixedValue;
        }
        continue;
      }

      let rawValue = lead[fc.localKey];

      // Enrich names from WA profile when missing (create path)
      if ((fc.localKey === 'firstName' || fc.localKey === 'lastName') && !rawValue) {
        const parsed = parseWhatsAppProfileName(lead.whatsappProfileName);
        if (parsed) {
          if (fc.localKey === 'firstName' && parsed.firstName) rawValue = parsed.firstName;
          if (fc.localKey === 'lastName' && parsed.lastName) rawValue = parsed.lastName;
        }
      }

      // Alta parcial sin apellido: Zoho igual exige Last_Name
      if (
        fc.localKey === 'lastName' &&
        mode === 'partial' &&
        !lead.zohoContactId &&
        (!rawValue || isZohoFallbackLastName(String(rawValue)))
      ) {
        rawValue = ZOHO_FALLBACK_LAST_NAME;
      }

      if (rawValue === undefined || rawValue === null || rawValue === '') continue;

      if ((fc.fieldType === 'picklist' || fc.fieldType === 'multi_select') && options.length > 0) {
        payload[zohoField] = fuzzyMatchPicklist(String(rawValue), options) || rawValue;
      } else {
        payload[zohoField] = rawValue;
      }
    }

    if (mode === 'partial' && lead.phone && !payload.Mobile) {
      payload.Mobile = lead.phone;
    }
    if (mode === 'partial' && !lead.zohoContactId && !payload.Last_Name) {
      payload.Last_Name = ZOHO_FALLBACK_LAST_NAME;
    }

    return payload;
  }

  private static async resolveOrCreateContact(params: {
    zoho: ZohoService;
    lead: any;
    tenantId: string;
    mode: ZohoSyncMode;
  }): Promise<
    | { kind: 'ok'; zohoContactId: string; action: 'created' | 'updated' }
    | { kind: 'review'; reason: ZohoReviewReason; message: string }
  > {
    const { zoho, lead, mode } = params;

    if (lead.zohoContactId) {
      return { kind: 'ok', zohoContactId: lead.zohoContactId, action: 'updated' };
    }

    const phone = lead.phone;
    if (!phone) {
      return { kind: 'review', reason: 'MISSING_LAST_NAME', message: 'No phone on lead' };
    }

    let hits = await zoho.searchContacts(phone);
    // Also try digits-normalized variants if none
    if (hits.length === 0) {
      const digits = normalizePhoneDigits(phone);
      if (digits && digits !== phone) {
        hits = await zoho.searchContacts(digits);
      }
    }

    if (hits.length > 1) {
      return {
        kind: 'review',
        reason: 'MULTI_MATCH',
        message: `Multiple Zoho contacts for phone (${hits.length})`,
      };
    }

    if (hits.length === 1) {
      await prisma.lead.update({
        where: { id: lead.id },
        data: { zohoContactId: hits[0].id },
      });
      return { kind: 'ok', zohoContactId: hits[0].id, action: 'updated' };
    }

    // No contact — need Last_Name to create
    let lastName = lead.lastName as string | null | undefined;
    let firstName = lead.firstName as string | null | undefined;
    if (!lastName || !firstName) {
      const parsed = parseWhatsAppProfileName(lead.whatsappProfileName);
      if (parsed) {
        firstName = firstName || parsed.firstName;
        lastName = lastName || parsed.lastName;
      }
    }

    // Closed sigue pidiendo apellido real. Parcial crea igual con SIN APELLIDO.
    if (mode === 'closed' && (!lastName || isZohoFallbackLastName(lastName))) {
      return {
        kind: 'review',
        reason: 'MISSING_LAST_NAME',
        message: 'Closed sync requires a real Last_Name',
      };
    }

    if (mode === 'closed' && !LeadProfileService.isReadyForZoho({ ...lead, firstName, lastName })) {
      return {
        kind: 'review',
        reason: 'MISSING_LAST_NAME',
        message: 'Closed sync requires phone+name+email+offer',
      };
    }

    const lastNameForZoho =
      mode === 'partial' ? resolveZohoLastName(lastName) : String(lastName).trim();

    const payload = await this.buildPayload(
      { ...lead, firstName, lastName: lastNameForZoho },
      params.tenantId,
      mode,
    );
    if (!payload.Last_Name) payload.Last_Name = lastNameForZoho;
    if (!payload.First_Name && firstName) payload.First_Name = firstName;
    if (!payload.Mobile && phone) payload.Mobile = phone;

    try {
      const zohoContactId = await zoho.createContact(payload);
      await prisma.lead.update({
        where: { id: lead.id },
        data: { zohoContactId },
      });
      return { kind: 'ok', zohoContactId, action: 'created' };
    } catch (err: any) {
      // Email (u otro unique) ya existe → reusar ese Contact
      if (ZohoService.isDuplicateDataError(err)) {
        const existingId = ZohoService.extractRecordIdFromError(err);
        if (existingId) {
          console.warn(`⚠️ Zoho DUPLICATE_DATA → reusando contact ${existingId}`);
          await prisma.lead.update({
            where: { id: lead.id },
            data: { zohoContactId: existingId },
          });
          return { kind: 'ok', zohoContactId: existingId, action: 'updated' };
        }
      }
      throw err;
    }
  }

  private static async applyTags(
    zoho: ZohoService,
    zohoContactId: string,
    mode: ZohoSyncMode,
    conversationId: string,
    leadId: string,
  ): Promise<void> {
    const { parcial, cerrado } = zoho.resolveChatbotTags();

    if (mode === 'closed') {
      // Add Cerrado first; only then remove Parcial
      await zoho.addTagsToContact(zohoContactId, [cerrado.name]);
      try {
        await zoho.removeTagsFromContact(zohoContactId, [parcial.name]);
      } catch (err: any) {
        await this.markReview(
          conversationId,
          leadId,
          'TAG_RECONCILE',
          `Cerrado applied; failed removing Parcial: ${err.message}`,
        );
      }
      return;
    }

    // Partial: never re-apply Parcial if lead already has a closed-synced conversation
    const hasClosedConv = await prisma.conversation.findFirst({
      where: { leadId, zohoSyncKind: 'closed' },
      select: { id: true },
    });
    if (hasClosedConv) {
      console.log(`⏭️ Skip Parcial tag: lead ${leadId} already has closed conversation`);
      return;
    }

    await zoho.addTagsToContact(zohoContactId, [parcial.name]);
  }

  private static async markReview(
    conversationId: string,
    leadId: string,
    reason: ZohoReviewReason,
    message: string,
  ) {
    console.warn(`⚠️ Zoho needs_review conv=${conversationId} reason=${reason}`);
    await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        zohoSyncStatus: 'needs_review',
        zohoReviewReason: reason,
        zohoLastError: message.slice(0, 500),
        zohoSyncLockAt: null,
      },
    });
    await prisma.lead.update({
      where: { id: leadId },
      data: {
        zohoSyncStatus: 'needs_review',
        zohoReviewReason: reason,
        zohoLastError: message.slice(0, 500),
      },
    });
  }

  private static async clearLock(conversationId: string) {
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { zohoSyncLockAt: null },
    });
  }
}
