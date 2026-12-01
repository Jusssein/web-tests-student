import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Профиль и настройки', exact: true });
    // Приложение показывает email в элементе span рядом с подписью «Email:».
    this.email = page.locator('main').getByText('Email:', { exact: true })
      .locator('xpath=following-sibling::span');
  }
}
