import { DIAS_PASSADOS, DIAS_UTEIS, ESTADOS, HOJE, NOVEMBRO, REGIOES } from '@/dados/catalogo'
import { ESTOQUE } from '@/dados/estoque'
import { FILIAIS, IMPOSTOS_SOBRE_VENDAS, vendasDaFilial } from '@/dados/filiais'
import type { Carro, Filial, Marca, Regiao, Venda } from '@/dados/tipos'
import { VENDAS } from '@/dados/vendas'
import { somar } from '@/lib/formato'
import { comIndicadores, resumir, type Resumo } from './resultados'

export interface Filtros {
  regiao: Regiao | null
  marca: Marca | null
  uf: string | null
  filialId: string | null
}

export const SEM_FILTROS: Filtros = { regiao: null, marca: null, uf: null, filialId: null }

export interface Rede {
  filiais: Filial[]
  /** Filiais da região e da marca, sem considerar o estado aberto no mapa. */
  disponiveis: Filial[]
  escopo: string
  onde: string
  resumo: Resumo
  novembro: Resumo
  vendas: Venda[]
  vendasNovas: Venda[]
  estoque: Carro[]
  meta: number
  metaDeFaturamento: number
  projecao: number
  diasNoPatio: number
  satisfacao: number
  vagas: number
  agendados: number
}

const LUCRO_POR_VENDA_NOVA = 0.032

export const noEstado = (uf: string) => `${ESTADOS[uf].preposicao} ${ESTADOS[uf].nome}`

export const vendidosNaFilial = (filial: Filial, vendasNovas: Venda[]) =>
  vendasDaFilial(filial) + vendasNovas.filter((venda) => venda.filialId === filial.id).length

function selecionar({ regiao, marca, uf, filialId }: Filtros) {
  const disponiveis = FILIAIS.filter(
    (filial) => (!regiao || filial.regiao === regiao) && (!marca || filial.marca === marca),
  )
  const aberta = disponiveis.filter((filial) => filial.id === filialId)
  const doEstado = disponiveis.filter((filial) => filial.uf === uf)
  const filiais = [aberta, doEstado, disponiveis, FILIAIS].find((lista) => lista.length > 0) ?? FILIAIS
  return { disponiveis, filiais, estadoAberto: doEstado.length > 0 ? uf : null }
}

function descrever(filiais: Filial[], estadoAberto: string | null, regiao: Regiao | null) {
  if (filiais.length === 1) return { escopo: filiais[0].nome, onde: `em ${filiais[0].nome}` }
  if (estadoAberto) return { escopo: ESTADOS[estadoAberto].nome, onde: noEstado(estadoAberto) }
  if (regiao) return { escopo: REGIOES[regiao], onde: `no ${REGIOES[regiao]}` }
  return { escopo: 'Brasil', onde: 'no Brasil' }
}

function somarVendasNovas(resumo: Resumo, vendasNovas: Venda[]): Resumo {
  const bruto = somar(vendasNovas, (venda) => venda.valor) / 1000
  const impostos = bruto * IMPOSTOS_SOBRE_VENDAS
  const liquido = bruto - impostos
  const lucro = bruto * LUCRO_POR_VENDA_NOVA
  return comIndicadores({
    ...resumo,
    vendas: resumo.vendas + vendasNovas.length,
    novos: resumo.novos + vendasNovas.filter((venda) => venda.novo).length,
    veiculos: resumo.veiculos + bruto,
    bruto: resumo.bruto + bruto,
    impostos: resumo.impostos + impostos,
    liquido: resumo.liquido + liquido,
    custo: resumo.custo + liquido - lucro,
    lucroBruto: resumo.lucroBruto + lucro,
    lucro: resumo.lucro + lucro,
  })
}

