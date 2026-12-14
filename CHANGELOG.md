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
