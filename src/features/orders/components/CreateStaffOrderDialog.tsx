import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useCoffretsQuery } from '@/features/coffrets/hooks';
import { useProductsQuery } from '@/features/products/hooks';
import type { PaymentMethod } from '@/features/settings/types';
import {
  useLocationsTreeQuery,
  useShippingZonesAdminQuery,
} from '@/features/shipping/hooks';
import type { DeliveryMode } from '@/features/shipping/types';
import { formatFCFA } from '@/lib/format';
import { useCreateStaffOrder } from '../hooks';
import {
  ORDER_CHANNEL_LABELS,
  PAYMENT_METHOD_LABELS,
  staffOrderFormSchema,
  type StaffOrderFormValues,
} from '../schemas';
import type { OrderChannel, OrderStatus, PaymentStatus } from '../types';

interface CreateStaffOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function CreateStaffOrderContent({ onClose }: { onClose: () => void }) {
  const createMut = useCreateStaffOrder();
  const { data: productsData } = useProductsQuery({
    estDisponible: true,
    estCache: false,
    limit: 100,
  });
  const { data: coffrets = [] } = useCoffretsQuery();
  const { data: tree = [] } = useLocationsTreeQuery();
  const { data: zones = [] } = useShippingZonesAdminQuery();

  const availableProducts = productsData?.items ?? [];
  const availableCoffrets = coffrets.filter(
    (c) => c.estDisponible && !c.estCache,
  );

  const [selectedProducts, setSelectedProducts] = useState<
    { produitId: string; quantite: number }[]
  >([]);
  const [pickProductId, setPickProductId] = useState('');
  const [selectedCoffrets, setSelectedCoffrets] = useState<
    { coffretId: string; quantite: number }[]
  >([]);
  const [pickCoffretId, setPickCoffretId] = useState('');

  const form = useForm<StaffOrderFormValues>({
    resolver: zodResolver(staffOrderFormSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      channel: 'WHATSAPP',
      deliveryMode: 'DELIVERY',
      paymentMethod: 'COD',
      paymentStatus: 'PENDING',
      status: 'CONFIRMEE',
      country: 'SN',
      regionId: '',
      departmentId: '',
      cityId: '',
      shippingZoneId: '',
      address: '',
      recipientName: '',
      recipientPhone: '',
      giftMessage: '',
      promoCode: '',
      notes: '',
    },
  });

  const deliveryMode = form.watch('deliveryMode');
  const country = form.watch('country');
  const regionId = form.watch('regionId');
  const departmentId = form.watch('departmentId');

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

  const productById = new Map(availableProducts.map((p) => [p.id, p]));
  const coffretById = new Map(availableCoffrets.map((c) => [c.id, c]));

  const itemsSubtotal =
    selectedProducts.reduce((sum, l) => {
      const p = productById.get(l.produitId);
      return sum + (p ? p.effectivePrice * l.quantite : 0);
    }, 0) +
    selectedCoffrets.reduce((sum, l) => {
      const c = coffretById.get(l.coffretId);
      return sum + (c ? c.price * l.quantite : 0);
    }, 0);

