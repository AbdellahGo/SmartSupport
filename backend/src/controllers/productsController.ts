import type { FastifyReply, FastifyRequest } from 'fastify';
import type { DatabasePool } from '../db/pool.js';
import { positiveIntIdParamSchema } from '../schemas/commonSchemas.js';
import { getProductById, listProducts } from '../services/productsService.js';

export function createProductsController(pool: DatabasePool) {
  return {
    async list(_request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const products = await listProducts(pool);
      reply.code(200).send({ data: products });
    },

    async getById(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const { id } = positiveIntIdParamSchema.parse(request.params);
      const product = await getProductById(pool, id);
      reply.code(200).send({ data: product });
    },
  };
}
