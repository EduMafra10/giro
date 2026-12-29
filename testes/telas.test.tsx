import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { App } from '@/App'
import { PAGINAS } from '@/paginas/listas'

const abrir = (endereco = '/') => {
  render(
    <MemoryRouter initialEntries={[endereco]}>
      <App />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

describe('visão geral', () => {
  it('mostra os indicadores da rede', async () => {
    abrir()
    const vendas = await screen.findByRole('link', { name: /Vendas.*49% da meta/ })
    expect(vendas).toHaveTextContent('721')
    expect(screen.getByRole('link', { name: /1\.075.*carros nos pátios/ })).toBeInTheDocument()
    expect(screen.getByText('Eduardo Mafra')).toBeInTheDocument()
  })

  it('filtra pela região', async () => {
    const usuario = abrir()
    await usuario.click(await screen.findByRole('button', { name: /^Sul\s?6 filiais/ }))
    expect(screen.getByText('Dezembro de 2026, 6 filiais no Sul')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(screen.getByText('Dezembro de 2026, 24 filiais no Brasil')).toBeInTheDocument()
  })

  it('aprova uma proposta e desfaz', async () => {
    const usuario = abrir()
    const cartao = await screen.findByRole('region', { name: 'Propostas para aprovar' })
    const [primeira] = within(cartao).getAllByRole('button', { name: /^Aprovar proposta/ })
    const nome = primeira.getAttribute('aria-label') ?? ''

    await usuario.click(primeira)
    expect(within(cartao).queryByRole('button', { name: nome })).not.toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Desfazer' }))
    expect(within(cartao).getByRole('button', { name: nome })).toBeInTheDocument()
  })

  it('exige o cliente e registra a venda', async () => {
    const usuario = abrir()
    await usuario.click(await screen.findByRole('button', { name: 'Registrar venda' }))
    const janela = screen.getByRole('dialog', { name: 'Registrar venda' })
    const salvar = within(janela).getByRole('button', { name: 'Registrar venda' })

    await usuario.click(salvar)
    expect(within(janela).getByLabelText('Cliente')).toBeInvalid()

    await usuario.type(within(janela).getByLabelText('Cliente'), 'Pessoa de Teste')
    await usuario.click(salvar)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Vendas.*722/ })).toBeInTheDocument()
    expect(screen.getByText('Pessoa de Teste')).toBeInTheDocument()
  })
})

describe('páginas de lista', () => {
  it.each(Object.keys(PAGINAS))('/%s abre com indicadores e tabela', async (pagina) => {
    abrir(`/${pagina}`)
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.getAllByRole('row').length).toBeGreaterThan(8)
    expect(document.body.textContent).not.toMatch(/NaN|undefined|Infinity/)
  })

  it.each(['/nada', '/constructor'])('%s volta para a visão geral', async (endereco) => {
    abrir(endereco)
    expect(await screen.findByRole('heading', { level: 1, name: 'Grupo Marambá' })).toBeInTheDocument()
  })

  it('busca na lista de carros', async () => {
    const usuario = abrir('/estoque')
    const busca = await screen.findByRole('searchbox', { name: 'Buscar na lista' })
    await usuario.type(busca, 'MAO-2041')
    expect(screen.getAllByRole('row')).toHaveLength(2)
    await usuario.type(busca, 'zzz')
    expect(screen.getByText(/Nada encontrado/)).toBeInTheDocument()
  })

  it('abre a lista e a situação que estão no endereço', async () => {
    abrir('/financeiro?lista=contas-a-pagar&situacao=Vence+hoje')
    expect(await screen.findByRole('button', { name: 'Contas a pagar', pressed: true })).toBeInTheDocument()
    const linhas = screen.getAllByRole('row').slice(1)
    expect(linhas).toHaveLength(5)
    for (const linha of linhas) expect(linha).toHaveTextContent('Vence hoje')
  })
})

describe('fichas', () => {
  it('abre pelo endereço, muda o preço e desfaz', async () => {
    const usuario = abrir('/estoque?ficha=carro:3')
    const ficha = await screen.findByRole('dialog')
    await usuario.click(within(ficha).getByRole('button', { name: /^Baixar 3%/ }))
    expect(within(ficha).getByText('Preço reduzido por Eduardo Mafra')).toBeInTheDocument()
    await usuario.click(within(ficha).getByRole('button', { name: 'Desfazer' }))
    expect(within(ficha).queryByText('Preço reduzido por Eduardo Mafra')).not.toBeInTheDocument()
  })

  it.each(['carro:99999', 'nada:1', 'constructor:1', 'venda:'])(
    'ignora a ficha inválida %s',
    async (ficha) => {
      abrir(`/estoque?ficha=${ficha}`)
      expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    },
  )
})
