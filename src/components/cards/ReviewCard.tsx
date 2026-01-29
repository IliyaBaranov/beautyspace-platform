import { Star } from 'lucide-react';
import { Review } from '@/types';

interface ReviewCardProps {
  review: Review;
}

export function ReviewCard({ review }: ReviewCardProps) {
  return (
    <div className="p-4 rounded-xl bg-card shadow-card">
      <div className="flex items-start gap-3">
        <img
          src={review.authorAvatar}
          alt={review.authorName}
          className="w-10 h-10 rounded-full object-cover"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-medium text-foreground">{review.authorName}</h4>
            <span className="text-xs text-muted-foreground shrink-0">
              {new Date(review.createdAt).toLocaleDateString('ru-RU')}
            </span>
          </div>
          <div className="flex items-center gap-0.5 mt-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < review.rating
                    ? 'fill-primary text-primary'
                    : 'text-muted-foreground/30'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {review.text}
          </p>
        </div>
      </div>
    </div>
  );
}
