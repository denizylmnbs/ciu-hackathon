import { API_URL } from "../config";

let token: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setToken(value: string | null) {
  token = value;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const sentToken = token;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    let res: Response;
    try {
      res = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
          ...(sentToken ? { Authorization: `Bearer ${sentToken}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch {
      throw new Error("Sunucuya ulaşılamadı. Wi-Fi bağlantını kontrol edip tekrar dene.");
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      if (res.status === 401 && data?.error === "unauthorized" && sentToken && sentToken === token) {
        onUnauthorized?.();
      }
      throw new Error(typeof data?.message === "string" ? data.message : "İşlem tamamlanamadı. Tekrar dene.");
    }
    if (data === null) throw new Error("Sunucudan beklenmeyen yanıt geldi.");
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}
