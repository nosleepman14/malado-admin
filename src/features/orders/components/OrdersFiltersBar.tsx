import { RotateCcw, Search } from 'lucide-react';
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
import type { DeliveryMode } from '@/features/shipping/types';
import {
  ORDER_CHANNEL_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from '../schemas';
import type {
  OrderChannel,
  OrdersQueryParams,
  OrderStatus,
  PaymentStatus,
} from '../types';

interface OrdersFiltersBarProps {
  filters: OrdersQueryParams;
  onChange: (next: OrdersQueryParams) => void;
  onReset: () => void;
}

export function OrdersFiltersBar({
  filters,
  onChange,
  onReset,
}: OrdersFiltersBarProps) {
  return (
    <div className="luxe-card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
      <div className="space-y-1 lg:col-span-2">
        <Label htmlFor="orders-search" className="text-xs">
          Recherche
        </Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="orders-search"
            className="pl-9"
            placeholder="N° commande, nom client, tél, ville…"
            value={filters.search ?? ''}
            onChange={(e) =>
              onChange({ ...filters, search: e.target.value, page: 1 })
            }
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Statut commande</Label>
        <Select
          value={filters.status || 'ALL'}
          onValueChange={(v) =>
            onChange({
              ...filters,
              status: v === 'ALL' ? '' : (v as OrderStatus),
              page: 1,
            })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous</SelectItem>
            {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((s) => (
              <SelectItem key={s} value={s}>
                {ORDER_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Paiement</Label>
        <Select
          value={filters.paymentStatus || 'ALL'}
          onValueChange={(v) =>
            onChange({
              ...filters,
              paymentStatus: v === 'ALL' ? '' : (v as PaymentStatus),
              page: 1,
            })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous</SelectItem>
            {(Object.keys(PAYMENT_STATUS_LABELS) as PaymentStatus[]).map(
              (s) => (
                <SelectItem key={s} value={s}>
                  {PAYMENT_STATUS_LABELS[s]}
                </SelectItem>
              ),
            )}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Canal / Mode</Label>
        <Select
          value={
            filters.channel
              ? `CH:${filters.channel}`
              : filters.deliveryMode
                ? `DM:${filters.deliveryMode}`
                : 'ALL'
          }
          onValueChange={(v) => {
            if (v === 'ALL') {
              onChange({ ...filters, channel: '', deliveryMode: '', page: 1 });
            } else if (v.startsWith('CH:')) {
              onChange({
                ...filters,
                channel: v.slice(3) as OrderChannel,
                deliveryMode: '',
                page: 1,
              });
            } else {
              onChange({
                ...filters,
                channel: '',
                deliveryMode: v.slice(3) as DeliveryMode,
                page: 1,
              });
            }
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous</SelectItem>
            {(Object.keys(ORDER_CHANNEL_LABELS) as OrderChannel[]).map((ch) => (
              <SelectItem key={ch} value={`CH:${ch}`}>
                {ORDER_CHANNEL_LABELS[ch]}
              </SelectItem>
            ))}
            <SelectItem value="DM:DELIVERY">Livraison</SelectItem>
            <SelectItem value="DM:PICKUP">Retrait boutique</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-end">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={onReset}
        >
          <RotateCcw className="size-4" /> Réinitialiser
        </Button>
      </div>
    </div>
  );
}
