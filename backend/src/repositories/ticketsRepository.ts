import type { DatabasePool } from '../db/pool.js';
import { MAX_POSTGRES_INT4 } from '../schemas/commonSchemas.js';
import type {
  AiClassificationStatus,
  AuthenticatedUser,
  ClientTicketStats,
  TechnicianTicketStats,
  TicketPriority,
  TicketRecord,
  TicketSortOption,
  TicketStatus,
  TicketViewFilter,
} from '../types/domain.js';

interface RawTicketRow {
  id_ticket: number;
  titre: string;
  description: string;
  statut: TicketStatus;
  priorite: TicketPriority | null;
  date_creation: Date | string;
  date_cloture: Date | string | null;
  id_client: number;
  id_technicien: number | null;
  id_produit: number;
  id_categorie: number | null;
  ai_classification_status: AiClassificationStatus;
  ai_classification_version: number;
  ai_classification_started_at: Date | string | null;
  produit_nom: string;
  produit_version: string | null;
  categorie_libelle: string | null;
  client_entreprise: string | null;
  client_nom: string | null;
  client_prenom: string | null;
  technicien_nom: string | null;
  technicien_prenom: string | null;
}

const TICKET_SELECT_WITH_JOINS = `
  SELECT
    t.id_ticket,
    t.titre,
    t.description,
    t.statut,
    t.priorite,
    t.date_creation,
    t.date_cloture,
    t.id_client,
    t.id_technicien,
    t.id_produit,
    t.id_categorie,
    t.ai_classification_status,
    t.ai_classification_version,
    t.ai_classification_started_at,
    p.nom AS produit_nom,
    p.version AS produit_version,
    c.libelle AS categorie_libelle,
    client_user.nom_entreprise AS client_entreprise,
    client_user.nom AS client_nom,
    client_user.prenom AS client_prenom,
    tech_user.nom AS technicien_nom,
    tech_user.prenom AS technicien_prenom
  FROM ticket t
  INNER JOIN produit p ON p.id_produit = t.id_produit
  LEFT JOIN categorie c ON c.id_categorie = t.id_categorie
  INNER JOIN utilisateur client_user ON client_user.id_utilisateur = t.id_client
  LEFT JOIN utilisateur tech_user ON tech_user.id_utilisateur = t.id_technicien
`;

// Explicit whitelist prevents SQL injection via dynamic ORDER BY clauses (ES-007).
const TICKET_ORDER_BY_MAP: Record<TicketSortOption, string> = {
  date_creation_desc: 't.date_creation DESC, t.id_ticket DESC',
  date_creation_asc: 't.date_creation ASC, t.id_ticket ASC',
};

function toIsoStringOrNull(value: Date | string | null): string | null {
  if (value === null) {
    return null;
  }
  return value instanceof Date ? value.toISOString() : value;
}

function mapTicketRow(row: RawTicketRow): TicketRecord {
  return {
    id_ticket: row.id_ticket,
    titre: row.titre,
    description: row.description,
    statut: row.statut,
    priorite: row.priorite,
    date_creation: row.date_creation instanceof Date ? row.date_creation.toISOString() : row.date_creation,
    date_cloture: toIsoStringOrNull(row.date_cloture),
    id_client: row.id_client,
    id_technicien: row.id_technicien,
    id_produit: row.id_produit,
    id_categorie: row.id_categorie,
    ai_classification_status: row.ai_classification_status,
    ai_classification_version: row.ai_classification_version,
    ai_classification_started_at: toIsoStringOrNull(row.ai_classification_started_at),
    produit_nom: row.produit_nom,
    produit_version: row.produit_version,
    categorie_libelle: row.categorie_libelle,
    client_entreprise: row.client_entreprise,
    client_nom: row.client_nom,
    client_prenom: row.client_prenom,
    technicien_nom: row.technicien_nom,
    technicien_prenom: row.technicien_prenom,
  };
}

function escapeLikePattern(rawValue: string): string {
  return rawValue.replace(/[\\%_]/g, '\\$&');
}

export interface CreateTicketInput {
  titre: string;
  description: string;
  idClient: number;
  idProduit: number;
}

