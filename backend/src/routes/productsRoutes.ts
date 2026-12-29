import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { DatabasePool } from '../db/pool.js';
import { createProductsController } from '../controllers/productsController.js';

export function registerProductsRoutes(
  app: FastifyInstance,
  pool: DatabasePool,
  authenticate: preHandlerHookHandler
): void {
  const controller = createProductsController(pool);

  app.get('/products', { preHandler: [authenticate] }, controller.list);
  app.get('/products/:id', { preHandler: [authenticate] }, controller.getById);
}
