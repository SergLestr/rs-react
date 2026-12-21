# Decision log — Character Catalog (Task 2)

## Session 1 — Architecture Plan & Routing Decisions

### Plan

- Build a Character Catalog SPA using the Rick & Morty API with a shared layout (`Layout` with navigation bar and `<Outlet />`), `CharactersPage` (search bar, character grid, pagination controls, and nested `<Outlet />` for details), `CharacterDetail` panel, `AboutPage`, and `NotFoundPage` (404).
- Separate API calls (`src/api/rickAndMorty.ts`) and URL search-param helpers from UI components, and cover both unit/component flows (Vitest + RTL) and full user journeys (Playwright E2E).

### Decisions

- **Router choice (`React Router` vs `TanStack Router`):** Chose `React Router` in declarative mode (`<BrowserRouter>`, `<Routes>`, `<Route>`, `<Outlet>`). Given the small route tree (3 top-level routes + 1 nested detail route) and learning curve from scratch, TanStack Router's route-tree setup and module augmentation would add unnecessary boilerplate.
- **URL schema:** Chose path + query parameters (`/characters?page=1&search=...` and nested `/characters/:id?page=1&search=...`). This standard master-detail pattern maps directly to nested `<Outlet />` routes while keeping pagination and search filters synced via `useSearchParams()`.
- **E2E structure (`Inline specs` vs `Page Object Model`):** Chose direct inline Playwright tests in `e2e/` covering pagination, search, opening/closing details, and 404 routes (with mocked API responses via `page.route` for deterministic CI runs), avoiding extra abstraction layers for a small test suite.

### Concepts Learned

- Client-side SPA routing with nested layouts (`<Outlet />`), dynamic route parameters (`useParams`), and URL-driven state synchronization (`useSearchParams`).

## Session 2 — Layout, Pages, URL Pagination & Master-Detail Outlet

### What Was Done

- Created shared `Layout` with `NavLink` navigation and `<Outlet />`, plus `AboutPage` and `NotFoundPage` (404).
- Implemented `CharactersPage` with URL-synced pagination (`?page=1` default), URL-synced search (`?page=1&search=...` resetting page to 1), and nested `<Outlet />` for `CharacterDetail`.
- Built `CharacterDetail` using keyed remounting (`key={id}`) and `AbortController` cleanup to fetch and display character details without cascading renders.

### Decisions

- **Controlled URL sync without effect loops:** Used `key={search}` with `defaultValue` on the search input and `key={id}` on `CharacterDetailContent` so browser back/forward navigation and route parameter changes reset local UI cleanly without calling `setState` inside `useEffect`.

## Session 2 — Layout, Pages, URL Sync & Unit Tests

### What Was Done

- Built `Layout` (`NavLink` header + `<Outlet />`), `AboutPage`, and `NotFoundPage` (404).
- Implemented `CharactersPage` with URL-synced pagination (`?page=1` default), URL-synced search (`?page=1&search=...` resetting page to 1), and nested `<Outlet />` rendering `CharacterDetail` with `AbortController` cleanup.
- Added unit tests for the API client (`src/api/rickAndMorty.test.ts`) and integration tests for routing, pagination, search, master-detail, and 404 flows (`src/App.test.tsx`), reaching 87.36% statement coverage with zero linter warnings.

### Decisions

- **Stateless URL synchronization:** Used `key={search}` with `defaultValue` on the search input and `key={id}` on `CharacterDetailContent` so browser history navigation and route parameter changes reset local state cleanly without calling `setState` inside `useEffect`.
- **Modular test helpers:** Extracted each integration user flow into a standalone helper function in `src/App.test.tsx` to keep test blocks concise and compliant with Oxlint's `max-lines-per-function` rule.

### Concepts Learned

- Synchronizing React component state with URL search params (`useSearchParams`) and nested `<Outlet />` routes while avoiding cascading renders.

## Session 3 — Playwright E2E Tests

### What Was Done

- Added Playwright end-to-end specs in `e2e/catalog.spec.ts` covering URL pagination and reload persistence, URL-synced search with browser back navigation, opening and closing character details in the nested `<Outlet />`, `/about` navigation, and 404 fallback handling.
- Intercepted `**/api/character**` network requests via `page.route` for deterministic offline test execution.

### Decisions

- **Local browser channel:** Configured `channel: process.env.CI ? undefined : 'chrome'` in `playwright.config.ts` to run E2E tests against the locally installed Google Chrome while keeping standard Chromium in GitHub Actions CI.
