import { useEffect, useRef, useState } from 'react'

/** Largura e altura de um elemento, atualizadas quando ele muda. */
export function useTamanho<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [tamanho, setTamanho] = useState({ largura: 700, altura: 520 })

  useEffect(() => {
    const elemento = ref.current
    if (!elemento) return
    const observador = new ResizeObserver(() => {
      const { clientWidth: largura, clientHeight: altura } = elemento
      if (largura) setTamanho({ largura, altura })
    })
    observador.observe(elemento)
    return () => observador.disconnect()
  }, [])

  return [ref, tamanho] as const
}
