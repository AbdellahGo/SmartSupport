import type { FastifyReply, FastifyRequest } from 'fastify';
import type { DatabasePool } from '../db/pool.js';
import { positiveIntIdParamSchema } from '../schemas/commonSchemas.js';
import {
  createTicketBodySchema,
  listTicketsQuerySchema,
  updateAssignmentBodySchema,
  updateClassificationBodySchema,
  updateStatusBodySchema,
} from '../schemas/ticketSchemas.js';
import {
  closeTicket,
  createTicket,
  getTicketById,
  getTicketStats,
  listTickets,
  updateTicketAssignment,
  updateTicketClassification,
} from '../services/ticketsService.js';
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

export function createTicketsController(pool: DatabasePool, aiService?: AiService) {
  return {
    async create(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const currentUser = requireCurrentUser(request);
      const body = createTicketBodySchema.parse(request.body);
      const ticket = await createTicket(pool, currentUser, body, aiService);
      reply.code(201).send({ data: ticket });
    },

    async stats(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const currentUser = requireCurrentUser(request);
      const stats = await getTicketStats(pool, currentUser);
      reply.code(200).send({ data: stats });
    },

    async list(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const currentUser = requireCurrentUser(request);
      const query = listTicketsQuerySchema.parse(request.query);
      const { items, meta } = await listTickets(pool, currentUser, query);
      reply.code(200).send({ data: items, meta });
    },

    async getById(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const currentUser = requireCurrentUser(request);
      const { id } = positiveIntIdParamSchema.parse(request.params);
      const ticket = await getTicketById(pool, id, currentUser);
      reply.code(200).send({ data: ticket });
    },

    async updateAssignment(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const currentUser = requireCurrentUser(request);
      const { id } = positiveIntIdParamSchema.parse(request.params);
      const body = updateAssignmentBodySchema.parse(request.body);
      const ticket = await updateTicketAssignment(pool, id, currentUser, body);
      reply.code(200).send({ data: ticket });
    },

    async updateStatus(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const currentUser = requireCurrentUser(request);
      const { id } = positiveIntIdParamSchema.parse(request.params);
      updateStatusBodySchema.parse(request.body);
      const ticket = await closeTicket(pool, id, currentUser);
      reply.code(200).send({ data: ticket });
    },

    async updateClassification(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const currentUser = requireCurrentUser(request);
      const { id } = positiveIntIdParamSchema.parse(request.params);
      const body = updateClassificationBodySchema.parse(request.body);
      const ticket = await updateTicketClassification(pool, id, currentUser, body);
      reply.code(200).send({ data: ticket });
    },
  };
}
