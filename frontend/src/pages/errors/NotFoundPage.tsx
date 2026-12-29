import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { PublicHeader } from '../../components/layout/PublicHeader';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';

export function NotFoundPage() {
  const { user, status } = useAuth();

  const isAuthenticated = status === 'authenticated' && user !== null;
  const targetPath = isAuthenticated
    ? user.role === 'TECHNICIAN'
      ? '/technician/dashboard'
      : '/client/dashboard'
    : '/login';
  const targetLabel = isAuthenticated
    ? 'Retour au tableau de bord'
    : 'Aller à la connexion';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-600">
            <FileQuestion className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="font-mono text-xs font-medium tracking-wider text-slate-500">
            ERREUR 404
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Page introuvable
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            La page demandée n'existe pas ou n'est plus disponible.
          </p>
          <div className="mt-6">
            <Link to={targetPath}>
              <Button>{targetLabel}</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
