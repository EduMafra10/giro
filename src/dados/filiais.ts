import { limitar } from '@/lib/formato'
import { variacaoFixa } from '@/lib/aleatorio'
import { DEZEMBRO, ESTADOS, MESES, PRECO_MEDIO } from './catalogo'
import type { Filial, Marca, Resultado } from './tipos'

type Linha = [
  id: string,
  nome: string,
  uf: string,
  marca: Marca,
  gerente: string,
  vendas: number,
  parteSeminovos: number,
  ritmo: number,
  estoque: number,
  diasNoPatio: number,
  margemBruta: number,
  satisfacao: number,
  latitude: number,
  longitude: number,
]

const REDE: Linha[] = [
  ['mao', 'Manaus', 'AM', 'Lume', 'Iara Benevides', 28, 0.42, 0.97, 44, 39, 15.6, 73, -3.12, -60.02],
  ['bel', 'Belém', 'PA', 'Tarso', 'Raul Tavernard', 24, 0.38, 0.9, 43, 46, 14.9, 70, -1.45, -48.49],
  ['pvh', 'Porto Velho', 'RO', 'Araí', 'Célia Maffei', 14, 0.4, 1.06, 19, 27, 17.2, 79, -8.76, -63.9],
  ['pmw', 'Palmas', 'TO', 'Araí', 'Dário Quintela', 12, 0.45, 1.12, 15, 24, 17.8, 82, -10.18, -48.33],
  ['for', 'Fortaleza', 'CE', 'Lume', 'Lúcia Holanda', 36, 0.44, 1.03, 52, 33, 16.1, 76, -3.73, -38.54],
  ['rec', 'Recife', 'PE', 'Tarso', 'Heitor Cabral', 33, 0.36, 0.94, 55, 41, 15.2, 72, -8.05, -34.95],
  ['ssa', 'Salvador', 'BA', 'Lume', 'Neide Bonfim', 31, 0.47, 0.83, 66, 57, 13.9, 66, -12.97, -38.48],
  ['nat', 'Natal', 'RN', 'Tarso', 'Aldo Seabra', 16, 0.4, 1.0, 24, 34, 16.4, 78, -5.8, -35.25],
  ['bsb', 'Brasília', 'DF', 'Tarso', 'Marta Lins', 41, 0.33, 1.08, 50, 29, 17.0, 81, -15.79, -47.88],
  ['gyn', 'Goiânia', 'GO', 'Araí', 'Tales Rezende', 38, 0.37, 1.14, 43, 23, 18.1, 84, -16.68, -49.26],
  ['cgb', 'Cuiabá', 'MT', 'Araí', 'Joana Arruda', 34, 0.35, 1.17, 35, 21, 18.5, 85, -15.6, -56.1],
  ['cgr', 'Campo Grande', 'MS', 'Araí', 'Nilo Barbosa', 22, 0.41, 1.04, 28, 28, 17.3, 80, -20.45, -54.62],
  [
    'bhz',
    'Belo Horizonte',
    'MG',
    'Lume',
    'Ester Valadares',
    44,
    0.45,
    0.96,
    69,
    40,
    15.5,
    74,
    -19.92,
    -43.94,
  ],
  ['udi', 'Uberlândia', 'MG', 'Araí', 'Ciro Paes', 21, 0.4, 1.07, 26, 27, 17.4, 81, -18.92, -48.28],
  ['vix', 'Vitória', 'ES', 'Tarso', 'Olga Zanotti', 19, 0.39, 0.99, 29, 35, 16.2, 77, -20.32, -40.34],
  ['rio', 'Rio de Janeiro', 'RJ', 'Tarso', 'Edgar Vianna', 39, 0.41, 0.79, 88, 64, 13.2, 63, -22.9, -43.3],
  ['cpq', 'Campinas', 'SP', 'Lume', 'Regina Toledo', 52, 0.42, 1.05, 66, 31, 16.6, 79, -22.91, -47.06],
  ['rao', 'Ribeirão Preto', 'SP', 'Araí', 'Lauro Junqueira', 35, 0.36, 1.1, 41, 25, 17.9, 83, -21.18, -47.81],
  ['cwb', 'Curitiba', 'PR', 'Tarso', 'Vera Stolz', 42, 0.38, 1.05, 51, 36, 16.8, 78, -25.43, -49.27],
  ['ldb', 'Londrina', 'PR', 'Lume', 'Caio Brandt', 26, 0.43, 0.97, 38, 34, 15.9, 75, -23.31, -51.16],
  ['joi', 'Joinville', 'SC', 'Lume', 'Marina Vogt', 30, 0.4, 1.06, 38, 31, 16.2, 80, -26.3, -48.85],
  ['fln', 'Florianópolis', 'SC', 'Tarso', 'Ivo Santiago', 23, 0.37, 0.91, 44, 46, 15.1, 71, -27.6, -48.58],
  ['poa', 'Porto Alegre', 'RS', 'Lume', 'Nestor Paiva', 40, 0.44, 0.85, 80, 55, 14.1, 66, -30.03, -51.2],
  ['cxj', 'Caxias do Sul', 'RS', 'Tarso', 'Paola Bertin', 21, 0.39, 1.01, 31, 35, 16.6, 77, -29.17, -51.18],
]

const SAZONALIDADE = [0.8, 0.82, 0.95, 0.92, 0.96, 0.95, 0.99, 1.01, 0.98, 1.02, 1.0]
export const IMPOSTOS_SOBRE_VENDAS = 0.092

