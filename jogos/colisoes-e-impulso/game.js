// ============================================================================
// Laboratório de Colisões e Impulso — 1º Ano EM (BNCC EM13CNT204)
// 100% Offline • Canvas HiDPI • Colisões Elástica/Inelástica • HubBridge
// ============================================================================
(function () {
  "use strict";

  const SLUG = "colisoes-e-impulso";
  const LOGICAL_WIDTH = 620;
  const LOGICAL_HEIGHT = 320;
  const TRACK_MIN_X = -10;
  const TRACK_MAX_X = 10;
  const SERIES_LENGTH = 6;

  // --------------------------------------------------------------------------
  // Utilidades
  // --------------------------------------------------------------------------
  function fmtNum(n, dec) {
    if (Math.abs(n) < 1e-6) return "0";
    const factor = dec !== undefined ? Math.pow(10, dec) : 100;
    const rounded = Math.round(n * factor) / factor;
    const str = dec !== undefined ? rounded.toFixed(dec) : (Number.isInteger(rounded) ? String(rounded) : String(rounded));
    return str.replace(".", ",").replace("-", "−");
  }

  function fmtSigned(n) {
    if (Math.abs(n) < 1e-6) return "0";
    return (n > 0 ? "+" : "") + fmtNum(n);
  }

  function parseUserNumber(raw) {
    if (typeof raw !== "string") return NaN;
    const cleaned = raw.trim().replace(/\s+/g, "").replace(",", ".").replace("−", "-");
    if (!cleaned) return NaN;
    return Number(cleaned);
  }

  function nearlyEqual(a, b, eps) {
    return Math.abs(a - b) <= (eps || 0.08);
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function computeCollisionOutcome(m1, v1, m2, v2, colType) {
    const q1Pre = m1 * v1;
    const q2Pre = m2 * v2;
    const qtPre = q1Pre + q2Pre;
    const ecPre = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;

    let v1Post, v2Post;
    if (colType === "inelastica") {
      const vf = qtPre / (m1 + m2);
      v1Post = vf;
      v2Post = vf;
    } else {
      v1Post = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2);
      v2Post = (2 * m1 * v1 + (m2 - m1) * v2) / (m1 + m2);
    }

    const q1Post = m1 * v1Post;
    const q2Post = m2 * v2Post;
    const qtPost = q1Post + q2Post;
    const ecPost = 0.5 * m1 * v1Post * v1Post + 0.5 * m2 * v2Post * v2Post;
    const imp1 = q1Post - q1Pre;
    const imp2 = q2Post - q2Pre;

    return {
      q1Pre: q1Pre, q2Pre: q2Pre, qtPre: qtPre, ecPre: ecPre,
      v1Post: v1Post, v2Post: v2Post,
      q1Post: q1Post, q2Post: q2Post, qtPost: qtPost, ecPost: ecPost,
      imp1: imp1, imp2: imp2
    };
  }

  // --------------------------------------------------------------------------
  // Banco de Desafios (18 desafios verificados: 6 Fácil, 6 Médio, 6 Difícil)
  // --------------------------------------------------------------------------
  const CHALLENGES_BANK = {
    facil: [
      {
        badge: "🧲 Inelástica • Massas Iguais",
        title: "Choque inelástico com carrinho parado",
        story: "O carrinho 1 (m₁ = 2 kg, v₁ = +6 m/s) colide perfeitamente inelasticamente com o carrinho 2 (m₂ = 2 kg) inicialmente em repouso (v₂ = 0). Qual é a velocidade final v_f do conjunto acoplado?",
        colType: "inelastica", m1: 2, v1: 6, m2: 2, v2: 0,
        pills: ["Inelástica (e = 0)", "m₁ = 2 kg, v₁ = +6 m/s", "m₂ = 2 kg, v₂ = 0"],
        prefix: "v_f =", unit: "m/s", expected: 3,
        steps: [
          "<strong>1. Quantidade de movimento antes:</strong> Q_antes = m₁v₁ + m₂v₂ = 2·6 + 2·0 = <strong>12 kg·m/s</strong>.",
          "<strong>2. Conservação (seguem juntos):</strong> (m₁ + m₂)·v_f = 12 ⇒ 4·v_f = 12 ⇒ <strong>v_f = +3 m/s</strong>."
        ]
      },
      {
        badge: "🧲 Inelástica • Alvo Pesado",
        title: "Carrinho leve atingindo carrinho mais pesado",
        story: "O carrinho 1 (m₁ = 2 kg, v₁ = +10 m/s) engata no carrinho 2 (m₂ = 3 kg, parado) em uma colisão perfeitamente inelástica. Calcule a velocidade final v_f do conjunto.",
        colType: "inelastica", m1: 2, v1: 10, m2: 3, v2: 0,
        pills: ["Inelástica (e = 0)", "m₁ = 2 kg, v₁ = +10 m/s", "m₂ = 3 kg, v₂ = 0"],
        prefix: "v_f =", unit: "m/s", expected: 4,
        steps: [
          "<strong>1. Q_antes:</strong> 2 · 10 + 3 · 0 = <strong>20 kg·m/s</strong>.",
          "<strong>2. Velocidade final:</strong> v_f = 20 / (2 + 3) = 20 / 5 = <strong>+4 m/s</strong>."
        ]
      },
      {
        badge: "🧲 Inelástica • Alvo Leve",
        title: "Carrinho pesado atingindo carrinho leve",
        story: "Um carrinho de m₁ = 4 kg a v₁ = +5 m/s colide inelasticamente com m₂ = 1 kg em repouso. Determine a velocidade final v_f após o acoplamento.",
        colType: "inelastica", m1: 4, v1: 5, m2: 1, v2: 0,
        pills: ["Inelástica (e = 0)", "m₁ = 4 kg, v₁ = +5 m/s", "m₂ = 1 kg, v₂ = 0"],
        prefix: "v_f =", unit: "m/s", expected: 4,
        steps: [
          "<strong>1. Q_antes:</strong> 4 · 5 + 0 = <strong>20 kg·m/s</strong>.",
          "<strong>2. Velocidade final:</strong> v_f = 20 / (4 + 1) = <strong>+4 m/s</strong>."
        ]
      },
      {
        badge: "🚆 Engate de Vagões",
        title: "Acoplamento em linha reta sem atrito",
        story: "Um vagão de m₁ = 3 kg desliza a v₁ = +8 m/s e acopla-se a outro vagão parado de m₂ = 5 kg. Qual a velocidade final v_f dos dois vagões juntos?",
        colType: "inelastica", m1: 3, v1: 8, m2: 5, v2: 0,
        pills: ["Inelástica (e = 0)", "m₁ = 3 kg, v₁ = +8 m/s", "m₂ = 5 kg, v₂ = 0"],
        prefix: "v_f =", unit: "m/s", expected: 3,
        steps: [
          "<strong>1. Q_antes:</strong> 3 · 8 = <strong>24 kg·m/s</strong>.",
          "<strong>2. Velocidade final:</strong> v_f = 24 / (3 + 5) = 24 / 8 = <strong>+3 m/s</strong>."
        ]
      },
      {
        badge: "⚖️ Conservação de Q",
        title: "Quantidade de Movimento total após o choque",
        story: "O carrinho 1 (m₁ = 3 kg, v₁ = +6 m/s) colide inelasticamente com o carrinho 2 (m₂ = 6 kg, parado) num trilho sem atrito. Qual é a Quantidade de Movimento Total Q_total após o choque?",
        colType: "inelastica", m1: 3, v1: 6, m2: 6, v2: 0,
        pills: ["Inelástica (e = 0)", "m₁ = 3 kg, v₁ = +6 m/s", "m₂ = 6 kg, v₂ = 0"],
        prefix: "Q_total =", unit: "kg·m/s", expected: 18,
        steps: [
          "<strong>1. Sistema isolado:</strong> Não há forças externas horizontais, logo Q_depois = Q_antes.",
          "<strong>2. Cálculo:</strong> Q_total = 3 · 6 + 6 · 0 = <strong>18 kg·m/s</strong>."
        ]
      },
      {
        badge: "🧲 Massa Tripla",
        title: "Choque contra massa 3 vezes maior",
        story: "O carrinho 1 (m₁ = 2 kg, v₁ = +8 m/s) colide inelasticamente com o carrinho 2 (m₂ = 6 kg, v₂ = 0). Calcule a velocidade final v_f do conjunto.",
        colType: "inelastica", m1: 2, v1: 8, m2: 6, v2: 0,
        pills: ["Inelástica (e = 0)", "m₁ = 2 kg, v₁ = +8 m/s", "m₂ = 6 kg, v₂ = 0"],
        prefix: "v_f =", unit: "m/s", expected: 2,
        steps: [
          "<strong>1. Q_antes:</strong> 2 · 8 = <strong>16 kg·m/s</strong>.",
          "<strong>2. Velocidade final:</strong> v_f = 16 / (2 + 6) = 16 / 8 = <strong>+2 m/s</strong>."
        ]
      }
    ],
    medio: [
      {
        badge: "↔️ Sentidos Opostos",
        title: "Colisão frontal inelástica (resultado positivo)",
        story: "O carrinho 1 (m₁ = 4 kg, v₁ = +5 m/s) e o carrinho 2 (m₂ = 1 kg, v₂ = −5 m/s) colidem frontalmente e seguem juntos. Calcule a velocidade final v_f do conjunto (com sinal).",
        colType: "inelastica", m1: 4, v1: 5, m2: 1, v2: -5,
        pills: ["Inelástica", "m₁ = 4 kg, v₁ = +5 m/s", "m₂ = 1 kg, v₂ = −5 m/s"],
        prefix: "v_f =", unit: "m/s", expected: 3,
        steps: [
          "<strong>1. Atenção aos sinais:</strong> Q₁ = 4·(+5) = +20 kg·m/s e Q₂ = 1·(−5) = −5 kg·m/s.",
          "<strong>2. Q_total:</strong> 20 − 5 = <strong>+15 kg·m/s</strong>.",
          "<strong>3. Velocidade final:</strong> v_f = 15 / (4 + 1) = <strong>+3 m/s</strong> (para a direita)."
        ]
      },
      {
        badge: "🛑 Parada Total",
        title: "Colisão frontal com cancelamento de Q",
        story: "O carrinho 1 (m₁ = 3 kg, v₁ = +4 m/s) colide inelasticamente de frente com o carrinho 2 (m₂ = 6 kg, v₂ = −2 m/s). Qual é a velocidade final v_f do conjunto?",
        colType: "inelastica", m1: 3, v1: 4, m2: 6, v2: -2,
        pills: ["Inelástica", "m₁ = 3 kg, v₁ = +4 m/s", "m₂ = 6 kg, v₂ = −2 m/s"],
        prefix: "v_f =", unit: "m/s", expected: 0,
        steps: [
          "<strong>1. Q_antes:</strong> 3·(+4) + 6·(−2) = +12 − 12 = <strong>0 kg·m/s</strong>.",
          "<strong>2. Velocidade final:</strong> v_f = 0 / 9 = <strong>0 m/s</strong> (os carrinhos param após o choque!)."
        ]
      },
      {
        badge: "⬅️ Sentido Negativo",
        title: "Colisão frontal vencida pelo carrinho 2",
        story: "O carrinho 1 (m₁ = 2 kg, v₁ = +3 m/s) e o carrinho 2 (m₂ = 4 kg, v₂ = −6 m/s) colidem inelasticamente. Determine a velocidade final v_f (inclua o sinal negativo!).",
        colType: "inelastica", m1: 2, v1: 3, m2: 4, v2: -6,
        pills: ["Inelástica", "m₁ = 2 kg, v₁ = +3 m/s", "m₂ = 4 kg, v₂ = −6 m/s"],
        prefix: "v_f =", unit: "m/s", expected: -3,
        steps: [
          "<strong>1. Q_antes:</strong> 2·(+3) + 4·(−6) = +6 − 24 = <strong>−18 kg·m/s</strong>.",
          "<strong>2. Velocidade final:</strong> v_f = −18 / (2 + 4) = <strong>−3 m/s</strong> (para a esquerda)."
        ]
      },
      {
        badge: "💥 Teorema do Impulso",
        title: "Impulso recebido pelo carrinho 2 (I = ΔQ)",
        story: "O carrinho 1 (m₁ = 2 kg, v₁ = +8 m/s) colide inelasticamente com o carrinho 2 (m₂ = 2 kg, v₂ = 0), seguindo juntos a v_f = +4 m/s. Qual o módulo do Impulso |I₂| recebido pelo carrinho 2?",
        colType: "inelastica", m1: 2, v1: 8, m2: 2, v2: 0,
        pills: ["m₂ = 2 kg", "v₂ = 0 → v_f = +4 m/s", "I = ΔQ = m·Δv"],
        prefix: "|I₂| =", unit: "N·s", expected: 8,
        steps: [
          "<strong>1. Teorema do Impulso:</strong> I₂ = ΔQ₂ = m₂·(v_f − v₂).",
          "<strong>2. Cálculo:</strong> I₂ = 2 · (4 − 0) = <strong>8 N·s</strong> (e o carrinho 1 recebe I₁ = −8 N·s)."
        ]
      },
      {
        badge: "🔨 Força Média",
        title: "Força média de impacto (F_m = |I| / Δt)",
        story: "O carrinho 1 (m₁ = 4 kg, v₁ = +10 m/s) colide inelasticamente com m₂ = 6 kg parado (v_f = +4 m/s) durante Δt = 0,2 s. Qual o módulo da força média F_m trocada no choque?",
        colType: "inelastica", m1: 4, v1: 10, m2: 6, v2: 0,
        pills: ["m₁ = 4 kg", "v₁ = 10 → 4 m/s", "Δt = 0,2 s", "I = F_m·Δt"],
        prefix: "F_m =", unit: "N", expected: 120,
        steps: [
          "<strong>1. Módulo do Impulso:</strong> |I₁| = m₁·|v_f − v₁| = 4 · |4 − 10| = <strong>24 N·s</strong>.",
          "<strong>2. Força média:</strong> F_m = |I| / Δt = 24 / 0,2 = <strong>120 N</strong>."
        ]
      },
      {
        badge: "🔨 Força em Sentidos Opostos",
        title: "Força média em colisão frontal (Δt = 0,1 s)",
        story: "Os carrinhos m₁ = 2 kg (v₁ = +6 m/s) e m₂ = 2 kg (v₂ = −2 m/s) colidem inelasticamente (v_f = +2 m/s) em um contato de Δt = 0,1 s. Calcule o módulo da força média F_m.",
        colType: "inelastica", m1: 2, v1: 6, m2: 2, v2: -2,
        pills: ["m₁ = 2 kg, v₁ = +6 → +2 m/s", "Δt = 0,1 s"],
        prefix: "F_m =", unit: "N", expected: 80,
        steps: [
          "<strong>1. Módulo do Impulso:</strong> |I₁| = 2 · |2 − 6| = <strong>8 N·s</strong>.",
          "<strong>2. Força média:</strong> F_m = 8 / 0,1 = <strong>80 N</strong>."
        ]
      }
    ],
    dificil: [
      {
        badge: "⚡ Elástica • Massas Iguais",
        title: "Troca perfeita de velocidades",
        story: "O carrinho 1 (m₁ = 3 kg, v₁ = +8 m/s) sofre colisão perfeitamente elástica com o carrinho 2 (m₂ = 3 kg, v₂ = 0). Qual é a velocidade final v₂' do carrinho 2?",
        colType: "elastica", m1: 3, v1: 8, m2: 3, v2: 0,
        pills: ["Elástica (e = 1)", "m₁ = m₂ = 3 kg", "v₁ = +8 m/s, v₂ = 0"],
        prefix: "v₂' =", unit: "m/s", expected: 8,
        steps: [
          "<strong>1. Propriedade da colisão elástica com massas iguais:</strong> Os corpos trocam exatamente suas velocidades!",
          "<strong>2. Resultado:</strong> v₁' = 0 m/s e <strong>v₂' = +8 m/s</strong> (conservando Q = 24 kg·m/s e E_c = 96 J)."
        ]
      },
      {
        badge: "⚡ Elástica Frontal",
        title: "Troca de velocidades em sentidos opostos",
        story: "Dois carrinhos idênticos (m₁ = m₂ = 2 kg) com v₁ = +6 m/s e v₂ = −4 m/s sofrem uma colisão perfeitamente elástica. Qual será a velocidade final v₁' do carrinho 1 (com sinal)?",
        colType: "elastica", m1: 2, v1: 6, m2: 2, v2: -4,
        pills: ["Elástica (e = 1)", "m₁ = m₂ = 2 kg", "v₁ = +6 m/s, v₂ = −4 m/s"],
        prefix: "v₁' =", unit: "m/s", expected: -4,
        steps: [
          "<strong>1. Massas iguais + colisão elástica:</strong> O carrinho 1 assume a velocidade inicial do 2, e vice-versa.",
          "<strong>2. Resultado:</strong> <strong>v₁' = −4 m/s</strong> e v₂' = +6 m/s."
        ]
      },
      {
        badge: "⚡ Elástica • Massas Diferentes",
        title: "Velocidade adquirida pelo carrinho mais pesado",
        story: "O carrinho 1 (m₁ = 1 kg, v₁ = +8 m/s) colide elasticamente com o carrinho 2 (m₂ = 3 kg, v₂ = 0). Calcule a velocidade final v₂' do carrinho 2 usando v₂' = 2m₁v₁ / (m₁ + m₂).",
        colType: "elastica", m1: 1, v1: 8, m2: 3, v2: 0,
        pills: ["Elástica (e = 1)", "m₁ = 1 kg, v₁ = +8 m/s", "m₂ = 3 kg, v₂ = 0"],
        prefix: "v₂' =", unit: "m/s", expected: 4,
        steps: [
          "<strong>1. Fórmula da elástica (com v₂ = 0):</strong> v₂' = 2·m₁·v₁ / (m₁ + m₂).",
          "<strong>2. Cálculo:</strong> v₂' = (2 · 1 · 8) / (1 + 3) = 16 / 4 = <strong>+4 m/s</strong> (e v₁' = −4 m/s, conservando E_c = 32 J!)."
        ]
      },
      {
        badge: "⚡ Elástica • Recuo",
        title: "Velocidade de recuo do carrinho mais leve",
        story: "O carrinho 1 (m₁ = 2 kg, v₁ = +6 m/s) colide elasticamente com o carrinho 2 (m₂ = 4 kg, v₂ = 0). Calcule a velocidade final v₁' do carrinho 1 (atenção ao sinal de recuo!).",
        colType: "elastica", m1: 2, v1: 6, m2: 4, v2: 0,
        pills: ["Elástica (e = 1)", "m₁ = 2 kg, v₁ = +6 m/s", "m₂ = 4 kg, v₂ = 0"],
        prefix: "v₁' =", unit: "m/s", expected: -2,
        steps: [
          "<strong>1. Fórmula do recuo (v₂ = 0):</strong> v₁' = (m₁ − m₂)·v₁ / (m₁ + m₂).",
          "<strong>2. Cálculo:</strong> v₁' = (2 − 4)·6 / (2 + 4) = −12 / 6 = <strong>−2 m/s</strong> (recua para a esquerda!)."
        ]
      },
      {
        badge: "🔥 Perda de E_c (Inelástica)",
        title: "Energia Cinética dissipada no choque inelástico",
        story: "O carrinho 1 (m₁ = 2 kg, v₁ = +6 m/s) colide perfeitamente inelasticamente com m₂ = 4 kg parado (seguindo juntos a v_f = +2 m/s). Quantos Joules de Energia Cinética foram dissipados (E_c,antes − E_c,depois)?",
        colType: "inelastica", m1: 2, v1: 6, m2: 4, v2: 0,
        pills: ["Inelástica", "m₁ = 2 kg, v₁ = +6 m/s", "m₂ = 4 kg, v₂ = 0", "v_f = +2 m/s"],
        prefix: "ΔE_c =", unit: "J", expected: 24,
        steps: [
          "<strong>1. E_c antes:</strong> 2 · 6² / 2 + 0 = <strong>36 J</strong>.",
          "<strong>2. E_c depois:</strong> (2 + 4) · 2² / 2 = 6 · 4 / 2 = <strong>12 J</strong>.",
          "<strong>3. Energia dissipada:</strong> ΔE_c = 36 − 12 = <strong>24 J</strong> (convertidos em calor/som/deformação)."
        ]
      },
      {
        badge: "⚡ Conservação de E_c",
        title: "Energia Cinética total após colisão elástica",
        story: "Os carrinhos m₁ = 2 kg (v₁ = +6 m/s) e m₂ = 2 kg (v₂ = −4 m/s) sofrem colisão perfeitamente elástica. Qual é a Energia Cinética Total E_c,total após o choque?",
        colType: "elastica", m1: 2, v1: 6, m2: 2, v2: -4,
        pills: ["Elástica (e = 1)", "m₁ = 2 kg, v₁ = +6 m/s", "m₂ = 2 kg, v₂ = −4 m/s"],
        prefix: "E_c,depois =", unit: "J", expected: 52,
        steps: [
          "<strong>1. Propriedade da colisão elástica:</strong> A Energia Cinética total se conserva (E_c,depois = E_c,antes).",
          "<strong>2. Cálculo:</strong> E_c,antes = (2·6²)/2 + (2·(−4)²)/2 = 36 + 16 = <strong>52 J</strong>."
        ]
      }
    ]
  };

  // --------------------------------------------------------------------------
  // Estado
  // --------------------------------------------------------------------------
  const state = {
    mode: "lab", // "lab" | "desafio"
    level: "facil",
    muted: false,
    colType: "inelastica",
    m1: 2, v1Init: 6,
    m2: 2, v2Init: 0,
    // Dinâmica no trilho
    x1: -4.2, x2: 3.4,
    v1: 6, v2: 0,
    running: false,
    slowMo: false,
    collided: false,
    impactFlash: 0, // 0..1
    impactX: 0,
    // Desafios
    series: [],
    roundIndex: 0,
    score: 0,
    hits: 0,
    streak: 0,
    bestStreak: 0,
    attemptedCurrent: false,
    solvedCurrent: false,
    lastFrameTs: 0,
    audioCtx: null
  };

  // --------------------------------------------------------------------------
  // DOM
  // --------------------------------------------------------------------------
  const el = {
    canvas: document.getElementById("collision-canvas"),
    btnMute: document.getElementById("btn-mute"),
    btnSteps: document.getElementById("btn-steps"),
    btnCloseSteps: document.getElementById("btn-close-steps"),
    btnRestartSeries: document.getElementById("btn-restart-series"),
    modeTabs: document.querySelectorAll(".mode-tab"),
    levelSelector: document.getElementById("level-selector"),
    levelBtns: document.querySelectorAll(".level-btn"),
    hudBar: document.getElementById("hud-bar"),
    hudRound: document.getElementById("hud-round"),
    hudStreak: document.getElementById("hud-streak"),
    hudScore: document.getElementById("hud-score"),
    hudHits: document.getElementById("hud-hits"),
    missionTag: document.getElementById("mission-tag"),
    contextBadge: document.getElementById("context-badge"),
    missionTitle: document.getElementById("mission-title"),
    missionStory: document.getElementById("mission-story"),
    btnLaunch: document.getElementById("btn-launch"),
    btnSlow: document.getElementById("btn-slow"),
    btnResetTrack: document.getElementById("btn-reset-track"),
    simStatus: document.getElementById("sim-status"),
    tbQ1Pre: document.getElementById("tb-q1-pre"),
    tbQ1Post: document.getElementById("tb-q1-post"),
    tbQ2Pre: document.getElementById("tb-q2-pre"),
    tbQ2Post: document.getElementById("tb-q2-post"),
    tbQtPre: document.getElementById("tb-qt-pre"),
    tbQtPost: document.getElementById("tb-qt-post"),
    tbEcPre: document.getElementById("tb-ec-pre"),
    tbEcPost: document.getElementById("tb-ec-post"),
    impulseStrip: document.getElementById("impulse-strip"),
    panelLab: document.getElementById("panel-lab"),
    panelDesafio: document.getElementById("panel-desafio"),
    typeBtns: document.querySelectorAll(".type-btn"),
    sliderM1: document.getElementById("slider-m1"),
    sliderV1: document.getElementById("slider-v1"),
    sliderM2: document.getElementById("slider-m2"),
    sliderV2: document.getElementById("slider-v2"),
    valM1: document.getElementById("val-m1"),
    valV1: document.getElementById("val-v1"),
    valM2: document.getElementById("val-m2"),
    valV2: document.getElementById("val-v2"),
    challengeDataStrip: document.getElementById("challenge-data-strip"),
    prefixAnswer: document.getElementById("prefix-answer"),
    inputAnswer: document.getElementById("input-answer"),
    unitAnswer: document.getElementById("unit-answer"),
    btnVerify: document.getElementById("btn-verify"),
    stepsPanel: document.getElementById("steps-panel"),
    stepsList: document.getElementById("steps-list"),
    feedbackBox: document.getElementById("feedback-box"),
    btnNext: document.getElementById("btn-next"),
    bestScoreDisplay: document.getElementById("best-score-display"),
    summaryModal: document.getElementById("summary-modal"),
    summaryIcon: document.getElementById("summary-icon"),
    summaryTitle: document.getElementById("summary-title"),
    summarySubtitle: document.getElementById("summary-subtitle"),
    sumHits: document.getElementById("sum-hits"),
    sumScore: document.getElementById("sum-score"),
    sumStreak: document.getElementById("sum-streak"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnOpenLab: document.getElementById("btn-open-lab")
  };

  const ctx = el.canvas.getContext("2d");

  // --------------------------------------------------------------------------
  // Áudio Web Audio API (100% offline)
  // --------------------------------------------------------------------------
  function playTone(type) {
    if (state.muted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!state.audioCtx) state.audioCtx = new AudioCtx();
      if (state.audioCtx.state === "suspended") state.audioCtx.resume();
      const now = state.audioCtx.currentTime;
      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(state.audioCtx.destination);

      if (type === "hit") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(65, now + 0.12);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (type === "ok") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.16);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.29);
      } else if (type === "err") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.linearRampToValueAtTime(155, now + 0.18);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.07);
      }
    } catch (e) {}
  }

  // --------------------------------------------------------------------------
  // Geometria e Física do Trilho
  // --------------------------------------------------------------------------
  function setupCanvasHiDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    el.canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function isLightTheme() {
    return document.documentElement.getAttribute("data-hub-theme") === "light";
  }

  function cartHalfWidthMeters(m) {
    return 0.55 + m * 0.09; // largura física proporcional à massa
  }

  function xToPx(mx) {
    const left = 36;
    const right = LOGICAL_WIDTH - 36;
    return left + ((mx - TRACK_MIN_X) / (TRACK_MAX_X - TRACK_MIN_X)) * (right - left);
  }

  function resetTrack(autoRun) {
    state.x1 = -4.2;
    state.x2 = 3.2;
    state.v1 = state.v1Init;
    state.v2 = state.v2Init;
    state.collided = false;
    state.impactFlash = 0;
    state.running = Boolean(autoRun);
    updateLaunchButton();
    updateStatusText();
    updateLiveTable();
  }

  function updateLaunchButton() {
    el.btnLaunch.textContent = state.running ? "⏸ Pausar" : "▶ Lançar";
  }

  function updateStatusText() {
    if (state.collided) {
      el.simStatus.textContent = state.colType === "inelastica"
        ? "Choque Inelástico concluído (acoplados)"
        : "Choque Elástico concluído (Ec conservada)";
    } else if (state.v1Init <= state.v2Init) {
      el.simStatus.textContent = "Atenção: v₁ ≤ v₂ (carrinhos não se alcançam)";
    } else if (state.running) {
      el.simStatus.textContent = "Em movimento — aproximando-se...";
    } else {
      el.simStatus.textContent = "Pronto para lançar";
    }
  }

  function updateLiveTable() {
    const out = computeCollisionOutcome(state.m1, state.v1Init, state.m2, state.v2Init, state.colType);
    el.tbQ1Pre.textContent = fmtSigned(out.q1Pre);
    el.tbQ2Pre.textContent = fmtSigned(out.q2Pre);
    el.tbQtPre.innerHTML = "<strong>" + fmtSigned(out.qtPre) + "</strong>";
    el.tbEcPre.textContent = fmtNum(out.ecPre, 1) + " J";

    const canRevealPost = state.mode === "lab"
      ? state.collided
      : (state.solvedCurrent || state.attemptedCurrent);

    if (canRevealPost) {
      el.tbQ1Post.textContent = fmtSigned(out.q1Post);
      el.tbQ2Post.textContent = fmtSigned(out.q2Post);
      el.tbQtPost.innerHTML = "<strong>" + fmtSigned(out.qtPost) + "</strong>";
      el.tbEcPost.textContent = fmtNum(out.ecPost, 1) + " J";
      el.impulseStrip.innerHTML =
        "Impulso no choque: <strong>I₁ = ΔQ₁ = " + fmtSigned(out.imp1) +
        " N·s</strong> &nbsp;|&nbsp; <strong>I₂ = ΔQ₂ = " + fmtSigned(out.imp2) + " N·s</strong>";
    } else {
      el.tbQ1Post.textContent = "?";
      el.tbQ2Post.textContent = "?";
      el.tbQtPost.innerHTML = "<strong>?</strong>";
      el.tbEcPost.textContent = "?";
      el.impulseStrip.innerHTML = "Impulso no choque: <strong>I₁ = ΔQ₁ = ?</strong> &nbsp;|&nbsp; <strong>I₂ = ΔQ₂ = ?</strong>";
    }
  }

  function stepPhysics(dt) {
    if (state.impactFlash > 0) {
      state.impactFlash = Math.max(0, state.impactFlash - dt * 1.8);
    }
    if (!state.running) return;
    const effDt = Math.min(0.032, dt) * (state.slowMo ? 0.35 : 1.0);
    const hw1 = cartHalfWidthMeters(state.m1);
    const hw2 = cartHalfWidthMeters(state.m2);

    state.x1 += state.v1 * effDt;
    state.x2 += state.v2 * effDt;

    // Detecção de colisão entre os dois carrinhos
    if (!state.collided && (state.x1 + hw1 >= state.x2 - hw2)) {
      const contact = (state.x1 + hw1 + state.x2 - hw2) / 2;
      state.x1 = contact - hw1;
      state.x2 = contact + hw2;
      state.impactX = contact;

      const out = computeCollisionOutcome(state.m1, state.v1Init, state.m2, state.v2Init, state.colType);
      state.v1 = out.v1Post;
      state.v2 = out.v2Post;
      state.collided = true;
      state.impactFlash = 1.0;

      playTone("hit");
      updateStatusText();
      updateLiveTable();
    }

    // Para suavemente se algum carrinho atingir as extremidades do trilho
    if (state.x1 - hw1 <= TRACK_MIN_X) {
      state.x1 = TRACK_MIN_X + hw1;
      state.running = false;
      updateLaunchButton();
    }
    if (state.x2 + hw2 >= TRACK_MAX_X) {
      state.x2 = TRACK_MAX_X - hw2;
      state.running = false;
      updateLaunchButton();
    }
  }

  // --------------------------------------------------------------------------
  // Renderização HiDPI
  // --------------------------------------------------------------------------
  function drawVelocityVector(cx, cy, v, color) {
    if (Math.abs(v) < 0.05) {
      ctx.fillStyle = isLightTheme() ? "#475569" : "#94a3b8";
      ctx.font = "800 11px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("v = 0", cx, cy - 8);
      return;
    }
    const len = Math.max(22, Math.min(88, Math.abs(v) * 8.2)) * Math.sign(v);
    const xEnd = cx + len;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(xEnd, cy);
    ctx.stroke();

    const dir = Math.sign(v);
    ctx.beginPath();
    ctx.moveTo(xEnd, cy);
    ctx.lineTo(xEnd - dir * 8, cy - 5);
    ctx.lineTo(xEnd - dir * 8, cy + 5);
    ctx.closePath();
    ctx.fill();

    ctx.font = "800 11.5px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText(fmtSigned(v) + " m/s", cx + len / 2, cy - 9);
    ctx.restore();
  }

  function drawCart(mx, m, v, fill, stroke, label) {
    const hwPx = (cartHalfWidthMeters(m) / (TRACK_MAX_X - TRACK_MIN_X)) * (LOGICAL_WIDTH - 72);
    const cx = xToPx(mx);
    const trackY = 232;
    const h = 42 + m * 2.2;
    const yTop = trackY - 12 - h;

    // Rodas
    ctx.fillStyle = isLightTheme() ? "#0f172a" : "#e2e8f0";
    ctx.beginPath();
    ctx.arc(cx - hwPx * 0.58, trackY - 6, 6, 0, Math.PI * 2);
    ctx.arc(cx + hwPx * 0.58, trackY - 6, 6, 0, Math.PI * 2);
    ctx.fill();

    // Corpo
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - hwPx, yTop, hwPx * 2, h, 8);
    ctx.fill();
    ctx.stroke();

    // Rótulo massa
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 12.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, cx, yTop + h * 0.44);
    ctx.font = "800 11px ui-monospace, monospace";
    ctx.fillText(m + " kg", cx, yTop + h * 0.76);

    // Vetor velocidade acima do carrinho
    drawVelocityVector(cx, yTop - 22, v, fill);
  }

  function renderCanvas() {
    const light = isLightTheme();
    ctx.fillStyle = light ? "#f8fafc" : "#070e1c";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Título do tipo de colisão no canto superior esquerdo
    ctx.fillStyle = light ? "#0f172a" : "#e2e8f0";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "left";
    const modeTitle = state.colType === "inelastica"
      ? "Trilho Sem Atrito • Colisão Perfeitamente Inelástica (e = 0)"
      : "Trilho Sem Atrito • Colisão Perfeitamente Elástica (e = 1)";
    ctx.fillText(modeTitle, 24, 26);

    // Indicação de sentido positivo
    ctx.fillStyle = light ? "#475569" : "#94a3b8";
    ctx.font = "700 11px ui-monospace, monospace";
    ctx.textAlign = "right";
    ctx.fillText("← (−)   Sentido (+) →", LOGICAL_WIDTH - 24, 26);

    // Régua / Trilho horizontal graduado
    const trackY = 232;
    ctx.fillStyle = light ? "#cbd5e1" : "#1e293b";
    ctx.beginPath();
    ctx.roundRect(24, trackY, LOGICAL_WIDTH - 48, 18, 6);
    ctx.fill();

    // Marcações de posição (-10 m a +10 m)
    ctx.strokeStyle = light ? "#64748b" : "#475569";
    ctx.fillStyle = light ? "#475569" : "#94a3b8";
    ctx.font = "600 10px ui-monospace, monospace";
    ctx.textAlign = "center";
    for (let x = TRACK_MIN_X; x <= TRACK_MAX_X; x += 2) {
      const px = xToPx(x);
      ctx.beginPath();
      ctx.moveTo(px, trackY);
      ctx.lineTo(px, trackY + (x === 0 ? 18 : 10));
      ctx.stroke();
      ctx.fillText(x + "m", px, trackY + 34);
    }

    // Batentes laterais
    ctx.fillStyle = light ? "#334155" : "#475569";
    ctx.fillRect(24, trackY - 26, 8, 44);
    ctx.fillRect(LOGICAL_WIDTH - 32, trackY - 26, 8, 44);

    // Carrinhos
    drawCart(state.x1, state.m1, state.v1, "#0284c7", "#bae6fd", "C1");
    drawCart(state.x2, state.m2, state.v2, "#ea580c", "#fed7aa", "C2");

    // Acoplamento magnético visual na colisão inelástica
    if (state.collided && state.colType === "inelastica") {
      const hw1 = cartHalfWidthMeters(state.m1);
      const joinPx = xToPx(state.x1 + hw1);
      ctx.fillStyle = "#c084fc";
      ctx.beginPath();
      ctx.roundRect(joinPx - 5, trackY - 38, 10, 14, 3);
      ctx.fill();
    }

    // Flash de impacto e vetores de Impulso (3ª Lei de Newton)
    if (state.impactFlash > 0) {
      const ix = xToPx(state.impactX);
      const iy = trackY - 36;
      ctx.save();
      ctx.globalAlpha = state.impactFlash;
      ctx.beginPath();
      ctx.arc(ix, iy, 12 + (1 - state.impactFlash) * 34, 0, Math.PI * 2);
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#fde68a";
      ctx.font = "900 12px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("I₁ = −I₂", ix, iy - 42);
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Modos, Desafios e HUD
  // --------------------------------------------------------------------------
  function getCurrentChallenge() {
    return state.series[state.roundIndex] || null;
  }

  function syncLabUI() {
    el.sliderM1.value = String(state.m1);
    el.sliderV1.value = String(state.v1Init);
    el.sliderM2.value = String(state.m2);
    el.sliderV2.value = String(state.v2Init);
    el.valM1.textContent = state.m1 + " kg";
    el.valV1.textContent = fmtSigned(state.v1Init) + " m/s";
    el.valM2.textContent = state.m2 + " kg";
    el.valV2.textContent = fmtSigned(state.v2Init) + " m/s";

    el.typeBtns.forEach(function (b) {
      const act = b.getAttribute("data-coltype") === state.colType;
      b.classList.toggle("active", act);
      b.setAttribute("aria-pressed", act ? "true" : "false");
    });
  }

  function updateHUD() {
    el.hudRound.textContent = (state.roundIndex + 1) + " / " + state.series.length;
    el.hudStreak.textContent = state.streak + " 🔥";
    el.hudScore.textContent = String(state.score);
    el.hudHits.textContent = String(state.hits);

    if (window.HubBridge) {
      const prog = window.HubBridge.getProgresso(SLUG);
      if (prog && prog.melhorPontuacao !== null && prog.melhorPontuacao !== undefined) {
        el.bestScoreDisplay.textContent = prog.melhorPontuacao + " pts";
      }
    }
  }

  function setFeedback(html, status) {
    el.feedbackBox.innerHTML = html;
    el.feedbackBox.classList.remove("ok", "err");
    if (status === "ok") el.feedbackBox.classList.add("ok");
    if (status === "err") el.feedbackBox.classList.add("err");
  }

  function startMode() {
    if (state.mode === "lab") {
      el.levelSelector.hidden = true;
      el.hudBar.hidden = true;
      el.panelLab.hidden = false;
      el.panelDesafio.hidden = true;
      el.btnSteps.disabled = true;
      el.stepsPanel.hidden = true;
      el.btnNext.hidden = true;

      el.missionTag.textContent = "MODO 1 • LABORATÓRIO LIVRE";
      el.contextBadge.textContent = "💥 Conservação de Q & Impulso";
      el.missionTitle.textContent = "Ajuste massas, velocidades iniciais e tipo de colisão, depois clique em Lançar!";
      el.missionStory.textContent = "Compare colisões perfeitamente inelásticas (seguem juntos, E_c diminui) e elásticas (Q_total e E_c,total se conservam) acompanhando a tabela ao vivo.";
      syncLabUI();
      resetTrack(false);
      setFeedback("Ajuste os controles à direita e clique em <strong>▶ Lançar</strong> para assistir ao choque e conferir a tabela Antes/Depois!", "");
      updateHUD();
      return;
    }

    el.levelSelector.hidden = false;
    el.hudBar.hidden = false;
    el.panelLab.hidden = true;
    el.panelDesafio.hidden = false;

    state.series = shuffleArray(CHALLENGES_BANK[state.level]).slice(0, SERIES_LENGTH);
    state.roundIndex = 0;
    state.score = 0;
    state.hits = 0;
    state.streak = 0;
    state.bestStreak = 0;
    el.summaryModal.hidden = true;
    loadChallenge();
  }

  function loadChallenge() {
    const ch = getCurrentChallenge();
    if (!ch) return;

    state.attemptedCurrent = false;
    state.solvedCurrent = false;
    state.colType = ch.colType;
    state.m1 = ch.m1;
    state.v1Init = ch.v1;
    state.m2 = ch.m2;
    state.v2Init = ch.v2;

    resetTrack(false);

    el.btnSteps.disabled = true;
    el.btnSteps.setAttribute("aria-expanded", "false");
    el.stepsPanel.hidden = true;
    el.btnNext.hidden = true;
    el.btnVerify.disabled = false;

    const lvlLabel = state.level === "facil" ? "FÁCIL" : state.level === "medio" ? "MÉDIO" : "DIFÍCIL";
    el.missionTag.textContent = "DESAFIO " + (state.roundIndex + 1) + " • " + lvlLabel;
    el.contextBadge.textContent = ch.badge;
    el.missionTitle.textContent = ch.title;
    el.missionStory.textContent = ch.story;

    el.challengeDataStrip.innerHTML = ch.pills
      .map(function (p) { return '<span class="data-pill">' + p + "</span>"; })
      .join("");

    el.prefixAnswer.textContent = ch.prefix;
    el.unitAnswer.textContent = ch.unit;
    el.inputAnswer.value = "";

    el.stepsList.innerHTML = "";
    ch.steps.forEach(function (html) {
      const li = document.createElement("li");
      li.innerHTML = html;
      el.stepsList.appendChild(li);
    });

    setFeedback("Calcule usando <strong>Q_antes = Q_depois</strong> e <strong>I = F·Δt = ΔQ</strong> (atenção ao sinal). Após a tentativa, a <strong>📖 Resolução Passo a Passo</strong> é liberada!", "");
    updateHUD();
  }

  function verifyChallenge() {
    if (state.solvedCurrent) return;
    const ch = getCurrentChallenge();
    if (!ch) return;

    const val = parseUserNumber(el.inputAnswer.value);
    if (!Number.isFinite(val)) {
      setFeedback("Digite um valor numérico válido antes de confirmar.", "err");
      playTone("err");
      return;
    }

    el.btnSteps.disabled = false;
    if (nearlyEqual(val, ch.expected, 0.08)) {
      const firstTry = !state.attemptedCurrent;
      state.attemptedCurrent = true;
      state.solvedCurrent = true;
      state.hits += 1;
      state.streak += 1;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;

      const base = state.level === "facil" ? 100 : state.level === "medio" ? 140 : 180;
      const pts = (firstTry ? base : Math.round(base * 0.65)) + (state.streak - 1) * 15;
      state.score += pts;

      playTone("ok");
      el.btnVerify.disabled = true;
      el.btnNext.hidden = false;
      el.btnNext.textContent = state.roundIndex === state.series.length - 1 ? "Ver Resumo Final 🏆" : "Próximo Desafio →";

      // Dispara a colisão ao vivo para confirmar o resultado!
      resetTrack(true);
      updateLiveTable();

      setFeedback(
        "💥 Excelente! <strong>" + ch.prefix + " " + fmtNum(ch.expected) + " " + ch.unit +
          "</strong> confirmado! Veja o choque acontecendo no trilho. <strong>(+" + pts + " pts)</strong>",
        "ok"
      );

      if (window.HubBridge) {
        window.HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 1 });
      }
      updateHUD();
    } else {
      state.attemptedCurrent = true;
      state.streak = 0;
      playTone("err");
      updateLiveTable();
      setFeedback(
        "Ainda não coincidiu! Confira os sinais das velocidades e a fórmula aplicada — ou abra a <strong>📖 Resolução Passo a Passo</strong>.",
        "err"
      );
      updateHUD();
    }
  }

  function showSummary() {
    el.sumHits.textContent = state.hits + " / " + state.series.length;
    el.sumScore.textContent = state.score + " pts";
    el.sumStreak.textContent = state.bestStreak + " 🔥";

    const ratio = state.hits / state.series.length;
    if (ratio >= 0.85) {
      el.summaryIcon.textContent = "🏆";
      el.summaryTitle.textContent = "Domínio de Colisões e Impulso!";
      el.summarySubtitle.textContent = "Excelente aplicação de conservação da quantidade de movimento, impulso e colisões elásticas.";
    } else if (ratio >= 0.5) {
      el.summaryIcon.textContent = "🌟";
      el.summaryTitle.textContent = "Ótimo Desempenho!";
      el.summarySubtitle.textContent = "Você consolidou bem a relação entre quantidade de movimento, impulso e energia cinética.";
    } else {
      el.summaryIcon.textContent = "💥";
      el.summaryTitle.textContent = "Série Concluída!";
      el.summarySubtitle.textContent = "Teste novos cenários no Laboratório Livre em câmera lenta e tente novamente.";
    }

    if (window.HubBridge) {
      window.HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 0 });
    }
    updateHUD();
    el.summaryModal.hidden = false;
  }

  // --------------------------------------------------------------------------
  // Loop e Eventos
  // --------------------------------------------------------------------------
  function animLoop(ts) {
    if (!state.lastFrameTs) state.lastFrameTs = ts;
    const dt = (ts - state.lastFrameTs) / 1000;
    state.lastFrameTs = ts;

    stepPhysics(dt);
    renderCanvas();
    requestAnimationFrame(animLoop);
  }

  function bindEvents() {
    el.modeTabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const mode = btn.getAttribute("data-mode");
        if (mode === state.mode) return;
        state.mode = mode;
        el.modeTabs.forEach(function (t) {
          const active = t.getAttribute("data-mode") === mode;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        playTone("click");
        startMode();
      });
    });

    el.levelBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const lvl = btn.getAttribute("data-level");
        if (lvl === state.level) return;
        state.level = lvl;
        el.levelBtns.forEach(function (b) {
          const active = b.getAttribute("data-level") === lvl;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        playTone("click");
        startMode();
      });
    });

    el.btnLaunch.addEventListener("click", function () {
      if (!state.running && state.collided) {
        resetTrack(true);
      } else {
        state.running = !state.running;
        updateLaunchButton();
        updateStatusText();
      }
      playTone("click");
    });

    el.btnSlow.addEventListener("click", function () {
      state.slowMo = !state.slowMo;
      el.btnSlow.classList.toggle("active", state.slowMo);
      el.btnSlow.setAttribute("aria-pressed", state.slowMo ? "true" : "false");
      playTone("click");
    });

    el.btnResetTrack.addEventListener("click", function () {
      resetTrack(false);
      playTone("click");
    });

    el.btnRestartSeries.addEventListener("click", startMode);

    el.btnMute.addEventListener("click", function () {
      state.muted = !state.muted;
      el.btnMute.setAttribute("aria-pressed", state.muted ? "true" : "false");
      el.btnMute.textContent = state.muted ? "🔇 Som: Mudo" : "🔊 Som: Ligado";
    });

    el.btnSteps.addEventListener("click", function () {
      if (el.btnSteps.disabled) return;
      const show = el.stepsPanel.hidden;
      el.stepsPanel.hidden = !show;
      el.btnSteps.setAttribute("aria-expanded", show ? "true" : "false");
      if (show) el.stepsPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    el.btnCloseSteps.addEventListener("click", function () {
      el.stepsPanel.hidden = true;
      el.btnSteps.setAttribute("aria-expanded", "false");
    });

    // Controles do Laboratório Livre
    el.typeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.colType = btn.getAttribute("data-coltype");
        syncLabUI();
        resetTrack(false);
        playTone("click");
      });
    });

    function onLabSlider() {
      state.m1 = Number(el.sliderM1.value);
      state.v1Init = Number(el.sliderV1.value);
      state.m2 = Number(el.sliderM2.value);
      state.v2Init = Number(el.sliderV2.value);
      syncLabUI();
      resetTrack(false);
    }
    el.sliderM1.addEventListener("input", onLabSlider);
    el.sliderV1.addEventListener("input", onLabSlider);
    el.sliderM2.addEventListener("input", onLabSlider);
    el.sliderV2.addEventListener("input", onLabSlider);

    document.querySelectorAll(".btn-step[data-p]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const p = btn.getAttribute("data-p");
        const dir = Number(btn.getAttribute("data-dir"));
        if (p === "m1") state.m1 = Math.max(1, Math.min(8, state.m1 + dir));
        else if (p === "v1") state.v1Init = Math.max(-10, Math.min(10, state.v1Init + dir));
        else if (p === "m2") state.m2 = Math.max(1, Math.min(8, state.m2 + dir));
        else if (p === "v2") state.v2Init = Math.max(-10, Math.min(10, state.v2Init + dir));
        syncLabUI();
        resetTrack(false);
        playTone("click");
      });
    });

    el.btnVerify.addEventListener("click", verifyChallenge);
    el.inputAnswer.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") verifyChallenge();
    });

    el.btnNext.addEventListener("click", function () {
      if (state.roundIndex < state.series.length - 1) {
        state.roundIndex += 1;
        loadChallenge();
      } else {
        showSummary();
      }
    });

    el.btnPlayAgain.addEventListener("click", startMode);
    el.btnOpenLab.addEventListener("click", function () {
      el.summaryModal.hidden = true;
      state.mode = "lab";
      el.modeTabs.forEach(function (t) {
        const active = t.getAttribute("data-mode") === "lab";
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      startMode();
    });

    // Pointer Event no canvas: tocar/clicar no trilho lança ou pausa rapidamente
    el.canvas.addEventListener("pointerdown", function () {
      if (state.mode !== "lab") return;
      if (!state.running && state.collided) resetTrack(true);
      else {
        state.running = !state.running;
        updateLaunchButton();
        updateStatusText();
      }
    });

    window.addEventListener("resize", setupCanvasHiDPI);
  }

  setupCanvasHiDPI();
  bindEvents();
  startMode();
  requestAnimationFrame(animLoop);
})();
