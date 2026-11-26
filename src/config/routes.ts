export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  ORDERS: '/commandes',
  REVIEWS: '/avis',
  PRODUCTS: '/produits',
  COFFRETS: '/coffrets',
  CATEGORIES: '/categories',
  COLLECTIONS: '/collections',
  SHIPPING: '/livraison',
  PROMOTIONS: '/promotions',
  PROMO_CODES: '/codes-promo',
  SETTINGS: '/parametres',
  USERS: '/utilisateurs',
  PROFILE: '/profil',
  AUDIT_LOGS: '/audit-logs',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
