import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.myAdsLink = page.locator('[data-marker="my-ads-link"]');
    this.myAdsHeading = page.locator('[data-marker="my-ads-title"]');
    this.adTitles = page.locator('[data-marker="my-ad-card-title"]');
    this.heading = page.getByRole('heading', { name: 'Профиль и настройки', exact: true });
    // Приложение показывает email в элементе span рядом с подписью «Email:».
    this.email = page.locator('main').getByText('Email:', { exact: true })
      .locator('xpath=following-sibling::span');
  }

  async openMyAds() {
    await this.myAdsLink.click();
  }

  adTitle(title) {
    return this.adTitles.and(this.page.getByText(title, { exact: true }));
  }
}
