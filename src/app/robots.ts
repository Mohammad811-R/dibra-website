import type { MetadataRoute } from "next";
import { PRIVATE_PATHS, SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const disallow = PRIVATE_PATHS.flatMap((p) => [p, `/ar${p}`, `/en${p}`]);
  return { rules: [{ userAgent: "*", allow: "/", disallow }], sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL };
}
