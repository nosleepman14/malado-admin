# Ajouter une nouvelle feature

Ce guide décrit le modèle standard pour ajouter un module métier dans `malado-admin` tout en gardant la cohérence avec le reste du projet.

---

## 1. Structure type d'une feature

Pour un module `src/features/<domaine>/` :

```text
src/features/<domaine>/
├── types.ts              # Interfaces API (entité, réponse paginée, payloads)
├── schemas.ts            # Schémas Zod + helpers de mapping formulaire (si > 60 lignes)
├── api.ts                # Fonctions pures appelant apiClient
├── hooks.ts              # Hooks useQuery / useMutation + invalidations + toasts Sonner
├── components/           # Composants ciblés (< 250 lignes idéalement)
│   ├── <Domaine>Table.tsx
│   └── <Domaine>FormDialog.tsx
└── pages/
    └── <Domaine>Page.tsx # Orchestration de page (PageHeader, KPIs, filtres, table, modales)
```

---

## 2. Checklist pas-à-pas

1. **Clés React Query** : ajouter les clés dans `src/lib/query-keys.ts` (ex. `<domaine>: { all: [...], list: (...) => [...] }`).
2. **Types & API** : écrire `types.ts` et `api.ts` en utilisant `apiClient` (`src/lib/api-client.ts`), jamais `axios` brut.
3. **Hooks** : écrire `hooks.ts` avec `toast.success(...)` et `onError: (err) => toast.error(extractApiError(err))`.
4. **Route & Navigation** :
   - Ajouter la route dans `src/config/routes.ts` (`ROUTES.*`).
   - Ajouter l'entrée correspondante dans `src/layouts/Sidebar.tsx` (avec `adminOnly: true` si réservé `ADMIN`).
   - Ajouter le `React.lazy` + `<Route />` dans `src/app/AppRouter.tsx` (entouré de `<ProtectedRoute requireAdmin>` si réservé `ADMIN`).
5. **Tests unitaires** : créer `*.spec.ts` / `*.spec.tsx` pour les utilitaires, guards ou composants critiques.
6. **Vérifications avant commit** :
   - `npm run lint` (`0` erreur, `0` warning)
   - `npx tsc -b` (`0` erreur)
   - `npx vitest run` (`100 %` vert)
   - `npm run build` (`dist/` généré sans erreur)

---

## 3. Règles spécifiques au projet MALADO

### Formulaires React Hook Form + Zod (`@hookform/resolvers` v5)
- **Ne pas utiliser `.default(...)` dans un schéma Zod** branché sur `useForm` : cela rend le type d'entrée optionnel alors que `defaultValues` attend une valeur requise (`tsc -b` échoue). Définir les valeurs par défaut uniquement dans `defaultValues` de `useForm(...)`.
- **Champs numériques optionnels** (`regularPrice`, `coutAchat`, `fixedPrice`, `minOrderAmount`…) : éviter `z.coerce.number().optional()` (qui convertit `""` en `0`) et `z.preprocess(...)` (qui infère `unknown`). Valider une chaîne optionnelle via `.refine(...)` puis convertir en `Number(...)` au `submit`.

### Règles métier catalogue V1
- **Disponibilité booléenne** : le catalogue V1 ne gère pas de quantités en stock — utiliser `estDisponible` (`Switch` + `AvailabilityBadge`).
- **Coût d'achat nullable (`coutAchat`)** : toujours gérer `null` sans casser les calculs ni l'affichage (`formatFCFA(null)` renvoie `'—'`).
- **Médias Cloudflare R2** : `MediaUploader` accepte uniquement les dossiers autorisés par l'API (`'products' | 'coffrets' | 'categories' | 'collections' | 'models-3d'`). Pour un avatar utilisateur (`/profil`), utiliser un champ URL (`avatarUrl`).
- **Actions destructives / gouvernance** : toute suppression (`DELETE`) ou gestion de comptes (`PATCH /users/:id`) doit être encapsulée dans `<RoleGate allow={['ADMIN']}>`.

### Tests Vitest sous `tsc -b`
Dans les fichiers `*.spec.ts` / `*.spec.tsx` :
- Importer explicitement `describe`, `it`, `expect`, `beforeEach`, `afterEach`, `vi` depuis `'vitest'`.
- Dans les fichiers JSX de test (`.spec.tsx`), importer `import '@testing-library/jest-dom/vitest'` en haut du fichier et appeler `cleanup()` dans `afterEach`.
