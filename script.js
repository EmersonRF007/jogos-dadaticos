// ============================================================================
// Hub de Jogos Didáticos — Catálogo Pedagógico, Séries (BNCC), Tópicos & Paginação
// ============================================================================

// Parâmetros globais facilmente configuráveis conforme o repositório crescer
const CONFIG_HUB = {
    itensPorPaginaPadrao: 6,                        // Quantidade inicial de cards por página
    opcoesItensPorPagina: [4, 6, 8, 12, 24, "Todos"], // Opções disponíveis no seletor de paginação
    limiteTopicosInicial: 6,                        // Quantidade de tópicos visíveis no modo recolhido
    incluirRevisaoPadrao: false                     // false = filtra apenas pela turma de 1º contato por padrão
};

// Ordem pedagógica progressiva das séries/turmas na Educação Básica brasileira
const ORDEM_TURMAS = [
    "5º Ano EF",
    "6º Ano EF",
    "7º Ano EF",
    "8º Ano EF",
    "9º Ano EF",
    "1º Ano EM",
    "2º Ano EM",
    "3º Ano EM / ENEM"
];

// Catálogo de jogos com mapeamento de 1º contato (turmaPrincipal) e turmas de revisão (BNCC)
const jogos = [
    {
        id: 1,
        slug: "corrida-fatoracao",
        titulo: "Corrida da Fatoração",
        area: "Matemática",
        turmaPrincipal: "6º Ano EF",
        turmasRevisao: ["7º Ano EF"],
        bncc: "EF06MA05 / EF06MA06",
        tempo: "5–10 min",
        modo: "Arcade / Pista 3 Faixas",
        status: "disponivel",
        descricao: "Pilote pela pista coletando apenas os fatores primos que dividem exatamente o número alvo até reduzi-lo a 1, desviando de divisores incorretos e obstáculos.",
        objetivos: [
            "Reconhecer números primos (2, 3, 5, 7, 11, 13) e critérios de divisibilidade em tempo real (introduzido no 6º Ano EF).",
            "Decompor números naturais compostos em fatores primos sucessivos.",
            "Desenvolver agilidade no cálculo mental de divisão exata."
        ],
        tags: ["Fatoração", "Números Primos", "Divisibilidade", "Aritmética", "Competitivo"],
        link: "./jogos/corrida-fatoracao/index.html",
        imagem: "./assets/capa-fatoracao.jpg"
    },
    {
        id: 2,
        slug: "jogo-mmc",
        titulo: "Jogo do MMC e MDC",
        area: "Matemática",
        turmaPrincipal: "7º Ano EF",
        turmasRevisao: ["6º Ano EF", "8º Ano EF"],
        bncc: "EF07MA01 / EF06MA06",
        tempo: "8–12 min",
        modo: "Passo a Passo Interativo",
        status: "disponivel",
        descricao: "Realize a decomposição simultânea de dois números naturais escolhendo divisores primos e determine o Mínimo Múltiplo Comum (MMC) e o Máximo Divisor Comum (MDC).",
        objetivos: [
            "Aplicar o algoritmo da fatoração simultânea sistematizado no 7º Ano EF (com base nos múltiplos vistos no 6º Ano).",
            "Distinguir os fatores primos que dividem ambos os números (MDC) do produto total de fatores (MMC).",
            "Corrigir erros comuns ao repetir números não divisíveis pelo primo escolhido."
        ],
        tags: ["MMC e MDC", "Fatoração", "Múltiplos e Divisores", "Aritmética", "Lógica"],
        link: "./jogos/jogo-mmc/index.html",
        imagem: "./assets/capa-mmc.png"
    },
    {
        id: 3,
        slug: "grafico-logaritmo",
        titulo: "Gráfico da Função Logarítmica",
        area: "Matemática",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["3º Ano EM / ENEM"],
        bncc: "EM13MAT305 / EM13MAT403",
        tempo: "10–15 min",
        modo: "Laboratório Gráfico",
        status: "disponivel",
        descricao: "Posicione a assíntota vertical e dois pontos notáveis no plano cartesiano para construir o gráfico de funções logarítmicas f(x) = a·log_b(cx + d) + e.",
        objetivos: [
            "Identificar o deslocamento horizontal e a posição da assíntota vertical (argumento igual a zero).",
            "Calcular pontos onde o logaritmando vale 1 e onde iguala a própria base.",
            "Analisar o crescimento ou decrescimento da curva em função da base b e do coeficiente a."
        ],
        tags: ["Logaritmos", "Funções", "Gráficos", "Assíntota", "Plano Cartesiano"],
        link: "./jogos/grafico-logaritmo/index.html",
        imagem: "./assets/capa-grafico-log.svg"
    },
    {
        id: 4,
        slug: "pratica-logaritmos",
        titulo: "Desafio dos Logaritmos",
        area: "Matemática",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["3º Ano EM / ENEM"],
        bncc: "EM13MAT305",
        tempo: "10–15 min",
        modo: "Prática Progressiva",
        status: "disponivel",
        descricao: "Resolva expressões e equações logarítmicas em múltiplos níveis de dificuldade aplicando definição, propriedades operatórias, potências e raízes.",
        objetivos: [
            "Aplicar a definição de logaritmo (log_b(a) = x ⇔ b^x = a) em bases inteiras e fracionárias.",
            "Utilizar propriedades do logaritmo do produto, quociente e potência.",
            "Simplificar expressões logarítmicas com radicais e mudança de base."
        ],
        tags: ["Logaritmos", "Propriedades", "Álgebra", "Exponencial", "Potenciação"],
        link: "./jogos/pratica-logaritmos/index.html",
        imagem: "./assets/capa-pratica-log.svg"
    },
    {
        id: 5,
        slug: "log-existencia",
        titulo: "Condição de Existência de Logaritmos",
        area: "Matemática",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["3º Ano EM / ENEM"],
        bncc: "EM13MAT305 / EM13MAT403",
        tempo: "8–12 min",
        modo: "Construtor de Domínio",
        status: "disponivel",
        descricao: "Analise funções logarítmicas de 1º e 2º grau e construa o conjunto domínio (CE) em ℝ combinando inequações para a base e o logaritmando.",
        objetivos: [
            "Determinar as restrições fundamentais: logaritmando > 0, base > 0 e base ≠ 1.",
            "Resolver inequações do 1º e 2º grau e encontrar a interseção de intervalos reais.",
            "Eliminar condições redundantes para escrever o domínio na forma mais enxuta."
        ],
        tags: ["Logaritmos", "Domínio", "Inequações", "Funções"],
        link: "./jogos/log-existencia/index.html",
        imagem: "./assets/capa-log-existencia.svg"
    },
    {
        id: 6,
        slug: "lancamento-obliquo",
        titulo: "Laboratório de Lançamento Oblíquo",
        area: "Física",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["9º Ano EF", "3º Ano EM / ENEM"],
        bncc: "EM13CNT101 / EM13CNT204",
        tempo: "10–15 min",
        modo: "Simulador Vetorial",
        status: "disponivel",
        descricao: "Ajuste velocidade inicial, ângulo e gravidade, visualize a decomposição dos vetores v_x e v_y em tempo real e calcule os parâmetros para atingir o alvo.",
        objetivos: [
            "Compreender a independência dos movimentos horizontal (MRU) e vertical (MRUV) na Mecânica do 1º Ano EM.",
            "Analisar o comportamento dos vetores velocidade (v_x constante e v_y variável) ao longo da parábola.",
            "Relacionar alcance horizontal, altura máxima e tempo de voo com o ângulo de disparo."
        ],
        tags: ["Cinemática", "Vetores", "MRU e MRUV", "Simulador", "Parábola"],
        link: "./jogos/lancamento-obliquo/index.html",
        imagem: "./assets/lancamento-obliquo.png"
    },
    {
        id: 7,
        slug: "problemas-lancamento",
        titulo: "Problemas de Lançamento Oblíquo",
        area: "Física",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["3º Ano EM / ENEM"],
        bncc: "EM13CNT101 / EM13CNT204",
        tempo: "10–20 min",
        modo: "Resolução Contextualizada",
        status: "disponivel",
        descricao: "Treine com questões dinâmicas inspiradas no ENEM e vestibulares sobre balística, tempo de subida, altura máxima e alcance, com resolução comentada.",
        objetivos: [
            "Interpretar problemas contextualizados de lançamento oblíquo e horizontal vistos no 1º Ano EM e revisados para o ENEM.",
            "Aplicar as equações cinemáticas usando sen θ, cos θ e aceleração da gravidade g.",
            "Verificar o passo a passo algébrico completo após cada tentativa."
        ],
        tags: ["Cinemática", "Balística", "MRU e MRUV", "ENEM"],
        link: "./jogos/problemas-lancamento/index.html",
        imagem: "./assets/problemas-lancamento.png"
    },
    {
        id: 8,
        slug: "leis-newton",
        titulo: "Laboratório das Leis de Newton",
        area: "Física",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["9º Ano EF", "3º Ano EM / ENEM"],
        bncc: "EM13CNT101 / EM13CNT204",
        tempo: "10–20 min",
        modo: "Simulador Vetorial & Desafios",
        status: "disponivel",
        descricao: "Simule blocos em superfícies horizontais e planos inclinados com ou sem atrito, analise o diagrama de corpo livre (P, N, F_ap, f_at) e calcule força resultante e aceleração.",
        objetivos: [
            "Aplicar a 2ª Lei de Newton (F_R = m · a) em sistemas com múltiplas forças colineares e perpendiculares.",
            "Analisar o papel da força de atrito estático e dinâmico (f_at = μ · N) na condição de movimento.",
            "Decompor a força peso no plano inclinado (P_x = P · sen θ e P_y = P · cos θ) e calcular a aceleração resultante."
        ],
        tags: ["Leis de Newton", "Dinâmica", "Atrito", "Plano Inclinado", "Força e Aceleração", "Vetores"],
        link: "./jogos/leis-newton/index.html",
        imagem: "./assets/capa-leis-newton.svg"
    },
    {
        id: 9,
        slug: "problemas-newton",
        titulo: "Problemas de Leis de Newton (ENEM)",
        area: "Física",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["3º Ano EM / ENEM"],
        bncc: "EM13CNT101 / EM13CNT204",
        tempo: "10–20 min",
        modo: "Resolução Contextualizada",
        status: "disponivel",
        descricao: "Resolva questões dinâmicas estilo ENEM com diagramas esquemáticos sobre força resultante, frenagem com atrito, plano inclinado, trenó com força oblíqua, blocos em contato e tração.",
        objetivos: [
            "Resolver problemas contextualizados da 2ª e 3ª Leis de Newton com diagramas vetoriais.",
            "Calcular distância de frenagem, força de atrito estático/cinético e alívio da Normal sob força oblíqua.",
            "Determinar a força de contato entre blocos acoplados e a tração em cabos com resolução comentada."
        ],
        tags: ["Leis de Newton", "Dinâmica", "Atrito", "Plano Inclinado", "ENEM", "Força e Aceleração"],
        link: "./jogos/problemas-newton/index.html",
        imagem: "./assets/capa-problemas-newton.svg"
    },
    {
        id: 10,
        slug: "memoria-fracoes",
        titulo: "Memória das Frações e Porcentagens",
        area: "Matemática",
        turmaPrincipal: "5º Ano EF",
        turmasRevisao: ["6º Ano EF", "7º Ano EF"],
        bncc: "EF05MA03 / EF05MA06",
        tempo: "8–12 min",
        modo: "Jogo da Memória (3 Modos)",
        status: "disponivel",
        descricao: "Encontre pares equivalentes no jogo da memória relacionando porcentagens (fração centesimal), representações visuais (pizza e barra), frações simplificadas e números decimais.",
        objetivos: [
            "Associar representações visuais de frações (1/2, 1/4, 3/4, 1/5, 1/10) às suas porcentagens correspondentes.",
            "Praticar a simplificação de frações centesimais (ex.: 25/100 = 1/4) por divisões exatas.",
            "Relacionar porcentagens e frações à escrita em números decimais (ex.: 50% = 0,5; 25% = 0,25)."
        ],
        tags: ["Frações", "Porcentagem", "Números Decimais", "Operações Fundamentais", "Memória"],
        link: "./jogos/memoria-fracoes/index.html",
        imagem: "./assets/capa-memoria-fracoes.svg"
    },
    {
        id: 11,
        slug: "mercadinho-descontos",
        titulo: "Mercadinho dos Descontos",
        area: "Matemática",
        turmaPrincipal: "5º Ano EF",
        turmasRevisao: ["6º Ano EF"],
        bncc: "EF05MA06 / EF05MA07 / EF05MA08",
        tempo: "10–15 min",
        modo: "Simulador de Caixa & Troco",
        status: "disponivel",
        descricao: "Assuma o caixa de um mercadinho somando compras com números decimais (R$), aplicando cupons de desconto de 10%, 20%, 25% e 50% e montando o troco exato com notas e moedas do Real.",
        objetivos: [
            "Resolver adição, subtração e multiplicação com números decimais no contexto do Sistema Monetário Brasileiro.",
            "Calcular descontos percentuais notáveis (10%, 20%, 25% e 50%) usando divisão exata.",
            "Compor valores de troco utilizando cédulas e moedas do Real."
        ],
        tags: ["Operações Fundamentais", "Números Decimais", "Porcentagem", "Sistema Monetário", "Educação Financeira"],
        link: "./jogos/mercadinho-descontos/index.html",
        imagem: "./assets/capa-mercadinho.svg"
    },
    {
        id: 12,
        slug: "bingo-porcentagem",
        titulo: "Bingo das Frações e Porcentagens",
        area: "Matemática",
        turmaPrincipal: "5º Ano EF",
        turmasRevisao: ["6º Ano EF", "7º Ano EF", "8º Ano EF", "9º Ano EF"],
        bncc: "EF05MA06 / EF06MA13 / EF07MA02 / EF09MA05",
        tempo: "10–20 min",
        modo: "Bingo Interativo & Modo Projetor",
        status: "disponivel",
        descricao: "Bingo matemático com HUD pré-jogo para escolher turma (5º ao 9º Ano EF), regra de vitória (Linha/Coluna/Diagonal ou Cartela Cheia), de 1 a 4 cartelas simultâneas com nomes personalizados, seleção entre 8 cartelas e Modo Projetor.",
        objetivos: [
            "Calcular mentalmente porcentagens notáveis, frações de quantidades, descontos, acréscimos e aumentos sucessivos.",
            "Adaptar o nível de dificuldade automaticamente por série (5º Ano EF, 6º Ano EF, 7º Ano EF e 8º/9º Ano EF).",
            "Permitir uso individual com validação automática ou uso coletivo em sala pelo Modo Professor/Projetor."
        ],
        tags: ["Porcentagem", "Frações", "Bingo", "Números Decimais", "Operações Fundamentais"],
        link: "./jogos/bingo-porcentagem/index.html",
        imagem: "./assets/capa-bingo-porcentagem.svg"
    }
];

