/* ============================================================================
   Oficina de Máquinas Simples — 7º Ano EF (BNCC: EF07CI01)
   Alavancas (3 tipos) + Roldanas (Fixas e Móveis) • Canvas HiDPI • 100% Offline
   ============================================================================ */
(function () {
  "use strict";

  const SLUG = "oficina-maquinas-simples";
  const TOTAL_ROUNDS = 8;
  const LOGICAL_WIDTH = 760;
  const LOGICAL_HEIGHT = 360;

  const LEVEL_CONFIG = {
    facil: { label: "FÁCIL", basePoints: 100 },
    medio: { label: "MÉDIO", basePoints: 140 },
    dificil: { label: "DIFÍCIL", basePoints: 180 }
  };

  const LEVER_TYPE_NAMES = {
    interfixa: "Alavanca Interfixa",
    interresistente: "Alavanca Inter-resistente",
    interpotente: "Alavanca Interpotente"
  };

  const state = {
    benchMode: "alavancas", // "alavancas" | "roldanas"
    level: "facil",         // "facil" | "medio" | "dificil"
    round: 1,
    score: 0,
    hits: 0,
    muted: false,
    solved: false,
    mission: null,
    // Estado interativo — Alavanca
    fulcrumPos: 4,          // 1..7 em barra de 0..8 m
    forceFp: 60,            // N
    selectedLeverType: null,
    draggingFulcrum: false,
    leverAngle: 0,
    targetLeverAngle: 0,
    // Estado interativo — Roldana
    pulleyAssoc: "exponencial", // "exponencial" | "fatorial"
    movableCount: 1,            // 0..3 (ou n = 1..4 fios no fatorial)
    pulleyForce: 60,            // N
    crateLift: 0,               // 0..1 animação de subida
    targetCrateLift: 0,
    animId: null
  };

  // DOM
  const canvas = document.getElementById("machine-canvas");
  const ctx = canvas.getContext("2d");

  const elHudRound = document.getElementById("hud-round");
  const elHudVm = document.getElementById("hud-vm");
  const elHudScore = document.getElementById("hud-score");
  const elHudHits = document.getElementById("hud-hits");

  const elMissionTag = document.getElementById("mission-tag");
  const elMachinePill = document.getElementById("machine-pill");
  const elMissionPrompt = document.getElementById("mission-prompt");

  const elTelFr = document.getElementById("tel-fr");
  const elTelFp = document.getElementById("tel-fp");
  const elTelExtraLabel = document.getElementById("tel-extra-label");
  const elTelExtra = document.getElementById("tel-extra");
  const elTelVm = document.getElementById("tel-vm");

  const elControlsLever = document.getElementById("controls-lever");
  const elControlsPulley = document.getElementById("controls-pulley");
  const elRowLeverType = document.getElementById("row-lever-type");
  const elRowFulcrumCtrl = document.getElementById("row-fulcrum-ctrl");
  const elRowForceCtrl = document.getElementById("row-force-ctrl");

  const elSliderFulcrum = document.getElementById("slider-fulcrum");
  const elValFulcrum = document.getElementById("val-fulcrum");
  const btnFulcrumDec = document.getElementById("btn-fulcrum-dec");
  const btnFulcrumInc = document.getElementById("btn-fulcrum-inc");

  const elSliderForce = document.getElementById("slider-force");
  const elValForce = document.getElementById("val-force");
  const btnForceDec = document.getElementById("btn-force-dec");
  const btnForceInc = document.getElementById("btn-force-inc");

  const elValMovable = document.getElementById("val-movable");
  const elPulleyFormulaBadge = document.getElementById("pulley-formula-badge");
  const btnPulleyDec = document.getElementById("btn-pulley-dec");
  const btnPulleyInc = document.getElementById("btn-pulley-inc");

  const elSliderPulleyForce = document.getElementById("slider-pulley-force");
  const elValPulleyForce = document.getElementById("val-pulley-force");
  const elValPulleyLimit = document.getElementById("val-pulley-limit");
  const btnPForceDec = document.getElementById("btn-pforce-dec");
  const btnPForceInc = document.getElementById("btn-pforce-inc");

  const elFeedback = document.getElementById("feedback-box");
  const elBestScore = document.getElementById("best-score-display");

  const btnMute = document.getElementById("btn-mute");
  const btnFormulas = document.getElementById("btn-formulas");
  const elFormulasPanel = document.getElementById("formulas-panel");
  const btnRestart = document.getElementById("btn-restart");
  const btnTest = document.getElementById("btn-test");
  const btnNext = document.getElementById("btn-next");

  const elSummaryModal = document.getElementById("summary-modal");
  const elSummaryIcon = document.getElementById("summary-icon");
  const elSummaryTitle = document.getElementById("summary-title");
  const elSummarySubtitle = document.getElementById("summary-subtitle");
  const elSumScore = document.getElementById("sum-score");
  const elSumHits = document.getElementById("sum-hits");
  const elSumLevel = document.getElementById("sum-level");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnNextLevel = document.getElementById("btn-next-level");

  const modeButtons = Array.from(document.querySelectorAll(".mode-btn"));
  const levelButtons = Array.from(document.querySelectorAll(".level-btn"));
  const leverTypeButtons = Array.from(document.querySelectorAll(".type-btn"));
  const pulleyModeButtons = Array.from(document.querySelectorAll(".pulley-mode-btn"));

  // ==========================================================================
  // Web Audio API (100% offline)
  // ==========================================================================
  let audioCtx = null;

  function ensureAudio() {
    if (state.muted) return null;
    if (!audioCtx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) audioCtx = new Ctor();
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
    playTone(500, 0.04, "triangle", 0.04, 0);
  }

  function playSuccess() {
    playTone(523.25, 0.14, "sine", 0.08, 0);
    playTone(659.25, 0.15, "sine", 0.085, 0.1);
    playTone(783.99, 0.25, "sine", 0.09, 0.2);
  }

  function playFail() {
    playTone(215, 0.16, "sawtooth", 0.055, 0);
    playTone(170, 0.22, "sawtooth", 0.055, 0.13);
  }

  function playVictory() {
    playTone(523.25, 0.14, "triangle", 0.08, 0);
    playTone(659.25, 0.14, "triangle", 0.08, 0.11);
    playTone(783.99, 0.16, "triangle", 0.085, 0.22);
    playTone(1046.5, 0.34, "sine", 0.1, 0.34);
  }

  // ==========================================================================
  // Utilitários
  // ==========================================================================
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function fmtNum(n) {
    return Number(n).toFixed(1).replace(".", ",");
  }

  function isLightTheme() {
    return document.documentElement.getAttribute("data-hub-theme") === "light";
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // ==========================================================================
  // Gerador de Missões com Números Limpos
  // ==========================================================================
  function makeEasyLeverMission() {
    // Alavanca interfixa (barra 0..8 m): R em 0, P em 8, fulcro A em 1..7
    const presets = [
      { posA: 2, fr: 180, fp: 60 },  // dr=2, dp=6 -> 180*2 = 60*6
      { posA: 2, fr: 120, fp: 40 },
      { posA: 2, fr: 240, fp: 80 },
      { posA: 4, fr: 100, fp: 100 }, // dr=4, dp=4
      { posA: 4, fr: 140, fp: 140 },
      { posA: 6, fr: 40, fp: 120 },  // dr=6, dp=2
      { posA: 6, fr: 60, fp: 180 },
      { posA: 3, fr: 150, fp: 90 },  // dr=3, dp=5 -> 450 = 450
      { posA: 5, fr: 90, fp: 150 }   // dr=5, dp=3 -> 450 = 450
    ];
    const p = pick(presets);
    const taskKind = state.round % 2 === 1 ? "adjustForce" : "moveFulcrum";

    if (taskKind === "moveFulcrum") {
      const startA = p.posA === 4 ? 2 : 4;
      return {
        kind: "lever",
        leverType: "interfixa",
        askType: false,
        canMoveFulcrum: true,
        canAdjustForce: false,
        posR: 0,
        posP: 8,
        targetFulcrum: p.posA,
        startFulcrum: startA,
        fr: p.fr,
        targetFp: p.fp,
        startFp: p.fp,
        exampleName: "Gangorra / Pé de Cabra",
        prompt: "Mova o ponto de apoio (fulcro A) na barra de 8 m para equilibrar a carga de " + p.fr + " N usando uma força potente fixa de " + p.fp + " N."
      };
    }

    return {
      kind: "lever",
      leverType: "interfixa",
      askType: false,
      canMoveFulcrum: false,
      canAdjustForce: true,
      posR: 0,
      posP: 8,
      targetFulcrum: p.posA,
      startFulcrum: p.posA,
      fr: p.fr,
      targetFp: p.fp,
      startFp: p.fp === 100 ? 40 : 100,
      exampleName: "Gangorra / Alicate",
      prompt: "Com o fulcro fixo em " + p.posA + " m (d_r = " + p.posA + " m e d_p = " + (8 - p.posA) + " m), ajuste a força potente F_p para equilibrar a carga de " + p.fr + " N."
    };
  }

  function makeMediumLeverMission() {
    // Alterna entre os 3 tipos de alavanca + pede identificação do tipo + cálculo de F_p
    const types = ["interfixa", "interresistente", "interpotente"];
    const ltype = types[(state.round - 1) % types.length];

    if (ltype === "interfixa") {
      const p = pick([
        { posA: 2, fr: 180, fp: 60 },
        { posA: 3, fr: 200, fp: 120 },
        { posA: 2, fr: 210, fp: 70 },
        { posA: 6, fr: 50, fp: 150 }
      ]);
      return {
        kind: "lever",
        leverType: "interfixa",
        askType: true,
        canMoveFulcrum: false,
        canAdjustForce: true,
        posR: 0,
        posP: 8,
        targetFulcrum: p.posA,
        startFulcrum: p.posA,
        fr: p.fr,
        targetFp: p.fp,
        startFp: 100,
        exampleName: "Tesoura / Gangorra",
        prompt: "Observe onde estão o fulcro (A), a resistência (R = " + p.fr + " N) e a potência (P). Identifique o tipo de alavanca e ajuste F_p para equilibrá-la."
      };
    }

    if (ltype === "interresistente") {
      // A em 0, R em posR (2 ou 4), P em 8 (para cima) -> F_p * 8 = F_r * posR
      const p = pick([
        { posR: 2, fr: 160, fp: 40 },
        { posR: 2, fr: 240, fp: 60 },
        { posR: 4, fr: 120, fp: 60 },
        { posR: 4, fr: 200, fp: 100 }
      ]);
      return {
        kind: "lever",
        leverType: "interresistente",
        askType: true,
        canMoveFulcrum: false,
        canAdjustForce: true,
        posR: p.posR,
        posP: 8,
        targetFulcrum: 0,
        startFulcrum: 0,
        fr: p.fr,
        targetFp: p.fp,
        startFp: 120,
        exampleName: "Carrinho de Mão / Quebra-Nozes",
        prompt: "Como num carrinho de mão (A em 0 m, carga R = " + p.fr + " N em " + p.posR + " m e força P em 8 m), identifique o tipo de alavanca e ajuste F_p para sustentá-la."
      };
    }

    // Interpotente: A em 0, P em posP (2 ou 4, para cima), R em 8 -> F_p * posP = F_r * 8
    const p = pick([
      { posP: 4, fr: 60, fp: 120 },
      { posP: 4, fr: 80, fp: 160 },
      { posP: 4, fr: 50, fp: 100 },
      { posP: 2, fr: 40, fp: 160 },
      { posP: 2, fr: 50, fp: 200 }
    ]);
    return {
      kind: "lever",
      leverType: "interpotente",
      askType: true,
      canMoveFulcrum: false,
      canAdjustForce: true,
      posR: 8,
      posP: p.posP,
      targetFulcrum: 0,
      startFulcrum: 0,
      fr: p.fr,
      targetFp: p.fp,
      startFp: 80,
      exampleName: "Pinça / Vara de Pescar",
      prompt: "Como numa pinça (A em 0 m, força potente P aplicada em " + p.posP + " m e carga R = " + p.fr + " N em 8 m), identifique o tipo de alavanca e ajuste F_p."
    };
  }

  function makePulleyMission() {
    const presets = [
      { weight: 160, limit: 80, assoc: "exponencial", minMovable: 1 },  // 160/2 = 80
      { weight: 240, limit: 60, assoc: "exponencial", minMovable: 2 },  // 240/4 = 60
      { weight: 320, limit: 80, assoc: "exponencial", minMovable: 2 },  // 320/4 = 80
      { weight: 400, limit: 50, assoc: "exponencial", minMovable: 3 },  // 400/8 = 50
      { weight: 180, limit: 60, assoc: "fatorial", minMovable: 3 },     // 180/3 = 60
      { weight: 240, limit: 60, assoc: "fatorial", minMovable: 4 },     // 240/4 = 60
      { weight: 200, limit: 100, assoc: "fatorial", minMovable: 2 },    // 200/2 = 100
      { weight: 320, limit: 40, assoc: "exponencial", minMovable: 3 }   // 320/8 = 40
    ];
    const p = presets[(state.round - 1) % presets.length];
    const assocLabel = p.assoc === "exponencial" ? "Talha Exponencial (F = P / 2ⁿ)" : "Talha Fatorial (F = P / n)";
    return {
      kind: "pulley",
      weight: p.weight,
      limit: p.limit,
      recommendedAssoc: p.assoc,
      prompt: "Ergue a caixa de " + p.weight + " N respeitando o limite do operador de até " + p.limit + " N! Combine roldanas móveis (" + assocLabel + ") e ajuste a força F_p."
    };
  }

  function generateMission() {
    if (state.benchMode === "roldanas") {
      return makePulleyMission();
    }
    if (state.level === "facil") return makeEasyLeverMission();
    if (state.level === "medio") return makeMediumLeverMission();
    // Difícil: roldanas móveis + desafios combinados (alterna roldanas e alavancas avançadas)
    if (state.round % 3 === 0) {
      return makeMediumLeverMission();
    }
    return makePulleyMission();
  }

  // ==========================================================================
  // Cálculos Físicos (Braços, Forças e Vantagem Mecânica)
  // ==========================================================================
  function getLeverMetrics() {
    const m = state.mission;
    const posA = state.fulcrumPos;
    const dr = Math.abs(m.posR - posA);
    const dp = Math.abs(m.posP - posA);
    const vm = dr > 0 ? dp / dr : 1;
    const reqFp = dp > 0 ? (m.fr * dr) / dp : 999;

    // Torque líquido normalizado para inclinação realista
    // Interfixa: R à esquerda (-), P à direita (+) -> tau = Fp*dp - Fr*dr
    // Inter-resistente / Interpotente: R para baixo (+), P para cima (-) -> tau = Fr*dr - Fp*dp
    const diff = state.forceFp * dp - m.fr * dr;
    const maxScale = Math.max(m.fr * dr, 120);
    const norm = clamp(diff / maxScale, -1, 1);
    const angle = m.leverType === "interfixa" ? norm * 0.22 : -norm * 0.2;

    return { posA: posA, dr: dr, dp: dp, vm: vm, reqFp: reqFp, diff: diff, angle: angle };
  }

  function getPulleyMetrics() {
    const m = state.mission;
    const n = state.movableCount;
    let vm = 1;
    let formulaText = "1 fixa → F = P";
    if (state.pulleyAssoc === "exponencial") {
      vm = Math.pow(2, n);
      formulaText = n === 0
        ? "1 fixa → F = P / 1"
        : "1 fixa + " + n + (n === 1 ? " móvel" : " móveis") + " → F = P / " + vm;
    } else {
      // Fatorial: n = número de fios sustentando a carga (1..4)
      const strands = Math.max(1, n);
      vm = strands;
      formulaText = strands === 1
        ? "1 fio (fixa) → F = P / 1"
        : strands + " fios de sustentação → F = P / " + strands;
    }
    const reqForce = m.weight / vm;
    return { vm: vm, reqForce: reqForce, formulaText: formulaText };
  }

  // ==========================================================================
  // Canvas HiDPI — Renderização de Alavancas e Roldanas
  // ==========================================================================
  function setupCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawRoundedRect(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawVectorArrow(x, y1, y2, color, label) {
    const goingDown = y2 > y1;
    const head = 11;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(x, y1);
    ctx.lineTo(x, goingDown ? y2 - head + 2 : y2 + head - 2);
    ctx.stroke();

    ctx.beginPath();
    if (goingDown) {
      ctx.moveTo(x, y2);
      ctx.lineTo(x - 7, y2 - head);
      ctx.lineTo(x + 7, y2 - head);
    } else {
      ctx.moveTo(x, y2);
      ctx.lineTo(x - 7, y2 + head);
      ctx.lineTo(x + 7, y2 + head);
    }
    ctx.closePath();
    ctx.fill();

    // Etiqueta
    ctx.font = "900 12.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const labelY = goingDown ? y1 - 12 : y2 - 12;
    ctx.fillText(label, x, labelY);
    ctx.restore();
  }

  function meterToX(meter) {
    const leftX = 110;
    const rightX = 650;
    return leftX + (meter / 8) * (rightX - leftX);
  }

  function xToMeter(px) {
    const leftX = 110;
    const rightX = 650;
    const ratio = (px - leftX) / (rightX - leftX);
    return clamp(Math.round(ratio * 8), 1, 7);
  }

  function drawLeverScene(light) {
    const m = state.mission;
    const met = getLeverMetrics();

    // Fundo
    const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    if (light) {
      bg.addColorStop(0, "#f8fafc");
      bg.addColorStop(1, "#e2e8f0");
    } else {
      bg.addColorStop(0, "#0b132b");
      bg.addColorStop(1, "#111827");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Chão
    const groundY = 296;
    ctx.fillStyle = light ? "#cbd5e1" : "#1e293b";
    ctx.fillRect(0, groundY, LOGICAL_WIDTH, LOGICAL_HEIGHT - groundY);
    ctx.strokeStyle = light ? "#94a3b8" : "#334155";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(LOGICAL_WIDTH, groundY);
    ctx.stroke();

    // Régua graduada de 0 a 8 m no piso
    ctx.font = "700 11px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = light ? "#475569" : "#94a3b8";
    for (let i = 0; i <= 8; i++) {
      const gx = meterToX(i);
      ctx.beginPath();
      ctx.moveTo(gx, groundY);
      ctx.lineTo(gx, groundY + 8);
      ctx.stroke();
      ctx.fillText(i + "m", gx, groundY + 22);
    }

    // Posição do pivô (fulcro)
    const pivotX = meterToX(met.posA);
    const pivotY = 228;

    // Triângulo do Fulcro (A)
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(pivotX - 24, groundY);
    ctx.lineTo(pivotX + 24, groundY);
    ctx.closePath();
    ctx.fillStyle = m.canMoveFulcrum ? "#f59e0b" : "#d97706";
    ctx.fill();
    ctx.strokeStyle = state.draggingFulcrum ? "#38bdf8" : "#fef3c7";
    ctx.lineWidth = state.draggingFulcrum ? 3 : 2;
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = "900 14px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("A", pivotX, groundY - 20);

    // Barra rotacionada em torno do pivô
    const angle = state.leverAngle;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    function barPoint(meter) {
      const dx = meterToX(meter) - pivotX;
      return {
        x: pivotX + dx * cosA,
        y: pivotY + dx * sinA
      };
    }

    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(angle);
    const barLeft = meterToX(0) - pivotX - 14;
    const barW = (meterToX(8) - meterToX(0)) + 28;
    drawRoundedRect(barLeft, -7, barW, 14, 7);
    const barGrad = ctx.createLinearGradient(barLeft, 0, barLeft + barW, 0);
    barGrad.addColorStop(0, "#94a3b8");
    barGrad.addColorStop(0.5, "#f1f5f9");
    barGrad.addColorStop(1, "#94a3b8");
    ctx.fillStyle = barGrad;
    ctx.fill();
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Marcações de metro sobre a barra
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 8; i++) {
      const mx = meterToX(i) - pivotX;
      ctx.beginPath();
      ctx.moveTo(mx, -6);
      ctx.lineTo(mx, 6);
      ctx.stroke();
    }
    ctx.restore();

    // Ponto de carga R (caixa laranja + vetor F_r para baixo)
    const ptR = barPoint(m.posR);
    drawRoundedRect(ptR.x - 26, ptR.y - 54, 52, 46, 7);
    ctx.fillStyle = "#ea580c";
    ctx.fill();
    ctx.strokeStyle = "#fed7aa";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 13px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(m.fr + "N", ptR.x, ptR.y - 31);

    const frLen = clamp(32 + m.fr * 0.25, 38, 84);
    drawVectorArrow(ptR.x, ptR.y - 54 - frLen, ptR.y - 56, "#fb923c", "F_r = " + m.fr + " N");

    // Ponto de força potente P (vetor F_p)
    const ptP = barPoint(m.posP);
    const fpLen = clamp(32 + state.forceFp * 0.25, 38, 84);
    if (m.leverType === "interfixa") {
      // Interfixa: força potente para baixo
      drawVectorArrow(ptP.x, ptP.y - 10 - fpLen, ptP.y - 8, "#22c55e", "F_p = " + state.forceFp + " N");
    } else {
      // Inter-resistente e Interpotente: força potente puxa/ergue para cima
      drawVectorArrow(ptP.x, ptP.y - 8, ptP.y - 10 - fpLen, "#22c55e", "F_p = " + state.forceFp + " N");
    }

    // Badge de equilíbrio no topo
    const balanced = Math.abs(met.diff) < 0.01;
    drawRoundedRect(LOGICAL_WIDTH / 2 - 110, 14, 220, 30, 8);
    ctx.fillStyle = balanced ? "rgba(22, 163, 74, 0.9)" : (light ? "rgba(15, 23, 42, 0.85)" : "rgba(30, 41, 59, 0.92)");
    ctx.fill();
    ctx.strokeStyle = balanced ? "#86efac" : "#475569";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 12.5px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      balanced ? "⚖️ EQUILÍBRIO EXATO!" : "d_r = " + met.dr + " m  •  d_p = " + met.dp + " m",
      LOGICAL_WIDTH / 2,
      29
    );
  }

  function drawPulleyScene(light) {
    const m = state.mission;
    const pm = getPulleyMetrics();

    // Fundo
    const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    if (light) {
      bg.addColorStop(0, "#f8fafc");
      bg.addColorStop(1, "#e2e8f0");
    } else {
      bg.addColorStop(0, "#0b132b");
      bg.addColorStop(1, "#111827");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Viga superior de suporte
    ctx.fillStyle = light ? "#64748b" : "#475569";
    drawRoundedRect(120, 26, 520, 16, 5);
    ctx.fill();

    // Chão
    const groundY = 320;
    ctx.fillStyle = light ? "#cbd5e1" : "#1e293b";
    ctx.fillRect(0, groundY, LOGICAL_WIDTH, LOGICAL_HEIGHT - groundY);

    const liftPx = state.crateLift * 46;
    const crateW = 76;
    const crateH = 54;
    const crateY = groundY - crateH - 12 - liftPx;
    let crateX = 240;

    if (state.pulleyAssoc === "exponencial") {
      // Talha exponencial: 1 fixa à direita + n móveis escalonadas
      const n = state.movableCount;
      const fixedX = 500;
      const fixedY = 74;
      const r = 20;

      // Desenha cadeia de n roldanas móveis
      let prevX = fixedX - r;
      let prevY = fixedY;
      let lastMovX = fixedX - r;
      let lastMovY = 175 - liftPx * 0.4;

      if (n === 0) {
        crateX = fixedX - r - crateW / 2;
        // Cabo da caixa até a roldana fixa
        ctx.strokeStyle = light ? "#334155" : "#cbd5e1";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(fixedX - r, crateY);
        ctx.lineTo(fixedX - r, fixedY);
        ctx.stroke();
      } else {
        for (let i = 0; i < n; i++) {
          const mx = fixedX - 66 * (i + 1);
          const my = 128 + i * 36 - liftPx * 0.45;
          // Cabo descendo do teto para o lado esquerdo da roldana móvel
          ctx.strokeStyle = light ? "#334155" : "#cbd5e1";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(mx - r, 42);
          ctx.lineTo(mx - r, my);
          // Cabo subindo do lado direito da móvel até o eixo da anterior (ou fixa)
          ctx.moveTo(mx + r, my);
          ctx.lineTo(i === 0 ? fixedX - r : prevX, i === 0 ? fixedY : prevY);
          ctx.stroke();

          // Roldana móvel (âmbar)
          ctx.beginPath();
          ctx.arc(mx, my, r, 0, Math.PI * 2);
          ctx.fillStyle = light ? "#fef3c7" : "#1e293b";
          ctx.fill();
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 3.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(mx, my, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#f59e0b";
          ctx.fill();

          prevX = mx;
          prevY = my + r;
          lastMovX = mx;
          lastMovY = my;
        }
        crateX = lastMovX - crateW / 2;
        // Gancho da última roldana móvel até a caixa
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lastMovX, lastMovY + r);
        ctx.lineTo(lastMovX, crateY);
        ctx.stroke();
      }

      // Suporte e Roldana Fixa (cinza/azul)
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(fixedX, 42);
      ctx.lineTo(fixedX, fixedY);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(fixedX, fixedY, r, 0, Math.PI * 2);
      ctx.fillStyle = light ? "#e2e8f0" : "#1e293b";
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(fixedX, fixedY, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#38bdf8";
      ctx.fill();

      // Cabo livre puxado pelo operador
      const pullX = fixedX + r;
      ctx.strokeStyle = light ? "#334155" : "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pullX, fixedY);
      ctx.lineTo(pullX, 200);
      ctx.stroke();

      const fpLen = clamp(36 + state.pulleyForce * 0.25, 42, 86);
      drawVectorArrow(pullX, 198, 198 + fpLen, "#22c55e", "F_p = " + state.pulleyForce + " N");
    } else {
      // Talha Fatorial / Cadernal (n fios sustentando o bloco inferior)
      const strands = Math.max(1, state.movableCount);
      const centerX = 360;
      crateX = centerX - crateW / 2;
      const topY = 82;
      const botY = 186 - liftPx * 0.6;

      // Bloco superior (fixo)
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(centerX, 42);
      ctx.lineTo(centerX, topY);
      ctx.stroke();

      drawRoundedRect(centerX - 36, topY - 18, 72, 36, 10);
      ctx.fillStyle = light ? "#e2e8f0" : "#1e293b";
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Fios verticais sustentando a carga
      ctx.strokeStyle = light ? "#334155" : "#cbd5e1";
      ctx.lineWidth = 2.8;
      for (let i = 0; i < strands; i++) {
        const offset = strands === 1 ? 0 : -24 + (i * 48) / (strands - 1);
        ctx.beginPath();
        ctx.moveTo(centerX + offset, topY + 18);
        ctx.lineTo(centerX + offset, botY - 18);
        ctx.stroke();
      }

      // Bloco inferior (móvel)
      drawRoundedRect(centerX - 36, botY - 18, 72, 36, 10);
      ctx.fillStyle = light ? "#fef3c7" : "#1e293b";
      ctx.fill();
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Gancho até a caixa
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(centerX, botY + 18);
      ctx.lineTo(centerX, crateY);
      ctx.stroke();

      // Cabo livre à direita
      const pullX = 520;
      ctx.strokeStyle = light ? "#334155" : "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(centerX + 36, topY);
      ctx.lineTo(pullX, topY);
      ctx.lineTo(pullX, 196);
      ctx.stroke();

      const fpLen = clamp(36 + state.pulleyForce * 0.25, 42, 86);
      drawVectorArrow(pullX, 196, 196 + fpLen, "#22c55e", "F_p = " + state.pulleyForce + " N");
    }

    // Desenho da Caixa Pesada (Peso P)
    drawRoundedRect(crateX, crateY, crateW, crateH, 8);
    ctx.fillStyle = "#ea580c";
    ctx.fill();
    ctx.strokeStyle = "#fed7aa";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 15px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("P = " + m.weight + "N", crateX + crateW / 2, crateY + crateH / 2);

    // Info lateral esquerda: Limite do operador e força necessária
    drawRoundedRect(20, 62, 168, 92, 10);
    ctx.fillStyle = light ? "rgba(255, 255, 255, 0.92)" : "rgba(15, 23, 42, 0.9)";
    ctx.fill();
    ctx.strokeStyle = light ? "#cbd5e1" : "#334155";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.fillStyle = light ? "#475569" : "#94a3b8";
    ctx.fillText("FORÇA NECESSÁRIA", 32, 82);
    ctx.font = "900 16px ui-monospace, monospace";
    ctx.fillStyle = pm.reqForce <= m.limit ? "#22c55e" : "#f59e0b";
    ctx.fillText(fmtNum(pm.reqForce) + " N", 32, 104);

    ctx.font = "800 11px system-ui, sans-serif";
    ctx.fillStyle = light ? "#475569" : "#94a3b8";
    ctx.fillText("LIMITE DO OPERADOR", 32, 126);
    ctx.font = "900 14px ui-monospace, monospace";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("≤ " + m.limit + " N", 32, 144);
  }

  function animateLoop() {
    if (state.mission) {
      if (state.mission.kind === "lever") {
        const met = getLeverMetrics();
        state.targetLeverAngle = met.angle;
        state.leverAngle += (state.targetLeverAngle - state.leverAngle) * 0.14;
        drawLeverScene(isLightTheme());
      } else {
        state.crateLift += (state.targetCrateLift - state.crateLift) * 0.12;
        drawPulleyScene(isLightTheme());
      }
    }
    state.animId = requestAnimationFrame(animateLoop);
  }

  // ==========================================================================
  // UI e Fluxo da Partida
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

  function syncTelemetryAndControls() {
    const m = state.mission;
    if (!m) return;

    elHudRound.textContent = state.round + " / " + TOTAL_ROUNDS;
    elHudScore.textContent = String(state.score);
    elHudHits.textContent = String(state.hits);

    const cfg = LEVEL_CONFIG[state.level];
    elMissionTag.textContent = "MISSÃO " + state.round + " • " + cfg.label;
    elMissionPrompt.textContent = m.prompt;

    if (m.kind === "lever") {
      elControlsLever.hidden = false;
      elControlsPulley.hidden = true;
      elRowLeverType.hidden = !m.askType;
      elRowFulcrumCtrl.hidden = !m.canMoveFulcrum;
      elRowForceCtrl.hidden = !m.canAdjustForce;

      elMachinePill.textContent = m.askType ? "⚖️ Alavanca (" + m.exampleName + ")" : "⚖️ " + LEVER_TYPE_NAMES[m.leverType];

      const met = getLeverMetrics();
      elTelFr.textContent = m.fr + " N";
      elTelFp.textContent = state.forceFp + " N";
      elTelExtraLabel.textContent = "Braços (d_p / d_r)";
      elTelExtra.textContent = met.dp + " m / " + met.dr + " m";
      const vmStr = fmtNum(met.vm) + "×";
      elTelVm.textContent = vmStr;
      elHudVm.textContent = vmStr;

      elSliderFulcrum.value = String(state.fulcrumPos);
      elValFulcrum.textContent = state.fulcrumPos + " m";
      elSliderForce.value = String(state.forceFp);
      elValForce.textContent = state.forceFp + " N";

      btnFulcrumDec.disabled = state.solved || state.fulcrumPos <= 1;
      btnFulcrumInc.disabled = state.solved || state.fulcrumPos >= 7;
      elSliderFulcrum.disabled = state.solved;

      btnForceDec.disabled = state.solved || state.forceFp <= 10;
      btnForceInc.disabled = state.solved || state.forceFp >= 240;
      elSliderForce.disabled = state.solved;

      leverTypeButtons.forEach(function (btn) {
        const active = btn.dataset.ltype === state.selectedLeverType;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
        btn.disabled = state.solved;
      });
    } else {
      elControlsLever.hidden = true;
      elControlsPulley.hidden = false;
      elMachinePill.textContent = "⚙️ Sistema de Roldanas";

      const pm = getPulleyMetrics();
      elTelFr.textContent = m.weight + " N";
      elTelFp.textContent = state.pulleyForce + " N";
      elTelExtraLabel.textContent = "Força Necessária";
      elTelExtra.textContent = fmtNum(pm.reqForce) + " N";
      const vmStr = fmtNum(pm.vm) + "×";
      elTelVm.textContent = vmStr;
      elHudVm.textContent = vmStr;

      elValMovable.textContent = String(state.movableCount);
      elPulleyFormulaBadge.textContent = pm.formulaText;
      elSliderPulleyForce.value = String(state.pulleyForce);
      elValPulleyForce.textContent = state.pulleyForce + " N";
      elValPulleyLimit.textContent = "(Limite do operador: " + m.limit + " N)";

      const minCount = state.pulleyAssoc === "exponencial" ? 0 : 1;
      const maxCount = state.pulleyAssoc === "exponencial" ? 3 : 4;
      btnPulleyDec.disabled = state.solved || state.movableCount <= minCount;
      btnPulleyInc.disabled = state.solved || state.movableCount >= maxCount;
      btnPForceDec.disabled = state.solved || state.pulleyForce <= 10;
      btnPForceInc.disabled = state.solved || state.pulleyForce >= 240;
      elSliderPulleyForce.disabled = state.solved;

      pulleyModeButtons.forEach(function (btn) {
        const active = btn.dataset.pmode === state.pulleyAssoc;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
        btn.disabled = state.solved;
      });
    }
  }

  function loadRound() {
    state.solved = false;
    state.selectedLeverType = null;
    state.targetCrateLift = 0;
    state.crateLift = 0;
    state.mission = generateMission();

    if (state.mission.kind === "lever") {
      state.fulcrumPos = state.mission.startFulcrum;
      state.forceFp = state.mission.startFp;
      state.leverAngle = 0;
    } else {
      state.pulleyAssoc = state.mission.recommendedAssoc;
      state.movableCount = state.pulleyAssoc === "exponencial" ? 0 : 1;
      state.pulleyForce = Math.min(state.mission.limit, 60);
    }

    btnTest.hidden = false;
    btnTest.disabled = false;
    btnNext.hidden = true;

    elFeedback.className = "feedback-box";
    elFeedback.innerHTML = state.mission.kind === "lever"
      ? "Ajuste os parâmetros da alavanca para equilibrar os torques (<strong>F_p · d_p = F_r · d_r</strong>) e clique em <strong>Testar Máquina</strong>."
      : "Adicione roldanas móveis para reduzir a força abaixo do limite do operador e clique em <strong>Testar Máquina</strong>.";

    syncTelemetryAndControls();
  }

  function testMachine() {
    if (state.solved || !state.mission) return;
    const m = state.mission;

    if (m.kind === "lever") {
      if (m.askType && !state.selectedLeverType) {
        playFail();
        elFeedback.className = "feedback-box err";
        elFeedback.innerHTML = "<strong>Selecione primeiro o tipo de alavanca</strong> (Interfixa, Inter-resistente ou Interpotente) antes de testar.";
        return;
      }

      const met = getLeverMetrics();
      const typeOk = !m.askType || state.selectedLeverType === m.leverType;
      const balanceOk = Math.abs(met.diff) < 0.01;

      if (typeOk && balanceOk) {
        state.solved = true;
        state.hits += 1;
        const gained = LEVEL_CONFIG[state.level].basePoints;
        state.score += gained;
        playSuccess();

        elFeedback.className = "feedback-box ok";
        elFeedback.innerHTML =
          "<strong>Máquina equilibrada! +" + gained + " pontos!</strong> " +
          "F_p · d_p = " + state.forceFp + " × " + met.dp + " = <strong>" + (state.forceFp * met.dp) + " N·m</strong> e " +
          "F_r · d_r = " + m.fr + " × " + met.dr + " = <strong>" + (m.fr * met.dr) + " N·m</strong> (VM = " + fmtNum(met.vm) + "×).";

        btnTest.hidden = true;
        btnNext.hidden = false;
        btnNext.textContent = state.round >= TOTAL_ROUNDS ? "Ver Resultado Final →" : "Próxima Missão →";
        syncTelemetryAndControls();
        btnNext.focus();
      } else {
        playFail();
        const tips = [];
        if (!typeOk) {
          tips.push("verifique qual elemento (A, R ou P) está no meio para classificar a alavanca");
        }
        if (!balanceOk) {
          tips.push("o torque potente (" + (state.forceFp * met.dp) + " N·m) ainda difere do torque resistente (" + (m.fr * met.dr) + " N·m)");
        }
        elFeedback.className = "feedback-box err";
        elFeedback.innerHTML =
          "<strong>Ainda não equilibrou!</strong> Dica: " + tips.join(" e ") + ". Ajuste e teste novamente.";
      }
      return;
    }

    // Modo Roldanas
    const pm = getPulleyMetrics();
    if (state.pulleyForce > m.limit) {
      playFail();
      elFeedback.className = "feedback-box err";
      elFeedback.innerHTML =
        "<strong>Acima do limite!</strong> O operador suporta no máximo <strong>" + m.limit + " N</strong>. Adicione mais roldanas móveis para diminuir a força necessária.";
      return;
    }

    if (state.pulleyForce < pm.reqForce) {
      playFail();
      elFeedback.className = "feedback-box err";
      elFeedback.innerHTML =
        "<strong>Força insuficiente!</strong> Com " + fmtNum(pm.vm) + "× de vantagem mecânica, você precisa de pelo menos <strong>" + fmtNum(pm.reqForce) + " N</strong> (ou adicione outra roldana móvel).";
      return;
    }

    // Sucesso ao erguer a caixa dentro do limite!
    state.solved = true;
    state.hits += 1;
    state.targetCrateLift = 1;
    const gained = LEVEL_CONFIG[state.level].basePoints;
    state.score += gained;
    playSuccess();

    elFeedback.className = "feedback-box ok";
    elFeedback.innerHTML =
      "<strong>Carga erguida com segurança! +" + gained + " pontos!</strong> " +
      "Com VM = <strong>" + fmtNum(pm.vm) + "×</strong>, a força necessária caiu de " + m.weight + " N para <strong>" + fmtNum(pm.reqForce) + " N</strong> (dentro do limite de " + m.limit + " N).";

    btnTest.hidden = true;
    btnNext.hidden = false;
    btnNext.textContent = state.round >= TOTAL_ROUNDS ? "Ver Resultado Final →" : "Próxima Missão →";
    syncTelemetryAndControls();
    btnNext.focus();
  }

  function advanceRound() {
    if (!state.solved) return;
    if (state.round >= TOTAL_ROUNDS) {
      finishMatch();
    } else {
      state.round += 1;
      loadRound();
    }
  }

  function finishMatch() {
    if (window.HubBridge && typeof window.HubBridge.registrarProgresso === "function") {
      window.HubBridge.registrarProgresso(SLUG, {
        pontuacao: state.score,
        acertos: state.hits
      });
    }
    updateBestScoreUI();
    playVictory();

    elSummaryIcon.textContent = "🏆";
    elSummaryTitle.textContent = "Oficina Concluída!";
    elSummarySubtitle.textContent =
      "Você completou " + state.hits + " de " + TOTAL_ROUNDS + " missões de máquinas simples no nível " + LEVEL_CONFIG[state.level].label + ".";
    elSumScore.textContent = String(state.score);
    elSumHits.textContent = state.hits + " / " + TOTAL_ROUNDS;
    elSumLevel.textContent = LEVEL_CONFIG[state.level].label;

    btnNextLevel.hidden = state.level === "dificil";
    elSummaryModal.hidden = false;
  }

  function startNewMatch() {
    state.round = 1;
    state.score = 0;
    state.hits = 0;
    elSummaryModal.hidden = true;
    loadRound();
  }

  function selectBenchMode(mode) {
    state.benchMode = mode;
    modeButtons.forEach(function (btn) {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    startNewMatch();
  }

  function selectLevel(newLevel) {
    state.level = newLevel;
    levelButtons.forEach(function (btn) {
      const active = btn.dataset.level === newLevel;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    // No nível Difícil, mantém o foco combinado; em Fácil/Médio usa Alavancas
    if (newLevel !== "dificil" && state.benchMode === "roldanas") {
      state.benchMode = "alavancas";
      modeButtons.forEach(function (btn) {
        const active = btn.dataset.mode === "alavancas";
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    }
    startNewMatch();
  }

  // ==========================================================================
  // Eventos (Pointer Events no Canvas + Sliders + Botões)
  // ==========================================================================
  function getLogicalPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - rect.left) * (LOGICAL_WIDTH / rect.width),
      y: (evt.clientY - rect.top) * (LOGICAL_HEIGHT / rect.height)
    };
  }

  canvas.addEventListener("pointerdown", function (evt) {
    if (state.solved || !state.mission || state.mission.kind !== "lever" || !state.mission.canMoveFulcrum) return;
    const pos = getLogicalPos(evt);
    state.draggingFulcrum = true;
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(evt.pointerId); } catch (e) {}
    }
    const nextM = xToMeter(pos.x);
    if (nextM !== state.fulcrumPos) {
      state.fulcrumPos = nextM;
      playClick();
      syncTelemetryAndControls();
    }
  });

  canvas.addEventListener("pointermove", function (evt) {
    if (!state.draggingFulcrum || state.solved) return;
    const pos = getLogicalPos(evt);
    const nextM = xToMeter(pos.x);
    if (nextM !== state.fulcrumPos) {
      state.fulcrumPos = nextM;
      playClick();
      syncTelemetryAndControls();
    }
  });

  function stopDrag() {
    state.draggingFulcrum = false;
  }
  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);

  // Controles de Alavanca
  elSliderFulcrum.addEventListener("input", function () {
    state.fulcrumPos = Number(elSliderFulcrum.value);
    syncTelemetryAndControls();
  });

  btnFulcrumDec.addEventListener("click", function () {
    state.fulcrumPos = clamp(state.fulcrumPos - 1, 1, 7);
    playClick();
    syncTelemetryAndControls();
  });

  btnFulcrumInc.addEventListener("click", function () {
    state.fulcrumPos = clamp(state.fulcrumPos + 1, 1, 7);
    playClick();
    syncTelemetryAndControls();
  });

  elSliderForce.addEventListener("input", function () {
    state.forceFp = Number(elSliderForce.value);
    syncTelemetryAndControls();
  });

  btnForceDec.addEventListener("click", function () {
    state.forceFp = clamp(state.forceFp - 10, 10, 240);
    playClick();
    syncTelemetryAndControls();
  });

  btnForceInc.addEventListener("click", function () {
    state.forceFp = clamp(state.forceFp + 10, 10, 240);
    playClick();
    syncTelemetryAndControls();
  });

  leverTypeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state.solved) return;
      state.selectedLeverType = btn.dataset.ltype;
      playClick();
      syncTelemetryAndControls();
    });
  });

  // Controles de Roldanas
  pulleyModeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state.solved) return;
      state.pulleyAssoc = btn.dataset.pmode;
      const minC = state.pulleyAssoc === "exponencial" ? 0 : 1;
      const maxC = state.pulleyAssoc === "exponencial" ? 3 : 4;
      state.movableCount = clamp(state.movableCount, minC, maxC);
      playClick();
      syncTelemetryAndControls();
    });
  });

  btnPulleyDec.addEventListener("click", function () {
    const minC = state.pulleyAssoc === "exponencial" ? 0 : 1;
    state.movableCount = clamp(state.movableCount - 1, minC, 4);
    playClick();
    syncTelemetryAndControls();
  });

  btnPulleyInc.addEventListener("click", function () {
    const maxC = state.pulleyAssoc === "exponencial" ? 3 : 4;
    state.movableCount = clamp(state.movableCount + 1, 0, maxC);
    playClick();
    syncTelemetryAndControls();
  });

  elSliderPulleyForce.addEventListener("input", function () {
    state.pulleyForce = Number(elSliderPulleyForce.value);
    syncTelemetryAndControls();
  });

  btnPForceDec.addEventListener("click", function () {
    state.pulleyForce = clamp(state.pulleyForce - 10, 10, 240);
    playClick();
    syncTelemetryAndControls();
  });

  btnPForceInc.addEventListener("click", function () {
    state.pulleyForce = clamp(state.pulleyForce + 10, 10, 240);
    playClick();
    syncTelemetryAndControls();
  });

  // Botões principais
  modeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectBenchMode(btn.dataset.mode);
    });
  });

  levelButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectLevel(btn.dataset.level);
    });
  });

  btnTest.addEventListener("click", testMachine);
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

  btnFormulas.addEventListener("click", function () {
    const opening = elFormulasPanel.hidden;
    elFormulasPanel.hidden = !opening;
    btnFormulas.setAttribute("aria-expanded", String(opening));
  });

  window.addEventListener("resize", setupCanvas);

  // Inicialização
  setupCanvas();
  updateBestScoreUI();
  startNewMatch();
  animateLoop();
})();
