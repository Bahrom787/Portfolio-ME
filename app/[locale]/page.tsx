import type { Metadata } from "next";
import { About } from "@/components/sections/about";
import { Achievements } from "@/components/sections/achievements";
import { ContactCta } from "@/components/sections/contact-cta";
import { FeaturedProjects } from "@/components/sections/featured-projects";
import { Github } from "@/components/sections/github";
import { Hero } from "@/components/sections/hero";
import { Journey } from "@/components/sections/journey";
import { Skills } from "@/components/sections/skills";
import { TechMarquee } from "@/components/sections/tech-marquee";
import { getDictionary, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return {
    ...pageMetadata({ locale, path: "/", title: dict.meta.homeTitle, description: dict.meta.homeDescription, type: "profile" }),
    title: { absolute: dict.meta.homeTitle },
  };
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return (
    <>
      <Hero locale={locale} dict={dict} />
      <TechMarquee />
      <About locale={locale} dict={dict} />
      <Skills locale={locale} dict={dict} />
      <FeaturedProjects locale={locale} dict={dict} />
      <Journey locale={locale} dict={dict} />
      <Achievements locale={locale} dict={dict} />
      <Github locale={locale} dict={dict} />
      <ContactCta locale={locale} dict={dict} />
    </>
  );
}
