import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Menu, User } from 'lucide-react';
import { RoleBadge, ThemeSwitcher } from '@/components/shared';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ROUTES } from '@/config/routes';
import { useLogout } from '@/features/auth/hooks';
import { useAuth } from '@/features/auth/useAuth';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const { user } = useAuth();
  const logout = useLogout();

  const today = useMemo(
    () =>
      new Intl.DateTimeFormat('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date()),
    [],
  );

  const first = user?.profile?.firstName?.[0] ?? '';
  const last = user?.profile?.lastName?.[0] ?? '';
  const initials =
    (first + last).toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    'M';

  const displayName =
    [user?.profile?.firstName, user?.profile?.lastName]
      .filter(Boolean)
      .join(' ') ||
    user?.email ||
    user?.phone ||
    'Équipe MALADO';

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-bg/90 px-4 py-3.5 backdrop-blur-md sm:px-8">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onOpenMobileMenu}
          className="lg:hidden"
          aria-label="Ouvrir le menu"
        >
          <Menu className="size-5" />
        </Button>
        <p className="hidden text-sm capitalize text-muted-foreground sm:block">
          {today}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <ThemeSwitcher />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-1 pl-1 pr-3 text-left transition hover:border-gold"
            >
              <span className="grid size-8 place-items-center rounded-full bg-cognac text-xs font-semibold text-ivoire">
                {initials}
              </span>
              <span className="hidden text-xs sm:block">
                <span className="block font-medium leading-tight">
                  {displayName}
                </span>
                <span className="text-[0.65rem] text-muted-foreground">
                  {user?.role}
                </span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span className="truncate">{displayName}</span>
              {user && <RoleBadge role={user.role} />}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to={ROUTES.PROFILE}>
                <User className="size-4" /> Mon profil
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => logout.mutate()}
            >
              <LogOut className="size-4" /> Se déconnecter
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
