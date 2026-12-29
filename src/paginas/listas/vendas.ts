import { equipeNoMes } from '@/calculos/equipe'
import { ETAPAS_DO_FUNIL, PROPOSTAS_POR_VENDA } from '@/calculos/funil'
import { seriePorMes } from '@/calculos/resultados'
import {
  FAIXAS_DE_DIAS,
  faixaDeDias,
  precoDoCarro,
  situacaoDaProposta,
  tomDoRitmo,
} from '@/calculos/situacoes'
import { DIAS_PASSADOS, HOJE } from '@/dados/catalogo'
import { vendasDaFilial } from '@/dados/filiais'
import { LIMITE_DE_DESCONTO, PROPOSTAS } from '@/dados/propostas'
import type { Carro, Filial, Proposta, Venda } from '@/dados/tipos'
import { vendedorPorId } from '@/dados/vendas'
import { nomeDoCarro } from '@/fichas/apoio'
import { dinheiro, numero, plural, porcento, reais, somar, variacao } from '@/lib/formato'
import {
  contar,
  inteiros,
  listaDeVendas,
  listaPorFilial,
  montarLista,
  nomeDaFilial,
  nomeDoModelo,
  tomDaVariacao,
} from './apoio'
import type { MontarPagina } from './tipos'

const precoMedio = (vendas: Venda[]) => reais(somar(vendas, (v) => v.valor) / Math.max(1, vendas.length))

const ritmoDaFilial = {
  titulo: 'Ritmo',
  texto: (filial: Filial) => porcento(filial.ritmo * 100),
  ordem: (filial: Filial) => filial.ritmo,
  tom: (filial: Filial) => tomDoRitmo(filial.ritmo),
}
const marcaDaFilial = { titulo: 'Marca', texto: (filial: Filial) => filial.marca }

export const veiculosNovos: MontarPagina = ({ rede }) => {
  const { resumo, novembro, filiais } = rede
  const vendas = rede.vendas.filter((venda) => venda.novo)
  const metaDeNovos = (filial: Filial) => (filial.meta * filial.novos) / vendasDaFilial(filial)

  return {
    titulo: 'Veículos novos',
    indicadores: [
      {
        nome: 'Novos vendidos',
        valor: numero(resumo.novos),
        nota: `${variacao(resumo.novos, novembro.novos / 2)} sobre novembro`,
        tom: tomDaVariacao(resumo.novos, novembro.novos / 2),
      },
      {
        nome: 'Parte do total',
        valor: porcento((resumo.novos / resumo.vendas) * 100),
        nota: `${numero(resumo.vendas)} vendas no mês`,
      },
      { nome: 'Preço médio', valor: precoMedio(vendas), nota: 'por carro novo' },
      {
        nome: 'Vendidos hoje',
        valor: numero(vendas.filter((venda) => venda.dia === HOJE).length),
        nota: 'até as 14h20',
      },
    ],
    grafico: {
      titulo: 'Novos por mês',
      pontos: seriePorMes(filiais, (mes) => mes.novos),
      formatar: inteiros,
    },
    barras: [
      { titulo: 'Por modelo', barras: contar(vendas, nomeDoModelo), formatar: inteiros },
      {
        titulo: 'Forma de pagamento',
        barras: contar(vendas, (venda) => venda.pagamento),
        formatar: inteiros,
      },
    ],
    listas: [
      listaDeVendas(vendas),
      listaPorFilial({
        filiais,
        primeiro: (filial) => filial.novos,
        colunas: [
          marcaDaFilial,
          { titulo: 'Vendidos', texto: (f) => numero(f.novos), ordem: (f) => f.novos },
          { titulo: 'Projeção', texto: (f) => numero(f.novos * 2), ordem: (f) => f.novos },
          { titulo: 'Meta', texto: (f) => numero(Math.round(metaDeNovos(f))), ordem: metaDeNovos },
        ],
        situacao: ritmoDaFilial,
      }),
    ],
  }
}

