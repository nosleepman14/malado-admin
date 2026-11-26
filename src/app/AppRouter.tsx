import { Suspense, lazy } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { ROUTES } from '@/config/routes';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import { AdminLayout } from '@/layouts/AdminLayout';

const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const DashboardPage = lazy(() =>
  import('@/features/dashboard/pages/DashboardPage').then((m) => ({
    default: m.DashboardPage,
  })),
);
const ProductsPage = lazy(
  () => import('@/features/products/pages/ProductsPage'),
);
const CoffretsPage = lazy(
  () => import('@/features/coffrets/pages/CoffretsPage'),
);
const CategoriesPage = lazy(
  () => import('@/features/categories/pages/CategoriesPage'),
);
const CollectionsPage = lazy(
  () => import('@/features/collections/pages/CollectionsPage'),
);
const PromotionsPage = lazy(() =>
  import('@/features/promotions/pages/PromotionsPage').then((m) => ({
    default: m.PromotionsPage,
  })),
);
const PromoCodesPage = lazy(() =>
  import('@/features/promotions/pages/PromoCodesPage').then((m) => ({
    default: m.PromoCodesPage,
  })),
);
const OrdersPage = lazy(() =>
  import('@/features/orders/pages/OrdersPage').then((m) => ({
    default: m.OrdersPage,
  })),
);
const ShippingPage = lazy(() =>
  import('@/features/shipping/pages/ShippingPage').then((m) => ({
    default: m.ShippingPage,
  })),
);
const ReviewsPage = lazy(() =>
  import('@/features/reviews/pages/ReviewsPage').then((m) => ({
    default: m.ReviewsPage,
  })),
);
const SettingsPage = lazy(() =>
  import('@/features/settings/pages/SettingsPage').then((m) => ({
    default: m.SettingsPage,
  })),
);
const UsersPage = lazy(() =>
  import('@/features/users/pages/UsersPage').then((m) => ({
    default: m.UsersPage,
  })),
);
const ProfilePage = lazy(() =>
  import('@/features/users/pages/ProfilePage').then((m) => ({
    default: m.ProfilePage,
  })),
);
const AuditLogsPage = lazy(() =>
  import('@/features/audit/pages/AuditLogsPage').then((m) => ({
    default: m.AuditLogsPage,
  })),
);

function FullscreenFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Spinner className="size-7 text-gold" />
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="luxe-card max-w-md space-y-4 p-8 text-center">
        <p className="eyebrow">Erreur 404</p>
        <h1 className="display text-4xl">Page introuvable</h1>
        <p className="text-sm text-muted-foreground">
          La page demandée n&apos;existe pas ou a été déplacée dans le
          back-office MALADO.
        </p>
        <Button asChild>
          <Link to={ROUTES.DASHBOARD}>Retour au tableau de bord</Link>
        </Button>
      </div>
    </div>
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<FullscreenFallback />}>
      <Routes>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />

        <Route
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
          <Route path={ROUTES.ORDERS} element={<OrdersPage />} />
          <Route path={ROUTES.REVIEWS} element={<ReviewsPage />} />
          <Route path={ROUTES.PRODUCTS} element={<ProductsPage />} />
          <Route path={ROUTES.COFFRETS} element={<CoffretsPage />} />
          <Route path={ROUTES.CATEGORIES} element={<CategoriesPage />} />
          <Route path={ROUTES.COLLECTIONS} element={<CollectionsPage />} />
          <Route path={ROUTES.SHIPPING} element={<ShippingPage />} />
          <Route path={ROUTES.PROMOTIONS} element={<PromotionsPage />} />
          <Route path={ROUTES.PROMO_CODES} element={<PromoCodesPage />} />
          <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
          <Route path={ROUTES.USERS} element={<UsersPage />} />
          <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          <Route
            path={ROUTES.AUDIT_LOGS}
            element={
              <ProtectedRoute requireAdmin>
                <AuditLogsPage />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
