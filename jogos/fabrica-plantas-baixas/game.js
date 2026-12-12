(function () {
  "use strict";

  const SLUG = "fabrica-plantas-baixas";
  const COLS = 10;
  const ROWS = 8;
  const CELL = 56;
  const PAD_X = 30;
  const PAD_Y = 26;
  const LOGICAL_WIDTH = COLS * CELL + PAD_X * 2;  // 620
  const LOGICAL_HEIGHT = ROWS * CELL + PAD_Y * 2; // 500
  const ORDERS_PER_ROUND = 6;

  const ROOM_NAMES = [
    "Sala de Estar",
    "Quarto de Estudos",
    "Cozinha Planejada",
    "Ateliê de Arte",
    "Varanda Gourmet",
    "Biblioteca",
    "Escritório",
    "Sala de Jogos",
    "Jardim de Inverno",
    "Oficina Criativa"
  ];

  // Sintetizador leve 100% offline via Web Audio API
  const SoundFX = {
    ctx: null,
    muted: false,

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },

    tone(freq, duration, type, volume, delay) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const start = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume || 0.11, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    },

    playCell(paint) {
      this.tone(paint ? 540 : 320, 0.045, "sine", 0.05, 0);
    },

    playSuccess() {
      this.tone(523.25, 0.10, "triangle", 0.13, 0);
      this.tone(659.25, 0.10, "triangle", 0.13, 0.09);
      this.tone(783.99, 0.18, "triangle", 0.14, 0.18);
    },

    playError() {
      this.tone(250, 0.14, "sawtooth", 0.07, 0);
      this.tone(185, 0.22, "sine", 0.09, 0.11);
    },

    playVictory() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
        this.tone(n, 0.18, "triangle", 0.14, idx * 0.11);
      });
    }
  };

  function createEmptyGrid() {
    const grid = [];
    for (let r = 0; r < ROWS; r += 1) {
      grid.push(new Array(COLS).fill(false));
    }
    return grid;
  }

  const state = {
    levelKey: "facil", // "facil" | "medio" | "dificil"
    grid: createEmptyGrid(),
    tool: "paint", // "paint" | "erase"
    liveCounter: true,
    isPointerDown: false,
    dragPaintValue: true,
    lastDragCell: null,
    orders: [],
    orderIndex: 0,
    orderSolved: false,
    score: 0,
    hits: 0,
    attempts: 0,
    streak: 0,
    bestStreak: 0,
    finished: false,
    progressSaved: false,
    inspectMode: false,
    inspectKind: "none", // "none" | "error" | "success"
    animFrameId: null
  };

  // Referências DOM
  const canvas = document.getElementById("blueprint-canvas");
  const ctx = canvas.getContext("2d");

  const hudScore = document.getElementById("hud-score");
  const hudProgress = document.getElementById("hud-progress");
  const hudHits = document.getElementById("hud-hits");
  const hudStreak = document.getElementById("hud-streak");

  const orderBadge = document.getElementById("order-badge");
  const orderShapePill = document.getElementById("order-shape-pill");
  const orderRoom = document.getElementById("order-room");
  const orderDesc = document.getElementById("order-desc");
  const reqAreaBox = document.getElementById("req-area-box");
  const reqAreaVal = document.getElementById("req-area-val");
  const reqPerimBox = document.getElementById("req-perim-box");
  const reqPerimVal = document.getElementById("req-perim-val");
  const conversionNote = document.getElementById("conversion-note");

  const liveShapeTag = document.getElementById("live-shape-tag");
  const liveValues = document.getElementById("live-values");
  const liveArea = document.getElementById("live-area");
  const livePerim = document.getElementById("live-perim");
  const liveHiddenMsg = document.getElementById("live-hidden-msg");

  const btnSubmit = document.getElementById("btn-submit");
  const btnNextOrder = document.getElementById("btn-next-order");
  const feedbackBox = document.getElementById("feedback-box");

  const toolPaint = document.getElementById("tool-paint");
  const toolErase = document.getElementById("tool-erase");
  const toolClear = document.getElementById("tool-clear");

  const btnMute = document.getElementById("btn-mute");
  const btnLiveCounter = document.getElementById("btn-live-counter");
  const btnHelp = document.getElementById("btn-help");
  const btnRestart = document.getElementById("btn-restart");

  const resultModal = document.getElementById("result-modal");
  const modalSummary = document.getElementById("modal-summary");
  const modalScore = document.getElementById("modal-score");
  const modalAccuracy = document.getElementById("modal-accuracy");
  const modalBestStreak = document.getElementById("modal-best-streak");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnNextLevel = document.getElementById("btn-next-level");

  const helpModal = document.getElementById("help-modal");
  const btnCloseHelp = document.getElementById("btn-close-help");

  function isLightTheme() {
    return document.documentElement.getAttribute("data-hub-theme") === "light";
  }

  function setupHiDPICanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  // ==================== GERAÇÃO PROCEDURAL DE ENCOMENDAS ====================
  function generateOrders(levelKey) {
    const rooms = shuffle(ROOM_NAMES);
    const orders = [];

    if (levelKey === "facil") {
      const areas = shuffle([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24]).slice(0, ORDERS_PER_ROUND);
      areas.forEach((area, idx) => {
        orders.push({
          room: rooms[idx % rooms.length],
          shape: "retangulo",
          targetArea: area,
          targetPerim: null,
          perimInCm: false,
          desc: "Construa um retângulo com exatamente " + area + " quadradinhos preenchidos (Área)."
        });
      });
    } else if (levelKey === "medio") {
      // Pares (w, h) que produzem combinações ricas de Área + Perímetro (incluindo mesma área com perímetros diferentes)
      const candidates = shuffle([
        [3, 4], [2, 6], [3, 5], [4, 4], [2, 8],
        [4, 5], [3, 6], [2, 7], [5, 5], [4, 6], [2, 5], [3, 3]
      ]);
      const seen = new Set();
      for (let i = 0; i < candidates.length && orders.length < ORDERS_PER_ROUND; i += 1) {
        const w = candidates[i][0];
        const h = candidates[i][1];
        const area = w * h;
        const perim = 2 * (w + h);
        const key = area + "-" + perim;
        if (seen.has(key)) continue;
        seen.add(key);
        orders.push({
          room: rooms[orders.length % rooms.length],
          shape: "retangulo",
          targetArea: area,
          targetPerim: perim,
          perimInCm: false,
          desc: "Construa um retângulo atendendo ao mesmo tempo à Área (preenchimento) e ao Perímetro (contorno)."
        });
      }
    } else {
      // Difícil: Figuras em L + conversão cm <-> m
      const seen = new Set();
      let guard = 0;
      while (orders.length < ORDERS_PER_ROUND && guard < 200) {
        guard += 1;
        const W = 4 + Math.floor(Math.random() * 4); // 4..7
        const H = 3 + Math.floor(Math.random() * 4); // 3..6
        const cw = 1 + Math.floor(Math.random() * (W - 2)); // 1..W-2
        const ch = 1 + Math.floor(Math.random() * (H - 2)); // 1..H-2
        const area = W * H - cw * ch;
        const perim = 2 * (W + H);
        const key = area + "-" + perim;
        if (area < 7 || area > 26 || seen.has(key)) continue;
        seen.add(key);
        orders.push({
          room: rooms[orders.length % rooms.length],
          shape: "L",
          targetArea: area,
          targetPerim: perim,
          perimInCm: true,
          desc: "Construa um cômodo em formato de L convertendo o perímetro de centímetros (cm) para metros (m)."
        });
      }
    }

    return orders;
  }

  // ==================== ANÁLISE GEOMÉTRICA DA MALHA ====================
  function analyzeGrid() {
    const cells = [];
    let minR = ROWS;
    let maxR = -1;
    let minC = COLS;
    let maxC = -1;

    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        if (state.grid[r][c]) {
          cells.push({ r: r, c: c });
          if (r < minR) minR = r;
          if (r > maxR) maxR = r;
          if (c < minC) minC = c;
          if (c > maxC) maxC = c;
        }
      }
    }

    const area = cells.length;
    if (area === 0) {
      return {
        area: 0,
        perimeter: 0,
        connected: false,
        isRectangle: false,
        isLShape: false,
        edges: [],
        cells: []
      };
    }

    // Verifica conectividade ortogonal via BFS
    const visited = new Set();
    const queue = [cells[0]];
    visited.add(cells[0].r + "," + cells[0].c);
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    while (queue.length > 0) {
      const cur = queue.shift();
      for (let d = 0; d < dirs.length; d += 1) {
        const nr = cur.r + dirs[d][0];
        const nc = cur.c + dirs[d][1];
        const key = nr + "," + nc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && state.grid[nr][nc] && !visited.has(key)) {
          visited.add(key);
          queue.push({ r: nr, c: nc });
        }
      }
    }

    const connected = visited.size === area;

    // Calcula perímetro e coleta todas as arestas externas (1 m cada)
    const edges = [];
    cells.forEach((cell) => {
      const x = PAD_X + cell.c * CELL;
      const y = PAD_Y + cell.r * CELL;
      if (cell.r === 0 || !state.grid[cell.r - 1][cell.c]) {
        edges.push({ x1: x, y1: y, x2: x + CELL, y2: y });
      }
      if (cell.r === ROWS - 1 || !state.grid[cell.r + 1][cell.c]) {
        edges.push({ x1: x, y1: y + CELL, x2: x + CELL, y2: y + CELL });
      }
      if (cell.c === 0 || !state.grid[cell.r][cell.c - 1]) {
        edges.push({ x1: x, y1: y, x2: x, y2: y + CELL });
      }
      if (cell.c === COLS - 1 || !state.grid[cell.r][cell.c + 1]) {
        edges.push({ x1: x + CELL, y1: y, x2: x + CELL, y2: y + CELL });
      }
    });

    const perimeter = edges.length;
    const boxW = maxC - minC + 1;
    const boxH = maxR - minR + 1;
    const isRectangle = connected && area === boxW * boxH;

    // Verifica figura em L exata: complemento na bounding box é um único retângulo encostado em 1 canto
    let isLShape = false;
    if (connected && !isRectangle && boxW >= 2 && boxH >= 2) {
      let emptyCount = 0;
      let eMinR = ROWS;
      let eMaxR = -1;
      let eMinC = COLS;
      let eMaxC = -1;

      for (let r = minR; r <= maxR; r += 1) {
        for (let c = minC; c <= maxC; c += 1) {
          if (!state.grid[r][c]) {
            emptyCount += 1;
            if (r < eMinR) eMinR = r;
            if (r > eMaxR) eMaxR = r;
            if (c < eMinC) eMinC = c;
            if (c > eMaxC) eMaxC = c;
          }
        }
      }

      const eBoxW = eMaxC - eMinC + 1;
      const eBoxH = eMaxR - eMinR + 1;
      const emptyIsRect = emptyCount > 0 && emptyCount === eBoxW * eBoxH;
      const touchesOneRowEdge = (eMinR === minR) !== (eMaxR === maxR);
      const touchesOneColEdge = (eMinC === minC) !== (eMaxC === maxC);

      if (emptyIsRect && touchesOneRowEdge && touchesOneColEdge) {
        isLShape = true;
      }
    }

    return {
      area: area,
      perimeter: perimeter,
      connected: connected,
      isRectangle: isRectangle,
      isLShape: isLShape,
      edges: edges,
      cells: cells
    };
  }

  // ==================== ATUALIZAÇÃO DE INTERFACE ====================
  function getCurrentOrder() {
    return state.orders[state.orderIndex] || null;
  }

  function setFeedback(kind, title, htmlBody) {
    feedbackBox.classList.remove("is-good", "is-bad");
    if (kind === "good") feedbackBox.classList.add("is-good");
    if (kind === "bad") feedbackBox.classList.add("is-bad");
    feedbackBox.innerHTML = "<strong>" + title + "</strong><p>" + htmlBody + "</p>";
  }

  function updateHUD() {
    hudScore.textContent = String(state.score);
    hudProgress.textContent = Math.min(state.orderIndex + 1, ORDERS_PER_ROUND) + " / " + ORDERS_PER_ROUND;
    hudHits.textContent = String(state.hits);
    hudStreak.textContent = state.streak + "×";
  }

  function updateLiveMeterUI() {
    const stats = analyzeGrid();
    btnLiveCounter.setAttribute("aria-pressed", String(state.liveCounter));
    btnLiveCounter.textContent = state.liveCounter ? "👁️ Contador: Ligado" : "🙈 Contador: Desligado";

    if (!state.liveCounter) {
      liveValues.hidden = true;
      liveHiddenMsg.hidden = false;
      liveShapeTag.textContent = "Modo Desafio";
      return;
    }

    liveValues.hidden = false;
    liveHiddenMsg.hidden = true;
    liveArea.textContent = stats.area + " m²";
    livePerim.textContent = stats.perimeter + " m";

    if (stats.area === 0) {
      liveShapeTag.textContent = "Vazia";
    } else if (!stats.connected) {
      liveShapeTag.textContent = "Blocos separados";
    } else if (stats.isRectangle) {
      liveShapeTag.textContent = "Retângulo";
    } else if (stats.isLShape) {
      liveShapeTag.textContent = "Formato em L";
    } else {
      liveShapeTag.textContent = "Forma composta";
    }
  }

  function updateOrderUI() {
    const order = getCurrentOrder();
    if (!order) return;

    orderBadge.textContent = "ENCOMENDA #" + (state.orderIndex + 1);
    orderShapePill.textContent = order.shape === "L" ? "Formato: Em L" : "Formato: Retângulo";
    orderRoom.textContent = order.room;
    orderDesc.textContent = order.desc;

    reqAreaBox.hidden = order.targetArea === null;
    if (order.targetArea !== null) {
      reqAreaVal.textContent = order.targetArea + " m²";
    }

    reqPerimBox.hidden = order.targetPerim === null;
    if (order.targetPerim !== null) {
      reqPerimVal.textContent = order.perimInCm
        ? order.targetPerim * 100 + " cm"
        : order.targetPerim + " m";
    }

    conversionNote.hidden = !order.perimInCm;

    btnSubmit.hidden = state.orderSolved;
    btnSubmit.disabled = state.finished;
    btnNextOrder.hidden = !state.orderSolved;

    updateLiveMeterUI();
    updateHUD();
  }

  function clearGrid() {
    state.grid = createEmptyGrid();
    state.inspectMode = false;
    state.inspectKind = "none";
    updateLiveMeterUI();
  }

  function startRound() {
    resultModal.hidden = true;
    state.orders = generateOrders(state.levelKey);
    state.orderIndex = 0;
    state.orderSolved = false;
    state.score = 0;
    state.hits = 0;
    state.attempts = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.finished = false;
    state.progressSaved = false;
    // No nível Difícil o contador começa desligado (mas o aluno pode religar quando quiser)
    state.liveCounter = state.levelKey !== "dificil";

    clearGrid();
    updateOrderUI();
    setFeedback(
      "neutral",
      "Nova rodada iniciada!",
      state.levelKey === "dificil"
        ? "No nível Difícil o contador ao vivo começa desligado (+40 pts extras por entrega!). Você pode religá-lo no botão superior se precisar."
        : "Pinte os quadradinhos na malha para montar o cômodo e clique em <strong>Entregar Planta</strong>."
    );
  }

  function registerProgressIfNeeded() {
    if (state.progressSaved) return;
    state.progressSaved = true;
    if (window.HubBridge) {
      window.HubBridge.registrarProgresso(SLUG, {
        pontuacao: state.score,
        acertos: state.hits
      });
    }
  }

  function finishRound() {
    state.finished = true;
    registerProgressIfNeeded();
    SoundFX.playVictory();

    const accuracy = state.attempts > 0 ? Math.round((state.hits / state.attempts) * 100) : 100;
    modalScore.textContent = String(state.score);
    modalAccuracy.textContent = accuracy + "%";
    modalBestStreak.textContent = state.bestStreak + "×";

    const lvlNames = { facil: "Fácil", medio: "Médio", dificil: "Difícil" };
    modalSummary.textContent =
      "Você entregou todas as " +
      ORDERS_PER_ROUND +
      " plantas baixas do nível " +
      lvlNames[state.levelKey] +
      " com " +
      accuracy +
      "% de precisão!";

    btnNextLevel.hidden = state.levelKey === "dificil";
    resultModal.hidden = false;
  }

  function checkSubmission() {
    if (state.finished || state.orderSolved) return;
    const order = getCurrentOrder();
    if (!order) return;

    const stats = analyzeGrid();
    if (stats.area === 0) {
      setFeedback(
        "bad",
        "Prancheta vazia!",
        "Pinte pelo menos alguns quadradinhos na malha antes de entregar a planta."
      );
      SoundFX.playError();
      return;
    }

    state.attempts += 1;

    const errors = [];
    if (!stats.connected) {
      errors.push("os quadradinhos precisam formar <strong>1 único cômodo conectado</strong> (sem blocos soltos)");
    } else if (order.shape === "retangulo" && !stats.isRectangle) {
      errors.push("o cômodo precisa formar um <strong>retângulo fechado</strong> (sem pontas sobrando ou buracos)");
    } else if (order.shape === "L" && !stats.isLShape) {
      errors.push("o cômodo precisa ter exatamente o <strong>formato da letra L</strong> (dois retângulos unidos formando um único canto interno)");
    }

    if (order.targetArea !== null && stats.area !== order.targetArea) {
      errors.push(
        'o <strong>preenchimento (Área)</strong> atual é <strong>' +
          stats.area +
          ' m²</strong>, mas a encomenda pede <strong>' +
          order.targetArea +
          " m²</strong>"
      );
    }

    if (order.targetPerim !== null && stats.perimeter !== order.targetPerim) {
      const targetStr = order.perimInCm
        ? order.targetPerim * 100 + " cm (" + order.targetPerim + " m)"
        : order.targetPerim + " m";
      errors.push(
        'o <strong>contorno externo (Perímetro)</strong> atual mede <strong>' +
          stats.perimeter +
          ' m</strong>, mas a encomenda pede <strong>' +
          targetStr +
          "</strong>"
      );
    }

    if (errors.length === 0) {
      state.orderSolved = true;
      state.hits += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.inspectMode = true;
      state.inspectKind = "success";

      const base = state.levelKey === "facil" ? 100 : state.levelKey === "medio" ? 130 : 160;
      const streakPts = state.streak >= 2 ? (state.streak - 1) * 20 : 0;
      const noCounterPts = !state.liveCounter ? 40 : 0;
      const gained = base + streakPts + noCounterPts;
      state.score += gained;

      SoundFX.playSuccess();

      const perimNote = order.targetPerim !== null
        ? " e <strong>contorno de " + stats.perimeter + " m" + (order.perimInCm ? " (" + stats.perimeter * 100 + " cm)" : "") + "</strong>"
        : "";
      const bonusNote = noCounterPts > 0 ? " (+40 pts sem contador!)" : "";

      setFeedback(
        "good",
        "🏗️ Planta aprovada! (+" + gained + " pts)" + bonusNote,
        "Perfeito! <strong>Preenchimento de " +
          stats.area +
          " m²</strong>" +
          perimNote +
          ". Veja o contorno dourado e os quadradinhos numerados na prancheta!"
      );

      updateOrderUI();
    } else {
      state.streak = 0;
      state.inspectMode = true;
      state.inspectKind = "error";
      SoundFX.playError();

      const convHint = order.perimInCm
        ? " Lembre-se: <strong>1 m = 100 cm</strong>, portanto <strong>" +
          order.targetPerim * 100 +
          " cm = " +
          order.targetPerim +
          " m</strong>."
        : "";

      setFeedback(
        "bad",
        "Ajuste a planta — veja o destaque de Preenchimento vs. Contorno!",
        "Na prancheta, o <strong class='tag-area'>azul numerado</strong> mostra a <strong>Área (" +
          stats.area +
          " m²)</strong> e a <strong class='tag-perim'>borda dourada</strong> mostra o <strong>Perímetro (" +
          stats.perimeter +
          " m)</strong>. Para aprovar: " +
          errors.join("; ") +
          "." +
          convHint
      );

      updateHUD();
    }
  }

  function advanceOrder() {
    if (state.orderIndex + 1 >= ORDERS_PER_ROUND) {
      finishRound();
      return;
    }
    state.orderIndex += 1;
    state.orderSolved = false;
    clearGrid();
    updateOrderUI();
    setFeedback(
      "neutral",
      "Nova encomenda na prancheta!",
      "Monte a planta de <strong>" + getCurrentOrder().room + "</strong> respeitando as medidas pedidas."
    );
  }

  // ==================== RENDERIZAÇÃO EM CANVAS HIDPI ====================
  function renderCanvas(now) {
    const light = isLightTheme();
    const colors = light
      ? {
          bg: "#f0f9ff",
          gridLine: "rgba(3, 105, 161, 0.24)",
          ruler: "#475569",
          fill: "rgba(2, 132, 199, 0.30)",
          fillInspect: "rgba(2, 132, 199, 0.36)",
          fillOk: "rgba(22, 163, 74, 0.28)",
          cellBorder: "rgba(2, 132, 199, 0.55)",
          perimStroke: "#d97706",
          perimOk: "#16a34a",
          numText: "#0c4a6e"
        }
      : {
          bg: "#09172c",
          gridLine: "rgba(56, 189, 248, 0.18)",
          ruler: "#94a3b8",
          fill: "rgba(56, 189, 248, 0.30)",
          fillInspect: "rgba(56, 189, 248, 0.38)",
          fillOk: "rgba(34, 197, 94, 0.28)",
          cellBorder: "rgba(125, 211, 252, 0.55)",
          perimStroke: "#fbbf24",
          perimOk: "#22c55e",
          numText: "#e0f2fe"
        };

    // Fundo de prancheta
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Réguas de metros nas bordas (1 m por quadradinho)
    ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.fillStyle = colors.ruler;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let c = 0; c < COLS; c += 1) {
      ctx.fillText(String(c + 1) + "m", PAD_X + c * CELL + CELL / 2, 13);
    }
    for (let r = 0; r < ROWS; r += 1) {
      ctx.fillText(String(r + 1), 15, PAD_Y + r * CELL + CELL / 2);
    }

    // Grade base
    ctx.strokeStyle = colors.gridLine;
    ctx.lineWidth = 1;
    for (let c = 0; c <= COLS; c += 1) {
      const x = PAD_X + c * CELL;
      ctx.beginPath();
      ctx.moveTo(x, PAD_Y);
      ctx.lineTo(x, PAD_Y + ROWS * CELL);
      ctx.stroke();
    }
    for (let r = 0; r <= ROWS; r += 1) {
      const y = PAD_Y + r * CELL;
      ctx.beginPath();
      ctx.moveTo(PAD_X, y);
      ctx.lineTo(PAD_X + COLS * CELL, y);
      ctx.stroke();
    }

    const stats = analyzeGrid();

    // Preenchimento das células (Área)
    stats.cells.forEach((cell, idx) => {
      const x = PAD_X + cell.c * CELL;
      const y = PAD_Y + cell.r * CELL;

      ctx.fillStyle =
        state.inspectKind === "success"
          ? colors.fillOk
          : state.inspectMode
            ? colors.fillInspect
            : colors.fill;
      ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);

      ctx.strokeStyle = colors.cellBorder;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1.5, y + 1.5, CELL - 3, CELL - 3);

      // No modo de resolução visual (erro ou aprovação), numera os m² internos!
      if (state.inspectMode) {
        ctx.fillStyle = colors.numText;
        ctx.font = '800 14px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(idx + 1), x + CELL / 2, y + CELL / 2);
      }
    });

    // Contorno externo (Perímetro)
    if (stats.edges.length > 0) {
      const pulse = state.inspectMode ? 0.65 + 0.35 * Math.sin(now / 180) : 1;
      ctx.save();
      ctx.strokeStyle = state.inspectKind === "success" ? colors.perimOk : colors.perimStroke;
      ctx.lineWidth = state.inspectMode ? 5 : 3.2;
      ctx.lineCap = "round";
      ctx.globalAlpha = pulse;

      stats.edges.forEach((e) => {
        ctx.beginPath();
        ctx.moveTo(e.x1, e.y1);
        ctx.lineTo(e.x2, e.y2);
        ctx.stroke();

        // No modo de inspeção visual, marca um ponto no meio de cada segmento de 1 m do contorno
        if (state.inspectMode) {
          const mx = (e.x1 + e.x2) / 2;
          const my = (e.y1 + e.y2) / 2;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(mx, my, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.restore();
    }

    state.animFrameId = requestAnimationFrame(renderCanvas);
  }

  // ==================== INTERAÇÃO MOUSE E TOQUE (POINTER EVENTS) ====================
  function clientToCell(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const lx = ((clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
    const ly = ((clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;
    const c = Math.floor((lx - PAD_X) / CELL);
    const r = Math.floor((ly - PAD_Y) / CELL);
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return null;
    return { r: r, c: c };
  }

  function applyCell(cell, value) {
    if (!cell || state.finished || state.orderSolved) return;
    if (state.grid[cell.r][cell.c] === value) return;
    state.grid[cell.r][cell.c] = value;
    state.inspectMode = false;
    state.inspectKind = "none";
    SoundFX.playCell(value);
    updateLiveMeterUI();
  }

  canvas.addEventListener("pointerdown", function (event) {
    if (state.finished || state.orderSolved) return;
    event.preventDefault();
    const cell = clientToCell(event.clientX, event.clientY);
    if (!cell) return;
    state.isPointerDown = true;
    // Se a ferramenta for "paint", clicar numa célula já pintada alterna para apagar no arraste (UX fluida)
    if (state.tool === "erase") {
      state.dragPaintValue = false;
    } else {
      state.dragPaintValue = !state.grid[cell.r][cell.c];
    }
    state.lastDragCell = cell.r + "," + cell.c;
    applyCell(cell, state.dragPaintValue);
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch (e) {}
    }
  });

  canvas.addEventListener("pointermove", function (event) {
    if (!state.isPointerDown || state.finished || state.orderSolved) return;
    const cell = clientToCell(event.clientX, event.clientY);
    if (!cell) return;
    const key = cell.r + "," + cell.c;
    if (key === state.lastDragCell) return;
    state.lastDragCell = key;
    applyCell(cell, state.dragPaintValue);
  });

  function stopDrag() {
    state.isPointerDown = false;
    state.lastDragCell = null;
  }

  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);

  // ==================== CONTROLES E BOTÕES ====================
  document.querySelectorAll("[data-level]").forEach((btn) => {
    btn.addEventListener("click", function () {
      const lvl = btn.dataset.level;
      if (!lvl || lvl === state.levelKey) return;
      state.levelKey = lvl;
      document.querySelectorAll("[data-level]").forEach((b) => {
        b.classList.toggle("active", b.dataset.level === lvl);
      });
      startRound();
    });
  });

  function setTool(tool) {
    state.tool = tool;
    toolPaint.classList.toggle("active", tool === "paint");
    toolPaint.setAttribute("aria-pressed", String(tool === "paint"));
    toolErase.classList.toggle("active", tool === "erase");
    toolErase.setAttribute("aria-pressed", String(tool === "erase"));
  }

  toolPaint.addEventListener("click", function () { setTool("paint"); });
  toolErase.addEventListener("click", function () { setTool("erase"); });
  toolClear.addEventListener("click", function () {
    if (state.orderSolved) return;
    clearGrid();
  });

  btnSubmit.addEventListener("click", checkSubmission);
  btnNextOrder.addEventListener("click", advanceOrder);

  btnLiveCounter.addEventListener("click", function () {
    state.liveCounter = !state.liveCounter;
    updateLiveMeterUI();
  });

  btnMute.addEventListener("click", function () {
    SoundFX.muted = !SoundFX.muted;
    btnMute.setAttribute("aria-pressed", String(SoundFX.muted));
    btnMute.textContent = SoundFX.muted ? "🔇 Mudo" : "🔊 Som ligado";
  });

  btnRestart.addEventListener("click", startRound);

  btnHelp.addEventListener("click", function () {
    helpModal.hidden = false;
    btnCloseHelp.focus();
  });

  btnCloseHelp.addEventListener("click", function () {
    helpModal.hidden = true;
    btnHelp.focus();
  });

  helpModal.addEventListener("click", function (event) {
    if (event.target === helpModal) helpModal.hidden = true;
  });

  btnPlayAgain.addEventListener("click", startRound);

  btnNextLevel.addEventListener("click", function () {
    const next = state.levelKey === "facil" ? "medio" : "dificil";
    state.levelKey = next;
    document.querySelectorAll("[data-level]").forEach((b) => {
      b.classList.toggle("active", b.dataset.level === next);
    });
    startRound();
  });

  window.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !helpModal.hidden) {
      helpModal.hidden = true;
      btnHelp.focus();
    }
  });

  window.addEventListener("resize", setupHiDPICanvas);

  // Inicialização
  setupHiDPICanvas();
  startRound();
  state.animFrameId = requestAnimationFrame(renderCanvas);
})();
