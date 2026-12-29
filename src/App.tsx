import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import { Moldura } from '@/componentes/layout/Moldura'

const VisaoGeral = lazy(() => import('@/paginas/visao-geral'))
const PaginaLista = lazy(() => import('@/paginas/PaginaLista'))

export function App() {
  return (
    <Routes>
      <Route element={<Moldura />}>
        <Route index element={<VisaoGeral />} />
        <Route path=":pagina" element={<PaginaLista />} />
      </Route>
    </Routes>
  )
}
