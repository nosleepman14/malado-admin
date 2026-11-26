import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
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
import type { StaffUser, UserRole } from '@/stores/useAuthStore';
import { useAdminUpdateUser } from '../hooks';
import type { LoyaltyTier } from '../types';

const schema = z.object({
  role: z.enum(['ADMIN', 'AGENT', 'CLIENT']),
  isActive: z.boolean(),
  loyaltyPoints: z.coerce.number().int('Entier requis').min(0, 'Minimum 0'),
  loyaltyTier: z.enum(['BRONZE', 'SILVER', 'GOLD', 'PLATINUM']),
});

type FormValues = z.infer<typeof schema>;

interface UserAdminDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: StaffUser | null;
}

export function UserAdminDialog({
  open,
  onOpenChange,
  user,
}: UserAdminDialogProps) {
  const updateMut = useAdminUpdateUser();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      role: 'CLIENT',
      isActive: true,
      loyaltyPoints: 0,
      loyaltyTier: 'BRONZE',
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        role: user.role,
        isActive: user.isActive,
        loyaltyPoints: user.profile?.loyaltyPoints ?? 0,
        loyaltyTier: user.profile?.loyaltyTier ?? 'BRONZE',
      });
    }
  }, [user, open, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    if (!user) return;
    await updateMut.mutateAsync({
      id: user.id,
      payload: {
        role: values.role,
        isActive: values.isActive,
        loyaltyPoints: values.loyaltyPoints,
        loyaltyTier: values.loyaltyTier,
      },
    });
    onOpenChange(false);
  });

  const label = user
    ? [user.profile?.firstName, user.profile?.lastName]
        .filter(Boolean)
        .join(' ') ||
      user.email ||
      user.phone ||
      'Utilisateur'
    : '';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Gérer le compte</DialogTitle>
          <DialogDescription>
            {label} — ajustez le rôle, le statut et la fidélité (réservé
            ADMIN).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="user-role">Rôle</Label>
            <Select
              value={form.watch('role')}
              onValueChange={(v) => form.setValue('role', v as UserRole)}
            >
              <SelectTrigger id="user-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ADMIN">ADMIN (Accès total)</SelectItem>
                <SelectItem value="AGENT">AGENT (Catalogue & Promos)</SelectItem>
                <SelectItem value="CLIENT">CLIENT (Boutique)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="user-tier">Niveau fidélité</Label>
              <Select
                value={form.watch('loyaltyTier')}
                onValueChange={(v) =>
                  form.setValue('loyaltyTier', v as LoyaltyTier)
                }
              >
                <SelectTrigger id="user-tier">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BRONZE">BRONZE</SelectItem>
                  <SelectItem value="SILVER">SILVER</SelectItem>
                  <SelectItem value="GOLD">GOLD</SelectItem>
                  <SelectItem value="PLATINUM">PLATINUM</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="user-points">Points de fidélité</Label>
              <Input
                id="user-points"
                type="number"
                min={0}
                {...form.register('loyaltyPoints')}
              />
              {form.formState.errors.loyaltyPoints && (
                <p className="text-xs text-danger">
                  {form.formState.errors.loyaltyPoints.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-line px-3 py-2.5">
            <div>
              <Label htmlFor="user-active">Compte actif</Label>
              <p className="text-xs text-muted-foreground">
                Désactiver suspend l&apos;accès à la plateforme
              </p>
            </div>
            <Switch
              id="user-active"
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
            <Button type="submit" disabled={updateMut.isPending}>
              {updateMut.isPending ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
