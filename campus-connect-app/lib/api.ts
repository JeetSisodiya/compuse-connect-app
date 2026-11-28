import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

import { persistentStorage } from '@/lib/persistentStorage';
import { STORAGE_KEYS } from '@/lib/storage';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://127.0.0.1:8000';

export function getApiBaseUrl(): string {
  return API_URL;
}

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

export function mediaAbsoluteUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

api.interceptors.request.use(async (config) => {
  const token = await persistentStorage.getItem(STORAGE_KEYS.access);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

async function refreshAccessToken(): Promise<string | null> {
  const refresh = await persistentStorage.getItem(STORAGE_KEYS.refresh);
  if (!refresh) return null;
  const { data } = await axios.post<{ access: string }>(
    `${API_URL}/api/token/refresh/`,
    { refresh },
  );
  await persistentStorage.setItem(STORAGE_KEYS.access, data.access);
  return data.access;
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes('/api/token/')
    ) {
      original._retry = true;
      try {
        const access = await refreshAccessToken();
        if (access) {
          original.headers.Authorization = `Bearer ${access}`;
          return api(original);
        }
      } catch {
        await Promise.all([
          persistentStorage.removeItem(STORAGE_KEYS.access),
          persistentStorage.removeItem(STORAGE_KEYS.refresh),
          persistentStorage.removeItem(STORAGE_KEYS.user),
        ]);
      }
    }
    return Promise.reject(error);
  },
);
