import { CUSTO_DIARIO_PARADO } from '@/calculos/perguntas'
import {
  chave,
  faixaDeDias,
  precoDoCarro,
  situacaoDaProposta,
  tomDaSituacao,
  tomDoRitmo,
} from '@/calculos/situacoes'
import { ESTADOS, HOJE, MODELOS } from '@/dados/catalogo'
import { ESTOQUE, precoDeVitrine } from '@/dados/estoque'
import { FILIAIS, filialPorId, IMPOSTOS_SOBRE_VENDAS } from '@/dados/filiais'
import { PROPOSTAS } from '@/dados/propostas'
import { VENDEDORES, vendedoresDaFilial, vendedorPorId } from '@/dados/vendas'
import {
  dinheiro,
  haDias,
  haMinutos,
  hora,
  numero,
  plural,
  porcento,
  quandoVendeu,
  reais,
  somar,
  variacao,
} from '@/lib/formato'
import { feitoAgora, nomeDoCarro, quandoFez } from './apoio'
import type { Fichas } from './tipos'

const DESCONTO_PARA_GIRAR = 0.03
const PARTE_LIQUIDA = 1 - IMPOSTOS_SOBRE_VENDAS

export const fichasDeVendas: Pick<Fichas, 'venda' | 'carro' | 'proposta' | 'vendedor' | 'filial'> = {
  venda(id, { vendas }) {
    const venda = vendas.find((item) => String(item.id) === id)
    if (!venda) return null
    const filial = filialPorId(venda.filialId)
    const dias = HOJE - venda.dia
    const negociando = venda.diasNegociando
    const fechada = `${haDias(dias)}${dias === 0 ? `, ${hora(venda.minuto)}` : ''}`

    return {
      titulo: venda.cliente,
      legenda: `Venda ${venda.id}, ${filial.nome}`,
      situacao: 'Vendido',
      tom: 'bom',
      valor: reais(venda.valor),
      filial,
      dados: [
        ['Carro', nomeDoCarro(venda)],
        ['Tipo', venda.novo ? 'Novo' : `Seminovo${venda.km ? `, ${numero(venda.km)} km` : ''}`],
        ['Cor', venda.cor],
        ['Pagamento', venda.pagamento],
        ['Vendedor', vendedorPorId(venda.vendedorId).nome],
        ['Chegou por', venda.origem],
      ],
      historico: venda.registradaEm
        ? feitoAgora(true, 'Venda registrada')
        : [
            { texto: 'Venda fechada', quando: fechada },
            quandoFez(dias + 1, 'Proposta aceita'),
            quandoFez(dias + Math.max(2, Math.round(negociando / 2)), 'Test-drive'),
            quandoFez(dias + negociando, `Primeiro contato, ${venda.origem.toLowerCase()}`),
          ],
    }
  },

  carro(id, { registros }) {
    const carro = ESTOQUE[Number(id)]
    if (!carro) return null
    const filial = filialPorId(carro.filialId)
    const novoPreco = registros.precos[carro.id]
    const preco = precoDoCarro(carro, registros.precos)
    const comDesconto = precoDeVitrine(preco * (1 - DESCONTO_PARA_GIRAR))
    const situacao = faixaDeDias(carro.dias)
    const nome = nomeDoCarro(carro)

    return {
      titulo: nome,
      legenda: `${carro.codigo}, ${filial.nome}`,
      situacao,
      tom: tomDaSituacao(situacao),
      valor: reais(preco),
      filial,
      dados: [
        ['Cor', carro.cor],
        ['Rodados', carro.novo ? 'zero km' : `${numero(carro.km)} km`],
        ['No pátio há', plural(carro.dias, 'dia', 'dias')],
        ['Custo parado', reais(carro.preco * CUSTO_DIARIO_PARADO * carro.dias)],
        ['Visitas na loja', numero(carro.visitas)],
        ['Tabela', novoPreco ? reais(carro.preco) : 'preço cheio'],
      ],
      nota:
        carro.dias > 60
          ? `Cada semana parado custa cerca de ${reais(carro.preco * CUSTO_DIARIO_PARADO * 7)}. Baixar 3% tira ${reais(preco - comDesconto)} do preço.`
          : `Este modelo costuma vender em ${MODELOS[carro.modelo].diasParaVender} dias.`,
      historico: [
        ...feitoAgora(novoPreco, 'Preço reduzido'),
        ...(carro.dias > 45 ? [quandoFez(carro.dias - 45, 'Preço revisado pela filial')] : []),
        quandoFez(carro.dias, carro.novo ? 'Chegou da montadora' : 'Entrou como troca'),
      ],
      acoes: novoPreco
        ? []
        : [
            {
              nome: `Baixar 3%, para ${reais(comDesconto)}`,
              principal: true,
              mudanca: { carroId: carro.id, preco: comDesconto },
              aviso: `${nome} agora por ${reais(comDesconto)}`,
            },
          ],
    }
  },

  proposta(id, { registros }) {
    const proposta = PROPOSTAS[Number(id)]
    if (!proposta) return null
    const filial = filialPorId(proposta.filialId)
    const chaveDaProposta = chave('proposta', proposta.id)
    const situacao = situacaoDaProposta(proposta, registros.situacoes)
    const { lucroBruto, liquido } = filial.meses[11]
    const margem = Math.max(0.02, lucroBruto / liquido - proposta.desconto / 100)
    const { cliente, valor, desconto, dias, precisaAprovar } = proposta

    return {
      titulo: cliente,
      legenda: `Proposta ${proposta.numero}, ${filial.nome}`,
      situacao,
      tom: tomDaSituacao(situacao),
      valor: dinheiro(valor),
      filial,
      dados: [
        ['Carro', `${MODELOS[proposta.modelo].nome}, ${proposta.novo ? 'novo' : 'seminovo'}`],
        ['Desconto', porcento(desconto, 1)],
        ['Valor do desconto', reais(valor * 10 * desconto)],
        ['Pagamento', proposta.pagamento],
        ['Vendedor', vendedorPorId(proposta.vendedorId).nome],
        ['Carro na troca', proposta.carroNaTroca ? 'sim' : 'não'],
      ],
      nota: precisaAprovar
        ? `O limite da rede é 4%. Com este desconto o negócio ainda deixa cerca de ${reais(valor * 1000 * PARTE_LIQUIDA * margem)} de lucro bruto.`
        : undefined,
      historico: [
        ...feitoAgora(registros.situacoes[chaveDaProposta], situacao),
        precisaAprovar
          ? { texto: 'Pedido de desconto enviado', quando: haMinutos(proposta.minutosEsperando) }
          : quandoFez(dias, proposta.etapa),
        quandoFez(dias + 2, `Primeiro contato, ${proposta.origem.toLowerCase()}`),
      ],
      acoes:
        situacao === 'Para aprovar'
          ? [
              {
                nome: 'Aprovar',
                principal: true,
                mudanca: { chave: chaveDaProposta, situacao: 'Aprovada' },
                aviso: `Proposta de ${cliente} aprovada`,
              },
              {
                nome: 'Recusar',
                mudanca: { chave: chaveDaProposta, situacao: 'Recusada' },
                aviso: `Proposta de ${cliente} recusada`,
              },
            ]
          : [],
    }
  },

  vendedor(id, { vendas }) {
    const vendedor = VENDEDORES[Number(id)]
    if (!vendedor) return null
    const filial = filialPorId(vendedor.filialId)
    const dele = vendas.filter((venda) => venda.vendedorId === vendedor.id)
    const total = somar(dele, (venda) => venda.valor)
    const ritmo = (dele.length * 2) / vendedor.meta
    const novos = dele.filter((venda) => venda.novo).length

    return {
      titulo: vendedor.nome,
      legenda: `Vendedor em ${filial.nome} desde ${vendedor.desde}`,
      situacao: `${porcento(ritmo * 100)} da meta`,
      tom: tomDoRitmo(ritmo),
      valor: plural(dele.length, 'carro', 'carros'),
      filial,
      dados: [
        ['Meta', numero(vendedor.meta)],
        ['Faturou', dinheiro(total / 1000)],
        ['Novos', numero(novos)],
        ['Seminovos', numero(dele.length - novos)],
        ['Preço médio', reais(total / Math.max(1, dele.length))],
        ['Propostas abertas', numero(PROPOSTAS.filter((p) => p.vendedorId === vendedor.id).length)],
      ],
      tituloDoHistorico: 'Últimas vendas',
      historico: dele.slice(0, 5).map((venda) => ({
        texto: `${nomeDoCarro(venda)} para ${venda.cliente}`,
        quando: quandoVendeu(venda.dia, venda.minuto),
      })),
    }
  },

  filial(id, { vendas }) {
    const filial = FILIAIS.find((item) => item.id === id)
    if (!filial) return null
    const vendidos = vendas.filter((venda) => venda.filialId === filial.id).length
    const [novembro, dezembro] = filial.meses.slice(-2)

    return {
      titulo: filial.nome,
      legenda: `${filial.marca}, ${ESTADOS[filial.uf].nome}, gerente ${filial.gerente}`,
      situacao: `${porcento(filial.ritmo * 100)} da meta`,
      tom: tomDoRitmo(filial.ritmo),
      valor: dinheiro(dezembro.bruto),
      filial,
      dados: [
        ['Vendas', `${numero(vendidos)} de ${numero(filial.meta)}`],
        ['Lucro', dinheiro(dezembro.lucro)],
        ['Margem', porcento((dezembro.lucro / dezembro.liquido) * 100, 1)],
        ['Estoque', plural(filial.estoque, 'carro', 'carros')],
        ['Parados', numero(filial.faixasDeEstoque[3])],
        ['Satisfação', `${filial.satisfacao} de 100`],
      ],
      nota: `Faturou ${variacao(dezembro.bruto, novembro.bruto / 2)} sobre novembro e deve fechar com ${numero(vendidos * 2)} carros.`,
      tituloDoHistorico: 'Vendedores',
      historico: vendedoresDaFilial(filial.id).map((vendedor) => ({
        texto: vendedor.nome,
        quando: plural(vendas.filter((venda) => venda.vendedorId === vendedor.id).length, 'carro', 'carros'),
      })),
    }
  },
}
