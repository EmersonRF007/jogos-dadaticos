(function () {
  "use strict";

  const SLUG = "batalha-naval-cartesiano";
  const LOGICAL_WIDTH = 580;
  const LOGICAL_HEIGHT = 580;
  const PADDING = { left: 68, right: 34, top: 34, bottom: 66 };
  const PLOT_SIZE = LOGICAL_WIDTH - PADDING.left - PADDING.right; // 478 (quadrado perfeito)

  const LEVELS = {
    facil: {
      id: "facil",
      label: "Fácil (5×5)",
      gridMax: 5,
      timed: false,
      timeLimit: 0,
      basePoints: 100,
      streakBonus: 15,
      ships: [
        { name: "Fragata", size: 2 },
        { name: "Corveta", size: 2 },
        { name: "Submarino", size: 2 }
      ]
    },
    medio: {
      id: "medio",
      label: "Médio (8×8)",
      gridMax: 8,
      timed: false,
      timeLimit: 0,
      basePoints: 120,
      streakBonus: 20,
      ships: [
        { name: "Contratorpedeiro", size: 3 },
        { name: "Fragata", size: 2 },
        { name: "Corveta", size: 2 },
        { name: "Submarino", size: 2 }
      ]
    },
    dificil: {
      id: "dificil",
      label: "Difícil (10×10)",
      gridMax: 10,
      timed: true,
      timeLimit: 150,
      basePoints: 150,
      streakBonus: 35,
      ships: [
        { name: "Porta-Aviões", size: 3 },
        { name: "Cruzador", size: 3 },
        { name: "Fragata", size: 2 },
        { name: "Corveta", size: 2 },
        { name: "Submarino", size: 2 }
      ]
    }
  };

  // Sintetizador leve 100% offline via Web Audio API
  const SoundFX = {
    ctx: null,
    muted: false,

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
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
      gain.gain.exponentialRampToValueAtTime(volume || 0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    },

    playHit() {
      this.tone(523.25, 0.11, "triangle", 0.14, 0);
      this.tone(783.99, 0.16, "triangle", 0.14, 0.08);
    },

    playSunk() {
      this.tone(523.25, 0.10, "triangle", 0.14, 0);
      this.tone(659.25, 0.10, "triangle", 0.14, 0.09);
      this.tone(783.99, 0.12, "triangle", 0.15, 0.18);
      this.tone(1046.5, 0.24, "sine", 0.15, 0.28);
    },

    playMiss() {
      this.tone(240, 0.16, "sawtooth", 0.07, 0);
      this.tone(175, 0.22, "sine", 0.09, 0.10);
    },

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.tone(n, 0.18, "triangle", 0.14, idx * 0.11);
      });
    },

    playTimeout() {
      this.tone(330, 0.18, "sawtooth", 0.08, 0);
      this.tone(261.63, 0.22, "sawtooth", 0.08, 0.18);
      this.tone(196, 0.32, "sine", 0.09, 0.36);
    }
  };

  // Estado principal do jogo
  const state = {
    levelKey: "facil",
    selectedMode: "ler", // "ler" | "marcar" | "alternado"
    activeMode: "ler",   // "ler" | "marcar"
    ships: [],
    targetQueue: [],
    currentTarget: null,
    hits: 0,
    attempts: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    finished: false,
    progressSaved: false,
    timeRemaining: 0,
    timerId: null,
    hoverCoord: null,
    pulses: [],
    splashes: [],
    errorGuide: null,
    animFrameId: null
  };

  // Referências de DOM
  const canvas = document.getElementById("cartesian-canvas");
  const ctx = canvas.getContext("2d");

  const hudScore = document.getElementById("hud-score");
  const hudTargets = document.getElementById("hud-targets");
  const hudShips = document.getElementById("hud-ships");
  const hudStreak = document.getElementById("hud-streak");
  const hudTimerCard = document.getElementById("hud-timer-card");
  const hudTimer = document.getElementById("hud-timer");

  const missionModeBadge = document.getElementById("mission-mode-badge");
  const missionTitle = document.getElementById("mission-title");
  const missionPrompt = document.getElementById("mission-prompt");
  const targetCoordBox = document.getElementById("target-coord-box");
  const targetXVal = document.getElementById("target-x-val");
  const targetYVal = document.getElementById("target-y-val");
  const coordForm = document.getElementById("coord-form");
  const inputX = document.getElementById("input-x");
  const inputY = document.getElementById("input-y");
  const padX = document.getElementById("pad-x");
  const padY = document.getElementById("pad-y");
  const btnFire = document.getElementById("btn-fire");
  const mode2Helper = document.getElementById("mode2-helper");
  const hoverReadout = document.getElementById("hover-readout");

  const feedbackBox = document.getElementById("feedback-box");
  const fleetList = document.getElementById("fleet-list");
  const fleetBonusPill = document.getElementById("fleet-bonus-pill");

  const btnMute = document.getElementById("btn-mute");
  const btnHelp = document.getElementById("btn-help");
  const btnRestart = document.getElementById("btn-restart");
  const resultModal = document.getElementById("result-modal");
  const modalEmoji = document.getElementById("modal-emoji");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalScore = document.getElementById("modal-score");
  const modalAccuracy = document.getElementById("modal-accuracy");
  const modalBestStreak = document.getElementById("modal-best-streak");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnNextLevel = document.getElementById("btn-next-level");

  const helpModal = document.getElementById("help-modal");
  const btnCloseHelp = document.getElementById("btn-close-help");

  function getLevel() {
    return LEVELS[state.levelKey];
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

  function getStep() {
    return PLOT_SIZE / getLevel().gridMax;
  }

  function coordToPixel(gx, gy) {
    const step = getStep();
    return {
      px: PADDING.left + gx * step,
      py: LOGICAL_HEIGHT - PADDING.bottom - gy * step
    };
  }

  function clientToLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { lx: -1, ly: -1 };
    return {
      lx: ((clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
      ly: ((clientY - rect.top) / rect.height) * LOGICAL_HEIGHT
    };
  }

  function logicalToNearestCoord(lx, ly) {
    const max = getLevel().gridMax;
    const step = getStep();
    const rawX = (lx - PADDING.left) / step;
    const rawY = (LOGICAL_HEIGHT - PADDING.bottom - ly) / step;
    const gx = Math.round(rawX);
    const gy = Math.round(rawY);

    if (gx < 0 || gx > max || gy < 0 || gy > max) return null;

    const pt = coordToPixel(gx, gy);
    const dist = Math.hypot(lx - pt.px, ly - pt.py);
    const maxRadius = Math.max(16, step * 0.44);
    if (dist > maxRadius) return null;

    return { x: gx, y: gy };
  }

  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function generateFleet() {
    const level = getLevel();
    const max = level.gridMax;
    const occupied = new Set();
    const ships = [];

    for (let sIdx = 0; sIdx < level.ships.length; sIdx += 1) {
      const def = level.ships[sIdx];
      let placed = null;

      for (let attempt = 0; attempt < 250; attempt += 1) {
        const horizontal = Math.random() < 0.5;
        const startX = horizontal
          ? 1 + Math.floor(Math.random() * (max - def.size + 1))
          : 1 + Math.floor(Math.random() * max);
        const startY = horizontal
          ? 1 + Math.floor(Math.random() * max)
          : 1 + Math.floor(Math.random() * (max - def.size + 1));

        const cells = [];
        let valid = true;

        for (let k = 0; k < def.size; k += 1) {
          const cx = horizontal ? startX + k : startX;
          const cy = horizontal ? startY : startY + k;
          const key = cx + "," + cy;
          if (cx < 1 || cx > max || cy < 1 || cy > max || occupied.has(key)) {
            valid = false;
            break;
          }
          cells.push({ x: cx, y: cy, hit: false, shipIndex: sIdx });
        }

        if (valid) {
          placed = {
            index: sIdx,
            name: def.name,
            size: def.size,
            horizontal: horizontal,
            cells: cells,
            sunk: false
          };
          cells.forEach((c) => occupied.add(c.x + "," + c.y));
          break;
        }
      }

      if (placed) {
        ships.push(placed);
      }
    }

    return ships;
  }

  function buildTouchPads() {
    const max = getLevel().gridMax;
    inputX.max = String(max);
    inputY.max = String(max);
    padX.innerHTML = "";
    padY.innerHTML = "";

    for (let v = 0; v <= max; v += 1) {
      const btnX = document.createElement("button");
      btnX.type = "button";
      btnX.className = "pad-btn";
      btnX.textContent = String(v);
      btnX.dataset.val = String(v);
      btnX.setAttribute("aria-label", "Selecionar X igual a " + v);
      btnX.addEventListener("click", function () {
        inputX.value = String(v);
        syncPadHighlights();
      });
      padX.appendChild(btnX);

      const btnY = document.createElement("button");
      btnY.type = "button";
      btnY.className = "pad-btn";
      btnY.textContent = String(v);
      btnY.dataset.val = String(v);
      btnY.setAttribute("aria-label", "Selecionar Y igual a " + v);
      btnY.addEventListener("click", function () {
        inputY.value = String(v);
        syncPadHighlights();
      });
      padY.appendChild(btnY);
    }
  }

  function syncPadHighlights() {
    const vx = inputX.value.trim();
    const vy = inputY.value.trim();
    padX.querySelectorAll(".pad-btn").forEach((b) => {
      b.classList.toggle("selected-x", vx !== "" && b.dataset.val === vx);
    });
    padY.querySelectorAll(".pad-btn").forEach((b) => {
      b.classList.toggle("selected-y", vy !== "" && b.dataset.val === vy);
    });
  }

  function formatTime(totalSeconds) {
    const secs = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function stopTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function startTimerIfNeeded() {
    stopTimer();
    const level = getLevel();
    if (!level.timed) {
      hudTimerCard.hidden = true;
      hudTimerCard.classList.remove("timer-warning");
      return;
    }
    state.timeRemaining = level.timeLimit;
    hudTimerCard.hidden = false;
    hudTimer.textContent = formatTime(state.timeRemaining);
    hudTimerCard.classList.remove("timer-warning");

    state.timerId = setInterval(function () {
      if (state.finished) {
        stopTimer();
        return;
      }
      state.timeRemaining -= 1;
      hudTimer.textContent = formatTime(state.timeRemaining);
      hudTimerCard.classList.toggle("timer-warning", state.timeRemaining <= 25);
      if (state.timeRemaining <= 0) {
        stopTimer();
        finishGame(false);
      }
    }, 1000);
  }

  function setFeedback(kind, title, htmlBody) {
    feedbackBox.classList.remove("is-good", "is-bad");
    if (kind === "good") feedbackBox.classList.add("is-good");
    if (kind === "bad") feedbackBox.classList.add("is-bad");
    feedbackBox.innerHTML = "<strong>" + title + "</strong><p>" + htmlBody + "</p>";
  }

  function renderFleetList() {
    fleetList.innerHTML = "";
    state.ships.forEach((ship) => {
      const li = document.createElement("li");
      li.className = "fleet-item" + (ship.sunk ? " sunk" : "");

      const nameSpan = document.createElement("span");
      nameSpan.textContent = ship.sunk ? "⚓ " + ship.name + " (afundado)" : ship.name;

      const pips = document.createElement("span");
      pips.className = "ship-pips";
      ship.cells.forEach((cell) => {
        const pip = document.createElement("span");
        pip.className = "ship-pip" + (cell.hit ? " hit" : "");
        pips.appendChild(pip);
      });

      li.appendChild(nameSpan);
      li.appendChild(pips);
      fleetList.appendChild(li);
    });
  }

  function updateHUD() {
    const totalTargets = state.ships.reduce((acc, s) => acc + s.cells.length, 0);
    const sunkShips = state.ships.filter((s) => s.sunk).length;

    hudScore.textContent = String(state.score);
    hudTargets.textContent = state.hits + " / " + totalTargets;
    hudShips.textContent = sunkShips + " / " + state.ships.length;
    hudStreak.textContent = state.streak + "×";

    const showBonus = state.streak >= 2;
    fleetBonusPill.hidden = !showBonus;
    if (showBonus) {
      const bonusVal = state.streak * getLevel().streakBonus;
      fleetBonusPill.textContent = "Sequência " + state.streak + "× (+" + bonusVal + " pts)";
    }
  }

  function updateMissionUI() {
    if (!state.currentTarget) return;

    if (state.activeMode === "ler") {
      missionModeBadge.textContent = "MODO 1 • LER PAR ORDENADO";
      missionTitle.textContent = "Qual é o par ordenado do alvo?";
      missionPrompt.innerHTML =
        'Observe o alvo pulsante no plano e informe <strong class="tag-x">X (horizontal)</strong> e <strong class="tag-y">Y (vertical)</strong>.';
      targetCoordBox.hidden = true;
      coordForm.hidden = false;
      mode2Helper.hidden = true;
      btnFire.disabled = state.finished;
      inputX.value = "";
      inputY.value = "";
      syncPadHighlights();
    } else {
      missionModeBadge.textContent = "MODO 2 • MARCAR NO PLANO";
      missionTitle.textContent = "Toque no ponto exato do plano!";
      missionPrompt.innerHTML =
        'Encontre o cruzamento de <strong class="tag-x">X = ' +
        state.currentTarget.x +
        '</strong> (horizontal) com <strong class="tag-y">Y = ' +
        state.currentTarget.y +
        "</strong> (vertical).";
      targetCoordBox.hidden = false;
      targetXVal.textContent = String(state.currentTarget.x);
      targetYVal.textContent = String(state.currentTarget.y);
      coordForm.hidden = true;
      mode2Helper.hidden = false;
      hoverReadout.innerHTML = "Mira atual: <strong>passe o cursor ou toque no plano</strong>";
    }
  }

  function pickNextTarget(shouldToggleAlternado) {
    if (state.targetQueue.length === 0) {
      state.currentTarget = null;
      finishGame(true);
      return;
    }

    state.currentTarget = state.targetQueue.shift();
    if (state.selectedMode === "alternado" && shouldToggleAlternado) {
      state.activeMode = state.activeMode === "ler" ? "marcar" : "ler";
    } else if (state.selectedMode !== "alternado") {
      state.activeMode = state.selectedMode;
    }

    updateMissionUI();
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

  function finishGame(won) {
    state.finished = true;
    stopTimer();
    btnFire.disabled = true;

    const level = getLevel();
    let timeBonus = 0;
    if (won && level.timed && state.timeRemaining > 0) {
      timeBonus = state.timeRemaining * 5;
      state.score += timeBonus;
      updateHUD();
    }

    registerProgressIfNeeded();

    const accuracy = state.attempts > 0 ? Math.round((state.hits / state.attempts) * 100) : 100;
    modalScore.textContent = String(state.score);
    modalAccuracy.textContent = accuracy + "%";
    modalBestStreak.textContent = state.bestStreak + "×";

    if (won) {
      SoundFX.playVictory();
      modalEmoji.textContent = "🏆";
      modalTitle.textContent = "Frota Localizada!";
      modalSummary.textContent =
        "Você dominou o 1º quadrante no nível " +
        level.label +
        (timeBonus > 0 ? " e garantiu +" + timeBonus + " pts de bônus de tempo!" : "!");
    } else {
      SoundFX.playTimeout();
      modalEmoji.textContent = "⏱️";
      modalTitle.textContent = "Tempo Esgotado!";
      modalSummary.textContent =
        "Você localizou " +
        state.hits +
        " alvos antes do fim do cronômetro. Tente novamente para bater seu recorde!";
    }

    btnNextLevel.hidden = state.levelKey === "dificil";
    resultModal.hidden = false;
  }

  function handleGuess(gx, gy) {
    if (state.finished || !state.currentTarget) return;
    const max = getLevel().gridMax;
    if (!Number.isInteger(gx) || !Number.isInteger(gy) || gx < 0 || gx > max || gy < 0 || gy > max) {
      setFeedback(
        "bad",
        "Coordenada fora da grade!",
        "Informe números inteiros entre <strong>0</strong> e <strong>" + max + "</strong> para X e Y."
      );
      return;
    }

    state.attempts += 1;
    const target = state.currentTarget;

    if (gx === target.x && gy === target.y) {
      target.hit = true;
      state.hits += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.errorGuide = null;

      const level = getLevel();
      const streakPoints = state.streak >= 2 ? (state.streak - 1) * level.streakBonus : 0;
      const gained = level.basePoints + streakPoints;
      state.score += gained;

      state.pulses.push({
        x: gx,
        y: gy,
        color: "#22c55e",
        startedAt: performance.now()
      });

      const ship = state.ships[target.shipIndex];
      const justSunk = ship && !ship.sunk && ship.cells.every((c) => c.hit);
      if (justSunk) {
        ship.sunk = true;
        SoundFX.playSunk();
        setFeedback(
          "good",
          "⚓ " + ship.name + " afundado! (+" + gained + " pts)",
          "Excelente leitura do par ordenado <strong>(" +
            gx +
            ", " +
            gy +
            ")</strong>! Toda a embarcação foi descoberta."
        );
      } else {
        SoundFX.playHit();
        setFeedback(
          "good",
          "🎯 Acerto em (" + gx + ", " + gy + ")! (+" + gained + " pts)",
          streakPoints > 0
            ? "Sequência de <strong>" + state.streak + " acertos</strong> (+ " + streakPoints + " pts de bônus)!"
            : "Perfeito: primeiro X = " + gx + " (horizontal), depois Y = " + gy + " (vertical)."
        );
      }

      renderFleetList();
      updateHUD();
      pickNextTarget(true);
    } else {
      state.streak = 0;
      SoundFX.playMiss();

      state.splashes.push({
        x: gx,
        y: gy,
        startedAt: performance.now()
      });

      state.errorGuide = {
        x: gx,
        y: gy,
        startedAt: performance.now(),
        duration: 3600
      };

      const isSwapped = gx === target.y && gy === target.x && target.x !== target.y;
      if (isSwapped) {
        setFeedback(
          "bad",
          "Quase! Você inverteu X e Y (" + gx + ", " + gy + ").",
          "Lembre-se: <strong>primeiro o eixo X (horizontal), depois o eixo Y (vertical)</strong>. " +
            "O ponto (" + gx + ", " + gy + ") fica em X = " + gx + " e Y = " + gy + ", diferente do alvo!"
        );
      } else {
        setFeedback(
          "bad",
          "Água em (" + gx + ", " + gy + ")!",
          "Dica rápida: siga <strong>primeiro o eixo X (horizontal)</strong> partindo do 0 para a direita, " +
            "e <strong>depois o eixo Y (vertical)</strong> subindo até o ponto."
        );
      }

      updateHUD();
    }
  }

  function startNewGame() {
    resultModal.hidden = true;
    state.ships = generateFleet();
    const allCells = [];
    state.ships.forEach((ship) => {
      ship.cells.forEach((cell) => allCells.push(cell));
    });
    state.targetQueue = shuffle(allCells);
    state.currentTarget = null;
    state.hits = 0;
    state.attempts = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.finished = false;
    state.progressSaved = false;
    state.hoverCoord = null;
    state.pulses = [];
    state.splashes = [];
    state.errorGuide = null;
    state.activeMode = state.selectedMode === "alternado" ? "ler" : state.selectedMode;

    buildTouchPads();
    renderFleetList();
    startTimerIfNeeded();
    pickNextTarget(false);
    updateHUD();

    setFeedback(
      "neutral",
      "Nova frota posicionada no 1º Quadrante!",
      "Lembre-se sempre: <strong>primeiro o eixo X (horizontal), depois o eixo Y (vertical)</strong>."
    );
  }

  // ==================== RENDERIZAÇÃO EM CANVAS HIDPI ====================
  function drawArrowHead(x, y, angle, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-size, -size * 0.55);
    ctx.lineTo(-size, size * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawShipHull(ship, colors) {
    const first = coordToPixel(ship.cells[0].x, ship.cells[0].y);
    const last = coordToPixel(
      ship.cells[ship.cells.length - 1].x,
      ship.cells[ship.cells.length - 1].y
    );
    const step = getStep();
    const thickness = Math.min(28, step * 0.48);

    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = colors.shipStroke;
    ctx.lineWidth = thickness + 4;
    ctx.beginPath();
    ctx.moveTo(first.px, first.py);
    ctx.lineTo(last.px, last.py);
    ctx.stroke();

    ctx.strokeStyle = colors.shipFill;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(first.px, first.py);
    ctx.lineTo(last.px, last.py);
    ctx.stroke();
    ctx.restore();
  }

  function renderCanvas(now) {
    const light = isLightTheme();
    const colors = light
      ? {
          seaTop: "#e0f2fe",
          seaBottom: "#bae6fd",
          grid: "rgba(3, 105, 161, 0.22)",
          axisX: "#0284c7",
          axisY: "#d97706",
          label: "#0f172a",
          origin: "#334155",
          shipFill: "rgba(22, 163, 74, 0.28)",
          shipStroke: "#15803d",
          hitFill: "#16a34a",
          targetFill: "#e11d48",
          hoverFill: "rgba(2, 132, 199, 0.25)"
        }
      : {
          seaTop: "#0b1f3a",
          seaBottom: "#081427",
          grid: "rgba(56, 189, 248, 0.16)",
          axisX: "#38bdf8",
          axisY: "#fbbf24",
          label: "#cbd5e1",
          origin: "#94a3b8",
          shipFill: "rgba(34, 197, 94, 0.25)",
          shipStroke: "#22c55e",
          hitFill: "#22c55e",
          targetFill: "#f43f5e",
          hoverFill: "rgba(56, 189, 248, 0.28)"
        };

    const max = getLevel().gridMax;
    const step = getStep();

    // Fundo oceânico
    const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    grad.addColorStop(0, colors.seaTop);
    grad.addColorStop(1, colors.seaBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Linhas da grade
    ctx.strokeStyle = colors.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= max; i += 1) {
      const pX = coordToPixel(i, 0).px;
      const pY = coordToPixel(0, i).py;

      ctx.beginPath();
      ctx.moveTo(pX, PADDING.top);
      ctx.lineTo(pX, LOGICAL_HEIGHT - PADDING.bottom);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(PADDING.left, pY);
      ctx.lineTo(LOGICAL_WIDTH - PADDING.right, pY);
      ctx.stroke();
    }

    // Eixo X (horizontal)
    const origin = coordToPixel(0, 0);
    const xEnd = LOGICAL_WIDTH - PADDING.right + 14;
    const yEnd = PADDING.top - 14;

    ctx.strokeStyle = colors.axisX;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(origin.px, origin.py);
    ctx.lineTo(xEnd, origin.py);
    ctx.stroke();
    drawArrowHead(xEnd + 4, origin.py, 0, 10, colors.axisX);

    // Eixo Y (vertical)
    ctx.strokeStyle = colors.axisY;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(origin.px, origin.py);
    ctx.lineTo(origin.px, yEnd);
    ctx.stroke();
    drawArrowHead(origin.px, yEnd - 4, -Math.PI / 2, 10, colors.axisY);

    // Números dos eixos
    ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Origem (0)
    ctx.fillStyle = colors.origin;
    ctx.fillText("0", origin.px - 16, origin.py + 16);

    for (let i = 1; i <= max; i += 1) {
      const ptX = coordToPixel(i, 0);
      ctx.fillStyle = colors.axisX;
      ctx.fillText(String(i), ptX.px, origin.py + 20);

      const ptY = coordToPixel(0, i);
      ctx.fillStyle = colors.axisY;
      ctx.fillText(String(i), origin.px - 22, ptY.py);
    }

    // Rótulos dos eixos
    ctx.font = '800 13px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = colors.axisX;
    ctx.textAlign = "center";
    ctx.fillText("Eixo X (horizontal) →", PADDING.left + PLOT_SIZE / 2, LOGICAL_HEIGHT - 16);

    ctx.save();
    ctx.translate(18, PADDING.top + PLOT_SIZE / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = colors.axisY;
    ctx.fillText("Eixo Y (vertical) →", 0, 0);
    ctx.restore();

    // Navios já afundados (casco revelado)
    state.ships.forEach((ship) => {
      if (ship.sunk) {
        drawShipHull(ship, colors);
      }
    });

    // Pontos acertados
    state.ships.forEach((ship) => {
      ship.cells.forEach((cell) => {
        if (!cell.hit) return;
        const pt = coordToPixel(cell.x, cell.y);
        ctx.fillStyle = colors.hitFill;
        ctx.beginPath();
        ctx.arc(pt.px, pt.py, Math.min(10, step * 0.22), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    });

    // Guia visual de erro: caminho (0,0) -> (x,0) -> (x,y)
    if (state.errorGuide) {
      const elapsed = now - state.errorGuide.startedAt;
      if (elapsed < state.errorGuide.duration) {
        const alpha = 1 - Math.max(0, (elapsed - 2400) / 1200);
        const gx = state.errorGuide.x;
        const gy = state.errorGuide.y;
        const ptX = coordToPixel(gx, 0);
        const ptXY = coordToPixel(gx, gy);

        ctx.save();
        ctx.globalAlpha = Math.max(0.15, alpha);
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 3;

        // Horizontal (X)
        ctx.strokeStyle = colors.axisX;
        ctx.beginPath();
        ctx.moveTo(origin.px, origin.py);
        ctx.lineTo(ptX.px, ptX.py);
        ctx.stroke();

        // Vertical (Y)
        ctx.strokeStyle = colors.axisY;
        ctx.beginPath();
        ctx.moveTo(ptX.px, ptX.py);
        ctx.lineTo(ptXY.px, ptXY.py);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.arc(ptXY.px, ptXY.py, 7, 0, Math.PI * 2);
        ctx.fill();

        // Etiqueta do ponto clicado/digitado
        ctx.font = '800 12px ui-monospace, monospace';
        const tag = "(" + gx + ", " + gy + ")";
        const tagX = Math.min(LOGICAL_WIDTH - 48, ptXY.px + 14);
        const tagY = Math.max(24, ptXY.py - 16);
        ctx.fillStyle = light ? "#ffffff" : "#0f172a";
        ctx.fillRect(tagX - 24, tagY - 11, 48, 20);
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(tagX - 24, tagY - 11, 48, 20);
        ctx.fillStyle = "#f43f5e";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tag, tagX, tagY - 1);
        ctx.restore();
      } else {
        state.errorGuide = null;
      }
    }

    // Mira de hover/toque no Modo 2
    if (state.hoverCoord && !state.finished && state.activeMode === "marcar") {
      const h = state.hoverCoord;
      const pt = coordToPixel(h.x, h.y);
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = colors.axisX;
      ctx.beginPath();
      ctx.moveTo(pt.px, origin.py);
      ctx.lineTo(pt.px, pt.py);
      ctx.stroke();

      ctx.strokeStyle = colors.axisY;
      ctx.beginPath();
      ctx.moveTo(origin.px, pt.py);
      ctx.lineTo(pt.px, pt.py);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = colors.hoverFill;
      ctx.beginPath();
      ctx.arc(pt.px, pt.py, Math.min(18, step * 0.36), 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = colors.axisX;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pt.px, pt.py, Math.min(12, step * 0.24), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Alvo pulsante no Modo 1
    if (state.currentTarget && !state.finished && state.activeMode === "ler") {
      const t = state.currentTarget;
      const pt = coordToPixel(t.x, t.y);
      const wave = (Math.sin(now / 260) + 1) / 2; // 0..1

      // Guias suaves no nível Fácil para apoiar a alfabetização cartesiana
      if (state.levelKey === "facil") {
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = colors.axisX;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(pt.px, origin.py);
        ctx.lineTo(pt.px, pt.py);
        ctx.stroke();

        ctx.strokeStyle = colors.axisY;
        ctx.beginPath();
        ctx.moveTo(origin.px, pt.py);
        ctx.lineTo(pt.px, pt.py);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.strokeStyle = colors.targetFill;
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = 0.25 + 0.5 * (1 - wave);
      ctx.beginPath();
      ctx.arc(pt.px, pt.py, 11 + wave * 12, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.fillStyle = colors.targetFill;
      ctx.beginPath();
      ctx.arc(pt.px, pt.py, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Cruz de mira
      ctx.strokeStyle = colors.targetFill;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pt.px - 17, pt.py);
      ctx.lineTo(pt.px - 11, pt.py);
      ctx.moveTo(pt.px + 11, pt.py);
      ctx.lineTo(pt.px + 17, pt.py);
      ctx.moveTo(pt.px, pt.py - 17);
      ctx.lineTo(pt.px, pt.py - 11);
      ctx.moveTo(pt.px, pt.py + 11);
      ctx.lineTo(pt.px, pt.py + 17);
      ctx.stroke();
      ctx.restore();
    }

    // Anéis animados de acerto
    state.pulses = state.pulses.filter((p) => now - p.startedAt < 650);
    state.pulses.forEach((p) => {
      const progress = (now - p.startedAt) / 650;
      const pt = coordToPixel(p.x, p.y);
      ctx.save();
      ctx.globalAlpha = 1 - progress;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pt.px, pt.py, 8 + progress * 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // Ondas de água (erro)
    state.splashes = state.splashes.filter((s) => now - s.startedAt < 750);
    state.splashes.forEach((s) => {
      const progress = (now - s.startedAt) / 750;
      const pt = coordToPixel(s.x, s.y);
      ctx.save();
      ctx.globalAlpha = 1 - progress;
      ctx.strokeStyle = colors.axisX;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pt.px, pt.py, 6 + progress * 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    state.animFrameId = requestAnimationFrame(renderCanvas);
  }

  // ==================== EVENTOS ====================
  document.querySelectorAll("[data-level]").forEach((btn) => {
    btn.addEventListener("click", function () {
      const lvl = btn.dataset.level;
      if (!LEVELS[lvl] || lvl === state.levelKey) return;
      state.levelKey = lvl;
      document.querySelectorAll("[data-level]").forEach((b) => {
        b.classList.toggle("active", b.dataset.level === lvl);
      });
      startNewGame();
    });
  });

  document.querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", function () {
      const mode = btn.dataset.mode;
      if (!mode || mode === state.selectedMode) return;
      state.selectedMode = mode;
      state.activeMode = mode === "alternado" ? "ler" : mode;
      document.querySelectorAll("[data-mode]").forEach((b) => {
        b.classList.toggle("active", b.dataset.mode === mode);
      });
      state.hoverCoord = null;
      updateMissionUI();
    });
  });

  coordForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (state.activeMode !== "ler" || state.finished) return;
    const rawX = inputX.value.trim();
    const rawY = inputY.value.trim();
    if (rawX === "" || rawY === "") {
      setFeedback(
        "bad",
        "Preencha X e Y!",
        "Digite ou toque nos botões de <strong>X (horizontal)</strong> e <strong>Y (vertical)</strong> antes de disparar."
      );
      return;
    }
    handleGuess(Number(rawX), Number(rawY));
  });

  inputX.addEventListener("input", syncPadHighlights);
  inputY.addEventListener("input", syncPadHighlights);

  canvas.addEventListener("pointermove", function (event) {
    if (state.activeMode !== "marcar" || state.finished) return;
    const pos = clientToLogical(event.clientX, event.clientY);
    const coord = logicalToNearestCoord(pos.lx, pos.ly);
    state.hoverCoord = coord;
    if (coord) {
      hoverReadout.innerHTML =
        'Mira atual: <strong class="tag-x">X = ' +
        coord.x +
        '</strong>, <strong class="tag-y">Y = ' +
        coord.y +
        "</strong>";
    } else {
      hoverReadout.innerHTML = "Mira atual: <strong>passe o cursor ou toque no plano</strong>";
    }
  });

  canvas.addEventListener("pointerleave", function () {
    state.hoverCoord = null;
  });

  canvas.addEventListener("pointerdown", function (event) {
    if (state.activeMode !== "marcar" || state.finished) return;
    event.preventDefault();
    const pos = clientToLogical(event.clientX, event.clientY);
    const coord = logicalToNearestCoord(pos.lx, pos.ly);
    if (!coord) return;
    state.hoverCoord = coord;
    handleGuess(coord.x, coord.y);
  });

  btnMute.addEventListener("click", function () {
    SoundFX.muted = !SoundFX.muted;
    btnMute.setAttribute("aria-pressed", String(SoundFX.muted));
    btnMute.textContent = SoundFX.muted ? "🔇 Mudo" : "🔊 Som ligado";
  });

  btnRestart.addEventListener("click", startNewGame);

  btnHelp.addEventListener("click", function () {
    helpModal.hidden = false;
    btnCloseHelp.focus();
  });

  btnCloseHelp.addEventListener("click", function () {
    helpModal.hidden = true;
    btnHelp.focus();
  });

  helpModal.addEventListener("click", function (event) {
    if (event.target === helpModal) {
      helpModal.hidden = true;
    }
  });

  btnPlayAgain.addEventListener("click", startNewGame);

  btnNextLevel.addEventListener("click", function () {
    const next = state.levelKey === "facil" ? "medio" : "dificil";
    state.levelKey = next;
    document.querySelectorAll("[data-level]").forEach((b) => {
      b.classList.toggle("active", b.dataset.level === next);
    });
    startNewGame();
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
  startNewGame();
  state.animFrameId = requestAnimationFrame(renderCanvas);
})();
