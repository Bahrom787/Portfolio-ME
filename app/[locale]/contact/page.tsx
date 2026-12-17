import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/contact-form";
import { CopyButton } from "@/components/contact/copy-button";
import { ContactIcon } from "@/components/ui/contact-icon";
import { PageHeader } from "@/components/ui/page-header";
import { contactLinks } from "@/lib/data";
import { getDictionary, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/contact", title: dict.meta.contactTitle, description: dict.meta.contactDescription });
}

export default async function ContactPage({ params }: PageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const links = contactLinks();
  // Both values are public by design; see .env.example.
  const endpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? "";
  const accessKey = process.env.NEXT_PUBLIC_CONTACT_ACCESS_KEY ?? "";
  const copyLabels = { copy: dict.actions.copy, copied: dict.actions.copied, failed: dict.actions.copyFailed };

  return (
    <>
      <PageHeader title={dict.contact.title} intro={dict.contact.intro} />
      <div className="container-page grid gap-12 pb-24 lg:grid-cols-12">
        <section aria-labelledby="contact-links-title" className="lg:col-span-5">
          <h2 id="contact-links-title" className="mb-5 text-2xl font-semibold">
            {dict.contact.links}
          </h2>
          <ul className="grid gap-3">
            {links.map((link) => (
              <li key={link.href} className="card flex flex-wrap items-center justify-between gap-4 p-5">
                <a
                  href={link.href}
                  {...(link.id === "email" ? {} : { target: "_blank", rel: "noopener noreferrer me" })}
                  className="flex min-w-0 items-center gap-4"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-control border border-line bg-surface-2">
                    <ContactIcon id={link.id} className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm text-muted">{link.label}</span>
                    <span className="link-underline block truncate font-medium">{link.value}</span>
                  </span>
                </a>
                <CopyButton value={link.id === "email" ? link.value : link.href} name={link.label} labels={copyLabels} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="contact-form-title" className="lg:col-span-7">
          <h2 id="contact-form-title" className="mb-5 text-2xl font-semibold">
            {dict.contact.formTitle}
          </h2>
          {endpoint ? (
            <div className="card p-6 md:p-8">
              <ContactForm endpoint={endpoint} accessKey={accessKey} labels={dict.contact} />
            </div>
          ) : (
            // No form service configured: say so instead of showing a form that goes nowhere.
            <p className="card p-6 text-text/85 md:p-8">{dict.contact.noForm}</p>
          )}
        </section>
      </div>
    </>
  );
}
