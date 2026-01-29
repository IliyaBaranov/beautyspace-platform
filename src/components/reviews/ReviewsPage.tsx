import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { apiReviewsCreate, apiReviewsList, type Review } from "@/api/reviews";
import { getUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { apiSearchMasters, apiSearchSalons } from "@/api/search";
import { TargetCombobox, type TargetOption } from "@/components/reviews/TargetCombobox";
import { useTranslation } from "react-i18next";

function StarPicker({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => {
        const v = i + 1;
        const active = v <= value;
        return (
          <button
            key={v}
            type="button"
            disabled={disabled}
            onClick={() => onChange(v)}
            className={cn(
              "text-2xl leading-none transition-opacity",
              disabled ? "opacity-50 cursor-not-allowed" : "hover:opacity-80",
              active ? "text-yellow-500" : "text-muted-foreground"
            )}
            aria-label={`Set rating ${v}`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}

function ReviewItem({ r, fromLabel }: { r: Review; fromLabel: string }) {
  return (
    <div className="border rounded-lg p-4 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm text-muted-foreground">
          {fromLabel}: <span className="font-medium">{r.author_type}</span> #{r.author_id}
        </div>
        <div className="text-yellow-500">
          {"★".repeat(r.rating)}
          <span className="text-muted-foreground">{"☆".repeat(Math.max(0, 5 - r.rating))}</span>
        </div>
      </div>

      {r.comment ? <p className="text-sm">{r.comment}</p> : null}

      <div className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}</div>
    </div>
  );
}

export function ReviewsPage({
  title,
  targetType,
  targetId,
}: {
  title: string;
  targetType: "master" | "salon";
  targetId: number;
}) {
  const { t } = useTranslation();

  // выбираем неймспейс переводов под тип страницы
  const trBase =
    targetType === "master" ? "workspace.workspaces.masterReviews" : "workspace.workspaces.salonReviews";

  const user = getUser();

  const [items, setItems] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);

  // leave review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // selected target to leave review to
  const [leaveTarget, setLeaveTarget] = useState<TargetOption | null>(null);

  /**
   * If I am master -> I can leave review to salon
   * If I am salon  -> I can leave review to master
   */
  const leaveTargetType = useMemo(() => {
    if (user?.role === "master") return "salon";
    if (user?.role === "salon") return "master";
    return null;
  }, [user?.role]);

  const canLeave = !!leaveTargetType;

  const avg = useMemo(() => {
    if (!items.length) return 0;
    const sum = items.reduce((a, r) => a + r.rating, 0);
    return Math.round((sum / items.length) * 10) / 10;
  }, [items]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiReviewsList(targetType, targetId);
      setItems(res.items);
    } catch (e: any) {
      toast({
        title: t(`${trBase}.failedLoadTitle`),
        description: e?.message || t(`${trBase}.failedLoadDesc`),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const submit = async () => {
    if (!canLeave || !leaveTargetType) return;

    if (!leaveTarget?.id) {
      toast({ title: t(`${trBase}.pickRecipient`), variant: "destructive" });
      return;
    }

    // Prevent self-review (ids may совпадать)
    if (leaveTarget.id === user?.id) {
      toast({ title: t(`${trBase}.selfReviewForbidden`), variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      await apiReviewsCreate({
        target_type: leaveTargetType,
        target_id: leaveTarget.id,
        rating,
        comment,
      });

      toast({ title: t(`${trBase}.sent`) });
      setRating(5);
      setComment("");
      setLeaveTarget(null);

      await load();
    } catch (e: any) {
      toast({
        title: t(`${trBase}.sendFailedTitle`),
        description: e?.message || t("common.error"),
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (targetId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetType, targetId]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="space-y-1">
          <CardTitle>{title}</CardTitle>
          <div className="text-sm text-muted-foreground">
            {t(`${trBase}.summaryAvg`)}: <span className="font-medium">{avg || "—"}</span>
            {items.length ? ` (${items.length})` : ""}
          </div>
        </CardHeader>
      </Card>

      {canLeave ? (
        <Card>
          <CardHeader>
            <CardTitle>
              {leaveTargetType === "salon"
                ? t(`${trBase}.leaveTitleSalon`)
                : t(`${trBase}.leaveTitleMaster`)}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                {leaveTargetType === "salon" ? t(`${trBase}.chooseSalon`) : t(`${trBase}.chooseMaster`)}
              </div>

              <TargetCombobox
                placeholder={
                  leaveTargetType === "salon"
                    ? t(`${trBase}.placeholderSalon`)
                    : t(`${trBase}.placeholderMaster`)
                }
                searchPlaceholder={t(`${trBase}.searchPlaceholder`)}
                value={leaveTarget}
                onChange={setLeaveTarget}
                onSearch={async (q) => {
                  return leaveTargetType === "salon"
                    ? await apiSearchSalons(q)
                    : await apiSearchMasters(q);
                }}
                disabled={submitting}
              />

              <div className="text-xs text-muted-foreground">{t(`${trBase}.hintTypeToSearch`)}</div>
            </div>

            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">{t(`${trBase}.ratingLabel`)}</div>
              <StarPicker value={rating} onChange={setRating} disabled={submitting} />
            </div>

            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">{t(`${trBase}.commentLabel`)}</div>
              <Textarea
                placeholder={t(`${trBase}.commentPlaceholder`)}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={submitting}
              />
            </div>

            <Button onClick={submit} disabled={submitting}>
              {submitting ? t(`${trBase}.submitting`) : t(`${trBase}.submit`)}
            </Button>

            <div className="text-xs text-muted-foreground">{t(`${trBase}.restrictions`)}</div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{t(`${trBase}.listTitle`)}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <div className="text-sm text-muted-foreground">{t(`${trBase}.loading`)}</div>
          ) : items.length ? (
            <div className="space-y-3">
              {items.map((r) => (
                <ReviewItem key={r.id} r={r} fromLabel={t(`${trBase}.from`)} />
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">{t(`${trBase}.empty`)}</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
