import { resumir, seriePorMes, type Resumo } from '@/calculos/resultados'
import { situacaoDaConta, situacaoDoCliente } from '@/calculos/situacoes'
import { DESPESAS_POR_TIPO, DEZEMBRO, ESTADOS, REGIOES } from '@/dados/catalogo'
import { CLIENTES } from '@/dados/clientes'
import { CONTAS } from '@/dados/contas'
import { vendasDaFilial } from '@/dados/filiais'
import type { Cliente, Conta, Filial, Regiao, Tom } from '@/dados/tipos'
import { dataDeDezembro, dinheiro, haDias, numero, porcento, reais, somar, variacao } from '@/lib/formato'
import { inteiros, listaPorFilial, montarLista, nomeDaFilial, tomDaVariacao } from './apoio'
import type { Linha, Lista, MontarPagina } from './tipos'

const META_DE_SATISFACAO = 75

/** Quem sai satisfeito volta mais para a revisão. */
const voltamParaRevisar = (satisfacao: number) => 38 + satisfacao * 0.3
const avaliacoes = (filial: Filial) => Math.round(vendasDaFilial(filial) * 1.9)

export const clientes: MontarPagina = ({ rede, registros, daqui }) => {
  const { resumo, novembro, filiais, satisfacao } = rede
  const recentes = daqui(CLIENTES)
  const acima = satisfacao >= META_DE_SATISFACAO

  return {
    titulo: 'Clientes',
    indicadores: [
      {
        nome: 'Clientes ativos',
        valor: numero(resumo.clientes),
        nota: `${variacao(resumo.clientes, novembro.clientes)} sobre novembro`,
        tom: tomDaVariacao(resumo.clientes, novembro.clientes),
      },
      {
        nome: 'Novos no mês',
        valor: numero(Math.max(0, resumo.clientes - novembro.clientes)),
        nota: 'primeira compra ou serviço',
      },
      {
        nome: 'Satisfação',
        valor: `${numero(satisfacao)} de 100`,
        nota: `${acima ? 'acima' : 'abaixo'} da meta de ${META_DE_SATISFACAO}`,
        tom: acima ? 'bom' : 'critico',
      },
      {
        nome: 'Voltam para revisar',
        valor: porcento(voltamParaRevisar(satisfacao)),
        nota: 'em até 12 meses',
      },
    ],
    grafico: {
      titulo: 'Clientes ativos',
      pontos: seriePorMes(filiais, (mes) => mes.clientes, false),
      formatar: inteiros,
    },
    barras: [
      {
        titulo: 'Por região',
        barras: (Object.entries(REGIOES) as [Regiao, string][])
          .map(([sigla, nome]): [string, number] => [
            nome,
            somar(filiais, (f) => (f.regiao === sigla ? f.meses[DEZEMBRO].clientes : 0)),
          ])
          .filter(([, total]) => total > 0),
        formatar: inteiros,
      },
      {
        titulo: 'Notas da última visita',
        barras: [10, 9, 8, 7, 6].map((nota) => [
          `Nota ${nota}`,
          recentes.filter((cliente) => cliente.nota === nota).length,
        ]),
        formatar: inteiros,
      },
    ],
    listas: [
      montarLista<Cliente>({
        nome: 'Clientes recentes',
        itens: recentes,
        chave: (cliente) => cliente.id,
        destino: (cliente) => ({ ficha: 'cliente', id: cliente.id }),
        colunas: [
          { titulo: 'Cliente', texto: (c) => c.nome },
          { titulo: 'Carro', texto: (c) => c.carro },
          { titulo: 'Já gastou', texto: (c) => reais(c.gastoTotal), ordem: (c) => c.gastoTotal },
          { titulo: 'Filial', texto: nomeDaFilial },
          { titulo: 'Cliente desde', texto: (c) => String(c.desde), ordem: (c) => c.desde },
          {
            titulo: 'Última visita',
            texto: (c) => haDias(c.diasSemVisita),
            ordem: (c) => -c.diasSemVisita,
          },
        ],
        situacao: {
          titulo: 'Situação',
          texto: (cliente) => situacaoDoCliente(cliente, registros.situacoes),
          ordem: (cliente) => cliente.diasSemVisita,
        },
      }),
      listaPorFilial({
        filiais,
        primeiro: (filial) => filial.meses[DEZEMBRO].clientes,
        colunas: [
          { titulo: 'Estado', texto: (f) => ESTADOS[f.uf].nome },
          {
            titulo: 'Clientes',
            texto: (f) => numero(f.meses[DEZEMBRO].clientes),
            ordem: (f) => f.meses[DEZEMBRO].clientes,
          },
          {
            titulo: 'Voltam para revisar',
            texto: (f) => porcento(voltamParaRevisar(f.satisfacao)),
            ordem: (f) => f.satisfacao,
          },
          { titulo: 'Avaliações', texto: (f) => numero(avaliacoes(f)), ordem: avaliacoes },
        ],
        situacao: {
          titulo: 'Satisfação',
          texto: (f) => `${f.satisfacao} de 100`,
          ordem: (f) => f.satisfacao,
          tom: (f) => (f.satisfacao >= 78 ? 'bom' : f.satisfacao >= 70 ? 'neutro' : 'critico'),
        },
      }),
    ],
  }
}

