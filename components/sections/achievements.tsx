import Link from "next/link";
import { Award, BookOpen, FolderGit2, GraduationCap, Trophy } from "lucide-react";
import { Certificates, type CertificateView } from "@/components/sections/certificates";
import { Section } from "@/components/ui/section";
import { achievements } from "@/lib/data";
import { localePath, pick, type Dictionary, type Locale } from "@/lib/i18n";
import { asset } from "@/lib/site";
import type { Achievement } from "@/types/content";

const icons: Record<Achievement["kind"], React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
  hackathon: Trophy,
  education: GraduationCap,
  course: BookOpen,
  project: FolderGit2,
  award: Award,
};

export function Achievements({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { achievements: list, certificates } = achievements;
  // The whole section disappears while data/achievements.json is empty.
  if (!list.length && !certificates.length) return null;

  const certificateViews: CertificateView[] = certificates.map((c) => ({
    id: c.id,
    title: pick(c.title, locale),
    issuer: c.issuer,
    date: c.date,
    item: { kind: /\.pdf$/i.test(c.file) ? "pdf" : "image", src: asset(c.file), alt: pick(c.title, locale) },
  }));

  return (
    <Section id="achievements" title={dict.achievements.title}>
      {list.length ? (
        <ul className={list.length > 1 ? "grid gap-4 md:grid-cols-2" : "grid max-w-3xl gap-4"}>
          {list.map((item, index) => {
            const Icon = icons[item.kind];
            return (
              <li key={item.id} data-reveal style={{ "--i": index % 2 } as React.CSSProperties} className="card spotlight flex gap-5 p-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-control border border-line bg-surface-2 text-accent">
                  <Icon aria-hidden className="size-5" />
                </span>
                <div>
                  <p className="text-xs text-muted">{[dict.achievements.kinds[item.kind], item.date].filter(Boolean).join(", ")}</p>
                  <h3 className="mt-1 text-xl font-semibold">{pick(item.title, locale)}</h3>
                  <p className="mt-2 text-[0.9375rem] text-text/80">{pick(item.description, locale)}</p>
                  {item.link ? (
                    <Link
                      href={/^https?:/.test(item.link) ? item.link : localePath(locale, item.link)}
                      className="link-underline mt-3 inline-block text-sm text-accent"
                    >
                      {dict.actions.viewCaseStudy}
                    </Link>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
      {certificateViews.length ? (
        <div className="mt-12" data-reveal>
          <h3 className="mb-5 text-xl font-semibold">{dict.achievements.certificates}</h3>
          <Certificates
            certificates={certificateViews}
            viewLabel={dict.achievements.viewCertificate}
            labels={{ close: dict.actions.close, previous: dict.actions.previous, next: dict.actions.next }}
          />
        </div>
      ) : null}
    </Section>
  );
}
