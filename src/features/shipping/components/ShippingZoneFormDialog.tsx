import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  useCreateShippingZone,
  useLocationsTreeQuery,
  useUpdateShippingZone,
} from '../hooks';
import {
  parseCountryCodes,
  shippingZoneFormSchema,
  type ShippingZoneFormValues,
} from '../schemas';
import type { ShippingZone, ShippingZoneScope } from '../types';

interface ShippingZoneFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  zone: ShippingZone | null;
}

function toggleId(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

function ZoneFormContent({
  zone,
  onClose,
}: {
  zone: ShippingZone | null;
  onClose: () => void;
}) {
  const createMut = useCreateShippingZone();
  const updateMut = useUpdateShippingZone();
  const { data: tree = [] } = useLocationsTreeQuery();

  const [regionIds, setRegionIds] = useState<string[]>(
    () => zone?.regions.map((r) => r.id) ?? [],
  );
  const [departmentIds, setDepartmentIds] = useState<string[]>(
    () => zone?.departments.map((d) => d.id) ?? [],
  );
  const [cityIds, setCityIds] = useState<string[]>(
    () => zone?.cities.map((c) => c.id) ?? [],
  );

  const form = useForm<ShippingZoneFormValues>({
    resolver: zodResolver(shippingZoneFormSchema),
    defaultValues: zone
      ? {
          name: zone.name,
          description: zone.description ?? '',
          scope: zone.scope,
          fee: zone.fee,
          freeFrom: zone.freeFrom ? String(zone.freeFrom) : '',
          delayLabel: zone.delayLabel,
          allowCod: zone.allowCod,
          isActive: zone.isActive,
          position: zone.position,
          countriesText: zone.countries.join(', '),
        }
      : {
          name: '',
          description: '',
          scope: 'LOCAL_SENEGAL',
          fee: 2000,
          freeFrom: '',
          delayLabel: 'Livré en 24 h',
          allowCod: true,
          isActive: true,
          position: 0,
          countriesText: '',
        },
  });

  const scope = form.watch('scope');
  const isBusy = createMut.isPending || updateMut.isPending;

  const visibleDepartments = tree
    .filter((r) => regionIds.length === 0 || regionIds.includes(r.id))
    .flatMap((r) => r.departments);
  const visibleCities = visibleDepartments.flatMap((d) => d.cities);

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = {
      name: values.name.trim(),
      description: values.description.trim() || undefined,
      scope: values.scope,
      fee: values.fee,
      freeFrom: values.freeFrom?.trim() ? Number(values.freeFrom.trim()) : null,
      delayLabel: values.delayLabel.trim(),
      allowCod: values.allowCod,
      isActive: values.isActive,
      position: values.position,
      countries:
        values.scope === 'INTERNATIONAL'
          ? parseCountryCodes(values.countriesText)
          : [],
      regionIds: values.scope === 'LOCAL_SENEGAL' ? regionIds : [],
      departmentIds: values.scope === 'LOCAL_SENEGAL' ? departmentIds : [],
      cityIds: values.scope === 'LOCAL_SENEGAL' ? cityIds : [],
    };

    if (zone) {
      await updateMut.mutateAsync({ id: zone.id, payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    onClose();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="zone-name">Nom de la zone *</Label>
          <Input id="zone-name" {...form.register('name')} />
          {form.formState.errors.name && (
            <p className="text-xs text-danger">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="zone-scope">Portée *</Label>
          <Select
            value={scope}
            onValueChange={(v) => form.setValue('scope', v as ShippingZoneScope)}
          >
            <SelectTrigger id="zone-scope">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="LOCAL_SENEGAL">Sénégal (local)</SelectItem>
              <SelectItem value="INTERNATIONAL">
                International / Diaspora
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="zone-fee">Tarif de livraison (FCFA) *</Label>
          <Input
            id="zone-fee"
            type="number"
            min={0}
            {...form.register('fee')}
          />
          {form.formState.errors.fee && (
            <p className="text-xs text-danger">
              {form.formState.errors.fee.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="zone-freeFrom">
            Livraison offerte dès (FCFA, optionnel)
          </Label>
          <Input
            id="zone-freeFrom"
            placeholder="ex: 75000"
            {...form.register('freeFrom')}
          />
          {form.formState.errors.freeFrom && (
            <p className="text-xs text-danger">
              {form.formState.errors.freeFrom.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="zone-delay">Délai estimé *</Label>
          <Input
            id="zone-delay"
            placeholder="Livré en 24 h / 48 à 72 h"
            {...form.register('delayLabel')}
          />
          {form.formState.errors.delayLabel && (
            <p className="text-xs text-danger">
              {form.formState.errors.delayLabel.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="zone-position">Priorité d’affichage</Label>
          <Input
            id="zone-position"
            type="number"
            min={0}
            {...form.register('position')}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="zone-description">Description interne / vitrine</Label>
        <Textarea
          id="zone-description"
          rows={2}
          {...form.register('description')}
        />
      </div>

      {scope === 'INTERNATIONAL' ? (
        <div className="space-y-1.5">
          <Label htmlFor="zone-countries">
            Codes pays ISO-2 (séparés par des virgules — vide = tous pays hors
            SN)
          </Label>
          <Input
            id="zone-countries"
            placeholder="FR, BE, CA, US"
            {...form.register('countriesText')}
          />
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-line bg-surface-2/30 p-3.5">
          <div>
            <Label className="text-xs uppercase tracking-wider text-gold">
              Régions couvertes ({regionIds.length})
            </Label>
            <div className="mt-2 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
              {tree.map((r) => {
                const selected = regionIds.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRegionIds((prev) => toggleId(prev, r.id))}
                    className={`rounded-full border px-2.5 py-1 text-xs transition ${
                      selected
                        ? 'border-gold bg-accent text-accent-fg font-medium'
                        : 'border-line bg-surface hover:border-gold/50'
                    }`}
                  >
                    {r.name}
                  </button>
                );
              })}
            </div>
          </div>

          {visibleDepartments.length > 0 && (
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Départements ciblés ({departmentIds.length})
              </Label>
              <div className="mt-2 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
                {visibleDepartments.map((d) => {
                  const selected = departmentIds.includes(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() =>
                        setDepartmentIds((prev) => toggleId(prev, d.id))
                      }
                      className={`rounded-full border px-2.5 py-1 text-xs transition ${
                        selected
                          ? 'border-gold bg-accent text-accent-fg font-medium'
                          : 'border-line bg-surface hover:border-gold/50'
                      }`}
                    >
                      {d.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {visibleCities.length > 0 && (
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Villes / Communes ({cityIds.length})
              </Label>
              <div className="mt-2 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
                {visibleCities.map((c) => {
                  const selected = cityIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCityIds((prev) => toggleId(prev, c.id))}
                      className={`rounded-full border px-2.5 py-1 text-xs transition ${
                        selected
                          ? 'border-gold bg-accent text-accent-fg font-medium'
                          : 'border-line bg-surface hover:border-gold/50'
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-lg border border-line px-3 py-2.5">
          <div>
            <Label htmlFor="zone-cod">Paiement à la livraison (COD)</Label>
            <p className="text-xs text-muted-foreground">
              Autoriser le règlement à réception
            </p>
          </div>
          <Switch
            id="zone-cod"
            checked={form.watch('allowCod')}
            onCheckedChange={(v) => form.setValue('allowCod', v)}
          />
        </div>
        <div className="flex items-center justify-between rounded-lg border border-line px-3 py-2.5">
          <div>
            <Label htmlFor="zone-active">Zone active</Label>
            <p className="text-xs text-muted-foreground">
              Proposée au calcul panier
            </p>
          </div>
          <Switch
            id="zone-active"
            checked={form.watch('isActive')}
            onCheckedChange={(v) => form.setValue('isActive', v)}
          />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button type="submit" disabled={isBusy}>
          {isBusy ? 'Enregistrement…' : zone ? 'Mettre à jour' : 'Créer la zone'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ShippingZoneFormDialog({
  open,
  onOpenChange,
  zone,
}: ShippingZoneFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="display text-2xl">
            {zone ? `Modifier « ${zone.name} »` : 'Nouvelle zone de livraison'}
          </DialogTitle>
          <DialogDescription>
            Définissez les tarifs par régions/départements/villes du Sénégal ou
            par pays de la diaspora.
          </DialogDescription>
        </DialogHeader>

        {open && (
          <ZoneFormContent
            key={`${zone?.id ?? 'new'}-${String(open)}`}
            zone={zone}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
