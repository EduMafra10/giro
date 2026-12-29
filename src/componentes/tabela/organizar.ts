import type { Linha } from '@/paginas/listas/tipos'
import { limitar, semAcento } from '@/lib/formato'

export const POR_PAGINA = 12

export interface Ordenacao {
  coluna: number
  decrescente: boolean
}

interface Pedido {
  busca: string
  situacao: string | null
  ordenacao: Ordenacao | null
  pagina: number
}

const comparar = (a: string | number, b: string | number) =>
  typeof a === 'string' ? a.localeCompare(String(b), 'pt-BR') : a - Number(b)

/** Busca, filtra, ordena e separa a página pedida. */
export function organizar(linhas: Linha[], { busca, situacao, ordenacao, pagina }: Pedido) {
  const termo = semAcento(busca.trim())
  let encontradas = linhas.filter(
    (linha) => linha.textoDeBusca.includes(termo) && (!situacao || linha.situacao === situacao),
  )
  if (ordenacao) {
    const { coluna, decrescente } = ordenacao
    encontradas = [...encontradas].sort(
      (a, b) => comparar(a.ordens[coluna], b.ordens[coluna]) * (decrescente ? -1 : 1),
    )
  }
  const paginas = Math.max(1, Math.ceil(encontradas.length / POR_PAGINA))
  const atual = limitar(pagina, 0, paginas - 1)
  return {
    total: encontradas.length,
    paginas,
    atual,
    visiveis: encontradas.slice(atual * POR_PAGINA, (atual + 1) * POR_PAGINA),
  }
}

export function contarSituacoes(linhas: Linha[]): [string, number][] {
  const contagem = new Map<string, number>()
  for (const { situacao } of linhas) contagem.set(situacao, (contagem.get(situacao) ?? 0) + 1)
  return [...contagem].sort((a, b) => b[1] - a[1])
}
