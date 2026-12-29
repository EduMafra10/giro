import type { TipoDeFicha } from '@/calculos/situacoes'
import type { Momento } from '@/componentes/base/LinhaDoTempo'
import type { Filial, Tom, Venda } from '@/dados/tipos'
import type { Registros } from '@/estado/painel'

export type Mudanca = { chave: string; situacao: string } | { carroId: number; preco: number }

export interface AcaoDaFicha {
  nome: string
  principal?: boolean
  mudanca: Mudanca
  /** Texto do aviso e do histórico. */
  aviso: string
}

export interface Ficha {
  titulo: string
  legenda: string
  situacao: string
  tom: Tom
  valor: string
  dados: [nome: string, valor: string][]
  nota?: string
  tituloDoHistorico?: string
  historico: Momento[]
  filial: Filial
  acoes?: AcaoDaFicha[]
}

export interface Contexto {
  registros: Registros
  /** Todas as vendas da rede, incluindo as registradas agora. */
  vendas: Venda[]
}

export type MontarFicha = (id: string, contexto: Contexto) => Ficha | null
export type Fichas = Record<TipoDeFicha, MontarFicha>
