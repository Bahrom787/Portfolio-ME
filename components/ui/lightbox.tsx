"use client";

import { useCallback, useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { buttonClass } from "@/components/ui/button";

export interface LightboxItem {
  kind: "image" | "pdf";
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface LightboxLabels {
  close: string;
  previous: string;
  next: string;
}

interface LightboxProps {
  items: LightboxItem[];
  /** Index of the open item, or null when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
  labels: LightboxLabels;
}

/** Full-screen viewer for screenshots and certificates. Arrow keys switch, Esc closes. */
export function Lightbox({ items, index, onIndexChange, labels }: LightboxProps) {
  const open = index !== null;
  const item = open ? items[index] : null;
  const many = items.length > 1;

  const step = useCallback(
    (delta: number) => {
      if (index === null) return;
      onIndexChange((index + delta + items.length) % items.length);
    },
    [index, items.length, onIndexChange],
  );

  useEffect(() => {
    if (!open || !many) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, many, step]);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onIndexChange(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm data-[state=open]:animate-[page-enter_0.2s_ease]" />
        <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-50 flex flex-col p-3 outline-none md:p-6">
          <div className="flex items-center justify-between gap-4 pb-3 text-white">
            <Dialog.Title className="min-w-0 truncate text-sm">
              {item?.caption ?? item?.alt}
              {many && index !== null ? <span className="ml-3 font-mono text-xs text-white/60">{`${index + 1} / ${items.length}`}</span> : null}
            </Dialog.Title>
            <Dialog.Close className={buttonClass({ variant: "ghost", size: "icon", className: "text-white hover:bg-white/10 hover:text-white" })} aria-label={labels.close}>
              <X aria-hidden />
            </Dialog.Close>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center" onClick={(event) => event.target === event.currentTarget && onIndexChange(null)}>
            {item?.kind === "pdf" ? (
              <iframe src={item.src} title={item.alt} className="size-full rounded-control bg-white" />
            ) : item ? (
              // eslint-disable-next-line @next/next/no-img-element -- static export, pre-optimised file
              <img
                key={item.src}
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                className="max-h-full max-w-full rounded-control object-contain shadow-2xl data-[state=open]:animate-[page-enter_0.25s_ease]"
              />
            ) : null}
            {many ? (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label={labels.previous}
                  className={buttonClass({ variant: "secondary", size: "icon", className: "absolute left-1 top-1/2 -translate-y-1/2 md:left-3" })}
                >
                  <ChevronLeft aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label={labels.next}
                  className={buttonClass({ variant: "secondary", size: "icon", className: "absolute right-1 top-1/2 -translate-y-1/2 md:right-3" })}
                >
                  <ChevronRight aria-hidden />
                </button>
              </>
            ) : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Small helper for components that open the lightbox from a list of thumbnails. */
export function useLightbox() {
  const [index, setIndex] = useState<number | null>(null);
  return { index, setIndex };
}
