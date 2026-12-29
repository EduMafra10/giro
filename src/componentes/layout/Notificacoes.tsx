import { NOTIFICACOES } from '@/calculos/notificacoes'
import { Botao } from '@/componentes/base/Botao'
import { Flutuante } from '@/componentes/base/Flutuante'
import { Icone } from '@/componentes/base/Icone'
import { usePainel } from '@/estado/painel'
import { useNavegacao } from '@/estado/useNavegacao'
import estilos from './Notificacoes.module.css'

export function Notificacoes() {
  const lidas = usePainel((painel) => painel.registros.notificacoesLidas)
  const ler = usePainel((painel) => painel.lerNotificacoes)
  const { ir } = useNavegacao()

  return (
    <Flutuante
      rotulo="Notificações"
      classeDoPainel={estilos.painel}
      botao={(props) => (
        <Botao
          {...props}
          tamanho="icone"
          aria-label={lidas ? 'Notificações' : `Notificações, ${NOTIFICACOES.length} novas`}
        >
          <Icone nome="sino" />
          {!lidas && <i className={estilos.ponto} />}
        </Botao>
      )}
    >
      {(fechar) => (
        <>
          <header>
            <h2>Notificações</h2>
            {!lidas && (
              <button type="button" onClick={ler}>
                Marcar como lidas
              </button>
            )}
          </header>
          <ul>
            {NOTIFICACOES.map(({ titulo, texto, ha, tom, acao }) => (
              <li key={titulo}>
                <i data-tom={lidas ? 'neutro' : tom} />
                <div>
                  <b>{titulo}</b>
                  <p>{texto}</p>
                  {acao && (
                    <Botao
                      tamanho="menor"
                      onClick={() => {
                        fechar()
                        ir(acao.destino)
                      }}
                    >
                      {acao.texto}
                    </Botao>
                  )}
                </div>
                <span>{ha}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Flutuante>
  )
}
