"use client";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import type { Locale } from "@/domain/catalog/types";
import type { FamilyMember } from "@/domain/family/types";
import { needsRenewal } from "@/domain/order/measure";
import { useOrder } from "@/state/orderStore";

function Avatar({ letter, size, dashed }: { letter?: string; size: number; dashed?: boolean }) {
  return (
    <span aria-hidden="true" style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: "none", width: size, height: size, borderRadius: "50%", border: `1px ${dashed ? "dashed" : "solid"} var(--kohl)`, fontFamily: "var(--f-head)", fontSize: size * 0.43, color: "var(--kohl)" }}>
      {letter ?? <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M12 5 L12 19 M5 12 L19 12" /></svg>}
    </span>
  );
}

export function FamilyBook({ members, selfInitial }: { members: FamilyMember[]; selfInitial: string }) {
  const t = useTranslations("familyPage");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const set = useOrder((s) => s.set);
  // "Before Eid" depends on today's date, so it is worked out in the browser only.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  const startFor = (m: FamilyMember, to: string) => {
    set({ forWhom: m.relation, measureMethod: m.relation === "son" ? "scan" : "saved" });
    router.push(to);
  };

  return (
    <>
      <div role="list" aria-label={t("listLabel")} style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 56 }}>
        <div role="listitem"><Link className="f-person" href={routes.account}><Avatar letter={selfInitial} size={40} /><span>{t("you")}</span></Link></div>
        {members.map((m) => (
          <div role="listitem" key={m.id}><a className="f-person" href={`#${m.id}`}><Avatar letter={m.initial[locale]} size={40} /><span>{m.chip[locale]}</span></a></div>
        ))}
        <div role="listitem"><Link className="f-person" href={routes.order} style={{ borderStyle: "dashed" }}><Avatar size={40} dashed /><span>{t("add")}</span></Link></div>
      </div>
      <div className="f-g3" style={{ marginTop: 28 }}>
        {members.map((m) => {
          const renew = now ? needsRenewal(m.measure, m.relation, now) : false;
          return (
            <article key={m.id} id={m.id} style={{ display: "flex", flexDirection: "column", gap: 18, padding: 28, border: "1px solid var(--line)", background: "var(--juss)", scrollMarginTop: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Avatar letter={m.initial[locale]} size={50} />
                <span style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <h2 className="wh3" style={{ fontSize: 22 }}>{m.title[locale]}</h2>
                  {renew ? <span style={{ padding: "4px 9px", background: "var(--sidr)", color: "var(--juss)", fontFamily: "var(--f-body)", fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{t("beforeEid")}</span> : null}
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                <p className="wps" style={{ margin: 0, fontSize: 15, color: "var(--kohl)" }}>{m.measureNote[locale]}</p>
                <p className="s" style={{ margin: 0, fontSize: 13.5 }}>{m.thobesNote[locale]}</p>
              </div>
              <div>
                {m.relation !== "son" ? (
                  <button type="button" className="wbtn2" onClick={() => startFor(m, routes.order)}>{t("orderFor")}</button>
                ) : renew ? (
                  <button type="button" className="wbtn" onClick={() => startFor(m, routes.measure)}>{t("renew")}</button>
                ) : (
                  <Link className="wlink" href={routes.follow}>{t("seeThobes")}</Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