// Armazenamento seguro via localStorage
const STORAGE_KEYS = {
    THEME: "hub_didatico_theme",
    FAVS: "hub_didatico_favoritos",
    PLAYED: "hub_didatico_praticados",
    PER_PAGE: "hub_didatico_itens_por_pagina"
};

function loadSetFromStorage(key) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch (e) {
        return new Set();
    }
}

function saveSetToStorage(key, setObj) {
    try {
        localStorage.setItem(key, JSON.stringify([...setObj]));
    } catch (e) {}
}

function loadStorageVal(key, fallback) {
    try {
        const val = localStorage.getItem(key);
        return val !== null ? val : fallback;
    } catch (e) {
        return fallback;
    }
}

function saveStorageVal(key, val) {
    try {
        localStorage.setItem(key, String(val));
    } catch (e) {}
}

// Estados da aplicação
let favoritos = loadSetFromStorage(STORAGE_KEYS.FAVS);
let praticados = loadSetFromStorage(STORAGE_KEYS.PLAYED);
let areaAtual = "Todas";
let statusAtual = "Todos";
let turmaAtual = "Todas";
let incluirRevisao = CONFIG_HUB.incluirRevisaoPadrao;
let tagAtual = "Todas";
let termoBuscaTopico = "";
let topicosExpandidos = false;
let ordemAtual = "padrao";
let itensPorPagina = loadStorageVal(STORAGE_KEYS.PER_PAGE, String(CONFIG_HUB.itensPorPaginaPadrao));
let paginaAtual = 1;
let modalJogoAtual = null;

