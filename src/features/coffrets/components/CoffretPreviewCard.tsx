import type { AdminProduct } from '@/features/products/types';
import { useSettingsQuery } from '@/features/settings/hooks';
import { formatFCFA } from '@/lib/format';
import type { CoffretPricingMode, CoffretTier } from '../types';
import type { SelectedCoffretItem } from './CoffretProductPicker';

interface CoffretPreviewCardProps {
  tier: CoffretTier;
  pricingMode: CoffretPricingMode;
  discountPercent: number;
  fixedPrice?: number;
  selected: SelectedCoffretItem[];
  products: AdminProduct[];
}

export function CoffretPreviewCard({
  tier,
  pricingMode,
  discountPercent,
  fixedPrice,
  selected,
  products,
}: CoffretPreviewCardProps) {
  const { data: settings } = useSettingsQuery();

  const tierSupplements: Record<CoffretTier, number> = {
    ESSENTIEL: settings?.coffretEssentielSupplement ?? 0,
    PREMIUM: settings?.coffretPremiumSupplement ?? 5000,
    PRESTIGE: settings?.coffretPrestigeSupplement ?? 12000,
  };

  const byId = new Map(products.map((p) => [p.id, p]));
  const subtotal = selected.reduce((sum, item) => {
    const p = byId.get(item.produitId);
    return sum + (p ? p.prix * item.quantite : 0);
  }, 0);

  const tierSupp = tierSupplements[tier] ?? 0;
  const computedPrice =
    pricingMode === 'FIXED_PRICE' && fixedPrice && fixedPrice > 0
      ? fixedPrice
      : Math.round((subtotal * (1 - discountPercent / 100)) / 500) * 500 +
        tierSupp;

  const fullReference = subtotal + tierSupp;
  const savings = Math.max(0, fullReference - computedPrice);

  return (
    <div className="rounded-xl border border-gold/40 bg-surface-2/60 p-4 text-sm space-y-2">
      <p className="eyebrow">Aperçu tarifaire</p>
      <div className="flex justify-between text-muted-foreground">
        <span>Somme catalogue ({selected.length} produit(s))</span>
        <span className="tabular-nums">{formatFCFA(subtotal)}</span>
      </div>
      <div className="flex justify-between text-muted-foreground">
        <span>Supplément écrin {tier}</span>
        <span className="tabular-nums">{formatFCFA(tierSupp)}</span>
      </div>
      {savings > 0 && (
        <div className="flex justify-between text-success">
          <span>Économie client</span>
          <span className="tabular-nums">−{formatFCFA(savings)}</span>
        </div>
      )}
      <div className="hairline my-1" />
      <div className="flex justify-between text-base font-semibold">
        <span>Prix final estimé</span>
        <span className="display text-2xl text-gold">
          {formatFCFA(computedPrice)}
        </span>
      </div>
    </div>
  );
}
