import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { usePainel } from '@/estado/painel'

// O jsdom ainda não implementa estes recursos do navegador.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false
}
Element.prototype.scrollIntoView = () => {}
window.scrollTo = () => {}

const inicial = usePainel.getState()

beforeEach(() => {
  localStorage.clear()
  usePainel.setState(inicial, true)
})

afterEach(cleanup)
