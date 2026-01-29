import { cn } from '@/lib/utils';

interface GalleryGridProps {
  images: string[];
  alt?: string;
  className?: string;
}

export function GalleryGrid({ images, alt = 'Gallery image', className }: GalleryGridProps) {
  if (images.length === 0) return null;

  if (images.length === 1) {
    return (
      <div className={cn('rounded-xl overflow-hidden', className)}>
        <img
          src={images[0]}
          alt={alt}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  if (images.length === 2) {
    return (
      <div className={cn('grid grid-cols-2 gap-2 rounded-xl overflow-hidden', className)}>
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt={`${alt} ${i + 1}`}
            className="w-full aspect-[4/3] object-cover"
          />
        ))}
      </div>
    );
  }

  if (images.length === 3) {
    return (
      <div className={cn('grid grid-cols-2 gap-2 rounded-xl overflow-hidden', className)}>
        <img
          src={images[0]}
          alt={`${alt} 1`}
          className="w-full aspect-square object-cover row-span-2"
        />
        <img
          src={images[1]}
          alt={`${alt} 2`}
          className="w-full aspect-[4/3] object-cover"
        />
        <img
          src={images[2]}
          alt={`${alt} 3`}
          className="w-full aspect-[4/3] object-cover"
        />
      </div>
    );
  }

  // 4+ images
  return (
    <div className={cn('grid grid-cols-4 gap-2 rounded-xl overflow-hidden', className)}>
      <div className="col-span-2 row-span-2">
        <img
          src={images[0]}
          alt={`${alt} 1`}
          className="w-full h-full object-cover"
        />
      </div>
      {images.slice(1, 5).map((img, i) => (
        <div key={i} className="relative">
          <img
            src={img}
            alt={`${alt} ${i + 2}`}
            className="w-full aspect-square object-cover"
          />
          {i === 3 && images.length > 5 && (
            <div className="absolute inset-0 bg-foreground/60 flex items-center justify-center">
              <span className="text-background font-medium">+{images.length - 5}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
