import type { Units } from '../types/weather';

export function formatTemperature(tempC: number, units: Units): string {
  if (units === 'imperial') {
    const tempF = (tempC * 9) / 5 + 32;
    return `${Math.round(tempF)} °F`;
  }
  return `${Math.round(tempC)} °C`;
}

const WMO_DESCRIPTIONS: Record<number, string> = {
  0: '☀️ Ясно',
  1: '🌤 Преимущественно ясно',
  2: '⛅ Переменная облачность',
  3: '☁️ Пасмурно',
  45: '🌫 Туман',
  48: '🌫 Изморозь',
  51: '🌦 Слабая морось',
  53: '🌦 Умеренная морось',
  55: '🌧 Сильная морось',
  61: '🌧 Слабый дождь',
  63: '🌧 Умеренный дождь',
  65: '🌧 Сильный дождь',
  71: '❄️ Слабый снег',
  73: '❄️ Умеренный снег',
  75: '❄️ Сильный снег',
  80: '🌦 Ливень',
  95: '⛈ Гроза',
};

export function describeWeatherCode(code: number): string {
  return WMO_DESCRIPTIONS[code] ?? `🌡 Погодный код: ${code}`;
}
