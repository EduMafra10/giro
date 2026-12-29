import { Avatar } from './Avatar'
import estilos from './ListaDePessoas.module.css'

export interface Pessoa {
  chave: string | number
  nome: string
  detalhe: string
  valor: string
  nota: string
  abrir: () => void
}

export function ListaDePessoas({ pessoas }: { pessoas: Pessoa[] }) {
  return (
    <ul className={estilos.lista}>
      {pessoas.map((pessoa, i) => (
        <li key={pessoa.chave}>
          <button type="button" onClick={pessoa.abrir}>
            <Avatar nome={pessoa.nome} indice={i} />
            <span>
              <b>{pessoa.nome}</b>
              <small>{pessoa.detalhe}</small>
            </span>
            <span>
              <b>{pessoa.valor}</b>
              <small>{pessoa.nota}</small>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
