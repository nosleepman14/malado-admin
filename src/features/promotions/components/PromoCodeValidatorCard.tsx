import { useState } from 'react';
import { CheckCircle2, Calculator } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatFCFA } from '@/lib/format';
import { useValidatePromoCode } from '../hooks';
import type { ValidatePromoCodeResult } from '../types';

export function PromoCodeValidatorCard() {
  const validateMut = useValidatePromoCode();
  const [code, setCode] = useState('');
  const [orderAmount, setOrderAmount] = useState('120000');
  const [result, setResult] = useState<ValidatePromoCodeResult | null>(null);

  const handleTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setResult(null);
    const res = await validateMut.mutateAsync({
      code: code.trim().toUpperCase(),
      orderAmount: Number(orderAmount) || 0,
    });
    setResult(res);
  };

  return (
    <div className="luxe-card space-y-4 p-5">
      <div className="flex items-center gap-2">
        <Calculator className="size-4 text-gold" />
        <h3 className="font-medium">Simulateur de code promo</h3>
      </div>
      <p className="text-xs text-muted-foreground">
        Testez l&apos;éligibilité d&apos;un code et le montant exact de la remise
        calculé par l&apos;API.
      </p>

      <form onSubmit={handleTest} className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="sim-code">Code</Label>
          <Input
            id="sim-code"
            placeholder="MALADO-VIP"
            className="font-mono uppercase"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="sim-amount">Panier (FCFA)</Label>
          <Input
            id="sim-amount"
            type="number"
            min={100}
            value={orderAmount}
            onChange={(e) => setOrderAmount(e.target.value)}
          />
        </div>
        <div className="flex items-end">
          <Button
            type="submit"
            variant="outline"
            className="w-full"
            disabled={validateMut.isPending || !code.trim()}
          >
            {validateMut.isPending ? 'Vérification…' : 'Tester le code'}
          </Button>
        </div>
      </form>

      {result && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emeraude/40 bg-emeraude/15 px-4 py-3 text-sm">
          <div className="flex items-center gap-2 text-success">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>
              Code <strong>{result.code}</strong> valide
              {result.partnerName ? ` · Partenaire ${result.partnerName}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <span className="text-muted-foreground">
              Remise :{' '}
              <strong className="text-success">
                −{formatFCFA(result.discountAmount)}
              </strong>
            </span>
            <span>
              Total :{' '}
              <strong className="text-gold">
                {formatFCFA(result.finalAmount)}
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
