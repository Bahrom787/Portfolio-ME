"use client";

import { FileText } from "lucide-react";
import { Lightbox, useLightbox, type LightboxItem, type LightboxLabels } from "@/components/ui/lightbox";

export interface CertificateView {
  id: string;
  title: string;
  issuer: string;
  date: string;
  item: LightboxItem;
}

/** Certificates open in the full-screen viewer: images directly, PDFs in a frame. */
export function Certificates({ certificates, labels, viewLabel }: { certificates: CertificateView[]; labels: LightboxLabels; viewLabel: string }) {
  const { index, setIndex } = useLightbox();
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {certificates.map((certificate, i) => (
          <li key={certificate.id}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${viewLabel}: ${certificate.title}`}
              className="card spotlight flex w-full items-start gap-4 p-5 text-left transition-colors hover:border-line-strong"
            >
              <FileText aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
              <span>
                <span className="block font-medium">{certificate.title}</span>
                <span className="block text-sm text-muted">{[certificate.issuer, certificate.date].filter(Boolean).join(", ")}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox items={certificates.map((c) => c.item)} index={index} onIndexChange={setIndex} labels={labels} />
    </>
  );
}
