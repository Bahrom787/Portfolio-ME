"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * One listener for the whole page instead of one per card:
 * - moves the spotlight of the hovered `.spotlight` element;
 * - reveals `[data-reveal]` elements when they scroll into view;
 * - lets `[data-loop]` decorations animate only while they are on screen.
 */
export function PointerEffects() {
  const pathname = usePathname();

  useEffect(() => {
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const card = (event.target as Element | null)?.closest?.<HTMLElement>(".spotlight");
      if (!card) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      });
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);

  useEffect(() => {
    (window as unknown as { __reveal?: boolean }).__reveal = true;
    const items = document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-shown])");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.setAttribute("data-shown", ""));
      document.querySelectorAll("[data-loop]").forEach((el) => el.setAttribute("data-inview", ""));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-shown", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    items.forEach((el) => observer.observe(el));

    const loops = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.target.toggleAttribute("data-inview", entry.isIntersecting);
    });
    document.querySelectorAll("[data-loop]").forEach((el) => loops.observe(el));

    return () => {
      observer.disconnect();
      loops.disconnect();
    };
  }, [pathname]);

  return null;
}
