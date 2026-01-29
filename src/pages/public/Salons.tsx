import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Seo } from '@/components/seo/Seo';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SalonCard } from '@/components/cards/SalonCard';
import type { Salon } from '@/types';
import { apiPublicSalonsFilters, apiPublicSalonsList } from '@/api/public';

type CityValue = string;

export default function Salons() {
  const { t } = useTranslation();

  const [filters, setFilters] = useState<{ cities: string[]; districts: string[] } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiPublicSalonsFilters();
        if (!cancelled && res?.ok) setFilters({ cities: res.cities || [], districts: res.districts || [] });
      } catch {
        // ignore: fall back to default hardcoded options
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const fallbackCities = useMemo(() => ['Москва', 'Санкт-Петербург', 'Краснодар', 'Екатеринбург', 'Новосибирск'], []);

  type Option = { value: string; label: string };

  const cities: Option[] = useMemo(() => {
    const list = (filters?.cities?.length ? filters.cities : fallbackCities)
      .filter((x) => typeof x === "string" && x.trim().length);

    return [
      { value: "all", label: t("salons.filters.city.all") },
      ...list.map((c) => ({ value: c, label: c })),
    ];
  }, [filters, fallbackCities, t]);

  const [searchQuery, setSearchQuery] = useState('');
  const [city, setCity] = useState<CityValue>('all');

  const [items, setItems] = useState<Salon[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const queryForApi = useMemo(() => searchQuery.trim(), [searchQuery]);

  useEffect(() => {
    let cancelled = false;
    const tm = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiPublicSalonsList({
          q: queryForApi,
          city: city === 'all' ? undefined : city,
          limit: 50,
          offset: 0,
        });

        const mapped: Salon[] = data.map((s) => ({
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

        if (!cancelled) setItems(mapped);
      } catch (e: any) {
        if (!cancelled) setError(e?.message || t('common.loadError'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(tm);
    };
  }, [queryForApi, city, t]);

  const filteredSalons = items;

  return (
    <>
      <Seo title={t('seo.salons.title')} description={t('seo.salons.description')} />
      <PageContainer>
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
              {t('salons.title')}
            </h1>
            <p className="text-muted-foreground mt-2">{t('salons.subtitle')}</p>
          </div>

          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder={t('salons.search.placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={city} onValueChange={(v) => setCity(v as CityValue)}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {cities.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Results */}
          <div className="mb-6">
            <p className="text-sm text-muted-foreground">
              {loading ? (
                <>{t('common.loading')}</>
              ) : (
                <>
                  {t('salons.results.found')}{' '}
                  <span className="font-medium text-foreground">{filteredSalons.length}</span>{' '}
                  {t('salons.results.count')}
                </>
              )}
            </p>

            {error && <p className="text-sm text-destructive mt-2">{error}</p>}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSalons.map((salon) => (
              <SalonCard key={salon.id} salon={salon} />
            ))}
          </div>

          {!loading && filteredSalons.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">{t('salons.results.empty')}</p>
            </div>
          )}
        </div>
      </PageContainer>
    </>
  );
}
