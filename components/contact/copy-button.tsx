"use client";

import { Check, Copy, X } from "lucide-react";
import { useCopy } from "@/hooks/use-copy";
import { buttonClass } from "@/components/ui/button";

export function CopyButton({ value, labels, name }: { value: string; name: string; labels: { copy: string; copied: string; failed: string } }) {
  const { state, copy } = useCopy();
  const text = state === "copied" ? labels.copied : state === "failed" ? labels.failed : labels.copy;
  return (
    <button type="button" onClick={() => void copy(value)} className={buttonClass({ variant: "outline", size: "sm" })} aria-label={`${labels.copy}: ${name}`}>
      {state === "copied" ? <Check aria-hidden /> : state === "failed" ? <X aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite">{text}</span>
    </button>
  );
}
