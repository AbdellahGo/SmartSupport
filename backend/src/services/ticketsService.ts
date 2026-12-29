import type { DatabasePool } from '../db/pool.js';
import { findCategoryById } from '../repositories/categoriesRepository.js';
import { findProductById } from '../repositories/productsRepository.js';
import {
  claimTicketAtomically,
  closeTicketAtomically,
  createTicket as insertTicket,
  findAuthorizedTicketById,
  getClientTicketStats,
  getTechnicianTicketStats,
  listAuthorizedTickets,
  releaseTicketAtomically,
  ticketExists,
  updateClassificationAtomically,
} from '../repositories/ticketsRepository.js';
import type {
  CreateTicketBody,
  ListTicketsQuery,
  UpdateAssignmentBody,
  UpdateClassificationBody,
} from '../schemas/ticketSchemas.js';
import type {
  AuthenticatedUser,
  ClientTicketStats,
  PaginationMeta,
  TechnicianTicketStats,
  TicketRecord,
} from '../types/domain.js';
import {
  createBadRequestError,
  createConflictError,
  createForbiddenError,
  createNotFoundError,
  createTicketNotFoundError,
} from '../utils/errors.js';
import type { AiService } from './ai/aiService.js';

export async function createTicket(
  pool: DatabasePool,
  currentUser: AuthenticatedUser,
  input: CreateTicketBody,
  aiService?: AiService
): Promise<TicketRecord> {
  const product = await findProductById(pool, input.id_produit);
  if (!product) {
    throw createNotFoundError(
      'PRODUCT_NOT_FOUND',
      'Le produit sélectionné est introuvable.'
    );
  }

  const created = await insertTicket(pool, {
    titre: input.titre,
    description: input.description,
    idClient: currentUser.id_utilisateur,
    idProduit: product.id_produit,
  });

  if (aiService) {
    return aiService.startInitialClassification(created);
  }
  return created;
}

export async function getTicketStats(
  pool: DatabasePool,
  currentUser: AuthenticatedUser
): Promise<ClientTicketStats | TechnicianTicketStats> {
  if (currentUser.role === 'CLIENT') {
    return getClientTicketStats(pool, currentUser.id_utilisateur);
  }
  return getTechnicianTicketStats(pool, currentUser.id_utilisateur);
}

export async function listTickets(
  pool: DatabasePool,
  currentUser: AuthenticatedUser,
  query: ListTicketsQuery
): Promise<{ items: TicketRecord[]; meta: PaginationMeta }> {
  // Clients are strictly forbidden from filtering by urgency (RG-016).
  if (
    currentUser.role === 'CLIENT' &&
    (query.priorite !== undefined || query.unrated !== undefined)
  ) {
    throw createForbiddenError(
      'FORBIDDEN_FILTER',
      "Le filtre d'urgence n'est pas autorisé pour le rôle client."
    );
  }

  const { items, total } = await listAuthorizedTickets(pool, currentUser, {
    page: query.page,
    limit: query.limit,
    search: query.search,
    statut: query.statut,
    idCategorie: query.id_categorie,
    unclassified: query.unclassified,
    priorite: query.priorite,
    unrated: query.unrated,
    view: query.view,
    sort: query.sort,
  });

  const totalPages = total === 0 ? 0 : Math.ceil(total / query.limit);

  return {
    items,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages,
    },
  };
}

export async function getTicketById(
  pool: DatabasePool,
  ticketId: number,
  currentUser: AuthenticatedUser
): Promise<TicketRecord> {
  const ticket = await findAuthorizedTicketById(pool, ticketId, currentUser);
  if (!ticket) {
    throw createTicketNotFoundError();
  }
  return ticket;
}

export async function updateTicketAssignment(
  pool: DatabasePool,
  ticketId: number,
  currentUser: AuthenticatedUser,
  body: UpdateAssignmentBody
): Promise<TicketRecord> {
  if (body.action === 'CLAIM') {
    const claimed = await claimTicketAtomically(
      pool,
      ticketId,
      currentUser.id_utilisateur
    );
    if (claimed) {
      return claimed;
    }

    const exists = await ticketExists(pool, ticketId);
    if (!exists) {
      throw createTicketNotFoundError();
    }

    throw createConflictError(
      'TICKET_UNAVAILABLE',
      'Ce ticket ne peut pas être pris en charge car il est déjà attribué ou clôturé.'
    );
  }

  const released = await releaseTicketAtomically(
    pool,
    ticketId,
    currentUser.id_utilisateur
  );
  if (released) {
    return released;
  }

  const authorizedTicket = await findAuthorizedTicketById(pool, ticketId, currentUser);
  if (!authorizedTicket) {
    throw createTicketNotFoundError();
  }

  throw createConflictError(
    'TICKET_INVALID_STATE',
    'Ce ticket ne peut pas être libéré dans son état actuel.'
  );
}

export async function closeTicket(
  pool: DatabasePool,
  ticketId: number,
  currentUser: AuthenticatedUser
): Promise<TicketRecord> {
  const closed = await closeTicketAtomically(
    pool,
    ticketId,
    currentUser.id_utilisateur
  );
  if (closed) {
    return closed;
  }

  const authorizedTicket = await findAuthorizedTicketById(pool, ticketId, currentUser);
  if (!authorizedTicket) {
    throw createTicketNotFoundError();
  }

  throw createConflictError(
    'TICKET_INVALID_STATE',
    'Ce ticket ne peut pas être clôturé dans son état actuel.'
  );
}

export async function updateTicketClassification(
  pool: DatabasePool,
  ticketId: number,
  currentUser: AuthenticatedUser,
  body: UpdateClassificationBody
): Promise<TicketRecord> {
  if (body.id_categorie !== undefined) {
    const category = await findCategoryById(pool, body.id_categorie);
    if (!category) {
      throw createBadRequestError(
        'INVALID_CATEGORY',
        "La catégorie sélectionnée n'existe pas."
      );
    }
  }

  const updated = await updateClassificationAtomically(
    pool,
    ticketId,
    currentUser.id_utilisateur,
    {
      idCategorie: body.id_categorie,
      priorite: body.priorite,
    }
  );
  if (updated) {
    return updated;
  }

  const authorizedTicket = await findAuthorizedTicketById(pool, ticketId, currentUser);
  if (!authorizedTicket) {
    throw createTicketNotFoundError();
  }

  throw createConflictError(
    'TICKET_INVALID_STATE',
    'Le classement ne peut être modifié que sur un ticket en cours dont vous êtes responsable.'
  );
}
