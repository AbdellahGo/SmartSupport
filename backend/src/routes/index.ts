import type { FastifyInstance } from 'fastify';
import type { AppConfig } from '../config/env.js';
import type { DatabasePool } from '../db/pool.js';
import { createAuthenticateMiddleware } from '../middlewares/authenticate.js';
import { registerAuthRoutes } from './authRoutes.js';
import { registerCategoriesRoutes } from './categoriesRoutes.js';
import { registerHealthRoutes } from './healthRoutes.js';
import { registerMessagesRoutes } from './messagesRoutes.js';
import { registerProductsRoutes } from './productsRoutes.js';
import { registerTicketsRoutes } from './ticketsRoutes.js';

export async function registerApiRoutes(
  app: FastifyInstance,
  pool: DatabasePool,
  config: AppConfig
): Promise<void> {
  const authenticate = createAuthenticateMiddleware(pool, config);

  await app.register(
    async (apiInstance) => {
      registerHealthRoutes(apiInstance, pool);
      registerAuthRoutes(apiInstance, pool, config, authenticate);
      registerProductsRoutes(apiInstance, pool, authenticate);
      registerCategoriesRoutes(apiInstance, pool, authenticate);
      registerTicketsRoutes(apiInstance, pool, authenticate);
      registerMessagesRoutes(apiInstance, pool, authenticate);
    },
    { prefix: '/api' }
  );
}
