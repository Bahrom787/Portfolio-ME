import * as icons from "simple-icons";
import { Box } from "lucide-react";

type SimpleIcon = { title: string; hex: string; path: string };

function find(slug: string): SimpleIcon | undefined {
  if (!slug) return undefined;
  const key = `si${slug[0].toUpperCase()}${slug.slice(1)}`;
  return (icons as unknown as Record<string, SimpleIcon>)[key];
}

/** Relative luminance 0..1 of a hex colour. */
function luminance(hex: string): number {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Real technology logo from Simple Icons (CC0), rendered as inline SVG on the
 * server. Brands whose colour is too dark to read on the dark theme use the
 * text colour instead. Unknown slugs get a neutral icon.
 */
export function TechIcon({ slug, className }: { slug: string; className?: string }) {
  const icon = find(slug);
  if (!icon) return <Box aria-hidden className={className} strokeWidth={1.5} />;
  const lum = luminance(icon.hex);
  const fill = lum < 0.3 ? "currentColor" : `#${icon.hex}`;
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill={fill}>
      <path d={icon.path} />
    </svg>
  );
}
