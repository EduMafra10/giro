import { useState } from 'react'
import { responderPerguntas } from '@/calculos/perguntas'
import { Botao } from '@/componentes/base/Botao'
import { Flutuante } from '@/componentes/base/Flutuante'
import { Icone } from '@/componentes/base/Icone'
import { usePainel } from '@/estado/painel'
import { useRede } from '@/estado/useRede'
import estilos from './Perguntas.module.css'

export function Perguntas() {
  return (
    <Flutuante
      rotulo="Perguntas sobre a rede"
      className={estilos.lugar}
      classeDoPainel={estilos.painel}
      botao={(props) => (
        <Botao {...props} className={estilos.botao}>
          <i aria-hidden="true">
            <Icone nome="ideia" tamanho={15} />
          </i>
          Perguntar ao Giro
        </Botao>
      )}
    >
      {() => <ListaDePerguntas />}
    </Flutuante>
  )
}

function ListaDePerguntas() {
  const rede = useRede()
  const vendasNovas = usePainel((painel) => painel.registros.vendasNovas)
  const [aberta, setAberta] = useState<number | null>(null)

  return (
    <>
      <h2>O que você quer saber?</h2>
      <p className={estilos.legenda}>Respostas calculadas com os números de agora</p>
      <ul className={estilos.lista}>
        {responderPerguntas(rede, vendasNovas).map(({ pergunta, resposta }, i) => (
          <li key={pergunta}>
            <button
              type="button"
              aria-expanded={aberta === i}
              onClick={() => setAberta(aberta === i ? null : i)}
            >
              {pergunta}
              <Icone nome="baixo" tamanho={13} traco={2.6} />
            </button>
            {aberta === i && <p>{resposta}</p>}
          </li>
        ))}
      </ul>
    </>
  )
}
