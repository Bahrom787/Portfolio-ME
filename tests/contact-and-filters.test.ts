import { describe, expect, it } from "vitest";
import { sendContact, validateContact } from "@/lib/contact";
import { extractToc } from "@/lib/content";
import { filterProjects, filterQuery, parseFilter } from "@/lib/project-filter";

const valid = { name: "Ada", email: "ada@example.com", subject: "Hello", message: "A message that is long enough." };

describe("contact form", () => {
  it("accepts a valid message", () => {
    expect(validateContact(valid)).toEqual([]);
  });

  it("names every invalid field", () => {
    expect(validateContact({ name: " ", email: "nope", subject: "a", message: "short" })).toEqual(["name", "email", "subject", "message"]);
    expect(validateContact({ ...valid, email: "a@b" })).toEqual(["email"]);
  });

  it("sends trimmed JSON and reports success", async () => {
    let sent: { url: string; body: Record<string, string> } | null = null;
    const result = await sendContact("https://forms.example/f/1", "key", { ...valid, name: "  Ada  " }, async (url, init) => {
      sent = { url, body: JSON.parse(init.body) };
      return { ok: true, json: async () => ({ success: true }) };
    });
    expect(result).toBe("sent");
    expect(sent).toEqual({ url: "https://forms.example/f/1", body: { ...valid, access_key: "key" } });
  });

  it("reports a rejected message and a network failure differently", async () => {
    expect(await sendContact("https://x", "", valid, async () => ({ ok: false, json: async () => ({}) }))).toBe("failed");
    expect(await sendContact("https://x", "", valid, async () => ({ ok: true, json: async () => ({ success: false }) }))).toBe("failed");
    expect(
      await sendContact("https://x", "", valid, async () => {
        throw new TypeError("Failed to fetch");
      }),
    ).toBe("network");
  });
});

describe("project filters", () => {
  const list = [
    { slug: "a", tech: ["React", "Python"], status: "completed" as const },
    { slug: "b", tech: ["React"], status: "active" as const },
    { slug: "c", tech: ["Python"], status: "active" as const },
  ];

  it("filters by technology, status, or both", () => {
    expect(filterProjects(list, { tech: "React", status: null }).map((p) => p.slug)).toEqual(["a", "b"]);
    expect(filterProjects(list, { tech: null, status: "active" }).map((p) => p.slug)).toEqual(["b", "c"]);
    expect(filterProjects(list, { tech: "Python", status: "active" }).map((p) => p.slug)).toEqual(["c"]);
    expect(filterProjects(list, { tech: null, status: null })).toHaveLength(3);
  });

  it("round-trips through the URL and ignores unknown values", () => {
    const query = filterQuery({ tech: "Next.js", status: "in-development" });
    expect(query).toBe("?tech=Next.js&status=in-development");
    expect(parseFilter(new URLSearchParams(query), ["Next.js"], ["in-development"])).toEqual({ tech: "Next.js", status: "in-development" });
    expect(parseFilter(new URLSearchParams("?tech=<script>&status=hacked"), ["React"], ["active"])).toEqual({ tech: null, status: null });
    expect(filterQuery({ tech: null, status: null })).toBe("");
  });
});

describe("table of contents", () => {
  it("lists h2 and h3 headings and skips code blocks", () => {
    const toc = extractToc("## First part\n\ntext\n\n```md\n## not a heading\n```\n\n### Sub *part*\n\n## First part\n");
    expect(toc).toEqual([
      { id: "first-part", text: "First part", level: 2 },
      { id: "sub-part", text: "Sub part", level: 3 },
      { id: "first-part-1", text: "First part", level: 2 },
    ]);
  });
});
