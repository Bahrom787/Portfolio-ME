import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { TechIcon } from "@/components/ui/tech-icon";
import { socials } from "@/lib/data";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";

export function ContactCta({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section aria-labelledby="cta-title" className="section pt-0">
      <div className="container-page">
        <div data-reveal className="relative isolate overflow-hidden rounded-panel border border-line bg-surface px-6 py-14 md:px-14 md:py-20">
          <div aria-hidden data-loop className="hero-gradient absolute inset-0 -z-10 opacity-60" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--hero-veil),transparent)]" />
          <h2 id="cta-title" className="max-w-[16ch] text-[clamp(2rem,5vw,4rem)] font-semibold">
            {dict.contact.ctaTitle}
          </h2>
          <p className="mt-5 max-w-[48ch] text-lg text-text/80">{dict.contact.ctaText}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={localePath(locale, "/contact")} className={buttonClass({ size: "lg" })}>
              {dict.actions.contactMe}
            </Link>
            {socials.github ? (
              <a href={socials.github} target="_blank" rel="noopener noreferrer me" className={buttonClass({ variant: "secondary", size: "lg" })}>
                <TechIcon slug="github" />
                {dict.actions.github}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
