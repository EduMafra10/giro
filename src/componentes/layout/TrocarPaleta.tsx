import { Botao } from '@/componentes/base/Botao'
import { Flutuante } from '@/componentes/base/Flutuante'
import { Icone } from '@/componentes/base/Icone'
import { usePainel, type Paleta } from '@/estado/painel'
import estilos from './TrocarPaleta.module.css'

const PALETAS: { valor: Paleta; nome: string; descricao: string; cores: string[] }[] = [
  {
    valor: 'showroom',
    nome: 'Showroom',
    descricao: 'Claro, com azul de pintura metálica',
    cores: ['#ECEEF0', '#FFFFFF', '#1D4AA6', '#4B1F80', '#165E52', '#F27C57'],
  },
  {
    valor: 'metalico',
    nome: 'Metálico',
    descricao: 'Claro e quente, com cobre e vinho',
    cores: ['#E9E4DF', '#FFFFFF', '#7E2440', '#A5521F', '#1C615C', '#F6B27A'],
  },
  {
    valor: 'noturno',
    nome: 'Noturno',
    descricao: 'Escuro, para telão e plantão',
    cores: ['#121418', '#1E2127', '#7BA6F9', '#4B1F80', '#165E52', '#F27C57'],
  },
]

export function TrocarPaleta() {
  const paleta = usePainel((painel) => painel.paleta)
  const trocar = usePainel((painel) => painel.trocarPaleta)

  return (
    <Flutuante
      rotulo="Paletas"
      className={estilos.lugar}
      classeDoPainel={estilos.painel}
      botao={(props) => (
        <Botao {...props} className={estilos.botao}>
          <Icone nome="paleta" tamanho={17} />
          Trocar paleta
        </Botao>
      )}
    >
      {(fechar) => (
        <>
          <h2>Paleta do painel</h2>
          {PALETAS.map(({ valor, nome, descricao, cores }) => (
            <button
              key={valor}
              type="button"
              className={estilos.paleta}
              aria-pressed={paleta === valor}
              onClick={() => {
                trocar(valor)
                fechar()
              }}
            >
              <span aria-hidden="true">
                {cores.map((cor) => (
                  <i key={cor} style={{ background: cor }} />
                ))}
              </span>
              <b>{nome}</b>
              <small>{descricao}</small>
            </button>
          ))}
        </>
      )}
    </Flutuante>
  )
}

export function ClaroOuEscuro() {
  const paleta = usePainel((painel) => painel.paleta)
  const trocar = usePainel((painel) => painel.trocarPaleta)
  const escuro = paleta === 'noturno'

  return (
    <div className={estilos.tema} role="group" aria-label="Tema">
      <button
        type="button"
        aria-label="Tema claro"
        aria-pressed={!escuro}
        onClick={() => escuro && trocar('showroom')}
      >
        <Icone nome="sol" tamanho={17} />
      </button>
      <button type="button" aria-label="Tema escuro" aria-pressed={escuro} onClick={() => trocar('noturno')}>
        <Icone nome="lua" tamanho={17} />
      </button>
    </div>
  )
}
