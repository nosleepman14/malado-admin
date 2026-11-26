import { useMemo, useState } from 'react';
import { ShieldCheck, UserCheck, Users } from 'lucide-react';
import {
  KpiCard,
  PageHeader,
  PaginationBar,
  SearchFilterBar,
} from '@/components/shared';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { StaffUser, UserRole } from '@/stores/useAuthStore';
import { useUsersQuery } from '../hooks';
import type { LoyaltyTier, UsersQueryParams } from '../types';
import { UserAdminDialog } from '../components/UserAdminDialog';
import { UsersTable } from '../components/UsersTable';

export function UsersPage() {
  const [params, setParams] = useState<UsersQueryParams>({
    page: 1,
    limit: 20,
    search: '',
    role: '',
    loyaltyTier: '',
  });
  const [selected, setSelected] = useState<StaffUser | null>(null);

  const { data, isLoading } = useUsersQuery(params);
  const items = useMemo(() => data?.items ?? [], [data]);
  const meta = data?.meta ?? {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
    staffCount: 0,
    activeCount: 0,
  };

  const staffCount =
    meta.staffCount ??
    items.filter((u) => u.role === 'ADMIN' || u.role === 'AGENT').length;
  const activeCount =
    meta.activeCount ?? items.filter((u) => u.isActive).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Équipe & comptes"
        description="Consultez les comptes clients et membres de l'équipe avec filtrage serveur par rôle, statut, palier de fidélité et recherche."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Total comptes (filtre)" value={meta.total} icon={Users} />
        <KpiCard
          label="Admins & Agents"
          value={staffCount}
          tone="gold"
          icon={ShieldCheck}
        />
        <KpiCard
          label="Comptes actifs"
          value={activeCount}
          tone="success"
          icon={UserCheck}
        />
      </div>

      <SearchFilterBar
        search={params.search ?? ''}
        onSearchChange={(search) =>
          setParams((cur) => ({ ...cur, search, page: 1 }))
        }
        placeholder="Rechercher par nom, email, téléphone ou ville…"
      >
        <Select
          value={params.role || 'ALL'}
          onValueChange={(val) =>
            setParams((cur) => ({
              ...cur,
              role: val === 'ALL' ? '' : (val as UserRole),
              page: 1,
            }))
          }
        >
          <SelectTrigger className="w-[150px]" aria-label="Filtrer par rôle">
            <SelectValue placeholder="Tous les rôles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous les rôles</SelectItem>
            <SelectItem value="ADMIN">Administrateur</SelectItem>
            <SelectItem value="AGENT">Agent</SelectItem>
            <SelectItem value="CLIENT">Client</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={
            params.isActive === undefined
              ? 'ALL'
              : params.isActive
                ? 'ACTIVE'
                : 'INACTIVE'
          }
          onValueChange={(val) =>
            setParams((cur) => ({
              ...cur,
              isActive:
                val === 'ALL' ? undefined : val === 'ACTIVE',
              page: 1,
            }))
          }
        >
          <SelectTrigger className="w-[150px]" aria-label="Filtrer par statut">
            <SelectValue placeholder="Tous les statuts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous les statuts</SelectItem>
            <SelectItem value="ACTIVE">Actifs</SelectItem>
            <SelectItem value="INACTIVE">Désactivés</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={params.loyaltyTier || 'ALL'}
          onValueChange={(val) =>
            setParams((cur) => ({
              ...cur,
              loyaltyTier: val === 'ALL' ? '' : (val as LoyaltyTier),
              page: 1,
            }))
          }
        >
          <SelectTrigger className="w-[160px]" aria-label="Filtrer par palier fidélité">
            <SelectValue placeholder="Tous les paliers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous les paliers</SelectItem>
            <SelectItem value="BRONZE">Cercle Bronze</SelectItem>
            <SelectItem value="SILVER">Cercle Argent</SelectItem>
            <SelectItem value="GOLD">Cercle Or</SelectItem>
            <SelectItem value="PLATINUM">Cercle Platine</SelectItem>
          </SelectContent>
        </Select>
      </SearchFilterBar>

      <UsersTable
        users={items}
        isLoading={isLoading}
        onEdit={setSelected}
      />

      <PaginationBar
        page={meta.page}
        totalPages={meta.totalPages}
        total={meta.total}
        label="compte(s)"
        onPageChange={(page) => setParams((cur) => ({ ...cur, page }))}
      />

      <UserAdminDialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
        user={selected}
      />
    </div>
  );
}
