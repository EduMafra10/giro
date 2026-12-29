import { classes } from '@/lib/classes'
import { Icone } from './Icone'
import estilos from './CampoDeBusca.module.css'

interface Props {
  rotulo: string
  valor: string
  aoMudar: (valor: string) => void
  className?: string
}

export function CampoDeBusca({ rotulo, valor, aoMudar, className }: Props) {
  return (
    <label className={classes(estilos.campo, className)}>
      <Icone nome="busca" tamanho={17} />
      <input
        type="search"
        name="busca"
        autoComplete="off"
        spellCheck={false}
        aria-label={rotulo}
        placeholder={`${rotulo}…`}
        value={valor}
        onChange={(evento) => aoMudar(evento.target.value)}
      />
    </label>
  )
}
