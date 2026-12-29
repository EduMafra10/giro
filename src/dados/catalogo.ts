import type { Marca, Modelo, Pagamento, Regiao, Servico } from './tipos'

export const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
export const MESES_POR_EXTENSO = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]
export const DEZEMBRO = 11
export const NOVEMBRO = 10

/** A demonstração acontece em 15/12/2026, às 14h20. */
export const HOJE = 15
export const AGORA = 14 * 60 + 20
export const DIAS_UTEIS = [
  1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 21, 22, 23, 24, 26, 28, 29, 30, 31,
]
export const DIAS_PASSADOS = 13

export const REGIOES: Record<Regiao, string> = {
  N: 'Norte',
  NE: 'Nordeste',
  CO: 'Centro-Oeste',
  SE: 'Sudeste',
  S: 'Sul',
}

interface Estado {
  nome: string
  regiao: Regiao
  preposicao: string
  contatosSemFilial?: number
}

const estado = (nome: string, regiao: Regiao, preposicao = 'no', contatosSemFilial?: number): Estado => ({
  nome,
  regiao,
  preposicao,
  contatosSemFilial,
})

export const ESTADOS: Record<string, Estado> = {
  AC: estado('Acre', 'N', 'no', 74),
  AM: estado('Amazonas', 'N'),
  AP: estado('Amapá', 'N', 'no', 83),
  PA: estado('Pará', 'N'),
  RO: estado('Rondônia', 'N', 'em'),
  RR: estado('Roraima', 'N', 'em', 61),
  TO: estado('Tocantins', 'N'),
  AL: estado('Alagoas', 'NE', 'em', 214),
  BA: estado('Bahia', 'NE', 'na'),
  CE: estado('Ceará', 'NE'),
  MA: estado('Maranhão', 'NE', 'no', 341),
  PB: estado('Paraíba', 'NE', 'na', 268),
  PE: estado('Pernambuco', 'NE', 'em'),
  PI: estado('Piauí', 'NE', 'no', 187),
  RN: estado('Rio Grande do Norte', 'NE'),
  SE: estado('Sergipe', 'NE', 'em', 156),
  DF: estado('Distrito Federal', 'CO'),
  GO: estado('Goiás', 'CO', 'em'),
  MS: estado('Mato Grosso do Sul', 'CO', 'em'),
  MT: estado('Mato Grosso', 'CO', 'em'),
  ES: estado('Espírito Santo', 'SE'),
  MG: estado('Minas Gerais', 'SE', 'em'),
  RJ: estado('Rio de Janeiro', 'SE'),
  SP: estado('São Paulo', 'SE', 'em'),
  PR: estado('Paraná', 'S'),
  RS: estado('Rio Grande do Sul', 'S'),
  SC: estado('Santa Catarina', 'S', 'em'),
}

export const MARCAS: Marca[] = ['Lume', 'Tarso', 'Araí']

/** Preço médio por marca, em milhares de reais. */
export const PRECO_MEDIO: Record<Marca, { novo: number; seminovo: number }> = {
  Lume: { novo: 94, seminovo: 58 },
  Tarso: { novo: 138, seminovo: 84 },
  Araí: { novo: 186, seminovo: 118 },
}

const modelo = (
  nome: string,
  marca: Marca,
  fatorPreco: number,
  participacao: number,
  diasParaVender: number,
): Modelo => ({ nome, marca, fatorPreco, participacao, diasParaVender })

export const MODELOS: Modelo[] = [
  modelo('Lume Hatch', 'Lume', 0.88, 0.42, 24),
  modelo('Lume Sedã', 'Lume', 1.02, 0.33, 29),
  modelo('Tarso Cross', 'Tarso', 0.9, 0.44, 27),
  modelo('Tarso GT', 'Tarso', 1.2, 0.26, 44),
  modelo('Araí 4x4', 'Araí', 1.08, 0.46, 21),
  modelo('Araí Brisa', 'Araí', 0.8, 0.28, 38),
  modelo('Lume SUV', 'Lume', 1.17, 0.25, 31),
  modelo('Tarso Urbano', 'Tarso', 0.97, 0.3, 34),
  modelo('Araí Serrana', 'Araí', 1.07, 0.26, 26),
]

export const modelosDaMarca = (marca: Marca) =>
  MODELOS.map((dados, indice) => ({ indice, dados })).filter(({ dados }) => dados.marca === marca)

export const PAGAMENTOS: [Pagamento, number][] = [
  ['Financiado', 46],
  ['Troca com troco', 21],
  ['À vista', 20],
  ['Consórcio', 13],
]

export const ORIGENS: [string, number][] = [
  ['WhatsApp', 34],
  ['Site', 24],
  ['Loja', 19],
  ['Indicação', 14],
  ['Telefone', 9],
]

export const CORES: [string, number][] = [
  ['branco', 30],
  ['prata', 19],
  ['preto', 17],
  ['grafite', 14],
  ['azul noite', 9],
  ['vinho', 6],
  ['verde mata', 5],
]

