// ============================================================================
// Estúdio de Ondas e Som — 9º Ano EF (BNCC: EF09CI06 / EF09CI07)
// 100% offline • Canvas HiDPI • Web Audio API (mutado por padrão) • HubBridge
// ============================================================================
(function () {
  "use strict";

  const SLUG = "estudio-ondas-som";
  const LOGICAL_WIDTH = 940;
  const LOGICAL_HEIGHT = 350;

  function fmt(n, decimals) {
    const d = typeof decimals === "number" ? decimals : 2;
    const rounded = Math.round(n * Math.pow(10, d)) / Math.pow(10, d);
    if (Number.isInteger(rounded)) return String(rounded);
    return String(rounded).replace(".", ",");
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

  // ==========================================================================
  // Espectro Eletromagnético (7 faixas ordenadas de menor para maior f)
  // ==========================================================================
  const EM_BANDS = [
    {
      id: "radio", name: "Rádio", color: "#dc2626", demoF: 1,
      desc: "Maior comprimento de onda (de metros a quilômetros) e menor frequência. Usadas em emissoras AM/FM, TV aberta e comunicação de longa distância."
    },
    {
      id: "micro", name: "Micro-ondas", color: "#ea580c", demoF: 2,
      desc: "Frequência maior que rádio. Presentes em redes Wi-Fi, telefonia celular, radares meteorológicos e fornos de micro-ondas (agitam moléculas de água)."
    },
    {
      id: "iv", name: "Infravermelho", color: "#d97706", demoF: 3,
      desc: "Radiação térmica emitida por corpos aquecidos. Usada em controles remotos, câmeras termográficas (visão noturna) e sensores de presença."
    },
    {
      id: "visivel", name: "Luz Visível", color: "#16a34a", demoF: 4,
      desc: "Única faixa detectada pelo olho humano (do vermelho ao violeta). Essencial para a visão, fotossíntese e transmissão de dados em fibra óptica."
    },
    {
      id: "uv", name: "Ultravioleta", color: "#0891b2", demoF: 5,
      desc: "Frequência superior à luz violeta. Estimula produção de vitamina D, mas em excesso causa queimaduras; usada também na esterilização de água e instrumentos."
    },
    {
      id: "raiosx", name: "Raios X", color: "#4f46e5", demoF: 7,
      desc: "Alta frequência e grande poder de penetração em tecidos moles, sendo absorvidos pelos ossos. Amplamente aplicados em radiografias médicas e inspeção de bagagens."
    },
    {
      id: "gama", name: "Raios Gama", color: "#9333ea", demoF: 8,
      desc: "Menor comprimento de onda e maior frequência/energia do espectro. Emitidos em processos nucleares e usados na radioterapia e esterilização hospitalar."
    }
  ];

  // ==========================================================================
  // Banco de Missões — MODO 2 (3 níveis, 6 missões por nível)
  // ==========================================================================
  const MISSIONS = {
    facil: [
      {
        kind: "wave", targetF: 2, targetA: 4, v: 16,
        prompt: "Reproduza um som GRAVE e FORTE ajustando o osciloscópio até coincidir com a Onda-Alvo tracejada!",
        context: "Som grave = frequência baixa (poucos ciclos na tela); som forte = amplitude grande (cristas altas).",
        hint: "Conte quantos ciclos cabem na tela (f = 2 Hz) e observe a altura da crista (A = 4 u).",
        steps: [
          "A altura do som (grave vs. agudo) depende da <strong>frequência f</strong>: aqui <code>f = 2 Hz</code> (onda mais espaçada).",
          "A intensidade (fraco vs. forte) depende da <strong>amplitude A</strong>: aqui <code>A = 4 u</code> (cristas altas)."
        ]
      },
      {
        kind: "wave", targetF: 6, targetA: 2, v: 24,
        prompt: "Ajuste o osciloscópio para reproduzir a Onda-Alvo: um som AGUDO e FRACO!",
        context: "Som agudo tem alta frequência (muitas cristas próximas); som fraco tem baixa amplitude.",
        hint: "Aumente a frequência para f = 6 Hz e reduza a amplitude para A = 2 u.",
        steps: [
          "Som agudo → <strong>alta frequência</strong> (<code>f = 6 Hz</code>).",
          "Som fraco → <strong>baixa amplitude</strong> (<code>A = 2 u</code>)."
        ]
      },
      {
        kind: "wave", targetF: 5, targetA: 5, v: 20,
        prompt: "Reproduza a Onda-Alvo: um som AGUDO e muito FORTE!",
        context: "Observe a linha de crista máxima no topo do osciloscópio.",
        hint: "Defina f = 5 Hz e a amplitude máxima A = 5 u.",
        steps: [
          "Frequência <code>f = 5 Hz</code> (som agudo) e amplitude máxima <code>A = 5 u</code> (som muito forte)."
        ]
      },
      {
        kind: "wave", targetF: 1, targetA: 3, v: 12,
        prompt: "Reproduza o som mais GRAVE do estúdio com intensidade moderada!",
        context: "Apenas 1 ciclo completo ocupa toda a largura do osciloscópio.",
        hint: "Ajuste f = 1 Hz e A = 3 u.",
        steps: [
          "Com <code>f = 1 Hz</code>, o comprimento de onda λ é máximo (som bem grave) e <code>A = 3 u</code> dá intensidade moderada."
        ]
      },
      {
        kind: "wave", targetF: 4, targetA: 1, v: 16,
        prompt: "Reproduza a Onda-Alvo: um som de altura MÉDIA e muito FRACO (sussurro)!",
        context: "A frequência fica no meio da escala, mas a amplitude é a menor possível.",
        hint: "Use f = 4 Hz e A = 1 u.",
        steps: [
          "<code>f = 4 Hz</code> (altura média) e <code>A = 1 u</code> (baixa energia/intensidade)."
        ]
      },
      {
        kind: "wave", targetF: 3, targetA: 4, v: 24,
        prompt: "Alinhe a onda ciano à Onda-Alvo tracejada observando tanto o espaçamento quanto a altura das cristas.",
        context: "Se quiser, ligue o botão Áudio no topo para comparar o som grave/agudo ao vivo!",
        hint: "Ajuste f = 3 Hz e A = 4 u.",
        steps: [
          "<code>f = 3 Hz</code> e <code>A = 4 u</code> reproduzem exatamente a onda-alvo."
        ]
      }
    ],
    medio: [
      {
        kind: "calc", demoF: 4, demoA: 3, demoV: 20,
        formula: "λ = v / f", unit: "m", answer: 2,
        prompt: "Uma onda sonora se propaga no ar a v = 340 m/s com frequência f = 170 Hz. Qual é o comprimento de onda λ?",
        context: "Use a equação fundamental da ondulatória: v = λ · f.",
        hint: "Isole λ: λ = v / f = 340 / 170.",
        steps: [
          "Equação fundamental: <code>v = λ · f</code> → <code>λ = v / f</code>.",
          "Substituindo: <code>λ = 340 / 170 = 2 m</code>."
        ]
      },
      {
        kind: "calc", demoF: 6, demoA: 3, demoV: 24,
        formula: "λ = v / f", unit: "m", answer: 4,
        prompt: "Em uma corda, uma onda viaja com velocidade v = 24 m/s e frequência f = 6 Hz. Calcule o comprimento de onda λ.",
        context: "Observe que λ é a distância entre duas cristas consecutivas.",
        hint: "Divida v por f: λ = 24 / 6.",
        steps: [
          "<code>λ = v / f = 24 / 6 = 4 m</code>."
        ]
      },
      {
        kind: "calc", demoF: 5, demoA: 4, demoV: 20,
        formula: "v = λ · f", unit: "m/s", answer: 20,
        prompt: "Uma onda possui comprimento de onda λ = 4 m e frequência f = 5 Hz. Qual é a sua velocidade de propagação v?",
        context: "Aplique diretamente v = λ · f.",
        hint: "Multiplique λ × f: 4 × 5.",
        steps: [
          "<code>v = λ · f = 4 × 5 = 20 m/s</code>."
        ]
      },
      {
        kind: "calc", demoF: 8, demoA: 3, demoV: 32,
        formula: "f = v / λ", unit: "Hz", answer: 12,
        prompt: "Uma onda propaga-se a v = 30 m/s com comprimento de onda λ = 2,5 m. Qual é a sua frequência f?",
        context: "Resultado inteiro exato isolando f = v / λ.",
        hint: "Calcule f = 30 ÷ 2,5 (dica: 300 ÷ 25).",
        steps: [
          "Isolando f em <code>v = λ · f</code>: <code>f = v / λ</code>.",
          "<code>f = 30 / 2,5 = 12 Hz</code>."
        ]
      },
      {
        kind: "calc", demoF: 4, demoA: 4, demoV: 16,
        formula: "λ = v / f", unit: "m", answer: 2.5,
        prompt: "Uma onda na água viaja a v = 10 m/s com frequência f = 4 Hz. Determine o comprimento de onda λ (pode ser decimal).",
        context: "Use vírgula ou ponto para resposta decimal exata.",
        hint: "λ = 10 ÷ 4 = 2,5 m.",
        steps: [
          "<code>λ = v / f = 10 / 4 = 2,5 m</code>."
        ]
      },
      {
        kind: "calc", demoF: 5, demoA: 3, demoV: 36,
        formula: "v = λ · f", unit: "m/s", answer: 1500,
        prompt: "Um sonar emite som na água com frequência f = 500 Hz e comprimento de onda λ = 3 m. Qual a velocidade v do som na água?",
        context: "O som viaja bem mais rápido na água do que no ar!",
        hint: "Multiplique 3 × 500.",
        steps: [
          "<code>v = λ · f = 3 × 500 = 1500 m/s</code>."
        ]
      }
    ],
    dificil: [
      {
        kind: "quiz", bandId: "micro",
        prompt: "Qual faixa do espectro eletromagnético é usada em redes Wi-Fi, celulares e fornos que aquecem alimentos?",
        context: "Relacione aplicações tecnológicas do cotidiano às faixas do espectro (BNCC EF09CI06).",
        correct: "Micro-ondas",
        options: ["Ondas de Rádio", "Micro-ondas", "Raios X", "Ultravioleta"],
        hint: "Fica logo acima das ondas de rádio no espectro e interage fortemente com moléculas de água.",
        steps: [
          "As <strong>micro-ondas</strong> operam na faixa ideal para comunicações sem fio (Wi-Fi, 4G/5G) e aquecimento dielétrico em fornos."
        ]
      },
      {
        kind: "quiz", bandId: "iv",
        prompt: "Controles remotos de TV e câmeras de visão noturna (termografia) utilizam principalmente qual radiação?",
        context: "Todos os corpos quentes emitem essa radiação térmica.",
        correct: "Infravermelho",
        options: ["Infravermelho", "Ultravioleta", "Raios Gama", "Raios X"],
        hint: "Tem frequência imediatamente abaixo da luz vermelha visível.",
        steps: [
          "O <strong>infravermelho</strong> está associado à radiação térmica (calor) e é usado em controles remotos e sensores térmicos."
        ]
      },
      {
        kind: "quiz", bandId: "raiosx",
        prompt: "Qual radiação eletromagnética atravessa tecidos moles mas é absorvida pelos ossos, permitindo radiografias médicas?",
        context: "Aplicação médica clássica da física ondulatória (BNCC EF09CI06).",
        correct: "Raios X",
        options: ["Infravermelho", "Micro-ondas", "Raios X", "Ondas de Rádio"],
        hint: "É uma radiação ionizante de alta frequência usada em hospitais e aeroportos.",
        steps: [
          "Os <strong>Raios X</strong> possuem alta frequência e energia suficiente para atravessar músculos e revelar fraturas ósseas."
        ]
      },
      {
        kind: "quiz", bandId: "gama",
        prompt: "Qual é a ordem CORRETA de aumento da frequência (da menor para a maior energia) no espectro eletromagnético?",
        context: "Lembre-se: quanto maior a frequência f, menor o comprimento de onda λ!",
        correct: "Rádio → Infravermelho → Luz Visível → Raios X → Gama",
        options: [
          "Rádio → Infravermelho → Luz Visível → Raios X → Gama",
          "Gama → Raios X → Luz Visível → Micro-ondas → Rádio",
          "Rádio → Ultravioleta → Luz Visível → Infravermelho → Gama",
          "Micro-ondas → Rádio → Luz Visível → Gama → Raios X"
        ],
        hint: "Rádio tem a menor frequência e Raios Gama têm a maior frequência de todo o espectro.",
        steps: [
          "A ordem crescente de frequência é: <code>Rádio &lt; Micro-ondas &lt; Infravermelho &lt; Luz Visível &lt; UV &lt; Raios X &lt; Raios Gama</code>."
        ]
      },
      {
        kind: "quiz", bandId: "visivel",
        prompt: "Se uma onda mantém sua velocidade v constante no mesmo meio e sua frequência f DOBRA, o que acontece com o comprimento de onda λ?",
        context: "Analise a relação inversa em λ = v / f.",
        correct: "Reduz-se pela metade (λ / 2)",
        options: [
          "Reduz-se pela metade (λ / 2)",
          "Também dobra (2λ)",
          "Permanece igual (λ)",
          "Fica quatro vezes maior (4λ)"
        ],
        hint: "Em λ = v / f, f está no denominador: dobrando f com v fixo, o resultado divide por 2!",
        steps: [
          "Como <code>v = λ · f</code> é constante, λ e f são inversamente proporcionais.",
          "Se <code>f' = 2f</code>, então <code>λ' = v / (2f) = λ / 2</code> (cai pela metade)."
        ]
      },
      {
        kind: "quiz", bandId: "uv",
        prompt: "Qual afirmação diferencia corretamente o SOM da LUZ no vácuo do espaço sideral?",
        context: "Onda mecânica vs. onda eletromagnética.",
        correct: "A luz (eletromagnética) se propaga no vácuo, mas o som (mecânico) não se propaga sem meio material",
        options: [
          "A luz (eletromagnética) se propaga no vácuo, mas o som (mecânico) não se propaga sem meio material",
          "O som viaja mais rápido que a luz no vácuo espacial",
          "Ambos precisam de ar para se propagar",
          "O som é uma onda eletromagnética de baixa frequência"
        ],
        hint: "O som precisa vibrar partículas de um meio (ar, água, sólidos), enquanto ondas eletromagnéticas viajam até no vácuo!",
        steps: [
          "O <strong>som</strong> é uma onda mecânica (exige meio material). A <strong>luz</strong> é uma onda eletromagnética e atravessa o vácuo a ~300.000 km/s."
        ]
      }
    ]
  };

  // ==========================================================================
  // Gerador de Tom Suave (Web Audio API — INICIA MUTADO POR PADRÃO)
  // ==========================================================================
  const ToneGen = {
    ctx: null,
    osc: null,
    gain: null,
    enabled: false, // SEMPRE inicia mutado!

    start() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});

      if (!this.osc) {
        this.osc = this.ctx.createOscillator();
        this.gain = this.ctx.createGain();
        this.osc.type = "sine";
        this.gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
        this.osc.connect(this.gain);
        this.gain.connect(this.ctx.destination);
        this.osc.start();
      }
      this.enabled = true;
      this.update(state.f, state.A);
    },

    stop() {
      this.enabled = false;
      if (this.ctx && this.gain) {
        this.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.04);
      }
    },

    update(f, A) {
      if (!this.enabled || !this.ctx || !this.osc || !this.gain) return;
      const now = this.ctx.currentTime;
      // Mapeia f (1..8) para faixa musical confortável (185 Hz .. 640 Hz)
      const audibleFreq = 120 + f * 65;
      // Mapeia A (1..5) para volume suave e seguro (0.025 .. 0.135)
      const vol = 0.02 + A * 0.023;
      this.osc.frequency.setTargetAtTime(audibleFreq, now, 0.03);
      this.gain.gain.setTargetAtTime(vol, now, 0.04);
    },

    chime(ok) {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(ok ? 660 : 220, now);
      if (ok) osc.frequency.setValueAtTime(880, now + 0.09);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  };

  // ==========================================================================
  // Estado global
  // ==========================================================================
  const prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  const state = {
    mode: "estudio", // "estudio" | "desafio"
    level: "facil",
    f: 4,
    A: 3,
    v: 16,
    phase: 0,
    frozen: prefersReducedMotion,
    showMarkers: true,
    waveColor: "#22d3ee",
    selectedBandId: "visivel",
    // Desafio
    missions: [],
    index: 0,
    score: 0,
    hits: 0,
    streak: 0,
    bestStreak: 0,
    answered: false,
    usedHint: false,
    lastTs: null
  };

  // Elementos DOM
  const els = {
    canvas: document.getElementById("wave-canvas"),
    btnAudio: document.getElementById("btn-audio"),
    btnHint: document.getElementById("btn-hint"),
    btnRestart: document.getElementById("btn-restart"),
    modeTabs: Array.from(document.querySelectorAll(".mode-tab")),
    levelSelector: document.getElementById("level-selector"),
    levelBtns: Array.from(document.querySelectorAll(".level-btn")),
    hudBar: document.getElementById("hud-bar"),
    hudRound: document.getElementById("hud-round"),
    hudStreak: document.getElementById("hud-streak"),
    hudScore: document.getElementById("hud-score"),
    hudHits: document.getElementById("hud-hits"),
    missionTag: document.getElementById("mission-tag"),
    soundBadge: document.getElementById("sound-badge"),
    missionPrompt: document.getElementById("mission-prompt"),
    missionContext: document.getElementById("mission-context"),
    btnFreeze: document.getElementById("btn-freeze"),
    btnToggleMarkers: document.getElementById("btn-toggle-markers"),
    valLambda: document.getElementById("val-lambda"),
    valPeriod: document.getElementById("val-period"),
    waveControls: document.getElementById("wave-controls"),
    ctrlVCard: document.getElementById("ctrl-v-card"),
    sliderF: document.getElementById("slider-f"),
    sliderA: document.getElementById("slider-a"),
    sliderV: document.getElementById("slider-v"),
    dispF: document.getElementById("disp-f"),
    dispA: document.getElementById("disp-a"),
    dispV: document.getElementById("disp-v"),
    stepBtns: Array.from(document.querySelectorAll(".step-btn")),
    spectrumExplorer: document.getElementById("spectrum-explorer"),
    spectrumBands: document.getElementById("spectrum-bands"),
    spectrumDetail: document.getElementById("spectrum-detail"),
    challengeWaveMatch: document.getElementById("challenge-wave-match"),
    btnVerifyWave: document.getElementById("btn-verify-wave"),
    challengeCalc: document.getElementById("challenge-calc"),
    calcForm: document.getElementById("calc-form"),
    calcFormulaPill: document.getElementById("calc-formula-pill"),
    calcLabel: document.getElementById("calc-label"),
    calcInput: document.getElementById("calc-input"),
    calcUnit: document.getElementById("calc-unit"),
    btnSubmitCalc: document.getElementById("btn-submit-calc"),
    keypad: document.getElementById("keypad"),
    challengeQuiz: document.getElementById("challenge-quiz"),
    quizOptions: document.getElementById("quiz-options"),
    feedbackBox: document.getElementById("feedback-box"),
    btnNext: document.getElementById("btn-next"),
    solutionCard: document.getElementById("solution-card"),
    solutionSteps: document.getElementById("solution-steps"),
    bestScore: document.getElementById("best-score-display"),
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
        grid: "rgba(100, 116, 139, 0.2)",
        axis: "#64748b",
        text: "#0f172a",
        muted: "#475569",
        badgeBg: "#ffffff",
        crest: "#d97706",
        trough: "#7c3aed",
        amp: "#16a34a",
        target: "#f59e0b"
      };
    }
    return {
      bg: "#061121",
      grid: "rgba(148, 163, 184, 0.14)",
      axis: "#64748b",
      text: "#f8fafc",
      muted: "#94a3b8",
      badgeBg: "#0f172a",
      crest: "#fbbf24",
      trough: "#a78bfa",
      amp: "#4ade80",
      target: "#fbbf24"
    };
  }

  function setupHiDPICanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    els.canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    els.canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ==========================================================================
  // Desenho do Osciloscópio HiDPI (Cristas, Vales, λ e Amplitude A)
  // ==========================================================================
  function drawWaveCurve(freq, amp, phaseOffset, color, dashed, lineWidth) {
    const leftX = 54;
    const rightX = LOGICAL_WIDTH - 34;
    const spanX = rightX - leftX;
    const midY = LOGICAL_HEIGHT / 2 + 6;
    const ampPx = amp * 24;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    if (dashed) ctx.setLineDash([9, 7]);
    ctx.beginPath();
    const steps = 260;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = leftX + u * spanX;
      const theta = u * freq * Math.PI * 2 - phaseOffset;
      const py = midY - Math.sin(theta) * ampPx;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function renderOscilloscope() {
    setupHiDPICanvas();
    const pal = getPalette();

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    const leftX = 54;
    const rightX = LOGICAL_WIDTH - 34;
    const spanX = rightX - leftX;
    const midY = LOGICAL_HEIGHT / 2 + 6;

    // Grade do osciloscópio
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let gx = leftX; gx <= rightX; gx += spanX / 8) {
      ctx.beginPath();
      ctx.moveTo(gx, 26);
      ctx.lineTo(gx, LOGICAL_HEIGHT - 26);
      ctx.stroke();
    }
    for (let gy = -5; gy <= 5; gy++) {
      const py = midY - gy * 24;
      ctx.strokeStyle = gy === 0 ? pal.axis : pal.grid;
      ctx.lineWidth = gy === 0 ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(leftX, py);
      ctx.lineTo(rightX, py);
      ctx.stroke();
    }

    // Eixo vertical de amplitude (u)
    ctx.fillStyle = pal.muted;
    ctx.font = "700 11px ui-monospace, monospace";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let a = -5; a <= 5; a += 2) {
      ctx.fillText(String(a), leftX - 10, midY - a * 24);
    }
    ctx.fillText("0", leftX - 10, midY);

    // Se estiver no Modo Desafio (Nível Fácil - Onda-Alvo), desenha a Onda-Alvo tracejada!
    const activeMission = state.mode === "desafio" ? state.missions[state.index] : null;
    if (activeMission && activeMission.kind === "wave") {
      drawWaveCurve(activeMission.targetF, activeMission.targetA, 0, pal.target, true, 3.6);
      ctx.fillStyle = pal.target;
      ctx.font = "800 12px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("━━ Onda-Alvo (tracejada)", rightX - 6, 22);
    }

    // Fase usada: 0 quando no desafio onda-alvo (para alinhar exato) ou state.phase no estúdio
    const drawPhase = (activeMission && activeMission.kind === "wave") ? 0 : state.phase;
    drawWaveCurve(state.f, state.A, drawPhase, state.waveColor, false, 3.8);

    // Marcações visuais de Cristas, Vales, 1 comprimento de onda λ e Amplitude A
    if (state.showMarkers) {
      const cyclePx = spanX / state.f;
      const ampPx = state.A * 24;
      const lambdaVal = state.v / state.f;

      // Calcula posições das cristas (sin(theta)=1 => theta = pi/2 + 2kpi)
      const crests = [];
      const troughs = [];
      const kMin = Math.floor((drawPhase / (Math.PI * 2)) - 1);
      const kMax = Math.ceil(state.f + (drawPhase / (Math.PI * 2)) + 1);
      for (let k = kMin; k <= kMax; k++) {
        const uCrest = (0.25 + k + drawPhase / (Math.PI * 2)) / state.f;
        if (uCrest >= 0.01 && uCrest <= 0.99) crests.push(leftX + uCrest * spanX);
        const uTrough = (0.75 + k + drawPhase / (Math.PI * 2)) / state.f;
        if (uTrough >= 0.01 && uTrough <= 0.99) troughs.push(leftX + uTrough * spanX);
      }

      // Desenha pontos de cristas e vales
      crests.forEach((cx, idx) => {
        ctx.fillStyle = pal.crest;
        ctx.beginPath();
        ctx.arc(cx, midY - ampPx, 5.5, 0, Math.PI * 2);
        ctx.fill();
        if (idx === 0) {
          ctx.font = "800 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Crista", cx, midY - ampPx - 14);
        }
      });

      troughs.forEach((tx, idx) => {
        ctx.fillStyle = pal.trough;
        ctx.beginPath();
        ctx.arc(tx, midY + ampPx, 5, 0, Math.PI * 2);
        ctx.fill();
        if (idx === 0) {
          ctx.font = "800 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Vale", tx, midY + ampPx + 16);
        }
      });

      // Chave horizontal de 1 comprimento de onda λ (entre 2 cristas consecutivas ou 1 ciclo completo)
      const lamX1 = crests.length >= 2 ? crests[0] : leftX;
      const lamX2 = crests.length >= 2 ? crests[1] : leftX + cyclePx;
      const lamY = Math.max(36, midY - ampPx - 30);

      ctx.save();
      ctx.strokeStyle = pal.crest;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lamX1, lamY);
      ctx.lineTo(lamX2, lamY);
      ctx.moveTo(lamX1, lamY - 6);
      ctx.lineTo(lamX1, lamY + 8);
      ctx.moveTo(lamX2, lamY - 6);
      ctx.lineTo(lamX2, lamY + 8);
      ctx.stroke();

      const lamLabel = `λ = ${fmt(lambdaVal, 2)} m`;
      ctx.font = "900 12.5px ui-monospace, monospace";
      const tw = ctx.measureText(lamLabel).width + 16;
      const mx = (lamX1 + lamX2) / 2;
      ctx.fillStyle = pal.badgeBg;
      ctx.fillRect(mx - tw / 2, lamY - 12, tw, 22);
      ctx.strokeStyle = pal.crest;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(mx - tw / 2, lamY - 12, tw, 22);
      ctx.fillStyle = pal.crest;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(lamLabel, mx, lamY - 1);
      ctx.restore();

      // Seta vertical da Amplitude A (na última crista visível)
      const ampX = crests.length ? crests[crests.length - 1] : leftX + spanX * 0.25;
      ctx.save();
      ctx.strokeStyle = pal.amp;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ampX, midY);
      ctx.lineTo(ampX, midY - ampPx);
      ctx.stroke();

      const ampLabel = `A = ${state.A} u`;
      ctx.font = "900 12px ui-monospace, monospace";
      const aw = ctx.measureText(ampLabel).width + 14;
      const ax = ampX + 10 + aw > rightX ? ampX - aw - 10 : ampX + 10;
      const ay = midY - ampPx / 2;
      ctx.fillStyle = pal.badgeBg;
      ctx.fillRect(ax, ay - 11, aw, 22);
      ctx.strokeStyle = pal.amp;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(ax, ay - 11, aw, 22);
      ctx.fillStyle = pal.amp;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ampLabel, ax + aw / 2, ay);
      ctx.restore();
    }
  }

  // Loop contínuo do osciloscópio (respeita prefers-reduced-motion e botão Congelar)
  function animationTick(ts) {
    if (state.lastTs === null) state.lastTs = ts;
    const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts;

    if (!state.frozen) {
      state.phase = (state.phase + dt * 2.6) % (Math.PI * 200);
    }

    renderOscilloscope();
    requestAnimationFrame(animationTick);
  }

  // ==========================================================================
  // Sincronização de Leituras e Espectro Eletromagnético
  // ==========================================================================
  function updateReadouts() {
    els.dispF.textContent = `${state.f} Hz`;
    els.dispA.textContent = `${state.A} u`;
    els.dispV.textContent = `${state.v} m/s`;

    els.sliderF.value = String(state.f);
    els.sliderA.value = String(state.A);
    els.sliderV.value = String(state.v);

    const lam = state.v / state.f;
    const period = 1 / state.f;
    els.valLambda.textContent = `${fmt(lam, 2)} m`;
    els.valPeriod.textContent = `${fmt(period, 2)} s`;

    const pitch = state.f <= 2 ? "Som Grave" : (state.f <= 5 ? "Som Médio" : "Som Agudo");
    const loud = state.A <= 2 ? "Intensidade Fraca" : (state.A <= 3 ? "Intensidade Moderada" : "Intensidade Forte");
    els.soundBadge.textContent = `🎵 ${pitch} • ${loud}`;

    ToneGen.update(state.f, state.A);
  }

  function buildSpectrumExplorer() {
    els.spectrumBands.innerHTML = "";
    EM_BANDS.forEach((band) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "em-band-btn" + (state.selectedBandId === band.id ? " active" : "");
      btn.style.background = band.color;
      btn.textContent = band.name;
      btn.addEventListener("click", () => {
        state.selectedBandId = band.id;
        state.f = band.demoF;
        state.waveColor = band.color;
        updateReadouts();
        buildSpectrumExplorer();
      });
      els.spectrumBands.appendChild(btn);
    });

    const cur = EM_BANDS.find((b) => b.id === state.selectedBandId) || EM_BANDS[3];
    els.spectrumDetail.innerHTML = `<strong>${cur.name}:</strong> ${cur.desc}`;
  }

  // ==========================================================================
  // Fluxo do Modo Desafio (3 Níveis)
  // ==========================================================================
  const LEVEL_NAMES = { facil: "FÁCIL", medio: "MÉDIO", dificil: "DIFÍCIL" };

  function updateHUD() {
    els.hudRound.textContent = `${Math.min(state.index + 1, state.missions.length)} / ${state.missions.length}`;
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

  function showSolution(m) {
    els.solutionSteps.innerHTML = "";
    m.steps.forEach((html) => {
      const li = document.createElement("li");
      li.innerHTML = html;
      els.solutionSteps.appendChild(li);
    });
    els.solutionCard.hidden = false;
  }

  function recordResult(isCorrect, m, msgOk, msgErr) {
    state.answered = true;
    ToneGen.chime(isCorrect);

    if (isCorrect) {
      state.hits += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      const base = state.level === "facil" ? 100 : (state.level === "medio" ? 130 : 160);
      const gained = Math.max(60, base + Math.min(state.streak - 1, 5) * 15 - (state.usedHint ? 20 : 0));
      state.score += gained;

      els.feedbackBox.className = "feedback-box ok";
      els.feedbackBox.innerHTML = `${msgOk} (+${gained} pts)`;
      if (window.HubBridge) {
        HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 1 });
        updateBestScoreDisplay();
      }
    } else {
      state.streak = 0;
      els.feedbackBox.className = "feedback-box err";
      els.feedbackBox.innerHTML = msgErr;
    }

    showSolution(m);
    updateHUD();
    els.btnNext.textContent = state.index === state.missions.length - 1 ? "Ver Resultado Final →" : "Próxima Missão →";
    els.btnNext.hidden = false;
    els.btnNext.focus();
  }

  function renderMission() {
    const m = state.missions[state.index];
    if (!m) return;

    state.answered = false;
    state.usedHint = false;
    state.waveColor = "#22d3ee";

    els.missionTag.textContent = `MISSÃO ${state.index + 1} • ${LEVEL_NAMES[state.level]}`;
    els.missionPrompt.textContent = m.prompt;
    els.missionContext.textContent = m.context;
    els.solutionCard.hidden = true;
    els.btnNext.hidden = true;

    els.challengeWaveMatch.hidden = true;
    els.challengeCalc.hidden = true;
    els.challengeQuiz.hidden = true;

    if (m.kind === "wave") {
      els.waveControls.hidden = false;
      els.ctrlVCard.classList.add("locked");
      els.sliderV.disabled = true;
      state.v = m.v;
      state.f = m.targetF === 4 ? 2 : 4;
      state.A = m.targetA === 3 ? 2 : 3;
      els.challengeWaveMatch.hidden = false;
      els.btnVerifyWave.disabled = false;
      els.feedbackBox.className = "feedback-box";
      els.feedbackBox.textContent = "Ajuste f e A nos controles até sobrepor exatamente a Onda-Alvo tracejada!";
    } else if (m.kind === "calc") {
      els.waveControls.hidden = true;
      state.f = m.demoF;
      state.A = m.demoA;
      state.v = m.demoV;
      els.challengeCalc.hidden = false;
      els.calcFormulaPill.textContent = `Fórmula: ${m.formula}`;
      els.calcUnit.textContent = m.unit;
      els.calcInput.value = "";
      els.calcInput.disabled = false;
      els.btnSubmitCalc.disabled = false;
      els.feedbackBox.className = "feedback-box";
      els.feedbackBox.textContent = "Calcule o valor exato usando v = λ · f e clique em Verificar!";
      els.calcInput.focus();
    } else if (m.kind === "quiz") {
      els.waveControls.hidden = true;
      const band = EM_BANDS.find((b) => b.id === m.bandId) || EM_BANDS[3];
      state.f = band.demoF;
      state.A = 3;
      state.v = 24;
      state.waveColor = band.color;
      els.challengeQuiz.hidden = false;
      els.quizOptions.innerHTML = "";
      shuffle(m.options).forEach((optText) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "opt-btn";
        btn.textContent = optText;
        btn.addEventListener("click", () => {
          if (state.answered) return;
          const all = Array.from(els.quizOptions.querySelectorAll(".opt-btn"));
          all.forEach((b) => {
            b.disabled = true;
            if (b.textContent === m.correct) b.classList.add("correct");
          });
          const ok = optText === m.correct;
          if (!ok) btn.classList.add("wrong");
          recordResult(
            ok, m,
            `<strong>Correto!</strong> ${m.correct}.`,
            `<strong>Quase!</strong> A resposta correta é <strong>${m.correct}</strong>.`
          );
        });
        els.quizOptions.appendChild(btn);
      });
      els.feedbackBox.className = "feedback-box";
      els.feedbackBox.textContent = "Analise o comportamento da onda e selecione a alternativa correta!";
    }

    updateHUD();
    updateReadouts();
  }

  function verifyWaveMission() {
    if (state.answered) return;
    const m = state.missions[state.index];
    if (state.f === m.targetF && state.A === m.targetA) {
      els.btnVerifyWave.disabled = true;
      recordResult(
        true, m,
        `<strong>Onda-Alvo reproduzida!</strong> f = ${m.targetF} Hz e A = ${m.targetA} u.`,
        ""
      );
    } else {
      ToneGen.chime(false);
      state.streak = 0;
      updateHUD();
      const tips = [];
      if (state.f !== m.targetF) tips.push("frequência f (quantidade de ciclos)");
      if (state.A !== m.targetA) tips.push("amplitude A (altura das cristas)");
      els.feedbackBox.className = "feedback-box err";
      els.feedbackBox.innerHTML = `<strong>Ainda não coincidiu!</strong> Ajuste: ${tips.join(" e ")}.`;
    }
  }

  function handleCalcSubmit(ev) {
    if (ev) ev.preventDefault();
    if (state.answered) return;
    const m = state.missions[state.index];
    const val = parseUserNumber(els.calcInput.value);
    if (!Number.isFinite(val)) {
      ToneGen.chime(false);
      els.feedbackBox.className = "feedback-box err";
      els.feedbackBox.textContent = "Digite um número válido (ex.: 4 ou 2,5) antes de verificar.";
      els.calcInput.focus();
      return;
    }

    els.calcInput.disabled = true;
    els.btnSubmitCalc.disabled = true;
    const ok = Math.abs(val - m.answer) < 0.02;
    recordResult(
      ok, m,
      `<strong>Exato!</strong> Resultado = <strong>${fmt(m.answer, 2)} ${m.unit}</strong>.`,
      `<strong>Quase lá!</strong> Você digitou ${fmt(val, 2)} ${m.unit}, mas o valor exato é <strong>${fmt(m.answer, 2)} ${m.unit}</strong>.`
    );
  }

  function showSummary() {
    if (window.HubBridge) {
      HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 0 });
      updateBestScoreDisplay();
    }
    const ratio = state.hits / state.missions.length;
    els.summaryIcon.textContent = ratio >= 0.8 ? "🏆" : "🎛️";
    els.summaryTitle.textContent = ratio >= 0.8 ? "Mestre das Ondas!" : "Série Concluída!";
    els.summarySubtitle.textContent = "Você explorou frequência, amplitude, a equação v = λ · f e o espectro eletromagnético!";
    els.sumScore.textContent = String(state.score);
    els.sumHits.textContent = `${state.hits} / ${state.missions.length}`;
    els.sumStreak.textContent = `${state.bestStreak} 🔥`;

    const order = ["facil", "medio", "dificil"];
    els.btnNextLevel.hidden = order.indexOf(state.level) >= order.length - 1;
    els.summaryModal.hidden = false;
  }

  function switchMode(mode) {
    state.mode = mode;
    els.summaryModal.hidden = true;
    els.modeTabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    if (mode === "estudio") {
      els.levelSelector.hidden = true;
      els.hudBar.hidden = true;
      els.waveControls.hidden = false;
      els.ctrlVCard.classList.remove("locked");
      els.sliderV.disabled = false;
      els.spectrumExplorer.hidden = false;
      els.challengeWaveMatch.hidden = true;
      els.challengeCalc.hidden = true;
      els.challengeQuiz.hidden = true;
      els.solutionCard.hidden = true;
      els.btnNext.hidden = true;

      state.waveColor = "#22d3ee";
      els.missionTag.textContent = "MODO 1 • ESTÚDIO DE ONDAS";
      els.missionPrompt.textContent = "Ajuste f, A e v no osciloscópio e observe como λ = v / f, cristas e vales mudam em tempo real!";
      els.missionContext.textContent = "O gerador de tom suave inicia mutado por padrão — clique em \"Áudio: Mudo\" no topo quando quiser ouvir a onda sonora.";
      els.feedbackBox.className = "feedback-box";
      els.feedbackBox.innerHTML = "Explore o osciloscópio e clique nas faixas do <strong>Espectro Eletromagnético</strong> abaixo para ver aplicações reais!";
      updateReadouts();
      buildSpectrumExplorer();
    } else {
      els.levelSelector.hidden = false;
      els.hudBar.hidden = false;
      els.spectrumExplorer.hidden = true;
      startLevel(state.level);
    }
  }

  function startLevel(level) {
    state.level = level;
    state.missions = shuffle(MISSIONS[level]);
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

    renderMission();
  }

  // ==========================================================================
  // Listeners
  // ==========================================================================
  function setWaveParam(key, val) {
    if (key === "f") state.f = Math.max(1, Math.min(8, Math.round(val)));
    if (key === "A") state.A = Math.max(1, Math.min(5, Math.round(val)));
    if (key === "v" && !els.sliderV.disabled) state.v = Math.max(8, Math.min(40, Math.round(val / 4) * 4));
    updateReadouts();
  }

  els.sliderF.addEventListener("input", () => setWaveParam("f", Number(els.sliderF.value)));
  els.sliderA.addEventListener("input", () => setWaveParam("A", Number(els.sliderA.value)));
  els.sliderV.addEventListener("input", () => setWaveParam("v", Number(els.sliderV.value)));

  els.stepBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      const delta = Number(btn.dataset.delta);
      setWaveParam(target, state[target] + delta);
    });
  });

  els.btnAudio.addEventListener("click", () => {
    if (ToneGen.enabled) {
      ToneGen.stop();
      els.btnAudio.setAttribute("aria-pressed", "false");
      els.btnAudio.textContent = "🔇 Áudio: Mudo (Ouvir Tom)";
    } else {
      ToneGen.start();
      els.btnAudio.setAttribute("aria-pressed", "true");
      els.btnAudio.textContent = "🔊 Áudio: Ligado (Silenciar)";
    }
  });

  els.btnFreeze.addEventListener("click", () => {
    state.frozen = !state.frozen;
    els.btnFreeze.setAttribute("aria-pressed", String(state.frozen));
    els.btnFreeze.textContent = state.frozen ? "▶ Animar Onda" : "⏸ Congelar Onda";
  });

  els.btnToggleMarkers.addEventListener("click", () => {
    state.showMarkers = !state.showMarkers;
    els.btnToggleMarkers.setAttribute("aria-pressed", String(state.showMarkers));
  });

  els.btnVerifyWave.addEventListener("click", verifyWaveMission);
  els.calcForm.addEventListener("submit", handleCalcSubmit);

  els.keypad.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".key-btn");
    if (!btn || state.answered) return;
    const key = btn.dataset.key;
    if (key === "back") {
      els.calcInput.value = els.calcInput.value.slice(0, -1);
    } else if (key === ",") {
      if (!els.calcInput.value.includes(",") && !els.calcInput.value.includes(".")) {
        els.calcInput.value += els.calcInput.value ? "," : "0,";
      }
    } else if (els.calcInput.value.length < 8) {
      els.calcInput.value += key;
    }
    els.calcInput.focus();
  });

  els.btnNext.addEventListener("click", () => {
    if (state.index < state.missions.length - 1) {
      state.index += 1;
      renderMission();
    } else {
      showSummary();
    }
  });

  els.btnHint.addEventListener("click", () => {
    if (state.mode === "estudio") {
      els.feedbackBox.className = "feedback-box hint";
      els.feedbackBox.innerHTML = "<strong>Dica:</strong> Frequência (f) controla se o som é grave ou agudo; Amplitude (A) controla se é fraco ou forte; e <strong>λ = v / f</strong> liga os três!";
      return;
    }
    const m = state.missions[state.index];
    if (!m || state.answered) return;
    state.usedHint = true;
    els.feedbackBox.className = "feedback-box hint";
    els.feedbackBox.innerHTML = `<strong>Dica:</strong> ${m.hint}`;
  });

  els.btnRestart.addEventListener("click", () => {
    if (state.mode === "estudio") {
      state.f = 4; state.A = 3; state.v = 16; state.waveColor = "#22d3ee";
      updateReadouts();
    } else {
      startLevel(state.level);
    }
  });

  els.modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => switchMode(tab.dataset.mode));
  });

  els.levelBtns.forEach((btn) => {
    btn.addEventListener("click", () => startLevel(btn.dataset.level));
  });

  els.btnPlayAgain.addEventListener("click", () => startLevel(state.level));
  els.btnNextLevel.addEventListener("click", () => {
    const order = ["facil", "medio", "dificil"];
    const next = order[order.indexOf(state.level) + 1];
    if (next) startLevel(next);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && ToneGen.enabled) {
      ToneGen.stop();
      els.btnAudio.setAttribute("aria-pressed", "false");
      els.btnAudio.textContent = "🔇 Áudio: Mudo (Ouvir Tom)";
    }
  });

  // Inicialização respeitando prefers-reduced-motion
  if (state.frozen) {
    els.btnFreeze.setAttribute("aria-pressed", "true");
    els.btnFreeze.textContent = "▶ Animar Onda";
  }
  updateBestScoreDisplay();
  switchMode("estudio");
  requestAnimationFrame(animationTick);
})();
