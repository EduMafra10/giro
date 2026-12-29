import { useMemo } from 'react'
import { PERIODOS, type Rede } from '@/calculos/rede'
import { Botao } from '@/componentes/base/Botao'
import { Icone } from '@/componentes/base/Icone'
import { Logo } from '@/componentes/base/Logo'
import { Segmentado } from '@/componentes/base/Segmentado'
import { FiltroDeMarca, FiltroDeRegiao } from '@/componentes/layout/FiltrosDaRede'
import { DIAS_PASSADOS, DIAS_UTEIS } from '@/dados/catalogo'
import { GRUPO } from '@/dados/usuario'
import { usePainel } from '@/estado/painel'
import estilos from './Cabecalho.module.css'

export function Cabecalho({ rede }: { rede: Rede }) {
  const filtros = usePainel((painel) => painel.filtros)
  const periodo = usePainel((painel) => painel.periodo)
  const definir = usePainel((painel) => painel.definir)
  const limpar = usePainel((painel) => painel.limparFiltros)
  const filtrado = useMemo(() => Object.values(filtros).some(Boolean), [filtros])

  const { filiais, onde } = rede
  const quais =
    filiais.length === 1
      ? `filial ${filiais[0].nome}, gerente ${filiais[0].gerente}`
      : `${filiais.length} filiais ${onde}`

  return (
    <section className={estilos.cabecalho} aria-label="Resumo e filtros">
      <div className={estilos.titulo}>
        <Logo tamanho={44} />
        <div>
          <h1>{GRUPO}</h1>
          <p>Dezembro de 2026, {quais}</p>
        </div>
        <div className={estilos.acoes}>
          {filtrado && <Botao onClick={limpar}>Limpar filtros</Botao>}
          <Botao onClick={() => definir({ janela: 'simular' })}>
            <Icone nome="subindo" tamanho={17} />
            Simular o mês
          </Botao>
          <Botao principal onClick={() => definir({ janela: 'venda' })}>
            <Icone nome="mais" tamanho={17} />
            Registrar venda
          </Botao>
        </div>
      </div>
      <div className={estilos.filtros}>
        <FiltroDeRegiao />
        <FiltroDeMarca />
        <div className={estilos.andamento}>
          <span>Mês</span>
          <i>
            <u style={{ width: `${(DIAS_PASSADOS / DIAS_UTEIS.length) * 100}%` }} />
          </i>
          <b>
            dia útil {DIAS_PASSADOS} de {DIAS_UTEIS.length}
          </b>
        </div>
        <span className={estilos.atualizado}>Atualizado às 14h20</span>
        <Segmentado
          rotulo="Período"
          opcoes={PERIODOS}
          valor={periodo}
          aoMudar={(novo) => definir({ periodo: novo })}
          className={estilos.periodo}
        />
      </div>
    </section>
  )
}
