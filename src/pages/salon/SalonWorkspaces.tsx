// SalonWorkspacesPage.tsx
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import {
  apiWorkspaceRates,
  apiWorkspaceRatesSave,
  apiWorkspacesMeDelete,
  apiWorkspacesMeList,
  apiWorkspacesMeUpsert,
  type Workspace,
} from "@/api/workspaces";
import { getUser } from "@/lib/auth";
import type { WorkspaceRate, WorkspaceRateType } from "@/types/workspaceRate";

const defaultForm = (): Partial<Workspace> => ({
  title: "",
  description: "",
  currency: "EUR",
  seats: 1,
  amenities: [],
  is_active: 1,
});

type RatesMap = Partial<Record<WorkspaceRateType, WorkspaceRate>>;
const RATE_TYPES: WorkspaceRateType[] = ["hourly", "shift", "short_term", "long_term"];

export default function SalonWorkspacesPage() {
  const { t } = useTranslation();
  const authUser = getUser();

  const tr = "workspace.workspaces.salonWorkspaces";
  const trRates = "workspace.workspaces.workspaceRates";
  const roleFallback = "workspace.roles.fallback.salon";

  const [items, setItems] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingRates, setLoadingRates] = useState(false);

  const [form, setForm] = useState<Partial<Workspace>>(defaultForm());
  const [amenitiesText, setAmenitiesText] = useState("");
  const [rates, setRates] = useState<RatesMap>({});

  const isEdit = useMemo(() => !!form.id, [form.id]);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiWorkspacesMeList();
      setItems(data.items || []);
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.loadFailed`),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setForm(defaultForm());
    setAmenitiesText("");
    setRates({});
    setOpen(true);
  };

  const openEdit = async (ws: Workspace) => {
    setForm({ ...ws });
    setAmenitiesText((ws.amenities || []).join(", "));
    setOpen(true);

    setLoadingRates(true);
    try {
      const res = await apiWorkspaceRates(ws.id);
      const map: RatesMap = {};
      (res.items || []).forEach((r) => {
        map[r.rate_type] = r;
      });
      setRates(map);
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.loadRatesFailed`),
        variant: "destructive",
      });
      setRates({});
    } finally {
      setLoadingRates(false);
    }
  };

  const save = async () => {
    const title = (form.title || "").trim();
    if (!title) {
      toast({ title: t(`${tr}.errors.needTitle`), variant: "destructive" });
      return;
    }

    const amenities = amenitiesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const currency = (form.currency || "EUR").toUpperCase();
    const ratesArr: WorkspaceRate[] = RATE_TYPES
      .map((type) => rates[type])
      .filter(Boolean)
      .map((r) => ({
        rate_type: r!.rate_type,
        price: Number(r!.price || 0),
        currency: (r!.currency || currency).toUpperCase(),
      }));

    if (!ratesArr.length) {
      toast({
        title: t(`${tr}.errors.needRateType.title`),
        description: t(`${tr}.errors.needRateType.desc`),
        variant: "destructive",
      });
      return;
    }

    for (const r of ratesArr) {
      if (!Number.isFinite(r.price) || r.price <= 0) {
        toast({
          title: t(`${tr}.errors.badPrice.title`),
          description: t(`${tr}.errors.badPrice.desc`, {
            rate: t(`${trRates}.${r.rate_type}`),
          }),
          variant: "destructive",
        });
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        id: form.id,
        title,
        description: form.description ?? "",
        currency,
        seats: Number(form.seats || 1),
        amenities,
        is_active: Number(form.is_active ?? 1),
      };

      const wsRes = await apiWorkspacesMeUpsert(payload as any);
      const workspaceId = wsRes.id;

      await apiWorkspaceRatesSave(workspaceId, ratesArr);

      toast({ title: isEdit ? t("common.updated") : t("common.created") });
      setOpen(false);
      await load();
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.saveFailed`),
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await apiWorkspacesMeDelete(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
      toast({ title: t("common.deleted") });
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t(`${tr}.errors.deleteFailed`),
        variant: "destructive",
      });
    }
  };

  return (
    <DashboardLayout
      userRole="salon"
      userName={authUser?.displayName || authUser?.email || t(roleFallback)}
    >
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-bold text-foreground">
              {t(`${tr}.title`)}
            </h1>
            <p className="text-muted-foreground mt-1">{t(`${tr}.subtitle`)}</p>
          </div>

          <Button onClick={openCreate}>{t(`${tr}.add`)}</Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t(`${tr}.list.title`)}</CardTitle>
          </CardHeader>

          <CardContent className="space-y-3">
            {loading ? (
              <div className="text-sm text-muted-foreground">{t("common.loading")}</div>
            ) : items.length ? (
              <div className="space-y-3">
                {items.map((ws) => (
                  <div key={ws.id} className="border rounded-lg p-3 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="font-medium">{ws.title}</div>

                      {ws.description ? (
                        <div className="text-sm text-muted-foreground">{ws.description}</div>
                      ) : null}

                      <div className="text-xs text-muted-foreground">
                        {t(`${tr}.item.currency`)}: {ws.currency} · {t(`${tr}.item.seats`)}: {ws.seats} ·{" "}
                        {ws.is_active ? t(`${tr}.item.active`) : t(`${tr}.item.hidden`)}
                      </div>

                      {ws.amenities?.length ? (
                        <div className="text-xs text-muted-foreground">
                          {t(`${tr}.item.amenities`)}: {ws.amenities.join(", ")}
                        </div>
                      ) : null}
                    </div>

                    <div className="flex gap-2">
                      <Button variant="secondary" onClick={() => openEdit(ws)}>
                        {t(`${tr}.actions.edit`)}
                      </Button>
                      <Button variant="destructive" onClick={() => remove(ws.id)}>
                        {t(`${tr}.actions.delete`)}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">{t(`${tr}.list.empty`)}</div>
            )}
          </CardContent>
        </Card>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-[560px]">
            <DialogHeader>
              <DialogTitle>
                {isEdit ? t(`${tr}.dialog.editTitle`) : t(`${tr}.dialog.createTitle`)}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-3">
              <div className="space-y-1">
                <Label>{t(`${tr}.form.title`)}</Label>
                <Input
                  value={form.title || ""}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <Label>{t(`${tr}.form.description`)}</Label>
                <Textarea
                  value={form.description || ""}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>{t(`${tr}.form.rentTypes`)}</Label>
                {loadingRates ? (
                  <div className="text-sm text-muted-foreground">{t(`${tr}.form.loadingRates`)}</div>
                ) : (
                  <div className="space-y-2">
                    {RATE_TYPES.map((type) => {
                      const enabled = !!rates[type];
                      return (
                        <div key={type} className="flex items-center gap-3">
                          <Checkbox
                            checked={enabled}
                            onCheckedChange={(v) => {
                              const checked = Boolean(v);
                              setRates((p) => ({
                                ...p,
                                [type]: checked
                                  ? {
                                      rate_type: type,
                                      price: p[type]?.price ?? 0,
                                      currency: (p[type]?.currency ?? (form.currency || "EUR")).toUpperCase(),
                                    }
                                  : undefined,
                              }));
                            }}
                          />
                          <span className="w-32">{t(`${trRates}.${type}`)}</span>

                          {enabled ? (
                            <Input
                              type="number"
                              placeholder={t(`${tr}.form.pricePlaceholder`)}
                              value={rates[type]?.price ?? 0}
                              onChange={(e) =>
                                setRates((p) => ({
                                  ...p,
                                  [type]: {
                                    rate_type: type,
                                    currency: (p[type]?.currency ?? (form.currency || "EUR")).toUpperCase(),
                                    price: Number(e.target.value),
                                  },
                                }))
                              }
                            />
                          ) : (
                            <div className="text-sm text-muted-foreground">—</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>{t(`${tr}.form.currency`)}</Label>
                  <Input
                    value={form.currency || "EUR"}
                    onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
                  />
                </div>

                <div className="space-y-1">
                  <Label>{t(`${tr}.form.seats`)}</Label>
                  <Input
                    type="number"
                    value={form.seats ?? 1}
                    onChange={(e) => setForm((p) => ({ ...p, seats: Number(e.target.value) }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>{t(`${tr}.form.status`)}</Label>
                  <select
                    className="w-full h-10 border rounded-md px-3 bg-background"
                    value={Number(form.is_active ?? 1)}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        is_active: Number(e.target.value) as any,
                      }))
                    }
                  >
                    <option value={1}>{t(`${tr}.form.statusActive`)}</option>
                    <option value={0}>{t(`${tr}.form.statusHidden`)}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <Label>{t(`${tr}.form.amenities`)}</Label>
                <Input
                  value={amenitiesText}
                  onChange={(e) => setAmenitiesText(e.target.value)}
                  placeholder={t(`${tr}.form.amenitiesPlaceholder`)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t("common.cancel")}
              </Button>
              <Button onClick={save} disabled={saving}>
                {saving ? t("common.saving") : t("common.save")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
