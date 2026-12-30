import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  RefreshCw,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { z } from 'zod';
import { ApiError } from '../../api/apiClient';
import { AiStatusBadge } from '../../components/ui/AiStatusBadge';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { CategoryBadge } from '../../components/ui/CategoryBadge';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { PriorityBadge } from '../../components/ui/PriorityBadge';
import { Select } from '../../components/ui/Select';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Textarea } from '../../components/ui/Textarea';
import { TicketInaccessibleState } from '../../components/ui/TicketInaccessibleState';
import { useCategories } from '../../hooks/useCatalog';
import {
  useGenerateAiDraftMutation,
  useRetryClassificationMutation,
} from '../../hooks/useTicketAi';
import {
  useCreateMessageMutation,
  useTicketMessages,
} from '../../hooks/useTicketMessages';
import {
  useCloseTicketMutation,
  useTicketDetail,
  useUpdateAssignmentMutation,
  useUpdateClassificationMutation,
} from '../../hooks/useTickets';
import type {
  TicketPriority,
  UpdateClassificationPayload,
} from '../../types/api';
import {
  formatDateTime,
  formatMessageAuthor,
  formatProductLabel,
  formatTechnicianName,
  formatTicketClientLabel,
  formatTicketNumber,
  parseTicketId,
} from '../../utils/formatters';

const manualMessageSchema = z.object({
  contenu: z
    .string()
    .trim()
    .min(1, 'Veuillez saisir une réponse avant de l\'envoyer.')
    .max(10000, 'Le message ne peut pas dépasser 10 000 caractères.'),
});

function formatAiErrorMessage(error: unknown, context: 'draft' | 'classify'): string {
  if (error instanceof ApiError) {
    if (error.status === 504 || error.code === 'AI_TIMEOUT') {
      return context === 'classify'
        ? "Le service IA n'a pas répondu dans le délai imparti. Aucune valeur existante n'a été écrasée et aucune relance automatique n'est effectuée."
        : "Le service IA n'a pas répondu dans le délai imparti. Aucun message n'a été envoyé et aucune relance automatique n'est effectuée.";
    }
    if (error.status === 429 || error.code === 'AI_QUOTA_EXCEEDED') {
      return context === 'classify'
        ? "Le quota du fournisseur IA est temporairement dépassé. Aucune valeur existante n'a été écrasée."
        : "Le quota du fournisseur IA est temporairement dépassé. Aucun message n'a été envoyé.";
    }
    if (error.code === 'CLASSIFICATION_OBSOLETE') {
      return "L'analyse IA est devenue obsolète suite à une modification du ticket. Vos valeurs existantes ont été conservées.";
    }
    if (error.status === 503) {
      return context === 'classify'
        ? `${error.message} Aucune valeur existante n'a été écrasée.`
        : `${error.message} Aucun message n'a été envoyé.`;
    }
    return error.message;
  }

  return context === 'classify'
    ? "Impossible de relancer le tri IA. Aucune valeur existante n'a été écrasée."
    : "Impossible de générer une ébauche IA. Aucun message n'a été envoyé.";
}

