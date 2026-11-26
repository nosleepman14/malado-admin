import { TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import type { DashboardAnalyticsResponse } from '@/features/analytics/types';
import {
  ORDER_CHANNEL_LABELS,
  PAYMENT_METHOD_LABELS,
} from '@/features/orders/schemas';
import type { OrderChannel } from '@/features/orders/types';
import type { PaymentMethod } from '@/features/settings/types';
import { formatFCFA } from '@/lib/format';

interface RevenueChartCardProps {
  analytics?: DashboardAnalyticsResponse;
}

export function RevenueChartCard({ analytics }: RevenueChartCardProps) {
  const series = analytics?.monthlySeries ?? [];

  return (
    <div className="luxe-card flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="eyebrow">Ventes & Encaissements</p>
          <h2 className="display text-2xl">Évolution du chiffre d’affaires</h2>
        </div>
        <TrendingUp className="size-5 text-gold" />
      </div>

      {analytics && (
        <div className="flex flex-wrap gap-2 text-xs">
          {(Object.keys(ORDER_CHANNEL_LABELS) as OrderChannel[]).map((ch) => (
            <Badge key={ch} variant="outline" className="gap-1.5">
              <span>{ORDER_CHANNEL_LABELS[ch]} :</span>
              <span className="font-semibold text-gold tabular-nums">
                {formatFCFA(analytics.revenueByChannel[ch])}
              </span>
            </Badge>
          ))}
        </div>
      )}

      {series.length === 0 ? (
        <EmptyState
          icon={TrendingUp}
          title="Aucune vente sur cette période"
          description="Les encaissements confirmés apparaîtront ici mois par mois."
        />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={series}
              margin={{ top: 8, right: 12, left: 0, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(192,138,79,0.16)"
              />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: 'currentColor' }}
                axisLine={{ stroke: 'rgba(192,138,79,0.25)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'currentColor' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [
                  formatFCFA(typeof value === 'number' ? value : Number(value)),
                  'CA',
                ]}
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  borderColor: 'var(--border)',
                  borderRadius: '0.75rem',
                  color: 'var(--foreground)',
                  fontSize: '0.8rem',
                }}
              />
              <Bar
                dataKey="revenue"
                name="Chiffre d’affaires"
                fill="#c08a4f"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {analytics && (
        <div className="flex flex-wrap gap-2 border-t border-line pt-3 text-xs text-muted-foreground">
          {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((pm) => {
            const val = analytics.revenueByPaymentMethod[pm] ?? 0;
            if (val === 0) return null;
            return (
              <span
                key={pm}
                className="rounded-md bg-surface-2/60 px-2 py-1 tabular-nums"
              >
                {PAYMENT_METHOD_LABELS[pm]} : {formatFCFA(val)}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
