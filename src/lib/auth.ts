// src/lib/auth.ts
import type { UserRole } from "@/types";

type BackendRole = "master" | "salon" | "admin";
type FrontRole = Exclude<UserRole, "guest">;

export type AuthUser = {
  id: number;
  email: string;
  role: FrontRole;

  // данные профиля
  displayName?: string;
  avatarUrl?: string;
};

const TOKEN_KEY = "bs_token";
const USER_KEY = "bs_user";

export function mapRoleFromBackend(role: BackendRole): FrontRole {
  return role;
}

export function mapRoleToBackend(role: FrontRole): BackendRole {
  return role;
}

export function setAuth(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getDashboardPathByRole(role: FrontRole) {
  if (role === "master") return "/master/dashboard";
  if (role === "salon") return "/salon/dashboard";
  return "/admin/dashboard";
}
