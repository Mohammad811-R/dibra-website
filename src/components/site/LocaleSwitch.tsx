"use client";
import type { CSSProperties, ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";

/** Links to the same page in the other language. */
export function LocaleSwitch({ to, className, style, children }: { to: "en" | "ar"; className?: string; style?: CSSProperties; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <Link href={pathname} locale={to} lang={to} className={className} style={style}>
      {children}
    </Link>
  );
}
