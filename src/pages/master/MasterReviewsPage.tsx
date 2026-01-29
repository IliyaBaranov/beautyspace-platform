import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ReviewsPage } from "@/components/reviews/ReviewsPage";
import { apiProfileMe } from "@/api/profile";
import { getUser, setAuth } from "@/lib/auth";
import { toast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

export default function MasterReviewsPage() {
  const { t } = useTranslation();
  const authUser = getUser();

  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState(
    authUser?.displayName || authUser?.email || t("workspace.roles.fallback.master")
  );
  const [targetId, setTargetId] = useState<number>(authUser?.id ?? 0);

  useEffect(() => {
    (async () => {
      try {
        const me = await apiProfileMe("master");
        const token = localStorage.getItem("bs_token") || "";
        setAuth(token, me.user);

        setDisplayName(me.user.displayName || me.user.email || t("workspace.roles.fallback.master"));
        setTargetId(me.user.id);
      } catch (e: any) {
        toast({
          title: t("common.error"),
          description: e?.message || t("workspace.workspaces.masterReviews.errors.loadFailed"),
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <DashboardLayout userRole="master" userName={displayName}>
        <div className="text-muted-foreground">{t("common.loading")}</div>
      </DashboardLayout>
    );
  }

  if (!targetId) {
    return (
      <DashboardLayout userRole="master" userName={displayName}>
        <div className="text-muted-foreground">{t("common.noUserData")}</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="master" userName={displayName}>
      <ReviewsPage
        title={t("workspace.workspaces.masterReviews.title")}
        targetType="master"
        targetId={targetId}
      />
    </DashboardLayout>
  );
}
