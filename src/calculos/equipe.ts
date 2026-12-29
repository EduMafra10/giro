import type { Venda, Vendedor } from '@/dados/tipos'
import { VENDEDORES } from '@/dados/vendas'

const COMISSAO = 0.009

export interface VendedorNoMes extends Vendedor {
  vendidos: number
  /** Em reais. */
  faturou: number
  comissao: number
  ritmo: number
}

/** Resultado de cada vendedor com as vendas informadas, do que mais vendeu ao que menos vendeu. */
export function equipeNoMes(vendas: Venda[], filiais: { id: string }[]): VendedorNoMes[] {
  const totais = new Map<number, { vendidos: number; faturou: number }>()
  for (const { vendedorId, valor } of vendas) {
    const total = totais.get(vendedorId) ?? { vendidos: 0, faturou: 0 }
    totais.set(vendedorId, { vendidos: total.vendidos + 1, faturou: total.faturou + valor })
  }
  const ids = new Set(filiais.map((filial) => filial.id))
  return VENDEDORES.filter((vendedor) => ids.has(vendedor.filialId))
    .map((vendedor) => {
      const { vendidos, faturou } = totais.get(vendedor.id) ?? { vendidos: 0, faturou: 0 }
      return {
        ...vendedor,
        vendidos,
        faturou,
        comissao: faturou * COMISSAO,
        ritmo: (vendidos * 2) / vendedor.meta,
      }
    })
    .sort((a, b) => b.vendidos - a.vendidos)
}
