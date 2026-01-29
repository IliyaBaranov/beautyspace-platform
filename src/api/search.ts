import { apiFetch } from "./http";
import type { TargetOption } from "@/components/reviews/TargetCombobox";

type SearchResponse = { ok: true; items: TargetOption[] };

export async function apiSearchSalons(q: string): Promise<TargetOption[]> {
  const res = await apiFetch<SearchResponse>(`/search/salons.php?q=${encodeURIComponent(q)}&limit=10`);
  return res.items;
}

export async function apiSearchMasters(q: string): Promise<TargetOption[]> {
  const res = await apiFetch<SearchResponse>(`/search/masters.php?q=${encodeURIComponent(q)}&limit=10`);
  return res.items;
}
