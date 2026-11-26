# Authentification & Contrôle d'accès (RBAC)

## 1. Pourquoi Zustand + TanStack Query plutôt qu'un `AuthContext`

Le projet n'utilise **pas** un `React.Context` pour la session :
1. **Sélecteurs granulaires** : les composants lisent uniquement la tranche dont ils ont besoin via `useAuth()` (`src/features/auth/useAuth.ts`) ou `useAuthStore((s) => s.user?.role)` sans provoquer de re-renders en cascade sur toute l'application.
2. **Accès synchrone hors React** : l'intercepteur Axios (`src/lib/api-client.ts`) lit le token et renouvelle la session en dehors de l'arbre React (`useAuthStore.getState()`).
3. **Source de vérité serveur** : `AdminLayout` exécute `useMeQuery()` (`GET /users/me`) qui rafraîchit le profil staff et nettoie la session si le backend renvoie `401` / `403` ou un rôle non-staff.

---

## 2. Cycle de vie d'une session & Refresh Single-Flight

```mermaid
sequenceDiagram
  participant UI as Composant / React Query
  participant Http as api-client (http)
  participant Store as useAuthStore (Zustand)
  participant API as malado-api

  UI->>Http: Requête protégée (ex: GET /products)
  Http->>Store: Lit accessToken
  Http->>API: GET /products (Bearer accessToken)
  API-->>Http: 401 Unauthorized (expiré)
  Note over Http: refreshPromise == null -> lance 1 seul refresh
  Http->>API: POST /auth/refresh { refreshToken }
  alt Refresh valide
    API-->>Http: 200 { user, tokens }
    Http->>Store: setSession(user, tokens)
    Http->>API: Rejoue GET /products avec nouveau token
    API-->>UI: 200 Données
  else Refresh invalide / expiré
    API-->>Http: 401 / 403
    Http->>Store: clearSession()
    Http-->>UI: Rejet + toast "Session expirée"
    UI-->>UI: ProtectedRoute redirige vers /login
  end
```

### Garanties supplémentaires intégrées

- **Redirection après connexion (`state.from`)** : si un utilisateur non connecté tente d'ouvrir `/audit-logs`, `ProtectedRoute` le redirige vers `/login` en sauvegardant `state.from`. Après connexion réussie, `useLogin()` (`resolveRedirectTarget`) le renvoie exactement sur `/audit-logs` (en bloquant toute URL non relative ou `//` pour éviter les *open redirects*).
- **Synchronisation multi-onglets** : `Providers.tsx` écoute l'événement `storage` sur la clé `malado-admin-auth`. Une déconnexion (ou purge du `localStorage`) dans un onglet réhydrate/vide immédiatement les autres onglets et purge le cache `queryClient`.
- **Déconnexion propre (`useLogout`)** : appelle `POST /auth/logout`, puis dans `onSettled` vide le store Zustand et appelle `qc.clear()` pour ne laisser aucune donnée sensible en cache mémoire.

---

## 3. Matrice RBAC (Rôles)

| Capacité / Route | `CLIENT` | `AGENT` | `ADMIN` | Implémentation |
| --- | --- | --- | --- | --- |
| Connexion portail back-office | Bloqué | Autorisé | Autorisé | `useLogin()`, `useMeQuery()`, `useAuth()` |
| Dashboard, Produits, Coffrets, Catégories, Collections, Promos, Codes promo | — | Lecture & Création/Édition | Lecture & Création/Édition | `ProtectedRoute` + `Sidebar` |
| Upload médias Cloudflare R2 (`POST /media/upload`) | — | Autorisé | Autorisé | `MediaUploader` |
| Suppression catalogue / promos / codes (`DELETE`) | — | Masqué UI + 403 API | Autorisé | `<RoleGate allow={['ADMIN']}>` |
| Liste utilisateurs (`GET /users`) | — | Lecture | Lecture | `UsersPage` |
| Modifier rôle, statut actif & fidélité (`PATCH /users/:id`) | — | Masqué UI + 403 API | Autorisé | `<RoleGate allow={['ADMIN']}>` |
| Journal d'audit (`GET /audit-logs`) & Activité récente dashboard | — | Bloqué (`/` + masqué) | Autorisé | `<ProtectedRoute requireAdmin />` + `Sidebar` |
| Mon profil & mot de passe (`/profil`) | — | Autorisé | Autorisé | `ProfilePage` |

---

## 4. Note sécurité V1 vs V2 (stockage des tokens)

- **Comportement V1 actuel** : `accessToken` et `refreshToken` sont persistés dans `localStorage` sous la clé `malado-admin-auth` pour survivre aux rechargements sur un back-office fermé.
- **Risque connu** : tout script tiers injectable (XSS) pourrait lire `localStorage`. Le front ne rend aucun HTML brut non échappé (`dangerouslySetInnerHTML` interdit).
- **Évolution recommandée V2** : passer le `refreshToken` en cookie `HttpOnly; Secure; SameSite=Strict` géré par `malado-api` avec `withCredentials: true` côté Axios, et conserver `accessToken` uniquement en mémoire vive Zustand (sans `persist` sur le token).
