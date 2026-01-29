// SalonReviewsPage.tsx
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ReviewsPage } from "@/components/reviews/ReviewsPage";
import { apiProfileMe } from "@/api/profile";
import { getUser, setAuth } from "@/lib/auth";
import { toast } from "@/hooks/use-toast";

export default function SalonReviewsPage() {
  const { t } = useTranslation();
  const authUser = getUser();

  const tr = "workspace.workspaces.salonReviews";
  const roleFallback = "workspace.roles.fallback.salon";

  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState(
    authUser?.displayName || authUser?.email || t(roleFallback)
  );
  const [targetId, setTargetId] = useState<number>(authUser?.id ?? 0);

  useEffect(() => {
    (async () => {
      try {
        const me = await apiProfileMe("salon");
        const token = localStorage.getItem("bs_token") || "";
        setAuth(token, me.user);

        setDisplayName(me.user.displayName || me.user.email || t(roleFallback));
        setTargetId(me.user.id);
      } catch (e: any) {
        toast({
          title: t("common.error"),
          description: e?.message || t(`${tr}.errors.loadFailed`),
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    })();
  }, [t]);

  if (loading) {
    return (
      <DashboardLayout userRole="salon" userName={displayName}>
        <div className="text-muted-foreground">{t("common.loading")}</div>
      </DashboardLayout>
    );
  }

  if (!targetId) {
    return (
      <DashboardLayout userRole="salon" userName={displayName}>
        <div className="text-muted-foreground">{t("common.noUserData")}</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="salon" userName={displayName}>
      <ReviewsPage title={t(`${tr}.title`)} targetType="salon" targetId={targetId} />
    </DashboardLayout>
  );
}
