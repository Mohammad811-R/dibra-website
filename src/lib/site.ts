/** The public address of the site. Set NEXT_PUBLIC_SITE_URL in Vercel once the real domain is bought. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://dibra-website-ten.vercel.app").replace(/\/$/, "");

/** Pages worth indexing (the order, bag, checkout and account pages are private and stay out). */
export const PUBLIC_PATHS = ["", "/thobes", "/cloth", "/family", "/about", "/contact", "/faq", "/returns", "/terms", "/privacy"] as const;
export const PRIVATE_PATHS = ["/order", "/bag", "/checkout", "/account", "/orders", "/api"] as const;
