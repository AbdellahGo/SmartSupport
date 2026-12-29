import type { AppConfig } from '../../config/env.js';
import type { DatabasePool } from '../../db/pool.js';
import { findCategoryByLabel } from '../../repositories/categoriesRepository.js';
import { listMessagesByTicketId } from '../../repositories/messagesRepository.js';
import {
  completeInitialClassificationIfCurrent,
  completeManualRetryClassificationIfCurrent,
  findAuthorizedTicketById,
  markClassificationFailedIfCurrent,
  markInitialClassificationStarted,
  markManualRetryFailedIfCurrent,
  reserveManualRetryClassification,
} from '../../repositories/ticketsRepository.js';
import type { AuthenticatedUser, TicketRecord } from '../../types/domain.js';
import {
  AppError,
  createConflictError,
  createTicketNotFoundError,
} from '../../utils/errors.js';
import type { AiProviderClient } from './aiProviderClient.js';

export interface AiService {
  startInitialClassification(ticket: TicketRecord): Promise<TicketRecord>;
  retryClassification(
    ticketId: number,
    currentUser: AuthenticatedUser
  ): Promise<TicketRecord>;
  generateDraft(
    ticketId: number,
    currentUser: AuthenticatedUser
  ): Promise<{ draft: string; provider: string }>;
  waitForPendingClassifications(): Promise<void>;
}

