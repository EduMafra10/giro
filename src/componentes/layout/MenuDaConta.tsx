import { Avatar } from '@/componentes/base/Avatar'
import { Botao } from '@/componentes/base/Botao'
import { Flutuante } from '@/componentes/base/Flutuante'
import { Icone } from '@/componentes/base/Icone'
import { LinhaDoTempo } from '@/componentes/base/LinhaDoTempo'
import { FILIAIS } from '@/dados/filiais'
import { ATIVIDADES_ANTERIORES, USUARIO } from '@/dados/usuario'
import { usePainel } from '@/estado/painel'
import { numero, tempoDesde } from '@/lib/formato'
import estilos from './MenuDaConta.module.css'

const MAXIMO_DE_ATIVIDADES = 6

export function MenuDaConta() {
  const { atividades, vendasNovas, situacoes } = usePainel((painel) => painel.registros)
  const recomecar = usePainel((painel) => painel.recomecar)

  const totais = [
    ['ações registradas', atividades.length],
    ['vendas registradas', vendasNovas.length],
    ['propostas decididas', Object.keys(situacoes).filter((chave) => chave.startsWith('proposta:')).length],
  ] as const
  const historico = [
    ...atividades.map(({ texto, em }) => ({ texto, quando: tempoDesde(em) })),
    ...ATIVIDADES_ANTERIORES,
  ].slice(0, MAXIMO_DE_ATIVIDADES)

  return (
    <Flutuante
      rotulo="Sua conta"
      className={estilos.lugar}
      classeDoPainel={estilos.painel}
      botao={(props) => (
        <button {...props} type="button" className={estilos.botao}>
          <Avatar nome={USUARIO.nome} tamanho={34} />
          <span>
            <b>{USUARIO.nome}</b>
            <small>{USUARIO.papel}</small>
          </span>
          <Icone nome="baixo" tamanho={13} traco={2.6} />
        </button>
      )}
    >
      {(fechar) => (
        <>
          <header>
            <Avatar nome={USUARIO.nome} tamanho={46} />
            <div>
              <h2>{USUARIO.nome}</h2>
              <p>
                {USUARIO.papel}, vê as {FILIAIS.length} filiais
              </p>
            </div>
          </header>
          <dl>
            {totais.map(([nome, total]) => (
              <div key={nome}>
                <dd>{numero(total)}</dd>
                <dt>{nome}</dt>
              </div>
            ))}
          </dl>
          <h3>Suas atividades</h3>
          <LinhaDoTempo momentos={historico} />
          {atividades.length > 0 && (
            <Botao
              tamanho="menor"
              onClick={() => {
                recomecar()
                fechar()
              }}
            >
              Recomeçar demonstração
            </Botao>
          )}
        </>
      )}
    </Flutuante>
  )
}
