// AdminSalons.tsx
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import { apiAdminUsersList, apiAdminUsersUpdate, type AdminUserRow } from "@/api/admin";

export default function AdminSalons() {
  const { t } = useTranslation();
  const tr = "workspace.admin.salons";

  const [q, setQ] = useState("");
  const [items, setItems] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiAdminUsersList({ q: q.trim(), role: "salon", limit: 100, offset: 0 });
      setItems(res.items);
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.load`),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const toggleActive = async (u: AdminUserRow) => {
    const next = u.is_active ? 0 : 1;
    try {
      await apiAdminUsersUpdate({ id: u.id, is_active: next as 0 | 1 });
      setItems((prev) => prev.map((x) => (x.id === u.id ? { ...x, is_active: next } : x)));
      toast({
        title: t("common.saved"),
        description: next ? t(`${tr}.toasts.activated`) : t(`${tr}.toasts.blocked`),
      });
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.update`),
        variant: "destructive",
      });
    }
  };

  return (
    <DashboardLayout userRole="admin" userName={t("workspace.admin.common.userName")}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-bold text-foreground">{t(`${tr}.title`)}</h1>
          <p className="text-muted-foreground mt-1">{t(`${tr}.subtitle`)}</p>
        </div>

        <Card>
          <CardHeader className="gap-3">
            <CardTitle>{t(`${tr}.search.title`)}</CardTitle>
            <div className="flex flex-col md:flex-row gap-3">
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(`${tr}.search.placeholder`)} />
              <Button variant="secondary" onClick={load}>
                {t(`${tr}.search.refresh`)}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground mb-3">
              {loading ? t("common.loading") : t(`${tr}.found`, { count: items.length })}
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t(`${tr}.table.id`)}</TableHead>
                  <TableHead>{t(`${tr}.table.salon`)}</TableHead>
                  <TableHead>{t(`${tr}.table.email`)}</TableHead>
                  <TableHead>{t(`${tr}.table.city`)}</TableHead>
                  <TableHead>{t(`${tr}.table.status`)}</TableHead>
                  <TableHead className="text-right">{t(`${tr}.table.actions`)}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>{u.id}</TableCell>
                    <TableCell className="max-w-[280px] truncate">{u.salon_name || u.display_name || "—"}</TableCell>
                    <TableCell className="max-w-[280px] truncate">{u.email}</TableCell>
                    <TableCell>{u.salon_city || "—"}</TableCell>
                    <TableCell>
                      {u.is_active ? (
                        <Badge>{t("workspace.admin.common.status.active")}</Badge>
                      ) : (
                        <Badge variant="secondary">{t("workspace.admin.common.status.blocked")}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant={u.is_active ? "destructive" : "default"} onClick={() => toggleActive(u)}>
                        {u.is_active ? t(`${tr}.actions.block`) : t(`${tr}.actions.activate`)}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
