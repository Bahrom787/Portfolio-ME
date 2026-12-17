import type { NextConfig } from "next";

// Fully static site: `next build` writes plain HTML to out/, so the same build
// runs on Vercel, GitHub Pages or any static host. No server features are used.
// NEXT_PUBLIC_BASE_PATH is only needed when the site lives in a sub-folder,
// e.g. "/Portfolio-ME" on https://<user>.github.io/Portfolio-ME/.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  trailingSlash: true,
  basePath: basePath || undefined,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
  ...(isDev
    ? {
        // In production "/" is a static redirect page written by scripts/postbuild.mjs.
        async redirects() {
          return [{ source: "/", destination: "/en/", permanent: false }];
        },
      }
    : { output: "export" as const }),
};

export default nextConfig;
