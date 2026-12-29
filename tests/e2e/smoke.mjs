// End-to-end checks against the built site in out/ (run `npm run build` first):
//   npm run test:e2e
// Uses the Chrome that is already installed (set CHROME_PATH to override), so
// nothing is downloaded. The script serves out/ itself on a free port. A build
// for a sub-folder is served from that sub-folder, exactly like GitHub Pages:
//   NEXT_PUBLIC_BASE_PATH=/Portfolio-ME npm run build
//   NEXT_PUBLIC_BASE_PATH=/Portfolio-ME npm run test:e2e
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { OUT, serveSite } from "./server.mjs";

const LOCALES = ["en", "ru", "uz"];
const WIDTHS = [375, 390, 768, 1024, 1440, 1920, 2560];
const SAVED_REPO = JSON.parse(fs.readFileSync("data/github-snapshot.json", "utf8")).repos[0].name;

const { base: BASE, prefix: PREFIX, resolveFile, close } = await serveSite();

// ------------------------------------------------------------------ harness
let passed = 0;
const failures = [];
function check(name, ok, detail = "") {
  if (ok) passed += 1;
  else failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
}
async function step(name, fn) {
  try {
    await fn();
  } catch (error) {
    failures.push(`${name} — ${String(error.message).split("\n")[0]}`);
  }
}

const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
  args: ["--no-sandbox"],
});

// Without this the tests would depend on GitHub being reachable from the test machine.
const repo = (name, language, pushed) => ({ name, html_url: `https://github.com/Bahrom787/${name}`, description: null, homepage: null, language, stargazers_count: 1, fork: false, created_at: "2026-01-01T00:00:00Z", pushed_at: pushed });
const GITHUB = {
  user: { public_repos: 23, followers: 4 },
  repos: [repo("TEXTIME", "TypeScript", "2026-12-18T10:00:00Z"), repo("Selfdev", "Python", "2026-12-17T10:00:00Z"), repo("personal-page", "HTML", "2026-12-19T10:00:00Z")],
  events: [{ created_at: "2026-12-18T09:00:00Z" }, { created_at: "2026-12-18T10:00:00Z" }, { created_at: "2026-12-16T10:00:00Z" }],
};
async function mockGithub(context, mode) {
  await context.route("https://api.github.com/**", (route) => {
    const url = route.request().url();
    const headers = { "access-control-allow-origin": "*", "access-control-expose-headers": "x-ratelimit-reset,x-ratelimit-remaining" };
    if (mode === "offline") return route.abort();
    if (mode === "limited") return route.fulfill({ status: 403, headers: { ...headers, "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1900000000" }, json: { message: "rate limit" } });
    if (url.includes("/events")) return route.fulfill({ headers, json: GITHUB.events });
    if (url.includes("/repos")) return route.fulfill({ headers, json: GITHUB.repos });
    return route.fulfill({ headers, json: GITHUB.user });
  });
}

async function newPage(options = {}, github = "ok") {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  await mockGithub(context, github);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    // A refused request to GitHub is logged by the browser itself; the fallback is tested separately.
    if (m.type() === "error" && !/api\.github\.com|Failed to load resource/.test(m.text())) errors.push(`console: ${m.text()}`);
  });
  return { context, page, errors };
}

