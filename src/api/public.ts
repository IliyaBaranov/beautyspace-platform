import { apiFetch } from "./http";

export type PublicMasterListItem = {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  city: string;
  bio: string;
  specialization: string[];
  experience_years: number;
  reviews_count: number;
  avg_rating: number;
};

type PublicMastersListResponse = { ok: true; items: PublicMasterListItem[] };

export async function apiPublicMastersList(params: {
  q?: string;
  city?: string;
  specialization?: string;
  limit?: number;
  offset?: number;
}): Promise<PublicMasterListItem[]> {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.city) sp.set("city", params.city);
  if (params.specialization) sp.set("specialization", params.specialization);
  if (typeof params.limit === "number") sp.set("limit", String(params.limit));
  if (typeof params.offset === "number") sp.set("offset", String(params.offset));

  const qs = sp.toString();
  const res = await apiFetch<PublicMastersListResponse>(
    `/public/masters_list.php${qs ? `?${qs}` : ""}`
  );
  return res.items;
}


export type PublicMastersFilters = { ok: true; cities: string[]; specializations: string[] };

export async function apiPublicMastersFilters(): Promise<PublicMastersFilters> {
  return apiFetch<PublicMastersFilters>(`/public/masters_filters.php`);
}


export const apiPublicMasterGet = (id: string | number) =>
  apiFetch(`/public/masters_get.php?id=${id}`);

export const apiPublicMasterReviews = (id: string | number) =>
  apiFetch(`/public/master_reviews.php?master_id=${id}`);

// --- Salons (public) ---

export type PublicSalonListItem = {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  address: string;
  city: string;
  phone?: string | null;
  email: string;
  website?: string | null;
  gallery: string[];
  rating: number;
  reviewsCount: number;
  workspacesCount: number;
  amenities: string[];
};

type PublicSalonsListResponse = { ok: true; items: PublicSalonListItem[] };

export async function apiPublicSalonsList(params: {
  q?: string;
  city?: string;
  limit?: number;
  offset?: number;
}): Promise<PublicSalonListItem[]> {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.city) sp.set('city', params.city);
  if (typeof params.limit === 'number') sp.set('limit', String(params.limit));
  if (typeof params.offset === 'number') sp.set('offset', String(params.offset));

  const qs = sp.toString();
  const res = await apiFetch<PublicSalonsListResponse>(
    `/public/salons_list.php${qs ? `?${qs}` : ''}`
  );
  return res.items;
}


export type PublicSalonsFilters = { ok: true; cities: string[]; districts: string[] };

export async function apiPublicSalonsFilters(): Promise<PublicSalonsFilters> {
  return apiFetch<PublicSalonsFilters>(`/public/salons_filters.php`);
}


export const apiPublicSalonGet = (id: string | number) =>
  apiFetch(`/public/salons_get.php?id=${id}`);

export const apiPublicSalonReviews = (id: string | number) =>
  apiFetch(`/public/salon_reviews.php?salon_id=${id}`);

export const apiPublicSalonWorkspaces = (id: string | number) =>
  apiFetch(`/public/salon_workspaces.php?salon_id=${id}`);

// --- Workspaces catalog (public) ---

export type PublicWorkspaceListItem = {
  id: string;
  salonId: string;
  salonName: string;
  title: string;
  description: string;
  type: string;
  rentalType: 'hourly' | 'daily' | 'weekly' | 'monthly';
  price: number;
  priceUnit: 'hour' | 'day' | 'week' | 'month';
  currency: string;
  images: string[];
  amenities: string[];
  available: boolean;
  city: string;
  district?: string;
  rating?: number;
  reviewsCount?: number;
};

type PublicWorkspacesSearchResponse = {
  ok: true;
  items: PublicWorkspaceListItem[];
  meta?: { limit: number; offset: number };
};

export async function apiPublicWorkspacesSearch(params: {
  q?: string;
  city?: string;
  district?: string;
  type?: string;
  rental_type?: 'hourly' | 'daily' | 'weekly' | 'monthly';
  price_min?: number;
  price_max?: number;
  date_from?: string; // YYYY-MM-DD
  date_to?: string;   // YYYY-MM-DD
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating';
  limit?: number;
  offset?: number;
}): Promise<PublicWorkspacesSearchResponse> {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.city) sp.set('city', params.city);
  if (params.district) sp.set('district', params.district);
  if (params.type) sp.set('type', params.type);
  if (params.rental_type) sp.set('rental_type', params.rental_type);
  if (typeof params.price_min === 'number') sp.set('price_min', String(params.price_min));
  if (typeof params.price_max === 'number') sp.set('price_max', String(params.price_max));
  if (params.date_from) sp.set('date_from', params.date_from);
  if (params.date_to) sp.set('date_to', params.date_to);
  if (params.sort) sp.set('sort', params.sort);
  if (typeof params.limit === 'number') sp.set('limit', String(params.limit));
  if (typeof params.offset === 'number') sp.set('offset', String(params.offset));

  const qs = sp.toString();
  return apiFetch<PublicWorkspacesSearchResponse>(
    `/public/workspaces_search.php${qs ? `?${qs}` : ''}`
  );
}

export type PublicWorkspacesFilters = { ok: true; cities: string[]; types: string[] };

export async function apiPublicWorkspacesFilters(): Promise<PublicWorkspacesFilters> {
  return apiFetch<PublicWorkspacesFilters>(`/public/workspaces_filters.php`);
}
