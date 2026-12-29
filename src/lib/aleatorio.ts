export type Sorteio = () => number

/** Gerador com semente: a mesma semente produz sempre os mesmos dados. */
export const criarSorteio =
  (semente: number): Sorteio =>
  () => {
    semente = (semente + 0x6d2b79f5) | 0
    let t = Math.imul(semente ^ (semente >>> 15), 1 | semente)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

/** Variação fixa entre -0,5 e 0,5 para um par de índices. */
export const variacaoFixa = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return x - Math.floor(x) - 0.5
}

export const inteiro = (sorteio: Sorteio, limite: number) => Math.floor(sorteio() * limite)

export const escolher = <T>(sorteio: Sorteio, lista: readonly T[]): T => lista[inteiro(sorteio, lista.length)]

export function escolherComPeso<T>(sorteio: Sorteio, opcoes: readonly (readonly [T, number])[]): T {
  let resto = sorteio() * opcoes.reduce((total, [, peso]) => total + peso, 0)
  for (const [valor, peso] of opcoes) {
    resto -= peso
    if (resto <= 0) return valor
  }
  return opcoes[opcoes.length - 1][0]
}

export function embaralhar<T>(sorteio: Sorteio, lista: T[]): T[] {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = inteiro(sorteio, i + 1)
    ;[lista[i], lista[j]] = [lista[j], lista[i]]
  }
  return lista
}

/** Divide um total inteiro pelos pesos sem perder nenhuma unidade. */
export function dividir(total: number, pesos: number[]): number[] {
  const somaDosPesos = pesos.reduce((a, b) => a + b, 0)
  const exatos = pesos.map((peso) => (peso / somaDosPesos) * total)
  const partes = exatos.map(Math.floor)
  let falta = total - partes.reduce((a, b) => a + b, 0)
  exatos
    .map((exato, i) => ({ resto: exato - partes[i], i }))
    .sort((a, b) => b.resto - a.resto)
    .forEach(({ i }) => {
      if (falta-- > 0) partes[i]++
    })
  return partes
}

/** [2, 1] vira [0, 0, 1]. */
export const repetirIndices = (quantidades: number[]) =>
  quantidades.flatMap((quantidade, indice) => Array<number>(quantidade).fill(indice))
