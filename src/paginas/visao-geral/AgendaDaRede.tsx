import { useState } from 'react'
import { Botao } from '@/componentes/base/Botao'
import { Cartao } from '@/componentes/base/Cartao'
import { Segmentado } from '@/componentes/base/Segmentado'
import { COMPROMISSOS } from '@/dados/compromissos'
import { usePainel } from '@/estado/painel'
import { diaDaSemana } from '@/lib/formato'
import estilos from './AgendaDaRede.module.css'

const POR_PERIODO = 4
const PERIODOS = [
  { valor: 'primeiro', nome: '16 a 21' },
  { valor: 'segundo', nome: '22 a 29' },
] as const

export function AgendaDaRede() {
  const [periodo, setPeriodo] = useState<'primeiro' | 'segundo'>('primeiro')
  const confirmados = usePainel((painel) => painel.registros.compromissos)
  const alternar = usePainel((painel) => painel.alternarCompromisso)
  const inicio = periodo === 'primeiro' ? 0 : POR_PERIODO

  return (
    <Cartao
      titulo="Agenda da rede"
      legenda={`${confirmados.length} de ${COMPROMISSOS.length} confirmados`}
      icone="calendario"
      lado={<Segmentado rotulo="Período da agenda" opcoes={PERIODOS} valor={periodo} aoMudar={setPeriodo} />}
    >
      <ul className={estilos.agenda}>
        {COMPROMISSOS.slice(inicio, inicio + POR_PERIODO).map(({ dia, titulo, detalhe, cor }, i) => {
          const confirmado = confirmados.includes(inicio + i)
          return (
            <li key={titulo}>
              <time dateTime={`2026-12-${dia}`} data-cor={cor}>
                {diaDaSemana(dia)}
                <b>{dia}</b>
              </time>
              <div>
                <h3>{titulo}</h3>
                <p>{detalhe}</p>
              </div>
              <Botao
                tamanho="menor"
                aria-pressed={confirmado}
                aria-label={`${confirmado ? 'Confirmado' : 'Confirmar'}: ${titulo}`}
                onClick={() => alternar(inicio + i)}
              >
                {confirmado ? 'Confirmado' : 'Confirmar'}
              </Botao>
            </li>
          )
        })}
      </ul>
    </Cartao>
  )
}
