import { Link } from 'react-router-dom';
import { ArrowRight, PlusCircle, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { CategoryBadge } from '../../components/ui/CategoryBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { KpiCard } from '../../components/ui/KpiCard';
import { LoadingState } from '../../components/ui/LoadingState';
import { PriorityBadge } from '../../components/ui/PriorityBadge';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useTickets, useTicketStats } from '../../hooks/useTickets';
import type { ClientTicketStats } from '../../types/api';
import {
  formatDateTime,
  formatProductLabel,
  formatTicketNumber,
  formatUserDisplayName,
} from '../../utils/formatters';

export function ClientDashboardPage() {
  const { user } = useAuth();
  const statsQuery = useTicketStats<ClientTicketStats>();
  const recentTicketsQuery = useTickets({
    page: 1,
    limit: 5,
    sort: 'date_creation_desc',
  });

  const isRefreshing = statsQuery.isFetching || recentTicketsQuery.isFetching;

  function handleRefresh() {
    void statsQuery.refetch();
    void recentTicketsQuery.refetch();
  }

  const displayName = user ? formatUserDisplayName(user) : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Tableau de bord
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Bonjour {displayName} — suivez l'avancement de vos demandes de
            support.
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
          <Link to="/client/tickets/create">
            <Button>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Créer un ticket
            </Button>
          </Link>
        </div>
      </div>

      {/* Exactly 4 KPI cards per docs/BUSINESS_RULES.md (RG-017) & docs/DESIGN_SYSTEM.md (SCR-003) */}
      <section aria-label="Indicateurs de mes tickets">
        {statsQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <div
                key={index}
                className="h-[104px] rounded-lg border border-slate-200 bg-white p-5 animate-pulse"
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
                : 'Impossible de charger les statistiques de vos tickets.'
            }
            onRetry={() => void statsQuery.refetch()}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Total de mes tickets"
              value={statsQuery.data?.total ?? 0}
              accent="neutral"
            />
            <KpiCard
              label="En attente (OUVERT)"
              value={statsQuery.data?.ouvert ?? 0}
              accent="success"
            />
            <KpiCard
              label="En cours (EN_COURS)"
              value={statsQuery.data?.en_cours ?? 0}
              accent="info"
            />
            <KpiCard
              label="Fermés (FERME)"
              value={statsQuery.data?.ferme ?? 0}
              accent="neutral"
            />
          </div>
        )}
      </section>

      <section aria-label="Tickets récents" className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Tickets récents
          </h2>
          <Link
            to="/client/tickets"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-blue-700 hover:text-blue-800 hover:underline"
          >
            Voir tous mes tickets
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {recentTicketsQuery.isLoading ? (
          <div className="rounded-lg border border-slate-200 bg-white">
            <LoadingState label="Chargement de vos tickets récents…" />
          </div>
        ) : recentTicketsQuery.isError ? (
          <ErrorState
            title="Impossible de charger vos tickets récents"
            message={
              recentTicketsQuery.error instanceof Error
                ? recentTicketsQuery.error.message
                : 'Une erreur est survenue lors de la récupération de vos tickets.'
            }
            onRetry={() => void recentTicketsQuery.refetch()}
          />
        ) : recentTicketsQuery.data && recentTicketsQuery.data.data.length > 0 ? (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 text-xs font-medium text-slate-600">
                    <th className="px-4 py-3 w-24">Numéro</th>
                    <th className="px-4 py-3">Titre</th>
                    <th className="px-4 py-3">Produit</th>
                    <th className="px-4 py-3">Catégorie</th>
                    <th className="px-4 py-3">Priorité</th>
                    <th className="px-4 py-3">Statut</th>
                    <th className="px-4 py-3 text-right">Créé le</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {recentTicketsQuery.data.data.map((ticket) => (
                    <tr
                      key={ticket.id_ticket}
                      className="transition-colors hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-medium tabular-nums text-slate-600">
                        <Link
                          to={`/client/tickets/${ticket.id_ticket}`}
                          className="text-blue-700 hover:underline"
                        >
                          {formatTicketNumber(ticket.id_ticket)}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        <Link
                          to={`/client/tickets/${ticket.id_ticket}`}
                          className="hover:text-blue-700 hover:underline"
                        >
                          {ticket.titre}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        {formatProductLabel(
                          ticket.produit_nom,
                          ticket.produit_version
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <CategoryBadge label={ticket.categorie_libelle} />
                      </td>
                      <td className="px-4 py-3">
                        <PriorityBadge priority={ticket.priorite} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={ticket.statut} />
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-medium tabular-nums text-slate-500 whitespace-nowrap">
                        {formatDateTime(ticket.date_creation)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <EmptyState
            title="Aucun ticket pour le moment"
            description="Vous n'avez encore déposé aucune demande de support auprès de TechSolutions France."
            action={
              <Link to="/client/tickets/create">
                <Button>
                  <PlusCircle className="h-4 w-4" aria-hidden="true" />
                  Créer mon premier ticket
                </Button>
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
}
