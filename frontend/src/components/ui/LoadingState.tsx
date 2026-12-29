import { Loader2 } from 'lucide-react';

export interface LoadingStateProps {
  label?: string;
  fullPage?: boolean;
}

export function LoadingState({
  label = 'Chargement en cours…',
  fullPage = false,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 text-slate-600 ${
        fullPage ? 'min-h-screen bg-slate-50 p-6' : 'py-12 px-4'
      }`}
    >
      <Loader2
        className="h-6 w-6 animate-spin text-blue-700"
        aria-hidden="true"
      />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
