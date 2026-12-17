import { cn } from "@/lib/utils";

/**
 * The personal mark: initials filled with a flowing "liquid metal" gradient.
 * Pure CSS (see `.liquid-logo` in app/globals.css) — no WebGL context for a
 * 40-pixel element. The initials come from data/profile.json → "monogram".
 */
export function LiquidLogo({ monogram, size = 40, className }: { monogram: string; size?: number; className?: string }) {
  return (
    <span aria-hidden data-loop className={cn("liquid-logo shrink-0", className)} style={{ width: size, height: size }}>
      <span style={{ fontSize: size * (monogram.length > 1 ? 0.46 : 0.6) }}>{monogram}</span>
    </span>
  );
}
