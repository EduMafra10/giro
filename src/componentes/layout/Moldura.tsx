import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Aviso } from '@/componentes/base/Aviso'
import { FichaAberta } from '@/componentes/janelas/FichaAberta'
import { RegistrarVenda } from '@/componentes/janelas/RegistrarVenda'
import { SimularMes } from '@/componentes/janelas/SimularMes'
import { usePainel } from '@/estado/painel'
import { BarraCelular } from './BarraCelular'
import { MenuLateral } from './MenuLateral'
import estilos from './Moldura.module.css'
import { Topo } from './Topo'

export function Moldura() {
  const paleta = usePainel((painel) => painel.paleta)
  const janela = usePainel((painel) => painel.janela)
  const menuAberto = usePainel((painel) => painel.menuAberto)
  const definir = usePainel((painel) => painel.definir)
  const { pathname, hash, key } = useLocation()

  useEffect(() => {
    document.documentElement.dataset.paleta = paleta
  }, [paleta])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [hash, key])

  useEffect(() => {
    if (!menuAberto) return
    const fechar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') definir({ menuAberto: false })
    }
    document.addEventListener('keydown', fechar)
    return () => document.removeEventListener('keydown', fechar)
  }, [menuAberto, definir])

  return (
    <div className={estilos.fundo}>
      <a className={estilos.pular} href="#conteudo">
        Pular para o conteúdo
      </a>
      <div className={estilos.moldura}>
        <div className={estilos.painel}>
          <MenuLateral />
          <div className={estilos.miolo}>
            <Topo />
            <main id="conteudo" className={estilos.conteudo} tabIndex={-1}>
              <Suspense fallback={<p className={estilos.carregando}>Carregando…</p>}>
                <Outlet />
              </Suspense>
            </main>
          </div>
        </div>
      </div>
      <BarraCelular />
      <Aviso />
      <FichaAberta />
      {janela === 'venda' && <RegistrarVenda />}
      {janela === 'simular' && <SimularMes />}
    </div>
  )
}
