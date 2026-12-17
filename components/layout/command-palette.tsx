"use client";

import { useRouter, usePathname } from "next/navigation";
import { Command } from "cmdk";
import { Copy, FileText, FolderGit2, Languages, PanelsTopLeft, SunMoon } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { locales, localeNames, switchLocalePath, type Dictionary, type Locale } from "@/lib/i18n";
import type { CopyItem, SearchItem } from "@/types/search";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  dict: Dictionary;
  items: SearchItem[];
  copyItems: CopyItem[];
}

const itemClass =
  "flex cursor-pointer items-center gap-3 rounded-[0.6rem] px-3 py-2.5 text-sm text-text data-[selected=true]:bg-surface-2 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted";
const groupClass =
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted";

// Plain substring search: every typed word must occur in the title, subtitle or
// keywords. cmdk's default fuzzy scoring matched scattered letters, which put
// unrelated projects above the command the visitor typed.
function matches(value: string, search: string, keywords?: string[]): number {
  const haystack = `${value} ${keywords?.join(" ") ?? ""}`.toLowerCase();
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return words.every((word) => haystack.includes(word)) ? 1 : 0;
}

/** Global search and commands (Ctrl+K / ⌘K): pages, projects, posts, theme, language, copy contacts. */
export function CommandPalette({ open, onOpenChange, locale, dict, items, copyItems }: CommandPaletteProps) {
  const router = useRouter();
  const pathname = usePathname() ?? `/${locale}/`;
  const { toggle } = useTheme();

  const run = (action: () => void) => {
    onOpenChange(false);
    action();
  };

  const groups: { key: SearchItem["group"]; heading: string; icon: React.ReactNode }[] = [
    { key: "pages", heading: dict.palette.pages, icon: <PanelsTopLeft aria-hidden /> },
    { key: "projects", heading: dict.palette.projects, icon: <FolderGit2 aria-hidden /> },
    { key: "posts", heading: dict.palette.posts, icon: <FileText aria-hidden /> },
  ];

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label={dict.palette.title}
      filter={matches}
      overlayClassName="fixed inset-0 z-50 bg-bg/70 backdrop-blur-md"
      contentClassName="fixed left-1/2 top-[12vh] z-50 w-[calc(100vw-1.5rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-panel border border-line bg-surface shadow-2xl"
    >
      <Command.Input
        placeholder={dict.palette.placeholder}
        className="w-full border-b border-line bg-transparent px-5 py-4 text-base outline-none placeholder:text-muted"
      />
      <Command.List className="max-h-[min(60vh,26rem)] overflow-y-auto p-2">
        <Command.Empty className="px-3 py-8 text-center text-sm text-muted">{dict.palette.empty}</Command.Empty>

        {groups.map((group) => {
          const list = items.filter((item) => item.group === group.key);
          if (!list.length) return null;
          return (
            <Command.Group key={group.key} heading={group.heading} className={groupClass}>
              {list.map((item) => (
                <Command.Item
                  key={item.href}
                  value={`${item.title} ${item.subtitle ?? ""} ${item.href}`}
                  keywords={item.keywords}
                  onSelect={() => run(() => router.push(item.href))}
                  className={itemClass}
                >
                  {group.icon}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{item.title}</span>
                    {item.subtitle ? <span className="block truncate text-xs text-muted">{item.subtitle}</span> : null}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>
          );
        })}

        <Command.Group heading={dict.palette.actions} className={groupClass}>
          <Command.Item onSelect={() => run(toggle)} className={itemClass}>
            <SunMoon aria-hidden />
            {dict.palette.toggleTheme}
          </Command.Item>
          {locales
            .filter((l) => l !== locale)
            .map((l) => (
              <Command.Item
                key={l}
                value={`${dict.palette.switchTo} ${localeNames[l]} ${l}`}
                onSelect={() =>
                  run(() => {
                    try {
                      localStorage.setItem("locale", l);
                    } catch {
                      // ignore
                    }
                    router.push(switchLocalePath(pathname, l));
                  })
                }
                className={itemClass}
              >
                <Languages aria-hidden />
                <span>
                  {dict.palette.switchTo} <span lang={l}>{localeNames[l]}</span>
                </span>
              </Command.Item>
            ))}
          {copyItems.map((item) => (
            <Command.Item
              key={item.label}
              value={`${dict.palette.copy} ${item.label} ${item.value}`}
              onSelect={() => run(() => void navigator.clipboard?.writeText(item.value).catch(() => undefined))}
              className={itemClass}
            >
              <Copy aria-hidden />
              <span className="min-w-0 flex-1 truncate">
                {dict.palette.copy}: {item.label}
              </span>
              <span className="truncate font-mono text-xs text-muted">{item.value}</span>
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
