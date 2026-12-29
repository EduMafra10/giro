import { seriePorMes } from '@/calculos/resultados'
import {
  pecaEmFalta,
  pecaUrgente,
  situacaoDaOrdem,
  situacaoDaPeca,
  situacaoDoAgendamento,
} from '@/calculos/situacoes'
import { AGORA } from '@/dados/catalogo'
import { AGENDAMENTOS, ESTOQUE_DE_PECAS, ORDENS } from '@/dados/oficina'
import type { Agendamento, ItemDePeca, OrdemDeServico } from '@/dados/tipos'
import { dinheiro, hora, numero, plural, porcento, reais, somar, variacao } from '@/lib/formato'
import { contar, inteiros, montarLista, nomeDaFilial, tomDaVariacao } from './apoio'
import type { MontarPagina } from './tipos'

const HORARIOS: [nome: string, das: number, ate: number][] = [
  ['8h e 9h', 8, 10],
  ['10h e 11h', 10, 12],
  ['12h e 13h', 12, 14],
  ['14h e 15h', 14, 16],
  ['16h e 17h', 16, 18],
]

/** Faturamento médio de um atendimento, em milhares de reais. */
const VALOR_POR_ATENDIMENTO = 1.15

export const agendamentos: MontarPagina = ({ rede, registros, daqui }) => {
  const deHoje = daqui(AGENDAMENTOS)
  const situacao = (agendamento: Agendamento) => situacaoDoAgendamento(agendamento, registros.situacoes)
  const quantos = (qual: string) => deHoje.filter((agendamento) => situacao(agendamento) === qual).length

  return {
    titulo: 'Agendamentos',
    indicadores: [
      {
        nome: 'Hoje',
        valor: numero(deHoje.length),
        nota: `${porcento((deHoje.length / rede.vagas) * 100)} de ${numero(rede.vagas)} vagas`,
      },
      {
        nome: 'Já atendidos',
        valor: numero(quantos('Concluído')),
        nota: `${numero(quantos('Em atendimento'))} em atendimento agora`,
        tom: 'bom',
      },
      {
        nome: 'Ainda vêm hoje',
        valor: numero(deHoje.filter((agendamento) => agendamento.minuto >= AGORA).length),
        nota: `${numero(quantos('Sem confirmação'))} sem confirmação`,
        tom: 'atencao',
      },
      {
        nome: 'Faltas hoje',
        valor: numero(quantos('Faltou')),
        nota: `${porcento((quantos('Faltou') / Math.max(1, deHoje.length)) * 100, 1)} dos agendados`,
        tom: 'critico',
      },
    ],
    grafico: {
      titulo: 'Atendimentos por mês',
      pontos: seriePorMes(rede.filiais, (mes) => mes.servicos / VALOR_POR_ATENDIMENTO),
      formatar: inteiros,
    },
    barras: [
      {
        titulo: 'Por horário',
        barras: HORARIOS.map(([nome, das, ate]) => [
          nome,
          deHoje.filter(({ minuto }) => minuto >= das * 60 && minuto < ate * 60).length,
        ]),
        formatar: inteiros,
      },
      {
        titulo: 'Por serviço',
        barras: contar(deHoje, (agendamento) => agendamento.servico.tipo, 5),
        formatar: inteiros,
      },
    ],
    listas: [
      montarLista<Agendamento>({
        nome: 'Horários de hoje',
        itens: deHoje,
        chave: (agendamento) => agendamento.id,
        destino: (agendamento) => ({ ficha: 'agendamento', id: agendamento.id }),
        colunas: [
          { titulo: 'Cliente', texto: (a) => a.cliente },
          { titulo: 'Carro', texto: (a) => a.carro },
          { titulo: 'Horário', texto: (a) => hora(a.minuto), ordem: (a) => a.minuto },
          { titulo: 'Serviço', texto: (a) => a.servico.nome },
          { titulo: 'Filial', texto: nomeDaFilial },
        ],
        situacao: { titulo: 'Situação', texto: situacao },
      }),
    ],
  }
}

