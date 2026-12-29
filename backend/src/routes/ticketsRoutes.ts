import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { DatabasePool } from '../db/pool.js';
import { createTicketsController } from '../controllers/ticketsController.js';
import { requireRole } from '../middlewares/requireRole.js';
import { verifyCsrf } from '../middlewares/verifyCsrf.js';
import type { AiService } from '../services/ai/aiService.js';

export function registerTicketsRoutes(
  app: FastifyInstance,
  pool: DatabasePool,
  authenticate: preHandlerHookHandler,
  aiService?: AiService
): void {
  const controller = createTicketsController(pool, aiService);

  app.post(
    '/tickets',
    { preHandler: [authenticate, requireRole('CLIENT'), verifyCsrf] },
    controller.create
  );

  // Static /tickets/stats must be registered before dynamic /tickets/:id.
  app.get('/tickets/stats', { preHandler: [authenticate] }, controller.stats);

  app.get('/tickets', { preHandler: [authenticate] }, controller.list);

  app.get('/tickets/:id', { preHandler: [authenticate] }, controller.getById);

  app.patch(
    '/tickets/:id/assignment',
    { preHandler: [authenticate, requireRole('TECHNICIAN'), verifyCsrf] },
    controller.updateAssignment
  );

  app.patch(
    '/tickets/:id/status',
    { preHandler: [authenticate, requireRole('TECHNICIAN'), verifyCsrf] },
    controller.updateStatus
  );

  app.patch(
    '/tickets/:id/classification',
    { preHandler: [authenticate, requireRole('TECHNICIAN'), verifyCsrf] },
    controller.updateClassification
  );
}
