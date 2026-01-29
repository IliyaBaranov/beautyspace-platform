// src/api/http.ts
const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, "") || "http://localhost/backend/api";

export type ApiError = { ok?: false; error?: string };

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;

  const token = localStorage.getItem("bs_token") || "";

  // Собираем заголовки аккуратно, чтобы не ломать multipart/form-data
  const headers = new Headers(options.headers || {});

  // Content-Type ставим только если есть body и это не FormData
  const hasBody = options.body !== undefined && options.body !== null;
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  if (hasBody && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });

  // если PHP вернул HTML/Warning — не упадём “тихо”
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`API вернул не JSON (${res.status}). Проверь PHP ошибки/CORS. Ответ: ${text.slice(0, 200)}`);
  }

  if (!res.ok || (data && data.ok === false)) {
    throw new Error(data?.error || `API error (${res.status})`);
  }

  return data as T;
}

export function getApiBase() {
  return API_BASE;
}
