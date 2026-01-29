import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { Search, ArrowRight, MapPin, Users, Building2 } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SalonCard } from '@/components/cards/SalonCard';
import { WorkspaceCard } from '@/components/cards/WorkspaceCard';
import { apiPublicWorkspacesSearch, apiPublicSalonsList } from '@/api/public';
import type { Salon } from '@/types';
import { Seo } from '@/components/seo/Seo';
import { useTranslation } from 'react-i18next';

export default function Home() {
  const { t } = useTranslation();
  const [featured, setFeatured] = useState<any[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(false);
  const [topSalons, setTopSalons] = useState<Salon[]>([]);

  const stats = useMemo(
    () => [
      { icon: Building2, value: '500+', label: t('home.stats.salons') },
      { icon: Users, value: '2,000+', label: t('home.stats.masters') },
      { icon: MapPin, value: '50+', label: t('home.stats.cities') },
    ],
    [t]
  );

  const howItWorks = useMemo(
    () => [
      { step: '01', title: t('home.how.steps.1.title'), desc: t('home.how.steps.1.desc') },
      { step: '02', title: t('home.how.steps.2.title'), desc: t('home.how.steps.2.desc') },
      { step: '03', title: t('home.how.steps.3.title'), desc: t('home.how.steps.3.desc') },
    ],
    [t]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingFeatured(true);
      try {
        const res = await apiPublicWorkspacesSearch({ sort: 'newest', limit: 6, offset: 0 });
        if (!cancelled) setFeatured(res.items || []);
      } catch {
        if (!cancelled) setFeatured([]);
      } finally {
        if (!cancelled) setLoadingFeatured(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiPublicSalonsList({ limit: 3, offset: 0, city: 'Все города' })
      .then((items) => {
        const mapped: Salon[] = items.map((s) => ({
          id: s.id,
          ownerId: s.ownerId,
          name: s.name,
          description: s.description || '',
          address: s.address || '',
          city: s.city || '',
          phone: s.phone || '',
          email: s.email || '',
          website: s.website || undefined,
          gallery: (Array.isArray(s.gallery) && s.gallery.length ? s.gallery : ['/placeholder.svg']),
          rating: Number(s.rating || 0),
          reviewsCount: Number(s.reviewsCount || 0),
          workspacesCount: Number(s.workspacesCount || 0),
          amenities: Array.isArray(s.amenities) ? s.amenities : [],
        }));
        if (!cancelled) setTopSalons(mapped);
      })
      .catch(() => {
        if (!cancelled) setTopSalons([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Seo title={t('seo.home.title')} description={t('seo.home.description')} />
      <PageContainer>
        {/* Hero Section */}
        <section className="gradient-hero py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground animate-fade-in">
                {t('home.hero.title.prefix')}{' '}
                <span className="text-gradient">{t('home.hero.title.highlight')}</span>{' '}
                {t('home.hero.title.suffix')}
              </h1>

              <p className="text-lg text-muted-foreground animate-slide-up">
                {t('home.hero.subtitle')}
              </p>

              {/* Search Bar */}
              <div className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto animate-slide-up">
                <div className="flex-1 relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder={t('home.search.placeholder')}
                    className="pl-10 h-12 bg-background"
                  />
                </div>
                <Link to="/catalog">
                  <Button size="lg" className="h-12 px-6 w-full sm:w-auto">
                    <Search className="h-5 w-5 mr-2" />
                    {t('home.search.button')}
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className="flex justify-center gap-8 lg:gap-16 pt-8">
                {stats.map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <stat.icon className="h-5 w-5 text-primary" />
                      <span className="font-display text-2xl lg:text-3xl font-bold text-foreground">
                        {stat.value}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-16 lg:py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
                {t('home.how.title')}
              </h2>
              <p className="text-muted-foreground mt-2">{t('home.how.subtitle')}</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {howItWorks.map((item) => (
                <div key={item.step} className="text-center">
                  <div className="h-16 w-16 rounded-full gradient-primary flex items-center justify-center mx-auto mb-4">
                    <span className="text-primary-foreground font-display text-xl font-bold">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Workspaces */}
        <section className="py-16 lg:py-20 bg-secondary/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
                  {t('home.workspaces.title')}
                </h2>
                <p className="text-muted-foreground mt-1">{t('home.workspaces.subtitle')}</p>
              </div>
              <Link to="/catalog">
                <Button variant="ghost" className="gap-2">
                  {t('home.workspaces.all')} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loadingFeatured ? (
                <div className="text-sm text-muted-foreground">{t('common.loading')}</div>
              ) : (
                featured.map((workspace) => (
                  <WorkspaceCard key={workspace.id} workspace={workspace as any} />
                ))
              )}
            </div>
          </div>
        </section>

        {/* Featured Salons */}
        <section className="py-16 lg:py-20">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
                  {t('home.salons.title')}
                </h2>
                <p className="text-muted-foreground mt-1">{t('home.salons.subtitle')}</p>
              </div>
              <Link to="/salons">
                <Button variant="ghost" className="gap-2">
                  {t('home.salons.all')} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {topSalons.map((salon) => (
                <SalonCard key={salon.id} salon={salon} />
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 lg:py-20 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4">
              {t('home.cta.title')}
            </h2>
            <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
              {t('home.cta.subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                  {t('home.cta.primary')}
                </Button>
              </Link>
              <Link to="/catalog">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                  {t('home.cta.secondary')}
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </PageContainer>
    </>
  );
}