// ------------------------------------------------------------- page list
const projectSlugs = fs.readdirSync(path.join(OUT, "en", "projects"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const postSlugs = fs.existsSync(path.join(OUT, "en", "blog"))
  ? fs.readdirSync(path.join(OUT, "en", "blog"), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== "no-posts-yet").map((d) => d.name)
  : [];
const PATHS = ["/", "/projects/", ...projectSlugs.map((s) => `/projects/${s}/`), "/blog/", ...postSlugs.map((s) => `/blog/${s}/`), "/cv/", "/contact/"];
const PAGES = LOCALES.flatMap((locale) => PATHS.map((p) => `/${locale}${p}`));

// 1. Every page in every language: loads, one h1, right lang, metadata, no errors, no sideways scroll.
const internalLinks = new Map(); // href -> page it was found on
{
  const { context, page, errors } = await newPage();
  page.on("response", (r) => {
    if (r.url().startsWith(BASE) && r.status() >= 400) errors.push(`${r.status()}: ${r.url()}`);
  });
  for (const url of PAGES) {
    await step(`page ${url}`, async () => {
      errors.length = 0;
      const response = await page.goto(BASE + url, { waitUntil: "networkidle" });
      check(`${url} answers 200`, response.status() === 200, `status ${response.status()}`);
      check(`${url} has one h1`, (await page.locator("h1").count()) === 1);
      check(`${url} has lang`, (await page.getAttribute("html", "lang")) === url.split("/")[1]);
      check(`${url} has a title`, (await page.title()).length > 5);
      check(`${url} has a description`, ((await page.getAttribute('meta[name="description"]', "content")) ?? "").length > 30);
      check(`${url} has a canonical link`, ((await page.getAttribute('link[rel="canonical"]', "href")) ?? "").endsWith(url));
      check(`${url} has hreflang for 3 languages`, (await page.locator('link[rel="alternate"][hreflang]').count()) >= 4);
      check(`${url} has Open Graph image`, ((await page.getAttribute('meta[property="og:image"]', "content")) ?? "").includes("og.png"));
      check(`${url} has JSON-LD`, (await page.locator('script[type="application/ld+json"]').count()) >= 1);
      const missingAlt = await page.locator("img:not([alt])").count();
      check(`${url} images have alt`, missingAlt === 0, `${missingAlt} without alt`);
      for (const href of await page.$$eval("a[href]", (links) => links.map((a) => a.getAttribute("href")))) {
        if (href.startsWith("/") && !internalLinks.has(href)) internalLinks.set(href, url);
      }
      // Pictures below the fold load lazily, so their files are checked by address.
      const files = await page.$$eval("img[src], source[srcset], link[rel~=icon], link[rel=apple-touch-icon], link[rel=manifest]", (els) =>
        els.flatMap((el) => [el.getAttribute("src"), el.getAttribute("href"), ...(el.getAttribute("srcset") ?? "").split(",").map((s) => s.trim().split(" ")[0])]).filter(Boolean),
      );
      for (const file of new Set(files)) check(`${file} (on ${url}) exists`, resolveFile(file) !== null);
      check(`${url} has no console errors`, errors.length === 0, errors.join(" | "));
    });
  }
  // Responsive: no horizontal scrolling at any required width (home, projects, a case study, cv, contact).
  for (const url of ["/en/", "/ru/projects/", `/uz/projects/${projectSlugs[0]}/`, "/ru/cv/", "/en/contact/"]) {
    for (const width of WIDTHS) {
      await step(`responsive ${url} @${width}`, async () => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(BASE + url, { waitUntil: "domcontentloaded" });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        check(`${url} fits ${width}px`, overflow <= 0, `${overflow}px wider than the screen`);
      });
    }
  }
  await context.close();
}

// 2. Every internal link and anchor points to something that exists.
{
  const idCache = new Map();
  const idsOf = (file) => {
    if (!idCache.has(file)) idCache.set(file, new Set([...fs.readFileSync(file, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
    return idCache.get(file);
  };
  for (const [href, source] of internalLinks) {
    const [pathname, hash] = href.split("#");
    const file = resolveFile(pathname);
    check(`link ${href} (on ${source}) exists`, file !== null);
    if (file && hash && file.endsWith(".html")) check(`anchor ${href} (on ${source}) exists`, idsOf(file).has(decodeURIComponent(hash)));
  }
  // Addresses for search engines: every page of the sitemap was really built.
  const site = fs.readFileSync(path.join(OUT, "robots.txt"), "utf8").match(/Sitemap: (.+)\/sitemap\.xml/)[1];
  const listed = [...fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  check("sitemap is not empty", listed.length >= LOCALES.length * 5, `${listed.length} addresses`);
  for (const address of listed) check(`sitemap address ${address} exists`, address.startsWith(site) && resolveFile(PREFIX + address.slice(site.length)) !== null);
  const root = fs.readFileSync(path.join(OUT, "index.html"), "utf8");
  check("the start page has a preview for messengers", root.includes(`property="og:image" content="${site}/og.png"`) && resolveFile(`${PREFIX}/og.png`) !== null);
  check("internal links were collected", internalLinks.size > 30, `${internalLinks.size} links`);
}

// 3. "/" sends the visitor to their language.
await step("root redirect", async () => {
  const { context, page } = await newPage({ locale: "en-US" });
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  check("/ → /en/ by default", new URL(page.url()).pathname === `${PREFIX}/en/`, page.url());
  await page.evaluate(() => localStorage.setItem("locale", "uz"));
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  check("/ → saved language", new URL(page.url()).pathname === `${PREFIX}/uz/`, page.url());
  await context.close();
  const ru = await newPage({ locale: "ru-RU" });
  await ru.page.goto(BASE + "/", { waitUntil: "networkidle" });
  check("/ → browser language", new URL(ru.page.url()).pathname === `${PREFIX}/ru/`, ru.page.url());
  await ru.context.close();
  const missing = await newPage();
  const response = await missing.page.goto(BASE + "/en/no-such-page/");
  check("unknown address answers 404 with links", response.status() === 404 && (await missing.page.locator('a[href$="/en/"]').count()) === 1);
  await missing.context.close();
});

// 4. Theme, language, command palette, keyboard.
await step("theme and language", async () => {
  const { context, page, errors } = await newPage();
  await page.goto(BASE + "/en/", { waitUntil: "networkidle" });
  check("dark theme by default", (await page.getAttribute("html", "data-theme")) === "dark");
  await page.getByRole("button", { name: "Switch theme" }).click();
  check("theme switches to light", (await page.getAttribute("html", "data-theme")) === "light");
  await page.reload({ waitUntil: "networkidle" });
  check("theme is remembered", (await page.getAttribute("html", "data-theme")) === "light");
  check("light theme changes the background", (await page.evaluate(() => getComputedStyle(document.body).backgroundColor)) === "rgb(245, 246, 248)");

  await page.goto(BASE + "/en/projects/", { waitUntil: "networkidle" });
  await page.getByRole("navigation", { name: "Language" }).getByRole("link", { name: "Русский" }).click();
  await page.waitForURL("**/ru/projects/");
  check("language switch keeps the page", (await page.getAttribute("html", "lang")) === "ru");
  check("language switch translates the heading", (await page.locator("h1").innerText()) === "Проекты");
  check("language choice is saved", (await page.evaluate(() => localStorage.getItem("locale"))) === "ru");
  check("no errors while switching", errors.length === 0, errors.join(" | "));

  // A menu link to a section of the home page must land on that section.
  await page.goto(BASE + "/en/projects/", { waitUntil: "networkidle" });
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "GitHub" }).click();
  await page.waitForURL("**/en/#github");
  await page.waitForFunction(() => { const top = document.getElementById("github")?.getBoundingClientRect().top ?? -1; return top >= 0 && top < 200; }, null, { timeout: 5000 }).catch(() => {});
  const top = await page.evaluate(() => Math.round(document.getElementById("github").getBoundingClientRect().top));
  check("menu link scrolls to its section", top >= 0 && top < 200, `section top is at ${top}px`);
  await context.close();
});

await step("command palette", async () => {
  const { context, page, errors } = await newPage();
  await page.goto(BASE + "/en/", { waitUntil: "networkidle" });
  await page.keyboard.press("Control+k");
  const input = page.getByPlaceholder("Search pages, projects and posts…");
  await input.waitFor({ state: "visible" });
  check("Ctrl+K opens the palette", await input.isVisible());
  await input.fill("karate");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/en/projects/karate/");
  check("palette opens a project", (await page.locator("h1").innerText()) === "KARATE");
  await page.keyboard.press("Meta+k");
  await input.waitFor({ state: "visible" });
  await page.keyboard.press("Escape");
  await input.waitFor({ state: "hidden" });
  check("Esc closes the palette", !(await input.isVisible()));
  await page.keyboard.press("Control+k");
  await input.fill("switch theme");
  await page.keyboard.press("Enter");
  check("palette switches the theme", (await page.getAttribute("html", "data-theme")) === "light");
  await page.keyboard.press("Control+k");
  await input.fill("Русский");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/ru/projects/karate/");
  check("palette switches the language", (await page.getAttribute("html", "lang")) === "ru");
  check("no errors in the palette", errors.length === 0, errors.join(" | "));
  await context.close();
});

await step("keyboard navigation", async () => {
  const { context, page } = await newPage();
  await page.goto(BASE + "/en/", { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  const first = await page.evaluate(() => ({ text: document.activeElement?.textContent, href: document.activeElement?.getAttribute("href") }));
  check("first Tab stop is the skip link", first.href === "#main" && first.text === "Skip to content", JSON.stringify(first));
  await page.keyboard.press("Enter");
  check("skip link moves focus to the content", (await page.evaluate(() => document.activeElement?.id)) === "main");
  // Every focusable control must show a focus ring.
  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  check("focus is visible", outline !== "none", outline);
  await context.close();
});

// 5. Mobile menu.
await step("mobile menu", async () => {
  const { context, page, errors } = await newPage({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  await page.goto(BASE + "/en/", { waitUntil: "networkidle" });
  check("desktop nav is hidden on a phone", !(await page.getByRole("navigation", { name: "Main navigation" }).first().isVisible()));
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Menu" });
  await dialog.waitFor({ state: "visible" });
  check("menu opens as a dialog", await dialog.isVisible());
  check("focus stays inside the menu", await page.evaluate(() => document.querySelector('[role="dialog"]').contains(document.activeElement)));
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.getByRole("button", { name: "Open menu" }).click();
  await dialog.getByRole("link", { name: "Projects" }).click();
  await page.waitForURL("**/en/projects/");
  check("menu link navigates and closes the menu", !(await dialog.isVisible()));
  check("no errors in the mobile menu", errors.length === 0, errors.join(" | "));
  await context.close();
});

// 6. Project filters live in the URL.
await step("project filters", async () => {
  const { context, page } = await newPage();
  await page.goto(BASE + "/en/projects/", { waitUntil: "networkidle" });
  const count = async () => page.locator("article").count();
  const all = await count();
  await page.getByRole("button", { name: "React", exact: true }).click();
  check("filter is written to the URL", page.url().endsWith("?tech=React"), page.url());
  const filtered = await count();
  check("filter narrows the list", filtered > 0 && filtered < all, `${filtered} of ${all}`);
  await page.reload({ waitUntil: "networkidle" });
  check("a shared link keeps the filter", (await count()) === filtered && (await page.getByRole("button", { name: "React", exact: true }).getAttribute("aria-pressed")) === "true");
  await page.getByRole("button", { name: "Completed", exact: true }).click();
  check("two filters combine", page.url().includes("tech=React") && page.url().includes("status=completed") && (await count()) === 1);
  await page.goto(BASE + "/en/projects/?tech=Python&status=archived", { waitUntil: "networkidle" });
  check("unknown filter values are ignored", (await count()) > 0);
  await page.goto(BASE + "/en/projects/#textime", { waitUntil: "networkidle" });
  check("a project has its own link", await page.locator("#textime").isVisible());
  await context.close();
});

// 7. Screenshot viewer.
await step("lightbox", async () => {
  const { context, page, errors } = await newPage();
  await page.goto(BASE + "/en/projects/aether-browser/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^Open full screen/ }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor({ state: "visible" });
  check("screenshot opens full screen", await dialog.locator("img").isVisible());
  check("counter starts at 1", (await dialog.innerText()).includes("1 / 2"));
  await page.keyboard.press("ArrowRight");
  check("arrow key shows the next screenshot", (await dialog.innerText()).includes("2 / 2"));
  await dialog.getByRole("button", { name: "Previous" }).click();
  check("button shows the previous screenshot", (await dialog.innerText()).includes("1 / 2"));
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  check("Esc closes the viewer", !(await dialog.isVisible()));
  await page.goto(BASE + "/en/projects/karate/", { waitUntil: "networkidle" });
  check("a project without screenshots says so", await page.getByText("There are no screenshots of this project yet").isVisible());
  check("no errors in the viewer", errors.length === 0, errors.join(" | "));
  await context.close();
});

// 8. GitHub dashboard: live data, rate limit, offline.
for (const [mode, expected] of [["ok", "Live from GitHub"], ["limited", "GitHub's request limit is reached"], ["offline", "GitHub could not be reached"]]) {
  await step(`github dashboard: ${mode}`, async () => {
    const { context, page, errors } = await newPage({}, mode);
    await page.goto(BASE + "/en/#github", { waitUntil: "networkidle" });
    const section = page.locator("#github");
    await section.getByText(expected).waitFor({ state: "visible", timeout: 8000 });
    check(`dashboard (${mode}) explains its state`, true);
    if (mode === "ok") {
      const listed = await section.locator("#gh-recent ~ ul a").allInnerTexts();
      check("live data replaces the saved copy", listed.join() === "TEXTIME,Selfdev", listed.join());
      check("a repository that is not on the site stays hidden", !(await section.innerText()).includes("personal-page"));
      check("activity chart appears when there is data", await section.getByRole("heading", { name: "Public activity" }).isVisible());
      check("build-time commits stay", (await section.locator("#gh-commits ~ ul li").count()) > 0);
      const cached = await page.evaluate(() => localStorage.getItem("github-dashboard-v1"));
      check("live data is cached", cached !== null && JSON.parse(cached).data.publicRepos === 23);
      let calls = 0;
      page.on("request", (r) => r.url().includes("api.github.com") && (calls += 1));
      await page.reload({ waitUntil: "networkidle" });
      await section.getByText("Live from GitHub").waitFor({ state: "visible" });
      check("a second visit uses the cache, not the API", calls === 0, `${calls} calls`);
    } else {
      check(`saved copy is shown (${mode})`, (await section.getByText("Saved copy", { exact: true }).isVisible()) && (await section.getByRole("link", { name: SAVED_REPO, exact: true }).first().isVisible()));
    }
    check(`no errors in dashboard (${mode})`, errors.length === 0, errors.join(" | "));
    await context.close();
  });
}

// 9. Contact page: copy button, and the form when a form service is configured.
await step("contact", async () => {
  const { context, page, errors } = await newPage({ permissions: ["clipboard-read", "clipboard-write"] });
  await page.goto(BASE + "/en/contact/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Copy: GitHub" }).click();
  check("copy button copies the link", (await page.evaluate(() => navigator.clipboard.readText())) === "https://github.com/Bahrom787");
  check("copy button confirms", await page.getByText("Copied").isVisible());

  const form = page.locator("form");
  if ((await form.count()) === 0) {
    check("without a form service the page says so", await page.getByText("A contact form is not connected yet").isVisible());
    console.log("  contact form: not configured in this build (honest fallback checked)");
  } else {
    let posted = null;
    let mode = "ok";
    // Every address outside the site is answered here, so a build with the real
    // form service never sends it a test message.
    await context.route((url) => !url.href.startsWith(BASE) && url.hostname !== "api.github.com", async (route) => {
      posted = JSON.parse(route.request().postData());
      const headers = { "access-control-allow-origin": "*" };
      if (mode === "network") return route.abort();
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: { ...headers, "access-control-allow-headers": "*" } });
      return route.fulfill({ status: mode === "ok" ? 200 : 422, headers, json: mode === "ok" ? { ok: true } : { error: "invalid" } });
    });
    await page.getByRole("button", { name: "Send message" }).click();
    check("empty form shows four errors", (await page.locator('[aria-invalid="true"]').count()) === 4);
    check("focus moves to the first invalid field", (await page.evaluate(() => document.activeElement?.id)) === "contact-name");
    await page.getByLabel("Name", { exact: true }).fill("Test Visitor");
    await page.getByLabel("Email", { exact: true }).fill("visitor@example.com");
    await page.getByLabel("Subject", { exact: true }).fill("Hello from the test");
    await page.getByLabel("Message", { exact: true }).fill("This is a test message from the end-to-end check.");
    await page.waitForTimeout(3200); // the form refuses submissions faster than a person can type
    await page.getByRole("button", { name: "Send message" }).click();
    await page.getByText("Message sent.").waitFor({ state: "visible" });
    check("message is really posted", posted?.email === "visitor@example.com" && posted?.subject === "Hello from the test");
    check("form is cleared after sending", (await page.getByLabel("Message", { exact: true }).inputValue()) === "");
    for (const [next, text] of [["fail", "The message was not sent."], ["network", "No connection to the form service."]]) {
      mode = next;
      await page.getByLabel("Name", { exact: true }).fill("Test Visitor");
      await page.getByLabel("Email", { exact: true }).fill("visitor@example.com");
      await page.getByLabel("Subject", { exact: true }).fill("Hello again");
      await page.getByLabel("Message", { exact: true }).fill("Another message for the failure path.");
      await page.getByRole("button", { name: "Send message" }).click();
      await page.getByText(text).waitFor({ state: "visible" });
      check(`form reports "${next}" honestly`, (await page.getByLabel("Message", { exact: true }).inputValue()) !== "");
    }
    console.log("  contact form: configured, send / reject / network paths checked");
  }
  check("no errors on the contact page", errors.length === 0, errors.join(" | "));
  await context.close();
});

// 10. CV prints without the site chrome; reduced motion shows everything at once.
await step("cv and reduced motion", async () => {
  const { context, page } = await newPage();
  await page.goto(BASE + "/en/cv/", { waitUntil: "networkidle" });
  check("print button is there", await page.getByRole("button", { name: "Print or save as PDF" }).isVisible());
  await page.emulateMedia({ media: "print" });
  check("header is hidden in print", !(await page.locator("header.no-print").isVisible()));
  check("cv text is black on white in print", (await page.evaluate(() => getComputedStyle(document.querySelector("article h1")).color)) === "rgb(0, 0, 0)");
  await context.close();

  const calm = await newPage({ reducedMotion: "reduce" });
  await calm.page.goto(BASE + "/en/", { waitUntil: "networkidle" });
  const hidden = await calm.page.$$eval("[data-reveal]", (els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length);
  check("reduced motion shows all content without scrolling", hidden === 0, `${hidden} hidden blocks`);
  const running = await calm.page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
  check("reduced motion leaves no running animations", running === 0, `${running} running`);
  await calm.context.close();
});

await browser.close();
close();

console.log(`\n${passed} checks passed, ${failures.length} failed (${PAGES.length} pages, ${internalLinks.size} internal links).`);
if (failures.length) {
  for (const failure of failures) console.log(`  ✗ ${failure}`);
  process.exit(1);
}