  const addProductLine = () => {
    if (!pickProductId) return;
    setSelectedProducts((prev) => {
      const idx = prev.findIndex((i) => i.produitId === pickProductId);
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantite: item.quantite + 1 } : item,
        );
      }
      return [...prev, { produitId: pickProductId, quantite: 1 }];
    });
    setPickProductId('');
  };

  const addCoffretLine = () => {
    if (!pickCoffretId) return;
    setSelectedCoffrets((prev) => {
      const idx = prev.findIndex((i) => i.coffretId === pickCoffretId);
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantite: item.quantite + 1 } : item,
        );
      }
      return [...prev, { coffretId: pickCoffretId, quantite: 1 }];
    });
    setPickCoffretId('');
  };

  const onSubmit = form.handleSubmit(async (values) => {
    if (selectedProducts.length === 0 && selectedCoffrets.length === 0) {
      toast.error('Ajoutez au moins un produit ou un coffret à la commande.');
      return;
    }

    const cleanCountry = values.country.trim().toUpperCase() || 'SN';

    await createMut.mutateAsync({
      products: selectedProducts.length > 0 ? selectedProducts : undefined,
      coffrets: selectedCoffrets.length > 0 ? selectedCoffrets : undefined,
      channel: values.channel as OrderChannel,
      deliveryMode: values.deliveryMode as DeliveryMode,
      country: cleanCountry,
      shippingZoneId:
        values.deliveryMode === 'DELIVERY' && values.shippingZoneId
          ? values.shippingZoneId
          : undefined,
      regionId:
        values.deliveryMode === 'DELIVERY' &&
        cleanCountry === 'SN' &&
        values.regionId
          ? values.regionId
          : undefined,
      departmentId:
        values.deliveryMode === 'DELIVERY' &&
        cleanCountry === 'SN' &&
        values.departmentId
          ? values.departmentId
          : undefined,
      cityId:
        values.deliveryMode === 'DELIVERY' &&
        cleanCountry === 'SN' &&
        values.cityId
          ? values.cityId
          : undefined,
      customerName: values.customerName.trim(),
      customerPhone: values.customerPhone.trim(),
      customerEmail: values.customerEmail?.trim() || undefined,
      address: values.address.trim() || undefined,
      recipientName: values.recipientName.trim() || undefined,
      recipientPhone: values.recipientPhone.trim() || undefined,
      giftMessage: values.giftMessage.trim() || undefined,
      paymentMethod: values.paymentMethod as PaymentMethod,
      paymentStatus: values.paymentStatus as PaymentStatus,
      status: values.status as OrderStatus,
      promoCode: values.promoCode.trim() || undefined,
      notes: values.notes.trim() || undefined,
    });
    onClose();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Items Picker */}
      <div className="space-y-3 rounded-xl border border-line bg-surface-2/30 p-4">
        <div className="flex items-center justify-between">
          <p className="eyebrow">1. Articles de la commande</p>
          <span className="text-sm font-semibold text-gold tabular-nums">
            Sous-total estimé : {formatFCFA(itemsSubtotal)}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex gap-2">
            <Select value={pickProductId} onValueChange={setPickProductId}>
              <SelectTrigger>
                <SelectValue placeholder="Choisir un produit disponible…" />
              </SelectTrigger>
              <SelectContent>
                {availableProducts.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.nom} ({formatFCFA(p.effectivePrice)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={addProductLine}
              disabled={!pickProductId}
              aria-label="Ajouter produit"
            >
              <Plus className="size-4" />
            </Button>
          </div>

          <div className="flex gap-2">
            <Select value={pickCoffretId} onValueChange={setPickCoffretId}>
              <SelectTrigger>
                <SelectValue placeholder="Ou un coffret…" />
              </SelectTrigger>
              <SelectContent>
                {availableCoffrets.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nom} ({formatFCFA(c.price)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={addCoffretLine}
              disabled={!pickCoffretId}
              aria-label="Ajouter coffret"
            >
              <Plus className="size-4" />
            </Button>
          </div>
        </div>

        {(selectedProducts.length > 0 || selectedCoffrets.length > 0) && (
          <div className="space-y-1.5 pt-1 text-sm">
            {selectedProducts.map((line) => {
              const p = productById.get(line.produitId);
              return (
                <div
                  key={line.produitId}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-1.5"
                >
                  <span className="truncate font-medium">
                    {p?.nom ?? line.produitId}
                  </span>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={1}
                      max={50}
                      className="h-8 w-16"
                      value={line.quantite}
                      onChange={(e) => {
                        const qty = Math.max(1, Number(e.target.value) || 1);
                        setSelectedProducts((prev) =>
                          prev.map((item) =>
                            item.produitId === line.produitId
                              ? { ...item, quantite: qty }
                              : item,
                          ),
                        );
                      }}
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-8 text-danger"
                      onClick={() =>
                        setSelectedProducts((prev) =>
                          prev.filter((i) => i.produitId !== line.produitId),
                        )
                      }
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
            {selectedCoffrets.map((line) => {
              const c = coffretById.get(line.coffretId);
              return (
                <div
                  key={line.coffretId}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-1.5"
                >
                  <span className="truncate font-medium">
                    Coffret {c?.nom ?? line.coffretId}
                  </span>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={1}
                      max={20}
                      className="h-8 w-16"
                      value={line.quantite}
                      onChange={(e) => {
                        const qty = Math.max(1, Number(e.target.value) || 1);
                        setSelectedCoffrets((prev) =>
                          prev.map((item) =>
                            item.coffretId === line.coffretId
                              ? { ...item, quantite: qty }
                              : item,
                          ),
                        );
                      }}
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-8 text-danger"
                      onClick={() =>
                        setSelectedCoffrets((prev) =>
                          prev.filter((i) => i.coffretId !== line.coffretId),
                        )
                      }
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Customer */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="ord-cust-name">Nom client *</Label>
          <Input id="ord-cust-name" {...form.register('customerName')} />
          {form.formState.errors.customerName && (
            <p className="text-xs text-danger">
              {form.formState.errors.customerName.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ord-cust-phone">Téléphone *</Label>
          <Input
            id="ord-cust-phone"
            placeholder="+221 77 123 45 67"
            {...form.register('customerPhone')}
          />
          {form.formState.errors.customerPhone && (
            <p className="text-xs text-danger">
              {form.formState.errors.customerPhone.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ord-cust-email">E-mail (optionnel)</Label>
          <Input
            id="ord-cust-email"
            type="email"
            {...form.register('customerEmail')}
          />
          {form.formState.errors.customerEmail && (
            <p className="text-xs text-danger">
              {form.formState.errors.customerEmail.message}
            </p>
          )}
        </div>
      </div>

      {/* Channel, Delivery & Payment */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label>Canal de vente</Label>
          <Select
            value={form.watch('channel')}
            onValueChange={(v) => form.setValue('channel', v as OrderChannel)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(ORDER_CHANNEL_LABELS) as OrderChannel[]).map(
                (ch) => (
                  <SelectItem key={ch} value={ch}>
                    {ORDER_CHANNEL_LABELS[ch]}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Mode</Label>
          <Select
            value={deliveryMode}
            onValueChange={(v) =>
              form.setValue('deliveryMode', v as DeliveryMode)
            }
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

        <div className="space-y-1.5">
          <Label>Moyen de paiement</Label>
          <Select
            value={form.watch('paymentMethod')}
            onValueChange={(v) =>
              form.setValue('paymentMethod', v as PaymentMethod)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map(
                (m) => (
                  <SelectItem key={m} value={m}>
                    {PAYMENT_METHOD_LABELS[m]}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      {deliveryMode === 'DELIVERY' && (
        <div className="grid gap-3 rounded-xl border border-line bg-surface-2/25 p-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <Label htmlFor="ord-country" className="text-xs">
              Pays (ISO-2)
            </Label>
            <Input
              id="ord-country"
              maxLength={2}
              {...form.register('country')}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Région (SN)</Label>
            <Select
              value={regionId || 'NONE'}
              disabled={country.trim().toUpperCase() !== 'SN'}
              onValueChange={(v) => {
                form.setValue('regionId', v === 'NONE' ? '' : v);
                form.setValue('departmentId', '');
                form.setValue('cityId', '');
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NONE">Automatique / Zone</SelectItem>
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
              disabled={departments.length === 0}
              onValueChange={(v) => {
                form.setValue('departmentId', v === 'NONE' ? '' : v);
                form.setValue('cityId', '');
              }}
            >
              <SelectTrigger>
                <SelectValue />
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
            <Label className="text-xs">Ville / Ou zone directe</Label>
            {cities.length > 0 ? (
              <Select
                value={form.watch('cityId') || 'NONE'}
                onValueChange={(v) =>
                  form.setValue('cityId', v === 'NONE' ? '' : v)
                }
              >
                <SelectTrigger>
                  <SelectValue />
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
            ) : (
              <Select
                value={form.watch('shippingZoneId') || 'NONE'}
                onValueChange={(v) =>
                  form.setValue('shippingZoneId', v === 'NONE' ? '' : v)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NONE">Résolution auto</SelectItem>
                  {zones
                    .filter((z) => z.isActive)
                    .map((z) => (
                      <SelectItem key={z.id} value={z.id}>
                        {z.name} ({formatFCFA(z.fee)})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <div className="space-y-1 sm:col-span-2 lg:col-span-4">
            <Label htmlFor="ord-address" className="text-xs">
              Adresse / Point de repère (Dakar / diaspora)
            </Label>
            <Input
              id="ord-address"
              placeholder="Almadies, rue NG-45, près de…"
              {...form.register('address')}
            />
          </div>
        </div>
      )}

      {/* Optional Promo, Status, Notes */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="ord-promo">Code promo (optionnel)</Label>
          <Input
            id="ord-promo"
            placeholder="VIP10"
            {...form.register('promoCode')}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Statut initial</Label>
          <Select
            value={form.watch('status')}
            onValueChange={(v) => form.setValue('status', v as OrderStatus)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NOUVELLE">Nouvelle</SelectItem>
              <SelectItem value="CONFIRMEE">Confirmée</SelectItem>
              <SelectItem value="LIVRAISON">En livraison</SelectItem>
              <SelectItem value="LIVREE">Livrée</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Paiement initial</Label>
          <Select
            value={form.watch('paymentStatus')}
            onValueChange={(v) =>
              form.setValue('paymentStatus', v as PaymentStatus)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PENDING">En attente</SelectItem>
              <SelectItem value="PAID">Déjà payé</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ord-notes">Notes internes</Label>
        <Textarea id="ord-notes" rows={2} {...form.register('notes')} />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button type="submit" disabled={createMut.isPending}>
          {createMut.isPending ? 'Création…' : 'Enregistrer la commande'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function CreateStaffOrderDialog({
  open,
  onOpenChange,
}: CreateStaffOrderDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="display text-2xl">
            Nouvelle commande WhatsApp / Boutique
          </DialogTitle>
          <DialogDescription>
            Enregistrez une vente prise par message ou en boutique avec calcul
            automatique des tarifs et promos.
          </DialogDescription>
        </DialogHeader>

        {open && (
          <CreateStaffOrderContent
            key={String(open)}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
