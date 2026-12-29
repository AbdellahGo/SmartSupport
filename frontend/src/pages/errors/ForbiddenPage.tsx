import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { PublicHeader } from '../../components/layout/PublicHeader';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';

export function ForbiddenPage() {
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
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-700">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="font-mono text-xs font-medium tracking-wider text-red-700">
            ERREUR 403
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Accès interdit
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Vous ne disposez pas des droits nécessaires pour accéder à cette
            page.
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