export const ordensDeServico: MontarPagina = ({ rede, registros, daqui }) => {
  const ordens = daqui(ORDENS)
  const situacao = (ordem: OrdemDeServico) => situacaoDaOrdem(ordem, registros.situacoes)
  const quantas = (qual: string) => ordens.filter((ordem) => situacao(ordem) === qual).length
  const valor = somar(ordens, (ordem) => ordem.valor)

  return {
    titulo: 'Ordens de serviço',
    indicadores: [
      {
        nome: 'Ordens abertas',
        valor: numero(ordens.length - quantas('Entregue')),
        nota: `${numero(quantas('Pronta'))} prontas para entregar`,
        tom: 'bom',
      },
      {
        nome: 'Tempo médio',
        valor: `${numero(1.4 + rede.diasNoPatio / 60, 1)} dias`,
        nota: 'da entrada à entrega',
      },
      {
        nome: 'Valor em aberto',
        valor: dinheiro(valor / 1000),
        nota: `${reais(valor / Math.max(1, ordens.length))} por ordem`,
      },
      {
        nome: 'Atrasadas',
        valor: numero(quantas('Atrasada')),
        nota: `${porcento((quantas('Atrasada') / Math.max(1, ordens.length)) * 100, 1)} do total`,
        tom: 'critico',
      },
    ],
    grafico: {
      titulo: 'Faturamento de serviços',
      pontos: seriePorMes(rede.filiais, (mes) => mes.servicos),
      formatar: dinheiro,
    },
    barras: [
      { titulo: 'Por setor', barras: contar(ordens, (ordem) => ordem.setor), formatar: inteiros },
      { titulo: 'Por situação', barras: contar(ordens, situacao), formatar: inteiros },
    ],
    listas: [
      montarLista<OrdemDeServico>({
        nome: 'Ordens abertas',
        itens: ordens,
        chave: (ordem) => ordem.id,
        destino: (ordem) => ({ ficha: 'ordem', id: ordem.id }),
        busca: (ordem) => ordem.cliente,
        colunas: [
          { titulo: 'Ordem', texto: (ordem) => `OS ${ordem.numero}`, ordem: (ordem) => ordem.numero },
          { titulo: 'Carro', texto: (ordem) => ordem.carro },
          {
            titulo: 'Valor',
            texto: (ordem) => (ordem.valor ? reais(ordem.valor) : 'garantia'),
            ordem: (ordem) => ordem.valor,
          },
          { titulo: 'Serviço', texto: (ordem) => ordem.servico.nome },
          { titulo: 'Filial', texto: nomeDaFilial },
          { titulo: 'Mecânico', texto: (ordem) => ordem.mecanico },
        ],
        situacao: { titulo: 'Situação', texto: situacao },
      }),
    ],
  }
}

export const pecas: MontarPagina = ({ rede, registros, daqui }) => {
  const { resumo, novembro, filiais } = rede
  const itens = daqui(ESTOQUE_DE_PECAS)
  const emFalta = itens.filter(pecaEmFalta)
  const valor = (item: ItemDePeca) => (item.quantidade * item.preco) / 1000
  const categorias = [...new Set(itens.map((item) => item.categoria))]
    .map((categoria): [string, number] => [
      categoria,
      somar(itens, (item) => (item.categoria === categoria ? valor(item) : 0)),
    ])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)

  return {
    titulo: 'Peças',
    indicadores: [
      {
        nome: 'Faturamento',
        valor: dinheiro(resumo.pecas),
        nota: `${variacao(resumo.pecas, novembro.pecas / 2)} sobre novembro`,
        tom: tomDaVariacao(resumo.pecas, novembro.pecas / 2),
      },
      { nome: 'Margem', valor: '38%', nota: 'balcão e oficina' },
      {
        nome: 'Valor em estoque',
        valor: dinheiro(somar(itens, valor)),
        nota: `${numero(itens.length)} itens acompanhados`,
      },
      {
        nome: 'Abaixo do mínimo',
        valor: numero(emFalta.length),
        nota: `${numero(emFalta.filter(pecaUrgente).length)} urgentes`,
        tom: 'critico',
      },
    ],
    grafico: {
      titulo: 'Faturamento de peças',
      pontos: seriePorMes(filiais, (mes) => mes.pecas),
      formatar: dinheiro,
    },
    barras: [
      { titulo: 'Valor por categoria', barras: categorias, formatar: dinheiro },
      { titulo: 'Mais em falta', barras: contar(emFalta, (item) => item.nome), formatar: inteiros },
    ],
    listas: [
      montarLista<ItemDePeca>({
        nome: 'Peças por filial',
        itens,
        chave: (item) => item.id,
        destino: (item) => ({ ficha: 'peca', id: item.id }),
        colunas: [
          { titulo: 'Peça', texto: (item) => item.nome },
          { titulo: 'Filial', texto: nomeDaFilial },
          {
            titulo: 'Em estoque',
            texto: (item) => numero(item.quantidade),
            ordem: (item) => item.quantidade,
          },
          { titulo: 'Mínimo', texto: (item) => numero(item.minimo), ordem: (item) => item.minimo },
          { titulo: 'Categoria', texto: (item) => item.categoria },
          { titulo: 'Preço', texto: (item) => reais(item.preco), ordem: (item) => item.preco },
          {
            titulo: 'Chega em',
            texto: (item) => plural(item.diasParaChegar, 'dia', 'dias'),
            ordem: (item) => item.diasParaChegar,
          },
        ],
        situacao: {
          titulo: 'Situação',
          texto: (item) => situacaoDaPeca(item, registros.situacoes),
          ordem: (item) => item.quantidade / item.minimo,
        },
      }),
    ],
  }
}