// Seletores DOM
const gamesGrid = document.getElementById("gamesGrid");
const areaContainer = document.getElementById("areaContainer");
const statusContainer = document.getElementById("statusContainer");
const turmaContainer = document.getElementById("turmaContainer");
const chkIncluirRevisao = document.getElementById("chkIncluirRevisao");
const turmaModeHint = document.getElementById("turmaModeHint");
const tagContainer = document.getElementById("tagContainer");
const tagCountBadge = document.getElementById("tagCountBadge");
const tagSearchInput = document.getElementById("tagSearchInput");
const btnClearTagSearch = document.getElementById("btnClearTagSearch");
const btnToggleTagsExpand = document.getElementById("btnToggleTagsExpand");
const searchInput = document.getElementById("searchInput");
const btnClearSearch = document.getElementById("btnClearSearch");
const perPageSelect = document.getElementById("perPageSelect");
const sortSelect = document.getElementById("sortSelect");
const resultsCount = document.getElementById("resultsCount");
const paginationBar = document.getElementById("paginationBar");
const paginationInfo = document.getElementById("paginationInfo");
const paginationControls = document.getElementById("paginationControls");
const btnThemeToggle = document.getElementById("btnThemeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");
const btnResetProgress = document.getElementById("btnResetProgress");

// Seletores do Modal
const gameModal = document.getElementById("gameModal");
const modalAreaBadge = document.getElementById("modalAreaBadge");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalNivel = document.getElementById("modalNivel");
const modalRevisao = document.getElementById("modalRevisao");
const modalBncc = document.getElementById("modalBncc");
const modalTempo = document.getElementById("modalTempo");
const modalModo = document.getElementById("modalModo");
const modalObjetivos = document.getElementById("modalObjetivos");
const modalTags = document.getElementById("modalTags");
const btnCloseModal = document.getElementById("btnCloseModal");
const btnModalCancel = document.getElementById("btnModalCancel");
const btnModalLaunch = document.getElementById("btnModalLaunch");

