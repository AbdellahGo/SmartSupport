import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { ApiError } from '../../api/apiClient';
import { PublicHeader } from '../../components/layout/PublicHeader';
import { AlertBanner } from '../../components/ui/AlertBanner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';

const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "L'adresse email est obligatoire.")
    .email("Le format de l'adresse email est invalide."),
  password: z.string().min(1, 'Le mot de passe est obligatoire.'),
});

interface FieldErrors {
  email?: string;
  password?: string;
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setIsRateLimited(false);

    const validation = loginFormSchema.safeParse({ email, password });
    if (!validation.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of validation.error.issues) {
        const field = issue.path[0];
        if (field === 'email' && !nextErrors.email) {
          nextErrors.email = issue.message;
        }
        if (field === 'password' && !nextErrors.password) {
          nextErrors.password = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const authenticatedUser = await login({
        email: validation.data.email,
        password: validation.data.password,
      });
      const destination =
        authenticatedUser.role === 'TECHNICIAN'
          ? '/technician/dashboard'
          : '/client/dashboard';
      navigate(destination, { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          setFormError('Email ou mot de passe incorrect.');
        } else if (error.status === 429) {
          setIsRateLimited(true);
          setFormError(
            'Trop de tentatives de connexion. Veuillez patienter avant de réessayer.'
          );
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError(
          'Une erreur inattendue est survenue. Veuillez réessayer.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Connexion
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Accédez à votre espace de support TechSolutions France.
            </p>
          </div>

          {formError && (
            <AlertBanner
              variant={isRateLimited ? 'warning' : 'error'}
              className="mb-5"
            >
              {formError}
            </AlertBanner>
          )}

          <form onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-4">
            <Input
              label="Adresse email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="vous@entreprise.fr"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={fieldErrors.email}
            />

            <Input
              label="Mot de passe"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Votre mot de passe"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={fieldErrors.password}
            />

            <Button
              type="submit"
              className="w-full mt-2"
              isLoading={isSubmitting}
            >
              {isSubmitting ? 'Connexion en cours…' : 'Se connecter'}
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-5 text-center">
            <Link
              to="/register"
              className="text-[13px] font-medium text-blue-700 hover:text-blue-800 hover:underline"
            >
              Créer un compte client
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
