import { useTranslations } from "next-intl";
import { IconHouse, IconNeedle, IconPhone, IconThobe } from "@/components/brand/Icons";

const ICONS = [IconNeedle, IconPhone, IconThobe, IconHouse];

export function Promises() {
  const t = useTranslations("promises");
  const items = t.raw("items") as { title: string; body: string }[];
  return (
    <section aria-label={t("label")} style={{ background: "var(--juss)", borderBottom: "1px solid var(--line)" }}>
      <div className="wc" style={{ paddingTop: 34, paddingBottom: 34 }}>
        <div className="w-g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 32 }}>
          {items.map((it, i) => {
            const Icon = ICONS[i];
            return (
              <div key={i} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                <span style={{ color: "var(--sidr-d)", paddingTop: 2 }}><Icon /></span>
                <span style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <span className="t" style={{ fontSize: 16 }}>{it.title}</span>
                  <span className="wps" style={{ fontSize: 14.5 }}>{it.body}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
