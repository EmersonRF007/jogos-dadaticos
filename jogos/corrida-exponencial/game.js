// ============================================================================
// Corrida Exponencial — 1º Ano EM (BNCC EM13MAT304)
// 100% Offline • Canvas HiDPI • Pointer Events • Animação de Corrida • HubBridge
// ============================================================================
(function () {
  "use strict";

  const SLUG = "corrida-exponencial";
  const LOGICAL_WIDTH = 580;
  const LOGICAL_HEIGHT = 440;
  const SERIES_LENGTH = 6;

  // --------------------------------------------------------------------------
  // Utilidades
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
    return Math.abs(a - b) <= (eps || 0.05);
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
  // Banco de Missões (18 desafios verificados: 6 Fácil, 6 Médio, 6 Difícil)
  // --------------------------------------------------------------------------
  const MISSIONS_BANK = {
    facil: [
      {
        badge: "🧫 Crescimento Bacteriano",
        title: "Colônia de bactérias dobrando por hora",
        story: "Uma cultura inicia com 5 mil bactérias e dobra a cada hora segundo N(t) = 5 · 2ᵗ. Classifique a função e calcule a população após t = 4 horas.",
        formulaText: "N(t) = 5 · 2ᵗ",
        linearText: "Reta linear: g(t) = 5 + 10t",
        trend: "crescente",
        askTrend: true,
        prefix: "N(4) =",
        unit: "mil",
        expected: 80,
        evalExp: function (x) { return 5 * Math.pow(2, x); },
        evalLin: function (x) { return 5 + 10 * x; },
        targetPoint: { x: 4, y: 80 },
        xLabel: "Tempo t (h)",
        yLabel: "População N (mil)",
        bounds: { xMin: -0.5, xMax: 5, yMin: -5, yMax: 95 },
        steps: [
          "<strong>1. Comportamento:</strong> Como a base é <strong>b = 2 &gt; 1</strong> (e a = 5 &gt; 0), a função exponencial é <strong>crescente</strong>.",
          "<strong>2. Substituição direta:</strong> Para t = 4, calculamos N(4) = 5 · 2⁴ = 5 · 16 = <strong>80 mil bactérias</strong>.",
          "<strong>3. Comparação linear:</strong> Enquanto a reta g(4) = 5 + 10·4 = 45 soma 10 por hora, a exponencial dobra e chega a 80!"
        ]
      },
      {
        badge: "💊 Farmacologia",
        title: "Eliminação de medicamento no organismo",
        story: "A concentração de um fármaco (em mg) cai pela metade a cada ciclo: C(t) = 80 · (0,5)ᵗ. Classifique a função e determine a concentração após t = 3 ciclos.",
        formulaText: "C(t) = 80 · (0,5)ᵗ",
        linearText: "Reta linear: g(t) = 80 − 20t",
        trend: "decrescente",
        askTrend: true,
        prefix: "C(3) =",
        unit: "mg",
        expected: 10,
        evalExp: function (x) { return 80 * Math.pow(0.5, x); },
        evalLin: function (x) { return 80 - 20 * x; },
        targetPoint: { x: 3, y: 10 },
        xLabel: "Ciclos t",
        yLabel: "Concentração C (mg)",
        bounds: { xMin: -0.5, xMax: 5, yMin: -5, yMax: 92 },
        steps: [
          "<strong>1. Comportamento:</strong> Como a base está entre 0 e 1 (<strong>0 &lt; 0,5 &lt; 1</strong>), a função é <strong>decrescente</strong>.",
          "<strong>2. Substituição direta:</strong> C(3) = 80 · (1/2)³ = 80 · (1/8) = <strong>10 mg</strong>.",
          "<strong>3. Assíntota:</strong> Diferente da reta linear que zera em t = 4, a curva exponencial se aproxima de y = 0 sem nunca tocar o zero."
        ]
      },
      {
        badge: "📱 Disseminação Viral",
        title: "Compartilhamento de uma notícia",
        story: "Uma postagem começa com 2 pessoas e triplica o alcance a cada rodada: P(t) = 2 · 3ᵗ. Classifique a função e calcule quantas pessoas são alcançadas na rodada t = 3.",
        formulaText: "P(t) = 2 · 3ᵗ",
        linearText: "Reta linear: g(t) = 2 + 12t",
        trend: "crescente",
        askTrend: true,
        prefix: "P(3) =",
        unit: "pessoas",
        expected: 54,
        evalExp: function (x) { return 2 * Math.pow(3, x); },
        evalLin: function (x) { return 2 + 12 * x; },
        targetPoint: { x: 3, y: 54 },
        xLabel: "Rodada t",
        yLabel: "Alcance P",
        bounds: { xMin: -0.5, xMax: 3.6, yMin: -4, yMax: 68 },
        steps: [
          "<strong>1. Comportamento:</strong> A base é <strong>b = 3 &gt; 1</strong>, portanto o crescimento é <strong>exponencial crescente</strong>.",
          "<strong>2. Substituição direta:</strong> P(3) = 2 · 3³ = 2 · 27 = <strong>54 pessoas</strong>.",
          "<strong>3. Corrida:</strong> Na rodada 3, o modelo linear somando +12 alcança 38, já ficando atrás dos 54 da exponencial."
        ]
      },
      {
        badge: "💻 Depreciação",
        title: "Desvalorização de equipamento",
        story: "Um aparelho custa 100 dezenas de reais (R$ 1000) e perde metade do valor a cada período: V(t) = 100 · (0,5)ᵗ. Classifique a função e calcule V(2).",
        formulaText: "V(t) = 100 · (0,5)ᵗ",
        linearText: "Reta linear: g(t) = 100 − 25t",
        trend: "decrescente",
        askTrend: true,
        prefix: "V(2) =",
        unit: "dez. R$",
        expected: 25,
        evalExp: function (x) { return 100 * Math.pow(0.5, x); },
        evalLin: function (x) { return 100 - 25 * x; },
        targetPoint: { x: 2, y: 25 },
        xLabel: "Período t",
        yLabel: "Valor V (×R$10)",
        bounds: { xMin: -0.5, xMax: 4.5, yMin: -6, yMax: 112 },
        steps: [
          "<strong>1. Comportamento:</strong> Como <strong>0 &lt; 0,5 &lt; 1</strong>, a função é <strong>decrescente</strong>.",
          "<strong>2. Substituição direta:</strong> V(2) = 100 · (0,5)² = 100 · 0,25 = <strong>25</strong> (R$ 250)."
        ]
      },
      {
        badge: "💰 Capitalização",
        title: "Investimento dobrando por ciclo",
        story: "Um aporte de 10 centenas de reais dobra a cada ciclo segundo M(t) = 10 · 2ᵗ. Classifique a função e determine o valor após t = 4 ciclos.",
        formulaText: "M(t) = 10 · 2ᵗ",
        linearText: "Reta linear: g(t) = 10 + 30t",
        trend: "crescente",
        askTrend: true,
        prefix: "M(4) =",
        unit: "cent. R$",
        expected: 160,
        evalExp: function (x) { return 10 * Math.pow(2, x); },
        evalLin: function (x) { return 10 + 30 * x; },
        targetPoint: { x: 4, y: 160 },
        xLabel: "Ciclos t",
        yLabel: "Montante M (×R$100)",
        bounds: { xMin: -0.5, xMax: 4.6, yMin: -10, yMax: 185 },
        steps: [
          "<strong>1. Comportamento:</strong> Com base <strong>b = 2 &gt; 1</strong>, a curva é <strong>crescente</strong>.",
          "<strong>2. Substituição direta:</strong> M(4) = 10 · 2⁴ = 10 · 16 = <strong>160</strong>.",
          "<strong>3. Comparação:</strong> A reta g(4) = 10 + 30·4 = 130 começa na frente em t = 1 e t = 2, mas é ultrapassada pela exponencial antes de t = 4!"
        ]
      },
      {
        badge: "🌊 Óptica Aquática",
        title: "Atenuação da luz com a profundidade",
        story: "A intensidade luminosa (em %) cai pela metade a cada metro de profundidade: I(x) = 64 · (0,5)ˣ. Classifique a curva e calcule I(4).",
        formulaText: "I(x) = 64 · (0,5)ˣ",
        linearText: "Reta linear: g(x) = 64 − 12x",
        trend: "decrescente",
        askTrend: true,
        prefix: "I(4) =",
        unit: "%",
        expected: 4,
        evalExp: function (x) { return 64 * Math.pow(0.5, x); },
        evalLin: function (x) { return 64 - 12 * x; },
        targetPoint: { x: 4, y: 4 },
        xLabel: "Profundidade x (m)",
        yLabel: "Intensidade I (%)",
        bounds: { xMin: -0.5, xMax: 5.5, yMin: -4, yMax: 74 },
        steps: [
          "<strong>1. Comportamento:</strong> Como <strong>0 &lt; 0,5 &lt; 1</strong>, a função é <strong>decrescente</strong>.",
          "<strong>2. Substituição direta:</strong> I(4) = 64 · (1/2)⁴ = 64 / 16 = <strong>4%</strong>."
        ]
      }
    ],
    medio: [
      {
        badge: "🧫 Redução à Base 2",
        title: "Quando a colônia atinge 32 mil células?",
        story: "Uma cultura segue N(t) = 2ᵗ (em milhares). Resolva a equação exponencial 2ᵗ = 32 reduzindo ambos os lados à mesma base para encontrar o tempo t.",
        formulaText: "2ᵗ = 32",
        linearText: "Reta linear: g(t) = 1 + 6t",
        trend: "crescente",
        askTrend: false,
        prefix: "t =",
        unit: "horas",
        expected: 5,
        evalExp: function (x) { return Math.pow(2, x); },
        evalLin: function (x) { return 1 + 6 * x; },
        targetPoint: { x: 5, y: 32 },
        xLabel: "Tempo t (h)",
        yLabel: "N(t) (mil)",
        bounds: { xMin: -0.5, xMax: 6, yMin: -3, yMax: 42 },
        steps: [
          "<strong>1. Fatoração na base 2:</strong> Sabemos que 32 = 2 · 2 · 2 · 2 · 2 = <strong>2⁵</strong>.",
          "<strong>2. Igualdade de potências:</strong> 2ᵗ = 2⁵ ⇒ como as bases são iguais (e diferentes de 0 e 1), igualamos os expoentes: <strong>t = 5 horas</strong>."
        ]
      },
      {
        badge: "📱 Redução à Base 3",
        title: "Equação com deslocamento no expoente",
        story: "A propagação de um aviso segue P(t) = 3ᵗ⁻¹. Resolva 3ᵗ⁻¹ = 81 reduzindo à base 3 para descobrir o dia t em que o alcance chega a 81.",
        formulaText: "3ᵗ⁻¹ = 81",
        linearText: "Reta linear: g(t) = 15t",
        trend: "crescente",
        askTrend: false,
        prefix: "t =",
        unit: "dias",
        expected: 5,
        evalExp: function (x) { return Math.pow(3, x - 1); },
        evalLin: function (x) { return 15 * x; },
        targetPoint: { x: 5, y: 81 },
        xLabel: "Dias t",
        yLabel: "Alcance P(t)",
        bounds: { xMin: -0.5, xMax: 5.5, yMin: -5, yMax: 98 },
        steps: [
          "<strong>1. Redução à base 3:</strong> Fatorando 81, temos 81 = 3⁴.",
          "<strong>2. Igualando os expoentes:</strong> 3ᵗ⁻¹ = 3⁴ ⇒ t − 1 = 4 ⇒ <strong>t = 5 dias</strong>."
        ]
      },
      {
        badge: "⚡ Equação Exponencial",
        title: "Expoente linear na base 2",
        story: "Em um algoritmo de busca paralela, o número de nós ativos obedece a f(x) = 2²ˣ⁻¹. Resolva a equação 2²ˣ⁻¹ = 32 para encontrar x.",
        formulaText: "2²ˣ⁻¹ = 32",
        linearText: "Reta linear: g(x) = 10x",
        trend: "crescente",
        askTrend: false,
        prefix: "x =",
        unit: "nível",
        expected: 3,
        evalExp: function (x) { return Math.pow(2, 2 * x - 1); },
        evalLin: function (x) { return 10 * x; },
        targetPoint: { x: 3, y: 32 },
        xLabel: "Nível x",
        yLabel: "Nós f(x)",
        bounds: { xMin: -0.5, xMax: 3.8, yMin: -3, yMax: 44 },
        steps: [
          "<strong>1. Redução à mesma base:</strong> Escrevemos 32 = 2⁵.",
          "<strong>2. Equação do 1º grau nos expoentes:</strong> 2²ˣ⁻¹ = 2⁵ ⇒ 2x − 1 = 5 ⇒ 2x = 6 ⇒ <strong>x = 3</strong>."
        ]
      },
      {
        badge: "☢️ Meia-Vida",
        title: "Decaimento de isótopo medicinal",
        story: "Uma amostra radioativa de 160 g possui meia-vida de 4 horas, modelada por M(t) = 160 · (1/2)^(t/4). Qual massa restará após t = 12 horas?",
        formulaText: "M(t) = 160 · (½)^(t/4)",
        linearText: "Reta linear: g(t) = 160 − 10t",
        trend: "decrescente",
        askTrend: false,
        prefix: "M(12) =",
        unit: "g",
        expected: 20,
        evalExp: function (x) { return 160 * Math.pow(0.5, x / 4); },
        evalLin: function (x) { return 160 - 10 * x; },
        targetPoint: { x: 12, y: 20 },
        xLabel: "Tempo t (h)",
        yLabel: "Massa M (g)",
        bounds: { xMin: -1, xMax: 16, yMin: -10, yMax: 180 },
        steps: [
          "<strong>1. Número de meias-vidas:</strong> Em 12 horas ocorrem n = 12 / 4 = <strong>3 meias-vidas</strong>.",
          "<strong>2. Cálculo da massa restante:</strong> M(12) = 160 · (1/2)³ = 160 / 8 = <strong>20 g</strong> (160 → 80 → 40 → 20)."
        ]
      },
      {
        badge: "☢️ Meia-Vida Inversa",
        title: "Tempo necessário para cair a 10 mg",
        story: "Uma substância de 80 mg tem meia-vida de 3 horas: M(t) = 80 · (1/2)^(t/3). Após quantas horas restarão exatamente 10 mg?",
        formulaText: "80 · (½)^(t/3) = 10",
        linearText: "Reta linear: g(t) = 80 − 8t",
        trend: "decrescente",
        askTrend: false,
        prefix: "t =",
        unit: "horas",
        expected: 9,
        evalExp: function (x) { return 80 * Math.pow(0.5, x / 3); },
        evalLin: function (x) { return 80 - 8 * x; },
        targetPoint: { x: 9, y: 10 },
        xLabel: "Tempo t (h)",
        yLabel: "Massa M (mg)",
        bounds: { xMin: -1, xMax: 12, yMin: -5, yMax: 92 },
        steps: [
          "<strong>1. Isolar a potência:</strong> (1/2)^(t/3) = 10 / 80 = <strong>1/8</strong>.",
          "<strong>2. Reduzir à base 1/2:</strong> Como 1/8 = (1/2)³, temos t / 3 = 3 ⇒ <strong>t = 9 horas</strong>."
        ]
      },
      {
        badge: "🖥️ Potência de Potência",
        title: "Redução de base 4 para base 2",
        story: "Um cluster dobra sua capacidade duas vezes por ciclo, seguindo f(x) = 4ˣ. Resolva 4ˣ = 64 para encontrar o ciclo x.",
        formulaText: "4ˣ = 64",
        linearText: "Reta linear: g(x) = 1 + 18x",
        trend: "crescente",
        askTrend: false,
        prefix: "x =",
        unit: "ciclos",
        expected: 3,
        evalExp: function (x) { return Math.pow(4, x); },
        evalLin: function (x) { return 1 + 18 * x; },
        targetPoint: { x: 3, y: 64 },
        xLabel: "Ciclos x",
        yLabel: "Capacidade f(x)",
        bounds: { xMin: -0.5, xMax: 3.6, yMin: -5, yMax: 78 },
        steps: [
          "<strong>1. Redução à base 2 (ou 4):</strong> 4ˣ = (2²)ˣ = 2²ˣ e 64 = 2⁶ (ou diretamente 64 = 4³).",
          "<strong>2. Solução:</strong> 2x = 6 ⇒ <strong>x = 3 ciclos</strong>."
        ]
      }
    ],
    dificil: [
      {
        badge: "💰 Juros Compostos (ENEM)",
        title: "Juros compostos vs. juros simples",
        story: "Um capital de R$ 1000 é aplicado a 10% ao ano em juros compostos: M(t) = 1000 · (1,1)ᵗ. Calcule o montante exato após t = 2 anos (observe a diferença em relação à reta de juros simples g(t) = 1000 + 100t).",
        formulaText: "M(t) = 1000 · (1,1)ᵗ",
        linearText: "Juros simples: g(t) = 1000 + 100t",
        trend: "crescente",
        askTrend: false,
        prefix: "M(2) = R$",
        unit: "",
        expected: 1210,
        evalExp: function (x) { return 1000 * Math.pow(1.1, x); },
        evalLin: function (x) { return 1000 + 100 * x; },
        targetPoint: { x: 2, y: 1210 },
        xLabel: "Anos t",
        yLabel: "Montante M (R$)",
        bounds: { xMin: -0.3, xMax: 4, yMin: 900, yMax: 1520 },
        steps: [
          "<strong>1. Fator de aumento:</strong> +10% equivale a multiplicar por 1 + 0,10 = <strong>1,1</strong> a cada ano.",
          "<strong>2. Cálculo do montante:</strong> M(2) = 1000 · (1,1)² = 1000 · 1,21 = <strong>R$ 1210</strong>.",
          "<strong>3. Comparação com linear:</strong> Nos juros simples seria 1000 + 200 = R$ 1200; os R$ 10 extras são 'juros sobre juros'."
        ]
      },
      {
        badge: "📈 Capitalização 20%",
        title: "Crescimento composto de 20% por período",
        story: "Um fundo de R$ 500 rende 20% por período em regime composto: M(t) = 500 · (1,2)ᵗ. Determine o montante exato em t = 2 períodos.",
        formulaText: "M(t) = 500 · (1,2)ᵗ",
        linearText: "Juros simples: g(t) = 500 + 100t",
        trend: "crescente",
        askTrend: false,
        prefix: "M(2) = R$",
        unit: "",
        expected: 720,
        evalExp: function (x) { return 500 * Math.pow(1.2, x); },
        evalLin: function (x) { return 500 + 100 * x; },
        targetPoint: { x: 2, y: 720 },
        xLabel: "Períodos t",
        yLabel: "Montante M (R$)",
        bounds: { xMin: -0.3, xMax: 3.5, yMin: 440, yMax: 960 },
        steps: [
          "<strong>1. Fator multiplicativo:</strong> 1 + 0,20 = <strong>1,2</strong>.",
          "<strong>2. Substituição:</strong> M(2) = 500 · (1,2)² = 500 · 1,44 = <strong>R$ 720</strong> (contra R$ 700 no modelo linear)."
        ]
      },
      {
        badge: "🦴 Carbono-14 (ENEM)",
        title: "Datação arqueológica por meia-vida",
        story: "Um fóssil conserva apenas 12,5% (1/8) da quantidade inicial de Carbono-14, cuja meia-vida é 5700 anos: P(t) = 100 · (1/2)^(t/5700). Qual é a idade aproximada do fóssil em anos?",
        formulaText: "100 · (½)^(t/5700) = 12,5",
        linearText: "Reta linear: g(t) = 100 − 0,005t",
        trend: "decrescente",
        askTrend: false,
        prefix: "t =",
        unit: "anos",
        expected: 17100,
        evalExp: function (x) { return 100 * Math.pow(0.5, x / 5700); },
        evalLin: function (x) { return 100 - 0.005 * x; },
        targetPoint: { x: 17100, y: 12.5 },
        xLabel: "Idade t (anos)",
        yLabel: "Carbono-14 (%)",
        bounds: { xMin: -1000, xMax: 22800, yMin: -6, yMax: 112 },
        steps: [
          "<strong>1. Fração restante:</strong> 12,5% = 12,5 / 100 = <strong>1/8</strong>.",
          "<strong>2. Redução à base 1/2:</strong> (1/2)^(t/5700) = 1/8 = (1/2)³ ⇒ t / 5700 = 3.",
          "<strong>3. Idade do fóssil:</strong> t = 3 · 5700 = <strong>17100 anos</strong>."
        ]
      },
      {
        badge: "⏪ Previsão no Passado",
        title: "Retrocedendo no tempo (t < 0)",
        story: "Uma colônia dobra a cada hora segundo N(t) = 40 · 2ᵗ (em milhares), sendo t = 0 o momento atual (40 mil). Quantas mil bactérias havia 2 horas antes (t = −2)?",
        formulaText: "N(t) = 40 · 2ᵗ",
        linearText: "Reta linear: g(t) = 40 + 20t",
        trend: "crescente",
        askTrend: false,
        prefix: "N(−2) =",
        unit: "mil",
        expected: 10,
        evalExp: function (x) { return 40 * Math.pow(2, x); },
        evalLin: function (x) { return 40 + 20 * x; },
        targetPoint: { x: -2, y: 10 },
        xLabel: "Tempo t (h)",
        yLabel: "População N (mil)",
        bounds: { xMin: -3, xMax: 2, yMin: -8, yMax: 125 },
        steps: [
          "<strong>1. Expoente negativo:</strong> Lembramos que 2⁻² = 1 / 2² = <strong>1/4</strong>.",
          "<strong>2. Cálculo:</strong> N(−2) = 40 · (1/4) = <strong>10 mil bactérias</strong> (enquanto o modelo linear zeraria em t = −2!)."
        ]
      },
      {
        badge: "🏁 Ultrapassagem (ENEM)",
        title: "Quando o viral ultrapassa o linear?",
        story: "Um alerta viral segue E(t) = 3 · 2ᵗ enquanto um envio linear segue L(t) = 3 + 10t. Resolva 3 · 2ᵗ = 48 para encontrar a primeira hora inteira t em que o viral atinge 48 pessoas (ultrapassando o linear, que estará em 43).",
        formulaText: "3 · 2ᵗ = 48",
        linearText: "Reta linear: L(t) = 3 + 10t",
        trend: "crescente",
        askTrend: false,
        prefix: "t =",
        unit: "horas",
        expected: 4,
        evalExp: function (x) { return 3 * Math.pow(2, x); },
        evalLin: function (x) { return 3 + 10 * x; },
        targetPoint: { x: 4, y: 48 },
        xLabel: "Tempo t (h)",
        yLabel: "Alcance",
        bounds: { xMin: -0.4, xMax: 4.8, yMin: -4, yMax: 68 },
        steps: [
          "<strong>1. Isolar a potência:</strong> 3 · 2ᵗ = 48 ⇒ 2ᵗ = 48 / 3 = <strong>16</strong>.",
          "<strong>2. Reduzir à base 2:</strong> 2ᵗ = 2⁴ ⇒ <strong>t = 4 horas</strong>.",
          "<strong>3. Conferência da ultrapassagem:</strong> Em t = 3, E(3) = 24 &lt; L(3) = 33; em t = 4, E(4) = 48 &gt; L(4) = 43!"
        ]
      },
      {
        badge: "📊 Leitura Gráfica (ENEM)",
        title: "Determinar f(3) a partir do gráfico",
        story: "A curva exponencial f(x) = a · bˣ passa pelos pontos destacados (0, 4) e (2, 36). Deduza os parâmetros a e b a partir do gráfico e calcule o valor de f(3).",
        formulaText: "f(x) = a · bˣ  [passa por (0, 4) e (2, 36)]",
        linearText: "Reta secante: g(x) = 4 + 16x",
        trend: "crescente",
        askTrend: false,
        prefix: "f(3) =",
        unit: "",
        expected: 108,
        evalExp: function (x) { return 4 * Math.pow(3, x); },
        evalLin: function (x) { return 4 + 16 * x; },
        knownPoints: [
          { x: 0, y: 4, label: "(0, 4)" },
          { x: 2, y: 36, label: "(2, 36)" }
        ],
        targetPoint: { x: 3, y: 108 },
        xLabel: "x",
        yLabel: "f(x)",
        bounds: { xMin: -0.4, xMax: 3.4, yMin: -8, yMax: 124 },
        steps: [
          "<strong>1. Valor inicial a:</strong> Como f(0) = 4, temos a · b⁰ = 4 ⇒ <strong>a = 4</strong>.",
          "<strong>2. Descobrir a base b:</strong> Usando (2, 36): 4 · b² = 36 ⇒ b² = 9 ⇒ <strong>b = 3</strong> (pois b &gt; 0).",
          "<strong>3. Calcular f(3):</strong> f(3) = 4 · 3³ = 4 · 27 = <strong>108</strong>."
        ]
      }
    ]
  };

  // Presets do Modo Laboratório Livre
  const LAB_PRESETS = {
    bacterias: { a: 4, b: 2, m: 8, title: "Crescimento Bacteriano (dobra a cada hora)", story: "Observe como a curva exponencial começa abaixo da reta linear g(x) = 4 + 8x, mas rapidamente acelera e dispara." },
    viral: { a: 2, b: 2.5, m: 12, title: "Disseminação de Informação (fator 2,5×)", story: "Mesmo com uma reta linear bem inclinada (+12 por rodada), o efeito multiplicativo b = 2,5 vence a corrida." },
    juros: { a: 10, b: 1.25, m: 3, title: "Juros Compostos vs. Juros Simples (+25%)", story: "Com taxa composta de 25% por período, a curva se afasta gradualmente da reta de juros simples." },
    meiavida: { a: 16, b: 0.5, m: -3, title: "Decaimento Radioativo / Meia-Vida (b = 0,5)", story: "A meia-vida reduz pela metade a cada passo e se aproxima da assíntota y = 0 sem nunca se tornar negativa." }
  };

  // --------------------------------------------------------------------------
  // Estado
  // --------------------------------------------------------------------------
  const state = {
    mode: "missoes", // "missoes" | "lab"
    level: "facil",
    muted: false,
    roundIndex: 0,
    series: [],
    score: 0,
    hits: 0,
    streak: 0,
    bestStreak: 0,
    selectedTrend: null,
    attemptedCurrent: false,
    solvedCurrent: false,
    // Opções visuais
    showLinear: true,
    showAsymptote: true,
    showPoints: true,
    // Laboratório Livre
    labA: 4,
    labB: 2,
    labM: 8,
    labPreset: "bacterias",
    // Animação de corrida
    raceActive: false,
    raceProgress: 1, // 0..1
    raceRaf: null,
    // Ponteiro no canvas
    pointer: null,
    audioCtx: null
  };

  // --------------------------------------------------------------------------
  // DOM
  // --------------------------------------------------------------------------
  const el = {
    canvas: document.getElementById("exp-canvas"),
    btnMute: document.getElementById("btn-mute"),
    btnSteps: document.getElementById("btn-steps"),
    btnCloseSteps: document.getElementById("btn-close-steps"),
    btnRestart: document.getElementById("btn-restart"),
    btnRace: document.getElementById("btn-race"),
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
    chkLinear: document.getElementById("chk-linear"),
    chkAsymptote: document.getElementById("chk-asymptote"),
    chkPoints: document.getElementById("chk-points"),
    formulaLabel: document.getElementById("formula-label"),
    growthPill: document.getElementById("growth-pill"),
    formulaExp: document.getElementById("formula-exp"),
    formulaLin: document.getElementById("formula-lin"),
    panelMissoes: document.getElementById("panel-missoes"),
    panelLab: document.getElementById("panel-lab"),
    classifyBox: document.getElementById("classify-box"),
    choiceBtns: document.querySelectorAll(".choice-btn"),
    labelAnswer: document.getElementById("label-answer"),
    prefixAnswer: document.getElementById("prefix-answer"),
    inputAnswer: document.getElementById("input-answer"),
    unitAnswer: document.getElementById("unit-answer"),
    btnVerify: document.getElementById("btn-verify"),
    presetBtns: document.querySelectorAll(".preset-btn"),
    labA: document.getElementById("lab-a"),
    labB: document.getElementById("lab-b"),
    labM: document.getElementById("lab-m"),
    labValA: document.getElementById("lab-val-a"),
    labValB: document.getElementById("lab-val-b"),
    labValM: document.getElementById("lab-val-m"),
    labReadout: document.getElementById("lab-readout"),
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
        osc.frequency.setValueAtTime(460, now);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.07);
      }
    } catch (e) {}
  }

  // --------------------------------------------------------------------------
  // Canvas HiDPI & Geometria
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

  function getCurrentMission() {
    return state.series[state.roundIndex] || null;
  }

  function getActiveModel() {
    if (state.mode === "lab") {
      const a = state.labA;
      const b = state.labB;
      const m = state.labM;
      const xMax = 5;
      const yExpEnd = a * Math.pow(b, xMax);
      const yLinEnd = a + m * xMax;
      const yTop = Math.max(24, Math.min(400, Math.max(a, yExpEnd, yLinEnd) * 1.15));
      const yBot = Math.min(-4, Math.min(yLinEnd, 0) - yTop * 0.08);
      return {
        evalExp: function (x) { return a * Math.pow(b, x); },
        evalLin: function (x) { return a + m * x; },
        bounds: { xMin: -1, xMax: xMax, yMin: yBot, yMax: yTop },
        xLabel: "Tempo / Passos (x)",
        yLabel: "Valor y",
        targetPoint: null,
        knownPoints: [{ x: 0, y: a, label: "(0, " + fmtNum(a) + ")" }],
        revealTarget: true
      };
    }

    const ch = getCurrentMission();
    if (!ch) return null;
    return {
      evalExp: ch.evalExp,
      evalLin: ch.evalLin,
      bounds: ch.bounds,
      xLabel: ch.xLabel,
      yLabel: ch.yLabel,
      targetPoint: ch.targetPoint,
      knownPoints: ch.knownPoints || null,
      revealTarget: state.solvedCurrent || state.attemptedCurrent
    };
  }

  function getPlotArea() {
    return { left: 60, right: LOGICAL_WIDTH - 22, top: 24, bottom: LOGICAL_HEIGHT - 42 };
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

  function drawFunctionCurve(fn, bounds, area, color, width, dashed, xLimit) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(area.left, area.top, area.right - area.left, area.bottom - area.top);
    ctx.clip();

    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (dashed) ctx.setLineDash([7, 5]);

    const xEnd = xLimit !== undefined ? xLimit : bounds.xMax;
    const steps = 200;
    let started = false;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const mx = bounds.xMin + (i / steps) * (xEnd - bounds.xMin);
      const my = fn(mx);
      if (!Number.isFinite(my) || my < bounds.yMin - (bounds.yMax - bounds.yMin) * 2 || my > bounds.yMax + (bounds.yMax - bounds.yMin) * 2) {
        started = false;
        continue;
      }
      const p = mathToPx(mx, my, bounds, area);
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

  function drawDot(mx, my, bounds, area, fill, stroke, radius, label, dyOffset) {
    if (mx < bounds.xMin || mx > bounds.xMax || my < bounds.yMin || my > bounds.yMax) return;
    const p = mathToPx(mx, my, bounds, area);
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius + 4, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.globalAlpha = 0.26;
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
      ctx.font = "800 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      const tw = ctx.measureText(label).width;
      let bx = p.x + 10;
      let by = p.y + (dyOffset !== undefined ? dyOffset : -10);
      if (bx + tw + 10 > area.right) bx = p.x - tw - 16;
      if (bx < area.left + 4) bx = area.left + 4;
      if (by - 14 < area.top) by = p.y + 20;
      if (by + 6 > area.bottom) by = area.bottom - 8;

      ctx.fillStyle = isLightTheme() ? "rgba(255,255,255,0.94)" : "rgba(15,23,42,0.94)";
      ctx.strokeStyle = fill;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(bx - 5, by - 13, tw + 10, 18, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isLightTheme() ? "#0f172a" : "#f8fafc";
      ctx.fillText(label, bx, by);
    }
    ctx.restore();
  }

  function renderCanvas() {
    const light = isLightTheme();
    const model = getActiveModel();
    const area = getPlotArea();

    ctx.fillStyle = light ? "#f8fafc" : "#070e1c";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    if (!model) return;

    const bounds = model.bounds;
    const xStep = computeNiceStep(bounds.xMax - bounds.xMin, 6);
    const yStep = computeNiceStep(bounds.yMax - bounds.yMin, 6);

    // Grade
    ctx.strokeStyle = light ? "rgba(100,116,139,0.22)" : "rgba(148,163,184,0.16)";
    ctx.lineWidth = 1;
    ctx.font = "600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = light ? "#475569" : "#94a3b8";

    const xStart = Math.ceil(bounds.xMin / xStep) * xStep;
    for (let x = xStart; x <= bounds.xMax + 1e-6; x += xStep) {
      const p = mathToPx(x, bounds.yMin, bounds, area);
      ctx.beginPath();
      ctx.moveTo(p.x, area.top);
      ctx.lineTo(p.x, area.bottom);
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillText(fmtNum(x), p.x, area.bottom + 15);
    }

    const yStart = Math.ceil(bounds.yMin / yStep) * yStep;
    for (let y = yStart; y <= bounds.yMax + 1e-6; y += yStep) {
      const p = mathToPx(bounds.xMin, y, bounds, area);
      ctx.beginPath();
      ctx.moveTo(area.left, p.y);
      ctx.lineTo(area.right, p.y);
      ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(fmtNum(y), area.left - 7, p.y + 3.5);
    }

    // Eixos
    ctx.strokeStyle = light ? "#334155" : "#94a3b8";
    ctx.lineWidth = 1.8;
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

    // Assíntota horizontal y = 0
    if (state.showAsymptote && bounds.yMin <= 0 && bounds.yMax >= 0) {
      const p0 = mathToPx(0, 0, bounds, area);
      ctx.save();
      ctx.strokeStyle = "rgba(251, 113, 133, 0.78)";
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(area.left, p0.y);
      ctx.lineTo(area.right, p0.y);
      ctx.stroke();
      ctx.restore();
    }

    // Rótulos dos eixos
    ctx.fillStyle = light ? "#0f172a" : "#e2e8f0";
    ctx.font = "800 11.5px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(model.xLabel, area.right, LOGICAL_HEIGHT - 8);
    ctx.textAlign = "left";
    ctx.fillText(model.yLabel, area.left + 6, 15);

    // Limite da corrida animada
    const xRaceMax = state.raceActive
      ? bounds.xMin + state.raceProgress * (bounds.xMax - bounds.xMin)
      : bounds.xMax;

    // Reta linear de comparação
    if (state.showLinear) {
      drawFunctionCurve(model.evalLin, bounds, area, "#f59e0b", 2.4, true, xRaceMax);
    }

    // Curva exponencial principal
    drawFunctionCurve(model.evalExp, bounds, area, light ? "#059669" : "#10b981", 3.4, false, xRaceMax);

    // Corredores durante animação
    if (state.raceActive) {
      const rx = xRaceMax;
      const ye = model.evalExp(rx);
      const yl = model.evalLin(rx);
      if (state.showLinear) drawDot(rx, yl, bounds, area, "#f59e0b", "#451a03", 5.5, "Linear", 16);
      drawDot(rx, ye, bounds, area, "#10b981", "#052e16", 6.5, "Exponencial", -12);
    }

    // Pontos notáveis
    if (state.showPoints) {
      // Corte em y (x = 0)
      if (bounds.xMin <= 0 && bounds.xMax >= 0) {
        const y0 = model.evalExp(0);
        drawDot(0, y0, bounds, area, "#38bdf8", "#082f49", 5, "(0, " + fmtNum(y0) + ")", -10);
      }

      // Pontos conhecidos explícitos (ex.: desafio de leitura gráfica)
      if (model.knownPoints) {
        model.knownPoints.forEach(function (pt) {
          drawDot(pt.x, pt.y, bounds, area, "#c084fc", "#ffffff", 6, pt.label, -10);
        });
      }

      // Ponto-alvo da missão (revelado após tentativa)
      if (model.targetPoint) {
        const tp = model.targetPoint;
        if (model.revealTarget) {
          drawDot(tp.x, tp.y, bounds, area, "#22c55e", "#052e16", 6.5, "(" + fmtNum(tp.x) + ", " + fmtNum(tp.y) + ") ✓", -12);
        } else {
          // Marcação discreta sem entregar o número
          drawDot(tp.x, tp.y, bounds, area, "#c084fc", "#ffffff", 5.5, "Alvo ?", -12);
        }
      }
    }

    // Inspeção por mouse / toque (no Laboratório sempre ativo; nas Missões ativo após tentativa)
    if (state.pointer && (state.mode === "lab" || model.revealTarget)) {
      const mx = Math.max(bounds.xMin, Math.min(bounds.xMax, state.pointer.x));
      const snapX = (bounds.xMax - bounds.xMin) > 100
        ? Math.round(mx / 100) * 100
        : Math.round(mx * 4) / 4;
      const ye = model.evalExp(snapX);
      const yl = model.evalLin(snapX);

      const px = mathToPx(snapX, 0, bounds, area).x;
      ctx.save();
      ctx.strokeStyle = light ? "rgba(2,132,199,0.35)" : "rgba(56,189,248,0.35)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(px, area.top);
      ctx.lineTo(px, area.bottom);
      ctx.stroke();
      ctx.restore();

      if (state.showLinear) {
        drawDot(snapX, yl, bounds, area, "#f59e0b", "#451a03", 4.5, "Lin: " + fmtNum(Math.round(yl * 10) / 10), 16);
      }
      drawDot(snapX, ye, bounds, area, "#10b981", "#052e16", 5.5, "Exp(" + fmtNum(snapX) + ")=" + fmtNum(Math.round(ye * 10) / 10), -12);
    }
  }

  // --------------------------------------------------------------------------
  // Animação da Corrida (Exponencial vs. Linear)
  // --------------------------------------------------------------------------
  function startRaceAnimation() {
    if (state.raceRaf) cancelAnimationFrame(state.raceRaf);
    state.raceActive = true;
    state.raceProgress = 0;
    const durationMs = 2000;
    const startTs = performance.now();
    playTone("click");

    function frame(now) {
      const elapsed = now - startTs;
      state.raceProgress = Math.min(1, elapsed / durationMs);
      renderCanvas();
      if (state.raceProgress < 1) {
        state.raceRaf = requestAnimationFrame(frame);
      } else {
        state.raceActive = false;
        state.raceRaf = null;
        renderCanvas();
      }
    }
    state.raceRaf = requestAnimationFrame(frame);
  }

  // --------------------------------------------------------------------------
  // UI, HUD e Carregamento
  // --------------------------------------------------------------------------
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

  function updateLabUI() {
    const a = state.labA;
    const b = state.labB;
    const m = state.labM;

    el.labA.value = String(a);
    el.labB.value = String(b);
    el.labM.value = String(m);
    el.labValA.textContent = fmtNum(a);
    el.labValB.textContent = fmtNum(b);
    el.labValM.textContent = fmtNum(m);

    el.formulaLabel.textContent = "Laboratório Livre";
    el.formulaExp.textContent = "f(x) = " + fmtNum(a) + " · (" + fmtNum(b) + ")ˣ";
    const mSign = m >= 0 ? " + " + fmtNum(m) + "x" : " − " + fmtNum(Math.abs(m)) + "x";
    el.formulaLin.textContent = "Reta linear: g(x) = " + fmtNum(a) + mSign;

    el.growthPill.classList.remove("decay", "neutral");
    if (b > 1) {
      el.growthPill.textContent = "📈 Crescente (b > 1)";
    } else if (b < 1) {
      el.growthPill.textContent = "📉 Decrescente (0 < b < 1)";
      el.growthPill.classList.add("decay");
    } else {
      el.growthPill.textContent = "➡ Constante (b = 1)";
      el.growthPill.classList.add("neutral");
    }

    const exp4 = a * Math.pow(b, 4);
    const lin4 = a + m * 4;
    el.labReadout.innerHTML =
      "Em <strong>x = 4</strong>: Exponencial = <strong>" + fmtNum(Math.round(exp4 * 100) / 100) +
      "</strong> vs. Linear = <strong>" + fmtNum(Math.round(lin4 * 100) / 100) +
      "</strong>. Toque ou passe o mouse no gráfico para inspecionar qualquer x!";

    renderCanvas();
  }

  function startSeries() {
    if (state.mode === "lab") {
      el.levelSelector.hidden = true;
      el.hudBar.hidden = true;
      el.panelMissoes.hidden = true;
      el.panelLab.hidden = false;
      el.btnSteps.disabled = true;
      el.stepsPanel.hidden = true;
      el.btnNext.hidden = true;

      const p = LAB_PRESETS[state.labPreset];
      el.missionTag.textContent = "MODO 2 • LABORATÓRIO LIVRE";
      el.contextBadge.textContent = "🔬 Exponencial vs. Linear";
      el.missionTitle.textContent = p.title;
      el.missionStory.textContent = p.story;
      setFeedback("Varie <strong>a</strong>, <strong>b</strong> e <strong>m</strong> ou clique em <strong>▶ Animar Corrida</strong> para observar a curva exponencial disputando com a reta linear!", "");
      updateLabUI();
      return;
    }

    el.levelSelector.hidden = false;
    el.hudBar.hidden = false;
    el.panelMissoes.hidden = false;
    el.panelLab.hidden = true;

    state.series = shuffleArray(MISSIONS_BANK[state.level]).slice(0, SERIES_LENGTH);
    state.roundIndex = 0;
    state.score = 0;
    state.hits = 0;
    state.streak = 0;
    state.bestStreak = 0;
    el.summaryModal.hidden = true;
    loadRound();
  }

  function loadRound() {
    const ch = getCurrentMission();
    if (!ch) return;

    state.selectedTrend = null;
    state.attemptedCurrent = false;
    state.solvedCurrent = false;
    state.pointer = null;

    el.btnSteps.disabled = true;
    el.btnSteps.setAttribute("aria-expanded", "false");
    el.stepsPanel.hidden = true;
    el.btnNext.hidden = true;
    el.btnVerify.disabled = false;

    const lvlLabel = state.level === "facil" ? "FÁCIL" : state.level === "medio" ? "MÉDIO" : "DIFÍCIL";
    el.missionTag.textContent = "MISSÃO " + (state.roundIndex + 1) + " • " + lvlLabel;
    el.contextBadge.textContent = ch.badge;
    el.missionTitle.textContent = ch.title;
    el.missionStory.textContent = ch.story;

    el.formulaLabel.textContent = "Modelo da Missão";
    el.formulaExp.textContent = ch.formulaText;
    el.formulaLin.textContent = ch.linearText;

    el.growthPill.classList.remove("decay", "neutral");
    if (ch.askTrend) {
      el.growthPill.textContent = "❓ Classifique abaixo";
      el.growthPill.classList.add("neutral");
    } else if (ch.trend === "crescente") {
      el.growthPill.textContent = "📈 Crescente (b > 1)";
    } else {
      el.growthPill.textContent = "📉 Decrescente (0 < b < 1)";
      el.growthPill.classList.add("decay");
    }

    el.classifyBox.hidden = !ch.askTrend;
    el.choiceBtns.forEach(function (b) {
      b.classList.remove("selected");
      b.setAttribute("aria-pressed", "false");
    });

    el.labelAnswer.textContent = ch.askTrend ? "2. Calcule o valor pedido:" : "Informe a solução exata:";
    el.prefixAnswer.textContent = ch.prefix;
    el.unitAnswer.textContent = ch.unit;
    el.inputAnswer.value = "";

    el.stepsList.innerHTML = "";
    ch.steps.forEach(function (html) {
      const li = document.createElement("li");
      li.innerHTML = html;
      el.stepsList.appendChild(li);
    });

    setFeedback(
      "Resolva o desafio acima e clique em <strong>✓ Confirmar Resposta</strong>. Você também pode clicar em <strong>▶ Animar Corrida</strong> para ver o comportamento das curvas!",
      ""
    );

    updateHUD();
    renderCanvas();
  }

  // --------------------------------------------------------------------------
  // Verificação de Resposta
  // --------------------------------------------------------------------------
  function verifyAnswer() {
    if (state.solvedCurrent) return;
    const ch = getCurrentMission();
    if (!ch) return;

    if (ch.askTrend && !state.selectedTrend) {
      setFeedback("Primeiro classifique se a função é <strong>Crescente (b &gt; 1)</strong> ou <strong>Decrescente (0 &lt; b &lt; 1)</strong>.", "err");
      playTone("err");
      return;
    }

    const numVal = parseUserNumber(el.inputAnswer.value);
    if (!Number.isFinite(numVal)) {
      setFeedback("Digite um valor numérico válido antes de confirmar.", "err");
      playTone("err");
      return;
    }

    const trendOk = !ch.askTrend || state.selectedTrend === ch.trend;
    const tol = Math.abs(ch.expected) >= 1000 ? 1 : 0.05;
    const valOk = nearlyEqual(numVal, ch.expected, tol);

    el.btnSteps.disabled = false;

    if (trendOk && valOk) {
      const firstTry = !state.attemptedCurrent;
      state.attemptedCurrent = true;
      state.solvedCurrent = true;
      state.hits += 1;
      state.streak += 1;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;

      const basePts = state.level === "facil" ? 100 : state.level === "medio" ? 140 : 180;
      const pts = (firstTry ? basePts : Math.round(basePts * 0.65)) + (state.streak - 1) * 15;
      state.score += pts;

      playTone("ok");
      el.btnVerify.disabled = true;
      el.btnNext.hidden = false;
      el.btnNext.textContent = state.roundIndex === state.series.length - 1 ? "Ver Resumo Final 🏆" : "Próximo Desafio →";

      el.growthPill.classList.remove("decay", "neutral");
      if (ch.trend === "crescente") el.growthPill.textContent = "📈 Crescente (b > 1)";
      else {
        el.growthPill.textContent = "📉 Decrescente (0 < b < 1)";
        el.growthPill.classList.add("decay");
      }

      setFeedback(
        "🏁 Excelente! Resposta exata: <strong>" + ch.prefix + " " + fmtNum(ch.expected) + (ch.unit ? " " + ch.unit : "") +
          "</strong>! <strong>(+" + pts + " pts)</strong>",
        "ok"
      );

      if (window.HubBridge) {
        window.HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 1 });
      }
      updateHUD();
      renderCanvas();
    } else {
      state.attemptedCurrent = true;
      state.streak = 0;
      playTone("err");
      let msg = "";
      if (!trendOk && valOk) {
        msg = "O valor numérico está <strong>certo</strong>, mas revise a classificação: b &gt; 1 é crescente e 0 &lt; b &lt; 1 é decrescente.";
      } else if (trendOk && !valOk) {
        msg = "Revise o cálculo da potência ou a redução à mesma base.";
      } else {
        msg = "Revise a classificação da base b e o cálculo algébrico.";
      }
      setFeedback(msg + " O botão <strong>📖 Resolução Comentada</strong> já está liberado!", "err");
      updateHUD();
      renderCanvas();
    }
  }

  function showSummary() {
    el.sumHits.textContent = state.hits + " / " + state.series.length;
    el.sumScore.textContent = state.score + " pts";
    el.sumStreak.textContent = state.bestStreak + " 🔥";

    const ratio = state.hits / state.series.length;
    if (ratio >= 0.85) {
      el.summaryIcon.textContent = "🏆";
      el.summaryTitle.textContent = "Campeão da Corrida Exponencial!";
      el.summarySubtitle.textContent = "Domínio completo de crescimento exponencial, redução à mesma base, meia-vida e juros compostos.";
    } else if (ratio >= 0.5) {
      el.summaryIcon.textContent = "🌟";
      el.summaryTitle.textContent = "Ótimo Desempenho!";
      el.summarySubtitle.textContent = "Você consolidou bem a diferença entre crescimento linear e exponencial.";
    } else {
      el.summaryIcon.textContent = "📈";
      el.summaryTitle.textContent = "Série Finalizada!";
      el.summarySubtitle.textContent = "Revise a Resolução Comentada nos desafios e experimente o Laboratório Livre para fixar!";
    }

    if (window.HubBridge) {
      window.HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 0 });
    }
    updateHUD();
    el.summaryModal.hidden = false;
  }

  // --------------------------------------------------------------------------
  // Eventos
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
        startSeries();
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
        startSeries();
      });
    });

    el.choiceBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.selectedTrend = btn.getAttribute("data-trend");
        el.choiceBtns.forEach(function (b) {
          const sel = b === btn;
          b.classList.toggle("selected", sel);
          b.setAttribute("aria-pressed", sel ? "true" : "false");
        });
        playTone("click");
      });
    });

    el.btnVerify.addEventListener("click", verifyAnswer);
    el.inputAnswer.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") verifyAnswer();
    });

    el.btnNext.addEventListener("click", function () {
      if (state.roundIndex < state.series.length - 1) {
        state.roundIndex += 1;
        loadRound();
      } else {
        showSummary();
      }
    });

    el.btnRestart.addEventListener("click", startSeries);
    el.btnRace.addEventListener("click", startRaceAnimation);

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

    el.chkLinear.addEventListener("change", function () { state.showLinear = el.chkLinear.checked; renderCanvas(); });
    el.chkAsymptote.addEventListener("change", function () { state.showAsymptote = el.chkAsymptote.checked; renderCanvas(); });
    el.chkPoints.addEventListener("change", function () { state.showPoints = el.chkPoints.checked; renderCanvas(); });

    // Controles do Laboratório Livre
    el.presetBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-preset");
        const p = LAB_PRESETS[key];
        if (!p) return;
        state.labPreset = key;
        state.labA = p.a;
        state.labB = p.b;
        state.labM = p.m;
        el.presetBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
        el.missionTitle.textContent = p.title;
        el.missionStory.textContent = p.story;
        playTone("click");
        updateLabUI();
      });
    });

    el.labA.addEventListener("input", function () { state.labA = Number(el.labA.value); updateLabUI(); });
    el.labB.addEventListener("input", function () { state.labB = Number(el.labB.value); updateLabUI(); });
    el.labM.addEventListener("input", function () { state.labM = Number(el.labM.value); updateLabUI(); });

    document.querySelectorAll(".btn-step[data-lab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-lab");
        const dir = Number(btn.getAttribute("data-dir"));
        if (key === "a") state.labA = Math.max(1, Math.min(20, state.labA + dir));
        else if (key === "b") state.labB = Math.max(0.25, Math.min(3, Math.round((state.labB + dir * 0.25) * 100) / 100));
        else if (key === "m") state.labM = Math.max(-8, Math.min(20, state.labM + dir));
        playTone("click");
        updateLabUI();
      });
    });

    el.btnPlayAgain.addEventListener("click", startSeries);
    el.btnOpenLab.addEventListener("click", function () {
      el.summaryModal.hidden = true;
      state.mode = "lab";
      el.modeTabs.forEach(function (t) {
        const active = t.getAttribute("data-mode") === "lab";
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      startSeries();
    });

    // Pointer Events no Canvas
    function handlePointer(ev) {
      const rect = el.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = ((ev.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
      const py = ((ev.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;
      const area = getPlotArea();
      const model = getActiveModel();
      if (model && px >= area.left && px <= area.right && py >= area.top && py <= area.bottom) {
        state.pointer = pxToMath(px, py, model.bounds, area);
      } else {
        state.pointer = null;
      }
      renderCanvas();
    }

    el.canvas.addEventListener("pointerdown", function (ev) {
      if (el.canvas.setPointerCapture) {
        try { el.canvas.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      handlePointer(ev);
    });
    el.canvas.addEventListener("pointermove", handlePointer);
    el.canvas.addEventListener("pointerleave", function () { state.pointer = null; renderCanvas(); });
    el.canvas.addEventListener("pointercancel", function () { state.pointer = null; renderCanvas(); });

    window.addEventListener("resize", function () {
      setupCanvasHiDPI();
      renderCanvas();
    });
  }

  setupCanvasHiDPI();
  bindEvents();
  startSeries();
})();