export function createAiService(
  pool: DatabasePool,
  config: AppConfig,
  providerClient: AiProviderClient
): AiService {
  // Ensures at most one active classification run per ticket within this Node.js process (RG-006, INV-10).
  const activeClassificationTicketIds = new Set<number>();
  const pendingBackgroundTasks = new Set<Promise<void>>();

  async function resolveCategoryId(label: string): Promise<number> {
    const category = await findCategoryByLabel(pool, label);
    if (!category) {
      throw new AppError(
        503,
        'AI_INVALID_OUTPUT',
        "La catégorie retournée par l'IA ne correspond à aucune entrée du référentiel."
      );
    }
    return category.id_categorie;
  }

  return {
    async startInitialClassification(ticket: TicketRecord): Promise<TicketRecord> {
      const startedTicket = await markInitialClassificationStarted(pool, ticket.id_ticket);
      if (!startedTicket) {
        return ticket;
      }

      const startedVersion = startedTicket.ai_classification_version;
      activeClassificationTicketIds.add(startedTicket.id_ticket);

      const task = (async () => {
        try {
          const parsed = await providerClient.classifyTicket({
            titre: startedTicket.titre,
            description: startedTicket.description,
            produitNom: startedTicket.produit_nom,
            produitVersion: startedTicket.produit_version,
          });
          const categoryId = await resolveCategoryId(parsed.categorie);

          await completeInitialClassificationIfCurrent(pool, {
            ticketId: startedTicket.id_ticket,
            expectedVersion: startedVersion,
            idCategorie: categoryId,
            priorite: parsed.priorite,
          });
        } catch {
          try {
            await markClassificationFailedIfCurrent(pool, {
              ticketId: startedTicket.id_ticket,
              expectedVersion: startedVersion,
            });
          } catch {
            // Swallow secondary persistence errors so background triage never causes unhandled rejections.
          }
        } finally {
          activeClassificationTicketIds.delete(startedTicket.id_ticket);
        }
      })();

      pendingBackgroundTasks.add(task);
      void task.finally(() => {
        pendingBackgroundTasks.delete(task);
      });

      return startedTicket;
    },

    async retryClassification(
      ticketId: number,
      currentUser: AuthenticatedUser
    ): Promise<TicketRecord> {
      const ticket = await findAuthorizedTicketById(pool, ticketId, currentUser);
      if (!ticket) {
        throw createTicketNotFoundError();
      }

      if (ticket.statut !== 'EN_COURS' || ticket.id_technicien !== currentUser.id_utilisateur) {
        throw createConflictError(
          'TICKET_INVALID_STATE',
          'La relance du tri IA est réservée au technicien responsable d’un ticket en cours.'
        );
      }

      if (ticket.id_categorie !== null && ticket.priorite !== null) {
        throw createConflictError(
          'CLASSIFICATION_ALREADY_COMPLETE',
          'Ce ticket dispose déjà d’une catégorie et d’une priorité.'
        );
      }

      if (activeClassificationTicketIds.has(ticketId)) {
        throw createConflictError(
          'CLASSIFICATION_ALREADY_RUNNING',
          'Une analyse de classification est déjà en cours sur ce ticket.'
        );
      }

      activeClassificationTicketIds.add(ticketId);
      try {
        const staleThresholdMs = config.ai.timeoutMs * 2;
        const reservedTicket = await reserveManualRetryClassification(pool, {
          ticketId,
          technicianId: currentUser.id_utilisateur,
          staleThresholdMs,
        });

        if (!reservedTicket) {
          throw createConflictError(
            'CLASSIFICATION_NOT_RETRYABLE',
            "La relance du tri IA n'est pas autorisée dans l'état actuel du ticket."
          );
        }

        const expectedVersion = reservedTicket.ai_classification_version;

        try {
          const parsed = await providerClient.classifyTicket({
            titre: reservedTicket.titre,
            description: reservedTicket.description,
            produitNom: reservedTicket.produit_nom,
            produitVersion: reservedTicket.produit_version,
          });
          const categoryId = await resolveCategoryId(parsed.categorie);

          const updatedTicket = await completeManualRetryClassificationIfCurrent(pool, {
            ticketId,
            technicianId: currentUser.id_utilisateur,
            expectedVersion,
            idCategorie: categoryId,
            priorite: parsed.priorite,
          });

          if (!updatedTicket) {
            throw createConflictError(
              'CLASSIFICATION_OBSOLETE',
              "L'analyse IA est devenue obsolète suite à une modification du ticket. Vos valeurs existantes ont été conservées."
            );
          }

          return updatedTicket;
        } catch (error) {
          if (error instanceof AppError && error.code === 'CLASSIFICATION_OBSOLETE') {
            throw error;
          }

          await markManualRetryFailedIfCurrent(pool, {
            ticketId,
            technicianId: currentUser.id_utilisateur,
            expectedVersion,
          });
          throw error;
        }
      } finally {
        activeClassificationTicketIds.delete(ticketId);
      }
    },

    async generateDraft(
      ticketId: number,
      currentUser: AuthenticatedUser
    ): Promise<{ draft: string; provider: string }> {
      const ticket = await findAuthorizedTicketById(pool, ticketId, currentUser);
      if (!ticket) {
        throw createTicketNotFoundError();
      }

      if (ticket.statut !== 'EN_COURS' || ticket.id_technicien !== currentUser.id_utilisateur) {
        throw createConflictError(
          'TICKET_INVALID_STATE',
          "La génération d'ébauche IA est réservée au technicien responsable d’un ticket en cours."
        );
      }

      const existingMessages = await listMessagesByTicketId(pool, ticketId);

      const draft = await providerClient.generateDraft(
        {
          titre: ticket.titre,
          description: ticket.description,
          produitNom: ticket.produit_nom,
          produitVersion: ticket.produit_version,
        },
        existingMessages.map((message) => ({
          role: message.auteur_role,
          contenu: message.contenu,
          dateEnvoi: message.date_envoi,
        }))
      );

      // Re-verify ownership and EN_COURS state before returning the draft (RG-008, RG-013).
      const refreshedTicket = await findAuthorizedTicketById(pool, ticketId, currentUser);
      if (
        !refreshedTicket ||
        refreshedTicket.statut !== 'EN_COURS' ||
        refreshedTicket.id_technicien !== currentUser.id_utilisateur
      ) {
        throw createConflictError(
          'TICKET_INVALID_STATE',
          "Le ticket n'est plus en cours sous votre responsabilité."
        );
      }

      return {
        draft,
        provider: providerClient.providerName,
      };
    },

    async waitForPendingClassifications(): Promise<void> {
      while (pendingBackgroundTasks.size > 0) {
        await Promise.allSettled([...pendingBackgroundTasks]);
      }
    },
  };
}
