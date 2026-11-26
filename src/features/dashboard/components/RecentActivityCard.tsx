import { ArrowRight, ScrollText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AuditActionBadge, RoleBadge, RoleGate } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuditLogsQuery } from '@/features/audit/hooks';
import { formatDateTime } from '@/lib/format';
import { useAuthStore } from '@/stores/useAuthStore';

export function RecentActivityCard() {
  const isAdmin = useAuthStore((s) => s.user?.role === 'ADMIN');
  const { data, isLoading } = useAuditLogsQuery(
    { page: 1, limit: 6 },
    isAdmin,
  );
  const items = data?.items ?? [];

  return (
    <RoleGate allow={['ADMIN']}>
      <div className="luxe-card space-y-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow">Gouvernance</p>
            <h2 className="display text-2xl">Activité récente</h2>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/audit-logs">
              Journal complet <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex items-center gap-2 rounded-lg border border-line bg-surface-2/50 p-4 text-xs text-muted-foreground">
            <ScrollText className="size-4 text-gold" />
            Aucune action récente enregistrée.
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs first:pt-0 last:pb-0"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <AuditActionBadge action={entry.action} />
                    {entry.actorRole && <RoleBadge role={entry.actorRole} />}
                    <span className="truncate font-medium">
                      {entry.actorEmail ?? 'Système'}
                    </span>
                  </div>
                  <p className="truncate text-sm text-foreground">
                    {entry.summary}
                  </p>
                </div>
                <span className="shrink-0 text-[0.7rem] text-muted-foreground">
                  {formatDateTime(entry.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </RoleGate>
  );
}
