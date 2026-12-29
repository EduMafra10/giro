import { classes } from '@/lib/classes'
import estilos from './Segmentado.module.css'

interface Props<T extends string> {
  rotulo: string
  opcoes: readonly { valor: T; nome: string }[]
  valor: T
  aoMudar: (valor: T) => void
  className?: string
}

export function Segmentado<T extends string>({ rotulo, opcoes, valor, aoMudar, className }: Props<T>) {
  return (
    <div className={classes(estilos.grupo, className)} role="group" aria-label={rotulo}>
      {opcoes.map((opcao) => (
        <button
          key={opcao.valor}
          type="button"
          aria-pressed={opcao.valor === valor}
          onClick={() => aoMudar(opcao.valor)}
        >
          {opcao.nome}
        </button>
      ))}
    </div>
  )
}
