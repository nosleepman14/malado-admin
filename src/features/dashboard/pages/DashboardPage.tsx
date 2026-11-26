import { useMemo, useState } from 'react';
import { Percent, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/config/routes';
import { useAnalyticsDashboardQuery } from '@/features/analytics/hooks';
import { useCategoriesQuery } from '@/features/categories/hooks';
import { useCoffretsQuery } from '@/features/coffrets/hooks';
import { useProductsQuery } from '@/features/products/hooks';
import {
  usePromoCodesQuery,
  usePromotionsQuery,
} from '@/features/promotions/hooks';
import { useReviewsAdminQuery } from '@/features/reviews/hooks';
import { useUsersQuery } from '@/features/users/hooks';
import { useAuthStore } from '@/stores/useAuthStore';
import { CatalogChartCard } from '../components/CatalogChartCard';
import { CommerceKpiGrid } from '../components/CommerceKpiGrid';
import { DashboardKpiGrid } from '../components/DashboardKpiGrid';
import { RecentActivityCard } from '../components/RecentActivityCard';
import { RevenueChartCard } from '../components/RevenueChartCard';
import { TopSalesAndPartnersCard } from '../components/TopSalesAndPartnersCard';
import { UnavailableProductsCard } from '../components/UnavailableProductsCard';
import { UpcomingEventsCard } from '../components/UpcomingEventsCard';

type PeriodFilter = 'all' | '30d' | '90d' | 'year';

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [anchorNow] = useState(() => new Date());

  const analyticsParams = useMemo(() => {
    if (period === 'all') return {};
    const from = new Date(anchorNow);
    if (period === '30d') {
      from.setDate(from.getDate() - 30);
    } else if (period === '90d') {
      from.setDate(from.getDate() - 90);
    } else {
      from.setFullYear(from.getFullYear(), 0, 1);
      from.setHours(0, 0, 0, 0);
    }
    return {
      from: from.toISOString(),
      to: anchorNow.toISOString(),
    };
  }, [period, anchorNow]);

  const { data: analytics, isLoading: loadingAnalytics } =
    useAnalyticsDashboardQuery(analyticsParams);
  const { data: reviewsSummary } = useReviewsAdminQuery({ page: 1, limit: 1 });
  const { data: productsData } = useProductsQuery({ page: 1, limit: 100 });
  const { data: categories = [] } = useCategoriesQuery();
  const { data: coffrets = [] } = useCoffretsQuery();
  const { data: promotions = [] } = usePromotionsQuery();
  const { data: promoCodes = [] } = usePromoCodesQuery();
  const { data: usersData } = useUsersQuery(1, 1);

  const products = useMemo(() => productsData?.items ?? [], [productsData]);
  const totalProducts = productsData?.meta.total ?? products.length;

  const metrics = useMemo(() => {
    const now = anchorNow.getTime();
    const unavailableCount = products.filter((p) => !p.estDisponible).length;
    const withCostCount = products.filter(
      (p) => p.costSummary?.hasCostData,
    ).length;
    const activeCoffrets = coffrets.filter(
      (c) => c.estDisponible && !c.estCache,
    ).length;
    const livePromotions = promotions.filter(
      (p) =>
        p.isActive &&
        new Date(p.startsAt).getTime() <= now &&
        new Date(p.endsAt).getTime() >= now,
    ).length;
    const activePromoCodes = promoCodes.filter(
      (c) =>
        c.isActive &&
        new Date(c.startsAt).getTime() <= now &&
        new Date(c.endsAt).getTime() >= now,
    ).length;

    return {
      unavailableCount,
      withCostCount,
      activeCoffrets,
      livePromotions,
      activePromoCodes,
    };
  }, [products, coffrets, promotions, promoCodes, anchorNow]);

  const firstName = user?.profile?.firstName?.trim();
  const greeting = firstName
    ? `Dalal ak jàmm, ${firstName}`
    : 'Dalal ak jàmm';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Maison MALADO — Tableau de bord"
        title={greeting}
        description="Pilotez les ventes, les paiements, la disponibilité des pièces, vos coffrets prestige et vos campagnes saisonnières."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-line bg-surface p-0.5 text-xs">
              {(
                [
                  ['all', 'Tout'],
                  ['30d', '30j'],
                  ['90d', '90j'],
                  ['year', 'Année'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPeriod(key)}
                  className={`rounded-full px-3 py-1 transition ${
                    period === key
                      ? 'bg-accent text-accent-fg font-medium'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <Button variant="outline" asChild>
              <Link to={ROUTES.PROMOTIONS}>
                <Percent className="size-4" /> Nouvelle promo
              </Link>
            </Button>
            <Button asChild>
              <Link to={ROUTES.PRODUCTS}>
                <Plus className="size-4" /> Nouveau produit
              </Link>
            </Button>
          </div>
        }
      />

      <CommerceKpiGrid
        analytics={analytics}
        isLoading={loadingAnalytics}
        pendingReviewsCount={reviewsSummary?.pendingCount ?? 0}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueChartCard analytics={analytics} />
        <TopSalesAndPartnersCard analytics={analytics} />
      </div>

      <DashboardKpiGrid
        totalProducts={totalProducts}
        withCostCount={metrics.withCostCount}
        unavailableCount={metrics.unavailableCount}
        activeCoffrets={metrics.activeCoffrets}
        livePromotions={metrics.livePromotions}
        activePromoCodes={metrics.activePromoCodes}
        totalUsers={usersData?.meta.total ?? 0}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <CatalogChartCard products={products} categories={categories} />
        <UnavailableProductsCard products={products} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <UpcomingEventsCard />
        <RecentActivityCard />
      </div>
    </div>
  );
}
