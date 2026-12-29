import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { classes } from '@/lib/classes'
import estilos from './Flutuante.module.css'

/** Fecha com Esc, com clique fora ou quando o foco sai do elemento. */
export function useFecharAoSair(ref: RefObject<HTMLElement | null>, aberto: boolean, fechar: () => void) {
  useEffect(() => {
    if (!aberto) return
    const fora = (evento: Event) => {
      if (evento.target instanceof Node && !ref.current?.contains(evento.target)) fechar()
    }
    const tecla = (evento: KeyboardEvent) => {
      if (evento.key !== 'Escape') return
      evento.preventDefault()
      evento.stopPropagation()
      fechar()
      ref.current?.querySelector<HTMLElement>('button, input')?.focus()
    }
    document.addEventListener('pointerdown', fora)
    document.addEventListener('focusin', fora)
    document.addEventListener('keydown', tecla, true)
    return () => {
      document.removeEventListener('pointerdown', fora)
      document.removeEventListener('focusin', fora)
      document.removeEventListener('keydown', tecla, true)
    }
  }, [ref, aberto, fechar])
}

interface Props {
  rotulo: string
  botao: (props: { onClick: () => void; 'aria-expanded': boolean }) => ReactNode
  children: (fechar: () => void) => ReactNode
  className?: string
  classeDoPainel?: string
}

/** Botão que abre um painel sobre a tela. */
export function Flutuante({ rotulo, botao, children, className, classeDoPainel }: Props) {
  const [aberto, setAberto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const fechar = useCallback(() => setAberto(false), [])
  useFecharAoSair(ref, aberto, fechar)

  return (
    <div ref={ref} className={classes(estilos.lugar, className)}>
      {botao({ onClick: () => setAberto(!aberto), 'aria-expanded': aberto })}
      {aberto && (
        <section className={classes(estilos.painel, classeDoPainel)} aria-label={rotulo}>
          {children(fechar)}
        </section>
      )}
    </div>
  )
}
