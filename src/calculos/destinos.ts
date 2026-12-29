import type { Filial } from '@/dados/tipos'
import type { TipoDeFicha } from './situacoes'

/** Para onde um clique leva: uma ficha, uma filial no mapa ou uma página. */
export type Destino = { ficha: TipoDeFicha; id: number | string } | { filial: Filial } | { pagina: string }
