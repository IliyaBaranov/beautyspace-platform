import { useParams, Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Phone, Mail, Globe, Grid3X3, ArrowLeft } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GallerySlider } from '@/components/ui/gallery-slider';
import { RatingStars } from '@/components/ui/rating-stars';
import { WorkspaceCard } from '@/components/cards/WorkspaceCard';
import { ReviewCard } from '@/components/cards/ReviewCard';
import { apiPublicSalonGet, apiPublicSalonReviews, apiPublicSalonWorkspaces } from '@/api/public';
import { getApiBase } from '@/api/http';
import type { Review, Salon, Workspace } from '@/types';

export default function SalonDetails() {
  const { t } = useTranslation();
  const { id } = useParams();
  const [salon, setSalon] = useState<Salon | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const apiOrigin = useMemo(() => {
    try {
      return new URL(getApiBase()).origin;
    } catch {
      return '';
    }
  }, []);

  const absUrl = (u?: string | null) => {
    const v = (u || '').trim();
    if (!v) return '';
    if (/^https?:\/\//i.test(v)) return v;
    if (v.startsWith('/')) return `${apiOrigin}${v}`;
    return `${apiOrigin}/${v}`;
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    Promise.all([
      apiPublicSalonGet(id) as Promise<{ ok: true; data: any }>,
      apiPublicSalonWorkspaces(id) as Promise<{ ok: true; items: any[] }>,
      apiPublicSalonReviews(id) as Promise<{ ok: true; data: any[] }>,
    ])
      .then(([s, w, r]) => {
        const sd = s.data || {};
        const mappedSalon: Salon = {
          id: String(sd.id || id),
          ownerId: String(sd.ownerId || sd.id || id),
          name: String(sd.name || ''),
          description: String(sd.description || ''),
          address: String(sd.address || ''),
          city: String(sd.city || ''),
          phone: String(sd.phone || ''),
          email: String(sd.email || ''),
          website: sd.website ? String(sd.website) : undefined,
          gallery: (Array.isArray(sd.gallery) && sd.gallery.length ? sd.gallery : ['/placeholder.svg']).map(absUrl),
          rating: Number(sd.rating || 0),
          reviewsCount: Number(sd.reviewsCount || 0),
          workspacesCount: Number(sd.workspacesCount || 0),
          amenities: Array.isArray(sd.amenities) ? sd.amenities : [],
        };
        setSalon(mappedSalon);

        const mappedWorkspaces: Workspace[] = (w.items || []).map((x) => ({
          id: String(x.id),
          salonId: String(x.salonId || id),
          salonName: String(x.salonName || mappedSalon.name),
          title: String(x.title || ''),
          description: String(x.description || ''),
          type: (x.type || 'universal'),
          rentalType: (x.rentalType || 'hourly'),
          price: Number(x.price || 0),
          priceUnit: (x.priceUnit || 'hour') as any,
          images: (Array.isArray(x.images) && x.images.length ? x.images : ['/placeholder.svg']).map(absUrl),
          amenities: Array.isArray(x.amenities) ? x.amenities : [],
          available: x.available !== false,
          city: String(x.city || mappedSalon.city || ''),
        }));
        setWorkspaces(mappedWorkspaces);

        const mappedReviews: Review[] = (r.data || []).map((x) => ({
          id: String(x.id),
          authorId: x.author_id != null ? String(x.author_id) : '',
          authorName: String(x.author_name || t('common.user')),
          authorAvatar: absUrl(x.author_avatar) || '/placeholder.svg',
          targetId: String(id),
          targetType: 'salon',
          rating: Number(x.rating || 0),
          text: String(x.text ?? x.comment ?? ''),
          createdAt: String(x.created_at || ''),
        }));
        setReviews(mappedReviews);
      })
      .finally(() => setLoading(false));
  }, [id, t]);

  if (loading) {
    return (
      <PageContainer>
        <div className="py-16 text-center">{t('common.loading')}</div>
      </PageContainer>
    );
  }

  if (!salon) {
    return (
      <PageContainer>
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="font-display text-2xl font-bold mb-4">{t('salonDetails.notFound.title')}</h1>
          <Link to="/salons">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('salonDetails.notFound.back')}
            </Button>
          </Link>
        </div>
      </PageContainer>
    );
  }

  const salonWorkspaces = workspaces;
  const salonReviews = reviews;

  return (
    <PageContainer>
      <div className="container mx-auto px-4 py-8">
        <Link
          to="/salons"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('salonDetails.backToList')}
        </Link>

        <GallerySlider images={salon.gallery} alt={salon.name} className="mb-8" aspectClassName="aspect-[21/9]" />

        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">
          <div>
            <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-3">
              {salon.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">
                  {salon.address}, {salon.city}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <RatingStars rating={salon.rating} showValue />
                <span className="text-sm">
                  ({salon.reviewsCount} {t('salonDetails.meta.reviews')})
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <Grid3X3 className="h-4 w-4" />
                <span className="text-sm">
                  {salon.workspacesCount} {t('salonDetails.meta.workspaces')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" className="gap-2" asChild>
              <a href={salon.phone ? `tel:${salon.phone}` : undefined}>
                <Phone className="h-4 w-4" />
                {t('salonDetails.actions.call')}
              </a>
            </Button>

            <Button className="gap-2" asChild>
              <a href={salon.email ? `mailto:${salon.email}` : undefined}>
                <Mail className="h-4 w-4" />
                {t('salonDetails.actions.write')}
              </a>
            </Button>
          </div>
        </div>

        <Tabs defaultValue="about" className="space-y-6">
          <TabsList>
            <TabsTrigger value="about">{t('salonDetails.tabs.about')}</TabsTrigger>
            <TabsTrigger value="workspaces">
              {t('salonDetails.tabs.workspaces')} ({salonWorkspaces.length})
            </TabsTrigger>
            <TabsTrigger value="reviews">
              {t('salonDetails.tabs.reviews')} ({salonReviews.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="about" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                    {t('salonDetails.about.descriptionTitle')}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">{salon.description}</p>
                </div>

                <div>
                  <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                    {t('salonDetails.about.amenitiesTitle')}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {salon.amenities.map((amenity) => (
                      <Badge key={amenity} variant="secondary">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-xl p-6 shadow-card h-fit">
                <h3 className="font-display text-lg font-semibold text-foreground mb-4">
                  {t('salonDetails.about.contactsTitle')}
                </h3>

                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-primary" />
                    <a href={`tel:${salon.phone}`} className="text-sm hover:text-primary">
                      {salon.phone}
                    </a>
                  </div>

                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-primary" />
                    <a href={`mailto:${salon.email}`} className="text-sm hover:text-primary">
                      {salon.email}
                    </a>
                  </div>

                  {salon.website && (
                    <div className="flex items-center gap-3">
                      <Globe className="h-5 w-5 text-primary" />
                      <a href={salon.website} target="_blank" rel="noopener" className="text-sm hover:text-primary">
                        {salon.website.replace('https://', '')}
                      </a>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <span className="text-sm">
                      {salon.address}, {salon.city}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="workspaces">
            {salonWorkspaces.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {salonWorkspaces.map((workspace) => (
                  <WorkspaceCard key={workspace.id} workspace={workspace} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">{t('salonDetails.workspaces.empty')}</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="reviews">
            {salonReviews.length > 0 ? (
              <div className="space-y-4 max-w-2xl">
                {salonReviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">{t('salonDetails.reviews.empty')}</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </PageContainer>
  );
}
