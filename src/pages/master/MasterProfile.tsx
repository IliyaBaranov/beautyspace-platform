import { useEffect, useState } from "react";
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
  type MasterProfile,
} from "@/api/profile";
import { getUser, setAuth } from "@/lib/auth";
import { useTranslation } from "react-i18next";

export default function MasterProfilePage() {
  const { t } = useTranslation();
  const authUser = getUser();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [displayName, setDisplayName] = useState(authUser?.displayName || "");
  const [avatarUrl, setAvatarUrl] = useState(authUser?.avatarUrl || "");

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [profile, setProfile] = useState<MasterProfile>({
    phone: "",
    city: "",
    bio: "",
    specialties: "",
    experience_years: null,
    instagram: "",
    facebook: "",
  });

  useEffect(() => {
    (async () => {
      try {
        const data = await apiProfileMe("master");

        const token = localStorage.getItem("bs_token") || "";
        setAuth(token, data.user);

        setDisplayName(data.user.displayName || "");
        setAvatarUrl(data.user.avatarUrl || "");
        setProfile(data.profile as MasterProfile);
      } catch (e: any) {
        toast({
          title: t("common.error"),
          description: e?.message || t("workspace.workspaces.masterProfile.errors.loadFailed"),
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

      toast({ title: t("workspace.workspaces.masterProfile.toasts.avatarUploaded") });
      setAvatarFile(null);
    } catch (e: any) {
      toast({
        title: t("workspace.workspaces.masterProfile.errors.avatarUploadTitle"),
        description: e?.message || t("workspace.workspaces.masterProfile.errors.avatarUploadFailed"),
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const onSave = async () => {
    setSaving(true);
    try {
      await apiProfileUpdate({
        display_name: displayName,
        avatar_url: avatarUrl,
        phone: profile.phone || "",
        city: profile.city || "",
        bio: profile.bio || "",
        specialties: profile.specialties || "",
        experience_years: profile.experience_years ?? null,
        instagram: profile.instagram || "",
        facebook: profile.facebook || "",
      });

      const data = await apiProfileMe("master");
      const token = localStorage.getItem("bs_token") || "";
      setAuth(token, data.user);

      setDisplayName(data.user.displayName || "");
      setAvatarUrl(data.user.avatarUrl || "");

      toast({ title: t("common.saved") });
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t("workspace.workspaces.masterProfile.errors.saveFailed"),
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      userRole="master"
      userName={
        displayName || authUser?.email || t("workspace.roles.fallback.master")
      }
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-bold text-foreground">
            {t("workspace.workspaces.masterProfile.title")}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t("workspace.workspaces.masterProfile.subtitle")}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("workspace.workspaces.masterProfile.sections.basic")}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label>{t("workspace.workspaces.masterProfile.form.displayName")}</Label>
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </div>

            <div className="grid gap-2">
              <Label>{t("workspace.workspaces.masterProfile.form.avatar")}</Label>

              <div className="flex items-center gap-3">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={t("workspace.workspaces.masterProfile.form.avatarAlt")}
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

              <p className="text-xs text-muted-foreground">
                {t("workspace.workspaces.masterProfile.form.avatarHint")}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("workspace.workspaces.masterProfile.sections.contacts")}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label>{t("workspace.workspaces.masterProfile.form.phone")}</Label>
              <Input
                value={profile.phone ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t("workspace.workspaces.masterProfile.form.city")}</Label>
              <Input
                value={profile.city ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t("workspace.workspaces.masterProfile.form.experienceYears")}</Label>
              <Input
                type="number"
                min={0}
                max={80}
                value={profile.experience_years ?? ""}
                onChange={(e) => {
                  const v = e.target.value;
                  setProfile((p) => ({
                    ...p,
                    experience_years: v === "" ? null : Math.max(0, Math.min(80, Number(v))),
                  }));
                }}
                placeholder={t("workspace.workspaces.masterProfile.form.experiencePlaceholder")}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t("workspace.workspaces.masterProfile.form.specialties")}</Label>
              <Input
                value={profile.specialties ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, specialties: e.target.value }))}
                placeholder={t("workspace.workspaces.masterProfile.form.specialtiesPlaceholder")}
              />
              <p className="text-xs text-muted-foreground">
                {t("workspace.workspaces.masterProfile.form.specialtiesHint")}
              </p>
            </div>

            <div className="grid gap-2">
              <Label>{t("workspace.workspaces.masterProfile.form.about")}</Label>
              <Textarea
                value={profile.bio ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t("workspace.workspaces.masterProfile.form.instagram")}</Label>
              <Input
                value={profile.instagram ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, instagram: e.target.value }))}
                placeholder={t("workspace.workspaces.masterProfile.form.instagramPlaceholder")}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t("workspace.workspaces.masterProfile.form.facebook")}</Label>
              <Input
                value={profile.facebook ?? ""}
                onChange={(e) => setProfile((p) => ({ ...p, facebook: e.target.value }))}
                placeholder={t("workspace.workspaces.masterProfile.form.facebookPlaceholder")}
              />
            </div>

            <Button onClick={onSave} disabled={loading || saving}>
              {saving ? t("common.saving") : t("common.save")}
            </Button>
          </CardContent>
        </Card>

        <GalleryManager type="master" />
      </div>
    </DashboardLayout>
  );
}
