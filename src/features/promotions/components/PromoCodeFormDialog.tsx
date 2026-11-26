import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Wand2 } from 'lucide-react';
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
import { toDateInputValue } from '@/lib/format';
import { useCreatePromoCode, useUpdatePromoCode } from '../hooks';
import {
  type PromoCodeFormValues,
  addDaysIsoDate,
  generateRandomCode,
  promoCodeFormSchema,
} from '../schemas';
import type { PromoCode, PromoCodePayload, PromoCodeType } from '../types';

interface PromoCodeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  promoCode: PromoCode | null;
}

export function PromoCodeFormDialog({
  open,
  onOpenChange,
  promoCode,
}: PromoCodeFormDialogProps) {
  const createMut = useCreatePromoCode();
  const updateMut = useUpdatePromoCode();
  const isEditing = Boolean(promoCode);

  const form = useForm<PromoCodeFormValues>({
    resolver: zodResolver(promoCodeFormSchema),
    defaultValues: {
      code: '',
      description: '',
      type: 'PERCENT',
      value: 10,
      minOrderAmount: '',
      maxDiscount: '',
      maxUses: '',
      maxUsesPerUser: '',
      startsAt: addDaysIsoDate(0),
      endsAt: addDaysIsoDate(30),
      partnerName: '',
      partnerCommissionPercent: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (promoCode) {
      form.reset({
        code: promoCode.code,
        description: promoCode.description ?? '',
        type: promoCode.type,
        value: promoCode.value,
        minOrderAmount:
          promoCode.minOrderAmount !== null
            ? String(promoCode.minOrderAmount)
            : '',
        maxDiscount:
          promoCode.maxDiscount !== null ? String(promoCode.maxDiscount) : '',
        maxUses: promoCode.maxUses !== null ? String(promoCode.maxUses) : '',
        maxUsesPerUser:
          promoCode.maxUsesPerUser !== null
            ? String(promoCode.maxUsesPerUser)
            : '',
        startsAt: toDateInputValue(promoCode.startsAt),
        endsAt: toDateInputValue(promoCode.endsAt),
        partnerName: promoCode.partnerName ?? '',
        partnerCommissionPercent:
          promoCode.partnerCommissionPercent !== null
            ? String(promoCode.partnerCommissionPercent)
            : '',
        isActive: promoCode.isActive,
      });
    } else {
      form.reset({
        code: '',
        description: '',
        type: 'PERCENT',
        value: 10,
        minOrderAmount: '',
        maxDiscount: '',
        maxUses: '',
        maxUsesPerUser: '',
        startsAt: addDaysIsoDate(0),
        endsAt: addDaysIsoDate(30),
        partnerName: '',
        partnerCommissionPercent: '',
        isActive: true,
      });
    }
  }, [promoCode, open, form]);

  const promoType = form.watch('type');

  const onSubmit = form.handleSubmit(async (values) => {
    const parseOpt = (raw?: string): number | null | undefined => {
      if (raw?.trim()) return Number(raw.trim());
      return isEditing ? null : undefined;
    };

    const payload: PromoCodePayload = {
      code: values.code.trim().toUpperCase(),
      description:
        values.description?.trim() || (isEditing ? null : undefined),
      type: values.type,
      value: values.value,
      minOrderAmount: parseOpt(values.minOrderAmount),
      maxDiscount: parseOpt(values.maxDiscount),
      maxUses: parseOpt(values.maxUses),
      maxUsesPerUser: parseOpt(values.maxUsesPerUser),
      startsAt: `${values.startsAt}T00:00:00.000Z`,
      endsAt: `${values.endsAt}T23:59:59.999Z`,
      partnerName:
        values.partnerName?.trim() || (isEditing ? null : undefined),
      partnerCommissionPercent: parseOpt(values.partnerCommissionPercent),
      isActive: values.isActive,
    };

    if (promoCode) {
      await updateMut.mutateAsync({ id: promoCode.id, payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    onOpenChange(false);
  });

  const busy = createMut.isPending || updateMut.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Modifier le code promo' : 'Nouveau code promo'}
          </DialogTitle>
          <DialogDescription>
            Paramétrez la remise, les plafonds d&apos;usage et l&apos;attribution
            partenaire éventuelle.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="code-value">Code *</Label>
              <div className="flex gap-2">
                <Input
                  id="code-value"
                  placeholder="Ex : MALADO-VIP15"
                  className="font-mono uppercase"
                  {...form.register('code', {
                    onChange: (e) => {
                      e.target.value = e.target.value.toUpperCase();
                    },
                  })}
                />
                {!isEditing && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      form.setValue('code', generateRandomCode(), {
                        shouldValidate: true,
                      })
                    }
                  >
                    <Wand2 className="size-4" /> Générer
                  </Button>
                )}
              </div>
              {form.formState.errors.code && (
                <p className="text-xs text-danger">
                  {form.formState.errors.code.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="code-desc">Description interne</Label>
              <Input
                id="code-desc"
                placeholder="Ex : Opération influenceuse Dakar"
                {...form.register('description')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="code-type">Type de remise *</Label>
              <Select
                value={promoType}
                onValueChange={(v) =>
                  form.setValue('type', v as PromoCodeType, {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger id="code-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENT">Pourcentage (%)</SelectItem>
                  <SelectItem value="FIXED_AMOUNT">
                    Montant fixe (FCFA)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="code-amount">
                {promoType === 'PERCENT'
                  ? 'Valeur (1–90 %) *'
                  : 'Montant (FCFA) *'}
              </Label>
              <Input
                id="code-amount"
                type="number"
                min={1}
                max={promoType === 'PERCENT' ? 90 : undefined}
                {...form.register('value')}
              />
              {form.formState.errors.value && (
                <p className="text-xs text-danger">
                  {form.formState.errors.value.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 rounded-lg border border-line bg-surface-2/40 p-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="code-min-order">Commande min. (FCFA)</Label>
              <Input
                id="code-min-order"
                type="number"
                placeholder="Optionnel"
                {...form.register('minOrderAmount')}
              />
              {form.formState.errors.minOrderAmount && (
                <p className="text-xs text-danger">
                  {form.formState.errors.minOrderAmount.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="code-max-discount">Remise max. (FCFA)</Label>
              <Input
                id="code-max-discount"
                type="number"
                placeholder="Optionnel"
                {...form.register('maxDiscount')}
              />
              {form.formState.errors.maxDiscount && (
                <p className="text-xs text-danger">
                  {form.formState.errors.maxDiscount.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="code-max-uses">Usages max. globaux</Label>
              <Input
                id="code-max-uses"
                type="number"
                placeholder="Illimité"
                {...form.register('maxUses')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="code-max-user">Usages max. / cliente</Label>
              <Input
                id="code-max-user"
                type="number"
                placeholder="Illimité"
                {...form.register('maxUsesPerUser')}
              />
            </div>
          </div>

          <div className="grid gap-4 rounded-lg border border-line bg-surface-2/40 p-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="code-partner">Partenaire / Influenceuse</Label>
              <Input
                id="code-partner"
                placeholder="Ex : Awa Ndiaye"
                {...form.register('partnerName')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="code-commission">Commission (0–50 %)</Label>
              <Input
                id="code-commission"
                type="number"
                step="0.5"
                placeholder="Ex : 10"
                {...form.register('partnerCommissionPercent')}
              />
              {form.formState.errors.partnerCommissionPercent && (
                <p className="text-xs text-danger">
                  {form.formState.errors.partnerCommissionPercent.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="code-start">Début de validité *</Label>
              <Input
                id="code-start"
                type="date"
                {...form.register('startsAt')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="code-end">Fin de validité *</Label>
              <Input id="code-end" type="date" {...form.register('endsAt')} />
              {form.formState.errors.endsAt && (
                <p className="text-xs text-danger">
                  {form.formState.errors.endsAt.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-line px-3 py-2.5">
            <div>
              <Label htmlFor="code-active">Code activé</Label>
              <p className="text-xs text-muted-foreground">
                Utilisable immédiatement pendant sa période de validité
              </p>
            </div>
            <Switch
              id="code-active"
              checked={form.watch('isActive')}
              onCheckedChange={(v) => form.setValue('isActive', v)}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={busy}>
              {busy
                ? 'Enregistrement…'
                : isEditing
                  ? 'Mettre à jour'
                  : 'Créer le code'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
