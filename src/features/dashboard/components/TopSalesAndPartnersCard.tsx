import { Award, Crown } from 'lucide-react';
import { EmptyState } from '@/components/shared';
import type { DashboardAnalyticsResponse } from '@/features/analytics/types';
import { formatFCFA } from '@/lib/format';

interface TopSalesAndPartnersCardProps {
  analytics?: DashboardAnalyticsResponse;
}

export function TopSalesAndPartnersCard({
  analytics,
}: TopSalesAndPartnersCardProps) {
  const topProducts = analytics?.topProducts ?? [];
  const partners = analytics?.partnerCommissions ?? [];

  return (
    <div className="luxe-card flex flex-col gap-5 p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="eyebrow">Best-sellers & Partenaires</p>
          <h2 className="display text-2xl">Pièces phares & Affiliations</h2>
        </div>
        <Crown className="size-5 text-gold" />
      </div>

      {topProducts.length === 0 ? (
        <EmptyState
          icon={Award}
          title="Pas encore de ventes enregistrées"
          description="Les pièces les plus vendues et les commissions ambassadeurs s’afficheront ici."
        />
      ) : (
        <div className="space-y-4">
          <ul className="divide-y divide-line">
            {topProducts.slice(0, 5).map((item, idx) => (
              <li
                key={item.produitId}
                className="flex items-center justify-between gap-2 py-2 text-sm first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    <span className="mr-2 text-xs text-gold">#{idx + 1}</span>
                    {item.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.quantity} pièce(s) vendue(s)
                  </p>
                </div>
                <span className="shrink-0 font-semibold text-gold tabular-nums">
                  {formatFCFA(item.revenue)}
                </span>
              </li>
            ))}
          </ul>

          {partners.length > 0 && (
            <div className="space-y-2 border-t border-line pt-3">
              <p className="eyebrow">Commissions codes partenaires</p>
              <ul className="space-y-1.5 text-xs">
                {partners.map((p) => (
                  <li
                    key={p.code}
                    className="flex items-center justify-between rounded-lg bg-surface-2/50 px-3 py-2"
                  >
                    <span>
                      <strong>{p.partnerName}</strong> ({p.code}) · {p.uses}{' '}
                      util.
                    </span>
                    <span className="font-semibold text-success tabular-nums">
                      Com. {formatFCFA(p.estimatedCommission)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
