import { useMemo, useState } from 'react';
import { Calculator, CheckCircle2, Store, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatFCFA } from '@/lib/format';
import { useLocationsTreeQuery, useQuoteShipping } from '../hooks';
import type { DeliveryMode } from '../types';

export function ShippingQuoteSimulatorCard() {
  const { data: tree = [] } = useLocationsTreeQuery();
  const quoteMut = useQuoteShipping();

  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('DELIVERY');
  const [country, setCountry] = useState('SN');
  const [regionId, setRegionId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [cityId, setCityId] = useState('');
  const [subtotal, setSubtotal] = useState('45000');

  const selectedRegion = useMemo(
    () => tree.find((r) => r.id === regionId) ?? null,
    [tree, regionId],
  );
  const departments = useMemo(
    () => selectedRegion?.departments ?? [],
    [selectedRegion],
  );
  const selectedDepartment = useMemo(
    () => departments.find((d) => d.id === departmentId) ?? null,
    [departments, departmentId],
  );
  const cities = selectedDepartment?.cities ?? [];

  const handleSimulate = () => {
    const cleanCountry = country.trim().toUpperCase() || 'SN';
    quoteMut.mutate({
      deliveryMode,
      country: cleanCountry,
      regionId: cleanCountry === 'SN' && regionId ? regionId : undefined,
      departmentId:
        cleanCountry === 'SN' && departmentId ? departmentId : undefined,
      cityId: cleanCountry === 'SN' && cityId ? cityId : undefined,
      itemsSubtotal: Math.max(0, Number(subtotal) || 0),
    });
  };

  return (
    <div className="luxe-card space-y-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="eyebrow">Simulateur checkout</p>
          <h2 className="display text-2xl">Calculateur de tarif</h2>
        </div>
        <Calculator className="size-5 text-gold" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="space-y-1">
          <Label className="text-xs">Mode</Label>
          <Select
            value={deliveryMode}
            onValueChange={(v) => setDeliveryMode(v as DeliveryMode)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DELIVERY">Livraison</SelectItem>
              <SelectItem value="PICKUP">Retrait boutique</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="sim-country" className="text-xs">
            Pays (ISO-2)
          </Label>
          <Input
            id="sim-country"
            maxLength={2}
            value={country}
            disabled={deliveryMode === 'PICKUP'}
            onChange={(e) => setCountry(e.target.value.toUpperCase())}
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Région (SN)</Label>
          <Select
            value={regionId || 'NONE'}
            disabled={deliveryMode === 'PICKUP' || country.trim() !== 'SN'}
            onValueChange={(v) => {
              setRegionId(v === 'NONE' ? '' : v);
              setDepartmentId('');
              setCityId('');
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Choisir…" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NONE">—</SelectItem>
              {tree.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Département</Label>
          <Select
            value={departmentId || 'NONE'}
            disabled={
              deliveryMode === 'PICKUP' ||
              country.trim() !== 'SN' ||
              departments.length === 0
            }
            onValueChange={(v) => {
              setDepartmentId(v === 'NONE' ? '' : v);
              setCityId('');
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Choisir…" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NONE">—</SelectItem>
              {departments.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Ville / Commune</Label>
          <Select
            value={cityId || 'NONE'}
            disabled={
              deliveryMode === 'PICKUP' ||
              country.trim() !== 'SN' ||
              cities.length === 0
            }
            onValueChange={(v) => setCityId(v === 'NONE' ? '' : v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Optionnel" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NONE">—</SelectItem>
              {cities.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="sim-subtotal" className="text-xs">
            Panier (FCFA)
          </Label>
          <div className="flex gap-2">
            <Input
              id="sim-subtotal"
              type="number"
              min={0}
              value={subtotal}
              onChange={(e) => setSubtotal(e.target.value)}
            />
            <Button
              type="button"
              onClick={handleSimulate}
              disabled={quoteMut.isPending}
            >
              Simuler
            </Button>
          </div>
        </div>
      </div>

      {quoteMut.data && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gold/40 bg-surface-2/50 p-4 text-sm">
          <div className="flex items-center gap-3">
            {quoteMut.data.deliveryMode === 'PICKUP' ? (
              <Store className="size-5 text-gold" />
            ) : (
              <Truck className="size-5 text-gold" />
            )}
            <div>
              <p className="font-medium">{quoteMut.data.shippingZoneName}</p>
              <p className="text-xs text-muted-foreground">
                Délai : {quoteMut.data.delayLabel}
                {quoteMut.data.pickupAddress
                  ? ` · ${quoteMut.data.pickupAddress}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {quoteMut.data.isFreeShipping && (
              <Badge className="bg-emeraude/20 text-success border-emeraude/40">
                <CheckCircle2 className="size-3" /> Franco appliqué
              </Badge>
            )}
            <Badge variant={quoteMut.data.allowCod ? 'secondary' : 'outline'}>
              COD {quoteMut.data.allowCod ? 'autorisé' : 'indisponible'}
            </Badge>
            <span className="display text-2xl text-gold">
              {quoteMut.data.fee === 0
                ? 'Gratuit'
                : formatFCFA(quoteMut.data.fee)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
