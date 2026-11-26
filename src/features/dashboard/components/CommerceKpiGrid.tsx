import { BellRing, ShoppingBag, Star, TrendingUp, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { KpiCard } from '@/components/shared';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/config/routes';
import type { DashboardAnalyticsResponse } from '@/features/analytics/types';
import { formatFCFA, formatPercent } from '@/lib/format';

interface CommerceKpiGridProps {
  analytics?: DashboardAnalyticsResponse;
  isLoading: boolean;
  pendingReviewsCount: number;
}

export function CommerceKpiGrid({
  analytics,
  isLoading,
  pendingReviewsCount,
}: CommerceKpiGridProps) {
  if (isLoading || !analytics) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  const { marginSummary } = analytics;
  const marginHint = marginSummary.hasCostData
    ? `${formatPercent(marginSummary.marginPercent)} (${marginSummary.coveredLines}/${marginSummary.totalLines} lignes)`
    : "Coûts d'achat non renseignés (V1)";

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <KpiCard
        label="Chiffre d’affaires"
        value={
          <span className="text-2xl sm:text-3xl tabular-nums">
            {formatFCFA(analytics.totalRevenue)}
          </span>
        }
        icon={Wallet}
        tone="gold"
        accent
        hint={`${analytics.activeOrdersCount} commande(s) active(s) sur ${analytics.ordersCount}`}
      />

      <KpiCard
        label="Panier moyen"
        value={
          <span className="text-2xl sm:text-3xl tabular-nums">
            {formatFCFA(analytics.averageOrderValue)}
          </span>
        }
        icon={ShoppingBag}
        hint={`Livraison : ${formatFCFA(analytics.revenueByDeliveryMode.DELIVERY)} · Retrait : ${formatFCFA(analytics.revenueByDeliveryMode.PICKUP)}`}
      />

      <KpiCard
        label="Marge brute V1"
        value={
          <span className="text-2xl sm:text-3xl tabular-nums">
            {marginSummary.hasCostData
              ? formatFCFA(marginSummary.grossProfit)
              : '—'}
          </span>
        }
        icon={TrendingUp}
        tone={marginSummary.hasCostData ? 'success' : 'default'}
        hint={marginHint}
      />

      <KpiCard
        label="Waitlist à relancer"
        value={analytics.pendingWaitlistCount}
        icon={BellRing}
        tone={analytics.pendingWaitlistCount > 0 ? 'gold' : 'default'}
        hint="Clients en attente de réassort"
      />

      <Link to={ROUTES.REVIEWS} className="block">
        <KpiCard
          label="Avis à modérer"
          value={pendingReviewsCount}
          icon={Star}
          tone={pendingReviewsCount > 0 ? 'gold' : 'success'}
          hint={
            pendingReviewsCount > 0
              ? 'Cliquer pour modérer les avis'
              : 'Tous les avis sont traités'
          }
        />
      </Link>
    </div>
  );
}
