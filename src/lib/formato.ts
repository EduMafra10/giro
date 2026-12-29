import { AGORA, HOJE, MESES } from '@/dados/catalogo'

const MENOS = '−'
const ESPACO = '\u00a0'

export const numero = (valor: number, casas = 0) =>
  valor
    .toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })
    .replace('-', MENOS)

/** Recebe milhares de reais e devolve "R$ 99,1 mi" ou "R$ 217 mil". */
export function dinheiro(milhares: number) {
  const absoluto = Math.abs(milhares)
  const sinal = milhares < -0.5 ? MENOS : ''
  if (absoluto < 1000) return `${sinal}R$${ESPACO}${numero(absoluto)}${ESPACO}mil`
  const casas = absoluto >= 1e5 ? 0 : absoluto >= 1e4 ? 1 : 2
  return `${sinal}R$${ESPACO}${numero(absoluto / 1000, casas)}${ESPACO}mi`
}

export const reais = (valor: number) => `R$${ESPACO}${numero(Math.round(valor))}`

export const porcento = (valor: number, casas = 0) => `${numero(valor, casas)}%`

export function variacao(atual: number, anterior: number) {
  const valor = anterior ? (atual / anterior - 1) * 100 : 0
  if (Math.abs(valor) < 0.05) return '0%'
  return `${valor > 0 ? '+' : MENOS}${numero(Math.abs(valor), 1)}%`
}

export const plural = (quantidade: number, um: string, varios: string) =>
  `${numero(quantidade)} ${quantidade === 1 ? um : varios}`

export const hora = (minutos: number) =>
  `${String(Math.floor(minutos / 60)).padStart(2, '0')}h${String(minutos % 60).padStart(2, '0')}`

const DIAS_DA_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

/** Dia da semana de um dia de dezembro de 2026. */
export const diaDaSemana = (dia: number) => DIAS_DA_SEMANA[(dia + 1) % 7]

export const dataDeDezembro = (dia: number) => `${diaDaSemana(dia)}, ${dia}/12`

export const quandoVendeu = (dia: number, minuto: number) =>
  dia === HOJE ? `hoje, ${hora(minuto)}` : dataDeDezembro(dia)

export function haDias(dias: number) {
  const data = new Date(Date.UTC(2026, 11, HOJE) - dias * 86_400_000)
  const ano = data.getUTCFullYear()
  return `${data.getUTCDate()} de ${MESES[data.getUTCMonth()]}${ano < 2026 ? ` de ${ano}` : ''}`
}

export const haMinutos = (minutos: number) =>
  minutos > 59 ? `há ${Math.floor(minutos / 60)}${ESPACO}h` : `há ${minutos}${ESPACO}min`

export function tempoDesde(momento: number, agora = Date.now()) {
  const minutos = Math.floor((agora - momento) / 60_000)
  if (minutos < 1) return 'agora'
  if (minutos < 1440) return haMinutos(minutos)
  const dias = Math.floor(minutos / 1440)
  return dias === 1 ? 'ontem' : `há ${dias} dias`
}

export const HOJE_AGORA = `hoje, ${hora(AGORA)}`

export const semAcento = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export const iniciais = (nome: string) =>
  nome
    .split(' ')
    .map((parte) => parte[0])
    .slice(0, 2)
    .join('')

export const limitar = (valor: number, minimo: number, maximo: number) =>
  Math.min(maximo, Math.max(minimo, valor))

export const somar = <T>(lista: readonly T[], valor: (item: T) => number) =>
  lista.reduce((total, item) => total + valor(item), 0)
