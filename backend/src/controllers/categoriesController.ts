import type { FastifyReply, FastifyRequest } from 'fastify';
import type { DatabasePool } from '../db/pool.js';
import { listCategories } from '../services/categoriesService.js';

export function createCategoriesController(pool: DatabasePool) {
  return {
    async list(_request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const categories = await listCategories(pool);
      reply.code(200).send({ data: categories });
    },
  };
}
