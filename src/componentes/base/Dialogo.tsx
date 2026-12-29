import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { classes } from '@/lib/classes'
import { Aviso } from './Aviso'
import { Botao } from './Botao'
import { Icone } from './Icone'
import estilos from './Dialogo.module.css'

interface Props {
  titulo: string
  legenda?: string
  antes?: ReactNode
  lateral?: boolean
  aoFechar: () => void
  children: ReactNode
}

/** Janela sobre a tela. O <dialog> do navegador prende e devolve o foco. */
export function Dialogo({ titulo, legenda, antes, lateral, aoFechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialogo = ref.current
    dialogo?.showModal()
    return () => dialogo?.close()
  }, [])

  const clicarFora = (evento: MouseEvent) => {
    if (evento.target === ref.current) aoFechar()
  }

  return (
    <dialog
      ref={ref}
      className={classes(estilos.dialogo, lateral ? estilos.lateral : estilos.central)}
      aria-label={titulo}
      onCancel={(evento) => {
        evento.preventDefault()
        aoFechar()
      }}
      onPointerDown={clicarFora}
    >
      <div className={estilos.conteudo}>
        <header className={estilos.cabecalho}>
          {antes}
          <div>
            <h2>{titulo}</h2>
            {legenda && <p>{legenda}</p>}
          </div>
          <Botao tamanho="icone" aria-label="Fechar" onClick={aoFechar}>
            <Icone nome="fechar" />
          </Botao>
        </header>
        {children}
      </div>
      <Aviso />
    </dialog>
  )
}
