import { Crown, Pencil, Users } from 'lucide-react';
import { EmptyState, RoleBadge, RoleGate } from '@/components/shared';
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
import type { StaffUser } from '@/stores/useAuthStore';

interface UsersTableProps {
  users: StaffUser[];
  isLoading: boolean;
  onEdit: (user: StaffUser) => void;
}

function getInitials(user: StaffUser): string {
  const first = user.profile?.firstName?.trim()?.[0] ?? '';
  const last = user.profile?.lastName?.trim()?.[0] ?? '';
  if (first || last) return `${first}${last}`.toUpperCase();
  return (user.email?.[0] ?? user.phone?.[0] ?? 'M').toUpperCase();
}

function getDisplayName(user: StaffUser): string {
  const full = [user.profile?.firstName, user.profile?.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();
  return full || user.email || user.phone || 'Utilisateur';
}

export function UsersTable({ users, isLoading, onEdit }: UsersTableProps) {
  if (isLoading) {
    return (
      <div className="luxe-card space-y-3 p-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Aucun compte trouvé"
        description="Aucun utilisateur ne correspond aux critères sur cette page."
      />
    );
  }

  return (
    <div className="luxe-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Utilisateur</TableHead>
            <TableHead>Rôle</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Fidélité</TableHead>
            <TableHead>Dernière connexion</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  {user.profile?.avatarUrl ? (
                    <img
                      src={user.profile.avatarUrl}
                      alt={getDisplayName(user)}
                      className="size-9 rounded-full border border-line object-cover"
                    />
                  ) : (
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/40 bg-or/15 text-xs font-semibold text-gold">
                      {getInitials(user)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-medium">{getDisplayName(user)}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email || user.phone || '—'}
                      {user.email && user.phone ? ` · ${user.phone}` : ''}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <RoleBadge role={user.role} />
              </TableCell>
              <TableCell>
                {user.isActive ? (
                  <Badge className="bg-emeraude/20 text-success border-emeraude/40">
                    Actif
                  </Badge>
                ) : (
                  <Badge className="bg-rubis/20 text-danger border-rubis/40">
                    Suspendu
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5 text-xs">
                  <Crown className="size-3.5 text-gold" />
                  <span className="font-medium">
                    {user.profile?.loyaltyTier ?? 'BRONZE'}
                  </span>
                  <span className="text-muted-foreground">
                    · {user.profile?.loyaltyPoints ?? 0} pts
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : '—'}
              </TableCell>
              <TableCell className="text-right">
                <RoleGate allow={['ADMIN']}>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onEdit(user)}
                  >
                    <Pencil className="size-3.5" /> Gérer
                  </Button>
                </RoleGate>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
