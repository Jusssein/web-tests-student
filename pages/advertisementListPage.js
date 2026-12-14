import { BasePage } from './basePage.js';

export class AdvertisementListPage extends BasePage {
  constructor(page) {
    super(page);
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  card(id) {
    return this.cards.filter({ has: this.page.locator(`a[href="/advertisements/${id}"]`) });
  }

  cardTitle(id) {
    return this.card(id).locator('[data-marker="ad-card-title"]');
  }

  heart(id) {
    return this.card(id).locator('[data-marker="favorite-button"]');
  }

  async toggleFavorite(id) {
    await this.heart(id).click();
  }
}
