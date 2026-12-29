import { classes } from '@/lib/classes'
import estilos from './BarrasHorizontais.module.css'

interface Props {
  barras: [nome: string, valor: number][]
  formatar: (valor: number) => string
  /** Distribui as barras por toda a altura do cartão. */
  esticar?: boolean
}

export function BarrasHorizontais({ barras, formatar, esticar }: Props) {
  const maior = Math.max(...barras.map(([, valor]) => Math.abs(valor)), 0.001)
  return (
    <ul className={classes(estilos.barras, esticar && estilos.esticar)}>
      {barras.map(([nome, valor]) => (
        <li key={nome}>
          <span>{nome}</span>
          <b>{formatar(valor)}</b>
          <i>
            <u
              data-negativo={valor < 0 || undefined}
              style={{ width: `${Math.max(2, (Math.abs(valor) / maior) * 100)}%` }}
            />
          </i>
        </li>
      ))}
    </ul>
  )
}
