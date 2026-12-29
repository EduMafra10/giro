import { chave, situacaoDaConta, situacaoDoCliente, tomDaSituacao } from '@/calculos/situacoes'
import { HOJE } from '@/dados/catalogo'
import { CLIENTES } from '@/dados/clientes'
import { CONTAS } from '@/dados/contas'
import { filialPorId } from '@/dados/filiais'
import { dataDeDezembro, haDias, numero, reais } from '@/lib/formato'
import { feitoAgora, quandoFez } from './apoio'
import type { Fichas } from './tipos'

const DIAS_PARA_ESFRIAR = 180

export const fichasDaGestao: Pick<Fichas, 'cliente' | 'conta'> = {
  cliente(id, { registros }) {
    const cliente = CLIENTES[Number(id)]
    if (!cliente) return null
    const filial = filialPorId(cliente.filialId)
    const chaveDoCliente = chave('cliente', cliente.id)
    const convidado = registros.situacoes[chaveDoCliente]
    const situacao = situacaoDoCliente(cliente, registros.situacoes)

    return {
      titulo: cliente.nome,
      legenda: `Cliente desde ${cliente.desde}, ${filial.nome}`,
      situacao,
      tom: tomDaSituacao(situacao),
      valor: reais(cliente.gastoTotal),
      filial,
      dados: [
        ['Carro atual', cliente.carro],
        ['Carros comprados', numero(cliente.carrosComprados)],
        ['Última visita', haDias(cliente.diasSemVisita)],
        ['Última nota', `${cliente.nota} de 10`],
      ],
      nota:
        cliente.diasSemVisita > DIAS_PARA_ESFRIAR
          ? `Está sem voltar há ${Math.round(cliente.diasSemVisita / 30)} meses. Um convite para revisão costuma trazer de volta.`
          : undefined,
      historico: [
        ...feitoAgora(convidado, 'Convite enviado'),
        quandoFez(cliente.diasSemVisita, 'Visita à oficina'),
        { texto: 'Primeira compra', quando: String(cliente.desde) },
      ],
      acoes: convidado
        ? []
        : [
            {
              nome: 'Convidar para revisão',
              principal: true,
              mudanca: { chave: chaveDoCliente, situacao: 'Convidado' },
              aviso: `Convite para ${cliente.nome}`,
            },
          ],
    }
  },

  conta(id, { registros }) {
    const conta = CONTAS[Number(id)]
    if (!conta) return null
    const filial = filialPorId(conta.filialId)
    const chaveDaConta = chave('conta', conta.id)
    const situacao = situacaoDaConta(conta, registros.situacoes)

    return {
      titulo: conta.nome,
      legenda: filial.nome,
      situacao,
      tom: tomDaSituacao(situacao),
      valor: reais(conta.valor),
      filial,
      dados: [
        ['Tipo', conta.tipo],
        ['Vencimento', dataDeDezembro(conta.dia)],
      ],
      historico: [
        ...feitoAgora(registros.situacoes[chaveDaConta], 'Marcada como paga'),
        quandoFez(HOJE - Math.min(3, conta.dia), 'Conta lançada'),
      ],
      acoes:
        situacao === 'Paga'
          ? []
          : [
              {
                nome: 'Marcar como paga',
                principal: true,
                mudanca: { chave: chaveDaConta, situacao: 'Paga' },
                aviso: `${conta.nome} de ${filial.nome} paga`,
              },
            ],
    }
  },
}
