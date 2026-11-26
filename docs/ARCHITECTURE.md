# Architecture — MALADO Admin

## 1. Principe général : Architecture par domaine (*Feature-Based*)

Le projet suit une organisation **feature-first** inspirée de *Bulletproof React*. Chaque fonctionnalité métier vit dans `src/features/<domaine>/` avec ses types, appels HTTP, hooks React Query, schémas Zod, composants UI et pages.

```mermaid
flowchart TD
  Main["src/main.tsx"] --> App["src/App.tsx"]
  App --> Providers["src/app/Providers.tsx"]
  Providers --> ErrorBoundary["AppErrorBoundary"]
  Providers --> QueryProvider["QueryClientProvider (TanStack Query)"]
  Providers --> Router["BrowserRouter + AppRouter"]
  Router --> Public["/login -> LoginPage"]
  Router --> Guard["ProtectedRoute (ADMIN | AGENT)"]
  Guard --> Layout["AdminLayout (Sidebar + Topbar + Outlet)"]
  Layout --> Features["Features lazy-loadées (dashboard, products, coffrets, promotions, users, audit...)"]
  Features --> RQ["Hooks TanStack Query"]
  RQ --> ApiClient["src/lib/api-client.ts (Axios + Refresh 401)"]
  ApiClient --> Backend["malado-api (/api/v1)"]
```

---

## 2. Responsabilités des couches

| Couche | Emplacement | Ce qu'elle contient | Ce qu'elle ne doit **pas** faire |
| --- | --- | --- | --- |
| **Shell applicatif** | `src/app/` | `Providers` (thème, synchro multi-onglets, toaster), `AppErrorBoundary`, `AppRouter` (`React.lazy`) | Contenir de la logique métier ou des appels API directs |
| **Configuration** | `src/config/routes.ts` | Constantes `ROUTES.*` partagées entre routeur, sidebar, topbar et guards | Dupliquer des chemins en dur |
| **Infra & Helpers** | `src/lib/` | `api-client.ts`, `query-client.ts`, `query-keys.ts`, `env.ts`, `format.ts`, `utils.ts` | Importer des composants React |
| **Client State** | `src/stores/` | État UI/session minimal (`useAuthStore`, `useThemeStore`) | Stocker des listes métier API (produits, promos, logs…) |
| **Design System** | `src/components/ui/` & `shared/` | Primitives `shadcn/ui` et briques réutilisables (`PageHeader`, `KpiCard`, `MediaUploader`, `RoleGate`, `StatusBadge`) | Connaître les routes ou appels spécifiques d'une page |
| **Domaine métier** | `src/features/<nom>/` | `types.ts`, `schemas.ts` (si complexe), `api.ts`, `hooks.ts`, `components/`, `pages/` | Importer les internes privés d'un autre module sans besoin explicite |

---

## 3. Gestion d'état : Server State vs Client State

### Server State → TanStack Query (`src/lib/query-keys.ts`)

Toutes les données provenant de `malado-api` passent par `useQuery` et `useMutation` :
- **Clés centralisées** dans `queryKeys` (`src/lib/query-keys.ts`) pour garantir des invalidations exactes après mutation (ex. modifier un produit invalide `queryKeys.products.all` **et** `queryKeys.coffrets.all`).
- **Configuration globale** (`src/lib/query-client.ts`) : `staleTime: 30_000` (30 s), `retry: 1`, `refetchOnWindowFocus: false`.
- **Toasts standardisés** : chaque mutation affiche un feedback français via `sonner` et `extractApiError(err)`.

### Client State → Zustand (`src/stores/`)

- `useAuthStore` (`malado-admin-auth`) : `user`, `accessToken`, `refreshToken`.
- `useThemeStore` (`malado-admin-theme`) : préférence `'ebene' | 'ivoire' | 'auto'` + synchronisation DOM (`data-theme` et classe `.dark`).

---

## 4. Client HTTP & gestion des erreurs (`src/lib/api-client.ts`)

- Instance Axios configurée avec `VITE_API_URL`.
- Intercepteur requête : injecte `Authorization: Bearer <accessToken>` depuis `useAuthStore.getState()`.
- Intercepteur réponse : intercepte les `401` (hors `/auth/login` et `/auth/refresh`), mutualise un seul appel `POST /auth/refresh` (pattern *single-flight*), met à jour la session et rejoue les requêtes en attente.
- Upload R2 : `apiClient.upload('/media/upload?folder=...', file)` force `multipart/form-data`.

---

## 5. Design System MALADO

Défini dans `index.html` (script anti-flash + polices Google **Jost** & **Cormorant Garamond**) et `src/index.css` (Tailwind CSS v4) :
- **Thème sombre par défaut (`ebene`)** : fond `#0e0b09`, surface `#181310`, or `#d9b26f`, bronze `#c08a4f`, cognac `#8a5a2e`.
- **Thème clair (`ivoire`)** : fond `#f6f1ea`, sable `#e8dcc9`.
- **Sémantique** : émeraude `#1e6b52` (`--color-success`), rubis `#9b1b30` (`--color-danger`), saphir `#1f3a68`.
- **Règle ESLint UI** : `eslint.config.js` autorise les exports non-composants (`buttonVariants`, `badgeVariants`) dans `src/components/ui/**` pour garder `shadcn/ui` propre avec `0` warning.

---

## 6. Découpage du bundle (`vite.config.ts`)

En plus du lazy-loading de chaque page (`AppRouter.tsx`), `build.rollupOptions.output.manualChunks` sépare les dépendances lourdes en chunks cacheables :
- `vendor-react` (`react`, `react-dom`, `react-router`)
- `vendor-data` (`@tanstack/react-query`, `axios`, `zustand`)
- `vendor-ui` (`radix-ui`, `lucide-react`, `sonner`)
- `vendor-forms` (`react-hook-form`, `@hookform/resolvers`, `zod`)
- `vendor-charts` (`recharts`, `d3-*`, `victory-vendor`)
