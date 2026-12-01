import { test, expect } from '../../fixtures/auth.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  // Подготовка (Arrange)
  const main = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  await main.open();
  await main.openLogin();

  // Действие (Act)
  await loginPopup.submit();

  // Проверки (Assert)
  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('вход через API позволяет открыть профиль своего аккаунта', async ({ authedPage }) => {
  // Подготовка (Arrange)
  const main = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const { email } = loadCredentials();

  // Действие (Act)
  await main.openProfile();

  // Проверки (Assert)
  await expect(authedPage).toHaveURL(/\/my\/profile\/?$/);
  await expect(profile.heading).toBeVisible();
  await expect(profile.email).toHaveText(email);
});
