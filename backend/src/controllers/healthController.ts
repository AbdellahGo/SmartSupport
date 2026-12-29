import type { FastifyReply, FastifyRequest } from 'fastify';
import { checkDatabaseHealth, type DatabasePool } from '../db/pool.js';
import { createServiceUnavailableError } from '../utils/errors.js';

export function createHealthController(pool: DatabasePool) {
  return {
    async getHealth(_request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const databaseAlive = await checkDatabaseHealth(pool);
      if (!databaseAlive) {
        throw createServiceUnavailableError(
          'DATABASE_UNAVAILABLE',
          'La base de données est temporairement indisponible.'
        );
      }

      reply.code(200).send({
        data: {
          status: 'ok',
          database: 'connected',
        },
      });
    },
  };
}
