import type {
  Agendamento,
  Carro,
  Cliente,
  Conta,
  ItemDePeca,
  OrdemDeServico,
  Proposta,
  SituacaoAgendamento,
  SituacaoConta,
  SituacaoOrdem,
  Tom,
} from '@/dados/tipos'

/** Situações alteradas pelo usuário, por exemplo { "proposta:12": "Aprovada" }. */
export type Situacoes = Record<string, string>
export type Precos = Record<number, number>

export type TipoDeFicha =
  | 'venda'
  | 'carro'
  | 'proposta'
  | 'agendamento'
  | 'ordem'
  | 'peca'
  | 'cliente'
  | 'conta'
  | 'vendedor'
  | 'filial'

export const chave = (tipo: TipoDeFicha, id: number | string) => `${tipo}:${id}`

export const situacaoDaProposta = (proposta: Proposta, situacoes: Situacoes) =>
  situacoes[chave('proposta', proposta.id)] ?? (proposta.precisaAprovar ? 'Para aprovar' : proposta.etapa)

export const situacaoDoAgendamento = (agendamento: Agendamento, situacoes: Situacoes) =>
  (situacoes[chave('agendamento', agendamento.id)] ?? agendamento.situacao) as SituacaoAgendamento

export const situacaoDaOrdem = (ordem: OrdemDeServico, situacoes: Situacoes) =>
  (situacoes[chave('ordem', ordem.id)] ?? ordem.situacao) as SituacaoOrdem

export const situacaoDaConta = (conta: Conta, situacoes: Situacoes) =>
  (situacoes[chave('conta', conta.id)] ?? conta.situacao) as SituacaoConta

export const pecaUrgente = (item: ItemDePeca) => item.quantidade / item.minimo < 0.4
export const pecaEmFalta = (item: ItemDePeca) => item.quantidade < item.minimo

export const situacaoDaPeca = (item: ItemDePeca, situacoes: Situacoes) =>
  situacoes[chave('peca', item.id)] ??
  (pecaUrgente(item) ? 'Urgente' : pecaEmFalta(item) ? 'Repor' : 'Em dia')

export const situacaoDoCliente = (cliente: Cliente, situacoes: Situacoes = {}) =>
  situacoes[chave('cliente', cliente.id)] ??
  (cliente.diasSemVisita > 365 ? 'Sumido há 1 ano' : cliente.diasSemVisita > 180 ? 'Esfriando' : 'Ativo')

export const FAIXAS_DE_DIAS = ['Até 30 dias', '31 a 60 dias', '61 a 90 dias', 'Mais de 90 dias']

export const faixaDeDias = (dias: number) => FAIXAS_DE_DIAS[dias > 90 ? 3 : dias > 60 ? 2 : dias > 30 ? 1 : 0]

export const precoDoCarro = (carro: Carro, precos: Precos) => precos[carro.id] ?? carro.preco

const TONS: Record<string, Tom> = {
  'Para aprovar': 'atencao',
  'Em análise': 'neutro',
  Negociação: 'neutro',
  'Pronta para fechar': 'destaque',
  Aprovada: 'bom',
  Recusada: 'critico',
  'Sem confirmação': 'atencao',
  Confirmado: 'neutro',
  'Já chegou': 'bom',
  'Em atendimento': 'destaque',
  Concluído: 'bom',
  Faltou: 'critico',
  'Na fila': 'neutro',
  'Em execução': 'destaque',
  'Esperando peça': 'atencao',
  Pronta: 'bom',
  Atrasada: 'critico',
  Entregue: 'bom',
  Paga: 'bom',
  'Vence hoje': 'atencao',
  Agendada: 'neutro',
  Urgente: 'critico',
  Repor: 'atencao',
  'Em dia': 'bom',
  Pedida: 'destaque',
  Ativo: 'bom',
  Esfriando: 'atencao',
  'Sumido há 1 ano': 'critico',
  Convidado: 'destaque',
  'Até 30 dias': 'bom',
  '31 a 60 dias': 'neutro',
  '61 a 90 dias': 'atencao',
  'Mais de 90 dias': 'critico',
  Financiado: 'neutro',
  'À vista': 'bom',
  Consórcio: 'destaque',
  'Troca com troco': 'atencao',
}

export const tomDaSituacao = (situacao: string): Tom => TONS[situacao] ?? 'neutro'

export const tomDoRitmo = (ritmo: number): Tom =>
  ritmo >= 1.03 ? 'bom' : ritmo >= 0.93 ? 'neutro' : 'critico'
