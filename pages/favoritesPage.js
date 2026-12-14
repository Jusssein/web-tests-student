import { AdvertisementListPage } from './advertisementListPage.js';

export class FavoritesPage extends AdvertisementListPage {
  constructor(page) {
    super(page);
    this.cards = page.locator('[data-marker="favorites-grid"] [data-marker="advertisement-card"]');
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.empty = page.getByRole('heading', { name: 'В избранном пока пусто', exact: true });
    this.searchInput = page.locator('[data-marker="favorites-search"]');
    this.guestNotice = page.locator('[data-marker="guest-favorites-notice"]');
  }

  async open() {
    await super.open('/favorites');
  }

  async search(text) {
    await this.searchInput.fill(text);
  }

  async clearSearch() {
    await this.searchInput.clear();
  }

  async reload() {
    await this.page.reload();
  }
}
