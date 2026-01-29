import { apiFetch } from './http';

export type AdminUserRow = {
  id: number;
  email: string;
  role: 'master' | 'salon' | 'admin';
  display_name: string | null;
  avatar_url: string | null;
  is_active: number;
  created_at: string;
  master_phone?: string | null;
  master_city?: string | null;
  salon_name?: string | null;
  salon_phone?: string | null;
  salon_city?: string | null;
};

export async function apiAdminUsersList(params: {
  q?: string;
  role?: string;
  is_active?: '' | '0' | '1';
  limit?: number;
  offset?: number;
}) {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.role) sp.set('role', params.role);
  if (params.is_active !== undefined && params.is_active !== '') sp.set('is_active', params.is_active);
  if (params.limit) sp.set('limit', String(params.limit));
  if (params.offset) sp.set('offset', String(params.offset));
  return apiFetch<{ ok: true; items: AdminUserRow[]; limit: number; offset: number }>(
    `/admin/users_list.php?${sp.toString()}`
  );
}

export async function apiAdminUsersUpdate(payload: {
  id: number;
  display_name?: string;
  role?: 'master' | 'salon' | 'admin';
  is_active?: 0 | 1;
}) {
  return apiFetch<{ ok: true; user: AdminUserRow }>(`/admin/users_update.php`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export type AdminWorkspaceRow = {
  id: number;
  salon_id: number;
  salon_name: string;
  salon_cover_image?: string | null;
  city?: string;
  address?: string;
  title: string;
  description: string;
  workspace_type?: string | null;
  seats?: number | null;
  currency?: string | null;
  is_active: number;
  created_at?: string;
};

export async function apiAdminWorkspacesList(params: {
  q?: string;
  city?: string;
  is_active?: '' | '0' | '1';
  limit?: number;
  offset?: number;
}) {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.city) sp.set('city', params.city);
  if (params.is_active !== undefined && params.is_active !== '') sp.set('is_active', params.is_active);
  if (params.limit) sp.set('limit', String(params.limit));
  if (params.offset) sp.set('offset', String(params.offset));
  return apiFetch<{ ok: true; items: AdminWorkspaceRow[]; limit: number; offset: number }>(
    `/admin/workspaces_list.php?${sp.toString()}`
  );
}

export async function apiAdminWorkspacesUpdate(payload: { id: number; is_active: 0 | 1 }) {
  return apiFetch<{ ok: true }>(`/admin/workspaces_update.php`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export type AdminReviewRow = {
  id: number;
  author_type: string;
  author_id: number;
  author_email?: string | null;
  author_display_name?: string | null;
  target_type: string;
  target_id: number;
  target_email?: string | null;
  target_display_name?: string | null;
  rating: number;
  comment: string;
  is_approved: number;
  created_at: string;
};

export async function apiAdminReviewsList(params: { status?: 'pending' | 'approved' | 'all'; limit?: number; offset?: number }) {
  const sp = new URLSearchParams();
  if (params.status) sp.set('status', params.status);
  if (params.limit) sp.set('limit', String(params.limit));
  if (params.offset) sp.set('offset', String(params.offset));
  return apiFetch<{ ok: true; items: AdminReviewRow[]; limit: number; offset: number }>(
    `/admin/reviews_list.php?${sp.toString()}`
  );
}

export async function apiAdminReviewModerate(payload: { id: number; action: 'approve' | 'reject' }) {
  return apiFetch<{ ok: true }>(`/admin/reviews_moderate.php`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export type AdminStats = {
  users_total: number;
  users_active: number;
  masters_total: number;
  salons_total: number;
  admins_total: number;
  new_users_7d: number;
  new_users_30d: number;
  workspaces_total: number;
  workspaces_active: number;
  reviews_total: number;
  reviews_pending: number;
  gallery_images_total: number;
};

export async function apiAdminStats() {
  return apiFetch<{ ok: true } & AdminStats>(`/admin/stats.php`);
}

export async function apiAdminQualityReport() {
  return apiFetch<{
    ok: true;
    counts: {
      masters_incomplete: number;
      salons_incomplete: number;
      workspaces_incomplete: number;
    };
    masters_incomplete: any[];
    salons_incomplete: any[];
    workspaces_incomplete: any[];
  }>(`/admin/quality_report.php`);
}
