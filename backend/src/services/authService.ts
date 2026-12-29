import type { AppConfig } from '../config/env.js';
import type { DatabasePool } from '../db/pool.js';
import {
  createClientUser,
  findUserWithPasswordByEmail,
} from '../repositories/usersRepository.js';
import type { LoginBody, RegisterBody } from '../schemas/authSchemas.js';
import type { PublicUser } from '../types/domain.js';
import {
  createConflictError,
  createUnauthorizedError,
} from '../utils/errors.js';
import { signSessionToken } from '../utils/jwt.js';
import {
  DUMMY_PASSWORD_HASH,
  hashPassword,
  verifyPassword,
} from '../utils/password.js';

const INVALID_CREDENTIALS_MESSAGE = 'Email ou mot de passe incorrect.';

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === '23505'
  );
}

export async function registerClient(
  pool: DatabasePool,
  config: AppConfig,
  input: RegisterBody
): Promise<{ user: PublicUser; sessionToken: string }> {
  const existingUser = await findUserWithPasswordByEmail(pool, input.email);
  if (existingUser) {
    throw createConflictError(
      'EMAIL_ALREADY_EXISTS',
      'Un compte utilise déjà cette adresse email.'
    );
  }

  const passwordHash = hashPassword(input.password);

  try {
    const user = await createClientUser(pool, {
      email: input.email,
      passwordHash,
      nomEntreprise: input.nom_entreprise,
      nom: input.nom,
      prenom: input.prenom,
    });

    const sessionToken = signSessionToken(
      { userId: user.id_utilisateur, role: user.role },
      config.jwtSecret,
      config.jwtExpiresIn
    );

    return { user, sessionToken };
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw createConflictError(
        'EMAIL_ALREADY_EXISTS',
        'Un compte utilise déjà cette adresse email.'
      );
    }
    throw error;
  }
}

export async function loginUser(
  pool: DatabasePool,
  config: AppConfig,
  input: LoginBody
): Promise<{ user: PublicUser; sessionToken: string }> {
  const account = await findUserWithPasswordByEmail(pool, input.email);

  if (!account) {
    // Run Argon2id verification against a dummy hash to reduce account-enumeration timing signals.
    verifyPassword(input.password, DUMMY_PASSWORD_HASH);
    throw createUnauthorizedError('INVALID_CREDENTIALS', INVALID_CREDENTIALS_MESSAGE);
  }

  const passwordMatches = verifyPassword(input.password, account.password_hash);
  if (!passwordMatches) {
    throw createUnauthorizedError('INVALID_CREDENTIALS', INVALID_CREDENTIALS_MESSAGE);
  }

  const publicUser: PublicUser = {
    id_utilisateur: account.id_utilisateur,
    email: account.email,
    role: account.role,
    nom: account.nom,
    prenom: account.prenom,
    nom_entreprise: account.nom_entreprise,
  };

  const sessionToken = signSessionToken(
    { userId: publicUser.id_utilisateur, role: publicUser.role },
    config.jwtSecret,
    config.jwtExpiresIn
  );

  return { user: publicUser, sessionToken };
}