function calcularResultado(
  { veiculos, pecas, servicos }: Pick<Resultado, 'veiculos' | 'pecas' | 'servicos'>,
  margemBruta: number,
  pesoDasDespesas: number,
) {
  const bruto = veiculos + pecas + servicos
  const impostos = bruto * IMPOSTOS_SOBRE_VENDAS
  const liquido = bruto - impostos
  const lucroBruto = (liquido * margemBruta) / 100
  const despesas = lucroBruto * pesoDasDespesas
  return {
    veiculos,
    pecas,
    servicos,
    bruto,
    impostos,
    liquido,
    lucroBruto,
    despesas,
    custo: liquido - lucroBruto,
    lucro: lucroBruto - despesas,
  }
}

function anoPassado(resultado: Resultado, tendencia: number, i: number, mes: number): Resultado {
  const fator = (mes === DEZEMBRO ? 2 : 1) / (1.068 + tendencia * 0.8 + variacaoFixa(i + 9, mes) * 0.05)
  const antes = Object.fromEntries(
    Object.entries(resultado).map(([campo, valor]) => [campo, valor * fator]),
  ) as unknown as Resultado
  const lucro = antes.lucro * 0.94
  return {
    ...antes,
    lucro,
    despesas: antes.lucroBruto - lucro,
    vendas: Math.round(antes.vendas),
    novos: Math.round(antes.novos),
    parados: Math.round(resultado.parados * (1.02 + variacaoFixa(i, mes + 20) * 0.3)),
    clientes: Math.round(resultado.clientes * (0.925 - tendencia * 0.2)),
  }
}

function montarFilial(linha: Linha, i: number): Filial {
  const [id, nome, uf, marca, gerente, vendas, parteSeminovos, ritmo, estoque, diasNoPatio] = linha
  const [, , , , , , , , , , margemBruta, satisfacao, latitude, longitude] = linha
  const seminovos = Math.round(vendas * parteSeminovos)
  const novos = vendas - seminovos
  const projecao = vendas * 2
  const meta = Math.round(projecao / ritmo)
  const preco = PRECO_MEDIO[marca]
  const ticket = (novos * preco.novo + seminovos * preco.seminovo) / vendas

  const parados = Math.max(0, Math.round((estoque * (diasNoPatio - 20)) / 260))
  const de61a90 = Math.round(estoque * limitar((diasNoPatio - 10) / 220, 0.03, 0.3))
  const de31a60 = Math.round(estoque * limitar(diasNoPatio / 130, 0.1, 0.36))

  const pesoDasDespesas = limitar(0.98 - (ritmo - 0.8) * 0.75 + (diasNoPatio - 35) * 0.004, 0.62, 1.05)
  const tendencia = limitar((ritmo - 0.98) * 0.7, -0.12, 0.13)
  const pecas = vendas * (13 + variacaoFixa(i, 1) * 3)
  const servicos = vendas * (11.8 + variacaoFixa(i, 2) * 3)
  const vagas = Math.round(vendas * 0.78)
  const ocupacao = limitar(0.55 + satisfacao / 400 + variacaoFixa(i, 3) * 0.3, 0.45, 0.98)
  const agendados = Math.round(vagas * ocupacao)
  const clientes = Math.round(vendas * 205 * (1 + variacaoFixa(i, 4) * 0.2))

  const meses = MESES.map((_, mes): Resultado => {
    const ultimo = mes === DEZEMBRO
    const vendasDoMes = ultimo
      ? vendas
      : Math.round(
          projecao *
            0.97 *
            SAZONALIDADE[mes] *
            (1 + (tendencia * (mes - 11)) / 5) *
            (1 + variacaoFixa(i + 1, mes) * 0.09),
        )
    const oficina = ultimo ? 1 : 1.95 + variacaoFixa(i, mes) * 0.15
    const margem = ultimo
      ? margemBruta
      : margemBruta - tendencia * (11 - mes) * 0.8 + variacaoFixa(i + 3, mes) * 0.5
    return {
      vendas: vendasDoMes,
      novos: Math.round((vendasDoMes * novos) / vendas),
      ...calcularResultado(
        { veiculos: vendasDoMes * ticket, pecas: pecas * oficina, servicos: servicos * oficina },
        margem,
        pesoDasDespesas + tendencia * (11 - mes) * 0.02,
      ),
      parados: ultimo ? parados : Math.max(0, Math.round(parados * (1 + tendencia * (11 - mes) * 0.9))),
      clientes: Math.round(clientes * (1 - (11 - mes) * (0.007 + tendencia * 0.03))),
    }
  })

  return {
    id,
    nome,
    uf,
    marca,
    gerente,
    novos,
    seminovos,
    meta,
    estoque,
    diasNoPatio,
    satisfacao,
    latitude,
    longitude,
    vagas,
    agendados,
    meses,
    regiao: ESTADOS[uf].regiao,
    ritmo: projecao / meta,
    faixasDeEstoque: [estoque - de31a60 - de61a90 - parados, de31a60, de61a90, parados],
    ordens: Math.round(agendados * 1.35),
    mesesAnoPassado: meses.map((resultado, mes) => anoPassado(resultado, tendencia, i, mes)),
  }
}

export const FILIAIS = REDE.map(montarFilial)

const porId = new Map(FILIAIS.map((filial) => [filial.id, filial]))

export function filialPorId(id: string): Filial {
  const filial = porId.get(id)
  if (!filial) throw new Error(`Filial desconhecida: ${id}`)
  return filial
}

export const vendasDaFilial = (filial: Filial) => filial.novos + filial.seminovos
