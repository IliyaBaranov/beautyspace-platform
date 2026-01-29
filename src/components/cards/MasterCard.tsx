import { Link } from 'react-router-dom';
import { Star, MapPin, Briefcase } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Master } from '@/types';
import { useTranslation } from 'react-i18next';

interface MasterCardProps {
  master: Master;
}

export function MasterCard({ master }: MasterCardProps) {
  const { t } = useTranslation();

  return (
    <Link
      to={`/masters/${master.id}`}
      className="group block rounded-xl overflow-hidden bg-card shadow-card hover:shadow-elevated transition-all duration-300"
    >
      <div className="aspect-square overflow-hidden">
        <img
          src={master.avatar}
          alt={master.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
            {master.name}
          </h3>
          <div className="flex items-center gap-1 shrink-0">
            <Star className="h-4 w-4 fill-primary text-primary" />
            <span className="text-sm font-medium">{master.rating}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {master.specialization.map((spec) => (
            <Badge key={spec} variant="secondary" className="text-xs">
              {spec}
            </Badge>
          ))}
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Briefcase className="h-4 w-4" />
            <span>
              {t('masters.experienceYears', { count: master.experience })}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4" />
            <span>{master.city}</span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2">{master.bio}</p>

        <div className="pt-1">
          <span className="text-xs text-muted-foreground">
            {t('common.reviewsCount', { count: master.reviewsCount })}
          </span>
        </div>
      </div>
    </Link>
  );
}
