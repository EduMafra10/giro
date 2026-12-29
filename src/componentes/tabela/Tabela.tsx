import { useMemo, useState } from 'react'
import { Botao } from '@/componentes/base/Botao'
import { CampoDeBusca } from '@/componentes/base/CampoDeBusca'
import { Etiqueta } from '@/componentes/base/Etiqueta'
import { Segmentado } from '@/componentes/base/Segmentado'
import { useNavegacao } from '@/estado/useNavegacao'
import { classes } from '@/lib/classes'
import { numero, semAcento } from '@/lib/formato'
import type { Lista } from '@/paginas/listas/tipos'
import { contarSituacoes, organizar, POR_PAGINA, type Ordenacao } from './organizar'
import estilos from './Tabela.module.css'

const endereco = (nome: string) => semAcento(nome).replaceAll(' ', '-')

/** Tabelas da página. A lista aberta e a situação ficam no endereço, para poder compartilhar. */
export function Tabela({ listas }: { listas: Lista[] }) {
  const { ir, parametros, mudarParametro } = useNavegacao()
  const lista = listas.find(({ nome }) => endereco(nome) === parametros.get('lista')) ?? listas[0]
  const situacao = parametros.get('situacao')

  const [busca, setBusca] = useState('')
  const [ordenacao, setOrdenacao] = useState<Ordenacao | null>(null)
  const [pagina, setPagina] = useState(0)

  const situacoes = useMemo(() => contarSituacoes(lista.linhas), [lista])
  const { total, paginas, atual, visiveis } = useMemo(
    () =>
      lista.fixa
        ? { total: lista.linhas.length, paginas: 1, atual: 0, visiveis: lista.linhas }
        : organizar(lista.linhas, { busca, situacao, ordenacao, pagina }),
    [lista, busca, situacao, ordenacao, pagina],
  )

  const trocarLista = (nova: string) => {
    mudarParametro('situacao', null)
    mudarParametro('lista', nova === endereco(listas[0].nome) ? null : nova)
    setBusca('')
    setOrdenacao(null)
    setPagina(0)
  }

  const ordenar = (coluna: number) => {
    const numerica = typeof lista.linhas[0]?.ordens[coluna] === 'number'
    setPagina(0)
    setOrdenacao({
      coluna,
      decrescente: ordenacao?.coluna === coluna ? !ordenacao.decrescente : numerica,
    })
  }

  return (
    <section className={estilos.cartao} aria-label={lista.nome}>
      <div className={estilos.topo}>
        {listas.length > 1 ? (
          <Segmentado
            rotulo="Lista"
            opcoes={listas.map(({ nome }) => ({ valor: endereco(nome), nome }))}
            valor={endereco(lista.nome)}
            aoMudar={trocarLista}
            className={estilos.abas}
          />
        ) : (
          <h2>{lista.nome}</h2>
        )}
        {!lista.fixa && (
          <CampoDeBusca
            rotulo="Buscar na lista"
            valor={busca}
            aoMudar={(texto) => {
              setBusca(texto)
              setPagina(0)
            }}
            className={estilos.busca}
          />
        )}
      </div>

      {lista.filtraSituacao && situacoes.length > 1 && (
        <div className={estilos.situacoes} role="group" aria-label="Situação">
          {[['Todos', lista.linhas.length] as const, ...situacoes].map(([nome, quantidade], i) => {
            const valor = i === 0 ? null : nome
            return (
              <button
                key={nome}
                type="button"
                aria-pressed={situacao === valor}
                onClick={() => {
                  mudarParametro('situacao', valor)
                  setPagina(0)
                }}
              >
                {nome} <em>{numero(quantidade)}</em>
              </button>
            )
          })}
        </div>
      )}

      <table className={classes(estilos.tabela, lista.fixa && estilos.fixa)}>
        <thead>
          <tr>
            {lista.colunas.map((coluna, i) => {
              const ligada = ordenacao?.coluna === i
              if (lista.fixa) {
                return (
                  <th key={coluna} scope="col">
                    {coluna}
                  </th>
                )
              }
              return (
                <th
                  key={coluna}
                  scope="col"
                  aria-sort={ligada ? (ordenacao.decrescente ? 'descending' : 'ascending') : undefined}
                >
                  <button type="button" onClick={() => ordenar(i)}>
                    {coluna} <i aria-hidden="true">{ligada && (ordenacao.decrescente ? '↓' : '↑')}</i>
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {visiveis.map((linha) => {
            const { destino, celulas } = linha
            const [principal, ...outras] = celulas
            const abrir = destino && (() => ir(destino))
            return (
              <tr key={linha.chave} data-destaque={linha.destaque || undefined} onClick={abrir}>
                <td>
                  {abrir ? (
                    <button
                      type="button"
                      onClick={(evento) => {
                        evento.stopPropagation()
                        abrir()
                      }}
                    >
                      {principal}
                    </button>
                  ) : (
                    principal
                  )}
                </td>
                {outras.map((celula, i) => (
                  <td key={lista.colunas[i + 1]}>{celula}</td>
                ))}
                <td>
                  <Etiqueta tom={linha.tom}>{linha.situacao}</Etiqueta>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {total === 0 && <p className={estilos.vazio}>Nada encontrado. Tente outro nome ou limpe a busca.</p>}
      {paginas > 1 && (
        <div className={estilos.paginas}>
          <span aria-live="polite">
            {numero(atual * POR_PAGINA + 1)} a {numero(Math.min(total, (atual + 1) * POR_PAGINA))} de{' '}
            {numero(total)}
          </span>
          <Botao tamanho="menor" disabled={atual === 0} onClick={() => setPagina(atual - 1)}>
            Anterior
          </Botao>
          <Botao tamanho="menor" disabled={atual === paginas - 1} onClick={() => setPagina(atual + 1)}>
            Próxima
          </Botao>
        </div>
      )}
    </section>
  )
}
