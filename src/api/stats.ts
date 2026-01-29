import { apiFetch } from "./http";

export async function apiMasterStats() {
  return apiFetch<{ ok: true; avg_rating: number; reviews_count: number }>(
    "/stats/master.php"
  );
}

export async function apiSalonStats() {
  return apiFetch<{
    ok: true;
    workspaces: number;
    active_workspaces: number;
    avg_rating: number;
    reviews_count: number;
  }>("/stats/salon.php");
}
