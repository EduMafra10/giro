import { criarSorteio, embaralhar, inteiro } from '@/lib/aleatorio'
import { CONTAS_FIXAS, HOJE } from './catalogo'
import { FILIAIS, vendasDaFilial } from './filiais'
import type { Conta, SituacaoConta } from './tipos'

const URGENCIA: SituacaoConta[] = ['Atrasada', 'Vence hoje', 'Agendada', 'Paga']

function gerarContas(): Conta[] {
  const sorteio = criarSorteio(86)
  return FILIAIS.flatMap((filial) =>
    embaralhar(sorteio, [...CONTAS_FIXAS])
      .slice(0, 4)
      .map(({ nome, tipo, base }): Conta => {
        const dia = 6 + inteiro(sorteio, 24)
        const valor = Math.round(((base * vendasDaFilial(filial)) / 30) * (0.8 + sorteio() * 0.4)) * 1000
        const situacao: SituacaoConta =
          dia < HOJE ? (sorteio() < 0.93 ? 'Paga' : 'Atrasada') : dia === HOJE ? 'Vence hoje' : 'Agendada'
        return { id: 0, filialId: filial.id, nome, tipo, dia, valor, situacao }
      }),
  )
    .sort((a, b) => URGENCIA.indexOf(a.situacao) - URGENCIA.indexOf(b.situacao) || a.dia - b.dia)
    .map((conta, id) => ({ ...conta, id }))
}

export const CONTAS = gerarContas()
