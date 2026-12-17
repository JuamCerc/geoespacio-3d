/* ============================================================================
 * simulacro.js — GeoEspacio 3D
 * Modo Examen Oficial (1 h 30 min) y Simulacros Multi-Materia con Tiempo.
 * Reutiliza window.APP_COURSES, window.getCourseBank, GeoApp.ejercicios y
 * GeoApp.problemBank sin duplicar lógica matemática ni renderizado KaTeX.
 * ============================================================================ */

(function () {
  'use strict';

  const GeoApp = window.GeoApp;
  if (!GeoApp) return;

  let simulacroInitialized = false;
  let timerId = null;
  let endTimeMs = 0;
  let globalListenersBound = false;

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

  function formatClock(sec) {
    const safe = Math.max(0, Math.floor(Number(sec) || 0));
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function formatAvgSeconds(sec) {
    const safe = Math.max(0, Math.round(Number(sec) || 0));
    if (safe < 60) return `${safe}s`;
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${m}m ${String(s).padStart(2, '0')}s`;
  }

  function formatScoreNumber(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return '0';
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
  }

  function buildHistoryChartSvg(history) {
    const items = (Array.isArray(history) ? history : []).slice(0, 12).reverse();
    if (!items.length) return '';

    const padL = 36;
    const padR = 20;
    const padT = 18;
    const padB = 26;
    const plotW = 420 - padL - padR;
    const plotH = 130 - padT - padB;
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

      #ex-simulacro-panel .sim-card-btn:hover:not(:disabled):not(.is-disabled) {
        transform: translateY(-2px);
        border-color: var(--sim-glass-border-strong);
        background: var(--sim-glass-elevated);
      }

      #ex-simulacro-panel .sim-card-btn[data-active="true"] {
        border-color: var(--sim-accent);
        background: var(--sim-accent-soft);
        box-shadow: var(--sim-specular), 0 0 0 1px var(--sim-accent-border), 0 10px 26px -12px var(--sim-accent-soft);
      }

      #ex-simulacro-panel .sim-card-btn.is-disabled,
      #ex-simulacro-panel .sim-card-btn:disabled {
        opacity: 0.60;
        cursor: not-allowed;
        transform: none;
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

      #ex-simulacro-panel .sim-start-btn:hover:not(:disabled) {
        transform: translateY(-1.5px);
        filter: brightness(1.07);
      }

      #ex-simulacro-panel .sim-start-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      #ex-simulacro-panel .sim-kpi-card {
        background: var(--sim-glass-subtle);
        border: 1px solid var(--sim-glass-border);
        box-shadow: var(--sim-specular);
        border-radius: 15px;
        padding: 12px;
        text-align: center;
      }

      #ex-simulacro-panel .sim-nav-btn {
        position: relative;
        width: 30px;
        height: 30px;
        border-radius: 10px;
        border: 1px solid var(--sim-glass-border);
        font-size: 11px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: transform 140ms ease, border-color 140ms ease, background-color 140ms ease;
      }
      #ex-simulacro-panel .sim-nav-btn:hover {
        transform: translateY(-1px);
      }
      #ex-simulacro-panel .sim-flag-dot {
        position: absolute;
        top: -3px;
        right: -3px;
        width: 8px;
        height: 8px;
        border-radius: 9999px;
        background: #f59e0b;
        border: 1.5px solid #ffffff;
      }
      .dark #ex-simulacro-panel .sim-flag-dot {
        border-color: #0f172a;
      }
    `;
    document.head?.appendChild(style);
  }

  const PRESETS = [
    {
      id: 'oficial',
      tag: 'Examen Oficial',
      label: 'Examen Oficial',
      count: 45,
      minutes: 90,
      icon: 'award',
      desc: 'Formato completo 1 h 30 min',
    },
    {
      id: 'medio',
      tag: 'Simulacro Medio',
      label: 'Simulacro Medio',
      count: 24,
      minutes: 45,
      icon: 'target',
      desc: 'Entrenamiento intermedio',
    },
    {
      id: 'rapido',
      tag: 'Práctica Rápida',
      label: 'Práctica Rápida',
      count: 12,
      minutes: 20,
      icon: 'zap',
      desc: 'Sesión breve cronometrada',
    },
  ];

  const state = {
    phase: 'config', // 'config' | 'active' | 'results'
    presetId: 'oficial',
    selectedCourses: ['geometria'],
    penaltyMode: false, // false: +1/0, true: +1/-0.25/0
    questions: [],
    answers: [], // array of number|null
    flagged: [], // array of boolean
    currentIndex: 0,
    totalSeconds: 90 * 60,
    remainingSeconds: 90 * 60,
    elapsedSeconds: 0,
    paused: false,
    draftInNotebook: false,
    autoSubmitted: false,
    attemptId: null,
    attemptSaved: false,
    reviewFilter: 'all', // 'all' | 'errors' | 'flagged'
    expandedSteps: {},
  };

  function getRegisteredCourses() {
    const registry = window.APP_COURSES && typeof window.APP_COURSES === 'object' ? window.APP_COURSES : {};
    const order = Array.isArray(window.COURSE_ORDER) ? window.COURSE_ORDER : Object.keys(registry);
    const list = order.map((id) => registry[id]).filter(Boolean);
    if (list.length) return list;
    return [
      {
        id: 'geometria',
        name: 'Geometría',
        subtitle: 'Geometría y Medida',
        status: 'active',
        supports3D: true,
        icon: 'box',
      },
    ];
  }

  function getCourseBankItems(courseId) {
    if (typeof window.getCourseBank === 'function') {
      const arr = window.getCourseBank(courseId);
      return Array.isArray(arr) ? arr : [];
    }
    if (courseId === 'geometria') {
      const bank = GeoApp.problemBank;
      return Array.isArray(bank?.TEMPLATES) ? bank.TEMPLATES : [];
    }
    return [];
  }

  function getAvailableCourseIds() {
    return getRegisteredCourses()
      .filter((c) => c.status === 'active' && getCourseBankItems(c.id).length > 0)
      .map((c) => c.id);
  }

  function syncSelectedCourses() {
    const available = getAvailableCourseIds();
    const valid = state.selectedCourses.filter((id) => available.includes(id));
    if (valid.length) {
      state.selectedCourses = valid;
    } else if (available.length) {
      state.selectedCourses = [available[0]];
    } else {
      state.selectedCourses = [];
    }
    return state.selectedCourses;
  }

  function computeCourseSplit(courseIds, totalCount) {
    const ids = Array.isArray(courseIds) ? courseIds : [];
    const k = ids.length;
    if (k === 0 || totalCount <= 0) return [];
    const base = Math.floor(totalCount / k);
    const rem = totalCount % k;
    return ids.map((id, idx) => ({
      courseId: id,
      count: base + (idx < rem ? 1 : 0),
    }));
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function getBank() {
    return GeoApp.problemBank || {};
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function renderMath(el, text) {
    if (!el) return;
    if (GeoApp.ejercicios && typeof GeoApp.ejercicios.renderInlineMath === 'function') {
      GeoApp.ejercicios.renderInlineMath(el, text);
    } else {
      el.textContent = String(text ?? '');
    }
  }

  function buildGeoBatch(count, topic = 'todos', level = 'todos') {
    if (GeoApp.ejercicios && typeof GeoApp.ejercicios.generateVariedBatch === 'function') {
      const varied = GeoApp.ejercicios.generateVariedBatch({ count, topic, level });
      if (Array.isArray(varied) && varied.length) return varied;
    }

    const bank = getBank();
    const templates = Array.isArray(bank.TEMPLATES) ? bank.TEMPLATES : [];
    const gen = GeoApp.ejercicios?.generateProblem;
    if (typeof gen !== 'function' || !templates.length) return [];

    let pool = shuffleArray(templates);
    let poolIdx = 0;
    let lastTplId = null;
    const batch = [];

    for (let i = 0; i < count; i++) {
      if (poolIdx >= pool.length) {
        pool = shuffleArray(templates);
        poolIdx = 0;
      }
      let tpl = pool[poolIdx];
      if (templates.length > 1 && tpl.tplId === lastTplId) {
        const altIdx = pool.findIndex((t, idx) => idx >= poolIdx && t.tplId !== lastTplId);
        if (altIdx >= 0) {
          [pool[poolIdx], pool[altIdx]] = [pool[altIdx], pool[poolIdx]];
          tpl = pool[poolIdx];
        }
      }
      poolIdx += 1;
      lastTplId = tpl.tplId;
      const prob = gen(topic, level, tpl.tplId);
      if (prob) batch.push(prob);
    }
    return batch;
  }

  function buildGenericCourseBatch(course, count) {
    const items = getCourseBankItems(course.id);
    if (!items.length || count <= 0) return [];

    let pool = shuffleArray(items);
    let poolIdx = 0;
    const batch = [];

    for (let i = 0; i < count; i++) {
      if (poolIdx >= pool.length) {
        pool = shuffleArray(items);
        poolIdx = 0;
      }
      const entry = pool[poolIdx++];
      let prob = null;
      if (entry && typeof entry.build === 'function') {
        const levels = Array.isArray(entry.levels) && entry.levels.length ? entry.levels : ['intermedio'];
        const pickedLevel = levels[Math.floor(Math.random() * levels.length)];
        try {
          prob = entry.build(pickedLevel);
        } catch {
          prob = null;
        }
        if (prob && !prob.topic) prob.topic = entry.topic || course.name;
      } else if (entry && typeof entry === 'object') {
        prob = { ...entry };
      }

      if (prob) {
        batch.push({
          ...prob,
          topic: prob.topic || course.name,
          courseId: course.id,
          courseName: course.name,
          supports3D: Boolean(course.supports3D),
        });
      }
    }

    return batch;
  }

  function buildQuestionBatch(count, courseIdsOrTopic) {
    const registry = window.APP_COURSES && typeof window.APP_COURSES === 'object' ? window.APP_COURSES : {};
    const ids = Array.isArray(courseIdsOrTopic) ? courseIdsOrTopic : syncSelectedCourses();
    const split = computeCourseSplit(ids, count);
    const all = [];

    split.forEach(({ courseId, count: quota }) => {
      if (quota <= 0) return;
      const course = registry[courseId] || {
        id: courseId,
        name: courseId === 'geometria' ? 'Geometría' : courseId,
        supports3D: courseId === 'geometria',
      };

      if (courseId === 'geometria') {
        const geoItems = buildGeoBatch(quota, 'todos', 'todos').map((q) => ({
          ...q,
          courseId: 'geometria',
          courseName: course.name || 'Geometría',
          supports3D: true,
        }));
        all.push(...geoItems);
      } else {
        all.push(...buildGenericCourseBatch(course, quota));
      }
    });

    return all;
  }

  function computeResults(questions, answers, elapsedSec, penaltyMode = false) {
    let correct = 0;
    let incorrect = 0;
    let blank = 0;
    const byTopic = new Map();
    const byCourse = new Map();

    questions.forEach((q, idx) => {
      const topic = q.topic || 'General';
      const courseId = q.courseId || 'geometria';
      const courseName = q.courseName || window.APP_COURSES?.[courseId]?.name || 'Geometría';

      if (!byTopic.has(topic)) {
        byTopic.set(topic, { topic, courseName, correct: 0, incorrect: 0, blank: 0, total: 0 });
      }
      if (!byCourse.has(courseId)) {
        byCourse.set(courseId, { courseId, courseName, correct: 0, incorrect: 0, blank: 0, total: 0 });
      }

      const tEntry = byTopic.get(topic);
      const cEntry = byCourse.get(courseId);
      tEntry.total += 1;
      cEntry.total += 1;

      const ansIdx = answers[idx];
      if (ansIdx === null || ansIdx === undefined || !q.options || !q.options[ansIdx]) {
        blank += 1;
        tEntry.blank += 1;
        cEntry.blank += 1;
      } else if (q.options[ansIdx].isCorrect) {
        correct += 1;
        tEntry.correct += 1;
        cEntry.correct += 1;
      } else {
        incorrect += 1;
        tEntry.incorrect += 1;
        cEntry.incorrect += 1;
      }
    });

    const total = questions.length;
    const rawScore = penaltyMode ? correct - incorrect * 0.25 : correct;
    const score = Number.isFinite(rawScore) ? rawScore : 0;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const scorePct = total > 0 ? Math.max(0, Math.round((score / total) * 100)) : 0;
    const safeElapsed = Math.max(0, Math.floor(Number(elapsedSec) || 0));
    const avgSecPerQuestion = total > 0 ? Math.round(safeElapsed / total) : 0;

    const courseRows = Array.from(byCourse.values()).map((row) => ({
      ...row,
      accuracy: row.total > 0 ? Math.round((row.correct / row.total) * 100) : 0,
    }));

    const topicRows = Array.from(byTopic.values())
      .map((row) => ({
        ...row,
        accuracy: row.total > 0 ? Math.round((row.correct / row.total) * 100) : 0,
      }))
      .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);

    return {
      total,
      correct,
      incorrect,
      blank,
      score,
      scorePct,
      accuracy,
      penaltyMode: Boolean(penaltyMode),
      elapsedSeconds: safeElapsed,
      avgSecPerQuestion,
      courseRows,
      topicRows,
    };
  }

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
    if (timerEl) {
      const textEl = timerEl.querySelector('[data-sim-timer-text]');
      if (textEl) textEl.textContent = formatClock(state.remainingSeconds);

      const isWarn10 = state.remainingSeconds <= 600 && state.remainingSeconds > 120;
      const isUrgent = state.remainingSeconds <= 120;

      timerEl.classList.toggle('bg-rose-500/15', isUrgent);
      timerEl.classList.toggle('border-rose-500/60', isUrgent);
      timerEl.classList.toggle('text-rose-500', isUrgent);

      timerEl.classList.toggle('bg-amber-500/15', isWarn10);
      timerEl.classList.toggle('border-amber-500/55', isWarn10);
      timerEl.classList.toggle('text-amber-600', isWarn10);
      timerEl.classList.toggle('dark:text-amber-400', isWarn10);

      timerEl.classList.toggle('bg-slate-200/60', !isWarn10 && !isUrgent);
      timerEl.classList.toggle('dark:bg-slate-800/70', !isWarn10 && !isUrgent);
    }

    const warnBanner = document.getElementById('sim-10min-warning');
    if (warnBanner) {
      const showWarn = state.remainingSeconds <= 600 && state.remainingSeconds > 0;
      warnBanner.classList.toggle('hidden', !showWarn);
    }
  }

  function startExam() {
    const selected = syncSelectedCourses();
    if (!selected.length) return;

    const preset = PRESETS.find((p) => p.id === state.presetId) || PRESETS[0];
    const batch = buildQuestionBatch(preset.count, selected);
    if (!batch.length) return;

    stopTimer();
    state.questions = batch;
    state.answers = new Array(batch.length).fill(null);
    state.flagged = new Array(batch.length).fill(false);
    state.currentIndex = 0;
    state.totalSeconds = preset.minutes * 60;
    state.remainingSeconds = preset.minutes * 60;
    state.elapsedSeconds = 0;
    state.paused = false;
    state.draftInNotebook = false;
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
    endTimeMs = 0;
    state.paused = false;
    state.draftInNotebook = false;
    state.autoSubmitted = Boolean(auto);
    state.elapsedSeconds = Math.max(0, state.totalSeconds - state.remainingSeconds);

    if (!state.attemptSaved) {
      state.attemptSaved = true;
      const res = computeResults(state.questions, state.answers, state.elapsedSeconds, state.penaltyMode);
      const preset = PRESETS.find((p) => p.id === state.presetId) || PRESETS[0];
      const courseNames = res.courseRows.map((c) => c.courseName).join(' + ') || 'Geometría';
      saveAttempt({
        id: state.attemptId || `sim_${Date.now()}`,
        dateISO: new Date().toISOString(),
        presetLabel: preset.label,
        topic: courseNames,
        level: state.penaltyMode ? '+1 / -0.25' : '+1 / 0',
        total: res.total,
        correct: res.correct,
        incorrect: res.incorrect,
        blank: res.blank,
        pct: res.scorePct,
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
    endTimeMs = 0;
    state.phase = 'config';
    state.questions = [];
    state.answers = [];
    state.flagged = [];
    state.currentIndex = 0;
    state.paused = false;
    state.draftInNotebook = false;
    state.autoSubmitted = false;
    state.attemptId = `sim_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    state.attemptSaved = false;
    state.reviewFilter = 'all';
    state.expandedSteps = {};
    render();
  }

  function openDraftNotebook() {
    if (state.phase !== 'active') return;
    state.draftInNotebook = true;
    // Modo borrador puro en pizarra sin detener ni reiniciar el examen ni mostrar spoilers
    GeoApp.setNotebookExpanded?.(true);
    GeoApp.setTab?.('notebook');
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

  function getSplitSummaryText(selectedIds, totalCount) {
    const registry = window.APP_COURSES && typeof window.APP_COURSES === 'object' ? window.APP_COURSES : {};
    const split = computeCourseSplit(selectedIds, totalCount);
    if (!split.length) return 'Selecciona al menos una materia';
    return split
      .map((s) => `${registry[s.courseId]?.name || s.courseId}: ${s.count}`)
      .join(' · ');
  }

  function updateLiveSummary(panel) {
    if (!panel) return;
    const selected = syncSelectedCourses();
    const preset = PRESETS.find((p) => p.id === state.presetId) || PRESETS[0];

    const countEl = panel.querySelector('#sim-sum-count');
    const minEl = panel.querySelector('#sim-sum-minutes');
    const paceEl = panel.querySelector('#sim-sum-pace');
    const coursesEl = panel.querySelector('#sim-sum-courses');
    const scoringEl = panel.querySelector('#sim-sum-scoring');
    const startBtn = panel.querySelector('#sim-btn-start');

    if (countEl) countEl.textContent = String(preset.count);
    if (minEl) minEl.textContent = String(preset.minutes);
    if (paceEl) paceEl.textContent = `${preset.count} preg · ${preset.minutes} min`;
    if (coursesEl) coursesEl.textContent = getSplitSummaryText(selected, preset.count);
    if (scoringEl) {
      scoringEl.textContent = state.penaltyMode
        ? 'Con penalización (+1 / -0.25 / 0)'
        : 'Sin penalización (+1 / 0)';
    }
    if (startBtn) {
      startBtn.disabled = selected.length === 0;
    }
  }

  function renderConfig(panel) {
    injectSimulacroStyles();
    const courses = getRegisteredCourses();
    const selected = syncSelectedCourses();
    const activePreset = PRESETS.find((p) => p.id === state.presetId) || PRESETS[0];

    const coursesHtml = courses
      .map((c) => {
        const isComingSoon = c.status !== 'active';
        const bankLen = isComingSoon ? 0 : getCourseBankItems(c.id).length;
        const hasBank = !isComingSoon && bankLen > 0;
        const isChecked = hasBank && selected.includes(c.id);
        const disabled = !hasBank;

        let badgeHtml = '';
        if (isComingSoon) {
          badgeHtml = '<span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-500/15 opacity-80">Próximamente</span>';
        } else if (!hasBank) {
          badgeHtml = '<span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400">Banco pendiente</span>';
        } else {
          badgeHtml = `<span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">${bankLen} plantillas</span>`;
        }

        return `
          <label
            class="sim-card-btn p-3 flex items-center justify-between gap-2.5 ${disabled ? 'is-disabled' : ''}"
            data-sim-course-label="${escHtml(c.id)}"
            data-active="${isChecked ? 'true' : 'false'}"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <input
                type="checkbox"
                class="sr-only"
                data-sim-course="${escHtml(c.id)}"
                ${isChecked ? 'checked' : ''}
                ${disabled ? 'disabled' : ''}
              />
              <span class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style="background:var(--sim-accent-soft);color:var(--sim-accent);border:1px solid var(--sim-accent-border);">
                <i data-lucide="${escHtml(c.icon || 'book-open')}" class="w-4 h-4"></i>
              </span>
              <div class="min-w-0">
                <div class="text-xs font-bold leading-snug">${escHtml(c.name)}</div>
                <div class="mt-0.5">${badgeHtml}</div>
              </div>
            </div>
            <span class="sim-check-badge" aria-hidden="true">${isChecked ? '✓' : ''}</span>
          </label>
        `;
      })
      .join('');

    const presetsHtml = PRESETS.map((p) => {
      const active = p.id === state.presetId;
      const minsPerQ = p.count > 0 ? (p.minutes / p.count).toFixed(1).replace(/\.0$/, '') : '0';
      return `
        <button type="button" data-sim-preset="${p.id}" data-active="${active ? 'true' : 'false'}"
          class="sim-card-btn p-4 flex flex-col gap-2.5">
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
          <div class="text-[11px] opacity-70">${p.desc}</div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--sim-glass-border)] text-[11px] opacity-80">
            <span class="font-semibold">${p.minutes} min</span>
            <span class="font-mono opacity-75">~${minsPerQ} min / preg</span>
          </div>
        </button>
      `;
    }).join('');

    panel.innerHTML = `
      <div class="sim-surface rounded-3xl p-4 sm:p-6 space-y-6">
        <div class="space-y-3 pb-4 border-b border-[var(--sim-glass-border)]">
          <div class="sim-hero-badge">
            <i data-lucide="award" class="w-3.5 h-3.5 shrink-0"></i>
            <span>Modo Examen Oficial · 1 h 30 min</span>
          </div>
          <div class="space-y-1.5">
            <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight">Configurador de Examen y Simulacro</h2>
            <p class="text-xs sm:text-sm opacity-75 leading-relaxed max-w-2xl">
              Combina materias, elige la rigurosidad del cronómetro y rinde en condiciones reales sin spoilers ni pistas. Al entregar recibirás desglose por materia, por tema y resolución KaTeX paso a paso.
            </p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div class="lg:col-span-8 space-y-6">
            <div class="space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="text-xs font-bold uppercase tracking-wider opacity-75">1. Materias a evaluar (combinable)</div>
                <span class="text-[11px] opacity-65">Reparto balanceado automático</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                ${coursesHtml}
              </div>
            </div>

            <div class="space-y-2.5">
              <div class="text-xs font-bold uppercase tracking-wider opacity-75">2. Preset de Rigurosidad</div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                ${presetsHtml}
              </div>
            </div>

            <div class="space-y-2.5">
              <div class="text-xs font-bold uppercase tracking-wider opacity-75">3. Sistema de Calificación</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button type="button" data-sim-penalty="false" data-active="${!state.penaltyMode ? 'true' : 'false'}"
                  class="sim-card-btn p-3.5 flex items-center justify-between gap-3">
                  <div class="min-w-0">
                    <div class="text-xs font-bold leading-snug">Sin penalización</div>
                    <div class="text-[11px] opacity-70 font-mono mt-0.5">+1 acierto · 0 error / blanco</div>
                  </div>
                  <span class="sim-check-badge" aria-hidden="true">✓</span>
                </button>
                <button type="button" data-sim-penalty="true" data-active="${state.penaltyMode ? 'true' : 'false'}"
                  class="sim-card-btn p-3.5 flex items-center justify-between gap-3">
                  <div class="min-w-0">
                    <div class="text-xs font-bold leading-snug">Con penalización por error</div>
                    <div class="text-[11px] opacity-70 font-mono mt-0.5">+1 acierto · -0.25 error · 0 blanco</div>
                  </div>
                  <span class="sim-check-badge" aria-hidden="true">✓</span>
                </button>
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
                  <span class="text-[10px] uppercase tracking-wider opacity-65">Distribución por materia</span>
                  <span id="sim-sum-courses" class="font-semibold leading-snug break-words">${escHtml(getSplitSummaryText(selected, activePreset.count))}</span>
                </div>
                <div class="sim-subsurface rounded-xl px-3 py-2 flex flex-col gap-0.5">
                  <span class="text-[10px] uppercase tracking-wider opacity-65">Calificación</span>
                  <span id="sim-sum-scoring" class="font-semibold leading-snug break-words">${
                    state.penaltyMode ? 'Con penalización (+1 / -0.25 / 0)' : 'Sin penalización (+1 / 0)'
                  }</span>
                </div>
              </div>

              <ul class="space-y-1.5 text-[11.5px] opacity-80 pt-1">
                <li class="flex items-start gap-2"><i data-lucide="shield-check" class="w-3.5 h-3.5 mt-0.5 shrink-0" style="color:var(--sim-accent);"></i><span>Cero spoilers: sin pistas ni corrección en vivo</span></li>
                <li class="flex items-start gap-2"><i data-lucide="flag" class="w-3.5 h-3.5 mt-0.5 shrink-0" style="color:var(--sim-accent);"></i><span>Mapa navegable y marcas para revisar</span></li>
                <li class="flex items-start gap-2"><i data-lucide="pen-tool" class="w-3.5 h-3.5 mt-0.5 shrink-0" style="color:var(--sim-accent);"></i><span>Cuaderno borrador sin detener el examen</span></li>
              </ul>

              <button type="button" id="sim-btn-start" class="sim-start-btn py-3.5" ${selected.length === 0 ? 'disabled' : ''}>
                <i data-lucide="play" class="w-4 h-4 shrink-0"></i>
                <span>Iniciar Examen</span>
              </button>
            </div>
          </aside>
        </div>
      </div>

      ${renderHistorySectionHtml()}
    `;

    panel.querySelectorAll('[data-sim-course]').forEach((input) => {
      input.addEventListener('change', () => {
        const id = input.dataset.simCourse;
        if (!id) return;
        if (input.checked) {
          if (!state.selectedCourses.includes(id)) {
            state.selectedCourses = [...state.selectedCourses, id];
          }
        } else {
          // Mantener al menos 1 materia seleccionada
          if (state.selectedCourses.length <= 1) {
            input.checked = true;
            return;
          }
          state.selectedCourses = state.selectedCourses.filter((c) => c !== id);
        }
        const label = panel.querySelector(`[data-sim-course-label="${id}"]`);
        if (label) {
          label.dataset.active = input.checked ? 'true' : 'false';
          const badge = label.querySelector('.sim-check-badge');
          if (badge) badge.textContent = input.checked ? '✓' : '';
        }
        updateLiveSummary(panel);
      });
    });

    panel.querySelectorAll('[data-sim-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.presetId = btn.dataset.simPreset;
        panel.querySelectorAll('[data-sim-preset]').forEach((b) => {
          b.dataset.active = b.dataset.simPreset === state.presetId ? 'true' : 'false';
        });
        updateLiveSummary(panel);
      });
    });

    panel.querySelectorAll('[data-sim-penalty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.penaltyMode = btn.dataset.simPenalty === 'true';
        panel.querySelectorAll('[data-sim-penalty]').forEach((b) => {
          b.dataset.active = (b.dataset.simPenalty === 'true') === state.penaltyMode ? 'true' : 'false';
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
              <div class="text-[11px] opacity-65">Objetivo</div>
              <div class="text-lg font-bold font-mono" style="color:var(--sim-accent);">Meta: 80%+</div>
            </div>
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
          <td class="py-2 px-2 font-mono text-right opacity-75">${formatClock(rec.elapsedSec)}</td>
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
                <div class="text-[11px] font-semibold uppercase tracking-wider opacity-65">Rendimiento acumulado por tema</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${topicBarsHtml}</div>
              </div>`
            : ''
        }

        <div class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead>
              <tr class="text-[11px] uppercase tracking-wider opacity-65 text-left">
                <th class="py-1.5 pr-2">Fecha</th>
                <th class="py-1.5 px-2">Materias</th>
                <th class="py-1.5 px-2 text-center">Aciertos</th>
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
    injectSimulacroStyles();
    const total = state.questions.length;
    const idx = Math.max(0, Math.min(total - 1, state.currentIndex));
    state.currentIndex = idx;
    const prob = state.questions[idx];
    if (!prob) {
      reset();
      return;
    }

    const answeredCount = state.answers.filter((a) => a !== null && a !== undefined).length;
    const flaggedCount = state.flagged.filter(Boolean).length;
    const isFlagged = Boolean(state.flagged[idx]);
    const isWarn10 = state.remainingSeconds <= 600 && state.remainingSeconds > 120;
    const isUrgent = state.remainingSeconds <= 120;

    const timerClasses = isUrgent
      ? 'bg-rose-500/15 border-rose-500/60 text-rose-500'
      : isWarn10
      ? 'bg-amber-500/15 border-amber-500/55 text-amber-600 dark:text-amber-400'
      : 'bg-slate-200/60 dark:bg-slate-800/70 border-slate-300/40 dark:border-slate-700/50';

    const headerHtml = `
      <div class="fg-glass rounded-2xl p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div class="flex flex-wrap items-center gap-2">
          <div id="sim-timer-badge" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-mono font-bold transition ${timerClasses}">
            <i data-lucide="clock" class="w-4 h-4 shrink-0"></i>
            <span data-sim-timer-text>${formatClock(state.remainingSeconds)}</span>
          </div>
          <span class="text-xs sm:text-sm font-bold">Pregunta ${idx + 1} de ${total}</span>
          <span class="px-2 py-0.5 rounded-lg text-[11px] font-mono bg-slate-200/60 dark:bg-slate-800/70 opacity-85">
            Respondidas: ${answeredCount}/${total}
          </span>
          ${
            flaggedCount > 0
              ? `<span class="px-2 py-0.5 rounded-lg text-[11px] font-mono bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  Marcadas: ${flaggedCount}
                </span>`
              : ''
          }
        </div>

        <div class="flex items-center gap-2 ml-auto">
          <button type="button" id="sim-btn-submit"
            class="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition">
            <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>
            <span>Entregar examen</span>
          </button>
          <button type="button" id="sim-btn-exit"
            class="fg-pill px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition">
            <i data-lucide="x" class="w-3.5 h-3.5"></i>
            <span>Salir</span>
          </button>
        </div>
      </div>

      <div id="sim-10min-warning" class="${
        state.remainingSeconds <= 600 && state.remainingSeconds > 0 ? '' : 'hidden'
      } rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-2 bg-amber-500/15 border border-amber-500/45 text-amber-700 dark:text-amber-300">
        <i data-lucide="alert-triangle" class="w-4 h-4 shrink-0"></i>
        <span>Últimos 10 minutos del examen. Revisa tus preguntas marcadas antes de la entrega automática.</span>
      </div>
    `;

    const navMapHtml = `
      <div class="fg-glass rounded-2xl p-2.5 sm:p-3 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2 text-[10.5px] opacity-75 px-0.5">
          <span class="font-semibold uppercase tracking-wider">Mapa de preguntas</span>
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-[var(--geo-accent,#0ea5e9)]"></span>Actual</span>
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-500/40 border border-emerald-500/70"></span>Respondida</span>
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-amber-500/35 border border-amber-500/75"></span>Marcada</span>
            <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-slate-300/60 dark:bg-slate-700/70"></span>En blanco</span>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${state.questions
            .map((_, qIdx) => {
              const isCurr = qIdx === idx;
              const isAns = state.answers[qIdx] !== null && state.answers[qIdx] !== undefined;
              const isFlg = Boolean(state.flagged[qIdx]);
              let cls = 'bg-slate-200/60 dark:bg-slate-800/70 border-slate-300/50 dark:border-slate-700/60 opacity-75 hover:opacity-100';
              if (isCurr) {
                cls = 'bg-[var(--geo-accent,#0ea5e9)] text-[var(--geo-accent-contrast,#ffffff)] border-[var(--geo-accent,#0ea5e9)] font-bold shadow-sm';
              } else if (isFlg && isAns) {
                cls = 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-amber-500/80 font-semibold';
              } else if (isFlg) {
                cls = 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/70 font-semibold';
              } else if (isAns) {
                cls = 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/50 font-semibold';
              }
              return `
                <button type="button" data-sim-nav="${qIdx}" class="sim-nav-btn ${cls}" title="Pregunta ${qIdx + 1}">
                  ${qIdx + 1}
                  ${isFlg ? '<span class="sim-flag-dot" aria-hidden="true"></span>' : ''}
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    const hasDiagram = Boolean(prob.diagram && prob.level !== 'deco' && GeoApp.problemDiagrams?.has?.(prob.diagram.type));
    const courseLabel = prob.courseName || window.APP_COURSES?.[prob.courseId || 'geometria']?.name || 'Geometría';

    panel.innerHTML = `
      ${headerHtml}
      ${navMapHtml}
      <div id="sim-question-card" class="fg-glass rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/50 dark:border-slate-700/40">
          <div class="flex flex-wrap items-center gap-2 min-w-0">
            <span class="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-[var(--geo-accent-soft,rgba(14,165,233,0.15))] text-[var(--geo-accent,#0284c7)]">
              ${escHtml(courseLabel)}
            </span>
            <span class="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-slate-200/60 dark:bg-slate-800/70 opacity-85">
              ${escHtml(prob.topic || 'General')}
            </span>
            <h3 id="sim-q-title" class="text-sm sm:text-base font-bold leading-snug break-words"></h3>
          </div>

          <button type="button" id="sim-btn-flag"
            class="fg-pill px-2.5 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition shrink-0 ${
              isFlagged
                ? 'bg-amber-500/20 border-amber-500/60 text-amber-700 dark:text-amber-300'
                : 'bg-slate-200/60 dark:bg-slate-800/70 opacity-80 hover:opacity-100'
            }">
            <i data-lucide="flag" class="w-3.5 h-3.5"></i>
            <span>${isFlagged ? 'Marcada' : 'Marcar'}</span>
          </button>
        </div>

        <div id="sim-active-body" class="flex flex-col gap-3">
          <div id="sim-col-left" class="flex flex-col gap-3 min-w-0">
            <div id="sim-q-prompt" class="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200 break-words"></div>
            <div id="sim-q-diagram" class="${hasDiagram ? '' : 'hidden'} py-1"></div>
          </div>

          <div id="sim-col-right" class="flex flex-col gap-3 min-w-0">
            <div id="sim-q-options" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5"></div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/50 dark:border-slate-700/40">
              <button type="button" id="sim-btn-draft-nb"
                class="fg-pill px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 bg-slate-200/60 dark:bg-slate-800/70 hover:border-[var(--geo-accent-border,rgba(56,189,248,0.6))] transition">
                <i data-lucide="pen-tool" class="w-3.5 h-3.5 shrink-0"></i>
                <span>Resolver en Cuaderno</span>
              </button>

              <div class="flex items-center gap-2 ml-auto">
                <button type="button" id="sim-btn-prev" ${idx === 0 ? 'disabled' : ''}
                  class="fg-pill px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition ${
                    idx === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:border-[var(--geo-accent-border,rgba(56,189,248,0.6))]'
                  }">
                  <i data-lucide="chevron-left" class="w-4 h-4"></i>
                  <span>Anterior</span>
                </button>

                <button type="button" id="sim-btn-next" ${idx === total - 1 ? 'disabled' : ''}
                  class="fg-pill px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition ${
                    idx === total - 1 ? 'opacity-40 cursor-not-allowed' : 'hover:border-[var(--geo-accent-border,rgba(56,189,248,0.6))]'
                  }">
                  <span>Siguiente</span>
                  <i data-lucide="chevron-right" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    renderMath(panel.querySelector('#sim-q-title'), prob.title);
    renderMath(panel.querySelector('#sim-q-prompt'), prob.prompt);

    const diagBox = panel.querySelector('#sim-q-diagram');
    if (diagBox) {
      if (hasDiagram) {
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
        state.answers[idx] = state.answers[idx] === optIdx ? null : optIdx;
        renderActiveExam(panel);
      });
      optBox.appendChild(btn);
    });

    panel.querySelector('#sim-btn-flag')?.addEventListener('click', () => {
      state.flagged[idx] = !state.flagged[idx];
      renderActiveExam(panel);
    });

    panel.querySelector('#sim-btn-draft-nb')?.addEventListener('click', openDraftNotebook);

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
      const marked = state.flagged.filter(Boolean).length;
      if (unanswered > 0 || marked > 0) {
        const parts = [];
        if (unanswered > 0) parts.push(`${unanswered} sin responder`);
        if (marked > 0) parts.push(`${marked} marcada(s) para revisar`);
        const ok = window.confirm(`Tienes ${parts.join(' y ')}. ¿Deseas entregar el examen ahora?`);
        if (!ok) return;
      }
      finishExam(false);
    });

    panel.querySelector('#sim-btn-exit')?.addEventListener('click', () => {
      const ok = window.confirm('¿Seguro que deseas salir del examen? Se perderá el intento actual.');
      if (ok) reset();
    });

    GeoApp.refreshIcons?.();
  }

  function renderResults(panel) {
    const res = computeResults(state.questions, state.answers, state.elapsedSeconds, state.penaltyMode);
    const flaggedTotal = state.flagged.filter(Boolean).length;

    const courseRowsHtml = res.courseRows
      .map((c) => {
        const barCls = c.accuracy >= 70 ? 'bg-emerald-500' : c.accuracy >= 45 ? 'bg-amber-500' : 'bg-rose-500';
        return `
          <div class="sim-subsurface rounded-xl p-3 space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-bold">${escHtml(c.courseName)}</span>
              <span class="font-mono text-[11px] opacity-85">${c.correct}/${c.total} · <strong>${c.accuracy}%</strong></span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-200/70 dark:bg-slate-800/80 overflow-hidden">
              <div class="h-full rounded-full ${barCls}" style="width:${c.accuracy}%"></div>
            </div>
            <div class="text-[10.5px] opacity-70 font-mono">
              ${c.correct} ok · ${c.incorrect} err · ${c.blank} blanco
            </div>
          </div>
        `;
      })
      .join('');

    const lowestAccuracy = res.topicRows.length ? res.topicRows[0].accuracy : 100;

    const topicRowsHtml = res.topicRows
      .map((r) => {
        const needsFocus = r.accuracy < 60 || (res.topicRows.length > 1 && r.accuracy === lowestAccuracy && r.accuracy < 80);
        return `
          <tr class="border-t border-slate-200/50 dark:border-slate-700/40">
            <td class="py-2 pr-3 font-medium">
              <div class="flex flex-wrap items-center gap-1.5">
                <span>${escHtml(r.topic)}</span>
                ${
                  needsFocus
                    ? '<span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400">Reforzar</span>'
                    : ''
                }
              </div>
              <div class="text-[10.5px] opacity-60">${escHtml(r.courseName)}</div>
            </td>
            <td class="py-2 px-3 font-mono text-center">${r.correct} / ${r.total}</td>
            <td class="py-2 pl-3 font-mono text-right font-semibold ${
              r.accuracy >= 70
                ? 'text-emerald-600 dark:text-emerald-400'
                : r.accuracy >= 45
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-rose-600 dark:text-rose-400'
            }">${r.accuracy}%</td>
          </tr>
        `;
      })
      .join('');

    const visibleIndices = state.questions
      .map((q, i) => ({ q, i }))
      .filter(({ q, i }) => {
        if (state.reviewFilter === 'all') return true;
        if (state.reviewFilter === 'flagged') return Boolean(state.flagged[i]);
        const chosen = state.answers[i];
        return chosen === null || chosen === undefined || !q.options?.[chosen]?.isCorrect;
      });

    panel.innerHTML = `
      <div class="fg-glass rounded-2xl p-4 sm:p-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/50 dark:border-slate-700/40">
          <div>
            <h2 class="text-base sm:text-lg font-bold tracking-tight">
              ${state.autoSubmitted ? 'Tiempo agotado · Informe Final del Examen' : 'Informe Final del Examen'}
            </h2>
            <p class="text-xs opacity-75">
              Calificación: <span class="font-mono font-semibold">${res.penaltyMode ? '+1 / -0.25 / 0' : '+1 / 0'}</span>
              · Tiempo: <span class="font-mono font-semibold">${formatClock(res.elapsedSeconds)}</span>
              · Promedio: <span class="font-mono font-semibold">${formatAvgSeconds(res.avgSecPerQuestion)} / preg</span>
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="sim-btn-view-history"
              class="fg-pill px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--geo-accent-border,rgba(56,189,248,0.6))] transition">
              <i data-lucide="line-chart" class="w-3.5 h-3.5"></i>
              <span>Ver historial</span>
            </button>
            <button type="button" id="sim-btn-new"
              class="px-4 py-2 rounded-xl bg-[var(--geo-accent,#0ea5e9)] hover:brightness-110 text-[var(--geo-accent-contrast,#ffffff)] text-xs font-semibold inline-flex items-center gap-1.5 transition">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
              <span>Nuevo examen</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">Puntaje</div>
            <div class="text-lg font-bold font-mono text-[var(--geo-accent,#0284c7)]">${formatScoreNumber(res.score)} / ${res.total}</div>
            <div class="text-[10.5px] font-mono opacity-70">${res.scorePct}%</div>
          </div>
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">Aciertos</div>
            <div class="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">${res.correct}</div>
          </div>
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">Errores</div>
            <div class="text-lg font-bold font-mono text-rose-600 dark:text-rose-400">${res.incorrect}</div>
          </div>
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">En blanco</div>
            <div class="text-lg font-bold font-mono text-amber-600 dark:text-amber-400">${res.blank}</div>
          </div>
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">Tiempo</div>
            <div class="text-lg font-bold font-mono">${formatClock(res.elapsedSeconds)}</div>
          </div>
          <div class="fg-glass rounded-xl p-3 text-center">
            <div class="text-[11px] opacity-65">Prom. / preg</div>
            <div class="text-lg font-bold font-mono">${formatAvgSeconds(res.avgSecPerQuestion)}</div>
          </div>
        </div>

        <div class="space-y-2">
          <div class="text-[11px] font-bold uppercase tracking-wider opacity-65">Desglose por Materia</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">${courseRowsHtml}</div>
        </div>

        <div class="space-y-2">
          <div class="text-[11px] font-bold uppercase tracking-wider opacity-65">Desglose por Tema (ordenado de menor a mayor acierto)</div>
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
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="fg-glass inline-flex flex-wrap items-center gap-1 p-1 rounded-xl">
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
            Errores y en blanco (${res.incorrect + res.blank})
          </button>
          ${
            flaggedTotal > 0
              ? `<button type="button" data-sim-filter="flagged"
                  class="fg-pill px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    state.reviewFilter === 'flagged' ? 'bg-amber-500 text-white' : 'opacity-75 hover:opacity-100'
                  }">
                  Marcadas (${flaggedTotal})
                </button>`
              : ''
          }
        </div>
      </div>

      <div id="sim-review-list" class="space-y-3"></div>
    `;

    const reviewList = panel.querySelector('#sim-review-list');
    if (!visibleIndices.length) {
      const empty = document.createElement('div');
      empty.className = 'fg-glass rounded-2xl p-6 text-center text-xs sm:text-sm opacity-75';
      empty.textContent = 'No hay preguntas en este filtro de revisión.';
      reviewList.appendChild(empty);
    } else {
      visibleIndices.forEach(({ q, i }) => {
        const chosenIdx = state.answers[i];
        const chosenOpt = chosenIdx !== null && chosenIdx !== undefined ? q.options?.[chosenIdx] : null;
        const correctOpt = q.options?.find((o) => o.isCorrect);
        const isCorrect = Boolean(chosenOpt && chosenOpt.isCorrect);
        const isBlank = !chosenOpt;
        const wasFlagged = Boolean(state.flagged[i]);

        const statusBadge = isCorrect
          ? '<span class="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">Correcta</span>'
          : isBlank
          ? '<span class="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400">En blanco</span>'
          : '<span class="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-400">Incorrecta</span>';

        const hasSteps = Array.isArray(q.steps) && q.steps.length > 0;
        const hasResolution = hasSteps || Boolean(q.hint);
        const isExpanded = Boolean(state.expandedSteps[i]);
        const can3D = Boolean(
          q.supports3D !== false && q.graphKey && GeoApp.motor3d && typeof GeoApp.motor3d.syncFromExercise === 'function'
        );
        const courseLabel = q.courseName || window.APP_COURSES?.[q.courseId || 'geometria']?.name || 'Geometría';

        const card = document.createElement('div');
        card.className = 'fg-glass rounded-2xl p-4 sm:p-5 space-y-3';
        card.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-xs font-bold opacity-70">#${i + 1}</span>
              ${statusBadge}
              ${wasFlagged ? '<span class="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400">Marcada</span>' : ''}
              <span class="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-[var(--geo-accent-soft,rgba(14,165,233,0.15))] text-[var(--geo-accent,#0284c7)]">${escHtml(courseLabel)}</span>
              <span class="px-2 py-0.5 rounded-lg text-[11px] bg-slate-200/60 dark:bg-slate-800/70">${escHtml(q.topic || 'General')}</span>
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

    if (!globalListenersBound) {
      globalListenersBound = true;

      GeoApp.on?.('layoutChange', (layout) => {
        if (!layout || state.phase !== 'active') return;
        if (layout.activeTab === 'notebook' && state.draftInNotebook) {
          // Mantener el examen y cronómetro activos mientras usa el cuaderno borrador
          return;
        }
        if (layout.activeTab !== 'exercises') {
          if (!state.paused) pause();
        } else {
          state.draftInNotebook = false;
          const btnSim = document.getElementById('ex-subtab-simulacro');
          const simPanel = document.getElementById('ex-simulacro-panel');
          const isSimSubtab =
            btnSim?.getAttribute('aria-selected') === 'true' ||
            Boolean(simPanel && !simPanel.classList.contains('hidden'));
          if (isSimSubtab) {
            if (state.paused) {
              resumeIfPaused();
            } else {
              syncTimerFromClock();
              updateTimerDisplay();
            }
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
  }

  GeoApp.simulacro = {
    init,
    reset,
    pause,
    resumeIfPaused,
    isRunning,
    _buildQuestionBatch: buildQuestionBatch,
    _computeResults: computeResults,
    _computeCourseSplit: computeCourseSplit,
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
