import type { CityCoordinates, SavedLocation, Units, WeatherSummary } from '../types/weather';

export function buildLocationId(coords: Pick<CityCoordinates, 'latitude' | 'longitude'>): string {
  return `${coords.latitude.toFixed(4)}_${coords.longitude.toFixed(4)}`;
}

function isSameLocation(
  location: SavedLocation,
  city: CityCoordinates,
  candidateId: string,
): boolean {
  if (location.id === candidateId) {
    return true;
  }

  return (
    Math.abs(location.latitude - city.latitude) < 1e-4 &&
    Math.abs(location.longitude - city.longitude) < 1e-4
  );
}

export function addSavedLocation(
  locations: readonly SavedLocation[],
  city: CityCoordinates,
  units: Units,
  weather?: WeatherSummary,
  customId?: string,
): SavedLocation[] {
  const id = customId ?? buildLocationId(city);
  const alreadyExists = locations.some((item) => isSameLocation(item, city, id));

  if (alreadyExists) {
    return [...locations];
  }

  const newEntry: SavedLocation = {
    id,
    name: city.name,
    latitude: city.latitude,
    longitude: city.longitude,
    units,
    weather,
    status: weather ? 'success' : 'idle',
  };

  return [...locations, newEntry];
}

export function removeSavedLocation(
  locations: readonly SavedLocation[],
  id: string,
): SavedLocation[] {
  return locations.filter((item) => item.id !== id);
}

export function markLocationLoading(
  locations: readonly SavedLocation[],
  id: string,
): SavedLocation[] {
  return locations.map((item) =>
    item.id === id
      ? {
          ...item,
          status: 'loading',
          error: undefined,
        }
      : item,
  );
}

export function markLocationSuccess(
  locations: readonly SavedLocation[],
  id: string,
  weather: WeatherSummary,
): SavedLocation[] {
  return locations.map((item) =>
    item.id === id
      ? {
          ...item,
          status: 'success',
          weather,
          error: undefined,
        }
      : item,
  );
}

export function markLocationError(
  locations: readonly SavedLocation[],
  id: string,
  error: string,
): SavedLocation[] {
  return locations.map((item) =>
    item.id === id
      ? {
          ...item,
          status: 'error',
          error,
        }
      : item,
  );
}

export function normalizeRestoredLocations(locations: readonly SavedLocation[]): SavedLocation[] {
  return locations.map((item) =>
    item.status === 'loading'
      ? {
          ...item,
          status: 'idle',
        }
      : item,
  );
}
