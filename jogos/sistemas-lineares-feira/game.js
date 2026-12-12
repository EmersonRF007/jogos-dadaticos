// ============================================================================
// Mistério dos Sistemas Lineares — 8º Ano EF (BNCC EF08MA08)
// 100% Offline • Canvas HiDPI • Pointer Events • HubBridge • Web Audio API
// ============================================================================
(function () {
  "use strict";

  const GAME_SLUG = "sistemas-lineares-feira";
  const TOTAL_ROUNDS = 8;
  const LOGICAL_WIDTH = 520;
  const LOGICAL_HEIGHT = 400;

  // Catálogo de pares de itens para contextualização em feira/lanchonete
  const FEIRA_THEMES = [
    { badge: "🥟 Lanchonete", xName: "Pastel", xIcon: "🥟", yName: "Suco", yIcon: "🧃", unit: "R$" },
    { badge: "🧺 Feira Livre", xName: "Maçã (kg)", xIcon: "🍎", yName: "Banana (kg)", yIcon: "🍌", unit: "R$" },
    { badge: "☕ Cafeteria", xName: "Café", xIcon: "☕", yName: "Pão de Queijo", yIcon: "🧀", unit: "R$" },
    { badge: "🍕 Cantina Escolar", xName: "Fatia de Pizza", xIcon: "🍕", yName: "Água", yIcon: "💧", unit: "R$" },
    { badge: "🍓 Hortifrúti", xName: "Morango", xIcon: "🍓", yName: "Abacate", yIcon: "🥑", unit: "R$" },
    { badge: "🍦 Sorveteria", xName: "Picolé", xIcon: "🍧", yName: "Casquinha", yIcon: "🍦", unit: "R$" }
  ];

  // ==========================================================================
  // Utilitários Matemáticos e Formatação Algébrica Limpa
  // ==========================================================================
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function fmtSigned(n) {
    return n < 0 ? `−${Math.abs(n)}` : String(n);
  }

  function fmtEquation(a, b, c) {
    const parts = [];
    if (a !== 0) {
      if (a === 1) parts.push("x");
      else if (a === -1) parts.push("−x");
      else parts.push(`${fmtSigned(a)}x`);
    }
    if (b !== 0) {
      if (parts.length === 0) {
        if (b === 1) parts.push("y");
        else if (b === -1) parts.push("−y");
        else parts.push(`${fmtSigned(b)}y`);
      } else {
        const sign = b > 0 ? "+" : "−";
        const absB = Math.abs(b);
        parts.push(`${sign} ${absB === 1 ? "y" : absB + "y"}`);
      }
    }
    return `${parts.join(" ")} = ${fmtSigned(c)}`;
  }

  function buildComboDesc(a, b, c, theme) {
    if (a <= 0 || b <= 0) return null;
    const xPart = `${a}× ${theme.xIcon}`;
    const yPart = `${b}× ${theme.yIcon}`;
    return `${xPart} + ${yPart} = ${theme.unit} ${c}`;
  }

  // Gera resolução passo a passo exata para Adição e Substituição
  function buildStepByStep(sys) {
    const { a1, b1, c1, a2, b2, c2, xSol, ySol } = sys;
    const eq1 = fmtEquation(a1, b1, c1);
    const eq2 = fmtEquation(a2, b2, c2);

    // --- 1. MÉTODO DA ADIÇÃO ---
    const adicao = [];
    adicao.push(`Sistema dado: (I) <code>${eq1}</code> e (II) <code>${eq2}</code>.`);

    // Escolhe eliminar y se for mais simples, senão x
    const elimY = Math.abs(b1) === Math.abs(b2) || Math.abs(b1) === 1 || Math.abs(b2) === 1;
    if (elimY) {
      const m = Math.abs(b1 * b2) / gcd(b1, b2);
      const k1 = m / b1;
      const k2 = -m / b2;
      const na1 = a1 * k1, nb1 = b1 * k1, nc1 = c1 * k1;
      const na2 = a2 * k2, nb2 = b2 * k2, nc2 = c2 * k2;
      if (k1 === 1 && k2 === 1) {
        adicao.push(`Os coeficientes de <strong>y</strong> já são opostos (${fmtSigned(b1)} e ${fmtSigned(b2)}). Somamos diretamente (I) + (II):`);
      } else if (k1 === 1 && k2 === -1) {
        adicao.push(`Multiplicamos a equação (II) por <strong>−1</strong> para cancelar <strong>y</strong>: <code>${fmtEquation(na2, nb2, nc2)}</code>.`);
      } else {
        const multNotes = [];
        if (k1 !== 1) multNotes.push(`(I) por <strong>${fmtSigned(k1)}</strong> → <code>${fmtEquation(na1, nb1, nc1)}</code>`);
        if (k2 !== 1) multNotes.push(`(II) por <strong>${fmtSigned(k2)}</strong> → <code>${fmtEquation(na2, nb2, nc2)}</code>`);
        adicao.push(`Para cancelar <strong>y</strong>, multiplicamos ${multNotes.join(" e ")}.`);
      }
      const sumA = na1 + na2;
      const sumC = nc1 + nc2;
      adicao.push(`Somando as duas equações: <code>${fmtSigned(sumA)}x = ${fmtSigned(sumC)}</code> ⇒ <code>x = ${fmtSigned(xSol)}</code>.`);
      adicao.push(`Substituindo <code>x = ${fmtSigned(xSol)}</code> em (I): <code>${fmtSigned(a1)}·(${fmtSigned(xSol)}) ${b1 >= 0 ? "+" : "−"} ${Math.abs(b1) === 1 ? "" : Math.abs(b1)}y = ${fmtSigned(c1)}</code> ⇒ <code>y = ${fmtSigned(ySol)}</code>.`);
      adicao.push(`Solução final (ponto de interseção): <code>(${fmtSigned(xSol)}, ${fmtSigned(ySol)})</code>.`);
    } else {
      const m = Math.abs(a1 * a2) / gcd(a1, a2);
      const k1 = m / a1;
      const k2 = -m / a2;
      const na1 = a1 * k1, nb1 = b1 * k1, nc1 = c1 * k1;
      const na2 = a2 * k2, nb2 = b2 * k2, nc2 = c2 * k2;
      const multNotes = [];
      if (k1 !== 1) multNotes.push(`(I) por <strong>${fmtSigned(k1)}</strong> → <code>${fmtEquation(na1, nb1, nc1)}</code>`);
      if (k2 !== 1) multNotes.push(`(II) por <strong>${fmtSigned(k2)}</strong> → <code>${fmtEquation(na2, nb2, nc2)}</code>`);
      adicao.push(multNotes.length
        ? `Para cancelar <strong>x</strong>, multiplicamos ${multNotes.join(" e ")}.`
        : `Os coeficientes de <strong>x</strong> já são opostos. Somamos diretamente (I) + (II):`);
      const sumB = nb1 + nb2;
      const sumC = nc1 + nc2;
      adicao.push(`Somando as duas equações: <code>${fmtSigned(sumB)}y = ${fmtSigned(sumC)}</code> ⇒ <code>y = ${fmtSigned(ySol)}</code>.`);
      adicao.push(`Substituindo <code>y = ${fmtSigned(ySol)}</code> em (I): <code>${fmtSigned(a1)}x ${b1 >= 0 ? "+" : "−"} ${Math.abs(b1)}·(${fmtSigned(ySol)}) = ${fmtSigned(c1)}</code> ⇒ <code>x = ${fmtSigned(xSol)}</code>.`);
      adicao.push(`Solução final (ponto de interseção): <code>(${fmtSigned(xSol)}, ${fmtSigned(ySol)})</code>.`);
    }

    // --- 2. MÉTODO DA SUBSTITUIÇÃO ---
    const substituicao = [];
    substituicao.push(`Partimos do sistema: (I) <code>${eq1}</code> e (II) <code>${eq2}</code>.`);

    if (Math.abs(b1) === 1) {
      const signA = -a1 / b1;
      const constC = c1 / b1;
      const exprY = `${fmtSigned(constC)} ${signA >= 0 ? "+" : "−"} ${Math.abs(signA) === 1 ? "x" : Math.abs(signA) + "x"}`;
      substituicao.push(`Isolamos <strong>y</strong> na equação (I): <code>y = ${exprY}</code>.`);
      const coefX = a2 + b2 * signA;
      const rhs = c2 - b2 * constC;
      substituicao.push(`Substituímos em (II): <code>${fmtSigned(a2)}x ${b2 >= 0 ? "+" : "−"} ${Math.abs(b2)}(${exprY}) = ${fmtSigned(c2)}</code>.`);
      substituicao.push(`Simplificando: <code>${fmtSigned(coefX)}x = ${fmtSigned(rhs)}</code> ⇒ <code>x = ${fmtSigned(xSol)}</code>.`);
      substituicao.push(`Voltando à expressão isolada: <code>y = ${fmtSigned(constC)} ${signA >= 0 ? "+" : "−"} ${Math.abs(signA)}·(${fmtSigned(xSol)}) = ${fmtSigned(ySol)}</code>.`);
    } else if (Math.abs(a1) === 1) {
      const signB = -b1 / a1;
      const constC = c1 / a1;
      const exprX = `${fmtSigned(constC)} ${signB >= 0 ? "+" : "−"} ${Math.abs(signB) === 1 ? "y" : Math.abs(signB) + "y"}`;
      substituicao.push(`Isolamos <strong>x</strong> na equação (I): <code>x = ${exprX}</code>.`);
      const coefY = b2 + a2 * signB;
      const rhs = c2 - a2 * constC;
      substituicao.push(`Substituímos em (II): <code>${fmtSigned(a2)}(${exprX}) ${b2 >= 0 ? "+" : "−"} ${Math.abs(b2)}y = ${fmtSigned(c2)}</code>.`);
      substituicao.push(`Simplificando: <code>${fmtSigned(coefY)}y = ${fmtSigned(rhs)}</code> ⇒ <code>y = ${fmtSigned(ySol)}</code>.`);
      substituicao.push(`Voltando à expressão isolada: <code>x = ${fmtSigned(constC)} ${signB >= 0 ? "+" : "−"} ${Math.abs(signB)}·(${fmtSigned(ySol)}) = ${fmtSigned(xSol)}</code>.`);
    } else if (Math.abs(b2) === 1) {
      const signA = -a2 / b2;
      const constC = c2 / b2;
      const exprY = `${fmtSigned(constC)} ${signA >= 0 ? "+" : "−"} ${Math.abs(signA) === 1 ? "x" : Math.abs(signA) + "x"}`;
      substituicao.push(`Isolamos <strong>y</strong> na equação (II): <code>y = ${exprY}</code>.`);
      const coefX = a1 + b1 * signA;
      const rhs = c1 - b1 * constC;
      substituicao.push(`Substituímos em (I): <code>${fmtSigned(a1)}x ${b1 >= 0 ? "+" : "−"} ${Math.abs(b1)}(${exprY}) = ${fmtSigned(c1)}</code>.`);
      substituicao.push(`Simplificando: <code>${fmtSigned(coefX)}x = ${fmtSigned(rhs)}</code> ⇒ <code>x = ${fmtSigned(xSol)}</code>.`);
      substituicao.push(`Voltando à expressão isolada: <code>y = ${fmtSigned(ySol)}</code>.`);
    } else {
      substituicao.push(`Isolando <strong>y</strong> em (I): <code>y = (${fmtSigned(c1)} − ${fmtSigned(a1)}x) / ${fmtSigned(b1)}</code>.`);
      substituicao.push(`Substituindo na equação (II) e multiplicando ambos os lados por ${fmtSigned(b1)}, obtemos <code>x = ${fmtSigned(xSol)}</code>.`);
      substituicao.push(`Substituindo <code>x = ${fmtSigned(xSol)}</code> de volta em (I): <code>y = ${fmtSigned(ySol)}</code>.`);
    }
    substituicao.push(`Par ordenado verificado: <code>(${fmtSigned(xSol)}, ${fmtSigned(ySol)})</code>.`);

    return { adicao: adicao, substituicao: substituicao };
  }

  // ==========================================================================
  // Gerador Procedural de Sistemas 2x2 Limpos (3 Níveis)
  // ==========================================================================
  function generateChallenge(level, idx) {
    const theme = FEIRA_THEMES[(idx + randInt(0, FEIRA_THEMES.length - 1)) % FEIRA_THEMES.length];
    let a1, b1, a2, b2, xSol, ySol, story, title, isFeira, badge;

    if (level === "facil") {
      // Soluções inteiras positivas limpas em [1..7]
      xSol = randInt(2, 7);
      ySol = randInt(1, 6);
      if (xSol === ySol) ySol = Math.max(1, ySol - 1);

      const pattern = randInt(0, 2);
      if (pattern === 0) {
        // x + y = c1 ; x - y = c2 (soma direta!)
        a1 = 1; b1 = 1; a2 = 1; b2 = -1;
        isFeira = false;
        badge = "🔢 Problema Numérico";
        title = "Dois números misteriosos";
        story = `A soma de dois números x e y é ${xSol + ySol}, e a diferença (x − y) é ${fmtSigned(xSol - ySol)}. Some as duas equações para eliminar y!`;
      } else if (pattern === 1) {
        // 2x + y = c1 ; x + y = c2 (subtração direta na feira!)
        a1 = 2; b1 = 1; a2 = 1; b2 = 1;
        isFeira = true;
        badge = theme.badge;
        title = `Combo na ${theme.badge.replace(/^[^\s]+\s/, "")}`;
        story = `Um cliente pagou ${theme.unit} ${a1 * xSol + b1 * ySol} por 2 ${theme.xName} e 1 ${theme.yName}. Outro pagou ${theme.unit} ${a2 * xSol + b2 * ySol} por 1 ${theme.xName} e 1 ${theme.yName}. Qual o preço de cada item?`;
      } else {
        // x + 2y = c1 ; x + y = c2 (subtração direta na feira!)
        a1 = 1; b1 = 2; a2 = 1; b2 = 1;
        isFeira = true;
        badge = theme.badge;
        title = `Desconto do dia na ${theme.badge.replace(/^[^\s]+\s/, "")}`;
        story = `Na barraca, 1 ${theme.xName} e 2 ${theme.yName} custam ${theme.unit} ${a1 * xSol + b1 * ySol}, enquanto 1 ${theme.xName} e 1 ${theme.yName} custam ${theme.unit} ${a2 * xSol + b2 * ySol}. Descubra x e y!`;
      }
    } else if (level === "medio") {
      xSol = randInt(2, 7);
      ySol = randInt(1, 7);
      const pattern = randInt(0, 2);
      if (pattern === 0) {
        // 2x + y = c1 ; 3x + 2y = c2 (multiplicar linha 1 por -2)
        a1 = 2; b1 = 1; a2 = 3; b2 = 2;
        isFeira = true;
        badge = theme.badge;
        title = `Dois combos na ${theme.badge.replace(/^[^\s]+\s/, "")}`;
        story = `O Combo 1 (2 ${theme.xName} + 1 ${theme.yName}) sai por ${theme.unit} ${a1 * xSol + b1 * ySol}. O Combo 2 (3 ${theme.xName} + 2 ${theme.yName}) sai por ${theme.unit} ${a2 * xSol + b2 * ySol}. Encontre os preços unitários x e y.`;
      } else if (pattern === 1) {
        // x + 2y = c1 ; 2x + 3y = c2
        a1 = 1; b1 = 2; a2 = 2; b2 = 3;
        isFeira = true;
        badge = theme.badge;
        title = `Feira da manhã (${theme.xName} e ${theme.yName})`;
        story = `1 ${theme.xName} e 2 ${theme.yName} custam ${theme.unit} ${a1 * xSol + b1 * ySol}. Já 2 ${theme.xName} e 3 ${theme.yName} custam ${theme.unit} ${a2 * xSol + b2 * ySol}. Use multiplicação de linha ou substituição!`;
      } else {
        // 3x - y = c1 ; x + 2y = c2 (pode ter solução positiva limpa)
        a1 = 3; b1 = -1; a2 = 1; b2 = 2;
        isFeira = false;
        badge = "🔢 Desafio Algébrico";
        title = "Sistema por multiplicação ou substituição";
        story = `Resolva o sistema 2×2 multiplicando uma das equações (ou isolando uma incógnita) para descobrir o par ordenado (x, y).`;
      }
    } else {
      // DIFÍCIL: contextualizado + clicar na interseção diretamente no plano cartesiano!
      xSol = randInt(1, 6);
      ySol = randInt(1, 6);
      const pattern = randInt(0, 2);
      if (pattern === 0) {
        // 2x + 3y = c1 ; 3x + y = c2
        a1 = 2; b1 = 3; a2 = 3; b2 = 1;
        isFeira = true;
        badge = `${theme.badge} • Gráfico`;
        title = `Encontro das Retas: ${theme.xName} e ${theme.yName}`;
        story = `Combo A: 2 ${theme.xName} + 3 ${theme.yName} = ${theme.unit} ${a1 * xSol + b1 * ySol}. Combo B: 3 ${theme.xName} + 1 ${theme.yName} = ${theme.unit} ${a2 * xSol + b2 * ySol}. Resolva e toque no ponto de interseção (x, y) no plano cartesiano!`;
      } else if (pattern === 1) {
        // 3x + 2y = c1 ; x - y = c2
        a1 = 3; b1 = 2; a2 = 1; b2 = -1;
        isFeira = false;
        badge = "📍 Interseção no Plano";
        title = "Localize o cruzamento das retas";
        story = `Resolva o sistema abaixo e marque diretamente no plano cartesiano o ponto exato (x, y) onde a Reta (I) cruza a Reta (II).`;
      } else {
        // 2x - y = c1 ; x + 2y = c2
        a1 = 2; b1 = -1; a2 = 1; b2 = 2;
        isFeira = false;
        badge = "📍 Interseção no Plano";
        title = "Ponto de equilíbrio do sistema";
        story = `Descubra o único par inteiro (x, y) que satisfaz as duas equações e clique sobre a interseção no gráfico.`;
      }
    }

    const c1 = a1 * xSol + b1 * ySol;
    const c2 = a2 * xSol + b2 * ySol;

    const sys = {
      a1: a1, b1: b1, c1: c1,
      a2: a2, b2: b2, c2: c2,
      xSol: xSol, ySol: ySol,
      title: title,
      story: story,
      badge: badge,
      isFeira: isFeira,
      theme: theme,
      requirePlotClick: level === "dificil",
      combo1: isFeira ? buildComboDesc(a1, b1, c1, theme) : null,
      combo2: isFeira ? buildComboDesc(a2, b2, c2, theme) : null
    };
    sys.steps = buildStepByStep(sys);
    return sys;
  }

  function generateSeries(level) {
    const arr = [];
    for (let i = 0; i < TOTAL_ROUNDS; i++) {
      arr.push(generateChallenge(level, i));
    }
    return arr;
  }

  // ==========================================================================
  // Áudio Sintetizado 100% Offline (Web Audio API)
  // ==========================================================================
  const AudioFX = (function () {
    let ctxAudio = null;
    let muted = false;

    function ensureCtx() {
      if (muted) return null;
      if (!ctxAudio) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctxAudio = new AC();
      }
      if (ctxAudio && ctxAudio.state === "suspended") {
        ctxAudio.resume().catch(function () {});
      }
      return ctxAudio;
    }

    function playTone(freq, dur, type, gainVal, delay) {
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime + (delay || 0);
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(gainVal || 0.08, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    return {
      setMuted: function (v) { muted = Boolean(v); },
      isMuted: function () { return muted; },
      tick: function (f) { playTone(f || 540, 0.05, "triangle", 0.05, 0); },
      good: function () {
        playTone(523.25, 0.12, "sine", 0.09, 0);
        playTone(659.25, 0.12, "sine", 0.09, 0.09);
        playTone(783.99, 0.18, "sine", 0.1, 0.18);
      },
      bad: function () {
        playTone(230, 0.14, "sawtooth", 0.06, 0);
        playTone(185, 0.18, "sawtooth", 0.06, 0.11);
      },
      fanfare: function () {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          playTone(f, 0.2, "triangle", 0.09, i * 0.1);
        });
      }
    };
  })();

  // ==========================================================================
  // Estado Global e DOM
  // ==========================================================================
  const state = {
    level: "facil",
    series: [],
    index: 0,
    score: 0,
    hits: 0,
    streak: 0,
    bestStreak: 0,
    solvedCurrent: false,
    attemptedCurrent: false,
    activeMethod: "adicao",
    pickedPoint: null, // { x, y } clicado no canvas (especialmente no Difícil)
    hoverPoint: null
  };

  const el = {
    btnMute: document.getElementById("btn-mute"),
    btnSteps: document.getElementById("btn-steps"),
    btnRestart: document.getElementById("btn-restart"),
    levelBtns: document.querySelectorAll(".level-btn"),
    hudRound: document.getElementById("hud-round"),
    hudStreak: document.getElementById("hud-streak"),
    hudScore: document.getElementById("hud-score"),
    hudHits: document.getElementById("hud-hits"),
    missionTag: document.getElementById("mission-tag"),
    themeBadge: document.getElementById("theme-badge"),
    problemTitle: document.getElementById("problem-title"),
    problemStory: document.getElementById("problem-story"),
    combosStrip: document.getElementById("combos-strip"),
    eq1Text: document.getElementById("eq1-text"),
    eq2Text: document.getElementById("eq2-text"),
    answerHeading: document.getElementById("answer-heading"),
    legendVars: document.getElementById("legend-vars"),
    labelX: document.getElementById("label-x"),
    labelY: document.getElementById("label-y"),
    inputX: document.getElementById("input-x"),
    inputY: document.getElementById("input-y"),
    stepBtns: document.querySelectorAll(".btn-step"),
    btnConfirm: document.getElementById("btn-confirm"),
    graphHint: document.getElementById("graph-hint"),
    planeCanvas: document.getElementById("plane-canvas"),
    stepsPanel: document.getElementById("steps-panel"),
    methodTabs: document.querySelectorAll(".method-tab"),
    stepsList: document.getElementById("steps-list"),
    feedbackBox: document.getElementById("feedback-box"),
    btnNext: document.getElementById("btn-next"),
    bestScoreDisplay: document.getElementById("best-score-display"),
    summaryModal: document.getElementById("summary-modal"),
    summaryIcon: document.getElementById("summary-icon"),
    summaryTitle: document.getElementById("summary-title"),
    summarySubtitle: document.getElementById("summary-subtitle"),
    sumScore: document.getElementById("sum-score"),
    sumHits: document.getElementById("sum-hits"),
    sumStreak: document.getElementById("sum-streak"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnNextLevel: document.getElementById("btn-next-level")
  };

  // ==========================================================================
  // Canvas HiDPI — Plano Cartesiano Interativo (Retas I e II + Interseção)
  // ==========================================================================
  const ctx = el.planeCanvas.getContext("2d");
  const GRID_MIN_X = -1;
  const GRID_MAX_X = 9;
  const GRID_MIN_Y = -1;
  const GRID_MAX_Y = 9;
  const PAD_LEFT = 42;
  const PAD_RIGHT = 24;
  const PAD_TOP = 24;
  const PAD_BOTTOM = 38;

  function setupCanvasHiDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.planeCanvas.width = Math.round(LOGICAL_WIDTH * dpr);
    el.planeCanvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function mathToCanvasX(x) {
    const usableW = LOGICAL_WIDTH - PAD_LEFT - PAD_RIGHT;
    return PAD_LEFT + ((x - GRID_MIN_X) / (GRID_MAX_X - GRID_MIN_X)) * usableW;
  }

  function mathToCanvasY(y) {
    const usableH = LOGICAL_HEIGHT - PAD_TOP - PAD_BOTTOM;
    return PAD_TOP + ((GRID_MAX_Y - y) / (GRID_MAX_Y - GRID_MIN_Y)) * usableH;
  }

  function canvasToMath(cx, cy) {
    const usableW = LOGICAL_WIDTH - PAD_LEFT - PAD_RIGHT;
    const usableH = LOGICAL_HEIGHT - PAD_TOP - PAD_BOTTOM;
    const x = Math.round(GRID_MIN_X + ((cx - PAD_LEFT) / usableW) * (GRID_MAX_X - GRID_MIN_X));
    const y = Math.round(GRID_MAX_Y - ((cy - PAD_TOP) / usableH) * (GRID_MAX_Y - GRID_MIN_Y));
    return {
      x: Math.max(GRID_MIN_X, Math.min(GRID_MAX_X, x)),
      y: Math.max(GRID_MIN_Y, Math.min(GRID_MAX_Y, y))
    };
  }

  function drawLineEquation(a, b, c, color) {
    // Encontra dois pontos extremos dentro da caixa visível
    const pts = [];
    if (b !== 0) {
      const yAtMin = (c - a * GRID_MIN_X) / b;
      const yAtMax = (c - a * GRID_MAX_X) / b;
      if (yAtMin >= GRID_MIN_Y - 0.5 && yAtMin <= GRID_MAX_Y + 0.5) pts.push({ x: GRID_MIN_X, y: yAtMin });
      if (yAtMax >= GRID_MIN_Y - 0.5 && yAtMax <= GRID_MAX_Y + 0.5) pts.push({ x: GRID_MAX_X, y: yAtMax });
    }
    if (a !== 0) {
      const xAtMin = (c - b * GRID_MIN_Y) / a;
      const xAtMax = (c - b * GRID_MAX_Y) / a;
      if (xAtMin >= GRID_MIN_X - 0.5 && xAtMin <= GRID_MAX_X + 0.5) pts.push({ x: xAtMin, y: GRID_MIN_Y });
      if (xAtMax >= GRID_MIN_X - 0.5 && xAtMax <= GRID_MAX_X + 0.5) pts.push({ x: xAtMax, y: GRID_MAX_Y });
    }
    if (pts.length < 2) return;

    // Pega o par mais distante para desenhar a reta inteira
    let pA = pts[0];
    let pB = pts[1];
    let maxD = -1;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d > maxD) {
          maxD = d;
          pA = pts[i];
          pB = pts[j];
        }
      }
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(PAD_LEFT, PAD_TOP, LOGICAL_WIDTH - PAD_LEFT - PAD_RIGHT, LOGICAL_HEIGHT - PAD_TOP - PAD_BOTTOM);
    ctx.clip();

    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mathToCanvasX(pA.x), mathToCanvasY(pA.y));
    ctx.lineTo(mathToCanvasX(pB.x), mathToCanvasY(pB.y));
    ctx.stroke();
    ctx.restore();
  }

  function drawPlane() {
    const sys = state.series[state.index];
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Fundo escuro de alto contraste
    ctx.fillStyle = "#070e1c";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Grade quadriculada
    for (let gx = GRID_MIN_X; gx <= GRID_MAX_X; gx++) {
      const px = mathToCanvasX(gx);
      ctx.strokeStyle = gx === 0 ? "#94a3b8" : "rgba(148, 163, 184, 0.18)";
      ctx.lineWidth = gx === 0 ? 2.2 : 1;
      ctx.beginPath();
      ctx.moveTo(px, PAD_TOP);
      ctx.lineTo(px, LOGICAL_HEIGHT - PAD_BOTTOM);
      ctx.stroke();

      ctx.font = "700 11px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = gx === 0 ? "#f8fafc" : "#94a3b8";
      ctx.fillText(String(gx), px, LOGICAL_HEIGHT - PAD_BOTTOM + 16);
    }

    for (let gy = GRID_MIN_Y; gy <= GRID_MAX_Y; gy++) {
      const py = mathToCanvasY(gy);
      ctx.strokeStyle = gy === 0 ? "#94a3b8" : "rgba(148, 163, 184, 0.18)";
      ctx.lineWidth = gy === 0 ? 2.2 : 1;
      ctx.beginPath();
      ctx.moveTo(PAD_LEFT, py);
      ctx.lineTo(LOGICAL_WIDTH - PAD_RIGHT, py);
      ctx.stroke();

      ctx.font = "700 11px ui-monospace, monospace";
      ctx.textAlign = "right";
      ctx.fillStyle = gy === 0 ? "#f8fafc" : "#94a3b8";
      ctx.fillText(String(gy), PAD_LEFT - 8, py + 4);
    }

    // Rótulos dos eixos
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.fillStyle = "#e2e8f0";
    ctx.textAlign = "right";
    ctx.fillText("x", LOGICAL_WIDTH - PAD_RIGHT + 14, mathToCanvasY(0) + 4);
    ctx.textAlign = "center";
    ctx.fillText("y", mathToCanvasX(0), PAD_TOP - 8);

    if (!sys) return;

    // Plota as duas retas do sistema
    drawLineEquation(sys.a1, sys.b1, sys.c1, "#38bdf8");
    drawLineEquation(sys.a2, sys.b2, sys.c2, "#f59e0b");

    // Prévia de mira no modo Difícil (hover)
    if (sys.requirePlotClick && !state.solvedCurrent && state.hoverPoint) {
      const hx = mathToCanvasX(state.hoverPoint.x);
      const hy = mathToCanvasY(state.hoverPoint.y);
      ctx.strokeStyle = "rgba(192, 132, 252, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(hx, PAD_TOP);
      ctx.lineTo(hx, LOGICAL_HEIGHT - PAD_BOTTOM);
      ctx.moveTo(PAD_LEFT, hy);
      ctx.lineTo(LOGICAL_WIDTH - PAD_RIGHT, hy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Ponto selecionado pelo aluno (antes de acertar)
    if (state.pickedPoint && !state.solvedCurrent) {
      const px = mathToCanvasX(state.pickedPoint.x);
      const py = mathToCanvasY(state.pickedPoint.y);
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(192, 132, 252, 0.35)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#c084fc";
      ctx.fill();

      ctx.font = "800 12px ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = "#e9d5ff";
      ctx.fillText(`(${state.pickedPoint.x}, ${state.pickedPoint.y})`, Math.min(px + 10, LOGICAL_WIDTH - 80), Math.max(py - 10, PAD_TOP + 16));
    }

    // Ponto de interseção confirmado (quando resolvido!)
    if (state.solvedCurrent) {
      const sx = mathToCanvasX(sys.xSol);
      const sy = mathToCanvasY(sys.ySol);
      const ox = mathToCanvasX(0);
      const oy = mathToCanvasY(0);

      // Projeções tracejadas nos eixos x e y
      ctx.strokeStyle = "rgba(34, 197, 94, 0.65)";
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, oy);
      ctx.moveTo(sx, sy);
      ctx.lineTo(ox, sy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Halo verde
      ctx.beginPath();
      ctx.arc(sx, sy, 13, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(34, 197, 94, 0.28)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = "#22c55e";
      ctx.fill();
      ctx.strokeStyle = "#052e16";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Etiqueta do ponto (x, y)
      const label = `(${sys.xSol}, ${sys.ySol}) ✓`;
      const boxW = 84;
      const boxH = 24;
      const bx = Math.min(sx + 10, LOGICAL_WIDTH - PAD_RIGHT - boxW);
      const by = Math.max(sy - 30, PAD_TOP + 4);
      ctx.fillStyle = "#052e16";
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 7);
      ctx.fill();
      ctx.stroke();

      ctx.font = "800 12px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#86efac";
      ctx.fillText(label, bx + boxW / 2, by + 16);
    }
  }

  // Pointer Events no Plano Cartesiano
  function getPointerGrid(evt) {
    const rect = el.planeCanvas.getBoundingClientRect();
    const cx = ((evt.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
    const cy = ((evt.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;
    return canvasToMath(cx, cy);
  }

  el.planeCanvas.addEventListener("pointermove", function (evt) {
    const sys = state.series[state.index];
    if (!sys || !sys.requirePlotClick || state.solvedCurrent) return;
    state.hoverPoint = getPointerGrid(evt);
    drawPlane();
  });

  el.planeCanvas.addEventListener("pointerleave", function () {
    state.hoverPoint = null;
    drawPlane();
  });

  el.planeCanvas.addEventListener("pointerdown", function (evt) {
    const sys = state.series[state.index];
    if (!sys || state.solvedCurrent) return;
    const pt = getPointerGrid(evt);
    state.pickedPoint = pt;
    el.inputX.value = String(pt.x);
    el.inputY.value = String(pt.y);
    AudioFX.tick(580);
    drawPlane();
  });

  // ==========================================================================
  // Fluxo do Jogo, Validação e Passo a Passo
  // ==========================================================================
  function updateHUD() {
    el.hudRound.textContent = `${Math.min(state.index + 1, TOTAL_ROUNDS)} / ${TOTAL_ROUNDS}`;
    el.hudStreak.textContent = `${state.streak} 🔥`;
    el.hudScore.textContent = String(state.score);
    el.hudHits.textContent = String(state.hits);
  }

  function loadBestScore() {
    if (window.HubBridge && typeof window.HubBridge.getProgresso === "function") {
      const prog = window.HubBridge.getProgresso(GAME_SLUG);
      if (prog && prog.melhorPontuacao !== null && prog.melhorPontuacao !== undefined) {
        el.bestScoreDisplay.textContent = `${prog.melhorPontuacao} pts`;
        return;
      }
    }
    el.bestScoreDisplay.textContent = "—";
  }

  function setFeedback(html, kind) {
    el.feedbackBox.className = "feedback-box" + (kind ? ` ${kind}` : "");
    el.feedbackBox.innerHTML = html;
  }

  function renderStepsPanel() {
    const sys = state.series[state.index];
    if (!sys) return;
    const list = sys.steps[state.activeMethod] || [];
    el.stepsList.innerHTML = "";
    list.forEach(function (stepHtml) {
      const li = document.createElement("li");
      li.innerHTML = stepHtml;
      el.stepsList.appendChild(li);
    });
  }

  function loadChallenge() {
    const sys = state.series[state.index];
    if (!sys) return;

    state.solvedCurrent = false;
    state.attemptedCurrent = false;
    state.pickedPoint = null;
    state.hoverPoint = null;

    el.btnNext.hidden = true;
    el.stepsPanel.hidden = true;
    el.btnSteps.disabled = true;
    el.btnSteps.setAttribute("aria-expanded", "false");
    el.btnConfirm.disabled = false;
    el.inputX.disabled = false;
    el.inputY.disabled = false;
    el.inputX.value = "0";
    el.inputY.value = "0";

    const lvlLabel = state.level === "facil" ? "FÁCIL" : state.level === "medio" ? "MÉDIO" : "DIFÍCIL";
    el.missionTag.textContent = `DESAFIO ${state.index + 1} • ${lvlLabel}`;
    el.themeBadge.textContent = sys.badge;
    el.problemTitle.textContent = sys.title;
    el.problemStory.textContent = sys.story;

    // Cartões de combos visuais
    el.combosStrip.innerHTML = "";
    if (sys.isFeira && sys.combo1 && sys.combo2) {
      const c1 = document.createElement("div");
      c1.className = "combo-card c1";
      c1.innerHTML = `<span class="combo-title">Equação (I) • Combo 1</span><span class="combo-icons">${sys.combo1}</span>`;
      const c2 = document.createElement("div");
      c2.className = "combo-card c2";
      c2.innerHTML = `<span class="combo-title">Equação (II) • Combo 2</span><span class="combo-icons">${sys.combo2}</span>`;
      el.combosStrip.appendChild(c1);
      el.combosStrip.appendChild(c2);
      el.legendVars.textContent = `x = ${sys.theme.xIcon} ${sys.theme.xName} • y = ${sys.theme.yIcon} ${sys.theme.yName}`;
      el.labelX.textContent = `x (${sys.theme.xIcon} ${sys.theme.unit})`;
      el.labelY.textContent = `y (${sys.theme.yIcon} ${sys.theme.unit})`;
    } else {
      el.legendVars.textContent = "Par ordenado (x, y) inteiro";
      el.labelX.textContent = "Valor de x";
      el.labelY.textContent = "Valor de y";
    }

    el.eq1Text.textContent = fmtEquation(sys.a1, sys.b1, sys.c1);
    el.eq2Text.textContent = fmtEquation(sys.a2, sys.b2, sys.c2);

    if (sys.requirePlotClick) {
      el.answerHeading.textContent = "Toque na interseção no gráfico ou ajuste (x, y)";
      el.graphHint.textContent = "Clique/toque diretamente no cruzamento das duas retas!";
      el.planeCanvas.classList.add("clickable");
      setFeedback("No nível <strong>Difícil</strong>, toque diretamente no ponto de interseção das duas retas no plano cartesiano (os campos x e y acompanham seu toque) e clique em <strong>Confirmar</strong>!", "");
    } else {
      el.answerHeading.textContent = "Informe a solução exata (x, y)";
      el.graphHint.textContent = "As retas já estão traçadas — encontre o cruzamento (x, y)";
      el.planeCanvas.classList.remove("clickable");
      setFeedback("Resolva o sistema para descobrir <strong>x</strong> e <strong>y</strong>. Após a primeira tentativa, o botão <strong>📖 Resolução Passo a Passo</strong> fica liberado!", "");
    }

    renderStepsPanel();
    updateHUD();
    drawPlane();
  }

  function verifyAnswer() {
    const sys = state.series[state.index];
    if (!sys || state.solvedCurrent) return;

    const ux = parseInt(el.inputX.value, 10);
    const uy = parseInt(el.inputY.value, 10);
    if (!Number.isFinite(ux) || !Number.isFinite(uy)) {
      AudioFX.bad();
      setFeedback("Digite valores inteiros válidos para <strong>x</strong> e <strong>y</strong>.", "bad");
      return;
    }

    state.attemptedCurrent = true;
    el.btnSteps.disabled = false;

    if (ux === sys.xSol && uy === sys.ySol) {
      state.solvedCurrent = true;
      state.hits += 1;
      state.streak += 1;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;

      const basePts = state.level === "facil" ? 100 : state.level === "medio" ? 130 : 160;
      const streakBonus = Math.min(state.streak - 1, 5) * 20;
      const gained = basePts + streakBonus;
      state.score += gained;

      el.btnConfirm.disabled = true;
      el.inputX.disabled = true;
      el.inputY.disabled = true;
      AudioFX.good();

      const extraCtx = sys.isFeira
        ? ` (${sys.theme.xIcon} ${sys.theme.xName} = ${sys.theme.unit} ${sys.xSol} e ${sys.theme.yIcon} ${sys.theme.yName} = ${sys.theme.unit} ${sys.ySol})`
        : "";
      setFeedback(`<strong>✓ Exato! (+${gained} pts)</strong> As duas retas se cruzam exatamente em <strong>(${sys.xSol}, ${sys.ySol})</strong>${extraCtx}. Clique em <strong>📖 Resolução Passo a Passo</strong> se quiser comparar Adição e Substituição!`, "good");
      el.btnNext.textContent = state.index + 1 >= TOTAL_ROUNDS ? "Ver Resumo da Série →" : "Próximo Desafio →";
      el.btnNext.hidden = false;

      if (window.HubBridge) {
        window.HubBridge.registrarProgresso(GAME_SLUG, { pontuacao: state.score, acertos: 1 });
        loadBestScore();
      }
      updateHUD();
      drawPlane();
    } else {
      state.streak = 0;
      state.pickedPoint = { x: ux, y: uy };
      AudioFX.bad();

      const val1 = sys.a1 * ux + sys.b1 * uy;
      const val2 = sys.a2 * ux + sys.b2 * uy;
      const check1 = val1 === sys.c1 ? "satisfaz (I) ✓" : `dá ${val1} em (I), mas precisa dar ${sys.c1}`;
      const check2 = val2 === sys.c2 ? "satisfaz (II) ✓" : `dá ${val2} em (II), mas precisa dar ${sys.c2}`;
      setFeedback(`<strong>✗ Ainda não!</strong> O par <strong>(${ux}, ${uy})</strong> ${check1} e ${check2}. Confira onde as retas se cruzam no gráfico ou abra <strong>📖 Resolução Passo a Passo</strong>!`, "bad");
      updateHUD();
      drawPlane();
    }
  }

  function showSummary() {
    AudioFX.fanfare();
    el.sumScore.textContent = String(state.score);
    el.sumHits.textContent = `${state.hits} / ${TOTAL_ROUNDS}`;
    el.sumStreak.textContent = String(state.bestStreak);

    if (state.hits === TOTAL_ROUNDS) {
      el.summaryIcon.textContent = "🏆";
      el.summaryTitle.textContent = "Mestre dos Sistemas Lineares!";
      el.summarySubtitle.textContent = "Você acertou todos os sistemas e dominou o ponto de interseção.";
    } else if (state.hits >= 6) {
      el.summaryIcon.textContent = "🎯";
      el.summaryTitle.textContent = "Excelente Desempenho!";
      el.summarySubtitle.textContent = "Você já relaciona muito bem álgebra e plano cartesiano.";
    } else {
      el.summaryIcon.textContent = "📊";
      el.summaryTitle.textContent = "Série Concluída!";
      el.summarySubtitle.textContent = "Use a Resolução Passo a Passo para revisar Adição e Substituição.";
    }

    el.btnNextLevel.hidden = state.level === "dificil";
    el.summaryModal.hidden = false;
  }

  function startSeries(level) {
    state.level = level;
    state.series = generateSeries(level);
    state.index = 0;
    state.score = 0;
    state.hits = 0;
    state.streak = 0;
    state.bestStreak = 0;
    el.summaryModal.hidden = true;

    el.levelBtns.forEach(function (btn) {
      const active = btn.dataset.level === level;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    loadChallenge();
  }

  // ==========================================================================
  // Eventos de Interface
  // ==========================================================================
  el.btnMute.addEventListener("click", function () {
    const nextMuted = !AudioFX.isMuted();
    AudioFX.setMuted(nextMuted);
    el.btnMute.setAttribute("aria-pressed", String(nextMuted));
    el.btnMute.textContent = nextMuted ? "🔇 Som: Mudo" : "🔊 Som: Ligado";
  });

  el.btnSteps.addEventListener("click", function () {
    if (el.btnSteps.disabled) return;
    const willShow = el.stepsPanel.hidden;
    el.stepsPanel.hidden = !willShow;
    el.btnSteps.setAttribute("aria-expanded", String(willShow));
    if (willShow) renderStepsPanel();
  });

  el.methodTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.activeMethod = tab.dataset.method;
      el.methodTabs.forEach(function (t) {
        const isSel = t === tab;
        t.classList.toggle("active", isSel);
        t.setAttribute("aria-selected", String(isSel));
      });
      renderStepsPanel();
    });
  });

  el.btnRestart.addEventListener("click", function () { startSeries(state.level); });

  el.levelBtns.forEach(function (btn) {
    btn.addEventListener("click", function () { startSeries(btn.dataset.level); });
  });

  el.stepBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state.solvedCurrent) return;
      const targetInput = btn.dataset.var === "x" ? el.inputX : el.inputY;
      const delta = Number(btn.dataset.delta);
      const curr = parseInt(targetInput.value, 10) || 0;
      targetInput.value = String(Math.max(-5, Math.min(12, curr + delta)));
      state.pickedPoint = { x: parseInt(el.inputX.value, 10) || 0, y: parseInt(el.inputY.value, 10) || 0 };
      AudioFX.tick(500);
      drawPlane();
    });
  });

  [el.inputX, el.inputY].forEach(function (inp) {
    inp.addEventListener("input", function () {
      const vx = parseInt(el.inputX.value, 10);
      const vy = parseInt(el.inputY.value, 10);
      if (Number.isFinite(vx) && Number.isFinite(vy)) {
        state.pickedPoint = { x: vx, y: vy };
        drawPlane();
      }
    });
    inp.addEventListener("keydown", function (evt) {
      if (evt.key === "Enter") {
        evt.preventDefault();
        verifyAnswer();
      }
    });
  });

  el.btnConfirm.addEventListener("click", verifyAnswer);

  el.btnNext.addEventListener("click", function () {
    if (state.index + 1 >= TOTAL_ROUNDS) {
      showSummary();
    } else {
      state.index += 1;
      loadChallenge();
    }
  });

  el.btnPlayAgain.addEventListener("click", function () { startSeries(state.level); });
  el.btnNextLevel.addEventListener("click", function () {
    startSeries(state.level === "facil" ? "medio" : "dificil");
  });

  window.addEventListener("resize", function () {
    setupCanvasHiDPI();
    drawPlane();
  });

  // Inicialização
  setupCanvasHiDPI();
  loadBestScore();
  startSeries("facil");
})();
