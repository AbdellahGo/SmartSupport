import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Send } from 'lucide-react';
import { z } from 'zod';
import { ApiError } from '../../api/apiClient';
import { AiStatusBadge } from '../../components/ui/AiStatusBadge';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { CategoryBadge } from '../../components/ui/CategoryBadge';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { PriorityBadge } from '../../components/ui/PriorityBadge';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Textarea } from '../../components/ui/Textarea';
import { TicketInaccessibleState } from '../../components/ui/TicketInaccessibleState';
import {
  useCreateMessageMutation,
  useTicketMessages,
} from '../../hooks/useTicketMessages';
import { useTicketDetail } from '../../hooks/useTickets';
import {
  formatDateTime,
  formatMessageAuthor,
  formatProductLabel,
  formatTechnicianName,
  formatTicketNumber,
  parseTicketId,
} from '../../utils/formatters';

const messageFormSchema = z.object({
  contenu: z
    .string()
    .trim()
    .min(1, 'Veuillez saisir un message avant de l\'envoyer.')
    .max(10000, 'Le message ne peut pas dépasser 10 000 caractères.'),
});

export function ClientTicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const ticketId = parseTicketId(id);

  const ticketQuery = useTicketDetail(ticketId);
  // Only fetch messages once the ticket lookup succeeds to avoid double 404 requests.
  const messagesQuery = useTicketMessages(ticketId, ticketQuery.isSuccess);
  const createMessageMutation = useCreateMessageMutation(ticketId ?? -1);

  const [messageText, setMessageText] = useState('');
  const [messageFieldError, setMessageFieldError] = useState<string | null>(
    null
  );
  const [sendError, setSendError] = useState<string | null>(null);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);

  if (ticketId === null) {
    return (
      <TicketInaccessibleState
        backTo="/client/tickets"
        backLabel="Retour à mes tickets"
      />
    );
  }

  const isRefreshing = ticketQuery.isFetching || messagesQuery.isFetching;

  function handleRefresh() {
    setSendError(null);
    void ticketQuery.refetch();
    if (ticketQuery.isSuccess) {
      void messagesQuery.refetch();
    }
  }

  if (ticketQuery.isLoading) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white">
        <LoadingState label="Chargement du ticket…" />
      </div>
    );
  }

  if (ticketQuery.isError) {
    if (
      ticketQuery.error instanceof ApiError &&
      ticketQuery.error.status === 404
    ) {
      return (
        <TicketInaccessibleState
          backTo="/client/tickets"
          backLabel="Retour à mes tickets"
        />
      );
    }

    return (
      <ErrorState
        title="Impossible de charger ce ticket"
        message={
          ticketQuery.error instanceof Error
            ? ticketQuery.error.message
            : 'Une erreur est survenue lors du chargement du ticket.'
        }
        onRetry={handleRefresh}
        extraAction={
          <Link to="/client/tickets">
            <Button variant="ghost">Retour à mes tickets</Button>
          </Link>
        }
      />
    );
  }

  const ticket = ticketQuery.data;
  if (!ticket) {
    return (
      <TicketInaccessibleState
        backTo="/client/tickets"
        backLabel="Retour à mes tickets"
      />
    );
  }

  const hasMissingClassification =
    ticket.id_categorie === null || ticket.priorite === null;
  const assignedTechnician = formatTechnicianName(ticket);
  const messages = messagesQuery.data ?? [];

  async function handleSendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessageFieldError(null);
    setSendError(null);
    setSendSuccess(null);

    const validation = messageFormSchema.safeParse({ contenu: messageText });
    if (!validation.success) {
      setMessageFieldError(
        validation.error.issues[0]?.message ?? 'Message invalide.'
      );
      return;
    }

    try {
      await createMessageMutation.mutateAsync({
        contenu: validation.data.contenu,
        source: 'MANUAL',
      });
      setMessageText('');
      setSendSuccess('Votre message a été envoyé.');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setSendError(
          "Le statut de ce ticket a changé et ne permet plus l'envoi de messages. La vue a été actualisée."
        );
        void ticketQuery.refetch();
        void messagesQuery.refetch();
      } else if (error instanceof ApiError && error.status === 404) {
        void ticketQuery.refetch();
      } else if (error instanceof ApiError && error.isNetworkError) {
        setSendError(
          "Impossible de confirmer l'envoi du message (erreur réseau). Cliquez sur Actualiser avant de réessayer."
        );
      } else {
        setSendError(
          error instanceof Error
            ? error.message
            : "Impossible d'envoyer le message pour le moment."
        );
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          to="/client/tickets"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Retour à mes tickets
        </Link>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          Actualiser
        </Button>
      </div>

      {/* Header & Immutable Metadata */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs font-medium tabular-nums text-slate-500">
                {formatTicketNumber(ticket.id_ticket)}
              </span>
              <StatusBadge status={ticket.statut} />
              <AiStatusBadge
                status={ticket.ai_classification_status}
                hasMissingClassification={hasMissingClassification}
              />
            </div>

            <h1 className="mt-3 text-xl font-semibold tracking-tight text-slate-900">
              {ticket.titre}
            </h1>

            <div className="mt-4 border-t border-slate-200 pt-4">
              <p className="text-xs font-medium text-slate-500 mb-2">
                Description initiale (non modifiable)
              </p>
              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">
                {ticket.description}
              </p>
            </div>
          </section>

          {/* Chronological Message Thread (sent messages only, zero AI drafts) */}
          <section
            aria-label="Échanges"
            className="rounded-lg border border-slate-200 bg-white"
          >
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Échanges ({messages.length})
              </h2>
            </div>

            <div className="p-6">
              {messagesQuery.isLoading ? (
                <LoadingState label="Chargement des échanges…" />
              ) : messagesQuery.isError ? (
                <ErrorState
                  title="Impossible de charger les messages"
                  message={
                    messagesQuery.error instanceof Error
                      ? messagesQuery.error.message
                      : 'Une erreur est survenue lors du chargement des échanges.'
                  }
                  onRetry={() => void messagesQuery.refetch()}
                />
              ) : messages.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">
                  Aucun message n'a encore été envoyé sur ce ticket.
                </p>
              ) : (
                <ul className="space-y-4">
                  {messages.map((message) => {
                    const isTechnician = message.auteur_role === 'TECHNICIAN';
                    return (
                      <li
                        key={message.id_message}
                        className={`rounded-lg border p-4 ${
                          isTechnician
                            ? 'border-blue-200 bg-blue-50'
                            : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-semibold text-slate-900">
                              {formatMessageAuthor(message)}
                            </span>
                            <span
                              className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium ${
                                isTechnician
                                  ? 'bg-white text-blue-700 border border-blue-200'
                                  : 'bg-white text-slate-600 border border-slate-200'
                              }`}
                            >
                              {isTechnician ? 'Support TechSolutions' : 'Vous'}
                            </span>
                          </div>
                          <span className="font-mono text-xs font-medium tabular-nums text-slate-500">
                            {formatDateTime(message.date_envoi)}
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">
                          {message.contenu}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="border-t border-slate-200 bg-slate-50 p-6 rounded-b-lg">
              {ticket.statut === 'EN_COURS' && (
                <form
                  onSubmit={(event) => void handleSendMessage(event)}
                  noValidate
                  className="space-y-3"
                >
                  {sendError && (
                    <AlertBanner variant="error">{sendError}</AlertBanner>
                  )}
                  {sendSuccess && (
                    <AlertBanner variant="success">{sendSuccess}</AlertBanner>
                  )}

                  <Textarea
                    label="Répondre au support"
                    name="contenu"
                    rows={4}
                    maxLength={10000}
                    placeholder="Saisissez votre message…"
                    value={messageText}
                    onChange={(event) => {
                      setMessageText(event.target.value);
                      if (sendSuccess) {
                        setSendSuccess(null);
                      }
                    }}
                    error={messageFieldError ?? undefined}
                  />

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      isLoading={createMessageMutation.isPending}
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      {createMessageMutation.isPending
                        ? 'Envoi en cours…'
                        : 'Envoyer le message'}
                    </Button>
                  </div>
                </form>
              )}

              {ticket.statut === 'OUVERT' && (
                <AlertBanner variant="info" title="Ticket en attente de prise en charge">
                  Ce ticket n'est pas encore attribué à un technicien. La
                  messagerie sera ouverte dès qu'il passera au statut{' '}
                  <strong>EN_COURS</strong>.
                </AlertBanner>
              )}

              {ticket.statut === 'FERME' && (
                <AlertBanner variant="info" title="Ticket clôturé — lecture seule">
                  Ce ticket est fermé depuis le{' '}
                  <span className="font-mono font-medium">
                    {formatDateTime(ticket.date_cloture)}
                  </span>
                  . Aucun nouveau message ne peut être ajouté et la réouverture
                  n'est pas disponible.
                </AlertBanner>
              )}
            </div>
          </section>
        </div>

        {/* Right Info Sidebar */}
        <aside className="space-y-4">
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-[15px] font-semibold text-slate-900 border-b border-slate-200 pb-3">
              Informations
            </h2>

            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-500">Produit</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {formatProductLabel(
                    ticket.produit_nom,
                    ticket.produit_version
                  )}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-slate-500">Statut</dt>
                <dd className="mt-1">
                  <StatusBadge status={ticket.statut} />
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-slate-500">Catégorie</dt>
                <dd className="mt-1">
                  <CategoryBadge label={ticket.categorie_libelle} />
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-slate-500">Priorité</dt>
                <dd className="mt-1">
                  <PriorityBadge priority={ticket.priorite} />
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Date de création
                </dt>
                <dd className="mt-1 font-mono text-xs font-medium tabular-nums text-slate-700">
                  {formatDateTime(ticket.date_creation)}
                </dd>
              </div>

              {ticket.statut === 'FERME' && (
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Date de clôture
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-medium tabular-nums text-slate-700">
                    {formatDateTime(ticket.date_cloture)}
                  </dd>
                </div>
              )}

              <div>
                <dt className="text-xs font-medium text-slate-500">
                  {ticket.statut === 'FERME'
                    ? 'Dernier responsable'
                    : 'Technicien assigné'}
                </dt>
                <dd className="mt-1 text-slate-700">
                  {assignedTechnician ?? 'Non attribué'}
                </dd>
              </div>
            </dl>

            {hasMissingClassification &&
              ticket.ai_classification_status === 'EN_COURS' && (
                <AlertBanner variant="info" className="text-xs">
                  Le classement automatique est en cours. Cliquez sur{' '}
                  <strong>Actualiser</strong> dans quelques instants pour voir
                  le résultat.
                </AlertBanner>
              )}
          </section>
        </aside>
      </div>
    </div>
  );
}
