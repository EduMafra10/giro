import { dinheiro, numero, porcento } from '@/lib/formato'
import type { Resumo } from './resultados'

export type Metrica = 'vendas' | 'bruto' | 'margem' | 'parados' | 'clientes'
export type Leitura = 'agora' | 'comparar' | 'expansao'

interface DadosDaMetrica {
  nome: string
  legenda: string
  valor: (resumo: Resumo) => number
  formatar: (valor: number) => string
  /** Quando acumula, dezembro pela metade é comparado com metade de novembro. */
  acumulaNoMes: boolean
  comparar: 'percentual' | 'diferenca'
}

export const METRICAS: Record<Metrica, DadosDaMetrica> = {
  vendas: {
    nome: 'Vendas',
    legenda: 'carros vendidos',
    valor: (r) => r.vendas,
    formatar: (valor) => numero(valor),
    acumulaNoMes: true,
    comparar: 'percentual',
  },
  bruto: {
    nome: 'Faturamento',
    legenda: 'de faturamento bruto',
    valor: (r) => r.bruto,
    formatar: dinheiro,
    acumulaNoMes: true,
    comparar: 'percentual',
  },
  margem: {
    nome: 'Margem líquida',
    legenda: 'de margem líquida',
    valor: (r) => r.margemLiquida,
    formatar: (valor) => porcento(valor, 1),
    acumulaNoMes: false,
    comparar: 'diferenca',
  },
  parados: {
    nome: 'Parados + 90 dias',
    legenda: 'carros parados',
    valor: (r) => r.parados,
    formatar: (valor) => numero(valor),
    acumulaNoMes: false,
    comparar: 'diferenca',
  },
  clientes: {
    nome: 'Clientes',
    legenda: 'clientes ativos',
    valor: (r) => r.clientes,
    formatar: (valor) => (valor >= 1000 ? `${numero(valor / 1000, 1)}\u00a0mil` : numero(valor)),
    acumulaNoMes: false,
    comparar: 'percentual',
  },
}

export const listaDeMetricas = Object.entries(METRICAS).map(([valor, { nome }]) => ({
  valor: valor as Metrica,
  nome,
}))
