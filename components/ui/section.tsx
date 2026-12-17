import { cn } from "@/lib/utils";

interface SectionProps {
  id?: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
  className?: string;
  /** Heading level: sections on the home page are h2. */
  as?: "h1" | "h2";
}

/** A page section: a large heading on the left, an optional intro on the right. */
export function Section({ id, title, intro, children, className, as: Heading = "h2" }: SectionProps) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={headingId} className={cn("section", className)}>
      <div className="container-page">
        <div data-reveal className="mb-10 grid gap-4 md:mb-14 md:grid-cols-12 md:items-end md:gap-8">
          <Heading id={headingId} className="h-section md:col-span-7">
            {title}
          </Heading>
          {intro ? <p className="max-w-[52ch] text-muted md:col-span-5 md:justify-self-end md:text-[1.0625rem]">{intro}</p> : null}
        </div>
        {children}
      </div>
    </section>
  );
}
