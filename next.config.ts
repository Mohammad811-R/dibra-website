import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

// STATIC_EXPORT=1 builds a plain static copy (used for design review previews).
const isExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isExport ? { output: "export", trailingSlash: true, basePath: process.env.BASE_PATH || "" } : {}),
  images: {
    unoptimized: isExport,
    // Photos ask for quality 90 (the default 75 softens them); AVIF first for sharper photos at the same weight.
    qualities: [75, 90],
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default withNextIntl(nextConfig);
