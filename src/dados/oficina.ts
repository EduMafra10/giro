import { criarSorteio, embaralhar, escolher, escolherComPeso, inteiro, type Sorteio } from '@/lib/aleatorio'
import { AGORA, MODELOS, modelosDaMarca, PECAS, SERVICOS, SETOR_DO_SERVICO } from './catalogo'
import { FILIAIS, vendasDaFilial } from './filiais'
import { nomeDePessoa } from './pessoas'
import type {
  Agendamento,
  Filial,
  ItemDePeca,
  OrdemDeServico,
  SituacaoAgendamento,
  SituacaoOrdem,
} from './tipos'

const MOVIMENTO_POR_HORA = [6, 5, 4, 3, 1, 2, 3, 3, 2, 1].map((peso, i) => [i + 8, peso] as [number, number])
const SERVICOS_POR_PESO = SERVICOS.flatMap((servico) => Array(servico.peso).fill(servico) as typeof SERVICOS)

export function carroDoCliente(sorteio: Sorteio, filial: Filial) {
  const modelo =
    sorteio() < 0.9
      ? escolherComPeso(
          sorteio,
          modelosDaMarca(filial.marca).map(({ indice, dados }) => [indice, dados.participacao] as const),
        )
      : inteiro(sorteio, MODELOS.length)
  return `${MODELOS[modelo].nome} ${2020 + inteiro(sorteio, 7)}`
}

const ATENDIMENTO_EM_CURSO = AGORA - 60
const PROXIMOS_40_MINUTOS = AGORA + 40

function situacaoDoHorario(minuto: number, sorte: number): SituacaoAgendamento {
  if (minuto < ATENDIMENTO_EM_CURSO) return sorte < 0.94 ? 'Concluído' : 'Faltou'
  if (minuto < AGORA) return 'Em atendimento'
  if (minuto < PROXIMOS_40_MINUTOS && sorte < 0.3) return 'Já chegou'
  return sorte < 0.86 ? 'Confirmado' : 'Sem confirmação'
}

function gerarAgendamentos(): Agendamento[] {
  const sorteio = criarSorteio(909)
  return FILIAIS.flatMap((filial) =>
    Array.from({ length: filial.agendados }, (): Agendamento => {
      const minuto = escolherComPeso(sorteio, MOVIMENTO_POR_HORA) * 60 + inteiro(sorteio, 4) * 15
      const servico = escolher(sorteio, SERVICOS_POR_PESO)
      const sorte = sorteio()
      return {
        id: 0,
        filialId: filial.id,
        minuto,
        servico,
        cliente: nomeDePessoa(sorteio),
        carro: carroDoCliente(sorteio, filial),
        situacao: situacaoDoHorario(minuto, sorte),
        canal: sorte < 0.7 ? 'WhatsApp' : 'Telefone',
      }
    }),
  )
    .sort((a, b) => Number(a.minuto < AGORA) - Number(b.minuto < AGORA) || a.minuto - b.minuto)
    .map((agendamento, id) => ({ ...agendamento, id }))
}

const ANDAMENTO: [SituacaoOrdem, number][] = [
  ['Na fila', 22],
  ['Em execução', 44],
  ['Esperando peça', 15],
  ['Pronta', 19],
]

function gerarOrdens(): OrdemDeServico[] {
  const sorteio = criarSorteio(4120)
  const ordens = FILIAIS.flatMap((filial) => {
    const mecanicos = Array.from({ length: 4 }, () => nomeDePessoa(sorteio))
    return Array.from({ length: filial.ordens }, (): OrdemDeServico => {
      const servico = escolher(sorteio, SERVICOS_POR_PESO)
      const atrasada = sorteio() < 0.08
      const dias = atrasada ? 3 + inteiro(sorteio, 5) : inteiro(sorteio, 3)
      return {
        id: 0,
        numero: 0,
        filialId: filial.id,
        servico,
        dias,
        cliente: nomeDePessoa(sorteio),
        carro: carroDoCliente(sorteio, filial),
        setor: SETOR_DO_SERVICO[servico.tipo],
        mecanico: escolher(sorteio, mecanicos),
        situacao: atrasada ? 'Atrasada' : escolherComPeso(sorteio, ANDAMENTO),
        valor: Math.round((servico.preco * (0.9 + sorteio() * 0.35)) / 10) * 10,
      }
    })
  })
  return embaralhar(sorteio, ordens).map((ordem, id) => ({ ...ordem, id, numero: 41208 + id }))
}

function gerarPecas(): ItemDePeca[] {
  const sorteio = criarSorteio(555)
  return FILIAIS.flatMap((filial) =>
    PECAS.map((peca): ItemDePeca => {
      const minimo = Math.max(1, Math.round(peca.minimo * (0.7 + vendasDaFilial(filial) / 50)))
      const sorte = sorteio()
      const cobertura =
        sorte < 0.035 ? sorteio() * 0.38 : sorte < 0.12 ? 0.42 + sorteio() * 0.5 : 1.05 + sorteio() * 1.7
      return {
        id: 0,
        filialId: filial.id,
        nome: peca.nome,
        categoria: peca.categoria,
        preco: peca.preco,
        quantidade: Math.round(minimo * cobertura),
        minimo,
        diasParaChegar: 1 + inteiro(sorteio, 6),
        vendePorSemana: 2 + sorteio() * 8,
      }
    }),
  )
    .sort((a, b) => a.quantidade / a.minimo - b.quantidade / b.minimo)
    .map((item, id) => ({ ...item, id }))
}

export const AGENDAMENTOS = gerarAgendamentos()
export const ORDENS = gerarOrdens()
export const ESTOQUE_DE_PECAS = gerarPecas()
