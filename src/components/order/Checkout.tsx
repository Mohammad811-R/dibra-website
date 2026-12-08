"use client";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import type { Cloth, Cut } from "@/domain/catalog/types";
import { useOrder } from "@/state/orderStore";
import { bagTotals, Row, useLine } from "./BagParts";

const EXPRESS_PRICE = 60;
const fmt = (n: number) => n.toLocaleString("en-US");
type Place = "home" | "office" | "family";
type Pay = "applepay" | "mada" | "card" | "bnpl";

export function CheckoutView({ cuts, cloths }: { cuts: Cut[]; cloths: Cloth[] }) {
  const t = useTranslations("checkout");
  const tb = useTranslations("bag");
  const { bag, placeOrder } = useOrder();
  const router = useRouter();
  const line = useLine(cuts, cloths);
  const [place, setPlace] = useState<Place>("home");
  const [express, setExpress] = useState(false);
  const [pay, setPay] = useState<Pay>("applepay");

  const schema = z.object({
    name: z.string().trim().min(2, t("errName")),
    mobile: z.string().transform((v) => v.replace(/\s/g, "")).pipe(z.string().regex(/^5\d{8}$/, t("errMobile"))),
    whatsapp: z.boolean(),
  });
  type Form = z.input<typeof schema>;
  const { register, handleSubmit, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { name: "", mobile: "", whatsapp: true } });

  const { count, subtotal } = bagTotals(bag);
  const total = subtotal + (express ? EXPRESS_PRICE : 0);

  if (bag.length === 0) {
    return <p className="wp">{tb("empty")}</p>;
  }

  const onSubmit = () => {
    // No real payment in this phase: the order is recorded in this browser only.
    placeOrder(total);
    router.push(routes.received);
  };

  const choice = (on: boolean): React.CSSProperties => ({ height: 52, border: `1px solid ${on ? "var(--kohl)" : "var(--line)"}`, background: on ? "var(--kohl)" : "var(--juss)", color: on ? "var(--juss)" : "var(--kohl)", fontFamily: "var(--f-body)", fontSize: 15, cursor: "pointer" });
  const sec = { color: "var(--kohl)", marginTop: 36, paddingTop: 28, borderTop: "1px solid var(--line)" };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="o-split" style={{ display: "grid", gridTemplateColumns: "minmax(0, 7fr) minmax(0, 5fr)", gap: 64, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <h1 className="wh1">{t("title")}</h1>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 28 }}>
          <p className="lbl" style={{ color: "var(--kohl)" }}>{t("deliverTo")}</p>
          <div role="group" aria-label={t("deliverTo")} style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10, maxWidth: 520 }}>
            {(["home", "office", "family"] as Place[]).map((p) => (
              <button key={p} type="button" aria-pressed={place === p} onClick={() => setPlace(p)} style={choice(place === p)}>{t(`places.${p}`)}</button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: "18px 20px", border: "1px solid var(--line)", background: "var(--juss)" }}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21 C7 15 5 12 5 9 A7 7 0 0 1 19 9 C19 12 17 15 12 21 Z" /><circle cx="12" cy="9" r="2.4" /></svg>
            <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
              <span className="t" style={{ fontSize: 16 }}>{t("address")}</span>
              <span className="s" style={{ fontSize: 14 }}>{t("addressNote")}</span>
            </span>
          </div>

          <p className="lbl" style={sec}>{t("when")}</p>
          <div className="o-g2" role="group" aria-label={t("when")} style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
            {[false, true].map((x) => (
              <button key={String(x)} type="button" aria-pressed={express === x} onClick={() => setExpress(x)} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, padding: "18px 20px", textAlign: "start", border: express === x ? "1.5px solid var(--kohl)" : "1px solid var(--line)", background: "var(--juss)", cursor: "pointer", font: "inherit", color: "var(--kohl)" }}>
                <span className="t" style={{ fontSize: 16 }}>{x ? t("express") : t("beforeEid")}</span>
                <span className="s" style={{ fontSize: 14 }}>{x ? t("expressNote") : t("beforeEidNote")}</span>
              </button>
            ))}
          </div>

          <p className="lbl" style={sec}>{t("contact")}</p>
          <div className="o-g2" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 24 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <label className="s" htmlFor="nm" style={{ fontSize: 14 }}>{t("name")}</label>
              <input className="fld" id="nm" autoComplete="name" placeholder={t("namePlaceholder")} aria-invalid={!!errors.name} aria-describedby="nm-err" {...register("name")} />
              {errors.name ? <span id="nm-err" role="alert" className="s" style={{ color: "#8A2B1F" }}>{errors.name.message}</span> : null}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <label className="s" htmlFor="mb" style={{ fontSize: 14 }}>{t("mobile")}</label>
              <div dir="ltr" style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
                <span style={{ display: "flex", alignItems: "center", height: 48, boxSizing: "border-box", borderBottom: "1px solid var(--kohl)", fontFamily: "var(--f-en-body)", fontSize: 16, flex: "none" }}>+966</span>
                <input className="fld" id="mb" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder={t("mobilePlaceholder")} aria-invalid={!!errors.mobile} aria-describedby="mb-err" {...register("mobile")} style={{ flex: 1, minWidth: 0 }} />
              </div>
              {errors.mobile ? <span id="mb-err" role="alert" className="s" style={{ color: "#8A2B1F" }}>{errors.mobile.message}</span> : null}
            </div>
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
            <input type="checkbox" {...register("whatsapp")} style={{ width: 20, height: 20, accentColor: "#18181B" }} />
            <span className="wps" style={{ color: "var(--kohl)" }}>{t("whatsapp")}</span>
          </label>

          <p className="lbl" style={sec}>{t("payment")}</p>
          <fieldset style={{ display: "flex", flexDirection: "column", marginTop: -8, border: 0, padding: 0 }}>
            <legend className="sr-only">{t("payment")}</legend>
            {(["applepay", "mada", "card", "bnpl"] as Pay[]).map((p) => (
              <label key={p} style={{ display: "flex", alignItems: "flex-start", gap: 16, padding: "18px 0", borderBottom: "1px solid var(--line)", cursor: "pointer" }}>
                <input type="radio" name="pay" checked={pay === p} onChange={() => setPay(p)} style={{ width: 20, height: 20, margin: "2px 0 0", accentColor: "#18181B", flex: "none" }} />
                <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span className="t" style={{ fontSize: 16 }}>{t(`pay.${p}.title`)}</span>
                  <span className="s" style={{ fontSize: 14 }}>{t(`pay.${p}.body`)}</span>
                </span>
              </label>
            ))}
          </fieldset>
        </div>
      </div>
      <div className="o-side" style={{ position: "sticky", top: 24, minWidth: 0 }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "16px 28px 28px", border: "1px solid var(--line)", background: "var(--juss)" }}>
          {bag.map((i) => {
            const L = line(i);
            return (
              <div key={i.id} style={{ display: "flex", gap: 16, alignItems: "center", padding: "14px 0", borderBottom: "1px solid var(--line)" }}>
                <Image quality={90} src={L.cut.image.src} alt={L.cut.image.alt[L.locale]} width={112} height={140} style={{ display: "block", width: 56, height: 70, objectFit: "cover", flex: "none", objectPosition: L.cut.image.position ?? "50% 50%" }} />
                <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                  <span className="lbl">{L.forLabel}</span>
                  <span className="t" style={{ fontSize: 15.5 }}>{L.title}</span>
                </span>
                <span className="t" style={{ fontWeight: 400, fontSize: 15 }}>{tb("price", { price: fmt(i.qty * i.unitPrice) })}</span>
              </div>
            );
          })}
          <div style={{ display: "flex", flexDirection: "column", marginTop: 8 }}>
            <Row label={t("count", { count })} value={tb("price", { price: fmt(subtotal) })} />
            <Row label={express ? t("deliveryExpress") : t("deliveryBeforeEid")} value={express ? tb("price", { price: String(EXPRESS_PRICE) }) : t("included")} border />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 0 12px" }}>
              <span className="t" style={{ fontSize: 16 }}>{t("totalVat")}</span>
              <span className="wh3" style={{ fontSize: 30 }}>{tb("price", { price: fmt(total) })}</span>
            </div>
          </div>
          <button type="submit" className="wbtn" style={{ width: "100%", marginTop: 22 }}>{t("payCta", { price: fmt(total) })}</button>
          <p className="s" style={{ marginTop: 10, textAlign: "center" }}>{t("demoNote")}</p>
        </div>
      </div>
    </form>
  );
}
