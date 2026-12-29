import type { FastifyReply, FastifyRequest } from 'fastify';
import type { DatabasePool } from '../db/pool.js';
import { positiveIntIdParamSchema } from '../schemas/commonSchemas.js';
import { createMessageBodySchema } from '../schemas/messageSchemas.js';
import { createTicketMessage, listTicketMessages } from '../services/messagesService.js';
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

export function createMessagesController(pool: DatabasePool) {
  return {
    async list(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const currentUser = requireCurrentUser(request);
      const { id } = positiveIntIdParamSchema.parse(request.params);
      const messages = await listTicketMessages(pool, id, currentUser);
      reply.code(200).send({ data: messages });
    },

    async create(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const currentUser = requireCurrentUser(request);
      const { id } = positiveIntIdParamSchema.parse(request.params);
      const body = createMessageBodySchema.parse(request.body);
      const message = await createTicketMessage(pool, id, currentUser, body);
      reply.code(201).send({ data: message });
    },
  };
}
