import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';

try {
  loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

export const baseURL = process.env.BASE_URL || 'https://testboard.avito.com';

// Учётные данные нужны для входа в браузере или подготовки объявлений через API.
export function loadCredentials() {
  const email = process.env.E2E_USER_EMAIL?.trim();
  const password = process.env.E2E_USER_PASSWORD;
  if (!email || !password) {
    throw new Error('Заполните E2E_USER_EMAIL и E2E_USER_PASSWORD в локальном .env или окружении.');
  }
  return { email, password };
}
