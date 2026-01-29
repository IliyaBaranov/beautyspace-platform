import { apiFetch, getApiBase } from "./http";
import { getToken } from "@/lib/auth";

export type GalleryItem = {
  id: number;
  image_url: string;
  sort_order: number;
  created_at?: string;
};

export async function apiGalleryMe(type: "master" | "salon") {
  const token = getToken();
  if (!token) throw new Error("No token");

  return apiFetch<{ ok: true; items: GalleryItem[] }>(
    `/gallery/me.php?type=${type}`,
    { method: "GET", headers: { Authorization: `Bearer ${token}` } }
  );
}

export async function apiGalleryUpload(type: "master" | "salon", files: File[]) {
  const token = getToken();
  if (!token) throw new Error("No token");

  const form = new FormData();
  form.append("type", type);
  files.forEach((f) => form.append("images[]", f));

  const res = await fetch(`${getApiBase()}/gallery/upload.php`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });

  const text = await res.text();
  let data: any;
  try { data = text ? JSON.parse(text) : null; } catch { throw new Error(text); }

  if (!res.ok || data?.ok === false) throw new Error(data?.error || `Upload failed (${res.status})`);
  return data as { ok: true; added: GalleryItem[] };
}

export async function apiGalleryDelete(type: "master" | "salon", id: number) {
  const token = getToken();
  if (!token) throw new Error("No token");

  return apiFetch<{ ok: true }>(
    "/gallery/delete.php",
    { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ type, id }) }
  );
}

export async function apiGalleryReorder(type: "master" | "salon", order: number[]) {
  const token = getToken();
  if (!token) throw new Error("No token");

  return apiFetch<{ ok: true }>(
    "/gallery/reorder.php",
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ type, order }),
    }
  );
}
