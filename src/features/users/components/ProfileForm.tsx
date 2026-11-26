import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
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
import { Switch } from '@/components/ui/switch';
import { toDateInputValue } from '@/lib/format';
import type { StaffUser } from '@/stores/useAuthStore';
import { useUpdateMyProfile } from '../hooks';
import type { UpdateMyProfilePayload } from '../types';

const schema = z.object({
  firstName: z.string().max(80, '80 caractères maximum').optional(),
  lastName: z.string().max(80, '80 caractères maximum').optional(),
  birthDate: z.string().optional(),
  gender: z.enum(['NONE', 'MALE', 'FEMALE']),
  address: z.string().max(200, '200 caractères maximum').optional(),
  city: z.string().max(80, '80 caractères maximum').optional(),
  country: z
    .string()
    .optional()
    .refine(
      (v) => !v?.trim() || v.trim().length === 2,
      'Code pays sur 2 lettres (ex : SN)',
    ),
  avatarUrl: z
    .string()
    .max(500)
    .optional()
    .refine((v) => {
      if (!v?.trim()) return true;
      try {
        const u = new URL(v.trim());
        return u.protocol === 'http:' || u.protocol === 'https:';
      } catch {
        return false;
      }
    }, 'URL complète requise (https://...)'),
  language: z.enum(['FR', 'EN']),
  marketingOptIn: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export function ProfileForm({ user }: { user: StaffUser }) {
  const updateMut = useUpdateMyProfile();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: user.profile?.firstName ?? '',
      lastName: user.profile?.lastName ?? '',
      birthDate: toDateInputValue(user.profile?.birthDate),
      gender: user.profile?.gender ?? 'NONE',
      address: user.profile?.address ?? '',
      city: user.profile?.city ?? '',
      country: user.profile?.country ?? 'SN',
      avatarUrl: user.profile?.avatarUrl ?? '',
      language: user.profile?.language ?? 'FR',
      marketingOptIn: user.profile?.marketingOptIn ?? false,
    },
  });

  useEffect(() => {
    form.reset({
      firstName: user.profile?.firstName ?? '',
      lastName: user.profile?.lastName ?? '',
      birthDate: toDateInputValue(user.profile?.birthDate),
      gender: user.profile?.gender ?? 'NONE',
      address: user.profile?.address ?? '',
      city: user.profile?.city ?? '',
      country: user.profile?.country ?? 'SN',
      avatarUrl: user.profile?.avatarUrl ?? '',
      language: user.profile?.language ?? 'FR',
      marketingOptIn: user.profile?.marketingOptIn ?? false,
    });
  }, [user, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    const payload: UpdateMyProfilePayload = {
      firstName: values.firstName?.trim() || undefined,
      lastName: values.lastName?.trim() || undefined,
      birthDate: values.birthDate?.trim()
        ? `${values.birthDate.trim()}T00:00:00.000Z`
        : undefined,
      gender: values.gender === 'NONE' ? undefined : values.gender,
      address: values.address?.trim() || undefined,
      city: values.city?.trim() || undefined,
      country: values.country?.trim()
        ? values.country.trim().toUpperCase()
        : undefined,
      avatarUrl: values.avatarUrl?.trim() || undefined,
      language: values.language,
      marketingOptIn: values.marketingOptIn,
    };

    await updateMut.mutateAsync(payload);
  });

  return (
    <form onSubmit={onSubmit} className="luxe-card space-y-5 p-6">
      <div>
        <h2 className="display text-2xl">Informations personnelles</h2>
        <p className="text-xs text-muted-foreground">
          Mettez à jour votre identité affichée dans le back-office MALADO.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="prof-first">Prénom</Label>
          <Input id="prof-first" {...form.register('firstName')} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prof-last">Nom</Label>
          <Input id="prof-last" {...form.register('lastName')} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prof-birth">Date de naissance</Label>
          <Input id="prof-birth" type="date" {...form.register('birthDate')} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prof-gender">Genre</Label>
          <Select
            value={form.watch('gender')}
            onValueChange={(v) =>
              form.setValue('gender', v as FormValues['gender'])
            }
          >
            <SelectTrigger id="prof-gender">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NONE">Non précisé</SelectItem>
              <SelectItem value="FEMALE">Femme</SelectItem>
              <SelectItem value="MALE">Homme</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="prof-address">Adresse</Label>
          <Input id="prof-address" {...form.register('address')} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prof-city">Ville</Label>
          <Input
            id="prof-city"
            placeholder="Dakar"
            {...form.register('city')}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prof-country">Pays (code ISO 2 lettres)</Label>
          <Input
            id="prof-country"
            maxLength={2}
            placeholder="SN"
            className="uppercase"
            {...form.register('country')}
          />
          {form.formState.errors.country && (
            <p className="text-xs text-danger">
              {form.formState.errors.country.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prof-lang">Langue</Label>
          <Select
            value={form.watch('language')}
            onValueChange={(v) =>
              form.setValue('language', v as FormValues['language'])
            }
          >
            <SelectTrigger id="prof-lang">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="FR">Français</SelectItem>
              <SelectItem value="EN">English</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prof-avatar">URL de photo de profil</Label>
          <Input
            id="prof-avatar"
            type="url"
            placeholder="https://..."
            {...form.register('avatarUrl')}
          />
          {form.formState.errors.avatarUrl && (
            <p className="text-xs text-danger">
              {form.formState.errors.avatarUrl.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-line px-3 py-2.5">
        <div>
          <Label htmlFor="prof-mkt">Notifications & actualités maison</Label>
          <p className="text-xs text-muted-foreground">
            Recevoir les alertes lancements et campagnes internes
          </p>
        </div>
        <Switch
          id="prof-mkt"
          checked={form.watch('marketingOptIn')}
          onCheckedChange={(v) => form.setValue('marketingOptIn', v)}
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={updateMut.isPending}>
          <Save className="size-4" />
          {updateMut.isPending ? 'Enregistrement…' : 'Enregistrer le profil'}
        </Button>
      </div>
    </form>
  );
}
