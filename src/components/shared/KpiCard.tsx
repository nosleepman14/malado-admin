import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KpiCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: LucideIcon;
  accent?: boolean;
  tone?: 'default' | 'success' | 'danger' | 'gold';
}

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = false,
  tone = 'default',
}: KpiCardProps) {
  const toneClass =
    tone === 'success'
      ? 'text-success'
      : tone === 'danger'
        ? 'text-danger'
        : tone === 'gold'
          ? 'text-gold'
          : 'text-foreground';

  return (
    <div
      className={cn(
        'luxe-card p-5 transition-colors hover:border-gold/50',
        accent && 'bg-gradient-to-br from-cognac/20 via-surface to-surface',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-muted-foreground">
          {label}
        </p>
        {Icon && (
          <span className="grid size-8 place-items-center rounded-lg bg-surface-2 text-gold">
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <div className={cn('display mt-3 text-3xl sm:text-4xl', toneClass)}>
        {value}
      </div>
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
