// ============================================================================
// Missão Notação Científica — 8º Ano EF (BNCC EF08MA01)
// 100% Offline • Canvas HiDPI • Pointer Events • HubBridge • Web Audio API
// ============================================================================
(function () {
  "use strict";

  const GAME_SLUG = "missao-notacao-cientifica";
  const TOTAL_ROUNDS = 8;
  const LOGICAL_WIDTH = 960;
  const LOGICAL_HEIGHT = 210;
  const MIN_EXP = -12;
  const MAX_EXP = 12;

  // Referências visuais da régua de escalas (em metros / ordem de grandeza)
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

  // ==========================================================================
  // Banco de Missões Contextualizadas + Gerador Procedural Limpo
  // ==========================================================================
  const LARGE_TEMPLATES = [
    { title: "Distância média Terra–Lua", unit: "km", digits: "384000", context: "Converta a distância média entre a Terra e a Lua para notação científica.", badge: "🌙 Escala Planetária", scaleExp: 8 },
    { title: "Velocidade da luz no vácuo", unit: "m/s", digits: "300000000", context: "A luz percorre 300 milhões de metros a cada segundo. Escreva em a × 10ⁿ.", badge: "✨ Escala Astronômica", scaleExp: 8 },
    { title: "Distância média Terra–Sol", unit: "km", digits: "150000000", context: "Uma Unidade Astronômica (1 UA) equivale a 150 milhões de quilômetros.", badge: "☀️ Escala Solar", scaleExp: 11 },
    { title: "População mundial aproximada", unit: "hab.", digits: "8000000000", context: "Represente 8 bilhões de habitantes em notação científica.", badge: "🌍 Escala Global", scaleExp: 9 },
    { title: "Diâmetro aproximado da Terra", unit: "m", digits: "12700000", context: "Converta o diâmetro terrestre em metros para a × 10ⁿ.", badge: "🌍 Escala Planetária", scaleExp: 7 },
    { title: "Diâmetro de Júpiter", unit: "km", digits: "143000", context: "O maior planeta do Sistema Solar tem 143 mil km de diâmetro.", badge: "🪐 Escala Planetária", scaleExp: 8 },
    { title: "Altitude de satélite geoestacionário", unit: "m", digits: "35800000", context: "Satélites de comunicação orbitam a 35,8 milhões de metros de altitude.", badge: "🛰️ Escala Orbital", scaleExp: 7 },
    { title: "Segundos em um ano comum", unit: "s", digits: "31500000", context: "Um ano tem aproximadamente 31,5 milhões de segundos.", badge: "⏱️ Escala Temporal", scaleExp: 7 },
    { title: "Diâmetro do Sol", unit: "km", digits: "1390000", context: "Nossa estrela tem cerca de 1,39 milhão de km de diâmetro.", badge: "☀️ Escala Estelar", scaleExp: 9 },
    { title: "Distância de Marte ao Sol", unit: "km", digits: "228000000", context: "Marte orbita a cerca de 228 milhões de quilômetros do Sol.", badge: "🪐 Escala Solar", scaleExp: 11 }
  ];

  const SMALL_TEMPLATES = [
    { title: "Diâmetro de um átomo de hidrogênio", unit: "m", decimal: "0,0000000001", context: "O menor átomo da tabela periódica mede 0,1 nanômetro.", badge: "⚛️ Escala Atômica", scaleExp: -10 },
    { title: "Tamanho de um vírus influenza", unit: "m", decimal: "0,00000012", context: "Vírus são centenas de vezes menores que uma célula humana.", badge: "🦠 Escala Viral", scaleExp: -7 },
    { title: "Comprimento de uma bactéria E. coli", unit: "m", decimal: "0,0000025", context: "Converta o comprimento típico de uma bactéria para notação científica.", badge: "🧫 Escala Bacteriana", scaleExp: -6 },
    { title: "Diâmetro de um glóbulo vermelho", unit: "m", decimal: "0,0000075", context: "As hemácias transportam oxigênio no sangue humano.", badge: "🔴 Escala Celular", scaleExp: -5 },
    { title: "Espessura de um fio de cabelo", unit: "m", decimal: "0,00008", context: "Um fio de cabelo fino tem cerca de 80 micrômetros de espessura.", badge: "🔬 Escala Microscópica", scaleExp: -5 },
    { title: "Diâmetro de um grão de pólen", unit: "m", decimal: "0,000035", context: "Converta o tamanho de um grão de pólen para a × 10ⁿ.", badge: "🌼 Escala Microscópica", scaleExp: -5 },
    { title: "Espessura de uma folha de papel", unit: "m", decimal: "0,00012", context: "Uma folha sulfite comum mede 0,12 milímetro de espessura.", badge: "📄 Escala Milimétrica", scaleExp: -4 },
    { title: "Diâmetro de um grão de areia fina", unit: "m", decimal: "0,00025", context: "Escreva o tamanho desse grão de areia em notação científica.", badge: "⏳ Escala Milimétrica", scaleExp: -4 },
    { title: "Largura de uma fita de DNA", unit: "m", decimal: "0,000000002", context: "A dupla hélice do DNA tem cerca de 2 nanômetros de largura.", badge: "🧬 Escala Molecular", scaleExp: -9 },
    { title: "Comprimento de onda da luz azul", unit: "m", decimal: "0,00000045", context: "A luz azul visível tem comprimento de onda de 450 nanômetros.", badge: "🌈 Escala Óptica", scaleExp: -7 }
  ];

  // ==========================================================================
  // Utilitários de Formatação e Matemática
  // ==========================================================================
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function toSuperscript(n) {
    const map = { "-": "−", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
    return String(n).split("").map((ch) => map[ch] || ch).join("");
  }

  function formatBR(num) {
    const fixed = Number(num.toFixed(6));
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

  // Constrói o modelo de conversão a partir de uma string de dígitos e posição inicial da vírgula
  function buildConvertMission(opts) {
    // digits: string só de algarismos (sem vírgula)
    // originComma: índice entre 1..digits.length onde a vírgula começa (ex.: "384000" -> originComma = 6)
    const digits = opts.digits;
    const originComma = opts.originComma;
    const firstNonZero = digits.search(/[1-9]/);
    const targetComma = firstNonZero + 1;
    // Se originComma > targetComma, a vírgula anda para a ESQUERDA -> expoente positivo
    // Se originComma < targetComma, a vírgula anda para a DIREITA -> expoente negativo
    const targetExp = originComma - targetComma;

    // Calcula mantissa limpa a partir de digits e targetComma
    const intPart = digits.slice(firstNonZero, targetComma);
    const fracPartRaw = digits.slice(targetComma).replace(/0+$/, "");
    const targetMantissa = fracPartRaw.length > 0 ? Number(`${intPart}.${fracPartRaw}`) : Number(intPart);

    const displayOriginal = originComma === digits.length
      ? formatGroupedInt(digits)
      : formatDecimalSpacing(`${digits.slice(0, originComma)},${digits.slice(originComma)}`);

    return {
      type: "convert",
      title: opts.title,
      unit: opts.unit || "",
      context: opts.context,
      badge: opts.badge,
      scaleExp: opts.scaleExp !== undefined ? opts.scaleExp : targetExp,
      digits: digits,
      originComma: originComma,
      targetComma: targetComma,
      targetExp: targetExp,
      targetMantissa: targetMantissa,
      displayOriginal: displayOriginal
    };
  }

  function makeProceduralLarge() {
    const sigCount = randInt(1, 3);
    let sig = String(randInt(1, 9));
    for (let i = 1; i < sigCount; i++) {
      sig += String(randInt(1, 9));
    }
    const exp = randInt(3, 9);
    const trailingZeros = Math.max(1, exp - (sig.length - 1));
    const digits = sig + "0".repeat(trailingZeros);
    return buildConvertMission({
      title: "Registro de Telemetria Espacial",
      unit: "m",
      digits: digits,
      originComma: digits.length,
      context: "Converta a leitura do sensor espacial para a forma padrão a × 10ⁿ.",
      badge: "🛰️ Escala Macroscópica",
      scaleExp: Math.min(MAX_EXP, digits.length - 1)
    });
  }

  function makeProceduralSmall() {
    const sigCount = randInt(1, 2);
    let sig = String(randInt(1, 9));
    if (sigCount === 2) sig += String(randInt(1, 9));
    const zerosAfterComma = randInt(2, 7);
    const digits = "0" + "0".repeat(zerosAfterComma) + sig;
    return buildConvertMission({
      title: "Medição de Microscópio Eletrônico",
      unit: "m",
      digits: digits,
      originComma: 1,
      context: "Converta a medição microscópica para notação científica com expoente negativo.",
      badge: "🔬 Escala Microscópica",
      scaleExp: Math.max(MIN_EXP, -(zerosAfterComma + 1))
    });
  }

  function makeCompareMission() {
    const scenario = randInt(0, 3);
    let aVal, aExp, bVal, bExp, subA, subB, badge;

    if (scenario === 0) {
      // Expoentes positivos diferentes com mantissa enganosa (ex.: 2,4 x 10^6 vs 8,9 x 10^5)
      const baseExp = randInt(4, 9);
      const aBigger = Math.random() < 0.5;
      aExp = aBigger ? baseExp + 1 : baseExp;
      bExp = aBigger ? baseExp : baseExp + 1;
      aVal = aBigger ? randInt(12, 45) / 10 : randInt(55, 95) / 10;
      bVal = aBigger ? randInt(55, 95) / 10 : randInt(12, 45) / 10;
      badge = "🔭 Comparação Astronômica";
    } else if (scenario === 1) {
      // Expoentes negativos diferentes (armadilha clássica: 10^-5 > 10^-6!)
      const baseExp = randInt(-9, -4);
      const aBigger = Math.random() < 0.5;
      aExp = aBigger ? baseExp : baseExp - 1;
      bExp = aBigger ? baseExp - 1 : baseExp;
      aVal = aBigger ? randInt(15, 42) / 10 : randInt(60, 94) / 10;
      bVal = aBigger ? randInt(60, 94) / 10 : randInt(15, 42) / 10;
      badge = "🔬 Comparação Microscópica";
    } else if (scenario === 2) {
      // Mesmo expoente, comparar mantissas
      const exp = Math.random() < 0.5 ? randInt(3, 8) : randInt(-8, -3);
      aExp = exp;
      bExp = exp;
      aVal = randInt(15, 90) / 10;
      do {
        bVal = randInt(15, 90) / 10;
      } while (Math.abs(aVal - bVal) < 0.3);
      badge = "⚖️ Mesma Ordem de Grandeza";
    } else {
      // Valores iguais disfarçados (um em decimal e outro em notação científica)
      const exp = Math.random() < 0.5 ? randInt(3, 5) : randInt(-4, -2);
      const mant = randInt(12, 85) / 10;
      aVal = mant;
      aExp = exp;
      bVal = mant;
      bExp = exp;
      const expanded = exp > 0
        ? formatGroupedInt(String(Math.round(mant * Math.pow(10, exp))))
        : formatDecimalSpacing((mant * Math.pow(10, exp)).toFixed(Math.abs(exp) + 1).replace(".", ",").replace(/0+$/, ""));
      subA = "Forma científica";
      subB = "Forma decimal equivalente";
      return {
        type: "compare",
        title: "Qual grandeza é maior?",
        context: "Compare um número em notação científica com outro escrito na forma decimal.",
        badge: "⚖️ Equivalência",
        aDisplay: formatSci(aVal, aExp),
        bDisplay: expanded,
        subA: subA,
        subB: subB,
        aExp: aExp,
        bExp: bExp,
        aVal: aVal,
        bVal: bVal,
        answer: "=",
        scaleExp: aExp,
        scaleExpB: bExp
      };
    }

    const numA = aVal * Math.pow(10, aExp);
    const numB = bVal * Math.pow(10, bExp);
    const answer = numA > numB ? ">" : numA < numB ? "<" : "=";

    return {
      type: "compare",
      title: "Compare as ordens de grandeza",
      context: "Identifique qual valor é maior sem precisar expandir todos os zeros.",
      badge: badge,
      aDisplay: formatSci(aVal, aExp),
      bDisplay: formatSci(bVal, bExp),
      subA: `Ordem: 10${toSuperscript(aExp)}`,
      subB: `Ordem: 10${toSuperscript(bExp)}`,
      aExp: aExp,
      bExp: bExp,
      aVal: aVal,
      bVal: bVal,
      answer: answer,
      scaleExp: aExp,
      scaleExpB: bExp
    };
  }

  function makeOperateMission() {
    const isMul = Math.random() < 0.55;
    if (isMul) {
      // Pares limpos de multiplicação, incluindo casos que exigem normalização (a*b >= 10)
      const pairs = [
        [2, 3], [2, 4], [3, 3], [1.5, 4], [2.5, 2],
        [4, 3], [5, 3], [4, 5], [6, 2], [2.5, 6]
      ];
      const pair = pairs[randInt(0, pairs.length - 1)];
      const a = pair[0];
      const b = pair[1];
      const e1 = randInt(-4, 6);
      const e2 = randInt(-3, 5);
      const rawMant = Number((a * b).toFixed(4));
      const rawExp = e1 + e2;
      let normMant = rawMant;
      let normExp = rawExp;
      if (normMant >= 10) {
        normMant = Number((normMant / 10).toFixed(4));
        normExp += 1;
      }
      return {
        type: "operate",
        op: "mul",
        title: "Multiplicação em Notação Científica",
        context: "Multiplique as mantissas, some os expoentes e normalize se a ≥ 10.",
        badge: "✖️ Operação Científica",
        a: a, b: b, e1: e1, e2: e2,
        rawMant: rawMant, rawExp: rawExp,
        targetMantissa: normMant,
        targetExp: normExp,
        expression: `(${formatSci(a, e1)}) × (${formatSci(b, e2)})`,
        scaleExp: Math.max(MIN_EXP, Math.min(MAX_EXP, normExp))
      };
    } else {
      // Pares limpos de divisão exata (inclui casos em que a/b < 1, exigindo normalização)
      const pairs = [
        [8, 2], [9, 3], [6, 2], [7.5, 2.5], [8.4, 2],
        [2, 4], [3, 6], [1.5, 3], [2.4, 4]
      ];
      const pair = pairs[randInt(0, pairs.length - 1)];
      const a = pair[0];
      const b = pair[1];
      const e1 = randInt(-2, 8);
      const e2 = randInt(-4, 5);
      const rawMant = Number((a / b).toFixed(4));
      const rawExp = e1 - e2;
      let normMant = rawMant;
      let normExp = rawExp;
      if (normMant < 1) {
        normMant = Number((normMant * 10).toFixed(4));
        normExp -= 1;
      }
      return {
        type: "operate",
        op: "div",
        title: "Divisão em Notação Científica",
        context: "Divida as mantissas, subtraia os expoentes e normalize se a < 1.",
        badge: "➗ Operação Científica",
        a: a, b: b, e1: e1, e2: e2,
        rawMant: rawMant, rawExp: rawExp,
        targetMantissa: normMant,
        targetExp: normExp,
        expression: `(${formatSci(a, e1)}) ÷ (${formatSci(b, e2)})`,
        scaleExp: Math.max(MIN_EXP, Math.min(MAX_EXP, normExp))
      };
    }
  }

  function generateSeries(level) {
    const missions = [];
    if (level === "facil") {
      const picked = shuffle(LARGE_TEMPLATES).slice(0, 6);
      picked.forEach((t) => {
        missions.push(buildConvertMission({
          title: t.title,
          unit: t.unit,
          digits: t.digits,
          originComma: t.digits.length,
          context: t.context,
          badge: t.badge,
          scaleExp: t.scaleExp
        }));
      });
      missions.push(makeProceduralLarge(), makeProceduralLarge());
      return shuffle(missions);
    }

    if (level === "medio") {
      const picked = shuffle(SMALL_TEMPLATES).slice(0, 6);
      picked.forEach((t) => {
        const cleanDigits = t.decimal.replace(",", "");
        missions.push(buildConvertMission({
          title: t.title,
          unit: t.unit,
          digits: cleanDigits,
          originComma: 1,
          context: t.context,
          badge: t.badge,
          scaleExp: t.scaleExp
        }));
      });
      missions.push(makeProceduralSmall(), makeProceduralSmall());
      return shuffle(missions);
    }

    // Difícil: 2 conversões mistas (1 grande + 1 pequena), 3 comparações, 3 operações
    const largeT = shuffle(LARGE_TEMPLATES)[0];
    const smallT = shuffle(SMALL_TEMPLATES)[0];
    missions.push(
      buildConvertMission({
        title: largeT.title,
        unit: largeT.unit,
        digits: largeT.digits,
        originComma: largeT.digits.length,
        context: largeT.context,
        badge: largeT.badge,
        scaleExp: largeT.scaleExp
      }),
      buildConvertMission({
        title: smallT.title,
        unit: smallT.unit,
        digits: smallT.decimal.replace(",", ""),
        originComma: 1,
        context: smallT.context,
        badge: smallT.badge,
        scaleExp: smallT.scaleExp
      }),
      makeCompareMission(),
      makeCompareMission(),
      makeCompareMission(),
      makeOperateMission(),
      makeOperateMission(),
      makeOperateMission()
    );
    return shuffle(missions);
  }

  // ==========================================================================
  // Áudio Sintetizado 100% Offline (Web Audio API) com Botão Mudo
  // ==========================================================================
  const AudioFX = (function () {
    let ctx = null;
    let muted = false;

    function ensureCtx() {
      if (muted) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(function () {});
      }
      return ctx;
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
      setMuted: function (val) { muted = Boolean(val); },
      isMuted: function () { return muted; },
      tick: function (pitch) { playTone(pitch || 520, 0.055, "triangle", 0.05, 0); },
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
  // Estado Global do Jogo
  // ==========================================================================
  const state = {
    level: "facil",
    missions: [],
    index: 0,
    score: 0,
    hits: 0,
    streak: 0,
    bestStreak: 0,
    solvedCurrent: false,
    usedHint: false,
    // Estado do conversor
    commaPos: 1,
    userExp: 0,
    // Estado de operação
    opExp: 0,
    // Estado do painel de escalas (animação suave)
    scaleMarkerExp: 0,
    scaleTargetExp: 0,
    scaleSecondaryExp: null,
    isDraggingScale: false,
    exploreExp: null
  };

  // ==========================================================================
  // Elementos do DOM
  // ==========================================================================
  const el = {
    btnMute: document.getElementById("btn-mute"),
    btnHint: document.getElementById("btn-hint"),
    btnRestart: document.getElementById("btn-restart"),
    levelBtns: document.querySelectorAll(".level-btn"),
    hudRound: document.getElementById("hud-round"),
    hudStreak: document.getElementById("hud-streak"),
    hudScore: document.getElementById("hud-score"),
    hudHits: document.getElementById("hud-hits"),
    missionTag: document.getElementById("mission-tag"),
    scaleBadge: document.getElementById("scale-badge"),
    missionPrompt: document.getElementById("mission-prompt"),
    missionContext: document.getElementById("mission-context"),
    scaleReadout: document.getElementById("scale-readout"),
    scaleCanvas: document.getElementById("scale-canvas"),
    wsConvert: document.getElementById("workspace-convert"),
    wsCompare: document.getElementById("workspace-compare"),
    wsOperate: document.getElementById("workspace-operate"),
    commaStage: document.getElementById("comma-stage"),
    arcsLayer: document.getElementById("arcs-layer"),
    digitsStrip: document.getElementById("digits-strip"),
    btnShiftLeft: document.getElementById("btn-shift-left"),
    btnShiftRight: document.getElementById("btn-shift-right"),
    shiftIndicator: document.getElementById("shift-indicator"),
    previewMantissa: document.getElementById("preview-mantissa"),
    previewExp: document.getElementById("preview-exp"),
    previewUnit: document.getElementById("preview-unit"),
    expDisplay: document.getElementById("exp-display"),
    mantissaStatus: document.getElementById("mantissa-status"),
    btnResetComma: document.getElementById("btn-reset-comma"),
    btnConfirmConvert: document.getElementById("btn-confirm-convert"),
    expBtns: document.querySelectorAll("#workspace-convert .btn-exp"),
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
    btnOpExpDec: document.getElementById("btn-op-exp-dec"),
    btnOpExpInc: document.getElementById("btn-op-exp-inc"),
    btnConfirmOperate: document.getElementById("btn-confirm-operate"),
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
      if (d < bestDist) {
        bestDist = d;
        best = lm;
      }
    });
    return best;
  }

  function drawScalePanel() {
    const w = LOGICAL_WIDTH;
    const h = LOGICAL_HEIGHT;
    ctx.clearRect(0, 0, w, h);

    // Fundo espacial sutil com gradiente micro -> macro
    const bgGrad = ctx.createLinearGradient(0, 0, w, 0);
    bgGrad.addColorStop(0, "#120926");
    bgGrad.addColorStop(0.5, "#091326");
    bgGrad.addColorStop(1, "#071a2b");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Faixas sutis de zona (Microscópico / Cotidiano / Astronômico)
    const xZero = expToX(0);
    ctx.fillStyle = "rgba(251, 146, 60, 0.07)";
    ctx.fillRect(52, 22, xZero - 52, 118);
    ctx.fillStyle = "rgba(34, 211, 238, 0.07)";
    ctx.fillRect(xZero, 22, w - 52 - xZero, 118);

    // Rótulos de zona
    ctx.font = "700 11px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(251, 146, 60, 0.9)";
    ctx.fillText("◀ MUNDO MICROSCÓPICO (expoente negativo)", 58, 38);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(34, 211, 238, 0.9)";
    ctx.fillText("MUNDO MACRO E ASTRONÔMICO (expoente positivo) ▶", w - 58, 38);

    // Linha principal da régua logarítmica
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

    // Marcações de 10^-12 até 10^12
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

    // Marcos físicos (átomo, vírus, bactéria, célula, Terra, Sol...)
    SCALE_LANDMARKS.forEach(function (lm) {
      const x = expToX(lm.exp);
      ctx.font = "15px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(lm.icon, x, axisY - 28);
      ctx.font = "600 10.5px system-ui, sans-serif";
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(lm.label, x, axisY - 14);
    });

    // Marcador Secundário B (usado no modo Comparação)
    if (state.scaleSecondaryExp !== null) {
      const xb = expToX(state.scaleSecondaryExp);
      drawPin(xb, axisY, "#c084fc", "B", `10${toSuperscript(state.scaleSecondaryExp)}`, 182);
    }

    // Marcador Principal (A ou Missão Atual ou Exploração)
    const activeExp = state.exploreExp !== null ? state.exploreExp : state.scaleMarkerExp;
    const xa = expToX(activeExp);
    const pinColor = activeExp < 0 ? "#fb923c" : activeExp > 0 ? "#22d3ee" : "#4ade80";
    const pinLabel = state.scaleSecondaryExp !== null ? "A" : "★";
    const roundedExp = Math.round(activeExp);
    drawPin(xa, axisY, pinColor, pinLabel, `≈ 10${toSuperscript(roundedExp)}`, 182);
  }

  function drawPin(x, axisY, color, badge, caption, footerY) {
    // Halo luminoso
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, axisY, 13, 0, Math.PI * 2);
    ctx.fillStyle = color + "33";
    ctx.fill();

    // Ponto central
    ctx.beginPath();
    ctx.arc(x, axisY, 7, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#060b16";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Etiqueta inferior
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    const pillW = 72;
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

  // Loop suave de animação do marcador na régua
  function animateScale() {
    const diff = state.scaleTargetExp - state.scaleMarkerExp;
    if (Math.abs(diff) > 0.02) {
      state.scaleMarkerExp += diff * 0.16;
    } else {
      state.scaleMarkerExp = state.scaleTargetExp;
    }
    drawScalePanel();
    window.requestAnimationFrame(animateScale);
  }

  // Interação Pointer Events na régua de escalas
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
    if (!state.isDraggingScale) return;
    handleScalePointer(evt);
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
  // Renderização do Conversor com Animação da Vírgula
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

  function renderCommaStrip(mission) {
    const digits = mission.digits;
    const origin = mission.originComma;
    const current = state.commaPos;
    const delta = origin - current; // >0 = moveu para esquerda, <0 = moveu para direita
    const dirClass = delta > 0 ? "dir-left" : delta < 0 ? "dir-right" : "";
    const firstNonZero = digits.search(/[1-9]/);

    el.digitsStrip.innerHTML = "";

    // Slots possíveis: 1 até digits.length
    for (let i = 0; i < digits.length; i++) {
      const tile = document.createElement("span");
      tile.className = "digit-tile";
      tile.textContent = digits[i];

      if (i < firstNonZero) tile.classList.add("is-leading-zero");
      if (i >= firstNonZero && digits[i] !== "0") tile.classList.add("is-significant");

      // Destaca os algarismos pulados pela vírgula
      if (delta > 0 && i >= current && i < origin) {
        tile.classList.add("is-jumped-left");
      } else if (delta < 0 && i >= origin && i < current) {
        tile.classList.add("is-jumped-right");
      }
      el.digitsStrip.appendChild(tile);

      // Slot da vírgula após o dígito i (posição slotPos = i + 1)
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
        if (state.solvedCurrent) return;
        setCommaPosition(slotPos);
      });
      el.digitsStrip.appendChild(slotBtn);
    }

    // Desenha os arcos de salto da vírgula em SVG sobreposto
    renderJumpArcs(origin, current, delta);

    // Atualiza indicador de casas deslocadas
    const absDelta = Math.abs(delta);
    el.shiftIndicator.className = "shift-indicator";
    if (delta === 0) {
      el.shiftIndicator.textContent = "Vírgula na posição original (0 casas)";
    } else if (delta > 0) {
      el.shiftIndicator.classList.add("dir-left");
      el.shiftIndicator.textContent = `← Andou ${absDelta} ${absDelta === 1 ? "casa" : "casas"} para a ESQUERDA (expoente +${absDelta})`;
    } else {
      el.shiftIndicator.classList.add("dir-right");
      el.shiftIndicator.textContent = `Andou ${absDelta} ${absDelta === 1 ? "casa" : "casas"} para a DIREITA (expoente −${absDelta}) →`;
    }

    // Atualiza prévia e validação da condição 1 ≤ a < 10
    const mInfo = getCurrentMantissaFromComma(mission, current);
    el.previewMantissa.textContent = mInfo.formatted;
    el.previewExp.textContent = state.userExp < 0 ? `−${Math.abs(state.userExp)}` : String(state.userExp);
    el.previewUnit.textContent = mission.unit ? ` ${mission.unit}` : "";
    el.expDisplay.textContent = state.userExp < 0 ? `−${Math.abs(state.userExp)}` : String(state.userExp);

    if (mInfo.numeric >= 1 && mInfo.numeric < 10) {
      el.mantissaStatus.className = "mantissa-status ok";
      el.mantissaStatus.textContent = `✓ Mantissa válida: 1 ≤ ${mInfo.formatted} < 10`;
    } else if (mInfo.numeric >= 10) {
      el.mantissaStatus.className = "mantissa-status warn";
      el.mantissaStatus.textContent = `⚠ Mantissa ${mInfo.formatted} é ≥ 10 — mova a vírgula para a ESQUERDA`;
    } else {
      el.mantissaStatus.className = "mantissa-status warn";
      el.mantissaStatus.textContent = `⚠ Mantissa ${mInfo.formatted} é < 1 — mova a vírgula para a DIREITA`;
    }

    el.btnShiftLeft.disabled = state.solvedCurrent || current <= 1;
    el.btnShiftRight.disabled = state.solvedCurrent || current >= digits.length;
  }

  function renderJumpArcs(origin, current, delta) {
    el.arcsLayer.innerHTML = "";
    if (delta === 0) return;

    // Mede posições reais dos slots no DOM após renderização
    window.requestAnimationFrame(function () {
      const slots = el.digitsStrip.querySelectorAll(".comma-slot");
      if (!slots.length) return;
      const stageRect = el.commaStage.getBoundingClientRect();
      const scrollLeft = el.commaStage.scrollLeft;
      const svgNS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(svgNS, "svg");
      const totalW = Math.max(el.commaStage.scrollWidth, stageRect.width);
      svg.setAttribute("width", String(totalW));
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

  function setCommaPosition(newPos) {
    const mission = state.missions[state.index];
    if (!mission || mission.type !== "convert") return;
    const clamped = Math.max(1, Math.min(mission.digits.length, newPos));
    if (clamped === state.commaPos) return;
    state.commaPos = clamped;
    AudioFX.tick(clamped < mission.originComma ? 620 : 420);
    renderCommaStrip(mission);
  }

  // ==========================================================================
  // Carregamento de Missão & Fluxo de Jogo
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

  function loadMission() {
    const mission = state.missions[state.index];
    if (!mission) return;

    state.solvedCurrent = false;
    state.usedHint = false;
    el.btnNext.hidden = true;
    el.wsConvert.hidden = true;
    el.wsCompare.hidden = true;
    el.wsOperate.hidden = true;

    const lvlLabel = state.level === "facil" ? "FÁCIL" : state.level === "medio" ? "MÉDIO" : "DIFÍCIL";
    const typeLabel = mission.type === "convert" ? "CONVERSÃO" : mission.type === "compare" ? "COMPARAÇÃO" : "OPERAÇÃO";
    el.missionTag.textContent = `MISSÃO ${state.index + 1} • ${lvlLabel} • ${typeLabel}`;
    el.scaleBadge.textContent = mission.badge;
    el.missionContext.textContent = mission.context;

    // Atualiza painel de escalas
    state.scaleTargetExp = Math.max(MIN_EXP, Math.min(MAX_EXP, mission.scaleExp));
    state.scaleSecondaryExp = mission.type === "compare" ? Math.max(MIN_EXP, Math.min(MAX_EXP, mission.scaleExpB)) : null;

    if (mission.type === "convert") {
      el.missionPrompt.innerHTML = `${mission.title}: <strong>${mission.displayOriginal}${mission.unit ? " " + mission.unit : ""}</strong>`;
      el.wsConvert.hidden = false;
      state.commaPos = mission.originComma;
      state.userExp = 0;
      el.btnConfirmConvert.disabled = false;
      el.btnResetComma.disabled = false;
      renderCommaStrip(mission);
      setFeedback("Mova a vírgula até deixar <strong>1 ≤ a &lt; 10</strong>, ajuste o <strong>expoente n</strong> e clique em <strong>Confirmar Notação</strong>.", "");
    } else if (mission.type === "compare") {
      el.missionPrompt.textContent = mission.title;
      el.wsCompare.hidden = false;
      el.compareValA.textContent = mission.aDisplay;
      el.compareValB.textContent = mission.bDisplay;
      el.compareSubA.textContent = mission.subA;
      el.compareSubB.textContent = mission.subB;
      el.compareCardA.classList.remove("winner");
      el.compareCardB.classList.remove("winner");
      el.compareBtns.forEach(function (btn) {
        btn.disabled = false;
        btn.classList.remove("selected-good", "selected-bad");
      });
      setFeedback("Dica: em notação científica, compare primeiro o <strong>expoente da potência de 10</strong> (lembre que −5 é maior que −6!).", "");
    } else if (mission.type === "operate") {
      el.missionPrompt.textContent = mission.title;
      el.wsOperate.hidden = false;
      el.opExprBox.textContent = `${mission.expression} = ?`;
      el.opMantissaInput.value = "";
      el.opMantissaInput.disabled = false;
      state.opExp = 0;
      el.opExpDisplay.textContent = "0";
      el.btnConfirmOperate.disabled = false;
      setFeedback("Resolva a operação entre as mantissas e entre as potências de 10, escrevendo o resultado final com <strong>1 ≤ a &lt; 10</strong>.", "");
    }

    updateHUD();
  }

  function awardSuccess(explanationHtml) {
    state.solvedCurrent = true;
    state.hits += 1;
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;

    const basePts = state.level === "facil" ? 100 : state.level === "medio" ? 130 : 160;
    const streakBonus = Math.min(state.streak - 1, 5) * 20;
    const hintPenalty = state.usedHint ? 25 : 0;
    const gained = Math.max(50, basePts + streakBonus - hintPenalty);
    state.score += gained;

    AudioFX.good();
    setFeedback(`<strong>✓ Excelente! (+${gained} pts)</strong> ${explanationHtml}`, "good");
    el.btnNext.textContent = state.index + 1 >= TOTAL_ROUNDS ? "Ver Resumo da Série →" : "Próxima Missão →";
    el.btnNext.hidden = false;
    updateHUD();

    if (window.HubBridge) {
      window.HubBridge.registrarProgresso(GAME_SLUG, { pontuacao: state.score, acertos: 1 });
      loadBestScore();
    }
  }

  function handleMistake(explanationHtml) {
    state.streak = 0;
    AudioFX.bad();
    setFeedback(`<strong>✗ Quase lá!</strong> ${explanationHtml}`, "bad");
    updateHUD();
  }

  // Validação do Modo Conversão
  function verifyConvert() {
    const mission = state.missions[state.index];
    if (!mission || mission.type !== "convert" || state.solvedCurrent) return;

    const mInfo = getCurrentMantissaFromComma(mission, state.commaPos);
    const mantissaOk = state.commaPos === mission.targetComma;
    const expOk = state.userExp === mission.targetExp;

    if (mantissaOk && expOk) {
      el.btnConfirmConvert.disabled = true;
      el.btnResetComma.disabled = true;
      el.btnShiftLeft.disabled = true;
      el.btnShiftRight.disabled = true;
      const steps = Math.abs(mission.targetExp);
      const dirText = mission.targetExp >= 0
        ? `a vírgula andou <strong>${steps} ${steps === 1 ? "casa" : "casas"} para a esquerda</strong>, gerando expoente positivo <strong>+${steps}</strong>`
        : `a vírgula andou <strong>${steps} ${steps === 1 ? "casa" : "casas"} para a direita</strong>, gerando expoente negativo <strong>−${steps}</strong>`;
      awardSuccess(`<strong>${mission.displayOriginal} = ${formatSci(mission.targetMantissa, mission.targetExp)}</strong> — ${dirText}.`);
      return;
    }

    if (!mantissaOk) {
      const dirHint = mInfo.numeric >= 10
        ? "mova a vírgula para a <strong>esquerda</strong> até restar apenas 1 algarismo não nulo antes dela"
        : "mova a vírgula para a <strong>direita</strong> até ultrapassar o primeiro algarismo diferente de zero";
      handleMistake(`A mantissa <strong>${mInfo.formatted}</strong> ainda não cumpre <strong>1 ≤ a &lt; 10</strong>. Primeiro, ${dirHint}.`);
    } else {
      const steps = Math.abs(mission.targetExp);
      const expectedSign = mission.targetExp >= 0 ? `positivo (+${steps})` : `negativo (−${steps})`;
      const dirWord = mission.targetExp >= 0 ? "esquerda" : "direita";
      handleMistake(`A mantissa <strong>${mInfo.formatted}</strong> está perfeita! Agora confira o expoente: a vírgula andou <strong>${steps} casas para a ${dirWord}</strong>, logo o expoente deve ser <strong>${expectedSign}</strong>.`);
    }
  }

  // Validação do Modo Comparação
  function verifyCompare(chosenRel, btnEl) {
    const mission = state.missions[state.index];
    if (!mission || mission.type !== "compare" || state.solvedCurrent) return;

    if (chosenRel === mission.answer) {
      el.compareBtns.forEach(function (b) { b.disabled = true; });
      btnEl.classList.add("selected-good");
      if (mission.answer === ">") el.compareCardA.classList.add("winner");
      if (mission.answer === "<") el.compareCardB.classList.add("winner");

      let reason = "";
      if (mission.answer === "=") {
        reason = `Os dois valores representam exatamente <strong>${formatSci(mission.aVal, mission.aExp)}</strong>.`;
      } else if (mission.aExp !== mission.bExp) {
        const bigExp = Math.max(mission.aExp, mission.bExp);
        const smallExp = Math.min(mission.aExp, mission.bExp);
        reason = `Como <strong>10${toSuperscript(bigExp)} &gt; 10${toSuperscript(smallExp)}</strong>, a maior ordem de grandeza vence imediatamente.`;
      } else {
        reason = `Os expoentes são iguais (<strong>10${toSuperscript(mission.aExp)}</strong>), então comparamos as mantissas: <strong>${formatBR(mission.aVal)}</strong> vs <strong>${formatBR(mission.bVal)}</strong>.`;
      }
      awardSuccess(reason);
    } else {
      btnEl.classList.add("selected-bad");
      const tip = mission.aExp !== mission.bExp
        ? "Compare primeiro os expoentes de base 10: lembre que nos números negativos, quanto mais próximo de zero o expoente, maior o número (ex.: 10⁻⁵ &gt; 10⁻⁶)."
        : "Os dois números têm a mesma potência de 10 (ou são equivalentes). Compare as mantissas com atenção!";
      handleMistake(tip);
    }
  }

  // Validação do Modo Operação
  function verifyOperate() {
    const mission = state.missions[state.index];
    if (!mission || mission.type !== "operate" || state.solvedCurrent) return;

    const rawText = el.opMantissaInput.value.trim().replace(",", ".");
    const parsedMant = Number(rawText);
    if (!rawText || !Number.isFinite(parsedMant) || parsedMant <= 0) {
      handleMistake("Digite um número válido para a mantissa <em>a</em> (ex.: 6 ou 1,2).");
      return;
    }

    const mantClose = Math.abs(parsedMant - mission.targetMantissa) < 0.001;
    const expOk = state.opExp === mission.targetExp;

    if (mantClose && expOk) {
      el.btnConfirmOperate.disabled = true;
      el.opMantissaInput.disabled = true;
      const opWord = mission.op === "mul" ? "multiplicamos as mantissas e somamos os expoentes" : "dividimos as mantissas e subtraímos os expoentes";
      const normNote = mission.rawMant !== mission.targetMantissa
        ? ` Como <strong>${formatBR(mission.rawMant)} × 10${toSuperscript(mission.rawExp)}</strong> não está entre 1 e 10, normalizamos para <strong>${formatSci(mission.targetMantissa, mission.targetExp)}</strong>.`
        : "";
      awardSuccess(`Resultado: <strong>${formatSci(mission.targetMantissa, mission.targetExp)}</strong> (${opWord}).${normNote}`);
      return;
    }

    if (parsedMant >= 10 || parsedMant < 1) {
      handleMistake(`Atenção: <strong>${formatBR(parsedMant)}</strong> não está normalizado (precisa ser <strong>1 ≤ a &lt; 10</strong>). Ajuste a vírgula e compense no expoente!`);
    } else if (!mantClose) {
      const opSym = mission.op === "mul" ? "×" : "÷";
      handleMistake(`Revise a operação das mantissas: <strong>${formatBR(mission.a)} ${opSym} ${formatBR(mission.b)} = ${formatBR(mission.rawMant)}</strong>${mission.rawMant !== mission.targetMantissa ? " (depois normalize para 1 ≤ a < 10)" : ""}.`);
    } else {
      const expRule = mission.op === "mul"
        ? `na multiplicação, somamos os expoentes (${mission.e1} + (${mission.e2}) = ${mission.rawExp})`
        : `na divisão, subtraímos os expoentes (${mission.e1} − (${mission.e2}) = ${mission.rawExp})`;
      handleMistake(`A mantissa está certa! Revise o expoente: ${expRule}${mission.rawExp !== mission.targetExp ? " e lembre do ajuste da normalização" : ""}.`);
    }
  }

  function showHint() {
    const mission = state.missions[state.index];
    if (!mission || state.solvedCurrent) return;
    state.usedHint = true;

    if (mission.type === "convert") {
      const steps = Math.abs(mission.targetExp);
      const dir = mission.targetExp >= 0 ? "ESQUERDA" : "DIREITA";
      const sign = mission.targetExp >= 0 ? `positivo (+${steps})` : `negativo (−${steps})`;
      setFeedback(`💡 <strong>Dica:</strong> Posicione a vírgula logo após o primeiro algarismo diferente de zero. Ela precisará andar <strong>${steps} ${steps === 1 ? "casa" : "casas"} para a ${dir}</strong>, então o expoente será <strong>${sign}</strong>.`, "hint");
    } else if (mission.type === "compare") {
      setFeedback("💡 <strong>Dica:</strong> Na notação científica normalizada, o maior expoente sempre indica o maior número. Se os expoentes forem iguais, vence a maior mantissa.", "hint");
    } else {
      const rule = mission.op === "mul"
        ? `Multiplique ${formatBR(mission.a)} × ${formatBR(mission.b)} = <strong>${formatBR(mission.rawMant)}</strong> e some os expoentes: ${mission.e1} + (${mission.e2}) = <strong>${mission.rawExp}</strong>. Se a ≥ 10, divida a por 10 e some +1 ao expoente.`
        : `Divida ${formatBR(mission.a)} ÷ ${formatBR(mission.b)} = <strong>${formatBR(mission.rawMant)}</strong> e subtraia os expoentes: ${mission.e1} − (${mission.e2}) = <strong>${mission.rawExp}</strong>. Se a < 1, multiplique a por 10 e subtraia 1 do expoente.`;
      setFeedback(`💡 <strong>Dica:</strong> ${rule}`, "hint");
    }
  }

  function showSummary() {
    AudioFX.fanfare();
    el.sumScore.textContent = String(state.score);
    el.sumHits.textContent = `${state.hits} / ${TOTAL_ROUNDS}`;
    el.sumStreak.textContent = String(state.bestStreak);

    if (state.hits === TOTAL_ROUNDS) {
      el.summaryIcon.textContent = "🏆";
      el.summaryTitle.textContent = "Missão Cumprida com Perfeição!";
      el.summarySubtitle.textContent = "Você dominou todas as escalas e potências de 10 desta série.";
    } else if (state.hits >= 6) {
      el.summaryIcon.textContent = "🚀";
      el.summaryTitle.textContent = "Ótimo Desempenho!";
      el.summarySubtitle.textContent = "Você já domina bem o deslocamento da vírgula e os expoentes.";
    } else {
      el.summaryIcon.textContent = "🔭";
      el.summaryTitle.textContent = "Série Finalizada!";
      el.summarySubtitle.textContent = "Continue praticando para ganhar agilidade com ordens de grandeza.";
    }

    el.btnNextLevel.hidden = state.level === "dificil";
    el.summaryModal.hidden = false;
  }

  function startSeries(level) {
    state.level = level;
    state.missions = generateSeries(level);
    state.index = 0;
    state.score = 0;
    state.hits = 0;
    state.streak = 0;
    state.bestStreak = 0;
    el.summaryModal.hidden = true;

    el.levelBtns.forEach(function (btn) {
      const isActive = btn.dataset.level === level;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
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

  el.levelBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      startSeries(btn.dataset.level);
    });
  });

  el.btnShiftLeft.addEventListener("click", function () {
    setCommaPosition(state.commaPos - 1);
  });

  el.btnShiftRight.addEventListener("click", function () {
    setCommaPosition(state.commaPos + 1);
  });

  el.btnResetComma.addEventListener("click", function () {
    const mission = state.missions[state.index];
    if (!mission || mission.type !== "convert" || state.solvedCurrent) return;
    state.commaPos = mission.originComma;
    state.userExp = 0;
    renderCommaStrip(mission);
  });

  el.expBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state.solvedCurrent) return;
      const delta = Number(btn.dataset.delta);
      state.userExp = Math.max(-15, Math.min(15, state.userExp + delta));
      AudioFX.tick(500 + state.userExp * 12);
      const mission = state.missions[state.index];
      if (mission && mission.type === "convert") renderCommaStrip(mission);
    });
  });

  el.btnConfirmConvert.addEventListener("click", verifyConvert);

  el.compareBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      verifyCompare(btn.dataset.rel, btn);
    });
  });

  el.btnOpExpDec.addEventListener("click", function () {
    if (state.solvedCurrent) return;
    state.opExp = Math.max(-15, state.opExp - 1);
    el.opExpDisplay.textContent = state.opExp < 0 ? `−${Math.abs(state.opExp)}` : String(state.opExp);
    AudioFX.tick(460);
  });

  el.btnOpExpInc.addEventListener("click", function () {
    if (state.solvedCurrent) return;
    state.opExp = Math.min(15, state.opExp + 1);
    el.opExpDisplay.textContent = state.opExp < 0 ? `−${Math.abs(state.opExp)}` : String(state.opExp);
    AudioFX.tick(580);
  });

  el.btnConfirmOperate.addEventListener("click", verifyOperate);

  el.opMantissaInput.addEventListener("keydown", function (evt) {
    if (evt.key === "Enter") {
      evt.preventDefault();
      verifyOperate();
    }
  });

  el.btnNext.addEventListener("click", function () {
    if (state.index + 1 >= TOTAL_ROUNDS) {
      showSummary();
    } else {
      state.index += 1;
      loadMission();
    }
  });

  el.btnPlayAgain.addEventListener("click", function () {
    startSeries(state.level);
  });

  el.btnNextLevel.addEventListener("click", function () {
    const next = state.level === "facil" ? "medio" : "dificil";
    startSeries(next);
  });

  // Atalhos de teclado acessíveis no modo conversão
  document.addEventListener("keydown", function (evt) {
    if (!el.summaryModal.hidden) return;
    const activeTag = document.activeElement ? document.activeElement.tagName : "";
    if (activeTag === "INPUT") return;

    const mission = state.missions[state.index];
    if (!mission) return;

    if (evt.key === "Enter" && state.solvedCurrent && !el.btnNext.hidden) {
      evt.preventDefault();
      el.btnNext.click();
      return;
    }

    if (mission.type === "convert" && !state.solvedCurrent) {
      if (evt.key === "ArrowLeft") {
        evt.preventDefault();
        setCommaPosition(state.commaPos - 1);
      } else if (evt.key === "ArrowRight") {
        evt.preventDefault();
        setCommaPosition(state.commaPos + 1);
      } else if (evt.key === "ArrowUp") {
        evt.preventDefault();
        state.userExp = Math.min(15, state.userExp + 1);
        renderCommaStrip(mission);
      } else if (evt.key === "ArrowDown") {
        evt.preventDefault();
        state.userExp = Math.max(-15, state.userExp - 1);
        renderCommaStrip(mission);
      } else if (evt.key === "Enter") {
        evt.preventDefault();
        verifyConvert();
      }
    }
  });

  window.addEventListener("resize", function () {
    setupCanvasHiDPI();
    const mission = state.missions[state.index];
    if (mission && mission.type === "convert") {
      renderJumpArcs(mission.originComma, state.commaPos, mission.originComma - state.commaPos);
    }
  });

  // Inicialização
  setupCanvasHiDPI();
  loadBestScore();
  startSeries("facil");
  window.requestAnimationFrame(animateScale);
})();
