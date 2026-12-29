import { criarSorteio, escolherComPeso, inteiro } from '@/lib/aleatorio'
import { MODELOS, modelosDaMarca, ORIGENS, PAGAMENTOS, PRECO_MEDIO } from './catalogo'
import { FILIAIS, vendasDaFilial } from './filiais'
import { nomeDePessoa } from './pessoas'
import type { EtapaProposta, Proposta } from './tipos'

export const LIMITE_DE_DESCONTO = 4

const ETAPAS: [EtapaProposta, number][] = [
  ['Em análise', 40],
  ['Negociação', 36],
  ['Pronta para fechar', 24],
]

function gerarPropostas(): Proposta[] {
  const sorteio = criarSorteio(314)
  const propostas = FILIAIS.flatMap((filial, i) => {
    const vendas = vendasDaFilial(filial)
    const paraAprovar = vendas > 34 ? 2 : 1
    const modelos = modelosDaMarca(filial.marca).map(
      ({ indice, dados }) => [indice, dados.participacao] as [number, number],
    )
    return Array.from({ length: Math.round(vendas * 0.76) }, (_, k): Proposta => {
      const novo = sorteio() < 0.62
      const modelo = escolherComPeso(sorteio, modelos)
      const precisaAprovar = k < paraAprovar
      const preco = PRECO_MEDIO[filial.marca][novo ? 'novo' : 'seminovo']
      return {
        id: 0,
        numero: 0,
        filialId: filial.id,
        novo,
        modelo,
        precisaAprovar,
        cliente: nomeDePessoa(sorteio),
        valor: Math.round(preco * MODELOS[modelo].fatorPreco * (0.94 + sorteio() * 0.12)),
        desconto: precisaAprovar ? 4.5 + Math.round(sorteio() * 7) / 2 : Math.round(sorteio() * 8) / 2,
        etapa: escolherComPeso(sorteio, ETAPAS),
        dias: precisaAprovar ? 0 : inteiro(sorteio, 12),
        minutosEsperando: 6 + inteiro(sorteio, 300),
        vendedorId: i * 4 + inteiro(sorteio, 4),
        origem: escolherComPeso(sorteio, ORIGENS),
        pagamento: escolherComPeso(sorteio, PAGAMENTOS),
        carroNaTroca: sorteio() < 0.46,
      }
    })
  })
  return propostas
    .sort(
      (a, b) =>
        Number(b.precisaAprovar) - Number(a.precisaAprovar) ||
        (a.precisaAprovar ? a.minutosEsperando - b.minutosEsperando : a.dias - b.dias),
    )
    .map((proposta, id) => ({ ...proposta, id, numero: 7300 + ((id * 37) % 997) }))
}

export const PROPOSTAS = gerarPropostas()
