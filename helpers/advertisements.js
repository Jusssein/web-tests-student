import { createReadStream } from 'node:fs';

const endpoint = '/api/v1/advertisement';

export function isCreateRequest(request) {
  return request.method() === 'POST' && new URL(request.url()).pathname === endpoint;
}

function headers(auth) {
  return { Authorization: `Bearer ${auth.token}` };
}

export async function createdId(response) {
  if (!response || !response.ok()) {
    throw new Error(`Создание объявления: ${response ? 'HTTP ' + response.status() : 'нет ответа'}`);
  }
  const { id } = await response.json();
  if (!id) throw new Error('В ответе на создание объявления отсутствует ID');
  return id;
}

export async function createAdvertisement(request, auth, ad) {
  const { photo, ...fields } = ad;
  const publish = () => request.post(endpoint, {
    headers: headers(auth),
    multipart: { ...fields, photos: createReadStream(photo) },
  });

  try {
    return await createdId(await publish());
  } catch (error) {
    if (!error.message.includes('ECONNRESET')) throw error;

    // Ответ мог потеряться уже после создания. Сначала ищем свою запись по UUID.
    const lookup = await request.get('/api/v1/my/advertisements', {
      headers: headers(auth),
      params: { search: ad.title },
      maxRetries: 2,
    });
    if (!lookup.ok()) throw new Error(`Проверка после обрыва соединения: HTTP ${lookup.status()}`);
    const { items } = await lookup.json();
    const saved = items.find(item => item.title === ad.title && item.user_id === auth.user.id);
    if (saved?.id) return saved.id;
    return createdId(await publish());
  }
}

export async function deleteOwnedAdvertisement(request, auth, id) {
  const options = { headers: headers(auth), params: { id }, maxRetries: 2 };
  const lookup = await request.get(endpoint, options);
  if (!lookup.ok()) {
    throw new Error(`Не удалось проверить владельца объявления ${id}: HTTP ${lookup.status()}`);
  }
  const ad = await lookup.json();
  if (ad.id !== id || ad.user_id !== auth.user.id) {
    throw new Error(`Удаление отменено: ожидались ID ${id} и владелец ${auth.user.id}, получены ${ad.id} и ${ad.user_id}`);
  }
  const result = await request.delete(endpoint, options);
  if (!result.ok()) throw new Error(`Удаление объявления ${id}: HTTP ${result.status()}`);
}
