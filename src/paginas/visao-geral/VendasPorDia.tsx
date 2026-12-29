import { useMemo, useState, type CSSProperties } from 'react'
import { vendasPorDia, type DiaDeVendas } from '@/calculos/dias'
import type { Rede } from '@/calculos/rede'
import { Cartao, ValorDoCartao } from '@/componentes/base/Cartao'
import { DIAS_UTEIS, HOJE } from '@/dados/catalogo'
import { diaDaSemana, dinheiro, plural } from '@/lib/formato'
import estilos from './VendasPorDia.module.css'

function descrever({ dia, novos, seminovos, valor, previsao }: DiaDeVendas) {
  const data = `${diaDaSemana(dia)}, ${dia} de dezembro`
  if (previsao) return `${data}, previsão`
  return `${data}, ${plural(novos, 'novo', 'novos')} e ${plural(seminovos, 'seminovo', 'seminovos')}, ${dinheiro(valor / 1000)}`
}

export function VendasPorDia({ rede }: { rede: Rede }) {
  const dias = useMemo(() => vendasPorDia(rede), [rede])
  const [aberto, setAberto] = useState(HOJE)
  const metaDoDia = rede.meta / DIAS_UTEIS.length
  const topo = Math.max(metaDoDia, ...dias.map((dia) => dia.total)) * 1.04
  const escolhido = dias.find(({ dia }) => dia === aberto) ?? dias[0]
  const altura = (valor: number) => `${(valor / topo) * 100}%`

  return (
    <Cartao
      titulo="Vendas por dia"
      legenda={descrever(escolhido)}
      lado={<ValorDoCartao>{plural(Math.round(escolhido.total), 'carro', 'carros')}</ValorDoCartao>}
    >
      <div className={estilos.dias} style={{ '--meta': metaDoDia / topo } as CSSProperties}>
        {dias.map((dia) => (
          <button
            key={dia.dia}
            type="button"
            aria-pressed={dia.dia === aberto}
            aria-label={`Dia ${dia.dia}, ${plural(Math.round(dia.total), 'carro', 'carros')}${dia.previsao ? ', previsão' : ''}`}
            onClick={() => setAberto(dia.dia)}
            onFocus={() => setAberto(dia.dia)}
            onMouseEnter={() => setAberto(dia.dia)}
          >
            <span>
              {dia.previsao ? (
                <i data-tipo="previsao" style={{ height: altura(dia.total) }} />
              ) : (
                <>
                  <i data-tipo="seminovos" style={{ height: altura(dia.seminovos) }} />
                  <i data-tipo="novos" style={{ height: altura(dia.novos) }} />
                </>
              )}
            </span>
            <small>{dia.dia}</small>
          </button>
        ))}
        <em aria-hidden="true" />
      </div>
      <ul className={estilos.legenda}>
        <li>
          <i data-tipo="novos" />
          Novos
        </li>
        <li>
          <i data-tipo="seminovos" />
          Seminovos
        </li>
        <li>
          <i data-tipo="previsao" />
          Previsão
        </li>
        <li>
          <i data-tipo="meta" />
          Meta do dia
        </li>
      </ul>
    </Cartao>
  )
}
