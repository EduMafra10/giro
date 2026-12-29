# Giro

Painel de gestão para uma rede de concessionárias. Reúne vendas, estoque, oficina, clientes e financeiro de 24 filiais em uma tela, com o mapa do Brasil no centro.

**[Abrir o painel](https://giro-amber.vercel.app/)**

> Projeto de portfólio. O Grupo Marambá, as marcas Lume, Tarso e Araí, as pessoas, os carros e todos os valores são **fictícios**, gerados por código. Não há relação com nenhuma empresa real.

![Visão geral do painel](docs/visao-geral.webp)

## O que dá para fazer

- Acompanhar vendas, faturamento, lucro e estoque, com filtro por região, marca, estado, filial e período.
- Ler o mapa de três jeitos: os números de agora, a comparação com novembro e os estados onde ainda não há filial.
- Consultar dez páginas com busca, filtro por situação, ordenação e paginação: veículos novos, seminovos, estoque, propostas, clientes, agendamentos, ordens de serviço, peças, financeiro e vendedores.
- Abrir a ficha de qualquer item e agir por ela: aprovar proposta, baixar preço, fazer check-in, pedir peça, pagar conta. Toda ação pode ser desfeita.
- Registrar uma venda e ver os números, o ranking e o estoque mudarem na hora.
- Simular o fim do mês mudando o ritmo de vendas e o desconto médio.
- Trocar entre três paletas: Showroom, Metálico e Noturno.

O que você muda fica salvo só no seu navegador: cada visitante tem a própria demonstração, e ninguém vê o que o outro registrou. Para voltar ao começo, abra o menu com o seu nome e clique em **Recomeçar demonstração**.

| Mapa e faturamento | Ficha de um carro |
| --- | --- |
| ![Mapa do Brasil com as filiais](docs/mapa.webp) | ![Ficha de um carro do estoque](docs/estoque.webp) |

| Paleta Noturno | Celular |
| --- | --- |
| ![Painel na paleta escura](docs/noturno.webp) | ![Painel, mapa e ficha no celular](docs/celular.webp) |

## Tecnologias

- React 19 e TypeScript
- Vite
- React Router, com a ficha aberta e os filtros da lista no endereço
- Zustand, com os registros salvos no navegador
- CSS Modules e variáveis de CSS para as paletas
- Vitest e Testing Library
- Oxlint e Prettier

Os gráficos e o mapa são feitos em SVG e CSS, sem biblioteca de gráficos.

## Como rodar

Precisa do Node 22.12 ou mais novo.

```bash
npm install
npm run dev
```

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Abre o projeto em modo de desenvolvimento |
| `npm test` | Roda os testes |
| `npm run lint` | Procura problemas no código |
| `npm run build` | Confere os tipos e gera a versão final em `dist` |
| `npm run preview` | Abre a versão final no seu computador |

## Organização

```text
src
├── dados         filiais, vendas, estoque, oficina, clientes e contas fictícias
├── calculos      metas, projeções, simulação, mapa e busca, sem depender do React
├── estado        filtros, registros do usuário e navegação
├── componentes   peças da interface, gráficos, mapa, tabela e janelas
├── fichas        conteúdo e ações de cada tipo de ficha
├── paginas       visão geral e configuração das dez listas
├── estilos       paletas e estilos globais
└── lib           formatos, sorteio com semente e apoio
testes            dados, cálculos, estado e telas
```

## Decisões

- **Dados que fecham.** Os registros saem de um sorteio com semente fixa, então são sempre os mesmos. Os testes conferem se as vendas de cada filial somam o total da rede e se faturamento, impostos, custos e despesas chegam ao lucro.
- **Data fixa.** A demonstração acontece em 15 de dezembro de 2026, às 14h20. Assim os números e as projeções não mudam com o dia em que alguém abre o projeto.
- **Uma página, dez configurações.** As dez listas usam o mesmo componente. Cada uma só descreve indicadores, gráficos e colunas.
- **Desfazer em vez de confirmar.** As ações acontecem na hora e podem ser desfeitas pelo aviso.

## Publicar na Vercel

Importe o repositório na Vercel e mantenha as opções sugeridas para Vite. O arquivo `vercel.json` já cuida dos endereços internos, como `/estoque`.

## Créditos

- Contornos dos estados: malha municipal do IBGE, a partir de [geodata-br](https://github.com/tbrugz/geodata-br), simplificados para este projeto.
- Fonte: [Figtree](https://fonts.google.com/specimen/Figtree).

Feito por Eduardo Mafra.
