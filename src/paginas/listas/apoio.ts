import type { Destino } from '@/calculos/destinos'
import { tomDaSituacao } from '@/calculos/situacoes'
import { ESTADOS, MODELOS } from '@/dados/catalogo'
import { filialPorId } from '@/dados/filiais'
import type { Filial, Tom, Venda } from '@/dados/tipos'
import { vendedorPorId } from '@/dados/vendas'
import { numero, quandoVendeu, reais, semAcento } from '@/lib/formato'
import { nomeDoCarro } from '@/fichas/apoio'
import type { Lista } from './tipos'

interface Coluna<T> {
  titulo: string
  texto: (item: T) => string
  /** Valor usado para ordenar. Sem ele, ordena pelo texto. */
  ordem?: (item: T) => string | number
}

interface DefinicaoDaLista<T> {
  nome: string
  itens: T[]
  chave: (item: T) => string | number
  colunas: Coluna<T>[]
  situacao: Coluna<T> & { tom?: (item: T) => Tom }
  destino: (item: T) => Destino
  busca?: (item: T) => string
  filtraSituacao?: boolean
}

export function montarLista<T>(definicao: DefinicaoDaLista<T>): Lista {
  const { nome, itens, chave, colunas, situacao, destino, busca, filtraSituacao = true } = definicao
  const todas: Coluna<T>[] = [...colunas, situacao]
  return {
    nome,
    filtraSituacao,
    colunas: todas.map((coluna) => coluna.titulo),
    linhas: itens.map((item) => {
      const celulas = colunas.map((coluna) => coluna.texto(item))
      const textoDaSituacao = situacao.texto(item)
      return {
        chave: String(chave(item)),
        celulas,
        ordens: todas.map((coluna) => (coluna.ordem ?? coluna.texto)(item)),
        situacao: textoDaSituacao,
        tom: situacao.tom?.(item) ?? tomDaSituacao(textoDaSituacao),
        textoDeBusca: semAcento([...celulas, busca?.(item)].join(' ')),
        destino: destino(item),
      }
    }),
  }
}

export const nomeDaFilial = ({ filialId }: { filialId: string }) => filialPorId(filialId).nome

export const listaDeVendas = (vendas: Venda[]) =>
  montarLista<Venda>({
    nome: 'Vendas',
    itens: vendas,
    chave: (venda) => venda.id,
    destino: (venda) => ({ ficha: 'venda', id: venda.id }),
    colunas: [
      { titulo: 'Cliente', texto: (venda) => venda.cliente },
      { titulo: 'Carro', texto: nomeDoCarro },
      { titulo: 'Valor', texto: (venda) => reais(venda.valor), ordem: (venda) => venda.valor },
      { titulo: 'Filial', texto: nomeDaFilial },
      { titulo: 'Vendedor', texto: (venda) => vendedorPorId(venda.vendedorId).nome },
      {
        titulo: 'Data',
        texto: (venda) => quandoVendeu(venda.dia, venda.minuto),
        ordem: (venda) => venda.dia * 1440 + venda.minuto,
      },
    ],
    situacao: { titulo: 'Pagamento', texto: (venda) => venda.pagamento },
  })

interface DefinicaoPorFilial {
  filiais: Filial[]
  /** A filial com maior valor aparece primeiro. */
  primeiro: (filial: Filial) => number
  colunas: Coluna<Filial>[]
  situacao: DefinicaoDaLista<Filial>['situacao']
  filtraSituacao?: boolean
}

export const listaPorFilial = ({
  filiais,
  primeiro,
  colunas,
  situacao,
  filtraSituacao = false,
}: DefinicaoPorFilial) =>
  montarLista<Filial>({
    nome: 'Por filial',
    itens: [...filiais].sort((a, b) => primeiro(b) - primeiro(a)),
    chave: (filial) => filial.id,
    destino: (filial) => ({ ficha: 'filial', id: filial.id }),
    busca: (filial) => `${ESTADOS[filial.uf].nome} ${filial.gerente}`,
    colunas: [{ titulo: 'Filial', texto: (filial) => filial.nome }, ...colunas],
    situacao,
    filtraSituacao,
  })

/** Conta quantos itens há de cada tipo, do mais comum ao menos comum. */
export function contar<T>(itens: T[], tipo: (item: T) => string, quantos = 6): [string, number][] {
  const contagem = new Map<string, number>()
  for (const item of itens) contagem.set(tipo(item), (contagem.get(tipo(item)) ?? 0) + 1)
  return [...contagem].sort((a, b) => b[1] - a[1]).slice(0, quantos)
}

export const nomeDoModelo = ({ modelo }: { modelo: number }) => MODELOS[modelo].nome
export const inteiros = (valor: number) => numero(valor)
export const tomDaVariacao = (atual: number, anterior: number): Tom => (atual >= anterior ? 'bom' : 'critico')
