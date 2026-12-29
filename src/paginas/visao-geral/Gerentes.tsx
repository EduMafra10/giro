import { useState } from 'react'
import type { Rede } from '@/calculos/rede'
import { Avatar } from '@/componentes/base/Avatar'
import { CampoDeBusca } from '@/componentes/base/CampoDeBusca'
import { Cartao } from '@/componentes/base/Cartao'
import { Etiqueta } from '@/componentes/base/Etiqueta'
import { usePainel } from '@/estado/painel'
import { porcento, semAcento } from '@/lib/formato'
import estilos from './Gerentes.module.css'

const QUANTOS = 6

export function Gerentes({ rede }: { rede: Rede }) {
  const filtrar = usePainel((painel) => painel.filtrar)
  const [busca, setBusca] = useState('')
  const filiais = rede.filiais
    .filter((filial) => semAcento(`${filial.gerente} ${filial.nome}`).includes(semAcento(busca.trim())))
    .sort((a, b) => b.ritmo - a.ritmo)

  return (
    <Cartao
      titulo="Gerentes"
      legenda="Ritmo de cada filial"
      lado={
        <Etiqueta tom="bom">{rede.filiais.filter((filial) => filial.ritmo >= 1).length} no ritmo</Etiqueta>
      }
    >
      <CampoDeBusca rotulo="Buscar gerente" valor={busca} aoMudar={setBusca} className={estilos.busca} />
      <ul className={estilos.gerentes}>
        {filiais.slice(0, QUANTOS).map((filial, i) => (
          <li key={filial.id}>
            <button type="button" onClick={() => filtrar({ filialId: filial.id, uf: filial.uf })}>
              <Avatar nome={filial.gerente} indice={i} />
              <span>
                <b>{filial.gerente}</b>
                <small>
                  {filial.nome}, {filial.uf}
                </small>
              </span>
              <Etiqueta
                semPonto
                tom={filial.ritmo >= 1 ? 'bom' : filial.ritmo >= 0.93 ? 'neutro' : 'critico'}
              >
                {porcento(filial.ritmo * 100)}
              </Etiqueta>
            </button>
          </li>
        ))}
      </ul>
      {filiais.length === 0 && <p className={estilos.vazio}>Nenhum gerente com esse nome.</p>}
    </Cartao>
  )
}
