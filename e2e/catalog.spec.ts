import { expect, test, type Page, type Route } from '@playwright/test';

const rickCharacter = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: 'https://rickandmortyapi.com',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
};

const mortyCharacter = {
  ...rickCharacter,
  id: 2,
  name: 'Morty Smith',
};

function handleCharacterRoute(route: Route) {
  const url = new URL(route.request().url());

  if (url.pathname === '/api/character/1') {
    return route.fulfill({ json: rickCharacter });
  }

  const pageParam = url.searchParams.get('page') ?? '1';
  const nameParam = url.searchParams.get('name');

  if (nameParam === 'abracadabra') {
    return route.fulfill({ status: 404, json: { error: 'There is nothing here' } });
  }

  const results =
    nameParam === 'rick' ? [rickCharacter] : pageParam === '2' ? [mortyCharacter] : [rickCharacter];

  return route.fulfill({
    json: {
      info: {
        count: 40,
        pages: 2,
        next: pageParam === '1' ? 'https://rickandmortyapi.com' : null,
        prev: pageParam === '2' ? 'https://rickandmortyapi.com' : null,
      },
      results,
    },
  });
}

async function setupApiMocks(page: Page) {
  await page.route('**/api/character**', handleCharacterRoute);
}

test.beforeEach(async ({ page }) => {
  await setupApiMocks(page);
});

test('загружает каталог, переключает страницы и сохраняет состояние после перезагрузки', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/characters\?page=1/u);
  await expect(page.getByText(/Rick Sanchez/u)).toBeVisible();

  await page.getByRole('button', { name: /Вперёд/u }).click();

  await expect(page).toHaveURL(/\/characters\?page=2/u);
  await expect(page.getByText(/Morty Smith/u)).toBeVisible();

  await page.reload();
  await expect(page.getByText(/Morty Smith/u)).toBeVisible();
});

test('выполняет поиск, обрабатывает пустой результат и сбрасывает инпут по кнопке Назад', async ({
  page,
}) => {
  await page.goto('/characters?page=2');

  const searchInput = page.getByPlaceholder(/Имя персонажа/u);
  await searchInput.fill('rick');
  await page.getByRole('button', { name: /Найти/u }).click();

  await expect(page).toHaveURL(/\/characters\?page=1&search=rick/u);
  await expect(page.getByText(/Rick Sanchez/u)).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/characters\?page=2/u);
  await expect(searchInput).toHaveValue('');
});

test('открывает панель деталей в Outlet и закрывает её с сохранением фильтров', async ({
  page,
}) => {
  await page.goto('/characters?page=1&search=rick');

  await page.getByRole('link', { name: /Rick Sanchez/u }).click();

  await expect(page).toHaveURL(/\/characters\/1\?page=1&search=rick/u);
  await expect(page.getByText(/Локация: Citadel of Ricks/u)).toBeVisible();

  await page.getByRole('link', { name: /Закрыть/u }).click();

  await expect(page).toHaveURL(/\/characters\?page=1&search=rick/u);
  await expect(page.getByText(/Локация: Citadel of Ricks/u)).toBeHidden();
});

test('переходит на страницу О проекте и корректно обрабатывает 404', async ({ page }) => {
  await page.goto('/characters?page=1');

  await page.getByRole('link', { name: /О проекте/u }).click();
  await expect(page).toHaveURL(/\/about/u);
  await expect(page.getByRole('heading', { name: /О проекте/u })).toBeVisible();

  await page.goto('/non-existent-page');
  await expect(page.getByText(/404 — Страница не найдена/u)).toBeVisible();

  await page.getByRole('link', { name: /Вернуться в каталог/u }).click();
  await expect(page).toHaveURL(/\/characters\?page=1/u);
});
