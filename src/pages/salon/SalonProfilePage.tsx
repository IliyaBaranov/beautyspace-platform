// SalonProfilePage.tsx
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { GalleryManager } from "@/components/gallery/GalleryManager";
import {
  apiProfileMe,
  apiProfileUpdate,
  apiUploadAvatar,
  type SalonProfile,
} from "@/api/profile";
import { getUser, setAuth } from "@/lib/auth";

export default function SalonProfilePage() {
  const { t } = useTranslation();
  const authUser = getUser();

  const tr = "workspace.workspaces.salonProfile";
  const roleFallback = "workspace.roles.fallback.salon";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [displayName, setDisplayName] = useState(authUser?.displayName || "");
  const [avatarUrl, setAvatarUrl] = useState(authUser?.avatarUrl || "");

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [profile, setProfile] = useState<SalonProfile>({
    salon_name: "",
    phone: "",
    address: "",
    city: "",
    description: "",
    website: "",
    rental_terms: "",
    inventory: [],
  });

  const [inventoryInput, setInventoryInput] = useState("");
  const inventoryList = useMemo(() => profile.inventory ?? [], [profile.inventory]);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiProfileMe("salon");

        const token = localStorage.getItem("bs_token") || "";
        setAuth(token, data.user);

        setDisplayName(data.user.displayName || "");
        setAvatarUrl(data.user.avatarUrl || "");

        setProfile({
          salon_name: data.profile?.salon_name ?? "",
          phone: data.profile?.phone ?? "",
          address: data.profile?.address ?? "",
          city: data.profile?.city ?? "",
          description: data.profile?.description ?? "",
          website: data.profile?.website ?? "",
          rental_terms: data.profile?.rental_terms ?? "",
          inventory: Array.isArray(data.profile?.inventory) ? data.profile.inventory : [],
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

  const onUploadAvatar = async () => {
    if (!avatarFile) return;

    setUploading(true);
    try {
      const newUrl = await apiUploadAvatar(avatarFile);

      setAvatarUrl(newUrl);

      const token = localStorage.getItem("bs_token") || "";
      const current = getUser();
      if (current) {
        setAuth(token, { ...current, avatarUrl: newUrl });
      }

      toast({ title: t(`${tr}.toasts.avatarUploaded`) });
      setAvatarFile(null);
    } catch (e: any) {
      toast({
        title: t(`${tr}.errors.uploadTitle`),
        description: e?.message || t(`${tr}.errors.uploadFailed`),
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const addInventory = () => {
    const v = inventoryInput.trim();
    if (!v) return;

    setProfile((p) => {
      const next = Array.from(new Set([...(p.inventory ?? []), v]));
      return { ...p, inventory: next };
    });

    setInventoryInput("");
  };

  const removeInventory = (v: string) => {
    setProfile((p) => ({ ...p, inventory: (p.inventory ?? []).filter((x) => x !== v) }));
  };

  const onSave = async () => {
    setSaving(true);
    try {
      await apiProfileUpdate({
        display_name: displayName,
        avatar_url: avatarUrl,
        salon_name: profile.salon_name || "",
        phone: profile.phone || "",
        address: profile.address || "",
        city: profile.city || "",
        description: profile.description || "",
        website: profile.website || "",
        rental_terms: profile.rental_terms || "",
        inventory: profile.inventory ?? [],
      });

      const data = await apiProfileMe("salon");
      const token = localStorage.getItem("bs_token") || "";
      setAuth(token, data.user);

      setDisplayName(data.user.displayName || "");
      setAvatarUrl(data.user.avatarUrl || "");

      toast({ title: t("common.saved") });
    } catch (e: any) {
      toast({
        title: t(`${tr}.errors.saveTitle`),
        description: e?.message || t(`${tr}.errors.saveFailed`),
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      userRole="salon"
      userName={displayName || authUser?.email || t(roleFallback)}
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-bold text-foreground">
            {t(`${tr}.title`)}
          </h1>
          <p className="text-muted-foreground mt-1">{t(`${tr}.subtitle`)}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t(`${tr}.sections.main`)}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label>{t(`${tr}.fields.displayName.label`)}</Label>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t(`${tr}.fields.displayName.placeholder`)}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t(`${tr}.fields.avatar.label`)}</Label>

              <div className="flex items-center gap-3">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="avatar"
                    className="h-14 w-14 rounded-full object-cover border"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-full bg-muted border" />
                )}

                <div className="flex flex-col gap-2">
                  <Input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                  />
                  <Button type="button" onClick={onUploadAvatar} disabled={!avatarFile || uploading}>
                    {uploading ? t("common.uploading") : t("common.upload")}
                  </Button>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">{t(`${tr}.fields.avatar.hint`)}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t(`${tr}.sections.data`)}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label>{t(`${tr}.fields.salonName.label`)}</Label>
              <Input
                value={profile.salon_name ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, salon_name: e.target.value }))}
                placeholder={t(`${tr}.fields.salonName.placeholder`)}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t(`${tr}.fields.phone.label`)}</Label>
              <Input
                value={profile.phone ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                placeholder={t(`${tr}.fields.phone.placeholder`)}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t(`${tr}.fields.website.label`)}</Label>
              <Input
                value={profile.website ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, website: e.target.value }))}
                placeholder={t(`${tr}.fields.website.placeholder`)}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t(`${tr}.fields.city.label`)}</Label>
              <Input
                value={profile.city ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}
                placeholder={t(`${tr}.fields.city.placeholder`)}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t(`${tr}.fields.address.label`)}</Label>
              <Input
                value={profile.address ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))}
                placeholder={t(`${tr}.fields.address.placeholder`)}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t(`${tr}.fields.description.label`)}</Label>
              <Textarea
                value={profile.description ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, description: e.target.value }))}
                placeholder={t(`${tr}.fields.description.placeholder`)}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t(`${tr}.fields.rentalTerms.label`)}</Label>
              <Textarea
                value={profile.rental_terms ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, rental_terms: e.target.value }))}
                placeholder={t(`${tr}.fields.rentalTerms.placeholder`)}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t(`${tr}.fields.inventory.label`)}</Label>
              <div className="flex gap-2">
                <Input
                  value={inventoryInput}
                  onChange={(e) => setInventoryInput(e.target.value)}
                  placeholder={t(`${tr}.fields.inventory.placeholder`)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addInventory();
                    }
                  }}
                />
                <Button type="button" onClick={addInventory} disabled={!inventoryInput.trim()}>
                  {t(`${tr}.fields.inventory.add`)}
                </Button>
              </div>

              {inventoryList.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {inventoryList.map((it) => (
                    <div
                      key={it}
                      className="flex items-center gap-2 rounded-full border px-3 py-1 text-sm bg-background"
                    >
                      <span>{it}</span>
                      <button
                        type="button"
                        className="text-muted-foreground hover:text-foreground"
                        onClick={() => removeInventory(it)}
                        aria-label={t(`${tr}.fields.inventory.removeAria`, { item: it })}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">{t(`${tr}.fields.inventory.empty`)}</p>
              )}
            </div>

            <Button onClick={onSave} disabled={loading || saving}>
              {saving ? t("common.saving") : t("common.save")}
            </Button>
          </CardContent>
        </Card>

        <GalleryManager type="salon" />
      </div>
    </DashboardLayout>
  );
}
