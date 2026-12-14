import type { CityCoordinates, Units, WeatherSummary } from '../types/weather';
import { describeWeatherCode, formatTemperature } from '../utils/weatherFormat';

export interface WeatherCardProps {
  city: CityCoordinates;
  weather: WeatherSummary;
  units: Units;
  isSaved: boolean;
  onSave: () => void;
}

export function WeatherCard({ city, weather, units, isSaved, onSave }: WeatherCardProps) {
  return (
    <article className="card">
      <div className="card-header">
        <h2>
          {city.name}, {city.country}
        </h2>
        <span className="temp">{formatTemperature(weather.tempC, units)}</span>
      </div>
      <p>{describeWeatherCode(weather.code)}</p>
      <div className="card-footer">
        <small>Обновлено: {new Date(weather.fetchedAt).toLocaleTimeString()}</small>
        <button type="button" onClick={onSave} disabled={isSaved}>
          {isSaved ? 'Сохранено' : 'Сохранить город'}
        </button>
      </div>
    </article>
  );
}
