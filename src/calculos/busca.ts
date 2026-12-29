import { ESTADOS, MODELOS } from '@/dados/catalogo'
import { ESTOQUE } from '@/dados/estoque'
import { FILIAIS, filialPorId } from '@/dados/filiais'
import type { Venda } from '@/dados/tipos'
import { VENDAS, VENDEDORES } from '@/dados/vendas'
import { semAcento } from '@/lib/formato'
import type { Destino } from './destinos'

export interface Achado {
  chave: string
  nome: string
  detalhe: string
  destino: Destino
}

const MINIMO_DE_LETRAS = 2
const MAXIMO_DE_ACHADOS = 7

/** Procura filiais, vendedores, clientes e carros de uma vez. */
export function buscarNaRede(texto: string, vendasNovas: Venda[]): Achado[] | null {
  const termo = semAcento(texto.trim())
  if (termo.length < MINIMO_DE_LETRAS) return null
  const contem = (...partes: string[]) => semAcento(partes.join(' ')).includes(termo)

  const filiais = FILIAIS.filter((filial) => contem(filial.nome, ESTADOS[filial.uf].nome)).slice(0, 3)
  const vendedores = VENDEDORES.filter((vendedor) => contem(vendedor.nome)).slice(0, 2)
  const vendas = [...vendasNovas, ...VENDAS].filter((venda) => contem(venda.cliente)).slice(0, 3)
  const carros = ESTOQUE.filter((carro) => contem(carro.codigo, MODELOS[carro.modelo].nome)).slice(0, 3)

  return [
    ...filiais.map((filial) => ({
      chave: `filial:${filial.id}`,
      nome: filial.nome,
      detalhe: `Filial, ${ESTADOS[filial.uf].nome}, ${filial.marca}`,
      destino: { filial },
    })),
    ...vendedores.map(({ id, nome, filialId }) => ({
      chave: `vendedor:${id}`,
      nome,
      detalhe: `Vendedor em ${filialPorId(filialId).nome}`,
      destino: { ficha: 'vendedor' as const, id },
    })),
    ...vendas.map(({ id, cliente, modelo, filialId }) => ({
      chave: `venda:${id}`,
      nome: cliente,
      detalhe: `Cliente, ${MODELOS[modelo].nome} em ${filialPorId(filialId).nome}`,
      destino: { ficha: 'venda' as const, id },
    })),
    ...carros.map(({ id, codigo, modelo, ano, filialId, dias }) => ({
      chave: `carro:${id}`,
      nome: `${MODELOS[modelo].nome} ${ano}`,
      detalhe: `${codigo}, ${filialPorId(filialId).nome}, ${dias} dias`,
      destino: { ficha: 'carro' as const, id },
    })),
  ].slice(0, MAXIMO_DE_ACHADOS)
}
