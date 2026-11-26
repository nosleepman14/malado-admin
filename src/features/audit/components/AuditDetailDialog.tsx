import { AuditActionBadge, RoleBadge } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatDateTime } from '@/lib/format';
import type { AuditLogEntry } from '../types';

interface AuditDetailDialogProps {
  entry: AuditLogEntry | null;
  onOpenChange: (open: boolean) => void;
}

function formatJson(value: unknown): string {
  if (value === null || value === undefined) return '— (aucun)';
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export function AuditDetailDialog({
  entry,
  onOpenChange,
}: AuditDetailDialogProps) {
  return (
    <Dialog open={Boolean(entry)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Détail d&apos;audit</DialogTitle>
          <DialogDescription>
            {entry ? formatDateTime(entry.createdAt) : ''} —{' '}
            {entry?.summary ?? ''}
          </DialogDescription>
        </DialogHeader>

        {entry && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface-2/60 p-3 text-xs">
              {entry.actorRole && <RoleBadge role={entry.actorRole} />}
              <span className="font-medium">
                {entry.actorEmail ?? entry.actorId ?? 'Système'}
              </span>
              <span className="text-muted-foreground">·</span>
              <AuditActionBadge action={entry.action} />
              <Badge variant="outline">{entry.entityType}</Badge>
              {entry.entityId && (
                <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.7rem] text-muted-foreground">
                  {entry.entityId}
                </code>
              )}
            </div>

            {entry.metadata && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Métadonnées requête
                </p>
                <pre className="max-h-36 overflow-auto rounded-lg border border-line bg-surface-2 p-3 font-mono text-xs text-foreground">
                  {formatJson(entry.metadata)}
                </pre>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-danger">
                  Avant (before)
                </p>
                <pre className="max-h-72 overflow-auto rounded-lg border border-rubis/30 bg-surface-2 p-3 font-mono text-xs text-foreground">
                  {formatJson(entry.before)}
                </pre>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-success">
                  Après (after)
                </p>
                <pre className="max-h-72 overflow-auto rounded-lg border border-emeraude/30 bg-surface-2 p-3 font-mono text-xs text-foreground">
                  {formatJson(entry.after)}
                </pre>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
