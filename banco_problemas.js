/* ============================================================================
 * banco_problemas.js — GeoEspacio 3D
 * Banco modular de problemas paramétricos, motor matemático (ENGINE) y
 * validador de integridad para ejercicios de geometría.
 * ============================================================================ */

(function () {
  const GeoApp = window.GeoApp;
  if (!GeoApp) return;

  const TOPICS = [
    'Segmentos y Ángulos',
    'Triángulos',
    'Polígonos y Cuadriláteros',
    'Circunferencia',
    'Áreas de Regiones Planas',
    'Geometría del Espacio',
  ];

  const LEVELS = {
    esencial: { label: 'Básico', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
    intermedio: { label: 'Intermedio PUCP', cls: 'bg-sky-500/15 text-sky-600 dark:text-sky-400' },
    avanzado: { label: 'Avanzado PUCP', cls: 'bg-violet-500/15 text-violet-600 dark:text-violet-400' },
    deco: { label: 'DECO / Aplicado', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  };

  function randInt(min, max) {
    const lo = Math.ceil(Number(min));
    const hi = Math.floor(Number(max));
    return Math.floor(Math.random() * (hi - lo + 1)) + lo;
  }

  function pickOne(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y) [x, y] = [y, x % y];
    return x || 1;
  }

  function isTriangleValid(a, b, c) {
    return (
      Number.isFinite(a) &&
      Number.isFinite(b) &&
      Number.isFinite(c) &&
      a > 0 &&
      b > 0 &&
      c > 0 &&
      a + b > c &&
      a + c > b &&
      b + c > a
    );
  }

  function simplifySqrt(n) {
    const val = Math.round(Number(n));
    if (!Number.isFinite(val) || val <= 0) {
      return { coef: 0, rad: 0, tex: '0', raw: '0', num: 0 };
    }
    let coef = 1;
    let rad = val;
    for (let d = 2; d * d <= rad; d++) {
      while (rad % (d * d) === 0) {
        coef *= d;
        rad /= d * d;
      }
    }
    let tex;
    let raw;
    if (rad === 1) {
      tex = String(coef);
      raw = String(coef);
    } else if (coef === 1) {
      tex = `\\sqrt{${rad}}`;
      raw = `√${rad}`;
    } else {
      tex = `${coef}\\sqrt{${rad}}`;
      raw = `${coef}√${rad}`;
    }
    return { coef, rad, tex, raw, num: Math.sqrt(val) };
  }

  function formatFracRaw(num, den) {
    let n = Math.round(Number(num));
    let d = Math.round(Number(den));
    if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return '0';
    if (d < 0) {
      n = -n;
      d = -d;
    }
    if (n === 0) return '0';
    const g = gcd(n, d);
    n /= g;
    d /= g;
    return d === 1 ? String(n) : `${n}/${d}`;
  }

  function formatFrac(num, den) {
    let n = Math.round(Number(num));
    let d = Math.round(Number(den));
    if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return '0';
    if (d < 0) {
      n = -n;
      d = -d;
    }
    if (n === 0) return '0';
    const g = gcd(n, d);
    n /= g;
    d /= g;
    if (d === 1) return String(n);
    if (n < 0) return `-\\frac{${Math.abs(n)}}{${d}}`;
    return `\\frac{${n}}{${d}}`;
  }

  function formatPi(num, den = 1) {
    let n = Math.round(Number(num));
    let d = Math.round(Number(den));
    if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return '0';
    if (d < 0) {
      n = -n;
      d = -d;
    }
    if (n === 0) return '0';
    const g = gcd(n, d);
    n /= g;
    d /= g;
    if (d === 1) {
      if (n === 1) return '\\pi';
      if (n === -1) return '-\\pi';
      return `${n}\\pi`;
    }
    const absN = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    const numTex = absN === 1 ? '\\pi' : `${absN}\\pi`;
    return `${sign}\\frac{${numTex}}{${d}}`;
  }

  function formatWithUnit(val, unit) {
    const s = String(val);
    if (!unit) return s;
    if (unit === 'S/') return `S/ ${s}`;
    if (unit === '°') return `${s}°`;
    return `${s} ${unit}`;
  }

  function formatTexWithUnit(tex, unit) {
    const t = String(tex);
    if (!unit) return `$${t}$`;
    if (unit === '°') return `$${t}^\\circ$`;
    if (unit === 'S/') return `S/ $${t}$`;
    return `$${t}$ ${unit}`;
  }

  function normalizeSymbolicToTex(str) {
    return String(str)
      .replace(/π/g, '\\pi')
      .replace(/√(\d+)/g, '\\sqrt{$1}');
  }

  function parseNumericExpr(rawStr) {
    const s = String(rawStr || '').trim();
    if (!s) return NaN;
    if (/^[+-]?\d+(?:\.\d+)?$/.test(s)) return Number(s);
    try {
      const expr = s
        .replace(/\s+/g, '')
        .replace(/(\d)(π|√)/g, '$1*$2')
        .replace(/π/g, 'Math.PI')
        .replace(/√(\d+)/g, 'Math.sqrt($1)');
      if (!/^[0-9+\-*/().MathPISQRTsqrt]+$/.test(expr)) return NaN;
      const val = Function(`"use strict"; return (${expr});`)();
      return Number.isFinite(val) ? val : NaN;
    } catch {
      return NaN;
    }
  }

  function normalizeOptionEntry(item, unit) {
    if (item && typeof item === 'object') {
      const raw = String(item.raw ?? item.tex ?? '').trim();
      const tex = String(item.tex ?? normalizeSymbolicToTex(raw)).trim();
      const num = Number.isFinite(item.num) ? item.num : parseNumericExpr(raw);
      return {
        raw,
        tex,
        num,
        label: formatWithUnit(raw, unit),
        labelTex: formatTexWithUnit(tex, unit),
      };
    }
    const raw = String(item ?? '').trim();
    const tex = normalizeSymbolicToTex(raw);
    const num = parseNumericExpr(raw);
    return {
      raw,
      tex,
      num,
      label: formatWithUnit(raw, unit),
      labelTex: formatTexWithUnit(tex, unit),
    };
  }

  function buildSmartOptions({ correctTex, correctRaw, correctNum, distractors = [], unit = '' }) {
    const letters = ['A', 'B', 'C', 'D'];
    const cRaw = String(correctRaw ?? '').trim();
    const cTex = String(correctTex ?? normalizeSymbolicToTex(cRaw)).trim();
    const cNum = Number.isFinite(correctNum) ? correctNum : parseNumericExpr(cRaw);

    const correctEntry = {
      raw: cRaw,
      tex: cTex,
      num: cNum,
      label: formatWithUnit(cRaw, unit),
      labelTex: formatTexWithUnit(cTex, unit),
      isCorrect: true,
    };

    const pool = [correctEntry];
    const seenRaw = new Set([cRaw.toLowerCase().replace(/\s+/g, '')]);

    const isDuplicate = (entry) => {
      const normRaw = entry.raw.toLowerCase().replace(/\s+/g, '');
      if (!normRaw || seenRaw.has(normRaw)) return true;
      if (Number.isFinite(entry.num)) {
        for (const existing of pool) {
          if (Number.isFinite(existing.num) && Math.abs(entry.num - existing.num) <= 1e-4) {
            return true;
          }
        }
      }
      return false;
    };

    for (const d of distractors) {
      if (pool.length >= 4) break;
      const entry = normalizeOptionEntry(d, unit);
      if (!isDuplicate(entry)) {
        seenRaw.add(entry.raw.toLowerCase().replace(/\s+/g, ''));
        pool.push({ ...entry, isCorrect: false });
      }
    }

    let step = 1;
    const sufMatch = cRaw.match(/^(\d+(?:\.\d+)?)(π|√2|√3)$/);
    const baseNum = parseFloat(cRaw);
    while (pool.length < 4 && step < 40) {
      let fallbackRaw;
      if (sufMatch) {
        fallbackRaw = `${Math.max(1, Math.round(parseFloat(sufMatch[1]) + step * 2))}${sufMatch[2]}`;
      } else if (Number.isFinite(baseNum) && !cRaw.includes('π') && !cRaw.includes('√') && !cRaw.includes('/')) {
        fallbackRaw = String(Math.max(1, Math.round(baseNum + step * 3)));
      } else {
        fallbackRaw = `${cRaw} + ${step}`;
      }
      const entry = normalizeOptionEntry(fallbackRaw, unit);
      if (!isDuplicate(entry)) {
        seenRaw.add(entry.raw.toLowerCase().replace(/\s+/g, ''));
        pool.push({ ...entry, isCorrect: false });
      }
      step += 1;
    }

    const mixed = shuffle(pool).map((opt, idx) => ({
      label: opt.label,
      labelTex: opt.labelTex,
      raw: opt.raw,
      isCorrect: opt.isCorrect,
      letter: letters[idx],
    }));
    const correctIndex = mixed.findIndex((o) => o.isCorrect);
    return {
      options: mixed,
      correctIndex,
      answerLabel: correctEntry.label,
      answerLabelTex: correctEntry.labelTex,
    };
  }

  function validateProblem(prob) {
    if (!prob || typeof prob !== 'object') return false;
    if (typeof prob.prompt !== 'string' || !prob.prompt.trim()) return false;
    if (!Number.isFinite(prob.answerNum)) return false;
    if (!Array.isArray(prob.options) || prob.options.length !== 4) return false;

    const correctCount = prob.options.filter((o) => o && o.isCorrect === true).length;
    if (correctCount !== 1) return false;

    const rawSet = new Set();
    for (const opt of prob.options) {
      if (!opt || typeof opt.raw !== 'string' || !opt.raw.trim()) return false;
      const norm = opt.raw.trim().toLowerCase().replace(/\s+/g, '');
      if (rawSet.has(norm)) return false;
      rawSet.add(norm);
    }

    if (prob.params && typeof prob.params === 'object') {
      for (const [key, val] of Object.entries(prob.params)) {
        if (typeof val === 'number') {
          if (!Number.isFinite(val)) return false;
          if (key === 'r2' || key === 'tilt') {
            if (val < 0) return false;
          } else if (val <= 0) {
            return false;
          }
        }
      }
    }
    return true;
  }

  function getEligibleTemplates(topic = 'todos', level = 'todos') {
    const tNorm = String(topic || 'todos').toLowerCase();
    const lNorm = String(level || 'todos').toLowerCase();
    let filtered = PROBLEM_TEMPLATES.filter((t) => {
      const okTopic = tNorm === 'todos' || t.topic.toLowerCase() === tNorm;
      const okLevel = lNorm === 'todos' || (Array.isArray(t.levels) && t.levels.includes(lNorm));
      return okTopic && okLevel;
    });
    if (!filtered.length && tNorm !== 'todos') {
      filtered = PROBLEM_TEMPLATES.filter((t) => t.topic.toLowerCase() === tNorm);
    }
    if (!filtered.length) filtered = PROBLEM_TEMPLATES.slice();
    return filtered;
  }

  // Baraja sin reemplazo indexada por (topic, level)
  const deckStateByKey = new Map();

  function drawIdFromSingleDeck(deck, eligibleIds, excludeTplId = null) {
    if (!eligibleIds.length) return null;
    deck.queue = deck.queue.filter((id) => eligibleIds.includes(id));

    if (deck.queue.length === 0) {
      deck.queue = shuffle(eligibleIds);
      if (deck.queue.length >= 2 && deck.lastTplId && deck.queue[0] === deck.lastTplId) {
        const swapIdx = randInt(1, deck.queue.length - 1);
        [deck.queue[0], deck.queue[swapIdx]] = [deck.queue[swapIdx], deck.queue[0]];
      }
    }

    if (excludeTplId && eligibleIds.length >= 2 && deck.queue[0] === excludeTplId) {
      const altIdx = deck.queue.findIndex((id, idx) => idx > 0 && id !== excludeTplId);
      if (altIdx >= 0) {
        [deck.queue[0], deck.queue[altIdx]] = [deck.queue[altIdx], deck.queue[0]];
      } else {
        deck.queue = shuffle(eligibleIds);
        if (deck.queue[0] === excludeTplId) {
          const idx2 = deck.queue.findIndex((id) => id !== excludeTplId);
          if (idx2 > 0) [deck.queue[0], deck.queue[idx2]] = [deck.queue[idx2], deck.queue[0]];
        }
      }
    }

    const chosenId = deck.queue.shift();
    deck.lastTplId = chosenId;
    return chosenId;
  }

  function resetDeck(topic = null, level = null) {
    if (topic === null && level === null) {
      deckStateByKey.clear();
      return;
    }
    const tNorm = String(topic || 'todos').toLowerCase();
    const lNorm = String(level || 'todos').toLowerCase();
    deckStateByKey.delete(`${tNorm}|${lNorm}`);
  }

  function pickNextTemplate(topic = 'todos', level = 'todos', opts = {}) {
    const tNorm = String(topic || 'todos').toLowerCase();
    const lNorm = String(level || 'todos').toLowerCase();
    const excludeTplId = opts?.excludeTplId || null;
    const key = `${tNorm}|${lNorm}`;

    if (tNorm !== 'todos') {
      const eligible = getEligibleTemplates(tNorm, lNorm);
      const eligibleIds = eligible.map((t) => t.tplId);
      if (!deckStateByKey.has(key)) {
        deckStateByKey.set(key, { queue: [], lastTplId: null });
      }
      const deck = deckStateByKey.get(key);
      const chosenId = drawIdFromSingleDeck(deck, eligibleIds, excludeTplId);
      return eligible.find((t) => t.tplId === chosenId) || eligible[0] || null;
    }

    // topic === 'todos': round-robin barajado sobre los 6 temas (evitando ráfagas)
    const eligibleAll = getEligibleTemplates('todos', lNorm);
    const activeTopics = TOPICS.filter((tp) =>
      eligibleAll.some((t) => t.topic.toLowerCase() === tp.toLowerCase())
    );
    if (!activeTopics.length) return eligibleAll[0] || null;

    if (!deckStateByKey.has(key)) {
      deckStateByKey.set(key, { topicQueue: [], lastTopic: null, subDecks: new Map() });
    }
    const master = deckStateByKey.get(key);
    master.topicQueue = master.topicQueue.filter((tp) => activeTopics.includes(tp));

    if (master.topicQueue.length === 0) {
      master.topicQueue = shuffle(activeTopics);
      if (master.topicQueue.length >= 2 && master.lastTopic && master.topicQueue[0] === master.lastTopic) {
        const swapIdx = randInt(1, master.topicQueue.length - 1);
        [master.topicQueue[0], master.topicQueue[swapIdx]] = [master.topicQueue[swapIdx], master.topicQueue[0]];
      }
    }

    const chosenTopic = master.topicQueue.shift();
    master.lastTopic = chosenTopic;
    const topicEligible = eligibleAll.filter((t) => t.topic === chosenTopic);
    const topicIds = topicEligible.map((t) => t.tplId);
    if (!master.subDecks.has(chosenTopic)) {
      master.subDecks.set(chosenTopic, { queue: [], lastTplId: null });
    }
    const subDeck = master.subDecks.get(chosenTopic);
    const chosenId = drawIdFromSingleDeck(subDeck, topicIds, excludeTplId);
    return topicEligible.find((t) => t.tplId === chosenId) || topicEligible[0] || null;
  }

  const ENGINE = {
    randInt,
    pickOne,
    shuffle,
    gcd,
    isTriangleValid,
    simplifySqrt,
    formatFrac,
    formatFracRaw,
    formatPi,
    formatWithUnit,
    formatTexWithUnit,
    buildSmartOptions,
    validateProblem,
    getEligibleTemplates,
    pickNextTemplate,
    resetDeck,
  };

  // Memoria circular anti-repetición (tplId|targetId)
  const RECENT_LIMIT = 24;
  const recentKeys = [];

  function rememberKey(key) {
    recentKeys.push(key);
    if (recentKeys.length > RECENT_LIMIT) recentKeys.shift();
  }

  function pickFreshCombo(tpl) {
    const targets = tpl.targets || ['main'];
    const all = targets.map((targetId) => ({
      targetId,
      key: `${tpl.tplId}|${targetId}`,
    }));
    const fresh = all.filter((c) => !recentKeys.includes(c.key));
    if (fresh.length) return pickOne(fresh);
    all.sort((a, b) => recentKeys.indexOf(a.key) - recentKeys.indexOf(b.key));
    return all[0];
  }

  // 3. Plantillas multi-objetivo PUCP (Geometría Plana y Geometría del Espacio)
  const PROBLEM_TEMPLATES = [
    // ==================== 1. SEGMENTOS Y ÁNGULOS (3 plantillas PUCP) ====================
    {
      tplId: 'pucp_ang_comp_supl',
      topic: 'Segmentos y Ángulos',
      levels: ['esencial', 'intermedio'],
      targets: ['sc', 'cs_obtuso', 'alpha'],
      title: 'Complemento y suplemento de un ángulo',
      graphKey: 'angulos',
      unit: '°',
      tex: 'C(\\alpha) = 90^\\circ - \\alpha,\\; S(\\alpha) = 180^\\circ - \\alpha',
      build({ targetId }) {
        if (targetId === 'cs_obtuso') {
          const beta = randInt(102, 166);
          const k = randInt(2, 4);
          const cs = beta - 90;
          const sBeta = 180 - beta;
          const rhs = sBeta + k * cs;
          const opt = buildSmartOptions({
            correctTex: String(cs),
            correctRaw: String(cs),
            correctNum: cs,
            distractors: [sBeta, beta, 180 - cs, cs + 10],
            unit: '°',
          });
          return {
            title: 'Ecuación con complemento y suplemento',
            params: { angle: cs, beta: sBeta },
            prompt: `Para un ángulo obtuso $\\beta$ se cumple que $S(\\beta) + ${k}\\cdot C(S(\\beta)) = ${rhs}^\\circ$. Calcula $C(S(\\beta))$.`,
            answerNum: cs,
            answerRaw: String(cs),
            formulasUsed: [
              { name: 'Suplemento de un ángulo', tex: 'S(\\beta) = 180^\\circ - \\beta', note: 'Es lo que le falta al ángulo $\\beta$ para completar $180^\\circ$.' },
              { name: 'Complemento del suplemento', tex: 'C(S(\\beta)) = 90^\\circ - (180^\\circ - \\beta) = \\beta - 90^\\circ', note: 'Para un ángulo obtuso $\\beta$, el exceso sobre $90^\\circ$ coincide con $C(S(\\beta))$.' },
            ],
            steps: [
              { title: 'Traducir las notaciones', text: 'Reemplazamos $S(\\beta)$ y $C(S(\\beta))$ por sus definiciones en grados para trabajar con una sola incógnita ($\\beta$):', tex: 'S(\\beta) = 180^\\circ - \\beta,\\quad C(S(\\beta)) = \\beta - 90^\\circ' },
              { title: 'Plantear y despejar $\\beta$', text: `Sustituimos ambas expresiones en la ecuación del enunciado y agrupamos términos semejantes:`, tex: `(180^\\circ - \\beta) + ${k}(\\beta - 90^\\circ) = ${rhs}^\\circ \\implies ${k - 1}\\beta = ${(k - 1) * beta}^\\circ \\implies \\beta = ${beta}^\\circ` },
              { title: 'Calcular lo pedido', text: 'Como la pregunta pide $C(S(\\beta))$ y no $\\beta$, evaluamos $\\beta - 90^\\circ$:', tex: `C(S(\\beta)) = ${beta}^\\circ - 90^\\circ = ${cs}^\\circ` },
            ],
            tip: 'En ángulos obtusos, recuerda el atajo $C(S(\\beta)) = \\beta - 90^\\circ$ y verifica al final si te piden $\\beta$ o la expresión compuesta.',
            hint: `S(β) = 180° − β y C(S(β)) = β − 90° → β = ${beta}° → C(S(β)) = ${cs}°.`,
            ...opt,
          };
        }

        const alpha = randInt(14, 76);
        if (targetId === 'alpha') {
          const a = randInt(2, 4);
          const b = pickOne([1, 2, 3].filter((v) => v !== a));
          const rhs = a * (90 - alpha) + b * (180 - alpha);
          const opt = buildSmartOptions({
            correctTex: String(alpha),
            correctRaw: String(alpha),
            correctNum: alpha,
            distractors: [90 - alpha, 180 - alpha, 90 + alpha, alpha + 12],
            unit: '°',
          });
          return {
            title: 'Ecuación lineal de complemento y suplemento',
            params: { angle: alpha, beta: 90 - alpha },
            prompt: `Si un ángulo agudo $\\alpha$ satisface $${a}\\cdot C(\\alpha) + ${b === 1 ? '' : b + '\\cdot '}S(\\alpha) = ${rhs}^\\circ$, determina la medida de $\\alpha$.`,
            answerNum: alpha,
            answerRaw: String(alpha),
            formulasUsed: [
              { name: 'Ángulo complementario', tex: 'C(\\alpha) = 90^\\circ - \\alpha', note: 'Diferencia hasta $90^\\circ$ para un ángulo agudo $\\alpha$.' },
              { name: 'Ángulo suplementario', tex: 'S(\\alpha) = 180^\\circ - \\alpha', note: 'Diferencia hasta $180^\\circ$ para completar el ángulo llano.' },
            ],
            steps: [
              { title: 'Expresar en función de $\\alpha$', text: 'Sustituimos $C(\\alpha)$ y $S(\\alpha)$ en la ecuación dada para eliminar las letras $C$ y $S$:', tex: `${a}(90^\\circ - \\alpha) + ${b}(180^\\circ - \\alpha) = ${rhs}^\\circ` },
              { title: 'Agrupar constantes y términos con $\\alpha$', text: 'Distribuimos los coeficientes y reunimos los grados en un miembro:', tex: `${a * 90 + b * 180}^\\circ - ${a + b}\\alpha = ${rhs}^\\circ \\implies ${a + b}\\alpha = ${(a + b) * alpha}^\\circ` },
              { title: 'Despejar el ángulo agudo', text: `Dividimos entre $${a + b}$ para obtener la medida exacta de $\\alpha$:`, tex: `\\alpha = \\frac{${(a + b) * alpha}^\\circ}{${a + b}} = ${alpha}^\\circ` },
            ],
            tip: 'No olvides multiplicar el coeficiente por ambos términos dentro del paréntesis ($90^\\circ$ y $-\\alpha$).',
            hint: `${a}(90° − α) + ${b}(180° − α) = ${rhs}° → α = ${alpha}°.`,
            ...opt,
          };
        }

        const k = randInt(2, 4);
        const rhs = (180 - alpha) + k * (90 - alpha);
        const sc = 90 + alpha;
        const opt = buildSmartOptions({
          correctTex: String(sc),
          correctRaw: String(sc),
          correctNum: sc,
          distractors: [alpha, 90 - alpha, 180 - alpha, sc - 10],
          unit: '°',
        });
        return {
          title: 'Suplemento del complemento de un ángulo',
          params: { angle: alpha, beta: 90 - alpha },
          prompt: `Para un ángulo agudo $\\alpha$ se cumple que $S(\\alpha) + ${k}\\cdot C(\\alpha) = ${rhs}^\\circ$. Halla $SC(\\alpha)$.`,
          answerNum: sc,
          answerRaw: String(sc),
          formulasUsed: [
            { name: 'Complemento y suplemento', tex: 'C(\\alpha) = 90^\\circ - \\alpha,\\quad S(\\alpha) = 180^\\circ - \\alpha', note: 'Definiciones básicas respecto a $90^\\circ$ y $180^\\circ$.' },
            { name: 'Suplemento del complemento', tex: 'SC(\\alpha) = 180^\\circ - (90^\\circ - \\alpha) = 90^\\circ + \\alpha', note: 'Siempre excede en $90^\\circ$ al ángulo agudo $\\alpha$.' },
          ],
          steps: [
            { title: 'Plantear la ecuación lineal', text: 'Reemplazamos $S(\\alpha)$ y $C(\\alpha)$ en la relación del enunciado:', tex: `(180^\\circ - \\alpha) + ${k}(90^\\circ - \\alpha) = ${rhs}^\\circ` },
            { title: 'Hallar el valor de $\\alpha$', text: 'Reducimos los grados y despejamos $\\alpha$:', tex: `${180 + 90 * k}^\\circ - ${k + 1}\\alpha = ${rhs}^\\circ \\implies \\alpha = ${alpha}^\\circ` },
            { title: 'Evaluar $SC(\\alpha)$', text: 'Aplicamos el suplemento al complemento de $\\alpha$ (es decir, $90^\\circ + \\alpha$):', tex: `SC(\\alpha) = 90^\\circ + ${alpha}^\\circ = ${sc}^\\circ` },
          ],
          tip: 'Cuidado con confundir $SC(\\alpha) = 90^\\circ + \\alpha$ con $CS(\\alpha) = \\alpha - 90^\\circ$; en examen PUCP siempre lee de derecha a izquierda.',
          hint: `Despejando α = ${alpha}° → SC(α) = 90° + ${alpha}° = ${sc}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_ang_consecutivos',
      topic: 'Segmentos y Ángulos',
      levels: ['intermedio', 'avanzado'],
      targets: ['bisectrices', 'angulo_central'],
      title: 'Ángulos consecutivos y bisectrices',
      graphKey: 'angulos',
      unit: '°',
      tex: 'm\\angle MON = \\frac{m\\angle AOB}{2} + m\\angle BOC + \\frac{m\\angle COD}{2}',
      build({ targetId }) {
        let a = randInt(2, 6);
        let b = randInt(2, 7);
        let c = randInt(2, 6);
        if ((a + c) % 2 !== 0) c += 1;
        const g = gcd(gcd(a, b), c);
        a /= g; b /= g; c /= g;
        const sumRatio = a + b + c;
        const kMax = Math.max(3, Math.floor(168 / sumRatio));
        const k = randInt(3, Math.min(12, kMax)) * ((a + c) % 2 === 0 ? 1 : 2);
        const aod = sumRatio * k;
        const boc = b * k;
        const mon = ((a + c) * k) / 2 + boc;

        if (targetId === 'angulo_central') {
          const opt = buildSmartOptions({
            correctTex: String(boc),
            correctRaw: String(boc),
            correctNum: boc,
            distractors: [a * k, c * k, mon, boc + k, boc + 2 * k, Math.max(2, boc - k)],
            unit: '°',
          });
          return {
            title: 'Ángulo central a partir de bisectrices extremas',
            params: { angle: boc, beta: Math.max(10, 180 - boc) },
            prompt: `Se tienen los ángulos consecutivos $\\angle AOB$, $\\angle BOC$ y $\\angle COD$ cuyas medidas son proporcionales a $${a}$, $${b}$ y $${c}$, respectivamente. Si el ángulo formado por las bisectrices de $\\angle AOB$ y $\\angle COD$ mide $${mon}^\\circ$, calcula $m\\angle BOC$.`,
            answerNum: boc,
            answerRaw: String(boc),
            formulasUsed: [
              { name: 'Ángulo entre bisectrices extremas', tex: 'm\\angle MON = \\frac{m\\angle AOB}{2} + m\\angle BOC + \\frac{m\\angle COD}{2}', note: 'Donde $M$ y $N$ pertenecen a las bisectrices de los ángulos extremos $\\angle AOB$ y $\\angle COD$.' },
            ],
            steps: [
              { title: 'Asignar la constante de proporcionalidad', text: `Como los tres ángulos son proporcionales a $${a}$, $${b}$ y $${c}$, los expresamos con una variable común $k$:`, tex: `m\\angle AOB = ${a}k,\\quad m\\angle BOC = ${b}k,\\quad m\\angle COD = ${c}k` },
              { title: 'Sumar las mitades extremas y el ángulo central', text: 'Las bisectrices dividen a los extremos en dos partes iguales; entre ellas queda la mitad de cada extremo más todo el ángulo central $\\angle BOC$:', tex: `\\frac{${a}k}{2} + ${b}k + \\frac{${c}k}{2} = ${mon}^\\circ \\implies ${formatFrac(a + 2 * b + c, 2)}k = ${mon}^\\circ \\implies k = ${k}^\\circ` },
              { title: 'Calcular $m\\angle BOC$', text: `Multiplicamos el valor de $k$ por el coeficiente central $${b}$:`, tex: `m\\angle BOC = ${b}(${k}^\\circ) = ${boc}^\\circ` },
            ],
            tip: 'En ángulos consecutivos proporcionales, nunca halles cada ángulo por separado antes de tiempo: trabaja todo en función de $k$ hasta el despeje final.',
            hint: `(${a}/2 + ${b} + ${c}/2)k = ${mon}° → k = ${k}° → m∠BOC = ${boc}°.`,
            ...opt,
          };
        }

        const opt = buildSmartOptions({
          correctTex: String(mon),
          correctRaw: String(mon),
          correctNum: mon,
          distractors: [aod, Math.round(aod / 2), ((a + c) * k) / 2, mon - k],
          unit: '°',
        });
        return {
          title: 'Ángulo entre bisectrices de ángulos consecutivos',
          params: { angle: mon, beta: Math.max(10, 180 - mon) },
          prompt: `En los ángulos consecutivos $\\angle AOB$, $\\angle BOC$ y $\\angle COD$ se cumple que $\\frac{m\\angle AOB}{${a}} = \\frac{m\\angle BOC}{${b}} = \\frac{m\\angle COD}{${c}}$ y $m\\angle AOD = ${aod}^\\circ$. Halla la medida del ángulo que forman las bisectrices de $\\angle AOB$ y $\\angle COD$.`,
          answerNum: mon,
          answerRaw: String(mon),
          formulasUsed: [
            { name: 'Ángulo entre bisectrices extremas', tex: '\\theta = \\frac{m\\angle AOB + m\\angle COD}{2} + m\\angle BOC', note: 'Equivale a la semisuma de los ángulos extremos más el ángulo central completo.' },
          ],
          steps: [
            { title: 'Hallar la constante $k$', text: 'La suma de los tres ángulos consecutivos forma el ángulo total $\\angle AOD$:', tex: `(${a} + ${b} + ${c})k = ${aod}^\\circ \\implies ${sumRatio}k = ${aod}^\\circ \\implies k = ${k}^\\circ` },
            { title: 'Obtener cada ángulo individual', text: 'Reemplazamos $k$ para conocer las medidas de $\\angle AOB$, $\\angle BOC$ y $\\angle COD$:', tex: `m\\angle AOB = ${a * k}^\\circ,\\; m\\angle BOC = ${boc}^\\circ,\\; m\\angle COD = ${c * k}^\\circ` },
            { title: 'Calcular el ángulo entre las bisectrices', text: 'Sumamos la mitad de cada extremo junto al ángulo central:', tex: `\\theta = \\frac{${a * k}^\\circ}{2} + ${boc}^\\circ + \\frac{${c * k}^\\circ}{2} = ${mon}^\\circ` },
          ],
          tip: 'Recuerda que el ángulo entre dos bisectrices NO es la mitad del total $\\angle AOD$: solo se parten a la mitad los extremos, el central $\\angle BOC$ entra completo.',
          hint: `k = ${k}° → θ = ${a * k}°/2 + ${boc}° + ${c * k}°/2 = ${mon}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_paralelas_poligonal',
      topic: 'Segmentos y Ángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['hallar_x', 'razon_angulos'],
      title: 'Poligonal entre rectas paralelas',
      graphKey: 'angulos',
      unit: '°',
      tex: '\\sum \\alpha_{\\text{izq}} = \\sum \\beta_{\\text{der}}',
      build({ targetId }) {
        if (targetId === 'razon_angulos') {
          const p = randInt(2, 5);
          const q = randInt(2, 5);
          const z = randInt(2, 6);
          const num = p + q;
          const texAns = formatFrac(num, z);
          const g = gcd(num, z);
          const rawAns = g === z ? String(num / z) : `${num / g}/${z / g}`;
          const sampleTheta = randInt(8, 14);
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: num / z,
            distractors: [
              { tex: formatFrac(z, num), raw: formatFracRaw(z, num), num: z / num },
              { tex: formatFrac(Math.abs(p - q) || 1, z), raw: formatFracRaw(Math.abs(p - q) || 1, z), num: (Math.abs(p - q) || 1) / z },
              { tex: formatFrac(num + 1, z), raw: formatFracRaw(num + 1, z), num: (num + 1) / z },
              { tex: formatFrac(num + 2, z), raw: formatFracRaw(num + 2, z), num: (num + 2) / z },
              { tex: formatFrac(num, z + 1), raw: formatFracRaw(num, z + 1), num: num / (z + 1) },
            ],
            unit: '',
          });
          return {
            title: 'Razón angular en poligonal entre paralelas',
            unit: '',
            params: { angle: p * sampleTheta, beta: q * sampleTheta },
            prompt: `Entre dos rectas paralelas $L_1 \\parallel L_2$ se traza una línea poligonal cuyos ángulos agudos hacia la izquierda miden $${p}\\theta$ y $${q}\\theta$, y hacia la derecha miden $${z}\\phi$. Halla la razón $\\frac{\\phi}{\\theta}$.`,
            answerNum: num / z,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Regla del serrucho entre paralelas', tex: '\\sum \\alpha_{\\text{izq}} = \\sum \\beta_{\\text{der}}', note: 'Al trazar paralelas auxiliares por cada vértice, la suma de ángulos hacia un lado iguala a la del lado opuesto.' },
            ],
            steps: [
              { title: 'Aplicar la regla del serrucho', text: 'Igualamos la suma de los ángulos agudos que apuntan hacia la izquierda con el que apunta hacia la derecha:', tex: `${p}\\theta + ${q}\\theta = ${z}\\phi` },
              { title: 'Agrupar términos semejantes', text: 'Sumamos los coeficientes de $\\theta$:', tex: `${num}\\theta = ${z}\\phi` },
              { title: 'Despejar la razón $\\frac{\\phi}{\\theta}$', text: 'Pasamos $\\theta$ y el coeficiente de $\\phi$ dividiendo en cruz, simplificando la fracción:', tex: `\\frac{\\phi}{\\theta} = ${texAns}` },
            ],
            tip: 'Al despejar una razón como $\\frac{\\phi}{\\theta}$, verifica el orden del cociente: el coeficiente que multiplicaba a $\\phi$ pasa al denominador.',
            hint: `(${p} + ${q})θ = ${z}φ → φ/θ = ${rawAns}.`,
            ...opt,
          };
        }

        const p = randInt(2, 4);
        const q = randInt(2, 4);
        const r = randInt(1, p + q - 1);
        const maxCoef = Math.max(p, q, r, p + q - r);
        const x = randInt(10, Math.floor(85 / maxCoef));
        const theta = (p + q - r) * x;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [Math.round(theta / (p + q)), x + 4, Math.max(2, x - 3), r * x],
          unit: '°',
        });
        return {
          title: 'Cálculo angular en poligonal entre paralelas',
          params: { angle: p * x, beta: q * x },
          prompt: `Dos rectas paralelas $L_1 \\parallel L_2$ están unidas por una poligonal quebrada. Los ángulos agudos que apuntan hacia la izquierda miden $${p}x$ y $${q}x$, mientras que los que apuntan hacia la derecha miden $${r === 1 ? 'x' : r + 'x'}$ y $${theta}^\\circ$. Calcula $x$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Regla del serrucho entre paralelas', tex: '\\sum \\alpha_{\\text{izq}} = \\sum \\beta_{\\text{der}}', note: 'Válida cuando todos los ángulos considerados son agudos y alternan sentido entre $L_1$ y $L_2$.' },
          ],
          steps: [
            { title: 'Igualar ángulos por sentido', text: 'La suma de los ángulos orientados a la izquierda iguala a la de los orientados a la derecha:', tex: `${p}x + ${q}x = ${r === 1 ? 'x' : r + 'x'} + ${theta}^\\circ` },
            { title: 'Agrupar la incógnita $x$', text: `Restamos $${r === 1 ? 'x' : r + 'x'}$ de $${p + q}x$:`, tex: `${p + q - r}x = ${theta}^\\circ` },
            { title: 'Calcular $x$', text: `Dividimos entre $${p + q - r}$:`, tex: `x = ${x}^\\circ` },
          ],
          tip: 'Antes de sumar, verifica siempre que cada ángulo esté medido en la orientación correcta (si te dieran un ángulo obtuso exterior, usa primero su suplemento).',
          hint: `(${p} + ${q})x = ${r}x + ${theta}° → ${p + q - r}x = ${theta}° → x = ${x}°.`,
          ...opt,
        };
      },
    },

    // ==================== 2. TRIÁNGULOS (5 plantillas PUCP) ====================
    {
      tplId: 'pucp_tri_existencia',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'deco'],
      targets: ['min_perim_pa', 'isosceles_unico'],
      title: 'Existencia triangular y perímetro',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm',
      tex: '|a - b| < c < a + b',
      build({ isDeco, targetId }) {
        if (targetId === 'isosceles_unico') {
          const a = randInt(4, 13);
          const b = 2 * a + randInt(1, 6);
          const perim = 2 * b + a;
          const opt = buildSmartOptions({
            correctTex: String(perim),
            correctRaw: String(perim),
            correctNum: perim,
            distractors: [2 * a + b, a + b, 3 * b, perim + 2],
            unit: 'cm',
          });
          return {
            title: 'Perímetro único en triángulo isósceles',
            params: { a: b, b: b, c: a },
            prompt: isDeco
              ? `Un carpintero corta tres listones para armar un soporte triangular isósceles usando medidas enteras de $${a}\\text{ cm}$ y $${b}\\text{ cm}$. ¿Cuál es el único perímetro posible del soporte?`
              : `Las longitudes de dos lados de un triángulo isósceles son $${a}\\text{ cm}$ y $${b}\\text{ cm}$. Determina el perímetro del triángulo.`,
            answerNum: perim,
            answerRaw: String(perim),
            formulasUsed: [
              { name: 'Desigualdad triangular (Existencia)', tex: '|x - y| < z < x + y', note: 'Para que tres segmentos cierren un triángulo, la suma de los dos menores debe superar al mayor.' },
            ],
            steps: [
              { title: 'Probar el primer caso isósceles', text: `Si los dos lados iguales midieran $${a}\\text{ cm}$, la base sería $${b}\\text{ cm}$. Comprobamos si cumple la existencia: $${a} + ${a} = ${2 * a} < ${b}$, por lo que no puede cerrarse el triángulo.` },
              { title: 'Validar el segundo caso isósceles', text: `Probamos con lados iguales a $${b}\\text{ cm}$ y base $${a}\\text{ cm}$: como $${b} + ${a} > ${b}$ y $${b} + ${b} > ${a}$, este triángulo sí existe.` },
              { title: 'Calcular el perímetro único', text: 'Sumamos los tres lados válidos:', tex: `2p = ${b} + ${b} + ${a} = ${perim}\\text{ cm}` },
            ],
            tip: 'En triángulos isósceles con dos datos distintos, nunca asumas que hay dos respuestas: prueba ambos casos con la desigualdad triangular.',
            hint: `Solo (${b}, ${b}, ${a}) cumple existencia → perímetro = ${perim} cm.`,
            ...opt,
          };
        }

        const r = randInt(3, 14);
        const aMin = 2 * r + 1;
        const l1 = aMin - r;
        const l3 = aMin + r;
        const perim = 3 * aMin;
        const opt = buildSmartOptions({
          correctTex: String(perim),
          correctRaw: String(perim),
          correctNum: perim,
          distractors: [3 * (2 * r), 3 * (aMin + 1), 3 * (r + 1), perim - 3],
          unit: 'cm',
        });
        return {
          title: 'Mínimo perímetro con lados en progresión aritmética',
          params: { a: l1, b: aMin, c: l3 },
          prompt: `Los lados de un triángulo tienen longitudes enteras en progresión aritmética de razón $${r}\\text{ cm}$. Calcula el mínimo perímetro entero que puede tener dicho triángulo.`,
          answerNum: perim,
          answerRaw: String(perim),
          formulasUsed: [
            { name: 'Desigualdad triangular', tex: 'l_{\\text{menor}} + l_{\\text{medio}} > l_{\\text{mayor}}', note: 'Basta garantizar que la suma de los dos lados más cortos supere al lado mayor.' },
          ],
          steps: [
            { title: 'Expresar los lados en progresión aritmética', text: `Tomamos el lado intermedio como $a \\in \\mathbb{Z}^+$, de modo que los tres lados son $a - ${r}$, $a$ y $a + ${r}$.` },
            { title: 'Aplicar la condición de existencia', text: 'Exigimos que la suma de los dos lados menores sea estrictamente mayor que el lado mayor:', tex: `(a - ${r}) + a > a + ${r} \\implies a > ${2 * r}` },
            { title: 'Elegir el mínimo entero y sumar', text: `El menor entero mayor que $${2 * r}$ es $a_{\\min} = ${aMin}$, dando los lados $${l1}$, $${aMin}$ y $${l3}\\text{ cm}$:`, tex: `2p_{\\min} = 3(${aMin}) = ${perim}\\text{ cm}` },
          ],
          tip: 'Expresar la progresión como $(a-r, a, a+r)$ en lugar de $(a, a+r, a+2r)$ simplifica de inmediato el perímetro a $3a$.',
          hint: `(a − ${r}) + a > a + ${r} → a > ${2 * r} → a_mín = ${aMin} → 2p_mín = ${perim} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_tri_lineas_notables',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['hm_acutangulo', 'mediatrices_rect'],
      title: 'Líneas notables en el triángulo',
      graphKey: 'triangulo_rect',
      unit: 'cm',
      tex: 'HM = \\frac{|HC - AH|}{2}',
      build({ targetId }) {
        if (targetId === 'mediatrices_rect') {
          const [a0, b0, c0] = pickOne([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
          const k = randInt(1, 5);
          const am = k * a0;
          const nc = k * b0;
          const mn = k * c0;
          const opt = buildSmartOptions({
            correctTex: String(mn),
            correctRaw: String(mn),
            correctNum: mn,
            distractors: [am + nc, Math.abs(nc - am), Math.round((am + nc) / 2), mn + k],
            unit: 'cm',
          });
          return {
            title: 'Segmento en hipotenusa de triángulo rectángulo',
            graphKey: 'triangulo_rect',
            params: { a: am + 4, b: nc + 4, c: am + nc + mn },
            prompt: `En un triángulo rectángulo isósceles $ABC$ (recto en $B$, con $AB = BC$), se ubican los puntos $M$ y $N$ sobre la hipotenusa $AC$ (en el orden $A, M, N, C$) de modo que $m\\angle MBN = 45^\\circ$. Si $AM = ${am}\\text{ cm}$ y $NC = ${nc}\\text{ cm}$, calcula $MN$.`,
            answerNum: mn,
            answerRaw: String(mn),
            formulasUsed: [
              { name: 'Teorema de Pitágoras', tex: 'c^2 = a^2 + b^2', note: 'En todo triángulo rectángulo, el cuadrado de la hipotenusa iguala la suma de los cuadrados de los catetos.' },
              { name: 'Congruencia por rotación de $90^\\circ$', tex: 'MN^2 = AM^2 + NC^2', note: 'Válida en un triángulo rectángulo isósceles ($AB = BC$) cuando $m\\angle MBN = 45^\\circ$.' },
            ],
            steps: [
              { title: 'Rotar $\\triangle ABM$ alrededor de $B$', text: 'Como $AB = BC$ y $\\angle ABC = 90^\\circ$, al rotar $\\triangle ABM$ un ángulo de $90^\\circ$ en torno a $B$, el lado $BA$ coincide con $BC$ y se obtiene un triángulo congruente con cateto $NC\' = AM$.' },
              { title: 'Verificar el ángulo recto formado', text: 'Dado que $m\\angle ABM + m\\angle NBC = 90^\\circ - 45^\\circ = 45^\\circ = m\\angle MBN$, por criterio LAL resulta $\\triangle MBN \\cong \\triangle C\'BN$ y el ángulo entre $AM$ trasladado y $NC$ es $45^\\circ + 45^\\circ = 90^\\circ$.' },
              { title: 'Aplicar Pitágoras para hallar $MN$', text: 'Los segmentos $AM$ y $NC$ actúan como catetos cuya hipotenusa es $MN$:', tex: `MN = \\sqrt{${am}^2 + ${nc}^2} = \\sqrt{${am * am + nc * nc}} = ${mn}\\text{ cm}` },
            ],
            tip: 'Apenas veas $45^\\circ$ en el vértice recto de un triángulo rectángulo isósceles, los tres segmentos sobre la hipotenusa siempre forman una terna pitagórica.',
            hint: `MN = √(${am}² + ${nc}²) = ${mn} cm.`,
            ...opt,
          };
        }

        const ah = randInt(3, 14);
        const diff = 2 * randInt(2, 11);
        const hc = ah + diff;
        const hm = diff / 2;
        const ac = ah + hc;
        const opt = buildSmartOptions({
          correctTex: String(hm),
          correctRaw: String(hm),
          correctNum: hm,
          distractors: [diff, Math.round(ac / 2), hm + 2, ah],
          unit: 'cm',
        });
        return {
          title: 'Distancia entre altura y mediana',
          graphKey: 'triangulo_oblicuo',
          params: { a: Math.max(6, ah + 3), b: Math.max(8, hc + 2), c: ac },
          prompt: `En un triángulo acutángulo $ABC$ se trazan la altura $BH$ y la mediana $BM$ relativas al lado $AC$. Si $AH = ${ah}\\text{ cm}$ y $HC = ${hc}\\text{ cm}$, halla la longitud del segmento $HM$.`,
          answerNum: hm,
          answerRaw: String(hm),
          formulasUsed: [
            { name: 'Definición de mediana', tex: 'AM = MC = \\frac{AC}{2}', note: 'El punto medio $M$ divide al lado $AC$ en dos segmentos exactamente iguales.' },
            { name: 'Distancia entre pie de altura y punto medio', tex: 'HM = |AM - AH| = \\frac{|HC - AH|}{2}', note: 'Mide la separación entre la altura y la mediana trazadas desde el mismo vértice.' },
          ],
          steps: [
            { title: 'Calcular la longitud total de $AC$', text: 'Como el triángulo es acutángulo, el pie $H$ cae dentro de $AC$, así que sumamos ambos tramos:', tex: `AC = AH + HC = ${ah} + ${hc} = ${ac}\\text{ cm}` },
            { title: 'Ubicar el punto medio $M$', text: 'La mediana $BM$ llega al punto medio $M$ de $AC$, por lo que $AM$ es la mitad de $AC$:', tex: `AM = \\frac{${ac}}{2} = ${ac / 2}\\text{ cm}` },
            { title: 'Hallar el segmento $HM$', text: 'Restamos $AH$ de $AM$ para obtener la distancia entre ambos pies:', tex: `HM = |AM - AH| = \\left|${ac / 2} - ${ah}\\right| = ${hm}\\text{ cm}` },
          ],
          tip: 'Como atajo PUCP, la distancia entre altura y mediana siempre es la semidiferencia de las proyecciones: $\\frac{|HC - AH|}{2}$.',
          hint: `AM = (${ah}+${hc})/2 = ${ac / 2} cm → HM = ${ac / 2} − ${ah} = ${hm} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_tri_puntos_notables',
      topic: 'Triángulos',
      levels: ['avanzado'],
      targets: ['medianas_perp', 'ortocentro_circuncentro'],
      title: 'Puntos notables: baricentro, ortocentro y circuncentro',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm',
      tex: 'AG = \\frac{2}{3}AM,\\; BH = 2\\cdot OM',
      build({ level, targetId }) {
        const [a0, b0, c0] = pickOne([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
        if (targetId === 'ortocentro_circuncentro') {
          const k = randInt(1, 4);
          const om = k * a0;
          const bh = 2 * om;
          const cm = k * b0;
          const ac = 2 * cm;
          const R = k * c0;
          const opt = buildSmartOptions({
            correctTex: String(R),
            correctRaw: String(R),
            correctNum: R,
            distractors: [bh, Math.round(Math.hypot(bh, cm)), cm + om, R + k],
            unit: 'cm',
          });
          return {
            title: 'Relación entre ortocentro y circuncentro',
            params: { a: Math.max(5, R - 1), b: Math.max(6, R), c: ac },
            prompt: `En un triángulo acutángulo $ABC$ de ortocentro $H$ y circuncentro $O$, se sabe que $BH = ${bh}\\text{ cm}$ y $AC = ${ac}\\text{ cm}$. Calcula el circunradio del triángulo $ABC$.`,
            answerNum: R,
            answerRaw: String(R),
            formulasUsed: [
              { name: 'Propiedad ortocentro-circuncentro (Euler)', tex: 'BH = 2\\cdot OM', note: 'La distancia del vértice $B$ al ortocentro $H$ es el doble de la distancia del circuncentro $O$ al lado opuesto $AC$.' },
              { name: 'Teorema de Pitágoras en $\\triangle OMC$', tex: 'R^2 = OM^2 + \\left(\\frac{AC}{2}\\right)^2', note: 'Donde $R = OC$ es el circunradio y $M$ es el punto medio de $AC$.' },
            ],
            steps: [
              { title: 'Hallar la distancia $OM$', text: 'Si $M$ es el punto medio de $AC$, la mediatriz $OM$ mide exactamente la mitad del segmento $BH$:', tex: `OM = \\frac{BH}{2} = \\frac{${bh}}{2} = ${om}\\text{ cm}` },
              { title: 'Hallar el semilado $CM$', text: `Como $OM \\perp AC$ por ser mediatriz, $M$ biseca a $AC$:`, tex: `CM = \\frac{${ac}}{2} = ${cm}\\text{ cm}` },
              { title: 'Aplicar Pitágoras para el circunradio $R$', text: 'En el triángulo rectángulo $OMC$, la hipotenusa $OC$ es el circunradio $R$:', tex: `R = \\sqrt{${om}^2 + ${cm}^2} = ${R}\\text{ cm}` },
            ],
            tip: 'Memoriza esta dupla clásica de admisión PUCP: $BH = 2\\cdot OM$, que conecta al instante el ortocentro con el circuncentro.',
            hint: `OM = BH/2 = ${om} cm, CM = ${cm} cm → R = √(${om}² + ${cm}²) = ${R} cm.`,
            ...opt,
          };
        }

        const k = randInt(1, 4);
        const ag = 2 * k * a0;
        const bg = 2 * k * b0;
        const am = 3 * k * a0;
        const bn = 3 * k * b0;
        const ab = 2 * k * c0;
        const opt = buildSmartOptions({
          correctTex: String(ab),
          correctRaw: String(ab),
          correctNum: ab,
          distractors: [k * c0, 3 * k * c0, ag + bg, ab + 2 * k],
          unit: 'cm',
        });
        return {
          title: 'Medianas perpendiculares y baricentro',
          params: { a: ab, b: Math.max(6, am), c: Math.max(6, bn) },
          ...(level !== 'deco'
            ? {
                diagram: {
                  type: 'notable_baricentro_90',
                  data: { am: `${am}`, bn: `${bn}`, ab: 'x' },
                },
              }
            : {}),
          prompt: `En un triángulo $ABC$, las medianas $AM$ y $BN$ se cortan perpendicularmente. Si $AM = ${am}\\text{ cm}$ y $BN = ${bn}\\text{ cm}$, calcula la longitud del lado $AB$.`,
          answerNum: ab,
          answerRaw: String(ab),
          formulasUsed: [
            { name: 'Propiedad del baricentro ($2:1$)', tex: 'AG = \\frac{2}{3}AM,\\quad BG = \\frac{2}{3}BN', note: 'El baricentro $G$ divide a cada mediana en razón $2:1$ medido desde el vértice hacia el punto medio.' },
            { name: 'Teorema de Pitágoras', tex: 'AB^2 = AG^2 + BG^2', note: 'Aplicable en $\\triangle AGB$ porque las medianas se cortan formando $90^\\circ$ en $G$.' },
          ],
          steps: [
            { title: 'Identificar el baricentro $G$', text: 'El punto de corte de las medianas $AM$ y $BN$ es el baricentro $G$, ubicado a $\\frac{2}{3}$ de cada vértice:' },
            { title: 'Calcular los catetos $AG$ y $BG$', text: 'Tomamos los dos tercios de cada mediana conocida:', tex: `AG = \\frac{2}{3}(${am}) = ${ag}\\text{ cm},\\quad BG = \\frac{2}{3}(${bn}) = ${bg}\\text{ cm}` },
            { title: 'Aplicar Pitágoras en $\\triangle AGB$', text: 'Como $AM \\perp BN$, $\\triangle AGB$ es rectángulo en $G$ y su hipotenusa es $AB$:', tex: `AB = \\sqrt{${ag}^2 + ${bg}^2} = ${ab}\\text{ cm}` },
          ],
          tip: 'No olvides multiplicar por $\\frac{2}{3}$ antes de aplicar Pitágoras; un error clásico es usar las medianas completas $AM$ y $BN$.',
          hint: `AG = ${ag} cm, BG = ${bg} cm → AB = √(${ag}² + ${bg}²) = ${ab} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_tri_semejanza',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['cuadrado_inscrito', 'prolongacion_trapecio'],
      title: 'Semejanza de triángulos',
      graphKey: 'triangulo_oblicuo',
      unit: 'm',
      tex: 'L = \\frac{b \\cdot h}{b + h}',
      build({ isDeco, targetId }) {
        if (targetId === 'prolongacion_trapecio') {
          const b = randInt(4, 12);
          const B = b + randInt(3, 10);
          const h = randInt(4, 14);
          const num = b * h;
          const den = B - b;
          const g = gcd(num, den);
          const texAns = formatFrac(num, den);
          const rawAns = g === den ? String(num / den) : `${num / g}/${den / g}`;
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: num / den,
            distractors: [
              { tex: formatFrac(B * h, den), raw: formatFracRaw(B * h, den), num: (B * h) / den },
              { tex: formatFrac(num, B + b), raw: formatFracRaw(num, B + b), num: num / (B + b) },
              { tex: formatFrac(B * h, B + b), raw: formatFracRaw(B * h, B + b), num: (B * h) / (B + b) },
            ],
            unit: 'm',
          });
          return {
            title: 'Prolongación de lados en un trapecio',
            graphKey: 'trapecio',
            params: { B, b, h },
            prompt: isDeco
              ? `Un muro de contención tiene sección trapezoidal de base mayor $${B}\\text{ m}$, base menor superior $${b}\\text{ m}$ y altura $${h}\\text{ m}$. Si se prolongan sus lados laterales inclinados hasta intersectarse, ¿a qué altura sobre la base menor se encuentra el punto de cruce?`
              : `En un trapecio de bases $${B}\\text{ m}$ y $${b}\\text{ m}$ y altura $${h}\\text{ m}$, se prolongan los lados no paralelos hasta cortarse en un punto $P$. Calcula la altura del triángulo formado sobre la base menor.`,
            answerNum: num / den,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Semejanza de triángulos (Criterio AA)', tex: '\\frac{H}{H + h} = \\frac{b}{B}', note: 'Donde $H$ es la altura del triángulo superior sobre la base menor $b$, y $H + h$ la del triángulo total sobre $B$.' },
            ],
            steps: [
              { title: 'Identificar los triángulos semejantes', text: 'Al ser paralelas las bases $b$ y $B$, el triángulo pequeño formado sobre la base menor es semejante al triángulo grande que llega hasta la base mayor.' },
              { title: 'Plantear la proporción de alturas y bases', text: 'Igualamos la razón de alturas con la razón de bases correspondientes:', tex: `\\frac{H}{H + ${h}} = \\frac{${b}}{${B}}` },
              { title: 'Despejar la altura $H$', text: 'Multiplicamos en cruz, agrupamos $H$ y simplificamos:', tex: `${B}H = ${b}H + ${b * h} \\implies ${den}H = ${num} \\implies H = ${texAns}\\text{ m}` },
            ],
            tip: 'Asegúrate de usar la altura TOTAL $(H + h)$ para la base mayor $B$, nunca solo $h$.',
            hint: `H/(H + ${h}) = ${b}/${B} → H = ${rawAns} m.`,
            ...opt,
          };
        }

        const b = randInt(6, 18);
        const h = randInt(4, 15);
        const num = b * h;
        const den = b + h;
        const g = gcd(num, den);
        const texAns = formatFrac(num, den);
        const rawAns = g === den ? String(num / den) : `${num / g}/${den / g}`;
        const opt = buildSmartOptions({
          correctTex: texAns,
          correctRaw: rawAns,
          correctNum: num / den,
          distractors: [
            { tex: formatFrac(num, 2), raw: num % 2 === 0 ? String(num / 2) : `${num}/2`, num: num / 2 },
            { tex: formatFrac(b + h, 2), raw: (b + h) % 2 === 0 ? String((b + h) / 2) : `${b + h}/2`, num: (b + h) / 2 },
            { tex: formatFrac(Math.abs(b - h) || 2, 2), raw: String((Math.abs(b - h) || 2) / 2), num: (Math.abs(b - h) || 2) / 2 },
          ],
          unit: 'm',
        });
        return {
          title: 'Cuadrado inscrito en un triángulo',
          params: { a: b, b: h, c: Math.max(b, h) + 2 },
          prompt: isDeco
            ? `Un diseñador coloca una ventana cuadrada dentro de un frontón triangular de $${b}\\text{ m}$ de base y $${h}\\text{ m}$ de altura, apoyando un lado del cuadrado sobre la base y sus otros dos vértices en los lados inclinados. ¿Cuánto mide el lado de la ventana?`
            : `En un triángulo cuya base mide $${b}\\text{ m}$ y su altura relativa mide $${h}\\text{ m}$, se inscribe un cuadrado con un lado contenido en dicha base. Calcula el lado del cuadrado.`,
          answerNum: num / den,
          answerRaw: rawAns,
          formulasUsed: [
            { name: 'Semejanza de triángulos (lado paralelo a la base)', tex: '\\frac{h - L}{h} = \\frac{L}{b} \\implies L = \\frac{b \\cdot h}{b + h}', note: 'Donde $L$ es el lado del cuadrado inscrito, $b$ la base y $h$ la altura del triángulo.' },
          ],
          steps: [
            { title: 'Comparar el triángulo superior con el total', text: 'El lado superior del cuadrado es paralelo a la base $b$, por lo que el triángulo pequeño encima del cuadrado (de altura $h - L$ y base $L$) es semejante al triángulo total.' },
            { title: 'Plantear la proporción', text: 'Igualamos la razón de alturas con la razón de bases:', tex: `\\frac{${h} - L}{${h}} = \\frac{L}{${b}}` },
            { title: 'Despejar el lado $L$', text: 'Multiplicamos en cruz y agrupamos los términos con $L$:', tex: `${b}(${h} - L) = ${h}L \\implies ${num} = (${b} + ${h})L \\implies L = ${texAns}\\text{ m}` },
          ],
          tip: 'El lado del cuadrado inscrito siempre es la media armónica mitad: $\\frac{bh}{b+h}$, nunca el promedio $\\frac{b+h}{2}$.',
          hint: `(h − L)/h = L/b → L = (${b}·${h})/(${b}+${h}) = ${rawAns} m.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_tri_proporcionalidad',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'deco'],
      targets: ['romboide_alturas', 'incentro_razon'],
      title: 'Proporcionalidad geométrica',
      graphKey: 'cuadrilatero',
      unit: 'cm',
      tex: 'AB\\cdot h_1 = BC\\cdot h_2',
      build({ isDeco, targetId }) {
        if (targetId === 'incentro_razon') {
          const ab = randInt(5, 14);
          const bc = randInt(5, 14);
          const maxC = ab + bc - 2;
          const minC = Math.abs(ab - bc) + 2;
          const ac = randInt(Math.max(4, minC), Math.max(4, maxC));
          const num = ab + bc;
          const g = gcd(num, ac);
          const texAns = formatFrac(num, ac);
          const rawAns = g === ac ? String(num / ac) : `${num / g}/${ac / g}`;
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: num / ac,
            distractors: [
              { tex: formatFrac(ac, num), raw: formatFracRaw(ac, num), num: ac / num },
              { tex: formatFrac(ab, bc), raw: formatFracRaw(ab, bc), num: ab / bc },
              { tex: formatFrac(num + ac, ac), raw: formatFracRaw(num + ac, ac), num: (num + ac) / ac },
            ],
            unit: '',
          });
          return {
            title: 'Razón determinada por el incentro',
            graphKey: 'triangulo_oblicuo',
            unit: '',
            params: { a: ab, b: bc, c: ac },
            prompt: `En un triángulo $ABC$ de incentro $I$ y lados $AB = ${ab}\\text{ cm}$, $BC = ${bc}\\text{ cm}$ y $AC = ${ac}\\text{ cm}$, se traza la bisectriz interior $BD$ ($D \\in AC$). Calcula la razón $\\frac{IB}{ID}$.`,
            answerNum: num / ac,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Teorema de la bisectriz interior', tex: '\\frac{AD}{DC} = \\frac{AB}{BC}', note: 'La bisectriz divide al lado opuesto en segmentos proporcionales a los lados adyacentes.' },
              { name: 'Teorema del incentro', tex: '\\frac{IB}{ID} = \\frac{AB + BC}{AC}', note: 'Donde $I$ es el incentro y $BD$ la bisectriz interior relativa al lado $AC$.' },
            ],
            steps: [
              { title: 'Recordar la composición de bisectrices', text: 'Al trazar la bisectriz interior $AI$ sobre $\\triangle ABD$, el segmento $BD$ queda dividido por el incentro $I$ en la razón de los lados adyacentes al vértice $B$ respecto al lado opuesto $AC$.' },
              { title: 'Aplicar la propiedad del incentro', text: 'Expresamos la razón $\\frac{IB}{ID}$ en términos de los tres lados del triángulo:', tex: `\\frac{IB}{ID} = \\frac{AB + BC}{AC}` },
              { title: 'Sustituir y simplificar', text: 'Reemplazamos los valores de los lados:', tex: `\\frac{IB}{ID} = \\frac{${ab} + ${bc}}{${ac}} = ${texAns}` },
            ],
            tip: 'En la razón del incentro $\\frac{IB}{ID}$, el numerador suma los dos lados que concurren en el vértice $B$ y el denominador es el lado opuesto $AC$.',
            hint: `IB/ID = (AB + BC)/AC = (${ab} + ${bc})/${ac} = ${rawAns}.`,
            ...opt,
          };
        }

        const k = randInt(2, 5);
        const ab = k * randInt(4, 7);
        const bc = k * randInt(3, 6);
        const h1 = randInt(3, 8) * (bc / gcd(ab, bc));
        const h2 = (ab * h1) / bc;
        const opt = buildSmartOptions({
          correctTex: String(h2),
          correctRaw: String(h2),
          correctNum: h2,
          distractors: [Math.round((bc * h1) / ab), h1 + Math.abs(ab - bc), Math.round((ab + bc) / 2), h2 + 2, h2 + 4, Math.max(1, h2 - 2)],
          unit: 'cm',
        });
        return {
          title: 'Alturas en un romboide',
          params: { a: ab, b: bc, h: Math.min(h1, h2) },
          prompt: isDeco
            ? `Una pieza metálica en forma de romboide $ABCD$ tiene lados $AB = ${ab}\\text{ cm}$ y $BC = ${bc}\\text{ cm}$. Si la distancia perpendicular entre los lados de longitud $AB$ es $${h1}\\text{ cm}$, ¿cuál es la distancia entre los otros dos lados opuestos?`
            : `En un paralelogramo $ABCD$, $AB = ${ab}\\text{ cm}$ y $BC = ${bc}\\text{ cm}$. Si la altura relativa al lado $AB$ mide $${h1}\\text{ cm}$, calcula la altura relativa al lado $BC$.`,
          answerNum: h2,
          answerRaw: String(h2),
          formulasUsed: [
            { name: 'Área del paralelogramo (doble base)', tex: 'S = AB \\cdot h_1 = BC \\cdot h_2', note: 'El área no cambia al elegir cualquiera de los dos pares de lados paralelos como base.' },
          ],
          steps: [
            { title: 'Igualar dos expresiones del área', text: 'Calculamos el área del paralelogramo primero usando como base $AB$ con su altura $h_1$, y luego usando como base $BC$ con su altura $h_2$:', tex: `AB \\cdot h_1 = BC \\cdot h_2` },
            { title: 'Sustituir los datos conocidos', text: 'Reemplazamos las longitudes de los lados y la altura dada:', tex: `${ab} \\cdot ${h1} = ${bc} \\cdot h_2` },
            { title: 'Despejar $h_2$', text: `Dividimos el producto $${ab * h1}$ entre $${bc}$:`, tex: `h_2 = \\frac{${ab * h1}}{${bc}} = ${h2}\\text{ cm}` },
          ],
          tip: 'A lado más corto le corresponde la altura más larga y viceversa: comprueba que tu respuesta mantenga esa proporción inversa.',
          hint: `${ab} × ${h1} = ${bc} × h₂ → h₂ = ${h2} cm.`,
          ...opt,
        };
      },
    },

    // ==================== 3. POLÍGONOS Y CUADRILÁTEROS (3 plantillas PUCP) ====================
    {
      tplId: 'pucp_poli_regulares',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['int_ext', 'var_diagonales', 'suma_desde_diag'],
      title: 'Polígonos convexos y regulares',
      graphKey: 'poligono',
      unit: '',
      tex: 'D = \\frac{n(n-3)}{2},\\; S_i = 180^\\circ(n-2)',
      build({ targetId }) {
        if (targetId === 'var_diagonales') {
          const n = randInt(5, 16);
          const m = randInt(2, 5);
          const d1 = (n * (n - 3)) / 2;
          const d2 = ((n + m) * (n + m - 3)) / 2;
          const delta = d2 - d1;
          const opt = buildSmartOptions({
            correctTex: String(n),
            correctRaw: String(n),
            correctNum: n,
            distractors: [n + m, Math.max(4, n - m), n + 2, delta],
            unit: 'lados',
          });
          return {
            title: 'Variación del número de diagonales',
            unit: 'lados',
            params: { n, a: 4 },
            prompt: `Si el número de lados de un polígono convexo aumenta en $${m}$, su número total de diagonales aumenta en $${delta}$. ¿Cuántos lados tiene el polígono original?`,
            answerNum: n,
            answerRaw: String(n),
            formulasUsed: [
              { name: 'Número total de diagonales', tex: 'D(n) = \\frac{n(n - 3)}{2}', note: 'Donde $n$ es el número de lados (y vértices) del polígono convexo.' },
            ],
            steps: [
              { title: 'Plantear la variación de diagonales', text: `Expresamos el total de diagonales del polígono ampliado ($n + ${m}$ lados) menos el del original ($n$ lados):`, tex: `\\frac{(n + ${m})(n + ${m - 3})}{2} - \\frac{n(n - 3)}{2} = ${delta}` },
              { title: 'Desarrollar y cancelar $n^2$', text: 'Multiplicamos ambos miembros por $2$ y desarrollamos los productos; los términos $n^2$ se cancelan:', tex: `(n^2 + ${2 * m - 3}n + ${m * (m - 3)}) - (n^2 - 3n) = ${2 * delta} \\implies ${2 * m}n + ${m * (m - 3)} = ${2 * delta}` },
              { title: 'Despejar $n$', text: `Restamos $${m * (m - 3)}$ y dividimos entre $${2 * m}$:`, tex: `${2 * m}n = ${2 * delta - m * (m - 3)} \\implies n = ${n}\\text{ lados}` },
            ],
            tip: 'En variaciones de diagonales, los términos cuadráticos $n^2$ siempre se cancelan: no te asustes, siempre queda una ecuación lineal.',
            hint: `D(n+${m}) − D(n) = ${delta} → n = ${n} lados.`,
            ...opt,
          };
        }

        if (targetId === 'suma_desde_diag') {
          const n = randInt(6, 18);
          const d = (n * (n - 3)) / 2;
          const si = 180 * (n - 2);
          const opt = buildSmartOptions({
            correctTex: String(si),
            correctRaw: String(si),
            correctNum: si,
            distractors: [180 * n, 180 * (n - 3), 180 * (n - 1), si + 180],
            unit: '°',
          });
          return {
            title: 'Suma de ángulos internos desde diagonales',
            unit: '°',
            params: { n, a: 4 },
            prompt: `Un polígono convexo posee exactamente $${d}$ diagonales en total. Calcula la suma de las medidas de sus ángulos interiores.`,
            answerNum: si,
            answerRaw: String(si),
            formulasUsed: [
              { name: 'Total de diagonales', tex: 'D = \\frac{n(n - 3)}{2}', note: 'Relaciona el número de diagonales $D$ con el número de lados $n$.' },
              { name: 'Suma de ángulos interiores', tex: 'S_i = 180^\\circ(n - 2)', note: 'Válida para todo polígono convexo de $n$ lados.' },
            ],
            steps: [
              { title: 'Plantear el producto $n(n - 3)$', text: `Multiplicamos el total de diagonales por $2$ para buscar dos enteros que se diferencien en $3$:`, tex: `\\frac{n(n - 3)}{2} = ${d} \\implies n(n - 3) = ${2 * d}` },
              { title: 'Determinar el número de lados $n$', text: `Descomponiendo $${2 * d} = ${n} \\cdot ${n - 3}$, obtenemos inmediatamente $n = ${n}$ lados.` },
              { title: 'Calcular la suma de ángulos interiores', text: 'Reemplazamos $n$ en la fórmula de $S_i$:', tex: `S_i = 180^\\circ(${n} - 2) = ${si}^\\circ` },
            ],
            tip: 'En lugar de aplicar la fórmula cuadrática para $n(n-3) = 2D$, factoriza $2D$ mentalmente en dos números separados por $3$ unidades.',
            hint: `n(n−3)/2 = ${d} → n = ${n} → S_i = 180°(${n}−2) = ${si}°.`,
            ...opt,
          };
        }

        const k = randInt(2, 8);
        const n = 2 * k + 2;
        const d = (n * (n - 3)) / 2;
        const opt = buildSmartOptions({
          correctTex: String(d),
          correctRaw: String(d),
          correctNum: d,
          distractors: [n, n * (n - 3), ((n + 2) * (n - 1)) / 2, d + n],
          unit: 'diagonales',
        });
        return {
          title: 'Polígono regular: ángulo interior y exterior',
          unit: 'diagonales',
          params: { n, a: 4 },
          prompt: `En un polígono regular, la medida de un ángulo interior es $${k}$ veces la medida de un ángulo exterior. ¿Cuántas diagonales tiene en total?`,
          answerNum: d,
          answerRaw: String(d),
          formulasUsed: [
            { name: 'Par lineal y ángulo exterior regular', tex: 'i + e = 180^\\circ,\\quad e = \\frac{360^\\circ}{n}', note: 'En todo polígono regular de $n$ lados, el ángulo exterior $e$ divide a $360^\\circ$ entre $n$.' },
            { name: 'Total de diagonales', tex: 'D = \\frac{n(n - 3)}{2}', note: 'Número total de diagonales trazadas desde todos los vértices.' },
          ],
          steps: [
            { title: 'Hallar el ángulo exterior $e$', text: `En cada vértice, el ángulo interior $i$ y el exterior $e$ son suplementarios. Como $i = ${k}e$, tenemos:`, tex: `${k}e + e = 180^\\circ \\implies ${k + 1}e = 180^\\circ` },
            { title: 'Determinar el número de lados $n$', text: 'Como $e = \\frac{360^\\circ}{n}$, despejamos $n$ directamente sin necesidad de aproximar $e$:', tex: `n = \\frac{360^\\circ}{e} = 2(${k + 1}) = ${n}\\text{ lados}` },
            { title: 'Calcular el total de diagonales', text: `Sustituimos $n = ${n}$ en la fórmula de diagonales:`, tex: `D = \\frac{${n}(${n} - 3)}{2} = ${d}` },
          ],
          tip: 'Si $i = k\\cdot e$ en un polígono regular, el número de lados siempre es $n = 2(k + 1)$: ¡atajo instantáneo!',
          hint: `i = ${k}e y i+e = 180° → n = ${n} → D = ${n}(${n}−3)/2 = ${d}.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_cuad_rombo_trapecio',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['rombo_perim', 'trapecio_diag_perp'],
      title: 'Rombo y trapecio métrico',
      graphKey: 'cuadrilatero',
      unit: 'm',
      tex: 'B + b = \\sqrt{d_1^2 + d_2^2}',
      build({ isDeco, targetId }) {
        if (targetId === 'trapecio_diag_perp') {
          const [a0, b0, c0] = pickOne([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
          const k = randInt(1, 3);
          const d1 = 2 * k * a0;
          const d2 = 2 * k * b0;
          const sumBases = 2 * k * c0;
          const med = sumBases / 2;
          const opt = buildSmartOptions({
            correctTex: String(med),
            correctRaw: String(med),
            correctNum: med,
            distractors: [sumBases, Math.round((d1 + d2) / 2), med + k, d2],
            unit: 'm',
          });
          return {
            title: 'Mediana de un trapecio con diagonales perpendiculares',
            graphKey: 'trapecio',
            params: { B: Math.round(sumBases * 0.65), b: Math.round(sumBases * 0.35), h: Math.round((d1 * d2) / sumBases) },
            prompt: `En un trapecio cuyas diagonales son perpendiculares entre sí y miden $${d1}\\text{ m}$ y $${d2}\\text{ m}$, calcula la longitud de su mediana.`,
            answerNum: med,
            answerRaw: String(med),
            formulasUsed: [
              { name: 'Teorema de Pitágoras', tex: 'B + b = \\sqrt{d_1^2 + d_2^2}', note: 'Al trasladar una diagonal paralelamente, las diagonales $d_1, d_2$ forman un triángulo rectángulo cuya hipotenusa es la suma de bases $B + b$.' },
              { name: 'Mediana del trapecio', tex: 'm = \\frac{B + b}{2}', note: 'La mediana une los puntos medios de los lados no paralelos.' },
            ],
            steps: [
              { title: 'Trasladar una diagonal', text: 'Por un vértice de la base menor trazamos una paralela a la otra diagonal hasta cortar la prolongación de la base mayor, formando un paralelogramo auxiliar y un triángulo rectángulo.' },
              { title: 'Calcular la suma de bases $B + b$', text: 'En ese triángulo rectángulo, los catetos miden $d_1$ y $d_2$, y la hipotenusa mide $B + b$:', tex: `B + b = \\sqrt{${d1}^2 + ${d2}^2} = ${sumBases}\\text{ m}` },
              { title: 'Hallar la mediana del trapecio', text: 'Dividimos la suma de las bases entre $2$:', tex: `m = \\frac{B + b}{2} = \\frac{${sumBases}}{2} = ${med}\\text{ m}` },
            ],
            tip: 'En trapecios con diagonales perpendiculares, no intentes hallar $B$ y $b$ por separado: halla directamente $B + b$ por Pitágoras y divide entre $2$.',
            hint: `B + b = √(${d1}² + ${d2}²) = ${sumBases} m → mediana = ${med} m.`,
            ...opt,
          };
        }

        const cfg = pickOne([
          { ang: 120, agudo: 60, type: 'r3' },
          { ang: 135, agudo: 45, type: 'r2' },
          { ang: 127, agudo: 53, type: '53' },
          { ang: 143, agudo: 37, type: '37' },
        ]);
        const k = randInt(2, 6);
        let h, sideTex, sideRaw, sideNum, perimTex, perimRaw, perimNum;
        if (cfg.type === 'r3') {
          h = 3 * k;
          const sCoef = 2 * k;
          sideTex = `${sCoef}\\sqrt{3}`;
          sideRaw = `${sCoef}√3`;
          sideNum = sCoef * Math.sqrt(3);
          perimTex = `${4 * sCoef}\\sqrt{3}`;
          perimRaw = `${4 * sCoef}√3`;
          perimNum = 4 * sideNum;
        } else if (cfg.type === 'r2') {
          h = 2 * k;
          const sCoef = 2 * k;
          sideTex = `${sCoef}\\sqrt{2}`;
          sideRaw = `${sCoef}√2`;
          sideNum = sCoef * Math.sqrt(2);
          perimTex = `${4 * sCoef}\\sqrt{2}`;
          perimRaw = `${4 * sCoef}√2`;
          perimNum = 4 * sideNum;
        } else if (cfg.type === '53') {
          h = 4 * k;
          const side = 5 * k;
          sideTex = String(side);
          sideRaw = String(side);
          sideNum = side;
          perimTex = String(4 * side);
          perimRaw = String(4 * side);
          perimNum = 4 * side;
        } else {
          h = 3 * k;
          const side = 5 * k;
          sideTex = String(side);
          sideRaw = String(side);
          sideNum = side;
          perimTex = String(4 * side);
          perimRaw = String(4 * side);
          perimNum = 4 * side;
        }

        const opt = buildSmartOptions({
          correctTex: perimTex,
          correctRaw: perimRaw,
          correctNum: perimNum,
          distractors: [
            { tex: sideTex, raw: sideRaw, num: sideNum },
            { tex: String(4 * h), raw: String(4 * h), num: 4 * h },
            { tex: String(2 * h), raw: String(2 * h), num: 2 * h },
          ],
          unit: 'm',
        });
        return {
          title: 'Perímetro de un rombo por ángulo notable',
          params: { a: Math.round(sideNum), b: Math.round(sideNum), h },
          prompt: isDeco
            ? `Un parque tiene forma de rombo con un ángulo interior de $${cfg.ang}^\\circ$ y una distancia perpendicular de $${h}\\text{ m}$ entre dos lados opuestos. ¿Cuál es el perímetro del parque?`
            : `En un rombo, uno de sus ángulos interiores mide $${cfg.ang}^\\circ$ y la distancia entre dos lados opuestos es $${h}\\text{ m}$. Calcula su perímetro.`,
          answerNum: perimNum,
          answerRaw: perimRaw,
          formulasUsed: [
            { name: 'Ángulos consecutivos del rombo', tex: '\\alpha + \\beta = 180^\\circ', note: 'Los ángulos interiores consecutivos de todo paralelogramo son suplementarios.' },
            { name: 'Triángulo rectángulo notable', tex: 'h = L \\cdot \\sin(\\theta)', note: 'La distancia perpendicular $h$ entre lados opuestos es el cateto opuesto al ángulo agudo $\\theta$.' },
          ],
          steps: [
            { title: 'Hallar el ángulo agudo del rombo', text: `Como el ángulo dado es obtuso ($${cfg.ang}^\\circ$), su ángulo consecutivo agudo es el suplemento:`, tex: `\\theta = 180^\\circ - ${cfg.ang}^\\circ = ${cfg.agudo}^\\circ` },
            { title: 'Calcular el lado $L$ del rombo', text: `Al trazar la altura $h = ${h}\\text{ m}$ desde un vértice, se forma un triángulo rectángulo notable de $${cfg.agudo}^\\circ$ cuya hipotenusa es el lado $L$:`, tex: `L = \\frac{${h}}{\\sin ${cfg.agudo}^\\circ} = ${sideTex}\\text{ m}` },
            { title: 'Multiplicar por $4$ para el perímetro', text: 'Como los cuatro lados del rombo son iguales:', tex: `2p = 4(${sideTex}) = ${perimTex}\\text{ m}` },
          ],
          tip: 'Si te dan el ángulo obtuso del rombo, pasa primero a su suplemento agudo para usar el triángulo notable sin errores.',
          hint: `Ángulo agudo = ${cfg.agudo}°, lado L = ${sideRaw} m → perímetro = ${perimRaw} m.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_cuad_trazos',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['punto_diag_cuad', 'trapecio_bisectrices'],
      title: 'Trazos auxiliares en cuadriláteros',
      graphKey: 'cuadrilatero',
      unit: 'cm',
      tex: 'BP = \\sqrt{\\frac{a^2 + b^2}{2}}',
      build({ targetId }) {
        if (targetId === 'trapecio_bisectrices') {
          const ab = randInt(5, 16);
          const cd = randInt(4, 15);
          const bc = ab + cd;
          const ad = bc + randInt(2, Math.max(2, bc - 2));
          const med = (ad + bc) / 2;
          const opt = buildSmartOptions({
            correctTex: String(bc),
            correctRaw: String(bc),
            correctNum: bc,
            distractors: [Math.abs(ab - cd) || 2, med, ad - bc, bc + 2],
            unit: 'cm',
          });
          return {
            title: 'Bisectrices concurrentes en la base menor',
            graphKey: 'trapecio',
            params: { B: ad, b: bc, h: Math.max(3, Math.min(ab, cd) - 1) },
            prompt: `En un trapecio $ABCD$ ($BC \\parallel AD$), los lados laterales miden $AB = ${ab}\\text{ cm}$ y $CD = ${cd}\\text{ cm}$. Si las bisectrices interiores de los ángulos $A$ y $D$ se intersecan en un punto $P$ de la base menor $BC$, calcula la longitud de $BC$.`,
            answerNum: bc,
            answerRaw: String(bc),
            formulasUsed: [
              { name: 'Ángulos alternos internos y triángulo isósceles', tex: 'BP = AB,\\quad PC = CD', note: 'Cada bisectriz entre paralelas forma un triángulo isósceles apoyado en la base menor.' },
            ],
            steps: [
              { title: 'Formar el primer triángulo isósceles', text: 'Como $BC \\parallel AD$ y $AP$ es bisectriz de $\\angle A$, por alternos internos se cumple $\\angle BPA = \\angle PAD = \\angle BAP$. Por tanto $\\triangle ABP$ es isósceles y $BP = AB$.' },
              { title: 'Formar el segundo triángulo isósceles', text: 'Análogamente, como $DP$ es bisectriz de $\\angle D$, resulta $\\angle CPD = \\angle PDA = \\angle PDC$, por lo que $\\triangle DCP$ es isósceles y $PC = CD$.' },
              { title: 'Sumar ambos tramos sobre $BC$', text: 'Como $P$ pertenece al segmento $BC$:', tex: `BC = BP + PC = ${ab} + ${cd} = ${bc}\\text{ cm}` },
            ],
            tip: 'Siempre que una bisectriz corte a la paralela opuesta en un trapecio o paralelogramo, busca de inmediato el triángulo isósceles escondido.',
            hint: `ΔABP y ΔDCP son isósceles → BC = ${ab} + ${cd} = ${bc} cm.`,
            ...opt,
          };
        }

        const a = randInt(2, 12);
        const b = a + 2 * randInt(2, 8);
        const sq = (a * a + b * b) / 2;
        const sim = simplifySqrt(sq);
        const rawAns = sim.rad === 1 ? String(sim.coef) : (sim.coef === 1 ? `√${sim.rad}` : `${sim.coef}√${sim.rad}`);
        const sideApprox = Math.round((a + b) / Math.SQRT2);
        const opt = buildSmartOptions({
          correctTex: sim.tex,
          correctRaw: rawAns,
          correctNum: sim.num,
          distractors: [
            { tex: String((a + b) / 2), raw: String((a + b) / 2), num: (a + b) / 2 },
            { tex: String((b - a) / 2), raw: String((b - a) / 2), num: (b - a) / 2 },
            { tex: simplifySqrt(a * a + b * b).tex, raw: `${a}²+${b}²`, num: Math.hypot(a, b) },
          ],
          unit: 'cm',
        });
        return {
          title: 'Distancia a un vértice desde la diagonal del cuadrado',
          params: { a: sideApprox, b: sideApprox, h: sideApprox },
          prompt: `En un cuadrado $ABCD$, se ubica un punto $P$ sobre la diagonal $AC$ tal que $AP = ${a}\\text{ cm}$ y $PC = ${b}\\text{ cm}$. Calcula la longitud del segmento $BP$.`,
          answerNum: sim.num,
          answerRaw: rawAns,
          formulasUsed: [
            { name: 'Diagonales del cuadrado', tex: 'AC \\perp BD,\\quad AO = BO = \\frac{AC}{2}', note: 'Las diagonales de un cuadrado son iguales, perpendiculares y se bisecan en el centro $O$.' },
            { name: 'Teorema de Pitágoras en $\\triangle BOP$', tex: 'BP^2 = BO^2 + OP^2', note: 'Donde $O$ es el centro del cuadrado.' },
          ],
          steps: [
            { title: 'Trazar la segunda diagonal $BD$', text: `Trazamos $BD$, que corta perpendicularmente a $AC$ en su punto medio $O$. Como $AC = ${a} + ${b} = ${a + b}\\text{ cm}$, las semidiagonales miden:`, tex: `AO = BO = \\frac{${a + b}}{2} = ${(a + b) / 2}\\text{ cm}` },
            { title: 'Hallar el cateto $OP$', text: 'Restamos $AP$ de la semidiagonal $AO$ para obtener la distancia de $P$ al centro $O$:', tex: `OP = ${(a + b) / 2} - ${a} = ${(b - a) / 2}\\text{ cm}` },
            { title: 'Aplicar Pitágoras en $\\triangle BOP$', text: 'Como $BO \\perp AC$, hallamos la hipotenusa $BP$ y simplificamos la raíz:', tex: `BP = \\sqrt{${(a + b) / 2}^2 + ${(b - a) / 2}^2} = \\sqrt{${sq}} = ${sim.tex}\\text{ cm}` },
          ],
          tip: 'En un cuadrado, cuando te den un punto sobre una diagonal, traza siempre la otra diagonal: aparece un ángulo de $90^\\circ$ en el centro.',
          hint: `BO = ${(a + b) / 2} cm, OP = ${(b - a) / 2} cm → BP = √${sq} = ${rawAns} cm.`,
          ...opt,
        };
      },
    },

    // ==================== 4. CIRCUNFERENCIA (4 plantillas PUCP) ====================
    {
      tplId: 'pucp_circ_tangente_rueda',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['tangente_comun', 'rueda_escalon'],
      title: 'Tangencia y distancias entre circunferencias',
      graphKey: 'circunferencia',
      unit: 'cm',
      tex: 't = \\sqrt{d^2 - (R - r)^2}',
      build({ isDeco, targetId }) {
        if (targetId === 'rueda_escalon') {
          const h = randInt(3, 12);
          const d = randInt(h + 2, h + 16);
          const num = d * d + h * h;
          const den = 2 * h;
          const g = gcd(num, den);
          const texAns = formatFrac(num, den);
          const rawAns = g === den ? String(num / den) : `${num / g}/${den / g}`;
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: num / den,
            distractors: [
              { tex: formatFrac(num, h), raw: formatFracRaw(num, h), num: num / h },
              { tex: formatFrac(d * d - h * h, den), raw: formatFracRaw(d * d - h * h, den), num: (d * d - h * h) / den },
              { tex: String(d + h), raw: String(d + h), num: d + h },
            ],
            unit: 'cm',
          });
          return {
            title: 'Rueda apoyada contra un escalón',
            params: { r: Math.max(4, Math.round(num / den)) },
            prompt: isDeco
              ? `Una rueda circular descansa sobre el piso horizontal y topa contra la esquina superior de un escalón rectangular de $${h}\\text{ cm}$ de altura. Si la distancia horizontal entre el punto de apoyo en el piso y la cara vertical del escalón es $${d}\\text{ cm}$, calcula el radio de la rueda.`
              : `Una circunferencia es tangente a una recta horizontal en $T$ y pasa por un punto $P$ situado a $${h}\\text{ cm}$ sobre la recta y a $${d}\\text{ cm}$ horizontalmente de $T$. Halla el radio de la circunferencia.`,
            answerNum: num / den,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Radio perpendicular a la tangente', tex: 'OT \\perp \\text{piso}', note: 'El centro $O$ se ubica exactamente a altura $R$ sobre el punto de apoyo $T$.' },
              { name: 'Teorema de Pitágoras', tex: '(R - h)^2 + d^2 = R^2', note: 'Donde $R$ es el radio de la rueda, $h$ la altura del escalón y $d$ la distancia horizontal.' },
            ],
            steps: [
              { title: 'Ubicar el centro $O$ y proyectar', text: `Como el radio al punto de tangencia en el piso es vertical, el centro $O$ está a altura $R$. Al trazar la horizontal desde la esquina del escalón hasta $OT$, la diferencia vertical es $R - ${h}$ y la distancia horizontal es $${d}$.` },
              { title: 'Aplicar Pitágoras al radio $OP = R$', text: 'La hipotenusa del triángulo rectángulo formado es el radio hacia la esquina del escalón:', tex: `(R - ${h})^2 + ${d}^2 = R^2` },
              { title: 'Desarrollar y despejar $R$', text: 'Al expandir el binomio se cancela $R^2$ en ambos lados, quedando una ecuación lineal:', tex: `R^2 - ${2 * h}R + ${h * h} + ${d * d} = R^2 \\implies ${2 * h}R = ${num} \\implies R = ${texAns}\\text{ cm}` },
            ],
            tip: 'No temas al cuadrado $(R - h)^2 = R^2 - 2Rh + h^2$: el $R^2$ siempre se cancela y despejas $R$ en un solo paso.',
            hint: `(R − ${h})² + ${d}² = R² → R = (${d}² + ${h}²)/(2·${h}) = ${rawAns} cm.`,
            ...opt,
          };
        }

        const [a0, b0, c0] = pickOne([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
        const k = randInt(1, 3);
        const diffR = k * a0;
        const t = k * b0;
        const d = k * c0;
        const r = randInt(2, Math.max(3, Math.floor((d - diffR - 2) / 2)));
        const R = r + diffR;
        const opt = buildSmartOptions({
          correctTex: String(t),
          correctRaw: String(t),
          correctNum: t,
          distractors: [Math.round(Math.hypot(d, diffR)), d - (R - r), t + k, R + r],
          unit: 'cm',
        });
        return {
          title: 'Tangente común exterior a dos circunferencias',
          params: { r: R, r2: r },
          prompt: `Dos circunferencias exteriores de radios $R = ${R}\\text{ cm}$ y $r = ${r}\\text{ cm}$ tienen sus centros separados por una distancia de $${d}\\text{ cm}$. Calcula la longitud del segmento tangente común exterior.`,
          answerNum: t,
          answerRaw: String(t),
          formulasUsed: [
            { name: 'Tangente común exterior', tex: 't = \\sqrt{d^2 - (R - r)^2}', note: 'Donde $d$ es la distancia entre centros y $R, r$ los radios de ambas circunferencias.' },
          ],
          steps: [
            { title: 'Trazar radios a los puntos de tangencia', text: 'Los radios $R$ y $r$ trazados hacia los puntos de tangencia son perpendiculares a la tangente común exterior.' },
            { title: 'Formar el rectángulo y triángulo rectángulo auxiliar', text: 'Trazando desde el centro menor una paralela a la tangente común, se forma un triángulo rectángulo de hipotenusa $d = ${d}\\text{ cm}$ y un cateto igual a $R - r = ${R} - ${r} = ${diffR}\\text{ cm}$.' },
            { title: 'Calcular $t$ por Pitágoras', text: 'El otro cateto coincide con el segmento tangente común $t$:', tex: `t = \\sqrt{${d}^2 - (${R} - ${r})^2} = \\sqrt{${d * d - diffR * diffR}} = ${t}\\text{ cm}` },
          ],
          tip: 'Usa $(R - r)$ cuando la tangente es común EXTERIOR, y $(R + r)$ solo cuando la tangente es común INTERIOR (cruzada).',
          hint: `t = √(${d}² − (${R}−${r})²) = ${t} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_circ_inscrita',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['trapecio_inradio', 'rombo_diametro'],
      title: 'Circunferencia inscrita en cuadriláteros',
      graphKey: 'circunferencia',
      unit: 'cm',
      tex: 'r = \\frac{\\sqrt{B\\cdot b}}{2},\\; r^2 = m\\cdot n',
      build({ targetId }) {
        if (targetId === 'rombo_diametro') {
          const m = randInt(2, 12);
          const n = randInt(m + 1, 18);
          const sim = simplifySqrt(m * n);
          const dCoef = 2 * sim.coef;
          const dTex = sim.rad === 1 ? String(dCoef) : `${dCoef}\\sqrt{${sim.rad}}`;
          const dRaw = sim.rad === 1 ? String(dCoef) : `${dCoef}√${sim.rad}`;
          const dNum = 2 * sim.num;
          const opt = buildSmartOptions({
            correctTex: dTex,
            correctRaw: dRaw,
            correctNum: dNum,
            distractors: [
              { tex: sim.tex, raw: sim.rad === 1 ? String(sim.coef) : `${sim.coef === 1 ? '' : sim.coef}√${sim.rad}`, num: sim.num },
              { tex: String(m + n), raw: String(m + n), num: m + n },
              { tex: String(2 * Math.min(m, n)), raw: String(2 * Math.min(m, n)), num: 2 * Math.min(m, n) },
            ],
            unit: 'cm',
          });
          return {
            title: 'Diámetro inscrito en un rombo',
            params: { r: Math.max(3, Math.round(sim.num)) },
            prompt: `En un rombo se inscribe una circunferencia. El punto de tangencia en uno de los lados lo divide en dos segmentos de $${m}\\text{ cm}$ y $${n}\\text{ cm}$. Calcula el diámetro de la circunferencia.`,
            answerNum: dNum,
            answerRaw: dRaw,
            formulasUsed: [
              { name: 'Relación métrica de la altura en triángulo rectángulo', tex: 'r^2 = m \\cdot n', note: 'En el triángulo rectángulo formado por las semidiagonales y el lado del rombo, el inradio $r$ es la altura relativa a la hipotenusa.' },
              { name: 'Diámetro de la circunferencia', tex: 'D = 2r', note: 'El diámetro siempre equivale al doble del radio.' },
            ],
            steps: [
              { title: 'Identificar el triángulo rectángulo en el rombo', text: 'Las diagonales del rombo se cortan perpendicularmente en el centro $O$ de la circunferencia inscrita, y el radio al punto de tangencia es perpendicular al lado.' },
              { title: 'Hallar el inradio $r$', text: 'Por relaciones métricas en el triángulo rectángulo, el cuadrado de la altura $r$ iguala al producto de las proyecciones $m$ y $n$:', tex: `r^2 = ${m} \\cdot ${n} = ${m * n} \\implies r = ${sim.tex}\\text{ cm}` },
              { title: 'Duplicar para obtener el diámetro', text: 'Como el enunciado pide el diámetro y no el radio:', tex: `D = 2r = ${dTex}\\text{ cm}` },
            ],
            tip: 'Error clásico de examen: marcar $r = \\sqrt{mn}$ olvidando multiplicar por $2$ cuando piden el diámetro.',
            hint: `r = √(${m}·${n}) = √${m * n} cm → D = 2r = ${dRaw} cm.`,
            ...opt,
          };
        }

        const b = randInt(4, 12);
        const B = randInt(b + 4, 24);
        const sim = simplifySqrt(B * b);
        const g = gcd(sim.coef, 2);
        const rNum = sim.num / 2;
        let rTex, rRaw;
        if (sim.rad === 1) {
          rTex = formatFrac(sim.coef, 2);
          rRaw = sim.coef % 2 === 0 ? String(sim.coef / 2) : `${sim.coef}/2`;
        } else if (g === 2) {
          const c2 = sim.coef / 2;
          rTex = c2 === 1 ? `\\sqrt{${sim.rad}}` : `${c2}\\sqrt{${sim.rad}}`;
          rRaw = c2 === 1 ? `√${sim.rad}` : `${c2}√${sim.rad}`;
        } else {
          const numTex = sim.coef === 1 ? `\\sqrt{${sim.rad}}` : `${sim.coef}\\sqrt{${sim.rad}}`;
          rTex = `\\frac{${numTex}}{2}`;
          rRaw = sim.coef === 1 ? `√${sim.rad}/2` : `${sim.coef}√${sim.rad}/2`;
        }
        const opt = buildSmartOptions({
          correctTex: rTex,
          correctRaw: rRaw,
          correctNum: rNum,
          distractors: [
            { tex: sim.tex, raw: sim.raw, num: sim.num },
            { tex: formatFrac(B + b, 4), raw: formatFracRaw(B + b, 4), num: (B + b) / 4 },
            { tex: formatFrac(B - b, 2), raw: formatFracRaw(B - b, 2), num: (B - b) / 2 },
          ],
          unit: 'cm',
        });
        return {
          title: 'Inradio de un trapecio isósceles',
          graphKey: 'trapecio',
          params: { B, b, h: Math.max(4, Math.round(sim.num)) },
          prompt: `En un trapecio isósceles circunscrito a una circunferencia, sus bases miden $${B}\\text{ cm}$ y $${b}\\text{ cm}$. Calcula el radio de dicha circunferencia.`,
          answerNum: rNum,
          answerRaw: rRaw,
          formulasUsed: [
            { name: 'Teorema de Pitot', tex: '2L = B + b', note: 'En todo cuadrilátero circunscrito, la suma de lados opuestos es igual; al ser isósceles, ambos lados laterales miden $L$.' },
            { name: 'Inradio de trapecio isósceles circunscrito', tex: '2r = \\sqrt{B \\cdot b} \\implies r = \\frac{\\sqrt{B \\cdot b}}{2}', note: 'La altura del trapecio coincide con el diámetro $2r$ de la circunferencia inscrita.' },
          ],
          steps: [
            { title: 'Hallar el lado lateral $L$ por Pitot', text: 'Como el trapecio está circunscrito, la suma de las bases iguala a la suma de los dos lados laterales iguales:', tex: `2L = ${B} + ${b} \\implies L = ${formatFrac(B + b, 2)}\\text{ cm}` },
            { title: 'Aplicar Pitágoras para la altura $2r$', text: 'Al bajar las alturas desde la base menor, la proyección en la base mayor es $\\frac{B - b}{2}$ y la altura equivale al diámetro $2r$:', tex: `2r = \\sqrt{L^2 - \\left(\\frac{${B} - ${b}}{2}\\right)^2} = \\sqrt{${B} \\cdot ${b}} = ${sim.tex}\\text{ cm}` },
            { title: 'Dividir entre $2$ para el radio', text: 'El radio es la mitad de la altura del trapecio:', tex: `r = ${rTex}\\text{ cm}` },
          ],
          tip: 'Atajo PUCP: en todo trapecio isósceles circunscrito, la altura es la media geométrica de las bases ($h = \\sqrt{Bb}$) y el radio es la mitad.',
          hint: `Altura 2r = √(${B}·${b}) → r = ${rRaw} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_circ_cuadrado_potencia',
      topic: 'Circunferencia',
      levels: ['intermedio', 'avanzado'],
      targets: ['circ_en_cuadrado', 'potencia_sec_tan'],
      title: 'Circunferencia, cuadrado y potencia',
      graphKey: 'circunferencia',
      unit: 'cm',
      tex: 'R = \\frac{5a}{8},\\; PT^2 = PA\\cdot PB',
      build({ level, targetId }) {
        if (targetId === 'potencia_sec_tan') {
          const pa = randInt(3, 12);
          const ab = randInt(4, 16);
          const pb = pa + ab;
          const sim = simplifySqrt(pa * pb);
          const rawAns = sim.rad === 1 ? String(sim.coef) : (sim.coef === 1 ? `√${sim.rad}` : `${sim.coef}√${sim.rad}`);
          const opt = buildSmartOptions({
            correctTex: sim.tex,
            correctRaw: rawAns,
            correctNum: sim.num,
            distractors: [
              { tex: simplifySqrt(pa * ab).tex, raw: simplifySqrt(pa * ab).raw, num: Math.sqrt(pa * ab) },
              { tex: formatFrac(pa + pb, 2), raw: formatFracRaw(pa + pb, 2), num: (pa + pb) / 2 },
              { tex: String(ab), raw: String(ab), num: ab },
            ],
            unit: 'cm',
          });
          return {
            title: 'Tangente y secante desde un punto exterior',
            params: { r: Math.max(4, Math.round(sim.num / 2)) },
            prompt: `Desde un punto exterior $P$ se trazan la tangente $PT$ ($T$ punto de tangencia) y la secante $PAB$ a una circunferencia. Si $PA = ${pa}\\text{ cm}$ y la cuerda $AB = ${ab}\\text{ cm}$, calcula $PT$.`,
            answerNum: sim.num,
            answerRaw: sim.raw,
            formulasUsed: [
              { name: 'Teorema de la tangente y la secante (Potencia)', tex: 'PT^2 = PA \\cdot PB', note: 'Donde $PA$ es la parte externa de la secante y $PB = PA + AB$ es la secante completa.' },
            ],
            steps: [
              { title: 'Calcular la secante completa $PB$', text: 'Sumamos el tramo externo $PA$ y la cuerda interna $AB$ para obtener toda la secante $PB$:', tex: `PB = PA + AB = ${pa} + ${ab} = ${pb}\\text{ cm}` },
              { title: 'Aplicar potencia del punto $P$', text: 'Igualamos el cuadrado de la tangente al producto de la parte externa por la secante total:', tex: `PT^2 = PA \\cdot PB = ${pa} \\cdot ${pb} = ${pa * pb}` },
              { title: 'Extraer y simplificar la raíz', text: 'Tomamos raíz cuadrada positiva:', tex: `PT = \\sqrt{${pa * pb}} = ${sim.tex}\\text{ cm}` },
            ],
            tip: 'Error clásico: multiplicar $PA \\cdot AB$ en lugar de $PA \\cdot PB$. Recuerda siempre incluir toda la secante desde $P$ hasta el segundo corte.',
            hint: `PT² = ${pa}·(${pa}+${ab}) = ${pa * pb} → PT = ${sim.raw} cm.`,
            ...opt,
          };
        }

        const a = randInt(4, 32);
        const num = 5 * a;
        const g = gcd(num, 8);
        const texAns = formatFrac(num, 8);
        const rawAns = g === 8 ? String(num / 8) : `${num / g}/${8 / g}`;
        const opt = buildSmartOptions({
          correctTex: texAns,
          correctRaw: rawAns,
          correctNum: num / 8,
          distractors: [
            { tex: formatFrac(a, 2), raw: formatFracRaw(a, 2), num: a / 2 },
            { tex: formatFrac(3 * a, 4), raw: formatFracRaw(3 * a, 4), num: (3 * a) / 4 },
            { tex: formatFrac(3 * a, 8), raw: formatFracRaw(3 * a, 8), num: (3 * a) / 8 },
          ],
          unit: 'cm',
        });
        return {
          title: 'Circunferencia en un cuadrado',
          params: { r: Math.max(3, Math.round(num / 8)) },
          ...(level !== 'deco'
            ? {
                diagram: {
                  type: 'met_cuadrado_circ',
                  data: { a: `${a} cm`, R: 'R' },
                },
              }
            : {}),
          prompt: `Una circunferencia pasa por dos vértices consecutivos de un cuadrado de lado $${a}\\text{ cm}$ y es tangente al lado opuesto. Halla el radio de la circunferencia.`,
          answerNum: num / 8,
          answerRaw: rawAns,
          formulasUsed: [
            { name: 'Teorema de Pitágoras con simetría', tex: '(a - R)^2 + \\left(\\frac{a}{2}\\right)^2 = R^2', note: 'Donde $a$ es el lado del cuadrado y $R$ el radio de la circunferencia.' },
          ],
          steps: [
            { title: 'Ubicar el centro $O$ por simetría', text: `Por simetría, el centro $O$ dista $\\frac{${a}}{2}$ de los dos lados perpendiculares al lado tangente, y dista $R$ del lado tangente, por lo que su distancia al lado de los vértices es $|${a} - R|$.` },
            { title: 'Plantear Pitágoras hacia un vértice', text: 'El radio $R$ hacia uno de los vértices forma la hipotenusa del triángulo rectángulo:', tex: `(${a} - R)^2 + \\left(\\frac{${a}}{2}\\right)^2 = R^2` },
            { title: 'Desarrollar y despejar $R$', text: 'Al expandir se cancela $R^2$, quedando la relación clásica $R = \\frac{5a}{8}$:', tex: `${a}^2 - ${2 * a}R + \\frac{${a * a}}{4} = 0 \\implies R = \\frac{5(${a})}{8} = ${texAns}\\text{ cm}` },
          ],
          tip: 'Propiedad clásica PUCP: el radio de esta circunferencia siempre es $\\frac{5}{8}$ del lado del cuadrado.',
          hint: `(a − R)² + (a/2)² = R² → R = 5a/8 = ${rawAns} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_circ_angulos',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['cuerdas_perp', 'secantes_cuerdas'],
      title: 'Ángulos y arcos en la circunferencia',
      graphKey: 'circunferencia',
      unit: '°',
      tex: 'x = \\frac{m\\widehat{AB} \\pm m\\widehat{CD}}{2}',
      build({ targetId }) {
        if (targetId === 'secantes_cuerdas') {
          const cd = randInt(24, 68);
          const alpha = randInt(18, 44);
          const ab = cd + 2 * alpha;
          const theta = (ab + cd) / 2;
          const opt = buildSmartOptions({
            correctTex: String(theta),
            correctRaw: String(theta),
            correctNum: theta,
            distractors: [ab, Math.round((ab - cd) / 2), 180 - theta, theta + 10],
            unit: '°',
          });
          return {
            title: 'Secantes exteriores y cruce de cuerdas',
            params: { r: 5 },
            prompt: `Desde un punto exterior $P$ se trazan las secantes $PAB$ y $PDC$ a una circunferencia ($A$ entre $P$ y $B$; $D$ entre $P$ y $C$) formando un ángulo $\\angle BPC = ${alpha}^\\circ$. Si el arco $\\widehat{AD}$ mide $${cd}^\\circ$, calcula la medida del ángulo $\\theta$ formado al cortarse las cuerdas $AC$ y $BD$ frente a los arcos $\\widehat{BC}$ y $\\widehat{AD}$.`,
            answerNum: theta,
            answerRaw: String(theta),
            formulasUsed: [
              { name: 'Ángulo exterior entre secantes', tex: '\\alpha = \\frac{m\\widehat{BC} - m\\widehat{AD}}{2}', note: 'Es la semidiferencia entre el arco mayor lejano y el arco menor cercano.' },
              { name: 'Ángulo interior entre cuerdas', tex: '\\theta = \\frac{m\\widehat{BC} + m\\widehat{AD}}{2}', note: 'Es la semisuma de los dos arcos opuestos al ángulo interior.' },
            ],
            steps: [
              { title: 'Hallar el arco mayor $\\widehat{BC}$', text: `Aplicamos la fórmula del ángulo exterior con $\\angle BPC = ${alpha}^\\circ$ y $m\\widehat{AD} = ${cd}^\\circ$:`, tex: `${alpha}^\\circ = \\frac{m\\widehat{BC} - ${cd}^\\circ}{2} \\implies m\\widehat{BC} = ${ab}^\\circ` },
              { title: 'Identificar los arcos opuestos a $\\theta$', text: `Las cuerdas $AC$ y $BD$ se cortan en el interior de la circunferencia dejando frente a $\\theta$ los arcos $\\widehat{BC} = ${ab}^\\circ$ y $\\widehat{AD} = ${cd}^\\circ$.` },
              { title: 'Calcular el ángulo interior $\\theta$', text: 'Aplicamos la semisuma de los dos arcos opuestos:', tex: `\\theta = \\frac{${ab}^\\circ + ${cd}^\\circ}{2} = ${theta}^\\circ` },
            ],
            tip: 'Como atajo directo: cuando tengas ambos ángulos sobre los mismos arcos, el ángulo interior siempre supera al exterior en la medida del arco menor ($\\theta = \\alpha + m\\widehat{AD}$).',
            hint: `m(BC) = 2(${alpha}°) + ${cd}° = ${ab}° → θ = (${ab}° + ${cd}°)/2 = ${theta}°.`,
            ...opt,
          };
        }

        const x = randInt(12, 34);
        const a = randInt(2, 4);
        const c = randInt(1, 3);
        const b = randInt(6, 20);
        const d = 180 - (a + c) * x - b;
        const arc1 = a * x + b;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [Math.round(180 / (a + c)), x + 5, Math.max(4, x - 4), arc1],
          unit: '°',
        });
        return {
          title: 'Cuerdas perpendiculares y arcos opuestos',
          params: { r: 5 },
          prompt: `Dos cuerdas $AB$ y $CD$ se cortan perpendicularmente dentro de una circunferencia. Si los arcos opuestos $\\widehat{AC}$ y $\\widehat{BD}$ miden $(${a}x + ${b})^\\circ$ y $(${c === 1 ? 'x' : c + 'x'} ${d >= 0 ? '+ ' + d : '- ' + Math.abs(d)})^\\circ$, calcula el valor de $x$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Ángulo interior en la circunferencia', tex: '90^\\circ = \\frac{m\\widehat{AC} + m\\widehat{BD}}{2}', note: 'Al cortarse perpendicularmente, el ángulo interior mide $90^\\circ$, por lo que los arcos opuestos suman $180^\\circ$.' },
          ],
          steps: [
            { title: 'Igualar la suma de arcos a $180^\\circ$', text: 'Como las cuerdas forman $90^\\circ$, la semisuma de los arcos opuestos es $90^\\circ$:', tex: `\\frac{m\\widehat{AC} + m\\widehat{BD}}{2} = 90^\\circ \\implies m\\widehat{AC} + m\\widehat{BD} = 180^\\circ` },
            { title: 'Sustituir las expresiones algebraicas', text: 'Sumamos ambos arcos e igualamos a $180$:', tex: `(${a}x + ${b}) + (${c === 1 ? 'x' : c + 'x'} ${d >= 0 ? '+ ' + d : '- ' + Math.abs(d)}) = 180` },
            { title: 'Resolver para $x$', text: 'Agrupamos los términos semejantes y despejamos:', tex: `${a + c}x = ${(a + c) * x} \\implies x = ${x}^\\circ` },
          ],
          tip: 'Cuerdas perpendiculares siempre implican que la suma de arcos opuestos vale $180^\\circ$ (nunca $90^\\circ$).',
          hint: `m(AC) + m(BD) = 180° → ${a + c}x = ${(a + c) * x}° → x = ${x}°.`,
          ...opt,
        };
      },
    },

    // ==================== 5. ÁREAS DE REGIONES PLANAS (4 plantillas PUCP) ====================
    {
      tplId: 'pucp_area_razon_paralela',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['paralela_razon', 'baricentro_ceviana'],
      title: 'Relación de áreas por paralela y baricentro',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm',
      tex: '\\frac{A_1}{A_T} = \\left(\\frac{MN}{AC}\\right)^2',
      build({ isDeco, targetId }) {
        if (targetId === 'baricentro_ceviana') {
          const areaTotal = 6 * randInt(4, 20);
          const areaBgc = areaTotal / 3;
          const areaAgm = areaTotal / 6;
          const askBgc = pickOne([true, false]);
          const ans = askBgc ? areaBgc : areaAgm;
          const opt = buildSmartOptions({
            correctTex: String(ans),
            correctRaw: String(ans),
            correctNum: ans,
            distractors: [areaTotal / 2, askBgc ? areaAgm : areaBgc, areaTotal / 4, ans + 4],
            unit: 'cm²',
          });
          return {
            title: 'Reparto de áreas con el baricentro',
            unit: 'cm²',
            params: { a: 7, b: 8, c: 9 },
            prompt: `En un triángulo $ABC$ de área $${areaTotal}\\text{ cm}^2$, $G$ es el baricentro y $M$ es el punto medio de $BC$. Calcula el área de la región ${askBgc ? 'triangular $BGC$' : 'triangular $AGM$'}.`,
            answerNum: ans,
            answerRaw: String(ans),
            formulasUsed: [
              { name: 'Reparto de áreas por las tres medianas', tex: 'A_{\\text{subtriángulo}} = \\frac{A_{\\triangle ABC}}{6}', note: 'Las tres medianas concurren en el baricentro $G$ y dividen al triángulo en $6$ regiones de igual área.' },
            ],
            steps: [
              { title: 'Dividir el área total en $6$ partes iguales', text: `Al trazar las tres medianas hacia el baricentro $G$, cada una de las $6$ regiones elementales tiene área $\\frac{${areaTotal}}{6} = ${areaAgm}\\text{ cm}^2$.` },
              { title: askBgc ? 'Reunir las regiones de $\\triangle BGC$' : 'Identificar la región $\\triangle AGM$', text: askBgc ? 'Como $GM$ es mediana de $\\triangle BGC$, este triángulo reúne $2$ de las $6$ regiones elementales (un tercio del total):' : 'El triángulo $AGM$ corresponde directamente a una sola de las $6$ regiones elementales:' },
              { title: 'Calcular el área pedida', text: 'Evaluamos la fracción del área total:', tex: askBgc ? `A_{\\triangle BGC} = \\frac{${areaTotal}}{3} = ${ans}\\text{ cm}^2` : `A_{\\triangle AGM} = \\frac{${areaTotal}}{6} = ${ans}\\text{ cm}^2` },
            ],
            tip: 'Ten siempre presente el mapa de sextos del baricentro: cada triángulo pequeño vale $S/6$ y los tres grandes ($AGB, BGC, AGC$) valen $S/3$ cada uno.',
            hint: `Las 3 medianas dividen el área en 6 partes iguales de ${areaAgm} cm² → pedido = ${ans} cm².`,
            ...opt,
          };
        }

        const m = randInt(1, 5);
        const n = m + randInt(1, 4);
        const p = m * m;
        const q = n * n - p;
        const ac = n * randInt(2, 6);
        const mn = (ac * m) / n;
        const rawDistractors = [
          Math.max(1, Math.round((ac * p) / (p + q))),
          ac - mn,
          Math.round((ac * n) / (m + n)),
          mn + 2,
          mn + 4,
          Math.max(1, mn - 1),
          mn + 1,
        ].filter((v) => Number.isFinite(v) && v > 0 && v !== mn);
        const opt = buildSmartOptions({
          correctTex: String(mn),
          correctRaw: String(mn),
          correctNum: mn,
          distractors: rawDistractors,
          unit: 'cm',
        });
        return {
          title: 'Paralela que divide un triángulo en razón de áreas',
          params: { a: ac, b: ac + 2, c: ac + 3 },
          prompt: isDeco
            ? `Una lámina triangular $ABC$ de base $AC = ${ac}\\text{ cm}$ se corta mediante un segmento $MN \\parallel AC$ ($M \\in AB, N \\in BC$) de manera que el triángulo superior $MBN$ y el trapecio inferior $AMNC$ tienen áreas en relación de $${p}$ a $${q}$. ¿Cuánto mide $MN$?`
            : `En un triángulo $ABC$ donde $AC = ${ac}\\text{ cm}$, se traza $MN \\parallel AC$ ($M \\in AB, N \\in BC$) dividiendo al triángulo en dos regiones cuyas áreas están en relación de $${p}$ a $${q}$ (de arriba hacia abajo). Calcula $MN$.`,
          answerNum: mn,
          answerRaw: String(mn),
          formulasUsed: [
            { name: 'Relación de áreas en triángulos semejantes', tex: '\\frac{A_{\\triangle MBN}}{A_{\\triangle ABC}} = \\left(\\frac{MN}{AC}\\right)^2', note: 'Cuando dos figuras son semejantes, la razón de sus áreas es el cuadrado de la razón de sus lados homólogos.' },
          ],
          steps: [
            { title: 'Comparar con el área TOTAL (no con el trapecio)', text: `El triángulo superior $\\triangle MBN$ y el trapecio inferior no son semejantes; debemos comparar $\\triangle MBN$ con el triángulo completo $\\triangle ABC$, cuya área proporcional es $${p} + ${q} = ${p + q}$:`, tex: `\\frac{A_{\\triangle MBN}}{A_{\\triangle ABC}} = \\frac{${p}}{${p} + ${q}} = \\frac{${p}}{${p + q}}` },
            { title: 'Igualar al cuadrado de la razón de lados', text: 'Como $MN \\parallel AC$, tenemos $\\triangle MBN \\sim \\triangle ABC$, por lo que tomamos raíz cuadrada a la razón de áreas:', tex: `\\left(\\frac{MN}{${ac}}\\right)^2 = \\frac{${p}}{${p + q}} \\implies \\frac{MN}{${ac}} = \\frac{${m}}{${n}}` },
            { title: 'Despejar $MN$', text: `Multiplicamos por $${ac}$:`, tex: `MN = ${ac} \\cdot \\frac{${m}}{${n}} = ${mn}\\text{ cm}` },
          ],
          tip: 'Error clásico PUCP: dividir $p$ entre $q$ en vez de $p$ entre $(p+q)$. La semejanza siempre compara parte superior entre el TOTAL.',
          hint: `(MN/${ac})² = ${p}/${p + q} → MN/${ac} = ${m}/${n} → MN = ${mn} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_area_heron_inradio',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['heron_area', 'inradio_tri', 'area_agm'],
      title: 'Área triangular, Herón e inradio',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm²',
      tex: 'S = \\sqrt{p(p-a)(p-b)(p-c)},\\; r = \\frac{S}{p}',
      build({ targetId }) {
        const fam = pickOne([
          { sides: [13, 14, 15], area: 84, p: 21 },
          { sides: [9, 10, 17], area: 36, p: 18 },
          { sides: [11, 13, 20], area: 66, p: 22 },
          { sides: [4, 13, 15], area: 24, p: 16 },
        ]);
        const k = randInt(1, 3);
        const a = fam.sides[0] * k;
        const b = fam.sides[1] * k;
        const c = fam.sides[2] * k;
        const p = fam.p * k;
        const S = fam.area * k * k;

        if (targetId === 'inradio_tri') {
          const g = gcd(S, p);
          const texAns = formatFrac(S, p);
          const rawAns = g === p ? String(S / p) : `${S / g}/${p / g}`;
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: S / p,
            distractors: [
              { tex: formatFrac(S, 2 * p), raw: formatFracRaw(S, 2 * p), num: S / (2 * p) },
              { tex: formatFrac(2 * S, p), raw: formatFracRaw(2 * S, p), num: (2 * S) / p },
              { tex: formatFrac(3 * S, p), raw: formatFracRaw(3 * S, p), num: (3 * S) / p },
              { tex: formatFrac(S, 3 * p), raw: formatFracRaw(S, 3 * p), num: S / (3 * p) },
              { tex: String(Math.max(1, Math.round(S / p) + 2)), raw: String(Math.max(1, Math.round(S / p) + 2)), num: Math.max(1, Math.round(S / p) + 2) },
            ],
            unit: 'cm',
          });
          return {
            title: 'Inradio desde los lados del triángulo',
            unit: 'cm',
            params: { a, b, c },
            prompt: `Los lados de un triángulo miden $${a}\\text{ cm}$, $${b}\\text{ cm}$ y $${c}\\text{ cm}$. Calcula el radio de la circunferencia inscrita en dicho triángulo.`,
            answerNum: S / p,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Fórmula de Herón', tex: 'S = \\sqrt{p(p - a)(p - b)(p - c)}', note: 'Donde $p = \\frac{a + b + c}{2}$ es el semiperímetro del triángulo.' },
              { name: 'Área en función del inradio', tex: 'S = p \\cdot r', note: 'Donde $r$ es el radio de la circunferencia inscrita (inradio).' },
            ],
            steps: [
              { title: 'Calcular el semiperímetro $p$', text: 'Sumamos los tres lados y dividimos entre $2$:', tex: `p = \\frac{${a} + ${b} + ${c}}{2} = ${p}\\text{ cm}` },
              { title: 'Hallar el área $S$ por Herón', text: 'Sustituimos $p$ y las diferencias $(p - a)$, $(p - b)$, $(p - c)$:', tex: `S = \\sqrt{${p}(${p - a})(${p - b})(${p - c})} = ${S}\\text{ cm}^2` },
              { title: 'Despejar el inradio $r$', text: 'Dividimos el área total $S$ entre el semiperímetro $p$:', tex: `r = \\frac{S}{p} = \\frac{${S}}{${p}} = ${texAns}\\text{ cm}` },
            ],
            tip: 'En la fórmula $S = p\\cdot r$, usa el SEMIPERÍMETRO $p$, nunca el perímetro completo $2p$.',
            hint: `p = ${p} cm, S = ${S} cm² → r = S/p = ${rawAns} cm.`,
            ...opt,
          };
        }

        if (targetId === 'area_agm') {
          const g = gcd(S, 6);
          const texAns = formatFrac(S, 6);
          const rawAns = g === 6 ? String(S / 6) : `${S / g}/${6 / g}`;
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: S / 6,
            distractors: [
              { tex: formatFrac(S, 3), raw: formatFracRaw(S, 3), num: S / 3 },
              { tex: formatFrac(S, 2), raw: formatFracRaw(S, 2), num: S / 2 },
              { tex: String(S), raw: String(S), num: S },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Área parcial con baricentro desde los lados',
            params: { a, b, c },
            prompt: `En un triángulo $ABC$ de lados $AB = ${a}\\text{ cm}$, $BC = ${b}\\text{ cm}$ y $AC = ${c}\\text{ cm}$, $G$ es el baricentro y $M$ el punto medio de $BC$. Halla el área del triángulo $AGM$.`,
            answerNum: S / 6,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Fórmula de Herón', tex: 'S = \\sqrt{p(p - a)(p - b)(p - c)}', note: 'Calcula el área total $S$ a partir de los tres lados y el semiperímetro $p$.' },
              { name: 'Fracción de área del baricentro', tex: 'A_{\\triangle AGM} = \\frac{S}{6}', note: 'El triángulo formado por un vértice, el baricentro $G$ y el punto medio del lado opuesto equivale a un sexto del área total.' },
            ],
            steps: [
              { title: 'Hallar el semiperímetro $p$', text: 'Sumamos los tres lados y dividimos entre $2$:', tex: `p = \\frac{${a} + ${b} + ${c}}{2} = ${p}\\text{ cm}` },
              { title: 'Calcular el área total $\\triangle ABC$', text: 'Aplicamos Herón con los tres factores $(p - \\text{lado})$:', tex: `S = \\sqrt{${p}(${p - a})(${p - b})(${p - c})} = ${S}\\text{ cm}^2` },
              { title: 'Tomar la sexta parte para $\\triangle AGM$', text: 'Como $AM$ es mediana y $G$ divide la mediana en razón $2:1$, $\\triangle AGM$ es $\\frac{1}{6}$ del área total:', tex: `A_{\\triangle AGM} = \\frac{${S}}{6} = ${texAns}\\text{ cm}^2` },
            ],
            tip: 'Combina Herón para el total con la regla de sextos del baricentro; nunca intentes hallar la longitud de la mediana $AM$ manualmente.',
            hint: `S_total = ${S} cm² → A(ΔAGM) = ${S}/6 = ${rawAns} cm².`,
            ...opt,
          };
        }

        const opt = buildSmartOptions({
          correctTex: String(S),
          correctRaw: String(S),
          correctNum: S,
          distractors: [2 * S, Math.round(S / 2), p * k, S + p],
          unit: 'cm²',
        });
        return {
          title: 'Área de un triángulo dados sus tres lados',
          params: { a, b, c },
          prompt: `Calcula el área de un triángulo cuyos lados miden $${a}\\text{ cm}$, $${b}\\text{ cm}$ y $${c}\\text{ cm}$.`,
          answerNum: S,
          answerRaw: String(S),
          formulasUsed: [
            { name: 'Fórmula de Herón', tex: 'S = \\sqrt{p(p - a)(p - b)(p - c)}', note: 'Donde $a, b, c$ son los tres lados y $p = \\frac{a + b + c}{2}$ es el semiperímetro.' },
          ],
          steps: [
            { title: 'Calcular el semiperímetro $p$', text: 'Sumamos los tres lados y dividimos entre $2$:', tex: `p = \\frac{${a} + ${b} + ${c}}{2} = ${p}\\text{ cm}` },
            { title: 'Calcular los tres factores $(p - \\text{lado})$', text: `Restamos cada lado de $${p}$: $${p} - ${a} = ${p - a}$, $${p} - ${b} = ${p - b}$ y $${p} - ${c} = ${p - c}$.` },
            { title: 'Extraer la raíz cuadrada del producto', text: 'Agrupamos los factores cuadrados antes de multiplicar:', tex: `S = \\sqrt{${p} \\cdot ${p - a} \\cdot ${p - b} \\cdot ${p - c}} = ${S}\\text{ cm}^2` },
          ],
          tip: 'No multipliques los cuatro números de golpe: factorízalos en cuadrados perfectos dentro de la raíz para calcular en segundos.',
          hint: `p = ${p} cm → S = √(${p}·${p - a}·${p - b}·${p - c}) = ${S} cm².`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_area_cuadrangulares',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'deco'],
      targets: ['rect_perim_diag', 'rombo_perim_inradio'],
      title: 'Áreas cuadrangulares',
      graphKey: 'cuadrilatero',
      unit: 'm²',
      tex: 'S_{\\text{rect}} = \\frac{(P/2)^2 - d^2}{2}',
      build({ isDeco, targetId }) {
        if (targetId === 'rombo_perim_inradio') {
          const L = randInt(5, 18);
          const perim = 4 * L;
          const D = randInt(4, Math.max(5, L - 1));
          const area = L * D;
          const opt = buildSmartOptions({
            correctTex: String(area),
            correctRaw: String(area),
            correctNum: area,
            distractors: [Math.round(area / 2), 2 * area, perim * D, area + L],
            unit: 'm²',
          });
          return {
            title: 'Área de un rombo por perímetro e inradio',
            params: { a: L, b: L, h: D },
            prompt: isDeco
              ? `Un mosaico con forma de rombo tiene $${perim}\\text{ m}$ de perímetro y contiene en su interior una circunferencia tangente a sus cuatro lados de $${D}\\text{ m}$ de diámetro. ¿Cuál es el área del mosaico?`
              : `Un rombo tiene un perímetro de $${perim}\\text{ m}$ y el diámetro de su circunferencia inscrita mide $${D}\\text{ m}$. Calcula el área del rombo.`,
            answerNum: area,
            answerRaw: String(area),
            formulasUsed: [
              { name: 'Perímetro del rombo', tex: '2p = 4L', note: 'Los cuatro lados del rombo tienen igual longitud $L$.' },
              { name: 'Área del rombo (base por altura)', tex: 'S = L \\cdot h = L \\cdot D', note: 'La altura del rombo coincide con el diámetro $D = 2r$ de la circunferencia inscrita.' },
            ],
            steps: [
              { title: 'Hallar el lado $L$ del rombo', text: `Dividimos el perímetro total $${perim}\\text{ m}$ entre $4$:`, tex: `L = \\frac{${perim}}{4} = ${L}\\text{ m}` },
              { title: 'Identificar la altura del rombo', text: `Al ser tangente a los cuatro lados paralelos dos a dos, el diámetro de la circunferencia inscrita ($D = ${D}\\text{ m}$) es exactamente la altura $h$ del rombo.` },
              { title: 'Multiplicar base por altura', text: 'Calculamos el área como paralelogramo (base $\\times$ altura):', tex: `S = L \\cdot D = ${L} \\cdot ${D} = ${area}\\text{ m}^2` },
            ],
            tip: 'En cualquier cuadrilátero circunscrito también se cumple $S = p\\cdot r$, que en el rombo equivale a $2L \\cdot \\frac{D}{2} = L\\cdot D$.',
            hint: `Lado L = ${perim}/4 = ${L} m, altura = ${D} m → Área = ${area} m².`,
            ...opt,
          };
        }

        const [a0, b0, c0] = pickOne([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
        const k = randInt(1, 4);
        const a = k * a0;
        const b = k * b0;
        const d = k * c0;
        const perim = 2 * (a + b);
        const area = a * b;
        const opt = buildSmartOptions({
          correctTex: String(area),
          correctRaw: String(area),
          correctNum: area,
          distractors: [2 * area, a * d, b * d, (a + b) * d],
          unit: 'm²',
        });
        return {
          title: 'Área rectangular desde perímetro y diagonal',
          params: { a, b, h: b },
          prompt: isDeco
            ? `Un terreno rectangular está cercado con $${perim}\\text{ m}$ de malla y un camino diagonal lo cruza de esquina a esquina midiendo $${d}\\text{ m}$. ¿Cuál es el área del terreno?`
            : `El perímetro de un rectángulo mide $${perim}\\text{ m}$ y su diagonal mide $${d}\\text{ m}$. Calcula el área de la región rectangular.`,
          answerNum: area,
          answerRaw: String(area),
          formulasUsed: [
            { name: 'Perímetro y Pitágoras en el rectángulo', tex: 'a + b = \\frac{P}{2},\\quad a^2 + b^2 = d^2', note: 'Donde $a, b$ son los lados del rectángulo, $P$ el perímetro y $d$ la diagonal.' },
            { name: 'Identidad del binomio al cuadrado', tex: '(a + b)^2 = a^2 + b^2 + 2ab', note: 'Permite despejar directamente el área $S = ab$ sin hallar los lados por separado.' },
          ],
          steps: [
            { title: 'Obtener el semiperímetro $a + b$ y $a^2 + b^2$', text: 'Dividimos el perímetro entre $2$ y aplicamos Pitágoras con la diagonal:', tex: `a + b = \\frac{${perim}}{2} = ${a + b},\\quad a^2 + b^2 = ${d}^2 = ${d * d}` },
            { title: 'Elevar $(a + b)$ al cuadrado', text: 'Usamos el producto notable $(a + b)^2 = (a^2 + b^2) + 2S$ para hacer aparecer $2S = 2ab$:', tex: `${(a + b) * (a + b)} = ${d * d} + 2S` },
            { title: 'Despejar el área $S$', text: 'Restamos y dividimos entre $2$:', tex: `S = \\frac{${(a + b) * (a + b)} - ${d * d}}{2} = ${area}\\text{ m}^2` },
          ],
          tip: 'No pierdas tiempo resolviendo ecuaciones cuadráticas para hallar $a$ y $b$: con $(a+b)^2 - (a^2+b^2) = 2S$ sale en 15 segundos.',
          hint: `(a+b)² − (a²+b²) = 2S → (${a + b}² − ${d}²)/2 = ${area} m².`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_area_circulares',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['circ_en_sector60', 'equiv_circ_sector', 'tres_arcos_eq'],
      title: 'Áreas de regiones circulares y sombreadas',
      graphKey: 'sector_circular',
      unit: 'cm²',
      tex: 'A_{\\text{sector}} = \\frac{\\pi R^2\\theta}{360^\\circ}',
      build({ isDeco, targetId }) {
        if (targetId === 'equiv_circ_sector') {
          const theta = pickOne([40, 45, 60, 72, 90, 120]);
          const ratio = 360 / theta; // exact integer: 9, 8, 6, 5, 4, 3
          const m = randInt(2, 6);
          const sim = simplifySqrt(ratio);
          const R = m * sim.coef;
          // Wait: pi * r^2 = pi * R^2 / ratio -> R = r * sqrt(ratio) -> better give R and ask r, or pick r and ratio square (40°->9, 90°->4)!
          // Let's pick theta from [40, 90] for clean integer r, or give R = k * ratio and ask r = k * sqrt(ratio) cleanly via simplifySqrt!
          const rVal = m;
          const sqR = rVal * rVal * ratio;
          const simR = simplifySqrt(sqR);
          const rRaw = simR.rad === 1 ? String(simR.coef) : (simR.coef === 1 ? `√${simR.rad}` : `${simR.coef}√${simR.rad}`);
          const opt = buildSmartOptions({
            correctTex: simR.tex,
            correctRaw: rRaw,
            correctNum: simR.num,
            distractors: [
              { tex: String(rVal * ratio), raw: String(rVal * ratio), num: rVal * ratio },
              { tex: simplifySqrt(rVal * ratio).tex, raw: simplifySqrt(rVal * ratio).raw, num: Math.sqrt(rVal * ratio) },
              { tex: String(rVal + ratio), raw: String(rVal + ratio), num: rVal + ratio },
              { tex: simplifySqrt(rVal * rVal * (ratio + 2)).tex, raw: simplifySqrt(rVal * rVal * (ratio + 2)).raw, num: Math.sqrt(rVal * rVal * (ratio + 2)) },
              { tex: String(rVal * (ratio + 1)), raw: String(rVal * (ratio + 1)), num: rVal * (ratio + 1) },
            ],
            unit: 'cm',
          });
          return {
            title: 'Equivalencia entre círculo y sector circular',
            unit: 'cm',
            params: { r: Math.max(4, Math.round(simR.num)), r2: 0, angle: theta },
            prompt: `Un sector circular de ángulo central $${theta}^\\circ$ tiene la misma área que un círculo de $${rVal}\\text{ cm}$ de radio. Calcula el radio $R$ del sector circular.`,
            answerNum: simR.num,
            answerRaw: rRaw,
            formulasUsed: [
              { name: 'Área del sector circular', tex: 'A_{\\text{sector}} = \\frac{\\pi R^2\\theta}{360^\\circ}', note: 'Donde $R$ es el radio del sector y $\\theta$ su ángulo central en grados.' },
              { name: 'Área del círculo', tex: 'A_{\\text{círculo}} = \\pi r^2', note: 'Dos figuras son equivalentes cuando tienen exactamente la misma área.' },
            ],
            steps: [
              { title: 'Igualar ambas áreas', text: `Planteamos la equivalencia entre el área del sector de radio $R$ y el círculo de radio $r = ${rVal}\\text{ cm}$:`, tex: `\\frac{\\pi R^2 \\cdot ${theta}^\\circ}{360^\\circ} = \\pi (${rVal})^2` },
              { title: 'Simplificar $\\pi$ y la fracción angular', text: `Como $\\frac{${theta}^\\circ}{360^\\circ} = \\frac{1}{${ratio}}$, multiplicamos por $${ratio}$ para despejar $R^2$:`, tex: `R^2 = ${ratio} \\cdot ${rVal * rVal} = ${sqR}` },
              { title: 'Extraer y simplificar la raíz', text: 'Tomamos raíz cuadrada positiva:', tex: `R = \\sqrt{${sqR}} = ${simR.tex}\\text{ cm}` },
            ],
            tip: 'En geometría PUCP, "figuras equivalentes" significa igual ÁREA (no igual perímetro).',
            hint: `R²/${ratio} = ${rVal}² → R = √${sqR} = ${rRaw} cm.`,
            ...opt,
          };
        }

        if (targetId === 'tres_arcos_eq') {
          const r = 2 * randInt(2, 8);
          const coef = (r * r) / 2;
          const coefR3 = r * r;
          const ansTex = `${coef}(2\\sqrt{3} - \\pi)`;
          const ansRaw = `${coef}(2√3 - π)`;
          const ansNum = coefR3 * (Math.sqrt(3) - Math.PI / 2);
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: ansNum,
            distractors: [
              { tex: `${2 * coef}(2\\sqrt{3} - \\pi)`, raw: `${2 * coef}(2√3 - π)`, num: 2 * coef * (2 * Math.sqrt(3) - Math.PI) },
              { tex: `${coef}(3\\sqrt{3} - \\pi)`, raw: `${coef}(3√3 - π)`, num: coef * (3 * Math.sqrt(3) - Math.PI) },
              { tex: `${coef}(4\\sqrt{3} - \\pi)`, raw: `${coef}(4√3 - π)`, num: coef * (4 * Math.sqrt(3) - Math.PI) },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Región entre tres circunferencias tangentes',
            graphKey: 'circunferencia',
            params: { r },
            prompt: isDeco
              ? `Tres monedas circulares idénticas de radio $${r}\\text{ cm}$ se colocan sobre una mesa tocándose mutuamente de dos en dos. Calcula el área exacta de la región triangular curvilínea que queda encerrada entre ellas.`
              : `Tres circunferencias congruentes de radio $${r}\\text{ cm}$ son tangentes exteriores dos a dos. Halla el área exacta de la región comprendida entre los tres arcos.`,
            answerNum: ansNum,
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Área del triángulo equilátero', tex: 'A_{\\triangle} = \\frac{L^2\\sqrt{3}}{4}', note: 'Al unir los tres centros se forma un triángulo equilátero de lado $L = 2r$.' },
              { name: 'Área de sectores circulares', tex: 'A_{\\text{sectores}} = 3\\cdot\\frac{\\pi r^2 \\cdot 60^\\circ}{360^\\circ} = \\frac{\\pi r^2}{2}', note: 'Los tres sectores internos de $60^\\circ$ suman juntos un semicírculo de radio $r$.' },
            ],
            steps: [
              { title: 'Unir los centros para formar el triángulo equilátero', text: `Como las circunferencias son tangentes de radio $r = ${r}\\text{ cm}$, la distancia entre cada par de centros es $L = 2r = ${2 * r}\\text{ cm}$:`, tex: `A_{\\triangle} = \\frac{(${2 * r})^2\\sqrt{3}}{4} = ${coefR3}\\sqrt{3}\\text{ cm}^2` },
              { title: 'Calcular el área de los tres sectores internos', text: 'Cada ángulo del triángulo equilátero mide $60^\\circ$, por lo que los tres sectores juntos equivalen a $180^\\circ$ (medio círculo):', tex: `A_{\\text{sectores}} = \\frac{\\pi(${r})^2}{2} = ${coef}\\pi\\text{ cm}^2` },
              { title: 'Restar y factorizar el resultado', text: 'A la región triangular le restamos el semicírculo interior:', tex: `A = ${coefR3}\\sqrt{3} - ${coef}\\pi = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'Tres sectores de $60^\\circ$ del mismo radio siempre forman medio círculo ($\\frac{\\pi r^2}{2}$): evita calcular cada sector por separado.',
            hint: `Δ equilátero de lado ${2 * r} menos semicírculo de radio ${r} → ${ansRaw} cm².`,
            ...opt,
          };
        }

        const R = 3 * randInt(2, 10);
        const r = R / 3;
        const coef = r * r;
        const texAns = formatPi(coef, 1);
        const rawAns = `${coef}π`;
        const opt = buildSmartOptions({
          correctTex: texAns,
          correctRaw: rawAns,
          correctNum: coef * Math.PI,
          distractors: [
            { tex: formatPi(R * R, 6), raw: `${(R * R) / 6}π`, num: ((R * R) / 6) * Math.PI },
            { tex: formatPi(R * R, 4), raw: `${(R * R) / 4}π`, num: ((R * R) / 4) * Math.PI },
            { tex: formatPi(2 * coef, 1), raw: `${2 * coef}π`, num: 2 * coef * Math.PI },
          ],
          unit: 'cm²',
        });
        return {
          title: 'Círculo inscrito en un sector circular de 60°',
          params: { r: R, r2: 0, angle: 60 },
          prompt: isDeco
            ? `Un diseñador recorta el mayor círculo posible dentro de una pieza metálica con forma de sector circular de $${R}\\text{ cm}$ de radio y $60^\\circ$ de ángulo central. ¿Cuál es el área exacta del círculo recortado?`
            : `Calcula el área exacta de un círculo inscrito en un sector circular de radio $${R}\\text{ cm}$ y ángulo central de $60^\\circ$.`,
          answerNum: coef * Math.PI,
          answerRaw: rawAns,
          formulasUsed: [
            { name: 'Triángulo rectángulo notable de $30^\\circ$', tex: '\\sin 30^\\circ = \\frac{r}{R - r} = \\frac{1}{2} \\implies r = \\frac{R}{3}', note: 'Donde $R$ es el radio del sector de $60^\\circ$ y $r$ el radio del círculo inscrito.' },
            { name: 'Área del círculo', tex: 'A = \\pi r^2', note: 'Área de la región circular recortada.' },
          ],
          steps: [
            { title: 'Trazar la bisectriz de $60^\\circ$ y el radio al punto de tangencia', text: 'La bisectriz pasa por el centro del círculo inscrito (a distancia $R - r$ del vértice) y forma $30^\\circ$ con el radio del sector, generando un triángulo rectángulo con cateto opuesto $r$.' },
            { title: 'Hallar el radio $r$ del círculo inscrito', text: 'Aplicamos la razón $\\sin 30^\\circ = \\frac{1}{2}$:', tex: `\\frac{r}{${R} - r} = \\frac{1}{2} \\implies 2r = ${R} - r \\implies r = \\frac{${R}}{3} = ${r}\\text{ cm}` },
            { title: 'Calcular el área del círculo', text: 'Reemplazamos $r$ en $\\pi r^2$:', tex: `A = \\pi(${r})^2 = ${texAns}\\text{ cm}^2` },
          ],
          tip: 'Memoriza este resultado clave de examen: en un sector de $60^\\circ$, el radio del círculo inscrito siempre es exactamente la TERCERA PARTE ($R/3$).',
          hint: `sen(30°) = r/(R−r) → r = R/3 = ${r} cm → A = ${rawAns} cm².`,
          ...opt,
        };
      },
    },

    // ==================== PLANTILLAS GRÁFICAS PARAMÉTRICAS PUCP (16) ====================
    // 1. Segmentos y Ángulos (4 plantillas con gráfico)
    {
      tplId: 'pucp_graf_ang_recta_perp',
      topic: 'Segmentos y Ángulos',
      levels: ['esencial', 'intermedio'],
      targets: ['main'],
      title: 'Rectas secantes y rayo perpendicular',
      graphKey: 'angulos',
      unit: '°',
      tex: 'm\\alpha - n\\alpha = 90^\\circ,\\; x = 180^\\circ - n\\alpha',
      build({ level }) {
        const k = pickOne([3, 5, 6, 9, 10]);
        const alpha = 90 / k;
        const n = randInt(1, k - 1);
        const m = n + k;
        const x = 180 - n * alpha;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [n * alpha, 90 + n * alpha, 180 - alpha, x - 10],
          unit: '°',
        });
        return {
          title: 'Ángulos en rectas secantes con rayo perpendicular',
          params: { angle: n * alpha, beta: 90 },
          ...(level !== 'deco' ? { diagram: { type: 'ang_recta_perp', data: { alpha: `${m}α`, beta: `${n}α` } } } : {}),
          prompt: `En la figura mostrada, dos rectas se cortan en $O$ y se traza un rayo perpendicular a la recta oblicua. Si los ángulos indicados miden $${m}\\alpha$ y $${n}\\alpha$, calcula la medida del ángulo $x$ mostrado en la figura.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Ángulo recto entre rectas perpendiculares', tex: 'm\\alpha - n\\alpha = 90^\\circ', note: 'La diferencia entre el ángulo mayor y su opuesto agudo equivale al ángulo recto formado por el rayo perpendicular.' },
            { name: 'Par lineal suplementario', tex: 'x + n\\alpha = 180^\\circ', note: 'Dos ángulos adyacentes sobre una misma recta suman $180^\\circ$.' },
          ],
          steps: [
            { title: 'Relacionar los ángulos con el ángulo recto', text: `Como el rayo forma $90^\\circ$ con la recta oblicua, al comparar $${m}\\alpha$ con $${n}\\alpha$ su diferencia es exactamente $90^\\circ$:`, tex: `${m}\\alpha - ${n}\\alpha = 90^\\circ` },
            { title: 'Despejar $\\alpha$', text: `Reducimos y dividimos entre $${k}$:`, tex: `${k}\\alpha = 90^\\circ \\implies \\alpha = ${alpha}^\\circ` },
            { title: 'Calcular el suplemento $x$', text: `El ángulo $x$ y el ángulo agudo $${n}\\alpha = ${n * alpha}^\\circ$ forman un par lineal sobre la recta:`, tex: `x = 180^\\circ - ${n * alpha}^\\circ = ${x}^\\circ` },
          ],
          tip: 'No te detengas al hallar $\\alpha$: verifica siempre si la incógnita $x$ es el ángulo agudo o su suplemento sobre la recta.',
          hint: `(${m} − ${n})α = 90° → α = ${alpha}° → x = 180° − ${n * alpha}° = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_par_punta_abajo',
      topic: 'Segmentos y Ángulos',
      levels: ['esencial', 'intermedio'],
      targets: ['main'],
      title: 'Paralelas con vértice inferior',
      graphKey: 'angulos',
      unit: '°',
      tex: 'x = \\beta + \\gamma',
      build({ level }) {
        const beta = randInt(50, 85);
        const gamma = randInt(15, 45);
        const x = beta + gamma;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [180 - x, beta - gamma, 90 + gamma, x + 8],
          unit: '°',
        });
        return {
          title: 'Ángulo exterior entre rectas paralelas',
          params: { angle: beta, beta: gamma },
          ...(level !== 'deco' ? { diagram: { type: 'par_punta_abajo', data: { a: `${beta}°`, b: `${gamma}°`, x: 'x' } } } : {}),
          prompt: `Del gráfico adjunto, las rectas $L_1$ y $L_2$ son paralelas. Si los ángulos agudos superiores miden $${beta}^\\circ$ y $${gamma}^\\circ$, halla el valor del ángulo $x$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Ángulos alternos internos entre paralelas', tex: 'x = \\beta + \\gamma', note: 'Al trazar una paralela auxiliar por el vértice inferior, $x$ se descompone en la suma de ambos ángulos agudos.' },
          ],
          steps: [
            { title: 'Trazar una paralela auxiliar', text: 'Por el vértice inferior de la quebrada trazamos una recta auxiliar $L_3 \\parallel L_1 \\parallel L_2$, dividiendo $x$ en dos partes.' },
            { title: 'Trasladar por alternos internos', text: `La parte izquierda de $x$ iguala a $${beta}^\\circ$ y la parte derecha iguala a $${gamma}^\\circ$ por ser alternos internos.` },
            { title: 'Sumar ambas partes', text: 'Reunimos ambos ángulos para hallar $x$:', tex: `x = ${beta}^\\circ + ${gamma}^\\circ = ${x}^\\circ` },
          ],
          tip: 'Cada vez que veas un vértice entre dos paralelas, traza mentalmente una tercera paralela por ese vértice: el problema sale en una línea.',
          hint: `x = ${beta}° + ${gamma}° = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_par_boomerangs_escalera',
      topic: 'Segmentos y Ángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['boomerangs_razon', 'escalera_90'],
      title: 'Paralelas: poligonal y escalera perpendicular',
      graphKey: 'angulos',
      unit: '°',
      tex: 'a\\alpha + b\\alpha + c\\alpha = 90^\\circ',
      build({ level, targetId }) {
        if (targetId === 'boomerangs_razon') {
          const p = randInt(2, 5);
          const q = randInt(2, 6);
          const r = randInt(2, 5);
          const num = p + q;
          const g = gcd(num, r);
          const texAns = formatFrac(num, r);
          const rawAns = g === r ? String(num / r) : `${num / g}/${r / g}`;
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: num / r,
            distractors: [
              { tex: formatFrac(r, num), raw: formatFracRaw(r, num), num: r / num },
              { tex: formatFrac(p + r, q), raw: formatFracRaw(p + r, q), num: (p + r) / q },
              { tex: formatFrac(Math.abs(p - q) || 1, r), raw: formatFracRaw(Math.abs(p - q) || 1, r), num: (Math.abs(p - q) || 1) / r },
              { tex: formatFrac(num + 1, r), raw: formatFracRaw(num + 1, r), num: (num + 1) / r },
              { tex: formatFrac(num, r + 1), raw: formatFracRaw(num, r + 1), num: num / (r + 1) },
            ],
            unit: '',
          });
          return {
            title: 'Razón de ángulos en poligonales paralelas',
            unit: '',
            params: { angle: 30, beta: 45 },
            ...(level !== 'deco' ? { diagram: { type: 'par_boomerangs', data: { x: `${p}k`, y: `${q}k` } } } : {}),
            prompt: `En la figura, $L_1 \\parallel L_2$ y los ángulos internos señalados $x$, $y$, $z$ son proporcionales a $${p}$, $${q}$ y $${r}$, respectivamente. Calcula el valor exacto de $\\frac{x + y}{z}$.`,
            answerNum: num / r,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Proporcionalidad angular', tex: '\\frac{x}{p} = \\frac{y}{q} = \\frac{z}{r} = k', note: 'Permite expresar cada ángulo en función de una sola constante $k$ que luego se cancela en la razón.' },
            ],
            steps: [
              { title: 'Parametrizar con una constante $k$', text: `Como $x$, $y$, $z$ son proporcionales a $${p}$, $${q}$ y $${r}$, los escribimos con la misma constante $k > 0$:`, tex: `x = ${p}k,\\quad y = ${q}k,\\quad z = ${r}k` },
              { title: 'Sumar el numerador', text: 'Reemplazamos $x$ e $y$ en la suma pedida:', tex: `x + y = ${p}k + ${q}k = ${num}k` },
              { title: 'Dividir entre $z$ y simplificar', text: 'La constante $k$ se simplifica y reducimos la fracción:', tex: `\\frac{x + y}{z} = \\frac{${num}k}{${r}k} = ${texAns}` },
            ],
            tip: 'En razones homogéneas como $\\frac{x+y}{z}$, nunca necesitas hallar $k$ en grados: $k$ siempre se cancela arriba y abajo.',
            hint: `x+y = (${p}+${q})k, z = ${r}k → (x+y)/z = ${rawAns}.`,
            ...opt,
          };
        }

        const [a, b, c] = pickOne([
          [1, 2, 3],
          [1, 2, 2],
          [2, 3, 4],
          [2, 3, 5],
          [3, 4, 8],
          [4, 5, 9],
        ]);
        const sum = a + b + c;
        const alpha = 90 / sum;
        const opt = buildSmartOptions({
          correctTex: String(alpha),
          correctRaw: String(alpha),
          correctNum: alpha,
          distractors: [2 * alpha, 180 / sum, alpha + 3, Math.max(2, alpha - 3)],
          unit: '°',
        });
        return {
          title: 'Escalera perpendicular entre paralelas',
          params: { angle: a * alpha, beta: b * alpha },
          ...(level !== 'deco' ? { diagram: { type: 'par_escalera_90', data: { a: `${a}α`, b: `${b}α`, x: `${c}α` } } } : {}),
          prompt: `En el gráfico, $L_1 \\parallel L_2$ y se muestra una quebrada con un segmento perpendicular a $L_1$. Si los ángulos agudos sucesivos miden $${a}\\alpha$, $${b}\\alpha$ y $${c}\\alpha$ completando el ángulo recto respecto a la perpendicular, halla $\\alpha$.`,
          answerNum: alpha,
          answerRaw: String(alpha),
          formulasUsed: [
            { name: 'Escalera entre paralelas perpendiculares', tex: '\\alpha_1 + \\alpha_2 + \\dots + \\alpha_n = 90^\\circ', note: 'Cuando una quebrada parte paralela a $L_1$ y termina perpendicular a ella, la suma de sus giros agudos es $90^\\circ$.' },
          ],
          steps: [
            { title: 'Identificar la suma total de giros', text: 'Al trazar paralelas a $L_1$ por cada quiebre, los ángulos agudos se acumulan hasta formar el ángulo de $90^\\circ$ con la perpendicular.' },
            { title: 'Plantear la ecuación en $\\alpha$', text: 'Sumamos los tres ángulos sucesivos e igualamos a $90^\\circ$:', tex: `${a}\\alpha + ${b}\\alpha + ${c}\\alpha = 90^\\circ \\implies ${sum}\\alpha = 90^\\circ` },
            { title: 'Despejar $\\alpha$', text: `Dividimos $90^\\circ$ entre $${sum}$:`, tex: `\\alpha = \\frac{90^\\circ}{${sum}} = ${alpha}^\\circ` },
          ],
          tip: 'Si la escalera llega hasta otra paralela sumaría $180^\\circ$, pero al llegar a una perpendicular a $L_1$ la suma se detiene en $90^\\circ$.',
          hint: `(${a} + ${b} + ${c})α = 90° → α = ${alpha}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_par_cruz_90',
      topic: 'Segmentos y Ángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['main'],
      title: 'Secantes perpendiculares entre paralelas',
      graphKey: 'angulos',
      unit: '°',
      tex: 'ax + bx = 90^\\circ',
      build({ level }) {
        const pairs = [];
        for (const sum of [2, 3, 5, 6, 9, 10, 15, 18]) {
          for (let a = 1; a < sum; a++) {
            const b = sum - a;
            if (a <= 9 && b <= 9) pairs.push([a, b]);
          }
        }
        const [a, b] = pickOne(pairs);
        const sum = a + b;
        const x = 90 / sum;
        const askMode = pickOne(['x', 'ax', 'bx']);
        const ans = askMode === 'ax' ? a * x : askMode === 'bx' ? b * x : x;
        const askLabel = askMode === 'ax' ? `${a === 1 ? 'x' : a + 'x'}` : askMode === 'bx' ? `${b === 1 ? 'x' : b + 'x'}` : 'x';
        const opt = buildSmartOptions({
          correctTex: String(ans),
          correctRaw: String(ans),
          correctNum: ans,
          distractors: [
            180 / sum,
            askMode === 'x' ? a * x : x,
            askMode === 'bx' ? a * x : b * x,
            ans + 5,
            Math.max(2, ans - 4),
          ],
          unit: '°',
        });
        return {
          title: 'Cruce perpendicular entre paralelas',
          params: { angle: a * x, beta: b * x },
          ...(level !== 'deco' ? { diagram: { type: 'par_cruz_90', data: { a: a === 1 ? 'x' : `${a}x`, x: b === 1 ? 'x' : `${b}x` } } } : {}),
          prompt: `En la figura, $L_1 \\parallel L_2$, las secantes forman un ángulo de $90^\\circ$ ($\\alpha + \\theta = 90^\\circ$) y los ángulos agudos con $L_1$ y $L_2$ miden $${a === 1 ? 'x' : a + 'x'}$ y $${b === 1 ? 'x' : b + 'x'}$. Calcula $${askLabel}$.`,
          answerNum: ans,
          answerRaw: String(ans),
          formulasUsed: [
            { name: 'Propiedad del ángulo recto entre paralelas', tex: 'ax + bx = 90^\\circ', note: 'Los dos ángulos agudos que miran hacia la izquierda suman igual que el ángulo recto central.' },
          ],
          steps: [
            { title: 'Aplicar la relación entre paralelas', text: 'Por el vértice donde las secantes son perpendiculares, la suma de los ángulos hacia la izquierda iguala a $90^\\circ$:', tex: `${a === 1 ? 'x' : a + 'x'} + ${b === 1 ? 'x' : b + 'x'} = 90^\\circ` },
            { title: 'Despejar $x$', text: `Sumamos los coeficientes (${a} + ${b} = ${sum}) y dividimos:`, tex: `${sum}x = 90^\\circ \\implies x = ${x}^\\circ` },
            { title: 'Verificar la incógnita pedida', text: askMode === 'x' ? `La pregunta pide directamente $x = ${x}^\\circ$.` : `Multiplicamos por el coeficiente pedido para hallar $${askLabel}$:`, tex: askMode === 'x' ? `x = ${x}^\\circ` : `${askLabel} = ${ans}^\\circ` },
          ],
          tip: 'Lee con atención si el problema pide $x$ o uno de los ángulos múltiples ($ax$ o $bx$) antes de marcar la alternativa.',
          hint: `(${a} + ${b})x = 90° → x = ${x}°${askMode !== 'x' ? ` → ${askLabel} = ${ans}°` : ''}.`,
          ...opt,
        };
      },
    },

    // 2. Triángulos (4 plantillas con gráfico)
    {
      tplId: 'pucp_graf_tri_equilatero_perp',
      topic: 'Triángulos',
      levels: ['intermedio', 'avanzado'],
      targets: ['main'],
      title: 'Triángulo isósceles con perpendicular exterior',
      graphKey: 'triangulo_oblicuo',
      unit: '°',
      tex: 'x = 2\\beta',
      build({ level }) {
        const beta = randInt(26, 76);
        const x = 2 * beta;
        const isEq = beta === 60;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [90 - beta, 180 - beta, beta, x - 15],
          unit: '°',
        });
        return {
          title: 'Ángulo exterior en triángulo con perpendicular',
          params: { a: 8, b: 8, c: 8 },
          ...(level !== 'deco' ? { diagram: { type: 'tri_equilatero_perp', data: { lado: isEq ? 'Equilátero' : `${beta}°`, x: 'x' } } } : {}),
          prompt: isEq
            ? `En la figura, $\\triangle ABC$ es equilátero, $CM \\perp AC$ hacia el exterior y $BM = MC$. Calcula la medida del ángulo $x = m\\angle BMC$.`
            : `En la figura, $\\triangle ABC$ es isósceles con $AB = BC$ y $m\\angle ACB = ${beta}^\\circ$. Si se traza $CM \\perp AC$ cumpliéndose $BM = MC$, halla $x = m\\angle BMC$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Triángulo isósceles', tex: 'BM = MC \\implies m\\angle MBC = m\\angle MCB', note: 'A lados iguales se oponen ángulos iguales en $\\triangle BMC$.' },
            { name: 'Suma de ángulos internos', tex: '\\alpha + \\beta + \\gamma = 180^\\circ', note: 'La suma de los tres ángulos interiores de todo triángulo es $180^\\circ$.' },
          ],
          steps: [
            { title: 'Calcular $\\angle BCM$', text: `Como $CM \\perp AC$ ($90^\\circ$) y $m\\angle ACB = ${beta}^\\circ$, la diferencia nos da el ángulo interior del triángulo $BMC$ en $C$:`, tex: `m\\angle BCM = 90^\\circ - ${beta}^\\circ = ${90 - beta}^\\circ` },
            { title: 'Usar la condición $BM = MC$', text: `El triángulo $BMC$ es isósceles con base $BC$, por lo que sus ángulos en la base son iguales: $m\\angle MBC = m\\angle MCB = ${90 - beta}^\\circ$.` },
            { title: 'Hallar el ángulo en $M$', text: 'Restamos ambos ángulos iguales de $180^\\circ$:', tex: `x = 180^\\circ - 2(${90 - beta}^\\circ) = ${x}^\\circ` },
          ],
          tip: 'Si un ángulo del triángulo isósceles mide $90^\\circ - \\beta$, el ángulo desigual siempre vale $2\\beta$ (muy útil para ganar segundos en admisión).',
          hint: `∠BCM = 90° − ${beta}° = ${90 - beta}° → en ΔBMC isósceles, x = 2(${beta}°) = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_tri_bisectrices_ext',
      topic: 'Triángulos',
      levels: ['intermedio', 'avanzado'],
      targets: ['main'],
      title: 'División proporcional de ángulos exteriores',
      graphKey: 'triangulo_oblicuo',
      unit: '°',
      tex: 'x = 135^\\circ - \\frac{Q}{4}',
      build({ level }) {
        const k = randInt(6, 28);
        const Q = 4 * k;
        const x = 135 - k;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [90 - Q / 2, 180 - Q / 2, 90 + Q / 2, x - 9],
          unit: '°',
        });
        return {
          title: 'Ángulo entre rayos exteriores de un triángulo',
          params: { a: 7, b: 8, c: 9 },
          ...(level !== 'deco' ? { diagram: { type: 'tri_bisectrices_ext', data: { angulo: `${Q}°`, x: 'x' } } } : {}),
          prompt: `En la figura adjunta, en el triángulo $MPQ$ se tiene $m\\angle Q = ${Q}^\\circ$. Los ángulos exteriores en $M$ y $P$ quedan divididos por rayos en partes $(2\\alpha, \\alpha, \\alpha)$ y $(2\\beta, \\beta, \\beta)$ respectivamente, cortándose los rayos internos en $R$. Calcula $x = m\\angle MRP$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Suma de dos ángulos exteriores', tex: 'E_M + E_P = 180^\\circ + m\\angle Q', note: 'La suma de dos ángulos exteriores de un triángulo equivale a $180^\\circ$ más el tercer ángulo interior.' },
            { name: 'Suma interna en $\\triangle MRP$', tex: 'x + \\alpha + \\beta = 180^\\circ', note: 'Permite despejar $x$ en función de la suma $\\alpha + \\beta$.' },
          ],
          steps: [
            { title: 'Sumar los ángulos exteriores en $M$ y $P$', text: 'Los ángulos exteriores completos miden $4\\alpha$ y $4\\beta$. Por propiedad del triángulo $MPQ$, su suma equivale a $180^\\circ + Q$:', tex: `4\\alpha + 4\\beta = 180^\\circ + ${Q}^\\circ = ${180 + Q}^\\circ` },
            { title: 'Obtener $\\alpha + \\beta$', text: 'Dividimos toda la ecuación entre $4$ para hallar la suma de los ángulos internos en $\\triangle MRP$:', tex: `\\alpha + \\beta = \\frac{${180 + Q}^\\circ}{4} = ${45 + k}^\\circ` },
            { title: 'Calcular $x$ en $\\triangle MRP$', text: 'Restamos $\\alpha + \\beta$ de $180^\\circ$:', tex: `x = 180^\\circ - ${45 + k}^\\circ = ${x}^\\circ` },
          ],
          tip: 'No necesitas hallar $\\alpha$ y $\\beta$ por separado: trabaja siempre en bloque con la suma $(\\alpha + \\beta)$.',
          hint: `4(α+β) = 180° + ${Q}° → α+β = ${45 + k}° → x = 180° − ${45 + k}° = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_tri_mariposa_bisect',
      topic: 'Triángulos',
      levels: ['intermedio', 'avanzado'],
      targets: ['hallar_x', 'hallar_alpha'],
      title: 'Bisectrices exteriores y segmento secante',
      graphKey: 'triangulo_oblicuo',
      unit: '°',
      tex: '\\angle P + \\angle R = 90^\\circ + \\frac{\\angle B}{2}',
      build({ level, targetId }) {
        if (targetId === 'hallar_alpha') {
          const B = 2 * randInt(20, 44);
          const phi = randInt(42, 78);
          const alpha = 90 + B / 2 - phi;
          const opt = buildSmartOptions({
            correctTex: String(alpha),
            correctRaw: String(alpha),
            correctNum: alpha,
            distractors: [180 - phi - B / 2, 90 - B / 2, phi + B / 2, alpha + 8],
            unit: '°',
          });
          return {
            title: 'Ángulo en secante a bisectrices exteriores',
            params: { a: 7, b: 8, c: 9 },
            ...(level !== 'deco' ? { diagram: { type: 'tri_mariposa_bisect', data: { a: `${phi}°`, b: `${B}°`, x: 'α' } } } : {}),
            prompt: `En la figura, las bisectrices exteriores de los ángulos $A$ y $C$ de un triángulo $ABC$ (con $m\\angle B = ${B}^\\circ$) son cortadas por el segmento $PR$. Si uno de los ángulos formados mide $${phi}^\\circ$, calcula el otro ángulo $\\alpha$.`,
            answerNum: alpha,
            answerRaw: String(alpha),
            formulasUsed: [
              { name: 'Ángulo entre dos bisectrices exteriores', tex: 'm\\angle E = 90^\\circ - \\frac{m\\angle B}{2}', note: 'Donde $E$ es el excentro (corte de las bisectrices exteriores de $A$ y $C$).' },
              { name: 'Suma interna en $\\triangle PRE$', tex: '\\alpha + \\phi + m\\angle E = 180^\\circ', note: 'Conduce a la relación directa $\\alpha + \\phi = 90^\\circ + \\frac{m\\angle B}{2}$.' },
            ],
            steps: [
              { title: 'Hallar el ángulo en el excentro $E$', text: 'Las bisectrices exteriores de $A$ y $C$ se cortan formando un ángulo agudo igual a $90^\\circ - \\frac{\\angle B}{2}$:', tex: `m\\angle AEC = 90^\\circ - \\frac{${B}^\\circ}{2} = ${90 - B / 2}^\\circ` },
              { title: 'Aplicar suma de ángulos en $\\triangle PRE$', text: 'En el triángulo formado por el segmento $PR$ y las dos bisectrices, los tres ángulos suman $180^\\circ$:', tex: `\\alpha + ${phi}^\\circ + ${90 - B / 2}^\\circ = 180^\\circ` },
              { title: 'Despejar $\\alpha$', text: `Restamos $${phi + 90 - B / 2}^\\circ$ de $180^\\circ$:`, tex: `\\alpha = ${90 + B / 2}^\\circ - ${phi}^\\circ = ${alpha}^\\circ` },
            ],
            tip: 'Cuidado con los signos: el ángulo en el excentro lleva $-\\frac{\\angle B}{2}$, pero la suma $\\angle P + \\angle R$ lleva $+\\frac{\\angle B}{2}$.',
            hint: `∠P + ∠R = 90° + ${B}°/2 = ${90 + B / 2}° → α = ${alpha}°.`,
            ...opt,
          };
        }

        const p = randInt(2, 4);
        const q = randInt(2, 5);
        const sum = p + q;
        const x = randInt(12, 22);
        const total = sum * x;
        const B = 2 * (total - 90);
        // Aseguramos B válido en (16°, 120°)
        const safeX = B >= 16 && B <= 120 ? x : Math.max(10, Math.floor(130 / sum));
        const safeTotal = sum * safeX;
        const safeB = 2 * (safeTotal - 90);
        const opt = buildSmartOptions({
          correctTex: String(safeX),
          correctRaw: String(safeX),
          correctNum: safeX,
          distractors: [Math.round(180 / sum), safeX + 4, Math.max(3, safeX - 4), safeB],
          unit: '°',
        });
        return {
          title: 'Ecuación angular con bisectrices exteriores',
          params: { a: 7, b: 8, c: 9 },
          ...(level !== 'deco' ? { diagram: { type: 'tri_mariposa_bisect', data: { a: `${p}x`, b: `${safeB}°`, x: `${q}x` } } } : {}),
          prompt: `Del gráfico, en el triángulo $ABC$ se cumple $m\\angle B = ${safeB}^\\circ$. Las bisectrices exteriores en $A$ y $C$ son cortadas por un segmento $PR$ determinando ángulos de $${p}x$ y $${q}x$. Halla $x$.`,
          answerNum: safeX,
          answerRaw: String(safeX),
          formulasUsed: [
            { name: 'Ángulo en el excentro', tex: 'm\\angle E = 90^\\circ - \\frac{m\\angle B}{2}', note: 'Ángulo formado al intersectarse las bisectrices exteriores de $A$ y $C$.' },
            { name: 'Relación en $\\triangle PRE$', tex: 'm\\angle P + m\\angle R = 90^\\circ + \\frac{m\\angle B}{2}', note: 'Suma de los otros dos ángulos del triángulo que contiene al excentro $E$.' },
          ],
          steps: [
            { title: 'Calcular el ángulo en el excentro $E$', text: `Con $m\\angle B = ${safeB}^\\circ$, el tercer ángulo de $\\triangle PRE$ mide $90^\\circ - \\frac{${safeB}^\\circ}{2} = ${90 - safeB / 2}^\\circ$.` },
            { title: 'Plantear la suma en $\\triangle PRE$', text: 'La suma de los ángulos en $P$ y $R$ equivale a $180^\\circ - m\\angle E = 90^\\circ + \\frac{m\\angle B}{2}$:', tex: `${p}x + ${q}x = 90^\\circ + \\frac{${safeB}^\\circ}{2} = ${safeTotal}^\\circ` },
            { title: 'Despejar $x$', text: `Dividimos $${safeTotal}^\\circ$ entre $${sum}$:`, tex: `${sum}x = ${safeTotal}^\\circ \\implies x = ${safeX}^\\circ` },
          ],
          tip: 'Si ya conoces $\\angle B$, calcula de frente $90^\\circ + \\frac{\\angle B}{2}$ e iguálalo a la suma de los ángulos en $P$ y $R$.',
          hint: `(${p}+${q})x = 90° + ${safeB}°/2 = ${safeTotal}° → x = ${safeX}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_cong_base_media_notable',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['hallar_pq', 'hallar_ac'],
      title: 'Base media y triángulo rectángulo notable',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm',
      tex: 'QM = \\frac{AC}{2}',
      build({ level, targetId }) {
        const cfg = pickOne([
          { p: 37, c: 53, kMult: 6, qmMult: 3, pqMult: 4, rad: 1 },
          { p: 53, c: 37, kMult: 8, qmMult: 4, pqMult: 3, rad: 1 },
          { p: 30, c: 60, kMult: 2, qmMult: 1, pqMult: 1, rad: 3 },
          { p: 60, c: 30, kMult: 6, qmMult: 3, pqMult: 1, rad: 3 },
          { p: 45, c: 45, kMult: 2, qmMult: 1, pqMult: 1, rad: 1 },
        ]);
        const k = randInt(1, 10);
        const L = cfg.kMult * k;
        const qm = cfg.qmMult * k;
        const pqCoef = cfg.pqMult * k;
        const pqSim = simplifySqrt(pqCoef * pqCoef * cfg.rad);
        const pqTex = pqSim.tex;
        const pqRaw = pqSim.raw;
        const pqNum = pqSim.num;

        if (targetId === 'hallar_ac') {
          const opt = buildSmartOptions({
            correctTex: String(L),
            correctRaw: String(L),
            correctNum: L,
            distractors: [
              { tex: String(qm), raw: String(qm), num: qm },
              { tex: String(2 * L), raw: String(2 * L), num: 2 * L },
              { tex: String(L + 2 * k), raw: String(L + 2 * k), num: L + 2 * k },
              { tex: String(Math.max(1, L - k)), raw: String(Math.max(1, L - k)), num: Math.max(1, L - k) },
              { tex: String(3 * qm), raw: String(3 * qm), num: 3 * qm },
            ],
            unit: 'cm',
          });
          return {
            title: 'Base del triángulo usando punto medio y ángulos notables',
            params: { a: L, b: L + 2, c: L + 4 },
            ...(level !== 'deco' ? { diagram: { type: 'cong_base_media_notable', data: { m: 'Q', n: `${cfg.p}°`, base: 'AC' } } } : {}),
            prompt: `En la figura, $Q$ es punto medio de $AB$ en el triángulo $ABC$, y $P$ se ubica en la prolongación de $CB$ tal que $m\\angle P = ${cfg.p}^\\circ$ y $m\\angle C = ${cfg.c}^\\circ$. Si $PQ = ${pqTex}\\text{ cm}$, calcula $AC$.`,
            answerNum: L,
            answerRaw: String(L),
            formulasUsed: [
              { name: 'Teorema de la base media', tex: 'QM \\parallel AC,\\quad AC = 2\\cdot QM', note: 'El segmento $QM$ que une los puntos medios de $AB$ y $BC$ mide exactamente la mitad de $AC$.' },
              { name: 'Triángulos rectángulos notables', tex: '\\angle P + \\angle C = 90^\\circ \\implies \\angle PQM = 90^\\circ', note: 'Permite hallar $QM$ desde $PQ$ usando las razones de $30^\\circ\\text{--}60^\\circ$, $37^\\circ\\text{--}53^\\circ$ o $45^\\circ$.' },
            ],
            steps: [
              { title: 'Trazar la base media auxiliar $QM$', text: `Ubicamos $M$ como punto medio de $BC$ y trazamos $QM$. Como $QM \\parallel AC$, trasladamos el ángulo en $C$: $m\\angle QMB = ${cfg.c}^\\circ$.` },
              { title: 'Formar el triángulo rectángulo $PQM$', text: `En $\\triangle PQM$, como $${cfg.p}^\\circ + ${cfg.c}^\\circ = 90^\\circ$, el ángulo en $Q$ es recto ($m\\angle PQM = 90^\\circ$). Con $PQ = ${pqTex}\\text{ cm}$, por proporciones notables obtenemos:`, tex: `QM = ${qm}\\text{ cm}` },
              { title: 'Duplicar la base media para hallar $AC$', text: 'Por el teorema de la base media, $AC$ es el doble de $QM$:', tex: `AC = 2\\cdot QM = 2(${qm}) = ${L}\\text{ cm}` },
            ],
            tip: 'Si te dan $PQ$ y te piden $AC$, primero halla la base media $QM$ en el triángulo rectángulo notable y al final multiplica por $2$.',
            hint: `∠PQM = 90° → QM = ${qm} cm → AC = 2·QM = ${L} cm.`,
            ...opt,
          };
        }

        const invRaw = cfg.rad === 1 ? `${qm + 2 * k}` : `${qm}√3`;
        const invNum = cfg.rad === 1 ? qm + 2 * k : qm * Math.sqrt(3);
        const oppRaw = cfg.rad === 1 ? `${L + k}` : `${2 * qm}√3`;
        const oppNum = cfg.rad === 1 ? L + k : 2 * qm * Math.sqrt(3);
        const opt = buildSmartOptions({
          correctTex: pqTex,
          correctRaw: pqRaw,
          correctNum: pqNum,
          distractors: [
            { tex: normalizeSymbolicToTex(oppRaw), raw: oppRaw, num: oppNum },
            { tex: normalizeSymbolicToTex(invRaw), raw: invRaw, num: invNum },
            { tex: String(L), raw: String(L), num: L },
            { tex: String(L + 3 * k), raw: String(L + 3 * k), num: L + 3 * k },
            { tex: String(L + 5 * k), raw: String(L + 5 * k), num: L + 5 * k },
          ],
          unit: 'cm',
        });
        return {
          title: 'Longitud usando punto medio y ángulos notables',
          params: { a: L, b: L + 2, c: L + 4 },
          ...(level !== 'deco' ? { diagram: { type: 'cong_base_media_notable', data: { m: 'Q', n: `${cfg.p}°`, base: `${L} cm` } } } : {}),
          prompt: `En la figura, $Q$ es punto medio de $AB$ en el triángulo $ABC$, y $P$ se ubica en la prolongación de $CB$ tal que $m\\angle P = ${cfg.p}^\\circ$ y $m\\angle C = ${cfg.c}^\\circ$. Si $AC = ${L}\\text{ cm}$, calcula $PQ$.`,
          answerNum: pqNum,
          answerRaw: pqRaw,
          formulasUsed: [
            { name: 'Teorema de la base media', tex: 'QM \\parallel AC,\\quad QM = \\frac{AC}{2}', note: 'El segmento que une los puntos medios de dos lados mide la mitad del tercer lado y es paralelo a él.' },
            { name: 'Triángulos rectángulos notables', tex: '\\angle P + \\angle C = 90^\\circ \\implies \\angle PQM = 90^\\circ', note: 'Permite aplicar proporciones exactas de $30^\\circ\\text{--}60^\\circ$, $37^\\circ\\text{--}53^\\circ$ o $45^\\circ$.' },
          ],
          steps: [
            { title: 'Trazar la base media auxiliar $QM$', text: `Ubicamos $M$ como punto medio de $BC$ y trazamos $QM$. Por base media, $QM \\parallel AC$, su longitud es la mitad de $AC$ y traslada el ángulo $C$:`, tex: `QM = \\frac{${L}}{2} = ${qm}\\text{ cm},\\quad m\\angle QMB = ${cfg.c}^\\circ` },
            { title: 'Descubrir el ángulo recto en $Q$', text: `En el triángulo $PQM$, los ángulos en $P$ y $M$ suman $${cfg.p}^\\circ + ${cfg.c}^\\circ = 90^\\circ$, lo que obliga a que $m\\angle PQM = 90^\\circ$.` },
            { title: 'Aplicar el triángulo notable', text: `En el triángulo rectángulo $PQM$ de ángulos $${cfg.p}^\\circ$ y $${cfg.c}^\\circ$, conocemos el cateto $QM = ${qm}\\text{ cm}$ y despejamos $PQ$:`, tex: `PQ = ${pqTex}\\text{ cm}` },
          ],
          tip: 'Cuando veas un punto medio aislado y dos ángulos complementarios ($30^\\circ/60^\\circ$, $37^\\circ/53^\\circ$ o $45^\\circ/45^\\circ$), traza la base media para fabricar el triángulo rectángulo.',
          hint: `QM = ${L}/2 = ${qm} cm y ∠PQM = 90° → PQ = ${pqRaw} cm.`,
          ...opt,
        };
      },
    },

    // 3. Polígonos y Cuadriláteros (3 plantillas con gráfico)
    {
      tplId: 'pucp_graf_cuad_rect_romboide',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['main'],
      title: 'Rectángulo acoplado a romboide',
      graphKey: 'cuadrilatero',
      unit: 'cm',
      tex: 'ED = \\sqrt{CF^2 + AC^2}',
      build({ level }) {
        const [a0, b0, c0] = pickOne([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
        const k = randInt(1, 3);
        const cf = k * a0;
        const ac = k * b0;
        const ed = k * c0;
        const theta = randInt(25, 42);
        const opt = buildSmartOptions({
          correctTex: String(ed),
          correctRaw: String(ed),
          correctNum: ed,
          distractors: [cf + ac, Math.abs(ac - cf), ac + 2 * k, ed + k],
          unit: 'cm',
        });
        return {
          title: 'Distancia en rectángulo y romboide acoplados',
          params: { a: ac, b: cf, h: cf },
          ...(level !== 'deco' ? { diagram: { type: 'cuad_rect_romboide', data: { ab: `${cf} cm`, bc: `${ac} cm`, h1: `${theta}°`, h2: 'ED' } } } : {}),
          prompt: `En la figura se acopla el rectángulo $ABCD$ al romboide $BEFC$ de modo que $m\\angle CAD = ${theta}^\\circ$ y $m\\angle EFC = ${90 - theta}^\\circ$. Si $CF = ${cf}\\text{ cm}$ y la diagonal $AC = ${ac}\\text{ cm}$, calcula $ED$.`,
          answerNum: ed,
          answerRaw: String(ed),
          formulasUsed: [
            { name: 'Diagonales del rectángulo', tex: 'BD = AC', note: 'Las diagonales de todo rectángulo tienen la misma longitud y forman triángulos isósceles con los lados.' },
            { name: 'Teorema de Pitágoras', tex: 'ED^2 = BE^2 + BD^2', note: 'Aplicado en $\\triangle EBD$ una vez demostrado que $m\\angle EBD = 90^\\circ$.' },
          ],
          steps: [
            { title: 'Trasladar la diagonal $AC$ a $BD$', text: `En el rectángulo $ABCD$, las diagonales son iguales ($BD = AC = ${ac}\\text{ cm}$) y por simetría $m\\angle BDA = m\\angle CAD = ${theta}^\\circ$, de modo que $m\\angle CBD = ${theta}^\\circ$.` },
            { title: 'Demostrar que $\\angle EBD = 90^\\circ$', text: `En el romboide $BEFC$, $BE = CF = ${cf}\\text{ cm}$ y $m\\angle EBC = m\\angle EFC = ${90 - theta}^\\circ$. Al sumar con $\\angle CBD$ resulta $m\\angle EBD = (${90 - theta}^\\circ) + ${theta}^\\circ = 90^\\circ$.` },
            { title: 'Aplicar Pitágoras en $\\triangle EBD$', text: 'Con catetos $BE = ${cf}\\text{ cm}$ y $BD = ${ac}\\text{ cm}$, hallamos $ED$:', tex: `ED = \\sqrt{${cf}^2 + ${ac}^2} = ${ed}\\text{ cm}` },
          ],
          tip: 'Cuando veas un rectángulo pegado a un romboide con ángulos complementarios ($\\theta$ y $90^\\circ - \\theta$), busca el ángulo recto sumando ambos en el vértice común.',
          hint: `∠EBD = 90°, BE = CF = ${cf} cm, BD = AC = ${ac} cm → ED = ${ed} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_cuad_trapecio_rect_pm',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['main'],
      title: 'Trapecio rectángulo y punto medio lateral',
      graphKey: 'trapecio',
      unit: '°',
      tex: 'AM = BM',
      build({ level }) {
        const cfg = pickOne([
          { ang: 30, ratio: 'la mitad de', bm: 12, mh: 6 },
          { ang: 45, ratio: 'igual a', bm: 10, mh: 10 },
          { ang: 53, ratio: '4/5 de', bm: 15, mh: 12 },
          { ang: 37, ratio: '3/5 de', bm: 15, mh: 9 },
          { ang: 60, ratio: '√3/2 de', bm: 12, mh: 6 },
        ]);
        const k = randInt(1, 3);
        const bm = cfg.bm * k;
        const mh = cfg.mh * k;
        const x = cfg.ang;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [90 - x, Math.round(x / 2), 180 - x, x + 10],
          unit: '°',
        });
        return {
          title: 'Ángulo en trapecio rectángulo con punto medio',
          params: { B: bm + 6, b: bm, h: mh * 2 },
          ...(level !== 'deco' ? { diagram: { type: 'cuad_trapecio_rect_pm', data: { B: 'AD', b: 'BC', h: `${mh} cm`, x: 'x' } } } : {}),
          prompt: `En el trapecio rectángulo $ABCD$ mostrado (recto en $A$ y $B$), $M$ es punto medio de $CD$ y se traza $MH \\perp AD$. Si el ángulo entre $BM$ y la vertical es complementario a $x = m\\angle CBM$ y la distancia $MH$ es ${cfg.ratio} $BM$ (con $BM = ${bm}\\text{ cm}$), determina $x$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Proyección ortogonal y triángulo notable', tex: '\\sin(x) = \\frac{MH}{BM}', note: 'En el triángulo rectángulo auxiliar formado con la proyección $MH$ y el segmento $BM$.' },
          ],
          steps: [
            { title: 'Proyectar $B$ sobre $MH$', text: 'Al trazar $MH \\perp AD$ y la vertical desde $B$, se forma un triángulo rectángulo cuya hipotenusa es $BM = ${bm}\\text{ cm}$ y su cateto opuesto a $x$ mide $MH = ${mh}\\text{ cm}$.' },
            { title: 'Calcular la razón trigonométrica', text: 'Dividimos la longitud de $MH$ entre la hipotenusa $BM$:', tex: `\\sin(x) = \\frac{${mh}}{${bm}}` },
            { title: 'Identificar el ángulo notable', text: `Reconociendo el triángulo rectángulo notable correspondiente, obtenemos el ángulo agudo pedido:`, tex: `x = m\\angle CBM = ${x}^\\circ` },
          ],
          tip: 'En trapecios rectángulos con punto medio en el lado oblicuo, recuerda las razones notables ($\\frac{1}{2} \\to 30^\\circ$, $\\frac{3}{5} \\to 37^\\circ$, $\\frac{4}{5} \\to 53^\\circ$, $1 \\to 45^\\circ$).',
          hint: `Triángulo rectángulo notable con BM = ${bm} cm → x = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_sem_paralelogramo_secante',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['intermedio', 'avanzado'],
      targets: ['secante_fg', 'razon_bo_od'],
      title: 'Secante en paralelogramo (semejanza)',
      graphKey: 'cuadrilatero',
      unit: 'cm',
      tex: 'AP^2 = PF \\cdot PG',
      build({ level, targetId }) {
        if (targetId === 'razon_bo_od') {
          const be = randInt(3, 9);
          const ec = randInt(2, 8);
          const ad = be + ec;
          const g = gcd(be, ad);
          const texAns = formatFrac(be, ad);
          const rawAns = g === ad ? String(be / ad) : `${be / g}/${ad / g}`;
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: be / ad,
            distractors: [
              { tex: formatFrac(ad, be), raw: formatFracRaw(ad, be), num: ad / be },
              { tex: formatFrac(be, ec), raw: formatFracRaw(be, ec), num: be / ec },
              { tex: formatFrac(ec, ad), raw: formatFracRaw(ec, ad), num: ec / ad },
              { tex: formatFrac(be + 1, ad), raw: formatFracRaw(be + 1, ad), num: (be + 1) / ad },
              { tex: formatFrac(be, ad + 1), raw: formatFracRaw(be, ad + 1), num: be / (ad + 1) },
            ],
            unit: '',
          });
          return {
            title: 'Razón de segmentos sobre la diagonal del paralelogramo',
            unit: '',
            params: { a: ad, b: 8, h: 6 },
            ...(level !== 'deco' ? { diagram: { type: 'sem_paralelogramo_secante', data: { b: `${ad}`, h: `${be}`, L: 'BO/OD' } } } : {}),
            prompt: `En un paralelogramo $ABCD$, se ubica un punto $E$ sobre $BC$ tal que $BE = ${be}\\text{ cm}$ y $EC = ${ec}\\text{ cm}$. Si $AE$ corta a la diagonal $BD$ en $O$, halla la razón $\\frac{BO}{OD}$.`,
            answerNum: be / ad,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Semejanza en paralelogramo (Criterio AA)', tex: '\\triangle BOE \\sim \\triangle DOA \\implies \\frac{BO}{OD} = \\frac{BE}{AD}', note: 'Los ángulos alternos internos entre $BC \\parallel AD$ y opuestos por el vértice en $O$ garantizan la semejanza.' },
            ],
            steps: [
              { title: 'Hallar la longitud del lado opuesto $AD$', text: `En todo paralelogramo los lados opuestos son iguales, así que sumamos $BE + EC$:`, tex: `AD = BC = ${be} + ${ec} = ${ad}\\text{ cm}` },
              { title: 'Establecer la semejanza $\\triangle BOE \\sim \\triangle DOA$', text: 'Como $BE \\parallel AD$, los pares de ángulos alternos internos son congruentes, formando una mariposa semejante en torno a $O$.' },
              { title: 'Calcular la razón $\\frac{BO}{OD}$', text: 'Igualamos la razón de segmentos sobre la diagonal con la razón de bases paralelas:', tex: `\\frac{BO}{OD} = \\frac{BE}{AD} = \\frac{${be}}{${ad}} = ${texAns}` },
            ],
            tip: 'No confundas $BE/EC$ con $BE/AD$: en la semejanza con el lado completo $AD$ debes usar $BC = BE + EC$ en el denominador.',
            hint: `ΔBOE ~ ΔDOA → BO/OD = BE/AD = ${be}/${ad} = ${rawAns}.`,
            ...opt,
          };
        }

        const combos = [];
        for (let ap = 4; ap <= 18; ap++) {
          for (let pf = 1; pf < ap; pf++) {
            if ((ap * ap) % pf === 0) {
              const pg = (ap * ap) / pf;
              const fg = pg - pf;
              if (fg >= 2 && fg <= 120) combos.push({ ap, pf, fg, pg });
            }
          }
        }
        const { ap, pf, fg, pg } = pickOne(combos);
        const opt = buildSmartOptions({
          correctTex: String(fg),
          correctRaw: String(fg),
          correctNum: fg,
          distractors: [pg, ap + pf, Math.max(1, ap - pf), fg + 3],
          unit: 'cm',
        });
        return {
          title: 'Secante exterior en paralelogramo',
          params: { a: ap + pf, b: ap, h: Math.max(4, pf + 2) },
          ...(level !== 'deco' ? { diagram: { type: 'sem_paralelogramo_secante', data: { b: `${pf}`, h: `${ap}`, L: 'FG' } } } : {}),
          prompt: `En la figura, $ABCD$ es un paralelogramo y la secante $APFG$ corta a $BD$ en $P$, a $BC$ en $F$ y a la prolongación de $DC$ en $G$. Si $AP = ${ap}\\text{ cm}$ y $PF = ${pf}\\text{ cm}$, calcula $FG$.`,
          answerNum: fg,
          answerRaw: String(fg),
          formulasUsed: [
            { name: 'Propiedad de la secante en paralelogramo', tex: 'AP^2 = PF \\cdot PG', note: 'Se deduce al combinar las semejanzas $\\triangle APD \\sim \\triangle FPB$ y $\\triangle APB \\sim \\triangle GPD$.' },
          ],
          steps: [
            { title: 'Relacionar las dos semejanzas en torno a $P$', text: 'Por $BF \\parallel AD$ tenemos $\\frac{AP}{PF} = \\frac{DP}{PB}$, y por $AB \\parallel DG$ tenemos $\\frac{PG}{AP} = \\frac{DP}{PB}$. Igualando ambas razones resulta $AP^2 = PF \\cdot PG$.' },
            { title: 'Despejar el segmento total $PG$', text: `Sustituimos $AP = ${ap}\\text{ cm}$ y $PF = ${pf}\\text{ cm}$:`, tex: `${ap}^2 = ${pf} \\cdot PG \\implies PG = \\frac{${ap * ap}}{${pf}} = ${pg}\\text{ cm}` },
            { title: 'Calcular $FG$', text: 'Como $F$ está entre $P$ y $G$, restamos $PF$ de $PG$:', tex: `FG = PG - PF = ${pg} - ${pf} = ${fg}\\text{ cm}` },
          ],
          tip: 'Recuerda que $AP^2 = PF\\cdot PG$ usa el segmento completo $PG = PF + FG$, nunca $FG$ directamente.',
          hint: `AP² = PF·PG → PG = ${ap}²/${pf} = ${pg} → FG = ${pg} − ${pf} = ${fg} cm.`,
          ...opt,
        };
      },
    },

    // 4. Circunferencia (3 plantillas con gráfico)
    {
      tplId: 'pucp_graf_circ_tangentes_perp',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['main'],
      title: 'Tangentes exteriores y perpendicular a tangente',
      graphKey: 'circunferencia',
      unit: '°',
      tex: 'x = 90^\\circ - 2\\beta',
      build({ level }) {
        const beta = randInt(15, 42);
        const x = 90 - 2 * beta;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [2 * beta, 90 - beta, 180 - 2 * beta, x + 6],
          unit: '°',
        });
        return {
          title: 'Ángulo entre tangentes desde punto exterior',
          params: { r: 6 },
          ...(level !== 'deco' ? { diagram: { type: 'circ_tangentes_perp', data: { r: `${beta}°`, t: 'x' } } } : {}),
          prompt: `Desde un punto exterior $P$ se trazan las tangentes $PA$ y $PB$ a una circunferencia. Se traza una perpendicular desde $A$ hacia la recta tangente en $B$, determinando con la cuerda $AB$ un ángulo de $45^\\circ - \\beta$ (tal que $m\\angle PAB = 45^\\circ + \\beta$, con $\\beta = ${beta}^\\circ$). Calcula $x = m\\angle APB$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Tangentes iguales desde un punto exterior', tex: 'PA = PB \\implies m\\angle PAB = m\\angle PBA', note: 'Las dos tangentes trazadas desde $P$ tienen igual longitud y forman un triángulo isósceles $PAB$.' },
            { name: 'Suma interna en $\\triangle PAB$', tex: 'x + 2\\cdot m\\angle PAB = 180^\\circ', note: 'Permite despejar el ángulo exterior $x = m\\angle APB$.' },
          ],
          steps: [
            { title: 'Identificar el triángulo isósceles $PAB$', text: `Como $PA$ y $PB$ son tangentes desde $P$, se cumple $PA = PB$, por lo que ambos ángulos en la base $AB$ son iguales:` },
            { title: 'Evaluar el ángulo en la base $AB$', text: `Con $\\beta = ${beta}^\\circ$, cada ángulo basal mide:`, tex: `m\\angle PAB = m\\angle PBA = 45^\\circ + ${beta}^\\circ = ${45 + beta}^\\circ` },
            { title: 'Despejar $x$ en $\\triangle PAB$', text: 'Restamos el doble del ángulo basal de $180^\\circ$:', tex: `x = 180^\\circ - 2(${45 + beta}^\\circ) = 90^\\circ - 2(${beta}^\\circ) = ${x}^\\circ` },
          ],
          tip: 'Siempre que tengas dos tangentes desde un punto exterior $P$, marca al instante $PA = PB$ para aprovechar la simetría isósceles.',
          hint: `∠PAB = ∠PBA = 45° + ${beta}° → x = 90° − 2(${beta}°) = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_circ_hex_semicirc',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['hexagono_pitot', 'semicirc_cuerdas'],
      title: 'Hexágono circunscrito y cuerdas en semicircunferencia',
      graphKey: 'circunferencia',
      unit: '°',
      tex: 'L_1+L_3+L_5 = L_2+L_4+L_6,\\; x = \\frac{180^\\circ - \\alpha}{2}',
      build({ level, targetId }) {
        if (targetId === 'hexagono_pitot') {
          const x = randInt(3, 12);
          const a = randInt(1, 3);
          const b = randInt(1, 3);
          const c = randInt(1, 3);
          const l2 = randInt(5, 14);
          const l4 = randInt(6, 15);
          const l6 = (a + b + c) * x - l2 - l4;
          const safeL6 = l6 >= 3 ? l6 : l6 + (a + b + c) * 4;
          const safeX = Math.round((l2 + l4 + safeL6) / (a + b + c));
          const opt = buildSmartOptions({
            correctTex: String(safeX),
            correctRaw: String(safeX),
            correctNum: safeX,
            distractors: [safeX + 2, Math.max(1, safeX - 2), l2 + l4, safeX * 2],
            unit: 'cm',
          });
          return {
            title: 'Hexágono circunscrito a una circunferencia',
            unit: 'cm',
            params: { r: 6 },
            ...(level !== 'deco'
              ? {
                  diagram: {
                    type: 'circ_hexagono_pitot',
                    data: {
                      l1: a === 1 ? 'x' : `${a}x`,
                      l2: `${l2}`,
                      l3: b === 1 ? 'x' : `${b}x`,
                      l4: `${l4}`,
                      l5: c === 1 ? 'x' : `${c}x`,
                      l6: `${safeL6}`,
                    },
                  },
                }
              : {}),
            prompt: `En la figura, un hexágono convexo está circunscrito a una circunferencia. Sus lados alternos impares miden $${a === 1 ? 'x' : a + 'x'}\\text{ cm}$, $${b === 1 ? 'x' : b + 'x'}\\text{ cm}$ y $${c === 1 ? 'x' : c + 'x'}\\text{ cm}$, mientras que los lados pares miden $${l2}\\text{ cm}$, $${l4}\\text{ cm}$ y $${safeL6}\\text{ cm}$. Calcula $x$.`,
            answerNum: safeX,
            answerRaw: String(safeX),
            formulasUsed: [
              { name: 'Generalización de Pitot (Hexágono circunscrito)', tex: 'L_1 + L_3 + L_5 = L_2 + L_4 + L_6', note: 'En todo polígono de número par de lados circunscrito, la suma de los lados alternos impares iguala a la de los pares.' },
            ],
            steps: [
              { title: 'Justificar por tangentes iguales', text: 'Desde cada uno de los $6$ vértices salen dos segmentos tangentes iguales hacia la circunferencia; al agrupar los lados alternos, cada par de tangentes aparece una vez en cada lado de la igualdad.' },
              { title: 'Plantear la ecuación de lados alternos', text: 'Igualamos la suma de los tres lados impares con la de los tres lados pares:', tex: `${a === 1 ? 'x' : a + 'x'} + ${b === 1 ? 'x' : b + 'x'} + ${c === 1 ? 'x' : c + 'x'} = ${l2} + ${l4} + ${safeL6}` },
              { title: 'Despejar $x$', text: `Sumamos ambos lados y dividimos entre $${a + b + c}$:`, tex: `${a + b + c}x = ${l2 + l4 + safeL6} \\implies x = ${safeX}\\text{ cm}` },
            ],
            tip: 'La propiedad de Pitot no es exclusiva de cuadriláteros: funciona en cualquier polígono circunscrito con número PAR de lados (6, 8, ...).',
            hint: `(${a}+${b}+${c})x = ${l2}+${l4}+${safeL6} → x = ${safeX} cm.`,
            ...opt,
          };
        }

        const alpha = 2 * randInt(20, 70);
        const x = (180 - alpha) / 2;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [alpha / 2, 180 - alpha, 90 - x, x + 10],
          unit: '°',
        });
        return {
          title: 'Cuerdas cruzadas en semicircunferencia',
          params: { r: 6 },
          ...(level !== 'deco' ? { diagram: { type: 'circ_semicirc_cuerdas', data: { a: `${alpha}°`, b: '180°', x: 'x' } } } : {}),
          prompt: `En la semicircunferencia mostrada de diámetro $AB$, las cuerdas desde los extremos $A$ y $B$ se cruzan dejando un arco superior $\\widehat{CD}$ de medida $${alpha}^\\circ$. Calcula la medida del ángulo agudo $x$ formado en su intersección.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Arco de la semicircunferencia', tex: 'm\\widehat{AC} + m\\widehat{CD} + m\\widehat{DB} = 180^\\circ', note: 'La semicircunferencia completa mide $180^\\circ$.' },
            { name: 'Ángulo interior en la circunferencia', tex: 'x = \\frac{m\\widehat{AC} + m\\widehat{DB}}{2}', note: 'El ángulo agudo en el cruce de las cuerdas es la semisuma de los dos arcos laterales.' },
          ],
          steps: [
            { title: 'Identificar la medida de la semicircunferencia', text: `Como $AB$ es diámetro, el arco superior completo $\\widehat{AB}$ mide $180^\\circ$.` },
            { title: 'Hallar la suma de los arcos laterales', text: `Restando el arco central $\\widehat{CD} = ${alpha}^\\circ$ de $180^\\circ$, los arcos laterales $\\widehat{AC}$ y $\\widehat{DB}$ suman:`, tex: `m\\widehat{AC} + m\\widehat{DB} = 180^\\circ - ${alpha}^\\circ = ${180 - alpha}^\\circ` },
            { title: 'Aplicar la fórmula del ángulo interior', text: 'El ángulo agudo $x$ en la intersección de las cuerdas es la semisuma de dichos arcos:', tex: `x = \\frac{${180 - alpha}^\\circ}{2} = ${x}^\\circ` },
          ],
          tip: 'También puedes unir $C$ con $B$ y usar ángulo inscrito: $\\angle CBD = \\frac{\\alpha}{2}$ y $\\angle ACB = 90^\\circ$, dando $x = 90^\\circ - \\frac{\\alpha}{2}$.',
          hint: `x = (180° − ${alpha}°)/2 = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_circ_secantes_potencia',
      topic: 'Circunferencia',
      levels: ['intermedio', 'avanzado'],
      targets: ['dos_secantes', 'tangente_cuerdas'],
      title: 'Secantes cruzadas y potencia con tangente',
      graphKey: 'circunferencia',
      unit: '°',
      tex: 'AT^2 = AB\\cdot AD,\\; BC\\cdot CD = TC\\cdot CQ',
      build({ level, targetId }) {
        if (targetId === 'tangente_cuerdas') {
          const combos = [];
          for (let ab = 2; ab <= 8; ab++) {
            for (let bc = 2; bc <= 8; bc++) {
              for (let tc = 2; tc <= 10; tc++) {
                for (let cq = 2; cq <= 10; cq++) {
                  if ((tc * cq) % bc === 0) {
                    const cd = (tc * cq) / bc;
                    const ad = ab + bc + cd;
                    if (cd >= 2 && cd <= 24) {
                      combos.push({ ab, bc, tc, cq, cd, ad });
                    }
                  }
                }
              }
            }
          }
          const { ab, bc, tc, cq, cd, ad } = pickOne(combos);
          const sq = ab * ad;
          const sim = simplifySqrt(sq);
          const rawAns = sim.rad === 1 ? String(sim.coef) : (sim.coef === 1 ? `√${sim.rad}` : `${sim.coef}√${sim.rad}`);
          const opt = buildSmartOptions({
            correctTex: sim.tex,
            correctRaw: rawAns,
            correctNum: sim.num,
            distractors: [
              { tex: String(cd), raw: String(cd), num: cd },
              { tex: simplifySqrt(ab * (ab + bc)).tex, raw: simplifySqrt(ab * (ab + bc)).raw, num: Math.sqrt(ab * (ab + bc)) },
              { tex: String(ad), raw: String(ad), num: ad },
            ],
            unit: 'cm',
          });
          return {
            title: 'Tangente, secante y cuerdas secantes',
            unit: 'cm',
            params: { r: 6 },
            ...(level !== 'deco' ? { diagram: { type: 'met_tangente_cuerdas', data: { pa: `${ab}`, ab: `${bc}`, pt: 'AT' } } } : {}),
            prompt: `En el gráfico adjunto, $AT$ es tangente a la circunferencia y la secante $ABCD$ es cortada en $C$ por la cuerda $TQ$. Si $AB = ${ab}\\text{ cm}$, $BC = ${bc}\\text{ cm}$, $TC = ${tc}\\text{ cm}$ y $CQ = ${cq}\\text{ cm}$, halla la longitud de $AT$.`,
            answerNum: sim.num,
            answerRaw: sim.raw,
            formulasUsed: [
              { name: 'Teorema de las cuerdas', tex: 'BC \\cdot CD = TC \\cdot CQ', note: 'Para dos cuerdas que se cortan en un punto interior $C$, los productos de sus segmentos son iguales.' },
              { name: 'Teorema de la tangente y secante', tex: 'AT^2 = AB \\cdot AD', note: 'Donde $AD = AB + BC + CD$ es la secante completa desde el punto exterior $A$.' },
            ],
            steps: [
              { title: 'Calcular $CD$ por teorema de las cuerdas', text: 'En la intersección interior $C$ de las cuerdas $BD$ y $TQ$, igualamos los productos de segmentos:', tex: `${bc} \\cdot CD = ${tc} \\cdot ${cq} \\implies CD = \\frac{${tc * cq}}{${bc}} = ${cd}\\text{ cm}` },
              { title: 'Obtener la secante total $AD$', text: 'Sumamos los tres tramos consecutivos desde $A$ hasta $D$:', tex: `AD = AB + BC + CD = ${ab} + ${bc} + ${cd} = ${ad}\\text{ cm}` },
              { title: 'Hallar $AT$ por potencia desde $A$', text: 'Aplicamos $AT^2 = AB \\cdot AD$ y simplificamos la raíz:', tex: `AT = \\sqrt{${ab} \\cdot ${ad}} = \\sqrt{${sq}} = ${sim.tex}\\text{ cm}` },
            ],
            tip: 'Resuelve en orden: primero cuerdas adentro para hallar $CD$, luego potencia afuera con toda la secante $AD$.',
            hint: `CD = (${tc}·${cq})/${bc} = ${cd} → AT = √(${ab}·${ad}) = ${sim.raw} cm.`,
            ...opt,
          };
        }

        const k = randInt(1, 3);
        const x = randInt(10, 24);
        const arcMin = randInt(20, 48);
        const arcMid = arcMin + 2 * x;
        const arcMax = arcMid + 2 * k * x;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [k * x + 4, Math.round((arcMax - arcMin) / 2), x + 6, Math.max(4, x - 4)],
          unit: '°',
        });
        return {
          title: 'Ángulos exteriores con dos pares de secantes',
          params: { r: 6 },
          ...(level !== 'deco' ? { diagram: { type: 'circ_dos_secantes', data: { alpha: `${k === 1 ? 'x' : k + 'x'}`, arco: `${arcMax}°` } } } : {}),
          prompt: `En la figura, dos pares de secantes determinan tres arcos consecutivos $\\widehat{AB} = ${arcMin}^\\circ$, $\\widehat{CD}$ y $\\widehat{EF} = ${arcMax}^\\circ$. Si el ángulo exterior entre los dos primeros arcos mide $x$ y entre los dos últimos mide $${k === 1 ? 'x' : k + 'x'}$, calcula $x$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Ángulo exterior entre dos secantes', tex: '\\alpha = \\frac{\\text{Arco mayor} - \\text{Arco menor}}{2}', note: 'Aplica la semidiferencia a cada par de secantes que comparten el arco intermedio $\\widehat{CD}$.' },
          ],
          steps: [
            { title: 'Expresar el arco intermedio $\\widehat{CD}$', text: `Del primer ángulo exterior $x$ entre $\\widehat{CD}$ y $\\widehat{AB} = ${arcMin}^\\circ$:`, tex: `x = \\frac{m\\widehat{CD} - ${arcMin}^\\circ}{2} \\implies m\\widehat{CD} = ${arcMin}^\\circ + 2x` },
            { title: 'Plantear la ecuación del segundo ángulo exterior', text: `Con el arco mayor $\\widehat{EF} = ${arcMax}^\\circ$ y el arco intermedio $\\widehat{CD}$:`, tex: `${k === 1 ? 'x' : k + 'x'} = \\frac{${arcMax}^\\circ - (${arcMin}^\\circ + 2x)}{2}` },
            { title: 'Despejar $x$', text: `Multiplicamos por $2$ y agrupamos las $x$ (${2 * k}x + 2x = ${2 * k + 2}x):`, tex: `${2 * k + 2}x = ${arcMax - arcMin}^\\circ \\implies x = ${x}^\\circ` },
          ],
          tip: 'Como atajo rápido, la diferencia entre los arcos extremos $\\widehat{EF} - \\widehat{AB}$ siempre iguala al doble de la suma de los ángulos exteriores.',
          hint: `m(CD) = ${arcMin}° + 2x → ${2 * k + 2}x = ${arcMax - arcMin}° → x = ${x}°.`,
          ...opt,
        };
      },
    },

    // 5. Áreas de Regiones Planas (2 plantillas con múltiples variantes gráficas)
    {
      tplId: 'pucp_graf_area_eq_rombo',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['tri_eq_sector', 'rombo_4sectores', 'tri_3arcos'],
      title: 'Regiones sombreadas con sectores y equiláteros',
      graphKey: 'sector_circular',
      unit: 'cm²',
      tex: 'S = r^2\\sqrt{3} - \\frac{\\pi r^2}{6},\\; S = R^2(2\\sqrt{3} - \\pi)',
      build({ level, targetId }) {
        if (targetId === 'rombo_4sectores') {
          const R = randInt(2, 9);
          const r2 = R * R;
          const ansTex = `${r2}(2\\sqrt{3} - \\pi)`;
          const ansRaw = `${r2}(2√3 - π)`;
          const ansNum = r2 * (2 * Math.sqrt(3) - Math.PI);
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: ansNum,
            distractors: [
              { tex: `${2 * r2}(2\\sqrt{3} - \\pi)`, raw: `${2 * r2}(2√3 - π)`, num: 2 * ansNum },
              { tex: `${r2}(3\\sqrt{3} - \\pi)`, raw: `${r2}(3√3 - π)`, num: r2 * (3 * Math.sqrt(3) - Math.PI) },
              { tex: `${r2}(4\\sqrt{3} - \\pi)`, raw: `${r2}(4√3 - π)`, num: r2 * (4 * Math.sqrt(3) - Math.PI) },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Rombo de 60° con cuatro sectores circulares',
            graphKey: 'cuadrilatero',
            params: { a: 2 * R, b: 2 * R, h: Math.round(R * Math.sqrt(3)) },
            ...(level !== 'deco' ? { diagram: { type: 'area_rombo_4sectores', data: { L: `${2 * R} cm`, D: `${R} cm` } } } : {}),
            prompt: `En el rombo mostrado de lado $${2 * R}\\text{ cm}$ y ángulos interiores de $60^\\circ$ y $120^\\circ$, se trazan cuatro sectores circulares centrados en cada vértice de radio $${R}\\text{ cm}$. Calcula el área de la región central sombreada.`,
            answerNum: ansNum,
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Área del rombo por ángulo interior', tex: 'A_{\\text{rombo}} = L^2 \\sin(\\theta)', note: 'Donde $L = 2R$ es el lado del rombo y $\\theta = 60^\\circ$ su ángulo agudo.' },
              { name: 'Suma de los cuatro sectores', tex: 'A_{\\text{4 sectores}} = \\frac{\\pi R^2(60^\\circ + 120^\\circ + 60^\\circ + 120^\\circ)}{360^\\circ} = \\pi R^2', note: 'Los cuatro ángulos interiores de todo cuadrilátero suman $360^\\circ$, formando un círculo completo de radio $R$.' },
            ],
            steps: [
              { title: 'Calcular el área del rombo', text: `Con lado $L = ${2 * R}\\text{ cm}$ y ángulo agudo $60^\\circ$, hallamos el área total del rombo:`, tex: `A_{\\text{rombo}} = (${2 * R})^2\\sin 60^\\circ = ${4 * r2}\\cdot\\frac{\\sqrt{3}}{2} = ${2 * r2}\\sqrt{3}\\text{ cm}^2` },
              { title: 'Reunir los cuatro sectores circulares', text: `Como los cuatro vértices tienen radios iguales ($R = ${R}\\text{ cm}$) y sus ángulos suman $360^\\circ$, los cuatro sectores juntos forman un círculo completo:`, tex: `A_{\\text{sectores}} = \\pi(${R})^2 = ${r2}\\pi\\text{ cm}^2` },
              { title: 'Restar para el área sombreada', text: 'Al rombo le quitamos el círculo equivalente:', tex: `S = ${2 * r2}\\sqrt{3} - ${r2}\\pi = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'En cualquier cuadrilátero con 4 sectores iguales centrados en sus vértices, la suma de los 4 sectores siempre equivale a UN círculo completo ($\\pi R^2$).',
            hint: `Rombo ${2 * r2}√3 menos círculo ${r2}π → ${ansRaw} cm².`,
            ...opt,
          };
        }

        if (targetId === 'tri_3arcos') {
          const r = 2 * randInt(2, 7);
          const coef = (r * r) / 2;
          const ansTex = `${coef}(2\\sqrt{3} - \\pi)`;
          const ansRaw = `${coef}(2√3 - π)`;
          const ansNum = coef * (2 * Math.sqrt(3) - Math.PI);
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: ansNum,
            distractors: [
              { tex: `${2 * coef}(2\\sqrt{3} - \\pi)`, raw: `${2 * coef}(2√3 - π)`, num: 2 * ansNum },
              { tex: `${coef}(3\\sqrt{3} - \\pi)`, raw: `${coef}(3√3 - π)`, num: coef * (3 * Math.sqrt(3) - Math.PI) },
              { tex: `${coef}(4\\sqrt{3} - \\pi)`, raw: `${coef}(4√3 - π)`, num: coef * (4 * Math.sqrt(3) - Math.PI) },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Región entre tres arcos en triángulo equilátero',
            graphKey: 'circunferencia',
            params: { r },
            ...(level !== 'deco' ? { diagram: { type: 'area_tri_eq_sector', data: { r: `${r} cm` } } } : {}),
            prompt: `En la figura, las tres circunferencias congruentes de radio $${r}\\text{ cm}$ son tangentes exteriores dos a dos. Halla el área exacta de la región sombreada entre ellas.`,
            answerNum: ansNum,
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Área del triángulo equilátero', tex: 'A_{\\triangle} = \\frac{(2r)^2\\sqrt{3}}{4} = r^2\\sqrt{3}', note: 'Los centros forman un triángulo equilátero de lado $2r$.' },
              { name: 'Suma de tres sectores de $60^\\circ$', tex: 'A_{\\text{sectores}} = \\frac{\\pi r^2}{2}', note: 'Tres sectores de $60^\\circ$ suman $180^\\circ$ (un semicírculo).' },
            ],
            steps: [
              { title: 'Calcular el área del triángulo de centros', text: `Al unir los centros se forma un triángulo equilátero de lado $2r = ${2 * r}\\text{ cm}$:`, tex: `A_{\\triangle} = \\frac{(${2 * r})^2\\sqrt{3}}{4} = ${r * r}\\sqrt{3}\\text{ cm}^2` },
              { title: 'Calcular el área de los tres sectores internos', text: `Los tres sectores de $60^\\circ$ equivalen a medio círculo de radio $r = ${r}\\text{ cm}$:`, tex: `A_{\\text{sectores}} = \\frac{\\pi(${r})^2}{2} = ${coef}\\pi\\text{ cm}^2` },
              { title: 'Restar y factorizar', text: 'Restamos el semicírculo del triángulo equilátero:', tex: `S = ${r * r}\\sqrt{3} - ${coef}\\pi = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'En tres círculos iguales tangentes dos a dos, el área encerrada siempre tiene la forma $\\frac{r^2}{2}(2\\sqrt{3} - \\pi)$.',
            hint: `Δ equilátero menos semicírculo → ${ansRaw} cm².`,
            ...opt,
          };
        }

        const r = 6 * randInt(1, 4);
        const r2 = r * r;
        const piCoef = r2 / 6;
        const ansTex = `${piCoef}(6\\sqrt{3} - \\pi)`;
        const ansRaw = `${piCoef}(6√3 - π)`;
        const ansNum = piCoef * (6 * Math.sqrt(3) - Math.PI);
        const opt = buildSmartOptions({
          correctTex: ansTex,
          correctRaw: ansRaw,
          correctNum: ansNum,
          distractors: [
            { tex: `${piCoef}(3\\sqrt{3} - \\pi)`, raw: `${piCoef}(3√3 - π)`, num: piCoef * (3 * Math.sqrt(3) - Math.PI) },
            { tex: `${piCoef}(12\\sqrt{3} - \\pi)`, raw: `${piCoef}(12√3 - π)`, num: piCoef * (12 * Math.sqrt(3) - Math.PI) },
            { tex: `${2 * piCoef}(6\\sqrt{3} - \\pi)`, raw: `${2 * piCoef}(6√3 - π)`, num: 2 * ansNum },
          ],
          unit: 'cm²',
        });
        return {
          title: 'Triángulo equilátero menos sector de 60°',
          params: { r: 2 * r, r2: 0, angle: 60 },
          ...(level !== 'deco' ? { diagram: { type: 'area_tri_eq_sector', data: { r: `${r} cm` } } } : {}),
          prompt: `En el gráfico adjunto, un triángulo equilátero tiene lado $2r = ${2 * r}\\text{ cm}$ y se recorta en uno de sus vértices un sector circular de radio $r = ${r}\\text{ cm}$ y $60^\\circ$. Calcula el área exacta de la región restante.`,
          answerNum: ansNum,
          answerRaw: ansRaw,
          formulasUsed: [
            { name: 'Área del triángulo equilátero', tex: 'A_{\\triangle} = \\frac{L^2\\sqrt{3}}{4}', note: 'Donde $L = 2r$ es la longitud del lado del triángulo.' },
            { name: 'Área del sector circular de $60^\\circ$', tex: 'A_{\\text{sector}} = \\frac{\\pi r^2 \\cdot 60^\\circ}{360^\\circ} = \\frac{\\pi r^2}{6}', note: 'Un sector de $60^\\circ$ equivale exactamente a la sexta parte del círculo.' },
          ],
          steps: [
            { title: 'Calcular el área del triángulo equilátero', text: `Con lado $L = ${2 * r}\\text{ cm}$:`, tex: `A_{\\triangle} = \\frac{(${2 * r})^2\\sqrt{3}}{4} = ${r2}\\sqrt{3}\\text{ cm}^2` },
            { title: 'Calcular el área del sector recortado', text: `Un ángulo de $60^\\circ$ representa $\\frac{1}{6}$ del círculo completo de radio $r = ${r}\\text{ cm}$:`, tex: `A_{\\text{sector}} = \\frac{\\pi(${r})^2}{6} = ${piCoef}\\pi\\text{ cm}^2` },
            { title: 'Restar el sector y factorizar', text: 'Al área del triángulo le restamos el sector circular:', tex: `S = ${r2}\\sqrt{3} - ${piCoef}\\pi = ${ansTex}\\text{ cm}^2` },
          ],
          tip: 'Antes de operar con grados, simplifica $\\frac{60^\\circ}{360^\\circ} = \\frac{1}{6}$ para evitar números grandes.',
          hint: `${r2}√3 − ${piCoef}π = ${ansRaw} cm².`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_area_cuad_semicirc',
      topic: 'Áreas de Regiones Planas',
      levels: ['intermedio', 'avanzado'],
      targets: ['cuadrante_franja', 'semicirc_tri', 'sector60_circ'],
      title: 'Regiones circulares, cuadrante y semicírculo inscrito',
      graphKey: 'sector_circular',
      unit: 'cm²',
      tex: 'S = \\frac{2\\pi r^2}{3} - \\frac{r^2\\sqrt{3}}{2},\\; r = \\frac{2S}{AB + BC}',
      build({ level, targetId }) {
        if (targetId === 'semicirc_tri') {
          const fam = pickOne([
            { sides: [13, 14, 15], area: 84 },
            { sides: [9, 10, 17], area: 36 },
            { sides: [6, 8, 10], area: 24 },
            { sides: [5, 12, 13], area: 30 },
          ]);
          const k = randInt(1, 3);
          const ab = fam.sides[0] * k;
          const bc = fam.sides[2] * k;
          const ac = fam.sides[1] * k;
          const S = fam.area * k * k;
          const num = 2 * S;
          const den = ab + bc;
          const g = gcd(num, den);
          const rNum = num / den;
          const coefNum = (num / g) ** 2;
          const coefDen = 2 * (den / g) ** 2;
          const texAns = formatPi(coefNum, coefDen);
          const g2 = gcd(coefNum, coefDen);
          const cN = coefNum / g2;
          const cD = coefDen / g2;
          const rawAns = cD === 1 ? `${cN}π` : `${cN}π/${cD}`;
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: (coefNum / coefDen) * Math.PI,
            distractors: [
              { tex: formatPi(coefNum, coefDen / 2), raw: `${cN * 2}π/${cD}`, num: ((coefNum * 2) / coefDen) * Math.PI },
              { tex: formatPi(coefNum + 2, coefDen), raw: `${cN + 1}π/${cD}`, num: ((coefNum + 2) / coefDen) * Math.PI },
              { tex: formatPi(coefNum, coefDen + 2), raw: `${cN}π/${cD + 1}`, num: (coefNum / (coefDen + 2)) * Math.PI },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Semicírculo inscrito en triángulo',
            graphKey: 'triangulo_oblicuo',
            params: { a: ab, b: bc, c: ac },
            ...(level !== 'deco' ? { diagram: { type: 'area_semicirc_tri', data: { a: `${ab} cm`, b: `${bc} cm` } } } : {}),
            prompt: `En el gráfico, un semicírculo cuyo diámetro está contenido en $AC$ es tangente a los lados $AB = ${ab}\\text{ cm}$ y $BC = ${bc}\\text{ cm}$ de un triángulo $ABC$ de área $${S}\\text{ cm}^2$. Halla el área exacta del semicírculo.`,
            answerNum: (coefNum / coefDen) * Math.PI,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Descomposición de áreas por ceviana al centro', tex: 'S = \\frac{AB\\cdot r}{2} + \\frac{BC\\cdot r}{2} \\implies r = \\frac{2S}{AB + BC}', note: 'Al unir el centro del semicírculo con $B$, el radio $r$ actúa como altura de $\\triangle ABO$ y $\\triangle BCO$.' },
              { name: 'Área del semicírculo', tex: 'A_{\\text{semi}} = \\frac{\\pi r^2}{2}', note: 'Mitad del área del círculo de radio $r$.' },
            ],
            steps: [
              { title: 'Unir el vértice $B$ con el centro $O$ del semicírculo', text: 'Al trazar $BO$, $\\triangle ABC$ queda dividido en $\\triangle ABO$ y $\\triangle BCO$, cuyas alturas relativas a $AB$ y $BC$ miden exactamente $r$ (por tangencia).' },
              { title: 'Despejar el radio $r$', text: `Sumamos ambas áreas e igualamos al área total $S = ${S}\\text{ cm}^2$:`, tex: `\\frac{${ab}\\cdot r}{2} + \\frac{${bc}\\cdot r}{2} = ${S} \\implies r = \\frac{2(${S})}{${ab} + ${bc}} = ${formatFrac(num, den)}\\text{ cm}` },
              { title: 'Calcular el área del semicírculo', text: 'Elevamos $r$ al cuadrado y multiplicamos por $\\frac{\\pi}{2}$:', tex: `A_{\\text{semi}} = \\frac{\\pi r^2}{2} = ${texAns}\\text{ cm}^2` },
            ],
            tip: 'En semicírculos inscritos tangentes a dos lados, une siempre el centro con el vértice opuesto y suma las áreas de los dos subtriángulos.',
            hint: `r = 2(${S})/(${ab}+${bc}) → A = πr²/2 = ${rawAns} cm².`,
            ...opt,
          };
        }

        if (targetId === 'sector60_circ') {
          const R = 3 * randInt(2, 9);
          const r = R / 3;
          const coef = r * r;
          const ansTex = formatPi(coef, 1);
          const ansRaw = `${coef}π`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.PI,
            distractors: [
              { tex: formatPi(2 * coef, 1), raw: `${2 * coef}π`, num: 2 * coef * Math.PI },
              { tex: formatPi(4 * coef, 1), raw: `${4 * coef}π`, num: 4 * coef * Math.PI },
              { tex: formatPi(9 * coef, 6), raw: `${(9 * coef) / 6}π`, num: ((9 * coef) / 6) * Math.PI },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Círculo sombreado en sector circular de 60°',
            params: { r: R, r2: 0, angle: 60 },
            ...(level !== 'deco' ? { diagram: { type: 'area_sector60_circ', data: { R: `${R} cm` } } } : {}),
            prompt: `En la figura, el círculo sombreado está inscrito en el sector circular de radio $R = ${R}\\text{ cm}$ y ángulo central $60^\\circ$. Calcula el área exacta del círculo.`,
            answerNum: coef * Math.PI,
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Inradio en sector de $60^\\circ$', tex: '\\sin 30^\\circ = \\frac{r}{R - r} \\implies r = \\frac{R}{3}', note: 'La bisectriz del ángulo de $60^\\circ$ genera un triángulo notable de $30^\\circ$.' },
              { name: 'Área del círculo', tex: 'A = \\pi r^2', note: 'Área de la región circular sombreada.' },
            ],
            steps: [
              { title: 'Trazar la bisectriz del ángulo de $60^\\circ$', text: 'El centro del círculo inscrito está sobre la bisectriz, a distancia $R - r$ del vértice del sector, y forma $30^\\circ$ con los radios.' },
              { title: 'Despejar $r$ con $\\sin 30^\\circ = \\frac{1}{2}$', text: `Igualamos la razón trigonométrica en el triángulo rectángulo formado:`, tex: `\\frac{r}{${R} - r} = \\frac{1}{2} \\implies r = \\frac{${R}}{3} = ${r}\\text{ cm}` },
              { title: 'Calcular el área del círculo sombreado', text: 'Elevamos $r$ al cuadrado y multiplicamos por $\\pi$:', tex: `A = \\pi(${r})^2 = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'Recuerda el atajo: para un sector de $60^\\circ$, $r = R/3$; no lo confundas con un cuadrante ($90^\\circ$), donde $r = R(\\sqrt{2} - 1)$.',
            hint: `r = R/3 = ${r} cm → A = ${ansRaw} cm².`,
            ...opt,
          };
        }

        const r = 2 * randInt(1, 5);
        const r2 = r * r;
        const cPi = (2 * r2) / 3;
        const cR3 = r2 / 2;
        const ansNum = (2 * Math.PI * r2) / 3 - (r2 * Math.sqrt(3)) / 2;
        const gPi = gcd(2 * r2, 3);
        const piTex = formatPi(2 * r2, 3);
        const r3Tex = cR3 === 1 ? '\\sqrt{3}' : `${cR3}\\sqrt{3}`;
        const ansTex = `${piTex} - ${r3Tex}`;
        const piRaw = gPi === 3 ? `${(2 * r2) / 3}π` : `${2 * r2}π/3`;
        const r3Raw = cR3 === 1 ? '√3' : `${cR3}√3`;
        const ansRaw = `${piRaw} - ${r3Raw}`;
        const opt = buildSmartOptions({
          correctTex: ansTex,
          correctRaw: ansRaw,
          correctNum: ansNum,
          distractors: [
            { tex: `${formatPi(r2, 3)} - ${r3Tex}`, raw: `${r2}π/3 - ${r3Raw}`, num: (Math.PI * r2) / 3 - (r2 * Math.sqrt(3)) / 2 },
            { tex: `${piTex} - ${r2}\\sqrt{3}`, raw: `${piRaw} - ${r2}√3`, num: (2 * Math.PI * r2) / 3 - r2 * Math.sqrt(3) },
            { tex: `${formatPi(r2, 1)} - ${r3Tex}`, raw: `${r2}π - ${r3Raw}`, num: Math.PI * r2 - (r2 * Math.sqrt(3)) / 2 },
          ],
          unit: 'cm²',
        });
        return {
          title: 'Franja en cuadrante circular con semicírculo',
          params: { r: 2 * r, r2: 0, angle: 90 },
          ...(level !== 'deco' ? { diagram: { type: 'area_cuadrante_franja', data: { r: `${2 * r} cm` } } } : {}),
          prompt: `En el cuadrante circular $AOB$ mostrado de radio $2r = ${2 * r}\\text{ cm}$, se traza el semicírculo interior de diámetro $OB$ y la tangente horizontal superior. Calcula el área exacta de la región sombreada comprendida entre el arco mayor y el semicírculo.`,
          answerNum: ansNum,
          answerRaw: ansRaw,
          formulasUsed: [
            { name: 'Área del sector circular', tex: 'A_{\\text{sector}} = \\frac{\\pi R^2\\theta}{360^\\circ}', note: 'Donde $R = 2r$ para el cuadrante y $\\theta$ es el ángulo central.' },
            { name: 'Área del triángulo rectángulo notable ($30^\\circ\\text{--}60^\\circ$)', tex: 'A_{\\triangle} = \\frac{r \\cdot r\\sqrt{3}}{2} = \\frac{r^2\\sqrt{3}}{2}', note: 'Aparece al unir el origen $O$ con el punto de corte de la tangente horizontal.' },
          ],
          steps: [
            { title: 'Identificar los radios y el ángulo de $60^\\circ$', text: `El cuadrante tiene radio $R = 2r = ${2 * r}\\text{ cm}$ y el semicírculo tiene radio $r = ${r}\\text{ cm}$. La tangente horizontal superior pasa a distancia $r$ de $OB$, por lo que $\\sin(\\theta) = \\frac{r}{2r} = \\frac{1}{2} \\implies \\theta = 30^\\circ$ (dejando $60^\\circ$ respecto a $OA$).` },
            { title: 'Descomponer la región sombreada', text: 'Restando el sector/semicírculo interior y el triángulo notable de catetos $r$ y $r\\sqrt{3}$, el área pedida combina el sector de $60^\\circ$ de radio $2r$ (equivalente a $\\frac{2\\pi r^2}{3}$) menos $\\frac{r^2\\sqrt{3}}{2}$.' },
            { title: 'Evaluar la expresión exacta', text: `Sustituimos $r = ${r}\\text{ cm}$:`, tex: `S = \\frac{2\\pi(${r})^2}{3} - \\frac{(${r})^2\\sqrt{3}}{2} = ${ansTex}\\text{ cm}^2` },
          ],
          tip: 'Cuando una tangente paralela al radio corta a un arco de radio $2r$ a distancia $r$, siempre aparece el triángulo notable de $30^\\circ\\text{--}60^\\circ$.',
          hint: `S = 2πr²/3 − r²√3/2 = ${ansRaw} cm².`,
          ...opt,
        };
      },
    },

    // ==================== 6. GEOMETRÍA DEL ESPACIO (10 plantillas PUCP) ====================
    // 1. Hexaedro regular (cubo): centro-vértice, triángulo de diagonales y octaedro conjugado
    {
      tplId: 'pucp_esp_cubo_octaedro',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['dist_centro_vertice', 'triangulo_diagonales', 'octaedro_conjugado'],
      title: 'Hexaedro regular y octaedro conjugado',
      graphKey: 'cubo',
      unit: 'cm²',
      tex: 'd = \\frac{a\\sqrt{6}}{2},\\; S = \\frac{a^2\\sqrt{3}}{2},\\; V_{\\text{oct}} = \\frac{a^3}{6}',
      build({ level, targetId }) {
        if (targetId === 'triangulo_diagonales') {
          if (Math.random() < 0.45) {
            const k = randInt(1, 5);
            const a = 2 * k;
            const coef = k * k;
            const sTex = coef === 1 ? '\\sqrt{3}' : `${coef}\\sqrt{3}`;
            const vol = a * a * a;
            const opt = buildSmartOptions({
              correctTex: String(vol),
              correctRaw: String(vol),
              correctNum: vol,
              distractors: [
                { tex: String(6 * a * a), raw: String(6 * a * a), num: 6 * a * a },
                { tex: String(vol * 2), raw: String(vol * 2), num: vol * 2 },
                { tex: String(Math.max(1, Math.round(vol / 8))), raw: String(Math.max(1, Math.round(vol / 8))), num: Math.max(1, Math.round(vol / 8)) },
              ],
              unit: 'cm³',
            });
            return {
              title: 'Cubo desde el triángulo de centros de tres caras',
              graphKey: 'cubo',
              unit: 'cm³',
              tex: 'S_{TOP} = \\frac{a^2\\sqrt{3}}{8},\\; V = a^3',
              params: { a },
              ...(level !== 'deco' ? { diagram: { type: 'esp_cubo_triangulo', data: { a: 'a' } } } : {}),
              prompt: `En un hexaedro regular $ABCD\\text{-}EFGH$, se unen los centros $T$, $O$ y $P$ de tres caras concurrentes en un mismo vértice. Si el área del triángulo $TOP$ es $${sTex}\\text{ cm}^2$, calcula el volumen del cubo.`,
              answerNum: vol,
              answerRaw: String(vol),
              formulasUsed: [
                { name: 'Segmento entre centros de caras adyacentes', tex: 'L = \\frac{a\\sqrt{2}}{2}', note: 'Donde $a$ es la arista del cubo y $L$ la distancia entre centros de dos caras concurrentes.' },
                { name: 'Área del triángulo equilátero y volumen del cubo', tex: 'S_{\\triangle} = \\frac{L^2\\sqrt{3}}{4},\\quad V = a^3', note: 'Al sustituir $L = a\\sqrt{2}/2$ se obtiene $S_{TOP} = a^2\\sqrt{3}/8$.' },
              ],
              steps: [
                { title: 'Identificar la naturaleza del triángulo $TOP$', text: 'Cada lado de $\\triangle TOP$ une los centros de dos caras adyacentes del cubo. Si trazamos las paralelas medias en el triángulo formado por las diagonales de esas caras, cada lado mide $L = \\frac{a\\sqrt{2}}{2}$, por lo que $\\triangle TOP$ es equilátero:' , tex: `S_{TOP} = \\frac{(a\\sqrt{2}/2)^2\\sqrt{3}}{4} = \\frac{a^2\\sqrt{3}}{8}` },
                { title: 'Despejar la arista $a$ del cubo', text: `Igualamos esta expresión con el área dada ($${sTex}\\text{ cm}^2$):`, tex: `\\frac{a^2\\sqrt{3}}{8} = ${sTex} \\implies a^2 = ${8 * coef} \\implies a = ${a}\\text{ cm}` },
                { title: 'Calcular el volumen del cubo', text: 'Elevamos la arista encontrada al cubo:', tex: `V = a^3 = ${a}^3 = ${vol}\\text{ cm}^3` },
              ],
              tip: 'Recuerda que el segmento que une centros de caras adyacentes mide $a\\sqrt{2}/2$, exactamente la mitad de la diagonal de una cara.',
              hint: `S_TOP = a²√3/8 = ${coef}√3 → a = ${a} cm → V = ${vol} cm³.`,
              ...opt,
            };
          }

          const k = randInt(2, 9);
          const a = 2 * k;
          const coef = 2 * k * k;
          const ansTex = `${coef}\\sqrt{3}`;
          const ansRaw = `${coef}√3`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.sqrt(3),
            distractors: [
              { tex: `${a * a}\\sqrt{3}`, raw: `${a * a}√3`, num: a * a * Math.sqrt(3) },
              { tex: `${k * k}\\sqrt{3}`, raw: `${k * k}√3`, num: k * k * Math.sqrt(3) },
              { tex: `${coef}\\sqrt{2}`, raw: `${coef}√2`, num: coef * Math.sqrt(2) },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Área del triángulo de tres vértices no consecutivos',
            graphKey: 'cubo',
            unit: 'cm²',
            tex: 'S = \\frac{(a\\sqrt{2})^2\\sqrt{3}}{4} = \\frac{a^2\\sqrt{3}}{2}',
            params: { a },
            ...(level !== 'deco' ? { diagram: { type: 'esp_cubo_triangulo', data: { a: `${a} cm` } } } : {}),
            prompt: `En un hexaedro regular $ABCD\\text{-}EFGH$ cuya arista mide $${a}\\text{ cm}$, calcula el área exacta del triángulo $\\triangle BEG$ formado al unir tres vértices no consecutivos dos a dos.`,
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Diagonal de una cara del cubo', tex: 'd_{\\text{cara}} = a\\sqrt{2}', note: 'Donde $a$ es la arista de cada cara cuadrada.' },
              { name: 'Área del triángulo equilátero', tex: 'S = \\frac{L^2\\sqrt{3}}{4}', note: 'Con $L = a\\sqrt{2}$ resulta la fórmula directa $S = a^2\\sqrt{3}/2$.' },
            ],
            steps: [
              { title: 'Determinar la longitud de los lados', text: 'Al unir tres vértices no consecutivos ($B$, $E$ y $G$), cada segmento ($BE$, $EG$ y $BG$) es la diagonal de una cara cuadrada del cubo:', tex: `L = a\\sqrt{2} = ${a}\\sqrt{2}\\text{ cm}` },
              { title: 'Reconocer el triángulo equilátero', text: 'Como los tres lados miden lo mismo ($' + a + '\\sqrt{2}\\text{ cm}$), $\\triangle BEG$ es un triángulo equilátero.' },
              { title: 'Calcular el área exacta', text: 'Aplicamos la fórmula del área del triángulo equilátero:', tex: `S = \\frac{L^2\\sqrt{3}}{4} = \\frac{(${a}\\sqrt{2})^2\\sqrt{3}}{4} = \\frac{${2 * a * a}\\sqrt{3}}{4} = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'Al unir tres vértices alternados de un cubo siempre obtienes un triángulo equilátero de lado $a\\sqrt{2}$, nunca un triángulo rectángulo.',
            hint: `Triángulo equilátero de lado ${a}√2 cm → S = (${a}²√3)/2 = ${ansRaw} cm².`,
            ...opt,
          };
        }

        if (targetId === 'octaedro_conjugado') {
          const askVol = Math.random() < 0.5;
          if (askVol) {
            const k = randInt(1, 4);
            const a = 6 * k;
            const vol = (a * a * a) / 6;
            const opt = buildSmartOptions({
              correctTex: String(vol),
              correctRaw: String(vol),
              correctNum: vol,
              distractors: [
                { tex: String((a * a * a) / 3), raw: String((a * a * a) / 3), num: (a * a * a) / 3 },
                { tex: String((a * a * a) / 2), raw: String((a * a * a) / 2), num: (a * a * a) / 2 },
                { tex: String((a * a * a) / 12), raw: String((a * a * a) / 12), num: (a * a * a) / 12 },
              ],
              unit: 'cm³',
            });
            return {
              title: 'Volumen del octaedro conjugado inscrito en un cubo',
              graphKey: 'octaedro',
              unit: 'cm³',
              tex: 'V_{\\text{oct}} = \\frac{a^3}{6}',
              params: { a },
              prompt: `Al unir los centros de las seis caras de un cubo de $${a}\\text{ cm}$ de arista se forma un octaedro regular inscrito. Calcula el volumen de dicho octaedro.`,
              answerNum: vol,
              answerRaw: String(vol),
              formulasUsed: [
                { name: 'Arista del octaedro conjugado', tex: 'l = \\frac{a\\sqrt{2}}{2}', note: 'Donde $a$ es la arista del cubo circunscrito y $l$ la del octaedro inscrito.' },
                { name: 'Volumen del octaedro regular', tex: 'V_{\\text{oct}} = \\frac{l^3\\sqrt{2}}{3} = \\frac{a^3}{6}', note: 'Equivale a la sexta parte del volumen del cubo que lo contiene.' },
              ],
              steps: [
                { title: 'Hallar la arista del octaedro inscrito', text: 'La arista $l$ del octaedro une los centros de dos caras contiguas del cubo, formando un triángulo rectángulo isósceles de catetos $a/2$:', tex: `l = \\frac{a\\sqrt{2}}{2} = \\frac{${a}\\sqrt{2}}{2} = ${3 * k}\\sqrt{2}\\text{ cm}` },
                { title: 'Descomponer en dos pirámides', text: 'El octaedro se divide por su plano ecuatorial en dos pirámides cuadrangulares de base $l^2 = \\frac{a^2}{2}$ y altura $\\frac{a}{2}$.' },
                { title: 'Calcular el volumen total', text: 'Sumamos el volumen de ambas pirámides (o aplicamos directamente $V_{\\text{oct}} = \\frac{a^3}{6}$):', tex: `V_{\\text{oct}} = 2\\cdot\\frac{1}{3}\\left(\\frac{a^2}{2}\\right)\\left(\\frac{a}{2}\\right) = \\frac{a^3}{6} = \\frac{${a}^3}{6} = ${vol}\\text{ cm}^3` },
              ],
              tip: 'El octaedro conjugado ocupa exactamente $1/6$ del volumen del cubo; memorizar $V = a^3/6$ ahorra mucho tiempo en examen.',
              hint: `Octaedro inscrito en cubo de arista ${a} cm: V = a³/6 = ${vol} cm³.`,
              ...opt,
            };
          }

          const a = randInt(3, 12);
          const coef = a * a;
          const ansTex = `${coef}\\sqrt{3}`;
          const ansRaw = `${coef}√3`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.sqrt(3),
            distractors: [
              { tex: `${2 * coef}\\sqrt{3}`, raw: `${2 * coef}√3`, num: 2 * coef * Math.sqrt(3) },
              { tex: formatFrac(coef, 2) + '\\sqrt{3}', raw: `${coef / 2}√3`, num: (coef / 2) * Math.sqrt(3) },
              { tex: `${coef}\\sqrt{2}`, raw: `${coef}√2`, num: coef * Math.sqrt(2) },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Área total del octaedro conjugado inscrito',
            graphKey: 'octaedro',
            unit: 'cm²',
            tex: 'l = \\frac{a\\sqrt{2}}{2},\\; A_{\\text{oct}} = 2l^2\\sqrt{3} = a^2\\sqrt{3}',
            params: { a },
            prompt: `Un octaedro regular tiene sus vértices en los centros de las seis caras de un cubo de $${a}\\text{ cm}$ de arista. Halla el área total exacta del octaedro.`,
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Arista del octaedro conjugado', tex: 'l = \\frac{a\\sqrt{2}}{2}', note: 'Donde $a$ es la arista del cubo y $l$ la del octaedro inscrito.' },
              { name: 'Área total del octaedro regular', tex: 'A_{\\text{oct}} = 8\\cdot\\frac{l^2\\sqrt{3}}{4} = 2l^2\\sqrt{3}', note: 'El octaedro está formado por $8$ triángulos equiláteros congruentes de lado $l$.' },
            ],
            steps: [
              { title: 'Relacionar las aristas $l$ y $a$', text: 'Cada arista $l$ del octaedro une centros de caras adyacentes del cubo, por lo que mide la mitad de la diagonal de una cara:', tex: `l = \\frac{a\\sqrt{2}}{2} \\implies l^2 = \\frac{a^2}{2}` },
              { title: 'Expresar el área de las $8$ caras', text: 'El área total de un octaedro regular es $8$ veces el área de un triángulo equilátero de lado $l$, es decir $2l^2\\sqrt{3}$.' },
              { title: 'Sustituir $a = ' + a + '\\text{ cm}$', text: 'Reemplazamos $l^2 = a^2/2$ para obtener el área exacta:', tex: `A_{\\text{oct}} = 2\\left(\\frac{${a}^2}{2}\\right)\\sqrt{3} = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'En función de la arista $a$ del cubo, el área del octaedro inscrito se simplifica directamente a $a^2\\sqrt{3}$.',
            hint: `l = a√2/2 → A = 2l²√3 = a²√3 = ${ansRaw} cm².`,
            ...opt,
          };
        }

        if (Math.random() < 0.45) {
          const d = randInt(3, 14);
          const areaT = 4 * d * d;
          const opt = buildSmartOptions({
            correctTex: String(areaT),
            correctRaw: String(areaT),
            correctNum: areaT,
            distractors: [
              { tex: String(6 * d * d), raw: String(6 * d * d), num: 6 * d * d },
              { tex: String(2 * d * d), raw: String(2 * d * d), num: 2 * d * d },
              { tex: String(8 * d * d), raw: String(8 * d * d), num: 8 * d * d },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Área total del cubo desde distancia centro-vértice',
            graphKey: 'cubo',
            unit: 'cm²',
            tex: 'd = \\frac{a\\sqrt{6}}{2} \\implies A_T = 6a^2 = 4d^2',
            params: { a: Math.max(2, Math.round((2 * d) / Math.sqrt(6))) },
            ...(level !== 'deco' ? { diagram: { type: 'esp_cubo_centro_cara', data: { a: 'a', d: `${d} cm` } } } : {}),
            prompt: `En un hexaedro regular $ABCD\\text{-}EFGH$, $O$ es el centro de la cara $CDHG$ y la distancia $AO$ mide $${d}\\text{ cm}$. Calcula el área total del hexaedro.`,
            answerNum: areaT,
            answerRaw: String(areaT),
            formulasUsed: [
              { name: 'Pitágoras en el espacio (centro-vértice)', tex: 'd^2 = a^2 + \\left(\\frac{a\\sqrt{2}}{2}\\right)^2 = \\frac{3a^2}{2}', note: 'Donde $a$ es la arista del cubo y $d$ la distancia del centro de una cara a un vértice opuesto.' },
              { name: 'Área total del hexaedro regular', tex: 'A_T = 6a^2', note: 'Suma de las áreas de las $6$ caras cuadradas de lado $a$.' },
            ],
            steps: [
              { title: 'Formar el triángulo rectángulo auxiliar', text: 'Proyectamos el segmento $AO$ sobre la cara $CDHG$ (o bajamos la perpendicular desde $O$ a la arista $AD$): los catetos miden la arista $a$ y la semidiagonal de una cara $\\frac{a\\sqrt{2}}{2}$.' },
              { title: 'Aplicar Pitágoras en el espacio', text: 'Relacionamos $d = AO$ con la arista $a$:', tex: `d^2 = a^2 + \\left(\\frac{a\\sqrt{2}}{2}\\right)^2 = a^2 + \\frac{a^2}{2} = \\frac{3a^2}{2}` },
              { title: 'Despejar $6a^2$ sin hallar $a$', text: `Multiplicamos por $4$ ambos lados para obtener directamente el área total ($6a^2 = 4d^2$):`, tex: `A_T = 6a^2 = 4(${d})^2 = ${areaT}\\text{ cm}^2` },
            ],
            tip: 'No necesitas despejar $a$ con radicales: de $d^2 = \\frac{3}{2}a^2$ pasa directo a $A_T = 6a^2 = 4d^2$.',
            hint: `d² = 3a²/2 → A_T = 6a² = 4d² = 4(${d}²) = ${areaT} cm².`,
            ...opt,
          };
        }

        const k = randInt(2, 7);
        const a = 2 * k;
        const dTex = `${k}\\sqrt{6}`;
        const askVol = Math.random() < 0.5;
        if (askVol) {
          const vol = a * a * a;
          const opt = buildSmartOptions({
            correctTex: String(vol),
            correctRaw: String(vol),
            correctNum: vol,
            distractors: [
              { tex: String(2 * vol), raw: String(2 * vol), num: 2 * vol },
              { tex: String(Math.round(vol * 1.5)), raw: String(Math.round(vol * 1.5)), num: Math.round(vol * 1.5) },
              { tex: String(4 * a * a), raw: String(4 * a * a), num: 4 * a * a },
              { tex: String(a * a), raw: String(a * a), num: a * a },
              { tex: String(vol / 2), raw: String(vol / 2), num: vol / 2 },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Hexaedro regular: distancia centro-vértice opuesto',
            graphKey: 'cubo',
            unit: 'cm³',
            tex: 'd = \\frac{a\\sqrt{6}}{2},\\; V = a^3',
            params: { a },
            ...(level !== 'deco' ? { diagram: { type: 'esp_cubo_centro_cara', data: { a: 'a', d: `${k}√6 cm` } } } : {}),
            prompt: `En un cubo, la distancia desde el centro de una cara hasta un vértice de la cara opuesta mide $${dTex}\\text{ cm}$. Calcula el volumen del cubo.`,
            answerNum: vol,
            answerRaw: String(vol),
            formulasUsed: [
              { name: 'Distancia centro de cara a vértice opuesto', tex: 'd = \\frac{a\\sqrt{6}}{2}', note: 'Resulta de Pitágoras entre la arista $a$ y la semidiagonal de una cara $a\\sqrt{2}/2$.' },
              { name: 'Volumen del cubo', tex: 'V = a^3', note: 'Donde $a$ es la longitud de la arista.' },
            ],
            steps: [
              { title: 'Plantear el triángulo rectángulo espacial', text: 'El segmento $d$ es la hipotenusa de un triángulo rectángulo cuyos catetos son la arista $a$ (perpendicular entre caras opuestas) y la mitad de la diagonal de la cara ($\\frac{a\\sqrt{2}}{2}$):', tex: `d^2 = a^2 + \\left(\\frac{a\\sqrt{2}}{2}\\right)^2 = \\frac{3a^2}{2} \\implies d = \\frac{a\\sqrt{6}}{2}` },
              { title: 'Despejar la arista $a$', text: `Igualamos con el dato $d = ${dTex}\\text{ cm}$:`, tex: `\\frac{a\\sqrt{6}}{2} = ${dTex} \\implies a = ${a}\\text{ cm}` },
              { title: 'Calcular el volumen del cubo', text: 'Elevamos la arista al cubo:', tex: `V = a^3 = ${a}^3 = ${vol}\\text{ cm}^3` },
            ],
            tip: 'No confundas la diagonal del cubo ($a\\sqrt{3}$) con la distancia centro-vértice opuesto ($a\\sqrt{6}/2$).',
            hint: `d = a√6/2 = ${k}√6 → a = ${a} cm → V = ${vol} cm³.`,
            ...opt,
          };
        }

        const areaT = 6 * a * a;
        const opt = buildSmartOptions({
          correctTex: String(areaT),
          correctRaw: String(areaT),
          correctNum: areaT,
          distractors: [
            { tex: String(4 * a * a), raw: String(4 * a * a), num: 4 * a * a },
            { tex: String(8 * a * a), raw: String(8 * a * a), num: 8 * a * a },
            { tex: String(3 * a * a), raw: String(3 * a * a), num: 3 * a * a },
            { tex: String(12 * a * a), raw: String(12 * a * a), num: 12 * a * a },
            { tex: String(2 * a * a), raw: String(2 * a * a), num: 2 * a * a },
          ],
          unit: 'cm²',
        });
        return {
          title: 'Hexaedro regular: área total desde centro-vértice',
          graphKey: 'cubo',
          unit: 'cm²',
          tex: 'd = \\frac{a\\sqrt{6}}{2},\\; A_T = 6a^2',
          params: { a },
          ...(level !== 'deco' ? { diagram: { type: 'esp_cubo_centro_cara', data: { a: 'a', d: `${k}√6 cm` } } } : {}),
          prompt: `En un hexaedro regular, la distancia del centro de una cara a un vértice de la cara opuesta es $${dTex}\\text{ cm}$. Halla el área total del hexaedro.`,
          answerNum: areaT,
          answerRaw: String(areaT),
          formulasUsed: [
            { name: 'Distancia centro de cara a vértice opuesto', tex: 'd = \\frac{a\\sqrt{6}}{2}', note: 'Donde $a$ es la arista del hexaedro regular.' },
            { name: 'Área total del cubo', tex: 'A_T = 6a^2', note: 'Suma de las $6$ caras cuadradas congruentes.' },
          ],
          steps: [
            { title: 'Relacionar $d$ con la arista $a$', text: 'Por Pitágoras entre una arista $a$ y la semidiagonal de una cara ($\\frac{a\\sqrt{2}}{2}$):', tex: `d = \\sqrt{a^2 + \\left(\\frac{a\\sqrt{2}}{2}\\right)^2} = \\frac{a\\sqrt{6}}{2}` },
            { title: 'Despejar la arista $a$', text: `Igualamos con $${dTex}\\text{ cm}$:`, tex: `\\frac{a\\sqrt{6}}{2} = ${dTex} \\implies a = ${a}\\text{ cm}` },
            { title: 'Calcular el área total', text: 'Multiplicamos por $6$ el área de una cara:', tex: `A_T = 6a^2 = 6(${a})^2 = ${areaT}\\text{ cm}^2` },
          ],
          tip: 'Verifica si el enunciado pide área total ($6a^2$) o volumen ($a^3$) antes de marcar la alternativa.',
          hint: `d = a√6/2 = ${k}√6 → a = ${a} cm → A_T = 6(${a}²) = ${areaT} cm².`,
          ...opt,
        };
      },
    },

    // 2. Tetraedro regular, octaedro regular y Teorema de Euler
    {
      tplId: 'pucp_esp_tetra_octa_euler',
      topic: 'Geometría del Espacio',
      levels: ['intermedio', 'avanzado', 'deco'],
      targets: ['tetra_aristas_opuestas', 'octa_diagonal', 'euler_caras'],
      title: 'Tetraedro, octaedro y Teorema de Euler',
      graphKey: 'tetraedro',
      unit: 'cm³',
      tex: 'd_{\\text{op}} = \\frac{a\\sqrt{2}}{2},\\; V_{\\text{oct}} = \\frac{D^3}{6},\\; C + V = A + 2',
      build({ level, isDeco, targetId }) {
        if (targetId === 'octa_diagonal') {
          const k = randInt(1, 4);
          const D = 6 * k;
          const vol = (D * D * D) / 6;
          const aApprox = Math.max(2, Math.round(D / Math.SQRT2));
          const opt = buildSmartOptions({
            correctTex: String(vol),
            correctRaw: String(vol),
            correctNum: vol,
            distractors: [
              { tex: String((D * D * D) / 3), raw: String((D * D * D) / 3), num: (D * D * D) / 3 },
              { tex: String((D * D * D) / 2), raw: String((D * D * D) / 2), num: (D * D * D) / 2 },
              { tex: String(D * D), raw: String(D * D), num: D * D },
              { tex: String((D * D * D) / 12), raw: String((D * D * D) / 12), num: (D * D * D) / 12 },
              { tex: String(2 * vol + D), raw: String(2 * vol + D), num: 2 * vol + D },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Volumen del octaedro regular dada su diagonal',
            graphKey: 'octaedro',
            unit: 'cm³',
            tex: 'D = a\\sqrt{2},\\; V = \\frac{D^3}{6}',
            params: { a: aApprox },
            prompt: isDeco
              ? `Un cristal tallado con forma de octaedro regular tiene una diagonal principal de $${D}\\text{ cm}$ entre vértices opuestos. Determina su volumen.`
              : `En un octaedro regular, la distancia entre dos vértices opuestos es $${D}\\text{ cm}$. Calcula su volumen.`,
            answerNum: vol,
            answerRaw: String(vol),
            formulasUsed: [
              { name: 'Diagonal del octaedro regular', tex: 'D = a\\sqrt{2}', note: 'Donde $a$ es la arista del octaedro y $D$ la distancia entre vértices opuestos.' },
              { name: 'Volumen del octaedro regular', tex: 'V = \\frac{a^3\\sqrt{2}}{3} = \\frac{D^3}{6}', note: 'El octaedro equivale a dos pirámides cuadrangulares de base $a^2 = D^2/2$ y altura $D/2$.' },
            ],
            steps: [
              { title: 'Descomponer el octaedro por su plano ecuatorial', text: 'La diagonal $D = a\\sqrt{2}$ une dos vértices opuestos y es perpendicular al cuadrado central de lado $a$. Así, el sólido se divide en dos pirámides cuadrangulares iguales de altura $h = \\frac{D}{2}$.' },
              { title: 'Expresar el volumen en función de $D$', text: 'Como $D = a\\sqrt{2} \\implies a^2 = \\frac{D^2}{2}$, sumamos ambas pirámides:', tex: `V = 2\\cdot\\frac{1}{3}a^2\\left(\\frac{D}{2}\\right) = \\frac{1}{3}\\left(\\frac{D^2}{2}\\right)D = \\frac{D^3}{6}` },
              { title: 'Sustituir $D = ' + D + '\\text{ cm}$', text: 'Evaluamos la expresión directamente:', tex: `V = \\frac{${D}^3}{6} = ${vol}\\text{ cm}^3` },
            ],
            tip: 'Cuando te den la diagonal $D$ de un octaedro regular, usa $V = D^3/6$ directamente sin pasar por radicales en la arista.',
            hint: `V = D³/6 = ${D}³/6 = ${vol} cm³.`,
            ...opt,
          };
        }

        if (targetId === 'euler_caras') {
          const c3 = 2 * randInt(2, 6);
          const c4 = randInt(2, 6);
          const c5 = 2 * randInt(1, 4);
          const C = c3 + c4 + c5;
          const A = (3 * c3 + 4 * c4 + 5 * c5) / 2;
          const V = A + 2 - C;
          const askV = Math.random() < 0.5;

          if (askV) {
            const opt = buildSmartOptions({
              correctTex: String(V),
              correctRaw: String(V),
              correctNum: V,
              distractors: [
                { tex: String(A), raw: String(A), num: A },
                { tex: String(A - C - 2), raw: String(A - C - 2), num: Math.max(1, A - C - 2) },
                { tex: String(2 * A + 2 - C), raw: String(2 * A + 2 - C), num: 2 * A + 2 - C },
              ],
              unit: '',
            });
            return {
              title: 'Teorema de Euler en poliedro convexo',
              graphKey: 'dodecaedro',
              unit: '',
              tex: 'A = \\frac{\\sum k\\,c_k}{2},\\; C + V = A + 2',
              params: { a: 4 },
              prompt: `Un poliedro convexo está limitado por $${c3}$ regiones triangulares, $${c4}$ cuadrangulares y $${c5}$ pentagonales. ¿Cuántos vértices posee dicho poliedro?`,
              answerNum: V,
              answerRaw: String(V),
              formulasUsed: [
                { name: 'Conteo de aristas en un poliedro', tex: 'A = \\frac{3c_3 + 4c_4 + 5c_5}{2}', note: 'Cada arista es compartida por exactamente $2$ caras ($c_k$ es la cantidad de caras de $k$ lados).' },
                { name: 'Teorema de Euler para poliedros convexos', tex: 'C + V = A + 2', note: 'Donde $C$ es el número de caras, $V$ de vértices y $A$ de aristas.' },
              ],
              steps: [
                { title: 'Contar el total de caras $C$', text: 'Sumamos la cantidad de caras de cada tipo de polígono:', tex: `C = ${c3} + ${c4} + ${c5} = ${C}` },
                { title: 'Calcular el número de aristas $A$', text: 'Multiplicamos cada tipo de cara por su número de lados y dividimos entre $2$ porque cada arista une dos caras:', tex: `A = \\frac{3(${c3}) + 4(${c4}) + 5(${c5})}{2} = \\frac{${2 * A}}{2} = ${A}` },
                { title: 'Aplicar el Teorema de Euler', text: 'Despejamos los vértices $V$ de $C + V = A + 2$:', tex: `V = ${A} + 2 - ${C} = ${V}` },
              ],
              tip: 'Nunca olvides dividir entre $2$ al sumar los lados de todas las caras; si no divides, contarás cada arista dos veces.',
              hint: `C = ${C}, A = ${A} → V = A + 2 − C = ${V}.`,
              ...opt,
            };
          }

          const opt = buildSmartOptions({
            correctTex: String(c5),
            correctRaw: String(c5),
            correctNum: c5,
            distractors: [
              { tex: String(c5 + 2), raw: String(c5 + 2), num: c5 + 2 },
              { tex: String(Math.max(1, c5 - 2)), raw: String(Math.max(1, c5 - 2)), num: Math.max(1, c5 - 2) },
              { tex: String(c3 + c4), raw: String(c3 + c4), num: c3 + c4 },
            ],
            unit: '',
          });
          return {
            title: 'Cálculo de caras faltantes por Euler',
            graphKey: 'dodecaedro',
            unit: '',
            tex: 'C + V = A + 2,\\; 2A = 3c_3 + 4c_4 + 5c_5',
            params: { a: 4 },
            prompt: `Un poliedro convexo tiene $${V}$ vértices y sus caras son $${c3}$ triángulos, $${c4}$ cuadriláteros y $x$ pentágonos. Determina el valor de $x$.`,
            answerNum: c5,
            answerRaw: String(c5),
            formulasUsed: [
              { name: 'Conteo de aristas en función de $x$', tex: 'A = \\frac{\\sum k\\,c_k}{2}', note: 'Cada arista pertenece a $2$ caras simultáneamente.' },
              { name: 'Teorema de Euler', tex: 'C + V = A + 2', note: 'Relaciona caras ($C$), vértices ($V$) y aristas ($A$) de todo poliedro convexo.' },
            ],
            steps: [
              { title: 'Expresar $C$ y $A$ en términos de $x$', text: 'Planteamos el total de caras y la mitad de la suma de lados:', tex: `C = ${c3 + c4} + x,\\quad A = \\frac{3(${c3}) + 4(${c4}) + 5x}{2} = \\frac{${3 * c3 + 4 * c4} + 5x}{2}` },
              { title: 'Sustituir en $C + V = A + 2$', text: 'Reemplazamos $C$, $V = ' + V + '$ y $A$:', tex: `(${c3 + c4} + x) + ${V} = \\frac{${3 * c3 + 4 * c4} + 5x}{2} + 2` },
              { title: 'Despejar $x$', text: 'Multiplicamos toda la ecuación por $2$ para eliminar denominadores:', tex: `${2 * (c3 + c4 + V)} + 2x = ${3 * c3 + 4 * c4 + 4} + 5x \\implies 3x = ${3 * c5} \\implies x = ${c5}` },
            ],
            tip: 'Multiplica toda la ecuación de Euler por $2$ desde el inicio para trabajar solo con enteros y evitar errores de fracciones.',
            hint: `C = ${c3 + c4}+x, A = (${3 * c3 + 4 * c4}+5x)/2 en C+V=A+2 → x = ${c5}.`,
            ...opt,
          };
        }

        if (Math.random() < 0.45) {
          const k = randInt(1, 5);
          const d = 3 * k;
          const vol = (d * d * d) / 3;
          const aApprox = Math.max(2, Math.round(d * Math.SQRT2));
          const opt = buildSmartOptions({
            correctTex: String(vol),
            correctRaw: String(vol),
            correctNum: vol,
            distractors: [
              { tex: String(d * d * d), raw: String(d * d * d), num: d * d * d },
              { tex: String(Math.round((d * d * d) / 6)), raw: String(Math.round((d * d * d) / 6)), num: (d * d * d) / 6 },
              { tex: String(2 * vol), raw: String(2 * vol), num: 2 * vol },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Tetraedro regular desde segmento entre puntos medios',
            graphKey: 'tetraedro',
            unit: 'cm³',
            tex: 'PQ = \\frac{a\\sqrt{2}}{2} = d \\implies V = \\frac{d^3}{3}',
            params: { a: aApprox },
            ...(level !== 'deco' ? { diagram: { type: 'esp_tetraedro_pq', data: { a: 'a', d: `${d} cm` } } } : {}),
            prompt: `En un tetraedro regular $A\\text{-}BCD$, $P$ y $Q$ son puntos medios de las aristas opuestas $AB$ y $CD$. Si $PQ = ${d}\\text{ cm}$, calcula el volumen exacto del tetraedro.`,
            answerNum: vol,
            answerRaw: String(vol),
            formulasUsed: [
              { name: 'Distancia entre aristas opuestas del tetraedro', tex: 'd = \\frac{a\\sqrt{2}}{2}', note: 'Donde $a$ es la arista del tetraedro regular y $d = PQ$ une los puntos medios de dos aristas opuestas.' },
              { name: 'Volumen del tetraedro regular', tex: 'V = \\frac{a^3\\sqrt{2}}{12}', note: 'Al sustituir $a = d\\sqrt{2}$ se simplifica a $V = d^3/3$.' },
            ],
            steps: [
              { title: 'Relacionar $PQ$ con la arista $a$', text: 'El segmento $PQ$ entre los puntos medios de dos aristas opuestas es perpendicular a ambas y mide $d = \\frac{a\\sqrt{2}}{2}$:', tex: `a = d\\sqrt{2} = ${d}\\sqrt{2}\\text{ cm}` },
              { title: 'Sustituir en la fórmula del volumen', text: 'Reemplazamos $a = ' + d + '\\sqrt{2}$ en $V = \\frac{a^3\\sqrt{2}}{12}$:', tex: `V = \\frac{(${d}\\sqrt{2})^3\\sqrt{2}}{12} = \\frac{${d}^3\\cdot 2\\sqrt{2}\\cdot\\sqrt{2}}{12} = \\frac{${d}^3}{3}` },
              { title: 'Calcular el valor numérico', text: 'Evaluamos para $d = ' + d + '\\text{ cm}$:', tex: `V = \\frac{${d}^3}{3} = ${vol}\\text{ cm}^3` },
            ],
            tip: 'Si conoces la distancia $d$ entre dos aristas opuestas de un tetraedro regular, su volumen siempre es $d^3/3$.',
            hint: `a = d√2 → V = d³/3 = ${d}³/3 = ${vol} cm³.`,
            ...opt,
          };
        }

        const k = randInt(1, 4);
        const a = 6 * k;
        const dTex = `${3 * k}\\sqrt{2}`;
        const coef = 18 * k * k * k;
        const ansTex = `${coef}\\sqrt{2}`;
        const ansRaw = `${coef}√2`;
        const opt = buildSmartOptions({
          correctTex: ansTex,
          correctRaw: ansRaw,
          correctNum: coef * Math.sqrt(2),
          distractors: [
            { tex: `${coef * 2}\\sqrt{2}`, raw: `${coef * 2}√2`, num: coef * 2 * Math.sqrt(2) },
            { tex: `${Math.round(coef / 2)}\\sqrt{2}`, raw: `${Math.round(coef / 2)}√2`, num: (coef / 2) * Math.sqrt(2) },
            { tex: `${coef}\\sqrt{3}`, raw: `${coef}√3`, num: coef * Math.sqrt(3) },
          ],
          unit: 'cm³',
        });
        return {
          title: 'Tetraedro regular: distancia entre aristas opuestas',
          graphKey: 'tetraedro',
          unit: 'cm³',
          tex: 'd = \\frac{a\\sqrt{2}}{2},\\; V = \\frac{a^3\\sqrt{2}}{12}',
          params: { a },
          ...(level !== 'deco' ? { diagram: { type: 'esp_tetraedro_pq', data: { a: 'a', d: `${3 * k}√2 cm` } } } : {}),
          prompt: `En un tetraedro regular $A\\text{-}BCD$, la distancia entre dos aristas opuestas (cruzadas) mide $${dTex}\\text{ cm}$. Calcula el volumen exacto del tetraedro.`,
          answerNum: coef * Math.sqrt(2),
          answerRaw: ansRaw,
          formulasUsed: [
            { name: 'Distancia entre aristas opuestas', tex: 'd = \\frac{a\\sqrt{2}}{2}', note: 'Donde $a$ es la arista del tetraedro regular.' },
            { name: 'Volumen del tetraedro regular', tex: 'V = \\frac{a^3\\sqrt{2}}{12}', note: 'Fórmula exacta del volumen en función de la arista $a$.' },
          ],
          steps: [
            { title: 'Identificar la fórmula de la distancia mínima', text: 'La menor distancia entre dos aristas cruzadas opuestas de un tetraedro regular une sus puntos medios y vale:', tex: `d = \\frac{a\\sqrt{2}}{2}` },
            { title: 'Despejar la arista $a$', text: `Igualamos con $${dTex}\\text{ cm}$:`, tex: `\\frac{a\\sqrt{2}}{2} = ${dTex} \\implies a = ${a}\\text{ cm}` },
            { title: 'Calcular el volumen exacto', text: 'Sustituimos $a = ' + a + '\\text{ cm}$ en la fórmula del volumen:', tex: `V = \\frac{${a}^3\\sqrt{2}}{12} = ${ansTex}\\text{ cm}^3` },
          ],
          tip: 'En un tetraedro regular, no confundas la altura ($a\\sqrt{6}/3$) con la distancia entre aristas opuestas ($a\\sqrt{2}/2$).',
          hint: `d = a√2/2 = ${3 * k}√2 → a = ${a} cm → V = a³√2/12 = ${ansRaw} cm³.`,
          ...opt,
        };
      },
    },

    // 3. Paralelepípedo rectangular (rectoedro)
    {
      tplId: 'pucp_esp_rectoedro',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['razon_pitagorica', 'tres_diagonales_caras', 'aristas_pa'],
      title: 'Paralelepípedo rectangular (rectoedro)',
      graphKey: 'prisma',
      unit: 'cm³',
      tex: 'D^2 = a^2 + b^2 + c^2,\\; A_T = 2(ab + bc + ac)',
      build({ targetId }) {
        if (targetId === 'tres_diagonales_caras') {
          const a = randInt(2, 6);
          const b = randInt(a + 1, 8);
          const c = randInt(b + 1, 10);
          const s1 = a * a + b * b;
          const s2 = b * b + c * c;
          const s3 = a * a + c * c;
          const d1 = simplifySqrt(s1);
          const d2 = simplifySqrt(s2);
          const d3 = simplifySqrt(s3);
          const vol = a * b * c;
          const opt = buildSmartOptions({
            correctTex: String(vol),
            correctRaw: String(vol),
            correctNum: vol,
            distractors: [
              { tex: String(2 * vol), raw: String(2 * vol), num: 2 * vol },
              { tex: String(a * a + b * b + c * c), raw: String(a * a + b * b + c * c), num: a * a + b * b + c * c },
              { tex: String(Math.round(vol / 2)), raw: String(Math.round(vol / 2)), num: Math.round(vol / 2) },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Volumen de rectoedro dadas tres diagonales de caras',
            graphKey: 'prisma',
            unit: 'cm³',
            tex: 'd_1^2 = a^2+b^2,\\; d_2^2 = b^2+c^2,\\; d_3^2 = a^2+c^2',
            params: { n: 4, a: Math.round((a + b) / 2), h: c },
            prompt: `Las diagonales de las tres caras distintas de un paralelepípedo rectangular miden $${d1.tex}\\text{ cm}$, $${d2.tex}\\text{ cm}$ y $${d3.tex}\\text{ cm}$. Calcula su volumen.`,
            answerNum: vol,
            answerRaw: String(vol),
            formulasUsed: [
              { name: 'Diagonales de las caras del rectoedro', tex: 'd_1^2 = a^2+b^2,\\quad d_2^2 = b^2+c^2,\\quad d_3^2 = a^2+c^2', note: 'Donde $a, b, c$ son las tres dimensiones (aristas) del paralelepípedo rectangular.' },
              { name: 'Volumen del rectoedro', tex: 'V = a\\cdot b\\cdot c', note: 'Producto de sus tres dimensiones.' },
            ],
            steps: [
              { title: 'Elevar al cuadrado las tres diagonales', text: 'Aplicamos el teorema de Pitágoras en cada una de las tres caras distintas:', tex: `a^2+b^2 = ${s1},\\quad b^2+c^2 = ${s2},\\quad a^2+c^2 = ${s3}` },
              { title: 'Sumar las tres ecuaciones', text: 'Al sumar aparece dos veces cada cuadrado; dividimos entre $2$ para hallar $a^2+b^2+c^2$:', tex: `a^2+b^2+c^2 = \\frac{${s1}+${s2}+${s3}}{2} = ${a * a + b * b + c * c}` },
              { title: 'Despejar $a, b, c$ y calcular el volumen', text: `Restando cada ecuación de la suma total obtenemos $a = ${a}\\text{ cm}$, $b = ${b}\\text{ cm}$ y $c = ${c}\\text{ cm}$:`, tex: `V = ${a}\\cdot${b}\\cdot${c} = ${vol}\\text{ cm}^3` },
            ],
            tip: 'Sumar las tres ecuaciones $d_1^2, d_2^2, d_3^2$ y dividir entre $2$ te da la diagonal espacial al cuadrado ($a^2+b^2+c^2$) en un solo paso.',
            hint: `a²+b²+c² = ${a * a + b * b + c * c} → a=${a}, b=${b}, c=${c} → V = ${vol} cm³.`,
            ...opt,
          };
        }

        if (targetId === 'aristas_pa') {
          const x = randInt(5, 11);
          const r = randInt(1, Math.min(4, x - 3));
          const a = x - r;
          const b = x;
          const c = x + r;
          const sumEdges = 12 * x;
          const areaT = 2 * (3 * x * x - r * r);
          const vol = a * b * c;
          const opt = buildSmartOptions({
            correctTex: String(vol),
            correctRaw: String(vol),
            correctNum: vol,
            distractors: [
              { tex: String(x * x * x), raw: String(x * x * x), num: x * x * x },
              { tex: String(areaT), raw: String(areaT), num: areaT },
              { tex: String(vol + r * r), raw: String(vol + r * r), num: vol + r * r },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Paralelepípedo con aristas en progresión aritmética',
            graphKey: 'prisma',
            unit: 'cm³',
            tex: 'a = x-r,\\; b = x,\\; c = x+r',
            params: { n: 4, a: b, h: c },
            prompt: `Las tres dimensiones de un paralelepípedo rectangular están en progresión aritmética. Si la suma de todas sus $12$ aristas es $${sumEdges}\\text{ cm}$ y su área total es $${areaT}\\text{ cm}^2$, halla su volumen.`,
            answerNum: vol,
            answerRaw: String(vol),
            formulasUsed: [
              { name: 'Suma de aristas del rectoedro', tex: 'S_{\\text{aristas}} = 4(a + b + c)', note: 'Un paralelepípedo tiene $4$ aristas de cada una de sus $3$ dimensiones.' },
              { name: 'Área total y volumen del rectoedro', tex: 'A_T = 2(ab + bc + ac),\\quad V = abc', note: 'Con $a=x-r$, $b=x$, $c=x+r$ se cumple $ab+bc+ac = 3x^2-r^2$.' },
            ],
            steps: [
              { title: 'Hallar el término central $x$', text: 'Representamos las aristas como $x-r$, $x$ y $x+r$. Como hay $4$ aristas de cada longitud:', tex: `4[(x-r) + x + (x+r)] = ${sumEdges} \\implies 12x = ${sumEdges} \\implies x = ${x}\\text{ cm}` },
              { title: 'Calcular la razón $r$ usando el área total', text: 'Reemplazamos $x = ' + x + '$ en $A_T = 2(ab + bc + ac) = 2(3x^2 - r^2)$:', tex: `2(3(${x})^2 - r^2) = ${areaT} \\implies ${3 * x * x} - r^2 = ${areaT / 2} \\implies r = ${r}\\text{ cm}` },
              { title: 'Calcular el volumen', text: `Las dimensiones son $${a}\\text{ cm}$, $${b}\\text{ cm}$ y $${c}\\text{ cm}$:`, tex: `V = ${a}\\cdot${b}\\cdot${c} = ${vol}\\text{ cm}^3` },
            ],
            tip: 'Cuando tres términos están en progresión aritmética, escríbelos siempre como $x-r$, $x$, $x+r$ para que la razón $r$ se cancele al sumar.',
            hint: `12x = ${sumEdges} → x = ${x}; 3x² − r² = ${areaT / 2} → r = ${r} → V = ${vol} cm³.`,
            ...opt,
          };
        }

        const [p, q, r, d0] = pickOne([
          [1, 2, 2, 3],
          [2, 3, 6, 7],
          [3, 4, 12, 13],
          [1, 4, 8, 9],
          [2, 6, 9, 11],
        ]);
        const k = randInt(2, 5);
        const a = p * k;
        const b = q * k;
        const c = r * k;
        const D = d0 * k;
        const askArea = Math.random() < 0.5;
        if (askArea) {
          const areaT = 2 * (a * b + b * c + a * c);
          const opt = buildSmartOptions({
            correctTex: String(areaT),
            correctRaw: String(areaT),
            correctNum: areaT,
            distractors: [
              { tex: String(areaT / 2), raw: String(areaT / 2), num: areaT / 2 },
              { tex: String(D * D), raw: String(D * D), num: D * D },
              { tex: String(2 * areaT), raw: String(2 * areaT), num: 2 * areaT },
              { tex: String(areaT + 2 * a * b), raw: String(areaT + 2 * a * b), num: areaT + 2 * a * b },
              { tex: String(Math.max(1, areaT - 2 * a * b)), raw: String(Math.max(1, areaT - 2 * a * b)), num: Math.max(1, areaT - 2 * a * b) },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Área total de rectoedro con diagonal espacial',
            graphKey: 'prisma',
            unit: 'cm²',
            tex: 'D = \\sqrt{a^2+b^2+c^2},\\; A_T = 2(ab+bc+ac)',
            params: { n: 4, a: Math.round((a + b) / 2), h: c },
            prompt: `Las tres dimensiones de un paralelepípedo rectangular están en la razón $${p}:${q}:${r}$. Si su diagonal espacial mide $${D}\\text{ cm}$, calcula su área total.`,
            answerNum: areaT,
            answerRaw: String(areaT),
            formulasUsed: [
              { name: 'Diagonal espacial del rectoedro', tex: 'D^2 = a^2 + b^2 + c^2', note: 'Donde $a, b, c$ son las tres aristas perpendiculares entre sí.' },
              { name: 'Área total del rectoedro', tex: 'A_T = 2(ab + bc + ac)', note: 'Suma del área de los $3$ pares de caras opuestas.' },
            ],
            steps: [
              { title: 'Expresar las aristas con constante $k$', text: `Sean las dimensiones $${p}k$, $${q}k$ y $${r}k$. Aplicamos la fórmula de la diagonal espacial:`, tex: `(${p}k)^2 + (${q}k)^2 + (${r}k)^2 = ${D}^2 \\implies ${d0 * d0}k^2 = ${D * D} \\implies k = ${k}` },
              { title: 'Hallar las dimensiones reales', text: `Multiplicamos por $k = ${k}$: $a = ${a}\\text{ cm}$, $b = ${b}\\text{ cm}$ y $c = ${c}\\text{ cm}$.` },
              { title: 'Calcular el área total', text: 'Reemplazamos en $A_T = 2(ab + bc + ac)$:', tex: `A_T = 2(${a}\\cdot${b} + ${b}\\cdot${c} + ${a}\\cdot${c}) = ${areaT}\\text{ cm}^2` },
            ],
            tip: 'En razones pitagóricas espaciales ($1:2:2 \\to 3$, $2:3:6 \\to 7$, $3:4:12 \\to 13$), recuerda multiplicar cada término por $k$ antes de calcular el área.',
            hint: `(${p}²+${q}²+${r}²)k² = ${D}² → k = ${k} → A_T = ${areaT} cm².`,
            ...opt,
          };
        }

        const vol = a * b * c;
        const opt = buildSmartOptions({
          correctTex: String(vol),
          correctRaw: String(vol),
          correctNum: vol,
          distractors: [
            { tex: String(2 * vol), raw: String(2 * vol), num: 2 * vol },
            { tex: String(Math.round(vol / 2)), raw: String(Math.round(vol / 2)), num: Math.round(vol / 2) },
            { tex: String(p * q * r), raw: String(p * q * r), num: p * q * r },
            { tex: String(vol + a * b), raw: String(vol + a * b), num: vol + a * b },
            { tex: String(Math.max(1, vol - a * b)), raw: String(Math.max(1, vol - a * b)), num: Math.max(1, vol - a * b) },
          ],
          unit: 'cm³',
        });
        return {
          title: 'Volumen de rectoedro por razón pitagórica espacial',
          graphKey: 'prisma',
          unit: 'cm³',
          tex: 'D = k\\sqrt{p^2+q^2+r^2},\\; V = abc',
          params: { n: 4, a: Math.round((a + b) / 2), h: c },
          prompt: `En un rectoedro, sus tres dimensiones son proporcionales a $${p}$, $${q}$ y $${r}$. Si su diagonal mide $${D}\\text{ cm}$, determina su volumen.`,
          answerNum: vol,
          answerRaw: String(vol),
          formulasUsed: [
            { name: 'Diagonal espacial del rectoedro', tex: 'D = \\sqrt{a^2 + b^2 + c^2}', note: 'Donde $a, b, c$ son las dimensiones del paralelepípedo.' },
            { name: 'Volumen del rectoedro', tex: 'V = a\\cdot b\\cdot c', note: 'Producto de las tres aristas concurrentes.' },
          ],
          steps: [
            { title: 'Hallar la constante de proporcionalidad $k$', text: `Planteamos $a = ${p}k$, $b = ${q}k$, $c = ${r}k$ en la diagonal espacial:`, tex: `D = k\\sqrt{${p}^2 + ${q}^2 + ${r}^2} = ${d0}k = ${D} \\implies k = ${k}` },
            { title: 'Obtener las tres dimensiones', text: `Sustituyendo $k = ${k}$, las aristas miden $${a}\\text{ cm}$, $${b}\\text{ cm}$ y $${c}\\text{ cm}$.` },
            { title: 'Calcular el volumen', text: 'Multiplicamos las tres dimensiones:', tex: `V = ${a}\\cdot${b}\\cdot${c} = ${vol}\\text{ cm}^3` },
          ],
          tip: 'Memoriza la terna $1^2+2^2+2^2=3^2$ y $2^2+3^2+6^2=7^2$: aparecen constantemente en rectoedros PUCP.',
          hint: `D = ${d0}k = ${D} → k = ${k} → V = ${a}·${b}·${c} = ${vol} cm³.`,
          ...opt,
        };
      },
    },

    // 4. Prismas regulares, desarrollos laterales y depósitos DECO
    {
      tplId: 'pucp_esp_prisma_desarrollo_deco',
      topic: 'Geometría del Espacio',
      levels: ['intermedio', 'avanzado', 'deco'],
      targets: ['desarrollo_triangular', 'desarrollo_hexagonal', 'deposito_deco'],
      title: 'Prismas regulares, desarrollos y depósitos DECO',
      graphKey: 'prisma',
      unit: 'cm³',
      tex: 'D_{\\text{lat}} = \\sqrt{P_{\\text{base}}^2 + h^2},\\; 1\\text{ L} = 1000\\text{ cm}^3',
      build({ level, targetId }) {
        if (targetId === 'desarrollo_triangular') {
          const [p, q, r] = pickOne([
            [6, 8, 10],
            [12, 5, 13],
            [18, 24, 30],
          ]);
          const k = randInt(1, 3);
          const perim = p * k;
          const a = perim / 3;
          const h = q * k;
          const D = r * k;
          const coef = (a * a * h) / 4;
          const ansTex = `${coef}\\sqrt{3}`;
          const ansRaw = `${coef}√3`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.sqrt(3),
            distractors: [
              { tex: `${a * a * h}\\sqrt{3}`, raw: `${a * a * h}√3`, num: a * a * h * Math.sqrt(3) },
              { tex: `${Math.round(coef / 2)}\\sqrt{3}`, raw: `${Math.round(coef / 2)}√3`, num: (coef / 2) * Math.sqrt(3) },
              { tex: `${coef * 2}\\sqrt{3}`, raw: `${coef * 2}√3`, num: coef * 2 * Math.sqrt(3) },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Prisma triangular regular desde su desarrollo lateral',
            graphKey: 'prisma',
            unit: 'cm³',
            tex: 'P_{\\text{base}} = 3a,\\; V = \\frac{a^2\\sqrt{3}}{4}\\cdot h',
            params: { n: 3, a, h },
            ...(level !== 'deco' ? { diagram: { type: 'esp_prisma_desarrollo', data: { h: `${h} cm`, D: `${D} cm` } } } : {}),
            prompt: `El desarrollo de la superficie lateral de un prisma triangular regular es un rectángulo de $${h}\\text{ cm}$ de altura cuya diagonal mide $${D}\\text{ cm}$. Calcula el volumen exacto del prisma.`,
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Desarrollo lateral de un prisma recto', tex: 'D_{\\text{lat}}^2 = P_{\\text{base}}^2 + h^2', note: 'Al abrir la superficie lateral se forma un rectángulo de base igual al perímetro $P_{\\text{base}}$ y altura $h$.' },
              { name: 'Volumen del prisma triangular regular', tex: 'V = \\frac{a^2\\sqrt{3}}{4}\\cdot h', note: 'Donde $a$ es la arista básica del triángulo equilátero y $h$ la altura del prisma.' },
            ],
            steps: [
              { title: 'Hallar el perímetro de la base por Pitágoras', text: 'El desarrollo lateral es un rectángulo cuya base coincide con el perímetro del triángulo equilátero ($P_{\\text{base}} = 3a$) y su altura es $h = ' + h + '\\text{ cm}$:', tex: `3a = \\sqrt{${D}^2 - ${h}^2} = ${perim}\\text{ cm} \\implies a = ${a}\\text{ cm}` },
              { title: 'Calcular el área de la base equilátera', text: `Con arista básica $a = ${a}\\text{ cm}$, el área de la base triangular es:`, tex: `A_B = \\frac{a^2\\sqrt{3}}{4} = \\frac{${a}^2\\sqrt{3}}{4} = ${(a * a) / 4}\\sqrt{3}\\text{ cm}^2` },
              { title: 'Multiplicar por la altura del prisma', text: `Calculamos el volumen $V = A_B\\cdot h$:`, tex: `V = \\frac{${a}^2\\sqrt{3}}{4}\\cdot ${h} = ${ansTex}\\text{ cm}^3` },
            ],
            tip: 'Al desenrollar un prisma recto, la base del rectángulo es el perímetro completo de la base ($3a$ si es triangular, $6a$ si es hexagonal), no una sola arista.',
            hint: `Perímetro = √(${D}²−${h}²) = ${perim} → a = ${a} cm → V = ${ansRaw} cm³.`,
            ...opt,
          };
        }

        if (targetId === 'desarrollo_hexagonal') {
          const [p, q, r] = pickOne([
            [12, 5, 13],
            [12, 16, 20],
            [24, 7, 25],
          ]);
          const k = randInt(1, 2);
          const perim = p * k;
          const a = perim / 6;
          const h = q * k;
          const D = r * k;
          const coef = ((3 * a * a) / 2) * h;
          const ansTex = `${coef}\\sqrt{3}`;
          const ansRaw = `${coef}√3`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.sqrt(3),
            distractors: [
              { tex: `${a * a * h}\\sqrt{3}`, raw: `${a * a * h}√3`, num: a * a * h * Math.sqrt(3) },
              { tex: `${2 * coef}\\sqrt{3}`, raw: `${2 * coef}√3`, num: 2 * coef * Math.sqrt(3) },
              { tex: `${(3 * a * a) / 2}\\sqrt{3}`, raw: `${(3 * a * a) / 2}√3`, num: ((3 * a * a) / 2) * Math.sqrt(3) },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Prisma hexagonal regular desde su desarrollo lateral',
            graphKey: 'prisma',
            unit: 'cm³',
            tex: 'P_{\\text{base}} = 6a,\\; V = \\frac{3a^2\\sqrt{3}}{2}\\cdot h',
            params: { n: 6, a, h },
            ...(level !== 'deco' ? { diagram: { type: 'esp_prisma_desarrollo', data: { h: `${h} cm`, D: `${D} cm` } } } : {}),
            prompt: `Al desarrollar la superficie lateral de un prisma hexagonal regular se obtiene un rectángulo de $${h}\\text{ cm}$ de altura y $${D}\\text{ cm}$ de diagonal. Determina el volumen exacto del prisma.`,
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Desarrollo lateral del prisma recto', tex: 'P_{\\text{base}} = \\sqrt{D_{\\text{lat}}^2 - h^2}', note: 'En un prisma hexagonal regular, $P_{\\text{base}} = 6a$.' },
              { name: 'Volumen del prisma hexagonal regular', tex: 'V = \\left(6\\cdot\\frac{a^2\\sqrt{3}}{4}\\right)h = \\frac{3a^2\\sqrt{3}}{2}\\cdot h', note: 'El hexágono regular equivale a $6$ triángulos equiláteros de lado $a$.' },
            ],
            steps: [
              { title: 'Obtener el perímetro de la base hexagonal', text: 'En el rectángulo del desarrollo lateral aplicamos Pitágoras para hallar la base $6a$:', tex: `6a = \\sqrt{${D}^2 - ${h}^2} = ${perim}\\text{ cm} \\implies a = ${a}\\text{ cm}` },
              { title: 'Calcular el área del hexágono regular', text: `Un hexágono regular de lado $a = ${a}\\text{ cm}$ equivale a $6$ triángulos equiláteros:`, tex: `A_B = \\frac{3(${a})^2\\sqrt{3}}{2} = ${(3 * a * a) / 2}\\sqrt{3}\\text{ cm}^2` },
              { title: 'Calcular el volumen del prisma', text: `Multiplicamos el área de la base por la altura $h = ${h}\\text{ cm}$:`, tex: `V = \\frac{3(${a})^2\\sqrt{3}}{2}\\cdot ${h} = ${ansTex}\\text{ cm}^3` },
            ],
            tip: 'En un prisma hexagonal regular, divide el perímetro obtenido entre $6$ para hallar $a$, y usa $A_B = \\frac{3}{2}a^2\\sqrt{3}$.',
            hint: `6a = √(${D}²−${h}²) = ${perim} → a = ${a} cm → V = ${ansRaw} cm³.`,
            ...opt,
          };
        }

        const [a, b, hAgua] = pickOne([
          [25, 40, 12],
          [20, 50, 14],
          [25, 20, 16],
          [40, 50, 15],
          [20, 25, 18],
          [50, 50, 12],
        ]);
        const mult = randInt(1, 3);
        const hW = hAgua + mult * 2;
        const freeH = randInt(4, 14);
        const H = hW + freeH;
        const litros = (a * b * hW) / 1000;
        const opt = buildSmartOptions({
          correctTex: String(freeH),
          correctRaw: String(freeH),
          correctNum: freeH,
          distractors: [
            { tex: String(hW), raw: String(hW), num: hW },
            { tex: String(Math.max(1, Math.round(H - hW / 2))), raw: String(Math.max(1, Math.round(H - hW / 2))), num: Math.max(1, Math.round(H - hW / 2)) },
            { tex: String(freeH + Math.max(2, Math.round(hW / 3))), raw: String(freeH + Math.max(2, Math.round(hW / 3))), num: freeH + Math.max(2, Math.round(hW / 3)) },
            { tex: String(H), raw: String(H), num: H },
            { tex: String(freeH + 3), raw: String(freeH + 3), num: freeH + 3 },
          ],
          unit: 'cm',
        });
        return {
          title: 'Altura libre al borde en vasija prismática (DECO)',
          graphKey: 'prisma',
          unit: 'cm',
          tex: 'V = a\\cdot b\\cdot h_{\\text{agua}},\\; 1\\text{ L} = 1000\\text{ cm}^3',
          params: { n: 4, a: Math.round((a + b) / 2), h: H },
          prompt: `Un acuario rectangular de $${a}\\text{ cm}$ de ancho, $${b}\\text{ cm}$ de largo y $${H}\\text{ cm}$ de altura contiene exactamente $${litros}\\text{ litros}$ de agua. ¿A cuántos centímetros del borde superior llega el nivel del agua?`,
          answerNum: freeH,
          answerRaw: String(freeH),
          formulasUsed: [
            { name: 'Conversión de litros a centímetros cúbicos', tex: '1\\text{ L} = 1000\\text{ cm}^3', note: 'Equivalencia necesaria para trabajar todas las dimensiones en centímetros.' },
            { name: 'Volumen de líquido en prisma rectangular', tex: 'V_{\\text{agua}} = a\\cdot b\\cdot h_{\\text{agua}}', note: 'Donde $a$ y $b$ son los lados de la base y $h_{\\text{agua}}$ la altura que alcanza el agua.' },
          ],
          steps: [
            { title: 'Convertir los litros a $\\text{cm}^3$', text: 'Como las dimensiones del acuario están en centímetros, multiplicamos por $1000$:', tex: `V_{\\text{agua}} = ${litros} \\times 1000 = ${litros * 1000}\\text{ cm}^3` },
            { title: 'Calcular la altura del agua $h_{\\text{agua}}$', text: `Dividimos el volumen de agua entre el área de la base ($${a}\\times ${b}\\text{ cm}^2$):`, tex: `h_{\\text{agua}} = \\frac{${litros * 1000}}{${a}\\cdot${b}} = ${hW}\\text{ cm}` },
            { title: 'Restar de la altura total del acuario', text: 'La distancia desde la superficie del agua hasta el borde superior es:', tex: `h_{\\text{libre}} = ${H} - ${hW} = ${freeH}\\text{ cm}` },
          ],
          tip: 'Convierte siempre los litros a $\\text{cm}^3$ ($\\times 1000$) y revisa si preguntan por el nivel del agua o por el espacio libre hasta el borde.',
          hint: `V = ${litros * 1000} cm³ → h_agua = ${hW} cm → libre = ${H} − ${hW} = ${freeH} cm.`,
          ...opt,
        };
      },
    },

    // 5. Pirámide regular métrica y sólida inscrito
    {
      tplId: 'pucp_esp_piramide_metrica',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['piramide_terna', 'piramide_equilatera', 'piramide_en_ortoedro'],
      title: 'Pirámide regular métrica',
      graphKey: 'piramide',
      unit: 'cm²',
      tex: 'ap^2 = h^2 + \\left(\\frac{a}{2}\\right)^2,\\; V = \\frac{a^2 h}{3}',
      build({ level, targetId }) {
        if (targetId === 'piramide_equilatera') {
          const askVol = Math.random() < 0.5;
          if (askVol) {
            const k = randInt(1, 4);
            const a = 6 * k;
            const coef = 36 * k * k * k;
            const ansTex = `${coef}\\sqrt{2}`;
            const ansRaw = `${coef}√2`;
            const opt = buildSmartOptions({
              correctTex: ansTex,
              correctRaw: ansRaw,
              correctNum: coef * Math.sqrt(2),
              distractors: [
                { tex: `${coef * 3}\\sqrt{2}`, raw: `${coef * 3}√2`, num: coef * 3 * Math.sqrt(2) },
                { tex: `${coef}\\sqrt{3}`, raw: `${coef}√3`, num: coef * Math.sqrt(3) },
                { tex: `${Math.round(coef / 2)}\\sqrt{2}`, raw: `${Math.round(coef / 2)}√2`, num: (coef / 2) * Math.sqrt(2) },
              ],
              unit: 'cm³',
            });
            return {
              title: 'Pirámide cuadrangular con caras equiláteras (volumen)',
              graphKey: 'piramide',
              unit: 'cm³',
              tex: 'h = \\frac{a\\sqrt{2}}{2},\\; V = \\frac{a^3\\sqrt{2}}{6}',
              params: { n: 4, a, h: Math.max(2, Math.round(a * Math.SQRT1_2)) },
              prompt: `Una pirámide cuadrangular regular tiene todas sus caras laterales formadas por triángulos equiláteros de $${a}\\text{ cm}$ de lado. Calcula su volumen exacto.`,
              answerNum: coef * Math.sqrt(2),
              answerRaw: ansRaw,
              formulasUsed: [
                { name: 'Altura de la pirámide cuadrangular equilátera', tex: 'h = \\sqrt{a^2 - \\left(\\frac{a\\sqrt{2}}{2}\\right)^2} = \\frac{a\\sqrt{2}}{2}', note: 'Triángulo rectángulo formado por la altura $h$, la semidiagonal de la base $a\\sqrt{2}/2$ y la arista lateral $a$.' },
                { name: 'Volumen de la pirámide', tex: 'V = \\frac{1}{3}A_{\\text{base}}\\cdot h = \\frac{1}{3}a^2 h', note: 'Donde $a$ es el lado de la base cuadrada y $h$ la altura.' },
              ],
              steps: [
                { title: 'Trazar el triángulo rectángulo auxiliar', text: 'La altura $VO = h$ cae en el centro $O$ de la base cuadrada, cuya distancia a un vértice (semidiagonal) es $\\frac{a\\sqrt{2}}{2}$. La hipotenusa es la arista lateral $a = ' + a + '\\text{ cm}$.' },
                { title: 'Calcular la altura $h$ por Pitágoras', text: 'Aplicamos el teorema de Pitágoras en ese triángulo rectángulo:', tex: `h = \\sqrt{a^2 - \\left(\\frac{a\\sqrt{2}}{2}\\right)^2} = \\frac{a\\sqrt{2}}{2} = ${3 * k}\\sqrt{2}\\text{ cm}` },
                { title: 'Calcular el volumen de la pirámide', text: 'Multiplicamos un tercio del área de la base ($a^2$) por la altura $h$:', tex: `V = \\frac{1}{3}(${a})^2(${3 * k}\\sqrt{2}) = ${ansTex}\\text{ cm}^3` },
              ],
              tip: 'En toda pirámide no olvides el factor $\\frac{1}{3}$ al calcular el volumen; sin él obtendrías el del prisma equivalente.',
              hint: `h = a√2/2 = ${3 * k}√2 cm → V = a³√2/6 = ${ansRaw} cm³.`,
              ...opt,
            };
          }

          const a = randInt(3, 10);
          const a2 = a * a;
          const ansTex = `${a2}(1 + \\sqrt{3})`;
          const ansRaw = `${a2}(1 + √3)`;
          const ansNum = a2 * (1 + Math.sqrt(3));
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: ansNum,
            distractors: [
              { tex: `${a2}\\sqrt{3}`, raw: `${a2}√3`, num: a2 * Math.sqrt(3) },
              { tex: `${a2}(2 + \\sqrt{3})`, raw: `${a2}(2 + √3)`, num: a2 * (2 + Math.sqrt(3)) },
              { tex: `${2 * a2}(1 + \\sqrt{3})`, raw: `${2 * a2}(1 + √3)`, num: 2 * a2 * (1 + Math.sqrt(3)) },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Pirámide cuadrangular con caras equiláteras (área)',
            graphKey: 'piramide',
            unit: 'cm²',
            tex: 'A_T = a^2 + 4\\cdot\\frac{a^2\\sqrt{3}}{4} = a^2(1+\\sqrt{3})',
            params: { n: 4, a, h: Math.max(2, Math.round(a * Math.SQRT1_2)) },
            prompt: `Calcula el área total exacta de una pirámide cuadrangular regular cuya arista básica mide $${a}\\text{ cm}$ si sus cuatro caras laterales son triángulos equiláteros.`,
            answerNum: ansNum,
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Área de la base cuadrada', tex: 'A_B = a^2', note: 'Donde $a$ es la arista básica.' },
              { name: 'Área lateral con caras equiláteras', tex: 'A_L = 4\\cdot\\frac{a^2\\sqrt{3}}{4} = a^2\\sqrt{3}', note: 'Suma de las $4$ caras laterales triangulares equiláteras de lado $a$.' },
            ],
            steps: [
              { title: 'Calcular el área de la base', text: 'La base es un cuadrado de lado $a = ' + a + '\\text{ cm}$:', tex: `A_B = ${a}^2 = ${a2}\\text{ cm}^2` },
              { title: 'Calcular el área lateral', text: 'Las $4$ caras laterales son triángulos equiláteros de lado $a$:', tex: `A_L = 4\\cdot\\frac{${a}^2\\sqrt{3}}{4} = ${a2}\\sqrt{3}\\text{ cm}^2` },
              { title: 'Sumar base y área lateral', text: 'Factorizamos $' + a2 + '$ para obtener el área total:', tex: `A_T = A_B + A_L = ${a2} + ${a2}\\sqrt{3} = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'Si piden área total, suma siempre el área de la base al área lateral; factorizar $a^2$ te ayuda a identificar la alternativa correcta.',
            hint: `Base a² = ${a2} más 4 triángulos equiláteros = ${ansRaw} cm².`,
            ...opt,
          };
        }

        if (targetId === 'piramide_en_ortoedro') {
          const a = randInt(4, 10);
          const b = randInt(4, 10);
          const h = 3 * randInt(2, 6);
          const vTotal = a * b * h;
          const vPir = vTotal / 3;
          const vRest = 2 * vPir;
          const askPir = Math.random() < 0.4;
          const ans = askPir ? vPir : vRest;
          const opt = buildSmartOptions({
            correctTex: String(ans),
            correctRaw: String(ans),
            correctNum: ans,
            distractors: [
              { tex: String(askPir ? vRest : vPir), raw: String(askPir ? vRest : vPir), num: askPir ? vRest : vPir },
              { tex: String(vTotal), raw: String(vTotal), num: vTotal },
              { tex: String(vTotal / 2), raw: String(vTotal / 2), num: vTotal / 2 },
            ],
            unit: 'cm³',
          });
          return {
            title: askPir ? 'Pirámide inscrita en un ortoedro' : 'Sólido restante al extraer una pirámide de un ortoedro',
            graphKey: 'piramide',
            unit: 'cm³',
            tex: askPir ? 'V_{\\text{pir}} = \\frac{1}{3}abh' : 'V_{\\text{rest}} = V_{\\text{ort}} - \\frac{1}{3}V_{\\text{ort}} = \\frac{2}{3}abh',
            params: { n: 4, a: Math.round((a + b) / 2), h },
            ...(level !== 'deco' ? { diagram: { type: 'esp_ortoedro_piramide', data: { a: `${a} cm`, b: `${b} cm`, h: `${h} cm` } } } : {}),
            prompt: askPir
              ? `En la figura, dentro de un paralelepípedo rectangular de dimensiones $${a}\\text{ cm} \\times ${b}\\text{ cm} \\times ${h}\\text{ cm}$ se inscribe una pirámide que comparte una base de $${a}\\times ${b}\\text{ cm}$ y tiene vértice en la cara opuesta. Calcula el volumen de la pirámide.`
              : `De un bloque paralelepípedo rectangular de dimensiones $${a}\\text{ cm} \\times ${b}\\text{ cm} \\times ${h}\\text{ cm}$ se talla y extrae la mayor pirámide posible que comparte la base de $${a}\\times ${b}\\text{ cm}$ y tiene la misma altura. ¿Qué volumen de material queda?`,
            answerNum: ans,
            answerRaw: String(ans),
            formulasUsed: [
              { name: 'Volumen del ortoedro', tex: 'V_{\\text{ort}} = a\\cdot b\\cdot h', note: 'Producto de sus tres dimensiones.' },
              { name: 'Volumen de la pirámide inscrita', tex: 'V_{\\text{pir}} = \\frac{1}{3}A_{\\text{base}}\\cdot h = \\frac{1}{3}V_{\\text{ort}}', note: 'Al compartir base y altura, ocupa exactamente un tercio del prisma.' },
            ],
            steps: [
              { title: 'Calcular el volumen del ortoedro completo', text: 'Multiplicamos las tres dimensiones del bloque:', tex: `V_{\\text{ort}} = ${a}\\cdot${b}\\cdot${h} = ${vTotal}\\text{ cm}^3` },
              { title: 'Hallar el volumen de la pirámide inscrita', text: 'Como comparte la misma base y altura que el ortoedro, su volumen es la tercera parte:', tex: `V_{\\text{pir}} = \\frac{${vTotal}}{3} = ${vPir}\\text{ cm}^3` },
              ...(askPir
                ? [{ title: 'Confirmar el volumen pedido', text: 'El volumen de la pirámide inscrita es directamente:', tex: `V_{\\text{pir}} = ${vPir}\\text{ cm}^3` }]
                : [{ title: 'Restar para obtener el material sobrante', text: 'Al extraer la pirámide quedan los dos tercios restantes del bloque:', tex: `V_{\\text{rest}} = ${vTotal} - ${vPir} = ${vRest}\\text{ cm}^3` }]),
            ],
            tip: 'Toda pirámide con la misma base y altura que un prisma ocupa $\\frac{1}{3}$ de su volumen, dejando $\\frac{2}{3}$ como sólido restante.',
            hint: askPir ? `V_pir = (1/3)(${a}·${b}·${h}) = ${vPir} cm³.` : `V_rest = (2/3)(${a}·${b}·${h}) = ${vRest} cm³.`,
            ...opt,
          };
        }

        const [apb, h0, ap0] = pickOne([
          [3, 4, 5],
          [6, 8, 10],
          [5, 12, 13],
          [8, 15, 17],
        ]);
        const k = randInt(1, 2);
        const a = 2 * apb * k;
        const h = h0 * k;
        const ap = ap0 * k;
        const vol = (a * a * h) / 3;
        const aLat = 2 * a * ap;
        const aTot = a * a + aLat;
        const askTot = Math.random() < 0.5;
        const ans = askTot ? aTot : aLat;
        const opt = buildSmartOptions({
          correctTex: String(ans),
          correctRaw: String(ans),
          correctNum: ans,
          distractors: [
            { tex: String(askTot ? aLat : aTot), raw: String(askTot ? aLat : aTot), num: askTot ? aLat : aTot },
            { tex: String(2 * a * h + (askTot ? a * a : 0)), raw: String(2 * a * h + (askTot ? a * a : 0)), num: 2 * a * h + (askTot ? a * a : 0) },
            { tex: String(a * ap), raw: String(a * ap), num: a * ap },
          ],
          unit: 'cm²',
        });
        return {
          title: askTot ? 'Área total de pirámide desde su volumen' : 'Área lateral de pirámide desde su volumen',
          graphKey: 'piramide',
          unit: 'cm²',
          tex: 'V = \\frac{a^2h}{3},\\; ap = \\sqrt{h^2 + (a/2)^2}',
          params: { n: 4, a, h },
          prompt: `Una pirámide cuadrangular regular tiene $${a}\\text{ cm}$ de arista básica y un volumen de $${vol}\\text{ cm}^3$. Halla su ${askTot ? 'área total' : 'área lateral'}.`,
          answerNum: ans,
          answerRaw: String(ans),
          formulasUsed: [
            { name: 'Volumen de la pirámide cuadrangular', tex: 'V = \\frac{a^2 h}{3}', note: 'Donde $a$ es la arista básica y $h$ la altura.' },
            { name: 'Apotema de la pirámide regular', tex: 'ap^2 = h^2 + \\left(\\frac{a}{2}\\right)^2', note: 'Triángulo rectángulo entre la altura $h$, la apotema de la base $a/2$ y la apotema lateral $ap$.' },
            { name: askTot ? 'Área total de la pirámide' : 'Área lateral de la pirámide', tex: askTot ? 'A_T = a^2 + 2a\\cdot ap' : 'A_L = p_{\\text{base}}\\cdot ap = 2a\\cdot ap', note: 'Donde $p_{\\text{base}} = 2a$ es el semiperímetro de la base cuadrada.' },
          ],
          steps: [
            { title: 'Despejar la altura $h$ desde el volumen', text: 'Sustituimos $a = ' + a + '\\text{ cm}$ y $V = ' + vol + '\\text{ cm}^3$ en $V = \\frac{a^2 h}{3}$:', tex: `\\frac{${a}^2\\cdot h}{3} = ${vol} \\implies h = ${h}\\text{ cm}` },
            { title: 'Hallar la apotema $ap$ de la pirámide', text: `Formamos el triángulo rectángulo con la altura $h = ${h}\\text{ cm}$ y la apotema de la base $a/2 = ${a / 2}\\text{ cm}$:`, tex: `ap = \\sqrt{${h}^2 + ${a / 2}^2} = ${ap}\\text{ cm}` },
            { title: askTot ? 'Calcular el área total' : 'Calcular el área lateral', text: askTot ? 'Sumamos el área de la base cuadrada ($a^2$) y las $4$ caras triangulares ($2a\\cdot ap$):' : 'Multiplicamos el semiperímetro de la base ($2a$) por la apotema ($ap$):', tex: askTot ? `A_T = ${a}^2 + 2(${a})(${ap}) = ${aTot}\\text{ cm}^2` : `A_L = 2(${a})(${ap}) = ${aLat}\\text{ cm}^2` },
          ],
          tip: 'No confundas la altura $h$ de la pirámide con la apotema $ap$ de sus caras: el área lateral siempre usa $ap$.',
          hint: `h = ${h} cm → ap = ${ap} cm → ${askTot ? `A_T = ${aTot}` : `A_L = ${aLat}`} cm².`,
          ...opt,
        };
      },
    },

    // 6. Cortes paralelos (semejanza k³) y tronco de pirámide/cono
    {
      tplId: 'pucp_esp_cortes_tronco',
      topic: 'Geometría del Espacio',
      levels: ['intermedio', 'avanzado', 'deco'],
      targets: ['corte_paralelo_k3', 'tronco_piramide_ap', 'tronco_cono_vol'],
      title: 'Cortes paralelos y troncos de sólidos',
      graphKey: 'tronco_piramide',
      unit: 'cm³',
      tex: '\\frac{V_1}{V} = \\left(\\frac{h_1}{H}\\right)^3,\\; V_{\\text{tronco}} = \\frac{h}{3}(B_1 + B_2 + \\sqrt{B_1 B_2})',
      build({ targetId }) {
        if (targetId === 'tronco_piramide_ap') {
          const [da, h0, ap0] = pickOne([
            [3, 4, 5],
            [6, 8, 10],
            [5, 12, 13],
          ]);
          const a2 = 2 * randInt(2, 5);
          const a = a2 + 2 * da;
          const aLat = 2 * (a + a2) * ap0;
          const opt = buildSmartOptions({
            correctTex: String(aLat),
            correctRaw: String(aLat),
            correctNum: aLat,
            distractors: [
              { tex: String(2 * (a + a2) * h0), raw: String(2 * (a + a2) * h0), num: 2 * (a + a2) * h0 },
              { tex: String((a + a2) * ap0), raw: String((a + a2) * ap0), num: (a + a2) * ap0 },
              { tex: String(aLat + a * a), raw: String(aLat + a * a), num: aLat + a * a },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Área lateral de tronco de pirámide regular',
            graphKey: 'tronco_piramide',
            unit: 'cm²',
            tex: 'ap = \\sqrt{h^2 + \\left(\\frac{a-a_2}{2}\\right)^2},\\; A_L = 2(a+a_2)\\,ap',
            params: { n: 4, a, a2, h: h0 },
            prompt: `Las bases cuadradas de un tronco de pirámide regular miden $${a}\\text{ cm}$ y $${a2}\\text{ cm}$ de lado, y su altura es $${h0}\\text{ cm}$. Calcula su área lateral.`,
            answerNum: aLat,
            answerRaw: String(aLat),
            formulasUsed: [
              { name: 'Apotema del tronco de pirámide regular', tex: 'ap = \\sqrt{h^2 + \\left(\\frac{a - a_2}{2}\\right)^2}', note: 'Donde $h$ es la altura del tronco, y $a, a_2$ son las aristas de las bases cuadrada mayor y menor.' },
              { name: 'Área lateral del tronco regular', tex: 'A_L = (p_1 + p_2)\\cdot ap = 2(a + a_2)\\,ap', note: 'Suma de los $4$ trapecios isósceles congruentes de bases $a$ y $a_2$.' },
            ],
            steps: [
              { title: 'Hallar el cateto horizontal del trapecio rectángulo', text: 'Al bajar la altura desde el borde de la base menor hacia la base mayor, la diferencia de semiaristas es:', tex: `d = \\frac{${a} - ${a2}}{2} = ${da}\\text{ cm}` },
              { title: 'Calcular la apotema $ap$ del tronco', text: 'Aplicamos el teorema de Pitágoras con la altura $h = ' + h0 + '\\text{ cm}$ y $d = ' + da + '\\text{ cm}$:', tex: `ap = \\sqrt{${h0}^2 + ${da}^2} = ${ap0}\\text{ cm}` },
              { title: 'Calcular el área lateral', text: 'Sumamos el área de los $4$ trapecios laterales usando $A_L = 2(a + a_2)ap$:', tex: `A_L = 2(${a} + ${a2})(${ap0}) = ${aLat}\\text{ cm}^2` },
            ],
            tip: 'En un tronco de pirámide regular, el cateto horizontal es la diferencia de apotemas de las bases ($\\frac{a-a_2}{2}$), nunca la diferencia completa $a-a_2$.',
            hint: `d = ${da} cm → ap = ${ap0} cm → A_L = 2(${a}+${a2})(${ap0}) = ${aLat} cm².`,
            ...opt,
          };
        }

        if (targetId === 'tronco_cono_vol') {
          const [R, r] = pickOne([
            [5, 2],
            [6, 3],
            [7, 3],
            [8, 4],
            [9, 3],
          ]);
          const h = 3 * randInt(1, 4);
          const coef = (h / 3) * (R * R + r * r + R * r);
          const ansTex = formatPi(coef, 1);
          const ansRaw = `${coef}π`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.PI,
            distractors: [
              { tex: formatPi((h / 3) * (R * R + r * r), 1), raw: `${(h / 3) * (R * R + r * r)}π`, num: (h / 3) * (R * R + r * r) * Math.PI },
              { tex: formatPi(h * (R * R + r * r + R * r), 1), raw: `${h * (R * R + r * r + R * r)}π`, num: h * (R * R + r * r + R * r) * Math.PI },
              { tex: formatPi(2 * coef, 1), raw: `${2 * coef}π`, num: 2 * coef * Math.PI },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Volumen de un tronco de cono recto',
            graphKey: 'tronco_cono',
            unit: 'cm³',
            tex: 'V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr)',
            params: { r: R, r2: r, h },
            prompt: `Un tronco de cono circular recto tiene radios de bases $${R}\\text{ cm}$ y $${r}\\text{ cm}$, y una altura de $${h}\\text{ cm}$. Determina su volumen exacto.`,
            answerNum: coef * Math.PI,
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Volumen del tronco de cono recto', tex: 'V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr)', note: 'Donde $R$ y $r$ son los radios de las bases y $h$ es la altura perpendicular.' },
            ],
            steps: [
              { title: 'Identificar los parámetros del tronco', text: `Tenemos radio mayor $R = ${R}\\text{ cm}$, radio menor $r = ${r}\\text{ cm}$ y altura $h = ${h}\\text{ cm}$.` },
              { title: 'Sustituir en la fórmula del volumen', text: 'Reemplazamos en $V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr)$ sin olvidar el término cruzado $Rr$:', tex: `V = \\frac{\\pi\\cdot ${h}}{3}\\left(${R}^2 + ${r}^2 + ${R}\\cdot${r}\\right)` },
              { title: 'Operar y simplificar', text: 'Calculamos la suma interna y multiplicamos por $\\frac{' + h + '}{3}\\pi$:', tex: `V = ${h / 3}\\pi(${R * R} + ${r * r} + ${R * r}) = ${h / 3}\\pi(${R * R + r * r + R * r}) = ${ansTex}\\text{ cm}^3` },
            ],
            tip: 'El error más común en el tronco de cono es olvidar el término cruzado $+Rr$ dentro del paréntesis.',
            hint: `V = (π·${h}/3)(${R}² + ${r}² + ${R}·${r}) = ${ansRaw} cm³.`,
            ...opt,
          };
        }

        const mode = pickOne(['punto_medio', 'triseccion', 'razon']);
        if (mode === 'triseccion') {
          const c = randInt(2, 10);
          const vTotal = 27 * c;
          const vMid = 7 * c;
          const vBot = 19 * c;
          const askBot = Math.random() < 0.5;
          const ans = askBot ? vBot : vMid;
          const opt = buildSmartOptions({
            correctTex: String(ans),
            correctRaw: String(ans),
            correctNum: ans,
            distractors: [
              { tex: String(askBot ? vMid : vBot), raw: String(askBot ? vMid : vBot), num: askBot ? vMid : vBot },
              { tex: String(9 * c), raw: String(9 * c), num: 9 * c },
              { tex: String(c), raw: String(c), num: c },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Trisección de la altura en una pirámide',
            graphKey: 'tronco_piramide',
            unit: 'cm³',
            tex: 'V_1 : V_2 : V_3 = 1 : 7 : 19',
            params: { n: 4, a: 9, a2: 3, h: 9 },
            prompt: `Una pirámide de $${vTotal}\\text{ cm}^3$ de volumen se corta mediante dos planos paralelos a la base que trisecan su altura en tres partes iguales. Calcula el volumen del ${askBot ? 'sólido inferior (mayor tronco)' : 'tronco intermedio'}.`,
            answerNum: ans,
            answerRaw: String(ans),
            formulasUsed: [
              { name: 'Semejanza de volúmenes (relación cúbica)', tex: '\\frac{V_1}{V_2} = k^3', note: 'Cuando dos sólidos son semejantes con razón lineal $k$, sus volúmenes están en razón $k^3$.' },
              { name: 'Proporción por trisección de altura', tex: 'V_{\\text{sup}} : V_{\\text{med}} : V_{\\text{inf}} = 1 : 7 : 19', note: 'Resulta de restar los cubos acumulados $1^3=1$, $2^3=8$ y $3^3=27$.' },
            ],
            steps: [
              { title: 'Comparar los sólidos semejantes desde el vértice', text: 'Las alturas medidas desde el vértice hasta los dos planos y hasta la base están en razón $1:2:3$. Como los volúmenes crecen con el cubo de la razón lineal, los volúmenes acumulados están en razón $1^3:2^3:3^3 = 1:8:27$.' },
              { title: 'Obtener el volumen de cada tramo por diferencia', text: 'El cono/pirámide superior mide $1k$, el tronco intermedio mide $8k - 1k = 7k$, y el tronco inferior mide $27k - 8k = 19k$.' },
              { title: 'Hallar la constante $k$ y responder', text: `Igualamos el total $27k = ${vTotal} \\implies k = ${c}$:`, tex: askBot ? `V_{\\text{inf}} = 19(${c}) = ${vBot}\\text{ cm}^3` : `V_{\\text{med}} = 7(${c}) = ${vMid}\\text{ cm}^3` },
            ],
            tip: 'En trisección de altura de pirámides o conos, eleva al cubo ($1:8:27$) y resta para obtener $1:7:19$; nunca eleves al cuadrado.',
            hint: `Razón de trisección 1:7:19 sobre 27k = ${vTotal} → ${ans} cm³.`,
            ...opt,
          };
        }

        const [m, n] = mode === 'punto_medio' ? [1, 1] : pickOne([[1, 2], [2, 1], [2, 3], [3, 2]]);
        const c = randInt(2, 8);
        const totCube = (m + n) ** 3;
        const topCube = m ** 3;
        const troncoCube = totCube - topCube;
        const vTotal = totCube * c;
        const vTop = topCube * c;
        const vTronco = troncoCube * c;
        const opt = buildSmartOptions({
          correctTex: String(vTronco),
          correctRaw: String(vTronco),
          correctNum: vTronco,
          distractors: [
            { tex: String(vTop), raw: String(vTop), num: vTop },
            { tex: String(Math.round(vTotal * (1 - (m / (m + n)) ** 2))), raw: String(Math.round(vTotal * (1 - (m / (m + n)) ** 2))), num: Math.round(vTotal * (1 - (m / (m + n)) ** 2)) },
            { tex: String(Math.round((vTotal * n) / (m + n))), raw: String(Math.round((vTotal * n) / (m + n))), num: Math.round((vTotal * n) / (m + n)) },
          ],
          unit: 'cm³',
        });
        return {
          title: 'Corte paralelo y semejanza de volúmenes',
          graphKey: 'tronco_cono',
          unit: 'cm³',
          tex: '\\frac{V_{\\text{sup}}}{V_{\\text{total}}} = \\left(\\frac{h_1}{H}\\right)^3',
          params: { r: 6, r2: 3, h: 6 },
          prompt: `Un cono de $${vTotal}\\text{ cm}^3$ de volumen se corta con un plano paralelo a la base que divide la altura, desde el vértice hacia la base, en la razón $${m}:${n}$. Calcula el volumen del tronco de cono resultante.`,
          answerNum: vTronco,
          answerRaw: String(vTronco),
          formulasUsed: [
            { name: 'Relación cúbica de volúmenes semejantes', tex: '\\frac{V_{\\text{sup}}}{V_{\\text{total}}} = \\left(\\frac{h_1}{H}\\right)^3 = k^3', note: 'Donde $h_1$ es la altura del cono superior y $H$ la altura total.' },
            { name: 'Volumen del tronco resultante', tex: 'V_{\\text{tronco}} = V_{\\text{total}} - V_{\\text{sup}}', note: 'Diferencia entre el cono original y el cono superior retirado.' },
          ],
          steps: [
            { title: 'Hallar la razón de semejanza lineal $k$', text: `La altura del cono superior es $${m}$ partes y la total es $${m} + ${n} = ${m + n}$ partes:`, tex: `k = \\frac{h_1}{H} = \\frac{${m}}{${m + n}}` },
            { title: 'Calcular el volumen del cono superior', text: 'Elevamos la razón lineal al cubo ($k^3$) y multiplicamos por el volumen total:', tex: `V_{\\text{sup}} = \\left(\\frac{${m}}{${m + n}}\\right)^3 \\cdot ${vTotal} = \\frac{${topCube}}{${totCube}}\\cdot ${vTotal} = ${vTop}\\text{ cm}^3` },
            { title: 'Restar para obtener el tronco de cono', text: 'El volumen del tronco inferior es:', tex: `V_{\\text{tronco}} = ${vTotal} - ${vTop} = ${vTronco}\\text{ cm}^3` },
          ],
          tip: 'Cuidado con la razón: si divide la altura en razón $m:n$, la altura total es $m+n$, no $n$; y recuerda elevar al cubo, no al cuadrado.',
          hint: `k = ${m}/${m + n} → V_sup = (${topCube}/${totCube})·${vTotal} = ${vTop} → V_tronco = ${vTronco} cm³.`,
          ...opt,
        };
      },
    },

    // 7. Cilindros: Principio de Arquímedes y rodillo DECO
    {
      tplId: 'pucp_esp_cilindro_arquimedes_deco',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'deco'],
      targets: ['arquimedes_esferas', 'rodillo_vueltas'],
      title: 'Cilindro: Arquímedes y rodillo DECO',
      graphKey: 'cilindro',
      unit: 'cm',
      tex: '\\pi R^2\\Delta h = n\\cdot\\frac{4}{3}\\pi r^3,\\; A_{\\text{cub}} = k\\cdot 2\\pi rL',
      build({ targetId }) {
        if (targetId === 'rodillo_vueltas') {
          const r = randInt(3, 8);
          const L = randInt(15, 35);
          const turns = pickOne([5, 6, 8, 10, 12, 15]);
          const half = Math.random() < 0.35;
          const numTurns = half ? turns + 0.5 : turns;
          const coef = Math.round(numTurns * 2 * r * L);
          const ansTex = formatPi(coef, 1);
          const ansRaw = `${coef}π`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.PI,
            distractors: [
              { tex: formatPi(Math.round(numTurns * r * L), 1), raw: `${Math.round(numTurns * r * L)}π`, num: numTurns * r * L * Math.PI },
              { tex: formatPi(Math.round(numTurns * r * r * L), 1), raw: `${Math.round(numTurns * r * r * L)}π`, num: numTurns * r * r * L * Math.PI },
              { tex: formatPi(2 * coef, 1), raw: `${2 * coef}π`, num: 2 * coef * Math.PI },
              { tex: formatPi(coef + 2 * r * L, 1), raw: `${coef + 2 * r * L}π`, num: (coef + 2 * r * L) * Math.PI },
              { tex: formatPi(Math.max(1, coef - r * L), 1), raw: `${Math.max(1, coef - r * L)}π`, num: Math.max(1, coef - r * L) * Math.PI },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Área pintada por un rodillo cilíndrico (DECO)',
            graphKey: 'cilindro',
            unit: 'cm²',
            tex: 'A = k\\cdot 2\\pi r L',
            params: { r, h: L },
            prompt: `Un rodillo cilíndrico de pintor tiene $${r}\\text{ cm}$ de radio y $${L}\\text{ cm}$ de largo. Si da exactamente $${numTurns}$ ${half ? 'vueltas' : 'vueltas completas'} sin resbalar sobre una pared, ¿qué área exacta cubre?`,
            answerNum: coef * Math.PI,
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Área lateral del cilindro recto', tex: 'A_L = 2\\pi r L', note: 'Superficie que cubre un rodillo de radio $r$ y largo $L$ en cada vuelta completa.' },
              { name: 'Área total cubierta en $k$ vueltas', tex: 'A_{\\text{total}} = k\\cdot A_L', note: 'Donde $k$ es el número de vueltas sin resbalar.' },
            ],
            steps: [
              { title: 'Calcular el área cubierta en una vuelta', text: 'En cada giro completo, el rodillo pinta un rectángulo de ancho $L = ' + L + '\\text{ cm}$ y largo igual a su perímetro $2\\pi r$:', tex: `A_{\\text{vuelta}} = 2\\pi(${r})(${L}) = ${2 * r * L}\\pi\\text{ cm}^2` },
              { title: 'Multiplicar por el número de vueltas', text: `Como da $${numTurns}$ vueltas sin resbalar:`, tex: `A_{\\text{total}} = ${numTurns}\\cdot ${2 * r * L}\\pi = ${ansTex}\\text{ cm}^2` },
              { title: 'Verificar la unidad solicitada', text: 'El resultado exacto expresado en función de $\\pi$ es:', tex: `A_{\\text{total}} = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'Al rodar sin resbalar, un cilindro cubre su área lateral ($2\\pi r L$) por vuelta, no el área de sus bases.',
            hint: `1 vuelta = 2π(${r})(${L}) = ${2 * r * L}π cm² → ×${numTurns} = ${ansRaw} cm².`,
            ...opt,
          };
        }

        const combos = [];
        for (let r = 2; r <= 6; r++) {
          for (let R = r + 2; R <= 18; R++) {
            for (let n = 2; n <= 12; n++) {
              const num = 4 * n * r * r * r;
              const den = 3 * R * R;
              if (num % den === 0) {
                const dh = num / den;
                if (dh >= 1 && dh <= 20) combos.push({ r, R, n, dh });
              }
            }
          }
        }
        const { r, R, n, dh } = pickOne(combos);
        const askDiam = Math.random() < 0.4;
        const ans = askDiam ? 2 * r : r;
        const opt = buildSmartOptions({
          correctTex: String(ans),
          correctRaw: String(ans),
          correctNum: ans,
          distractors: [
            { tex: String(askDiam ? r : 2 * r), raw: String(askDiam ? r : 2 * r), num: askDiam ? r : 2 * r },
            { tex: String(r + 1), raw: String(r + 1), num: r + 1 },
            { tex: String(Math.max(1, ans - 1)), raw: String(Math.max(1, ans - 1)), num: Math.max(1, ans - 1) },
          ],
          unit: 'cm',
        });
        return {
          title: 'Principio de Arquímedes en recipiente cilíndrico',
          graphKey: 'cilindro',
          unit: 'cm',
          tex: '\\pi R^2\\Delta h = n\\cdot\\frac{4}{3}\\pi r^3',
          params: { r: R, h: Math.max(8, dh * 3) },
          prompt: `En un recipiente cilíndrico de $${R}\\text{ cm}$ de radio que contiene agua, se sumergen por completo $${n}$ esferas metálicas idénticas, haciendo subir el nivel del agua $${dh}\\text{ cm}$ sin rebalsar. Halla el ${askDiam ? 'diámetro' : 'radio'} de cada esfera.`,
          answerNum: ans,
          answerRaw: String(ans),
          formulasUsed: [
            { name: 'Principio de Arquímedes (volumen desalojado)', tex: 'V_{\\text{desalojado}} = \\pi R^2\\Delta h', note: 'Donde $R$ es el radio del cilindro y $\\Delta h$ el ascenso del nivel del agua.' },
            { name: 'Volumen de $n$ esferas idénticas', tex: 'V_{\\text{esferas}} = n\\cdot\\frac{4}{3}\\pi r^3', note: 'Donde $r$ es el radio de cada esfera sumergida.' },
          ],
          steps: [
            { title: 'Igualar el volumen desalojado con el de las esferas', text: `El cilindro adicional de altura $\\Delta h = ${dh}\\text{ cm}$ equivale al volumen total de las $${n}$ esferas:`, tex: `\\pi(${R})^2(${dh}) = ${n}\\cdot\\frac{4}{3}\\pi r^3` },
            { title: 'Simplificar $\\pi$ y despejar $r$', text: 'Cancelamos $\\pi$ en ambos miembros y extraemos la raíz cúbica:', tex: `r^3 = \\frac{3\\cdot ${R * R}\\cdot ${dh}}{4\\cdot ${n}} = ${r * r * r} \\implies r = ${r}\\text{ cm}` },
            ...(askDiam
              ? [{ title: 'Convertir radio a diámetro', text: 'Como el enunciado pide el diámetro de cada esfera, multiplicamos el radio por $2$:', tex: `d = 2r = 2(${r}) = ${2 * r}\\text{ cm}` }]
              : [{ title: 'Confirmar el radio pedido', text: 'El radio de cada esfera metálica es directamente:', tex: `r = ${r}\\text{ cm}` }]),
          ],
          tip: 'Lee con atención si te piden el radio $r$ o el diámetro $2r$ al final, y recuerda que solo importa $\\Delta h$ (lo que sube el agua), no la altura inicial.',
          hint: `R²·Δh = (4n/3)r³ → r³ = ${r * r * r} → r = ${r} cm${askDiam ? ` → d = ${2 * r} cm` : ''}.`,
          ...opt,
        };
      },
    },

    // 8. Cilindro analítico PUCP: relación armónica y variación equivalente
    {
      tplId: 'pucp_esp_cilindro_analitico',
      topic: 'Geometría del Espacio',
      levels: ['intermedio', 'avanzado'],
      targets: ['armonica_volumen', 'variacion_equivalente'],
      title: 'Cilindro analítico PUCP',
      graphKey: 'cilindro',
      unit: 'cm³',
      tex: '\\frac{1}{r} + \\frac{1}{h} = \\frac{1}{k} \\implies V = \\frac{S\\cdot k}{2}',
      build({ targetId }) {
        if (targetId === 'variacion_equivalente') {
          const combos = [];
          for (let h0 = 2; h0 <= 8; h0++) {
            for (let R = 2 * h0 + 1; R <= 22; R++) {
              if ((R * R) % h0 === 0) {
                const d = (R * R) / h0 - 2 * R;
                if (d >= 2 && d <= 25) combos.push({ h0, R, d });
              }
            }
          }
          const { h0, R, d } = pickOne(combos);
          const opt = buildSmartOptions({
            correctTex: String(R),
            correctRaw: String(R),
            correctNum: R,
            distractors: [
              { tex: String(2 * h0), raw: String(2 * h0), num: 2 * h0 },
              { tex: String(R + d), raw: String(R + d), num: R + d },
              { tex: String(Math.max(2, R - 2)), raw: String(Math.max(2, R - 2)), num: Math.max(2, R - 2) },
            ],
            unit: 'cm',
          });
          return {
            title: 'Variación equivalente de volumen en un cilindro',
            graphKey: 'cilindro',
            unit: 'cm',
            tex: '(R+d)^2 h_0 = R^2(h_0+d) \\implies R^2 - 2h_0 R - d h_0 = 0',
            params: { r: R, h: h0 },
            prompt: `Un cilindro circular recto tiene $${h0}\\text{ cm}$ de altura. Si su radio se aumenta en $${d}\\text{ cm}$, su volumen aumenta en la misma cantidad que si su altura se hubiera aumentado en $${d}\\text{ cm}$. Calcula el radio inicial $R$ del cilindro.`,
            answerNum: R,
            answerRaw: String(R),
            formulasUsed: [
              { name: 'Volumen del cilindro circular recto', tex: 'V = \\pi R^2 h', note: 'Donde $R$ es el radio de la base y $h$ la altura del cilindro.' },
              { name: 'Ecuación de variación equivalente', tex: '\\pi(R+d)^2 h_0 = \\pi R^2(h_0+d)', note: 'Igualar el volumen tras aumentar $d$ al radio o $d$ a la altura produce $R^2 - 2h_0 R - d h_0 = 0$.' },
            ],
            steps: [
              { title: 'Igualar los dos volúmenes modificados', text: 'Como el volumen inicial es el mismo, igualamos directamente los nuevos volúmenes tras cada incremento de $' + d + '\\text{ cm}$:', tex: `\\pi(R + ${d})^2(${h0}) = \\pi R^2(${h0} + ${d})` },
              { title: 'Simplificar a una ecuación cuadrática', text: `Cancelamos $\\pi$, desarrollamos $(R + ${d})^2$ y dividimos toda la ecuación entre $${d}$:`, tex: `R^2 - ${2 * h0}R - ${d * h0} = 0` },
              { title: 'Factorizar y elegir la solución positiva', text: 'Factorizamos (el radio debe ser positivo, $R > 0$):', tex: `(R - ${R})(R + ${R - 2 * h0 === 0 ? 1 : (d * h0) / R}) = 0 \\implies R = ${R}\\text{ cm}` },
            ],
            tip: 'En problemas de variación equivalente de cilindro, cancela $\\pi$ y $d$ desde el inicio para llegar directo a $R^2 - 2h_0 R - d h_0 = 0$.',
            hint: `R² − ${2 * h0}R − ${d * h0} = 0 → R = ${R} cm.`,
            ...opt,
          };
        }

        const k = randInt(2, 7);
        const divisors = [];
        for (let d = 1; d <= k * k; d++) {
          if ((k * k) % d === 0) divisors.push(d);
        }
        const d = pickOne(divisors);
        const r = k + d;
        const h = k + (k * k) / d;
        const sCoef = 2 * r * (r + h);
        const vCoef = r * r * h;
        const ansTex = formatPi(vCoef, 1);
        const ansRaw = `${vCoef}π`;
        const sk = sCoef * k;
        const g4 = gcd(sk, 4);
        const g3 = gcd(sk, 3);
        const opt = buildSmartOptions({
          correctTex: ansTex,
          correctRaw: ansRaw,
          correctNum: vCoef * Math.PI,
          distractors: [
            { tex: formatPi(2 * vCoef, 1), raw: `${2 * vCoef}π`, num: 2 * vCoef * Math.PI },
            { tex: formatPi(sk, 4), raw: g4 === 4 ? `${sk / 4}π` : `${sk / g4}π/${4 / g4}`, num: (sk / 4) * Math.PI },
            { tex: formatPi(sk, 3), raw: g3 === 3 ? `${sk / 3}π` : `${sk / g3}π/${3 / g3}`, num: (sk / 3) * Math.PI },
          ],
          unit: 'cm³',
        });
        return {
          title: 'Volumen del cilindro con relación armónica',
          graphKey: 'cilindro',
          unit: 'cm³',
          tex: 'S = 2\\pi r(r+h),\\; \\frac{1}{r}+\\frac{1}{h}=\\frac{1}{k} \\implies V = \\frac{Sk}{2}',
          params: { r, h },
          prompt: `En un cilindro circular recto de área total $S = ${sCoef}\\pi\\text{ cm}^2$, su radio $r$ y su altura $h$ verifican $\\frac{1}{r} + \\frac{1}{h} = \\frac{1}{${k}}\\text{ cm}^{-1}$. Calcula el volumen exacto del cilindro.`,
          answerNum: vCoef * Math.PI,
          answerRaw: ansRaw,
          formulasUsed: [
            { name: 'Área total del cilindro recto', tex: 'S = 2\\pi r(r + h)', note: 'Suma del área lateral ($2\\pi rh$) y las dos bases ($2\\pi r^2$).' },
            { name: 'Relación armónica y volumen', tex: '\\frac{1}{r} + \\frac{1}{h} = \\frac{1}{k} \\implies rh = k(r+h),\\quad V = \\pi r^2 h', note: 'Permite expresar $V = \\frac{S\\cdot k}{2}$ sin hallar $r$ y $h$ por separado.' },
          ],
          steps: [
            { title: 'Despejar $rh$ de la condición armónica', text: 'Sumamos las fracciones en $\\frac{1}{r} + \\frac{1}{h} = \\frac{1}{' + k + '}$:', tex: `\\frac{r + h}{rh} = \\frac{1}{${k}} \\implies rh = ${k}(r + h)` },
            { title: 'Conectar el volumen $V$ con el área total $S$', text: 'Reescribimos $V = \\pi r^2 h = \\pi r(rh)$ y sustituimos $rh = ' + k + '(r + h)$:', tex: `V = \\pi r\\cdot ${k}(r + h) = \\frac{k}{2}\\cdot [2\\pi r(r + h)] = \\frac{S\\cdot ${k}}{2}` },
            { title: 'Evaluar con $S = ' + sCoef + '\\pi\\text{ cm}^2$', text: 'Sustituimos el dato del área total:', tex: `V = \\frac{${sCoef}\\pi \\cdot ${k}}{2} = ${ansTex}\\text{ cm}^3` },
          ],
          tip: 'No intentes resolver el sistema para $r$ y $h$ por separado: sustituye $rh = k(r+h)$ dentro de $V = \\pi r(rh)$ y aparecerá $S/2$ al instante.',
          hint: `rh = ${k}(r+h) → V = S·${k}/2 = ${ansRaw} cm³.`,
          ...opt,
        };
      },
    },

    // 9. Conos: desarrollo lateral y cilindro inscrito
    {
      tplId: 'pucp_esp_cono_desarrollo_inscrito',
      topic: 'Geometría del Espacio',
      levels: ['intermedio', 'avanzado'],
      targets: ['desarrollo_sector', 'cilindro_en_cono'],
      title: 'Cono desde su desarrollo y sólidos inscritos',
      graphKey: 'cono',
      unit: 'cm³',
      tex: 'r = \\frac{\\theta}{360^\\circ}\\,g,\\; V_{\\text{cil}} = \\frac{3}{8}V_{\\text{cono}}',
      build({ targetId }) {
        if (targetId === 'cilindro_en_cono') {
          const k = randInt(3, 14);
          const vCono = 8 * k;
          const vCil = 3 * k;
          const opt = buildSmartOptions({
            correctTex: formatPi(vCil, 1),
            correctRaw: `${vCil}π`,
            correctNum: vCil * Math.PI,
            distractors: [
              { tex: formatPi(4 * k, 1), raw: `${4 * k}π`, num: 4 * k * Math.PI },
              { tex: formatPi(2 * k, 1), raw: `${2 * k}π`, num: 2 * k * Math.PI },
              { tex: formatPi(6 * k, 1), raw: `${6 * k}π`, num: 6 * k * Math.PI },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Cilindro inscrito en cono sobre triángulo equilátero',
            graphKey: 'cono',
            unit: 'cm³',
            tex: 'r_{\\text{cil}} = \\frac{R}{2},\\; h_{\\text{cil}} = \\frac{H}{2} \\implies V_{\\text{cil}} = \\frac{3}{8}V_{\\text{cono}}',
            params: { r: 6, h: 8 },
            prompt: `Un cilindro circular recto está inscrito en un cono recto de volumen $${vCono}\\pi\\text{ cm}^3$, de modo que la base del cilindro es el círculo inscrito en un triángulo equilátero inscrito en la base del cono. Halla el volumen del cilindro.`,
            answerNum: vCil * Math.PI,
            answerRaw: `${vCil}π`,
            formulasUsed: [
              { name: 'Inradio de un triángulo equilátero inscrito', tex: 'r_{\\text{cil}} = \\frac{R}{2}', note: 'En una circunferencia de radio $R$, el inradio del triángulo equilátero inscrito mide la mitad del circunradio.' },
              { name: 'Semejanza axial y razón de volúmenes', tex: 'h_{\\text{cil}} = \\frac{H}{2},\\quad V_{\\text{cil}} = \\frac{3}{8}V_{\\text{cono}}', note: 'Donde $H$ es la altura del cono y $V_{\\text{cono}} = \\frac{1}{3}\\pi R^2 H$.' },
            ],
            steps: [
              { title: 'Hallar el radio del cilindro en la base', text: 'Un triángulo equilátero inscrito en un círculo de radio $R$ tiene apotema (inradio) igual a $\\frac{R}{2}$, por lo que la base del cilindro tiene radio:', tex: `r_{\\text{cil}} = \\frac{R}{2}` },
              { title: 'Hallar la altura del cilindro por semejanza', text: 'En la sección axial del cono, el triángulo superior es semejante al cono completo en razón $\\frac{r_{\\text{cil}}}{R} = \\frac{1}{2}$, así que la altura del cilindro es $h_{\\text{cil}} = \\frac{H}{2}$.' },
              { title: 'Comparar los volúmenes', text: 'Expresamos $V_{\\text{cil}}$ en términos de $V_{\\text{cono}} = \\frac{1}{3}\\pi R^2 H$:', tex: `V_{\\text{cil}} = \\pi\\left(\\frac{R}{2}\\right)^2\\left(\\frac{H}{2}\\right) = \\frac{1}{8}\\pi R^2 H = \\frac{3}{8}V_{\\text{cono}} = \\frac{3}{8}(${vCono}\\pi) = ${vCil}\\pi\\text{ cm}^3` },
            ],
            tip: 'Recuerda que el volumen del cono lleva $\\frac{1}{3}$ y el del cilindro no; por eso $\\frac{1}{8}\\pi R^2 H$ equivale a $\\frac{3}{8}$ del cono, no a $\\frac{1}{8}$.',
            hint: `r_cil = R/2 y h_cil = H/2 → V_cil = (3/8)V_cono = ${vCil}π cm³.`,
            ...opt,
          };
        }

        const spec = pickOne([
          { theta: 216, gMult: 5, rMult: 3, hMult: 4 },
          { theta: 288, gMult: 5, rMult: 4, hMult: 3 },
          { theta: 180, gMult: 2, rMult: 1, hMult: null },
        ]);
        const k = randInt(2, 5);
        const g = spec.gMult * k;
        const r = spec.rMult * k;
        if (spec.hMult !== null) {
          const h = spec.hMult * k;
          const vCoef = (r * r * h) / 3;
          const aTotCoef = r * (r + g);
          const askVol = Math.random() < 0.6 && (r * r * h) % 3 === 0;
          if (askVol) {
            const ansTex = formatPi(vCoef, 1);
            const ansRaw = `${vCoef}π`;
            const opt = buildSmartOptions({
              correctTex: ansTex,
              correctRaw: ansRaw,
              correctNum: vCoef * Math.PI,
              distractors: [
                { tex: formatPi(r * r * h, 1), raw: `${r * r * h}π`, num: r * r * h * Math.PI },
                { tex: formatPi((r * r * g) / 3, 1), raw: `${Math.round((r * r * g) / 3)}π`, num: ((r * r * g) / 3) * Math.PI },
                { tex: formatPi(aTotCoef, 1), raw: `${aTotCoef}π`, num: aTotCoef * Math.PI },
              ],
              unit: 'cm³',
            });
            return {
              title: 'Volumen de cono desde su desarrollo sectorial',
              graphKey: 'cono',
              unit: 'cm³',
              tex: '2\\pi r = \\frac{\\theta}{360^\\circ}\\cdot 2\\pi g,\\; V = \\frac{\\pi r^2 h}{3}',
              params: { r, h },
              prompt: `La superficie lateral de un cono recto se desarrolla en un sector circular de $${g}\\text{ cm}$ de radio y $${spec.theta}^\\circ$ de ángulo central. Calcula el volumen exacto del cono.`,
              answerNum: vCoef * Math.PI,
              answerRaw: ansRaw,
              formulasUsed: [
                { name: 'Desarrollo lateral del cono', tex: 'r = g\\cdot\\frac{\\theta}{360^\\circ}', note: 'Donde $g$ es el radio del sector (generatriz), $\\theta$ su ángulo central y $r$ el radio de la base.' },
                { name: 'Altura y volumen del cono recto', tex: 'h = \\sqrt{g^2 - r^2},\\quad V = \\frac{\\pi r^2 h}{3}', note: 'Relación pitagórica en la sección axial del cono.' },
              ],
              steps: [
                { title: 'Hallar el radio $r$ de la base', text: 'La longitud del arco del sector circular coincide con el perímetro $2\\pi r$ de la base:', tex: `r = \\frac{${spec.theta}^\\circ}{360^\\circ}\\cdot ${g} = ${r}\\text{ cm}` },
                { title: 'Calcular la altura $h$ por Pitágoras', text: `Con la generatriz $g = ${g}\\text{ cm}$ y el radio $r = ${r}\\text{ cm}$:`, tex: `h = \\sqrt{${g}^2 - ${r}^2} = ${h}\\text{ cm}` },
                { title: 'Calcular el volumen del cono', text: 'Sustituimos $r$ y $h$ en $V = \\frac{\\pi r^2 h}{3}$:', tex: `V = \\frac{\\pi(${r})^2(${h})}{3} = ${ansTex}\\text{ cm}^3` },
              ],
              tip: 'El radio del sector circular que forma el desarrollo es siempre la generatriz $g$ del cono, nunca el radio $r$ de la base ni la altura $h$.',
              hint: `r = (${spec.theta}/360)·${g} = ${r} → h = ${h} → V = ${ansRaw} cm³.`,
              ...opt,
            };
          }

          const ansTex = formatPi(aTotCoef, 1);
          const ansRaw = `${aTotCoef}π`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: aTotCoef * Math.PI,
            distractors: [
              { tex: formatPi(r * g, 1), raw: `${r * g}π`, num: r * g * Math.PI },
              { tex: formatPi(r * (r + h), 1), raw: `${r * (r + h)}π`, num: r * (r + h) * Math.PI },
              { tex: formatPi(2 * r * g, 1), raw: `${2 * r * g}π`, num: 2 * r * g * Math.PI },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Área total de cono desde su desarrollo sectorial',
            graphKey: 'cono',
            unit: 'cm²',
            tex: 'r = \\frac{\\theta}{360^\\circ}g,\\; A_T = \\pi r(r + g)',
            params: { r, h },
            prompt: `Con un sector circular de $${g}\\text{ cm}$ de radio y $${spec.theta}^\\circ$ de ángulo central se construye la superficie lateral de un cono recto. Halla el área total exacta del cono cerrado.`,
            answerNum: aTotCoef * Math.PI,
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Desarrollo lateral del cono', tex: 'r = g\\cdot\\frac{\\theta}{360^\\circ}', note: 'Relaciona el radio $r$ de la base con la generatriz $g$ y el ángulo $\\theta$.' },
              { name: 'Área total del cono recto', tex: 'A_T = \\pi r g + \\pi r^2 = \\pi r(r + g)', note: 'Suma del área lateral y el área del círculo de la base.' },
            ],
            steps: [
              { title: 'Calcular el radio $r$ de la base', text: 'Igualamos la longitud del arco del sector con el perímetro de la base:', tex: `r = \\frac{${spec.theta}^\\circ}{360^\\circ}\\cdot ${g} = ${r}\\text{ cm}` },
              { title: 'Identificar la generatriz $g$', text: `El radio del sector circular es la generatriz del cono: $g = ${g}\\text{ cm}$.` },
              { title: 'Calcular el área total del cono cerrado', text: 'Sumamos el área lateral ($\\pi r g$) y el área de la base ($\\pi r^2$):', tex: `A_T = \\pi(${r})(${r} + ${g}) = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'Si piden área total del cono cerrado, no olvides sumar la tapa circular ($\\pi r^2$) al área del sector ($\\pi r g$).',
            hint: `r = ${r} cm → A_T = π(${r})(${r}+${g}) = ${ansRaw} cm².`,
            ...opt,
          };
        }

        // Semicircle development (theta = 180°, g = 2r, h = r√3)
        const aTotCoef = r * (r + g);
        const ansTex = formatPi(aTotCoef, 1);
        const ansRaw = `${aTotCoef}π`;
        const opt = buildSmartOptions({
          correctTex: ansTex,
          correctRaw: ansRaw,
          correctNum: aTotCoef * Math.PI,
          distractors: [
            { tex: formatPi(r * g, 1), raw: `${r * g}π`, num: r * g * Math.PI },
            { tex: formatPi(2 * aTotCoef, 1), raw: `${2 * aTotCoef}π`, num: 2 * aTotCoef * Math.PI },
            { tex: formatPi(g * g, 1), raw: `${g * g}π`, num: g * g * Math.PI },
          ],
          unit: 'cm²',
        });
        return {
          title: 'Cono equilátero desde un semicírculo',
          graphKey: 'cono',
          unit: 'cm²',
          tex: 'r = \\frac{g}{2},\\; A_T = 3\\pi r^2',
          params: { r, h: Math.max(2, Math.round(r * Math.sqrt(3))) },
          prompt: `Un semicírculo de $${g}\\text{ cm}$ de radio se enrolla para formar la superficie lateral de un cono circular recto. Determina el área total exacta del cono (incluyendo su base).`,
          answerNum: aTotCoef * Math.PI,
          answerRaw: ansRaw,
          formulasUsed: [
            { name: 'Cono formado por un semicírculo', tex: 'r = \\frac{180^\\circ}{360^\\circ}g = \\frac{g}{2}', note: 'Como el arco es medio círculo ($180^\\circ$), resulta $g = 2r$ (cono equilátero).' },
            { name: 'Área total del cono', tex: 'A_T = \\pi r(r + g) = 3\\pi r^2', note: 'Incluye el área lateral ($\\pi r g = 2\\pi r^2$) más la base ($\\pi r^2$).' },
          ],
          steps: [
            { title: 'Hallar el radio $r$ de la base', text: `Al enrollar un semicírculo ($\\theta = 180^\\circ$) de radio $g = ${g}\\text{ cm}$, el radio de la base es la mitad:`, tex: `r = \\frac{180^\\circ}{360^\\circ}\\cdot ${g} = ${r}\\text{ cm}` },
            { title: 'Reconocer el cono equilátero', text: `Como $g = 2r$, su sección axial es un triángulo equilátero y el área lateral vale $2\\pi r^2$.` },
            { title: 'Sumar la base para el área total', text: 'Aplicamos $A_T = \\pi r(r + g)$:', tex: `A_T = \\pi(${r})(${r} + ${g}) = ${ansTex}\\text{ cm}^2` },
          ],
          tip: 'Un semicírculo siempre genera un cono equilátero ($g = 2r$), cuya área total es simplemente $3\\pi r^2$.',
          hint: `r = ${g}/2 = ${r} cm → A_T = π(${r})(${r}+${g}) = ${ansRaw} cm².`,
          ...opt,
        };
      },
    },

    // 10. Esfera: fundición DECO de cuña esférica y secciones paralelas
    {
      tplId: 'pucp_esp_esfera_secciones_fundicion',
      topic: 'Geometría del Espacio',
      levels: ['intermedio', 'avanzado', 'deco'],
      targets: ['fundicion_cuna', 'secciones_paralelas'],
      title: 'Esfera, secciones paralelas y fundición DECO',
      graphKey: 'esfera',
      unit: 'cm³',
      tex: 'V_{\\text{cuña}} = \\frac{\\theta}{360^\\circ}\\cdot\\frac{4}{3}\\pi R^3,\\; R^2 = x^2 + r_1^2 = (x+d)^2 + r_2^2',
      build({ targetId }) {
        if (targetId === 'secciones_paralelas') {
          const baseTuples = [
            { r1: 4, r2: 3, x: 3, d: 1, R: 5 },
            { r1: 8, r2: 6, x: 6, d: 2, R: 10 },
            { r1: 12, r2: 5, x: 5, d: 7, R: 13 },
            { r1: 12, r2: 9, x: 9, d: 3, R: 15 },
            { r1: 24, r2: 20, x: 7, d: 8, R: 25 },
            { r1: 20, r2: 15, x: 15, d: 5, R: 25 },
            { r1: 24, r2: 15, x: 7, d: 13, R: 25 },
          ];
          const t = pickOne(baseTuples);
          const k = t.R <= 15 ? randInt(1, 2) : 1;
          const r1 = t.r1 * k;
          const r2 = t.r2 * k;
          const x = t.x * k;
          const d = t.d * k;
          const R = t.R * k;
          const a1 = r1 * r1;
          const a2 = r2 * r2;
          const areaSup = 4 * R * R;
          const opt = buildSmartOptions({
            correctTex: formatPi(areaSup, 1),
            correctRaw: `${areaSup}π`,
            correctNum: areaSup * Math.PI,
            distractors: [
              { tex: formatPi(R * R, 1), raw: `${R * R}π`, num: R * R * Math.PI },
              { tex: formatPi(2 * R * R, 1), raw: `${2 * R * R}π`, num: 2 * R * R * Math.PI },
              { tex: formatPi(4 * (r1 * r1 + d * d), 1), raw: `${4 * (r1 * r1 + d * d)}π`, num: 4 * (r1 * r1 + d * d) * Math.PI },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Esfera cortada por dos planos paralelos al mismo lado',
            graphKey: 'esfera',
            unit: 'cm²',
            tex: 'R^2 = x^2 + r_1^2 = (x+d)^2 + r_2^2,\\; A = 4\\pi R^2',
            params: { r: R },
            prompt: `Una esfera es cortada por dos planos paralelos situados a un mismo lado del centro y distantes $${d}\\text{ cm}$ entre sí. Si las secciones obtenidas tienen áreas de $${a1}\\pi\\text{ cm}^2$ y $${a2}\\pi\\text{ cm}^2$, halla el área de la superficie esférica.`,
            answerNum: areaSup * Math.PI,
            answerRaw: `${areaSup}π`,
            formulasUsed: [
              { name: 'Relación pitagórica en secciones paralelas de la esfera', tex: 'R^2 = x^2 + r_1^2 = (x + d)^2 + r_2^2', note: 'Donde $R$ es el radio de la esfera, $r_1, r_2$ los radios de las secciones, $x$ la distancia al plano cercano y $d$ la separación entre planos.' },
              { name: 'Área de la superficie esférica', tex: 'A = 4\\pi R^2', note: 'Área total de la esfera de radio $R$.' },
            ],
            steps: [
              { title: 'Hallar los radios de las dos secciones', text: 'Igualando cada área circular con $\\pi r^2$, obtenemos:', tex: `r_1 = \\sqrt{${a1}} = ${r1}\\text{ cm},\\quad r_2 = \\sqrt{${a2}} = ${r2}\\text{ cm}` },
              { title: 'Plantear el sistema con Pitágoras', text: 'Sea $x$ la distancia del centro al plano más cercano (de mayor sección); el otro plano está a distancia $x + ' + d + '$:', tex: `x^2 + ${r1}^2 = (x + ${d})^2 + ${r2}^2 \\implies 2(${d})x = ${a1} - ${a2} - ${d * d} \\implies x = ${x}\\text{ cm}` },
              { title: 'Calcular $R^2$ y el área de la esfera', text: 'Sustituimos $x = ' + x + '$ para hallar $R^2$ y multiplicamos por $4\\pi$:', tex: `R^2 = ${x}^2 + ${r1}^2 = ${R * R} \\implies A = 4\\pi(${R * R}) = ${areaSup}\\pi\\text{ cm}^2` },
            ],
            tip: 'La sección de mayor área siempre está más cerca del centro de la esfera ($x < x+d$). Si estuvieran a lados opuestos del centro, la suma sería $x + y = d$.',
            hint: `r₁=${r1}, r₂=${r2}, x=${x} → R=${R} cm → A = 4πR² = ${areaSup}π cm².`,
            ...opt,
          };
        }

        const combos = [];
        for (const theta of [45, 60, 72, 90, 120, 180]) {
          for (let m = 2; m <= 6; m++) {
            const num = theta * m * m * m;
            if (num % 360 === 0) {
              const N = num / 360;
              if (N >= 4 && N <= 64) {
                for (let r = 2; r <= 4; r++) {
                  combos.push({ theta, m, N, r, R: m * r });
                }
              }
            }
          }
        }
        const { theta, N, r, R } = pickOne(combos);
        const askArea = Math.random() < 0.5;
        if (askArea) {
          const areaCanica = 4 * r * r;
          const opt = buildSmartOptions({
            correctTex: formatPi(areaCanica, 1),
            correctRaw: `${areaCanica}π`,
            correctNum: areaCanica * Math.PI,
            distractors: [
              { tex: formatPi(r * r, 1), raw: `${r * r}π`, num: r * r * Math.PI },
              { tex: formatPi(2 * areaCanica, 1), raw: `${2 * areaCanica}π`, num: 2 * areaCanica * Math.PI },
              { tex: formatPi(4 * (r + 1) * (r + 1), 1), raw: `${4 * (r + 1) * (r + 1)}π`, num: 4 * (r + 1) * (r + 1) * Math.PI },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Fundición de cuña esférica en canicas (DECO)',
            graphKey: 'esfera',
            unit: 'cm²',
            tex: '\\frac{\\theta}{360^\\circ}R^3 = N\\,r^3,\\; A = 4\\pi r^2',
            params: { r: R },
            prompt: `Un taller funde una cuña esférica maciza de bronce de $${R}\\text{ cm}$ de radio y $${theta}^\\circ$ de ángulo diedro para fabricar $${N}$ canicas esféricas iguales sin desperdicio. ¿Cuál es el área superficial exacta de cada canica?`,
            answerNum: areaCanica * Math.PI,
            answerRaw: `${areaCanica}π`,
            formulasUsed: [
              { name: 'Volumen de la cuña esférica', tex: 'V_{\\text{cuña}} = \\frac{\\theta}{360^\\circ}\\cdot\\frac{4}{3}\\pi R^3', note: 'Fracción del volumen de la esfera de radio $R$ correspondiente al ángulo diedro $\\theta$.' },
              { name: 'Conservación del volumen y área esférica', tex: 'V_{\\text{cuña}} = N\\cdot\\frac{4}{3}\\pi r^3,\\quad A = 4\\pi r^2', note: 'Donde $N$ es el número de canicas y $r$ su radio.' },
            ],
            steps: [
              { title: 'Igualar el volumen fundido con el de las canicas', text: `Al no haber desperdicio, el volumen de la cuña iguala al de las $${N}$ canicas de radio $r$:`, tex: `\\frac{${theta}^\\circ}{360^\\circ}\\cdot\\frac{4}{3}\\pi(${R})^3 = ${N}\\cdot\\frac{4}{3}\\pi r^3` },
              { title: 'Cancelar $\\frac{4}{3}\\pi$ y despejar $r$', text: 'Extraemos la raíz cúbica:', tex: `r^3 = \\frac{${theta}\\cdot ${R * R * R}}{360\\cdot ${N}} = ${r * r * r} \\implies r = ${r}\\text{ cm}` },
              { title: 'Calcular el área superficial de cada canica', text: 'Reemplazamos $r = ' + r + '\\text{ cm}$ en $A = 4\\pi r^2$:', tex: `A = 4\\pi(${r})^2 = ${areaCanica}\\pi\\text{ cm}^2` },
            ],
            tip: 'En fundición de sólidos se conserva siempre el volumen, nunca el área superficial.',
            hint: `r³ = (${theta}/360)·${R}³/${N} = ${r * r * r} → r = ${r} cm → A = ${areaCanica}π cm².`,
            ...opt,
          };
        }

        const opt = buildSmartOptions({
          correctTex: String(r),
          correctRaw: String(r),
          correctNum: r,
          distractors: [
            { tex: String(2 * r), raw: String(2 * r), num: 2 * r },
            { tex: String(r + 1), raw: String(r + 1), num: r + 1 },
            { tex: String(r + 3), raw: String(r + 3), num: r + 3 },
            { tex: String(4 * r), raw: String(4 * r), num: 4 * r },
            { tex: String(Math.max(1, r - 1)), raw: String(Math.max(1, r - 1)), num: Math.max(1, r - 1) },
          ],
          unit: 'cm',
        });
        return {
          title: 'Radio de canicas al fundir una cuña esférica (DECO)',
          graphKey: 'esfera',
          unit: 'cm',
          tex: '\\frac{\\theta}{360^\\circ}\\cdot\\frac{4}{3}\\pi R^3 = N\\cdot\\frac{4}{3}\\pi r^3',
          params: { r: R },
          prompt: `Se funde una pieza metálica con forma de cuña esférica de $${R}\\text{ cm}$ de radio y $${theta}^\\circ$ de ángulo diedro para moldear $${N}$ esferas sólidas idénticas. Calcula el radio de cada esfera obtenida.`,
          answerNum: r,
          answerRaw: String(r),
          formulasUsed: [
            { name: 'Volumen de la cuña esférica', tex: 'V_{\\text{cuña}} = \\frac{\\theta}{360^\\circ}\\cdot\\frac{4}{3}\\pi R^3', note: 'Donde $R$ es el radio de la esfera original y $\\theta$ el ángulo diedro en grados.' },
            { name: 'Conservación del volumen al fundir', tex: 'V_{\\text{cuña}} = N\\cdot\\frac{4}{3}\\pi r^3', note: 'Donde $N$ es la cantidad de esferas nuevas de radio $r$.' },
          ],
          steps: [
            { title: 'Plantear la conservación de volumen', text: `Igualamos el volumen de la cuña esférica con el de las $${N}$ esferas pequeñas:`, tex: `\\frac{${theta}^\\circ}{360^\\circ}\\cdot\\frac{4}{3}\\pi(${R})^3 = ${N}\\cdot\\frac{4}{3}\\pi r^3` },
            { title: 'Simplificar factores comunes', text: 'Cancelamos $\\frac{4}{3}\\pi$ en ambos lados de la ecuación:', tex: `r^3 = \\frac{${theta}\\cdot ${R * R * R}}{360\\cdot ${N}} = ${r * r * r}` },
            { title: 'Extraer la raíz cúbica', text: 'Obtenemos el radio de cada nueva esfera:', tex: `r = \\sqrt[3]{${r * r * r}} = ${r}\\text{ cm}` },
          ],
          tip: 'Simplifica $\\frac{4}{3}\\pi$ antes de multiplicar números grandes; solo necesitas igualar $\\frac{\\theta}{360}R^3 = N r^3$.',
          hint: `r³ = (${theta}/360)·${R}³/${N} = ${r * r * r} → r = ${r} cm.`,
          ...opt,
        };
      },
    },

    // 11. Prisma triangular recto con cara lateral cuadrada y punto medio M
    {
      tplId: 'pucp_esp_prisma_recto_punto_m',
      topic: 'Geometría del Espacio',
      levels: ['intermedio', 'avanzado'],
      targets: ['main'],
      title: 'Prisma triangular recto y punto medio lateral',
      graphKey: 'prisma',
      unit: 'cm³',
      tex: 'AM = \\frac{L\\sqrt{5}}{2},\\; V = \\frac{AB\\cdot AC\\cdot L}{2}',
      build({ level }) {
        const [ab0, ac0, l0] = pickOne([
          [3, 4, 5],
          [5, 12, 13],
          [8, 15, 17],
          [7, 24, 25],
          [20, 21, 29],
        ]);
        const k = pickOne([2, 4, 6, 8]);
        const swap = Math.random() < 0.5;
        const catDado = (swap ? ac0 : ab0) * k;
        const catOtro = (swap ? ab0 : ac0) * k;
        const dadoName = swap ? 'AC' : 'AB';
        const otroName = swap ? 'AB' : 'AC';
        const L = l0 * k;
        const halfL = L / 2;
        const amTex = `${halfL}\\sqrt{5}`;
        const vol = (catDado * catOtro * L) / 2;
        const opt = buildSmartOptions({
          correctTex: String(vol),
          correctRaw: String(vol),
          correctNum: vol,
          distractors: [
            { tex: String(catDado * catOtro * L), raw: String(catDado * catOtro * L), num: catDado * catOtro * L },
            { tex: String(Math.round(vol / 2)), raw: String(Math.round(vol / 2)), num: Math.round(vol / 2) },
            { tex: String(vol + L * L), raw: String(vol + L * L), num: vol + L * L },
          ],
          unit: 'cm³',
        });
        return {
          title: 'Prisma triangular recto con cara cuadrada y punto medio',
          graphKey: 'prisma',
          unit: 'cm³',
          tex: 'AM = \\frac{L\\sqrt{5}}{2},\\; V = \\frac{AB\\cdot AC\\cdot L}{2}',
          params: { n: 3, a: L, h: L },
          ...(level !== 'deco' ? { diagram: { type: 'esp_prisma_punto_m', data: { h: `${L} cm`, D: `${halfL}√5 cm`, ab: `${catDado} cm` } } } : {}),
          prompt: `En un prisma triangular recto $ABC\\text{-}DEF$ ($m\\angle BAC = 90^\\circ$), la cara lateral $EBCF$ es un cuadrado de lado $L$ y $M$ es punto medio de $EF$. Si $${dadoName} = ${catDado}\\text{ cm}$ y $AM = ${amTex}\\text{ cm}$, calcula el volumen del prisma.`,
          answerNum: vol,
          answerRaw: String(vol),
          formulasUsed: [
            { name: 'Mediana relativa a la hipotenusa', tex: 'AM\' = \\frac{BC}{2} = \\frac{L}{2}', note: 'En el triángulo rectángulo $ABC$ (recto en $A$), la mediana al punto medio $M\'$ de la hipotenusa $BC = L$ mide la mitad.' },
            { name: 'Teorema de Pitágoras en el espacio y volumen del prisma', tex: 'AM^2 = \\left(\\frac{L}{2}\\right)^2 + L^2,\\quad V = \\frac{AB\\cdot AC}{2}\\cdot L', note: 'Donde $L$ es tanto la hipotenusa de la base como la altura del prisma.' },
          ],
          steps: [
            { title: 'Trazar el triángulo rectángulo auxiliar $AM\'M$', text: 'Proyectamos $M$ sobre la base en el punto medio $M\'$ de $BC$. Como $\\triangle ABC$ es rectángulo en $A$ e hipotenusa $BC = L$, la mediana mide $AM\' = \\frac{L}{2}$ y la arista lateral mide $MM\' = L$.' },
            { title: 'Hallar el lado $L$ por Pitágoras', text: 'Aplicamos Pitágoras en el triángulo rectángulo $\\triangle AM\'M$ (recto en $M\'$):', tex: `AM = \\sqrt{\\left(\\frac{L}{2}\\right)^2 + L^2} = \\frac{L\\sqrt{5}}{2} = ${amTex} \\implies L = ${L}\\text{ cm}` },
            { title: 'Hallar el otro cateto de la base', text: `En $\\triangle ABC$ conocemos la hipotenusa $BC = ${L}\\text{ cm}$ y el cateto $${dadoName} = ${catDado}\\text{ cm}$:`, tex: `${otroName} = \\sqrt{${L}^2 - ${catDado}^2} = ${catOtro}\\text{ cm}` },
            { title: 'Calcular el volumen del prisma', text: 'Multiplicamos el área de la base triangular rectángula por la altura $L$:', tex: `V = \\frac{${catDado}\\cdot${catOtro}}{2}\\cdot ${L} = ${vol}\\text{ cm}^3` },
          ],
          tip: 'Cuando una cara lateral es un cuadrado de lado $L$, la altura del prisma y la arista básica compartida miden lo mismo ($L$).',
          hint: `AM = L√5/2 → L = ${L}, ${otroName} = ${catOtro} cm → V = (${catDado}·${catOtro}/2)·${L} = ${vol} cm³.`,
          ...opt,
        };
      },
    },

    // 12. Pirámide cuadrangular regular con perpendicular a la apotema
    {
      tplId: 'pucp_esp_piramide_ap_perp',
      topic: 'Geometría del Espacio',
      levels: ['intermedio', 'avanzado'],
      targets: ['main'],
      title: 'Pirámide regular y proyección sobre la apotema',
      graphKey: 'piramide',
      unit: 'cm²',
      tex: 'A_L = 4(m+n)\\sqrt{n(m+n)}',
      build({ level }) {
        const [m0, n0, sqRoot] = pickOne([
          [3, 1, 2],
          [8, 1, 3],
          [15, 1, 4],
          [5, 4, 6],
          [12, 4, 8],
          [21, 4, 10],
          [7, 9, 12],
          [16, 9, 15],
          [9, 16, 20],
        ]);
        const k = randInt(1, 4);
        const m = m0 * k;
        const n = n0 * k;
        const ap = m + n;
        const halfA = sqRoot * k;
        const a = 2 * halfA;
        const aLat = 4 * ap * halfA;
        const hApprox = Math.max(2, Math.round(Math.sqrt(Math.max(1, ap * ap - halfA * halfA))));
        const opt = buildSmartOptions({
          correctTex: String(aLat),
          correctRaw: String(aLat),
          correctNum: aLat,
          distractors: [
            { tex: String(2 * ap * halfA), raw: String(2 * ap * halfA), num: 2 * ap * halfA },
            { tex: String(aLat + a * a), raw: String(aLat + a * a), num: aLat + a * a },
            { tex: String(4 * m * halfA), raw: String(4 * m * halfA), num: 4 * m * halfA },
          ],
          unit: 'cm²',
        });
        return {
          title: 'Área lateral de pirámide desde proyección en apotema',
          graphKey: 'piramide',
          unit: 'cm²',
          tex: '\\left(\\frac{a}{2}\\right)^2 = n(m+n),\\; A_L = 2a(m+n)',
          params: { n: 4, a, h: hApprox },
          ...(level !== 'deco' ? { diagram: { type: 'esp_piramide_apotema_perp', data: { a: 'a', h: 'VO', ap: `${m}+${n}` } } } : {}),
          prompt: `En la pirámide cuadrangular regular mostrada de altura $VO$, la perpendicular trazada desde el centro $O$ de la base hacia la apotema de una cara lateral la divide en dos segmentos de longitudes $m = ${m}\\text{ cm}$ (desde el vértice $V$) y $n = ${n}\\text{ cm}$ (hacia la arista básica). Calcula el área lateral de la pirámide.`,
          answerNum: aLat,
          answerRaw: String(aLat),
          formulasUsed: [
            { name: 'Relación métrica del cateto en triángulo rectángulo', tex: 'OH^2 = n\\cdot VH \\implies \\left(\\frac{a}{2}\\right)^2 = n(m+n)', note: 'En $\\triangle VOH$ (recto en $O$), el cateto $OH = a/2$ es media proporcional entre su proyección $n$ y la hipotenusa $VH = m+n$.' },
            { name: 'Área lateral de la pirámide cuadrangular regular', tex: 'A_L = p_{\\text{base}}\\cdot ap = 2a\\cdot ap', note: 'Donde $p_{\\text{base}} = 2a$ es el semiperímetro de la base cuadrada y $ap = m+n$.' },
          ],
          steps: [
            { title: 'Identificar la apotema total de la pirámide', text: `La apotema $VH$ de la cara lateral es la suma de los dos segmentos:`, tex: `ap = m + n = ${m} + ${n} = ${ap}\\text{ cm}` },
            { title: 'Aplicar relaciones métricas en $\\triangle VOH$', text: 'En el triángulo rectángulo $VOH$, la apotema de la base es $OH = \\frac{a}{2}$ y su proyección sobre la hipotenusa $VH$ es $n = ' + n + '\\text{ cm}$:', tex: `\\left(\\frac{a}{2}\\right)^2 = ${n}(${m} + ${n}) = ${halfA * halfA} \\implies \\frac{a}{2} = ${halfA}\\text{ cm} \\implies a = ${a}\\text{ cm}` },
            { title: 'Calcular el área lateral de la pirámide', text: 'Multiplicamos el semiperímetro de la base ($2a$) por la apotema ($ap$):', tex: `A_L = 2a\\cdot ap = 2(${a})(${ap}) = ${aLat}\\text{ cm}^2` },
          ],
          tip: 'En $\\triangle VOH$, la proyección de $OH$ sobre $VH$ es el segmento adyacente a la arista básica ($n$), no el adyacente al vértice ($m$).',
          hint: `a/2 = √(${n}·${ap}) = ${halfA} → a = ${a} cm → A_L = 2(${a})(${ap}) = ${aLat} cm².`,
          ...opt,
        };
      },
    },

    // 13. Pirámide triangular regular inscrita en semiesfera
    {
      tplId: 'pucp_esp_piramide_semiesfera',
      topic: 'Geometría del Espacio',
      levels: ['intermedio', 'avanzado'],
      targets: ['main'],
      title: 'Pirámide triangular regular inscrita en semiesfera',
      graphKey: 'piramide',
      unit: 'cm³',
      tex: 'V = \\frac{R^3\\sqrt{3}}{4}',
      build({ level }) {
        if (Math.random() < 0.4) {
          const k = randInt(1, 10);
          const R = 2 * k;
          const coef = 2 * k * k * k;
          const volTex = `${coef}\\sqrt{3}`;
          const opt = buildSmartOptions({
            correctTex: String(R),
            correctRaw: String(R),
            correctNum: R,
            distractors: [
              { tex: String(2 * R), raw: String(2 * R), num: 2 * R },
              { tex: String(k), raw: String(k), num: k },
              { tex: String(R + 2), raw: String(R + 2), num: R + 2 },
            ],
            unit: 'cm',
          });
          return {
            title: 'Radio de semiesfera con pirámide triangular inscrita',
            graphKey: 'piramide',
            unit: 'cm',
            tex: 'V = \\frac{R^3\\sqrt{3}}{4}',
            params: { n: 3, a: Math.max(2, Math.round(R * Math.sqrt(3))), h: R },
            ...(level !== 'deco' ? { diagram: { type: 'esp_piramide_semiesfera', data: { r: 'h = R', R: 'R' } } } : {}),
            prompt: `Una pirámide triangular regular $V\\text{-}ABC$ está inscrita en una semiesfera de radio $R$ (con base equilátera $\\triangle ABC$ en el círculo máximo y vértice $V$ en el polo). Si el volumen de la pirámide es $${volTex}\\text{ cm}^3$, halla el radio $R$ de la semiesfera.`,
            answerNum: R,
            answerRaw: String(R),
            formulasUsed: [
              { name: 'Triángulo equilátero inscrito en circunferencia', tex: 'l = R\\sqrt{3},\\quad A_B = \\frac{l^2\\sqrt{3}}{4} = \\frac{3R^2\\sqrt{3}}{4}', note: 'Donde $R$ es el radio del círculo máximo de la semiesfera y $l$ el lado de la base equilátera.' },
              { name: 'Volumen de la pirámide inscrita', tex: 'V = \\frac{1}{3}A_B\\cdot h = \\frac{R^3\\sqrt{3}}{4}', note: 'Como el vértice $V$ está en el polo, la altura coincide con el radio ($h = R$).' },
            ],
            steps: [
              { title: 'Expresar la base y la altura en función de $R$', text: 'El triángulo equilátero $\\triangle ABC$ inscrito en la circunferencia máxima de radio $R$ tiene lado $l = R\\sqrt{3}$, por lo que su área es $A_B = \\frac{3R^2\\sqrt{3}}{4}$, y la altura de la pirámide es $h = R$.' },
              { title: 'Plantear la fórmula del volumen', text: 'Sustituimos $A_B$ y $h = R$ en $V = \\frac{1}{3}A_B\\cdot h$:', tex: `V = \\frac{1}{3}\\left(\\frac{3R^2\\sqrt{3}}{4}\\right)R = \\frac{R^3\\sqrt{3}}{4}` },
              { title: 'Despejar el radio $R$', text: `Igualamos con el volumen dado ($${volTex}\\text{ cm}^3$) y extraemos la raíz cúbica:`, tex: `\\frac{R^3\\sqrt{3}}{4} = ${volTex} \\implies R^3 = ${R * R * R} \\implies R = ${R}\\text{ cm}` },
            ],
            tip: 'En una semiesfera, todo vértice situado en el polo superior está a distancia $R$ del plano ecuatorial, así que la altura es directamente $h = R$.',
            hint: `V = R³√3/4 = ${coef}√3 → R³ = ${R * R * R} → R = ${R} cm.`,
            ...opt,
          };
        }

        const R = randInt(2, 24);
        const r3 = R * R * R;
        const g = gcd(r3, 4);
        const nFrac = r3 / g;
        const dFrac = 4 / g;
        const ansTex = dFrac === 1 ? `${nFrac}\\sqrt{3}` : `\\frac{${nFrac}\\sqrt{3}}{${dFrac}}`;
        const ansRaw = dFrac === 1 ? `${nFrac}√3` : `${nFrac}√3/${dFrac}`;
        const ansNum = (r3 * Math.sqrt(3)) / 4;
        const opt = buildSmartOptions({
          correctTex: ansTex,
          correctRaw: ansRaw,
          correctNum: ansNum,
          distractors: [
            { tex: `${r3}\\sqrt{3}`, raw: `${r3}√3`, num: r3 * Math.sqrt(3) },
            { tex: formatFrac(r3, 2) + '\\sqrt{3}', raw: `${formatFracRaw(r3, 2)}√3`, num: (r3 * Math.sqrt(3)) / 2 },
            { tex: dFrac === 1 ? `${nFrac}\\sqrt{2}` : `\\frac{${nFrac}\\sqrt{2}}{${dFrac}}`, raw: dFrac === 1 ? `${nFrac}√2` : `${nFrac}√2/${dFrac}`, num: (r3 * Math.sqrt(2)) / 4 },
          ],
          unit: 'cm³',
        });
        return {
          title: 'Pirámide triangular regular en una semiesfera',
          graphKey: 'piramide',
          unit: 'cm³',
          tex: 'l = R\\sqrt{3},\\; h = R,\\; V = \\frac{R^3\\sqrt{3}}{4}',
          params: { n: 3, a: Math.max(2, Math.round(R * Math.sqrt(3))), h: R },
          ...(level !== 'deco' ? { diagram: { type: 'esp_piramide_semiesfera', data: { r: 'h = R', R: `${R} cm` } } } : {}),
          prompt: `En la figura, una pirámide triangular regular $V\\text{-}ABC$ está inscrita en una semiesfera de radio $R = ${R}\\text{ cm}$, de modo que su base equilátera $\\triangle ABC$ está inscrita en el círculo máximo y su vértice $V$ coincide con el polo de la semiesfera. Calcula el volumen exacto de la pirámide.`,
          answerNum: ansNum,
          answerRaw: ansRaw,
          formulasUsed: [
            { name: 'Triángulo equilátero inscrito', tex: 'l = R\\sqrt{3},\\quad A_B = \\frac{3R^2\\sqrt{3}}{4}', note: 'Donde $R$ es el radio de la semiesfera y $l$ el lado de la base triangular.' },
            { name: 'Volumen de la pirámide', tex: 'V = \\frac{1}{3}A_B\\cdot h', note: 'Con altura $h = R$ (radio vertical al polo).' },
          ],
          steps: [
            { title: 'Calcular el área de la base equilátera', text: `El lado del triángulo equilátero inscrito en la circunferencia de radio $R = ${R}\\text{ cm}$ es $l = R\\sqrt{3}$:`, tex: `A_B = \\frac{(R\\sqrt{3})^2\\sqrt{3}}{4} = \\frac{3(${R})^2\\sqrt{3}}{4}` },
            { title: 'Identificar la altura $h$ de la pirámide', text: `Como $V$ coincide con el polo de la semiesfera, la altura perpendicular a la base es $h = R = ${R}\\text{ cm}$.` },
            { title: 'Calcular el volumen exacto', text: 'Multiplicamos un tercio del área de la base por $h$:', tex: `V = \\frac{1}{3}\\left(\\frac{3(${R})^2\\sqrt{3}}{4}\\right)(${R}) = \\frac{${R}^3\\sqrt{3}}{4} = ${ansTex}\\text{ cm}^3` },
          ],
          tip: 'El $3$ del área de la base ($\\frac{3R^2\\sqrt{3}}{4}$) se cancela con el $\\frac{1}{3}$ del volumen de la pirámide, dejando $\\frac{R^3\\sqrt{3}}{4}$.',
          hint: `A_B = 3R²√3/4 y h = R → V = R³√3/4 = ${ansRaw} cm³.`,
          ...opt,
        };
      },
    },

    // ==================== PLANTILLA DECO: SEGMENTOS Y ÁNGULOS ====================
    {
      tplId: 'pucp_deco_avenida_calles',
      topic: 'Segmentos y Ángulos',
      levels: ['deco'],
      targets: ['avenida_paradas', 'calles_paralelas_desvio'],
      title: 'Avenida rectilínea y desvío urbano (DECO)',
      graphKey: 'angulos',
      unit: 'm',
      tex: 'MN = \\frac{AD + BC}{2}',
      build({ targetId }) {
        if (targetId === 'calles_paralelas_desvio') {
          const p = randInt(2, 4);
          const q = randInt(2, 4);
          const r = randInt(1, p + q - 1);
          const maxCoef = Math.max(p, q, r, p + q - r);
          const x = randInt(10, Math.floor(85 / maxCoef));
          const theta = (p + q - r) * x;
          const askObtuse = Math.random() < 0.5;
          const targetAngle = askObtuse ? 180 - r * x : x;
          const opt = buildSmartOptions({
            correctTex: String(targetAngle),
            correctRaw: String(targetAngle),
            correctNum: targetAngle,
            distractors: [
              askObtuse ? r * x : theta,
              askObtuse ? 180 - p * x : x + 4,
              Math.max(5, targetAngle - 6),
              Math.round(theta / (p + q)),
            ],
            unit: '°',
          });
          return {
            title: 'Desvío peatonal entre avenidas paralelas (DECO)',
            unit: '°',
            params: { angle: p * x, beta: q * x },
            prompt: `Dos avenidas rectilíneas paralelas están conectadas por una ciclovía quebrada en tres tramos. Los ángulos agudos que forma la ciclovía hacia el este miden $${p}x$ y $${q}x$, mientras que los orientados hacia el oeste miden $${r === 1 ? 'x' : r + 'x'}$ y $${theta}^\\circ$. ${askObtuse ? 'Calcula la medida del ángulo obtuso suplementario al ángulo de $' + (r === 1 ? 'x' : r + 'x') + '$.' : 'Determina el valor de $x$.'}`,
            answerNum: targetAngle,
            answerRaw: String(targetAngle),
            formulasUsed: [
              { name: 'Regla del serrucho entre paralelas', tex: '\\sum \\alpha_{\\text{este}} = \\sum \\beta_{\\text{oeste}}', note: 'En trayectorias entre avenidas paralelas, la suma de giros hacia un sentido iguala a la del sentido contrario.' },
              ...(askObtuse ? [{ name: 'Ángulos suplementarios', tex: 'S(\\gamma) = 180^\\circ - \\gamma', note: 'El ángulo obtuso adyacente completa $180^\\circ$ con el ángulo agudo.' }] : []),
            ],
            steps: [
              { title: 'Modelar el desvío entre paralelas', text: 'Igualamos la suma de los ángulos agudos hacia el este con los orientados hacia el oeste:', tex: `${p}x + ${q}x = ${r === 1 ? 'x' : r + 'x'} + ${theta}^\\circ` },
              { title: 'Despejar la variable $x$', text: `Agrupamos los términos con $x$ (${p + q}x - ${r}x = ${p + q - r}x):`, tex: `${p + q - r}x = ${theta}^\\circ \\implies x = ${x}^\\circ` },
              { title: 'Responder la pregunta exacta', text: askObtuse ? `Como piden el suplemento obtuso del ángulo de $${r === 1 ? 'x' : r + 'x'} = ${r * x}^\\circ$, restamos de $180^\\circ$:` : `El valor pedido es directamente $x$:`, tex: askObtuse ? `180^\\circ - ${r * x}^\\circ = ${targetAngle}^\\circ` : `x = ${x}^\\circ` },
            ],
            tip: 'En problemas DECO urbanos, traduce "hacia el este / oeste" a izquierda / derecha del serrucho y revisa si preguntan por $x$ o por su suplemento.',
            hint: `(${p}+${q})x = ${r}x + ${theta}° → x = ${x}°${askObtuse ? ` → suplemento = ${targetAngle}°` : ''}.`,
            ...opt,
          };
        }

        const ab = 2 * randInt(12, 45);
        const bc = randInt(15, 50);
        const cd = 2 * randInt(10, 40);
        const ad = ab + bc + cd;
        const mn = ab / 2 + bc + cd / 2;
        const askAd = Math.random() < 0.45;
        const ans = askAd ? ad : mn;
        const opt = buildSmartOptions({
          correctTex: String(ans),
          correctRaw: String(ans),
          correctNum: ans,
          distractors: [
            askAd ? mn : ad,
            askAd ? 2 * mn : Math.round(ad / 2),
            ans + bc,
            Math.max(10, ans - 10),
          ],
          unit: 'm',
        });
        return {
          title: 'Paradas consecutivas en una avenida rectilínea (DECO)',
          unit: 'm',
          params: { angle: 45, beta: 45 },
          prompt: askAd
            ? `En una avenida rectilínea se ubican consecutivamente cuatro paraderos $A$, $B$, $C$ y $D$. Se instalan dos casetas de vigilancia en los puntos medios $M$ de $AB$ y $N$ de $CD$. Si la distancia entre las casetas es $MN = ${mn}\\text{ m}$ y el tramo central mide $BC = ${bc}\\text{ m}$, calcula la longitud total $AD$ entre los paraderos extremos.`
            : `En una avenida rectilínea se encuentran cuatro paraderos consecutivos $A$, $B$, $C$ y $D$ de modo que $AD = ${ad}\\text{ m}$ y $BC = ${bc}\\text{ m}$. Si $M$ y $N$ son los puntos medios de los tramos extremos $AB$ y $CD$, ¿qué distancia separa a $M$ de $N$?`,
          answerNum: ans,
          answerRaw: String(ans),
          formulasUsed: [
            { name: 'Distancia entre puntos medios de segmentos extremos', tex: 'MN = \\frac{AB}{2} + BC + \\frac{CD}{2} = \\frac{AD + BC}{2}', note: 'Donde $M$ y $N$ son puntos medios de $AB$ y $CD$, y $BC$ es el tramo central compartido.' },
          ],
          steps: [
            { title: 'Descomponer el segmento $MN$', text: 'La distancia entre las casetas $M$ y $N$ reúne la segunda mitad de $AB$, todo el tramo central $BC$ y la primera mitad de $CD$:', tex: 'MN = \\frac{AB}{2} + BC + \\frac{CD}{2}' },
            { title: 'Expresar en función de $AD$ y $BC$', text: 'Como $AB + CD = AD - BC$, al sustituir obtenemos la relación directa:', tex: 'MN = \\frac{AD - BC}{2} + BC = \\frac{AD + BC}{2}' },
            {
              title: askAd ? 'Despejar $AD$' : 'Calcular $MN$',
              text: askAd ? 'Reemplazamos $MN$ y $BC$ para hallar la distancia total entre los paraderos extremos:' : 'Sustituimos $AD$ y $BC$ directamente:',
              tex: askAd ? `AD = 2(${mn}) - ${bc} = ${ad}\\text{ m}` : `MN = \\frac{${ad} + ${bc}}{2} = ${mn}\\text{ m}`,
            },
          ],
          tip: 'No intentes adivinar cuánto miden $AB$ y $CD$ por separado: su suma siempre queda determinada por $AD - BC$.',
          hint: `MN = (AD + BC)/2 → ${askAd ? `AD = 2(${mn}) − ${bc} = ${ad} m` : `MN = (${ad}+${bc})/2 = ${mn} m`}.`,
          ...opt,
        };
      },
    },
  ];

  function registerTemplates(list) {
    if (!Array.isArray(list) || !list.length) return;
    list.forEach((tpl) => {
      if (!tpl || typeof tpl !== 'object' || !tpl.tplId || typeof tpl.build !== 'function') return;
      const idx = PROBLEM_TEMPLATES.findIndex((t) => t.tplId === tpl.tplId);
      if (idx >= 0) PROBLEM_TEMPLATES[idx] = tpl;
      else PROBLEM_TEMPLATES.push(tpl);
    });
  }

  GeoApp.problemBank = {
    TOPICS,
    LEVELS,
    ENGINE,
    TEMPLATES: PROBLEM_TEMPLATES,
    pickFreshCombo,
    rememberKey,
    registerTemplates,
    getEligibleTemplates,
    pickNextTemplate,
    resetDeck,
  };
})();
