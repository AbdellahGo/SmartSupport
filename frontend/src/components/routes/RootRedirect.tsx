import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { ErrorState } from '../ui/ErrorState';
import { LoadingState } from '../ui/LoadingState';

export function RootRedirect() {
  const { user, status, sessionError, refreshSession } = useAuth();

  if (status === 'loading') {
    return <LoadingState fullPage label="Vérification de votre session…" />;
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

  if (status === 'authenticated' && user) {
    const destination =
      user.role === 'TECHNICIAN'
        ? '/technician/dashboard'
        : '/client/dashboard';
    return <Navigate to={destination} replace />;
  }

  return <Navigate to="/login" replace />;
}
