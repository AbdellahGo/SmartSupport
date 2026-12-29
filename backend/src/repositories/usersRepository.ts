import type { DatabasePool } from '../db/pool.js';
import type { PublicUser, UserWithPasswordRecord } from '../types/domain.js';

export interface CreateClientUserInput {
  email: string;
  passwordHash: string;
  nomEntreprise: string;
  nom: string | null;
  prenom: string | null;
}

export async function findUserWithPasswordByEmail(
  pool: DatabasePool,
  normalizedEmail: string
): Promise<UserWithPasswordRecord | null> {
  const result = await pool.query<UserWithPasswordRecord>(
    `SELECT
       id_utilisateur,
       email,
       password_hash,
       role,
       nom,
       prenom,
       nom_entreprise
     FROM utilisateur
     WHERE LOWER(BTRIM(email)) = $1
     LIMIT 1`,
    [normalizedEmail]
  );

  return result.rows[0] ?? null;
}

export async function findUserById(
  pool: DatabasePool,
  userId: number
): Promise<PublicUser | null> {
  const result = await pool.query<PublicUser>(
    `SELECT
       id_utilisateur,
       email,
       role,
       nom,
       prenom,
       nom_entreprise
     FROM utilisateur
     WHERE id_utilisateur = $1
     LIMIT 1`,
    [userId]
  );

  return result.rows[0] ?? null;
}

export async function createClientUser(
  pool: DatabasePool,
  input: CreateClientUserInput
): Promise<PublicUser> {
  const result = await pool.query<PublicUser>(
    `INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
     VALUES ($1, $2, $3, $4, 'CLIENT', $5)
     RETURNING
       id_utilisateur,
       email,
       role,
       nom,
       prenom,
       nom_entreprise`,
    [input.nom, input.prenom, input.email, input.passwordHash, input.nomEntreprise]
  );

  const createdUser = result.rows[0];
  if (!createdUser) {
    throw new Error('Failed to create client user record.');
  }
  return createdUser;
}
