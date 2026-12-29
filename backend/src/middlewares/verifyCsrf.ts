import type { FastifyRequest, preHandlerHookHandler } from 'fastify';
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from '../utils/cookies.js';
import { createForbiddenError } from '../utils/errors.js';
import { safeCompareTokens } from '../utils/jwt.js';

export function assertValidCsrfToken(request: FastifyRequest): void {
  const cookieToken = request.cookies[CSRF_COOKIE_NAME];
  const headerValue = request.headers[CSRF_HEADER_NAME];
  const headerToken = Array.isArray(headerValue) ? headerValue[0] : headerValue;

  if (!cookieToken || !headerToken || !safeCompareTokens(cookieToken, headerToken)) {
    throw createForbiddenError(
      'CSRF_INVALID',
      'Jeton de sécurité CSRF manquant ou invalide.'
    );
  }
}

export const verifyCsrf: preHandlerHookHandler = async function checkCsrf(
  request: FastifyRequest
): Promise<void> {
  assertValidCsrfToken(request);
};
