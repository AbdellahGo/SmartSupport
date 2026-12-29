import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { AppConfig } from '../config/env.js';
import type { DatabasePool } from '../db/pool.js';
import { createAuthController } from '../controllers/authController.js';

export function registerAuthRoutes(
  app: FastifyInstance,
  pool: DatabasePool,
  config: AppConfig,
  authenticate: preHandlerHookHandler
): void {
  const controller = createAuthController(pool, config);

  app.post(
    '/auth/register',
    {
      config: {
        rateLimit: {
          max: config.rateLimit.registerMax,
          timeWindow: config.rateLimit.registerWindowMs,
        },
      },
    },
    controller.register
  );

  app.post(
    '/auth/login',
    {
      config: {
        rateLimit: {
          max: config.rateLimit.loginMax,
          timeWindow: config.rateLimit.loginWindowMs,
        },
      },
    },
    controller.login
  );

  app.post('/auth/logout', controller.logout);

  app.get('/users/me', { preHandler: [authenticate] }, controller.getMe);
}
