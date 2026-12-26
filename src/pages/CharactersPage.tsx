import { useEffect, useState, type FormEvent } from 'react';
import { NavLink, Outlet, useSearchParams } from 'react-router';
import { fetchCharacters } from '../api/rickAndMorty';
import type { CharactersResponse, PaginationInfo } from '../types/character';

function parsePage(raw: string | null): number {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : 1;
}

function useCharactersCatalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = searchParams.get('page');
  const page = parsePage(rawPage);
  const search = searchParams.get('search') ?? '';
  const [data, setData] = useState<CharactersResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  /*const status = searchParams.get('status') ?? '';*/

  useEffect(() => {
    if (rawPage !== String(page)) {
      const next = new URLSearchParams(searchParams);
      next.set('page', String(page));
      setSearchParams(next, { replace: true });
    }
  }, [rawPage, page, searchParams, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();
    //setIsLoading(true);
    fetchCharacters(page, search, /*status = '',*/ controller.signal)
      .then((res) => {
        setData(res);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Ошибка загрузки');
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [page, search /*status*/]);

  const updateParams = (nextPage: number, nextSearch: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    if (nextSearch.trim()) next.set('search', nextSearch.trim());
    else next.delete('search');

    if (next.toString() === searchParams.toString()) return;

    setIsLoading(true);
    setSearchParams(next);
  };

  /*bug dooble search click

  const updateParams = (nextPage: number, nextSearch: string) => {
  const trimmedSearch = nextSearch.trim();
  if (nextPage === page && trimmedSearch === search) {
    return;
  }

  const next = new URLSearchParams(searchParams);
  next.set('page', String(nextPage));
  if (trimmedSearch) next.set('search', trimmedSearch);
  else next.delete('search');
  setIsLoading(true);
  setSearchParams(next);
};

  */

  return { queryStr: searchParams.toString(), page, search, data, isLoading, error, updateParams };
}

interface PaginationProps {
  page: number;
  info: PaginationInfo;
  onPageChange: (nextPage: number) => void;
}

function Pagination({ page, info, onPageChange }: PaginationProps) {
  return (
    <div className="pagination">
      <button type="button" disabled={!info.prev} onClick={() => onPageChange(page - 1)}>
        Назад
      </button>
      <span>
        Страница {page} из {info.pages}
      </span>
      <button type="button" disabled={!info.next} onClick={() => onPageChange(page + 1)}>
        Вперёд
      </button>
    </div>
  );
}

export function CharactersPage() {
  const { queryStr, page, search, data, isLoading, error, updateParams } = useCharactersCatalog();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    updateParams(1, String(formData.get('search') ?? ''));
  };

  const showResults = !isLoading && !error && Boolean(data && data.results.length > 0);

  return (
    <div className="catalog-layout">
      <section className="catalog-list">
        <form onSubmit={handleSubmit} className="search-form">
          <input key={search} name="search" defaultValue={search} placeholder="Имя персонажа..." />
          {/*
          <select
            value={status}
            onChange={(e) => updateParams(1, search, e.target.value)}
            aria-label="Статус персонажа">
            <option value="">Все статусы</option>
            <option value="alive">Alive</option>
            <option value="dead">Dead</option>
            <option value="unknown">Unknown</option>
          </select>
          */}
          <button type="submit">Найти</button>
        </form>
        {isLoading && <p>Загрузка списка...</p>}
        {error && <p className="error">{error}</p>}
        {!isLoading && !error && data?.results.length === 0 && <p>Ничего не найдено</p>}
        <div className="cards-grid">
          {data?.results.map((char) => (
            <NavLink key={char.id} to={`/characters/${char.id}?${queryStr}`} className="card">
              <img src={char.image} alt={char.name} />
              <span>{char.name}</span>
            </NavLink>
          ))}
        </div>
        {showResults && data && (
          <>
            <Pagination
              page={page}
              info={data.info}
              onPageChange={(next) => updateParams(next, search)}
            />
            {/* <Pagination page={page} info={data.info} onPageChange={(next) => updateParams(next, search, status)} /> */}
          </>
        )}
      </section>
      <Outlet />
    </div>
  );
}
