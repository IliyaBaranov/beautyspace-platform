import { apiFetch } from "./http";
import { getToken } from "@/lib/auth";
import type { WorkspaceRate } from "@/types/workspaceRate";

export type Workspace = {
  id: number;
  title: string;
  description?: string | null;
  price_per_hour?: number | null; // можно оставить, но больше не используем как единственную цену
  currency: string;
  seats: number;
  amenities: string[];
  is_active: number; // 0/1
  created_at?: string;
  updated_at?: string;
};

function authHeader() {
  const token = getToken();
  if (!token) throw new Error("No token");
  return { Authorization: `Bearer ${token}` };
}

export async function apiWorkspacesMeList() {
  return apiFetch<{ ok: true; items: Workspace[] }>(
    "/workspaces/me_list.php",
    { method: "GET", headers: authHeader() }
  );
}

export async function apiWorkspacesMeUpsert(payload: Partial<Workspace> & { title: string }) {
  return apiFetch<{ ok: true; id: number }>(
    "/workspaces/me_upsert.php",
    {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify(payload),
    }
  );
}

export async function apiWorkspacesMeDelete(id: number) {
  return apiFetch<{ ok: true }>(
    "/workspaces/me_delete.php",
    {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify({ id }),
    }
  );
}

export async function apiWorkspaceRates(workspaceId: number) {
  return apiFetch<{ ok: true; items: WorkspaceRate[] }>(
    `/workspaces/rates_list.php?workspace_id=${workspaceId}`,
    { method: "GET", headers: authHeader() }
  );
}

export async function apiWorkspaceRatesSave(workspaceId: number, rates: WorkspaceRate[]) {
  return apiFetch<{ ok: true }>(
    "/workspaces/rates_upsert.php",
    {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify({ workspace_id: workspaceId, rates }),
    }
  );
}
