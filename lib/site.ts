import profile from "@/data/profile.json";

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Public address of the site without a trailing slash (includes the base path). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelUrl ? `https://${vercelUrl}` : "https://bahrom787.github.io/Portfolio-ME")
).replace(/\/+$/, "");

export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

export const SITE_NAME = `${profile.fullName || profile.name} — Portfolio`;

/** Absolute URL for metadata and structured data. */
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Path to a file in public/, aware of the base path (plain <img>, <a download>). */
export function asset(path: string): string {
  if (!path) return path;
  if (/^https?:\/\//.test(path)) return path;
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}