// Normalização de strings para buscas sem acento
function normalizarTexto(str) {
    return String(str || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// 1. Gestão de Tema (Claro / Escuro)
function aplicarTema(tema) {
    document.documentElement.setAttribute("data-theme", tema);
    if (tema === "light") {
        themeIcon.textContent = "🌙";
        themeLabel.textContent = "Modo Escuro";
    } else {
        themeIcon.textContent = "☀️";
        themeLabel.textContent = "Modo Claro";
    }
    saveStorageVal(STORAGE_KEYS.THEME, tema);
}

btnThemeToggle.addEventListener("click", () => {
    const atual = document.documentElement.getAttribute("data-theme") || "dark";
    aplicarTema(atual === "dark" ? "light" : "dark");
});

// 2. Inicializar Seletor de Quantidade por Página
function inicializarSeletorPaginacao() {
    perPageSelect.innerHTML = "";
    CONFIG_HUB.opcoesItensPorPagina.forEach(op => {
        const option = document.createElement("option");
        option.value = String(op);
        option.textContent = op === "Todos" ? "Mostrar Todos" : `${op} por página`;
        if (String(op) === String(itensPorPagina)) {
            option.selected = true;
        }
        perPageSelect.appendChild(option);
    });
}

// 3. Atualização dos Indicadores do Topo
function atualizarEstatisticas() {
    const totalAtivos = jogos.filter(j => j.status === "disponivel").length;
    const seriesUnicas = new Set(jogos.map(j => j.turmaPrincipal));
    document.getElementById("statTotal").textContent = String(totalAtivos);
    document.getElementById("statSeries").textContent = String(seriesUnicas.size);
    document.getElementById("statPraticados").textContent = String(praticados.size);
    document.getElementById("statFavoritos").textContent = String(favoritos.size);
}

// 4. Renderizar Filtro de Áreas
function renderizarAreas() {
    const areasUnicas = ["Todas", ...new Set(jogos.map(j => j.area).sort())];
    areaContainer.innerHTML = "";

    areasUnicas.forEach(area => {
        const qtd = area === "Todas" ? jogos.length : jogos.filter(j => j.area === area).length;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn-filter ${area === areaAtual ? "active" : ""}`;
        btn.innerHTML = `<span>${area}</span><span class="filter-count">${qtd}</span>`;

        btn.addEventListener("click", () => {
            areaAtual = area;
            tagAtual = "Todas";
            paginaAtual = 1;
            renderizarAreas();
            renderizarTurmas();
            renderizarTags();
            filtrarJogos();
        });

        areaContainer.appendChild(btn);
    });
}

// 5. Renderizar Filtro de Status / Coleção
function renderizarStatus() {
    const opcoes = [
        { id: "Todos", label: "Todos" },
        { id: "Disponiveis", label: "Disponíveis Agora" },
        { id: "Favoritos", label: `⭐ Favoritos (${favoritos.size})` },
        { id: "Praticados", label: `✓ Já Praticados (${praticados.size})` }
    ];
    statusContainer.innerHTML = "";

    opcoes.forEach(op => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn-filter ${statusAtual === op.id ? "active" : ""}`;
        btn.textContent = op.label;
        btn.addEventListener("click", () => {
            statusAtual = op.id;
            paginaAtual = 1;
            renderizarStatus();
            filtrarJogos();
        });
        statusContainer.appendChild(btn);
    });
}

// 6. Verificar se um jogo pertence à Série/Turma selecionada
function jogoCorrespondeTurma(jogo, turma, considerarRevisao) {
    if (turma === "Todas") return true;
    if (jogo.turmaPrincipal === turma) return true;
    if (considerarRevisao && jogo.turmasRevisao.includes(turma)) return true;
    return false;
}

// 7. Renderizar Filtro de Série / Turma (Priorizando 1º Contato)
function renderizarTurmas() {
    const jogosDaArea = jogos.filter(j => areaAtual === "Todas" || j.area === areaAtual);

    // Coletar séries relevantes na ordem pedagógica
    const turmasDisponiveis = ORDEM_TURMAS.filter(t =>
        jogosDaArea.some(j => j.turmaPrincipal === t || (incluirRevisao && j.turmasRevisao.includes(t)))
    );

    // Se a turma selecionada não estiver mais visível ao desmarcar revisão, volta para "Todas"
    if (turmaAtual !== "Todas" && !turmasDisponiveis.includes(turmaAtual)) {
        turmaAtual = "Todas";
    }

    turmaModeHint.textContent = incluirRevisao
        ? "Exibindo turmas de 1º contato + turmas de revisão/aprofundamento"
        : "Filtrando pela turma em que o conteúdo é visto em 1ª mão (padrão)";

    const opcoesTurma = ["Todas", ...turmasDisponiveis];
    turmaContainer.innerHTML = "";

    opcoesTurma.forEach(turma => {
        const qtd = turma === "Todas"
            ? jogosDaArea.length
            : jogosDaArea.filter(j => jogoCorrespondeTurma(j, turma, incluirRevisao)).length;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn-filter ${turma === turmaAtual ? "active" : ""}`;
        btn.innerHTML = `<span>${turma}</span><span class="filter-count">${qtd}</span>`;

        btn.addEventListener("click", () => {
            turmaAtual = turma;
            paginaAtual = 1;
            renderizarTurmas();
            renderizarTags();
            filtrarJogos();
        });

        turmaContainer.appendChild(btn);
    });
}

chkIncluirRevisao.addEventListener("change", (e) => {
    incluirRevisao = e.target.checked;
    paginaAtual = 1;
    renderizarTurmas();
    renderizarTags();
    filtrarJogos();
});

// 8. Extrair, Filtrar e Renderizar Assuntos/Tópicos (com Pesquisa Interna e Mostrar Mais/Menos)
function obterTagsDisponiveis() {
    const contagemPorTag = new Map();
    jogos.forEach(jogo => {
        const okArea = areaAtual === "Todas" || jogo.area === areaAtual;
        const okTurma = jogoCorrespondeTurma(jogo, turmaAtual, incluirRevisao);
        if (okArea && okTurma) {
            jogo.tags.forEach(t => {
                contagemPorTag.set(t, (contagemPorTag.get(t) || 0) + 1);
            });
        }
    });
    // Ordena por maior frequência e depois alfabeticamente
    return Array.from(contagemPorTag.entries())
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"));
}

function renderizarTags() {
    const paresTags = obterTagsDisponiveis();
    const totalTopicos = paresTags.length;
    const filtroTagNorm = normalizarTexto(termoBuscaTopico.trim());

    btnClearTagSearch.classList.toggle("hidden", termoBuscaTopico.trim().length === 0);

    // Filtra tópicos pelo campo de busca interno de tópicos
    const paresFiltrados = filtroTagNorm === ""
        ? paresTags
        : paresTags.filter(([tag]) => normalizarTexto(tag).includes(filtroTagNorm));

    tagCountBadge.textContent = filtroTagNorm === ""
        ? `${totalTopicos} tópicos`
        : `${paresFiltrados.length} de ${totalTopicos} tópicos`;

    // Determinar quantos exibir (respeitando limiteTopicosInicial quando não há busca ativa)
    const limite = CONFIG_HUB.limiteTopicosInicial;
    const deveLimitar = filtroTagNorm === "" && !topicosExpandidos && paresFiltrados.length > limite;
    let paresVisiveis = deveLimitar ? paresFiltrados.slice(0, limite) : paresFiltrados;

    // Garantir que a tag atualmente selecionada apareça mesmo se estiver fora do limite inicial
    if (deveLimitar && tagAtual !== "Todas" && !paresVisiveis.some(([t]) => t === tagAtual)) {
        const parAtivo = paresFiltrados.find(([t]) => t === tagAtual);
        if (parAtivo) paresVisiveis = [...paresVisiveis, parAtivo];
    }

    // Atualizar botão "Mostrar todos / Exibir menos"
    if (filtroTagNorm !== "" || paresFiltrados.length <= limite) {
        btnToggleTagsExpand.classList.add("hidden");
    } else {
        btnToggleTagsExpand.classList.remove("hidden");
        const ocultos = paresFiltrados.length - limite;
        btnToggleTagsExpand.textContent = topicosExpandidos
            ? "Exibir menos ▲"
            : `Mostrar todos (+${ocultos}) ▾`;
    }

    tagContainer.innerHTML = "";

    // Botão "Todas"
    const btnTodas = document.createElement("button");
    btnTodas.type = "button";
    btnTodas.className = `btn-filter ${tagAtual === "Todas" ? "active" : ""}`;
    btnTodas.textContent = "Todas";
    btnTodas.addEventListener("click", () => {
        tagAtual = "Todas";
        paginaAtual = 1;
        renderizarTags();
        filtrarJogos();
    });
    tagContainer.appendChild(btnTodas);

    if (paresFiltrados.length === 0) {
        const aviso = document.createElement("span");
        aviso.className = "filter-hint";
        aviso.textContent = `Nenhum tópico contém "${termoBuscaTopico}".`;
        tagContainer.appendChild(aviso);
        return;
    }

    paresVisiveis.forEach(([tag, qtd]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn-filter ${tag === tagAtual ? "active" : ""}`;
        btn.innerHTML = `<span>${tag}</span><span class="filter-count">${qtd}</span>`;
        btn.addEventListener("click", () => {
            tagAtual = tag;
            paginaAtual = 1;
            renderizarTags();
            filtrarJogos();
        });
        tagContainer.appendChild(btn);
    });
}

tagSearchInput.addEventListener("input", (e) => {
    termoBuscaTopico = e.target.value;
    renderizarTags();
});

btnClearTagSearch.addEventListener("click", () => {
    termoBuscaTopico = "";
    tagSearchInput.value = "";
    renderizarTags();
    tagSearchInput.focus();
});

btnToggleTagsExpand.addEventListener("click", () => {
    topicosExpandidos = !topicosExpandidos;
    renderizarTags();
});

// 9. Favoritar e Marcar como Praticado
function alternarFavorito(id) {
    if (favoritos.has(id)) {
        favoritos.delete(id);
    } else {
        favoritos.add(id);
    }
    saveSetToStorage(STORAGE_KEYS.FAVS, favoritos);
    atualizarEstatisticas();
    renderizarStatus();
    filtrarJogos();
}

function registrarAcessoJogo(jogo) {
    if (jogo.status !== "disponivel") {
        abrirModalDetalhes(jogo);
        return;
    }
    praticados.add(jogo.id);
    saveSetToStorage(STORAGE_KEYS.PLAYED, praticados);
    atualizarEstatisticas();
    renderizarStatus();
    window.location.href = jogo.link;
}

// 10. Modal de Ficha Pedagógica
function abrirModalDetalhes(jogo) {
    modalJogoAtual = jogo;
    modalAreaBadge.textContent = jogo.area;
    modalAreaBadge.className = `card-area-badge ${jogo.area === "Física" ? "area-fisica" : "area-matematica"}`;
    modalTitle.textContent = jogo.titulo;
    modalDesc.textContent = jogo.descricao;
    modalNivel.textContent = jogo.turmaPrincipal;
    modalRevisao.textContent = jogo.turmasRevisao.length > 0 ? jogo.turmasRevisao.join(", ") : "—";
    modalBncc.textContent = jogo.bncc;
    modalTempo.textContent = jogo.tempo;
    modalModo.textContent = jogo.modo;

    modalObjetivos.innerHTML = jogo.objetivos.map(obj => `<li>${obj}</li>`).join("");
    modalTags.innerHTML = jogo.tags.map(t => `<span class="tag">${t}</span>`).join("");

    if (jogo.status === "disponivel") {
        btnModalLaunch.textContent = "Jogar Agora →";
        btnModalLaunch.className = "btn-jogar modal-launch-btn";
    } else {
        btnModalLaunch.textContent = "Módulo em Desenvolvimento (Etapa 4)";
        btnModalLaunch.className = "btn-jogar btn-em-breve modal-launch-btn";
    }

    gameModal.classList.remove("hidden");
}

function fecharModal() {
    gameModal.classList.add("hidden");
    modalJogoAtual = null;
}

btnCloseModal.addEventListener("click", fecharModal);
btnModalCancel.addEventListener("click", fecharModal);
gameModal.addEventListener("click", (e) => {
    if (e.target === gameModal) fecharModal();
});
btnModalLaunch.addEventListener("click", () => {
    if (!modalJogoAtual) return;
    if (modalJogoAtual.status === "disponivel") {
        registrarAcessoJogo(modalJogoAtual);
    } else {
        fecharModal();
    }
});

// 11. Renderizar Cards dos Jogos (da página atual)
function renderizarJogos(listaPaginada) {
    gamesGrid.innerHTML = "";

    if (listaPaginada.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = `
            <h3>Nenhum jogo encontrado com estes filtros</h3>
            <p>Tente limpar a busca, selecionar "Todas" nas séries/assuntos ou marcar a opção de incluir turmas de revisão.</p>
            <button type="button" class="btn-jogar" id="btnResetFilters" style="max-width: 240px; margin: 0 auto;">Limpar Todos os Filtros</button>
        `;
        gamesGrid.appendChild(empty);
        document.getElementById("btnResetFilters").addEventListener("click", limparFiltros);
        return;
    }

    listaPaginada.forEach(jogo => {
        const card = document.createElement("article");
        card.className = "card";

        const isFav = favoritos.has(jogo.id);
        const isPlayed = praticados.has(jogo.id);
        const areaClass = jogo.area === "Física" ? "area-fisica" : "area-matematica";

        let statusBadgeHTML = "<span></span>";
        if (jogo.status === "em_breve") {
            statusBadgeHTML = `<span class="status-pill status-soon">Em Breve</span>`;
        } else if (isPlayed) {
            statusBadgeHTML = `<span class="status-pill status-done">✓ Já Praticado</span>`;
        }

        const tagsHTML = jogo.tags
            .map(tag => `<button type="button" class="tag" data-tag="${tag}" title="Filtrar pelo assunto ${tag}">${tag}</button>`)
            .join("");

        const revisaoHTML = jogo.turmasRevisao.length > 0
            ? `<span class="grade-badge-revisao" title="Também aplicável para revisão ou aprofundamento nestas turmas">Revisão: ${jogo.turmasRevisao.join(", ")}</span>`
            : "";

        const botaoPrincipalHTML = jogo.status === "disponivel"
            ? `<button type="button" class="btn-jogar" data-play="${jogo.id}">Jogar Agora <span>→</span></button>`
            : `<button type="button" class="btn-jogar btn-em-breve" data-info="${jogo.id}">Em Breve • Ver Prévia</button>`;

        card.innerHTML = `
            <div class="card-media">
                <img src="${jogo.imagem}" alt="Capa do jogo ${jogo.titulo}" class="card-img" loading="lazy">
                <div class="card-top-badges">
                    ${statusBadgeHTML}
                    <button type="button" class="btn-fav ${isFav ? "active" : ""}" data-fav="${jogo.id}" title="${isFav ? "Remover dos favoritos" : "Adicionar aos favoritos"}" aria-label="Favoritar ${jogo.titulo}">
                        ${isFav ? "★" : "☆"}
                    </button>
                </div>
            </div>
            <div class="card-content">
                <div class="card-meta-row">
                    <span class="card-area-badge ${areaClass}">${jogo.area}</span>
                    <span class="card-level" title="Habilidades BNCC">${jogo.bncc}</span>
                </div>
                <div class="card-grade-row">
                    <span class="grade-badge-primary" title="Turma em que o conteúdo é introduzido em primeira mão">📌 1º Contato: ${jogo.turmaPrincipal}</span>
                    ${revisaoHTML}
                </div>
                <h2 class="card-title">${jogo.titulo}</h2>
                <p class="card-desc">${jogo.descricao}</p>
                <div class="card-tags">${tagsHTML}</div>
                <div class="card-actions">
                    ${botaoPrincipalHTML}
                    <button type="button" class="btn-detalhes" data-info="${jogo.id}" title="Abrir ficha pedagógica e objetivos">ℹ️ Ficha</button>
                </div>
            </div>
        `;

        gamesGrid.appendChild(card);
    });
}

// Delegação de eventos nos cards
gamesGrid.addEventListener("click", (e) => {
    const favBtn = e.target.closest("[data-fav]");
    if (favBtn) {
        alternarFavorito(Number(favBtn.getAttribute("data-fav")));
        return;
    }

    const tagBtn = e.target.closest("[data-tag]");
    if (tagBtn) {
        tagAtual = tagBtn.getAttribute("data-tag");
        paginaAtual = 1;
        renderizarTags();
        filtrarJogos();
        return;
    }

    const infoBtn = e.target.closest("[data-info]");
    if (infoBtn) {
        const id = Number(infoBtn.getAttribute("data-info"));
        const jogo = jogos.find(j => j.id === id);
        if (jogo) abrirModalDetalhes(jogo);
        return;
    }

    const playBtn = e.target.closest("[data-play]");
    if (playBtn) {
        const id = Number(playBtn.getAttribute("data-play"));
        const jogo = jogos.find(j => j.id === id);
        if (jogo) registrarAcessoJogo(jogo);
    }
});

// 12. Renderizar Controles de Paginação
function renderizarPaginacao(totalItens, totalPaginas, inicioIdx, fimIdx) {
    if (totalItens === 0) {
        paginationBar.classList.add("hidden");
        return;
    }
    paginationBar.classList.remove("hidden");

    paginationInfo.textContent = `Página ${paginaAtual} de ${totalPaginas} • Exibindo ${inicioIdx + 1}–${fimIdx} de ${totalItens} atividades`;
    paginationControls.innerHTML = "";

    if (totalPaginas <= 1) {
        return;
    }

    const criarBotaoPagina = (label, paginaDestino, desabilitado = false, ativo = false) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn-page ${ativo ? "active" : ""}`;
        btn.textContent = label;
        btn.disabled = desabilitado;
        if (!desabilitado && !ativo) {
            btn.addEventListener("click", () => {
                paginaAtual = paginaDestino;
                filtrarJogos(true);
            });
        }
        return btn;
    };

    // Botão Anterior
    paginationControls.appendChild(
        criarBotaoPagina("« Anterior", paginaAtual - 1, paginaAtual === 1, false)
    );

    // Janela de páginas com reticências para escalar para dezenas de páginas
    const paginasParaMostrar = [];
    for (let p = 1; p <= totalPaginas; p++) {
        if (p === 1 || p === totalPaginas || Math.abs(p - paginaAtual) <= 1) {
            paginasParaMostrar.push(p);
        }
    }

    let ultimaAdicionada = 0;
    paginasParaMostrar.forEach(p => {
        if (ultimaAdicionada && p - ultimaAdicionada > 1) {
            const ellipsis = document.createElement("span");
            ellipsis.className = "page-ellipsis";
            ellipsis.textContent = "…";
            paginationControls.appendChild(ellipsis);
        }
        paginationControls.appendChild(criarBotaoPagina(String(p), p, false, p === paginaAtual));
        ultimaAdicionada = p;
    });

    // Botão Próxima
    paginationControls.appendChild(
        criarBotaoPagina("Próxima »", paginaAtual + 1, paginaAtual === totalPaginas, false)
    );
}

// 13. Filtragem, Ordenação e Paginação Combinadas
function filtrarJogos(rolarParaTopo = false) {
    const termoBruto = searchInput.value.trim();
    const termo = normalizarTexto(termoBruto);

    btnClearSearch.classList.toggle("hidden", termoBruto.length === 0);

    let filtrados = jogos.filter(jogo => {
        const textoAlvo = normalizarTexto(
            `${jogo.titulo} ${jogo.descricao} ${jogo.area} ${jogo.turmaPrincipal} ${jogo.turmasRevisao.join(" ")} ${jogo.bncc} ${jogo.tags.join(" ")}`
        );
        const correspondeBusca = termo === "" || textoAlvo.includes(termo);
        const correspondeArea = areaAtual === "Todas" || jogo.area === areaAtual;
        const correspondeTurma = jogoCorrespondeTurma(jogo, turmaAtual, incluirRevisao);
        const correspondeTag = tagAtual === "Todas" || jogo.tags.includes(tagAtual);

        let correspondeStatus = true;
        if (statusAtual === "Disponiveis") correspondeStatus = jogo.status === "disponivel";
        else if (statusAtual === "Favoritos") correspondeStatus = favoritos.has(jogo.id);
        else if (statusAtual === "Praticados") correspondeStatus = praticados.has(jogo.id);

        return correspondeBusca && correspondeArea && correspondeTurma && correspondeTag && correspondeStatus;
    });

    if (ordemAtual === "az") {
        filtrados.sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));
    } else if (ordemAtual === "area") {
        filtrados.sort((a, b) => a.area.localeCompare(b.area, "pt-BR") || a.titulo.localeCompare(b.titulo, "pt-BR"));
    } else if (ordemAtual === "turma") {
        filtrados.sort((a, b) => {
            const idxA = ORDEM_TURMAS.indexOf(a.turmaPrincipal);
            const idxB = ORDEM_TURMAS.indexOf(b.turmaPrincipal);
            return idxA - idxB || a.titulo.localeCompare(b.titulo, "pt-BR");
        });
    }

    // Cálculo de Paginação
    const totalItens = filtrados.length;
    const limiteNum = itensPorPagina === "Todos" ? Math.max(totalItens, 1) : Math.max(parseInt(itensPorPagina, 10) || CONFIG_HUB.itensPorPaginaPadrao, 1);
    const totalPaginas = Math.max(1, Math.ceil(totalItens / limiteNum));

    if (paginaAtual > totalPaginas) paginaAtual = totalPaginas;
    if (paginaAtual < 1) paginaAtual = 1;

    const inicioIdx = (paginaAtual - 1) * limiteNum;
    const fimIdx = Math.min(inicioIdx + limiteNum, totalItens);
    const listaPaginada = filtrados.slice(inicioIdx, fimIdx);

    resultsCount.textContent = totalItens === 0
        ? "Nenhuma atividade encontrada"
        : `Exibindo ${inicioIdx + 1}–${fimIdx} de ${totalItens} atividades filtradas`;

    renderizarJogos(listaPaginada);
    renderizarPaginacao(totalItens, totalPaginas, inicioIdx, fimIdx);

    if (rolarParaTopo) {
        const sec = document.getElementById("mainCatalog");
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

function limparFiltros() {
    searchInput.value = "";
    tagSearchInput.value = "";
    termoBuscaTopico = "";
    areaAtual = "Todas";
    statusAtual = "Todos";
    turmaAtual = "Todas";
    incluirRevisao = CONFIG_HUB.incluirRevisaoPadrao;
    chkIncluirRevisao.checked = incluirRevisao;
    tagAtual = "Todas";
    ordemAtual = "padrao";
    paginaAtual = 1;
    sortSelect.value = "padrao";
    renderizarAreas();
    renderizarStatus();
    renderizarTurmas();
    renderizarTags();
    filtrarJogos();
}

// Eventos de Busca, Paginação, Ordenação e Reset
searchInput.addEventListener("input", () => {
    paginaAtual = 1;
    filtrarJogos();
});
btnClearSearch.addEventListener("click", () => {
    searchInput.value = "";
    paginaAtual = 1;
    filtrarJogos();
    searchInput.focus();
});
perPageSelect.addEventListener("change", (e) => {
    itensPorPagina = e.target.value;
    saveStorageVal(STORAGE_KEYS.PER_PAGE, itensPorPagina);
    paginaAtual = 1;
    filtrarJogos();
});
sortSelect.addEventListener("change", (e) => {
    ordemAtual = e.target.value;
    paginaAtual = 1;
    filtrarJogos();
});
btnResetProgress.addEventListener("click", () => {
    praticados.clear();
    saveSetToStorage(STORAGE_KEYS.PLAYED, praticados);
    atualizarEstatisticas();
    renderizarStatus();
    filtrarJogos();
});

// Atalho de teclado "/" para focar na busca e "Escape" para fechar modal
document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== searchInput && document.activeElement !== tagSearchInput) {
        e.preventDefault();
        searchInput.focus();
    } else if (e.key === "Escape" && !gameModal.classList.contains("hidden")) {
        fecharModal();
    }
});

// Inicialização
aplicarTema(loadStorageVal(STORAGE_KEYS.THEME, "dark"));
inicializarSeletorPaginacao();
chkIncluirRevisao.checked = incluirRevisao;
atualizarEstatisticas();
renderizarAreas();
renderizarStatus();
renderizarTurmas();
renderizarTags();
filtrarJogos();
