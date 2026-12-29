import { DEZEMBRO, MESES } from '@/dados/catalogo'
import type { Filial, Resultado } from '@/dados/tipos'
import { somar } from '@/lib/formato'

export interface Resumo extends Resultado {
  seminovos: number
  margemLiquida: number
  margemBruta: number
  ticket: number
}

type Ano = 'meses' | 'mesesAnoPassado'

export const comIndicadores = (resultado: Resultado): Resumo => ({
  ...resultado,
  seminovos: resultado.vendas - resultado.novos,
  margemLiquida: resultado.liquido ? (resultado.lucro / resultado.liquido) * 100 : 0,
  margemBruta: resultado.liquido ? (resultado.lucroBruto / resultado.liquido) * 100 : 0,
  ticket: resultado.vendas ? resultado.veiculos / resultado.vendas : 0,
})

export function resumir(filiais: Filial[], mes = DEZEMBRO, ano: Ano = 'meses'): Resumo {
  const total = (campo: keyof Resultado) => somar(filiais, (filial) => filial[ano][mes][campo])
  return comIndicadores({
    vendas: total('vendas'),
    novos: total('novos'),
    veiculos: total('veiculos'),
    pecas: total('pecas'),
    servicos: total('servicos'),
    bruto: total('bruto'),
    impostos: total('impostos'),
    liquido: total('liquido'),
    custo: total('custo'),
    lucroBruto: total('lucroBruto'),
    despesas: total('despesas'),
    lucro: total('lucro'),
    parados: total('parados'),
    clientes: total('clientes'),
  })
}

export interface PontoDoMes {
  mes: number
  valor: number
  anoPassado: number
  projecao: boolean
}

/** Dezembro está na metade: indicadores que acumulam no mês são projetados para o mês cheio. */
export function seriePorMes(
  filiais: Filial[],
  campo: (resumo: Resumo) => number,
  acumulaNoMes = true,
): PontoDoMes[] {
  return MESES.map((_, mes) => {
    const projecao = acumulaNoMes && mes === DEZEMBRO
    return {
      mes,
      projecao,
      valor: campo(resumir(filiais, mes)) * (projecao ? 2 : 1),
      anoPassado: campo(resumir(filiais, mes, 'mesesAnoPassado')),
    }
  })
}
