import { useMemo } from 'react'
import { DESENHOS, estadosSemFilial, filialMaisProxima } from '@/calculos/mapa'
import { listaDeMetricas, METRICAS, type Leitura } from '@/calculos/metricas'
import { filialMaisAtrasada, noEstado, vendidosNaFilial, type Rede } from '@/calculos/rede'
import { resumir } from '@/calculos/resultados'
import { Cartao } from '@/componentes/base/Cartao'
import { Segmentado } from '@/componentes/base/Segmentado'
import { Seletor } from '@/componentes/base/Seletor'
import { LegendaDoMapa, MapaBrasil } from '@/componentes/mapa/MapaBrasil'
import { ESTADOS, REGIOES } from '@/dados/catalogo'
import type { Regiao } from '@/dados/tipos'
import { usePainel } from '@/estado/painel'
import { dinheiro, numero, porcento } from '@/lib/formato'
import estilos from './RedeNoBrasil.module.css'

const LEITURAS: { valor: Leitura; nome: string }[] = [
  { valor: 'agora', nome: 'Agora' },
  { valor: 'comparar', nome: 'Comparar' },
  { valor: 'expansao', nome: 'Expansão' },
]

const QUANTAS = 6

export function RedeNoBrasil({ rede }: { rede: Rede }) {
  const metrica = usePainel((painel) => painel.metrica)
  const leitura = usePainel((painel) => painel.leitura)
  const definir = usePainel((painel) => painel.definir)
  const filtrar = usePainel((painel) => painel.filtrar)
  const { nome } = METRICAS[metrica]

  const legenda = {
    agora: `${nome} por estado`,
    comparar: `${nome}, dezembro contra novembro`,
    expansao: 'Estados sem filial e quantos contatos chegam de lá',
  }[leitura]

  return (
    <Cartao
      titulo="A rede no Brasil"
      legenda={legenda}
      icone="mapa"
      lado={
        <>
          <Seletor
            rotulo="Indicador do mapa"
            opcoes={listaDeMetricas}
            valor={metrica}
            aoMudar={(nova) => definir({ metrica: nova })}
          />
          <Segmentado
            rotulo="Leitura do mapa"
            opcoes={LEITURAS}
            valor={leitura}
            aoMudar={(nova) => {
              filtrar({ uf: null, filialId: null })
              definir({ leitura: nova })
            }}
          />
        </>
      }
    >
      <Regioes />
      <div className={estilos.lugar}>
        <div className={estilos.mapa}>
          <MapaBrasil rede={rede} />
          <LegendaDoMapa rede={rede} />
        </div>
        <div>
          {leitura === 'expansao' ? <OndeAbrir /> : <MelhoresFiliais rede={rede} />}
          <Nota rede={rede} />
        </div>
      </div>
    </Cartao>
  )
}

function Regioes() {
  const { regiao, uf } = usePainel((painel) => painel.filtros)
  const filtrar = usePainel((painel) => painel.filtrar)
  const definir = usePainel((painel) => painel.definir)
  const opcoes = [[null, 'Brasil'], ...Object.entries(REGIOES)] as [Regiao | null, string][]

  return (
    <div className={estilos.regioes} role="group" aria-label="Região">
      {opcoes.map(([sigla, nome]) => (
        <button
          key={nome}
          type="button"
          aria-pressed={regiao === sigla && !uf}
          onClick={() => {
            filtrar({ regiao: sigla, uf: null, filialId: null })
            definir({ leitura: 'agora' })
          }}
        >
          {nome}
        </button>
      ))}
    </div>
  )
}

interface LinhaDoRanking {
  chave: string
  nome: string
  valor: string
  tamanho: number
  aberta: boolean
  abrir: () => void
}

function Ranking({ titulo, linhas }: { titulo: string; linhas: LinhaDoRanking[] }) {
  return (
    <section className={estilos.ranking} aria-label={titulo}>
      <h3>{titulo}</h3>
      {linhas.map((linha, i) => (
        <button key={linha.chave} type="button" aria-pressed={linha.aberta} onClick={linha.abrir}>
          <em>{i + 1}</em>
          <b>{linha.nome}</b>
          <span>{linha.valor}</span>
          <i>
            <u style={{ width: `${Math.max(3, linha.tamanho * 100)}%` }} />
          </i>
        </button>
      ))}
    </section>
  )
}

