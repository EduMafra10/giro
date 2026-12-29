import { criarSorteio, escolherComPeso, inteiro } from '@/lib/aleatorio'
import { CORES, MODELOS, modelosDaMarca, PRECO_MEDIO } from './catalogo'
import { FILIAIS } from './filiais'
import type { Carro } from './tipos'

/** Preços de vitrine: 57.490, 128.990... */
export const precoDeVitrine = (valor: number) => Math.max(1, Math.round(valor / 500)) * 500 - 10

function gerarEstoque(): Carro[] {
  const sorteio = criarSorteio(77)
  const carros: Omit<Carro, 'id' | 'codigo'>[] = []

  for (const filial of FILIAIS) {
    const modelos = modelosDaMarca(filial.marca).map(
      ({ indice, dados }) => [indice, dados.participacao] as [number, number],
    )
    filial.faixasDeEstoque.forEach((quantidade, faixa) => {
      for (let k = 0; k < quantidade; k++) {
        const veioDeTroca = sorteio() < 0.13
        const novo = !veioDeTroca && sorteio() < 0.62
        const modelo = veioDeTroca ? inteiro(sorteio, MODELOS.length) : escolherComPeso(sorteio, modelos)
        const { marca, fatorPreco } = MODELOS[modelo]
        const ano = novo ? 2026 + (sorteio() < 0.5 ? 1 : 0) : 2018 + inteiro(sorteio, 8)
        const km = novo ? 0 : Math.round(((2026 - ano) * 11 + 3 + sorteio() * 14) * 10) * 100
        const cor = escolherComPeso(sorteio, CORES)
        const dias = faixa === 3 ? 91 + inteiro(sorteio, 43) : 1 + faixa * 30 + inteiro(sorteio, 30)
        const base = novo
          ? PRECO_MEDIO[marca].novo * (0.98 + sorteio() * 0.06)
          : PRECO_MEDIO[marca].seminovo * (0.68 + (ano - 2018) * 0.085)
        carros.push({
          filialId: filial.id,
          modelo,
          ano,
          novo,
          km,
          cor,
          dias,
          preco: precoDeVitrine(base * fatorPreco * 1000),
          visitas: inteiro(sorteio, 9),
        })
      }
    })
  }

  return carros
    .sort((a, b) => b.dias - a.dias)
    .map((carro, id) => ({ ...carro, id, codigo: `${carro.filialId.toUpperCase()}-${2041 + id * 7}` }))
}

export const ESTOQUE = gerarEstoque()
