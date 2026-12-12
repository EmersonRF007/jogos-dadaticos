// ============================================================================
// Mira a Laser de Ângulos — 6º Ano EF (BNCC: EF06MA25 / EF06MA26)
// 100% Offline | Canvas HiDPI | Pointer Events (Mouse/Toque) | Web Audio API
// ============================================================================
(function () {
  "use strict";

  const SLUG = "mira-laser-angulos";
  const TOTAL_ROUNDS = 8;
  const LOGICAL_WIDTH = 760;
  const LOGICAL_HEIGHT = 430;
  const CX = 380;
  const CY = 356;
  const PROTRACTOR_R = 258;
  const TARGET_R = 222;
  const MUTE_KEY = "mira_laser_angulos_muted";

  const ANGLE_META = {
    agudo: {
      label: "Agudo",
      color: "#38bdf8",
      fill: "rgba(56, 189, 248, 0.25)",
      pillClass: "pill-agudo",
      explain: function (deg) {
        return deg + "° é um ângulo agudo porque é maior que 0° e menor que 90°.";
      }
    },
    reto: {
      label: "Reto",
      color: "#22c55e",
      fill: "rgba(34, 197, 94, 0.26)",
      pillClass: "pill-reto",
      explain: function () {
        return "90° é um ângulo reto: forma um canto quadrado exato entre as duas semirretas.";
      }
    },
    obtuso: {
      label: "Obtuso",
      color: "#f59e0b",
      fill: "rgba(245, 158, 11, 0.25)",
      pillClass: "pill-obtuso",
      explain: function (deg) {
        return deg + "° é um ângulo obtuso porque é maior que 90° e menor que 180°.";
      }
    },
    raso: {
      label: "Raso",
      color: "#a855f7",
      fill: "rgba(168, 85, 247, 0.25)",
      pillClass: "pill-raso",
      explain: function () {
        return "180° é um ângulo raso: corresponde exatamente a meia-volta (linha reta).";
      }
    },
    nulo: {
      label: "Nulo",
      color: "#94a3b8",
      fill: "rgba(148, 163, 184, 0.2)",
      pillClass: "pill-nulo",
      explain: function () {
        return "0° é um ângulo nulo (as duas semirretas coincidem).";
      }
    }
  };

  const LEVEL_CONFIG = {
    facil: {
      name: "Fácil",
      nextLevel: "medio",
      dragStep: 5,
      sliderStep: 5,
      tolerance: 2,
      requireClassify: false,
      showLiveClass: true,
      showGuideRay: true,
      tickMode: "full",
      pointsHit: 100,
      pointsClassify: 25
    },
    medio: {
      name: "Médio",
      nextLevel: "dificil",
      dragStep: 5,
      sliderStep: 5,
      tolerance: 1,
      requireClassify: true,
      showLiveClass: false,
      showGuideRay: true,
      tickMode: "medium",
      pointsHit: 120,
      pointsClassify: 60
    },
    dificil: {
      name: "Difícil",
      nextLevel: null,
      dragStep: 1,
      sliderStep: 1,
      tolerance: 1,
      requireClassify: true,
      showLiveClass: false,
      showGuideRay: false,
      tickMode: "minimal",
      pointsHit: 150,
      pointsClassify: 80
    }
  };

  // Estado principal do jogo
  const state = {
    level: "facil",
    roundIndex: 0,
    rounds: [],
    angle: 45,
    score: 0,
    hits: 0,
    streak: 0,
    classifyCorrect: 0,
    classifyTotal: 0,
    phase: "aiming", // "aiming" | "firing" | "classify" | "resolved" | "finished"
    attemptsThisRound: 0,
    isDragging: false,
    muted: false,
    beamProgress: 0,
    beamAngle: 45,
    beamHit: false,
    particles: [],
    pulseTime: 0,
    lastTickSoundAt: 0,
    progressSaved: false
  };

  // Referências DOM
  const canvas = document.getElementById("protractor-canvas");
  const ctx = canvas.getContext("2d");
  const hudRound = document.getElementById("hud-round");
  const hudScore = document.getElementById("hud-score");
  const hudHits = document.getElementById("hud-hits");
  const hudStreak = document.getElementById("hud-streak");
  const missionTag = document.getElementById("mission-tag");
  const missionText = document.getElementById("mission-text");
  const feedbackBox = document.getElementById("feedback-box");
  const angleDisplay = document.getElementById("angle-display");
  const angleClassPill = document.getElementById("angle-class-pill");
  const angleSlider = document.getElementById("angle-slider");
  const btnFire = document.getElementById("btn-fire");
  const btnNext = document.getElementById("btn-next");
  const btnMute = document.getElementById("btn-mute");
  const btnHelp = document.getElementById("btn-help");
  const btnRestart = document.getElementById("btn-restart");
  const guidePanel = document.getElementById("guide-panel");
  const classifyCard = document.getElementById("classify-card");
  const classifyBadge = document.getElementById("classify-badge");
  const classifyButtons = Array.from(document.querySelectorAll(".btn-classify"));
  const levelButtons = Array.from(document.querySelectorAll(".level-btn"));
  const nudgeButtons = Array.from(document.querySelectorAll(".btn-nudge"));
  const bestScoreDisplay = document.getElementById("best-score-display");

  // Modal de resumo
  const summaryModal = document.getElementById("summary-modal");
  const summaryIcon = document.getElementById("summary-icon");
  const summaryTitle = document.getElementById("summary-title");
  const summarySubtitle = document.getElementById("summary-subtitle");
  const sumScore = document.getElementById("sum-score");
  const sumHits = document.getElementById("sum-hits");
  const sumClass = document.getElementById("sum-class");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnNextLevel = document.getElementById("btn-next-level");

  // ==========================================================================
  // Áudio offline via Web Audio API
  // ==========================================================================
  let audioCtx = null;

  function loadMutePreference() {
    try {
      state.muted = window.localStorage.getItem(MUTE_KEY) === "1";
    } catch (e) {
      state.muted = false;
    }
    updateMuteButton();
  }

  function saveMutePreference() {
    try {
      window.localStorage.setItem(MUTE_KEY, state.muted ? "1" : "0");
    } catch (e) {}
  }

  function updateMuteButton() {
    btnMute.setAttribute("aria-pressed", state.muted ? "true" : "false");
    btnMute.textContent = state.muted ? "🔇 Som: Mudo" : "🔊 Som: Ligado";
  }

  function ensureAudio() {
    if (state.muted) return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtor();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(freqStart, freqEnd, duration, type, volume, delay) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playTickSound() {
    const now = performance.now();
    if (now - state.lastTickSoundAt < 55) return;
    state.lastTickSoundAt = now;
    playTone(540, 480, 0.035, "triangle", 0.028, 0);
  }

  function playLaserSound() {
    playTone(980, 260, 0.18, "sawtooth", 0.06, 0);
  }

  function playHitSound() {
    playTone(523.25, 523.25, 0.11, "triangle", 0.09, 0.02);
    playTone(659.25, 659.25, 0.11, "triangle", 0.09, 0.1);
    playTone(783.99, 783.99, 0.18, "triangle", 0.1, 0.18);
  }

  function playMissSound() {
    playTone(260, 175, 0.22, "sawtooth", 0.065, 0.02);
  }

  function playVictorySound() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (n, idx) {
      playTone(n, n, 0.18, "triangle", 0.09, idx * 0.09);
    });
  }

  // ==========================================================================
  // Classificação e geração procedural de rodadas
  // ==========================================================================
  function classifyAngle(deg) {
    if (deg <= 0) return "nulo";
    if (deg < 90) return "agudo";
    if (deg === 90) return "reto";
    if (deg < 180) return "obtuso";
    return "raso";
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

  function buildRounds(level) {
    const rounds = [];

    if (level === "facil") {
      // Múltiplos de 15°, garantindo agudos, reto (90°), obtusos e raso (180°)
      const agudos = shuffle([15, 30, 45, 60, 75]).slice(0, 3);
      const obtusos = shuffle([105, 120, 135, 150, 165]).slice(0, 3);
      const selected = shuffle(agudos.concat([90, 180], obtusos));
      selected.forEach(function (deg) {
        rounds.push({
          target: deg,
          prompt: "Ajuste o laser para atingir o alvo em " + deg + "°.",
          relation: null,
          refAngle: null
        });
      });
      return rounds;
    }

    if (level === "medio") {
      // Múltiplos de 5°, garantindo variedade e classificação obrigatória
      const agudos = shuffle([15, 20, 25, 35, 40, 50, 55, 65, 70, 80, 85]).slice(0, 3);
      const obtusos = shuffle([95, 100, 110, 115, 125, 130, 140, 145, 155, 160, 170]).slice(0, 3);
      const selected = shuffle(agudos.concat([90, 180], obtusos));
      selected.forEach(function (deg) {
        rounds.push({
          target: deg,
          prompt: "Mire no alvo, dispare o laser e classifique o ângulo encontrado.",
          relation: null,
          refAngle: null
        });
      });
      return rounds;
    }

    // Nível Difícil: complementares (soma 90°) e suplementares (soma 180°)
    const compPairs = shuffle([
      { given: 20, target: 70 },
      { given: 25, target: 65 },
      { given: 35, target: 55 },
      { given: 40, target: 50 },
      { given: 55, target: 35 },
      { given: 65, target: 25 },
      { given: 75, target: 15 }
    ]).slice(0, 3);

    const suppPairs = shuffle([
      { given: 30, target: 150 },
      { given: 40, target: 140 },
      { given: 55, target: 125 },
      { given: 65, target: 115 },
      { given: 75, target: 105 },
      { given: 110, target: 70 },
      { given: 135, target: 45 }
    ]).slice(0, 3);

    const specialPairs = [
      {
        given: 90,
        target: 90,
        relation: "suplementar",
        prompt: "Mire no suplemento de 90° (α + 90° = 180°) e classifique-o."
      },
      {
        given: 0,
        target: 180,
        relation: "suplementar",
        prompt: "Mire no ângulo de meia-volta (suplemento de 0°) e classifique-o."
      }
    ];

    compPairs.forEach(function (p) {
      rounds.push({
        target: p.target,
        relation: "complementar",
        refAngle: p.given,
        prompt: "Calcule e mire no complemento de " + p.given + "° (α + " + p.given + "° = 90°)."
      });
    });

    suppPairs.forEach(function (p) {
      rounds.push({
        target: p.target,
        relation: "suplementar",
        refAngle: p.given,
        prompt: "Calcule e mire no suplemento de " + p.given + "° (α + " + p.given + "° = 180°)."
      });
    });

    specialPairs.forEach(function (p) {
      rounds.push({
        target: p.target,
        relation: p.relation,
        refAngle: p.given,
        prompt: p.prompt
      });
    });

    return shuffle(rounds);
  }

  // ==========================================================================
  // Canvas HiDPI e Desenho
  // ==========================================================================
  function setupHiDPICanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function degToCanvasPoint(deg, radius) {
    const rad = (deg * Math.PI) / 180;
    return {
      x: CX + Math.cos(rad) * radius,
      y: CY - Math.sin(rad) * radius
    };
  }

  function pointerToAngle(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const lx = ((clientX - rect.left) * LOGICAL_WIDTH) / rect.width;
    const ly = ((clientY - rect.top) * LOGICAL_HEIGHT) / rect.height;
    const dx = lx - CX;
    const dy = CY - ly;

    // Mantém o ângulo no semicírculo superior [0°, 180°]
    if (dy < -20) {
      return dx >= 0 ? 0 : 180;
    }
    let deg = (Math.atan2(Math.max(0, dy), dx) * 180) / Math.PI;
    deg = Math.max(0, Math.min(180, deg));
    const step = LEVEL_CONFIG[state.level].dragStep;
    return Math.round(deg / step) * step;
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 4.2;
      state.particles.push({
        x: x,
        y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1,
        decay: 0.025 + Math.random() * 0.02,
        size: 2.2 + Math.random() * 3,
        color: color
      });
    }
  }

  function updateParticles() {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= p.decay;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
      }
    }
  }

  function drawBackgroundGrid() {
    const bgGrad = ctx.createLinearGradient(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    bgGrad.addColorStop(0, "#090e1a");
    bgGrad.addColorStop(1, "#121d38");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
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
    ctx.restore();
  }

  function drawProtractor() {
    const cfg = LEVEL_CONFIG[state.level];

    ctx.save();

    // Corpo translúcido do transferidor
    ctx.beginPath();
    ctx.arc(CX, CY, PROTRACTOR_R, Math.PI, 0, false);
    ctx.closePath();
    ctx.fillStyle = "rgba(15, 23, 42, 0.62)";
    ctx.fill();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Arcos internos auxiliares
    ctx.beginPath();
    ctx.arc(CX, CY, PROTRACTOR_R - 54, Math.PI, 0, false);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Linha de base horizontal (0° — 180°)
    ctx.beginPath();
    ctx.moveTo(CX - PROTRACTOR_R - 26, CY);
    ctx.lineTo(CX + PROTRACTOR_R + 26, CY);
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Linha tracejada vertical de referência em 90°
    ctx.beginPath();
    ctx.moveTo(CX, CY);
    ctx.lineTo(CX, CY - PROTRACTOR_R);
    ctx.strokeStyle = "rgba(34, 197, 94, 0.22)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Marcações graduadas conforme o nível
    for (let deg = 0; deg <= 180; deg += 5) {
      let drawTick = false;
      let tickLen = 8;
      let isMajor = false;
      let drawLabel = false;

      if (cfg.tickMode === "full") {
        drawTick = true;
        if (deg % 15 === 0) {
          tickLen = 18;
          isMajor = true;
          drawLabel = true;
        } else if (deg % 5 === 0) {
          tickLen = 9;
        }
      } else if (cfg.tickMode === "medium") {
        drawTick = true;
        if (deg % 30 === 0) {
          tickLen = 18;
          isMajor = true;
          drawLabel = true;
        } else if (deg % 10 === 0) {
          tickLen = 12;
        } else {
          tickLen = 6;
        }
      } else {
        // minimal (Difícil): menos marcações
        if (deg % 45 === 0) {
          drawTick = true;
          tickLen = 18;
          isMajor = true;
          drawLabel = true;
        } else if (deg % 15 === 0) {
          drawTick = true;
          tickLen = 10;
        }
      }

      if (!drawTick) continue;

      const pOuter = degToCanvasPoint(deg, PROTRACTOR_R);
      const pInner = degToCanvasPoint(deg, PROTRACTOR_R - tickLen);

      ctx.beginPath();
      ctx.moveTo(pOuter.x, pOuter.y);
      ctx.lineTo(pInner.x, pInner.y);
      ctx.strokeStyle = isMajor ? "#e2e8f0" : "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = isMajor ? 2 : 1.1;
      ctx.stroke();

      if (drawLabel) {
        const pTxt = degToCanvasPoint(deg, PROTRACTOR_R + 22);
        ctx.fillStyle = deg === 90 ? "#4ade80" : "#cbd5e1";
        ctx.font = "700 13px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(deg + "°", pTxt.x, pTxt.y);
      }
    }

    ctx.restore();
  }

  function drawAngleArcHighlight() {
    const activeDeg = state.phase === "aiming" ? state.angle : state.beamAngle;
    const type = classifyAngle(activeDeg);
    const meta = ANGLE_META[type];

    // No Médio/Difícil durante a mira, usa cor neutra ciano até o disparo/classificação
    const revealColor =
      LEVEL_CONFIG[state.level].showLiveClass ||
      state.phase === "resolved" ||
      state.phase === "finished";

    const strokeColor = revealColor ? meta.color : "#38bdf8";
    const fillColor = revealColor ? meta.fill : "rgba(56, 189, 248, 0.16)";
    const arcRadius = 96;

    ctx.save();

    if (activeDeg > 0) {
      // Setor preenchido
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.arc(CX, CY, arcRadius, 0, -(activeDeg * Math.PI) / 180, true);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();

      // Contorno do arco
      ctx.beginPath();
      ctx.arc(CX, CY, arcRadius, 0, -(activeDeg * Math.PI) / 180, true);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Quadradinho tradicional do ângulo reto quando exatamente 90°
      if (activeDeg === 90) {
        const sq = 24;
        ctx.strokeStyle = revealColor ? "#22c55e" : "#38bdf8";
        ctx.lineWidth = 2.4;
        ctx.strokeRect(CX, CY - sq, sq, sq);
        ctx.beginPath();
        ctx.arc(CX + sq / 2, CY - sq / 2, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = revealColor ? "#22c55e" : "#38bdf8";
        ctx.fill();
      }

      // Rótulo do ângulo dentro do arco
      const midDeg = Math.max(12, Math.min(168, activeDeg / 2));
      const labelPos = degToCanvasPoint(midDeg, arcRadius + 24);
      ctx.fillStyle = strokeColor;
      ctx.font = "800 15px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(activeDeg + "°", labelPos.x, labelPos.y);
    }

    ctx.restore();
  }

  function drawTarget(round) {
    if (!round) return;
    const pos = degToCanvasPoint(round.target, TARGET_R);
    const pulse = 1 + Math.sin(state.pulseTime * 0.08) * 0.14;
    const isHit = (state.phase === "classify" || state.phase === "resolved") && state.beamHit;

    ctx.save();

    // Halo pulsante do alvo
    const halo = ctx.createRadialGradient(pos.x, pos.y, 4, pos.x, pos.y, 26 * pulse);
    if (isHit) {
      halo.addColorStop(0, "rgba(34, 197, 94, 0.7)");
      halo.addColorStop(1, "rgba(34, 197, 94, 0)");
    } else {
      halo.addColorStop(0, "rgba(244, 63, 94, 0.65)");
      halo.addColorStop(1, "rgba(244, 63, 94, 0)");
    }
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 26 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Anéis do alvo
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 15, 0, Math.PI * 2);
    ctx.fillStyle = isHit ? "rgba(22, 163, 74, 0.35)" : "rgba(15, 23, 42, 0.85)";
    ctx.fill();
    ctx.strokeStyle = isHit ? "#4ade80" : "#f43f5e";
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
    ctx.strokeStyle = isHit ? "#86efac" : "#fda4af";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = isHit ? "#dcfce7" : "#fff1f2";
    ctx.fill();

    ctx.restore();
  }

  function drawAimGuideAndBeam() {
    const cfg = LEVEL_CONFIG[state.level];
    const aimDeg = state.phase === "aiming" ? state.angle : state.beamAngle;

    ctx.save();

    // Semirreta de mira (guia pontilhada) durante o ajuste
    if (state.phase === "aiming") {
      const guideLen = cfg.showGuideRay ? PROTRACTOR_R - 6 : 118;
      const pEnd = degToCanvasPoint(aimDeg, guideLen);
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(pEnd.x, pEnd.y);
      ctx.strokeStyle = "rgba(244, 63, 94, 0.65)";
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Alça interativa arrastável na ponta da mira
      const handlePos = degToCanvasPoint(aimDeg, cfg.showGuideRay ? 168 : 118);
      ctx.beginPath();
      ctx.arc(handlePos.x, handlePos.y, 10, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(244, 63, 94, 0.25)";
      ctx.fill();
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Feixe de laser disparado
    if (state.phase === "firing" || state.phase === "classify" || state.phase === "resolved") {
      const maxLen = state.beamHit ? TARGET_R : PROTRACTOR_R + 30;
      const currentLen = maxLen * state.beamProgress;
      const pBeam = degToCanvasPoint(state.beamAngle, currentLen);

      // Brilho externo do feixe
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(pBeam.x, pBeam.y);
      ctx.strokeStyle = state.beamHit ? "rgba(34, 197, 94, 0.32)" : "rgba(244, 63, 94, 0.32)";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.stroke();

      // Núcleo do feixe
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(pBeam.x, pBeam.y);
      ctx.strokeStyle = state.beamHit ? "#4ade80" : "#fb7185";
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.stroke();

      // Linha branca central
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(pBeam.x, pBeam.y);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.2;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawEmitter() {
    const deg = state.phase === "aiming" ? state.angle : state.beamAngle;
    const rad = -(deg * Math.PI) / 180;

    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(rad);

    // Cano do emissor laser
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(6, -7, 28, 14, 4);
    ctx.fill();
    ctx.stroke();

    // Lente emissora na ponta
    ctx.fillStyle = "#fb7185";
    ctx.fillRect(31, -4, 5, 8);

    ctx.restore();

    // Base circular do emissor no vértice do ângulo
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, 16, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(CX, CY, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#f43f5e";
    ctx.fill();

    // Rótulo do vértice
    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Vértice (0° a 180°)", CX, CY + 34);
    ctx.restore();
  }

  function drawParticles() {
    ctx.save();
    state.particles.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function renderFrame() {
    state.pulseTime += 1;

    if (state.phase === "firing") {
      state.beamProgress = Math.min(1, state.beamProgress + 0.14);
      if (state.beamProgress >= 1) {
        onBeamArrived();
      }
    }

    updateParticles();

    drawBackgroundGrid();
    drawProtractor();
    drawAngleArcHighlight();
    drawTarget(state.rounds[state.roundIndex]);
    drawAimGuideAndBeam();
    drawEmitter();
    drawParticles();

    window.requestAnimationFrame(renderFrame);
  }

  // ==========================================================================
  // Interface e Fluxo do Jogo
  // ==========================================================================
  function setFeedback(html, variant) {
    feedbackBox.className = "feedback-box";
    if (variant === "good") feedbackBox.classList.add("is-good");
    if (variant === "bad") feedbackBox.classList.add("is-bad");
    if (variant === "warn") feedbackBox.classList.add("is-warn");
    feedbackBox.innerHTML = html;
  }

  function updateHUD() {
    const shownRound = Math.min(state.roundIndex + 1, TOTAL_ROUNDS);
    hudRound.textContent = shownRound + " / " + TOTAL_ROUNDS;
    hudScore.textContent = String(state.score);
    hudHits.textContent = String(state.hits);
    hudStreak.textContent = state.streak + "🔥";
  }

  function updateBestScoreDisplay() {
    if (!window.HubBridge) {
      bestScoreDisplay.textContent = "—";
      return;
    }
    const prog = window.HubBridge.getProgresso(SLUG);
    if (prog && typeof prog.melhorPontuacao === "number") {
      bestScoreDisplay.textContent = prog.melhorPontuacao + " pts";
    } else {
      bestScoreDisplay.textContent = "—";
    }
  }

  function setAngle(newDeg, withSound) {
    const clamped = Math.max(0, Math.min(180, Math.round(newDeg)));
    if (clamped !== state.angle && withSound) {
      playTickSound();
    }
    state.angle = clamped;
    angleDisplay.textContent = clamped + "°";
    angleSlider.value = String(clamped);

    const cfg = LEVEL_CONFIG[state.level];
    if (cfg.showLiveClass || state.phase === "resolved") {
      const meta = ANGLE_META[classifyAngle(clamped)];
      angleClassPill.textContent = meta.label;
      angleClassPill.className = "class-pill " + meta.pillClass;
    } else {
      angleClassPill.textContent = "Classifique!";
      angleClassPill.className = "class-pill pill-hidden";
    }
  }

  function setAimControlsEnabled(enabled) {
    angleSlider.disabled = !enabled;
    nudgeButtons.forEach(function (btn) {
      btn.disabled = !enabled;
    });
    btnFire.disabled = !enabled;
  }

  function resetClassifyButtons(enabled) {
    classifyCard.classList.remove("awaiting");
    classifyButtons.forEach(function (btn) {
      btn.disabled = !enabled;
      btn.classList.remove("correct", "wrong");
    });
  }

  function loadRound() {
    const round = state.rounds[state.roundIndex];
    const cfg = LEVEL_CONFIG[state.level];

    state.phase = "aiming";
    state.attemptsThisRound = 0;
    state.beamProgress = 0;
    state.beamHit = false;

    missionTag.textContent = "MISSÃO " + (state.roundIndex + 1) + " • " + cfg.name.toUpperCase();
    missionText.textContent = round.prompt;

    angleSlider.step = String(cfg.sliderStep);
    classifyBadge.textContent = cfg.requireClassify ? "Obrigatória" : "Bônus (+25 pts)";

    btnFire.hidden = false;
    btnNext.hidden = true;
    setAimControlsEnabled(true);
    resetClassifyButtons(false);

    // Começa em um ângulo diferente do alvo para incentivar o ajuste
    const startAngle = round.target === 45 ? 120 : 45;
    setAngle(startAngle, false);
    updateHUD();

    setFeedback(
      "Arraste sobre o transferidor ou use os botões para mirar o laser e clique em <strong>Disparar Laser</strong>.",
      ""
    );
  }

  function startMatch(level) {
    state.level = level || state.level;
    state.rounds = buildRounds(state.level);
    state.roundIndex = 0;
    state.score = 0;
    state.hits = 0;
    state.streak = 0;
    state.classifyCorrect = 0;
    state.classifyTotal = 0;
    state.particles = [];
    state.progressSaved = false;

    levelButtons.forEach(function (btn) {
      const isCurrent = btn.getAttribute("data-level") === state.level;
      btn.classList.toggle("active", isCurrent);
      btn.setAttribute("aria-pressed", isCurrent ? "true" : "false");
    });

    summaryModal.hidden = true;
    loadRound();
  }

  function fireLaser() {
    if (state.phase !== "aiming") return;
    const round = state.rounds[state.roundIndex];
    const cfg = LEVEL_CONFIG[state.level];

    state.attemptsThisRound += 1;
    state.beamAngle = state.angle;
    state.beamProgress = 0;
    state.beamHit = Math.abs(state.angle - round.target) <= cfg.tolerance;
    state.phase = "firing";
    setAimControlsEnabled(false);
    playLaserSound();
  }

  function onBeamArrived() {
    const round = state.rounds[state.roundIndex];
    const cfg = LEVEL_CONFIG[state.level];

    if (!state.beamHit) {
      playMissSound();
      const diff = round.target - state.beamAngle;
      const dirHint = diff > 0
        ? "Aumente o ângulo (gire no sentido anti-horário)."
        : "Diminua o ângulo (gire no sentido horário).";

      const pMiss = degToCanvasPoint(state.beamAngle, PROTRACTOR_R);
      spawnParticles(pMiss.x, pMiss.y, "#f43f5e", 10);

      state.streak = 0;
      state.phase = "aiming";
      setAimControlsEnabled(true);
      updateHUD();

      const extraHint = state.level === "dificil"
        ? " Revise a soma (" + (round.relation === "complementar" ? "90°" : "180°") + ") e tente novamente!"
        : " " + dirHint;

      setFeedback(
        "Quase! O feixe passou em <strong>" + state.beamAngle + "°</strong>." + extraHint,
        "bad"
      );
      return;
    }

    // Alvo atingido! Alinha visualmente ao alvo exato
    state.beamAngle = round.target;
    setAngle(round.target, false);
    playHitSound();

    const pHit = degToCanvasPoint(round.target, TARGET_R);
    spawnParticles(pHit.x, pHit.y, "#4ade80", 24);

    state.hits += 1;
    state.streak += 1;
    const firstTryBonus = state.attemptsThisRound === 1 ? 20 : 0;
    const gained = cfg.pointsHit + firstTryBonus;
    state.score += gained;
    updateHUD();

    const correctType = classifyAngle(round.target);
    const meta = ANGLE_META[correctType];

    if (cfg.requireClassify) {
      state.phase = "classify";
      resetClassifyButtons(true);
      classifyCard.classList.add("awaiting");
      btnFire.hidden = true;
      btnNext.hidden = true;
      setFeedback(
        "🎯 <strong>Alvo atingido em " + round.target + "°!</strong> (+" + gained + " pts) Agora classifique esse ângulo nos botões ao lado para concluir a rodada.",
        "warn"
      );
    } else {
      // Nível Fácil: mostra classificação + permite bônus opcional ou avançar
      state.phase = "resolved";
      resetClassifyButtons(true);
      btnFire.hidden = true;
      btnNext.hidden = false;
      btnNext.textContent = state.roundIndex === TOTAL_ROUNDS - 1 ? "Ver Resultado Final →" : "Próximo Alvo →";
      setFeedback(
        "🎯 <strong>Alvo atingido em " + round.target + "°!</strong> (+" + gained + " pts) " + meta.explain(round.target) + " Clique na classificação ao lado para <strong>+25 pts bônus</strong> ou avance.",
        "good"
      );
    }
  }

  function handleClassification(chosenType) {
    if (state.phase !== "classify" && !(state.level === "facil" && state.phase === "resolved")) {
      return;
    }
    const round = state.rounds[state.roundIndex];
    const cfg = LEVEL_CONFIG[state.level];
    const correctType = classifyAngle(round.target);
    const meta = ANGLE_META[correctType];
    const isCorrect = chosenType === correctType;

    state.classifyTotal += 1;
    if (isCorrect) {
      state.classifyCorrect += 1;
      state.score += cfg.pointsClassify;
      playHitSound();
    } else {
      state.streak = 0;
      playMissSound();
    }

    classifyCard.classList.remove("awaiting");
    classifyButtons.forEach(function (btn) {
      const t = btn.getAttribute("data-type");
      btn.disabled = true;
      if (t === correctType) {
        btn.classList.add("correct");
      } else if (t === chosenType && !isCorrect) {
        btn.classList.add("wrong");
      }
    });

    state.phase = "resolved";
    setAngle(round.target, false);
    updateHUD();

    btnFire.hidden = true;
    btnNext.hidden = false;
    btnNext.textContent = state.roundIndex === TOTAL_ROUNDS - 1 ? "Ver Resultado Final →" : "Próximo Alvo →";

    if (isCorrect) {
      setFeedback(
        "✅ <strong>Classificação correta!</strong> (+" + cfg.pointsClassify + " pts) " + meta.explain(round.target),
        "good"
      );
    } else {
      const chosenLabel = ANGLE_META[chosenType] ? ANGLE_META[chosenType].label : chosenType;
      setFeedback(
        "❌ Você marcou <strong>" + chosenLabel + "</strong>, mas o correto é <strong>" + meta.label + "</strong>. " + meta.explain(round.target),
        "bad"
      );
    }
  }

  function nextRoundOrFinish() {
    if (state.roundIndex < TOTAL_ROUNDS - 1) {
      state.roundIndex += 1;
      loadRound();
      return;
    }

    // Fim da partida
    state.phase = "finished";
    playVictorySound();

    if (!state.progressSaved && window.HubBridge) {
      window.HubBridge.registrarProgresso(SLUG, {
        pontuacao: state.score,
        acertos: state.hits
      });
      state.progressSaved = true;
      updateBestScoreDisplay();
    }

    const cfg = LEVEL_CONFIG[state.level];
    summaryIcon.textContent = state.hits === TOTAL_ROUNDS ? "🏆" : "🎯";
    summaryTitle.textContent = "Nível " + cfg.name + " Concluído!";
    summarySubtitle.textContent =
      "Você completou todas as " + TOTAL_ROUNDS + " missões de Mira a Laser de Ângulos.";
    sumScore.textContent = state.score + " pts";
    sumHits.textContent = state.hits + " / " + TOTAL_ROUNDS;
    sumClass.textContent = state.classifyTotal > 0
      ? state.classifyCorrect + " / " + state.classifyTotal
      : "—";

    if (cfg.nextLevel) {
      btnNextLevel.hidden = false;
      btnNextLevel.textContent = "Ir para " + LEVEL_CONFIG[cfg.nextLevel].name + " →";
    } else {
      btnNextLevel.hidden = true;
    }

    summaryModal.hidden = false;
  }

  // ==========================================================================
  // Eventos (Pointer Events, Controles e Teclado)
  // ==========================================================================
  canvas.addEventListener("pointerdown", function (e) {
    if (state.phase !== "aiming") return;
    state.isDragging = true;
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (err) {}
    }
    setAngle(pointerToAngle(e.clientX, e.clientY), true);
  });

  canvas.addEventListener("pointermove", function (e) {
    if (!state.isDragging || state.phase !== "aiming") return;
    setAngle(pointerToAngle(e.clientX, e.clientY), true);
  });

  function stopDragging(e) {
    if (!state.isDragging) return;
    state.isDragging = false;
    if (canvas.releasePointerCapture) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
  }

  canvas.addEventListener("pointerup", stopDragging);
  canvas.addEventListener("pointercancel", stopDragging);

  angleSlider.addEventListener("input", function () {
    if (state.phase !== "aiming") return;
    setAngle(Number(angleSlider.value), true);
  });

  nudgeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state.phase !== "aiming") return;
      const delta = Number(btn.getAttribute("data-delta")) || 0;
      setAngle(state.angle + delta, true);
    });
  });

  btnFire.addEventListener("click", fireLaser);
  btnNext.addEventListener("click", nextRoundOrFinish);

  classifyButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      handleClassification(btn.getAttribute("data-type"));
    });
  });

  levelButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const lvl = btn.getAttribute("data-level");
      if (lvl && LEVEL_CONFIG[lvl]) {
        startMatch(lvl);
      }
    });
  });

  btnMute.addEventListener("click", function () {
    state.muted = !state.muted;
    saveMutePreference();
    updateMuteButton();
  });

  btnHelp.addEventListener("click", function () {
    const isHidden = guidePanel.hidden;
    guidePanel.hidden = !isHidden;
    btnHelp.setAttribute("aria-expanded", isHidden ? "true" : "false");
  });

  btnRestart.addEventListener("click", function () {
    startMatch(state.level);
  });

  btnPlayAgain.addEventListener("click", function () {
    startMatch(state.level);
  });

  btnNextLevel.addEventListener("click", function () {
    const next = LEVEL_CONFIG[state.level].nextLevel;
    if (next) {
      startMatch(next);
    }
  });

  // Atalhos de teclado acessíveis
  window.addEventListener("keydown", function (e) {
    if (!summaryModal.hidden) return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "BUTTON")) {
      return;
    }
    if (state.phase === "aiming") {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setAngle(state.angle + (e.shiftKey ? 15 : 5), true);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setAngle(state.angle - (e.shiftKey ? 15 : 5), true);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fireLaser();
      }
    } else if (state.phase === "resolved" && e.key === "Enter") {
      e.preventDefault();
      nextRoundOrFinish();
    }
  });

  window.addEventListener("resize", setupHiDPICanvas);

  // ==========================================================================
  // Inicialização
  // ==========================================================================
  loadMutePreference();
  setupHiDPICanvas();
  updateBestScoreDisplay();
  startMatch("facil");
  window.requestAnimationFrame(renderFrame);
})();
