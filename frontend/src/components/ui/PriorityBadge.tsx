import type { TicketPriority } from '../../types/api';

const PRIORITY_STYLES: Record<
  TicketPriority,
  { label: string; container: string; dot: string }
> = {
  CRITIQUE: {
    label: 'CRITIQUE',
    container: 'bg-red-50 border-red-200 text-red-700',
    dot: 'bg-red-600',
  },
  MOYEN: {
    label: 'MOYEN',
    container: 'bg-amber-50 border-amber-200 text-amber-700',
    dot: 'bg-amber-600',
  },
  FAIBLE: {
    label: 'FAIBLE',
    container: 'bg-slate-50 border-slate-300 text-slate-700',
    dot: 'bg-slate-500',
  },
};

export function PriorityBadge({ priority }: { priority: TicketPriority | null }) {
  if (!priority) {
    // Dashed border visually distinguishes missing AI priority from the FAIBLE level.
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-dashed border-slate-400 bg-white text-slate-500 text-xs font-medium whitespace-nowrap">
        Non évaluée
      </span>
    );
  }

  const style = PRIORITY_STYLES[priority];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-xs font-medium whitespace-nowrap ${style.container}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full shrink-0 ${style.dot}`}
        aria-hidden="true"
      />
      {style.label}
    </span>
  );
}
