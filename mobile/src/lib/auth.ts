import * as SecureStore from 'expo-secure-store';
import { makeRedirectUri } from 'expo-auth-session';

export const TOKEN_KEY = 'session_token';

export async function saveToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getToken() {
  return await SecureStore.getItemAsync(TOKEN_KEY);
}

export async function deleteToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export function getApiUrl(path: string) {
  const base = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
  return `${base}${path.startsWith('/') ? path : '/' + path}`;
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = await getToken();
  const headers = new Headers(options.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  if (!headers.has('Content-Type') && options.method !== 'GET') {
    headers.set('Content-Type', 'application/json');
  }

  return fetch(getApiUrl(path), {
    ...options,
    headers,
  });
}
