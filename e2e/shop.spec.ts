import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('добавляет товары в корзину и изменяет их количество на витрине', async ({ page }) => {
  await expect(page.getByRole('heading', { name: /Каталог товаров/u })).toBeVisible();

  const flyout = page.getByLabel(/Сводка корзины/u);
  await expect(flyout).toContainText(/Товаров: 0/u);

  const addButtons = page.getByRole('button', { name: /В корзину/u });
  await addButtons.first().click();

  await expect(flyout).toContainText(/Товаров: 1/u);
  await expect(flyout).toContainText(/\$79\.99/u);

  await page.getByRole('button', { name: /Увеличить Рюкзак городского разработчика/u }).click();
  await expect(flyout).toContainText(/Товаров: 2/u);
  await expect(flyout).toContainText(/\$159\.98/u);
});

test('сохраняет корзину при навигации в /cart и после перезагрузки страницы', async ({ page }) => {
  await page
    .getByRole('button', { name: /В корзину/u })
    .first()
    .click();
  await page.getByRole('link', { name: /Открыть корзину/u }).click();

  await expect(page).toHaveURL(/\/cart/u);
  await expect(page.getByRole('heading', { name: /^Корзина$/u })).toBeVisible();
  await expect(page.getByText(/Рюкзак городского разработчика/u)).toBeVisible();

  // Жёсткая перезагрузка страницы (F5) — проверяем persist в localStorage
  await page.reload();
  await expect(page.getByText(/Рюкзак городского разработчика/u)).toBeVisible();
  await expect(page.getByText(/Общая сумма: \$79\.99/u)).toBeVisible();

  await page.getByRole('button', { name: /Очистить корзину/u }).click();
  await expect(page.getByRole('heading', { name: /Корзина пуста/u })).toBeVisible();
});

test('переключает светлую и тёмную тему через Context и сохраняет её после reload', async ({
  page,
}) => {
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: /Тёмная тема/u }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: /Светлая тема/u })).toBeVisible();
});
