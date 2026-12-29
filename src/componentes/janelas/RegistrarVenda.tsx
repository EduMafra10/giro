import { useRef, useState, type FormEvent } from 'react'
import { Botao } from '@/componentes/base/Botao'
import { Dialogo } from '@/componentes/base/Dialogo'
import { Segmentado } from '@/componentes/base/Segmentado'
import { Seletor } from '@/componentes/base/Seletor'
import { AGORA, HOJE, MODELOS, modelosDaMarca, PAGAMENTOS, PRECO_MEDIO } from '@/dados/catalogo'
import { FILIAIS, filialPorId } from '@/dados/filiais'
import type { Pagamento } from '@/dados/tipos'
import { PROXIMO_NUMERO_DE_VENDA, vendedoresDaFilial } from '@/dados/vendas'
import { usePainel } from '@/estado/painel'
import { useRede } from '@/estado/useRede'
import { reais } from '@/lib/formato'
import estilos from './RegistrarVenda.module.css'

const TIPOS = [
  { valor: 'novo', nome: 'Novo' },
  { valor: 'seminovo', nome: 'Seminovo' },
] as const

const FILIAL_PADRAO = 'cwb'
const OPCOES_DE_FILIAL = FILIAIS.map(({ id, nome }) => ({ valor: id, nome }))
const OPCOES_DE_PAGAMENTO = PAGAMENTOS.map(([nome]) => ({ valor: nome, nome }))

export function RegistrarVenda() {
  const definir = usePainel((painel) => painel.definir)
  const registrar = usePainel((painel) => painel.registrarVenda)
  const vendasNovas = usePainel((painel) => painel.registros.vendasNovas)
  const { filiais } = useRede()

  const [cliente, setCliente] = useState('')
  const [semCliente, setSemCliente] = useState(false)
  const [filialId, setFilialId] = useState(
    () => (filiais.find((filial) => filial.id === FILIAL_PADRAO) ?? filiais[0]).id,
  )
  const [vendedorEscolhido, setVendedor] = useState('')
  const [modeloEscolhido, setModelo] = useState('')
  const [tipo, setTipo] = useState<'novo' | 'seminovo'>('novo')
  const [pagamento, setPagamento] = useState<Pagamento>('Financiado')
  const campoDoCliente = useRef<HTMLInputElement>(null)

  const filial = filialPorId(filialId)
  const novo = tipo === 'novo'

  // Carro novo é só da marca da filial; seminovo pode ser de qualquer uma.
  const modelos = (
    novo ? modelosDaMarca(filial.marca) : MODELOS.map((dados, indice) => ({ indice, dados }))
  ).map(({ indice, dados }) => ({ valor: String(indice), nome: dados.nome }))
  const modelo = modelos.some((m) => m.valor === modeloEscolhido) ? modeloEscolhido : modelos[0].valor

  const equipe = vendedoresDaFilial(filialId).map(({ id, nome }) => ({ valor: String(id), nome }))
  const vendedor = equipe.some((v) => v.valor === vendedorEscolhido) ? vendedorEscolhido : equipe[0].valor

  const { nome: nomeDoModelo, marca, fatorPreco } = MODELOS[Number(modelo)]
  const valor = Math.round(PRECO_MEDIO[marca][tipo] * fatorPreco) * 1000

  const salvar = (evento: FormEvent) => {
    evento.preventDefault()
    if (!cliente.trim()) {
      setSemCliente(true)
      campoDoCliente.current?.focus()
      return
    }
    registrar(
      {
        id: PROXIMO_NUMERO_DE_VENDA + vendasNovas.length,
        filialId,
        vendedorId: Number(vendedor),
        cliente: cliente.trim(),
        modelo: Number(modelo),
        ano: novo ? 2026 : 2023,
        novo,
        km: 0,
        cor: 'branco',
        valor,
        pagamento,
        origem: 'Loja',
        dia: HOJE,
        minuto: AGORA,
        diasNegociando: 0,
        registradaEm: Date.now(),
      },
      `${nomeDoModelo} vendido em ${filial.nome}`,
    )
    definir({ janela: null })
  }

  return (
    <Dialogo titulo="Registrar venda" aoFechar={() => definir({ janela: null })}>
      <form className={estilos.formulario} onSubmit={salvar} noValidate>
        <div className={estilos.campo}>
          <label htmlFor="cliente">Cliente</label>
          <input
            ref={campoDoCliente}
            id="cliente"
            name="cliente"
            autoComplete="off"
            placeholder="Nome de quem comprou…"
            maxLength={60}
            value={cliente}
            aria-invalid={semCliente}
            aria-describedby={semCliente ? 'erro-do-cliente' : undefined}
            onChange={(evento) => {
              setCliente(evento.target.value)
              setSemCliente(false)
            }}
          />
          {semCliente && (
            <p id="erro-do-cliente" className={estilos.erro}>
              Escreva o nome do cliente para registrar a venda.
            </p>
          )}
        </div>

        <div className={estilos.dupla}>
          <div className={estilos.campo}>
            <span>Filial</span>
            <Seletor rotulo="Filial" opcoes={OPCOES_DE_FILIAL} valor={filialId} aoMudar={setFilialId} />
          </div>
          <div className={estilos.campo}>
            <span>Vendedor</span>
            <Seletor rotulo="Vendedor" opcoes={equipe} valor={vendedor} aoMudar={setVendedor} />
          </div>
        </div>

        <div className={estilos.campo}>
          <span>Tipo</span>
          <Segmentado rotulo="Tipo" opcoes={TIPOS} valor={tipo} aoMudar={setTipo} />
        </div>

        <div className={estilos.dupla}>
          <div className={estilos.campo}>
            <span>Modelo</span>
            <Seletor rotulo="Modelo" opcoes={modelos} valor={modelo} aoMudar={setModelo} />
          </div>
          <div className={estilos.campo}>
            <span>Pagamento</span>
            <Seletor
              rotulo="Pagamento"
              opcoes={OPCOES_DE_PAGAMENTO}
              valor={pagamento}
              aoMudar={setPagamento}
            />
          </div>
        </div>

        <p className={estilos.total}>
          Valor de tabela <strong>{reais(valor)}</strong>
        </p>
        <Botao type="submit" principal>
          Registrar venda
        </Botao>
      </form>
    </Dialogo>
  )
}
