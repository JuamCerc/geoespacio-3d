/* ============================================================================
 * simulacro.js — GeoEspacio 3D
 * Modo Simulacro con Tiempo estilo Examen de Admisión Talento PUCP.
 * Reutiliza GeoApp.ejercicios (generateProblem, renderInlineMath) y
 * GeoApp.problemBank sin duplicar lógica matemática ni renderizado KaTeX.
 * ============================================================================ */

(function () {
  const GeoApp = window.GeoApp;
  if (!GeoApp) return;

  let simulacroInitialized = false;
  let timerId = null;
  const HISTORY_KEY = 'geo_simulacro_history_v1';
  const MAX_HISTORY = 50;
  let memoryHistory = [];

  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isValidHistoryRecord(r) {
    if (!r || typeof r !== 'object' || typeof r.id !== 'string' || r.id.length === 0) {
      return false;
    }
    const total = Number(r.total);
    const correct = Number(r.correct);
    const pct = Number(r.pct);
    if (!Number.isFinite(total) || !Number.isFinite(correct) || !Number.isFinite(pct)) {
      return false;
    }
    r.total = total;
    r.correct = correct;
    r.pct = pct;
    if (r.incorrect !== undefined) {
      const inc = Number(r.incorrect);
      if (Number.isFinite(inc)) r.incorrect = inc;
    }
    if (r.blank !== undefined) {
      const blk = Number(r.blank);
      if (Number.isFinite(blk)) r.blank = blk;
    }
    if (r.elapsedSec !== undefined) {
      const elap = Number(r.elapsedSec);
      if (Number.isFinite(elap)) r.elapsedSec = elap;
    }
    return true;
  }

  function loadHistory() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(HISTORY_KEY);
        if (!raw) {
          memoryHistory = [];
          return [];
        }
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          memoryHistory = parsed.filter(isValidHistoryRecord).slice(0, MAX_HISTORY);
          return memoryHistory.slice();
        }
      }
    } catch {
      // Fallback en memoria si localStorage falla o JSON está corrupto
    }
    return memoryHistory.slice();
  }

  function persistHistory(list) {
    const clean = (Array.isArray(list) ? list : []).filter(isValidHistoryRecord).slice(0, MAX_HISTORY);
    memoryHistory = clean;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(clean));
      }
    } catch {
      // Ignorar errores de cuota o modo privado
    }
    return clean;
  }

  function saveAttempt(record) {
    if (!isValidHistoryRecord(record)) return loadHistory();
    const current = loadHistory();
    if (current.some((r) => r.id === record.id)) return current;
    return persistHistory([record, ...current]);
  }

  function deleteAttempt(id) {
    const current = loadHistory();
    return persistHistory(current.filter((r) => r.id !== id));
  }

  function clearHistory() {
    memoryHistory = [];
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(HISTORY_KEY);
      }
    } catch {
      // Ignorar si localStorage no está disponible
    }
    return [];
  }

  function computeHistoryStats(history) {
    const list = Array.isArray(history) ? history : [];
    const count = list.length;
    if (!count) {
      return { count: 0, avgPct: 0, bestPct: 0, trendDelta: null, topicSummary: [] };
    }
    const sumPct = list.reduce((s, r) => s + (Number(r.pct) || 0), 0);
    const avgPct = Math.round(sumPct / count);
    const bestPct = Math.max(...list.map((r) => Number(r.pct) || 0));

    let trendDelta = null;
    if (count >= 2) {
      const latest = Number(list[0].pct) || 0;
      const prevAvg = list.slice(1).reduce((s, r) => s + (Number(r.pct) || 0), 0) / (count - 1);
      trendDelta = Math.round(latest - prevAvg);
    }

    const topicMap = new Map();
    list.forEach((rec) => {
      if (!Array.isArray(rec.byTopic)) return;
      rec.byTopic.forEach((row) => {
        if (!row || !row.topic) return;
        if (!topicMap.has(row.topic)) {
          topicMap.set(row.topic, { topic: row.topic, correct: 0, total: 0 });
        }
        const agg = topicMap.get(row.topic);
        agg.correct += Number(row.correct) || 0;
        agg.total += Number(row.total) || 0;
      });
    });

    const topicSummary = Array.from(topicMap.values())
      .map((t) => ({
        ...t,
        pct: t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0,
      }))
      .sort((a, b) => a.pct - b.pct);

    return { count, avgPct, bestPct, trendDelta, topicSummary };
  }

  function formatShortDate(iso) {
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '—';
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      return `${dd}/${mm}`;
    } catch {
      return '—';
    }
  }

  function formatReadableDateTime(iso) {
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '—';
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const min = String(d.getMinutes()).padStart(2, '0');
      return `${dd}/${mm} ${hh}:${min}`;
    } catch {
      return '—';
    }
  }

  function buildHistoryChartSvg(history) {
    const items = (Array.isArray(history) ? history : []).slice(0, 12).reverse();
    if (!items.length) return '';

    const padL = 36;
    const padR = 20;
    const padT = 18;
    const padB = 26;
    const plotW = 420 - padL - padR; // 364
    const plotH = 130 - padT - padB; // 86
    const y70 = padT + 0.3 * plotH;

    const pts = items.map((rec, idx) => {
      const pct = Math.max(0, Math.min(100, Number(rec.pct) || 0));
      const x = items.length === 1 ? padL + plotW / 2 : padL + (idx / (items.length - 1)) * plotW;
      const y = padT + (1 - pct / 100) * plotH;
      return { x, y, pct, label: formatShortDate(rec.dateISO) };
    });

    const polyPoints = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath =
      pts.length > 1
        ? `M ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
          pts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') +
          ` L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
        : '';

    const dotsAndLabels = pts
      .map((p) => {
        const yPct = Math.max(11, p.y - 10);
        return `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.6" fill="var(--geo-accent, #38bdf8)" stroke="#0f172a" stroke-width="1.2"/>
          <text x="${p.x.toFixed(1)}" y="${yPct.toFixed(1)}" fill="#e2e8f0" font-size="9.5" font-weight="600" text-anchor="middle" style="paint-order:stroke;stroke:rgba(15,23,42,0.85);stroke-width:2.5px;">${p.pct}%</text>
          <text x="${p.x.toFixed(1)}" y="121" fill="#94a3b8" font-size="8.5" text-anchor="middle">${escHtml(p.label)}</text>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 420 130" role="img" aria-label="Curva de evolución de puntajes en simulacros" style="width:100%;max-width:520px;height:auto;display:block;margin:0 auto;">
        <rect x="2" y="2" width="416" height="126" rx="12" fill="rgba(148,163,184,0.08)" stroke="rgba(148,163,184,0.28)" stroke-width="1"/>
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.35)" stroke-width="1"/>
        <line x1="${padL}" y1="${padT + plotH}" x2="${padL + plotW}" y2="${padT + plotH}" stroke="rgba(148,163,184,0.35)" stroke-width="1"/>
        <line x1="${padL}" y1="${y70.toFixed(1)}" x2="${padL + plotW}" y2="${y70.toFixed(1)}" stroke="#34d399" stroke-width="1.2" stroke-dasharray="4 4"/>
        <text x="${padL - 5}" y="${y70.toFixed(1)}" fill="#34d399" font-size="8.5" text-anchor="end" dominant-baseline="central">70%</text>
        <text x="${padL - 5}" y="${padT}" fill="#94a3b8" font-size="8.5" text-anchor="end" dominant-baseline="central">100%</text>
        <text x="${padL - 5}" y="${padT + plotH}" fill="#94a3b8" font-size="8.5" text-anchor="end" dominant-baseline="central">0%</text>
        ${areaPath ? `<path d="${areaPath}" fill="var(--geo-accent-soft, rgba(56,189,248,0.16))"/>` : ''}
        ${pts.length > 1 ? `<polyline points="${polyPoints}" fill="none" stroke="var(--geo-accent, #38bdf8)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${dotsAndLabels}
      </svg>
    `;
  }

  const SIM_STYLE_ID = 'geo-simulacro-ui-styles';

  function injectSimulacroStyles() {
    if (document.getElementById(SIM_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = SIM_STYLE_ID;
    style.textContent = `
      #ex-simulacro-panel {
        --sim-glass-bg: var(--geo-glass-bg, rgba(255, 255, 255, 0.58));
        --sim-glass-elevated: var(--geo-glass-bg-elevated, rgba(255, 255, 255, 0.78));
        --sim-glass-subtle: var(--geo-glass-bg-subtle, rgba(248, 250, 252, 0.50));
        --sim-glass-border: var(--geo-glass-border, rgba(15, 23, 42, 0.10));
        --sim-glass-border-strong: var(--geo-glass-border-strong, rgba(15, 23, 42, 0.18));
        --sim-specular: var(--geo-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.78));
        --sim-shadow: var(--geo-glass-shadow, 0 14px 34px -14px rgba(15, 23, 42, 0.14));
        --sim-text: var(--geo-text, #0f172a);
        --sim-text-muted: var(--geo-text-muted, rgba(15, 23, 42, 0.66));
        --sim-accent: var(--geo-accent, #0284c7);
        --sim-accent-soft: var(--geo-accent-soft, rgba(2, 132, 199, 0.12));
        --sim-accent-border: var(--geo-accent-border, rgba(2, 132, 199, 0.38));
        --sim-accent-contrast: var(--geo-accent-contrast, #ffffff);
      }

      .dark #ex-simulacro-panel {
        --sim-glass-bg: var(--geo-glass-bg, rgba(15, 23, 42, 0.52));
        --sim-glass-elevated: var(--geo-glass-bg-elevated, rgba(30, 41, 59, 0.68));
        --sim-glass-subtle: var(--geo-glass-bg-subtle, rgba(15, 23, 42, 0.40));
        --sim-glass-border: var(--geo-glass-border, rgba(255, 255, 255, 0.11));
        --sim-glass-border-strong: var(--geo-glass-border-strong, rgba(255, 255, 255, 0.22));
        --sim-specular: var(--geo-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.16));
        --sim-shadow: var(--geo-glass-shadow, 0 18px 40px -14px rgba(0, 0, 0, 0.55));
        --sim-text: var(--geo-text, #f1f5f9);
        --sim-text-muted: var(--geo-text-muted, rgba(226, 232, 240, 0.68));
        --sim-accent: var(--geo-accent, #38bdf8);
        --sim-accent-soft: var(--geo-accent-soft, rgba(56, 189, 248, 0.16));
        --sim-accent-border: var(--geo-accent-border, rgba(56, 189, 248, 0.42));
        --sim-accent-contrast: var(--geo-accent-contrast, #082f49);
      }

      #ex-simulacro-panel .sim-surface {
        position: relative;
        background: var(--sim-glass-bg);
        background-image: radial-gradient(520px 260px at 8% 0%, var(--sim-accent-soft), transparent 70%);
        backdrop-filter: blur(20px) saturate(150%);
        -webkit-backdrop-filter: blur(20px) saturate(150%);
        border: 1px solid var(--sim-glass-border);
        box-shadow: var(--sim-specular), var(--sim-shadow);
        color: var(--sim-text);
      }

      #ex-simulacro-panel .sim-subsurface {
        background: var(--sim-glass-subtle);
        backdrop-filter: blur(16px) saturate(140%);
        -webkit-backdrop-filter: blur(16px) saturate(140%);
        border: 1px solid var(--sim-glass-border);
        box-shadow: var(--sim-specular);
      }

      #ex-simulacro-panel .sim-hero-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 11px;
        border-radius: 9999px;
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--sim-accent);
        background: var(--sim-accent-soft);
        border: 1px solid var(--sim-accent-border);
      }

      #ex-simulacro-panel .sim-pill-info {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 11px;
        border-radius: 9999px;
        font-size: 11.5px;
        font-weight: 600;
        color: var(--sim-text-muted);
        background: var(--sim-glass-subtle);
        border: 1px solid var(--sim-glass-border);
      }

      #ex-simulacro-panel .sim-card-btn {
        width: 100%;
        text-align: left;
        border-radius: 16px;
        border: 1px solid var(--sim-glass-border);
        background: var(--sim-glass-subtle);
        box-shadow: var(--sim-specular);
        color: var(--sim-text);
        cursor: pointer;
        white-space: normal;
        overflow-wrap: anywhere;
        transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease, background-color 180ms ease;
      }

      #ex-simulacro-panel .sim-card-btn:hover {
        transform: translateY(-2px);
        border-color: var(--sim-glass-border-strong);
        background: var(--sim-glass-elevated);
      }

      #ex-simulacro-panel .sim-card-btn[data-active="true"] {
        border-color: var(--sim-accent);
        background: var(--sim-accent-soft);
        box-shadow: var(--sim-specular), 0 0 0 1px var(--sim-accent-border), 0 10px 26px -12px var(--sim-accent-soft);
      }

      #ex-simulacro-panel .sim-check-badge {
        width: 20px;
        height: 20px;
        border-radius: 9999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 800;
        flex-shrink: 0;
        border: 1px solid var(--sim-glass-border);
        background: var(--sim-glass-bg);
        color: transparent;
        transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease;
      }

      #ex-simulacro-panel .sim-card-btn[data-active="true"] .sim-check-badge {
        background: var(--sim-accent);
        border-color: var(--sim-accent-border);
        color: var(--sim-accent-contrast);
      }

      #ex-simulacro-panel .sim-summary-card {
        background: var(--sim-glass-elevated);
        background-image: radial-gradient(380px 240px at 90% 0%, var(--sim-accent-soft), transparent 72%);
        backdrop-filter: blur(22px) saturate(155%);
        -webkit-backdrop-filter: blur(22px) saturate(155%);
        border: 1px solid var(--sim-glass-border-strong);
        box-shadow: var(--sim-specular), var(--sim-shadow);
      }

      #ex-simulacro-panel .sim-start-btn {
        width: 100%;
        padding: 14px 20px;
        border-radius: 15px;
        font-size: 14px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        background: var(--sim-accent);
        color: var(--sim-accent-contrast);
        border: 1px solid var(--sim-accent-border);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 12px 28px -10px var(--sim-accent-border);
        cursor: pointer;
        transition: transform 180ms ease, filter 180ms ease, box-shadow 180ms ease;
      }

      #ex-simulacro-panel .sim-start-btn:hover {
        transform: translateY(-1.5px);
        filter: brightness(1.07);
      }

      #ex-simulacro-panel .sim-kpi-card {
        background: var(--sim-glass-subtle);
        border: 1px solid var(--sim-glass-border);
        box-shadow: var(--sim-specular);
        border-radius: 15px;
        padding: 12px;
        text-align: center;
      }
    `;
    document.head?.appendChild(style);
  }

  const PRESETS = [
    { id: 'rapido', tag: 'Sprint', label: 'Rápido', count: 5, minutes: 10, icon: 'zap' },
    { id: 'pucp', tag: 'Estándar PUCP', label: 'Práctica PUCP', count: 10, minutes: 20, icon: 'target' },
    { id: 'completo', tag: 'Examen Completo', label: 'Simulacro Geometría', count: 20, minutes: 40, icon: 'trophy' },
  ];

  const state = {
    phase: 'config', // 'config' | 'active' | 'results'
    presetId: 'pucp',
    topic: 'todos',
    level: 'todos',
    questions: [],
    answers: [], // array of number|null (selected option index)
    currentIndex: 0,
    totalSeconds: 20 * 60,
    remainingSeconds: 20 * 60,
    elapsedSeconds: 0,
    paused: false,
    autoSubmitted: false,
    attemptId: null,
    attemptSaved: false,
    reviewFilter: 'all', // 'all' | 'errors'
    expandedSteps: {}, // { [questionIdx]: boolean }
  };

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function formatMMSS(sec) {
    const safe = Math.max(0, Math.floor(Number(sec) || 0));
    const mm = String(Math.floor(safe / 60)).padStart(2, '0');
    const ss = String(safe % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function getBank() {
    return GeoApp.problemBank || {};
  }

  function renderMath(el, text) {
    if (!el) return;
    if (GeoApp.ejercicios && typeof GeoApp.ejercicios.renderInlineMath === 'function') {
      GeoApp.ejercicios.renderInlineMath(el, text);
    } else {
      el.textContent = String(text ?? '');
    }
  }

  function buildQuestionBatch(count, topic, level) {
    if (GeoApp.ejercicios && typeof GeoApp.ejercicios.generateVariedBatch === 'function') {
      const varied = GeoApp.ejercicios.generateVariedBatch({ count, topic, level });
      if (Array.isArray(varied) && varied.length) return varied;
    }

    const bank = getBank();
    const templates = Array.isArray(bank.TEMPLATES) ? bank.TEMPLATES : [];
    const gen = GeoApp.ejercicios?.generateProblem;
    if (typeof gen !== 'function' || !templates.length) return [];

    const tNorm = String(topic || 'todos').toLowerCase();
    const lNorm = String(level || 'todos').toLowerCase();

    let matching = templates.filter((t) => {
      const okTopic = tNorm === 'todos' || t.topic.toLowerCase() === tNorm;
      const okLevel = lNorm === 'todos' || (Array.isArray(t.levels) && t.levels.includes(lNorm));
      return okTopic && okLevel;
    });
    if (!matching.length && tNorm !== 'todos') {
      matching = templates.filter((t) => t.topic.toLowerCase() === tNorm);
    }
    if (!matching.length) matching = templates;

    const shuffleFn =
      bank.ENGINE?.shuffle ||
      ((arr) => {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      });

    let pool = shuffleFn(matching);
    let poolIdx = 0;
    let lastTplId = null;
    const batch = [];

    for (let i = 0; i < count; i++) {
      if (poolIdx >= pool.length) {
        pool = shuffleFn(matching);
        poolIdx = 0;
      }
      let tpl = pool[poolIdx];
      if (matching.length > 1 && tpl.tplId === lastTplId) {
        const altIdx = pool.findIndex((t, idx) => idx >= poolIdx && t.tplId !== lastTplId);
        if (altIdx >= 0) {
          [pool[poolIdx], pool[altIdx]] = [pool[altIdx], pool[poolIdx]];
          tpl = pool[poolIdx];
        } else {
          const anyAlt = matching.find((t) => t.tplId !== lastTplId);
          if (anyAlt) tpl = anyAlt;
        }
      }
      poolIdx += 1;
      lastTplId = tpl.tplId;
      const prob = gen(topic, level, tpl.tplId);
      if (prob) batch.push(prob);
    }

    return batch;
  }

  function computeResults(questions, answers, elapsedSec) {
    let correct = 0;
    let incorrect = 0;
    let blank = 0;
    const byTopic = new Map();

    questions.forEach((q, idx) => {
      const topic = q.topic || 'General';
      if (!byTopic.has(topic)) {
        byTopic.set(topic, { topic, correct: 0, total: 0 });
      }
      const entry = byTopic.get(topic);
      entry.total += 1;

      const ansIdx = answers[idx];
      if (ansIdx === null || ansIdx === undefined || !q.options || !q.options[ansIdx]) {
        blank += 1;
      } else if (q.options[ansIdx].isCorrect) {
        correct += 1;
        entry.correct += 1;
      } else {
        incorrect += 1;
      }
    });

    const total = questions.length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const topicRows = Array.from(byTopic.values()).map((row) => ({
      ...row,
      accuracy: row.total > 0 ? Math.round((row.correct / row.total) * 100) : 0,
    }));

    return {
      total,
      correct,
      incorrect,
      blank,
      accuracy,
      elapsedSeconds: Math.max(0, Math.floor(Number(elapsedSec) || 0)),
      topicRows,
    };
  }

  let endTimeMs = 0;

  function syncTimerFromClock() {
    if (state.phase !== 'active' || state.paused || !endTimeMs) return;
    const rem = Math.max(0, Math.ceil((endTimeMs - Date.now()) / 1000));
    state.remainingSeconds = rem;
    updateTimerDisplay();
    if (state.remainingSeconds <= 0) {
      finishExam(true);
    }
  }

  function startTimer() {
    stopTimer();
    endTimeMs = Date.now() + Math.max(0, state.remainingSeconds) * 1000;
    timerId = setInterval(() => {
      syncTimerFromClock();
    }, 500);
  }

  function updateTimerDisplay() {
    const timerEl = document.getElementById('sim-timer-badge');
    if (!timerEl) return;
    const textEl = timerEl.querySelector('[data-sim-timer-text]');
    if (textEl) textEl.textContent = formatMMSS(state.remainingSeconds);
    const isLow = state.remainingSeconds < 120;
    timerEl.classList.toggle('bg-rose-500/15', isLow);
    timerEl.classList.toggle('border-rose-500/60', isLow);
    timerEl.classList.toggle('text-rose-500', isLow);
    timerEl.classList.toggle('bg-slate-200/60', !isLow);
    timerEl.classList.toggle('dark:bg-slate-800/70', !isLow);
  }

  function startExam() {
    const preset = PRESETS.find((p) => p.id === state.presetId) || PRESETS[1];
    const batch = buildQuestionBatch(preset.count, state.topic, state.level);
    if (!batch.length) return;

    stopTimer();
    state.questions = batch;
    state.answers = new Array(batch.length).fill(null);
    state.currentIndex = 0;
    state.totalSeconds = preset.minutes * 60;
    state.remainingSeconds = preset.minutes * 60;
    state.elapsedSeconds = 0;
    state.paused = false;
    state.autoSubmitted = false;
    state.attemptId = `sim_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    state.attemptSaved = false;
    state.reviewFilter = 'all';
    state.expandedSteps = {};
    state.phase = 'active';

    render();
    startTimer();
  }

  function finishExam(auto = false) {
    if (state.phase !== 'active') return;
    stopTimer();
    state.paused = false;
    state.autoSubmitted = Boolean(auto);
    state.elapsedSeconds = Math.max(0, state.totalSeconds - state.remainingSeconds);

    if (!state.attemptSaved) {
      state.attemptSaved = true;
      const res = computeResults(state.questions, state.answers, state.elapsedSeconds);
      const preset = PRESETS.find((p) => p.id === state.presetId) || PRESETS[1];
      saveAttempt({
        id: state.attemptId || `sim_${Date.now()}`,
        dateISO: new Date().toISOString(),
        presetLabel: preset.label,
        topic: state.topic,
        level: state.level,
        total: res.total,
        correct: res.correct,
        incorrect: res.incorrect,
        blank: res.blank,
        pct: res.accuracy,
        elapsedSec: res.elapsedSeconds,
        byTopic: res.topicRows.map((r) => ({
          topic: r.topic,
          correct: r.correct,
          total: r.total,
          pct: r.accuracy,
        })),
      });
    }

    state.phase = 'results';
    state.reviewFilter = 'all';
    state.expandedSteps = {};
    render();
  }

  function pause() {
    if (state.phase !== 'active') return;
    if (!state.paused && endTimeMs) {
      state.remainingSeconds = Math.max(0, Math.ceil((endTimeMs - Date.now()) / 1000));
    }
    state.paused = true;
    endTimeMs = 0;
    stopTimer();
  }

  function resumeIfPaused() {
    if (state.phase === 'active' && state.paused) {
      state.paused = false;
      startTimer();
      render();
    }
  }

  function isRunning() {
    return state.phase === 'active';
  }

  function reset() {
    stopTimer();
    state.phase = 'config';
    state.questions = [];
    state.answers = [];
    state.currentIndex = 0;
    state.paused = false;
    state.autoSubmitted = false;
    state.attemptId = `sim_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    state.attemptSaved = false;
    state.reviewFilter = 'all';
    state.expandedSteps = {};
    render();
  }

  function ensurePanel() {
    const viewEx = document.getElementById('view-exercises');
    if (!viewEx) return null;
    let panel = document.getElementById('ex-simulacro-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'ex-simulacro-panel';
      panel.className = 'hidden max-w-5xl mx-auto p-4 space-y-4';
      viewEx.appendChild(panel);
    }
    return panel;
  }

  const TOPIC_ICONS = {
    'Segmentos y Ángulos': 'ruler',
    'Triángulos': 'triangle',
    'Polígonos y Cuadriláteros': 'pentagon',
    'Circunferencia': 'circle',
    'Áreas de Regiones Planas': 'square',
    'Geometría del Espacio': 'box',
  };

  const LEVEL_OPTIONS = [
    { id: 'todos', label: 'Mix PUCP', desc: 'Balance real' },
    { id: 'esencial', label: 'Básico', desc: 'Fundamentos' },
    { id: 'intermedio', label: 'Intermedio', desc: 'Nivel admisión' },
    { id: 'avanzado', label: 'Avanzado', desc: 'Reto alto' },
    { id: 'deco', label: 'DECO', desc: 'Situaciones reales' },
  ];

  function getLevelDisplayName(levelId) {
    const found = LEVEL_OPTIONS.find((l) => l.id === levelId);
    return found ? `${found.label} · ${found.desc}` : 'Mix PUCP · Balance real';
  }

  function updateLiveSummary(panel) {
    if (!panel) return;
    const preset = PRESETS.find((p) => p.id === state.presetId) || PRESETS[1];
    const countEl = panel.querySelector('#sim-sum-count');
    const minEl = panel.querySelector('#sim-sum-minutes');
    const paceEl = panel.querySelector('#sim-sum-pace');
    const topicEl = panel.querySelector('#sim-sum-topic');
    const levelEl = panel.querySelector('#sim-sum-level');

    if (countEl) countEl.textContent = String(preset.count);
    if (minEl) minEl.textContent = String(preset.minutes);
    if (paceEl) paceEl.textContent = `${preset.count} preg · ${preset.minutes} min`;
    if (topicEl) topicEl.textContent = state.topic === 'todos' ? 'Todos los temas · Mix PUCP' : state.topic;
    if (levelEl) levelEl.textContent = getLevelDisplayName(state.level);
  }

  function renderConfig(panel) {
    injectSimulacroStyles();
    const bank = getBank();
    const topics = Array.isArray(bank.TOPICS) ? bank.TOPICS : [];
    const activePreset = PRESETS.find((p) => p.id === state.presetId) || PRESETS[1];

    const presetsHtml = PRESETS.map((p) => {
      const active = p.id === state.presetId;
      return `
        <button type="button" data-sim-preset="${p.id}" data-active="${active ? 'true' : 'false'}"
          class="sim-card-btn p-4 flex flex-col gap-3">
          <div class="flex items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider" style="color:var(--sim-accent);">
              <i data-lucide="${p.icon}" class="w-3.5 h-3.5 shrink-0"></i>
              <span>${p.tag}</span>
            </span>
            <span class="sim-check-badge" aria-hidden="true">✓</span>
          </div>
          <div class="flex items-baseline gap-1.5">
            <span class="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight">${p.count}</span>
            <span class="text-xs font-medium opacity-75">preguntas</span>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--sim-glass-border)] text-[11px] opacity-80">
            <span class="font-semibold">${p.minutes} min</span>
            <span class="font-mono opacity-75">2 min / preg</span>
          </div>
        </button>
      `;
    }).join('');

    const topicsHtml = topics
      .map((t) => {
        const active = state.topic === t;
        const iconName = TOPIC_ICONS[t] || 'shapes';
        return `
          <button type="button" data-sim-topic="${escHtml(t)}" data-active="${active ? 'true' : 'false'}"
            class="sim-card-btn p-3 flex items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style="background:var(--sim-accent-soft);color:var(--sim-accent);border:1px solid var(--sim-accent-border);">
                <i data-lucide="${iconName}" class="w-4 h-4"></i>
              </span>
              <span class="text-xs font-semibold leading-snug break-words">${escHtml(t)}</span>
            </div>
            <span class="sim-check-badge" aria-hidden="true">✓</span>
          </button>
        `;
      })
      .join('');

    const levelsHtml = LEVEL_OPTIONS.map((lvl) => {
      const active = state.level === lvl.id;
      return `
        <button type="button" data-sim-level="${lvl.id}" data-active="${active ? 'true' : 'false'}"
          class="sim-card-btn p-3 flex flex-col gap-1">
          <div class="flex items-center justify-between gap-1.5">
            <span class="text-xs font-bold leading-snug">${lvl.label}</span>
            <span class="sim-check-badge" aria-hidden="true">✓</span>
          </div>
          <span class="text-[11px] opacity-70 leading-snug">${lvl.desc}</span>
        </button>
      `;
    }).join('');

    panel.innerHTML = `
      <div class="sim-surface rounded-3xl p-4 sm:p-6 space-y-6">
        <div class="space-y-3 pb-4 border-b border-[var(--sim-glass-border)]">
          <div class="sim-hero-badge">
            <i data-lucide="timer" class="w-3.5 h-3.5 shrink-0"></i>
            <span>Evaluación cronometrada · Talento PUCP</span>
          </div>
          <div class="space-y-1.5">
            <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight">Simulacro de Admisión</h2>
            <p class="text-xs sm:text-sm opacity-75 leading-relaxed max-w-2xl">
              Entrena en condiciones reales de examen sin pistas ni retroalimentación inmediata. Al finalizar obtendrás diagnóstico por área y resolución KaTeX paso a paso.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-1">
            <span class="sim-pill-info"><i data-lucide="shield-check" class="w-3.5 h-3.5 shrink-0" style="color:var(--sim-accent);"></i><span>Sin pistas en vivo</span></span>
            <span class="sim-pill-info"><i data-lucide="shuffle" class="w-3.5 h-3.5 shrink-0" style="color:var(--sim-accent);"></i><span>Variedad sin repetición</span></span>
            <span class="sim-pill-info"><i data-lucide="book-open-check" class="w-3.5 h-3.5 shrink-0" style="color:var(--sim-accent);"></i><span>Revisión KaTeX paso a paso</span></span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div class="lg:col-span-8 space-y-6">
            <div class="space-y-2.5">
              <div class="text-xs font-bold uppercase tracking-wider opacity-75">1. Modalidad y Duración</div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                ${presetsHtml}
              </div>
            </div>

            <div class="space-y-2.5">
              <div class="text-xs font-bold uppercase tracking-wider opacity-75">2. Área Temática</div>
              <button type="button" data-sim-topic="todos" data-active="${state.topic === 'todos' ? 'true' : 'false'}"
                class="sim-card-btn p-3.5 flex items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style="background:var(--sim-accent-soft);color:var(--sim-accent);border:1px solid var(--sim-accent-border);">
                    <i data-lucide="layers" class="w-4 h-4"></i>
                  </span>
                  <div class="min-w-0">
                    <div class="text-xs sm:text-sm font-bold leading-snug">Todos los temas · Mix PUCP</div>
                    <div class="text-[11px] opacity-70 leading-snug">Reparto equilibrado de las 6 áreas</div>
                  </div>
                </div>
                <span class="sim-check-badge" aria-hidden="true">✓</span>
              </button>
              <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                ${topicsHtml}
              </div>
            </div>

            <div class="space-y-2.5">
              <div class="text-xs font-bold uppercase tracking-wider opacity-75">3. Nivel de Exigencia</div>
              <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2.5">
                ${levelsHtml}
              </div>
            </div>
          </div>

          <aside class="lg:col-span-4 lg:sticky lg:top-4">
            <div class="sim-summary-card rounded-2xl p-4 sm:p-5 space-y-4">
              <div class="flex items-center justify-between gap-2 pb-3 border-b border-[var(--sim-glass-border)]">
                <div>
                  <div class="text-[10.5px] font-bold uppercase tracking-wider opacity-65">Resumen en vivo</div>
                  <h3 class="text-sm sm:text-base font-bold tracking-tight">Tu examen listo</h3>
                </div>
                <span class="sim-pill-info font-mono text-[11px]" id="sim-sum-pace">${activePreset.count} preg · ${activePreset.minutes} min</span>
              </div>

              <div class="grid grid-cols-2 gap-2.5">
                <div class="sim-kpi-card">
                  <div class="text-[10.5px] uppercase tracking-wider opacity-65">Preguntas</div>
                  <div id="sim-sum-count" class="text-2xl font-extrabold font-mono mt-0.5" style="color:var(--sim-accent);">${activePreset.count}</div>
                </div>
                <div class="sim-kpi-card">
                  <div class="text-[10.5px] uppercase tracking-wider opacity-65">Minutos</div>
                  <div id="sim-sum-minutes" class="text-2xl font-extrabold font-mono mt-0.5">${activePreset.minutes}</div>
                </div>
              </div>

              <div class="space-y-2 text-xs">
                <div class="sim-subsurface rounded-xl px-3 py-2 flex flex-col gap-0.5">
                  <span class="text-[10px] uppercase tracking-wider opacity-65">Área elegida</span>
                  <span id="sim-sum-topic" class="font-semibold leading-snug break-words">${state.topic === 'todos' ? 'Todos los temas · Mix PUCP' : escHtml(state.topic)}</span>
                </div>
                <div class="sim-subsurface rounded-xl px-3 py-2 flex flex-col gap-0.5">
                  <span class="text-[10px] uppercase tracking-wider opacity-65">Nivel</span>
                  <span id="sim-sum-level" class="font-semibold leading-snug break-words">${getLevelDisplayName(state.level)}</span>
                </div>
              </div>

              <ul class="space-y-1.5 text-[11.5px] opacity-80 pt-1">
                <li class="flex items-start gap-2"><i data-lucide="clock" class="w-3.5 h-3.5 mt-0.5 shrink-0" style="color:var(--sim-accent);"></i><span>Cronómetro real con pausa automática</span></li>
                <li class="flex items-start gap-2"><i data-lucide="shapes" class="w-3.5 h-3.5 mt-0.5 shrink-0" style="color:var(--sim-accent);"></i><span>Gráficos SVG en preguntas no-DECO</span></li>
                <li class="flex items-start gap-2"><i data-lucide="bar-chart-3" class="w-3.5 h-3.5 mt-0.5 shrink-0" style="color:var(--sim-accent);"></i><span>Reporte de precisión por tema</span></li>
              </ul>

              <button type="button" id="sim-btn-start" class="sim-start-btn py-3.5">
                <i data-lucide="play" class="w-4 h-4 shrink-0"></i>
                <span>Iniciar Simulacro</span>
              </button>
            </div>
          </aside>
        </div>
      </div>

      ${renderHistorySectionHtml()}
    `;

    panel.querySelectorAll('[data-sim-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.presetId = btn.dataset.simPreset;
        panel.querySelectorAll('[data-sim-preset]').forEach((b) => {
          b.dataset.active = b.dataset.simPreset === state.presetId ? 'true' : 'false';
        });
        updateLiveSummary(panel);
      });
    });

    panel.querySelectorAll('[data-sim-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.topic = btn.dataset.simTopic;
        panel.querySelectorAll('[data-sim-topic]').forEach((b) => {
          b.dataset.active = b.dataset.simTopic === state.topic ? 'true' : 'false';
        });
        updateLiveSummary(panel);
      });
    });

    panel.querySelectorAll('[data-sim-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.level = btn.dataset.simLevel;
        panel.querySelectorAll('[data-sim-level]').forEach((b) => {
          b.dataset.active = b.dataset.simLevel === state.level ? 'true' : 'false';
        });
        updateLiveSummary(panel);
      });
    });

    panel.querySelector('#sim-btn-start')?.addEventListener('click', startExam);

    panel.querySelector('#sim-btn-clear-history')?.addEventListener('click', () => {
      const ok = window.confirm('¿Seguro que deseas borrar todo tu historial de simulacros?');
      if (!ok) return;
      clearHistory();
      render();
    });

    panel.querySelectorAll('[data-sim-del-attempt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteAttempt(btn.dataset.simDelAttempt);
        render();
      });
    });

    GeoApp.refreshIcons?.();
  }

  function renderHistorySectionHtml() {
    const history = loadHistory();
    if (!history.length) {
      return `
        <div id="sim-history-section" class="sim-surface rounded-3xl p-4 sm:p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--sim-glass-border)]">
            <div class="flex items-center gap-2">
              <i data-lucide="trending-up" class="w-4 h-4 shrink-0" style="color:var(--sim-accent);"></i>
              <h3 class="text-sm sm:text-base font-bold tracking-tight">Mi Progreso e Historial</h3>
            </div>
            <span class="sim-pill-info text-[11px]">Primer intento pendiente</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div class="sim-kpi-card">
              <div class="text-[11px] opacity-65">Simulacros</div>
              <div class="text-lg font-bold font-mono" style="color:var(--sim-accent);">0 Simulacros</div>
            </div>
            <div class="sim-kpi-card">
              <div class="text-[11px] opacity-65">Promedio</div>
              <div class="text-lg font-bold font-mono">— Promedio</div>
            </div>
            <div class="sim-kpi-card">
              <div class="text-[11px] opacity-65">Objetivo PUCP</div>
              <div class="text-lg font-bold font-mono" style="color:var(--sim-accent);">Meta: 80%+</div>
            </div>
          </div>

          <div class="sim-subsurface rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
            <svg viewBox="0 0 200 72" aria-hidden="true" style="width:180px;max-width:100%;height:auto;flex-shrink:0;opacity:0.88;">
              <path d="M 10 58 Q 52 54 84 40 T 148 24 T 190 12 L 190 64 L 10 64 Z" fill="var(--geo-accent-soft, rgba(56,189,248,0.16))"/>
              <path d="M 10 58 Q 52 54 84 40 T 148 24 T 190 12" fill="none" stroke="var(--geo-accent, #38bdf8)" stroke-width="2.4" stroke-linecap="round"/>
              <circle cx="84" cy="40" r="3.2" fill="var(--geo-accent, #38bdf8)"/>
              <circle cx="148" cy="24" r="3.2" fill="var(--geo-accent, #38bdf8)"/>
              <circle cx="190" cy="12" r="3.8" fill="var(--geo-accent, #38bdf8)"/>
            </svg>
            <p class="text-xs sm:text-sm opacity-80 leading-relaxed">
              Completa tu primer simulacro para desbloquear tu curva real de evolución y el mapa de temas a reforzar.
            </p>
          </div>
        </div>
      `;
    }

    const stats = computeHistoryStats(history);
    const trendText =
      stats.trendDelta === null
        ? '—'
        : stats.trendDelta > 0
        ? `+${stats.trendDelta} pts`
        : `${stats.trendDelta} pts`;
    const trendCls =
      stats.trendDelta === null
        ? 'opacity-70'
        : stats.trendDelta > 0
        ? 'text-emerald-600 dark:text-emerald-400'
        : stats.trendDelta < 0
        ? 'text-rose-600 dark:text-rose-400'
        : 'text-[var(--geo-accent,#0284c7)]';

    const topicBarsHtml = stats.topicSummary
      .map((t) => {
        const barCls = t.pct >= 70 ? 'bg-emerald-500' : t.pct >= 40 ? 'bg-amber-500' : 'bg-rose-500';
        return `
          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-medium break-words">${escHtml(t.topic)}</span>
              <span class="font-mono text-[11px] opacity-80">${t.correct}/${t.total} · <strong class="opacity-100">${t.pct}%</strong></span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-200/70 dark:bg-slate-800/80 overflow-hidden">
              <div class="h-full rounded-full ${barCls}" style="width:${t.pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    const rowsHtml = history
      .slice(0, 15)
      .map(
        (rec) => `
        <tr class="border-t border-slate-200/50 dark:border-slate-700/40 text-xs">
          <td class="py-2 pr-2 font-mono text-[11px] opacity-80">${escHtml(formatReadableDateTime(rec.dateISO))}</td>
          <td class="py-2 px-2 break-words">${escHtml(rec.topic === 'todos' ? 'Mix PUCP' : rec.topic)}</td>
          <td class="py-2 px-2 font-mono text-center">${rec.correct}/${rec.total}</td>
          <td class="py-2 px-2 font-mono text-right font-semibold">${rec.pct}%</td>
          <td class="py-2 px-2 font-mono text-right opacity-75">${formatMMSS(rec.elapsedSec)}</td>
          <td class="py-2 pl-2 text-right">
            <button type="button" data-sim-del-attempt="${escHtml(rec.id)}" aria-label="Eliminar intento"
              class="p-1 rounded-lg hover:bg-rose-500/15 text-rose-500 transition">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </td>
        </tr>
      `
      )
      .join('');

    return `
      <div id="sim-history-section" class="sim-surface rounded-3xl p-4 sm:p-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--sim-glass-border)]">
          <div class="flex items-center gap-2">
            <i data-lucide="trending-up" class="w-4 h-4 shrink-0" style="color:var(--sim-accent);"></i>
            <h3 class="text-sm sm:text-base font-bold tracking-tight">Mi Progreso e Historial</h3>
          </div>
          <button type="button" id="sim-btn-clear-history"
            class="fg-pill px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 inline-flex items-center gap-1.5 transition">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            <span>Limpiar historial</span>
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div class="sim-kpi-card">
            <div class="text-[11px] opacity-65">Simulacros</div>
            <div class="text-lg font-bold font-mono text-[var(--geo-accent,#0284c7)]">${stats.count}</div>
          </div>
          <div class="sim-kpi-card">
            <div class="text-[11px] opacity-65">Promedio general</div>
            <div class="text-lg font-bold font-mono">${stats.avgPct}%</div>
          </div>
          <div class="sim-kpi-card">
            <div class="text-[11px] opacity-65">Mejor puntaje</div>
            <div class="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">${stats.bestPct}%</div>
          </div>
          <div class="sim-kpi-card">
            <div class="text-[11px] opacity-65">Tendencia reciente</div>
            <div class="text-lg font-bold font-mono ${trendCls}">${trendText}</div>
          </div>
        </div>

        <div class="space-y-1.5">
          <div class="text-[11px] font-semibold uppercase tracking-wider opacity-65">Evolución reciente (últimos 12)</div>
          ${buildHistoryChartSvg(history)}
        </div>

        ${
          topicBarsHtml
            ? `<div class="space-y-2.5">
                <div class="text-[11px] font-semibold uppercase tracking-wider opacity-65">Rendimiento acumulado por tema (prioriza los más bajos)</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${topicBarsHtml}</div>
              </div>`
            : ''
        }

        <div class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead>
              <tr class="text-[11px] uppercase tracking-wider opacity-65 text-left">
                <th class="py-1.5 pr-2">Fecha</th>
                <th class="py-1.5 px-2">Tema</th>
                <th class="py-1.5 px-2 text-center">Puntaje</th>
                <th class="py-1.5 px-2 text-right">%</th>
                <th class="py-1.5 px-2 text-right">Tiempo</th>
                <th class="py-1.5 pl-2 text-right"></th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderActiveExam(panel) {
    const total = state.questions.length;
    const idx = Math.max(0, Math.min(total - 1, state.currentIndex));
    state.currentIndex = idx;
    const prob = state.questions[idx];
    if (!prob) {
      reset();
      return;
    }

    const answeredCount = state.answers.filter((a) => a !== null && a !== undefined).length;
    const isLow = state.remainingSeconds < 120;

    const headerHtml = `
      <div class="fg-glass rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2.5">
        <div class="flex flex-wrap items-center gap-2">
          <div id="sim-timer-badge" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-mono font-bold transition ${
            isLow
              ? 'bg-rose-500/15 border-rose-500/60 text-rose-500'
              : 'bg-slate-200/60 dark:bg-slate-800/70 border-slate-300/40 dark:border-slate-700/50'
          }">
            <i data-lucide="clock" class="w-4 h-4 shrink-0"></i>
            <span data-sim-timer-text>${formatMMSS(state.remainingSeconds)}</span>
          </div>
          <span class="text-xs sm:text-sm font-semibold">Pregunta ${idx + 1} de ${total}</span>
          <span class="px-2 py-0.5 rounded-lg text-[11px] font-mono bg-slate-200/60 dark:bg-slate-800/70 opacity-80">
            Respondidas: ${answeredCount}/${total}
          </span>
        </div>

        <div class="flex items-center gap-2 ml-auto">
          <button type="button" id="sim-btn-submit"
            class="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition">
            <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>
            <span>Entregar</span>
          </button>
          <button type="button" id="sim-btn-exit"
            class="fg-pill px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition">
            <i data-lucide="x" class="w-3.5 h-3.5"></i>
            <span>Salir</span>
          </button>
        </div>
      </div>
    `;

    const navMapHtml = `
      <div class="fg-glass rounded-2xl p-3 flex flex-wrap items-center gap-1.5">
        ${state.questions
          .map((_, qIdx) => {
            const isCurr = qIdx === idx;
            const isAns = state.answers[qIdx] !== null && state.answers[qIdx] !== undefined;
            let cls = 'bg-slate-200/60 dark:bg-slate-800/70 border-slate-300/50 dark:border-slate-700/60 opacity-75 hover:opacity-100';
            if (isCurr) {
              cls = 'bg-[var(--geo-accent,#0ea5e9)] text-[var(--geo-accent-contrast,#ffffff)] border-[var(--geo-accent,#0ea5e9)] font-bold shadow-sm';
            } else if (isAns) {
              cls = 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/50 font-semibold';
            }
            return `
              <button type="button" data-sim-nav="${qIdx}"
                class="w-8 h-8 rounded-xl border text-xs font-mono flex items-center justify-center transition ${cls}">
                ${qIdx + 1}
              </button>
            `;
          })
          .join('')}
      </div>
    `;

    panel.innerHTML = `
      ${headerHtml}
      ${navMapHtml}
      <div id="sim-question-card" class="fg-glass rounded-2xl p-4 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-center gap-2 pb-2.5 border-b border-slate-200/50 dark:border-slate-700/40">
          <span class="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-[var(--geo-accent-soft,rgba(14,165,233,0.15))] text-[var(--geo-accent,#0284c7)]">
            ${prob.topic}
          </span>
          <h3 id="sim-q-title" class="text-sm sm:text-base font-bold leading-snug break-words"></h3>
        </div>

        <div id="sim-q-prompt" class="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200 break-words"></div>

        <div id="sim-q-diagram" class="hidden py-1"></div>

        <div id="sim-q-options" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5"></div>

        <div class="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/50 dark:border-slate-700/40">
          <button type="button" id="sim-btn-prev" ${idx === 0 ? 'disabled' : ''}
            class="fg-pill px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition ${
              idx === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:border-[var(--geo-accent-border,rgba(56,189,248,0.6))]'
            }">
            <i data-lucide="chevron-left" class="w-4 h-4"></i>
            <span>Anterior</span>
          </button>

          <button type="button" id="sim-btn-next" ${idx === total - 1 ? 'disabled' : ''}
            class="fg-pill px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition ${
              idx === total - 1 ? 'opacity-40 cursor-not-allowed' : 'hover:border-[var(--geo-accent-border,rgba(56,189,248,0.6))]'
            }">
            <span>Siguiente</span>
            <i data-lucide="chevron-right" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
    `;

    renderMath(panel.querySelector('#sim-q-title'), prob.title);
    renderMath(panel.querySelector('#sim-q-prompt'), prob.prompt);

    const diagBox = panel.querySelector('#sim-q-diagram');
    if (diagBox) {
      if (prob.diagram && prob.level !== 'deco' && GeoApp.problemDiagrams?.has?.(prob.diagram.type)) {
        GeoApp.problemDiagrams.render(diagBox, prob.diagram);
      } else {
        diagBox.innerHTML = '';
        diagBox.classList.add('hidden');
      }
    }

    const optBox = panel.querySelector('#sim-q-options');
    const selectedOpt = state.answers[idx];
    (prob.options || []).forEach((opt, optIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isChosen = selectedOpt === optIdx;
      btn.className = `flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left text-xs sm:text-sm transition ${
        isChosen
          ? 'border-[var(--geo-accent,#0ea5e9)] bg-[var(--geo-accent-soft,rgba(14,165,233,0.15))] font-semibold ring-1 ring-[var(--geo-accent-border,rgba(56,189,248,0.6))]'
          : 'fg-glass fg-interactive border-[var(--geo-glass-border,rgba(148,163,184,0.35))]'
      }`;

      const badge = document.createElement('span');
      badge.className = `w-6 h-6 rounded-lg font-mono font-bold text-[11px] flex items-center justify-center shrink-0 ${
        isChosen ? 'bg-[var(--geo-accent,#0ea5e9)] text-[var(--geo-accent-contrast,#ffffff)]' : 'bg-slate-200/70 dark:bg-slate-800/80'
      }`;
      badge.textContent = opt.letter;

      const labelSpan = document.createElement('span');
      labelSpan.className = 'leading-snug break-words min-w-0';
      renderMath(labelSpan, opt.labelTex || opt.label);

      btn.append(badge, labelSpan);
      btn.addEventListener('click', () => {
        state.answers[idx] = optIdx;
        renderActiveExam(panel);
      });
      optBox.appendChild(btn);
    });

    panel.querySelectorAll('[data-sim-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.currentIndex = Number(btn.dataset.simNav);
        renderActiveExam(panel);
      });
    });

    panel.querySelector('#sim-btn-prev')?.addEventListener('click', () => {
      if (state.currentIndex > 0) {
        state.currentIndex -= 1;
        renderActiveExam(panel);
      }
    });

    panel.querySelector('#sim-btn-next')?.addEventListener('click', () => {
      if (state.currentIndex < total - 1) {
        state.currentIndex += 1;
        renderActiveExam(panel);
      }
    });

    panel.querySelector('#sim-btn-submit')?.addEventListener('click', () => {
      const unanswered = state.answers.filter((a) => a === null || a === undefined).length;
      if (unanswered > 0) {
        const ok = window.confirm(`Tienes ${unanswered} pregunta(s) sin responder. ¿Deseas entregar el simulacro ahora?`);
        if (!ok) return;
      }
      finishExam(false);
    });

    panel.querySelector('#sim-btn-exit')?.addEventListener('click', () => {
      const ok = window.confirm('¿Seguro que deseas salir del simulacro? Se perderá el intento actual.');
      if (ok) reset();
    });

    GeoApp.refreshIcons?.();
  }

  function renderResults(panel) {
    const res = computeResults(state.questions, state.answers, state.elapsedSeconds);

    const topicRowsHtml = res.topicRows
      .map(
        (r) => `
        <tr class="border-t border-slate-200/50 dark:border-slate-700/40">
          <td class="py-2 pr-3 font-medium">${r.topic}</td>
          <td class="py-2 px-3 font-mono text-center">${r.correct} / ${r.total}</td>
          <td class="py-2 pl-3 font-mono text-right font-semibold ${
            r.accuracy >= 70
              ? 'text-emerald-600 dark:text-emerald-400'
              : r.accuracy >= 40
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-rose-600 dark:text-rose-400'
          }">${r.accuracy}%</td>
        </tr>
      `
      )
      .join('');

    const visibleIndices = state.questions
      .map((q, i) => ({ q, i }))
      .filter(({ q, i }) => {
        if (state.reviewFilter === 'all') return true;
        const chosen = state.answers[i];
        return chosen === null || chosen === undefined || !q.options?.[chosen]?.isCorrect;
      });

    panel.innerHTML = `
      <div class="fg-glass rounded-2xl p-4 sm:p-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/50 dark:border-slate-700/40">
          <div>
            <h2 class="text-base sm:text-lg font-bold tracking-tight">
              ${state.autoSubmitted ? 'Tiempo agotado · Resultados del Simulacro' : 'Resultados del Simulacro'}
            </h2>
            <p class="text-xs opacity-70">Tiempo empleado: <span class="font-mono font-semibold">${formatMMSS(res.elapsedSeconds)}</span></p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="sim-btn-view-history"
              class="fg-pill px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--geo-accent-border,rgba(56,189,248,0.6))] transition">
              <i data-lucide="line-chart" class="w-3.5 h-3.5"></i>
              <span>Ver historial completo</span>
            </button>
            <button type="button" id="sim-btn-new"
              class="px-4 py-2 rounded-xl bg-[var(--geo-accent,#0ea5e9)] hover:brightness-110 text-[var(--geo-accent-contrast,#ffffff)] text-xs font-semibold inline-flex items-center gap-1.5 transition">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
              <span>Nuevo simulacro</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">Puntaje</div>
            <div class="text-lg font-bold font-mono text-[var(--geo-accent,#0284c7)]">${res.correct} / ${res.total}</div>
          </div>
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">Precisión</div>
            <div class="text-lg font-bold font-mono">${res.accuracy}%</div>
          </div>
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">Correctas</div>
            <div class="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">${res.correct}</div>
          </div>
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">Incorrectas</div>
            <div class="text-lg font-bold font-mono text-rose-600 dark:text-rose-400">${res.incorrect}</div>
          </div>
          <div class="fg-glass rounded-xl p-3 text-center col-span-2 sm:col-span-1">
            <div class="text-[11px] opacity-65">En blanco</div>
            <div class="text-lg font-bold font-mono text-amber-600 dark:text-amber-400">${res.blank}</div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-xs sm:text-sm">
            <thead>
              <tr class="text-[11px] uppercase tracking-wider opacity-65 text-left">
                <th class="py-1.5 pr-3">Tema</th>
                <th class="py-1.5 px-3 text-center">Aciertos</th>
                <th class="py-1.5 pl-3 text-right">Precisión</th>
              </tr>
            </thead>
            <tbody>${topicRowsHtml}</tbody>
          </table>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="fg-glass inline-flex items-center gap-1 p-1 rounded-xl">
          <button type="button" data-sim-filter="all"
            class="fg-pill px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              state.reviewFilter === 'all' ? 'bg-[var(--geo-accent,#0ea5e9)] text-[var(--geo-accent-contrast,#ffffff)]' : 'opacity-75 hover:opacity-100'
            }">
            Todas (${res.total})
          </button>
          <button type="button" data-sim-filter="errors"
            class="fg-pill px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              state.reviewFilter === 'errors' ? 'bg-rose-500 text-white' : 'opacity-75 hover:opacity-100'
            }">
            Solo errores y en blanco (${res.incorrect + res.blank})
          </button>
        </div>
      </div>

      <div id="sim-review-list" class="space-y-3"></div>
    `;

    const reviewList = panel.querySelector('#sim-review-list');
    if (!visibleIndices.length) {
      const empty = document.createElement('div');
      empty.className = 'fg-glass rounded-2xl p-6 text-center text-xs sm:text-sm opacity-75';
      empty.textContent = '¡Excelente! No tuviste errores ni preguntas en blanco.';
      reviewList.appendChild(empty);
    } else {
      visibleIndices.forEach(({ q, i }) => {
        const chosenIdx = state.answers[i];
        const chosenOpt = chosenIdx !== null && chosenIdx !== undefined ? q.options?.[chosenIdx] : null;
        const correctOpt = q.options?.find((o) => o.isCorrect);
        const isCorrect = Boolean(chosenOpt && chosenOpt.isCorrect);
        const isBlank = !chosenOpt;

        const statusBadge = isCorrect
          ? '<span class="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">Correcta</span>'
          : isBlank
          ? '<span class="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400">En blanco</span>'
          : '<span class="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-400">Incorrecta</span>';

        const hasSteps = Array.isArray(q.steps) && q.steps.length > 0;
        const hasResolution = hasSteps || Boolean(q.hint);
        const isExpanded = Boolean(state.expandedSteps[i]);
        const can3D = Boolean(q.graphKey && GeoApp.motor3d && typeof GeoApp.motor3d.syncFromExercise === 'function');

        const card = document.createElement('div');
        card.className = 'fg-glass rounded-2xl p-4 sm:p-5 space-y-3';
        card.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-xs font-bold opacity-70">#${i + 1}</span>
              ${statusBadge}
              <span class="px-2 py-0.5 rounded-lg text-[11px] bg-slate-200/60 dark:bg-slate-800/70">${escHtml(q.topic)}</span>
              <span data-sim-rev-title class="text-xs sm:text-sm font-bold break-words"></span>
            </div>
          </div>

          <div data-sim-rev-prompt class="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200 break-words"></div>

          <div data-sim-rev-diagram class="hidden py-1"></div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div class="px-3 py-2 rounded-xl bg-slate-200/45 dark:bg-slate-800/50">
              <span class="opacity-65">Tu respuesta: </span>
              <span data-sim-rev-chosen class="font-semibold"></span>
            </div>
            <div class="px-3 py-2 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
              <span class="opacity-75">Respuesta correcta: </span>
              <span data-sim-rev-correct class="font-semibold"></span>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 pt-1">
            ${
              hasResolution
                ? `<button type="button" data-sim-toggle-steps="${i}"
                    class="fg-pill px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 bg-slate-200/60 dark:bg-slate-800/70 hover:border-[var(--geo-accent-border,rgba(56,189,248,0.5))] transition">
                    <i data-lucide="list-ordered" class="w-3.5 h-3.5"></i>
                    <span>${isExpanded ? 'Ocultar resolución' : 'Ver resolución paso a paso'}</span>
                  </button>`
                : ''
            }
            ${
              can3D
                ? `<button type="button" data-sim-3d="${i}"
                    class="fg-graph-btn px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 text-[var(--geo-accent,#0284c7)]">
                    <i data-lucide="compass" class="w-3.5 h-3.5"></i>
                    <span>Ver en 3D</span>
                  </button>`
                : ''
            }
          </div>

          <div data-sim-rev-steps="${i}" class="${
          isExpanded ? '' : 'hidden'
        } rounded-xl px-3.5 py-2.5 text-xs bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700/60 space-y-2"></div>
        `;

        renderMath(card.querySelector('[data-sim-rev-title]'), q.title);
        renderMath(card.querySelector('[data-sim-rev-prompt]'), q.prompt);

        const revDiag = card.querySelector('[data-sim-rev-diagram]');
        if (revDiag) {
          if (q.diagram && q.level !== 'deco' && GeoApp.problemDiagrams?.has?.(q.diagram.type)) {
            GeoApp.problemDiagrams.render(revDiag, q.diagram);
          } else {
            revDiag.innerHTML = '';
            revDiag.classList.add('hidden');
          }
        }

        const chosenEl = card.querySelector('[data-sim-rev-chosen]');
        if (chosenOpt) {
          renderMath(chosenEl, `${chosenOpt.letter}) ${chosenOpt.labelTex || chosenOpt.label}`);
        } else {
          chosenEl.textContent = 'Sin responder';
        }

        const correctEl = card.querySelector('[data-sim-rev-correct]');
        if (correctOpt) {
          renderMath(correctEl, `${correctOpt.letter}) ${correctOpt.labelTex || correctOpt.label}`);
        } else {
          renderMath(correctEl, q.answerLabelTex || q.answerLabel || '');
        }

        const stepsBox = card.querySelector(`[data-sim-rev-steps="${i}"]`);
        if (stepsBox && isExpanded && hasResolution) {
          renderStepsInto(stepsBox, q);
        }

        card.querySelector(`[data-sim-toggle-steps="${i}"]`)?.addEventListener('click', () => {
          state.expandedSteps[i] = !state.expandedSteps[i];
          const nowOpen = Boolean(state.expandedSteps[i]);
          const box = card.querySelector(`[data-sim-rev-steps="${i}"]`);
          const labelSpan = card.querySelector(`[data-sim-toggle-steps="${i}"] span`);
          if (labelSpan) labelSpan.textContent = nowOpen ? 'Ocultar resolución' : 'Ver resolución paso a paso';
          if (box) {
            box.classList.toggle('hidden', !nowOpen);
            if (nowOpen && !box.hasChildNodes()) {
              renderStepsInto(box, q);
            }
          }
        });

        card.querySelector(`[data-sim-3d="${i}"]`)?.addEventListener('click', () => {
          GeoApp.motor3d?.syncFromExercise?.({
            graphKey: q.graphKey,
            sceneMode: 'base',
            params: q.params,
            title: q.title,
            symbolic: false,
            preferSymbolic: false,
          });
        });

        reviewList.appendChild(card);
      });
    }

    panel.querySelector('#sim-btn-new')?.addEventListener('click', reset);
    panel.querySelector('#sim-btn-view-history')?.addEventListener('click', () => {
      reset();
      document.getElementById('sim-history-section')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    });
    panel.querySelectorAll('[data-sim-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reviewFilter = btn.dataset.simFilter;
        renderResults(panel);
      });
    });

    GeoApp.refreshIcons?.();
  }

  function renderStepsInto(container, prob) {
    if (!container || !prob) return;
    if (GeoApp.ejercicios && typeof GeoApp.ejercicios.renderRichResolution === 'function') {
      container.classList.add('space-y-3');
      GeoApp.ejercicios.renderRichResolution(container, prob);
      return;
    }
    container.innerHTML = '';
    const heading = document.createElement('div');
    heading.className = 'text-[11px] font-bold uppercase tracking-wider opacity-65';
    heading.textContent = 'Resolución paso a paso';
    container.appendChild(heading);

    const hasSteps = Array.isArray(prob.steps) && prob.steps.length > 0;
    if (hasSteps) {
      prob.steps.forEach((step, idx) => {
        const row = document.createElement('div');
        row.className = 'flex flex-col gap-1 pt-1 border-t border-slate-200/50 dark:border-slate-700/40';
        const txt = document.createElement('div');
        txt.className = 'leading-relaxed';
        renderMath(txt, `${idx + 1}. ${step.text || ''}`);
        row.appendChild(txt);
        if (step.tex) {
          const texBox = document.createElement('div');
          texBox.className = 'pl-3 overflow-x-auto';
          GeoApp.renderTex?.(texBox, step.tex, false);
          row.appendChild(texBox);
        }
        container.appendChild(row);
      });
    } else if (prob.hint) {
      const hintEl = document.createElement('div');
      hintEl.className = 'leading-relaxed';
      renderMath(hintEl, prob.hint);
      container.appendChild(hintEl);
    }
  }

  function render() {
    const panel = ensurePanel();
    if (!panel) return;
    if (state.phase === 'active') renderActiveExam(panel);
    else if (state.phase === 'results') renderResults(panel);
    else renderConfig(panel);
  }

  function init() {
    if (simulacroInitialized) {
      render();
      return;
    }
    ensurePanel();
    render();
    simulacroInitialized = true;

    GeoApp.on?.('layoutChange', (layout) => {
      if (!layout || state.phase !== 'active') return;
      if (layout.activeTab !== 'exercises') {
        if (!state.paused) pause();
      } else {
        const btnSim = document.getElementById('ex-subtab-simulacro');
        const simPanel = document.getElementById('ex-simulacro-panel');
        const isSimSubtab =
          btnSim?.getAttribute('aria-selected') === 'true' ||
          Boolean(simPanel && !simPanel.classList.contains('hidden'));
        if (isSimSubtab && state.paused) {
          resumeIfPaused();
        }
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state.phase === 'active' && !state.paused) {
        syncTimerFromClock();
      }
    });

    window.addEventListener('beforeunload', (e) => {
      if (state.phase === 'active') {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
      stopTimer();
    });
  }

  GeoApp.simulacro = {
    init,
    reset,
    pause,
    resumeIfPaused,
    isRunning,
    _buildQuestionBatch: buildQuestionBatch,
    _computeResults: computeResults,
    _history: {
      loadHistory,
      saveAttempt,
      deleteAttempt,
      clearHistory,
      computeHistoryStats,
      buildHistoryChartSvg,
    },
  };
})();
