import { useMemo } from 'react'
import { Navigate, useParams } from 'react-router'
import { Botao } from '@/componentes/base/Botao'
import { Cartao } from '@/componentes/base/Cartao'
import { Icone } from '@/componentes/base/Icone'
import { BarrasHorizontais } from '@/componentes/graficos/BarrasHorizontais'
import { BarrasMensais } from '@/componentes/graficos/BarrasMensais'
import { FiltroDeMarca, FiltroDeRegiao } from '@/componentes/layout/FiltrosDaRede'
import { Tabela } from '@/componentes/tabela/Tabela'
import { usePainel } from '@/estado/painel'
import { useRede } from '@/estado/useRede'
import { useTituloDaPagina } from '@/lib/useTituloDaPagina'
import { PAGINAS } from './listas'
import type { MontarPagina } from './listas/tipos'
import estilos from './PaginaLista.module.css'

export default function PaginaLista() {
  const { pagina = '' } = useParams()
  if (!Object.hasOwn(PAGINAS, pagina)) return <Navigate to="/" replace />
  return <Conteudo key={pagina} montar={PAGINAS[pagina]} />
}

function Conteudo({ montar }: { montar: MontarPagina }) {
  const rede = useRede()
  const registros = usePainel((painel) => painel.registros)
  const definir = usePainel((painel) => painel.definir)

  const pagina = useMemo(() => {
    const ids = new Set(rede.filiais.map((filial) => filial.id))
    return montar({
      rede,
      registros,
      daqui: (itens) => itens.filter((item) => ids.has(item.filialId)),
    })
  }, [montar, rede, registros])
  useTituloDaPagina(pagina.titulo)

  return (
    <div className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <div>
          <h1>{pagina.titulo}</h1>
          <p>{rede.escopo}, dezembro até hoje</p>
        </div>
        <div className={estilos.filtros}>
          <FiltroDeRegiao />
          <FiltroDeMarca />
          <Botao principal onClick={() => definir({ janela: 'venda' })}>
            <Icone nome="mais" tamanho={17} />
            Registrar venda
          </Botao>
        </div>
      </header>

      <dl className={estilos.indicadores}>
        {pagina.indicadores.map(({ nome, valor, nota, tom }) => (
          <div key={nome}>
            <dt>{nome}</dt>
            <dd>{valor}</dd>
            <dd data-tom={tom}>{nota}</dd>
          </div>
        ))}
      </dl>

      <div className={estilos.graficos}>
        <BarrasMensais {...pagina.grafico} />
        {pagina.barras.map(({ titulo, barras, formatar }) => (
          <Cartao key={titulo} titulo={titulo}>
            <BarrasHorizontais barras={barras} formatar={formatar} />
          </Cartao>
        ))}
      </div>

      <Tabela listas={pagina.listas} />
    </div>
  )
}
