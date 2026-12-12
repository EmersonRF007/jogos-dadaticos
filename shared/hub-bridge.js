// ============================================================================
// HubBridge — Ponte leve e 100% offline entre o Hub e os Jogos Didáticos
// Sincroniza tema (data-hub-theme) e grava progresso/pontuação real no localStorage
// ============================================================================
(function (global) {
    "use strict";

    const KEYS = {
        THEME: "hub_didatico_theme",
        PLAYED: "hub_didatico_praticados",
        PROGRESS: "hub_didatico_progresso"
    };

    const SLUG_TO_ID = {
        "corrida-fatoracao": 1,
        "jogo-mmc": 2,
        "grafico-logaritmo": 3,
        "pratica-logaritmos": 4,
        "log-existencia": 5,
        "lancamento-obliquo": 6,
        "problemas-lancamento": 7,
        "leis-newton": 8,
        "problemas-newton": 9,
        "memoria-fracoes": 10,
        "mercadinho-descontos": 11,
        "bingo-porcentagem": 12,
        "batalha-naval-cartesiano": 13,
        "fabrica-plantas-baixas": 14,
        "circuito-lanterna": 15,
        "mira-laser-angulos": 16,
        "resgate-reta-numerica": 17,
        "densidade-e-misturas": 18,
        "elevador-numeros-inteiros": 19,
        "balanca-equacoes-1grau": 20,
        "oficina-maquinas-simples": 21,
        "casa-termica-calor": 22,
        "missao-notacao-cientifica": 23,
        "sistemas-lineares-feira": 24,
        "simulador-conta-luz": 25,
        "montador-circuitos": 26,
        "missao-pitagoras-tales": 27,
        "produtos-notaveis-areas": 28,
        "pista-graficos-mru-mruv": 29,
        "estudio-ondas-som": 30,
        "laboratorio-parabola": 31,
        "corrida-exponencial": 32,
        "montanha-russa-energia": 33,
        "colisoes-e-impulso": 34
    };

    function safeGet(key, fallback) {
        try {
            const raw = global.localStorage.getItem(key);
            return raw !== null ? raw : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function safeSet(key, value) {
        try {
            global.localStorage.setItem(key, value);
        } catch (e) {}
    }

    function getTheme() {
        const val = safeGet(KEYS.THEME, "dark");
        return val === "light" ? "light" : "dark";
    }

    function applyThemeAttribute(tema) {
        if (global.document && global.document.documentElement) {
            global.document.documentElement.setAttribute("data-hub-theme", tema);
        }
    }

    function setTheme(tema) {
        const normalized = tema === "light" ? "light" : "dark";
        safeSet(KEYS.THEME, normalized);
        applyThemeAttribute(normalized);
        return normalized;
    }

    function getTodosProgressos() {
        try {
            const raw = safeGet(KEYS.PROGRESS, "{}");
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === "object" ? parsed : {};
        } catch (e) {
            return {};
        }
    }

    function getProgresso(slug) {
        const todos = getTodosProgressos();
        return todos[slug] || null;
    }

    function registrarProgresso(slug, dados) {
        if (!slug) return null;
        const info = dados && typeof dados === "object" ? dados : {};
        const id = SLUG_TO_ID[slug] || info.id || null;

        // 1. Atualiza o mapa detalhado de progresso
        const todos = getTodosProgressos();
        const atual = todos[slug] || {
            slug: slug,
            id: id,
            partidas: 0,
            melhorPontuacao: null,
            acertos: 0,
            ultimaAtividade: null
        };

        atual.partidas = (Number(atual.partidas) || 0) + 1;
        if (typeof info.pontuacao === "number" && Number.isFinite(info.pontuacao)) {
            const pts = Math.max(0, Math.round(info.pontuacao));
            atual.melhorPontuacao = atual.melhorPontuacao === null
                ? pts
                : Math.max(atual.melhorPontuacao, pts);
        }
        if (typeof info.acertos === "number" && Number.isFinite(info.acertos)) {
            atual.acertos = (Number(atual.acertos) || 0) + Math.max(0, Math.round(info.acertos));
        }
        atual.ultimaAtividade = new Date().toISOString();

        todos[slug] = atual;
        safeSet(KEYS.PROGRESS, JSON.stringify(todos));

        // 2. Mantém compatibilidade com hub_didatico_praticados (Set de IDs)
        if (id !== null) {
            try {
                const rawPlayed = safeGet(KEYS.PLAYED, "[]");
                const arr = JSON.parse(rawPlayed);
                const set = new Set(Array.isArray(arr) ? arr : []);
                set.add(id);
                safeSet(KEYS.PLAYED, JSON.stringify(Array.from(set)));
            } catch (e) {}
        }

        return atual;
    }

    // Aplica o atributo de tema do Hub assim que o script carrega
    applyThemeAttribute(getTheme());

    global.HubBridge = {
        KEYS: KEYS,
        SLUG_TO_ID: SLUG_TO_ID,
        getTheme: getTheme,
        setTheme: setTheme,
        getProgresso: getProgresso,
        getTodosProgressos: getTodosProgressos,
        registrarProgresso: registrarProgresso
    };
})(window);
