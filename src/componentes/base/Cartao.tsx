import type { HTMLAttributes, ReactNode } from 'react'
import { classes } from '@/lib/classes'
import { Icone, type NomeDoIcone } from './Icone'
import estilos from './Cartao.module.css'

interface Props extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  titulo: string
  legenda?: ReactNode
  icone?: NomeDoIcone
  /** Botão, valor ou filtro à direita do título. */
  lado?: ReactNode
}

export function Cartao({ titulo, legenda, icone, lado, className, children, ...resto }: Props) {
  return (
    <section {...resto} aria-label={titulo} className={classes(estilos.cartao, className)}>
      <header className={classes(estilos.cabecalho, icone && estilos.comIcone)}>
        {icone && (
          <span className={estilos.icone}>
            <Icone nome={icone} />
          </span>
        )}
        <div className={estilos.textos}>
          <h2 className={estilos.titulo}>{titulo}</h2>
          {legenda && <p className={estilos.legenda}>{legenda}</p>}
        </div>
        {lado}
      </header>
      {children}
    </section>
  )
}

export const ValorDoCartao = ({ children }: { children: ReactNode }) => (
  <strong className={estilos.valor}>{children}</strong>
)
