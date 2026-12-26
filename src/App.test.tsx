import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import type { Character, CharactersResponse } from './types/character';

const rick: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: 'https://rickandmortyapi.com',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
};

const morty: Character = {
  ...rick,
  id: 2,
  name: 'Morty Smith',
};

function jsonResponse(data: unknown, status = 200): Promise<Response> {
  return Promise.resolve(
    new Response(JSON.stringify(data), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
}

function mockApiFetch(input: RequestInfo | URL): Promise<Response> {
  const rawUrl = typeof input === 'string' ? input : input.toString();
  const url = new URL(rawUrl);

  if (url.pathname === '/api/character/1') {
    return jsonResponse(rick);
  }

  const page = url.searchParams.get('page') ?? '1';
  const name = url.searchParams.get('name');
  const results = name === 'rick' ? [rick] : page === '2' ? [morty] : [rick];
  const payload: CharactersResponse = {
    info: {
      count: 40,
      pages: 2,
      next: page === '1' ? '?page=2' : null,
      prev: page === '2' ? '?page=1' : null,
    },
    results,
  };
  return jsonResponse(payload);
}

async function testPaginationScenario() {
  render(<App />);

  expect(await screen.findByText(/Rick Sanchez/u)).toBeInTheDocument();
  expect(window.location.search).toBe('?page=1');

  fireEvent.click(screen.getByRole('button', { name: /Вперёд/u }));

  expect(await screen.findByText(/Morty Smith/u)).toBeInTheDocument();
  expect(window.location.search).toBe('?page=2');
}

async function testSearchScenario() {
  window.history.pushState({}, '', '/characters?page=2');
  render(<App />);

  expect(await screen.findByText(/Morty Smith/u)).toBeInTheDocument();

  const input = screen.getByPlaceholderText(/Имя персонажа/u);
  fireEvent.change(input, { target: { value: 'rick' } });
  fireEvent.click(screen.getByRole('button', { name: /Найти/u }));

  expect(await screen.findByText(/Rick Sanchez/u)).toBeInTheDocument();
  expect(window.location.search).toBe('?page=1&search=rick');
}

async function testDetailOutletScenario() {
  render(<App />);

  const cardLink = await screen.findByRole('link', { name: /Rick Sanchez/u });
  fireEvent.click(cardLink);

  expect(await screen.findByText(/Локация: Citadel of Ricks/u)).toBeInTheDocument();
  expect(window.location.pathname).toBe('/characters/1');

  fireEvent.click(screen.getByRole('link', { name: /Закрыть/u }));

  expect(screen.queryByText(/Локация: Citadel of Ricks/u)).not.toBeInTheDocument();
  expect(window.location.pathname).toBe('/characters');
  expect(window.location.search).toBe('?page=1');
}

async function testStaticAndNotFoundRoutes() {
  render(<App />);

  fireEvent.click(screen.getByRole('link', { name: /О проекте/u }));
  expect(await screen.findByRole('heading', { name: /О проекте/u })).toBeInTheDocument();

  window.history.pushState({}, '', '/unknown-route');
  fireEvent(window, new PopStateEvent('popstate'));

  expect(await screen.findByText(/404 — Страница не найдена/u)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('link', { name: /Вернуться в каталог/u }));
  expect(await screen.findByText(/Rick Sanchez/u)).toBeInTheDocument();
}

beforeEach(() => {
  window.history.pushState({}, '', '/');
  vi.spyOn(globalThis, 'fetch').mockImplementation(mockApiFetch);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App routing & catalog scenarios', () => {
  it('отображает список персонажей и переключает на 2-ю страницу', testPaginationScenario);
  it('выполняет поиск по имени и сбрасывает пагинацию на 1-ю страницу', testSearchScenario);
  it(
    'открывает карточку персонажа в Outlet и закрывает её с сохранением URL',
    testDetailOutletScenario,
  );
  it(
    'переходит на страницу «О проекте» и обрабатывает 404 с возвратом в каталог',
    testStaticAndNotFoundRoutes,
  );
});
