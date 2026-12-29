import { Link, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/api';
import { AppLayout } from '../layout/AppLayout';
import { Button } from '../ui/Button';
import { ErrorState } from '../ui/ErrorState';
import { LoadingState } from '../ui/LoadingState';

export interface ProtectedRouteProps {
  allowedRole?: UserRole;
  withLayout?: boolean;
}

export function ProtectedRoute({
  allowedRole,
  withLayout = true,
}: ProtectedRouteProps) {
  const { user, status, sessionError, refreshSession } = useAuth();

  // Never render protected content until the server confirms the session and role.
  if (status === 'loading') {
    return (
      <LoadingState fullPage label="Vérification de votre session…" />
    );
  }

  if (status === 'error') {
    return (
      <ErrorState
        fullPage
        title="Vérification de session impossible"
        message={
          sessionError ??
          'Impossible de joindre le serveur pour vérifier votre session.'
        }
        onRetry={() => void refreshSession()}
        extraAction={
          <Link to="/login">
            <Button variant="ghost">Aller à la connexion</Button>
          </Link>
        }
      />
    );
  }

  if (status === 'unauthenticated' || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/403" replace />;
  }

  if (!withLayout) {
    return <Outlet />;
  }

  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}
