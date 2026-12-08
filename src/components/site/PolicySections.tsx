import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";

export type Section = { h: string; p: string; link?: string; linkText?: string };

/** A route named in the copy ("returns", "privacy"...), or null if the name is unknown. */
export function routeFor(name?: string): string | null {
  return name && Object.hasOwn(routes, name) ? routes[name as keyof typeof routes] : null;
}

/** Heading, paragraph and an optional link, for the short house pages (returns, terms, account deletion). */
export function PolicySections({ sections }: { sections: Section[] }) {
  return (
    <>
      {sections.map((s) => {
        const href = routeFor(s.link);
        return (
          <section key={s.h} style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
            <h2 className="wh3">{s.h}</h2>
            <p className="wp">{s.p}</p>
            {href && s.linkText ? (
              <Link className="wlink" href={href} style={{ alignSelf: "flex-start" }}>{s.linkText}</Link>
            ) : null}
          </section>
        );
      })}
    </>
  );
}
