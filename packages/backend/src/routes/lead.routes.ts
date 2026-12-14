import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { prisma } from '../config/database';
import { requireRole } from '../middleware/roles';
import { ZohoSyncService } from '../services/zoho-sync.service';
import { PilotSyncService } from '../services/pilot-sync.service';
import { R2Service } from '../services/r2.service';

const updateLeadSchema = z.object({
  name: z.string().optional(),
  stage: z.enum(['nuevo', 'contactado', 'interesado', 'venta', 'perdido']).optional(),
  assignedUserId: z.string().nullable().optional(),
  firstName: z.string().nullable().optional(),
  lastName: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  dni: z.string().nullable().optional(),
  birthday: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  offerInterest: z.string().nullable().optional(),
  modalityInterest: z.string().nullable().optional(),
  periodInterest: z.string().nullable().optional(),
  customData: z.record(z.any()).optional(),
});

const createNoteSchema = z.object({
  content: z.string().min(1),
});

function getTenantFilter(user: any) {
  return user.role === 'superadmin' ? {} : { tenantId: user.tenantId! };
}

export async function leadRoutes(app: FastifyInstance) {
  // List leads
  app.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user;
    const query = request.query as { stage?: string; search?: string; page?: string; limit?: string };
    const page = parseInt(query.page || '1');
    const limit = parseInt(query.limit || '20');
    const skip = (page - 1) * limit;

    const where: any = { ...getTenantFilter(user) };
    if (query.stage) where.stage = query.stage;
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { fullName: { contains: query.search, mode: 'insensitive' } },
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search } },
      ];
    }

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        include: {
          assignedUser: { select: { id: true, email: true } },
          channel: { select: { id: true, displayPhone: true } },
          _count: { select: { conversations: true, notes: true } },
        },
        orderBy: { lastMessageAt: { sort: 'desc', nulls: 'last' } },
        skip,
        take: limit,
      }),
      prisma.lead.count({ where }),
    ]);

    return reply.send({ leads, total, page, limit, totalPages: Math.ceil(total / limit) });
  });

  // Get single lead with notes and recent conversations
  app.get('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const user = request.user;
    const lead = await (prisma as any).lead.findUnique({
      where: { id: request.params.id },
      include: {
        assignedUser: { select: { id: true, email: true } },
        channel: { select: { id: true, displayPhone: true, phoneNumberId: true } },
        notes: { orderBy: { createdAt: 'desc' }, take: 20 },
        photos: { orderBy: { createdAt: 'asc' } },
        requests: {
          orderBy: { createdAt: 'desc' },
          include: { photos: { orderBy: { createdAt: 'asc' } } },
        },
        conversations: {
          orderBy: { updatedAt: 'desc' },
          take: 5,
          include: { _count: { select: { messages: true } } },
        },
      },
    });

    if (!lead) return reply.status(404).send({ error: 'Lead not found' });
    if (user.role !== 'superadmin' && lead.tenantId !== user.tenantId) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    return reply.send({ lead });
  });

  // Update lead
  app.patch('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const body = updateLeadSchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ error: 'Validation failed', details: body.error.flatten() });
    }

    const existing = await prisma.lead.findUnique({ where: { id: request.params.id } });
    if (!existing) return reply.status(404).send({ error: 'Lead not found' });

    const user = request.user;
    if (user.role !== 'superadmin' && existing.tenantId !== user.tenantId) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    const { customData, birthday, ...rest } = body.data;
    const data: any = { ...rest };
    if (birthday !== undefined) {
      data.birthday = birthday ? new Date(`${birthday}T12:00:00`) : null;
    }
    if (customData) {
      const prev = (existing.customData as Record<string, any>) || {};
      data.customData = { ...prev, ...customData };
    }

    const lead = await prisma.lead.update({
      where: { id: request.params.id },
      data,
    });
    return reply.send({ lead });
  });

  // Add note to lead
  app.post('/:id/notes', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const body = createNoteSchema.safeParse(request.body);
    if (!body.success) {
      return reply.status(400).send({ error: 'Validation failed', details: body.error.flatten() });
    }

    const note = await prisma.leadNote.create({
      data: {
        leadId: request.params.id,
        authorId: request.user.userId,
        content: body.data.content,
      },
    });
    return reply.status(201).send({ note });
  });

  // Delete note from lead
  app.delete('/:id/notes/:noteId', async (request: FastifyRequest<{ Params: { id: string; noteId: string } }>, reply: FastifyReply) => {
    const { id, noteId } = request.params;
    const lead = await prisma.lead.findUnique({ where: { id } });
    if (!lead) return reply.status(404).send({ error: 'Lead not found' });

    const user = request.user;
    if (user.role !== 'superadmin' && lead.tenantId !== user.tenantId) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    const note = await prisma.leadNote.findFirst({ where: { id: noteId, leadId: id } });
    if (!note) return reply.status(404).send({ error: 'Note not found' });

    await prisma.leadNote.delete({ where: { id: noteId } });
    return reply.send({ message: 'Note deleted' });
  });

  // Delete lead (cascade: conversations, messages, notes)
  app.delete('/:id', {
    preHandler: [requireRole('superadmin', 'tenant_admin')],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const lead = await prisma.lead.findUnique({ where: { id } });
    if (!lead) return reply.status(404).send({ error: 'Lead not found' });

    const user = request.user;
    if (user.role !== 'superadmin' && lead.tenantId !== user.tenantId) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    // Best-effort: wipe Cloudflare R2 media for this lead before cascading the
    // DB delete. Failures here must not block deletion of the lead record.
    try {
      const r2Prefix = `${lead.tenantId}/${lead.id}/`;
      const removed = await R2Service.deleteByPrefix(r2Prefix);
      if (removed > 0) {
        console.log(`🧹 Removed ${removed} R2 object(s) for lead ${id}`);
      }
    } catch (err) {
      console.warn(`⚠️ R2 cleanup failed for lead ${id} (continuing with DB delete):`, err);
    }

    const [apptCount, convCount, reqCount] = await Promise.all([
      prisma.appointment.count({ where: { leadId: id } }),
      prisma.conversation.count({ where: { leadId: id } }),
      prisma.leadRequest.count({ where: { leadId: id } }),
    ]);

    await prisma.lead.delete({ where: { id } });
    console.log(
      `🗑️ Deleted lead ${id} — cascaded: ${convCount} conversations, ${reqCount} requests, ${apptCount} appointments`,
    );

    return reply.send({
      message: 'Lead deleted successfully',
      deleted: { appointments: apptCount, conversations: convCount, requests: reqCount },
    });
  });

  // Get lead photos
  app.get('/:id/photos', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const lead = await prisma.lead.findUnique({ where: { id: request.params.id } });
    if (!lead) return reply.status(404).send({ error: 'Lead not found' });

    const user = request.user;
    if (user.role !== 'superadmin' && lead.tenantId !== user.tenantId) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    const photos = await (prisma as any).leadPhoto.findMany({
      where: { leadId: lead.id },
      orderBy: { createdAt: 'asc' },
    });
    return reply.send({ photos });
  });

  // Manual Zoho sync for a lead — body.mode: 'closed' | 'partial' (default auto)
  app.post('/:id/sync-zoho', {
    preHandler: [requireRole('superadmin', 'tenant_admin')],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const body = (request.body || {}) as { mode?: string };
    const lead = await prisma.lead.findUnique({ where: { id } });
    if (!lead) return reply.status(404).send({ error: 'Lead not found' });

    const user = request.user;
    if (user.role !== 'superadmin' && lead.tenantId !== user.tenantId) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    const mode =
      body.mode === 'closed' || body.mode === 'partial' ? body.mode : undefined;

    try {
      const result = await ZohoSyncService.syncLeadToZoho(lead.id, lead.tenantId, mode);
      return reply.send({
        message: `Lead ${result.action} in Zoho (${result.mode})`,
        zohoContactId: result.zohoContactId,
        mode: result.mode,
      });
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // Manual Pilot CRM sync for a lead
  app.post('/:id/sync-pilot', {
    preHandler: [requireRole('superadmin', 'tenant_admin')],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const lead = await prisma.lead.findUnique({ where: { id } });
    if (!lead) return reply.status(404).send({ error: 'Lead not found' });

    const user = request.user;
    if (user.role !== 'superadmin' && lead.tenantId !== user.tenantId) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    try {
      const result = await PilotSyncService.syncLeadToPilot(lead.id, lead.tenantId);
      return reply.send({
        message: result.action === 'created' ? 'Lead creado en Pilot' : 'Lead ya existía en Pilot',
        pilotContactId: result.pilotContactId,
      });
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });
}
