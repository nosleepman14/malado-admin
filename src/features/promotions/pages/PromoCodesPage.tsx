import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Handshake,
  Percent,
  Plus,
  Ticket,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConfirmDialog, KpiCard, PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import {
  useDeletePromoCode,
  usePromoCodesQuery,
  useTogglePromoCode,
} from '../hooks';
import type { PromoCode } from '../types';
import { PromoCodeFormDialog } from '../components/PromoCodeFormDialog';
import { PromoCodeTable } from '../components/PromoCodeTable';
import { PromoCodeValidatorCard } from '../components/PromoCodeValidatorCard';

export function PromoCodesPage() {
  const { data: promoCodes = [], isLoading } = usePromoCodesQuery();
  const toggleMut = useTogglePromoCode();
  const deleteMut = useDeletePromoCode();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PromoCode | null>(null);
  const [toDelete, setToDelete] = useState<PromoCode | null>(null);

  const stats = useMemo(() => {
    const active = promoCodes.filter((c) => c.isActive).length;
    const partners = promoCodes.filter((c) => Boolean(c.partnerName)).length;
    const totalUses = promoCodes.reduce((sum, c) => sum + c.currentUses, 0);
    return { total: promoCodes.length, active, partners, totalUses };
  }, [promoCodes]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (item: PromoCode) => {
    setEditing(item);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Opérations commerciales"
        title="Codes promo & partenaires"
        description="Générez des codes de réduction nominatifs, suivez leur utilisation et testez leur calcul."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/promotions">
                <Percent className="size-4" /> Promotions catalogue
              </Link>
            </Button>
            <Button onClick={openCreate}>
              <Plus className="size-4" /> Nouveau code promo
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Total codes" value={stats.total} icon={Ticket} />
        <KpiCard
          label="Codes actifs"
          value={stats.active}
          tone="success"
          icon={CheckCircle2}
        />
        <KpiCard
          label="Codes partenaires"
          value={stats.partners}
          tone="gold"
          icon={Handshake}
        />
        <KpiCard label="Utilisations cumulées" value={stats.totalUses} accent />
      </div>

      <PromoCodeValidatorCard />

      <PromoCodeTable
        promoCodes={promoCodes}
        isLoading={isLoading}
        onEdit={openEdit}
        onToggleActive={(item, isActive) =>
          toggleMut.mutate({ id: item.id, isActive })
        }
        onDelete={setToDelete}
        onCreateNew={openCreate}
      />

      <PromoCodeFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        promoCode={editing}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Supprimer ce code promo ?"
        description={`Le code « ${toDelete?.code ?? ''} » ne pourra plus être saisi par les clientes.`}
        loading={deleteMut.isPending}
        onConfirm={async () => {
          if (!toDelete) return;
          await deleteMut.mutateAsync(toDelete.id);
          setToDelete(null);
        }}
      />
    </div>
  );
}
