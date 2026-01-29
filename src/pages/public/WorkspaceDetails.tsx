import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Check, X, MapPin, Clock, Building2 } from "lucide-react";

import { PageContainer } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GallerySlider } from "@/components/ui/gallery-slider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiPublicSalonGet, apiPublicSalonWorkspaces } from "@/api/public";
import { getApiBase } from "@/api/http";
import type { Salon, Workspace, WorkspaceType, RentalType } from "@/types";

const currencyLabels: Record<string, string> = {
  EUR: "€",
  USD: "$",
  GBP: "£",
  RUB: "₽",
};

// i18n locale for number formatting
const numberLocaleByLang: Record<string, string> = {
  ru: "ru-RU",
  en: "en-US",
  et: "et-EE",
};

type PricingOption = {
  rentalType: RentalType;
  price: number;
  priceUnit: Workspace["priceUnit"];
  currency?: string;
};

export default function WorkspaceDetails() {
  const { t, i18n } = useTranslation();
  const { salonId, workspaceId } = useParams();

  const [salon, setSalon] = useState<Salon | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [pricing, setPricing] = useState<PricingOption | null>(null);
  const [loading, setLoading] = useState(true);

  const numberLocale = numberLocaleByLang[i18n.language] ?? "en-US";

  const apiOrigin = useMemo(() => {
    try {
      return new URL(getApiBase()).origin;
    } catch {
      return "";
    }
  }, []);

  const absUrl = (u?: string | null) => {
    const v = (u || "").trim();
    if (!v) return "";
    if (/^https?:\/\//i.test(v)) return v;
    if (v.startsWith("/")) return `${apiOrigin}${v}`;
    return `${apiOrigin}/${v}`;
  };

  useEffect(() => {
    if (!salonId || !workspaceId) return;
    setLoading(true);

    Promise.all([
      apiPublicSalonGet(salonId) as Promise<{ ok: true; data: any }>,
      apiPublicSalonWorkspaces(salonId) as Promise<{ ok: true; items: any[] }>,
    ])
      .then(([s, w]) => {
        const sd = s.data || {};
        const mappedSalon: Salon = {
          id: String(sd.id || salonId),
          ownerId: String(sd.ownerId || sd.id || salonId),
          name: String(sd.name || ""),
          description: String(sd.description || ""),
          address: String(sd.address || ""),
          city: String(sd.city || ""),
          phone: String(sd.phone || ""),
          email: String(sd.email || ""),
          website: sd.website ? String(sd.website) : undefined,
          gallery: (Array.isArray(sd.gallery) && sd.gallery.length
            ? sd.gallery
            : ["/placeholder.svg"]
          ).map(absUrl),
          rating: Number(sd.rating || 0),
          reviewsCount: Number(sd.reviewsCount || 0),
          workspacesCount: Number(sd.workspacesCount || 0),
          amenities: Array.isArray(sd.amenities) ? sd.amenities : [],
        };
        setSalon(mappedSalon);

        const mappedWorkspaces: Workspace[] = (w.items || []).map((x) => {
          const ws: any = {
            id: String(x.id),
            salonId: String(x.salonId || salonId),
            salonName: String(x.salonName || mappedSalon.name),
            title: String(x.title || ""),
            description: String(x.description || ""),
            type: x.type || "universal",
            rentalType: x.rentalType || "hourly",
            price: Number(x.price || 0),
            priceUnit: (x.priceUnit || "hour") as any,
            images: (Array.isArray(x.images) && x.images.length
              ? x.images
              : ["/placeholder.svg"]
            ).map(absUrl),
            amenities: Array.isArray(x.amenities) ? x.amenities : [],
            available: x.available !== false,
            city: String(x.city || mappedSalon.city || ""),
            currency: x.currency, // если приходит
            // Варианты оплаты (если приходят)
            pricingOptions: Array.isArray(x.pricingOptions) ? x.pricingOptions : undefined,
          };
          return ws as Workspace;
        });

        const found =
          mappedWorkspaces.find((ws) => String(ws.id) === String(workspaceId)) ||
          null;
        setWorkspace(found);

        // выставляем активный тариф
        if (found) {
          const opts = (found as any)?.pricingOptions as PricingOption[] | undefined;
          if (opts && opts.length > 0) {
            const first = opts[0];
            setPricing({
              rentalType: first.rentalType,
              price: Number(first.price ?? found.price ?? 0),
              priceUnit: (first.priceUnit ?? found.priceUnit) as any,
              currency: first.currency ?? (found as any).currency,
            });
          } else {
            setPricing({
              rentalType: (found.rentalType as RentalType) ?? "hourly",
              price: Number(found.price ?? 0),
              priceUnit: found.priceUnit,
              currency: (found as any).currency,
            });
          }
        } else {
          setPricing(null);
        }
      })
      .finally(() => setLoading(false));
  }, [salonId, workspaceId]);

  if (loading) {
    return (
      <PageContainer>
        <div className="py-16 text-center">{t("common.loading")}</div>
      </PageContainer>
    );
  }

  if (!salon || !workspace) {
    return (
      <PageContainer>
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="font-display text-2xl font-bold mb-4">
            {t("workspaceDetails.notFound.title")}
          </h1>
          <Link to={salonId ? `/salons/${salonId}` : "/salons"}>
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("workspaceDetails.notFound.back")}
            </Button>
          </Link>
        </div>
      </PageContainer>
    );
  }

  const typeLabel = t(`workspace.types.${workspace.type as WorkspaceType}`);

  const activeRentalType = (pricing?.rentalType ?? (workspace.rentalType as RentalType)) as RentalType;
  const activePriceUnit = (pricing?.priceUnit ?? workspace.priceUnit) as any;

  const rentalLabel = t(`workspace.rentalTypes.${activeRentalType}`);
  const unitLabel = t(`workspace.priceUnits.${activePriceUnit}`);

  const pricingOptions = (workspace as any)?.pricingOptions as PricingOption[] | undefined;
  const hasMultiplePricing = Array.isArray(pricingOptions) && pricingOptions.length > 1;

  const shownPrice = Number(pricing?.price ?? workspace.price ?? 0);
  const shownCurrency = (pricing?.currency ?? (workspace as any).currency) as any;

  return (
    <PageContainer>
      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Link to={`/salons/${salon.id}`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t("workspaceDetails.backToSalon")}
              </Button>
            </Link>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Building2 className="h-4 w-4" />
              <Link to={`/salons/${salon.id}`} className="hover:underline">
                {salon.name}
              </Link>
            </div>
          </div>

          {workspace.available ? (
            <Badge className="bg-green-500/90 text-white">
              <Check className="h-3 w-3 mr-1" />
              {t("workspace.availability.free")}
            </Badge>
          ) : (
            <Badge variant="destructive">
              <X className="h-3 w-3 mr-1" />
              {t("workspace.availability.busy")}
            </Badge>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <GallerySlider
              images={salon.gallery}
              alt={salon.name}
              aspectClassName="aspect-[16/10]"
              className="rounded-xl overflow-hidden shadow-card"
            />

            <div className="bg-card rounded-xl p-6 shadow-card space-y-4">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="font-display text-2xl font-bold text-foreground">
                    {workspace.title}
                  </h1>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant="secondary">{typeLabel}</Badge>

                    {hasMultiplePricing ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Badge
                            variant="outline"
                            className="flex items-center gap-1.5 cursor-pointer select-none"
                          >
                            <Clock className="h-3.5 w-3.5" />
                            {rentalLabel}
                          </Badge>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="start">
                          {pricingOptions!.map((opt, idx) => {
                            const label = t(`workspace.rentalTypes.${opt.rentalType}`);
                            const isActive =
                              pricing?.rentalType === opt.rentalType &&
                              pricing?.priceUnit === opt.priceUnit &&
                              Number(pricing?.price) === Number(opt.price);

                            return (
                              <DropdownMenuItem
                                key={`${opt.rentalType}-${String(opt.priceUnit)}-${idx}`}
                                onClick={() =>
                                  setPricing({
                                    rentalType: opt.rentalType,
                                    price: Number(opt.price ?? 0),
                                    priceUnit: opt.priceUnit,
                                    currency: opt.currency ?? (workspace as any).currency,
                                  })
                                }
                                className="flex items-center justify-between gap-3"
                              >
                                <span>{label}</span>
                                {isActive ? <Check className="h-4 w-4" /> : null}
                              </DropdownMenuItem>
                            );
                          })}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : (
                      <Badge variant="outline" className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {rentalLabel}
                      </Badge>
                    )}

                    <Badge variant="outline" className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {workspace.city}
                    </Badge>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-3xl font-semibold text-foreground">
                    {shownPrice.toLocaleString(numberLocale)}{" "}
                    {currencyLabels[shownCurrency] || "₽"}
                    <span className="text-muted-foreground text-base font-normal ml-1">
                      {unitLabel}
                    </span>
                  </div>

                  <Button className="mt-3" disabled={!workspace.available}>
                    {t("workspace.cta.book")}
                  </Button>
                </div>
              </div>

              {workspace.description && (
                <div>
                  <h2 className="font-display text-lg font-semibold text-foreground mb-2">
                    {t("workspaceDetails.sections.about")}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {workspace.description}
                  </p>
                </div>
              )}

              {Array.isArray(workspace.amenities) && workspace.amenities.length > 0 && (
                <div>
                  <h2 className="font-display text-lg font-semibold text-foreground mb-2">
                    {t("workspaceDetails.sections.amenities")}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {workspace.amenities.map((a) => (
                      <Badge key={a} variant="secondary">
                        {a}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-6">
            <div className="bg-card rounded-xl p-6 shadow-card space-y-3">
              <h3 className="font-display text-lg font-semibold text-foreground">
                {t("workspaceDetails.salonCard.title")}
              </h3>

              <div className="text-sm text-muted-foreground">
                <div className="font-medium text-foreground">{salon.name}</div>
                <div className="mt-1">
                  {salon.address}, {salon.city}
                </div>
              </div>

              <Link to={`/salons/${salon.id}`}>
                <Button variant="outline" className="w-full">
                  {t("workspaceDetails.salonCard.openSalon")}
                </Button>
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </PageContainer>
  );
}
