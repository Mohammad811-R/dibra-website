import type { ReactNode } from "react";
import { modelsRepo } from "@/data";
import { AnnouncementBar } from "./AnnouncementBar";
import { Header } from "./Header";
import { Footer } from "./Footer";

/** Header, a tin section with a narrow column, footer. For the short house pages. */
export async function SimplePage({ children, width = 760 }: { children: ReactNode; width?: number }) {
  const cuts = await modelsRepo.list();
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main>
        <section style={{ background: "var(--tin)" }}>
          <div className="wc" style={{ paddingTop: 88, paddingBottom: 112 }}>
            <div style={{ maxWidth: width, display: "flex", flexDirection: "column", gap: 20 }}>{children}</div>
          </div>
        </section>
      </main>
      <Footer cuts={cuts} />
    </>
  );
}