type ContaDoDemonstrativo = [
  nome: string,
  campo: keyof Resumo,
  papel: 'entra' | 'sai' | 'total',
  parte?: number,
]

const DEMONSTRATIVO: ContaDoDemonstrativo[] = [
  ['Veículos', 'veiculos', 'entra'],
  ['Peças', 'pecas', 'entra'],
  ['Serviços', 'servicos', 'entra'],
  ['Faturamento bruto', 'bruto', 'total'],
  ['Impostos sobre vendas', 'impostos', 'sai'],
  ['Faturamento líquido', 'liquido', 'total'],
  ['Custo dos carros e peças', 'custo', 'sai'],
  ['Lucro bruto', 'lucroBruto', 'total'],
  ...DESPESAS_POR_TIPO.map(([nome, parte]): ContaDoDemonstrativo => [nome, 'despesas', 'sai', parte]),
  ['Lucro do mês', 'lucro', 'total'],
]

/** Gastar mais que em novembro não é ruim por si só: acompanha as vendas. */
function tomDaMudanca(mudou: number, papel: ContaDoDemonstrativo[2]): Tom {
  if (Math.abs(mudou) < 0.5) return 'neutro'
  if (papel === 'sai') return mudou < 0 ? 'bom' : 'neutro'
  return mudou > 0 ? 'bom' : 'critico'
}

function demonstrativo(dezembro: Resumo, novembro: Resumo, anoPassado: Resumo): Lista {
  return {
    nome: 'Demonstrativo',
    fixa: true,
    filtraSituacao: false,
    colunas: [
      'Conta',
      'Dezembro, projeção',
      'Novembro',
      'Dezembro de 2025',
      'Parte do bruto',
      'Contra novembro',
    ],
    linhas: DEMONSTRATIVO.map(([nome, campo, papel, parte = 1]): Linha => {
      const sinal = papel === 'sai' ? -1 : 1
      const projecao = dezembro[campo] * 2 * parte
      const antes = novembro[campo] * parte
      return {
        chave: nome,
        celulas: [
          nome,
          dinheiro(projecao * sinal),
          dinheiro(antes * sinal),
          dinheiro(anoPassado[campo] * parte * sinal),
          porcento((projecao / (dezembro.bruto * 2)) * 100, 1),
        ],
        ordens: [],
        situacao: variacao(projecao, antes),
        tom: tomDaMudanca((projecao / antes - 1) * 100, papel),
        textoDeBusca: '',
        destaque: papel === 'total',
      }
    }),
  }
}

const margem = (filial: Filial) => {
  const { lucro, liquido } = filial.meses[DEZEMBRO]
  return (lucro / liquido) * 100
}

