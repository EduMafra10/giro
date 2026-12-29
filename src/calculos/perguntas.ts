import { DEZEMBRO, DIAS_PASSADOS, DIAS_UTEIS, ESTADOS, HOJE } from '@/dados/catalogo'
import { ESTOQUE } from '@/dados/estoque'
import { FILIAIS, filialPorId } from '@/dados/filiais'
import { ESTOQUE_DE_PECAS, ORDENS } from '@/dados/oficina'
import type { Venda } from '@/dados/tipos'
import { VENDAS, vendedorPorId } from '@/dados/vendas'
import { dinheiro, numero, plural, porcento, somar, variacao } from '@/lib/formato'
import { estadosSemFilial } from './mapa'
import { filialMaisAtrasada, type Rede } from './rede'
import { resumir } from './resultados'
import { pecaEmFalta } from './situacoes'

/** Custo de um carro parado: 0,04% do preço por dia. */
export const CUSTO_DIARIO_PARADO = 0.0004

const PERGUNTAS: { pergunta: string; responder: (rede: Rede, vendasNovas: Venda[]) => string }[] = [
  {
    pergunta: 'Qual filial precisa de mim hoje?',
    responder: () => {
      const filial = filialMaisAtrasada(FILIAIS)
      return `${filial.nome}. Fecha em ${porcento(filial.ritmo * 100)} da meta, tem ${filial.faixasDeEstoque[3]} carros acima de 90 dias e satisfação de ${filial.satisfacao} pontos.`
    },
  },
  {
    pergunta: 'Vamos bater a meta de dezembro?',
    responder: ({ projecao, meta }) => {
      if (projecao >= meta) {
        return `Sim, no ritmo atual. A projeção é de ${numero(projecao)} carros para uma meta de ${numero(meta)}.`
      }
      const falta = meta - projecao
      const porDia = falta / (DIAS_UTEIS.length - DIAS_PASSADOS)
      return `Por pouco, não. A projeção é de ${numero(projecao)} carros e a meta é ${numero(meta)}. Faltam ${numero(falta)}, ou ${numero(porDia, 1)} a mais por dia útil.`
    },
  },
  {
    pergunta: 'Onde abrir a próxima filial?',
    responder: () => {
      const [primeiro, segundo] = estadosSemFilial.map((uf) => ESTADOS[uf])
      return `${primeiro.nome} lidera, com ${primeiro.contatosSemFilial} contatos por mês e nenhuma filial. ${segundo.nome} vem em seguida, com ${segundo.contatosSemFilial}.`
    },
  },
  {
    pergunta: 'Quanto custa o estoque parado?',
    responder: () => {
      const parados = ESTOQUE.filter((carro) => carro.dias > 90)
      const valor = somar(parados, (carro) => carro.preco)
      const custo = somar(parados, (carro) => carro.preco * CUSTO_DIARIO_PARADO * carro.dias)
      return `Os ${parados.length} carros acima de 90 dias somam ${dinheiro(valor / 1000)} e já custaram cerca de ${dinheiro(custo / 1000)} parados.`
    },
  },
  {
    pergunta: 'Quem mais vendeu hoje?',
    responder: (_, vendasNovas) => {
      const vendas = [...vendasNovas, ...VENDAS]
      const doDia = new Map<number, number>()
      for (const { dia, vendedorId } of vendas) {
        if (dia === HOJE) doDia.set(vendedorId, (doDia.get(vendedorId) ?? 0) + 1)
      }
      const [id, quantidade] = [...doDia].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]
      const vendedor = vendedorPorId(id)
      const noMes = vendas.filter((venda) => venda.vendedorId === id).length
      return `${vendedor.nome}, de ${filialPorId(vendedor.filialId).nome}, com ${plural(quantidade, 'carro', 'carros')} até as 14h20. No mês já são ${noMes}.`
    },
  },
  {
    pergunta: 'Estamos melhor que em 2025?',
    responder: () => {
      const agora = resumir(FILIAIS)
      const antes = resumir(FILIAIS, DEZEMBRO, 'mesesAnoPassado')
      return `Sim. Dezembro deve fechar com ${variacao(agora.vendas * 2, antes.vendas)} em carros e ${variacao(agora.bruto * 2, antes.bruto)} em faturamento sobre dezembro de 2025.`
    },
  },
  {
    pergunta: 'O que está travando a oficina?',
    responder: () => {
      const esperando = ORDENS.filter((ordem) => ordem.situacao === 'Esperando peça').length
      const atrasadas = ORDENS.filter((ordem) => ordem.situacao === 'Atrasada').length
      const emFalta = ESTOQUE_DE_PECAS.filter(pecaEmFalta).length
      return `${esperando} ordens esperam peça e ${atrasadas} estão atrasadas, de um total de ${ORDENS.length}. Há ${emFalta} itens abaixo do mínimo na rede.`
    },
  },
]

export const responderPerguntas = (rede: Rede, vendasNovas: Venda[]) =>
  PERGUNTAS.map(({ pergunta, responder }) => ({ pergunta, resposta: responder(rede, vendasNovas) }))
