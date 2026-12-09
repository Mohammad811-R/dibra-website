import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dibra · A Najdi tailoring house",
    short_name: "Dibra",
    description: "Our thobes are tailored in Najd, for you, your father and your sons.",
    start_url: "/en",
    scope: "/",
    display: "standalone",
    background_color: "#ECE2CF",
    theme_color: "#18181B",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
