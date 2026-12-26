import type { Character, CharactersResponse } from '../types/character';

const BASE_URL = 'https://rickandmortyapi.com/api/character';

const EMPTY_CHARACTERS_RESPONSE: CharactersResponse = {
  info: {
    count: 0,
    pages: 0,
    next: null,
    prev: null,
  },
  results: [],
};

export async function fetchCharacters(
  page: number,
  search: string,
  /*status = '',*/
  signal?: AbortSignal,
): Promise<CharactersResponse> {
  const url = new URL(BASE_URL);
  url.searchParams.set('page', String(page));

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    url.searchParams.set('name', trimmedSearch);
  }

  /*
  if (status) {
    url.searchParams.set('status', status);
  }
  */

  const response = await fetch(url.toString(), { signal });

  if (response.status === 404) {
    return EMPTY_CHARACTERS_RESPONSE;
  }

  if (!response.ok) {
    throw new Error(`Ошибка загрузки списка персонажей: ${response.status}`);
  }

  return response.json() as Promise<CharactersResponse>;
}

export async function fetchCharacterById(id: string, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${BASE_URL}/${encodeURIComponent(id)}`, {
    signal,
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Персонаж не найден');
    }
    throw new Error(`Ошибка загрузки персонажа: ${response.status}`);
  }

  return response.json() as Promise<Character>;
}
