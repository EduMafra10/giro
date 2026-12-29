import { describe, expect, it } from 'vitest'
import { contarSituacoes, organizar } from '@/componentes/tabela/organizar'
import type { Linha } from '@/paginas/listas/tipos'

const linhas: Linha[] = Array.from({ length: 30 }, (_, i) => ({
  chave: String(i),
  celulas: [`Carro ${i}`],
  ordens: [`Carro ${i}`, i],
  situacao: i % 3 === 0 ? 'Parado' : 'Girando',
  tom: 'neutro',
  textoDeBusca: `carro ${i}`,
}))
const pedido = { busca: '', situacao: null, ordenacao: null, pagina: 0 }

describe('organizar', () => {
  it('separa em páginas de 12', () => {
    expect(organizar(linhas, pedido)).toMatchObject({ total: 30, paginas: 3, atual: 0 })
    expect(organizar(linhas, { ...pedido, pagina: 2 }).visiveis).toHaveLength(6)
  })

  it('volta para a última página que existe', () => {
    expect(organizar(linhas, { ...pedido, situacao: 'Parado', pagina: 9 })).toMatchObject({
      total: 10,
      atual: 0,
    })
  })

  it('ordena números como números', () => {
    const { visiveis } = organizar(linhas, { ...pedido, ordenacao: { coluna: 1, decrescente: true } })
    expect(visiveis.slice(0, 3).map((linha) => linha.chave)).toEqual(['29', '28', '27'])
  })

  it('junta busca e situação', () => {
    const { visiveis } = organizar(linhas, { ...pedido, busca: ' CARRO 1', situacao: 'Parado' })
    expect(visiveis.map((linha) => linha.chave)).toEqual(['12', '15', '18'])
  })

  it('conta as situações da maior para a menor', () => {
    expect(contarSituacoes(linhas)).toEqual([
      ['Girando', 20],
      ['Parado', 10],
    ])
  })
})
