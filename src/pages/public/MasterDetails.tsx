import { useParams, Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Phone, Mail, Instagram, Send, Briefcase, ArrowLeft } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RatingStars } from '@/components/ui/rating-stars';
import { ReviewCard } from '@/components/cards/ReviewCard';
import { apiPublicMasterGet, apiPublicMasterReviews } from '@/api/public';
import { getApiBase } from '@/api/http';
import type { Review } from '@/types';

type MasterDto = {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  city?: string | null;
  bio?: string | null;
  experience: number;
  rating: number;
  reviewsCount: number;
  avatar?: string | null;
  specialization: string[];
  instagram?: string | null;
  telegram?: string | null;
  portfolio: string[];
};

type ReviewDto = {
  id: number;
  rating: number;
  comment?: string | null;
  text?: string | null;
  created_at: string;
  author_id?: number;
  author_name?: string | null;
  author_avatar?: string | null;
};

type ApiOk<T> = { ok: true; data: T };

export default function MasterDetails() {
  const { t } = useTranslation();
  const { id } = useParams();
  const [master, setMaster] = useState<MasterDto | null>(null);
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

  const normalizeExternalUrl = (u?: string | null) => {
    const v = (u || '').trim();
    if (!v) return '';
    if (/^https?:\/\//i.test(v)) return v;
    return `https://${v.replace(/^\/+/, '')}`;
  };

  useEffect(() => {
    if (!id) return;

    setLoading(true);

    Promise.all([
      apiPublicMasterGet(id) as Promise<ApiOk<MasterDto>>,
      apiPublicMasterReviews(id) as Promise<ApiOk<ReviewDto[]>>,
    ])
      .then(([m, r]) => {
        setMaster(m.data);

        const mapped: Review[] = (r.data || []).map((x) => ({
          id: String(x.id),
          authorId: x.author_id != null ? String(x.author_id) : '',
          authorName: (x.author_name || t('common.user')).toString(),
          authorAvatar: absUrl(x.author_avatar) || '/placeholder.svg',
          targetId: String(id),
          targetType: 'master',
          rating: Number(x.rating || 0),
          text: (x.text ?? x.comment ?? '').toString(),
          createdAt: x.created_at,
        }));

        setReviews(mapped);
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

  if (!master) {
    return (
      <PageContainer>
        <div className="py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">{t('masterDetails.notFound.title')}</h1>
          <Link to="/masters">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('common.back')}
            </Button>
          </Link>
        </div>
      </PageContainer>
    );
  }

  const specs = Array.isArray(master.specialization) ? master.specialization : [];
  const portfolio = (Array.isArray(master.portfolio) ? master.portfolio : []).map((x) => absUrl(x)).filter(Boolean);

  const masterAvatar = absUrl(master.avatar) || '/placeholder.svg';
  const instagramUrl = normalizeExternalUrl(master.instagram);
  const telegramUrl = normalizeExternalUrl(master.telegram);

  return (
    <PageContainer>
      <div className="container mx-auto px-4 py-8">
        <Link
          to="/masters"
          className="inline-flex items-center gap-2 mb-6 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('masterDetails.backToList')}
        </Link>

        <div className="flex flex-col lg:flex-row gap-8 mb-8">
          <img
            src={masterAvatar}
            alt={master.name}
            className="w-40 h-40 lg:w-56 lg:h-56 rounded-2xl object-cover shadow-elevated mx-auto lg:mx-0"
          />

          <div className="flex-1 text-center lg:text-left">
            <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-3">
              {master.name}
            </h1>

            <div className="flex flex-wrap justify-center lg:justify-start gap-2 mb-4">
              {specs.map((s) => (
                <Badge key={s} variant="secondary" className="text-sm">
                  {s}
                </Badge>
              ))}
            </div>

            <div className="flex flex-wrap justify-center lg:justify-start items-center gap-4 text-muted-foreground mb-4">
              <div className="flex items-center gap-2">
                <RatingStars rating={Number(master.rating || 0)} showValue />
                <span className="text-sm">
                  ({Number(master.reviewsCount || 0)} {t('masterDetails.meta.reviews')})
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <Briefcase className="h-4 w-4" />
                <span className="text-sm">
                  {Number(master.experience || 0)} {t('masterDetails.meta.yearsExp')}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">{master.city}</span>
              </div>
            </div>

            <p className="text-muted-foreground leading-relaxed max-w-2xl mb-6">
              {master.bio}
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-3">
              {master.phone && (
                <Button variant="outline" className="gap-2" asChild>
                  <a href={`tel:${master.phone}`}>
                    <Phone className="h-4 w-4" />
                    {t('masterDetails.actions.call')}
                  </a>
                </Button>
              )}

              {master.email && (
                <Button variant="outline" className="gap-2" asChild>
                  <a href={`mailto:${master.email}`}>
                    <Mail className="h-4 w-4" />
                    {t('masterDetails.actions.write')}
                  </a>
                </Button>
              )}

              {!!instagramUrl && (
                <Button variant="outline" className="gap-2" asChild>
                  <a href={instagramUrl} target="_blank" rel="noreferrer">
                    <Instagram className="h-4 w-4" />
                    Instagram
                  </a>
                </Button>
              )}

              {!!telegramUrl && (
                <Button className="gap-2" asChild>
                  <a href={telegramUrl} target="_blank" rel="noreferrer">
                    <Send className="h-4 w-4" />
                    Telegram
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>

        <Tabs defaultValue="portfolio" className="space-y-6">
          <TabsList>
            <TabsTrigger value="portfolio">
              {t('masterDetails.tabs.portfolio')} ({portfolio.length})
            </TabsTrigger>
            <TabsTrigger value="reviews">
              {t('masterDetails.tabs.reviews')} ({reviews.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="portfolio">
            {portfolio.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {portfolio.map((img, index) => (
                  <div key={`${img}-${index}`} className="aspect-square rounded-xl overflow-hidden">
                    <img
                      src={img}
                      alt={t('masterDetails.portfolio.itemAlt', { index: index + 1 })}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">{t('masterDetails.portfolio.empty')}</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="reviews">
            {reviews.length > 0 ? (
              <div className="space-y-4 max-w-2xl">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">{t('masterDetails.reviews.empty')}</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </PageContainer>
  );
}
