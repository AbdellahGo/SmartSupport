import type { FastifyInstance } from 'fastify';
import type { DatabasePool } from '../db/pool.js';
import { createHealthController } from '../controllers/healthController.js';

export function registerHealthRoutes(app: FastifyInstance, pool: DatabasePool): void {
  const controller = createHealthController(pool);
  app.get('/health', controller.getHealth);
}
