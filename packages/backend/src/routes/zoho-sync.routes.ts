import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../config/database';
import { requireRole } from '../middleware/roles';
import { ZohoSyncService, ZOHO_AUTO_SYNC_CUTOFF } from '../services/zoho-sync.service';

function assertTenantAccess(user: { role: string; tenantId?: string | null }, tenantId: string) {
  if (user.role === 'superadmin') return true;
  return user.tenantId === tenantId;
}

export async function zohoSyncRoutes(app: FastifyInstance) {
  // Historial de pasadas (cron / manual)
  app.get('/:tenantId/runs', {
    preHandler: [requireRole('superadmin', 'tenant_admin')],
  }, async (
    request: FastifyRequest<{ Params: { tenantId: string }; Querystring: { limit?: string } }>,
    reply: FastifyReply,
  ) => {
    const user = request.user;
    const { tenantId } = request.params;
    if (!assertTenantAccess(user, tenantId)) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    const integration = await prisma.integration.findFirst({
      where: { tenantId, type: 'zoho_crm' },
      select: { id: true, status: true },
    });
    if (!integration) {
      return reply.status(404).send({ error: 'Zoho integration not found for tenant' });
    }

    const limit = request.query.limit ? parseInt(request.query.limit, 10) : 30;
    const runs = await ZohoSyncService.listRuns(tenantId, Number.isFinite(limit) ? limit : 30);
    const cronToday = await ZohoSyncService.hasCronRunToday(tenantId);

    return reply.send({
      runs,
      meta: {
        cronToday,
        cordobaDay: ZohoSyncService.cordobaDayKey(),
        scheduleHint: '1×/día después de las 07:00 America/Argentina/Cordoba',
        autoSyncCutoff: ZOHO_AUTO_SYNC_CUTOFF.toISOString(),
        autoSyncCutoffNote:
          'Batch automático solo si lastCustomerMessageAt >= corte. Anteriores: botones Zoho en Leads.',
      },
    });
  });

  // Detalle de una pasada
  app.get('/:tenantId/runs/:runId', {
    preHandler: [requireRole('superadmin', 'tenant_admin')],
  }, async (
    request: FastifyRequest<{ Params: { tenantId: string; runId: string } }>,
    reply: FastifyReply,
  ) => {
    const user = request.user;
    const { tenantId, runId } = request.params;
    if (!assertTenantAccess(user, tenantId)) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    const run = await prisma.zohoSyncRun.findFirst({
      where: { id: runId, tenantId },
    });
    if (!run) return reply.status(404).send({ error: 'Run not found' });
    return reply.send({ run });
  });

  // Disparo manual del batch parcial (también deja log)
  app.post('/:tenantId/run-partial', {
    preHandler: [requireRole('superadmin', 'tenant_admin')],
  }, async (
    request: FastifyRequest<{ Params: { tenantId: string } }>,
    reply: FastifyReply,
  ) => {
    const user = request.user;
    const { tenantId } = request.params;
    if (!assertTenantAccess(user, tenantId)) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    const integration = await prisma.integration.findFirst({
      where: { tenantId, type: 'zoho_crm', status: 'active' },
    });
    if (!integration) {
      return reply.status(400).send({ error: 'Zoho integration inactive or missing' });
    }

    try {
      const result = await ZohoSyncService.runPartialBatchForTenant({
        tenantId,
        triggeredBy: 'manual',
        triggeredByUserId: (user as any).userId || null,
      });
      const run = await prisma.zohoSyncRun.findUnique({ where: { id: result.runId } });
      return reply.send({ result, run });
    } catch (err: any) {
      return reply.status(500).send({ error: err.message || 'Batch failed' });
    }
  });
}
