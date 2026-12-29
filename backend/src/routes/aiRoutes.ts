import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { AppConfig } from '../config/env.js';
import { createAiController } from '../controllers/aiController.js';
import { requireRole } from '../middlewares/requireRole.js';
import { verifyCsrf } from '../middlewares/verifyCsrf.js';
import type { AiService } from '../services/ai/aiService.js';

export function registerAiRoutes(
  app: FastifyInstance,
  config: AppConfig,
  authenticate: preHandlerHookHandler,
  aiService: AiService
): void {
  const controller = createAiController(aiService);

  const aiRateLimitConfig = {
    rateLimit: {
      max: config.rateLimit.aiMax,
      timeWindow: config.rateLimit.aiWindowMs,
    },
  };

  app.post(
    '/tickets/:id/ai/classify',
    {
      config: aiRateLimitConfig,
      preHandler: [authenticate, requireRole('TECHNICIAN'), verifyCsrf],
    },
    controller.classify
  );

  app.post(
    '/tickets/:id/ai/draft',
    {
      config: aiRateLimitConfig,
      preHandler: [authenticate, requireRole('TECHNICIAN'), verifyCsrf],
    },
    controller.draft
  );
}
