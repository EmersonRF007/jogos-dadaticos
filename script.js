// ============================================================================
// Hub de Jogos Didáticos — Lógica de Filtros, URL Compartilhável, Progresso & Paginação
// Catálogo e configurações carregados via ./data/jogos.js
// ============================================================================

// Armazenamento seguro via localStorage
const STORAGE_KEYS = {
    THEME: "hub_didatico_theme",
    FAVS: "hub_didatico_favoritos",
    PLAYED: "hub_didatico_praticados",
    PROGRESS: "hub_didatico_progresso",
    PER_PAGE: "hub_didatico_itens_por_pagina"
};

function loadProgressMap() {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
        return {};
    }
}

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
let progressoJogos = loadProgressMap();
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
let elementoFocoAntesModal = null;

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
const btnCopyFilterLink = document.getElementById("btnCopyFilterLink");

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
    return String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function normalizarSlugFiltro(str) {
    return normalizarTexto(str).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function encontrarCorrespondenciaLista(valorParam, opcoes) {
    if (!valorParam) return null;
    const alvoNorm = normalizarTexto(valorParam.trim());
    const alvoSlug = normalizarSlugFiltro(valorParam);
    return opcoes.find(op => normalizarTexto(op) === alvoNorm || normalizarSlugFiltro(op) === alvoSlug) || null;
}

function aplicarFiltrosDaURL() {
    try {
        const params = new URLSearchParams(window.location.search);
        if (!params || Array.from(params.keys()).length === 0) return;

        const areasDisponiveis = [...new Set(jogos.map(j => j.area))];
        const areaMatch = encontrarCorrespondenciaLista(params.get("area"), areasDisponiveis);
        if (areaMatch) areaAtual = areaMatch;

        const revParam = params.get("revisao");
        if (revParam === "1" || revParam === "true") {
            incluirRevisao = true;
        } else if (revParam === "0" || revParam === "false") {
            incluirRevisao = false;
        }

        const turmaMatch = encontrarCorrespondenciaLista(params.get("turma"), ORDEM_TURMAS);
        if (turmaMatch) turmaAtual = turmaMatch;

        const todasTags = [...new Set(jogos.flatMap(j => j.tags))];
        const tagMatch = encontrarCorrespondenciaLista(params.get("tag"), todasTags);
        if (tagMatch) tagAtual = tagMatch;

        const statusMap = ["Todos", "Disponiveis", "Favoritos", "Praticados"];
        const statusMatch = encontrarCorrespondenciaLista(params.get("status"), statusMap);
        if (statusMatch) statusAtual = statusMatch;

        const ordemParam = params.get("ordem");
        if (["padrao", "turma", "az", "area"].includes(ordemParam)) {
            ordemAtual = ordemParam;
            sortSelect.value = ordemAtual;
        }

        const qParam = params.get("q");
        if (qParam) {
            searchInput.value = qParam;
        }
    } catch (e) {}
}

function atualizarURLFiltros() {
    try {
        const params = new URLSearchParams();
        if (areaAtual !== "Todas") params.set("area", areaAtual);
        if (turmaAtual !== "Todas") params.set("turma", turmaAtual);
        if (incluirRevisao !== CONFIG_HUB.incluirRevisaoPadrao) params.set("revisao", incluirRevisao ? "1" : "0");
        if (tagAtual !== "Todas") params.set("tag", tagAtual);
        if (statusAtual !== "Todos") params.set("status", statusAtual);
        if (ordemAtual !== "padrao") params.set("ordem", ordemAtual);
        const qVal = searchInput.value.trim();
        if (qVal) params.set("q", qVal);

        const qs = params.toString();
        const novaUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
        window.history.replaceState(null, "", novaUrl);
    } catch (e) {}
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
        btn.setAttribute("aria-pressed", String(area === areaAtual));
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
        btn.setAttribute("aria-pressed", String(statusAtual === op.id));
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
        btn.setAttribute("aria-pressed", String(turma === turmaAtual));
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
        btn.setAttribute("aria-pressed", String(tag === tagAtual));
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

function marcarJogoComoPraticado(jogo) {
    if (!jogo || jogo.status !== "disponivel") return;
    praticados.add(jogo.id);
    saveSetToStorage(STORAGE_KEYS.PLAYED, praticados);
    atualizarEstatisticas();
    renderizarStatus();
}

function registrarAcessoJogo(jogo) {
    if (jogo.status !== "disponivel") {
        abrirModalDetalhes(jogo);
        return;
    }
    marcarJogoComoPraticado(jogo);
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

    elementoFocoAntesModal = document.activeElement;
    gameModal.classList.remove("hidden");
    if (btnCloseModal) btnCloseModal.focus();
}

function fecharModal() {
    gameModal.classList.add("hidden");
    modalJogoAtual = null;
    if (elementoFocoAntesModal && typeof elementoFocoAntesModal.focus === "function") {
        elementoFocoAntesModal.focus();
    }
    elementoFocoAntesModal = null;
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

        const prog = progressoJogos[jogo.slug];
        let statusBadgeHTML = "<span></span>";
        if (jogo.status === "em_breve") {
            statusBadgeHTML = `<span class="status-pill status-soon">Em Breve</span>`;
        } else if (prog && prog.melhorPontuacao !== null && prog.melhorPontuacao !== undefined) {
            statusBadgeHTML = `<span class="status-pill status-done" title="Sessões concluídas: ${prog.partidas}">🏆 Recorde: ${prog.melhorPontuacao} pts</span>`;
        } else if (prog && prog.partidas > 0) {
            const labelSessoes = prog.partidas === 1 ? "1 rodada" : `${prog.partidas} rodadas`;
            statusBadgeHTML = `<span class="status-pill status-done">✓ ${labelSessoes}</span>`;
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
            ? `<a href="${jogo.link}" class="btn-jogar" data-play="${jogo.id}">Jogar Agora <span>→</span></a>`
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
        if (jogo) {
            marcarJogoComoPraticado(jogo);
            if (playBtn.tagName !== "A") {
                window.location.href = jogo.link;
            }
        }
    }
});

// Também marca como praticado ao abrir em nova aba com clique do meio
gamesGrid.addEventListener("auxclick", (e) => {
    if (e.button !== 1) return;
    const playLink = e.target.closest("a[data-play]");
    if (!playLink) return;
    const id = Number(playLink.getAttribute("data-play"));
    const jogo = jogos.find(j => j.id === id);
    if (jogo) marcarJogoComoPraticado(jogo);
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
    atualizarURLFiltros();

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
    const temProgresso = praticados.size > 0 || Object.keys(progressoJogos).length > 0;
    if (!temProgresso) return;
    const confirmado = window.confirm("Deseja limpar todo o histórico e recordes de atividades praticadas?");
    if (!confirmado) return;
    praticados.clear();
    progressoJogos = {};
    saveSetToStorage(STORAGE_KEYS.PLAYED, praticados);
    saveStorageVal(STORAGE_KEYS.PROGRESS, "{}");
    atualizarEstatisticas();
    renderizarStatus();
    filtrarJogos();
});

if (btnCopyFilterLink) {
    btnCopyFilterLink.addEventListener("click", async () => {
        atualizarURLFiltros();
        const urlAtual = window.location.href;
        const textoOriginal = btnCopyFilterLink.textContent;
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(urlAtual);
                btnCopyFilterLink.textContent = "✓ Link Copiado!";
                setTimeout(() => { btnCopyFilterLink.textContent = textoOriginal; }, 2000);
                return;
            }
        } catch (e) {}
        window.prompt("Copie o link com os filtros atuais:", urlAtual);
    });
}

