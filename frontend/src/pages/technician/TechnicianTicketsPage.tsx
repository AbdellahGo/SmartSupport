import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import { AiStatusBadge } from '../../components/ui/AiStatusBadge';
import { Button } from '../../components/ui/Button';
import { CategoryBadge } from '../../components/ui/CategoryBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Input } from '../../components/ui/Input';
import { LoadingState } from '../../components/ui/LoadingState';
import { PriorityBadge } from '../../components/ui/PriorityBadge';
import { Select } from '../../components/ui/Select';
import { useCategories } from '../../hooks/useCatalog';
import { useTickets } from '../../hooks/useTickets';
import type {
  ListTicketsParams,
  TicketPriority,
  TicketViewFilter,
} from '../../types/api';
import {
  formatDateTime,
  formatProductLabel,
  formatTicketClientLabel,
  formatTicketNumber,
  normalizeTicketSearchQuery,
} from '../../utils/formatters';

const PAGE_SIZE = 10;
const UNCLASSIFIED_VALUE = '__UNCLASSIFIED__';
const UNRATED_VALUE = '__UNRATED__';

type TechnicianQueueTab = Extract<
  TicketViewFilter,
  'available' | 'assigned' | 'closed'
>;

const QUEUE_TABS: Array<{
  id: TechnicianQueueTab;
  label: string;
  emptyTitle: string;
  emptyDescription: string;
}> = [
  {
    id: 'available',
    label: 'Disponibles',
    emptyTitle: 'Aucun ticket disponible',
    emptyDescription:
      'Aucun ticket OUVERT sans responsable ne correspond actuellement à cette file.',
  },
  {
    id: 'assigned',
    label: 'Mes tickets',
    emptyTitle: 'Aucun ticket en cours',
    emptyDescription:
      'Vous ne traitez aucun ticket actuellement. Prenez en charge un ticket depuis la file Disponibles.',
  },
  {
    id: 'closed',
    label: 'Traités',
    emptyTitle: 'Aucun ticket traité',
    emptyDescription:
      "Aucun ticket clôturé sous votre responsabilité n'apparaît pour le moment.",
  },
];

export function TechnicianTicketsPage() {
  const [activeTab, setActiveTab] = useState<TechnicianQueueTab>('available');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const categoriesQuery = useCategories();

  const queryParams: ListTicketsParams = {
    view: activeTab,
    page: currentPage,
    limit: PAGE_SIZE,
    sort: 'date_creation_desc',
  };

  if (appliedSearch.length > 0) {
    queryParams.search = normalizeTicketSearchQuery(appliedSearch);
  }
  if (selectedCategory === UNCLASSIFIED_VALUE) {
    queryParams.unclassified = true;
  } else if (selectedCategory.length > 0) {
    queryParams.id_categorie = Number(selectedCategory);
  }
  if (selectedPriority === UNRATED_VALUE) {
    queryParams.unrated = true;
  } else if (selectedPriority.length > 0) {
    queryParams.priorite = selectedPriority as TicketPriority;
  }

  const ticketsQuery = useTickets(queryParams);

  const hasActiveFilters =
    appliedSearch.length > 0 ||
    selectedCategory.length > 0 ||
    selectedPriority.length > 0;

  const activeTabMeta =
    QUEUE_TABS.find((tab) => tab.id === activeTab) ?? QUEUE_TABS[0];

  function handleTabChange(nextTab: TechnicianQueueTab) {
    if (nextTab === activeTab) {
      return;
    }
    setActiveTab(nextTab);
    setCurrentPage(1);
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setCurrentPage(1);
  }

  function handleResetFilters() {
    setSearchInput('');
    setAppliedSearch('');
    setSelectedCategory('');
    setSelectedPriority('');
    setCurrentPage(1);
  }

  const tickets = ticketsQuery.data?.data ?? [];
  const meta = ticketsQuery.data?.meta;
  const isClosedTab = activeTab === 'closed';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Gestion des tickets
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Parcourez les files Disponibles, Mes tickets et Traités.
          </p>
        </div>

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
      </div>

      {/* Exact 3 tabs on the same route (SCR-008) */}
      <div
        role="tablist"
        aria-label="Files technicien"
        className="flex flex-wrap gap-2 border-b border-slate-200"
      >
        {QUEUE_TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabChange(tab.id)}
              className={`-mb-px border-b-2 px-4 py-2.5 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'border-blue-700 text-blue-700'
                  : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Exact 3 filters combined by AND (RG-016): search, category (+ Non classée), priority (+ Non évaluée) */}
      <section
        aria-label="Filtres de recherche"
        className="rounded-lg border border-slate-200 bg-white p-4"
      >
        <form
          onSubmit={handleSearchSubmit}
          className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end"
        >
          <div className="md:col-span-4">
            <Input
              label="Recherche (titre ou numéro)"
              name="search"
              type="search"
              placeholder="Ex. VPN ou #005"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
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

          <div className="md:col-span-3">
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
          <LoadingState label="Chargement de la file…" />
        </div>
      ) : ticketsQuery.isError ? (
        <ErrorState
          title="Impossible de charger la file des tickets"
          message={
            ticketsQuery.error instanceof Error
              ? ticketsQuery.error.message
              : 'Une erreur est survenue lors du chargement des tickets.'
          }
          onRetry={() => void ticketsQuery.refetch()}
        />
      ) : tickets.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            title="Aucun ticket ne correspond à vos critères"
            description="Modifiez votre recherche ou réinitialisez les filtres pour afficher les tickets de cette file."
            action={
              <Button variant="secondary" onClick={handleResetFilters}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Réinitialiser les filtres
              </Button>
            }
          />
        ) : (
          <EmptyState
            title={activeTabMeta.emptyTitle}
            description={activeTabMeta.emptyDescription}
          />
        )
      ) : (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 text-xs font-medium text-slate-600">
                    <th className="px-4 py-3 w-20">ID</th>
                    <th className="px-4 py-3">Titre</th>
                    <th className="px-4 py-3">Client / Entreprise</th>
                    <th className="px-4 py-3">Produit</th>
                    <th className="px-4 py-3">Catégorie</th>
                    <th className="px-4 py-3">Priorité</th>
                    <th className="px-4 py-3">
                      {isClosedTab ? 'Date de clôture' : 'Créé le'}
                    </th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {tickets.map((ticket) => {
                    const hasMissingClassification =
                      ticket.id_categorie === null || ticket.priorite === null;

                    return (
                      <tr
                        key={ticket.id_ticket}
                        className="transition-colors hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 font-mono text-xs font-medium tabular-nums">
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
                          <div className="flex flex-wrap items-center gap-1.5">
                            <CategoryBadge label={ticket.categorie_libelle} />
                            <AiStatusBadge
                              status={ticket.ai_classification_status}
                              hasMissingClassification={hasMissingClassification}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <PriorityBadge priority={ticket.priorite} />
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-medium tabular-nums text-slate-500 whitespace-nowrap">
                          {formatDateTime(
                            isClosedTab
                              ? ticket.date_cloture
                              : ticket.date_creation
                          )}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <Link
                            to={`/technician/tickets/${ticket.id_ticket}`}
                            className="inline-flex items-center gap-1 text-[13px] font-medium text-blue-700 hover:text-blue-800 hover:underline"
                          >
                            {isClosedTab ? 'Consulter' : 'Ouvrir'}
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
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
