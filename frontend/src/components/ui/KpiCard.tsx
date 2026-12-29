export type KpiAccent = 'neutral' | 'success' | 'info' | 'danger' | 'warning';

export interface KpiCardProps {
  label: string;
  value: number;
  accent?: KpiAccent;
  caption?: string;
}

const ACCENT_DOT_CLASSES: Record<KpiAccent, string> = {
  neutral: 'bg-slate-400',
  success: 'bg-green-600',
  info: 'bg-blue-600',
  danger: 'bg-red-600',
  warning: 'bg-amber-600',
};

export function KpiCard({
  label,
  value,
  accent = 'neutral',
  caption,
}: KpiCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2 text-[13px] font-medium text-slate-600">
        <span
          className={`h-2 w-2 rounded-full shrink-0 ${ACCENT_DOT_CLASSES[accent]}`}
          aria-hidden="true"
        />
        <span>{label}</span>
      </div>
      <div className="mt-2 font-mono text-[28px] font-semibold leading-[1.2] tabular-nums text-slate-900">
        {value}
      </div>
      {caption && <p className="mt-1 text-xs text-slate-500">{caption}</p>}
    </div>
  );
}
