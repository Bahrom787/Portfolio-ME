import type { ResolvedImage } from "@/lib/images";
import { cn } from "@/lib/utils";

interface PictureProps {
  image: ResolvedImage;
  alt: string;
  sizes: string;
  /** true for the image that is visible on first paint. */
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

/** AVIF first, WebP as the fallback, explicit size so the layout never shifts. */
export function Picture({ image, alt, sizes, priority = false, className, imgClassName }: PictureProps) {
  return (
    <picture className={cn("block", className)}>
      <source type="image/avif" srcSet={image.avifSrcSet} sizes={sizes} />
      <source type="image/webp" srcSet={image.webpSrcSet} sizes={sizes} />
      {/* Static export: images are pre-optimised by scripts/optimize-images.mjs, so a plain <img> is right. */}
      <img
        src={image.src}
        alt={alt}
        width={image.width}
        height={image.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : undefined}
        className={imgClassName}
      />
    </picture>
  );
}
