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
    return (
      r &&
      typeof r === 'object' &&
      typeof r.id === 'string' &&
      r.id.length > 0 &&
      Number.isFinite(Number(r.total)) &&
      Number.isFinite(Number(r.correct)) &&
      Number.isFinite(Number(r.pct))
    );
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
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.6" fill="#38bdf8" stroke="#0f172a" stroke-width="1.2"/>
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
        ${areaPath ? `<path d="${areaPath}" fill="rgba(56,189,248,0.16)"/>` : ''}
        ${pts.length > 1 ? `<polyline points="${polyPoints}" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${dotsAndLabels}
      </svg>
    `;
  }

  const PRESETS = [
    { id: 'rapido', label: 'Rápido (5 preg. · 10 min)', count: 5, minutes: 10 },
    { id: 'pucp', label: 'Práctica PUCP (10 preg. · 20 min)', count: 10, minutes: 20 },
    { id: 'completo', label: 'Simulacro Geometría (20 preg. · 40 min)', count: 20, minutes: 40 },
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

  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      if (state.phase !== 'active' || state.paused) return;
      state.remainingSeconds = Math.max(0, state.remainingSeconds - 1);
      updateTimerDisplay();
      if (state.remainingSeconds <= 0) {
        finishExam(true);
      }
    }, 1000);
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
    state.paused = true;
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

  function renderConfig(panel) {
    const bank = getBank();
    const topics = Array.isArray(bank.TOPICS) ? bank.TOPICS : [];
    const levels = bank.LEVELS || {
      esencial: { label: 'Básico' },
      intermedio: { label: 'Intermedio PUCP' },
      avanzado: { label: 'Avanzado PUCP' },
      deco: { label: 'DECO / Aplicado' },
    };

    const presetsHtml = PRESETS.map((p) => {
      const active = p.id === state.presetId;
      return `
        <button type="button" data-sim-preset="${p.id}"
          class="fg-glass fg-interactive text-left p-3.5 rounded-2xl border transition flex flex-col gap-1 ${
            active
              ? 'ring-1 ring-[var(--geo-accent-border,rgba(56,189,248,0.7))] !border-[var(--geo-accent,#38bdf8)] bg-[var(--geo-accent-soft,rgba(14,165,233,0.12))]'
              : 'border-[var(--geo-glass-border,rgba(148,163,184,0.35))]'
          }">
          <span class="text-xs sm:text-sm font-bold leading-snug">${p.label}</span>
          <span class="text-[11px] opacity-70">${p.count} preguntas · ${p.minutes} minutos</span>
        </button>
      `;
    }).join('');

    panel.innerHTML = `
      <div class="fg-glass rounded-2xl p-4 sm:p-6 space-y-5">
        <div class="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-200/50 dark:border-slate-700/40">
          <div class="space-y-1">
            <h2 class="text-base sm:text-lg font-bold tracking-tight">Simulacro con Tiempo · Estilo Talento PUCP</h2>
            <p class="text-xs sm:text-sm opacity-75 leading-relaxed">
              Resuelve un examen cronometrado sin pistas ni retroalimentación inmediata. Al finalizar obtendrás tu puntaje, análisis por tema y resolución paso a paso.
            </p>
          </div>
        </div>

        <div class="space-y-2">
          <div class="text-xs font-semibold uppercase tracking-wider opacity-70">1. Elige la duración del simulacro</div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            ${presetsHtml}
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label class="flex flex-col gap-1.5 text-xs">
            <span class="font-semibold uppercase tracking-wider opacity-70">2. Tema</span>
            <select id="sim-topic-select" class="px-3 py-2 rounded-xl border border-[var(--geo-glass-border,rgba(148,163,184,0.4))] bg-[var(--geo-glass-bg-elevated,rgba(255,255,255,0.72))] text-xs sm:text-sm outline-none focus:border-[var(--geo-accent,#38bdf8)] transition">
              <option value="todos">Todos los temas (Mix PUCP)</option>
              ${topics.map((t) => `<option value="${t}" ${state.topic === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </label>

          <label class="flex flex-col gap-1.5 text-xs">
            <span class="font-semibold uppercase tracking-wider opacity-70">3. Nivel</span>
            <select id="sim-level-select" class="px-3 py-2 rounded-xl border border-[var(--geo-glass-border,rgba(148,163,184,0.4))] bg-[var(--geo-glass-bg-elevated,rgba(255,255,255,0.72))] text-xs sm:text-sm outline-none focus:border-[var(--geo-accent,#38bdf8)] transition">
              <option value="todos">Mix PUCP (Balanceado)</option>
              ${Object.entries(levels)
                .map(([k, meta]) => `<option value="${k}" ${state.level === k ? 'selected' : ''}>${meta.label || k}</option>`)
                .join('')}
            </select>
          </label>
        </div>

        <div class="flex justify-end pt-2">
          <button type="button" id="sim-btn-start"
            class="px-5 py-2.5 rounded-xl bg-[var(--geo-accent,#0ea5e9)] hover:brightness-110 text-[var(--geo-accent-contrast,#ffffff)] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition">
            <i data-lucide="play" class="w-4 h-4"></i>
            <span>Iniciar Simulacro</span>
          </button>
        </div>
      </div>

      ${renderHistorySectionHtml()}
    `;

    panel.querySelectorAll('[data-sim-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.presetId = btn.dataset.simPreset;
        render();
      });
    });

    panel.querySelector('#sim-topic-select')?.addEventListener('change', (e) => {
      state.topic = e.target.value;
    });

    panel.querySelector('#sim-level-select')?.addEventListener('change', (e) => {
      state.level = e.target.value;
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
        <div id="sim-history-section" class="fg-glass rounded-2xl p-4 sm:p-5 space-y-2">
          <h3 class="text-sm sm:text-base font-bold tracking-tight">Mi Progreso e Historial</h3>
          <p class="text-xs sm:text-sm opacity-70 leading-relaxed">
            Aún no registras simulacros. Completa tu primer examen para ver tu curva de mejora.
          </p>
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
      <div id="sim-history-section" class="fg-glass rounded-2xl p-4 sm:p-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/50 dark:border-slate-700/40">
          <h3 class="text-sm sm:text-base font-bold tracking-tight">Mi Progreso e Historial</h3>
          <button type="button" id="sim-btn-clear-history"
            class="fg-pill px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 inline-flex items-center gap-1.5 transition">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            <span>Limpiar historial</span>
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">Simulacros</div>
            <div class="text-lg font-bold font-mono text-[var(--geo-accent,#0284c7)]">${stats.count}</div>
          </div>
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">Promedio general</div>
            <div class="text-lg font-bold font-mono">${stats.avgPct}%</div>
          </div>
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">Mejor puntaje</div>
            <div class="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">${stats.bestPct}%</div>
          </div>
          <div class="fg-glass rounded-xl p-3 text-center">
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
              <span class="px-2 py-0.5 rounded-lg text-[11px] bg-slate-200/60 dark:bg-slate-800/70">${q.topic}</span>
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

    window.addEventListener('beforeunload', stopTimer);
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
