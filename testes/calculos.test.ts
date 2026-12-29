import { describe, expect, it } from 'vitest'
import { buscarNaRede } from '@/calculos/busca'
import { vendasPorDia } from '@/calculos/dias'
import { enquadrar, filialMaisProxima, posicionar, projetar } from '@/calculos/mapa'
import { montarRede, noPeriodo, SEM_FILTROS } from '@/calculos/rede'
import { seriePorMes } from '@/calculos/resultados'
import { limitesDaSimulacao, simularFimDoMes } from '@/calculos/simulacao'
import { FILIAIS } from '@/dados/filiais'
import type { Venda } from '@/dados/tipos'
import { VENDAS } from '@/dados/vendas'
import { dinheiro, haDias, numero, semAcento, somar, variacao } from '@/lib/formato'

const brasil = montarRede(SEM_FILTROS, [])
const vendaNova: Venda = { ...VENDAS[0], id: 99999, valor: 100_000, registradaEm: 1 }

describe('montarRede', () => {
  it('sem filtros mostra a rede inteira', () => {
    expect(brasil.escopo).toBe('Brasil')
    expect(brasil.filiais).toHaveLength(24)
    expect(brasil.resumo.vendas).toBe(721)
    expect(brasil.meta).toBe(1457)
    expect(brasil.estoque).toHaveLength(1075)
    expect(dinheiro(brasil.resumo.bruto)).toBe('R$\u00a099,1\u00a0mi')
  })

  it('as regiões somam o Brasil', () => {
    const regioes = (['N', 'NE', 'CO', 'SE', 'S'] as const).map((regiao) =>
      montarRede({ ...SEM_FILTROS, regiao }, []),
    )
    expect(somar(regioes, (rede) => rede.resumo.vendas)).toBe(brasil.resumo.vendas)
    expect(somar(regioes, (rede) => rede.resumo.lucro)).toBeCloseTo(brasil.resumo.lucro, 4)
    expect(somar(regioes, (rede) => rede.estoque.length)).toBe(brasil.estoque.length)
  })

  it('filtra por estado e por filial', () => {
    const minas = montarRede({ ...SEM_FILTROS, uf: 'MG' }, [])
    expect(minas.filiais.map((filial) => filial.nome)).toEqual(['Belo Horizonte', 'Uberlândia'])
    const filial = montarRede({ ...SEM_FILTROS, uf: 'MG', filialId: 'udi' }, [])
    expect(filial.escopo).toBe('Uberlândia')
  })

  it('estado sem filial mantém os números do Brasil', () => {
    expect(montarRede({ ...SEM_FILTROS, uf: 'MA' }, []).filiais).toHaveLength(24)
  })

  it('uma venda nova soma no resultado e tira um carro do estoque', () => {
    const rede = montarRede(SEM_FILTROS, [vendaNova])
    expect(rede.resumo.vendas).toBe(722)
    expect(rede.resumo.bruto - brasil.resumo.bruto).toBeCloseTo(100, 6)
    expect(rede.estoque).toHaveLength(1074)
    expect(rede.vendas[0]).toBe(vendaNova)

    const { resumo } = rede
    expect(resumo.liquido - resumo.custo).toBeCloseTo(resumo.lucroBruto, 4)
    expect(resumo.lucroBruto - resumo.despesas).toBeCloseTo(resumo.lucro, 4)
  })

  it('separa hoje, semana e mês', () => {
    expect(noPeriodo(brasil, 'hoje').vendas).toBe(28)
    expect(noPeriodo(brasil, 'semana').vendas).toBe(86)
    expect(noPeriodo(brasil, 'mes').vendas).toBe(721)
  })
})

describe('séries', () => {
  it('projeta dezembro só para o que acumula no mês', () => {
    const vendas = seriePorMes(FILIAIS, (mes) => mes.vendas)
    const parados = seriePorMes(FILIAIS, (mes) => mes.parados, false)
    expect(vendas[11]).toMatchObject({ projecao: true, valor: 1442 })
    expect(parados[11].projecao).toBe(false)
  })

  it('os dias que já passaram somam as vendas do mês', () => {
    const dias = vendasPorDia(brasil)
    expect(dias).toHaveLength(26)
    expect(somar(dias, (dia) => (dia.previsao ? 0 : dia.total))).toBe(721)
  })
})

describe('simulação do fim do mês', () => {
  const { ritmoAtual, descontoAtual } = limitesDaSimulacao(brasil)

  it('no ritmo atual repete a projeção', () => {
    const simulado = simularFimDoMes(brasil, ritmoAtual, descontoAtual)
    expect(simulado.vendas).toBe(brasil.projecao)
    expect(simulado.diaDaMeta).toBeNull()
    expect(simulado.lucro / (brasil.resumo.lucro * 2)).toBeCloseTo(1, 2)
  })

  it('no ritmo necessário a meta sai', () => {
    const { ritmoNecessario } = simularFimDoMes(brasil, ritmoAtual, descontoAtual)
    const simulado = simularFimDoMes(brasil, ritmoNecessario, descontoAtual)
    expect(simulado.vendas).toBeGreaterThanOrEqual(brasil.meta)
    expect(simulado.diaDaMeta).toBe(31)
  })

  it('desconto maior diminui o lucro', () => {
    const menos = simularFimDoMes(brasil, 60, 1)
    const mais = simularFimDoMes(brasil, 60, 6)
    expect(mais.lucro).toBeLessThan(menos.lucro)
    expect(mais.vendas).toBe(menos.vendas)
  })
})

describe('mapa', () => {
  it('mantém todas as filiais dentro da tela', () => {
    const tamanho = { largura: 600, altura: 500 }
    const enquadramento = enquadrar(tamanho, null, null)
    for (const filial of FILIAIS) {
      const [x, y] = posicionar(projetar(filial.latitude, filial.longitude), enquadramento)
      expect(x).toBeGreaterThan(0)
      expect(x).toBeLessThan(tamanho.largura)
      expect(y).toBeGreaterThan(0)
      expect(y).toBeLessThan(tamanho.altura)
    }
  })

  it('encontra a filial mais próxima de um estado sem loja', () => {
    expect(filialMaisProxima('PB').filial.nome).toBe('Natal')
    expect(filialMaisProxima('PB').km).toBeGreaterThan(100)
  })
})

describe('busca', () => {
  it('ignora acentos e maiúsculas', () => {
    expect(buscarNaRede('GOIANIA', [])?.[0].nome).toBe('Goiânia')
  })

  it('espera duas letras e avisa quando não acha', () => {
    expect(buscarNaRede('a', [])).toBeNull()
    expect(buscarNaRede('zzzz', [])).toEqual([])
  })

  it('encontra um cliente que acabou de comprar', () => {
    const achados = buscarNaRede('pessoa de teste', [{ ...vendaNova, cliente: 'Pessoa de Teste' }])
    expect(achados?.[0].destino).toEqual({ ficha: 'venda', id: 99999 })
  })
})

describe('formatos', () => {
  it('escreve números, dinheiro e datas em português', () => {
    expect(numero(1075)).toBe('1.075')
    expect(numero(-2.5, 1)).toBe('−2,5')
    expect(dinheiro(217)).toBe('R$\u00a0217\u00a0mil')
    expect(dinheiro(-75_300)).toBe('−R$\u00a075,3\u00a0mi')
    expect(variacao(103.4, 100)).toBe('+3,4%')
    expect(variacao(100, 100)).toBe('0%')
    expect(haDias(0)).toBe('15 de dez')
    expect(haDias(365)).toBe('15 de dez de 2025')
    expect(semAcento('São João')).toBe('sao joao')
  })
})
