// AdminDashboard.tsx
import { useEffect, useState } from "react";
import { Users, Building2, Scissors, AlertCircle, BarChart3 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { apiAdminStats, type AdminStats } from "@/api/admin";

export default function AdminDashboard() {
  const { t } = useTranslation();
  const tr = "workspace.admin.dashboard";

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiAdminStats();
      // apiAdminStats returns {ok:true,...}
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { ok, ...rest } = res as any;
      setStats(rest as AdminStats);
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.loadStats`),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cards = [
    { title: t(`${tr}.cards.usersTotal`), value: stats?.users_total ?? "—", icon: Users },
    { title: t(`${tr}.cards.salonsTotal`), value: stats?.salons_total ?? "—", icon: Building2 },
    { title: t(`${tr}.cards.mastersTotal`), value: stats?.masters_total ?? "—", icon: Scissors },
    { title: t(`${tr}.cards.pendingModeration`), value: stats?.reviews_pending ?? "—", icon: AlertCircle },
  ];

  return (
    <DashboardLayout userRole="admin" userName={t(`${tr}.userName`)}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-bold text-foreground">
            {t(`${tr}.title`)}
          </h1>
          <p className="text-muted-foreground mt-1">{t(`${tr}.subtitle`)}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t(`${tr}.activeUsers.title`)}
              </CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.users_active ?? "—"}</div>
              <div className="text-sm text-muted-foreground mt-1">
                {t(`${tr}.activeUsers.new`, {
                  n7: stats?.new_users_7d ?? "—",
                  n30: stats?.new_users_30d ?? "—",
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t(`${tr}.workspaces.title`)}
              </CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.workspaces_total ?? "—"}</div>
              <div className="text-sm text-muted-foreground mt-1">
                {t(`${tr}.workspaces.active`, { active: stats?.workspaces_active ?? "—" })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="text-sm text-muted-foreground">{loading ? t("common.loading") : ""}</div>
      </div>
    </DashboardLayout>
  );
}
