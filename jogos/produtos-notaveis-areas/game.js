// ============================================================================
// Quebra-Cabeça dos Produtos Notáveis — 9º Ano EF (BNCC: EF09MA09)
// 100% offline • Canvas HiDPI • Pointer Events (Drag & Tap) • HubBridge
// ============================================================================
(function () {
  "use strict";

  const SLUG = "produtos-notaveis-areas";
  const LOGICAL_WIDTH = 920;
  const LOGICAL_HEIGHT = 410;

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
  // Banco de Desafios — MODO 1: Montagem Geométrica (3 níveis)
  // Tipos visuais: "soma" ((a+b)²), "diferenca" ((a-b)²), "diffSq" (a²-b²)
  // ==========================================================================
  const ASSEMBLY_POOLS = {
    facil: [
      {
        kind: "soma",
        title: "Monte o quadrado de lado (a + b) encaixando os 4 blocos de área.",
        context: "Observe por que (a + b)² precisa dos dois retângulos ab além de a² e b².",
        identity: "(a + b)² = a² + 2ab + b²",
        totalExpr: "(a + b)²",
        expandedExpr: "a² + 2ab + b²",
        sideA: "a",
        sideB: "b",
        labels: { a2: "a²", ab1: "ab", ab2: "ab", b2: "b²" },
        trapMsg: "Você encaixou apenas a² e b²! Repare nos dois espaços vazios em destaque: cada um mede a × b (área ab). Sem eles, o quadrado fica incompleto — por isso (a + b)² = a² + 2ab + b², e nunca a² + b²!",
        hint: "Um quadrado de lado (a + b) se divide em 4 partes: um quadrado grande a², um quadrado menor b² e DOIS retângulos iguais de área ab.",
        steps: [
          "O lado horizontal e o lado vertical medem ambos <code>a + b</code>, logo a área total é <code>(a + b)²</code>.",
          "Dividindo os lados em <code>a</code> e <code>b</code>, surgem 4 regiões: <code>a²</code>, <code>ab</code>, <code>ab</code> e <code>b²</code>.",
          "Somando as áreas das partes: <code>a² + ab + ab + b² = a² + 2ab + b²</code>."
        ]
      },
      {
        kind: "soma",
        title: "Construa geometricamente (x + 3)² encaixando as áreas correspondentes.",
        context: "Aqui o lado maior mede x e o acréscimo mede 3 unidades.",
        identity: "(x + 3)² = x² + 6x + 9",
        totalExpr: "(x + 3)²",
        expandedExpr: "x² + 6x + 9",
        sideA: "x",
        sideB: "3",
        labels: { a2: "x²", ab1: "3x", ab2: "3x", b2: "9" },
        trapMsg: "Atenção! Se você colocar apenas x² e 9, ainda faltam os dois retângulos de área 3x cada um (total +6x). Portanto, (x + 3)² = x² + 6x + 9, e não x² + 9!",
        hint: "Multiplique as dimensões de cada região: x·x = x², x·3 = 3x (duas vezes!) e 3·3 = 9.",
        steps: [
          "Lado do quadrado: <code>x + 3</code> → área total <code>(x + 3)²</code>.",
          "As quatro peças possuem áreas <code>x²</code>, <code>3x</code>, <code>3x</code> e <code>3² = 9</code>.",
          "Somando tudo: <code>x² + 3x + 3x + 9 = x² + 6x + 9</code>."
        ]
      },
      {
        kind: "soma",
        title: "Monte a área do quadrado de lado (x + 4) e confira a soma das partes.",
        context: "Cada retângulo lateral tem base ou altura igual a 4.",
        identity: "(x + 4)² = x² + 8x + 16",
        totalExpr: "(x + 4)²",
        expandedExpr: "x² + 8x + 16",
        sideA: "x",
        sideB: "4",
        labels: { a2: "x²", ab1: "4x", ab2: "4x", b2: "16" },
        trapMsg: "Cuidado com o erro clássico! x² + 16 deixa os dois retângulos de 4x vazios no quadrado. Juntando-os (+4x + 4x = +8x), obtemos (x + 4)² = x² + 8x + 16.",
        hint: "O termo do meio é o dobro do produto: 2 · x · 4 = 8x (dois retângulos de área 4x).",
        steps: [
          "Quadrado grande: <code>x · x = x²</code>; quadrado pequeno: <code>4 · 4 = 16</code>.",
          "Dois retângulos laterais: <code>4x + 4x = 8x</code>.",
          "Resultado final: <code>(x + 4)² = x² + 8x + 16</code>."
        ]
      },
      {
        kind: "soma",
        title: "Encaixe os blocos para formar (y + 5)² e observe a conservação da área.",
        context: "Identifique os dois retângulos de área 5y que compõem o termo central 10y.",
        identity: "(y + 5)² = y² + 10y + 25",
        totalExpr: "(y + 5)²",
        expandedExpr: "y² + 10y + 25",
        sideA: "y",
        sideB: "5",
        labels: { a2: "y²", ab1: "5y", ab2: "5y", b2: "25" },
        trapMsg: "Faltam os dois retângulos de área 5y! Esquecer 2ab daria y² + 25, que é menor do que a área real (y + 5)² = y² + 10y + 25.",
        hint: "Combine y², os dois retângulos de área 5y e o quadrado 5² = 25.",
        steps: [
          "Área total: <code>(y + 5)²</code>.",
          "Soma das 4 áreas: <code>y² + 5y + 5y + 25</code>.",
          "Logo: <code>(y + 5)² = y² + 10y + 25</code>."
        ]
      }
    ],
    medio: [
      {
        kind: "diferenca",
        title: "Construa (a − b)² partindo do quadrado a² e compensando a sobreposição no canto b².",
        context: "Ao retirar duas faixas ab do quadrado a², o canto b² é retirado duas vezes — por isso somamos +b²!",
        identity: "(a − b)² = a² − 2ab + b²",
        totalExpr: "(a − b)²",
        expandedExpr: "a² − 2ab + b²",
        sideA: "a",
        sideB: "b",
        sideDiff: "a − b",
        labels: { core: "(a − b)²", sub1: "−ab (faixa dir.)", sub2: "−ab (faixa inf.)", plusB2: "+b² (devolve canto)" },
        trapMsg: "Em (a − b)², retiramos duas faixas de área ab (total −2ab), mas o cantinho b² foi descontado em dobro; por isso o sinal de b² é POSITIVO (+b²)!",
        hint: "Encaixe o quadrado alvo (a − b)², as duas faixas subtraídas (−ab) e a compensação +b² no canto inferior direito.",
        steps: [
          "Começamos com o quadrado total de área <code>a²</code>.",
          "Retiramos uma faixa vertical de área <code>ab</code> e uma faixa horizontal de área <code>ab</code> (<code>−2ab</code>).",
          "Como o canto <code>b²</code> estava nas duas faixas, ele foi retirado duas vezes; devolvemos <code>+b²</code> → <code>(a − b)² = a² − 2ab + b²</code>."
        ]
      },
      {
        kind: "diffSq",
        title: "Rearranje a figura em L (a² − b²) para formar o retângulo de área (a + b)(a − b).",
        context: "Cortando o quadradinho b² do quadrado a², a faixa inferior gira e encaixa ao lado direito!",
        identity: "a² − b² = (a + b)(a − b)",
        totalExpr: "a² − b²",
        expandedExpr: "(a + b)(a − b)",
        sideA: "a",
        sideB: "b",
        sideDiff: "a − b",
        labels: { main: "a(a − b)", strip: "b(a − b)" },
        trapMsg: "Observe o retângulo montado: a altura é (a − b) e a base junta os comprimentos a e b, formando (a + b)!",
        hint: "Encaixe o retângulo principal de base a e altura (a − b) à esquerda, e a faixa recortada de base b e altura (a − b) à direita.",
        steps: [
          "Retirando o quadrado <code>b²</code> do quadrado <code>a²</code>, obtemos uma região em L de área <code>a² − b²</code>.",
          "Dividimos o L em dois retângulos de mesma altura <code>(a − b)</code>: um de base <code>a</code> e outro de base <code>b</code>.",
          "Alinhando-os lado a lado, formamos um único retângulo de base <code>(a + b)</code> e altura <code>(a − b)</code> → <code>a² − b² = (a + b)(a − b)</code>."
        ]
      },
      {
        kind: "diferenca",
        title: "Monte o diagrama de (x − 3)² mostrando as duas faixas −3x e a devolução de +9.",
        context: "Veja geometricamente por que (x − 3)² = x² − 6x + 9.",
        identity: "(x − 3)² = x² − 6x + 9",
        totalExpr: "(x − 3)²",
        expandedExpr: "x² − 6x + 9",
        sideA: "x",
        sideB: "3",
        sideDiff: "x − 3",
        labels: { core: "(x − 3)²", sub1: "−3x", sub2: "−3x", plusB2: "+9" },
        trapMsg: "Não esqueça: o quadrado da diferença tem −2ab no meio (−6x) e +b² positivo (+9) no final!",
        hint: "Coloque (x − 3)² no quadrante principal, as duas faixas −3x nas bordas e +9 no canto de sobreposição.",
        steps: [
          "Partimos da área total <code>x²</code> e descontamos duas faixas de <code>3x</code>: <code>x² − 6x</code>.",
          "O canto <code>3 × 3 = 9</code> foi descontado duas vezes, então somamos <code>+9</code>.",
          "Concluímos: <code>(x − 3)² = x² − 6x + 9</code>."
        ]
      },
      {
        kind: "diffSq",
        title: "Transforme a diferença de quadrados x² − 16 no retângulo (x + 4)(x − 4).",
        context: "Como 16 = 4², retiramos um quadrado de lado 4 do quadrado de lado x.",
        identity: "x² − 16 = (x + 4)(x − 4)",
        totalExpr: "x² − 16",
        expandedExpr: "(x + 4)(x − 4)",
        sideA: "x",
        sideB: "4",
        sideDiff: "x − 4",
        labels: { main: "x(x − 4)", strip: "4(x − 4)" },
        trapMsg: "Ao alinhar os dois retângulos de altura (x − 4), a base total vira x + 4!",
        hint: "Encaixe o bloco x(x − 4) à esquerda e a faixa 4(x − 4) à direita para formar a base (x + 4).",
        steps: [
          "Reconhecemos <code>x² − 16 = x² − 4²</code>.",
          "Os dois retângulos recortados têm altura <code>(x − 4)</code> e bases <code>x</code> e <code>4</code>.",
          "Juntos formam o retângulo de área <code>(x + 4)(x − 4)</code>."
        ]
      }
    ],
    dificil: [
      {
        kind: "soma",
        title: "Monte o quadrado (2x + 3)² com coeficientes numéricos nos 4 blocos de área.",
        context: "Atenção ao primeiro termo: (2x)² = 4x², e cada retângulo vale 2x · 3 = 6x!",
        identity: "(2x + 3)² = 4x² + 12x + 9",
        totalExpr: "(2x + 3)²",
        expandedExpr: "4x² + 12x + 9",
        sideA: "2x",
        sideB: "3",
        labels: { a2: "4x²", ab1: "6x", ab2: "6x", b2: "9" },
        trapMsg: "Cuidado! Colocar apenas 4x² e 9 deixa de fora os dois retângulos de área 6x cada (+12x no total). Portanto (2x + 3)² = 4x² + 12x + 9!",
        hint: "Calcule cada região: (2x)·(2x) = 4x², (2x)·3 = 6x (duas vezes) e 3·3 = 9.",
        steps: [
          "Aqui <code>a = 2x</code> e <code>b = 3</code>.",
          "Quadrados: <code>a² = (2x)² = 4x²</code> e <code>b² = 3² = 9</code>.",
          "Retângulos: <code>2 · (2x) · 3 = 12x</code> (dois blocos de <code>6x</code>) → <code>4x² + 12x + 9</code>."
        ]
      },
      {
        kind: "diffSq",
        title: "Fatore geometricamente 4x² − 9 montando o retângulo (2x + 3)(2x − 3).",
        context: "Observe que 4x² = (2x)² e 9 = 3².",
        identity: "4x² − 9 = (2x + 3)(2x − 3)",
        totalExpr: "4x² − 9",
        expandedExpr: "(2x + 3)(2x − 3)",
        sideA: "2x",
        sideB: "3",
        sideDiff: "2x − 3",
        labels: { main: "2x(2x − 3)", strip: "3(2x − 3)" },
        trapMsg: "Use a raiz quadrada de cada termo: √(4x²) = 2x e √9 = 3!",
        hint: "Encaixe o bloco de base 2x e a faixa de base 3 lado a lado sob a mesma altura (2x − 3).",
        steps: [
          "Reescrevemos como diferença de quadrados: <code>4x² − 9 = (2x)² − 3²</code>.",
          "Os dois retângulos possuem altura comum <code>(2x − 3)</code> e bases <code>2x</code> e <code>3</code>.",
          "Logo: <code>4x² − 9 = (2x + 3)(2x − 3)</code>."
        ]
      },
      {
        kind: "diferenca",
        title: "Monte a decomposição de (3x − 2)² com coeficientes numéricos.",
        context: "Aqui a = 3x (logo a² = 9x²) e b = 2 (faixas de −6x e canto +4).",
        identity: "(3x − 2)² = 9x² − 12x + 4",
        totalExpr: "(3x − 2)²",
        expandedExpr: "9x² − 12x + 4",
        sideA: "3x",
        sideB: "2",
        sideDiff: "3x − 2",
        labels: { core: "(3x − 2)²", sub1: "−6x", sub2: "−6x", plusB2: "+4" },
        trapMsg: "Cada faixa retirada mede 3x · 2 = 6x (total −12x) e o canto devolvido vale +2² = +4.",
        hint: "Posicione (3x − 2)² no quadrado interno, as duas faixas −6x nas bordas e +4 no canto.",
        steps: [
          "Com <code>a = 3x</code> e <code>b = 2</code>, temos <code>a² = 9x²</code>.",
          "Subtraímos duas faixas de <code>3x · 2 = 6x</code> (<code>−12x</code>) e devolvemos <code>+2² = +4</code>.",
          "Logo: <code>(3x − 2)² = 9x² − 12x + 4</code>."
        ]
      },
      {
        kind: "soma",
        title: "Construa a área de (3a + 1)² combinando os quatro blocos algébricos.",
        context: "Lembre-se de elevar o coeficiente 3 ao quadrado: (3a)² = 9a².",
        identity: "(3a + 1)² = 9a² + 6a + 1",
        totalExpr: "(3a + 1)²",
        expandedExpr: "9a² + 6a + 1",
        sideA: "3a",
        sideB: "1",
        labels: { a2: "9a²", ab1: "3a", ab2: "3a", b2: "1" },
        trapMsg: "Não caia na armadilha de 9a² + 1! Os dois retângulos de área 3a somam +6a, resultando em 9a² + 6a + 1.",
        hint: "Os 4 blocos são 9a², 3a, 3a e 1.",
        steps: [
          "Lados do quadrado: <code>3a + 1</code>.",
          "Partes: <code>(3a)² = 9a²</code>, dois retângulos de <code>3a · 1 = 3a</code> e <code>1² = 1</code>.",
          "Soma das áreas: <code>9a² + 6a + 1</code>."
        ]
      }
    ]
  };

  // ==========================================================================
  // Banco de Desafios — MODO 2: Fatoração Relâmpago (3 níveis, 8 por nível)
  // ==========================================================================
  const BLITZ_POOLS = {
    facil: [
      {
        kind: "soma", sideA: "x", sideB: "2", labels: { a2: "x²", ab1: "2x", ab2: "2x", b2: "4" },
        prompt: "Expanda o quadrado da soma:",
        expr: "(x + 2)² = ?",
        identity: "Quadrado da Soma",
        correct: "x² + 4x + 4",
        trap: "x² + 4",
        distractors: ["x² + 2x + 4", "x² + 4x + 2"],
        trapMsg: "Erro clássico! (x + 2)² NÃO é x² + 4. Faltou o termo central 2ab = 2 · x · 2 = 4x (os dois retângulos 2x em destaque no desenho!).",
        hint: "Use (a + b)² = a² + 2ab + b² com a = x e b = 2.",
        steps: [
          "Identificamos <code>a = x</code> e <code>b = 2</code>.",
          "Calculamos <code>a² = x²</code>, <code>2ab = 2·x·2 = 4x</code> e <code>b² = 2² = 4</code>.",
          "Logo: <code>(x + 2)² = x² + 4x + 4</code>."
        ]
      },
      {
        kind: "soma", sideA: "x", sideB: "3", labels: { a2: "x²", ab1: "3x", ab2: "3x", b2: "9" },
        prompt: "Qual é a forma expandida de (x + 3)²?",
        expr: "(x + 3)² = ?",
        identity: "Quadrado da Soma",
        correct: "x² + 6x + 9",
        trap: "x² + 9",
        distractors: ["x² + 3x + 9", "x² + 6x + 6"],
        trapMsg: "Atenção ao erro clássico! Você marcou x² + 9 e esqueceu os dois retângulos de área 3x (2 · x · 3 = 6x) destacados no quadrado!",
        hint: "O termo do meio é o dobro de 3x, ou seja, 6x.",
        steps: [
          "<code>a = x</code> e <code>b = 3</code>.",
          "<code>x² + 2·x·3 + 3² = x² + 6x + 9</code>."
        ]
      },
      {
        kind: "soma", sideA: "x", sideB: "5", labels: { a2: "x²", ab1: "5x", ab2: "5x", b2: "25" },
        prompt: "Desenvolva o produto notável:",
        expr: "(x + 5)² = ?",
        identity: "Quadrado da Soma",
        correct: "x² + 10x + 25",
        trap: "x² + 25",
        distractors: ["x² + 5x + 25", "x² + 10x + 10"],
        trapMsg: "Cuidado! (x + 5)² ≠ x² + 25. Veja os dois retângulos de área 5x no desenho: juntos eles somam +10x!",
        hint: "Faça x² + 2·x·5 + 5².",
        steps: [
          "<code>a = x</code>, <code>b = 5</code>.",
          "<code>(x + 5)² = x² + 2·5x + 25 = x² + 10x + 25</code>."
        ]
      },
      {
        kind: "soma", sideA: "a", sideB: "4", labels: { a2: "a²", ab1: "4a", ab2: "4a", b2: "16" },
        prompt: "Expanda corretamente o quadrado da soma:",
        expr: "(a + 4)² = ?",
        identity: "Quadrado da Soma",
        correct: "a² + 8a + 16",
        trap: "a² + 16",
        distractors: ["a² + 4a + 16", "a² + 8a + 8"],
        trapMsg: "Não esqueça o termo 2ab! Em (a + 4)², os dois retângulos de área 4a somam +8a, então a resposta é a² + 8a + 16.",
        hint: "Lembre-se dos dois retângulos 4a: 4a + 4a = 8a.",
        steps: [
          "<code>a² + 2·a·4 + 4² = a² + 8a + 16</code>."
        ]
      },
      {
        kind: "soma", sideA: "y", sideB: "6", labels: { a2: "y²", ab1: "6y", ab2: "6y", b2: "36" },
        prompt: "Qual trinômio representa (y + 6)²?",
        expr: "(y + 6)² = ?",
        identity: "Quadrado da Soma",
        correct: "y² + 12y + 36",
        trap: "y² + 36",
        distractors: ["y² + 6y + 36", "y² + 12y + 12"],
        trapMsg: "Erro clássico! y² + 36 ignora os dois retângulos de área 6y (+12y no total). O correto é y² + 12y + 36.",
        hint: "Calcule y² + 2·y·6 + 6².",
        steps: [
          "<code>(y + 6)² = y² + 12y + 36</code>."
        ]
      },
      {
        kind: "soma", sideA: "m", sideB: "1", labels: { a2: "m²", ab1: "m", ab2: "m", b2: "1" },
        prompt: "Expanda (m + 1)² sem esquecer o termo central:",
        expr: "(m + 1)² = ?",
        identity: "Quadrado da Soma",
        correct: "m² + 2m + 1",
        trap: "m² + 1",
        distractors: ["m² + m + 1", "m² + 2m + 2"],
        trapMsg: "Mesmo com b = 1, o termo 2ab existe! Os dois retângulos de área 1·m somam +2m → m² + 2m + 1.",
        hint: "2 · m · 1 = 2m e 1² = 1.",
        steps: [
          "<code>(m + 1)² = m² + 2·m·1 + 1² = m² + 2m + 1</code>."
        ]
      },
      {
        kind: "soma", sideA: "x", sideB: "7", labels: { a2: "x²", ab1: "7x", ab2: "7x", b2: "49" },
        prompt: "Desenvolva o quadrado da soma (x + 7)²:",
        expr: "(x + 7)² = ?",
        identity: "Quadrado da Soma",
        correct: "x² + 14x + 49",
        trap: "x² + 49",
        distractors: ["x² + 7x + 49", "x² + 14x + 14"],
        trapMsg: "Você marcou x² + 49! Faltaram os dois retângulos de área 7x (total +14x).",
        hint: "Multiplique 2 · x · 7 = 14x e 7² = 49.",
        steps: [
          "<code>(x + 7)² = x² + 14x + 49</code>."
        ]
      },
      {
        kind: "soma", sideA: "p", sideB: "8", labels: { a2: "p²", ab1: "8p", ab2: "8p", b2: "64" },
        prompt: "Qual é o resultado da expansão de (p + 8)²?",
        expr: "(p + 8)² = ?",
        identity: "Quadrado da Soma",
        correct: "p² + 16p + 64",
        trap: "p² + 64",
        distractors: ["p² + 8p + 64", "p² + 16p + 16"],
        trapMsg: "Cuidado com o erro clássico! p² + 64 omite o termo 2ab = 16p.",
        hint: "p² + 2·p·8 + 8².",
        steps: [
          "<code>(p + 8)² = p² + 16p + 64</code>."
        ]
      }
    ],
    medio: [
      {
        kind: "diferenca", sideA: "x", sideB: "3", sideDiff: "x − 3",
        labels: { core: "(x−3)²", sub1: "−3x", sub2: "−3x", plusB2: "+9" },
        prompt: "Expanda o quadrado da diferença:",
        expr: "(x − 3)² = ?",
        identity: "Quadrado da Diferença",
        correct: "x² − 6x + 9",
        trap: "x² − 9",
        distractors: ["x² − 6x − 9", "x² − 3x + 9"],
        trapMsg: "Atenção! x² − 9 é o produto da soma pela diferença (x + 3)(x − 3). No quadrado da diferença (x − 3)², temos −2ab (−6x) e +b² positivo (+9)!",
        hint: "Use (a − b)² = a² − 2ab + b²: o termo do meio é negativo e o último é positivo!",
        steps: [
          "<code>a = x</code> e <code>b = 3</code>.",
          "<code>x² − 2·x·3 + 3² = x² − 6x + 9</code>."
        ]
      },
      {
        kind: "diffSq", sideA: "x", sideB: "5", sideDiff: "x − 5",
        labels: { main: "x(x−5)", strip: "5(x−5)" },
        prompt: "Calcule o produto da soma pela diferença:",
        expr: "(x + 5)(x − 5) = ?",
        identity: "Produto da Soma pela Diferença",
        correct: "x² − 25",
        trap: null,
        distractors: ["x² + 25", "x² − 10x + 25", "x² − 10"],
        hint: "Os termos cruzados +5x e −5x se anulam, sobrando apenas a² − b²!",
        steps: [
          "Pela distributiva: <code>x² − 5x + 5x − 25</code>.",
          "Os termos <code>−5x</code> e <code>+5x</code> se cancelam → <code>x² − 25</code>."
        ]
      },
      {
        kind: "diferenca", sideA: "a", sideB: "4", sideDiff: "a − 4",
        labels: { core: "(a−4)²", sub1: "−4a", sub2: "−4a", plusB2: "+16" },
        prompt: "Desenvolva (a − 4)²:",
        expr: "(a − 4)² = ?",
        identity: "Quadrado da Diferença",
        correct: "a² − 8a + 16",
        trap: "a² − 16",
        distractors: ["a² − 8a − 16", "a² + 8a + 16"],
        trapMsg: "Cuidado! a² − 16 seria (a + 4)(a − 4). Em (a − 4)², o termo central é −8a e o final é +16!",
        hint: "a² − 2·a·4 + 4².",
        steps: [
          "<code>(a − 4)² = a² − 8a + 16</code>."
        ]
      },
      {
        kind: "diffSq", sideA: "y", sideB: "7", sideDiff: "y − 7",
        labels: { main: "y(y−7)", strip: "7(y−7)" },
        prompt: "Qual é o resultado de (y + 7)(y − 7)?",
        expr: "(y + 7)(y − 7) = ?",
        identity: "Produto da Soma pela Diferença",
        correct: "y² − 49",
        trap: null,
        distractors: ["y² − 14y + 49", "y² + 49", "y² − 14"],
        hint: "(a + b)(a − b) = a² − b².",
        steps: [
          "<code>(y + 7)(y − 7) = y² − 7² = y² − 49</code>."
        ]
      },
      {
        kind: "diferenca", sideA: "x", sideB: "6", sideDiff: "x − 6",
        labels: { core: "(x−6)²", sub1: "−6x", sub2: "−6x", plusB2: "+36" },
        prompt: "Expanda corretamente (x − 6)²:",
        expr: "(x − 6)² = ?",
        identity: "Quadrado da Diferença",
        correct: "x² − 12x + 36",
        trap: "x² − 36",
        distractors: ["x² − 12x − 36", "x² − 6x + 36"],
        trapMsg: "x² − 36 é (x + 6)(x − 6)! Para (x − 6)², temos x² − 12x + 36.",
        hint: "Subtraia 2·x·6 = 12x e some (+6²) = +36.",
        steps: [
          "<code>(x − 6)² = x² − 12x + 36</code>."
        ]
      },
      {
        kind: "diffSq", sideA: "2x", sideB: "3", sideDiff: "2x − 3",
        labels: { main: "2x(2x−3)", strip: "3(2x−3)" },
        prompt: "Desenvolva o produto da soma pela diferença:",
        expr: "(2x + 3)(2x − 3) = ?",
        identity: "Produto da Soma pela Diferença",
        correct: "4x² − 9",
        trap: null,
        distractors: ["2x² − 9", "4x² + 9", "4x² − 12x + 9"],
        hint: "Eleve o 2 também ao quadrado: (2x)² − 3² = 4x² − 9.",
        steps: [
          "<code>a = 2x</code> e <code>b = 3</code>.",
          "<code>(2x)² − 3² = 4x² − 9</code>."
        ]
      },
      {
        kind: "soma", sideA: "2x", sideB: "1", labels: { a2: "4x²", ab1: "2x", ab2: "2x", b2: "1" },
        prompt: "Expanda (2x + 1)² sem cair na armadilha!",
        expr: "(2x + 1)² = ?",
        identity: "Quadrado da Soma",
        correct: "4x² + 4x + 1",
        trap: "4x² + 1",
        distractors: ["2x² + 4x + 1", "4x² + 2x + 1"],
        trapMsg: "Erro clássico! 4x² + 1 esqueceu os dois retângulos de área 2x (total +4x). O correto é 4x² + 4x + 1!",
        hint: "(2x)² + 2·(2x)·1 + 1².",
        steps: [
          "<code>(2x)² = 4x²</code>, <code>2·(2x)·1 = 4x</code> e <code>1² = 1</code>.",
          "Logo: <code>4x² + 4x + 1</code>."
        ]
      },
      {
        kind: "diffSq", sideA: "3a", sideB: "2", sideDiff: "3a − 2",
        labels: { main: "3a(3a−2)", strip: "2(3a−2)" },
        prompt: "Calcule (3a + 2)(3a − 2):",
        expr: "(3a + 2)(3a − 2) = ?",
        identity: "Produto da Soma pela Diferença",
        correct: "9a² − 4",
        trap: null,
        distractors: ["3a² − 4", "9a² − 12a + 4", "9a² + 4"],
        hint: "(3a)² = 9a² e 2² = 4.",
        steps: [
          "<code>(3a)² − 2² = 9a² − 4</code>."
        ]
      }
    ],
    dificil: [
      {
        kind: "soma", sideA: "x", sideB: "5", labels: { a2: "x²", ab1: "5x", ab2: "5x", b2: "25" },
        prompt: "Fatore o trinômio quadrado perfeito:",
        expr: "x² + 10x + 25 = ?",
        identity: "Fatoração de TQP (Soma)",
        correct: "(x + 5)²",
        trap: null,
        distractors: ["(x + 25)²", "(x + 5)(x − 5)", "(x − 5)²"],
        hint: "Extraia as raízes das pontas: √(x²) = x e √25 = 5; confira se 2·x·5 = 10x!",
        steps: [
          "Raízes das extremidades: <code>a = x</code> e <code>b = 5</code>.",
          "Verificação do termo central: <code>2 · x · 5 = 10x</code> (bate com +10x!).",
          "Fatoração: <code>(x + 5)²</code>."
        ]
      },
      {
        kind: "diferenca", sideA: "x", sideB: "6", sideDiff: "x − 6",
        labels: { core: "(x−6)²", sub1: "−6x", sub2: "−6x", plusB2: "+36" },
        prompt: "Fatore completamente a expressão algébrica:",
        expr: "x² − 12x + 36 = ?",
        identity: "Fatoração de TQP (Diferença)",
        correct: "(x − 6)²",
        trap: null,
        distractors: ["(x + 6)(x − 6)", "(x + 6)²", "(x − 12)²"],
        hint: "√(x²) = x, √36 = 6 e o sinal do termo central (−12x) é negativo.",
        steps: [
          "<code>a = x</code>, <code>b = 6</code> e <code>2·x·6 = 12x</code>.",
          "Como o sinal central é negativo: <code>(x − 6)²</code>."
        ]
      },
      {
        kind: "soma", sideA: "2x", sideB: "3", labels: { a2: "4x²", ab1: "6x", ab2: "6x", b2: "9" },
        prompt: "Fatore o trinômio com coeficiente numérico:",
        expr: "4x² + 12x + 9 = ?",
        identity: "Fatoração de TQP",
        correct: "(2x + 3)²",
        trap: null,
        distractors: ["(4x + 3)²", "(2x + 3)(2x − 3)", "(2x + 9)²"],
        hint: "√(4x²) = 2x e √9 = 3. Verifique: 2 · (2x) · 3 = 12x!",
        steps: [
          "<code>√(4x²) = 2x</code> e <code>√9 = 3</code>.",
          "Termo central: <code>2 · 2x · 3 = 12x</code>.",
          "Logo: <code>4x² + 12x + 9 = (2x + 3)²</code>."
        ]
      },
      {
        kind: "diffSq", sideA: "2x", sideB: "5", sideDiff: "2x − 5",
        labels: { main: "2x(2x−5)", strip: "5(2x−5)" },
        prompt: "Fatore a diferença de quadrados:",
        expr: "4x² − 25 = ?",
        identity: "Fatoração (Diferença de Quadrados)",
        correct: "(2x + 5)(2x − 5)",
        trap: null,
        distractors: ["(2x − 5)²", "(4x + 5)(4x − 5)", "(2x + 25)(2x − 1)"],
        hint: "Reescreva como (2x)² − 5² e aplique a² − b² = (a + b)(a − b).",
        steps: [
          "<code>4x² = (2x)²</code> e <code>25 = 5²</code>.",
          "Pela diferença de quadrados: <code>(2x + 5)(2x − 5)</code>."
        ]
      },
      {
        kind: "diferenca", sideA: "3x", sideB: "1", sideDiff: "3x − 1",
        labels: { core: "(3x−1)²", sub1: "−3x", sub2: "−3x", plusB2: "+1" },
        prompt: "Qual é a forma fatorada de 9x² − 6x + 1?",
        expr: "9x² − 6x + 1 = ?",
        identity: "Fatoração de TQP (Diferença)",
        correct: "(3x − 1)²",
        trap: null,
        distractors: ["(3x + 1)(3x − 1)", "(9x − 1)²", "(3x + 1)²"],
        hint: "√(9x²) = 3x, √1 = 1 e 2 · (3x) · 1 = 6x.",
        steps: [
          "<code>a = 3x</code>, <code>b = 1</code>.",
          "Como o termo central é <code>−6x</code>: <code>(3x − 1)²</code>."
        ]
      },
      {
        kind: "diffSq", sideA: "3a", sideB: "4", sideDiff: "3a − 4",
        labels: { main: "3a(3a−4)", strip: "4(3a−4)" },
        prompt: "Fatore a expressão 9a² − 16:",
        expr: "9a² − 16 = ?",
        identity: "Fatoração (Diferença de Quadrados)",
        correct: "(3a + 4)(3a − 4)",
        trap: null,
        distractors: ["(3a − 4)²", "(9a + 4)(9a − 4)", "(3a + 8)(3a − 2)"],
        hint: "9a² = (3a)² e 16 = 4².",
        steps: [
          "<code>9a² − 16 = (3a)² − 4² = (3a + 4)(3a − 4)</code>."
        ]
      },
      {
        kind: "soma", sideA: "5x", sideB: "2", labels: { a2: "25x²", ab1: "10x", ab2: "10x", b2: "4" },
        prompt: "Fatore o trinômio quadrado perfeito:",
        expr: "25x² + 20x + 4 = ?",
        identity: "Fatoração de TQP (Soma)",
        correct: "(5x + 2)²",
        trap: null,
        distractors: ["(5x + 4)²", "(5x + 2)(5x − 2)", "(25x + 2)²"],
        hint: "√(25x²) = 5x e √4 = 2; confira 2 · 5x · 2 = 20x.",
        steps: [
          "<code>a = 5x</code> e <code>b = 2</code>.",
          "<code>2 · 5x · 2 = 20x</code> → <code>(5x + 2)²</code>."
        ]
      },
      {
        kind: "diffSq", sideA: "7m", sideB: "3", sideDiff: "7m − 3",
        labels: { main: "7m(7m−3)", strip: "3(7m−3)" },
        prompt: "Fatore completamente 49m² − 9:",
        expr: "49m² − 9 = ?",
        identity: "Fatoração (Diferença de Quadrados)",
        correct: "(7m + 3)(7m − 3)",
        trap: null,
        distractors: ["(7m − 3)²", "(49m + 3)(49m − 3)", "(7m + 9)(7m − 1)"],
        hint: "49m² = (7m)² e 9 = 3².",
        steps: [
          "<code>49m² − 9 = (7m)² − 3² = (7m + 3)(7m − 3)</code>."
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
      gain.gain.exponentialRampToValueAtTime(gainVal || 0.11, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    snap() { this.tone(620, 0.06, "triangle", 0.08, 0); },
    click() { this.tone(480, 0.05, "triangle", 0.06, 0); },
    correct() {
      this.tone(523.25, 0.12, "triangle", 0.12, 0);
      this.tone(659.25, 0.14, "triangle", 0.12, 0.09);
      this.tone(783.99, 0.22, "triangle", 0.13, 0.18);
    },
    wrong() {
      this.tone(240, 0.14, "sawtooth", 0.08, 0);
      this.tone(190, 0.22, "sawtooth", 0.08, 0.11);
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
    mode: "montagem", // "montagem" | "fatoracao"
    level: "facil",
    challenges: [],
    index: 0,
    score: 0,
    hits: 0,
    streak: 0,
    bestStreak: 0,
    answered: false,
    usedHint: false,
    // Montagem geométrica
    slots: [],     // { id, pieceType, x, y, w, h, label, color, placedPieceId }
    pieces: [],    // { id, pieceType, label, color, trayX, trayY, trayW, trayH, placedSlotId }
    selectedPieceId: null,
    dragging: null, // { pieceId, x, y, offsetX, offsetY }
    // Animação Área Total vs Partes + Flash de armadilha 2ab
    animating: false,
    animT: 0,       // 0 = junto (área total), 1 = separado (soma das partes)
    flashTrapUntil: 0,
    rafId: null
  };

  // Elementos DOM
  const els = {
    canvas: document.getElementById("area-canvas"),
    hudRound: document.getElementById("hud-round"),
    hudStreak: document.getElementById("hud-streak"),
    hudScore: document.getElementById("hud-score"),
    hudHits: document.getElementById("hud-hits"),
    missionTag: document.getElementById("mission-tag"),
    identityBadge: document.getElementById("identity-badge"),
    missionPrompt: document.getElementById("mission-prompt"),
    missionContext: document.getElementById("mission-context"),
    canvasHint: document.getElementById("canvas-hint"),
    btnAnimate: document.getElementById("btn-animate"),
    btnClearBoard: document.getElementById("btn-clear-board"),
    eqTotal: document.getElementById("eq-total"),
    eqSign: document.getElementById("eq-sign"),
    eqParts: document.getElementById("eq-parts"),
    wsMontagem: document.getElementById("workspace-montagem"),
    wsFatoracao: document.getElementById("workspace-fatoracao"),
    pieceButtons: document.getElementById("piece-buttons"),
    btnCheckAssembly: document.getElementById("btn-check-assembly"),
    blitzExpr: document.getElementById("blitz-expression"),
    optionsGrid: document.getElementById("options-grid"),
    trapAlert: document.getElementById("trap-alert"),
    trapTitle: document.getElementById("trap-title"),
    trapBody: document.getElementById("trap-body"),
    feedbackBox: document.getElementById("feedback-box"),
    btnNext: document.getElementById("btn-next"),
    solutionCard: document.getElementById("solution-card"),
    solutionSteps: document.getElementById("solution-steps"),
    bestScore: document.getElementById("best-score-display"),
    btnMute: document.getElementById("btn-mute"),
    btnHint: document.getElementById("btn-hint"),
    btnRestart: document.getElementById("btn-restart"),
    modeTabs: Array.from(document.querySelectorAll(".mode-tab")),
    levelBtns: Array.from(document.querySelectorAll(".level-btn")),
    summaryModal: document.getElementById("summary-modal"),
    summaryIcon: document.getElementById("summary-icon"),
    summaryTitle: document.getElementById("summary-title"),
    summarySubtitle: document.getElementById("summary-subtitle"),
    sumScore: document.getElementById("sum-score"),
    sumHits: document.getElementById("sum-hits"),
    sumStreak: document.getElementById("sum-streak"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnSwitchMode: document.getElementById("btn-switch-mode")
  };

  const ctx = els.canvas.getContext("2d");

  function getPalette() {
    const isLight = document.documentElement.getAttribute("data-hub-theme") === "light";
    if (isLight) {
      return {
        bg: "#f8fafc",
        grid: "rgba(100, 116, 139, 0.16)",
        trayBg: "#eef2f6",
        trayBorder: "#cbd5e1",
        slotBg: "rgba(148, 163, 184, 0.12)",
        slotStroke: "#64748b",
        text: "#0f172a",
        muted: "#475569",
        dimText: "#0369a1"
      };
    }
    return {
      bg: "#081224",
      grid: "rgba(148, 163, 184, 0.12)",
      trayBg: "rgba(15, 23, 42, 0.85)",
      trayBorder: "#334155",
      slotBg: "rgba(30, 41, 59, 0.55)",
      slotStroke: "#64748b",
      text: "#f8fafc",
      muted: "#94a3b8",
      dimText: "#7dd3fc"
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

  // ==========================================================================
  // Construção do tabuleiro (slots + peças) para Modo 1
  // ==========================================================================
  function buildBoardForChallenge(ch) {
    state.slots = [];
    state.pieces = [];
    state.selectedPieceId = null;
    state.dragging = null;

    const bx = 115;
    const by = 68;
    const trayX = 612;

    if (ch.kind === "soma") {
      const aLen = 190;
      const bLen = 96;
      state.slots = [
        { id: "s_a2", pieceType: "a2", x: bx, y: by, w: aLen, h: aLen, expectedLabel: ch.labels.a2, color: "#0284c7", placedPieceId: null },
        { id: "s_ab1", pieceType: "ab", x: bx + aLen, y: by, w: bLen, h: aLen, expectedLabel: ch.labels.ab1, color: "#f59e0b", placedPieceId: null },
        { id: "s_ab2", pieceType: "ab", x: bx, y: by + aLen, w: aLen, h: bLen, expectedLabel: ch.labels.ab2, color: "#f59e0b", placedPieceId: null },
        { id: "s_b2", pieceType: "b2", x: bx + aLen, y: by + aLen, w: bLen, h: bLen, expectedLabel: ch.labels.b2, color: "#7c3aed", placedPieceId: null }
      ];
      const rawPieces = shuffle([
        { id: "p_a2", pieceType: "a2", label: ch.labels.a2, color: "#0284c7", dims: `${ch.sideA} × ${ch.sideA}` },
        { id: "p_ab1", pieceType: "ab", label: ch.labels.ab1, color: "#f59e0b", dims: `${ch.sideA} × ${ch.sideB}` },
        { id: "p_ab2", pieceType: "ab", label: ch.labels.ab2, color: "#f59e0b", dims: `${ch.sideB} × ${ch.sideA}` },
        { id: "p_b2", pieceType: "b2", label: ch.labels.b2, color: "#7c3aed", dims: `${ch.sideB} × ${ch.sideB}` }
      ]);
      rawPieces.forEach((p, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        state.pieces.push(Object.assign(p, {
          trayX: trayX + col * 138,
          trayY: 88 + row * 126,
          trayW: 122,
          trayH: 96,
          placedSlotId: null
        }));
      });
    } else if (ch.kind === "diferenca") {
      const coreLen = 190;
      const bLen = 96;
      state.slots = [
        { id: "s_core", pieceType: "core", x: bx, y: by, w: coreLen, h: coreLen, expectedLabel: ch.labels.core, color: "#0284c7", placedPieceId: null },
        { id: "s_sub1", pieceType: "sub", x: bx + coreLen, y: by, w: bLen, h: coreLen, expectedLabel: ch.labels.sub1, color: "#ef4444", placedPieceId: null },
        { id: "s_sub2", pieceType: "sub", x: bx, y: by + coreLen, w: coreLen, h: bLen, expectedLabel: ch.labels.sub2, color: "#ef4444", placedPieceId: null },
        { id: "s_plus", pieceType: "plusB2", x: bx + coreLen, y: by + coreLen, w: bLen, h: bLen, expectedLabel: ch.labels.plusB2, color: "#10b981", placedPieceId: null }
      ];
      const rawPieces = shuffle([
        { id: "p_core", pieceType: "core", label: ch.labels.core, color: "#0284c7", dims: `(${ch.sideDiff})²` },
        { id: "p_sub1", pieceType: "sub", label: ch.labels.sub1, color: "#ef4444", dims: `faixa −${ch.sideA}·${ch.sideB}` },
        { id: "p_sub2", pieceType: "sub", label: ch.labels.sub2, color: "#ef4444", dims: `faixa −${ch.sideA}·${ch.sideB}` },
        { id: "p_plus", pieceType: "plusB2", label: ch.labels.plusB2, color: "#10b981", dims: `devolve +${ch.sideB}²` }
      ]);
      rawPieces.forEach((p, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        state.pieces.push(Object.assign(p, {
          trayX: trayX + col * 138,
          trayY: 88 + row * 126,
          trayW: 122,
          trayH: 96,
          placedSlotId: null
        }));
      });
    } else if (ch.kind === "diffSq") {
      // Retângulo final (a + b)(a - b)
      const mainW = 220;
      const stripW = 115;
      const rectH = 165;
      state.slots = [
        { id: "s_main", pieceType: "main", x: 96, y: 120, w: mainW, h: rectH, expectedLabel: ch.labels.main, color: "#0284c7", placedPieceId: null },
        { id: "s_strip", pieceType: "strip", x: 96 + mainW, y: 120, w: stripW, h: rectH, expectedLabel: ch.labels.strip, color: "#10b981", placedPieceId: null }
      ];
      const rawPieces = shuffle([
        { id: "p_main", pieceType: "main", label: ch.labels.main, color: "#0284c7", dims: `base ${ch.sideA}` },
        { id: "p_strip", pieceType: "strip", label: ch.labels.strip, color: "#10b981", dims: `base ${ch.sideB}` }
      ]);
      rawPieces.forEach((p, idx) => {
        state.pieces.push(Object.assign(p, {
          trayX: trayX + 18,
          trayY: 96 + idx * 136,
          trayW: 236,
          trayH: 102,
          placedSlotId: null
        }));
      });
    }
  }

  // ==========================================================================
  // Renderização do Canvas HiDPI (Modo 1 e Modo 2)
  // ==========================================================================
  function drawBackground() {
    const pal = getPalette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.strokeStyle = pal.grid;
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
  }

  function drawDimensionLabels(ch, bx, by, aLen, bLen, sep) {
    const pal = getPalette();
    ctx.save();
    ctx.font = "900 15px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.fillStyle = pal.dimText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (ch.kind === "soma" || ch.kind === "diferenca") {
      const topA = ch.kind === "soma" ? ch.sideA : ch.sideDiff;
      ctx.fillText(topA, bx + aLen / 2, by - 22);
      ctx.fillText(ch.sideB, bx + aLen + sep + bLen / 2, by - 22);

      ctx.fillText(topA, bx - 32, by + aLen / 2);
      ctx.fillText(ch.sideB, bx - 32, by + aLen + sep + bLen / 2);

      // Cota total inferior
      const totalY = by + aLen + sep + bLen + 26;
      ctx.strokeStyle = pal.muted;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx, totalY - 6);
      ctx.lineTo(bx + aLen + sep + bLen, totalY - 6);
      ctx.stroke();
      ctx.fillStyle = pal.text;
      const totalLabel = ch.kind === "soma" ? `Lado total = ${ch.sideA} + ${ch.sideB}` : `Quadrado original = ${ch.sideA} × ${ch.sideA}`;
      ctx.fillText(totalLabel, bx + (aLen + sep + bLen) / 2, totalY + 11);
    } else if (ch.kind === "diffSq") {
      ctx.fillText(ch.sideA, bx + 110, by - 22);
      ctx.fillText(ch.sideB, bx + 220 + sep + 57.5, by - 22);
      ctx.fillText(ch.sideDiff, bx - 38, by + 82);

      ctx.fillStyle = pal.text;
      ctx.fillText(`Base total = (${ch.sideA} + ${ch.sideB})  •  Altura = (${ch.sideDiff})`, bx + 168 + sep / 2, by + 195);
    }
    ctx.restore();
  }

  function renderMontagemCanvas() {
    const pal = getPalette();
    const ch = state.challenges[state.index];
    if (!ch) return;

    const sep = Math.round(state.animT * 20);
    const trapFlashing = Date.now() < state.flashTrapUntil;
    const pulseAlpha = trapFlashing ? 0.5 + 0.5 * Math.sin(Date.now() / 110) : 0;

    // Painel da bandeja de peças (direita)
    drawRoundedRect(584, 34, 306, 344, 14);
    ctx.fillStyle = pal.trayBg;
    ctx.fill();
    ctx.strokeStyle = pal.trayBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = pal.muted;
    ctx.font = "800 13px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BANDEJA DE PEÇAS (ARRASTE OU TOQUE)", 737, 62);

    // Dimensões do tabuleiro
    if (ch.kind === "soma" || ch.kind === "diferenca") {
      drawDimensionLabels(ch, 115, 68, 190, 96, sep);
    } else {
      drawDimensionLabels(ch, 96, 120, 220, 115, sep);
    }

    // Slots do tabuleiro
    state.slots.forEach((slot) => {
      const dx = (slot.id === "s_ab1" || slot.id === "s_b2" || slot.id === "s_sub1" || slot.id === "s_plus" || slot.id === "s_strip") ? sep : 0;
      const dy = (slot.id === "s_ab2" || slot.id === "s_b2" || slot.id === "s_sub2" || slot.id === "s_plus") ? sep : 0;
      const sx = slot.x + dx;
      const sy = slot.y + dy;

      const placed = slot.placedPieceId ? state.pieces.find((p) => p.id === slot.placedPieceId) : null;

      ctx.save();
      drawRoundedRect(sx, sy, slot.w, slot.h, 8);
      if (placed) {
        ctx.fillStyle = placed.color;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#f8fafc";
        ctx.stroke();

        ctx.fillStyle = placed.color === "#f59e0b" ? "#0f172a" : "#f8fafc";
        ctx.font = "900 20px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(placed.label, sx + slot.w / 2, sy + slot.h / 2);
      } else {
        const highlightMissingAB = trapFlashing && slot.pieceType === "ab";
        ctx.fillStyle = highlightMissingAB
          ? `rgba(245, 158, 11, ${0.22 + 0.32 * pulseAlpha})`
          : pal.slotBg;
        ctx.fill();
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = highlightMissingAB ? 3.2 : 2;
        ctx.strokeStyle = highlightMissingAB ? "#fbbf24" : pal.slotStroke;
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = highlightMissingAB ? "#fde68a" : pal.muted;
        ctx.font = highlightMissingAB ? "900 14px ui-monospace, monospace" : "700 13px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(highlightMissingAB ? `FALTA ${slot.expectedLabel}!` : "Encaixe aqui", sx + slot.w / 2, sy + slot.h / 2);
      }
      ctx.restore();
    });

    // Peças na bandeja
    state.pieces.forEach((p) => {
      if (p.placedSlotId) return;
      if (state.dragging && state.dragging.pieceId === p.id) return;

      const isSel = state.selectedPieceId === p.id;
      ctx.save();
      if (isSel) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 14;
      }
      drawRoundedRect(p.trayX, p.trayY, p.trayW, p.trayH, 10);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.lineWidth = isSel ? 3.5 : 2;
      ctx.strokeStyle = isSel ? "#ffffff" : "rgba(255,255,255,0.45)";
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.fillStyle = p.color === "#f59e0b" ? "#0f172a" : "#f8fafc";
      ctx.font = "900 18px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.label, p.trayX + p.trayW / 2, p.trayY + p.trayH / 2 - 9);

      ctx.font = "700 11.5px system-ui, sans-serif";
      ctx.globalAlpha = 0.88;
      ctx.fillText(p.dims, p.trayX + p.trayW / 2, p.trayY + p.trayH / 2 + 16);
      ctx.restore();
    });

    // Peça sendo arrastada por cima de tudo
    if (state.dragging) {
      const p = state.pieces.find((item) => item.id === state.dragging.pieceId);
      if (p) {
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 18;
        const dw = p.trayW;
        const dh = p.trayH;
        const dx = state.dragging.x - dw / 2;
        const dy = state.dragging.y - dh / 2;
        drawRoundedRect(dx, dy, dw, dh, 10);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
        ctx.fillStyle = p.color === "#f59e0b" ? "#0f172a" : "#f8fafc";
        ctx.font = "900 19px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.label, dx + dw / 2, dy + dh / 2);
        ctx.restore();
      }
    }
  }

  function renderFatoracaoCanvas() {
    const pal = getPalette();
    const ch = state.challenges[state.index];
    if (!ch) return;

    const sep = Math.round(state.animT * 22);
    const trapFlashing = Date.now() < state.flashTrapUntil;
    const pulse = trapFlashing ? 0.5 + 0.5 * Math.sin(Date.now() / 110) : 0;

    // Desenha o modelo de área centralizado
    if (ch.kind === "soma" || ch.kind === "diferenca") {
      const aLen = 180;
      const bLen = 92;
      const bx = Math.round((LOGICAL_WIDTH - (aLen + bLen + sep)) / 2);
      const by = 66;
      drawDimensionLabels(ch, bx, by, aLen, bLen, sep);

      const blocks = ch.kind === "soma"
        ? [
            { x: bx, y: by, w: aLen, h: aLen, lbl: ch.labels.a2, color: "#0284c7", isAB: false },
            { x: bx + aLen + sep, y: by, w: bLen, h: aLen, lbl: state.answered || trapFlashing ? ch.labels.ab1 : "?", color: "#f59e0b", isAB: true },
            { x: bx, y: by + aLen + sep, w: aLen, h: bLen, lbl: state.answered || trapFlashing ? ch.labels.ab2 : "?", color: "#f59e0b", isAB: true },
            { x: bx + aLen + sep, y: by + aLen + sep, w: bLen, h: bLen, lbl: ch.labels.b2, color: "#7c3aed", isAB: false }
          ]
        : [
            { x: bx, y: by, w: aLen, h: aLen, lbl: ch.labels.core, color: "#0284c7", isAB: false },
            { x: bx + aLen + sep, y: by, w: bLen, h: aLen, lbl: state.answered ? ch.labels.sub1 : "−ab", color: "#ef4444", isAB: true },
            { x: bx, y: by + aLen + sep, w: aLen, h: bLen, lbl: state.answered ? ch.labels.sub2 : "−ab", color: "#ef4444", isAB: true },
            { x: bx + aLen + sep, y: by + aLen + sep, w: bLen, h: bLen, lbl: state.answered ? ch.labels.plusB2 : "+b²", color: "#10b981", isAB: false }
          ];

      blocks.forEach((blk) => {
        ctx.save();
        if (trapFlashing && blk.isAB) {
          ctx.shadowColor = "#fbbf24";
          ctx.shadowBlur = 16 + 12 * pulse;
        }
        drawRoundedRect(blk.x, blk.y, blk.w, blk.h, 8);
        ctx.fillStyle = blk.color;
        ctx.fill();
        ctx.lineWidth = trapFlashing && blk.isAB ? 3.5 : 2;
        ctx.strokeStyle = trapFlashing && blk.isAB ? "#ffffff" : "rgba(255,255,255,0.5)";
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = blk.color === "#f59e0b" ? "#0f172a" : "#f8fafc";
        ctx.font = "900 20px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(blk.lbl, blk.x + blk.w / 2, blk.y + blk.h / 2);
        ctx.restore();
      });
    } else {
      // Diferença de quadrados: mostra L-shape à esquerda e retângulo (a+b)(a-b) à direita
      const bx = Math.round((LOGICAL_WIDTH - (335 + sep)) / 2);
      const by = 112;
      drawDimensionLabels(ch, bx, by, 220, 115, sep);

      const parts = [
        { x: bx, y: by, w: 220, h: 165, lbl: ch.labels.main, color: "#0284c7" },
        { x: bx + 220 + sep, y: by, w: 115, h: 165, lbl: ch.labels.strip, color: "#10b981" }
      ];
      parts.forEach((p) => {
        ctx.save();
        drawRoundedRect(p.x, p.y, p.w, p.h, 8);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.stroke();
        ctx.fillStyle = "#f8fafc";
        ctx.font = "900 18px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.lbl, p.x + p.w / 2, p.y + p.h / 2);
        ctx.restore();
      });
    }
  }

  function renderCanvas() {
    setupHiDPICanvas();
    drawBackground();
    if (state.mode === "montagem") {
      renderMontagemCanvas();
    } else {
      renderFatoracaoCanvas();
    }
  }

  // Loop suave de animação (Área Total vs. Soma das Partes & flash de alerta)
  function startAnimationLoop() {
    if (state.rafId) return;
    let startTime = null;
    const duration = 2200;

    function tick(now) {
      let keepGoing = false;

      if (state.animating) {
        if (!startTime) startTime = now;
        const elapsed = now - startTime;
        if (elapsed < duration) {
          // Vai de 0 -> 1 -> 0 suavemente
          state.animT = Math.sin((elapsed / duration) * Math.PI);
          keepGoing = true;
        } else {
          state.animT = 0;
          state.animating = false;
        }
      }

      if (Date.now() < state.flashTrapUntil) {
        keepGoing = true;
      }

      renderCanvas();

      if (keepGoing) {
        state.rafId = requestAnimationFrame(tick);
      } else {
        state.rafId = null;
      }
    }

    state.rafId = requestAnimationFrame(tick);
  }

  // ==========================================================================
  // Equação ao vivo (Área Total vs. Soma das Partes)
  // ==========================================================================
  function updateAreaEquationBar() {
    const ch = state.challenges[state.index];
    if (!ch) return;

    if (state.mode === "fatoracao") {
      els.eqTotal.textContent = ch.expr.replace(" = ?", "");
      if (state.answered) {
        els.eqSign.textContent = "=";
        els.eqSign.className = "eq-sign match";
        els.eqParts.textContent = ch.correct;
      } else {
        els.eqSign.textContent = "≟";
        els.eqSign.className = "eq-sign";
        els.eqParts.textContent = "Escolha a alternativa equivalente";
      }
      return;
    }

    els.eqTotal.textContent = ch.totalExpr;
    const placedLabels = state.slots
      .map((s) => (s.placedPieceId ? state.pieces.find((p) => p.id === s.placedPieceId) : null))
      .filter(Boolean)
      .map((p) => p.label);

    if (placedLabels.length === 0) {
      els.eqParts.textContent = "0 (nenhuma peça encaixada)";
      els.eqSign.textContent = "≟";
      els.eqSign.className = "eq-sign";
      return;
    }

    els.eqParts.textContent = placedLabels.join(" + ").replace(/\+ −/g, "− ");
    if (placedLabels.length === state.slots.length && state.answered) {
      els.eqParts.textContent = ch.expandedExpr;
      els.eqSign.textContent = "=";
      els.eqSign.className = "eq-sign match";
    } else {
      els.eqSign.textContent = "≟";
      els.eqSign.className = "eq-sign";
    }
  }

  function renderPieceButtons() {
    els.pieceButtons.innerHTML = "";
    state.pieces.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "piece-btn" + (state.selectedPieceId === p.id ? " selected" : "");
      btn.style.setProperty("--piece-color", p.color);
      btn.disabled = Boolean(p.placedSlotId) || state.answered;

      const sw = document.createElement("span");
      sw.className = "piece-swatch";
      sw.setAttribute("aria-hidden", "true");

      const txt = document.createElement("span");
      txt.textContent = `${p.label} (${p.dims})`;

      btn.appendChild(sw);
      btn.appendChild(txt);

      btn.addEventListener("click", () => {
        if (state.answered || p.placedSlotId) return;
        Sound.click();
        state.selectedPieceId = state.selectedPieceId === p.id ? null : p.id;
        renderPieceButtons();
        renderCanvas();
      });

      els.pieceButtons.appendChild(btn);
    });
  }

  // ==========================================================================
  // Lógica de Encaixe e Verificação (Modo 1)
  // ==========================================================================
  function tryPlacePieceInSlot(piece, slot) {
    if (!piece || !slot || state.answered) return false;

    // Se o slot já tinha peça, devolve para a bandeja
    if (slot.placedPieceId) {
      const prev = state.pieces.find((item) => item.id === slot.placedPieceId);
      if (prev) prev.placedSlotId = null;
      slot.placedPieceId = null;
    }

    if (piece.pieceType !== slot.pieceType) {
      Sound.wrong();
      els.feedbackBox.className = "feedback-box err";
      els.feedbackBox.textContent = `A peça "${piece.label}" tem formato diferente desse espaço! Observe as medidas nas bordas do quadrado.`;
      return false;
    }

    piece.placedSlotId = slot.id;
    slot.placedPieceId = piece.id;
    state.selectedPieceId = null;
    Sound.snap();
    els.trapAlert.hidden = true;
    renderPieceButtons();
    updateAreaEquationBar();
    renderCanvas();
    return true;
  }

  function checkAssembly() {
    if (state.answered) return;
    const ch = state.challenges[state.index];

    const placedCount = state.slots.filter((s) => s.placedPieceId).length;

    // Alerta pedagógico específico: aluno colocou apenas a² e b² em (a + b)²!
    if (ch.kind === "soma") {
      const hasA2 = state.slots.find((s) => s.id === "s_a2").placedPieceId !== null;
      const hasB2 = state.slots.find((s) => s.id === "s_b2").placedPieceId !== null;
      const hasAB1 = state.slots.find((s) => s.id === "s_ab1").placedPieceId !== null;
      const hasAB2 = state.slots.find((s) => s.id === "s_ab2").placedPieceId !== null;

      if (hasA2 && hasB2 && (!hasAB1 || !hasAB2)) {
        Sound.wrong();
        els.trapTitle.textContent = `Alerta Pedagógico: ${ch.totalExpr} ≠ ${ch.labels.a2} + ${ch.labels.b2}!`;
        els.trapBody.textContent = ch.trapMsg;
        els.trapAlert.hidden = false;
        els.eqSign.textContent = "≠";
        els.eqSign.className = "eq-sign mismatch";
        els.feedbackBox.className = "feedback-box err";
        els.feedbackBox.textContent = "Faltam os retângulos ab em destaque! Encaixe-os para completar a área total.";
        state.flashTrapUntil = Date.now() + 2600;
        startAnimationLoop();
        return;
      }
    }

    if (placedCount < state.slots.length) {
      Sound.wrong();
      els.feedbackBox.className = "feedback-box err";
      els.feedbackBox.textContent = `Ainda faltam ${state.slots.length - placedCount} peça(s) para completar a área total!`;
      return;
    }

    // Sucesso!
    state.answered = true;
    els.btnCheckAssembly.disabled = true;
    els.trapAlert.hidden = true;
    Sound.correct();

    state.hits += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = Math.max(80, 140 + Math.min(state.streak - 1, 5) * 15 - (state.usedHint ? 20 : 0));
    state.score += gained;

    if (window.HubBridge) {
      HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 1 });
      updateBestScoreDisplay();
    }

    els.feedbackBox.className = "feedback-box ok";
    els.feedbackBox.innerHTML = `<strong>Perfeito!</strong> Você provou geometricamente que <strong>${ch.identity}</strong> (+${gained} pts)!`;
    showSolution(ch);
    updateHUD();
    updateAreaEquationBar();
    renderPieceButtons();

    // Anima automaticamente a separação/reunião da área!
    state.animating = true;
    startAnimationLoop();

    els.btnNext.textContent = state.index === state.challenges.length - 1 ? "Ver Resultado Final →" : "Próximo Desafio →";
    els.btnNext.hidden = false;
    els.btnNext.focus();
  }

  // ==========================================================================
  // Lógica de Resposta (Modo 2: Fatoração Relâmpago)
  // ==========================================================================
  function renderBlitzOptions(ch) {
    els.blitzExpr.textContent = ch.expr;
    els.optionsGrid.innerHTML = "";

    const opts = [{ text: ch.correct, isCorrect: true, isTrap: false }];
    if (ch.trap) opts.push({ text: ch.trap, isCorrect: false, isTrap: true });
    ch.distractors.forEach((d) => opts.push({ text: d, isCorrect: false, isTrap: false }));

    shuffle(opts).forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-btn";
      btn.textContent = opt.text;

      btn.addEventListener("click", () => {
        if (state.answered) return;
        state.answered = true;

        const allBtns = Array.from(els.optionsGrid.querySelectorAll(".opt-btn"));
        allBtns.forEach((b) => {
          b.disabled = true;
          if (b.textContent === ch.correct) b.classList.add("correct");
        });

        if (opt.isCorrect) {
          Sound.correct();
          state.hits += 1;
          state.streak += 1;
          state.bestStreak = Math.max(state.bestStreak, state.streak);
          const base = state.level === "facil" ? 100 : (state.level === "medio" ? 130 : 160);
          const gained = Math.max(60, base + Math.min(state.streak - 1, 5) * 15 - (state.usedHint ? 20 : 0));
          state.score += gained;

          els.feedbackBox.className = "feedback-box ok";
          els.feedbackBox.innerHTML = `<strong>Correto!</strong> ${ch.expr.replace("?", ch.correct)} (+${gained} pts).`;
          if (window.HubBridge) {
            HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 1 });
            updateBestScoreDisplay();
          }
          state.animating = true;
          startAnimationLoop();
        } else if (opt.isTrap) {
          Sound.wrong();
          state.streak = 0;
          btn.classList.add("trap-hit");
          els.trapTitle.textContent = "Atenção ao erro clássico: (a + b)² ≠ a² + b²!";
          els.trapBody.textContent = ch.trapMsg;
          els.trapAlert.hidden = false;
          els.feedbackBox.className = "feedback-box err";
          els.feedbackBox.innerHTML = `Você caiu na armadilha clássica! A forma correta é <strong>${ch.correct}</strong>.`;
          state.flashTrapUntil = Date.now() + 2800;
          startAnimationLoop();
        } else {
          Sound.wrong();
          state.streak = 0;
          btn.classList.add("wrong");
          els.feedbackBox.className = "feedback-box err";
          els.feedbackBox.innerHTML = `<strong>Quase!</strong> A resposta correta é <strong>${ch.correct}</strong>. Confira o passo a passo abaixo.`;
        }

        showSolution(ch);
        updateHUD();
        updateAreaEquationBar();
        renderCanvas();

        els.btnNext.textContent = state.index === state.challenges.length - 1 ? "Ver Resultado Final →" : "Próximo Desafio →";
        els.btnNext.hidden = false;
        els.btnNext.focus();
      });

      els.optionsGrid.appendChild(btn);
    });
  }

  // ==========================================================================
  // Pointer Events no Canvas (Drag-and-Drop + Tap-to-Place)
  // ==========================================================================
  function getLogicalPos(ev) {
    const rect = els.canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (LOGICAL_WIDTH / rect.width),
      y: (ev.clientY - rect.top) * (LOGICAL_HEIGHT / rect.height)
    };
  }

  function findTrayPieceAt(pt) {
    for (let i = state.pieces.length - 1; i >= 0; i--) {
      const p = state.pieces[i];
      if (p.placedSlotId) continue;
      if (pt.x >= p.trayX && pt.x <= p.trayX + p.trayW && pt.y >= p.trayY && pt.y <= p.trayY + p.trayH) {
        return p;
      }
    }
    return null;
  }

  function findSlotAt(pt) {
    for (let i = state.slots.length - 1; i >= 0; i--) {
      const s = state.slots[i];
      if (pt.x >= s.x && pt.x <= s.x + s.w && pt.y >= s.y && pt.y <= s.y + s.h) {
        return s;
      }
    }
    return null;
  }

  els.canvas.addEventListener("pointerdown", (ev) => {
    if (state.mode !== "montagem" || state.answered) return;
    const pt = getLogicalPos(ev);

    // 1. Clicou em peça na bandeja -> seleciona e inicia arraste
    const trayPiece = findTrayPieceAt(pt);
    if (trayPiece) {
      Sound.click();
      state.selectedPieceId = trayPiece.id;
      state.dragging = { pieceId: trayPiece.id, x: pt.x, y: pt.y };
      els.canvas.classList.add("dragging");
      try { els.canvas.setPointerCapture(ev.pointerId); } catch (e) {}
      renderPieceButtons();
      renderCanvas();
      return;
    }

    // 2. Clicou em slot no tabuleiro
    const slot = findSlotAt(pt);
    if (slot) {
      if (state.selectedPieceId) {
        const piece = state.pieces.find((p) => p.id === state.selectedPieceId);
        tryPlacePieceInSlot(piece, slot);
      } else if (slot.placedPieceId) {
        // Devolve peça encaixada à bandeja ao tocar nela
        const piece = state.pieces.find((p) => p.id === slot.placedPieceId);
        if (piece) piece.placedSlotId = null;
        slot.placedPieceId = null;
        Sound.click();
        renderPieceButtons();
        updateAreaEquationBar();
        renderCanvas();
      }
    }
  });

  els.canvas.addEventListener("pointermove", (ev) => {
    if (!state.dragging) return;
    const pt = getLogicalPos(ev);
    state.dragging.x = pt.x;
    state.dragging.y = pt.y;
    renderCanvas();
  });

  function finishDrag(ev) {
    if (!state.dragging) return;
    const pt = getLogicalPos(ev);
    const piece = state.pieces.find((p) => p.id === state.dragging.pieceId);
    state.dragging = null;
    els.canvas.classList.remove("dragging");

    const slot = findSlotAt(pt);
    if (slot && piece) {
      tryPlacePieceInSlot(piece, slot);
    } else {
      renderCanvas();
    }
  }

  els.canvas.addEventListener("pointerup", finishDrag);
  els.canvas.addEventListener("pointercancel", finishDrag);

  // ==========================================================================
  // Fluxo de Desafios, HUD e Resumo
  // ==========================================================================
  const LEVEL_NAMES = { facil: "FÁCIL", medio: "MÉDIO", dificil: "DIFÍCIL" };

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

  function showSolution(ch) {
    els.solutionSteps.innerHTML = "";
    ch.steps.forEach((html) => {
      const li = document.createElement("li");
      li.innerHTML = html;
      els.solutionSteps.appendChild(li);
    });
    els.solutionCard.hidden = false;
  }

  function renderChallenge() {
    const ch = state.challenges[state.index];
    if (!ch) return;

    state.answered = false;
    state.usedHint = false;
    state.animating = false;
    state.animT = 0;
    state.flashTrapUntil = 0;

    els.trapAlert.hidden = true;
    els.solutionCard.hidden = true;
    els.btnNext.hidden = true;

    const modeLabel = state.mode === "montagem" ? "MODO 1 • MONTAGEM GEOMÉTRICA" : "MODO 2 • FATORAÇÃO RELÂMPAGO";
    els.missionTag.textContent = `${modeLabel} • ${LEVEL_NAMES[state.level]}`;
    els.identityBadge.textContent = ch.identity;
    els.missionPrompt.textContent = state.mode === "montagem" ? ch.title : ch.prompt;
    els.missionContext.textContent = state.mode === "montagem"
      ? ch.context
      : "Observe o modelo de áreas acima e escolha a expressão algébrica equivalente.";

    if (state.mode === "montagem") {
      els.wsMontagem.hidden = false;
      els.wsFatoracao.hidden = true;
      els.btnClearBoard.hidden = false;
      els.btnCheckAssembly.disabled = false;
      els.canvasHint.textContent = "Arraste os blocos de área para os espaços tracejados ou toque em uma peça e depois no espaço!";
      els.feedbackBox.className = "feedback-box";
      els.feedbackBox.textContent = "Encaixe todos os blocos no tabuleiro e clique em Verificar Montagem!";
      buildBoardForChallenge(ch);
      renderPieceButtons();
    } else {
      els.wsMontagem.hidden = true;
      els.wsFatoracao.hidden = false;
      els.btnClearBoard.hidden = true;
      els.canvasHint.textContent = "Modelo geométrico de apoio — clique em Animar Área Total vs. Partes quando quiser visualizar!";
      els.feedbackBox.className = "feedback-box";
      els.feedbackBox.textContent = "Selecione a alternativa correta! Fique atento ao termo central 2ab.";
      renderBlitzOptions(ch);
    }

    updateHUD();
    updateAreaEquationBar();
    renderCanvas();
  }

  function showSummary() {
    Sound.victory();
    if (window.HubBridge) {
      HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 0 });
      updateBestScoreDisplay();
    }

    const ratio = state.hits / state.challenges.length;
    els.summaryIcon.textContent = ratio >= 0.8 ? "🏆" : "🧩";
    els.summaryTitle.textContent = ratio >= 0.8 ? "Mestre dos Produtos Notáveis!" : "Série Concluída!";
    els.summarySubtitle.textContent = ratio >= 0.8
      ? "Você dominou a relação entre áreas geométricas e expressões algébricas sem cair na armadilha do 2ab!"
      : "Continue praticando os dois modos para fixar o quadrado da soma, da diferença e a diferença de quadrados.";

    els.sumScore.textContent = String(state.score);
    els.sumHits.textContent = `${state.hits} / ${state.challenges.length}`;
    els.sumStreak.textContent = `${state.bestStreak} 🔥`;
    els.btnSwitchMode.textContent = state.mode === "montagem"
      ? "Ir para Fatoração Relâmpago →"
      : "Ir para Montagem Geométrica →";

    els.summaryModal.hidden = false;
  }

  function startSeries(mode, level) {
    state.mode = mode;
    state.level = level;
    state.challenges = mode === "montagem"
      ? ASSEMBLY_POOLS[level].slice()
      : shuffle(BLITZ_POOLS[level]);
    state.index = 0;
    state.score = 0;
    state.hits = 0;
    state.streak = 0;
    state.bestStreak = 0;
    els.summaryModal.hidden = true;

    els.modeTabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    els.levelBtns.forEach((btn) => {
      const active = btn.dataset.level === level;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    renderChallenge();
  }

  // ==========================================================================
  // Eventos de Botões
  // ==========================================================================
  els.btnCheckAssembly.addEventListener("click", checkAssembly);

  els.btnClearBoard.addEventListener("click", () => {
    if (state.mode !== "montagem" || state.answered) return;
    Sound.click();
    state.slots.forEach((s) => { s.placedPieceId = null; });
    state.pieces.forEach((p) => { p.placedSlotId = null; });
    state.selectedPieceId = null;
    els.trapAlert.hidden = true;
    renderPieceButtons();
    updateAreaEquationBar();
    renderCanvas();
  });

  els.btnAnimate.addEventListener("click", () => {
    Sound.click();
    state.animating = true;
    startAnimationLoop();
  });

  els.btnHint.addEventListener("click", () => {
    const ch = state.challenges[state.index];
    if (!ch || state.answered) return;
    Sound.click();
    state.usedHint = true;
    els.feedbackBox.className = "feedback-box hint";
    els.feedbackBox.innerHTML = `<strong>Dica:</strong> ${ch.hint}`;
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

  els.btnMute.addEventListener("click", () => {
    Sound.muted = !Sound.muted;
    els.btnMute.setAttribute("aria-pressed", String(Sound.muted));
    els.btnMute.textContent = Sound.muted ? "🔇 Som: Mudo" : "🔊 Som: Ligado";
    if (!Sound.muted) Sound.click();
  });

  els.btnRestart.addEventListener("click", () => {
    Sound.click();
    startSeries(state.mode, state.level);
  });

  els.modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      Sound.click();
      startSeries(tab.dataset.mode, state.level);
    });
  });

  els.levelBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      Sound.click();
      startSeries(state.mode, btn.dataset.level);
    });
  });

  els.btnPlayAgain.addEventListener("click", () => {
    Sound.click();
    startSeries(state.mode, state.level);
  });

  els.btnSwitchMode.addEventListener("click", () => {
    Sound.click();
    const other = state.mode === "montagem" ? "fatoracao" : "montagem";
    startSeries(other, state.level);
  });

  window.addEventListener("resize", renderCanvas);

  // Inicialização
  updateBestScoreDisplay();
  startSeries("montagem", "facil");
})();
