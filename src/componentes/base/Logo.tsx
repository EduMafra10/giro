export function Logo({ tamanho = 34 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 36 36" aria-hidden="true">
      <rect width="36" height="36" rx="11" fill="var(--marca)" />
      <path
        d="M26.2 13.2A9.6 9.6 0 1 0 27.6 18H19"
        fill="none"
        stroke="var(--marca-traco)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="26.4" cy="12.6" r="2.7" fill="var(--marca-ponto)" />
    </svg>
  )
}