export async function createTicket(
  pool: DatabasePool,
  input: CreateTicketInput
): Promise<TicketRecord> {
  const inserted = await pool.query<{ id_ticket: number }>(
    `INSERT INTO ticket (
       titre,
       description,
       statut,
       priorite,
       id_client,
       id_technicien,
       id_produit,
       id_categorie,
       ai_classification_status,
       ai_classification_version,
       ai_classification_started_at
     )
     VALUES ($1, $2, 'OUVERT', NULL, $3, NULL, $4, NULL, 'NON_DEMARRE', 0, NULL)
     RETURNING id_ticket`,
    [input.titre, input.description, input.idClient, input.idProduit]
  );

  const ticketId = inserted.rows[0]?.id_ticket;
  if (!ticketId) {
    throw new Error('Failed to create ticket record.');
  }

  const created = await findTicketByIdUnscoped(pool, ticketId);
  if (!created) {
    throw new Error('Failed to load newly created ticket.');
  }
  return created;
}

async function findTicketByIdUnscoped(
  pool: DatabasePool,
  ticketId: number
): Promise<TicketRecord | null> {
  const result = await pool.query<RawTicketRow>(
    `${TICKET_SELECT_WITH_JOINS}
     WHERE t.id_ticket = $1
     LIMIT 1`,
    [ticketId]
  );
  const row = result.rows[0];
  return row ? mapTicketRow(row) : null;
}

export async function findAuthorizedTicketById(
  pool: DatabasePool,
  ticketId: number,
  currentUser: AuthenticatedUser
): Promise<TicketRecord | null> {
  if (currentUser.role === 'CLIENT') {
    const result = await pool.query<RawTicketRow>(
      `${TICKET_SELECT_WITH_JOINS}
       WHERE t.id_ticket = $1
         AND t.id_client = $2
       LIMIT 1`,
      [ticketId, currentUser.id_utilisateur]
    );
    const row = result.rows[0];
    return row ? mapTicketRow(row) : null;
  }

  // Technicians may only read unassigned OUVERT tickets and their own EN_COURS/FERME tickets (RG-004).
  const result = await pool.query<RawTicketRow>(
    `${TICKET_SELECT_WITH_JOINS}
     WHERE t.id_ticket = $1
       AND (
         (t.statut = 'OUVERT' AND t.id_technicien IS NULL)
         OR (t.statut IN ('EN_COURS', 'FERME') AND t.id_technicien = $2)
       )
     LIMIT 1`,
    [ticketId, currentUser.id_utilisateur]
  );
  const row = result.rows[0];
  return row ? mapTicketRow(row) : null;
}

export interface ListAuthorizedTicketsFilters {
  page: number;
  limit: number;
  search?: string;
  statut?: TicketStatus;
  idCategorie?: number;
  unclassified?: boolean;
  priorite?: TicketPriority;
  unrated?: boolean;
  view?: TicketViewFilter;
  sort: TicketSortOption;
}

export async function listAuthorizedTickets(
  pool: DatabasePool,
  currentUser: AuthenticatedUser,
  filters: ListAuthorizedTicketsFilters
): Promise<{ items: TicketRecord[]; total: number }> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  const pushParam = (value: unknown): string => {
    params.push(value);
    return `$${params.length}`;
  };

  if (currentUser.role === 'CLIENT') {
    const clientParam = pushParam(currentUser.id_utilisateur);
    conditions.push(`t.id_client = ${clientParam}`);
  } else {
    const view = filters.view ?? 'all_authorized';

    if (view === 'available') {
      conditions.push(`(t.statut = 'OUVERT' AND t.id_technicien IS NULL)`);
    } else if (view === 'assigned') {
      const techParam = pushParam(currentUser.id_utilisateur);
      conditions.push(`(t.statut = 'EN_COURS' AND t.id_technicien = ${techParam})`);
    } else if (view === 'closed') {
      const techParam = pushParam(currentUser.id_utilisateur);
      conditions.push(`(t.statut = 'FERME' AND t.id_technicien = ${techParam})`);
    } else {
      const techParam = pushParam(currentUser.id_utilisateur);
      conditions.push(
        `((t.statut = 'OUVERT' AND t.id_technicien IS NULL) OR (t.statut IN ('EN_COURS', 'FERME') AND t.id_technicien = ${techParam}))`
      );
    }
  }

  if (filters.search) {
    const likeParam = pushParam(`%${escapeLikePattern(filters.search)}%`);
    if (/^\d+$/.test(filters.search)) {
      const numericValue = Number(filters.search);
      if (Number.isSafeInteger(numericValue) && numericValue > 0 && numericValue <= MAX_POSTGRES_INT4) {
        const idParam = pushParam(numericValue);
        conditions.push(`(t.titre ILIKE ${likeParam} ESCAPE '\\' OR t.id_ticket = ${idParam})`);
      } else {
        conditions.push(`t.titre ILIKE ${likeParam} ESCAPE '\\'`);
      }
    } else {
      conditions.push(`t.titre ILIKE ${likeParam} ESCAPE '\\'`);
    }
  }

  if (filters.statut) {
    const statusParam = pushParam(filters.statut);
    conditions.push(`t.statut = ${statusParam}`);
  }

  if (filters.idCategorie !== undefined) {
    const categoryParam = pushParam(filters.idCategorie);
    conditions.push(`t.id_categorie = ${categoryParam}`);
  }

  if (filters.unclassified === true) {
    conditions.push('t.id_categorie IS NULL');
  }

  if (currentUser.role === 'TECHNICIAN') {
    if (filters.priorite) {
      const priorityParam = pushParam(filters.priorite);
      conditions.push(`t.priorite = ${priorityParam}`);
    }
    if (filters.unrated === true) {
      conditions.push('t.priorite IS NULL');
    }
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const countResult = await pool.query<{ total: string }>(
    `SELECT COUNT(*)::text AS total
     FROM ticket t
     ${whereClause}`,
    params
  );
  const total = Number(countResult.rows[0]?.total ?? '0');

  const offset = (filters.page - 1) * filters.limit;
  const limitParam = pushParam(filters.limit);
  const offsetParam = pushParam(offset);
  const orderByClause = TICKET_ORDER_BY_MAP[filters.sort];

  const rowsResult = await pool.query<RawTicketRow>(
    `${TICKET_SELECT_WITH_JOINS}
     ${whereClause}
     ORDER BY ${orderByClause}
     LIMIT ${limitParam}
     OFFSET ${offsetParam}`,
    params
  );

  return {
    items: rowsResult.rows.map(mapTicketRow),
    total,
  };
}

