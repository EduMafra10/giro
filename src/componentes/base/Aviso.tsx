import { useEffect } from 'react'
import { usePainel } from '@/estado/painel'
import { Icone } from './Icone'
import estilos from './Aviso.module.css'

const DURACAO = 6000

/** Confirma a última ação e permite desfazer. */
export function Aviso() {
  const aviso = usePainel((painel) => painel.aviso)
  const desfazer = usePainel((painel) => painel.desfazer)
  const fechar = usePainel((painel) => painel.fecharAviso)

  useEffect(() => {
    if (!aviso) return
    const espera = setTimeout(fechar, DURACAO)
    return () => clearTimeout(espera)
  }, [aviso, fechar])

  return (
    <div className={estilos.lugar} role="status">
      {aviso && (
        <div key={aviso.id} className={estilos.aviso}>
          <i aria-hidden="true">
            <Icone nome="certo" tamanho={15} traco={2.2} />
          </i>
          <span>{aviso.texto}</span>
          <button type="button" onClick={desfazer}>
            Desfazer
          </button>
        </div>
      )}
    </div>
  )
}