/** Cada venda registrada tira do pátio um carro igual ou, na falta dele, outro da mesma filial. */
function descontarDoEstoque(vendasNovas: Venda[]) {
  const vendidos = new Set<number>()
  for (const venda of vendasNovas) {
    const livre = (carro: Carro) => carro.filialId === venda.filialId && !vendidos.has(carro.id)
    const igual = ESTOQUE.find((c) => livre(c) && c.modelo === venda.modelo && c.novo === venda.novo)
    const carro = igual ?? ESTOQUE.find(livre)
    if (carro) vendidos.add(carro.id)
  }
  return ESTOQUE.filter((carro) => !vendidos.has(carro.id))
}

export function montarRede(filtros: Filtros, todasVendasNovas: Venda[]): Rede {
  const { disponiveis, filiais, estadoAberto } = selecionar(filtros)
  const ids = new Set(filiais.map((filial) => filial.id))
  const daqui = (item: { filialId: string }) => ids.has(item.filialId)

  const vendasNovas = todasVendasNovas.filter(daqui)
  const resumo = somarVendasNovas(resumir(filiais), vendasNovas)
  const estoqueTotal = somar(filiais, (filial) => filial.estoque)
  const clientes = somar(filiais, (filial) => filial.meses[11].clientes)

  return {
    ...descrever(filiais, estadoAberto, filtros.regiao),
    filiais,
    disponiveis,
    resumo,
    vendasNovas,
    novembro: resumir(filiais, NOVEMBRO),
    vendas: [...vendasNovas, ...VENDAS.filter(daqui)],
    estoque: descontarDoEstoque(todasVendasNovas).filter(daqui),
    meta: somar(filiais, (filial) => filial.meta),
    metaDeFaturamento: somar(
      filiais,
      (filial) => (filial.meta * filial.meses[11].bruto) / filial.meses[11].vendas,
    ),
    projecao: resumo.vendas * 2,
    diasNoPatio: somar(filiais, (filial) => filial.diasNoPatio * filial.estoque) / estoqueTotal,
    satisfacao: somar(filiais, (filial) => filial.satisfacao * filial.meses[11].clientes) / clientes,
    vagas: somar(filiais, (filial) => filial.vagas),
    agendados: somar(filiais, (filial) => filial.agendados),
  }
}

export type Periodo = 'hoje' | 'semana' | 'mes'

export const PERIODOS: { valor: Periodo; nome: string }[] = [
  { valor: 'hoje', nome: 'Hoje' },
  { valor: 'semana', nome: 'Semana' },
  { valor: 'mes', nome: 'Mês' },
]

/** A semana da demonstração começou na segunda, dia 14. */
const DURACAO: Record<Periodo, { desde: number; dias: number }> = {
  hoje: { desde: HOJE, dias: 1 },
  semana: { desde: 14, dias: 2 },
  mes: { desde: 1, dias: DIAS_PASSADOS },
}

const DIAS_DE_AGENDA_NO_MES = 11.4

export function noPeriodo(rede: Rede, periodo: Periodo) {
  const { desde, dias } = DURACAO[periodo]
  const mes = periodo === 'mes'
  const vendas = mes ? rede.resumo.vendas : rede.vendas.filter((venda) => venda.dia >= desde).length
  const parteDoMes = vendas / rede.resumo.vendas
  const parteDaMeta = mes ? 1 : dias / DIAS_UTEIS.length
  return {
    vendas,
    metaDeVendas: Math.max(1, Math.round(rede.meta * parteDaMeta)),
    bruto: rede.resumo.bruto * parteDoMes,
    metaDeFaturamento: rede.metaDeFaturamento * parteDaMeta,
    lucro: rede.resumo.lucro * parteDoMes,
    agendados: Math.round(rede.agendados * (mes ? DIAS_DE_AGENDA_NO_MES : dias)),
    vagas: rede.vagas * dias,
  }
}

/** Filial mais longe da meta. */
export const filialMaisAtrasada = (filiais: Filial[]) =>
  filiais.reduce((pior, filial) => (filial.ritmo < pior.ritmo ? filial : pior))
