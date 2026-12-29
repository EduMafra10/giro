import { escolher, type Sorteio } from '@/lib/aleatorio'

export const NOMES =
  'Rafael Camila Igor Bianca Otávio Júlia Sérgio Renata Marcos Talita Yuri Débora Wagner Nara Fábio Lorena Kaique Priscila Tomás Elisa Aline Bruno Cíntia Davi Estela Felipe Gabriela Hugo Isadora Jonas Karina Leandro Mirela Nelson Olívia Paulo Raquel Saulo Tereza Vinícius Yasmin Zilda Artur Beatriz Caetano Dalila Emerson Flávia'.split(
    ' ',
  )

export const SOBRENOMES =
  'Nogueira Prado Teles Mourisco Lins Barreto Matta Siqueira Vilela Brum Campelo Hahn Pires Quevedo Zorzi Dutra Rolim Aoki Granja Fontoura Abreu Batista Coutinho Drumond Esteves Falcão Galvão Horta Inácio Jardim Klein Leitão Macedo Novaes Oliva Peixoto Queiroga Ramalho Salles Tavares Uchoa Valença Werneck Xavier Zanin Amorim Bastos Correia'.split(
    ' ',
  )

export const nomeDePessoa = (sorteio: Sorteio) =>
  `${escolher(sorteio, NOMES)} ${escolher(sorteio, SOBRENOMES)}`
