import { useMemo } from 'react'
import { Avatar } from '@/componentes/base/Avatar'
import { Botao } from '@/componentes/base/Botao'
import { Dialogo } from '@/componentes/base/Dialogo'
import { Etiqueta } from '@/componentes/base/Etiqueta'
import { LinhaDoTempo } from '@/componentes/base/LinhaDoTempo'
import { VENDAS } from '@/dados/vendas'
import { usePainel } from '@/estado/painel'
import { useNavegacao } from '@/estado/useNavegacao'
import { montarFicha } from '@/fichas'
import type { AcaoDaFicha } from '@/fichas/tipos'
import estilos from './FichaAberta.module.css'

/** Gaveta com os detalhes do item que está no endereço, por exemplo ?ficha=carro:12. */
export function FichaAberta() {
  const registros = usePainel((painel) => painel.registros)
  const mudarSituacao = usePainel((painel) => painel.mudarSituacao)
  const mudarPreco = usePainel((painel) => painel.mudarPreco)
  const { ficha: aberta, ir, mudarParametro } = useNavegacao()

  const ficha = useMemo(() => {
    if (!aberta) return null
    const vendas = [...registros.vendasNovas, ...VENDAS]
    return montarFicha(aberta.tipo, aberta.id, { registros, vendas })
  }, [aberta, registros])

  if (!ficha) return null

  const executar = ({ mudanca, aviso }: AcaoDaFicha) =>
    'preco' in mudanca
      ? mudarPreco(mudanca.carroId, mudanca.preco, aviso)
      : mudarSituacao(mudanca.chave, mudanca.situacao, aviso)

  return (
    <Dialogo
      lateral
      titulo={ficha.titulo}
      legenda={ficha.legenda}
      antes={<Avatar nome={ficha.titulo} tamanho={44} destaque />}
      aoFechar={() => mudarParametro('ficha', null)}
    >
      <div className={estilos.conteudo}>
        <div className={estilos.valor}>
          <strong>{ficha.valor}</strong>
          <Etiqueta tom={ficha.tom}>{ficha.situacao}</Etiqueta>
        </div>
        <dl className={estilos.dados}>
          {ficha.dados.map(([nome, valor]) => (
            <div key={nome}>
              <dt>{nome}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
        {ficha.nota && <p className={estilos.nota}>{ficha.nota}</p>}
        <h3>{ficha.tituloDoHistorico ?? 'Histórico'}</h3>
        <LinhaDoTempo momentos={ficha.historico} />
      </div>
      <footer className={estilos.acoes}>
        {ficha.acoes?.map((acao) => (
          <Botao key={acao.nome} principal={acao.principal} onClick={() => executar(acao)}>
            {acao.nome}
          </Botao>
        ))}
        <Botao onClick={() => ir({ filial: ficha.filial })}>Ver filial no mapa</Botao>
      </footer>
    </Dialogo>
  )
}
