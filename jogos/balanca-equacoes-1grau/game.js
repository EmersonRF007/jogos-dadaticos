/* ============================================================================
   Balança das Equações do 1º Grau — 7º Ano EF (BNCC: EF07MA18)
   100% Offline • Canvas HiDPI • Física de Inclinação • Web Audio • HubBridge
   ============================================================================ */
(function () {
  "use strict";

  const SLUG = "balanca-equacoes-1grau";
  const TOTAL_ROUNDS = 8;
  const LOGICAL_WIDTH = 620;
  const LOGICAL_HEIGHT = 350;

  const LEVEL_CONFIG = {
    facil: { label: "FÁCIL", basePoints: 100 },
    medio: { label: "MÉDIO", basePoints: 140 },
    dificil: { label: "DIFÍCIL", basePoints: 180 }
  };

  const state = {
    level: "facil", // "facil" | "medio" | "dificil"
    round: 1,
    score: 0,
    hits: 0,
    stepsThisRound: 0,
    totalSteps: 0,
    hintsUsedThisRound: 0,
    muted: false,
    solved: false,
    // Equação atual: lx * x + lc = rx * x + rc
    lx: 1,
    lc: 0,
    rx: 0,
    rc: 0,
    root: 0,
    history: [], // [{ lx, lc, rx, rc, opLabel }]
    lastEqKey: "",
    // Física da balança
    beamAngle: 0,
    beamVel: 0,
    targetAngle: 0,
    floatingFX: [], // [{ text, side, yOffset, alpha, color }]
    animId: null
  };

  // DOM
  const canvas = document.getElementById("balance-canvas");
  const ctx = canvas.getContext("2d");

  const elHudRound = document.getElementById("hud-round");
  const elHudSteps = document.getElementById("hud-steps");
  const elHudScore = document.getElementById("hud-score");
  const elHudHits = document.getElementById("hud-hits");
  const elMissionTag = document.getElementById("mission-tag");
  const elBalanceBadge = document.getElementById("balance-badge");
  const elEquationDisplay = document.getElementById("equation-display");
  const elStepsList = document.getElementById("steps-list");
  const elFeedback = document.getElementById("feedback-box");
  const elBestScore = document.getElementById("best-score-display");

  const btnMute = document.getElementById("btn-mute");
  const btnHint = document.getElementById("btn-hint");
  const btnRestart = document.getElementById("btn-restart");
  const btnUndo = document.getElementById("btn-undo");
  const btnNext = document.getElementById("btn-next");

  const elSummaryModal = document.getElementById("summary-modal");
  const elSummaryIcon = document.getElementById("summary-icon");
  const elSummaryTitle = document.getElementById("summary-title");
  const elSummarySubtitle = document.getElementById("summary-subtitle");
  const elSumScore = document.getElementById("sum-score");
  const elSumHits = document.getElementById("sum-hits");
  const elSumSteps = document.getElementById("sum-steps");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnNextLevel = document.getElementById("btn-next-level");

  const levelButtons = Array.from(document.querySelectorAll(".level-btn"));
  const opButtons = Array.from(document.querySelectorAll(".op-btn"));

  // ==========================================================================
  // Web Audio API (Sintetizador leve 100% offline)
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

  function playStepSound() {
    playTone(460, 0.08, "triangle", 0.06, 0);
    playTone(580, 0.09, "sine", 0.05, 0.05);
  }

  function playErrorSound() {
    playTone(210, 0.16, "sawtooth", 0.055, 0);
    playTone(165, 0.2, "sawtooth", 0.055, 0.12);
  }

  function playSolvedSound() {
    playTone(523.25, 0.14, "sine", 0.08, 0);
    playTone(659.25, 0.16, "sine", 0.085, 0.1);
    playTone(783.99, 0.28, "sine", 0.095, 0.2);
  }

  function playVictorySound() {
    playTone(523.25, 0.14, "triangle", 0.08, 0);
    playTone(659.25, 0.14, "triangle", 0.08, 0.11);
    playTone(783.99, 0.16, "triangle", 0.085, 0.22);
    playTone(1046.5, 0.34, "sine", 0.1, 0.34);
  }

  // ==========================================================================
  // Utilitários Algébricos e Formatação
  // ==========================================================================
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function isLightTheme() {
    return document.documentElement.getAttribute("data-hub-theme") === "light";
  }

  function formatSide(ax, c) {
    const parts = [];
    if (ax !== 0) {
      if (ax === 1) parts.push("x");
      else if (ax === -1) parts.push("−x");
      else if (ax < 0) parts.push("−" + Math.abs(ax) + "x");
      else parts.push(ax + "x");
    }
    if (c !== 0) {
      if (parts.length === 0) {
        parts.push(c < 0 ? "−" + Math.abs(c) : String(c));
      } else {
        parts.push(c > 0 ? "+ " + c : "− " + Math.abs(c));
      }
    }
    if (parts.length === 0) return "0";
    return parts.join(" ");
  }

  function formatEquation(lx, lc, rx, rc) {
    return formatSide(lx, lc) + " = " + formatSide(rx, rc);
  }

  function isEquationSolved(lx, lc, rx, rc) {
    return (lx === 1 && lc === 0 && rx === 0) || (rx === 1 && rc === 0 && lx === 0);
  }

  // ==========================================================================
  // Gerador Procedural de Equações (Raiz Inteira Exata)
  // ==========================================================================
  function generateEquation() {
    let lx, lc, rx, rc, root, key;

    for (let tries = 0; tries < 60; tries++) {
      if (state.level === "facil") {
        // Alterna entre x + b = c e a*x = c
        const form = Math.random() < 0.58 ? "add" : "mul";
        if (form === "add") {
          root = randInt(1, 10);
          const b = randInt(-8, 9);
          if (b === 0) continue;
          const c = root + b;
          if (c < -6 || c > 16) continue;
          lx = 1;
          lc = b;
          rx = 0;
          rc = c;
        } else {
          const a = randInt(2, 5);
          root = randInt(1, 6);
          lx = a;
          lc = 0;
          rx = 0;
          rc = a * root;
          if (rc > 24) continue;
        }
      } else if (state.level === "medio") {
        // a*x + b = c com soluções inteiras positivas e negativas
        const a = randInt(2, 5);
        root = randInt(-7, 7);
        if (root === 0) continue;
        // Garante boa frequência de soluções negativas (~50%)
        if (state.round % 2 === 0 && root > 0) root = -root;
        const b = randInt(-9, 9);
        if (b === 0) continue;
        const c = a * root + b;
        if (c < -18 || c > 18) continue;
        lx = a;
        lc = b;
        rx = 0;
        rc = c;
      } else {
        // Difícil: a*x + b = c*x + d (incógnita nos dois pratos)
        const diff = randInt(2, 4); // a - c em [2, 4] ou [-4, -2]
        const leftBigger = Math.random() < 0.7;
        const small = randInt(1, 3);
        lx = leftBigger ? small + diff : small;
        rx = leftBigger ? small : small + diff;
        root = randInt(-6, 6);
        if (root === 0) continue;
        lc = randInt(-8, 8);
        rc = (lx - rx) * root + lc;
        if (lc === 0 && rc === 0) continue;
        if (rc < -16 || rc > 16) continue;
      }

      key = formatEquation(lx, lc, rx, rc);
      if (key !== state.lastEqKey) break;
    }

    state.lastEqKey = key;
    return { lx: lx, lc: lc, rx: rx, rc: rc, root: root };
  }

  // ==========================================================================
  // Dica Pedagógica (Operação Inversa)
  // ==========================================================================
  function computeInverseHint() {
    const { lx, lc, rx, rc } = state;
    if (state.solved) {
      return "A incógnita x já está isolada! Clique em Próxima Equação para continuar.";
    }

    // Caso 1: x nos dois pratos
    if (lx !== 0 && rx !== 0) {
      const rem = Math.abs(lx) >= Math.abs(rx) ? rx : lx;
      const opText = rem > 0 ? "−" + (rem === 1 ? "x" : rem + "x") : "+" + (Math.abs(rem) === 1 ? "x" : Math.abs(rem) + "x");
      return "Há blocos x nos dois pratos! Aplique " + opText + " nos dois lados para eliminar x de um dos pratos e manter a balança equilibrada.";
    }

    // Caso 2: x em um único prato, mas acompanhado de constante
    if (lx !== 0 && lc !== 0) {
      if (lc > 0) {
        return "Operação inversa: para cancelar o +" + lc + " do prato esquerdo, subtraia " + lc + " (use −5 / −1) nos dois lados.";
      }
      return "Operação inversa: para cancelar o −" + Math.abs(lc) + " do prato esquerdo, some " + Math.abs(lc) + " (use +5 / +1) nos dois lados.";
    }

    if (rx !== 0 && rc !== 0) {
      if (rc > 0) {
        return "Operação inversa: para cancelar o +" + rc + " do prato direito, subtraia " + rc + " (use −5 / −1) nos dois lados.";
      }
      return "Operação inversa: para cancelar o −" + Math.abs(rc) + " do prato direito, some " + Math.abs(rc) + " (use +5 / +1) nos dois lados.";
    }

    // Caso 3: apenas a*x = c (ou c = a*x)
    const coef = lx !== 0 ? lx : rx;
    if (coef === -1) {
      return "Você tem −x isolado! Aplique ÷ (−1) nos dois pratos para inverter o sinal e obter +x.";
    }
    if (coef < -1) {
      return "Você tem " + coef + "x. Divida os dois pratos por " + Math.abs(coef) + " (÷ " + Math.abs(coef) + ") e depois use ÷ (−1) para deixar +x.";
    }
    if (coef > 1) {
      return "Operação inversa da multiplicação: x está multiplicado por " + coef + ". Divida os dois pratos por " + coef + " (÷ " + coef + ").";
    }

    return "Continue simplificando aplicando a mesma operação nos dois pratos até isolar x.";
  }

  // ==========================================================================
  // Aplicar Operações Equivalentes
  // ==========================================================================
  function addFloatingFX(text, color) {
    state.floatingFX.push({ text: text, side: "left", yOffset: 0, alpha: 1, color: color });
    state.floatingFX.push({ text: text, side: "right", yOffset: 0, alpha: 1, color: color });
  }

  function applyOperation(opType, rawVal) {
    if (state.solved) return;
    const val = Number(rawVal);
    let nlx = state.lx;
    let nlc = state.lc;
    let nrx = state.rx;
    let nrc = state.rc;
    let opLabel = "";
    let fxColor = "#38bdf8";

    if (opType === "addConst") {
      nlc += val;
      nrc += val;
      if (Math.abs(nlc) > 40 || Math.abs(nrc) > 40) {
        triggerInvalidOp("Os pesos ficaram grandes demais. Tente simplificar na direção oposta!");
        return;
      }
      opLabel = (val > 0 ? "+" + val : "−" + Math.abs(val)) + " nos dois lados";
      fxColor = val > 0 ? "#fbbf24" : "#38bdf8";
      state.beamVel += val > 0 ? 0.045 : -0.045;
    } else if (opType === "addX") {
      nlx += val;
      nrx += val;
      if (Math.abs(nlx) > 12 || Math.abs(nrx) > 12) {
        triggerInvalidOp("Muitos blocos x nos pratos! Tente remover x para simplificar.");
        return;
      }
      const absV = Math.abs(val);
      const xTxt = absV === 1 ? "x" : absV + "x";
      opLabel = (val > 0 ? "+" + xTxt : "−" + xTxt) + " nos dois lados";
      fxColor = "#818cf8";
      state.beamVel += val > 0 ? -0.045 : 0.045;
    } else if (opType === "div") {
      if (val === 0) return;
      const divisible =
        nlx % val === 0 &&
        nlc % val === 0 &&
        nrx % val === 0 &&
        nrc % val === 0;
      if (!divisible) {
        triggerInvalidOp(
          "A divisão por " + (val < 0 ? "(" + val + ")" : val) +
          " não dá quociente inteiro em todos os termos! Elimine as constantes primeiro ou escolha outro divisor."
        );
        return;
      }
      nlx = nlx / val;
      nlc = nlc / val;
      nrx = nrx / val;
      nrc = nrc / val;
      opLabel = "÷ " + (val < 0 ? "(−" + Math.abs(val) + ")" : val) + " nos dois pratos";
      fxColor = "#4ade80";
      state.beamVel += 0.055;
    }

    state.lx = nlx;
    state.lc = nlc;
    state.rx = nrx;
    state.rc = nrc;
    state.stepsThisRound += 1;
    state.totalSteps += 1;

    state.history.push({
      lx: nlx,
      lc: nlc,
      rx: nrx,
      rc: nrc,
      opLabel: opLabel
    });

    addFloatingFX(opLabel.replace(" nos dois lados", "").replace(" nos dois pratos", ""), fxColor);

    if (isEquationSolved(nlx, nlc, nrx, nrc)) {
      handleEquationSolved();
    } else {
      playStepSound();
      elFeedback.className = "feedback-box";
      elFeedback.innerHTML =
        "Operação aplicada: <strong>" + opLabel + "</strong>. Equação atual: <strong>" +
        formatEquation(nlx, nlc, nrx, nrc) + "</strong>.";
      updateUI();
    }
  }

  function triggerInvalidOp(msg) {
    playErrorSound();
    // Inclina temporariamente a balança para dar feedback visual de desequilíbrio/alerta
    state.beamVel += (Math.random() < 0.5 ? 1 : -1) * 0.14;
    elFeedback.className = "feedback-box warn";
    elFeedback.innerHTML = "<strong>Atenção:</strong> " + msg;
  }

  function handleEquationSolved() {
    state.solved = true;
    state.hits += 1;
    const cfg = LEVEL_CONFIG[state.level];
    const efficiencyBonus = state.stepsThisRound <= 3 ? 40 : (state.stepsThisRound <= 5 ? 20 : 0);
    const hintPenalty = Math.min(40, state.hintsUsedThisRound * 15);
    const gained = Math.max(60, cfg.basePoints + efficiencyBonus - hintPenalty);
    state.score += gained;

    playSolvedSound();
    state.beamVel = 0.03;

    elFeedback.className = "feedback-box ok";
    elFeedback.innerHTML =
      "<strong>Perfeito! x = " + (state.root < 0 ? "−" + Math.abs(state.root) : state.root) +
      "</strong> encontrado em " + state.stepsThisRound + (state.stepsThisRound === 1 ? " passo" : " passos") +
      " (+<strong>" + gained + " pts</strong>)!";

    btnNext.hidden = false;
    btnNext.textContent = state.round >= TOTAL_ROUNDS ? "Ver Resultado Final →" : "Próxima Equação →";
    updateUI();
    btnNext.focus();
  }

  function undoLastStep() {
    if (state.solved || state.history.length <= 1) return;
    state.history.pop();
    const prev = state.history[state.history.length - 1];
    state.lx = prev.lx;
    state.lc = prev.lc;
    state.rx = prev.rx;
    state.rc = prev.rc;
    state.stepsThisRound = Math.max(0, state.stepsThisRound - 1);
    state.totalSteps = Math.max(0, state.totalSteps - 1);
    state.beamVel -= 0.04;
    playStepSound();
    elFeedback.className = "feedback-box";
    elFeedback.innerHTML = "Passo desfeito. Equação restaurada para <strong>" + formatEquation(state.lx, state.lc, state.rx, state.rc) + "</strong>.";
    updateUI();
  }

  // ==========================================================================
  // Canvas HiDPI — Renderização da Balança Interativa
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

  function buildPanTokens(ax, c) {
    const tokens = [];

    // Blocos x
    const absX = Math.abs(ax);
    if (absX > 0 && absX <= 5) {
      for (let i = 0; i < absX; i++) {
        tokens.push({
          kind: ax > 0 ? "x-pos" : "x-neg",
          label: ax > 0 ? "x" : "−x",
          w: 30,
          h: 30
        });
      }
    } else if (absX > 5) {
      tokens.push({
        kind: ax > 0 ? "x-pos" : "x-neg",
        label: (ax > 0 ? ax : "−" + absX) + "x",
        w: 48,
        h: 32
      });
    }

    // Blocos constantes
    const absC = Math.abs(c);
    if (absC > 0 && absC <= 14) {
      let rem = absC;
      while (rem >= 5) {
        tokens.push({
          kind: c > 0 ? "c-pos" : "c-neg",
          label: c > 0 ? "+5" : "−5",
          w: 34,
          h: 24
        });
        rem -= 5;
      }
      while (rem >= 1) {
        tokens.push({
          kind: c > 0 ? "c-pos" : "c-neg",
          label: c > 0 ? "+1" : "−1",
          w: 24,
          h: 22
        });
        rem -= 1;
      }
    } else if (absC > 14) {
      tokens.push({
        kind: c > 0 ? "c-pos" : "c-neg",
        label: (c > 0 ? "+" : "−") + absC,
        w: 48,
        h: 28
      });
    }

    if (tokens.length === 0) {
      tokens.push({ kind: "zero", label: "0", w: 30, h: 24 });
    }

    return tokens;
  }

  function drawPanTokens(centerX, panY, ax, c) {
    const tokens = buildPanTokens(ax, c);
    const maxRowWidth = 148;
    const gapX = 5;
    const gapY = 5;

    // Organiza em linhas de baixo para cima
    const rows = [];
    let currentRow = [];
    let currentW = 0;

    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      const nextW = currentRow.length === 0 ? t.w : currentW + gapX + t.w;
      if (nextW > maxRowWidth && currentRow.length > 0) {
        rows.push(currentRow);
        currentRow = [t];
        currentW = t.w;
      } else {
        currentRow.push(t);
        currentW = nextW;
      }
    }
    if (currentRow.length > 0) rows.push(currentRow);

    let baseY = panY - 4;
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      let rowW = 0;
      let rowH = 0;
      for (let i = 0; i < row.length; i++) {
        rowW += row[i].w + (i > 0 ? gapX : 0);
        if (row[i].h > rowH) rowH = row[i].h;
      }

      let curX = centerX - rowW / 2;
      for (let i = 0; i < row.length; i++) {
        const tok = row[i];
        const ty = baseY - tok.h;

        drawRoundedRect(curX, ty, tok.w, tok.h, 6);
        if (tok.kind === "x-pos") {
          ctx.fillStyle = "#6366f1";
          ctx.strokeStyle = "#c7d2fe";
          ctx.lineWidth = 1.6;
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
        } else if (tok.kind === "x-neg") {
          ctx.fillStyle = "#e11d48";
          ctx.strokeStyle = "#fda4af";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 2]);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#ffffff";
        } else if (tok.kind === "c-pos") {
          ctx.fillStyle = "#f59e0b";
          ctx.strokeStyle = "#fef3c7";
          ctx.lineWidth = 1.5;
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#0f172a";
        } else if (tok.kind === "c-neg") {
          ctx.fillStyle = "#0284c7";
          ctx.strokeStyle = "#bae6fd";
          ctx.lineWidth = 1.5;
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
        } else {
          ctx.fillStyle = "rgba(148, 163, 184, 0.25)";
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 1.2;
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#cbd5e1";
        }

        ctx.font = "900 12.5px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tok.label, curX + tok.w / 2, ty + tok.h / 2 + 0.5);

        curX += tok.w + gapX;
      }

      baseY -= rowH + gapY;
    }
  }

  function renderCanvas() {
    const light = isLightTheme();

    // Fundo
    const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    if (light) {
      bgGrad.addColorStop(0, "#eef2ff");
      bgGrad.addColorStop(1, "#e2e8f0");
    } else {
      bgGrad.addColorStop(0, "#0b132b");
      bgGrad.addColorStop(1, "#111827");
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Chão / bancada
    ctx.fillStyle = light ? "#cbd5e1" : "#1e293b";
    ctx.fillRect(0, LOGICAL_HEIGHT - 36, LOGICAL_WIDTH, 36);

    const cx = LOGICAL_WIDTH / 2;
    const pivotY = 128;
    const beamHalf = 176;

    // Base da balança
    ctx.beginPath();
    ctx.moveTo(cx - 56, LOGICAL_HEIGHT - 36);
    ctx.lineTo(cx + 56, LOGICAL_HEIGHT - 36);
    ctx.lineTo(cx + 34, LOGICAL_HEIGHT - 60);
    ctx.lineTo(cx - 34, LOGICAL_HEIGHT - 60);
    ctx.closePath();
    ctx.fillStyle = light ? "#64748b" : "#334155";
    ctx.fill();
    ctx.strokeStyle = light ? "#475569" : "#64748b";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Haste vertical
    drawRoundedRect(cx - 8, pivotY, 16, LOGICAL_HEIGHT - 60 - pivotY, 6);
    ctx.fillStyle = light ? "#475569" : "#475569";
    ctx.fill();
    ctx.strokeStyle = light ? "#334155" : "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Arco de referência de equilíbrio no topo do pivô
    ctx.beginPath();
    ctx.arc(cx, pivotY, 34, -Math.PI * 0.72, -Math.PI * 0.28);
    ctx.strokeStyle = light ? "#94a3b8" : "#475569";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Ponteiro do equilíbrio (gira com beamAngle)
    const pointerLen = 30;
    const px = cx + Math.sin(state.beamAngle) * pointerLen;
    const py = pivotY - Math.cos(state.beamAngle) * pointerLen;
    ctx.beginPath();
    ctx.moveTo(cx, pivotY);
    ctx.lineTo(px, py);
    ctx.strokeStyle = Math.abs(state.beamAngle) < 0.025 ? "#22c55e" : "#f59e0b";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.stroke();

    // Extremidades da trave com inclinação
    const cosA = Math.cos(state.beamAngle);
    const sinA = Math.sin(state.beamAngle);
    const leftHookX = cx - beamHalf * cosA;
    const leftHookY = pivotY - beamHalf * sinA;
    const rightHookX = cx + beamHalf * cosA;
    const rightHookY = pivotY + beamHalf * sinA;

    // Trave
    ctx.save();
    ctx.translate(cx, pivotY);
    ctx.rotate(state.beamAngle);
    drawRoundedRect(-beamHalf - 16, -6, (beamHalf + 16) * 2, 12, 6);
    const beamGrad = ctx.createLinearGradient(-beamHalf, 0, beamHalf, 0);
    beamGrad.addColorStop(0, "#94a3b8");
    beamGrad.addColorStop(0.5, "#f1f5f9");
    beamGrad.addColorStop(1, "#94a3b8");
    ctx.fillStyle = beamGrad;
    ctx.fill();
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Pivô central com sinal "="
    ctx.beginPath();
    ctx.arc(cx, pivotY, 16, 0, Math.PI * 2);
    ctx.fillStyle = state.solved ? "#16a34a" : (light ? "#0f172a" : "#0f172a");
    ctx.fill();
    ctx.strokeStyle = state.solved ? "#86efac" : "#22c55e";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 18px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("=", cx, pivotY + 1);

    // Desenha prato esquerdo e prato direito (sempre horizontais, pendurados por correntes)
    const chainDrop = 112;
    drawPanAssembly(leftHookX, leftHookY, leftHookY + chainDrop, state.lx, state.lc, light, "1º Membro");
    drawPanAssembly(rightHookX, rightHookY, rightHookY + chainDrop, state.rx, state.rc, light, "2º Membro");

    // Efeitos flutuantes de operações aplicadas
    for (let i = 0; i < state.floatingFX.length; i++) {
      const fx = state.floatingFX[i];
      const fxX = fx.side === "left" ? leftHookX : rightHookX;
      const fxY = (fx.side === "left" ? leftHookY : rightHookY) - 18 - fx.yOffset;
      ctx.save();
      ctx.globalAlpha = Math.max(0, fx.alpha);
      ctx.font = "900 15px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = fx.color;
      ctx.fillText(fx.text, fxX, fxY);
      ctx.restore();
    }
  }

  function drawPanAssembly(hookX, hookY, panY, ax, c, light, labelTitle) {
    const panHalf = 82;

    // Correntes
    ctx.strokeStyle = light ? "#64748b" : "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hookX, hookY + 4);
    ctx.lineTo(hookX - panHalf + 12, panY);
    ctx.moveTo(hookX, hookY + 4);
    ctx.lineTo(hookX + panHalf - 12, panY);
    ctx.stroke();

    // Argola no gancho
    ctx.beginPath();
    ctx.arc(hookX, hookY, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fill();

    // Blocos em cima do prato
    drawPanTokens(hookX, panY, ax, c);

    // Prato metálico
    ctx.beginPath();
    ctx.moveTo(hookX - panHalf, panY);
    ctx.lineTo(hookX + panHalf, panY);
    ctx.quadraticCurveTo(hookX + panHalf - 10, panY + 18, hookX, panY + 18);
    ctx.quadraticCurveTo(hookX - panHalf + 10, panY + 18, hookX - panHalf, panY);
    ctx.closePath();
    ctx.fillStyle = light ? "#475569" : "#334155";
    ctx.fill();
    ctx.strokeStyle = state.solved ? "#22c55e" : (light ? "#334155" : "#94a3b8");
    ctx.lineWidth = 2;
    ctx.stroke();

    // Expressão algébrica sob o prato
    const exprText = formatSide(ax, c);
    ctx.font = "900 13.5px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = light ? "#0f172a" : "#f8fafc";
    ctx.fillText(exprText, hookX, panY + 24);

    ctx.font = "700 10px system-ui, sans-serif";
    ctx.fillStyle = light ? "#64748b" : "#94a3b8";
    ctx.fillText(labelTitle, hookX, panY + 42);
  }

  function animateLoop() {
    // Mola amortecida para a inclinação da balança
    const stiffness = 0.085;
    const damping = 0.84;
    const acc = (state.targetAngle - state.beamAngle) * stiffness;
    state.beamVel = (state.beamVel + acc) * damping;
    state.beamAngle += state.beamVel;
    if (Math.abs(state.beamAngle) < 0.0008 && Math.abs(state.beamVel) < 0.0008) {
      state.beamAngle = 0;
      state.beamVel = 0;
    }

    // Atualiza FX flutuantes
    for (let i = state.floatingFX.length - 1; i >= 0; i--) {
      const fx = state.floatingFX[i];
      fx.yOffset += 0.9;
      fx.alpha -= 0.024;
      if (fx.alpha <= 0) {
        state.floatingFX.splice(i, 1);
      }
    }

    renderCanvas();
    state.animId = requestAnimationFrame(animateLoop);
  }

  // ==========================================================================
  // Atualização de Interface & Fluxo da Partida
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

  function renderHistoryList() {
    elStepsList.innerHTML = "";
    for (let i = 0; i < state.history.length; i++) {
      const item = state.history[i];
      const li = document.createElement("li");
      const isLast = i === state.history.length - 1;
      li.className = "step-item" + (isLast ? (state.solved ? " solved" : " current") : "");

      const opSpan = document.createElement("span");
      opSpan.className = "step-op";
      opSpan.textContent = i === 0 ? "Equação inicial" : "Passo " + i + " (" + item.opLabel + ")";

      const eqSpan = document.createElement("span");
      eqSpan.className = "step-eq";
      eqSpan.textContent = formatEquation(item.lx, item.lc, item.rx, item.rc) + (isLast && state.solved ? " ✓" : "");

      li.appendChild(opSpan);
      li.appendChild(eqSpan);
      elStepsList.appendChild(li);
    }
    elStepsList.scrollTop = elStepsList.scrollHeight;
  }

  function updateUI() {
    const cfg = LEVEL_CONFIG[state.level];
    elHudRound.textContent = state.round + " / " + TOTAL_ROUNDS;
    elHudSteps.textContent = String(state.stepsThisRound);
    elHudScore.textContent = String(state.score);
    elHudHits.textContent = String(state.hits);

    elMissionTag.textContent = "EQUAÇÃO " + state.round + " • " + cfg.label;
    elEquationDisplay.textContent = formatEquation(state.lx, state.lc, state.rx, state.rc);
    elEquationDisplay.classList.toggle("solved", state.solved);

    elBalanceBadge.textContent = state.solved ? "✓ x Isolado!" : "⚖️ Equilibrada";
    elBalanceBadge.classList.toggle("solved", state.solved);

    btnUndo.disabled = state.solved || state.history.length <= 1;
    opButtons.forEach(function (btn) {
      btn.disabled = state.solved;
    });

    renderHistoryList();
  }

  function loadRound() {
    const eq = generateEquation();
    state.lx = eq.lx;
    state.lc = eq.lc;
    state.rx = eq.rx;
    state.rc = eq.rc;
    state.root = eq.root;
    state.solved = false;
    state.stepsThisRound = 0;
    state.hintsUsedThisRound = 0;
    state.history = [{ lx: eq.lx, lc: eq.lc, rx: eq.rx, rc: eq.rc, opLabel: "Inicial" }];
    state.beamVel = 0.04;

    btnNext.hidden = true;
    elFeedback.className = "feedback-box";
    elFeedback.innerHTML =
      "Aplique operações equivalentes nos dois pratos para isolar <strong>x</strong>. Use <strong>💡 Dica</strong> se quiser revisar a operação inversa.";

    updateUI();
  }

  function advanceRound() {
    if (!state.solved) return;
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
    playVictorySound();

    elSummaryIcon.textContent = "🏆";
    elSummaryTitle.textContent = "Equações Dominadas!";
    elSummarySubtitle.textContent =
      "Você isolou a incógnita x nas " + state.hits + " equações do nível " + LEVEL_CONFIG[state.level].label + ".";
    elSumScore.textContent = String(state.score);
    elSumHits.textContent = state.hits + " / " + TOTAL_ROUNDS;
    elSumSteps.textContent = String(state.totalSteps);

    btnNextLevel.hidden = state.level === "dificil";
    elSummaryModal.hidden = false;
  }

  function startNewMatch() {
    state.round = 1;
    state.score = 0;
    state.hits = 0;
    state.totalSteps = 0;
    elSummaryModal.hidden = true;
    loadRound();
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
  // Eventos (Pointer Events no Canvas, Botões e Teclado)
  // ==========================================================================
  canvas.addEventListener("pointerdown", function (evt) {
    if (state.solved) return;
    const rect = canvas.getBoundingClientRect();
    const x = (evt.clientX - rect.left) * (LOGICAL_WIDTH / rect.width);
    const isLeft = x < LOGICAL_WIDTH / 2;
    // Simula um toque em um único prato: a balança oscila e lembra a regra do equilíbrio
    state.beamVel += isLeft ? -0.11 : 0.11;
    playTone(isLeft ? 300 : 340, 0.08, "triangle", 0.045, 0);
    elFeedback.className = "feedback-box warn";
    elFeedback.innerHTML =
      "<strong>Princípio da Igualdade:</strong> mexer em apenas um prato desequilibra a balança! Use os botões abaixo para aplicar a operação nos <strong>dois pratos ao mesmo tempo</strong>.";
  });

  opButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyOperation(btn.dataset.op, btn.dataset.val);
    });
  });

  levelButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectLevel(btn.dataset.level);
    });
  });

  btnHint.addEventListener("click", function () {
    if (!state.solved) state.hintsUsedThisRound += 1;
    elFeedback.className = "feedback-box warn";
    elFeedback.innerHTML = "💡 <strong>Dica:</strong> " + computeInverseHint();
    playTone(620, 0.1, "sine", 0.05, 0);
  });

  btnUndo.addEventListener("click", undoLastStep);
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

  window.addEventListener("keydown", function (evt) {
    if (!elSummaryModal.hidden) return;
    if (evt.key === "Enter" && state.solved) {
      evt.preventDefault();
      advanceRound();
    } else if ((evt.key === "u" || evt.key === "U") && !state.solved) {
      undoLastStep();
    } else if ((evt.key === "h" || evt.key === "H") && !state.solved) {
      btnHint.click();
    }
  });

  window.addEventListener("resize", function () {
    setupCanvas();
  });

  // Inicialização
  setupCanvas();
  updateBestScoreUI();
  startNewMatch();
  animateLoop();
})();
