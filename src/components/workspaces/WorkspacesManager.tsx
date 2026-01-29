import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { apiWorkspacesMeDelete, apiWorkspacesMeList, apiWorkspacesMeUpsert, type Workspace } from "@/api/workspaces";
import { useTranslation } from "react-i18next";

const defaultForm = (): Partial<Workspace> => ({
  title: "",
  description: "",
  price_per_hour: null,
  currency: "EUR",
  seats: 1,
  amenities: [],
  is_active: 1,
});

export function WorkspacesManager() {
  const { t, i18n } = useTranslation();

  const [items, setItems] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<Workspace>>(defaultForm());
  const [amenitiesText, setAmenitiesText] = useState("");

  const isEdit = useMemo(() => !!form.id, [form.id]);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiWorkspacesMeList();
      setItems(data.items || []);
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t("workspaces.errors.loadFailed"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    const f = defaultForm();
    setForm(f);
    setAmenitiesText("");
    setOpen(true);
  };

  const openEdit = (ws: Workspace) => {
    setForm({ ...ws });
    setAmenitiesText((ws.amenities || []).join(", "));
    setOpen(true);
  };

  const save = async () => {
    const title = (form.title || "").trim();
    if (!title) {
      toast({ title: t("workspaces.errors.titleRequired"), variant: "destructive" });
      return;
    }

    const amenities = amenitiesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      const payload = {
        id: form.id,
        title,
        description: form.description ?? "",
        price_per_hour:
          form.price_per_hour === null || form.price_per_hour === undefined || form.price_per_hour === ("" as any)
            ? null
            : Number(form.price_per_hour),
        currency: form.currency || "EUR",
        seats: Number(form.seats || 1),
        amenities,
        is_active: Number(form.is_active ?? 1),
      };

      await apiWorkspacesMeUpsert(payload as any);
      toast({ title: isEdit ? t("common.updated") : t("common.created") });
      setOpen(false);
      await load();
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t("workspaces.errors.saveFailed"),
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
        description: e?.message || t("workspaces.errors.deleteFailed"),
        variant: "destructive",
      });
    }
  };

  // локаль для чисел/денег (минимально)
  const numberLocale = i18n.language === "ru" ? "ru-RU" : i18n.language === "et" ? "et-EE" : "en-US";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{t("workspaces.title")}</CardTitle>
        <Button onClick={openCreate}>{t("common.add")}</Button>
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

                  {ws.description ? <div className="text-sm text-muted-foreground">{ws.description}</div> : null}

                  <div className="text-xs text-muted-foreground">
                    {ws.price_per_hour != null
                      ? t("workspaces.meta.pricePerHour", {
                          price: Number(ws.price_per_hour).toLocaleString(numberLocale),
                          currency: ws.currency,
                        })
                      : t("workspaces.meta.priceNotSet")}
                    {" · "}
                    {t("workspaces.meta.seats", { count: ws.seats })}
                    {" · "}
                    {ws.is_active ? t("workspaces.status.active") : t("workspaces.status.hidden")}
                  </div>

                  {ws.amenities?.length ? (
                    <div className="text-xs text-muted-foreground">
                      {t("workspaces.meta.amenities")}: {ws.amenities.join(", ")}
                    </div>
                  ) : null}
                </div>

                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => openEdit(ws)}>
                    {t("common.edit")}
                  </Button>
                  <Button variant="destructive" onClick={() => remove(ws.id)}>
                    {t("common.delete")}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">{t("workspaces.empty")}</div>
        )}
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle>{isEdit ? t("workspaces.dialog.editTitle") : t("workspaces.dialog.createTitle")}</DialogTitle>
          </DialogHeader>

          <div className="space-y-3">
            <div className="space-y-1">
              <Label>{t("workspaces.form.title")}</Label>
              <Input value={form.title || ""} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
            </div>

            <div className="space-y-1">
              <Label>{t("workspaces.form.description")}</Label>
              <Textarea
                value={form.description || ""}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>{t("workspaces.form.pricePerHour")}</Label>
                <Input
                  type="number"
                  value={form.price_per_hour ?? ""}
                  onChange={(e) => setForm((p) => ({ ...p, price_per_hour: e.target.value as any }))}
                />
              </div>

              <div className="space-y-1">
                <Label>{t("workspaces.form.currency")}</Label>
                <Input value={form.currency || "EUR"} onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>{t("workspaces.form.seats")}</Label>
                <Input
                  type="number"
                  value={form.seats ?? 1}
                  onChange={(e) => setForm((p) => ({ ...p, seats: Number(e.target.value) }))}
                />
              </div>

              <div className="space-y-1">
                <Label>{t("workspaces.form.status")}</Label>
                <select
                  className="w-full h-10 border rounded-md px-3 bg-background"
                  value={Number(form.is_active ?? 1)}
                  onChange={(e) => setForm((p) => ({ ...p, is_active: Number(e.target.value) as any }))}
                >
                  <option value={1}>{t("workspaces.status.active")}</option>
                  <option value={0}>{t("workspaces.status.hidden")}</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <Label>{t("workspaces.form.amenities")}</Label>
              <Input
                value={amenitiesText}
                onChange={(e) => setAmenitiesText(e.target.value)}
                placeholder={t("workspaces.form.amenitiesPlaceholder")}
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
    </Card>
  );
}
