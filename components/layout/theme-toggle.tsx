"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { buttonClass } from "@/components/ui/button";

export function ThemeToggle({ labels }: { labels: { toggle: string; light: string; dark: string } }) {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      className={buttonClass({ variant: "ghost", size: "icon" })}
      aria-label={labels.toggle}
      title={theme === "dark" ? labels.light : labels.dark}
    >
      <Sun aria-hidden className="hidden dark:block" />
      <Moon aria-hidden className="dark:hidden" />
    </button>
  );
}
