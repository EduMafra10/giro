import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { equipeNoMes } from '@/calculos/equipe'
import type { Rede } from '@/calculos/rede'
import { Botao } from '@/componentes/base/Botao'
import { Cartao } from '@/componentes/base/Cartao'
import { ListaDePessoas } from '@/componentes/base/ListaDePessoas'
import { HOJE, MODELOS } from '@/dados/catalogo'
import { filialPorId } from '@/dados/filiais'
import { useNavegacao } from '@/estado/useNavegacao'
import { hora, numero, plural, porcento, reais } from '@/lib/formato'

export function UltimasVendas({ rede }: { rede: Rede }) {
  const navegar = useNavigate()
  const { ir } = useNavegacao()
  const hoje = rede.vendas.filter((venda) => venda.dia === HOJE).length

  return (
    <Cartao
      titulo="Últimas vendas"
      legenda={`${numero(hoje)} hoje, ${numero(rede.vendas.length)} no mês`}
      lado={
        <Botao tamanho="menor" onClick={() => navegar('/veiculos-novos')}>
          Ver todas
        </Botao>
      }
    >
      <ListaDePessoas
        pessoas={rede.vendas.slice(0, 6).map((venda) => ({
          chave: venda.id,
          nome: venda.cliente,
          detalhe: `${MODELOS[venda.modelo].nome}, ${filialPorId(venda.filialId).nome}`,
          valor: reais(venda.valor),
          nota: venda.registradaEm ? 'agora' : venda.dia === HOJE ? hora(venda.minuto) : `dia ${venda.dia}`,
          abrir: () => ir({ ficha: 'venda', id: venda.id }),
        }))}
      />
    </Cartao>
  )
}

export function MelhoresVendedores({ rede }: { rede: Rede }) {
  const navegar = useNavigate()
  const { ir } = useNavegacao()
  const equipe = useMemo(() => equipeNoMes(rede.vendas, rede.filiais), [rede])

  return (
    <Cartao
      titulo="Melhores vendedores"
      legenda={`${equipe.length} na equipe`}
      lado={
        <Botao tamanho="menor" onClick={() => navegar('/vendedores')}>
          Ver todos
        </Botao>
      }
    >
      <ListaDePessoas
        pessoas={equipe.slice(0, 5).map(({ id, nome, filialId, vendidos, ritmo }) => ({
          chave: id,
          nome,
          detalhe: filialPorId(filialId).nome,
          valor: plural(vendidos, 'carro', 'carros'),
          nota: `${porcento(ritmo * 100)} da meta`,
          abrir: () => ir({ ficha: 'vendedor', id }),
        }))}
      />
    </Cartao>
  )
}
