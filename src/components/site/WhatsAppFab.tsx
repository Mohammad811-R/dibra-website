"use client";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { WHATSAPP_NUMBER } from "@/lib/routes";

export function WhatsAppIcon({ size = 26 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20 L5.3 16 C2.5 11 6.3 4.5 12 4.5 C16.4 4.5 19.7 7.8 19.7 12 C19.7 17.5 13.5 21 8.4 18.6 Z" />
      <path d="M9.2 9.3 C9.2 12 11.6 14.6 14.6 14.8 L15.4 13.6 L13.9 12.9 L13.1 13.6 C12 13.1 11.1 12.2 10.6 11.1 L11.3 10.3 L10.6 8.8 Z" />
    </svg>
  );
}

/** Floating WhatsApp button on every page except the order steps, where the sticky bar sits. */
export function WhatsAppFab() {
  const t = useTranslations();
  const path = usePathname();
  if (!WHATSAPP_NUMBER || /^\/(order|checkout|bag)(\/|$)/.test(path)) return null;
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsappFab")}
      title={t("whatsappFab")}
      className="wa-fab"
    >
      <WhatsAppIcon />
    </a>
  );
}
