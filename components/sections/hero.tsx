import Link from "next/link";
import { ArrowDown, Download } from "lucide-react";
import { HeroBackground } from "@/components/animations/hero-background";
import { LiquidLogo } from "@/components/animations/liquid-logo";
import { buttonClass } from "@/components/ui/button";
import { TechIcon } from "@/components/ui/tech-icon";
import { profile, socials } from "@/lib/data";
import { localePath, pick, type Dictionary, type Locale } from "@/lib/i18n";
import { asset } from "@/lib/site";

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const role = pick(profile.role, locale);
  // "Frontend Developer & Creative Coder" reads best on two lines, split at the "&" / "и" / "va".
  const [roleFirst, roleSecond] = role.split(/\s(?=(?:&|и|va)\s)/, 2);

  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-svh flex-col">
      <HeroBackground />
      <div className="container-page flex flex-1 flex-col justify-center pb-24 pt-32 md:pt-36">
        <div className="fade-up" style={{ "--i": 0 } as React.CSSProperties}>
          <LiquidLogo monogram={profile.monogram} size={72} className="mb-8 md:mb-10" />
        </div>
        <h1 id="hero-title" className="max-w-[18ch] text-[clamp(2.6rem,7.4vw,6.25rem)] font-semibold leading-[0.98] tracking-[-0.035em]">
          <span className="line-in" style={{ "--i": 0 } as React.CSSProperties}>
            {pick(profile.headline, locale)}
          </span>
          <span className="line-in text-text/60" style={{ "--i": 1 } as React.CSSProperties}>
            {roleFirst}
          </span>
          {roleSecond ? (
            <span className="line-in text-text/60" style={{ "--i": 2 } as React.CSSProperties}>
              {roleSecond}
            </span>
          ) : null}
        </h1>
        {/* On a phone this is the largest text of the first screen. It comes in
            with the headline but is never fully transparent, so it is painted
            (and counted as the LCP) in the first frame. */}
        <p className="line-in mt-7 max-w-[46ch] text-lg text-text/80 md:text-xl" style={{ "--i": 3 } as React.CSSProperties}>
          {pick(profile.tagline, locale)}
        </p>
        <div className="fade-up mt-9 flex flex-wrap items-center gap-3" style={{ "--i": 6 } as React.CSSProperties}>
          <Link href={localePath(locale, "/projects")} prefetch={false} className={buttonClass({ size: "lg" })}>
            {dict.actions.viewProjects}
          </Link>
          <Link href={localePath(locale, "/contact")} prefetch={false} className={buttonClass({ variant: "secondary", size: "lg" })}>
            {dict.actions.contactMe}
          </Link>
          {profile.cvFile ? (
            <a href={asset(profile.cvFile)} download className={buttonClass({ variant: "secondary", size: "lg" })}>
              <Download aria-hidden />
              {dict.actions.downloadCv}
            </a>
          ) : null}
          {socials.github ? (
            <a
              href={socials.github}
              target="_blank"
              rel="noopener noreferrer me"
              className={buttonClass({ variant: "ghost", size: "lg", className: "text-text/80" })}
            >
              <TechIcon slug="github" />
              {dict.actions.github}
            </a>
          ) : null}
        </div>
      </div>
      <a
        href="#about"
        className="fade-up absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs text-muted hover:text-text"
        style={{ "--i": 9 } as React.CSSProperties}
      >
        <span>{dict.actions.scroll}</span>
        <ArrowDown aria-hidden className="scroll-cue size-4" />
      </a>
    </section>
  );
}
