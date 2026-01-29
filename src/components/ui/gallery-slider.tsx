import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Props = {
  images: string[];
  alt?: string;
  className?: string;
  aspectClassName?: string; // например "aspect-[21/9]" или "aspect-video"
};

export function GallerySlider({
  images,
  alt = "Gallery image",
  className,
  aspectClassName = "aspect-[21/9]",
}: Props) {
  const safeImages = useMemo(() => {
    const arr = (images || []).filter(Boolean);
    return arr.length ? arr : ["/placeholder.svg"];
  }, [images]);

  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);

  useEffect(() => {
    // если список картинок поменялся и текущий индекс вылез — поправим
    if (index > safeImages.length - 1) setIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeImages.length]);

  const prev = () => setIndex((i) => (i - 1 + safeImages.length) % safeImages.length);
  const next = () => setIndex((i) => (i + 1) % safeImages.length);

  const onKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  };

  const onTouchStart: React.TouchEventHandler<HTMLDivElement> = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchDeltaX.current = 0;
  };

  const onTouchMove: React.TouchEventHandler<HTMLDivElement> = (e) => {
    if (touchStartX.current == null) return;
    const x = e.touches[0]?.clientX ?? 0;
    touchDeltaX.current = x - touchStartX.current;
  };

  const onTouchEnd: React.TouchEventHandler<HTMLDivElement> = () => {
    const dx = touchDeltaX.current;
    touchStartX.current = null;
    touchDeltaX.current = 0;

    // порог свайпа
    if (Math.abs(dx) < 50) return;
    if (dx > 0) prev();
    else next();
  };

  return (
    <div
      className={cn("w-full", className)}
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label="Gallery slider"
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-xl bg-muted",
          aspectClassName
        )}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Текущий слайд */}
        <img
          src={safeImages[index]}
          alt={`${alt} ${index + 1}`}
          className="h-full w-full object-cover select-none"
          draggable={false}
        />

        {/* Стрелки */}
        {safeImages.length > 1 && (
          <>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-background/70 hover:bg-background shadow"
              onClick={prev}
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-background/70 hover:bg-background shadow"
              onClick={next}
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </>
        )}
      </div>

      {/* Точки */}
      {safeImages.length > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2">
          {safeImages.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              className={cn(
                "h-2.5 w-2.5 rounded-full transition",
                i === index ? "bg-primary" : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
              )}
              aria-label={`Go to image ${i + 1}`}
              aria-current={i === index}
            />
          ))}
        </div>
      )}
    </div>
  );
}
