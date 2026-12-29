import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Leitura, Metrica } from '@/calculos/metricas'
import { SEM_FILTROS, type Filtros, type Periodo } from '@/calculos/rede'
import type { Precos, Situacoes } from '@/calculos/situacoes'
import type { Venda } from '@/dados/tipos'

export type Paleta = 'showroom' | 'metalico' | 'noturno'
export type Janela = 'venda' | 'simular' | null

export interface Atividade {
  texto: string
  em: number
}

/** Tudo o que o usuário mudou. Fica salvo no navegador. */
export interface Registros {
  vendasNovas: Venda[]
  situacoes: Situacoes
  precos: Precos
  atividades: Atividade[]
  compromissos: number[]
  notificacoesLidas: boolean
}

const REGISTROS_VAZIOS: Registros = {
  vendasNovas: [],
  situacoes: {},
  precos: {},
  atividades: [],
  compromissos: [],
  notificacoesLidas: false,
}

interface Aviso {
  id: number
  texto: string
  antes: Registros
}

interface Painel {
  paleta: Paleta
  registros: Registros
  filtros: Filtros
  periodo: Periodo
  metrica: Metrica
  leitura: Leitura
  menuAberto: boolean
  janela: Janela
  aviso: Aviso | null

  trocarPaleta: (paleta: Paleta) => void
  filtrar: (filtros: Partial<Filtros>) => void
  limparFiltros: () => void
  definir: (dados: Partial<Pick<Painel, 'periodo' | 'metrica' | 'leitura' | 'menuAberto' | 'janela'>>) => void

  registrarVenda: (venda: Venda, texto: string) => void
  mudarSituacao: (chave: string, situacao: string, texto: string) => void
  mudarPreco: (carroId: number, preco: number, texto: string) => void
  alternarCompromisso: (indice: number) => void
  lerNotificacoes: () => void
  desfazer: () => void
  fecharAviso: () => void
  recomecar: () => void
}

let proximoAviso = 0

export const usePainel = create<Painel>()(
  persist(
    (set) => {
      const alterar = (texto: string, mudar: (registros: Registros) => Partial<Registros>) =>
        set(({ registros }) => ({
          registros: {
            ...registros,
            ...mudar(registros),
            atividades: [{ texto, em: Date.now() }, ...registros.atividades].slice(0, 50),
          },
          aviso: { id: ++proximoAviso, texto, antes: registros },
        }))

      return {
        paleta: 'showroom',
        registros: REGISTROS_VAZIOS,
        filtros: SEM_FILTROS,
        periodo: 'mes',
        metrica: 'vendas',
        leitura: 'agora',
        menuAberto: false,
        janela: null,
        aviso: null,

        trocarPaleta: (paleta) => set({ paleta }),
        filtrar: (filtros) => set((painel) => ({ filtros: { ...painel.filtros, ...filtros } })),
        limparFiltros: () => set({ filtros: SEM_FILTROS, leitura: 'agora' }),
        definir: (dados) => set(dados),

        registrarVenda: (venda, texto) =>
          alterar(texto, ({ vendasNovas }) => ({ vendasNovas: [venda, ...vendasNovas] })),
        mudarSituacao: (chave, situacao, texto) =>
          alterar(texto, ({ situacoes }) => ({ situacoes: { ...situacoes, [chave]: situacao } })),
        mudarPreco: (carroId, preco, texto) =>
          alterar(texto, ({ precos }) => ({ precos: { ...precos, [carroId]: preco } })),
        alternarCompromisso: (indice) =>
          set(({ registros }) => ({
            registros: {
              ...registros,
              compromissos: registros.compromissos.includes(indice)
                ? registros.compromissos.filter((i) => i !== indice)
                : [...registros.compromissos, indice],
            },
          })),
        lerNotificacoes: () =>
          set(({ registros }) => ({ registros: { ...registros, notificacoesLidas: true } })),
        desfazer: () => set(({ aviso }) => (aviso ? { registros: aviso.antes, aviso: null } : {})),
        fecharAviso: () => set({ aviso: null }),
        recomecar: () => set({ registros: REGISTROS_VAZIOS, filtros: SEM_FILTROS, aviso: null }),
      }
    },
    {
      name: 'giro',
      version: 1,
      partialize: ({ paleta, registros }) => ({ paleta, registros }),
    },
  ),
)
