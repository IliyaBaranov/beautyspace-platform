import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import {
  apiGalleryDelete,
  apiGalleryMe,
  apiGalleryUpload,
  apiGalleryReorder,
  type GalleryItem,
} from "@/api/gallery";
import { useTranslation } from "react-i18next";

export function GalleryManager({ type }: { type: "master" | "salon" }) {
  const { t } = useTranslation();

  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  const [dragId, setDragId] = useState<number | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);

  const ids = useMemo(() => items.map((x) => x.id), [items]);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiGalleryMe(type);
      setItems(data.items || []);
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t("workspace.errors.loadFailed"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const persistOrder = async (nextItems: GalleryItem[]) => {
    const order = nextItems.map((x) => x.id);
    setSavingOrder(true);
    try {
      await apiGalleryReorder(type, order);
      toast({ title: t("workspace.gallery.toasts.orderSaved") });
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t("workspace.errors.orderSaveFailed"),
        variant: "destructive",
      });
      await load(); // откат на серверный порядок
    } finally {
      setSavingOrder(false);
    }
  };

  const onUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    try {
      await apiGalleryUpload(type, files);
      setFiles([]);
      await load();
      toast({ title: t("workspace.gallery.toasts.photosUploaded") });
    } catch (e: any) {
      toast({
        title: t("workspace.errors.uploadTitle"),
        description: e?.message || t("workspace.errors.uploadFailed"),
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const onDelete = async (id: number) => {
    try {
      await apiGalleryDelete(type, id);
      const next = items.filter((x) => x.id !== id);
      setItems(next);
      // после удаления сохраним порядок, чтобы не было дыр
      if (next.length) await persistOrder(next);
      toast({ title: t("common.deleted") });
    } catch (e: any) {
      toast({
        title: t("common.error"),
        description: e?.message || t("workspace.errors.deleteFailed"),
        variant: "destructive",
      });
    }
  };

  const moveItem = (fromId: number, toId: number) => {
    if (fromId === toId) return items;
    const fromIndex = items.findIndex((x) => x.id === fromId);
    const toIndex = items.findIndex((x) => x.id === toId);
    if (fromIndex < 0 || toIndex < 0) return items;

    const next = [...items];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    return next;
  };

  const onMakeCover = async (id: number) => {
    const current = items;
    const idx = current.findIndex((x) => x.id === id);
    if (idx <= 0) return;

    const next = [...current];
    const [picked] = next.splice(idx, 1);
    next.unshift(picked);

    setItems(next);
    await persistOrder(next);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle>{t("workspace.gallery.title")}</CardTitle>
        <div className="text-xs text-muted-foreground">
          {savingOrder ? t("workspace.gallery.savingOrder") : ""}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-col gap-2">
          <Input
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
          />
          <Button type="button" onClick={onUpload} disabled={!files.length || uploading}>
            {uploading ? t("common.uploading") : t("workspace.gallery.uploadCta")}
          </Button>
          <p className="text-xs text-muted-foreground">{t("workspace.gallery.hint")}</p>
        </div>

        {loading ? (
          <div className="text-sm text-muted-foreground">{t("common.loading")}</div>
        ) : items.length ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {items.map((it, index) => (
              <div
                key={it.id}
                className={[
                  "relative group border rounded-lg overflow-hidden bg-background",
                  dragId === it.id ? "opacity-60" : "",
                ].join(" ")}
                draggable
                onDragStart={() => setDragId(it.id)}
                onDragEnd={() => setDragId(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={async (e) => {
                  e.preventDefault();
                  if (!dragId) return;
                  const next = moveItem(dragId, it.id);
                  setDragId(null);
                  setItems(next);
                  await persistOrder(next);
                }}
              >
                <img src={it.image_url} alt="" className="w-full h-40 object-cover" />

                {index === 0 && (
                  <div className="absolute left-2 top-2 text-xs px-2 py-1 rounded bg-black/70 text-white">
                    {t("workspace.gallery.cover")}
                  </div>
                )}

                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-end justify-between gap-2 p-2">
                  <div className="flex gap-2">
                    {index !== 0 && (
                      <Button size="sm" variant="secondary" onClick={() => onMakeCover(it.id)}>
                        {t("workspace.gallery.makeCover")}
                      </Button>
                    )}
                    <Button size="sm" variant="destructive" onClick={() => onDelete(it.id)}>
                      {t("common.delete")}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">{t("workspace.gallery.empty")}</div>
        )}
      </CardContent>
    </Card>
  );
}
