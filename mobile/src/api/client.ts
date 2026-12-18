import { API_URL } from "../config";

// Giriş yapınca AuthContext token'ı buraya yazar.
let token: string | null = null;
export const setToken = (t: string | null) => { token = t; };

// Tüm istekler buradan geçer. Hata formatı: { error, message } (docs/API.md)
export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message ?? "Bir hata oluştu");
  return data as T;
}
