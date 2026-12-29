const DESENHOS = {
  painel: 'M4 5h7v6H4zM13 5h7v9h-7zM4 13h7v6H4zM13 16h7v3h-7z',
  mapa: 'M9 4.5L3.5 6.7v13L9 17.5l6 2.2 5.5-2.2v-13L15 6.7zM9 4.5v13M15 6.7v13',
  carro: 'M5 16v2M19 16v2M3.5 16h17v-4l-2-1-2-4.5h-9L5.5 11l-2 1zM7 13.2h1.5M15.5 13.2H17',
  troca: 'M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4.5v4h-4M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 19.5v-4h4',
  garagem: 'M4 20V9l8-4.5L20 9v11M8 20v-7h8v7M8 16.5h8',
  documento: 'M7 3.5h7l4 4v13H7zM14 3.5v4h4M10 12h5M10 16h5',
  clientes:
    'M9 11a3.3 3.3 0 1 0 0-6.6A3.3 3.3 0 0 0 9 11M3 20c0-3.5 2.5-5.5 6-5.5s6 2 6 5.5M16 5a3 3 0 0 1 0 5.8M17.5 14.8c2.2.6 3.5 2.3 3.5 5.2',
  calendario: 'M4.5 6h15v14h-15zM4.5 10h15M8.5 3.5V7M15.5 3.5V7',
  chave:
    'M14.5 6.5a4 4 0 0 1 5-1.5l-2.7 2.7 1.5 1.5L21 6.5a4 4 0 0 1-5.5 5L8 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 1 2-2',
  caixa: 'M12 3.5l8 4.2v8.6l-8 4.2-8-4.2V7.7zM4 7.7l8 4.3 8-4.3M12 12v8.5',
  dinheiro: 'M4 6.5h16v11H4zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M7 12v.1M17 12v.1',
  medalha: 'M12 8.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 12.5l6-2 6 2M12 10.5V15M8 21l4-6 4 6',
  sino: 'M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0',
  busca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4',
  mais: 'M12 5v14M5 12h14',
  fechar: 'M6 6l12 12M18 6L6 18',
  subindo: 'M7 17L17 7M9 7h8v8',
  menu: 'M4 7h16M4 12h16M4 17h16',
  paleta:
    'M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-.900 2-1.9 0-1.5-1-1.6-1-2.7 0-.900.7-1.4 1.6-1.4H17a3.5 3.5 0 0 0 3.5-3.5C20.5 6.7 16.7 3.5 12 3.5M7.5 12v.1M9.5 8v.1M14.5 8v.1',
  sol: 'M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  lua: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5',
  ideia: 'M12 4v3M12 17v3M4 12h3M17 12h3M7 7l1.8 1.8M15.2 15.2L17 17M17 7l-1.8 1.8M8.8 15.2L7 17',
  certo: 'M5 12.5l4.5 4.5L19 7.5',
  baixo: 'M5 9l7 7 7-7',
}

export type NomeDoIcone = keyof typeof DESENHOS

interface Props {
  nome: NomeDoIcone
  tamanho?: number
  traco?: number
}

export function Icone({ nome, tamanho = 18, traco = 1.7 }: Props) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={traco}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={DESENHOS[nome]} />
    </svg>
  )
}
