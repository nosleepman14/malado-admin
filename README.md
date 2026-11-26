# MALADO — Back-office Administration

Interface d'administration React + TypeScript pour la maison **MALADO** (catalogue horlogerie/maroquinerie/accessoires, coffrets prestige, promotions, codes promo partenaires, gestion des comptes et journal d'audit).

Réservé exclusivement aux comptes **`ADMIN`** et **`AGENT`** connectés à `malado-api`.

---

## Stack technique

| Briques | Choix | Rôle |
| --- | --- | --- |
| UI & Runtime | React 19 + TypeScript (`strict`) + Vite 6 | SPA typée et découpée par route |
| Styling | Tailwind CSS v4 + `shadcn/ui` (`radix-ui`) + `lucide-react` | Charte MALADO (`Ébène` sombre / `Ivoire` clair) |
| Server State | `@tanstack/react-query` v5 | Cache API, invalidation, retries et états de chargement |
| Client State | `zustand` v5 (`persist`) | Session auth (`malado-admin-auth`) & thème (`malado-admin-theme`) |
| HTTP | `axios` (`src/lib/api-client.ts`) | Bearer automatique & refresh token single-flight sur `401` |
| Formulaires | `react-hook-form` + `zod` (`@hookform/resolvers`) | Validation synchrone des modales et formulaires |
| Graphiques & Feedback | `recharts` + `sonner` | Visualisation catalogue & notifications toaster |
| Tests & Qualité | `vitest` + Testing Library + ESLint 9 + `tsc -b` | Vérifications unitaires, statiques et build |

---

## Prérequis & installation

- Node.js 20+ et npm 10+
- Backend `malado-api` démarré (par défaut sur `http://localhost:3000/api/v1`)

```bash
cd malado-admin
cp .env.example .env
npm install
npm run dev
```

### Variables d'environnement (`.env`)

| Variable | Défaut | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:3000/api/v1` | URL de base de l'API NestJS (validée via Zod dans `src/lib/env.ts`) |

---

## Scripts disponibles

| Commande | Usage |
| --- | --- |
| `npm run dev` | Lance le serveur de développement Vite |
| `npm run lint` | Vérifie ESLint (`0` erreur et `0` warning attendus) |
| `npx tsc -b` | Vérification complète TypeScript (`tsconfig.app.json` + `tsconfig.node.json`) |
| `npx vitest run` | Exécute la suite de tests unitaires Vitest |
| `npm run test` | Lance Vitest en mode interactif (watch) |
| `npm run build` | Exécute `tsc -b && vite build` et génère `dist/` |

---

## Structure du projet

```text
malado-admin/
├── docs/                       # Documentation technique détaillée
│   ├── ARCHITECTURE.md         # Architecture feature-based, états, design tokens, Vite chunks
│   ├── AUTH_AND_RBAC.md        # Authentification, refresh single-flight, RBAC, sécurité V1/V2
│   └── ADDING_A_FEATURE.md     # Guide pas-à-pas et conventions pour ajouter un module
├── public/brand/logo.png       # Identité visuelle MALADO
└── src/
    ├── app/                    # Shell applicatif (Providers, AppErrorBoundary, AppRouter)
    ├── config/                 # Constantes transverses (ROUTES)
    ├── components/
    │   ├── ui/                 # Primitives shadcn/ui (Radix + Tailwind)
    │   └── shared/             # Composants métier transverses (PageHeader, RoleGate, MediaUploader...)
    ├── features/               # Modules domaine autonomes
    │   ├── audit/              # Journal d'audit immuable (ADMIN uniquement)
    │   ├── auth/               # Login, hook façade useAuth, ProtectedRoute, reset mot de passe
    │   ├── categories/         # Catégories catalogue
    │   ├── coffrets/           # Coffrets multi-produits et calcul de prix
    │   ├── collections/        # Collections éditoriales
    │   ├── dashboard/          # KPIs, graphique Recharts, alertes indisponibilité
    │   ├── products/           # Produits, médias R2, specs/3D, liste d'attente
    │   ├── promotions/         # Promotions catalogue + Codes promo & simulateur
    │   └── users/              # Équipe, fidélité clients & Mon profil
    ├── layouts/                # Sidebar, Topbar & AdminLayout
    ├── lib/                    # api-client, env, format, query-client, query-keys, utils
    └── stores/                 # Stores Zustand (useAuthStore, useThemeStore)
```

---

## Documentation détaillée

- [Architecture & conventions techniques](./docs/ARCHITECTURE.md)
- [Authentification, session & contrôle d'accès (RBAC)](./docs/AUTH_AND_RBAC.md)
- [Guide d'ajout d'une nouvelle feature](./docs/ADDING_A_FEATURE.md)
