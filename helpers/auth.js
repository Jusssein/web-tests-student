import { baseURL } from '../configs/environment.js';

export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', { data: credentials, maxRetries: 2 });
  if (!response.ok()) {
    // Не выводим тело ответа, пароль и токен в диагностические сообщения.
    throw new Error(`Ошибка входа через API: HTTP ${response.status()}`);
  }
  const auth = await response.json();
  if (typeof auth.token !== 'string' || !auth.token || !auth.user?.id || !auth.user?.email) {
    throw new Error('Ответ входа не содержит ожидаемые token и user (id, email).');
  }
  return auth;
}

export async function applyAuthToLocalStorage(page, auth) {
  // В хранилище авторизации Testboard используется формат Zustand версии 0
  // и два дополнительных ключа для API-клиента и форм входа и регистрации.
  await page.addInitScript(({ origin, token, user }) => {
    if (location.origin !== origin) return;
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
  }, { origin: new URL(baseURL).origin, token: auth.token, user: auth.user });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
}
