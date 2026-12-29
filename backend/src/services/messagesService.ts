import { withTransaction, type DatabasePool } from '../db/pool.js';
import {
  insertMessage,
  listMessagesByTicketId,
  lockTicketForMessage,
} from '../repositories/messagesRepository.js';
import { findAuthorizedTicketById } from '../repositories/ticketsRepository.js';
import type { CreateMessageBody } from '../schemas/messageSchemas.js';
import type { AuthenticatedUser, MessageRecord } from '../types/domain.js';
import {
  createConflictError,
  createForbiddenError,
  createTicketNotFoundError,
} from '../utils/errors.js';

export async function listTicketMessages(
  pool: DatabasePool,
  ticketId: number,
  currentUser: AuthenticatedUser
): Promise<MessageRecord[]> {
  const authorizedTicket = await findAuthorizedTicketById(pool, ticketId, currentUser);
  if (!authorizedTicket) {
    throw createTicketNotFoundError();
  }

  return listMessagesByTicketId(pool, ticketId);
}

export async function createTicketMessage(
  pool: DatabasePool,
  ticketId: number,
  currentUser: AuthenticatedUser,
  body: CreateMessageBody
): Promise<MessageRecord> {
  if (body.source === 'AI_ASSISTED' && currentUser.role !== 'TECHNICIAN') {
    throw createForbiddenError(
      'FORBIDDEN',
      "Seul un technicien responsable peut envoyer une réponse assistée par IA."
    );
  }

  return withTransaction(pool, async (client) => {
    const lockedTicket = await lockTicketForMessage(client, ticketId);
    if (!lockedTicket) {
      throw createTicketNotFoundError();
    }

    // Authorize before disclosing whether the ticket is OUVERT, EN_COURS, or FERME (ARB-21).
    if (currentUser.role === 'CLIENT') {
      if (lockedTicket.id_client !== currentUser.id_utilisateur) {
        throw createTicketNotFoundError();
      }
    } else {
      const isAvailableOpenTicket =
        lockedTicket.statut === 'OUVERT' && lockedTicket.id_technicien === null;
      const isAssignedToCurrentTech =
        lockedTicket.id_technicien === currentUser.id_utilisateur;

      if (!isAvailableOpenTicket && !isAssignedToCurrentTech) {
        throw createTicketNotFoundError();
      }
    }

    if (lockedTicket.statut !== 'EN_COURS') {
      throw createConflictError(
        'TICKET_NOT_IN_PROGRESS',
        "L'envoi de messages est uniquement autorisé lorsque le ticket est en cours de traitement."
      );
    }

    return insertMessage(client, {
      contenu: body.contenu,
      idTicket: ticketId,
      idAuteur: currentUser.id_utilisateur,
    });
  });
}
