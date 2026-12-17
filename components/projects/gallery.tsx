"use client";

import { Maximize2 } from "lucide-react";
import { Lightbox, useLightbox, type LightboxLabels } from "@/components/ui/lightbox";
import { Picture } from "@/components/ui/picture";
import type { ResolvedImage } from "@/lib/images";
import { cn } from "@/lib/utils";

export interface GalleryImage {
  image: ResolvedImage;
  alt: string;
  caption?: string;
}

interface GalleryProps {
  images: GalleryImage[];
  labels: LightboxLabels & { openFullscreen: string };
}

/** Real screenshots as thumbnails; a click or Enter opens the full-screen viewer. */
export function Gallery({ images, labels }: GalleryProps) {
  const { index, setIndex } = useLightbox();
  return (
    <>
      <ul className="not-prose grid gap-4 sm:grid-cols-2">
        {images.map((item, i) => {
          const portrait = item.image.height > item.image.width;
          return (
            <li key={item.image.src} className={cn(images.length % 2 === 1 && i === 0 && !portrait && "sm:col-span-2")}>
              <figure>
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`${labels.openFullscreen}: ${item.caption ?? item.alt}`}
                  className="group relative block w-full overflow-hidden rounded-card border border-line bg-surface-2"
                >
                  <Picture
                    image={item.image}
                    alt={item.alt}
                    sizes="(min-width: 1024px) 560px, 100vw"
                    imgClassName={cn(
                      "w-full transition-transform duration-500 ease-out group-hover:scale-[1.02]",
                      portrait ? "mx-auto max-h-[26rem] w-auto object-contain py-4" : "h-auto",
                    )}
                  />
                  <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 aria-hidden className="size-4" />
                  </span>
                </button>
                {item.caption ? <figcaption className="mt-2 text-sm text-muted">{item.caption}</figcaption> : null}
              </figure>
            </li>
          );
        })}
      </ul>
      <Lightbox
        items={images.map((item) => ({
          kind: "image" as const,
          src: item.image.src,
          alt: item.alt,
          caption: item.caption,
          width: item.image.width,
          height: item.image.height,
        }))}
        index={index}
        onIndexChange={setIndex}
        labels={labels}
      />
    </>
  );
}
