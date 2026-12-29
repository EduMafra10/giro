import { MODELOS, PRECO_MEDIO } from '@/dados/catalogo'
import { variacaoFixa } from '@/lib/aleatorio'
import { limitar, somar } from '@/lib/formato'
import type { Rede } from './rede'

/** Vendas de cada modelo e quanto da meta ele deve fechar, do mais vendido ao menos vendido. */
export function modelosMaisVendidos(rede: Rede, quantidade: number) {
  return MODELOS.map((modelo, indice) => {
    const filiais = rede.filiais.filter((filial) => filial.marca === modelo.marca)
    const vendas = rede.vendas.filter((venda) => venda.modelo === indice).length
    const projecao = somar(filiais, (filial) => filial.meses[11].vendas * 2)
    const meta = somar(filiais, (filial) => filial.meta)
    const ritmo = filiais.length
      ? limitar((projecao / meta) * (1 + variacaoFixa(indice, 7) * 0.13), 0.5, 1.2)
      : 0
    return {
      indice,
      nome: modelo.nome,
      diasParaVender: modelo.diasParaVender,
      preco: PRECO_MEDIO[modelo.marca].novo * modelo.fatorPreco,
      vendas,
      ritmo,
      meta: ritmo ? Math.round((vendas * 2) / ritmo) : 0,
    }
  })
    .filter((modelo) => modelo.ritmo && modelo.vendas)
    .sort((a, b) => b.vendas - a.vendas)
    .slice(0, quantidade)
}
