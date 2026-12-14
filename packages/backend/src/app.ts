import Fastify from 'fastify';
import cors from '@fastify/cors';
import { env } from './config/env';
import { authPlugin } from './plugins/auth';
import { authRoutes } from './routes/auth.routes';
import { tenantRoutes } from './routes/tenant.routes';
import { channelRoutes } from './routes/channel.routes';
import { userRoutes } from './routes/user.routes';
import { leadRoutes } from './routes/lead.routes';
import { conversationRoutes } from './routes/conversation.routes';
import { botSettingsRoutes } from './routes/bot-settings.routes';
import { webSyncRoutes } from './routes/web-sync.routes';
import { integrationRoutes } from './routes/integration.routes';
import { webhookRoutes } from './routes/webhook.routes';
import { saleRoutes } from './routes/sale.routes';
import { dashboardRoutes } from './routes/dashboard.routes';
import { offerRoutes } from './routes/offer.routes';
import { zohoFieldRoutes } from './routes/zoho-field.routes';
import { zohoSyncRoutes } from './routes/zoho-sync.routes';
import { pilotFieldRoutes } from './routes/pilot-field.routes';
import { leadFieldRoutes } from './routes/lead-field.routes';
import { leadRequestRoutes } from './routes/lead-request.routes';
import { bookingRoutes, bookingPublicRoutes } from './routes/booking.routes';
import { mercadopagoWebhookRoutes } from './routes/mercadopago-webhook.routes';

export async function buildApp() {
  const app = Fastify({
    logger: {
      transport:
        env.NODE_ENV === 'development'
          ? { target: 'pino-pretty', options: { colorize: true } }
          : undefined,
    },
  });

  // Plugins
  await app.register(cors, {
    origin: env.NODE_ENV === 'development' ? true : ['http://localhost:3000'],
    credentials: true,
  });

  await app.register(authPlugin);

  // Health check
  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  // Queue diagnostic endpoint
  app.get('/debug/queue', async () => {
    const { getMessageQueue } = await import('./queues/message.queue');
    const queue = getMessageQueue();
    const [waiting, active, failed, completed, delayed] = await Promise.all([
      queue.getWaitingCount(),
      queue.getActiveCount(),
      queue.getFailedCount(),
      queue.getCompletedCount(),
      queue.getDelayedCount(),
    ]);
    const failedJobs = await queue.getFailed(0, 5);
    const recentFailed = failedJobs.map(j => ({
      id: j.id,
      data: j.data,
      failedReason: j.failedReason,
      attemptsMade: j.attemptsMade,
      timestamp: j.timestamp,
    }));
    return { waiting, active, failed, completed, delayed, recentFailed };
  });

  // Public routes
  app.register(authRoutes, { prefix: '/api/auth' });
  app.register(webhookRoutes, { prefix: '/api/webhook' });
  app.register(mercadopagoWebhookRoutes, { prefix: '/api/webhooks' });
  app.register(bookingPublicRoutes, { prefix: '/api/booking' });

  // Protected routes
  app.register(async function protectedRoutes(instance) {
    instance.addHook('onRequest', instance.authenticate);

    instance.register(tenantRoutes, { prefix: '/api/tenants' });
    instance.register(channelRoutes, { prefix: '/api/channels' });
    instance.register(userRoutes, { prefix: '/api/users' });
    instance.register(leadRoutes, { prefix: '/api/leads' });
    instance.register(conversationRoutes, { prefix: '/api/conversations' });
    instance.register(botSettingsRoutes, { prefix: '/api/bot-settings' });
    instance.register(webSyncRoutes, { prefix: '/api/web-sync' });
    instance.register(integrationRoutes, { prefix: '/api/integrations' });
    instance.register(saleRoutes, { prefix: '/api/sales' });
    instance.register(dashboardRoutes, { prefix: '/api/dashboard' });
    instance.register(offerRoutes, { prefix: '/api/offers' });
    instance.register(zohoFieldRoutes, { prefix: '/api/zoho-fields' });
    instance.register(zohoSyncRoutes, { prefix: '/api/zoho-sync' });
    instance.register(pilotFieldRoutes, { prefix: '/api/pilot-fields' });
    instance.register(leadFieldRoutes, { prefix: '/api/lead-fields' });
    instance.register(leadRequestRoutes, { prefix: '/api' });
    instance.register(bookingRoutes, { prefix: '/api/booking' });
  });

  return app;
}
