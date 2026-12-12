# Laboratório Didático — Jogos & Simuladores de Física e Matemática

Portal web interativo, leve e **100% offline** com jogos educacionais e simuladores de **Física e Matemática** para o Ensino Fundamental (5º ao 9º Ano) e Ensino Médio, alinhados à **BNCC**.

Projetado para funcionar tanto via **GitHub Pages (com suporte a PWA offline)** quanto aberto localmente em laboratórios de informática escolares sem acesso à internet.

## Recursos do Portal

- **Filtros Pedagógicos:** busca sem acento, filtro por Área, Série de 1º Contato vs. Revisão/Aprofundamento, Tópicos e códigos BNCC.
- **Links Compartilháveis por Turma:** os filtros são sincronizados na URL (ex.: `?turma=6º+Ano+EF`) com botão para copiar o link pronto para enviar aos alunos.
- **Progresso e Recordes Locais:** integração via `shared/hub-bridge.js` usando `localStorage` para registrar rodadas concluídas e melhores pontuações sem necessidade de login.
- **100% Sem Dependências Externas:** zero CDNs externas, capas vetoriais em SVG leve (`~53 KB` no total) e Service Worker (`sw.js`) para cache offline.
- **Compatível com Celulares e Tablets:** controles táteis, `Pointer Events` e escalonamento HiDPI (`devicePixelRatio`) nos simuladores em `<canvas>`.

## Catálogo de Atividades (34 Módulos)

| # | Jogo / Simulador | Área | 1º Contato | Revisão | BNCC |
|---|------------------|------|------------|---------|------|
| 1 | [Corrida da Fatoração](./jogos/corrida-fatoracao/index.html) | Matemática | 6º Ano EF | 7º Ano EF | EF06MA05 / EF06MA06 |
| 2 | [Jogo do MMC e MDC](./jogos/jogo-mmc/index.html) | Matemática | 7º Ano EF | 6º, 8º Ano EF | EF07MA01 / EF06MA06 |
| 3 | [Gráfico da Função Logarítmica](./jogos/grafico-logaritmo/index.html) | Matemática | 1º Ano EM | 3º Ano EM / ENEM | EM13MAT305 / EM13MAT403 |
| 4 | [Desafio dos Logaritmos](./jogos/pratica-logaritmos/index.html) | Matemática | 1º Ano EM | 3º Ano EM / ENEM | EM13MAT305 |
| 5 | [Condição de Existência de Logaritmos](./jogos/log-existencia/index.html) | Matemática | 1º Ano EM | 3º Ano EM / ENEM | EM13MAT305 / EM13MAT403 |
| 6 | [Laboratório de Lançamento Oblíquo](./jogos/lancamento-obliquo/index.html) | Física | 1º Ano EM | 9º Ano EF, 3º EM | EM13CNT101 / EM13CNT204 |
| 7 | [Problemas de Lançamento Oblíquo](./jogos/problemas-lancamento/index.html) | Física | 1º Ano EM | 3º Ano EM / ENEM | EM13CNT101 / EM13CNT204 |
| 8 | [Laboratório das Leis de Newton](./jogos/leis-newton/index.html) | Física | 1º Ano EM | 9º Ano EF, 3º EM | EM13CNT101 / EM13CNT204 |
| 9 | [Problemas de Leis de Newton (ENEM)](./jogos/problemas-newton/index.html) | Física | 1º Ano EM | 3º Ano EM / ENEM | EM13CNT101 / EM13CNT204 |
| 10 | [Memória das Frações e Porcentagens](./jogos/memoria-fracoes/index.html) | Matemática | 5º Ano EF | 6º, 7º Ano EF | EF05MA03 / EF05MA06 |
| 11 | [Mercadinho dos Descontos](./jogos/mercadinho-descontos/index.html) | Matemática | 5º Ano EF | 6º Ano EF | EF05MA06 / EF05MA07 / EF05MA08 |
| 12 | [Bingo das Frações e Porcentagens](./jogos/bingo-porcentagem/index.html) | Matemática | 5º Ano EF | 6º ao 9º Ano EF | EF05MA06 / EF06MA13 / EF07MA02 / EF09MA05 |
| 13 | [Batalha Naval no 1º Quadrante](./jogos/batalha-naval-cartesiano/index.html) | Matemática | 5º Ano EF | 6º Ano EF | EF05MA14 / EF05MA15 |
| 14 | [Fábrica de Plantas Baixas](./jogos/fabrica-plantas-baixas/index.html) | Matemática | 5º Ano EF | 6º, 7º Ano EF | EF05MA19 / EF05MA20 |
| 15 | [Circuito da Lanterna](./jogos/circuito-lanterna/index.html) | Física | 5º Ano EF | 6º, 8º Ano EF | EF05CI01 / EF05CI02 |
| 16 | [Mira a Laser de Ângulos](./jogos/mira-laser-angulos/index.html) | Matemática | 6º Ano EF | 7º, 8º Ano EF | EF06MA25 / EF06MA26 |
| 17 | [Resgate na Reta Numérica](./jogos/resgate-reta-numerica/index.html) | Matemática | 6º Ano EF | 5º, 7º Ano EF | EF06MA07 / EF06MA08 |
| 18 | [Afunda ou Flutua? (Densidade e Misturas)](./jogos/densidade-e-misturas/index.html) | Física | 6º Ano EF | 7º, 9º Ano EF | EF06CI01 / EF06CI03 |
| 19 | [Elevador dos Números Inteiros](./jogos/elevador-numeros-inteiros/index.html) | Matemática | 7º Ano EF | 8º Ano EF | EF07MA03 / EF07MA04 |
| 20 | [Balança das Equações do 1º Grau](./jogos/balanca-equacoes-1grau/index.html) | Matemática | 7º Ano EF | 8º, 9º Ano EF | EF07MA18 |
| 21 | [Oficina de Máquinas Simples](./jogos/oficina-maquinas-simples/index.html) | Física | 7º Ano EF | 8º Ano EF, 1º EM | EF07CI01 |
| 22 | [Casa Térmica (Calor e Temperatura)](./jogos/casa-termica-calor/index.html) | Física | 7º Ano EF | 8º Ano EF, 2º EM | EF07CI02 / EF07CI03 |
| 23 | [Missão Notação Científica](./jogos/missao-notacao-cientifica/index.html) | Matemática | 8º Ano EF | 9º Ano EF, 1º EM, 3º EM / ENEM | EF08MA01 |
| 24 | [Mistério dos Sistemas Lineares](./jogos/sistemas-lineares-feira/index.html) | Matemática | 8º Ano EF | 9º Ano EF, 1º EM | EF08MA08 |
| 25 | [Simulador da Conta de Luz](./jogos/simulador-conta-luz/index.html) | Física | 8º Ano EF | 9º Ano EF, 3º EM / ENEM | EF08CI01 / EF08CI04 |
| 26 | [Montador de Circuitos (Série vs. Paralelo)](./jogos/montador-circuitos/index.html) | Física | 8º Ano EF | 9º Ano EF, 3º EM / ENEM | EF08CI02 |
| 27 | [Missão Pitágoras & Tales](./jogos/missao-pitagoras-tales/index.html) | Matemática | 9º Ano EF | 1º Ano EM, 3º Ano EM / ENEM | EF09MA13 / EF09MA14 |
| 28 | [Quebra-Cabeça dos Produtos Notáveis](./jogos/produtos-notaveis-areas/index.html) | Matemática | 9º Ano EF | 1º Ano EM, 3º Ano EM / ENEM | EF09MA09 |
| 29 | [Pista dos Gráficos (MRU e MRUV)](./jogos/pista-graficos-mru-mruv/index.html) | Física | 9º Ano EF | 1º Ano EM, 3º Ano EM / ENEM | EF09CI01 |
| 30 | [Estúdio de Ondas e Som](./jogos/estudio-ondas-som/index.html) | Física | 9º Ano EF | 2º Ano EM, 3º Ano EM / ENEM | EF09CI06 / EF09CI07 |
| 31 | [Laboratório da Parábola (Função Quadrática)](./jogos/laboratorio-parabola/index.html) | Matemática | 1º Ano EM | 9º Ano EF, 3º Ano EM / ENEM | EM13MAT302 |
| 32 | [Corrida Exponencial](./jogos/corrida-exponencial/index.html) | Matemática | 1º Ano EM | 3º Ano EM / ENEM | EM13MAT304 |
| 33 | [Montanha-Russa da Energia Mecânica](./jogos/montanha-russa-energia/index.html) | Física | 1º Ano EM | 9º Ano EF, 3º Ano EM / ENEM | EM13CNT101 / EM13CNT204 |
| 34 | [Laboratório de Colisões e Impulso](./jogos/colisoes-e-impulso/index.html) | Física | 1º Ano EM | 3º Ano EM / ENEM | EM13CNT204 |