function MelhoresFiliais({ rede }: { rede: Rede }) {
  const metrica = usePainel((painel) => painel.metrica)
  const { uf, filialId } = usePainel((painel) => painel.filtros)
  const filtrar = usePainel((painel) => painel.filtrar)
  const vendasNovas = usePainel((painel) => painel.registros.vendasNovas)

  const linhas = useMemo(() => {
    const { valor: ler, formatar } = METRICAS[metrica]
    const doEstado = rede.disponiveis.filter((filial) => filial.uf === uf)
    const filiais = (doEstado.length ? doEstado : rede.disponiveis)
      .map((filial) => ({
        filial,
        valor: metrica === 'vendas' ? vendidosNaFilial(filial, vendasNovas) : ler(resumir([filial])),
      }))
      .sort((a, b) => b.valor - a.valor)
      .slice(0, QUANTAS)
    const maior = Math.max(...filiais.map(({ valor }) => valor), 0.01)
    return filiais.map(({ filial, valor }) => ({
      chave: filial.id,
      nome: filial.nome,
      valor: formatar(valor),
      tamanho: valor / maior,
      aberta: filialId === filial.id,
      abrir: () => filtrar({ uf: filial.uf, filialId: filialId === filial.id ? null : filial.id }),
    }))
  }, [metrica, rede, uf, filialId, filtrar, vendasNovas])

  return <Ranking titulo="Melhores filiais" linhas={linhas} />
}

function OndeAbrir() {
  const aberto = usePainel((painel) => painel.filtros.uf)
  const filtrar = usePainel((painel) => painel.filtrar)
  const contatos = (uf: string) => ESTADOS[uf].contatosSemFilial ?? 0
  const maior = contatos(estadosSemFilial[0])

  return (
    <Ranking
      titulo="Onde abrir a próxima"
      linhas={estadosSemFilial.slice(0, QUANTAS).map((uf) => ({
        chave: uf,
        nome: ESTADOS[uf].nome,
        valor: numero(contatos(uf)),
        tamanho: contatos(uf) / maior,
        aberta: uf === aberto,
        abrir: () => filtrar({ uf, regiao: null, filialId: null }),
      }))}
    />
  )
}

function Nota({ rede }: { rede: Rede }) {
  const { uf, filialId } = usePainel((painel) => painel.filtros)
  const leitura = usePainel((painel) => painel.leitura)
  const { filiais, disponiveis, resumo, meta, estoque, escopo } = rede
  const temFilialNoEstado = disponiveis.some((filial) => filial.uf === uf)

  if (filialId || temFilialNoEstado) {
    const dados = [
      ['Vendas', numero(resumo.vendas)],
      ['Parte da meta', porcento((resumo.vendas / meta) * 100)],
      ['Faturamento', dinheiro(resumo.bruto)],
      ['Margem líquida', porcento(resumo.margemLiquida, 1)],
      ['Estoque', numero(estoque.length)],
      ['Parados', numero(resumo.parados)],
    ]
    return (
      <section className={estilos.nota} aria-label={escopo}>
        <b>{escopo}</b>
        <p>
          {filiais.length === 1
            ? `${filiais[0].marca}, gerente ${filiais[0].gerente}`
            : filiais.map((filial) => filial.nome).join(' e ')}
        </p>
        <dl>
          {dados.map(([nome, valor]) => (
            <div key={nome}>
              <dt>{nome}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
      </section>
    )
  }

  const { titulo, texto } = textoDaNota(uf, leitura, rede)
  return (
    <section className={estilos.nota} aria-label={titulo}>
      <b>{titulo}</b>
      <p>{texto}</p>
    </section>
  )
}

function textoDaNota(uf: string | null, leitura: Leitura, rede: Rede) {
  if (uf && uf in DESENHOS) {
    const { nome, contatosSemFilial } = ESTADOS[uf]
    if (!contatosSemFilial) return { titulo: nome, texto: 'Sem filial da marca escolhida.' }
    const { filial, km } = filialMaisProxima(uf)
    return {
      titulo: nome,
      texto: `${contatosSemFilial} contatos no mês e nenhuma filial ${noEstado(uf)}. A mais próxima é ${filial.nome}, a cerca de ${numero(km)} km.`,
    }
  }
  if (leitura === 'expansao') {
    return {
      titulo: `${estadosSemFilial.length} estados sem loja`,
      texto: 'Clique em um para ver a filial mais próxima.',
    }
  }
  const filial = filialMaisAtrasada(rede.filiais)
  return {
    titulo: `${filial.nome} precisa de ajuda`,
    texto: `Fecha em ${porcento(filial.ritmo * 100)} da meta, com ${filial.faixasDeEstoque[3]} carros parados.`,
  }
}
