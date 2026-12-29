import { Botao } from '@/componentes/base/Botao'
import { Icone } from '@/componentes/base/Icone'
import { usePainel } from '@/estado/painel'
import { BuscaGeral } from './BuscaGeral'
import { MenuDaConta } from './MenuDaConta'
import { Notificacoes } from './Notificacoes'
import { Perguntas } from './Perguntas'
import estilos from './Topo.module.css'
import { ClaroOuEscuro } from './TrocarPaleta'

export function Topo() {
  const definir = usePainel((painel) => painel.definir)
  return (
    <header className={estilos.topo}>
      <Botao
        tamanho="icone"
        className={estilos.abrirMenu}
        aria-label="Abrir menu"
        onClick={() => definir({ menuAberto: true })}
      >
        <Icone nome="menu" />
      </Botao>
      <MenuDaConta />
      <Perguntas />
      <BuscaGeral />
      <Notificacoes />
      <ClaroOuEscuro />
    </header>
  )
}
