"use client";

import { Printer } from "lucide-react";
import { buttonClass } from "@/components/ui/button";

export function PrintButton({ label, hint }: { label: string; hint: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={buttonClass()} title={hint}>
      <Printer aria-hidden />
      {label}
    </button>
  );
}
