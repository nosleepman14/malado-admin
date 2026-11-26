import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ThemeSwitcher } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ForgotPasswordDialog } from '../components/ForgotPasswordDialog';
import { resolveRedirectTarget, useLogin } from '../hooks';
import { useAuth } from '../useAuth';

const loginSchema = z.object({
  identifier: z.string().min(3, 'E-mail ou numéro requis'),
  password: z.string().min(1, 'Mot de passe requis'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const login = useLogin();
  const [showPwd, setShowPwd] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  if (isAuthenticated) {
    return (
      <Navigate to={resolveRedirectTarget(location.state)} replace />
    );
  }

  const onSubmit = form.handleSubmit((values) => {
    login.mutate(values);
  });

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-44 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-cognac/20 blur-3xl"
      />
      <div className="absolute top-5 right-5 z-10">
        <ThemeSwitcher />
      </div>

      <div className="luxe-card relative z-10 w-full max-w-md p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <img
            src="/brand/logo.png"
            alt="MALADO"
            className="h-12 w-12 object-contain"
            style={{ filter: 'var(--logo-filter)' }}
          />
          <p className="eyebrow mt-4">Maison d’horlogerie · Dakar</p>
          <h1 className="display mt-1.5 text-3xl sm:text-4xl">
            Espace Back-office
          </h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Connectez-vous avec votre compte Administrateur ou Agent.
          </p>
        </div>

        <div className="hairline my-6" />

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="login-id">E-mail ou téléphone</Label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="login-id"
                placeholder="admin@malado.fr ou 77 080 65 55"
                className="h-10 pl-9"
                {...form.register('identifier')}
              />
            </div>
            {form.formState.errors.identifier && (
              <p className="text-xs text-danger">
                {form.formState.errors.identifier.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="login-pwd">Mot de passe</Label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-xs text-gold hover:underline"
              >
                Mot de passe oublié ?
              </button>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="login-pwd"
                type={showPwd ? 'text' : 'password'}
                placeholder="••••••••"
                className="h-10 pl-9 pr-10"
                {...form.register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                aria-label={
                  showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {form.formState.errors.password && (
              <p className="text-xs text-danger">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={login.isPending}
            className="h-10 w-full rounded-full bg-primary text-primary-foreground hover:brightness-110"
          >
            {login.isPending ? 'Connexion…' : 'Accéder au back-office'}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-2 text-[0.7rem] text-muted-foreground">
          <ShieldCheck className="size-3.5 text-gold" />
          <span>Accès audité · Rôles ADMIN &amp; AGENT</span>
        </div>
      </div>

      <ForgotPasswordDialog open={forgotOpen} onOpenChange={setForgotOpen} />
    </div>
  );
}
