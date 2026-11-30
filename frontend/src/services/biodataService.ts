import type { BiodataContent, BiodataSummary, DashboardStats, LanguageCode } from '@vivahcraft/shared';
import { api } from './http';

export interface BiodataInput { title: string; language: LanguageCode; templateId: string }
export type BiodataUpdate = Partial<BiodataInput> & { content?: BiodataContent };

const path = (id: string) => `/biodata/${encodeURIComponent(id)}`;

export const biodataService = {
  list: (limit?: number) => api<BiodataSummary[]>('GET', `/biodata${limit ? `?limit=${limit}` : ''}`),
  stats: () => api<DashboardStats>('GET', '/biodata/stats'),
  get: (id: string) => api<BiodataSummary>('GET', path(id)),
  create: (input: BiodataInput) => api<BiodataSummary>('POST', '/biodata', input),
  update: (id: string, input: BiodataUpdate) => api<BiodataSummary>('PUT', path(id), input),
  duplicate: (id: string) => api<BiodataSummary>('POST', `${path(id)}/duplicate`),
  remove: (id: string) => api<{ ok: true }>('DELETE', path(id)),
  removeAll: () => api<{ deleted: number }>('DELETE', '/biodata', { confirm: 'DELETE' }),
  uploadPhoto: (id: string, photo: Blob) => {
    const form = new FormData();
    form.append('photo', photo, 'photo.jpg');
    return api<BiodataSummary>('POST', `${path(id)}/photo`, form);
  },
  removePhoto: (id: string) => api<BiodataSummary>('DELETE', `${path(id)}/photo`),
  /** Same-origin, cookie-authenticated; `version` busts the browser cache when the photo changes. */
  photoUrl: (id: string, version: string | null) => (version ? `/api${path(id)}/photo?v=${version}` : null),
};

/** Query keys shared by every screen that shows biodata, so mutations refresh them all. */
export const biodataKeys = {
  all: ['biodata'] as const,
  lists: ['biodata', 'list'] as const,
  list: (limit?: number) => ['biodata', 'list', limit ?? 'all'] as const,
  stats: ['biodata', 'stats'] as const,
  one: (id: string) => ['biodata', 'one', id] as const,
};
