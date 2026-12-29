/** Quantas pessoas passam por cada etapa para uma venda acontecer. */
export const ETAPAS_DO_FUNIL = [
  { nome: 'Contatos', porVenda: 9.8 },
  { nome: 'Atendidos', porVenda: 6.4 },
  { nome: 'Test-drives', porVenda: 3 },
  { nome: 'Propostas', porVenda: 1.76 },
  { nome: 'Vendas', porVenda: 1 },
]

export const CONTATOS_POR_VENDA = ETAPAS_DO_FUNIL[0].porVenda
export const PROPOSTAS_POR_VENDA = 1.76