export const seminovos: MontarPagina = ({ rede }) => {
  const { resumo, novembro, filiais } = rede
  const vendas = rede.vendas.filter((venda) => !venda.novo)
  const parteDasVendas = (filial: Filial) => filial.seminovos / vendasDaFilial(filial)
  const porAno = contar(vendas, (venda) => String(venda.ano), 7).sort((a, b) => Number(b[0]) - Number(a[0]))

  return {
    titulo: 'Seminovos',
    indicadores: [
      {
        nome: 'Seminovos vendidos',
        valor: numero(resumo.seminovos),
        nota: `${variacao(resumo.seminovos, novembro.seminovos / 2)} sobre novembro`,
        tom: tomDaVariacao(resumo.seminovos, novembro.seminovos / 2),
      },
      {
        nome: 'Para cada novo',
        valor: numero(resumo.seminovos / Math.max(1, resumo.novos), 2),
        nota: 'seminovo vendido',
      },
      { nome: 'Preço médio', valor: precoMedio(vendas), nota: 'por seminovo' },
      {
        nome: 'Vieram de troca',
        valor: numero(vendas.filter((venda) => venda.pagamento === 'Troca com troco').length),
        nota: 'com carro na negociação',
      },
    ],
    grafico: {
      titulo: 'Seminovos por mês',
      pontos: seriePorMes(filiais, (mes) => mes.seminovos),
      formatar: inteiros,
    },
    barras: [
      { titulo: 'Por ano do carro', barras: porAno, formatar: inteiros },
      { titulo: 'Por modelo', barras: contar(vendas, nomeDoModelo), formatar: inteiros },
    ],
    listas: [
      listaDeVendas(vendas),
      listaPorFilial({
        filiais,
        primeiro: (filial) => filial.seminovos,
        colunas: [
          marcaDaFilial,
          { titulo: 'Vendidos', texto: (f) => numero(f.seminovos), ordem: (f) => f.seminovos },
          {
            titulo: 'Parte das vendas',
            texto: (f) => porcento(parteDasVendas(f) * 100),
            ordem: parteDasVendas,
          },
          { titulo: 'Dias no pátio', texto: (f) => numero(f.diasNoPatio), ordem: (f) => f.diasNoPatio },
        ],
        situacao: ritmoDaFilial,
      }),
    ],
  }
}

const IDEAL_DE_DIAS = 45