## Estrutura do Repositório

```text
.
├── index.html          # Hub principal
├── style.css           # Estilos do Hub (temas claro/escuro, responsivo, acessibilidade)
├── script.js           # Lógica de filtros, paginação, modal, URL params e PWA
├── favicon.svg         # Ícone vetorial compartilhado
├── manifest.json       # Manifesto PWA
├── sw.js               # Service Worker (cache-first offline)
├── data/
│   └── jogos.js        # Catálogo pedagógico (CONFIG_HUB, ORDEM_TURMAS e jogos[])
├── shared/
│   └── hub-bridge.js   # Ponte Hub <-> Jogos (tema e progresso/recordes no localStorage)
├── assets/             # 34 capas padronizadas em SVG (640x340)
└── jogos/              # 34 pastas autocontidas (cada uma com seu index.html)
```

## Como Executar Localmente (Offline)

- **Uso direto (pendrive / laboratório sem internet):** basta baixar ou clonar o repositório e abrir `index.html` no navegador.
- **Com servidor local (para testar o Service Worker / PWA):**

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000` no navegador.

## Como Adicionar um Novo Jogo

1. Crie a pasta `jogos/<slug-do-jogo>/index.html` com link de retorno `../../index.html`, `<link rel="icon" type="image/svg+xml" href="../../favicon.svg">` e `<script src="../../shared/hub-bridge.js"></script>`.
2. Ao final de uma rodada ou acerto no jogo, chame `if (window.HubBridge) HubBridge.registrarProgresso("<slug-do-jogo>", { pontuacao, acertos });`.
3. Adicione uma capa SVG em `assets/capa-<slug-do-jogo>.svg` (padrão `viewBox="0 0 640 340"`, mantendo `y = 0..56` livre para os badges do Hub).
4. Cadastre o novo módulo em `data/jogos.js` (e adicione o `slug` em `SLUG_TO_ID` no `shared/hub-bridge.js`).
5. Inclua os novos caminhos em `PRECACHE_URLS` e incremente `CACHE_NAME` (ex.: `v1` → `v2`) em `sw.js`.

## Licença

Distribuído sob a licença **MIT**. Consulte o arquivo [LICENSE](./LICENSE) para mais detalhes.
