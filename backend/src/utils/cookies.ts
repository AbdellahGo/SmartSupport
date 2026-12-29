import type { FastifyReply } from 'fastify';
import type { AppConfig } from '../config/env.js';
import { parseDurationToSeconds } from './jwt.js';

export const SESSION_COOKIE_NAME = 'smartsupport_session';
export const CSRF_COOKIE_NAME = 'csrf_token';
export const CSRF_HEADER_NAME = 'x-csrf-token';

export function setAuthenticationCookies(
  reply: FastifyReply,
  config: AppConfig,
  sessionToken: string,
  csrfToken: string
): void {
  const maxAgeSeconds = parseDurationToSeconds(config.jwtExpiresIn);

  reply.setCookie(SESSION_COOKIE_NAME, sessionToken, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: config.cookieSecure,
    maxAge: maxAgeSeconds,
  });

  reply.setCookie(CSRF_COOKIE_NAME, csrfToken, {
    path: '/',
    httpOnly: false,
    sameSite: 'lax',
    secure: config.cookieSecure,
    maxAge: maxAgeSeconds,
  });
}

export function setCsrfCookie(
  reply: FastifyReply,
  config: AppConfig,
  csrfToken: string
): void {
  const maxAgeSeconds = parseDurationToSeconds(config.jwtExpiresIn);

  reply.setCookie(CSRF_COOKIE_NAME, csrfToken, {
    path: '/',
    httpOnly: false,
    sameSite: 'lax',
    secure: config.cookieSecure,
    maxAge: maxAgeSeconds,
  });
}

export function clearAuthenticationCookies(
  reply: FastifyReply,
  config: AppConfig
): void {
  reply.clearCookie(SESSION_COOKIE_NAME, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: config.cookieSecure,
  });

  reply.clearCookie(CSRF_COOKIE_NAME, {
    path: '/',
    httpOnly: false,
    sameSite: 'lax',
    secure: config.cookieSecure,
  });
}
