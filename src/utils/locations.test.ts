import { describe, expect, it } from 'vitest';
import {
  addSavedLocation,
  buildLocationId,
  markLocationError,
  markLocationLoading,
  markLocationSuccess,
  normalizeRestoredLocations,
  removeSavedLocation,
} from './locations';
import type { CityCoordinates, SavedLocation, WeatherSummary } from '../types/weather';

const berlin: CityCoordinates = {
  name: 'Берлин',
  country: 'Германия',
  latitude: 52.52,
  longitude: 13.41,
  timezone: 'Europe/Berlin',
};

const weather: WeatherSummary = { tempC: 15, code: 1, fetchedAt: 1700000000000 };

describe('locations helpers: add & remove', () => {
  it('adds a city without duplicates', () => {
    const first = addSavedLocation([], berlin, 'metric', weather);
    const duplicate = addSavedLocation(first, berlin, 'metric', weather);

    expect(first).toHaveLength(1);
    expect(first[0].id).toBe(buildLocationId(berlin));
    expect(duplicate).toHaveLength(1);
  });

  it('removes location by id', () => {
    const list = addSavedLocation([], berlin, 'metric', weather);
    const updated = removeSavedLocation(list, list[0].id);
    expect(updated).toEqual([]);
  });
});

describe('locations helpers: status transitions', () => {
  it('transitions loading -> success -> error and normalizes', () => {
    const initial: SavedLocation[] = addSavedLocation([], berlin, 'metric', weather);
    const id = initial[0].id;

    const loading = markLocationLoading(initial, id);
    expect(loading[0].status).toBe('loading');

    const normalized = normalizeRestoredLocations(loading);
    expect(normalized[0].status).toBe('idle');

    const success = markLocationSuccess(loading, id, { tempC: 20, code: 0, fetchedAt: 123 });
    expect(success[0]).toMatchObject({ status: 'success', weather: { tempC: 20 } });

    const errored = markLocationError(success, id, 'Network error');
    expect(errored[0]).toMatchObject({ status: 'error', error: 'Network error' });
  });
});
