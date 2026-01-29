// SalonDashboard.tsx
import { useEffect, useState } from "react";
import { Users, Grid3X3, Star, MessageSquare } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiSalonStats } from "@/api/stats";
import { apiProfileMe } from "@/api/profile";
import { getUser, setAuth } from "@/lib/auth";
import { toast } from "@/hooks/use-toast";

export default function SalonDashboard() {
  const { t } = useTranslation();
  const authUser = getUser();

  const tr = "workspace.workspaces.salonDashboard";
  const roleFallback = "workspace.roles.fallback.salon";

  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState(
    authUser?.displayName || authUser?.email || t(roleFallback)
  );

  const [stats, setStats] = useState({
    workspaces: 0,
    active_workspaces: 0,
    avg_rating: 0,
    reviews_count: 0,
  });

  useEffect(() => {
    (async () => {
      try {
        const me = await apiProfileMe("salon");
        const token = localStorage.getItem("bs_token") || "";
        setAuth(token, me.user);
        setDisplayName(me.user.displayName || me.user.email || t(roleFallback));

        const s = await apiSalonStats();
        setStats({
          workspaces: s.workspaces ?? 0,
          active_workspaces: s.active_workspaces ?? 0,
          avg_rating: s.avg_rating ?? 0,
          reviews_count: s.reviews_count ?? 0,
        });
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

  const cards = [
    {
      title: t(`${tr}.cards.workspaces`),
      value: (stats.workspaces ?? 0).toLocaleString(),
      icon: Grid3X3,
    },
    {
      title: t(`${tr}.cards.activeWorkspaces`),
      value: (stats.active_workspaces ?? 0).toLocaleString(),
      icon: Users,
    },
    {
      title: t(`${tr}.cards.avgRating`),
      value: stats.avg_rating ? stats.avg_rating.toFixed(1) : "0.0",
      icon: Star,
    },
    {
      title: t(`${tr}.cards.reviews`),
      value: (stats.reviews_count ?? 0).toLocaleString(),
      icon: MessageSquare,
    },
  ];

  return (
    <DashboardLayout userRole="salon" userName={displayName}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-bold text-foreground">
            {t(`${tr}.title`)}
          </h1>
          <p className="text-muted-foreground mt-1">
            {loading ? t("common.loading") : t(`${tr}.subtitle`)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((stat) => (
            <Card key={stat.title}>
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
            <CardTitle>{t(`${tr}.activity.title`)}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              {loading ? t("common.loading") : t(`${tr}.activity.placeholder`)}
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