// Atalho de teclado "/" para focar na busca e "Escape" para fechar modal
document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== searchInput && document.activeElement !== tagSearchInput) {
        e.preventDefault();
        searchInput.focus();
    } else if (e.key === "Escape" && !gameModal.classList.contains("hidden")) {
        fecharModal();
    } else if (e.key === "Tab" && !gameModal.classList.contains("hidden")) {
        const focaveis = gameModal.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (focaveis.length > 0) {
            const primeiro = focaveis[0];
            const ultimo = focaveis[focaveis.length - 1];
            if (e.shiftKey && document.activeElement === primeiro) {
                e.preventDefault();
                ultimo.focus();
            } else if (!e.shiftKey && document.activeElement === ultimo) {
                e.preventDefault();
                primeiro.focus();
            }
        }
    }
});

// Inicialização
aplicarTema(loadStorageVal(STORAGE_KEYS.THEME, "dark"));
aplicarFiltrosDaURL();
inicializarSeletorPaginacao();
chkIncluirRevisao.checked = incluirRevisao;
atualizarEstatisticas();
renderizarAreas();
renderizarStatus();
renderizarTurmas();
renderizarTags();
filtrarJogos();

// Registro do Service Worker para uso offline como PWA (apenas HTTPS ou localhost)
if ("serviceWorker" in navigator) {
    const isSecureContext =
        window.location.protocol === "https:" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";
    if (isSecureContext) {
        window.addEventListener("load", () => {
            navigator.serviceWorker.register("./sw.js").catch(() => {});
        });
    }
}
