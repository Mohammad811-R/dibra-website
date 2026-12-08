/** Every internal path in one place (locale prefix is added by the i18n Link). */
export const routes = {
  home: "/",
  cuts: "/thobes",
  cloth: "/cloth",
  family: "/family",
  order: "/order",
  measure: "/order/measure",
  scan: "/order/scan",
  bag: "/bag",
  follow: "/orders",
  account: "/account",
  tailorVisit: "/#door",
  privacy: "/privacy",
  details: "/order/details",
  cut: "/order/cut",
  orderCloth: "/order/cloth",
  contact: "/contact",
  about: "/about",
  checkout: "/checkout",
  received: "/order/received",
  faq: "/faq",
  returns: "/returns",
  terms: "/terms",
  deleteAccount: "/account/delete",
} as const;

/** WhatsApp number in international form without "+", e.g. "9665XXXXXXXX". Empty hides the button. */
export const WHATSAPP_NUMBER = "966548256495"; // demo number from the user, 8 Dec
export const CONTACT_EMAIL = "hello@dibra.com"; // demo domain
export const PHONE_DISPLAY = "054 825 6495";
