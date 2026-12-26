import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="page-card">
      <h1>404 — Страница не найдена</h1>
      <p>Запрошенный адрес не существует или был удалён.</p>
      <Link to="/characters?page=1">Вернуться в каталог</Link>
    </section>
  );
}
