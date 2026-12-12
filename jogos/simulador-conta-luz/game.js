// ============================================================================
// Simulador da Conta de Luz — 8º Ano EF (BNCC EF08CI01 / EF08CI04)
// 100% Offline • Canvas HiDPI • HubBridge • Web Audio API
// ============================================================================
(function () {
  "use strict";

  const GAME_SLUG = "simulador-conta-luz";
  const TOTAL_ROUNDS = 6;
  const DAYS_MONTH = 30;
  const LOGICAL_WIDTH = 500;
  const LOGICAL_HEIGHT = 360;

  const TARIFFS = {
    verde: { name: "Verde", rate: 0.80, color: "#22c55e" },
    amarela: { name: "Amarela", rate: 0.90, color: "#facc15" },
    vermelha: { name: "Vermelha", rate: 1.00, color: "#ef4444" }
  };

  // Base de aparelhos reais da residência
  function createHouseAppliances() {
    return [
      {
        id: "chuveiro", name: "Chuveiro Elétrico", icon: "🚿",
        wattsNormal: 5500, wattsEco: 3200,
        ecoLabelOn: "Modo Verão (3200 W)", ecoLabelOff: "Modo Inverno (5500 W)",
        isEco: false, hours: 1.0, minHours: 0.5, maxHours: 2.5, step: 0.25,
        essential: true, color: "#ef4444"
      },
      {
        id: "ar", name: "Ar-Condicionado", icon: "❄️",
        wattsNormal: 1500, wattsEco: 900,
        ecoLabelOn: "Inverter (900 W)", ecoLabelOff: "Convencional (1500 W)",
        isEco: false, hours: 4.0, minHours: 0.0, maxHours: 8.0, step: 0.5,
        essential: false, color: "#38bdf8"
      },
      {
        id: "geladeira", name: "Geladeira (média)", icon: "🧊",
        wattsNormal: 150, wattsEco: 100,
        ecoLabelOn: "Selo Procel A (100 W)", ecoLabelOff: "Antiga (150 W)",
        isEco: false, hours: 10.0, minHours: 10.0, maxHours: 10.0, step: 0,
        essential: true, color: "#22d3ee"
      },
      {
        id: "lampadas", name: "6 Lâmpadas da Casa", icon: "💡",
        wattsNormal: 360, wattsEco: 60,
        ecoLabelOn: "6× LED (60 W)", ecoLabelOff: "6× Incandescente (360 W)",
        isEco: false, hours: 5.0, minHours: 4.0, maxHours: 8.0, step: 0.5,
        essential: true, color: "#facc15"
      },
      {
        id: "ferro", name: "Ferro Elétrico", icon: "👔",
        wattsNormal: 1200, wattsEco: 1200,
        ecoLabelOn: null, ecoLabelOff: null,
        isEco: false, hours: 1.0, minHours: 0.0, maxHours: 2.5, step: 0.5,
        essential: false, color: "#fb923c"
      },
      {
        id: "pc", name: "Computador", icon: "💻",
        wattsNormal: 250, wattsEco: 250,
        ecoLabelOn: null, ecoLabelOff: null,
        isEco: false, hours: 4.0, minHours: 1.0, maxHours: 8.0, step: 0.5,
        essential: false, color: "#a855f7"
      },
      {
        id: "tv", name: "TV LED", icon: "📺",
        wattsNormal: 100, wattsEco: 100,
        ecoLabelOn: null, ecoLabelOff: null,
        isEco: false, hours: 4.0, minHours: 0.0, maxHours: 8.0, step: 0.5,
        essential: false, color: "#22c55e"
      }
    ];
  }

  // Missões do modo Economia / Difícil
  const ECONOMY_MISSIONS = [
    {
      title: "Fatura de Verão Sob Controle",
      flag: "verde",
      targetCost: 230,
      desc: "Reduza a conta mensal para no máximo R$ 230,00 na Bandeira Verde sem desligar itens essenciais (geladeira, banho mínimo e iluminação)."
    },
    {
      title: "Alerta de Bandeira Amarela",
      flag: "amarela",
      targetCost: 220,
      desc: "Com a tarifa em R$ 0,90/kWh, troque lâmpadas incandescentes por LED, ative modos econômicos e reduza a conta para ≤ R$ 220,00."
    },
    {
      title: "Crise Hídrica — Bandeira Vermelha!",
      flag: "vermelha",
      targetCost: 210,
      desc: "A tarifa subiu para R$ 1,00/kWh! Otimize toda a casa (Selo Procel A, LED, Verão e horas de uso) até a fatura ficar ≤ R$ 210,00."
    }
  ];

  // ==========================================================================
  // Utilitários
  // ==========================================================================
  function fmtBR(num, decimals) {
    const d = decimals !== undefined ? decimals : 2;
    return Number(num).toFixed(d).replace(".", ",");
  }

  function fmtKwh(num) {
    const clean = Number(num.toFixed(2));
    return String(clean).replace(".", ",");
  }

  function parseDecimal(str) {
    const cleaned = String(str || "").trim().replace("R$", "").replace(/\s+/g, "").replace(",", ".");
    const val = Number(cleaned);
    return Number.isFinite(val) ? val : NaN;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function applianceWatts(app) {
    return app.isEco ? app.wattsEco : app.wattsNormal;
  }

  function applianceMonthlyKwh(app) {
    return (applianceWatts(app) / 1000) * app.hours * DAYS_MONTH;
  }

  // ==========================================================================
  // Gerador de Desafios Limpos (Fácil e Médio)
  // ==========================================================================
  function generateCalcSeries(level) {
    const list = [];
    if (level === "facil") {
      const pool = [
        { name: "Chuveiro Elétrico", icon: "🚿", watts: 5000, hoursDay: 1, days: 30, color: "#ef4444" },
        { name: "Ar-Condicionado", icon: "❄️", watts: 1500, hoursDay: 4, days: 30, color: "#38bdf8" },
        { name: "Ferro Elétrico", icon: "👔", watts: 1200, hoursDay: 1, days: 20, color: "#fb923c" },
        { name: "Chuveiro (Verão)", icon: "🚿", watts: 3000, hoursDay: 1, days: 30, color: "#f97316" },
        { name: "TV LED", icon: "📺", watts: 100, hoursDay: 5, days: 30, color: "#22c55e" },
        { name: "Computador", icon: "💻", watts: 250, hoursDay: 4, days: 30, color: "#a855f7" },
        { name: "6 Lâmpadas Incandescentes", icon: "💡", watts: 360, hoursDay: 5, days: 30, color: "#facc15" },
        { name: "6 Lâmpadas LED", icon: "💡", watts: 60, hoursDay: 5, days: 30, color: "#4ade80" }
      ];
      for (let i = 0; i < TOTAL_ROUNDS; i++) {
        const base = pool[(i + randInt(0, 1)) % pool.length];
        const kwh = Number(((base.watts / 1000) * base.hoursDay * base.days).toFixed(2));
        list.push({
          title: `Consumo individual: ${base.name}`,
          desc: `Calcule o consumo total em kWh e o custo em reais durante ${base.days} dias usando E = (P / 1000) · Δt.`,
          items: [{
            name: base.name, icon: base.icon, watts: base.watts,
            hoursDay: base.hoursDay, days: base.days, kwh: kwh, color: base.color
          }],
          totalKwh: kwh
        });
      }
      return list;
    }

    // Médio: soma de 3 aparelhos com conversão W -> kW (30 dias)
    const trios = [
      [
        { name: "Chuveiro (Verão)", icon: "🚿", watts: 3000, hoursDay: 1, days: 30, color: "#ef4444" },
        { name: "TV LED", icon: "📺", watts: 100, hoursDay: 4, days: 30, color: "#22c55e" },
        { name: "Computador", icon: "💻", watts: 200, hoursDay: 5, days: 30, color: "#a855f7" }
      ],
      [
        { name: "Ar-Condicionado", icon: "❄️", watts: 1500, hoursDay: 2, days: 30, color: "#38bdf8" },
        { name: "Geladeira (média)", icon: "🧊", watts: 150, hoursDay: 10, days: 30, color: "#22d3ee" },
        { name: "6 Lâmpadas LED", icon: "💡", watts: 50, hoursDay: 6, days: 30, color: "#facc15" }
      ],
      [
        { name: "Ferro Elétrico", icon: "👔", watts: 1200, hoursDay: 1, days: 15, color: "#fb923c" },
        { name: "Chuveiro Elétrico", icon: "🚿", watts: 5000, hoursDay: 1, days: 30, color: "#ef4444" },
        { name: "TV LED", icon: "📺", watts: 100, hoursDay: 3, days: 30, color: "#22c55e" }
      ],
      [
        { name: "Ar-Condicionado Inverter", icon: "❄️", watts: 1000, hoursDay: 3, days: 30, color: "#38bdf8" },
        { name: "Computador", icon: "💻", watts: 250, hoursDay: 4, days: 30, color: "#a855f7" },
        { name: "6 Lâmpadas Incandescentes", icon: "💡", watts: 300, hoursDay: 5, days: 30, color: "#facc15" }
      ],
      [
        { name: "Chuveiro (Verão)", icon: "🚿", watts: 3500, hoursDay: 1, days: 20, color: "#ef4444" },
        { name: "Geladeira (média)", icon: "🧊", watts: 100, hoursDay: 10, days: 30, color: "#22d3ee" },
        { name: "Ferro Elétrico", icon: "👔", watts: 1000, hoursDay: 1, days: 10, color: "#fb923c" }
      ],
      [
        { name: "Ar-Condicionado", icon: "❄️", watts: 1500, hoursDay: 4, days: 20, color: "#38bdf8" },
        { name: "TV LED", icon: "📺", watts: 100, hoursDay: 5, days: 30, color: "#22c55e" },
        { name: "6 Lâmpadas LED", icon: "💡", watts: 60, hoursDay: 5, days: 30, color: "#facc15" }
      ]
    ];

    trios.forEach(function (trio, idx) {
      let sum = 0;
      const items = trio.map(function (it) {
        const kwh = Number(((it.watts / 1000) * it.hoursDay * it.days).toFixed(2));
        sum += kwh;
        return Object.assign({}, it, { kwh: kwh });
      });
      list.push({
        title: `Soma de 3 aparelhos — Fatura #${idx + 1}`,
        desc: "Converta cada potência de W para kW, calcule o consumo de cada aparelho e some para encontrar o total (kWh) e o valor em R$.",
        items: items,
        totalKwh: Number(sum.toFixed(2))
      });
    });
    return list;
  }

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
      tick: function (f) { playTone(f || 520, 0.045, "triangle", 0.045, 0); },
      good: function () {
        playTone(523.25, 0.12, "sine", 0.09, 0);
        playTone(659.25, 0.12, "sine", 0.09, 0.09);
        playTone(783.99, 0.18, "sine", 0.1, 0.18);
      },
      bad: function () {
        playTone(230, 0.14, "sawtooth", 0.06, 0);
        playTone(185, 0.18, "sawtooth", 0.06, 0.11);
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
  const state = {
    mode: "desafios",   // "desafios" | "economia"
    level: "facil",     // "facil" | "medio" | "dificil"
    flag: "verde",
    calcSeries: [],
    calcIndex: 0,
    ecoIndex: 0,
    houseAppliances: createHouseAppliances(),
    score: 0,
    hits: 0,
    solvedCurrent: false
  };

  const el = {
    btnMute: document.getElementById("btn-mute"),
    btnFormula: document.getElementById("btn-formula"),
    btnRestart: document.getElementById("btn-restart"),
    modeBtns: document.querySelectorAll(".mode-btn"),
    levelSelector: document.getElementById("level-selector"),
    levelBtns: document.querySelectorAll(".level-btn"),
    tariffBtns: document.querySelectorAll(".tariff-btn"),
    hudRoundLabel: document.getElementById("hud-round-label"),
    hudRound: document.getElementById("hud-round"),
    hudKwh: document.getElementById("hud-kwh"),
    hudBill: document.getElementById("hud-bill"),
    hudScore: document.getElementById("hud-score"),
    panelCalc: document.getElementById("panel-calc"),
    panelHouse: document.getElementById("panel-house"),
    calcTag: document.getElementById("calc-tag"),
    calcRatePill: document.getElementById("calc-rate-pill"),
    calcTitle: document.getElementById("calc-title"),
    calcDesc: document.getElementById("calc-desc"),
    calcAppliances: document.getElementById("calc-appliances"),
    inputKwh: document.getElementById("input-kwh"),
    inputCost: document.getElementById("input-cost"),
    btnCheckCalc: document.getElementById("btn-check-calc"),
    houseTag: document.getElementById("house-tag"),
    houseTarget: document.getElementById("house-target"),
    houseDesc: document.getElementById("house-desc"),
    goalProgressBar: document.getElementById("goal-progress-bar"),
    houseAppliances: document.getElementById("house-appliances"),
    btnCheckHouse: document.getElementById("btn-check-house"),
    villainBadge: document.getElementById("villain-badge"),
    chartCanvas: document.getElementById("chart-canvas"),
    feedbackBox: document.getElementById("feedback-box"),
    btnNext: document.getElementById("btn-next"),
    bestScoreDisplay: document.getElementById("best-score-display"),
    summaryModal: document.getElementById("summary-modal"),
    summaryIcon: document.getElementById("summary-icon"),
    summaryTitle: document.getElementById("summary-title"),
    summarySubtitle: document.getElementById("summary-subtitle"),
    sumScore: document.getElementById("sum-score"),
    sumHits: document.getElementById("sum-hits"),
    sumFlag: document.getElementById("sum-flag"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnNextLevel: document.getElementById("btn-next-level")
  };

  // ==========================================================================
  // Gráfico de Barras em Tempo Real (Canvas HiDPI)
  // ==========================================================================
  const ctx = el.chartCanvas.getContext("2d");

  function setupCanvasHiDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.chartCanvas.width = Math.round(LOGICAL_WIDTH * dpr);
    el.chartCanvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getActiveChartBars() {
    if (isHouseView()) {
      return state.houseAppliances.map(function (a) {
        return {
          label: `${a.icon} ${a.name.split(" ")[0]}`,
          fullName: a.name,
          kwh: Number(applianceMonthlyKwh(a).toFixed(1)),
          color: a.color
        };
      }).sort(function (a, b) { return b.kwh - a.kwh; });
    }
    const ch = state.calcSeries[state.calcIndex];
    if (!ch) return [];
    return ch.items.map(function (it) {
      return {
        label: `${it.icon} ${it.name.split(" ")[0]}`,
        fullName: it.name,
        kwh: it.kwh,
        color: it.color
      };
    }).sort(function (a, b) { return b.kwh - a.kwh; });
  }

  function drawBarChart() {
    const bars = getActiveChartBars();
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    ctx.fillStyle = "#070e1c";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    if (!bars.length) return;

    const topItem = bars[0];
    el.villainBadge.textContent = `⚡ Maior consumo: ${topItem.fullName} (${fmtKwh(topItem.kwh)} kWh)`;

    const padLeft = 118;
    const padRight = 76;
    const padTop = 26;
    const padBottom = 28;
    const usableW = LOGICAL_WIDTH - padLeft - padRight;
    const usableH = LOGICAL_HEIGHT - padTop - padBottom;
    const maxVal = Math.max(20, bars[0].kwh * 1.12);

    // Linhas de grade verticais
    for (let i = 0; i <= 4; i++) {
      const gx = padLeft + (usableW * i) / 4;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, padTop - 6);
      ctx.lineTo(gx, LOGICAL_HEIGHT - padBottom);
      ctx.stroke();

      ctx.font = "700 10.5px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`${Math.round((maxVal * i) / 4)}`, gx, LOGICAL_HEIGHT - 10);
    }

    const rowH = usableH / bars.length;
    const barH = Math.min(30, Math.max(16, rowH * 0.6));

    bars.forEach(function (bar, i) {
      const y = padTop + i * rowH + (rowH - barH) / 2;
      const bw = Math.max(4, (bar.kwh / maxVal) * usableW);

      // Rótulo à esquerda
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(bar.label, padLeft - 10, y + barH / 2 + 4);

      // Trilha de fundo
      ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
      ctx.beginPath();
      ctx.roundRect(padLeft, y, usableW, barH, 6);
      ctx.fill();

      // Barra proporcional
      ctx.fillStyle = bar.color;
      ctx.beginPath();
      ctx.roundRect(padLeft, y, bw, barH, 6);
      ctx.fill();

      // Valor à direita
      ctx.font = "800 11.5px ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = i === 0 ? "#fde047" : "#cbd5e1";
      ctx.fillText(`${fmtKwh(bar.kwh)} kWh`, padLeft + bw + 8, y + barH / 2 + 4);
    });
  }

  // ==========================================================================
  // Funções de Interface e Fluxo
  // ==========================================================================
  function isHouseView() {
    return state.mode === "economia" || state.level === "dificil";
  }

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

  function updateTariffButtons() {
    el.tariffBtns.forEach(function (btn) {
      const act = btn.dataset.flag === state.flag;
      btn.classList.toggle("active", act);
      btn.setAttribute("aria-pressed", String(act));
    });
  }

  function updateHUD() {
    const rate = TARIFFS[state.flag].rate;
    el.hudScore.textContent = String(state.score);

    if (isHouseView()) {
      const totalKwh = state.houseAppliances.reduce(function (acc, a) { return acc + applianceMonthlyKwh(a); }, 0);
      const totalCost = totalKwh * rate;
      el.hudRoundLabel.textContent = "Missão Casa";
      el.hudRound.textContent = `${state.ecoIndex + 1} / ${ECONOMY_MISSIONS.length}`;
      el.hudKwh.textContent = `${fmtKwh(totalKwh)} kWh`;
      el.hudBill.textContent = `R$ ${fmtBR(totalCost, 2)}`;

      // Barra de meta
      const mission = ECONOMY_MISSIONS[state.ecoIndex];
      if (mission) {
        const pct = Math.min(100, Math.round((totalCost / (mission.targetCost * 1.5)) * 100));
        el.goalProgressBar.style.width = `${pct}%`;
        el.goalProgressBar.style.background = totalCost <= mission.targetCost ? "#22c55e" : "#f59e0b";
      }
    } else {
      const ch = state.calcSeries[state.calcIndex];
      el.hudRoundLabel.textContent = "Desafio";
      el.hudRound.textContent = `${state.calcIndex + 1} / ${TOTAL_ROUNDS}`;
      if (state.solvedCurrent && ch) {
        el.hudKwh.textContent = `${fmtKwh(ch.totalKwh)} kWh`;
        el.hudBill.textContent = `R$ ${fmtBR(ch.totalKwh * rate, 2)}`;
      } else {
        el.hudKwh.textContent = "? kWh";
        el.hudBill.textContent = "R$ ?";
      }
    }
  }

  function renderCalcChallenge() {
    const ch = state.calcSeries[state.calcIndex];
    if (!ch) return;
    state.solvedCurrent = false;
    el.btnNext.hidden = true;
    el.inputKwh.value = "";
    el.inputCost.value = "";
    el.inputKwh.disabled = false;
    el.inputCost.disabled = false;
    el.btnCheckCalc.disabled = false;

    const rate = TARIFFS[state.flag].rate;
    const lvlTxt = state.level === "facil" ? "FÁCIL" : "MÉDIO";
    el.calcTag.textContent = `DESAFIO ${state.calcIndex + 1} • ${lvlTxt}`;
    el.calcRatePill.textContent = `Bandeira ${TARIFFS[state.flag].name}: R$ ${fmtBR(rate, 2)}/kWh`;
    el.calcTitle.textContent = ch.title;
    el.calcDesc.textContent = ch.desc;

    el.calcAppliances.innerHTML = "";
    ch.items.forEach(function (it) {
      const row = document.createElement("div");
      row.className = "calc-item";
      row.innerHTML = `
        <div class="calc-item-left">
          <span class="calc-item-icon">${it.icon}</span>
          <div>
            <div class="calc-item-name">${it.name}</div>
            <div class="calc-item-meta">${it.hoursDay} h/dia × ${it.days} dias = ${it.hoursDay * it.days} h totais</div>
          </div>
        </div>
        <span class="calc-item-badge">${it.watts} W</span>
      `;
      el.calcAppliances.appendChild(row);
    });

    setFeedback(`Use <strong>E (kWh) = (P / 1000) × Δt</strong> e multiplique o resultado por <strong>R$ ${fmtBR(rate, 2)}/kWh</strong>.`, "");
    updateHUD();
    drawBarChart();
  }

  function renderHouseView() {
    const mission = ECONOMY_MISSIONS[state.ecoIndex];
    state.solvedCurrent = false;
    state.flag = mission.flag;
    updateTariffButtons();
    el.btnNext.hidden = true;
    el.btnCheckHouse.disabled = false;

    el.houseTag.textContent = `MISSÃO DE ECONOMIA ${state.ecoIndex + 1} DE ${ECONOMY_MISSIONS.length}`;
    el.houseTarget.textContent = `Meta: ≤ R$ ${fmtBR(mission.targetCost, 2)}/mês`;
    el.houseDesc.textContent = mission.desc;

    el.houseAppliances.innerHTML = "";
    state.houseAppliances.forEach(function (app) {
      const card = document.createElement("div");
      card.className = "house-card" + (app.essential ? " essential" : "");

      const w = applianceWatts(app);
      const kwh = applianceMonthlyKwh(app);

      card.innerHTML = `
        <div class="house-card-top">
          <span class="house-name">${app.icon} ${app.name} ${app.essential ? '<span class="essential-tag">Essencial</span>' : ""}</span>
          <span class="house-watts">${w} W • ${fmtKwh(kwh)} kWh/mês</span>
        </div>
      `;

      const ctrl = document.createElement("div");
      ctrl.className = "house-controls";

      if (app.step > 0) {
        const sw = document.createElement("div");
        sw.className = "slider-wrap";
        const slider = document.createElement("input");
        slider.type = "range";
        slider.min = String(app.minHours);
        slider.max = String(app.maxHours);
        slider.step = String(app.step);
        slider.value = String(app.hours);
        slider.setAttribute("aria-label", `Horas diárias de uso de ${app.name}`);

        const hSpan = document.createElement("span");
        hSpan.className = "hours-val";
        hSpan.textContent = `${fmtKwh(app.hours)} h/dia`;

        slider.addEventListener("input", function () {
          app.hours = Number(slider.value);
          hSpan.textContent = `${fmtKwh(app.hours)} h/dia`;
          card.querySelector(".house-watts").textContent = `${applianceWatts(app)} W • ${fmtKwh(applianceMonthlyKwh(app))} kWh/mês`;
          AudioFX.tick(460);
          updateHUD();
          drawBarChart();
        });

        sw.appendChild(slider);
        sw.appendChild(hSpan);
        ctrl.appendChild(sw);
      } else {
        const fixedTxt = document.createElement("span");
        fixedTxt.className = "hours-val";
        fixedTxt.textContent = "Ligada 24h (equiv. 10 h/dia)";
        ctrl.appendChild(fixedTxt);
      }

      if (app.ecoLabelOn) {
        const ecoBtn = document.createElement("button");
        ecoBtn.type = "button";
        ecoBtn.className = "btn-eco-toggle" + (app.isEco ? " is-eco" : "");
        ecoBtn.textContent = app.isEco ? `✓ ${app.ecoLabelOn}` : `⚡ ${app.ecoLabelOff}`;
        ecoBtn.addEventListener("click", function () {
          app.isEco = !app.isEco;
          AudioFX.tick(app.isEco ? 680 : 420);
          renderHouseView();
        });
        ctrl.appendChild(ecoBtn);
      }

      card.appendChild(ctrl);
      el.houseAppliances.appendChild(card);
    });

    setFeedback("Ajuste o tempo diário e ative versões eficientes (LED, Verão, Inverter, Selo Procel A) até ficar abaixo da meta de <strong>R$</strong>!", "");
    updateHUD();
    drawBarChart();
  }

  function checkCalcAnswer() {
    const ch = state.calcSeries[state.calcIndex];
    if (!ch || state.solvedCurrent) return;

    const rate = TARIFFS[state.flag].rate;
    const expectedKwh = ch.totalKwh;
    const expectedCost = Number((expectedKwh * rate).toFixed(2));

    const userKwh = parseDecimal(el.inputKwh.value);
    const userCost = parseDecimal(el.inputCost.value);

    if (!Number.isFinite(userKwh) || !Number.isFinite(userCost)) {
      AudioFX.bad();
      setFeedback("Preencha os dois campos numéricos: <strong>Consumo Total (kWh)</strong> e <strong>Custo na Fatura (R$)</strong>.", "bad");
      return;
    }

    const kwhOk = Math.abs(userKwh - expectedKwh) <= 0.15;
    const costOk = Math.abs(userCost - expectedCost) <= 0.25;

    if (kwhOk && costOk) {
      state.solvedCurrent = true;
      state.hits += 1;
      const gained = state.level === "facil" ? 100 : 140;
      state.score += gained;
      el.inputKwh.disabled = true;
      el.inputCost.disabled = true;
      el.btnCheckCalc.disabled = true;
      AudioFX.good();

      setFeedback(`<strong>✓ Fatura conferida! (+${gained} pts)</strong> Consumo: <strong>${fmtKwh(expectedKwh)} kWh</strong> × R$ ${fmtBR(rate, 2)} = <strong>R$ ${fmtBR(expectedCost, 2)}</strong>.`, "good");
      el.btnNext.textContent = state.calcIndex + 1 >= TOTAL_ROUNDS ? "Ver Resumo da Série →" : "Próximo Desafio →";
      el.btnNext.hidden = false;

      if (window.HubBridge) {
        window.HubBridge.registrarProgresso(GAME_SLUG, { pontuacao: state.score, acertos: 1 });
        loadBestScore();
      }
      updateHUD();
    } else {
      AudioFX.bad();
      const first = ch.items[0];
      const firstKw = fmtKwh(first.watts / 1000);
      const firstHours = first.hoursDay * first.days;
      setFeedback(
        `<strong>✗ Revise o cálculo usando E = (P / 1000) · Δt!</strong> ` +
        `Exemplo do 1º aparelho (${first.name}): <strong>${first.watts} W ÷ 1000 = ${firstKw} kW</strong>; multiplicando por <strong>${firstHours} h</strong>, temos <strong>${fmtKwh(first.kwh)} kWh</strong>. ` +
        `Depois multiplique o total em kWh por <strong>R$ ${fmtBR(rate, 2)}/kWh</strong>.`,
        "bad"
      );
    }
  }

  function checkHouseMission() {
    const mission = ECONOMY_MISSIONS[state.ecoIndex];
    if (!mission || state.solvedCurrent) return;

    const rate = TARIFFS[state.flag].rate;
    const totalKwh = state.houseAppliances.reduce(function (acc, a) { return acc + applianceMonthlyKwh(a); }, 0);
    const totalCost = totalKwh * rate;

    if (totalCost <= mission.targetCost + 0.01) {
      state.solvedCurrent = true;
      state.hits += 1;
      const gained = 160;
      state.score += gained;
      el.btnCheckHouse.disabled = true;
      AudioFX.good();

      setFeedback(`<strong>✓ Meta atingida! (+${gained} pts)</strong> Você reduziu a fatura para <strong>R$ ${fmtBR(totalCost, 2)}</strong> (${fmtKwh(totalKwh)} kWh) mantendo todos os itens essenciais ligados!`, "good");
      el.btnNext.textContent = state.ecoIndex + 1 >= ECONOMY_MISSIONS.length ? "Ver Resumo →" : "Próxima Missão →";
      el.btnNext.hidden = false;

      if (window.HubBridge) {
        window.HubBridge.registrarProgresso(GAME_SLUG, { pontuacao: state.score, acertos: 1 });
        loadBestScore();
      }
      updateHUD();
    } else {
      AudioFX.bad();
      const diff = totalCost - mission.targetCost;
      setFeedback(
        `<strong>✗ Ainda acima da meta por R$ ${fmtBR(diff, 2)}!</strong> Olhe o gráfico de barras à direita: o maior vilão costuma ser o <strong>Chuveiro (5500 W)</strong>, o <strong>Ar-Condicionado</strong> ou as <strong>Lâmpadas Incandescentes</strong>. Troque para modos econômicos ou reduza horas de uso!`,
        "bad"
      );
    }
  }

  function showSummary() {
    AudioFX.fanfare();
    const total = isHouseView() ? ECONOMY_MISSIONS.length : TOTAL_ROUNDS;
    el.sumScore.textContent = String(state.score);
    el.sumHits.textContent = `${state.hits} / ${total}`;
    el.sumFlag.textContent = TARIFFS[state.flag].name;
    el.summaryIcon.textContent = "⚡";
    el.summaryTitle.textContent = "Missão Energética Concluída!";
    el.summarySubtitle.textContent = "Você dominou o cálculo de kWh, bandeiras tarifárias e eficiência energética.";
    el.btnNextLevel.hidden = isHouseView();
    el.summaryModal.hidden = false;
  }

  function refreshView() {
    const houseMode = isHouseView();
    el.panelCalc.hidden = houseMode;
    el.panelHouse.hidden = !houseMode;
    el.levelSelector.hidden = state.mode === "economia";
    el.summaryModal.hidden = true;

    el.modeBtns.forEach(function (b) {
      const act = b.dataset.mode === state.mode;
      b.classList.toggle("active", act);
      b.setAttribute("aria-selected", String(act));
    });

    el.levelBtns.forEach(function (b) {
      const act = b.dataset.level === state.level;
      b.classList.toggle("active", act);
      b.setAttribute("aria-pressed", String(act));
    });

    if (houseMode) {
      state.houseAppliances = createHouseAppliances();
      renderHouseView();
    } else {
      state.calcSeries = generateCalcSeries(state.level);
      state.calcIndex = 0;
      renderCalcChallenge();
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

  el.btnFormula.addEventListener("click", function () {
    setFeedback("📐 <strong>Fórmula do Consumo Elétrico:</strong> <code>E (kWh) = (P em Watts ÷ 1000) × Δt (horas)</code>. Exemplo: um chuveiro de 5000 W (5 kW) usado 1 h/dia por 30 dias consome <code>5 × 30 = 150 kWh</code>.", "info");
  });

  el.btnRestart.addEventListener("click", function () {
    state.score = 0;
    state.hits = 0;
    state.calcIndex = 0;
    state.ecoIndex = 0;
    refreshView();
  });

  el.modeBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.mode = btn.dataset.mode;
      state.score = 0;
      state.hits = 0;
      state.ecoIndex = 0;
      refreshView();
    });
  });

  el.levelBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.level = btn.dataset.level;
      state.score = 0;
      state.hits = 0;
      state.ecoIndex = 0;
      refreshView();
    });
  });

  el.tariffBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.flag = btn.dataset.flag;
      updateTariffButtons();
      AudioFX.tick(560);
      if (!isHouseView()) {
        const rate = TARIFFS[state.flag].rate;
        el.calcRatePill.textContent = `Bandeira ${TARIFFS[state.flag].name}: R$ ${fmtBR(rate, 2)}/kWh`;
      }
      updateHUD();
    });
  });

  el.btnCheckCalc.addEventListener("click", checkCalcAnswer);
  el.btnCheckHouse.addEventListener("click", checkHouseMission);

  [el.inputKwh, el.inputCost].forEach(function (inp) {
    inp.addEventListener("keydown", function (evt) {
      if (evt.key === "Enter") {
        evt.preventDefault();
        checkCalcAnswer();
      }
    });
  });

  el.btnNext.addEventListener("click", function () {
    if (isHouseView()) {
      if (state.ecoIndex + 1 >= ECONOMY_MISSIONS.length) {
        showSummary();
      } else {
        state.ecoIndex += 1;
        state.houseAppliances = createHouseAppliances();
        renderHouseView();
      }
    } else {
      if (state.calcIndex + 1 >= TOTAL_ROUNDS) {
        showSummary();
      } else {
        state.calcIndex += 1;
        renderCalcChallenge();
      }
    }
  });

  el.btnPlayAgain.addEventListener("click", function () {
    state.score = 0;
    state.hits = 0;
    state.calcIndex = 0;
    state.ecoIndex = 0;
    refreshView();
  });

  el.btnNextLevel.addEventListener("click", function () {
    state.level = state.level === "facil" ? "medio" : "dificil";
    state.score = 0;
    state.hits = 0;
    state.ecoIndex = 0;
    refreshView();
  });

  window.addEventListener("resize", function () {
    setupCanvasHiDPI();
    drawBarChart();
  });

  // Inicialização
  setupCanvasHiDPI();
  loadBestScore();
  refreshView();
})();
