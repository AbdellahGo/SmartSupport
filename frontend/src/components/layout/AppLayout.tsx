import { useState, type ReactNode } from 'react';
import { LifeBuoy, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ClientSidebar } from './ClientSidebar';
import { TechnicianSidebar } from './TechnicianSidebar';

export function AppLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isTechnician = user?.role === 'TECHNICIAN';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop fixed 240px sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-60">
        {isTechnician ? <TechnicianSidebar /> : <ClientSidebar />}
      </aside>

      {/* Mobile header bar */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-700 text-white">
            <LifeBuoy className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-slate-900">
            SmartSupport
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Ouvrir le menu"
          className="rounded-md border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      {/* Mobile slide-over drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full">
            {isTechnician ? (
              <TechnicianSidebar
                onNavigate={() => setIsMobileMenuOpen(false)}
                onCloseMobile={() => setIsMobileMenuOpen(false)}
              />
            ) : (
              <ClientSidebar
                onNavigate={() => setIsMobileMenuOpen(false)}
                onCloseMobile={() => setIsMobileMenuOpen(false)}
              />
            )}
          </aside>
        </div>
      )}

      <main className="lg:pl-60">
        <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
