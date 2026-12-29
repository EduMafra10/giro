import type { ReactNode } from 'react'
import { noPeriodo, type Periodo, type Rede } from '@/calculos/rede'
import { seriePorMes, type Resumo } from '@/calculos/resultados'
import { Cartao } from '@/componentes/base/Cartao'
import { Etiqueta } from '@/componentes/base/Etiqueta'
import { Faisca } from '@/componentes/graficos/Faisca'
import type { Tom } from '@/dados/tipos'
import { usePainel } from '@/estado/painel'
import { limitar, numero, variacao } from '@/lib/formato'
import estilos from './Resumos.module.css'

const META_DE_SATISFACAO = 75
const VENDEDORES_POR_FILIAL = 4

interface Props {
  titulo: string
  legenda: string
  etiqueta: ReactNode
  tom: Tom
  valor: string
  unidade: string
  tendencia: number[]
  cor: string
}

function ResumoMenor({ titulo, legenda, etiqueta, tom, valor, unidade, tendencia, cor }: Props) {
  return (
    <Cartao titulo={titulo} legenda={legenda} lado={<Etiqueta tom={tom}>{etiqueta}</Etiqueta>}>
      <div className={estilos.resumo}>
        <div>
          <strong>{valor}</strong>
          <small>{unidade}</small>
        </div>
        <span className={estilos.tendencia}>
          <Faisca valores={tendencia} cor={cor} />
        </span>
      </div>
    </Cartao>
  )
}

const tendenciaDe = (rede: Rede, campo: (resumo: Resumo) => number, acumula: boolean) =>
  seriePorMes(rede.filiais, campo, acumula).map((ponto) => ponto.valor)

export function PorVendedor({ rede }: { rede: Rede }) {
  const { resumo, novembro, filiais } = rede
  const vendedores = filiais.length * VENDEDORES_POR_FILIAL
  return (
    <ResumoMenor
      titulo="Por vendedor"
      legenda={`${vendedores} vendedores`}
      etiqueta={variacao(resumo.vendas, novembro.vendas / 2)}
      tom={resumo.vendas >= novembro.vendas / 2 ? 'bom' : 'critico'}
      valor={numero(resumo.vendas / vendedores, 1)}
      unidade="carros no mês"
      tendencia={tendenciaDe(rede, (mes) => mes.vendas, true)}
      cor="var(--avatar-1)"
    />
  )
}

export function Satisfacao({ rede }: { rede: Rede }) {
  return (
    <ResumoMenor
      titulo="Satisfação"
      legenda="Nota dos clientes"
      etiqueta={`meta ${META_DE_SATISFACAO}`}
      tom={rede.satisfacao >= META_DE_SATISFACAO ? 'bom' : 'critico'}
      valor={numero(rede.satisfacao)}
      unidade="de 100 pontos"
      tendencia={tendenciaDe(rede, (mes) => mes.clientes, false)}
      cor="var(--dado-1)"
    />
  )
}

const NO_PERIODO: Record<Periodo, string> = {
  hoje: 'hoje',
  semana: 'esta semana',
  mes: 'no mês até hoje',
}

export function Oficina({ rede }: { rede: Rede }) {
  const periodo = usePainel((painel) => painel.periodo)
  const { agendados, vagas } = noPeriodo(rede, periodo)
  return (
    <section className={estilos.oficina} aria-label="Oficina">
      <h2>Oficina</h2>
      <p>
        {numero(vagas)} vagas {NO_PERIODO[periodo]}
      </p>
      <strong>
        {numero(agendados)} <small>carros agendados</small>
      </strong>
      <span className={estilos.medidor} aria-hidden="true">
        <u style={{ width: `${limitar(agendados / vagas, 0.04, 1) * 100}%` }} />
      </span>
    </section>
  )
}
