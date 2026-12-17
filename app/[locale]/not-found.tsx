"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { defaultLocale, getDictionary, isLocale, localePath } from "@/lib/i18n";

export default function NotFound() {
  const first = (usePathname() ?? "").split("/").filter(Boolean)[0] ?? "";
  const locale = isLocale(first) ? first : defaultLocale;
  const dict = getDictionary(locale);
  return (
    <section className="container-page flex min-h-[80svh] flex-col items-start justify-center pt-28">
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="mt-3 text-5xl font-semibold md:text-7xl">{dict.notFound.title}</h1>
      <p className="mt-5 max-w-[48ch] text-lg text-muted">{dict.notFound.text}</p>
      <Link href={localePath(locale)} className={buttonClass({ size: "lg", className: "mt-8" })}>
        {dict.notFound.home}
      </Link>
    </section>
  );
}
