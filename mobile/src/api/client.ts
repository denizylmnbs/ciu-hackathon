import { API_URL, JURY } from "../config";

export class ApiError extends Error {
  constructor(
    public error: string,
    message: string,
    public status = 0,
  ) {
    super(message);
  }
  get uncertain() {
    return this.status === 0 || this.status >= 500 || this.status === 408;
  }
}
let onForbidden: (() => void) | null = null;
export function setForbiddenHandler(handler: typeof onForbidden) {
  onForbidden = handler;
}
let token: string | null = null;
let session = 0;
let onUnauthorized: (() => void) | null = null;

export function setToken(value: string | null) {
  session++;
  token = value;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  if (JURY) throw new ApiError("demo_only", "Bu işlem jüri demosunda kapalı.");
  const sentToken = token;
  const sentSession = session;
  function checkSession() {
    if (sentSession !== session) throw new ApiError("unauthorized", "Oturum değişti.", 401);
  }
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
      checkSession();
      throw new ApiError("network", "Sunucuya ulaşılamadı. Wi-Fi bağlantını kontrol edip tekrar dene.");
    }

    const data = await res.json().catch(() => null);
    checkSession();
    if (!res.ok) {
      if (res.status === 401 && sentToken && sentToken === token) {
        onUnauthorized?.();
      }
      if (res.status === 403 && sentToken && sentToken === token && path !== "/me") onForbidden?.();
      throw new ApiError(
        data?.error ?? "internal",
        res.status === 403
          ? "Bu işlem için yetkin yok."
          : typeof data?.message === "string"
            ? data.message
            : "İşlem tamamlanamadı. Tekrar dene.",
        res.status,
      );
    }
    if (data === null) throw new ApiError("invalid_response", "Sunucudan beklenmeyen yanıt geldi.");
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}
