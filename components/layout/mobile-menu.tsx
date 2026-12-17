"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { X } from "lucide-react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { buttonClass } from "@/components/ui/button";
import type { NavItem } from "@/components/layout/header";
import type { Dictionary, Locale } from "@/lib/i18n";

interface MobileMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  dict: Dictionary;
  nav: NavItem[];
}

/** Full-screen menu for small screens. Radix Dialog traps focus and closes on Esc. */
export function MobileMenu({ open, onOpenChange, locale, dict, nav }: MobileMenuProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-bg/70 backdrop-blur-md data-[state=open]:animate-[page-enter_0.2s_ease]" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-3 top-3 z-50 max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-panel border border-line bg-surface p-5 shadow-2xl data-[state=open]:animate-[fade-up_0.3s_var(--ease-out-soft)]"
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="font-display text-lg font-semibold">{dict.nav.menu}</Dialog.Title>
            <Dialog.Close className={buttonClass({ variant: "ghost", size: "icon" })} aria-label={dict.nav.closeMenu}>
              <X aria-hidden />
            </Dialog.Close>
          </div>
          <nav aria-label={dict.nav.main} className="mt-4">
            <ul className="grid">
              {nav.map((item) => (
                <li key={item.href} className="border-b border-line last:border-0">
                  <Link
                    href={item.href}
                    onClick={() => onOpenChange(false)}
                    className="block py-3.5 font-display text-2xl font-medium tracking-tight"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="text-sm text-muted">{dict.lang.label}</span>
            <LanguageSwitcher locale={locale} label={dict.lang.label} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
