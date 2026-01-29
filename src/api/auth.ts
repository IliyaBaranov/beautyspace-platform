// src/api/auth.ts
import { apiFetch } from "./http";
import { getToken, mapRoleFromBackend } from "@/lib/auth";

type BackendUser = { id: number; email: string; role: "master" | "salon" | "admin" };

export async function apiLogin(email: string, password: string) {
  const data = await apiFetch<{ ok: true; token: string; user: BackendUser }>(
    "/auth/login.php",
    { method: "POST", body: JSON.stringify({ email, password }) }
  );

  return {
    token: data.token,
    user: {
      id: data.user.id,
      email: data.user.email,
      role: mapRoleFromBackend(data.user.role),

      displayName: (data.user as any).display_name || "",
      avatarUrl: (data.user as any).avatar_url || "",
    },
  };
}

export async function apiRegister(email: string, password: string, role: "master" | "salon") {
  const data = await apiFetch<{ ok: true; token: string; user: BackendUser }>(
    "/auth/register.php",
    { method: "POST", body: JSON.stringify({ email, password, role }) }
  );

  return {
    token: data.token,
    user: {
      id: data.user.id,
      email: data.user.email,
      role: mapRoleFromBackend(data.user.role),

      displayName: (data.user as any).display_name || "",
      avatarUrl: (data.user as any).avatar_url || "",
    },
  };
}

export async function apiMe() {
  const token = getToken();
  if (!token) throw new Error("No token");

  const data = await apiFetch<{ ok: true; user: BackendUser }>(
    "/auth/me.php",
    { method: "GET", headers: { Authorization: `Bearer ${token}` } }
  );

  return {
    id: data.user.id,
    email: data.user.email,
    role: mapRoleFromBackend(data.user.role),

    displayName: (data.user as any).display_name || "",
    avatarUrl: (data.user as any).avatar_url || "",
  };
}

export async function apiPasswordResetRequest(email: string) {
  return apiFetch<{ ok: true; message: string; reset_token?: string; reset_url?: string }>(
    "/auth/password_reset_request.php",
    { method: "POST", body: JSON.stringify({ email }) }
  );
}

export async function apiPasswordResetConfirm(token: string, new_password: string) {
  return apiFetch<{ ok: true }>(
    "/auth/password_reset_confirm.php",
    { method: "POST", body: JSON.stringify({ token, new_password }) }
  );
}
