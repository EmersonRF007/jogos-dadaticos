// ============================================================================
// Afunda ou Flutua? (Densidade e Misturas) — 6º Ano EF (BNCC: EF06CI01 / EF06CI03)
// 100% Offline | Canvas HiDPI | Web Audio API | HubBridge
// ============================================================================
(function () {
  "use strict";

  const SLUG = "densidade-e-misturas";
  const TOTAL_ROUNDS = 6;
  const LOGICAL_WIDTH = 760;
  const LOGICAL_HEIGHT = 400;
  const MUTE_KEY = "densidade_e_misturas_muted";

  // Materiais do cotidiano com números limpos para d = m / V
  const OBJECTS = [
    { id: "cortica", name: "Cortiça", d: 0.25, samples: [{ m: 10, v: 40 }, { m: 5, v: 20 }], color: "#c28e5c", stroke: "#f3d5b5", pattern: "cork" },
    { id: "madeira", name: "Madeira", d: 0.6, samples: [{ m: 30, v: 50 }, { m: 24, v: 40 }], color: "#b45309", stroke: "#fde68a", pattern: "wood" },
    { id: "gelo", name: "Gelo", d: 0.9, samples: [{ m: 45, v: 50 }, { m: 18, v: 20 }], color: "#bae6fd", stroke: "#ffffff", pattern: "ice" },
    { id: "plastico", name: "Plástico", d: 1.2, samples: [{ m: 60, v: 50 }, { m: 36, v: 30 }], color: "#ec4899", stroke: "#fbcfe8", pattern: "solid" },
    { id: "aluminio", name: "Alumínio", d: 2.7, samples: [{ m: 54, v: 20 }, { m: 27, v: 10 }], color: "#94a3b8", stroke: "#f1f5f9", pattern: "metal" },
    { id: "ferro", name: "Ferro", d: 7.8, samples: [{ m: 78, v: 10 }, { m: 156, v: 20 }], color: "#475569", stroke: "#cbd5e1", pattern: "metal" }
  ];

  const LIQUIDS = {
    oleo: { id: "oleo", name: "Óleo", d: 0.8, top: "rgba(251, 191, 36, 0.72)", bot: "rgba(217, 119, 6, 0.82)", rim: "#fde68a" },
    agua: { id: "agua", name: "Água", d: 1.0, top: "rgba(56, 189, 248, 0.56)", bot: "rgba(3, 105, 161, 0.75)", rim: "#7dd3fc" },
    aguaSalgada: { id: "aguaSalgada", name: "Água salgada", d: 1.25, top: "rgba(45, 212, 191, 0.58)", bot: "rgba(15, 118, 110, 0.78)", rim: "#99f6e4" },
    mel: { id: "mel", name: "Mel", d: 1.4, top: "rgba(245, 158, 11, 0.82)", bot: "rgba(146, 64, 14, 0.9)", rim: "#fcd34d" }
  };

  const METHODS = [
    { id: "filtracao", name: "Filtração", desc: "Retém sólido insolúvel em filtro" },
    { id: "decantacao", name: "Decantação", desc: "Separa fases por diferença de densidade" },
    { id: "imantacao", name: "Imantação", desc: "Atrai metais ferrosos com um ímã" },
    { id: "evaporacao", name: "Evaporação", desc: "Evapora o líquido deixando o sólido dissolvido" },
    { id: "peneiracao", name: "Peneiração", desc: "Separa sólidos de tamanhos diferentes" }
  ];

  const METHOD_BY_ID = {};
  METHODS.forEach(function (m) { METHOD_BY_ID[m.id] = m; });

  const MIXTURE_BANK = {
    facil: [
      {
        name: "Água + Areia",
        type: "Heterogênea (sólido + líquido)",
        visual: "water_sand",
        desc: "Grãos de areia insolúveis misturados na água.",
        validSequences: [["filtracao"]],
        explain: "A areia não se dissolve na água. Passando a mistura por um papel-filtro (filtração), a areia fica retida e a água passa limpa."
      },
      {
        name: "Limalha de Ferro + Areia",
        type: "Heterogênea (sólido + sólido)",
        visual: "iron_sand",
        desc: "Pequenas partículas metálicas de ferro misturadas com areia.",
        validSequences: [["imantacao"]],
        explain: "O ferro é atraído por ímãs e a areia não. A imantação separa rapidamente os dois sólidos."
      },
      {
        name: "Água + Óleo",
        type: "Heterogênea (líquido + líquido)",
        visual: "water_oil",
        desc: "Dois líquidos que não se misturam: o óleo (menos denso) fica em cima.",
        validSequences: [["decantacao"]],
        explain: "Como água e óleo não se misturam e têm densidades diferentes, a decantação (em repouso ou funil) separa as duas fases."
      },
      {
        name: "Areia Fina + Pedregulhos",
        type: "Heterogênea (sólido + sólido)",
        visual: "sand_gravel",
        desc: "Mistura seca de grãos finos de areia com pedrinhas maiores.",
        validSequences: [["peneiracao"]],
        explain: "Como os sólidos têm tamanhos bem diferentes, a peneiração deixa a areia fina passar e retém os pedregulhos."
      },
      {
        name: "Pó de Café + Água Quente",
        type: "Heterogênea (sólido + líquido)",
        visual: "coffee_water",
        desc: "Borra sólida suspensa na bebida líquida.",
        validSequences: [["filtracao"]],
        explain: "O coador realiza uma filtração, retendo o pó sólido e deixando passar apenas a bebida."
      },
      {
        name: "Clipes de Ferro + Serragem",
        type: "Heterogênea (sólido + sólido)",
        visual: "iron_sand",
        desc: "Clipes metálicos misturados a lascas secas de madeira.",
        validSequences: [["imantacao"]],
        explain: "Usando um ímã (imantação), os clipes de ferro são puxados sem arrastar a serragem."
      }
    ],
    medio: [
      {
        name: "Água + Sal de Cozinha (Salina)",
        type: "Homogênea (solução)",
        visual: "salt_water",
        desc: "O sal está totalmente dissolvido na água formando uma única fase transparente.",
        validSequences: [["evaporacao"]],
        explain: "Como é uma mistura homogênea, o sal passa pelo filtro. Na evaporação, a água vira vapor e os cristais de sal permanecem no recipiente."
      },
      {
        name: "Água + Óleo de Cozinha",
        type: "Heterogênea (2 fases líquidas)",
        visual: "water_oil",
        desc: "Óleo (0,80 g/cm³) sobre água (1,00 g/cm³).",
        validSequences: [["decantacao"]],
        explain: "Líquidos imiscíveis de densidades diferentes são separados por decantação (usando funil de bromo/decantação)."
      },
      {
        name: "Farinha + Caroços de Feijão",
        type: "Heterogênea (sólidos de tamanhos distintos)",
        visual: "sand_gravel",
        desc: "Grãos grandes de feijão misturados à farinha fina.",
        validSequences: [["peneiracao"]],
        explain: "A peneiração aproveita a diferença de tamanho entre os grãos de feijão e a farinha."
      },
      {
        name: "Água Barrenta (Argila + Água)",
        type: "Heterogênea (sólido fino + líquido)",
        visual: "water_sand",
        desc: "Partículas sólidas insolúveis suspensas em água.",
        validSequences: [["filtracao"], ["decantacao"]],
        explain: "A filtração retém as partículas sólidas no filtro (a decantação também ajuda a assentar a argila no fundo antes de filtrar)."
      },
      {
        name: "Limalha de Ferro + Enxofre em Pó",
        type: "Heterogênea (sólido magnético + pó)",
        visual: "iron_sand",
        desc: "Pós finos de tamanhos parecidos, mas apenas o ferro é magnético.",
        validSequences: [["imantacao"]],
        explain: "Como os grãos têm tamanho parecido, a peneira não separa; a imantação atrai somente o ferro."
      },
      {
        name: "Água do Mar (para obter sal)",
        type: "Homogênea (água + sais dissolvidos)",
        visual: "salt_water",
        desc: "Mistura homogênea utilizada nas salinas sob ação do Sol e do vento.",
        validSequences: [["evaporacao"]],
        explain: "A evaporação da água sob o calor solar deixa o sal sólido cristalizado nas salinas."
      }
    ],
    dificil: [
      {
        name: "Água + Areia + Sal dissolvido",
        type: "Trifásica → 2 Etapas",
        visual: "water_sand_salt",
        desc: "A areia fica no fundo, enquanto o sal está dissolvido na água.",
        validSequences: [["filtracao", "evaporacao"], ["decantacao", "evaporacao"]],
        explain: "Etapa 1: Filtração (ou decantação) para separar a areia insolúvel. Etapa 2: Evaporação para separar o sal dissolvido da água."
      },
      {
        name: "Água + Óleo + Areia",
        type: "Heterogênea (3 fases) → 2 Etapas",
        visual: "water_oil_sand",
        desc: "Óleo no topo, água no meio e areia depositada no fundo.",
        validSequences: [["filtracao", "decantacao"], ["decantacao", "filtracao"]],
        explain: "Usa-se Filtração para reter a areia sólida e Decantação para separar o óleo da água por diferença de densidade."
      },
      {
        name: "Areia Fina + Pedregulhos + Limalha de Ferro",
        type: "Sólidos (3 componentes) → 2 Etapas",
        visual: "sand_gravel_iron",
        desc: "Mistura seca com grãos grandes, grãos finos e partículas magnéticas.",
        validSequences: [["imantacao", "peneiracao"], ["peneiracao", "imantacao"]],
        explain: "Usa-se Imantação para atrair a limalha de ferro e Peneiração para separar os pedregulhos da areia fina."
      },
      {
        name: "Água + Sal dissolvido + Limalha de Ferro",
        type: "Sólido magnético + Solução → 2 Etapas",
        visual: "water_salt_iron",
        desc: "Limalha de ferro no fundo e sal dissolvido na água.",
        validSequences: [["imantacao", "evaporacao"], ["filtracao", "evaporacao"]],
        explain: "Etapa 1: Imantação (ou filtração) retira a limalha de ferro. Etapa 2: Evaporação separa o sal dissolvido da água."
      },
      {
        name: "Óleo + Água + Pedregulhos",
        type: "Heterogênea (3 fases) → 2 Etapas",
        visual: "water_oil_sand",
        desc: "Pedregulhos grandes no fundo, água no meio e óleo na superfície.",
        validSequences: [["peneiracao", "decantacao"], ["filtracao", "decantacao"]],
        explain: "Etapa 1: Peneiração ou filtração para retirar os pedregulhos. Etapa 2: Decantação para separar o óleo da água."
      },
      {
        name: "Água + Pó de Café + Sal dissolvido",
        type: "Sólido insolúvel + Solução → 2 Etapas",
        visual: "water_sand_salt",
        desc: "Pó sólido insolúvel misturado em água com sal dissolvido.",
        validSequences: [["filtracao", "evaporacao"]],
        explain: "Etapa 1: Filtração retém o pó sólido. Etapa 2: Evaporação recupera o sal dissolvido na água."
      }
    ]
  };

  // Estado do jogo
  const state = {
    mode: "densidade", // "densidade" | "misturas"
    level: "facil",    // "facil" | "medio" | "dificil"
    rounds: [],
    roundIndex: 0,
    score: 0,
    hits: 0,
    streak: 0,
    phase: "choosing", // "choosing" | "animating" | "resolved" | "finished"
    selectedCalc: null,
    selectedDecision: null,
    selectedSteps: [], // para Misturas Difícil (2 etapas)
    muted: false,
    progressSaved: false,
    // Animação do Canvas
    animTime: 0,
    simProgress: 0,
    tanksAnim: [],
    mixAnimProgress: 0,
    particles: []
  };

  // Referências DOM
  const canvas = document.getElementById("lab-canvas");
  const ctx = canvas.getContext("2d");
  const hudRound = document.getElementById("hud-round");
  const hudScore = document.getElementById("hud-score");
  const hudHits = document.getElementById("hud-hits");
  const hudStreak = document.getElementById("hud-streak");
  const missionTag = document.getElementById("mission-tag");
  const missionText = document.getElementById("mission-text");
  const feedbackBox = document.getElementById("feedback-box");
  const dataCard = document.getElementById("data-card");
  const calcCard = document.getElementById("calc-card");
  const calcOptions = document.getElementById("calc-options");
  const decisionTitle = document.getElementById("decision-title");
  const decisionOptions = document.getElementById("decision-options");
  const btnRun = document.getElementById("btn-run");
  const btnNext = document.getElementById("btn-next");
  const btnMute = document.getElementById("btn-mute");
  const btnGuide = document.getElementById("btn-guide");
  const btnRestart = document.getElementById("btn-restart");
  const guidePanel = document.getElementById("guide-panel");
  const bestScoreDisplay = document.getElementById("best-score-display");
  const modeTabs = Array.from(document.querySelectorAll(".mode-tab"));
  const levelButtons = Array.from(document.querySelectorAll(".level-btn"));
  const descFacil = document.getElementById("desc-facil");
  const descMedio = document.getElementById("desc-medio");
  const descDificil = document.getElementById("desc-dificil");

  // Modal de resumo
  const summaryModal = document.getElementById("summary-modal");
  const summaryIcon = document.getElementById("summary-icon");
  const summaryTitle = document.getElementById("summary-title");
  const summarySubtitle = document.getElementById("summary-subtitle");
  const sumScore = document.getElementById("sum-score");
  const sumHits = document.getElementById("sum-hits");
  const sumMode = document.getElementById("sum-mode");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnSwitchMode = document.getElementById("btn-switch-mode");

  // ==========================================================================
  // Utilitários e Áudio Offline (Web Audio API)
  // ==========================================================================
  function fmt(num) {
    return (Math.round(num * 100) / 100).toFixed(2).replace(".", ",");
  }

  function shuffle(arr) {
    const c = arr.slice();
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = c[i];
      c[i] = c[j];
      c[j] = tmp;
    }
    return c;
  }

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
    if (audioCtx.state === "suspended") audioCtx.resume().catch(function () {});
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
    gain.gain.linearRampToValueAtTime(vol || 0.07, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playSplashSound() {
    playTone(340, 140, 0.22, "sine", 0.07, 0);
    playTone(480, 260, 0.14, "triangle", 0.04, 0.05);
  }

  function playSuccessSound() {
    playTone(523.25, 523.25, 0.1, "triangle", 0.08, 0);
    playTone(659.25, 659.25, 0.1, "triangle", 0.08, 0.08);
    playTone(783.99, 783.99, 0.18, "triangle", 0.09, 0.16);
  }

  function playErrorSound() {
    playTone(250, 170, 0.22, "sawtooth", 0.055, 0);
  }

  function playVictorySound() {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (n, idx) {
      playTone(n, n, 0.18, "triangle", 0.085, idx * 0.09);
    });
  }

  // ==========================================================================
  // Gerador de Rodadas (Tanque de Densidade e Separação de Misturas)
  // ==========================================================================
  function makeCalcChoices(correctD) {
    const distractors = [];
    const candidates = [
      correctD * 2,
      correctD / 2,
      correctD + 0.5,
      Math.max(0.2, correctD - 0.4),
      1 / Math.max(0.2, correctD),
      correctD + 1.0
    ];
    candidates.forEach(function (c) {
      const r = Math.round(c * 100) / 100;
      if (r > 0 && Math.abs(r - correctD) > 0.08 && distractors.indexOf(r) === -1) {
        distractors.push(r);
      }
    });
    return shuffle([correctD].concat(shuffle(distractors).slice(0, 3)));
  }

  function buildDensityRounds(level) {
    if (level === "facil") {
      const combos = shuffle([
        { objId: "cortica", liqId: "agua" },
        { objId: "madeira", liqId: "agua" },
        { objId: "gelo", liqId: "agua" },
        { objId: "plastico", liqId: "agua" },
        { objId: "aluminio", liqId: "agua" },
        { objId: "ferro", liqId: "agua" },
        { objId: "gelo", liqId: "oleo" },
        { objId: "plastico", liqId: "mel" }
      ]).slice(0, TOTAL_ROUNDS);

      return combos.map(function (c) {
        const obj = OBJECTS.find(function (o) { return o.id === c.objId; });
        const sample = obj.samples[Math.floor(Math.random() * obj.samples.length)];
        const liq = LIQUIDS[c.liqId];
        return {
          mode: "densidade",
          level: "facil",
          obj: obj,
          m: sample.m,
          v: sample.v,
          tanks: [liq],
          correctOutcome: obj.d < liq.d ? "flutua" : "afunda",
          prompt: "O bloco de " + obj.name + " vai afundar ou flutuar em " + liq.name + "?"
        };
      });
    }

    if (level === "medio") {
      const combos = shuffle([
        { objId: "cortica", liqId: "oleo" },
        { objId: "madeira", liqId: "oleo" },
        { objId: "gelo", liqId: "oleo" },
        { objId: "gelo", liqId: "agua" },
        { objId: "plastico", liqId: "agua" },
        { objId: "plastico", liqId: "aguaSalgada" },
        { objId: "plastico", liqId: "mel" },
        { objId: "aluminio", liqId: "mel" },
        { objId: "ferro", liqId: "aguaSalgada" }
      ]).slice(0, TOTAL_ROUNDS);

      return combos.map(function (c) {
        const obj = OBJECTS.find(function (o) { return o.id === c.objId; });
        const sample = obj.samples[Math.floor(Math.random() * obj.samples.length)];
        const liq = LIQUIDS[c.liqId];
        return {
          mode: "densidade",
          level: "medio",
          obj: obj,
          m: sample.m,
          v: sample.v,
          tanks: [liq],
          calcChoices: makeCalcChoices(obj.d),
          correctOutcome: obj.d < liq.d ? "flutua" : "afunda",
          prompt: "Calcule d = m/V para " + obj.name + " e preveja se afunda ou flutua em " + liq.name + "."
        };
      });
    }

    // Difícil: comparação em DOIS líquidos diferentes lado a lado
    const hardCombos = shuffle([
      { objId: "gelo", liqA: "oleo", liqB: "agua" },            // afunda em A (0,80), flutua em B (1,00)
      { objId: "plastico", liqA: "agua", liqB: "aguaSalgada" }, // afunda em A (1,00), flutua em B (1,25)
      { objId: "plastico", liqA: "mel", liqB: "oleo" },         // flutua em A (1,40), afunda em B (0,80)
      { objId: "madeira", liqA: "oleo", liqB: "agua" },         // flutua nos dois
      { objId: "aluminio", liqA: "aguaSalgada", liqB: "mel" },  // afunda nos dois
      { objId: "gelo", liqA: "aguaSalgada", liqB: "oleo" },     // flutua em A, afunda em B
      { objId: "plastico", liqA: "oleo", liqB: "mel" },         // afunda em A, flutua em B
      { objId: "cortica", liqA: "oleo", liqB: "mel" }           // flutua nos dois
    ]).slice(0, TOTAL_ROUNDS);

    return hardCombos.map(function (c) {
      const obj = OBJECTS.find(function (o) { return o.id === c.objId; });
      const sample = obj.samples[Math.floor(Math.random() * obj.samples.length)];
      const liqA = LIQUIDS[c.liqA];
      const liqB = LIQUIDS[c.liqB];
      const outA = obj.d < liqA.d ? "F" : "A";
      const outB = obj.d < liqB.d ? "F" : "A";
      return {
        mode: "densidade",
        level: "dificil",
        obj: obj,
        m: sample.m,
        v: sample.v,
        tanks: [liqA, liqB],
        correctOutcome: outA + outB, // "FF", "AA", "AF", "FA"
        prompt: "Compare " + obj.name + " nos dois líquidos: Tanque A (" + liqA.name + ") e Tanque B (" + liqB.name + ")."
      };
    });
  }

  function buildMixtureRounds(level) {
    const bank = MIXTURE_BANK[level] || MIXTURE_BANK.facil;
    return shuffle(bank).slice(0, TOTAL_ROUNDS).map(function (item) {
      return {
        mode: "misturas",
        level: level,
        mixture: item,
        stepsRequired: level === "dificil" ? 2 : 1,
        prompt: level === "dificil"
          ? "Selecione a sequência de 2 etapas para separar completamente: " + item.name + "."
          : "Qual método de separação é mais adequado para: " + item.name + "?"
      };
    });
  }

  // ==========================================================================
  // Canvas HiDPI e Animação
  // ==========================================================================
  function setupHiDPICanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnSplash(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * (0.15 + Math.random() * 0.7);
      const spd = 1.6 + Math.random() * 3.4;
      state.particles.push({
        x: x + (Math.random() - 0.5) * 30,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 1,
        decay: 0.025 + Math.random() * 0.02,
        size: 2.2 + Math.random() * 2.6,
        color: color
      });
    }
  }

  function updateParticles() {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life -= p.decay;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
  }

  function drawLabBackdrop() {
    const grad = ctx.createLinearGradient(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    grad.addColorStop(0, "#090e1a");
    grad.addColorStop(1, "#111e38");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Bancada inferior do laboratório
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, LOGICAL_HEIGHT - 44, LOGICAL_WIDTH, 44);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, LOGICAL_HEIGHT - 44);
    ctx.lineTo(LOGICAL_WIDTH, LOGICAL_HEIGHT - 44);
    ctx.stroke();
  }

  function drawObjectBlock(cx, cy, w, h, obj) {
    ctx.save();
    ctx.fillStyle = obj.color;
    ctx.strokeStyle = obj.stroke;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 8);
    ctx.fill();
    ctx.stroke();

    // Textura sutil conforme o material
    if (obj.pattern === "wood") {
      ctx.strokeStyle = "rgba(254, 243, 199, 0.28)";
      ctx.lineWidth = 1.4;
      for (let dy = -12; dy <= 12; dy += 8) {
        ctx.beginPath();
        ctx.moveTo(cx - w / 2 + 6, cy + dy);
        ctx.lineTo(cx + w / 2 - 6, cy + dy);
        ctx.stroke();
      }
    } else if (obj.pattern === "ice") {
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - w / 2 + 10, cy - h / 2 + 10);
      ctx.lineTo(cx - w / 2 + 22, cy - h / 2 + 10);
      ctx.moveTo(cx - w / 2 + 10, cy - h / 2 + 10);
      ctx.lineTo(cx - w / 2 + 10, cy - h / 2 + 22);
      ctx.stroke();
    }

    ctx.fillStyle = obj.id === "gelo" ? "#0f172a" : "#ffffff";
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(obj.name, cx, cy);
    ctx.restore();
  }

  function drawSingleTank(tx, ty, tw, th, liq, obj, animObj, tagLabel) {
    const surfaceY = ty + 54;
    const bottomY = ty + th - 14;
    const blockW = 74;
    const blockH = 44;

    ctx.save();

    // Título do tanque acima
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "800 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(tagLabel + liq.name + " (d = " + fmt(liq.d) + " g/cm³)", tx + tw / 2, ty - 14);

    // Vidro traseiro do tanque
    ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(tx, ty, tw, th, 12);
    ctx.fill();

    // Líquido preenchido com onda suave
    const liqGrad = ctx.createLinearGradient(0, surfaceY, 0, ty + th);
    liqGrad.addColorStop(0, liq.top);
    liqGrad.addColorStop(1, liq.bot);

    const waveAmp = animObj.splashWave * 5;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(tx + 2, ty + 2, tw - 4, th - 4, 10);
    ctx.clip();

    ctx.beginPath();
    ctx.moveTo(tx, surfaceY);
    for (let x = tx; x <= tx + tw; x += 12) {
      const w = Math.sin((x - tx) * 0.06 + state.animTime * 0.14) * (1.8 + waveAmp);
      ctx.lineTo(x, surfaceY + w);
    }
    ctx.lineTo(tx + tw, ty + th);
    ctx.lineTo(tx, ty + th);
    ctx.closePath();
    ctx.fillStyle = liqGrad;
    ctx.fill();

    // Linha luminosa da superfície
    ctx.strokeStyle = liq.rim;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = tx; x <= tx + tw; x += 12) {
      const w = Math.sin((x - tx) * 0.06 + state.animTime * 0.14) * (1.8 + waveAmp);
      if (x === tx) ctx.moveTo(x, surfaceY + w);
      else ctx.lineTo(x, surfaceY + w);
    }
    ctx.stroke();

    // Desenha o bloco (se já dentro ou caindo)
    drawObjectBlock(tx + tw / 2, animObj.y, blockW, blockH, obj);

    ctx.restore();

    // Se o bloco ainda está acima do tanque (antes de cair), desenha por cima da borda
    if (animObj.y < ty + 24) {
      drawObjectBlock(tx + tw / 2, animObj.y, blockW, blockH, obj);
    }

    // Marcações de volume no vidro
    ctx.strokeStyle = "rgba(226, 232, 240, 0.3)";
    ctx.lineWidth = 1.4;
    for (let y = surfaceY + 26; y < bottomY; y += 26) {
      ctx.beginPath();
      ctx.moveTo(tx + tw - 18, y);
      ctx.lineTo(tx + tw - 4, y);
      ctx.stroke();
    }

    // Contorno frontal do vidro
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(tx, ty, tw, th, 12);
    ctx.stroke();

    // Badge de resultado após resolver
    if (state.phase === "resolved") {
      const floats = obj.d < liq.d;
      ctx.fillStyle = floats ? "#22c55e" : "#f43f5e";
      ctx.font = "800 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(floats ? "▲ FLUTUA" : "▼ AFUNDA", tx + tw / 2, ty + th + 20);
    }

    ctx.restore();
  }

  function updateDensitySimulation(round) {
    if (state.phase !== "animating") return;

    let allSettled = true;
    round.tanks.forEach(function (liq, idx) {
      const a = state.tanksAnim[idx];
      if (!a) return;
      const surfaceY = a.surfaceY;
      const bottomY = a.bottomY;
      const floats = round.obj.d < liq.d;
      const subRatio = Math.min(0.88, Math.max(0.22, round.obj.d / liq.d));
      const targetY = floats ? surfaceY + (subRatio - 0.5) * 44 : bottomY - 22;

      // Gravidade até tocar a superfície
      if (!a.splashed) {
        a.vy += 0.62;
        a.y += a.vy;
        if (a.y >= surfaceY) {
          a.splashed = true;
          a.splashWave = 1;
          a.vy *= 0.35;
          playSplashSound();
          spawnSplash(a.cx, surfaceY, liq.rim, 14);
        }
        allSettled = false;
      } else {
        a.splashWave = Math.max(0, a.splashWave - 0.02);
        const diff = targetY - a.y;
        a.vy = a.vy * 0.84 + diff * (floats ? 0.09 : 0.06);
        a.y += a.vy;
        if (Math.abs(diff) > 1.2 || Math.abs(a.vy) > 0.4) {
          allSettled = false;
        } else {
          a.y = targetY;
          a.vy = 0;
        }
      }
    });

    if (allSettled) {
      finishDensityAnimation();
    }
  }

  function drawDensityScene(round) {
    if (!round || !round.tanks) return;
    if (round.tanks.length === 1) {
      const tw = 300;
      const th = 224;
      const tx = (LOGICAL_WIDTH - tw) / 2;
      const ty = 114;
      drawSingleTank(tx, ty, tw, th, round.tanks[0], round.obj, state.tanksAnim[0], "");
    } else {
      const tw = 264;
      const th = 220;
      const ty = 116;
      drawSingleTank(84, ty, tw, th, round.tanks[0], round.obj, state.tanksAnim[0], "Tanque A: ");
      drawSingleTank(412, ty, tw, th, round.tanks[1], round.obj, state.tanksAnim[1], "Tanque B: ");
    }
  }

  function drawMixtureScene(round) {
    if (!round || !round.mixture) return;
    const mix = round.mixture;
    const sep = state.phase === "resolved" ? 1 : state.mixAnimProgress;

    const bx = 250;
    const by = 112;
    const bw = 260;
    const bh = 220;

    ctx.save();

    // Título da mistura acima do béquer
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 17px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(mix.name, LOGICAL_WIDTH / 2, 46);
    ctx.fillStyle = "#c084fc";
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.fillText(mix.type, LOGICAL_WIDTH / 2, 70);

    // Béquer principal
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 14);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx + 2, by + 2, bw - 4, bh - 4, 12);
    ctx.clip();

    const v = mix.visual;

    // Desenho das fases dentro do béquer
    if (v === "water_oil" || v === "water_oil_sand") {
      // Água embaixo
      ctx.fillStyle = "rgba(56, 189, 248, 0.6)";
      ctx.fillRect(bx, by + 95, bw, bh - 95);
      // Óleo em cima (sobe/separa na animação)
      ctx.fillStyle = "rgba(251, 191, 36, 0.78)";
      ctx.fillRect(bx, by + 44 - sep * 18, bw, 50);
    } else if (v === "water_sand" || v === "water_sand_salt" || v === "coffee_water" || v === "salt_water" || v === "water_salt_iron") {
      const liqAlpha = v === "salt_water" ? Math.max(0.15, 0.62 - sep * 0.5) : 0.62;
      const liqColor = v === "coffee_water"
        ? "rgba(120, 53, 15, " + liqAlpha + ")"
        : "rgba(56, 189, 248, " + liqAlpha + ")";
      const liqTop = by + 54 + (v === "salt_water" ? sep * 110 : 0);
      ctx.fillStyle = liqColor;
      ctx.fillRect(bx, liqTop, bw, bh - (liqTop - by));

      // Vapor subindo na evaporação
      if ((v === "salt_water" || v === "water_sand_salt" || v === "water_salt_iron") && sep > 0.1) {
        ctx.strokeStyle = "rgba(226, 232, 240, " + (0.6 * sep) + ")";
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          const sx = bx + 52 + i * 52;
          const sy = by + 50 - ((state.animTime * 0.9 + i * 22) % 45);
          ctx.beginPath();
          ctx.moveTo(sx, sy + 18);
          ctx.quadraticCurveTo(sx + 8, sy + 9, sx, sy);
          ctx.stroke();
        }
      }
    }

    // Sólidos no fundo / suspensos
    if (v === "water_sand" || v === "water_oil_sand" || v === "water_sand_salt" || v === "coffee_water") {
      ctx.fillStyle = v === "coffee_water" ? "#451a03" : "#b45309";
      const sandY = by + bh - 34;
      ctx.fillRect(bx, sandY, bw, 34);
      for (let i = 0; i < 24; i++) {
        const px = bx + 16 + ((i * 37) % (bw - 32));
        const py = sandY - 4 + ((i * 19) % 28);
        ctx.fillStyle = v === "coffee_water" ? "#78350f" : "#fbbf24";
        ctx.beginPath();
        ctx.arc(px, py, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (v === "iron_sand" || v === "sand_gravel_iron" || v === "water_salt_iron") {
      // Base de areia se aplicável
      if (v !== "water_salt_iron") {
        ctx.fillStyle = "#b45309";
        ctx.fillRect(bx, by + bh - 54, bw, 54);
      }
      // Limalha de ferro (sobe em direção ao ímã se sep > 0)
      ctx.fillStyle = "#cbd5e1";
      for (let i = 0; i < 22; i++) {
        const px = bx + 24 + ((i * 29) % (bw - 48));
        const baseY = by + bh - 26 - ((i * 13) % 24);
        const py = baseY - sep * 125;
        ctx.fillRect(px, py, 5, 2.5);
      }
    }

    if (v === "sand_gravel" || v === "sand_gravel_iron") {
      ctx.fillStyle = "#b45309";
      ctx.fillRect(bx, by + bh - 56, bw, 56);
      // Pedregulhos maiores
      ctx.fillStyle = "#64748b";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 10; i++) {
        const px = bx + 26 + ((i * 47) % (bw - 52));
        const py = by + bh - 44 + ((i * 17) % 28) - sep * 32;
        ctx.beginPath();
        ctx.ellipse(px, py, 10, 7, (i % 3) * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    if (v === "salt_water" || v === "water_sand_salt" || v === "water_salt_iron") {
      // Cristais de sal no fundo (ficam mais visíveis após evaporação)
      ctx.fillStyle = "rgba(255, 255, 255, " + (0.35 + sep * 0.65) + ")";
      for (let i = 0; i < 18; i++) {
        const px = bx + 20 + ((i * 41) % (bw - 40));
        const py = by + bh - 12 - ((i * 7) % 10);
        ctx.fillRect(px, py, 4, 4);
      }
    }

    ctx.restore();

    // Contorno do béquer
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 14);
    ctx.stroke();

    // Ícone do método em ação quando separado
    if (sep > 0.1) {
      ctx.fillStyle = "#4ade80";
      ctx.font = "800 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      const label = state.phase === "resolved" ? "Separação simulada!" : "Separando mistura...";
      ctx.fillText(label, LOGICAL_WIDTH / 2, by + bh + 24);
    }

    ctx.restore();
  }

  function renderFrame() {
    state.animTime += 1;
    const round = state.rounds[state.roundIndex];

    if (state.mode === "densidade") {
      updateDensitySimulation(round);
    } else if (state.phase === "animating") {
      state.mixAnimProgress = Math.min(1, state.mixAnimProgress + 0.035);
      if (state.mixAnimProgress >= 1) {
        finishMixtureAnimation();
      }
    }

    updateParticles();
    drawLabBackdrop();

    if (state.mode === "densidade") {
      drawDensityScene(round);
    } else {
      drawMixtureScene(round);
    }

    // Partículas (gotas / faíscas)
    ctx.save();
    state.particles.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    window.requestAnimationFrame(renderFrame);
  }

  // ==========================================================================
  // Interface, Controles e Avaliação
  // ==========================================================================
  function setFeedback(html, variant) {
    feedbackBox.className = "feedback-box";
    if (variant === "good") feedbackBox.classList.add("is-good");
    if (variant === "bad") feedbackBox.classList.add("is-bad");
    feedbackBox.innerHTML = html;
  }

  function updateHUD() {
    const shownRound = Math.min(state.roundIndex + 1, TOTAL_ROUNDS);
    hudRound.textContent = shownRound + " / " + TOTAL_ROUNDS;
    hudScore.textContent = String(state.score);
    hudHits.textContent = String(state.hits);
    hudStreak.textContent = state.streak + "🔥";
  }

  function updateBestScoreDisplay() {
    if (!window.HubBridge) {
      bestScoreDisplay.textContent = "—";
      return;
    }
    const prog = window.HubBridge.getProgresso(SLUG);
    bestScoreDisplay.textContent = prog && typeof prog.melhorPontuacao === "number"
      ? prog.melhorPontuacao + " pts"
      : "—";
  }

  function updateLevelDescriptions() {
    if (state.mode === "densidade") {
      descFacil.textContent = "Previsão intuitiva com densidades visíveis";
      descMedio.textContent = "Cálculo de d = m/V com números limpos";
      descDificil.textContent = "Comparação em dois líquidos diferentes";
    } else {
      descFacil.textContent = "Misturas heterogêneas simples (1 etapa)";
      descMedio.textContent = "Misturas homogêneas e heterogêneas";
      descDificil.textContent = "Separação completa em 2 etapas";
    }
  }

  function updateRunButtonState() {
    const round = state.rounds[state.roundIndex];
    if (!round || state.phase !== "choosing") {
      btnRun.disabled = true;
      return;
    }
    if (state.mode === "densidade") {
      if (state.level === "medio") {
        btnRun.disabled = !(state.selectedCalc !== null && state.selectedDecision !== null);
      } else {
        btnRun.disabled = state.selectedDecision === null;
      }
    } else {
      if (state.level === "dificil") {
        btnRun.disabled = state.selectedSteps.length < 2;
      } else {
        btnRun.disabled = state.selectedDecision === null;
      }
    }
  }

  function renderControlsForRound(round) {
    calcOptions.innerHTML = "";
    decisionOptions.innerHTML = "";

    if (state.mode === "densidade") {
      const showObjD = state.level === "facil";
      const liqText = round.tanks.length === 1
        ? round.tanks[0].name + " (" + fmt(round.tanks[0].d) + " g/cm³)"
        : "A: " + round.tanks[0].name + " (" + fmt(round.tanks[0].d) + ") | B: " + round.tanks[1].name + " (" + fmt(round.tanks[1].d) + ")";

      dataCard.innerHTML =
        '<span class="data-title">Dados do Experimento</span>' +
        '<div class="data-grid">' +
        '<div class="metric-box"><span>Objeto</span><strong>' + round.obj.name + "</strong></div>" +
        '<div class="metric-box accent"><span>Densidade (d)</span><strong>' + (showObjD ? fmt(round.obj.d) + " g/cm³" : "d = m / V = ?") + "</strong></div>" +
        '<div class="metric-box"><span>Massa (m)</span><strong>' + round.m + " g</strong></div>" +
        '<div class="metric-box"><span>Volume (V)</span><strong>' + round.v + " cm³</strong></div>" +
        "</div>" +
        '<div style="margin-top:8px;font-size:0.84rem;color:var(--muted);"><strong>Líquido(s):</strong> ' + liqText + "</div>";

      // Passo 1 no Médio: escolher d = m/V
      if (state.level === "medio") {
        calcCard.hidden = false;
        round.calcChoices.forEach(function (val) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "choice-btn";
          btn.textContent = fmt(val) + " g/cm³";
          btn.setAttribute("data-val", String(val));
          btn.addEventListener("click", function () {
            if (state.phase !== "choosing") return;
            state.selectedCalc = val;
            Array.from(calcOptions.children).forEach(function (b) {
              b.classList.toggle("selected", b === btn);
            });
            updateRunButtonState();
          });
          calcOptions.appendChild(btn);
        });
        decisionTitle.textContent = "2. O objeto vai afundar ou flutuar?";
      } else {
        calcCard.hidden = true;
        decisionTitle.textContent = state.level === "dificil"
          ? "Preveja o comportamento nos dois tanques:"
          : "O objeto vai afundar ou flutuar?";
      }

      // Opções de previsão
      decisionOptions.className = state.level === "dificil" ? "choice-grid" : "choice-grid cols-2";
      const opts = state.level === "dificil"
        ? [
            { id: "FF", title: "Flutua nos dois", sub: "Flutua em A e flutua em B" },
            { id: "AA", title: "Afunda nos dois", sub: "Afunda em A e afunda em B" },
            { id: "AF", title: "Afunda em A • Flutua em B", sub: "Mais denso que A e menos que B" },
            { id: "FA", title: "Flutua em A • Afunda em B", sub: "Menos denso que A e mais que B" }
          ]
        : [
            { id: "flutua", title: "▲ Flutua", sub: "d_objeto < d_líquido" },
            { id: "afunda", title: "▼ Afunda", sub: "d_objeto > d_líquido" }
          ];

      opts.forEach(function (o) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.setAttribute("data-id", o.id);
        btn.innerHTML = "<span>" + o.title + "</span><small>" + o.sub + "</small>";
        btn.addEventListener("click", function () {
          if (state.phase !== "choosing") return;
          state.selectedDecision = o.id;
          Array.from(decisionOptions.children).forEach(function (b) {
            b.classList.toggle("selected", b === btn);
          });
          updateRunButtonState();
        });
        decisionOptions.appendChild(btn);
      });

      btnRun.textContent = round.tanks.length === 2 ? "💧 Soltar nos Dois Tanques" : "💧 Soltar no Tanque";
      return;
    }

    // Modo 2: Separação de Misturas
    calcCard.hidden = true;
    const mix = round.mixture;
    dataCard.innerHTML =
      '<span class="data-title">Amostra do Laboratório</span>' +
      '<div class="mixture-summary">' +
      '<span class="mixture-name">' + mix.name + "</span>" +
      '<span class="mixture-badge">' + mix.type + "</span>" +
      '<p class="mixture-desc">' + mix.desc + "</p>" +
      "</div>";

    decisionTitle.textContent = state.level === "dificil"
      ? "Escolha 2 métodos na ordem de separação:"
      : "Escolha o método de separação ideal:";

    decisionOptions.className = "choice-grid";

    if (state.level === "dificil") {
      const seqBar = document.createElement("div");
      seqBar.className = "step-sequence-bar";
      seqBar.id = "seq-bar";
      seqBar.innerHTML =
        '<div class="step-slot" id="slot-1">Etapa 1: —</div>' +
        '<div class="step-slot" id="slot-2">Etapa 2: —</div>';
      decisionOptions.appendChild(seqBar);
    }

    METHODS.forEach(function (m) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.setAttribute("data-id", m.id);
      btn.innerHTML = "<span>" + m.name + "</span><small>" + m.desc + "</small>";
      btn.addEventListener("click", function () {
        if (state.phase !== "choosing") return;
        if (state.level === "dificil") {
          const idx = state.selectedSteps.indexOf(m.id);
          if (idx !== -1) {
            state.selectedSteps.splice(idx, 1);
          } else if (state.selectedSteps.length < 2) {
            state.selectedSteps.push(m.id);
          } else {
            state.selectedSteps[1] = m.id;
          }
          refreshSequenceSlots();
        } else {
          state.selectedDecision = m.id;
          Array.from(decisionOptions.querySelectorAll(".choice-btn")).forEach(function (b) {
            b.classList.toggle("selected", b === btn);
          });
        }
        updateRunButtonState();
      });
      decisionOptions.appendChild(btn);
    });

    btnRun.textContent = "⚗️ Executar Separação";
  }

  function refreshSequenceSlots() {
    const s1 = document.getElementById("slot-1");
    const s2 = document.getElementById("slot-2");
    if (s1) {
      s1.textContent = state.selectedSteps[0]
        ? "1ª: " + METHOD_BY_ID[state.selectedSteps[0]].name
        : "Etapa 1: —";
      s1.classList.toggle("filled", Boolean(state.selectedSteps[0]));
    }
    if (s2) {
      s2.textContent = state.selectedSteps[1]
        ? "2ª: " + METHOD_BY_ID[state.selectedSteps[1]].name
        : "Etapa 2: —";
      s2.classList.toggle("filled", Boolean(state.selectedSteps[1]));
    }
    Array.from(decisionOptions.querySelectorAll(".choice-btn")).forEach(function (b) {
      const id = b.getAttribute("data-id");
      b.classList.toggle("selected", state.selectedSteps.indexOf(id) !== -1);
    });
  }

  function loadRound() {
    const round = state.rounds[state.roundIndex];
    state.phase = "choosing";
    state.selectedCalc = null;
    state.selectedDecision = null;
    state.selectedSteps = [];
    state.mixAnimProgress = 0;

    // Inicializa posição dos blocos acima dos tanques
    if (state.mode === "densidade") {
      if (round.tanks.length === 1) {
        state.tanksAnim = [{ cx: LOGICAL_WIDTH / 2, y: 66, vy: 0, surfaceY: 168, bottomY: 324, splashed: false, splashWave: 0 }];
      } else {
        state.tanksAnim = [
          { cx: 84 + 132, y: 68, vy: 0, surfaceY: 170, bottomY: 322, splashed: false, splashWave: 0 },
          { cx: 412 + 132, y: 68, vy: 0, surfaceY: 170, bottomY: 322, splashed: false, splashWave: 0 }
        ];
      }
    }

    missionTag.textContent = "EXPERIMENTO " + (state.roundIndex + 1) + " • " + state.level.toUpperCase();
    missionText.textContent = round.prompt;

    btnRun.hidden = false;
    btnNext.hidden = true;
    renderControlsForRound(round);
    updateRunButtonState();
    updateHUD();

    setFeedback(
      state.mode === "densidade"
        ? "Selecione sua resposta ao lado e clique em <strong>" + btnRun.textContent + "</strong> para observar a simulação."
        : "Escolha o método de separação adequado e clique em <strong>Executar Separação</strong>.",
      ""
    );
  }

  function runExperiment() {
    if (state.phase !== "choosing") return;
    state.phase = "animating";
    btnRun.disabled = true;

    Array.from(calcOptions.querySelectorAll("button")).forEach(function (b) { b.disabled = true; });
    Array.from(decisionOptions.querySelectorAll("button")).forEach(function (b) { b.disabled = true; });

    if (state.mode === "misturas") {
      playSplashSound();
    }
  }

  function finishDensityAnimation() {
    const round = state.rounds[state.roundIndex];
    state.phase = "resolved";

    const calcOk = state.level !== "medio" || Math.abs(state.selectedCalc - round.obj.d) < 0.01;
    const predOk = state.selectedDecision === round.correctOutcome;
    const allOk = calcOk && predOk;

    if (allOk) {
      state.hits += 1;
      state.streak += 1;
      state.score += state.level === "dificil" ? 150 : state.level === "medio" ? 130 : 100;
      playSuccessSound();
    } else {
      state.streak = 0;
      playErrorSound();
    }

    // Marca botões corretos/errados
    if (state.level === "medio") {
      Array.from(calcOptions.querySelectorAll("button")).forEach(function (b) {
        const v = Number(b.getAttribute("data-val"));
        if (Math.abs(v - round.obj.d) < 0.01) b.classList.add("correct");
        else if (Math.abs(v - state.selectedCalc) < 0.01) b.classList.add("wrong");
      });
    }
    Array.from(decisionOptions.querySelectorAll("button")).forEach(function (b) {
      const id = b.getAttribute("data-id");
      if (id === round.correctOutcome) b.classList.add("correct");
      else if (id === state.selectedDecision) b.classList.add("wrong");
    });

    // Explicação pedagógica curta comparando d_objeto vs d_líquido
    let explanation = "";
    const dObjStr = fmt(round.obj.d) + " g/cm³";
    if (round.tanks.length === 1) {
      const liq = round.tanks[0];
      const floats = round.obj.d < liq.d;
      explanation =
        "<strong>" + round.obj.name + "</strong> tem d = " + round.m + " ÷ " + round.v + " = <strong>" + dObjStr +
        "</strong>, enquanto <strong>" + liq.name + "</strong> tem d = <strong>" + fmt(liq.d) + " g/cm³</strong>. " +
        "Como " + fmt(round.obj.d) + (floats ? " < " : " > ") + fmt(liq.d) +
        " (d<sub>obj</sub> " + (floats ? "<" : ">") + " d<sub>líq</sub>), o objeto <strong>" + (floats ? "flutua" : "afunda") + "</strong>.";
    } else {
      const lA = round.tanks[0];
      const lB = round.tanks[1];
      const resA = round.obj.d < lA.d ? "flutua" : "afunda";
      const resB = round.obj.d < lB.d ? "flutua" : "afunda";
      explanation =
        "<strong>" + round.obj.name + "</strong> tem d = " + round.m + " ÷ " + round.v + " = <strong>" + dObjStr + "</strong>. " +
        "No Tanque A (" + lA.name + ", " + fmt(lA.d) + "), ele <strong>" + resA + "</strong>; " +
        "no Tanque B (" + lB.name + ", " + fmt(lB.d) + "), ele <strong>" + resB + "</strong>.";
    }

    setFeedback(
      (allOk ? "✅ <strong>Excelente previsão!</strong> " : "❌ <strong>Observe a simulação:</strong> ") + explanation,
      allOk ? "good" : "bad"
    );

    updateHUD();
    btnRun.hidden = true;
    btnNext.hidden = false;
    btnNext.textContent = state.roundIndex === TOTAL_ROUNDS - 1 ? "Ver Resultado Final →" : "Próximo Experimento →";
  }

  function finishMixtureAnimation() {
    const round = state.rounds[state.roundIndex];
    const mix = round.mixture;
    state.phase = "resolved";

    const chosenSeq = state.level === "dificil" ? state.selectedSteps : [state.selectedDecision];
    const isCorrect = mix.validSequences.some(function (seq) {
      if (seq.length !== chosenSeq.length) return false;
      for (let i = 0; i < seq.length; i++) {
        if (seq[i] !== chosenSeq[i]) return false;
      }
      return true;
    });

    if (isCorrect) {
      state.hits += 1;
      state.streak += 1;
      state.score += state.level === "dificil" ? 150 : state.level === "medio" ? 130 : 100;
      playSuccessSound();
    } else {
      state.streak = 0;
      playErrorSound();
    }

    const bestSeq = mix.validSequences[0];
    Array.from(decisionOptions.querySelectorAll(".choice-btn")).forEach(function (b) {
      const id = b.getAttribute("data-id");
      if (bestSeq.indexOf(id) !== -1) b.classList.add("correct");
      else if (chosenSeq.indexOf(id) !== -1 && !isCorrect) b.classList.add("wrong");
    });

    const seqText = bestSeq.map(function (id) { return METHOD_BY_ID[id].name; }).join(" → ");
    setFeedback(
      (isCorrect
        ? "✅ <strong>Separação correta (" + seqText + ")!</strong> "
        : "❌ <strong>Método indicado: " + seqText + ".</strong> ") + mix.explain,
      isCorrect ? "good" : "bad"
    );

    updateHUD();
    btnRun.hidden = true;
    btnNext.hidden = false;
    btnNext.textContent = state.roundIndex === TOTAL_ROUNDS - 1 ? "Ver Resultado Final →" : "Próximo Experimento →";
  }

  function nextOrFinish() {
    if (state.roundIndex < TOTAL_ROUNDS - 1) {
      state.roundIndex += 1;
      loadRound();
      return;
    }

    state.phase = "finished";
    playVictorySound();

    if (!state.progressSaved && window.HubBridge) {
      window.HubBridge.registrarProgresso(SLUG, {
        pontuacao: state.score,
        acertos: state.hits
      });
      state.progressSaved = true;
      updateBestScoreDisplay();
    }

    const modeName = state.mode === "densidade" ? "Densidade" : "Misturas";
    summaryIcon.textContent = state.hits === TOTAL_ROUNDS ? "🏆" : "🧪";
    summaryTitle.textContent = "Laboratório Concluído!";
    summarySubtitle.textContent =
      "Você completou todos os " + TOTAL_ROUNDS + " experimentos do modo " + modeName + " (nível " + state.level + ").";
    sumScore.textContent = state.score + " pts";
    sumHits.textContent = state.hits + " / " + TOTAL_ROUNDS;
    sumMode.textContent = modeName;
    btnSwitchMode.textContent = state.mode === "densidade" ? "Ir para Misturas →" : "Ir para Densidade →";
    summaryModal.hidden = false;
  }

  function startMatch(mode, level) {
    state.mode = mode || state.mode;
    state.level = level || state.level;
    state.rounds = state.mode === "densidade"
      ? buildDensityRounds(state.level)
      : buildMixtureRounds(state.level);
    state.roundIndex = 0;
    state.score = 0;
    state.hits = 0;
    state.streak = 0;
    state.particles = [];
    state.progressSaved = false;

    modeTabs.forEach(function (tab) {
      const active = tab.getAttribute("data-mode") === state.mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    levelButtons.forEach(function (btn) {
      const active = btn.getAttribute("data-level") === state.level;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    updateLevelDescriptions();
    summaryModal.hidden = true;
    loadRound();
  }

  // ==========================================================================
  // Eventos
  // ==========================================================================
  modeTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const m = tab.getAttribute("data-mode");
      if (m) startMatch(m, state.level);
    });
  });

  levelButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const lvl = btn.getAttribute("data-level");
      if (lvl) startMatch(state.mode, lvl);
    });
  });

  btnRun.addEventListener("click", runExperiment);
  btnNext.addEventListener("click", nextOrFinish);

  btnMute.addEventListener("click", function () {
    state.muted = !state.muted;
    saveMutePreference();
    updateMuteButton();
  });

  btnGuide.addEventListener("click", function () {
    const isHidden = guidePanel.hidden;
    guidePanel.hidden = !isHidden;
    btnGuide.setAttribute("aria-expanded", isHidden ? "true" : "false");
  });

  btnRestart.addEventListener("click", function () {
    startMatch(state.mode, state.level);
  });

  btnPlayAgain.addEventListener("click", function () {
    startMatch(state.mode, state.level);
  });

  btnSwitchMode.addEventListener("click", function () {
    const nextMode = state.mode === "densidade" ? "misturas" : "densidade";
    startMatch(nextMode, state.level);
  });

  window.addEventListener("resize", setupHiDPICanvas);

  // ==========================================================================
  // Inicialização
  // ==========================================================================
  loadMutePreference();
  setupHiDPICanvas();
  updateBestScoreDisplay();
  startMatch("densidade", "facil");
  window.requestAnimationFrame(renderFrame);
})();
