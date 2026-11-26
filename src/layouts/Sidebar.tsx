import { NavLink } from 'react-router-dom';
import {
  FileText,
  FolderTree,
  Gift,
  Layers,
  LayoutDashboard,
  Package,
  Percent,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  Ticket,
  Truck,
  Users,
} from 'lucide-react';
import { useAuthStore, type UserRole } from '@/stores/useAuthStore';
import { ROUTES } from '@/config/routes';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  Icon: typeof LayoutDashboard;
  end?: boolean;
  adminOnly?: boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Pilotage',
    items: [
      {
        to: ROUTES.DASHBOARD,
        label: 'Tableau de bord',
        Icon: LayoutDashboard,
        end: true,
      },
    ],
  },
  {
    title: 'Ventes & Clients',
    items: [
      { to: ROUTES.ORDERS, label: 'Commandes', Icon: ShoppingBag },
      { to: ROUTES.REVIEWS, label: 'Avis clients', Icon: Star },
    ],
  },
  {
    title: 'Catalogue',
    items: [
      { to: ROUTES.PRODUCTS, label: 'Produits & dispo', Icon: Package },
      { to: ROUTES.COFFRETS, label: 'Coffrets', Icon: Gift },
      { to: ROUTES.CATEGORIES, label: 'Catégories', Icon: FolderTree },
      { to: ROUTES.COLLECTIONS, label: 'Collections', Icon: Layers },
    ],
  },
  {
    title: 'Logistique & Marketing',
    items: [
      { to: ROUTES.SHIPPING, label: 'Livraison Sénégal', Icon: Truck },
      { to: ROUTES.PROMOTIONS, label: 'Promotions', Icon: Percent },
      { to: ROUTES.PROMO_CODES, label: 'Codes promo', Icon: Ticket },
    ],
  },
  {
    title: 'Administration',
    items: [
      {
        to: ROUTES.SETTINGS,
        label: 'Paramètres',
        Icon: SlidersHorizontal,
      },
      { to: ROUTES.USERS, label: 'Utilisateurs', Icon: Users },
      {
        to: ROUTES.AUDIT_LOGS,
        label: 'Journal d’audit',
        Icon: FileText,
        adminOnly: true,
      },
    ],
  },
];

interface SidebarProps {
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const role: UserRole | undefined = useAuthStore((s) => s.user?.role);

  return (
    <div className="flex h-full flex-col justify-between bg-surface px-4 py-5">
      <div>
        <div className="flex items-center gap-3 px-2 pb-6">
          <img
            src="/brand/logo.png"
            alt="MALADO"
            className="h-10 w-10 object-contain"
            style={{ filter: 'var(--logo-filter)' }}
          />
          <div>
            <p className="display text-xl tracking-[0.2em]">MALADO</p>
            <p className="text-[0.65rem] uppercase tracking-[0.26em] text-gold">
              Back-office
            </p>
          </div>
        </div>

        <nav aria-label="Navigation Back-office" className="space-y-5">
          {NAV_GROUPS.map((group) => {
            const items = group.items.filter(
              (item) => !item.adminOnly || role === 'ADMIN',
            );
            if (items.length === 0) return null;

            return (
              <div key={group.title} className="space-y-1">
                <p className="px-2.5 pb-1 text-[0.65rem] font-medium uppercase tracking-[0.22em] text-muted-foreground">
                  {group.title}
                </p>
                {items.map(({ to, label, Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
                        isActive
                          ? 'bg-accent text-accent-fg font-medium'
                          : 'text-muted-foreground hover:bg-surface-2 hover:text-foreground',
                      )
                    }
                  >
                    <Icon className="size-4 shrink-0" strokeWidth={1.7} />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 rounded-xl border border-dashed border-line p-3.5 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">Mode Production V1</p>
        <p className="mt-1">
          Disponibilité simplifiée. Toutes les actions sont tracées.
        </p>
      </div>
    </div>
  );
}
