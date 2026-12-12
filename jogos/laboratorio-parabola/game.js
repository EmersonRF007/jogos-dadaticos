// ============================================================================
// Laboratório da Parábola (Função Quadrática) — 1º Ano EM (BNCC EM13MAT302)
// 100% Offline • Canvas HiDPI • Pointer Events • Web Audio • HubBridge
// ============================================================================
(function () {
  "use strict";

  const SLUG = "laboratorio-parabola";
  const LOGICAL_WIDTH = 580;
  const LOGICAL_HEIGHT = 440;
  const SERIES_LENGTH = 6;

  // --------------------------------------------------------------------------
  // Utilidades numéricas e de formatação
  // --------------------------------------------------------------------------
  function fmtNum(n) {
    if (Math.abs(n) < 1e-9) return "0";
    const rounded = Math.round(n * 1000) / 1000;
    const str = Number.isInteger(rounded) ? String(rounded) : String(rounded).replace(".", ",");
    return str.replace("-", "−");
  }

  function parseUserNumber(raw) {
    if (typeof raw !== "string") return NaN;
    const cleaned = raw.trim().replace(/\s+/g, "").replace(",", ".").replace("−", "-");
    if (!cleaned) return NaN;
    return Number(cleaned);
  }

  function nearlyEqual(a, b, eps) {
    return Math.abs(a - b) <= (eps || 0.01);
  }

  function formatQuadratic(a, b, c, varName, fnName) {
    const v = varName || "x";
    const fn = fnName || "f";
    const parts = [];

    // Termo ax^2
    if (nearlyEqual(a, 1)) parts.push(v + "²");
    else if (nearlyEqual(a, -1)) parts.push("−" + v + "²");
    else parts.push(fmtNum(a) + v + "²");

    // Termo bx
    if (!nearlyEqual(b, 0)) {
      const absB = Math.abs(b);
      const sign = b > 0 ? " + " : " − ";
      if (nearlyEqual(absB, 1)) parts.push(sign + v);
      else parts.push(sign + fmtNum(absB) + v);
    }

    // Termo c
    if (!nearlyEqual(c, 0)) {
      const sign = c > 0 ? " + " : " − ";
      parts.push(sign + fmtNum(Math.abs(c)));
    }

    return fn + "(" + v + ") = " + parts.join("");
  }

  function analyzeQuadratic(a, b, c) {
    const delta = Math.round((b * b - 4 * a * c) * 10000) / 10000;
    const xv = Math.round((-b / (2 * a)) * 10000) / 10000;
    const yv = Math.round((-delta / (4 * a)) * 10000) / 10000;
    let roots = [];
    if (delta > 1e-9) {
      const sq = Math.sqrt(delta);
      const r1 = Math.round(((-b - sq) / (2 * a)) * 10000) / 10000;
      const r2 = Math.round(((-b + sq) / (2 * a)) * 10000) / 10000;
      roots = [Math.min(r1, r2), Math.max(r1, r2)];
    } else if (Math.abs(delta) <= 1e-9) {
      roots = [xv];
    }
    return { a: a, b: b, c: c, delta: delta, xv: xv, yv: yv, roots: roots };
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
  // Bancos de Desafios — Modo 1 (Alvo Parabólico)
  // --------------------------------------------------------------------------
  const ALVO_BANK = {
    facil: [
      { a: 1, b: -2, c: -3, hint: "Concavidade para cima (a = +1) e corte no eixo y em (0, −3)." },
      { a: 1, b: -4, c: 3, hint: "Concavidade para cima (a = +1) e raízes inteiras em x = 1 e x = 3." },
      { a: -1, b: 4, c: 5, hint: "Concavidade para baixo (a = −1) e corte no eixo y em (0, 5)." },
      { a: -1, b: -2, c: 8, hint: "Concavidade para baixo (a = −1) com vértice máximo em (−1, 9)." },
      { a: 1, b: 4, c: -5, hint: "Concavidade para cima (a = +1) e corte em y = −5." },
      { a: -1, b: 6, c: -5, hint: "Concavidade para baixo (a = −1) com raízes em x = 1 e x = 5." },
      { a: 1, b: 0, c: -4, hint: "Função simétrica em relação ao eixo y (b = 0) com raízes −2 e 2." },
      { a: -1, b: 0, c: 9, hint: "Parábola simétrica voltada para baixo (b = 0) e vértice em (0, 9)." }
    ],
    medio: [
      { a: 2, b: -4, c: -6, hint: "Observe a abertura mais fechada (a = 2), raízes −1 e 3 e vértice (1, −8)." },
      { a: -2, b: 8, c: 0, hint: "Passa pela origem (c = 0), tem outra raiz em x = 4 e vértice em (2, 8)." },
      { a: 2, b: 8, c: 6, hint: "Concavidade para cima (a = 2), corte em (0, 6) e vértice em (−2, −2)." },
      { a: -2, b: -4, c: 6, hint: "Concavidade para baixo (a = −2), raízes −3 e 1 e vértice (−1, 8)." },
      { a: 1, b: -6, c: 9, hint: "Caso tangente ao eixo x (Δ = 0): raiz dupla em x = 3 e corte em (0, 9)." },
      { a: -1, b: -4, c: -4, hint: "Tangente ao eixo x por baixo (Δ = 0): vértice em (−2, 0) e corte em (0, −4)." },
      { a: 2, b: 0, c: -8, hint: "Simétrica (b = 0) com raízes −2 e 2 e vértice mínimo em (0, −8)." },
      { a: -2, b: 4, c: 6, hint: "Concavidade para baixo (a = −2), raízes −1 e 3 e vértice (1, 8)." }
    ],
    dificil: [
      { a: 0.5, b: -2, c: -6, showGhost: true, hint: "Abertura mais larga (a = 0,5). Use f(x) = a(x − x_v)² + y_v com o vértice e o corte em y." },
      { a: -0.5, b: 2, c: 6, showGhost: true, hint: "Abertura larga voltada para baixo (a = −0,5). Confira V(2, 8) e (0, 6)." },
      { a: 0.5, b: 0, c: -8, showGhost: true, hint: "Simétrica em x = 0 com raízes em −4 e 4 e vértice em (0, −8)." },
      { a: 1, b: -4, c: 7, showGhost: true, hint: "Sem raízes reais (Δ < 0)! Use o vértice V(2, 3) e o corte em y (0, 7)." },
      { a: -1, b: 2, c: -4, showGhost: true, hint: "Inteiramente abaixo do eixo x (Δ < 0). Use V(1, −3) e o corte em y (0, −4)." },
      { a: -0.5, b: -2, c: 6, showGhost: true, hint: "Observe as raízes −6 e 2 e o vértice máximo em (−2, 8)." },
      { a: 2, b: -8, c: 6, showGhost: true, hint: "Observe a abertura fechada passando por (1, 0), (3, 0) e (0, 6)." },
      { a: 0.5, b: 2, c: 4, showGhost: true, hint: "Sem raízes reais (Δ < 0). Deduza a partir de V(−2, 2) e (0, 4)." }
    ]
  };

  // --------------------------------------------------------------------------
  // Bancos de Desafios — Modo 2 (Problemas Contextualizados de Máximo e Mínimo)
  // --------------------------------------------------------------------------
  const OPT_BANK = {
    facil: [
      {
        badge: "🌾 Cercado Retangular",
        title: "Área máxima de um canteiro",
        story: "Um canteiro retangular tem área modelada por A(x) = −x² + 12x (em m²), onde x é a largura em metros. Determine a largura x_v que maximiza a área e a área máxima A_máx.",
        a: -1, b: 12, c: 0,
        varName: "x", fnName: "A",
        xLabel: "Largura x (m)", yLabel: "Área A (m²)",
        bounds: { xMin: -1, xMax: 14, yMin: -6, yMax: 42 },
        fields: [
          { label: "Largura ótima (x_v)", unit: "m", expected: 6 },
          { label: "Área máxima (A_máx)", unit: "m²", expected: 36 }
        ],
        hideFormulaInCard: false,
        extraNote: "Concavidade para baixo (a = −1 < 0) garante ponto de máximo no vértice."
      },
      {
        badge: "⛲ Hidráulica",
        title: "Altura máxima do jato d'água",
        story: "Um jato d'água de chafariz descreve a trajetória h(x) = −x² + 6x (em metros), onde x é a distância horizontal do bico. Calcule a distância x_v do ponto mais alto e a altura máxima h_máx.",
        a: -1, b: 6, c: 0,
        varName: "x", fnName: "h",
        xLabel: "Distância x (m)", yLabel: "Altura h (m)",
        bounds: { xMin: -1, xMax: 8, yMin: -2, yMax: 11 },
        fields: [
          { label: "Distância do pico (x_v)", unit: "m", expected: 3 },
          { label: "Altura máxima (h_máx)", unit: "m", expected: 9 }
        ],
        hideFormulaInCard: false,
        extraNote: "O jato sai de (0, 0) e atinge o solo novamente em x = 6 m; o pico fica bem no meio (x_v = 3 m)."
      },
      {
        badge: "🌡️ Meteorologia",
        title: "Temperatura mínima na madrugada",
        story: "Em uma cidade serrana do RS, a temperatura na madrugada seguiu T(t) = t² − 8t + 12 (em °C), sendo t o tempo em horas após a meia-noite. Encontre o instante t_v de menor temperatura e o valor mínimo T_mín.",
        a: 1, b: -8, c: 12,
        varName: "t", fnName: "T",
        xLabel: "Tempo t (h)", yLabel: "Temp. T (°C)",
        bounds: { xMin: -1, xMax: 10, yMin: -6, yMax: 15 },
        fields: [
          { label: "Hora da mínima (t_v)", unit: "h", expected: 4 },
          { label: "Temperatura mínima (T_mín)", unit: "°C", expected: -4 }
        ],
        hideFormulaInCard: false,
        extraNote: "Como a = +1 > 0, a parábola tem concavidade para cima e possui ponto de mínimo."
      },
      {
        badge: "🍔 Empreendedorismo",
        title: "Lucro máximo de combos",
        story: "Uma barraca estudantil modela o lucro (em dezenas de reais) pela venda de x lotes de lanches por L(x) = −x² + 10x − 16. Determine a quantidade x_v de lotes para lucro máximo e o lucro máximo L_máx.",
        a: -1, b: 10, c: -16,
        varName: "x", fnName: "L",
        xLabel: "Lotes x", yLabel: "Lucro L (×R$10)",
        bounds: { xMin: -1, xMax: 11, yMin: -18, yMax: 12 },
        fields: [
          { label: "Lotes ótimos (x_v)", unit: "lotes", expected: 5 },
          { label: "Lucro máximo (L_máx)", unit: "dez. R$", expected: 9 }
        ],
        hideFormulaInCard: false,
        extraNote: "O lucro é positivo apenas entre as raízes x₁ = 2 e x₂ = 8."
      },
      {
        badge: "🏀 Esportes",
        title: "Lançamento a partir de uma sacada",
        story: "Uma bola é lançada para cima de uma sacada a 5 m do solo, seguindo h(t) = −t² + 4t + 5 (em m), com t em segundos. Qual o instante t_v da altura máxima e qual é essa altura h_máx?",
        a: -1, b: 4, c: 5,
        varName: "t", fnName: "h",
        xLabel: "Tempo t (s)", yLabel: "Altura h (m)",
        bounds: { xMin: -1, xMax: 7, yMin: -2, yMax: 11 },
        fields: [
          { label: "Instante do pico (t_v)", unit: "s", expected: 2 },
          { label: "Altura máxima (h_máx)", unit: "m", expected: 9 }
        ],
        hideFormulaInCard: false,
        extraNote: "O termo c = 5 indica a altura inicial h(0) = 5 m."
      },
      {
        badge: "🚚 Logística",
        title: "Custo mínimo por rota",
        story: "O custo unitário de entrega (em R$) em função do número x de paradas extras é C(x) = x² − 6x + 14. Determine o número ótimo x_v de paradas e o custo mínimo C_mín.",
        a: 1, b: -6, c: 14,
        varName: "x", fnName: "C",
        xLabel: "Paradas x", yLabel: "Custo C (R$)",
        bounds: { xMin: -1, xMax: 8, yMin: -2, yMax: 18 },
        fields: [
          { label: "Paradas ótimas (x_v)", unit: "paradas", expected: 3 },
          { label: "Custo mínimo (C_mín)", unit: "R$", expected: 5 }
        ],
        hideFormulaInCard: false,
        extraNote: "Aqui Δ < 0, indicando que o custo nunca zera — permanece sempre acima de R$ 5."
      }
    ],
    medio: [
      {
        badge: "🚀 Projétil",
        title: "Foguete didático lançado do solo",
        story: "Um foguete de garrafa PET é lançado verticalmente do solo e sua altura (em m) após t segundos é h(t) = −5t² + 20t. Calcule o tempo de subida t_v e a altura máxima h_máx atingida.",
        a: -5, b: 20, c: 0,
        varName: "t", fnName: "h",
        xLabel: "Tempo t (s)", yLabel: "Altura h (m)",
        bounds: { xMin: -0.5, xMax: 5, yMin: -3, yMax: 24 },
        fields: [
          { label: "Tempo até o pico (t_v)", unit: "s", expected: 2 },
          { label: "Altura máxima (h_máx)", unit: "m", expected: 20 }
        ],
        hideFormulaInCard: false,
        extraNote: "Use x_v = −b/(2a) = −20/(−10) = 2 s e substitua em h(2)."
      },
      {
        badge: "🏢 Balística",
        title: "Lançamento do topo de um edifício",
        story: "Um objeto é lançado para cima do alto de um prédio de 35 m com altura h(t) = −5t² + 30t + 35 (em m). Determine o instante t_v de altura máxima e a altura máxima h_máx em relação ao solo.",
        a: -5, b: 30, c: 35,
        varName: "t", fnName: "h",
        xLabel: "Tempo t (s)", yLabel: "Altura h (m)",
        bounds: { xMin: -1, xMax: 8, yMin: -10, yMax: 92 },
        fields: [
          { label: "Instante do pico (t_v)", unit: "s", expected: 3 },
          { label: "Altura máxima (h_máx)", unit: "m", expected: 80 }
        ],
        hideFormulaInCard: false,
        extraNote: "Δ = 30² − 4(−5)(35) = 1600, logo h_máx = −1600 / (−20) = 80 m."
      },
      {
        badge: "🧱 Cercado com Muro",
        title: "Horta retangular apoiada em um muro",
        story: "Com 40 m de tela cercando 3 lados de uma horta (o 4º lado é um muro), a área é A(x) = −2x² + 40x (m²). Encontre a largura x_v que maximiza a área e a área máxima A_máx.",
        a: -2, b: 40, c: 0,
        varName: "x", fnName: "A",
        xLabel: "Largura x (m)", yLabel: "Área A (m²)",
        bounds: { xMin: -2, xMax: 22, yMin: -25, yMax: 230 },
        fields: [
          { label: "Largura ótima (x_v)", unit: "m", expected: 10 },
          { label: "Área máxima (A_máx)", unit: "m²", expected: 200 }
        ],
        hideFormulaInCard: false,
        extraNote: "Com x = 10 m, o lado paralelo ao muro mede 40 − 2(10) = 20 m e 10 × 20 = 200 m²."
      },
      {
        badge: "🏭 Produção",
        title: "Custo mínimo por lote produzido",
        story: "Uma cooperativa modela o custo médio por lote (em R$) como C(x) = 2x² − 24x + 90. Determine a quantidade x_v de lotes que minimiza o custo e o custo mínimo C_mín.",
        a: 2, b: -24, c: 90,
        varName: "x", fnName: "C",
        xLabel: "Lotes x", yLabel: "Custo C (R$)",
        bounds: { xMin: -1, xMax: 13, yMin: -5, yMax: 105 },
        fields: [
          { label: "Lotes ótimos (x_v)", unit: "lotes", expected: 6 },
          { label: "Custo mínimo (C_mín)", unit: "R$", expected: 18 }
        ],
        hideFormulaInCard: false,
        extraNote: "x_v = −(−24)/(2·2) = 6 lotes; C(6) = 2(36) − 144 + 90 = R$ 18."
      },
      {
        badge: "🎟️ Receita",
        title: "Receita máxima em feira cultural",
        story: "A receita (em R$) da venda de rifas escolares varia conforme R(x) = −2x² + 36x, onde x é o preço unitário. Qual preço x_v gera a receita máxima e qual é essa receita R_máx?",
        a: -2, b: 36, c: 0,
        varName: "x", fnName: "R",
        xLabel: "Preço x (R$)", yLabel: "Receita R (R$)",
        bounds: { xMin: -2, xMax: 20, yMin: -20, yMax: 185 },
        fields: [
          { label: "Preço ótimo (x_v)", unit: "R$", expected: 9 },
          { label: "Receita máxima (R_máx)", unit: "R$", expected: 162 }
        ],
        hideFormulaInCard: false,
        extraNote: "x_v = −36/(−4) = 9 e R(9) = −2(81) + 324 = R$ 162."
      },
      {
        badge: "⚡ Eficiência",
        title: "Consumo mínimo de energia",
        story: "Um motor elétrico tem perda energética modelada por P(x) = 3x² − 18x + 40 (em W) conforme a corrente de ajuste x (em A). Encontre a corrente ótima x_v e a perda mínima P_mín.",
        a: 3, b: -18, c: 40,
        varName: "x", fnName: "P",
        xLabel: "Corrente x (A)", yLabel: "Perda P (W)",
        bounds: { xMin: -1, xMax: 7, yMin: -4, yMax: 48 },
        fields: [
          { label: "Corrente ótima (x_v)", unit: "A", expected: 3 },
          { label: "Perda mínima (P_mín)", unit: "W", expected: 13 }
        ],
        hideFormulaInCard: false,
        extraNote: "Como a = 3 > 0, o vértice (3, 13) representa o ponto de menor perda."
      }
    ],
    dificil: [
      {
        badge: "🌾 Modelagem ENEM",
        title: "Cercado de 3 lados com 60 m de tela",
        story: "Um agricultor dispõe de 60 m de tela para cercar 3 lados de um terreno retangular apoiado em um muro reto. Chamando de x cada lado perpendicular ao muro, monte A(x) = x(60 − 2x) e calcule x_v e a área máxima A_máx.",
        a: -2, b: 60, c: 0,
        varName: "x", fnName: "A",
        xLabel: "Largura x (m)", yLabel: "Área A (m²)",
        bounds: { xMin: -2, xMax: 33, yMin: -45, yMax: 510 },
        fields: [
          { label: "Lado perpendicular (x_v)", unit: "m", expected: 15 },
          { label: "Área máxima (A_máx)", unit: "m²", expected: 450 }
        ],
        hideFormulaInCard: true,
        modelingStep: "Modelagem: perímetro cercado 2x + y = 60 ⇒ y = 60 − 2x. Logo A(x) = x(60 − 2x) = −2x² + 60x.",
        extraNote: "O lado paralelo ao muro mede 60 − 2(15) = 30 m, gerando 15 × 30 = 450 m²."
      },
      {
        badge: "🎭 Receita ENEM",
        title: "Preço ótimo dos ingressos do teatro",
        story: "Um teatro vende 200 ingressos a R$ 40 cada. A cada aumento de R$ 2 no ingresso (x aumentos), vende 5 ingressos a menos. Modele R(x) = (40 + 2x)(200 − 5x) e determine o número ótimo de aumentos x_v e a receita máxima R_máx.",
        a: -10, b: 200, c: 8000,
        varName: "x", fnName: "R",
        xLabel: "Aumentos x", yLabel: "Receita R (R$)",
        bounds: { xMin: -5, xMax: 42, yMin: -1000, yMax: 10200 },
        fields: [
          { label: "Número de aumentos (x_v)", unit: "aum.", expected: 10 },
          { label: "Receita máxima (R_máx)", unit: "R$", expected: 9000 }
        ],
        hideFormulaInCard: true,
        modelingStep: "Modelagem: R(x) = (40 + 2x)(200 − 5x) = 8000 − 200x + 400x − 10x² = −10x² + 200x + 8000.",
        extraNote: "Com x_v = 10 aumentos, o ingresso passa a R$ 60 e vendem-se 150 unidades (60 × 150 = R$ 9000)."
      },
      {
        badge: "📈 Lucro Mensal",
        title: "Lucro máximo com coeficiente decimal",
        story: "Uma gráfica modela o lucro mensal (em centenas de reais) por L(x) = −0,5x² + 20x − 120, onde x é o número de lotes. Calcule a quantidade x_v de lotes que maximiza o lucro e o lucro máximo L_máx.",
        a: -0.5, b: 20, c: -120,
        varName: "x", fnName: "L",
        xLabel: "Lotes x", yLabel: "Lucro L (×R$100)",
        bounds: { xMin: -2, xMax: 42, yMin: -135, yMax: 105 },
        fields: [
          { label: "Lotes ótimos (x_v)", unit: "lotes", expected: 20 },
          { label: "Lucro máximo (L_máx)", unit: "cent. R$", expected: 80 }
        ],
        hideFormulaInCard: false,
        extraNote: "x_v = −20 / (2 · (−0,5)) = −20 / (−1) = 20 lotes; L(20) = −200 + 400 − 120 = 80."
      },
      {
        badge: "⚽ Projétil Decimal",
        title: "Chute com pico em tempo decimal limpo",
        story: "Uma bola chutada do solo descreve a altura h(t) = −2t² + 10t (em m), com t em segundos. Determine o instante exato t_v (aceita vírgula, ex.: 2,5) e a altura máxima h_máx.",
        a: -2, b: 10, c: 0,
        varName: "t", fnName: "h",
        xLabel: "Tempo t (s)", yLabel: "Altura h (m)",
        bounds: { xMin: -0.5, xMax: 6, yMin: -2, yMax: 15 },
        fields: [
          { label: "Instante do pico (t_v)", unit: "s", expected: 2.5 },
          { label: "Altura máxima (h_máx)", unit: "m", expected: 12.5 }
        ],
        hideFormulaInCard: false,
        extraNote: "t_v = −10/(−4) = 2,5 s e h(2,5) = −2(6,25) + 25 = 12,5 m."
      },
      {
        badge: "🚜 Divisória Interna",
        title: "Dois piquetes retangulares lado a lado",
        story: "Com 120 m de cerca, constrói-se um cercado retangular dividido ao meio por uma cerca interna paralela à largura x (3 trechos de medida x e 2 de medida y: 3x + 2y = 120). Determine x_v e a área total máxima A_máx.",
        a: -1.5, b: 60, c: 0,
        varName: "x", fnName: "A",
        xLabel: "Largura x (m)", yLabel: "Área A (m²)",
        bounds: { xMin: -2, xMax: 44, yMin: -60, yMax: 690 },
        fields: [
          { label: "Largura ótima (x_v)", unit: "m", expected: 20 },
          { label: "Área total máxima (A_máx)", unit: "m²", expected: 600 }
        ],
        hideFormulaInCard: true,
        modelingStep: "Modelagem: 3x + 2y = 120 ⇒ y = 60 − 1,5x. Área total A(x) = x(60 − 1,5x) = −1,5x² + 60x.",
        extraNote: "x_v = −60/(−3) = 20 m, y = 30 m e A_máx = 20 × 30 = 600 m²."
      },
      {
        badge: "🌉 Lei pelo Gráfico",
        title: "Altura máxima de um arco parabólico",
        story: "Um arco parabólico apoia-se no solo em x = 0 m e x = 12 m, e passa pelo ponto (2, 10) m destacado no gráfico. Determine a lei f(x) = a·x(x − 12) e calcule a posição x_v e a altura máxima y_v do arco.",
        a: -0.5, b: 6, c: 0,
        varName: "x", fnName: "h",
        xLabel: "Distância x (m)", yLabel: "Altura h (m)",
        bounds: { xMin: -1, xMax: 14, yMin: -2, yMax: 21 },
        highlightPoint: { x: 2, y: 10, label: "(2, 10)" },
        fields: [
          { label: "Posição do pico (x_v)", unit: "m", expected: 6 },
          { label: "Altura máxima (y_v)", unit: "m", expected: 18 }
        ],
        hideFormulaInCard: true,
        modelingStep: "Lei pelo gráfico: h(x) = a·x(x − 12). Como h(2) = 10, temos a·2·(−10) = 10 ⇒ a = −0,5. Logo h(x) = −0,5x² + 6x.",
        extraNote: "Por simetria entre x = 0 e x = 12, o vértice ocorre em x_v = 6 m com h(6) = 18 m."
      }
    ]
  };

  // --------------------------------------------------------------------------
  // Estado do Jogo
  // --------------------------------------------------------------------------
  const state = {
    mode: "alvo", // "alvo" | "otimizacao"
    level: "facil", // "facil" | "medio" | "dificil"
    muted: false,
    roundIndex: 0,
    series: [],
    score: 0,
    hits: 0,
    streak: 0,
    bestStreak: 0,
    attemptedCurrent: false,
    solvedCurrent: false,
    // Coeficientes atuais do usuário no Modo 1
    userA: 1,
    userB: 0,
    userC: 0,
    // Opções visuais no canvas
    showAxis: true,
    showVertex: true,
    showRoots: true,
    showYInt: true,
    // Ponteiro no canvas
    pointer: null, // { x, y } em coordenadas matemáticas
    audioCtx: null
  };

  // --------------------------------------------------------------------------
  // Referências de DOM
  // --------------------------------------------------------------------------
  const el = {
    canvas: document.getElementById("parabola-canvas"),
    btnMute: document.getElementById("btn-mute"),
    btnSteps: document.getElementById("btn-steps"),
    btnCloseSteps: document.getElementById("btn-close-steps"),
    btnRestart: document.getElementById("btn-restart"),
    modeTabs: document.querySelectorAll(".mode-tab"),
    levelBtns: document.querySelectorAll(".level-btn"),
    hudRound: document.getElementById("hud-round"),
    hudStreak: document.getElementById("hud-streak"),
    hudScore: document.getElementById("hud-score"),
    hudHits: document.getElementById("hud-hits"),
    missionTag: document.getElementById("mission-tag"),
    contextBadge: document.getElementById("context-badge"),
    missionTitle: document.getElementById("mission-title"),
    missionStory: document.getElementById("mission-story"),
    graphTitle: document.getElementById("graph-title"),
    graphHint: document.getElementById("graph-hint"),
    chkAxis: document.getElementById("chk-axis"),
    chkVertex: document.getElementById("chk-vertex"),
    chkRoots: document.getElementById("chk-roots"),
    chkYInt: document.getElementById("chk-yintercept"),
    formulaLabel: document.getElementById("formula-label"),
    concavityPill: document.getElementById("concavity-pill"),
    formulaDisplay: document.getElementById("formula-display"),
    teleDelta: document.getElementById("tele-delta"),
    teleVertex: document.getElementById("tele-vertex"),
    teleRoots: document.getElementById("tele-roots"),
    teleYInt: document.getElementById("tele-yint"),
    panelAlvo: document.getElementById("panel-alvo"),
    panelOpt: document.getElementById("panel-otimizacao"),
    targetSummary: document.getElementById("target-summary"),
    sliderA: document.getElementById("slider-a"),
    sliderB: document.getElementById("slider-b"),
    sliderC: document.getElementById("slider-c"),
    valA: document.getElementById("val-a"),
    valB: document.getElementById("val-b"),
    valC: document.getElementById("val-c"),
    extraDeltaWrap: document.getElementById("extra-delta-wrap"),
    inputDeltaCheck: document.getElementById("input-delta-check"),
    btnResetCoefs: document.getElementById("btn-reset-coefs"),
    btnVerifyAlvo: document.getElementById("btn-verify-alvo"),
    optDataStrip: document.getElementById("opt-data-strip"),
    labelOpt1: document.getElementById("label-opt-1"),
    inputOpt1: document.getElementById("input-opt-1"),
    unitOpt1: document.getElementById("unit-opt-1"),
    fieldOpt2: document.getElementById("field-opt-2"),
    labelOpt2: document.getElementById("label-opt-2"),
    inputOpt2: document.getElementById("input-opt-2"),
    unitOpt2: document.getElementById("unit-opt-2"),
    btnVerifyOpt: document.getElementById("btn-verify-opt"),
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
    btnSwitchMode: document.getElementById("btn-switch-mode")
  };

  const ctx = el.canvas.getContext("2d");

  // --------------------------------------------------------------------------
  // Áudio Sintetizado Leve (Web Audio API — 100% offline)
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
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.14);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.29);
      } else if (type === "err") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(160, now + 0.18);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(420, now);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.07);
      }
    } catch (e) {}
  }

  // --------------------------------------------------------------------------
  // Configuração HiDPI do Canvas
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

  function getCurrentChallenge() {
    return state.series[state.roundIndex] || null;
  }

  function getBounds() {
    if (state.mode === "alvo") {
      return { xMin: -7, xMax: 7, yMin: -10, yMax: 10 };
    }
    const ch = getCurrentChallenge();
    return ch && ch.bounds ? ch.bounds : { xMin: -2, xMax: 12, yMin: -5, yMax: 25 };
  }

  function getPlotArea() {
    return { left: 54, right: LOGICAL_WIDTH - 22, top: 24, bottom: LOGICAL_HEIGHT - 42 };
  }

  function mathToPx(mx, my, bounds, area) {
    const x = area.left + ((mx - bounds.xMin) / (bounds.xMax - bounds.xMin)) * (area.right - area.left);
    const y = area.bottom - ((my - bounds.yMin) / (bounds.yMax - bounds.yMin)) * (area.bottom - area.top);
    return { x: x, y: y };
  }

  function pxToMath(px, py, bounds, area) {
    const mx = bounds.xMin + ((px - area.left) / (area.right - area.left)) * (bounds.xMax - bounds.xMin);
    const my = bounds.yMin + ((area.bottom - py) / (area.bottom - area.top)) * (bounds.yMax - bounds.yMin);
    return { x: mx, y: my };
  }

  function computeNiceStep(range, targetTicks) {
    const raw = range / targetTicks;
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / pow;
    let step = 1;
    if (norm <= 1.2) step = 1;
    else if (norm <= 2.5) step = 2;
    else if (norm <= 5) step = 5;
    else step = 10;
    return step * pow;
  }

  // --------------------------------------------------------------------------
  // Renderização do Plano Cartesiano e Parábolas
  // --------------------------------------------------------------------------
  function drawParabolaCurve(a, b, c, bounds, area, color, width, dashed) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(area.left, area.top, area.right - area.left, area.bottom - area.top);
    ctx.clip();

    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (dashed) ctx.setLineDash([7, 6]);

    const steps = 220;
    let started = false;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const mx = bounds.xMin + (i / steps) * (bounds.xMax - bounds.xMin);
      const my = a * mx * mx + b * mx + c;
      const p = mathToPx(mx, my, bounds, area);
      if (my < bounds.yMin - (bounds.yMax - bounds.yMin) * 2 || my > bounds.yMax + (bounds.yMax - bounds.yMin) * 2) {
        started = false;
        continue;
      }
      if (!started) {
        ctx.moveTo(p.x, p.y);
        started = true;
      } else {
        ctx.lineTo(p.x, p.y);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawPointMarker(mx, my, bounds, area, fill, stroke, radius, label, labelOffset) {
    if (mx < bounds.xMin || mx > bounds.xMax || my < bounds.yMin || my > bounds.yMax) return;
    const p = mathToPx(mx, my, bounds, area);
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius + 4, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.globalAlpha = 0.24;
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = stroke;
    ctx.stroke();

    if (label) {
      const ox = labelOffset ? labelOffset.x : 10;
      const oy = labelOffset ? labelOffset.y : -10;
      ctx.font = "700 11.5px ui-monospace, SFMono-Regular, Menlo, monospace";
      const tw = ctx.measureText(label).width;
      let bx = p.x + ox;
      let by = p.y + oy;
      if (bx + tw + 10 > area.right) bx = p.x - tw - 16;
      if (bx < area.left + 4) bx = area.left + 4;
      if (by - 15 < area.top) by = p.y + 20;
      if (by + 6 > area.bottom) by = area.bottom - 8;

      ctx.fillStyle = isLightTheme() ? "rgba(255,255,255,0.92)" : "rgba(15,23,42,0.92)";
      ctx.strokeStyle = fill;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(bx - 5, by - 14, tw + 10, 19, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isLightTheme() ? "#0f172a" : "#f8fafc";
      ctx.fillText(label, bx, by - 1);
    }
    ctx.restore();
  }

  function drawTargetRing(mx, my, bounds, area, color, label) {
    if (mx < bounds.xMin || mx > bounds.xMax || my < bounds.yMin || my > bounds.yMax) return;
    const p = mathToPx(mx, my, bounds, area);
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    if (label) {
      ctx.font = "800 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      const tw = ctx.measureText(label).width;
      let bx = p.x + 12;
      let by = p.y - 10;
      if (bx + tw + 10 > area.right) bx = p.x - tw - 18;
      if (by - 14 < area.top) by = p.y + 22;
      ctx.fillStyle = isLightTheme() ? "rgba(255,255,255,0.94)" : "rgba(15,23,42,0.94)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(bx - 5, by - 13, tw + 10, 18, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillText(label, bx, by);
    }
    ctx.restore();
  }

  function renderCanvas() {
    const light = isLightTheme();
    const bounds = getBounds();
    const area = getPlotArea();
    const ch = getCurrentChallenge();

    // Fundo
    ctx.fillStyle = light ? "#f8fafc" : "#070e1c";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Grade
    const xStep = state.mode === "alvo" ? 1 : computeNiceStep(bounds.xMax - bounds.xMin, 8);
    const yStep = state.mode === "alvo" ? 2 : computeNiceStep(bounds.yMax - bounds.yMin, 7);

    ctx.strokeStyle = light ? "rgba(100,116,139,0.22)" : "rgba(148,163,184,0.16)";
    ctx.lineWidth = 1;
    ctx.font = "600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = light ? "#475569" : "#94a3b8";

    const xStart = Math.ceil(bounds.xMin / xStep) * xStep;
    for (let x = xStart; x <= bounds.xMax + 1e-6; x += xStep) {
      const p = mathToPx(x, 0, bounds, area);
      ctx.beginPath();
      ctx.moveTo(p.x, area.top);
      ctx.lineTo(p.x, area.bottom);
      ctx.stroke();

      if (!nearlyEqual(x, 0) || bounds.yMin > 0 || bounds.yMax < 0) {
        const lbl = fmtNum(x);
        ctx.textAlign = "center";
        ctx.fillText(lbl, p.x, area.bottom + 15);
      }
    }

    const yStart = Math.ceil(bounds.yMin / yStep) * yStep;
    for (let y = yStart; y <= bounds.yMax + 1e-6; y += yStep) {
      const p = mathToPx(0, y, bounds, area);
      ctx.beginPath();
      ctx.moveTo(area.left, p.y);
      ctx.lineTo(area.right, p.y);
      ctx.stroke();

      const lbl = fmtNum(y);
      ctx.textAlign = "right";
      ctx.fillText(lbl, area.left - 7, p.y + 3.5);
    }

    // Eixos principais X e Y
    ctx.strokeStyle = light ? "#334155" : "#94a3b8";
    ctx.lineWidth = 2;
    if (bounds.yMin <= 0 && bounds.yMax >= 0) {
      const p0 = mathToPx(0, 0, bounds, area);
      ctx.beginPath();
      ctx.moveTo(area.left, p0.y);
      ctx.lineTo(area.right, p0.y);
      ctx.stroke();
    }
    if (bounds.xMin <= 0 && bounds.xMax >= 0) {
      const p0 = mathToPx(0, 0, bounds, area);
      ctx.beginPath();
      ctx.moveTo(p0.x, area.top);
      ctx.lineTo(p0.x, area.bottom);
      ctx.stroke();
    }

    // Rótulos dos eixos
    ctx.fillStyle = light ? "#0f172a" : "#e2e8f0";
    ctx.font = "800 11.5px system-ui, sans-serif";
    ctx.textAlign = "right";
    const xAxisTitle = state.mode === "otimizacao" && ch ? ch.xLabel : "x";
    ctx.fillText(xAxisTitle, area.right, LOGICAL_HEIGHT - 8);

    ctx.textAlign = "left";
    const yAxisTitle = state.mode === "otimizacao" && ch ? ch.yLabel : "f(x)";
    ctx.fillText(yAxisTitle, area.left + 6, 15);

    if (!ch) return;

    // ------------------------------------------------------------------------
    // MODO 1: ALVO PARABÓLICO
    // ------------------------------------------------------------------------
    if (state.mode === "alvo") {
      const targetInfo = analyzeQuadratic(ch.a, ch.b, ch.c);
      const userInfo = analyzeQuadratic(state.userA, state.userB, state.userC);

      // Curva-alvo fantasma no Difícil (ou após resolver)
      if (ch.showGhost || state.solvedCurrent) {
        drawParabolaCurve(ch.a, ch.b, ch.c, bounds, area, light ? "#9333ea" : "#c084fc", 2.4, true);
      }

      // Alvos marcados no plano: vértice-alvo, raízes-alvo e corte em y (no Fácil/Difícil sem raízes)
      drawTargetRing(
        targetInfo.xv,
        targetInfo.yv,
        bounds,
        area,
        "#f59e0b",
        "V*(" + fmtNum(targetInfo.xv) + ", " + fmtNum(targetInfo.yv) + ")"
      );

      if (targetInfo.roots.length > 0) {
        targetInfo.roots.forEach(function (r, idx) {
          const rLbl = targetInfo.roots.length === 1 ? "x₁=x₂=" + fmtNum(r) : "x" + (idx + 1) + "=" + fmtNum(r);
          drawTargetRing(r, 0, bounds, area, "#22c55e", rLbl);
        });
      }

      if (state.level === "facil" || targetInfo.roots.length === 0) {
        drawTargetRing(0, ch.c, bounds, area, "#fb7185", "(0, " + fmtNum(ch.c) + ")");
      }

      // Eixo de simetria da curva atual do aluno
      if (state.showAxis && userInfo.xv >= bounds.xMin && userInfo.xv <= bounds.xMax) {
        const pxAxis = mathToPx(userInfo.xv, 0, bounds, area).x;
        ctx.save();
        ctx.strokeStyle = light ? "rgba(124, 58, 237, 0.72)" : "rgba(192, 132, 252, 0.72)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(pxAxis, area.top);
        ctx.lineTo(pxAxis, area.bottom);
        ctx.stroke();
        ctx.restore();
      }

      // Parábola atual do aluno
      const matched =
        nearlyEqual(state.userA, ch.a) &&
        nearlyEqual(state.userB, ch.b) &&
        nearlyEqual(state.userC, ch.c);
      const curveColor = matched ? "#22c55e" : light ? "#0284c7" : "#38bdf8";
      drawParabolaCurve(state.userA, state.userB, state.userC, bounds, area, curveColor, 3.2, false);

      // Pontos notáveis da parábola atual
      if (state.showYInt) {
        drawPointMarker(0, state.userC, bounds, area, "#fb7185", "#fff", 5, null);
      }
      if (state.showRoots && userInfo.roots.length > 0) {
        userInfo.roots.forEach(function (r) {
          drawPointMarker(r, 0, bounds, area, "#22c55e", "#052e16", 5.5, null);
        });
      }
      if (state.showVertex) {
        drawPointMarker(
          userInfo.xv,
          userInfo.yv,
          bounds,
          area,
          "#f59e0b",
          "#451a03",
          6,
          matched ? "V(" + fmtNum(userInfo.xv) + ", " + fmtNum(userInfo.yv) + ") ✓" : null
        );
      }

      // Mira de inspeção por mouse/toque
      if (state.pointer) {
        const sx = Math.round(state.pointer.x * 2) / 2;
        if (sx >= bounds.xMin && sx <= bounds.xMax) {
          const sy = state.userA * sx * sx + state.userB * sx + state.userC;
          if (sy >= bounds.yMin && sy <= bounds.yMax) {
            const pp = mathToPx(sx, sy, bounds, area);
            ctx.save();
            ctx.strokeStyle = light ? "rgba(2,132,199,0.35)" : "rgba(56,189,248,0.35)";
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(pp.x, area.top);
            ctx.lineTo(pp.x, area.bottom);
            ctx.stroke();
            ctx.restore();
            drawPointMarker(
              sx,
              sy,
              bounds,
              area,
              light ? "#0284c7" : "#38bdf8",
              "#ffffff",
              5,
              "(" + fmtNum(sx) + ", " + fmtNum(sy) + ")",
              { x: 10, y: -12 }
            );
          }
        }
      }
    } else {
      // ----------------------------------------------------------------------
      // MODO 2: DESAFIOS DE MÁXIMO E MÍNIMO
      // ----------------------------------------------------------------------
      const info = analyzeQuadratic(ch.a, ch.b, ch.c);
      const revealDetails = state.solvedCurrent || state.attemptedCurrent;

      // Eixo de simetria (mostra após tentativa ou se o usuário deixar ativo depois de tentar)
      if (state.showAxis && revealDetails && info.xv >= bounds.xMin && info.xv <= bounds.xMax) {
        const pxAxis = mathToPx(info.xv, 0, bounds, area).x;
        ctx.save();
        ctx.strokeStyle = light ? "rgba(124, 58, 237, 0.78)" : "rgba(192, 132, 252, 0.78)";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(pxAxis, area.top);
        ctx.lineTo(pxAxis, area.bottom);
        ctx.stroke();
        ctx.restore();
      }

      // Curva da função do problema
      drawParabolaCurve(ch.a, ch.b, ch.c, bounds, area, light ? "#0284c7" : "#38bdf8", 3.2, false);

      // Ponto destacado no enunciado (ex.: arco passando por (2, 10))
      if (ch.highlightPoint) {
        drawPointMarker(
          ch.highlightPoint.x,
          ch.highlightPoint.y,
          bounds,
          area,
          "#c084fc",
          "#ffffff",
          6,
          ch.highlightPoint.label
        );
      }

      // Corte no eixo y
      if (state.showYInt) {
        drawPointMarker(0, ch.c, bounds, area, "#fb7185", "#ffffff", 5.2, "(0, " + fmtNum(ch.c) + ")");
      }

      // Raízes
      if (state.showRoots && info.roots.length > 0) {
        info.roots.forEach(function (r) {
          if (r >= bounds.xMin && r <= bounds.xMax) {
            drawPointMarker(r, 0, bounds, area, "#22c55e", "#052e16", 5.5, revealDetails || ch.highlightPoint ? fmtNum(r) : null);
          }
        });
      }

      // Vértice (revela coordenadas exatas após tentativa para não entregar a resposta antes da conta)
      if (state.showVertex) {
        const vLabel = revealDetails
          ? "V(" + fmtNum(info.xv) + ", " + fmtNum(info.yv) + ")"
          : "V(?, ?)";
        drawPointMarker(info.xv, info.yv, bounds, area, "#f59e0b", "#451a03", 6.5, vLabel, { x: 10, y: -12 });
      }

      // Inspeção interativa no Modo 2 (mostra x e f(x) arredondado se já tentou; antes da tentativa mostra apenas o rastro)
      if (state.pointer && revealDetails) {
        const mx = Math.max(bounds.xMin, Math.min(bounds.xMax, state.pointer.x));
        const my = ch.a * mx * mx + ch.b * mx + ch.c;
        if (my >= bounds.yMin && my <= bounds.yMax) {
          drawPointMarker(
            mx,
            my,
            bounds,
            area,
            light ? "#0284c7" : "#38bdf8",
            "#ffffff",
            4.5,
            "(" + fmtNum(Math.round(mx * 10) / 10) + ", " + fmtNum(Math.round(my * 10) / 10) + ")"
          );
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // Construção da Resolução Passo a Passo Comentada
  // --------------------------------------------------------------------------
  function buildStepByStep(ch) {
    const info = analyzeQuadratic(ch.a, ch.b, ch.c);
    const v = ch.varName || "x";
    const fn = ch.fnName || "f";
    const steps = [];

    if (ch.modelingStep) {
      steps.push("<strong>Modelagem do problema:</strong> " + ch.modelingStep);
    }

    const concText = ch.a > 0
      ? "como <strong>a = " + fmtNum(ch.a) + " > 0</strong>, a concavidade é voltada para <strong>cima (∪)</strong>, logo o vértice é um <strong>ponto de mínimo</strong>."
      : "como <strong>a = " + fmtNum(ch.a) + " < 0</strong>, a concavidade é voltada para <strong>baixo (∩)</strong>, logo o vértice é um <strong>ponto de máximo</strong>.";

    steps.push(
      "<strong>1. Coeficientes e concavidade:</strong> Em <strong>" +
        formatQuadratic(ch.a, ch.b, ch.c, v, fn) +
        "</strong>, temos <strong>a = " + fmtNum(ch.a) +
        "</strong>, <strong>b = " + fmtNum(ch.b) +
        "</strong> e <strong>c = " + fmtNum(ch.c) +
        "</strong> (corte no eixo y em <strong>(0, " + fmtNum(ch.c) + ")</strong>). " +
        concText.charAt(0).toUpperCase() + concText.slice(1)
    );

    const bSq = Math.round(ch.b * ch.b * 1000) / 1000;
    const fourAC = Math.round(4 * ch.a * ch.c * 1000) / 1000;
    steps.push(
      "<strong>2. Discriminante (Δ):</strong> Δ = b² − 4ac = (" +
        fmtNum(ch.b) + ")² − 4 · (" + fmtNum(ch.a) + ") · (" + fmtNum(ch.c) +
        ") = " + fmtNum(bSq) + " − (" + fmtNum(fourAC) + ") = <strong>" + fmtNum(info.delta) + "</strong>."
    );

    if (info.delta > 1e-9) {
      const sq = Math.round(Math.sqrt(info.delta) * 1000) / 1000;
      steps.push(
        "<strong>3. Raízes reais (Bhaskara):</strong> Como Δ > 0, há duas raízes reais distintas: " +
          v + " = (−b ± √Δ) / (2a) = (" + fmtNum(-ch.b) + " ± " + fmtNum(sq) + ") / (" + fmtNum(2 * ch.a) +
          ") ⇒ <strong>" + v + "₁ = " + fmtNum(info.roots[0]) + "</strong> e <strong>" + v + "₂ = " + fmtNum(info.roots[1]) + "</strong>."
      );
    } else if (Math.abs(info.delta) <= 1e-9) {
      steps.push(
        "<strong>3. Raiz real dupla:</strong> Como Δ = 0, a parábola tangencia o eixo horizontal em um único ponto: <strong>" +
          v + "₁ = " + v + "₂ = " + fmtNum(info.roots[0]) + "</strong>."
      );
    } else {
      steps.push(
        "<strong>3. Raízes reais:</strong> Como Δ = " + fmtNum(info.delta) +
          " < 0, a função <strong>não possui raízes reais</strong> (o gráfico não cruza o eixo x)."
      );
    }

    steps.push(
      "<strong>4. Eixo de simetria e Vértice:</strong> " +
        v + "_v = −b / (2a) = " + fmtNum(-ch.b) + " / (" + fmtNum(2 * ch.a) + ") = <strong>" + fmtNum(info.xv) +
        "</strong>; e y_v = −Δ / (4a) = " + fmtNum(-info.delta) + " / (" + fmtNum(4 * ch.a) + ") = <strong>" + fmtNum(info.yv) +
        "</strong> ⇒ Vértice <strong>V(" + fmtNum(info.xv) + ", " + fmtNum(info.yv) + ")</strong>."
    );

    if (ch.extraNote) {
      steps.push("<strong>5. Interpretação:</strong> " + ch.extraNote);
    }

    return steps;
  }

  function renderStepsPanel(ch) {
    const steps = buildStepByStep(ch);
    el.stepsList.innerHTML = "";
    steps.forEach(function (html) {
      const li = document.createElement("li");
      li.innerHTML = html;
      el.stepsList.appendChild(li);
    });
  }

  // --------------------------------------------------------------------------
  // Atualização de Telemetria, HUD e Interface
  // --------------------------------------------------------------------------
  function updateTelemetry() {
    const ch = getCurrentChallenge();
    if (!ch) return;

    if (state.mode === "alvo") {
      const info = analyzeQuadratic(state.userA, state.userB, state.userC);
      el.formulaLabel.textContent = "Sua Função Atual";
      el.formulaDisplay.textContent = formatQuadratic(state.userA, state.userB, state.userC, "x", "f");
      el.concavityPill.textContent = state.userA > 0 ? "∪ Concavidade p/ cima (Mínimo)" : "∩ Concavidade p/ baixo (Máximo)";
      el.concavityPill.classList.toggle("down", state.userA < 0);

      // No Difícil, ocultamos Δ e vértice da telemetria apenas se quiser mais desafio?
      // Manter telemetria da função do aluno ajuda na exploração; no Médio, o aluno calcula o Δ do ALVO!
      el.teleDelta.textContent = fmtNum(info.delta);
      el.teleVertex.textContent = "(" + fmtNum(info.xv) + ", " + fmtNum(info.yv) + ")";
      if (info.roots.length === 2) {
        el.teleRoots.textContent = "x₁ = " + fmtNum(info.roots[0]) + ", x₂ = " + fmtNum(info.roots[1]);
      } else if (info.roots.length === 1) {
        el.teleRoots.textContent = "x₁ = x₂ = " + fmtNum(info.roots[0]);
      } else {
        el.teleRoots.textContent = "Sem raízes reais";
      }
      el.teleYInt.textContent = "(0, " + fmtNum(state.userC) + ")";
    } else {
      const info = analyzeQuadratic(ch.a, ch.b, ch.c);
      const reveal = state.solvedCurrent || state.attemptedCurrent;
      el.formulaLabel.textContent = "Função do Problema";
      el.formulaDisplay.textContent = ch.hideFormulaInCard && !reveal
        ? (ch.fnName || "f") + "(" + (ch.varName || "x") + ") = ? (modele pelo enunciado)"
        : formatQuadratic(ch.a, ch.b, ch.c, ch.varName, ch.fnName);
      el.concavityPill.textContent = ch.a > 0 ? "∪ Ponto de Mínimo (a > 0)" : "∩ Ponto de Máximo (a < 0)";
      el.concavityPill.classList.toggle("down", ch.a < 0);

      el.teleDelta.textContent = reveal ? fmtNum(info.delta) : "Calcule Δ";
      el.teleVertex.textContent = reveal ? "(" + fmtNum(info.xv) + ", " + fmtNum(info.yv) + ")" : "(x_v, y_v) = ?";
      if (!reveal) {
        el.teleRoots.textContent = "—";
      } else if (info.roots.length === 2) {
        el.teleRoots.textContent = fmtNum(info.roots[0]) + " e " + fmtNum(info.roots[1]);
      } else if (info.roots.length === 1) {
        el.teleRoots.textContent = fmtNum(info.roots[0]) + " (dupla)";
      } else {
        el.teleRoots.textContent = "Sem raízes reais";
      }
      el.teleYInt.textContent = "(0, " + fmtNum(ch.c) + ")";
    }
  }

  function syncSlidersUI() {
    el.sliderA.value = String(state.userA);
    el.sliderB.value = String(state.userB);
    el.sliderC.value = String(state.userC);
    el.valA.textContent = fmtNum(state.userA);
    el.valB.textContent = fmtNum(state.userB);
    el.valC.textContent = fmtNum(state.userC);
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

  // --------------------------------------------------------------------------
  // Carregamento de Série e Rodada
  // --------------------------------------------------------------------------
  function startSeries() {
    const bank = state.mode === "alvo" ? ALVO_BANK[state.level] : OPT_BANK[state.level];
    state.series = shuffleArray(bank).slice(0, SERIES_LENGTH);
    state.roundIndex = 0;
    state.score = 0;
    state.hits = 0;
    state.streak = 0;
    state.bestStreak = 0;
    el.summaryModal.hidden = true;
    loadRound();
  }

  function loadRound() {
    const ch = getCurrentChallenge();
    if (!ch) return;

    state.attemptedCurrent = false;
    state.solvedCurrent = false;
    state.pointer = null;

    el.btnSteps.disabled = true;
    el.btnSteps.setAttribute("aria-expanded", "false");
    el.stepsPanel.hidden = true;
    el.btnNext.hidden = true;

    const levelLabel = state.level === "facil" ? "FÁCIL" : state.level === "medio" ? "MÉDIO" : "DIFÍCIL";

    if (state.mode === "alvo") {
      el.panelAlvo.hidden = false;
      el.panelOpt.hidden = true;
      el.btnVerifyAlvo.disabled = false;

      // Configura passo do slider a (0.5 no difícil; 1 no fácil/médio)
      el.sliderA.step = state.level === "dificil" ? "0.5" : "1";
      el.sliderA.min = state.level === "facil" ? "-1" : "-2";
      el.sliderA.max = state.level === "facil" ? "1" : "2";

      // Valor inicial diferente do alvo
      state.userA = ch.a > 0 ? -1 : 1;
      state.userB = 0;
      state.userC = 0;
      syncSlidersUI();

      const tInfo = analyzeQuadratic(ch.a, ch.b, ch.c);
      el.missionTag.textContent = "MODO 1 • ALVO PARABÓLICO • " + levelLabel;
      el.contextBadge.textContent = state.level === "dificil" ? "🔍 Lei a partir do Gráfico" : "🎯 Ajuste de Coeficientes";
      el.graphTitle.textContent = "Plano Cartesiano — Alvo Parabólico";
      el.graphHint.textContent = "Mova ou toque no plano para inspecionar pontos (x, f(x))";

      if (state.level === "facil") {
        el.missionTitle.textContent = "Ajuste a, b e c para atingir as raízes e o vértice-alvo";
        el.missionStory.textContent = "Observe a concavidade (a = ±1), o corte no eixo y (c) e as raízes inteiras marcadas no plano. " + ch.hint;
      } else if (state.level === "medio") {
        el.missionTitle.textContent = "Encaixe a parábola nos alvos e calcule o discriminante Δ";
        el.missionStory.textContent = "Ajuste a, b e c até coincidir com o vértice-alvo e as raízes, e informe o valor de Δ = b² − 4ac. " + ch.hint;
      } else {
        el.missionTitle.textContent = "Determine a lei f(x) = ax² + bx + c a partir do gráfico";
        el.missionStory.textContent = "A parábola tracejada é o alvo. Deduza os coeficientes a, b e c usando o vértice e os pontos destacados no plano. " + ch.hint;
      }

      // Chips de resumo dos pontos-alvo
      const pills = [];
      pills.push('<span class="target-pill target-v">Vértice-alvo: V*(' + fmtNum(tInfo.xv) + ", " + fmtNum(tInfo.yv) + ")</span>");
      if (tInfo.roots.length === 2) {
        pills.push('<span class="target-pill target-r">Raízes-alvo: ' + fmtNum(tInfo.roots[0]) + " e " + fmtNum(tInfo.roots[1]) + "</span>");
      } else if (tInfo.roots.length === 1) {
        pills.push('<span class="target-pill target-r">Raiz dupla: x = ' + fmtNum(tInfo.roots[0]) + "</span>");
      } else {
        pills.push('<span class="target-pill target-r">Sem raízes reais (Δ &lt; 0)</span>');
      }
      if (state.level === "facil" || tInfo.roots.length === 0) {
        pills.push('<span class="target-pill target-y">Corte em y: (0, ' + fmtNum(ch.c) + ")</span>");
      }
      el.targetSummary.innerHTML = pills.join("");

      // Campo extra de Δ no Médio
      el.extraDeltaWrap.hidden = state.level !== "medio";
      el.inputDeltaCheck.value = "";

      setFeedback(
        "Use os controles de <strong>a</strong>, <strong>b</strong> e <strong>c</strong> para fazer a parábola passar pelos alvos. Após a tentativa, a <strong>📖 Resolução Passo a Passo</strong> fica disponível.",
        ""
      );
    } else {
      el.panelAlvo.hidden = true;
      el.panelOpt.hidden = false;
      el.btnVerifyOpt.disabled = false;

      el.missionTag.textContent = "MODO 2 • MÁXIMO E MÍNIMO • " + levelLabel;
      el.contextBadge.textContent = ch.badge;
      el.missionTitle.textContent = ch.title;
      el.missionStory.textContent = ch.story;
      el.graphTitle.textContent = "Gráfico do Problema — " + ch.yLabel + " × " + ch.xLabel;
      el.graphHint.textContent = "O vértice V indica o ponto de máximo (a < 0) ou mínimo (a > 0)";

      el.optDataStrip.innerHTML =
        '<span class="target-pill target-v">Objetivo: encontrar o vértice V(' +
        (ch.varName || "x") + "_v, " + (ch.fnName || "f") + "_v)</span>" +
        '<span class="target-pill target-y">Valor inicial: (0, ' + fmtNum(ch.c) + ")</span>";

      const f1 = ch.fields[0];
      const f2 = ch.fields[1];
      el.labelOpt1.textContent = f1.label;
      el.unitOpt1.textContent = f1.unit;
      el.inputOpt1.value = "";

      if (f2) {
        el.fieldOpt2.hidden = false;
        el.labelOpt2.textContent = f2.label;
        el.unitOpt2.textContent = f2.unit;
        el.inputOpt2.value = "";
      } else {
        el.fieldOpt2.hidden = true;
      }

      setFeedback(
        "Calcule os valores pedidos usando <strong>x_v = −b/(2a)</strong> e <strong>y_v = −Δ/(4a) = f(x_v)</strong> (aceita inteiros ou decimais com vírgula).",
        ""
      );
    }

    renderStepsPanel(ch);
    updateHUD();
    updateTelemetry();
    renderCanvas();
  }

  // --------------------------------------------------------------------------
  // Verificação das Respostas
  // --------------------------------------------------------------------------
  function unlockSteps() {
    el.btnSteps.disabled = false;
  }

  function registerSuccess(bonusPoints, messageHtml) {
    const firstTry = !state.attemptedCurrent;
    state.attemptedCurrent = true;
    state.solvedCurrent = true;
    state.hits += 1;
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;

    const lvlBonus = state.level === "facil" ? 100 : state.level === "medio" ? 140 : 180;
    const pts = (firstTry ? lvlBonus : Math.round(lvlBonus * 0.65)) + (state.streak - 1) * 15 + (bonusPoints || 0);
    state.score += pts;

    playTone("ok");
    unlockSteps();
    setFeedback(messageHtml + " <strong>(+" + pts + " pts)</strong>", "ok");

    el.btnNext.hidden = false;
    el.btnNext.textContent = state.roundIndex === state.series.length - 1 ? "Ver Resumo Final 🏆" : "Próximo Desafio →";

    if (state.mode === "alvo") el.btnVerifyAlvo.disabled = true;
    else el.btnVerifyOpt.disabled = true;

    if (window.HubBridge) {
      window.HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 1 });
    }

    updateHUD();
    updateTelemetry();
    renderCanvas();
  }

  function registerError(messageHtml) {
    state.attemptedCurrent = true;
    state.streak = 0;
    playTone("err");
    unlockSteps();
    setFeedback(messageHtml, "err");
    updateHUD();
    updateTelemetry();
    renderCanvas();
  }

  function verifyAlvo() {
    if (state.solvedCurrent) return;
    const ch = getCurrentChallenge();
    if (!ch) return;

    const coefOk =
      nearlyEqual(state.userA, ch.a) &&
      nearlyEqual(state.userB, ch.b) &&
      nearlyEqual(state.userC, ch.c);

    const tInfo = analyzeQuadratic(ch.a, ch.b, ch.c);

    if (state.level === "medio") {
      const userDelta = parseUserNumber(el.inputDeltaCheck.value);
      const deltaOk = Number.isFinite(userDelta) && nearlyEqual(userDelta, tInfo.delta, 0.05);

      if (coefOk && deltaOk) {
        registerSuccess(
          20,
          "🎯 Excelente! Você encaixou <strong>" +
            formatQuadratic(ch.a, ch.b, ch.c) +
            "</strong> e acertou <strong>Δ = " + fmtNum(tInfo.delta) + "</strong>!"
        );
        return;
      }
      if (coefOk && !deltaOk) {
        registerError(
          "A parábola está <strong>correta</strong>, mas falta acertar o discriminante <strong>Δ = b² − 4ac</strong>! Confira as contas e tente novamente (ou abra a <strong>📖 Resolução Passo a Passo</strong>)."
        );
        return;
      }
    } else if (coefOk) {
      registerSuccess(
        0,
        "🎯 Na mosca! A parábola <strong>" +
          formatQuadratic(ch.a, ch.b, ch.c) +
          "</strong> passou exatamente pelo vértice e pelos alvos!"
      );
      return;
    }

    // Dica diagnóstica específica
    const tips = [];
    if (Math.sign(state.userA) !== Math.sign(ch.a)) {
      tips.push("verifique o sinal de <strong>a</strong> (concavidade)");
    } else if (!nearlyEqual(state.userA, ch.a)) {
      tips.push("ajuste a abertura <strong>a</strong>");
    }
    if (!nearlyEqual(state.userC, ch.c)) {
      tips.push("observe o corte no eixo y para definir <strong>c</strong>");
    }
    if (!nearlyEqual(state.userB, ch.b)) {
      tips.push("ajuste <strong>b</strong> para alinhar o eixo de simetria x_v = −b/(2a)");
    }

    registerError(
      "Ainda não coincidiu com todos os alvos. Dica: " +
        tips.join("; ") +
        ". Você já pode consultar a <strong>📖 Resolução Passo a Passo</strong>!"
    );
  }

  function verifyOtimizacao() {
    if (state.solvedCurrent) return;
    const ch = getCurrentChallenge();
    if (!ch) return;

    const v1 = parseUserNumber(el.inputOpt1.value);
    const f1 = ch.fields[0];
    const f2 = ch.fields[1];
    const v2 = f2 ? parseUserNumber(el.inputOpt2.value) : 0;

    if (!Number.isFinite(v1) || (f2 && !Number.isFinite(v2))) {
      setFeedback("Preencha os campos numéricos antes de confirmar (use vírgula ou ponto para decimais).", "err");
      playTone("err");
      return;
    }

    const ok1 = nearlyEqual(v1, f1.expected, 0.05);
    const ok2 = f2 ? nearlyEqual(v2, f2.expected, 0.05) : true;

    if (ok1 && ok2) {
      registerSuccess(
        15,
        "🏔️ Perfeito! Vértice confirmado: <strong>" +
          f1.label + " = " + fmtNum(f1.expected) + " " + f1.unit +
          "</strong>" +
          (f2 ? " e <strong>" + f2.label + " = " + fmtNum(f2.expected) + " " + f2.unit + "</strong>" : "") +
          "!"
      );
    } else {
      const partMsg = ok1 && !ok2
        ? "Você acertou <strong>" + f1.label + "</strong>, mas revise o cálculo de <strong>" + f2.label + "</strong> (substitua x_v na função ou use −Δ/(4a))."
        : !ok1 && ok2
          ? "Você acertou <strong>" + f2.label + "</strong>, mas revise <strong>" + f1.label + " = −b/(2a)</strong>."
          : "Revise os cálculos de <strong>x_v = −b/(2a)</strong> e <strong>y_v = −Δ/(4a)</strong>.";
      registerError(partMsg + " O gráfico já destacou o eixo de simetria e você pode abrir a <strong>📖 Resolução Passo a Passo</strong>!");
    }
  }

  function nextOrFinish() {
    if (state.roundIndex < state.series.length - 1) {
      state.roundIndex += 1;
      loadRound();
    } else {
      showSummary();
    }
  }

  function showSummary() {
    el.sumHits.textContent = state.hits + " / " + state.series.length;
    el.sumScore.textContent = state.score + " pts";
    el.sumStreak.textContent = state.bestStreak + " 🔥";

    const ratio = state.hits / state.series.length;
    if (ratio >= 0.85) {
      el.summaryIcon.textContent = "🏆";
      el.summaryTitle.textContent = "Domínio Total da Parábola!";
      el.summarySubtitle.textContent = "Excelente leitura de concavidade, raízes, vértice e otimização quadrática.";
    } else if (ratio >= 0.5) {
      el.summaryIcon.textContent = "🌟";
      el.summaryTitle.textContent = "Ótimo Progresso!";
      el.summarySubtitle.textContent = "Você consolidou bem a relação entre a lei f(x) = ax² + bx + c e o gráfico.";
    } else {
      el.summaryIcon.textContent = "📈";
      el.summaryTitle.textContent = "Série Finalizada!";
      el.summarySubtitle.textContent = "Revise a Resolução Passo a Passo nos desafios e tente novamente para subir seu recorde.";
    }

    if (window.HubBridge) {
      window.HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 0 });
    }
    updateHUD();
    el.summaryModal.hidden = false;
  }

  // --------------------------------------------------------------------------
  // Ajuste de Coeficientes (garantindo a ≠ 0)
  // --------------------------------------------------------------------------
  function setCoef(name, rawVal, dirHint) {
    let val = Math.round(rawVal * 10) / 10;
    if (name === "a") {
      const minA = Number(el.sliderA.min);
      const maxA = Number(el.sliderA.max);
      const stepA = Number(el.sliderA.step);
      if (Math.abs(val) < 1e-6) {
        val = dirHint > 0 ? stepA : dirHint < 0 ? -stepA : state.userA > 0 ? -stepA : stepA;
      }
      val = Math.max(minA, Math.min(maxA, val));
      state.userA = val;
    } else if (name === "b") {
      state.userB = Math.max(-12, Math.min(12, Math.round(val)));
    } else if (name === "c") {
      state.userC = Math.max(-10, Math.min(10, Math.round(val)));
    }
    playTone("click");
    syncSlidersUI();
    updateTelemetry();
    renderCanvas();
  }

  // --------------------------------------------------------------------------
  // Eventos de Interface e Pointer Events no Canvas
  // --------------------------------------------------------------------------
  function bindEvents() {
    // Modos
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
        startSeries();
      });
    });

    // Níveis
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
        startSeries();
      });
    });

    // Sliders a, b, c
    el.sliderA.addEventListener("input", function () {
      const next = Number(el.sliderA.value);
      const dir = next > state.userA ? 1 : -1;
      setCoef("a", next, dir);
    });
    el.sliderB.addEventListener("input", function () {
      setCoef("b", Number(el.sliderB.value), 0);
    });
    el.sliderC.addEventListener("input", function () {
      setCoef("c", Number(el.sliderC.value), 0);
    });

    // Botões de passo - / +
    document.querySelectorAll(".btn-step").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const coef = btn.getAttribute("data-coef");
        const dir = Number(btn.getAttribute("data-dir"));
        if (coef === "a") {
          const step = Number(el.sliderA.step);
          setCoef("a", state.userA + dir * step, dir);
        } else if (coef === "b") {
          setCoef("b", state.userB + dir, dir);
        } else if (coef === "c") {
          setCoef("c", state.userC + dir, dir);
        }
      });
    });

    el.btnResetCoefs.addEventListener("click", function () {
      state.userB = 0;
      state.userC = 0;
      syncSlidersUI();
      updateTelemetry();
      renderCanvas();
      playTone("click");
    });

    el.btnVerifyAlvo.addEventListener("click", verifyAlvo);
    el.btnVerifyOpt.addEventListener("click", verifyOtimizacao);
    el.btnNext.addEventListener("click", nextOrFinish);
    el.btnRestart.addEventListener("click", startSeries);

    // Enter nos inputs numéricos
    [el.inputDeltaCheck, el.inputOpt1, el.inputOpt2].forEach(function (inp) {
      inp.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          if (state.mode === "alvo") verifyAlvo();
          else verifyOtimizacao();
        }
      });
    });

    // Botão mudo
    el.btnMute.addEventListener("click", function () {
      state.muted = !state.muted;
      el.btnMute.setAttribute("aria-pressed", state.muted ? "true" : "false");
      el.btnMute.textContent = state.muted ? "🔇 Som: Mudo" : "🔊 Som: Ligado";
    });

    // Resolução Passo a Passo
    el.btnSteps.addEventListener("click", function () {
      if (el.btnSteps.disabled) return;
      const willShow = el.stepsPanel.hidden;
      el.stepsPanel.hidden = !willShow;
      el.btnSteps.setAttribute("aria-expanded", willShow ? "true" : "false");
      if (willShow) el.stepsPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    el.btnCloseSteps.addEventListener("click", function () {
      el.stepsPanel.hidden = true;
      el.btnSteps.setAttribute("aria-expanded", "false");
    });

    // Toggles visuais do gráfico
    el.chkAxis.addEventListener("change", function () {
      state.showAxis = el.chkAxis.checked;
      renderCanvas();
    });
    el.chkVertex.addEventListener("change", function () {
      state.showVertex = el.chkVertex.checked;
      renderCanvas();
    });
    el.chkRoots.addEventListener("change", function () {
      state.showRoots = el.chkRoots.checked;
      renderCanvas();
    });
    el.chkYInt.addEventListener("change", function () {
      state.showYInt = el.chkYInt.checked;
      renderCanvas();
    });

    // Modal de resumo
    el.btnPlayAgain.addEventListener("click", startSeries);
    el.btnSwitchMode.addEventListener("click", function () {
      const targetMode = state.mode === "alvo" ? "otimizacao" : "alvo";
      el.summaryModal.hidden = true;
      state.mode = targetMode;
      el.modeTabs.forEach(function (t) {
        const active = t.getAttribute("data-mode") === targetMode;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      startSeries();
    });

    // Pointer Events no Canvas (mouse e toque)
    function updatePointerFromEvent(ev) {
      const rect = el.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = ((ev.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
      const py = ((ev.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;
      const area = getPlotArea();
      if (px >= area.left && px <= area.right && py >= area.top && py <= area.bottom) {
        state.pointer = pxToMath(px, py, getBounds(), area);
      } else {
        state.pointer = null;
      }
      renderCanvas();
    }

    el.canvas.addEventListener("pointerdown", function (ev) {
      if (el.canvas.setPointerCapture) {
        try { el.canvas.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      updatePointerFromEvent(ev);
    });
    el.canvas.addEventListener("pointermove", updatePointerFromEvent);
    el.canvas.addEventListener("pointerup", function () {
      renderCanvas();
    });
    el.canvas.addEventListener("pointerleave", function () {
      state.pointer = null;
      renderCanvas();
    });
    el.canvas.addEventListener("pointercancel", function () {
      state.pointer = null;
      renderCanvas();
    });

    window.addEventListener("resize", function () {
      setupCanvasHiDPI();
      renderCanvas();
    });
  }

  // --------------------------------------------------------------------------
  // Inicialização
  // --------------------------------------------------------------------------
  setupCanvasHiDPI();
  bindEvents();
  startSeries();
})();
