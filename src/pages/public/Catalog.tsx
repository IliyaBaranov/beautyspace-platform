import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Seo } from '@/components/seo/Seo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { WorkspaceCard } from '@/components/cards/WorkspaceCard';
import { apiPublicWorkspacesFilters, apiPublicWorkspacesSearch } from '@/api/public';
import { WorkspaceType, RentalType } from '@/types';

export default function Catalog() {
  const { t } = useTranslation();

  const [filters, setFilters] = useState<{ cities: string[]; types: WorkspaceType[] }>({
    cities: [],
    types: [],
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiPublicWorkspacesFilters();
        if (cancelled) return;
        const cities = Array.isArray(res?.cities) ? res.cities : [];
        const typesRaw = Array.isArray(res?.types) ? res.types : [];
        const allowed: WorkspaceType[] = ['hairdresser', 'manicure', 'makeup', 'massage', 'cosmetology', 'universal'];
        const types = typesRaw.filter((x): x is WorkspaceType => allowed.includes(x as any));
        setFilters({ cities, types });
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const cities = useMemo(
    () => [{ value: 'all', label: t('catalog.filters.city.all') }, ...filters.cities.map((c) => ({ value: c, label: c }))],
    [t, filters.cities]
  );

  const workspaceTypes = useMemo(
    () =>
      filters.types.map((value) => ({
        value,
        // reuse shared workspace type labels
        label: t(`workspace.types.${value}`),
      })) as { value: WorkspaceType; label: string }[],
    [t, filters.types]
  );

  const rentalTypes = useMemo(
    () =>
      [
        { value: 'hourly', label: t('catalog.rentals.hourly') },
        { value: 'daily', label: t('catalog.rentals.daily') },
        { value: 'weekly', label: t('catalog.rentals.weekly') },
        { value: 'monthly', label: t('catalog.rentals.monthly') },
      ] as { value: RentalType | ''; label: string }[],
    [t]
  );

  const sortOptions = useMemo(
    () => [
      { value: 'newest', label: t('catalog.sort.newest') },
      { value: 'price_asc', label: t('catalog.sort.priceAsc') },
      { value: 'price_desc', label: t('catalog.sort.priceDesc') },
      { value: 'rating', label: t('catalog.sort.rating') },
    ],
    [t]
  );

  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // хранить будем value, а не label
  const [city, setCity] = useState<string>('all');
  const [type, setType] = useState<WorkspaceType | ''>('');
  const [rental, setRental] = useState<RentalType | ''>('');
  const [sort, setSort] = useState('newest');

  // Radix Select запрещает SelectItem с value="" (пустая строка зарезервирована для очистки)
  const ALL_TYPE = '__all_type__';
  const ALL_RENTAL = '__all_rental__';

  const [priceMin, setPriceMin] = useState<string>('');
  const [priceMax, setPriceMax] = useState<string>('');

  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<any[]>([]);

  const activeFiltersCount = useMemo(
    () =>
      [
        city !== 'all',
        type !== '',
        rental !== '',
        (priceMin ?? '').trim() !== '' || (priceMax ?? '').trim() !== '',
      ].filter(Boolean).length,
    [city, type, rental, priceMin, priceMax]
  );

  const clearFilters = () => {
    setCity('all');
    setType('');
    setRental('');
    setPriceMin('');
    setPriceMax('');
  };

  useEffect(() => {
    let cancelled = false;
    const tm = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiPublicWorkspacesSearch({
          q: searchQuery || undefined,
          city: city !== 'all' ? city : undefined,
          type: type || undefined,
          rental_type: rental || undefined,
          price_min: priceMin !== '' ? Number(priceMin) : undefined,
          price_max: priceMax !== '' ? Number(priceMax) : undefined,
          sort: (sort as any) || 'newest',
          limit: 60,
          offset: 0,
        });
        if (!cancelled) setItems(res.items || []);
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(tm);
    };
  }, [searchQuery, city, type, rental, sort, priceMin, priceMax]);

  const filteredWorkspaces = items as any[];

  return (
    <>
      <Seo title={t('seo.catalog.title')} description={t('seo.catalog.description')} />
      <PageContainer>
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground">
              {t('catalog.title')}
            </h1>
            <p className="text-muted-foreground mt-2">{t('catalog.subtitle')}</p>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder={t('catalog.search.placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="gap-2">
                <SlidersHorizontal className="h-4 w-4" />
                {t('catalog.filters.button')}
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>

              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="bg-card rounded-xl p-4 mb-6 shadow-card animate-fade-in">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-foreground">{t('catalog.filters.title')}</h3>
                {activeFiltersCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    <X className="h-4 w-4 mr-1" />
                    {t('catalog.filters.reset')}
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    {t('catalog.filters.city.label')}
                  </label>
                  <Select value={city} onValueChange={setCity}>
                    <SelectTrigger>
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

                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    {t('catalog.filters.type.label')}
                  </label>
                  <Select
                    value={type === '' ? ALL_TYPE : type}
                    onValueChange={(v) => setType(v === ALL_TYPE ? '' : (v as WorkspaceType))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL_TYPE}>{t('catalog.filters.type.all')}</SelectItem>
                      {workspaceTypes
                        .filter((tt) => (tt.value as any) && String(tt.value).trim().length)
                        .map((tt) => (
                          <SelectItem key={tt.value} value={tt.value as any}>
                            {tt.label}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    {t('catalog.filters.rental.label')}
                  </label>
                  <Select
                    value={rental === '' ? ALL_RENTAL : rental}
                    onValueChange={(v) => setRental(v === ALL_RENTAL ? '' : (v as RentalType))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL_RENTAL}>{t('catalog.filters.rental.any')}</SelectItem>
                      {rentalTypes
                        .filter((r) => (r.value as any) && String(r.value).trim().length)
                        .map((r) => (
                          <SelectItem key={r.value} value={r.value as any}>
                            {r.label}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    {t('catalog.filters.price.minLabel')}
                  </label>
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder={t('catalog.filters.price.minPlaceholder')}
                    value={priceMin}
                    onChange={(e) => setPriceMin(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    {t('catalog.filters.price.maxLabel')}
                  </label>
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder={t('catalog.filters.price.maxPlaceholder')}
                    value={priceMax}
                    onChange={(e) => setPriceMax(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Results Count */}
          <div className="mb-6">
            <p className="text-sm text-muted-foreground">
              {loading ? (
                <>{t('common.loading')}</>
              ) : (
                <>
                  {t('catalog.results.found')}{' '}
                  <span className="font-medium text-foreground">{filteredWorkspaces.length}</span>{' '}
                  {t('catalog.results.places')}
                </>
              )}
            </p>
          </div>

          {/* Results Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkspaces.map((workspace) => (
              <WorkspaceCard key={workspace.id} workspace={workspace as any} />
            ))}
          </div>

          {!loading && filteredWorkspaces.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">{t('catalog.results.empty')}</p>
            </div>
          )}
        </div>
      </PageContainer>
    </>
  );
}
