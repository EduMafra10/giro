import estilos from './LinhaDoTempo.module.css'

export interface Momento {
  texto: string
  quando: string
}

export function LinhaDoTempo({ momentos }: { momentos: Momento[] }) {
  return (
    <ol className={estilos.linha}>
      {momentos.map(({ texto, quando }, i) => (
        <li key={`${i}-${texto}`}>
          <b>{texto}</b>
          <span>{quando}</span>
        </li>
      ))}
    </ol>
  )
}
