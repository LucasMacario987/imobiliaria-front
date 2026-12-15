import axios from 'axios';
import type { PageResponse } from '../types/api';

export const AUTH_STORAGE_KEY = 'imobiliaria_auth';
export const PREFIX_STORAGE_KEY = 'imobiliaria_api_prefix';

export const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const rawAuth = localStorage.getItem(AUTH_STORAGE_KEY);
  if (rawAuth) {
    try {
      const { token } = JSON.parse(rawAuth) as { token?: string };
      if (token) {
        config.headers.Authorization = `Basic ${token}`;
      }
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }

  const prefix = localStorage.getItem(PREFIX_STORAGE_KEY) || '';
  if (prefix && config.url && config.url.startsWith('/') && !config.url.startsWith(prefix)) {
    config.url = `${prefix}${config.url}`;
  }

  return config;
});

export function buildBasicToken(username: string, password: string): string {
  return btoa(`${username}:${password}`);
}

export function extractList<T>(data: T[] | PageResponse<T> | unknown): T[] {
  if (Array.isArray(data)) {
    return data;
  }
  if (
    data &&
    typeof data === 'object' &&
    'content' in data &&
    Array.isArray((data as PageResponse<T>).content)
  ) {
    return (data as PageResponse<T>).content;
  }
  return [];
}

export function formatCurrency(value?: number | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return 'R$ 0,00';
  }
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const [year, month, day] = dateStr.split('T')[0].split('-');
  if (!year || !month || !day) return dateStr;
  return `${day}/${month}/${year}`;
}