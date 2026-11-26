import { AlertTriangle, CheckCircle2, EyeOff, Package } from 'lucide-react';
import { KpiCard } from '@/components/shared';
import type { AdminProduct } from '../types';

interface ProductKpiRowProps {
  items: AdminProduct[];
  total: number;
}

export function ProductKpiRow({ items, total }: ProductKpiRowProps) {
  const available = items.filter((p) => p.estDisponible && !p.estCache).length;
  const unavailable = items.filter((p) => !p.estDisponible).length;
  const hidden = items.filter((p) => p.estCache).length;

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <KpiCard
        label="Total catalogue"
        value={total}
        icon={Package}
        accent
        hint="Produits enregistrés"
      />
      <KpiCard
        label="Disponibles (page)"
        value={available}
        icon={CheckCircle2}
        tone="success"
      />
      <KpiCard
        label="Indisponibles (page)"
        value={unavailable}
        icon={AlertTriangle}
        tone={unavailable > 0 ? 'danger' : 'default'}
      />
      <KpiCard label="Masqués (page)" value={hidden} icon={EyeOff} tone="gold" />
    </div>
  );
}
