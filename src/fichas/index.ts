import type { TipoDeFicha } from '@/calculos/situacoes'
import { fichasDaGestao } from './gestao'
import { fichasDaOficina } from './oficina'
import type { Contexto, Ficha, Fichas } from './tipos'
import { fichasDeVendas } from './vendas'

const FICHAS: Fichas = { ...fichasDeVendas, ...fichasDaOficina, ...fichasDaGestao }

export const montarFicha = (tipo: TipoDeFicha, id: string, contexto: Contexto): Ficha | null =>
  Object.hasOwn(FICHAS, tipo) ? FICHAS[tipo](id, contexto) : null
