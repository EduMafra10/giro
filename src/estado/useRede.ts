import { useMemo } from 'react'
import { montarRede } from '@/calculos/rede'
import { usePainel } from './painel'

export function useRede() {
  const filtros = usePainel((painel) => painel.filtros)
  const vendasNovas = usePainel((painel) => painel.registros.vendasNovas)
  return useMemo(() => montarRede(filtros, vendasNovas), [filtros, vendasNovas])
}
