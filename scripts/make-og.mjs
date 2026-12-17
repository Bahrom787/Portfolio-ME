// Renders public/og.png (1200×630) — the preview shown when a link to the site
// is shared. Text comes from data/profile.json. Run after changing the name or role:
//   npm run og
// Needs a local Chrome (set CHROME_PATH if it is not found automatically).
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const profile = JSON.parse(await fs.readFile("data/profile.json", "utf8"));
const font = (pkg, file) => pathToFileURL(path.resolve(`node_modules/@fontsource-variable/${pkg}/files/${file}`)).href;
const esc = (text) => text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"SG";src:url("${font("space-grotesk", "space-grotesk-latin-wght-normal.woff2")}");font-weight:300 700}
@font-face{font-family:"IN";src:url("${font("inter", "inter-latin-wght-normal.woff2")}");font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#08090c;color:#f5f5f7;font-family:"IN",sans-serif;overflow:hidden;position:relative}
.bg{position:absolute;inset:0;background:radial-gradient(52% 60% at 82% 28%,rgba(82,113,255,.7),transparent 70%),radial-gradient(40% 55% at 62% 92%,rgba(139,92,246,.55),transparent 70%),radial-gradient(30% 40% at 100% 80%,rgba(34,211,238,.4),transparent 70%)}
.veil{position:absolute;inset:0;background:linear-gradient(90deg,#08090c 18%,rgba(8,9,12,.25) 75%)}
main{position:absolute;inset:0;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between}
.logo{width:88px;height:88px;border-radius:25px;background:linear-gradient(145deg,#1a2147,#0a0c14);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.18);display:grid;place-items:center;font:700 52px "SG";color:#dfe5ff}
h1{font:600 92px/1 "SG";letter-spacing:-.035em}
h1 span{display:block;color:rgba(245,245,247,.62);margin-top:10px}
p{font-size:28px;color:#9298a3}
</style></head><body><div class="bg"></div><div class="veil"></div><main>
<div class="logo">${esc(profile.monogram)}</div>
<div><h1>${esc(profile.fullName || profile.name)}<span>${esc(profile.role.en)}</span></h1></div>
<p>github.com/${esc(profile.githubUsername)}</p>
</main></body></html>`;

const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
  args: ["--no-sandbox", "--allow-file-access-from-files"],
});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const tmp = path.resolve(".og-tmp.html");
await fs.writeFile(tmp, html);
await page.goto(pathToFileURL(tmp).href);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/og.png", type: "png" });
await browser.close();
await fs.rm(tmp);
console.log("Wrote public/og.png");
