import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useChangePassword } from '@/features/auth/hooks';

const schema = z
  .object({
    currentPassword: z.string().optional(),
    newPassword: z
      .string()
      .min(8, 'Le nouveau mot de passe doit contenir au moins 8 caractères')
      .max(128),
    confirmPassword: z.string().min(8, 'Confirmation requise'),
  })
  .refine((val) => val.newPassword === val.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Les deux mots de passe ne correspondent pas',
  });

type FormValues = z.infer<typeof schema>;

export function ChangePasswordForm() {
  const changeMut = useChangePassword();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    await changeMut.mutateAsync({
      currentPassword: values.currentPassword?.trim() || undefined,
      newPassword: values.newPassword,
    });
    form.reset();
  });

  return (
    <form onSubmit={onSubmit} className="luxe-card space-y-4 p-6">
      <div className="flex items-center gap-2">
        <KeyRound className="size-4 text-gold" />
        <h2 className="display text-2xl">Sécurité & mot de passe</h2>
      </div>
      <p className="text-xs text-muted-foreground">
        Changez votre mot de passe d&apos;accès au portail administrateur.
      </p>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="pw-current">Mot de passe actuel</Label>
          <Input
            id="pw-current"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            {...form.register('currentPassword')}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pw-new">Nouveau mot de passe *</Label>
          <Input
            id="pw-new"
            type="password"
            autoComplete="new-password"
            placeholder="8 caractères minimum"
            {...form.register('newPassword')}
          />
          {form.formState.errors.newPassword && (
            <p className="text-xs text-danger">
              {form.formState.errors.newPassword.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pw-confirm">Confirmer le nouveau mot de passe *</Label>
          <Input
            id="pw-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            {...form.register('confirmPassword')}
          />
          {form.formState.errors.confirmPassword && (
            <p className="text-xs text-danger">
              {form.formState.errors.confirmPassword.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="outline" disabled={changeMut.isPending}>
          {changeMut.isPending
            ? 'Mise à jour…'
            : 'Modifier le mot de passe'}
        </Button>
      </div>
    </form>
  );
}
