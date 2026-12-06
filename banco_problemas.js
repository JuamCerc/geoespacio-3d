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
    // ==================== PDF 1A: CAP. 1 ÁNGULOS Y PARALELAS (4 arquetipos) ====================
    {
      tplId: 'pdf1_ang_llano_bisectrices',
      topic: 'Segmentos y Ángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['bisect_extremos', 'solapados_llano'],
      title: 'Ángulos consecutivos, solapados y bisectrices',
      graphKey: 'angulos',
      unit: '°',
      tex: 'm\\angle XOY = \\frac{T + \\beta}{2}',
      build({ level, targetId }) {
        const isDeco = level === 'deco';
        if (targetId === 'solapados_llano') {
          const a = randInt(100, 152);
          const b = randInt(Math.max(100, 198 - a), 156);
          const x = a + b - 180;
          const opt = buildSmartOptions({
            correctTex: String(x),
            correctRaw: String(x),
            correctNum: x,
            distractors: [180 - a, 180 - b, a + b - 90, x + 12],
            unit: '°',
          });
          return {
            title: 'Ángulos consecutivos solapados en un llano',
            unit: '°',
            params: { angle: a, beta: b },
            ...(isDeco ? { diagram: null } : {
              diagram: {
                type: 'pdf1_ang_consec_bisect',
                data: { mode: 'solapados', aVal: a, bVal: b, aocLabel: `${a}°`, bodLabel: `${b}°`, xLabel: 'x' },
              },
            }),
            prompt: `Sobre una recta $AD$ se trazan los rayos $OB$ y $OC$ hacia un mismo semiplano, de modo que $m\\angle AOC = ${a}^\\circ$ y $m\\angle BOD = ${b}^\\circ$. Calcula $x = m\\angle BOC$.`,
            answerNum: x,
            answerRaw: String(x),
            formulasUsed: [
              { name: 'Ángulo llano y solapamiento', tex: 'm\\angle AOC + m\\angle BOD - m\\angle BOC = 180^\\circ', note: 'Al sumar $\\angle AOC$ y $\\angle BOD$, el ángulo central $\\angle BOC$ se cuenta dos veces.' },
            ],
            steps: [
              { title: 'Sumar los ángulos solapados', text: 'Al sumar $m\\angle AOC + m\\angle BOD$ cubrimos todo el ángulo llano ($180^\\circ$) más el tramo repetido $x = m\\angle BOC$:', tex: `${a}^\\circ + ${b}^\\circ = 180^\\circ + x` },
              { title: 'Despejar $x$', text: 'Restamos $180^\\circ$ a la suma de ambos ángulos:', tex: `x = ${a + b}^\\circ - 180^\\circ = ${x}^\\circ` },
              { title: 'Verificar', text: `Comprobamos que $m\\angle AOB = ${a - x}^\\circ$ y $m\\angle COD = ${b - x}^\\circ$ suman junto a $${x}^\\circ$ exactamente $180^\\circ$.` },
            ],
            tip: 'Cuando dos ángulos sobre una recta se superponen, el ángulo central es simplemente la suma menos $180^\\circ$.',
            hint: `x = ${a}° + ${b}° − 180° = ${x}°.`,
            ...opt,
          };
        }

        const totalPool = [120, 130, 140, 150, 160, 170, 180];
        const T = totalPool[randInt(0, totalPool.length - 1)];
        const beta = 2 * randInt(10, Math.floor((T - 40) / 2));
        const x = (T + beta) / 2;
        const rem = T - beta;
        const aob = Math.max(20, Math.round(rem * 0.45 / 2) * 2);
        const cod = rem - aob;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [Math.round(T / 2), Math.round((T - beta) / 2), x + 10, Math.max(15, x - 12)],
          unit: '°',
        });
        return {
          title: 'Ángulos consecutivos y bisectrices extremas',
          unit: '°',
          params: { angle: x, beta },
          ...(isDeco ? { diagram: null } : {
            diagram: {
              type: 'pdf1_ang_consec_bisect',
              data: {
                mode: 'bisect',
                totalDeg: T,
                aobDeg: aob,
                betaDeg: beta,
                codDeg: cod,
                betaLabel: `${beta}°`,
                totalLabel: T < 180 ? `${T}°` : '',
                xLabel: 'x',
              },
            },
          }),
          prompt: `Se tienen los ángulos consecutivos $\\angle AOB$, $\\angle BOC$ y $\\angle COD$ tales que $m\\angle AOD = ${T}^\\circ$ y $m\\angle BOC = ${beta}^\\circ$. Si $OX$ es bisectriz de $\\angle AOB$ y $OY$ es bisectriz de $\\angle COD$, calcula $x = m\\angle XOY$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Ángulo entre bisectrices extremas', tex: 'm\\angle XOY = \\frac{m\\angle AOD + m\\angle BOC}{2}', note: 'Equivale a $\\alpha + \\beta + \\gamma$ donde $2\\alpha + \\beta + 2\\gamma = m\\angle AOD$.' },
          ],
          steps: [
            { title: 'Asignar variables a las bisectrices', text: 'Sean $m\\angle AOX = m\\angle XOB = \\alpha$ y $m\\angle COY = m\\angle YOD = \\gamma$. Del total tenemos:', tex: `2\\alpha + ${beta}^\\circ + 2\\gamma = ${T}^\\circ \\implies \\alpha + \\gamma = ${(T - beta) / 2}^\\circ` },
            { title: 'Sumar para hallar $m\\angle XOY$', text: 'El ángulo pedido reúne $\\alpha$, $\\beta$ y $\\gamma$:', tex: `x = \\alpha + ${beta}^\\circ + \\gamma = ${(T - beta) / 2}^\\circ + ${beta}^\\circ = ${x}^\\circ` },
            { title: 'Atajo directo', text: `También puedes aplicar directamente la semisuma $\\frac{${T}^\\circ + ${beta}^\\circ}{2} = ${x}^\\circ$.` },
          ],
          tip: 'En tres ángulos consecutivos con bisectrices en los extremos, el ángulo entre bisectrices siempre es la semisuma del total más el central.',
          hint: `x = (${T}° + ${beta}°)/2 = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf1_ang_comp_supl',
      topic: 'Segmentos y Ángulos',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['suma_cs', 'dif_cs_mult', 'transf_deco'],
      title: 'Complemento y suplemento de un ángulo',
      graphKey: 'angulos',
      unit: '°',
      tex: 'C(\\alpha) = 90^\\circ - \\alpha,\\; S(\\alpha) = 180^\\circ - \\alpha',
      build({ level, targetId }) {
        if (level === 'deco' || targetId === 'transf_deco') {
          const d = randInt(6, 36);
          const isComp = Math.random() < 0.5;
          const total = isComp ? 90 : 180;
          const half = total / 2;
          const menor = half - d;
          const mayor = half + d;
          const opt = buildSmartOptions({
            correctTex: String(menor),
            correctRaw: String(menor),
            correctNum: menor,
            distractors: [mayor, half, 2 * d, Math.max(4, menor - 6)],
            unit: '°',
          });
          return {
            title: isComp ? 'Calibración de brazos complementarios (DECO)' : 'Reparto de ángulo llano por transferencia (DECO)',
            unit: '°',
            diagram: null,
            params: { angle: menor, beta: mayor },
            prompt: isComp
              ? `Dos paneles solares forman ángulos complementarios con la horizontal. Si del ángulo mayor se transfieren $${d}^\\circ$ al ángulo menor, ambos quedan con la misma inclinación. ¿Cuánto medía inicialmente el ángulo menor?`
              : `Un brazo articulado divide un ángulo llano ($180^\\circ$) en dos giros suplementarios. Si se transfieren $${d}^\\circ$ del giro mayor al menor, ambos giros resultan iguales. Calcula la medida inicial del giro menor.`,
            answerNum: menor,
            answerRaw: String(menor),
            formulasUsed: [
              { name: isComp ? 'Ángulos complementarios' : 'Ángulos suplementarios', tex: isComp ? '\\alpha + \\beta = 90^\\circ' : '\\alpha + \\beta = 180^\\circ', note: 'La transferencia interna conserva la suma total.' },
            ],
            steps: [
              { title: 'Igualar tras la transferencia', text: `Como la suma sigue siendo $${total}^\\circ$, al quedar iguales cada uno mide $${half}^\\circ$.` },
              { title: 'Revertir la transferencia', text: `El ángulo menor recibió $${d}^\\circ$ para llegar a $${half}^\\circ$, luego inicialmente medía:`, tex: `\\alpha_{\\min} = ${half}^\\circ - ${d}^\\circ = ${menor}^\\circ` },
              { title: 'Comprobar', text: `El mayor medía $${mayor}^\\circ$, y $${mayor}^\\circ + ${menor}^\\circ = ${total}^\\circ$.` },
            ],
            tip: 'En problemas DECO de transferencia angular, la suma nunca cambia: halla primero la mitad y luego resta o suma lo transferido.',
            hint: `${half}° − ${d}° = ${menor}°.`,
            ...opt,
          };
        }

        if (targetId === 'dif_cs_mult') {
          const ks = [2, 3, 5, 6, 9, 10, 15];
          const k = ks[randInt(0, ks.length - 1)];
          const alpha = 90 / k;
          const comp = 90 - alpha;
          const askComp = Math.random() < 0.5 && comp > 0;
          const ans = askComp ? comp : alpha;
          const opt = buildSmartOptions({
            correctTex: String(ans),
            correctRaw: String(ans),
            correctNum: ans,
            distractors: [askComp ? alpha : comp, 180 - alpha, 90, ans + 9],
            unit: '°',
          });
          return {
            title: 'Diferencia entre suplemento y complemento',
            unit: '°',
            diagram: null,
            params: { angle: alpha, beta: comp },
            prompt: `La diferencia entre el suplemento y el complemento de un ángulo $\\alpha$ es igual a $${k}\\alpha$. ${askComp ? 'Calcula el complemento de $\\alpha$.' : 'Calcula la medida de $\\alpha$.'}`,
            answerNum: ans,
            answerRaw: String(ans),
            formulasUsed: [
              { name: 'Identidad $S(\\alpha) - C(\\alpha)$', tex: 'S(\\alpha) - C(\\alpha) = (180^\\circ - \\alpha) - (90^\\circ - \\alpha) = 90^\\circ', note: 'Esta diferencia siempre vale $90^\\circ$ para cualquier ángulo agudo.' },
            ],
            steps: [
              { title: 'Simplificar $S(\\alpha) - C(\\alpha)$', text: 'Al restar $(180^\\circ - \\alpha) - (90^\\circ - \\alpha)$, la incógnita $\\alpha$ se cancela y queda $90^\\circ$.' },
              { title: 'Despejar $\\alpha$', text: `Igualamos $90^\\circ$ con $${k}\\alpha$:`, tex: `${k}\\alpha = 90^\\circ \\implies \\alpha = ${alpha}^\\circ` },
              ...(askComp ? [{ title: 'Calcular el complemento', text: 'Restamos de $90^\\circ$:', tex: `C(${alpha}^\\circ) = 90^\\circ - ${alpha}^\\circ = ${comp}^\\circ` }] : [{ title: 'Respuesta', text: `Por tanto, $\\alpha = ${alpha}^\\circ$.` }]),
            ],
            tip: 'Memoriza que $S(\\alpha) - C(\\alpha) = 90^\\circ$ siempre; así resuelves el planteo en un solo paso.',
            hint: `${k}α = 90° → α = ${alpha}°${askComp ? ` → C(α) = ${comp}°` : ''}.`,
            ...opt,
          };
        }

        const alpha = randInt(16, 74);
        const K = 270 - 2 * alpha;
        const askSupp = Math.random() < 0.4;
        const ans = askSupp ? 180 - alpha : alpha;
        const opt = buildSmartOptions({
          correctTex: String(ans),
          correctRaw: String(ans),
          correctNum: ans,
          distractors: [askSupp ? alpha : 180 - alpha, 90 - alpha, Math.round(K / 2), ans + 10],
          unit: '°',
        });
        return {
          title: 'Suma del complemento y suplemento',
          unit: '°',
          diagram: null,
          params: { angle: alpha, beta: 90 - alpha },
          prompt: `La suma del complemento y del suplemento de un ángulo $\\alpha$ es $${K}^\\circ$. ${askSupp ? 'Halla el suplemento de $\\alpha$.' : 'Determina la medida de $\\alpha$.'}`,
          answerNum: ans,
          answerRaw: String(ans),
          formulasUsed: [
            { name: 'Suma $C(\\alpha) + S(\\alpha)$', tex: 'C(\\alpha) + S(\\alpha) = 270^\\circ - 2\\alpha', note: 'Útil para despejar $\\alpha$ rápidamente.' },
          ],
          steps: [
            { title: 'Plantear la suma', text: 'Expresamos el complemento y el suplemento en función de $\\alpha$:', tex: `(90^\\circ - \\alpha) + (180^\\circ - \\alpha) = ${K}^\\circ` },
            { title: 'Despejar $\\alpha$', text: 'Reducimos términos semejantes:', tex: `270^\\circ - 2\\alpha = ${K}^\\circ \\implies 2\\alpha = ${2 * alpha}^\\circ \\implies \\alpha = ${alpha}^\\circ` },
            ...(askSupp ? [{ title: 'Calcular el suplemento', text: 'Restamos $\\alpha$ de $180^\\circ$:', tex: `S(${alpha}^\\circ) = 180^\\circ - ${alpha}^\\circ = ${ans}^\\circ` }] : [{ title: 'Respuesta', text: `El ángulo buscado mide $\\alpha = ${alpha}^\\circ$.` }]),
          ],
          tip: 'Recuerda que $C(\\alpha)+S(\\alpha) = 270^\\circ - 2\\alpha$; despejar $2\\alpha$ evita errores de signo.',
          hint: `270° − 2α = ${K}° → α = ${alpha}°${askSupp ? ` → S(α) = ${ans}°` : ''}.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf1_ang_recta_perp_exacto',
      topic: 'Segmentos y Ángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['oblicua_perp', 'bisectriz_llano'],
      title: 'Rectas secantes, perpendicular y bisectriz en llano',
      graphKey: 'angulos',
      unit: '°',
      tex: 'p\\alpha - q\\alpha = 90^\\circ',
      build({ level, targetId }) {
        const isDeco = level === 'deco';
        if (targetId === 'bisectriz_llano') {
          const beta = 2 * randInt(12, 66);
          const x = beta / 2;
          const aob = 180 - beta;
          const opt = buildSmartOptions({
            correctTex: String(x),
            correctRaw: String(x),
            correctNum: x,
            distractors: [beta, 90 - x, aob / 2, x + 14],
            unit: '°',
          });
          return {
            title: 'Bisectriz en ángulo llano con rayo perpendicular',
            unit: '°',
            params: { angle: x, beta },
            ...(isDeco ? { diagram: null } : {
              diagram: {
                type: 'pdf1_secante_perp',
                data: { mode: 'bisectriz_llano', betaDeg: beta, betaLabel: `${beta}°`, xLabel: 'x' },
              },
            }),
            prompt: `En el ángulo llano $\\angle AOC$ se traza el rayo $OB$ tal que $m\\angle BOC = ${beta}^\\circ$. Luego se traza la bisectriz $OM$ de $\\angle AOB$ y el rayo $ON \\perp OM$ (con $ON$ entre $OM$ y $OC$). Calcula $x = m\\angle NOC$.`,
            answerNum: x,
            answerRaw: String(x),
            formulasUsed: [
              { name: 'Bisectriz y perpendicularidad', tex: 'm\\angle MOB = \\frac{180^\\circ - \\beta}{2},\\quad m\\angle MON = 90^\\circ', note: 'Al restar $m\\angle MOB$ de $90^\\circ$ aparece directamente $\\beta / 2$.' },
            ],
            steps: [
              { title: 'Hallar la mitad de $\\angle AOB$', text: `Como $m\\angle AOB = 180^\\circ - ${beta}^\\circ = ${aob}^\\circ$, su bisectriz $OM$ forma:`, tex: `m\\angle MOB = ${aob / 2}^\\circ` },
              { title: 'Usar la perpendicular $ON \\perp OM$', text: 'Como $m\\angle MON = 90^\\circ$, el ángulo $m\\angle BON$ vale:', tex: `m\\angle BON = 90^\\circ - ${aob / 2}^\\circ = ${beta / 2}^\\circ` },
              { title: 'Calcular $x = m\\angle NOC$', text: `Restamos $m\\angle BON$ de $m\\angle BOC = ${beta}^\\circ$:`, tex: `x = ${beta}^\\circ - ${beta / 2}^\\circ = ${x}^\\circ` },
            ],
            tip: 'Cuando un rayo es perpendicular a la bisectriz de uno de dos ángulos suplementarios, ese rayo resulta ser bisectriz del otro.',
            hint: `x = ${beta}° / 2 = ${x}°.`,
            ...opt,
          };
        }

        const PAIRS = [
          [3, 1], [4, 1], [5, 2], [7, 2], [8, 3], [9, 4],
          [8, 2], [9, 3], [10, 4], [11, 2], [12, 3], [13, 4],
          [14, 5], [15, 6], [16, 7], [13, 3], [14, 4], [15, 5],
          [16, 6], [17, 7], [19, 4], [20, 5],
        ];
        const [p, q] = PAIRS[randInt(0, PAIRS.length - 1)];
        const alpha = 90 / (p - q);
        const qDeg = q * alpha;
        const askPOC = Math.random() < 0.45;
        const x = askPOC ? 90 - qDeg : 180 - qDeg;
        const qTxt = q === 1 ? '\\alpha' : `${q}\\alpha`;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [askPOC ? 180 - qDeg : 90 - qDeg, qDeg, alpha, x + 15],
          unit: '°',
        });
        return {
          title: 'Rectas secantes y rayo perpendicular',
          unit: '°',
          params: { angle: qDeg, beta: 90 },
          ...(isDeco ? { diagram: null } : {
            diagram: {
              type: 'pdf1_secante_perp',
              data: {
                mode: 'oblicua',
                qDeg,
                qLabel: q === 1 ? 'α' : `${q}α`,
                pLabel: `${p}α`,
                target: askPOC ? 'POC' : 'AOBp',
                xLabel: 'x',
              },
            },
          }),
          prompt: `Las rectas $AC$ y $BB'$ se cortan en $O$, y se traza el rayo $OP \\perp BB'$ (ubicado en el mismo semiplano que $B$). Si $m\\angle AOB = ${qTxt}$ y $m\\angle AOP = ${p}\\alpha$, calcula $x = ${askPOC ? 'm\\angle POC' : "m\\angle AOB'"}$ ${askPOC ? '' : '(suplementario a $m\\angle AOB$)'}.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Relación con el ángulo recto', tex: 'm\\angle AOP - m\\angle AOB = 90^\\circ', note: 'El rayo perpendicular $OP$ fija $m\\angle BOP = 90^\\circ$.' },
          ],
          steps: [
            { title: 'Hallar $\\alpha$ usando $OP \\perp OB$', text: 'Como $m\\angle BOP = 90^\\circ$, restamos $m\\angle AOB$ de $m\\angle AOP$:', tex: `${p}\\alpha - ${qTxt} = 90^\\circ \\implies ${p - q}\\alpha = 90^\\circ \\implies \\alpha = ${alpha}^\\circ` },
            { title: 'Calcular $m\\angle AOB$', text: `Reemplazamos $\\alpha = ${alpha}^\\circ$:`, tex: `m\\angle AOB = ${q}(${alpha}^\\circ) = ${qDeg}^\\circ` },
            { title: 'Calcular la incógnita $x$', text: askPOC ? 'En el ángulo llano $AOC$, restamos $m\\angle AOP$ o usamos $90^\\circ - m\\angle AOB$:' : "Por par lineal sobre la recta $BB'$, $x$ es suplementario a $\\angle AOB$:", tex: askPOC ? `x = 90^\\circ - ${qDeg}^\\circ = ${x}^\\circ` : `x = 180^\\circ - ${qDeg}^\\circ = ${x}^\\circ` },
          ],
          tip: 'Identifica primero el ángulo recto ($90^\\circ$) como diferencia entre dos ángulos medidos desde el mismo rayo.',
          hint: `(${p}−${q})α = 90° → α = ${alpha}° → x = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf1_paralelas_exactas',
      topic: 'Segmentos y Ángulos',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['pico_simple', 'serrucho_4seg', 'rayos_proporc', 'calles_deco'],
      title: 'Ángulos entre rectas paralelas',
      graphKey: 'angulos',
      unit: '°',
      tex: '\\sum \\alpha_{\\text{izq}} = \\sum \\beta_{\\text{der}}',
      build({ level, targetId }) {
        const isDeco = level === 'deco';
        if (isDeco || targetId === 'calles_deco') {
          const p = randInt(2, 4);
          const q = randInt(2, 4);
          const r = randInt(1, p + q - 1);
          const maxCoef = Math.max(p, q, r, p + q - r);
          const x = randInt(10, Math.floor(84 / maxCoef));
          const theta = (p + q - r) * x;
          const opt = buildSmartOptions({
            correctTex: String(x),
            correctRaw: String(x),
            correctNum: x,
            distractors: [theta, Math.round(theta / (p + q)), x + 5, Math.max(5, x - 4)],
            unit: '°',
          });
          return {
            title: 'Desvío peatonal entre avenidas paralelas (DECO)',
            unit: '°',
            diagram: null,
            params: { angle: p * x, beta: q * x },
            prompt: `Dos avenidas rectilíneas paralelas están conectadas por una ciclovía quebrada en tres tramos. Los ángulos agudos que forma la ciclovía hacia el este miden $${p}x$ y $${q}x$, mientras que los orientados hacia el oeste miden $${r === 1 ? 'x' : r + 'x'}$ y $${theta}^\\circ$. Determina el valor de $x$.`,
            answerNum: x,
            answerRaw: String(x),
            formulasUsed: [
              { name: 'Regla del serrucho entre paralelas', tex: '\\sum \\alpha_{\\text{este}} = \\sum \\beta_{\\text{oeste}}', note: 'La suma de giros hacia un sentido iguala a la del sentido contrario.' },
            ],
            steps: [
              { title: 'Modelar el serrucho', text: 'Igualamos los ángulos agudos hacia el este con los orientados hacia el oeste:', tex: `${p}x + ${q}x = ${r === 1 ? 'x' : r + 'x'} + ${theta}^\\circ` },
              { title: 'Agrupar y despejar $x$', text: `Reducimos $${p + q}x - ${r}x = ${p + q - r}x$:`, tex: `${p + q - r}x = ${theta}^\\circ \\implies x = ${x}^\\circ` },
              { title: 'Verificar ángulos agudos', text: 'Todos los ángulos del desvío son positivos y menores a $90^\\circ$.' },
            ],
            tip: 'En problemas DECO urbanos, traduce "hacia el este / oeste" a izquierda / derecha de la regla del serrucho.',
            hint: `(${p}+${q}−${r})x = ${theta}° → x = ${x}°.`,
            ...opt,
          };
        }

        if (targetId === 'rayos_proporc') {
          const k = randInt(2, 4);
          const m = randInt(1, k - 1);
          const sumAB = randInt(12, Math.floor(150 / k));
          const alpha = Math.max(6, Math.floor(sumAB * 0.45));
          const beta = sumAB - alpha;
          const M = k * sumAB;
          const xVal = m * sumAB;
          const askRatio = level === 'avanzado' && Math.random() < 0.5;

          if (askRatio) {
            const ans = k + m;
            const opt = buildSmartOptions({
              correctTex: String(ans),
              correctRaw: String(ans),
              correctNum: ans,
              distractors: [k, m, k * m, ans + 1],
              unit: '',
            });
            return {
              title: 'Razón de ángulos proporcionales entre paralelas',
              unit: '',
              params: { angle: xVal, beta: M },
              diagram: {
                type: 'pdf1_par_bisect_ab',
                data: { k, m, alphaDeg: alpha, betaDeg: beta, mLabel: 'y', xLabel: 'x' },
              },
              prompt: `Entre las rectas paralelas $L_1 \\parallel L_2$, los rayos desde $A \\in L_1$ y $B \\in L_2$ dividen a los ángulos en partes proporcionales: arriba $${m}\\alpha$ y $${k - m}\\alpha$, y abajo $${m}\\beta$ y $${k - m}\\beta$. Si los rayos se cortan formando los ángulos $x$ (en $Q$) e $y$ (en $P$), y $z = \\alpha + \\beta$, calcula el valor de $\\frac{x + y}{z}$.`,
              answerNum: ans,
              answerRaw: String(ans),
              formulasUsed: [
                { name: 'Regla del pico en paralelas', tex: `x = ${m}(\\alpha + \\beta),\\quad y = ${k}(\\alpha + \\beta)`, note: 'Cada vértice iguala la suma de los ángulos agudos hacia las paralelas.' },
              ],
              steps: [
                { title: 'Expresar $x$ e $y$ en función de $z = \\alpha + \\beta$', text: 'Aplicando la regla del pico a ambos pares de rayos:', tex: `x = ${m}z,\\quad y = ${k}z` },
                { title: 'Sustituir en la razón pedida', text: 'Sumamos en el numerador y simplificamos $z$:', tex: `\\frac{x + y}{z} = \\frac{${m}z + ${k}z}{z} = ${ans}` },
                { title: 'Resultado adimensional', text: `Al cancelarse $z$, la razón pura es $${ans}$ (sin unidades).` },
              ],
              tip: 'Cuando piden una razón pura entre ángulos, no necesitas conocer $\\alpha$ ni $\\beta$ por separado: expresa todo como múltiplo de $\\alpha + \\beta$.',
              hint: `(x + y)/z = (${m}z + ${k}z)/z = ${ans}.`,
              ...opt,
            };
          }

          const opt = buildSmartOptions({
            correctTex: String(xVal),
            correctRaw: String(xVal),
            correctNum: xVal,
            distractors: [M, sumAB, (k - m) * sumAB, xVal + 10],
            unit: '°',
          });
          return {
            title: 'Rayos proporcionales entre rectas paralelas',
            unit: '°',
            params: { angle: xVal, beta: M },
            diagram: {
              type: 'pdf1_par_bisect_ab',
              data: { k, m, alphaDeg: alpha, betaDeg: beta, mLabel: `${M}°`, xLabel: 'x' },
            },
            prompt: `Entre las rectas paralelas $L_1 \\parallel L_2$, los rayos que parten de $A \\in L_1$ y $B \\in L_2$ forman las particiones indicadas ($${m}\\alpha$, $${k - m}\\alpha$ arriba; $${m}\\beta$, $${k - m}\\beta$ abajo). Si $m\\angle APB = ${M}^\\circ$, calcula $x = m\\angle AQB$.`,
            answerNum: xVal,
            answerRaw: String(xVal),
            formulasUsed: [
              { name: 'Regla del pico proporcional', tex: `m\\angle APB = ${k}(\\alpha + \\beta),\\quad x = ${m}(\\alpha + \\beta)`, note: 'Ambos picos dependen únicamente de la suma $\\alpha + \\beta$.' },
            ],
            steps: [
              { title: 'Hallar $\\alpha + \\beta$ desde el punto $P$', text: 'Por la propiedad del pico para los rayos exteriores:', tex: `${k}(\\alpha + \\beta) = ${M}^\\circ \\implies \\alpha + \\beta = ${sumAB}^\\circ` },
              { title: 'Calcular $x$ en el punto $Q$', text: 'Aplicamos la misma propiedad al pico interior:', tex: `x = ${m}(\\alpha + \\beta) = ${m}(${sumAB}^\\circ) = ${xVal}^\\circ` },
              { title: 'Verificar', text: `Observa que $x$ es exactamente $\\frac{${m}}{${k}}$ de $${M}^\\circ$.` },
            ],
            tip: 'Nunca intentes despejar $\\alpha$ y $\\beta$ por separado: trabaja siempre con el bloque $(\\alpha + \\beta)$.',
            hint: `α + β = ${M}°/${k} = ${sumAB}° → x = ${m}(${sumAB}°) = ${xVal}°.`,
            ...opt,
          };
        }

        if (targetId === 'serrucho_4seg') {
          const a1 = randInt(22, 48);
          const phi1 = randInt(20, 44);
          const b = randInt(20, 48);
          const t1 = a1 + phi1;
          const t2 = phi1 + b;
          const opt = buildSmartOptions({
            correctTex: String(b),
            correctRaw: String(b),
            correctNum: b,
            distractors: [phi1, t2 - a1 + 6, Math.abs(t1 - t2) + 10, b + 8],
            unit: '°',
          });
          return {
            title: 'Poligonal de tres segmentos entre paralelas',
            unit: '°',
            params: { angle: a1, beta: b },
            diagram: {
              type: 'pdf1_par_serrucho',
              data: { a1Deg: a1, phi1Deg: phi1, bDeg: b, l0: `${a1}°`, l1: `${t1}°`, l2: `${t2}°`, l3: 'x' },
            },
            prompt: `En la figura, $L_1 \\parallel L_2$ y una poligonal de tres segmentos forma ángulos agudos alternados de $${a1}^\\circ$, $${t1}^\\circ$, $${t2}^\\circ$ y $x$. Calcula el valor de $x$.`,
            answerNum: b,
            answerRaw: String(b),
            formulasUsed: [
              { name: 'Regla del serrucho', tex: '\\alpha_1 + \\theta_2 = \\theta_1 + x', note: 'Suma de ángulos que apuntan a la izquierda iguala la suma de los que apuntan a la derecha.' },
            ],
            steps: [
              { title: 'Identificar sentidos en la poligonal', text: `Los ángulos que apuntan hacia un lado son $${a1}^\\circ$ y $${t2}^\\circ$; hacia el lado opuesto apuntan $${t1}^\\circ$ y $x$.` },
              { title: 'Aplicar la regla del serrucho', text: 'Igualamos ambas sumas:', tex: `${a1}^\\circ + ${t2}^\\circ = ${t1}^\\circ + x` },
              { title: 'Despejar $x$', text: 'Operamos:', tex: `${a1 + t2}^\\circ = ${t1}^\\circ + x \\implies x = ${b}^\\circ` },
            ],
            tip: 'Alterna mentalmente izquierda-derecha desde $L_1$ hasta $L_2$ para no confundir qué ángulos van en cada lado de la ecuación.',
            hint: `${a1}° + ${t2}° = ${t1}° + x → x = ${b}°.`,
            ...opt,
          };
        }

        const alpha = randInt(22, 64);
        const beta = randInt(22, 64);
        const pico = alpha + beta;
        const askPeak = Math.random() < 0.55;
        const ans = askPeak ? pico : beta;
        const opt = buildSmartOptions({
          correctTex: String(ans),
          correctRaw: String(ans),
          correctNum: ans,
          distractors: [askPeak ? Math.abs(alpha - beta) + 10 : pico, 180 - pico, ans + 8, Math.max(10, ans - 8)],
          unit: '°',
        });
        return {
          title: 'Regla del pico entre rectas paralelas',
          unit: '°',
          params: { angle: alpha, beta },
          diagram: {
            type: 'pdf1_par_pico',
            data: {
              alphaDeg: alpha,
              betaDeg: beta,
              topLabel: `${alpha}°`,
              botLabel: askPeak ? `${beta}°` : 'x',
              midLabel: askPeak ? 'x' : `${pico}°`,
            },
          },
          prompt: askPeak
            ? `Si $L_1 \\parallel L_2$ y los rayos forman ángulos agudos de $${alpha}^\\circ$ con $L_1$ y $${beta}^\\circ$ con $L_2$ apuntando hacia el vértice interior, calcula $x$.`
            : `Si $L_1 \\parallel L_2$, el ángulo interior del pico mide $${pico}^\\circ$ y el ángulo agudo superior con $L_1$ mide $${alpha}^\\circ$, calcula $x$.`,
          answerNum: ans,
          answerRaw: String(ans),
          formulasUsed: [
            { name: 'Teorema del pico', tex: '\\theta_{\\text{pico}} = \\alpha + \\beta', note: 'El ángulo en el vértice central equivale a la suma de los ángulos agudos con las paralelas.' },
          ],
          steps: [
            { title: 'Aplicar la regla del pico', text: 'El ángulo interior formado por los dos segmentos entre paralelas es igual a la suma de los dos ángulos agudos orientados hacia el mismo lado:', tex: askPeak ? `x = ${alpha}^\\circ + ${beta}^\\circ` : `${pico}^\\circ = ${alpha}^\\circ + x` },
            { title: 'Calcular la incógnita', text: 'Efectuamos la operación:', tex: `x = ${ans}^\\circ` },
            { title: 'Verificar', text: `Comprobamos que $${alpha}^\\circ + ${beta}^\\circ = ${pico}^\\circ$.` },
          ],
          tip: 'Verifica siempre que ambos ángulos agudos apunten hacia el mismo lado que abre el vértice central.',
          hint: askPeak ? `x = ${alpha}° + ${beta}° = ${pico}°.` : `x = ${pico}° − ${alpha}° = ${beta}°.`,
          ...opt,
        };
      },
    },

    // ==================== PDF 1A: CAP. 2 TRIÁNGULOS Y LÍNEAS NOTABLES (4 arquetipos) ====================
    {
      tplId: 'pdf1_tri_existencia_perimetro',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['pa_min_perimetro', 'isosceles_unico', 'angulos_algebraicos'],
      title: 'Existencia triangular, perímetro y suma angular',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm',
      tex: '|b - c| < a < b + c',
      build({ level, targetId }) {
        if (targetId === 'isosceles_unico') {
          const a = randInt(5, 18);
          const b = randInt(2 * a, 2 * a + 14);
          const perim = 2 * b + a;
          const opt = buildSmartOptions({
            correctTex: String(perim),
            correctRaw: String(perim),
            correctNum: perim,
            distractors: [2 * a + b, a + b, perim + a, perim - a],
            unit: 'cm',
          });
          return {
            title: level === 'deco' ? 'Estructura triangular isósceles (DECO)' : 'Perímetro único de triángulo isósceles',
            unit: 'cm',
            diagram: null,
            params: { a: b, b: b, c: a },
            prompt: level === 'deco'
              ? `Para armar un soporte triangular isósceles se dispone de varillas de $${a}\\text{ cm}$ y $${b}\\text{ cm}$. Si la estructura debe existir físicamente, ¿cuál es su único perímetro posible?`
              : `Dos lados de un triángulo isósceles miden $${a}\\text{ cm}$ y $${b}\\text{ cm}$. Calcula el único perímetro posible del triángulo.`,
            answerNum: perim,
            answerRaw: String(perim),
            formulasUsed: [
              { name: 'Desigualdad triangular', tex: '|b - c| < a < b + c', note: 'Todo lado debe ser estrictamente menor que la suma de los otros dos.' },
            ],
            steps: [
              { title: `Probar el caso de lados iguales a $${a}$`, text: `Si los lados fueran $${a}, ${a}, ${b}$, tendríamos $${a} + ${a} = ${2 * a} \\le ${b}$, lo cual viola la existencia triangular.` },
              { title: `Probar el caso de lados iguales a $${b}$`, text: `Con lados $${b}, ${b}, ${a}$, se cumple $${b} + ${a} > ${b}$ y $${b} + ${b} > ${a}$, por lo que sí existe.` },
              { title: 'Calcular el perímetro', text: 'Sumamos los tres lados válidos:', tex: `2p = ${b} + ${b} + ${a} = ${perim}\\text{ cm}` },
            ],
            tip: 'En triángulos isósceles con dos medidas dadas, descarta de inmediato el caso donde el doble del lado menor no supera al mayor.',
            hint: `Lados válidos: ${b}, ${b}, ${a} → 2p = ${perim} cm.`,
            ...opt,
          };
        }

        if (targetId === 'angulos_algebraicos') {
          const p1 = randInt(1, 3);
          const p2 = randInt(2, 4);
          const p3 = randInt(2, 5);
          const sumP = p1 + p2 + p3;
          const x = randInt(10, Math.floor(155 / sumP));
          const rem = 180 - sumP * x;
          const c1 = Math.floor(rem / 3);
          const c2 = Math.floor(rem / 3);
          const c3 = rem - c1 - c2;
          const fmt = (p, c) => (p === 1 ? 'x' : `${p}x`) + (c > 0 ? ` + ${c}` : c < 0 ? ` - ${Math.abs(c)}` : '');
          const opt = buildSmartOptions({
            correctTex: String(x),
            correctRaw: String(x),
            correctNum: x,
            distractors: [x + 4, Math.max(4, x - 4), p2 * x + c2, Math.round(180 / sumP)],
            unit: '°',
          });
          return {
            title: 'Suma de ángulos interiores en el triángulo',
            unit: '°',
            diagram: null,
            params: { a: 8, b: 9, c: 10 },
            prompt: `Los ángulos interiores de un triángulo miden $(${fmt(p1, c1)})^\\circ$, $(${fmt(p2, c2)})^\\circ$ y $(${fmt(p3, c3)})^\\circ$. Halla el valor de $x$.`,
            answerNum: x,
            answerRaw: String(x),
            formulasUsed: [
              { name: 'Suma de ángulos interiores', tex: 'm\\angle A + m\\angle B + m\\angle C = 180^\\circ', note: 'Válida para todo triángulo plano.' },
            ],
            steps: [
              { title: 'Sumar e igualar a $180^\\circ$', text: 'Reunimos los tres ángulos:', tex: `(${fmt(p1, c1)}) + (${fmt(p2, c2)}) + (${fmt(p3, c3)}) = 180` },
              { title: 'Reducir términos semejantes', text: 'Sumamos los coeficientes de $x$ y los términos independientes:', tex: `${sumP}x + ${rem} = 180 \\implies ${sumP}x = ${sumP * x}` },
              { title: 'Despejar $x$', text: `Dividimos entre $${sumP}$:`, tex: `x = ${x}^\\circ` },
            ],
            tip: 'Verifica al final que ninguno de los tres ángulos resulte negativo o cero.',
            hint: `${sumP}x + ${rem} = 180 → x = ${x}°.`,
            ...opt,
          };
        }

        const r = randInt(2, 24);
        const aMin = 2 * r + 1;
        const perimMin = 6 * r + 3;
        const opt = buildSmartOptions({
          correctTex: String(perimMin),
          correctRaw: String(perimMin),
          correctNum: perimMin,
          distractors: [6 * r, 3 * r + 3, perimMin + 3, Math.max(6, perimMin - 3)],
          unit: 'cm',
        });
        return {
          title: level === 'deco' ? 'Perímetro mínimo de marco triangular (DECO)' : 'Perímetro mínimo con lados en progresión aritmética',
          unit: 'cm',
          diagram: null,
          params: { a: aMin - r, b: aMin, c: aMin + r },
          prompt: level === 'deco'
            ? `Un carpintero corta tres listones de longitudes enteras en progresión aritmética de razón $${r}\\text{ cm}$ para formar un marco triangular cerrado. ¿Cuál es el mínimo perímetro posible del marco?`
            : `Las longitudes enteras de los lados de un triángulo están en progresión aritmética de razón $${r}\\text{ cm}$. Calcula el mínimo perímetro posible del triángulo.`,
          answerNum: perimMin,
          answerRaw: String(perimMin),
          formulasUsed: [
            { name: 'Existencia en progresión $(a-r, a, a+r)$', tex: '(a - r) + a > a + r \\implies a > 2r', note: 'El menor entero posible para el lado intermedio es $a_{\\min} = 2r + 1$.' },
          ],
          steps: [
            { title: 'Expresar los tres lados', text: `Sean los lados enteros $a - ${r}$, $a$ y $a + ${r}$.` },
            { title: 'Aplicar existencia triangular', text: 'La suma de los dos menores debe superar al mayor:', tex: `(a - ${r}) + a > a + ${r} \\implies a > ${2 * r} \\implies a_{\\min} = ${aMin}` },
            { title: 'Calcular el perímetro mínimo', text: 'El perímetro vale $3a$:', tex: `2p_{\\min} = 3(${aMin}) = ${perimMin}\\text{ cm}` },
          ],
          tip: 'Para lados enteros en progresión aritmética de razón $r$, el perímetro mínimo siempre es $6r + 3$.',
          hint: `a_min = 2(${r}) + 1 = ${aMin} → 2p_min = 3(${aMin}) = ${perimMin} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf1_tri_boomerang_cortes',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['boomerang_exacto', 'cuatro_angulos_cortes'],
      title: 'Propiedad del boomerang y cuatro cortes en triángulo',
      graphKey: 'triangulo_oblicuo',
      unit: '°',
      tex: 'x = \\alpha + \\beta + \\theta',
      build({ level, targetId }) {
        const isDeco = level === 'deco';
        if (targetId === 'cuatro_angulos_cortes') {
          const phi = randInt(38, 86);
          const sum4 = 180 + phi;
          const a = randInt(48, 82);
          const b = randInt(45, 80);
          const c = randInt(42, Math.min(78, sum4 - a - b - 35));
          const x = sum4 - a - b - c;
          const opt = buildSmartOptions({
            correctTex: String(x),
            correctRaw: String(x),
            correctNum: x,
            distractors: [Math.max(15, 180 - a - b), Math.max(15, 360 - a - b - c - phi), x + 10, Math.max(15, x - 10)],
            unit: '°',
          });
          return {
            title: 'Cuatro ángulos por dos secantes en un triángulo',
            unit: '°',
            params: { a: 8, b: 8, c: 7 },
            ...(isDeco ? { diagram: null } : {
              diagram: {
                type: 'pdf1_tri_boomerang_cortes',
                data: {
                  mode: 'cuatro_cortes',
                  phiDeg: phi,
                  phiLabel: `${phi}°`,
                  alphaLabel: `${a}°`,
                  betaLabel: `${b}°`,
                  deltaLabel: `${c}°`,
                  thetaLabel: 'x',
                },
              },
            }),
            prompt: `En el triángulo $ABC$ de la figura, $m\\angle B = ${phi}^\\circ$. Se trazan los segmentos $DE$ y $FG$ cortando a los lados como se muestra, formando ángulos de $${a}^\\circ$, $${b}^\\circ$, $${c}^\\circ$ y $x$. Calcula $x$.`,
            answerNum: x,
            answerRaw: String(x),
            formulasUsed: [
              { name: 'Propiedad de los 4 ángulos en triángulo', tex: '\\alpha + \\beta + \\delta + \\theta = 180^\\circ + \\varphi', note: 'Se deduce sumando los ángulos externos en los dos triángulos pequeños: $(180^\\circ - A)$ y $(180^\\circ - C)$.' },
            ],
            steps: [
              { title: 'Relacionar los triángulos pequeños con $\\angle A$ y $\\angle C$', text: `En $\\triangle ADE$, $${a}^\\circ + ${b}^\\circ = 180^\\circ - m\\angle A$; en $\\triangle CFG$, $${c}^\\circ + x = 180^\\circ - m\\angle C$.` },
              { title: 'Sumar ambas ecuaciones', text: 'Como $m\\angle A + m\\angle C = 180^\\circ - m\\angle B$, obtenemos la identidad:', tex: `${a}^\\circ + ${b}^\\circ + ${c}^\\circ + x = 180^\\circ + ${phi}^\\circ` },
              { title: 'Despejar $x$', text: 'Restamos la suma conocida:', tex: `x = ${sum4}^\\circ - ${a + b + c}^\\circ = ${x}^\\circ` },
            ],
            tip: 'En un triángulo cortado en dos esquinas, la suma de los cuatro ángulos interiores en los cortes es siempre $180^\\circ$ más el tercer vértice.',
            hint: `${a}° + ${b}° + ${c}° + x = 180° + ${phi}° → x = ${x}°.`,
            ...opt,
          };
        }

        const p1 = randInt(1, 3);
        const p2 = randInt(1, 3);
        const p3 = randInt(2, 4);
        const sumP = p1 + p2 + p3;
        const x = randInt(12, Math.floor(148 / sumP));
        const K = sumP * x;
        const b1 = p1 * x;
        const b2 = p2 * x;
        const b3 = p3 * x;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [x + 5, Math.max(5, x - 4), Math.round(K / 3), 180 - K],
          unit: '°',
        });
        return {
          title: 'Propiedad del cuadrilátero cóncavo (boomerang)',
          unit: '°',
          params: { a: 8, b: 8, c: 9 },
          ...(isDeco ? { diagram: null } : {
            diagram: {
              type: 'pdf1_tri_boomerang_cortes',
              data: {
                mode: 'boomerang',
                b1Deg: Math.max(18, Math.min(42, b1)),
                b2Deg: Math.max(18, Math.min(42, b2)),
                b3Deg: Math.max(30, Math.min(82, b3)),
                b1Label: p1 === 1 ? 'x' : `${p1}x`,
                b2Label: p2 === 1 ? 'x' : `${p2}x`,
                b3Label: p3 === 1 ? 'x' : `${p3}x`,
                dLabel: `${K}°`,
              },
            },
          }),
          prompt: `En el cuadrilátero cóncavo $ABCD$ de la figura, las tres puntas agudas miden $${p1 === 1 ? 'x' : p1 + 'x'}$, $${p3}x$ y $${p2 === 1 ? 'x' : p2 + 'x'}$, mientras que el ángulo cóncavo en $D$ mide $${K}^\\circ$. Calcula el valor de $x$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Teorema del boomerang', tex: 'm\\angle ADC = m\\angle A + m\\angle B + m\\angle C', note: 'El ángulo exterior en el vértice entrante iguala a la suma de los tres ángulos interiores agudos.' },
          ],
          steps: [
            { title: 'Aplicar la propiedad del boomerang', text: 'Sumamos las tres puntas e igualamos al ángulo en $D$:', tex: `${p1 === 1 ? 'x' : p1 + 'x'} + ${p3}x + ${p2 === 1 ? 'x' : p2 + 'x'} = ${K}^\\circ` },
            { title: 'Despejar $x$', text: `Reducimos a $${sumP}x = ${K}^\\circ$:`, tex: `x = \\frac{${K}^\\circ}{${sumP}} = ${x}^\\circ` },
            { title: 'Verificar', text: `Las puntas miden $${b1}^\\circ$, $${b3}^\\circ$ y $${b2}^\\circ$, sumando $${K}^\\circ$.` },
          ],
          tip: 'En todo cuadrilátero cóncavo (boomerang), el ángulo entrante siempre es la suma de los otros tres.',
          hint: `${sumP}x = ${K}° → x = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf1_tri_iso_altura_mediana',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['dos_isosceles_pbq', 'altura_mediana_hm'],
      title: 'Dos isósceles internos y altura con mediana',
      graphKey: 'triangulo_oblicuo',
      unit: '°',
      tex: 'm\\angle PBQ = 2\\varphi - 180^\\circ',
      build({ level, targetId }) {
        const isDeco = level === 'deco';
        if (targetId === 'altura_mediana_hm') {
          const ah = randInt(2, 16);
          const hm = randInt(2, 14);
          const hc = ah + 2 * hm;
          const opt = buildSmartOptions({
            correctTex: String(hm),
            correctRaw: String(hm),
            correctNum: hm,
            distractors: [Math.round((ah + hc) / 2), hc - ah, hm + 2, Math.max(1, hm - 1)],
            unit: 'cm',
          });
          return {
            title: 'Distancia entre el pie de la altura y el punto medio',
            unit: 'cm',
            params: { a: ah + hm, b: hm + 6, c: ah + hc },
            ...(isDeco ? { diagram: null } : {
              diagram: {
                type: 'pdf1_tri_iso_altura',
                data: { mode: 'altura_mediana', ah, hc, ahLabel: `${ah} cm`, hcLabel: `${hc} cm`, xLabel: 'x' },
              },
            }),
            prompt: `En un triángulo acutángulo $ABC$, se traza la altura $BH$ y la mediana $BM$ hacia el lado $AC$. Si $AH = ${ah}\\text{ cm}$ y $HC = ${hc}\\text{ cm}$, calcula $x = HM$.`,
            answerNum: hm,
            answerRaw: String(hm),
            formulasUsed: [
              { name: 'Distancia entre altura y mediana', tex: 'HM = \\frac{|HC - AH|}{2}', note: '$M$ es punto medio de $AC$, luego $AM = MC = \\frac{AH + HC}{2}$.' },
            ],
            steps: [
              { title: 'Calcular la longitud total $AC$', text: 'Sumamos ambos segmentos sobre la base:', tex: `AC = ${ah} + ${hc} = ${ah + hc}\\text{ cm}` },
              { title: 'Ubicar el punto medio $M$', text: `Como $BM$ es mediana, $AM = MC = \\frac{${ah + hc}}{2} = ${ah + hm}\\text{ cm}$.` },
              { title: 'Calcular $x = HM$', text: 'Restamos $AH$ de $AM$:', tex: `x = AM - AH = ${ah + hm} - ${ah} = ${hm}\\text{ cm}` },
            ],
            tip: 'La distancia entre el pie de la altura $H$ y el pie de la mediana $M$ siempre es la semidiferencia de las proyecciones $HC$ y $AH$.',
            hint: `HM = (${hc} − ${ah})/2 = ${hm} cm.`,
            ...opt,
          };
        }

        const phi = 2 * randInt(48, 74);
        const x = 2 * phi - 180;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [180 - phi, phi - 90, Math.round(phi / 2), x + 12],
          unit: '°',
        });
        return {
          title: 'Triángulo obtusángulo con dos isósceles internos',
          unit: '°',
          params: { a: 8, b: 8, c: 13 },
          ...(isDeco ? { diagram: null } : {
            diagram: {
              type: 'pdf1_tri_iso_altura',
              data: { mode: 'dos_iso', phiDeg: phi, phiLabel: `${phi}°`, xLabel: 'x' },
            },
          }),
          prompt: `En un triángulo obtusángulo $ABC$ ($m\\angle ABC = ${phi}^\\circ$), se ubican los puntos $P$ y $Q$ sobre $AC$ (en el orden $A-P-Q-C$) tales que $AP = PB$ y $BQ = QC$. Calcula $x = m\\angle PBQ$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Ángulo central con dos isósceles', tex: 'm\\angle PBQ = 2m\\angle B - 180^\\circ', note: 'Se deduce usando $\\alpha + \\gamma = 180^\\circ - m\\angle B$ y $m\\angle B = \\alpha + x + \\gamma$.' },
          ],
          steps: [
            { title: 'Igualar ángulos en los isósceles', text: 'Como $AP = PB$ y $BQ = QC$, tenemos $m\\angle PBA = m\\angle A = \\alpha$ y $m\\angle QBC = m\\angle C = \\gamma$.' },
            { title: 'Usar la suma angular en $\\triangle ABC$', text: 'La suma de $\\alpha$ y $\\gamma$ es:', tex: `\\alpha + \\gamma = 180^\\circ - ${phi}^\\circ = ${180 - phi}^\\circ` },
            { title: 'Despejar $x$ en el vértice $B$', text: `Como $m\\angle ABC = \\alpha + x + \\gamma = ${phi}^\\circ$, restamos:`, tex: `x = ${phi}^\\circ - ${180 - phi}^\\circ = ${x}^\\circ` },
          ],
          tip: 'No necesitas hallar $\\alpha$ ni $\\gamma$ por separado; en $\\triangle ABC$ obtienes su suma $\\alpha + \\gamma$ y la restas de $\\angle B$.',
          hint: `x = 2(${phi}°) − 180° = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf1_tri_bisectrices_notables',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['incentro_directo', 'excentro_secante_pr', 'altura_bisectrices_apb'],
      title: 'Ángulos con bisectrices notables (incentro, excentro y altura)',
      graphKey: 'triangulo_oblicuo',
      unit: '°',
      tex: 'm\\angle AIC = 90^\\circ + \\frac{B}{2}',
      build({ level, targetId }) {
        const isDeco = level === 'deco';
        if (targetId === 'altura_bisectrices_apb') {
          const B = 2 * randInt(14, 42);
          const x = 135 - B / 2;
          const opt = buildSmartOptions({
            correctTex: String(x),
            correctRaw: String(x),
            correctNum: x,
            distractors: [90 + B / 2, 90 - B / 2, 180 - B, x - 12],
            unit: '°',
          });
          return {
            title: 'Ángulo entre bisectrices con altura interior',
            unit: '°',
            params: { a: 8, b: 9, c: 7 },
            ...(isDeco ? { diagram: null } : {
              diagram: {
                type: 'pdf1_tri_bisect_notables',
                data: { mode: 'altura_bisect', phiDeg: B, phiLabel: `${B}°`, xLabel: 'x' },
              },
            }),
            prompt: `En un triángulo acutángulo $ABC$ con $m\\angle B = ${B}^\\circ$, se traza la altura $BH$. Luego se trazan la bisectriz interior de $\\angle BAH$ y la bisectriz interior de $\\angle HBC$, las cuales se cortan en $P$. Calcula $x = m\\angle APB$.`,
            answerNum: x,
            answerRaw: String(x),
            formulasUsed: [
              { name: 'Bisectrices de $\\angle BAH$ y $\\angle HBC$', tex: 'm\\angle APB = 135^\\circ - \\frac{B}{2}', note: 'Se obtiene por ángulos internos en $\\triangle APB$ usando $m\\angle AHB = 90^\\circ$.' },
            ],
            steps: [
              { title: 'Asignar mitades a las bisectrices', text: 'En el triángulo rectángulo $AHB$, $2\\alpha + \\angle ABH = 90^\\circ$. Además, $\\angle ABH + 2\\beta = m\\angle B$.' },
              { title: 'Sumar $m\\angle PAB + m\\angle PBA$', text: 'Sumamos en $\\triangle APB$: $\\alpha + (\\angle ABH + \\beta) = \\frac{90^\\circ + B}{2} = 45^\\circ + \\frac{B}{2}$.' },
              { title: 'Calcular $x = m\\angle APB$', text: 'Restamos de $180^\\circ$:', tex: `x = 180^\\circ - \\left(45^\\circ + ${B / 2}^\\circ\\right) = ${x}^\\circ` },
            ],
            tip: 'Observa que en $\\triangle APB$, el ángulo en $A$ es $\\alpha$ y el ángulo en $B$ es $\\angle ABH + \\beta$; su suma siempre es $45^\\circ + B/2$.',
            hint: `x = 135° − ${B}°/2 = ${x}°.`,
            ...opt,
          };
        }

        if (targetId === 'excentro_secante_pr') {
          const CURATED = [
            { B: 36, p: 2, q: 1 }, { B: 44, p: 1, q: 1 }, { B: 48, p: 2, q: 1 },
            { B: 52, p: 3, q: 1 }, { B: 56, p: 1, q: 1 }, { B: 60, p: 3, q: 2 },
            { B: 64, p: 1, q: 1 }, { B: 68, p: 2, q: 1 }, { B: 72, p: 3, q: 1 },
            { B: 76, p: 2, q: 2 }, { B: 80, p: 3, q: 2 }, { B: 84, p: 2, q: 1 },
            { B: 88, p: 1, q: 1 }, { B: 90, p: 3, q: 2 }, { B: 96, p: 2, q: 1 },
          ];
          const item = CURATED[randInt(0, CURATED.length - 1)];
          const B = item.B;
          const sumPR = 90 + B / 2;
          const sumCoef = item.p + item.q;
          const exactX = sumPR / sumCoef;
          const askDirectSum = !Number.isInteger(exactX);
          const ans = askDirectSum ? sumPR : exactX;
          const opt = buildSmartOptions({
            correctTex: String(ans),
            correctRaw: String(ans),
            correctNum: ans,
            distractors: askDirectSum ? [90 - B / 2, 180 - B, sumPR + 10, sumPR - 10] : [sumPR, ans + 5, Math.max(5, ans - 5), 90 - B / 2],
            unit: '°',
          });
          return {
            title: 'Excentro y segmento secante PR',
            unit: '°',
            params: { a: 7, b: 8, c: 9 },
            ...(isDeco ? { diagram: null } : {
              diagram: {
                type: 'pdf1_tri_bisect_notables',
                data: {
                  mode: 'excentro_pr',
                  phiDeg: B,
                  phiLabel: `${B}°`,
                  pLabel: askDirectSum ? 'αₚ' : (item.p === 1 ? 'x' : `${item.p}x`),
                  rLabel: askDirectSum ? 'βᵣ' : (item.q === 1 ? 'x' : `${item.q}x`),
                },
              },
            }),
            prompt: askDirectSum
              ? `En el triángulo $ABC$ ($m\\angle B = ${B}^\\circ$), las bisectrices exteriores desde $A$ y $C$ se cortan en el excentro $E$. Un segmento $PR$ corta a $AE$ en $P$ y a $CE$ en $R$. Calcula $m\\angle EPR + m\\angle ERP$.`
              : `En el triángulo $ABC$ ($m\\angle B = ${B}^\\circ$), las bisectrices exteriores desde $A$ y $C$ se cortan en el excentro $E$. El segmento $PR$ ($P \\in AE$, $R \\in CE$) forma los ángulos $m\\angle EPR = ${item.p === 1 ? 'x' : item.p + 'x'}$ y $m\\angle ERP = ${item.q === 1 ? 'x' : item.q + 'x'}$. Calcula $x$.`,
            answerNum: ans,
            answerRaw: String(ans),
            formulasUsed: [
              { name: 'Ángulo en el excentro $E$', tex: 'm\\angle AEC = 90^\\circ - \\frac{B}{2}', note: 'En $\\triangle PRE$, la suma de $m\\angle P + m\\angle R$ es $180^\\circ - m\\angle E = 90^\\circ + B/2$.' },
            ],
            steps: [
              { title: 'Hallar el ángulo en el excentro $E$', text: 'Por propiedad del excentro opuesto al vértice $B$:', tex: `m\\angle E = 90^\\circ - ${B / 2}^\\circ = ${90 - B / 2}^\\circ` },
              { title: 'Sumar ángulos en $\\triangle PRE$', text: 'Los otros dos ángulos suman $180^\\circ - m\\angle E$:', tex: `m\\angle P + m\\angle R = 180^\\circ - ${90 - B / 2}^\\circ = ${sumPR}^\\circ` },
              ...(askDirectSum ? [{ title: 'Respuesta', text: `Por tanto, la suma pedida es $${sumPR}^\\circ$.` }] : [{ title: 'Despejar $x$', text: `Igualamos $${sumCoef}x = ${sumPR}^\\circ$:`, tex: `x = \\frac{${sumPR}^\\circ}{${sumCoef}} = ${ans}^\\circ` }]),
            ],
            tip: 'En $\\triangle PRE$, la suma de los ángulos en $P$ y $R$ siempre equivale a $90^\\circ + B/2$, sin importar la inclinación de $PR$.',
            hint: askDirectSum ? `90° + ${B}°/2 = ${sumPR}°.` : `${sumCoef}x = 90° + ${B}°/2 = ${sumPR}° → x = ${ans}°.`,
            ...opt,
          };
        }

        const B = 2 * randInt(16, 58);
        const x = 90 + B / 2;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [90 - B / 2, 180 - B, B + 45, x - 12],
          unit: '°',
        });
        return {
          title: 'Ángulo formado por dos bisectrices interiores (incentro)',
          unit: '°',
          params: { a: 8, b: 8, c: 9 },
          ...(isDeco ? { diagram: null } : {
            diagram: {
              type: 'pdf1_tri_bisect_notables',
              data: { mode: 'incentro', phiDeg: B, phiLabel: `${B}°`, xLabel: 'x' },
            },
          }),
          prompt: `En un triángulo $ABC$, las bisectrices interiores de los ángulos $A$ y $C$ se cortan en el incentro $I$. Si $m\\angle B = ${B}^\\circ$, calcula $x = m\\angle AIC$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Propiedad del incentro', tex: 'm\\angle AIC = 90^\\circ + \\frac{m\\angle B}{2}', note: 'Válida para cualquier triángulo.' },
          ],
          steps: [
            { title: 'Sumar las mitades de $A$ y $C$', text: `Como $A + C = 180^\\circ - ${B}^\\circ = ${180 - B}^\\circ$, sus mitades suman:`, tex: `\\alpha + \\beta = ${90 - B / 2}^\\circ` },
            { title: 'Calcular $x = m\\angle AIC$', text: 'En $\\triangle AIC$, restamos de $180^\\circ$:', tex: `x = 180^\\circ - ${90 - B / 2}^\\circ = ${x}^\\circ` },
            { title: 'Fórmula directa', text: `También directo: $90^\\circ + ${B}^\\circ / 2 = ${x}^\\circ$.` },
          ],
          tip: 'Dos bisectrices interiores forman $90^\\circ + B/2$; dos exteriores forman $90^\\circ - B/2$.',
          hint: `x = 90° + ${B}°/2 = ${x}°.`,
          ...opt,
        };
      },
    },
    // ==================== PDF 1B: CAP. 3 APLICACIÓN DE LA CONGRUENCIA (4 arquetipos) ====================
    {
      tplId: 'pdf1_cong_mediatrices_rect',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['hallar_mn', 'hallar_cateto'],
      title: 'Mediatrices en triángulo rectángulo',
      graphKey: 'triangulo_rect',
      unit: 'cm',
      tex: 'MN = \\sqrt{AM^2 + NC^2}',
      build({ level, targetId }) {
        const isDeco = level === 'deco';
        const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
        const [t0, t1, t2] = TRIPLES[randInt(0, TRIPLES.length - 1)];
        const k = randInt(1, 3);
        const swap = Math.random() < 0.5;
        const a = (swap ? t1 : t0) * k;
        const b = (swap ? t0 : t1) * k;
        const mn = t2 * k;

        if (targetId === 'hallar_cateto') {
          const opt = buildSmartOptions({
            correctTex: String(b),
            correctRaw: String(b),
            correctNum: b,
            distractors: [mn - a, a, mn, b + 3],
            unit: 'cm',
          });
          return {
            title: 'Cateto desde mediatrices en triángulo rectángulo',
            unit: 'cm',
            params: { a: a + 4, b: b + 4, c: mn + 6 },
            ...(isDeco ? { diagram: null } : {
              diagram: {
                type: 'pdf1_cong_med_rect',
                data: { a, b, amLabel: `${a} cm`, ncLabel: 'x', mnLabel: `${mn} cm` },
              },
            }),
            prompt: `En un triángulo rectángulo $ABC$ (recto en $B$), las mediatrices de $AD$ y $DC$ (con $D \\in AC$) cortan a $AB$ en $M$ y a $BC$ en $N$, respectivamente. Si $AM = ${a}\\text{ cm}$ y $MN = ${mn}\\text{ cm}$, calcula $x = NC$.`,
            answerNum: b,
            answerRaw: String(b),
            formulasUsed: [
              { name: 'Teorema de la mediatriz', tex: 'MD = AM,\\quad ND = NC', note: 'Todo punto de la mediatriz equidista de los extremos del segmento.' },
              { name: 'Ángulo recto en $D$ y Pitágoras', tex: 'MN^2 = MD^2 + ND^2 = AM^2 + NC^2', note: 'Como $m\\angle A + m\\angle C = 90^\\circ$, en $D$ se forma $m\\angle MDN = 90^\\circ$.' },
            ],
            steps: [
              { title: 'Trasladar longitudes por mediatriz', text: `Por estar $M$ y $N$ en las mediatrices de $AD$ y $DC$, se cumple $MD = AM = ${a}\\text{ cm}$ y $ND = NC = x$.` },
              { title: 'Probar que $m\\angle MDN = 90^\\circ$', text: 'Como $\\triangle AMD$ y $\\triangle CND$ son isósceles, $m\\angle MDA + m\\angle NDC = m\\angle A + m\\angle C = 90^\\circ$, luego $m\\angle MDN = 90^\\circ$.' },
              { title: 'Aplicar Pitágoras en $\\triangle MDN$', text: 'Despejamos $x$:', tex: `x = \\sqrt{${mn}^2 - ${a}^2} = \\sqrt{${mn * mn - a * a}} = ${b}\\text{ cm}` },
            ],
            tip: 'En un triángulo rectángulo con dos mediatrices hacia la hipotenusa, traslada siempre las distancias al punto $D$ y aplica Pitágoras en $\\triangle MDN$.',
            hint: `NC = √(${mn}² − ${a}²) = ${b} cm.`,
            ...opt,
          };
        }

        const opt = buildSmartOptions({
          correctTex: String(mn),
          correctRaw: String(mn),
          correctNum: mn,
          distractors: [a + b, Math.abs(b - a) + 2, mn + 2, Math.max(2, mn - 2)],
          unit: 'cm',
        });
        return {
          title: 'Segmento entre mediatrices en triángulo rectángulo',
          unit: 'cm',
          params: { a: a + 4, b: b + 4, c: mn + 6 },
          ...(isDeco ? { diagram: null } : {
            diagram: {
              type: 'pdf1_cong_med_rect',
              data: { a, b, amLabel: `${a} cm`, ncLabel: `${b} cm`, mnLabel: 'x' },
            },
          }),
          prompt: `En un triángulo rectángulo $ABC$ (recto en $B$), se ubica $D$ en $AC$ y se trazan las mediatrices de $AD$ y $DC$, las cuales cortan a $AB$ en $M$ y a $BC$ en $N$. Si $AM = ${a}\\text{ cm}$ y $NC = ${b}\\text{ cm}$, calcula $x = MN$.`,
          answerNum: mn,
          answerRaw: String(mn),
          formulasUsed: [
            { name: 'Teorema de la mediatriz', tex: 'MD = AM,\\quad ND = NC', note: 'Cada punto de la mediatriz equidista de los extremos.' },
            { name: 'Teorema de Pitágoras en $\\triangle MDN$', tex: 'MN = \\sqrt{AM^2 + NC^2}', note: 'El ángulo $\\angle MDN$ mide $90^\\circ$ porque $A + C = 90^\\circ$.' },
          ],
          steps: [
            { title: 'Aplicar el teorema de la mediatriz', text: `Obtenemos $MD = AM = ${a}\\text{ cm}$ y $ND = NC = ${b}\\text{ cm}$.` },
            { title: 'Deducir que $m\\angle MDN = 90^\\circ$', text: 'Al ser isósceles $\\triangle AMD$ y $\\triangle CND$, en el vértice $D$ queda $180^\\circ - (m\\angle A + m\\angle C) = 90^\\circ$.' },
            { title: 'Calcular $MN$ por Pitágoras', text: 'En el triángulo rectángulo $MDN$:', tex: `x = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a + b * b}} = ${mn}\\text{ cm}` },
          ],
          tip: 'Memoriza esta configuración clásica PUCP: $MN$ siempre es la hipotenusa de catetos $AM$ y $NC$.',
          hint: `MN = √(${a}² + ${b}²) = ${mn} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf1_cong_base_media_prolong',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['hallar_pq', 'hallar_ac'],
      title: 'Base media oculta por prolongación',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm',
      tex: 'PQ = \\frac{AC}{2} \\cot(\\theta_1)',
      build({ level, targetId }) {
        const isDeco = level === 'deco';
        const CONFIGS = [
          { t1: 37, t2: 53, acMult: 6, pqMult: 4, sqrt3: false },
          { t1: 53, t2: 37, acMult: 8, pqMult: 3, sqrt3: false },
          { t1: 45, t2: 45, acMult: 2, pqMult: 1, sqrt3: false },
          { t1: 30, t2: 60, acMult: 2, pqMult: 1, sqrt3: true },
          { t1: 60, t2: 30, acMult: 6, pqMult: 1, sqrt3: true },
        ];
        const cfg = CONFIGS[randInt(0, CONFIGS.length - 1)];
        const m = randInt(2, 6);
        const ac = cfg.acMult * m;
        const qm = ac / 2;
        const pqNum = cfg.sqrt3 ? cfg.pqMult * m * Math.sqrt(3) : cfg.pqMult * m;
        const pqRaw = cfg.sqrt3 ? `${cfg.pqMult * m}√3` : String(cfg.pqMult * m);
        const pqTex = cfg.sqrt3 ? `${cfg.pqMult * m}\\sqrt{3}` : String(cfg.pqMult * m);

        if (targetId === 'hallar_ac' && !cfg.sqrt3) {
          const opt = buildSmartOptions({
            correctTex: String(ac),
            correctRaw: String(ac),
            correctNum: ac,
            distractors: [qm, cfg.pqMult * m, ac + 4, Math.max(4, ac - 4)],
            unit: 'cm',
          });
          return {
            title: 'Cálculo de la base AC desde base media prolongada',
            unit: 'cm',
            params: { a: ac, b: Math.max(4, qm + 2), c: Math.max(4, pqNum + 2) },
            ...(isDeco ? { diagram: null } : {
              diagram: {
                type: 'pdf1_cong_bm_prolong',
                data: { ac, theta2Deg: cfg.t2, theta1Label: `${cfg.t1}°`, theta2Label: `${cfg.t2}°`, acLabel: 'x', pqLabel: `${pqRaw} cm` },
              },
            }),
            prompt: `En un triángulo $ABC$, se ubica el punto medio $Q$ de $AB$ y se prolonga $CB$ hasta $P$ de modo que $m\\angle BPQ = ${cfg.t1}^\\circ$ y $m\\angle ACB = ${cfg.t2}^\\circ$. Si $PQ = ${pqRaw}\\text{ cm}$, calcula $x = AC$.`,
            answerNum: ac,
            answerRaw: String(ac),
            formulasUsed: [
              { name: 'Teorema de la base media', tex: 'QM \\parallel AC,\\quad QM = \\frac{AC}{2}', note: 'Uniendo $Q$ con el punto medio $M$ de $BC$, se forma el triángulo rectángulo $PQM$.' },
            ],
            steps: [
              { title: 'Trazar la base media $QM$', text: `Ubicamos el punto medio $M$ de $BC$ y trazamos $QM \\parallel AC$. Luego $m\\angle QMC = 180^\\circ - ${cfg.t2}^\\circ$ y $m\\angle PQM = 90^\\circ$.` },
              { title: 'Resolver el triángulo rectángulo notable $PQM$', text: `Con $m\\angle QPM = ${cfg.t1}^\\circ$ y $PQ = ${pqRaw}\\text{ cm}$, hallamos $QM = ${qm}\\text{ cm}$.` },
              { title: 'Duplicar para hallar $AC$', text: 'Por base media, $AC = 2 \\cdot QM$:', tex: `x = 2(${qm}) = ${ac}\\text{ cm}` },
            ],
            tip: 'Siempre que veas un punto medio en $AB$ y una prolongación de $CB$, traza la base media $QM \\parallel AC$ para trasladar el ángulo de $C$ a $M$.',
            hint: `QM = ${qm} cm → AC = 2(${qm}) = ${ac} cm.`,
            ...opt,
          };
        }

        const distractors = cfg.sqrt3
          ? [
              { raw: String(qm), tex: String(qm), num: qm },
              { raw: `${cfg.pqMult * m * 2}√3`, tex: `${cfg.pqMult * m * 2}\\sqrt{3}`, num: pqNum * 2 },
              { raw: `${cfg.pqMult * m + 2}√3`, tex: `${cfg.pqMult * m + 2}\\sqrt{3}`, num: (cfg.pqMult * m + 2) * Math.sqrt(3) },
              { raw: String(ac), tex: String(ac), num: ac },
            ]
          : [qm, ac, cfg.pqMult * m + 3, Math.max(2, cfg.pqMult * m - 2)];

        const opt = buildSmartOptions({
          correctTex: pqTex,
          correctRaw: pqRaw,
          correctNum: pqNum,
          distractors,
          unit: 'cm',
        });
        return {
          title: 'Base media oculta y triángulo notable',
          unit: 'cm',
          params: { a: ac, b: Math.max(4, qm + 2), c: Math.max(4, Math.round(pqNum) + 2) },
          ...(isDeco ? { diagram: null } : {
            diagram: {
              type: 'pdf1_cong_bm_prolong',
              data: { ac, theta2Deg: cfg.t2, theta1Label: `${cfg.t1}°`, theta2Label: `${cfg.t2}°`, acLabel: `${ac} cm`, pqLabel: 'x' },
            },
          }),
          prompt: `En un triángulo $ABC$ donde $AC = ${ac}\\text{ cm}$ y $m\\angle ACB = ${cfg.t2}^\\circ$, se ubica el punto medio $Q$ de $AB$ y se prolonga $CB$ hasta $P$ tal que $m\\angle BPQ = ${cfg.t1}^\\circ$. Calcula $x = PQ$.`,
          answerNum: pqNum,
          answerRaw: pqRaw,
          formulasUsed: [
            { name: 'Base media $QM$', tex: 'QM = \\frac{AC}{2},\\quad QM \\parallel AC', note: 'Al trazar $QM$ ($M$ punto medio de $BC$), aparece un ángulo de $90^\\circ$ en $Q$ o $M$.' },
          ],
          steps: [
            { title: 'Trazar la base media $QM$', text: `Sea $M$ el punto medio de $BC$; entonces $QM \\parallel AC$ y $QM = \\frac{${ac}}{2} = ${qm}\\text{ cm}$.` },
            { title: 'Formar el triángulo rectángulo $PQM$', text: `Por correspondientes, $m\\angle QMB = ${cfg.t2}^\\circ$. Como $m\\angle P = ${cfg.t1}^\\circ$ y $${cfg.t1}^\\circ + ${cfg.t2}^\\circ = 90^\\circ$, se tiene $m\\angle PQM = 90^\\circ$.` },
            { title: 'Calcular $PQ$ por razón notable', text: `En $\\triangle PQM$ rectángulo en $Q$, con cateto $QM = ${qm}\\text{ cm}$:`, tex: `x = ${qm} \\cot(${cfg.t1}^\\circ) = ${pqTex}\\text{ cm}` },
          ],
          tip: 'Si dos ángulos suman $90^\\circ$, al trasladar uno mediante una paralela (base media) aparecerá automáticamente un triángulo rectángulo.',
          hint: `QM = ${qm} cm → PQ = ${pqRaw} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf1_cong_bisectriz_2alpha',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['bisect_perp_bm', 'altura_2alpha'],
      title: 'Bisectriz perpendicular y triángulo con ángulos 2α y α',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm',
      tex: 'PM = \\frac{AC - AB}{2}',
      build({ level, targetId }) {
        const isDeco = level === 'deco';
        if (targetId === 'altura_2alpha') {
          const a = randInt(2, 10);
          const cMin = Math.ceil(2.4 * a);
          const cMax = Math.floor(7.5 * a);
          const c = randInt(cMin, cMax);
          const ab = c - a;
          const opt = buildSmartOptions({
            correctTex: String(ab),
            correctRaw: String(ab),
            correctNum: ab,
            distractors: [c + a, Math.round(c / 2), ab + 2, Math.max(2, ab - 2)],
            unit: 'cm',
          });
          return {
            title: 'Altura y relación angular 2α y α',
            unit: 'cm',
            params: { a: ab, b: c, c: a + c },
            ...(isDeco ? { diagram: null } : {
              diagram: {
                type: 'pdf1_cong_bisect_2alpha',
                data: { mode: 'altura_2alpha', ah: a, hc: c, ahLabel: `${a} cm`, hcLabel: `${c} cm`, xLabel: 'x' },
              },
            }),
            prompt: `En un triángulo $ABC$, se cumple $m\\angle A = 2\\alpha$ y $m\\angle C = \\alpha$. Se traza la altura $BH$ tal que $AH = ${a}\\text{ cm}$ y $HC = ${c}\\text{ cm}$. Calcula $x = AB$.`,
            answerNum: ab,
            answerRaw: String(ab),
            formulasUsed: [
              { name: 'Propiedad del triángulo $2\\alpha$ y $\\alpha$ con altura', tex: 'AB = HC - AH', note: 'Al reflejar $A$ respecto a $BH$ hasta $E \\in HC$, $\\triangle ABE$ es isósceles y $\\triangle BEC$ también.' },
            ],
            steps: [
              { title: 'Construir el simétrico $E$ de $A$ respecto a $H$', text: `Ubicamos $E \\in HC$ tal que $HE = AH = ${a}\\text{ cm}$; entonces $BE = AB = x$ y $m\\angle BEA = 2\\alpha$.` },
              { title: 'Usar el ángulo exterior en $\\triangle BEC$', text: 'Como $m\\angle BEA = 2\\alpha$ y $m\\angle C = \\alpha$, resulta $m\\angle EBC = \\alpha$, luego $\\triangle BEC$ es isósceles ($BE = EC$).' },
              { title: 'Calcular $x = AB$', text: `Restamos $HE = ${a}\\text{ cm}$ de $HC = ${c}\\text{ cm}$:`, tex: `x = EC = ${c} - ${a} = ${ab}\\text{ cm}` },
            ],
            tip: 'En un triángulo con ángulos $2\\alpha$ y $\\alpha$ y altura $BH$, siempre se cumple $AB = HC - AH$ por simetría.',
            hint: `x = HC − AH = ${c} − ${a} = ${ab} cm.`,
            ...opt,
          };
        }

        const a = randInt(5, 16);
        const pm = randInt(2, 10);
        const b = a + 2 * pm;
        const opt = buildSmartOptions({
          correctTex: String(pm),
          correctRaw: String(pm),
          correctNum: pm,
          distractors: [b - a, Math.round((a + b) / 2), pm + 2, Math.max(1, pm - 1)],
          unit: 'cm',
        });
        return {
          title: 'Bisectriz perpendicular y base media PM',
          unit: 'cm',
          params: { a, b, c: a + pm },
          ...(isDeco ? { diagram: null } : {
            diagram: {
              type: 'pdf1_cong_bisect_2alpha',
              data: { mode: 'bisect_perp_bm', ab: a, ac: b, abLabel: `${a} cm`, acLabel: `${b} cm`, xLabel: 'x' },
            },
          }),
          prompt: `En un triángulo $ABC$ ($AB = ${a}\\text{ cm}$ y $AC = ${b}\\text{ cm}$), se traza la bisectriz interior de $\\angle A$ y desde $B$ se traza $BP$ perpendicular a dicha bisectriz. Si $M$ es punto medio de $BC$, calcula $x = PM$.`,
          answerNum: pm,
          answerRaw: String(pm),
          formulasUsed: [
            { name: 'Bisectriz + perpendicular + punto medio', tex: 'PM = \\frac{AC - AB}{2}', note: 'Prolongando $BP$ hasta $AC$ en $E$, $P$ es punto medio de $BE$ y $AE = AB$.' },
          ],
          steps: [
            { title: 'Prolongar $BP$ hasta cortar a $AC$ en $E$', text: `Como $AP$ es bisectriz y altura en $\\triangle ABE$, se cumple $AE = AB = ${a}\\text{ cm}$ y $BP = PE$.` },
            { title: 'Calcular $EC$', text: 'Restamos $AE$ de $AC$:', tex: `EC = ${b} - ${a} = ${b - a}\\text{ cm}` },
            { title: 'Aplicar base media en $\\triangle EBC$', text: 'Como $P$ es punto medio de $BE$ y $M$ es punto medio de $BC$:', tex: `x = PM = \\frac{EC}{2} = \\frac{${b - a}}{2} = ${pm}\\text{ cm}` },
          ],
          tip: 'Siempre que una perpendicular desde un vértice caiga sobre una bisectriz, prolóngala hasta el lado opuesto para formar un triángulo isósceles.',
          hint: `PM = (${b} − ${a})/2 = ${pm} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf1_cong_dos_bisect_y_ext',
      topic: 'Triángulos',
      levels: ['intermedio', 'avanzado', 'deco'],
      targets: ['dos_bisect_int_mn', 'bisect_ext_altura_bh', 'soporte_congruencia_deco'],
      title: 'Dos bisectrices perpendiculares, bisectriz exterior y soporte DECO',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm',
      tex: 'MN = \\frac{AB + BC - AC}{2}',
      build({ level, targetId }) {
        if (level === 'deco' || targetId === 'soporte_congruencia_deco') {
          const ab = randInt(8, 22);
          const bc = randInt(10, 26);
          const minAC = Math.abs(bc - ab) + 2;
          const maxAC = ab + bc - 2;
          let ac = randInt(minAC, maxAC);
          if ((ab + bc - ac) % 2 !== 0) ac = ac + 1 <= maxAC ? ac + 1 : ac - 1;
          const mn = (ab + bc - ac) / 2;
          const opt = buildSmartOptions({
            correctTex: String(mn),
            correctRaw: String(mn),
            correctNum: mn,
            distractors: [Math.round(ac / 2), ab + bc - ac, mn + 2, Math.max(1, mn - 1)],
            unit: 'cm',
          });
          return {
            title: 'Tirante metálico entre perpendiculares a bisectrices (DECO)',
            unit: 'cm',
            diagram: null,
            params: { a: ab, b: bc, c: ac },
            prompt: `Una estructura triangular $ABC$ tiene barras de longitudes $AB = ${ab}\\text{ cm}$, $BC = ${bc}\\text{ cm}$ y $AC = ${ac}\\text{ cm}$. Se instalan cables tensores a lo largo de las bisectrices interiores de $\\angle A$ y $\\angle C$, y desde el vértice superior $B$ se fijan dos puntales perpendiculares $BM$ y $BN$ sobre dichos cables. ¿Cuánto mide el tirante $MN$ que une ambos pies?`,
            answerNum: mn,
            answerRaw: String(mn),
            formulasUsed: [
              { name: 'Teorema de las dos bisectrices', tex: 'MN = \\frac{AB + BC - AC}{2}', note: 'Prolongando $BM$ y $BN$ hasta $AC$ se aplica base media.' },
            ],
            steps: [
              { title: 'Prolongar los puntales hasta $AC$', text: `Al prolongar $BM$ hasta $E \\in AC$ y $BN$ hasta $F \\in AC$, obtenemos $AE = AB = ${ab}\\text{ cm}$ y $CF = BC = ${bc}\\text{ cm}$.` },
              { title: 'Hallar el tramo superpuesto $EF$', text: 'Sumando $AE + CF$ y restando $AC$:', tex: `EF = ${ab} + ${bc} - ${ac} = ${ab + bc - ac}\\text{ cm}` },
              { title: 'Aplicar base media en $\\triangle EBF$', text: 'Como $M$ y $N$ son puntos medios de $BE$ y $BF$:', tex: `MN = \\frac{EF}{2} = ${mn}\\text{ cm}` },
            ],
            tip: 'En problemas DECO con dos perpendiculares a bisectrices desde el mismo vértice, el segmento entre pies equivale al semiperímetro menos el lado opuesto: $p - AC$.',
            hint: `MN = (${ab} + ${bc} − ${ac})/2 = ${mn} cm.`,
            ...opt,
          };
        }

        if (targetId === 'bisect_ext_altura_bh') {
          const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
          const [t0, t1, t2] = TRIPLES[randInt(0, TRIPLES.length - 1)];
          const k = randInt(1, 2);
          const swap = Math.random() < 0.5;
          const S = (swap ? t1 : t0) * k;
          const d = (swap ? t0 : t1) * k;
          const hbf = t2 * k;
          const bh = hbf - d;
          const ah = randInt(2, Math.max(2, Math.floor(S / 2)));
          const ab = S - ah;
          const opt = buildSmartOptions({
            correctTex: String(bh),
            correctRaw: String(bh),
            correctNum: bh,
            distractors: [hbf, S, bh + 3, Math.max(2, bh - 2)],
            unit: 'cm',
          });
          return {
            title: 'Bisectriz exterior y altura en triángulo',
            unit: 'cm',
            diagram: null,
            params: { a: ab, b: bh + 2, c: S + d },
            prompt: `En un triángulo $ABC$, se traza la altura $BH$ ($H \\in AC$) y la bisectriz exterior del ángulo en $A$, sobre la cual se traza la perpendicular $BF$ desde $B$ hasta dicha bisectriz. Si $AB = ${ab}\\text{ cm}$, $AH = ${ah}\\text{ cm}$ y $HF = ${d}\\text{ cm}$ (con $F$ alineado perpendicularmente a $BH$ formando $BF = AB + AH$), calcula $BH$.`,
            answerNum: bh,
            answerRaw: String(bh),
            formulasUsed: [
              { name: 'Congruencia por bisectriz exterior', tex: 'BF = AB + AH,\\quad (BH + HF)^2 = BF^2 + HF^2', note: 'La proyección ortogonal traslada $AB$ sobre la prolongación de $CA$.' },
            ],
            steps: [
              { title: 'Calcular $S = AB + AH$', text: 'Sumamos los segmentos conocidos:', tex: `S = ${ab} + ${ah} = ${S}\\text{ cm}` },
              { title: 'Aplicar Pitágoras con $HF = ${d}\\text{ cm}$', text: 'La hipotenusa equivalente mide:', tex: `H_{\\text{eq}} = \\sqrt{${S}^2 + ${d}^2} = ${hbf}\\text{ cm}` },
              { title: 'Despejar $BH$', text: 'Restamos $HF$:', tex: `BH = ${hbf} - ${d} = ${bh}\\text{ cm}` },
            ],
            tip: 'En configuraciones de bisectriz exterior con altura, identifica el cateto suma $AB + AH$ para armar un triángulo rectángulo auxiliar.',
            hint: `BH = √(${S}² + ${d}²) − ${d} = ${bh} cm.`,
            ...opt,
          };
        }

        const ab = randInt(7, 18);
        const bc = randInt(9, 22);
        const minAC = Math.abs(bc - ab) + 2;
        const maxAC = ab + bc - 2;
        let ac = randInt(minAC, maxAC);
        if ((ab + bc - ac) % 2 !== 0) ac = ac + 1 <= maxAC ? ac + 1 : ac - 1;
        const mn = (ab + bc - ac) / 2;
        const opt = buildSmartOptions({
          correctTex: String(mn),
          correctRaw: String(mn),
          correctNum: mn,
          distractors: [Math.round(ac / 2), ab + bc - ac, mn + 2, Math.max(1, mn - 1)],
          unit: 'cm',
        });
        return {
          title: 'Dos bisectrices interiores y segmento MN',
          unit: 'cm',
          params: { a: ab, b: bc, c: ac },
          diagram: {
            type: 'pdf1_cong_dos_bisect_mn',
            data: { ab, bc, ac, abLabel: `${ab} cm`, bcLabel: `${bc} cm`, acLabel: `${ac} cm`, mnLabel: 'x' },
          },
          prompt: `En un triángulo $ABC$ de lados $AB = ${ab}\\text{ cm}$, $BC = ${bc}\\text{ cm}$ y $AC = ${ac}\\text{ cm}$, se trazan desde $B$ las perpendiculares $BM$ y $BN$ hacia las bisectrices interiores de $\\angle A$ y $\\angle C$, respectivamente. Calcula $x = MN$.`,
          answerNum: mn,
          answerRaw: String(mn),
          formulasUsed: [
            { name: 'Segmento entre pies de perpendiculares', tex: 'MN = \\frac{AB + BC - AC}{2}', note: 'Equivale a $p - AC$, donde $p$ es el semiperímetro del triángulo.' },
          ],
          steps: [
            { title: 'Prolongar $BM$ y $BN$ hasta $AC$', text: `Sean $E$ y $F$ los cortes en $AC$. Por simetría en bisectrices, $AE = AB = ${ab}\\text{ cm}$ y $CF = BC = ${bc}\\text{ cm}$.` },
            { title: 'Hallar el segmento superpuesto $EF$', text: 'Calculamos $EF = AE + CF - AC$:', tex: `EF = ${ab} + ${bc} - ${ac} = ${ab + bc - ac}\\text{ cm}` },
            { title: 'Aplicar base media en $\\triangle EBF$', text: 'Como $M$ y $N$ son puntos medios de $BE$ y $BF$:', tex: `x = MN = \\frac{${ab + bc - ac}}{2} = ${mn}\\text{ cm}` },
          ],
          tip: 'Recuerda el atajo: cuando desde $B$ bajas perpendiculares a las bisectrices de $A$ y $C$, el segmento $MN$ es siempre $(AB + BC - AC)/2$.',
          hint: `MN = (${ab} + ${bc} − ${ac})/2 = ${mn} cm.`,
          ...opt,
        };
      },
    },
    // ==================== PDF 2B: CAP. 3 (PUNTOS NOTABLES) Y CAP. 4 (PROPORCIONALIDAD Y SEMEJANZA) ====================
    {
      tplId: 'pdf2_notable_baricentro',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['medianas_perp_ab', 'suma_medianas_g', 'rectangulo_bg_ac'],
      title: 'Baricentro y propiedades de las medianas',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm',
      tex: 'AG = 2\\cdot GM,\\; BG = \\frac{AC}{3}',
      build({ isDeco, targetId }) {
        if (targetId === 'suma_medianas_g') {
          const sVals = [];
          for (let s = 12; s <= 46; s += 2) sVals.push(s); // 18 valores, x2 modos -> 36
          const sumG = pickOne(sVals);
          const sumMed = (3 * sumG) / 2;
          const askTotal = pickOne([true, false]);
          if (askTotal) {
            const opt = buildSmartOptions({
              correctTex: String(sumMed),
              correctRaw: String(sumMed),
              correctNum: sumMed,
              distractors: [sumG, 2 * sumG, Math.round(sumG / 2), sumMed + 3],
              unit: 'cm',
            });
            return {
              title: 'Suma de medianas a partir del baricentro',
              unit: 'cm',
              params: { a: 8, b: 9, c: 10 },
              diagram: null,
              prompt: `En un triángulo $ABC$ de baricentro $G$, las distancias desde $G$ hacia los tres vértices suman $AG + BG + CG = ${sumG}\\text{ cm}$. Calcula la suma de las longitudes de las tres medianas del triángulo.`,
              answerNum: sumMed,
              answerRaw: String(sumMed),
              formulasUsed: [
                { name: 'Propiedad del baricentro ($2:1$)', tex: 'AG = \\frac{2}{3}m_a,\\; BG = \\frac{2}{3}m_b,\\; CG = \\frac{2}{3}m_c', note: 'El baricentro divide a cada mediana en razón $2:1$ desde el vértice.' },
              ],
              steps: [
                { title: 'Relacionar las distancias al baricentro con las medianas', text: 'Cada tramo desde el vértice hasta $G$ equivale a los $\\frac{2}{3}$ de su mediana:', tex: `AG + BG + CG = \\frac{2}{3}(m_a + m_b + m_c)` },
                { title: 'Despejar la suma de las tres medianas', text: 'Multiplicamos por $\\frac{3}{2}$:', tex: `m_a + m_b + m_c = \\frac{3}{2}(${sumG}) = ${sumMed}\\text{ cm}` },
              ],
              tip: 'Como $AG = \\frac{2}{3}m_a$, la suma de las medianas siempre es $\\frac{3}{2}$ de la suma $AG + BG + CG$.',
              hint: `Suma de medianas = (3/2)(${sumG}) = ${sumMed} cm.`,
              ...opt,
            };
          }

          const opt = buildSmartOptions({
            correctTex: String(sumG),
            correctRaw: String(sumG),
            correctNum: sumG,
            distractors: [sumMed, Math.round(sumMed / 3), sumG + 4, Math.max(4, sumG - 4)],
            unit: 'cm',
          });
          return {
            title: 'Suma de distancias del baricentro a los vértices',
            unit: 'cm',
            params: { a: 8, b: 9, c: 10 },
            diagram: null,
            prompt: `En un triángulo $ABC$ de baricentro $G$, la suma de las longitudes de sus tres medianas es $m_a + m_b + m_c = ${sumMed}\\text{ cm}$. Calcula $AG + BG + CG$.`,
            answerNum: sumG,
            answerRaw: String(sumG),
            formulasUsed: [
              { name: 'Propiedad del baricentro ($2:1$)', tex: 'AG + BG + CG = \\frac{2}{3}(m_a + m_b + m_c)', note: 'Cada segmento desde el vértice al baricentro representa dos tercios de la mediana.' },
            ],
            steps: [
              { title: 'Aplicar la razón $2:1$ a las tres medianas', text: 'Tomamos los $\\frac{2}{3}$ de la suma total de medianas:', tex: `AG + BG + CG = \\frac{2}{3}(${sumMed}) = ${sumG}\\text{ cm}` },
            ],
            tip: 'Recuerda: desde el vértice a $G$ es $\\frac{2}{3}$ de la mediana; desde $G$ al punto medio es $\\frac{1}{3}$.',
            hint: `AG + BG + CG = (2/3)(${sumMed}) = ${sumG} cm.`,
            ...opt,
          };
        }

        if (targetId === 'rectangulo_bg_ac') {
          const ks = [];
          for (let k = 2; k <= 15; k++) ks.push(k);
          const k = pickOne(ks);
          const ac = 6 * k;
          const bm = 3 * k;
          const bg = 2 * k;
          const askAC = pickOne([true, false]);
          const ans = askAC ? ac : bg;
          const opt = buildSmartOptions({
            correctTex: String(ans),
            correctRaw: String(ans),
            correctNum: ans,
            distractors: [bm, askAC ? bg : ac, ans + 3, Math.max(2, ans - 2)],
            unit: 'cm',
          });
          return {
            title: 'Mediana relativa a la hipotenusa y baricentro',
            unit: 'cm',
            graphKey: 'triangulo_rect',
            params: { a: 8, b: 6, c: 10 },
            diagram: isDeco ? null : {
              type: 'pdf2_not_baricentro',
              data: {
                mode: 'rect_bg',
                a: 12,
                b: 9,
                acLabel: askAC ? 'x' : `${ac}`,
                bgLabel: askAC ? `${bg}` : 'x',
              },
            },
            prompt: askAC
              ? `En un triángulo rectángulo $ABC$ (recto en $B$), $G$ es el baricentro y $BM$ es la mediana relativa a la hipotenusa $AC$. Si $BG = ${bg}\\text{ cm}$, calcula la longitud de la hipotenusa $AC = x$.`
              : `En un triángulo rectángulo $ABC$ (recto en $B$), $G$ es el baricentro y $BM$ es la mediana relativa a la hipotenusa $AC$. Si $AC = ${ac}\\text{ cm}$, calcula $BG = x$.`,
            answerNum: ans,
            answerRaw: String(ans),
            formulasUsed: [
              { name: 'Mediana relativa a la hipotenusa', tex: 'BM = \\frac{AC}{2}', note: 'En todo triángulo rectángulo, la mediana hacia la hipotenusa mide la mitad de esta.' },
              { name: 'Baricentro sobre la mediana', tex: 'BG = \\frac{2}{3}BM = \\frac{AC}{3}', note: 'Al combinar ambas propiedades, $BG$ siempre es la tercera parte de la hipotenusa.' },
            ],
            steps: [
              { title: 'Relacionar $BG$ con la mediana $BM$', text: 'Como $G$ es baricentro, $BG = \\frac{2}{3}BM$.' },
              { title: 'Relacionar $BM$ con la hipotenusa $AC$', text: 'En todo triángulo rectángulo, $BM = \\frac{AC}{2}$, por lo que $BG = \\frac{AC}{3}$:', tex: askAC ? `x = AC = 3 \\cdot BG = 3(${bg}) = ${ac}\\text{ cm}` : `x = BG = \\frac{${ac}}{3} = ${bg}\\text{ cm}` },
            ],
            tip: 'Atajo PUCP: en un triángulo rectángulo, la distancia del vértice recto $B$ al baricentro $G$ siempre es la tercera parte de la hipotenusa ($BG = \\frac{AC}{3}$).',
            hint: askAC ? `AC = 3·BG = 3(${bg}) = ${ac} cm.` : `BG = AC/3 = ${ac}/3 = ${bg} cm.`,
            ...opt,
          };
        }

        // targetId === 'medianas_perp_ab'
        const triples = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25]];
        const tuples = [];
        for (const [a0, b0, c0] of triples) {
          for (let k = 1; k <= 4; k++) {
            const ag = 2 * k * a0;
            const bg = 2 * k * b0;
            const am = 3 * k * a0;
            const bn = 3 * k * b0;
            const ab = 2 * k * c0;
            tuples.push({ ag, bg, am, bn, ab });
          }
        }
        const { ag, bg, am, bn, ab } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: String(ab),
          correctRaw: String(ab),
          correctNum: ab,
          distractors: [am + bn, Math.round(Math.hypot(am, bn)), ab + 4, Math.max(3, ab - 4)],
          unit: 'cm',
        });
        return {
          title: 'Medianas perpendiculares y baricentro',
          unit: 'cm',
          params: { a: ag, b: bg, c: ab },
          diagram: isDeco ? null : {
            type: 'pdf2_not_baricentro',
            data: { mode: 'medianas_perp', ag, bg, amLabel: `${am}`, bnLabel: `${bn}`, xLabel: 'x' },
          },
          prompt: `En un triángulo $ABC$, las medianas $AM$ y $BN$ se cortan perpendicularmente en el baricentro $G$. Si $AM = ${am}\\text{ cm}$ y $BN = ${bn}\\text{ cm}$, calcula la longitud del lado $AB = x$.`,
          answerNum: ab,
          answerRaw: String(ab),
          formulasUsed: [
            { name: 'Razón $2:1$ del baricentro', tex: 'AG = \\frac{2}{3}AM,\\; BG = \\frac{2}{3}BN', note: 'El baricentro divide a cada mediana en razón $2:1$.' },
            { name: 'Teorema de Pitágoras en $\\triangle AGB$', tex: 'AB = \\sqrt{AG^2 + BG^2}', note: 'Al ser perpendiculares las medianas, $\\triangle AGB$ es rectángulo en $G$.' },
          ],
          steps: [
            { title: 'Hallar $AG$ y $BG$', text: 'Tomamos los $\\frac{2}{3}$ de cada mediana:', tex: `AG = \\frac{2}{3}(${am}) = ${ag}\\text{ cm},\\quad BG = \\frac{2}{3}(${bn}) = ${bg}\\text{ cm}` },
            { title: 'Aplicar Pitágoras en $\\triangle AGB$', text: 'Como $AM \\perp BN$ en $G$:', tex: `x = AB = \\sqrt{${ag}^2 + ${bg}^2} = \\sqrt{${ag * ag + bg * bg}} = ${ab}\\text{ cm}` },
          ],
          tip: 'No apliques Pitágoras con las medianas completas $AM$ y $BN$: primero toma los $\\frac{2}{3}$ para obtener $AG$ y $BG$.',
          hint: `AG = ${ag}, BG = ${bg} → AB = √(${ag}² + ${bg}²) = ${ab} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf2_notable_ortocentro_circuncentro',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['euler_bh_ac_r', 'euler_bh_cos_r', 'iso_angulo_iah'],
      title: 'Ortocentro, circuncentro y triángulo isósceles',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm',
      tex: 'BH = 2\\cdot OM,\\; BH = 2R\\cos B',
      build({ isDeco, targetId }) {
        if (targetId === 'iso_angulo_iah') {
          const betas = [24, 28, 32, 36, 40, 44, 48, 52];
          const beta = pickOne(betas);
          const ans = 45 - (3 * beta) / 4;
          const opt = buildSmartOptions({
            correctTex: String(ans),
            correctRaw: String(ans),
            correctNum: ans,
            distractors: [90 - beta / 2, beta / 2, Math.max(2, 45 - beta / 2), ans + 6],
            unit: '°',
          });
          return {
            title: 'Ángulo entre incentro y ortocentro en triángulo isósceles',
            unit: '°',
            params: { a: 8, b: 8, c: 5 },
            diagram: isDeco ? null : {
              type: 'pdf2_not_orto_circ',
              data: { mode: 'iso_ih', beta, bLabel: `${beta}°`, xLabel: 'x' },
            },
            prompt: `En un triángulo isósceles acutángulo $ABC$ ($AB = BC$), se tiene $m\\angle B = ${beta}^\\circ$. Si $I$ es el incentro y $H$ es el ortocentro del triángulo, calcula $x = m\\angle IAH$.`,
            answerNum: ans,
            answerRaw: String(ans),
            formulasUsed: [
              { name: 'Ángulo basal e incentro', tex: 'm\\angle IAC = \\frac{m\\angle A}{2} = 45^\\circ - \\frac{\\beta}{4}', note: 'En el triángulo isósceles, $m\\angle A = m\\angle C = 90^\\circ - \\frac{\\beta}{2}$ y $AI$ es bisectriz.' },
              { name: 'Altura desde $A$ (ortocentro $H$)', tex: 'm\\angle HAC = 90^\\circ - m\\angle C = \\frac{\\beta}{2}', note: 'La prolongación de $AH$ es perpendicular a $BC$.' },
            ],
            steps: [
              { title: 'Calcular el ángulo basal $A = C$', text: `Con $\\beta = ${beta}^\\circ$:`, tex: `m\\angle A = m\\angle C = \\frac{180^\\circ - ${beta}^\\circ}{2} = ${90 - beta / 2}^\\circ` },
              { title: 'Hallar $m\\angle IAC$ y $m\\angle HAC$', text: 'Como $AI$ biseca $\\angle A$ y $AH \\perp BC$:', tex: `m\\angle IAC = ${45 - beta / 4}^\\circ,\\quad m\\angle HAC = 90^\\circ - ${90 - beta / 2}^\\circ = ${beta / 2}^\\circ` },
              { title: 'Restar para obtener $x = m\\angle IAH$', text: 'Calculamos la diferencia entre ambos ángulos:', tex: `x = ${45 - beta / 4}^\\circ - ${beta / 2}^\\circ = ${ans}^\\circ` },
            ],
            tip: 'En todo triángulo isósceles acutángulo ($AB = BC$), el ángulo entre la bisectriz y la altura desde $A$ vale $45^\\circ - \\frac{3\\beta}{4}$.',
            hint: `∠IAC = ${45 - beta / 4}°, ∠HAC = ${beta / 2}° → x = ${ans}°.`,
            ...opt,
          };
        }

        if (targetId === 'euler_bh_cos_r') {
          const R = randInt(4, 18);
          const angB = pickOne([60, 45, 30]);
          let texAns, rawAns, numAns;
          if (angB === 60) {
            texAns = String(R);
            rawAns = String(R);
            numAns = R;
          } else if (angB === 45) {
            texAns = `${R}\\sqrt{2}`;
            rawAns = `${R}√2`;
            numAns = R * Math.SQRT2;
          } else {
            texAns = `${R}\\sqrt{3}`;
            rawAns = `${R}√3`;
            numAns = R * Math.sqrt(3);
          }
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: numAns,
            distractors: [
              { tex: String(2 * R), raw: String(2 * R), num: 2 * R },
              { tex: `${2 * R}\\sqrt{2}`, raw: `${2 * R}√2`, num: 2 * R * Math.SQRT2 },
              { tex: formatFrac(R, 2), raw: formatFracRaw(R, 2), num: R / 2 },
              { tex: `${R + 2}`, raw: `${R + 2}`, num: R + 2 },
            ],
            unit: 'cm',
          });
          return {
            title: 'Distancia del vértice al ortocentro con circunradio',
            unit: 'cm',
            params: { a: R, b: R + 2, c: R + 1 },
            diagram: isDeco ? null : {
              type: 'pdf2_not_orto_circ',
              data: { mode: 'bh_ac_r', R: 10, d: 5, rLabel: `${R}`, bLabel: `${angB}°`, bhLabel: 'x' },
            },
            prompt: `En un triángulo acutángulo $ABC$ de ortocentro $H$ y circuncentro $O$, el circunradio mide $R = ${R}\\text{ cm}$ y $m\\angle B = ${angB}^\\circ$. Calcula $BH = x$.`,
            answerNum: numAns,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Teorema de Euler (ortocentro-circuncentro)', tex: 'BH = 2 \\cdot OM = 2R\\cos B', note: 'La distancia del vértice $B$ al ortocentro $H$ es el doble de la distancia $OM$ del circuncentro al lado opuesto $AC$.' },
            ],
            steps: [
              { title: 'Relacionar $OM$ con el ángulo $B$', text: `En el triángulo rectángulo formado con el circunradio $R$ y la mitad de $AC$, el ángulo central sobre $AC$ es $2B$, por lo que $OM = R\\cos B$.` },
              { title: 'Duplicar para hallar $BH$', text: `Aplicamos $BH = 2\\cdot OM = 2R\\cos ${angB}^\\circ$:`, tex: `x = 2(${R})\\cos ${angB}^\\circ = ${texAns}\\text{ cm}` },
            ],
            tip: 'Memoriza $BH = 2R\\cos B$: para $B = 60^\\circ$ da $R$; para $45^\\circ$ da $R\\sqrt{2}$; para $30^\\circ$ da $R\\sqrt{3}$.',
            hint: `BH = 2(${R})·cos(${angB}°) = ${rawAns} cm.`,
            ...opt,
          };
        }

        // targetId === 'euler_bh_ac_r'
        const triples = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25]];
        const tuples = [];
        for (const [d0, m0, r0] of triples) {
          for (let k = 1; k <= 4; k++) {
            tuples.push({ d: k * d0, m: k * m0, R: k * r0, ac: 2 * k * m0, bh: 2 * k * d0 });
          }
        }
        const { d, m, R, ac, bh } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: String(bh),
          correctRaw: String(bh),
          correctNum: bh,
          distractors: [d, m, R, bh + 4],
          unit: 'cm',
        });
        return {
          title: 'Ortocentro, circunradio y lado opuesto',
          unit: 'cm',
          params: { a: R, b: R + 2, c: ac },
          diagram: isDeco ? null : {
            type: 'pdf2_not_orto_circ',
            data: { mode: 'bh_ac_r', R, d, rLabel: `${R}`, acLabel: `${ac}`, bhLabel: 'x' },
          },
          prompt: `En un triángulo acutángulo $ABC$ inscrito en una circunferencia de radio $R = ${R}\\text{ cm}$, el lado $AC$ mide $${ac}\\text{ cm}$ y $H$ es el ortocentro. Calcula $BH = x$.`,
          answerNum: bh,
          answerRaw: String(bh),
          formulasUsed: [
            { name: 'Distancia del circuncentro al lado $AC$', tex: 'OM = \\sqrt{R^2 - \\left(\\frac{AC}{2}\\right)^2}', note: 'Por Pitágoras con el punto medio $M$ de $AC$.' },
            { name: 'Propiedad ortocentro-circuncentro', tex: 'BH = 2 \\cdot OM', note: 'La distancia de un vértice al ortocentro es el doble de la distancia del circuncentro al lado opuesto.' },
          ],
          steps: [
            { title: 'Calcular $OM$ por Pitágoras', text: `La mitad de $AC$ mide $\\frac{${ac}}{2} = ${m}\\text{ cm}$:`, tex: `OM = \\sqrt{${R}^2 - ${m}^2} = \\sqrt{${R * R - m * m}} = ${d}\\text{ cm}` },
            { title: 'Duplicar para hallar $BH$', text: 'Aplicamos $BH = 2\\cdot OM$:', tex: `x = BH = 2(${d}) = ${bh}\\text{ cm}` },
          ],
          tip: 'Propiedad clave de la recta de Euler: $BH = 2\\cdot OM$. Nunca olvides multiplicar $OM$ por $2$.',
          hint: `OM = √(${R}² − ${m}²) = ${d} cm → BH = 2(${d}) = ${bh} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf2_notable_excentro_incentro',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['excentro_mitad_b', 'ie_diferencia_ang'],
      title: 'Excentro e incentro en el triángulo',
      graphKey: 'triangulo_oblicuo',
      unit: '°',
      tex: 'm\\angle AEC = \\frac{m\\angle B}{2},\\; m\\angle EIC - m\\angle IEC = 90^\\circ - m\\angle B',
      build({ isDeco, targetId }) {
        if (targetId === 'ie_diferencia_ang') {
          const bVals = [];
          for (let b = 28; b <= 78; b += 2) bVals.push(b); // 26 valores
          const B = pickOne(bVals);
          const ans = 90 - B;
          const opt = buildSmartOptions({
            correctTex: String(ans),
            correctRaw: String(ans),
            correctNum: ans,
            distractors: [B / 2, 90 - B / 2, B, ans + 8],
            unit: '°',
          });
          return {
            title: 'Diferencia angular entre incentro y excentro',
            unit: '°',
            params: { a: 7, b: 8, c: 6 },
            diagram: isDeco ? null : {
              type: 'pdf2_not_excentro',
              data: { mode: 'ie_diff', bLabel: `${B}°` },
            },
            prompt: `En un triángulo $ABC$, $I$ es el incentro y $E$ es el excentro relativo al lado $BC$. Si $m\\angle ABC = ${B}^\\circ$, calcula la diferencia $m\\angle EIC - m\\angle IEC$.`,
            answerNum: ans,
            answerRaw: String(ans),
            formulasUsed: [
              { name: 'Ángulos con incentro y excentro', tex: 'm\\angle EIC = 90^\\circ - \\frac{B}{2},\\; m\\angle IEC = \\frac{B}{2}', note: 'Como $A, I, E$ son colineales y $m\\angle ICE = 90^\\circ$, ambos ángulos agudos quedan determinados por $B$.' },
            ],
            steps: [
              { title: 'Hallar $m\\angle IEC$ y $m\\angle EIC$', text: `Por propiedad del excentro, $m\\angle IEC = \\frac{B}{2} = ${B / 2}^\\circ$. Como $\\triangle ICE$ es rectángulo en $C$ ($CI \\perp CE$):`, tex: `m\\angle EIC = 90^\\circ - ${B / 2}^\\circ = ${90 - B / 2}^\\circ` },
              { title: 'Calcular la diferencia pedida', text: 'Restamos ambos ángulos:', tex: `m\\angle EIC - m\\angle IEC = ${90 - B / 2}^\\circ - ${B / 2}^\\circ = ${ans}^\\circ` },
            ],
            tip: 'Como $\\triangle ICE$ es rectángulo en $C$, siempre se cumple $m\\angle EIC - m\\angle IEC = 90^\\circ - B$.',
            hint: `∠EIC = ${90 - B / 2}°, ∠IEC = ${B / 2}° → diferencia = ${ans}°.`,
            ...opt,
          };
        }

        // targetId === 'excentro_mitad_b'
        const tuples = [];
        for (let x = 10; x <= 28; x += 2) {
          for (let c = 1; c <= 2; c++) {
            const bAng = randInt(44, 88);
            const eAng = Math.round(bAng / 2);
            const realB = 2 * eAng;
            const d = eAng - c * x;
            const a = 2 * c + 1;
            const b = realB - a * x;
            if (Math.abs(d) <= 24 && Math.abs(b) <= 36 && tuples.length < 36) {
              tuples.push({ x, a, b, c, d, realB, eAng });
            }
          }
        }
        const { x, a, b, c, d } = pickOne(tuples);
        const bStr = b === 0 ? '' : (b > 0 ? ` + ${b}` : ` - ${Math.abs(b)}`);
        const dStr = d === 0 ? '' : (d > 0 ? ` + ${d}` : ` - ${Math.abs(d)}`);
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [2 * x, x + 6, Math.max(4, x - 4), Math.round(180 / (a + c))],
          unit: '°',
        });
        return {
          title: 'Ángulo determinado por el excentro',
          unit: '°',
          params: { a: 7, b: 8, c: 6 },
          diagram: isDeco ? null : {
            type: 'pdf2_not_excentro',
            data: {
              mode: 'ex_simple',
              bLabel: `(${a}x${bStr.replace(/\s+/g, '')})°`,
              eLabel: `(${c === 1 ? 'x' : c + 'x'}${dStr.replace(/\s+/g, '')})°`,
            },
          },
          prompt: `En un triángulo $ABC$, las bisectrices interior de $A$ y exterior de $C$ se intersecan en el excentro $E$. Si $m\\angle ABC = (${a}x${bStr})^\\circ$ y $m\\angle AEC = (${c === 1 ? 'x' : c + 'x'}${dStr})^\\circ$, calcula el valor de $x$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Teorema del excentro', tex: 'm\\angle AEC = \\frac{m\\angle ABC}{2}', note: 'El ángulo formado por una bisectriz interior y una exterior mide la mitad del tercer ángulo del triángulo.' },
          ],
          steps: [
            { title: 'Plantear la relación del excentro', text: 'Igualamos $m\\angle ABC$ al doble de $m\\angle AEC$:', tex: `${a}x${bStr} = 2(${c === 1 ? 'x' : c + 'x'}${dStr})` },
            { title: 'Despejar $x$', text: 'Agrupamos los términos semejantes:', tex: `${a - 2 * c}x = ${2 * d - b} \\implies x = ${x}^\\circ` },
          ],
          tip: 'El ángulo en el excentro $E$ siempre es la MITAD de $m\\angle B$, por lo que $m\\angle B = 2\\cdot m\\angle AEC$.',
          hint: `${a}x${bStr} = 2(${c}x${dStr}) → x = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf2_notable_circuncentro_deco',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['rect_angulo_ibo', 'rect_angulo_iao', 'antena_equidistante_deco'],
      title: 'Circuncentro e incentro en triángulo rectángulo',
      graphKey: 'triangulo_rect',
      unit: '°',
      tex: 'm\\angle IBO = |\\gamma - 45^\\circ|,\\; m\\angle IAO = \\frac{90^\\circ - \\gamma}{2}',
      build({ isDeco, targetId }) {
        if (targetId === 'rect_angulo_iao') {
          const gammas = [];
          for (let g = 22; g <= 74; g += 2) gammas.push(g); // 27 valores
          const gamma = pickOne(gammas);
          const ans = (90 - gamma) / 2;
          const opt = buildSmartOptions({
            correctTex: String(ans),
            correctRaw: String(ans),
            correctNum: ans,
            distractors: [90 - gamma, gamma / 2, Math.abs(gamma - 45) || 6, ans + 5],
            unit: '°',
          });
          return {
            title: 'Ángulo entre incentro y circuncentro desde un vértice agudo',
            unit: '°',
            params: { a: 8, b: 6, c: 10 },
            diagram: isDeco ? null : {
              type: 'pdf2_not_circuncentro',
              data: { mode: 'iao', gamma, cLabel: `${gamma}°`, xLabel: 'x' },
            },
            prompt: `En un triángulo rectángulo $ABC$ (recto en $B$), $O$ es el circuncentro e $I$ es el incentro. Si $m\\angle BCA = ${gamma}^\\circ$, calcula $x = m\\angle IAO$.`,
            answerNum: ans,
            answerRaw: String(ans),
            formulasUsed: [
              { name: 'Circuncentro en la hipotenusa', tex: 'O \\in AC', note: 'Como $O$ está sobre la hipotenusa $AC$, el rayo $AO$ coincide con el lado $AC$.' },
              { name: 'Incentro en $A$', tex: 'm\\angle IAO = \\frac{m\\angle BAC}{2} = \\frac{90^\\circ - \\gamma}{2}', note: 'La bisectriz $AI$ divide a $\\angle BAC$ en dos ángulos iguales.' },
            ],
            steps: [
              { title: 'Hallar el ángulo agudo $m\\angle BAC$', text: `En el triángulo rectángulo $ABC$, los ángulos agudos suman $90^\\circ$:`, tex: `m\\angle BAC = 90^\\circ - ${gamma}^\\circ = ${90 - gamma}^\\circ` },
              { title: 'Calcular $x = m\\angle IAO$', text: 'Como $O$ es punto medio de $AC$, $m\\angle IAO = m\\angle IAC = \\frac{m\\angle BAC}{2}$:', tex: `x = \\frac{${90 - gamma}^\\circ}{2} = ${ans}^\\circ` },
            ],
            tip: 'En todo triángulo rectángulo, el circuncentro $O$ está en el punto medio de la hipotenusa, por lo que $AO$ y $AC$ son la misma recta.',
            hint: `∠BAC = 90° − ${gamma}° = ${90 - gamma}° → x = ${90 - gamma}°/2 = ${ans}°.`,
            ...opt,
          };
        }

        const gammas = [];
        for (let g = 20; g <= 38; g += 2) gammas.push(g);
        for (let g = 52; g <= 70; g += 2) gammas.push(g); // 20 valores (evitando 45°)
        const gamma = pickOne(gammas);
        const ans = Math.abs(gamma - 45);
        const isAntena = targetId === 'antena_equidistante_deco' || isDeco;

        const opt = buildSmartOptions({
          correctTex: String(ans),
          correctRaw: String(ans),
          correctNum: ans,
          distractors: [45, 90 - gamma, Math.round(gamma / 2), ans + 6],
          unit: '°',
        });
        return {
          title: isAntena ? 'Antena equidistante en parque triangular (DECO)' : 'Ángulo entre incentro y circuncentro en vértice recto',
          unit: '°',
          params: { a: 8, b: 6, c: 10 },
          diagram: isDeco ? null : {
            type: 'pdf2_not_circuncentro',
            data: { mode: 'ibo', gamma, cLabel: `${gamma}°`, xLabel: 'x' },
          },
          prompt: isAntena
            ? `Un parque tiene forma de triángulo rectángulo $ABC$ (recto en $B$) con $m\\angle BCA = ${gamma}^\\circ$. Se instala una antena en el punto $O$ equidistante de los tres vértices $A, B, C$ y una fuente en el punto $I$ equidistante de los tres lados. Calcula la medida del ángulo $\\angle IBO$.`
            : `En un triángulo rectángulo $ABC$ (recto en $B$), $O$ es el circuncentro e $I$ es el incentro. Si $m\\angle BCA = ${gamma}^\\circ$, calcula $x = m\\angle IBO$.`,
          answerNum: ans,
          answerRaw: String(ans),
          formulasUsed: [
            { name: 'Circuncentro en triángulo rectángulo', tex: 'BO = OC \\implies m\\angle OBC = m\\angle BCA = \\gamma', note: 'El punto equidistante de los vértices es el circuncentro $O$, punto medio de $AC$.' },
            { name: 'Incentro en vértice recto', tex: 'm\\angle IBC = 45^\\circ,\\; m\\angle IBO = |\\gamma - 45^\\circ|', note: 'El punto equidistante de los lados es el incentro $I$, y $BI$ biseca el ángulo de $90^\\circ$.' },
          ],
          steps: [
            { title: 'Identificar los puntos notables', text: 'El punto equidistante de los tres vértices es el circuncentro $O$ (punto medio de $AC$), y el equidistante de los tres lados es el incentro $I$.' },
            { title: 'Calcular $m\\angle OBC$ y $m\\angle IBC$', text: `Como $OB = OC$, se cumple $m\\angle OBC = ${gamma}^\\circ$. Además, $BI$ biseca el ángulo recto en $B$, así que $m\\angle IBC = 45^\\circ$.` },
            { title: 'Hallar $m\\angle IBO$ por diferencia', text: 'Restamos ambos ángulos desde $BC$:', tex: `m\\angle IBO = |${gamma}^\\circ - 45^\\circ| = ${ans}^\\circ` },
          ],
          tip: 'Traducción DECO: "equidistante de los vértices" = circuncentro; "equidistante de los lados" = incentro.',
          hint: `∠OBC = ${gamma}°, ∠IBC = 45° → ∠IBO = |${gamma}° − 45°| = ${ans}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf2_sem_tales_bisectriz',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['doble_paralela_fc', 'armonica_cf', 'incentro_razon_bi_id'],
      title: 'Teorema de Tales, bisectriz armónica e incentro',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm',
      tex: 'BF^2 = BE \\cdot BC,\\; \\frac{AI}{IC} = \\frac{AF}{FC},\\; \\frac{BI}{ID} = \\frac{AB + BC}{AC}',
      build({ isDeco, targetId }) {
        if (targetId === 'incentro_razon_bi_id') {
          const tuples = [];
          for (let ab = 5; ab <= 14; ab++) {
            for (let bc = 5; bc <= 14; bc++) {
              for (let ac = Math.abs(ab - bc) + 2; ac <= ab + bc - 2; ac += 2) {
                if (ac >= 4 && tuples.length < 36) tuples.push({ ab, bc, ac });
              }
            }
          }
          const { ab, bc, ac } = pickOne(tuples);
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
            unit: '',
            params: { a: ab, b: bc, c: ac },
            diagram: null,
            prompt: `En un triángulo $ABC$ de incentro $I$ y lados $AB = ${ab}\\text{ cm}$, $BC = ${bc}\\text{ cm}$ y $AC = ${ac}\\text{ cm}$, se traza la bisectriz interior $BD$ ($D \\in AC$). Calcula la razón $\\frac{BI}{ID}$.`,
            answerNum: num / ac,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Teorema del incentro', tex: '\\frac{BI}{ID} = \\frac{AB + BC}{AC}', note: 'El incentro $I$ divide a la bisectriz interior $BD$ en la razón de la suma de los lados adyacentes sobre el lado opuesto.' },
            ],
            steps: [
              { title: 'Aplicar la propiedad del incentro', text: 'Reemplazamos los lados en la fórmula del incentro:', tex: `\\frac{BI}{ID} = \\frac{${ab} + ${bc}}{${ac}} = \\frac{${num}}{${ac}} = ${texAns}` },
            ],
            tip: 'En $\\frac{BI}{ID}$, arriba van los dos lados que nacen en $B$ ($AB + BC$) y abajo el lado opuesto ($AC$).',
            hint: `BI/ID = (${ab} + ${bc})/${ac} = ${rawAns}.`,
            ...opt,
          };
        }

        if (targetId === 'armonica_cf') {
          const tuples = [];
          for (let p = 5; p <= 15; p++) {
            for (let q = 2; q < p; q++) {
              const num = q * (p + q);
              const den = p - q;
              if (num % den === 0) {
                const cf = num / den;
                if (cf >= 4 && cf <= 36 && tuples.length < 36) {
                  tuples.push({ p, q, cf });
                }
              }
            }
          }
          const { p, q, cf } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(cf),
            correctRaw: String(cf),
            correctNum: cf,
            distractors: [p + q, Math.round((p * q) / (p - q)) || cf + 3, cf + 4, Math.max(2, cf - 3)],
            unit: 'cm',
          });
          return {
            title: 'Cuaterna armónica por bisectrices interior y exterior',
            unit: 'cm',
            params: { a: p, b: q, c: p + q },
            diagram: isDeco ? null : {
              type: 'pdf2_sem_tales_armonica',
              data: { mode: 'bisect_armonica', p, q, aiLabel: `${p}`, icLabel: `${q}`, cfLabel: 'x' },
            },
            prompt: `En un triángulo $ABC$, se trazan la bisectriz interior $BI$ ($I \\in AC$) y la bisectriz exterior $BF$ ($F$ en la prolongación de $AC$). Si $AI = ${p}\\text{ cm}$ e $IC = ${q}\\text{ cm}$, calcula $CF = x$.`,
            answerNum: cf,
            answerRaw: String(cf),
            formulasUsed: [
              { name: 'División armónica ($A, I, C, F$)', tex: '\\frac{AI}{IC} = \\frac{AF}{FC}', note: 'Las bisectrices interior y exterior desde un mismo vértice forman una cuaterna armónica.' },
            ],
            steps: [
              { title: 'Plantear la proporción armónica', text: 'Como $AF = AI + IC + x = ' + (p + q) + ' + x$:', tex: `\\frac{${p}}{${q}} = \\frac{${p + q} + x}{x}` },
              { title: 'Despejar $x = CF$', text: 'Multiplicamos en cruz y resolvemos:', tex: `${p}x = ${q}(${p + q}) + ${q}x \\implies ${p - q}x = ${q * (p + q)} \\implies x = ${cf}\\text{ cm}` },
            ],
            tip: 'En toda cuaterna armónica $(A, I, C, F)$, recuerda usar $AF = AC + CF$ en el numerador de la segunda razón.',
            hint: `${p}/${q} = (${p + q} + x)/x → x = ${cf} cm.`,
            ...opt,
          };
        }

        // targetId === 'doble_paralela_fc'
        const tuples = [];
        for (let be = 2; be <= 9; be++) {
          for (let ef = 2; ef <= 12; ef++) {
            const bf = be + ef;
            if ((ef * bf) % be === 0) {
              const fc = (ef * bf) / be;
              if (fc >= 3 && fc <= 40 && tuples.length < 36) {
                tuples.push({ be, ef, bf, fc, bc: bf + fc });
              }
            }
          }
        }
        const { be, ef, bf, fc, bc } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: String(fc),
          correctRaw: String(fc),
          correctNum: fc,
          distractors: [bc, bf, fc + 4, Math.max(2, fc - 3)],
          unit: 'cm',
        });
        return {
          title: 'Teorema de Tales con doble paralela',
          unit: 'cm',
          params: { a: 8, b: 10, c: bc },
          diagram: isDeco ? null : {
            type: 'pdf2_sem_tales_armonica',
            data: { mode: 'doble_paralela', be, ef, fc, beLabel: `${be}`, efLabel: `${ef}`, fcLabel: 'x' },
          },
          prompt: `En un triángulo $ABC$, se trazan $RF \\parallel AC$ ($R \\in AB, F \\in BC$) y $ER \\parallel AF$ ($E \\in BF$). Si $BE = ${be}\\text{ cm}$ y $EF = ${ef}\\text{ cm}$, calcula $FC = x$.`,
          answerNum: fc,
          answerRaw: String(fc),
          formulasUsed: [
            { name: 'Teorema de Tales en dos pasos', tex: '\\frac{BR}{RA} = \\frac{BE}{EF} = \\frac{BF}{FC}', note: 'Ambas paralelas comparten la razón $\\frac{BR}{RA}$ sobre el lado $AB$.' },
          ],
          steps: [
            { title: 'Igualar las razones por Tales', text: 'Por $ER \\parallel AF$ tenemos $\\frac{BR}{RA} = \\frac{BE}{EF}$, y por $RF \\parallel AC$ tenemos $\\frac{BR}{RA} = \\frac{BF}{FC}$.' },
            { title: 'Calcular $x = FC$', text: `Con $BF = ${be} + ${ef} = ${bf}\\text{ cm}$:`, tex: `\\frac{${be}}{${ef}} = \\frac{${bf}}{x} \\implies x = \\frac{${ef} \\cdot ${bf}}{${be}} = ${fc}\\text{ cm}` },
          ],
          tip: 'Cuando veas dos paralelas encadenadas en un triángulo, iguala directamente las razones sobre los otros dos lados ($BF^2 = BE\\cdot BC$).',
          hint: `${be}/${ef} = ${bf}/x → x = ${fc} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf2_sem_cuadrado_antipar',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['cuadrado_inscrito_tri', 'antiparalela_bp', 'trapecio_prolong_altura'],
      title: 'Cuadrado inscrito, antiparalela y prolongación de trapecio',
      graphKey: 'triangulo_oblicuo',
      unit: 'm',
      tex: 'L = \\frac{bh}{b + h},\\; AB^2 = BE \\cdot BC',
      build({ isDeco, targetId }) {
        if (targetId === 'trapecio_prolong_altura') {
          const tuples = [];
          for (let b = 4; b <= 14; b += 2) {
            for (let diff = 2; diff <= 8; diff += 2) {
              const B = b + diff;
              for (let k = 1; k <= 4; k++) {
                const h = diff * k;
                const hSup = b * k;
                if (h <= 20 && tuples.length < 36) tuples.push({ b, B, h, hSup });
              }
            }
          }
          const { b, B, h, hSup } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(hSup),
            correctRaw: String(hSup),
            correctNum: hSup,
            distractors: [hSup + h, Math.round((B * h) / (B - b)), hSup + 3, Math.max(2, hSup - 2)],
            unit: 'm',
          });
          return {
            title: 'Prolongación de lados no paralelos en un trapecio',
            unit: 'm',
            graphKey: 'trapecio',
            params: { B, b, h },
            diagram: null,
            prompt: `En un trapecio de base mayor $B = ${B}\\text{ m}$, base menor $b = ${b}\\text{ m}$ y altura $h = ${h}\\text{ m}$, se prolongan los lados no paralelos hasta cortarse. Calcula la altura del triángulo superior formado sobre la base menor al prolongar los lados no paralelos.`,
            answerNum: hSup,
            answerRaw: String(hSup),
            formulasUsed: [
              { name: 'Semejanza de triángulos (Criterio AA)', tex: '\\frac{H}{H + h} = \\frac{b}{B}', note: 'Donde $H$ es la altura del triángulo superior sobre la base menor $b$.' },
            ],
            steps: [
              { title: 'Plantear la semejanza entre el triángulo superior y el total', text: 'Al ser paralelas las bases $b$ y $B$:', tex: `\\frac{H}{H + ${h}} = \\frac{${b}}{${B}}` },
              { title: 'Despejar $H$', text: 'Multiplicamos en cruz y despejamos:', tex: `${B}H = ${b}H + ${b * h} \\implies ${B - b}H = ${b * h} \\implies H = ${hSup}\\text{ m}` },
            ],
            tip: 'Usa siempre la altura TOTAL $(H + h)$ para la base mayor $B$, nunca solo $h$.',
            hint: `H/(H + ${h}) = ${b}/${B} → H = ${hSup} m.`,
            ...opt,
          };
        }

        if (targetId === 'antiparalela_bp') {
          const tuples = [];
          for (let m = 2; m <= 6; m++) {
            for (let n = 1; n < m; n++) {
              for (let k = 1; k <= 3; k++) {
                const a = n * n * k;
                const c = m * m * k;
                const ab = m * n * k;
                if (c <= 45 && tuples.length < 36) tuples.push({ a, c, ec: c - a, ab });
              }
            }
          }
          const { a, c, ec, ab } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(ab),
            correctRaw: String(ab),
            correctNum: ab,
            distractors: [a + ec, Math.round((a + c) / 2), ab + 3, Math.max(2, ab - 2)],
            unit: 'cm',
          });
          return {
            title: 'Ceviana antiparalela (semejanza de triángulos)',
            unit: 'cm',
            params: { a: c, b: ab, c: ab + 2 },
            diagram: isDeco ? null : {
              type: 'pdf2_sem_cuadrado_antipar',
              data: { mode: 'antiparalela', a, c, beLabel: `${a}`, ecLabel: `${ec}`, xLabel: 'x' },
            },
            prompt: `En un triángulo $ABC$, se traza la ceviana $AE$ ($E \\in BC$) de modo que $m\\angle BAE = m\\angle ACB$. Si $BE = ${a}\\text{ cm}$ y $EC = ${ec}\\text{ cm}$, calcula $AB = x$.`,
            answerNum: ab,
            answerRaw: String(ab),
            formulasUsed: [
              { name: 'Semejanza $\\triangle ABE \\sim \\triangle CBA$', tex: 'AB^2 = BE \\cdot BC', note: 'Comparten el ángulo en $B$ y tienen otro ángulo igual ($\\alpha$), por lo que $AB$ es media proporcional entre $BE$ y $BC$.' },
            ],
            steps: [
              { title: 'Hallar el lado completo $BC$', text: 'Sumamos los dos tramos sobre $BC$:', tex: `BC = ${a} + ${ec} = ${c}\\text{ cm}` },
              { title: 'Aplicar la propiedad antiparalela', text: 'Sustituimos en $AB^2 = BE \\cdot BC$:', tex: `x = \\sqrt{${a} \\cdot ${c}} = \\sqrt{${a * c}} = ${ab}\\text{ cm}` },
            ],
            tip: 'Cuando veas un ángulo en $A$ igual al ángulo en $C$ compartiendo el vértice $B$, aplica directo $AB^2 = BE\\cdot BC$.',
            hint: `BC = ${c} cm → x = √(${a}·${c}) = ${ab} cm.`,
            ...opt,
          };
        }

        // targetId === 'cuadrado_inscrito_tri'
        const tuples = [];
        for (let b = 6; b <= 24; b += 2) {
          for (let h = 4; h <= 18; h += 2) {
            if ((b * h) % (b + h) === 0 && tuples.length < 36) {
              tuples.push({ b, h, L: (b * h) / (b + h) });
            }
          }
        }
        const { b, h, L } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: String(L),
          correctRaw: String(L),
          correctNum: L,
          distractors: [Math.round((b + h) / 2), Math.round((b * h) / 2), L + 2, Math.max(1, L - 1)],
          unit: 'm',
        });
        return {
          title: 'Cuadrado inscrito en un triángulo',
          unit: 'm',
          params: { a: b, b: h, c: Math.max(b, h) + 2 },
          diagram: isDeco ? null : {
            type: 'pdf2_sem_cuadrado_antipar',
            data: { mode: 'cuadrado_tri', b, h, bLabel: `${b}`, hLabel: `${h}`, xLabel: 'x' },
          },
          prompt: `En un triángulo $ABC$ de base $AC = ${b}\\text{ m}$ y altura $BH = ${h}\\text{ m}$, se inscribe un cuadrado con un lado apoyado sobre la base $AC$. Calcula el lado $x$ del cuadrado.`,
          answerNum: L,
          answerRaw: String(L),
          formulasUsed: [
            { name: 'Lado del cuadrado inscrito', tex: '\\frac{h - x}{h} = \\frac{x}{b} \\implies x = \\frac{b \\cdot h}{b + h}', note: 'Por semejanza entre el triángulo superior y el triángulo total.' },
          ],
          steps: [
            { title: 'Aplicar la fórmula de semejanza', text: 'Sustituimos $b$ y $h$ en $x = \\frac{bh}{b+h}$:', tex: `x = \\frac{${b} \\cdot ${h}}{${b} + ${h}} = \\frac{${b * h}}{${b + h}} = ${L}\\text{ m}` },
          ],
          tip: 'El lado del cuadrado inscrito siempre es $\\frac{bh}{b+h}$, nunca el promedio $\\frac{b+h}{2}$.',
          hint: `x = (${b}·${h})/(${b}+${h}) = ${L} m.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf2_sem_menelao_deco',
      topic: 'Triángulos',
      levels: ['intermedio', 'avanzado', 'deco'],
      targets: ['menelao_cr', 'terreno_pared_deco', 'antena_cables_deco'],
      title: 'Teorema de Menelao y aplicaciones DECO',
      graphKey: 'triangulo_oblicuo',
      unit: 'm',
      tex: 'AP \\cdot BQ \\cdot CR = PB \\cdot QC \\cdot AR',
      build({ isDeco, targetId }) {
        const tuples = [];
        for (let ap = 4; ap <= 10; ap++) {
          for (let pb = 2; pb <= 6; pb++) {
            for (let bq = 3; bq <= 8; bq++) {
              for (let qc = 2; qc <= 6; qc++) {
                const denom = ap * bq - pb * qc;
                if (denom > 0) {
                  for (let ac = 4; ac <= 14; ac += 2) {
                    const num = pb * qc * ac;
                    if (num % denom === 0) {
                      const cr = num / denom;
                      if (cr >= 3 && cr <= 28 && tuples.length < 36) {
                        tuples.push({ ap, pb, bq, qc, ac, cr });
                      }
                    }
                  }
                }
              }
            }
          }
        }
        const { ap, pb, bq, qc, ac, cr } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: String(cr),
          correctRaw: String(cr),
          correctNum: cr,
          distractors: [ac + cr, Math.round((ap * ac) / pb), cr + 3, Math.max(2, cr - 2)],
          unit: 'm',
        });
        const isDecoCtx = targetId === 'terreno_pared_deco' || targetId === 'antena_cables_deco' || isDeco;

        return {
          title: isDecoCtx ? 'Trazado de lindero o cableado (Menelao DECO)' : 'Teorema de Menelao en el triángulo',
          unit: 'm',
          params: { a: ap + pb, b: bq + qc, c: ac },
          diagram: isDeco ? null : {
            type: 'pdf2_sem_menelao',
            data: {
              tP: ap / (ap + pb),
              tQ: Math.min(ap / (ap + pb) - 0.14, bq / (bq + qc)),
              apLabel: `${ap}`,
              pbLabel: `${pb}`,
              bqLabel: `${bq}`,
              qcLabel: `${qc}`,
              acLabel: `${ac}`,
              crLabel: 'x',
              equalBC: bq === qc,
            },
          },
          prompt: targetId === 'terreno_pared_deco'
            ? `Un terreno triangular $ABC$ tiene un frente $AC = ${ac}\\text{ m}$. Se traza una cerca recta que pasa por $P$ sobre $AB$ ($AP = ${ap}\\text{ m}, PB = ${pb}\\text{ m}$), por $Q$ sobre $BC$ ($BQ = ${bq}\\text{ m}, QC = ${qc}\\text{ m}$) y corta a la prolongación de $AC$ en el hito $R$. Calcula la distancia $CR = x$.`
            : (targetId === 'antena_cables_deco'
              ? `En una estructura triangular $ABC$ ($AC = ${ac}\\text{ m}$), un tensor recto une los puntos $P \\in AB$ ($AP = ${ap}\\text{ m}, PB = ${pb}\\text{ m}$) y $Q \\in BC$ ($BQ = ${bq}\\text{ m}, QC = ${qc}\\text{ m}$) hasta anclarse en $R$ sobre la prolongación de $AC$. Halla $CR = x$.`
              : `En un triángulo $ABC$, una recta secante corta a $AB$ en $P$, a $BC$ en $Q$ y a la prolongación de $AC$ en $R$. Si $AP = ${ap}\\text{ m}$, $PB = ${pb}\\text{ m}$, $BQ = ${bq}\\text{ m}$, $QC = ${qc}\\text{ m}$ y $AC = ${ac}\\text{ m}$, calcula $CR = x$.`),
          answerNum: cr,
          answerRaw: String(cr),
          formulasUsed: [
            { name: 'Teorema de Menelao', tex: 'AP \\cdot BQ \\cdot CR = PB \\cdot QC \\cdot AR', note: 'Donde $AR = AC + CR$ es el tramo completo desde $A$ hasta el corte exterior $R$.' },
          ],
          steps: [
            { title: 'Plantear el teorema de Menelao', text: 'Alternamos los segmentos sobre los tres lados del triángulo:', tex: `${ap} \\cdot ${bq} \\cdot x = ${pb} \\cdot ${qc} \\cdot (${ac} + x)` },
            { title: 'Despejar $x = CR$', text: `Desarrollamos y agrupamos los términos con $x$:`, tex: `${ap * bq}x = ${pb * qc * ac} + ${pb * qc}x \\implies ${ap * bq - pb * qc}x = ${pb * qc * ac} \\implies x = ${cr}\\text{ m}` },
          ],
          tip: 'En Menelao recuerda que el último factor $AR$ siempre va desde el vértice $A$ hasta $R$ ($AR = AC + CR$).',
          hint: `${ap}·${bq}·x = ${pb}·${qc}·(${ac} + x) → x = ${cr} m.`,
          ...opt,
        };
      },
    },

    // ==================== PDF 3A: CAP. 1 (RELACIONES MÉTRICAS) Y CAP. 2 (POLÍGONOS REGULARES) ====================
    {
      tplId: 'pdf3_met_tri_rect_proy',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['altura_proyecciones', 'ceviana_isoceles_ab'],
      title: 'Relaciones métricas en el triángulo rectángulo',
      graphKey: 'triangulo_rect',
      unit: 'cm',
      tex: 'h^2 = m \\cdot n,\\; AB^2 = c \\cdot m',
      build({ isDeco, targetId }) {
        if (targetId === 'ceviana_isoceles_ab') {
          const tuples = [];
          for (let m = 2; m <= 9; m++) {
            for (let n = 2; n <= 12; n++) {
              if (tuples.length < 36) {
                const sq = m * (2 * m + n);
                tuples.push({ m, n, af: 2 * m, sq, sim: simplifySqrt(sq) });
              }
            }
          }
          const { m, n, af, sq, sim } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: sim.tex,
            correctRaw: sim.raw,
            correctNum: sim.num,
            distractors: [
              { tex: simplifySqrt(af * n).tex, raw: simplifySqrt(af * n).raw, num: Math.sqrt(af * n) },
              { tex: simplifySqrt(m * n).tex, raw: simplifySqrt(m * n).raw, num: Math.sqrt(m * n) },
              { tex: String(m + n), raw: String(m + n), num: m + n },
              { tex: String(af + n), raw: String(af + n), num: af + n },
            ],
            unit: 'cm',
          });
          return {
            title: 'Cateto con ceviana isósceles en triángulo rectángulo',
            unit: 'cm',
            params: { a: af + n, b: Math.max(4, Math.round(sim.num)), c: af },
            diagram: isDeco ? null : {
              type: 'pdf3_met_tri_rect',
              data: { mode: 'ceviana_iso', m, n, afLabel: `${af}`, fcLabel: `${n}`, xLabel: 'x' },
            },
            prompt: `En un triángulo rectángulo $ABC$ (recto en $B$), se traza la ceviana interior $BF$ ($F \\in AC$) tal que $AB = BF$. Si $AF = ${af}\\text{ cm}$ y $FC = ${n}\\text{ cm}$, calcula $AB = x$.`,
            answerNum: sim.num,
            answerRaw: sim.raw,
            formulasUsed: [
              { name: 'Altura en triángulo isósceles $ABF$', tex: 'AH = HF = \\frac{AF}{2}', note: 'Al trazar la altura $BH$ desde $B$, divide a la base $AF$ por la mitad.' },
              { name: 'Teorema del cateto', tex: 'AB^2 = AC \\cdot AH', note: 'El cuadrado de un cateto es igual al producto de la hipotenusa por su proyección.' },
            ],
            steps: [
              { title: 'Trazar la altura $BH$ en $\\triangle ABF$', text: `Como $AB = BF$, la altura $BH$ biseca a $AF$: $AH = \\frac{${af}}{2} = ${m}\\text{ cm}$.` },
              { title: 'Aplicar el teorema del cateto en $\\triangle ABC$', text: `La hipotenusa total mide $AC = ${af} + ${n} = ${af + n}\\text{ cm}$:`, tex: `x^2 = (${af + n})(${m}) = ${sq} \\implies x = ${sim.tex}\\text{ cm}` },
            ],
            tip: 'Al ver $AB = BF$ dentro de un triángulo rectángulo, baja la altura $BH$ para partir $AF$ en dos mitades iguales y aplica $AB^2 = AC\\cdot AH$.',
            hint: `AH = ${m}, AC = ${af + n} → AB = √(${m}·${af + n}) = ${sim.raw} cm.`,
            ...opt,
          };
        }

        // targetId === 'altura_proyecciones'
        const tuples = [];
        for (let m = 2; m <= 12; m++) {
          for (let n = 3; n <= 16; n++) {
            if (m !== n && tuples.length < 36) {
              const sq = m * n;
              tuples.push({ m, n, sq, sim: simplifySqrt(sq) });
            }
          }
        }
        const { m, n, sq, sim } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: sim.tex,
          correctRaw: sim.raw,
          correctNum: sim.num,
          distractors: [
            { tex: formatFrac(m + n, 2), raw: formatFracRaw(m + n, 2), num: (m + n) / 2 },
            { tex: simplifySqrt(m * (m + n)).tex, raw: simplifySqrt(m * (m + n)).raw, num: Math.sqrt(m * (m + n)) },
            { tex: String(m + n), raw: String(m + n), num: m + n },
            { tex: String(Math.abs(n - m) + 2), raw: String(Math.abs(n - m) + 2), num: Math.abs(n - m) + 2 },
          ],
          unit: 'cm',
        });
        return {
          title: 'Altura relativa a la hipotenusa y proyecciones',
          unit: 'cm',
          params: { a: m + n, b: m, c: n },
          diagram: isDeco ? null : {
            type: 'pdf3_met_tri_rect',
            data: { mode: 'altura_proy', m, n, mLabel: `${m}`, nLabel: `${n}`, hLabel: 'x' },
          },
          prompt: `En un triángulo rectángulo $ABC$ (recto en $B$), se traza la altura $BH$ relativa a la hipotenusa $AC$. Si las proyecciones de los catetos sobre la hipotenusa miden $AH = ${m}\\text{ cm}$ y $HC = ${n}\\text{ cm}$, calcula $BH = x$.`,
          answerNum: sim.num,
          answerRaw: sim.raw,
          formulasUsed: [
            { name: 'Teorema de la altura', tex: 'BH^2 = AH \\cdot HC', note: 'La altura relativa a la hipotenusa es media proporcional entre las proyecciones de los catetos.' },
          ],
          steps: [
            { title: 'Aplicar el teorema de la altura', text: 'Sustituimos ambas proyecciones en $x^2 = m \\cdot n$:', tex: `x^2 = ${m} \\cdot ${n} = ${sq}` },
            { title: 'Extraer y simplificar la raíz', text: 'Tomamos la raíz cuadrada positiva:', tex: `x = \\sqrt{${sq}} = ${sim.tex}\\text{ cm}` },
          ],
          tip: 'La altura relativa a la hipotenusa nunca es el promedio $(m+n)/2$: siempre es la media geométrica $\\sqrt{mn}$.',
          hint: `x = √(${m}·${n}) = ${sim.raw} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf3_met_tang_cuad_deco',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['tangente_comun_ext', 'cuadrado_circ_radio', 'rueda_ladrillo_deco'],
      title: 'Tangente común, cuadrado con circunferencia y rueda',
      graphKey: 'circunferencia',
      unit: 'cm',
      tex: 't = \\sqrt{d^2 - (R - r)^2},\\; R = \\frac{5a}{8}',
      build({ isDeco, targetId }) {
        if (targetId === 'rueda_ladrillo_deco') {
          const tuples = [];
          for (let h = 2; h <= 10; h++) {
            for (let d = h + 2; d <= h + 18; d++) {
              const num = d * d + h * h;
              const den = 2 * h;
              if (num % h === 0 && tuples.length < 36) {
                const g = gcd(num, den);
                tuples.push({
                  h,
                  d,
                  num,
                  den,
                  val: num / den,
                  texAns: formatFrac(num, den),
                  rawAns: g === den ? String(num / den) : `${num / g}/${den / g}`,
                });
              }
            }
          }
          const { h, d, num, den, val, texAns, rawAns } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: val,
            distractors: [
              { tex: formatFrac(num, h), raw: formatFracRaw(num, h), num: num / h },
              { tex: String(d + h), raw: String(d + h), num: d + h },
              { tex: formatFrac(d * d - h * h, den), raw: formatFracRaw(d * d - h * h, den), num: (d * d - h * h) / den },
              { tex: String(Math.round(val) + 3), raw: String(Math.round(val) + 3), num: Math.round(val) + 3 },
            ],
            unit: 'cm',
          });
          return {
            title: 'Rueda apoyada contra un ladrillo o escalón (DECO)',
            unit: 'cm',
            params: { r: Math.max(4, Math.round(val)) },
            diagram: null,
            prompt: `Una rueda circular descansa sobre el piso horizontal y topa contra la esquina superior de un bloque rectangular de $${h}\\text{ cm}$ de altura. Si la distancia horizontal entre el punto de apoyo en el piso y la cara vertical del bloque es $${d}\\text{ cm}$, calcula el radio $R$ de la rueda.`,
            answerNum: val,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Teorema de Pitágoras con el radio', tex: '(R - h)^2 + d^2 = R^2 \\implies R = \\frac{d^2 + h^2}{2h}', note: 'El centro $O$ está a altura $R$ sobre el piso.' },
            ],
            steps: [
              { title: 'Plantear Pitágoras', text: 'La diferencia vertical hasta la esquina es $R - h$ y la horizontal es $d$:', tex: `(R - ${h})^2 + ${d}^2 = R^2` },
              { title: 'Despejar $R$', text: 'Al expandir se cancela $R^2$:', tex: `${2 * h}R = ${d * d} + ${h * h} = ${num} \\implies R = ${texAns}\\text{ cm}` },
            ],
            tip: 'Al expandir $(R - h)^2 + d^2 = R^2$, el término $R^2$ se cancela de inmediato y queda $R = \\frac{d^2 + h^2}{2h}$.',
            hint: `R = (${d}² + ${h}²)/(2·${h}) = ${rawAns} cm.`,
            ...opt,
          };
        }

        if (targetId === 'cuadrado_circ_radio') {
          const aVals = [];
          for (let a = 4; a <= 40; a++) aVals.push(a); // 37 valores
          const a = pickOne(aVals);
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
            unit: 'cm',
            params: { r: Math.max(3, Math.round(num / 8)) },
            diagram: isDeco ? null : {
              type: 'pdf3_met_tang_cuad',
              data: { mode: 'cuad_circ', a, aLabel: `${a}`, xLabel: 'x' },
            },
            prompt: `Una circunferencia pasa por dos vértices consecutivos $B$ y $C$ de un cuadrado $ABCD$ de lado $${a}\\text{ cm}$ y es tangente al lado opuesto $AD$ en $T$. Halla el radio $x$ de la circunferencia.`,
            answerNum: num / 8,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Pitágoras por simetría en el cuadrado', tex: '(a - R)^2 + \\left(\\frac{a}{2}\\right)^2 = R^2 \\implies R = \\frac{5a}{8}', note: 'El centro $O$ equidista $\\frac{a}{2}$ de $AB$ y $CD$.' },
            ],
            steps: [
              { title: 'Plantear el triángulo rectángulo hacia el vértice $B$', text: `La distancia de $O$ a $BC$ es $${a} - x$ y de $O$ a $AB$ es $\\frac{${a}}{2}$:`, tex: `(${a} - x)^2 + \\left(\\frac{${a}}{2}\\right)^2 = x^2` },
              { title: 'Despejar $x$', text: 'Al cancelar $x^2$ resulta la relación clásica $\\frac{5a}{8}$:', tex: `x = \\frac{5(${a})}{8} = ${texAns}\\text{ cm}` },
            ],
            tip: 'Propiedad fija PUCP: el radio de esta circunferencia siempre es $\\frac{5}{8}$ del lado del cuadrado.',
            hint: `x = 5(${a})/8 = ${rawAns} cm.`,
            ...opt,
          };
        }

        // targetId === 'tangente_comun_ext'
        const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
        const tuples = [];
        for (const [a0, b0, c0] of triples) {
          for (let k = 1; k <= 4; k++) {
            const diffR = k * a0;
            const t = k * b0;
            const d = k * c0;
            const r = Math.max(2, Math.floor((d - diffR - 2) / 3));
            const R = r + diffR;
            if (d > R + r) tuples.push({ R, r, d, t, diffR });
          }
        }
        const { R, r, d, t, diffR } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: String(t),
          correctRaw: String(t),
          correctNum: t,
          distractors: [d - (R - r), R + r, t + 2, Math.max(2, t - 3)],
          unit: 'cm',
        });
        return {
          title: 'Tangente común exterior a dos circunferencias',
          unit: 'cm',
          params: { r: R, r2: r },
          diagram: isDeco ? null : {
            type: 'pdf3_met_tang_cuad',
            data: { mode: 'tang_ext', R, r, d, RLabel: `${R}`, rLabel: `${r}`, dLabel: `${d}`, xLabel: 'x' },
          },
          prompt: `Dos circunferencias exteriores de radios $R = ${R}\\text{ cm}$ y $r = ${r}\\text{ cm}$ tienen sus centros separados por una distancia $O_1O_2 = ${d}\\text{ cm}$. Calcula la longitud del segmento tangente común exterior $T_1T_2 = x$.`,
          answerNum: t,
          answerRaw: String(t),
          formulasUsed: [
            { name: 'Tangente común exterior', tex: 'x = \\sqrt{d^2 - (R - r)^2}', note: 'Donde $d$ es la distancia entre centros.' },
          ],
          steps: [
            { title: 'Aplicar Pitágoras con la diferencia de radios', text: `La diferencia de radios es $R - r = ${R} - ${r} = ${diffR}\\text{ cm}$:`, tex: `x = \\sqrt{${d}^2 - ${diffR}^2} = \\sqrt{${d * d - diffR * diffR}} = ${t}\\text{ cm}` },
          ],
          tip: 'Usa $(R - r)$ en tangente común EXTERIOR y $(R + r)$ solo en tangente común INTERIOR.',
          hint: `x = √(${d}² − (${R}−${r})²) = ${t} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf3_met_circ_potencia',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['teorema_cuerdas', 'teorema_tangente', 'teorema_secantes'],
      title: 'Potencia de un punto: cuerdas, tangente y secantes',
      graphKey: 'circunferencia',
      unit: 'cm',
      tex: 'AE\\cdot EB = CE\\cdot ED,\\; PT^2 = PA\\cdot PB,\\; PA\\cdot PB = PC\\cdot PD',
      build({ isDeco, targetId }) {
        if (targetId === 'teorema_tangente') {
          const tuples = [];
          for (let pa = 3; pa <= 12; pa++) {
            for (let ab = 4; ab <= 16; ab++) {
              if (tuples.length < 36) {
                const pb = pa + ab;
                tuples.push({ pa, ab, pb, sq: pa * pb, sim: simplifySqrt(pa * pb) });
              }
            }
          }
          const { pa, ab, pb, sq, sim } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: sim.tex,
            correctRaw: sim.raw,
            correctNum: sim.num,
            distractors: [
              { tex: simplifySqrt(pa * ab).tex, raw: simplifySqrt(pa * ab).raw, num: Math.sqrt(pa * ab) },
              { tex: formatFrac(pa + pb, 2), raw: formatFracRaw(pa + pb, 2), num: (pa + pb) / 2 },
              { tex: String(ab), raw: String(ab), num: ab },
              { tex: String(pb), raw: String(pb), num: pb },
            ],
            unit: 'cm',
          });
          return {
            title: 'Teorema de la tangente y la secante',
            unit: 'cm',
            params: { r: 6 },
            diagram: isDeco ? null : {
              type: 'pdf3_met_potencia',
              data: { mode: 'tangente', ptLabel: 'x', paLabel: `${pa}`, abLabel: `${ab}` },
            },
            prompt: `Desde un punto exterior $P$ se trazan la tangente $PT$ ($T$ punto de tangencia) y la secante $PAB$ a una circunferencia. Si $PA = ${pa}\\text{ cm}$ y $AB = ${ab}\\text{ cm}$, calcula $PT = x$.`,
            answerNum: sim.num,
            answerRaw: sim.raw,
            formulasUsed: [
              { name: 'Teorema de la tangente y secante', tex: 'PT^2 = PA \\cdot PB', note: 'Donde $PB = PA + AB$ es la secante completa.' },
            ],
            steps: [
              { title: 'Calcular la secante completa $PB$', text: 'Sumamos $PA + AB$:', tex: `PB = ${pa} + ${ab} = ${pb}\\text{ cm}` },
              { title: 'Aplicar potencia desde $P$', text: 'Sustituimos en $x^2 = PA \\cdot PB$:', tex: `x = \\sqrt{${pa} \\cdot ${pb}} = \\sqrt{${sq}} = ${sim.tex}\\text{ cm}` },
            ],
            tip: 'Error clásico: multiplicar $PA \\cdot AB$ en lugar de $PA \\cdot PB$. Siempre incluye toda la secante.',
            hint: `PT = √(${pa}·${pb}) = ${sim.raw} cm.`,
            ...opt,
          };
        }

        if (targetId === 'teorema_secantes') {
          const tuples = [];
          for (let pa = 3; pa <= 9; pa++) {
            for (let ab = 3; ab <= 12; ab++) {
              for (let pc = 2; pc < pa + ab; pc++) {
                const pb = pa + ab;
                if ((pa * pb) % pc === 0) {
                  const pd = (pa * pb) / pc;
                  const cd = pd - pc;
                  if (cd >= 2 && cd <= 28 && tuples.length < 36) {
                    tuples.push({ pa, ab, pb, pc, cd, pd });
                  }
                }
              }
            }
          }
          const { pa, ab, pb, pc, cd, pd } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(cd),
            correctRaw: String(cd),
            correctNum: cd,
            distractors: [pd, Math.round((pa * ab) / pc) || cd + 3, cd + 4, Math.max(1, cd - 2)],
            unit: 'cm',
          });
          return {
            title: 'Teorema de las dos secantes',
            unit: 'cm',
            params: { r: 6 },
            diagram: isDeco ? null : {
              type: 'pdf3_met_potencia',
              data: { mode: 'secantes', paLabel: `${pa}`, abLabel: `${ab}`, pcLabel: `${pc}`, cdLabel: 'x' },
            },
            prompt: `Desde un punto exterior $P$ se trazan las secantes $PAB$ y $PCD$ a una circunferencia. Si $PA = ${pa}\\text{ cm}$, $AB = ${ab}\\text{ cm}$ y $PC = ${pc}\\text{ cm}$, calcula $CD = x$.`,
            answerNum: cd,
            answerRaw: String(cd),
            formulasUsed: [
              { name: 'Teorema de las secantes', tex: 'PA \\cdot PB = PC \\cdot PD', note: 'El producto del tramo externo por la secante completa es constante.' },
            ],
            steps: [
              { title: 'Hallar la secante completa $PB$', text: 'Sumamos $PA + AB$:', tex: `PB = ${pa} + ${ab} = ${pb}\\text{ cm}` },
              { title: 'Despejar $PD$ y luego $CD$', text: 'Aplicamos $PA\\cdot PB = PC\\cdot PD$:', tex: `${pa} \\cdot ${pb} = ${pc} \\cdot PD \\implies PD = ${pd}\\text{ cm} \\implies x = ${pd} - ${pc} = ${cd}\\text{ cm}` },
            ],
            tip: 'Con secantes siempre despeja primero la secante total $PD$ y al final resta el tramo exterior $PC$.',
            hint: `PD = (${pa}·${pb})/${pc} = ${pd} → x = ${pd} − ${pc} = ${cd} cm.`,
            ...opt,
          };
        }

        // targetId === 'teorema_cuerdas'
        const tuples = [];
        for (let ae = 3; ae <= 10; ae++) {
          for (let eb = 4; eb <= 12; eb++) {
            for (let ce = 2; ce <= 9; ce++) {
              const num = ae * eb;
              if (ae !== ce && eb !== ce && tuples.length < 36) {
                const g = gcd(num, ce);
                tuples.push({
                  ae,
                  eb,
                  ce,
                  num,
                  val: num / ce,
                  texAns: formatFrac(num, ce),
                  rawAns: g === ce ? String(num / ce) : `${num / g}/${ce / g}`,
                });
              }
            }
          }
        }
        const { ae, eb, ce, num, val, texAns, rawAns } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: texAns,
          correctRaw: rawAns,
          correctNum: val,
          distractors: [
            { tex: formatFrac(ae + eb, 2), raw: formatFracRaw(ae + eb, 2), num: (ae + eb) / 2 },
            { tex: formatFrac(ce * eb, ae), raw: formatFracRaw(ce * eb, ae), num: (ce * eb) / ae },
            { tex: String(ae + eb - ce > 0 ? ae + eb - ce : ae + eb), raw: String(ae + eb - ce > 0 ? ae + eb - ce : ae + eb), num: ae + eb - ce > 0 ? ae + eb - ce : ae + eb },
            { tex: String(Math.round(val) + 3), raw: String(Math.round(val) + 3), num: Math.round(val) + 3 },
          ],
          unit: 'cm',
        });
        return {
          title: 'Teorema de las cuerdas secantes',
          unit: 'cm',
          params: { r: 6 },
          diagram: isDeco ? null : {
            type: 'pdf3_met_potencia',
            data: { mode: 'cuerdas', aeLabel: `${ae}`, ebLabel: `${eb}`, ceLabel: `${ce}`, edLabel: 'x' },
          },
          prompt: `En una circunferencia, las cuerdas $AB$ y $CD$ se cortan en el punto interior $E$. Si $AE = ${ae}\\text{ cm}$, $EB = ${eb}\\text{ cm}$ y $CE = ${ce}\\text{ cm}$, calcula $ED = x$.`,
          answerNum: val,
          answerRaw: rawAns,
          formulasUsed: [
            { name: 'Teorema de las cuerdas', tex: 'AE \\cdot EB = CE \\cdot ED', note: 'El producto de los segmentos determinados en cada cuerda es igual.' },
          ],
          steps: [
            { title: 'Igualar los productos de segmentos', text: 'Aplicamos $AE \\cdot EB = CE \\cdot ED$:', tex: `${ae} \\cdot ${eb} = ${ce} \\cdot x \\implies x = \\frac{${num}}{${ce}} = ${texAns}\\text{ cm}` },
          ],
          tip: 'Multiplica siempre los dos tramos de una misma cuerda e iguala al producto de los dos tramos de la otra.',
          hint: `x = (${ae}·${eb})/${ce} = ${rawAns} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf3_met_inradio_rombo_trap',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['rombo_diametro_mn', 'trapecio_iso_inradio'],
      title: 'Inradio en rombo y trapecio isósceles circunscrito',
      graphKey: 'cuadrilatero',
      unit: 'cm',
      tex: '2r = 2\\sqrt{m\\cdot n},\\; r = \\frac{\\sqrt{B\\cdot b}}{2}',
      build({ isDeco, targetId }) {
        if (targetId === 'trapecio_iso_inradio') {
          const tuples = [];
          for (let p = 2; p <= 7; p++) {
            for (let q = 1; q < p; q++) {
              for (let k = 1; k <= 3; k++) {
                const B = p * p * k * 2;
                const b = q * q * k * 2;
                const r = p * q * k;
                if (B <= 98 && tuples.length < 36) tuples.push({ B, b, r });
              }
            }
          }
          const { B, b, r } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(r),
            correctRaw: String(r),
            correctNum: r,
            distractors: [2 * r, Math.round((B + b) / 4), Math.max(2, Math.round((B - b) / 2)), r + 3],
            unit: 'cm',
          });
          return {
            title: 'Inradio de un trapecio isósceles circunscrito',
            unit: 'cm',
            graphKey: 'trapecio',
            params: { B, b, h: 2 * r },
            diagram: isDeco ? null : {
              type: 'pdf3_met_rombo_trap',
              data: { mode: 'trap_iso_inradio', b, B, bLabel: `${b}`, BLabel: `${B}`, xLabel: 'x' },
            },
            prompt: `En un trapecio isósceles $ABCD$ circunscrito a una circunferencia, sus bases miden $BC = ${b}\\text{ cm}$ y $AD = ${B}\\text{ cm}$. Calcula el radio $x$ de la circunferencia inscrita.`,
            answerNum: r,
            answerRaw: String(r),
            formulasUsed: [
              { name: 'Altura e inradio de trapecio isósceles circunscrito', tex: '2r = \\sqrt{B \\cdot b} \\implies r = \\frac{\\sqrt{B \\cdot b}}{2}', note: 'La altura del trapecio equivale al diámetro $2r$.' },
            ],
            steps: [
              { title: 'Calcular la altura $2r$ como media geométrica', text: 'Por Pitot y Pitágoras en el trapecio isósceles circunscrito:', tex: `2x = \\sqrt{${B} \\cdot ${b}} = \\sqrt{${B * b}} = ${2 * r}\\text{ cm}` },
              { title: 'Dividir entre $2$', text: 'Obtenemos el radio inscrito:', tex: `x = \\frac{${2 * r}}{2} = ${r}\\text{ cm}` },
            ],
            tip: 'Atajo PUCP: en un trapecio isósceles circunscrito, $2r = \\sqrt{Bb}$, por lo que $r = \\frac{\\sqrt{Bb}}{2}$.',
            hint: `x = √(${B}·${b})/2 = ${r} cm.`,
            ...opt,
          };
        }

        // targetId === 'rombo_diametro_mn'
        const tuples = [];
        for (let p = 2; p <= 6; p++) {
          for (let q = 1; q < p; q++) {
            for (let k = 1; k <= 3; k++) {
              const m = q * q * k;
              const n = p * p * k;
              const r = p * q * k;
              if (n <= 48 && tuples.length < 36) tuples.push({ m, n, r, diam: 2 * r });
            }
          }
        }
        const { m, n, r, diam } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: String(diam),
          correctRaw: String(diam),
          correctNum: diam,
          distractors: [r, m + n, Math.max(2, n - m), diam + 4],
          unit: 'cm',
        });
        return {
          title: 'Diámetro de la circunferencia inscrita en un rombo',
          unit: 'cm',
          params: { a: m + n, b: m + n, h: diam },
          diagram: isDeco ? null : {
            type: 'pdf3_met_rombo_trap',
            data: { mode: 'rombo_inradio', m, n, mLabel: `${m}`, nLabel: `${n}`, xLabel: 'x' },
          },
          prompt: `En un rombo $ABCD$ se inscribe una circunferencia. El punto de tangencia $T$ sobre el lado $AB$ lo divide en segmentos de $AT = ${m}\\text{ cm}$ y $TB = ${n}\\text{ cm}$. Calcula el diámetro $x$ de la circunferencia.`,
          answerNum: diam,
          answerRaw: String(diam),
          formulasUsed: [
            { name: 'Relación métrica de la altura en $\\triangle AOB$', tex: 'r^2 = m \\cdot n', note: 'Las semidiagonales del rombo son perpendiculares en $O$, y $OT = r$ es la altura relativa a la hipotenusa $AB$.' },
            { name: 'Diámetro', tex: 'D = 2r', note: 'El diámetro es el doble del radio.' },
          ],
          steps: [
            { title: 'Hallar el radio $r$ por relaciones métricas', text: 'En el triángulo rectángulo $AOB$:', tex: `r = \\sqrt{${m} \\cdot ${n}} = \\sqrt{${m * n}} = ${r}\\text{ cm}` },
            { title: 'Multiplicar por $2$ para el diámetro', text: 'Como se pide el diámetro $x = 2r$:', tex: `x = 2(${r}) = ${diam}\\text{ cm}` },
          ],
          tip: 'Cuidado en examen: $\\sqrt{mn}$ es solo el radio $r$; multiplica por $2$ cuando pidan el diámetro o la altura del rombo.',
          hint: `r = √(${m}·${n}) = ${r} cm → D = 2r = ${diam} cm.`,
          ...opt,
        };
      },
    },

    // Cap. 2: Polígonos y Polígonos Regulares (5–8)
    {
      tplId: 'pdf3_poli_diagonales_angulos',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['razon_int_ext', 'diag_multiplo_lados', 'diag_vertices_consec'],
      title: 'Diagonales y ángulos de polígonos convexos y regulares',
      graphKey: 'poligono',
      unit: '',
      tex: 'D = \\frac{n(n - 3)}{2},\\; D_v = v\\cdot n - \\frac{(v+1)(v+2)}{2}',
      build({ targetId }) {
        if (targetId === 'diag_multiplo_lados') {
          const tuples = [];
          for (let k = 2; k <= 14; k++) {
            const n = 2 * k + 3;
            const d = (n * (n - 3)) / 2;
            const si = 180 * (n - 2);
            tuples.push({ k, n, d, si });
          }
          const { k, n, d, si } = pickOne(tuples);
          const askSi = pickOne([true, false]);
          if (askSi) {
            const opt = buildSmartOptions({
              correctTex: String(si),
              correctRaw: String(si),
              correctNum: si,
              distractors: [180 * n, 180 * (n - 3), si + 180, Math.max(180, si - 180)],
              unit: '°',
            });
            return {
              title: 'Polígono cuyas diagonales son múltiplo de sus lados',
              unit: '°',
              params: { n, a: 4 },
              diagram: null,
              prompt: `En un polígono convexo, el número total de diagonales es igual a $${k}$ veces el número de lados. Calcula la suma de las medidas de sus ángulos interiores.`,
              answerNum: si,
              answerRaw: String(si),
              formulasUsed: [
                { name: 'Total de diagonales', tex: 'D = \\frac{n(n - 3)}{2}', note: 'Igualamos $D = k\\cdot n$.' },
                { name: 'Suma de ángulos interiores', tex: 'S_i = 180^\\circ(n - 2)', note: 'Para todo polígono convexo de $n$ lados.' },
              ],
              steps: [
                { title: 'Hallar el número de lados $n$', text: `Igualamos $\\frac{n(n-3)}{2} = ${k}n$ y cancelamos $n > 0$:`, tex: `n - 3 = ${2 * k} \\implies n = ${n}\\text{ lados}` },
                { title: 'Calcular $S_i$', text: 'Reemplazamos $n$ en $180^\\circ(n - 2)$:', tex: `S_i = 180^\\circ(${n} - 2) = ${si}^\\circ` },
              ],
              tip: 'Si $D = k\\cdot n$, el número de lados siempre es $n = 2k + 3$.',
              hint: `n = 2(${k}) + 3 = ${n} → S_i = 180°(${n}−2) = ${si}°.`,
              ...opt,
            };
          }

          const opt = buildSmartOptions({
            correctTex: String(n),
            correctRaw: String(n),
            correctNum: n,
            distractors: [d, 2 * k, n + 2, Math.max(4, n - 2)],
            unit: '',
          });
          return {
            title: 'Número de lados cuando las diagonales son múltiplo de $n$',
            unit: '',
            params: { n, a: 4 },
            diagram: null,
            prompt: `El número total de diagonales de un polígono convexo es $${k}$ veces su número de lados. ¿Cuántos lados tiene el polígono?`,
            answerNum: n,
            answerRaw: String(n),
            formulasUsed: [
              { name: 'Total de diagonales', tex: '\\frac{n(n - 3)}{2} = k \\cdot n', note: 'Al cancelar $n$, queda una ecuación lineal inmediata.' },
            ],
            steps: [
              { title: 'Despejar $n$', text: `Simplificamos $n$ en ambos lados:`, tex: `\\frac{n - 3}{2} = ${k} \\implies n = ${n}` },
            ],
            tip: 'Cuando $D = k\\cdot n$, nunca multipliques por $n$ para hacer cuadrática: simplifica $n$ directo.',
            hint: `(n−3)/2 = ${k} → n = ${n}.`,
            ...opt,
          };
        }

        if (targetId === 'diag_vertices_consec') {
          const tuples = [];
          for (let v = 3; v <= 6; v++) {
            for (let n = v + 5; n <= v + 14; n++) {
              const dv = v * n - ((v + 1) * (v + 2)) / 2;
              if (dv >= 18 && tuples.length < 36) tuples.push({ v, n, dv });
            }
          }
          const { v, n, dv } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(n),
            correctRaw: String(n),
            correctNum: n,
            distractors: [n + 2, Math.max(4, n - 2), n + v, dv],
            unit: '',
          });
          return {
            title: 'Diagonales trazadas desde $v$ vértices consecutivos',
            unit: '',
            params: { n, a: 4 },
            diagram: null,
            prompt: `Desde $${v}$ vértices consecutivos de un polígono convexo se pueden trazar en total $${dv}$ diagonales. ¿Cuántos lados tiene dicho polígono?`,
            answerNum: n,
            answerRaw: String(n),
            formulasUsed: [
              { name: 'Diagonales desde $v$ vértices consecutivos', tex: 'D_v = v\\cdot n - \\frac{(v + 1)(v + 2)}{2}', note: 'Válida cuando $n > v + 2$.' },
            ],
            steps: [
              { title: 'Sustituir $v$ y $D_v$ en la fórmula', text: `Con $v = ${v}$ y $D_v = ${dv}$:`, tex: `${dv} = ${v}n - \\frac{${v + 1} \\cdot ${v + 2}}{2} = ${v}n - ${((v + 1) * (v + 2)) / 2}` },
              { title: 'Despejar $n$', text: 'Sumamos y dividimos:', tex: `${v}n = ${v * n} \\implies n = ${n}` },
            ],
            tip: 'La fórmula $D_v = vn - \\frac{(v+1)(v+2)}{2}$ evita sumar vértice por vértice $(n-3) + (n-3) + (n-4) + \\dots$.',
            hint: `${v}n − ${((v + 1) * (v + 2)) / 2} = ${dv} → n = ${n}.`,
            ...opt,
          };
        }

        // targetId === 'razon_int_ext'
        const kVals = [];
        for (let k = 2; k <= 12; k++) kVals.push(k);
        const k = pickOne(kVals);
        const n = 2 * (k + 1);
        const d = (n * (n - 3)) / 2;
        const opt = buildSmartOptions({
          correctTex: String(d),
          correctRaw: String(d),
          correctNum: d,
          distractors: [n, n * (n - 3), ((n + 2) * (n - 1)) / 2, d + n],
          unit: '',
        });
        return {
          title: 'Polígono regular: razón entre ángulo interior y exterior',
          unit: '',
          params: { n, a: 4 },
          diagram: null,
          prompt: `En un polígono regular, la medida de un ángulo interior es $${k}$ veces la medida de un ángulo exterior. ¿Cuántas diagonales tiene en total?`,
          answerNum: d,
          answerRaw: String(d),
          formulasUsed: [
            { name: 'Par lineal en polígono regular', tex: 'i + e = 180^\\circ,\\; e = \\frac{360^\\circ}{n}', note: 'Con $i = k\\cdot e$ se obtiene $n = 2(k + 1)$.' },
            { name: 'Total de diagonales', tex: 'D = \\frac{n(n - 3)}{2}', note: 'Número total de diagonales.' },
          ],
          steps: [
            { title: 'Hallar el número de lados $n$', text: `De $${k}e + e = 180^\\circ$ resulta $e = \\frac{180^\\circ}{${k + 1}}$, por lo que:`, tex: `n = \\frac{360^\\circ}{e} = 2(${k + 1}) = ${n}` },
            { title: 'Calcular el total de diagonales', text: `Sustituimos $n = ${n}$:`, tex: `D = \\frac{${n}(${n} - 3)}{2} = ${d}` },
          ],
          tip: 'Si $i = k\\cdot e$ en un polígono regular, siempre se cumple $n = 2(k + 1)$.',
          hint: `n = 2(${k}+1) = ${n} → D = ${n}(${n}−3)/2 = ${d}.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf3_poli_adyacentes_equiang',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['dos_regulares_tri', 'hexagono_equiangulo_bf', 'octogono_equiangulo_ad'],
      title: 'Polígonos regulares adyacentes y polígonos equiángulos',
      graphKey: 'poligono',
      unit: '°',
      tex: 'x = \\frac{e_1 + e_2}{2},\\; BF = AB\\sqrt{3}',
      build({ isDeco, targetId }) {
        if (targetId === 'hexagono_equiangulo_bf') {
          const tuples = [];
          for (let ab = 3; ab <= 14; ab++) {
            for (let cd = 2; cd < 2 * ab - 1; cd++) {
              const de = 2 * ab - cd;
              if (de >= 2 && tuples.length < 36) {
                tuples.push({ ab, bc: ab + 2, cd, de });
              }
            }
          }
          const { ab, bc, cd, de } = pickOne(tuples);
          const texAns = `${ab}\\sqrt{3}`;
          const rawAns = `${ab}√3`;
          const numAns = ab * Math.sqrt(3);
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: numAns,
            distractors: [
              { tex: String(2 * ab), raw: String(2 * ab), num: 2 * ab },
              { tex: `${ab}\\sqrt{2}`, raw: `${ab}√2`, num: ab * Math.SQRT2 },
              { tex: String(ab + cd), raw: String(ab + cd), num: ab + cd },
              { tex: `${2 * ab}\\sqrt{3}`, raw: `${2 * ab}√3`, num: 2 * ab * Math.sqrt(3) },
            ],
            unit: 'cm',
          });
          return {
            title: 'Diagonal $BF$ en hexágono equiángulo',
            unit: 'cm',
            params: { n: 6, a: ab },
            diagram: isDeco ? null : {
              type: 'pdf3_poli_equiangulo',
              data: { mode: 'hexagono', ab, bc, cd, de, abLabel: `${ab}`, bcLabel: `${bc}`, cdLabel: `${cd}`, deLabel: `${de}`, xLabel: 'x' },
            },
            prompt: `En un hexágono equiángulo $ABCDEF$, sus lados consecutivos miden $AB = ${ab}\\text{ cm}$, $BC = ${bc}\\text{ cm}$, $CD = ${cd}\\text{ cm}$ y $DE = ${de}\\text{ cm}$. Calcula la longitud de la diagonal $BF = x$.`,
            answerNum: numAns,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Proyección de lados paralelos en hexágono de $120^\\circ$', tex: 'FA + AB = CD + DE', note: 'Al prolongar lados alternos se forma un triángulo equilátero.' },
              { name: 'Triángulo isósceles de $120^\\circ$', tex: 'BF = AB\\sqrt{3}', note: 'Cuando $FA = AB$ y $m\\angle FAB = 120^\\circ$, la base mide $AB\\sqrt{3}$.' },
            ],
            steps: [
              { title: 'Hallar el lado $FA$', text: 'Por suma de lados del triángulo equilátero envolvente, $FA + AB = CD + DE$:', tex: `FA + ${ab} = ${cd} + ${de} = ${2 * ab} \\implies FA = ${ab}\\text{ cm}` },
              { title: 'Calcular $BF$ en $\\triangle FAB$ ($120^\\circ$)', text: `Como $FA = AB = ${ab}\\text{ cm}$ y $m\\angle FAB = 120^\\circ$:`, tex: `x = BF = ${ab}\\sqrt{3}\\text{ cm}` },
            ],
            tip: 'En todo hexágono equiángulo ($120^\\circ$), las sumas de pares de lados adyacentes opuestos son iguales ($FA+AB = CD+DE$).',
            hint: `FA = ${cd}+${de}−${ab} = ${ab} cm → BF = ${ab}√3 cm.`,
            ...opt,
          };
        }

        if (targetId === 'octogono_equiangulo_ad') {
          const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [12, 16, 20]];
          const tuples = [];
          for (const [leg1, leg2, hyp] of triples) {
            for (let k = 1; k <= Math.min(leg1 - 1, leg2 - 1); k++) {
              const a = leg1 - k;
              const c = leg2 - k;
              if (a >= 2 && c >= 2 && tuples.length < 36) {
                tuples.push({ a, k, c, ad: hyp, leg1, leg2 });
              }
            }
          }
          const { a, k, c, ad, leg1, leg2 } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(ad),
            correctRaw: String(ad),
            correctNum: ad,
            distractors: [a + c + k, Math.max(3, ad - 2), ad + 3, leg1 + leg2],
            unit: 'cm',
          });
          return {
            title: 'Segmento $AD$ en octógono equiángulo',
            unit: 'cm',
            params: { n: 8, a },
            diagram: isDeco ? null : {
              type: 'pdf3_poli_equiangulo',
              data: { mode: 'octogono', a, k, c, abLabel: `${a}`, bcLabel: `${k}√2`, cdLabel: `${c}`, xLabel: 'x' },
            },
            prompt: `En un octógono equiángulo $ABCDEFGH$, tres lados consecutivos miden $AB = ${a}\\text{ cm}$, $BC = ${k}\\sqrt{2}\\text{ cm}$ y $CD = ${c}\\text{ cm}$. Calcula $AD = x$.`,
            answerNum: ad,
            answerRaw: String(ad),
            formulasUsed: [
              { name: 'Ángulos de $135^\\circ$ y proyección a $45^\\circ$', tex: 'AD = \\sqrt{(a + k)^2 + (c + k)^2}', note: 'Al prolongar $AB$ y $DC$ forman $90^\\circ$, dejando un triángulo rectángulo isósceles de hipotenusa $k\\sqrt{2}$ y catetos $k$.' },
            ],
            steps: [
              { title: 'Prolongar $AB$ y $DC$ hasta cortarse en $P$', text: `Como los ángulos exteriores del octógono equiángulo miden $45^\\circ$, $\\triangle BPC$ es rectángulo isósceles de hipotenusa $BC = ${k}\\sqrt{2}\\text{ cm}$, luego $BP = PC = ${k}\\text{ cm}$.` },
              { title: 'Aplicar Pitágoras en $\\triangle APD$', text: `Los catetos miden $AP = ${a} + ${k} = ${leg1}\\text{ cm}$ y $PD = ${c} + ${k} = ${leg2}\\text{ cm}$:`, tex: `x = AD = \\sqrt{${leg1}^2 + ${leg2}^2} = ${ad}\\text{ cm}` },
            ],
            tip: 'En todo octógono equiángulo, prolongar dos lados separados por un lado $k\\sqrt{2}$ forma un triángulo rectángulo de catetos $k$ y $k$.',
            hint: `AP = ${leg1}, PD = ${leg2} → AD = √(${leg1}² + ${leg2}²) = ${ad} cm.`,
            ...opt,
          };
        }

        // targetId === 'dos_regulares_tri'
        const pairs = [];
        for (let n1 = 3; n1 <= 10; n1++) {
          for (let n2 = n1 + 1; n2 <= 12; n2++) {
            if (360 % n1 === 0 && 360 % n2 === 0) {
              const e1 = 360 / n1;
              const e2 = 360 / n2;
              if ((e1 + e2) % 2 === 0 && e1 + e2 < 180) {
                pairs.push({ n1, n2, e1, e2, x: 90 - (e1 + e2) / 2 });
              }
            }
          }
        }
        const { n1, n2, e1, e2, x } = pickOne(pairs);
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [e1 + e2, 180 - (e1 + e2), Math.max(5, Math.abs(e1 - e2)), x + 8],
          unit: '°',
        });
        return {
          title: 'Dos polígonos regulares adyacentes',
          unit: '°',
          params: { n: n2, a: 4 },
          diagram: isDeco ? null : {
            type: 'pdf3_poli_dos_regulares',
            data: { mode: 'tri_iso', n1, n2, xLabel: 'x' },
          },
          prompt: `Dos polígonos regulares de $${n1}$ y $${n2}$ lados comparten un lado común $AB$. Si $P$ y $Q$ son los vértices adyacentes a $B$ en cada polígono (hacia el exterior común), calcula la medida del ángulo basal $x = m\\angle BPQ$ en el triángulo $PBQ$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Ángulos alrededor de $B$', tex: 'm\\angle PBQ = e_1 + e_2 = \\frac{360^\\circ}{n_1} + \\frac{360^\\circ}{n_2}', note: 'El ángulo de abertura entre los lados $BP$ y $BQ$ es la suma de ambos ángulos exteriores.' },
            { name: 'Triángulo isósceles $PBQ$', tex: 'x = \\frac{180^\\circ - m\\angle PBQ}{2}', note: 'Como $BP = AB = BQ$, el triángulo $PBQ$ es isósceles.' },
          ],
          steps: [
            { title: 'Calcular los ángulos interiores o exteriores en $B$', text: `Los ángulos exteriores miden $e_1 = \\frac{360^\\circ}{${n1}} = ${e1}^\\circ$ y $e_2 = \\frac{360^\\circ}{${n2}} = ${e2}^\\circ$.` },
            { title: 'Hallar el ángulo $m\\angle PBQ$ y el basal $x$', text: `La abertura exterior en $B$ es $360^\\circ - (i_1 + i_2) = e_1 + e_2$:`, tex: `m\\angle PBQ = ${e1}^\\circ + ${e2}^\\circ = ${e1 + e2}^\\circ \\implies x = \\frac{180^\\circ - ${e1 + e2}^\\circ}{2} = ${x}^\\circ` },
          ],
          tip: 'En un vértice compartido, la abertura exterior siempre es $e_1 + e_2$, y el ángulo basal del triángulo isósceles vale $90^\\circ - \\frac{e_1 + e_2}{2}$.',
          hint: `∠PBQ = ${e1}° + ${e2}° = ${e1 + e2}° → x = (180° − ${e1 + e2}°)/2 = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf3_poli_reg_inscritos',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['secantes_lados_ln', 'semicirc_lados_ln', 'circunradio_tri_ln'],
      title: 'Polígonos regulares inscritos en circunferencia y semicircunferencia',
      graphKey: 'circunferencia',
      unit: '°',
      tex: 'm\\widehat{AB} = \\frac{360^\\circ}{n},\\; x = \\frac{m\\widehat{CE} - m\\widehat{BD}}{2}',
      build({ isDeco, targetId }) {
        if (targetId === 'semicirc_lados_ln') {
          const tuples = [];
          const ns = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18];
          for (const n1 of ns) {
            for (const n2 of ns) {
              const a1 = 360 / n1;
              const a2 = 360 / n2;
              if (a1 + a2 < 170) {
                const cd = 180 - a1 - a2;
                const x = (a1 - cd) / 2;
                if (x >= 6 && Number.isInteger(x)) {
                  tuples.push({ n1, n2, a1, a2, cd, x });
                }
              }
            }
          }
          const { n1, n2, a1, a2, cd, x } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(x),
            correctRaw: String(x),
            correctNum: x,
            distractors: [cd / 2, Math.round(a2 / 2), x + 6, Math.max(2, x - 4)],
            unit: '°',
          });
          return {
            title: 'Cuerdas de polígonos regulares en semicircunferencia',
            unit: '°',
            params: { r: 6 },
            diagram: isDeco ? null : {
              type: 'pdf3_poli_reg_cuerdas',
              data: { mode: 'semicirc_ln', n1, n2, abLabel: `L${n1}`, bcLabel: `L${n2}`, xLabel: 'x' },
            },
            prompt: `En una semicircunferencia de diámetro $AD$, se trazan las cuerdas consecutivas $AB = L_{${n1}}$ y $BC = L_{${n2}}$ (lados de polígonos regulares de $${n1}$ y $${n2}$ lados inscritos en la circunferencia completa). Si las rectas $AD$ y $BC$ se cortan en $P$, calcula $x = m\\angle CPD$.`,
            answerNum: x,
            answerRaw: String(x),
            formulasUsed: [
              { name: 'Arco elemental de polígono regular', tex: 'm\\widehat{AB} = \\frac{360^\\circ}{n_1},\\; m\\widehat{BC} = \\frac{360^\\circ}{n_2}', note: 'Cada lado $L_n$ subtiende un arco de $\\frac{360^\\circ}{n}$.' },
              { name: 'Ángulo exterior en $P$', tex: 'x = \\frac{m\\widehat{AB} - m\\widehat{CD}}{2}', note: 'Donde $m\\widehat{CD} = 180^\\circ - m\\widehat{AB} - m\\widehat{BC}$.' },
            ],
            steps: [
              { title: 'Calcular los arcos $AB$, $BC$ y $CD$', text: `En la semicircunferencia de $180^\\circ$, $m\\widehat{AB} = ${a1}^\\circ$ y $m\\widehat{BC} = ${a2}^\\circ$, luego:`, tex: `m\\widehat{CD} = 180^\\circ - ${a1}^\\circ - ${a2}^\\circ = ${cd}^\\circ` },
              { title: 'Aplicar ángulo exterior en $P$', text: 'Tomamos la semidiferencia de los arcos $\\widehat{AB}$ y $\\widehat{CD}$:', tex: `x = \\frac{${a1}^\\circ - ${cd}^\\circ}{2} = ${x}^\\circ` },
            ],
            tip: 'Convierte al instante cada $L_n$ en su arco $\\frac{360^\\circ}{n}$ y usa $180^\\circ$ para hallar el arco faltante de la semicircunferencia.',
            hint: `m(AB)=${a1}°, m(BC)=${a2}° → m(CD)=${cd}° → x = (${a1}°−${cd}°)/2 = ${x}°.`,
            ...opt,
          };
        }

        if (targetId === 'circunradio_tri_ln') {
          const Rvals = [2, 3, 4, 5, 6, 8, 9, 10, 12];
          const cases = [
            { n: 3, mult: '√3', numMult: Math.sqrt(3), name: 'triángulo equilátero' },
            { n: 4, mult: '√2', numMult: Math.SQRT2, name: 'cuadrado' },
            { n: 6, mult: '', numMult: 1, name: 'hexágono regular' },
          ];
          const R = pickOne(Rvals);
          const c = pickOne(cases);
          const texAns = c.mult ? `${R}\\sqrt{${c.n === 3 ? 3 : 2}}` : String(R);
          const rawAns = c.mult ? `${R}${c.mult}` : String(R);
          const numAns = R * c.numMult;
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: numAns,
            distractors: [
              { tex: String(2 * R), raw: String(2 * R), num: 2 * R },
              { tex: `${2 * R}\\sqrt{2}`, raw: `${2 * R}√2`, num: 2 * R * Math.SQRT2 },
              { tex: `${R + 2}`, raw: `${R + 2}`, num: R + 2 },
              { tex: formatFrac(R, 2), raw: formatFracRaw(R, 2), num: R / 2 },
            ],
            unit: 'cm',
          });
          return {
            title: `Lado del ${c.name} inscrito`,
            unit: 'cm',
            params: { r: R },
            diagram: null,
            prompt: `Un ${c.name} está inscrito en una circunferencia de circunradio $R = ${R}\\text{ cm}$. Calcula la longitud de su lado $L_{${c.n}}$.`,
            answerNum: numAns,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Lados notables en función del circunradio $R$', tex: 'L_3 = R\\sqrt{3},\\; L_4 = R\\sqrt{2},\\; L_6 = R', note: 'Relaciones fundamentales de polígonos regulares inscritos.' },
            ],
            steps: [
              { title: `Aplicar la fórmula de $L_{${c.n}}$`, text: `Para un ${c.name} inscrito en una circunferencia de radio $R = ${R}\\text{ cm}$:`, tex: `L_{${c.n}} = ${texAns}\\text{ cm}` },
            ],
            tip: 'Memoriza la tríada de oro: $L_3 = R\\sqrt{3}$, $L_4 = R\\sqrt{2}$, $L_6 = R$.',
            hint: `L_${c.n} = ${rawAns} cm.`,
            ...opt,
          };
        }

        // targetId === 'secantes_lados_ln'
        const tuples = [];
        const ns = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18];
        for (const n1 of ns) {
          for (const n2 of ns) {
            if (n2 < n1) {
              const a1 = 360 / n1;
              const a2 = 360 / n2;
              const x = (a2 - a1) / 2;
              if (x >= 6 && Number.isInteger(x)) tuples.push({ n1, n2, a1, a2, x });
            }
          }
        }
        const { n1, n2, a1, a2, x } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [(a1 + a2) / 2, a2 - a1, x + 8, Math.max(2, x - 4)],
          unit: '°',
        });
        return {
          title: 'Secantes que determinan lados de polígonos regulares',
          unit: '°',
          params: { r: 6 },
          diagram: isDeco ? null : {
            type: 'pdf3_poli_reg_cuerdas',
            data: { mode: 'secantes_ln', n1, n2, bdLabel: `L${n1}`, ceLabel: `L${n2}`, xLabel: 'x' },
          },
          prompt: `Desde un punto exterior $P$ se trazan las secantes $PBC$ y $PDE$ a una circunferencia, de modo que las cuerdas $BD$ y $CE$ equivalen a los lados $L_{${n1}}$ y $L_{${n2}}$ de polígonos regulares inscritos. Calcula $x = m\\angle CPE$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Ángulo exterior entre secantes', tex: 'x = \\frac{m\\widehat{CE} - m\\widehat{BD}}{2}', note: 'Con $m\\widehat{CE} = \\frac{360^\\circ}{n_2}$ y $m\\widehat{BD} = \\frac{360^\\circ}{n_1}$.' },
          ],
          steps: [
            { title: 'Convertir los lados en arcos', text: `Calculamos ambos arcos:`, tex: `m\\widehat{CE} = \\frac{360^\\circ}{${n2}} = ${a2}^\\circ,\\quad m\\widehat{BD} = \\frac{360^\\circ}{${n1}} = ${a1}^\\circ` },
            { title: 'Calcular $x$ por semidiferencia', text: 'Aplicamos la fórmula del ángulo exterior:', tex: `x = \\frac{${a2}^\\circ - ${a1}^\\circ}{2} = ${x}^\\circ` },
          ],
          tip: 'Cada lado $L_n$ inscrito equivale a un arco de $\\frac{360^\\circ}{n}$ grados.',
          hint: `(${a2}° − ${a1}°)/2 = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf3_poli_reg_paralelas_deco',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['intermedio', 'avanzado', 'deco'],
      targets: ['cuerdas_paralelas_60_120', 'plaza_poligonal_deco'],
      title: 'Cuerdas paralelas $L_6$ y $L_3$ en la circunferencia',
      graphKey: 'circunferencia',
      unit: 'cm',
      tex: 'd = \\frac{R(\\sqrt{3} \\pm 1)}{2}',
      build({ isDeco, targetId }) {
        const sameSide = pickOne([true, false]);
        const ks = [];
        for (let k = 2; k <= 16; k += 2) ks.push(k);
        const k = pickOne(ks);
        const R = 2 * k;
        const texAns = sameSide ? `${k}(\\sqrt{3} - 1)` : `${k}(\\sqrt{3} + 1)`;
        const rawAns = sameSide ? `${k}(√3 - 1)` : `${k}(√3 + 1)`;
        const numAns = sameSide ? k * (Math.sqrt(3) - 1) : k * (Math.sqrt(3) + 1);
        const oppTex = sameSide ? `${k}(\\sqrt{3} + 1)` : `${k}(\\sqrt{3} - 1)`;
        const oppRaw = sameSide ? `${k}(√3 + 1)` : `${k}(√3 - 1)`;
        const oppNum = sameSide ? k * (Math.sqrt(3) + 1) : k * (Math.sqrt(3) - 1);

        const opt = buildSmartOptions({
          correctTex: texAns,
          correctRaw: rawAns,
          correctNum: numAns,
          distractors: [
            { tex: oppTex, raw: oppRaw, num: oppNum },
            { tex: `${2 * k}(\\sqrt{3} - 1)`, raw: `${2 * k}(√3 - 1)`, num: 2 * k * (Math.sqrt(3) - 1) },
            { tex: `${k}\\sqrt{3}`, raw: `${k}√3`, num: k * Math.sqrt(3) },
            { tex: String(k), raw: String(k), num: k },
          ],
          unit: 'cm',
        });

        const isPlaza = targetId === 'plaza_poligonal_deco' || isDeco;
        return {
          title: isPlaza ? 'Senderos paralelos en plaza circular (DECO)' : 'Distancia entre cuerdas paralelas $L_6$ y $L_3$',
          unit: 'cm',
          params: { r: R },
          diagram: isDeco ? null : {
            type: 'pdf3_poli_paralelas_circ',
            data: { sameSide, pqLabel: 'L₆', rsLabel: 'L₃', xLabel: 'x' },
          },
          prompt: isPlaza
            ? `En una plaza circular de radio $R = ${R}\\text{ m}$, se trazan dos senderos rectos paralelos $PQ$ y $RS$ ${sameSide ? 'a un mismo lado del centro $O$' : 'a lados opuestos del centro $O$'}. Si $PQ$ equivale al lado de un hexágono regular inscrito ($L_6$) y $RS$ al lado de un triángulo equilátero inscrito ($L_3$), calcula la distancia perpendicular $x$ entre ambos senderos.`
            : `En una circunferencia de centro $O$ y radio $R = ${R}\\text{ cm}$, se trazan las cuerdas paralelas $PQ = L_6$ y $RS = L_3$ ubicadas ${sameSide ? 'a un mismo lado del centro' : 'a lados opuestos del centro'}. Calcula la distancia $x$ entre dichas cuerdas.`,
          answerNum: numAns,
          answerRaw: rawAns,
          formulasUsed: [
            { name: 'Apotemas de $L_6$ y $L_3$', tex: 'a_6 = \\frac{R\\sqrt{3}}{2},\\; a_3 = \\frac{R}{2}', note: 'Las distancias del centro $O$ a las cuerdas $L_6$ y $L_3$ coinciden con sus apotemas.' },
          ],
          steps: [
            { title: 'Calcular las distancias del centro a cada cuerda', text: `Con $R = ${R}$:`, tex: `a_6 = \\frac{${R}\\sqrt{3}}{2} = ${k}\\sqrt{3},\\quad a_3 = \\frac{${R}}{2} = ${k}` },
            { title: sameSide ? 'Restar las apotemas (mismo lado)' : 'Sumar las apotemas (lados opuestos)', text: sameSide ? 'Como ambas cuerdas están al mismo lado de $O$:' : 'Como están a lados opuestos de $O$:', tex: `x = ${sameSide ? `${k}\\sqrt{3} - ${k}` : `${k}\\sqrt{3} + ${k}`} = ${texAns}\\text{ ${isPlaza ? 'm' : 'cm'}}` },
          ],
          tip: 'Si las cuerdas están al MISMO lado del centro, resta sus apotemas ($a_6 - a_3$); si están a LADOS OPUESTOS, súmalas ($a_6 + a_3$).',
          hint: `a₆ = ${k}√3, a₃ = ${k} → x = ${rawAns}.`,
          ...opt,
        };
      },
    },

    // ==================== PDF 1B: CAP. 4 CUADRILÁTEROS (4 arquetipos) ====================
    {
      tplId: 'pdf1_cuad_rombo_notable',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['rombo_altura_angulo', 'rombo_parque_deco'],
      title: 'Rombo con altura y ángulos notables',
      graphKey: 'cuadrilatero',
      unit: '°',
      tex: '\\cos A = \\frac{AH}{AD}',
      build({ level, targetId }) {
        if (level === 'deco' || targetId === 'rombo_parque_deco') {
          const CASES = [
            { phi: 150, h: 2 * randInt(4, 15), lMult: 2, sqrt3: false },
            { phi: 143, h: 3 * randInt(3, 12), lMult: 5 / 3, sqrt3: false },
            { phi: 127, h: 4 * randInt(3, 10), lMult: 5 / 4, sqrt3: false },
            { phi: 120, k: randInt(4, 14), sqrt3: true },
          ];
          const c = CASES[randInt(0, CASES.length - 1)];
          const L = c.sqrt3 ? 2 * c.k : Math.round(c.h * c.lMult);
          const perim = 4 * L;
          const hLabel = c.sqrt3 ? `${c.k}\\sqrt{3}` : String(c.h);
          const opt = buildSmartOptions({
            correctTex: String(perim),
            correctRaw: String(perim),
            correctNum: perim,
            distractors: [L, 2 * L, perim + 8, Math.max(8, perim - 8)],
            unit: 'm',
          });
          return {
            title: 'Perímetro de parque rómbico (DECO)',
            unit: 'm',
            diagram: null,
            params: { a: L, b: L, angle: 180 - c.phi },
            prompt: `Un parque tiene forma de rombo cuyo ángulo interior obtuso mide $${c.phi}^\\circ$ y la distancia perpendicular entre dos lados paralelos opuestos es $${hLabel}\\text{ m}$. Calcula el perímetro del parque.`,
            answerNum: perim,
            answerRaw: String(perim),
            formulasUsed: [
              { name: 'Altura y lado del rombo', tex: 'h = L \\sin(180^\\circ - \\varphi),\\quad 2p = 4L', note: 'El ángulo agudo del rombo es suplementario del obtuso.' },
            ],
            steps: [
              { title: 'Hallar el ángulo agudo del rombo', text: 'Restamos de $180^\\circ$:', tex: `\\alpha = 180^\\circ - ${c.phi}^\\circ = ${180 - c.phi}^\\circ` },
              { title: 'Calcular el lado $L$ con la altura $h$', text: `En el triángulo rectángulo notable de $${180 - c.phi}^\\circ$, la altura es $${hLabel}\\text{ m}$, luego el lado mide:`, tex: `L = ${L}\\text{ m}` },
              { title: 'Calcular el perímetro', text: 'Multiplicamos por $4$:', tex: `2p = 4(${L}) = ${perim}\\text{ m}` },
            ],
            tip: 'La distancia entre lados opuestos de un rombo es su altura $h$, y forma un triángulo rectángulo notable con el ángulo agudo $180^\\circ - \\varphi$.',
            hint: `Ángulo agudo = ${180 - c.phi}° → L = ${L} m → 2p = ${perim} m.`,
            ...opt,
          };
        }

        const CASES = [
          { r1: 1, r2: 1, ang: 60, isMid: true },
          { r1: 3, r2: 2, ang: 53, isMid: false },
          { r1: 4, r2: 1, ang: 37, isMid: false },
        ];
        const c = CASES[randInt(0, CASES.length - 1)];
        const askObtuse = Math.random() < 0.4;
        const ans = askObtuse ? 180 - c.ang : c.ang;
        const opt = buildSmartOptions({
          correctTex: String(ans),
          correctRaw: String(ans),
          correctNum: ans,
          distractors: [askObtuse ? c.ang : 180 - c.ang, 45, 30, 90 - c.ang],
          unit: '°',
        });
        return {
          title: 'Ángulo notable en rombo con altura BH',
          unit: '°',
          params: { a: 10, b: 10, angle: c.ang },
          diagram: {
            type: 'pdf1_cuad_rombo_alt',
            data: {
              angA: c.ang,
              isMid: c.isMid,
              ahLabel: c.isMid ? '' : `${c.r1}k`,
              hdLabel: c.isMid ? '' : `${c.r2}k`,
              xLabel: askObtuse ? `${c.ang}°` : 'x',
            },
          },
          prompt: c.isMid
            ? `En un rombo $ABCD$, se traza la altura $BH$ hacia $AD$, resultando $H$ punto medio de $AD$ ($AH = HD$). ${askObtuse ? 'Calcula la medida del ángulo obtuso $m\\angle B$.' : 'Calcula $x = m\\angle A$.'}`
            : `En un rombo $ABCD$, la altura $BH$ divide al lado $AD$ en razón $AH : HD = ${c.r1} : ${c.r2}$. ${askObtuse ? 'Calcula la medida del ángulo obtuso $m\\angle B$.' : 'Calcula $x = m\\angle A$.'}`,
          answerNum: ans,
          answerRaw: String(ans),
          formulasUsed: [
            { name: 'Relación en $\\triangle AHB$', tex: '\\cos A = \\frac{AH}{AB} = \\frac{AH}{AH + HD}', note: 'Todos los lados del rombo tienen la misma longitud $AB = AD$.' },
          ],
          steps: [
            { title: 'Expresar $AB = AD$ en función de $k$', text: c.isMid ? 'Si $AH = HD = k$, entonces $AB = AD = 2k$.' : `Si $AH = ${c.r1}k$ y $HD = ${c.r2}k$, entonces $AB = AD = ${c.r1 + c.r2}k$.` },
            { title: 'Reconocer el triángulo rectángulo notable $AHB$', text: `El cociente $\\cos A = \\frac{${c.r1}}{${c.r1 + c.r2}}$ corresponde al ángulo agudo notable $m\\angle A = ${c.ang}^\\circ$.` },
            ...(askObtuse ? [{ title: 'Calcular el ángulo obtuso', text: 'Por ángulos conjugados entre paralelas:', tex: `m\\angle B = 180^\\circ - ${c.ang}^\\circ = ${ans}^\\circ` }] : [{ title: 'Respuesta', text: `Por tanto, $x = ${c.ang}^\\circ$.` }]),
          ],
          tip: 'En un rombo, la razón en que la altura divide al lado determina directamente $\\cos A$: $1/2 \\to 60^\\circ$, $3/5 \\to 53^\\circ$, $4/5 \\to 37^\\circ$.',
          hint: `cos(A) = ${c.r1}/${c.r1 + c.r2} → A = ${c.ang}°${askObtuse ? ` → B = ${ans}°` : ''}.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf1_cuad_rect_romboide_bisect',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['rect_romboide_ed', 'romboide_bisect_mediana', 'romboide_bisect_pm_diag'],
      title: 'Rectángulo con romboide y bisectriz en romboide',
      graphKey: 'cuadrilatero',
      unit: 'cm',
      tex: 'ED = \\sqrt{AC^2 + CF^2}',
      build({ level, targetId }) {
        const isDeco = level === 'deco';
        if (targetId === 'romboide_bisect_mediana' || targetId === 'romboide_bisect_pm_diag') {
          const a = 2 * randInt(3, 12);
          const d = randInt(3, 14);
          const b = a + d;
          const isPmDiag = targetId === 'romboide_bisect_pm_diag';
          const ans = isPmDiag ? a / 2 : a / 2 + d;
          const opt = buildSmartOptions({
            correctTex: String(ans),
            correctRaw: String(ans),
            correctNum: ans,
            distractors: [isPmDiag ? a / 2 + d : a / 2, b, a, ans + 3],
            unit: 'cm',
          });
          return {
            title: isPmDiag ? 'Romboide con bisectriz y puntos medios de diagonales' : 'Romboide con bisectriz y mediana del trapecio',
            unit: 'cm',
            params: { a, b, angle: 62 },
            ...(isDeco ? { diagram: null } : {
              diagram: {
                type: 'pdf1_cuad_rect_romboide',
                data: { mode: 'romboide_bisect', a, b, aLabel: `${a} cm`, fdLabel: `${d} cm`, bcLabel: `${b} cm` },
              },
            }),
            prompt: isPmDiag
              ? `En un romboide $ABCD$, $CD = ${a}\\text{ cm}$ y la bisectriz interior de $\\angle B$ corta a $AD$ en $F$ con $FD = ${d}\\text{ cm}$. Calcula la longitud del segmento que une los puntos medios de las diagonales del trapecio $BFDC$.`
              : `En un romboide $ABCD$, $CD = ${a}\\text{ cm}$ y la bisectriz interior de $\\angle B$ corta a $AD$ en $F$ tal que $FD = ${d}\\text{ cm}$. Calcula la longitud de la mediana del trapecio $BFDC$.`,
            answerNum: ans,
            answerRaw: String(ans),
            formulasUsed: [
              { name: 'Isósceles por bisectriz en romboide', tex: 'AF = AB = CD', note: 'Por alternos internos, $m\\angle AFB = m\\angle FBC = m\\angle ABF$.' },
              { name: isPmDiag ? 'Segmento entre puntos medios de diagonales' : 'Mediana del trapecio', tex: isPmDiag ? 'x = \\frac{BC - FD}{2}' : 'x = \\frac{BC + FD}{2}', note: 'En el trapecio $BFDC$, las bases son $BC$ y $FD$.' },
            ],
            steps: [
              { title: 'Hallar $AF$ y la base mayor $BC$', text: `Como $AB = CD = ${a}\\text{ cm}$ y $\\triangle ABF$ es isósceles, $AF = ${a}\\text{ cm}$. Luego $BC = AD = ${a} + ${d} = ${b}\\text{ cm}$.` },
              { title: 'Identificar las bases del trapecio $BFDC$', text: `La base mayor mide $BC = ${b}\\text{ cm}$ y la base menor mide $FD = ${d}\\text{ cm}$.` },
              { title: isPmDiag ? 'Calcular el segmento entre puntos medios' : 'Calcular la mediana', text: 'Aplicamos la fórmula del trapecio:', tex: isPmDiag ? `x = \\frac{${b} - ${d}}{2} = ${ans}\\text{ cm}` : `x = \\frac{${b} + ${d}}{2} = ${ans}\\text{ cm}` },
            ],
            tip: 'La bisectriz de un ángulo en un romboide siempre recorta un triángulo isósceles de lado $AB$.',
            hint: `BC = ${a} + ${d} = ${b} cm → x = ${ans} cm.`,
            ...opt,
          };
        }

        const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 40, 41]];
        const [t0, t1, t2] = TRIPLES[randInt(0, TRIPLES.length - 1)];
        const k = randInt(1, 2);
        const swap = Math.random() < 0.5;
        const ac = (swap ? t1 : t0) * k;
        const cf = (swap ? t0 : t1) * k;
        const ed = t2 * k;
        const opt = buildSmartOptions({
          correctTex: String(ed),
          correctRaw: String(ed),
          correctNum: ed,
          distractors: [ac + cf, Math.abs(ac - cf) + 2, ed + 2, Math.max(3, ed - 2)],
          unit: 'cm',
        });
        return {
          title: 'Rectángulo acoplado a romboide (ED)',
          unit: 'cm',
          params: { a: 10, b: 6, angle: 60 },
          ...(isDeco ? { diagram: null } : {
            diagram: {
              type: 'pdf1_cuad_rect_romboide',
              data: { mode: 'rect_romboide', w: 10, h: 6, lbe: 5, ac, cf, acLabel: `${ac} cm`, cfLabel: `${cf} cm`, edLabel: 'x' },
            },
          }),
          prompt: `En la figura, $ABCD$ es un rectángulo con diagonal $AC = ${ac}\\text{ cm}$ y $m\\angle CAD = \\theta$, acoplado al romboide $BEFC$ con $CF = ${cf}\\text{ cm}$ y $m\\angle EFC = 90^\\circ - \\theta$. Calcula $x = ED$.`,
          answerNum: ed,
          answerRaw: String(ed),
          formulasUsed: [
            { name: 'Diagonales del rectángulo y perpendicularidad', tex: 'BD = AC,\\quad BE = CF,\\quad BE \\perp BD', note: 'Como $m\\angle BDC = 90^\\circ - \\theta$ y $BE \\parallel CF$, se forma $\\angle EBD = 90^\\circ$.' },
          ],
          steps: [
            { title: 'Trasladar las longitudes conocidas', text: `En el rectángulo $ABCD$, las diagonales son iguales: $BD = AC = ${ac}\\text{ cm}$. En el romboide $BEFC$, $BE = CF = ${cf}\\text{ cm}$.` },
            { title: 'Probar que $m\\angle EBD = 90^\\circ$', text: 'Al trazar $BD$, los ángulos $m\\angle BDC = 90^\\circ - \\theta$ y $m\\angle EBC = m\\angle EFC = 90^\\circ - \\theta$ suman $90^\\circ$ con $\\angle CBD = \\theta$.' },
            { title: 'Calcular $ED$ por Pitágoras', text: 'En el triángulo rectángulo $EBD$:', tex: `x = \\sqrt{${ac}^2 + ${cf}^2} = ${ed}\\text{ cm}` },
          ],
          tip: 'Cuando veas un rectángulo acoplado a un romboide, traza la otra diagonal $BD = AC$ para formar el ángulo recto en $B$.',
          hint: `ED = √(${ac}² + ${cf}²) = ${ed} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf1_cuad_trapecio_propiedades',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['trap_doble_ang_mediana', 'trap_doble_ang_pm', 'trap_bases_pm', 'paloma_arbol_deco'],
      title: 'Propiedades métricas del trapecio',
      graphKey: 'trapecio',
      unit: 'cm',
      tex: 'AD - BC = CD',
      build({ level, targetId }) {
        if (level === 'deco' || targetId === 'paloma_arbol_deco') {
          const p = randInt(1, 3);
          const q = randInt(1, 3);
          const h1 = randInt(2, 6);
          const hm = h1 + randInt(2, 5);
          const baseTree = 2 * hm - h1;
          const exactH = ((p + q) * baseTree) / p;
          // Ensure clean integer by scaling if needed
          const mult = p === 1 ? 1 : p;
          const hmClean = h1 + mult * randInt(1, 4);
          const hTree = ((p + q) * (2 * hmClean - h1)) / p;
          const opt = buildSmartOptions({
            correctTex: String(hTree),
            correctRaw: String(hTree),
            correctNum: hTree,
            distractors: [2 * hmClean - h1, hTree + 4, Math.max(4, hTree - 4), 2 * hmClean],
            unit: 'm',
          });
          return {
            title: 'Altura de un árbol por trapecio y semejanza (DECO)',
            unit: 'm',
            diagram: null,
            params: { a: h1 + 2, b: hTree, h: hmClean },
            prompt: `Un poste vertical de $${h1}\\text{ m}$ y la copa de un árbol forman un trapecio rectángulo respecto al suelo horizontal, cuya altura media en el punto medio de la cuerda superior está a $${hmClean}\\text{ m}$ del suelo. Si la copa del árbol se ubica a una razón vertical adicional de $q:p = ${q}:${p}$ sobre ese tramo, calcula la altura total del árbol ($H = (1 + \\frac{q}{p})(2h_m - h_1)$).`,
            answerNum: hTree,
            answerRaw: String(hTree),
            formulasUsed: [
              { name: 'Mediana del trapecio rectángulo', tex: 'h_m = \\frac{h_1 + h_2}{2} \\implies h_2 = 2h_m - h_1', note: 'Permite hallar la altura del punto de referencia.' },
            ],
            steps: [
              { title: 'Calcular $h_2$ usando la mediana del trapecio', text: 'Despejamos la altura mayor del trapecio base:', tex: `h_2 = 2(${hmClean}) - ${h1} = ${2 * hmClean - h1}\\text{ m}` },
              { title: 'Escalar por la proporción $q:p$', text: `Multiplicamos por $1 + \\frac{${q}}{${p}} = \\frac{${p + q}}{${p}}$:` , tex: `H = \\frac{${p + q}}{${p}}(${2 * hmClean - h1}) = ${hTree}\\text{ m}` },
              { title: 'Verificar', text: `La altura total del árbol es $${hTree}\\text{ m}$.` },
            ],
            tip: 'En problemas DECO de alturas verticales sobre suelo plano, modela postes y muros paralelos como bases de un trapecio rectángulo.',
            hint: `h₂ = 2(${hmClean}) − ${h1} = ${2 * hmClean - h1} m → H = ${hTree} m.`,
            ...opt,
          };
        }

        if (targetId === 'trap_bases_pm') {
          const b = randInt(4, 18);
          const d = randInt(3, 12);
          const B = b + 2 * d;
          const opt = buildSmartOptions({
            correctTex: String(B),
            correctRaw: String(B),
            correctNum: B,
            distractors: [b + d, 2 * d, B + 4, Math.max(4, B - 4)],
            unit: 'cm',
          });
          return {
            title: 'Base mayor desde segmento entre puntos medios de diagonales',
            unit: 'cm',
            diagram: null,
            params: { a: b, b: B, h: 8 },
            prompt: `En un trapecio, la base menor mide $${b}\\text{ cm}$ y el segmento que une los puntos medios de sus diagonales mide $${d}\\text{ cm}$. Calcula la longitud de la base mayor.`,
            answerNum: B,
            answerRaw: String(B),
            formulasUsed: [
              { name: 'Segmento entre puntos medios de diagonales', tex: 'd = \\frac{B - b}{2} \\implies B = b + 2d', note: 'Válido para todo trapecio.' },
            ],
            steps: [
              { title: 'Plantear la fórmula', text: 'Relacionamos ambas bases con el segmento $d$:', tex: `${d} = \\frac{B - ${b}}{2}` },
              { title: 'Despejar $B$', text: 'Multiplicamos por $2$ y sumamos $b$:', tex: `B = ${b} + 2(${d}) = ${B}\\text{ cm}` },
              { title: 'Comprobar', text: `La mediana del trapecio sería $\\frac{${B} + ${b}}{2} = ${b + d}\\text{ cm}$.` },
            ],
            tip: 'No confundas la mediana $(B+b)/2$ con el segmento entre puntos medios de diagonales $(B-b)/2$.',
            hint: `B = ${b} + 2(${d}) = ${B} cm.`,
            ...opt,
          };
        }

        const isPm = targetId === 'trap_doble_ang_pm';
        const a = 2 * randInt(3, 12);
        const b = randInt(4, 16);
        const ans = isPm ? a / 2 : b + a / 2;
        const opt = buildSmartOptions({
          correctTex: String(ans),
          correctRaw: String(ans),
          correctNum: ans,
          distractors: [isPm ? a : b + a, isPm ? b + a / 2 : a / 2, ans + 3, Math.max(2, ans - 2)],
          unit: 'cm',
        });
        return {
          title: isPm ? 'Trapecio θ y 2θ: puntos medios de diagonales' : 'Trapecio θ y 2θ: mediana del trapecio',
          unit: 'cm',
          params: { a: b, b: a + b, h: 7 },
          diagram: {
            type: 'pdf1_cuad_trapecio_2theta',
            data: {
              mode: isPm ? 'pm_diag' : 'mediana',
              a,
              b,
              thetaDeg: 52,
              cdLabel: `${a} cm`,
              bcLabel: isPm ? '' : `${b} cm`,
              xLabel: 'x',
            },
          },
          prompt: isPm
            ? `En un trapecio $ABCD$ ($BC \\parallel AD$), $m\\angle A = \\theta$, $m\\angle C = 2\\theta$ y $CD = ${a}\\text{ cm}$. Calcula la longitud $x$ del segmento que une los puntos medios de sus diagonales.`
            : `En un trapecio $ABCD$ ($BC \\parallel AD$), $m\\angle A = \\theta$, $m\\angle C = 2\\theta$, $BC = ${b}\\text{ cm}$ y $CD = ${a}\\text{ cm}$. Calcula la longitud $x$ de la mediana del trapecio.`,
          answerNum: ans,
          answerRaw: String(ans),
          formulasUsed: [
            { name: 'Paralela auxiliar en trapecio $\\theta$ y $2\\theta$', tex: 'AD - BC = CD', note: 'Trazando $CE \\parallel AB$ ($E \\in AD$), $\\triangle ECD$ resulta isósceles con $ED = CD$.' },
            { name: isPm ? 'Segmento entre PM de diagonales' : 'Mediana del trapecio', tex: isPm ? 'x = \\frac{AD - BC}{2}' : 'x = \\frac{AD + BC}{2}', note: 'Sustituyendo $AD = BC + CD$.' },
          ],
          steps: [
            { title: 'Trazar $CE \\parallel AB$ ($E \\in AD$)', text: `El cuadrilátero $ABCE$ es un romboide, luego $AE = BC$ y $m\\angle CED = \\theta$. Como $m\\angle BCD = 2\\theta$, queda $m\\angle ECD = \\theta$ y $ED = CD = ${a}\\text{ cm}$.` },
            { title: 'Relacionar las bases', text: `Obtenemos $AD - BC = ED = ${a}\\text{ cm}$.` },
            { title: isPm ? 'Calcular el segmento entre PM de diagonales' : 'Calcular la mediana', text: 'Reemplazamos en la fórmula:', tex: isPm ? `x = \\frac{${a}}{2} = ${ans}\\text{ cm}` : `x = \\frac{(${b} + ${a}) + ${b}}{2} = ${ans}\\text{ cm}` },
          ],
          tip: 'En todo trapecio donde un ángulo es el doble del opuesto ($\\theta$ y $2\\theta$), la diferencia de bases siempre es igual al lado lateral $CD$.',
          hint: isPm ? `AD − BC = ${a} cm → x = ${a}/2 = ${ans} cm.` : `AD = ${b} + ${a} = ${a + b} cm → mediana = ${ans} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf1_cuad_trapecio_diag_bisect',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['trap_diag_perp', 'trap_bisect_mayor', 'trap_bisect_menor'],
      title: 'Trapecio: diagonales perpendiculares y bisectrices concurrentes',
      graphKey: 'trapecio',
      unit: 'cm',
      tex: 'B + b = \\sqrt{d_1^2 + d_2^2}',
      build({ level, targetId }) {
        const isDeco = level === 'deco';
        if (targetId === 'trap_bisect_mayor' || targetId === 'trap_bisect_menor') {
          const a = randInt(5, 16);
          const c = randInt(6, 18);
          const ans = a + c;
          const isMenor = targetId === 'trap_bisect_menor';
          const opt = buildSmartOptions({
            correctTex: String(ans),
            correctRaw: String(ans),
            correctNum: ans,
            distractors: [Math.abs(c - a) + 2, 2 * Math.min(a, c), ans + 4, Math.max(4, ans - 3)],
            unit: 'cm',
          });
          return {
            title: isMenor ? 'Bisectrices concurrentes en la base menor' : 'Bisectrices concurrentes en la base mayor',
            unit: 'cm',
            params: { a: Math.max(4, ans - 4), b: ans, h: 6 },
            ...(isDeco ? { diagram: null } : {
              diagram: {
                type: 'pdf1_cuad_trap_diag_bisect',
                data: { mode: 'bisect_concurren', flipVert: isMenor, a, c, abLabel: `${a} cm`, cdLabel: `${c} cm`, xLabel: 'x' },
              },
            }),
            prompt: isMenor
              ? `En un trapecio $ABCD$ ($BC \\parallel AD$), las bisectrices interiores de $\\angle B$ y $\\angle C$ concurren en un punto $N$ de la base $BC$ (invertido respecto a la base $AD$ según el esquema, siendo $x = AD$ la base interceptada). Si los lados laterales miden $AB = ${a}\\text{ cm}$ y $CD = ${c}\\text{ cm}$, calcula $x$.`
              : `En un trapecio $ABCD$ ($BC \\parallel AD$), las bisectrices interiores de $\\angle B$ y $\\angle C$ concurren en un punto $N$ de la base $AD$. Si los lados no paralelos miden $AB = ${a}\\text{ cm}$ y $CD = ${c}\\text{ cm}$, calcula $x = AD$.`,
            answerNum: ans,
            answerRaw: String(ans),
            formulasUsed: [
              { name: 'Concurrencia de bisectrices en trapecio', tex: 'x = AB + CD', note: 'Por alternos internos con las paralelas, cada bisectriz forma un triángulo isósceles.' },
            ],
            steps: [
              { title: 'Identificar los dos triángulos isósceles', text: `Por alternos internos entre $BC \\parallel AD$, se cumple $AN = AB = ${a}\\text{ cm}$ y $ND = CD = ${c}\\text{ cm}$.` },
              { title: 'Sumar ambos segmentos', text: 'La base completa es $AD = AN + ND$:', tex: `x = ${a} + ${c} = ${ans}\\text{ cm}` },
              { title: 'Verificar', text: `La suma de los lados laterales da directamente $${ans}\\text{ cm}$.` },
            ],
            tip: 'Si dos bisectrices de ángulos adyacentes a una base de un trapecio concurren en la base opuesta, esa base es exactamente la suma de los dos lados laterales.',
            hint: `x = ${a} + ${c} = ${ans} cm.`,
            ...opt,
          };
        }

        const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
        const [t0, t1, t2] = TRIPLES[randInt(0, TRIPLES.length - 1)];
        const k = randInt(1, 2);
        const swap = Math.random() < 0.5;
        const d1 = (swap ? t1 : t0) * k;
        const d2 = (swap ? t0 : t1) * k;
        const sumB = t2 * k;
        const b = randInt(2, Math.floor((sumB - 2) / 2));
        const B = sumB - b;
        const opt = buildSmartOptions({
          correctTex: String(B),
          correctRaw: String(B),
          correctNum: B,
          distractors: [sumB, d1 + d2 - b, B + 3, Math.max(b + 1, B - 3)],
          unit: 'cm',
        });
        return {
          title: 'Trapecio con diagonales perpendiculares',
          unit: 'cm',
          params: { a: b, b: B, h: 7 },
          ...(isDeco ? { diagram: null } : {
            diagram: {
              type: 'pdf1_cuad_trap_diag_bisect',
              data: { mode: 'diag_perp', d1, d2, B, b, d1Label: `${d1} cm`, d2Label: `${d2} cm`, bcLabel: `${b} cm`, adLabel: 'x' },
            },
          }),
          prompt: `En un trapecio $ABCD$ ($BC \\parallel AD$), sus diagonales son perpendiculares ($AC \\perp BD$) y miden $AC = ${d1}\\text{ cm}$ y $BD = ${d2}\\text{ cm}$. Si la base menor mide $BC = ${b}\\text{ cm}$, calcula la base mayor $x = AD$.`,
          answerNum: B,
          answerRaw: String(B),
          formulasUsed: [
            { name: 'Suma de bases con diagonales perpendiculares', tex: 'B + b = \\sqrt{d_1^2 + d_2^2}', note: 'Trasladando $BD$ paralelamente desde $C$ hasta $E$ en la prolongación de $AD$, $\\triangle ACE$ es rectángulo en $C$.' },
          ],
          steps: [
            { title: 'Trasladar una diagonal paralelamente', text: `Trazamos $CE \\parallel BD$ ($E$ en la prolongación de $AD$); entonces $BCED$ es un romboide, $DE = BC = ${b}\\text{ cm}$ y $m\\angle ACE = 90^\\circ$.` },
            { title: 'Aplicar Pitágoras en $\\triangle ACE$', text: 'La hipotenusa $AE = B + b$ vale:', tex: `B + b = \\sqrt{${d1}^2 + ${d2}^2} = ${sumB}\\text{ cm}` },
            { title: 'Despejar $x = AD$', text: `Restamos $BC = ${b}\\text{ cm}$:`, tex: `x = ${sumB} - ${b} = ${B}\\text{ cm}` },
          ],
          tip: 'Siempre que un trapecio tenga diagonales perpendiculares, traslada una diagonal desde el vértice superior para formar un triángulo rectángulo cuya hipotenusa es $B + b$.',
          hint: `B + b = √(${d1}² + ${d2}²) = ${sumB} cm → B = ${sumB} − ${b} = ${B} cm.`,
          ...opt,
        };
      },
    },
    // ==================== 4. CIRCUNFERENCIA (PDF 2A: 8 ARQUETIPOS MAESTROS CURADOS) ====================
    // Cap. 1: Propiedades de la Circunferencia (1–4)
    {
      tplId: 'pdf2_circ_tangentes_cuerda',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['tangentes_ecuacion', 'tangentes_angulo_pab', 'cuerda_flecha_pitagoras'],
      title: 'Tangentes exteriores, cuerda y flecha',
      graphKey: 'circunferencia',
      unit: 'cm',
      tex: 'PA = PB,\\; R^2 = m^2 + d^2',
      build({ isDeco, targetId }) {
        if (targetId === 'tangentes_angulo_pab') {
          const thetas = [];
          for (let t = 20; t <= 84; t += 2) thetas.push(t); // 33 tuplas
          const theta = pickOne(thetas);
          const x = 90 - theta / 2;
          const opt = buildSmartOptions({
            correctTex: String(x),
            correctRaw: String(x),
            correctNum: x,
            distractors: [theta, 180 - theta, Math.max(5, 90 - theta), x + 6],
            unit: '°',
          });
          return {
            title: 'Ángulo en el triángulo isósceles de tangentes',
            unit: '°',
            params: { r: 6 },
            diagram: isDeco ? null : {
              type: 'pdf2_circ_tangentes_ext',
              data: { mode: 'angulo', pLabel: `${theta}°`, xLabel: 'x' },
            },
            prompt: `Desde un punto exterior $P$ se trazan las rectas tangentes $PA$ y $PB$ a una circunferencia ($A$ y $B$ son puntos de tangencia). Si $m\\angle APB = ${theta}^\\circ$, calcula $x = m\\angle PAB$.`,
            answerNum: x,
            answerRaw: String(x),
            formulasUsed: [
              { name: 'Tangentes desde un punto exterior', tex: 'PA = PB', note: 'Los segmentos tangentes trazados desde un mismo punto exterior son congruentes.' },
              { name: 'Suma de ángulos en $\\triangle PAB$', tex: '2x + m\\angle APB = 180^\\circ', note: 'El triángulo $PAB$ es isósceles de base $AB$.' },
            ],
            steps: [
              { title: 'Identificar la congruencia de tangentes', text: 'Como $PA$ y $PB$ son tangentes desde $P$, se cumple $PA = PB$, por lo que $\\triangle PAB$ es isósceles y $m\\angle PAB = m\\angle PBA = x$.' },
              { title: 'Plantear la suma interna en $\\triangle PAB$', text: 'Sumamos los tres ángulos interiores del triángulo:', tex: `x + x + ${theta}^\\circ = 180^\\circ` },
              { title: 'Despejar $x$', text: 'Resolvemos la ecuación lineal:', tex: `2x = ${180 - theta}^\\circ \\implies x = ${x}^\\circ` },
            ],
            tip: 'Dos tangentes desde un punto exterior siempre forman un triángulo isósceles con la cuerda de contacto $AB$.',
            hint: `PA = PB → 2x + ${theta}° = 180° → x = ${x}°.`,
            ...opt,
          };
        }

        if (targetId === 'cuerda_flecha_pitagoras') {
          const baseTriples = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]];
          const tuples = [];
          for (const [a0, b0, c0] of baseTriples) {
            for (let k = 1; k <= 4; k++) {
              tuples.push({ d: k * a0, m: k * b0, R: k * c0 }); // 32 tuplas
            }
          }
          const { d, m, R } = pickOne(tuples);
          const askFlecha = pickOne([true, false]);
          if (askFlecha) {
            const flecha = R - d;
            const ab = 2 * m;
            const opt = buildSmartOptions({
              correctTex: String(flecha),
              correctRaw: String(flecha),
              correctNum: flecha,
              distractors: [d, m, R - m > 0 ? R - m : flecha + 3, flecha + 2],
              unit: 'cm',
            });
            return {
              title: 'Flecha o sagita de una cuerda',
              unit: 'cm',
              params: { r: R },
              diagram: isDeco ? null : {
                type: 'pdf2_circ_cuerda_flecha',
                data: { mode: 'flecha', R, d, rLabel: `${R}`, cuerdaLabel: `${ab}`, flechaLabel: 'x' },
              },
              prompt: `En una circunferencia de centro $O$ y radio $R = ${R}\\text{ cm}$, se traza una cuerda $AB$ de longitud $${ab}\\text{ cm}$. Si $OH \\perp AB$ ($H \\in AB$) y su prolongación corta al arco $AB$ en $M$, calcula la longitud de la flecha $HM = x$.`,
              answerNum: flecha,
              answerRaw: String(flecha),
              formulasUsed: [
                { name: 'Perpendicular del centro a la cuerda', tex: 'AH = HB = \\frac{AB}{2}', note: 'Todo radio perpendicular a una cuerda la biseca.' },
                { name: 'Teorema de Pitágoras en $\\triangle OHA$', tex: 'OH^2 + AH^2 = OA^2', note: 'Permite hallar la distancia $OH$ del centro a la cuerda; la flecha es $HM = R - OH$.' },
              ],
              steps: [
                { title: 'Bisecar la cuerda $AB$', text: 'Como $OH \\perp AB$, el punto $H$ es punto medio de $AB$:', tex: `AH = \\frac{${ab}}{2} = ${m}\\text{ cm}` },
                { title: 'Calcular $OH$ por Pitágoras', text: 'En el triángulo rectángulo $OHA$ de hipotenusa $OA = R$:', tex: `OH = \\sqrt{${R}^2 - ${m}^2} = \\sqrt{${R * R - m * m}} = ${d}\\text{ cm}` },
                { title: 'Obtener la flecha $HM$', text: 'Restamos $OH$ del radio $OM = R$:', tex: `x = HM = ${R} - ${d} = ${flecha}\\text{ cm}` },
              ],
              tip: 'La flecha $HM$ siempre completa el radio $OM = R$ junto con la distancia $OH$ del centro a la cuerda.',
              hint: `AH = ${m} cm → OH = √(${R}² − ${m}²) = ${d} cm → x = ${R} − ${d} = ${flecha} cm.`,
              ...opt,
            };
          }

          const ab = 2 * m;
          const opt = buildSmartOptions({
            correctTex: String(ab),
            correctRaw: String(ab),
            correctNum: ab,
            distractors: [m, d + m, ab + 4, Math.max(2, ab - 4)],
            unit: 'cm',
          });
          return {
            title: 'Longitud de una cuerda por Pitágoras',
            unit: 'cm',
            params: { r: R },
            diagram: isDeco ? null : {
              type: 'pdf2_circ_cuerda_flecha',
              data: { mode: 'cuerda', R, d, rLabel: `${R}`, dLabel: `${d}`, cuerdaLabel: 'x' },
            },
            prompt: `En una circunferencia de centro $O$ y radio $R = ${R}\\text{ cm}$, la distancia del centro $O$ a una cuerda $AB$ es $OH = ${d}\\text{ cm}$ ($OH \\perp AB$). Calcula la longitud de la cuerda $AB = x$.`,
            answerNum: ab,
            answerRaw: String(ab),
            formulasUsed: [
              { name: 'Radio perpendicular a la cuerda', tex: 'AB = 2 \\cdot AH', note: 'La perpendicular trazada desde el centro divide a la cuerda en dos segmentos iguales.' },
              { name: 'Teorema de Pitágoras', tex: 'AH = \\sqrt{R^2 - OH^2}', note: 'En el triángulo rectángulo $OHA$.' },
            ],
            steps: [
              { title: 'Hallar la semicuerda $AH$', text: 'Aplicamos el teorema de Pitágoras en $\\triangle OHA$:', tex: `AH = \\sqrt{${R}^2 - ${d}^2} = \\sqrt{${R * R - d * d}} = ${m}\\text{ cm}` },
              { title: 'Duplicar para hallar $AB$', text: 'Como $H$ es punto medio de $AB$:', tex: `x = AB = 2(${m}) = ${ab}\\text{ cm}` },
            ],
            tip: 'Recuerda multiplicar por $2$ al final: Pitágoras te da solo la mitad de la cuerda ($AH$).',
            hint: `AH = √(${R}² − ${d}²) = ${m} cm → AB = 2(${m}) = ${ab} cm.`,
            ...opt,
          };
        }

        // targetId === 'tangentes_ecuacion'
        const tuples = [];
        for (let a = 3; a <= 6; a++) {
          for (let c = 1; c < a; c++) {
            for (let x = 3; x <= 9; x++) {
              const b = randInt(2, 9);
              const dVal = (a - c) * x + b;
              if (dVal <= 36 && tuples.length < 40) {
                tuples.push({ a, b, c, d: dVal, x, pa: a * x + b });
              }
            }
          }
        }
        const { a, b, c, d: dVal, x, pa } = pickOne(tuples);
        const askPA = pickOne([true, false]);
        const ans = askPA ? pa : x;
        const opt = buildSmartOptions({
          correctTex: String(ans),
          correctRaw: String(ans),
          correctNum: ans,
          distractors: [askPA ? x : pa, ans + 3, Math.max(2, ans - 2), b + dVal],
          unit: 'cm',
        });
        return {
          title: 'Igualdad de tangentes desde punto exterior',
          unit: 'cm',
          params: { r: 6 },
          diagram: isDeco ? null : {
            type: 'pdf2_circ_tangentes_ext',
            data: { mode: 'lados', paLabel: `${a}x + ${b}`, pbLabel: `${c === 1 ? 'x' : c + 'x'} + ${dVal}` },
          },
          prompt: `Desde un punto exterior $P$ se trazan los segmentos tangentes $PA$ y $PB$ a una circunferencia. Si $PA = (${a}x + ${b})\\text{ cm}$ y $PB = (${c === 1 ? 'x' : c + 'x'} + ${dVal})\\text{ cm}$, calcula ${askPA ? 'la longitud de $PA$' : 'el valor de $x$'}.`,
          answerNum: ans,
          answerRaw: String(ans),
          formulasUsed: [
            { name: 'Teorema de las dos tangentes', tex: 'PA = PB', note: 'Los segmentos tangentes desde un punto exterior hacia los puntos de tangencia miden igual.' },
          ],
          steps: [
            { title: 'Igualar las longitudes tangentes', text: 'Por propiedad de tangentes desde un punto exterior $P$:', tex: `${a}x + ${b} = ${c === 1 ? 'x' : c + 'x'} + ${dVal}` },
            { title: 'Despejar $x$', text: 'Agrupamos los términos con $x$ y las constantes:', tex: `${a - c}x = ${dVal - b} \\implies x = ${x}` },
            ...(askPA ? [{ title: 'Evaluar $PA$', text: 'Reemplazamos $x$ en la expresión de $PA$:', tex: `PA = ${a}(${x}) + ${b} = ${pa}\\text{ cm}` }] : []),
          ],
          tip: 'Lee bien la pregunta final: a veces piden $x$ y otras veces piden la longitud total del segmento tangente $PA$.',
          hint: `${a}x + ${b} = ${c}x + ${dVal} → x = ${x}${askPA ? ` → PA = ${pa} cm` : ''}.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf2_circ_poncelet_pitot',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['poncelet_inradio', 'pitot_algebraico', 'exradios_hipotenusa'],
      title: 'Teoremas de Poncelet, Pitot y exradios',
      graphKey: 'circunferencia',
      unit: 'cm',
      tex: 'a + b = c + 2r,\\; AB + CD = BC + DA',
      build({ isDeco, targetId }) {
        if (targetId === 'pitot_algebraico') {
          const tuples = [];
          for (let a = 12; a <= 22; a += 2) {
            for (let k1 = 4; k1 <= 9; k1++) {
              for (let k2 = 1; k2 <= 5; k2++) {
                for (let k3 = 2; k3 <= 6; k3++) {
                  const x = k1 - k2 + k3;
                  if (x >= 3 && x <= 12 && a - x >= 3 && a - k3 >= 3 && tuples.length < 40) {
                    tuples.push({ a, k1, k2, k3, x });
                  }
                }
              }
            }
          }
          const { a, k1, k2, k3, x } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(x),
            correctRaw: String(x),
            correctNum: x,
            distractors: [k1 + k2 + k3, Math.max(1, Math.abs(k1 - k3)), x + 2, x + 4],
            unit: 'cm',
          });
          return {
            title: 'Teorema de Pitot en cuadrilátero circunscrito',
            unit: 'cm',
            params: { r: 6 },
            diagram: isDeco ? null : {
              type: 'pdf2_circ_poncelet_pitot',
              data: {
                mode: 'pitot',
                abLabel: `${a} - x`,
                bcLabel: `${a} + ${k2}`,
                cdLabel: `${a} + ${k1}`,
                daLabel: `${a} - ${k3}`,
              },
            },
            prompt: `Un cuadrilátero $ABCD$ está circunscrito a una circunferencia. Si sus lados miden $AB = (${a} - x)\\text{ cm}$, $BC = (${a} + ${k2})\\text{ cm}$, $CD = (${a} + ${k1})\\text{ cm}$ y $DA = (${a} - ${k3})\\text{ cm}$, calcula $x$.`,
            answerNum: x,
            answerRaw: String(x),
            formulasUsed: [
              { name: 'Teorema de Pitot', tex: 'AB + CD = BC + DA', note: 'En todo cuadrilátero circunscrito, la suma de lados opuestos es constante.' },
            ],
            steps: [
              { title: 'Aplicar el teorema de Pitot', text: 'Igualamos la suma de los pares de lados opuestos:', tex: `(${a} - x) + (${a} + ${k1}) = (${a} + ${k2}) + (${a} - ${k3})` },
              { title: 'Simplificar $2a$ y despejar $x$', text: `Cancelamos $${2 * a}$ en ambos miembros:`, tex: `${k1} - x = ${k2 - k3} \\implies x = ${k1} - ${k2} + ${k3} = ${x}\\text{ cm}` },
            ],
            tip: 'En Pitot algebraico el término constante $2a$ siempre se cancela de inmediato; concéntrate en los signos de las desviaciones.',
            hint: `(${a}−x) + (${a}+${k1}) = (${a}+${k2}) + (${a}−${k3}) → x = ${x} cm.`,
            ...opt,
          };
        }

        if (targetId === 'exradios_hipotenusa') {
          const pairs = [];
          for (let ra = 3; ra <= 14; ra++) {
            for (let rb = ra + 2; rb <= ra + 10; rb += 2) {
              if (pairs.length < 36) pairs.push({ ra, rb, c: ra + rb });
            }
          }
          const { ra, rb, c } = pickOne(pairs);
          const opt = buildSmartOptions({
            correctTex: String(c),
            correctRaw: String(c),
            correctNum: c,
            distractors: [Math.round((ra + rb) / 2), Math.abs(rb - ra), c + 4, 2 * Math.min(ra, rb)],
            unit: 'cm',
          });
          return {
            title: 'Exradios relativos a los catetos e hipotenusa',
            unit: 'cm',
            params: { r: Math.round(c / 2) },
            diagram: null,
            prompt: `En un triángulo rectángulo $ABC$ (recto en $B$), las circunferencias exinscritas relativas a los catetos $AB$ y $BC$ tienen radios $r_a = ${ra}\\text{ cm}$ y $r_b = ${rb}\\text{ cm}$, respectivamente. Calcula la longitud de la hipotenusa $AC$.`,
            answerNum: c,
            answerRaw: String(c),
            formulasUsed: [
              { name: 'Exradios en triángulo rectángulo', tex: 'r_a = p - b,\\; r_b = p - a', note: 'Donde $p = \\frac{a + b + c}{2}$ es el semiperímetro del triángulo rectángulo.' },
              { name: 'Suma de exradios a los catetos', tex: 'AC = c = r_a + r_b', note: 'Al sumar $r_a + r_b = 2p - (a + b) = c$, resulta exactamente la hipotenusa.' },
            ],
            steps: [
              { title: 'Expresar los exradios con el semiperímetro $p$', text: 'En todo triángulo rectángulo de catetos $a, b$ e hipotenusa $c$, los exradios relativos a los catetos cumplen $r_a = p - b$ y $r_b = p - a$.' },
              { title: 'Sumar ambos exradios', text: 'Al sumar $r_a + r_b$, el doble del semiperímetro es $a + b + c$, de modo que los catetos se cancelan:', tex: `r_a + r_b = (a + b + c) - (a + b) = c` },
              { title: 'Calcular la hipotenusa $AC$', text: 'Sustituimos los valores dados:', tex: `AC = ${ra} + ${rb} = ${c}\\text{ cm}` },
            ],
            tip: 'Propiedad fija de examen: en todo triángulo rectángulo, la hipotenusa equivale a la suma de los exradios relativos a los dos catetos ($c = r_a + r_b$).',
            hint: `AC = r_a + r_b = ${ra} + ${rb} = ${c} cm.`,
            ...opt,
          };
        }

        // targetId === 'poncelet_inradio'
        const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 40, 41], [11, 60, 61]];
        const tuples = [];
        for (const [a0, b0, c0] of triples) {
          for (let k = 1; k <= 5; k++) {
            const a = k * a0;
            const b = k * b0;
            const c = k * c0;
            const r = (a + b - c) / 2;
            tuples.push({ a, b, c, r }); // 30 tuplas
          }
        }
        const { a, b, c, r } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: String(r),
          correctRaw: String(r),
          correctNum: r,
          distractors: [2 * r, Math.max(1, r + 2), Math.max(1, c - a), Math.round((a + b) / 4)],
          unit: 'cm',
        });
        return {
          title: 'Inradio de un triángulo rectángulo (Poncelet)',
          unit: 'cm',
          params: { r },
          diagram: isDeco ? null : {
            type: 'pdf2_circ_poncelet_pitot',
            data: { mode: 'poncelet', a, b, abLabel: `${b}`, bcLabel: `${a}`, acLabel: `${c}`, rLabel: 'x' },
          },
          prompt: `En un triángulo rectángulo $ABC$ (recto en $B$), sus catetos miden $AB = ${b}\\text{ cm}$ y $BC = ${a}\\text{ cm}$, y su hipotenusa mide $AC = ${c}\\text{ cm}$. Calcula el inradio $x$ de la circunferencia inscrita.`,
          answerNum: r,
          answerRaw: String(r),
          formulasUsed: [
            { name: 'Teorema de Poncelet', tex: 'AB + BC = AC + 2r', note: 'La suma de los catetos iguala a la hipotenusa más el doble del inradio.' },
          ],
          steps: [
            { title: 'Plantear el teorema de Poncelet', text: 'Sustituimos los catetos y la hipotenusa en la relación de Poncelet:', tex: `${b} + ${a} = ${c} + 2x` },
            { title: 'Despejar el inradio $x$', text: 'Resolvemos la ecuación:', tex: `2x = ${a + b - c} \\implies x = ${r}\\text{ cm}` },
          ],
          tip: 'Memoriza $r = \\frac{a + b - c}{2}$ para no olvidar dividir entre $2$ al final.',
          hint: `${b} + ${a} = ${c} + 2x → x = ${r} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf2_circ_tri_trap_insc',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['tri_segmento_tangente', 'trapecio_rect_pitot'],
      title: 'Circunferencia inscrita en triángulo y trapecio rectángulo',
      graphKey: 'circunferencia',
      unit: 'cm',
      tex: 'AP = p - BC,\\; B + b = 2r + L',
      build({ isDeco, targetId }) {
        if (targetId === 'trapecio_rect_pitot') {
          // Ternas pitagóricas (2r, delta, L) con b >= r + 1
          const baseT = [[4, 3, 5], [6, 8, 10], [8, 6, 10], [12, 5, 13], [8, 15, 17], [10, 24, 26], [12, 16, 20], [16, 12, 20]];
          const tuples = [];
          for (const [h0, d0, l0] of baseT) {
            for (let k = 1; k <= 4; k++) {
              const twoR = k * h0;
              const r = twoR / 2;
              const delta = k * d0;
              const L = k * l0;
              if ((twoR + L - delta) % 2 === 0) {
                const B = (twoR + L + delta) / 2;
                const b = (twoR + L - delta) / 2;
                if (b >= r + 1) {
                  tuples.push({ r, b, B, L });
                }
              }
            }
          }
          const { r, b, B, L } = pickOne(tuples);
          const askMode = pickOne(['r', 'b', 'B']);
          if (askMode === 'r') {
            const opt = buildSmartOptions({
              correctTex: String(r),
              correctRaw: String(r),
              correctNum: r,
              distractors: [2 * r, B - b, Math.max(1, r + 2), Math.max(1, Math.round((B + b) / 4))],
              unit: 'cm',
            });
            return {
              title: 'Inradio de un trapecio rectángulo circunscrito',
              unit: 'cm',
              params: { r },
              diagram: isDeco ? null : {
                type: 'pdf2_circ_tri_trap_insc',
                data: { mode: 'trap_rect', r, b, B, rLabel: 'x', bcLabel: `${b}`, adLabel: `${B}`, cdLabel: `${L}` },
              },
              prompt: `En un trapecio rectángulo $ABCD$ (recto en $A$ y $B$) circunscrito a una circunferencia, las bases miden $BC = ${b}\\text{ cm}$ y $AD = ${B}\\text{ cm}$, y el lado oblicuo mide $CD = ${L}\\text{ cm}$. Halla el radio $x$ de la circunferencia inscrita.`,
              answerNum: r,
              answerRaw: String(r),
              formulasUsed: [
                { name: 'Teorema de Pitot', tex: 'AB + CD = BC + AD', note: 'En el trapecio rectángulo, el lado perpendicular a las bases equivale al diámetro $AB = 2r$.' },
              ],
              steps: [
                { title: 'Relacionar la altura $AB$ con el radio', text: 'Como la circunferencia inscrita es tangente a ambas bases paralelas, la altura del trapecio coincide con el diámetro: $AB = 2x$.' },
                { title: 'Aplicar el teorema de Pitot', text: 'Igualamos la suma de los lados opuestos:', tex: `2x + ${L} = ${b} + ${B}` },
                { title: 'Despejar el radio $x$', text: 'Resolvemos para $x$:', tex: `2x = ${b + B - L} \\implies x = ${r}\\text{ cm}` },
              ],
              tip: 'En todo trapecio circunscrito, la altura mide $2r$. En un trapecio rectángulo, esa altura es directamente el lado recto $AB$.',
              hint: `2x + ${L} = ${b} + ${B} → x = ${r} cm.`,
              ...opt,
            };
          }

          const ansVal = askMode === 'b' ? b : B;
          const otherBase = askMode === 'b' ? B : b;
          const opt = buildSmartOptions({
            correctTex: String(ansVal),
            correctRaw: String(ansVal),
            correctNum: ansVal,
            distractors: [otherBase, r, L, ansVal + 3],
            unit: 'cm',
          });
          return {
            title: 'Base de un trapecio rectángulo circunscrito',
            unit: 'cm',
            params: { r },
            diagram: isDeco ? null : {
              type: 'pdf2_circ_tri_trap_insc',
              data: {
                mode: 'trap_rect',
                r,
                b,
                B,
                rLabel: `${r}`,
                bcLabel: askMode === 'b' ? 'x' : `${b}`,
                adLabel: askMode === 'B' ? 'x' : `${B}`,
                cdLabel: `${L}`,
              },
            },
            prompt: `Un trapecio rectángulo $ABCD$ (recto en $A$ y $B$) está circunscrito a una circunferencia de radio $r = ${r}\\text{ cm}$. Si ${askMode === 'b' ? `la base mayor mide $AD = ${B}\\text{ cm}$` : `la base menor mide $BC = ${b}\\text{ cm}$`} y el lado oblicuo mide $CD = ${L}\\text{ cm}$, calcula ${askMode === 'b' ? '$BC = x$' : '$AD = x$'}.`,
            answerNum: ansVal,
            answerRaw: String(ansVal),
            formulasUsed: [
              { name: 'Altura y Teorema de Pitot', tex: '2r + CD = BC + AD', note: 'La altura recta mide $AB = 2r$.' },
            ],
            steps: [
              { title: 'Calcular el lado recto $AB$', text: 'El lado perpendicular a las bases equivale al diámetro de la circunferencia inscrita:', tex: `AB = 2(${r}) = ${2 * r}\\text{ cm}` },
              { title: 'Aplicar Pitot', text: 'Igualamos la suma de los lados opuestos:', tex: `${2 * r} + ${L} = ${askMode === 'b' ? `x + ${B}` : `${b} + x`}` },
              { title: 'Despejar $x$', text: 'Resolvemos la ecuación:', tex: `x = ${2 * r + L} - ${otherBase} = ${ansVal}\\text{ cm}` },
            ],
            tip: 'No necesitas Pitágoras si ya conoces $r$, $CD$ y una base: Pitot te da la otra base en un solo paso.',
            hint: `2(${r}) + ${L} = x + ${otherBase} → x = ${ansVal} cm.`,
            ...opt,
          };
        }

        // targetId === 'tri_segmento_tangente'
        const tuples = [];
        for (let ab = 7; ab <= 16; ab++) {
          for (let ac = 8; ac <= 17; ac++) {
            for (let bc = 6; bc <= 18; bc++) {
              if (isTriangleValid(ab, ac, bc) && (ab + ac + bc) % 2 === 0) {
                const ap = (ab + ac - bc) / 2;
                if (ap >= 2 && ab - ap >= 2 && ac - ap >= 2 && tuples.length < 40) {
                  tuples.push({ ab, ac, bc, ap });
                }
              }
            }
          }
        }
        const { ab, ac, bc, ap } = pickOne(tuples);
        const p = (ab + ac + bc) / 2;
        const opt = buildSmartOptions({
          correctTex: String(ap),
          correctRaw: String(ap),
          correctNum: ap,
          distractors: [ab - ap, bc - (ab - ap), Math.max(1, ap + 3), p],
          unit: 'cm',
        });
        return {
          title: 'Segmento tangente desde un vértice del triángulo',
          unit: 'cm',
          params: { r: 4 },
          diagram: isDeco ? null : {
            type: 'pdf2_circ_tri_trap_insc',
            data: { mode: 'tri_inscrita', a: bc, b: ac, c: ab, abLabel: `${ab}`, bcLabel: `${bc}`, acLabel: `${ac}`, xLabel: 'x' },
          },
          prompt: `Una circunferencia está inscrita en un triángulo $ABC$ y es tangente a los lados $AB$, $BC$ y $AC$ en los puntos $P$, $Q$ y $R$, respectivamente. Si $AB = ${ab}\\text{ cm}$, $BC = ${bc}\\text{ cm}$ y $AC = ${ac}\\text{ cm}$, calcula $AP = x$.`,
          answerNum: ap,
          answerRaw: String(ap),
          formulasUsed: [
            { name: 'Segmento tangente al incírculo', tex: 'AP = p - BC = \\frac{AB + AC - BC}{2}', note: 'Donde $p$ es el semiperímetro de $\\triangle ABC$.' },
          ],
          steps: [
            { title: 'Calcular el semiperímetro $p$', text: 'Sumamos los tres lados y dividimos entre $2$:', tex: `p = \\frac{${ab} + ${bc} + ${ac}}{2} = ${p}\\text{ cm}` },
            { title: 'Aplicar la fórmula del segmento tangente', text: 'El tramo tangente desde el vértice $A$ es el semiperímetro menos el lado opuesto $BC$:', tex: `x = AP = p - BC = ${p} - ${bc} = ${ap}\\text{ cm}` },
          ],
          tip: 'Atajo infalible: el segmento tangente desde un vértice siempre es el semiperímetro menos el lado opuesto a ese vértice.',
          hint: `p = ${p} cm → AP = ${p} − ${bc} = ${ap} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf2_circ_dos_tangentes_deco',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['tangente_comun_ab', 'hallar_radio_menor', 'poleas_correa_deco'],
      title: 'Tangente común a dos circunferencias tangentes exteriores',
      graphKey: 'circunferencia',
      unit: 'cm',
      tex: 'AB = 2\\sqrt{R \\cdot r}',
      build({ isDeco, targetId }) {
        const tuples = [];
        for (let m = 2; m <= 6; m++) {
          for (let n = 1; n < m; n++) {
            for (let k = 1; k <= 3; k++) {
              const R = m * m * k;
              const r = n * n * k;
              const ab = 2 * m * n * k;
              if (R <= 48 && tuples.length < 36) {
                tuples.push({ R, r, ab });
              }
            }
          }
        }
        const { R, r, ab } = pickOne(tuples);

        if (targetId === 'hallar_radio_menor') {
          const opt = buildSmartOptions({
            correctTex: String(r),
            correctRaw: String(r),
            correctNum: r,
            distractors: [2 * r, Math.round(ab / 2), Math.max(1, R - ab), r + 2],
            unit: 'cm',
          });
          return {
            title: 'Radio menor en circunferencias tangentes exteriores',
            unit: 'cm',
            params: { r: R, r2: r },
            diagram: isDeco ? null : {
              type: 'pdf2_circ_dos_tangentes',
              data: { R, r, RLabel: `${R}`, rLabel: 'x', xLabel: `${ab}` },
            },
            prompt: `Dos circunferencias de centros $O_1$ y $O_2$ son tangentes exteriores entre sí y tangentes a una misma recta en los puntos $A$ y $B$, respectivamente. Si el radio mayor es $R = ${R}\\text{ cm}$ y $AB = ${ab}\\text{ cm}$, calcula el radio menor $r = x$.`,
            answerNum: r,
            answerRaw: String(r),
            formulasUsed: [
              { name: 'Tangente común exterior (circunferencias tangentes)', tex: 'AB = 2\\sqrt{R \\cdot r}', note: 'Relación exacta cuando la distancia entre centros es $d = R + r$.' },
            ],
            steps: [
              { title: 'Plantear la fórmula de la tangente común', text: 'Como las circunferencias son tangentes exteriores ($O_1O_2 = R + r$), la tangente común $AB$ satisface:', tex: `${ab} = 2\\sqrt{${R} \\cdot x}` },
              { title: 'Dividir entre $2$ y elevar al cuadrado', text: `Despejamos la raíz y elevamos al cuadrado ambos miembros:`, tex: `\\sqrt{${R}x} = ${ab / 2} \\implies ${R}x = ${(ab / 2) * (ab / 2)} \\implies x = ${r}\\text{ cm}` },
            ],
            tip: 'En lugar de repetir Pitágoras cada vez, usa directo $AB = 2\\sqrt{Rr}$ cuando las dos circunferencias se toquen por fuera.',
            hint: `2√(${R}x) = ${ab} → ${R}x = ${(ab / 2) * (ab / 2)} → x = ${r} cm.`,
            ...opt,
          };
        }

        const opt = buildSmartOptions({
          correctTex: String(ab),
          correctRaw: String(ab),
          correctNum: ab,
          distractors: [R + r, R - r, ab + 4, Math.max(2, ab - 4)],
          unit: 'cm',
        });
        const isPolea = targetId === 'poleas_correa_deco' || isDeco;
        return {
          title: isPolea ? 'Poleas tangentes sobre una faja plana' : 'Segmento tangente común AB',
          unit: 'cm',
          params: { r: R, r2: r },
          diagram: isDeco ? null : {
            type: 'pdf2_circ_dos_tangentes',
            data: { R, r, RLabel: `${R}`, rLabel: `${r}`, xLabel: 'x' },
          },
          prompt: isPolea
            ? `En un taller mecánico, dos rodillos circulares de radios $R = ${R}\\text{ cm}$ y $r = ${r}\\text{ cm}$ están en contacto exterior entre sí y apoyados sobre un piso horizontal perfectamente plano en los puntos $A$ y $B$. Determina la distancia horizontal entre los puntos de apoyo $A$ y $B$.`
            : `Dos circunferencias de radios $R = ${R}\\text{ cm}$ y $r = ${r}\\text{ cm}$ son tangentes exteriores entre sí y tangentes a una recta común en los puntos $A$ y $B$. Calcula la longitud del segmento $AB = x$.`,
          answerNum: ab,
          answerRaw: String(ab),
          formulasUsed: [
            { name: 'Teorema de Pitágoras con centros tangentes', tex: 'AB = \\sqrt{(R + r)^2 - (R - r)^2} = 2\\sqrt{R \\cdot r}', note: 'Al trazar la paralela a $AB$ desde el centro menor, la hipotenusa es $R + r$ y el cateto vertical es $R - r$.' },
          ],
          steps: [
            { title: 'Identificar la distancia entre centros', text: 'Al ser tangentes exteriores, la distancia entre sus centros es la suma de radios: $d = R + r$.' },
            { title: 'Aplicar la relación directa $AB = 2\\sqrt{Rr}$', text: 'Sustituimos los valores de ambos radios:', tex: `AB = 2\\sqrt{${R} \\cdot ${r}} = 2\\sqrt{${R * r}} = 2(${ab / 2}) = ${ab}\\text{ cm}` },
          ],
          tip: 'Cuando dos ruedas o circunferencias son tangentes exteriores sobre una recta, la distancia entre sus apoyos siempre es $2\\sqrt{Rr}$.',
          hint: `AB = 2√(${R}·${r}) = ${ab} cm.`,
          ...opt,
        };
      },
    },

    // Cap. 2: Ángulos en la Circunferencia (5–8)
    {
      tplId: 'pdf2_circ_central_semicirc',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['central_e_inscrito', 'diametro_semicirc'],
      title: 'Ángulo central, inscrito y semicircunferencia',
      graphKey: 'circunferencia',
      unit: '°',
      tex: 'm\\angle AOC = 2\\cdot m\\angle ABC,\\; m\\angle APB = 90^\\circ',
      build({ isDeco, targetId }) {
        if (targetId === 'diametro_semicirc') {
          const alphas = [];
          for (let a = 25; a <= 62; a++) alphas.push(a); // 38 tuplas
          const alpha = pickOne(alphas);
          const x = 90 - alpha;
          const opt = buildSmartOptions({
            correctTex: String(x),
            correctRaw: String(x),
            correctNum: x,
            distractors: [alpha, 180 - alpha, Math.round(alpha / 2), x + 8],
            unit: '°',
          });
          return {
            title: 'Ángulo inscrito en una semicircunferencia',
            unit: '°',
            params: { r: 6 },
            diagram: isDeco ? null : {
              type: 'pdf2_circ_ang_central_insc',
              data: { mode: 'semicirc_diam', phi: 2 * alpha, aLabel: `${alpha}°`, bLabel: 'x' },
            },
            prompt: `En la semicircunferencia de diámetro $AB$ y centro $O$, se ubica un punto $P$ sobre el arco $AB$ tal que $m\\angle PAB = ${alpha}^\\circ$. Calcula $x = m\\angle PBA$.`,
            answerNum: x,
            answerRaw: String(x),
            formulasUsed: [
              { name: 'Ángulo inscrito en semicircunferencia', tex: 'm\\angle APB = 90^\\circ', note: 'Todo ángulo inscrito que subtiende un diámetro es recto.' },
              { name: 'Ángulos agudos en $\\triangle APB$', tex: 'm\\angle PAB + m\\angle PBA = 90^\\circ', note: 'Los dos ángulos agudos del triángulo rectángulo son complementarios.' },
            ],
            steps: [
              { title: 'Reconocer el ángulo recto en $P$', text: 'Como $AB$ es diámetro de la semicircunferencia, el ángulo inscrito en $P$ mide $m\\angle APB = 90^\\circ$.' },
              { title: 'Calcular $x$ por complemento', text: 'En el triángulo rectángulo $APB$:', tex: `x = 90^\\circ - ${alpha}^\\circ = ${x}^\\circ` },
            ],
            tip: 'Siempre que veas un diámetro $AB$ y un punto $P$ sobre la circunferencia, marca al instante el ángulo recto $m\\angle APB = 90^\\circ$.',
            hint: `m∠APB = 90° → x = 90° − ${alpha}° = ${x}°.`,
            ...opt,
          };
        }

        // targetId === 'central_e_inscrito'
        const thetas = [];
        for (let t = 64; t <= 136; t += 2) thetas.push(t); // 37 tuplas
        const theta = pickOne(thetas);
        const x = theta / 2;
        const askCentral = pickOne([true, false]);
        const ans = askCentral ? theta : x;
        const opt = buildSmartOptions({
          correctTex: String(ans),
          correctRaw: String(ans),
          correctNum: ans,
          distractors: [askCentral ? x : theta, 180 - ans, ans + 10, Math.max(8, ans - 8)],
          unit: '°',
        });
        return {
          title: 'Relación entre ángulo central e inscrito',
          unit: '°',
          params: { r: 6 },
          diagram: isDeco ? null : {
            type: 'pdf2_circ_ang_central_insc',
            data: {
              mode: 'central_insc',
              theta,
              oLabel: askCentral ? 'x' : `${theta}°`,
              bLabel: askCentral ? `${x}°` : 'x',
            },
          },
          prompt: askCentral
            ? `En una circunferencia de centro $O$, el ángulo inscrito $\\angle ABC$ mide $${x}^\\circ$. Calcula la medida del ángulo central $x = m\\angle AOC$ que subtiende el mismo arco $\\widehat{AC}$.`
            : `En una circunferencia de centro $O$, el ángulo central $\\angle AOC$ mide $${theta}^\\circ$. Calcula la medida del ángulo inscrito $x = m\\angle ABC$ que subtiende el mismo arco $\\widehat{AC}$.`,
          answerNum: ans,
          answerRaw: String(ans),
          formulasUsed: [
            { name: 'Ángulo central e inscrito', tex: 'm\\angle AOC = 2 \\cdot m\\angle ABC', note: 'El ángulo central mide igual que su arco, y el ángulo inscrito mide la mitad de dicho arco.' },
          ],
          steps: [
            { title: 'Relacionar ambos ángulos con el arco $\\widehat{AC}$', text: `El ángulo central $\\angle AOC$ mide igual que el arco $\\widehat{AC}$, mientras que el ángulo inscrito $\\angle ABC$ mide la mitad del mismo arco.` },
            { title: askCentral ? 'Duplicar el ángulo inscrito' : 'Dividir el ángulo central entre $2$', text: 'Aplicamos $m\\angle AOC = 2\\cdot m\\angle ABC$:', tex: askCentral ? `x = 2(${x}^\\circ) = ${theta}^\\circ` : `x = \\frac{${theta}^\\circ}{2} = ${x}^\\circ` },
          ],
          tip: 'Verifica siempre que ambos ángulos abarquen el mismo arco $\\widehat{AC}$: el del centro es el doble del inscrito.',
          hint: askCentral ? `x = 2(${x}°) = ${theta}°.` : `x = ${theta}° / 2 = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf2_circ_interior_exterior',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['cuerdas_perp_arcos', 'secantes_y_cuerdas_ang'],
      title: 'Ángulo interior y ángulo exterior',
      graphKey: 'circunferencia',
      unit: '°',
      tex: '\\angle M = \\frac{m\\widehat{AB} + m\\widehat{CD}}{2},\\; \\angle P = \\frac{m\\widehat{BD} - m\\widehat{AC}}{2}',
      build({ isDeco, targetId }) {
        if (targetId === 'secantes_y_cuerdas_ang') {
          const tuples = [];
          for (let p = 14; p <= 34; p += 2) {
            for (let ac = 26; ac <= 58; ac += 4) {
              const bd = ac + 2 * p;
              const m = ac + p;
              if (bd <= 130 && tuples.length < 40) {
                tuples.push({ p, ac, bd, m });
              }
            }
          }
          const { p, ac, bd, m } = pickOne(tuples);
          const askBD = pickOne([true, false]);
          if (askBD) {
            const opt = buildSmartOptions({
              correctTex: String(bd),
              correctRaw: String(bd),
              correctNum: bd,
              distractors: [m - p, 2 * m - p, bd + 10, Math.max(10, bd - 12)],
              unit: '°',
            });
            return {
              title: 'Sistema con ángulo exterior e interior',
              unit: '°',
              params: { r: 6 },
              diagram: isDeco ? null : {
                type: 'pdf2_circ_int_ext',
                data: { mode: 'secantes_cuerdas', pLabel: `${p}°`, mLabel: `${m}°`, bdLabel: 'x' },
              },
              prompt: `Desde un punto exterior $P$ se trazan las secantes $PAB$ y $PCD$ a una circunferencia formando $m\\angle BPD = ${p}^\\circ$. Si las cuerdas $AD$ y $BC$ se cortan en $M$ formando $m\\angle BMD = ${m}^\\circ$, calcula la medida del arco $x = m\\widehat{BD}$.`,
              answerNum: bd,
              answerRaw: String(bd),
              formulasUsed: [
                { name: 'Ángulo exterior entre secantes', tex: 'm\\angle BPD = \\frac{m\\widehat{BD} - m\\widehat{AC}}{2}', note: 'Semidiferencia entre el arco mayor lejano y el menor cercano.' },
                { name: 'Ángulo interior entre cuerdas', tex: 'm\\angle BMD = \\frac{m\\widehat{BD} + m\\widehat{AC}}{2}', note: 'Semisuma de los arcos opuestos al ángulo interior.' },
              ],
              steps: [
                { title: 'Sumar las ecuaciones de ambos ángulos', text: 'Al sumar $m\\angle BMD + m\\angle BPD$, el arco menor $m\\widehat{AC}$ se cancela:', tex: `m\\angle BMD + m\\angle BPD = \\frac{m\\widehat{BD} + m\\widehat{AC}}{2} + \\frac{m\\widehat{BD} - m\\widehat{AC}}{2} = m\\widehat{BD}` },
                { title: 'Calcular $x = m\\widehat{BD}$', text: 'Sumamos directamente ambos ángulos dados:', tex: `x = ${m}^\\circ + ${p}^\\circ = ${bd}^\\circ` },
              ],
              tip: 'Atajo directo PUCP: el arco mayor siempre es la suma del ángulo interior y el exterior ($m\\widehat{BD} = \\angle M + \\angle P$).',
              hint: `m(BD) = ∠M + ∠P = ${m}° + ${p}° = ${bd}°.`,
              ...opt,
            };
          }

          const opt = buildSmartOptions({
            correctTex: String(m),
            correctRaw: String(m),
            correctNum: m,
            distractors: [bd - 2 * p, bd + p, Math.round(bd / 2), m + 8],
            unit: '°',
          });
          return {
            title: 'Ángulo interior a partir del arco mayor y ángulo exterior',
            unit: '°',
            params: { r: 6 },
            diagram: isDeco ? null : {
              type: 'pdf2_circ_int_ext',
              data: { mode: 'secantes_cuerdas', pLabel: `${p}°`, mLabel: 'x', bdLabel: `${bd}°` },
            },
            prompt: `Desde un punto exterior $P$ se trazan las secantes $PAB$ y $PCD$ formando $m\\angle BPD = ${p}^\\circ$, y el arco exterior mide $m\\widehat{BD} = ${bd}^\\circ$. Si las cuerdas $AD$ y $BC$ se cortan en $M$, calcula $x = m\\angle BMD$.`,
            answerNum: m,
            answerRaw: String(m),
            formulasUsed: [
              { name: 'Ángulo exterior', tex: 'm\\angle BPD = \\frac{m\\widehat{BD} - m\\widehat{AC}}{2}', note: 'Permite hallar $m\\widehat{AC}$.' },
              { name: 'Ángulo interior', tex: 'm\\angle BMD = \\frac{m\\widehat{BD} + m\\widehat{AC}}{2}', note: 'Semisuma de los arcos opuestos.' },
            ],
            steps: [
              { title: 'Despejar el arco menor $m\\widehat{AC}$', text: 'De la fórmula del ángulo exterior:', tex: `${p}^\\circ = \\frac{${bd}^\\circ - m\\widehat{AC}}{2} \\implies m\\widehat{AC} = ${ac}^\\circ` },
              { title: 'Calcular $x = m\\angle BMD$', text: 'Aplicamos la semisuma de los arcos opuestos:', tex: `x = \\frac{${bd}^\\circ + ${ac}^\\circ}{2} = ${m}^\\circ` },
            ],
            tip: 'Como $m\\widehat{BD} = \\angle M + \\angle P$, también puedes hallar al instante $\\angle M = m\\widehat{BD} - \\angle P$.',
            hint: `m(AC) = ${bd}° − 2(${p}°) = ${ac}° → x = (${bd}° + ${ac}°)/2 = ${m}°.`,
            ...opt,
          };
        }

        // targetId === 'cuerdas_perp_arcos'
        const tuples = [];
        for (let x = 10; x <= 30; x += 2) {
          for (let p = 2; p <= 4; p++) {
            for (let q = 1; q <= 3; q++) {
              const c1 = randInt(6, 18);
              const c2 = 180 - (p + q) * x - c1;
              if (p * x + c1 >= 24 && q * x + c2 >= 24 && Math.abs(c2) <= 30 && tuples.length < 40) {
                tuples.push({ x, p, q, c1, c2 });
              }
            }
          }
        }
        const { x, p, q, c1, c2 } = pickOne(tuples);
        const c2Str = c2 === 0 ? '' : (c2 > 0 ? ` + ${c2}` : ` - ${Math.abs(c2)}`);
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [Math.round(90 / (p + q)), x + 5, Math.max(4, x - 4), p * x + c1],
          unit: '°',
        });
        return {
          title: 'Cuerdas perpendiculares y arcos opuestos',
          unit: '°',
          params: { r: 6 },
          diagram: isDeco ? null : {
            type: 'pdf2_circ_int_ext',
            data: {
              mode: 'cuerdas',
              perp: true,
              arcAB: `(${p}x+${c1})°`,
              arcCD: `(${q === 1 ? 'x' : q + 'x'}${c2Str.replace(/\s+/g, '')})°`,
            },
          },
          prompt: `Dos cuerdas $AC$ y $BD$ se cortan perpendicularmente dentro de una circunferencia. Si los arcos opuestos miden $m\\widehat{AB} = (${p}x + ${c1})^\\circ$ y $m\\widehat{CD} = (${q === 1 ? 'x' : q + 'x'}${c2Str})^\\circ$, calcula el valor de $x$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Ángulo interior recto', tex: '90^\\circ = \\frac{m\\widehat{AB} + m\\widehat{CD}}{2} \\implies m\\widehat{AB} + m\\widehat{CD} = 180^\\circ', note: 'Cuando dos cuerdas son perpendiculares, los arcos opuestos siempre suman $180^\\circ$.' },
          ],
          steps: [
            { title: 'Igualar la suma de arcos opuestos a $180^\\circ$', text: 'Como el ángulo interior es $90^\\circ$, la suma de los arcos opuestos es el doble:', tex: `(${p}x + ${c1}) + (${q === 1 ? 'x' : q + 'x'}${c2Str}) = 180` },
            { title: 'Resolver para $x$', text: 'Agrupamos los términos semejantes y despejamos:', tex: `${p + q}x = ${(p + q) * x} \\implies x = ${x}^\\circ` },
          ],
          tip: 'Cuerdas perpendiculares equivalen a decir que la suma de arcos opuestos es $180^\\circ$ (nunca $90^\\circ$).',
          hint: `${p + q}x + (${c1 + c2}) = 180 → x = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf2_circ_tangentes_semiinscrito',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['sombrero_arco_mayor', 'semiinscrito_inscrito'],
      title: 'Regla del sombrero y ángulo semiinscrito',
      graphKey: 'circunferencia',
      unit: '°',
      tex: 'm\\angle AMB = 90^\\circ - \\frac{P}{2},\\; \\angle_{\\text{semiinscrito}} = \\angle_{\\text{inscrito}}',
      build({ isDeco, targetId }) {
        if (targetId === 'semiinscrito_inscrito') {
          const tuples = [];
          for (let x = 10; x <= 30; x += 2) {
            for (let a = 2; a <= 4; a++) {
              for (let c = 1; c < a; c++) {
                const b = randInt(4, 16);
                const dVal = (a - c) * x + b;
                const ang = a * x + b;
                if (ang >= 24 && ang <= 78 && dVal <= 55 && tuples.length < 40) {
                  tuples.push({ x, a, b, c, d: dVal, ang });
                }
              }
            }
          }
          const { x, a, b, c, d: dVal, ang } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(x),
            correctRaw: String(x),
            correctNum: x,
            distractors: [ang, Math.round(ang / 2), x + 5, Math.max(3, x - 4)],
            unit: '°',
          });
          return {
            title: 'Ángulo semiinscrito e inscrito sobre la misma cuerda',
            unit: '°',
            params: { r: 6 },
            diagram: isDeco ? null : {
              type: 'pdf2_circ_tan_inscriptible',
              data: {
                mode: 'semiinscrito',
                semiLabel: `(${a}x+${b})°`,
                inscLabel: `(${c === 1 ? 'x' : c + 'x'}+${dVal})°`,
              },
            },
            prompt: `Una recta es tangente a una circunferencia en $A$. Con la cuerda $AB$ forma un ángulo semiinscrito de medida $(${a}x + ${b})^\\circ$, mientras que el ángulo inscrito $\\angle ACB$ que subtiende el mismo arco $\\widehat{AB}$ mide $(${c === 1 ? 'x' : c + 'x'} + ${dVal})^\\circ$. Calcula $x$.`,
            answerNum: x,
            answerRaw: String(x),
            formulasUsed: [
              { name: 'Ángulo semiinscrito', tex: 'm\\angle_{\\text{semiinscrito}} = \\frac{m\\widehat{AB}}{2}', note: 'Mide la mitad del arco determinado por la cuerda y la tangente.' },
              { name: 'Igualdad con ángulo inscrito', tex: 'm\\angle_{\\text{semiinscrito}} = m\\angle_{\\text{inscrito}}', note: 'Ambos miden la mitad del mismo arco $\\widehat{AB}$.' },
            ],
            steps: [
              { title: 'Igualar ambos ángulos', text: 'Como el ángulo semiinscrito y el ángulo inscrito $\\angle ACB$ subtienden el mismo arco $\\widehat{AB}$, tienen igual medida:', tex: `${a}x + ${b} = ${c === 1 ? 'x' : c + 'x'} + ${dVal}` },
              { title: 'Despejar $x$', text: 'Agrupamos los términos semejantes:', tex: `${a - c}x = ${dVal - b} \\implies x = ${x}^\\circ` },
            ],
            tip: 'El ángulo entre la tangente y una cuerda siempre iguala al ángulo inscrito que "mira" a esa misma cuerda desde el arco opuesto.',
            hint: `${a}x + ${b} = ${c}x + ${dVal} → x = ${x}°.`,
            ...opt,
          };
        }

        // targetId === 'sombrero_arco_mayor'
        const pVals = [];
        for (let p = 24; p <= 84; p += 2) pVals.push(p); // 31 tuplas
        const P = pickOne(pVals);
        const x = 90 - P / 2;
        const opt = buildSmartOptions({
          correctTex: String(x),
          correctRaw: String(x),
          correctNum: x,
          distractors: [180 - P, P, Math.round(P / 2), x + 8],
          unit: '°',
        });
        return {
          title: 'Ángulo inscrito frente a dos tangentes (regla del sombrero)',
          unit: '°',
          params: { r: 6 },
          diagram: isDeco ? null : {
            type: 'pdf2_circ_tan_inscriptible',
            data: { mode: 'dos_tan_m', pLabel: `${P}°`, mLabel: 'x' },
          },
          prompt: `Desde un punto exterior $P$ se trazan las tangentes $PA$ y $PB$ a una circunferencia formando $m\\angle APB = ${P}^\\circ$. Si $M$ es un punto ubicado en el arco mayor $\\widehat{AB}$, calcula $x = m\\angle AMB$.`,
          answerNum: x,
          answerRaw: String(x),
          formulasUsed: [
            { name: 'Regla del sombrero (tangentes)', tex: 'm\\angle APB + m\\widehat{AB}_{\\text{menor}} = 180^\\circ', note: 'El ángulo exterior entre dos tangentes es suplementario al arco menor.' },
            { name: 'Ángulo inscrito $m\\angle AMB$', tex: 'm\\angle AMB = \\frac{m\\widehat{AB}_{\\text{menor}}}{2} = 90^\\circ - \\frac{m\\angle APB}{2}', note: 'Subtiende el arco menor $\\widehat{AB}$.' },
          ],
          steps: [
            { title: 'Hallar el arco menor $\\widehat{AB}$', text: 'Por la propiedad de las dos tangentes desde $P$:', tex: `m\\widehat{AB} = 180^\\circ - ${P}^\\circ = ${180 - P}^\\circ` },
            { title: 'Calcular el ángulo inscrito en $M$', text: 'El ángulo inscrito $\\angle AMB$ mide la mitad del arco $\\widehat{AB}$:', tex: `x = \\frac{${180 - P}^\\circ}{2} = ${x}^\\circ` },
          ],
          tip: 'Atajo directo: cuando $M$ está en el arco mayor frente a dos tangentes, $m\\angle AMB = 90^\\circ - \\frac{P}{2}$.',
          hint: `m(AB) = 180° − ${P}° = ${180 - P}° → x = ${180 - P}° / 2 = ${x}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf2_circ_inscriptible_hex_deco',
      topic: 'Circunferencia',
      levels: ['intermedio', 'avanzado', 'deco'],
      targets: ['seis_puntos_cuerdas', 'faro_plaza_deco'],
      title: 'Seis puntos en la circunferencia y cuerdas secantes',
      graphKey: 'circunferencia',
      unit: '°',
      tex: '\\theta = \\alpha + \\beta - 180^\\circ',
      build({ isDeco, targetId }) {
        const tuples = [];
        for (let alpha = 98; alpha <= 142; alpha += 4) {
          for (let beta = 98; beta <= 142; beta += 4) {
            const sum = alpha + beta;
            if (sum >= 200 && sum <= 264 && tuples.length < 40) {
              tuples.push({ alpha, beta, theta: sum - 180 });
            }
          }
        }
        const { alpha, beta, theta } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: String(theta),
          correctRaw: String(theta),
          correctNum: theta,
          distractors: [360 - (alpha + beta), Math.round((alpha + beta) / 2), Math.abs(alpha - beta) + 12, theta + 10],
          unit: '°',
        });

        const isPlaza = targetId === 'faro_plaza_deco' || isDeco;
        return {
          title: isPlaza ? 'Plaza circular con seis miradores (DECO)' : 'Seis puntos sobre la circunferencia',
          unit: '°',
          params: { r: 6 },
          diagram: isDeco ? null : {
            type: 'pdf2_circ_tan_inscriptible',
            data: { mode: 'hex_cuerdas', alpha, beta, alphaLabel: `${alpha}°`, betaLabel: `${beta}°`, xLabel: 'x' },
          },
          prompt: isPlaza
            ? `En una plaza circular se ubican seis postes de observación $A, B, C, D, E$ y $F$ en sentido horario sobre el borde. Desde el poste $B$ se observa el tramo $AC$ bajo un ángulo $\\angle ABC = ${alpha}^\\circ$ y desde el poste $E$ se observa el tramo $FD$ bajo un ángulo $\\angle FED = ${beta}^\\circ$. Si se tienden dos cables rectos $AD$ y $FC$ que se cruzan en el interior en $K$, calcula la medida del ángulo agudo $x$ formado por dichos cables.`
            : `Sobre una circunferencia se ubican seis puntos consecutivos $A, B, C, D, E$ y $F$ en sentido horario. Si $m\\angle ABC = ${alpha}^\\circ$ y $m\\angle FED = ${beta}^\\circ$, calcula la medida del ángulo agudo $x$ que forman las cuerdas $AD$ y $FC$ al cortarse en $K$.`,
          answerNum: theta,
          answerRaw: String(theta),
          formulasUsed: [
            { name: 'Arcos complementarios por ángulo inscrito', tex: 'm\\widehat{AC} = 360^\\circ - 2\\alpha,\\; m\\widehat{DF} = 360^\\circ - 2\\beta', note: 'Cada ángulo inscrito obtuso deja un arco menor igual a $360^\\circ$ menos el doble del ángulo.' },
            { name: 'Ángulo interior agudo en $K$', tex: 'x = 180^\\circ - \\frac{m\\widehat{AC} + m\\widehat{DF}}{2} = \\alpha + \\beta - 180^\\circ', note: 'El ángulo obtuso $m\\angle AKC$ es $360^\\circ - (\\alpha + \\beta)$, cuyo suplemento agudo es $\\alpha + \\beta - 180^\\circ$.' },
          ],
          steps: [
            { title: 'Hallar los arcos menores $\\widehat{AC}$ y $\\widehat{DF}$', text: 'El ángulo inscrito $\\angle ABC$ subtiende el arco mayor $\\widehat{CDA} = 2\\alpha$, por lo que el arco menor $\\widehat{AC}$ mide $360^\\circ - 2\\alpha$. Análogamente para $\\widehat{DF}$:', tex: `m\\widehat{AC} = 360^\\circ - 2(${alpha}^\\circ) = ${360 - 2 * alpha}^\\circ,\\quad m\\widehat{DF} = 360^\\circ - 2(${beta}^\\circ) = ${360 - 2 * beta}^\\circ` },
            { title: 'Calcular el ángulo interior obtuso en $K$', text: 'Por ángulo interior frente a los arcos $\\widehat{AC}$ y $\\widehat{DF}$:', tex: `m\\angle AKC = \\frac{${360 - 2 * alpha}^\\circ + ${360 - 2 * beta}^\\circ}{2} = ${360 - (alpha + beta)}^\\circ` },
            { title: 'Tomar el suplemento para el ángulo agudo $x$', text: 'Como $AD$ y $FC$ se cruzan formando pares suplementarios:', tex: `x = 180^\\circ - ${360 - (alpha + beta)}^\\circ = ${theta}^\\circ` },
          ],
          tip: 'Fórmula rápida para este clásico de 6 puntos: el ángulo agudo en el cruce siempre vale $\\alpha + \\beta - 180^\\circ$.',
          hint: `x = α + β − 180° = ${alpha}° + ${beta}° − 180° = ${theta}°.`,
          ...opt,
        };
      },
    },

    // ==================== PDF 3B: CAP. 3 Y 4 — ÁREAS DE REGIONES PLANAS (8 ARQUETIPOS MAESTROS) ====================
    {
      tplId: 'pdf3_area_tri_heron_inradio',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['heron_area', 'heron_inradio', 'rect_tangencia_mn', 'cuad_arcos_apd'],
      title: 'Área triangular: Herón, inradio, tangencia y arcos',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm²',
      tex: 'S = \\sqrt{p(p-a)(p-b)(p-c)},\\; r = \\frac{S}{p},\\; S = m \\cdot n',
      build({ isDeco, targetId }) {
        if (targetId === 'rect_tangencia_mn') {
          const tuples = [];
          for (let m = 2; m <= 10; m++) {
            for (let n = m + 1; n <= 14; n++) {
              if (tuples.length < 36) tuples.push({ m, n, area: m * n });
            }
          }
          const { m, n, area } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(area),
            correctRaw: String(area),
            correctNum: area,
            distractors: [2 * area, Math.round(area / 2), m + n, area + m],
            unit: 'cm²',
          });
          return {
            title: 'Área de triángulo rectángulo por segmentos de tangencia',
            unit: 'cm²',
            graphKey: 'triangulo_rect',
            params: { a: m + 2, b: n + 2, c: m + n },
            diagram: isDeco ? null : {
              type: 'pdf3_area_tri_heron',
              data: { mode: 'rect_tangencia', m, n, mLabel: `${m}`, nLabel: `${n}` },
            },
            prompt: `La circunferencia inscrita en un triángulo rectángulo $ABC$ (recto en $B$) es tangente a la hipotenusa $AC$ en el punto $D$, determinando $AD = ${m}\\text{ cm}$ y $DC = ${n}\\text{ cm}$. Calcula el área de la región triangular $ABC$.`,
            answerNum: area,
            answerRaw: String(area),
            formulasUsed: [
              { name: 'Área por segmentos tangentes en la hipotenusa', tex: 'S_{\\triangle ABC} = AD \\cdot DC = m \\cdot n', note: 'Al expresar los catetos como $m + r$ y $n + r$, Pitágoras simplifica $\\frac{(m+r)(n+r)}{2}$ a $m\\cdot n$.' },
            ],
            steps: [
              { title: 'Relacionar $r$ con $m$ y $n$ por Pitágoras', text: 'Los catetos miden $m + r$ y $n + r$, y la hipotenusa es $m + n$. Al expandir $(m+r)^2 + (n+r)^2 = (m+n)^2$ se obtiene $r^2 + (m+n)r = mn$.' },
              { title: 'Calcular el área directamente', text: `Sustituimos $m = ${m}$ y $n = ${n}$ en $S = m\\cdot n$:`, tex: `S = ${m} \\cdot ${n} = ${area}\\text{ cm}^2` },
            ],
            tip: 'Fórmula estrella PUCP: el área de todo triángulo rectángulo equivale al producto de los dos segmentos que deja el incírculo sobre la hipotenusa ($S = m\\cdot n$).',
            hint: `S = m · n = ${m} · ${n} = ${area} cm².`,
            ...opt,
          };
        }

        if (targetId === 'cuad_arcos_apd') {
          const ks = [];
          for (let k = 2; k <= 14; k++) ks.push(k);
          const k = pickOne(ks);
          const a = 2 * k;
          const coef = k * k;
          const texAns = `${coef}\\sqrt{3}`;
          const rawAns = `${coef}√3`;
          const numAns = coef * Math.sqrt(3);
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: numAns,
            distractors: [
              { tex: `${2 * coef}\\sqrt{3}`, raw: `${2 * coef}√3`, num: 2 * numAns },
              { tex: `${4 * coef}\\sqrt{3}`, raw: `${4 * coef}√3`, num: 4 * numAns },
              { tex: String(2 * coef), raw: String(2 * coef), num: 2 * coef },
              { tex: `${coef + 2}\\sqrt{3}`, raw: `${coef + 2}√3`, num: (coef + 2) * Math.sqrt(3) },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Triángulo equilátero formado por arcos en un cuadrado',
            unit: 'cm²',
            graphKey: 'cuadrilatero',
            params: { a, b: a, h: a },
            diagram: isDeco ? null : {
              type: 'pdf3_area_tri_heron',
              data: { mode: 'cuad_arcos', a, aLabel: `${a}` },
            },
            prompt: `En un cuadrado $ABCD$ de lado $a = ${a}\\text{ cm}$, se trazan dos arcos de circunferencia de radio $${a}\\text{ cm}$ con centros en $A$ y $D$, los cuales se cortan en el punto interior $P$. Calcula el área de la región triangular sombreada $APD$.`,
            answerNum: numAns,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Triángulo equilátero $APD$', tex: 'AP = PD = AD = a', note: 'Como $P$ pertenece a ambos arcos de radio $a$, los tres lados miden $a$.' },
              { name: 'Área del triángulo equilátero', tex: 'S = \\frac{a^2\\sqrt{3}}{4}', note: 'Área en función del lado $a$.' },
            ],
            steps: [
              { title: 'Identificar el triángulo equilátero $APD$', text: `Por radio de ambos arcos, $AP = a$ y $DP = a$, y como $AD = a$, $\\triangle APD$ es equilátero de lado $${a}\\text{ cm}$.` },
              { title: 'Calcular su área', text: 'Aplicamos $\\frac{a^2\\sqrt{3}}{4}$:', tex: `S = \\frac{(${a})^2\\sqrt{3}}{4} = ${texAns}\\text{ cm}^2` },
            ],
            tip: 'Al trazar arcos desde dos vértices adyacentes del cuadrado con radio igual al lado, el punto de corte forma un triángulo equilátero exacto.',
            hint: `ΔAPD equilátero de lado ${a} → S = (${a}²√3)/4 = ${rawAns} cm².`,
            ...opt,
          };
        }

        // 'heron_area' o 'heron_inradio'
        const herons = [
          { s: [13, 14, 15], area: 84, p: 21 },
          { s: [5, 12, 13], area: 30, p: 15 },
          { s: [8, 15, 17], area: 60, p: 20 },
          { s: [7, 24, 25], area: 84, p: 28 },
          { s: [9, 10, 17], area: 36, p: 18 },
          { s: [17, 25, 26], area: 204, p: 34 },
          { s: [15, 20, 25], area: 150, p: 30 },
        ];
        const fam = pickOne(herons);
        const k = randInt(1, 3);
        const c = fam.s[0] * k; // AB
        const b = fam.s[1] * k; // AC
        const a = fam.s[2] * k; // BC
        const p = fam.p * k;
        const S = fam.area * k * k;

        if (targetId === 'heron_inradio') {
          const rVal = S / p;
          const opt = buildSmartOptions({
            correctTex: String(rVal),
            correctRaw: String(rVal),
            correctNum: rVal,
            distractors: [2 * rVal, rVal + 2, Math.max(1, rVal - 1), p],
            unit: 'cm',
          });
          return {
            title: 'Inradio de un triángulo por fórmula de Herón',
            unit: 'cm',
            params: { a, b, c },
            diagram: isDeco ? null : {
              type: 'pdf3_area_tri_heron',
              data: { mode: 'heron', showIncircle: true, a, b, c, abLabel: `${c}`, bcLabel: `${a}`, acLabel: `${b}`, rLabel: 'x' },
            },
            prompt: `En un triángulo $ABC$ cuyos lados miden $AB = ${c}\\text{ cm}$, $BC = ${a}\\text{ cm}$ y $AC = ${b}\\text{ cm}$, calcula el inradio $x$ de la circunferencia inscrita.`,
            answerNum: rVal,
            answerRaw: String(rVal),
            formulasUsed: [
              { name: 'Fórmula de Herón', tex: 'S = \\sqrt{p(p - a)(p - b)(p - c)}', note: 'Donde $p = \\frac{a+b+c}{2}$ es el semiperímetro.' },
              { name: 'Inradio $r$', tex: 'S = p \\cdot r \\implies r = \\frac{S}{p}', note: 'Relación entre área, semiperímetro e inradio.' },
            ],
            steps: [
              { title: 'Calcular $p$ y el área $S$ por Herón', text: `El semiperímetro es $p = \\frac{${c} + ${a} + ${b}}{2} = ${p}\\text{ cm}$:`, tex: `S = \\sqrt{${p}(${p - c})(${p - a})(${p - b})} = ${S}\\text{ cm}^2` },
              { title: 'Despejar el inradio $x$', text: 'Dividimos $S$ entre $p$:', tex: `x = \\frac{${S}}{${p}} = ${rVal}\\text{ cm}` },
            ],
            tip: 'En $S = p\\cdot r$, usa siempre el semiperímetro $p$ (la mitad del perímetro), nunca $2p$.',
            hint: `p = ${p}, S = ${S} → x = ${S}/${p} = ${rVal} cm.`,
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
          title: 'Área triangular por fórmula de Herón',
          unit: 'cm²',
          params: { a, b, c },
          diagram: isDeco ? null : {
            type: 'pdf3_area_tri_heron',
            data: { mode: 'heron', showIncircle: false, a, b, c, abLabel: `${c}`, bcLabel: `${a}`, acLabel: `${b}` },
          },
          prompt: `Calcula el área de la región triangular $ABC$ sombreada cuyos lados miden $AB = ${c}\\text{ cm}$, $BC = ${a}\\text{ cm}$ y $AC = ${b}\\text{ cm}$.`,
          answerNum: S,
          answerRaw: String(S),
          formulasUsed: [
            { name: 'Fórmula de Herón', tex: 'S = \\sqrt{p(p - a)(p - b)(p - c)}', note: 'Con $p = \\frac{a+b+c}{2}$.' },
          ],
          steps: [
            { title: 'Calcular el semiperímetro $p$', text: 'Sumamos los tres lados y dividimos entre $2$:', tex: `p = \\frac{${c} + ${a} + ${b}}{2} = ${p}\\text{ cm}` },
            { title: 'Aplicar Herón', text: 'Evaluamos la raíz cuadrada:', tex: `S = \\sqrt{${p}(${p - c})(${p - a})(${p - b})} = ${S}\\text{ cm}^2` },
          ],
          tip: 'Factoriza en cuadrados dentro de la raíz antes de multiplicar para ahorrar tiempo.',
          hint: `p = ${p} → S = ${S} cm².`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf3_area_cuad_rombo_trap',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['trapecio_notable_area', 'rombo_perim_diag', 'rombo_perim_inradio'],
      title: 'Área de trapecio notable y rombo',
      graphKey: 'cuadrilatero',
      unit: 'cm²',
      tex: 'S_{\\text{trap}} = \\frac{B + b}{2}\\cdot h,\\; S_{\\text{rombo}} = \\frac{d_1\\cdot d_2}{2} = L\\cdot 2r',
      build({ isDeco, targetId }) {
        if (targetId === 'rombo_perim_inradio') {
          const tuples = [];
          for (let L = 6; L <= 20; L += 2) {
            for (let r = 2; r <= Math.floor((L - 1) / 2); r++) {
              if (tuples.length < 36) tuples.push({ L, perim: 4 * L, r, area: L * 2 * r });
            }
          }
          const { L, perim, r, area } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(area),
            correctRaw: String(area),
            correctNum: area,
            distractors: [Math.round(area / 2), 2 * area, perim * r, area + L],
            unit: 'cm²',
          });
          return {
            title: 'Área de un rombo por perímetro e inradio',
            unit: 'cm²',
            params: { a: L, b: L, h: 2 * r },
            diagram: isDeco ? null : {
              type: 'pdf3_area_trap_rombo',
              data: { mode: 'rombo', subMode: 'inradio', L, r, lLabel: `${L}`, rLabel: `${r}` },
            },
            prompt: `Un rombo $ABCD$ tiene un perímetro de $${perim}\\text{ cm}$ y el radio de su circunferencia inscrita mide $r = ${r}\\text{ cm}$. Calcula el área del rombo.`,
            answerNum: area,
            answerRaw: String(area),
            formulasUsed: [
              { name: 'Perímetro y altura del rombo', tex: 'L = \\frac{P}{4},\\; h = 2r', note: 'La altura del rombo equivale al diámetro $2r$ del incírculo.' },
              { name: 'Área del rombo', tex: 'S = L \\cdot 2r = p \\cdot r', note: 'Base por altura.' },
            ],
            steps: [
              { title: 'Hallar el lado $L$ y la altura $2r$', text: `Dividimos el perímetro entre $4$: $L = \\frac{${perim}}{4} = ${L}\\text{ cm}$, y la altura es $h = 2(${r}) = ${2 * r}\\text{ cm}$.` },
              { title: 'Calcular el área', text: 'Multiplicamos base por altura:', tex: `S = ${L} \\cdot ${2 * r} = ${area}\\text{ cm}^2` },
            ],
            tip: 'En todo polígono circunscrito se cumple $S = p\\cdot r$. En el rombo, $p = 2L$, así que $S = 2Lr$.',
            hint: `L = ${L}, h = ${2 * r} → S = ${area} cm².`,
            ...opt,
          };
        }

        if (targetId === 'rombo_perim_diag') {
          const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
          const tuples = [];
          for (const [a0, b0, c0] of triples) {
            for (let k = 1; k <= 4; k++) {
              const d1 = 2 * k * a0;
              const d2 = 2 * k * b0;
              const L = k * c0;
              tuples.push({ d1, d2, L, perim: 4 * L, area: (d1 * d2) / 2 });
            }
          }
          const { d1, d2, L, perim, area } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(area),
            correctRaw: String(area),
            correctNum: area,
            distractors: [2 * area, L * d1, L * d2, area + perim],
            unit: 'cm²',
          });
          return {
            title: 'Área de un rombo por perímetro y una diagonal',
            unit: 'cm²',
            params: { a: L, b: L, h: d1 },
            diagram: isDeco ? null : {
              type: 'pdf3_area_trap_rombo',
              data: { mode: 'rombo', subMode: 'diag', d1, d2, lLabel: `${L}`, d1Label: `${d1 / 2}`, d2Label: `${d2 / 2}` },
            },
            prompt: `Un rombo $ABCD$ tiene un perímetro de $${perim}\\text{ cm}$ y una de sus diagonales mide $${d1}\\text{ cm}$. Calcula el área del rombo.`,
            answerNum: area,
            answerRaw: String(area),
            formulasUsed: [
              { name: 'Pitágoras en las semidiagonales', tex: '\\left(\\frac{d_1}{2}\\right)^2 + \\left(\\frac{d_2}{2}\\right)^2 = L^2', note: 'Las diagonales del rombo son perpendiculares y se bisecan.' },
              { name: 'Área del rombo', tex: 'S = \\frac{d_1 \\cdot d_2}{2}', note: 'Semiproducto de las dos diagonales.' },
            ],
            steps: [
              { title: 'Hallar el lado $L$ y la otra diagonal $d_2$', text: `El lado mide $L = \\frac{${perim}}{4} = ${L}\\text{ cm}$ y la semidiagonal dada es $${d1 / 2}\\text{ cm}$. Por Pitágoras, $\\frac{d_2}{2} = \\sqrt{${L}^2 - ${d1 / 2}^2} = ${d2 / 2}\\text{ cm} \\implies d_2 = ${d2}\\text{ cm}$.` },
              { title: 'Calcular el área del rombo', text: 'Aplicamos el semiproducto de diagonales:', tex: `S = \\frac{${d1} \\cdot ${d2}}{2} = ${area}\\text{ cm}^2` },
            ],
            tip: 'Aplica Pitágoras con la MITAD de las diagonales y el lado $L$ del rombo.',
            hint: `L = ${L}, d₂/2 = ${d2 / 2} → S = (${d1}·${d2})/2 = ${area} cm².`,
            ...opt,
          };
        }

        // targetId === 'trapecio_notable_area'
        const tuples = [];
        for (let b = 4; b <= 10; b += 2) {
          for (let L = 4; L <= 12; L += 2) {
            const angA = pickOne([30, 60]);
            const proj = angA === 60 ? L / 2 : (L * Math.sqrt(3)) / 2;
            const B = b + Math.ceil(proj) + randInt(2, 6);
            if ((B + b) % 2 === 0 && B > b + proj + 0.5 && tuples.length < 36) {
              const med = (B + b) / 2;
              if (angA === 30) {
                const h = L / 2;
                tuples.push({ b, B, L, angA, area: med * h, texAns: String(med * h), rawAns: String(med * h), numAns: med * h });
              } else {
                const coef = med * (L / 2);
                tuples.push({ b, B, L, angA, area: coef * Math.sqrt(3), texAns: `${coef}\\sqrt{3}`, rawAns: `${coef}√3`, numAns: coef * Math.sqrt(3) });
              }
            }
          }
        }
        const { b, B, L, angA, texAns, rawAns, numAns } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: texAns,
          correctRaw: rawAns,
          correctNum: numAns,
          distractors: angA === 30
            ? [2 * numAns, Math.max(2, numAns - L), ((B + b) * L) / 2, numAns + b]
            : [
                { tex: String(Math.round(numAns / Math.sqrt(3))), raw: String(Math.round(numAns / Math.sqrt(3))), num: numAns / Math.sqrt(3) },
                { tex: `${2 * Math.round(numAns / Math.sqrt(3))}\\sqrt{3}`, raw: `${2 * Math.round(numAns / Math.sqrt(3))}√3`, num: 2 * numAns },
                { tex: `${Math.round(numAns / Math.sqrt(3))}\\sqrt{2}`, raw: `${Math.round(numAns / Math.sqrt(3))}√2`, num: (numAns / Math.sqrt(3)) * Math.SQRT2 },
                { tex: `${Math.round(numAns / Math.sqrt(3)) + 4}\\sqrt{3}`, raw: `${Math.round(numAns / Math.sqrt(3)) + 4}√3`, num: (numAns / Math.sqrt(3) + 4) * Math.sqrt(3) },
              ],
          unit: 'cm²',
        });
        return {
          title: `Área de trapecio con ángulo notable de ${angA}°`,
          unit: 'cm²',
          graphKey: 'trapecio',
          params: { B, b, h: Math.max(3, Math.round(L * Math.sin((angA * Math.PI) / 180))) },
          diagram: isDeco ? null : {
            type: 'pdf3_area_trap_rombo',
            data: { mode: 'trapecio', b, B, L, angA, bLabel: `${b}`, BLabel: `${B}`, lLabel: `${L}` },
          },
          prompt: `En un trapecio $ABCD$ ($BC \\parallel AD$), las bases miden $BC = ${b}\\text{ cm}$ y $AD = ${B}\\text{ cm}$, el lado lateral mide $AB = ${L}\\text{ cm}$ y $m\\angle BAD = ${angA}^\\circ$. Calcula el área de la región trapezoidal.`,
          answerNum: numAns,
          answerRaw: rawAns,
          formulasUsed: [
            { name: 'Altura por triángulo notable', tex: `h = AB \\sin ${angA}^\\circ`, note: 'Al bajar la altura desde $B$ sobre $AD$.' },
            { name: 'Área del trapecio', tex: 'S = \\frac{B + b}{2} \\cdot h', note: 'Semisuma de las bases por la altura.' },
          ],
          steps: [
            { title: 'Hallar la altura $h$', text: `En el triángulo rectángulo formado en $A$ con ángulo $${angA}^\\circ$:`, tex: `h = ${L}\\sin ${angA}^\\circ = ${angA === 30 ? L / 2 : `${L / 2}\\sqrt{3}`}\\text{ cm}` },
            { title: 'Calcular el área del trapecio', text: 'Multiplicamos la mediana $\\frac{B+b}{2}$ por $h$:', tex: `S = \\frac{${B} + ${b}}{2} \\cdot ${angA === 30 ? L / 2 : `${L / 2}\\sqrt{3}`} = ${texAns}\\text{ cm}^2` },
          ],
          tip: 'Para hallar el área de un trapecio con ángulo notable, baja la altura desde el vértice superior y usa el triángulo notable de $30^\\circ\\text{--}60^\\circ$.',
          hint: `h = ${angA === 30 ? L / 2 : `${L / 2}√3`} → S = ${rawAns} cm².`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf3_area_cuadrado_sombreado',
      topic: 'Áreas de Regiones Planas',
      levels: ['intermedio', 'avanzado'],
      targets: ['cuad_equi_sombreado', 'octogono_pucp_2020', 'trapecio_rect_tri_interior'],
      title: 'Regiones sombreadas en cuadrado, octógono y trapecio',
      graphKey: 'cuadrilatero',
      unit: 'cm²',
      tex: 'S = k(3 - \\sqrt{3}),\\; S = 2R^2(\\sqrt{3} + 1),\\; S_{\\triangle PCD} = \\frac{Bp + bq}{2}',
      build({ isDeco, targetId }) {
        if (targetId === 'octogono_pucp_2020') {
          const Rvals = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
          const R = pickOne(Rvals);
          const coef = 2 * R * R;
          const texAns = `${coef}(\\sqrt{3} + 1)`;
          const rawAns = `${coef}(√3 + 1)`;
          const numAns = coef * (Math.sqrt(3) + 1);
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: numAns,
            distractors: [
              { tex: `${R * R}(\\sqrt{3} + 1)`, raw: `${R * R}(√3 + 1)`, num: R * R * (Math.sqrt(3) + 1) },
              { tex: `${coef}(\\sqrt{3} + 2)`, raw: `${coef}(√3 + 2)`, num: coef * (Math.sqrt(3) + 2) },
              { tex: `${2 * coef}(\\sqrt{3} + 1)`, raw: `${2 * coef}(√3 + 1)`, num: 2 * numAns },
              { tex: `${coef}\\sqrt{3}`, raw: `${coef}√3`, num: coef * Math.sqrt(3) },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Cuadrado inscrito y cuatro triángulos equiláteros exteriores',
            unit: 'cm²',
            graphKey: 'poligono',
            params: { n: 8, a: R },
            diagram: isDeco ? null : {
              type: 'pdf3_area_cuad_somb',
              data: { mode: 'octogono_pucp', rLabel: `${R}` },
            },
            prompt: `Un cuadrado está inscrito en una circunferencia de radio $R = ${R}\\text{ cm}$. Sobre cada uno de sus cuatro lados se construye hacia el exterior un triángulo equilátero. Calcula el área total de la región poligonal sombreada.`,
            answerNum: numAns,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Área del cuadrado inscrito', tex: 'A_{\\square} = 2R^2', note: 'Con diagonal $2R$, el lado mide $L = R\\sqrt{2}$ y el área es $L^2 = 2R^2$.' },
              { name: 'Área de los $4$ triángulos equiláteros', tex: '4\\cdot\\frac{L^2\\sqrt{3}}{4} = L^2\\sqrt{3} = 2R^2\\sqrt{3}', note: 'La suma de los $4$ triángulos equiláteros de lado $L$ equivale a $L^2\\sqrt{3}$.' },
            ],
            steps: [
              { title: 'Calcular el área del cuadrado inscrito', text: `Con radio $R = ${R}\\text{ cm}$, el lado del cuadrado es $L = ${R}\\sqrt{2}\\text{ cm}$ y su área vale:`, tex: `A_{\\square} = (${R}\\sqrt{2})^2 = ${2 * R * R}\\text{ cm}^2` },
              { title: 'Sumar los $4$ triángulos equiláteros exteriores', text: 'Los $4$ triángulos equiláteros suman $L^2\\sqrt{3} = 2R^2\\sqrt{3}$:', tex: `S = ${2 * R * R} + ${2 * R * R}\\sqrt{3} = ${texAns}\\text{ cm}^2` },
            ],
            tip: 'Atajo elegante: $4$ triángulos equiláteros de lado $L$ siempre suman $L^2\\sqrt{3}$, así que el área total es $L^2(\\sqrt{3} + 1)$ con $L^2 = 2R^2$.',
            hint: `L² = 2R² = ${2 * R * R} → S = ${rawAns} cm².`,
            ...opt,
          };
        }

        if (targetId === 'trapecio_rect_tri_interior') {
          const tuples = [];
          for (let b = 4; b <= 10; b += 2) {
            for (let B = b + 2; B <= 16; B += 2) {
              for (let p = 2; p <= 8; p++) {
                for (let q = 2; q <= 8; q++) {
                  const num = B * p + b * q;
                  if (num % 2 === 0 && tuples.length < 36) {
                    tuples.push({ b, B, p, q, area: num / 2 });
                  }
                }
              }
            }
          }
          const { b, B, p, q, area } = pickOne(tuples);
          const totalTrap = ((B + b) * (p + q)) / 2;
          const opt = buildSmartOptions({
            correctTex: String(area),
            correctRaw: String(area),
            correctNum: area,
            distractors: [totalTrap, totalTrap - area, Math.round((b * p + B * q) / 2), area + 4],
            unit: 'cm²',
          });
          return {
            title: 'Triángulo interior en trapecio rectángulo',
            unit: 'cm²',
            graphKey: 'trapecio',
            params: { B, b, h: p + q },
            diagram: isDeco ? null : {
              type: 'pdf3_area_cuad_somb',
              data: { mode: 'trap_rect_tri', b, B, p, q, bLabel: `${b}`, BLabel: `${B}`, pLabel: `${p}`, qLabel: `${q}` },
            },
            prompt: `En un trapecio rectángulo $ABCD$ (recto en $A$ y $B$), se ubica un punto $P$ sobre $AB$ tal que $BP = ${p}\\text{ cm}$ y $PA = ${q}\\text{ cm}$. Si las bases miden $BC = ${b}\\text{ cm}$ y $AD = ${B}\\text{ cm}$, calcula el área del triángulo sombreado $PCD$.`,
            answerNum: area,
            answerRaw: String(area),
            formulasUsed: [
              { name: 'Resta de áreas al trapecio rectángulo', tex: 'S_{\\triangle PCD} = S_{ABCD} - S_{\\triangle PBC} - S_{\\triangle PAD} = \\frac{B\\cdot p + b\\cdot q}{2}', note: 'Al restar los dos triángulos rectángulos laterales $\\frac{bp}{2}$ y $\\frac{Bq}{2}$ del trapecio $\\frac{(B+b)(p+q)}{2}$.' },
            ],
            steps: [
              { title: 'Calcular el área del trapecio y de los triángulos laterales', text: `El trapecio tiene altura $${p + q}\\text{ cm}$ y área $\\frac{${B}+${b}}{2}(${p + q}) = ${totalTrap}\\text{ cm}^2$. Los triángulos rectángulos $PBC$ y $PAD$ tienen áreas $\\frac{${b}\\cdot${p}}{2}$ y $\\frac{${B}\\cdot${q}}{2}$.` },
              { title: 'Restar para obtener $\\triangle PCD$', text: 'Simplificando algebraicamente resulta $\\frac{Bp + bq}{2}$:', tex: `S_{\\triangle PCD} = \\frac{${B}\\cdot${p} + ${b}\\cdot${q}}{2} = ${area}\\text{ cm}^2` },
            ],
            tip: 'En todo trapecio rectángulo, el área del triángulo $PCD$ con $P$ en el lado recto es simplemente $\\frac{B\\cdot BP + b\\cdot PA}{2}$ (productos cruzados).',
            hint: `S = (${B}·${p} + ${b}·${q})/2 = ${area} cm².`,
            ...opt,
          };
        }

        // targetId === 'cuad_equi_sombreado'
        const ks = [];
        for (let k = 2; k <= 24; k++) ks.push(k);
        const k = pickOne(ks);
        const texAns = `${k}(3 - \\sqrt{3})`;
        const rawAns = `${k}(3 - √3)`;
        const numAns = k * (3 - Math.sqrt(3));
        const opt = buildSmartOptions({
          correctTex: texAns,
          correctRaw: rawAns,
          correctNum: numAns,
          distractors: [
            { tex: `${k}(4 - \\sqrt{3})`, raw: `${k}(4 - √3)`, num: k * (4 - Math.sqrt(3)) },
            { tex: `${2 * k}(3 - \\sqrt{3})`, raw: `${2 * k}(3 - √3)`, num: 2 * numAns },
            { tex: `${k}(2 - \\sqrt{3})`, raw: `${k}(2 - √3)`, num: k * (2 - Math.sqrt(3)) },
            { tex: `${k}\\sqrt{3}`, raw: `${k}√3`, num: k * Math.sqrt(3) },
          ],
          unit: 'cm²',
        });
        return {
          title: 'Región sombreada en cuadrado con triángulo equilátero interior',
          unit: 'cm²',
          params: { a: 8, b: 8, h: 8 },
          diagram: isDeco ? null : {
            type: 'pdf3_area_cuad_somb',
            data: { mode: 'cuad_eq', sLabel: `${k}` },
          },
          prompt: `En un cuadrado $ABCD$, se construye hacia el interior el triángulo equilátero $CDE$. Si el área de la región triangular $BCE$ es $S = ${k}\\text{ cm}^2$, calcula el área de la región sombreada $ABED$.`,
          answerNum: numAns,
          answerRaw: rawAns,
          formulasUsed: [
            { name: 'Altura de $\\triangle BCE$ respecto a $BC$', tex: 'S_{\\triangle BCE} = \\frac{a \\cdot (a/2)}{2} = \\frac{a^2}{4}', note: 'Como $E$ está en la mediatriz de $CD$, su distancia al lado $BC$ es $\\frac{a}{2}$.' },
            { name: 'Área del cuadrado y de $\\triangle CDE$', tex: 'A_{\\square} = a^2 = 4S,\\; A_{\\triangle CDE} = \\frac{a^2\\sqrt{3}}{4} = S\\sqrt{3}', note: 'Restamos $\\triangle CDE$ y $\\triangle BCE$ del cuadrado.' },
          ],
          steps: [
            { title: 'Relacionar $S = A_{\\triangle BCE}$ con el lado $a$ del cuadrado', text: `Como $\\triangle CDE$ es equilátero, la altura desde $E$ hacia $BC$ mide $\\frac{a}{2}$, por lo que $S = \\frac{a(a/2)}{2} = \\frac{a^2}{4} = ${k}\\text{ cm}^2$, es decir, el cuadrado completo mide $a^2 = ${4 * k}\\text{ cm}^2$.` },
            { title: 'Restar $\\triangle CDE$ y $\\triangle BCE$', text: `El triángulo equilátero $\\triangle CDE$ mide $\\frac{a^2\\sqrt{3}}{4} = ${k}\\sqrt{3}\\text{ cm}^2$:`, tex: `A_{ABED} = ${4 * k} - ${k}\\sqrt{3} - ${k} = ${texAns}\\text{ cm}^2` },
          ],
          tip: 'Como $E$ está sobre la mediatriz de $CD$, su distancia al lado $BC$ siempre es $a/2$, lo que hace $A_{\\triangle BCE} = \\frac{a^2}{4}$ sin importar la orientación.',
          hint: `Cuadrado = 4(${k}), ΔCDE = ${k}√3, ΔBCE = ${k} → ${rawAns} cm².`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf3_area_terreno_deco',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['terreno_perim_diag_deco', 'talento_2020_perpend_deco', 'rect_razon_diag'],
      title: 'Áreas de terrenos rectangulares y aplicaciones DECO',
      graphKey: 'cuadrilatero',
      unit: 'm²',
      tex: 'S = \\frac{(P/2)^2 - d^2}{2}',
      build({ isDeco, targetId }) {
        if (targetId === 'talento_2020_perpend_deco') {
          const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
          const tuples = [];
          for (const [a0, b0, c0] of triples) {
            for (let k = 1; k <= 4; k++) {
              const m = k * a0;
              const n = k * b0;
              const diag = k * c0;
              tuples.push({ m, n, diag, area: m * n });
            }
          }
          const { m, n, diag, area } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(area),
            correctRaw: String(area),
            correctNum: area,
            distractors: [Math.round(area / 2), 2 * area, diag * m, area + diag],
            unit: 'm²',
          });
          return {
            title: 'Lote rectangular dividido por senderos perpendiculares (DECO)',
            unit: 'm²',
            params: { a: m, b: n, h: n },
            diagram: null,
            prompt: `Un parque rectangular $ABCD$ tiene una vereda diagonal de longitud $BD = ${diag}\\text{ m}$ y la suma de su largo y ancho es $${m + n}\\text{ m}$. Calcula el área del parque.`,
            answerNum: area,
            answerRaw: String(area),
            formulasUsed: [
              { name: 'Binomio y Pitágoras', tex: 'S = \\frac{(a + b)^2 - d^2}{2}', note: 'Permite hallar $ab$ directamente.' },
            ],
            steps: [
              { title: 'Aplicar $(a+b)^2 = a^2 + b^2 + 2S$', text: `Con $a + b = ${m + n}\\text{ m}$ y $d = ${diag}\\text{ m}$:`, tex: `S = \\frac{(${m + n})^2 - ${diag}^2}{2} = \\frac{${(m + n) ** 2} - ${diag * diag}}{2} = ${area}\\text{ m}^2` },
            ],
            tip: 'Siempre que conozcas $a+b$ y la diagonal $d$ de un rectángulo, usa $\\frac{(a+b)^2 - d^2}{2}$.',
            hint: `(${m + n}² − ${diag}²)/2 = ${area} m².`,
            ...opt,
          };
        }

        if (targetId === 'rect_razon_diag') {
          const ratios = [[3, 4, 5], [5, 12, 13], [8, 15, 17]];
          const tuples = [];
          for (const [p, q, r] of ratios) {
            for (let k = 2; k <= 8; k++) {
              tuples.push({ p, q, k, d: k * r, a: k * p, b: k * q, area: k * k * p * q });
            }
          }
          const { p, q, d, area } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(area),
            correctRaw: String(area),
            correctNum: area,
            distractors: [Math.round(area / 2), 2 * area, d * p, area + d],
            unit: 'm²',
          });
          return {
            title: 'Área rectangular por razón de lados y diagonal',
            unit: 'm²',
            params: { a: p * 2, b: q * 2, h: q * 2 },
            diagram: null,
            prompt: `Las dimensiones de una cancha rectangular están en la razón de $${p}$ a $${q}$, y su diagonal mide $${d}\\text{ m}$. Calcula el área de la cancha.`,
            answerNum: area,
            answerRaw: String(area),
            formulasUsed: [
              { name: 'Proporcionalidad y Pitágoras', tex: '(pk)^2 + (qk)^2 = d^2', note: 'Despejamos la constante de proporcionalidad $k$.' },
            ],
            steps: [
              { title: 'Hallar la constante $k$', text: `Con lados ${p}k y ${q}k:`, tex: `(${p}k)^2 + (${q}k)^2 = ${d}^2 \\implies ${p * p + q * q}k^2 = ${d * d} \\implies k = ${Math.round(d / Math.hypot(p, q))}` },
              { title: 'Calcular el área $S = pqk^2$', text: 'Multiplicamos ambos lados:', tex: `S = (${p}k)(${q}k) = ${area}\\text{ m}^2` },
            ],
            tip: 'Reconoce las ternas pitagóricas $(3,4,5)$, $(5,12,13)$, $(8,15,17)$ para hallar $k$ mentalmente.',
            hint: `k = ${Math.round(d / Math.hypot(p, q))} → S = ${area} m².`,
            ...opt,
          };
        }

        // targetId === 'terreno_perim_diag_deco'
        const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
        const tuples = [];
        for (const [a0, b0, c0] of triples) {
          for (let k = 1; k <= 5; k++) {
            const a = k * a0;
            const b = k * b0;
            const d = k * c0;
            tuples.push({ a, b, d, perim: 2 * (a + b), area: a * b });
          }
        }
        const { a, b, d, perim, area } = pickOne(tuples);
        const opt = buildSmartOptions({
          correctTex: String(area),
          correctRaw: String(area),
          correctNum: area,
          distractors: [2 * area, a * d, b * d, (a + b) * d],
          unit: 'm²',
        });
        return {
          title: isDeco ? 'Terreno cercado con diagonal (DECO)' : 'Área rectangular desde perímetro y diagonal',
          unit: 'm²',
          params: { a, b, h: b },
          diagram: null,
          prompt: `Un terreno rectangular está cercado con $${perim}\\text{ m}$ de malla y un camino diagonal lo cruza de esquina a esquina midiendo $${d}\\text{ m}$. Calcula el área del terreno.`,
          answerNum: area,
          answerRaw: String(area),
          formulasUsed: [
            { name: 'Identidad del área rectangular', tex: 'S = \\frac{(P/2)^2 - d^2}{2}', note: 'Se deduce de $(a+b)^2 = a^2 + b^2 + 2ab$.' },
          ],
          steps: [
            { title: 'Obtener el semiperímetro $a + b$', text: `Dividimos el perímetro entre $2$: $a + b = \\frac{${perim}}{2} = ${a + b}\\text{ m}$.` },
            { title: 'Despejar $S = ab$', text: 'Aplicamos la identidad del binomio:', tex: `S = \\frac{${a + b}^2 - ${d}^2}{2} = \\frac{${(a + b) ** 2} - ${d * d}}{2} = ${area}\\text{ m}^2` },
          ],
          tip: 'No necesitas resolver ecuación cuadrática: usa directo $\\frac{(P/2)^2 - d^2}{2}$.',
          hint: `(${a + b}² − ${d}²)/2 = ${area} m².`,
          ...opt,
        };
      },
    },

    // Cap. 4: Relación de Áreas y Área de Regiones Circulares (5–8)
    {
      tplId: 'pdf3_rel_areas_baricentro',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['baricentro_abg_agm', 'paralela_razon_areas', 'romboide_pm_pmd'],
      title: 'Relación de áreas: baricentro, paralela y romboide',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm²',
      tex: 'A_{\\triangle AGM} = \\frac{S}{6},\\; \\frac{A_1}{A_T} = \\left(\\frac{MN}{AC}\\right)^2,\\; A_{\\triangle PMD} = \\frac{A_{ABCD}}{12}',
      build({ isDeco, targetId }) {
        if (targetId === 'paralela_razon_areas') {
          const tuples = [];
          for (let m = 1; m <= 5; m++) {
            for (let n = m + 1; n <= 8; n++) {
              const p = m * m;
              const q = n * n - p;
              for (let k = 2; k <= 5; k++) {
                const ac = n * k;
                const mn = m * k;
                if (tuples.length < 36) tuples.push({ m, n, p, q, ac, mn });
              }
            }
          }
          const { m, n, p, q, ac, mn } = pickOne(tuples);
          const rawDistractors = [
            Math.max(1, Math.round((ac * p) / (p + q))),
            ac - mn,
            Math.round((ac * n) / (m + n)),
            mn + 3,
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
            unit: 'cm',
            params: { a: ac, b: ac + 2, c: ac + 3 },
            diagram: isDeco ? null : {
              type: 'pdf3_rel_baricentro',
              data: { mode: 'paralela', p, q, mnLabel: 'x', acLabel: `${ac}`, topLabel: `${p}S`, botLabel: `${q}S` },
            },
            prompt: `En un triángulo $ABC$ donde $AC = ${ac}\\text{ cm}$, se traza $MN \\parallel AC$ ($M \\in AB, N \\in BC$) de modo que el área de $\\triangle MBN$ es $${p}S$ y el área del trapecio $AMNC$ es $${q}S$. Calcula $MN = x$.`,
            answerNum: mn,
            answerRaw: String(mn),
            formulasUsed: [
              { name: 'Relación de áreas en semejanza', tex: '\\frac{A_{\\triangle MBN}}{A_{\\triangle ABC}} = \\left(\\frac{MN}{AC}\\right)^2', note: 'Compara el triángulo superior contra el triángulo TOTAL ($pS + qS$).' },
            ],
            steps: [
              { title: 'Sumar las áreas para obtener el total', text: `El área total $\\triangle ABC$ es $${p}S + ${q}S = ${p + q}S$.` },
              { title: 'Tomar raíz cuadrada a la razón de áreas', text: 'Igualamos las razones:', tex: `\\left(\\frac{x}{${ac}}\\right)^2 = \\frac{${p}}{${p + q}} \\implies \\frac{x}{${ac}} = \\frac{${m}}{${n}} \\implies x = ${mn}\\text{ cm}` },
            ],
            tip: 'Error clásico: comparar contra $qS$ en vez de $(p+q)S$. Siempre divide entre el triángulo TOTAL.',
            hint: `(x/${ac})² = ${p}/${p + q} → x = ${mn} cm.`,
            ...opt,
          };
        }

        if (targetId === 'romboide_pm_pmd') {
          const ks = [];
          for (let k = 2; k <= 24; k++) ks.push(k);
          const pmd = pickOne(ks);
          const total = 12 * pmd;
          const askTotal = pickOne([true, false]);
          const ans = askTotal ? total : pmd;
          const opt = buildSmartOptions({
            correctTex: String(ans),
            correctRaw: String(ans),
            correctNum: ans,
            distractors: [askTotal ? 6 * pmd : total / 6, askTotal ? 8 * pmd : total / 8, ans + 4, Math.max(2, ans - 2)],
            unit: 'cm²',
          });
          return {
            title: 'Relación de áreas en romboide con punto medio',
            unit: 'cm²',
            graphKey: 'cuadrilatero',
            params: { a: 10, b: 6, h: 5 },
            diagram: isDeco ? null : {
              type: 'pdf3_rel_baricentro',
              data: { mode: 'romboide_pm' },
            },
            prompt: askTotal
              ? `En un paralelogramo $ABCD$, $M$ es el punto medio de $CD$ y el segmento $AM$ corta a la diagonal $BD$ en $P$. Si el área de la región triangular sombreada $PMD$ mide $${pmd}\\text{ cm}^2$, calcula el área total del paralelogramo $ABCD$.`
              : `En un paralelogramo $ABCD$ de área $${total}\\text{ cm}^2$, $M$ es el punto medio de $CD$ y el segmento $AM$ corta a la diagonal $BD$ en $P$. Calcula el área del triángulo sombreado $PMD$.`,
            answerNum: ans,
            answerRaw: String(ans),
            formulasUsed: [
              { name: 'Baricentro de $\\triangle ACD$', tex: 'A_{\\triangle PMD} = \\frac{A_{\\triangle ACD}}{6} = \\frac{A_{ABCD}}{12}', note: 'El punto $P$ es baricentro de $\\triangle ACD$ (o por semejanza $\\triangle PMD \\sim \\triangle PBA$ en razón $1:2$).' },
            ],
            steps: [
              { title: 'Identificar la fracción del paralelogramo', text: `La diagonal $BD$ divide el paralelogramo en dos mitades iguales ($A_{\\triangle ABD} = A_{\\triangle BCD} = S/2$). Por semejanza $\\triangle PMD \\sim \\triangle PBA$ de razón $1:2$, se obtiene $A_{\\triangle PMD} = \\frac{1}{12}A_{ABCD}$.` },
              { title: 'Calcular el área pedida', text: 'Aplicamos el factor $12$:', tex: askTotal ? `A_{ABCD} = 12(${pmd}) = ${total}\\text{ cm}^2` : `A_{\\triangle PMD} = \\frac{${total}}{12} = ${pmd}\\text{ cm}^2` },
            ],
            tip: 'En todo paralelogramo, unir un vértice con el punto medio del lado opuesto y cortar la diagonal genera un triángulo pequeño de área $\\frac{1}{12}$ del total.',
            hint: `A(ΔPMD) = A(ABCD)/12 → ${ans} cm².`,
            ...opt,
          };
        }

        // targetId === 'baricentro_abg_agm'
        const areaTotal = 6 * randInt(4, 24);
        const subMode = pickOne(['agm', 'abg']);
        const ans = subMode === 'agm' ? areaTotal / 6 : areaTotal / 3;
        const opt = buildSmartOptions({
          correctTex: String(ans),
          correctRaw: String(ans),
          correctNum: ans,
          distractors: [areaTotal / 2, subMode === 'agm' ? areaTotal / 3 : areaTotal / 6, areaTotal / 4, ans + 3],
          unit: 'cm²',
        });
        return {
          title: 'Reparto de áreas por el baricentro',
          unit: 'cm²',
          params: { a: 8, b: 9, c: 10 },
          diagram: isDeco ? null : {
            type: 'pdf3_rel_baricentro',
            data: { mode: 'baricentro', subMode },
          },
          prompt: `En un triángulo $ABC$ de área $${areaTotal}\\text{ cm}^2$, las tres medianas concurren en el baricentro $G$ ($M$ es punto medio de $BC$). Calcula el área de la región sombreada ${subMode === 'agm' ? '$\\triangle AGM$' : '$\\triangle ABG$'}.`,
          answerNum: ans,
          answerRaw: String(ans),
          formulasUsed: [
            { name: 'Regla de sextos del baricentro', tex: 'A_{\\triangle AGM} = \\frac{S}{6},\\; A_{\\triangle ABG} = \\frac{S}{3}', note: 'Las $3$ medianas dividen el triángulo en $6$ regiones equivalentes.' },
          ],
          steps: [
            { title: 'Dividir entre $6$', text: `Cada una de las $6$ regiones elementales vale $\\frac{${areaTotal}}{6} = ${areaTotal / 6}\\text{ cm}^2$.` },
            { title: 'Evaluar la región sombreada', text: subMode === 'agm' ? '$\\triangle AGM$ es $1$ sexto del total:' : '$\\triangle ABG$ reúne $2$ sextos (un tercio del total):', tex: `S_{\\text{somb}} = ${ans}\\text{ cm}^2` },
          ],
          tip: 'Las $3$ medianas parten al triángulo en $6$ triángulos de igual área ($S/6$).',
          hint: `${subMode === 'agm' ? 'S/6' : 'S/3'} = ${ans} cm².`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf3_rel_terreno_deco_cevianas',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['terreno_baricentro_deco', 'jardin_sector_equiv_deco', 'mediana_ceviana_razon'],
      title: 'Relación de áreas, cevianas y equivalencias DECO',
      graphKey: 'triangulo_oblicuo',
      unit: 'm²',
      tex: '\\frac{A_1}{A_2} = \\frac{b_1}{b_2},\\; \\pi r^2 = \\frac{\\pi R^2\\theta}{360^\\circ}',
      build({ isDeco, targetId }) {
        if (targetId === 'mediana_ceviana_razon') {
          const tuples = [];
          for (let p = 1; p <= 6; p++) {
            for (let q = 1; q <= 6; q++) {
              if (p !== q && tuples.length < 36) tuples.push({ p, q });
            }
          }
          const { p, q } = pickOne(tuples);
          // AM mediana -> A(ABM) = S/2; BD ceviana en razón p:q -> A(ABD) = S*p/(p+q) -> razón A(ABD)/A(ABM) = 2p/(p+q)
          const num = 2 * p;
          const den = p + q;
          const g = gcd(num, den);
          const texAns = formatFrac(num, den);
          const rawAns = g === den ? String(num / den) : `${num / g}/${den / g}`;
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: num / den,
            distractors: [
              { tex: formatFrac(p, den), raw: formatFracRaw(p, den), num: p / den },
              { tex: formatFrac(p, q), raw: formatFracRaw(p, q), num: p / q },
              { tex: formatFrac(den, num), raw: formatFracRaw(den, num), num: den / num },
              { tex: formatFrac(2 * q, den), raw: formatFracRaw(2 * q, den), num: (2 * q) / den },
            ],
            unit: '',
          });
          return {
            title: 'Razón de áreas entre ceviana y mediana',
            unit: '',
            params: { a: 8, b: 9, c: 10 },
            diagram: null,
            prompt: `En un triángulo $ABC$, se traza la mediana $AM$ ($M \\in BC$) y la ceviana $BD$ ($D \\in AC$) tal que $\\frac{AD}{DC} = \\frac{${p}}{${q}}$. Calcula la razón entre el área de $\\triangle ABD$ y el área de $\\triangle ABM$.`,
            answerNum: num / den,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Relación de áreas por bases', tex: '\\frac{A_{\\triangle ABD}}{A_{\\triangle ABC}} = \\frac{AD}{AC},\\; A_{\\triangle ABM} = \\frac{A_{\\triangle ABC}}{2}', note: 'Triángulos de igual altura tienen áreas proporcionales a sus bases.' },
            ],
            steps: [
              { title: 'Expresar ambas áreas en función de $S = A_{\\triangle ABC}$', text: `Como $AM$ es mediana, $A_{\\triangle ABM} = \\frac{S}{2}$. Como $\\frac{AD}{AC} = \\frac{${p}}{${p + q}}$, se tiene $A_{\\triangle ABD} = \\frac{${p}}{${p + q}}S$.` },
              { title: 'Dividir ambas expresiones', text: 'Simplificamos $S$:', tex: `\\frac{A_{\\triangle ABD}}{A_{\\triangle ABM}} = \\frac{${p}/${p + q}}{1/2} = \\frac{${num}}{${den}}${g > 1 ? ` = ${texAns}` : ''}` },
            ],
            tip: 'Asigna un área total cómoda (como $S = 2(p+q)$) para trabajar con números enteros sin fracciones.',
            hint: `(${p}/${p + q}) / (1/2) = ${rawAns}.`,
            ...opt,
          };
        }

        if (targetId === 'jardin_sector_equiv_deco') {
          const thetas = [40, 45, 60, 72, 90, 120];
          const tuples = [];
          for (const theta of thetas) {
            const ratio = 360 / theta;
            for (let r = 2; r <= 7; r++) {
              const sqR = r * r * ratio;
              const simR = simplifySqrt(sqR);
              tuples.push({ theta, ratio, r, sqR, simR });
            }
          }
          const { theta, ratio, r, sqR, simR } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: simR.tex,
            correctRaw: simR.raw,
            correctNum: simR.num,
            distractors: [
              { tex: String(r * ratio), raw: String(r * ratio), num: r * ratio },
              { tex: simplifySqrt(r * ratio).tex, raw: simplifySqrt(r * ratio).raw, num: Math.sqrt(r * ratio) },
              { tex: String(r + ratio), raw: String(r + ratio), num: r + ratio },
              { tex: String(Math.round(simR.num) + 3), raw: String(Math.round(simR.num) + 3), num: Math.round(simR.num) + 3 },
            ],
            unit: 'm',
          });
          return {
            title: isDeco ? 'Jardín en sector circular equivalente a círculo (DECO)' : 'Equivalencia entre círculo y sector circular',
            unit: 'm',
            graphKey: 'sector_circular',
            params: { r: Math.max(4, Math.round(simR.num)), r2: 0, angle: theta },
            diagram: null,
            prompt: `Un jardín con forma de sector circular de ángulo central $${theta}^\\circ$ tiene la misma área que una pileta circular de $${r}\\text{ m}$ de radio. Calcula el radio $R$ del jardín.`,
            answerNum: simR.num,
            answerRaw: simR.raw,
            formulasUsed: [
              { name: 'Equivalencia de áreas', tex: '\\frac{\\pi R^2\\theta}{360^\\circ} = \\pi r^2', note: 'Igualamos el área del sector con la del círculo.' },
            ],
            steps: [
              { title: 'Simplificar $\\pi$ y la fracción angular', text: `Como $\\frac{${theta}^\\circ}{360^\\circ} = \\frac{1}{${ratio}}$, resulta $\\frac{R^2}{${ratio}} = ${r}^2$:` },
              { title: 'Despejar $R$', text: 'Extraemos la raíz cuadrada:', tex: `R = \\sqrt{${sqR}} = ${simR.tex}\\text{ m}` },
            ],
            tip: 'En problemas DECO, "equivalente" significa misma ÁREA.',
            hint: `R² = ${ratio}·${r}² = ${sqR} → R = ${simR.raw} m.`,
            ...opt,
          };
        }

        // targetId === 'terreno_baricentro_deco'
        const areaTotal = 6 * randInt(5, 25);
        const areaAgm = areaTotal / 6;
        const opt = buildSmartOptions({
          correctTex: String(areaAgm),
          correctRaw: String(areaAgm),
          correctNum: areaAgm,
          distractors: [areaTotal / 3, areaTotal / 2, areaTotal / 4, areaAgm + 5],
          unit: 'm²',
        });
        return {
          title: 'Parcela triangular dividida por medianas (DECO)',
          unit: 'm²',
          params: { a: 10, b: 12, c: 14 },
          diagram: null,
          prompt: `Un terreno agrícola triangular $ABC$ de $${areaTotal}\\text{ m}^2$ de área se divide mediante sus tres medianas que se cruzan en el centroide $G$. Si $M$ es el punto medio del lindero $BC$, ¿qué área corresponde a la subparcela $AGM$?`,
          answerNum: areaAgm,
          answerRaw: String(areaAgm),
          formulasUsed: [
            { name: 'Reparto por medianas', tex: 'A_{\\triangle AGM} = \\frac{A_{\\triangle ABC}}{6}', note: 'Las tres medianas forman $6$ regiones de igual área.' },
          ],
          steps: [
            { title: 'Dividir entre $6$', text: 'Cada una de las $6$ subparcelas tiene área:', tex: `A_{\\triangle AGM} = \\frac{${areaTotal}}{6} = ${areaAgm}\\text{ m}^2` },
          ],
          tip: 'Las tres medianas siempre dividen cualquier triángulo en $6$ partes equivalentes.',
          hint: `${areaTotal} / 6 = ${areaAgm} m².`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf3_area_circ_tri_rombo',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['tri_eq_tres_arcos', 'tri_eq_un_sector', 'rombo_4_sectores', 'circulo_en_sector60'],
      title: 'Regiones circulares en triángulo equilátero, rombo y sector',
      graphKey: 'sector_circular',
      unit: 'cm²',
      tex: 'S = R^2(2\\sqrt{3} - \\pi),\\; r_{\\text{sector }60^\\circ} = \\frac{R}{3}',
      build({ isDeco, targetId }) {
        if (targetId === 'rombo_4_sectores') {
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
            unit: 'cm²',
            graphKey: 'cuadrilatero',
            params: { a: 2 * R, b: 2 * R, h: Math.round(R * Math.sqrt(3)) },
            diagram: isDeco ? null : {
              type: 'pdf3_area_rombo_sectores',
              data: { rLabel: `${R}` },
            },
            prompt: `En un rombo $ABCD$ de lado $2R = ${2 * R}\\text{ cm}$ y ángulos interiores de $60^\\circ$ y $120^\\circ$, se trazan cuatro sectores circulares centrados en cada vértice de radio $R = ${R}\\text{ cm}$. Calcula el área de la región central sombreada.`,
            answerNum: ansNum,
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Área del rombo y suma de $4$ sectores', tex: 'A_{\\text{rombo}} = 2R^2\\sqrt{3},\\; A_{\\text{4 sectores}} = \\pi R^2', note: 'Los $4$ ángulos interiores suman $360^\\circ$, formando un círculo completo.' },
            ],
            steps: [
              { title: 'Restar el círculo equivalente al área del rombo', text: `Rombo $= (${2 * R})^2\\sin 60^\\circ = ${2 * r2}\\sqrt{3}$ y los cuatro sectores suman $\\pi(${R})^2 = ${r2}\\pi$:`, tex: `S = ${2 * r2}\\sqrt{3} - ${r2}\\pi = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'Los $4$ sectores en los vértices de cualquier cuadrilátero siempre suman $360^\\circ$ (un círculo completo).',
            hint: `${2 * r2}√3 − ${r2}π = ${ansRaw} cm².`,
            ...opt,
          };
        }

        if (targetId === 'circulo_en_sector60') {
          const R = 3 * randInt(2, 10);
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
              { tex: formatPi(9 * coef, 6), raw: formatFracRaw(9 * coef, 6) + 'π', num: ((9 * coef) / 6) * Math.PI },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Círculo inscrito en sector circular de 60°',
            unit: 'cm²',
            params: { r: R, r2: 0, angle: 60 },
            diagram: isDeco ? null : {
              type: 'pdf3_area_sector_circ',
              data: { rLabel: `${R}` },
            },
            prompt: `Calcula el área exacta del círculo sombreado inscrito en el sector circular $AOB$ de radio $R = ${R}\\text{ cm}$ y ángulo central $60^\\circ$.`,
            answerNum: coef * Math.PI,
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Radio inscrito en sector de $60^\\circ$', tex: '\\sin 30^\\circ = \\frac{r}{R - r} \\implies r = \\frac{R}{3}', note: 'La bisectriz forma $30^\\circ$ con los radios.' },
            ],
            steps: [
              { title: 'Calcular $r = R/3$', text: `El radio del círculo inscrito es $r = \\frac{${R}}{3} = ${r}\\text{ cm}$.` },
              { title: 'Calcular el área $\\pi r^2$', text: 'Elevamos al cuadrado:', tex: `A = \\pi(${r})^2 = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'En un sector circular de $60^\\circ$, el radio del círculo inscrito siempre vale $R/3$.',
            hint: `r = ${R}/3 = ${r} cm → A = ${ansRaw} cm².`,
            ...opt,
          };
        }

        if (targetId === 'tri_eq_un_sector') {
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
            title: 'Triángulo equilátero menos sector circular de 60°',
            unit: 'cm²',
            params: { r: 2 * r, r2: 0, angle: 60 },
            diagram: isDeco ? null : {
              type: 'pdf3_area_circ_tri',
              data: { mode: 'un_sector', rLabel: `${r}`, sideLabel: `${2 * r}` },
            },
            prompt: `En un triángulo equilátero $ABC$ de lado $2r = ${2 * r}\\text{ cm}$, se recorta en el vértice $B$ un sector circular de radio $r = ${r}\\text{ cm}$ y ángulo $60^\\circ$. Calcula el área de la región sombreada restante.`,
            answerNum: ansNum,
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Triángulo equilátero y sector de $60^\\circ$', tex: 'S = r^2\\sqrt{3} - \\frac{\\pi r^2}{6}', note: 'El sector de $60^\\circ$ es $\\frac{1}{6}$ del círculo.' },
            ],
            steps: [
              { title: 'Restar el sector del triángulo equilátero', text: `Con $r = ${r}\\text{ cm}$:`, tex: `S = ${r2}\\sqrt{3} - \\frac{\\pi(${r})^2}{6} = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'Simplifica $\\frac{60^\\circ}{360^\\circ} = \\frac{1}{6}$ antes de operar.',
            hint: `${r2}√3 − ${piCoef}π = ${ansRaw} cm².`,
            ...opt,
          };
        }

        // targetId === 'tri_eq_tres_arcos'
        const r = 2 * randInt(2, 8);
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
          title: 'Región central entre tres arcos en triángulo equilátero',
          unit: 'cm²',
          params: { r },
          diagram: isDeco ? null : {
            type: 'pdf3_area_circ_tri',
            data: { mode: 'tres_arcos', sideLabel: `${2 * r}` },
          },
          prompt: `En un triángulo equilátero $ABC$ de lado $2r = ${2 * r}\\text{ cm}$, se trazan tres arcos interiores de radio $r = ${r}\\text{ cm}$ centrados en cada vértice. Calcula el área exacta de la región central sombreada.`,
          answerNum: ansNum,
          answerRaw: ansRaw,
          formulasUsed: [
            { name: 'Triángulo equilátero menos semicírculo', tex: 'S = r^2\\sqrt{3} - \\frac{\\pi r^2}{2} = \\frac{r^2}{2}(2\\sqrt{3} - \\pi)', note: 'Los tres sectores de $60^\\circ$ suman $180^\\circ$ (un semicírculo).' },
          ],
          steps: [
            { title: 'Restar el semicírculo de los tres sectores', text: `Con $r = ${r}\\text{ cm}$:`, tex: `S = ${r * r}\\sqrt{3} - ${coef}\\pi = ${ansTex}\\text{ cm}^2` },
          ],
          tip: 'Tres sectores de $60^\\circ$ de igual radio siempre forman medio círculo ($\\frac{\\pi r^2}{2}$).',
          hint: `${r * r}√3 − ${coef}π = ${ansRaw} cm².`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pdf3_area_circ_arbelos_seg',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['arbelos_ph', 'segmento_circular_notable', 'corona_razon_radios'],
      title: 'Arbelos, segmento circular notable y corona circular',
      graphKey: 'sector_circular',
      unit: 'cm²',
      tex: 'A_{\\text{arbelos}} = \\frac{\\pi h^2}{4},\\; A_{\\text{seg}} = \\frac{\\pi R^2\\theta}{360^\\circ} - \\frac{R^2\\sin\\theta}{2}',
      build({ isDeco, targetId }) {
        if (targetId === 'corona_razon_radios') {
          const ks = [3, 8, 15, 24, 35, 48, 63, 80];
          const k = pickOne(ks);
          const ratio = Math.round(Math.sqrt(k + 1));
          const opt = buildSmartOptions({
            correctTex: String(ratio),
            correctRaw: String(ratio),
            correctNum: ratio,
            distractors: [k, ratio + 1, Math.max(2, ratio - 1), ratio * 2],
            unit: '',
          });
          return {
            title: 'Razón de radios en corona circular',
            unit: '',
            graphKey: 'circunferencia',
            params: { r: ratio * 2, r2: 2 },
            diagram: null,
            prompt: `El área de una corona circular comprendida entre dos circunferencias concéntricas de radios $R > r$ es igual a $${k}$ veces el área del círculo menor. Calcula la razón $\\frac{R}{r}$.`,
            answerNum: ratio,
            answerRaw: String(ratio),
            formulasUsed: [
              { name: 'Área de la corona circular', tex: '\\pi(R^2 - r^2) = k\\cdot \\pi r^2', note: 'Diferencia entre el círculo mayor y el menor.' },
            ],
            steps: [
              { title: 'Simplificar $\\pi$ y despejar $R^2 / r^2$', text: `Sumamos $r^2$ en ambos lados:`, tex: `R^2 - r^2 = ${k}r^2 \\implies R^2 = ${k + 1}r^2 \\implies \\frac{R}{r} = \\sqrt{${k + 1}} = ${ratio}` },
            ],
            tip: 'Si la corona es $k$ veces el círculo menor, entonces el círculo MAYOR es $(k + 1)$ veces el menor.',
            hint: `R/r = √(${k} + 1) = ${ratio}.`,
            ...opt,
          };
        }

        if (targetId === 'segmento_circular_notable') {
          const theta = pickOne([60, 90, 120]);
          const k = randInt(1, 5);
          const R = 6 * k;
          const R2 = R * R;
          let texAns, rawAns, numAns, triTex;
          if (theta === 90) {
            const c1 = R2 / 4;
            const c2 = R2 / 2;
            texAns = `${c1}\\pi - ${c2}`;
            rawAns = `${c1}π - ${c2}`;
            numAns = c1 * Math.PI - c2;
            triTex = String(c2);
          } else if (theta === 60) {
            const c1 = R2 / 6;
            const c2 = R2 / 4;
            texAns = `${c1}\\pi - ${c2}\\sqrt{3}`;
            rawAns = `${c1}π - ${c2}√3`;
            numAns = c1 * Math.PI - c2 * Math.sqrt(3);
            triTex = `${c2}\\sqrt{3}`;
          } else {
            const c1 = R2 / 3;
            const c2 = R2 / 4;
            texAns = `${c1}\\pi - ${c2}\\sqrt{3}`;
            rawAns = `${c1}π - ${c2}√3`;
            numAns = c1 * Math.PI - c2 * Math.sqrt(3);
            triTex = `${c2}\\sqrt{3}`;
          }
          const opt = buildSmartOptions({
            correctTex: texAns,
            correctRaw: rawAns,
            correctNum: numAns,
            distractors: [
              { tex: `${R2 / 2}\\pi - ${triTex}`, raw: `${R2 / 2}π - ${triTex.replace('\\sqrt{3}', '√3')}`, num: (R2 / 2) * Math.PI - (theta === 90 ? R2 / 2 : (R2 / 4) * Math.sqrt(3)) },
              { tex: `${R2 / 6}\\pi + ${triTex}`, raw: `${R2 / 6}π + ${triTex.replace('\\sqrt{3}', '√3')}`, num: (R2 / 6) * Math.PI + (theta === 90 ? R2 / 2 : (R2 / 4) * Math.sqrt(3)) },
              { tex: `${R2}\\pi - ${triTex}`, raw: `${R2}π - ${triTex.replace('\\sqrt{3}', '√3')}`, num: R2 * Math.PI - (theta === 90 ? R2 / 2 : (R2 / 4) * Math.sqrt(3)) },
            ],
            unit: 'cm²',
          });
          return {
            title: `Segmento circular de ${theta}°`,
            unit: 'cm²',
            params: { r: R, r2: 0, angle: theta },
            diagram: isDeco ? null : {
              type: 'pdf3_area_arbelos_seg',
              data: { mode: 'segmento', theta, rLabel: `${R}` },
            },
            prompt: `En una circunferencia de centro $O$ y radio $R = ${R}\\text{ cm}$, la cuerda $AB$ subtiende un ángulo central $m\\angle AOB = ${theta}^\\circ$. Calcula el área exacta del segmento circular sombreado.`,
            answerNum: numAns,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Área del segmento circular', tex: 'A_{\\text{seg}} = \\frac{\\pi R^2\\theta}{360^\\circ} - \\frac{R^2\\sin\\theta}{2}', note: 'Sector circular menos triángulo $AOB$.' },
            ],
            steps: [
              { title: 'Restar el triángulo $AOB$ al sector circular', text: `Con $R = ${R}\\text{ cm}$ y $\\theta = ${theta}^\\circ$:`, tex: `A_{\\text{seg}} = \\frac{\\pi(${R})^2\\cdot ${theta}^\\circ}{360^\\circ} - \\frac{(${R})^2\\sin ${theta}^\\circ}{2} = ${texAns}\\text{ cm}^2` },
            ],
            tip: 'Siempre es Área(sector) menos Área(triángulo $AOB$ con fórmula trigonométrica $\\frac{R^2\\sin\\theta}{2}$).',
            hint: `Sector − triángulo = ${rawAns} cm².`,
            ...opt,
          };
        }

        // targetId === 'arbelos_ph'
        const tuples = [];
        for (let p = 1; p <= 5; p++) {
          for (let q = p + 1; q <= 7; q++) {
            const r1 = p * p;
            const r2 = q * q;
            const h = 2 * p * q;
            const coef = p * p * q * q;
            if (tuples.length < 30) tuples.push({ r1, r2, h, coef });
          }
        }
        const { r1, r2, h, coef } = pickOne(tuples);
        const ansTex = formatPi(coef, 1);
        const ansRaw = `${coef}π`;
        const opt = buildSmartOptions({
          correctTex: ansTex,
          correctRaw: ansRaw,
          correctNum: coef * Math.PI,
          distractors: [
            { tex: formatPi(2 * coef, 1), raw: `${2 * coef}π`, num: 2 * coef * Math.PI },
            { tex: formatPi(4 * coef, 1), raw: `${4 * coef}π`, num: 4 * coef * Math.PI },
            { tex: formatPi(coef + 4, 1), raw: `${coef + 4}π`, num: (coef + 4) * Math.PI },
          ],
          unit: 'cm²',
        });
        return {
          title: 'Área del arbelos de Arquímedes',
          unit: 'cm²',
          params: { r: r1 + r2, r2: r1 },
          diagram: isDeco ? null : {
            type: 'pdf3_area_arbelos_seg',
            data: { mode: 'arbelos', r1, r2, hLabel: `${h}` },
          },
          prompt: `En el arbelos mostrado, sobre el diámetro $AB$ se trazan dos semicircunferencias interiores tangentes en $H$ ($H \\in AB$). Si la perpendicular $PH \\perp AB$ ($P$ en el arco mayor) mide $PH = ${h}\\text{ cm}$, calcula el área de la región sombreada.`,
          answerNum: coef * Math.PI,
          answerRaw: ansRaw,
          formulasUsed: [
            { name: 'Área del arbelos (Lema de Arquímedes)', tex: 'A_{\\text{arbelos}} = \\frac{\\pi \\cdot PH^2}{4}', note: 'Equivale al área del círculo de diámetro $PH$, pues $PH^2 = AH\\cdot HB = 4r_1 r_2$.' },
          ],
          steps: [
            { title: 'Aplicar la fórmula de Arquímedes', text: `Con $PH = ${h}\\text{ cm}$:`, tex: `A_{\\text{arbelos}} = \\frac{\\pi(${h})^2}{4} = ${ansTex}\\text{ cm}^2` },
          ],
          tip: 'Propiedad clásica de Arquímedes: el área del arbelos siempre es igual al área del círculo cuyo diámetro es la altura $PH$ ($\\frac{\\pi\\cdot PH^2}{4}$).',
          hint: `A = π·(${h})²/4 = ${ansRaw} cm².`,
          ...opt,
        };
      },
    },

    // ==================== PLANTILLAS GRÁFICAS PARAMÉTRICAS PUCP (16) ====================
    // 1. Segmentos y Ángulos (4 plantillas con gráfico)
    {
      tplId: 'pdf2_sem_paralelogramo_romboide',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['secante_apfg', 'razon_bo_od', 'romboide_alturas_pucp'],
      title: 'Semejanza y alturas en paralelogramo',
      graphKey: 'cuadrilatero',
      unit: 'cm',
      tex: 'AP^2 = PF \\cdot PG,\\; \\frac{BO}{OD} = \\frac{BE}{AD},\\; a\\cdot h_1 = b\\cdot h_2',
      build({ isDeco, targetId }) {
        if (targetId === 'razon_bo_od') {
          const pairs = [];
          for (let be = 2; be <= 10; be++) {
            for (let ec = 2; ec <= 10; ec++) {
              if (pairs.length < 36) pairs.push({ be, ec, ad: be + ec });
            }
          }
          const { be, ec, ad } = pickOne(pairs);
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
            ],
            unit: '',
          });
          return {
            title: 'Razón de segmentos sobre la diagonal del paralelogramo',
            unit: '',
            params: { a: ad, b: 8, h: 6 },
            diagram: isDeco ? null : {
              type: 'pdf2_sem_paralelogramo',
              data: { mode: 'razon_bo_od', ratio: be / ad, beLabel: `${be}`, ecLabel: `${ec}` },
            },
            prompt: `En el paralelogramo $ABCD$, se ubica un punto $E$ sobre $BC$ tal que $BE = ${be}\\text{ cm}$ y $EC = ${ec}\\text{ cm}$. Si $AE$ corta a la diagonal $BD$ en $O$, calcula la razón $\\frac{BO}{OD}$.`,
            answerNum: be / ad,
            answerRaw: rawAns,
            formulasUsed: [
              { name: 'Semejanza en paralelogramo (Criterio AA)', tex: '\\triangle BOE \\sim \\triangle DOA \\implies \\frac{BO}{OD} = \\frac{BE}{AD}', note: 'Los ángulos alternos internos entre $BC \\parallel AD$ y opuestos por el vértice en $O$ garantizan la semejanza.' },
            ],
            steps: [
              { title: 'Hallar la longitud del lado opuesto $AD$', text: 'En todo paralelogramo los lados opuestos miden igual:', tex: `AD = BC = ${be} + ${ec} = ${ad}\\text{ cm}` },
              { title: 'Aplicar la semejanza $\\triangle BOE \\sim \\triangle DOA$', text: 'Como $BE \\parallel AD$, se cumple:', tex: g === 1 ? `\\frac{BO}{OD} = \\frac{BE}{AD} = \\frac{${be}}{${ad}}` : `\\frac{BO}{OD} = \\frac{BE}{AD} = \\frac{${be}}{${ad}} = ${texAns}` },
            ],
            tip: 'No confundas $BE/EC$ con $BE/AD$: en la semejanza con el lado completo $AD$ debes usar $BC = BE + EC$.',
            hint: `BO/OD = BE/AD = ${be}/${ad} = ${rawAns}.`,
            ...opt,
          };
        }

        if (targetId === 'romboide_alturas_pucp') {
          const tuples = [];
          for (let a = 6; a <= 18; a += 2) {
            for (let b = 4; b <= 14; b += 2) {
              if (a === b) continue;
              for (let k = 2; k <= 6; k++) {
                const h1 = b * k;
                const h2 = a * k;
                if (h1 <= 36 && h2 <= 36 && tuples.length < 36) {
                  tuples.push({ a, b, h1, h2 });
                }
              }
            }
          }
          const { a, b, h1, h2 } = pickOne(tuples);
          const opt = buildSmartOptions({
            correctTex: String(h2),
            correctRaw: String(h2),
            correctNum: h2,
            distractors: [h1, Math.max(2, h2 + 4), Math.max(2, h2 - 3), a + b],
            unit: 'cm',
          });
          return {
            title: 'Alturas relativas a lados consecutivos de un romboide',
            unit: 'cm',
            params: { a, b, h: h1 },
            diagram: isDeco ? null : {
              type: 'pdf2_sem_paralelogramo',
              data: { mode: 'alturas_romboide', adLabel: `${a}`, cdLabel: `${b}`, h1Label: `${h1}`, h2Label: 'x' },
            },
            prompt: `En un romboide $ABCD$, los lados consecutivos miden $AD = ${a}\\text{ cm}$ y $CD = ${b}\\text{ cm}$. Si la altura relativa al lado $AD$ mide $BH_1 = ${h1}\\text{ cm}$, calcula la longitud de la altura relativa al lado $CD$ ($BH_2 = x$).`,
            answerNum: h2,
            answerRaw: String(h2),
            formulasUsed: [
              { name: 'Invariancia del área (o semejanza AA)', tex: 'AD \\cdot BH_1 = CD \\cdot BH_2', note: 'El área del romboide es base por altura en cualquiera de sus dos lados.' },
            ],
            steps: [
              { title: 'Igualar el área del romboide desde ambos lados', text: 'Calculamos el área usando cada base con su respectiva altura:', tex: `${a} \\cdot ${h1} = ${b} \\cdot x` },
              { title: 'Despejar $x$', text: `Dividimos entre $${b}$:`, tex: `x = \\frac{${a * h1}}{${b}} = ${h2}\\text{ cm}` },
            ],
            tip: 'A lado menor le corresponde la altura mayor, y viceversa, manteniendo constante el producto base × altura.',
            hint: `${a} · ${h1} = ${b} · x → x = ${h2} cm.`,
            ...opt,
          };
        }

        // targetId === 'secante_apfg'
        const combos = [];
        for (let ap = 6; ap <= 18; ap++) {
          for (let pf = 2; pf < ap; pf++) {
            if ((ap * ap) % pf === 0) {
              const pg = (ap * ap) / pf;
              const fg = pg - pf;
              if (fg >= 3 && fg <= 120 && combos.length < 36) combos.push({ ap, pf, fg, pg });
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
          unit: 'cm',
          params: { a: ap + pf, b: ap, h: Math.max(4, pf + 2) },
          diagram: isDeco ? null : {
            type: 'pdf2_sem_paralelogramo',
            data: { mode: 'secante_apfg', apLabel: `${ap}`, pfLabel: `${pf}`, fgLabel: 'x' },
          },
          prompt: `En el paralelogramo $ABCD$, la secante $APFG$ corta a la diagonal $BD$ en $P$, al lado $BC$ en $F$ y a la prolongación de $DC$ en $G$. Si $AP = ${ap}\\text{ cm}$ y $PF = ${pf}\\text{ cm}$, calcula $FG = x$.`,
          answerNum: fg,
          answerRaw: String(fg),
          formulasUsed: [
            { name: 'Propiedad de la secante en paralelogramo', tex: 'AP^2 = PF \\cdot PG', note: 'Se deduce al combinar $\\triangle APD \\sim \\triangle FPB$ y $\\triangle APB \\sim \\triangle GPD$.' },
          ],
          steps: [
            { title: 'Despejar el segmento total $PG$', text: 'Sustituimos $AP$ y $PF$ en $AP^2 = PF \\cdot PG$:', tex: `${ap}^2 = ${pf} \\cdot PG \\implies PG = \\frac{${ap * ap}}{${pf}} = ${pg}\\text{ cm}` },
            { title: 'Calcular $FG = x$', text: 'Restamos $PF$ de $PG$:', tex: `x = PG - PF = ${pg} - ${pf} = ${fg}\\text{ cm}` },
          ],
          tip: 'Recuerda que $AP^2 = PF\\cdot PG$ usa el segmento completo $PG = PF + FG$, nunca $FG$ directamente.',
          hint: `PG = ${ap}²/${pf} = ${pg} → x = ${pg} − ${pf} = ${fg} cm.`,
          ...opt,
        };
      },
    },

    // ==================== 6. GEOMETRÍA DEL ESPACIO (PDF #4A: Poliedros y Prismas + Pirámide/Revolución) ====================
    // 1. Cubo: triángulo BEG, centro de cara AO, centros TOP, diagonal y volumen
    {
      tplId: 'pdf4_pol_cubo_secciones',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['cubo_triangulo_beg', 'cubo_centro_cara_ao', 'cubo_centros_top', 'cubo_diagonal_vol'],
      title: 'Hexaedro regular: secciones, centros y diagonal',
      graphKey: 'cubo',
      unit: 'cm²',
      tex: 'A_{\\triangle BEG} = \\frac{a^2\\sqrt{3}}{2},\\; A_T = 4\\cdot AO^2,\\; S_{TOP} = \\frac{a^2\\sqrt{3}}{8},\\; D = a\\sqrt{3}',
      build({ level, targetId }) {
        if (targetId === 'cubo_triangulo_beg') {
          const k = randInt(2, 13);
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
            title: 'Área del triángulo BEG en el hexaedro regular',
            graphKey: 'cubo',
            unit: 'cm²',
            tex: 'A_{\\triangle BEG} = \\frac{a^2\\sqrt{3}}{2}',
            params: { a },
            diagram: { type: 'pdf4_esp_cubo_secciones', data: { mode: 'triangulo_beg', aLabel: `${a} cm` } },
            prompt: `En un hexaedro regular $ABCD\\text{-}EFGH$ de arista $a = ${a}\\text{ cm}$, se unen los vértices alternados $B$, $E$ y $G$. Calcula el área exacta del triángulo $\\triangle BEG$.`,
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Diagonal de una cara del cubo', tex: 'd_{\\text{cara}} = a\\sqrt{2}', note: 'Cada lado de $\\triangle BEG$ es diagonal de una cara cuadrada de lado $a$.' },
              { name: 'Área del triángulo equilátero', tex: 'A = \\frac{L^2\\sqrt{3}}{4} = \\frac{a^2\\sqrt{3}}{2}', note: 'Al reemplazar $L = a\\sqrt{2}$ resulta $\\frac{a^2\\sqrt{3}}{2}$.' },
            ],
            steps: [
              { title: 'Hallar los lados del triángulo $BEG$', text: 'Los segmentos $BE$, $EG$ y $BG$ son diagonales de caras cuadradas congruentes de lado $a$:', tex: `L = a\\sqrt{2} = ${a}\\sqrt{2}\\text{ cm}` },
              { title: 'Calcular el área del triángulo equilátero', text: 'Aplicamos la fórmula del área equilátera:', tex: `A_{\\triangle BEG} = \\frac{(${a}\\sqrt{2})^2\\sqrt{3}}{4} = \\frac{${2 * a * a}\\sqrt{3}}{4} = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'Al unir tres vértices alternados de un cubo siempre se forma un triángulo equilátero de lado $a\\sqrt{2}$.',
            hint: `L = ${a}√2 cm → A = (${a}√2)²√3 / 4 = ${ansRaw} cm².`,
            ...opt,
          };
        }

        if (targetId === 'cubo_centro_cara_ao') {
          const useSqrt6 = Math.random() < 0.45;
          let aoTex, aoRaw, at;
          if (useSqrt6) {
            const k = randInt(1, 10);
            aoTex = k === 1 ? '\\sqrt{6}' : `${k}\\sqrt{6}`;
            aoRaw = k === 1 ? '√6' : `${k}√6`;
            at = 24 * k * k;
          } else {
            const d = randInt(2, 16) * 2;
            aoTex = String(d);
            aoRaw = String(d);
            at = 4 * d * d;
          }
          const opt = buildSmartOptions({
            correctTex: String(at),
            correctRaw: String(at),
            correctNum: at,
            distractors: [
              { tex: String(at / 2), raw: String(at / 2), num: at / 2 },
              { tex: String(6 * Math.round(at / 4)), raw: String(6 * Math.round(at / 4)), num: 6 * Math.round(at / 4) },
              { tex: String(at + 24), raw: String(at + 24), num: at + 24 },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Área total del cubo desde el centro de una cara',
            graphKey: 'cubo',
            unit: 'cm²',
            tex: 'AO^2 = \\frac{3}{2}a^2 \\implies A_T = 6a^2 = 4\\cdot AO^2',
            params: { d: at },
            diagram: { type: 'pdf4_esp_cubo_secciones', data: { mode: 'centro_cara', dLabel: `${aoRaw} cm` } },
            prompt: `En un cubo $ABCD\\text{-}EFGH$, $O$ es el centro de la cara $CDHG$. Si la distancia $AO = ${aoTex}\\text{ cm}$, calcula el área total del cubo.`,
            answerNum: at,
            answerRaw: String(at),
            formulasUsed: [
              { name: 'Distancia vértice-centro de cara opuesta', tex: 'AO^2 = a^2 + \\left(\\frac{a\\sqrt{2}}{2}\\right)^2 = \\frac{3}{2}a^2', note: 'Por Pitágoras entre la arista $AD = a$ y la semidiagonal $DO = a\\sqrt{2}/2$.' },
              { name: 'Área total del hexaedro', tex: 'A_T = 6a^2 = 4\\cdot AO^2', note: 'Despejando $a^2 = \\frac{2}{3}AO^2$ se obtiene directamente $A_T = 4\\cdot AO^2$.' },
            ],
            steps: [
              { title: 'Relacionar $AO$ con la arista $a$', text: 'En el triángulo rectángulo $ADO$ (recto en $D$), $AD = a$ y $DO = \\frac{a\\sqrt{2}}{2}$:', tex: `AO^2 = a^2 + \\frac{a^2}{2} = \\frac{3}{2}a^2` },
              { title: 'Calcular el área total $A_T = 6a^2$', text: `Sustituyendo $AO = ${aoTex}$:`, tex: `A_T = 6\\left(\\frac{2}{3}AO^2\\right) = 4\\cdot(${aoTex})^2 = ${at}\\text{ cm}^2` },
            ],
            tip: 'La relación $A_T = 4\\cdot AO^2$ permite hallar el área total sin necesidad de extraer raíces cuadradas.',
            hint: `AO² = (3/2)a² → A_T = 6a² = 4·AO² = ${at} cm².`,
            ...opt,
          };
        }

        if (targetId === 'cubo_centros_top') {
          const m = randInt(1, 7);
          const a = 4 * m;
          const coef = 2 * m * m;
          const sTex = `${coef}\\sqrt{3}`;
          const sRaw = `${coef}√3`;
          const vol = a * a * a;
          const opt = buildSmartOptions({
            correctTex: String(vol),
            correctRaw: String(vol),
            correctNum: vol,
            distractors: [
              { tex: String(6 * a * a), raw: String(6 * a * a), num: 6 * a * a },
              { tex: String(vol * 2), raw: String(vol * 2), num: vol * 2 },
              { tex: String(Math.max(1, Math.round(vol / 4))), raw: String(Math.max(1, Math.round(vol / 4))), num: Math.max(1, Math.round(vol / 4)) },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Volumen del cubo desde el triángulo TOP de centros',
            graphKey: 'cubo',
            unit: 'cm³',
            tex: 'S_{TOP} = \\frac{a^2\\sqrt{3}}{8},\\; V = a^3',
            params: { a },
            diagram: { type: 'pdf4_esp_cubo_secciones', data: { mode: 'centros_top', sLabel: `${sRaw} cm²` } },
            prompt: `En un hexaedro regular $ABCD\\text{-}EFGH$, $T$, $O$ y $P$ son los centros de tres caras concurrentes en un mismo vértice. Si el área de $\\triangle TOP$ es $${sTex}\\text{ cm}^2$, halla el volumen del cubo.`,
            answerNum: vol,
            answerRaw: String(vol),
            formulasUsed: [
              { name: 'Lado de $\\triangle TOP$', tex: 'L = \\frac{a\\sqrt{2}}{2}', note: 'Une los puntos medios de dos diagonales concurrentes en el vértice común.' },
              { name: 'Área de $\\triangle TOP$ y volumen', tex: 'S_{TOP} = \\frac{L^2\\sqrt{3}}{4} = \\frac{a^2\\sqrt{3}}{8},\\quad V = a^3', note: 'Despeja $a$ y eleva al cubo.' },
            ],
            steps: [
              { title: 'Expresar $S_{TOP}$ en función de $a$', text: 'Cada lado de $\\triangle TOP$ mide $L = \\frac{a\\sqrt{2}}{2}$, por lo que es equilátero:', tex: `S_{TOP} = \\frac{(a\\sqrt{2}/2)^2\\sqrt{3}}{4} = \\frac{a^2\\sqrt{3}}{8}` },
              { title: 'Despejar $a$ y hallar el volumen', text: `Igualamos con $${sTex}$:`, tex: `\\frac{a^2\\sqrt{3}}{8} = ${sTex} \\implies a^2 = ${a * a} \\implies a = ${a}\\text{ cm} \\implies V = ${a}^3 = ${vol}\\text{ cm}^3` },
            ],
            tip: 'El triángulo formado por los centros de tres caras concurrentes es equilátero de lado $a\\sqrt{2}/2$.',
            hint: `a²√3/8 = ${sRaw} → a = ${a} cm → V = ${vol} cm³.`,
            ...opt,
          };
        }

        // cubo_diagonal_vol
        const a = randInt(2, 16);
        const vol = a * a * a;
        const opt = buildSmartOptions({
          correctTex: String(vol),
          correctRaw: String(vol),
          correctNum: vol,
          distractors: [
            { tex: String(6 * a * a), raw: String(6 * a * a), num: 6 * a * a },
            { tex: String(3 * a * a), raw: String(3 * a * a), num: 3 * a * a },
            { tex: String(vol + 6 * a), raw: String(vol + 6 * a), num: vol + 6 * a },
          ],
          unit: 'cm³',
        });
        return {
          title: 'Volumen del cubo a partir de su diagonal espacial',
          graphKey: 'cubo',
          unit: 'cm³',
          tex: 'D = a\\sqrt{3},\\; V = a^3',
          params: { a },
          diagram: { type: 'pdf4_esp_cubo_secciones', data: { mode: 'diagonal', dLabel: `${a}√3 cm`, aLabel: 'x' } },
          prompt: `La diagonal espacial de un hexaedro regular mide $${a}\\sqrt{3}\\text{ cm}$. Calcula el volumen del cubo.`,
          answerNum: vol,
          answerRaw: String(vol),
          formulasUsed: [
            { name: 'Diagonal del cubo', tex: 'D = a\\sqrt{3}', note: 'Donde $a$ es la arista del cubo.' },
            { name: 'Volumen del cubo', tex: 'V = a^3', note: 'Cubo de la arista.' },
          ],
          steps: [
            { title: 'Hallar la arista $a$', text: 'Igualamos la diagonal dada con $a\\sqrt{3}$:', tex: `a\\sqrt{3} = ${a}\\sqrt{3} \\implies a = ${a}\\text{ cm}` },
            { title: 'Calcular el volumen', text: 'Elevamos la arista al cubo:', tex: `V = ${a}^3 = ${vol}\\text{ cm}^3` },
          ],
          tip: 'No confundas la diagonal de una cara ($a\\sqrt{2}$) con la diagonal del cubo ($a\\sqrt{3}$).',
          hint: `D = a√3 = ${a}√3 → a = ${a} cm → V = ${vol} cm³.`,
          ...opt,
        };
      },
    },

    // 2. Tetraedro regular: distancia entre aristas opuestas PQ, altura PM y suma de aristas
    {
      tplId: 'pdf4_pol_tetraedro_regular',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['tetra_aristas_opuestas_pq', 'tetra_altura_pm', 'tetra_suma_aristas_area'],
      title: 'Tetraedro regular: aristas opuestas, altura y área',
      graphKey: 'tetraedro',
      unit: 'cm³',
      tex: 'PQ = \\frac{a\\sqrt{2}}{2},\\; V = \\frac{PQ^3}{3},\\; AM = \\frac{a\\sqrt{2}}{2},\\; A_T = a^2\\sqrt{3}',
      build({ level, targetId }) {
        if (targetId === 'tetra_aristas_opuestas_pq') {
          const k = randInt(1, 9);
          const pq = 3 * k;
          const vol = (pq * pq * pq) / 3;
          const opt = buildSmartOptions({
            correctTex: String(vol),
            correctRaw: String(vol),
            correctNum: vol,
            distractors: [
              { tex: String(pq * pq * pq), raw: String(pq * pq * pq), num: pq * pq * pq },
              { tex: String(Math.round(vol * 2)), raw: String(Math.round(vol * 2)), num: Math.round(vol * 2) },
              { tex: String(3 * pq * pq), raw: String(3 * pq * pq), num: 3 * pq * pq },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Volumen del tetraedro desde puntos medios de aristas opuestas',
            graphKey: 'tetraedro',
            unit: 'cm³',
            tex: 'PQ = \\frac{a\\sqrt{2}}{2} \\implies V = \\frac{a^3\\sqrt{2}}{12} = \\frac{PQ^3}{3}',
            params: { pq },
            diagram: { type: 'pdf4_esp_tetraedro', data: { mode: 'pq', dLabel: `${pq} cm` } },
            prompt: `En un tetraedro regular, $P$ y $Q$ son los puntos medios de dos aristas opuestas. Si $PQ = ${pq}\\text{ cm}$, calcula el volumen del tetraedro.`,
            answerNum: vol,
            answerRaw: String(vol),
            formulasUsed: [
              { name: 'Distancia entre aristas opuestas', tex: 'PQ = \\frac{a\\sqrt{2}}{2}', note: 'Segmento que une los puntos medios de dos aristas alabeadas opuestas.' },
              { name: 'Volumen del tetraedro regular', tex: 'V = \\frac{a^3\\sqrt{2}}{12} = \\frac{PQ^3}{3}', note: 'Al sustituir $a = PQ\\sqrt{2}$ se simplifica a $PQ^3/3$.' },
            ],
            steps: [
              { title: 'Despejar la arista $a$', text: 'Usamos la relación entre $PQ$ y la arista $a$:', tex: `\\frac{a\\sqrt{2}}{2} = ${pq} \\implies a = ${pq}\\sqrt{2}\\text{ cm}` },
              { title: 'Calcular el volumen', text: 'Reemplazamos en $V = \\frac{a^3\\sqrt{2}}{12}$:', tex: `V = \\frac{(${pq}\\sqrt{2})^3\\sqrt{2}}{12} = \\frac{${pq}^3}{3} = ${vol}\\text{ cm}^3` },
            ],
            tip: 'Memoriza que la distancia entre aristas opuestas de un tetraedro regular es $a\\sqrt{2}/2$, por lo que $V = PQ^3/3$.',
            hint: `V = PQ³/3 = ${pq}³/3 = ${vol} cm³.`,
            ...opt,
          };
        }

        if (targetId === 'tetra_altura_pm') {
          const k = randInt(2, 16);
          const a = 2 * k;
          const ansTex = `${k}\\sqrt{2}`;
          const ansRaw = `${k}√2`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: k * Math.sqrt(2),
            distractors: [
              { tex: `${k}\\sqrt{3}`, raw: `${k}√3`, num: k * Math.sqrt(3) },
              { tex: `${k}\\sqrt{6}`, raw: `${k}√6`, num: k * Math.sqrt(6) },
              { tex: String(k * 2), raw: String(k * 2), num: k * 2 },
            ],
            unit: 'cm',
          });
          return {
            title: 'Distancia al punto medio de la altura del tetraedro',
            graphKey: 'tetraedro',
            unit: 'cm',
            tex: 'AG = \\frac{a\\sqrt{3}}{3},\\; PG = \\frac{a\\sqrt{6}}{3},\\; AM = \\frac{a\\sqrt{2}}{2}',
            params: { a },
            diagram: { type: 'pdf4_esp_tetraedro', data: { mode: 'altura_pm', aLabel: `${a} cm`, xLabel: 'x' } },
            prompt: `En un tetraedro regular $P\\text{-}ABC$ de arista $a = ${a}\\text{ cm}$, $PG$ es su altura ($G$ en la base $ABC$) y $M$ es el punto medio de $PG$. Calcula la longitud de $AM$.`,
            answerNum: k * Math.sqrt(2),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Circunradio de la base y altura', tex: 'AG = \\frac{a\\sqrt{3}}{3},\\quad PG = \\frac{a\\sqrt{6}}{3}', note: '$G$ es el baricentro de la base equilátera $ABC$.' },
              { name: 'Teorema de Pitágoras en $\\triangle AGM$', tex: 'AM = \\sqrt{AG^2 + \\left(\\frac{PG}{2}\\right)^2} = \\frac{a\\sqrt{2}}{2}', note: '$MG = a\\sqrt{6}/6$, de modo que $AG^2 + MG^2 = a^2/3 + a^2/6 = a^2/2$.' },
            ],
            steps: [
              { title: 'Hallar $AG$ y $MG$', text: 'Con $a = ' + a + '\\text{ cm}$:', tex: `AG = \\frac{${a}\\sqrt{3}}{3},\\quad MG = \\frac{PG}{2} = \\frac{${a}\\sqrt{6}}{6}` },
              { title: 'Aplicar Pitágoras en $\\triangle AGM$', text: 'Calculamos $AM$:', tex: `AM = \\sqrt{\\frac{${a * a}}{3} + \\frac{${a * a}}{6}} = \\sqrt{\\frac{${a * a}}{2}} = \\frac{${a}\\sqrt{2}}{2} = ${ansTex}\\text{ cm}` },
            ],
            tip: 'En un tetraedro regular, la distancia de un vértice al punto medio de la altura opuesta vale exactamente $a\\sqrt{2}/2$.',
            hint: `AM = a√2/2 = (${a}√2)/2 = ${ansRaw} cm.`,
            ...opt,
          };
        }

        // tetra_suma_aristas_area
        const a = randInt(2, 20);
        const suma = 6 * a;
        const coef = a * a;
        const ansTex = `${coef}\\sqrt{3}`;
        const ansRaw = `${coef}√3`;
        const opt = buildSmartOptions({
          correctTex: ansTex,
          correctRaw: ansRaw,
          correctNum: coef * Math.sqrt(3),
          distractors: [
            { tex: `${coef * 2}\\sqrt{3}`, raw: `${coef * 2}√3`, num: coef * 2 * Math.sqrt(3) },
            { tex: `${Math.max(1, Math.round(coef / 2))}\\sqrt{3}`, raw: `${Math.max(1, Math.round(coef / 2))}√3`, num: Math.max(1, Math.round(coef / 2)) * Math.sqrt(3) },
            { tex: `${coef}\\sqrt{2}`, raw: `${coef}√2`, num: coef * Math.sqrt(2) },
          ],
          unit: 'cm²',
        });
        return {
          title: 'Área total del tetraedro regular desde su suma de aristas',
          graphKey: 'tetraedro',
          unit: 'cm²',
          tex: 'S_{\\text{aristas}} = 6a,\\; A_T = a^2\\sqrt{3}',
          params: { a },
          diagram: { type: 'pdf4_esp_tetraedro', data: { mode: 'basico', aLabel: 'a' } },
          prompt: `La suma de las longitudes de todas las aristas de un tetraedro regular es $${suma}\\text{ cm}$. Calcula el área total del tetraedro.`,
          answerNum: coef * Math.sqrt(3),
          answerRaw: ansRaw,
          formulasUsed: [
            { name: 'Número de aristas del tetraedro', tex: 'A = 6 \\implies \\text{Suma} = 6a', note: 'El tetraedro regular tiene 6 aristas congruentes.' },
            { name: 'Área total del tetraedro regular', tex: 'A_T = 4\\cdot\\frac{a^2\\sqrt{3}}{4} = a^2\\sqrt{3}', note: 'Cuatro caras triangulares equiláteras.' },
          ],
          steps: [
            { title: 'Calcular la arista $a$', text: 'Dividimos la suma total entre 6 aristas:', tex: `6a = ${suma} \\implies a = ${a}\\text{ cm}` },
            { title: 'Calcular el área total', text: 'Aplicamos $A_T = a^2\\sqrt{3}$:', tex: `A_T = ${a}^2\\sqrt{3} = ${ansTex}\\text{ cm}^2` },
          ],
          tip: 'Un tetraedro regular tiene 4 caras, 4 vértices y 6 aristas.',
          hint: `6a = ${suma} → a = ${a} cm → A_T = ${ansRaw} cm².`,
          ...opt,
        };
      },
    },

    // 3. Octaedro regular y conjugado en el cubo
    {
      tplId: 'pdf4_pol_octaedro_conjugado',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['octaedro_diag_vol', 'octaedro_centro_cara', 'conjugado_en_cubo'],
      title: 'Octaedro regular y poliedro conjugado',
      graphKey: 'octaedro',
      unit: 'cm³',
      tex: 'V = \\frac{a^3\\sqrt{2}}{3} = \\frac{D^3}{6},\\; d = \\frac{a\\sqrt{6}}{6},\\; A_{\\text{conj}} = a^2\\sqrt{3}',
      build({ level, targetId }) {
        if (targetId === 'octaedro_diag_vol') {
          const useDiagInt = Math.random() < 0.55;
          if (useDiagInt) {
            const k = randInt(1, 7);
            const D = 6 * k;
            const vol = (D * D * D) / 6;
            const opt = buildSmartOptions({
              correctTex: String(vol),
              correctRaw: String(vol),
              correctNum: vol,
              distractors: [
                { tex: String(vol * 2), raw: String(vol * 2), num: vol * 2 },
                { tex: String(Math.max(1, Math.round(vol / 2))), raw: String(Math.max(1, Math.round(vol / 2))), num: Math.max(1, Math.round(vol / 2)) },
                { tex: String(D * D), raw: String(D * D), num: D * D },
              ],
              unit: 'cm³',
            });
            return {
              title: 'Volumen del octaedro regular desde su diagonal',
              graphKey: 'octaedro',
              unit: 'cm³',
              tex: 'V = \\frac{D^3}{6}',
              params: { d: D },
              diagram: { type: 'pdf4_esp_octaedro', data: { mode: 'diag', dLabel: `${D} cm`, aLabel: '' } },
              prompt: `La diagonal $MN$ de un octaedro regular mide $${D}\\text{ cm}$. Calcula el volumen del octaedro.`,
              answerNum: vol,
              answerRaw: String(vol),
              formulasUsed: [
                { name: 'Diagonal del octaedro regular', tex: 'D = a\\sqrt{2}', note: 'Las tres diagonales del octaedro son perpendiculares y miden $a\\sqrt{2}$.' },
                { name: 'Volumen en función de la diagonal', tex: 'V = \\frac{a^3\\sqrt{2}}{3} = \\frac{D^3}{6}', note: 'Dos pirámides cuadrangulares de base $a^2$ y altura $D/2$.' },
              ],
              steps: [
                { title: 'Expresar el volumen en función de $D$', text: 'Como $a = \\frac{D}{\\sqrt{2}}$, sustituimos en $V = \\frac{a^3\\sqrt{2}}{3}$:', tex: `V = \\frac{D^3}{6}` },
                { title: 'Calcular el volumen', text: `Con $D = ${D}\\text{ cm}$:`, tex: `V = \\frac{${D}^3}{6} = ${vol}\\text{ cm}^3` },
              ],
              tip: 'Conocida la diagonal $D$ de un octaedro regular, su volumen es directamente $D^3/6$.',
              hint: `V = D³/6 = ${D}³/6 = ${vol} cm³.`,
              ...opt,
            };
          }

          const k = randInt(1, 8);
          const a = 3 * k;
          const coef = 9 * k * k * k;
          const ansTex = `${coef}\\sqrt{2}`;
          const ansRaw = `${coef}√2`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.sqrt(2),
            distractors: [
              { tex: `${coef * 3}\\sqrt{2}`, raw: `${coef * 3}√2`, num: coef * 3 * Math.sqrt(2) },
              { tex: `${coef}\\sqrt{3}`, raw: `${coef}√3`, num: coef * Math.sqrt(3) },
              { tex: `${Math.max(1, Math.round(coef / 3))}\\sqrt{2}`, raw: `${Math.max(1, Math.round(coef / 3))}√2`, num: Math.max(1, Math.round(coef / 3)) * Math.sqrt(2) },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Volumen del octaedro regular desde su arista',
            graphKey: 'octaedro',
            unit: 'cm³',
            tex: 'V = \\frac{a^3\\sqrt{2}}{3}',
            params: { a },
            diagram: { type: 'pdf4_esp_octaedro', data: { mode: 'diag', dLabel: 'D', aLabel: `${a} cm` } },
            prompt: `Calcula el volumen exacto de un octaedro regular cuya arista mide $a = ${a}\\text{ cm}$.`,
            answerNum: coef * Math.sqrt(2),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Volumen del octaedro regular', tex: 'V = \\frac{a^3\\sqrt{2}}{3}', note: 'Donde $a$ es la longitud de la arista.' },
            ],
            steps: [
              { title: 'Sustituir la arista en la fórmula', text: `Para $a = ${a}\\text{ cm}$:`, tex: `V = \\frac{${a}^3\\sqrt{2}}{3} = ${ansTex}\\text{ cm}^3` },
            ],
            tip: 'El volumen del octaedro regular es exactamente 4 veces el volumen del tetraedro regular de igual arista.',
            hint: `V = a³√2/3 = ${a}³√2/3 = ${ansRaw} cm³.`,
            ...opt,
          };
        }

        if (targetId === 'octaedro_centro_cara') {
          const k = randInt(1, 10);
          const a = 6 * k;
          const ansTex = k === 1 ? '\\sqrt{6}' : `${k}\\sqrt{6}`;
          const ansRaw = k === 1 ? '√6' : `${k}√6`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: k * Math.sqrt(6),
            distractors: [
              { tex: k === 1 ? '\\sqrt{3}' : `${k}\\sqrt{3}`, raw: k === 1 ? '√3' : `${k}√3`, num: k * Math.sqrt(3) },
              { tex: k === 1 ? '\\sqrt{2}' : `${k}\\sqrt{2}`, raw: k === 1 ? '√2' : `${k}√2`, num: k * Math.sqrt(2) },
              { tex: `${2 * k}\\sqrt{6}`, raw: `${2 * k}√6`, num: 2 * k * Math.sqrt(6) },
            ],
            unit: 'cm',
          });
          return {
            title: 'Distancia del centro del octaedro al baricentro de una cara',
            graphKey: 'octaedro',
            unit: 'cm',
            tex: 'd = \\frac{a\\sqrt{6}}{6}',
            params: { a },
            diagram: { type: 'pdf4_esp_octaedro', data: { mode: 'centro_cara', dLabel: 'x' } },
            prompt: `En un octaedro regular de arista $a = ${a}\\text{ cm}$, calcula la distancia $OK$ desde su centro $O$ hasta el baricentro $K$ de una de sus caras.`,
            answerNum: k * Math.sqrt(6),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Inradio del octaedro regular', tex: 'd = \\frac{a\\sqrt{6}}{6}', note: 'Equivale al radio de la esfera inscrita en el octaedro.' },
            ],
            steps: [
              { title: 'Igualar volumen por caras y por pirámides', text: 'El volumen total es 8 veces la pirámide de base cara ($\\frac{a^2\\sqrt{3}}{4}$) y altura $d$:', tex: `\\frac{a^3\\sqrt{2}}{3} = 8\\cdot\\frac{1}{3}\\cdot\\frac{a^2\\sqrt{3}}{4}\\cdot d \\implies d = \\frac{a\\sqrt{6}}{6}` },
              { title: 'Evaluar para $a = ' + a + '\\text{ cm}$', text: 'Reemplazando:', tex: `d = \\frac{${a}\\sqrt{6}}{6} = ${ansTex}\\text{ cm}` },
            ],
            tip: 'La distancia del centro del octaedro a cualquiera de sus caras es el inradio $r = a\\sqrt{6}/6$.',
            hint: `d = a√6/6 = ${a}√6/6 = ${ansRaw} cm.`,
            ...opt,
          };
        }

        // conjugado_en_cubo
        const askArea = Math.random() < 0.5;
        if (askArea) {
          const a = randInt(2, 16);
          const coef = a * a;
          const ansTex = `${coef}\\sqrt{3}`;
          const ansRaw = `${coef}√3`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.sqrt(3),
            distractors: [
              { tex: `${Math.max(1, Math.round(coef / 2))}\\sqrt{3}`, raw: `${Math.max(1, Math.round(coef / 2))}√3`, num: Math.max(1, Math.round(coef / 2)) * Math.sqrt(3) },
              { tex: `${coef * 2}\\sqrt{3}`, raw: `${coef * 2}√3`, num: coef * 2 * Math.sqrt(3) },
              { tex: `${coef}\\sqrt{2}`, raw: `${coef}√2`, num: coef * Math.sqrt(2) },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Área total del octaedro conjugado inscrito en un cubo',
            graphKey: 'octaedro',
            unit: 'cm²',
            tex: 'b = \\frac{a\\sqrt{2}}{2},\\; A_{\\text{oct}} = 2b^2\\sqrt{3} = a^2\\sqrt{3}',
            params: { a },
            diagram: { type: 'pdf4_esp_octaedro', data: { mode: 'conjugado', aLabel: `${a} cm` } },
            prompt: `Un octaedro regular tiene sus vértices en los centros de las 6 caras de un cubo de arista $a = ${a}\\text{ cm}$. Calcula el área total del octaedro.`,
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Arista del octaedro conjugado', tex: 'b = \\frac{a\\sqrt{2}}{2}', note: 'Distancia entre los centros de dos caras adyacentes del cubo.' },
              { name: 'Área total del octaedro', tex: 'A_{\\text{oct}} = 8\\cdot\\frac{b^2\\sqrt{3}}{4} = 2b^2\\sqrt{3} = a^2\\sqrt{3}', note: 'Al sustituir $b = a\\sqrt{2}/2$ se simplifica a $a^2\\sqrt{3}$.' },
            ],
            steps: [
              { title: 'Hallar la arista $b$ del octaedro', text: 'La distancia entre centros de caras adyacentes es:', tex: `b = \\frac{a\\sqrt{2}}{2} = \\frac{${a}\\sqrt{2}}{2}\\text{ cm}` },
              { title: 'Calcular el área total del octaedro', text: 'Con 8 caras equiláteras de lado $b$:', tex: `A_{\\text{oct}} = 2b^2\\sqrt{3} = a^2\\sqrt{3} = ${ansTex}\\text{ cm}^2` },
            ],
            tip: 'El área del octaedro conjugado de un cubo de arista $a$ es siempre $a^2\\sqrt{3}$.',
            hint: `A_oct = a²√3 = ${a}²√3 = ${ansRaw} cm².`,
            ...opt,
          };
        }

        const k = randInt(1, 8);
        const a = 6 * k;
        const vol = (a * a * a) / 6;
        const opt = buildSmartOptions({
          correctTex: String(vol),
          correctRaw: String(vol),
          correctNum: vol,
          distractors: [
            { tex: String(a * a * a), raw: String(a * a * a), num: a * a * a },
            { tex: String(Math.round(vol * 2)), raw: String(Math.round(vol * 2)), num: Math.round(vol * 2) },
            { tex: String(Math.max(1, Math.round(vol / 2))), raw: String(Math.max(1, Math.round(vol / 2))), num: Math.max(1, Math.round(vol / 2)) },
          ],
          unit: 'cm³',
        });
        return {
          title: 'Volumen del octaedro conjugado inscrito en un cubo',
          graphKey: 'octaedro',
          unit: 'cm³',
          tex: 'V_{\\text{oct}} = \\frac{a^3}{6}',
          params: { a },
          diagram: { type: 'pdf4_esp_octaedro', data: { mode: 'conjugado', aLabel: `${a} cm` } },
          prompt: `Se unen los centros de las seis caras de un cubo de arista $a = ${a}\\text{ cm}$ formando un octaedro regular inscrito. Calcula el volumen del octaedro.`,
          answerNum: vol,
          answerRaw: String(vol),
          formulasUsed: [
            { name: 'Volumen del octaedro conjugado', tex: 'V_{\\text{oct}} = \\frac{D^3}{6} = \\frac{a^3}{6}', note: 'La diagonal del octaedro inscrito coincide con la arista $a$ del cubo.' },
          ],
          steps: [
            { title: 'Identificar la diagonal del octaedro', text: 'La distancia entre centros de caras opuestas del cubo es $D = a = ' + a + '\\text{ cm}$.' },
            { title: 'Aplicar $V = D^3/6$', text: 'Calculamos el volumen:', tex: `V_{\\text{oct}} = \\frac{${a}^3}{6} = ${vol}\\text{ cm}^3` },
          ],
          tip: 'El volumen del octaedro conjugado es exactamente la sexta parte del volumen del cubo ($V_{\\text{cubo}}/6$).',
          hint: `V_oct = a³/6 = ${a}³/6 = ${vol} cm³.`,
          ...opt,
        };
      },
    },

    // 4. Teorema de Euler, suma de ángulos faciales y poliedros DECO (sin SVG, unit: '')
    {
      tplId: 'pdf4_pol_euler_deco',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['euler_caras_vertices', 'euler_suma_angulos', 'balon_futbol_deco'],
      title: 'Teorema de Euler y conteo poliédrico',
      graphKey: 'dodecaedro',
      unit: '',
      tex: 'C + V = A + 2,\\; 2A = \\sum k F_k,\\; \\sum \\measuredangle = 360^\\circ(V - 2)',
      build({ level, targetId }) {
        if (targetId === 'euler_caras_vertices') {
          const [f3, f4, f5, f6] = pickOne([
            [4, 2, 0, 0], [4, 4, 0, 0], [6, 3, 0, 0], [8, 2, 0, 0], [8, 6, 0, 0],
            [2, 5, 0, 0], [4, 0, 4, 0], [6, 0, 2, 0], [2, 4, 2, 0], [0, 6, 2, 0],
            [4, 2, 2, 0], [6, 2, 2, 0], [0, 4, 4, 0], [2, 2, 4, 0], [4, 4, 2, 0],
            [0, 6, 0, 2], [2, 3, 0, 2], [4, 0, 0, 4], [6, 0, 0, 2], [0, 8, 0, 2],
            [4, 3, 2, 1], [6, 2, 0, 3], [8, 0, 4, 0], [10, 2, 0, 2], [4, 6, 2, 0],
          ]);
          const C = f3 + f4 + f5 + f6;
          const A = (3 * f3 + 4 * f4 + 5 * f5 + 6 * f6) / 2;
          const V = A + 2 - C;
          const parts = [];
          if (f3) parts.push(`${f3}$ regiones triangulares`);
          if (f4) parts.push(`${f4}$ cuadrangulares`);
          if (f5) parts.push(`${f5}$ pentagonales`);
          if (f6) parts.push(`${f6}$ hexagonales`);
          const desc = parts.join(', ').replace(/, ([^,]+)$/, ' y $1');
          const opt = buildSmartOptions({
            correctTex: String(V),
            correctRaw: String(V),
            correctNum: V,
            distractors: [
              { tex: String(A), raw: String(A), num: A },
              { tex: String(V + 2), raw: String(V + 2), num: V + 2 },
              { tex: String(Math.max(4, V - 2)), raw: String(Math.max(4, V - 2)), num: Math.max(4, V - 2) },
            ],
            unit: '',
          });
          return {
            title: 'Número de vértices por el teorema de Euler',
            graphKey: 'dodecaedro',
            unit: '',
            tex: '2A = \\sum kF_k,\\; C + V = A + 2',
            params: { C, A, V },
            diagram: null,
            prompt: `Un poliedro convexo está limitado por $${desc}. Calcula el número de vértices del poliedro.`,
            answerNum: V,
            answerRaw: String(V),
            formulasUsed: [
              { name: 'Conteo de aristas por caras', tex: '2A = 3F_3 + 4F_4 + 5F_5 + 6F_6', note: 'Cada arista es compartida por dos caras.' },
              { name: 'Teorema de Euler', tex: 'C + V = A + 2', note: 'Relaciona caras ($C$), vértices ($V$) y aristas ($A$).' },
            ],
            steps: [
              { title: 'Contar caras $C$ y aristas $A$', text: 'Sumamos las caras y aplicamos $2A = \\sum kF_k$:', tex: `C = ${C},\\quad 2A = ${2 * A} \\implies A = ${A}` },
              { title: 'Aplicar Euler para hallar $V$', text: 'Despejamos $V = A + 2 - C$:', tex: `V = ${A} + 2 - ${C} = ${V}` },
            ],
            tip: 'Siempre divide entre 2 la suma total de lados de todas las caras para obtener el número de aristas.',
            hint: `C = ${C}, A = ${A} → V = ${A} + 2 − ${C} = ${V}.`,
            ...opt,
          };
        }

        if (targetId === 'euler_suma_angulos') {
          const V = randInt(6, 26);
          const sumaDeg = 360 * (V - 2);
          const opt = buildSmartOptions({
            correctTex: String(V),
            correctRaw: String(V),
            correctNum: V,
            distractors: [
              { tex: String(V + 2), raw: String(V + 2), num: V + 2 },
              { tex: String(Math.max(4, V - 2)), raw: String(Math.max(4, V - 2)), num: Math.max(4, V - 2) },
              { tex: String(V + 4), raw: String(V + 4), num: V + 4 },
            ],
            unit: '',
          });
          return {
            title: 'Vértices desde la suma de ángulos interiores de caras',
            graphKey: 'dodecaedro',
            unit: '',
            tex: '\\sum \\measuredangle = 360^\\circ(V - 2)',
            params: { V },
            diagram: null,
            prompt: `La suma de las medidas de todos los ángulos interiores de las caras de un poliedro convexo es $${sumaDeg}^\\circ$. ¿Cuántos vértices tiene el poliedro?`,
            answerNum: V,
            answerRaw: String(V),
            formulasUsed: [
              { name: 'Suma de ángulos de caras', tex: '\\sum \\measuredangle = 360^\\circ(V - 2)', note: 'Fórmula de Descartes-Euler en función del número de vértices $V$.' },
            ],
            steps: [
              { title: 'Igualar con $360^\\circ(V - 2)$', text: 'Dividimos la suma total entre $360^\\circ$:', tex: `360^\\circ(V - 2) = ${sumaDeg}^\\circ \\implies V - 2 = ${V - 2}` },
              { title: 'Despejar $V$', text: 'Sumamos 2:', tex: `V = ${V}` },
            ],
            tip: 'Recuerda el $-2$ en $360^\\circ(V - 2)$: para un tetraedro ($V=4$) la suma es $720^\\circ$.',
            hint: `${sumaDeg} / 360 + 2 = ${V}.`,
            ...opt,
          };
        }

        // balon_futbol_deco
        const [P, H] = pickOne([
          [12, 20], [12, 10], [12, 8], [12, 14], [12, 16],
          [12, 22], [12, 24], [12, 26], [12, 30], [12, 12],
          [12, 6], [12, 4], [12, 18], [12, 28], [12, 32],
          [10, 15], [8, 12], [6, 8], [14, 21], [16, 24],
          [12, 34], [12, 36], [12, 38], [12, 40], [12, 42],
        ]);
        const C = P + H;
        const A = (5 * P + 6 * H) / 2;
        const V = A + 2 - C;
        const opt = buildSmartOptions({
          correctTex: String(V),
          correctRaw: String(V),
          correctNum: V,
          distractors: [
            { tex: String(A), raw: String(A), num: A },
            { tex: String(C), raw: String(C), num: C },
            { tex: String(V + 4), raw: String(V + 4), num: V + 4 },
          ],
          unit: '',
        });
        return {
          title: 'Modelo geométrico de un balón de fútbol (DECO)',
          graphKey: 'dodecaedro',
          unit: '',
          tex: 'C = P + H,\\; 2A = 5P + 6H,\\; V = A + 2 - C',
          params: { P, H },
          diagram: null,
          prompt: `Un diseñador fabrica un balón geodésico poliédrico cociendo $${P}$ paneles pentagonales regulares y $${H}$ paneles hexagonales regulares. ¿Cuántos vértices (nudos de costura) tiene el balón?`,
          answerNum: V,
          answerRaw: String(V),
          formulasUsed: [
            { name: 'Conteo de aristas y caras', tex: 'C = P + H,\\quad A = \\frac{5P + 6H}{2}', note: 'Cada costura une dos paneles.' },
            { name: 'Teorema de Euler', tex: 'V = A + 2 - C', note: 'Válido para todo poliedro convexo o esfera geodésica.' },
          ],
          steps: [
            { title: 'Calcular caras $C$ y aristas $A$', text: 'Contamos paneles y costuras:', tex: `C = ${P} + ${H} = ${C},\\quad A = \\frac{5(${P}) + 6(${H})}{2} = ${A}` },
            { title: 'Hallar el número de vértices $V$', text: 'Aplicamos Euler:', tex: `V = ${A} + 2 - ${C} = ${V}` },
          ],
          tip: 'En un balón clásico ($P=12, H=20$), hay $C=32$ caras, $A=90$ aristas y $V=60$ vértices.',
          hint: `C = ${C}, A = ${A} → V = ${V}.`,
          ...opt,
        };
      },
    },

    // 5. Prisma triangular recto, regular y punto medio M
    {
      tplId: 'pdf4_pri_recto_regular',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['prisma_tri_eq_vol_at', 'prisma_tri_rect_vol', 'prisma_tri_punto_m'],
      title: 'Prisma triangular recto y punto medio lateral',
      graphKey: 'prisma',
      unit: 'cm³',
      tex: 'V = B\\cdot h,\\; A_T = A_L + 2B,\\; AM = \\frac{L\\sqrt{5}}{2}',
      build({ level, targetId }) {
        if (targetId === 'prisma_tri_eq_vol_at') {
          const k = randInt(1, 8);
          const a = 2 * k;
          const h = randInt(3, 18);
          const coef = k * k * h;
          const ansTex = `${coef}\\sqrt{3}`;
          const ansRaw = `${coef}√3`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.sqrt(3),
            distractors: [
              { tex: `${coef * 2}\\sqrt{3}`, raw: `${coef * 2}√3`, num: coef * 2 * Math.sqrt(3) },
              { tex: `${Math.max(1, Math.round(coef / 3))}\\sqrt{3}`, raw: `${Math.max(1, Math.round(coef / 3))}√3`, num: Math.max(1, Math.round(coef / 3)) * Math.sqrt(3) },
              { tex: String(3 * a * h), raw: String(3 * a * h), num: 3 * a * h },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Volumen del prisma triangular regular',
            graphKey: 'prisma',
            unit: 'cm³',
            tex: 'V = \\frac{a^2\\sqrt{3}}{4}\\cdot h',
            params: { a, h },
            diagram: { type: 'pdf4_esp_prisma_tri', data: { mode: 'regular', aLabel: `${a} cm`, hLabel: `${h} cm` } },
            prompt: `Calcula el volumen de un prisma triangular regular cuya arista básica mide $${a}\\text{ cm}$ y su altura mide $${h}\\text{ cm}$.`,
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Área de la base equilátera', tex: 'B = \\frac{a^2\\sqrt{3}}{4}', note: 'La base es un triángulo equilátero de lado $a$.' },
              { name: 'Volumen del prisma recto', tex: 'V = B\\cdot h', note: 'Producto del área de la base por la altura.' },
            ],
            steps: [
              { title: 'Calcular el área de la base', text: `Con $a = ${a}\\text{ cm}$:`, tex: `B = \\frac{${a}^2\\sqrt{3}}{4} = ${k * k}\\sqrt{3}\\text{ cm}^2` },
              { title: 'Multiplicar por la altura $h$', text: `Con $h = ${h}\\text{ cm}$:`, tex: `V = ${k * k}\\sqrt{3}\\cdot ${h} = ${ansTex}\\text{ cm}^3` },
            ],
            tip: 'En un prisma regular, las bases son polígonos regulares y las aristas laterales son perpendiculares a las bases.',
            hint: `B = ${k * k}√3 cm² → V = ${k * k}√3 · ${h} = ${ansRaw} cm³.`,
            ...opt,
          };
        }

        if (targetId === 'prisma_tri_rect_vol') {
          const [a0, b0] = pickOne([
            [3, 4], [5, 12], [6, 8], [8, 15], [7, 24], [9, 12], [10, 24], [12, 16],
          ]);
          const h = randInt(4, 20);
          const vol = ((a0 * b0) / 2) * h;
          const opt = buildSmartOptions({
            correctTex: String(vol),
            correctRaw: String(vol),
            correctNum: vol,
            distractors: [
              { tex: String(a0 * b0 * h), raw: String(a0 * b0 * h), num: a0 * b0 * h },
              { tex: String(Math.round(vol / 3)), raw: String(Math.round(vol / 3)), num: Math.round(vol / 3) },
              { tex: String((a0 + b0) * h), raw: String((a0 + b0) * h), num: (a0 + b0) * h },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Volumen del prisma triangular recto de base rectángula',
            graphKey: 'prisma',
            unit: 'cm³',
            tex: 'V = \\frac{ab}{2}\\cdot h',
            params: { a: a0, b: b0, h },
            diagram: { type: 'pdf4_esp_prisma_tri', data: { mode: 'recto', aLabel: `${a0} cm`, bLabel: `${b0} cm`, hLabel: `${h} cm` } },
            prompt: `La base de un prisma recto es un triángulo rectángulo cuyos catetos miden $${a0}\\text{ cm}$ y $${b0}\\text{ cm}$. Si la altura del prisma es $${h}\\text{ cm}$, calcula su volumen.`,
            answerNum: vol,
            answerRaw: String(vol),
            formulasUsed: [
              { name: 'Área del triángulo rectángulo', tex: 'B = \\frac{a\\cdot b}{2}', note: 'Semiproducto de los catetos.' },
              { name: 'Volumen del prisma', tex: 'V = B\\cdot h', note: 'Área de la base por la altura.' },
            ],
            steps: [
              { title: 'Hallar el área de la base', text: 'Multiplicamos los catetos y dividimos entre 2:', tex: `B = \\frac{${a0}\\cdot${b0}}{2} = ${(a0 * b0) / 2}\\text{ cm}^2` },
              { title: 'Calcular el volumen', text: `Multiplicamos por $h = ${h}\\text{ cm}$:`, tex: `V = ${(a0 * b0) / 2}\\cdot ${h} = ${vol}\\text{ cm}^3` },
            ],
            tip: 'No confundas el área lateral con el volumen ni olvides dividir entre 2 el producto de los catetos.',
            hint: `V = (${a0}·${b0}/2)·${h} = ${vol} cm³.`,
            ...opt,
          };
        }

        // prisma_tri_punto_m
        const [ab0, ac0, l0] = pickOne([
          [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41],
        ]);
        const k = pickOne([2, 4, 6, 8, 10]);
        const swap = Math.random() < 0.5;
        const catDado = (swap ? ac0 : ab0) * k;
        const catOtro = (swap ? ab0 : ac0) * k;
        const dadoName = swap ? 'AC' : 'AB';
        const otroName = swap ? 'AB' : 'AC';
        const L = l0 * k;
        const halfL = L / 2;
        const amTex = `${halfL}\\sqrt{5}`;
        const amRaw = `${halfL}√5`;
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
          title: 'Prisma triangular recto con cara cuadrada y punto medio M',
          graphKey: 'prisma',
          unit: 'cm³',
          tex: 'AM = \\frac{L\\sqrt{5}}{2},\\; V = \\frac{AB\\cdot AC\\cdot L}{2}',
          params: { a: catDado, b: catOtro, h: L },
          diagram: {
            type: 'pdf4_esp_prisma_tri',
            data: {
              mode: 'punto_m',
              amLabel: `${amRaw} cm`,
              [swap ? 'acLabel' : 'abLabel']: `${catDado} cm`,
            },
          },
          prompt: `En un prisma triangular recto $ABC\\text{-}DEF$ ($m\\angle BAC = 90^\\circ$), la cara lateral $EBCF$ es un cuadrado de lado $L$ y $M$ es punto medio de $EF$. Si $${dadoName} = ${catDado}\\text{ cm}$ y $AM = ${amTex}\\text{ cm}$, calcula el volumen del prisma.`,
          answerNum: vol,
          answerRaw: String(vol),
          formulasUsed: [
            { name: 'Mediana relativa a la hipotenusa', tex: 'AM\' = \\frac{BC}{2} = \\frac{L}{2}', note: 'En $\\triangle ABC$ recto en $A$, la mediana al punto medio $M\'$ de $BC = L$ mide $L/2$.' },
            { name: 'Pitágoras en $\\triangle AM\'M$ y volumen', tex: 'AM = \\sqrt{\\left(\\frac{L}{2}\\right)^2 + L^2} = \\frac{L\\sqrt{5}}{2},\\quad V = \\frac{AB\\cdot AC}{2}\\cdot L', note: '$L$ es tanto la hipotenusa de la base como la altura del prisma.' },
          ],
          steps: [
            { title: 'Hallar el lado $L$ del cuadrado $EBCF$', text: 'Proyectando $M$ al punto medio $M\'$ de $BC$, tenemos $AM\' = L/2$ y $MM\' = L$:', tex: `AM = \\frac{L\\sqrt{5}}{2} = ${amTex} \\implies L = ${L}\\text{ cm}` },
            { title: 'Hallar el otro cateto de la base', text: `En $\\triangle ABC$ con hipotenusa $BC = ${L}\\text{ cm}$ y $${dadoName} = ${catDado}\\text{ cm}$:`, tex: `${otroName} = \\sqrt{${L}^2 - ${catDado}^2} = ${catOtro}\\text{ cm}` },
            { title: 'Calcular el volumen del prisma', text: 'Área de la base por altura $L$:', tex: `V = \\frac{${catDado}\\cdot${catOtro}}{2}\\cdot ${L} = ${vol}\\text{ cm}^3` },
          ],
          tip: 'Proyecta siempre el punto medio superior sobre la arista inferior paralela para formar un triángulo rectángulo en el espacio.',
          hint: `AM = L√5/2 → L = ${L}, ${otroName} = ${catOtro} cm → V = ${vol} cm³.`,
          ...opt,
        };
      },
    },

    // 6. Rectoedro: proporciones con terna 3D, diagonales de caras y progresión aritmética
    {
      tplId: 'pdf4_pri_rectoedro',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['rectoedro_prop_diag', 'rectoedro_diag_caras', 'rectoedro_pa_at'],
      title: 'Rectoedro: diagonal espacial, diagonales de caras y área total',
      graphKey: 'prisma',
      unit: 'cm²',
      tex: 'D^2 = a^2 + b^2 + c^2,\\; A_T = 2(ab + bc + ac),\\; V = abc',
      build({ level, targetId }) {
        if (targetId === 'rectoedro_prop_diag') {
          const [p, q, r, d0] = pickOne([
            [1, 2, 2, 3], [2, 3, 6, 7], [3, 4, 12, 13], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9],
          ]);
          const k = randInt(1, 6);
          const a = p * k, b = q * k, c = r * k, D = d0 * k;
          const at = 2 * (a * b + b * c + a * c);
          const opt = buildSmartOptions({
            correctTex: String(at),
            correctRaw: String(at),
            correctNum: at,
            distractors: [
              { tex: String(a * b * c), raw: String(a * b * c), num: a * b * c },
              { tex: String(a * b + b * c + a * c), raw: String(a * b + b * c + a * c), num: a * b + b * c + a * c },
              { tex: String(at + 2 * k * k), raw: String(at + 2 * k * k), num: at + 2 * k * k },
            ],
            unit: 'cm²',
          });
          return {
            title: 'Área total del rectoedro con dimensiones proporcionales',
            graphKey: 'prisma',
            unit: 'cm²',
            tex: 'D = \\sqrt{a^2 + b^2 + c^2},\\; A_T = 2(ab + bc + ac)',
            params: { a, b, c },
            diagram: { type: 'pdf4_esp_rectoedro', data: { mode: 'diagonal', dLabel: `${D} cm`, aLabel: `${p}k`, bLabel: `${q}k`, cLabel: `${r}k` } },
            prompt: `Las dimensiones de un rectoedro son proporcionales a $${p}$, $${q}$ y $${r}$. Si su diagonal espacial mide $${D}\\text{ cm}$, calcula su área total.`,
            answerNum: at,
            answerRaw: String(at),
            formulasUsed: [
              { name: 'Diagonal del rectoedro', tex: 'D^2 = a^2 + b^2 + c^2', note: 'Generalización 3D del teorema de Pitágoras.' },
              { name: 'Área total del rectoedro', tex: 'A_T = 2(ab + bc + ac)', note: 'Suma de las seis caras rectangulares.' },
            ],
            steps: [
              { title: 'Hallar la constante de proporcionalidad $k$', text: `Sea $(a, b, c) = (${p}k, ${q}k, ${r}k)$:`, tex: `D = k\\sqrt{${p}^2 + ${q}^2 + ${r}^2} = ${d0}k = ${D} \\implies k = ${k}` },
              { title: 'Calcular las aristas y el área total', text: `Las aristas son $${a}$, $${b}$ y $${c}\\text{ cm}$:`, tex: `A_T = 2(${a}\\cdot${b} + ${b}\\cdot${c} + ${a}\\cdot${c}) = ${at}\\text{ cm}^2` },
            ],
            tip: 'Reconocer ternas pitagóricas 3D como $(1,2,2)\\to 3$, $(2,3,6)\\to 7$ o $(3,4,12)\\to 13$ ahorra mucho tiempo.',
            hint: `${d0}k = ${D} → k = ${k} → A_T = ${at} cm².`,
            ...opt,
          };
        }

        if (targetId === 'rectoedro_diag_caras') {
          const [a, b, c] = pickOne([
            [3, 4, 12], [6, 8, 15], [5, 12, 16], [6, 8, 10], [4, 6, 12],
            [8, 15, 20], [9, 12, 20], [3, 6, 8], [4, 8, 10], [5, 10, 12],
          ]);
          const d1Sq = a * a + b * b;
          const d2Sq = b * b + c * c;
          const d3Sq = a * a + c * c;
          const d1 = simplifySqrt(d1Sq);
          const d2 = simplifySqrt(d2Sq);
          const d3 = simplifySqrt(d3Sq);
          const vol = a * b * c;
          const opt = buildSmartOptions({
            correctTex: String(vol),
            correctRaw: String(vol),
            correctNum: vol,
            distractors: [
              { tex: String(2 * (a * b + b * c + a * c)), raw: String(2 * (a * b + b * c + a * c)), num: 2 * (a * b + b * c + a * c) },
              { tex: String(Math.round(vol / 2)), raw: String(Math.round(vol / 2)), num: Math.round(vol / 2) },
              { tex: String(vol + a * b), raw: String(vol + a * b), num: vol + a * b },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Volumen del rectoedro desde las diagonales de tres caras',
            graphKey: 'prisma',
            unit: 'cm³',
            tex: 'a^2+b^2=d_1^2,\\; b^2+c^2=d_2^2,\\; a^2+c^2=d_3^2,\\; V = abc',
            params: { a, b, c },
            diagram: { type: 'pdf4_esp_rectoedro', data: { mode: 'caras', d1Label: d1.raw, d2Label: d2.raw, d3Label: d3.raw } },
            prompt: `Las diagonales de tres caras concurrentes de un rectoedro miden $${d1.tex}\\text{ cm}$, $${d2.tex}\\text{ cm}$ y $${d3.tex}\\text{ cm}$. Calcula el volumen del rectoedro.`,
            answerNum: vol,
            answerRaw: String(vol),
            formulasUsed: [
              { name: 'Sistema de diagonales de caras', tex: 'a^2+b^2=d_1^2,\\; b^2+c^2=d_2^2,\\; a^2+c^2=d_3^2', note: 'Sumando las tres ecuaciones se obtiene $2(a^2+b^2+c^2) = d_1^2+d_2^2+d_3^2$.' },
              { name: 'Volumen del rectoedro', tex: 'V = abc', note: 'Producto de sus tres dimensiones.' },
            ],
            steps: [
              { title: 'Hallar $a^2 + b^2 + c^2$', text: 'Sumamos los cuadrados de las tres diagonales:', tex: `a^2 + b^2 + c^2 = \\frac{${d1Sq} + ${d2Sq} + ${d3Sq}}{2} = ${(d1Sq + d2Sq + d3Sq) / 2}` },
              { title: 'Despejar $a$, $b$, $c$ y calcular el volumen', text: 'Restando cada par de caras se obtiene $a=' + a + '$, $b=' + b + '$, $c=' + c + '$:', tex: `V = ${a}\\cdot${b}\\cdot${c} = ${vol}\\text{ cm}^3` },
            ],
            tip: 'Suma los cuadrados de las 3 diagonales de cara y divide entre 2 para hallar $D^2 = a^2 + b^2 + c^2$.',
            hint: `a = ${a}, b = ${b}, c = ${c} → V = ${vol} cm³.`,
            ...opt,
          };
        }

        // rectoedro_pa_at
        const m = randInt(4, 14);
        const r = randInt(1, Math.min(4, m - 2));
        const a = m - r, b = m, c = m + r;
        const sumaAristas = 12 * m;
        const diagSq = a * a + b * b + c * c;
        const dSimp = simplifySqrt(diagSq);
        const at = 2 * (a * b + b * c + a * c);
        const opt = buildSmartOptions({
          correctTex: String(at),
          correctRaw: String(at),
          correctNum: at,
          distractors: [
            { tex: String(a * b * c), raw: String(a * b * c), num: a * b * c },
            { tex: String(6 * m * m), raw: String(6 * m * m), num: 6 * m * m },
            { tex: String(at + 2 * r * r), raw: String(at + 2 * r * r), num: at + 2 * r * r },
          ],
          unit: 'cm²',
        });
        return {
          title: 'Área total del rectoedro en progresión aritmética',
          graphKey: 'prisma',
          unit: 'cm²',
          tex: 'D^2 = (m-r)^2 + m^2 + (m+r)^2 = 3m^2 + 2r^2,\\; A_T = 2(3m^2 - r^2)',
          params: { a, b, c },
          diagram: { type: 'pdf4_esp_rectoedro', data: { mode: 'diagonal', dLabel: dSimp.raw, aLabel: 'm−r', bLabel: 'm', cLabel: 'm+r' } },
          prompt: `Las tres dimensiones de un rectoedro están en progresión aritmética. Si la suma de todas sus aristas es $${sumaAristas}\\text{ cm}$ y su diagonal mide $${dSimp.tex}\\text{ cm}$, calcula su área total.`,
          answerNum: at,
          answerRaw: String(at),
          formulasUsed: [
            { name: 'Suma de las 12 aristas', tex: '4(a + b + c) = 12m', note: 'Con dimensiones $m-r, m, m+r$.' },
            { name: 'Identidad para $A_T$ y $D^2$', tex: 'D^2 = 3m^2 + 2r^2,\\quad A_T = 6m^2 - 2r^2', note: 'Permite hallar $A_T$ usando $(a+b+c)^2 = D^2 + A_T$.' },
          ],
          steps: [
            { title: 'Hallar la suma $a + b + c$', text: 'Dividimos la suma de las 12 aristas entre 4:', tex: `a + b + c = \\frac{${sumaAristas}}{4} = ${3 * m}\\text{ cm}` },
            { title: 'Usar la identidad $(a+b+c)^2 = D^2 + A_T$', text: 'Despejamos $A_T$ directamente:', tex: `A_T = ${3 * m}^2 - ${diagSq} = ${9 * m * m} - ${diagSq} = ${at}\\text{ cm}^2` },
          ],
          tip: 'La identidad $(a+b+c)^2 = a^2+b^2+c^2 + 2(ab+bc+ac) = D^2 + A_T$ resuelve el problema en una línea.',
          hint: `(a+b+c)² = D² + A_T → A_T = ${3 * m}² − ${diagSq} = ${at} cm².`,
          ...opt,
        };
      },
    },

    // 7. Desarrollo lateral del prisma y prisma oblicuo con inradio
    {
      tplId: 'pdf4_pri_desarrollo_oblicuo',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado'],
      targets: ['desarrollo_tri_eq', 'desarrollo_hex_cuad', 'prisma_oblicuo_inradio'],
      title: 'Desarrollo lateral de prismas y prisma oblicuo',
      graphKey: 'prisma',
      unit: 'cm³',
      tex: '2p = \\sqrt{D^2 - h^2},\\; V = A_{SR}\\cdot l = \\frac{A_L\\cdot r}{2}',
      build({ level, targetId }) {
        if (targetId === 'desarrollo_tri_eq') {
          const [perim, h, D] = pickOne([
            [6, 8, 10], [12, 5, 13], [12, 9, 15], [12, 16, 20],
            [18, 24, 30], [24, 7, 25], [24, 10, 26], [30, 16, 34], [36, 15, 39],
          ]);
          const a = perim / 3;
          const coef = (a * a * h) / 4;
          const ansTex = `${coef}\\sqrt{3}`;
          const ansRaw = `${coef}√3`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.sqrt(3),
            distractors: [
              { tex: `${coef * 2}\\sqrt{3}`, raw: `${coef * 2}√3`, num: coef * 2 * Math.sqrt(3) },
              { tex: `${Math.max(1, Math.round(coef / 2))}\\sqrt{3}`, raw: `${Math.max(1, Math.round(coef / 2))}√3`, num: Math.max(1, Math.round(coef / 2)) * Math.sqrt(3) },
              { tex: String(perim * h), raw: String(perim * h), num: perim * h },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Volumen de prisma triangular desde su desarrollo lateral',
            graphKey: 'prisma',
            unit: 'cm³',
            tex: '3a = \\sqrt{D^2 - h^2},\\; V = \\frac{a^2\\sqrt{3}}{4}\\cdot h',
            params: { a, h },
            diagram: { type: 'pdf4_esp_desarrollo_prisma', data: { n: 3, dLabel: `${D} cm`, hLabel: `${h} cm` } },
            prompt: `El desarrollo de la superficie lateral de un prisma triangular regular es un rectángulo de altura $${h}\\text{ cm}$ y diagonal $${D}\\text{ cm}$. Calcula el volumen del prisma.`,
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Base del desarrollo lateral', tex: '2p_{\\text{base}} = 3a = \\sqrt{D^2 - h^2}', note: 'El ancho del rectángulo desplegado es el perímetro de la base.' },
              { name: 'Volumen del prisma triangular regular', tex: 'V = \\frac{a^2\\sqrt{3}}{4}\\cdot h', note: 'Área de la base equilátera por la altura.' },
            ],
            steps: [
              { title: 'Hallar el perímetro y la arista básica $a$', text: 'Por Pitágoras en el desarrollo rectangular:', tex: `3a = \\sqrt{${D}^2 - ${h}^2} = ${perim}\\text{ cm} \\implies a = ${a}\\text{ cm}` },
              { title: 'Calcular el volumen del prisma', text: `Con $a = ${a}\\text{ cm}$ y $h = ${h}\\text{ cm}$:`, tex: `V = \\frac{${a}^2\\sqrt{3}}{4}\\cdot ${h} = ${ansTex}\\text{ cm}^3` },
            ],
            tip: 'La diagonal del desarrollo lateral forma un triángulo rectángulo con la altura del prisma y el perímetro de la base.',
            hint: `3a = ${perim} → a = ${a} cm → V = ${ansRaw} cm³.`,
            ...opt,
          };
        }

        if (targetId === 'desarrollo_hex_cuad') {
          const [perim, h, D] = pickOne([
            [12, 5, 13], [12, 9, 15], [12, 16, 20], [18, 24, 30],
            [24, 7, 25], [24, 10, 26], [30, 16, 34], [36, 15, 39], [24, 18, 30],
          ]);
          const a = perim / 6;
          const coef = (3 * a * a * h) / 2;
          const ansTex = `${coef}\\sqrt{3}`;
          const ansRaw = `${coef}√3`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.sqrt(3),
            distractors: [
              { tex: `${Math.max(1, Math.round(coef / 3))}\\sqrt{3}`, raw: `${Math.max(1, Math.round(coef / 3))}√3`, num: Math.max(1, Math.round(coef / 3)) * Math.sqrt(3) },
              { tex: `${coef * 2}\\sqrt{3}`, raw: `${coef * 2}√3`, num: coef * 2 * Math.sqrt(3) },
              { tex: String(perim * h), raw: String(perim * h), num: perim * h },
            ],
            unit: 'cm³',
          });
          return {
            title: 'Volumen de prisma hexagonal desde su desarrollo lateral',
            graphKey: 'prisma',
            unit: 'cm³',
            tex: '6a = \\sqrt{D^2 - h^2},\\; V = \\frac{3a^2\\sqrt{3}}{2}\\cdot h',
            params: { a, h },
            diagram: { type: 'pdf4_esp_desarrollo_prisma', data: { n: 6, dLabel: `${D} cm`, hLabel: `${h} cm` } },
            prompt: `El desarrollo de la superficie lateral de un prisma hexagonal regular es un rectángulo de altura $${h}\\text{ cm}$ y diagonal $${D}\\text{ cm}$. Calcula el volumen del prisma.`,
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Perímetro de la base hexagonal', tex: '6a = \\sqrt{D^2 - h^2}', note: 'Ancho del desarrollo lateral.' },
              { name: 'Volumen del prisma hexagonal regular', tex: 'V = 6\\cdot\\frac{a^2\\sqrt{3}}{4}\\cdot h = \\frac{3a^2\\sqrt{3}}{2}\\cdot h', note: 'Seis triángulos equiláteros en la base.' },
            ],
            steps: [
              { title: 'Hallar la arista básica $a$', text: 'Calculamos el perímetro de la base:', tex: `6a = \\sqrt{${D}^2 - ${h}^2} = ${perim}\\text{ cm} \\implies a = ${a}\\text{ cm}` },
              { title: 'Calcular el volumen del prisma', text: `Sustituimos $a = ${a}$ y $h = ${h}$:`, tex: `V = \\frac{3(${a})^2\\sqrt{3}}{2}\\cdot ${h} = ${ansTex}\\text{ cm}^3` },
            ],
            tip: 'Un hexágono regular de lado $a$ equivale a 6 triángulos equiláteros de lado $a$.',
            hint: `6a = ${perim} → a = ${a} cm → V = ${ansRaw} cm³.`,
            ...opt,
          };
        }

        // prisma_oblicuo_inradio
        const al = randInt(12, 48) * 2;
        const r = randInt(2, 9);
        const vol = (al * r) / 2;
        const opt = buildSmartOptions({
          correctTex: String(vol),
          correctRaw: String(vol),
          correctNum: vol,
          distractors: [
            { tex: String(al * r), raw: String(al * r), num: al * r },
            { tex: String(Math.max(1, Math.round(vol / 2))), raw: String(Math.max(1, Math.round(vol / 2))), num: Math.max(1, Math.round(vol / 2)) },
            { tex: String(vol + al), raw: String(vol + al), num: vol + al },
          ],
          unit: 'cm³',
        });
        return {
          title: 'Volumen del prisma oblicuo con inradio de la sección recta',
          graphKey: 'prisma',
          unit: 'cm³',
          tex: 'V = A_{SR}\\cdot l = (p_{SR}\\cdot r)\\cdot l = \\frac{A_L\\cdot r}{2}',
          params: { al, r },
          diagram: null,
          prompt: `En un prisma oblicuo, el área de su superficie lateral es $${al}\\text{ cm}^2$ y la circunferencia inscrita en su sección recta tiene radio $r = ${r}\\text{ cm}$. Calcula el volumen del prisma.`,
          answerNum: vol,
          answerRaw: String(vol),
          formulasUsed: [
            { name: 'Área lateral del prisma oblicuo', tex: 'A_L = 2p_{SR}\\cdot l', note: 'Donde $2p_{SR}$ es el perímetro de la sección recta y $l$ la arista lateral.' },
            { name: 'Área de la sección recta con inradio', tex: 'A_{SR} = p_{SR}\\cdot r \\implies V = A_{SR}\\cdot l = \\frac{A_L\\cdot r}{2}', note: 'Todo polígono circunscrito tiene área igual al semiperímetro por el inradio.' },
          ],
          steps: [
            { title: 'Relacionar $A_L$ y $A_{SR}$', text: 'Como $A_L = 2p_{SR}\\cdot l$ y $A_{SR} = p_{SR}\\cdot r$, multiplicamos por $l$:', tex: `V = A_{SR}\\cdot l = \\frac{(2p_{SR}\\cdot l)\\cdot r}{2} = \\frac{A_L\\cdot r}{2}` },
            { title: 'Calcular el volumen', text: `Con $A_L = ${al}\\text{ cm}^2$ y $r = ${r}\\text{ cm}$:`, tex: `V = \\frac{${al}\\cdot${r}}{2} = ${vol}\\text{ cm}^3` },
          ],
          tip: 'En cualquier prisma oblicuo con sección recta circunscrita a una circunferencia de radio $r$, se cumple $V = A_L\\cdot r/2$.',
          hint: `V = A_L·r/2 = ${al}·${r}/2 = ${vol} cm³.`,
          ...opt,
        };
      },
    },

    // 8. Vasija con litros, piscina hexagonal y pozo triangular (DECO, sin SVG)
    {
      tplId: 'pdf4_pri_vasija_piscina_deco',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['vasija_litros_deco', 'piscina_hexagonal_deco', 'pozo_triangular_deco'],
      title: 'Aplicaciones de prismas y rectoedros (DECO)',
      graphKey: 'prisma',
      unit: 'cm',
      tex: '1\\text{ L} = 1000\\text{ cm}^3,\\; V = B\\cdot h',
      build({ level, targetId }) {
        if (targetId === 'vasija_litros_deco') {
          const [a, b, hw, freeH, litros] = pickOne([
            [20, 25, 10, 5, 5], [20, 25, 12, 8, 6], [25, 40, 10, 6, 10],
            [25, 40, 15, 5, 15], [20, 50, 12, 8, 12], [20, 50, 18, 7, 18],
            [40, 50, 10, 4, 20], [40, 50, 15, 5, 30], [25, 20, 16, 4, 8],
            [50, 20, 14, 6, 14], [40, 25, 18, 6, 18], [50, 40, 12, 8, 24],
          ]);
          const H = hw + freeH;
          const d1 = H;
          const d2 = hw;
          const d3 = freeH + 4;
          const opt = buildSmartOptions({
            correctTex: String(freeH),
            correctRaw: String(freeH),
            correctNum: freeH,
            distractors: [
              { tex: String(d1), raw: String(d1), num: d1 },
              { tex: String(d2), raw: String(d2), num: d2 },
              { tex: String(d3), raw: String(d3), num: d3 },
            ],
            unit: 'cm',
          });
          return {
            title: 'Altura libre en un depósito rectangular (DECO)',
            graphKey: 'prisma',
            unit: 'cm',
            tex: 'h_{\\text{agua}} = \\frac{1000\\cdot L}{a\\cdot b},\\; h_{\\text{libre}} = H - h_{\\text{agua}}',
            params: { a, b, H, litros },
            diagram: null,
            prompt: `Un acuario rectangular tiene base de $${a}\\text{ cm}\\times ${b}\\text{ cm}$ y altura total de $${H}\\text{ cm}$. Si se vierten $${litros}\\text{ litros}$ de agua, ¿a cuántos centímetros del borde superior queda el nivel del agua?`,
            answerNum: freeH,
            answerRaw: String(freeH),
            formulasUsed: [
              { name: 'Conversión de litros a $\\text{cm}^3$', tex: '1\\text{ L} = 1000\\text{ cm}^3', note: 'Volumen ocupado por el agua.' },
              { name: 'Altura del agua y espacio libre', tex: 'h_{\\text{agua}} = \\frac{V}{a\\cdot b},\\quad h_{\\text{libre}} = H - h_{\\text{agua}}', note: 'Diferencia hasta el borde superior.' },
            ],
            steps: [
              { title: 'Convertir litros a $\\text{cm}^3$ y hallar $h_{\\text{agua}}$', text: `$${litros}\\text{ L} = ${litros * 1000}\\text{ cm}^3$:`, tex: `h_{\\text{agua}} = \\frac{${litros * 1000}}{${a}\\cdot${b}} = ${hw}\\text{ cm}` },
              { title: 'Calcular la distancia al borde superior', text: 'Restamos de la altura total $H$:', tex: `h_{\\text{libre}} = ${H} - ${hw} = ${freeH}\\text{ cm}` },
            ],
            tip: 'Revisa siempre si la pregunta pide la altura del agua o la distancia libre hasta el borde superior.',
            hint: `h_agua = ${litros * 1000}/(${a}·${b}) = ${hw} cm → libre = ${H} − ${hw} = ${freeH} cm.`,
            ...opt,
          };
        }

        if (targetId === 'piscina_hexagonal_deco') {
          const a = randInt(2, 6) * 2;
          const h = randInt(2, 4);
          const coef = (3 * a * a * h) / 2;
          const ansTex = `${coef}\\sqrt{3}`;
          const ansRaw = `${coef}√3`;
          const opt = buildSmartOptions({
            correctTex: ansTex,
            correctRaw: ansRaw,
            correctNum: coef * Math.sqrt(3),
            distractors: [
              { tex: `${Math.max(1, Math.round(coef / 2))}\\sqrt{3}`, raw: `${Math.max(1, Math.round(coef / 2))}√3`, num: Math.max(1, Math.round(coef / 2)) * Math.sqrt(3) },
              { tex: `${coef * 2}\\sqrt{3}`, raw: `${coef * 2}√3`, num: coef * 2 * Math.sqrt(3) },
              { tex: String(6 * a * h), raw: String(6 * a * h), num: 6 * a * h },
            ],
            unit: 'm³',
          });
          return {
            title: 'Capacidad de una piscina hexagonal regular (DECO)',
            graphKey: 'prisma',
            unit: 'm³',
            tex: 'V = \\frac{3a^2\\sqrt{3}}{2}\\cdot h',
            params: { a, h },
            diagram: null,
            prompt: `Una piscina tiene forma de prisma hexagonal regular de $${a}\\text{ m}$ de lado en la base y $${h}\\text{ m}$ de profundidad constante. ¿Cuál es su capacidad máxima en metros cúbicos?`,
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansRaw,
            formulasUsed: [
              { name: 'Área del hexágono regular', tex: 'B = \\frac{3a^2\\sqrt{3}}{2}', note: 'Base de la piscina.' },
              { name: 'Volumen del prisma', tex: 'V = B\\cdot h', note: 'Capacidad total.' },
            ],
            steps: [
              { title: 'Calcular el área de la base hexagonal', text: `Con $a = ${a}\\text{ m}$:`, tex: `B = \\frac{3(${a})^2\\sqrt{3}}{2} = ${(3 * a * a) / 2}\\sqrt{3}\\text{ m}^2` },
              { title: 'Multiplicar por la profundidad $h$', text: `Con $h = ${h}\\text{ m}$:`, tex: `V = ${(3 * a * a) / 2}\\sqrt{3}\\cdot ${h} = ${ansTex}\\text{ m}^3` },
            ],
            tip: 'La capacidad de una piscina de fondo plano es el área de su superficie por su profundidad.',
            hint: `V = (3·${a}²√3/2)·${h} = ${ansRaw} m³.`,
            ...opt,
          };
        }

        // pozo_triangular_deco
        const [a, b] = pickOne([
          [3, 4], [4, 5], [5, 6], [6, 8], [8, 9], [6, 10], [8, 12], [5, 12],
        ]);
        const h = randInt(2, 8);
        const vol = ((a * b) / 2) * h;
        const opt = buildSmartOptions({
          correctTex: String(vol),
          correctRaw: String(vol),
          correctNum: vol,
          distractors: [
            { tex: String(a * b * h), raw: String(a * b * h), num: a * b * h },
            { tex: String(Math.max(1, Math.round(vol / 2))), raw: String(Math.max(1, Math.round(vol / 2))), num: Math.max(1, Math.round(vol / 2)) },
            { tex: String((a + b) * h), raw: String((a + b) * h), num: (a + b) * h },
          ],
          unit: 'm³',
        });
        return {
          title: 'Volumen de una cisterna triangular (DECO)',
          graphKey: 'prisma',
          unit: 'm³',
          tex: 'V = \\frac{a\\cdot b}{2}\\cdot h',
          params: { a, b, h },
          diagram: null,
          prompt: `Una cisterna subterránea en esquina tiene sección horizontal de triángulo rectángulo con catetos de $${a}\\text{ m}$ y $${b}\\text{ m}$, y una profundidad de $${h}\\text{ m}$. ¿Cuántos metros cúbicos de agua almacena?`,
          answerNum: vol,
          answerRaw: String(vol),
          formulasUsed: [
            { name: 'Volumen de cisterna prismática', tex: 'V = \\frac{a\\cdot b}{2}\\cdot h', note: 'Área de la base triangular rectángula por la profundidad.' },
          ],
          steps: [
            { title: 'Calcular el volumen', text: 'Multiplicamos el área de la base por la profundidad:', tex: `V = \\frac{${a}\\cdot${b}}{2}\\cdot ${h} = ${vol}\\text{ m}^3` },
          ],
          tip: 'Verifica que todas las dimensiones estén en metros antes de multiplicar.',
          hint: `V = (${a}·${b}/2)·${h} = ${vol} m³.`,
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
