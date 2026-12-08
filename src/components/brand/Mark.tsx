/** The seal: a collar in a square. Used in the logo, favicon and closing band. */
export function Mark({ size = 34, color = "var(--kohl)" }: { size?: number; color?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" width={size} height={size} style={{ display: "block", flex: "none" }}>
      <rect x="5" y="5" width="90" height="90" fill="none" stroke={color} strokeWidth="3" />
      <g fill="none" stroke={color} strokeWidth="4.2" strokeLinejoin="miter" strokeLinecap="square">
        <path d="M22 30 L50 42 L78 30 L78 41 L50 53 L22 41 Z" />
        <path d="M22 41 L14 50" />
        <path d="M78 41 L86 50" />
        <path d="M44.5 50.5 L44.5 86 L55.5 86 L55.5 50.5" />
      </g>
      <circle cx="50" cy="63" r="2.8" fill={color} />
      <circle cx="50" cy="75" r="2.8" fill={color} />
    </svg>
  );
}
