import { describe, expect, it } from 'vitest'
import { usePainel } from '@/estado/painel'
import { VENDAS } from '@/dados/vendas'

const painel = () => usePainel.getState()

describe('painel', () => {
  it('registra a mudança e desfaz só a última', () => {
    painel().mudarSituacao('proposta:1', 'Aprovada', 'Proposta aprovada')
    painel().mudarPreco(3, 50_000, 'Preço reduzido')
    expect(painel().registros.atividades.map(({ texto }) => texto)).toEqual([
      'Preço reduzido',
      'Proposta aprovada',
    ])

    painel().desfazer()
    expect(painel().registros.precos).toEqual({})
    expect(painel().registros.situacoes).toEqual({ 'proposta:1': 'Aprovada' })
    expect(painel().aviso).toBeNull()
  })

  it('não faz nada ao desfazer sem aviso', () => {
    painel().mudarSituacao('conta:1', 'Paga', 'Conta paga')
    painel().fecharAviso()
    painel().desfazer()
    expect(painel().registros.situacoes).toEqual({ 'conta:1': 'Paga' })
  })

  it('salva os registros no navegador, mas não os filtros', () => {
    painel().registrarVenda(VENDAS[0], 'Venda registrada')
    painel().filtrar({ regiao: 'S' })
    const { state } = JSON.parse(localStorage.getItem('giro') ?? '{}')
    expect(state.registros.vendasNovas).toHaveLength(1)
    expect(state).not.toHaveProperty('filtros')
  })

  it('recomeça do zero', () => {
    painel().alternarCompromisso(2)
    painel().mudarSituacao('ordem:1', 'Pronta', 'OS pronta')
    painel().recomecar()
    expect(painel().registros).toMatchObject({ compromissos: [], situacoes: {}, atividades: [] })
  })
})
