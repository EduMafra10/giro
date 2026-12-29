import { CONTATOS_POR_VENDA, ETAPAS_DO_FUNIL } from '@/calculos/funil'
import type { Rede } from '@/calculos/rede'
import { Cartao } from '@/componentes/base/Cartao'
import { BarrasHorizontais } from '@/componentes/graficos/BarrasHorizontais'
import { PAGAMENTOS } from '@/dados/catalogo'
import { numero, porcento } from '@/lib/formato'
import estilos from './FormasDePagamento.module.css'

export function FormasDePagamento({ rede }: { rede: Rede }) {
  const barras = PAGAMENTOS.map(([nome]): [string, number] => [
    nome,
    rede.vendas.filter((venda) => venda.pagamento === nome).length,
  ]).sort((a, b) => b[1] - a[1])

  return (
    <Cartao titulo="Como o cliente pagou" legenda="Carros vendidos no mês">
      <BarrasHorizontais
        esticar
        barras={barras}
        formatar={(carros) => `${numero(carros)}, ${porcento((carros / rede.vendas.length) * 100)}`}
      />
    </Cartao>
  )
}

export function DoContatoAVenda({ rede }: { rede: Rede }) {
  return (
    <Cartao
      titulo="Do contato à venda"
      legenda={`${porcento(100 / CONTATOS_POR_VENDA, 1)} dos contatos viram venda`}
    >
      <ul className={estilos.funil}>
        {ETAPAS_DO_FUNIL.map(({ nome, porVenda }, i) => (
          <li key={nome}>
            <span>{nome}</span>
            <i
              style={{
                width: `${(porVenda / CONTATOS_POR_VENDA) * 100}%`,
                opacity: 0.3 + i * 0.175,
              }}
            />
            <b>{numero(Math.round(rede.resumo.vendas * porVenda))}</b>
          </li>
        ))}
      </ul>
    </Cartao>
  )
}
