import { Seletor } from '@/componentes/base/Seletor'
import { MARCAS, REGIOES } from '@/dados/catalogo'
import type { Marca, Regiao } from '@/dados/tipos'
import { usePainel } from '@/estado/painel'

const OPCOES_DE_REGIAO = [
  { valor: '', nome: 'Todas as regiões', curto: 'Regiões' },
  ...Object.entries(REGIOES).map(([valor, nome]) => ({ valor, nome })),
]

const OPCOES_DE_MARCA = [
  { valor: '', nome: 'Todas as marcas', curto: 'Marcas' },
  ...MARCAS.map((marca) => ({ valor: marca as string, nome: marca as string })),
]

export function FiltroDeRegiao() {
  const regiao = usePainel((painel) => painel.filtros.regiao)
  const filtrar = usePainel((painel) => painel.filtrar)
  return (
    <Seletor
      rotulo="Região"
      opcoes={OPCOES_DE_REGIAO}
      valor={regiao ?? ''}
      aoMudar={(nova) => filtrar({ regiao: (nova || null) as Regiao | null, uf: null, filialId: null })}
    />
  )
}

export function FiltroDeMarca() {
  const marca = usePainel((painel) => painel.filtros.marca)
  const filtrar = usePainel((painel) => painel.filtrar)
  return (
    <Seletor
      rotulo="Marca"
      opcoes={OPCOES_DE_MARCA}
      valor={marca ?? ''}
      aoMudar={(nova) => filtrar({ marca: (nova || null) as Marca | null, uf: null, filialId: null })}
    />
  )
}
