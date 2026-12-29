import type { TicketStatus } from '../../types/api';

const STATUS_STYLES: Record<
  TicketStatus,
  { label: string; container: string; dot: string }
> = {
  OUVERT: {
    label: 'OUVERT',
    container: 'bg-green-50 border-green-200 text-green-700',
    dot: 'bg-green-600',
  },
  EN_COURS: {
    label: 'EN_COURS',
    container: 'bg-blue-50 border-blue-200 text-blue-700',
    dot: 'bg-blue-600',
  },
  FERME: {
    label: 'FERME',
    container: 'bg-slate-100 border-slate-300 text-slate-700',
    dot: 'bg-slate-500',
  },
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-medium whitespace-nowrap ${style.container}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full shrink-0 ${style.dot}`}
        aria-hidden="true"
      />
      {style.label}
    </span>
  );
}
