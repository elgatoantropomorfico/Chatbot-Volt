import { prisma } from '../config/database';
import {
  DEFAULT_UNIBERA_BASE,
  DEFAULT_UNIBERA_WHITELIST,
  UniberaWebScraperService,
  type WhitelistEntry,
} from './unibera-web-scraper.service';

const MAX_RUNS_KEPT = 80;

export type SyncTrigger = 'cron' | 'manual' | 'system';

export class WebSyncService {
  static defaultWhitelist(): WhitelistEntry[] {
    return DEFAULT_UNIBERA_WHITELIST;
  }

  static async ensureContext(tenantId: string, opts?: { enabled?: boolean; baseUrl?: string }) {
    const existing = await prisma.tenantWebContext.findUnique({ where: { tenantId } });
    if (existing) {
      if (opts?.enabled !== undefined && existing.enabled !== opts.enabled) {
        return prisma.tenantWebContext.update({
          where: { tenantId },
          data: { enabled: opts.enabled },
        });
      }
      return existing;
    }
    return prisma.tenantWebContext.create({
      data: {
        tenantId,
        enabled: opts?.enabled ?? true,
        sourceBaseUrl: opts?.baseUrl || DEFAULT_UNIBERA_BASE,
        whitelistJson: DEFAULT_UNIBERA_WHITELIST,
      },
    });
  }

  static async getStatus(tenantId: string) {
    const ctx = await prisma.tenantWebContext.findUnique({ where: { tenantId } });
    const lastRun = await prisma.webSyncRun.findFirst({
      where: { tenantId },
      orderBy: { startedAt: 'desc' },
    });
    return { context: ctx, lastRun };
  }

  static async listRuns(tenantId: string, limit = 30) {
    const take = Math.min(Math.max(limit, 1), 100);
    return prisma.webSyncRun.findMany({
      where: { tenantId },
      orderBy: { startedAt: 'desc' },
      take,
    });
  }

  static async runForTenant(
    tenantId: string,
    opts: { triggeredBy: SyncTrigger; userId?: string | null },
  ) {
    const ctx = await this.ensureContext(tenantId, { enabled: true });
    if (!ctx.enabled && opts.triggeredBy === 'cron') {
      return { skipped: true as const, reason: 'disabled' };
    }

    const run = await prisma.webSyncRun.create({
      data: {
        tenantId,
        triggeredBy: opts.triggeredBy,
        triggeredByUserId: opts.userId || null,
        status: 'running',
        contentHashBefore: ctx.contentHash,
      },
    });

    try {
      const whitelist = (Array.isArray(ctx.whitelistJson)
        ? ctx.whitelistJson
        : DEFAULT_UNIBERA_WHITELIST) as WhitelistEntry[];

      const scrape = await UniberaWebScraperService.scrape({
        baseUrl: ctx.sourceBaseUrl || DEFAULT_UNIBERA_BASE,
        whitelist,
      });

      const unchanged = !!ctx.contentHash && ctx.contentHash === scrape.contentHash;
      let status: 'success' | 'partial' | 'skipped_no_changes' =
        scrape.pagesFailed > 0 ? 'partial' : 'success';
      if (unchanged && scrape.pagesFailed === 0) {
        status = 'skipped_no_changes';
      }

      const errorSummary =
        scrape.pagesFailed > 0
          ? scrape.pageDetails
              .filter((p) => !p.ok)
              .map((p) => `${p.path}: ${p.error || 'fail'}`)
              .join('; ')
              .slice(0, 500)
          : null;

      if (!unchanged) {
        await prisma.tenantWebContext.update({
          where: { tenantId },
          data: {
            enabled: true,
            webContextMarkdown: scrape.markdown,
            webCatalogJson: scrape.catalog,
            contentHash: scrape.contentHash,
            lastSyncedAt: new Date(),
            lastSyncStatus: status,
            lastSyncError: errorSummary,
            lastTriggeredBy: opts.triggeredBy,
          },
        });
      } else {
        await prisma.tenantWebContext.update({
          where: { tenantId },
          data: {
            lastSyncedAt: new Date(),
            lastSyncStatus: status,
            lastSyncError: errorSummary,
            lastTriggeredBy: opts.triggeredBy,
          },
        });
      }

      const finished = await prisma.webSyncRun.update({
        where: { id: run.id },
        data: {
          finishedAt: new Date(),
          status,
          pagesFetched: scrape.pagesFetched,
          pagesChanged: unchanged ? 0 : scrape.pagesOk,
          pdfsFound: scrape.pdfsFound,
          contentHashAfter: scrape.contentHash,
          errorSummary,
          detailsJson: {
            pagesOk: scrape.pagesOk,
            pagesFailed: scrape.pagesFailed,
            unchanged,
            pages: scrape.pageDetails,
            pdfs: scrape.catalog.pdfs,
          },
        },
      });

      await this.trimRuns(tenantId);
      return { skipped: false as const, run: finished, unchanged };
    } catch (err: any) {
      const msg = (err?.message || String(err)).slice(0, 500);
      const failed = await prisma.webSyncRun.update({
        where: { id: run.id },
        data: {
          finishedAt: new Date(),
          status: 'failed',
          errorSummary: msg,
        },
      });
      await prisma.tenantWebContext.update({
        where: { tenantId },
        data: {
          lastSyncedAt: new Date(),
          lastSyncStatus: 'failed',
          lastSyncError: msg,
          lastTriggeredBy: opts.triggeredBy,
        },
      });
      await this.trimRuns(tenantId);
      return { skipped: false as const, run: failed, unchanged: false, error: msg };
    }
  }

  static async runAllEnabledCron() {
    const contexts = await prisma.tenantWebContext.findMany({
      where: { enabled: true },
      select: { tenantId: true },
    });
    const results: Array<{ tenantId: string; status: string; error?: string }> = [];
    for (const c of contexts) {
      try {
        const r = await this.runForTenant(c.tenantId, { triggeredBy: 'cron' });
        if (r.skipped) {
          results.push({ tenantId: c.tenantId, status: 'skipped' });
        } else {
          results.push({ tenantId: c.tenantId, status: r.run.status });
        }
      } catch (err: any) {
        results.push({
          tenantId: c.tenantId,
          status: 'failed',
          error: err?.message || String(err),
        });
      }
    }
    return results;
  }

  private static async trimRuns(tenantId: string) {
    const old = await prisma.webSyncRun.findMany({
      where: { tenantId },
      orderBy: { startedAt: 'desc' },
      skip: MAX_RUNS_KEPT,
      select: { id: true },
    });
    if (old.length === 0) return;
    await prisma.webSyncRun.deleteMany({
      where: { id: { in: old.map((r) => r.id) } },
    });
  }
}