export async function getClientTicketStats(
  pool: DatabasePool,
  clientId: number
): Promise<ClientTicketStats> {
  const result = await pool.query<{
    total: string;
    ouvert: string;
    en_cours: string;
    ferme: string;
  }>(
    `SELECT
       COUNT(*)::text AS total,
       COUNT(*) FILTER (WHERE statut = 'OUVERT')::text AS ouvert,
       COUNT(*) FILTER (WHERE statut = 'EN_COURS')::text AS en_cours,
       COUNT(*) FILTER (WHERE statut = 'FERME')::text AS ferme
     FROM ticket
     WHERE id_client = $1`,
    [clientId]
  );

  const row = result.rows[0];
  return {
    total: Number(row?.total ?? '0'),
    ouvert: Number(row?.ouvert ?? '0'),
    en_cours: Number(row?.en_cours ?? '0'),
    ferme: Number(row?.ferme ?? '0'),
  };
}

export async function getTechnicianTicketStats(
  pool: DatabasePool,
  technicianId: number
): Promise<TechnicianTicketStats> {
  // critiques_a_traiter overlaps disponibles and mes_en_cours by design (RG-017).
  const result = await pool.query<{
    disponibles: string;
    mes_en_cours: string;
    mes_traites: string;
    critiques_a_traiter: string;
  }>(
    `SELECT
       COUNT(*) FILTER (WHERE statut = 'OUVERT' AND id_technicien IS NULL)::text AS disponibles,
       COUNT(*) FILTER (WHERE statut = 'EN_COURS' AND id_technicien = $1)::text AS mes_en_cours,
       COUNT(*) FILTER (WHERE statut = 'FERME' AND id_technicien = $1)::text AS mes_traites,
       COUNT(*) FILTER (
         WHERE priorite = 'CRITIQUE'
           AND (
             (statut = 'OUVERT' AND id_technicien IS NULL)
             OR (statut = 'EN_COURS' AND id_technicien = $1)
           )
       )::text AS critiques_a_traiter
     FROM ticket`,
    [technicianId]
  );

  const row = result.rows[0];
  return {
    disponibles: Number(row?.disponibles ?? '0'),
    mes_en_cours: Number(row?.mes_en_cours ?? '0'),
    mes_traites: Number(row?.mes_traites ?? '0'),
    critiques_a_traiter: Number(row?.critiques_a_traiter ?? '0'),
  };
}

export async function ticketExists(
  pool: DatabasePool,
  ticketId: number
): Promise<boolean> {
  const result = await pool.query<{ exists_flag: number }>(
    `SELECT 1 AS exists_flag FROM ticket WHERE id_ticket = $1 LIMIT 1`,
    [ticketId]
  );
  return result.rowCount === 1;
}

