// AdminUsers.tsx
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import { apiAdminUsersList, apiAdminUsersUpdate, type AdminUserRow } from "@/api/admin";

export default function AdminUsers() {
  const { t } = useTranslation();
  const tr = "workspace.admin.users";

  const [q, setQ] = useState("");
  const [role, setRole] = useState<string>("all");
  const [active, setActive] = useState<string>("all");
  const [items, setItems] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(false);

  const params = useMemo(() => {
    const out: any = { q: q.trim() };
    if (role !== "all") out.role = role;
    if (active !== "all") out.is_active = active === "active" ? "1" : "0";
    out.limit = 100;
    out.offset = 0;
    return out;
  }, [q, role, active]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiAdminUsersList(params);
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
  }, [params]);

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

  const changeRole = async (u: AdminUserRow, nextRole: "master" | "salon" | "admin") => {
    try {
      await apiAdminUsersUpdate({ id: u.id, role: nextRole });
      setItems((prev) => prev.map((x) => (x.id === u.id ? { ...x, role: nextRole } : x)));
      toast({
        title: t("common.saved"),
        description: t(`${tr}.toasts.roleChanged`, { role: t(`workspace.admin.common.roles.${nextRole}`) }),
      });
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.updateRole`),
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
            <CardTitle>{t(`${tr}.filters.title`)}</CardTitle>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(`${tr}.filters.searchPlaceholder`)} />

              <Select value={role} onValueChange={setRole}>
                <SelectTrigger>
                  <SelectValue placeholder={t(`${tr}.filters.rolePlaceholder`)} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t(`${tr}.filters.roles.all`)}</SelectItem>
                  <SelectItem value="master">{t(`workspace.admin.common.roles.master`)}</SelectItem>
                  <SelectItem value="salon">{t(`workspace.admin.common.roles.salon`)}</SelectItem>
                  <SelectItem value="admin">{t(`workspace.admin.common.roles.admin`)}</SelectItem>
                </SelectContent>
              </Select>

              <Select value={active} onValueChange={setActive}>
                <SelectTrigger>
                  <SelectValue placeholder={t(`${tr}.filters.statusPlaceholder`)} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t(`${tr}.filters.status.all`)}</SelectItem>
                  <SelectItem value="active">{t("workspace.admin.common.status.active")}</SelectItem>
                  <SelectItem value="blocked">{t("workspace.admin.common.status.blocked")}</SelectItem>
                </SelectContent>
              </Select>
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
                  <TableHead>{t(`${tr}.table.email`)}</TableHead>
                  <TableHead>{t(`${tr}.table.role`)}</TableHead>
                  <TableHead>{t(`${tr}.table.status`)}</TableHead>
                  <TableHead>{t(`${tr}.table.profile`)}</TableHead>
                  <TableHead className="text-right">{t(`${tr}.table.actions`)}</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {items.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>{u.id}</TableCell>
                    <TableCell className="max-w-[280px] truncate">{u.email}</TableCell>

                    <TableCell>
                      <Select value={u.role} onValueChange={(v) => changeRole(u, v as any)}>
                        <SelectTrigger className="w-[140px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="master">{t(`workspace.admin.common.roles.master`)}</SelectItem>
                          <SelectItem value="salon">{t(`workspace.admin.common.roles.salon`)}</SelectItem>
                          <SelectItem value="admin">{t(`workspace.admin.common.roles.admin`)}</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>

                    <TableCell>
                      {u.is_active ? (
                        <Badge>{t("workspace.admin.common.status.active")}</Badge>
                      ) : (
                        <Badge variant="secondary">{t("workspace.admin.common.status.blocked")}</Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-xs text-muted-foreground">
                      {u.role === "master" && (
                        <div>
                          {u.master_city ? t(`${tr}.profile.masterCity`, { city: u.master_city }) : "—"}
                          {u.master_phone ? t(`${tr}.profile.masterPhone`, { phone: u.master_phone }) : ""}
                        </div>
                      )}
                      {u.role === "salon" && (
                        <div>
                          {u.salon_name ? u.salon_name : "—"}
                          {u.salon_city ? t(`${tr}.profile.salonCity`, { city: u.salon_city }) : ""}
                        </div>
                      )}
                      {u.role === "admin" && <div>—</div>}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button variant={u.is_active ? "destructive" : "default"} size="sm" onClick={() => toggleActive(u)}>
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
