import type { FastifyError, FastifyInstance } from 'fastify';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';

interface PostgresErrorLike {
  code?: string;
}

function isPostgresError(error: unknown): error is PostgresErrorLike {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as Record<string, unknown>).code === 'string'
  );
}

export function registerErrorHandlers(app: FastifyInstance): void {
  app.setNotFoundHandler((_request, reply) => {
    reply.code(404).send({
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'Cette ressource API est introuvable.',
      },
    });
  });

  app.setErrorHandler((error: FastifyError | AppError | ZodError | Error, request, reply) => {
    if (error instanceof AppError) {
      reply.code(error.statusCode).send({
        error: {
          code: error.code,
          message: error.message,
        },
      });
      return;
    }

    if (error instanceof ZodError) {
      const firstIssue = error.issues[0];
      const fieldLabel =
        firstIssue && firstIssue.path.length > 0
          ? `${firstIssue.path.join('.')} : `
          : '';
      const message = firstIssue
        ? `${fieldLabel}${firstIssue.message}`
        : 'Les données transmises sont invalides.';

      reply.code(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message,
        },
      });
      return;
    }

    const fastifyError = error as FastifyError;

    if (fastifyError.statusCode === 429) {
      reply.code(429).send({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Trop de requêtes. Veuillez réessayer dans quelques instants.',
        },
      });
      return;
    }

    if (
      fastifyError.code === 'FST_ERR_CTP_INVALID_JSON_BODY' ||
      fastifyError.code === 'FST_ERR_CTP_EMPTY_JSON_BODY' ||
      fastifyError.code === 'FST_ERR_CTP_INVALID_MEDIA_TYPE'
    ) {
      reply.code(400).send({
        error: {
          code: 'INVALID_REQUEST_BODY',
          message: 'Le corps de la requête JSON est invalide.',
        },
      });
      return;
    }

    if (isPostgresError(error)) {
      if (error.code === '23505') {
        reply.code(409).send({
          error: {
            code: 'CONFLICT',
            message: 'Cette ressource existe déjà.',
          },
        });
        return;
      }
      if (error.code === '23503' || error.code === '23514' || error.code === '22P02') {
        reply.code(400).send({
          error: {
            code: 'INVALID_DATA',
            message: 'Les données fournies ne respectent pas les contraintes métier.',
          },
        });
        return;
      }
    }

    // Never expose internal SQL details, secrets, or stack traces in HTTP responses.
    request.log.error({ err: error }, 'Unhandled server error');
    reply.code(500).send({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Une erreur interne est survenue. Veuillez réessayer ultérieurement.',
      },
    });
  });
}
