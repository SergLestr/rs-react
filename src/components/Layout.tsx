import { Link, NavLink, Outlet } from 'react-router';
import { useTheme } from '../context/ThemeContext';
import { selectTotalCount, selectTotalPrice, useShopStore } from '../store/useShopStore';

function CartFlyout() {
  const totalCount = useShopStore(selectTotalCount);
  const totalPrice = useShopStore(selectTotalPrice);

  return (
    <aside className="cart-flyout" aria-label="Сводка корзины">
      <span>Товаров: {totalCount}</span>
      <strong>Итого: ${totalPrice.toFixed(2)}</strong>
      <Link to="/cart" className="flyout-link">
        Открыть корзину
      </Link>
    </aside>
  );
}

export function Layout() {
  const { theme, toggleTheme } = useTheme();
  const totalCount = useShopStore(selectTotalCount);

  return (
    <div className="app-shell">
      <header className="app-header">
        <nav className="app-nav">
          <NavLink to="/" end>
            Каталог
          </NavLink>
          <NavLink to="/cart">Корзина ({totalCount})</NavLink>
        </nav>
        <button type="button" onClick={toggleTheme} className="theme-btn">
          {theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
        </button>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <CartFlyout />
    </div>
  );
}
