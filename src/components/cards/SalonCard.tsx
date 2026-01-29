import { Link } from 'react-router-dom';
import { MapPin, Star, Grid3X3 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Salon } from '@/types';
import { useTranslation } from 'react-i18next';

interface SalonCardProps {
  salon: Salon;
}

export function SalonCard({ salon }: SalonCardProps) {
  const { t } = useTranslation();

  return (
    <Link
      to={`/salons/${salon.id}`}
      className="group block rounded-xl overflow-hidden bg-card shadow-card hover:shadow-elevated transition-all duration-300"
    >
      <div className="aspect-[4/3] overflow-hidden">
        <img
          src={salon.gallery[0]}
          alt={salon.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
            {salon.name}
          </h3>
          <div className="flex items-center gap-1 shrink-0">
            <Star className="h-4 w-4 fill-primary text-primary" />
            <span className="text-sm font-medium">{salon.rating}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-muted-foreground">
          <MapPin className="h-4 w-4 shrink-0" />
          <span className="text-sm line-clamp-1">
            {salon.address}, {salon.city}
          </span>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2">
          {salon.description}
        </p>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Grid3X3 className="h-4 w-4" />
            <span className="text-sm">
              {t('salons.placesCount', { count: salon.workspacesCount })}
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            {t('common.reviewsCount', { count: salon.reviewsCount })}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {salon.amenities.slice(0, 3).map((amenity) => (
            <Badge key={amenity} variant="secondary" className="text-xs">
              {amenity}
            </Badge>
          ))}
          {salon.amenities.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{salon.amenities.length - 3}
            </Badge>
          )}
        </div>
      </div>
    </Link>
  );
}
