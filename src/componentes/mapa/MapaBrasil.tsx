import { useMemo, useState } from 'react'
import {
  corDoEstado,
  DESENHOS,
  dicaDoEstado,
  enquadrar,
  posicionar,
  projetar,
  UFS,
  valoresPorEstado,
} from '@/calculos/mapa'
import { METRICAS } from '@/calculos/metricas'
import { vendidosNaFilial, type Rede } from '@/calculos/rede'
import { resumir } from '@/calculos/resultados'
import { Botao } from '@/componentes/base/Botao'
import { ESTADOS } from '@/dados/catalogo'
import type { Filial } from '@/dados/tipos'
import { usePainel } from '@/estado/painel'
import { limitar } from '@/lib/formato'
import { useTamanho } from '@/lib/useTamanho'
import estilos from './MapaBrasil.module.css'

const ESCALA_PARA_MOSTRAR_NOMES = 0.86

export function MapaBrasil({ rede }: { rede: Rede }) {
  const { regiao, uf: aberto, filialId } = usePainel((painel) => painel.filtros)
  const metrica = usePainel((painel) => painel.metrica)
  const leitura = usePainel((painel) => painel.leitura)
  const filtrar = usePainel((painel) => painel.filtrar)
  const definir = usePainel((painel) => painel.definir)
  const vendasNovas = usePainel((painel) => painel.registros.vendasNovas)

  const [ref, tamanho] = useTamanho<HTMLDivElement>()
  const [apontado, setApontado] = useState<string | null>(null)

  const { disponiveis } = rede
  const enquadramento = useMemo(() => enquadrar(tamanho, regiao, aberto), [tamanho, regiao, aberto])
  const valores = useMemo(
    () => valoresPorEstado(disponiveis, metrica, (filial) => vendidosNaFilial(filial, vendasNovas)),
    [disponiveis, metrica, vendasNovas],
  )

  const { valor: ler, formatar, legenda } = METRICAS[metrica]
  const valorDaFilial = (filial: Filial) =>
    metrica === 'vendas' ? vendidosNaFilial(filial, vendasNovas) : ler(resumir([filial]))

  const dica = apontado && {
    ponto: posicionar(DESENHOS[apontado].centro, enquadramento),
    linhas: dicaDoEstado(apontado, valores[apontado], metrica),
  }

  const abrirEstado = (uf: string) => {
    filtrar({ uf: aberto === uf ? null : uf, filialId: null })
    setApontado(null)
  }

  return (
    <div ref={ref} className={estilos.mapa} onMouseLeave={() => setApontado(null)}>
      <svg role="img" aria-label="Mapa do Brasil por estado">
        <g
          style={{
            transform: `translate(${enquadramento.x}px, ${enquadramento.y}px) scale(${enquadramento.escala})`,
          }}
        >
          {UFS.map((uf) => (
            <path
              key={uf}
              d={DESENHOS[uf].forma}
              data-uf={uf}
              fill={corDoEstado(uf, valores[uf], leitura)}
              data-apagado={
                (regiao && ESTADOS[uf].regiao !== regiao) || (aberto && aberto !== uf) ? true : undefined
              }
              onClick={() => abrirEstado(uf)}
              onMouseEnter={() => setApontado(uf)}
            />
          ))}
          {aberto && <path className={estilos.contorno} d={DESENHOS[aberto].forma} />}
        </g>
      </svg>

      {disponiveis.map((filial) => {
        const [x, y] = posicionar(projetar(filial.latitude, filial.longitude), enquadramento)
        const fora = x < 8 || y < 8 || x > tamanho.largura - 8 || y > tamanho.altura - 8
        const ligado = filialId === filial.id || filial.uf === aberto
        return (
          <button
            key={filial.id}
            type="button"
            className={estilos.pino}
            data-ligado={ligado || undefined}
            data-nome-visivel={
              ((enquadramento.escala > ESCALA_PARA_MOSTRAR_NOMES || ligado) && !fora) || undefined
            }
            data-nome-a-esquerda={x > tamanho.largura - 110 || undefined}
            aria-label={`${filial.nome}, ${formatar(valorDaFilial(filial))} ${legenda}`}
            aria-pressed={filialId === filial.id}
            hidden={fora}
            style={{ transform: `translate(${x}px, ${y}px)` }}
            onClick={() => filtrar({ uf: filial.uf, filialId: filialId === filial.id ? null : filial.id })}
            onFocus={() => setApontado(filial.uf)}
            onMouseEnter={() => setApontado(filial.uf)}
          >
            <i style={{ width: 7 + Math.sqrt(vendidosNaFilial(filial, vendasNovas)) * 1.25 }} />
            <b>{filial.nome}</b>
          </button>
        )
      })}

      {dica && apontado && (
        <div
          className={estilos.dica}
          style={{
            left: limitar(dica.ponto[0], 92, Math.max(92, tamanho.largura - 92)),
            top: limitar(dica.ponto[1], 84, tamanho.altura - 8),
          }}
        >
          <b>{ESTADOS[apontado].nome}</b>
          {dica.linhas.map((linha) => (
            <span key={linha}>{linha}</span>
          ))}
        </div>
      )}

      {(aberto || regiao) && (
        <Botao
          className={estilos.voltar}
          onClick={() => {
            filtrar({ uf: null, regiao: null, filialId: null })
            definir({ leitura: 'agora' })
          }}
        >
          Brasil inteiro
        </Botao>
      )}
    </div>
  )
}

const ORDEM_DA_DIFERENCA = ['queda-forte', 'queda', 'estavel', 'alta', 'alta-forte']

export function LegendaDoMapa({ rede }: { rede: Rede }) {
  const metrica = usePainel((painel) => painel.metrica)
  const leitura = usePainel((painel) => painel.leitura)
  const vendasNovas = usePainel((painel) => painel.registros.vendasNovas)
  if (leitura === 'expansao') return null

  if (leitura === 'comparar') {
    return (
      <div className={estilos.legenda}>
        <span>caiu</span>
        {ORDEM_DA_DIFERENCA.map((cor) => (
          <i key={cor} style={{ background: `var(--${cor})` }} />
        ))}
        <span>subiu sobre novembro</span>
      </div>
    )
  }

  const valores = Object.values(
    valoresPorEstado(rede.disponiveis, metrica, (filial) => vendidosNaFilial(filial, vendasNovas)),
  ).map((estado) => estado.valor)
  const { formatar } = METRICAS[metrica]
  return (
    <div className={estilos.legenda}>
      <span>{formatar(Math.min(...valores))}</span>
      {[0, 1, 2, 3, 4, 5].map((nivel) => (
        <i key={nivel} style={{ background: `var(--mapa-${nivel})` }} />
      ))}
      <span>{formatar(Math.max(...valores))}</span>
      <span className={estilos.semFilial}>
        <i />
        sem filial
      </span>
    </div>
  )
}
