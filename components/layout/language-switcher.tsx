"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeNames, switchLocalePath, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ locale, label, className }: { locale: Locale; label: string; className?: string }) {
  const pathname = usePathname() ?? `/${locale}/`;
  return (
    <nav aria-label={label} className={cn("flex items-center gap-0.5 rounded-control border border-line p-0.5", className)}>
      {locales.map((l) => (
        <Link
          key={l}
          href={switchLocalePath(pathname, l)}
          hrefLang={l}
          lang={l}
          title={localeNames[l]}
          aria-current={l === locale ? "true" : undefined}
          onClick={() => {
            try {
              localStorage.setItem("locale", l);
            } catch {
              // ignore: the link still works
            }
          }}
          className={cn(
            "rounded-[0.55rem] px-2 py-1.5 font-mono text-xs uppercase leading-none transition-colors",
            l === locale ? "bg-text text-bg" : "text-muted hover:text-text",
          )}
        >
          <span aria-hidden>{l}</span>
          <span className="sr-only">{localeNames[l]}</span>
        </Link>
      ))}
    </nav>
  );
}
