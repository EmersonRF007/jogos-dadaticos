// ============================================================================
// Missão Pitágoras & Tales — 9º Ano EF (BNCC: EF09MA13 / EF09MA14)
// 100% offline • Canvas HiDPI • Pointer Events • HubBridge • Web Audio API
// ============================================================================
(function () {
  "use strict";

  const SLUG = "missao-pitagoras-tales";
  const MISSIONS_PER_ROUND = 8;
  const LOGICAL_WIDTH = 920;
  const LOGICAL_HEIGHT = 390;

  // ==========================================================================
  // Utilitários numéricos (formatação brasileira e parsing exato)
  // ==========================================================================
  function fmtNum(n) {
    const rounded = Math.round(n * 1000) / 1000;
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

  function sqText(v) {
    return `${fmtNum(v)}² = ${fmtNum(Math.round(v * v * 10000) / 10000)}`;
  }

  // ==========================================================================
  // Construtores de missões (Pitágoras, Tales e Sombras/Semelhança)
  // Todos os valores possuem resultados inteiros ou decimais exatos
  // ==========================================================================
  function makePitagorasMission(cfg) {
    // cfg: { scenario, level, b, c, a, unknown: 'a'|'b'|'c', unit, title, context, labels }
    const { scenario, level, b, c, a, unknown, unit, title, context, labels } = cfg;
    const answer = unknown === "a" ? a : (unknown === "b" ? b : c);

    const a2 = Math.round(a * a * 10000) / 10000;
    const b2 = Math.round(b * b * 10000) / 10000;
    const c2 = Math.round(c * c * 10000) / 10000;

    let formulaPreview = "a² = b² + c²";
    let hintText = "";
    let steps = [];

    if (unknown === "a") {
      formulaPreview = `x² = ${fmtNum(b)}² + ${fmtNum(c)}²`;
      hintText = `No triângulo retângulo, ${labels.a.toLowerCase()} é a hipotenusa (oposta ao ângulo de 90°). Eleve os dois catetos (${fmtNum(b)} e ${fmtNum(c)}) ao quadrado, some e extraia a raiz quadrada.`;
      steps = [
        `Identificamos um triângulo retângulo com catetos <code>b = ${fmtNum(b)} ${unit}</code> (${labels.b}) e <code>c = ${fmtNum(c)} ${unit}</code> (${labels.c}). Queremos a hipotenusa <code>x</code> (${labels.a}).`,
        `Aplicamos o Teorema de Pitágoras: <code>a² = b² + c²</code> → <code>x² = ${fmtNum(b)}² + ${fmtNum(c)}²</code>.`,
        `Calculamos os quadrados: <code>x² = ${fmtNum(b2)} + ${fmtNum(c2)} = ${fmtNum(a2)}</code>.`,
        `Extraímos a raiz quadrada: <code>x = √${fmtNum(a2)} = ${fmtNum(a)} ${unit}</code>.`
      ];
    } else if (unknown === "b") {
      formulaPreview = `${fmtNum(a)}² = x² + ${fmtNum(c)}²`;
      hintText = `A hipotenusa (${labels.a.toLowerCase()}) já é conhecida: ${fmtNum(a)} ${unit}. Para achar o cateto x, faça x² = ${fmtNum(a)}² − ${fmtNum(c)}² e depois extraia a raiz.`;
      steps = [
        `A hipotenusa (oposta ao ângulo reto) mede <code>a = ${fmtNum(a)} ${unit}</code> (${labels.a}) e um cateto mede <code>c = ${fmtNum(c)} ${unit}</code> (${labels.c}). Queremos o cateto <code>x</code> (${labels.b}).`,
        `Montamos o Teorema de Pitágoras: <code>${fmtNum(a)}² = x² + ${fmtNum(c)}²</code>.`,
        `Isolamos <code>x²</code>: <code>x² = ${fmtNum(a2)} − ${fmtNum(c2)} = ${fmtNum(b2)}</code>.`,
        `Extraímos a raiz quadrada: <code>x = √${fmtNum(b2)} = ${fmtNum(b)} ${unit}</code>.`
      ];
    } else {
      formulaPreview = `${fmtNum(a)}² = ${fmtNum(b)}² + x²`;
      hintText = `A hipotenusa (${labels.a.toLowerCase()}) mede ${fmtNum(a)} ${unit} e o outro cateto mede ${fmtNum(b)} ${unit}. Use x² = ${fmtNum(a)}² − ${fmtNum(b)}² e extraia a raiz.`;
      steps = [
        `A hipotenusa mede <code>a = ${fmtNum(a)} ${unit}</code> (${labels.a}) e o cateto conhecido mede <code>b = ${fmtNum(b)} ${unit}</code> (${labels.b}). Queremos o cateto <code>x</code> (${labels.c}).`,
        `Aplicamos Pitágoras: <code>${fmtNum(a)}² = ${fmtNum(b)}² + x²</code>.`,
        `Subtraímos os quadrados: <code>x² = ${fmtNum(a2)} − ${fmtNum(b2)} = ${fmtNum(c2)}</code>.`,
        `Extraímos a raiz quadrada: <code>x = √${fmtNum(c2)} = ${fmtNum(c)} ${unit}</code>.`
      ];
    }

    const segments = [
      {
        id: "a",
        group: "hyp",
        name: `Hipotenusa (${labels.a})`,
        valueText: unknown === "a" ? "x = ?" : `${fmtNum(a)} ${unit}`,
        solvedText: `${fmtNum(a)} ${unit}`,
        color: "#22d3ee"
      },
      {
        id: "b",
        group: "catB",
        name: `Cateto b (${labels.b})`,
        valueText: unknown === "b" ? "x = ?" : `${fmtNum(b)} ${unit}`,
        solvedText: `${fmtNum(b)} ${unit}`,
        color: "#a78bfa"
      },
      {
        id: "c",
        group: "catC",
        name: `Cateto c (${labels.c})`,
        valueText: unknown === "c" ? "x = ?" : `${fmtNum(c)} ${unit}`,
        solvedText: `${fmtNum(c)} ${unit}`,
        color: "#4ade80"
      }
    ];

    return {
      type: "pitagoras",
      theoremName: "Teorema de Pitágoras (EF09MA13 / EF09MA14)",
      scenario,
      level,
      unit,
      prompt: title,
      context,
      answer,
      unknown,
      data: { a, b, c },
      formulaLabel: "Teorema de Pitágoras",
      formulaPreview,
      hintText,
      steps,
      segments
    };
  }

  function makeTalesMission(cfg) {
    // cfg: { level, u1, u2, v1, v2, unknown: 'u1'|'u2'|'v1'|'v2', unit, title, context, useTotalU }
    const { level, u1, u2, v1, v2, unknown, unit, title, context, useTotalU } = cfg;
    const answer = cfg[unknown];
    const totalU = Math.round((u1 + u2) * 1000) / 1000;

    const u1Txt = unknown === "u1" ? "x" : fmtNum(u1);
    const u2Txt = unknown === "u2" ? "x" : fmtNum(u2);
    const v1Txt = unknown === "v1" ? "x" : fmtNum(v1);
    const v2Txt = unknown === "v2" ? "x" : fmtNum(v2);

    let formulaPreview = `${u1Txt} / ${u2Txt} = ${v1Txt} / ${v2Txt}`;
    let hintText = "";
    let steps = [];

    if (useTotalU && unknown === "v2") {
      const totalV = Math.round((v1 + v2) * 1000) / 1000;
      formulaPreview = `${fmtNum(u1)} / ${fmtNum(u2)} = ${fmtNum(v1)} / x`;
      hintText = `Na transversal u, o segmento total mede ${fmtNum(totalU)} ${unit} e a parte superior mede ${fmtNum(u1)} ${unit}; logo a parte inferior vale ${fmtNum(totalU)} − ${fmtNum(u1)} = ${fmtNum(u2)} ${unit}. Depois monte a proporção de Tales!`;
      steps = [
        `Como as retas <code>r ∥ s ∥ t</code> são paralelas, primeiro encontramos o segmento inferior da transversal <strong>u</strong>: <code>${fmtNum(totalU)} − ${fmtNum(u1)} = ${fmtNum(u2)} ${unit}</code>.`,
        `Montamos a proporção pelo Teorema de Tales (mantendo superior/inferior): <code>${fmtNum(u1)} / ${fmtNum(u2)} = ${fmtNum(v1)} / x</code>.`,
        `Multiplicamos em cruz: <code>${fmtNum(u1)} · x = ${fmtNum(u2)} · ${fmtNum(v1)}</code> → <code>${fmtNum(u1)}x = ${fmtNum(Math.round(u2 * v1 * 1000) / 1000)}</code>.`,
        `Dividimos por <code>${fmtNum(u1)}</code>: <code>x = ${fmtNum(v2)} ${unit}</code> (comprimento total em v = ${fmtNum(totalV)} ${unit}).`
      ];
    } else {
      hintText = `Como r ∥ s ∥ t, os segmentos entre as mesmas paralelas são proporcionais: monte (superior / inferior) na transversal u igual a (superior / inferior) na transversal v e multiplique em cruz.`;
      let lhsCoef = 1;
      let rhsProd = 1;
      let rhsText = "";
      if (unknown === "u1") {
        lhsCoef = v2;
        rhsProd = Math.round(u2 * v1 * 1000) / 1000;
        rhsText = `${fmtNum(u2)} · ${fmtNum(v1)}`;
      } else if (unknown === "u2") {
        lhsCoef = v1;
        rhsProd = Math.round(u1 * v2 * 1000) / 1000;
        rhsText = `${fmtNum(u1)} · ${fmtNum(v2)}`;
      } else if (unknown === "v1") {
        lhsCoef = u2;
        rhsProd = Math.round(u1 * v2 * 1000) / 1000;
        rhsText = `${fmtNum(u1)} · ${fmtNum(v2)}`;
      } else {
        lhsCoef = u1;
        rhsProd = Math.round(u2 * v1 * 1000) / 1000;
        rhsText = `${fmtNum(u2)} · ${fmtNum(v1)}`;
      }

      steps = [
        `Identificamos o feixe de retas paralelas <code>r ∥ s ∥ t</code> cortado pelas transversais <strong>u</strong> e <strong>v</strong>.`,
        `Pelo Teorema de Tales, os segmentos correspondentes são proporcionais: <code>${u1Txt} / ${u2Txt} = ${v1Txt} / ${v2Txt}</code>.`,
        `Multiplicamos em cruz: <code>${fmtNum(lhsCoef)} · x = ${rhsText}</code> → <code>${fmtNum(lhsCoef)}x = ${fmtNum(rhsProd)}</code>.`,
        `Isolamos <code>x</code>: <code>x = ${fmtNum(rhsProd)} ÷ ${fmtNum(lhsCoef)} = ${fmtNum(answer)} ${unit}</code>.`
      ];
    }

    const segments = [
      {
        id: "top",
        group: "top",
        name: "Faixa Superior (entre r e s)",
        valueText: `${u1Txt} e ${v1Txt}`,
        solvedText: `${fmtNum(u1)} e ${fmtNum(v1)}`,
        color: "#38bdf8"
      },
      {
        id: "bot",
        group: "bot",
        name: "Faixa Inferior (entre s e t)",
        valueText: useTotalU ? `total u=${fmtNum(totalU)}; v=${v2Txt}` : `${u2Txt} e ${v2Txt}`,
        solvedText: `${fmtNum(u2)} e ${fmtNum(v2)}`,
        color: "#f59e0b"
      }
    ];

    return {
      type: "tales",
      theoremName: "Teorema de Tales (EF09MA14)",
      scenario: "tales",
      level,
      unit,
      prompt: title,
      context,
      answer,
      unknown,
      data: { u1, u2, v1, v2, useTotalU: Boolean(useTotalU), totalU },
      formulaLabel: "Proporção de Tales (r ∥ s ∥ t)",
      formulaPreview,
      hintText,
      steps,
      segments
    };
  }

  function makeSombraMission(cfg) {
    // cfg: { level, H, S, h, s, unknown: 'H'|'S', unit, objName, title, context }
    const { level, H, S, h, s, unknown, unit, objName, title, context } = cfg;
    const answer = unknown === "H" ? H : S;

    const HTxt = unknown === "H" ? "x" : fmtNum(H);
    const STxt = unknown === "S" ? "x" : fmtNum(S);

    const formulaPreview = `${HTxt} / ${fmtNum(h)} = ${STxt} / ${fmtNum(s)}`;
    let hintText = "";
    let steps = [];

    if (unknown === "H") {
      const prod = Math.round(h * S * 1000) / 1000;
      hintText = `Os raios solares são paralelos, formando dois triângulos semelhantes! Monte a proporção (altura do prédio / altura do ${objName}) = (sombra do prédio / sombra do ${objName}).`;
      steps = [
        `Como os raios solares chegam paralelos no mesmo instante, o prédio e o ${objName} formam <strong>triângulos retângulos semelhantes</strong>.`,
        `Montamos a proporção entre lados correspondentes (alturas e sombras): <code>x / ${fmtNum(h)} = ${fmtNum(S)} / ${fmtNum(s)}</code>.`,
        `Multiplicamos em cruz: <code>${fmtNum(s)} · x = ${fmtNum(h)} · ${fmtNum(S)}</code> → <code>${fmtNum(s)}x = ${fmtNum(prod)}</code>.`,
        `Dividimos por <code>${fmtNum(s)}</code>: <code>x = ${fmtNum(prod)} ÷ ${fmtNum(s)} = ${fmtNum(H)} ${unit}</code>.`
      ];
    } else {
      const prod = Math.round(H * s * 1000) / 1000;
      hintText = `Use semelhança de triângulos: a razão entre as alturas (${fmtNum(H)} / ${fmtNum(h)}) é igual à razão entre as sombras (x / ${fmtNum(s)}).`;
      steps = [
        `Os raios de Sol paralelos garantem que os triângulos formados pelo prédio e pelo ${objName} são <strong>semelhantes</strong>.`,
        `Relacionamos alturas e sombras correspondentes: <code>${fmtNum(H)} / ${fmtNum(h)} = x / ${fmtNum(s)}</code>.`,
        `Multiplicamos em cruz: <code>${fmtNum(h)} · x = ${fmtNum(H)} · ${fmtNum(s)}</code> → <code>${fmtNum(h)}x = ${fmtNum(prod)}</code>.`,
        `Dividimos por <code>${fmtNum(h)}</code>: <code>x = ${fmtNum(prod)} ÷ ${fmtNum(h)} = ${fmtNum(S)} ${unit}</code>.`
      ];
    }

    const segments = [
      {
        id: "alturas",
        group: "alturas",
        name: `Alturas Correspondentes (Prédio e ${objName})`,
        valueText: `${HTxt} ${unit} e ${fmtNum(h)} ${unit}`,
        solvedText: `${fmtNum(H)} ${unit} e ${fmtNum(h)} ${unit}`,
        color: "#a78bfa"
      },
      {
        id: "sombras",
        group: "sombras",
        name: "Sombras Correspondentes no Solo",
        valueText: `${STxt} ${unit} e ${fmtNum(s)} ${unit}`,
        solvedText: `${fmtNum(S)} ${unit} e ${fmtNum(s)} ${unit}`,
        color: "#4ade80"
      }
    ];

    return {
      type: "sombra",
      theoremName: "Semelhança de Triângulos & Tales (EF09MA14)",
      scenario: "sombra",
      level,
      unit,
      prompt: title,
      context,
      answer,
      unknown,
      data: { H, S, h, s, objName },
      formulaLabel: "Semelhança (Altura / Sombra)",
      formulaPreview,
      hintText,
      steps,
      segments
    };
  }

  // ==========================================================================
  // Banco de Missões por Nível (100% resultados exatos)
  // ==========================================================================
  function buildPool(level) {
    if (level === "facil") {
      return [
        makePitagorasMission({
          scenario: "escada", level: "facil", b: 4, c: 3, a: 5, unknown: "a", unit: "m",
          title: "Uma escada está apoiada em uma parede a 4 m de altura, com a base afastada 3 m da parede. Qual o comprimento x da escada?",
          context: "Triângulo pitagórico clássico 3-4-5.",
          labels: { a: "Escada", b: "Altura na parede", c: "Distância da base" }
        }),
        makePitagorasMission({
          scenario: "rampa", level: "facil", b: 6, c: 8, a: 10, unknown: "a", unit: "m",
          title: "Uma rampa de acessibilidade vence um desnível de 6 m sobre uma projeção horizontal de 8 m. Qual é o comprimento x da rampa?",
          context: "Triângulo pitagórico clássico 6-8-10 (dobro do 3-4-5).",
          labels: { a: "Rampa inclinada", b: "Altura do desnível", c: "Projeção horizontal" }
        }),
        makePitagorasMission({
          scenario: "quadra", level: "facil", b: 12, c: 5, a: 13, unknown: "a", unit: "m",
          title: "Uma quadra retangular tem 12 m de comprimento e 5 m de largura. Qual é a medida x da diagonal?",
          context: "Triângulo pitagórico clássico 5-12-13.",
          labels: { a: "Diagonal da quadra", b: "Comprimento", c: "Largura" }
        }),
        makePitagorasMission({
          scenario: "escada", level: "facil", b: 8, c: 6, a: 10, unknown: "a", unit: "m",
          title: "Um técnico encosta uma escada a 8 m de altura no muro, mantendo o pé a 6 m de distância. Quanto mede x?",
          context: "Aplique a² = b² + c² no triângulo 6-8-10.",
          labels: { a: "Escada", b: "Altura no muro", c: "Afastamento" }
        }),
        makePitagorasMission({
          scenario: "quadra", level: "facil", b: 12, c: 9, a: 15, unknown: "a", unit: "m",
          title: "Para instalar uma rede de proteção, mediu-se um pátio de 12 m por 9 m. Qual o comprimento x da diagonal?",
          context: "Triângulo pitagórico 9-12-15 (triplo do 3-4-5).",
          labels: { a: "Diagonal do pátio", b: "Comprimento", c: "Largura" }
        }),
        makePitagorasMission({
          scenario: "rampa", level: "facil", b: 5, c: 12, a: 13, unknown: "a", unit: "m",
          title: "Uma passarela elevada sobe 5 m de altura ao longo de 12 m na horizontal. Qual o comprimento inclinado x?",
          context: "Triângulo pitagórico clássico 5-12-13.",
          labels: { a: "Passarela inclinada", b: "Altura", c: "Base horizontal" }
        }),
        makePitagorasMission({
          scenario: "quadra", level: "facil", b: 16, c: 12, a: 20, unknown: "a", unit: "m",
          title: "Um atleta corre em linha reta de um canto ao canto oposto de uma quadra de 16 m por 12 m. Quantos metros x ele percorre?",
          context: "Triângulo pitagórico 12-16-20 (quádruplo do 3-4-5).",
          labels: { a: "Diagonal percorrida", b: "Comprimento", c: "Largura" }
        }),
        makePitagorasMission({
          scenario: "escada", level: "facil", b: 15, c: 8, a: 17, unknown: "a", unit: "m",
          title: "Uma escada de bombeiros alcança uma janela a 15 m de altura com a base a 8 m do prédio. Qual o comprimento x da escada?",
          context: "Triângulo pitagórico clássico 8-15-17.",
          labels: { a: "Escada", b: "Altura da janela", c: "Base no solo" }
        }),
        makePitagorasMission({
          scenario: "rampa", level: "facil", b: 3, c: 4, a: 5, unknown: "a", unit: "m",
          title: "Uma rampa de entrada tem 3 m de altura e 4 m de comprimento horizontal. Qual a extensão x da superfície inclinada?",
          context: "Triângulo retângulo fundamental 3-4-5.",
          labels: { a: "Rampa", b: "Altura", c: "Base horizontal" }
        }),
        makePitagorasMission({
          scenario: "quadra", level: "facil", b: 20, c: 15, a: 25, unknown: "a", unit: "m",
          title: "Uma quadra poliesportiva escolar mede 20 m de comprimento por 15 m de largura. Qual o valor x de sua diagonal?",
          context: "Triângulo pitagórico 15-20-25.",
          labels: { a: "Diagonal", b: "Comprimento", c: "Largura" }
        })
      ];
    }

    if (level === "medio") {
      return [
        // 5 missões de catetos (Pitágoras)
        makePitagorasMission({
          scenario: "escada", level: "medio", b: 8, c: 6, a: 10, unknown: "b", unit: "m",
          title: "Uma escada de 10 m está apoiada na parede com o pé a 6 m de distância. Que altura x ela alcança na parede?",
          context: "Atenção: a hipotenusa (10 m) já foi dada — encontre o cateto vertical!",
          labels: { a: "Escada", b: "Altura na parede", c: "Distância da base" }
        }),
        makePitagorasMission({
          scenario: "rampa", level: "medio", b: 5, c: 12, a: 13, unknown: "c", unit: "m",
          title: "Uma rampa de 13 m de comprimento vence uma altura de 5 m. Qual é a projeção horizontal x no chão?",
          context: "Use a² = b² + c² para calcular o cateto horizontal.",
          labels: { a: "Rampa inclinada", b: "Altura do desnível", c: "Projeção horizontal" }
        }),
        makePitagorasMission({
          scenario: "quadra", level: "medio", b: 12, c: 9, a: 15, unknown: "c", unit: "m",
          title: "A diagonal de uma quadra mede 15 m e o comprimento é 12 m. Qual é a largura x dessa quadra?",
          context: "A diagonal é a hipotenusa do triângulo retângulo.",
          labels: { a: "Diagonal", b: "Comprimento", c: "Largura" }
        }),
        makePitagorasMission({
          scenario: "escada", level: "medio", b: 15, c: 8, a: 17, unknown: "c", unit: "m",
          title: "Uma escada de 17 m alcança o topo de um muro de 15 m. A que distância x do muro está apoiada a base?",
          context: "Triângulo pitagórico 8-15-17 com cateto desconhecido.",
          labels: { a: "Escada", b: "Altura do muro", c: "Afastamento da base" }
        }),
        makePitagorasMission({
          scenario: "rampa", level: "medio", b: 1.5, c: 2, a: 2.5, unknown: "b", unit: "m",
          title: "Uma pequena rampa escolar tem 2,5 m de extensão inclinada e 2 m de projeção horizontal. Qual é o desnível x?",
          context: "Versão decimal exata do triângulo 3-4-5 (dividido por 2).",
          labels: { a: "Rampa", b: "Desnível vertical", c: "Projeção horizontal" }
        }),
        // 5 missões de Tales direto em retas paralelas
        makeTalesMission({
          level: "medio", u1: 4, u2: 6, v1: 6, v2: 9, unknown: "v2", unit: "cm",
          title: "No feixe de retas paralelas r ∥ s ∥ t cortado pelas transversais u e v, determine a medida x do segmento.",
          context: "Aplique diretamente o Teorema de Tales: os segmentos correspondentes são proporcionais.",
          useTotalU: false
        }),
        makeTalesMission({
          level: "medio", u1: 3, u2: 5, v1: 6, v2: 10, unknown: "v2", unit: "cm",
          title: "As retas r, s e t são paralelas. Usando o Teorema de Tales, encontre o valor de x na transversal v.",
          context: "Compare a razão na transversal u com a razão correspondente em v.",
          useTotalU: false
        }),
        makeTalesMission({
          level: "medio", u1: 6, u2: 9, v1: 4, v2: 6, unknown: "v1", unit: "cm",
          title: "Sabendo que r ∥ s ∥ t, calcule o segmento superior x na transversal v.",
          context: "Mantenha a mesma ordem (superior / inferior) nos dois lados da igualdade.",
          useTotalU: false
        }),
        makeTalesMission({
          level: "medio", u1: 5, u2: 4, v1: 15, v2: 12, unknown: "u2", unit: "cm",
          title: "No feixe de paralelas r ∥ s ∥ t abaixo, determine o segmento x na transversal u.",
          context: "Observe os pares correspondentes entre as mesmas paralelas.",
          useTotalU: false
        }),
        makeTalesMission({
          level: "medio", u1: 4, u2: 10, v1: 3, v2: 7.5, unknown: "v2", unit: "cm",
          title: "Determine o valor exato (pode ser decimal) do segmento x no feixe de retas paralelas r ∥ s ∥ t.",
          context: "Dica: a resposta pode ser um decimal exato (use vírgula ou ponto).",
          useTotalU: false
        })
      ];
    }

    // Nível Difícil: sombras, semelhança, diagonais com decimais e Tales com soma/contextualizado
    return [
      makeSombraMission({
        level: "dificil", H: 15, S: 10, h: 1.8, s: 1.2, unknown: "H", unit: "m", objName: "poste",
        title: "No mesmo instante, um prédio projeta sombra de 10 m enquanto um poste de 1,8 m projeta sombra de 1,2 m. Qual a altura x do prédio?",
        context: "Semelhança de triângulos formada por raios solares paralelos."
      }),
      makeSombraMission({
        level: "dificil", H: 16, S: 12, h: 2, s: 1.5, unknown: "H", unit: "m", objName: "poste",
        title: "Um prédio projeta sombra de 12 m no solo plano. Ao lado, um poste de 2 m projeta sombra de 1,5 m. Qual a altura x do prédio?",
        context: "Relacione alturas correspondentes e sombras correspondentes."
      }),
      makeSombraMission({
        level: "dificil", H: 24, S: 18, h: 1.6, s: 1.2, unknown: "S", unit: "m", objName: "estudante",
        title: "Um prédio de 24 m de altura projeta uma sombra x. No mesmo horário, um estudante de 1,6 m projeta sombra de 1,2 m. Qual o comprimento x da sombra do prédio?",
        context: "Atenção: agora a incógnita x é a sombra do prédio!"
      }),
      makeSombraMission({
        level: "dificil", H: 22.5, S: 15, h: 1.5, s: 1, unknown: "H", unit: "m", objName: "marco",
        title: "Um edifício projeta sombra de 15 m quando um marco de 1,5 m projeta sombra de 1 m. Qual é a altura x do edifício?",
        context: "Resultado decimal exato por semelhança direta."
      }),
      makePitagorasMission({
        scenario: "rampa", level: "dificil", b: 2.4, c: 3.2, a: 4, unknown: "a", unit: "m",
        title: "Uma rampa de acesso vence uma altura de 2,4 m com projeção horizontal de 3,2 m. Qual o comprimento exato x da rampa?",
        context: "Triângulo semelhante ao 3-4-5 com fator 0,8.",
        labels: { a: "Rampa inclinada", b: "Altura", c: "Projeção horizontal" }
      }),
      makePitagorasMission({
        scenario: "quadra", level: "dificil", b: 24, c: 10, a: 26, unknown: "b", unit: "m",
        title: "A diagonal de uma quadra oficial mede 26 m e sua largura mede 10 m. Qual é o comprimento x da quadra?",
        context: "Aplique Pitágoras com hipotenusa 26 m (dobro do 5-12-13).",
        labels: { a: "Diagonal", b: "Comprimento", c: "Largura" }
      }),
      makePitagorasMission({
        scenario: "escada", level: "dificil", b: 6, c: 4.5, a: 7.5, unknown: "a", unit: "m",
        title: "Uma escada alcança 6 m de altura na fachada, com a base afastada 4,5 m da parede. Qual o comprimento x da escada?",
        context: "Triângulo 3-4-5 multiplicado por 1,5 (resultado decimal exato).",
        labels: { a: "Escada", b: "Altura na fachada", c: "Afastamento" }
      }),
      makeTalesMission({
        level: "dificil", u1: 6, u2: 9, v1: 8, v2: 12, unknown: "v2", unit: "m",
        title: "Três ruas paralelas (r ∥ s ∥ t) cruzam duas avenidas. Na avenida u, o trecho total entre r e t mede 15 m e o primeiro quarteirão mede 6 m. Se o correspondente na avenida v mede 8 m, quanto mede x?",
        context: "Descubra primeiro o segmento inferior de u (15 − 6) antes de montar a proporção de Tales.",
        useTotalU: true
      }),
      makeTalesMission({
        level: "dificil", u1: 2.5, u2: 5, v1: 3.5, v2: 7, unknown: "v2", unit: "m",
        title: "Em um projeto de terreno dividido por linhas paralelas r ∥ s ∥ t, calcule a frente x do lote inferior na transversal v.",
        context: "Proporção com medidas decimais exatas pelo Teorema de Tales.",
        useTotalU: false
      }),
      makePitagorasMission({
        scenario: "quadra", level: "dificil", b: 20, c: 15, a: 25, unknown: "b", unit: "m",
        title: "Um cabo de aço esticado na diagonal de um pátio retangular mede 25 m. Se a largura do pátio é 15 m, qual é o comprimento x?",
        context: "Triângulo pitagórico 15-20-25.",
        labels: { a: "Cabo diagonal", b: "Comprimento", c: "Largura" }
      })
    ];
  }

  function buildRoundMissions(level) {
    const pool = buildPool(level);
    if (level === "medio") {
      // Garante 4 de Pitágoras (catetos) e 4 de Tales
      const pit = shuffle(pool.filter((m) => m.type === "pitagoras")).slice(0, 4);
      const tal = shuffle(pool.filter((m) => m.type === "tales")).slice(0, 4);
      return shuffle(pit.concat(tal));
    }
    return shuffle(pool).slice(0, MISSIONS_PER_ROUND);
  }

  // ==========================================================================
  // Áudio 100% offline via Web Audio API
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
    click() {
      this.tone(540, 0.055, "triangle", 0.06, 0);
    },
    correct() {
      this.tone(523.25, 0.12, "triangle", 0.12, 0);
      this.tone(659.25, 0.14, "triangle", 0.12, 0.09);
      this.tone(783.99, 0.22, "triangle", 0.13, 0.18);
    },
    wrong() {
      this.tone(240, 0.14, "sawtooth", 0.08, 0);
      this.tone(195, 0.2, "sawtooth", 0.08, 0.11);
    },
    victory() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        this.tone(f, 0.22, "triangle", 0.12, idx * 0.1);
      });
    }
  };

  // ==========================================================================
  // Estado global do jogo
  // ==========================================================================
  const state = {
    level: "facil",
    missions: [],
    index: 0,
    score: 0,
    hits: 0,
    streak: 0,
    bestStreak: 0,
    answered: false,
    usedHint: false,
    activeGroup: null,
    highlightAll: false,
    hitRegions: [] // { group, x, y, w, h, label } em coordenadas lógicas
  };

  // Elementos DOM
  const els = {
    canvas: document.getElementById("geo-canvas"),
    hudRound: document.getElementById("hud-round"),
    hudStreak: document.getElementById("hud-streak"),
    hudScore: document.getElementById("hud-score"),
    hudHits: document.getElementById("hud-hits"),
    missionTag: document.getElementById("mission-tag"),
    scenarioBadge: document.getElementById("scenario-badge"),
    missionPrompt: document.getElementById("mission-prompt"),
    missionContext: document.getElementById("mission-context"),
    highlightReadout: document.getElementById("highlight-readout"),
    btnToggleHighlights: document.getElementById("btn-toggle-all-highlights"),
    segmentChips: document.getElementById("segment-chips"),
    formulaLabel: document.getElementById("formula-label"),
    formulaDisplay: document.getElementById("formula-display"),
    answerForm: document.getElementById("answer-form"),
    answerInput: document.getElementById("answer-input"),
    unitPill: document.getElementById("unit-pill"),
    btnSubmit: document.getElementById("btn-submit"),
    keypad: document.getElementById("keypad"),
    feedbackBox: document.getElementById("feedback-box"),
    btnNext: document.getElementById("btn-next"),
    solutionCard: document.getElementById("solution-card"),
    solutionTheorem: document.getElementById("solution-theorem"),
    solutionSteps: document.getElementById("solution-steps"),
    bestScore: document.getElementById("best-score-display"),
    btnMute: document.getElementById("btn-mute"),
    btnHint: document.getElementById("btn-hint"),
    btnRestart: document.getElementById("btn-restart"),
    levelBtns: Array.from(document.querySelectorAll(".level-btn")),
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

  // ==========================================================================
  // Paleta do Canvas sincronizada com o tema do Hub (dark / light)
  // ==========================================================================
  function getCanvasPalette() {
    const isLight = document.documentElement.getAttribute("data-hub-theme") === "light";
    if (isLight) {
      return {
        bg: "#f8fafc",
        grid: "rgba(100, 116, 139, 0.16)",
        ground: "#cbd5e1",
        groundStroke: "#64748b",
        wallFill: "#e2e8f0",
        wallStroke: "#64748b",
        text: "#0f172a",
        muted: "#475569",
        badgeBg: "#ffffff",
        courtFill: "#dcfce7",
        courtLine: "#16a34a",
        buildingFill: "#dbeafe",
        buildingWin: "#60a5fa",
        sun: "#f59e0b",
        ray: "rgba(217, 119, 6, 0.45)",
        parallelLine: "#64748b",
        rightAngle: "#475569"
      };
    }
    return {
      bg: "#081224",
      grid: "rgba(148, 163, 184, 0.12)",
      ground: "#1e293b",
      groundStroke: "#475569",
      wallFill: "#1e293b",
      wallStroke: "#64748b",
      text: "#f8fafc",
      muted: "#94a3b8",
      badgeBg: "#0f172a",
      courtFill: "#064e3b",
      courtLine: "#34d399",
      buildingFill: "#1e3a5f",
      buildingWin: "#38bdf8",
      sun: "#fbbf24",
      ray: "rgba(251, 191, 36, 0.42)",
      parallelLine: "#64748b",
      rightAngle: "#cbd5e1"
    };
  }

  // ==========================================================================
  // Configuração HiDPI do Canvas
  // ==========================================================================
  function setupHiDPICanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    els.canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    els.canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function isGroupHighlighted(group) {
    return state.highlightAll || state.activeGroup === group;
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

  function drawLabelPill(cx, cy, text, color, group, subtitle) {
    const active = isGroupHighlighted(group);
    ctx.save();
    ctx.font = active
      ? "900 16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
      : "800 15px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    const textW = ctx.measureText(text).width;
    const subW = subtitle ? ctx.measureText(subtitle).width * 0.72 : 0;
    const padX = 12;
    const w = Math.max(textW, subW) + padX * 2;
    const h = subtitle ? 42 : 30;
    const x = Math.max(10, Math.min(LOGICAL_WIDTH - w - 10, cx - w / 2));
    const y = Math.max(10, Math.min(LOGICAL_HEIGHT - h - 10, cy - h / 2));

    const pal = getCanvasPalette();
    if (active) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
    }

    drawRoundedRect(x, y, w, h, 9);
    ctx.fillStyle = active ? color : pal.badgeBg;
    ctx.fill();
    ctx.lineWidth = active ? 2.5 : 1.8;
    ctx.strokeStyle = color;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = active ? "#06121f" : pal.text;
    ctx.fillText(text, x + w / 2, subtitle ? y + 14 : y + h / 2 + 0.5);

    if (subtitle) {
      ctx.font = "700 10.5px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = active ? "#0f172a" : pal.muted;
      ctx.fillText(subtitle, x + w / 2, y + 31);
    }
    ctx.restore();

    state.hitRegions.push({ group, x, y, w, h, label: subtitle || text });
  }

  function drawSegmentLine(x1, y1, x2, y2, color, group, baseWidth) {
    const active = isGroupHighlighted(group);
    ctx.save();
    if (active) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = active ? (baseWidth || 5) + 3.5 : (baseWidth || 5);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawRightAngle(vx, vy, dx, dy, size) {
    const pal = getCanvasPalette();
    ctx.save();
    ctx.strokeStyle = pal.rightAngle;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(vx + dx * size, vy);
    ctx.lineTo(vx + dx * size, vy + dy * size);
    ctx.lineTo(vx, vy + dy * size);
    ctx.stroke();
    ctx.fillStyle = pal.rightAngle;
    ctx.beginPath();
    ctx.arc(vx + dx * (size * 0.48), vy + dy * (size * 0.48), 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBlueprintBackground() {
    const pal = getCanvasPalette();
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

  // ==========================================================================
  // Desenho dos 5 cenários interativos
  // ==========================================================================
  function drawEscadaScenario(m) {
    const pal = getCanvasPalette();
    const wallX = 280;
    const floorY = 322;
    const topY = 92;
    const footX = 605;

    // Parede com textura de tijolos
    ctx.fillStyle = pal.wallFill;
    ctx.fillRect(150, 52, wallX - 150, floorY - 52);
    ctx.strokeStyle = pal.wallStroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(150, 52, wallX - 150, floorY - 52);

    // Linhas de tijolos sutis
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let y = 76; y < floorY; y += 24) {
      ctx.beginPath();
      ctx.moveTo(150, y);
      ctx.lineTo(wallX, y);
      ctx.stroke();
    }
    // Janela decorativa na parede
    ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
    ctx.fillRect(182, 118, 56, 64);
    ctx.strokeStyle = pal.wallStroke;
    ctx.strokeRect(182, 118, 56, 64);

    // Piso
    ctx.fillStyle = pal.ground;
    ctx.fillRect(110, floorY, 690, 26);
    ctx.strokeStyle = pal.groundStroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, floorY);
    ctx.lineTo(800, floorY);
    ctx.stroke();

    // Triângulo interno suave
    ctx.fillStyle = "rgba(56, 189, 248, 0.1)";
    ctx.beginPath();
    ctx.moveTo(wallX, topY);
    ctx.lineTo(wallX, floorY);
    ctx.lineTo(footX, floorY);
    ctx.closePath();
    ctx.fill();

    drawRightAngle(wallX, floorY, 1, -1, 22);

    // Degraus da escada ao longo da hipotenusa
    const rungs = 9;
    ctx.save();
    ctx.strokeStyle = isGroupHighlighted("hyp") ? "#67e8f9" : "#94a3b8";
    ctx.lineWidth = 3;
    const dx = footX - wallX;
    const dy = floorY - topY;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    for (let i = 1; i < rungs; i++) {
      const t = i / rungs;
      const px = wallX + dx * t;
      const py = topY + dy * t;
      ctx.beginPath();
      ctx.moveTo(px - nx * 9, py - ny * 9);
      ctx.lineTo(px + nx * 9, py + ny * 9);
      ctx.stroke();
    }
    ctx.restore();

    // Segmentos destacados
    drawSegmentLine(wallX, topY, wallX, floorY, "#a78bfa", "catB", 6);
    drawSegmentLine(wallX, floorY, footX, floorY, "#4ade80", "catC", 6);
    drawSegmentLine(wallX, topY, footX, floorY, "#22d3ee", "hyp", 7);

    // Vértices
    [[wallX, topY], [wallX, floorY], [footX, floorY]].forEach(([vx, vy]) => {
      ctx.fillStyle = pal.text;
      ctx.beginPath();
      ctx.arc(vx, vy, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });

    const aVal = m.unknown === "a" && !state.answered ? "x = ?" : `${fmtNum(m.data.a)} ${m.unit}`;
    const bVal = m.unknown === "b" && !state.answered ? "x = ?" : `${fmtNum(m.data.b)} ${m.unit}`;
    const cVal = m.unknown === "c" && !state.answered ? "x = ?" : `${fmtNum(m.data.c)} ${m.unit}`;

    drawLabelPill(wallX - 58, (topY + floorY) / 2, bVal, "#a78bfa", "catB", "Cateto b (parede)");
    drawLabelPill((wallX + footX) / 2, floorY + 34, cVal, "#4ade80", "catC", "Cateto c (base)");
    drawLabelPill((wallX + footX) / 2 + 54, (topY + floorY) / 2 - 22, aVal, "#22d3ee", "hyp", "Hipotenusa a (escada)");
  }

  function drawRampaScenario(m) {
    const pal = getCanvasPalette();
    const leftX = 165;
    const rightX = 640;
    const floorY = 315;
    const topY = 148;

    // Plataforma de chegada à direita
    ctx.fillStyle = pal.wallFill;
    ctx.fillRect(rightX, topY, 145, floorY - topY);
    ctx.strokeStyle = pal.wallStroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(rightX, topY, 145, floorY - topY);

    // Corrimão da rampa
    ctx.save();
    ctx.strokeStyle = pal.muted;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(leftX + 18, floorY - 34);
    ctx.lineTo(rightX - 6, topY - 34);
    ctx.lineTo(rightX + 125, topY - 34);
    ctx.stroke();
    [0.15, 0.45, 0.75, 0.98].forEach((t) => {
      const px = leftX + (rightX - leftX) * t;
      const py = floorY + (topY - floorY) * t;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py - 34);
      ctx.stroke();
    });
    ctx.restore();

    // Piso
    ctx.fillStyle = pal.ground;
    ctx.fillRect(105, floorY, 710, 22);
    ctx.strokeStyle = pal.groundStroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(105, floorY);
    ctx.lineTo(815, floorY);
    ctx.stroke();

    // Triângulo da rampa
    ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
    ctx.beginPath();
    ctx.moveTo(leftX, floorY);
    ctx.lineTo(rightX, floorY);
    ctx.lineTo(rightX, topY);
    ctx.closePath();
    ctx.fill();

    drawRightAngle(rightX, floorY, -1, -1, 22);

    // Segmentos
    drawSegmentLine(rightX, topY, rightX, floorY, "#a78bfa", "catB", 6);
    drawSegmentLine(leftX, floorY, rightX, floorY, "#4ade80", "catC", 6);
    drawSegmentLine(leftX, floorY, rightX, topY, "#22d3ee", "hyp", 7);

    // Ícone de acessibilidade na plataforma
    ctx.save();
    ctx.fillStyle = "#0284c7";
    drawRoundedRect(rightX + 52, topY + 28, 42, 42, 8);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("♿", rightX + 73, topY + 50);
    ctx.restore();

    const aVal = m.unknown === "a" && !state.answered ? "x = ?" : `${fmtNum(m.data.a)} ${m.unit}`;
    const bVal = m.unknown === "b" && !state.answered ? "x = ?" : `${fmtNum(m.data.b)} ${m.unit}`;
    const cVal = m.unknown === "c" && !state.answered ? "x = ?" : `${fmtNum(m.data.c)} ${m.unit}`;

    drawLabelPill(rightX + 82, (topY + floorY) / 2 + 24, bVal, "#a78bfa", "catB", "Cateto b (altura)");
    drawLabelPill((leftX + rightX) / 2, floorY + 34, cVal, "#4ade80", "catC", "Cateto c (projeção)");
    drawLabelPill((leftX + rightX) / 2 - 42, (topY + floorY) / 2 - 46, aVal, "#22d3ee", "hyp", "Hipotenusa a (rampa)");
  }

  function drawQuadraScenario(m) {
    const pal = getCanvasPalette();
    const x0 = 195;
    const y0 = 72;
    const w = 530;
    const h = 235;

    // Retângulo da quadra (vista superior)
    ctx.fillStyle = pal.courtFill;
    ctx.fillRect(x0, y0, w, h);
    ctx.strokeStyle = pal.courtLine;
    ctx.lineWidth = 3;
    ctx.strokeRect(x0, y0, w, h);

    // Linha do meio e círculo central
    ctx.beginPath();
    ctx.moveTo(x0 + w / 2, y0);
    ctx.lineTo(x0 + w / 2, y0 + h);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x0 + w / 2, y0 + h / 2, 40, 0, Math.PI * 2);
    ctx.stroke();

    // Áreas laterais
    ctx.strokeRect(x0, y0 + h * 0.25, 58, h * 0.5);
    ctx.strokeRect(x0 + w - 58, y0 + h * 0.25, 58, h * 0.5);

    // Triângulo retângulo formado pelos lados + diagonal
    ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0, y0 + h);
    ctx.lineTo(x0 + w, y0 + h);
    ctx.closePath();
    ctx.fill();

    drawRightAngle(x0, y0 + h, 1, -1, 22);

    // Segmentos: cateto c (largura = vertical esquerda), cateto b (comprimento = horizontal inferior), hipotenusa a (diagonal)
    drawSegmentLine(x0, y0, x0, y0 + h, "#4ade80", "catC", 6);
    drawSegmentLine(x0, y0 + h, x0 + w, y0 + h, "#a78bfa", "catB", 6);
    drawSegmentLine(x0, y0, x0 + w, y0 + h, "#22d3ee", "hyp", 7);

    const aVal = m.unknown === "a" && !state.answered ? "x = ?" : `${fmtNum(m.data.a)} ${m.unit}`;
    const bVal = m.unknown === "b" && !state.answered ? "x = ?" : `${fmtNum(m.data.b)} ${m.unit}`;
    const cVal = m.unknown === "c" && !state.answered ? "x = ?" : `${fmtNum(m.data.c)} ${m.unit}`;

    drawLabelPill(x0 - 82, y0 + h / 2, cVal, "#4ade80", "catC", "Cateto c (largura)");
    drawLabelPill(x0 + w / 2, y0 + h + 38, bVal, "#a78bfa", "catB", "Cateto b (comprimento)");
    drawLabelPill(x0 + w / 2 + 46, y0 + h / 2 - 28, aVal, "#22d3ee", "hyp", "Hipotenusa a (diagonal)");
  }

  function drawSombraScenario(m) {
    const pal = getCanvasPalette();
    const floorY = 315;

    // Sol no canto superior esquerdo
    ctx.save();
    ctx.fillStyle = pal.sun;
    ctx.beginPath();
    ctx.arc(82, 62, 24, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8;
      ctx.strokeStyle = pal.sun;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(82 + Math.cos(ang) * 30, 62 + Math.sin(ang) * 30);
      ctx.lineTo(82 + Math.cos(ang) * 40, 62 + Math.sin(ang) * 40);
      ctx.stroke();
    }
    ctx.restore();

    // Solo
    ctx.fillStyle = pal.ground;
    ctx.fillRect(40, floorY, 840, 22);
    ctx.strokeStyle = pal.groundStroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(40, floorY);
    ctx.lineTo(880, floorY);
    ctx.stroke();

    // Prédio (esquerda-centro)
    const bldX = 165;
    const bldW = 86;
    const bldTopY = 92;
    const bldRightX = bldX + bldW;
    const bldShadowEnd = 490;

    ctx.fillStyle = pal.buildingFill;
    ctx.fillRect(bldX, bldTopY, bldW, floorY - bldTopY);
    ctx.strokeStyle = pal.wallStroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(bldX, bldTopY, bldW, floorY - bldTopY);

    // Janelas do prédio
    ctx.fillStyle = pal.buildingWin;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillRect(bldX + 12 + col * 24, bldTopY + 16 + row * 38, 14, 22);
      }
    }

    // Triângulo 1 (Prédio + Sombra)
    ctx.fillStyle = "rgba(167, 139, 250, 0.12)";
    ctx.beginPath();
    ctx.moveTo(bldRightX, bldTopY);
    ctx.lineTo(bldRightX, floorY);
    ctx.lineTo(bldShadowEnd, floorY);
    ctx.closePath();
    ctx.fill();
    drawRightAngle(bldRightX, floorY, 1, -1, 18);

    // Raio de Sol 1 (paralelo)
    ctx.save();
    ctx.strokeStyle = pal.ray;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(bldRightX, bldTopY);
    ctx.lineTo(bldShadowEnd, floorY);
    ctx.stroke();
    ctx.restore();

    // Objeto menor (Poste / Estudante / Marco) à direita
    const objX = 635;
    const objTopY = 228;
    const objShadowEnd = 735;

    ctx.fillStyle = "rgba(167, 139, 250, 0.12)";
    ctx.beginPath();
    ctx.moveTo(objX, objTopY);
    ctx.lineTo(objX, floorY);
    ctx.lineTo(objShadowEnd, floorY);
    ctx.closePath();
    ctx.fill();
    drawRightAngle(objX, floorY, 1, -1, 14);

    // Raio de Sol 2 (mesma inclinação)
    ctx.save();
    ctx.strokeStyle = pal.ray;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(objX, objTopY);
    ctx.lineTo(objShadowEnd, floorY);
    ctx.stroke();
    ctx.restore();

    // Lados correspondentes destacados em pares!
    // Alturas (H e h) -> grupo "alturas"
    drawSegmentLine(bldRightX, bldTopY, bldRightX, floorY, "#a78bfa", "alturas", 6);
    drawSegmentLine(objX, objTopY, objX, floorY, "#a78bfa", "alturas", 6);

    // Sombras (S e s) -> grupo "sombras"
    drawSegmentLine(bldRightX, floorY, bldShadowEnd, floorY, "#4ade80", "sombras", 6);
    drawSegmentLine(objX, floorY, objShadowEnd, floorY, "#4ade80", "sombras", 6);

    const HTxt = m.unknown === "H" && !state.answered ? "x = ?" : `${fmtNum(m.data.H)} ${m.unit}`;
    const STxt = m.unknown === "S" && !state.answered ? "x = ?" : `${fmtNum(m.data.S)} ${m.unit}`;

    drawLabelPill(bldX - 42, (bldTopY + floorY) / 2, HTxt, "#a78bfa", "alturas", "Altura prédio");
    drawLabelPill((bldRightX + bldShadowEnd) / 2, floorY + 34, STxt, "#4ade80", "sombras", "Sombra prédio");

    drawLabelPill(objX - 44, (objTopY + floorY) / 2 - 14, `${fmtNum(m.data.h)} ${m.unit}`, "#a78bfa", "alturas", `Altura ${m.data.objName}`);
    drawLabelPill((objX + objShadowEnd) / 2 + 20, floorY + 34, `${fmtNum(m.data.s)} ${m.unit}`, "#4ade80", "sombras", `Sombra ${m.data.objName}`);
  }

  function drawTalesScenario(m) {
    const pal = getCanvasPalette();
    const yR = 84;
    const yS = 188;
    const yT = 314;

    // 3 retas paralelas r, s, t
    const lines = [
      { name: "r", y: yR },
      { name: "s", y: yS },
      { name: "t", y: yT }
    ];

    lines.forEach((ln) => {
      ctx.save();
      ctx.strokeStyle = pal.parallelLine;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(120, ln.y);
      ctx.lineTo(800, ln.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Marca de paralelismo (//)
      ctx.font = "900 15px ui-monospace, monospace";
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(ln.name, 108, ln.y);
      ctx.textAlign = "left";
      ctx.fillText("∥", 810, ln.y);
      ctx.restore();
    });

    // Pontos das transversais u (esquerda) e v (direita)
    const uR = { x: 350, y: yR };
    const uS = { x: 312, y: yS };
    const uT = { x: 266, y: yT };

    const vR = { x: 560, y: yR };
    const vS = { x: 604, y: yS };
    const vT = { x: 658, y: yT };

    // Faixas suaves destacando correspondência horizontal entre paralelas
    if (isGroupHighlighted("top")) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
      ctx.fillRect(120, yR, 680, yS - yR);
    }
    if (isGroupHighlighted("bot")) {
      ctx.fillStyle = "rgba(245, 158, 11, 0.12)";
      ctx.fillRect(120, yS, 680, yT - yS);
    }

    // Extensões sutis das transversais além de r e t
    ctx.save();
    ctx.strokeStyle = pal.muted;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(364, yR - 36);
    ctx.lineTo(uR.x, uR.y);
    ctx.moveTo(uT.x, uT.y);
    ctx.lineTo(252, yT + 36);
    ctx.moveTo(544, yR - 36);
    ctx.lineTo(vR.x, vR.y);
    ctx.moveTo(vT.x, vT.y);
    ctx.lineTo(674, yT + 36);
    ctx.stroke();

    ctx.font = "900 16px ui-monospace, monospace";
    ctx.fillStyle = pal.text;
    ctx.textAlign = "center";
    ctx.fillText("u", 368, yR - 42);
    ctx.fillText("v", 540, yR - 42);
    ctx.restore();

    // Segmentos destacados por faixa correspondente (top = azul, bot = âmbar)
    drawSegmentLine(uR.x, uR.y, uS.x, uS.y, "#38bdf8", "top", 6);
    drawSegmentLine(vR.x, vR.y, vS.x, vS.y, "#38bdf8", "top", 6);
    drawSegmentLine(uS.x, uS.y, uT.x, uT.y, "#f59e0b", "bot", 6);
    drawSegmentLine(vS.x, vS.y, vT.x, vT.y, "#f59e0b", "bot", 6);

    // Interseções
    [uR, uS, uT, vR, vS, vT].forEach((pt) => {
      ctx.fillStyle = pal.text;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    const u1Txt = m.unknown === "u1" && !state.answered ? "x = ?" : `${fmtNum(m.data.u1)} ${m.unit}`;
    const u2Txt = m.unknown === "u2" && !state.answered ? "x = ?" : `${fmtNum(m.data.u2)} ${m.unit}`;
    const v1Txt = m.unknown === "v1" && !state.answered ? "x = ?" : `${fmtNum(m.data.v1)} ${m.unit}`;
    const v2Txt = m.unknown === "v2" && !state.answered ? "x = ?" : `${fmtNum(m.data.v2)} ${m.unit}`;

    drawLabelPill((uR.x + uS.x) / 2 - 58, (yR + yS) / 2, u1Txt, "#38bdf8", "top", "Transversal u");
    drawLabelPill((vR.x + vS.x) / 2 + 64, (yR + yS) / 2, v1Txt, "#38bdf8", "top", "Transversal v");
    drawLabelPill((vS.x + vT.x) / 2 + 68, (yS + yT) / 2, v2Txt, "#f59e0b", "bot", "Transversal v");

    if (m.data.useTotalU && !state.answered) {
      // Desenha colchete lateral indicando o total em u
      ctx.save();
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(212, yR);
      ctx.lineTo(196, yR);
      ctx.lineTo(196, yT);
      ctx.lineTo(212, yT);
      ctx.stroke();
      ctx.restore();
      drawLabelPill(148, (yR + yT) / 2, `Total = ${fmtNum(m.data.totalU)} ${m.unit}`, "#f59e0b", "bot", "Entre r e t");
      drawLabelPill((uS.x + uT.x) / 2 - 42, (yS + yT) / 2, "?", "#f59e0b", "bot", "Restante em u");
    } else {
      drawLabelPill((uS.x + uT.x) / 2 - 58, (yS + yT) / 2, u2Txt, "#f59e0b", "bot", "Transversal u");
    }
  }

  function renderCanvas() {
    setupHiDPICanvas();
    state.hitRegions = [];
    drawBlueprintBackground();

    const m = state.missions[state.index];
    if (!m) return;

    if (m.scenario === "escada") drawEscadaScenario(m);
    else if (m.scenario === "rampa") drawRampaScenario(m);
    else if (m.scenario === "quadra") drawQuadraScenario(m);
    else if (m.scenario === "sombra") drawSombraScenario(m);
    else if (m.scenario === "tales") drawTalesScenario(m);
  }

  // ==========================================================================
  // Interface, Chips de destaque e Resolução Passo a Passo
  // ==========================================================================
  const SCENARIO_LABELS = {
    escada: "🪜 Escada na Parede",
    rampa: "♿ Rampa de Acessibilidade",
    quadra: "🏟️ Diagonal de Quadra",
    sombra: "☀️ Altura do Prédio pela Sombra",
    tales: "📏 Feixe de Retas Paralelas (Tales)"
  };

  const LEVEL_NAMES = {
    facil: "FÁCIL",
    medio: "MÉDIO",
    dificil: "DIFÍCIL"
  };

  function renderSegmentChips(m) {
    els.segmentChips.innerHTML = "";
    m.segments.forEach((seg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "seg-chip" + (isGroupHighlighted(seg.group) ? " active" : "");
      btn.style.setProperty("--chip-color", seg.color);
      btn.dataset.group = seg.group;
      btn.setAttribute("aria-pressed", String(isGroupHighlighted(seg.group)));

      const dot = document.createElement("span");
      dot.className = "seg-dot";
      dot.setAttribute("aria-hidden", "true");

      const val = state.answered ? seg.solvedText : seg.valueText;
      const txt = document.createElement("span");
      txt.textContent = `${seg.name}: ${val}`;

      btn.appendChild(dot);
      btn.appendChild(txt);

      btn.addEventListener("click", () => {
        Sound.click();
        state.highlightAll = false;
        els.btnToggleHighlights.setAttribute("aria-pressed", "false");
        state.activeGroup = state.activeGroup === seg.group ? null : seg.group;
        updateHighlightUI();
      });

      els.segmentChips.appendChild(btn);
    });
  }

  function updateHighlightUI() {
    const m = state.missions[state.index];
    if (!m) return;
    renderSegmentChips(m);
    renderCanvas();

    if (state.highlightAll) {
      els.highlightReadout.textContent = "Todos os segmentos correspondentes estão destacados no desenho!";
    } else if (state.activeGroup) {
      const found = m.segments.find((s) => s.group === state.activeGroup);
      els.highlightReadout.textContent = found
        ? `Destaque ativo: ${found.name} (${state.answered ? found.solvedText : found.valueText})`
        : "Segmento destacado no desenho.";
    } else {
      els.highlightReadout.textContent = "Toque ou passe o cursor nos lados do desenho (ou nos botões abaixo) para destacar segmentos correspondentes";
    }
  }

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

  function renderMission() {
    const m = state.missions[state.index];
    if (!m) return;

    state.answered = false;
    state.usedHint = false;
    state.activeGroup = null;
    state.highlightAll = false;
    els.btnToggleHighlights.setAttribute("aria-pressed", "false");

    const theoremShort = m.type === "pitagoras" ? "PITÁGORAS" : (m.type === "tales" ? "TALES" : "SEMELHANÇA");
    els.missionTag.textContent = `MISSÃO ${state.index + 1} • ${LEVEL_NAMES[state.level]} • ${theoremShort}`;
    els.scenarioBadge.textContent = SCENARIO_LABELS[m.scenario] || "📐 Geometria";
    els.missionPrompt.textContent = m.prompt;
    els.missionContext.textContent = m.context;

    els.formulaLabel.textContent = m.formulaLabel;
    els.formulaDisplay.textContent = m.formulaPreview;
    els.unitPill.textContent = m.unit;

    els.answerInput.value = "";
    els.answerInput.disabled = false;
    els.btnSubmit.disabled = false;
    els.btnNext.hidden = true;
    els.solutionCard.hidden = true;

    els.feedbackBox.className = "feedback-box";
    els.feedbackBox.innerHTML = "Observe o desenho, toque nos segmentos para destacar os lados correspondentes e calcule o valor de <strong>x</strong>!";

    updateHUD();
    updateHighlightUI();
    els.answerInput.focus();
  }

  function showSolution(m) {
    els.solutionTheorem.textContent = m.theoremName;
    els.solutionSteps.innerHTML = "";
    m.steps.forEach((htmlStep) => {
      const li = document.createElement("li");
      li.innerHTML = htmlStep;
      els.solutionSteps.appendChild(li);
    });
    els.solutionCard.hidden = false;
  }

  function handleSubmit(e) {
    if (e) e.preventDefault();
    if (state.answered) return;

    const m = state.missions[state.index];
    const val = parseUserNumber(els.answerInput.value);
    if (!Number.isFinite(val)) {
      Sound.wrong();
      els.feedbackBox.className = "feedback-box err";
      els.feedbackBox.textContent = "Digite um número válido (ex.: 5 ou 7,5) antes de verificar.";
      els.answerInput.focus();
      return;
    }

    state.answered = true;
    els.answerInput.disabled = true;
    els.btnSubmit.disabled = true;
    state.highlightAll = true;
    els.btnToggleHighlights.setAttribute("aria-pressed", "true");

    const isCorrect = Math.abs(val - m.answer) < 0.015;
    if (isCorrect) {
      Sound.correct();
      state.hits += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      const basePts = state.level === "facil" ? 100 : (state.level === "medio" ? 130 : 160);
      const streakBonus = Math.min(state.streak - 1, 5) * 15;
      const hintPenalty = state.usedHint ? 20 : 0;
      const gained = Math.max(50, basePts + streakBonus - hintPenalty);
      state.score += gained;

      els.feedbackBox.className = "feedback-box ok";
      els.feedbackBox.innerHTML = `<strong>Correto!</strong> x = <strong>${fmtNum(m.answer)} ${m.unit}</strong> (+${gained} pts). Confira a resolução comentada abaixo!`;

      if (window.HubBridge) {
        HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 1 });
        updateBestScoreDisplay();
      }
    } else {
      Sound.wrong();
      state.streak = 0;
      els.feedbackBox.className = "feedback-box err";
      els.feedbackBox.innerHTML = `<strong>Quase lá!</strong> Você respondeu ${fmtNum(val)} ${m.unit}, mas o valor exato é <strong>x = ${fmtNum(m.answer)} ${m.unit}</strong>. Acompanhe o passo a passo abaixo!`;
    }

    showSolution(m);
    updateHUD();
    updateHighlightUI();

    els.btnNext.textContent = state.index === state.missions.length - 1 ? "Ver Resultado Final →" : "Próxima Missão →";
    els.btnNext.hidden = false;
    els.btnNext.focus();
  }

  function showSummary() {
    Sound.victory();
    if (window.HubBridge) {
      HubBridge.registrarProgresso(SLUG, { pontuacao: state.score, acertos: 0 });
      updateBestScoreDisplay();
    }

    const ratio = state.hits / state.missions.length;
    if (ratio >= 0.875) {
      els.summaryIcon.textContent = "🏆";
      els.summaryTitle.textContent = "Mestre de Pitágoras & Tales!";
      els.summarySubtitle.textContent = "Excelente domínio de triângulos retângulos, proporcionalidade e semelhança!";
    } else if (ratio >= 0.6) {
      els.summaryIcon.textContent = "📐";
      els.summaryTitle.textContent = "Ótima Série Concluída!";
      els.summarySubtitle.textContent = "Você mandou muito bem! Revise os passos comentados e tente o próximo nível.";
    } else {
      els.summaryIcon.textContent = "💡";
      els.summaryTitle.textContent = "Série Concluída — Continue Praticando!";
      els.summarySubtitle.textContent = "Use o destaque de segmentos correspondentes e as dicas para dominar as fórmulas.";
    }

    els.sumScore.textContent = String(state.score);
    els.sumHits.textContent = `${state.hits} / ${state.missions.length}`;
    els.sumStreak.textContent = `${state.bestStreak} 🔥`;

    const order = ["facil", "medio", "dificil"];
    const nextIdx = order.indexOf(state.level) + 1;
    els.btnNextLevel.hidden = nextIdx >= order.length;

    els.summaryModal.hidden = false;
  }

  function startLevel(level) {
    state.level = level;
    state.missions = buildRoundMissions(level);
    state.index = 0;
    state.score = 0;
    state.hits = 0;
    state.streak = 0;
    state.bestStreak = 0;
    els.summaryModal.hidden = true;

    els.levelBtns.forEach((btn) => {
      const isActive = btn.dataset.level === level;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    renderMission();
  }

  // ==========================================================================
  // Pointer Events no Canvas (mouse e toque)
  // ==========================================================================
  function getLogicalPointerPos(ev) {
    const rect = els.canvas.getBoundingClientRect();
    const scaleX = LOGICAL_WIDTH / rect.width;
    const scaleY = LOGICAL_HEIGHT / rect.height;
    return {
      x: (ev.clientX - rect.left) * scaleX,
      y: (ev.clientY - rect.top) * scaleY
    };
  }

  function findHitRegion(pt) {
    for (let i = state.hitRegions.length - 1; i >= 0; i--) {
      const r = state.hitRegions[i];
      if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) {
        return r;
      }
    }
    return null;
  }

  els.canvas.addEventListener("pointerdown", (ev) => {
    const pt = getLogicalPointerPos(ev);
    const hit = findHitRegion(pt);
    if (hit) {
      Sound.click();
      state.highlightAll = false;
      els.btnToggleHighlights.setAttribute("aria-pressed", "false");
      state.activeGroup = state.activeGroup === hit.group ? null : hit.group;
      updateHighlightUI();
    }
  });

  els.canvas.addEventListener("pointermove", (ev) => {
    if (ev.pointerType === "touch") return;
    const pt = getLogicalPointerPos(ev);
    const hit = findHitRegion(pt);
    els.canvas.style.cursor = hit ? "pointer" : "default";
  });

  // ==========================================================================
  // Eventos de Controles, Teclado Tátil e Acessibilidade
  // ==========================================================================
  els.answerForm.addEventListener("submit", handleSubmit);

  els.keypad.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".key-btn");
    if (!btn || state.answered) return;
    Sound.click();
    const key = btn.dataset.key;
    if (key === "back") {
      els.answerInput.value = els.answerInput.value.slice(0, -1);
    } else if (key === ",") {
      if (!els.answerInput.value.includes(",") && !els.answerInput.value.includes(".")) {
        els.answerInput.value += els.answerInput.value ? "," : "0,";
      }
    } else {
      if (els.answerInput.value.length < 8) {
        els.answerInput.value += key;
      }
    }
    els.answerInput.focus();
  });

  els.btnToggleHighlights.addEventListener("click", () => {
    Sound.click();
    state.highlightAll = !state.highlightAll;
    if (state.highlightAll) state.activeGroup = null;
    els.btnToggleHighlights.setAttribute("aria-pressed", String(state.highlightAll));
    updateHighlightUI();
  });

  els.btnHint.addEventListener("click", () => {
    const m = state.missions[state.index];
    if (!m || state.answered) return;
    Sound.click();
    state.usedHint = true;
    state.highlightAll = true;
    els.btnToggleHighlights.setAttribute("aria-pressed", "true");
    els.feedbackBox.className = "feedback-box hint";
    els.feedbackBox.innerHTML = `<strong>Dica:</strong> ${m.hintText}`;
    updateHighlightUI();
  });

  els.btnNext.addEventListener("click", () => {
    Sound.click();
    if (state.index < state.missions.length - 1) {
      state.index += 1;
      renderMission();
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
    startLevel(state.level);
  });

  els.levelBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      Sound.click();
      startLevel(btn.dataset.level);
    });
  });

  els.btnPlayAgain.addEventListener("click", () => {
    Sound.click();
    startLevel(state.level);
  });

  els.btnNextLevel.addEventListener("click", () => {
    Sound.click();
    const order = ["facil", "medio", "dificil"];
    const next = order[order.indexOf(state.level) + 1];
    if (next) startLevel(next);
  });

  window.addEventListener("resize", renderCanvas);

  // Inicialização
  updateBestScoreDisplay();
  startLevel("facil");
})();
