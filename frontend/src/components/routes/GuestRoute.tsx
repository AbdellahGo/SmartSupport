import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingState } from '../ui/LoadingState';

export function GuestRoute() {
  const { user, status } = useAuth();

  if (status === 'loading') {
    return <LoadingState fullPage label="Vérification de votre session…" />;
  }

  if (status === 'authenticated' && user) {
    const target =
      user.role === 'TECHNICIAN'
        ? '/technician/dashboard'
        : '/client/dashboard';
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}
