import type { ButtonHTMLAttributes, Ref } from 'react'
import { classes } from '@/lib/classes'
import estilos from './Botao.module.css'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  principal?: boolean
  tamanho?: 'normal' | 'menor' | 'icone'
  ref?: Ref<HTMLButtonElement>
}

export function Botao({ principal, tamanho = 'normal', className, ...resto }: Props) {
  return (
    <button
      type="button"
      {...resto}
      className={classes(estilos.botao, estilos[tamanho], principal && estilos.principal, className)}
    />
  )
}
