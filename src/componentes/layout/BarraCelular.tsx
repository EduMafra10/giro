import { NavLink } from 'react-router'
import { Icone } from '@/componentes/base/Icone'
import { usePainel } from '@/estado/painel'
import estilos from './BarraCelular.module.css'
import { ATALHOS_DO_CELULAR } from './paginas'

export function BarraCelular() {
  const aberto = usePainel((painel) => painel.menuAberto)
  const definir = usePainel((painel) => painel.definir)
  return (
    <nav className={estilos.barra} aria-label="Atalhos">
      {ATALHOS_DO_CELULAR.map(({ endereco, nome, icone }) => (
        <NavLink key={endereco} to={endereco} end>
          <Icone nome={icone} tamanho={21} />
          {nome}
        </NavLink>
      ))}
      <button type="button" aria-expanded={aberto} onClick={() => definir({ menuAberto: !aberto })}>
        <Icone nome="menu" tamanho={21} />
        Mais
      </button>
    </nav>
  )
}
