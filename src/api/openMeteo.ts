import type {
  CityCoordinates,
  CurrentWeatherResponse,
  CurrentWeatherVariable,
  GeocodingResponse,
  WeatherSummary,
} from '../types/weather';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const DEFAULT_CURRENT_VARS: CurrentWeatherVariable[] = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'precipitation',
  'weather_code',
  'wind_speed_10m',
];

export function mapCurrentWeather(
  response: CurrentWeatherResponse,
  fetchedAt: number = Date.now(),
): WeatherSummary {
  return {
    tempC: response.current.temperature_2m,
    code: response.current.weather_code,
    fetchedAt,
  };
}

export async function getCityCoordinates(
  cityName: string,
  language = 'ru',
  signal?: AbortSignal,
): Promise<CityCoordinates | null> {
  const trimmedName = cityName.trim();
  if (!trimmedName) {
    return null;
  }

  const url = new URL(GEOCODING_URL);
  url.searchParams.set('name', trimmedName);
  url.searchParams.set('count', '1');
  url.searchParams.set('language', language);
  url.searchParams.set('format', 'json');

  const response = await fetch(url.toString(), { signal });

  if (!response.ok) {
    throw new Error(`Ошибка Geocoding API: ${response.status} ${response.statusText}`);
  }

  const data = (await response.json()) as GeocodingResponse;
  const firstMatch = data.results?.[0];

  if (!firstMatch) {
    return null;
  }

  return {
    name: firstMatch.name,
    country: firstMatch.country ?? '',
    latitude: firstMatch.latitude,
    longitude: firstMatch.longitude,
    timezone: firstMatch.timezone,
  };
}

export async function getCurrentWeatherByCoords(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<CurrentWeatherResponse> {
  const url = new URL(FORECAST_URL);
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set('current', DEFAULT_CURRENT_VARS.join(','));
  url.searchParams.set('timezone', 'auto');

  const response = await fetch(url.toString(), { signal });

  if (!response.ok) {
    throw new Error(`Ошибка Forecast API: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<CurrentWeatherResponse>;
}
