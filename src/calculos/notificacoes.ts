import { MODELOS } from '@/dados/catalogo'
import { CONTAS } from '@/dados/contas'
import { ESTOQUE } from '@/dados/estoque'
import { FILIAIS, filialPorId } from '@/dados/filiais'
import { AGENDAMENTOS, ESTOQUE_DE_PECAS, ORDENS } from '@/dados/oficina'
import { PROPOSTAS } from '@/dados/propostas'
import type { Tom } from '@/dados/tipos'
import { VENDAS, VENDEDORES, vendedorPorId } from '@/dados/vendas'
import { dinheiro, hora, numero, porcento, reais, somar } from '@/lib/formato'
import type { Destino } from './destinos'
import { filialMaisAtrasada } from './rede'

export interface Notificacao {
  titulo: string
  texto: string
  ha: string
  tom: Tom
  acao?: { texto: string; destino: Destino }
}

const nomeDaFilial = (item: { filialId: string }) => filialPorId(item.filialId).nome

function montarNotificacoes(): Notificacao[] {
  const atrasada = filialMaisAtrasada(FILIAIS)
  const desconto = PROPOSTAS.find((p) => p.precisaAprovar && p.filialId === 'rio') ?? PROPOSTAS[0]
  const chegou = AGENDAMENTOS.find((a) => a.situacao === 'Já chegou') ?? AGENDAMENTOS[0]
  const [ultimaVenda] = VENDAS
  const [maisAntigo] = ESTOQUE
  const [pecaNoFim] = ESTOQUE_DE_PECAS
  const ordensAtrasadas = ORDENS.filter((ordem) => ordem.situacao === 'Atrasada').length
  const vencemHoje = CONTAS.filter((conta) => conta.situacao === 'Vence hoje')
  const lider = VENDEDORES.reduce((melhor, v) => (v.vendas > melhor.vendas ? v : melhor))

  return [
    {
      titulo: `${atrasada.nome} fecha em ${porcento(atrasada.ritmo * 100)} da meta`,
      texto: 'É a filial mais longe do objetivo',
      ha: '5 min',
      tom: 'critico',
      acao: { texto: 'Ver filial', destino: { filial: atrasada } },
    },
    {
      titulo: `Desconto de ${numero(desconto.desconto, desconto.desconto % 1 ? 1 : 0)}% pede aprovação`,
      texto: `${desconto.cliente}, ${MODELOS[desconto.modelo].nome}, ${nomeDaFilial(desconto)}`,
      ha: '9 min',
      tom: 'atencao',
      acao: { texto: 'Ver proposta', destino: { ficha: 'proposta', id: desconto.id } },
    },
    {
      titulo: `${chegou.cliente} já chegou`,
      texto: `${nomeDaFilial(chegou)}, horário das ${hora(chegou.minuto)}`,
      ha: '12 min',
      tom: 'bom',
      acao: { texto: 'Ver agendamento', destino: { ficha: 'agendamento', id: chegou.id } },
    },
    {
      titulo: `${MODELOS[ultimaVenda.modelo].nome} vendido em ${nomeDaFilial(ultimaVenda)}`,
      texto: `${vendedorPorId(ultimaVenda.vendedorId).nome}, ${reais(ultimaVenda.valor)}`,
      ha: '17 min',
      tom: 'bom',
    },
    {
      titulo: `${MODELOS[maisAntigo.modelo].nome} há ${maisAntigo.dias} dias no pátio`,
      texto: `${nomeDaFilial(maisAntigo)}, ${reais(maisAntigo.preco)}`,
      ha: '1 h',
      tom: 'critico',
      acao: { texto: 'Ver carro', destino: { ficha: 'carro', id: maisAntigo.id } },
    },
    {
      titulo: `${ordensAtrasadas} ordens de serviço atrasadas`,
      texto: 'Em toda a rede',
      ha: '1 h',
      tom: 'critico',
      acao: { texto: 'Ver ordens', destino: { pagina: '/ordens-de-servico?situacao=Atrasada' } },
    },
    {
      titulo: `${pecaNoFim.nome} quase no fim`,
      texto: `${nomeDaFilial(pecaNoFim)}, ${pecaNoFim.quantidade} em estoque, mínimo ${pecaNoFim.minimo}`,
      ha: '2 h',
      tom: 'atencao',
      acao: { texto: 'Ver peça', destino: { ficha: 'peca', id: pecaNoFim.id } },
    },
    {
      titulo: `${vencemHoje.length} contas vencem hoje`,
      texto: `${dinheiro(somar(vencemHoje, (conta) => conta.valor) / 1000)} no total`,
      ha: '3 h',
      tom: 'atencao',
      acao: { texto: 'Ver contas', destino: { pagina: '/financeiro?lista=contas-a-pagar' } },
    },
    {
      titulo: `${lider.nome} lidera o mês`,
      texto: `${lider.vendas} carros em ${nomeDaFilial(lider)}`,
      ha: '5 h',
      tom: 'bom',
    },
  ]
}

export const NOTIFICACOES = montarNotificacoes()
