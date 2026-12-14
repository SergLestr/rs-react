import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

function mockWeatherFetch(temp = 12, cityName = 'Берлин') {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = String(input);
    if (url.includes('geocoding-api')) {
      if (url.includes('Unknown')) {
        return Promise.resolve(new Response(JSON.stringify({ results: [] }), { status: 200 }));
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            results: [
              {
                name: cityName,
                country: 'Германия',
                latitude: 52.52,
                longitude: 13.41,
                timezone: 'Europe/Berlin',
              },
            ],
          }),
          { status: 200 },
        ),
      );
    }
    return Promise.resolve(
      new Response(JSON.stringify({ current: { temperature_2m: temp, weather_code: 0 } }), {
        status: 200,
      }),
    );
  });
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App search and units', () => {
  it('loads initial city, switches units to °F, and handles not found error', async () => {
    mockWeatherFetch(10, 'Берлин');
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText(/10 °C/u)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/единицы измерения/iu), 'imperial');
    expect(screen.getByText(/50 °F/u)).toBeInTheDocument();

    const input = screen.getByLabelText(/название города/iu);
    await user.clear(input);
    await user.type(input, 'Unknown');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText(/не найден/iu)).toBeInTheDocument();
  });
});

describe('App saved locations & ErrorBoundary', () => {
  it('saves, refetches, and removes a city', async () => {
    const fetchSpy = mockWeatherFetch(15, 'Берлин');
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: /сохранить город/iu }));
    expect(screen.getByRole('heading', { name: /сохранённые города/iu })).toBeInTheDocument();

    fetchSpy.mockResolvedValueOnce(
      new Response(JSON.stringify({ current: { temperature_2m: 22, weather_code: 1 } }), {
        status: 200,
      }),
    );
    await user.click(screen.getByRole('button', { name: /обновить берлин/iu }));
    await waitFor(() => expect(screen.getByText(/22 °C/u)).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /удалить берлин/iu }));
    expect(screen.queryByRole('heading', { name: /сохранённые города/iu })).not.toBeInTheDocument();
  });

  it('catches render errors in ErrorBoundary and recovers on reset', async () => {
    mockWeatherFetch();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: /тест errorboundary/iu }));
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /сбросить/iu }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
