import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Button } from './Button';

export interface TicketInaccessibleStateProps {
  backTo: string;
  backLabel?: string;
}

// Always display the exact same generic message for nonexistent or unauthorized tickets (RG-003/RG-004).
export function TicketInaccessibleState({
  backTo,
  backLabel = 'Retour à mes tickets',
}: TicketInaccessibleStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-14 text-center"
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600 border border-slate-200">
        <ShieldAlert className="h-5 w-5" aria-hidden="true" />
      </div>
      <h1 className="text-lg font-semibold text-slate-900">
        Ticket inaccessible
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        Ce ticket est introuvable ou vous n'y avez pas accès.
      </p>
      <div className="mt-6">
        <Link to={backTo}>
          <Button variant="secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {backLabel}
          </Button>
        </Link>
      </div>
    </div>
  );
}
