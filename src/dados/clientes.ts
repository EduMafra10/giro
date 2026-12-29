import { criarSorteio, inteiro } from '@/lib/aleatorio'
import { FILIAIS } from './filiais'
import { carroDoCliente } from './oficina'
import { nomeDePessoa } from './pessoas'
import type { Cliente } from './tipos'

const CLIENTES_POR_FILIAL = 20

function gerarClientes(): Cliente[] {
  const sorteio = criarSorteio(1203)
  return FILIAIS.flatMap((filial) =>
    Array.from({ length: CLIENTES_POR_FILIAL }, (): Cliente => {
      const diasSemVisita = Math.floor(Math.pow(sorteio(), 1.7) * 520)
      const desde = 2015 + inteiro(sorteio, 12)
      const anos = 2027 - desde
      return {
        id: 0,
        filialId: filial.id,
        diasSemVisita,
        desde,
        nome: nomeDePessoa(sorteio),
        carro: carroDoCliente(sorteio, filial),
        carrosComprados: 1 + Math.floor((sorteio() * anos) / 3),
        gastoTotal: Math.round((1.2 + sorteio() * 9) * anos * 0.8 * 10) * 100,
        nota: Math.min(10, Math.max(3, Math.round(filial.satisfacao / 10 + sorteio() * 4 - 1.6))),
      }
    }),
  )
    .sort((a, b) => a.diasSemVisita - b.diasSemVisita)
    .map((cliente, id) => ({ ...cliente, id }))
}

export const CLIENTES = gerarClientes()
