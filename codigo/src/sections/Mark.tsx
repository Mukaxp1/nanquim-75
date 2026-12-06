/** The wordmark: lowercase name, an ink drop in place of the dot of the i. */
export function Mark({ size = 30 }: { size?: number }) {
  return (
    <span
      aria-label="nanquim"
      role="img"
      className="inline-flex items-baseline font-extrabold tracking-[-0.04em]"
      style={{ fontSize: size, lineHeight: 1 }}
    >
      <span aria-hidden>nanqu</span>
      <span aria-hidden className="relative">
        ı
        <svg viewBox="0 0 10 14" className="absolute left-1/2 -translate-x-1/2" style={{ width: size * 0.24, top: -size * 0.12 }}>
          <path d="M5 0C8.4 4.2 10 6.8 10 9a5 5 0 0 1-10 0C0 6.8 1.6 4.2 5 0z" fill="#2440c8" />
        </svg>
      </span>
      <span aria-hidden>m</span>
    </span>
  )
}
