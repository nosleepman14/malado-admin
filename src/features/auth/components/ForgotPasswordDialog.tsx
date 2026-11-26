import { useState } from 'react';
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
import { useForgotPassword, useResetPassword } from '../hooks';

const step1Schema = z.object({
  identifier: z.string().min(3, 'Entrez votre e-mail ou téléphone'),
});

const step2Schema = z.object({
  code: z
    .string()
    .regex(/^\d{6}$/, 'Le code OTP doit contenir exactement 6 chiffres'),
  newPassword: z
    .string()
    .min(8, 'Au moins 8 caractères')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Au moins 1 lettre et 1 chiffre'),
});

interface ForgotPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ForgotPasswordDialog({
  open,
  onOpenChange,
}: ForgotPasswordDialogProps) {
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [identifier, setIdentifier] = useState('');

  const forgot = useForgotPassword();
  const reset = useResetPassword();

  const f1 = useForm<z.infer<typeof step1Schema>>({
    resolver: zodResolver(step1Schema),
    defaultValues: { identifier: '' },
  });

  const f2 = useForm<z.infer<typeof step2Schema>>({
    resolver: zodResolver(step2Schema),
    defaultValues: { code: '', newPassword: '' },
  });

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setStep('request');
      f1.reset();
      f2.reset();
    }
    onOpenChange(nextOpen);
  };

  const onRequest = f1.handleSubmit(async (values) => {
    await forgot.mutateAsync({ identifier: values.identifier });
    setIdentifier(values.identifier);
    setStep('reset');
  });

  const onReset = f2.handleSubmit(async (values) => {
    await reset.mutateAsync({
      identifier,
      code: values.code,
      newPassword: values.newPassword,
    });
    handleClose(false);
  });

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="display text-2xl">
            Réinitialiser le mot de passe
          </DialogTitle>
          <DialogDescription>
            {step === 'request'
              ? 'Recevez un code à 6 chiffres par e-mail ou SMS.'
              : `Saisissez le code envoyé à ${identifier} et votre nouveau mot de passe.`}
          </DialogDescription>
        </DialogHeader>

        {step === 'request' ? (
          <form onSubmit={onRequest} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fp-id">E-mail ou téléphone</Label>
              <Input
                id="fp-id"
                placeholder="admin@malado.fr ou 77 080 65 55"
                {...f1.register('identifier')}
              />
              {f1.formState.errors.identifier && (
                <p className="text-xs text-danger">
                  {f1.formState.errors.identifier.message}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleClose(false)}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={forgot.isPending}>
                {forgot.isPending ? 'Envoi…' : 'Envoyer le code'}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <form onSubmit={onReset} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="rp-code">Code OTP (6 chiffres)</Label>
              <Input
                id="rp-code"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                {...f2.register('code')}
              />
              {f2.formState.errors.code && (
                <p className="text-xs text-danger">
                  {f2.formState.errors.code.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rp-pwd">Nouveau mot de passe</Label>
              <Input
                id="rp-pwd"
                type="password"
                placeholder="••••••••"
                {...f2.register('newPassword')}
              />
              {f2.formState.errors.newPassword && (
                <p className="text-xs text-danger">
                  {f2.formState.errors.newPassword.message}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep('request')}
              >
                Retour
              </Button>
              <Button type="submit" disabled={reset.isPending}>
                {reset.isPending ? 'Validation…' : 'Confirmer'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
