import { AdvertisementListPage } from './advertisementListPage.js';

export class MainPage extends AdvertisementListPage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.favoritesLink = page.locator('[data-marker="favorites-link-guest"]');
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
  }

  async search(title) {
    // Поле поиска есть уже в HTML, обработчики подключаются вместе с меню.
    await this.loginButton.or(this.userMenuButton).waitFor();
    await this.searchInput.fill(title);
    // Дожидаемся выдачи, даже если карточка уже была на главной.
    await this.page.getByText(`«${title}»:`, { exact: true }).waitFor();
  }

  async openFavorites() {
    await this.favoritesLink.click();
    // В каталоге и избранном одинаковые карточки. Ждём перехода перед проверками.
    await this.page.waitForURL('**/favorites');
  }

  async openAdvertisement(id) {
    await this.cardTitle(id).click();
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.userMenuButton.click();
    await this.profileLink.click();
  }
}
