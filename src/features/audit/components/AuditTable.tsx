import { Eye, ScrollText } from 'lucide-react';
import {
  AuditActionBadge,
  EmptyState,
  RoleBadge,
} from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';
import type { AuditLogEntry } from '../types';

interface AuditTableProps {
  entries: AuditLogEntry[];
  isLoading: boolean;
  onInspect: (entry: AuditLogEntry) => void;
}

export function AuditTable({
  entries,
  isLoading,
  onInspect,
}: AuditTableProps) {
  if (isLoading) {
    return (
      <div className="luxe-card space-y-3 p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={ScrollText}
        title="Aucune trace d'audit"
        description="Aucun événement enregistré pour les filtres sélectionnés."
      />
    );
  }

  return (
    <div className="luxe-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Horodatage</TableHead>
            <TableHead>Acteur</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Ressource</TableHead>
            <TableHead>Résumé</TableHead>
            <TableHead className="text-right">Détails</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                {formatDateTime(entry.createdAt)}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {entry.actorRole && <RoleBadge role={entry.actorRole} />}
                  <span className="max-w-[180px] truncate text-xs">
                    {entry.actorEmail ?? entry.actorId ?? 'Système'}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <AuditActionBadge action={entry.action} />
              </TableCell>
              <TableCell>
                <div className="space-y-0.5">
                  <Badge variant="outline" className="text-[0.65rem]">
                    {entry.entityType}
                  </Badge>
                  {entry.entityId && (
                    <p className="font-mono text-[0.65rem] text-muted-foreground">
                      {entry.entityId.slice(0, 8)}…
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell className="max-w-[300px] truncate text-sm">
                {entry.summary}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => onInspect(entry)}
                  aria-label="Inspecter le journal"
                >
                  <Eye className="size-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
