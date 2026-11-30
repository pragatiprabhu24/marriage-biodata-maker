import type { BiodataSummary, DashboardStats, LanguageCode } from '@vivahcraft/shared';
import { api } from './http';

export interface BiodataInput { title: string; language: LanguageCode; templateId: string }

export const biodataService = {
  list: (limit?: number) => api<BiodataSummary[]>('GET', `/biodata${limit ? `?limit=${limit}` : ''}`),
  stats: () => api<DashboardStats>('GET', '/biodata/stats'),
  get: (id: string) => api<BiodataSummary>('GET', `/biodata/${encodeURIComponent(id)}`),
  create: (input: BiodataInput) => api<BiodataSummary>('POST', '/biodata', input),
  update: (id: string, input: Partial<BiodataInput>) => api<BiodataSummary>('PUT', `/biodata/${encodeURIComponent(id)}`, input),
  duplicate: (id: string) => api<BiodataSummary>('POST', `/biodata/${encodeURIComponent(id)}/duplicate`),
  remove: (id: string) => api<{ ok: true }>('DELETE', `/biodata/${encodeURIComponent(id)}`),
  removeAll: () => api<{ deleted: number }>('DELETE', '/biodata', { confirm: 'DELETE' }),
};

/** Query keys shared by every screen that shows biodata, so mutations refresh them all. */
export const biodataKeys = {
  all: ['biodata'] as const,
  list: (limit?: number) => ['biodata', 'list', limit ?? 'all'] as const,
  stats: ['biodata', 'stats'] as const,
  one: (id: string) => ['biodata', 'one', id] as const,
};
