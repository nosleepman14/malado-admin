export const queryKeys = {
  me: ['auth', 'me'] as const,
  categories: {
    all: ['categories'] as const,
    admin: ['categories', 'admin'] as const,
  },
  collections: {
    all: ['collections'] as const,
    admin: ['collections', 'admin'] as const,
  },
  products: {
    all: ['products'] as const,
    adminList: (params: Record<string, unknown>) =>
      ['products', 'admin', params] as const,
    adminOne: (id: string) => ['products', 'admin', 'detail', id] as const,
    waitlist: (id: string) => ['products', id, 'waitlist'] as const,
  },
  coffrets: {
    all: ['coffrets'] as const,
    adminList: ['coffrets', 'admin'] as const,
    adminOne: (id: string) => ['coffrets', 'admin', id] as const,
  },
  promotions: {
    all: ['promotions'] as const,
    list: ['promotions', 'admin'] as const,
  },
  promoCodes: {
    all: ['promo-codes'] as const,
    list: ['promo-codes', 'admin'] as const,
  },
  users: {
    all: ['users'] as const,
    list: (params: Record<string, unknown>) =>
      ['users', 'list', params] as const,
  },
  auditLogs: {
    all: ['audit-logs'] as const,
    list: (params: Record<string, unknown>) =>
      ['audit-logs', 'list', params] as const,
    one: (id: string) => ['audit-logs', 'detail', id] as const,
  },
  analytics: {
    all: ['analytics'] as const,
    dashboard: (params: Record<string, unknown>) =>
      ['analytics', 'dashboard', params] as const,
  },
  orders: {
    all: ['orders'] as const,
    list: (params: Record<string, unknown>) =>
      ['orders', 'list', params] as const,
    one: (id: string) => ['orders', 'detail', id] as const,
    payments: (id: string) => ['orders', id, 'payments'] as const,
  },
  shipping: {
    all: ['shipping'] as const,
    zonesAdmin: ['shipping', 'zones', 'admin'] as const,
    tree: ['locations', 'tree'] as const,
    regions: (all: boolean) => ['locations', 'regions', { all }] as const,
    departments: (regionId: string, all: boolean) =>
      ['locations', 'departments', regionId, { all }] as const,
    cities: (departmentId: string, all: boolean) =>
      ['locations', 'cities', departmentId, { all }] as const,
  },
  reviews: {
    all: ['reviews'] as const,
    adminList: (params: Record<string, unknown>) =>
      ['reviews', 'admin', params] as const,
  },
  settings: {
    admin: ['settings', 'admin'] as const,
  },
};
