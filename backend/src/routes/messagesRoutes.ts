import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { DatabasePool } from '../db/pool.js';
import { createMessagesController } from '../controllers/messagesController.js';
import { verifyCsrf } from '../middlewares/verifyCsrf.js';

export function registerMessagesRoutes(
  app: FastifyInstance,
  pool: DatabasePool,
  authenticate: preHandlerHookHandler
): void {
  const controller = createMessagesController(pool);

  app.get('/tickets/:id/messages', { preHandler: [authenticate] }, controller.list);

  app.post(
    '/tickets/:id/messages',
    { preHandler: [authenticate, verifyCsrf] },
    controller.create
  );
}
