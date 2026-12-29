import { GithubDashboard } from "@/components/github/dashboard";
import { Section } from "@/components/ui/section";
import { githubSnapshot, shownRepos, socials } from "@/lib/data";
import type { Dictionary, Locale } from "@/lib/i18n";

export function Github({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  if (!githubSnapshot.repos.length) return null;
  return (
    <Section id="github" title={dict.github.title} intro={dict.github.intro}>
      <div data-reveal>
        <GithubDashboard
          snapshot={githubSnapshot}
          shown={shownRepos}
          locale={locale}
          labels={dict.github}
          profileUrl={socials.github || `https://github.com/${githubSnapshot.username}`}
        />
      </div>
    </Section>
  );
}
