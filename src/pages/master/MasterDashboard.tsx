import { useEffect, useMemo, useState } from "react";
import { Star, MessageSquare } from "lucide-react";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiMasterStats } from "@/api/stats";
import { apiProfileMe } from "@/api/profile";
import { getUser, setAuth } from "@/lib/auth";
import { toast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

export default function MasterDashboard() {
  const { t, i18n } = useTranslation();
  const authUser = getUser();

  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState(
    authUser?.displayName || authUser?.email || t("workspace.roles.fallback.master")
  );

  const [stats, setStats] = useState({
    avg_rating: 0,
    reviews_count: 0,
  });

  const fallbackName = t("workspace.roles.fallback.master");
  const hasRealName =
    !!displayName && displayName.trim() !== "" && displayName.trim() !== fallbackName;

  const welcomeText = loading
    ? t("common.loading")
    : hasRealName
      ? t("workspace.workspaces.masterDashboard.welcome", { name: displayName })
      : t("workspace.workspaces.masterDashboard.welcomeNoName");

  useEffect(() => {
    (async () => {
      try {
        const me = await apiProfileMe("master");
        const token = localStorage.getItem("bs_token") || "";
        setAuth(token, me.user);
        setDisplayName(
          me.user.displayName || me.user.email || t("workspace.roles.fallback.master")
        );

        const s = await apiMasterStats();
        setStats({
          avg_rating: s.avg_rating ?? 0,
          reviews_count: s.reviews_count ?? 0,
        });
      } catch (e: any) {
        toast({
          title: t("common.error"),
          description: e?.message || t("workspace.workspaces.masterDashboard.errors.loadFailed"),
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const numberLocale =
    i18n.language === "ru" ? "ru-RU" : i18n.language === "et" ? "et-EE" : "en-US";

  const cards = useMemo(
    () => [
      {
        key: "avg",
        title: t("workspace.workspaces.masterDashboard.cards.avgRating"),
        value: stats.avg_rating ? stats.avg_rating.toFixed(1) : "0.0",
        icon: Star,
      },
      {
        key: "reviews",
        title: t("workspace.workspaces.masterDashboard.cards.reviews"),
        value: Number(stats.reviews_count || 0).toLocaleString(numberLocale),
        icon: MessageSquare,
      },
    ],
    [stats.avg_rating, stats.reviews_count, t, numberLocale]
  );

  return (
    <DashboardLayout userRole="master" userName={displayName}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-bold text-foreground">
            {t("workspace.workspaces.masterDashboard.title")}
          </h1>
          <p className="text-muted-foreground mt-1">{welcomeText}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((stat) => (
            <Card key={stat.key}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("workspace.workspaces.masterDashboard.latestActions.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              {loading
                ? t("common.loading")
                : t("workspace.workspaces.masterDashboard.latestActions.placeholder")}
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
