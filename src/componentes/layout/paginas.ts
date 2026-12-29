import type { NomeDoIcone } from '@/componentes/base/Icone'

export interface ItemDoMenu {
  endereco: string
  nome: string
  icone: NomeDoIcone
}

export const INICIO: ItemDoMenu = { endereco: '/', nome: 'Visão geral', icone: 'painel' }

export const GRUPOS_DO_MENU: { nome: string; itens: ItemDoMenu[] }[] = [
  {
    nome: 'Vendas',
    itens: [
      { endereco: '/veiculos-novos', nome: 'Veículos novos', icone: 'carro' },
      { endereco: '/seminovos', nome: 'Seminovos', icone: 'troca' },
      { endereco: '/estoque', nome: 'Estoque', icone: 'garagem' },
      { endereco: '/propostas', nome: 'Propostas', icone: 'documento' },
      { endereco: '/clientes', nome: 'Clientes', icone: 'clientes' },
    ],
  },
  {
    nome: 'Oficina',
    itens: [
      { endereco: '/agendamentos', nome: 'Agendamentos', icone: 'calendario' },
      { endereco: '/ordens-de-servico', nome: 'Ordens de serviço', icone: 'chave' },
      { endereco: '/pecas', nome: 'Peças', icone: 'caixa' },
    ],
  },
  {
    nome: 'Gestão',
    itens: [
      { endereco: '/financeiro', nome: 'Financeiro', icone: 'dinheiro' },
      { endereco: '/vendedores', nome: 'Vendedores', icone: 'medalha' },
    ],
  },
]

export const ATALHOS_DO_CELULAR: ItemDoMenu[] = [
  { endereco: '/', nome: 'Início', icone: 'painel' },
  { endereco: '/veiculos-novos', nome: 'Vendas', icone: 'carro' },
  { endereco: '/estoque', nome: 'Estoque', icone: 'garagem' },
  { endereco: '/agendamentos', nome: 'Oficina', icone: 'calendario' },
]
