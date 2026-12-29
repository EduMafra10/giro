import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { modelosMaisVendidos } from '@/calculos/modelos'
import type { Rede } from '@/calculos/rede'
import { Botao } from '@/componentes/base/Botao'
import { Cartao } from '@/componentes/base/Cartao'
import { Etiqueta } from '@/componentes/base/Etiqueta'
import { dinheiro, limitar, numero, porcento } from '@/lib/formato'
import estilos from './VendasPorModelo.module.css'

const QUANTOS = 6

function distanciaDaMeta(ritmo: number) {
  const pontos = Math.round(ritmo * 100) - 100
  return pontos === 0 ? '0%' : `${pontos > 0 ? '+' : '−'}${Math.abs(pontos)}%`
}

export function VendasPorModelo({ rede }: { rede: Rede }) {
  const navegar = useNavigate()
  const modelos = useMemo(() => modelosMaisVendidos(rede, QUANTOS), [rede])
  const [escolhido, setEscolhido] = useState(2)
  const aberto = modelos.find((modelo) => modelo.indice === escolhido) ?? modelos[0]
  const noRitmo = aberto.ritmo >= 1

  return (
    <Cartao
      titulo="Vendas por modelo"
      legenda="Os seis mais vendidos e quanto da meta fecham"
      icone="carro"
      lado={
        <Botao tamanho="menor" onClick={() => navegar('/veiculos-novos')}>
          Ver todos
        </Botao>
      }
    >
      <div className={estilos.modelos}>
        {modelos.map((modelo) => (
          <button
            key={modelo.indice}
            type="button"
            className={estilos.modelo}
            aria-pressed={modelo === aberto}
            onClick={() => setEscolhido(modelo.indice)}
          >
            <b>{porcento(modelo.ritmo * 100)}</b>
            <em data-abaixo={Math.round(modelo.ritmo * 100) < 100 || undefined}>
              {distanciaDaMeta(modelo.ritmo)}
            </em>
            <span className={estilos.tubo}>
              <i style={{ height: `${limitar(modelo.ritmo / 1.2, 0.12, 1) * 100}%` }} />
            </span>
            <span className={estilos.nome}>{modelo.nome}</span>
            <strong>{numero(modelo.vendas)}</strong>
            <small>de {numero(modelo.meta)}</small>
          </button>
        ))}
        <div className={estilos.aberto} aria-live="polite">
          <Etiqueta tom={noRitmo ? 'bom' : 'critico'}>{noRitmo ? 'No ritmo' : 'Abaixo'}</Etiqueta>
          <strong>{numero(aberto.vendas)}</strong>
          <span>{aberto.nome} vendidos</span>
          <dl>
            <div>
              <dt>Meta</dt>
              <dd>{numero(aberto.meta)} carros</dd>
            </div>
            <div>
              <dt>Preço</dt>
              <dd>{dinheiro(aberto.preco)}</dd>
            </div>
            <div>
              <dt>No pátio</dt>
              <dd>{aberto.diasParaVender} dias</dd>
            </div>
          </dl>
        </div>
      </div>
    </Cartao>
  )
}
