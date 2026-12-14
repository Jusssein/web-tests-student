import { test, expect } from '../../fixtures/ads.fixture.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';

test('публикация объявления, проверка в профиле, поиске и карточке', async ({ authedPage, ads, adData }) => {
  const form = new CreateAdPage(authedPage);
  const main = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const details = new AdvertisementPage(authedPage);

  await form.open();
  await form.fill(adData);
  await form.submit();
  await expect(profile.myAdsHeading).toBeVisible();
  expect(ads.submissionCount, 'Ожидался один POST создания объявления').toBe(1);
  const id = await ads.publishedId();

  await main.openProfile();
  await expect(profile.heading).toBeVisible();
  await profile.openMyAds();
  await expect(profile.adTitle(adData.title), `Мои объявления: ${adData.title}`).toBeVisible();

  await main.open();
  await main.search(adData.title);
  await expect(main.cardTitle(id), `Результат поиска для ID ${id}`).toHaveText(adData.title);
  await main.openAdvertisement(id);
  await expect(details.title).toHaveText(adData.title);
  await expect(details.description).toHaveText(adData.description);
  await expect(details.price).toHaveText(`${adData.price.toLocaleString('ru-RU')} ₽`);
  await expect(details.quantity).toHaveText(`В наличии ${adData.quantity} шт.`);
  await expect(details.photo).toHaveAttribute('alt', `${adData.title} - фото 1`);
  await expect(details.photo).toBeVisible();
  await expect.poll(() => details.photo.evaluate(img => img.naturalWidth), {
    message: 'Фотография объявления должна загрузиться и иметь ненулевую ширину',
  }).toBeGreaterThan(0);
});

test('пустая форма остаётся открытой с тремя ошибками', async ({ authedPage, ads }) => {
  const form = new CreateAdPage(authedPage);
  await form.open();
  await form.submit();

  await expect(form.form).toBeVisible();
  await expect(form.titleError).toHaveText('Введите название объявления');
  await expect(form.descriptionError).toHaveText('Добавьте описание');
  await expect(form.photoError).toHaveText('Загрузите хотя бы одну фотографию');
  await expect(form.titleError).toBeVisible();
  await expect(form.descriptionError).toBeVisible();
  await expect(form.photoError).toBeVisible();
  expect(ads.submissionCount, 'Пустая форма не должна отправлять POST').toBe(0);
});

async function expectFormPreserved(form, ad, ads) {
  await expect(form.form).toBeVisible();
  await expect(form.title).toHaveValue(ad.title);
  await expect(form.description).toHaveValue(ad.description);
  await expect(form.price).toHaveValue(String(ad.price));
  await expect(form.quantity).toHaveValue(String(ad.quantity));
  await expect(form.preview).toBeVisible();
  expect(ads.submissionCount, 'При ошибке валидации не должно быть POST создания объявления').toBe(0);
}

test('цена 1 000 001 ₽ блокирует публикацию и сохраняет данные', async ({ authedPage, ads, adData }) => {
  const form = new CreateAdPage(authedPage);
  const ad = { ...adData, price: 1_000_001 };
  await form.open();
  await form.fill(ad);
  await form.submit();

  await expect(form.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
  await expect(form.priceError).toBeVisible();
  await expectFormPreserved(form, ad, ads);
});

test('количество 101 блокирует публикацию и сохраняет данные', async ({ authedPage, ads, adData }) => {
  const form = new CreateAdPage(authedPage);
  const ad = { ...adData, quantity: 101 };
  await form.open();
  await form.fill(ad);
  await form.submit();

  await expect(form.quantityError).toHaveText('Количество не должно превышать 100');
  await expect(form.quantityError).toBeVisible();
  await expectFormPreserved(form, ad, ads);
});

test('гостя со страницы создания переводит на страницу входа', async ({ page }) => {
  const form = new CreateAdPage(page);
  const login = new LoginPopupPage(page);
  await form.open();

  await expect(page).toHaveURL(/\/auth\/login\/?(?:\?.*)?$/);
  await expect(login.loginHeading).toBeVisible();
});
