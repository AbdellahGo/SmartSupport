import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { ApiError } from '../../api/apiClient';
import { PublicHeader } from '../../components/layout/PublicHeader';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';

const registerFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "L'adresse email est obligatoire.")
    .max(255, "L'adresse email ne peut pas dépasser 255 caractères.")
    .email("Le format de l'adresse email est invalide."),
  password: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères.')
    .max(128, 'Le mot de passe ne peut pas dépasser 128 caractères.'),
  nom_entreprise: z
    .string()
    .trim()
    .min(1, "Le nom de l'entreprise est obligatoire.")
    .max(150, "Le nom de l'entreprise ne peut pas dépasser 150 caractères."),
  nom: z
    .string()
    .trim()
    .max(100, 'Le nom ne peut pas dépasser 100 caractères.'),
  prenom: z
    .string()
    .trim()
    .max(100, 'Le prénom ne peut pas dépasser 100 caractères.'),
});

interface FieldErrors {
  email?: string;
  password?: string;
  nom_entreprise?: string;
  nom?: string;
  prenom?: string;
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nomEntreprise, setNomEntreprise] = useState('');
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setIsRateLimited(false);

    const validation = registerFormSchema.safeParse({
      email,
      password,
      nom_entreprise: nomEntreprise,
      nom,
      prenom,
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

    setIsSubmitting(true);
    try {
      await register({
        email: validation.data.email,
        password: validation.data.password,
        nom_entreprise: validation.data.nom_entreprise,
        nom: validation.data.nom.length > 0 ? validation.data.nom : null,
        prenom:
          validation.data.prenom.length > 0 ? validation.data.prenom : null,
      });
      // POST /api/auth/register opens the authenticated session directly (API Contract v1.1).
      navigate('/client/dashboard', { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 429) {
          setIsRateLimited(true);
        }
        setFormError(error.message);
      } else {
        setFormError(
          'Impossible de créer le compte pour le moment. Veuillez réessayer.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
          <div className="mb-5">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Créer un compte client
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Ouvrez un accès pour soumettre et suivre vos demandes de support.
            </p>
          </div>

          <AlertBanner variant="info" className="mb-5">
            Inscription publique réservée au rôle <strong>CLIENT uniquement</strong>.
          </AlertBanner>

          {formError && (
            <AlertBanner
              variant={isRateLimited ? 'warning' : 'error'}
              className="mb-5"
            >
              {formError}
            </AlertBanner>
          )}

          {/* Exactly 5 fields per docs/USER_FLOWS.md (SCR-002 / RG-012) */}
          <form onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-4">
            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="contact@entreprise.fr"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={fieldErrors.email}
            />

            <Input
              label="Mot de passe"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 8 caractères"
              helperText="8 caractères minimum."
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={fieldErrors.password}
            />

            <Input
              label="Nom de l'entreprise"
              name="nom_entreprise"
              type="text"
              autoComplete="organization"
              placeholder="Ex. Atelier Lumière SAS"
              required
              value={nomEntreprise}
              onChange={(event) => setNomEntreprise(event.target.value)}
              error={fieldErrors.nom_entreprise}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nom"
                name="nom"
                type="text"
                autoComplete="family-name"
                placeholder="Facultatif"
                value={nom}
                onChange={(event) => setNom(event.target.value)}
                error={fieldErrors.nom}
              />

              <Input
                label="Prénom"
                name="prenom"
                type="text"
                autoComplete="given-name"
                placeholder="Facultatif"
                value={prenom}
                onChange={(event) => setPrenom(event.target.value)}
                error={fieldErrors.prenom}
              />
            </div>

            <Button
              type="submit"
              className="w-full mt-2"
              isLoading={isSubmitting}
            >
              {isSubmitting ? 'Création en cours…' : 'Créer mon compte'}
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-5 text-center">
            <Link
              to="/login"
              className="text-[13px] font-medium text-blue-700 hover:text-blue-800 hover:underline"
            >
              Déjà un compte ? Se connecter
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
