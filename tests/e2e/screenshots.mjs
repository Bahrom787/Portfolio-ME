// Takes pictures of every page for a person to look at (run `npm run build` first):
//   npm run screenshots        → test-results/screenshots/
// Phone (390 px) and desktop (1440 px), all languages; the home page in both themes.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { serveSite } from "./server.mjs";

const DIR = path.resolve("test-results/screenshots");
fs.mkdirSync(DIR, { recursive: true });
const slugs = JSON.parse(fs.readFileSync("data/projects.json", "utf8")).filter((p) => p.visible && p.featured).map((p) => p.slug);
const PATHS = ["/", "/projects/", ...slugs.map((s) => `/projects/${s}/`), "/cv/", "/contact/"];
const SCREENS = { phone: { width: 390, height: 844 }, desktop: { width: 1440, height: 900 } };

const { base, close } = await serveSite();
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
  args: ["--no-sandbox"],
});
for (const [screen, viewport] of Object.entries(SCREENS)) {
  for (const theme of ["dark", "light"]) {
    // Reduced motion shows every block at once, without scrolling to it.
    const context = await browser.newContext({ viewport, reducedMotion: "reduce", isMobile: screen === "phone", hasTouch: screen === "phone" });
    await context.addInitScript((value) => localStorage.setItem("theme", value), theme);
    const page = await context.newPage();
    for (const locale of ["en", "ru", "uz"]) {
      for (const url of theme === "dark" ? PATHS : ["/"]) {
        await page.goto(`${base}/${locale}${url}`, { waitUntil: "networkidle" });
        // Pictures below the fold load only when they come near the screen.
        await page.evaluate(async () => {
          for (const img of document.querySelectorAll("img[loading=lazy]")) img.loading = "eager";
          await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
        });
        const name = [screen, theme, locale, url.replaceAll("/", " ").trim().replaceAll(" ", "-") || "home"].join("_");
        await page.screenshot({ path: path.join(DIR, `${name}.jpg`), type: "jpeg", quality: 70, fullPage: true });
      }
    }
    await context.close();
  }
}
await browser.close();
close();
console.log(`${fs.readdirSync(DIR).length} pictures in ${path.relative(process.cwd(), DIR)}`);
