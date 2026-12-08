type P = { size?: number; className?: string };
const base = (size: number) => ({
  "aria-hidden": true as const,
  viewBox: "0 0 24 24",
  width: size,
  height: size,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  style: { display: "block", flex: "none" } as const,
});

export const IconUser = ({ size = 22 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20.5 C4.5 14.5 19.5 14.5 19.5 20.5" /></svg>
);
export const IconBag = ({ size = 22 }: P) => (
  <svg {...base(size)}><path d="M5 8 L19 8 L18 21 L6 21 Z" /><path d="M9 8 C9 4 15 4 15 8" /></svg>
);
export const IconNeedle = ({ size = 28 }: P) => (
  <svg {...base(size)}><path d="M4 20 L19 5" /><ellipse cx="19.5" cy="4.5" rx="1.6" ry="0.9" transform="rotate(-45 19.5 4.5)" /><path d="M6 14 C9 17 4 19 7 21" /></svg>
);
export const IconPhone = ({ size = 28 }: P) => (
  <svg {...base(size)}><rect x="7" y="3" width="10" height="18" rx="1.5" /><path d="M11 18 L13 18" /></svg>
);
export const IconThobe = ({ size = 28 }: P) => (
  <svg {...base(size)}><path d="M9 3 L12 5 L15 3 L20 6 L22 13 L19 14 L18 10 L18 21 L6 21 L6 10 L5 14 L2 13 L4 6 Z" /><path d="M12 5 L12 11" /></svg>
);
export const IconHouse = ({ size = 28 }: P) => (
  <svg {...base(size)}><path d="M3 11 L12 4 L21 11" /><path d="M5.5 9.5 L5.5 20 L18.5 20 L18.5 9.5" /></svg>
);
/** Chevron that points forward; mirrored in RTL. */
export const IconChevron = ({ size = 16 }: P) => (
  <svg {...base(size)} className="rtl:-scale-x-100"><path d="M9 5 L16 12 L9 19" /></svg>
);
