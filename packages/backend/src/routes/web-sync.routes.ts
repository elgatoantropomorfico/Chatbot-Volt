import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { prisma } from '../config/database';
import { requireRole } from '../middleware/roles';
import { WebSyncService } from '../services/web-sync.service';
import { DEFAULT_UNIBERA_BASE, DEFAULT_UNIBERA_WHITELIST } from '../services/unibera-web-scraper.service';

function assertTenantAccess(user: { role: string; tenantId?: string | null }, tenantId: string) {
  if (user.role === 'superadmin') return true;
  return user.tenantId === tenantId;
}

export async function webSyncRoutes(app: FastifyInstance) {
  // Status + last run
  app.get('/:tenantId/status', {
    preHandler: [requireRole('superadmin', 'tenant_admin')],
  }, async (request: FastifyRequest<{ Params: { tenantId: string } }>, reply: FastifyReply) => {
    const user = request.user;
    const { tenantId } = request.params;
    if (!assertTenantAccess(user, tenantId)) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId }, select: { id: true, name: true } });
    if (!tenant) return reply.status(404).send({ error: 'Tenant not found' });

    const { context, lastRun } = await WebSyncService.getStatus(tenantId);
    return reply.send({
      tenant,
      defaults: {
        baseUrl: DEFAULT_UNIBERA_BASE,
        whitelist: DEFAULT_UNIBERA_WHITELIST,
      },
      context,
      lastRun,
    });
  });

  // Historial
  app.get('/:tenantId/runs', {
    preHandler: [requireRole('superadmin', 'tenant_admin')],
  }, async (request: FastifyRequest<{ Params: { tenantId: string }; Querystring: { limit?: string } }>, reply: FastifyReply) => {
    const user = request.user;
    const { tenantId } = request.params;
    if (!assertTenantAccess(user, tenantId)) {
      return reply.status(403).send({ error: 'Forbidden' });
    }
    const limit = request.query.limit ? parseInt(request.query.limit, 10) : 30;
    const runs = await WebSyncService.listRuns(tenantId, Number.isFinite(limit) ? limit : 30);
    return reply.send({ runs });
  });

  // Enable / configure
  app.post('/:tenantId/enable', {
    preHandler: [requireRole('superadmin', 'tenant_admin')],
  }, async (request: FastifyRequest<{ Params: { tenantId: string } }>, reply: FastifyReply) => {
    const user = request.user;
    const { tenantId } = request.params;
    if (!assertTenantAccess(user, tenantId)) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    const body = z.object({
      enabled: z.boolean().optional().default(true),
      baseUrl: z.string().url().optional(),
    }).safeParse(request.body || {});

    if (!body.success) {
      return reply.status(400).send({ error: 'Validation failed', details: body.error.flatten() });
    }

    const context = await WebSyncService.ensureContext(tenantId, {
      enabled: body.data.enabled,
      baseUrl: body.data.baseUrl,
    });
    if (body.data.baseUrl && context.sourceBaseUrl !== body.data.baseUrl) {
      const updated = await prisma.tenantWebContext.update({
        where: { tenantId },
        data: {
          enabled: body.data.enabled,
          sourceBaseUrl: body.data.baseUrl,
        },
      });
      return reply.send({ context: updated });
    }
    return reply.send({ context });
  });

  // Manual sync
  app.post('/:tenantId/run', {
    preHandler: [requireRole('superadmin', 'tenant_admin')],
  }, async (request: FastifyRequest<{ Params: { tenantId: string } }>, reply: FastifyReply) => {
    const user = request.user;
    const { tenantId } = request.params;
    if (!assertTenantAccess(user, tenantId)) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId }, select: { id: true } });
    if (!tenant) return reply.status(404).send({ error: 'Tenant not found' });

    // Ensure enabled before manual run
    await WebSyncService.ensureContext(tenantId, { enabled: true });

    const result = await WebSyncService.runForTenant(tenantId, {
      triggeredBy: 'manual',
      userId: user.userId,
    });

    if (result.skipped) {
      return reply.send({ skipped: true, reason: result.reason });
    }

    const { context } = await WebSyncService.getStatus(tenantId);
    return reply.send({
      skipped: false,
      unchanged: result.unchanged,
      run: result.run,
      context,
      error: 'error' in result ? result.error : undefined,
    });
  });
}
