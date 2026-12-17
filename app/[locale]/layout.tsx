import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { Footer } from "@/components/layout/footer";
import { Header, type NavItem } from "@/components/layout/header";
import { PointerEffects } from "@/components/ui/pointer-effects";
import { getPosts } from "@/lib/content";
import { profile } from "@/lib/data";
import { getDictionary, isLocale, locales, localePath, type Locale } from "@/lib/i18n";
import { buildCopyItems, buildSearchItems } from "@/lib/search";
import { jsonLd, personJsonLd } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { THEME_SCRIPT } from "@/lib/theme-script";

// Every page is generated at build time for each language; nothing else exists.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

type LayoutProps = { children: React.ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return {
    metadataBase: new URL(`${SITE_URL}/`),
    title: { default: dict.meta.homeTitle, template: `%s — ${profile.name}` },
    description: dict.meta.homeDescription,
    applicationName: SITE_NAME,
    authors: [{ name: profile.fullName || profile.name }],
    creator: profile.fullName || profile.name,
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#08090c" },
    { media: "(prefers-color-scheme: light)", color: "#f5f6f8" },
  ],
  colorScheme: "dark light",
};

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const dict = getDictionary(locale);
  const hasPosts = getPosts(locale).length > 0;

  const nav: NavItem[] = [
    { label: dict.nav.about, href: localePath(locale, "/#about") },
    { label: dict.nav.skills, href: localePath(locale, "/#skills") },
    { label: dict.nav.projects, href: localePath(locale, "/projects") },
    { label: dict.nav.journey, href: localePath(locale, "/#journey") },
    { label: dict.nav.github, href: localePath(locale, "/#github") },
    // The blog appears in the menu with the first published post.
    ...(hasPosts ? [{ label: dict.nav.blog, href: localePath(locale, "/blog") }] : []),
    { label: dict.nav.cv, href: localePath(locale, "/cv") },
    { label: dict.nav.contact, href: localePath(locale, "/contact") },
  ];

  return (
    <html lang={locale} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Header
          locale={locale}
          dict={dict}
          monogram={profile.monogram}
          nav={nav}
          searchItems={buildSearchItems(locale, dict)}
          copyItems={buildCopyItems()}
        />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer locale={locale} dict={dict} year={new Date().getFullYear()} />
        <PointerEffects />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(personJsonLd(locale))} />
      </body>
    </html>
  );
}
