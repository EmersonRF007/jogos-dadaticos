// ============================================================================
// Resgate na Reta Numérica — 6º Ano EF (BNCC: EF06MA07 / EF06MA08)
// 100% Offline | Canvas HiDPI | Pointer Events (Mouse/Toque) | Web Audio API
// ============================================================================
(function () {
  "use strict";

  const SLUG = "resgate-reta-numerica";
  const TOTAL_ROUNDS = 8;
  const MAX_LIVES = 3;
  const LOGICAL_WIDTH = 780;
  const LOGICAL_HEIGHT = 340;
  const LINE_LEFT = 68;
  const LINE_RIGHT = 712;
  const LINE_Y = 206;
  const MUTE_KEY = "resgate_reta_numerica_muted";

  const LEVEL_CONFIG = {
    facil: {
      name: "Fácil",
      nextLevel: "medio",
      min: 0,
      max: 1,
      step: 0.05,
      tolerance: 0.03,
      showFixedGrid: true,
      fixedSubdivisions: 10,
      pointsBase: 100,
      pointsWithHint: 80
    },
    medio: {
      name: "Médio",
      nextLevel: "dificil",
      min: 0,
      max: 3,
      step: 0.05,
      tolerance: 0.06,
      showFixedGrid: true,
      fixedSubdivisions: 4,
      pointsBase: 130,
      pointsWithHint: 100
    },
    dificil: {
      name: "Difícil",
      nextLevel: null,
      min: 0,
      max: 2,
      step: 0.05,
      tolerance: 0.05,
      showFixedGrid: false,
      fixedSubdivisions: 0,
      pointsBase: 160,
      pointsWithHint: 125
    }
  };

  // Estado principal
  const state = {
    level: "facil",
    rounds: [],
    roundIndex: 0,
    lives: MAX_LIVES,
    score: 0,
    hits: 0,
    markerValue: 0.5,
    phase: "placing", // "placing" | "resolved" | "finished"
    hintActive: false,
    lastWasHit: false,
    isDragging: false,
    muted: false,
    particles: [],
    pulseTime: 0,
    lastTickSoundAt: 0,
    progressSaved: false
  };

  // Referências DOM
  const canvas = document.getElementById("numberline-canvas");
  const ctx = canvas.getContext("2d");
  const hudRound = document.getElementById("hud-round");
  const hudLives = document.getElementById("hud-lives");
  const hudScore = document.getElementById("hud-score");
  const hudHits = document.getElementById("hud-hits");
  const missionTag = document.getElementById("mission-tag");
  const missionPrompt = document.getElementById("mission-prompt");
  const targetCard = document.getElementById("target-card");
  const posDisplay = document.getElementById("pos-display");
  const feedbackBox = document.getElementById("feedback-box");
  const btnConfirm = document.getElementById("btn-confirm");
  const btnNext = document.getElementById("btn-next");
  const btnHint = document.getElementById("btn-hint");
  const btnMute = document.getElementById("btn-mute");
  const btnRestart = document.getElementById("btn-restart");
  const bestScoreDisplay = document.getElementById("best-score-display");
  const levelButtons = Array.from(document.querySelectorAll(".level-btn"));
  const nudgeButtons = Array.from(document.querySelectorAll(".btn-nudge"));

  // Modal de resumo
  const summaryModal = document.getElementById("summary-modal");
  const summaryIcon = document.getElementById("summary-icon");
  const summaryTitle = document.getElementById("summary-title");
  const summarySubtitle = document.getElementById("summary-subtitle");
  const sumScore = document.getElementById("sum-score");
  const sumHits = document.getElementById("sum-hits");
  const sumLives = document.getElementById("sum-lives");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnNextLevel = document.getElementById("btn-next-level");

  // ==========================================================================
  // Utilitários matemáticos e formatação pt-BR
  // ==========================================================================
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

  function formatDec(val) {
    const rounded = Math.round(val * 100) / 100;
    const str = rounded.toFixed(2).replace(/0$/, "").replace(/\.0$/, "");
    return str.replace(".", ",");
  }

  function formatDecFixed(val) {
    return (Math.round(val * 100) / 100).toFixed(2).replace(".", ",");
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

  function fracHTML(num, den) {
    return (
      '<span class="math-frac" aria-label="' + num + " sobre " + den + '">' +
      '<span class="num">' + num + "</span>" +
      '<span class="den">' + den + "</span>" +
      "</span>"
    );
  }

  function mixedHTML(whole, num, den) {
    return (
      '<span class="math-mixed" aria-label="' + whole + " inteiros e " + num + " sobre " + den + '">' +
      '<span class="math-whole">' + whole + "</span>" +
      fracHTML(num, den) +
      "</span>"
    );
  }

  // ==========================================================================
  // Áudio offline via Web Audio API
  // ==========================================================================
  let audioCtx = null;

  function loadMutePreference() {
    try {
      state.muted = window.localStorage.getItem(MUTE_KEY) === "1";
    } catch (e) {
      state.muted = false;
    }
    updateMuteButton();
  }

  function saveMutePreference() {
    try {
      window.localStorage.setItem(MUTE_KEY, state.muted ? "1" : "0");
    } catch (e) {}
  }

  function updateMuteButton() {
    btnMute.setAttribute("aria-pressed", state.muted ? "true" : "false");
    btnMute.textContent = state.muted ? "🔇 Som: Mudo" : "🔊 Som: Ligado";
  }

  function ensureAudio() {
    if (state.muted) return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(fStart, fEnd, dur, type, vol, delay) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(fStart, now);
    if (fEnd && fEnd !== fStart) {
      osc.frequency.exponentialRampToValueAtTime(fEnd, now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol || 0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playTickSound() {
    const now = performance.now();
    if (now - state.lastTickSoundAt < 55) return;
    state.lastTickSoundAt = now;
    playTone(520, 460, 0.03, "triangle", 0.025, 0);
  }

  function playSuccessSound() {
    playTone(523.25, 523.25, 0.1, "triangle", 0.09, 0);
    playTone(659.25, 659.25, 0.1, "triangle", 0.09, 0.08);
    playTone(783.99, 783.99, 0.18, "triangle", 0.1, 0.16);
  }

  function playErrorSound() {
    playTone(250, 165, 0.24, "sawtooth", 0.065, 0);
  }

  function playHintSound() {
    playTone(660, 880, 0.12, "sine", 0.055, 0);
  }

  function playVictorySound() {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (n, idx) {
      playTone(n, n, 0.18, "triangle", 0.09, idx * 0.09);
    });
  }

  // ==========================================================================
  // Banco procedural de rodadas por nível
  // ==========================================================================
  function buildRounds(level) {
    if (level === "facil") {
      // Intervalo 0 a 1 com denominadores 2, 4, 5 e 10
      const pool = [
        { kind: "frac", num: 1, den: 2, value: 0.5, label: "1/2" },
        { kind: "frac", num: 1, den: 4, value: 0.25, label: "1/4" },
        { kind: "frac", num: 3, den: 4, value: 0.75, label: "3/4" },
        { kind: "frac", num: 1, den: 5, value: 0.2, label: "1/5" },
        { kind: "frac", num: 2, den: 5, value: 0.4, label: "2/5" },
        { kind: "frac", num: 3, den: 5, value: 0.6, label: "3/5" },
        { kind: "frac", num: 4, den: 5, value: 0.8, label: "4/5" },
        { kind: "frac", num: 3, den: 10, value: 0.3, label: "3/10" },
        { kind: "frac", num: 7, den: 10, value: 0.7, label: "7/10" },
        { kind: "frac", num: 9, den: 10, value: 0.9, label: "9/10" },
        { kind: "decimal", value: 0.5, num: 1, den: 2, label: "0,5" },
        { kind: "decimal", value: 0.25, num: 1, den: 4, label: "0,25" }
      ];
      return shuffle(pool).slice(0, TOTAL_ROUNDS).map(function (item) {
        return {
          kind: item.kind,
          num: item.num,
          den: item.den,
          value: item.value,
          label: item.label,
          hintDen: item.den,
          prompt: item.kind === "decimal"
            ? "Posicione o marcador no ponto exato do número decimal abaixo:"
            : "Posicione o marcador no ponto exato da fração própria abaixo:"
        };
      });
    }

    if (level === "medio") {
      // Intervalo 0 a 3 misturando frações impróprias, números mistos e decimais
      const pool = [
        { kind: "frac", num: 3, den: 2, value: 1.5, label: "3/2" },
        { kind: "frac", num: 5, den: 2, value: 2.5, label: "5/2" },
        { kind: "frac", num: 5, den: 4, value: 1.25, label: "5/4" },
        { kind: "frac", num: 7, den: 4, value: 1.75, label: "7/4" },
        { kind: "frac", num: 9, den: 4, value: 2.25, label: "9/4" },
        { kind: "frac", num: 11, den: 5, value: 2.2, label: "11/5" },
        { kind: "frac", num: 7, den: 5, value: 1.4, label: "7/5" },
        { kind: "mixed", whole: 1, num: 1, den: 2, value: 1.5, label: "1 1/2" },
        { kind: "mixed", whole: 2, num: 1, den: 4, value: 2.25, label: "2 1/4" },
        { kind: "mixed", whole: 1, num: 3, den: 4, value: 1.75, label: "1 3/4" },
        { kind: "mixed", whole: 2, num: 3, den: 5, value: 2.6, label: "2 3/5" },
        { kind: "decimal", value: 1.5, num: 3, den: 2, label: "1,5" },
        { kind: "decimal", value: 2.75, num: 11, den: 4, label: "2,75" },
        { kind: "decimal", value: 0.75, num: 3, den: 4, label: "0,75" }
      ];
      return shuffle(pool).slice(0, TOTAL_ROUNDS).map(function (item) {
        let prompt = "Localize na reta (0 a 3) o ponto exato da fração imprópria:";
        if (item.kind === "mixed") {
          prompt = "Localize na reta (0 a 3) o ponto exato do número misto:";
        } else if (item.kind === "decimal") {
          prompt = "Localize na reta (0 a 3) o ponto exato do número decimal:";
        }
        return {
          kind: item.kind,
          whole: item.whole || 0,
          num: item.num,
          den: item.den,
          value: item.value,
          label: item.label,
          hintDen: item.den,
          prompt: prompt
        };
      });
    }

    // Nível Difícil: comparação de pares de frações com denominadores diferentes (0 a 2, sem grade fixa)
    const pairs = [
      { a: { n: 3, d: 4 }, b: { n: 4, d: 5 }, ask: "maior" },
      { a: { n: 1, d: 2 }, b: { n: 3, d: 5 }, ask: "maior" },
      { a: { n: 1, d: 4 }, b: { n: 2, d: 5 }, ask: "menor" },
      { a: { n: 7, d: 10 }, b: { n: 3, d: 4 }, ask: "maior" },
      { a: { n: 5, d: 4 }, b: { n: 7, d: 5 }, ask: "maior" },
      { a: { n: 3, d: 2 }, b: { n: 7, d: 5 }, ask: "menor" },
      { a: { n: 7, d: 4 }, b: { n: 9, d: 5 }, ask: "maior" },
      { a: { n: 6, d: 5 }, b: { n: 5, d: 4 }, ask: "menor" },
      { a: { n: 9, d: 10 }, b: { n: 4, d: 5 }, ask: "maior" },
      { a: { n: 3, d: 2 }, b: { n: 8, d: 5 }, ask: "maior" }
    ];

    return shuffle(pairs).slice(0, TOTAL_ROUNDS).map(function (p) {
      const valA = p.a.n / p.a.d;
      const valB = p.b.n / p.b.d;
      const winner = p.ask === "maior"
        ? (valA > valB ? p.a : p.b)
        : (valA < valB ? p.a : p.b);
      const other = winner === p.a ? p.b : p.a;
      return {
        kind: "compare",
        ask: p.ask,
        pair: [
          { num: p.a.n, den: p.a.d, value: valA, label: p.a.n + "/" + p.a.d },
          { num: p.b.n, den: p.b.d, value: valB, label: p.b.n + "/" + p.b.d }
        ],
        num: winner.n,
        den: winner.d,
        value: winner.n / winner.d,
        label: winner.n + "/" + winner.d,
        other: { num: other.n, den: other.d, value: other.n / other.d, label: other.n + "/" + other.d },
        hintDen: winner.d,
        prompt: "Compare as frações e posicione o resgate no " + p.ask.toUpperCase() + " valor:"
      };
    });
  }

  function buildStepByStepExplanation(round) {
    if (round.kind === "compare") {
      const p0 = round.pair[0];
      const p1 = round.pair[1];
      return (
        '<ol class="step-list">' +
        "<li>Converta cada fração para decimal: <strong>" + p0.label + " = " + p0.num + " ÷ " + p0.den + " = " + formatDec(p0.value) +
        "</strong> e <strong>" + p1.label + " = " + p1.num + " ÷ " + p1.den + " = " + formatDec(p1.value) + "</strong>.</li>" +
        "<li>Comparando os decimais, o <strong>" + round.ask + "</strong> valor é <strong>" + round.label + " (" + formatDec(round.value) + ")</strong>.</li>" +
        "<li>Na reta numérica, marque exatamente em <strong>" + formatDec(round.value) + "</strong>.</li>" +
        "</ol>"
      );
    }

    if (round.kind === "mixed") {
      const improperNum = round.whole * round.den + round.num;
      return (
        '<ol class="step-list">' +
        "<li>Separe a parte inteira e a fração: <strong>" + round.whole + " + " + round.num + "/" + round.den + "</strong> (equivale à fração imprópria <strong>" + improperNum + "/" + round.den + "</strong>).</li>" +
        "<li>Converta a parte fracionária dividindo: <strong>" + round.num + " ÷ " + round.den + " = " + formatDec(round.num / round.den) + "</strong>.</li>" +
        "<li>Some com o inteiro: <strong>" + round.whole + " + " + formatDec(round.num / round.den) + " = " + formatDec(round.value) + "</strong> e avance " + round.num + " de " + round.den + " partes após o " + round.whole + ".</li>" +
        "</ol>"
      );
    }

    if (round.kind === "decimal") {
      const mult = Math.round(round.value * 100);
      const g = gcd(mult, 100);
      const simpN = mult / g;
      const simpD = 100 / g;
      const whole = Math.floor(round.value);
      return (
        '<ol class="step-list">' +
        "<li>Escreva <strong>" + round.label + "</strong> como fração decimal: <strong>" + mult + "/100</strong>.</li>" +
        "<li>Simplificando por " + g + ", obtemos <strong>" + simpN + "/" + simpD + "</strong>.</li>" +
        "<li>Na reta numérica, localize o ponto <strong>" + formatDec(round.value) + "</strong> entre os inteiros " + whole + " e " + (whole + 1) + ".</li>" +
        "</ol>"
      );
    }

    // Fração própria ou imprópria
    const whole = Math.floor(round.num / round.den);
    const rem = round.num % round.den;
    const mixedStep = whole > 0 && rem > 0
      ? " Isso equivale ao número misto <strong>" + whole + " " + rem + "/" + round.den + "</strong>."
      : "";

    return (
      '<ol class="step-list">' +
      "<li>Divida o numerador pelo denominador: <strong>" + round.num + " ÷ " + round.den + " = " + formatDec(round.value) + "</strong>." + mixedStep + "</li>" +
      "<li>Cada unidade inteira é dividida em <strong>" + round.den + " partes iguais</strong> (cada parte vale " + formatDec(1 / round.den) + ").</li>" +
      "<li>Conte <strong>" + round.num + "</strong> partes a partir do zero até alcançar <strong>" + formatDec(round.value) + "</strong>.</li>" +
      "</ol>"
    );
  }

  // ==========================================================================
  // Canvas HiDPI e Desenho
  // ==========================================================================
  function setupHiDPICanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function valueToX(val) {
    const cfg = LEVEL_CONFIG[state.level];
    const ratio = (val - cfg.min) / (cfg.max - cfg.min);
    return LINE_LEFT + ratio * (LINE_RIGHT - LINE_LEFT);
  }

  function pointerToValue(clientX) {
    const rect = canvas.getBoundingClientRect();
    const lx = ((clientX - rect.left) * LOGICAL_WIDTH) / rect.width;
    const cfg = LEVEL_CONFIG[state.level];
    const rawRatio = (lx - LINE_LEFT) / (LINE_RIGHT - LINE_LEFT);
    const clampedRatio = Math.max(0, Math.min(1, rawRatio));
    const rawVal = cfg.min + clampedRatio * (cfg.max - cfg.min);
    const snapped = Math.round(rawVal / cfg.step) * cfg.step;
    return Math.max(cfg.min, Math.min(cfg.max, Math.round(snapped * 100) / 100));
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 4;
      state.particles.push({
        x: x,
        y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.8,
        life: 1,
        decay: 0.024 + Math.random() * 0.02,
        size: 2.2 + Math.random() * 3,
        color: color
      });
    }
  }

  function updateParticles() {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= p.decay;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
  }

  function drawBackground() {
    const bg = ctx.createLinearGradient(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    bg.addColorStop(0, "#090e1a");
    bg.addColorStop(1, "#0f233c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Grade de fundo muito suave
    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
    ctx.lineWidth = 1;
    for (let x = 40; x < LOGICAL_WIDTH; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, LOGICAL_HEIGHT);
      ctx.stroke();
    }
    for (let y = 40; y < LOGICAL_HEIGHT; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_WIDTH, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHintOverlay(round) {
    if (!state.hintActive || !round) return;
    const cfg = LEVEL_CONFIG[state.level];

    ctx.save();

    if (round.kind === "compare") {
      // No Difícil: desenha duas réguas discretas mostrando os denominadores do par
      const p0 = round.pair[0];
      const p1 = round.pair[1];

      // Régua superior para a primeira fração
      const yTop = LINE_Y - 68;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(LINE_LEFT, yTop);
      ctx.lineTo(LINE_RIGHT, yTop);
      ctx.stroke();

      for (let u = cfg.min; u < cfg.max; u++) {
        for (let k = 0; k <= p0.den; k++) {
          const x = valueToX(u + k / p0.den);
          ctx.beginPath();
          ctx.moveTo(x, yTop - 6);
          ctx.lineTo(x, yTop + 6);
          ctx.stroke();
        }
      }
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "700 12px ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.fillText("Subdivisão em " + p0.den + " partes (" + p0.label + ")", LINE_LEFT, yTop - 13);

      // Régua inferior para a segunda fração
      const yBot = LINE_Y + 64;
      ctx.strokeStyle = "rgba(245, 158, 11, 0.5)";
      ctx.beginPath();
      ctx.moveTo(LINE_LEFT, yBot);
      ctx.lineTo(LINE_RIGHT, yBot);
      ctx.stroke();

      for (let u = cfg.min; u < cfg.max; u++) {
        for (let k = 0; k <= p1.den; k++) {
          const x = valueToX(u + k / p1.den);
          ctx.beginPath();
          ctx.moveTo(x, yBot - 6);
          ctx.lineTo(x, yBot + 6);
          ctx.stroke();
        }
      }
      ctx.fillStyle = "#fcd34d";
      ctx.fillText("Subdivisão em " + p1.den + " partes (" + p1.label + ")", LINE_LEFT, yBot + 20);
      ctx.restore();
      return;
    }

    // Dica visual no Fácil e Médio: subdivide cada unidade pelo denominador da fração
    const den = round.hintDen || 10;
    ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
    ctx.fillStyle = "#fcd34d";
    ctx.font = "700 12px ui-monospace, monospace";
    ctx.textAlign = "center";

    for (let u = cfg.min; u < cfg.max; u++) {
      for (let k = 1; k < den; k++) {
        const x = valueToX(u + k / den);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, LINE_Y - 14);
        ctx.lineTo(x, LINE_Y + 14);
        ctx.stroke();

        // Rótulo de fração apenas quando há espaço suficiente
        if (cfg.max - cfg.min <= 1 || den <= 5) {
          const totalNum = u * den + k;
          ctx.fillText(totalNum + "/" + den, x, LINE_Y + 34);
        }
      }
    }

    // Arcos de subdivisão na primeira unidade para ilustrar visualmente o denominador
    ctx.strokeStyle = "rgba(245, 158, 11, 0.55)";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 4]);
    for (let k = 0; k < den; k++) {
      const x1 = valueToX(k / den);
      const x2 = valueToX((k + 1) / den);
      const mid = (x1 + x2) / 2;
      ctx.beginPath();
      ctx.moveTo(x1, LINE_Y - 14);
      ctx.quadraticCurveTo(mid, LINE_Y - 46, x2, LINE_Y - 14);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.fillStyle = "#fcd34d";
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Dica Visual: cada unidade dividida em " + den + " partes iguais", LINE_LEFT, 34);

    ctx.restore();
  }

  function drawNumberLine() {
    const cfg = LEVEL_CONFIG[state.level];

    ctx.save();

    // Eixo principal da reta numérica
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(LINE_LEFT - 24, LINE_Y);
    ctx.lineTo(LINE_RIGHT + 26, LINE_Y);
    ctx.stroke();

    // Seta à direita
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(LINE_RIGHT + 36, LINE_Y);
    ctx.lineTo(LINE_RIGHT + 22, LINE_Y - 8);
    ctx.lineTo(LINE_RIGHT + 22, LINE_Y + 8);
    ctx.closePath();
    ctx.fill();

    // Grade fixa auxiliar (Fácil e Médio; desligada no Difícil)
    if (cfg.showFixedGrid && cfg.fixedSubdivisions > 0) {
      const sub = cfg.fixedSubdivisions;
      for (let u = cfg.min; u < cfg.max; u++) {
        for (let k = 1; k < sub; k++) {
          const val = u + k / sub;
          const x = valueToX(val);
          const isHalf = Math.abs(k / sub - 0.5) < 0.001;
          ctx.strokeStyle = isHalf ? "#64748b" : "#334155";
          ctx.lineWidth = isHalf ? 2.2 : 1.5;
          ctx.beginPath();
          ctx.moveTo(x, LINE_Y - (isHalf ? 12 : 8));
          ctx.lineTo(x, LINE_Y + (isHalf ? 12 : 8));
          ctx.stroke();

          if (cfg.max === 1 && isHalf && !state.hintActive) {
            ctx.fillStyle = "#64748b";
            ctx.font = "700 12px ui-monospace, monospace";
            ctx.textAlign = "center";
            ctx.fillText("0,5", x, LINE_Y + 28);
          }
        }
      }
    }

    // Marcações dos números inteiros
    for (let n = cfg.min; n <= cfg.max; n++) {
      const x = valueToX(n);
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, LINE_Y - 18);
      ctx.lineTo(x, LINE_Y + 18);
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 19px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(String(n), x, LINE_Y + 46);
    }

    // Indicação discreta no Difícil quando sem grade fixa
    if (!cfg.showFixedGrid && !state.hintActive) {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("Modo Difícil: sem grade auxiliar fixa", LINE_RIGHT, 34);
    }

    ctx.restore();
  }

  function drawResolvedMarkers(round) {
    if (state.phase !== "resolved" || !round) return;

    ctx.save();

    // No Difícil, mostra também a outra fração do par para comparação visual
    if (round.kind === "compare" && round.other) {
      const ox = valueToX(round.other.value);
      ctx.beginPath();
      ctx.arc(ox, LINE_Y, 8, 0, Math.PI * 2);
      ctx.fillStyle = "#64748b";
      ctx.fill();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "700 12px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(round.other.label + " (" + formatDec(round.other.value) + ")", ox, LINE_Y + 74);
    }

    // Posição exata do alvo (verde)
    const tx = valueToX(round.value);
    const glow = ctx.createRadialGradient(tx, LINE_Y, 4, tx, LINE_Y, 26);
    glow.addColorStop(0, "rgba(34, 197, 94, 0.7)");
    glow.addColorStop(1, "rgba(34, 197, 94, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(tx, LINE_Y, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(tx, LINE_Y, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#22c55e";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Etiqueta superior do alvo exato
    const tagText = round.label + " = " + formatDec(round.value);
    ctx.font = "800 13px ui-monospace, monospace";
    const w = Math.max(96, ctx.measureText(tagText).width + 20);
    const bx = Math.max(16, Math.min(LOGICAL_WIDTH - w - 16, tx - w / 2));
    const by = LINE_Y - 102;

    ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, w, 30, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#86efac";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tagText, bx + w / 2, by + 15);

    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(tx, by + 30);
    ctx.lineTo(tx, LINE_Y - 12);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  }

  function drawPlayerMarker() {
    const x = valueToX(state.markerValue);
    const pulse = 1 + Math.sin(state.pulseTime * 0.09) * 0.1;

    ctx.save();

    const isErrorResolved = state.phase === "resolved" && !state.lastWasHit;
    const isHitResolved = state.phase === "resolved" && state.lastWasHit;
    const mainColor = isErrorResolved ? "#ef4444" : isHitResolved ? "#22c55e" : "#38bdf8";

    // Halo pulsante quando posicionando
    if (state.phase === "placing") {
      const halo = ctx.createRadialGradient(x, LINE_Y, 4, x, LINE_Y, 24 * pulse);
      halo.addColorStop(0, "rgba(56, 189, 248, 0.65)");
      halo.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, LINE_Y, 24 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Haste do marcador de resgate (boia/pin)
    const pinY = LINE_Y - 46;
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, pinY + 14);
    ctx.lineTo(x, LINE_Y - 6);
    ctx.stroke();

    // Ponto sobre a reta
    ctx.beginPath();
    ctx.arc(x, LINE_Y, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = mainColor;
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cápsula superior arrastável
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(x - 36, pinY - 14, 72, 28, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 13px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(formatDecFixed(state.markerValue), x, pinY);

    ctx.restore();
  }

  function drawParticles() {
    ctx.save();
    state.particles.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function renderFrame() {
    state.pulseTime += 1;
    updateParticles();

    drawBackground();
    drawHintOverlay(state.rounds[state.roundIndex]);
    drawNumberLine();
    drawResolvedMarkers(state.rounds[state.roundIndex]);
    drawPlayerMarker();
    drawParticles();

    window.requestAnimationFrame(renderFrame);
  }

  // ==========================================================================
  // Interface e Fluxo de Jogo
  // ==========================================================================
  function setFeedback(html, variant) {
    feedbackBox.className = "feedback-box";
    if (variant === "good") feedbackBox.classList.add("is-good");
    if (variant === "bad") feedbackBox.classList.add("is-bad");
    if (variant === "hint") feedbackBox.classList.add("is-hint");
    feedbackBox.innerHTML = html;
  }

  function updateHUD() {
    const shownRound = Math.min(state.roundIndex + 1, TOTAL_ROUNDS);
    hudRound.textContent = shownRound + " / " + TOTAL_ROUNDS;
    hudScore.textContent = String(state.score);
    hudHits.textContent = String(state.hits);

    let hearts = "";
    for (let i = 0; i < MAX_LIVES; i++) {
      hearts += i < state.lives ? "❤️" : "🖤";
    }
    hudLives.textContent = hearts;
    hudLives.setAttribute("aria-label", state.lives + " vidas restantes");
  }

  function updateBestScoreDisplay() {
    if (!window.HubBridge) {
      bestScoreDisplay.textContent = "—";
      return;
    }
    const prog = window.HubBridge.getProgresso(SLUG);
    if (prog && typeof prog.melhorPontuacao === "number") {
      bestScoreDisplay.textContent = prog.melhorPontuacao + " pts";
    } else {
      bestScoreDisplay.textContent = "—";
    }
  }

  function renderTargetCard(round) {
    if (round.kind === "compare") {
      targetCard.innerHTML =
        fracHTML(round.pair[0].num, round.pair[0].den) +
        '<span class="math-vs">ou</span>' +
        fracHTML(round.pair[1].num, round.pair[1].den);
      return;
    }
    if (round.kind === "mixed") {
      targetCard.innerHTML = mixedHTML(round.whole, round.num, round.den);
      return;
    }
    if (round.kind === "decimal") {
      targetCard.innerHTML = '<span class="math-decimal">' + round.label + "</span>";
      return;
    }
    targetCard.innerHTML = fracHTML(round.num, round.den);
  }

  function setMarkerValue(val, withSound) {
    const cfg = LEVEL_CONFIG[state.level];
    const clamped = Math.max(cfg.min, Math.min(cfg.max, Math.round(val * 100) / 100));
    if (clamped !== state.markerValue && withSound) {
      playTickSound();
    }
    state.markerValue = clamped;
    posDisplay.textContent = formatDecFixed(clamped);
  }

  function setControlsEnabled(enabled) {
    btnConfirm.disabled = !enabled;
    nudgeButtons.forEach(function (btn) {
      btn.disabled = !enabled;
    });
  }

  function loadRound() {
    const round = state.rounds[state.roundIndex];
    const cfg = LEVEL_CONFIG[state.level];

    state.phase = "placing";
    state.hintActive = false;
    state.lastWasHit = false;

    btnHint.setAttribute("aria-pressed", "false");
    btnHint.disabled = false;
    btnConfirm.hidden = false;
    btnNext.hidden = true;
    setControlsEnabled(true);

    missionTag.textContent = "RESGATE " + (state.roundIndex + 1) + " • " + cfg.name.toUpperCase();
    missionPrompt.textContent = round.prompt;
    renderTargetCard(round);

    // Posição inicial no meio do intervalo
    const mid = (cfg.min + cfg.max) / 2;
    setMarkerValue(mid, false);
    updateHUD();

    setFeedback(
      "Arraste o marcador azul sobre a reta (ou clique no ponto desejado) e clique em <strong>Confirmar Resgate</strong>.",
      ""
    );
  }

  function startMatch(level) {
    state.level = level || state.level;
    state.rounds = buildRounds(state.level);
    state.roundIndex = 0;
    state.lives = MAX_LIVES;
    state.score = 0;
    state.hits = 0;
    state.particles = [];
    state.progressSaved = false;

    levelButtons.forEach(function (btn) {
      const isCurrent = btn.getAttribute("data-level") === state.level;
      btn.classList.toggle("active", isCurrent);
      btn.setAttribute("aria-pressed", isCurrent ? "true" : "false");
    });

    summaryModal.hidden = true;
    loadRound();
  }

  function confirmRescue() {
    if (state.phase !== "placing") return;
    const round = state.rounds[state.roundIndex];
    const cfg = LEVEL_CONFIG[state.level];
    const isHit = Math.abs(state.markerValue - round.value) <= cfg.tolerance;

    state.phase = "resolved";
    state.lastWasHit = isHit;
    setControlsEnabled(false);
    btnHint.disabled = true;

    const tx = valueToX(round.value);

    if (isHit) {
      state.hits += 1;
      const gained = state.hintActive ? cfg.pointsWithHint : cfg.pointsBase;
      state.score += gained;
      setMarkerValue(round.value, false);
      playSuccessSound();
      spawnParticles(tx, LINE_Y, "#4ade80", 24);

      const compareExtra = round.kind === "compare"
        ? " (" + round.pair[0].label + " = " + formatDec(round.pair[0].value) + " e " + round.pair[1].label + " = " + formatDec(round.pair[1].value) + ")"
        : "";

      setFeedback(
        "✅ <strong>Resgate concluído!</strong> (+" + gained + " pts) O ponto <strong>" + round.label +
        "</strong> corresponde exatamente a <strong>" + formatDec(round.value) + "</strong> na reta numérica" + compareExtra + ".",
        "good"
      );
    } else {
      state.lives = Math.max(0, state.lives - 1);
      playErrorSound();
      spawnParticles(valueToX(state.markerValue), LINE_Y, "#ef4444", 12);

      const stepsHtml = buildStepByStepExplanation(round);
      setFeedback(
        "❌ <strong>Você marcou " + formatDec(state.markerValue) + "</strong>, mas o ponto correto é <strong>" +
        round.label + " = " + formatDec(round.value) + "</strong> (mostrado em verde). Veja o passo a passo:" + stepsHtml,
        "bad"
      );
    }

    updateHUD();
    btnConfirm.hidden = true;
    btnNext.hidden = false;

    if (state.lives <= 0) {
      btnNext.textContent = "Ver Resumo da Partida →";
    } else if (state.roundIndex === TOTAL_ROUNDS - 1) {
      btnNext.textContent = "Finalizar Resgate →";
    } else {
      btnNext.textContent = "Próximo Resgate →";
    }
  }

  function nextOrFinish() {
    if (state.lives <= 0 || state.roundIndex >= TOTAL_ROUNDS - 1) {
      finishMatch();
      return;
    }
    state.roundIndex += 1;
    loadRound();
  }

  function finishMatch() {
    state.phase = "finished";
    const cfg = LEVEL_CONFIG[state.level];

    if (!state.progressSaved && window.HubBridge) {
      window.HubBridge.registrarProgresso(SLUG, {
        pontuacao: state.score,
        acertos: state.hits
      });
      state.progressSaved = true;
      updateBestScoreDisplay();
    }

    if (state.lives > 0) {
      playVictorySound();
      summaryIcon.textContent = state.hits === TOTAL_ROUNDS ? "🏆" : "🛟";
      summaryTitle.textContent = "Resgate Concluído — " + cfg.name + "!";
      summarySubtitle.textContent =
        "Você completou o percurso na reta numérica com " + state.hits + " de " + TOTAL_ROUNDS + " resgates bem-sucedidos.";
    } else {
      summaryIcon.textContent = "🧭";
      summaryTitle.textContent = "Vidas Esgotadas!";
      summarySubtitle.textContent =
        "Revise a conversão entre frações e decimais e tente novamente — você já resgatou " + state.hits + " marcador(es)!";
    }

    sumScore.textContent = state.score + " pts";
    sumHits.textContent = state.hits + " / " + TOTAL_ROUNDS;
    sumLives.textContent = state.lives + " / " + MAX_LIVES;

    if (cfg.nextLevel && state.lives > 0) {
      btnNextLevel.hidden = false;
      btnNextLevel.textContent = "Ir para " + LEVEL_CONFIG[cfg.nextLevel].name + " →";
    } else {
      btnNextLevel.hidden = true;
    }

    summaryModal.hidden = false;
  }

  // ==========================================================================
  // Eventos (Pointer Events, Controles e Teclado)
  // ==========================================================================
  canvas.addEventListener("pointerdown", function (e) {
    if (state.phase !== "placing") return;
    state.isDragging = true;
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (err) {}
    }
    setMarkerValue(pointerToValue(e.clientX), true);
  });

  canvas.addEventListener("pointermove", function (e) {
    if (!state.isDragging || state.phase !== "placing") return;
    setMarkerValue(pointerToValue(e.clientX), true);
  });

  function stopDragging(e) {
    if (!state.isDragging) return;
    state.isDragging = false;
    if (canvas.releasePointerCapture) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
  }

  canvas.addEventListener("pointerup", stopDragging);
  canvas.addEventListener("pointercancel", stopDragging);

  nudgeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state.phase !== "placing") return;
      const delta = Number(btn.getAttribute("data-delta")) || 0;
      setMarkerValue(state.markerValue + delta, true);
    });
  });

  btnConfirm.addEventListener("click", confirmRescue);
  btnNext.addEventListener("click", nextOrFinish);

  btnHint.addEventListener("click", function () {
    if (state.phase !== "placing") return;
    state.hintActive = !state.hintActive;
    btnHint.setAttribute("aria-pressed", state.hintActive ? "true" : "false");
    if (state.hintActive) {
      playHintSound();
      const round = state.rounds[state.roundIndex];
      if (round.kind === "compare") {
        setFeedback(
          "💡 <strong>Dica Visual ativada!</strong> Observe as duas réguas subdivididas acima e abaixo da reta para comparar <strong>" +
          round.pair[0].label + "</strong> e <strong>" + round.pair[1].label + "</strong>.",
          "hint"
        );
      } else {
        setFeedback(
          "💡 <strong>Dica Visual ativada!</strong> Cada unidade inteira foi subdividida em <strong>" +
          round.hintDen + " partes iguais</strong> para facilitar a contagem na reta.",
          "hint"
        );
      }
    }
  });

  btnMute.addEventListener("click", function () {
    state.muted = !state.muted;
    saveMutePreference();
    updateMuteButton();
  });

  btnRestart.addEventListener("click", function () {
    startMatch(state.level);
  });

  btnPlayAgain.addEventListener("click", function () {
    startMatch(state.level);
  });

  btnNextLevel.addEventListener("click", function () {
    const next = LEVEL_CONFIG[state.level].nextLevel;
    if (next) startMatch(next);
  });

  levelButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const lvl = btn.getAttribute("data-level");
      if (lvl && LEVEL_CONFIG[lvl]) {
        startMatch(lvl);
      }
    });
  });

  window.addEventListener("keydown", function (e) {
    if (!summaryModal.hidden) return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "BUTTON")) return;

    if (state.phase === "placing") {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setMarkerValue(state.markerValue - (e.shiftKey ? 0.1 : 0.05), true);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setMarkerValue(state.markerValue + (e.shiftKey ? 0.1 : 0.05), true);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        confirmRescue();
      }
    } else if (state.phase === "resolved" && e.key === "Enter") {
      e.preventDefault();
      nextOrFinish();
    }
  });

  window.addEventListener("resize", setupHiDPICanvas);

  // ==========================================================================
  // Inicialização
  // ==========================================================================
  loadMutePreference();
  setupHiDPICanvas();
  updateBestScoreDisplay();
  startMatch("facil");
  window.requestAnimationFrame(renderFrame);
})();