/**
 * Atomically assigns an unassigned OUVERT ticket to the technician (RG-013, ES-015).
 * Structurally prevents concurrent double-claims and direct EN_COURS -> EN_COURS reassignment.
 */
export async function claimTicketAtomically(
  pool: DatabasePool,
  ticketId: number,
  technicianId: number
): Promise<TicketRecord | null> {
  const updated = await pool.query<{ id_ticket: number }>(
    `UPDATE ticket
     SET statut = 'EN_COURS',
         id_technicien = $1
     WHERE id_ticket = $2
       AND statut = 'OUVERT'
       AND id_technicien IS NULL
     RETURNING id_ticket`,
    [technicianId, ticketId]
  );

  if (updated.rowCount !== 1) {
    return null;
  }

  return findTicketByIdUnscoped(pool, ticketId);
}

export async function releaseTicketAtomically(
  pool: DatabasePool,
  ticketId: number,
  technicianId: number
): Promise<TicketRecord | null> {
  const updated = await pool.query<{ id_ticket: number }>(
    `UPDATE ticket
     SET statut = 'OUVERT',
         id_technicien = NULL
     WHERE id_ticket = $1
       AND statut = 'EN_COURS'
       AND id_technicien = $2
     RETURNING id_ticket`,
    [ticketId, technicianId]
  );

  if (updated.rowCount !== 1) {
    return null;
  }

  return findTicketByIdUnscoped(pool, ticketId);
}

export async function closeTicketAtomically(
  pool: DatabasePool,
  ticketId: number,
  technicianId: number
): Promise<TicketRecord | null> {
  const updated = await pool.query<{ id_ticket: number }>(
    `UPDATE ticket
     SET statut = 'FERME',
         date_cloture = GREATEST(CURRENT_TIMESTAMP, date_creation)
     WHERE id_ticket = $1
       AND statut = 'EN_COURS'
       AND id_technicien = $2
     RETURNING id_ticket`,
    [ticketId, technicianId]
  );

  if (updated.rowCount !== 1) {
    return null;
  }

  return findTicketByIdUnscoped(pool, ticketId);
}

export interface UpdateClassificationInput {
  idCategorie?: number;
  priorite?: TicketPriority;
}

/**
 * Updates only the provided classification fields and increments ai_classification_version
 * so any in-flight AI classification result becomes obsolete (RG-005, RG-006).
 */
export async function updateClassificationAtomically(
  pool: DatabasePool,
  ticketId: number,
  technicianId: number,
  input: UpdateClassificationInput
): Promise<TicketRecord | null> {
  const updated = await pool.query<{ id_ticket: number }>(
    `UPDATE ticket
     SET id_categorie = COALESCE($1, id_categorie),
         priorite = COALESCE($2, priorite),
         ai_classification_version = ai_classification_version + 1,
         ai_classification_status = CASE
           WHEN ai_classification_status = 'EN_COURS' THEN 'INVALIDE'
           ELSE ai_classification_status
         END
     WHERE id_ticket = $3
       AND statut = 'EN_COURS'
       AND id_technicien = $4
     RETURNING id_ticket`,
    [input.idCategorie ?? null, input.priorite ?? null, ticketId, technicianId]
  );

  if (updated.rowCount !== 1) {
    return null;
  }

  return findTicketByIdUnscoped(pool, ticketId);
}

export async function markInitialClassificationStarted(
  pool: DatabasePool,
  ticketId: number
): Promise<TicketRecord | null> {
  const updated = await pool.query<{ id_ticket: number }>(
    `UPDATE ticket
     SET ai_classification_status = 'EN_COURS',
         ai_classification_started_at = CURRENT_TIMESTAMP
     WHERE id_ticket = $1
       AND statut = 'OUVERT'
       AND ai_classification_status = 'NON_DEMARRE'
     RETURNING id_ticket`,
    [ticketId]
  );

  if (updated.rowCount !== 1) {
    return null;
  }

  return findTicketByIdUnscoped(pool, ticketId);
}

/**
 * Applies initial AI classification only if the ticket is still active and
 * un-invalidated at the exact version captured when the job started (RG-006).
 */
