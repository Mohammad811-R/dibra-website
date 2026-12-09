"use client";
import { useRef, useState } from "react";

/** Muted looping brand film with a tap-to-unmute button. Poster shows until it plays. */
export function BrandFilm({ label, soundOn, soundOff }: { label: string; soundOn: string; soundOff: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  return (
    <figure aria-label={label} style={{ position: "relative", margin: "0 auto", width: "100%", maxWidth: 380, aspectRatio: "9 / 16", background: "var(--kohl)", overflow: "hidden" }}>
      <video
        ref={ref}
        src="/video/dibra-film-v6.mp4"
        poster="/video/dibra-film-v6.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={label}
        style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
      />
      <button
        type="button"
        onClick={() => {
          const v = ref.current;
          if (!v) return;
          v.muted = !v.muted;
          setMuted(v.muted);
          if (v.paused) void v.play();
        }}
        aria-label={muted ? soundOn : soundOff}
        style={{ position: "absolute", insetInlineEnd: 14, bottom: 14, width: 48, height: 48, borderRadius: "50%", border: 0, background: "var(--juss)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22">
          <path d="M4 9v6h4l5 4V5L8 9H4z" fill="#18181B" />
          {muted ? <path d="M16 9l5 6M21 9l-5 6" stroke="#18181B" strokeWidth="2" strokeLinecap="round" /> : <path d="M16 8c2 2 2 6 0 8M18.5 5.5c3.5 3.5 3.5 9.5 0 13" stroke="#18181B" strokeWidth="2" fill="none" strokeLinecap="round" />}
        </svg>
      </button>
    </figure>
  );
}
