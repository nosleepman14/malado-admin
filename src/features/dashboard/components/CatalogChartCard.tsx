import { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState } from '@/components/shared';
import type { Category } from '@/features/categories/types';
import type { AdminProduct } from '@/features/products/types';

interface CatalogChartCardProps {
  products: AdminProduct[];
  categories: Category[];
}

export function CatalogChartCard({
  products,
  categories,
}: CatalogChartCardProps) {
  const data = useMemo(() => {
    const byCat = new Map<
      string,
      { name: string; disponibles: number; indisponibles: number }
    >();

    for (const cat of categories) {
      byCat.set(cat.id, {
        name: cat.nom,
        disponibles: 0,
        indisponibles: 0,
      });
    }

    for (const prod of products) {
      const entry = byCat.get(prod.categorieId) ?? {
        name: prod.categorie?.nom ?? 'Autres',
        disponibles: 0,
        indisponibles: 0,
      };
      if (prod.estDisponible) {
        entry.disponibles += 1;
      } else {
        entry.indisponibles += 1;
      }
      byCat.set(prod.categorieId, entry);
    }

    return Array.from(byCat.values()).filter(
      (row) => row.disponibles + row.indisponibles > 0,
    );
  }, [products, categories]);

  return (
    <div className="luxe-card flex flex-col p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <p className="eyebrow">Répartition catalogue</p>
          <h2 className="display text-2xl">Disponibilité par catégorie</h2>
        </div>
        <BarChart3 className="size-5 text-gold" />
      </div>

      {data.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="Catalogue vide"
          description="Ajoutez des produits et catégories pour visualiser la répartition."
        />
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(192,138,79,0.16)"
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: 'currentColor' }}
                axisLine={{ stroke: 'rgba(192,138,79,0.25)' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: 'currentColor' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  borderColor: 'var(--border)',
                  borderRadius: '0.75rem',
                  color: 'var(--foreground)',
                  fontSize: '0.8rem',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
              <Bar
                dataKey="disponibles"
                name="Disponibles"
                stackId="a"
                fill="#1e6b52"
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="indisponibles"
                name="Indisponibles"
                stackId="a"
                fill="#9b1b30"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
