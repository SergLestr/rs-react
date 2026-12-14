# Decision log — Weather Dashboard (Task 1)

## Session 1 — Architecture Plan & State Management Decision

### Plan

- Decompose the UI into functional components: `SearchBar` (controlled city input + metric/imperial selector), `WeatherCard` (current weather + save action), `SavedLocations` (saved cities list with individual refetch/remove), and `ErrorBoundary` (class component with a test error trigger).
- Extract persistence into a reusable `useLocalStorage` custom hook and network calls (Open-Meteo geocoding + weather) into an API service module.

### Decisions

- **State management (`useState` vs `useReducer`):** Chose `useState` for the saved locations collection. Since the app scope is small and initial component complexity is low, introducing `useReducer` with action types and a dispatcher would be over-engineering at this stage. To keep state transitions clean and unit-testable (Feature 4 & 8), pure helper functions will be used for list updates.

### Concepts Learned

- How a reducer function `(state, action) => newState` works as a pure, side-effect-free state transition mechanism and when `useReducer` becomes preferable over `useState` (`docs/hooks.md`).

- **Custom Hooks vs Inline `useEffect`:** Kept data-fetching `useEffect` inline inside the component (delegating raw HTTP requests and response mapping to a separate API module) rather than creating a custom `useWeather` hook, since the search flow is localized and straightforward. Extracted `useLocalStorage` into a dedicated custom hook as required for reusable persistence across reloads (`docs/hooks.md`).

- **Test Strategy (User-Visible Behavior vs Implementation Details):** Component tests with React Testing Library will simulate real user flows (typing a city name, switching metric/imperial units, submitting the search, saving/removing/refetching locations, and triggering the Error Boundary) and assert visible DOM outcomes (loading states, rendered weather data, error messages) rather than internal state or component methods. Pure state-update helpers, API mappers, and the `useLocalStorage` hook (via `renderHook`) will be unit-tested directly by input/output with mocked network calls (`docs/testing.md`).

## Session 2 — UI Components, Data Fetching Effects & Error Boundary

### What Was Done

- Built `SearchBar` (controlled city input + `metric`/`imperial` units selector), `WeatherCard` (current weather display with Celsius-to-Fahrenheit conversion and save action), and `SavedLocations` (saved cities list with per-item `units`, individual refetch, and removal).
- Implemented `ErrorBoundary` (class component with `getDerivedStateFromError`, `componentDidCatch`, reset callback, and `BuggyTrigger` test button).
- Connected Open-Meteo geocoding and forecast requests in `App.tsx` via `useEffect` with `AbortController` cleanup, keeping state updates event-driven to satisfy React 19 compiler rules (`set-state-in-effect`).

### Decisions

- **Unit storage and display:** Fetched and stored temperatures consistently in Celsius (`tempC`) and converted to Fahrenheit on the client when `units === 'imperial'`, preserving per-location units without extra network calls.
- **Effect isolation:** Extracted `useCityForecast` and `useSavedLocationsRefetch` helpers in `App.tsx` so network lifecycle effects remain clean, abortable on unmount/re-search, and within linter complexity limits.

### Concepts Learned

- React 19 `set-state-in-effect` rule: triggering loading/error resets synchronously inside submit/click event handlers rather than at the top of `useEffect` to avoid cascading renders.
- Implementing class-based `ErrorBoundary` recovery by pairing `handleReset` with parent state reset (`onReset`).

## Session 3 — Unit & Integration Tests

### What Was Done

- Added unit tests for pure location list helpers (`src/utils/locations.test.ts`) covering duplicate prevention, item removal, status transitions (`loading` → `success` / `error`), and state normalization.
- Added unit tests for the `useLocalStorage` custom hook (`src/hooks/useLocalStorage.test.ts`) using `renderHook`, verifying initial reads, persistence updates, corrupted JSON fallback, and migration handling.
- Replaced the starter smoke test in `src/App.test.tsx` with user-behavior integration tests covering initial weather loading, city search, unit switching (`°C`/`°F`), error handling, saved locations lifecycle (save/refetch/remove), and `ErrorBoundary` fallback/recovery.
- Reached 91.01% statement coverage (exceeding the 80% threshold) with zero linter warnings or errors.

### Decisions

- **Test mocking and lint compliance:** Mocked `globalThis.fetch` via `vi.spyOn` returning `Promise.resolve(new Response(...))` to keep tests deterministic without real network calls, and added Unicode flags (`u`) to regular expressions to satisfy strict Oxlint rules (`require-unicode-regexp`, `require-await`).

### Concepts Learned

- Testing custom hooks in isolation with `renderHook` and `act`, and structuring React Testing Library queries around accessible roles and labels (`getByRole`, `getByLabelText`, `findByText`) rather than implementation details.
