import { AlertTriangle, Clock } from 'lucide-react';
import type { AiClassificationStatus } from '../../types/api';

export interface AiStatusBadgeProps {
  status: AiClassificationStatus;
  hasMissingClassification: boolean;
}

export function AiStatusBadge({
  status,
  hasMissingClassification,
}: AiStatusBadgeProps) {
  // Never display a failure or running indicator when both category and priority are already populated.
  if (!hasMissingClassification) {
    return null;
  }

  if (status === 'EN_COURS') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-slate-300 bg-slate-50 text-slate-600 text-xs font-medium whitespace-nowrap">
        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
        Analyse en cours
      </span>
    );
  }

  if (status === 'ECHEC' || status === 'INVALIDE') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-amber-200 bg-amber-50 text-amber-800 text-xs font-medium whitespace-nowrap">
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
        Tri échoué
      </span>
    );
  }

  return null;
}
