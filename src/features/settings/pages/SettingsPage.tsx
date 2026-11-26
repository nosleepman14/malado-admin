import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Bell,
  CreditCard,
  Gift,
  Lock,
  Save,
  Sparkles,
  Store,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { PageHeader } from '@/components/shared';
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
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/features/auth/useAuth';
import { formatDateTime } from '@/lib/format';
import { useSettingsQuery, useUpdateSettings } from '../hooks';
import {
  DEFAULT_SETTINGS_FORM_VALUES,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_PROVIDER_OPTIONS,
  settingsFormSchema,
  settingsToFormValues,
  type SettingsFormValues,
} from '../schemas';
import type { PaymentMethod, PaymentProviderType } from '../types';

export function SettingsPage() {
  const { isAdmin } = useAuth();
  const { data: settings, isLoading } = useSettingsQuery();
  const updateMut = useUpdateSettings();

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: DEFAULT_SETTINGS_FORM_VALUES,
  });

  useEffect(() => {
    if (settings) {
      form.reset(settingsToFormValues(settings));
    }
  }, [settings, form]);

  const enabledMethods = form.watch('enabledPaymentMethods');

  const toggleMethod = (method: PaymentMethod) => {
    if (!isAdmin) return;
    const exists = enabledMethods.includes(method);
    const next = exists
      ? enabledMethods.filter((m) => m !== method)
      : [...enabledMethods, method];
    form.setValue('enabledPaymentMethods', next, { shouldValidate: true });
  };

  const onSubmit = form.handleSubmit(async (values) => {
    if (!isAdmin) return;
    await updateMut.mutateAsync({
      storeName: values.storeName.trim(),
      tagline: values.tagline.trim() || null,
      whatsappPhone: values.whatsappPhone.trim(),
      supportEmail: values.supportEmail.trim().toLowerCase(),
      pickupEnabled: values.pickupEnabled,
      deliveryEnabled: values.deliveryEnabled,
      pickupAddress: values.pickupAddress.trim(),
      pickupHours: values.pickupHours.trim(),
      loyaltyEnabled: values.loyaltyEnabled,
      loyaltyPointsPerAmount: values.loyaltyPointsPerAmount,
      loyaltyAmountStep: values.loyaltyAmountStep,
      loyaltyPointValueFcfa: values.loyaltyPointValueFcfa,
      loyaltySilverMin: values.loyaltySilverMin,
      loyaltyGoldMin: values.loyaltyGoldMin,
      loyaltyPlatinumMin: values.loyaltyPlatinumMin,
      coffretEssentielSupplement: values.coffretEssentielSupplement,
      coffretPremiumSupplement: values.coffretPremiumSupplement,
      coffretPrestigeSupplement: values.coffretPrestigeSupplement,
      coffretTwoItemsDiscount: values.coffretTwoItemsDiscount,
      coffretThreePlusDiscount: values.coffretThreePlusDiscount,
      enabledPaymentMethods: values.enabledPaymentMethods,
      defaultPaymentProvider: values.defaultPaymentProvider,
      paymentProviderRouting: {
        WAVE: values.routeWave,
        ORANGE_MONEY: values.routeOrangeMoney,
        YAS: values.routeYas,
        CARD: values.routeCard,
        COD: 'COD',
      },
      reviewsEnabled: values.reviewsEnabled,
      reviewsAutoApprove: values.reviewsAutoApprove,
      waitlistAutoNotifyOnRestock: values.waitlistAutoNotifyOnRestock,
      orderNotificationsEnabled: values.orderNotificationsEnabled,
    });
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration dynamique"
        title="Paramètres de la Maison"
        description="Configurez en direct le retrait boutique, la fidélité, les coffrets, le routage DexPay / Wave Direct et l’automatisation."
        actions={
          settings?.updatedAt ? (
            <span className="text-xs text-muted-foreground">
              Dernière sauvegarde : {formatDateTime(settings.updatedAt)}
            </span>
          ) : undefined
        }
      />

      {!isAdmin && (
        <div className="flex items-center gap-2.5 rounded-xl border border-or/40 bg-or/10 px-4 py-3 text-sm text-gold">
          <Lock className="size-4 shrink-0" />
          <span>
            Mode consultation : seuls les comptes <strong>ADMIN</strong>{' '}
            peuvent modifier les paramètres globaux de la boutique.
          </span>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-6">
          <Tabs defaultValue="store" className="space-y-5">
            <TabsList className="flex h-auto flex-wrap justify-start gap-1">
              <TabsTrigger value="store" className="gap-1.5">
                <Store className="size-3.5" /> Boutique & Retrait
              </TabsTrigger>
              <TabsTrigger value="loyalty" className="gap-1.5">
                <Sparkles className="size-3.5" /> Fidélité
              </TabsTrigger>
              <TabsTrigger value="coffrets" className="gap-1.5">
                <Gift className="size-3.5" /> Coffrets
              </TabsTrigger>
              <TabsTrigger value="payments" className="gap-1.5">
                <CreditCard className="size-3.5" /> Paiements & Agrégateurs
              </TabsTrigger>
              <TabsTrigger value="engagement" className="gap-1.5">
                <Bell className="size-3.5" /> Avis & Notifications
              </TabsTrigger>
            </TabsList>

            <TabsContent value="store">
              <div className="luxe-card space-y-5 p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="storeName">Nom de l’enseigne</Label>
                    <Input
                      id="storeName"
                      disabled={!isAdmin}
                      {...form.register('storeName')}
                    />
                    {form.formState.errors.storeName && (
                      <p className="text-xs text-danger">
                        {form.formState.errors.storeName.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tagline">Signature / Tagline</Label>
                    <Input
                      id="tagline"
                      disabled={!isAdmin}
                      placeholder="Haute Horlogerie & Maroquinerie — Dakar"
                      {...form.register('tagline')}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="whatsappPhone">
                      Téléphone WhatsApp officiel
                    </Label>
                    <Input
                      id="whatsappPhone"
                      disabled={!isAdmin}
                      {...form.register('whatsappPhone')}
                    />
                    {form.formState.errors.whatsappPhone && (
                      <p className="text-xs text-danger">
                        {form.formState.errors.whatsappPhone.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="supportEmail">E-mail service client</Label>
                    <Input
                      id="supportEmail"
                      type="email"
                      disabled={!isAdmin}
                      {...form.register('supportEmail')}
                    />
                    {form.formState.errors.supportEmail && (
                      <p className="text-xs text-danger">
                        {form.formState.errors.supportEmail.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2/40 p-4">
                    <div>
                      <Label htmlFor="deliveryEnabled">Livraison active</Label>
                      <p className="text-xs text-muted-foreground">
                        Autorise la livraison à domicile / par zone
                      </p>
                    </div>
                    <Switch
                      id="deliveryEnabled"
                      disabled={!isAdmin}
                      checked={form.watch('deliveryEnabled')}
                      onCheckedChange={(v) =>
                        form.setValue('deliveryEnabled', v)
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2/40 p-4">
                    <div>
                      <Label htmlFor="pickupEnabled">
                        Retrait en boutique actif
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Permet au client de récupérer sans frais de livraison
                      </p>
                    </div>
                    <Switch
                      id="pickupEnabled"
                      disabled={!isAdmin}
                      checked={form.watch('pickupEnabled')}
                      onCheckedChange={(v) => form.setValue('pickupEnabled', v)}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="pickupAddress">Adresse de retrait</Label>
                    <Input
                      id="pickupAddress"
                      disabled={!isAdmin}
                      {...form.register('pickupAddress')}
                    />
                    {form.formState.errors.pickupAddress && (
                      <p className="text-xs text-danger">
                        {form.formState.errors.pickupAddress.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="pickupHours">Horaires d’accueil</Label>
                    <Input
                      id="pickupHours"
                      disabled={!isAdmin}
                      {...form.register('pickupHours')}
                    />
                    {form.formState.errors.pickupHours && (
                      <p className="text-xs text-danger">
                        {form.formState.errors.pickupHours.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="loyalty">
              <div className="luxe-card space-y-5 p-6">
                <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2/40 p-4">
                  <div>
                    <Label htmlFor="loyaltyEnabled">
                      Programme de fidélité actif
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Attribution automatique à la livraison (statut LIVREE) et
                      utilisation en remise au checkout
                    </p>
                  </div>
                  <Switch
                    id="loyaltyEnabled"
                    disabled={!isAdmin}
                    checked={form.watch('loyaltyEnabled')}
                    onCheckedChange={(v) => form.setValue('loyaltyEnabled', v)}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="loyaltyPointsPerAmount">
                      Points gagnés par palier
                    </Label>
                    <Input
                      id="loyaltyPointsPerAmount"
                      type="number"
                      min={0}
                      disabled={!isAdmin}
                      {...form.register('loyaltyPointsPerAmount')}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="loyaltyAmountStep">
                      Palier d’achat (FCFA)
                    </Label>
                    <Input
                      id="loyaltyAmountStep"
                      type="number"
                      min={100}
                      disabled={!isAdmin}
                      {...form.register('loyaltyAmountStep')}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="loyaltyPointValueFcfa">
                      Valeur de 1 point (FCFA)
                    </Label>
                    <Input
                      id="loyaltyPointValueFcfa"
                      type="number"
                      min={1}
                      disabled={!isAdmin}
                      {...form.register('loyaltyPointValueFcfa')}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="loyaltySilverMin">Seuil Silver (pts)</Label>
                    <Input
                      id="loyaltySilverMin"
                      type="number"
                      min={1}
                      disabled={!isAdmin}
                      {...form.register('loyaltySilverMin')}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="loyaltyGoldMin">Seuil Gold (pts)</Label>
                    <Input
                      id="loyaltyGoldMin"
                      type="number"
                      min={1}
                      disabled={!isAdmin}
                      {...form.register('loyaltyGoldMin')}
                    />
                    {form.formState.errors.loyaltyGoldMin && (
                      <p className="text-xs text-danger">
                        {form.formState.errors.loyaltyGoldMin.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="loyaltyPlatinumMin">
                      Seuil Platinum (pts)
                    </Label>
                    <Input
                      id="loyaltyPlatinumMin"
                      type="number"
                      min={1}
                      disabled={!isAdmin}
                      {...form.register('loyaltyPlatinumMin')}
                    />
                    {form.formState.errors.loyaltyPlatinumMin && (
                      <p className="text-xs text-danger">
                        {form.formState.errors.loyaltyPlatinumMin.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="coffrets">
              <div className="luxe-card space-y-5 p-6">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="coffretEssentielSupplement">
                      Supplément Écrin Essentiel (FCFA)
                    </Label>
                    <Input
                      id="coffretEssentielSupplement"
                      type="number"
                      min={0}
                      disabled={!isAdmin}
                      {...form.register('coffretEssentielSupplement')}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="coffretPremiumSupplement">
                      Supplément Écrin Premium (FCFA)
                    </Label>
                    <Input
                      id="coffretPremiumSupplement"
                      type="number"
                      min={0}
                      disabled={!isAdmin}
                      {...form.register('coffretPremiumSupplement')}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="coffretPrestigeSupplement">
                      Supplément Écrin Prestige (FCFA)
                    </Label>
                    <Input
                      id="coffretPrestigeSupplement"
                      type="number"
                      min={0}
                      disabled={!isAdmin}
                      {...form.register('coffretPrestigeSupplement')}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="coffretTwoItemsDiscount">
                      Remise auto coffret 2 pièces (%)
                    </Label>
                    <Input
                      id="coffretTwoItemsDiscount"
                      type="number"
                      min={0}
                      max={90}
                      disabled={!isAdmin}
                      {...form.register('coffretTwoItemsDiscount')}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="coffretThreePlusDiscount">
                      Remise auto coffret 3+ pièces (%)
                    </Label>
                    <Input
                      id="coffretThreePlusDiscount"
                      type="number"
                      min={0}
                      max={90}
                      disabled={!isAdmin}
                      {...form.register('coffretThreePlusDiscount')}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="payments">
              <div className="luxe-card space-y-6 p-6">
                <div className="space-y-3">
                  <div>
                    <Label className="text-base">
                      Moyens de paiement activés au checkout
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Désactiver un moyen ici le bloque immédiatement côté API.
                    </p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {PAYMENT_METHOD_OPTIONS.map((opt) => {
                      const active = enabledMethods.includes(opt.value);
                      return (
                        <div
                          key={opt.value}
                          className="flex items-center justify-between rounded-xl border border-line bg-surface-2/40 p-3.5"
                        >
                          <div>
                            <p className="text-sm font-medium">{opt.label}</p>
                            <p className="text-xs text-muted-foreground">
                              {opt.hint}
                            </p>
                          </div>
                          <Switch
                            disabled={!isAdmin}
                            checked={active}
                            onCheckedChange={() => toggleMethod(opt.value)}
                          />
                        </div>
                      );
                    })}
                  </div>
                  {form.formState.errors.enabledPaymentMethods && (
                    <p className="text-xs text-danger">
                      {form.formState.errors.enabledPaymentMethods.message}
                    </p>
                  )}
                </div>

                <div className="hairline" />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Fournisseur par défaut</Label>
                    <Select
                      disabled={!isAdmin}
                      value={form.watch('defaultPaymentProvider')}
                      onValueChange={(v) =>
                        form.setValue(
                          'defaultPaymentProvider',
                          v as PaymentProviderType,
                        )
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_PROVIDER_OPTIONS.map((p) => (
                          <SelectItem key={p.value} value={p.value}>
                            {p.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Recommandation économique :{' '}
                      <strong>Wave Direct</strong> sur Wave (1 % après 20 000
                      FCFA/j) + <strong>DexPay</strong> pour OM / Yas / Carte.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {(
                    [
                      ['routeWave', 'Routage Wave Sénégal'],
                      ['routeOrangeMoney', 'Routage Orange Money'],
                      ['routeYas', 'Routage Yas / Mixx'],
                      ['routeCard', 'Routage Carte bancaire'],
                    ] as const
                  ).map(([field, label]) => (
                    <div key={field} className="space-y-1.5">
                      <Label>{label}</Label>
                      <Select
                        disabled={!isAdmin}
                        value={form.watch(field)}
                        onValueChange={(v) =>
                          form.setValue(field, v as PaymentProviderType)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_PROVIDER_OPTIONS.map((p) => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.label} — {p.hint}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="engagement">
              <div className="luxe-card space-y-4 p-6">
                <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2/40 p-4">
                  <div>
                    <Label htmlFor="reviewsEnabled">
                      Module avis clients actif
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Autorise les clients à déposer des avis sur les fiches
                      produits
                    </p>
                  </div>
                  <Switch
                    id="reviewsEnabled"
                    disabled={!isAdmin}
                    checked={form.watch('reviewsEnabled')}
                    onCheckedChange={(v) => form.setValue('reviewsEnabled', v)}
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2/40 p-4">
                  <div>
                    <Label htmlFor="reviewsAutoApprove">
                      Publication automatique des avis
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Si désactivé (recommandé), chaque avis passe en file de
                      modération (PENDING)
                    </p>
                  </div>
                  <Switch
                    id="reviewsAutoApprove"
                    disabled={!isAdmin}
                    checked={form.watch('reviewsAutoApprove')}
                    onCheckedChange={(v) =>
                      form.setValue('reviewsAutoApprove', v)
                    }
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2/40 p-4">
                  <div>
                    <Label htmlFor="waitlistAutoNotifyOnRestock">
                      Relance waitlist automatique au réassort
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Envoie immédiatement e-mail + SMS dès qu’une pièce repasse
                      en disponible
                    </p>
                  </div>
                  <Switch
                    id="waitlistAutoNotifyOnRestock"
                    disabled={!isAdmin}
                    checked={form.watch('waitlistAutoNotifyOnRestock')}
                    onCheckedChange={(v) =>
                      form.setValue('waitlistAutoNotifyOnRestock', v)
                    }
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-line bg-surface-2/40 p-4">
                  <div>
                    <Label htmlFor="orderNotificationsEnabled">
                      Notifications clients sur commandes (E-mail / SMS)
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Envoie confirmation à la commande et alerte à chaque
                      changement de statut
                    </p>
                  </div>
                  <Switch
                    id="orderNotificationsEnabled"
                    disabled={!isAdmin}
                    checked={form.watch('orderNotificationsEnabled')}
                    onCheckedChange={(v) =>
                      form.setValue('orderNotificationsEnabled', v)
                    }
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {isAdmin && (
            <div className="flex justify-end">
              <Button
                type="submit"
                size="lg"
                disabled={updateMut.isPending}
                className="rounded-full"
              >
                <Save className="size-4" />
                {updateMut.isPending
                  ? 'Enregistrement…'
                  : 'Enregistrer les paramètres'}
              </Button>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
