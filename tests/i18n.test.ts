import { describe, expect, it } from "vitest";
import en from "@/locales/en.json";
import ru from "@/locales/ru.json";
import uz from "@/locales/uz.json";
import { formatDate, localePath, pick, switchLocalePath } from "@/lib/i18n";

function keys(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

describe("translations", () => {
  it("have the same keys in every language", () => {
    const reference = keys(en).sort();
    expect(keys(ru).sort()).toEqual(reference);
    expect(keys(uz).sort()).toEqual(reference);
  });

  it("have no empty strings", () => {
    for (const dict of [en, ru, uz]) {
      const empty = keys(dict).filter((key) => {
        const value = key.split(".").reduce<unknown>((acc, part) => (acc as Record<string, unknown>)[part], dict);
        return typeof value !== "string" || value.trim() === "";
      });
      expect(empty).toEqual([]);
    }
  });
});

describe("locale helpers", () => {
  it("builds paths with a trailing slash", () => {
    expect(localePath("en")).toBe("/en/");
    expect(localePath("ru", "/projects")).toBe("/ru/projects/");
    expect(localePath("uz", "projects/karate/")).toBe("/uz/projects/karate/");
  });

  it("keeps anchors and query strings", () => {
    expect(localePath("en", "/#about")).toBe("/en/#about");
    expect(localePath("en", "/projects?tech=React")).toBe("/en/projects/?tech=React");
    expect(localePath("ru", "/projects#selfdev")).toBe("/ru/projects/#selfdev");
  });

  it("switches the language of the current page", () => {
    expect(switchLocalePath("/en/projects/karate/", "ru")).toBe("/ru/projects/karate/");
    expect(switchLocalePath("/uz/", "en")).toBe("/en/");
    expect(switchLocalePath("/", "ru")).toBe("/ru/");
  });

  it("falls back to English when a translation is missing", () => {
    expect(pick({ en: "Hello", ru: "Привет" }, "ru")).toBe("Привет");
    expect(pick({ en: "Hello" }, "uz")).toBe("Hello");
    expect(pick(null, "en")).toBe("");
  });

  it("returns the input when a date cannot be parsed", () => {
    expect(formatDate("not a date", "en")).toBe("not a date");
    expect(formatDate("2026-12-17T00:00:00Z", "en")).toContain("2026");
  });
});
