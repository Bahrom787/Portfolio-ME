"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search } from "lucide-react";
import { LiquidLogo } from "@/components/animations/liquid-logo";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { buttonClass } from "@/components/ui/button";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { CopyItem, SearchItem } from "@/types/search";

// Loaded only when opened, so the dialog code is not part of the first load.
const CommandPalette = dynamic(() => import("@/components/layout/command-palette").then((m) => m.CommandPalette), { ssr: false });
const MobileMenu = dynamic(() => import("@/components/layout/mobile-menu").then((m) => m.MobileMenu), { ssr: false });

export interface NavItem {
  label: string;
  href: string;
}

interface HeaderProps {
  locale: Locale;
  dict: Dictionary;
  monogram: string;
  nav: NavItem[];
  searchItems: SearchItem[];
  copyItems: CopyItem[];
}

export function Header({ locale, dict, monogram, nav, searchItems, copyItems }: HeaderProps) {
  const pathname = usePathname() ?? "";
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteLoaded, setPaletteLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuLoaded, setMenuLoaded] = useState(false);
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    // The key hint depends on the visitor's platform, which only the browser knows.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteLoaded(true);
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openPalette = () => {
    setPaletteLoaded(true);
    setPaletteOpen(true);
  };
  const openMenu = () => {
    setMenuLoaded(true);
    setMenuOpen(true);
  };

  const isActive = (href: string) => !href.includes("#") && pathname.startsWith(href) && href !== localePath(locale);

  return (
    <header className="no-print fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-4">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-sm"
      >
        {dict.nav.skip}
      </a>
      <div className="glass mx-auto flex h-14 max-w-[76rem] items-center gap-2 rounded-[1.1rem] pl-2 pr-2 min-[1920px]:max-w-[86rem]">
        <Link href={localePath(locale)} prefetch={false} aria-label={dict.hero.logo} className="flex items-center gap-2.5 rounded-control pr-2">
          <LiquidLogo monogram={monogram} size={40} />
          <span className="hidden font-display text-[0.95rem] font-semibold tracking-tight sm:block">Bahrom</span>
        </Link>

        <nav aria-label={dict.nav.main} className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={false}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "rounded-[0.6rem] px-3 py-2 text-sm transition-colors hover:text-text",
                    isActive(item.href) ? "bg-surface-2 text-text" : "text-muted",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <button
            type="button"
            onClick={openPalette}
            onPointerEnter={() => setPaletteLoaded(true)}
            className={cn(buttonClass({ variant: "ghost", size: "sm" }), "gap-2 px-2.5")}
            aria-label={`${dict.palette.open} ${isMac ? "⌘K" : "Ctrl K"}`}
            aria-keyshortcuts="Control+K Meta+K"
          >
            <Search aria-hidden />
            <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted xl:block">
              {isMac ? "⌘K" : "Ctrl K"}
            </kbd>
          </button>
          <LanguageSwitcher locale={locale} label={dict.lang.label} className="hidden sm:flex" />
          <ThemeToggle labels={dict.theme} />
          <button
            type="button"
            onClick={openMenu}
            className={cn(buttonClass({ variant: "ghost", size: "icon" }), "lg:hidden")}
            aria-label={dict.nav.openMenu}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
          >
            <Menu aria-hidden />
          </button>
        </div>
      </div>

      {paletteLoaded ? (
        <CommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          locale={locale}
          dict={dict}
          items={searchItems}
          copyItems={copyItems}
        />
      ) : null}
      {menuLoaded ? <MobileMenu open={menuOpen} onOpenChange={setMenuOpen} locale={locale} dict={dict} nav={nav} /> : null}
    </header>
  );
}
