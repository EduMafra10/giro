import { useNavigate } from 'react-router'
import type { Rede } from '@/calculos/rede'
import { chave, situacaoDaProposta } from '@/calculos/situacoes'
import { Botao } from '@/componentes/base/Botao'
import { Cartao } from '@/componentes/base/Cartao'
import { Etiqueta } from '@/componentes/base/Etiqueta'
import { Icone } from '@/componentes/base/Icone'
import { MODELOS } from '@/dados/catalogo'
import { filialPorId } from '@/dados/filiais'
import { LIMITE_DE_DESCONTO, PROPOSTAS } from '@/dados/propostas'
import type { Proposta } from '@/dados/tipos'
import { usePainel } from '@/estado/painel'
import { useNavegacao } from '@/estado/useNavegacao'
import { dinheiro, haMinutos, numero, porcento, somar } from '@/lib/formato'
import estilos from './PropostasParaAprovar.module.css'

const QUANTAS = 6
const DESCONTO_ALTO = 6

export function PropostasParaAprovar({ rede }: { rede: Rede }) {
  const navegar = useNavigate()
  const { ir } = useNavegacao()
  const situacoes = usePainel((painel) => painel.registros.situacoes)
  const mudarSituacao = usePainel((painel) => painel.mudarSituacao)

  const ids = new Set(rede.filiais.map((filial) => filial.id))
  const propostas = PROPOSTAS.filter(
    (proposta) => ids.has(proposta.filialId) && situacaoDaProposta(proposta, situacoes) === 'Para aprovar',
  )
  const decidir = ({ id, cliente }: Proposta, situacao: 'Aprovada' | 'Recusada') =>
    mudarSituacao(chave('proposta', id), situacao, `Proposta de ${cliente} ${situacao.toLowerCase()}`)

  const totais = [
    ['Em aberto', numero(propostas.length)],
    ['Valor', dinheiro(somar(propostas, (proposta) => proposta.valor))],
    ['Viram venda', '57%'],
  ]

  return (
    <Cartao
      titulo="Propostas para aprovar"
      legenda={`Descontos acima do limite de ${LIMITE_DE_DESCONTO}%`}
      icone="documento"
      lado={
        <Botao principal onClick={() => navegar('/propostas')}>
          Abrir propostas
        </Botao>
      }
    >
      <dl className={estilos.totais}>
        {totais.map(([nome, valor]) => (
          <div key={nome}>
            <dt>{nome}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      <ul className={estilos.propostas}>
        {propostas.slice(0, QUANTAS).map((proposta) => (
          <li key={proposta.id}>
            <button
              type="button"
              className={estilos.quem}
              onClick={() => ir({ ficha: 'proposta', id: proposta.id })}
            >
              <b>{proposta.cliente}</b>
              <small>
                {MODELOS[proposta.modelo].nome}, {filialPorId(proposta.filialId).nome}
              </small>
            </button>
            <div>
              <b>{dinheiro(proposta.valor)}</b>
              <small>{haMinutos(proposta.minutosEsperando)}</small>
            </div>
            <Etiqueta tom={proposta.desconto > DESCONTO_ALTO ? 'critico' : 'atencao'}>
              {porcento(proposta.desconto, 1)} de desconto
            </Etiqueta>
            <div className={estilos.decidir}>
              <Botao
                aria-label={`Aprovar proposta de ${proposta.cliente}`}
                title="Aprovar"
                onClick={() => decidir(proposta, 'Aprovada')}
              >
                <Icone nome="certo" tamanho={16} traco={2.2} />
              </Botao>
              <Botao
                aria-label={`Recusar proposta de ${proposta.cliente}`}
                title="Recusar"
                onClick={() => decidir(proposta, 'Recusada')}
              >
                <Icone nome="fechar" tamanho={16} />
              </Botao>
            </div>
          </li>
        ))}
      </ul>
      {propostas.length === 0 && <p className={estilos.vazio}>Nenhuma proposta esperando por você.</p>}
    </Cartao>
  )
}
