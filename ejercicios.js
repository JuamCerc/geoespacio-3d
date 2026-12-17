/* ============================================================================
 * ejercicios.js — GeoEspacio 3D
 * Banco de 15 ejercicios paramétricos interactivos (con sincronización 3D y
 * barra integrada en el cuaderno) y Formulario KaTeX filtrable con salto 3D.
 * ============================================================================ */

(function () {
  const GeoApp = window.GeoApp;
  if (!GeoApp) return;

  const fmt = GeoApp.fmt;
  const FALLBACK_PARAMS = { a: 3.0, a2: 1.5, r: 1.8, r2: 0.9, h: 3.2, hCap: 1.2, n: 4, tilt: 0 };

  function getDefaultParams() {
    return (GeoApp.motor3d && GeoApp.motor3d.DEFAULT_PARAMS) || FALLBACK_PARAMS;
  }

  function calcSolidMetrics(type, params) {
    if (GeoApp.motor3d && typeof GeoApp.motor3d.calculateSolidMetrics === 'function') {
      return GeoApp.motor3d.calculateSolidMetrics(type, params);
    }
    const { a, h, n } = params;
    const sides = Math.max(3, Math.round(n || 4));
    const apBase = a / (2 * Math.tan(Math.PI / sides));
    const AB = (sides * a * apBase) / 2;
    if (type === 'pyramid') return { V: (AB * h) / 3 };
    return { V: AB * h };
  }

  /* ==================== CONEXIÓN CON BANCO DE PROBLEMAS Y KATEX ==================== */

  const bank = GeoApp.problemBank || {};
  const PROBLEM_TOPICS = Array.isArray(bank.TOPICS) ? bank.TOPICS : [];
  const LEVEL_META = bank.LEVELS || {
    esencial: { label: 'Básico', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
    intermedio: { label: 'Intermedio PUCP', cls: 'bg-sky-500/15 text-sky-600 dark:text-sky-400' },
    avanzado: { label: 'Avanzado PUCP', cls: 'bg-violet-500/15 text-violet-600 dark:text-violet-400' },
    deco: { label: 'DECO / Aplicado', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  };
  const ENGINE = bank.ENGINE || {};
  const PROBLEM_TEMPLATES = Array.isArray(bank.TEMPLATES) ? bank.TEMPLATES : [];

  const pickOne = ENGINE.pickOne || ((arr) => arr[Math.floor(Math.random() * arr.length)]);
  const shuffle =
    ENGINE.shuffle ||
    ((arr) => {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderInlineMath(container, text) {
    if (!container) return;
    const raw = String(text ?? '');
    if (!raw.includes('$')) {
      container.textContent = raw;
      return;
    }

    const parts = raw.split(/\$([^$]+?)\$/g);
    container.innerHTML = '';
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (!part) continue;
      if (i % 2 === 0) {
        container.appendChild(document.createTextNode(part));
      } else {
        const span = document.createElement('span');
        span.className = 'inline-block align-middle';
        if (window.katex && typeof window.katex.renderToString === 'function') {
          span.innerHTML = window.katex.renderToString(part, { throwOnError: false, displayMode: false });
        } else if (typeof GeoApp.renderTex === 'function') {
          GeoApp.renderTex(span, part, false);
        } else {
          span.innerHTML = escapeHtml(part);
        }
        container.appendChild(span);
      }
    }
  }

  function renderTexBlock(el, tex, displayMode = true) {
    if (!el || !tex) return;
    if (window.katex && typeof window.katex.renderToString === 'function') {
      el.innerHTML = window.katex.renderToString(String(tex), {
        throwOnError: false,
        displayMode,
      });
    } else if (typeof GeoApp.renderTex === 'function') {
      GeoApp.renderTex(el, String(tex), displayMode);
    } else {
      el.textContent = String(tex);
    }
  }

  function renderRichResolution(container, prob) {
    if (!container || !prob) return;
    container.innerHTML = '';

    const formulas =
      Array.isArray(prob.formulasUsed) && prob.formulasUsed.length > 0
        ? prob.formulasUsed
        : prob.tex && String(prob.tex).trim()
        ? [{ name: 'Fórmula o propiedad principal', tex: String(prob.tex).trim(), note: '' }]
        : [];

    if (formulas.length > 0) {
      const fBox = document.createElement('div');
      fBox.className =
        'fg-glass rounded-xl p-3 border-l-4 border-amber-400 bg-amber-500/10 space-y-2';

      const fHead = document.createElement('div');
      fHead.className =
        'flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300';
      fHead.textContent = 'Fórmulas y propiedades usadas';
      fBox.appendChild(fHead);

      formulas.forEach((fItem) => {
        if (!fItem || (!fItem.name && !fItem.tex)) return;
        const card = document.createElement('div');
        card.className =
          'rounded-lg bg-white/55 dark:bg-slate-900/55 px-2.5 py-2 space-y-1.5 border border-amber-400/25';

        if (fItem.name) {
          const nameEl = document.createElement('div');
          nameEl.className = 'text-xs font-bold text-slate-800 dark:text-slate-100 break-words';
          nameEl.textContent = String(fItem.name);
          card.appendChild(nameEl);
        }

        if (fItem.tex) {
          const texEl = document.createElement('div');
          texEl.className = 'overflow-x-auto text-center py-0.5';
          renderTexBlock(texEl, fItem.tex, true);
          card.appendChild(texEl);
        }

        if (fItem.note && String(fItem.note).trim()) {
          const noteEl = document.createElement('div');
          noteEl.className = 'text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 break-words';
          renderInlineMath(noteEl, String(fItem.note));
          card.appendChild(noteEl);
        }

        fBox.appendChild(card);
      });

      container.appendChild(fBox);
    }

    const hasSteps = Array.isArray(prob.steps) && prob.steps.length > 0;
    if (hasSteps) {
      const stepsWrap = document.createElement('div');
      stepsWrap.className = 'space-y-2';

      const sHead = document.createElement('div');
      sHead.className = 'text-[11px] font-bold uppercase tracking-wider opacity-70';
      sHead.textContent = 'Desarrollo paso a paso';
      stepsWrap.appendChild(sHead);

      prob.steps.forEach((step, idx) => {
        const row = document.createElement('div');
        row.className = 'fg-glass rounded-xl p-2.5 space-y-1.5';

        const topRow = document.createElement('div');
        topRow.className = 'flex flex-wrap items-center gap-2';

        const badge = document.createElement('span');
        badge.className =
          'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300 shrink-0';
        badge.textContent = `Paso ${idx + 1}`;
        topRow.appendChild(badge);

        if (step && step.title) {
          const titleEl = document.createElement('span');
          titleEl.className = 'text-xs font-semibold break-words';
          renderInlineMath(titleEl, String(step.title));
          topRow.appendChild(titleEl);
        }
        row.appendChild(topRow);

        if (step && step.text) {
          const txt = document.createElement('div');
          txt.className = 'text-xs leading-relaxed break-words';
          renderInlineMath(txt, String(step.text));
          row.appendChild(txt);
        }

        if (step && step.tex) {
          const texBox = document.createElement('div');
          texBox.className = 'overflow-x-auto text-center py-0.5';
          renderTexBlock(texBox, step.tex, true);
          row.appendChild(texBox);
        }

        stepsWrap.appendChild(row);
      });

      container.appendChild(stepsWrap);
    } else if (prob.hint) {
      const hintEl = document.createElement('div');
      hintEl.className = 'fg-glass rounded-xl p-2.5 text-xs leading-relaxed break-words';
      renderInlineMath(hintEl, String(prob.hint));
      container.appendChild(hintEl);
    }

    if (prob.tip && String(prob.tip).trim()) {
      const tipBox = document.createElement('div');
      tipBox.className =
        'rounded-xl p-2.5 border border-cyan-400/35 bg-cyan-500/10 space-y-1';

      const tipHead = document.createElement('div');
      tipHead.className =
        'text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300';
      tipHead.textContent = 'Tip PUCP · Clave para no fallar';
      tipBox.appendChild(tipHead);

      const tipBody = document.createElement('div');
      tipBody.className = 'text-xs leading-relaxed break-words';
      renderInlineMath(tipBody, String(prob.tip));
      tipBox.appendChild(tipBody);

      container.appendChild(tipBox);
    }
  }

  let nextProblemUid = 1;

  function generateProblem(topic = 'todos', level = 'todos', forcedTplId = null, opts = {}) {
    const tNorm = String(topic || 'todos').toLowerCase();
    const lNorm = String(level || 'todos').toLowerCase();
    const excludeTplId = opts?.excludeTplId || null;
    const preferredLevel = opts?.preferredLevel || null;

    let forcedTpl = null;
    let fallbackCandidates = null;
    if (forcedTplId) {
      const exact = PROBLEM_TEMPLATES.find((t) => t.tplId === forcedTplId);
      forcedTpl = exact || null;
    }

    if (!forcedTpl && typeof bank.pickNextTemplate !== 'function') {
      let filtered = PROBLEM_TEMPLATES.filter((t) => {
        const okTopic = tNorm === 'todos' || t.topic.toLowerCase() === tNorm;
        const okLevel = lNorm === 'todos' || t.levels.includes(lNorm);
        return okTopic && okLevel;
      });
      if (!filtered.length && tNorm !== 'todos') {
        filtered = PROBLEM_TEMPLATES.filter((t) => t.topic.toLowerCase() === tNorm);
      }
      if (!filtered.length) filtered = PROBLEM_TEMPLATES;
      fallbackCandidates = filtered;
    }

    const pickCombo = bank.pickFreshCombo || ((tpl) => {
      const targetId = pickOne(tpl.targets || ['main']);
      return {
        targetId,
        key: `${tpl.tplId}|${targetId}`,
      };
    });

    let finalProb = null;
    let chosenTpl = forcedTpl ||
      (typeof bank.pickNextTemplate === 'function'
        ? bank.pickNextTemplate(topic, level, { excludeTplId })
        : pickOne(fallbackCandidates));

    for (let attempt = 0; attempt < 12; attempt++) {
      const tpl = attempt === 0
        ? chosenTpl
        : forcedTpl ||
          (fallbackCandidates
            ? pickOne(fallbackCandidates)
            : bank.pickNextTemplate(topic, level, { excludeTplId }));
      const assignedLevel =
        lNorm !== 'todos' && tpl.levels.includes(lNorm)
          ? lNorm
          : preferredLevel && tpl.levels.includes(preferredLevel)
          ? preferredLevel
          : pickOne(tpl.levels);
      const isDeco = assignedLevel === 'deco';
      const combo = pickCombo(tpl);
      if (attempt === 0) bank.rememberKey?.(combo.key);

      const built = tpl.build({
        level: assignedLevel,
        isDeco,
        targetId: combo.targetId,
      });

      const candidate = {
        id: nextProblemUid,
        tplId: tpl.tplId,
        topic: tpl.topic,
        level: assignedLevel,
        title: built.title || tpl.title,
        graphKey: built.graphKey || tpl.graphKey,
        unit: typeof built.unit === 'string' ? built.unit : tpl.unit,
        tex: built.tex || tpl.tex,
        params: built.params,
        diagram: assignedLevel === 'deco' ? null : built.diagram || null,
        prompt: built.prompt,
        answerNum: built.answerNum,
        answerRaw: built.answerRaw,
        answerLabel: built.answerLabel,
        answerLabelTex: built.answerLabelTex || built.answerLabel,
        options: built.options,
        correctIndex: built.correctIndex,
        hint: built.hint,
        tip: built.tip || '',
        formulasUsed: Array.isArray(built.formulasUsed) ? built.formulasUsed : null,
        steps: Array.isArray(built.steps) ? built.steps : null,
      };

      finalProb = candidate;
      if (typeof ENGINE.validateProblem !== 'function' || ENGINE.validateProblem(candidate)) {
        break;
      }
    }

    nextProblemUid += 1;
    return finalProb;
  }

  const EXERCISES = [];





    /* ==================== ESTADO Y LOTE DE PROBLEMAS ==================== */

    const st = {
    activeEx: null,
    showExInNotebook: false,
    nbExExpanded: false,
    exAnswer: '',
    selectedOptIdx: null,
    exStatus: null, // 'ok' | 'err' | null
    showSteps: false,
    exScore: { ok: 0, total: 0 },
    exTopic: 'todos',
    exLevel: 'todos',
  };


  const dom = {};

  function getFilteredExercises() {
    const tNorm = String(st.exTopic || 'todos').toLowerCase();
    const lNorm = String(st.exLevel || 'todos').toLowerCase();
    return EXERCISES.filter((prob) => {
      if (tNorm !== 'todos' && prob.topic.toLowerCase() !== tNorm) return false;
      if (lNorm !== 'todos' && prob.level.toLowerCase() !== lNorm) return false;
      return true;
    });
  }

  const LEVEL_ROTATION = ['esencial', 'intermedio', 'avanzado', 'deco'];

  function generateVariedBatch({ count = 12, topic = 'todos', level = 'todos' } = {}) {
    const safeCount = Math.max(0, Number(count) || 0);
    const lNorm = String(level || 'todos').toLowerCase();
    bank.resetDeck?.(topic, level);

    const batch = [];
    let lastTplId = null;
    for (let i = 0; i < safeCount; i++) {
      const preferredLevel = lNorm === 'todos' ? LEVEL_ROTATION[i % LEVEL_ROTATION.length] : null;
      const prob = generateProblem(topic, level, null, {
        excludeTplId: lastTplId,
        preferredLevel,
      });
      if (prob) {
        batch.push(prob);
        lastTplId = prob.tplId;
      }
    }
    return batch;
  }

  function generateBatch(count = 12, topic = st.exTopic, level = st.exLevel) {
    const batch = generateVariedBatch({ count, topic, level });
    EXERCISES.splice(0, EXERCISES.length, ...batch);
    return batch;
  }

  /* ==================== LÓGICA DE SINCRONIZACIÓN 3D ==================== */

  function syncExerciseTo3D(inst) {
    if (!inst || !inst.graphKey) return;
    if (!GeoApp.motor3d || typeof GeoApp.motor3d.syncFromExercise !== 'function') return;
    GeoApp.motor3d.syncFromExercise({
      graphKey: inst.graphKey,
      sceneMode: 'base',
      params: inst.params,
      title: inst.title,
      symbolic: false,
      preferSymbolic: false,
    });
  }



  function selectExercise(item, shouldSync = false) {
    const inst = item && Array.isArray(item.options) ? item : generateProblem(st.exTopic, st.exLevel);
    st.activeEx = inst;
    st.exAnswer = '';
    st.selectedOptIdx = null;
    st.exStatus = null;
    st.showSteps = false;
    if (shouldSync) syncExerciseTo3D(inst);
    renderExercisesUI();
    renderNotebookExBar();
  }

  function answerOption(idx) {
    if (!st.activeEx || !st.activeEx.options[idx]) return;
    if (st.exStatus !== null) return;
    const chosen = st.activeEx.options[idx];
    st.selectedOptIdx = idx;
    st.exAnswer = chosen.raw;
    st.exStatus = chosen.isCorrect ? 'ok' : 'err';
    st.exScore.total += 1;
    if (chosen.isCorrect) st.exScore.ok += 1;
    renderExercisesUI();
    renderNotebookExBar();
  }

  function normalizeMathString(raw) {
    if (raw === null || raw === undefined) return '';
    let s = String(raw).trim().toLowerCase();
    if (!s) return '';
    s = s.replace(/,/g, '.');
    s = s.replace(/^s\/\s*/i, '');
    s = s.replace(/\s*(?:cm\^2|cm\^3|cm²|cm³|cm2|cm3|cm|dm\^2|dm\^3|dm²|dm³|dm2|dm3|dm|m\^2|m\^3|m²|m³|m2|m3|m|u\^2|u\^3|u²|u³|u2|u3|u|°)\s*$/i, '');
    s = s.replace(/(?:sqrt|ra[ií]z)\s*\(/g, '√(');
    s = s.replace(/(?:sqrt|ra[ií]z)\s+(\d+(?:\.\d+)?)/g, '√$1');
    s = s.replace(/(?<![a-z])pi(?![a-z])/g, 'π');
    return s.replace(/\s+/g, '');
  }

  function parseStrictMathAnswer(raw) {
    const s = normalizeMathString(raw);
    if (!s || !/^[0-9.+\-*/()π√]+$/.test(s)) return null;

    let pos = 0;
    const len = s.length;

    function parseNumber() {
      const start = pos;
      let dots = 0;
      while (pos < len && ((s[pos] >= '0' && s[pos] <= '9') || s[pos] === '.')) {
        if (s[pos] === '.') dots += 1;
        pos += 1;
      }
      if (pos === start || dots > 1) return null;
      const str = s.slice(start, pos);
      if (str === '.') return null;
      const num = Number(str);
      return Number.isFinite(num) ? num : null;
    }

    function parsePrimary() {
      if (pos >= len) return null;
      const ch = s[pos];
      if ((ch >= '0' && ch <= '9') || ch === '.') {
        return parseNumber();
      }
      if (ch === 'π') {
        pos += 1;
        return Math.PI;
      }
      if (ch === '√') {
        pos += 1;
        if (pos >= len) return null;
        let inner;
        if (s[pos] === '(') {
          pos += 1;
          inner = parseExpr();
          if (inner === null || pos >= len || s[pos] !== ')') return null;
          pos += 1;
        } else {
          inner = parseNumber();
        }
        if (inner === null || inner < 0) return null;
        return Math.sqrt(inner);
      }
      if (ch === '(') {
        pos += 1;
        const val = parseExpr();
        if (val === null || pos >= len || s[pos] !== ')') return null;
        pos += 1;
        return val;
      }
      return null;
    }

    function parseUnary() {
      if (pos < len && (s[pos] === '+' || s[pos] === '-')) {
        const sign = s[pos] === '-' ? -1 : 1;
        pos += 1;
        const val = parseUnary();
        return val === null ? null : sign * val;
      }
      return parsePrimary();
    }

    function parseTerm() {
      let left = parseUnary();
      if (left === null) return null;
      while (pos < len) {
        const ch = s[pos];
        if (ch === '*' || ch === '/') {
          pos += 1;
          const right = parseUnary();
          if (right === null) return null;
          if (ch === '/') {
            if (right === 0) return null;
            left = left / right;
          } else {
            left = left * right;
          }
        } else if (ch === '(' || ch === 'π' || ch === '√' || (ch >= '0' && ch <= '9')) {
          const right = parseUnary();
          if (right === null) return null;
          left = left * right;
        } else {
          break;
        }
      }
      return left;
    }

    function parseExpr() {
      let left = parseTerm();
      if (left === null) return null;
      while (pos < len && (s[pos] === '+' || s[pos] === '-')) {
        const op = s[pos];
        pos += 1;
        const right = parseTerm();
        if (right === null) return null;
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    const result = parseExpr();
    if (result === null || pos !== len || !Number.isFinite(result)) return null;
    return result;
  }

  function checkExercise() {
    if (!st.activeEx || st.exStatus !== null) return;
    const raw = String(st.exAnswer || '').trim();
    if (!raw) return;

    const clean = normalizeMathString(raw);
    const targetRaw = normalizeMathString(st.activeEx.answerRaw || '');
    const targetLabel = normalizeMathString(st.activeEx.answerLabel || '');
    let ok = Boolean(clean) && (clean === targetRaw || clean === targetLabel);

    if (!ok) {
      const numVal = parseStrictMathAnswer(raw);
      if (numVal !== null && Number.isFinite(numVal) && Number.isFinite(st.activeEx.answerNum)) {
        const tol = Math.min(0.05, Math.max(0.005, Math.abs(st.activeEx.answerNum) * 0.015));
        ok = Math.abs(numVal - st.activeEx.answerNum) <= tol;
      }
    }

    st.exStatus = ok ? 'ok' : 'err';
    st.exScore.total += 1;
    if (ok) st.exScore.ok += 1;
    renderExercisesUI();
    renderNotebookExBar();
  }

  function isCurrentCourse3D() {
    const id = window.activeCourseId || 'geometria';
    const course = window.APP_COURSES && window.APP_COURSES[id];
    return !course || course.supports3D !== false;
  }

  function solveInNotebook() {
    if (!st.activeEx) return;
    const use3D = isCurrentCourse3D();
    if (use3D) {
      syncExerciseTo3D(st.activeEx);
    }
    st.showExInNotebook = true;
    GeoApp.setNotebookExpanded(!use3D);
    GeoApp.setTab('notebook');
    renderNotebookExBar();
  }

  function setAnswer(val, source) {
    st.exAnswer = val;
    if (source !== 'tab' && dom.exInput) dom.exInput.value = val;
    if (source !== 'nb' && dom.nbExInput) dom.nbExInput.value = val;
  }

  /* ==================== RENDERIZADO DE EJERCICIOS ==================== */

  let nbExCardPos = null;

  function renderNotebookExBar() {
    if (!dom.nbExBar || !st.activeEx) return;
    const show = Boolean(st.showExInNotebook);
    dom.nbExBar.classList.toggle('hidden', !show);
    dom.nbExBar.classList.toggle('flex', show);
    if (!show) return;

    const bar = dom.nbExBar;
    const host = bar.parentElement;

    if (!bar.dataset.nbGlassReady) {
      bar.dataset.nbGlassReady = '1';
      bar.classList.add('nb-ex-shell', 'flex-col', 'gap-2');
      bar.style.userSelect = 'none';

      const miniPill = document.createElement('div');
      miniPill.dataset.nbExPill = '1';
      Object.assign(miniPill.style, {
        display: 'none',
        alignItems: 'center',
        gap: '6px',
        height: '100%',
        fontSize: '12px',
        fontWeight: '600',
        lineHeight: '1',
        whiteSpace: 'nowrap',
        cursor: 'grab',
        touchAction: 'none',
      });
      miniPill.innerHTML =
        '<svg class="w-3.5 h-3.5 text-sky-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg><span>Problema</span>';

      const header = document.createElement('div');
      header.id = 'nb-ex-top-row';
      header.className = 'flex items-center justify-between gap-2 w-full min-w-0';
      header.style.cursor = 'grab';
      header.style.touchAction = 'none';

      const lead = document.createElement('div');
      lead.id = 'nb-ex-lead';
      lead.className = 'flex items-center gap-2 min-w-0';
      if (dom.nbExNum) {
        dom.nbExNum.className =
          'px-1.5 py-0.5 rounded-md text-[11px] font-mono font-bold bg-sky-500/15 text-sky-600 dark:text-sky-300 shrink-0';
        lead.appendChild(dom.nbExNum);
      }

      const actions = document.createElement('div');
      actions.id = 'nb-ex-actions';
      actions.className = 'flex items-center gap-1 shrink-0';

      const btnMin = document.createElement('button');
      btnMin.type = 'button';
      btnMin.id = 'btn-nb-ex-toggle';
      btnMin.textContent = '−';
      btnMin.title = 'Minimizar a píldora';
      Object.assign(btnMin.style, {
        width: '20px',
        height: '20px',
        borderRadius: '9999px',
        background: 'rgba(148,163,184,0.2)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: '700',
        fontSize: '13px',
        lineHeight: '1',
      });
      btnMin.addEventListener('pointerdown', (e) => e.stopPropagation());
      btnMin.addEventListener('click', (e) => {
        e.stopPropagation();
        st.nbExExpanded = false;
        renderNotebookExBar();
      });

      if (dom.btnNbNextEx) {
        dom.btnNbNextEx.className = 'p-1 rounded-full hover:bg-slate-500/15 shrink-0 transition';
        dom.btnNbNextEx.addEventListener('pointerdown', (e) => e.stopPropagation());
        actions.appendChild(dom.btnNbNextEx);
      }
      actions.appendChild(btnMin);
      if (dom.btnNbCloseEx) {
        dom.btnNbCloseEx.className = 'p-1 rounded-full hover:bg-rose-500/15 hover:text-rose-500 shrink-0 transition';
        dom.btnNbCloseEx.addEventListener('pointerdown', (e) => e.stopPropagation());
        actions.appendChild(dom.btnNbCloseEx);
      }
      header.append(lead, actions);

      const promptWrap = document.createElement('div');
      promptWrap.className = 'w-full min-w-0';
      if (dom.nbExPrompt) {
        dom.nbExPrompt.className = 'block text-xs text-slate-700 dark:text-slate-200 whitespace-normal leading-relaxed select-none';
        promptWrap.appendChild(dom.nbExPrompt);
      }

      const answerRow = document.createElement('div');
      answerRow.className = 'flex flex-wrap items-center gap-1.5 w-full pt-1';
      if (dom.nbExInput) {
        dom.nbExInput.className =
          'w-24 px-2 py-1 rounded-lg text-xs bg-white/70 dark:bg-slate-950/60 border border-slate-300/60 dark:border-slate-700/70 outline-none focus:border-sky-400 transition';
        dom.nbExInput.addEventListener('pointerdown', (e) => e.stopPropagation());
        answerRow.appendChild(dom.nbExInput);
      }
      if (dom.btnNbCheckEx) {
        dom.btnNbCheckEx.className =
          'px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sky-500/90 hover:bg-sky-500 text-white transition shrink-0';
        dom.btnNbCheckEx.addEventListener('pointerdown', (e) => e.stopPropagation());
        answerRow.appendChild(dom.btnNbCheckEx);
      }
      if (dom.nbExStatus) {
        dom.nbExStatus.className = 'text-xs font-bold shrink-0 hidden';
        answerRow.appendChild(dom.nbExStatus);
      }

      const details = document.createElement('div');
      details.id = 'nb-ex-details';
      details.className = 'flex flex-col gap-2 pt-2 border-t border-slate-200/50 dark:border-slate-700/40 w-full';
      details.innerHTML = `
        <div id="nb-ex-diagram" class="hidden max-w-[260px] mx-auto w-full"></div>
        <div id="nb-ex-options" class="grid grid-cols-2 sm:grid-cols-4 gap-1.5"></div>
        <p id="nb-ex-hint" class="hidden text-[11px] leading-relaxed px-2.5 py-1.5 rounded-xl"></p>
      `;

      const expandedWrap = document.createElement('div');
      expandedWrap.dataset.nbExExpandedWrap = '1';
      expandedWrap.className = 'flex flex-col gap-2 w-full';
      expandedWrap.append(header, promptWrap, answerRow, details);

      bar.replaceChildren(miniPill, expandedWrap);

      // Arrastre fluido (ratón, dedo, lápiz) con clamping seguro
      const MARGIN = 10;

      const clampBarPos = (rawL, rawT) => {
        if (!host) return { left: MARGIN, top: MARGIN };
        const hRect = host.getBoundingClientRect();
        const bW = bar.offsetWidth || (st.nbExExpanded ? 240 : 104);
        const bH = bar.offsetHeight || (st.nbExExpanded ? 160 : 34);
        const minL = MARGIN;
        const maxL = Math.max(minL, hRect.width - bW - MARGIN);
        const minT = MARGIN;
        const maxT = Math.max(minT, hRect.height - bH - MARGIN);
        const safeL = Number.isFinite(rawL) ? rawL : minL;
        const safeT = Number.isFinite(rawT) ? rawT : minT;
        return {
          left: Math.max(minL, Math.min(maxL, safeL)),
          top: Math.max(minT, Math.min(maxT, safeT)),
        };
      };

      bar._clampNbExPos = () => {
        if (!nbExCardPos || bar.classList.contains('hidden')) return;
        const hRect = host ? host.getBoundingClientRect() : null;
        if (!hRect || !hRect.width || !hRect.height) return;
        const clamped = clampBarPos(nbExCardPos.left, nbExCardPos.top);
        nbExCardPos = clamped;
        bar.style.left = `${clamped.left.toFixed(1)}px`;
        bar.style.top = `${clamped.top.toFixed(1)}px`;
        bar.style.bottom = 'auto';
        bar.style.right = 'auto';
        bar.style.transform = 'none';
      };

      miniPill.addEventListener('click', (e) => {
        e.stopPropagation();
        st.nbExExpanded = true;
        renderNotebookExBar();
      });

      const dragCtrl = GeoApp.enableSmoothDrag(bar, {
        threshold: 5,
        margin: MARGIN,
        getContainer: () => host,
        onCommit: (left, top) => {
          nbExCardPos = { left, top };
        },
      });

      if (typeof ResizeObserver !== 'undefined' && host) {
        const ro = new ResizeObserver(() => {
          const rect = host.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          if (!dragCtrl.isDragging()) bar._clampNbExPos();
        });
        ro.observe(host);
        ro.observe(bar);
      }

      ['pointerdown', 'pointerup', 'click', 'wheel'].forEach((ev) => {
        bar.addEventListener(ev, (e) => e.stopPropagation());
      });

      dom.nbExMiniPill = miniPill;
      dom.nbExExpandedWrap = expandedWrap;
      dom.nbExTopRow = header;
      dom.nbExLead = lead;
      dom.btnNbExToggle = btnMin;
      dom.nbExDetails = details;
      dom.nbExDiagram = details.querySelector('#nb-ex-diagram');
      dom.nbExOptions = details.querySelector('#nb-ex-options');
      dom.nbExHint = details.querySelector('#nb-ex-hint');
    }

    const prob = st.activeEx;
    const expanded = Boolean(st.nbExExpanded);
    const prevExpanded = bar.dataset.nbExPrevExp;
    const toggledState = prevExpanded !== undefined && prevExpanded !== String(expanded);
    bar.dataset.nbExPrevExp = String(expanded);

    bar.classList.toggle('is-minimized', !expanded);
    bar.classList.toggle('is-expanded', expanded);
    if (dom.nbExMiniPill) dom.nbExMiniPill.style.display = expanded ? 'none' : 'inline-flex';
    if (dom.nbExExpandedWrap) dom.nbExExpandedWrap.style.display = expanded ? 'flex' : 'none';

    if (nbExCardPos) {
      if (typeof bar._clampNbExPos === 'function') bar._clampNbExPos();
    } else {
      const tb = host ? host.querySelector('#nb-toolbar-wrap') : null;
      const tbBottom = tb && tb.dataset.dock === 'top' ? tb.offsetTop + tb.offsetHeight + 10 : 58;
      const initLeft = tb && tb.dataset.dock === 'left' ? Math.max(72, tb.offsetLeft + tb.offsetWidth + 12) : 12;
      bar.style.left = `${initLeft}px`;
      bar.style.top = `${Math.max(12, tbBottom)}px`;
      bar.style.bottom = 'auto';
      bar.style.right = 'auto';
      bar.style.transform = 'none';
    }

    if (toggledState) {
      const animEl = expanded ? dom.nbExExpandedWrap : dom.nbExMiniPill;
      if (animEl) {
        animEl.style.transition = 'none';
        animEl.style.opacity = '0.78';
        requestAnimationFrame(() => {
          animEl.style.transition = 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)';
          animEl.style.opacity = '1';
        });
      }
    }

    if (dom.nbExNum) dom.nbExNum.textContent = `#${prob.id}`;
    if (dom.nbExPrompt) {
      renderInlineMath(dom.nbExPrompt, `${prob.title}: ${prob.prompt}`);
    }
    if (dom.nbExInput) {
      const unitStr = typeof prob.unit === 'string' ? prob.unit.trim() : '';
      dom.nbExInput.placeholder = unitStr ? `Respuesta (${unitStr})` : 'Respuesta';
      if (dom.nbExInput.value !== st.exAnswer) dom.nbExInput.value = st.exAnswer;
    }

    if (dom.nbExStatus) {
      if (!st.exStatus) {
        dom.nbExStatus.classList.add('hidden');
      } else {
        dom.nbExStatus.classList.remove('hidden', 'text-emerald-500', 'text-rose-500');
        dom.nbExStatus.classList.add(st.exStatus === 'ok' ? 'text-emerald-500' : 'text-rose-500');
        dom.nbExStatus.textContent = st.exStatus === 'ok' ? '✓' : `✗ (${prob.answerLabel})`;
      }
    }

    if (dom.nbExDiagram) {
      const showNbDiag =
        expanded &&
        Boolean(prob.diagram && prob.level !== 'deco' && GeoApp.problemDiagrams?.has?.(prob.diagram.type));
      if (showNbDiag) {
        if (dom.nbExDiagram.dataset.probId !== String(prob.id)) {
          GeoApp.problemDiagrams.render(dom.nbExDiagram, prob.diagram);
          dom.nbExDiagram.dataset.probId = String(prob.id);
        } else {
          dom.nbExDiagram.classList.remove('hidden');
        }
        dom.nbExDiagram.style.display = '';
      } else {
        dom.nbExDiagram.innerHTML = '';
        delete dom.nbExDiagram.dataset.probId;
        dom.nbExDiagram.classList.add('hidden');
        dom.nbExDiagram.style.display = 'none';
      }
    }

    if (expanded && dom.nbExOptions) {
      dom.nbExOptions.innerHTML = '';
      const answered = st.exStatus !== null;
      prob.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isChosen = st.selectedOptIdx === idx;
        let cls =
          'border-slate-300/50 dark:border-slate-700/60 bg-white/55 dark:bg-slate-900/55 hover:border-sky-400/70 hover:bg-sky-500/10';
        if (answered) {
          if (opt.isCorrect) {
            cls = 'border-emerald-500/80 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold';
          } else if (isChosen) {
            cls = 'border-rose-500/80 bg-rose-500/15 text-rose-700 dark:text-rose-300';
          } else {
            cls = 'border-slate-200/40 dark:border-slate-800/50 opacity-50';
          }
        }
        btn.className = `flex items-center gap-1.5 px-2 py-1.5 rounded-xl border text-left text-[11px] transition ${cls}`;
        const badgeCls =
          answered && opt.isCorrect
            ? 'bg-emerald-500 text-white'
            : answered && isChosen
            ? 'bg-rose-500 text-white'
            : 'bg-slate-200/70 dark:bg-slate-800/80';
        const letterSpan = document.createElement('span');
        letterSpan.className = `w-5 h-5 rounded-md font-mono font-bold text-[10px] flex items-center justify-center shrink-0 ${badgeCls}`;
        letterSpan.textContent = opt.letter;
        const labelSpan = document.createElement('span');
        labelSpan.className = 'leading-snug break-words';
        renderInlineMath(labelSpan, opt.labelTex || opt.label);
        btn.append(letterSpan, labelSpan);
        btn.addEventListener('click', () => answerOption(idx));
        dom.nbExOptions.appendChild(btn);
      });
    }

    if (dom.nbExHint) {
      const hasSteps = Array.isArray(prob.steps) && prob.steps.length > 0;
      const showHint = expanded && (Boolean(st.exStatus) || st.showSteps) && (hasSteps || Boolean(prob.hint));
      dom.nbExHint.classList.toggle('hidden', !showHint);
      if (showHint) {
        dom.nbExHint.className = 'text-[11px] leading-relaxed rounded-xl space-y-2';
        renderRichResolution(dom.nbExHint, prob);
      }
    }
  }

  /* ==================== ESTILOS LIQUID GLASS ENCAPSULADOS ==================== */

  function injectExerciseLiquidGlassStyles() {
    if (document.getElementById('geo-ex-liquid-glass-styles')) return;
    const style = document.createElement('style');
    style.id = 'geo-ex-liquid-glass-styles';
    style.textContent = `
      #view-exercises {
        --ex-glass-bg: var(--geo-glass-bg, rgba(255, 255, 255, 0.56));
        --ex-glass-bg-elevated: var(--geo-glass-bg-elevated, rgba(255, 255, 255, 0.74));
        --ex-glass-bg-subtle: var(--geo-glass-bg-subtle, rgba(248, 250, 252, 0.48));
        --ex-glass-border: var(--geo-glass-border, rgba(15, 23, 42, 0.10));
        --ex-glass-border-strong: var(--geo-glass-border-strong, rgba(15, 23, 42, 0.18));
        --ex-glass-specular: var(--geo-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.78));
        --ex-glass-shadow: var(--geo-glass-shadow, 0 12px 32px -14px rgba(15, 23, 42, 0.14), 0 2px 8px -2px rgba(15, 23, 42, 0.06));
        --ex-text: var(--geo-text, #0f172a);
        --ex-text-muted: var(--geo-text-muted, rgba(15, 23, 42, 0.65));
        --ex-accent: var(--geo-accent, #0284c7);
        --ex-accent-soft: var(--geo-accent-soft, rgba(2, 132, 199, 0.13));
        --ex-accent-border: var(--geo-accent-border, rgba(2, 132, 199, 0.38));
        --ex-accent-contrast: var(--geo-accent-contrast, #ffffff);
      }

      .dark #view-exercises {
        --ex-glass-bg: var(--geo-glass-bg, rgba(15, 23, 42, 0.50));
        --ex-glass-bg-elevated: var(--geo-glass-bg-elevated, rgba(30, 41, 59, 0.66));
        --ex-glass-bg-subtle: var(--geo-glass-bg-subtle, rgba(15, 23, 42, 0.38));
        --ex-glass-border: var(--geo-glass-border, rgba(255, 255, 255, 0.11));
        --ex-glass-border-strong: var(--geo-glass-border-strong, rgba(255, 255, 255, 0.20));
        --ex-glass-specular: var(--geo-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.16));
        --ex-glass-shadow: var(--geo-glass-shadow, 0 16px 38px -14px rgba(0, 0, 0, 0.55), 0 4px 12px -4px rgba(0, 0, 0, 0.32));
        --ex-text: var(--geo-text, #f8fafc);
        --ex-text-muted: var(--geo-text-muted, rgba(226, 232, 240, 0.68));
        --ex-accent: var(--geo-accent, #38bdf8);
        --ex-accent-soft: var(--geo-accent-soft, rgba(56, 189, 248, 0.16));
        --ex-accent-border: var(--geo-accent-border, rgba(56, 189, 248, 0.42));
        --ex-accent-contrast: var(--geo-accent-contrast, #082f49);
      }

      #view-exercises .ex-glass-surface {
        background: var(--ex-glass-bg, rgba(255, 255, 255, 0.56));
        backdrop-filter: blur(18px) saturate(145%);
        -webkit-backdrop-filter: blur(18px) saturate(145%);
        border: 1px solid var(--ex-glass-border, rgba(15, 23, 42, 0.10));
        box-shadow: var(--ex-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.78)), var(--ex-glass-shadow, 0 12px 32px -14px rgba(15, 23, 42, 0.14));
      }

      #view-exercises .ex-segmented {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
        padding: 4px;
        border-radius: 16px;
        background: var(--ex-glass-bg, rgba(255, 255, 255, 0.56));
        backdrop-filter: blur(18px) saturate(145%);
        -webkit-backdrop-filter: blur(18px) saturate(145%);
        border: 1px solid var(--ex-glass-border, rgba(15, 23, 42, 0.10));
        box-shadow: var(--ex-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.78)), var(--ex-glass-shadow, 0 12px 32px -14px rgba(15, 23, 42, 0.14));
      }

      #view-exercises .ex-seg-btn {
        min-height: 36px;
        padding: 7px 14px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        border: 1px solid transparent;
        color: var(--ex-text-muted, rgba(15, 23, 42, 0.65));
        background: transparent;
        transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
      }

      #view-exercises .ex-seg-btn:hover {
        color: var(--ex-text, #0f172a);
        background: var(--ex-glass-bg-subtle, rgba(248, 250, 252, 0.48));
      }

      #view-exercises .ex-seg-btn[aria-selected="true"] {
        background: var(--ex-accent-soft, rgba(2, 132, 199, 0.13));
        border-color: var(--ex-accent-border, rgba(2, 132, 199, 0.38));
        color: var(--ex-accent, #0284c7);
        box-shadow: var(--ex-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.78));
      }

      #view-exercises .ex-filter-panel {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        margin-bottom: 14px;
        border-radius: 18px;
      }

      #view-exercises .ex-select,
      #view-exercises .ex-input {
        min-height: 36px;
        border-radius: 12px;
        background: var(--ex-glass-bg-elevated, rgba(255, 255, 255, 0.74));
        border: 1px solid var(--ex-glass-border, rgba(15, 23, 42, 0.10));
        color: var(--ex-text, #0f172a);
        font-size: 12px;
        outline: none;
        transition: border-color 160ms ease, box-shadow 160ms ease;
      }

      #view-exercises .ex-select:focus,
      #view-exercises .ex-input:focus {
        border-color: var(--ex-accent-border, rgba(2, 132, 199, 0.38));
        box-shadow: 0 0 0 2px var(--ex-accent-soft, rgba(2, 132, 199, 0.13));
      }

      #view-exercises .ex-btn-neutral {
        min-height: 36px;
        padding: 6px 12px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: var(--ex-glass-bg-subtle, rgba(248, 250, 252, 0.48));
        border: 1px solid var(--ex-glass-border, rgba(15, 23, 42, 0.10));
        box-shadow: var(--ex-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.78));
        color: var(--ex-text, #0f172a);
        white-space: normal;
        text-align: left;
        transition: background-color 160ms ease, border-color 160ms ease, transform 140ms ease;
      }

      #view-exercises .ex-btn-neutral:hover {
        background: var(--ex-glass-bg-elevated, rgba(255, 255, 255, 0.74));
        border-color: var(--ex-glass-border-strong, rgba(15, 23, 42, 0.18));
      }

      #view-exercises .ex-btn-primary {
        min-height: 36px;
        padding: 6px 14px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        background: var(--ex-accent, #0284c7);
        border: 1px solid var(--ex-accent-border, rgba(2, 132, 199, 0.38));
        color: var(--ex-accent-contrast, #ffffff);
        box-shadow: var(--ex-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.35));
        transition: filter 160ms ease, transform 140ms ease;
      }

      #view-exercises .ex-btn-primary:hover {
        filter: brightness(1.06);
      }

      #view-exercises .ex-neutral-badge {
        display: inline-flex;
        align-items: center;
        padding: 3px 9px;
        border-radius: 9px;
        font-size: 10.5px;
        font-weight: 600;
        background: var(--ex-glass-bg-subtle, rgba(248, 250, 252, 0.48));
        border: 1px solid var(--ex-glass-border, rgba(15, 23, 42, 0.10));
        color: var(--ex-text-muted, rgba(15, 23, 42, 0.65));
      }

      #view-exercises .ex-option-btn {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 42px;
        padding: 10px 14px;
        border-radius: 14px;
        text-align: left;
        font-size: 12px;
        background: var(--ex-glass-bg-subtle, rgba(248, 250, 252, 0.48));
        border: 1px solid var(--ex-glass-border, rgba(15, 23, 42, 0.10));
        box-shadow: var(--ex-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.78));
        color: var(--ex-text, #0f172a);
        white-space: normal;
        overflow-wrap: anywhere;
        transition: background-color 160ms ease, border-color 160ms ease, transform 140ms ease;
      }

      #view-exercises .ex-option-btn:hover {
        background: var(--ex-glass-bg-elevated, rgba(255, 255, 255, 0.74));
        border-color: var(--ex-accent-border, rgba(2, 132, 199, 0.38));
      }

      #view-exercises .ex-option-letter {
        width: 24px;
        height: 24px;
        border-radius: 8px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-weight: 700;
        font-size: 11px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        background: var(--ex-glass-bg-elevated, rgba(255, 255, 255, 0.74));
        border: 1px solid var(--ex-glass-border, rgba(15, 23, 42, 0.10));
      }

      #view-exercises .ex-grid-card {
        cursor: pointer;
        text-align: left;
        padding: 14px;
        border-radius: 18px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        transition: border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
      }

      #view-exercises .ex-grid-card:hover {
        border-color: var(--ex-glass-border-strong, rgba(15, 23, 42, 0.18));
        transform: translateY(-1px);
      }

      #view-exercises .ex-grid-card[data-ex-active="true"] {
        border-color: var(--ex-accent-border, rgba(2, 132, 199, 0.38));
        box-shadow: var(--ex-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.78)), 0 0 0 1px var(--ex-accent-border, rgba(2, 132, 199, 0.38)), var(--ex-glass-shadow, 0 12px 32px -14px rgba(15, 23, 42, 0.14));
      }
    `;
    document.head?.appendChild(style);
  }

    function mountActiveProblemControls() {
    if (!dom.exPrompt || !dom.exPrompt.parentElement) return;
    if (document.getElementById('ex-active-footer')) {
      dom.exDiagramBox = document.getElementById('ex-diagram-box');
      dom.exOptionsBox = document.getElementById('ex-options-box');
      dom.btnExStepsToggle = document.getElementById('btn-ex-steps-toggle');
      dom.exStepsPanel = document.getElementById('ex-steps-panel');
      return;
    }

    let card = dom.exPrompt.parentElement;
    if (
      dom.exBadge &&
      !card.contains(dom.exBadge) &&
      card.parentElement &&
      card.parentElement.contains(dom.exBadge) &&
      !(dom.exercisesGrid && card.parentElement.contains(dom.exercisesGrid))
    ) {
      card = card.parentElement;
    }

    const header = document.createElement('div');
    header.id = 'ex-active-header';
    header.className =
      'flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/50 dark:border-slate-700/40';

    const headLeft = document.createElement('div');
    headLeft.className = 'flex flex-wrap items-center gap-2 min-w-0';
    if (dom.exBadge) {
      dom.exBadge.className = 'ex-neutral-badge shrink-0';
      headLeft.appendChild(dom.exBadge);
    }
    if (dom.exTitle) {
      dom.exTitle.className = 'text-sm sm:text-base font-bold tracking-tight leading-snug break-words';
      headLeft.appendChild(dom.exTitle);
    }

    const scoreBox = document.createElement('div');
    scoreBox.className =
      'ex-neutral-badge gap-1 font-mono shrink-0';
    if (dom.exScoreOk && dom.exScoreTotal) {
      const lbl = document.createElement('span');
      lbl.className = 'opacity-70 mr-0.5';
      lbl.textContent = 'Aciertos';
      dom.exScoreOk.className = 'font-bold text-emerald-600 dark:text-emerald-400';
      const sep = document.createElement('span');
      sep.className = 'opacity-45';
      sep.textContent = '/';
      dom.exScoreTotal.className = 'opacity-80';
      scoreBox.append(lbl, dom.exScoreOk, sep, dom.exScoreTotal);
    }
    header.append(headLeft, scoreBox);

    const body = document.createElement('div');
    body.id = 'ex-active-body';
    body.className = 'flex flex-col gap-3';
    dom.exPrompt.className = 'text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200 break-words';

    const colLeft = document.createElement('div');
    colLeft.id = 'ex-col-left';
    colLeft.className = 'flex flex-col gap-3';

    const diagramBox = document.createElement('div');
    diagramBox.id = 'ex-diagram-box';
    diagramBox.className = 'hidden py-1';
    dom.exDiagramBox = diagramBox;
    colLeft.append(dom.exPrompt, diagramBox);

    const colRight = document.createElement('div');
    colRight.id = 'ex-col-right';
    colRight.className = 'flex flex-col gap-3';

    const optBox = document.createElement('div');
    optBox.id = 'ex-options-box';
    optBox.className = 'grid grid-cols-1 sm:grid-cols-2 gap-2.5';
    dom.exOptionsBox = optBox;

    const footer = document.createElement('div');
    footer.id = 'ex-active-footer';
    footer.className =
      'flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-200/40 dark:border-slate-700/40';

    const leftBtns = document.createElement('div');
    leftBtns.className = 'ex-actions-group grid grid-cols-2 gap-2 w-full';

    if (dom.btnExSolveNb) {
      dom.btnExSolveNb.className = 'ex-btn-neutral col-span-2 justify-center text-center whitespace-nowrap';
      dom.btnExSolveNb.innerHTML =
        '<i data-lucide="pen-tool" class="w-3.5 h-3.5 shrink-0"></i><span>Resolver en Cuaderno + 3D</span>';
      leftBtns.appendChild(dom.btnExSolveNb);
    }

    if (dom.btnExRegen) {
      dom.btnExRegen.className = 'ex-btn-neutral justify-center text-center';
      dom.btnExRegen.innerHTML = '<i data-lucide="refresh-cw" class="w-3.5 h-3.5 shrink-0"></i><span>Nuevo problema</span>';
      leftBtns.appendChild(dom.btnExRegen);
    }

    const btnSteps = document.createElement('button');
    btnSteps.type = 'button';
    btnSteps.id = 'btn-ex-steps-toggle';
    btnSteps.className = 'ex-btn-neutral justify-center text-center';
    btnSteps.innerHTML = '<i data-lucide="list-ordered" class="w-3.5 h-3.5 shrink-0"></i><span>Ver resolución paso a paso</span>';
    btnSteps.addEventListener('click', () => {
      st.showSteps = !st.showSteps;
      renderExercisesUI();
    });
    dom.btnExStepsToggle = btnSteps;
    leftBtns.appendChild(btnSteps);

    const rightCheck = document.createElement('div');
    rightCheck.className = 'ex-answer-group flex flex-wrap items-center gap-2 ml-auto';
    if (dom.exInput) {
      dom.exInput.className = 'ex-input w-32 sm:w-36 px-3 py-1.5';
      rightCheck.appendChild(dom.exInput);
    }
    if (dom.btnExCheck) {
      dom.btnExCheck.className = 'ex-btn-primary shrink-0';
      rightCheck.appendChild(dom.btnExCheck);
    }

    footer.append(leftBtns, rightCheck);
    colRight.append(optBox, footer);
    body.append(colLeft, colRight);

    const stepsPanel = document.createElement('div');
    stepsPanel.id = 'ex-steps-panel';
    stepsPanel.className =
      'hidden rounded-xl px-3.5 py-2.5 text-xs bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700/60 space-y-2';
    dom.exStepsPanel = stepsPanel;

    const nodes = [header, body];
    if (dom.exFeedback) {
      dom.exFeedback.classList.add('rounded-xl', 'px-3', 'py-2', 'text-xs');
      nodes.push(dom.exFeedback);
    }
    nodes.push(stepsPanel);

    if (dom.exercisesGrid && card.contains(dom.exercisesGrid)) {
      const anchor = document.getElementById('ex-filter-bar') || dom.exercisesGrid;
      const wrap = document.createElement('div');
      wrap.id = 'ex-active-card';
      wrap.className = 'ex-glass-surface rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 mb-4';
      wrap.append(...nodes);
      card.insertBefore(wrap, anchor);
    } else {
      card.id = 'ex-active-card';
      card.classList.remove(
        'bg-white',
        'bg-slate-50',
        'dark:bg-slate-900',
        'dark:bg-slate-900/80',
        'border-slate-200',
        'dark:border-slate-800'
      );
      card.classList.add('ex-glass-surface', 'rounded-2xl', 'p-4', 'sm:p-5', 'flex', 'flex-col', 'gap-3.5');
      card.replaceChildren(...nodes);
    }
  }

  function mountExerciseFilterBar() {
    if (!dom.exercisesGrid || document.getElementById('ex-filter-bar')) return;

    const bar = document.createElement('div');
    bar.id = 'ex-filter-bar';
    bar.className = 'ex-glass-surface ex-filter-panel text-xs';

    bar.innerHTML = `
      <div class="flex flex-wrap items-center gap-2 w-full sm:w-auto">
        <select id="ex-filter-topic" aria-label="Filtrar por tema" class="ex-select px-3 py-1.5 w-full sm:w-auto">
          <option value="todos">Tema: Todos</option>
          ${PROBLEM_TOPICS.map((t) => `<option value="${t}">${t}</option>`).join('')}
        </select>
        <select id="ex-filter-level" aria-label="Filtrar por nivel" class="ex-select px-3 py-1.5 w-full sm:w-auto">
          <option value="todos">Nivel: Todos</option>
          <option value="esencial">${LEVEL_META.esencial?.label || 'Básico'}</option>
          <option value="intermedio">${LEVEL_META.intermedio?.label || 'Intermedio PUCP'}</option>
          <option value="avanzado">${LEVEL_META.avanzado?.label || 'Avanzado PUCP'}</option>
          <option value="deco">${LEVEL_META.deco?.label || 'DECO / Aplicado'}</option>
        </select>
      </div>
      <div class="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
        <button type="button" id="btn-ex-gen-deco" class="ex-btn-primary">
          <i data-lucide="refresh-cw" class="w-3.5 h-3.5 shrink-0"></i>
          <span>Regenerar lote</span>
        </button>
        <span id="ex-filter-count" class="ex-neutral-badge font-mono"></span>
      </div>
    `;

    dom.exercisesGrid.parentNode.insertBefore(bar, dom.exercisesGrid);

    dom.exTopicSelect = bar.querySelector('#ex-filter-topic');
    dom.exLevelSelect = bar.querySelector('#ex-filter-level');
    dom.btnGenDeco = bar.querySelector('#btn-ex-gen-deco');
    dom.exFilterCount = bar.querySelector('#ex-filter-count');

    const applyFilters = () => {
      let list = getFilteredExercises();
      if (!list.length) {
        generateBatch(12, st.exTopic, st.exLevel);
        list = getFilteredExercises();
      }
      renderExercisesGrid();
      if (list.length && (!st.activeEx || !list.some((e) => e.id === st.activeEx.id))) {
        selectExercise(list[0], false);
      } else {
        renderExercisesUI();
      }
    };

    dom.exTopicSelect.addEventListener('change', (e) => {
      st.exTopic = e.target.value;
      applyFilters();
    });

    dom.exLevelSelect.addEventListener('change', (e) => {
      st.exLevel = e.target.value;
      applyFilters();
    });

    dom.btnGenDeco.addEventListener('click', () => {
      const batch = generateBatch(12, st.exTopic, st.exLevel);
      renderExercisesGrid();
      if (batch.length) selectExercise(batch[0], false);
    });
  }


  function renderFilterState(count) {
    if (dom.exTopicSelect && dom.exTopicSelect.value !== st.exTopic) {
      dom.exTopicSelect.value = st.exTopic;
    }
    if (dom.exLevelSelect && dom.exLevelSelect.value !== st.exLevel) {
      dom.exLevelSelect.value = st.exLevel;
    }
    if (dom.exFilterCount) {
      dom.exFilterCount.textContent = `${count}/${EXERCISES.length}`;
    }
  }

    function renderExercisesGrid() {
    if (!dom.exercisesGrid) return;
    const list = getFilteredExercises();
    renderFilterState(list.length);
    dom.exercisesGrid.innerHTML = '';

    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'ex-glass-surface col-span-full rounded-2xl text-center text-xs opacity-70 py-6 px-4';
      empty.textContent = 'No hay problemas para ese filtro. Pulsa "Regenerar lote".';
      dom.exercisesGrid.appendChild(empty);
      return;
    }

    for (const prob of list) {
      const active = st.activeEx && st.activeEx.id === prob.id;
      const lvl = LEVEL_META[prob.level] || LEVEL_META.deco;

      const card = document.createElement('div');
      card.role = 'button';
      card.tabIndex = 0;
      card.dataset.exId = String(prob.id);
      card.dataset.exLevel = String(prob.level || 'deco');
      card.dataset.exActive = active ? 'true' : 'false';
      card.className = 'ex-glass-surface ex-grid-card';

      const head = document.createElement('div');
      head.className = 'flex items-center justify-between gap-2 flex-wrap';
      head.innerHTML = `
        <span class="ex-neutral-badge">${lvl.label}</span>
        <span class="font-mono text-[10px] opacity-50">#${prob.id}</span>
      `;

      const title = document.createElement('h4');
      title.className = 'text-xs font-bold leading-snug break-words';
      renderInlineMath(title, prob.title);

      const snippet = document.createElement('p');
      snippet.className = 'text-[11px] opacity-75 leading-relaxed break-words';
      renderInlineMath(snippet, prob.prompt);

      if (isCurrentCourse3D()) {
        const footer = document.createElement('div');
        footer.className = 'flex justify-end pt-1 mt-auto';

        const btnGraph = document.createElement('button');
        btnGraph.type = 'button';
        btnGraph.className = 'ex-btn-neutral !min-h-[32px] !py-1 !px-2.5 text-[11px]';
        btnGraph.innerHTML = '<i data-lucide="compass" class="w-3 h-3 shrink-0"></i><span>Graficar</span>';
        btnGraph.addEventListener('click', (ev) => {
          ev.stopPropagation();
          selectExercise(prob, true);
        });

        footer.appendChild(btnGraph);
        card.append(head, title, snippet, footer);
      } else {
        card.append(head, title, snippet);
      }

      card.addEventListener('click', () => selectExercise(prob, false));
      card.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectExercise(prob, false);
        }
      });

      dom.exercisesGrid.appendChild(card);
    }

    GeoApp.refreshIcons?.();
  }

  function syncActiveGridHighlight() {
    if (!dom.exercisesGrid) return;
    const cards = dom.exercisesGrid.querySelectorAll('[data-ex-id]');
    cards.forEach((card) => {
      const isActive = Boolean(st.activeEx && String(st.activeEx.id) === card.dataset.exId);
      card.dataset.exActive = isActive ? 'true' : 'false';
      if (isActive && st.exStatus) {
        card.dataset.exStatus = st.exStatus;
      } else if (isActive) {
        delete card.dataset.exStatus;
      }
    });
  }

  function renderExercisesUI() {
    if (!st.activeEx) return;
    mountActiveProblemControls();

    const prob = st.activeEx;
    const lvl = LEVEL_META[prob.level] || LEVEL_META.deco;

    if (dom.exBadge) {
      dom.exBadge.className = 'ex-neutral-badge shrink-0';
      dom.exBadge.textContent = `${lvl.label} · #${prob.id}`;
    }
    if (dom.exTitle) renderInlineMath(dom.exTitle, prob.title);
    if (dom.exScoreOk) dom.exScoreOk.textContent = String(st.exScore.ok);
    if (dom.exScoreTotal) dom.exScoreTotal.textContent = String(st.exScore.total);
    if (dom.exPrompt) renderInlineMath(dom.exPrompt, prob.prompt);

    if (dom.exDiagramBox) {
      if (prob.diagram && prob.level !== 'deco' && GeoApp.problemDiagrams?.has?.(prob.diagram.type)) {
        if (dom.exDiagramBox.dataset.probId !== String(prob.id)) {
          GeoApp.problemDiagrams.render(dom.exDiagramBox, prob.diagram);
          dom.exDiagramBox.dataset.probId = String(prob.id);
        } else {
          dom.exDiagramBox.classList.remove('hidden');
        }
        dom.exDiagramBox.style.display = '';
      } else {
        dom.exDiagramBox.innerHTML = '';
        delete dom.exDiagramBox.dataset.probId;
        dom.exDiagramBox.classList.add('hidden');
        dom.exDiagramBox.style.display = 'none';
      }
    }

    if (dom.exInput) {
      const unitStr = typeof prob.unit === 'string' ? prob.unit.trim() : '';
      dom.exInput.placeholder = unitStr ? `Respuesta (${unitStr})` : 'Respuesta';
      if (dom.exInput.value !== st.exAnswer) dom.exInput.value = st.exAnswer;
    }

    if (dom.exOptionsBox) {
      dom.exOptionsBox.innerHTML = '';
      prob.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const answered = st.exStatus !== null;
        const isChosen = st.selectedOptIdx === idx;

        let extraCls = '';
        if (answered) {
          if (opt.isCorrect) {
            extraCls = '!border-emerald-500/80 !bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold';
          } else if (isChosen) {
            extraCls = '!border-rose-500/80 !bg-rose-500/15 text-rose-700 dark:text-rose-300';
          } else {
            extraCls = 'opacity-50';
          }
        }

        btn.className = `ex-option-btn ${extraCls}`;
        const badgeCls =
          answered && opt.isCorrect
            ? '!bg-emerald-500 !text-white !border-emerald-500'
            : answered && isChosen
            ? '!bg-rose-500 !text-white !border-rose-500'
            : '';
        const letterSpan = document.createElement('span');
        letterSpan.className = `ex-option-letter ${badgeCls}`;
        letterSpan.textContent = opt.letter;
        const labelSpan = document.createElement('span');
        labelSpan.className = 'leading-snug break-words';
        renderInlineMath(labelSpan, opt.labelTex || opt.label);
        btn.append(letterSpan, labelSpan);
        btn.addEventListener('click', () => answerOption(idx));
        dom.exOptionsBox.appendChild(btn);
      });
    }

    if (dom.exFeedback && dom.exFeedbackText && dom.exFeedbackFormula) {
      if (!st.exStatus) {
        dom.exFeedback.classList.add('hidden');
        dom.exFeedback.classList.remove('flex');
      } else {
        dom.exFeedback.classList.remove(
          'hidden',
          'bg-emerald-500/15',
          'text-emerald-500',
          'bg-rose-500/15',
          'text-rose-500'
        );
        dom.exFeedback.classList.add('flex');
        const ansDisplay = prob.answerLabelTex || prob.answerLabel;
        if (st.exStatus === 'ok') {
          dom.exFeedback.classList.add('bg-emerald-500/15', 'text-emerald-500');
          renderInlineMath(dom.exFeedbackText, `¡Correcto! (${ansDisplay})`);
        } else {
          dom.exFeedback.classList.add('bg-rose-500/15', 'text-rose-500');
          renderInlineMath(dom.exFeedbackText, `Incorrecto. Respuesta exacta: ${ansDisplay}`);
        }
        GeoApp.renderTex?.(dom.exFeedbackFormula, prob.tex, false);
      }
    }

    const hasSteps = Array.isArray(prob.steps) && prob.steps.length > 0;
    const hasResolution = hasSteps || Boolean(prob.hint);
    const showPanel = hasResolution && (st.exStatus !== null || st.showSteps);

    if (dom.btnExStepsToggle) {
      dom.btnExStepsToggle.classList.toggle('hidden', !hasResolution);
      const labelEl = dom.btnExStepsToggle.querySelector('span');
      if (labelEl) {
        labelEl.textContent = showPanel ? 'Ocultar resolución' : 'Ver resolución paso a paso';
      }
    }

    if (dom.exStepsPanel) {
      dom.exStepsPanel.classList.toggle('hidden', !showPanel);
      if (showPanel) {
        dom.exStepsPanel.className =
          'rounded-xl px-3.5 py-3 text-xs bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700/60 space-y-3';
        renderRichResolution(dom.exStepsPanel, prob);
      }
    }

    if (dom.btnExSolveNb) {
      const spanEl = dom.btnExSolveNb.querySelector('span');
      if (spanEl) {
        spanEl.textContent = isCurrentCourse3D() ? 'Resolver en Cuaderno + 3D' : 'Resolver en Cuaderno';
      }
    }

    syncActiveGridHighlight();
  }

  /* ==================== SELECTOR MULTI-MATERIA EN PRÁCTICA LIBRE ==================== */

  const EX_COURSE_STYLE_ID = 'ex-course-switcher-styles';
  let exCourseListenerBound = false;

  function injectExCourseStyles() {
    if (document.getElementById(EX_COURSE_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = EX_COURSE_STYLE_ID;
    style.textContent = `
      #ex-course-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        padding: 8px;
        border-radius: 16px;
      }
      #ex-course-bar .exc-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 650;
        line-height: 1.2;
        white-space: nowrap;
        border: 1px solid rgba(15, 23, 42, 0.09);
        background: rgba(255, 255, 255, 0.50);
        color: #334155;
        cursor: pointer;
        transition: transform 0.16s ease, background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
      }
      .dark #ex-course-bar .exc-pill {
        border-color: rgba(255, 255, 255, 0.11);
        background: rgba(255, 255, 255, 0.045);
        color: #cbd5e1;
      }
      #ex-course-bar .exc-pill:not(:disabled):hover {
        transform: translateY(-1px);
        background: rgba(255, 255, 255, 0.82);
        border-color: rgba(15, 23, 42, 0.16);
        color: #0f172a;
      }
      .dark #ex-course-bar .exc-pill:not(:disabled):hover {
        background: rgba(255, 255, 255, 0.10);
        border-color: rgba(255, 255, 255, 0.22);
        color: #f8fafc;
      }
      #ex-course-bar .exc-pill.is-active {
        background: var(--exc-bg, rgba(14, 165, 233, 0.14));
        border-color: var(--exc-border, rgba(14, 165, 233, 0.36));
        color: var(--exc-text, #0369a1);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
      }
      #ex-course-bar .exc-pill.is-soon {
        opacity: 0.62;
        cursor: not-allowed;
      }
      #ex-course-bar .exc-soon-tag {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 9.5px;
        font-weight: 700;
        padding: 2px 6px;
        border-radius: 999px;
        background: rgba(100, 116, 139, 0.14);
        opacity: 0.85;
      }
    `;
    document.head?.appendChild(style);
  }

  function getExCourseAccentVars(course) {
    const isDark = document.documentElement.classList.contains('dark');
    const a = course?.accent || {};
    const bg = isDark ? a.softBgDark || 'rgba(148,163,184,0.12)' : a.softBgLight || 'rgba(148,163,184,0.12)';
    const border = isDark ? a.borderDark || 'rgba(148,163,184,0.26)' : a.borderLight || 'rgba(148,163,184,0.26)';
    const text = isDark ? a.textDark || '#e2e8f0' : a.textLight || '#1e293b';
    return `--exc-bg:${bg};--exc-border:${border};--exc-text:${text};`;
  }

  function renderExCourseBar() {
    const librePanel = document.getElementById('ex-practica-libre-panel');
    if (!librePanel) return;

    injectExCourseStyles();

    let bar = document.getElementById('ex-course-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'ex-course-bar';
      bar.className = 'ex-glass-surface';
      bar.setAttribute('role', 'tablist');
      bar.setAttribute('aria-label', 'Cursos en Práctica Libre');
      librePanel.insertBefore(bar, librePanel.firstChild);
    }

    const registry = window.APP_COURSES && typeof window.APP_COURSES === 'object' ? window.APP_COURSES : {};
    const order = Array.isArray(window.COURSE_ORDER) ? window.COURSE_ORDER : Object.keys(registry);
    const courses = order.map((id) => registry[id]).filter(Boolean);
    if (!courses.length) return;

    const activeId = window.activeCourseId || 'geometria';
    bar.innerHTML = '';

    courses.forEach((course) => {
      const isSoon = course.status !== 'active';
      const isActive = !isSoon && course.id === activeId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `exc-pill${isActive ? ' is-active' : ''}${isSoon ? ' is-soon' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      btn.style.cssText = getExCourseAccentVars(course);

      if (isSoon) {
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
        btn.title = `${course.name} — Próximamente`;
      } else {
        btn.title = course.subtitle ? `${course.name}: ${course.subtitle}` : course.name;
      }

      btn.innerHTML = `
        <i data-lucide="${escapeHtml(course.icon || 'book-open')}" class="w-3.5 h-3.5 shrink-0"></i>
        <span>${escapeHtml(course.name)}</span>
        ${isSoon ? '<span class="exc-soon-tag">Próximamente</span>' : ''}
      `;

      if (!isSoon) {
        btn.addEventListener('click', () => {
          if (typeof window.setActiveCourse === 'function') {
            window.setActiveCourse(course.id);
          } else {
            window.activeCourseId = course.id;
            syncPracticeCourseView();
          }
        });
      }

      bar.appendChild(btn);
    });
  }

  function syncPracticeCourseView() {
    renderExCourseBar();

    const librePanel = document.getElementById('ex-practica-libre-panel');
    if (!librePanel) return;

    const activeId = window.activeCourseId || 'geometria';
    const course = window.APP_COURSES && window.APP_COURSES[activeId];
    const bankArr = typeof window.getCourseBank === 'function' ? window.getCourseBank(activeId) : [];
    const hasBank = Array.isArray(bankArr) && bankArr.length > 0;

    const activeCard = document.getElementById('ex-active-card');
    const filterBar = document.getElementById('ex-filter-bar');
    const grid = dom.exercisesGrid;

    let emptyPanel = document.getElementById('ex-course-empty-panel');
    if (!emptyPanel) {
      emptyPanel = document.createElement('div');
      emptyPanel.id = 'ex-course-empty-panel';
      emptyPanel.className = 'hidden ex-glass-surface rounded-2xl p-6 text-center space-y-3';
      librePanel.appendChild(emptyPanel);
    }

    if (activeId !== 'geometria' && !hasBank) {
      if (activeCard) activeCard.classList.add('hidden');
      if (filterBar) filterBar.classList.add('hidden');
      if (grid) grid.classList.add('hidden');
      emptyPanel.classList.remove('hidden');
      const courseName = course?.name || activeId;
      const courseSub = course?.subtitle || '';
      const plannedCount = Array.isArray(course?.plannedFolders) ? course.plannedFolders.length : 0;
      emptyPanel.style.cssText = getExCourseAccentVars(course);
      emptyPanel.innerHTML = `
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold" style="background:var(--exc-bg);border:1px solid var(--exc-border);color:var(--exc-text);">
          <i data-lucide="${escapeHtml(course?.icon || 'layers')}" class="w-3.5 h-3.5 shrink-0"></i>
          <span>${escapeHtml(courseName)} · Banco por cargar</span>
        </div>
        <h3 class="text-base font-bold leading-snug">${escapeHtml(courseName)}${courseSub ? ` — ${escapeHtml(courseSub)}` : ''}</h3>
        <p class="text-xs opacity-75 max-w-md mx-auto leading-relaxed">
          La estructura de Práctica Libre para <strong>${escapeHtml(courseName)}</strong>${plannedCount ? ` (${plannedCount} bloques planificados)` : ''} ya está lista para recibir su banco de ejercicios paramétricos.
        </p>
        <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
          <button type="button" id="ex-empty-back-geo" class="ex-btn-neutral">
            <i data-lucide="arrow-left" class="w-3.5 h-3.5 shrink-0"></i>
            <span>Volver a Geometría</span>
          </button>
        </div>
      `;
      emptyPanel.querySelector('#ex-empty-back-geo')?.addEventListener('click', () => {
        if (typeof window.setActiveCourse === 'function') {
          window.setActiveCourse('geometria');
        } else {
          window.activeCourseId = 'geometria';
          syncPracticeCourseView();
        }
      });
      GeoApp.refreshIcons?.();
      return;
    }

    emptyPanel.classList.add('hidden');
    if (activeCard) activeCard.classList.remove('hidden');
    if (filterBar) filterBar.classList.remove('hidden');
    if (grid) grid.classList.remove('hidden');

    renderExercisesUI();
    renderExercisesGrid();
    GeoApp.refreshIcons?.();
  }




  let activeSubTab = 'libre';

  function setExerciseSubTab(mode) {
    const next = mode === 'simulacro' ? 'simulacro' : 'libre';
    if (next === activeSubTab) return;

    if (activeSubTab === 'simulacro' && next === 'libre') {
      if (GeoApp.simulacro && typeof GeoApp.simulacro.isRunning === 'function' && GeoApp.simulacro.isRunning()) {
        const ok = window.confirm('Hay un simulacro en curso. Si vuelves a Práctica Libre se pausará el temporizador. ¿Deseas continuar?');
        if (!ok) return;
        GeoApp.simulacro.pause?.();
      }
    }

    activeSubTab = next;
    const librePanel = document.getElementById('ex-practica-libre-panel');
    const simPanel = document.getElementById('ex-simulacro-panel');
    const btnLibre = document.getElementById('ex-subtab-libre');
    const btnSim = document.getElementById('ex-subtab-simulacro');

    if (librePanel) librePanel.classList.toggle('hidden', next !== 'libre');
    if (simPanel) simPanel.classList.toggle('hidden', next !== 'simulacro');

    if (btnLibre) {
      btnLibre.setAttribute('aria-selected', String(next === 'libre'));
    }
    if (btnSim) {
      btnSim.setAttribute('aria-selected', String(next === 'simulacro'));
    }

    if (next === 'simulacro') {
      GeoApp.simulacro?.resumeIfPaused?.();
    }
    GeoApp.refreshIcons?.();
  }

  function mountExerciseSubTabs() {
    const viewEx = document.getElementById('view-exercises');
    if (!viewEx) return;
    if (document.getElementById('ex-subtabs-bar')) return;

    const librePanel = viewEx.querySelector(':scope > div');
    if (librePanel && !librePanel.id) {
      librePanel.id = 'ex-practica-libre-panel';
    }

    const barWrap = document.createElement('div');
    barWrap.id = 'ex-subtabs-bar';
    barWrap.className = 'max-w-5xl mx-auto px-4 pt-4 pb-0';
    barWrap.innerHTML = `
      <div class="ex-segmented" role="tablist" aria-label="Modo de ejercicios">
        <button type="button" id="ex-subtab-libre" role="tab" aria-selected="true" class="ex-seg-btn">
          <i data-lucide="layers" class="w-3.5 h-3.5 shrink-0"></i>
          <span>Práctica Libre</span>
        </button>
        <button type="button" id="ex-subtab-simulacro" role="tab" aria-selected="false" class="ex-seg-btn">
          <i data-lucide="timer" class="w-3.5 h-3.5 shrink-0"></i>
          <span>Simulacro con Tiempo</span>
        </button>
      </div>
    `;

    viewEx.insertBefore(barWrap, librePanel || viewEx.firstChild);

    barWrap.querySelector('#ex-subtab-libre')?.addEventListener('click', () => setExerciseSubTab('libre'));
    barWrap.querySelector('#ex-subtab-simulacro')?.addEventListener('click', () => setExerciseSubTab('simulacro'));
  }

  /* ==================== INICIALIZACIÓN ==================== */

  function init() {
    injectExerciseLiquidGlassStyles();
    mountExerciseSubTabs();
    if (exercisesInitialized) {
      renderExercisesUI();
      renderNotebookExBar();
      return;
    }

    // Barra de ejercicio dentro del Cuaderno
    dom.nbExBar = document.getElementById('notebook-ex-bar');
    dom.nbExNum = document.getElementById('notebook-ex-num');
    dom.nbExPrompt = document.getElementById('notebook-ex-prompt');
    dom.nbExInput = document.getElementById('notebook-ex-input');
    dom.btnNbCheckEx = document.getElementById('btn-nb-check-ex');
    dom.nbExStatus = document.getElementById('notebook-ex-status');
    dom.btnNbNextEx = document.getElementById('btn-nb-next-ex');
    dom.btnNbCloseEx = document.getElementById('btn-nb-close-ex');

    // Pestaña Ejercicios
    dom.exBadge = document.getElementById('ex-badge');
    dom.exTitle = document.getElementById('ex-title');
    dom.exScoreOk = document.getElementById('ex-score-ok');
    dom.exScoreTotal = document.getElementById('ex-score-total');
    dom.exPrompt = document.getElementById('ex-prompt');
    dom.exInput = document.getElementById('ex-input');
    dom.btnExCheck = document.getElementById('btn-ex-check');
    dom.btnExRegen = document.getElementById('btn-ex-regen');
    dom.btnExSolveNb = document.getElementById('btn-ex-solve-nb');
    dom.exFeedback = document.getElementById('ex-feedback');
    dom.exFeedbackText = document.getElementById('ex-feedback-text');
    dom.exFeedbackFormula = document.getElementById('ex-feedback-formula');
        dom.exercisesGrid =
      document.getElementById('exercises-grid') ||
      document.getElementById('exercises-list') ||
      document.getElementById('problems-grid');

    // Arranque obligatorio en 'todos' y generación automática del lote inicial DECO (12 problemas)
    st.exTopic = 'todos';
    st.exLevel = 'todos';
    const initialBatch = generateBatch(12, 'todos', 'todos');
    st.activeEx = initialBatch[0] || null;

    // Montar controles de alternativas, botonera de acciones y barra de filtros
    mountActiveProblemControls();
    mountExerciseFilterBar();

    // Eventos en pestaña Ejercicios
    dom.exInput?.addEventListener('input', (e) => setAnswer(e.target.value, 'tab'));
    dom.exInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') checkExercise();
    });
    dom.btnExCheck?.addEventListener('click', checkExercise);
    dom.btnExRegen?.addEventListener('click', () => {
      if (!st.activeEx) return;
      const fresh = generateProblem(st.exTopic, st.exLevel, null, {
        excludeTplId: st.activeEx.tplId,
      });
      const idx = EXERCISES.findIndex((e) => e.id === st.activeEx.id);
      if (idx >= 0) EXERCISES[idx] = fresh;
      renderExercisesGrid();
      selectExercise(fresh, false);
    });
    dom.btnExSolveNb?.addEventListener('click', solveInNotebook);

    // Eventos en la barra de ejercicio del Cuaderno
    dom.nbExInput?.addEventListener('input', (e) => setAnswer(e.target.value, 'nb'));
    dom.nbExInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') checkExercise();
    });
    dom.btnNbCheckEx?.addEventListener('click', checkExercise);
    dom.btnNbNextEx?.addEventListener('click', () => {
      if (!st.activeEx) return;
      const list = getFilteredExercises();
      const pool = list.length ? list : EXERCISES;
      const idx = pool.findIndex((e) => e.id === st.activeEx.id);
      selectExercise(pool[(idx + 1) % pool.length], true);
    });


    dom.btnNbCloseEx?.addEventListener('click', () => {
      st.showExInNotebook = false;
      renderNotebookExBar();
    });

    // Estilos compartidos e inicialización única del módulo de Fórmulas
    GeoApp.formulas?.injectFormulaGlassStyles?.();
    if (!formulasInitDone) {
      formulasInitDone = true;
      GeoApp.formulas?.init?.();
    }

    // Re-renderizado de KaTeX cuando termine la carga completa
    window.addEventListener('load', () => {
      renderExercisesUI();
    });

    if (!exCourseListenerBound) {
      exCourseListenerBound = true;
      window.addEventListener('coursechange', () => {
        syncPracticeCourseView();
      });
      GeoApp.on?.('tabChange', ({ tab }) => {
        if (tab === 'exercises') syncPracticeCourseView();
      });
      GeoApp.on?.('themeChange', () => {
        renderExCourseBar();
      });
    }

    renderExercisesGrid();
    renderExercisesUI();
    renderNotebookExBar();
    syncPracticeCourseView();
    exercisesInitialized = true;
  }

  let exercisesInitialized = false;
  let formulasInitDone = false;

  GeoApp.ejercicios = {
    init,
    EXERCISES,
    get FORMULAS() {
      return GeoApp.formulas ? GeoApp.formulas.FORMULAS : [];
    },
    registerExtraFormulas: (list) => GeoApp.formulas?.registerExtraFormulas?.(list),
    selectExercise,
    checkExercise,
    solveInNotebook,
    generateProblem,
    generateVariedBatch,
    parseStrictMathAnswer,
    renderInlineMath,
    renderRichResolution,
  };
})();
