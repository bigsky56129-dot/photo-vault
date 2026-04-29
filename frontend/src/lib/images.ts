import { useAuthStore } from '@/store/auth';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export function thumbUrl(photoId: string): string {
  return `${API_URL}/files/${photoId}/thumb`;
}

export function originalUrl(photoId: string): string {
  return `${API_URL}/files/${photoId}/original`;
}

/**
 * Authenticated <img> needs the bearer token attached. Browsers can't add
 * headers to <img src>, so we fetch as blob and produce an object URL.
 */
export async function fetchAsObjectUrl(url: string): Promise<string> {
  const token = useAuthStore.getState().token;
  const res = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!res.ok) throw new Error('Failed to load image');
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}
