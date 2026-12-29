import { useMemo } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router'
import { DESENHOS, estadosSemFilial } from '@/calculos/mapa'
import { noEstado } from '@/calculos/rede'
import { situacaoDaProposta } from '@/calculos/situacoes'
import { Botao } from '@/componentes/base/Botao'
import { Icone } from '@/componentes/base/Icone'
import { Logo } from '@/componentes/base/Logo'
import { ESTADOS, REGIOES } from '@/dados/catalogo'
import { FILIAIS } from '@/dados/filiais'
import { PROPOSTAS } from '@/dados/propostas'
import type { Regiao } from '@/dados/tipos'
import { GRUPO } from '@/dados/usuario'
import { usePainel } from '@/estado/painel'
import { useRede } from '@/estado/useRede'
import { numero, somar } from '@/lib/formato'
import estilos from './MenuLateral.module.css'
import { GRUPOS_DO_MENU, INICIO } from './paginas'
import { TrocarPaleta } from './TrocarPaleta'

const CORES_DAS_REGIOES: Record<Regiao, string> = {
  N: 'var(--avatar-1)',
  NE: 'var(--avatar-2)',
  CO: 'var(--verde)',
  SE: 'var(--dado-1)',
  S: 'var(--avatar-3)',
}

function useContadores(): Record<string, number> {
  const rede = useRede()
  const situacoes = usePainel((painel) => painel.registros.situacoes)
  return useMemo(() => {
    const ids = new Set(rede.filiais.map((filial) => filial.id))
    const paraAprovar = PROPOSTAS.filter(
      (proposta) => ids.has(proposta.filialId) && situacaoDaProposta(proposta, situacoes) === 'Para aprovar',
    )
    return {
      '/estoque': rede.estoque.length,
      '/propostas': paraAprovar.length,
      '/agendamentos': rede.agendados,
      '/ordens-de-servico': somar(rede.filiais, (filial) => filial.ordens),
    }
  }, [rede, situacoes])
}

export function MenuLateral() {
  const aberto = usePainel((painel) => painel.menuAberto)
  const definir = usePainel((painel) => painel.definir)
  const contadores = useContadores()
  const fechar = () => definir({ menuAberto: false })

  return (
    <>
      {aberto && <button type="button" className={estilos.veu} aria-label="Fechar menu" onClick={fechar} />}
      <aside className={estilos.menu} data-aberto={aberto || undefined} aria-label="Menu">
        <div className={estilos.logo}>
          <Logo tamanho={36} />
          <div>
            <b>Giro</b>
            <small>{GRUPO}</small>
          </div>
        </div>

        <div className={estilos.rolagem}>
          <nav aria-label="Páginas">
            <NavLink className={estilos.item} to={INICIO.endereco} end onClick={fechar}>
              <Icone nome={INICIO.icone} />
              <span>{INICIO.nome}</span>
            </NavLink>
            {GRUPOS_DO_MENU.map((grupo, i) => (
              <div key={grupo.nome}>
                <h2 className={estilos.grupo}>{grupo.nome}</h2>
                {grupo.itens.map((item, j) => (
                  <NavLink key={item.endereco} className={estilos.item} to={item.endereco} onClick={fechar}>
                    <i style={{ background: `var(--avatar-${((i * 2 + j) % 4) + 1})` }}>
                      <Icone nome={item.icone} tamanho={15} />
                    </i>
                    <span>{item.nome}</span>
                    {contadores[item.endereco] > 0 && <em>{numero(contadores[item.endereco])}</em>}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
          <Regioes aoEscolher={fechar} />
          <ProximaFilial aoAbrir={fechar} />
        </div>

        <TrocarPaleta />
      </aside>
    </>
  )
}

function Regioes({ aoEscolher }: { aoEscolher: () => void }) {
  const regiao = usePainel((painel) => painel.filtros.regiao)
  const filtrar = usePainel((painel) => painel.filtrar)
  const definir = usePainel((painel) => painel.definir)
  const navegar = useNavigate()
  const { pathname } = useLocation()

  const escolher = (nova: Regiao) => {
    filtrar({ regiao: regiao === nova ? null : nova, uf: null, filialId: null })
    definir({ leitura: 'agora' })
    aoEscolher()
    if (pathname !== '/') navegar('/')
  }

  return (
    <div role="group" aria-label="Regiões">
      <h2 className={estilos.grupo}>Regiões</h2>
      {(Object.entries(REGIOES) as [Regiao, string][]).map(([sigla, nome]) => (
        <button
          key={sigla}
          type="button"
          className={estilos.regiao}
          aria-pressed={regiao === sigla}
          onClick={() => escolher(sigla)}
        >
          <span>{nome}</span>
          <small>{FILIAIS.filter((filial) => filial.regiao === sigla).length} filiais</small>
          <i style={{ background: CORES_DAS_REGIOES[sigla] }} />
        </button>
      ))}
    </div>
  )
}

function ProximaFilial({ aoAbrir }: { aoAbrir: () => void }) {
  const filtrar = usePainel((painel) => painel.filtrar)
  const definir = usePainel((painel) => painel.definir)
  const navegar = useNavigate()
  const [uf] = estadosSemFilial
  const { forma, limites } = DESENHOS[uf]
  const [esquerda, topo, direita, base] = limites

  const verNoMapa = () => {
    filtrar({ uf, regiao: null, filialId: null })
    definir({ leitura: 'expansao' })
    aoAbrir()
    navegar('/#mapa')
  }

  return (
    <section className={estilos.proxima} aria-label="Próxima filial">
      <svg
        width="92"
        height="76"
        viewBox={`${esquerda - 8} ${topo - 8} ${direita - esquerda + 16} ${base - topo + 16}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="proxima-filial" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--laranja)" />
            <stop offset="1" stopColor="var(--avatar-1)" />
          </linearGradient>
        </defs>
        <path
          d={forma}
          fill="url(#proxima-filial)"
          stroke="var(--laranja)"
          strokeWidth="7"
          strokeLinejoin="round"
        />
      </svg>
      <h3>Uma filial {noEstado(uf)}?</h3>
      <p>{ESTADOS[uf].contatosSemFilial} contatos por mês e nenhuma loja da rede por lá.</p>
      <Botao onClick={verNoMapa}>Ver no mapa</Botao>
    </section>
  )
}