export async function completeInitialClassificationIfCurrent(
  pool: DatabasePool,
  input: {
    ticketId: number;
    expectedVersion: number;
    idCategorie: number;
    priorite: TicketPriority;
  }
): Promise<TicketRecord | null> {
  const updated = await pool.query<{ id_ticket: number }>(
    `UPDATE ticket
     SET id_categorie = COALESCE(id_categorie, $1),
         priorite = COALESCE(priorite, $2),
         ai_classification_status = 'TERMINE'
     WHERE id_ticket = $3
       AND statut IN ('OUVERT', 'EN_COURS')
       AND ai_classification_status = 'EN_COURS'
       AND ai_classification_version = $4
     RETURNING id_ticket`,
    [input.idCategorie, input.priorite, input.ticketId, input.expectedVersion]
  );

  if (updated.rowCount !== 1) {
    return null;
  }

  return findTicketByIdUnscoped(pool, input.ticketId);
}

export async function markClassificationFailedIfCurrent(
  pool: DatabasePool,
  input: { ticketId: number; expectedVersion: number }
): Promise<boolean> {
  const updated = await pool.query<{ id_ticket: number }>(
    `UPDATE ticket
     SET ai_classification_status = 'ECHEC'
     WHERE id_ticket = $1
       AND statut IN ('OUVERT', 'EN_COURS')
       AND ai_classification_status = 'EN_COURS'
       AND ai_classification_version = $2
     RETURNING id_ticket`,
    [input.ticketId, input.expectedVersion]
  );

  return updated.rowCount === 1;
}

/**
 * Atomically reserves a ticket for manual AI classification retry.
 * Allows reclaiming stale EN_COURS runs older than staleThresholdMs after server restarts.
 */
export async function reserveManualRetryClassification(
  pool: DatabasePool,
  input: { ticketId: number; technicianId: number; staleThresholdMs: number }
): Promise<TicketRecord | null> {
  const updated = await pool.query<{ id_ticket: number }>(
    `UPDATE ticket
     SET ai_classification_status = 'EN_COURS',
         ai_classification_version = ai_classification_version + 1,
         ai_classification_started_at = CURRENT_TIMESTAMP
     WHERE id_ticket = $1
       AND statut = 'EN_COURS'
       AND id_technicien = $2
       AND (id_categorie IS NULL OR priorite IS NULL)
       AND (
         ai_classification_status IN ('ECHEC', 'INVALIDE')
         OR (
           ai_classification_status = 'EN_COURS'
           AND ai_classification_started_at IS NOT NULL
           AND ai_classification_started_at < CURRENT_TIMESTAMP - ($3::double precision * INTERVAL '1 millisecond')
         )
       )
     RETURNING id_ticket`,
    [input.ticketId, input.technicianId, input.staleThresholdMs]
  );

  if (updated.rowCount !== 1) {
    return null;
  }

  return findTicketByIdUnscoped(pool, input.ticketId);
}

/**
 * Completes only missing classification fields during a manual retry while checking
 * status, ownership, and classification version atomically (RG-006).
 */
export async function completeManualRetryClassificationIfCurrent(
  pool: DatabasePool,
  input: {
    ticketId: number;
    technicianId: number;
    expectedVersion: number;
    idCategorie: number;
    priorite: TicketPriority;
  }
): Promise<TicketRecord | null> {
  const updated = await pool.query<{ id_ticket: number }>(
    `UPDATE ticket
     SET id_categorie = COALESCE(id_categorie, $1),
         priorite = COALESCE(priorite, $2),
         ai_classification_status = 'TERMINE'
     WHERE id_ticket = $3
       AND statut = 'EN_COURS'
       AND id_technicien = $4
       AND ai_classification_status = 'EN_COURS'
       AND ai_classification_version = $5
     RETURNING id_ticket`,
    [
      input.idCategorie,
      input.priorite,
      input.ticketId,
      input.technicianId,
      input.expectedVersion,
    ]
  );

  if (updated.rowCount !== 1) {
    return null;
  }

  return findTicketByIdUnscoped(pool, input.ticketId);
}

export async function markManualRetryFailedIfCurrent(
  pool: DatabasePool,
  input: { ticketId: number; technicianId: number; expectedVersion: number }
): Promise<boolean> {
  const updated = await pool.query<{ id_ticket: number }>(
    `UPDATE ticket
     SET ai_classification_status = 'ECHEC'
     WHERE id_ticket = $1
       AND statut = 'EN_COURS'
       AND id_technicien = $2
       AND ai_classification_status = 'EN_COURS'
       AND ai_classification_version = $3
     RETURNING id_ticket`,
    [input.ticketId, input.technicianId, input.expectedVersion]
  );

  return updated.rowCount === 1;
}
