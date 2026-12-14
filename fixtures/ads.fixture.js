import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { test as base, expect } from './auth.fixture.js';
import {
  createAdvertisement, createdId, deleteOwnedAdvertisement, isCreateRequest,
} from '../helpers/advertisements.js';

function newAd() {
  return {
    title: `Лампа ${randomUUID()}`,
    description: 'Настольная лампа с регулировкой яркости. Цвет белый.',
    price: 2500,
    quantity: 3,
    photo: fileURLToPath(new URL('../assets/test-photo.png', import.meta.url)),
  };
}

export const test = base.extend({
  // APIRequestContext из request не разделяет cookies и localStorage с page.
  ads: async ({ page, request, auth }, use) => {
    const ids = new Set();
    const submissions = [];
    const errors = [];

    async function create() {
      const ad = newAd();
      const id = await createAdvertisement(request, auth, ad);
      ids.add(id);
      return { ...ad, id };
    }

    // Подписываемся до отправки формы, включая попытки с невалидными данными.
    function trackSubmission(req) {
      if (!isCreateRequest(req)) return;
      const saved = req.response().then(createdId).then(id => {
        ids.add(id);
        return id;
      });
      // Сбой чтения ответа не должен прервать очистку остальных объявлений.
      submissions.push(saved.catch(error => { errors.push(error); }));
    }

    page.on('request', trackSubmission);
    try {
      await use({
        create,
        get submissionCount() { return submissions.length; },
        async publishedId() {
          const id = await submissions[0];
          if (errors.length) throw errors[0];
          return id;
        },
      });
    } finally {
      page.off('request', trackSubmission);
      await Promise.all(submissions);
      for (const id of ids) {
        try {
          await deleteOwnedAdvertisement(request, auth, id);
        } catch (error) {
          errors.push(error);
        }
      }
      if (errors.length) throw new Error(errors.map(error => error.message).join('\n'));
    }
  },

  adData: async ({}, use) => {
    await use(newAd());
  },

  ad: async ({ ads }, use) => {
    await use(await ads.create());
  },

  twoAds: async ({ ads }, use) => {
    await use([await ads.create(), await ads.create()]);
  },
});

export { expect };
