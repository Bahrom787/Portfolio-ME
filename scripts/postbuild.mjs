// Runs after `next build`. Writes two plain HTML files into out/:
//   index.html — "/" sends the visitor to their language (saved choice, then
//                browser language, then English);
//   404.html   — shown by static hosts for unknown addresses.
// Both are self-contained so they work on any static host and sub-folder.
import fs from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve("out");
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
const site = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://bahrom787.github.io/Portfolio-ME")
).replace(/\/+$/, "");
const locales = ["en", "ru", "uz"];
const profile = JSON.parse(await fs.readFile(path.resolve("data/profile.json"), "utf8"));
const name = profile.fullName || profile.name;
// Messengers do not run the redirect script, so "/" needs its own preview.
const meta = JSON.parse(await fs.readFile(path.resolve("locales/en.json"), "utf8")).meta;
const escape = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const title = escape(meta.homeTitle);
const description = escape(meta.homeDescription);

const style = `html{color-scheme:dark light}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#08090c;color:#f5f5f7;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}main{padding:2rem;max-width:34rem}h1{font-size:2.25rem;line-height:1.1;margin:0 0 1rem;letter-spacing:-.02em}p{color:#9298a3;margin:0 0 1.5rem}a{color:#9fb0ff}ul{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:1.25rem}@media (prefers-color-scheme:light){body{background:#f5f6f8;color:#0b0d12}p{color:#565d6b}a{color:#3550e0}}`;

const langLinks = `<ul><li><a href="${base}/en/" hreflang="en" lang="en">English</a></li><li><a href="${base}/ru/" hreflang="ru" lang="ru">Русский</a></li><li><a href="${base}/uz/" hreflang="uz" lang="uz">Oʻzbekcha</a></li></ul>`;

const index = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name} — Portfolio</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${site}/en/">
<link rel="icon" href="${base}/icons/icon-192.png" type="image/png">
<meta property="og:type" content="website">
<meta property="og:url" content="${site}/">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${site}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${locales.map((l) => `<link rel="alternate" hreflang="${l}" href="${site}/${l}/">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${site}/en/">
<script>(function(){var s=${JSON.stringify(locales)},l=null;try{l=localStorage.getItem("locale")}catch(e){}if(s.indexOf(l)<0){l="en";var n=navigator.languages||[navigator.language||""];for(var i=0;i<n.length;i++){var c=String(n[i]).slice(0,2).toLowerCase();if(s.indexOf(c)>=0){l=c;break}}}location.replace(${JSON.stringify(base)}+"/"+l+"/"+location.search+location.hash)})();</script>
<noscript><meta http-equiv="refresh" content="0; url=${base}/en/"></noscript>
<style>${style}</style>
</head>
<body><main><h1>${name}</h1><p>Choose a language.</p>${langLinks}</main></body>
</html>
`;

const notFound = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page not found — ${name}</title>
<style>${style}</style>
</head>
<body><main><h1>Page not found</h1><p>This address does not exist. It may have been moved or typed with a mistake.</p>${langLinks}</main></body>
</html>
`;

await fs.writeFile(path.join(OUT, "index.html"), index);
await fs.writeFile(path.join(OUT, "404.html"), notFound);
// GitHub Pages must not run Jekyll, or it would skip the _next folder.
await fs.writeFile(path.join(OUT, ".nojekyll"), "");
console.log("postbuild: wrote index.html, 404.html and .nojekyll");
