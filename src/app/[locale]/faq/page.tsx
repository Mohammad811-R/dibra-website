import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SimplePage } from "@/components/site/SimplePage";
import { routeFor } from "@/components/site/PolicySections";

type Props = { params: Promise<{ locale: string }> };
type Item = { q: string; a: string; link?: string; linkText?: string };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "faqPage" });
  return { title: t("metaTitle"), description: t("intro") };
}

export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("faqPage");
  const items = t.raw("items") as Item[];
  // Lets search engines show the answers (schema.org FAQPage).
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })),
  };
  return (
    <SimplePage>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <h1 className="wh1">{t("title")}</h1>
      <p className="wp">{t("intro")}</p>
      <div className="faq" style={{ borderTop: "1px solid var(--line)", marginTop: 12 }}>
        {items.map((it) => {
          const href = routeFor(it.link);
          return (
            <details key={it.q} style={{ borderBottom: "1px solid var(--line)" }}>
              <summary style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, padding: "20px 0", cursor: "pointer" }}>
                <h2 className="t" style={{ margin: 0, fontSize: 18, fontWeight: 500, lineHeight: 1.45 }}>{it.q}</h2>
                <span aria-hidden="true" className="faq-mark" />
              </summary>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 24 }}>
                <p className="wp">{it.a}</p>
                {href && it.linkText ? (
                  <Link className="wlink" href={href} style={{ alignSelf: "flex-start" }}>{it.linkText}</Link>
                ) : null}
              </div>
            </details>
          );
        })}
      </div>
      <p className="s" style={{ fontSize: 13 }}>{t("note")}</p>
    </SimplePage>
  );
}
