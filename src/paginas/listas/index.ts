import { clientes, financeiro } from './gestao'
import { agendamentos, ordensDeServico, pecas } from './oficina'
import type { MontarPagina } from './tipos'
import { estoque, propostas, seminovos, veiculosNovos, vendedores } from './vendas'

export const PAGINAS: Record<string, MontarPagina> = {
  'veiculos-novos': veiculosNovos,
  seminovos,
  estoque,
  propostas,
  clientes,
  agendamentos,
  'ordens-de-servico': ordensDeServico,
  pecas,
  financeiro,
  vendedores,
}
