/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useState, useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { getCityCoordinates, getCurrentWeatherByCoords, mapCurrentWeather } from './api/openMeteo';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { SavedLocations } from './components/SavedLocations';
import { ErrorBoundary, BuggyTrigger } from './components/ErrorBoundary';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  addSavedLocation,
  buildLocationId,
  markLocationError,
  markLocationLoading,
  markLocationSuccess,
  normalizeRestoredLocations,
  removeSavedLocation,
} from './utils/locations';
import type { CityCoordinates, SavedLocation, Units, WeatherSummary } from './types/weather';
import './App.css';

interface SearchRequest {
  name: string;
  attempt: number;
}

function useCityForecast(initialCity: string) {
  const [request, setRequest] = useState<SearchRequest>({ name: initialCity, attempt: 0 });
  const [current, setCurrent] = useState<{ city: CityCoordinates; weather: WeatherSummary } | null>(
    null,
  );
  const [isSearching, setIsSearching] = useState(() => Boolean(initialCity.trim()));
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = request.name.trim();
    if (!trimmed) return;
    const ctrl = new AbortController();

    getCityCoordinates(trimmed, 'ru', ctrl.signal)
      .then(async (city) => {
        if (!city) throw new Error(`Город «${trimmed}» не найден`);
        const raw = await getCurrentWeatherByCoords(city.latitude, city.longitude, ctrl.signal);
        setCurrent({ city, weather: mapCurrentWeather(raw) });
      })
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === 'AbortError') return;
        setSearchError(e instanceof Error ? e.message : 'Ошибка запроса');
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setIsSearching(false);
      });

    return () => ctrl.abort();
  }, [request]);

  const submitSearch = (name: string) => {
    if (!name.trim()) return;
    setIsSearching(true);
    setSearchError(null);
    setRequest((prev) => ({ name, attempt: prev.attempt + 1 }));
  };

  return { current, isSearching, searchError, submitSearch };
}

function useSavedLocationsRefetch(
  saved: readonly SavedLocation[],
  setSaved: Dispatch<SetStateAction<SavedLocation[]>>,
) {
  const loadingItem = saved.find((item) => item.status === 'loading');

  useEffect(() => {
    if (!loadingItem) return;
    const ctrl = new AbortController();

    getCurrentWeatherByCoords(loadingItem.latitude, loadingItem.longitude, ctrl.signal)
      .then((raw) =>
        setSaved((prev) => markLocationSuccess(prev, loadingItem.id, mapCurrentWeather(raw))),
      )
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === 'AbortError') return;
        const msg = e instanceof Error ? e.message : 'Ошибка запроса';
        setSaved((prev) => markLocationError(prev, loadingItem.id, msg));
      });

    return () => ctrl.abort();
  }, [loadingItem, setSaved]);
}

export function App() {
  const [query, setQuery] = useState('Берлин');
  const [units, setUnits] = useLocalStorage<Units>('weather_units', 'metric');
  const [saved, setSaved] = useLocalStorage<SavedLocation[]>(
    'weather_saved',
    [],
    normalizeRestoredLocations,
  );
  const [crash, setCrash] = useState(false);

  const { current, isSearching, searchError, submitSearch } = useCityForecast('Берлин');
  useSavedLocationsRefetch(saved, setSaved);

  return (
    <main className="app">
      <h1>Погода</h1>
      <ErrorBoundary onReset={() => setCrash(false)}>
        <BuggyTrigger shouldThrow={crash} />
        <SearchBar
          query={query}
          units={units}
          isLoading={isSearching}
          onQueryChange={setQuery}
          onUnitsChange={setUnits}
          onSubmit={() => submitSearch(query)}
        />
        {searchError && <p className="error">{searchError}</p>}
        {current && (
          <WeatherCard
            city={current.city}
            weather={current.weather}
            units={units}
            isSaved={saved.some((s) => s.id === buildLocationId(current.city))}
            onSave={() =>
              setSaved((p) => addSavedLocation(p, current.city, units, current.weather))
            }
          />
        )}
        <SavedLocations
          locations={saved}
          onRefetch={(id) => setSaved((p) => markLocationLoading(p, id))}
          onRemove={(id) => setSaved((p) => removeSavedLocation(p, id))}
        />
        <button type="button" className="crash-btn" onClick={() => setCrash(true)}>
          Тест ErrorBoundary
        </button>
      </ErrorBoundary>
    </main>
  );
}
