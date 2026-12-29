import { useState, type CSSProperties } from 'react'
import { limitarRitmo, limitesDaSimulacao, simularFimDoMes } from '@/calculos/simulacao'
import { Botao } from '@/componentes/base/Botao'
import { Dialogo } from '@/componentes/base/Dialogo'
import { DIAS_PASSADOS, DIAS_UTEIS } from '@/dados/catalogo'
import type { Tom } from '@/dados/tipos'
import { usePainel } from '@/estado/painel'
import { useRede } from '@/estado/useRede'
import { dinheiro, limitar, numero, plural, porcento, variacao } from '@/lib/formato'
import estilos from './SimularMes.module.css'

const MARGEM_IDEAL = 4
const DESCONTO_MAXIMO = 8

export function SimularMes() {
  const definir = usePainel((painel) => painel.definir)
  const rede = useRede()
  const { ritmoAtual, minimo, maximo, passo, descontoAtual } = limitesDaSimulacao(rede)
  const [ritmoEscolhido, setRitmo] = useState<number | null>(null)
  const [descontoEscolhido, setDesconto] = useState<number | null>(null)

  const ritmo = ritmoEscolhido ?? ritmoAtual
  const desconto = descontoEscolhido ?? descontoAtual
  const simulado = simularFimDoMes(rede, ritmo, desconto)
  const { meta, novembro } = rede
  const falta = meta - simulado.vendas
  const jaBateu = rede.resumo.vendas >= meta

  const resultados: { nome: string; valor: string; nota: string; tom: Tom }[] = [
    {
      nome: 'Carros no mês',
      valor: numero(simulado.vendas),
      nota: `${porcento(simulado.parteDaMeta * 100)} da meta`,
      tom: simulado.parteDaMeta >= 1 ? 'bom' : simulado.parteDaMeta >= 0.95 ? 'atencao' : 'critico',
    },
    {
      nome: 'Faturamento',
      valor: dinheiro(simulado.bruto),
      nota: `${variacao(simulado.bruto, novembro.bruto)} sobre novembro`,
      tom: simulado.bruto >= novembro.bruto ? 'bom' : 'critico',
    },
    {
      nome: 'Lucro',
      valor: dinheiro(simulado.lucro),
      nota: `${variacao(simulado.lucro, novembro.lucro)} sobre novembro`,
      tom: simulado.lucro >= novembro.lucro ? 'bom' : 'critico',
    },
    {
      nome: 'Margem líquida',
      valor: porcento(simulado.margem, 1),
      nota: `ideal ${MARGEM_IDEAL}%`,
      tom: simulado.margem >= MARGEM_IDEAL ? 'bom' : 'atencao',
    },
  ]

  const { ritmoNecessario } = simulado
  const conclusao = jaBateu
    ? `A meta de ${numero(meta)} carros já foi batida.`
    : simulado.diaDaMeta
      ? `Neste ritmo a meta de ${numero(meta)} carros sai no dia ${simulado.diaDaMeta} de dezembro.`
      : `Ainda faltam ${plural(falta, 'carro', 'carros')} para a meta. Com ${numero(ritmoNecessario, ritmoNecessario % 1 ? 1 : 0)} por dia ela sai.`

  return (
    <Dialogo
      titulo="Simular o fim do mês"
      legenda={`${rede.escopo}, ${DIAS_UTEIS.length - DIAS_PASSADOS} dias úteis até o dia 31`}
      aoFechar={() => definir({ janela: null })}
    >
      <Controle
        nome="Carros por dia útil"
        texto={numero(ritmo, ritmo < 20 ? 1 : 0)}
        minimo={minimo}
        maximo={maximo}
        passo={passo}
        valor={limitarRitmo(rede, ritmo)}
        aoMudar={setRitmo}
      />
      <Controle
        nome="Desconto médio"
        texto={porcento(desconto, 1)}
        minimo={0}
        maximo={DESCONTO_MAXIMO}
        passo={0.5}
        valor={desconto}
        aoMudar={setDesconto}
      />
      <dl className={estilos.resultados}>
        {resultados.map(({ nome, valor, nota, tom }) => (
          <div key={nome}>
            <dt>{nome}</dt>
            <dd>{valor}</dd>
            <dd data-tom={tom}>{nota}</dd>
          </div>
        ))}
      </dl>
      <p className={estilos.conclusao} aria-live="polite">
        {conclusao}
      </p>
      <Botao
        onClick={() => {
          setRitmo(null)
          setDesconto(null)
        }}
      >
        Voltar ao ritmo atual
      </Botao>
    </Dialogo>
  )
}

interface PropsDoControle {
  nome: string
  texto: string
  minimo: number
  maximo: number
  passo: number
  valor: number
  aoMudar: (valor: number) => void
}

function Controle({ nome, texto, minimo, maximo, passo, valor, aoMudar }: PropsDoControle) {
  const preenchido = limitar(((valor - minimo) / (maximo - minimo)) * 100, 0, 100)
  return (
    <label className={estilos.controle}>
      <span>
        {nome} <b>{texto}</b>
      </span>
      <input
        type="range"
        min={minimo}
        max={maximo}
        step={passo}
        value={valor}
        aria-label={nome}
        aria-valuetext={texto}
        style={{ '--preenchido': `${preenchido}%` } as CSSProperties}
        onChange={(evento) => aoMudar(Number(evento.target.value))}
      />
    </label>
  )
}
