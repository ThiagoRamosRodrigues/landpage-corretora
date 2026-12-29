import type { LocalPageData, Metrics, PageLink, Property, SiteSettings } from './types';

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const SESSION_EXPIRED_EVENT = 'crm:session-expired';

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const init: RequestInit = { method, credentials: 'same-origin', headers: {} };
  if (body instanceof FormData) {
    init.body = body;
  } else if (body !== undefined) {
    init.body = JSON.stringify(body);
    (init.headers as Record<string, string>)['Content-Type'] = 'application/json';
  }
  let res: Response;
  try {
    res = await fetch(`/api${path}`, init);
  } catch {
    throw new ApiError('Sem conexão com o servidor. Verifique a internet e tente de novo.', 0);
  }
  let json: { success?: boolean; data?: unknown; error?: string } = {};
  try {
    json = await res.json();
  } catch {
    /* resposta sem JSON */
  }
  if (!res.ok || json.success === false) {
    if (res.status === 401 && path.startsWith('/admin')) window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
    throw new ApiError(json.error || `Erro ${res.status} ao falar com o servidor.`, res.status);
  }
  return json.data as T;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AccessUser extends User {
  /** false = ainda não definiu a senha. */
  ready: boolean;
}

export const api = {
  site: () => request<SiteSettings>('GET', '/site'),
  properties: () => request<Property[]>('GET', '/properties'),
  property: (slug: string) => request<Property>('GET', `/properties/${encodeURIComponent(slug)}`),

  pages: () => request<PageLink[]>('GET', '/pages'),
  page: (slug: string) => request<LocalPageData>('GET', `/pages/${encodeURIComponent(slug)}`),

  me: () => request<User>('GET', '/auth/me'),
  login: (email: string, password: string) => request<User>('POST', '/auth/login', { email, password }),
  useLink: (token: string, password: string) => request<User>('POST', '/auth/password-link', { token, password }),
  logout: () => request<void>('POST', '/auth/logout'),
  changePassword: (current_password: string, new_password: string) =>
    request<void>('PUT', '/auth/password', { current_password, new_password }),

  admin: {
    list: () => request<Property[]>('GET', '/admin/properties'),
    get: (id: number) => request<Property>('GET', `/admin/properties/${id}`),
    create: (data: PropertyInput) => request<Property>('POST', '/admin/properties', data),
    update: (id: number, data: PropertyInput) => request<Property>('PUT', `/admin/properties/${id}`, data),
    setPublished: (id: number, published: boolean) =>
      request<Property>('PATCH', `/admin/properties/${id}/published`, { published }),
    remove: (id: number) => request<void>('DELETE', `/admin/properties/${id}`),
    addPhoto: (id: number, file: Blob) => {
      const fd = new FormData();
      fd.append('photo', file, 'foto.jpg');
      return request<Property>('POST', `/admin/properties/${id}/photos`, fd);
    },
    reorderPhotos: (id: number, ids: number[]) => request<Property>('PUT', `/admin/properties/${id}/photos/order`, { ids }),
    removePhoto: (id: number, photoId: number) => request<Property>('DELETE', `/admin/properties/${id}/photos/${photoId}`),
    users: () => request<AccessUser[]>('GET', '/admin/users'),
    addUser: (name: string, email: string) => request<AccessUser[]>('POST', '/admin/users', { name, email }),
    removeUser: (id: number) => request<AccessUser[]>('DELETE', `/admin/users/${id}`),
    passwordLink: (id: number) => request<{ url: string }>('POST', `/admin/users/${id}/link`),
    metrics: (days: number) => request<Metrics>('GET', `/admin/metrics?days=${days}`),
    site: () => request<SiteSettings>('GET', '/admin/site'),
    saveSite: (data: Partial<SiteSettings>) => request<SiteSettings>('PUT', '/admin/site', data),
    sitePhoto: (file: Blob) => {
      const fd = new FormData();
      fd.append('photo', file, 'foto.jpg');
      return request<SiteSettings>('POST', '/admin/site/photo', fd);
    },
  },
};

export type PropertyInput = Omit<Property, 'id' | 'slug' | 'photos' | 'cover' | 'created_at' | 'updated_at'>;
