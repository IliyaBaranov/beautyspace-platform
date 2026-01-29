import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Seo } from '@/components/seo/Seo';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MasterCard } from '@/components/cards/MasterCard';
import type { Master } from '@/types';
import { apiPublicMastersFilters, apiPublicMastersList } from '@/api/public';

type CityValue = string;

type SpecValue = string;

export default function Masters() {
  const { t } = useTranslation();

  const [filters, setFilters] = useState<{ cities: string[]; specializations: string[] } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiPublicMastersFilters();
        if (!cancelled && res?.ok) setFilters({ cities: res.cities || [], specializations: res.specializations || [] });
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
      { value: "all", label: t("masters.filters.city.all") },
      ...list.map((c) => ({ value: c, label: c })),
    ];
  }, [filters, fallbackCities, t]);

  const specLabels = useMemo(() => ({
    colorist: t('masters.spec.colorist'),
    haircuts: t('masters.spec.haircuts'),
    manicure: t('masters.spec.manicure'),
    makeup: t('masters.spec.makeup'),
    brows: t('masters.spec.brows'),
    massage: t('masters.spec.massage'),
    cosmetology: t('masters.spec.cosmetology'),
  }), [t]);

  const fallbackSpecs = useMemo(() => ['colorist', 'haircuts', 'manicure', 'makeup', 'brows', 'massage', 'cosmetology'], []);

  const specializations: Option[] = useMemo(() => {
    const list = (filters?.specializations?.length ? filters.specializations : fallbackSpecs)
      .filter((x) => typeof x === "string" && x.trim().length);
  
    return [
      { value: "all", label: t("masters.filters.spec.all") },
      ...list.map((s) => ({ value: s, label: specLabels[s] || s })),
    ];
  }, [filters, fallbackSpecs, specLabels, t]);

  const [searchQuery, setSearchQuery] = useState('');
  const [city, setCity] = useState<CityValue>('all');
  const [specialization, setSpecialization] = useState<SpecValue>('all');

  const [items, setItems] = useState<Master[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const queryForApi = useMemo(() => searchQuery.trim(), [searchQuery]);

  useEffect(() => {
    let cancelled = false;
    const tm = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiPublicMastersList({
          q: queryForApi,
          city: city === 'all' ? undefined : city,
          specialization: specialization === 'all' ? undefined : specialization,
          limit: 50,
          offset: 0
        });

        const mapped: Master[] = data.map((m) => ({
          id: m.id,
          userId: m.id,
          name: m.name,
          avatar: m.avatar_url || '/placeholder.svg',
          specialization: m.specialization || [],
          experience: m.experience_years || 0,
          bio: m.bio || '',
          rating: m.avg_rating || 0,
          reviewsCount: m.reviews_count || 0,
          city: m.city || '',
          portfolio: [],
          phone: undefined,
          email: m.email,
          instagram: undefined,
          telegram: undefined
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
  }, [queryForApi, city, specialization, t]);

  const filteredMasters = items;

  return (
    <>
      <Seo title={t('seo.masters.title')} description={t('seo.masters.description')} />
      <PageContainer>
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
              {t('masters.title')}
            </h1>
            <p className="text-muted-foreground mt-2">{t('masters.subtitle')}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder={t('masters.search.placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={city} onValueChange={(v) => setCity(v as CityValue)}>
              <SelectTrigger className="w-full sm:w-[180px]">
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

            <Select value={specialization} onValueChange={(v) => setSpecialization(v as SpecValue)}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {specializations.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="mb-6">
            <p className="text-sm text-muted-foreground">
              {loading ? (
                <>{t('common.loading')}</>
              ) : (
                <>
                  {t('masters.results.found')}{' '}
                  <span className="font-medium text-foreground">{filteredMasters.length}</span>{' '}
                  {t('masters.results.count')}
                </>
              )}
            </p>

            {error && <p className="text-sm text-destructive mt-2">{error}</p>}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMasters.map((master) => (
              <MasterCard key={master.id} master={master} />
            ))}
          </div>

          {!loading && filteredMasters.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">{t('masters.results.empty')}</p>
            </div>
          )}
        </div>
      </PageContainer>
    </>
  );
}
