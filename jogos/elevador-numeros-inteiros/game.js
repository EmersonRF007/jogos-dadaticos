/* ============================================================================
   Elevador dos Números Inteiros — 7º Ano EF (BNCC: EF07MA03 / EF07MA04)
   100% Offline • Canvas HiDPI • Pointer Events • Web Audio • HubBridge
   ============================================================================ */
(function () {
  "use strict";

  const SLUG = "elevador-numeros-inteiros";
  const TOTAL_ROUNDS = 8;
  const MAX_LIVES = 3;
  const LOGICAL_WIDTH = 480;
  const LOGICAL_HEIGHT = 520;

  const LEVEL_CONFIG = {
    facil: {
      label: "FÁCIL",
      min: -6,
      max: 6,
      basePoints: 100
    },
    medio: {
      label: "MÉDIO",
      min: -12,
      max: 12,
      basePoints: 140
    },
    dificil: {
      label: "DIFÍCIL",
      min: -12,
      max: 12,
      basePoints: 180
    }
  };

  const state = {
    mode: "predio", // "predio" | "termometro"
    level: "facil", // "facil" | "medio" | "dificil"
    round: 1,
    lives: MAX_LIVES,
    score: 0,
    hits: 0,
    streak: 0,
    muted: false,
    phase: "input", // "input" | "animating" | "result" | "finished"
    challenge: null,
    selectedValue: 0,
    hoverValue: null,
    isDragging: false,
    elevatorPos: 0, // posição atual animada (float)
    animSteps: [],
    animStepIndex: 0,
    animStartTime: 0,
    animDuration: 650,
    animFrom: 0,
    animTo: 0,
    animFrameId: null,
    lastResultCorrect: null,
    lastExprKey: ""
  };

  // Referências de DOM
  const canvas = document.getElementById("elevator-canvas");
  const ctx = canvas.getContext("2d");

  const elHudRound = document.getElementById("hud-round");
  const elHudLives = document.getElementById("hud-lives");
  const elHudScore = document.getElementById("hud-score");
  const elHudHits = document.getElementById("hud-hits");
  const elMissionTag = document.getElementById("mission-tag");
  const elContextPill = document.getElementById("context-pill");
  const elMissionContext = document.getElementById("mission-context");
  const elExpressionBox = document.getElementById("expression-box");
  const elLabelStart = document.getElementById("label-start");
  const elLabelChoice = document.getElementById("label-choice");
  const elValStart = document.getElementById("val-start");
  const elValChoice = document.getElementById("val-choice");
  const elFeedback = document.getElementById("feedback-box");
  const elBestScore = document.getElementById("best-score-display");

  const btnMute = document.getElementById("btn-mute");
  const btnRules = document.getElementById("btn-rules");
  const elRulesPanel = document.getElementById("rules-panel");
  const btnRestart = document.getElementById("btn-restart");
  const btnStepDown = document.getElementById("btn-step-down");
  const btnStepZero = document.getElementById("btn-step-zero");
  const btnStepUp = document.getElementById("btn-step-up");
  const btnConfirm = document.getElementById("btn-confirm");
  const btnNext = document.getElementById("btn-next");

  const elSummaryModal = document.getElementById("summary-modal");
  const elSummaryIcon = document.getElementById("summary-icon");
  const elSummaryTitle = document.getElementById("summary-title");
  const elSummarySubtitle = document.getElementById("summary-subtitle");
  const elSumScore = document.getElementById("sum-score");
  const elSumHits = document.getElementById("sum-hits");
  const elSumLives = document.getElementById("sum-lives");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnNextLevel = document.getElementById("btn-next-level");

  const modeButtons = Array.from(document.querySelectorAll(".mode-btn"));
  const levelButtons = Array.from(document.querySelectorAll(".level-btn"));

  // ==========================================================================
  // Web Audio API (Sintetizador leve 100% offline)
  // ==========================================================================
  let audioCtx = null;

  function ensureAudio() {
    if (state.muted) return null;
    if (!audioCtx) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioContextCtor) {
        audioCtx = new AudioContextCtor();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type, gainVal, delaySec) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime + (delaySec || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal || 0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playClick() {
    playTone(520, 0.045, "triangle", 0.045, 0);
  }

  function playMoveStep(delta) {
    const base = delta >= 0 ? 340 : 280;
    const end = delta >= 0 ? 460 : 210;
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.linearRampToValueAtTime(end, now + 0.25);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  function playCorrect() {
    // "Ding" clássico de elevador + acorde positivo
    playTone(659.25, 0.16, "sine", 0.09, 0);
    playTone(880, 0.28, "sine", 0.1, 0.11);
  }

  function playWrong() {
    playTone(220, 0.18, "sawtooth", 0.06, 0);
    playTone(175, 0.24, "sawtooth", 0.06, 0.14);
  }

  function playVictory() {
    playTone(523.25, 0.14, "triangle", 0.08, 0);
    playTone(659.25, 0.14, "triangle", 0.08, 0.12);
    playTone(783.99, 0.16, "triangle", 0.08, 0.24);
    playTone(1046.5, 0.32, "sine", 0.1, 0.36);
  }

  // ==========================================================================
  // Utilitários Numéricos e Formatação
  // ==========================================================================
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function fmtSigned(n) {
    if (n > 0) return "+" + n;
    if (n < 0) return "−" + Math.abs(n);
    return "0";
  }

  function fmtUnit(n, unitType) {
    const s = fmtSigned(n);
    if (unitType === "termometro") {
      return s + " °C";
    }
    if (unitType === "saldo") {
      return n < 0 ? "−R$ " + Math.abs(n) : "R$ " + s;
    }
    if (n === 0) return "0 (Térreo)";
    return s;
  }

  function fmtShortUnit(n) {
    if (state.mode === "termometro") {
      return fmtSigned(n) + " °C";
    }
    if (n === 0) return "0 (Térreo)";
    return fmtSigned(n) + "º";
  }

  function isLightTheme() {
    return document.documentElement.getAttribute("data-hub-theme") === "light";
  }

  // ==========================================================================
  // Gerador Procedural de Desafios (Fácil, Médio, Difícil)
  // ==========================================================================
  function generateEasyChallenge() {
    const cfg = LEVEL_CONFIG.facil;
    let start, delta, target, opSymbol, absDelta, expr, key;

    for (let tries = 0; tries < 40; tries++) {
      start = randInt(cfg.min, cfg.max);
      delta = randInt(-9, 9);
      if (delta === 0) continue;
      target = start + delta;
      if (target < cfg.min || target > cfg.max) continue;
      // Garantir variedade: evitar apenas positivos triviais
      if (start >= 0 && delta > 0 && Math.random() < 0.65) continue;

      absDelta = Math.abs(delta);
      opSymbol = delta > 0 ? "+" : "−";
      const startStr = start < 0 ? "−" + Math.abs(start) : String(start);
      expr = startStr + " " + opSymbol + " " + absDelta;
      key = expr;
      if (key !== state.lastExprKey) break;
    }

    state.lastExprKey = key;
    const dirWord = delta > 0 ? "sobe" : "desce";
    const tempWord = delta > 0 ? "sobe (esquenta)" : "cai (esfria)";
    const ruleText = state.mode === "termometro"
      ? "Partindo de " + fmtSigned(start) + " °C, " + (delta > 0 ? "somar " : "subtrair ") + absDelta + " faz a temperatura " + tempWord + " " + absDelta + " °C, chegando em " + fmtSigned(target) + " °C."
      : "Partindo do andar " + fmtSigned(start) + ", " + (delta > 0 ? "somar " : "subtrair ") + absDelta + " faz o elevador " + dirWord + " " + absDelta + (absDelta === 1 ? " andar" : " andares") + ", chegando em " + fmtSigned(target) + ".";

    return {
      start: start,
      target: target,
      steps: [{ from: start, to: target, delta: delta, label: fmtSigned(delta) }],
      expression: expr + " = ?",
      contextType: "padrao",
      contextText: null,
      ruleExplanation: ruleText
    };
  }

  function generateMediumChallenge() {
    const cfg = LEVEL_CONFIG.medio;
    let start, op, secondNum, delta, target, expr, key, ruleShort;

    for (let tries = 0; tries < 50; tries++) {
      start = randInt(cfg.min, cfg.max);
      op = Math.random() < 0.5 ? "+" : "-";
      // Escolhe segundo número com sinal explícito para trabalhar parênteses e sinais consecutivos
      const mag = randInt(2, 10);
      const secondSign = Math.random() < 0.72 ? -1 : 1; // prioriza negativos entre parênteses
      secondNum = secondSign * mag;
      delta = op === "+" ? secondNum : -secondNum;
      target = start + delta;
      if (target < cfg.min || target > cfg.max) continue;

      const wrapStart = Math.random() < 0.45 && start !== 0;
      const startStr = wrapStart
        ? "(" + fmtSigned(start) + ")"
        : (start < 0 ? "−" + Math.abs(start) : String(start));
      const opStr = op === "+" ? "+" : "−";
      const secondStr = "(" + fmtSigned(secondNum) + ")";
      expr = startStr + " " + opStr + " " + secondStr;
      key = expr;
      if (key !== state.lastExprKey) break;
    }

    state.lastExprKey = key;
    if (op === "-" && secondNum < 0) {
      ruleShort = "Regra de sinais: −(" + fmtSigned(secondNum) + ") = +" + Math.abs(secondNum) + " (sinais iguais resultam em +, sentido positivo ↑). Assim: " + fmtSigned(start) + " + " + Math.abs(secondNum) + " = " + fmtSigned(target) + ".";
    } else if (op === "+" && secondNum < 0) {
      ruleShort = "Regra de sinais: +(" + fmtSigned(secondNum) + ") = −" + Math.abs(secondNum) + " (sinais diferentes resultam em −, sentido negativo ↓). Assim: " + fmtSigned(start) + " − " + Math.abs(secondNum) + " = " + fmtSigned(target) + ".";
    } else if (op === "-" && secondNum > 0) {
      ruleShort = "Regra de sinais: −(+" + secondNum + ") = −" + secondNum + " (sinais diferentes resultam em −, sentido negativo ↓). Assim: " + fmtSigned(start) + " − " + secondNum + " = " + fmtSigned(target) + ".";
    } else {
      ruleShort = "Regra de sinais: +(+" + secondNum + ") = +" + secondNum + " (sinais iguais resultam em +, sentido positivo ↑). Assim: " + fmtSigned(start) + " + " + secondNum + " = " + fmtSigned(target) + ".";
    }

    return {
      start: start,
      target: target,
      steps: [{ from: start, to: target, delta: delta, label: fmtSigned(delta) }],
      expression: expr + " = ?",
      contextType: "parenteses",
      contextText: null,
      ruleExplanation: ruleShort
    };
  }

  function generateHardChallenge() {
    const cfg = LEVEL_CONFIG.dificil;
    // Alterna entre expressão de 3 termos, variação térmica e saldo bancário
    const variantPool = ["expressao3", "termico", "saldo"];
    const variant = variantPool[(state.round - 1) % variantPool.length];

    let start, d1, mid, d2, target;
    for (let tries = 0; tries < 60; tries++) {
      start = randInt(-9, 9);
      d1 = randInt(-9, 9);
      d2 = randInt(-9, 9);
      if (d1 === 0 || d2 === 0) continue;
      mid = start + d1;
      target = mid + d2;
      if (mid < cfg.min || mid > cfg.max) continue;
      if (target < cfg.min || target > cfg.max) continue;
      if (target === start) continue;
      // Garantir pelo menos uma inversão de direção ou passagem por negativo
      if (d1 * d2 > 0 && start >= 0 && target >= 0) continue;
      break;
    }

    const steps = [
      { from: start, to: mid, delta: d1, label: "1º: " + fmtSigned(d1) },
      { from: mid, to: target, delta: d2, label: "2º: " + fmtSigned(d2) }
    ];

    if (variant === "termico") {
      const acao1 = d1 > 0 ? "subiu " + d1 + " °C" : "caiu " + Math.abs(d1) + " °C";
      const acao2 = d2 > 0 ? "subiu " + d2 + " °C" : "caiu " + Math.abs(d2) + " °C";
      const expr = fmtSigned(start) + " " + (d1 > 0 ? "+ " + d1 : "− " + Math.abs(d1)) + " " + (d2 > 0 ? "+ " + d2 : "− " + Math.abs(d2));
      return {
        start: start,
        target: target,
        steps: steps,
        expression: expr + " = ?",
        contextType: "termico",
        contextText: "Variação térmica: a temperatura estava em " + fmtSigned(start) + " °C, depois " + acao1 + " e em seguida " + acao2 + ". Qual é a temperatura final?",
        ruleExplanation: "Passo a passo: " + fmtSigned(start) + " " + (d1 > 0 ? "+ " + d1 : "− " + Math.abs(d1)) + " = " + fmtSigned(mid) + " °C; depois " + fmtSigned(mid) + " " + (d2 > 0 ? "+ " + d2 : "− " + Math.abs(d2)) + " = " + fmtSigned(target) + " °C."
      };
    }

    if (variant === "saldo") {
      const mov1 = d1 > 0 ? "recebeu um depósito de R$ " + d1 : "pagou uma conta de R$ " + Math.abs(d1);
      const mov2 = d2 > 0 ? "recebeu mais R$ " + d2 : "fez uma compra de R$ " + Math.abs(d2);
      const expr = fmtSigned(start) + " " + (d1 > 0 ? "+ " + d1 : "− " + Math.abs(d1)) + " " + (d2 > 0 ? "+ " + d2 : "− " + Math.abs(d2));
      const startDesc = start < 0 ? "R$ " + fmtSigned(start) + " (negativo)" : "R$ " + fmtSigned(start);
      return {
        start: start,
        target: target,
        steps: steps,
        expression: expr + " = ?",
        contextType: "saldo",
        contextText: "Saldo bancário: uma conta começou com " + startDesc + ", " + mov1 + " e depois " + mov2 + ". Qual o novo saldo (em R$)?",
        ruleExplanation: "Saldo passo a passo: " + fmtSigned(start) + " " + (d1 > 0 ? "+ " + d1 : "− " + Math.abs(d1)) + " = " + fmtSigned(mid) + "; em seguida " + fmtSigned(mid) + " " + (d2 > 0 ? "+ " + d2 : "− " + Math.abs(d2)) + " = " + fmtSigned(target) + " (R$ " + fmtSigned(target) + ")."
      };
    }

    // Expressão com 3 termos (incluindo parênteses em um dos termos)
    let term1Text, ruleNote;
    if (d1 > 0 && Math.random() < 0.55) {
      term1Text = "− (−" + d1 + ")";
      ruleNote = "Lembre: −(−" + d1 + ") = +" + d1 + ". ";
    } else if (d1 < 0 && Math.random() < 0.55) {
      term1Text = "+ (−" + Math.abs(d1) + ")";
      ruleNote = "Lembre: +(−" + Math.abs(d1) + ") = −" + Math.abs(d1) + ". ";
    } else {
      term1Text = d1 > 0 ? "+ " + d1 : "− " + Math.abs(d1);
      ruleNote = "";
    }

    const term2Text = d2 > 0 ? "+ " + d2 : "− " + Math.abs(d2);
    const startStr = start < 0 ? "−" + Math.abs(start) : String(start);
    const expr3 = startStr + " " + term1Text + " " + term2Text;

    return {
      start: start,
      target: target,
      steps: steps,
      expression: expr3 + " = ?",
      contextType: "expressao3",
      contextText: "Resolva a expressão de 3 termos da esquerda para a direita e selecione o destino final:",
      ruleExplanation: ruleNote + "1º passo: " + fmtSigned(start) + " " + (d1 > 0 ? "+ " + d1 : "− " + Math.abs(d1)) + " = " + fmtSigned(mid) + ". 2º passo: " + fmtSigned(mid) + " " + (d2 > 0 ? "+ " + d2 : "− " + Math.abs(d2)) + " = " + fmtSigned(target) + "."
    };
  }

  function generateChallenge() {
    if (state.level === "facil") return generateEasyChallenge();
    if (state.level === "medio") return generateMediumChallenge();
    return generateHardChallenge();
  }

  // ==========================================================================
  // Geometria e Conversão de Coordenadas do Canvas (HiDPI)
  // ==========================================================================
  function setupCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getScaleBounds() {
    const cfg = LEVEL_CONFIG[state.level];
    const topY = 58;
    const bottomY = state.mode === "termometro" ? 444 : 478;
    return {
      min: cfg.min,
      max: cfg.max,
      topY: topY,
      bottomY: bottomY,
      span: cfg.max - cfg.min
    };
  }

  function valueToY(val) {
    const b = getScaleBounds();
    const ratio = (b.max - val) / b.span;
    return b.topY + ratio * (b.bottomY - b.topY);
  }

  function yToValue(y) {
    const b = getScaleBounds();
    const clampedY = clamp(y, b.topY, b.bottomY);
    const ratio = (clampedY - b.topY) / (b.bottomY - b.topY);
    const raw = b.max - ratio * b.span;
    return clamp(Math.round(raw), b.min, b.max);
  }

  function getLogicalPointerPos(evt) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = LOGICAL_WIDTH / rect.width;
    const scaleY = LOGICAL_HEIGHT / rect.height;
    return {
      x: (evt.clientX - rect.left) * scaleX,
      y: (evt.clientY - rect.top) * scaleY
    };
  }

  // ==========================================================================
  // Renderização no Canvas (Modo Prédio e Modo Termômetro)
  // ==========================================================================
  function drawRoundedRect(x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawDisplacementArrow(x, fromVal, toVal, label, isSecondary) {
    const y1 = valueToY(fromVal);
    const y2 = valueToY(toVal);
    const delta = toVal - fromVal;
    if (Math.abs(y2 - y1) < 2) return;

    const goingUp = delta > 0;
    const color = goingUp ? "#22c55e" : "#38bdf8";
    const bgPill = goingUp ? "rgba(21, 128, 61, 0.92)" : "rgba(3, 105, 161, 0.92)";

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = isSecondary ? 3 : 4;
    ctx.lineCap = "round";
    if (isSecondary) {
      ctx.setLineDash([5, 4]);
    }

    const headLen = 11;
    const lineEndY = goingUp ? y2 + headLen - 2 : y2 - headLen + 2;

    ctx.beginPath();
    ctx.moveTo(x, y1);
    ctx.lineTo(x, lineEndY);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.beginPath();
    if (goingUp) {
      ctx.moveTo(x, y2);
      ctx.lineTo(x - 7, y2 + headLen);
      ctx.lineTo(x + 7, y2 + headLen);
    } else {
      ctx.moveTo(x, y2);
      ctx.lineTo(x - 7, y2 - headLen);
      ctx.lineTo(x + 7, y2 - headLen);
    }
    ctx.closePath();
    ctx.fill();

    // Etiqueta do deslocamento
    const midY = (y1 + y2) / 2;
    const text = (goingUp ? "↑ " : "↓ ") + label;
    ctx.font = "800 11.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    const tw = ctx.measureText(text).width;
    const pw = tw + 14;
    const ph = 22;
    const px = clamp(x + 10, 10, LOGICAL_WIDTH - pw - 8);
    const py = midY - ph / 2;

    drawRoundedRect(px, py, pw, ph, 6);
    ctx.fillStyle = bgPill;
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, px + pw / 2, py + ph / 2 + 0.5);
    ctx.restore();
  }

  function drawBuildingMode(light) {
    const b = getScaleBounds();
    const rowH = (b.bottomY - b.topY) / b.span;

    // Fundo geral
    const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    if (light) {
      bgGrad.addColorStop(0, "#e0f2fe");
      bgGrad.addColorStop(0.5, "#f8fafc");
      bgGrad.addColorStop(1, "#dbeafe");
    } else {
      bgGrad.addColorStop(0, "#0b192c");
      bgGrad.addColorStop(0.5, "#0f172a");
      bgGrad.addColorStop(1, "#0b132b");
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Título superior do canvas
    ctx.fillStyle = light ? "#0f172a" : "#e2e8f0";
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("🏢 PRÉDIO DOS INTEIROS (ℤ)", 18, 26);

    ctx.fillStyle = light ? "#475569" : "#94a3b8";
    ctx.font = "600 11.5px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("Toque/clique no andar de destino", LOGICAL_WIDTH - 16, 26);

    // Estrutura do prédio (faixa x=74..332)
    const bldgX = 76;
    const bldgW = 248;
    const zeroY = valueToY(0);

    // Zona positiva (acima do térreo)
    ctx.fillStyle = light ? "rgba(16, 185, 129, 0.08)" : "rgba(16, 185, 129, 0.09)";
    ctx.fillRect(bldgX, b.topY - rowH * 0.5, bldgW, zeroY - (b.topY - rowH * 0.5));

    // Zona negativa (subsolos)
    ctx.fillStyle = light ? "rgba(37, 99, 235, 0.08)" : "rgba(59, 130, 246, 0.11)";
    ctx.fillRect(bldgX, zeroY, bldgW, (b.bottomY + rowH * 0.5) - zeroY);

    // Contorno do prédio
    drawRoundedRect(bldgX, b.topY - rowH * 0.5, bldgW, (b.bottomY - b.topY) + rowH, 12);
    ctx.strokeStyle = light ? "#94a3b8" : "#334155";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Poço central do elevador
    const shaftX = 166;
    const shaftW = 68;
    ctx.fillStyle = light ? "rgba(15, 23, 42, 0.06)" : "rgba(2, 6, 23, 0.52)";
    ctx.fillRect(shaftX, b.topY - rowH * 0.5, shaftW, (b.bottomY - b.topY) + rowH);

    // Trilhos laterais do poço
    ctx.strokeStyle = light ? "#cbd5e1" : "#334155";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(shaftX, b.topY - rowH * 0.5);
    ctx.lineTo(shaftX, b.bottomY + rowH * 0.5);
    ctx.moveTo(shaftX + shaftW, b.topY - rowH * 0.5);
    ctx.lineTo(shaftX + shaftW, b.bottomY + rowH * 0.5);
    ctx.stroke();

    // Andares
    for (let v = b.max; v >= b.min; v--) {
      const y = valueToY(v);
      const isZero = v === 0;
      const isSelected = state.selectedValue === v;
      const isHover = state.phase === "input" && state.hoverValue === v;
      const isStart = state.challenge && state.challenge.start === v;
      const isTargetRevealed = state.phase === "result" && state.challenge && state.challenge.target === v;

      // Destaque de linha selecionada ou hover
      if (isSelected || isHover || isTargetRevealed) {
        let fill = "rgba(56, 189, 248, 0.16)";
        if (isTargetRevealed) {
          fill = "rgba(34, 197, 94, 0.24)";
        } else if (isSelected && state.phase === "result" && !state.lastResultCorrect) {
          fill = "rgba(239, 68, 68, 0.22)";
        } else if (isHover && !isSelected) {
          fill = "rgba(56, 189, 248, 0.09)";
        }
        ctx.fillStyle = fill;
        ctx.fillRect(bldgX + 2, y - rowH * 0.48, bldgW - 4, rowH * 0.96);
      }

      // Linha divisória do andar
      ctx.beginPath();
      ctx.moveTo(bldgX + 4, y);
      ctx.lineTo(bldgX + bldgW - 4, y);
      if (isZero) {
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 4]);
      } else {
        ctx.strokeStyle = light ? "rgba(148, 163, 184, 0.4)" : "rgba(71, 85, 105, 0.42)";
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Rótulo numérico à esquerda
      ctx.font = (isZero || isSelected) ? "900 12.5px ui-monospace, monospace" : "700 11.5px ui-monospace, monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      if (isZero) {
        ctx.fillStyle = "#f59e0b";
      } else if (v > 0) {
        ctx.fillStyle = light ? "#059669" : "#4ade80";
      } else {
        ctx.fillStyle = light ? "#2563eb" : "#60a5fa";
      }
      ctx.fillText(fmtSigned(v), bldgX - 10, y);

      // Rótulo "TÉRREO" no 0
      if (isZero) {
        ctx.font = "800 9.5px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillStyle = "#f59e0b";
        ctx.fillText("TÉRREO", bldgX + 10, y - 0.5);
      } else {
        // Janelinhas decorativas sutis nas laterais do prédio
        const winH = Math.min(10, rowH * 0.5);
        ctx.fillStyle = v > 0
          ? (light ? "rgba(16, 185, 129, 0.18)" : "rgba(52, 211, 153, 0.18)")
          : (light ? "rgba(37, 99, 235, 0.16)" : "rgba(96, 165, 250, 0.18)");
        ctx.fillRect(bldgX + 18, y - winH / 2, 16, winH);
        ctx.fillRect(bldgX + 44, y - winH / 2, 16, winH);
        ctx.fillRect(bldgX + bldgW - 60, y - winH / 2, 16, winH);
        ctx.fillRect(bldgX + bldgW - 34, y - winH / 2, 16, winH);
      }

      // Marcador de partida
      if (isStart) {
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(bldgX - 48, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Cabo do elevador
    const cabY = valueToY(state.elevatorPos);
    const cabH = Math.max(20, Math.min(34, rowH * 0.92));
    const cabW = 54;
    const cabX = shaftX + (shaftW - cabW) / 2;

    ctx.strokeStyle = light ? "#64748b" : "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(shaftX + shaftW / 2, b.topY - rowH * 0.5);
    ctx.lineTo(shaftX + shaftW / 2, cabY - cabH / 2);
    ctx.stroke();

    // Cabine do elevador
    const cabGrad = ctx.createLinearGradient(cabX, cabY - cabH / 2, cabX + cabW, cabY + cabH / 2);
    if (state.phase === "result" && state.lastResultCorrect) {
      cabGrad.addColorStop(0, "#22c55e");
      cabGrad.addColorStop(1, "#16a34a");
    } else if (state.phase === "result" && !state.lastResultCorrect) {
      cabGrad.addColorStop(0, "#f59e0b");
      cabGrad.addColorStop(1, "#d97706");
    } else {
      cabGrad.addColorStop(0, "#fbbf24");
      cabGrad.addColorStop(1, "#d97706");
    }

    drawRoundedRect(cabX, cabY - cabH / 2, cabW, cabH, 6);
    ctx.fillStyle = cabGrad;
    ctx.fill();
    ctx.strokeStyle = "#fef3c7";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Visor digital dentro da cabine
    ctx.fillStyle = "#0f172a";
    drawRoundedRect(cabX + 8, cabY - cabH * 0.34, cabW - 16, cabH * 0.68, 4);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "900 11.5px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(fmtSigned(Math.round(state.elevatorPos)), cabX + cabW / 2, cabY + 0.5);

    // Marcador do destino escolhido pelo aluno
    drawChoiceBadge(bldgX + bldgW + 10, valueToY(state.selectedValue), state.selectedValue, light);

    // Setas de deslocamento durante animação ou resultado
    if ((state.phase === "animating" || state.phase === "result") && state.challenge) {
      const steps = state.challenge.steps;
      if (steps.length === 1) {
        const s = steps[0];
        const currTo = state.phase === "animating" ? state.elevatorPos : s.to;
        drawDisplacementArrow(352, s.from, currTo, s.label, false);
      } else {
        // 2 passos (3 termos)
        const s0 = steps[0];
        const s1 = steps[1];
        if (state.phase === "animating" && state.animStepIndex === 0) {
          drawDisplacementArrow(352, s0.from, state.elevatorPos, s0.label, false);
        } else {
          drawDisplacementArrow(344, s0.from, s0.to, s0.label, true);
          const toVal = state.phase === "animating" ? state.elevatorPos : s1.to;
          drawDisplacementArrow(364, s1.from, toVal, s1.label, false);
        }
      }
    }

    // Legenda inferior do canvas
    drawCanvasFooter(light, "● Partida", "▲ Positivo (+)", "▼ Negativo (−)");
  }

  function drawThermometerMode(light) {
    const b = getScaleBounds();
    const rowH = (b.bottomY - b.topY) / b.span;

    // Fundo
    const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    if (light) {
      bgGrad.addColorStop(0, "#fff7ed");
      bgGrad.addColorStop(0.5, "#f8fafc");
      bgGrad.addColorStop(1, "#e0f2fe");
    } else {
      bgGrad.addColorStop(0, "#1f1218");
      bgGrad.addColorStop(0.5, "#0f172a");
      bgGrad.addColorStop(1, "#081c34");
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Título superior
    ctx.fillStyle = light ? "#0f172a" : "#e2e8f0";
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("🌡️ TERMÔMETRO DOS INTEIROS (°C)", 18, 26);

    ctx.fillStyle = light ? "#475569" : "#94a3b8";
    ctx.font = "600 11.5px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("Toque/clique na temperatura final", LOGICAL_WIDTH - 16, 26);

    const tubeX = 178;
    const tubeW = 36;
    const tubeTop = b.topY - 16;
    const tubeBottom = b.bottomY + 14;
    const bulbCy = tubeBottom + 24;
    const bulbR = 28;
    const zeroY = valueToY(0);

    // Faixa interativa por grau
    for (let v = b.max; v >= b.min; v--) {
      const y = valueToY(v);
      const isZero = v === 0;
      const isSelected = state.selectedValue === v;
      const isHover = state.phase === "input" && state.hoverValue === v;
      const isStart = state.challenge && state.challenge.start === v;
      const isTargetRevealed = state.phase === "result" && state.challenge && state.challenge.target === v;

      if (isSelected || isHover || isTargetRevealed) {
        let fill = "rgba(56, 189, 248, 0.16)";
        if (isTargetRevealed) {
          fill = "rgba(34, 197, 94, 0.24)";
        } else if (isSelected && state.phase === "result" && !state.lastResultCorrect) {
          fill = "rgba(239, 68, 68, 0.22)";
        } else if (isHover && !isSelected) {
          fill = "rgba(56, 189, 248, 0.08)";
        }
        ctx.fillStyle = fill;
        ctx.fillRect(46, y - rowH * 0.48, 286, rowH * 0.96);
      }

      // Traços de graduação
      ctx.beginPath();
      ctx.moveTo(tubeX - 24, y);
      ctx.lineTo(tubeX - 4, y);
      ctx.moveTo(tubeX + tubeW + 4, y);
      ctx.lineTo(tubeX + tubeW + (isZero ? 72 : 18), y);
      ctx.strokeStyle = isZero ? "#f59e0b" : (light ? "#94a3b8" : "#475569");
      ctx.lineWidth = isZero ? 2.4 : 1.2;
      ctx.stroke();

      // Rótulo °C à esquerda
      ctx.font = (isZero || isSelected) ? "900 12.5px ui-monospace, monospace" : "700 11.5px ui-monospace, monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      if (isZero) {
        ctx.fillStyle = "#f59e0b";
      } else if (v > 0) {
        ctx.fillStyle = light ? "#dc2626" : "#fb923c";
      } else {
        ctx.fillStyle = light ? "#0284c7" : "#38bdf8";
      }
      ctx.fillText(fmtSigned(v) + "°", tubeX - 30, y);

      if (isZero) {
        ctx.font = "800 10px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillStyle = "#f59e0b";
        ctx.fillText("0 °C", tubeX + tubeW + 24, y - 0.5);
      }

      if (isStart) {
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(tubeX - 88, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Tubo de vidro externo
    drawRoundedRect(tubeX, tubeTop, tubeW, tubeBottom - tubeTop + 12, 18);
    ctx.fillStyle = light ? "#e2e8f0" : "#1e293b";
    ctx.fill();
    ctx.strokeStyle = light ? "#64748b" : "#94a3b8";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Coluna de mercúrio animada
    const mercY = valueToY(state.elevatorPos);
    const mercGrad = ctx.createLinearGradient(0, tubeBottom, 0, tubeTop);
    mercGrad.addColorStop(0, "#0ea5e9");
    mercGrad.addColorStop(0.48, "#38bdf8");
    mercGrad.addColorStop(0.55, "#f59e0b");
    mercGrad.addColorStop(1, "#ef4444");

    const innerPad = 6;
    drawRoundedRect(
      tubeX + innerPad,
      mercY,
      tubeW - innerPad * 2,
      (bulbCy) - mercY,
      10
    );
    ctx.fillStyle = mercGrad;
    ctx.fill();

    // Bulbo inferior
    ctx.beginPath();
    ctx.arc(tubeX + tubeW / 2, bulbCy, bulbR, 0, Math.PI * 2);
    ctx.fillStyle = state.elevatorPos >= 0 ? "#ef4444" : "#0ea5e9";
    ctx.fill();
    ctx.strokeStyle = light ? "#475569" : "#cbd5e1";
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Leitura dentro do bulbo
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 12.5px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(fmtSigned(Math.round(state.elevatorPos)) + "°", tubeX + tubeW / 2, bulbCy + 0.5);

    // Linha de 0°C cruzando o tubo
    ctx.beginPath();
    ctx.moveTo(tubeX - 2, zeroY);
    ctx.lineTo(tubeX + tubeW + 2, zeroY);
    ctx.strokeStyle = "rgba(245, 158, 11, 0.8)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Etiqueta de escolha do aluno
    drawChoiceBadge(334, valueToY(state.selectedValue), state.selectedValue, light);

    // Setas de variação térmica
    if ((state.phase === "animating" || state.phase === "result") && state.challenge) {
      const steps = state.challenge.steps;
      if (steps.length === 1) {
        const s = steps[0];
        const currTo = state.phase === "animating" ? state.elevatorPos : s.to;
        drawDisplacementArrow(352, s.from, currTo, s.label + "°", false);
      } else {
        const s0 = steps[0];
        const s1 = steps[1];
        if (state.phase === "animating" && state.animStepIndex === 0) {
          drawDisplacementArrow(352, s0.from, state.elevatorPos, s0.label + "°", false);
        } else {
          drawDisplacementArrow(342, s0.from, s0.to, s0.label + "°", true);
          const toVal = state.phase === "animating" ? state.elevatorPos : s1.to;
          drawDisplacementArrow(364, s1.from, toVal, s1.label + "°", false);
        }
      }
    }

    drawCanvasFooter(light, "● Inicial", "▲ Esquenta (+)", "▼ Esfria (−)");
  }

  function drawChoiceBadge(x, y, val, light) {
    const isErr = state.phase === "result" && !state.lastResultCorrect;
    const isOk = state.phase === "result" && state.lastResultCorrect;
    const label = isOk
      ? "✓ " + fmtSigned(val)
      : (isErr ? "✕ " + fmtSigned(val) : "Alvo: " + fmtSigned(val));

    ctx.save();
    ctx.font = "800 11.5px ui-monospace, monospace";
    const tw = ctx.measureText(label).width;
    const pw = tw + 16;
    const ph = 24;
    const px = clamp(x, 10, LOGICAL_WIDTH - pw - 8);
    const py = clamp(y - ph / 2, 36, LOGICAL_HEIGHT - 36 - ph);

    drawRoundedRect(px, py, pw, ph, 7);
    if (isOk) {
      ctx.fillStyle = "#16a34a";
      ctx.strokeStyle = "#86efac";
    } else if (isErr) {
      ctx.fillStyle = "#dc2626";
      ctx.strokeStyle = "#fca5a5";
    } else {
      ctx.fillStyle = light ? "#0284c7" : "#0369a1";
      ctx.strokeStyle = "#38bdf8";
    }
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, px + pw / 2, py + ph / 2 + 0.5);
    ctx.restore();
  }

  function drawCanvasFooter(light, t1, t2, t3) {
    ctx.save();
    ctx.font = "700 11px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    const y = LOGICAL_HEIGHT - 14;
    ctx.textAlign = "left";
    ctx.fillStyle = "#f59e0b";
    ctx.fillText(t1, 18, y);

    ctx.textAlign = "center";
    ctx.fillStyle = light ? "#059669" : "#4ade80";
    ctx.fillText(t2, LOGICAL_WIDTH / 2, y);

    ctx.textAlign = "right";
    ctx.fillStyle = light ? "#2563eb" : "#60a5fa";
    ctx.fillText(t3, LOGICAL_WIDTH - 18, y);
    ctx.restore();
  }

  function render() {
    const light = isLightTheme();
    if (state.mode === "termometro") {
      drawThermometerMode(light);
    } else {
      drawBuildingMode(light);
    }
  }

  // ==========================================================================
  // Animação do Elevador / Mercúrio
  // ==========================================================================
  function cancelAnimation() {
    if (state.animFrameId !== null) {
      cancelAnimationFrame(state.animFrameId);
      state.animFrameId = null;
    }
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function startMotionAnimation(onComplete) {
    cancelAnimation();
    state.phase = "animating";
    state.animSteps = state.challenge.steps.slice();
    state.animStepIndex = 0;

    function runStep(index) {
      const step = state.animSteps[index];
      state.animStepIndex = index;
      state.animFrom = step.from;
      state.animTo = step.to;
      state.animStartTime = performance.now();
      state.animDuration = Math.max(460, Math.min(900, Math.abs(step.delta) * 95 + 260));
      playMoveStep(step.delta);

      function tick(now) {
        const elapsed = now - state.animStartTime;
        const t = clamp(elapsed / state.animDuration, 0, 1);
        const eased = easeInOutCubic(t);
        state.elevatorPos = state.animFrom + (state.animTo - state.animFrom) * eased;
        render();

        if (t < 1) {
          state.animFrameId = requestAnimationFrame(tick);
        } else {
          state.elevatorPos = state.animTo;
          render();
          if (index + 1 < state.animSteps.length) {
            setTimeout(function () {
              if (state.phase === "animating") {
                runStep(index + 1);
              }
            }, 340);
          } else {
            state.animFrameId = null;
            onComplete();
          }
        }
      }

      state.animFrameId = requestAnimationFrame(tick);
    }

    runStep(0);
  }

  // ==========================================================================
  // Fluxo da Partida e UI
  // ==========================================================================
  function updateBestScoreUI() {
    if (window.HubBridge && typeof window.HubBridge.getProgresso === "function") {
      const prog = window.HubBridge.getProgresso(SLUG);
      if (prog && typeof prog.melhorPontuacao === "number") {
        elBestScore.textContent = prog.melhorPontuacao + " pts";
        return;
      }
    }
    elBestScore.textContent = "—";
  }

  function updateHud() {
    elHudRound.textContent = state.round + " / " + TOTAL_ROUNDS;
    const hearts = "❤️".repeat(Math.max(0, state.lives)) + "🖤".repeat(Math.max(0, MAX_LIVES - state.lives));
    elHudLives.textContent = hearts;
    elHudLives.setAttribute("aria-label", state.lives + (state.lives === 1 ? " vida restante" : " vidas restantes"));
    elHudScore.textContent = String(state.score);
    elHudHits.textContent = String(state.hits);
  }

  function updateSelectionUI() {
    if (!state.challenge) return;
    elLabelStart.textContent = state.mode === "termometro" ? "Temp. Inicial" : "Andar de Partida";
    elLabelChoice.textContent = state.mode === "termometro" ? "Temp. Escolhida" : "Destino Escolhido";
    elValStart.textContent = fmtShortUnit(state.challenge.start);
    elValChoice.textContent = fmtShortUnit(state.selectedValue);

    const cfg = LEVEL_CONFIG[state.level];
    const locked = state.phase !== "input";
    btnStepUp.disabled = locked || state.selectedValue >= cfg.max;
    btnStepDown.disabled = locked || state.selectedValue <= cfg.min;
    btnStepZero.disabled = locked;
    btnConfirm.disabled = locked;
    btnConfirm.textContent = state.mode === "termometro" ? "🌡️ Confirmar Temperatura" : "🚀 Acionar Elevador";
  }

  function updateChallengeHeader() {
    const cfg = LEVEL_CONFIG[state.level];
    const ch = state.challenge;
    elMissionTag.textContent = "DESAFIO " + state.round + " • " + cfg.label;
    elExpressionBox.textContent = ch.expression;

    if (ch.contextType === "termico") {
      elContextPill.textContent = "🌡️ Variação Térmica";
      elMissionContext.textContent = ch.contextText;
    } else if (ch.contextType === "saldo") {
      elContextPill.textContent = "💳 Saldo Bancário";
      elMissionContext.textContent = ch.contextText;
    } else if (ch.contextType === "expressao3") {
      elContextPill.textContent = "🧮 3 Termos";
      elMissionContext.textContent = ch.contextText;
    } else {
      elContextPill.textContent = state.mode === "termometro" ? "🌡️ Termômetro (°C)" : "🏢 Elevador";
      elMissionContext.textContent = state.mode === "termometro"
        ? "A temperatura parte do valor inicial indicado. Resolva a operação e escolha a temperatura final:"
        : "O elevador parte do andar indicado. Resolva a operação e escolha o andar de destino:";
    }
  }

  function loadRound() {
    cancelAnimation();
    state.phase = "input";
    state.lastResultCorrect = null;
    state.challenge = generateChallenge();
    state.elevatorPos = state.challenge.start;
    state.selectedValue = 0;

    btnConfirm.hidden = false;
    btnNext.hidden = true;

    elFeedback.className = "feedback-box";
    elFeedback.innerHTML = state.mode === "termometro"
      ? "Toque ou clique na temperatura final no termômetro (ou use <strong>↑ / ↓</strong>) e pressione <strong>Confirmar Temperatura</strong>."
      : "Toque ou clique no andar de destino no prédio (ou use <strong>↑ / ↓</strong>) e pressione <strong>Acionar Elevador</strong>.";

    updateHud();
    updateChallengeHeader();
    updateSelectionUI();
    render();
  }

  function confirmSelection() {
    if (state.phase !== "input" || !state.challenge) return;
    const chosen = state.selectedValue;
    const target = state.challenge.target;
    const isCorrect = chosen === target;

    btnConfirm.disabled = true;
    btnStepUp.disabled = true;
    btnStepDown.disabled = true;
    btnStepZero.disabled = true;

    startMotionAnimation(function () {
      state.phase = "result";
      state.lastResultCorrect = isCorrect;

      if (isCorrect) {
        state.hits += 1;
        state.streak += 1;
        const cfg = LEVEL_CONFIG[state.level];
        const bonus = state.streak >= 2 ? (state.streak - 1) * 20 : 0;
        const gained = cfg.basePoints + bonus;
        state.score += gained;
        playCorrect();

        elFeedback.className = "feedback-box ok";
        elFeedback.innerHTML =
          "<strong>Excelente! +" + gained + " pontos" + (bonus > 0 ? " (sequência ×" + state.streak + ")" : "") + "!</strong> " +
          "O destino exato é <strong>" + fmtUnit(target, state.mode === "termometro" ? "termometro" : "predio") + "</strong>." +
          "<span class=\"rule-tip\">" + state.challenge.ruleExplanation + "</span>";
      } else {
        state.lives = Math.max(0, state.lives - 1);
        state.streak = 0;
        playWrong();

        elFeedback.className = "feedback-box err";
        elFeedback.innerHTML =
          "<strong>Quase lá!</strong> Você escolheu <strong>" + fmtSigned(chosen) + "</strong>, mas o destino correto era <strong>" + fmtSigned(target) + "</strong>." +
          "<span class=\"rule-tip\">💡 " + state.challenge.ruleExplanation + "</span>";
      }

      updateHud();
      render();

      const gameOver = state.lives <= 0 || state.round >= TOTAL_ROUNDS;
      btnConfirm.hidden = true;
      btnNext.hidden = false;
      btnNext.textContent = gameOver ? "Ver Resultado Final →" : "Próximo Desafio →";
      btnNext.focus();
    });
  }

  function advanceRound() {
    if (state.phase !== "result") return;
    if (state.lives <= 0 || state.round >= TOTAL_ROUNDS) {
      finishMatch();
    } else {
      state.round += 1;
      loadRound();
    }
  }

  function finishMatch() {
    state.phase = "finished";
    if (window.HubBridge && typeof window.HubBridge.registrarProgresso === "function") {
      window.HubBridge.registrarProgresso(SLUG, {
        pontuacao: state.score,
        acertos: state.hits
      });
    }
    updateBestScoreUI();

    const won = state.lives > 0 && state.hits >= Math.ceil(TOTAL_ROUNDS * 0.5);
    if (won) playVictory();

    elSummaryIcon.textContent = won ? "🏆" : "🧭";
    elSummaryTitle.textContent = state.lives <= 0
      ? "Fim das Vidas!"
      : (state.hits === TOTAL_ROUNDS ? "Percurso Perfeito!" : "Turno Concluído!");
    elSummarySubtitle.textContent = state.hits === TOTAL_ROUNDS
      ? "Você dominou todos os deslocamentos com números inteiros sem nenhum erro!"
      : "Você acertou " + state.hits + " de " + TOTAL_ROUNDS + " desafios no nível " + LEVEL_CONFIG[state.level].label + ".";

    elSumScore.textContent = String(state.score);
    elSumHits.textContent = state.hits + " / " + TOTAL_ROUNDS;
    elSumLives.textContent = String(state.lives);

    btnNextLevel.hidden = state.level === "dificil";
    elSummaryModal.hidden = false;
  }

  function startNewMatch() {
    cancelAnimation();
    state.round = 1;
    state.lives = MAX_LIVES;
    state.score = 0;
    state.hits = 0;
    state.streak = 0;
    elSummaryModal.hidden = true;
    loadRound();
  }

  function setSelectedValue(val) {
    if (state.phase !== "input") return;
    const cfg = LEVEL_CONFIG[state.level];
    const next = clamp(val, cfg.min, cfg.max);
    if (next !== state.selectedValue) {
      state.selectedValue = next;
      playClick();
      updateSelectionUI();
      render();
    }
  }

  // ==========================================================================
  // Eventos de Interação (Pointer Events, Botões e Teclado)
  // ==========================================================================
  canvas.addEventListener("pointerdown", function (evt) {
    if (state.phase !== "input") return;
    state.isDragging = true;
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(evt.pointerId);
      } catch (e) {}
    }
    const pos = getLogicalPointerPos(evt);
    setSelectedValue(yToValue(pos.y));
  });

  canvas.addEventListener("pointermove", function (evt) {
    if (state.phase !== "input") return;
    const pos = getLogicalPointerPos(evt);
    const val = yToValue(pos.y);
    if (state.isDragging) {
      setSelectedValue(val);
    } else if (state.hoverValue !== val) {
      state.hoverValue = val;
      render();
    }
  });

  function endDrag() {
    state.isDragging = false;
  }

  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerleave", function () {
    state.isDragging = false;
    if (state.hoverValue !== null) {
      state.hoverValue = null;
      render();
    }
  });

  btnStepUp.addEventListener("click", function () {
    setSelectedValue(state.selectedValue + 1);
  });

  btnStepDown.addEventListener("click", function () {
    setSelectedValue(state.selectedValue - 1);
  });

  btnStepZero.addEventListener("click", function () {
    setSelectedValue(0);
  });

  btnConfirm.addEventListener("click", confirmSelection);
  btnNext.addEventListener("click", advanceRound);
  btnRestart.addEventListener("click", startNewMatch);
  btnPlayAgain.addEventListener("click", startNewMatch);

  btnNextLevel.addEventListener("click", function () {
    const order = ["facil", "medio", "dificil"];
    const idx = order.indexOf(state.level);
    if (idx >= 0 && idx < order.length - 1) {
      selectLevel(order[idx + 1]);
    }
  });

  btnMute.addEventListener("click", function () {
    state.muted = !state.muted;
    btnMute.setAttribute("aria-pressed", String(state.muted));
    btnMute.textContent = state.muted ? "🔇 Som: Mudo" : "🔊 Som: Ligado";
  });

  btnRules.addEventListener("click", function () {
    const opening = elRulesPanel.hidden;
    elRulesPanel.hidden = !opening;
    btnRules.setAttribute("aria-expanded", String(opening));
  });

  function selectMode(newMode) {
    if (state.mode === newMode) return;
    state.mode = newMode;
    modeButtons.forEach(function (btn) {
      const active = btn.dataset.mode === newMode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    updateChallengeHeader();
    updateSelectionUI();
    render();
  }

  function selectLevel(newLevel) {
    state.level = newLevel;
    levelButtons.forEach(function (btn) {
      const active = btn.dataset.level === newLevel;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    startNewMatch();
  }

  modeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectMode(btn.dataset.mode);
    });
  });

  levelButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectLevel(btn.dataset.level);
    });
  });

  window.addEventListener("keydown", function (evt) {
    if (!elSummaryModal.hidden) return;
    if (state.phase === "input") {
      if (evt.key === "ArrowUp") {
        evt.preventDefault();
        setSelectedValue(state.selectedValue + 1);
      } else if (evt.key === "ArrowDown") {
        evt.preventDefault();
        setSelectedValue(state.selectedValue - 1);
      } else if (evt.key === "0") {
        setSelectedValue(0);
      } else if (evt.key === "Enter") {
        evt.preventDefault();
        confirmSelection();
      }
    } else if (state.phase === "result" && evt.key === "Enter") {
      evt.preventDefault();
      advanceRound();
    }
  });

  window.addEventListener("resize", function () {
    setupCanvas();
    render();
  });

  // Inicialização
  setupCanvas();
  updateBestScoreUI();
  startNewMatch();
})();
