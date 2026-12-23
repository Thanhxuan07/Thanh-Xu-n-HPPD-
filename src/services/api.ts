import type { GiftData, MusicConfig, PhotoItem, TreeConfig } from '../types/gift';

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    throw new Error(data?.error || `Yêu cầu thất bại (${res.status})`);
  }
  return data as T;
}

export const api = {
  getPublishedGift(): Promise<GiftData> {
    return request<GiftData>('/api/gift');
  },

  getAdminSession(): Promise<{ authenticated: boolean; needsSetup: boolean }> {
    return request('/api/admin/session');
  },

  setupAdminPassword(password: string): Promise<{ ok: boolean; authenticated: boolean }> {
    return request('/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  },

  loginAdmin(password: string): Promise<{ ok: boolean; authenticated: boolean }> {
    return request('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  },

  logoutAdmin(): Promise<{ ok: boolean }> {
    return request('/api/admin/logout', { method: 'POST' });
  },

  changePassword(currentPassword: string, newPassword: string): Promise<{ ok: boolean }> {
    return request('/api/admin/password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  getAdminGift(): Promise<{ draft: GiftData; published: GiftData }> {
    return request('/api/admin/gift');
  },

  updateDraft(payload: Partial<GiftData>): Promise<{ ok: boolean; draft: GiftData }> {
    return request('/api/admin/gift', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  publish(): Promise<{ ok: boolean; published: GiftData; draft: GiftData }> {
    return request('/api/admin/publish', { method: 'POST' });
  },

  uploadPhotos(files: File[]): Promise<{ ok: boolean; photos: PhotoItem[] }> {
    const form = new FormData();
    files.forEach((f) => form.append('photos', f));
    return request('/api/admin/photos', { method: 'POST', body: form });
  },

  reorderPhotos(ids: string[]): Promise<{ ok: boolean; photos: PhotoItem[] }> {
    return request('/api/admin/photos/reorder', {
      method: 'PUT',
      body: JSON.stringify({ ids }),
    });
  },

  updatePhoto(
    id: string,
    payload: { title?: string; caption?: string }
  ): Promise<{ ok: boolean; photos: PhotoItem[] }> {
    return request(`/api/admin/photos/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  replacePhoto(id: string, file: File): Promise<{ ok: boolean; photos: PhotoItem[] }> {
    const form = new FormData();
    form.append('photo', file);
    return request(`/api/admin/photos/${encodeURIComponent(id)}/replace`, {
      method: 'POST',
      body: form,
    });
  },

  deletePhoto(id: string): Promise<{ ok: boolean; photos: PhotoItem[] }> {
    return request(`/api/admin/photos/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  uploadTreeImage(file: File): Promise<{ ok: boolean; tree: TreeConfig }> {
    const form = new FormData();
    form.append('image', file);
    return request('/api/admin/tree/image', { method: 'POST', body: form });
  },

  deleteTreeImage(): Promise<{ ok: boolean; tree: TreeConfig }> {
    return request('/api/admin/tree/image', { method: 'DELETE' });
  },

  uploadTreeModel(file: File): Promise<{ ok: boolean; tree: TreeConfig }> {
    const form = new FormData();
    form.append('model', file);
    return request('/api/admin/tree/model', { method: 'POST', body: form });
  },

  deleteTreeModel(): Promise<{ ok: boolean; tree: TreeConfig }> {
    return request('/api/admin/tree/model', { method: 'DELETE' });
  },

  uploadMusic(file: File): Promise<{ ok: boolean; music: MusicConfig }> {
    const form = new FormData();
    form.append('audio', file);
    return request('/api/admin/music', { method: 'POST', body: form });
  },

  deleteMusic(id: string): Promise<{ ok: boolean; music: MusicConfig }> {
    return request(`/api/admin/music/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
