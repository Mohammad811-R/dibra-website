"use client";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { IconChevron } from "@/components/brand/Icons";
import type { Cut, Locale } from "@/domain/catalog/types";

export function CutCard({ cut, locale, imageHeight = 270, collar }: { cut: Cut; locale: Locale; imageHeight?: number; collar?: string }) {
  const c = useTranslations("common");
  const other: Locale = locale === "ar" ? "en" : "ar";
  return (
    <Link className="wcut" href={{ pathname: routes.order, query: collar ? { cut: cut.id, collar } : { cut: cut.id } }}>
      <Image quality={90}
        src={cut.image.src}
        alt={cut.image.alt[locale]}
        width={800}
        height={540}
        sizes="(max-width: 600px) 100vw, (max-width: 980px) 50vw, 380px"
        style={{ display: "block", width: "100%", height: imageHeight, objectFit: "cover", objectPosition: cut.image.position ?? "50% 50%" }}
      />
      <span style={{ display: "flex", flexDirection: "column", gap: 10, padding: "20px 22px 22px", flex: 1 }}>
        <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
          <span className="wh3">{cut.name[locale]}</span>
          {other === "ar" ? (
            <span className="f-ar-head" lang="ar" style={{ fontSize: 20, color: "var(--sidr-d)" }}>{cut.name.ar}</span>
          ) : (
            <span className="f-en-head" lang="en" dir="ltr" style={{ fontSize: 18, color: "var(--sidr-d)" }}>{cut.name.en}</span>
          )}
        </span>
        <span className="wps">{cut.line[locale]}</span>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto", paddingTop: 10, borderTop: "1px solid var(--line)" }}>
          <span className="t">{c("fromPrice", { price: String(cut.fromPrice) })}</span>
          <span className="wlink" style={{ display: "flex", alignItems: "center", gap: 6, textDecoration: "none" }}>
            {c("choose")}
            <IconChevron />
          </span>
        </span>
      </span>
    </Link>
  );
}
