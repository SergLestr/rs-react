# Decision log — Mini-shop (Task 3)

## Session 1 — Architecture Plan & State Management Decisions

### Plan

- Build a Mini-Shop SPA with a catalog page (`/`), an order/about page (`/checkout` or `/about`) to verify cart persistence across navigation, a sticky cart summary flyout, and a top-level light/dark theme switcher.
- Separate static product data (`src/data/products.json`), domain types (`src/types/shop.ts`), Zustand store (`src/store/useShopStore.ts`), Theme Context (`src/context/ThemeContext.tsx`), and UI components.

### Decisions

- **State library (`Zustand` vs `Redux Toolkit`):** Chose `Zustand` based on prior positive hands-on experience and its low-boilerplate hook API with selective subscriptions (`useShopStore((s) => ...)`). It also pairs cleanly with `TanStack Query` in Task 4.
- **Data source & store shape:** Chose local `products.json` for deterministic offline rendering and tests, and a normalized map `items: Record<number, CartItem>` in the store for $O(1)$ quantity updates, wrapped with Zustand's `persist` middleware (`partialize` saving only cart items to `localStorage`).
- **Context vs Store rationale (Feature 6):** Placed the light/dark theme in React `Context` because theme changes infrequently and affects the entire app shell, whereas React Context lacks selective subscriptions (every consumer re-renders on any value change). Placed the shopping cart in `Zustand` because item quantities change frequently and selective selectors prevent unrelated product cards from re-rendering.
- **E2E strategy:** Chose direct inline Playwright tests in `e2e/` covering adding items, changing quantities, cart persistence across route navigation, and theme toggling.

### Concepts Learned

- Architectural trade-offs between React Context (broad, low-frequency UI state without selector granularity) and external stores like Zustand (high-frequency state with fine-grained selector subscriptions).
