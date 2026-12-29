import type { DatabaseClient, DatabasePool } from '../db/pool.js';
import type { MessageRecord, TicketStatus, UserRole } from '../types/domain.js';

interface RawMessageRow {
  id_message: number;
  id_ticket: number;
  id_auteur: number;
  contenu: string;
  date_envoi: Date | string;
  auteur_role: UserRole;
  auteur_nom: string | null;
  auteur_prenom: string | null;
  auteur_entreprise: string | null;
}

function mapMessageRow(row: RawMessageRow): MessageRecord {
  return {
    id_message: row.id_message,
    id_ticket: row.id_ticket,
    id_auteur: row.id_auteur,
    contenu: row.contenu,
    date_envoi: row.date_envoi instanceof Date ? row.date_envoi.toISOString() : row.date_envoi,
    auteur_role: row.auteur_role,
    auteur_nom: row.auteur_nom,
    auteur_prenom: row.auteur_prenom,
    auteur_entreprise: row.auteur_entreprise,
  };
}

export async function listMessagesByTicketId(
  pool: DatabasePool,
  ticketId: number
): Promise<MessageRecord[]> {
  const result = await pool.query<RawMessageRow>(
    `SELECT
       m.id_message,
       m.id_ticket,
       m.id_auteur,
       m.contenu,
       m.date_envoi,
       u.role AS auteur_role,
       u.nom AS auteur_nom,
       u.prenom AS auteur_prenom,
       u.nom_entreprise AS auteur_entreprise
     FROM message m
     INNER JOIN utilisateur u ON u.id_utilisateur = m.id_auteur
     WHERE m.id_ticket = $1
     ORDER BY m.date_envoi ASC, m.id_message ASC`,
    [ticketId]
  );

  return result.rows.map(mapMessageRow);
}

export interface LockedTicketRow {
  id_ticket: number;
  statut: TicketStatus;
  id_client: number;
  id_technicien: number | null;
}

export async function lockTicketForMessage(
  client: DatabaseClient,
  ticketId: number
): Promise<LockedTicketRow | null> {
  // FOR UPDATE serializes message creation against concurrent release or close operations (RG-013).
  const result = await client.query<LockedTicketRow>(
    `SELECT id_ticket, statut, id_client, id_technicien
     FROM ticket
     WHERE id_ticket = $1
     FOR UPDATE`,
    [ticketId]
  );

  return result.rows[0] ?? null;
}

export async function insertMessage(
  client: DatabaseClient,
  input: { contenu: string; idTicket: number; idAuteur: number }
): Promise<MessageRecord> {
  const inserted = await client.query<{ id_message: number }>(
    `INSERT INTO message (contenu, id_ticket, id_auteur)
     VALUES ($1, $2, $3)
     RETURNING id_message`,
    [input.contenu, input.idTicket, input.idAuteur]
  );

  const messageId = inserted.rows[0]?.id_message;
  if (!messageId) {
    throw new Error('Failed to create message record.');
  }

  const fetched = await client.query<RawMessageRow>(
    `SELECT
       m.id_message,
       m.id_ticket,
       m.id_auteur,
       m.contenu,
       m.date_envoi,
       u.role AS auteur_role,
       u.nom AS auteur_nom,
       u.prenom AS auteur_prenom,
       u.nom_entreprise AS auteur_entreprise
     FROM message m
     INNER JOIN utilisateur u ON u.id_utilisateur = m.id_auteur
     WHERE m.id_message = $1
     LIMIT 1`,
    [messageId]
  );

  const row = fetched.rows[0];
  if (!row) {
    throw new Error('Failed to load newly created message.');
  }
  return mapMessageRow(row);
}
