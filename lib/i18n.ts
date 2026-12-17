import en from "@/locales/en.json";
import ru from "@/locales/ru.json";
import uz from "@/locales/uz.json";

export const locales = ["en", "ru", "uz"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = { en: "English", ru: "Русский", uz: "Oʻzbekcha" };
export const localeTags: Record<Locale, string> = { en: "en", ru: "ru", uz: "uz" };
export const ogLocales: Record<Locale, string> = { en: "en_US", ru: "ru_RU", uz: "uz_UZ" };

export type Dictionary = typeof en;

const dictionaries: Record<Locale, Dictionary> = { en, ru: ru as Dictionary, uz: uz as Dictionary };

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Picks a translation, falling back to English when one is missing. */
export function pick(text: { en: string; ru?: string; uz?: string } | null | undefined, locale: Locale): string {
  if (!text) return "";
  return text[locale] || text.en || "";
}

/** "/projects" → "/ru/projects/" — every page lives under its language. */
export function localePath(locale: Locale, path = "/"): string {
  const [, rawPath = "", suffix = ""] = path.match(/^([^?#]*)(.*)$/) ?? [];
  const pathname = rawPath.replace(/^\/+|\/+$/g, "");
  return `/${locale}/${pathname ? `${pathname}/` : ""}${suffix}`;
}

/** Swaps the language prefix of the current pathname. */
export function switchLocalePath(pathname: string, target: Locale): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length && isLocale(parts[0])) parts.shift();
  return `/${[target, ...parts].join("/")}/`;
}

export function formatDate(iso: string, locale: Locale, options?: Intl.DateTimeFormatOptions): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(localeTags[locale], options ?? { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(date);
}
