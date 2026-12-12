(function () {
  "use strict";

  const SLUG = "circuito-lanterna";
  const LOGICAL_WIDTH = 640;
  const LOGICAL_HEIGHT = 400;

  // Coordenadas lógicas da bancada
  const WIRE = { left: 112, right: 528, top: 96, bottom: 308 };
  const SLOT_RECT = { x: 238, y: 274, w: 164, h: 68 };
  const SWITCH_HIT = { x: 486, y: 150, w: 94, h: 104 };

  const MATERIALS = [
    {
      id: "cobre",
      name: "Cobre",
      icon: "🟠",
      conductor: true,
      brightness: 1.0,
      color: "#d97706",
      stroke: "#fde68a",
      explanation: "O cobre é um excelente condutor elétrico! Por isso é o metal mais usado dentro dos fios elétricos das casas."
    },
    {
      id: "clipe",
      name: "Clipe de metal",
      icon: "📎",
      conductor: true,
      brightness: 1.0,
      color: "#94a3b8",
      stroke: "#e2e8f0",
      explanation: "O clipe de aço é metálico e conduz eletricidade com facilidade, fechando o circuito e acendendo a lâmpada com brilho forte."
    },
    {
      id: "aluminio",
      name: "Papel alumínio",
      icon: "✨",
      conductor: true,
      brightness: 0.95,
      color: "#cbd5e1",
      stroke: "#f8fafc",
      explanation: "O alumínio é um metal condutor leve. Os elétrons passam livremente pela folha e acendem a lâmpada!"
    },
    {
      id: "grafite",
      name: "Grafite",
      icon: "✏️",
      conductor: true,
      brightness: 0.55,
      color: "#475569",
      stroke: "#94a3b8",
      explanation: "O grafite da ponta do lápis não é metal, mas conduz eletricidade! Como oferece mais resistência, a lâmpada acende com brilho moderado."
    },
    {
      id: "borracha",
      name: "Borracha",
      icon: "🧽",
      conductor: false,
      brightness: 0,
      color: "#fb7185",
      stroke: "#fecdd3",
      explanation: "A borracha é um isolante elétrico: ela bloqueia a passagem da corrente e protege contra choques (como em luvas e solados)."
    },
    {
      id: "plastico",
      name: "Plástico",
      icon: "📏",
      conductor: false,
      brightness: 0,
      color: "#38bdf8",
      stroke: "#bae6fd",
      explanation: "O plástico é um isolante elétrico. É exatamente por isso que ele reveste por fora os fios de cobre, tomadas e cabos de ferramentas!"
    },
    {
      id: "madeira",
      name: "Madeira seca",
      icon: "🪵",
      conductor: false,
      brightness: 0,
      color: "#92400e",
      stroke: "#fcd34d",
      explanation: "A madeira seca é isolante elétrica e impede a corrente de circular, mantendo a lâmpada apagada."
    }
  ];

  const SAFETY_QUESTIONS = [
    {
      title: "Capa protetora dos fios",
      desc: "Por que os fios elétricos de cobre têm uma capa de plástico ou borracha por fora?",
      options: [
        "Porque o plástico e a borracha são isolantes e evitam choques elétricos.",
        "Porque o plástico aumenta a velocidade dos elétrons no fio.",
        "Porque o cobre não conduz eletricidade sozinho."
      ],
      correct: 0,
      explain: "Exato! O cobre conduz a eletricidade por dentro, enquanto o plástico/borracha isola por fora para nossa segurança."
    },
    {
      title: "Cuidado com tomadas",
      desc: "Por que nunca devemos encostar objetos metálicos (como clipes ou garfos) em uma tomada?",
      options: [
        "Porque metais são isolantes e podem quebrar a tomada.",
        "Porque metais são ótimos condutores e podem causar um choque elétrico grave.",
        "Porque a tomada funciona com a mesma energia fraca de uma pilha."
      ],
      correct: 1,
      explain: "Correto! Metais conduzem eletricidade muito bem, e tomadas residenciais têm tensão alta e perigosa — diferente da pilha didática de 1,5 V."
    },
    {
      title: "Função do interruptor",
      desc: "O que acontece dentro da lanterna quando desligamos (abrimos) o interruptor?",
      options: [
        "A pilha perde toda a carga na mesma hora.",
        "O caminho do circuito é interrompido, impedindo a corrente elétrica de circular.",
        "Os fios de cobre se transformam em plástico isolante."
      ],
      correct: 1,
      explain: "Isso mesmo! O interruptor abre e fecha o circuito: quando está aberto, o ar separa os contatos e a corrente para."
    }
  ];

  // Sintetizador suave 100% offline via Web Audio API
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
      gain.gain.exponentialRampToValueAtTime(volume || 0.09, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    },

    playSwitch(closed) {
      this.tone(closed ? 580 : 380, 0.06, "triangle", 0.08, 0);
    },

    playDrop() {
      this.tone(440, 0.06, "sine", 0.07, 0);
    },

    playLightOn(strong) {
      this.tone(strong ? 660 : 520, 0.12, "sine", 0.08, 0);
      this.tone(strong ? 880 : 660, 0.16, "triangle", 0.08, 0.07);
    },

    playGood() {
      this.tone(523.25, 0.10, "triangle", 0.12, 0);
      this.tone(783.99, 0.16, "triangle", 0.12, 0.08);
    },

    playBad() {
      this.tone(240, 0.14, "sawtooth", 0.06, 0);
      this.tone(185, 0.20, "sine", 0.08, 0.10);
    },

    playVictory() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
        this.tone(n, 0.16, "triangle", 0.12, idx * 0.1);
      });
    }
  };

  const state = {
    mode: "lab", // "lab" | "missoes"
    switchClosed: false,
    slotMaterialId: null,
    testedIds: new Set(),
    labProgressSaved: false,
    // Missões
    missions: [],
    missionIndex: 0,
    missionSolved: false,
    score: 0,
    hits: 0,
    attempts: 0,
    missionsSaved: false,
    // Drag
    draggingId: null,
    dragMoved: false,
    dragStartX: 0,
    dragStartY: 0,
    hoveringSlot: false,
    // Animação
    electronPhase: 0,
    lastTime: 0
  };

  // DOM
  const canvas = document.getElementById("circuit-canvas");
  const ctx = canvas.getContext("2d");

  const hudLamp = document.getElementById("hud-lamp");
  const hudSwitch = document.getElementById("hud-switch");
  const hudStat3Label = document.getElementById("hud-stat3-label");
  const hudStat3Val = document.getElementById("hud-stat3-val");
  const hudScore = document.getElementById("hud-score");

  const btnSwitch = document.getElementById("btn-switch");
  const btnClearSlot = document.getElementById("btn-clear-slot");
  const materialsTray = document.getElementById("materials-tray");

  const labCard = document.getElementById("lab-card");
  const nbCondList = document.getElementById("nb-cond-list");
  const nbIsoList = document.getElementById("nb-iso-list");

  const missionCard = document.getElementById("mission-card");
  const missionBadge = document.getElementById("mission-badge");
  const missionTypePill = document.getElementById("mission-type-pill");
  const missionTitle = document.getElementById("mission-title");
  const missionDesc = document.getElementById("mission-desc");
  const missionActions = document.getElementById("mission-actions");
  const btnNextMission = document.getElementById("btn-next-mission");

  const feedbackBox = document.getElementById("feedback-box");
  const dragGhost = document.getElementById("drag-ghost");

  const btnMute = document.getElementById("btn-mute");
  const btnHelp = document.getElementById("btn-help");
  const btnReset = document.getElementById("btn-reset");

  const resultModal = document.getElementById("result-modal");
  const modalSummary = document.getElementById("modal-summary");
  const modalScore = document.getElementById("modal-score");
  const modalHits = document.getElementById("modal-hits");
  const modalAccuracy = document.getElementById("modal-accuracy");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnGoLab = document.getElementById("btn-go-lab");

  const helpModal = document.getElementById("help-modal");
  const btnCloseHelp = document.getElementById("btn-close-help");

  function getMaterial(id) {
    return MATERIALS.find((m) => m.id === id) || null;
  }

  function getCircuitBrightness() {
    if (!state.switchClosed || !state.slotMaterialId) return 0;
    const mat = getMaterial(state.slotMaterialId);
    return mat && mat.conductor ? mat.brightness : 0;
  }

  function isLightTheme() {
    return document.documentElement.getAttribute("data-hub-theme") === "light";
  }

  function setupHiDPICanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function setFeedback(kind, title, htmlBody) {
    feedbackBox.classList.remove("is-good", "is-bad");
    if (kind === "good") feedbackBox.classList.add("is-good");
    if (kind === "bad") feedbackBox.classList.add("is-bad");
    feedbackBox.innerHTML = "<strong>" + title + "</strong><p>" + htmlBody + "</p>";
  }

  function updateHUD() {
    const bright = getCircuitBrightness();
    hudLamp.textContent = bright >= 0.8 ? "Acesa (Forte)" : bright > 0 ? "Acesa (Média)" : "Apagada";
    hudSwitch.textContent = state.switchClosed ? "Fechado" : "Aberto";

    btnSwitch.classList.toggle("is-closed", state.switchClosed);
    btnSwitch.setAttribute("aria-pressed", String(state.switchClosed));
    btnSwitch.textContent = state.switchClosed
      ? "🟢 Interruptor: FECHADO (clique para abrir)"
      : "🔘 Interruptor: ABERTO (clique para fechar)";

    if (state.mode === "lab") {
      hudStat3Label.textContent = "Testados";
      hudStat3Val.textContent = state.testedIds.size + " / " + MATERIALS.length;
    } else {
      hudStat3Label.textContent = "Missão";
      hudStat3Val.textContent = Math.min(state.missionIndex + 1, state.missions.length) + " / " + state.missions.length;
    }

    hudScore.textContent = String(state.score);

    // Atualiza destaque da bandeja
    materialsTray.querySelectorAll(".mat-btn").forEach((btn) => {
      btn.classList.toggle("in-slot", btn.dataset.mat === state.slotMaterialId);
    });
  }

  function renderNotebook() {
    const conds = [];
    const isos = [];
    MATERIALS.forEach((m) => {
      if (!state.testedIds.has(m.id)) return;
      if (m.conductor) conds.push(m);
      else isos.push(m);
    });

    nbCondList.innerHTML = conds.length
      ? conds.map((m) => "<li>" + m.icon + " " + m.name + "</li>").join("")
      : '<li class="nb-empty">Nenhum testado ainda</li>';

    nbIsoList.innerHTML = isos.length
      ? isos.map((m) => "<li>" + m.icon + " " + m.name + "</li>").join("")
      : '<li class="nb-empty">Nenhum testado ainda</li>';
  }

  function evaluateActiveMaterial() {
    const mat = getMaterial(state.slotMaterialId);
    const bright = getCircuitBrightness();

    if (!mat) {
      if (state.switchClosed) {
        setFeedback(
          "neutral",
          "Circuito aberto na lacuna!",
          "O interruptor está fechado, mas falta encaixar um material entre as garras para completar o caminho."
        );
      }
      updateHUD();
      return;
    }

    if (!state.switchClosed) {
      setFeedback(
        "neutral",
        mat.icon + " " + mat.name + " encaixado na lacuna!",
        "Agora <strong>feche o interruptor</strong> (clicando nele na bancada ou no botão acima) para testar se a corrente elétrica passa."
      );
      updateHUD();
      return;
    }

    // Interruptor fechado + material encaixado => teste efetivado!
    const wasNew = !state.testedIds.has(mat.id);
    state.testedIds.add(mat.id);
    renderNotebook();

    if (bright > 0) {
      SoundFX.playLightOn(bright >= 0.8);
      if (state.mode === "lab") {
        if (wasNew) state.score += 30;
        setFeedback(
          "good",
          "⚡ " + mat.name + " é CONDUTOR!",
          mat.explanation
        );
      }
    } else {
      if (state.mode === "lab") {
        if (wasNew) state.score += 30;
        setFeedback(
          "bad",
          "🛡️ " + mat.name + " é ISOLANTE!",
          mat.explanation
        );
      }
    }

    if (state.mode === "lab" && state.testedIds.size === MATERIALS.length && !state.labProgressSaved) {
      state.labProgressSaved = true;
      if (window.HubBridge) {
        window.HubBridge.registrarProgresso(SLUG, {
          pontuacao: state.score,
          acertos: state.testedIds.size
        });
      }
      setFeedback(
        "good",
        "🎉 Todos os 7 materiais testados no Laboratório!",
        mat.explanation + " Agora experimente o modo <strong>2. Missões Desafio</strong> para testar seus conhecimentos!"
      );
    }

    updateHUD();
  }

  function placeMaterial(matId) {
    state.slotMaterialId = matId;
    SoundFX.playDrop();
    evaluateActiveMaterial();
  }

  function toggleSwitch() {
    state.switchClosed = !state.switchClosed;
    SoundFX.playSwitch(state.switchClosed);
    evaluateActiveMaterial();
  }

  // ==================== MODO 2: MISSÕES DESAFIO ====================
  function buildMissions() {
    const classMats = shuffle(MATERIALS).slice(0, 3);
    const list = [];

    // 3 Missões de Classificação
    classMats.forEach((m) => {
      list.push({
        type: "classificar",
        typeLabel: "Classificação",
        materialId: m.id,
        title: "Classifique: " + m.name,
        desc: "Encaixe " + m.icon + " " + m.name + " na lacuna, feche o interruptor, observe a lâmpada e responda se é condutor ou isolante."
      });
    });

    // 3 Missões de Conserto de Circuito
    list.push({
      type: "consertar",
      typeLabel: "Conserto",
      initSlot: "borracha",
      initSwitch: true,
      title: "A lanterna apagou!",
      desc: "Alguém colocou uma borracha na lacuna da lanterna. Troque por um material condutor até a lâmpada acender e confirme o conserto."
    });
    list.push({
      type: "consertar",
      typeLabel: "Conserto",
      initSlot: null,
      initSwitch: false,
      title: "Circuito totalmente aberto",
      desc: "A lacuna está vazia e o interruptor está aberto. Encaixe um condutor e feche o interruptor para acender a lanterna!"
    });
    list.push({
      type: "consertar",
      typeLabel: "Conserto",
      initSlot: "plastico",
      initSwitch: false,
      title: "Lanterna com plástico no contato",
      desc: "Substitua o plástico isolante por um material condutor e feche o interruptor para restaurar o brilho forte da lâmpada."
    });

    // 3 Perguntas de Segurança Elétrica
    SAFETY_QUESTIONS.forEach((q) => {
      list.push({
        type: "seguranca",
        typeLabel: "Segurança Elétrica",
        title: q.title,
        desc: q.desc,
        options: q.options,
        correct: q.correct,
        explain: q.explain
      });
    });

    return list;
  }

  function loadCurrentMission() {
    const m = state.missions[state.missionIndex];
    if (!m) {
      finishMissions();
      return;
    }

    state.missionSolved = false;
    btnNextMission.hidden = true;
    missionBadge.textContent = "MISSÃO " + (state.missionIndex + 1) + " / " + state.missions.length;
    missionTypePill.textContent = m.typeLabel;
    missionTitle.textContent = m.title;
    missionDesc.textContent = m.desc;
    missionActions.innerHTML = "";

    if (m.type === "classificar") {
      state.slotMaterialId = null;
      state.switchClosed = false;

      const btnCond = document.createElement("button");
      btnCond.type = "button";
      btnCond.className = "choice-btn choice-cond";
      btnCond.textContent = "⚡ É Condutor Elétrico";
      btnCond.addEventListener("click", function () { answerClassify(true); });

      const btnIso = document.createElement("button");
      btnIso.type = "button";
      btnIso.className = "choice-btn choice-iso";
      btnIso.textContent = "🛡️ É Isolante Elétrico";
      btnIso.addEventListener("click", function () { answerClassify(false); });

      missionActions.appendChild(btnCond);
      missionActions.appendChild(btnIso);
    } else if (m.type === "consertar") {
      state.slotMaterialId = m.initSlot;
      state.switchClosed = m.initSwitch;

      const btnConfirm = document.createElement("button");
      btnConfirm.type = "button";
      btnConfirm.className = "btn-primary";
      btnConfirm.textContent = "✅ Confirmar Lanterna Acesa";
      btnConfirm.addEventListener("click", answerRepair);
      missionActions.appendChild(btnConfirm);
    } else if (m.type === "seguranca") {
      m.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.textContent = opt;
        btn.addEventListener("click", function () { answerSafety(idx); });
        missionActions.appendChild(btn);
      });
    }

    updateHUD();
    setFeedback("neutral", "Nova missão na bancada!", m.desc);
  }

  function lockMissionButtons() {
    missionActions.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    btnNextMission.hidden = false;
  }

  function answerClassify(choseConductor) {
    if (state.missionSolved) return;
    const m = state.missions[state.missionIndex];
    const mat = getMaterial(m.materialId);
    state.attempts += 1;

    if (choseConductor === mat.conductor) {
      state.missionSolved = true;
      state.hits += 1;
      state.score += 100;
      SoundFX.playGood();
      setFeedback("good", "✅ Correto! (+100 pts)", mat.explanation);
      lockMissionButtons();
    } else {
      SoundFX.playBad();
      setFeedback(
        "bad",
        "Ops! Teste na bancada primeiro.",
        "Encaixe <strong>" + mat.name + "</strong> na lacuna, feche o interruptor e veja se a lâmpada acende antes de responder!"
      );
    }
    updateHUD();
  }

  function answerRepair() {
    if (state.missionSolved) return;
    state.attempts += 1;
    const bright = getCircuitBrightness();
    const mat = getMaterial(state.slotMaterialId);

    if (bright > 0 && mat) {
      state.missionSolved = true;
      state.hits += 1;
      state.score += 120;
      SoundFX.playGood();
      setFeedback(
        "good",
        "💡 Lanterna consertada! (+120 pts)",
        "Você fechou o circuito usando <strong>" + mat.name + "</strong> (condutor). " + mat.explanation
      );
      lockMissionButtons();
    } else {
      SoundFX.playBad();
      const reason = !state.switchClosed
        ? "o <strong>interruptor ainda está aberto</strong>"
        : !mat
          ? "a <strong>lacuna está vazia</strong>"
          : "<strong>" + mat.name + " é isolante</strong> e bloqueia a corrente";
      setFeedback(
        "bad",
        "A lâmpada ainda está apagada!",
        "Verifique a bancada: " + reason + ". Feche o interruptor e encaixe um material condutor!"
      );
    }
    updateHUD();
  }

  function answerSafety(idx) {
    if (state.missionSolved) return;
    const m = state.missions[state.missionIndex];
    state.attempts += 1;

    if (idx === m.correct) {
      state.missionSolved = true;
      state.hits += 1;
      state.score += 110;
      SoundFX.playGood();
      setFeedback("good", "🛡️ Segurança em primeiro lugar! (+110 pts)", m.explain);
      lockMissionButtons();
    } else {
      SoundFX.playBad();
      setFeedback("bad", "Pense com calma!", "Releia a função dos materiais condutores e isolantes e tente outra alternativa.");
    }
    updateHUD();
  }

  function finishMissions() {
    if (!state.missionsSaved) {
      state.missionsSaved = true;
      if (window.HubBridge) {
        window.HubBridge.registrarProgresso(SLUG, {
          pontuacao: state.score,
          acertos: state.hits
        });
      }
    }
    SoundFX.playVictory();
    const acc = state.attempts > 0 ? Math.round((state.hits / state.attempts) * 100) : 100;
    modalScore.textContent = String(state.score);
    modalHits.textContent = state.hits + " / " + state.missions.length;
    modalAccuracy.textContent = acc + "%";
    modalSummary.textContent =
      "Você classificou materiais, consertou circuitos abertos e mandou bem nas regras de segurança elétrica!";
    resultModal.hidden = false;
  }

  function startMode(mode) {
    resultModal.hidden = true;
    state.mode = mode;
    document.querySelectorAll("[data-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.mode === mode);
    });

    if (mode === "lab") {
      labCard.hidden = false;
      missionCard.hidden = true;
      state.slotMaterialId = null;
      state.switchClosed = false;
      renderNotebook();
      updateHUD();
      setFeedback(
        "neutral",
        "Modo Laboratório Livre",
        "Arraste ou toque em qualquer material da bandeja para encaixá-lo na lacuna e feche o interruptor para observar os elétrons."
      );
    } else {
      labCard.hidden = true;
      missionCard.hidden = false;
      state.missions = buildMissions();
      state.missionIndex = 0;
      state.score = 0;
      state.hits = 0;
      state.attempts = 0;
      state.missionsSaved = false;
      loadCurrentMission();
    }
  }

  // ==================== RENDERIZAÇÃO DA BANCADA EM CANVAS HIDPI ====================
  function getPointOnCircuit(t) {
    // Percorre o retângulo no sentido horário começando da pilha (topo-esquerda)
    const w = WIRE.right - WIRE.left;
    const h = WIRE.bottom - WIRE.top;
    const perim = 2 * (w + h);
    let d = ((t % 1) + 1) % 1 * perim;

    if (d <= w) return { x: WIRE.left + d, y: WIRE.top };
    d -= w;
    if (d <= h) return { x: WIRE.right, y: WIRE.top + d };
    d -= h;
    if (d <= w) return { x: WIRE.right - d, y: WIRE.bottom };
    d -= w;
    return { x: WIRE.left, y: WIRE.bottom - d };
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

  function renderCanvas(now) {
    const dt = state.lastTime ? Math.min(0.05, (now - state.lastTime) / 1000) : 0.016;
    state.lastTime = now;

    const bright = getCircuitBrightness();
    if (bright > 0) {
      state.electronPhase = (state.electronPhase + dt * (0.14 + bright * 0.22)) % 1;
    }

    const light = isLightTheme();
    const colors = light
      ? {
          bg: "#e2e8f0",
          board: "#f8fafc",
          wireOff: "#64748b",
          wireOn: "#0284c7",
          text: "#0f172a",
          muted: "#475569"
        }
      : {
          bg: "#081224",
          board: "#0c1a33",
          wireOff: "#475569",
          wireOn: "#38bdf8",
          text: "#f8fafc",
          muted: "#94a3b8"
        };

    // Fundo da bancada
    ctx.fillStyle = colors.board;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Fios do circuito (deixando a abertura do interruptor e da lacuna)
    ctx.strokeStyle = bright > 0 ? colors.wireOn : colors.wireOff;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Segmento esquerdo-topo-direita até terminal superior do interruptor
    ctx.beginPath();
    ctx.moveTo(WIRE.left, 152);
    ctx.lineTo(WIRE.left, WIRE.top);
    ctx.lineTo(WIRE.right, WIRE.top);
    ctx.lineTo(WIRE.right, 174);
    ctx.stroke();

    // Segmento do terminal inferior do interruptor até a garra direita da lacuna
    ctx.beginPath();
    ctx.moveTo(WIRE.right, 232);
    ctx.lineTo(WIRE.right, WIRE.bottom);
    ctx.lineTo(SLOT_RECT.x + SLOT_RECT.w, WIRE.bottom);
    ctx.stroke();

    // Segmento da garra esquerda da lacuna até polo negativo da pilha
    ctx.beginPath();
    ctx.moveTo(SLOT_RECT.x, WIRE.bottom);
    ctx.lineTo(WIRE.left, WIRE.bottom);
    ctx.lineTo(WIRE.left, 250);
    ctx.stroke();

    // Elétrons em movimento quando há corrente elétrica
    if (bright > 0) {
      const count = 18;
      ctx.fillStyle = "#fde047";
      for (let i = 0; i < count; i += 1) {
        const pt = getPointOnCircuit(state.electronPhase + i / count);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Pilha 1,5 V na esquerda
    ctx.save();
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(WIRE.left - 12, 144, 24, 10);
    drawRoundedRect(WIRE.left - 28, 154, 56, 98, 10);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.stroke();

    drawRoundedRect(WIRE.left - 28, 154, 56, 34, 8);
    ctx.fillStyle = "#f59e0b";
    ctx.fill();

    ctx.font = '900 18px ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#0f172a";
    ctx.fillText("+", WIRE.left, 171);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText("−", WIRE.left, 234);
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("1,5 V", WIRE.left, 206);
    ctx.restore();

    // Lâmpada da Lanterna no topo
    const bulbX = 320;
    const bulbY = WIRE.top;
    ctx.save();
    if (bright > 0) {
      const haloR = 38 + bright * 44 + Math.sin(now / 180) * 3;
      const grad = ctx.createRadialGradient(bulbX, bulbY - 8, 6, bulbX, bulbY - 8, haloR);
      grad.addColorStop(0, "rgba(254, 240, 138, " + (0.85 * bright) + ")");
      grad.addColorStop(0.55, "rgba(250, 204, 21, " + (0.34 * bright) + ")");
      grad.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bulbX, bulbY - 8, haloR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bulbo de vidro
    ctx.fillStyle = bright > 0
      ? (bright >= 0.8 ? "#fef08a" : "#fde68a")
      : (light ? "#e2e8f0" : "#1e293b");
    ctx.strokeStyle = bright > 0 ? "#facc15" : "#94a3b8";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(bulbX, bulbY - 10, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Filamento interno
    ctx.strokeStyle = bright > 0 ? "#b45309" : "#64748b";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(bulbX - 8, bulbY + 4);
    ctx.lineTo(bulbX - 6, bulbY - 12);
    ctx.lineTo(bulbX, bulbY - 18);
    ctx.lineTo(bulbX + 6, bulbY - 12);
    ctx.lineTo(bulbX + 8, bulbY + 4);
    ctx.stroke();

    // Soquete metálico
    ctx.fillStyle = "#64748b";
    ctx.fillRect(bulbX - 13, bulbY + 12, 26, 14);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(bulbX - 13, bulbY + 12, 26, 14);

    ctx.font = '800 12px system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = colors.muted;
    ctx.fillText("LÂMPADA", bulbX, bulbY - 46);
    ctx.restore();

    // Interruptor interativo na direita
    ctx.save();
    ctx.fillStyle = state.switchClosed ? "#22c55e" : "#f43f5e";
    ctx.beginPath();
    ctx.arc(WIRE.right, 174, 6, 0, Math.PI * 2);
    ctx.arc(WIRE.right, 232, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = state.switchClosed ? "#22c55e" : "#f43f5e";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(WIRE.right, 232);
    if (state.switchClosed) {
      ctx.lineTo(WIRE.right, 174);
    } else {
      ctx.lineTo(WIRE.right + 34, 182);
    }
    ctx.stroke();

    ctx.font = '800 11px system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = state.switchClosed ? "#22c55e" : "#f43f5e";
    ctx.fillText(state.switchClosed ? "FECHADO" : "ABERTO", WIRE.right + 14, 256);
    ctx.fillStyle = colors.muted;
    ctx.fillText("(toque)", WIRE.right + 14, 270);
    ctx.restore();

    // Lacuna de Teste (Garras Jacaré) na base
    ctx.save();
    drawRoundedRect(SLOT_RECT.x, SLOT_RECT.y, SLOT_RECT.w, SLOT_RECT.h, 14);
    ctx.fillStyle = state.hoveringSlot
      ? "rgba(251, 191, 36, 0.22)"
      : (light ? "rgba(15, 23, 42, 0.06)" : "rgba(15, 23, 42, 0.72)");
    ctx.fill();
    ctx.strokeStyle = state.hoveringSlot ? "#fbbf24" : "#64748b";
    ctx.lineWidth = state.hoveringSlot ? 3 : 2;
    ctx.setLineDash([7, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Garras metálicas esquerda e direita
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(SLOT_RECT.x - 10, WIRE.bottom - 8, 16, 16);
    ctx.fillRect(SLOT_RECT.x + SLOT_RECT.w - 6, WIRE.bottom - 8, 16, 16);

    const mat = getMaterial(state.slotMaterialId);
    if (mat) {
      drawRoundedRect(SLOT_RECT.x + 14, SLOT_RECT.y + 14, SLOT_RECT.w - 28, SLOT_RECT.h - 28, 10);
      ctx.fillStyle = mat.color;
      ctx.fill();
      ctx.strokeStyle = mat.stroke;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.font = '800 13px system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(mat.icon + " " + mat.name, SLOT_RECT.x + SLOT_RECT.w / 2, SLOT_RECT.y + SLOT_RECT.h / 2);
    } else {
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = colors.muted;
      ctx.fillText("LACUNA DE TESTE", SLOT_RECT.x + SLOT_RECT.w / 2, SLOT_RECT.y + 26);
      ctx.fillText("(arraste ou toque um material)", SLOT_RECT.x + SLOT_RECT.w / 2, SLOT_RECT.y + 44);
    }

    ctx.font = '800 11px system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = colors.muted;
    ctx.fillText("LACUNA DO CIRCUITO", SLOT_RECT.x + SLOT_RECT.w / 2, SLOT_RECT.y + SLOT_RECT.h + 16);
    ctx.restore();

    requestAnimationFrame(renderCanvas);
  }

  // ==================== INTERAÇÃO CANVAS + BANDEJA (DRAG & TAP) ====================
  function clientToLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { lx: -1, ly: -1 };
    return {
      lx: ((clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
      ly: ((clientY - rect.top) / rect.height) * LOGICAL_HEIGHT
    };
  }

  function isPointOverCanvasSlot(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
      return false;
    }
    const pos = clientToLogical(clientX, clientY);
    return (
      pos.lx >= SLOT_RECT.x - 40 &&
      pos.lx <= SLOT_RECT.x + SLOT_RECT.w + 40 &&
      pos.ly >= SLOT_RECT.y - 40 &&
      pos.ly <= SLOT_RECT.y + SLOT_RECT.h + 40
    );
  }

  canvas.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    const pos = clientToLogical(event.clientX, event.clientY);
    if (
      pos.lx >= SWITCH_HIT.x &&
      pos.lx <= SWITCH_HIT.x + SWITCH_HIT.w &&
      pos.ly >= SWITCH_HIT.y &&
      pos.ly <= SWITCH_HIT.y + SWITCH_HIT.h
    ) {
      toggleSwitch();
      return;
    }
    if (
      pos.lx >= SLOT_RECT.x &&
      pos.lx <= SLOT_RECT.x + SLOT_RECT.w &&
      pos.ly >= SLOT_RECT.y &&
      pos.ly <= SLOT_RECT.y + SLOT_RECT.h &&
      state.slotMaterialId
    ) {
      state.slotMaterialId = null;
      SoundFX.playDrop();
      updateHUD();
    }
  });

  function buildMaterialsTray() {
    materialsTray.innerHTML = "";
    MATERIALS.forEach((mat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mat-btn";
      btn.dataset.mat = mat.id;
      btn.setAttribute("aria-label", "Testar " + mat.name + " na lacuna do circuito");
      btn.innerHTML = '<span class="mat-icon" aria-hidden="true">' + mat.icon + '</span><span class="mat-name">' + mat.name + "</span>";

      btn.addEventListener("pointerdown", function (event) {
        if (event.button && event.button !== 0) return;
        state.draggingId = mat.id;
        state.dragMoved = false;
        state.dragStartX = event.clientX;
        state.dragStartY = event.clientY;
        dragGhost.textContent = mat.icon + " " + mat.name;
      });

      // Suporte total a teclado (Enter / Espaço)
      btn.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          placeMaterial(mat.id);
        }
      });

      materialsTray.appendChild(btn);
    });
  }

  window.addEventListener("pointermove", function (event) {
    if (!state.draggingId) return;
    const dist = Math.hypot(event.clientX - state.dragStartX, event.clientY - state.dragStartY);
    if (dist > 8) {
      state.dragMoved = true;
      dragGhost.hidden = false;
      dragGhost.style.left = event.clientX + "px";
      dragGhost.style.top = event.clientY + "px";
      state.hoveringSlot = isPointOverCanvasSlot(event.clientX, event.clientY);
    }
  });

  window.addEventListener("pointerup", function (event) {
    if (!state.draggingId) return;
    const matId = state.draggingId;
    const moved = state.dragMoved;
    state.draggingId = null;
    state.dragMoved = false;
    state.hoveringSlot = false;
    dragGhost.hidden = true;

    if (!moved) {
      // Toque/clique rápido: encaixa direto na lacuna
      placeMaterial(matId);
    } else if (isPointOverCanvasSlot(event.clientX, event.clientY)) {
      placeMaterial(matId);
    }
  });

  window.addEventListener("pointercancel", function () {
    state.draggingId = null;
    state.dragMoved = false;
    state.hoveringSlot = false;
    dragGhost.hidden = true;
  });

  // ==================== CONTROLES ====================
  document.querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", function () {
      const m = btn.dataset.mode;
      if (!m || m === state.mode) return;
      startMode(m);
    });
  });

  btnSwitch.addEventListener("click", toggleSwitch);

  btnClearSlot.addEventListener("click", function () {
    state.slotMaterialId = null;
    SoundFX.playDrop();
    updateHUD();
  });

  btnNextMission.addEventListener("click", function () {
    state.missionIndex += 1;
    loadCurrentMission();
  });

  btnMute.addEventListener("click", function () {
    SoundFX.muted = !SoundFX.muted;
    btnMute.setAttribute("aria-pressed", String(SoundFX.muted));
    btnMute.textContent = SoundFX.muted ? "🔇 Mudo" : "🔊 Som ligado";
  });

  btnReset.addEventListener("click", function () {
    if (state.mode === "lab") {
      state.testedIds.clear();
      state.score = 0;
      startMode("lab");
    } else {
      startMode("missoes");
    }
  });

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

  btnPlayAgain.addEventListener("click", function () { startMode("missoes"); });
  btnGoLab.addEventListener("click", function () { startMode("lab"); });

  window.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !helpModal.hidden) {
      helpModal.hidden = true;
      btnHelp.focus();
    }
  });

  window.addEventListener("resize", setupHiDPICanvas);

  // Inicialização
  setupHiDPICanvas();
  buildMaterialsTray();
  startMode("lab");
  requestAnimationFrame(renderCanvas);
})();
