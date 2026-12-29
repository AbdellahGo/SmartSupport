import type { ReactNode } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react';

export type AlertVariant = 'info' | 'warning' | 'error' | 'success';

export interface AlertBannerProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

const ALERT_STYLES: Record<
  AlertVariant,
  { container: string; iconColor: string; Icon: typeof Info }
> = {
  info: {
    container: 'bg-blue-50 border-blue-200 text-blue-900',
    iconColor: 'text-blue-700',
    Icon: Info,
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-900',
    iconColor: 'text-amber-700',
    Icon: AlertTriangle,
  },
  error: {
    container: 'bg-red-50 border-red-200 text-red-900',
    iconColor: 'text-red-700',
    Icon: AlertCircle,
  },
  success: {
    container: 'bg-green-50 border-green-200 text-green-900',
    iconColor: 'text-green-700',
    Icon: CheckCircle2,
  },
};

export function AlertBanner({
  variant = 'info',
  title,
  children,
  className = '',
}: AlertBannerProps) {
  const { container, iconColor, Icon } = ALERT_STYLES[variant];
  const role = variant === 'error' ? 'alert' : 'status';

  return (
    <div
      role={role}
      className={`flex items-start gap-3 rounded-md border px-4 py-3 text-sm leading-5 ${container} ${className}`}
    >
      <Icon
        className={`h-4 w-4 mt-0.5 shrink-0 ${iconColor}`}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
