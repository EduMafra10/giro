import { describe, expect, it } from 'vitest'
import { DIAS_PASSADOS, DIAS_UTEIS, HOJE, MODELOS } from '@/dados/catalogo'
import { CLIENTES } from '@/dados/clientes'
import { CONTAS } from '@/dados/contas'
import { ESTOQUE } from '@/dados/estoque'
import { FILIAIS, vendasDaFilial } from '@/dados/filiais'
import { AGENDAMENTOS, ESTOQUE_DE_PECAS, ORDENS } from '@/dados/oficina'
import { LIMITE_DE_DESCONTO, PROPOSTAS } from '@/dados/propostas'
import { VENDAS, VENDEDORES, vendedorPorId } from '@/dados/vendas'
import { somar } from '@/lib/formato'

const daFilial = <T extends { filialId: string }>(itens: T[], id: string) =>
  itens.filter((item) => item.filialId === id)

describe('registros de cada filial', () => {
  it.each(FILIAIS)('$nome fecha com os totais da rede', (filial) => {
    const vendas = daFilial(VENDAS, filial.id)
    const estoque = daFilial(ESTOQUE, filial.id)

    expect(vendas).toHaveLength(vendasDaFilial(filial))
    expect(vendas.filter((venda) => venda.novo)).toHaveLength(filial.novos)
    expect(estoque).toHaveLength(filial.estoque)
    expect(estoque.filter((carro) => carro.dias > 90)).toHaveLength(filial.faixasDeEstoque[3])
    expect(daFilial(AGENDAMENTOS, filial.id)).toHaveLength(filial.agendados)
    expect(daFilial(ORDENS, filial.id)).toHaveLength(filial.ordens)
    expect(somar(daFilial(VENDEDORES, filial.id), (vendedor) => vendedor.vendas)).toBe(vendas.length)
  })

  it('a soma das vendas é igual ao faturamento de veículos', () => {
    for (const filial of FILIAIS) {
      const total = somar(daFilial(VENDAS, filial.id), (venda) => venda.valor) / 1000
      expect(total / filial.meses[11].veiculos).toBeCloseTo(1, 2)
    }
  })

  it('os meses fecham: faturamento, impostos, custos, despesas e lucro', () => {
    for (const mes of FILIAIS.flatMap((filial) => [...filial.meses, ...filial.mesesAnoPassado])) {
      expect(mes.veiculos + mes.pecas + mes.servicos).toBeCloseTo(mes.bruto, 4)
      expect(mes.bruto - mes.impostos).toBeCloseTo(mes.liquido, 4)
      expect(mes.liquido - mes.custo).toBeCloseTo(mes.lucroBruto, 4)
      expect(mes.lucroBruto - mes.despesas).toBeCloseTo(mes.lucro, 4)
    }
  })
})

describe('regras do negócio', () => {
  it('filial só vende carro novo da própria marca', () => {
    for (const { filialId, modelo, novo } of VENDAS) {
      const filial = FILIAIS.find(({ id }) => id === filialId)
      if (novo) expect(MODELOS[modelo].marca).toBe(filial?.marca)
    }
  })

  it('o vendedor é da filial da venda', () => {
    for (const venda of VENDAS) {
      expect(vendedorPorId(venda.vendedorId).filialId).toBe(venda.filialId)
    }
  })

  it('as vendas ficam em dias úteis que já passaram', () => {
    const passados = DIAS_UTEIS.slice(0, DIAS_PASSADOS)
    expect(VENDAS.every((venda) => passados.includes(venda.dia) && venda.dia <= HOJE)).toBe(true)
  })

  it('só pede aprovação quem passou do limite de desconto', () => {
    for (const { precisaAprovar, desconto } of PROPOSTAS) {
      expect(desconto > LIMITE_DE_DESCONTO).toBe(precisaAprovar)
    }
  })

  it('números e códigos não se repetem', () => {
    const listas: (string | number)[][] = [
      VENDAS.map((venda) => venda.id),
      ESTOQUE.map((carro) => carro.codigo),
      PROPOSTAS.map((proposta) => proposta.numero),
      ORDENS.map((ordem) => ordem.numero),
      ESTOQUE_DE_PECAS.map((item) => `${item.filialId}-${item.nome}`),
      CLIENTES.map((cliente) => cliente.id),
      CONTAS.map((conta) => conta.id),
    ]
    for (const lista of listas) expect(new Set(lista).size).toBe(lista.length)
  })
})
