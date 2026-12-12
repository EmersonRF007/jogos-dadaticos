/* ============================================================================
   Casa Térmica (Calor e Temperatura) — 7º Ano EF (BNCC: EF07CI02 / EF07CI03)
   100% Offline • Canvas HiDPI • prefers-reduced-motion • Web Audio • HubBridge
   ============================================================================ */
(function () {
  "use strict";

  const SLUG = "casa-termica-calor";
  const TOTAL_ROUNDS = 8;
  const LOGICAL_WIDTH = 760;
  const LOGICAL_HEIGHT = 340;

  const LEVEL_CONFIG = {
    facil: { label: "FÁCIL", basePoints: 100 },
    medio: { label: "MÉDIO", basePoints: 140 },
    dificil: { label: "DIFÍCIL", basePoints: 180 }
  };

  const reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };

  const state = {
    mode: "propagacao", // "propagacao" | "termometro"
    level: "facil",     // "facil" | "medio" | "dificil"
    round: 1,
    score: 0,
    hits: 0,
    streak: 0,
    muted: false,
    answered: false,
    deck: [],
    current: null,
    phaseTime: 0,
    revealFlow: false,
    animId: null
  };

  // DOM
  const canvas = document.getElementById("thermal-canvas");
  const ctx = canvas.getContext("2d");

  const elHudRound = document.getElementById("hud-round");
  const elHudStreak = document.getElementById("hud-streak");
  const elHudScore = document.getElementById("hud-score");
  const elHudHits = document.getElementById("hud-hits");

  const elMissionTag = document.getElementById("mission-tag");
  const elScenePill = document.getElementById("scene-pill");
  const elMissionPrompt = document.getElementById("mission-prompt");
  const elOptionsGrid = document.getElementById("options-grid");
  const elFeedback = document.getElementById("feedback-box");
  const elBestScore = document.getElementById("best-score-display");

  const btnMute = document.getElementById("btn-mute");
  const btnGuide = document.getElementById("btn-guide");
  const elGuidePanel = document.getElementById("guide-panel");
  const btnRestart = document.getElementById("btn-restart");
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

  function playCorrect() {
    playTone(587.33, 0.14, "sine", 0.08, 0);
    playTone(880, 0.24, "sine", 0.09, 0.1);
  }

  function playWrong() {
    playTone(220, 0.16, "sawtooth", 0.055, 0);
    playTone(175, 0.22, "sawtooth", 0.055, 0.12);
  }

  function playVictory() {
    playTone(523.25, 0.14, "triangle", 0.08, 0);
    playTone(659.25, 0.14, "triangle", 0.08, 0.11);
    playTone(783.99, 0.16, "triangle", 0.085, 0.22);
    playTone(1046.5, 0.34, "sine", 0.1, 0.34);
  }

  // ==========================================================================
  // Banco de Questões Pedagógicas + Gerador de Escalas °C ↔ °F
  // ==========================================================================
  function isLightTheme() {
    return document.documentElement.getAttribute("data-hub-theme") === "light";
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

  function buildEasyPropagationQuestions() {
    return [
      {
        scene: "panela",
        pill: "🍳 Panela no Fogão",
        prompt: "A chama aquece o fundo metálico da panela e o calor se espalha até o cabo por contato direto entre as partículas. Qual é esse processo?",
        options: [
          { id: "conducao", title: "Condução Térmica", sub: "Transferência de calor por contato direto no sólido" },
          { id: "conveccao", title: "Convecção Térmica", sub: "Correntes de subida e descida em fluidos" },
          { id: "irradiacao", title: "Irradiação Térmica", sub: "Ondas eletromagnéticas à distância" }
        ],
        correct: "conducao",
        explanation: "Na condução térmica, a agitação das partículas passa de uma para outra através do metal da panela, sem deslocamento de matéria."
      },
      {
        scene: "ar_condicionado",
        pill: "❄️ Ar-Condicionado no Alto",
        prompt: "O ar-condicionado é instalado na parte alta da parede porque o ar frio (mais denso) desce e o ar quente (menos denso) sobe. Qual processo ocorre no quarto?",
        options: [
          { id: "conducao", title: "Condução Térmica", sub: "Propagação apenas em metais sólidos" },
          { id: "conveccao", title: "Convecção Térmica", sub: "Movimento circular de ar frio e ar quente" },
          { id: "irradiacao", title: "Irradiação Térmica", sub: "Propagação por ondas no vácuo" }
        ],
        correct: "conveccao",
        explanation: "A convecção forma correntes térmicas no ar: o ar resfriado fica mais denso e desce, empurrando o ar quente para cima."
      },
      {
        scene: "aquecedor",
        pill: "🔥 Aquecedor no Chão",
        prompt: "Um aquecedor elétrico é colocado próximo ao chão para aquecer todo o cômodo por meio da subida do ar quente. Qual é o processo principal?",
        options: [
          { id: "conducao", title: "Condução Térmica", sub: "Contato direto pelo piso" },
          { id: "conveccao", title: "Convecção Térmica", sub: "Ar quente sobe e ar frio desce" },
          { id: "irradiacao", title: "Irradiação Térmica", sub: "Apenas luz visível" }
        ],
        correct: "conveccao",
        explanation: "O aquecedor no chão aquece o ar próximo a ele, que fica menos denso e sobe, criando uma corrente de convecção por toda a sala."
      },
      {
        scene: "sol_telhado",
        pill: "☀️ Sol Aquecendo o Telhado",
        prompt: "O calor do Sol atravessa o vácuo do espaço e aquece o telhado da casa sem precisar de contato físico nem de ar. Como se chama esse processo?",
        options: [
          { id: "conducao", title: "Condução Térmica", sub: "Necessita contato sólido" },
          { id: "conveccao", title: "Convecção Térmica", sub: "Necessita ar ou líquido" },
          { id: "irradiacao", title: "Irradiação Térmica", sub: "Ondas eletromagnéticas (infravermelho)" }
        ],
        correct: "irradiacao",
        explanation: "A irradiação térmica (radiação infravermelha) é o único processo que se propaga no vácuo, trazendo a energia do Sol até a Terra."
      },
      {
        scene: "garrafa_termica",
        pill: "🧃 Garrafa Térmica",
        prompt: "As paredes internas da garrafa térmica são espelhadas para refletir o calor e impedir que ele escape por qual processo?",
        options: [
          { id: "conducao", title: "Condução Térmica", sub: "Bloqueada pelo vácuo" },
          { id: "conveccao", title: "Convecção Térmica", sub: "Bloqueada pela tampa e vácuo" },
          { id: "irradiacao", title: "Irradiação Térmica", sub: "Refletida pelas paredes espelhadas" }
        ],
        correct: "irradiacao",
        explanation: "O revestimento espelhado reflete a radiação térmica (irradiação), enquanto o vácuo entre as paredes bloqueia condução e convecção."
      },
      {
        scene: "panela",
        pill: "🍲 Água Fervendo na Panela",
        prompt: "Dentro da panela no fogão, a água do fundo esquenta e sobe enquanto a água mais fria da superfície desce. Qual processo distribui calor na água?",
        options: [
          { id: "conducao", title: "Condução Térmica", sub: "Apenas no fundo sólido" },
          { id: "conveccao", title: "Convecção Térmica", sub: "Correntes internas no líquido" },
          { id: "irradiacao", title: "Irradiação Térmica", sub: "Ondas no vácuo" }
        ],
        correct: "conveccao",
        explanation: "Nos líquidos (fluidos), o aquecimento pela base gera correntes de convecção que misturam e aquecem toda a água."
      },
      {
        scene: "sol_telhado",
        pill: "🏠 Brisa e Aquecimento Solar",
        prompt: "Ao ficar próximo a uma janela ensolarada ou lareira sem encostar em nada, você sente o calor chegando à pele principalmente por:",
        options: [
          { id: "conducao", title: "Condução Térmica", sub: "Por contato direto" },
          { id: "conveccao", title: "Convecção Térmica", sub: "Por correntes de líquido" },
          { id: "irradiacao", title: "Irradiação Térmica", sub: "Por ondas de calor à distância" }
        ],
        correct: "irradiacao",
        explanation: "Sentimos o calor do Sol ou de uma lareira lateralmente por irradiação térmica (ondas infravermelhas)."
      },
      {
        scene: "garrafa_termica",
        pill: "🥄 Colher na Xícara Quente",
        prompt: "Ao deixar uma colher de metal dentro de um chá quente, a ponta de fora logo esquenta. Qual processo trouxe o calor pelo metal?",
        options: [
          { id: "conducao", title: "Condução Térmica", sub: "Passagem de calor ao longo do metal" },
          { id: "conveccao", title: "Convecção Térmica", sub: "Movimento de ar frio" },
          { id: "irradiacao", title: "Irradiação Térmica", sub: "Reflexão em espelho" }
        ],
        correct: "conducao",
        explanation: "Metais são ótimos condutores térmicos: o calor passa rapidamente do líquido quente ao longo de toda a colher por condução."
      }
    ];
  }

  function buildMediumQuestions() {
    return [
      {
        scene: "panela",
        pill: "🍳 Escolha de Material — Cabo",
        prompt: "Para segurar a panela quente sem queimar a mão, qual material é o melhor ISOLANTE térmico para o cabo?",
        options: [
          { id: "madeira", title: "Madeira ou Baquelite", sub: "Dificultam a condução de calor" },
          { id: "cobre", title: "Cobre maciço", sub: "Altíssima condutividade térmica" },
          { id: "aluminio", title: "Alumínio polido", sub: "Excelente condutor metálico" }
        ],
        correct: "madeira",
        explanation: "Madeira e baquelite são isolantes térmicos (maus condutores), protegendo as mãos contra o calor conduzido pelo corpo metálico da panela."
      },
      {
        scene: "sol_telhado",
        pill: "🏠 Isolamento do Telhado",
        prompt: "Em uma região muito quente, qual combinação reduz melhor o aquecimento do telhado por irradiação e condução?",
        options: [
          { id: "claro", title: "Telha clara + manta térmica / isopor", sub: "Reflete radiação e isola condução" },
          { id: "preto", title: "Telha preta metálica sem forro", sub: "Absorve e conduz calor rapidamente" },
          { id: "ferro", title: "Chapa de ferro escura", sub: "Alta absorção e condução" }
        ],
        correct: "claro",
        explanation: "Superfícies claras refletem mais radiação solar, e mantas isolantes (isopor/lã de vidro) bloqueiam a condução de calor para o interior."
      },
      {
        scene: "garrafa_termica",
        pill: "🧃 Vácuo na Garrafa Térmica",
        prompt: "Por que existe vácuo (ausência de ar) entre as duas paredes de vidro da garrafa térmica?",
        options: [
          { id: "vacuo", title: "Para bloquear condução e convecção", sub: "Ambos precisam de matéria para ocorrer" },
          { id: "peso", title: "Apenas para deixar a garrafa mais pesada", sub: "Sem efeito térmico" },
          { id: "aumentar", title: "Para acelerar o resfriamento do café", sub: "Aumenta a troca de calor" }
        ],
        correct: "vacuo",
        explanation: "Sem ar ou moléculas no espaço entre as paredes, o calor não consegue se propagar por condução nem por convecção."
      },
      {
        scene: "equilibrio",
        pill: "☕ Fluxo de Calor",
        bodyA: { name: "Café Quente", temp: 75, color: "#ef4444" },
        bodyB: { name: "Colher Fria", temp: 20, color: "#38bdf8" },
        prompt: "Uma colher a 20 °C é mergulhada em um café a 75 °C. Qual é o sentido espontâneo do fluxo de calor?",
        options: [
          { id: "a_to_b", title: "Do Café (75 °C) → Colher (20 °C)", sub: "Do corpo mais quente para o mais frio" },
          { id: "b_to_a", title: "Da Colher (20 °C) → Café (75 °C)", sub: "O frio passa para o café" },
          { id: "none", title: "Não há troca de calor", sub: "Já estão em equilíbrio térmico" }
        ],
        correct: "a_to_b",
        explanation: "O calor sempre flui espontaneamente do corpo de maior temperatura (75 °C) para o de menor temperatura (20 °C) até o equilíbrio térmico."
      },
      {
        scene: "equilibrio",
        pill: "🧊 Gelo na Água",
        bodyA: { name: "Cubo de Gelo", temp: 0, color: "#38bdf8" },
        bodyB: { name: "Água no Copo", temp: 25, color: "#f59e0b" },
        prompt: "Um cubo de gelo a 0 °C é colocado em um copo com água a 25 °C. Para onde flui o calor?",
        options: [
          { id: "a_to_b", title: "Do Gelo (0 °C) → Água (25 °C)", sub: "O gelo doa calor à água" },
          { id: "b_to_a", title: "Da Água (25 °C) → Gelo (0 °C)", sub: "A água cede calor ao gelo" },
          { id: "none", title: "Não existe fluxo de calor", sub: "Temperaturas iguais" }
        ],
        correct: "b_to_a",
        explanation: "Não existe 'fluxo de frio': a água a 25 °C tem maior temperatura e cede calor para o gelo a 0 °C, fazendo-o derreter."
      },
      {
        scene: "equilibrio",
        pill: "🦶 Piso de Madeira vs Cerâmica",
        bodyA: { name: "Piso Madeira", temp: 22, color: "#d97706" },
        bodyB: { name: "Piso Cerâmica", temp: 22, color: "#64748b" },
        prompt: "Dois pisos estão no mesmo quarto a 22 °C, mas a cerâmica parece mais fria aos pés descalços (36 °C). Por quê?",
        options: [
          { id: "condutor", title: "A cerâmica conduz calor dos pés mais rápido", sub: "Mesma temperatura, maior condutividade" },
          { id: "mais_fria", title: "A cerâmica está a 10 °C mais fria", sub: "Não atingiu equilíbrio térmico" },
          { id: "irradia", title: "A madeira produz calor próprio", sub: "Fonte interna de energia" }
        ],
        correct: "condutor",
        explanation: "Ambos estão em equilíbrio com o quarto (22 °C), mas a cerâmica é melhor condutora térmica e retira calor dos nossos pés mais rapidamente."
      },
      {
        scene: "equilibrio",
        pill: "⚖️ Equilíbrio Térmico",
        bodyA: { name: "Bloco A", temp: 30, color: "#22c55e" },
        bodyB: { name: "Bloco B", temp: 30, color: "#22c55e" },
        prompt: "Os blocos A e B estão encostados, ambos a 30 °C. O que acontece com o fluxo líquido de calor entre eles?",
        options: [
          { id: "a_to_b", title: "Flui de A para B continuamente", sub: "Sempre há transferência" },
          { id: "b_to_a", title: "Flui de B para A continuamente", sub: "Sentido inverso" },
          { id: "none", title: "Sem fluxo líquido (Equilíbrio Térmico)", sub: "Temperaturas idênticas" }
        ],
        correct: "none",
        explanation: "Quando dois corpos estão à mesma temperatura (30 °C = 30 °C), eles atingiram o equilíbrio térmico e não há fluxo líquido de calor."
      },
      {
        scene: "panela",
        pill: "🍳 Fundo da Panela",
        prompt: "Por que o fundo das panelas é feito de alumínio, inox ou ferro, e não de vidro grosso ou madeira?",
        options: [
          { id: "condutor", title: "Metais são ótimos condutores térmicos", sub: "Transferem calor da chama rápido ao alimento" },
          { id: "isolante", title: "Metais são isolantes térmicos", sub: "Impedem o calor de passar" },
          { id: "conveccao", title: "Metais fazem convecção sólida", sub: "Derretem no fogão" }
        ],
        correct: "condutor",
        explanation: "Precisamos de um bom condutor térmico no fundo da panela para transferir o calor da chama para o alimento com eficiência."
      }
    ];
  }

  function makeConversionQuestion(celsius, direction) {
    const fahrenheit = Math.round(celsius * 1.8 + 32);
    if (direction === "c2f") {
      const wrongs = [
        fahrenheit + 10,
        fahrenheit - 9,
        celsius + 32
      ].filter(function (v, idx, a) { return v !== fahrenheit && a.indexOf(v) === idx; });
      const opts = shuffle([
        { id: "ok", title: fahrenheit + " °F", sub: "Valor equivalente na escala Fahrenheit" },
        { id: "w1", title: wrongs[0] + " °F", sub: "Valor incorreto" },
        { id: "w2", title: (wrongs[1] !== undefined ? wrongs[1] : fahrenheit + 18) + " °F", sub: "Valor incorreto" }
      ]);
      return {
        scene: "escala_cf",
        pill: "🌡️ Conversão °C → °F",
        celsius: celsius,
        fahrenheit: fahrenheit,
        hideF: true,
        prompt: "O termômetro da casa marca " + celsius + " °C. Usando °F = 1,8 · °C + 32, qual é essa temperatura em graus Fahrenheit (°F)?",
        options: opts,
        correct: "ok",
        explanation: "Cálculo exato: °F = 1,8 × (" + celsius + ") + 32 = " + (celsius * 1.8).toFixed(0) + " + 32 = " + fahrenheit + " °F."
      };
    }

    const wrongsC = [
      celsius + 5,
      celsius - 5,
      Math.round(fahrenheit - 32)
    ].filter(function (v, idx, a) { return v !== celsius && a.indexOf(v) === idx; });
    const optsC = shuffle([
      { id: "ok", title: celsius + " °C", sub: "Valor equivalente na escala Celsius" },
      { id: "w1", title: wrongsC[0] + " °C", sub: "Valor incorreto" },
      { id: "w2", title: (wrongsC[1] !== undefined ? wrongsC[1] : celsius + 10) + " °C", sub: "Valor incorreto" }
    ]);
    return {
      scene: "escala_cf",
      pill: "🌡️ Conversão °F → °C",
      celsius: celsius,
      fahrenheit: fahrenheit,
      hideC: true,
      prompt: "Um termômetro importado marca " + fahrenheit + " °F. Usando °C = (°F − 32) / 1,8, qual é a temperatura equivalente em Celsius (°C)?",
      options: optsC,
      correct: "ok",
      explanation: "Cálculo exato: °C = (" + fahrenheit + " − 32) ÷ 1,8 = " + (fahrenheit - 32) + " ÷ 1,8 = " + celsius + " °C."
    };
  }

  function buildHardQuestions() {
    return [
      makeConversionQuestion(20, "c2f"),  // 68 °F
      makeConversionQuestion(25, "c2f"),  // 77 °F
      makeConversionQuestion(30, "f2c"),  // 86 °F -> 30 °C
      makeConversionQuestion(0, "c2f"),   // 32 °F
      makeConversionQuestion(35, "f2c"),  // 95 °F -> 35 °C
      makeConversionQuestion(10, "f2c"),  // 50 °F -> 10 °C
      {
        scene: "casa_combinada",
        pill: "🏡 Casa Completa (Combinado)",
        prompt: "Na casa térmica acima: (1) o Sol aquece o telhado, (2) o ar-condicionado resfria a sala e (3) a panela esquenta no fogão. Qual a sequência correta dos 3 processos?",
        options: [
          { id: "seq1", title: "1: Irradiação • 2: Convecção • 3: Condução", sub: "Sol (ondas), Ar (correntes), Panela (contato)" },
          { id: "seq2", title: "1: Condução • 2: Irradiação • 3: Convecção", sub: "Ordem trocada" },
          { id: "seq3", title: "1: Convecção • 2: Condução • 3: Irradiação", sub: "Ordem trocada" }
        ],
        correct: "seq1",
        explanation: "Sol → telhado ocorre por irradiação; ar-condicionado → sala por convecção; chama → panela metálica por condução."
      },
      {
        scene: "equilibrio",
        pill: "🌡️ Equilíbrio em Escalas Diferentes",
        bodyA: { name: "Sala A", temp: 25, labelExtra: "25 °C", color: "#f59e0b" },
        bodyB: { name: "Sala B", temp: 15, labelExtra: "59 °F (15 °C)", color: "#38bdf8" },
        prompt: "A Sala A está a 25 °C e a Sala B está a 59 °F. Ao abrir a porta entre elas, qual é o sentido do fluxo de calor?",
        options: [
          { id: "a_to_b", title: "Da Sala A (25 °C) → Sala B (59 °F)", sub: "59 °F equivale a 15 °C (mais fria)" },
          { id: "b_to_a", title: "Da Sala B (59 °F) → Sala A (25 °C)", sub: "Porque 59 é maior que 25" },
          { id: "none", title: "Estão em equilíbrio térmico", sub: "Mesma temperatura real" }
        ],
        correct: "a_to_b",
        explanation: "Convertendo: 59 °F = (59 − 32) / 1,8 = 15 °C. Como 25 °C > 15 °C, o calor flui da Sala A para a Sala B!"
      }
    ];
  }

  function buildThermometerModeQuestions() {
    const convs = [
      makeConversionQuestion(0, "c2f"),
      makeConversionQuestion(10, "c2f"),
      makeConversionQuestion(25, "c2f"),
      makeConversionQuestion(30, "f2c"),
      makeConversionQuestion(15, "f2c"),
      makeConversionQuestion(40, "c2f")
    ];
    const eqs = buildMediumQuestions().filter(function (q) { return q.scene === "equilibrio"; });
    return shuffle(convs.slice(0, 5).concat(eqs.slice(0, 3)));
  }

  function buildDeck() {
    if (state.mode === "termometro") {
      return buildThermometerModeQuestions().slice(0, TOTAL_ROUNDS);
    }
    if (state.level === "facil") return shuffle(buildEasyPropagationQuestions()).slice(0, TOTAL_ROUNDS);
    if (state.level === "medio") return shuffle(buildMediumQuestions()).slice(0, TOTAL_ROUNDS);
    return shuffle(buildHardQuestions()).slice(0, TOTAL_ROUNDS);
  }

  // ==========================================================================
  // Canvas HiDPI — Cenas Animadas (respeitando prefers-reduced-motion)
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

  function drawArrowHead(x, y, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, -5);
    ctx.lineTo(-10, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawScenePanela(t, light) {
    // Fogão e panela
    const stoveY = 264;
    ctx.fillStyle = light ? "#cbd5e1" : "#1e293b";
    drawRoundedRect(180, stoveY, 400, 44, 10);
    ctx.fill();

    // Chamas
    const flicker = Math.sin(t * 7) * 4;
    for (let i = 0; i < 5; i++) {
      const fx = 285 + i * 32;
      ctx.beginPath();
      ctx.moveTo(fx - 10, stoveY);
      ctx.quadraticCurveTo(fx, stoveY - 34 - flicker * (i % 2 === 0 ? 1 : -0.6), fx + 10, stoveY);
      ctx.fillStyle = i % 2 === 0 ? "#f97316" : "#fbbf24";
      ctx.fill();
    }

    // Corpo da panela
    const potGrad = ctx.createLinearGradient(260, 150, 260, 240);
    potGrad.addColorStop(0, "#94a3b8");
    potGrad.addColorStop(1, "#f97316");
    drawRoundedRect(256, 150, 190, 92, 12);
    ctx.fillStyle = potGrad;
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cabo da panela
    drawRoundedRect(446, 174, 130, 20, 8);
    ctx.fillStyle = "#92400e";
    ctx.fill();
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Pulso de condução caminhando pelo fundo e lateral
    const pulse = (t * 0.7) % 1;
    ctx.fillStyle = "#fde047";
    for (let k = 0; k < 5; k++) {
      const px = 278 + k * 36;
      const py = 232 - ((pulse + k * 0.15) % 1) * 56;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rótulos
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = light ? "#0f172a" : "#f8fafc";
    ctx.fillText("Calor passando pelo metal (contato direto)", 350, 118);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("Cabo isolante", 510, 162);
  }

  function drawSceneAirFlow(t, light, isAC) {
    // Quarto
    drawRoundedRect(130, 44, 500, 262, 14);
    ctx.fillStyle = light ? "#f8fafc" : "#0f172a";
    ctx.fill();
    ctx.strokeStyle = light ? "#94a3b8" : "#475569";
    ctx.lineWidth = 3;
    ctx.stroke();

    if (isAC) {
      // Ar-condicionado no alto à esquerda
      drawRoundedRect(154, 64, 124, 34, 8);
      ctx.fillStyle = "#e2e8f0";
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("AR-CONDICIONADO", 216, 85);
    } else {
      // Aquecedor no chão à esquerda
      drawRoundedRect(158, 250, 112, 42, 8);
      ctx.fillStyle = "#7c2d12";
      ctx.fill();
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#fed7aa";
      ctx.font = "800 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("AQUECEDOR", 214, 275);
    }

    // Correntes de convecção circulares
    const dashOffset = -t * 36;
    ctx.save();
    ctx.lineWidth = 3.5;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = dashOffset;

    if (isAC) {
      // Ar frio desce à esquerda/centro (azul)
      ctx.strokeStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(220, 108);
      ctx.bezierCurveTo(220, 230, 320, 270, 440, 262);
      ctx.stroke();
      drawArrowHead(444, 262, 0, "#38bdf8");

      // Ar quente sobe à direita e volta ao alto (laranja)
      ctx.strokeStyle = "#fb923c";
      ctx.beginPath();
      ctx.moveTo(476, 250);
      ctx.bezierCurveTo(560, 210, 540, 88, 300, 86);
      ctx.stroke();
      drawArrowHead(294, 86, Math.PI, "#fb923c");
    } else {
      // Ar quente sobe do aquecedor (laranja)
      ctx.strokeStyle = "#fb923c";
      ctx.beginPath();
      ctx.moveTo(214, 238);
      ctx.bezierCurveTo(214, 110, 310, 78, 450, 88);
      ctx.stroke();
      drawArrowHead(456, 88, 0.08, "#fb923c");

      // Ar frio desce à direita e volta pelo chão (azul)
      ctx.strokeStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(490, 102);
      ctx.bezierCurveTo(565, 160, 535, 274, 290, 272);
      ctx.stroke();
      drawArrowHead(284, 272, Math.PI, "#38bdf8");
    }
    ctx.restore();

    ctx.font = "800 12.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("Ar frio (mais denso) desce ↓", 376, isAC ? 290 : 254);
    ctx.fillStyle = "#fb923c";
    ctx.fillText("Ar quente (menos denso) sobe ↑", 420, isAC ? 68 : 72);
  }

  function drawSceneSunRoof(t, light) {
    // Sol à esquerda
    ctx.beginPath();
    ctx.arc(124, 96, 38, 0, Math.PI * 2);
    ctx.fillStyle = "#f59e0b";
    ctx.fill();
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Ondas senoidais de radiação térmica
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      const startX = 172;
      const startY = 92 + r * 24;
      for (let x = 0; x <= 165; x += 5) {
        const y = startY + x * 0.25 + Math.sin(x * 0.14 - t * 6 + r) * 6;
        if (x === 0) ctx.moveTo(startX + x, y);
        else ctx.lineTo(startX + x, y);
      }
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2.8;
      ctx.stroke();
      drawArrowHead(startX + 168, startY + 168 * 0.25, 0.24, "#fbbf24");
    }

    // Casa à direita
    ctx.beginPath();
    ctx.moveTo(350, 184);
    ctx.lineTo(490, 108);
    ctx.lineTo(630, 184);
    ctx.closePath();
    ctx.fillStyle = "#9a3412";
    ctx.fill();
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 3;
    ctx.stroke();

    drawRoundedRect(374, 184, 232, 118, 6);
    ctx.fillStyle = light ? "#e2e8f0" : "#1e293b";
    ctx.fill();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#fde047";
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Ondas eletromagnéticas (atravessam o vácuo)", 250, 270);
  }

  function drawSceneThermos(t, light) {
    // Corte transversal da garrafa térmica
    const cx = 380;
    // Parede externa
    drawRoundedRect(cx - 88, 64, 176, 238, 22);
    ctx.fillStyle = light ? "#cbd5e1" : "#334155";
    ctx.fill();
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Camada de vácuo
    drawRoundedRect(cx - 72, 82, 144, 204, 16);
    ctx.fillStyle = "#020617";
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Parede espelhada + líquido quente
    drawRoundedRect(cx - 54, 100, 108, 170, 12);
    ctx.fillStyle = "#7c2d12";
    ctx.fill();
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Tampa isolante
    drawRoundedRect(cx - 42, 42, 84, 28, 8);
    ctx.fillStyle = "#f59e0b";
    ctx.fill();

    // Setas refletindo na parede espelhada
    const bounce = Math.sin(t * 4) * 5;
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 10, 170);
    ctx.lineTo(cx - 46, 155 + bounce);
    ctx.lineTo(cx - 10, 140);
    ctx.stroke();

    // Legendas laterais
    ctx.font = "800 12.5px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("Vácuo (sem ar) →", cx - 98, 142);
    ctx.fillStyle = light ? "#475569" : "#cbd5e1";
    ctx.fillText("Bloqueia condução e convecção", cx - 98, 162);

    ctx.textAlign = "left";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("← Parede espelhada", cx + 98, 142);
    ctx.fillStyle = light ? "#475569" : "#cbd5e1";
    ctx.fillText("Reflete irradiação térmica", cx + 98, 162);
  }

  function drawSceneCombinedHouse(t, light) {
    // Sol
    ctx.beginPath();
    ctx.arc(92, 74, 26, 0, Math.PI * 2);
    ctx.fillStyle = "#f59e0b";
    ctx.fill();
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -t * 24;
    ctx.beginPath();
    ctx.moveTo(124, 86);
    ctx.lineTo(250, 118);
    ctx.stroke();
    ctx.setLineDash([]);

    // Casa
    ctx.beginPath();
    ctx.moveTo(190, 146);
    ctx.lineTo(395, 68);
    ctx.lineTo(600, 146);
    ctx.closePath();
    ctx.fillStyle = "#475569";
    ctx.fill();
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    drawRoundedRect(216, 146, 358, 158, 8);
    ctx.fillStyle = light ? "#f8fafc" : "#0f172a";
    ctx.fill();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Divisória
    ctx.beginPath();
    ctx.moveTo(395, 146);
    ctx.lineTo(395, 304);
    ctx.strokeStyle = "#475569";
    ctx.stroke();

    // Badges numerados 1, 2, 3
    function badge(x, y, txt, color) {
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 14px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(txt, x, y + 1);
    }

    badge(276, 108, "1", "#fbbf24");
    badge(304, 218, "2", "#38bdf8");
    badge(486, 224, "3", "#fb923c");

    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText("1: Sol no telhado", 395, 42);
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("2: Ar-condicionado", 304, 276);
    ctx.fillStyle = "#fb923c";
    ctx.fillText("3: Panela no fogão", 486, 276);
  }

  function drawSceneEquilibrium(t, light, q) {
    const a = q.bodyA;
    const b = q.bodyB;

    // Corpo A
    drawRoundedRect(130, 102, 180, 140, 16);
    ctx.fillStyle = a.color;
    ctx.fill();
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 16px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(a.name, 220, 152);
    ctx.font = "900 24px ui-monospace, monospace";
    ctx.fillText(a.labelExtra || (a.temp + " °C"), 220, 194);

    // Corpo B
    drawRoundedRect(450, 102, 180, 140, 16);
    ctx.fillStyle = b.color;
    ctx.fill();
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 16px system-ui, sans-serif";
    ctx.fillText(b.name, 540, 152);
    ctx.font = "900 24px ui-monospace, monospace";
    ctx.fillText(b.labelExtra || (b.temp + " °C"), 540, 194);

    // Região central de contato / fluxo
    if (state.revealFlow) {
      if (a.temp === b.temp) {
        ctx.fillStyle = "#4ade80";
        ctx.font = "900 16px system-ui, sans-serif";
        ctx.fillText("= EQUILÍBRIO =", 380, 174);
      } else {
        const leftToRight = a.temp > b.temp;
        ctx.save();
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = (leftToRight ? -1 : 1) * t * 32;
        ctx.beginPath();
        ctx.moveTo(324, 172);
        ctx.lineTo(436, 172);
        ctx.stroke();
        ctx.restore();
        drawArrowHead(leftToRight ? 440 : 320, 172, leftToRight ? 0 : Math.PI, "#fbbf24");
        ctx.fillStyle = "#fbbf24";
        ctx.font = "800 13px system-ui, sans-serif";
        ctx.fillText("CALOR", 380, 148);
      }
    } else {
      ctx.fillStyle = light ? "#475569" : "#94a3b8";
      ctx.font = "900 28px ui-monospace, monospace";
      ctx.fillText("?", 380, 178);
    }
  }

  function drawSceneScaleCF(light, q) {
    const cx = 380;
    const tubeTop = 58;
    const tubeH = 196;
    const ratio = Math.max(0.08, Math.min(0.95, (q.celsius + 10) / 115));
    const fillH = ratio * tubeH;
    const fillY = tubeTop + tubeH - fillH;

    // Tubo
    drawRoundedRect(cx - 18, tubeTop, 36, tubeH + 16, 18);
    ctx.fillStyle = light ? "#e2e8f0" : "#1e293b";
    ctx.fill();
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Mercúrio
    const mGrad = ctx.createLinearGradient(0, tubeTop + tubeH, 0, tubeTop);
    mGrad.addColorStop(0, "#38bdf8");
    mGrad.addColorStop(0.5, "#f59e0b");
    mGrad.addColorStop(1, "#ef4444");
    drawRoundedRect(cx - 11, fillY, 22, (tubeTop + tubeH + 12) - fillY, 10);
    ctx.fillStyle = mGrad;
    ctx.fill();

    // Bulbo
    ctx.beginPath();
    ctx.arc(cx, tubeTop + tubeH + 28, 28, 0, Math.PI * 2);
    ctx.fillStyle = "#ef4444";
    ctx.fill();
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Linha do nível atual
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 120, fillY);
    ctx.lineTo(cx + 120, fillY);
    ctx.stroke();

    // Cartão Celsius (esquerda)
    drawRoundedRect(130, fillY - 26, 126, 52, 10);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CELSIUS (°C)", 193, fillY - 8);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 20px ui-monospace, monospace";
    ctx.fillText(q.hideC && !state.answered ? "? °C" : q.celsius + " °C", 193, fillY + 14);

    // Cartão Fahrenheit (direita)
    drawRoundedRect(504, fillY - 26, 126, 52, 10);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#fdba74";
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.fillText("FAHRENHEIT (°F)", 567, fillY - 8);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 20px ui-monospace, monospace";
    ctx.fillText(q.hideF && !state.answered ? "? °F" : q.fahrenheit + " °F", 567, fillY + 14);

    // Fórmula de apoio na base
    ctx.fillStyle = light ? "#334155" : "#cbd5e1";
    ctx.font = "700 12.5px ui-monospace, monospace";
    ctx.fillText("Referência: 0 °C = 32 °F   •   °F = 1,8 · °C + 32", cx, 326);
  }

  function renderScene() {
    const light = isLightTheme();
    const q = state.current;
    if (!q) return;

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

    const t = reducedMotionQuery.matches ? 0 : state.phaseTime;

    if (q.scene === "panela") drawScenePanela(t, light);
    else if (q.scene === "ar_condicionado") drawSceneAirFlow(t, light, true);
    else if (q.scene === "aquecedor") drawSceneAirFlow(t, light, false);
    else if (q.scene === "sol_telhado") drawSceneSunRoof(t, light);
    else if (q.scene === "garrafa_termica") drawSceneThermos(t, light);
    else if (q.scene === "casa_combinada") drawSceneCombinedHouse(t, light);
    else if (q.scene === "equilibrio") drawSceneEquilibrium(t, light, q);
    else if (q.scene === "escala_cf") drawSceneScaleCF(light, q);
  }

  function animLoop() {
    if (!reducedMotionQuery.matches) {
      state.phaseTime += 0.02;
    }
    renderScene();
    state.animId = requestAnimationFrame(animLoop);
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
    elHudStreak.textContent = String(state.streak);
    elHudScore.textContent = String(state.score);
    elHudHits.textContent = String(state.hits);
  }

  function loadRound() {
    state.answered = false;
    state.revealFlow = false;
    state.current = state.deck[state.round - 1];

    const cfg = LEVEL_CONFIG[state.level];
    elMissionTag.textContent = "DESAFIO " + state.round + " • " + cfg.label;
    elScenePill.textContent = state.current.pill;
    elMissionPrompt.textContent = state.current.prompt;

    btnNext.hidden = true;
    elFeedback.className = "feedback-box";
    elFeedback.innerHTML = "Observe atentamente a cena térmica acima e escolha a alternativa correta.";

    elOptionsGrid.innerHTML = "";
    state.current.options.forEach(function (opt) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-btn";
      btn.dataset.optId = opt.id;
      btn.innerHTML =
        "<span class=\"opt-title\">" + opt.title + "</span>" +
        "<span class=\"opt-sub\">" + opt.sub + "</span>";
      btn.addEventListener("click", function () {
        handleAnswer(opt.id, btn);
      });
      elOptionsGrid.appendChild(btn);
    });

    updateHud();
    renderScene();
  }

  function handleAnswer(chosenId, clickedBtn) {
    if (state.answered || !state.current) return;
    state.answered = true;
    state.revealFlow = true;

    const isCorrect = chosenId === state.current.correct;
    const allBtns = Array.from(elOptionsGrid.querySelectorAll(".opt-btn"));
    allBtns.forEach(function (b) {
      b.disabled = true;
      if (b.dataset.optId === state.current.correct) {
        b.classList.add("correct");
      }
    });

    if (isCorrect) {
      state.hits += 1;
      state.streak += 1;
      const bonus = state.streak >= 2 ? (state.streak - 1) * 20 : 0;
      const gained = LEVEL_CONFIG[state.level].basePoints + bonus;
      state.score += gained;
      playCorrect();

      elFeedback.className = "feedback-box ok";
      elFeedback.innerHTML =
        "<strong>Correto! +" + gained + " pontos!</strong> " + state.current.explanation;
    } else {
      clickedBtn.classList.add("wrong");
      state.streak = 0;
      playWrong();

      elFeedback.className = "feedback-box err";
      elFeedback.innerHTML =
        "<strong>Resposta incorreta.</strong> 💡 " + state.current.explanation;
    }

    btnNext.hidden = false;
    btnNext.textContent = state.round >= TOTAL_ROUNDS ? "Ver Resultado Final →" : "Próximo Desafio →";
    updateHud();
    renderScene();
    btnNext.focus();
  }

  function advanceRound() {
    if (!state.answered) return;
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

    elSummaryIcon.textContent = state.hits >= 6 ? "🏆" : "🌡️";
    elSummaryTitle.textContent = "Inspeção Térmica Concluída!";
    elSummarySubtitle.textContent =
      "Você acertou " + state.hits + " de " + TOTAL_ROUNDS + " desafios no nível " + LEVEL_CONFIG[state.level].label + ".";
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
    state.streak = 0;
    state.deck = buildDeck();
    elSummaryModal.hidden = true;
    loadRound();
  }

  function selectMode(newMode) {
    state.mode = newMode;
    modeButtons.forEach(function (btn) {
      const active = btn.dataset.mode === newMode;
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
    startNewMatch();
  }

  // ==========================================================================
  // Eventos
  // ==========================================================================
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

  btnGuide.addEventListener("click", function () {
    const opening = elGuidePanel.hidden;
    elGuidePanel.hidden = !opening;
    btnGuide.setAttribute("aria-expanded", String(opening));
  });

  window.addEventListener("keydown", function (evt) {
    if (!elSummaryModal.hidden) return;
    if (evt.key === "Enter" && state.answered) {
      evt.preventDefault();
      advanceRound();
    }
  });

  window.addEventListener("resize", setupCanvas);

  // Inicialização
  setupCanvas();
  updateBestScoreUI();
  startNewMatch();
  animLoop();
})();
