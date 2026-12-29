// Opens every external link of the built site (run `npm run build` first):
//   npm run check:links
// Fails when a page is gone (404, 410) or a repository was made private, so a
// visitor never lands on "not found". Limits and network trouble only warn.
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");
const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://bahrom787.github.io/Portfolio-ME").replace(/\/+$/, "");
const links = new Map(); // address → page it was found on
for (const file of fs.readdirSync(OUT, { recursive: true }).filter((f) => f.endsWith(".html"))) {
  for (const [, href] of fs.readFileSync(path.join(OUT, file), "utf8").matchAll(/<a\b[^>]*?\shref="(https?:\/\/[^"]+)"/g)) {
    const url = href.replaceAll("&amp;", "&");
    if (!url.startsWith(site) && !links.has(url)) links.set(url, file);
  }
}

async function status(url) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "portfolio-link-check" }, signal: AbortSignal.timeout(20_000) });
      await res.body?.cancel();
      if (res.status < 500 || attempt === 3) return res.status;
    } catch (error) {
      if (attempt === 3) return error.cause?.code ?? error.name;
    }
    await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
  }
}

let broken = 0;
for (const [url, page] of links) {
  const result = await status(url);
  const gone = result === 404 || result === 410 || result === "ENOTFOUND";
  if (gone) broken += 1;
  console.log(`${gone ? "✗" : result === 200 ? "✓" : "?"} ${result} ${url}${gone ? ` (on ${page})` : ""}`);
}
console.log(`\n${links.size} external links, ${broken} broken.`);
if (!links.size || broken) process.exit(1);
