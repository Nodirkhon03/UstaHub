import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'ustahub.auth.token';
const MODE_KEY = 'ustahub.ui.mode';
const LOCALE_KEY = 'ustahub.ui.locale';

export async function saveToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function saveRoleMode(mode: string) {
  await SecureStore.setItemAsync(MODE_KEY, mode);
}

export async function getRoleMode() {
  return SecureStore.getItemAsync(MODE_KEY);
}

export async function saveLocale(locale: string) {
  await SecureStore.setItemAsync(LOCALE_KEY, locale);
}

export async function getLocale() {
  return SecureStore.getItemAsync(LOCALE_KEY);
}
