import type { CSSProperties } from 'react'
import { iniciais } from '@/lib/formato'
import estilos from './Avatar.module.css'

interface Props {
  nome: string
  tamanho?: number
  /** Posição na lista, usada para variar a cor. */
  indice?: number
  destaque?: boolean
}

export function Avatar({ nome, tamanho = 36, indice, destaque }: Props) {
  const cor = indice === undefined ? undefined : `var(--avatar-${(indice % 4) + 1})`
  return (
    <span
      className={estilos.avatar}
      data-destaque={destaque || undefined}
      style={{ '--tamanho': `${tamanho}px`, '--cor': cor } as CSSProperties}
      aria-hidden="true"
    >
      {iniciais(nome)}
    </span>
  )
}
