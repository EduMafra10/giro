const LARGURA = 1000
const ALTURA = 100
const FOLGA = 12

/** Linha pequena que mostra só a tendência. */
export function Faisca({ valores, cor }: { valores: number[]; cor: string }) {
  const maior = Math.max(...valores)
  const menor = Math.min(...valores)
  const pontos = valores.map((valor, i) => [
    ((i + 0.5) / valores.length) * LARGURA,
    ALTURA - FOLGA - ((valor - menor) / (maior - menor || 1)) * (ALTURA - 2 * FOLGA),
  ])
  const linha = pontos
    .map(([x, y], i) => {
      if (i === 0) return `M${x} ${y}`
      const [xAntes, yAntes] = pontos[i - 1]
      const meio = (xAntes + x) / 2
      return `C${meio} ${yAntes} ${meio} ${y} ${x} ${y}`
    })
    .join('')

  return (
    <svg
      viewBox={`0 0 ${LARGURA} ${ALTURA}`}
      width="100%"
      height="100%"
      preserveAspectRatio="none"
      overflow="visible"
      aria-hidden="true"
    >
      <path
        d={linha}
        fill="none"
        stroke={cor}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
