// ============================================================================
// Pista dos Gráficos (MRU e MRUV) — 9º Ano EF (BNCC: EF09CI01)
// 100% offline • Canvas HiDPI • Pointer Events • HubBridge • Web Audio API
// ============================================================================
(function () {
  "use strict";

  const SLUG = "pista-graficos-mru-mruv";
  const LOGICAL_WIDTH = 960;
  const LOGICAL_HEIGHT = 490;
  const T_MAX = 5;

  // Regiões lógicas do Canvas
  const TRACK_BOX = { x: 42, y: 20, w: 876, h: 112 };
  const S_CHART = { x: 64, y: 176, w: 392, h: 274, sMin: -10, sMax: 70 };
  const V_CHART = { x: 526, y: 176, w: 392, h: 274, vMin: -10, vMax: 20 };

  function fmt(n, decimals) {
    const d = typeof decimals === "number" ? decimals : 1;
    const rounded = Math.round(n * Math.pow(10, d)) / Math.pow(10, d);
    return String(Number.isInteger(rounded) ? rounded : rounded.toFixed(d)).replace(".", ",");
  }

  function parseUserNumber(raw) {
    if (typeof raw !== "string") return NaN;
    const cleaned = raw.trim().replace(/\s+/g, "").replace(",", ".");
    if (!cleaned || !/^-?\d+(\.\d+)?$/.test(cleaned)) return NaN;
    return Number(cleaned);
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // Equações cinemáticas
  function posAt(s0, v0, a, t) {
    return s0 + v0 * t + 0.5 * a * t * t;
  }

  function velAt(v0, a, t) {
    return v0 + a * t;
  }

  function displacementAt(v0, a, t) {
    return v0 * t + 0.5 * a * t * t;
  }

  function formatSEquation(s0, v0, a) {
    const parts = [String(s0)];
    if (v0 !== 0) {
      const sign = v0 > 0 ? " + " : " − ";
      const mag = Math.abs(v0) === 1 ? "" : String(Math.abs(v0));
      parts.push(`${sign}${mag}t`);
    }
    if (a !== 0) {
      const halfA = a / 2;
      const sign = halfA > 0 ? " + " : " − ";
      const absH = Math.abs(halfA);
      const coef = absH === 1 ? "" : fmt(absH, 1);
      parts.push(`${sign}${coef}t²`);
    }
    return `S(t) = ${parts.join("")}`;
  }

  function formatVEquation(v0, a) {
    if (a === 0) return `v(t) = ${v0} (constante)`;
    const sign = a > 0 ? " + " : " − ";
    const coef = Math.abs(a) === 1 ? "" : String(Math.abs(a));
    return `v(t) = ${v0}${sign}${coef}t`;
  }

  // ==========================================================================
  // Banco de Desafios — MODO 2: Desafio da Curva-Alvo (3 níveis, 6 por nível)
  // ==========================================================================
  const CHALLENGES = {
    facil: [
      {
        s0: 0, v0: 6, a: 0, lockA: true, lockS0: false, askArea: false, focusChart: "S",
        prompt: "Reproduza a reta-alvo de MRU no gráfico S × t ajustando S₀ e v₀ (com a = 0).",
        context: "Observe em qual posição a reta cruza t = 0 e quanto S aumenta a cada 1 segundo.",
        hint: "Em t = 0 s, S₀ = 0 m. Em t = 5 s, S = 30 m → v₀ = ΔS / Δt = 30 / 5 = 6 m/s.",
        steps: [
          "Lemos a posição inicial no eixo vertical (t = 0): <code>S₀ = 0 m</code>.",
          "Como é uma reta (MRU), <code>a = 0 m/s²</code> e a velocidade é constante: <code>v₀ = (30 − 0) / 5 = 6 m/s</code>.",
          "Equação horária: <code>S(t) = 0 + 6t</code>."
        ]
      },
      {
        s0: 10, v0: 4, a: 0, lockA: true, lockS0: false, askArea: false, focusChart: "S",
        prompt: "Ajuste S₀ e v₀ para que o carrinho reproduza a reta-alvo de MRU.",
        context: "Atenção: o carrinho não parte da origem S = 0!",
        hint: "Leia S₀ no instante t = 0 (10 m) e veja o avanço em 5 s (vai de 10 m até 30 m).",
        steps: [
          "Em t = 0 s, a reta parte de <code>S₀ = 10 m</code>.",
          "De t = 0 até t = 5 s, a posição vai de 10 m a 30 m (ΔS = 20 m): <code>v₀ = 20 / 5 = 4 m/s</code>.",
          "Equação: <code>S(t) = 10 + 4t</code>."
        ]
      },
      {
        s0: 20, v0: 8, a: 0, lockA: true, lockS0: false, askArea: false, focusChart: "S",
        prompt: "Acerte a reta-alvo mais inclinada em S × t ajustando S₀ e v₀.",
        context: "Quanto maior a inclinação da reta em S × t, maior é a velocidade!",
        hint: "O gráfico começa em S₀ = 20 m e chega a 60 m em t = 5 s (ΔS = 40 m).",
        steps: [
          "Posição inicial: <code>S₀ = 20 m</code>.",
          "Velocidade constante: <code>v₀ = (60 − 20) / 5 = 8 m/s</code>.",
          "Equação: <code>S(t) = 20 + 8t</code>."
        ]
      },
      {
        s0: 40, v0: -6, a: 0, lockA: true, lockS0: false, askArea: false, focusChart: "S",
        prompt: "Agora a reta em S × t é decrescente (MRU retrógrado)! Ajuste S₀ e v₀.",
        context: "Quando a posição diminui com o tempo, a velocidade v₀ é negativa.",
        hint: "Começa em S₀ = 40 m e cai até 10 m em 5 s → ΔS = −30 m → v₀ = −6 m/s.",
        steps: [
          "Em t = 0 s, <code>S₀ = 40 m</code>.",
          "Em 5 s, desloca-se de 40 m para 10 m: <code>v₀ = (10 − 40) / 5 = −6 m/s</code>.",
          "Equação: <code>S(t) = 40 − 6t</code>."
        ]
      },
      {
        s0: 16, v0: 6, a: 0, lockA: true, lockS0: false, askArea: false, focusChart: "S",
        prompt: "Encontre S₀ e v₀ que reproduzem exatamente a reta-alvo em S × t.",
        context: "Use o gráfico v × t como confirmação: no MRU, v(t) é uma reta horizontal!",
        hint: "S₀ = 16 m e em 5 s o carrinho chega a 46 m (ΔS = 30 m → v₀ = 6 m/s).",
        steps: [
          "Posição inicial em t = 0: <code>S₀ = 16 m</code>.",
          "<code>v₀ = (46 − 16) / 5 = 6 m/s</code> com <code>a = 0 m/s²</code>."
        ]
      },
      {
        s0: 30, v0: -4, a: 0, lockA: true, lockS0: false, askArea: false, focusChart: "S",
        prompt: "Ajuste S₀ e v₀ para acompanhar a reta decrescente em S × t.",
        context: "Observe a seta verde da velocidade apontando para a esquerda na pista!",
        hint: "Parte de S₀ = 30 m e termina em 10 m no instante t = 5 s.",
        steps: [
          "Posição inicial: <code>S₀ = 30 m</code>.",
          "Velocidade constante: <code>v₀ = (10 − 30) / 5 = −4 m/s</code>."
        ]
      }
    ],
    medio: [
      {
        s0: 0, v0: 0, a: 2, lockA: false, lockS0: true, askArea: false, focusChart: "V",
        prompt: "MRUV Acelerado: interprete o gráfico v × t alvo e ajuste v₀ e a (S₀ = 0 m).",
        context: "O carrinho parte do repouso e ganha velocidade de forma constante — veja a parábola surgir em S × t!",
        hint: "Em t = 0, v₀ = 0 m/s; em t = 5 s, v = 10 m/s → a = Δv / Δt = 10 / 5 = +2 m/s².",
        steps: [
          "No gráfico v × t, a reta começa em <code>v₀ = 0 m/s</code>.",
          "Em 5 s a velocidade sobe para 10 m/s: <code>a = (10 − 0) / 5 = +2 m/s²</code>.",
          "Funções: <code>v(t) = 2t</code> e <code>S(t) = t²</code> (parábola voltada para cima)."
        ]
      },
      {
        s0: 0, v0: 4, a: 2, lockA: false, lockS0: true, askArea: false, focusChart: "V",
        prompt: "MRUV Acelerado com velocidade inicial: ajuste v₀ e a para reproduzir a reta em v × t.",
        context: "Veja onde a reta-alvo cruza o eixo vertical v e qual é a taxa de aumento por segundo.",
        hint: "v₀ = 4 m/s em t = 0 e v = 14 m/s em t = 5 s → a = (14 − 4) / 5 = +2 m/s².",
        steps: [
          "Velocidade inicial em t = 0: <code>v₀ = 4 m/s</code>.",
          "Aceleração: <code>a = (14 − 4) / 5 = +2 m/s²</code>.",
          "Equações: <code>v(t) = 4 + 2t</code> e <code>S(t) = 4t + t²</code>."
        ]
      },
      {
        s0: 0, v0: 10, a: -2, lockA: false, lockS0: true, askArea: false, focusChart: "V",
        prompt: "MRUV Retardado (Frenagem): ajuste v₀ e a para o carrinho frear até parar em t = 5 s!",
        context: "Como a velocidade diminui de 10 m/s até 0 m/s, a aceleração é negativa (a < 0).",
        hint: "v₀ = 10 m/s e v(5) = 0 m/s → a = (0 − 10) / 5 = −2 m/s².",
        steps: [
          "Em t = 0 s, <code>v₀ = 10 m/s</code>.",
          "Em t = 5 s, o carrinho para (v = 0): <code>a = (0 − 10) / 5 = −2 m/s²</code>.",
          "Equações: <code>v(t) = 10 − 2t</code> e <code>S(t) = 10t − t²</code>."
        ]
      },
      {
        s0: 0, v0: 14, a: -2, lockA: false, lockS0: true, askArea: false, focusChart: "V",
        prompt: "Frenagem parcial: reproduza a reta decrescente em v × t ajustando v₀ e a.",
        context: "O carrinho desacelera, mas ainda mantém velocidade positiva em t = 5 s.",
        hint: "Começa em v₀ = 14 m/s e termina em v = 4 m/s após 5 s → a = −2 m/s².",
        steps: [
          "Velocidade inicial: <code>v₀ = 14 m/s</code>.",
          "<code>a = (4 − 14) / 5 = −2 m/s²</code> → <code>v(t) = 14 − 2t</code>."
        ]
      },
      {
        s0: 0, v0: 2, a: 3, lockA: false, lockS0: true, askArea: false, focusChart: "V",
        prompt: "Aceleração forte: encontre v₀ e a que reproduzem a reta-alvo em v × t.",
        context: "A inclinação em v × t fornece diretamente a aceleração a = Δv / Δt.",
        hint: "v₀ = 2 m/s e em t = 5 s a velocidade atinge 17 m/s → a = (17 − 2) / 5 = +3 m/s².",
        steps: [
          "<code>v₀ = 2 m/s</code> e <code>v(5) = 17 m/s</code>.",
          "<code>a = (17 − 2) / 5 = +3 m/s²</code> → <code>v(t) = 2 + 3t</code>."
        ]
      },
      {
        s0: 0, v0: 12, a: -3, lockA: false, lockS0: true, askArea: false, focusChart: "V",
        prompt: "Frenagem com inversão de sentido! Ajuste v₀ e a observando quando v cruza zero.",
        context: "Note que em t = 4 s a velocidade zera e depois fica negativa (o carrinho volta!).",
        hint: "v₀ = 12 m/s e zera em t = 4 s → a = (0 − 12) / 4 = −3 m/s².",
        steps: [
          "Em t = 0 s, <code>v₀ = 12 m/s</code>; em t = 4 s, <code>v = 0 m/s</code>.",
          "<code>a = (0 − 12) / 4 = −3 m/s²</code> → <code>v(t) = 12 − 3t</code>."
        ]
      }
    ],
    dificil: [
      {
        s0: 10, v0: 0, a: 2, lockA: false, lockS0: false, askArea: true, focusChart: "BOTH",
        expectedArea: 25,
        prompt: "Combine S₀, v₀ e a para acertar a parábola-alvo em S × t e calcule o deslocamento ΔS pela área de v × t!",
        context: "A área sob o gráfico v × t entre t = 0 e t = 5 s forma um triângulo cuja área vale exatamente ΔS.",
        hint: "S₀ = 10 m, v₀ = 0 m/s e a = +2 m/s². O triângulo em v × t tem base 5 s e altura 10 m/s → ΔS = (5 × 10) / 2 = 25 m.",
        steps: [
          "Pelo eixo S em t = 0: <code>S₀ = 10 m</code>. Em v × t: <code>v₀ = 0 m/s</code> e <code>a = 10 / 5 = 2 m/s²</code>.",
          "Área do triângulo sob v × t: <code>ΔS = (base × altura) / 2 = (5 × 10) / 2 = 25 m</code>.",
          "Conferência em S × t: <code>S(5) = 10 + 25 = 35 m</code>."
        ]
      },
      {
        s0: 6, v0: 4, a: 2, lockA: false, lockS0: false, askArea: true, focusChart: "BOTH",
        expectedArea: 45,
        prompt: "Acerte a parábola-alvo (S₀, v₀, a) e calcule o deslocamento ΔS pela área do trapézio em v × t.",
        context: "Área do trapézio: ΔS = ((v₀ + v) × Δt) / 2.",
        hint: "S₀ = 6 m, v₀ = 4 m/s, a = +2 m/s² (v vai de 4 a 14 m/s). Área = ((4 + 14) × 5) / 2 = 45 m.",
        steps: [
          "Parâmetros: <code>S₀ = 6 m</code>, <code>v₀ = 4 m/s</code> e <code>a = (14 − 4) / 5 = 2 m/s²</code>.",
          "Área do trapézio em v × t: <code>ΔS = ((4 + 14) × 5) / 2 = 45 m</code>.",
          "Posição final: <code>S(5) = 6 + 45 = 51 m</code>."
        ]
      },
      {
        s0: 12, v0: 10, a: -2, lockA: false, lockS0: false, askArea: true, focusChart: "BOTH",
        expectedArea: 25,
        prompt: "Parábola de frenagem: ajuste S₀, v₀ e a e calcule o deslocamento ΔS até a parada em t = 5 s.",
        context: "A concavidade em S × t é voltada para baixo (a < 0), e v × t forma um triângulo de altura 10 m/s.",
        hint: "S₀ = 12 m, v₀ = 10 m/s, a = −2 m/s². Área do triângulo = (5 × 10) / 2 = 25 m.",
        steps: [
          "<code>S₀ = 12 m</code>, <code>v₀ = 10 m/s</code> e <code>a = (0 − 10) / 5 = −2 m/s²</code>.",
          "Área sob v × t (triângulo): <code>ΔS = (5 × 10) / 2 = 25 m</code>.",
          "Conferência: <code>S(5) = 12 + 25 = 37 m</code>."
        ]
      },
      {
        s0: 4, v0: 0, a: 4, lockA: false, lockS0: false, askArea: true, focusChart: "BOTH",
        expectedArea: 50,
        prompt: "Aceleração intensa: reproduza a parábola-alvo (S₀, v₀, a) e calcule ΔS pela área de v × t.",
        context: "Veja como a velocidade cresce de 0 até 20 m/s em 5 segundos.",
        hint: "S₀ = 4 m, v₀ = 0 m/s, a = +4 m/s². Triângulo: ΔS = (5 × 20) / 2 = 50 m.",
        steps: [
          "<code>S₀ = 4 m</code>, <code>v₀ = 0 m/s</code> e <code>a = 20 / 5 = 4 m/s²</code>.",
          "Área do triângulo: <code>ΔS = (5 × 20) / 2 = 50 m</code> → <code>S(5) = 54 m</code>."
        ]
      },
      {
        s0: 10, v0: 12, a: -2, lockA: false, lockS0: false, askArea: true, focusChart: "BOTH",
        expectedArea: 35,
        prompt: "Combine S₀, v₀ e a para reproduzir a curva de desaceleração e calcule ΔS pelo trapézio em v × t.",
        context: "A velocidade cai de 12 m/s para 2 m/s em 5 segundos.",
        hint: "S₀ = 10 m, v₀ = 12 m/s, a = −2 m/s². Trapézio: ΔS = ((12 + 2) × 5) / 2 = 35 m.",
        steps: [
          "<code>S₀ = 10 m</code>, <code>v₀ = 12 m/s</code> e <code>a = (2 − 12) / 5 = −2 m/s²</code>.",
          "Área do trapézio: <code>ΔS = ((12 + 2) × 5) / 2 = 35 m</code> → <code>S(5) = 45 m</code>."
        ]
      },
      {
        s0: 20, v0: 2, a: 2, lockA: false, lockS0: false, askArea: true, focusChart: "BOTH",
        expectedArea: 35,
        prompt: "Ajuste S₀, v₀ e a para coincidir com a parábola-alvo e calcule ΔS pela área do gráfico v × t.",
        context: "Use S(0) para ler S₀ e o trapézio em v × t para calcular ΔS.",
        hint: "S₀ = 20 m, v₀ = 2 m/s, a = +2 m/s² (v vai de 2 a 12 m/s). ΔS = ((2 + 12) × 5) / 2 = 35 m.",
        steps: [
          "<code>S₀ = 20 m</code>, <code>v₀ = 2 m/s</code> e <code>a = (12 − 2) / 5 = 2 m/s²</code>.",
          "Área do trapézio: <code>ΔS = ((2 + 12) × 5) / 2 = 35 m</code> → <code>S(5) = 55 m</code>."
        ]
      }
    ]
  };

  // ==========================================================================
  // Áudio 100% offline (Web Audio API)
  // ==========================================================================
  const Sound = {
    ctx: null,
    muted: false,
    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },
    tone(freq, dur, type, gainVal, delay) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal || 0.1, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    click() { this.tone(520, 0.05, "triangle", 0.06, 0); },
    correct() {
      this.tone(523.25, 0.12, "triangle", 0.12, 0);
      this.tone(659.25, 0.14, "triangle", 0.12, 0.09);
      this.tone(783.99, 0.22, "triangle", 0.13, 0.18);
    },
    wrong() {
      this.tone(240, 0.14, "sawtooth", 0.08, 0);
      this.tone(190, 0.2, "sawtooth", 0.08, 0.11);
    },
    victory() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        this.tone(f, 0.22, "triangle", 0.12, idx * 0.1);
      });
    }
  };

  // ==========================================================================
  // Estado global
  // ==========================================================================
  const state = {
    mode: "lab", // "lab" | "desafio"
    level: "facil",
    s0: 0,
    v0: 4,
    a: 0,
    t: 0,
    playing: false,
    lastTs: null,
    rafId: null,
    scrubbing: false,
    // Desafio
    challenges: [],
    index: 0,
    score: 0,
    hits: 0,
    streak: 0,
    bestStreak: 0,
    answered: false,
    usedHint: false
  };

  // Elementos DOM
  const els = {
    canvas: document.getElementById("sim-canvas"),
    modeTabs: Array.from(document.querySelectorAll(".mode-tab")),
    levelSelector: document.getElementById("level-selector"),
    levelBtns: Array.from(document.querySelectorAll(".level-btn")),
    hudBar: document.getElementById("hud-bar"),
    hudRound: document.getElementById("hud-round"),
    hudStreak: document.getElementById("hud-streak"),
    hudScore: document.getElementById("hud-score"),
    hudHits: document.getElementById("hud-hits"),
    missionTag: document.getElementById("mission-tag"),
    motionBadge: document.getElementById("motion-badge"),
    missionPrompt: document.getElementById("mission-prompt"),
    missionContext: document.getElementById("mission-context"),
    btnPlay: document.getElementById("btn-play"),
    btnPause: document.getElementById("btn-pause"),
    btnResetSim: document.getElementById("btn-reset-sim"),
    valT: document.getElementById("val-t"),
    valS: document.getElementById("val-s"),
    valV: document.getElementById("val-v"),
    valDs: document.getElementById("val-ds"),
    eqS: document.getElementById("eq-s"),
    eqV: document.getElementById("eq-v"),
    labPresets: document.getElementById("lab-presets"),
    presetBtns: Array.from(document.querySelectorAll(".preset-btn")),
    ctrlS0Card: document.getElementById("ctrl-s0-card"),
    ctrlV0Card: document.getElementById("ctrl-v0-card"),
    ctrlACard: document.getElementById("ctrl-a-card"),
    sliderS0: document.getElementById("slider-s0"),
    sliderV0: document.getElementById("slider-v0"),
    sliderA: document.getElementById("slider-a"),
    dispS0: document.getElementById("disp-s0"),
    dispV0: document.getElementById("disp-v0"),
    dispA: document.getElementById("disp-a"),
    stepBtns: Array.from(document.querySelectorAll(".step-btn")),
    challengePanel: document.getElementById("challenge-action-panel"),
    areaWrap: document.getElementById("area-question-wrap"),
    areaInput: document.getElementById("area-input"),
    btnVerify: document.getElementById("btn-verify-curve"),
    feedbackBox: document.getElementById("feedback-box"),
    btnNext: document.getElementById("btn-next"),
    solutionCard: document.getElementById("solution-card"),
    solutionSteps: document.getElementById("solution-steps"),
    bestScore: document.getElementById("best-score-display"),
    btnMute: document.getElementById("btn-mute"),
    btnHint: document.getElementById("btn-hint"),
    btnRestartSeries: document.getElementById("btn-restart-series"),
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

  const ctx = els.canvas.getContext("2d");

  function getPalette() {
    const isLight = document.documentElement.getAttribute("data-hub-theme") === "light";
    if (isLight) {
      return {
        bg: "#f8fafc",
        cardBg: "#ffffff",
        border: "#cbd5e1",
        grid: "rgba(100, 116, 139, 0.2)",
        axis: "#475569",
        text: "#0f172a",
        muted: "#64748b",
        road: "#e2e8f0",
        roadLine: "#64748b",
        sCurve: "#7c3aed",
        vCurve: "#0284c7",
        areaPos: "rgba(2, 132, 199, 0.2)",
        areaNeg: "rgba(220, 38, 38, 0.18)",
        target: "#d97706",
        velVec: "#16a34a",
        accVec: "#dc2626"
      };
    }
    return {
      bg: "#081224",
      cardBg: "#0f172a",
      border: "#334155",
      grid: "rgba(148, 163, 184, 0.16)",
      axis: "#94a3b8",
      text: "#f8fafc",
      muted: "#94a3b8",
      road: "#1e293b",
      roadLine: "#64748b",
      sCurve: "#c084fc",
      vCurve: "#22d3ee",
      areaPos: "rgba(34, 211, 238, 0.22)",
      areaNeg: "rgba(239, 68, 68, 0.22)",
      target: "#fbbf24",
      velVec: "#4ade80",
      accVec: "#fb7185"
    };
  }

  function setupHiDPICanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    els.canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    els.canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // Conversões de coordenadas dos gráficos
  function mapT(box, t) {
    return box.x + (t / T_MAX) * box.w;
  }

  function mapS(s) {
    const clamped = Math.max(S_CHART.sMin, Math.min(S_CHART.sMax, s));
    return S_CHART.y + S_CHART.h - ((clamped - S_CHART.sMin) / (S_CHART.sMax - S_CHART.sMin)) * S_CHART.h;
  }

  function mapV(v) {
    const clamped = Math.max(V_CHART.vMin, Math.min(V_CHART.vMax, v));
    return V_CHART.y + V_CHART.h - ((clamped - V_CHART.vMin) / (V_CHART.vMax - V_CHART.vMin)) * V_CHART.h;
  }

  // ==========================================================================
  // Desenho da Pista Horizontal + Carrinho + Vetor Velocidade
  // ==========================================================================
  function drawTrack(pal) {
    const b = TRACK_BOX;
    drawRoundedRect(b.x, b.y, b.w, b.h, 12);
    ctx.fillStyle = pal.cardBg;
    ctx.fill();
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Título discreto
    ctx.fillStyle = pal.muted;
    ctx.font = "800 12px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("PISTA HORIZONTAL (POSIÇÃO S EM METROS)", b.x + 14, b.y + 18);

    const railX1 = b.x + 36;
    const railX2 = b.x + b.w - 36;
    const railY = b.y + 82;
    const sMinTrack = -10;
    const sMaxTrack = 70;
    const sToTrackX = (s) => railX1 + ((Math.max(sMinTrack, Math.min(sMaxTrack, s)) - sMinTrack) / (sMaxTrack - sMinTrack)) * (railX2 - railX1);

    // Pista / asfalto
    ctx.fillStyle = pal.road;
    ctx.fillRect(railX1 - 8, railY - 4, railX2 - railX1 + 16, 10);
    ctx.strokeStyle = pal.roadLine;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(railX1, railY);
    ctx.lineTo(railX2, railY);
    ctx.stroke();

    // Marcações a cada 10 m
    ctx.font = "700 11px ui-monospace, monospace";
    ctx.textAlign = "center";
    for (let s = sMinTrack; s <= sMaxTrack; s += 10) {
      const px = sToTrackX(s);
      ctx.strokeStyle = s === 0 ? pal.vCurve : pal.roadLine;
      ctx.lineWidth = s === 0 ? 2.4 : 1.5;
      ctx.beginPath();
      ctx.moveTo(px, railY - 6);
      ctx.lineTo(px, railY + 7);
      ctx.stroke();
      ctx.fillStyle = s === 0 ? pal.vCurve : pal.muted;
      ctx.fillText(`${s}m`, px, railY + 21);
    }

    // Marcas de posição a cada 1 segundo já percorrido (rastro estroboscópico!)
    for (let sec = 0; sec <= Math.floor(state.t); sec++) {
      const sp = posAt(state.s0, state.v0, state.a, sec);
      if (sp >= sMinTrack && sp <= sMaxTrack) {
        const px = sToTrackX(sp);
        ctx.fillStyle = pal.sCurve;
        ctx.beginPath();
        ctx.arc(px, railY, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Carrinho na posição atual S(t)
    const curS = posAt(state.s0, state.v0, state.a, state.t);
    const curV = velAt(state.v0, state.a, state.t);
    const carX = sToTrackX(curS);
    const carY = railY - 26;

    ctx.save();
    ctx.translate(carX, carY);
    // Corpo do carrinho
    drawRoundedRect(-24, 0, 48, 17, 6);
    ctx.fillStyle = "#0284c7";
    ctx.fill();
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Cabine
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-7, -9);
    ctx.lineTo(9, -9);
    ctx.lineTo(16, 0);
    ctx.closePath();
    ctx.fillStyle = "#38bdf8";
    ctx.fill();
    // Rodas
    [-13, 13].forEach((wx) => {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(wx, 18, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.restore();

    // Vetor Velocidade (verde)
    if (Math.abs(curV) > 0.15) {
      const vecLen = Math.max(24, Math.min(115, Math.abs(curV) * 6.5));
      const dir = curV > 0 ? 1 : -1;
      const vx1 = carX + dir * 28;
      const vx2 = vx1 + dir * vecLen;
      const vy = carY + 8;

      ctx.save();
      ctx.strokeStyle = pal.velVec;
      ctx.fillStyle = pal.velVec;
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(vx1, vy);
      ctx.lineTo(vx2, vy);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(vx2 + dir * 8, vy);
      ctx.lineTo(vx2 - dir * 3, vy - 6);
      ctx.lineTo(vx2 - dir * 3, vy + 6);
      ctx.closePath();
      ctx.fill();

      ctx.font = "900 12px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`v = ${fmt(curV, 1)} m/s`, (vx1 + vx2) / 2, vy - 11);
      ctx.restore();
    } else {
      ctx.fillStyle = pal.muted;
      ctx.font = "800 11px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("v = 0 (repouso)", carX, carY - 14);
    }

    // Indicador de aceleração (se a != 0)
    if (state.a !== 0) {
      const aDir = state.a > 0 ? 1 : -1;
      const ax1 = carX - aDir * 16;
      const ax2 = carX + aDir * 24;
      const ay = carY - 19;
      ctx.save();
      ctx.strokeStyle = pal.accVec;
      ctx.fillStyle = pal.accVec;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ax1, ay);
      ctx.lineTo(ax2, ay);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax2 + aDir * 6, ay);
      ctx.lineTo(ax2 - aDir * 2, ay - 4);
      ctx.lineTo(ax2 - aDir * 2, ay + 4);
      ctx.closePath();
      ctx.fill();
      ctx.font = "800 10.5px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`a = ${state.a > 0 ? "+" : ""}${state.a} m/s²`, carX, ay - 7);
      ctx.restore();
    }
  }

  // ==========================================================================
  // Desenho dos Gráficos S x t e v x t
  // ==========================================================================
  function drawChartFrame(box, title, yLabel, yMin, yMax, yStep, pal) {
    drawRoundedRect(box.x - 42, box.y - 30, box.w + 56, box.h + 62, 12);
    ctx.fillStyle = pal.cardBg;
    ctx.fill();
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = pal.text;
    ctx.font = "900 13px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(title, box.x - 28, box.y - 10);

    // Grade vertical (t = 0..5)
    ctx.font = "700 11px ui-monospace, monospace";
    for (let t = 0; t <= T_MAX; t++) {
      const px = mapT(box, t);
      ctx.strokeStyle = t === 0 ? pal.axis : pal.grid;
      ctx.lineWidth = t === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(px, box.y);
      ctx.lineTo(px, box.y + box.h);
      ctx.stroke();

      ctx.fillStyle = pal.muted;
      ctx.textAlign = "center";
      ctx.fillText(`${t}s`, px, box.y + box.h + 16);
    }

    // Grade horizontal
    for (let yv = yMin; yv <= yMax; yv += yStep) {
      const py = box.y + box.h - ((yv - yMin) / (yMax - yMin)) * box.h;
      ctx.strokeStyle = yv === 0 ? pal.axis : pal.grid;
      ctx.lineWidth = yv === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(box.x, py);
      ctx.lineTo(box.x + box.w, py);
      ctx.stroke();

      ctx.fillStyle = pal.muted;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(String(yv), box.x - 7, py);
    }
    ctx.textBaseline = "alphabetic";

    // Rótulos dos eixos
    ctx.fillStyle = pal.muted;
    ctx.font = "800 11px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText(yLabel, box.x + 6, box.y + 13);
    ctx.textAlign = "right";
    ctx.fillText("t (s)", box.x + box.w - 4, box.y + box.h - 6);
  }

  function drawSCurve(s0, v0, a, tLimit, color, dashed, lineWidth) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    if (dashed) ctx.setLineDash([8, 6]);
    ctx.beginPath();
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const ti = (tLimit * i) / steps;
      const si = posAt(s0, v0, a, ti);
      const px = mapT(S_CHART, ti);
      const py = mapS(si);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawVCurve(v0, a, tLimit, color, dashed, lineWidth) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    if (dashed) ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(mapT(V_CHART, 0), mapV(velAt(v0, a, 0)));
    ctx.lineTo(mapT(V_CHART, tLimit), mapV(velAt(v0, a, tLimit)));
    ctx.stroke();
    ctx.restore();
  }

  function drawVArea(v0, a, tLimit, pal) {
    if (tLimit <= 0.01) return;
    const yZero = mapV(0);
    const steps = 40;
    ctx.save();
    for (let i = 0; i < steps; i++) {
      const t1 = (tLimit * i) / steps;
      const t2 = (tLimit * (i + 1)) / steps;
      const v1 = velAt(v0, a, t1);
      const v2 = velAt(v0, a, t2);
      const avgV = (v1 + v2) / 2;
      ctx.fillStyle = avgV >= 0 ? pal.areaPos : pal.areaNeg;
      ctx.beginPath();
      ctx.moveTo(mapT(V_CHART, t1), yZero);
      ctx.lineTo(mapT(V_CHART, t1), mapV(v1));
      ctx.lineTo(mapT(V_CHART, t2), mapV(v2));
      ctx.lineTo(mapT(V_CHART, t2), yZero);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLivePoint(box, x, y, color, label, pal) {
    ctx.save();
    ctx.strokeStyle = pal.muted;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x, box.y + box.h);
    ctx.lineTo(x, y);
    ctx.lineTo(box.x, y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = "900 11.5px ui-monospace, monospace";
    ctx.fillStyle = pal.text;
    ctx.textAlign = x > box.x + box.w - 80 ? "right" : "left";
    ctx.fillText(label, x + (x > box.x + box.w - 80 ? -10 : 10), Math.max(box.y + 18, y - 10));
    ctx.restore();
  }

  function renderCanvas() {
    setupHiDPICanvas();
    const pal = getPalette();

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    drawTrack(pal);
    drawChartFrame(S_CHART, "GRÁFICO S × t (POSIÇÃO × TEMPO)", "S (m)", S_CHART.sMin, S_CHART.sMax, 10, pal);
    drawChartFrame(V_CHART, "GRÁFICO v × t (ÁREA = ΔS)", "v (m/s)", V_CHART.vMin, V_CHART.vMax, 5, pal);

    // No Modo Desafio, desenha a Curva-Alvo tracejada em âmbar!
    if (state.mode === "desafio") {
      const ch = state.challenges[state.index];
      if (ch) {
        drawSCurve(ch.s0, ch.v0, ch.a, T_MAX, pal.target, true, 3.5);
        drawVCurve(ch.v0, ch.a, T_MAX, pal.target, true, 3.5);

        // Pontos-chave da curva alvo (t=0 e t=5)
        ctx.fillStyle = pal.target;
        [0, T_MAX].forEach((tk) => {
          ctx.beginPath();
          ctx.arc(mapT(S_CHART, tk), mapS(posAt(ch.s0, ch.v0, ch.a, tk)), 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(mapT(V_CHART, tk), mapV(velAt(ch.v0, ch.a, tk)), 4.5, 0, Math.PI * 2);
          ctx.fill();
        });

        // Legenda Curva-Alvo
        ctx.font = "800 11px system-ui, sans-serif";
        ctx.fillStyle = pal.target;
        ctx.textAlign = "right";
        ctx.fillText("━━ Curva-Alvo (tracejada)", S_CHART.x + S_CHART.w - 4, S_CHART.y - 10);
        ctx.fillText("━━ Curva-Alvo (tracejada)", V_CHART.x + V_CHART.w - 4, V_CHART.y - 10);
      }
    }

    // Pré-visualização suave da curva completa do aluno + traço sólido até state.t
    drawSCurve(state.s0, state.v0, state.a, T_MAX, "rgba(192, 132, 252, 0.25)", false, 2);
    drawVCurve(state.v0, state.a, T_MAX, "rgba(34, 211, 238, 0.25)", false, 2);

    // Área sombreada sob v x t até o instante atual (ou até T_MAX no fim)
    const tDraw = state.t > 0.01 ? state.t : (state.mode === "desafio" ? T_MAX : 0);
    drawVArea(state.v0, state.a, tDraw, pal);

    // Curvas sólidas do aluno
    drawSCurve(state.s0, state.v0, state.a, state.t > 0.01 ? state.t : T_MAX, pal.sCurve, false, 3.4);
    drawVCurve(state.v0, state.a, state.t > 0.01 ? state.t : T_MAX, pal.vCurve, false, 3.4);

    // Pontos ao vivo sincronizados com o carrinho
    const curS = posAt(state.s0, state.v0, state.a, state.t);
    const curV = velAt(state.v0, state.a, state.t);
    drawLivePoint(S_CHART, mapT(S_CHART, state.t), mapS(curS), pal.sCurve, `(${fmt(state.t, 1)}s; ${fmt(curS, 1)}m)`, pal);
    drawLivePoint(V_CHART, mapT(V_CHART, state.t), mapV(curV), pal.vCurve, `(${fmt(state.t, 1)}s; ${fmt(curV, 1)}m/s)`, pal);
  }

  // ==========================================================================
  // Leitura em Tempo Real e Sincronização de Controles
  // ==========================================================================
  function updateReadouts() {
    const curS = posAt(state.s0, state.v0, state.a, state.t);
    const curV = velAt(state.v0, state.a, state.t);
    const curDS = displacementAt(state.v0, state.a, state.t);

    els.valT.textContent = `${fmt(state.t, 1)} s`;
    els.valS.textContent = `${fmt(curS, 1)} m`;
    els.valV.textContent = `${fmt(curV, 1)} m/s`;
    els.valDs.textContent = `${fmt(curDS, 1)} m`;

    els.dispS0.textContent = `${state.s0} m`;
    els.dispV0.textContent = `${state.v0} m/s`;
    els.dispA.textContent = `${state.a > 0 ? "+" : ""}${state.a} m/s²`;

    els.sliderS0.value = String(state.s0);
    els.sliderV0.value = String(state.v0);
    els.sliderA.value = String(state.a);

    els.eqS.textContent = formatSEquation(state.s0, state.v0, state.a);
    els.eqV.textContent = formatVEquation(state.v0, state.a);

    if (state.a === 0) {
      els.motionBadge.textContent = state.v0 === 0
        ? "Repouso (v = 0, a = 0)"
        : (state.v0 > 0 ? "MRU Progressivo (reta crescente)" : "MRU Retrógrado (reta decrescente)");
    } else if (state.a > 0) {
      els.motionBadge.textContent = "MRUV Acelerado (parábola p/ cima)";
    } else {
      els.motionBadge.textContent = "MRUV Retardado / Frenagem (parábola p/ baixo)";
    }
  }

  function stopLoop() {
    state.playing = false;
    state.lastTs = null;
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    els.btnPlay.disabled = false;
    els.btnPause.disabled = true;
  }

  function startLoop() {
    if (state.playing) return;
    if (state.t >= T_MAX - 0.01) state.t = 0;
    state.playing = true;
    state.lastTs = null;
    els.btnPlay.disabled = true;
    els.btnPause.disabled = false;

    function tick(ts) {
      if (!state.playing) return;
      if (state.lastTs === null) state.lastTs = ts;
      const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
      state.lastTs = ts;
      state.t = Math.min(T_MAX, state.t + dt);

      updateReadouts();
      renderCanvas();

      if (state.t >= T_MAX) {
        stopLoop();
      } else {
        state.rafId = requestAnimationFrame(tick);
      }
    }
    state.rafId = requestAnimationFrame(tick);
  }

  // ==========================================================================
  // Scrubbing de tempo nos gráficos via Pointer Events
  // ==========================================================================
  function scrubFromPointer(ev) {
    const rect = els.canvas.getBoundingClientRect();
    const lx = (ev.clientX - rect.left) * (LOGICAL_WIDTH / rect.width);
    const ly = (ev.clientY - rect.top) * (LOGICAL_HEIGHT / rect.height);

    let box = null;
    if (lx >= S_CHART.x && lx <= S_CHART.x + S_CHART.w && ly >= S_CHART.y && ly <= S_CHART.y + S_CHART.h) {
      box = S_CHART;
    } else if (lx >= V_CHART.x && lx <= V_CHART.x + V_CHART.w && ly >= V_CHART.y && ly <= V_CHART.y + V_CHART.h) {
      box = V_CHART;
    }
    if (!box) return false;

    stopLoop();
    const frac = Math.max(0, Math.min(1, (lx - box.x) / box.w));
    state.t = Math.round(frac * T_MAX * 10) / 10;
    updateReadouts();
    renderCanvas();
    return true;
  }

  els.canvas.addEventListener("pointerdown", (ev) => {
    if (scrubFromPointer(ev)) {
      state.scrubbing = true;
      try { els.canvas.setPointerCapture(ev.pointerId); } catch (e) {}
    }
  });

  els.canvas.addEventListener("pointermove", (ev) => {
    if (state.scrubbing) scrubFromPointer(ev);
  });

  els.canvas.addEventListener("pointerup", () => { state.scrubbing = false; });
  els.canvas.addEventListener("pointercancel", () => { state.scrubbing = false; });

  // ==========================================================================
  // Controle de Modos, Desafios e Verificação
  // ==========================================================================
  const LEVEL_NAMES = { facil: "FÁCIL", medio: "MÉDIO", dificil: "DIFÍCIL" };

  function setLocks(lockS0, lockA) {
    els.sliderS0.disabled = lockS0;
    els.ctrlS0Card.classList.toggle("locked", lockS0);
    els.sliderA.disabled = lockA;
    els.ctrlACard.classList.toggle("locked", lockA);

    els.stepBtns.forEach((btn) => {
      if (btn.dataset.target === "s0") btn.disabled = lockS0;
      if (btn.dataset.target === "a") btn.disabled = lockA;
    });
  }

  function updateHUD() {
    els.hudRound.textContent = `${Math.min(state.index + 1, state.challenges.length)} / ${state.challenges.length}`;
    els.hudStreak.textContent = `${state.streak} 🔥`;
    els.hudScore.textContent = String(state.score);
    els.hudHits.textContent = String(state.hits);
  }

  function updateBestScoreDisplay() {
    if (window.HubBridge) {
      const prog = HubBridge.getProgresso(SLUG);
      if (prog && typeof prog.melhorPontuacao === "number") {
        els.bestScore.textContent = `${prog.melhorPontuacao} pts`;
        return;
      }
    }
    els.bestScore.textContent = "—";
  }

  function renderChallenge() {
    const ch = state.challenges[state.index];
    if (!ch) return;

    stopLoop();
    state.answered = false;
    state.usedHint = false;
    state.t = 0;

    // Valores iniciais neutros diferentes do alvo para o aluno ajustar
    state.s0 = ch.lockS0 ? ch.s0 : 0;
    state.v0 = ch.v0 === 2 ? 0 : 2;
    state.a = ch.lockA ? 0 : 0;
    setLocks(ch.lockS0, ch.lockA);

    els.missionTag.textContent = `DESAFIO ${state.index + 1} • ${LEVEL_NAMES[state.level]}`;
    els.missionPrompt.textContent = ch.prompt;
    els.missionContext.textContent = ch.context;

    els.areaWrap.hidden = !ch.askArea;
    els.areaInput.value = "";
    els.areaInput.disabled = false;
    els.btnVerify.disabled = false;
    els.btnNext.hidden = true;
    els.solutionCard.hidden = true;

    els.feedbackBox.className = "feedback-box";
    els.feedbackBox.textContent = ch.askArea
      ? "Ajuste S₀, v₀ e a até coincidir com a curva-alvo tracejada, digite o deslocamento ΔS pela área de v × t e clique em Verificar!"
      : "Ajuste os controles até sua curva sobrepor exatamente a Curva-Alvo tracejada e clique em Verificar Curva-Alvo!";

    updateHUD();
    updateReadouts();
    renderCanvas();
  }

  function verifyChallenge() {
    if (state.answered || state.mode !== "desafio") return;
    const ch = state.challenges[state.index];

    const matchS0 = state.s0 === ch.s0;
    const matchV0 = state.v0 === ch.v0;
    const matchA = state.a === ch.a;
    const curveOk = matchS0 && matchV0 && matchA;

    let areaOk = true;
    if (ch.askArea) {
      const userArea = parseUserNumber(els.areaInput.value);
      if (!Number.isFinite(userArea)) {
        Sound.wrong();
        els.feedbackBox.className = "feedback-box err";
        els.feedbackBox.textContent = "Digite o valor numérico do deslocamento ΔS (em metros) antes de verificar!";
        els.areaInput.focus();
        return;
      }
      areaOk = Math.abs(userArea - ch.expectedArea) < 0.05;
    }

    if (curveOk && areaOk) {
      state.answered = true;
      els.btnVerify.disabled = true;
      els.areaInput.disabled = true;
      Sound.correct();

      state.hits += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      const base = state.level === "facil" ? 110 : (state.level === "medio" ? 140 : 180);
      const gained = Math.max(70, base + Math.min(state.streak - 1, 5) * 15 - (state.usedHint ? 20 : 0));
      state.score += gained;

      if (window.HubBridge) {
        HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 1 });
        updateBestScoreDisplay();
      }

      els.feedbackBox.className = "feedback-box ok";
      els.feedbackBox.innerHTML = `<strong>Perfeito!</strong> Sua curva reproduziu exatamente o movimento alvo (+${gained} pts)! Clique em Play para ver o carrinho percorrer a trajetória.`;

      els.solutionSteps.innerHTML = "";
      ch.steps.forEach((html) => {
        const li = document.createElement("li");
        li.innerHTML = html;
        els.solutionSteps.appendChild(li);
      });
      els.solutionCard.hidden = false;

      updateHUD();
      startLoop();

      els.btnNext.textContent = state.index === state.challenges.length - 1 ? "Ver Resultado Final →" : "Próximo Desafio →";
      els.btnNext.hidden = false;
      els.btnNext.focus();
    } else {
      Sound.wrong();
      state.streak = 0;
      updateHUD();
      const diffs = [];
      if (!matchS0) diffs.push("S₀ (ponto inicial em t = 0)");
      if (!matchV0) diffs.push("v₀ (velocidade inicial)");
      if (!matchA) diffs.push("a (aceleração / inclinação de v × t)");
      if (ch.askArea && !areaOk) diffs.push("área ΔS sob o gráfico v × t");

      els.feedbackBox.className = "feedback-box err";
      els.feedbackBox.innerHTML = `<strong>Ainda não coincidiu!</strong> Revise: ${diffs.join(", ")}. Compare sua curva sólida com a Curva-Alvo tracejada em amarelo!`;
    }
  }

  function showSummary() {
    Sound.victory();
    if (window.HubBridge) {
      HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 0 });
      updateBestScoreDisplay();
    }

    const ratio = state.hits / state.challenges.length;
    els.summaryIcon.textContent = ratio >= 0.8 ? "🏆" : "🏎️";
    els.summaryTitle.textContent = ratio >= 0.8 ? "Mestre da Cinemática!" : "Série Concluída!";
    els.summarySubtitle.textContent = "Você analisou retas de MRU, parábolas de MRUV e a relação entre área de v × t e deslocamento!";
    els.sumScore.textContent = String(state.score);
    els.sumHits.textContent = `${state.hits} / ${state.challenges.length}`;
    els.sumStreak.textContent = `${state.bestStreak} 🔥`;

    const order = ["facil", "medio", "dificil"];
    els.btnNextLevel.hidden = order.indexOf(state.level) >= order.length - 1;
    els.summaryModal.hidden = false;
  }

  function switchMode(mode) {
    stopLoop();
    state.mode = mode;
    els.summaryModal.hidden = true;

    els.modeTabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    if (mode === "lab") {
      els.levelSelector.hidden = true;
      els.hudBar.hidden = true;
      els.labPresets.hidden = false;
      els.challengePanel.hidden = true;
      els.solutionCard.hidden = true;
      els.btnNext.hidden = true;
      setLocks(false, false);

      els.missionTag.textContent = "MODO 1 • LABORATÓRIO LIVRE";
      els.missionPrompt.textContent = "Ajuste S₀, v₀ e a, clique em Play e observe a pista e os gráficos S × t e v × t sendo traçados ao vivo!";
      els.missionContext.textContent = "Clique ou arraste diretamente sobre qualquer gráfico para inspecionar cada instante t.";
      els.feedbackBox.className = "feedback-box";
      els.feedbackBox.innerHTML = "Experimente <strong>a = 0</strong> (reta em S × t) vs. <strong>a ≠ 0</strong> (parábola em S × t) e confira como a área sob v × t sempre coincide com ΔS!";

      state.t = 0;
      updateReadouts();
      renderCanvas();
    } else {
      els.levelSelector.hidden = false;
      els.hudBar.hidden = false;
      els.labPresets.hidden = true;
      els.challengePanel.hidden = false;
      startChallengeLevel(state.level);
    }
  }

  function startChallengeLevel(level) {
    state.level = level;
    state.challenges = shuffle(CHALLENGES[level]);
    state.index = 0;
    state.score = 0;
    state.hits = 0;
    state.streak = 0;
    state.bestStreak = 0;
    els.summaryModal.hidden = true;

    els.levelBtns.forEach((btn) => {
      const active = btn.dataset.level === level;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    renderChallenge();
  }

  // ==========================================================================
  // Listeners de Controles
  // ==========================================================================
  function applyParam(key, val) {
    if (key === "s0") state.s0 = Math.max(0, Math.min(40, Math.round(val / 2) * 2));
    if (key === "v0") state.v0 = Math.max(-8, Math.min(14, Math.round(val)));
    if (key === "a") state.a = Math.max(-4, Math.min(4, Math.round(val)));
    updateReadouts();
    renderCanvas();
  }

  els.sliderS0.addEventListener("input", () => applyParam("s0", Number(els.sliderS0.value)));
  els.sliderV0.addEventListener("input", () => applyParam("v0", Number(els.sliderV0.value)));
  els.sliderA.addEventListener("input", () => applyParam("a", Number(els.sliderA.value)));

  els.stepBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      Sound.click();
      const target = btn.dataset.target;
      const delta = Number(btn.dataset.delta);
      applyParam(target, state[target] + delta);
    });
  });

  els.presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      Sound.click();
      stopLoop();
      state.s0 = Number(btn.dataset.s0);
      state.v0 = Number(btn.dataset.v0);
      state.a = Number(btn.dataset.a);
      state.t = 0;
      updateReadouts();
      renderCanvas();
      startLoop();
    });
  });

  els.btnPlay.addEventListener("click", () => { Sound.click(); startLoop(); });
  els.btnPause.addEventListener("click", () => { Sound.click(); stopLoop(); });
  els.btnResetSim.addEventListener("click", () => {
    Sound.click();
    stopLoop();
    state.t = 0;
    updateReadouts();
    renderCanvas();
  });

  els.btnVerify.addEventListener("click", verifyChallenge);
  els.areaInput.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      verifyChallenge();
    }
  });

  els.btnNext.addEventListener("click", () => {
    Sound.click();
    if (state.index < state.challenges.length - 1) {
      state.index += 1;
      renderChallenge();
    } else {
      showSummary();
    }
  });

  els.btnHint.addEventListener("click", () => {
    Sound.click();
    if (state.mode === "lab") {
      els.feedbackBox.className = "feedback-box hint";
      els.feedbackBox.innerHTML = "<strong>Dica de Cinemática:</strong> No MRU (a = 0), S × t é uma reta e v × t é horizontal. No MRUV (a ≠ 0), S × t é uma parábola e a área sob v × t vale exatamente o deslocamento ΔS!";
      return;
    }
    const ch = state.challenges[state.index];
    if (!ch || state.answered) return;
    state.usedHint = true;
    els.feedbackBox.className = "feedback-box hint";
    els.feedbackBox.innerHTML = `<strong>Dica:</strong> ${ch.hint}`;
  });

  els.btnMute.addEventListener("click", () => {
    Sound.muted = !Sound.muted;
    els.btnMute.setAttribute("aria-pressed", String(Sound.muted));
    els.btnMute.textContent = Sound.muted ? "🔇 Som: Mudo" : "🔊 Som: Ligado";
    if (!Sound.muted) Sound.click();
  });

  els.btnRestartSeries.addEventListener("click", () => {
    Sound.click();
    if (state.mode === "lab") {
      stopLoop();
      state.s0 = 0; state.v0 = 4; state.a = 0; state.t = 0;
      updateReadouts();
      renderCanvas();
    } else {
      startChallengeLevel(state.level);
    }
  });

  els.modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      Sound.click();
      switchMode(tab.dataset.mode);
    });
  });

  els.levelBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      Sound.click();
      startChallengeLevel(btn.dataset.level);
    });
  });

  els.btnPlayAgain.addEventListener("click", () => {
    Sound.click();
    startChallengeLevel(state.level);
  });

  els.btnNextLevel.addEventListener("click", () => {
    Sound.click();
    const order = ["facil", "medio", "dificil"];
    const next = order[order.indexOf(state.level) + 1];
    if (next) startChallengeLevel(next);
  });

  window.addEventListener("resize", renderCanvas);

  // Inicialização
  updateBestScoreDisplay();
  switchMode("lab");
})();
