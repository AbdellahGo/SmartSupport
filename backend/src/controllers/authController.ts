import type { FastifyReply, FastifyRequest } from 'fastify';
import type { AppConfig } from '../config/env.js';
import type { DatabasePool } from '../db/pool.js';
import { assertValidCsrfToken } from '../middlewares/verifyCsrf.js';
import { loginBodySchema, registerBodySchema } from '../schemas/authSchemas.js';
import { loginUser, registerClient } from '../services/authService.js';
import {
  CSRF_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  clearAuthenticationCookies,
  setAuthenticationCookies,
  setCsrfCookie,
} from '../utils/cookies.js';
import { createUnauthorizedError } from '../utils/errors.js';
import { generateCsrfToken, verifySessionToken } from '../utils/jwt.js';

export function createAuthController(pool: DatabasePool, config: AppConfig) {
  return {
    async register(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const body = registerBodySchema.parse(request.body);
      const { user, sessionToken } = await registerClient(pool, config, body);
      const csrfToken = generateCsrfToken();

      setAuthenticationCookies(reply, config, sessionToken, csrfToken);

      reply.code(201).send({
        data: {
          user,
          csrfToken,
        },
      });
    },

    async login(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const body = loginBodySchema.parse(request.body);
      const { user, sessionToken } = await loginUser(pool, config, body);
      const csrfToken = generateCsrfToken();

      setAuthenticationCookies(reply, config, sessionToken, csrfToken);

      reply.code(200).send({
        data: {
          user,
          csrfToken,
        },
      });
    },

    async logout(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const sessionCookie = request.cookies[SESSION_COOKIE_NAME];
      const activeSession = sessionCookie
        ? verifySessionToken(sessionCookie, config.jwtSecret)
        : null;

      // Require CSRF token only when an active authenticated session is being terminated.
      if (activeSession) {
        assertValidCsrfToken(request);
      }

      clearAuthenticationCookies(reply, config);

      reply.code(200).send({
        data: {
          loggedOut: true,
        },
      });
    },

    async getMe(request: FastifyRequest, reply: FastifyReply): Promise<void> {
      const currentUser = request.currentUser;
      if (!currentUser) {
        throw createUnauthorizedError(
          'AUTHENTICATION_REQUIRED',
          'Authentification requise pour accéder à cette ressource.'
        );
      }

      let csrfToken = request.cookies[CSRF_COOKIE_NAME];
      if (!csrfToken) {
        csrfToken = generateCsrfToken();
        setCsrfCookie(reply, config, csrfToken);
      }

      reply.code(200).send({
        data: {
          user: currentUser,
          csrfToken,
        },
      });
    },
  };
}
