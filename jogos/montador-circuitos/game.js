// ============================================================================
// Montador de Circuitos (Série vs. Paralelo) — 8º Ano EF (BNCC EF08CI02)
// 100% Offline • Canvas HiDPI • Pointer Events • prefers-reduced-motion • HubBridge
// ============================================================================
(function () {
  "use strict";

  const GAME_SLUG = "montador-circuitos";
  const LOGICAL_WIDTH = 620;
  const LOGICAL_HEIGHT = 380;
  const LAMP_RESISTANCE = 6; // 6 ohms por lâmpada -> 12V = 2A por ramo (brilho 100%)
  const ROOM_NAMES = ["Sala (L1)", "Quarto (L2)", "Cozinha (L3)"];

  // 6 Desafios Progressivos de Instalação
  const CHALLENGES = [
    {
      title: "Primeiro Circuito em Série",
      pill: "Associação em Série",
      desc: "Monte um circuito em SÉRIE com 2 lâmpadas alimentado por 12 V e feche o interruptor geral para acender ambas.",
      check: function (s, calc) {
        return s.topology === "serie" && s.lampCount === 2 && s.voltage === 12 && calc.litCount === 2;
      },
      hint: "Selecione 'Em Série', '2 Lâmpadas', '12 V' e feche o interruptor geral S0.",
      success: "As 2 lâmpadas em série acendem juntas dividindo os 12 V (6 V em cada uma, brilho reduzido)."
    },
    {
      title: "O Efeito Dominó do Circuito em Série",
      pill: "Teste de Defeito",
      desc: "Mantenha 2 lâmpadas em SÉRIE com o interruptor geral fechado, mas queime uma lâmpada (clique nela ou em 'Testar Lâmpada Queimada') para provar que todas apagam.",
      check: function (s, calc) {
        const anyBurned = s.burned.slice(0, s.lampCount).some(Boolean);
        return s.topology === "serie" && s.mainSwitch && anyBurned && calc.litCount === 0;
      },
      hint: "Deixe em Série com S0 ligado e clique em 'Testar Lâmpada Queimada' (ou toque sobre L1).",
      success: "Provado! Em série existe apenas um caminho para a corrente; se 1 filamento rompe, I = 0 A e todas apagam."
    },
    {
      title: "Dois Cômodos Independentes",
      pill: "Instalação Residencial",
      desc: "Monte uma instalação em PARALELO com 2 lâmpadas (12 V) deixando a Sala (L1) ACESA e o Quarto (L2) APAGADO pelo seu interruptor próprio.",
      check: function (s, calc) {
        return s.topology === "paralelo" && s.lampCount === 2 && s.voltage === 12 &&
          s.mainSwitch && !s.burned[0] && !s.burned[1] &&
          calc.lampLit[0] && !calc.lampLit[1];
      },
      hint: "Escolha 'Em Paralelo', 2 lâmpadas, 12 V, deixe S0 e S1 ligados e desligue S2.",
      success: "É exatamente assim que funciona uma casa! Em paralelo, cada cômodo tem controle independente."
    },
    {
      title: "Brilho Máximo em 3 Cômodos",
      pill: "Tensão Constante",
      desc: "Ilumine 3 cômodos (L1, L2 e L3) ao mesmo tempo com 100% de brilho em cada lâmpada (12 V em cada ramo).",
      check: function (s, calc) {
        return s.topology === "paralelo" && s.lampCount === 3 && s.voltage === 12 && calc.litCount === 3;
      },
      hint: "Use 'Em Paralelo', 3 lâmpadas, 12 V e feche o interruptor geral e todos os interruptores de ramo.",
      success: "Em paralelo, todas as 3 lâmpadas recebem os 12 V integrais e mantêm brilho máximo (100%)!"
    },
    {
      title: "Lâmpada Queimada sem Apagar a Casa",
      pill: "Segurança em Paralelo",
      desc: "Em PARALELO com 3 lâmpadas e todos os interruptores fechados, queime apenas o Quarto (L2) e confirme que Sala (L1) e Cozinha (L3) continuam acesas.",
      check: function (s, calc) {
        return s.topology === "paralelo" && s.lampCount === 3 && s.mainSwitch &&
          s.branchSwitches[0] && s.branchSwitches[1] && s.branchSwitches[2] &&
          !s.burned[0] && s.burned[1] && !s.burned[2] && calc.litCount === 2;
      },
      hint: "Coloque em Paralelo com 3 lâmpadas, todos os interruptores ligados, e toque diretamente na lâmpada L2 (Quarto) para queimá-la.",
      success: "Excelente! Só o ramo de L2 ficou aberto; a corrente continua circulando normalmente por L1 e L3."
    },
    {
      title: "Economia por Cômodo (Sem Queimar)",
      pill: "Controle Independente",
      desc: "Em PARALELO com 3 lâmpadas (12 V) e nenhuma queimada, deixe apenas Sala (L1) e Cozinha (L3) acesas e desligue o Quarto (L2) pelo interruptor.",
      check: function (s, calc) {
        return s.topology === "paralelo" && s.lampCount === 3 && s.voltage === 12 &&
          !s.burned[0] && !s.burned[1] && !s.burned[2] &&
          calc.lampLit[0] && !calc.lampLit[1] && calc.lampLit[2];
      },
      hint: "Deixe todas as lâmpadas boas ('Trocar Lâmpadas'), ligue S0, S1 e S3, e desligue S2.",
      success: "Instalação impecável! Você dominou a diferença entre associação em série e em paralelo."
    }
  ];

  // ==========================================================================
  // Áudio Sintetizado 100% Offline (Web Audio API)
  // ==========================================================================
  const AudioFX = (function () {
    let ctxAudio = null;
    let muted = false;

    function ensureCtx() {
      if (muted) return null;
      if (!ctxAudio) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctxAudio = new AC();
      }
      if (ctxAudio && ctxAudio.state === "suspended") {
        ctxAudio.resume().catch(function () {});
      }
      return ctxAudio;
    }

    function playTone(freq, dur, type, gainVal, delay) {
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime + (delay || 0);
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(gainVal || 0.08, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    return {
      setMuted: function (v) { muted = Boolean(v); },
      isMuted: function () { return muted; },
      click: function (on) { playTone(on ? 640 : 400, 0.055, "triangle", 0.06, 0); },
      pop: function () { playTone(160, 0.14, "sawtooth", 0.07, 0); },
      good: function () {
        playTone(523.25, 0.12, "sine", 0.09, 0);
        playTone(659.25, 0.12, "sine", 0.09, 0.09);
        playTone(783.99, 0.18, "sine", 0.1, 0.18);
      },
      bad: function () {
        playTone(220, 0.14, "sawtooth", 0.06, 0);
        playTone(175, 0.18, "sawtooth", 0.06, 0.11);
      },
      fanfare: function () {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          playTone(f, 0.2, "triangle", 0.09, i * 0.1);
        });
      }
    };
  })();

  // ==========================================================================
  // Estado Global e DOM
  // ==========================================================================
  const reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  const state = {
    mode: "desafios",     // "desafios" | "livre"
    challengeIdx: 0,
    solvedCurrent: false,
    score: 0,
    hits: 0,
    topology: "serie",    // "serie" | "paralelo"
    lampCount: 2,         // 2 | 3
    voltage: 12,          // 6 | 12
    mainSwitch: false,
    branchSwitches: [true, true, true],
    burned: [false, false, false],
    animPhase: 0,
    hitRegions: []        // Regiões clicáveis no canvas (interruptores e lâmpadas)
  };

  const el = {
    btnMute: document.getElementById("btn-mute"),
    btnCompare: document.getElementById("btn-compare"),
    btnRestart: document.getElementById("btn-restart"),
    modeBtns: document.querySelectorAll(".mode-btn"),
    hudModeLabel: document.getElementById("hud-mode-label"),
    hudRound: document.getElementById("hud-round"),
    hudCurrent: document.getElementById("hud-current"),
    hudLit: document.getElementById("hud-lit"),
    hudScore: document.getElementById("hud-score"),
    missionBanner: document.getElementById("mission-banner"),
    missionTag: document.getElementById("mission-tag"),
    missionPill: document.getElementById("mission-pill"),
    missionTitle: document.getElementById("mission-title"),
    missionDesc: document.getElementById("mission-desc"),
    benchTitle: document.getElementById("bench-title"),
    circuitCanvas: document.getElementById("circuit-canvas"),
    brightnessReadout: document.getElementById("brightness-readout"),
    voltageReadout: document.getElementById("voltage-readout"),
    topoBtns: document.querySelectorAll("[data-topology]"),
    lampBtns: document.querySelectorAll("[data-lamps]"),
    voltBtns: document.querySelectorAll("[data-voltage]"),
    switchesGrid: document.getElementById("switches-grid"),
    btnBurnTest: document.getElementById("btn-burn-test"),
    btnFixAll: document.getElementById("btn-fix-all"),
    verifyWrap: document.getElementById("verify-wrap"),
    btnVerify: document.getElementById("btn-verify"),
    comparePanel: document.getElementById("compare-panel"),
    feedbackBox: document.getElementById("feedback-box"),
    btnNext: document.getElementById("btn-next"),
    bestScoreDisplay: document.getElementById("best-score-display"),
    summaryModal: document.getElementById("summary-modal"),
    sumScore: document.getElementById("sum-score"),
    sumHits: document.getElementById("sum-hits"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnGoFree: document.getElementById("btn-go-free")
  };

  // ==========================================================================
  // Modelo Físico do Circuito (Lei de Ohm)
  // ==========================================================================
  function computeCircuit() {
    const n = state.lampCount;
    const lampLit = [false, false, false];
    const lampCurrent = [0, 0, 0];
    const lampVoltage = [0, 0, 0];
    const lampBrightness = [0, 0, 0]; // 0..1 (1 = 12V numa lâmpada de 6 ohm = 24W)
    let totalCurrent = 0;

    if (state.topology === "serie") {
      const anyBurned = state.burned.slice(0, n).some(Boolean);
      if (state.mainSwitch && !anyBurned) {
        const req = n * LAMP_RESISTANCE;
        totalCurrent = state.voltage / req;
        const vEach = state.voltage / n;
        const pEach = vEach * totalCurrent;
        const pMax = (12 * 12) / LAMP_RESISTANCE; // 24 W referência = 100%
        const bright = Math.min(1, Math.pow(pEach / pMax, 0.55));
        for (let i = 0; i < n; i++) {
          lampLit[i] = true;
          lampCurrent[i] = totalCurrent;
          lampVoltage[i] = vEach;
          lampBrightness[i] = bright;
        }
      }
    } else {
      // Paralelo
      if (state.mainSwitch) {
        const pMax = (12 * 12) / LAMP_RESISTANCE;
        for (let i = 0; i < n; i++) {
          if (state.branchSwitches[i] && !state.burned[i]) {
            const iBranch = state.voltage / LAMP_RESISTANCE;
            const pBranch = state.voltage * iBranch;
            lampLit[i] = true;
            lampCurrent[i] = iBranch;
            lampVoltage[i] = state.voltage;
            lampBrightness[i] = Math.min(1, Math.pow(pBranch / pMax, 0.55));
            totalCurrent += iBranch;
          }
        }
      }
    }

    const litCount = lampLit.slice(0, n).filter(Boolean).length;
    return {
      totalCurrent: totalCurrent,
      lampLit: lampLit,
      lampCurrent: lampCurrent,
      lampVoltage: lampVoltage,
      lampBrightness: lampBrightness,
      litCount: litCount
    };
  }

  // ==========================================================================
  // Renderização em Canvas HiDPI (Série e Paralelo + Fluxo de Corrente)
  // ==========================================================================
  const ctx = el.circuitCanvas.getContext("2d");

  function setupCanvasHiDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.circuitCanvas.width = Math.round(LOGICAL_WIDTH * dpr);
    el.circuitCanvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawWireSegment(x1, y1, x2, y2, active, currentAmp) {
    ctx.strokeStyle = active ? "#38bdf8" : "#475569";
    ctx.lineWidth = active ? 4 : 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    if (!active || currentAmp <= 0.01) return;

    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 16) return;

    const reduce = reducedMotionQuery.matches;
    const spacing = 34;
    const speedOffset = reduce ? 0 : (state.animPhase * Math.min(3.5, 0.8 + currentAmp * 0.6)) % spacing;

    for (let d = speedOffset; d < len; d += spacing) {
      const t = d / len;
      const px = x1 + dx * t;
      const py = y1 + dy * t;
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = "#fde047";
      ctx.fill();
    }
  }

  function drawBattery(x, y, voltage) {
    ctx.save();
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - 28, y - 42, 56, 84, 10);
    ctx.fill();
    ctx.stroke();

    // Polos + e -
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(x - 10, y - 48, 20, 6);
    ctx.font = "900 13px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fca5a5";
    ctx.fillText("+", x, y - 22);
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("−", x, y + 32);

    ctx.font = "900 15px ui-monospace, monospace";
    ctx.fillStyle = "#facc15";
    ctx.fillText(`${voltage} V`, x, y + 5);
    ctx.restore();
  }

  function drawSwitch(x, y, isClosed, label, hitId) {
    ctx.save();
    // Base do interruptor
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = isClosed ? "#22c55e" : "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - 26, y - 16, 52, 32, 8);
    ctx.fill();
    ctx.stroke();

    // Contatos
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.arc(x - 15, y + 2, 4, 0, Math.PI * 2);
    ctx.arc(x + 15, y + 2, 4, 0, Math.PI * 2);
    ctx.fill();

    // Haste do interruptor
    ctx.strokeStyle = isClosed ? "#4ade80" : "#f59e0b";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 15, y + 2);
    if (isClosed) {
      ctx.lineTo(x + 15, y + 2);
    } else {
      ctx.lineTo(x + 12, y - 12);
    }
    ctx.stroke();

    ctx.font = "800 11px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = isClosed ? "#86efac" : "#fde047";
    ctx.fillText(`${label}: ${isClosed ? "ON" : "OFF"}`, x, y + 30);
    ctx.restore();

    state.hitRegions.push({ type: "switch", id: hitId, x: x - 28, y: y - 18, w: 56, h: 36 });
  }

  function drawLamp(x, y, idx, lit, brightness, burned, label) {
    ctx.save();

    // Halo de luz proporcional ao brilho real
    if (lit && brightness > 0.05) {
      const glowR = 26 + brightness * 34;
      const grad = ctx.createRadialGradient(x, y, 4, x, y, glowR);
      grad.addColorStop(0, `rgba(254, 240, 138, ${0.45 + brightness * 0.5})`);
      grad.addColorStop(0.55, `rgba(250, 204, 21, ${0.22 + brightness * 0.25})`);
      grad.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bulbo da lâmpada
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    if (burned) {
      ctx.fillStyle = "#1f1215";
      ctx.strokeStyle = "#ef4444";
    } else if (lit) {
      ctx.fillStyle = `rgba(254, 240, 138, ${0.35 + brightness * 0.65})`;
      ctx.strokeStyle = "#facc15";
    } else {
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#64748b";
    }
    ctx.lineWidth = 2.5;
    ctx.fill();
    ctx.stroke();

    // Filamento (ou X vermelho se queimada)
    if (burned) {
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 9, y - 9);
      ctx.lineTo(x + 9, y + 9);
      ctx.moveTo(x + 9, y - 9);
      ctx.lineTo(x - 9, y + 9);
      ctx.stroke();
    } else {
      ctx.strokeStyle = lit ? "#ffffff" : "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 8, y + 10);
      ctx.lineTo(x - 4, y - 4);
      ctx.lineTo(x, y + 3);
      ctx.lineTo(x + 4, y - 4);
      ctx.lineTo(x + 8, y + 10);
      ctx.stroke();
    }

    // Rótulo
    ctx.font = "800 11.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = burned ? "#fca5a5" : lit ? "#fde047" : "#cbd5e1";
    const statusTxt = burned ? "QUEIMADA" : lit ? `${Math.round(brightness * 100)}%` : "Apagada";
    ctx.fillText(label, x, y + 37);
    ctx.font = "700 10.5px ui-monospace, monospace";
    ctx.fillText(statusTxt, x, y + 51);
    ctx.restore();

    state.hitRegions.push({ type: "lamp", id: idx, x: x - 26, y: y - 26, w: 52, h: 52 });
  }

  function drawCircuit() {
    const calc = computeCircuit();
    state.hitRegions = [];
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Fundo da bancada com grade sutil
    ctx.fillStyle = "#060d19";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;
    for (let gx = 20; gx < LOGICAL_WIDTH; gx += 30) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, LOGICAL_HEIGHT); ctx.stroke();
    }
    for (let gy = 20; gy < LOGICAL_HEIGHT; gy += 30) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(LOGICAL_WIDTH, gy); ctx.stroke();
    }

    const n = state.lampCount;

    if (state.topology === "serie") {
      // Malha única retangular
      const leftX = 76;
      const rightX = 544;
      const topY = 96;
      const botY = 286;
      const active = calc.totalCurrent > 0.01;
      const amp = calc.totalCurrent;

      drawWireSegment(leftX, 190, leftX, topY, active, amp);
      drawWireSegment(leftX, topY, rightX, topY, active, amp);
      drawWireSegment(rightX, topY, rightX, botY, active, amp);
      drawWireSegment(rightX, botY, leftX, botY, active, amp);
      drawWireSegment(leftX, botY, leftX, 190, active, amp);

      drawBattery(leftX, 190, state.voltage);
      drawSwitch(310, botY, state.mainSwitch, "S0", "main");

      const spacing = (rightX - leftX - 100) / (n + 1);
      for (let i = 0; i < n; i++) {
        const lx = leftX + 50 + spacing * (i + 1);
        drawLamp(lx, topY, i, calc.lampLit[i], calc.lampBrightness[i], state.burned[i], ROOM_NAMES[i]);
      }
    } else {
      // Paralelo: barramento esquerdo/direito + N ramos horizontais
      const batX = 72;
      const busL = 178;
      const busR = 548;
      const ys = n === 2 ? [112, 246] : [78, 186, 294];
      const topY = ys[0];
      const botY = ys[ys.length - 1];
      const mainActive = calc.totalCurrent > 0.01;

      // Conexões da bateria ao barramento
      drawWireSegment(batX, 186, batX, topY, mainActive, calc.totalCurrent);
      drawWireSegment(batX, topY, busL, topY, mainActive, calc.totalCurrent);
      drawWireSegment(busR, botY, busR, 344, mainActive, calc.totalCurrent);
      drawWireSegment(busR, 344, batX, 344, mainActive, calc.totalCurrent);
      drawWireSegment(batX, 344, batX, 186, mainActive, calc.totalCurrent);

      // Barramentos verticais
      drawWireSegment(busL, topY, busL, botY, mainActive, calc.totalCurrent);
      drawWireSegment(busR, topY, busR, botY, mainActive, calc.totalCurrent);

      // Ramos individuais
      for (let i = 0; i < n; i++) {
        const ry = ys[i];
        const branchOn = calc.lampLit[i];
        drawWireSegment(busL, ry, busR, ry, branchOn, calc.lampCurrent[i]);
        drawSwitch(285, ry, state.branchSwitches[i], `S${i + 1}`, `branch-${i}`);
        drawLamp(438, ry, i, calc.lampLit[i], calc.lampBrightness[i], state.burned[i], ROOM_NAMES[i]);
      }

      drawBattery(batX, 186, state.voltage);
      drawSwitch(310, 344, state.mainSwitch, "S0 (Geral)", "main");
    }
  }

  function animateLoop() {
    if (!reducedMotionQuery.matches) {
      state.animPhase += 0.9;
    }
    drawCircuit();
    window.requestAnimationFrame(animateLoop);
  }

  // Clique/Toque direto no Canvas (Pointer Events)
  el.circuitCanvas.addEventListener("pointerdown", function (evt) {
    const rect = el.circuitCanvas.getBoundingClientRect();
    const cx = ((evt.clientX - rect.left) / rect.width) * LOGICAL_WIDTH;
    const cy = ((evt.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT;

    for (let i = 0; i < state.hitRegions.length; i++) {
      const r = state.hitRegions[i];
      if (cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) {
        if (r.type === "switch") {
          toggleSwitch(r.id);
        } else if (r.type === "lamp") {
          toggleBurnLamp(r.id);
        }
        return;
      }
    }
  });

  // ==========================================================================
  // Controles e Interface
  // ==========================================================================
  function setFeedback(html, kind) {
    el.feedbackBox.className = "feedback-box" + (kind ? ` ${kind}` : "");
    el.feedbackBox.innerHTML = html;
  }

  function loadBestScore() {
    if (window.HubBridge && typeof window.HubBridge.getProgresso === "function") {
      const prog = window.HubBridge.getProgresso(GAME_SLUG);
      if (prog && prog.melhorPontuacao !== null && prog.melhorPontuacao !== undefined) {
        el.bestScoreDisplay.textContent = `${prog.melhorPontuacao} pts`;
        return;
      }
    }
    el.bestScoreDisplay.textContent = "—";
  }

  function toggleSwitch(id) {
    if (id === "main") {
      state.mainSwitch = !state.mainSwitch;
      AudioFX.click(state.mainSwitch);
    } else if (id.startsWith("branch-")) {
      const idx = Number(id.split("-")[1]);
      state.branchSwitches[idx] = !state.branchSwitches[idx];
      AudioFX.click(state.branchSwitches[idx]);
    }
    syncUI();
  }

  function toggleBurnLamp(idx) {
    state.burned[idx] = !state.burned[idx];
    if (state.burned[idx]) {
      AudioFX.pop();
      if (state.topology === "serie") {
        setFeedback(`💥 <strong>${ROOM_NAMES[idx]} queimou!</strong> Como o circuito está em <strong>Série</strong>, o único caminho da corrente se rompeu e <strong>todas as lâmpadas apagaram</strong>.`, "warn");
      } else {
        setFeedback(`💥 <strong>${ROOM_NAMES[idx]} queimou!</strong> Como o circuito está em <strong>Paralelo</strong>, apenas esse ramo abriu — as demais lâmpadas continuam acesas com o mesmo brilho!`, "warn");
      }
    } else {
      AudioFX.click(true);
      setFeedback(`🔧 <strong>${ROOM_NAMES[idx]}</strong> foi substituída por uma lâmpada nova.`, "");
    }
    syncUI();
  }

  function renderSwitchesButtons() {
    el.switchesGrid.innerHTML = "";
    const mainBtn = document.createElement("button");
    mainBtn.type = "button";
    mainBtn.className = "sw-btn" + (state.mainSwitch ? " is-on" : "");
    mainBtn.textContent = `S0 Geral: ${state.mainSwitch ? "LIGADO" : "DESLIG."}`;
    mainBtn.addEventListener("click", function () { toggleSwitch("main"); });
    el.switchesGrid.appendChild(mainBtn);

    if (state.topology === "paralelo") {
      for (let i = 0; i < state.lampCount; i++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "sw-btn" + (state.branchSwitches[i] ? " is-on" : "");
        b.textContent = `S${i + 1} ${ROOM_NAMES[i].split(" ")[0]}: ${state.branchSwitches[i] ? "ON" : "OFF"}`;
        (function (idx) {
          b.addEventListener("click", function () { toggleSwitch(`branch-${idx}`); });
        })(i);
        el.switchesGrid.appendChild(b);
      }
    }
  }

  function syncUI() {
    const calc = computeCircuit();
    el.benchTitle.textContent = `Bancada Interativa — Associação em ${state.topology === "serie" ? "Série" : "Paralelo"}`;

    el.hudCurrent.textContent = `${calc.totalCurrent.toFixed(1).replace(".", ",")} A`;
    el.hudLit.textContent = `${calc.litCount} / ${state.lampCount}`;
    el.hudScore.textContent = String(state.score);

    const firstLitIdx = calc.lampLit.findIndex(Boolean);
    const pct = firstLitIdx >= 0 ? Math.round(calc.lampBrightness[firstLitIdx] * 100) : 0;
    const vLit = firstLitIdx >= 0 ? calc.lampVoltage[firstLitIdx].toFixed(1).replace(".", ",") : "0";
    el.brightnessReadout.innerHTML = `Brilho por lâmpada acesa: <strong>${pct}%</strong>`;
    el.voltageReadout.innerHTML = `Tensão por lâmpada: <strong>${vLit} V</strong>`;

    el.topoBtns.forEach(function (b) {
      const act = b.dataset.topology === state.topology;
      b.classList.toggle("active", act);
      b.setAttribute("aria-pressed", String(act));
    });
    el.lampBtns.forEach(function (b) {
      const act = Number(b.dataset.lamps) === state.lampCount;
      b.classList.toggle("active", act);
      b.setAttribute("aria-pressed", String(act));
    });
    el.voltBtns.forEach(function (b) {
      const act = Number(b.dataset.voltage) === state.voltage;
      b.classList.toggle("active", act);
      b.setAttribute("aria-pressed", String(act));
    });

    renderSwitchesButtons();
  }

  function loadChallenge() {
    const ch = CHALLENGES[state.challengeIdx];
    state.solvedCurrent = false;
    el.btnNext.hidden = true;
    el.btnVerify.disabled = false;

    el.hudModeLabel.textContent = "Desafio";
    el.hudRound.textContent = `${state.challengeIdx + 1} / ${CHALLENGES.length}`;
    el.missionTag.textContent = `DESAFIO ${state.challengeIdx + 1} DE ${CHALLENGES.length}`;
    el.missionPill.textContent = ch.pill;
    el.missionTitle.textContent = ch.title;
    el.missionDesc.textContent = ch.desc;

    setFeedback("Monte o circuito seguindo os requisitos do desafio e clique em <strong>✓ Verificar Instalação</strong>.", "");
    syncUI();
  }

  function setMode(mode) {
    state.mode = mode;
    el.summaryModal.hidden = true;
    el.modeBtns.forEach(function (b) {
      const act = b.dataset.mode === mode;
      b.classList.toggle("active", act);
      b.setAttribute("aria-selected", String(act));
    });

    const isFree = mode === "livre";
    el.missionBanner.hidden = isFree;
    el.verifyWrap.hidden = isFree;
    el.btnNext.hidden = true;

    if (isFree) {
      el.hudModeLabel.textContent = "Modo";
      el.hudRound.textContent = "Livre";
      setFeedback("<strong>Bancada Livre:</strong> alterne entre <strong>Série</strong> e <strong>Paralelo</strong>, mude a tensão (6 V / 12 V) e use <strong>💥 Testar Lâmpada Queimada</strong>!", "");
      syncUI();
    } else {
      state.challengeIdx = 0;
      state.score = 0;
      state.hits = 0;
      state.burned = [false, false, false];
      state.mainSwitch = false;
      state.branchSwitches = [true, true, true];
      loadChallenge();
    }
  }

  function verifyChallenge() {
    const ch = CHALLENGES[state.challengeIdx];
    if (!ch || state.solvedCurrent) return;
    const calc = computeCircuit();

    if (ch.check(state, calc)) {
      state.solvedCurrent = true;
      state.hits += 1;
      state.score += 150;
      el.btnVerify.disabled = true;
      AudioFX.good();
      setFeedback(`<strong>✓ Instalação aprovada! (+150 pts)</strong> ${ch.success}`, "good");
      el.btnNext.textContent = state.challengeIdx + 1 >= CHALLENGES.length ? "Ver Resumo →" : "Próximo Desafio →";
      el.btnNext.hidden = false;

      if (window.HubBridge) {
        window.HubBridge.registrarProgresso(GAME_SLUG, { pontuacao: state.score, acertos: 1 });
        loadBestScore();
      }
      syncUI();
    } else {
      AudioFX.bad();
      setFeedback(`<strong>✗ A instalação ainda não atende a todos os requisitos.</strong> Dica: ${ch.hint}`, "bad");
    }
  }

  // ==========================================================================
  // Eventos
  // ==========================================================================
  el.btnMute.addEventListener("click", function () {
    const nextMuted = !AudioFX.isMuted();
    AudioFX.setMuted(nextMuted);
    el.btnMute.setAttribute("aria-pressed", String(nextMuted));
    el.btnMute.textContent = nextMuted ? "🔇 Som: Mudo" : "🔊 Som: Ligado";
  });

  el.btnCompare.addEventListener("click", function () {
    const willShow = el.comparePanel.hidden;
    el.comparePanel.hidden = !willShow;
    el.btnCompare.setAttribute("aria-expanded", String(willShow));
  });

  el.btnRestart.addEventListener("click", function () {
    state.burned = [false, false, false];
    state.mainSwitch = false;
    state.branchSwitches = [true, true, true];
    setMode(state.mode);
  });

  el.modeBtns.forEach(function (b) {
    b.addEventListener("click", function () { setMode(b.dataset.mode); });
  });

  el.topoBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      state.topology = b.dataset.topology;
      AudioFX.click(true);
      syncUI();
    });
  });

  el.lampBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      state.lampCount = Number(b.dataset.lamps);
      AudioFX.click(true);
      syncUI();
    });
  });

  el.voltBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      state.voltage = Number(b.dataset.voltage);
      AudioFX.click(true);
      syncUI();
    });
  });

  el.btnBurnTest.addEventListener("click", function () {
    // Queima a primeira lâmpada ainda boa (ou L1 se todas já estiverem queimadas)
    let target = 0;
    for (let i = 0; i < state.lampCount; i++) {
      if (!state.burned[i]) {
        target = i;
        break;
      }
    }
    if (!state.burned[target]) {
      toggleBurnLamp(target);
    } else {
      state.burned = [false, false, false];
      toggleBurnLamp(0);
    }
  });

  el.btnFixAll.addEventListener("click", function () {
    state.burned = [false, false, false];
    AudioFX.click(true);
    setFeedback("🔧 Todas as lâmpadas foram trocadas por novas!", "");
    syncUI();
  });

  el.btnVerify.addEventListener("click", verifyChallenge);

  el.btnNext.addEventListener("click", function () {
    if (state.challengeIdx + 1 >= CHALLENGES.length) {
      AudioFX.fanfare();
      el.sumScore.textContent = String(state.score);
      el.sumHits.textContent = `${state.hits} / ${CHALLENGES.length}`;
      el.summaryModal.hidden = false;
    } else {
      state.challengeIdx += 1;
      loadChallenge();
    }
  });

  el.btnPlayAgain.addEventListener("click", function () { setMode("desafios"); });
  el.btnGoFree.addEventListener("click", function () { setMode("livre"); });

  window.addEventListener("resize", setupCanvasHiDPI);

  // Inicialização
  setupCanvasHiDPI();
  loadBestScore();
  setMode("desafios");
  window.requestAnimationFrame(animateLoop);
})();
