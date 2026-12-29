import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { classes } from '@/lib/classes'
import { Botao } from './Botao'
import { useFecharAoSair } from './Flutuante'
import { Icone } from './Icone'
import estilos from './Seletor.module.css'

interface Opcao<T extends string> {
  valor: T
  nome: string
  /** Nome usado no botão quando a tela é estreita. */
  curto?: string
}

interface Props<T extends string> {
  rotulo: string
  opcoes: readonly Opcao<T>[]
  valor: T
  aoMudar: (valor: T) => void
  className?: string
}

export function Seletor<T extends string>({ rotulo, opcoes, valor, aoMudar, className }: Props<T>) {
  const [aberto, setAberto] = useState(false)
  const lugar = useRef<HTMLDivElement>(null)
  const lista = useRef<HTMLDivElement>(null)
  const id = useId()
  const fechar = useCallback(() => setAberto(false), [])
  const escolhida = opcoes.find((opcao) => opcao.valor === valor) ?? opcoes[0]
  useFecharAoSair(lugar, aberto, fechar)

  useEffect(() => {
    if (aberto) lista.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus()
  }, [aberto])

  const mover = (evento: KeyboardEvent) => {
    const itens = [...(lista.current?.children ?? [])] as HTMLElement[]
    const atual = itens.indexOf(document.activeElement as HTMLElement)
    const destino = {
      ArrowDown: Math.min(atual + 1, itens.length - 1),
      ArrowUp: Math.max(atual - 1, 0),
      Home: 0,
      End: itens.length - 1,
    }[evento.key]
    if (destino === undefined) return
    evento.preventDefault()
    itens[destino].focus()
  }

  const escolher = (novo: T) => {
    aoMudar(novo)
    setAberto(false)
    lugar.current?.querySelector('button')?.focus()
  }

  return (
    <div ref={lugar} className={classes(estilos.lugar, className)}>
      <Botao
        className={estilos.botao}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={aberto ? id : undefined}
        aria-label={`${rotulo}: ${escolhida.nome}`}
        onClick={() => setAberto(!aberto)}
      >
        <span data-curto={escolhida.curto}>{escolhida.nome}</span>
        <Icone nome="baixo" tamanho={13} traco={2.6} />
      </Botao>
      {aberto && (
        <div
          ref={lista}
          id={id}
          className={estilos.lista}
          role="listbox"
          tabIndex={-1}
          aria-label={rotulo}
          onKeyDown={mover}
        >
          {opcoes.map((opcao) => (
            <button
              key={opcao.valor}
              type="button"
              role="option"
              aria-selected={opcao.valor === valor}
              onClick={() => escolher(opcao.valor)}
            >
              {opcao.nome}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