export const estoque: MontarPagina = ({ rede, registros }) => {
  const { resumo, filiais, diasNoPatio } = rede
  const carros = rede.estoque
  const parados = carros.filter((carro) => carro.dias > 90)
  const preco = (carro: Carro) => precoDoCarro(carro, registros.precos)
  const lento = diasNoPatio > IDEAL_DE_DIAS
  const diasDeVenda = (filial: Filial) => filial.estoque / (vendasDaFilial(filial) / DIAS_PASSADOS)

  return {
    titulo: 'Estoque',
    indicadores: [
      {
        nome: 'Carros em estoque',
        valor: numero(carros.length),
        nota: `${numero(carros.length / (resumo.vendas / DIAS_PASSADOS))} dias úteis de venda`,
      },
      {
        nome: 'Valor em estoque',
        valor: dinheiro(somar(carros, preco) / 1000),
        nota: 'pelo preço de tabela',
      },
      {
        nome: 'Média no pátio',
        valor: `${numero(diasNoPatio)} dias`,
        nota: `${lento ? 'acima' : 'dentro'} do ideal de ${IDEAL_DE_DIAS}`,
        tom: lento ? 'critico' : 'bom',
      },
      {
        nome: 'Parados + 90 dias',
        valor: numero(parados.length),
        nota: `${dinheiro(somar(parados, preco) / 1000)} parados`,
        tom: 'critico',
      },
    ],
    grafico: {
      titulo: 'Parados há mais de 90 dias',
      pontos: seriePorMes(filiais, (mes) => mes.parados, false),
      formatar: inteiros,
    },
    barras: [
      {
        titulo: 'Tempo no pátio',
        barras: FAIXAS_DE_DIAS.map((faixa) => [
          faixa,
          carros.filter((carro) => faixaDeDias(carro.dias) === faixa).length,
        ]),
        formatar: inteiros,
      },
      { titulo: 'Por modelo', barras: contar(carros, nomeDoModelo, 5), formatar: inteiros },
    ],
    listas: [
      montarLista<Carro>({
        nome: 'Carros',
        itens: carros,
        chave: (carro) => carro.id,
        destino: (carro) => ({ ficha: 'carro', id: carro.id }),
        colunas: [
          { titulo: 'Carro', texto: nomeDoCarro },
          { titulo: 'Código', texto: (carro) => carro.codigo },
          { titulo: 'Preço', texto: (carro) => reais(preco(carro)), ordem: preco },
          { titulo: 'Filial', texto: nomeDaFilial },
          { titulo: 'Cor', texto: (carro) => carro.cor },
          {
            titulo: 'Rodados',
            texto: (carro) => (carro.novo ? 'zero km' : `${numero(carro.km)}\u00a0km`),
            ordem: (carro) => carro.km,
          },
          { titulo: 'Dias', texto: (carro) => numero(carro.dias), ordem: (carro) => carro.dias },
        ],
        situacao: {
          titulo: 'Tempo no pátio',
          texto: (carro) => faixaDeDias(carro.dias),
          ordem: (carro) => carro.dias,
        },
      }),
      listaPorFilial({
        filiais,
        primeiro: (filial) => filial.faixasDeEstoque[3],
        filtraSituacao: true,
        colunas: [
          { titulo: 'Carros', texto: (f) => numero(f.estoque), ordem: (f) => f.estoque },
          { titulo: 'Média de dias', texto: (f) => numero(f.diasNoPatio), ordem: (f) => f.diasNoPatio },
          { titulo: 'Vende em', texto: (f) => `${numero(diasDeVenda(f))} dias úteis`, ordem: diasDeVenda },
          {
            titulo: 'Parados',
            texto: (f) => numero(f.faixasDeEstoque[3]),
            ordem: (f) => f.faixasDeEstoque[3],
          },
        ],
        situacao: {
          titulo: 'Situação',
          texto: ({ diasNoPatio: dias }) =>
            dias > IDEAL_DE_DIAS ? 'Estoque lento' : dias > 34 ? 'Normal' : 'Gira rápido',
          ordem: (filial) => filial.diasNoPatio,
          tom: ({ diasNoPatio: dias }) => (dias > IDEAL_DE_DIAS ? 'critico' : dias > 34 ? 'neutro' : 'bom'),
        },
      }),
    ],
  }
}

export const propostas: MontarPagina = ({ rede, registros, daqui }) => {
  const { resumo, filiais } = rede
  const todas = daqui(PROPOSTAS)
  const situacao = (proposta: Proposta) => situacaoDaProposta(proposta, registros.situacoes)
  const abertas = todas.filter((proposta) => situacao(proposta) !== 'Recusada')
  const paraAprovar = todas.filter((proposta) => situacao(proposta) === 'Para aprovar').length

  return {
    titulo: 'Propostas',
    indicadores: [
      {
        nome: 'Em aberto',
        valor: numero(abertas.length),
        nota: `${paraAprovar} ${paraAprovar === 1 ? 'espera' : 'esperam'} aprovação`,
        tom: 'atencao',
      },
      {
        nome: 'Valor em aberto',
        valor: dinheiro(somar(abertas, (proposta) => proposta.valor)),
        nota: 'se todas fecharem',
      },
      {
        nome: 'Desconto médio',
        valor: porcento(somar(abertas, (p) => p.desconto) / Math.max(1, abertas.length), 1),
        nota: `limite da rede: ${LIMITE_DE_DESCONTO}%`,
        tom: 'bom',
      },
      {
        nome: 'Viram venda',
        valor: porcento(100 / PROPOSTAS_POR_VENDA),
        nota: '+2 p.p. sobre novembro',
        tom: 'bom',
      },
    ],
    grafico: {
      titulo: 'Propostas por mês',
      pontos: seriePorMes(filiais, (mes) => mes.vendas * PROPOSTAS_POR_VENDA),
      formatar: inteiros,
    },
    barras: [
      {
        titulo: 'Do contato à venda',
        barras: ETAPAS_DO_FUNIL.map(({ nome, porVenda }) => [nome, resumo.vendas * porVenda]),
        formatar: inteiros,
      },
      {
        titulo: 'Por onde o cliente chegou',
        barras: contar(todas, (proposta) => proposta.origem),
        formatar: inteiros,
      },
    ],
    listas: [
      montarLista<Proposta>({
        nome: 'Propostas',
        itens: todas,
        chave: (proposta) => proposta.id,
        destino: (proposta) => ({ ficha: 'proposta', id: proposta.id }),
        colunas: [
          { titulo: 'Cliente', texto: (proposta) => proposta.cliente },
          { titulo: 'Carro', texto: (p) => `${nomeDoModelo(p)}, ${p.novo ? 'novo' : 'seminovo'}` },
          { titulo: 'Valor', texto: (p) => dinheiro(p.valor), ordem: (p) => p.valor },
          { titulo: 'Filial', texto: nomeDaFilial },
          { titulo: 'Vendedor', texto: (proposta) => vendedorPorId(proposta.vendedorId).nome },
          { titulo: 'Desconto', texto: (p) => porcento(p.desconto, 1), ordem: (p) => p.desconto },
        ],
        situacao: { titulo: 'Situação', texto: situacao },
      }),
    ],
  }
}

