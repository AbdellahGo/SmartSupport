import crypto from 'node:crypto';

const ARGON2_VERSION = 19;
const ARGON2_MEMORY_KIB = 65536;
const ARGON2_PASSES = 3;
const ARGON2_PARALLELISM = 1;
const ARGON2_SALT_LENGTH = 16;
const ARGON2_TAG_LENGTH = 32;

const PHC_ARGON2ID_PATTERN =
  /^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$([A-Za-z0-9+/]+)\$([A-Za-z0-9+/]+)$/;

function stripBase64Padding(value: Buffer): string {
  return value.toString('base64').replace(/=+$/g, '');
}

/**
 * Hashes a plaintext password using Node.js 24 native Argon2id in the exact PHC
 * format used by database/seeds/001_seed_demo.sql ($argon2id$v=19$m=65536,t=3,p=1$...).
 */
export function hashPassword(plainPassword: string): string {
  const salt = crypto.randomBytes(ARGON2_SALT_LENGTH);
  const derivedKey = crypto.argon2Sync('argon2id', {
    message: plainPassword,
    nonce: salt,
    parallelism: ARGON2_PARALLELISM,
    tagLength: ARGON2_TAG_LENGTH,
    memory: ARGON2_MEMORY_KIB,
    passes: ARGON2_PASSES,
  });

  const encodedSalt = stripBase64Padding(salt);
  const encodedHash = stripBase64Padding(derivedKey);

  return `$argon2id$v=${ARGON2_VERSION}$m=${ARGON2_MEMORY_KIB},t=${ARGON2_PASSES},p=${ARGON2_PARALLELISM}$${encodedSalt}$${encodedHash}`;
}

/**
 * Verifies a plaintext password against a stored Argon2id PHC string using
 * constant-time comparison to avoid timing side-channels.
 */
export function verifyPassword(plainPassword: string, storedHash: string): boolean {
  const match = PHC_ARGON2ID_PATTERN.exec(storedHash);
  if (!match) {
    return false;
  }

  const memoryValue = Number(match[1]);
  const passesValue = Number(match[2]);
  const parallelismValue = Number(match[3]);
  const encodedSalt = match[4];
  const encodedExpectedHash = match[5];

  if (
    !encodedSalt ||
    !encodedExpectedHash ||
    !Number.isInteger(memoryValue) ||
    !Number.isInteger(passesValue) ||
    !Number.isInteger(parallelismValue) ||
    memoryValue <= 0 ||
    passesValue <= 0 ||
    parallelismValue <= 0
  ) {
    return false;
  }

  try {
    const salt = Buffer.from(encodedSalt, 'base64');
    const expectedHash = Buffer.from(encodedExpectedHash, 'base64');

    if (salt.length === 0 || expectedHash.length === 0) {
      return false;
    }

    const derivedHash = crypto.argon2Sync('argon2id', {
      message: plainPassword,
      nonce: salt,
      parallelism: parallelismValue,
      tagLength: expectedHash.length,
      memory: memoryValue,
      passes: passesValue,
    });

    if (derivedHash.length !== expectedHash.length) {
      return false;
    }

    return crypto.timingSafeEqual(derivedHash, expectedHash);
  } catch {
    return false;
  }
}

// Precomputed dummy hash executed when an email is not found to equalize login response timing.
export const DUMMY_PASSWORD_HASH = hashPassword('SmartSupportTimingProtection2026!');
