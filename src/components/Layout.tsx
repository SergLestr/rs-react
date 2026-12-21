import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <nav className="app-nav">
          <NavLink to="/characters?page=1">Каталог</NavLink>
          <NavLink to="/about">О проекте</NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
