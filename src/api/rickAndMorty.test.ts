import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacterById, fetchCharacters } from './rickAndMorty';
import type { Character, CharactersResponse } from '../types/character';

const mockCharacter: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: 'https://rickandmortyapi.com',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
};

const mockListResponse: CharactersResponse = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [mockCharacter],
};

function createJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchCharacters', () => {
  it('возвращает список персонажей при успешном ответе', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(createJsonResponse(mockListResponse));

    const result = await fetchCharacters(2, '');

    expect(fetchSpy).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character?page=2', {
      signal: undefined,
    });
    expect(result).toEqual(mockListResponse);
  });

  it('добавляет параметр name при непустом поиске', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(createJsonResponse(mockListResponse));

    await fetchCharacters(1, '  Rick  ');

    expect(fetchSpy).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=1&name=Rick',
      { signal: undefined },
    );
  });

  it('возвращает пустой список при статусе 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      createJsonResponse({ error: 'There is nothing here' }, 404),
    );

    const result = await fetchCharacters(1, 'abracadabra');

    expect(result).toEqual({
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    });
  });

  it('выбрасывает ошибку при сетевом сбое 500', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      createJsonResponse({ error: 'Server error' }, 500),
    );

    await expect(fetchCharacters(1, '')).rejects.toThrow(/Ошибка загрузки списка персонажей: 500/u);
  });
});

describe('fetchCharacterById', () => {
  it('возвращает данные персонажа и пробрасывает AbortSignal', async () => {
    const controller = new AbortController();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(createJsonResponse(mockCharacter));

    const result = await fetchCharacterById('1', controller.signal);

    expect(fetchSpy).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/1', {
      signal: controller.signal,
    });
    expect(result).toEqual(mockCharacter);
  });

  it('выбрасывает понятную ошибку при статусе 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      createJsonResponse({ error: 'Character not found' }, 404),
    );

    await expect(fetchCharacterById('99999')).rejects.toThrow(/Персонаж не найден/u);
  });

  it('выбрасывает ошибку при статусе 500', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      createJsonResponse({ error: 'Server error' }, 500),
    );

    await expect(fetchCharacterById('1')).rejects.toThrow(/Ошибка загрузки персонажа: 500/u);
  });
});
