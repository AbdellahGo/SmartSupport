import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import type { UserRole } from '../types/domain.js';

export interface SessionTokenPayload {
  userId: number;
  role: UserRole;
}

const DURATION_PATTERN = /^(\d+)([smhd])$/;

const UNIT_TO_SECONDS: Record<string, number> = {
  s: 1,
  m: 60,
  h: 3600,
  d: 86400,
};

export function parseDurationToSeconds(duration: string): number {
  const match = DURATION_PATTERN.exec(duration.trim());
  if (!match) {
    throw new Error(`Invalid duration format: ${duration}`);
  }
  const amount = Number(match[1]);
  const unit = match[2];
  const multiplier = unit ? UNIT_TO_SECONDS[unit] : undefined;
  if (!Number.isInteger(amount) || amount <= 0 || !multiplier) {
    throw new Error(`Invalid duration value: ${duration}`);
  }
  return amount * multiplier;
}

export function signSessionToken(
  payload: SessionTokenPayload,
  secret: string,
  expiresIn: string
): string {
  const expiresInSeconds = parseDurationToSeconds(expiresIn);
  return jwt.sign(
    { role: payload.role },
    secret,
    {
      algorithm: 'HS256',
      subject: String(payload.userId),
      expiresIn: expiresInSeconds,
    }
  );
}

export function verifySessionToken(
  token: string,
  secret: string
): SessionTokenPayload | null {
  try {
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    if (typeof decoded !== 'object' || decoded === null) {
      return null;
    }

    const subject = decoded.sub;
    const role = (decoded as Record<string, unknown>).role;

    if (typeof subject !== 'string' || !/^\d+$/.test(subject)) {
      return null;
    }
    const userId = Number(subject);
    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return null;
    }

    if (role !== 'CLIENT' && role !== 'TECHNICIAN') {
      return null;
    }

    return { userId, role };
  } catch {
    return null;
  }
}

export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function safeCompareTokens(firstToken: string, secondToken: string): boolean {
  const firstBuffer = Buffer.from(firstToken, 'utf8');
  const secondBuffer = Buffer.from(secondToken, 'utf8');
  if (firstBuffer.length === 0 || firstBuffer.length !== secondBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(firstBuffer, secondBuffer);
}