export const financeiro: MontarPagina = ({ rede, registros, daqui }) => {
  const { resumo, novembro, filiais } = rede
  const contas = daqui(CONTAS)
  const situacao = (conta: Conta) => situacaoDaConta(conta, registros.situacoes)
  const aPagar = contas.filter((conta) => situacao(conta) !== 'Paga')
  const vencemHoje = contas.filter((conta) => situacao(conta) === 'Vence hoje').length
  const valorDoMes = (campo: 'lucro' | 'bruto' | 'lucroBruto' | 'despesas', titulo: string) => ({
    titulo,
    texto: (filial: Filial) => dinheiro(filial.meses[DEZEMBRO][campo]),
    ordem: (filial: Filial) => filial.meses[DEZEMBRO][campo],
  })

  return {
    titulo: 'Financeiro',
    indicadores: [
      {
        nome: 'Faturamento bruto',
        valor: dinheiro(resumo.bruto),
        nota: `${variacao(resumo.bruto, novembro.bruto / 2)} sobre novembro`,
        tom: tomDaVariacao(resumo.bruto, novembro.bruto / 2),
      },
      {
        nome: 'Lucro',
        valor: dinheiro(resumo.lucro),
        nota: `${variacao(resumo.lucro, novembro.lucro / 2)} sobre novembro`,
        tom: tomDaVariacao(resumo.lucro, novembro.lucro / 2),
      },
      {
        nome: 'Margem líquida',
        valor: porcento(resumo.margemLiquida, 1),
        nota: `${porcento(resumo.margemBruta, 1)} de margem bruta`,
      },
      {
        nome: 'Contas a pagar',
        valor: dinheiro(somar(aPagar, (conta) => conta.valor) / 1000),
        nota: `${numero(vencemHoje)} ${vencemHoje === 1 ? 'vence' : 'vencem'} hoje`,
        tom: 'atencao',
      },
    ],
    grafico: {
      titulo: 'Lucro por mês',
      pontos: seriePorMes(filiais, (mes) => mes.lucro),
      formatar: dinheiro,
    },
    barras: [
      {
        titulo: 'Do faturamento ao lucro',
        barras: [
          ['Bruto', resumo.bruto],
          ['Impostos', -resumo.impostos],
          ['Custos', -resumo.custo],
          ['Despesas', -resumo.despesas],
          ['Lucro', resumo.lucro],
        ],
        formatar: dinheiro,
      },
      {
        titulo: 'Despesas por tipo',
        barras: DESPESAS_POR_TIPO.map(([nome, parte]) => [nome, resumo.despesas * parte]),
        formatar: dinheiro,
      },
    ],
    listas: [
      listaPorFilial({
        filiais,
        primeiro: (filial) => filial.meses[DEZEMBRO].lucro,
        colunas: [
          { titulo: 'Gerente', texto: (filial) => filial.gerente },
          valorDoMes('lucro', 'Lucro'),
          valorDoMes('bruto', 'Faturamento'),
          valorDoMes('lucroBruto', 'Lucro bruto'),
          valorDoMes('despesas', 'Despesas'),
        ],
        situacao: {
          titulo: 'Margem',
          texto: (filial) => porcento(margem(filial), 1),
          ordem: margem,
          tom: (filial) => (margem(filial) >= 3.5 ? 'bom' : margem(filial) >= 1 ? 'neutro' : 'critico'),
        },
      }),
      demonstrativo(resumo, novembro, resumir(filiais, DEZEMBRO, 'mesesAnoPassado')),
      montarLista<Conta>({
        nome: 'Contas a pagar',
        itens: contas,
        chave: (conta) => conta.id,
        destino: (conta) => ({ ficha: 'conta', id: conta.id }),
        colunas: [
          { titulo: 'Conta', texto: (conta) => conta.nome },
          { titulo: 'Filial', texto: nomeDaFilial },
          { titulo: 'Valor', texto: (conta) => reais(conta.valor), ordem: (conta) => conta.valor },
          { titulo: 'Tipo', texto: (conta) => conta.tipo },
          {
            titulo: 'Vencimento',
            texto: (conta) => dataDeDezembro(conta.dia),
            ordem: (conta) => conta.dia,
          },
        ],
        situacao: { titulo: 'Situação', texto: situacao },
      }),
    ],
  }
}
