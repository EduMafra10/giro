import estilos from './Rosca.module.css'

export interface Fatia {
  nome: string
  valor: number
  cor: string
}

const CENTRO = 74
const RAIO = 61
const ESPACO_ENTRE_FATIAS = 1.5

function arco(inicio: number, fim: number) {
  const ponto = (angulo: number) => {
    const radianos = (angulo * Math.PI) / 180
    return `${(CENTRO + RAIO * Math.cos(radianos)).toFixed(1)} ${(CENTRO + RAIO * Math.sin(radianos)).toFixed(1)}`
  }
  if (fim - inicio < 0.2) return ''
  return `M${ponto(inicio)}A${RAIO} ${RAIO} 0 ${fim - inicio > 180 ? 1 : 0} 1 ${ponto(fim)}`
}

interface Props {
  rotulo: string
  fatias: Fatia[]
  valor: string
  legenda: string
  formatar: (parte: number) => string
}

export function Rosca({ rotulo, fatias, valor, legenda, formatar }: Props) {
  const total = fatias.reduce((soma, fatia) => soma + fatia.valor, 0)
  const inicios = fatias.map(
    (_, i) => (fatias.slice(0, i).reduce((soma, fatia) => soma + fatia.valor, 0) / total) * 360 - 90,
  )

  return (
    <div className={estilos.lugar}>
      <div className={estilos.rosca}>
        <svg viewBox="0 0 148 148" role="img" aria-label={rotulo}>
          {fatias.map((fatia, i) => (
            <path
              key={fatia.nome}
              d={arco(
                inicios[i] + ESPACO_ENTRE_FATIAS,
                inicios[i] + (fatia.valor / total) * 360 - ESPACO_ENTRE_FATIAS,
              )}
              fill="none"
              stroke={fatia.cor}
              strokeWidth="22"
            />
          ))}
        </svg>
        <p>
          <b>{valor}</b>
          {legenda}
        </p>
      </div>
      <dl>
        {fatias.map((fatia) => (
          <div key={fatia.nome}>
            <i style={{ background: fatia.cor }} />
            <dt>{fatia.nome}</dt>
            <dd>{formatar((fatia.valor / total) * 100)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
