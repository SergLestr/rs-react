# Decision log — Mini-shop (Task 3)

## Session 1 — Architecture Plan & State Management Decisions

### Plan

- Build a Mini-Shop SPA with a catalog page (`/`), a cart page (`/cart`) to verify cart persistence across navigation, a sticky cart summary flyout, and a top-level light/dark theme switcher.
- Separate static product data (`src/data/products.json`), domain types (`src/types/product.ts`), Zustand store (`src/store/useShopStore.ts`), Theme Context (`src/context/ThemeContext.tsx`), and UI components.

### Decisions

- **State library (`Zustand` vs `Redux Toolkit`):** Chose `Zustand` for its low-boilerplate hook API (no root `<Provider>` wrapper needed), built-in `persist` middleware for `localStorage`, and selector-based subscriptions (`useShopStore((s) => ...)`). It also pairs cleanly with `TanStack Query` in Task 4.
- **Data source & store shape:** Chose local `src/data/products.json` with URL-encoded inline SVG previews for deterministic offline rendering and tests, and an immutable `items: CartItem[]` array in the store wrapped with Zustand's `persist` middleware (`partialize` saving only cart items to `localStorage`).
- **Context vs Store rationale (Feature 6):** Placed the light/dark theme in React `Context` because theme changes infrequently and affects the entire app shell, whereas React Context lacks selective subscriptions (every consumer re-renders on any value change). Placed the shopping cart in `Zustand` because item quantities change frequently and selective selectors prevent unrelated product cards from re-rendering.
- **E2E strategy:** Chose direct inline Playwright tests in `e2e/` covering adding items, changing quantities, cart persistence across route navigation and reloads, and theme toggling.
- **AI-assistant usage:** Used an AI assistant to compare state-management patterns, generate initial test scaffolding, and troubleshoot Oxlint/GitHub Pages routing behavior; all code was manually reviewed, tested, and verified.

### Concepts Learned

- Architectural trade-offs between React Context (broad, low-frequency UI state without selector granularity) and external stores like Zustand (high-frequency state with fine-grained selector subscriptions).

## Session 2 — Store, Theme Context & Shop UI

### What Was Done

- Implemented `useShopStore` (`src/store/useShopStore.ts`) with immutable cart actions (`addItem`, `removeItem`, `updateQuantity`, `clearCart`), pure selectors (`selectTotalCount`, `selectTotalPrice`), and `persist` middleware saving only `items` to `localStorage`.
- Added `ThemeContext` (`src/context/ThemeContext.tsx`) syncing `light`/`dark` state to `document.documentElement.dataset.theme` and `localStorage`.
- Built `Layout` (navigation + theme switcher + persistent `CartFlyout` summary), `ProductCard` (granular per-product quantity selector), `CatalogPage`, and `CartPage` using `HashRouter` so page reloads (`F5`) on nested routes work reliably on GitHub Pages.

## Session 3 — Unit, Component & Playwright E2E Tests

### What Was Done

- Added unit tests for `useShopStore` (`src/store/useShopStore.test.ts`) verifying cart actions, pure selectors, zero-quantity removal, and `localStorage` persistence, plus component tests (`src/App.test.tsx`) reaching 96.29% statement coverage.
- Replaced the starter E2E spec with `e2e/shop.spec.ts` covering adding products, updating quantities, cart persistence across `/cart` navigation and page reloads, and light/dark theme toggling.

### Decisions

- **Browser configuration:** Set `channel: process.env.CI ? undefined : 'chrome'` in `playwright.config.ts` to use the locally installed Google Chrome during development while keeping standard Chromium in GitHub Actions CI.
