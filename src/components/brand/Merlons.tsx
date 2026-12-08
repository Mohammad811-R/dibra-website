/** الشرفات: a row of small triangles used as an edge between sections. */
export function Merlons({ id, color }: { id: string; color: string }) {
  return (
    <svg aria-hidden="true" width="100%" height="12" style={{ display: "block" }}>
      <defs>
        <pattern id={`merlon-${id}`} width="16" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 12 L8 0 L16 12 Z" fill={color} />
        </pattern>
      </defs>
      <rect width="100%" height="12" fill={`url(#merlon-${id})`} />
    </svg>
  );
}
