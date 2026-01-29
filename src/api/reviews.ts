import { apiFetch } from "./http";

export type Review = {
  id: number;
  author_type: "master" | "salon";
  author_id: number;
  rating: number;
  comment: string | null;
  created_at: string;
};

export async function apiReviewsList(targetType: "master" | "salon", targetId: number) {
  return apiFetch<{ ok: true; items: Review[] }>(
    `/reviews/list.php?target_type=${targetType}&target_id=${targetId}`
  );
}

export async function apiReviewsCreate(payload: {
  target_type: "master" | "salon";
  target_id: number;
  rating: number;
  comment?: string;
}) {
  return apiFetch<{ ok: true }>(`/reviews/create.php`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
