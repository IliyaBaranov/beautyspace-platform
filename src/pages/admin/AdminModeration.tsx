// AdminModeration.tsx
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import {
  apiAdminReviewsList,
  apiAdminReviewModerate,
  apiAdminWorkspacesList,
  apiAdminWorkspacesUpdate,
  apiAdminQualityReport,
  type AdminReviewRow,
  type AdminWorkspaceRow,
} from "@/api/admin";

export default function AdminModeration() {
  const { t } = useTranslation();
  const tr = "workspace.admin.moderation";

  const [tab, setTab] = useState<"reviews" | "workspaces" | "quality">("reviews");

  // Reviews
  const [reviewItems, setReviewItems] = useState<AdminReviewRow[]>([]);
  const [reviewLoading, setReviewLoading] = useState(false);

  // Workspaces
  const [wq, setWq] = useState("");
  const [workspaceItems, setWorkspaceItems] = useState<AdminWorkspaceRow[]>([]);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);

  // Quality
  const [quality, setQuality] = useState<any | null>(null);
  const [qualityLoading, setQualityLoading] = useState(false);

  const wsParams = useMemo(() => ({ q: wq.trim(), limit: 100, offset: 0 }), [wq]);

  const loadReviews = async () => {
    setReviewLoading(true);
    try {
      const res = await apiAdminReviewsList({ status: "pending", limit: 100, offset: 0 });
      setReviewItems(res.items);
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.loadReviews`),
        variant: "destructive",
      });
    } finally {
      setReviewLoading(false);
    }
  };

  const loadWorkspaces = async () => {
    setWorkspaceLoading(true);
    try {
      const res = await apiAdminWorkspacesList(wsParams);
      setWorkspaceItems(res.items);
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.loadWorkspaces`),
        variant: "destructive",
      });
    } finally {
      setWorkspaceLoading(false);
    }
  };

  const loadQuality = async () => {
    setQualityLoading(true);
    try {
      const res = await apiAdminQualityReport();
      setQuality(res);
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.loadQuality`),
        variant: "destructive",
      });
    } finally {
      setQualityLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tab === "workspaces") loadWorkspaces();
    if (tab === "quality") loadQuality();
    if (tab === "reviews") loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, wsParams]);

  const moderateReview = async (id: number, action: "approve" | "reject") => {
    try {
      await apiAdminReviewModerate({ id, action });
      setReviewItems((prev) => prev.filter((r) => r.id !== id));
      toast({
        title: t("common.saved"),
        description: action === "approve" ? t(`${tr}.toasts.reviewApproved`) : t(`${tr}.toasts.reviewRejected`),
      });
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.actionFailed`),
        variant: "destructive",
      });
    }
  };

  const toggleWorkspace = async (w: AdminWorkspaceRow) => {
    const next = w.is_active ? 0 : 1;
    try {
      await apiAdminWorkspacesUpdate({ id: w.id, is_active: next as 0 | 1 });
      setWorkspaceItems((prev) => prev.map((x) => (x.id === w.id ? { ...x, is_active: next } : x)));
      toast({
        title: t("common.saved"),
        description: next ? t(`${tr}.toasts.workspaceEnabled`) : t(`${tr}.toasts.workspaceHidden`),
      });
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.updateWorkspace`),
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

        <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
          <TabsList>
            <TabsTrigger value="reviews">{t(`${tr}.tabs.reviews`)}</TabsTrigger>
            <TabsTrigger value="workspaces">{t(`${tr}.tabs.workspaces`)}</TabsTrigger>
            <TabsTrigger value="quality">{t(`${tr}.tabs.quality`)}</TabsTrigger>
          </TabsList>

          <TabsContent value="reviews">
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>{t(`${tr}.reviews.title`)}</CardTitle>
                <Button variant="secondary" onClick={loadReviews}>
                  {t(`${tr}.common.refresh`)}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground mb-3">
                  {reviewLoading ? t("common.loading") : t(`${tr}.reviews.pending`, { count: reviewItems.length })}
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t(`${tr}.table.id`)}</TableHead>
                      <TableHead>{t(`${tr}.reviews.table.author`)}</TableHead>
                      <TableHead>{t(`${tr}.reviews.table.target`)}</TableHead>
                      <TableHead>{t(`${tr}.reviews.table.rating`)}</TableHead>
                      <TableHead>{t(`${tr}.reviews.table.comment`)}</TableHead>
                      <TableHead className="text-right">{t(`${tr}.table.actions`)}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reviewItems.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>{r.id}</TableCell>
                        <TableCell className="text-xs">
                          <div className="font-medium">{r.author_display_name || r.author_email || `#${r.author_id}`}</div>
                          <div className="text-muted-foreground">{r.author_type}</div>
                        </TableCell>
                        <TableCell className="text-xs">
                          <div className="font-medium">{r.target_display_name || r.target_email || `#${r.target_id}`}</div>
                          <div className="text-muted-foreground">{r.target_type}</div>
                        </TableCell>
                        <TableCell>
                          <Badge>{r.rating}/5</Badge>
                        </TableCell>
                        <TableCell className="max-w-[420px] truncate">{r.comment}</TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button size="sm" onClick={() => moderateReview(r.id, "approve")}>
                            {t(`${tr}.actions.approve`)}
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => moderateReview(r.id, "reject")}>
                            {t(`${tr}.actions.reject`)}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="workspaces">
            <Card>
              <CardHeader className="gap-3">
                <CardTitle>{t(`${tr}.workspaces.title`)}</CardTitle>
                <div className="flex flex-col md:flex-row gap-3">
                  <Input value={wq} onChange={(e) => setWq(e.target.value)} placeholder={t(`${tr}.workspaces.searchPlaceholder`)} />
                  <Button variant="secondary" onClick={loadWorkspaces}>
                    {t(`${tr}.common.refresh`)}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground mb-3">
                  {workspaceLoading ? t("common.loading") : t(`${tr}.workspaces.found`, { count: workspaceItems.length })}
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t(`${tr}.table.id`)}</TableHead>
                      <TableHead>{t(`${tr}.workspaces.table.salon`)}</TableHead>
                      <TableHead>{t(`${tr}.workspaces.table.city`)}</TableHead>
                      <TableHead>{t(`${tr}.workspaces.table.title`)}</TableHead>
                      <TableHead>{t(`${tr}.workspaces.table.status`)}</TableHead>
                      <TableHead className="text-right">{t(`${tr}.table.actions`)}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {workspaceItems.map((w) => (
                      <TableRow key={w.id}>
                        <TableCell>{w.id}</TableCell>
                        <TableCell className="text-xs">
                          <div className="font-medium">{w.salon_name}</div>
                          <div className="text-muted-foreground">#{w.salon_id}</div>
                        </TableCell>
                        <TableCell>{w.city || "—"}</TableCell>
                        <TableCell className="max-w-[360px] truncate">{w.title}</TableCell>
                        <TableCell>
                          {w.is_active ? <Badge>{t("workspace.admin.common.status.active")}</Badge> : <Badge variant="secondary">{t("workspace.admin.common.status.hidden")}</Badge>}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant={w.is_active ? "destructive" : "default"} onClick={() => toggleWorkspace(w)}>
                            {w.is_active ? t(`${tr}.actions.hide`) : t(`${tr}.actions.show`)}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="quality">
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>{t(`${tr}.quality.title`)}</CardTitle>
                <Button variant="secondary" onClick={loadQuality}>
                  {t(`${tr}.common.refresh`)}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground mb-4">
                  {qualityLoading ? t("common.loading") : t(`${tr}.quality.subtitle`)}
                </div>

                {quality && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm text-muted-foreground">{t(`${tr}.quality.cards.mastersIncomplete`)}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{quality.counts?.masters_incomplete ?? 0}</div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm text-muted-foreground">{t(`${tr}.quality.cards.salonsIncomplete`)}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{quality.counts?.salons_incomplete ?? 0}</div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm text-muted-foreground">{t(`${tr}.quality.cards.workspacesIncomplete`)}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{quality.counts?.workspaces_incomplete ?? 0}</div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {quality && (
                  <div className="mt-6 space-y-4">
                    <div>
                      <div className="font-medium">{t(`${tr}.quality.topProblemsTitle`)}</div>
                      <div className="text-sm text-muted-foreground">{t(`${tr}.quality.topProblemsHint`)}</div>
                    </div>

                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t(`${tr}.quality.table.type`)}</TableHead>
                          <TableHead>{t(`${tr}.table.id`)}</TableHead>
                          <TableHead>{t(`${tr}.quality.table.name`)}</TableHead>
                          <TableHead>{t(`${tr}.quality.table.issues`)}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(quality.masters_incomplete || []).slice(0, 10).map((x: any) => (
                          <TableRow key={`m-${x.id}`}>
                            <TableCell>{t(`${tr}.quality.types.master`)}</TableCell>
                            <TableCell>{x.id}</TableCell>
                            <TableCell className="max-w-[360px] truncate">{x.display_name || x.email}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">{(x.issues || []).join(", ")}</TableCell>
                          </TableRow>
                        ))}
                        {(quality.salons_incomplete || []).slice(0, 10).map((x: any) => (
                          <TableRow key={`s-${x.id}`}>
                            <TableCell>{t(`${tr}.quality.types.salon`)}</TableCell>
                            <TableCell>{x.id}</TableCell>
                            <TableCell className="max-w-[360px] truncate">{x.salon_name || x.email}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">{(x.issues || []).join(", ")}</TableCell>
                          </TableRow>
                        ))}
                        {(quality.workspaces_incomplete || []).slice(0, 10).map((x: any) => (
                          <TableRow key={`w-${x.id}`}>
                            <TableCell>{t(`${tr}.quality.types.workspace`)}</TableCell>
                            <TableCell>{x.id}</TableCell>
                            <TableCell className="max-w-[360px] truncate">{x.title || `#${x.id}`}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">{(x.issues || []).join(", ")}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
