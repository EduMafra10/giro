import { DEZEMBRO, ESTADOS, NOVEMBRO } from '@/dados/catalogo'
import { FILIAIS } from '@/dados/filiais'
import mapa from '@/dados/mapa.json'
import type { Filial, Regiao } from '@/dados/tipos'
import { numero, porcento } from '@/lib/formato'
import { METRICAS, type Leitura, type Metrica } from './metricas'
import { resumir } from './resultados'

type Ponto = [x: number, y: number]
type Limites = [esquerda: number, topo: number, direita: number, base: number]

interface DesenhoDoEstado {
  forma: string
  centro: Ponto
  limites: Limites
}

export const DESENHOS = mapa.estados as unknown as Record<string, DesenhoDoEstado>
export const UFS = Object.keys(ESTADOS)

const { K, X0, top: TOPO } = mapa.projecao
const RADIANO = Math.PI / 180

/** Projeção de Mercator, a mesma usada para gerar os contornos dos estados. */
export function projetar(latitude: number, longitude: number): Ponto {
  const y = Math.log(Math.tan(Math.PI / 4 + (latitude * RADIANO) / 2)) / RADIANO
  return [(longitude - X0) * K, (TOPO - y) * K]
}

function desprojetar([x, y]: Ponto) {
  const latitude = Math.atan(Math.exp((TOPO - y / K) * RADIANO)) / RADIANO
  return { latitude: latitude * 2 - 90, longitude: x / K + X0 }
}

export interface Enquadramento {
  x: number
  y: number
  escala: number
}

const BRASIL: Limites = [262, 198, 1296, 1262]
const FOLGA = { topo: 14, lados: 18, base: 14 }
const ESCALA_MAXIMA = 3.2

/** Posiciona o Brasil, uma região ou um estado dentro da área disponível. */
export function enquadrar(
  { largura, altura }: { largura: number; altura: number },
  regiao: Regiao | null,
  uf: string | null,
): Enquadramento {
  const daRegiao = UFS.filter((estado) => ESTADOS[estado].regiao === regiao)
  const alvos = uf ? [DESENHOS[uf].limites] : regiao ? daRegiao.map((e) => DESENHOS[e].limites) : [BRASIL]
  const esquerda = Math.min(...alvos.map((limites) => limites[0]))
  const topo = Math.min(...alvos.map((limites) => limites[1]))
  const direita = Math.max(...alvos.map((limites) => limites[2]))
  const base = Math.max(...alvos.map((limites) => limites[3]))

  const espacoX = Math.max(80, largura - FOLGA.lados * 2)
  const espacoY = Math.max(80, altura - FOLGA.topo - FOLGA.base)
  const respiro = uf ? 0.86 : regiao ? 0.94 : 1
  const escala = Math.min(espacoX / (direita - esquerda), espacoY / (base - topo), ESCALA_MAXIMA) * respiro

  return {
    escala,
    x: FOLGA.lados + (espacoX - (direita - esquerda) * escala) / 2 - esquerda * escala,
    y: FOLGA.topo + (espacoY - (base - topo) * escala) / 2 - topo * escala,
  }
}

export const posicionar = ([x, y]: Ponto, enquadramento: Enquadramento): Ponto => [
  x * enquadramento.escala + enquadramento.x,
  y * enquadramento.escala + enquadramento.y,
]

const CURVAS_DA_ESTRADA = 1.28

export function filialMaisProxima(uf: string) {
  const [x, y] = DESENHOS[uf].centro
  const distancia = (filial: Filial) => {
    const [fx, fy] = projetar(filial.latitude, filial.longitude)
    return Math.hypot(fx - x, fy - y)
  }
  const filial = FILIAIS.reduce((perto, outra) => (distancia(outra) < distancia(perto) ? outra : perto))
  const centro = desprojetar([x, y])
  const norteSul = (centro.latitude - filial.latitude) * RADIANO
  const lesteOeste =
    (centro.longitude - filial.longitude) *
    RADIANO *
    Math.cos(((filial.latitude + centro.latitude) / 2) * RADIANO)
  const km = Math.round((Math.hypot(norteSul, lesteOeste) * 6371 * CURVAS_DA_ESTRADA) / 10) * 10
  return { filial, km }
}

export const estadosSemFilial = UFS.filter((uf) => ESTADOS[uf].contatosSemFilial).sort(
  (a, b) => (ESTADOS[b].contatosSemFilial ?? 0) - (ESTADOS[a].contatosSemFilial ?? 0),
)

export interface ValorDoEstado {
  valor: number
  diferenca: number
  /** De 0 (menor) a 5 (maior). */
  nivel: number
}

export function valoresPorEstado(
  filiais: Filial[],
  metrica: Metrica,
  vendidos: (filial: Filial) => number,
): Record<string, ValorDoEstado> {
  const { valor: ler, acumulaNoMes, comparar } = METRICAS[metrica]
  const valores = UFS.flatMap((uf) => {
    const daqui = filiais.filter((filial) => filial.uf === uf)
    if (!daqui.length) return []
    const dezembro = resumir(daqui, DEZEMBRO)
    const valor = ler({ ...dezembro, vendas: daqui.reduce((total, filial) => total + vendidos(filial), 0) })
    const novembro = ler(resumir(daqui, NOVEMBRO)) * (acumulaNoMes ? 0.5 : 1)
    const diferenca = comparar === 'diferenca' ? valor - novembro : (valor / novembro - 1) * 100
    return [{ uf, valor, diferenca }]
  }).sort((a, b) => a.valor - b.valor)

  return Object.fromEntries(
    valores.map(({ uf, valor, diferenca }, i) => [
      uf,
      { valor, diferenca, nivel: Math.floor((i / valores.length) * 6) },
    ]),
  )
}

export function corDaDiferenca(diferenca: number) {
  if (diferenca < -3) return 'queda-forte'
  if (diferenca < -0.3) return 'queda'
  if (diferenca <= 0.3) return 'estavel'
  return diferenca < 4 ? 'alta' : 'alta-forte'
}

function textoDaDiferenca(diferenca: number, metrica: Metrica) {
  const sinal = diferenca >= 0 ? '+' : '−'
  const absoluto = Math.abs(diferenca)
  if (metrica === 'margem') return `${sinal}${numero(absoluto, 1)} p.p.`
  return METRICAS[metrica].comparar === 'diferenca'
    ? `${sinal}${numero(absoluto)}`
    : `${sinal}${porcento(absoluto, 1)}`
}

export function dicaDoEstado(uf: string, dados: ValorDoEstado | undefined, metrica: Metrica) {
  const { contatosSemFilial } = ESTADOS[uf]
  if (dados) {
    const { formatar, legenda } = METRICAS[metrica]
    return [
      `${formatar(dados.valor)} ${legenda}`,
      `${textoDaDiferenca(dados.diferenca, metrica)} sobre novembro`,
    ]
  }
  if (contatosSemFilial) return ['Sem filial', `${contatosSemFilial} contatos no mês`]
  return ['Fora do filtro', 'troque a região ou a marca']
}

export function corDoEstado(uf: string, dados: ValorDoEstado | undefined, leitura: Leitura) {
  if (leitura === 'expansao') {
    return ESTADOS[uf].contatosSemFilial ? 'var(--mapa-expansao)' : 'var(--mapa-vazio)'
  }
  if (!dados) return 'var(--mapa-vazio)'
  return leitura === 'comparar' ? `var(--${corDaDiferenca(dados.diferenca)})` : `var(--mapa-${dados.nivel})`
}
