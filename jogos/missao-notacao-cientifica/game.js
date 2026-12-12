// ============================================================================
// Missão Notação Científica — 8º Ano EF (BNCC EF08MA01)
// Fluxo Sequencial Obrigatório em 4 Etapas:
//   Etapa 1 (Vírgula) -> Etapa 2 (Expoente) -> Etapa 3 (Comparação) -> Etapa 4 (Operação)
// 100% Offline • Canvas HiDPI • Pointer Events • HubBridge • Web Audio API
// ============================================================================
(function () {
  "use strict";

  const GAME_SLUG = "missao-notacao-cientifica";
  const TOTAL_MISSIONS = 6;
  const LOGICAL_WIDTH = 960;
  const LOGICAL_HEIGHT = 210;
  const MIN_EXP = -12;
  const MAX_EXP = 12;

  const SCALE_LANDMARKS = [
    { exp: -10, label: "Átomo", icon: "⚛", detail: "≈ 10⁻¹⁰ m (diâmetro atômico)" },
    { exp: -7,  label: "Vírus", icon: "🦠", detail: "≈ 10⁻⁷ m (vírus típico)" },
    { exp: -6,  label: "Bactéria", icon: "🧫", detail: "≈ 10⁻⁶ m (bactéria)" },
    { exp: -5,  label: "Célula", icon: "🔴", detail: "≈ 10⁻⁵ m (célula humana)" },
    { exp: -3,  label: "Areia", icon: "⏳", detail: "≈ 10⁻³ m (grão de areia)" },
    { exp: 0,   label: "Humano", icon: "🧑", detail: "≈ 10⁰ m (1 metro)" },
    { exp: 3,   label: "Montanha", icon: "⛰", detail: "≈ 10³ m (quilômetro)" },
    { exp: 7,   label: "Terra", icon: "🌍", detail: "≈ 10⁷ m (diâmetro da Terra)" },
    { exp: 8,   label: "Lua", icon: "🌙", detail: "≈ 10⁸ m (Terra–Lua)" },
    { exp: 11,  label: "Sol", icon: "☀", detail: "≈ 10¹¹ m (Terra–Sol)" }
  ];

  const LARGE_TEMPLATES = [
    { title: "Distância média Terra–Lua", unit: "km", digits: "384000", context: "Converta a distância Terra–Lua, compare sua ordem de grandeza e resolva a operação final.", badge: "🌙 Escala Planetária", scaleExp: 8 },
    { title: "Velocidade da luz no vácuo", unit: "m/s", digits: "300000000", context: "A luz percorre 300 milhões de metros por segundo.", badge: "✨ Escala Astronômica", scaleExp: 8 },
    { title: "Distância média Terra–Sol", unit: "km", digits: "150000000", context: "Uma Unidade Astronômica equivale a 150 milhões de quilômetros.", badge: "☀️ Escala Solar", scaleExp: 11 },
    { title: "População mundial aproximada", unit: "hab.", digits: "8000000000", context: "Represente 8 bilhões de habitantes em notação científica.", badge: "🌍 Escala Global", scaleExp: 9 },
    { title: "Diâmetro aproximado da Terra", unit: "m", digits: "12700000", context: "Diâmetro terrestre expresso em metros.", badge: "🌍 Escala Planetária", scaleExp: 7 },
    { title: "Diâmetro de Júpiter", unit: "km", digits: "143000", context: "O maior planeta do Sistema Solar tem 143 mil km de diâmetro.", badge: "🪐 Escala Planetária", scaleExp: 8 },
    { title: "Altitude de satélite geoestacionário", unit: "m", digits: "35800000", context: "Satélites de comunicação orbitam a 35,8 milhões de metros.", badge: "🛰️ Escala Orbital", scaleExp: 7 },
    { title: "Segundos em um ano comum", unit: "s", digits: "31500000", context: "Um ano possui aproximadamente 31,5 milhões de segundos.", badge: "⏱️ Escala Temporal", scaleExp: 7 }
  ];

  const SMALL_TEMPLATES = [
    { title: "Diâmetro de um átomo de hidrogênio", unit: "m", decimal: "0,0000000001", context: "O menor átomo da tabela periódica mede 0,1 nanômetro.", badge: "⚛️ Escala Atômica", scaleExp: -10 },
    { title: "Tamanho de um vírus influenza", unit: "m", decimal: "0,00000012", context: "Vírus são centenas de vezes menores que uma célula humana.", badge: "🦠 Escala Viral", scaleExp: -7 },
    { title: "Comprimento de uma bactéria E. coli", unit: "m", decimal: "0,0000025", context: "Comprimento típico de uma bactéria observada em microscópio.", badge: "🧫 Escala Bacteriana", scaleExp: -6 },
    { title: "Diâmetro de um glóbulo vermelho", unit: "m", decimal: "0,0000075", context: "As hemácias transportam oxigênio no sangue humano.", badge: "🔴 Escala Celular", scaleExp: -5 },
    { title: "Espessura de um fio de cabelo", unit: "m", decimal: "0,00008", context: "Um fio de cabelo fino mede cerca de 80 micrômetros.", badge: "🔬 Escala Microscópica", scaleExp: -5 },
    { title: "Diâmetro de um grão de pólen", unit: "m", decimal: "0,000035", context: "Grãos de pólen exigem microscópio óptico para medição.", badge: "🌼 Escala Microscópica", scaleExp: -5 },
    { title: "Espessura de uma folha de papel", unit: "m", decimal: "0,00012", context: "Uma folha sulfite comum tem 0,12 milímetro de espessura.", badge: "📄 Escala Milimétrica", scaleExp: -4 },
    { title: "Largura de uma fita de DNA", unit: "m", decimal: "0,000000002", context: "A dupla hélice do DNA tem cerca de 2 nanômetros de largura.", badge: "🧬 Escala Molecular", scaleExp: -9 }
  ];

  // ==========================================================================
  // Utilitários Matemáticos Exatos (sem erros de ponto flutuante)
  // ==========================================================================
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function toSuperscript(n) {
    const map = { "-": "−", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
    return String(n).split("").map(function (ch) { return map[ch] || ch; }).join("");
  }

  function fmtSignedExp(n) {
    if (n === 0) return "0";
    return n < 0 ? `−${Math.abs(n)}` : String(n);
  }

  function formatBR(num) {
    const fixed = Number(Number(num).toFixed(6));
    return String(fixed).replace(".", ",").replace("-", "−");
  }

  function formatSci(a, exp) {
    return `${formatBR(a)} × 10${toSuperscript(exp)}`;
  }

  function formatGroupedInt(digitsStr) {
    return digitsStr.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function formatDecimalSpacing(decStr) {
    const parts = decStr.split(",");
    if (parts.length < 2) return formatGroupedInt(decStr);
    const frac = parts[1].replace(/(\d{3})(?=\d)/g, "$1 ");
    return `${parts[0]},${frac}`;
  }

  // Compara exatamente dois números em notação científica normalizada (1 <= a < 10)
  function compareSciExact(aVal, aExp, bVal, bExp) {
    if (aExp > bExp) return ">";
    if (aExp < bExp) return "<";
    const ai = Math.round(aVal * 10000);
    const bi = Math.round(bVal * 10000);
    if (ai > bi) return ">";
    if (ai < bi) return "<";
    return "=";
  }

  // Constrói Etapa 3 (Comparação) acoplada ao valor A da missão
  function buildCompareStage(aVal, aExp, level) {
    const mode = randInt(0, 2);
    let bVal, bExp, bDisplay, subB;

    if (mode === 0) {
      // Expoente vizinho (±1) com mantissa contrastante
      const deltaExp = Math.random() < 0.5 ? 1 : -1;
      bExp = aExp + deltaExp;
      bVal = deltaExp > 0 ? randInt(12, 45) / 10 : randInt(55, 95) / 10;
      bDisplay = formatSci(bVal, bExp);
      subB = `Ordem: 10${toSuperscript(bExp)}`;
    } else if (mode === 1) {
      // Mesmo expoente, mantissa diferente
      bExp = aExp;
      do {
        bVal = randInt(12, 95) / 10;
      } while (Math.abs(bVal - aVal) < 0.4);
      bDisplay = formatSci(bVal, bExp);
      subB = `Ordem: 10${toSuperscript(bExp)}`;
    } else if (level === "dificil") {
      // Equivalente em notação científica (ou ligeiramente deslocado)
      bExp = aExp;
      bVal = aVal;
      bDisplay = formatSci(bVal, bExp);
      subB = "Compare expoente e mantissa";
    } else {
      // Expoente diferente em 2 unidades
      const deltaExp = Math.random() < 0.5 ? 2 : -2;
      bExp = aExp + deltaExp;
      bVal = randInt(15, 85) / 10;
      bDisplay = formatSci(bVal, bExp);
      subB = `Ordem: 10${toSuperscript(bExp)}`;
    }

    const answer = compareSciExact(aVal, aExp, bVal, bExp);
    return {
      aVal: aVal, aExp: aExp,
      bVal: bVal, bExp: bExp,
      aDisplay: formatSci(aVal, aExp),
      bDisplay: bDisplay,
      subA: `Ordem: 10${toSuperscript(aExp)}`,
      subB: subB,
      answer: answer
    };
  }

  // Constrói Etapa 4 (Operação) adaptada ao nível
  function buildOperateStage(level) {
    if (level === "facil") {
      // Multiplicação direta com expoentes positivos e sem precisar normalizar (a*b < 10)
      const pairs = [[2, 3], [2, 4], [3, 3], [1.5, 4], [2.5, 2], [1.2, 5]];
      const pair = pairs[randInt(0, pairs.length - 1)];
      const e1 = randInt(2, 6);
      const e2 = randInt(2, 5);
      const rawMant = Number((pair[0] * pair[1]).toFixed(4));
      const rawExp = e1 + e2;
      return {
        op: "mul", a: pair[0], b: pair[1], e1: e1, e2: e2,
        rawMant: rawMant, rawExp: rawExp,
        targetMantissa: rawMant, targetExp: rawExp,
        expression: `(${formatSci(pair[0], e1)}) × (${formatSci(pair[1], e2)})`
      };
    }

    if (level === "medio") {
      // Multiplicação ou divisão com expoentes negativos, resultado já entre 1 e 10
      const isMul = Math.random() < 0.5;
      if (isMul) {
        const pairs = [[2, 3], [2, 4], [3, 2], [1.5, 4], [2.5, 3]];
        const pair = pairs[randInt(0, pairs.length - 1)];
        const e1 = randInt(-6, -2);
        const e2 = randInt(-4, -1);
        const rawMant = Number((pair[0] * pair[1]).toFixed(4));
        const rawExp = e1 + e2;
        return {
          op: "mul", a: pair[0], b: pair[1], e1: e1, e2: e2,
          rawMant: rawMant, rawExp: rawExp,
          targetMantissa: rawMant, targetExp: rawExp,
          expression: `(${formatSci(pair[0], e1)}) × (${formatSci(pair[1], e2)})`
        };
      } else {
        const pairs = [[8, 2], [9, 3], [6, 2], [7.5, 2.5], [8.4, 2]];
        const pair = pairs[randInt(0, pairs.length - 1)];
        const e1 = randInt(-5, -1);
        const e2 = randInt(-7, -3);
        const rawMant = Number((pair[0] / pair[1]).toFixed(4));
        const rawExp = e1 - e2;
        return {
          op: "div", a: pair[0], b: pair[1], e1: e1, e2: e2,
          rawMant: rawMant, rawExp: rawExp,
          targetMantissa: rawMant, targetExp: rawExp,
          expression: `(${formatSci(pair[0], e1)}) ÷ (${formatSci(pair[1], e2)})`
        };
      }
    }

    // Difícil: exige normalização (a*b >= 10 ou a/b < 1) com mistura de sinais
    const isMul = Math.random() < 0.55;
    if (isMul) {
      const pairs = [[4, 3], [5, 3], [4, 5], [6, 2], [2.5, 6], [5, 4]];
      const pair = pairs[randInt(0, pairs.length - 1)];
      const e1 = randInt(-4, 6);
      const e2 = randInt(-3, 5);
      const rawMant = Number((pair[0] * pair[1]).toFixed(4));
      const rawExp = e1 + e2;
      let normMant = rawMant;
      let normExp = rawExp;
      if (normMant >= 10) {
        normMant = Number((normMant / 10).toFixed(4));
        normExp += 1;
      }
      return {
        op: "mul", a: pair[0], b: pair[1], e1: e1, e2: e2,
        rawMant: rawMant, rawExp: rawExp,
        targetMantissa: normMant, targetExp: normExp,
        expression: `(${formatSci(pair[0], e1)}) × (${formatSci(pair[1], e2)})`
      };
    } else {
      const pairs = [[2, 4], [3, 6], [1.5, 3], [2.4, 4], [1.2, 2]];
      const pair = pairs[randInt(0, pairs.length - 1)];
      const e1 = randInt(-2, 7);
      const e2 = randInt(-4, 5);
      const rawMant = Number((pair[0] / pair[1]).toFixed(4));
      const rawExp = e1 - e2;
      let normMant = rawMant;
      let normExp = rawExp;
      if (normMant < 1) {
        normMant = Number((normMant * 10).toFixed(4));
        normExp -= 1;
      }
      return {
        op: "div", a: pair[0], b: pair[1], e1: e1, e2: e2,
        rawMant: rawMant, rawExp: rawExp,
        targetMantissa: normMant, targetExp: normExp,
        expression: `(${formatSci(pair[0], e1)}) ÷ (${formatSci(pair[1], e2)})`
      };
    }
  }

  function buildFullMission(base, isSmall, level) {
    const digits = isSmall ? base.decimal.replace(",", "") : base.digits;
    const originComma = isSmall ? 1 : digits.length;
    const firstNonZero = digits.search(/[1-9]/);
    const targetComma = firstNonZero + 1;
    const targetExp = originComma - targetComma;

    const intPart = digits.slice(firstNonZero, targetComma);
    const fracPartRaw = digits.slice(targetComma).replace(/0+$/, "");
    const targetMantissa = fracPartRaw.length > 0 ? Number(`${intPart}.${fracPartRaw}`) : Number(intPart);
    const targetMantissaStr = fracPartRaw.length > 0 ? `${intPart},${fracPartRaw}` : intPart;

    const displayOriginal = isSmall ? formatDecimalSpacing(base.decimal) : formatGroupedInt(digits);

    return {
      title: base.title,
      unit: base.unit || "",
      context: base.context,
      badge: base.badge,
      scaleExp: base.scaleExp !== undefined ? base.scaleExp : targetExp,
      digits: digits,
      originComma: originComma,
      targetComma: targetComma,
      targetExp: targetExp,
      targetMantissa: targetMantissa,
      targetMantissaStr: targetMantissaStr,
      displayOriginal: displayOriginal,
      compare: buildCompareStage(targetMantissa, targetExp, level),
      operate: buildOperateStage(level)
    };
  }

  function generateSeries(level) {
    if (level === "facil") {
      return shuffle(LARGE_TEMPLATES).slice(0, TOTAL_MISSIONS).map(function (t) {
        return buildFullMission(t, false, "facil");
      });
    }
    if (level === "medio") {
      return shuffle(SMALL_TEMPLATES).slice(0, TOTAL_MISSIONS).map(function (t) {
        return buildFullMission(t, true, "medio");
      });
    }
    // Difícil: 3 grandes + 3 pequenos embaralhados
    const ls = shuffle(LARGE_TEMPLATES).slice(0, 3).map(function (t) { return buildFullMission(t, false, "dificil"); });
    const ss = shuffle(SMALL_TEMPLATES).slice(0, 3).map(function (t) { return buildFullMission(t, true, "dificil"); });
    return shuffle(ls.concat(ss));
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
      tick: function (pitch) { playTone(pitch || 520, 0.05, "triangle", 0.05, 0); },
      stepOk: function () {
        playTone(587.33, 0.1, "sine", 0.08, 0);
        playTone(783.99, 0.14, "sine", 0.09, 0.08);
      },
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
    missions: [],
    index: 0,
    currentStep: 1, // 1 = Vírgula, 2 = Expoente, 3 = Comparação, 4 = Operação, 5 = Concluída
    score: 0,
    missionsDone: 0,
    stepsDoneTotal: 0,
    commaPos: 1,
    userExp: 0,
    opExp: 0,
    scaleMarkerExp: 0,
    scaleTargetExp: 0,
    scaleSecondaryExp: null,
    isDraggingScale: false,
    exploreExp: null
  };

  const el = {
    btnMute: document.getElementById("btn-mute"),
    btnHint: document.getElementById("btn-hint"),
    btnRestart: document.getElementById("btn-restart"),
    levelBtns: document.querySelectorAll(".level-btn"),
    hudRound: document.getElementById("hud-round"),
    hudStep: document.getElementById("hud-step"),
    hudScore: document.getElementById("hud-score"),
    hudHits: document.getElementById("hud-hits"),
    missionTag: document.getElementById("mission-tag"),
    scaleBadge: document.getElementById("scale-badge"),
    missionPrompt: document.getElementById("mission-prompt"),
    missionContext: document.getElementById("mission-context"),
    pipes: [
      document.getElementById("pipe-1"),
      document.getElementById("pipe-2"),
      document.getElementById("pipe-3"),
      document.getElementById("pipe-4")
    ],
    stages: [
      document.getElementById("stage-1"),
      document.getElementById("stage-2"),
      document.getElementById("stage-3"),
      document.getElementById("stage-4")
    ],
    badges: [
      document.getElementById("badge-step-1"),
      document.getElementById("badge-step-2"),
      document.getElementById("badge-step-3"),
      document.getElementById("badge-step-4")
    ],
    scaleReadout: document.getElementById("scale-readout"),
    scaleCanvas: document.getElementById("scale-canvas"),
    commaStage: document.getElementById("comma-stage"),
    arcsLayer: document.getElementById("arcs-layer"),
    digitsStrip: document.getElementById("digits-strip"),
    btnShiftLeft: document.getElementById("btn-shift-left"),
    btnShiftRight: document.getElementById("btn-shift-right"),
    shiftIndicator: document.getElementById("shift-indicator"),
    mantissaStatus: document.getElementById("mantissa-status"),
    btnResetComma: document.getElementById("btn-reset-comma"),
    btnConfirmStep1: document.getElementById("btn-confirm-step1"),
    step2Tip: document.getElementById("step2-tip"),
    previewMantissa: document.getElementById("preview-mantissa"),
    previewExp: document.getElementById("preview-exp"),
    previewUnit: document.getElementById("preview-unit"),
    expDisplay: document.getElementById("exp-display"),
    btnConfirmStep2: document.getElementById("btn-confirm-step2"),
    compareCardA: document.getElementById("compare-card-a"),
    compareCardB: document.getElementById("compare-card-b"),
    compareValA: document.getElementById("compare-val-a"),
    compareValB: document.getElementById("compare-val-b"),
    compareSubA: document.getElementById("compare-sub-a"),
    compareSubB: document.getElementById("compare-sub-b"),
    compareBtns: document.querySelectorAll(".btn-compare"),
    opExprBox: document.getElementById("op-expression-box"),
    opMantissaInput: document.getElementById("op-mantissa-input"),
    opExpDisplay: document.getElementById("op-exp-display"),
    btnConfirmStep4: document.getElementById("btn-confirm-step4"),
    expBtns: document.querySelectorAll(".btn-exp"),
    feedbackBox: document.getElementById("feedback-box"),
    btnNext: document.getElementById("btn-next"),
    bestScoreDisplay: document.getElementById("best-score-display"),
    summaryModal: document.getElementById("summary-modal"),
    summaryIcon: document.getElementById("summary-icon"),
    summaryTitle: document.getElementById("summary-title"),
    summarySubtitle: document.getElementById("summary-subtitle"),
    sumScore: document.getElementById("sum-score"),
    sumHits: document.getElementById("sum-hits"),
    sumSteps: document.getElementById("sum-steps"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnNextLevel: document.getElementById("btn-next-level")
  };

  // ==========================================================================
  // Canvas HiDPI — Painel Interativo de Escalas do Universo
  // ==========================================================================
  const ctx = el.scaleCanvas.getContext("2d");

  function setupCanvasHiDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.scaleCanvas.width = Math.round(LOGICAL_WIDTH * dpr);
    el.scaleCanvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function expToX(exp) {
    const padX = 52;
    const usable = LOGICAL_WIDTH - padX * 2;
    const clamped = Math.max(MIN_EXP, Math.min(MAX_EXP, exp));
    return padX + ((clamped - MIN_EXP) / (MAX_EXP - MIN_EXP)) * usable;
  }

  function xToExp(x) {
    const padX = 52;
    const usable = LOGICAL_WIDTH - padX * 2;
    const t = Math.max(0, Math.min(1, (x - padX) / usable));
    return Math.round(MIN_EXP + t * (MAX_EXP - MIN_EXP));
  }

  function findNearestLandmark(exp) {
    let best = SCALE_LANDMARKS[0];
    let bestDist = Infinity;
    SCALE_LANDMARKS.forEach(function (lm) {
      const d = Math.abs(lm.exp - exp);
      if (d < bestDist) { bestDist = d; best = lm; }
    });
    return best;
  }

  function drawPin(x, axisY, color, badge, caption, footerY) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, axisY, 13, 0, Math.PI * 2);
    ctx.fillStyle = color + "33";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, axisY, 7, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#060b16";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    const pillW = 74;
    const pillH = 22;
    const px = Math.max(8, Math.min(LOGICAL_WIDTH - pillW - 8, x - pillW / 2));
    const py = footerY - 14;
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 7);
    ctx.fill();
    ctx.stroke();

    ctx.font = "800 11.5px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(`${badge} ${caption}`, px + pillW / 2, py + 15);
    ctx.restore();
  }

  function drawScalePanel() {
    const w = LOGICAL_WIDTH;
    const h = LOGICAL_HEIGHT;
    ctx.clearRect(0, 0, w, h);

    const bgGrad = ctx.createLinearGradient(0, 0, w, 0);
    bgGrad.addColorStop(0, "#120926");
    bgGrad.addColorStop(0.5, "#091326");
    bgGrad.addColorStop(1, "#071a2b");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const xZero = expToX(0);
    ctx.fillStyle = "rgba(251, 146, 60, 0.07)";
    ctx.fillRect(52, 22, xZero - 52, 118);
    ctx.fillStyle = "rgba(34, 211, 238, 0.07)";
    ctx.fillRect(xZero, 22, w - 52 - xZero, 118);

    ctx.font = "700 11px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(251, 146, 60, 0.9)";
    ctx.fillText("◀ MUNDO MICROSCÓPICO (expoente negativo)", 58, 38);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(34, 211, 238, 0.9)";
    ctx.fillText("MUNDO MACRO E ASTRONÔMICO (expoente positivo) ▶", w - 58, 38);

    const axisY = 128;
    const axisGrad = ctx.createLinearGradient(52, axisY, w - 52, axisY);
    axisGrad.addColorStop(0, "#fb923c");
    axisGrad.addColorStop(0.5, "#94a3b8");
    axisGrad.addColorStop(1, "#22d3ee");
    ctx.strokeStyle = axisGrad;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(52, axisY);
    ctx.lineTo(w - 52, axisY);
    ctx.stroke();

    for (let e = MIN_EXP; e <= MAX_EXP; e++) {
      const x = expToX(e);
      const isMajor = e % 3 === 0;
      ctx.strokeStyle = e === 0 ? "#f8fafc" : isMajor ? "#cbd5e1" : "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = e === 0 ? 2.5 : isMajor ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(x, axisY - (isMajor ? 10 : 5));
      ctx.lineTo(x, axisY + (isMajor ? 10 : 5));
      ctx.stroke();

      if (isMajor) {
        ctx.font = "700 11px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = e < 0 ? "#fdba74" : e > 0 ? "#67e8f9" : "#f8fafc";
        ctx.fillText(`10${toSuperscript(e)}`, x, axisY + 26);
      }
    }

    SCALE_LANDMARKS.forEach(function (lm) {
      const x = expToX(lm.exp);
      ctx.font = "15px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(lm.icon, x, axisY - 28);
      ctx.font = "600 10.5px system-ui, sans-serif";
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(lm.label, x, axisY - 14);
    });

    if (state.scaleSecondaryExp !== null) {
      const xb = expToX(state.scaleSecondaryExp);
      drawPin(xb, axisY, "#c084fc", "B", `10${toSuperscript(state.scaleSecondaryExp)}`, 182);
    }

    const activeExp = state.exploreExp !== null ? state.exploreExp : state.scaleMarkerExp;
    const xa = expToX(activeExp);
    const pinColor = activeExp < 0 ? "#fb923c" : activeExp > 0 ? "#22d3ee" : "#4ade80";
    const pinLabel = state.scaleSecondaryExp !== null ? "A" : "★";
    drawPin(xa, axisY, pinColor, pinLabel, `≈ 10${toSuperscript(Math.round(activeExp))}`, 182);
  }

  function animateScale() {
    const diff = state.scaleTargetExp - state.scaleMarkerExp;
    state.scaleMarkerExp = Math.abs(diff) > 0.02 ? state.scaleMarkerExp + diff * 0.16 : state.scaleTargetExp;
    drawScalePanel();
    window.requestAnimationFrame(animateScale);
  }

  function handleScalePointer(evt) {
    const rect = el.scaleCanvas.getBoundingClientRect();
    const logicalX = ((evt.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
    const exp = xToExp(logicalX);
    state.exploreExp = exp;
    const lm = findNearestLandmark(exp);
    el.scaleReadout.textContent = `Explorando 10${toSuperscript(exp)} m • Referência próxima: ${lm.icon} ${lm.label} (${lm.detail})`;
  }

  el.scaleCanvas.addEventListener("pointerdown", function (evt) {
    state.isDraggingScale = true;
    el.scaleCanvas.setPointerCapture(evt.pointerId);
    handleScalePointer(evt);
    AudioFX.tick(460 + (state.exploreExp || 0) * 18);
  });
  el.scaleCanvas.addEventListener("pointermove", function (evt) {
    if (state.isDraggingScale) handleScalePointer(evt);
  });
  function endScaleDrag() {
    if (!state.isDraggingScale) return;
    state.isDraggingScale = false;
    window.setTimeout(function () {
      if (!state.isDraggingScale) {
        state.exploreExp = null;
        el.scaleReadout.textContent = "Toque ou arraste a régua para explorar as escalas";
      }
    }, 1600);
  }
  el.scaleCanvas.addEventListener("pointerup", endScaleDrag);
  el.scaleCanvas.addEventListener("pointercancel", endScaleDrag);

  // ==========================================================================
  // Etapa 1: Renderização e Animação da Vírgula
  // ==========================================================================
  function getCurrentMantissaFromComma(mission, commaPos) {
    const rawInt = mission.digits.slice(0, commaPos);
    const rawFrac = mission.digits.slice(commaPos);
    const cleanInt = rawInt.replace(/^0+/, "") || "0";
    const cleanFrac = rawFrac.replace(/0+$/, "");
    const numeric = cleanFrac.length > 0 ? Number(`${cleanInt}.${cleanFrac}`) : Number(cleanInt);
    const formatted = cleanFrac.length > 0 ? `${cleanInt},${cleanFrac}` : cleanInt;
    return { numeric: numeric, formatted: formatted };
  }

  function renderJumpArcs(origin, current, delta) {
    el.arcsLayer.innerHTML = "";
    if (delta === 0) return;

    window.requestAnimationFrame(function () {
      const slots = el.digitsStrip.querySelectorAll(".comma-slot");
      if (!slots.length) return;
      const stageRect = el.commaStage.getBoundingClientRect();
      const scrollLeft = el.commaStage.scrollLeft;
      const svgNS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("width", String(Math.max(el.commaStage.scrollWidth, stageRect.width)));
      svg.setAttribute("height", "32");
      svg.style.display = "block";

      const color = delta > 0 ? "#22d3ee" : "#fb923c";
      const step = delta > 0 ? -1 : 1;
      for (let pos = origin; pos !== current; pos += step) {
        const fromSlot = slots[pos - 1];
        const toSlot = slots[pos + step - 1];
        if (!fromSlot || !toSlot) continue;
        const r1 = fromSlot.getBoundingClientRect();
        const r2 = toSlot.getBoundingClientRect();
        const x1 = r1.left - stageRect.left + scrollLeft + r1.width / 2;
        const x2 = r2.left - stageRect.left + scrollLeft + r2.width / 2;
        const midX = (x1 + x2) / 2;

        const path = document.createElementNS(svgNS, "path");
        path.setAttribute("d", `M ${x1.toFixed(1)} 28 Q ${midX.toFixed(1)} 4 ${x2.toFixed(1)} 28`);
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", color);
        path.setAttribute("stroke-width", "2.4");
        path.setAttribute("stroke-linecap", "round");
        svg.appendChild(path);
      }
      el.arcsLayer.innerHTML = "";
      el.arcsLayer.appendChild(svg);
    });
  }

  function renderStep1(mission) {
    const digits = mission.digits;
    const origin = mission.originComma;
    const current = state.commaPos;
    const delta = origin - current;
    const dirClass = delta > 0 ? "dir-left" : delta < 0 ? "dir-right" : "";
    const firstNonZero = digits.search(/[1-9]/);

    el.digitsStrip.innerHTML = "";
    for (let i = 0; i < digits.length; i++) {
      const tile = document.createElement("span");
      tile.className = "digit-tile";
      tile.textContent = digits[i];
      if (i < firstNonZero) tile.classList.add("is-leading-zero");
      if (i >= firstNonZero && digits[i] !== "0") tile.classList.add("is-significant");
      if (delta > 0 && i >= current && i < origin) tile.classList.add("is-jumped-left");
      if (delta < 0 && i >= origin && i < current) tile.classList.add("is-jumped-right");
      el.digitsStrip.appendChild(tile);

      const slotPos = i + 1;
      const slotBtn = document.createElement("button");
      slotBtn.type = "button";
      slotBtn.className = "comma-slot";
      slotBtn.setAttribute("aria-label", `Posicionar vírgula após o ${slotPos}º algarismo`);
      if (slotPos === origin) slotBtn.classList.add("is-origin");
      if (slotPos === current) {
        slotBtn.classList.add("is-active");
        if (dirClass) slotBtn.classList.add(dirClass);
        const mark = document.createElement("span");
        mark.className = "comma-mark";
        mark.textContent = ",";
        slotBtn.appendChild(mark);
      }
      slotBtn.addEventListener("click", function () {
        if (state.currentStep !== 1) return;
        setCommaPosition(slotPos);
      });
      el.digitsStrip.appendChild(slotBtn);
    }

    renderJumpArcs(origin, current, delta);

    const absDelta = Math.abs(delta);
    el.shiftIndicator.className = "shift-indicator";
    if (delta === 0) {
      el.shiftIndicator.textContent = "Vírgula na posição original (0 casas)";
    } else if (delta > 0) {
      el.shiftIndicator.classList.add("dir-left");
      el.shiftIndicator.textContent = `← Andou ${absDelta} ${absDelta === 1 ? "casa" : "casas"} para a ESQUERDA (+${absDelta})`;
    } else {
      el.shiftIndicator.classList.add("dir-right");
      el.shiftIndicator.textContent = `Andou ${absDelta} ${absDelta === 1 ? "casa" : "casas"} para a DIREITA (−${absDelta}) →`;
    }

    const mInfo = getCurrentMantissaFromComma(mission, current);
    if (mInfo.numeric >= 1 && mInfo.numeric < 10) {
      el.mantissaStatus.className = "mantissa-status ok";
      el.mantissaStatus.textContent = `✓ Mantissa válida: 1 ≤ ${mInfo.formatted} < 10`;
    } else if (mInfo.numeric >= 10) {
      el.mantissaStatus.className = "mantissa-status warn";
      el.mantissaStatus.textContent = `⚠ ${mInfo.formatted} é ≥ 10 — mova a vírgula para a ESQUERDA`;
    } else {
      el.mantissaStatus.className = "mantissa-status warn";
      el.mantissaStatus.textContent = `⚠ ${mInfo.formatted} é < 1 — mova a vírgula para a DIREITA`;
    }

    el.btnShiftLeft.disabled = state.currentStep !== 1 || current <= 1;
    el.btnShiftRight.disabled = state.currentStep !== 1 || current >= digits.length;
  }

  function setCommaPosition(newPos) {
    const mission = state.missions[state.index];
    if (!mission || state.currentStep !== 1) return;
    const clamped = Math.max(1, Math.min(mission.digits.length, newPos));
    if (clamped === state.commaPos) return;
    state.commaPos = clamped;
    AudioFX.tick(clamped < mission.originComma ? 620 : 420);
    renderStep1(mission);
  }

  // ==========================================================================
  // Controle Visual das 4 Etapas (Pré-requisitos em Cadeia)
  // ==========================================================================
  function syncStepUI() {
    const mission = state.missions[state.index];
    if (!mission) return;

    el.hudRound.textContent = `${state.index + 1} / ${TOTAL_MISSIONS}`;
    el.hudStep.textContent = state.currentStep > 4 ? "4 / 4 ✓" : `${state.currentStep} / 4`;
    el.hudScore.textContent = String(state.score);
    el.hudHits.textContent = String(state.missionsDone);

    for (let s = 1; s <= 4; s++) {
      const pipe = el.pipes[s - 1];
      const card = el.stages[s - 1];
      const badge = el.badges[s - 1];

      pipe.classList.remove("active", "done", "locked");
      card.classList.remove("is-active", "is-done", "is-locked");

      if (s < state.currentStep) {
        pipe.classList.add("done");
        card.classList.add("is-done");
        if (s === 1) badge.textContent = `✓ Mantissa a = ${mission.targetMantissaStr}`;
        if (s === 2) badge.textContent = `✓ ${formatSci(mission.targetMantissa, mission.targetExp)}`;
        if (s === 3) badge.textContent = `✓ ${mission.compare.aDisplay} ${mission.compare.answer} ${mission.compare.bDisplay}`;
        if (s === 4) badge.textContent = `✓ ${formatSci(mission.operate.targetMantissa, mission.operate.targetExp)}`;
      } else if (s === state.currentStep) {
        pipe.classList.add("active");
        card.classList.add("is-active");
        badge.textContent = "▶ Etapa ativa";
      } else {
        pipe.classList.add("locked");
        card.classList.add("is-locked");
        badge.textContent = `🔒 Conclua a Etapa ${s - 1}`;
      }
    }

    // Atualiza painel de escalas conforme etapa
    if (state.currentStep === 3) {
      state.scaleTargetExp = Math.max(MIN_EXP, Math.min(MAX_EXP, mission.compare.aExp));
      state.scaleSecondaryExp = Math.max(MIN_EXP, Math.min(MAX_EXP, mission.compare.bExp));
    } else if (state.currentStep === 4) {
      state.scaleTargetExp = Math.max(MIN_EXP, Math.min(MAX_EXP, mission.operate.targetExp));
      state.scaleSecondaryExp = null;
    } else {
      state.scaleTargetExp = Math.max(MIN_EXP, Math.min(MAX_EXP, mission.scaleExp));
      state.scaleSecondaryExp = null;
    }
  }

  function setFeedback(html, kind) {
    el.feedbackBox.className = "feedback-box" + (kind ? ` ${kind}` : "");
    el.feedbackBox.innerHTML = html;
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

  function loadMission() {
    const mission = state.missions[state.index];
    if (!mission) return;

    state.currentStep = 1;
    state.commaPos = mission.originComma;
    state.userExp = 0;
    state.opExp = 0;
    el.btnNext.hidden = true;

    const lvlLabel = state.level === "facil" ? "FÁCIL" : state.level === "medio" ? "MÉDIO" : "DIFÍCIL";
    el.missionTag.textContent = `MISSÃO ${state.index + 1} DE ${TOTAL_MISSIONS} • ${lvlLabel}`;
    el.scaleBadge.textContent = mission.badge;
    el.missionPrompt.innerHTML = `${mission.title}: <strong>${mission.displayOriginal}${mission.unit ? " " + mission.unit : ""}</strong>`;
    el.missionContext.textContent = mission.context;

    // Prepara Etapa 1
    renderStep1(mission);

    // Prepara Etapa 2
    el.previewMantissa.textContent = mission.targetMantissaStr;
    el.previewExp.textContent = "0";
    el.previewUnit.textContent = mission.unit ? ` ${mission.unit}` : "";
    el.expDisplay.textContent = "0";
    const stepsCount = Math.abs(mission.targetExp);
    const dirTxt = mission.targetExp >= 0 ? "esquerda (expoente positivo)" : "direita (expoente negativo)";
    el.step2Tip.innerHTML = `Na Etapa 1, a vírgula andou <strong>${stepsCount} ${stepsCount === 1 ? "casa" : "casas"} para a ${dirTxt}</strong>. Ajuste o expoente <em>n</em> abaixo:`;

    // Prepara Etapa 3
    el.compareValA.textContent = mission.compare.aDisplay;
    el.compareValB.textContent = mission.compare.bDisplay;
    el.compareSubA.textContent = mission.compare.subA;
    el.compareSubB.textContent = mission.compare.subB;
    el.compareCardA.classList.remove("winner");
    el.compareCardB.classList.remove("winner");
    el.compareBtns.forEach(function (b) {
      b.disabled = false;
      b.classList.remove("selected-good", "selected-bad");
    });

    // Prepara Etapa 4
    el.opExprBox.textContent = `${mission.operate.expression} = ?`;
    el.opMantissaInput.value = "";
    el.opMantissaInput.disabled = false;
    el.opExpDisplay.textContent = "0";
    el.btnConfirmStep4.disabled = false;

    setFeedback("<strong>Etapa 1 de 4:</strong> mova a vírgula até deixar <strong>1 ≤ a &lt; 10</strong> e clique em <strong>✓ Confirmar Vírgula</strong> para desbloquear a Etapa 2.", "");
    syncStepUI();
  }

  // ==========================================================================
  // Validação de Cada Etapa (Pré-requisitos Estritos)
  // ==========================================================================
  function confirmStep1() {
    const mission = state.missions[state.index];
    if (!mission || state.currentStep !== 1) return;

    const mInfo = getCurrentMantissaFromComma(mission, state.commaPos);
    if (state.commaPos === mission.targetComma) {
      state.score += 30;
      state.stepsDoneTotal += 1;
      state.currentStep = 2;
      AudioFX.stepOk();
      setFeedback(`<strong>✓ Etapa 1 concluída! (+30 pts)</strong> Mantissa correta: <strong>a = ${mission.targetMantissaStr}</strong>. Agora avance na <strong>Etapa 2</strong> definindo o expoente <em>n</em>!`, "good");
      syncStepUI();
      el.stages[1].scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      AudioFX.bad();
      const dirHint = mInfo.numeric >= 10
        ? "mova a vírgula para a <strong>esquerda</strong> até restar apenas 1 algarismo não nulo antes dela"
        : "mova a vírgula para a <strong>direita</strong> até ultrapassar o primeiro algarismo diferente de zero";
      setFeedback(`<strong>✗ Etapa 1 ainda incompleta:</strong> o valor <strong>${mInfo.formatted}</strong> não cumpre <strong>1 ≤ a &lt; 10</strong>. Primeiro, ${dirHint}.`, "bad");
    }
  }

  function confirmStep2() {
    const mission = state.missions[state.index];
    if (!mission || state.currentStep !== 2) return;

    if (state.userExp === mission.targetExp) {
      state.score += 40;
      state.stepsDoneTotal += 1;
      state.currentStep = 3;
      AudioFX.stepOk();
      const steps = Math.abs(mission.targetExp);
      const dir = mission.targetExp >= 0 ? `esquerda → +${steps}` : `direita → −${steps}`;
      setFeedback(`<strong>✓ Etapa 2 concluída! (+40 pts)</strong> Notação confirmada: <strong>${formatSci(mission.targetMantissa, mission.targetExp)}</strong> (vírgula para a ${dir}). Etapa 3 desbloqueada: compare os valores A e B!`, "good");
      syncStepUI();
      el.stages[2].scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      AudioFX.bad();
      const steps = Math.abs(mission.targetExp);
      const dirWord = mission.targetExp >= 0 ? "esquerda" : "direita";
      const signWord = mission.targetExp >= 0 ? `positivo (+${steps})` : `negativo (−${steps})`;
      setFeedback(`<strong>✗ Revise o expoente:</strong> a vírgula deslocou <strong>${steps} ${steps === 1 ? "casa" : "casas"} para a ${dirWord}</strong>, portanto o expoente deve ser <strong>${signWord}</strong>.`, "bad");
    }
  }

  function confirmStep3(chosenRel, btnEl) {
    const mission = state.missions[state.index];
    if (!mission || state.currentStep !== 3) return;

    const cmp = mission.compare;
    if (chosenRel === cmp.answer) {
      state.score += 40;
      state.stepsDoneTotal += 1;
      state.currentStep = 4;
      btnEl.classList.add("selected-good");
      if (cmp.answer === ">") el.compareCardA.classList.add("winner");
      if (cmp.answer === "<") el.compareCardB.classList.add("winner");
      AudioFX.stepOk();

      const reason = cmp.aExp !== cmp.bExp
        ? `pois <strong>10${toSuperscript(Math.max(cmp.aExp, cmp.bExp))} &gt; 10${toSuperscript(Math.min(cmp.aExp, cmp.bExp))}</strong>`
        : `com expoentes iguais (10${toSuperscript(cmp.aExp)}), comparamos as mantissas`;
      setFeedback(`<strong>✓ Etapa 3 concluída! (+40 pts)</strong> Correto: <strong>${cmp.aDisplay} ${cmp.answer} ${cmp.bDisplay}</strong> (${reason}). Última etapa desbloqueada: resolva a <strong>Etapa 4</strong>!`, "good");
      syncStepUI();
      el.stages[3].scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      btnEl.classList.add("selected-bad");
      AudioFX.bad();
      const tip = cmp.aExp !== cmp.bExp
        ? "Compare primeiro os expoentes de base 10 (lembre que nos negativos, −5 é maior que −6!)."
        : "Os dois valores têm a mesma potência de 10; compare as mantissas!";
      setFeedback(`<strong>✗ Comparação incorreta!</strong> ${tip}`, "bad");
    }
  }

  function confirmStep4() {
    const mission = state.missions[state.index];
    if (!mission || state.currentStep !== 4) return;

    const op = mission.operate;
    const rawText = el.opMantissaInput.value.trim().replace(",", ".");
    const parsedMant = Number(rawText);

    if (!rawText || !Number.isFinite(parsedMant) || parsedMant <= 0) {
      AudioFX.bad();
      setFeedback("<strong>✗ Digite um valor numérico válido</strong> para a mantissa <em>a</em> (ex.: 6 ou 1,2).", "bad");
      return;
    }

    const mantOk = Math.abs(parsedMant - op.targetMantissa) < 0.001;
    const expOk = state.opExp === op.targetExp;

    if (mantOk && expOk) {
      state.score += 60;
      state.stepsDoneTotal += 1;
      state.missionsDone += 1;
      state.currentStep = 5;
      el.opMantissaInput.disabled = true;
      el.btnConfirmStep4.disabled = true;
      AudioFX.good();

      const normNote = op.rawMant !== op.targetMantissa
        ? ` (normalizado de ${formatBR(op.rawMant)} × 10${toSuperscript(op.rawExp)})`
        : "";
      setFeedback(`<strong>🏆 Missão ${state.index + 1} Completa! (+60 pts)</strong> Resultado final: <strong>${formatSci(op.targetMantissa, op.targetExp)}</strong>${normNote}.`, "good");
      el.btnNext.textContent = state.index + 1 >= TOTAL_MISSIONS ? "Ver Resumo da Série →" : "Próxima Missão →";
      el.btnNext.hidden = false;

      if (window.HubBridge) {
        window.HubBridge.registrarProgresso(GAME_SLUG, { pontuacao: state.score, acertos: 1 });
        loadBestScore();
      }
      syncStepUI();
      return;
    }

    AudioFX.bad();
    if (parsedMant >= 10 || parsedMant < 1) {
      setFeedback(`<strong>✗ Falta normalizar!</strong> A mantissa <strong>${formatBR(parsedMant)}</strong> precisa estar em <strong>1 ≤ a &lt; 10</strong>. Ajuste a vírgula e compense no expoente!`, "bad");
    } else if (!mantOk) {
      const sym = op.op === "mul" ? "×" : "÷";
      setFeedback(`<strong>✗ Revise a mantissa:</strong> calcule <strong>${formatBR(op.a)} ${sym} ${formatBR(op.b)} = ${formatBR(op.rawMant)}</strong>${op.rawMant !== op.targetMantissa ? " e normalize para 1 ≤ a < 10" : ""}.`, "bad");
    } else {
      const rule = op.op === "mul"
        ? `na multiplicação somamos os expoentes (${op.e1} + (${op.e2}) = ${op.rawExp})`
        : `na divisão subtraímos os expoentes (${op.e1} − (${op.e2}) = ${op.rawExp})`;
      setFeedback(`<strong>✗ A mantissa está certa, revise o expoente!</strong> Dica: ${rule}${op.rawExp !== op.targetExp ? " e lembre do ajuste da normalização" : ""}.`, "bad");
    }
  }

  function showHint() {
    const mission = state.missions[state.index];
    if (!mission || state.currentStep > 4) return;

    if (state.currentStep === 1) {
      setFeedback("💡 <strong>Dica (Etapa 1):</strong> Deixe apenas <strong>um algarismo diferente de zero</strong> à esquerda da vírgula (ex.: 3,84 ou 2,5).", "hint");
    } else if (state.currentStep === 2) {
      const steps = Math.abs(mission.targetExp);
      const dir = mission.targetExp >= 0 ? "ESQUERDA → expoente positivo" : "DIREITA → expoente negativo";
      setFeedback(`💡 <strong>Dica (Etapa 2):</strong> A vírgula andou <strong>${steps} casas para a ${dir}</strong>.`, "hint");
    } else if (state.currentStep === 3) {
      setFeedback("💡 <strong>Dica (Etapa 3):</strong> Em notação científica normalizada, compare primeiro os expoentes de base 10. Se empatarem, vence a maior mantissa.", "hint");
    } else {
      const op = mission.operate;
      const txt = op.op === "mul"
        ? `Multiplique ${formatBR(op.a)} × ${formatBR(op.b)} = <strong>${formatBR(op.rawMant)}</strong> e some os expoentes (${op.e1} + (${op.e2}) = <strong>${op.rawExp}</strong>).`
        : `Divida ${formatBR(op.a)} ÷ ${formatBR(op.b)} = <strong>${formatBR(op.rawMant)}</strong> e subtraia os expoentes (${op.e1} − (${op.e2}) = <strong>${op.rawExp}</strong>).`;
      setFeedback(`💡 <strong>Dica (Etapa 4):</strong> ${txt}`, "hint");
    }
  }

  function startSeries(level) {
    state.level = level;
    state.missions = generateSeries(level);
    state.index = 0;
    state.score = 0;
    state.missionsDone = 0;
    state.stepsDoneTotal = 0;
    el.summaryModal.hidden = true;

    el.levelBtns.forEach(function (b) {
      const act = b.dataset.level === level;
      b.classList.toggle("active", act);
      b.setAttribute("aria-pressed", String(act));
    });

    loadMission();
  }

  // ==========================================================================
  // Eventos de Interface e Teclado
  // ==========================================================================
  el.btnMute.addEventListener("click", function () {
    const nextMuted = !AudioFX.isMuted();
    AudioFX.setMuted(nextMuted);
    el.btnMute.setAttribute("aria-pressed", String(nextMuted));
    el.btnMute.textContent = nextMuted ? "🔇 Som: Mudo" : "🔊 Som: Ligado";
  });

  el.btnHint.addEventListener("click", showHint);
  el.btnRestart.addEventListener("click", function () { startSeries(state.level); });

  el.levelBtns.forEach(function (b) {
    b.addEventListener("click", function () { startSeries(b.dataset.level); });
  });

  el.btnShiftLeft.addEventListener("click", function () { setCommaPosition(state.commaPos - 1); });
  el.btnShiftRight.addEventListener("click", function () { setCommaPosition(state.commaPos + 1); });
  el.btnResetComma.addEventListener("click", function () {
    const m = state.missions[state.index];
    if (!m || state.currentStep !== 1) return;
    state.commaPos = m.originComma;
    renderStep1(m);
  });

  el.btnConfirmStep1.addEventListener("click", confirmStep1);
  el.btnConfirmStep2.addEventListener("click", confirmStep2);
  el.btnConfirmStep4.addEventListener("click", confirmStep4);

  el.expBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const target = btn.dataset.target;
      const delta = Number(btn.dataset.delta);
      if (target === "step2" && state.currentStep === 2) {
        state.userExp = Math.max(-15, Math.min(15, state.userExp + delta));
        const txt = fmtSignedExp(state.userExp);
        el.expDisplay.textContent = txt;
        el.previewExp.textContent = txt;
        AudioFX.tick(500 + state.userExp * 12);
      } else if (target === "step4" && state.currentStep === 4) {
        state.opExp = Math.max(-15, Math.min(15, state.opExp + delta));
        el.opExpDisplay.textContent = fmtSignedExp(state.opExp);
        AudioFX.tick(500 + state.opExp * 12);
      }
    });
  });

  el.compareBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      confirmStep3(btn.dataset.rel, btn);
    });
  });

  el.opMantissaInput.addEventListener("keydown", function (evt) {
    if (evt.key === "Enter") {
      evt.preventDefault();
      confirmStep4();
    }
  });

  el.btnNext.addEventListener("click", function () {
    if (state.index + 1 >= TOTAL_MISSIONS) {
      AudioFX.fanfare();
      el.sumScore.textContent = String(state.score);
      el.sumHits.textContent = `${state.missionsDone} / ${TOTAL_MISSIONS}`;
      el.sumSteps.textContent = `${state.stepsDoneTotal} / ${TOTAL_MISSIONS * 4}`;
      el.summaryIcon.textContent = "🏆";
      el.summaryTitle.textContent = "Série Concluída!";
      el.summarySubtitle.textContent = "Você completou todas as 4 etapas (vírgula, expoente, comparação e operação) em cada missão.";
      el.btnNextLevel.hidden = state.level === "dificil";
      el.summaryModal.hidden = false;
    } else {
      state.index += 1;
      loadMission();
    }
  });

  el.btnPlayAgain.addEventListener("click", function () { startSeries(state.level); });
  el.btnNextLevel.addEventListener("click", function () {
    startSeries(state.level === "facil" ? "medio" : "dificil");
  });

  // Atalhos de teclado na etapa ativa
  document.addEventListener("keydown", function (evt) {
    if (!el.summaryModal.hidden) return;
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;

    if (evt.key === "Enter" && state.currentStep === 5 && !el.btnNext.hidden) {
      evt.preventDefault();
      el.btnNext.click();
      return;
    }
    if (state.currentStep === 1) {
      if (evt.key === "ArrowLeft") { evt.preventDefault(); setCommaPosition(state.commaPos - 1); }
      else if (evt.key === "ArrowRight") { evt.preventDefault(); setCommaPosition(state.commaPos + 1); }
      else if (evt.key === "Enter") { evt.preventDefault(); confirmStep1(); }
    } else if (state.currentStep === 2) {
      if (evt.key === "ArrowUp") {
        evt.preventDefault();
        state.userExp = Math.min(15, state.userExp + 1);
        el.expDisplay.textContent = fmtSignedExp(state.userExp);
        el.previewExp.textContent = fmtSignedExp(state.userExp);
      } else if (evt.key === "ArrowDown") {
        evt.preventDefault();
        state.userExp = Math.max(-15, state.userExp - 1);
        el.expDisplay.textContent = fmtSignedExp(state.userExp);
        el.previewExp.textContent = fmtSignedExp(state.userExp);
      } else if (evt.key === "Enter") {
        evt.preventDefault();
        confirmStep2();
      }
    }
  });

  window.addEventListener("resize", function () {
    setupCanvasHiDPI();
    const m = state.missions[state.index];
    if (m && state.currentStep === 1) {
      renderJumpArcs(m.originComma, state.commaPos, m.originComma - state.commaPos);
    }
  });

  setupCanvasHiDPI();
  loadBestScore();
  startSeries("facil");
  window.requestAnimationFrame(animateScale);
})();
