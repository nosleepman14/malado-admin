import {
  AlertTriangle,
  Gift,
  Package,
  Percent,
  Ticket,
  Users,
} from 'lucide-react';
import { KpiCard } from '@/components/shared';

interface DashboardKpiGridProps {
  totalProducts: number;
  withCostCount: number;
  unavailableCount: number;
  activeCoffrets: number;
  livePromotions: number;
  activePromoCodes: number;
  totalUsers: number;
}

export function DashboardKpiGrid({
  totalProducts,
  withCostCount,
  unavailableCount,
  activeCoffrets,
  livePromotions,
  activePromoCodes,
  totalUsers,
}: DashboardKpiGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <KpiCard
        label="Produits"
        value={totalProducts}
        icon={Package}
        hint={
          withCostCount > 0
            ? `${withCostCount} avec coût d'achat`
            : "Coût d'achat optionnel (V1)"
        }
      />
      <KpiCard
        label="Indisponibles"
        value={unavailableCount}
        icon={AlertTriangle}
        tone={unavailableCount > 0 ? 'danger' : 'success'}
        hint={
          unavailableCount > 0 ? 'À réactiver ou relancer' : 'Tout en stock'
        }
      />
      <KpiCard
        label="Coffrets actifs"
        value={activeCoffrets}
        icon={Gift}
        tone="gold"
        hint="Disponibles sur la vitrine"
      />
      <KpiCard
        label="Promos en ligne"
        value={livePromotions}
        icon={Percent}
        tone="success"
        accent
      />
      <KpiCard
        label="Codes promo actifs"
        value={activePromoCodes}
        icon={Ticket}
        tone="gold"
      />
      <KpiCard label="Comptes" value={totalUsers} icon={Users} />
    </div>
  );
}
