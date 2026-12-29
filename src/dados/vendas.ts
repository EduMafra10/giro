import { criarSorteio, dividir, embaralhar, escolherComPeso, inteiro, repetirIndices } from '@/lib/aleatorio'
import { diaDaSemana, somar } from '@/lib/formato'
import {
  CORES,
  DIAS_PASSADOS,
  DIAS_UTEIS,
  HOJE,
  modelosDaMarca,
  ORIGENS,
  PAGAMENTOS,
  PRECO_MEDIO,
} from './catalogo'
import { FILIAIS, vendasDaFilial } from './filiais'
import { nomeDePessoa, NOMES, SOBRENOMES } from './pessoas'
import type { Filial, Venda, Vendedor } from './tipos'

const VENDEDORES_POR_FILIAL = 4
const DIVISAO_DAS_VENDAS = [0.32, 0.27, 0.23, 0.18]
const DIVISAO_DA_META = [0.29, 0.26, 0.24, 0.21]

export const VENDEDORES: Vendedor[] = FILIAIS.flatMap((filial, i) =>
  dividir(vendasDaFilial(filial), DIVISAO_DAS_VENDAS).map((vendas, j) => {
    const id = i * VENDEDORES_POR_FILIAL + j
    return {
      id,
      nome: `${NOMES[(id * 5) % 48]} ${SOBRENOMES[(id * 11 + (i > 11 ? 7 : 0)) % 48]}`,
      filialId: filial.id,
      vendas,
      meta: Math.max(1, Math.round(filial.meta * DIVISAO_DA_META[j])),
      desde: 2014 + ((i * 7 + j * 5) % 12),
    }
  }),
)

export const vendedorPorId = (id: number) => VENDEDORES[id]
export const vendedoresDaFilial = (filialId: string) => VENDEDORES.filter((v) => v.filialId === filialId)

const MOVIMENTO: Record<string, number> = { seg: 0.85, ter: 0.92, qua: 0.96, qui: 1, sex: 1.08, sáb: 1.42 }
const VESPERAS = [24, 31]

export const PESO_DO_DIA = DIAS_UTEIS.map((dia) => {
  if (dia === HOJE) return 0.56
  if (VESPERAS.includes(dia)) return 0.5
  return MOVIMENTO[diaDaSemana(dia)]
})

const DIAS_COM_VENDA = DIAS_UTEIS.slice(0, DIAS_PASSADOS).map(
  (dia, i) => [dia, PESO_DO_DIA[i]] as [number, number],
)

type Rascunho = Pick<Venda, 'novo' | 'modelo' | 'ano' | 'km' | 'valor'>

/** Ajusta os preços para a soma bater com o faturamento da filial. */
function ajustarValores(carros: Rascunho[], total: number) {
  const fator = total / somar(carros, (carro) => carro.valor)
  carros.forEach((carro) => (carro.valor = Math.round(carro.valor * fator * 10) * 100))
}

function sortearCarros(filial: Filial, sorteio: () => number): Rascunho[] {
  const modelos = modelosDaMarca(filial.marca)
  const participacoes = modelos.map(({ dados }) => dados.participacao)
  const preco = PRECO_MEDIO[filial.marca]
  const indicesNovos = repetirIndices(dividir(filial.novos, participacoes))
  const indicesSeminovos = repetirIndices(dividir(filial.seminovos, participacoes))

  const novos = indicesNovos.map((k): Rascunho => {
    const ano = 2027 - (sorteio() < 0.55 ? 1 : 0)
    const valor = preco.novo * modelos[k].dados.fatorPreco * (0.96 + sorteio() * 0.08)
    return { novo: true, modelo: modelos[k].indice, ano, km: 0, valor }
  })
  const seminovos = indicesSeminovos.map((k): Rascunho => {
    const ano = 2019 + inteiro(sorteio, 7)
    const km = Math.round(((2026 - ano) * 11 + sorteio() * 14) * 10) * 100
    const valor =
      preco.seminovo * modelos[k].dados.fatorPreco * (0.7 + (ano - 2019) * 0.09) * (0.95 + sorteio() * 0.1)
    return { novo: false, modelo: modelos[k].indice, ano, km, valor }
  })

  ajustarValores(novos, filial.novos * preco.novo)
  ajustarValores(seminovos, filial.seminovos * preco.seminovo)
  return [...novos, ...seminovos]
}

const PRIMEIRO_NUMERO = 48210

function gerarVendas(): Venda[] {
  const sorteio = criarSorteio(2026)
  const vendas = FILIAIS.flatMap((filial, i) => {
    const equipe = VENDEDORES.slice(i * VENDEDORES_POR_FILIAL, (i + 1) * VENDEDORES_POR_FILIAL)
    const quemVendeu = embaralhar(sorteio, repetirIndices(equipe.map((v) => v.vendas)))
    return embaralhar(sorteio, sortearCarros(filial, sorteio)).map((carro, k): Venda => {
      const dia = escolherComPeso(sorteio, DIAS_COM_VENDA)
      return {
        ...carro,
        id: 0,
        filialId: filial.id,
        vendedorId: equipe[quemVendeu[k]].id,
        cor: escolherComPeso(sorteio, CORES),
        cliente: nomeDePessoa(sorteio),
        pagamento: escolherComPeso(sorteio, PAGAMENTOS),
        origem: escolherComPeso(sorteio, ORIGENS),
        dia,
        minuto: 495 + inteiro(sorteio, dia === HOJE ? 355 : 600),
        diasNegociando: 3 + inteiro(sorteio, 24),
      }
    })
  })
  return vendas
    .sort((a, b) => a.dia - b.dia || a.minuto - b.minuto)
    .map((venda, i) => ({ ...venda, id: PRIMEIRO_NUMERO + i }))
    .reverse()
}

export const VENDAS = gerarVendas()
export const PROXIMO_NUMERO_DE_VENDA = PRIMEIRO_NUMERO + VENDAS.length
