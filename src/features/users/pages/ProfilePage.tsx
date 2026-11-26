import { Crown, Mail, Phone, Shield } from 'lucide-react';
import { PageHeader, RoleBadge } from '@/components/shared';
import { formatDate } from '@/lib/format';
import { useAuthStore } from '@/stores/useAuthStore';
import { ChangePasswordForm } from '../components/ChangePasswordForm';
import { ProfileForm } from '../components/ProfileForm';

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);

  if (!user) return null;

  const fullName =
    [user.profile?.firstName, user.profile?.lastName]
      .filter(Boolean)
      .join(' ')
      .trim() || 'Équipe MALADO';

  const initials =
    [user.profile?.firstName?.[0], user.profile?.lastName?.[0]]
      .filter(Boolean)
      .join('')
      .toUpperCase() ||
    (user.email?.[0] ?? 'M').toUpperCase();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Compte personnel"
        title="Mon profil"
        description="Gérez vos informations personnelles et la sécurité de votre session."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <div className="luxe-card space-y-4 p-6">
            <div className="flex items-center gap-4">
              {user.profile?.avatarUrl ? (
                <img
                  src={user.profile.avatarUrl}
                  alt={fullName}
                  className="size-16 rounded-full border border-gold/40 object-cover"
                />
              ) : (
                <span className="display grid size-16 place-items-center rounded-full border border-gold/40 bg-or/15 text-2xl text-gold">
                  {initials}
                </span>
              )}
              <div className="min-w-0 space-y-1">
                <h2 className="display truncate text-2xl">{fullName}</h2>
                <RoleBadge role={user.role} />
              </div>
            </div>

            <div className="space-y-2 border-t border-line pt-4 text-xs text-muted-foreground">
              {user.email && (
                <p className="flex items-center gap-2">
                  <Mail className="size-3.5 text-gold" />
                  <span className="truncate">{user.email}</span>
                </p>
              )}
              {user.phone && (
                <p className="flex items-center gap-2">
                  <Phone className="size-3.5 text-gold" />
                  <span>{user.phone}</span>
                </p>
              )}
              <p className="flex items-center gap-2">
                <Crown className="size-3.5 text-gold" />
                <span>
                  Niveau {user.profile?.loyaltyTier ?? 'BRONZE'} ·{' '}
                  {user.profile?.loyaltyPoints ?? 0} pts
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Shield className="size-3.5 text-gold" />
                <span>Membre depuis {formatDate(user.createdAt)}</span>
              </p>
            </div>
          </div>

          <ChangePasswordForm />
        </div>

        <div className="lg:col-span-2">
          <ProfileForm user={user} />
        </div>
      </div>
    </div>
  );
}
