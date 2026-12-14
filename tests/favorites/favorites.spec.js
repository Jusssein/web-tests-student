import { test, expect } from '../../fixtures/ads.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

async function addFromCatalog(main, ad) {
  await main.search(ad.title);
  await expect(main.cardTitle(ad.id), `Карточка в каталоге, ID ${ad.id}`).toHaveText(ad.title);
  await expect(main.heart(ad.id)).toHaveAttribute('aria-pressed', 'false');
  await main.toggleFavorite(ad.id);
  await expect(main.heart(ad.id), `Сердечко в каталоге, ID ${ad.id}`).toHaveAttribute('aria-pressed', 'true');
}

async function expectFavorite(favorites, ad) {
  await expect(favorites.cardTitle(ad.id), `Избранное, ID ${ad.id}`).toHaveText(ad.title);
  await expect(favorites.card(ad.id)).toBeVisible();
  await expect(favorites.heart(ad.id), `Сердечко в избранном, ID ${ad.id}`).toHaveAttribute('aria-pressed', 'true');
}

async function expectEmpty(favorites) {
  await expect(favorites.empty).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
}

test('при первом посещении избранное гостя пусто', async ({ page }) => {
  const favorites = new FavoritesPage(page);
  await favorites.open();
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.heading).toHaveText('Избранное');
  await expectEmpty(favorites);
});

test('сердечко в каталоге добавляет в избранное карточку с тем же ID и названием', async ({ page, ad }) => {
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await main.open();
  await addFromCatalog(main, ad);
  await main.openFavorites();

  await expect(favorites.guestNotice).toBeVisible();
  await expect(favorites.cards).toHaveCount(1);
  await expectFavorite(favorites, ad);
});

test('после обновления страницы карточка и выбранное сердечко сохраняются', async ({ page, ad }) => {
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await main.open();
  await addFromCatalog(main, ad);
  await main.openFavorites();
  await expectFavorite(favorites, ad);

  await favorites.reload();
  await expectFavorite(favorites, ad);
});

test('удаление из избранного снимает сердечко в каталоге', async ({ page, ad }) => {
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await main.open();
  await addFromCatalog(main, ad);
  await main.openFavorites();
  await expectFavorite(favorites, ad);

  await favorites.toggleFavorite(ad.id);
  await expectEmpty(favorites);
  await main.open();
  await main.search(ad.title);
  await expect(main.cardTitle(ad.id)).toHaveText(ad.title);
  await expect(main.heart(ad.id)).toHaveAttribute('aria-pressed', 'false');
});

test('поиск без совпадений скрывает обе карточки, очистка возвращает их с сердечками', async ({ page, twoAds }) => {
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await main.open();
  for (const ad of twoAds) await addFromCatalog(main, ad);
  await main.openFavorites();
  await expect(favorites.cards).toHaveCount(2);
  for (const ad of twoAds) await expectFavorite(favorites, ad);

  await favorites.search('телескоп');
  await expectEmpty(favorites);

  await favorites.clearSearch();
  await expect(favorites.cards).toHaveCount(2);
  for (const ad of twoAds) await expectFavorite(favorites, ad);
});
