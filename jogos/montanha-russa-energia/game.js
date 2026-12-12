// ============================================================================
// Montanha-Russa da Energia Mecânica — 1º Ano EM (BNCC EM13CNT101 / EM13CNT204)
// 100% Offline • Canvas HiDPI • Física em Tempo Real • Pointer Events • HubBridge
// ============================================================================
(function () {
  "use strict";

  const SLUG = "montanha-russa-energia";
  const LOGICAL_WIDTH = 620;
  const LOGICAL_HEIGHT = 420;
  const TRACK_X_SPAN = 40; // metros horizontais
  const TRACK_H_MAX = 20;  // metros verticais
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

  // --------------------------------------------------------------------------
  // Perfis de Trilho (u em [0, 1] -> altura h em [0, 20] metros)
  // --------------------------------------------------------------------------
  function trackHeightFunc(type, u) {
    if (type === "vale") {
      // Parábola simétrica suave: h(0)=20, h(0.5)=0, h(1)=20
      const d = (u - 0.5) / 0.5;
      return TRACK_H_MAX * d * d;
    }
    if (type === "colina") {
      // Descida alta -> vale (h=0 em u=0.35) -> colina (h=10 em u=0.62) -> vale (h=2 em u=0.80) -> subida final (h=20 em u=1)
      if (u <= 0.35) {
        const t = u / 0.35;
        return 20 * Math.pow(1 - t, 2);
      }
      if (u <= 0.62) {
        const t = (u - 0.35) / 0.27;
        return 10 * 0.5 * (1 - Math.cos(Math.PI * t));
      }
      if (u <= 0.80) {
        const t = (u - 0.62) / 0.18;
        return 2 + 8 * 0.5 * (1 + Math.cos(Math.PI * t));
      }
      const t = (u - 0.80) / 0.20;
      return 2 + 18 * t * t;
    }
    // "rampa": descida esquerda -> trecho plano no vale (h=0) -> rampa suave à direita
    if (u <= 0.35) {
      const t = u / 0.35;
      return 20 * Math.pow(1 - t, 2);
    }
    if (u <= 0.58) {
      return 0;
    }
    const t = (u - 0.58) / 0.42;
    return 20 * t * t;
  }

  function buildTrackTable(type) {
    const N = 260;
    const pts = [];
    let sAcc = 0;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const x = u * TRACK_X_SPAN;
      const h = trackHeightFunc(type, u);
      if (i > 0) {
        const dx = x - pts[i - 1].x;
        const dh = h - pts[i - 1].h;
        sAcc += Math.hypot(dx, dh);
      }
      pts.push({ u: u, x: x, h: h, s: sAcc });
    }
    // Pré-calcula tangentes unitárias (dx/ds, dh/ds)
    for (let i = 0; i <= N; i++) {
      const i0 = Math.max(0, i - 1);
      const i1 = Math.min(N, i + 1);
      const ds = Math.max(1e-6, pts[i1].s - pts[i0].s);
      pts[i].cosT = (pts[i1].x - pts[i0].x) / ds;
      pts[i].sinT = (pts[i1].h - pts[i0].h) / ds;
    }
    return { type: type, pts: pts, totalS: sAcc };
  }

  function sampleTrackByS(track, s) {
    const pts = track.pts;
    const clamped = Math.max(0, Math.min(track.totalS, s));
    let lo = 0;
    let hi = pts.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (pts[mid].s <= clamped) lo = mid;
      else hi = mid;
    }
    const p0 = pts[lo];
    const p1 = pts[hi];
    const span = Math.max(1e-6, p1.s - p0.s);
    const t = (clamped - p0.s) / span;
    return {
      s: clamped,
      x: p0.x + (p1.x - p0.x) * t,
      h: p0.h + (p1.h - p0.h) * t,
      cosT: p0.cosT + (p1.cosT - p0.cosT) * t,
      sinT: p0.sinT + (p1.sinT - p0.sinT) * t
    };
  }

  function findLeftSForHeight(track, targetH) {
    const pts = track.pts;
    const hClamped = Math.max(0, Math.min(TRACK_H_MAX, targetH));
    // Percorre o ramo esquerdo (até o primeiro mínimo)
    for (let i = 0; i < pts.length - 1; i++) {
      if (pts[i].h >= hClamped && pts[i + 1].h <= hClamped) {
        const denom = Math.max(1e-6, pts[i].h - pts[i + 1].h);
        const t = (pts[i].h - hClamped) / denom;
        return pts[i].s + (pts[i + 1].s - pts[i].s) * t;
      }
      if (pts[i + 1].h > pts[i].h) break;
    }
    return 0;
  }

  // --------------------------------------------------------------------------
  // Banco de Desafios Quantitativos (18 desafios verificados, g = 10 m/s²)
  // --------------------------------------------------------------------------
  const CHALLENGES_BANK = {
    facil: [
      {
        badge: "🔋 Energia Potencial",
        title: "Energia Potencial Gravitacional no topo",
        story: "Um carrinho de massa m = 2 kg é posicionado em repouso no topo de uma colina a h₀ = 15 m (g = 10 m/s², sem atrito). Qual é a sua Energia Potencial Gravitacional E_p nesse ponto?",
        track: "vale", h0: 15, m: 2, g: 10, mu: 0, v0: 0,
        pills: ["m = 2 kg", "h₀ = 15 m", "g = 10 m/s²", "Sem atrito"],
        prefix: "E_p =", unit: "J", expected: 300,
        steps: [
          "<strong>1. Fórmula:</strong> A Energia Potencial Gravitacional é dada por <strong>E_p = m · g · h</strong>.",
          "<strong>2. Substituição:</strong> E_p = 2 · 10 · 15 = <strong>300 J</strong>."
        ]
      },
      {
        badge: "⚡ Conservação no Vale",
        title: "Energia Cinética no ponto mais baixo",
        story: "Um carrinho de massa m = 4 kg é solto do repouso a h₀ = 10 m em um trilho sem atrito (g = 10 m/s²). Qual é sua Energia Cinética E_c ao passar pelo fundo do vale (h = 0)?",
        track: "vale", h0: 10, m: 4, g: 10, mu: 0, v0: 0,
        pills: ["m = 4 kg", "h₀ = 10 m", "h_vale = 0 m", "Sem atrito"],
        prefix: "E_c =", unit: "J", expected: 400,
        steps: [
          "<strong>1. Energia inicial:</strong> No topo (v = 0), toda energia é potencial: E_m = E_p0 = 4 · 10 · 10 = <strong>400 J</strong>.",
          "<strong>2. No fundo do vale (h = 0):</strong> Como não há atrito, toda energia potencial converte-se em cinética: <strong>E_c = 400 J</strong>."
        ]
      },
      {
        badge: "🎢 Colina Intermediária",
        title: "Divisão entre E_p e E_c durante o percurso",
        story: "Um carrinho de massa m = 5 kg parte do repouso a h₀ = 12 m sem atrito (g = 10 m/s²). Ao passar por um trecho elevado de altura h = 4 m, qual é a sua Energia Cinética E_c?",
        track: "colina", h0: 12, m: 5, g: 10, mu: 0, v0: 0,
        pills: ["m = 5 kg", "h₀ = 12 m", "h = 4 m", "Sem atrito"],
        prefix: "E_c =", unit: "J", expected: 400,
        steps: [
          "<strong>1. Energia Mecânica Total:</strong> E_m = m·g·h₀ = 5 · 10 · 12 = <strong>600 J</strong>.",
          "<strong>2. Potencial em h = 4 m:</strong> E_p = 5 · 10 · 4 = <strong>200 J</strong>.",
          "<strong>3. Cinética restante:</strong> E_c = E_m − E_p = 600 − 200 = <strong>400 J</strong>."
        ]
      },
      {
        badge: "🏎️ Energia Cinética",
        title: "Cálculo direto de E_c = m·v² / 2",
        story: "Um carrinho de massa m = 4 kg passa pelo fundo plano do trilho com velocidade v = 10 m/s. Calcule a sua Energia Cinética E_c nesse instante.",
        track: "rampa", h0: 5, m: 4, g: 10, mu: 0, v0: 0,
        pills: ["m = 4 kg", "v = 10 m/s", "h = 0 m"],
        prefix: "E_c =", unit: "J", expected: 200,
        steps: [
          "<strong>1. Fórmula:</strong> E_c = m · v² / 2.",
          "<strong>2. Cálculo:</strong> E_c = 4 · 10² / 2 = 4 · 100 / 2 = <strong>200 J</strong>."
        ]
      },
      {
        badge: "⚖️ Energia Mecânica",
        title: "Soma das energias em movimento",
        story: "Um carrinho de massa m = 2 kg encontra-se a uma altura h = 8 m movendo-se a v = 10 m/s (g = 10 m/s²). Qual é a sua Energia Mecânica Total E_m = E_c + E_p?",
        track: "vale", h0: 13, m: 2, g: 10, mu: 0, v0: 0,
        pills: ["m = 2 kg", "h = 8 m", "v = 10 m/s", "g = 10 m/s²"],
        prefix: "E_m =", unit: "J", expected: 260,
        steps: [
          "<strong>1. Energia Potencial:</strong> E_p = 2 · 10 · 8 = <strong>160 J</strong>.",
          "<strong>2. Energia Cinética:</strong> E_c = 2 · 10² / 2 = <strong>100 J</strong>.",
          "<strong>3. Energia Mecânica Total:</strong> E_m = 160 + 100 = <strong>260 J</strong>."
        ]
      },
      {
        badge: "🏔️ Altura Máxima",
        title: "Conservação de altura sem atrito",
        story: "Sem atrito nos trilhos, um carrinho de massa m = 3 kg é abandonado do repouso a h₀ = 14 m no lado esquerdo do vale em U. Qual a altura máxima h_máx que ele atinge no lado direito?",
        track: "vale", h0: 14, m: 3, g: 10, mu: 0, v0: 0,
        pills: ["m = 3 kg", "h₀ = 14 m", "v₀ = 0", "Sem atrito"],
        prefix: "h_máx =", unit: "m", expected: 14,
        steps: [
          "<strong>1. Sistema conservativo:</strong> Sem atrito, E_m não se dissipa.",
          "<strong>2. Ponto de retorno (v = 0):</strong> m·g·h_máx = m·g·h₀ ⇒ <strong>h_máx = 14 m</strong>."
        ]
      }
    ],
    medio: [
      {
        badge: "💨 Velocidade no Vale",
        title: "Velocidade máxima a partir de h₀ = 20 m",
        story: "Um carrinho é solto do repouso a h₀ = 20 m em um trilho sem atrito (g = 10 m/s²). Calcule sua velocidade v ao passar pelo ponto mais baixo (h = 0).",
        track: "vale", h0: 20, m: 3, g: 10, mu: 0, v0: 0,
        pills: ["h₀ = 20 m", "h_vale = 0 m", "g = 10 m/s²", "Sem atrito"],
        prefix: "v =", unit: "m/s", expected: 20,
        steps: [
          "<strong>1. Conservação:</strong> m·v²/2 = m·g·h₀ ⇒ v = √(2 · g · h₀) (independe da massa!).",
          "<strong>2. Cálculo:</strong> v = √(2 · 10 · 20) = √400 = <strong>20 m/s</strong>."
        ]
      },
      {
        badge: "💨 Queda de 5 m",
        title: "Independência da massa na descida",
        story: "Um carrinho pesado de massa m = 6 kg é solto do repouso a h₀ = 5 m sem atrito (g = 10 m/s²). Qual é a velocidade v no fundo do vale (h = 0)?",
        track: "rampa", h0: 5, m: 6, g: 10, mu: 0, v0: 0,
        pills: ["m = 6 kg", "h₀ = 5 m", "g = 10 m/s²", "Sem atrito"],
        prefix: "v =", unit: "m/s", expected: 10,
        steps: [
          "<strong>1. Cancelamento da massa:</strong> m·v²/2 = m·g·h₀ ⇒ v = √(2 · g · h₀).",
          "<strong>2. Cálculo:</strong> v = √(2 · 10 · 5) = √100 = <strong>10 m/s</strong>."
        ]
      },
      {
        badge: "🎢 Topo da Lombada",
        title: "Velocidade em uma colina intermediária",
        story: "Um carrinho parte do repouso a h₀ = 15 m sem atrito (g = 10 m/s²). Com qual velocidade v ele passa pelo topo de uma lombada intermediária de altura h = 10 m?",
        track: "colina", h0: 15, m: 4, g: 10, mu: 0, v0: 0,
        pills: ["h₀ = 15 m", "h_colina = 10 m", "g = 10 m/s²", "Sem atrito"],
        prefix: "v =", unit: "m/s", expected: 10,
        steps: [
          "<strong>1. Desnível convertido em velocidade:</strong> Δh = h₀ − h = 15 − 10 = <strong>5 m</strong>.",
          "<strong>2. Velocidade:</strong> v = √(2 · g · Δh) = √(2 · 10 · 5) = √100 = <strong>10 m/s</strong>."
        ]
      },
      {
        badge: "💨 Raiz Exata",
        title: "Velocidade após queda de 7,2 m",
        story: "Abandonado do repouso a h₀ = 7,2 m em um trilho sem atrito (g = 10 m/s²), qual velocidade v o carrinho alcança no vale (h = 0)?",
        track: "vale", h0: 7.2, m: 2, g: 10, mu: 0, v0: 0,
        pills: ["h₀ = 7,2 m", "h_vale = 0 m", "g = 10 m/s²", "Sem atrito"],
        prefix: "v =", unit: "m/s", expected: 12,
        steps: [
          "<strong>1. Fórmula:</strong> v = √(2 · g · h₀).",
          "<strong>2. Cálculo:</strong> v = √(2 · 10 · 7,2) = √144 = <strong>12 m/s</strong>."
        ]
      },
      {
        badge: "⟋ Subida na Rampa",
        title: "Altura máxima atingida com v = 10 m/s",
        story: "Um carrinho passa pelo fundo do trilho (h = 0) com velocidade v = 10 m/s e sobe uma rampa sem atrito (g = 10 m/s²). Qual é a altura máxima h que ele alcança?",
        track: "rampa", h0: 5, m: 3, g: 10, mu: 0, v0: 0,
        pills: ["v_vale = 10 m/s", "g = 10 m/s²", "Sem atrito"],
        prefix: "h =", unit: "m", expected: 5,
        steps: [
          "<strong>1. Isolando h:</strong> m·g·h = m·v²/2 ⇒ h = v² / (2g).",
          "<strong>2. Cálculo:</strong> h = 10² / (2 · 10) = 100 / 20 = <strong>5 m</strong>."
        ]
      },
      {
        badge: "📐 Altura Intermediária",
        title: "Descobrir a altura a partir da velocidade",
        story: "Um carrinho de massa m = 2 kg parte do repouso a h₀ = 15 m sem atrito (g = 10 m/s²). Em certo ponto da pista, sua velocidade é v = 10 m/s. Qual é a altura h desse ponto?",
        track: "colina", h0: 15, m: 2, g: 10, mu: 0, v0: 0,
        pills: ["m = 2 kg", "h₀ = 15 m", "v = 10 m/s", "g = 10 m/s²"],
        prefix: "h =", unit: "m", expected: 10,
        steps: [
          "<strong>1. Energia Mecânica:</strong> E_m = 2 · 10 · 15 = <strong>300 J</strong>.",
          "<strong>2. Cinética no ponto:</strong> E_c = 2 · 10² / 2 = <strong>100 J</strong>.",
          "<strong>3. Potencial e altura:</strong> E_p = 300 − 100 = 200 J ⇒ h = 200 / (2 · 10) = <strong>10 m</strong>."
        ]
      }
    ],
    dificil: [
      {
        badge: "🔥 Dissipação por Atrito",
        title: "Energia térmica dissipada na travessia",
        story: "Um carrinho de massa m = 4 kg parte do repouso a h₀ = 15 m (g = 10 m/s²), percorre o vale com atrito e para momentaneamente no lado oposto a h_f = 12 m. Qual foi a energia dissipada em calor (E_térm)?",
        track: "vale", h0: 15, m: 4, g: 10, mu: 0.08, v0: 0,
        pills: ["m = 4 kg", "h₀ = 15 m", "h_f = 12 m", "Com atrito"],
        prefix: "E_térm =", unit: "J", expected: 120,
        steps: [
          "<strong>1. Energia inicial:</strong> E_m0 = 4 · 10 · 15 = <strong>600 J</strong>.",
          "<strong>2. Energia final no ponto de parada:</strong> E_mf = 4 · 10 · 12 = <strong>480 J</strong>.",
          "<strong>3. Energia dissipada:</strong> E_térm = E_m0 − E_mf = 600 − 480 = <strong>120 J</strong>."
        ]
      },
      {
        badge: "🔥 Atrito na Descida",
        title: "Calor gerado até o fundo do vale",
        story: "Um carrinho de m = 2 kg parte do repouso a h₀ = 20 m (g = 10 m/s²), mas devido ao atrito chega ao fundo do vale (h = 0) com velocidade v = 16 m/s. Quantos Joules foram dissipados por atrito?",
        track: "vale", h0: 20, m: 2, g: 10, mu: 0.14, v0: 0,
        pills: ["m = 2 kg", "h₀ = 20 m", "v_vale = 16 m/s", "Com atrito"],
        prefix: "E_térm =", unit: "J", expected: 144,
        steps: [
          "<strong>1. Energia inicial:</strong> E_m0 = 2 · 10 · 20 = <strong>400 J</strong>.",
          "<strong>2. Cinética real no vale:</strong> E_c = 2 · 16² / 2 = <strong>256 J</strong>.",
          "<strong>3. Energia dissipada:</strong> E_térm = 400 − 256 = <strong>144 J</strong>."
        ]
      },
      {
        badge: "📊 Eficiência Mecânica",
        title: "Rendimento energético do trajeto",
        story: "Um carrinho de m = 5 kg parte do repouso a h₀ = 20 m (g = 10 m/s²) e, sob atrito, atinge a altura máxima h_f = 16 m na subida oposta. Qual é a eficiência mecânica η (em %) desse trajeto?",
        track: "vale", h0: 20, m: 5, g: 10, mu: 0.08, v0: 0,
        pills: ["m = 5 kg", "h₀ = 20 m", "h_f = 16 m", "η = (E_mf/E_m0)·100%"],
        prefix: "η =", unit: "%", expected: 80,
        steps: [
          "<strong>1. Energias:</strong> E_m0 = 5 · 10 · 20 = 1000 J e E_mf = 5 · 10 · 16 = 800 J.",
          "<strong>2. Eficiência mecânica:</strong> η = (800 / 1000) · 100% = <strong>80%</strong>."
        ]
      },
      {
        badge: "💨 Velocidade com Perda",
        title: "Velocidade no vale após perda de 56 J",
        story: "Um carrinho de m = 2 kg parte do repouso a h₀ = 10 m (g = 10 m/s²) e dissipa exatamente 56 J por atrito até o fundo do vale (h = 0). Qual é a sua velocidade v ao chegar no vale?",
        track: "rampa", h0: 10, m: 2, g: 10, mu: 0.12, v0: 0,
        pills: ["m = 2 kg", "h₀ = 10 m", "E_térm = 56 J", "g = 10 m/s²"],
        prefix: "v =", unit: "m/s", expected: 12,
        steps: [
          "<strong>1. Energia inicial:</strong> E_m0 = 2 · 10 · 10 = <strong>200 J</strong>.",
          "<strong>2. Cinética restante:</strong> E_c = 200 − 56 = <strong>144 J</strong>.",
          "<strong>3. Velocidade:</strong> m·v²/2 = 144 ⇒ 2·v²/2 = 144 ⇒ v = √144 = <strong>12 m/s</strong>."
        ]
      },
      {
        badge: "📊 Eficiência no Vale",
        title: "Rendimento medido pela velocidade",
        story: "Um carrinho de m = 4 kg é solto de h₀ = 10 m (g = 10 m/s²) e chega ao fundo do vale (h = 0) com velocidade v = 10 m/s. Qual é a eficiência mecânica η (em %) da descida?",
        track: "vale", h0: 10, m: 4, g: 10, mu: 0.18, v0: 0,
        pills: ["m = 4 kg", "h₀ = 10 m", "v_vale = 10 m/s", "Com atrito"],
        prefix: "η =", unit: "%", expected: 50,
        steps: [
          "<strong>1. Energia inicial:</strong> E_m0 = 4 · 10 · 10 = <strong>400 J</strong>.",
          "<strong>2. Cinética no vale:</strong> E_c = 4 · 10² / 2 = <strong>200 J</strong>.",
          "<strong>3. Eficiência:</strong> η = (200 / 400) · 100% = <strong>50%</strong>."
        ]
      },
      {
        badge: "🎓 ENEM • Atrito",
        title: "Altura máxima após dissipar 25% da energia",
        story: "Um carrinho de m = 4 kg parte do repouso a h₀ = 16 m (g = 10 m/s²) e dissipa 25% de sua energia mecânica inicial por atrito até atingir o ponto mais alto na rampa oposta. Qual altura máxima h_f ele alcança?",
        track: "rampa", h0: 16, m: 4, g: 10, mu: 0.10, v0: 0,
        pills: ["m = 4 kg", "h₀ = 16 m", "Perda = 25%", "g = 10 m/s²"],
        prefix: "h_f =", unit: "m", expected: 12,
        steps: [
          "<strong>1. Energia inicial:</strong> E_m0 = 4 · 10 · 16 = <strong>640 J</strong>.",
          "<strong>2. Energia conservada (75%):</strong> E_mf = 0,75 · 640 = <strong>480 J</strong>.",
          "<strong>3. Altura máxima:</strong> h_f = 480 / (4 · 10) = <strong>12 m</strong> (75% de 16 m)."
        ]
      }
    ]
  };

  // --------------------------------------------------------------------------
  // Estado Global
  // --------------------------------------------------------------------------
  const state = {
    mode: "lab", // "lab" | "desafio"
    level: "facil",
    muted: false,
    // Parâmetros físicos
    trackType: "vale",
    track: buildTrackTable("vale"),
    h0: 12,
    m: 4,
    g: 10,
    mu: 0,
    // Estado dinâmico do carrinho
    s: 0,
    v: 0,
    eTotal: 0,
    eTerm: 0,
    running: true,
    slowMo: false,
    dragging: false,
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
    canvas: document.getElementById("coaster-canvas"),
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
    btnPlay: document.getElementById("btn-play"),
    btnSlow: document.getElementById("btn-slow"),
    btnResetCart: document.getElementById("btn-reset-cart"),
    simStatus: document.getElementById("sim-status"),
    readH: document.getElementById("read-h"),
    readV: document.getElementById("read-v"),
    readEc: document.getElementById("read-ec"),
    readEp: document.getElementById("read-ep"),
    readEm: document.getElementById("read-em"),
    readEt: document.getElementById("read-et"),
    panelLab: document.getElementById("panel-lab"),
    panelDesafio: document.getElementById("panel-desafio"),
    trackBtns: document.querySelectorAll(".track-btn"),
    sliderH0: document.getElementById("slider-h0"),
    sliderM: document.getElementById("slider-m"),
    sliderG: document.getElementById("slider-g"),
    sliderMu: document.getElementById("slider-mu"),
    valH0: document.getElementById("val-h0"),
    valM: document.getElementById("val-m"),
    valG: document.getElementById("val-g"),
    valMu: document.getElementById("val-mu"),
    challengeDataStrip: document.getElementById("challenge-data-strip"),
    labelAnswer: document.getElementById("label-answer"),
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
      if (type === "ok") {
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
  // Física e Reinicialização do Carrinho
  // --------------------------------------------------------------------------
  function resetCartToH0(autoRun) {
    state.s = findLeftSForHeight(state.track, state.h0);
    const sample = sampleTrackByS(state.track, state.s);
    state.v = 0;
    state.eTerm = 0;
    state.eTotal = state.m * state.g * sample.h;
    if (autoRun !== undefined) {
      state.running = autoRun;
      updatePlayButton();
    }
    updateTelemetry();
  }

  function stepPhysics(dt) {
    if (!state.running || state.dragging) return;
    const effDt = Math.min(0.032, dt) * (state.slowMo ? 0.35 : 1.0);
    const substeps = 10;
    const hStep = effDt / substeps;

    for (let k = 0; k < substeps; k++) {
      const p = sampleTrackByS(state.track, state.s);
      const aGrav = -state.g * p.sinT;
      let aNet = aGrav;

      if (state.mu > 0) {
        const aFricMag = state.mu * state.g * Math.abs(p.cosT);
        if (Math.abs(state.v) > 0.04) {
          aNet += (state.v > 0 ? -1 : 1) * aFricMag;
        } else if (Math.abs(aGrav) <= aFricMag) {
          state.v = 0;
          continue;
        } else {
          aNet += (aGrav > 0 ? -1 : 1) * aFricMag;
        }
      }

      const vPrev = state.v;
      state.v += aNet * hStep;
      const ds = state.v * hStep;
      state.s += ds;

      // Limites físicos das extremidades do trilho
      if (state.s <= 0) {
        state.s = 0;
        if (state.v < 0) state.v = 0;
      } else if (state.s >= state.track.totalS) {
        state.s = state.track.totalS;
        if (state.v > 0) state.v = 0;
      }

      const pNew = sampleTrackByS(state.track, state.s);
      const epNew = state.m * state.g * pNew.h;

      if (state.mu > 0) {
        const dEt = state.mu * state.m * state.g * Math.abs(p.cosT) * Math.abs(ds);
        state.eTerm = Math.min(state.eTotal - epNew, state.eTerm + dEt);
        if (state.eTerm < 0) state.eTerm = 0;
      }

      // Garante conservação exata de energia sem deriva numérica
      const ecExact = state.eTotal - state.eTerm - epNew;
      if (ecExact <= 0.02) {
        if (vPrev !== 0 && Math.sign(aGrav) !== Math.sign(vPrev)) {
          state.v = aGrav * hStep;
        } else if (Math.abs(aGrav) < 0.05) {
          state.v = 0;
        }
      } else {
        const vMag = Math.sqrt((2 * ecExact) / state.m);
        const dir = Math.abs(state.v) > 1e-4 ? Math.sign(state.v) : Math.sign(aGrav);
        state.v = dir * vMag;
      }
    }
  }

  function getEnergies() {
    const p = sampleTrackByS(state.track, state.s);
    const ep = Math.max(0, state.m * state.g * p.h);
    const et = Math.max(0, state.eTerm);
    const ec = Math.max(0, state.eTotal - et - ep);
    const em = ec + ep;
    return { h: p.h, x: p.x, v: Math.abs(state.v), ec: ec, ep: ep, em: em, et: et, cosT: p.cosT, sinT: p.sinT };
  }

  // --------------------------------------------------------------------------
  // Canvas HiDPI & Renderização (Trilho + Carrinho + Barras de Energia)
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

  const TRACK_BOX = { left: 44, right: 438, top: 34, bottom: 374 };
  const BAR_BOX = { left: 458, right: 604, top: 34, bottom: 374 };

  function trackToPx(x, h) {
    const px = TRACK_BOX.left + (x / TRACK_X_SPAN) * (TRACK_BOX.right - TRACK_BOX.left);
    const py = TRACK_BOX.bottom - (h / TRACK_H_MAX) * (TRACK_BOX.bottom - TRACK_BOX.top);
    return { x: px, y: py };
  }

  function renderCanvas() {
    const light = isLightTheme();
    const en = getEnergies();

    // Fundo
    ctx.fillStyle = light ? "#f8fafc" : "#070e1c";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Grade de altura na área da pista
    ctx.strokeStyle = light ? "rgba(100,116,139,0.22)" : "rgba(148,163,184,0.16)";
    ctx.lineWidth = 1;
    ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = light ? "#475569" : "#94a3b8";
    ctx.textAlign = "right";

    for (let h = 0; h <= TRACK_H_MAX; h += 4) {
      const py = trackToPx(0, h).y;
      ctx.beginPath();
      ctx.moveTo(TRACK_BOX.left, py);
      ctx.lineTo(TRACK_BOX.right, py);
      ctx.stroke();
      ctx.fillText(h + "m", TRACK_BOX.left - 6, py + 3.5);
    }

    // Linha de referência da altura inicial h0
    const pyH0 = trackToPx(0, state.h0).y;
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(TRACK_BOX.left, pyH0);
    ctx.lineTo(TRACK_BOX.right, pyH0);
    ctx.stroke();
    ctx.restore();

    // Pilares de sustentação do trilho
    ctx.strokeStyle = light ? "rgba(100,116,139,0.32)" : "rgba(71,85,105,0.55)";
    ctx.lineWidth = 2;
    const pts = state.track.pts;
    for (let i = 0; i < pts.length; i += 26) {
      const p = trackToPx(pts[i].x, pts[i].h);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x, TRACK_BOX.bottom);
      ctx.stroke();
    }

    // Base do solo (h = 0)
    ctx.strokeStyle = light ? "#334155" : "#64748b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(TRACK_BOX.left, TRACK_BOX.bottom);
    ctx.lineTo(TRACK_BOX.right, TRACK_BOX.bottom);
    ctx.stroke();

    // Trilho curvo
    ctx.strokeStyle = light ? "#0284c7" : "#38bdf8";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = trackToPx(pts[i].x, pts[i].h);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    // Carrinho orientado pela tangente do trilho
    const pc = trackToPx(en.x, en.h);
    const angle = Math.atan2(-en.sinT, en.cosT);
    ctx.save();
    ctx.translate(pc.x, pc.y);
    ctx.rotate(angle);

    // Rodas
    ctx.fillStyle = light ? "#0f172a" : "#e2e8f0";
    ctx.beginPath();
    ctx.arc(-9, -4, 4, 0, Math.PI * 2);
    ctx.arc(9, -4, 4, 0, Math.PI * 2);
    ctx.fill();

    // Corpo do carrinho
    ctx.fillStyle = "#f59e0b";
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-15, -18, 30, 14, 5);
    ctx.fill();
    ctx.stroke();

    // Vetor velocidade tangencial (verde)
    if (en.v > 0.4) {
      const vLen = Math.min(44, en.v * 2.1) * (state.v >= 0 ? 1 : -1);
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(vLen, -11);
      ctx.stroke();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.moveTo(vLen, -11);
      ctx.lineTo(vLen - Math.sign(vLen) * 6, -15);
      ctx.lineTo(vLen - Math.sign(vLen) * 6, -7);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Rótulo superior da pista
    ctx.fillStyle = light ? "#0f172a" : "#e2e8f0";
    ctx.font = "800 11.5px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Pista (h₀ = " + fmtNum(state.h0, 1) + " m | m = " + state.m + " kg | g = " + state.g + " m/s²)", TRACK_BOX.left, 19);

    // ------------------------------------------------------------------------
    // Painel Direito no Canvas: Barras Dinâmicas de Energia (Ec, Ep, Em, Et)
    // ------------------------------------------------------------------------
    ctx.fillStyle = light ? "rgba(226,232,240,0.65)" : "rgba(15,23,42,0.85)";
    ctx.strokeStyle = light ? "#cbd5e1" : "#334155";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(BAR_BOX.left, BAR_BOX.top - 10, BAR_BOX.right - BAR_BOX.left, BAR_BOX.bottom - BAR_BOX.top + 24, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = light ? "#0f172a" : "#f8fafc";
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Energias (J)", (BAR_BOX.left + BAR_BOX.right) / 2, BAR_BOX.top + 6);

    const maxScale = Math.max(100, state.eTotal * 1.12);
    const barBaseY = BAR_BOX.bottom - 14;
    const barMaxH = BAR_BOX.bottom - BAR_BOX.top - 48;

    const bars = [
      { key: "Ec", val: en.ec, color: "#22c55e" },
      { key: "Ep", val: en.ep, color: "#38bdf8" },
      { key: "Em", val: en.em, color: "#c084fc" },
      { key: "Et", val: en.et, color: "#f97316" }
    ];

    const colW = (BAR_BOX.right - BAR_BOX.left - 20) / 4;
    bars.forEach(function (b, idx) {
      const cx = BAR_BOX.left + 10 + idx * colW + colW / 2;
      const bw = 22;
      const bh = Math.max(0, Math.min(barMaxH, (b.val / maxScale) * barMaxH));

      // Trilho de fundo da barra
      ctx.fillStyle = light ? "rgba(148,163,184,0.22)" : "rgba(51,65,85,0.45)";
      ctx.beginPath();
      ctx.roundRect(cx - bw / 2, barBaseY - barMaxH, bw, barMaxH, 5);
      ctx.fill();

      // Barra preenchida
      if (bh > 1) {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(cx - bw / 2, barBaseY - bh, bw, bh, 5);
        ctx.fill();
      }

      // Valor numérico acima
      ctx.fillStyle = light ? "#0f172a" : "#e2e8f0";
      ctx.font = "700 9.5px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(String(Math.round(b.val)), cx, barBaseY - bh - 5);

      // Rótulo abaixo
      ctx.fillStyle = b.color;
      ctx.font = "800 10.5px ui-monospace, monospace";
      ctx.fillText(b.key, cx, barBaseY + 14);
    });
  }

  function updateTelemetry() {
    const en = getEnergies();
    el.readH.textContent = fmtNum(en.h, 1) + " m";
    el.readV.textContent = fmtNum(en.v, 1) + " m/s";
    el.readEc.textContent = Math.round(en.ec) + " J";
    el.readEp.textContent = Math.round(en.ep) + " J";
    el.readEm.textContent = Math.round(en.em) + " J";
    el.readEt.textContent = Math.round(en.et) + " J";
  }

  function updatePlayButton() {
    el.btnPlay.textContent = state.running ? "⏸ Pausar" : "▶ Play";
  }

  function syncLabSliders() {
    el.sliderH0.value = String(state.h0);
    el.sliderM.value = String(state.m);
    el.sliderG.value = String(state.g);
    el.sliderMu.value = String(state.mu);
    el.valH0.textContent = fmtNum(state.h0) + " m";
    el.valM.textContent = state.m + " kg";
    el.valG.textContent = state.g + " m/s²";
    el.valMu.textContent = state.mu === 0 ? "0,00 (Conservativo)" : fmtNum(state.mu, 2);
  }

  // --------------------------------------------------------------------------
  // Modos e Desafios
  // --------------------------------------------------------------------------
  function getCurrentChallenge() {
    return state.series[state.roundIndex] || null;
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
      el.contextBadge.textContent = "🎢 Conservação de Energia";
      el.missionTitle.textContent = "Ajuste altura inicial, massa, gravidade e atrito — ou arraste o carrinho no trilho!";
      el.missionStory.textContent = "Com atrito igual a zero, a Energia Mecânica Total (E_m = E_c + E_p) permanece constante. Aumente o atrito para observar a dissipação em Energia Térmica (E_térm).";
      el.simStatus.textContent = "Arraste o carrinho no trilho ou use os controles";
      syncLabSliders();
      resetCartToH0(true);
      setFeedback("Explore as trocas entre <strong>E_p</strong> e <strong>E_c</strong> ao vivo ou alterne para <strong>🎯 Desafios Quantitativos</strong>!", "");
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

    state.trackType = ch.track;
    state.track = buildTrackTable(ch.track);
    state.h0 = ch.h0;
    state.m = ch.m;
    state.g = ch.g;
    state.mu = ch.mu;

    // Começa pausado no topo para o aluno calcular antes (pode dar Play se quiser observar!)
    resetCartToH0(false);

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
    el.simStatus.textContent = "Calcule o valor e clique em Confirmar (ou clique em ▶ Play para simular)";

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

    setFeedback("Use conservação de energia (<strong>g = 10 m/s²</strong>) para calcular a resposta exata. Após a tentativa, a <strong>📖 Resolução Comentada</strong> é liberada!", "");
    updateHUD();
  }

  function verifyChallenge() {
    if (state.solvedCurrent) return;
    const ch = getCurrentChallenge();
    if (!ch) return;

    const val = parseUserNumber(el.inputAnswer.value);
    if (!Number.isFinite(val)) {
      setFeedback("Digite um número válido antes de confirmar.", "err");
      playTone("err");
      return;
    }

    el.btnSteps.disabled = false;
    if (nearlyEqual(val, ch.expected, 0.1)) {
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

      // Solta o carrinho ao vivo para comprovar o resultado!
      state.running = true;
      updatePlayButton();

      setFeedback(
        "🎢 Excelente! <strong>" + ch.prefix + " " + fmtNum(ch.expected) + " " + ch.unit +
          "</strong> confirmado! Observe o carrinho comprovando a conservação ao vivo. <strong>(+" + pts + " pts)</strong>",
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
      setFeedback(
        "Ainda não bateu! Revise os dados (<strong>g = 10 m/s²</strong>) e tente novamente — ou abra a <strong>📖 Resolução Comentada</strong>.",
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
      el.summaryTitle.textContent = "Mestre da Energia Mecânica!";
      el.summarySubtitle.textContent = "Excelente domínio de conservação de energia, velocidade no vale e dissipação por atrito.";
    } else if (ratio >= 0.5) {
      el.summaryIcon.textContent = "🌟";
      el.summaryTitle.textContent = "Ótimo Resultado!";
      el.summarySubtitle.textContent = "Você aplicou muito bem E_c, E_p e o princípio da conservação.";
    } else {
      el.summaryIcon.textContent = "🎢";
      el.summaryTitle.textContent = "Série Concluída!";
      el.summarySubtitle.textContent = "Explore o Laboratório Livre em câmera lenta e tente outra série para bater seu recorde.";
    }

    if (window.HubBridge) {
      window.HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 0 });
    }
    updateHUD();
    el.summaryModal.hidden = false;
  }

  // --------------------------------------------------------------------------
  // Loop de Animação
  // --------------------------------------------------------------------------
  function animLoop(ts) {
    if (!state.lastFrameTs) state.lastFrameTs = ts;
    const dt = (ts - state.lastFrameTs) / 1000;
    state.lastFrameTs = ts;

    stepPhysics(dt);
    renderCanvas();
    updateTelemetry();

    requestAnimationFrame(animLoop);
  }

  // --------------------------------------------------------------------------
  // Eventos & Pointer Drag no Carrinho
  // --------------------------------------------------------------------------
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

    el.btnPlay.addEventListener("click", function () {
      state.running = !state.running;
      updatePlayButton();
      playTone("click");
    });

    el.btnSlow.addEventListener("click", function () {
      state.slowMo = !state.slowMo;
      el.btnSlow.classList.toggle("active", state.slowMo);
      el.btnSlow.setAttribute("aria-pressed", state.slowMo ? "true" : "false");
      playTone("click");
    });

    el.btnResetCart.addEventListener("click", function () {
      resetCartToH0(state.mode === "lab");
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

    // Pistas do Laboratório
    el.trackBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const t = btn.getAttribute("data-track");
        state.trackType = t;
        state.track = buildTrackTable(t);
        el.trackBtns.forEach(function (b) {
          const act = b === btn;
          b.classList.toggle("active", act);
          b.setAttribute("aria-pressed", act ? "true" : "false");
        });
        resetCartToH0(true);
        playTone("click");
      });
    });

    // Sliders do Laboratório
    function onLabParamChange() {
      state.h0 = Number(el.sliderH0.value);
      state.m = Number(el.sliderM.value);
      state.g = Number(el.sliderG.value);
      state.mu = Number(el.sliderMu.value);
      syncLabSliders();
      resetCartToH0(true);
    }
    el.sliderH0.addEventListener("input", onLabParamChange);
    el.sliderM.addEventListener("input", onLabParamChange);
    el.sliderG.addEventListener("input", onLabParamChange);
    el.sliderMu.addEventListener("input", onLabParamChange);

    document.querySelectorAll(".btn-step[data-param]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const p = btn.getAttribute("data-param");
        const dir = Number(btn.getAttribute("data-dir"));
        if (p === "h0") state.h0 = Math.max(2, Math.min(20, state.h0 + dir));
        else if (p === "m") state.m = Math.max(1, Math.min(10, state.m + dir));
        else if (p === "g") state.g = Math.max(2, Math.min(20, state.g + dir));
        else if (p === "mu") state.mu = Math.max(0, Math.min(0.25, Math.round((state.mu + dir * 0.01) * 100) / 100));
        syncLabSliders();
        resetCartToH0(true);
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

    // Arrastar carrinho no trilho (apenas no Modo Laboratório Livre)
    function moveCartToPointer(ev) {
      const rect = el.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = ((ev.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
      const py = ((ev.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;
      if (px < TRACK_BOX.left - 10 || px > TRACK_BOX.right + 10) return;

      let bestDist = Infinity;
      let bestPt = state.track.pts[0];
      for (let i = 0; i < state.track.pts.length; i++) {
        const p = trackToPx(state.track.pts[i].x, state.track.pts[i].h);
        const d = Math.hypot(p.x - px, p.y - py);
        if (d < bestDist) {
          bestDist = d;
          bestPt = state.track.pts[i];
        }
      }
      state.s = bestPt.s;
      state.v = 0;
      state.eTerm = 0;
      state.h0 = Math.max(2, Math.min(20, Math.round(bestPt.h * 2) / 2));
      state.eTotal = state.m * state.g * bestPt.h;
      syncLabSliders();
      updateTelemetry();
    }

    el.canvas.addEventListener("pointerdown", function (ev) {
      if (state.mode !== "lab") return;
      state.dragging = true;
      if (el.canvas.setPointerCapture) {
        try { el.canvas.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      moveCartToPointer(ev);
    });
    el.canvas.addEventListener("pointermove", function (ev) {
      if (!state.dragging) return;
      moveCartToPointer(ev);
    });
    el.canvas.addEventListener("pointerup", function () {
      if (!state.dragging) return;
      state.dragging = false;
      state.running = true;
      updatePlayButton();
    });
    el.canvas.addEventListener("pointercancel", function () {
      state.dragging = false;
    });

    window.addEventListener("resize", setupCanvasHiDPI);
  }

  // Inicialização
  setupCanvasHiDPI();
  bindEvents();
  startMode();
  requestAnimationFrame(animLoop);
})();
