import type { Momento } from '@/componentes/base/LinhaDoTempo'
import { MODELOS } from '@/dados/catalogo'
import { USUARIO } from '@/dados/usuario'
import { haDias, HOJE_AGORA } from '@/lib/formato'

export const nomeDoCarro = ({ modelo, ano }: { modelo: number; ano: number }) =>
  `${MODELOS[modelo].nome} ${ano}`

export const quandoFez = (diasAtras: number, texto: string): Momento => ({ texto, quando: haDias(diasAtras) })

/** Primeira linha do histórico quando a mudança foi feita pelo usuário. */
export const feitoAgora = (mudou: unknown, texto: string): Momento[] =>
  mudou === undefined ? [] : [{ texto: `${texto} por ${USUARIO.nome}`, quando: HOJE_AGORA }]
