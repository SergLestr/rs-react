import type { SavedLocation } from '../types/weather';
import { describeWeatherCode, formatTemperature } from '../utils/weatherFormat';

export interface SavedLocationsProps {
  locations: readonly SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocations({ locations, onRefetch, onRemove }: SavedLocationsProps) {
  if (locations.length === 0) return null;

  return (
    <section className="saved-section">
      <h3>Сохранённые города</h3>
      <ul className="saved-list">
        {locations.map((item) => (
          <li key={item.id} className="saved-item">
            <div>
              <strong>{item.name}</strong>
              {'country' in item && item.country ? ` (${item.country})` : ''}
              {item.weather &&
                ` — ${formatTemperature(item.weather.tempC, item.units)}, ${describeWeatherCode(item.weather.code)}`}
              {item.status === 'loading' && <span className="muted"> (обновление...)</span>}
              {item.status === 'error' && item.error && (
                <span className="error"> — {item.error}</span>
              )}
            </div>
            <div className="actions">
              <button
                type="button"
                aria-label={`Обновить ${item.name}`}
                onClick={() => onRefetch(item.id)}
                disabled={item.status === 'loading'}
              >
                ↻
              </button>
              <button
                type="button"
                aria-label={`Удалить ${item.name}`}
                onClick={() => onRemove(item.id)}
              >
                ✕
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
