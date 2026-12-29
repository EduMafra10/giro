import type { ReactNode } from 'react'
import type { Tom } from '@/dados/tipos'
import { classes } from '@/lib/classes'
import estilos from './Etiqueta.module.css'

interface Props {
  tom?: Tom
  semPonto?: boolean
  className?: string
  children: ReactNode
}

export function Etiqueta({ tom = 'neutro', semPonto, className, children }: Props) {
  return (
    <span className={classes(estilos.etiqueta, semPonto && estilos.semPonto, className)} data-tom={tom}>
      {children}
    </span>
  )
}