export function TechnicianTicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const ticketId = parseTicketId(id);
  const safeTicketId = ticketId ?? -1;

  const ticketQuery = useTicketDetail(ticketId);
  // Only fetch messages once the ticket lookup succeeds to avoid double 404 requests.
  const messagesQuery = useTicketMessages(ticketId, ticketQuery.isSuccess);
  const categoriesQuery = useCategories();

  const assignmentMutation = useUpdateAssignmentMutation(safeTicketId);
  const closeMutation = useCloseTicketMutation(safeTicketId);
  const classificationMutation = useUpdateClassificationMutation(safeTicketId);
  const retryClassificationMutation = useRetryClassificationMutation(safeTicketId);
  const generateDraftMutation = useGenerateAiDraftMutation(safeTicketId);
  const createMessageMutation = useCreateMessageMutation(safeTicketId);

  const [assignmentError, setAssignmentError] = useState<string | null>(null);
  const [assignmentSuccess, setAssignmentSuccess] = useState<string | null>(null);

  const [isReleaseModalOpen, setIsReleaseModalOpen] = useState(false);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);

  const [categorySelection, setCategorySelection] = useState('');
  const [prioritySelection, setPrioritySelection] = useState<TicketPriority | ''>('');
  const [classificationError, setClassificationError] = useState<string | null>(null);
  const [classificationSuccess, setClassificationSuccess] = useState<string | null>(null);

  const [retryAiError, setRetryAiError] = useState<string | null>(null);
  const [retryAiSuccess, setRetryAiSuccess] = useState<string | null>(null);

  const [manualText, setManualText] = useState('');
  const [manualFieldError, setManualFieldError] = useState<string | null>(null);
  const [manualError, setManualError] = useState<string | null>(null);
  const [manualSuccess, setManualSuccess] = useState<string | null>(null);
  const [activeReplySource, setActiveReplySource] = useState<'MANUAL' | 'AI_ASSISTED' | null>(null);

  const [draftText, setDraftText] = useState('');
  const [validatedDraftText, setValidatedDraftText] = useState<string | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [draftSuccess, setDraftSuccess] = useState<string | null>(null);
  const [hasGeneratedDraft, setHasGeneratedDraft] = useState(false);

  const ticket = ticketQuery.data;

  // Keep classification selects synchronized with the latest persisted server values.
  useEffect(() => {
    if (!ticket) {
      return;
    }
    setCategorySelection(
      ticket.id_categorie !== null ? String(ticket.id_categorie) : ''
    );
    setPrioritySelection(ticket.priorite ?? '');
  }, [ticket?.id_ticket, ticket?.id_categorie, ticket?.priorite]);

  // Clear private draft state when switching to a different ticket URL.
  useEffect(() => {
    setDraftText('');
    setValidatedDraftText(null);
    setDraftError(null);
    setDraftSuccess(null);
    setHasGeneratedDraft(false);
    setManualText('');
    setManualFieldError(null);
    setManualError(null);
    setManualSuccess(null);
    setActiveReplySource(null);
    setAssignmentError(null);
    setAssignmentSuccess(null);
    setClassificationError(null);
    setClassificationSuccess(null);
    setRetryAiError(null);
    setRetryAiSuccess(null);
    setIsReleaseModalOpen(false);
    setIsCloseModalOpen(false);
  }, [ticketId]);

  if (ticketId === null) {
    return (
      <TicketInaccessibleState
        backTo="/technician/tickets"
        backLabel="Retour à Gestion des tickets"
      />
    );
  }

  const isRefreshing = ticketQuery.isFetching || messagesQuery.isFetching;

  function handleRefresh() {
    setAssignmentError(null);
    setRetryAiError(null);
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
          backTo="/technician/tickets"
          backLabel="Retour à Gestion des tickets"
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
          <Link to="/technician/tickets">
            <Button variant="ghost">Retour à Gestion des tickets</Button>
          </Link>
        }
      />
    );
  }

  if (!ticket) {
    return (
      <TicketInaccessibleState
        backTo="/technician/tickets"
        backLabel="Retour à Gestion des tickets"
      />
    );
  }

  const hasMissingClassification =
    ticket.id_categorie === null || ticket.priorite === null;
  const canRetryAiClassification =
    ticket.statut === 'EN_COURS' &&
    hasMissingClassification &&
    (ticket.ai_classification_status === 'ECHEC' ||
      ticket.ai_classification_status === 'INVALIDE');
  const isAiRunningWithGap =
    hasMissingClassification && ticket.ai_classification_status === 'EN_COURS';

  const currentCategoryString =
    ticket.id_categorie !== null ? String(ticket.id_categorie) : '';
  const currentPriorityString = ticket.priorite ?? '';
  const hasCategoryChanged =
    categorySelection.length > 0 && categorySelection !== currentCategoryString;
  const hasPriorityChanged =
    prioritySelection.length > 0 && prioritySelection !== currentPriorityString;
  const hasClassificationChanges = hasCategoryChanged || hasPriorityChanged;

  const isDraftValidated =
    validatedDraftText !== null &&
    draftText.trim().length > 0 &&
    draftText === validatedDraftText;

  const messages = messagesQuery.data ?? [];
  const assignedTechnician = formatTechnicianName(ticket);

  async function handleClaim() {
    setAssignmentError(null);
    setAssignmentSuccess(null);

    try {
      await assignmentMutation.mutateAsync({ action: 'CLAIM' });
      setAssignmentSuccess('Ticket pris en charge avec succès.');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setAssignmentError(
          'Ce ticket ne peut plus être pris en charge (déjà attribué ou clôturé). La vue a été actualisée.'
        );
        void ticketQuery.refetch();
      } else {
        setAssignmentError(
          error instanceof Error
            ? error.message
            : 'Impossible de prendre en charge ce ticket.'
        );
      }
    }
  }

  async function handleConfirmRelease() {
    setAssignmentError(null);
    setAssignmentSuccess(null);

    try {
      await assignmentMutation.mutateAsync({
        action: 'RELEASE',
        confirmed: true,
      });
      setIsReleaseModalOpen(false);
      setDraftText('');
      setValidatedDraftText(null);
      setHasGeneratedDraft(false);
      setDraftError(null);
      setDraftSuccess(null);
      setManualText('');
      setManualFieldError(null);
      setManualError(null);
      setManualSuccess(null);
      setAssignmentSuccess(
        'Ticket libéré et remis dans la file Disponibles. Les messages envoyés ont été conservés.'
      );
    } catch (error) {
      setIsReleaseModalOpen(false);
      if (error instanceof ApiError && error.status === 409) {
        setAssignmentError(
          'Impossible de libérer ce ticket : son état a changé. La vue a été actualisée.'
        );
        void ticketQuery.refetch();
      } else {
        setAssignmentError(
          error instanceof Error
            ? error.message
            : 'Impossible de libérer ce ticket.'
        );
      }
    }
  }

  async function handleConfirmClose() {
    setAssignmentError(null);
    setAssignmentSuccess(null);

    try {
      await closeMutation.mutateAsync();
      setIsCloseModalOpen(false);
      setDraftText('');
      setValidatedDraftText(null);
      setHasGeneratedDraft(false);
      setDraftError(null);
      setDraftSuccess(null);
      setManualText('');
      setManualFieldError(null);
      setManualError(null);
      setManualSuccess(null);
      setAssignmentSuccess(
        'Ticket clôturé avec succès. Il est désormais en lecture seule.'
      );
    } catch (error) {
      setIsCloseModalOpen(false);
      if (error instanceof ApiError && error.status === 409) {
        setAssignmentError(
          'Impossible de clôturer ce ticket : son état a changé. La vue a été actualisée.'
        );
        void ticketQuery.refetch();
      } else {
        setAssignmentError(
          error instanceof Error
            ? error.message
            : 'Impossible de clôturer ce ticket.'
        );
      }
    }
  }

  async function handleSaveClassification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClassificationError(null);
    setClassificationSuccess(null);
    setRetryAiError(null);
    setRetryAiSuccess(null);

    const payload: UpdateClassificationPayload = {};
    if (hasCategoryChanged) {
      payload.id_categorie = Number(categorySelection);
    }
    if (hasPriorityChanged) {
      payload.priorite = prioritySelection as TicketPriority;
    }

    if (
      payload.id_categorie === undefined &&
      payload.priorite === undefined
    ) {
      return;
    }

    try {
      await classificationMutation.mutateAsync(payload);
      setClassificationSuccess('Classement enregistré.');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setClassificationError(
          "Le statut du ticket a changé et ne permet plus de modifier le classement. La vue a été actualisée."
        );
        void ticketQuery.refetch();
      } else {
        setClassificationError(
          error instanceof Error
            ? error.message
            : 'Impossible de mettre à jour le classement.'
        );
      }
    }
  }

  async function handleRetryClassification() {
    setRetryAiError(null);
    setRetryAiSuccess(null);
    setClassificationError(null);
    setClassificationSuccess(null);

    try {
      await retryClassificationMutation.mutateAsync();
      setRetryAiSuccess(
        'Tri IA relancé : les champs manquants ont été complétés sans écraser vos valeurs existantes.'
      );
    } catch (error) {
      setRetryAiError(formatAiErrorMessage(error, 'classify'));
      void ticketQuery.refetch();
    }
  }

  async function handleSendManualReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setManualFieldError(null);
    setManualError(null);
    setManualSuccess(null);

    const validation = manualMessageSchema.safeParse({ contenu: manualText });
    if (!validation.success) {
      setManualFieldError(
        validation.error.issues[0]?.message ?? 'Réponse invalide.'
      );
      return;
    }

    setActiveReplySource('MANUAL');
    try {
      await createMessageMutation.mutateAsync({
        contenu: validation.data.contenu,
        source: 'MANUAL',
      });
      setManualText('');
      setManualSuccess('Réponse manuelle envoyée au client.');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setManualError(
          "Le statut du ticket a changé et ne permet plus l'envoi de messages. La vue a été actualisée."
        );
        void ticketQuery.refetch();
        void messagesQuery.refetch();
      } else if (error instanceof ApiError && error.status === 404) {
        void ticketQuery.refetch();
      } else if (error instanceof ApiError && error.isNetworkError) {
        setManualError(
          "Impossible de confirmer l'envoi (erreur réseau). Cliquez sur Actualiser avant de réessayer."
        );
      } else {
        setManualError(
          error instanceof Error
            ? error.message
            : "Impossible d'envoyer la réponse."
        );
      }
    } finally {
      setActiveReplySource(null);
    }
  }

  async function handleGenerateDraft() {
    setDraftError(null);
    setDraftSuccess(null);
    // Regenerating always clears prior human validation (RG-008).
    setValidatedDraftText(null);

    try {
      const response = await generateDraftMutation.mutateAsync();
      setDraftText(response.draft);
      setHasGeneratedDraft(true);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setDraftError(
          "Le statut du ticket a changé et ne permet plus la génération d'ébauche IA. La vue a été actualisée."
        );
        void ticketQuery.refetch();
      } else {
        setDraftError(formatAiErrorMessage(error, 'draft'));
      }
    }
  }

  function handleDraftChange(nextValue: string) {
    setDraftText(nextValue);
    if (draftSuccess) {
      setDraftSuccess(null);
    }
    // Critical invariant (US-015-CA04): any modification invalidates approval immediately.
    if (validatedDraftText !== null && nextValue !== validatedDraftText) {
      setValidatedDraftText(null);
    }
  }

  function handleValidateDraft() {
    const trimmed = draftText.trim();
    if (trimmed.length === 0) {
      setDraftError('Le brouillon ne peut pas être vide pour être validé.');
      return;
    }
    setDraftError(null);
    setDraftSuccess(null);
    setValidatedDraftText(draftText);
  }

  async function handleSendValidatedDraft() {
    if (!isDraftValidated || validatedDraftText === null) {
      return;
    }

    setDraftError(null);
    setDraftSuccess(null);

    setActiveReplySource('AI_ASSISTED');
    try {
      await createMessageMutation.mutateAsync({
        contenu: validatedDraftText,
        source: 'AI_ASSISTED',
        validated: true,
      });
      setDraftText('');
      setValidatedDraftText(null);
      setHasGeneratedDraft(false);
      setDraftSuccess('La réponse validée a été envoyée au client.');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setDraftError(
          "Le statut du ticket a changé et ne permet plus l'envoi de messages. La vue a été actualisée."
        );
        void ticketQuery.refetch();
        void messagesQuery.refetch();
      } else if (error instanceof ApiError && error.status === 404) {
        void ticketQuery.refetch();
      } else if (error instanceof ApiError && error.isNetworkError) {
        setDraftError(
          "Impossible de confirmer l'envoi (erreur réseau). Cliquez sur Actualiser avant de réessayer."
        );
      } else {
        setDraftError(
          error instanceof Error
            ? error.message
            : "Impossible d'envoyer la réponse validée."
        );
      }
    } finally {
      setActiveReplySource(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          to="/technician/tickets"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Retour à Gestion des tickets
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

      {assignmentError && (
        <AlertBanner variant="error">{assignmentError}</AlertBanner>
      )}
      {assignmentSuccess && (
        <AlertBanner variant="success">{assignmentSuccess}</AlertBanner>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs font-medium tabular-nums text-slate-500">
                {formatTicketNumber(ticket.id_ticket)}
              </span>
              <StatusBadge status={ticket.statut} />
              <CategoryBadge label={ticket.categorie_libelle} />
              <PriorityBadge priority={ticket.priorite} />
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

          {ticket.statut === 'OUVERT' && (
            <AlertBanner variant="info" title="Ticket disponible">
              Prenez ce ticket en charge depuis le panneau de droite pour
              répondre au client, ajuster son classement ou utiliser le copilote
              IA.
            </AlertBanner>
          )}

          {ticket.statut === 'FERME' && (
            <AlertBanner variant="info" title="Ticket fermé — lecture seule">
              Ce ticket est clôturé depuis le{' '}
              <span className="font-mono font-medium">
                {formatDateTime(ticket.date_cloture)}
              </span>
              . Aucune réponse ni réouverture n'est possible en V1.
            </AlertBanner>
          )}

          {/* Chronological sent message thread (plain text React, zero edit/delete) */}
          <section
            aria-label="Échanges envoyés"
            className="rounded-lg border border-slate-200 bg-white"
          >
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Échanges envoyés ({messages.length})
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
                              {isTechnician ? 'Technicien' : 'Client'}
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
          </section>

          {/* Two explicitly separated reply workspaces for EN_COURS responsible technician */}
          {ticket.statut === 'EN_COURS' && (
            <>
              <section
                aria-label="1 · Réponse manuelle"
                className="rounded-lg border border-slate-200 bg-white p-6 space-y-4"
              >
                <div>
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    1 · Réponse manuelle
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Rédigez et envoyez directement une réponse au client. Cette
                    voie reste toujours disponible même si l'IA est
                    indisponible.
                  </p>
                </div>

                {manualError && (
                  <AlertBanner variant="error">{manualError}</AlertBanner>
                )}
                {manualSuccess && (
                  <AlertBanner variant="success">{manualSuccess}</AlertBanner>
                )}

                <form
                  onSubmit={(event) => void handleSendManualReply(event)}
                  noValidate
                  className="space-y-3"
                >
                  <Textarea
                    label="Message au client"
                    name="manual_contenu"
                    rows={4}
                    maxLength={10000}
                    placeholder="Rédigez votre réponse manuelle…"
                    value={manualText}
                    onChange={(event) => {
                      setManualText(event.target.value);
                      if (manualSuccess) {
                        setManualSuccess(null);
                      }
                    }}
                    error={manualFieldError ?? undefined}
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      isLoading={createMessageMutation.isPending && activeReplySource === 'MANUAL'}
                      disabled={createMessageMutation.isPending}
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      Envoyer la réponse
                    </Button>
                  </div>
                </form>
              </section>

              <section
                aria-label="2 · Copilote IA"
                className="rounded-lg border border-amber-300 bg-white p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[15px] font-semibold text-slate-900">
                      2 · Copilote IA
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Contrôle humain obligatoire en 4 étapes : générer,
                      relire/modifier, valider explicitement, puis envoyer.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded border border-amber-500 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 whitespace-nowrap">
                    <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    Brouillon privé — non visible client
                  </span>
                </div>

                {draftError && (
                  <AlertBanner variant="warning" title="Indisponibilité IA">
                    {draftError} Vous pouvez toujours répondre manuellement dans
                    le bloc <strong>1 · Réponse manuelle</strong> ci-dessus.
                  </AlertBanner>
                )}

                {draftSuccess && (
                  <AlertBanner variant="success">{draftSuccess}</AlertBanner>
                )}

                {/* Step 1 — Generate / Regenerate private draft */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">
                      Étape 1 — Génération :
                    </span>{' '}
                    produit un brouillon privé sans jamais l'envoyer.
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleGenerateDraft()}
                    isLoading={generateDraftMutation.isPending}
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    {hasGeneratedDraft || draftText.length > 0
                      ? 'Régénérer une ébauche'
                      : 'Générer une ébauche IA'}
                  </Button>
                </div>

                {/* Step 2 — Private edition */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800">
                      Étape 2 — Relecture et édition privée
                    </span>
                    {isDraftValidated ? (
                      <span className="inline-flex items-center gap-1 rounded border border-green-200 bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Validé
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                        Non validé
                      </span>
                    )}
                  </div>

                  <Textarea
                    name="ai_draft"
                    rows={6}
                    maxLength={10000}
                    placeholder="Cliquez sur « Générer une ébauche IA » pour obtenir une proposition de réponse privée…"
                    value={draftText}
                    onChange={(event) => handleDraftChange(event.target.value)}
                    helperText="Brouillon privé — relisez, modifiez si besoin et validez explicitement le texte final avant tout envoi."
                  />
                </div>

                {/* Step 3 & Step 4 — Explicit validation separated from final send */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      variant="secondary"
                      onClick={handleValidateDraft}
                      disabled={
                        draftText.trim().length === 0 || isDraftValidated
                      }
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Valider le texte final
                    </Button>
                    <span className="text-xs text-slate-500">
                      Étape 3 : toute modification réinitialise la validation.
                    </span>
                  </div>

                  <Button
                    variant="primary"
                    onClick={() => void handleSendValidatedDraft()}
                    disabled={
                      !isDraftValidated ||
                      draftText.trim().length === 0 ||
                      createMessageMutation.isPending
                    }
                    isLoading={createMessageMutation.isPending && activeReplySource === 'AI_ASSISTED'}
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    Envoyer au client
                  </Button>
                </div>
              </section>
            </>
          )}
        </div>

        {/* Right sidebar */}
        <aside className="space-y-4">
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-[15px] font-semibold text-slate-900 border-b border-slate-200 pb-3">
              Informations
            </h2>

            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Client / Entreprise
                </dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {formatTicketClientLabel(ticket)}
                </dd>
              </div>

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
                <dt className="text-xs font-medium text-slate-500">
                  Catégorie
                </dt>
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
                    : ticket.statut === 'EN_COURS'
                      ? 'Responsable actuel'
                      : 'Responsable'}
                </dt>
                <dd className="mt-1 text-slate-700">
                  {assignedTechnician ?? 'Aucun — disponible'}
                </dd>
              </div>
            </dl>

            {/* Single primary action for OUVERT tickets */}
            {ticket.statut === 'OUVERT' && (
              <div className="border-t border-slate-200 pt-4">
                <Button
                  className="w-full"
                  onClick={() => void handleClaim()}
                  isLoading={assignmentMutation.isPending}
                >
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                  Prendre en charge
                </Button>
              </div>
            )}
          </section>

          {ticket.statut === 'EN_COURS' && (
            <>
              {/* Independent classification correction (RG-005) */}
              <section
                aria-label="Classement"
                className="rounded-lg border border-slate-200 bg-white p-5 space-y-4"
              >
                <h2 className="text-[15px] font-semibold text-slate-900 border-b border-slate-200 pb-3">
                  Classement
                </h2>

                {classificationError && (
                  <AlertBanner variant="error" className="text-xs">
                    {classificationError}
                  </AlertBanner>
                )}
                {classificationSuccess && (
                  <AlertBanner variant="success" className="text-xs">
                    {classificationSuccess}
                  </AlertBanner>
                )}

                <form
                  onSubmit={(event) => void handleSaveClassification(event)}
                  className="space-y-3"
                >
                  <Select
                    label="Catégorie"
                    name="id_categorie"
                    value={categorySelection}
                    onChange={(event) => {
                      setCategorySelection(event.target.value);
                      if (classificationSuccess) {
                        setClassificationSuccess(null);
                      }
                    }}
                  >
                    <option value="">Non classée</option>
                    {(categoriesQuery.data ?? []).map((category) => (
                      <option
                        key={category.id_categorie}
                        value={String(category.id_categorie)}
                      >
                        {category.libelle}
                      </option>
                    ))}
                  </Select>

                  <Select
                    label="Priorité"
                    name="priorite"
                    value={prioritySelection}
                    onChange={(event) => {
                      setPrioritySelection(
                        event.target.value as TicketPriority | ''
                      );
                      if (classificationSuccess) {
                        setClassificationSuccess(null);
                      }
                    }}
                  >
                    <option value="">Non évaluée</option>
                    <option value="FAIBLE">FAIBLE</option>
                    <option value="MOYEN">MOYEN</option>
                    <option value="CRITIQUE">CRITIQUE</option>
                  </Select>

                  <Button
                    type="submit"
                    variant="secondary"
                    className="w-full"
                    disabled={
                      !hasClassificationChanges ||
                      classificationMutation.isPending
                    }
                    isLoading={classificationMutation.isPending}
                  >
                    Enregistrer le classement
                  </Button>
                </form>

                {/* Conditional AI triage retry (RG-006): ONLY when incomplete and failed/invalid */}
                {isAiRunningWithGap && (
                  <div className="border-t border-slate-200 pt-4">
                    <AlertBanner variant="info" className="text-xs">
                      Analyse IA en cours. Cliquez sur{' '}
                      <strong>Actualiser</strong> dans quelques instants pour
                      voir le résultat.
                    </AlertBanner>
                  </div>
                )}

                {canRetryAiClassification && (
                  <div className="border-t border-slate-200 pt-4 space-y-2.5">
                    <p className="text-xs text-slate-600">
                      Le tri automatique est incomplet. La relance ne complète
                      que les champs absents.
                    </p>

                    {retryAiError && (
                      <AlertBanner variant="warning" className="text-xs">
                        {retryAiError}
                      </AlertBanner>
                    )}

                    <Button
                      variant="secondary"
                      className="w-full"
                      onClick={() => void handleRetryClassification()}
                      isLoading={retryClassificationMutation.isPending}
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Relancer le tri IA
                    </Button>
                  </div>
                )}

                {retryAiSuccess && (
                  <AlertBanner variant="success" className="text-xs">
                    {retryAiSuccess}
                  </AlertBanner>
                )}
              </section>

              {/* Business actions: Release & Close */}
              <section
                aria-label="Actions métier"
                className="rounded-lg border border-slate-200 bg-white p-5 space-y-3"
              >
                <h2 className="text-[15px] font-semibold text-slate-900 border-b border-slate-200 pb-3">
                  Actions métier
                </h2>

                <Button
                  variant="secondary"
                  className="w-full text-amber-800 border-amber-300 hover:bg-amber-50 hover:text-amber-900"
                  onClick={() => setIsReleaseModalOpen(true)}
                >
                  Libérer le ticket
                </Button>

                <Button
                  variant="danger"
                  className="w-full"
                  onClick={() => setIsCloseModalOpen(true)}
                >
                  Clôturer le ticket
                </Button>
              </section>
            </>
          )}
        </aside>
      </div>

      {/* Release confirmation modal — NO mandatory reason field (RG-010, ARB-03) */}
      <ConfirmModal
        isOpen={isReleaseModalOpen}
        title="Libérer ce ticket ?"
        confirmLabel="Confirmer la libération"
        cancelLabel="Annuler"
        confirmVariant="primary"
        isConfirming={assignmentMutation.isPending}
        onConfirm={() => void handleConfirmRelease()}
        onCancel={() => setIsReleaseModalOpen(false)}
      >
        <p>
          Le ticket <strong>{formatTicketNumber(ticket.id_ticket)}</strong>{' '}
          repassera au statut <strong>OUVERT</strong> sans responsable et
          redeviendra visible dans la file <strong>Disponibles</strong>.
        </p>
        <p className="mt-2">
          Tous les messages déjà envoyés seront conservés.
        </p>
      </ConfirmModal>

      {/* Close confirmation modal (RG-011, ARB-02) */}
      <ConfirmModal
        isOpen={isCloseModalOpen}
        title="Clôturer ce ticket ?"
        confirmLabel="Confirmer la clôture"
        cancelLabel="Annuler"
        confirmVariant="danger"
        isConfirming={closeMutation.isPending}
        onConfirm={() => void handleConfirmClose()}
        onCancel={() => setIsCloseModalOpen(false)}
      >
        <p>
          Le ticket <strong>{formatTicketNumber(ticket.id_ticket)}</strong>{' '}
          passera définitivement au statut <strong>FERME</strong> (lecture
          seule).
        </p>
        <p className="mt-2">
          Aucune réouverture n'est possible en V1, même sans réponse préalable
          ni classement complet.
        </p>
      </ConfirmModal>
    </div>
  );
}
