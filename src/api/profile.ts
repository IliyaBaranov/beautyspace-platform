// src/api/profile.ts
import { apiFetch, getApiBase } from "./http";
import { getToken, mapRoleFromBackend, type AuthUser } from "@/lib/auth";

type BackendUser = {
  id: number;
  email: string;
  role: "master" | "salon" | "admin";
  display_name?: string;
  avatar_url?: string;
};

export type MasterProfile = {
  phone?: string | null;
  city?: string | null;
  bio?: string | null;
  specialties?: string | null;
  experience_years?: number | null;
  instagram?: string | null;
  facebook?: string | null;
};

export type SalonProfile = {
  salon_name?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  description?: string | null;

  // новые поля салона
  website?: string | null;
  rental_terms?: string | null;
  inventory?: string[]; // ["Фен", "Лампа"]
};

// ✅ перегрузки для типобезопасности
export async function apiProfileMe(role: "master"): Promise<{ user: AuthUser; profile: MasterProfile }>;
export async function apiProfileMe(role: "salon"): Promise<{ user: AuthUser; profile: SalonProfile }>;
export async function apiProfileMe(
  role?: "master" | "salon"
): Promise<{ user: AuthUser; profile: MasterProfile | SalonProfile | Record<string, any> }> {
  const token = getToken();
  if (!token) throw new Error("No token");

  const data = await apiFetch<{ ok: true; user: BackendUser; profile: any }>(
    "/profile/me.php",
    { method: "GET", headers: { Authorization: `Bearer ${token}` } }
  );

  return {
    user: {
      id: data.user.id,
      email: data.user.email,
      role: mapRoleFromBackend(data.user.role),
      displayName: data.user.display_name || "",
      avatarUrl: data.user.avatar_url || "",
    },
    profile: data.profile,
  };
}

export async function apiProfileUpdate(payload: Record<string, any>) {
  const token = getToken();
  if (!token) throw new Error("No token");

  return apiFetch<{ ok: true }>(
    "/profile/update.php",
    { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) }
  );
}

export async function apiUploadAvatar(file: File): Promise<string> {
  const token = getToken();
  if (!token) throw new Error("No token");

  const form = new FormData();
  form.append("avatar", file);

  const url = `${getApiBase()}/profile/avatar-upload.php`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      // НЕ ставим Content-Type! fetch сам поставит boundary
    },
    body: form,
  });

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`Upload API вернул не JSON (${res.status}): ${text.slice(0, 200)}`);
  }

  if (!res.ok || data?.ok === false) {
    throw new Error(data?.error || `Upload failed (${res.status})`);
  }

  return data.avatar_url as string;
}
