import type { Destino } from '@/calculos/destinos'
import type { Rede } from '@/calculos/rede'
import type { PontoDoMes } from '@/calculos/resultados'
import type { Tom } from '@/dados/tipos'
import type { Registros } from '@/estado/painel'

export interface Contexto {
  rede: Rede
  registros: Registros
  /** Fica só com os itens das filiais selecionadas. */
  daqui: <T extends { filialId: string }>(itens: T[]) => T[]
}

export interface IndicadorDaPagina {
  nome: string
  valor: string
  nota: string
  tom?: Tom
}

export interface GraficoDeBarras {
  titulo: string
  barras: [nome: string, valor: number][]
  formatar: (valor: number) => string
}

export interface Linha {
  chave: string
  celulas: string[]
  ordens: (string | number)[]
  situacao: string
  tom: Tom
  textoDeBusca: string
  destino?: Destino
  destaque?: boolean
}

export interface Lista {
  nome: string
  colunas: string[]
  linhas: Linha[]
  /** Mostra os botões que filtram por situação. */
  filtraSituacao: boolean
  /** Tabela pronta, sem busca nem ordenação. */
  fixa?: boolean
}

export interface Pagina {
  titulo: string
  indicadores: IndicadorDaPagina[]
  grafico: { titulo: string; pontos: PontoDoMes[]; formatar: (valor: number) => string }
  barras: [GraficoDeBarras, GraficoDeBarras]
  listas: Lista[]
}

export type MontarPagina = (contexto: Contexto) => Pagina
