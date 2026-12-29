import type { FastifyReply, FastifyRequest } from 'fastify';
import { positiveIntIdParamSchema } from '../schemas/commonSchemas.js';
import type { AiService } from '../services/ai/aiService.js';
import { createUnauthorizedError } from '../utils/errors.js';

function requireCurrentUser(request: FastifyRequest) {
  if (!request.currentUser) {
    throw createUnauthorizedError(
      'AUTHENTICATION_REQUIRED',
      'Authentification requise pour accéder à cette ressource.'
    );
  }
  return request.currentUser;
}

export function createAiController(aiService: AiService) {
  return {
    async classify(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const currentUser = requireCurrentUser(request);
      const { id } = positiveIntIdParamSchema.parse(request.params);
      const ticket = await aiService.retryClassification(id, currentUser);
      reply.code(200).send({ data: ticket });
    },

    async draft(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const currentUser = requireCurrentUser(request);
      const { id } = positiveIntIdParamSchema.parse(request.params);
      const result = await aiService.generateDraft(id, currentUser);
      reply.code(200).send({ data: result });
    },
  };
}
