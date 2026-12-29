import { useCallback, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import type { Destino } from '@/calculos/destinos'
import type { TipoDeFicha } from '@/calculos/situacoes'
import { usePainel } from './painel'

export function useNavegacao() {
  const navegar = useNavigate()
  const [parametros, setParametros] = useSearchParams()
  const filtrar = usePainel((painel) => painel.filtrar)
  const definir = usePainel((painel) => painel.definir)

  const mudarParametro = useCallback(
    (nome: string, valor: string | null, substituir = true) =>
      setParametros(
        (atuais) => {
          const novos = new URLSearchParams(atuais)
          if (valor) novos.set(nome, valor)
          else novos.delete(nome)
          return novos
        },
        { replace: substituir, preventScrollReset: true },
      ),
    [setParametros],
  )

  const ir = useCallback(
    (destino: Destino) => {
      definir({ menuAberto: false })
      if ('ficha' in destino) {
        mudarParametro('ficha', `${destino.ficha}:${destino.id}`, false)
      } else if ('filial' in destino) {
        const { uf, id } = destino.filial
        filtrar({ regiao: null, marca: null, uf, filialId: id })
        definir({ leitura: 'agora' })
        navegar('/#mapa')
      } else {
        navegar(destino.pagina)
      }
    },
    [definir, filtrar, mudarParametro, navegar],
  )

  const ficha = useMemo(() => {
    const [tipo, id] = parametros.get('ficha')?.split(':') ?? []
    return tipo && id ? { tipo: tipo as TipoDeFicha, id } : null
  }, [parametros])

  return { ir, ficha, parametros, mudarParametro }
}
