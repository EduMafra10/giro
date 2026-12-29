import { useRede } from '@/estado/useRede'
import { useTituloDaPagina } from '@/lib/useTituloDaPagina'
import { AgendaDaRede } from './AgendaDaRede'
import { Cabecalho } from './Cabecalho'
import { DoContatoAVenda, FormasDePagamento } from './FormasDePagamento'
import { Gerentes } from './Gerentes'
import { Indicadores } from './Indicadores'
import { FaturamentoPorMes, OrigemDoFaturamento, TempoNoPatio } from './Faturamento'
import { MelhoresVendedores, UltimasVendas } from './Pessoas'
import { PropostasParaAprovar } from './PropostasParaAprovar'
import { RedeNoBrasil } from './RedeNoBrasil'
import { Oficina, PorVendedor, Satisfacao } from './Resumos'
import { VendasPorDia } from './VendasPorDia'
import { VendasPorModelo } from './VendasPorModelo'
import estilos from './VisaoGeral.module.css'

export default function VisaoGeral() {
  useTituloDaPagina('Visão geral')
  const rede = useRede()

  return (
    <div className={estilos.grade}>
      <Cabecalho rede={rede} />
      <Indicadores rede={rede} />
      <div className={estilos.sete}>
        <VendasPorModelo rede={rede} />
      </div>
      <div className={estilos.cinco}>
        <AgendaDaRede />
      </div>
      <div className={estilos.sete}>
        <VendasPorDia rede={rede} />
      </div>
      <div className={estilos.cinco}>
        <UltimasVendas rede={rede} />
      </div>
      <div className={estilos.oito} id="mapa">
        <RedeNoBrasil rede={rede} />
      </div>
      <div className={estilos.coluna}>
        <FaturamentoPorMes rede={rede} />
        <OrigemDoFaturamento rede={rede} />
        <TempoNoPatio rede={rede} />
      </div>
      <div className={estilos.resumos}>
        <PorVendedor rede={rede} />
        <Satisfacao rede={rede} />
        <Oficina rede={rede} />
      </div>
      <div className={estilos.seis}>
        <PropostasParaAprovar rede={rede} />
      </div>
      <div className={estilos.tres}>
        <Gerentes rede={rede} />
      </div>
      <div className={estilos.quatro}>
        <FormasDePagamento rede={rede} />
      </div>
      <div className={estilos.quatro}>
        <DoContatoAVenda rede={rede} />
      </div>
      <div className={estilos.quatro}>
        <MelhoresVendedores rede={rede} />
      </div>
    </div>
  )
}
