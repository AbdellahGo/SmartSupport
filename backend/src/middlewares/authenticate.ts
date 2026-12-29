import type { FastifyRequest, preHandlerHookHandler } from 'fastify';
import type { AppConfig } from '../config/env.js';
import type { DatabasePool } from '../db/pool.js';
import { findUserById } from '../repositories/usersRepository.js';
import { SESSION_COOKIE_NAME } from '../utils/cookies.js';
import { createUnauthorizedError } from '../utils/errors.js';
import { verifySessionToken } from '../utils/jwt.js';

export function createAuthenticateMiddleware(
  pool: DatabasePool,
  config: AppConfig
): preHandlerHookHandler {
  return async function authenticate(request: FastifyRequest): Promise<void> {
    const token = request.cookies[SESSION_COOKIE_NAME];
    if (!token) {
      throw createUnauthorizedError(
        'AUTHENTICATION_REQUIRED',
        'Authentification requise pour accéder à cette ressource.'
      );
    }

    const payload = verifySessionToken(token, config.jwtSecret);
    if (!payload) {
      throw createUnauthorizedError(
        'INVALID_SESSION',
        'Votre session est invalide ou a expiré.'
      );
    }

    const user = await findUserById(pool, payload.userId);
    if (!user || user.role !== payload.role) {
      throw createUnauthorizedError(
        'INVALID_SESSION',
        'Votre session est invalide ou a expiré.'
      );
    }

    request.currentUser = user;
  };
}
