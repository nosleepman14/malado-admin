import { formatFCFA } from '@/lib/format';
import { Badge } from '@/components/ui/badge';

interface PriceDisplayProps {
  price: number;
  compareAt?: number | null;
  promoPercent?: number | null;
}

export function PriceDisplay({
  price,
  compareAt,
  promoPercent,
}: PriceDisplayProps) {
  return (
    <div className="inline-flex flex-col items-end">
      <span className="font-medium tabular-nums">{formatFCFA(price)}</span>
      {compareAt && compareAt > price && (
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="line-through tabular-nums">{formatFCFA(compareAt)}</span>
          {promoPercent && (
            <Badge className="h-4 bg-or/20 px-1.5 text-[0.65rem] text-gold border-or/40">
              −{promoPercent}%
            </Badge>
          )}
        </span>
      )}
    </div>
  );
}
