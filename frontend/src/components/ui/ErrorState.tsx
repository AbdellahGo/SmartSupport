import type { ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  extraAction?: ReactNode;
  fullPage?: boolean;
}

export function ErrorState({
  title = 'Impossible de charger les données',
  message,
  onRetry,
  retryLabel = 'Réessayer',
  extraAction,
  fullPage = false,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center text-center ${
        fullPage
          ? 'min-h-screen bg-slate-50 p-6'
          : 'rounded-lg border border-red-200 bg-white px-6 py-10'
      }`}
    >
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-700 border border-red-200">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-slate-600">{message}</p>
      {(onRetry || extraAction) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <Button variant="secondary" onClick={onRetry}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              {retryLabel}
            </Button>
          )}
          {extraAction}
        </div>
      )}
    </div>
  );
}
