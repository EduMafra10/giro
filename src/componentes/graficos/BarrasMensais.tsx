import { useState } from 'react'
import type { PontoDoMes } from '@/calculos/resultados'
import { Cartao, ValorDoCartao } from '@/componentes/base/Cartao'
import { DEZEMBRO, MESES, MESES_POR_EXTENSO } from '@/dados/catalogo'
import { variacao } from '@/lib/formato'
import estilos from './BarrasMensais.module.css'

interface Props {
  titulo: string
  pontos: PontoDoMes[]
  formatar: (valor: number) => string
  className?: string
}

export function BarrasMensais({ titulo, pontos, formatar, className }: Props) {
  const [aberto, setAberto] = useState(DEZEMBRO)
  const maior = Math.max(...pontos.flatMap((ponto) => [ponto.valor, ponto.anoPassado]))
  const menor = Math.min(0, ...pontos.map((ponto) => ponto.valor))
  const altura = (valor: number, minimo: number) =>
    `${Math.max(minimo, ((valor - menor) / (maior - menor || 1)) * 100)}%`

  const { mes, valor, anoPassado, projecao } = pontos[aberto]
  const legenda = `${MESES_POR_EXTENSO[mes]}${projecao ? ', projeção' : ''}, ${variacao(valor, anoPassado)} sobre ${MESES[mes]}/25`

  return (
    <Cartao
      titulo={titulo}
      legenda={legenda}
      lado={<ValorDoCartao>{formatar(valor)}</ValorDoCartao>}
      className={className}
    >
      <div className={estilos.grafico}>
        {pontos.map((ponto) => (
          <button
            key={ponto.mes}
            type="button"
            aria-pressed={ponto.mes === aberto}
            aria-label={`${MESES_POR_EXTENSO[ponto.mes]}, ${formatar(ponto.valor)}`}
            onClick={() => setAberto(ponto.mes)}
            onFocus={() => setAberto(ponto.mes)}
            onMouseEnter={() => setAberto(ponto.mes)}
          >
            <span className={estilos.coluna}>
              <i data-projecao={ponto.projecao || undefined} style={{ height: altura(ponto.valor, 3) }} />
              <u style={{ bottom: altura(ponto.anoPassado, 0) }} />
            </span>
            <small>{MESES[ponto.mes]}</small>
          </button>
        ))}
      </div>
      <p className={estilos.legenda}>
        <i />
        mesmo mês de 2025
      </p>
    </Cartao>
  )
}
