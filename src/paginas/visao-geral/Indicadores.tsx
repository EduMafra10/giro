import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { noPeriodo, type Rede } from '@/calculos/rede'
import { Icone, type NomeDoIcone } from '@/componentes/base/Icone'
import { usePainel } from '@/estado/painel'
import { dinheiro, limitar, numero, porcento, variacao } from '@/lib/formato'
import estilos from './Indicadores.module.css'

const MARGEM_IDEAL = 4

interface Indicador {
  nome: string
  icone: NomeDoIcone
  resumo: string
  valor: string
  legenda: string
  extra: string
  progresso: number
  fundo: string
  cor: string
  pagina: string
}

export function Indicadores({ rede }: { rede: Rede }) {
  const periodo = usePainel((painel) => painel.periodo)
  const { resumo, novembro, estoque, diasNoPatio } = rede
  const atual = noPeriodo(rede, periodo)
  const vendas = atual.vendas / atual.metaDeVendas
  const faturamento = atual.bruto / atual.metaDeFaturamento

  const indicadores: Indicador[] = [
    {
      nome: 'Vendas',
      icone: 'carro',
      resumo: `${porcento(vendas * 100)} da meta`,
      valor: numero(atual.vendas),
      legenda: `de ${numero(atual.metaDeVendas)} carros`,
      extra: variacao(resumo.vendas, novembro.vendas / 2),
      progresso: vendas,
      fundo: 'var(--cartao-vendas)',
      cor: 'var(--azul)',
      pagina: '/veiculos-novos',
    },
    {
      nome: 'Faturamento',
      icone: 'dinheiro',
      resumo: `${porcento(faturamento * 100)} da meta`,
      valor: dinheiro(atual.bruto),
      legenda: `de ${dinheiro(atual.metaDeFaturamento)}`,
      extra: variacao(resumo.bruto, novembro.bruto / 2),
      progresso: faturamento,
      fundo: 'var(--cartao-faturamento)',
      cor: 'var(--laranja)',
      pagina: '/financeiro',
    },
    {
      nome: 'Lucro',
      icone: 'subindo',
      resumo: `margem ${porcento(resumo.margemLiquida, 1)}`,
      valor: dinheiro(atual.lucro),
      legenda: `margem ideal ${MARGEM_IDEAL}%`,
      extra: variacao(resumo.lucro, novembro.lucro / 2),
      progresso: resumo.margemLiquida / MARGEM_IDEAL,
      fundo: 'var(--cartao-lucro)',
      cor: 'var(--verde)',
      pagina: '/financeiro',
    },
    {
      nome: 'Estoque',
      icone: 'garagem',
      resumo: `${numero(diasNoPatio)} dias`,
      valor: numero(estoque.length),
      legenda: 'carros nos pátios',
      extra: `${numero(resumo.parados)} parados`,
      progresso: 1 - resumo.parados / estoque.length,
      fundo: 'var(--cartao-estoque)',
      cor: 'var(--roxo)',
      pagina: '/estoque',
    },
  ]

  return (
    <div className={estilos.indicadores}>
      {indicadores.map((indicador) => (
        <Link
          key={indicador.nome}
          to={indicador.pagina}
          className={estilos.indicador}
          style={{ '--fundo-do-cartao': indicador.fundo, '--cor': indicador.cor } as CSSProperties}
        >
          <span className={estilos.nome}>
            <i>
              <Icone nome={indicador.icone} tamanho={16} />
            </i>
            {indicador.nome}
            <em>{indicador.resumo}</em>
          </span>
          <strong>{indicador.valor}</strong>
          <span className={estilos.legenda}>
            {indicador.legenda}
            <em>{indicador.extra}</em>
          </span>
          <span className={estilos.medidor} aria-hidden="true">
            <u style={{ width: `${limitar(indicador.progresso, 0.04, 1) * 100}%` }} />
          </span>
        </Link>
      ))}
    </div>
  )
}
