import type { FormEvent } from 'react';
import type { Units } from '../types/weather';

export interface SearchBarProps {
  query: string;
  units: Units;
  isLoading: boolean;
  onQueryChange: (value: string) => void;
  onUnitsChange: (units: Units) => void;
  onSubmit: () => void;
}

export function SearchBar({
  query,
  units,
  isLoading,
  onQueryChange,
  onUnitsChange,
  onSubmit,
}: SearchBarProps) {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim() || isLoading) {
      return;
    }
    onSubmit();
  };
  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Поиск погоды по городу"
      style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}
    >
      <input
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Введите название города..."
        aria-label="Название города"
        disabled={isLoading}
        style={{ padding: '8px 12px', flex: '1 1 220px' }}
      />
      <select
        value={units}
        onChange={(e) => onUnitsChange(e.target.value === 'imperial' ? 'imperial' : 'metric')}
        aria-label="Единицы измерения"
        disabled={isLoading}
        style={{ padding: '8px 10px' }}
      >
        <option value="metric">°C (Metric)</option>
        <option value="imperial">°F (Imperial)</option>
      </select>
      <button
        type="submit"
        disabled={isLoading || !query.trim()}
        style={{ padding: '8px 16px', cursor: isLoading ? 'not-allowed' : 'pointer' }}
      >
        {isLoading ? 'Searching...' : 'Search'}
      </button>
    </form>
  );
}
