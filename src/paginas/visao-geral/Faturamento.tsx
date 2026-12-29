import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import type { Rede } from '@/calculos/rede'
import { seriePorMes } from '@/calculos/resultados'
import { Botao } from '@/componentes/base/Botao'
import { Cartao } from '@/componentes/base/Cartao'
import { BarrasMensais } from '@/componentes/graficos/BarrasMensais'
import { Rosca } from '@/componentes/graficos/Rosca'
import { PRECO_MEDIO } from '@/dados/catalogo'
import { dinheiro, numero, porcento, somar } from '@/lib/formato'
import estilos from './Faturamento.module.css'

export function FaturamentoPorMes({ rede }: { rede: Rede }) {
  const pontos = useMemo(() => seriePorMes(rede.filiais, (resumo) => resumo.bruto), [rede.filiais])
  return <BarrasMensais titulo="Faturamento por mês" pontos={pontos} formatar={dinheiro} />
}

export function OrigemDoFaturamento({ rede }: { rede: Rede }) {
  const { filiais, resumo } = rede
  const novos = somar(filiais, (filial) => filial.novos * PRECO_MEDIO[filial.marca].novo)
  const seminovos = somar(filiais, (filial) => filial.seminovos * PRECO_MEDIO[filial.marca].seminovo)
  return (
    <Cartao titulo="De onde vem o faturamento">
      <Rosca
        rotulo="Divisão do faturamento"
        valor={dinheiro(resumo.bruto)}
        legenda="no mês"
        formatar={porcento}
        fatias={[
          { nome: 'Novos', valor: novos, cor: 'var(--dado-1)' },
          { nome: 'Seminovos', valor: seminovos, cor: 'var(--dado-2)' },
          { nome: 'Peças', valor: resumo.pecas, cor: 'var(--laranja)' },
          { nome: 'Serviços', valor: resumo.servicos, cor: 'var(--roxo)' },
        ]}
      />
    </Cartao>
  )
}

const FAIXAS = [
  { nome: 'Até 30 dias', cor: 'var(--dado-2)' },
  { nome: '31 a 60', cor: 'var(--dado-1)' },
  { nome: '61 a 90', cor: 'var(--roxo)' },
  { nome: 'Mais de 90', cor: 'var(--laranja)' },
]

export function TempoNoPatio({ rede }: { rede: Rede }) {
  const navegar = useNavigate()
  const faixas = FAIXAS.map((faixa, i) => ({
    ...faixa,
    carros: somar(rede.filiais, (filial) => filial.faixasDeEstoque[i]),
  }))

  return (
    <Cartao
      titulo="Tempo no pátio"
      legenda={`Média de ${numero(rede.diasNoPatio)} dias`}
      lado={
        <Botao tamanho="menor" onClick={() => navegar('/estoque')}>
          Ver estoque
        </Botao>
      }
    >
      <div className={estilos.faixas} aria-hidden="true">
        {faixas.map(({ nome, cor, carros }) => (
          <i key={nome} style={{ flex: Math.max(1, carros), background: cor }} />
        ))}
      </div>
      <dl className={estilos.legenda}>
        {faixas.map(({ nome, cor, carros }) => (
          <div key={nome}>
            <i style={{ background: cor }} />
            <dt>{nome}</dt>
            <dd>{numero(carros)}</dd>
          </div>
        ))}
      </dl>
    </Cartao>
  )
}
