import type { FastifyRequest, preHandlerHookHandler } from 'fastify';
import type { UserRole } from '../types/domain.js';
import { createForbiddenError, createUnauthorizedError } from '../utils/errors.js';

export function requireRole(...allowedRoles: UserRole[]): preHandlerHookHandler {
  return async function checkRole(request: FastifyRequest): Promise<void> {
    const currentUser = request.currentUser;
    if (!currentUser) {
      throw createUnauthorizedError(
        'AUTHENTICATION_REQUIRED',
        'Authentification requise pour accéder à cette ressource.'
      );
    }

    if (!allowedRoles.includes(currentUser.role)) {
      throw createForbiddenError(
        'FORBIDDEN',
        "Vous n'avez pas les droits nécessaires pour effectuer cette action."
      );
    }
  };
}
