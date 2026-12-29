export interface Compromisso {
  dia: number
  titulo: string
  detalhe: string
  cor: 'cheia' | 'destaque' | 'alerta' | 'neutra'
}

export const COMPROMISSOS: Compromisso[] = [
  { dia: 16, titulo: 'Entrega de 12 Araí 4x4', detalhe: '09h30, Cuiabá', cor: 'cheia' },
  { dia: 17, titulo: 'Comitê de preços de seminovos', detalhe: '14h, por vídeo', cor: 'destaque' },
  { dia: 18, titulo: 'Auditoria do estoque parado', detalhe: '10h30, Rio de Janeiro', cor: 'alerta' },
  { dia: 21, titulo: 'Treino de financiamento', detalhe: '16h, 24 filiais por vídeo', cor: 'neutra' },
  { dia: 22, titulo: 'Fechamento das comissões', detalhe: '11h, por vídeo', cor: 'destaque' },
  { dia: 23, titulo: 'Última entrega antes do Natal', detalhe: '09h, 38 carros na rede', cor: 'cheia' },
  { dia: 28, titulo: 'Contagem de peças', detalhe: '08h, todas as oficinas', cor: 'neutra' },
  { dia: 29, titulo: 'Metas de janeiro', detalhe: '15h, com os gerentes', cor: 'destaque' },
]
