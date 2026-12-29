import {
  chave,
  pecaEmFalta,
  situacaoDaOrdem,
  situacaoDaPeca,
  situacaoDoAgendamento,
  tomDaSituacao,
} from '@/calculos/situacoes'
import { SETOR_DO_SERVICO } from '@/dados/catalogo'
import { filialPorId } from '@/dados/filiais'
import { AGENDAMENTOS, ESTOQUE_DE_PECAS, ORDENS } from '@/dados/oficina'
import type { SituacaoAgendamento, SituacaoOrdem } from '@/dados/tipos'
import { haDias, hora, numero, plural, reais } from '@/lib/formato'
import { feitoAgora, quandoFez } from './apoio'
import type { Fichas } from './tipos'

const PARTE_DAS_PECAS = 0.54

const PROXIMO_ATENDIMENTO: Partial<
  Record<SituacaoAgendamento, { nome: string; situacao: SituacaoAgendamento; aviso: (c: string) => string }>
> = {
  'Sem confirmação': {
    nome: 'Confirmar horário',
    situacao: 'Confirmado',
    aviso: (cliente) => `Horário de ${cliente} confirmado`,
  },
  Confirmado: {
    nome: 'Fazer check-in',
    situacao: 'Já chegou',
    aviso: (cliente) => `Check-in de ${cliente}`,
  },
  'Já chegou': {
    nome: 'Iniciar atendimento',
    situacao: 'Em atendimento',
    aviso: (cliente) => `${cliente} em atendimento`,
  },
  'Em atendimento': {
    nome: 'Concluir',
    situacao: 'Concluído',
    aviso: (cliente) => `Atendimento de ${cliente} concluído`,
  },
}

const PROXIMA_ETAPA: Partial<Record<SituacaoOrdem, { nome: string; situacao: SituacaoOrdem }>> = {
  'Na fila': { nome: 'Começar serviço', situacao: 'Em execução' },
  'Em execução': { nome: 'Marcar como pronta', situacao: 'Pronta' },
  'Esperando peça': { nome: 'Peça chegou', situacao: 'Em execução' },
  Atrasada: { nome: 'Marcar como pronta', situacao: 'Pronta' },
  Pronta: { nome: 'Entregar carro', situacao: 'Entregue' },
}

const precoOuGarantia = (valor: number) => (valor ? reais(valor) : 'Garantia')

export const fichasDaOficina: Pick<Fichas, 'agendamento' | 'ordem' | 'peca'> = {
  agendamento(id, { registros }) {
    const agendamento = AGENDAMENTOS[Number(id)]
    if (!agendamento) return null
    const filial = filialPorId(agendamento.filialId)
    const chaveDoHorario = chave('agendamento', agendamento.id)
    const situacao = situacaoDoAgendamento(agendamento, registros.situacoes)
    const proximo = PROXIMO_ATENDIMENTO[situacao]
    const { cliente, servico } = agendamento

    return {
      titulo: cliente,
      legenda: `Hoje, ${hora(agendamento.minuto)}, ${filial.nome}`,
      situacao,
      tom: tomDaSituacao(situacao),
      valor: precoOuGarantia(servico.preco),
      filial,
      dados: [
        ['Carro', agendamento.carro],
        ['Serviço', servico.nome],
        ['Setor', SETOR_DO_SERVICO[servico.tipo]],
        ['Avisado por', agendamento.canal],
      ],
      historico: [
        ...feitoAgora(registros.situacoes[chaveDoHorario], `${situacao},`),
        quandoFez(3 + (agendamento.id % 6), 'Horário marcado pelo cliente'),
      ],
      acoes: proximo && [
        {
          nome: proximo.nome,
          principal: true,
          mudanca: { chave: chaveDoHorario, situacao: proximo.situacao },
          aviso: proximo.aviso(cliente),
        },
      ],
    }
  },

  ordem(id, { registros }) {
    const ordem = ORDENS[Number(id)]
    if (!ordem) return null
    const filial = filialPorId(ordem.filialId)
    const chaveDaOrdem = chave('ordem', ordem.id)
    const situacao = situacaoDaOrdem(ordem, registros.situacoes)
    const proxima = PROXIMA_ETAPA[situacao]

    return {
      titulo: `OS ${ordem.numero}`,
      legenda: `${ordem.cliente}, ${filial.nome}`,
      situacao,
      tom: tomDaSituacao(situacao),
      valor: precoOuGarantia(ordem.valor),
      filial,
      dados: [
        ['Carro', ordem.carro],
        ['Serviço', ordem.servico.nome],
        ['Setor', ordem.setor],
        ['Mecânico', ordem.mecanico],
        ['Peças', reais(ordem.valor * PARTE_DAS_PECAS)],
        ['Mão de obra', reais(ordem.valor * (1 - PARTE_DAS_PECAS))],
      ],
      nota:
        situacao === 'Atrasada'
          ? `Prometida para ${haDias(1)}. Vale ligar para o cliente antes de ele ligar.`
          : undefined,
      historico: [
        ...feitoAgora(registros.situacoes[chaveDaOrdem], `${situacao},`),
        quandoFez(ordem.dias, 'Carro entrou na oficina'),
      ],
      acoes: proxima && [
        {
          nome: proxima.nome,
          principal: true,
          mudanca: { chave: chaveDaOrdem, situacao: proxima.situacao },
          aviso: `OS ${ordem.numero}: ${proxima.situacao.toLowerCase()}`,
        },
      ],
    }
  },

  peca(id, { registros }) {
    const item = ESTOQUE_DE_PECAS[Number(id)]
    if (!item) return null
    const filial = filialPorId(item.filialId)
    const chaveDaPeca = chave('peca', item.id)
    const situacao = situacaoDaPeca(item, registros.situacoes)
    const pedir = Math.max(1, Math.round(item.minimo * 1.5) - item.quantidade)
    const podePedir = pecaEmFalta(item) && situacao !== 'Pedida'

    return {
      titulo: item.nome,
      legenda: `${item.categoria}, ${filial.nome}`,
      situacao,
      tom: tomDaSituacao(situacao),
      valor: `${numero(item.quantidade)} em estoque`,
      filial,
      dados: [
        ['Mínimo', numero(item.minimo)],
        ['Preço', reais(item.preco)],
        ['Valor em estoque', reais(item.quantidade * item.preco)],
        ['Chega em', plural(item.diasParaChegar, 'dia', 'dias')],
        ['Vende por semana', numero(item.vendePorSemana, 1)],
        ['Dura', plural(Math.round((item.quantidade / item.vendePorSemana) * 7), 'dia', 'dias')],
      ],
      nota: podePedir
        ? `Pedir ${plural(pedir, 'unidade', 'unidades')} deixa o estoque em uma vez e meia o mínimo.`
        : undefined,
      historico: [
        ...feitoAgora(registros.situacoes[chaveDaPeca], 'Reposição pedida'),
        quandoFez(8 + (item.id % 20), 'Última entrega recebida'),
      ],
      acoes: podePedir
        ? [
            {
              nome: `Pedir ${plural(pedir, 'unidade', 'unidades')}`,
              principal: true,
              mudanca: { chave: chaveDaPeca, situacao: 'Pedida' },
              aviso: `${pedir} ${item.nome.toLowerCase()} para ${filial.nome}`,
            },
          ]
        : [],
    }
  },
}
