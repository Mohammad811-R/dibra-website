"use client";
import { useEffect, useRef, useState } from "react";
import { FILM } from "@/lib/film";

/** Muted looping brand film with a tap-to-unmute button. Poster shows until it plays. */
export function BrandFilm({ label, soundOn, soundOff, className, style }: { label: string; soundOn: string; soundOff: string; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    // Respect reduced motion: keep the poster still unless the person taps for sound.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) ref.current?.pause();
  }, []);
  return (
    <figure aria-label={label} className={className} style={{ position: "relative", margin: 0, background: "var(--kohl)", overflow: "hidden", ...style }}>
      <video
        ref={ref}
        src={FILM.src}
        poster={FILM.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label={label}
        style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
      />
      <button
        type="button"
        className="film-sound"
        onClick={() => {
          const v = ref.current;
          if (!v) return;
          v.muted = !v.muted;
          setMuted(v.muted);
          if (v.paused) void v.play();
        }}
        aria-label={muted ? soundOn : soundOff}
        style={{ position: "absolute", insetInlineEnd: 16, bottom: 16, width: 48, height: 48, borderRadius: "50%", border: 0, background: "var(--juss)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2 }}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22">
          <path d="M4 9v6h4l5 4V5L8 9H4z" fill="#18181B" />
          {muted ? <path d="M16 9l5 6M21 9l-5 6" stroke="#18181B" strokeWidth="2" strokeLinecap="round" /> : <path d="M16 8c2 2 2 6 0 8M18.5 5.5c3.5 3.5 3.5 9.5 0 13" stroke="#18181B" strokeWidth="2" fill="none" strokeLinecap="round" />}
        </svg>
      </button>
    </figure>
  );
}
