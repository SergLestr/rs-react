import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { useTheme } from './context/ThemeContext';
import { useShopStore } from './store/useShopStore';

function BrokenThemeConsumer() {
  useTheme();
  return null;
}

function testThemeToggle() {
  render(<App />);

  expect(document.documentElement.dataset.theme).toBe('light');
  const toggleBtn = screen.getByRole('button', { name: /Тёмная тема/u });

  fireEvent.click(toggleBtn);

  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(localStorage.getItem('mini-shop-theme')).toBe('dark');
  expect(screen.getByRole('button', { name: /Светлая тема/u })).toBeInTheDocument();
}

function testCatalogAndCartFlow() {
  render(<App />);

  const addButtons = screen.getAllByRole('button', { name: /В корзину/u });
  fireEvent.click(addButtons[0]);

  expect(screen.getByLabelText(/Сводка корзины/u)).toHaveTextContent(/Товаров: 1/u);
  expect(screen.getByLabelText(/Сводка корзины/u)).toHaveTextContent(/\$79\.99/u);

  fireEvent.click(screen.getByRole('button', { name: /Увеличить Рюкзак/u }));
  expect(screen.getByLabelText(/Сводка корзины/u)).toHaveTextContent(/Товаров: 2/u);

  fireEvent.click(screen.getByRole('link', { name: /Открыть корзину/u }));

  expect(screen.getByRole('heading', { name: /^Корзина$/u })).toBeInTheDocument();
  expect(screen.getByText(/Общая сумма: \$159\.98/u)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /Удалить/u }));
  expect(screen.getByRole('heading', { name: /Корзина пуста/u })).toBeInTheDocument();
}

function testThemeHookGuard() {
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => render(<BrokenThemeConsumer />)).toThrow(
    /useTheme должен использоваться внутри ThemeProvider/u,
  );
  consoleSpy.mockRestore();
}

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.history.pushState({}, '', '/');
  useShopStore.setState({ items: [] });
});

describe('Mini-shop UI, Store & ThemeContext', () => {
  it('переключает светлую и тёмную тему и сохраняет её в localStorage', testThemeToggle);
  it(
    'добавляет товар, меняет количество и сохраняет корзину при переходе в /cart',
    testCatalogAndCartFlow,
  );
  it('выбрасывает ошибку при вызове useTheme вне ThemeProvider', testThemeHookGuard);
});
