import { DIAS_PASSADOS, DIAS_UTEIS } from '@/dados/catalogo'
import { IMPOSTOS_SOBRE_VENDAS } from '@/dados/filiais'
import { PROPOSTAS } from '@/dados/propostas'
import { limitar, somar } from '@/lib/formato'
import type { Rede } from './rede'

const DIAS_RESTANTES = DIAS_UTEIS.length - DIAS_PASSADOS
const PARTE_FIXA_DAS_DESPESAS = 0.75
const DEPOIS_DOS_IMPOSTOS = 1 - IMPOSTOS_SOBRE_VENDAS

const meioPonto = (valor: number) => Math.round(valor * 2) / 2

export function limitesDaSimulacao(rede: Rede) {
  const ritmoAtual = rede.resumo.vendas / DIAS_PASSADOS
  const ids = new Set(rede.filiais.map((filial) => filial.id))
  const propostas = PROPOSTAS.filter((proposta) => ids.has(proposta.filialId))
  return {
    ritmoAtual,
    minimo: Math.max(0.5, Math.round(ritmoAtual * 0.4)),
    maximo: Math.ceil(ritmoAtual * 2),
    passo: ritmoAtual > 20 ? 1 : 0.5,
    descontoAtual: meioPonto(somar(propostas, (proposta) => proposta.desconto) / propostas.length),
  }
}

export function simularFimDoMes(rede: Rede, carrosPorDia: number, desconto: number) {
  const { resumo, meta } = rede
  const { descontoAtual } = limitesDaSimulacao(rede)
  const vendas = Math.round(resumo.vendas + carrosPorDia * DIAS_RESTANTES)
  const bruto = (resumo.bruto / resumo.vendas) * vendas

  const lucroBruto = (vendas * resumo.lucroBruto) / resumo.vendas
  const descontoExtra =
    ((desconto - descontoAtual) / 100) * resumo.ticket * DEPOIS_DOS_IMPOSTOS * carrosPorDia * DIAS_RESTANTES
  const despesasDoMes = resumo.despesas * 2
  const despesas =
    despesasDoMes * PARTE_FIXA_DAS_DESPESAS +
    (despesasDoMes * (1 - PARTE_FIXA_DAS_DESPESAS) * vendas) / (resumo.vendas * 2)
  const lucro = lucroBruto - descontoExtra - despesas

  const diasAteAMeta = Math.ceil((meta - resumo.vendas) / carrosPorDia)
  return {
    vendas,
    bruto,
    lucro,
    margem: (lucro / (bruto * DEPOIS_DOS_IMPOSTOS)) * 100,
    parteDaMeta: vendas / meta,
    diaDaMeta:
      diasAteAMeta <= DIAS_RESTANTES ? DIAS_UTEIS[DIAS_PASSADOS - 1 + Math.max(1, diasAteAMeta)] : null,
    ritmoNecessario: Math.ceil(((meta - resumo.vendas) / DIAS_RESTANTES) * 2) / 2,
  }
}

export const limitarRitmo = (rede: Rede, valor: number) => {
  const { minimo, maximo } = limitesDaSimulacao(rede)
  return limitar(valor, minimo, maximo)
}
