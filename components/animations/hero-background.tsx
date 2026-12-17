"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

// The shader is a separate chunk that loads after the first paint.
const ShaderGradient = dynamic(() => import("@/components/animations/shader-gradient").then((m) => m.ShaderGradient), {
  ssr: false,
});

// Phones keep the CSS gradient and never download the shader.
const WIDE = "(min-width: 768px)";
const subscribe = (callback: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
};

export function HeroBackground() {
  const wide = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
  return (
    <div aria-hidden data-loop className="absolute inset-0 -z-10 overflow-hidden">
      <div className="hero-gradient absolute inset-0" />
      {wide ? <ShaderGradient className="absolute inset-0 size-full" /> : null}
      {/* soft light that drifts slower than the page */}
      <div className="parallax-slow absolute -right-[10%] top-[8%] size-[46vmax] rounded-full bg-[radial-gradient(closest-side,rgb(82_113_255/0.28),transparent)] blur-2xl" />
      {/* veil keeps the headline readable over any frame of the gradient */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--hero-veil),transparent_70%)]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_bottom,transparent,var(--bg))]" />
    </div>
  );
}
