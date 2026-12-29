import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  RotateCcw,
  Ticket,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { KpiCard } from '../../components/ui/KpiCard';
import { LoadingState } from '../../components/ui/LoadingState';
import { PriorityBadge } from '../../components/ui/PriorityBadge';
import { Select } from '../../components/ui/Select';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useTickets, useTicketStats } from '../../hooks/useTickets';
import type {
  ListTicketsParams,
  TechnicianTicketStats,
  TicketPriority,
  TicketStatus,
} from '../../types/api';
import {
  formatDateTime,
  formatProductLabel,
  formatTicketClientLabel,
  formatTicketNumber,
  formatUserDisplayName,
} from '../../utils/formatters';

const PAGE_SIZE = 10;
const UNRATED_VALUE = '__UNRATED__';

export function TechnicianDashboardPage() {
  const { user } = useAuth();
  const [selectedPriority, setSelectedPriority] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus | ''>('');
  const [currentPage, setCurrentPage] = useState(1);

  const statsQuery = useTicketStats<TechnicianTicketStats>();

  // Strictly NO text search and NO category filter on SCR-007 (RG-016, EF-019).
  const listParams: ListTicketsParams = {
    view: 'all_authorized',
    page: currentPage,
    limit: PAGE_SIZE,
    sort: 'date_creation_desc',
  };

  if (selectedPriority === UNRATED_VALUE) {
    listParams.unrated = true;
  } else if (selectedPriority.length > 0) {
    listParams.priorite = selectedPriority as TicketPriority;
  }
  if (selectedStatus) {
    listParams.statut = selectedStatus;
  }

  const ticketsQuery = useTickets(listParams);

  const hasActiveFilters =
    selectedPriority.length > 0 || selectedStatus.length > 0;
  const isRefreshing = statsQuery.isFetching || ticketsQuery.isFetching;

  function handleRefresh() {
    void statsQuery.refetch();
    void ticketsQuery.refetch();
  }

  function handleResetFilters() {
    setSelectedPriority('');
    setSelectedStatus('');
    setCurrentPage(1);
  }

  const displayName = user ? formatUserDisplayName(user) : '';
  const tickets = ticketsQuery.data?.data ?? [];
  const meta = ticketsQuery.data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Tableau de bord
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Bonjour {displayName} — vue synthétique de vos files autorisées.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw
              className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Actualiser
          </Button>
          <Link to="/technician/tickets">
            <Button>
              <Ticket className="h-4 w-4" aria-hidden="true" />
              Gestion des tickets
            </Button>
          </Link>
        </div>
      </div>

      {/* Exactly 4 KPI cards per RG-017 / SCR-007 */}
      <section aria-label="Indicateurs technicien">
        {statsQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <div
                key={index}
                className="h-[112px] rounded-lg border border-slate-200 bg-white p-5 animate-pulse"
              >
                <div className="h-3.5 w-32 rounded bg-slate-200" />
                <div className="mt-4 h-7 w-12 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        ) : statsQuery.isError ? (
          <ErrorState
            title="Compteurs indisponibles"
            message={
              statsQuery.error instanceof Error
                ? statsQuery.error.message
                : 'Impossible de charger vos statistiques.'
            }
            onRetry={() => void statsQuery.refetch()}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Disponibles (OUVERT)"
              value={statsQuery.data?.disponibles ?? 0}
              accent="success"
            />
            <KpiCard
              label="Mes tickets en cours"
              value={statsQuery.data?.mes_en_cours ?? 0}
              accent="info"
            />
            <KpiCard
              label="Mes tickets traités (FERME)"
              value={statsQuery.data?.mes_traites ?? 0}
              accent="neutral"
            />
            <KpiCard
              label="Critiques à traiter"
              value={statsQuery.data?.critiques_a_traiter ?? 0}
              accent="danger"
              caption="Parmi Disponibles et Mes en cours (non cumulable)"
            />
          </div>
        )}
      </section>

      {/* Exactly 2 filters on SCR-007: Urgence/Priorité and Statut (EF-019, RG-016) */}
      <section aria-label="Tickets autorisés" className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-5">
              <Select
                label="Urgence / Priorité"
                name="priorite"
                value={selectedPriority}
                onChange={(event) => {
                  setSelectedPriority(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="">Toutes</option>
                <option value="CRITIQUE">CRITIQUE</option>
                <option value="MOYEN">MOYEN</option>
                <option value="FAIBLE">FAIBLE</option>
                <option value={UNRATED_VALUE}>Non évaluée</option>
              </Select>
            </div>

            <div className="sm:col-span-5">
              <Select
                label="Statut"
                name="statut"
                value={selectedStatus}
                onChange={(event) => {
                  setSelectedStatus(event.target.value as TicketStatus | '');
                  setCurrentPage(1);
                }}
              >
                <option value="">Tous</option>
                <option value="OUVERT">OUVERT</option>
                <option value="EN_COURS">EN_COURS</option>
                <option value="FERME">FERME</option>
              </Select>
            </div>

            <div className="sm:col-span-2">
              <Button
                type="button"
                variant="secondary"
                onClick={handleResetFilters}
                disabled={!hasActiveFilters}
                className="w-full"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Réinitialiser
              </Button>
            </div>
          </div>
        </div>

        {ticketsQuery.isLoading ? (
          <div className="rounded-lg border border-slate-200 bg-white">
            <LoadingState label="Chargement des tickets…" />
          </div>
        ) : ticketsQuery.isError ? (
          <ErrorState
            title="Impossible de charger les tickets"
            message={
              ticketsQuery.error instanceof Error
                ? ticketsQuery.error.message
                : 'Une erreur est survenue lors de la récupération des tickets.'
            }
            onRetry={() => void ticketsQuery.refetch()}
          />
        ) : tickets.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              title="Aucun ticket ne correspond à vos filtres"
              description="Modifiez l'urgence ou le statut sélectionné pour afficher vos tickets autorisés."
              action={
                <Button variant="secondary" onClick={handleResetFilters}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Réinitialiser les filtres
                </Button>
              }
            />
          ) : (
            <EmptyState
              title="Aucun ticket disponible"
              description="Aucun ticket n'est actuellement disponible ou assigné à votre compte."
            />
          )
        ) : (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-100 text-xs font-medium text-slate-600">
                      <th className="px-4 py-3 w-20">ID</th>
                      <th className="px-4 py-3">Titre</th>
                      <th className="px-4 py-3">Client / Entreprise</th>
                      <th className="px-4 py-3">Produit</th>
                      <th className="px-4 py-3">Priorité</th>
                      <th className="px-4 py-3">Statut</th>
                      <th className="px-4 py-3">Créé le</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {tickets.map((ticket) => (
                      <tr
                        key={ticket.id_ticket}
                        className="transition-colors hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 font-mono text-xs font-medium tabular-nums text-slate-600">
                          <Link
                            to={`/technician/tickets/${ticket.id_ticket}`}
                            className="text-blue-700 hover:underline"
                          >
                            {formatTicketNumber(ticket.id_ticket)}
                          </Link>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          <Link
                            to={`/technician/tickets/${ticket.id_ticket}`}
                            className="hover:text-blue-700 hover:underline"
                          >
                            {ticket.titre}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {formatTicketClientLabel(ticket)}
                        </td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {formatProductLabel(
                            ticket.produit_nom,
                            ticket.produit_version
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <PriorityBadge priority={ticket.priorite} />
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={ticket.statut} />
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-medium tabular-nums text-slate-500 whitespace-nowrap">
                          {formatDateTime(ticket.date_creation)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <Link
                            to={`/technician/tickets/${ticket.id_ticket}`}
                            className="inline-flex items-center gap-1 text-[13px] font-medium text-blue-700 hover:text-blue-800 hover:underline"
                          >
                            Ouvrir
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {meta && (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-600">
                <p className="font-mono tabular-nums">
                  {meta.total} {meta.total > 1 ? 'tickets' : 'ticket'} — Page{' '}
                  {meta.page} sur {Math.max(meta.totalPages, 1)}
                </p>

                {meta.totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((page) => Math.max(1, page - 1))
                      }
                      disabled={currentPage <= 1 || ticketsQuery.isFetching}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Précédent
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((page) =>
                          Math.min(meta.totalPages, page + 1)
                        )
                      }
                      disabled={
                        currentPage >= meta.totalPages ||
                        ticketsQuery.isFetching
                      }
                    >
                      Suivant
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
