import { Link } from 'react-router-dom';
import { MapPin, Clock, Check, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Workspace, WorkspaceType, RentalType } from '@/types';
import { useTranslation } from 'react-i18next';

interface WorkspaceCardProps {
  workspace: Workspace;
}

const currencyLabels: Record<string, string> = {
  EUR: '€',
  USD: '$',
  GBP: '£',
  RUB: '₽',
};

const fallbackImage = 'https://placehold.co/800x500?text=Workspace';

// i18n locale for number formatting
const numberLocaleByLang: Record<string, string> = {
  ru: 'ru-RU',
  en: 'en-US',
  et: 'et-EE',
};

export function WorkspaceCard({ workspace }: WorkspaceCardProps) {
  const { t, i18n } = useTranslation();
  const numberLocale = numberLocaleByLang[i18n.language] ?? 'en-US';

  const typeLabel = t(`workspace.types.${workspace.type as WorkspaceType}`);
  const rentalLabel = t(`workspace.rentalTypes.${workspace.rentalType as RentalType}`);
  const unitLabel = t(`workspace.priceUnits.${workspace.priceUnit}`);

  return (
    <div className="rounded-xl overflow-hidden bg-card shadow-card hover:shadow-elevated transition-all duration-300">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={workspace.images?.[0] || fallbackImage}
          alt={workspace.title}
          className="w-full h-full object-cover"
        />

        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant="secondary" className="backdrop-blur-sm bg-background/80">
            {typeLabel}
          </Badge>
        </div>

        <div className="absolute top-3 right-3">
          {workspace.available ? (
            <Badge className="bg-green-500/90 text-white backdrop-blur-sm">
              <Check className="h-3 w-3 mr-1" />
              {t('workspace.availability.free')}
            </Badge>
          ) : (
            <Badge variant="destructive" className="backdrop-blur-sm">
              <X className="h-3 w-3 mr-1" />
              {t('workspace.availability.busy')}
            </Badge>
          )}
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div>
          <Link to={`/salons/${workspace.salonId}/workspaces/${workspace.id}`} className="text-xs text-primary hover:underline">
            {workspace.salonName}
          </Link>
          <h3 className="font-display text-lg font-semibold text-foreground mt-1">
            {workspace.title}
          </h3>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4" />
            <span>{workspace.city}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            <span>{rentalLabel}</span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2">
          {workspace.description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {workspace.amenities.slice(0, 4).map((amenity) => (
            <Badge key={amenity} variant="outline" className="text-xs">
              {amenity}
            </Badge>
          ))}
          {workspace.amenities.length > 4 && (
            <Badge variant="outline" className="text-xs">
              +{workspace.amenities.length - 4}
            </Badge>
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div>
            <span className="text-2xl font-semibold text-foreground">
              {workspace.price.toLocaleString(numberLocale)}{' '}
              {currencyLabels[(workspace as any).currency] || '₽'}
            </span>
            <span className="text-muted-foreground text-sm">{unitLabel}</span>
          </div>

          <Button size="sm" disabled={!workspace.available} asChild>
            <Link to={`/salons/${workspace.salonId}/workspaces/${workspace.id}`}>
              {t('workspace.cta.book')}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