const servico = (nome: string, tipo: Servico['tipo'], peso: number, preco: number): Servico => ({
  nome,
  tipo,
  peso,
  preco,
})

export const SERVICOS: Servico[] = [
  servico('Revisão de 10 mil km', 'Revisão', 15, 640),
  servico('Revisão de 30 mil km', 'Revisão', 13, 980),
  servico('Revisão de 60 mil km', 'Revisão', 8, 1720),
  servico('Troca de óleo e filtros', 'Revisão', 9, 390),
  servico('Pastilhas de freio', 'Freios', 10, 560),
  servico('Discos e pastilhas', 'Freios', 6, 1240),
  servico('Alinhamento e balanceamento', 'Pneus', 8, 260),
  servico('Jogo de pneus', 'Pneus', 5, 2180),
  servico('Bateria', 'Elétrica', 6, 720),
  servico('Diagnóstico elétrico', 'Elétrica', 5, 340),
  servico('Recall do cinto traseiro', 'Recall', 8, 0),
  servico('Para-choque e pintura', 'Funilaria', 4, 1950),
  servico('Reparo de porta', 'Funilaria', 3, 1380),
]

export const SETOR_DO_SERVICO: Record<Servico['tipo'], string> = {
  Revisão: 'Revisão rápida',
  Freios: 'Mecânica',
  Pneus: 'Mecânica',
  Elétrica: 'Elétrica',
  Recall: 'Mecânica',
  Funilaria: 'Funilaria e pintura',
}

export const PECAS: { nome: string; categoria: string; minimo: number; preco: number }[] = [
  { nome: 'Filtro de óleo', categoria: 'Revisão', minimo: 10, preco: 38 },
  { nome: 'Filtro de ar', categoria: 'Revisão', minimo: 10, preco: 54 },
  { nome: 'Filtro de cabine', categoria: 'Revisão', minimo: 8, preco: 62 },
  { nome: 'Óleo 5W30, litro', categoria: 'Revisão', minimo: 40, preco: 46 },
  { nome: 'Vela de ignição', categoria: 'Revisão', minimo: 16, preco: 39 },
  { nome: 'Correia dentada', categoria: 'Revisão', minimo: 4, preco: 186 },
  { nome: 'Fluido de freio', categoria: 'Freios', minimo: 12, preco: 34 },
  { nome: 'Pastilha dianteira', categoria: 'Freios', minimo: 12, preco: 178 },
  { nome: 'Pastilha traseira', categoria: 'Freios', minimo: 8, preco: 162 },
  { nome: 'Disco dianteiro', categoria: 'Freios', minimo: 6, preco: 296 },
  { nome: 'Amortecedor dianteiro', categoria: 'Suspensão', minimo: 5, preco: 412 },
  { nome: 'Amortecedor traseiro', categoria: 'Suspensão', minimo: 5, preco: 368 },
  { nome: 'Bieleta', categoria: 'Suspensão', minimo: 8, preco: 74 },
  { nome: 'Pneu 205/55 R16', categoria: 'Pneus', minimo: 16, preco: 489 },
  { nome: 'Pneu 225/45 R17', categoria: 'Pneus', minimo: 12, preco: 642 },
  { nome: 'Bateria 60 Ah', categoria: 'Elétrica', minimo: 6, preco: 538 },
  { nome: 'Lâmpada de farol', categoria: 'Elétrica', minimo: 14, preco: 48 },
  { nome: 'Alternador', categoria: 'Elétrica', minimo: 2, preco: 1240 },
  { nome: 'Palheta', categoria: 'Acessórios', minimo: 14, preco: 58 },
  { nome: 'Tapete de borracha', categoria: 'Acessórios', minimo: 6, preco: 149 },
  { nome: 'Engate', categoria: 'Acessórios', minimo: 3, preco: 720 },
  { nome: 'Capa de banco', categoria: 'Acessórios', minimo: 4, preco: 390 },
  { nome: 'Para-choque dianteiro', categoria: 'Funilaria', minimo: 2, preco: 880 },
  { nome: 'Retrovisor', categoria: 'Funilaria', minimo: 3, preco: 346 },
]

export const CONTAS_FIXAS: { nome: string; tipo: string; base: number }[] = [
  { nome: 'Montadora', tipo: 'Veículos', base: 310 },
  { nome: 'Folha de pagamento', tipo: 'Pessoal', base: 96 },
  { nome: 'Aluguel do prédio', tipo: 'Estrutura', base: 42 },
  { nome: 'Peças e pneus', tipo: 'Peças', base: 58 },
  { nome: 'Energia e água', tipo: 'Estrutura', base: 11 },
  { nome: 'Anúncios na internet', tipo: 'Marketing', base: 14 },
  { nome: 'Frete de veículos', tipo: 'Logística', base: 19 },
]

export const DESPESAS_POR_TIPO: [string, number][] = [
  ['Folha e encargos', 0.44],
  ['Aluguel e estrutura', 0.17],
  ['Comissões', 0.15],
  ['Marketing', 0.09],
  ['Energia e serviços', 0.08],
  ['Financeiras', 0.07],
]
