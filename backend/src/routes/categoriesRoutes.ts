import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { DatabasePool } from '../db/pool.js';
import { createCategoriesController } from '../controllers/categoriesController.js';

export function registerCategoriesRoutes(
  app: FastifyInstance,
  pool: DatabasePool,
  authenticate: preHandlerHookHandler
): void {
  const controller = createCategoriesController(pool);

  // Accessible to both CLIENT and TECHNICIAN roles (SCR-004 / US-022).
  app.get('/categories', { preHandler: [authenticate] }, controller.list);
}
