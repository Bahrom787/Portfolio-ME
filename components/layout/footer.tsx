import Link from "next/link";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { socials } from "@/lib/data";

export function Footer({ locale, dict, year }: { locale: Locale; dict: Dictionary; year: number }) {
  return (
    <footer className="border-t border-line">
      <div className="container-page flex flex-col gap-4 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>
          © {year} {dict.footer.built}
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li>
            <Link href={localePath(locale, "/projects")} className="hover:text-text">
              {dict.nav.projects}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, "/cv")} className="hover:text-text">
              {dict.nav.cv}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, "/contact")} className="hover:text-text">
              {dict.nav.contact}
            </Link>
          </li>
          {socials.github ? (
            <li>
              <a href={socials.github} target="_blank" rel="noopener noreferrer me" className="hover:text-text">
                GitHub
              </a>
            </li>
          ) : null}
        </ul>
      </div>
    </footer>
  );
}
