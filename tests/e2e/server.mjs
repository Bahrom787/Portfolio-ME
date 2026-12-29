// Serves out/ the way a static host does. With NEXT_PUBLIC_BASE_PATH set, the
// site answers only under that sub-folder, as on GitHub Pages: a link that
// forgets the sub-folder gets a 404 here too.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

export const OUT = path.resolve("out");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".webmanifest": "application/manifest+json" };

export async function serveSite() {
  if (!fs.existsSync(path.join(OUT, "en", "index.html"))) {
    console.error("out/ is missing. Run `npm run build` first.");
    process.exit(1);
  }
  const prefix = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

  function resolveFile(urlPath) {
    const full = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
    if (prefix && full !== prefix && !full.startsWith(`${prefix}/`)) return null;
    const clean = full.slice(prefix.length) || "/";
    for (const candidate of [clean, path.join(clean, "index.html"), `${clean}.html`]) {
      const file = path.join(OUT, candidate);
      if (file.startsWith(OUT) && fs.existsSync(file) && fs.statSync(file).isFile()) return file;
    }
    return null;
  }

  const server = http.createServer((req, res) => {
    const file = resolveFile(req.url ?? "/");
    if (!file) {
      res.writeHead(404, { "Content-Type": MIME[".html"] });
      res.end(fs.readFileSync(path.join(OUT, "404.html")));
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] ?? "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { base: `http://127.0.0.1:${server.address().port}${prefix}`, prefix, resolveFile, close: () => server.close() };
}
