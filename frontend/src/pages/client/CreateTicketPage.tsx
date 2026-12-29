import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { z } from 'zod';
import { ApiError } from '../../api/apiClient';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { Input } from '../../components/ui/Input';
import { LoadingState } from '../../components/ui/LoadingState';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { useProducts } from '../../hooks/useCatalog';
import { useCreateTicketMutation } from '../../hooks/useTickets';
import { formatProductLabel } from '../../utils/formatters';

const createTicketFormSchema = z.object({
  titre: z
    .string()
    .trim()
    .min(1, 'Le titre est obligatoire.')
    .max(255, 'Le titre ne peut pas dépasser 255 caractères.'),
  id_produit: z
    .string()
    .min(1, 'Veuillez sélectionner un produit concerné.')
    .refine(
      (value) => /^\d+$/.test(value) && Number(value) > 0,
      'Le produit sélectionné est invalide.'
    ),
  description: z
    .string()
    .trim()
    .min(1, 'La description détaillée est obligatoire.')
    .max(10000, 'La description ne peut pas dépasser 10 000 caractères.'),
});

interface FieldErrors {
  titre?: string;
  id_produit?: string;
  description?: string;
}

export function CreateTicketPage() {
  const navigate = useNavigate();
  const productsQuery = useProducts();
  const createTicketMutation = useCreateTicketMutation();

  const [titre, setTitre] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const validation = createTicketFormSchema.safeParse({
      titre,
      id_produit: selectedProductId,
      description,
    });

    if (!validation.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of validation.error.issues) {
        const field = issue.path[0] as keyof FieldErrors;
        if (!nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      const createdTicket = await createTicketMutation.mutateAsync({
        titre: validation.data.titre,
        id_produit: Number(validation.data.id_produit),
        description: validation.data.description,
      });
      navigate(`/client/tickets/${createdTicket.id_ticket}`, { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError(
          "Impossible d'enregistrer le ticket pour le moment. Veuillez réessayer."
        );
      }
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <Link
          to="/client/tickets"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Retour à mes tickets
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
          Nouveau ticket
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Décrivez précisément votre demande afin qu'un technicien puisse vous
          répondre efficacement.
        </p>
      </div>

      <AlertBanner variant="info" title="Informations importantes">
        Une fois envoyé, le contenu initial (titre, produit et description) ne
        pourra plus être modifié ni supprimé. Votre ticket est enregistré même
        si le service de classement automatique IA est temporairement
        indisponible.
      </AlertBanner>

      {productsQuery.isLoading ? (
        <div className="rounded-lg border border-slate-200 bg-white">
          <LoadingState label="Chargement du catalogue produits…" />
        </div>
      ) : productsQuery.isError ? (
        <ErrorState
          title="Catalogue produits indisponible"
          message={
            productsQuery.error instanceof Error
              ? productsQuery.error.message
              : 'Impossible de charger la liste des produits.'
          }
          onRetry={() => void productsQuery.refetch()}
        />
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          {formError && (
            <AlertBanner variant="error" className="mb-5">
              {formError}
            </AlertBanner>
          )}

          {/* Exactly 3 fields per docs/USER_FLOWS.md (SCR-005 / RG-002) */}
          <form onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-5">
            <Input
              label="Titre"
              name="titre"
              type="text"
              placeholder="Ex. Erreur lors de l'export PDF des factures"
              required
              maxLength={255}
              value={titre}
              onChange={(event) => setTitre(event.target.value)}
              error={fieldErrors.titre}
            />

            <Select
              label="Produit concerné"
              name="id_produit"
              required
              value={selectedProductId}
              onChange={(event) => setSelectedProductId(event.target.value)}
              error={fieldErrors.id_produit}
              helperText="Sélectionnez le produit exact ainsi que sa version si applicable."
            >
              <option value="">Sélectionner un produit…</option>
              {(productsQuery.data ?? []).map((product) => (
                <option
                  key={product.id_produit}
                  value={String(product.id_produit)}
                >
                  {formatProductLabel(product.nom, product.version)}
                </option>
              ))}
            </Select>

            <Textarea
              label="Description détaillée"
              name="description"
              required
              rows={7}
              maxLength={10000}
              placeholder="Décrivez le contexte, les étapes pour reproduire le problème et le comportement attendu…"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              error={fieldErrors.description}
            />

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
              <Link to="/client/tickets">
                <Button
                  variant="secondary"
                  disabled={createTicketMutation.isPending}
                >
                  Annuler
                </Button>
              </Link>
              <Button
                type="submit"
                isLoading={createTicketMutation.isPending}
              >
                {createTicketMutation.isPending
                  ? 'Création en cours…'
                  : 'Créer le ticket'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
