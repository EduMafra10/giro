import { DIAS_PASSADOS, DIAS_UTEIS } from '@/dados/catalogo'
import { PESO_DO_DIA } from '@/dados/vendas'
import { somar } from '@/lib/formato'
import type { Rede } from './rede'

export interface DiaDeVendas {
  dia: number
  novos: number
  seminovos: number
  total: number
  /** Em reais. */
  valor: number
  previsao: boolean
}

const PESO_JA_PASSADO = somar(PESO_DO_DIA.slice(0, DIAS_PASSADOS), (peso) => peso)

/** Dias que já passaram usam as vendas; os próximos seguem o movimento normal da semana. */
export function vendasPorDia(rede: Rede): DiaDeVendas[] {
  return DIAS_UTEIS.map((dia, i) => {
    if (i >= DIAS_PASSADOS) {
      const total = (rede.resumo.vendas * PESO_DO_DIA[i]) / PESO_JA_PASSADO
      return { dia, novos: 0, seminovos: 0, total, valor: 0, previsao: true }
    }
    const doDia = rede.vendas.filter((venda) => venda.dia === dia)
    const novos = doDia.filter((venda) => venda.novo).length
    return {
      dia,
      novos,
      seminovos: doDia.length - novos,
      total: doDia.length,
      valor: somar(doDia, (venda) => venda.valor),
      previsao: false,
    }
  })
}
