import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { CategoryBadge } from '../../components/ui/CategoryBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Input } from '../../components/ui/Input';
import { LoadingState } from '../../components/ui/LoadingState';
import { PriorityBadge } from '../../components/ui/PriorityBadge';
import { Select } from '../../components/ui/Select';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useCategories } from '../../hooks/useCatalog';
import { useTickets } from '../../hooks/useTickets';
import type { ListTicketsParams, TicketStatus } from '../../types/api';
import {
  formatDateTime,
  formatProductLabel,
  formatTicketNumber,
  normalizeTicketSearchQuery,
} from '../../utils/formatters';

const PAGE_SIZE = 10;
const UNCLASSIFIED_VALUE = '__UNCLASSIFIED__';

export function ClientTicketsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus | ''>('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const categoriesQuery = useCategories();

  // Strictly NO priority/urgency filter for CLIENT per RG-016 / SCR-004.
  const queryParams: ListTicketsParams = {
    page: currentPage,
    limit: PAGE_SIZE,
    sort: 'date_creation_desc',
  };

  if (appliedSearch.length > 0) {
    queryParams.search = normalizeTicketSearchQuery(appliedSearch);
  }
  if (selectedStatus) {
    queryParams.statut = selectedStatus;
  }
  if (selectedCategory === UNCLASSIFIED_VALUE) {
    queryParams.unclassified = true;
  } else if (selectedCategory.length > 0) {
    queryParams.id_categorie = Number(selectedCategory);
  }

  const ticketsQuery = useTickets(queryParams);

  const hasActiveFilters =
    appliedSearch.length > 0 ||
    selectedStatus.length > 0 ||
    selectedCategory.length > 0;

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setCurrentPage(1);
  }

  function handleResetFilters() {
    setSearchInput('');
    setAppliedSearch('');
    setSelectedStatus('');
    setSelectedCategory('');
    setCurrentPage(1);
  }

  const tickets = ticketsQuery.data?.data ?? [];
  const meta = ticketsQuery.data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Mes tickets
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Consultez et filtrez l'ensemble de vos demandes de support.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            onClick={() => void ticketsQuery.refetch()}
            disabled={ticketsQuery.isFetching}
          >
            <RefreshCw
              className={`h-4 w-4 ${ticketsQuery.isFetching ? 'animate-spin' : ''}`}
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

      {/* Filters allowed for CLIENT (RG-016): search (title/ID), status, category (+ Non classée). */}
      <section
        aria-label="Filtres de recherche"
        className="rounded-lg border border-slate-200 bg-white p-4"
      >
        <form
          onSubmit={handleSearchSubmit}
          className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end"
        >
          <div className="md:col-span-5">
            <Input
              label="Recherche (titre ou numéro)"
              name="search"
              type="search"
              placeholder="Ex. VPN ou #005"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>

          <div className="md:col-span-2">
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

          <div className="md:col-span-3">
            <Select
              label="Catégorie"
              name="categorie"
              value={selectedCategory}
              onChange={(event) => {
                setSelectedCategory(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">Toutes</option>
              {(categoriesQuery.data ?? []).map((category) => (
                <option
                  key={category.id_categorie}
                  value={String(category.id_categorie)}
                >
                  {category.libelle}
                </option>
              ))}
              <option value={UNCLASSIFIED_VALUE}>Non classée</option>
            </Select>
          </div>

          <div className="md:col-span-2 flex items-center gap-2">
            <Button type="submit" variant="primary" className="flex-1">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              Filtrer
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters && searchInput.length === 0}
              aria-label="Réinitialiser les filtres"
              title="Réinitialiser"
              className="px-2.5"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">Réinitialiser</span>
            </Button>
          </div>
        </form>
      </section>

      {ticketsQuery.isLoading ? (
        <div className="rounded-lg border border-slate-200 bg-white">
          <LoadingState label="Chargement de vos tickets…" />
        </div>
      ) : ticketsQuery.isError ? (
        <ErrorState
          title="Impossible de charger la liste des tickets"
          message={
            ticketsQuery.error instanceof Error
              ? ticketsQuery.error.message
              : 'Une erreur est survenue lors du chargement de vos tickets.'
          }
          onRetry={() => void ticketsQuery.refetch()}
        />
      ) : tickets.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            title="Aucun ticket ne correspond à vos critères"
            description="Modifiez votre recherche ou réinitialisez les filtres pour afficher tous vos tickets."
            action={
              <Button variant="secondary" onClick={handleResetFilters}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Réinitialiser les filtres
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="Aucun ticket pour le moment"
            description="Créez une demande de support pour échanger avec l'équipe TechSolutions France."
            action={
              <Link to="/client/tickets/create">
                <Button>
                  <PlusCircle className="h-4 w-4" aria-hidden="true" />
                  Créer un ticket
                </Button>
              </Link>
            }
          />
        )
      ) : (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 text-xs font-medium text-slate-600">
                    <th className="px-4 py-3 w-24">Numéro</th>
                    <th className="px-4 py-3">Titre</th>
                    <th className="px-4 py-3">Produit</th>
                    <th className="px-4 py-3">Catégorie</th>
                    <th className="px-4 py-3">Priorité</th>
                    <th className="px-4 py-3">Statut</th>
                    <th className="px-4 py-3 text-right">Date de création</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {tickets.map((ticket) => (
                    <tr
                      key={ticket.id_ticket}
                      className="transition-colors hover:bg-slate-50"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-medium tabular-nums">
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
                      currentPage >= meta.totalPages || ticketsQuery.isFetching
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
    </div>
  );
}
