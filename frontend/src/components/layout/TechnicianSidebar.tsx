import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Ticket,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatUserDisplayName } from '../../utils/formatters';

export interface TechnicianSidebarProps {
  onNavigate?: () => void;
  onCloseMobile?: () => void;
}

export function TechnicianSidebar({
  onNavigate,
  onCloseMobile,
}: TechnicianSidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const displayName = user ? formatUserDisplayName(user) : '';

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : 'Impossible de fermer la session. Veuillez réessayer.'
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  function linkClasses(isActive: boolean): string {
    return `flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 text-blue-700 border border-blue-200'
        : 'text-slate-600 border border-transparent hover:bg-slate-100 hover:text-slate-900'
    }`;
  }

  return (
    <div className="flex h-full w-60 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-700 text-white shrink-0">
            <LifeBuoy className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="text-[14px] font-semibold tracking-tight text-slate-900">
              SmartSupport
            </p>
            <p className="text-[11px] text-slate-500">Espace technicien</p>
          </div>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Fermer le menu"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Strictly 2 navigation links for TECHNICIAN per docs/DESIGN_SYSTEM.md */}
      <nav
        aria-label="Navigation technicien"
        className="flex-1 space-y-1 px-3 py-4"
      >
        <NavLink
          to="/technician/dashboard"
          onClick={onNavigate}
          className={({ isActive }) => linkClasses(isActive)}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
          Tableau de bord
        </NavLink>

        <NavLink
          to="/technician/tickets"
          onClick={onNavigate}
          className={({ isActive }) => linkClasses(isActive)}
        >
          <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
          Gestion des tickets
        </NavLink>
      </nav>

      <div className="border-t border-slate-200 p-4 space-y-3">
        {user && (
          <div className="min-w-0 space-y-1">
            <p className="truncate text-[13px] font-semibold text-slate-900">
              {displayName}
            </p>
            <span className="inline-flex items-center rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-blue-700">
              TECHNICIAN
            </span>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
        )}

        {logoutError && (
          <p className="text-xs text-red-700" role="alert">
            {logoutError}
          </p>
        )}

        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={isLoggingOut}
          className="flex w-full items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {isLoggingOut ? 'Déconnexion…' : 'Déconnexion'}
        </button>
      </div>
    </div>
  );
}
