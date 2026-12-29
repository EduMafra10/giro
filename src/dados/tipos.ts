export type Regiao = 'N' | 'NE' | 'CO' | 'SE' | 'S'
export type Marca = 'Lume' | 'Tarso' | 'Araí'
export type Tom = 'neutro' | 'bom' | 'atencao' | 'critico' | 'destaque'

export interface Modelo {
  nome: string
  marca: Marca
  fatorPreco: number
  participacao: number
  diasParaVender: number
}

/** Valores em milhares de reais. */
export interface Resultado {
  vendas: number
  novos: number
  veiculos: number
  pecas: number
  servicos: number
  bruto: number
  impostos: number
  liquido: number
  custo: number
  lucroBruto: number
  despesas: number
  lucro: number
  parados: number
  clientes: number
}

export interface Filial {
  id: string
  nome: string
  uf: string
  regiao: Regiao
  marca: Marca
  gerente: string
  novos: number
  seminovos: number
  meta: number
  ritmo: number
  estoque: number
  diasNoPatio: number
  faixasDeEstoque: [number, number, number, number]
  satisfacao: number
  latitude: number
  longitude: number
  vagas: number
  agendados: number
  ordens: number
  meses: Resultado[]
  mesesAnoPassado: Resultado[]
}

export interface Vendedor {
  id: number
  nome: string
  filialId: string
  vendas: number
  meta: number
  desde: number
}

export type Pagamento = 'Financiado' | 'Troca com troco' | 'À vista' | 'Consórcio'

export interface Venda {
  id: number
  filialId: string
  vendedorId: number
  cliente: string
  modelo: number
  ano: number
  novo: boolean
  km: number
  cor: string
  valor: number
  pagamento: Pagamento
  origem: string
  dia: number
  minuto: number
  diasNegociando: number
  registradaEm?: number
}

export interface Carro {
  id: number
  codigo: string
  filialId: string
  modelo: number
  ano: number
  novo: boolean
  km: number
  cor: string
  dias: number
  preco: number
  visitas: number
}

export type EtapaProposta = 'Em análise' | 'Negociação' | 'Pronta para fechar'

export interface Proposta {
  id: number
  numero: number
  filialId: string
  vendedorId: number
  cliente: string
  modelo: number
  novo: boolean
  valor: number
  desconto: number
  precisaAprovar: boolean
  etapa: EtapaProposta
  dias: number
  minutosEsperando: number
  origem: string
  pagamento: Pagamento
  carroNaTroca: boolean
}

export interface Servico {
  nome: string
  tipo: 'Revisão' | 'Freios' | 'Pneus' | 'Elétrica' | 'Recall' | 'Funilaria'
  peso: number
  preco: number
}

export type SituacaoAgendamento =
  'Sem confirmação' | 'Confirmado' | 'Já chegou' | 'Em atendimento' | 'Concluído' | 'Faltou'

export interface Agendamento {
  id: number
  filialId: string
  minuto: number
  cliente: string
  carro: string
  servico: Servico
  situacao: SituacaoAgendamento
  canal: string
}

export type SituacaoOrdem = 'Na fila' | 'Em execução' | 'Esperando peça' | 'Pronta' | 'Atrasada' | 'Entregue'

export interface OrdemDeServico {
  id: number
  numero: number
  filialId: string
  cliente: string
  carro: string
  servico: Servico
  setor: string
  mecanico: string
  situacao: SituacaoOrdem
  dias: number
  valor: number
}

export interface ItemDePeca {
  id: number
  filialId: string
  nome: string
  categoria: string
  preco: number
  quantidade: number
  minimo: number
  diasParaChegar: number
  vendePorSemana: number
}

export interface Cliente {
  id: number
  filialId: string
  nome: string
  carro: string
  diasSemVisita: number
  desde: number
  carrosComprados: number
  gastoTotal: number
  nota: number
}

export type SituacaoConta = 'Paga' | 'Atrasada' | 'Vence hoje' | 'Agendada'

export interface Conta {
  id: number
  filialId: string
  nome: string
  tipo: string
  dia: number
  valor: number
  situacao: SituacaoConta
}