export const vendedores: MontarPagina = ({ rede }) => {
  const { resumo, filiais } = rede
  const equipe = equipeNoMes(rede.vendas, filiais)
  const [melhor] = equipe
  const noRitmo = equipe.filter((vendedor) => vendedor.ritmo >= 1).length
  const abaixo = [...equipe].sort((a, b) => a.ritmo - b.ritmo).slice(0, 6)

  return {
    titulo: 'Vendedores',
    indicadores: [
      {
        nome: 'Vendedores',
        valor: numero(equipe.length),
        nota: `em ${plural(filiais.length, 'filial', 'filiais')}`,
      },
      {
        nome: 'Média por vendedor',
        valor: numero(resumo.vendas / equipe.length, 1),
        nota: 'carros no mês',
      },
      { nome: 'No ritmo da meta', valor: numero(noRitmo), nota: `de ${equipe.length}`, tom: 'bom' },
      {
        nome: 'Destaque',
        valor: melhor.nome,
        nota: `${melhor.vendidos} carros em ${nomeDaFilial(melhor)}`,
        tom: 'bom',
      },
    ],
    grafico: {
      titulo: 'Vendas por vendedor',
      pontos: seriePorMes(filiais, (mes) => mes.vendas / equipe.length),
      formatar: (valor) => numero(valor, 1),
    },
    barras: [
      {
        titulo: 'Quem mais vendeu',
        barras: equipe.slice(0, 6).map(({ nome, vendidos }) => [nome, vendidos]),
        formatar: inteiros,
      },
      {
        titulo: 'Quem está abaixo da meta',
        barras: abaixo.map(({ nome, ritmo }) => [nome, ritmo * 100]),
        formatar: porcento,
      },
    ],
    listas: [
      montarLista({
        nome: 'Vendedores',
        itens: equipe,
        chave: (vendedor) => vendedor.id,
        destino: (vendedor) => ({ ficha: 'vendedor', id: vendedor.id }),
        filtraSituacao: false,
        colunas: [
          { titulo: 'Vendedor', texto: (v) => v.nome },
          { titulo: 'Filial', texto: nomeDaFilial },
          { titulo: 'Vendidos', texto: (v) => numero(v.vendidos), ordem: (v) => v.vendidos },
          { titulo: 'Faturou', texto: (v) => dinheiro(v.faturou / 1000), ordem: (v) => v.faturou },
          { titulo: 'Comissão', texto: (v) => reais(v.comissao), ordem: (v) => v.comissao },
          { titulo: 'Meta', texto: (v) => numero(v.meta), ordem: (v) => v.meta },
          { titulo: 'Projeção', texto: (v) => numero(v.vendidos * 2), ordem: (v) => v.vendidos },
        ],
        situacao: {
          titulo: 'Ritmo',
          texto: (v) => porcento(v.ritmo * 100),
          ordem: (v) => v.ritmo,
          tom: (v) => tomDoRitmo(v.ritmo),
        },
      }),
    ],
  }
}
