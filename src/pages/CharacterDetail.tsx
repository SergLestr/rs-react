import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { fetchCharacterById } from '../api/rickAndMorty';
import type { Character } from '../types/character';

function CharacterDetailContent({ id }: { id: string }) {
  const [searchParams] = useSearchParams();
  const [character, setCharacter] = useState<Character | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* const navigate = useNavigate(); */

  useEffect(() => {
    const controller = new AbortController();
    fetchCharacterById(id, controller.signal)
      .then((data) => setCharacter(data))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Ошибка загрузки');
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  const closeUrl = `/characters?${searchParams.toString()}`;

  /*
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        navigate(closeUrl);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, closeUrl]);
  */

  if (isLoading) return <aside className="detail-panel">Загрузка карточки...</aside>;
  if (error || !character) {
    return (
      <aside className="detail-panel">
        <p>{error ?? 'Персонаж не найден'}</p>
        <Link to={closeUrl}>Закрыть</Link>
      </aside>
    );
  }

  return (
    <aside className="detail-panel">
      <Link to={closeUrl} className="close-btn">
        Закрыть
      </Link>
      <img src={character.image} alt={character.name} />
      <h2>{character.name}</h2>
      <p>
        Статус: {character.status} ({character.species})
      </p>
      <p>Пол: {character.gender}</p>
      <p>Локация: {character.location.name}</p>
    </aside>
  );
}

export function CharacterDetail() {
  const { id } = useParams<{ id: string }>();
  if (!id) return null;
  return <CharacterDetailContent key={id} id={id} />;
}
