import { useCallback, useMemo, useRef, useState } from 'react'
import { buscarNaRede, type Achado } from '@/calculos/busca'
import { CampoDeBusca } from '@/componentes/base/CampoDeBusca'
import { useFecharAoSair } from '@/componentes/base/Flutuante'
import { usePainel } from '@/estado/painel'
import { useNavegacao } from '@/estado/useNavegacao'
import estilos from './BuscaGeral.module.css'

export function BuscaGeral() {
  const [texto, setTexto] = useState('')
  const vendasNovas = usePainel((painel) => painel.registros.vendasNovas)
  const { ir } = useNavegacao()
  const ref = useRef<HTMLDivElement>(null)
  const limpar = useCallback(() => setTexto(''), [])

  const achados = useMemo(() => buscarNaRede(texto, vendasNovas), [texto, vendasNovas])
  useFecharAoSair(ref, texto !== '', limpar)

  const abrir = (achado: Achado) => {
    limpar()
    ir(achado.destino)
  }

  return (
    <div ref={ref} className={estilos.busca} role="search">
      <CampoDeBusca rotulo="Buscar filial, cliente ou carro" valor={texto} aoMudar={setTexto} />
      {achados && (
        <div className={estilos.achados}>
          {achados.map((achado) => (
            <button key={achado.chave} type="button" onClick={() => abrir(achado)}>
              <b>{achado.nome}</b>
              <small>{achado.detalhe}</small>
            </button>
          ))}
          {achados.length === 0 && <p>Nada com esse nome. Tente a cidade, o cliente ou o modelo.</p>}
        </div>
      )}
    </div>
  )
}
