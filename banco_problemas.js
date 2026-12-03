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

  // 3. Plantillas multi-objetivo combinables (20 plantillas × 3 metas × 4 clueModes)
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
            steps: [
              { text: 'Expresamos $S(\\beta)$ y $C(S(\\beta))$ en función de $\\beta$:', tex: 'S(\\beta) = 180^\\circ - \\beta,\\; C(S(\\beta)) = 90^\\circ - (180^\\circ - \\beta) = \\beta - 90^\\circ' },
              { text: `Reemplazamos en la ecuación dada y despejamos $\\beta$:`, tex: `(180^\\circ - \\beta) + ${k}(\\beta - 90^\\circ) = ${rhs}^\\circ \\implies \\beta = ${beta}^\\circ` },
              { text: 'Calculamos el valor pedido:', tex: `C(S(\\beta)) = ${beta}^\\circ - 90^\\circ = ${cs}^\\circ` },
            ],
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
            steps: [
              { text: 'Sustituimos $C(\\alpha) = 90^\\circ - \\alpha$ y $S(\\alpha) = 180^\\circ - \\alpha$:', tex: `${a}(90^\\circ - \\alpha) + ${b}(180^\\circ - \\alpha) = ${rhs}^\\circ` },
              { text: 'Agrupamos los términos con $\\alpha$:', tex: `${a * 90 + b * 180}^\\circ - ${a + b}\\alpha = ${rhs}^\\circ \\implies ${a + b}\\alpha = ${(a + b) * alpha}^\\circ` },
              { text: 'Dividimos para obtener $\\alpha$:', tex: `\\alpha = ${alpha}^\\circ` },
            ],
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
          steps: [
            { text: 'Planteamos la ecuación con $S(\\alpha) = 180^\\circ - \\alpha$ y $C(\\alpha) = 90^\\circ - \\alpha$:', tex: `(180^\\circ - \\alpha) + ${k}(90^\\circ - \\alpha) = ${rhs}^\\circ` },
            { text: 'Resolvemos para $\\alpha$:', tex: `${180 + 90 * k}^\\circ - ${k + 1}\\alpha = ${rhs}^\\circ \\implies \\alpha = ${alpha}^\\circ` },
            { text: 'Calculamos $SC(\\alpha) = 180^\\circ - (90^\\circ - \\alpha) = 90^\\circ + \\alpha$:', tex: `SC(\\alpha) = 90^\\circ + ${alpha}^\\circ = ${sc}^\\circ` },
          ],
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
            distractors: [a * k, c * k, mon, boc + k],
            unit: '°',
          });
          return {
            title: 'Ángulo central a partir de bisectrices extremas',
            params: { angle: boc, beta: Math.max(10, 180 - boc) },
            prompt: `Se tienen los ángulos consecutivos $\\angle AOB$, $\\angle BOC$ y $\\angle COD$ cuyas medidas son proporcionales a $${a}$, $${b}$ y $${c}$, respectivamente. Si el ángulo formado por las bisectrices de $\\angle AOB$ y $\\angle COD$ mide $${mon}^\\circ$, calcula $m\\angle BOC$.`,
            answerNum: boc,
            answerRaw: String(boc),
            steps: [
              { text: `Asignamos una constante $k$: $m\\angle AOB = ${a}k$, $m\\angle BOC = ${b}k$, $m\\angle COD = ${c}k$.` },
              { text: 'El ángulo entre las bisectrices extremas suma las mitades de los extremos más el central:', tex: `\\frac{${a}k}{2} + ${b}k + \\frac{${c}k}{2} = ${mon}^\\circ \\implies ${formatFrac(a + 2 * b + c, 2)}k = ${mon}^\\circ` },
              { text: `Obtenemos $k = ${k}^\\circ$ y calculamos $m\\angle BOC$:`, tex: `m\\angle BOC = ${b}(${k}^\\circ) = ${boc}^\\circ` },
            ],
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
          steps: [
            { text: `Sea $k$ la constante de proporcionalidad: $(${a} + ${b} + ${c})k = ${aod}^\\circ \\implies k = ${k}^\\circ$.` },
            { text: 'Calculamos cada ángulo:', tex: `m\\angle AOB = ${a * k}^\\circ,\\; m\\angle BOC = ${boc}^\\circ,\\; m\\angle COD = ${c * k}^\\circ` },
            { text: 'Sumamos la mitad de los ángulos extremos y el ángulo central:', tex: `\\theta = \\frac{${a * k}^\\circ}{2} + ${boc}^\\circ + \\frac{${c * k}^\\circ}{2} = ${mon}^\\circ` },
          ],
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
            steps: [
              { text: 'Igualamos la suma de ángulos orientados a la izquierda con los orientados a la derecha:', tex: `${p}\\theta + ${q}\\theta = ${z}\\phi` },
              { text: 'Reducimos la expresión:', tex: `${num}\\theta = ${z}\\phi` },
              { text: 'Despejamos la razón pedida:', tex: `\\frac{\\phi}{\\theta} = ${texAns}` },
            ],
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
          steps: [
            { text: 'Por ángulos entre paralelas, la suma de los ángulos hacia la izquierda iguala a la de la derecha:', tex: `${p}x + ${q}x = ${r === 1 ? 'x' : r + 'x'} + ${theta}^\\circ` },
            { text: 'Reducimos términos semejantes:', tex: `${p + q - r}x = ${theta}^\\circ` },
            { text: 'Despejamos $x$:', tex: `x = ${x}^\\circ` },
          ],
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
            steps: [
              { text: `Probamos el caso de lados iguales a $${a}\\text{ cm}$: como $${a} + ${a} = ${2 * a} < ${b}$, no cumple la desigualdad triangular.` },
              { text: `Probamos el caso de lados iguales a $${b}\\text{ cm}$: $${b} + ${a} > ${b}$ y $${b} + ${b} > ${a}$, sí existe.` },
              { text: 'Calculamos el perímetro:', tex: `2p = ${b} + ${b} + ${a} = ${perim}\\text{ cm}` },
            ],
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
          steps: [
            { text: `Expresamos los lados como $a - ${r}$, $a$ y $a + ${r}$ ($a \\in \\mathbb{Z}^+$).` },
            { text: 'Aplicamos la condición de existencia entre el lado mayor y los otros dos:', tex: `(a - ${r}) + a > a + ${r} \\implies a > ${2 * r}` },
            { text: `El menor entero para $a$ es $${aMin}$, por lo que los lados son $${l1}, ${aMin}, ${l3}$:`, tex: `2p_{\\min} = 3(${aMin}) = ${perim}\\text{ cm}` },
          ],
          hint: `(a − ${r}) + a > a + ${r} → a > ${2 * r} → a_mín = ${aMin} → 2p_mín = ${perim} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_tri_lineas_notables',
      topic: 'Triángulos',
      levels: ['intermedio', 'avanzado'],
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
            steps: [
              { text: 'Al rotar $\\triangle ABM$ un ángulo de $90^\\circ$ alrededor de $B$, $BA$ coincide con $BC$ y se forma un triángulo rectángulo congruente.' },
              { text: 'El ángulo entre los catetos $AM$ y $NC$ trasladados resulta $90^\\circ$ y la hipotenusa es $MN$:', tex: `MN^2 = AM^2 + NC^2 = ${am}^2 + ${nc}^2` },
              { text: 'Calculamos la raíz:', tex: `MN = \\sqrt{${am * am + nc * nc}} = ${mn}\\text{ cm}` },
            ],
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
          steps: [
            { text: 'Calculamos la longitud total del lado $AC$ y la posición del punto medio $M$:', tex: `AC = ${ah} + ${hc} = ${ac}\\text{ cm} \\implies AM = \\frac{${ac}}{2} = ${ac / 2}\\text{ cm}` },
            { text: 'Restamos $AH$ de $AM$ para hallar $HM$:', tex: `HM = |AM - AH| = \\left|${ac / 2} - ${ah}\\right| = ${hm}\\text{ cm}` },
          ],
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
            steps: [
              { text: 'Si $M$ es el punto medio de $AC$, la distancia del circuncentro al lado $AC$ es la mitad de $BH$:', tex: `OM = \\frac{BH}{2} = \\frac{${bh}}{2} = ${om}\\text{ cm}` },
              { text: `Como $OM \\perp AC$, en el triángulo rectángulo $OMC$ tenemos $CM = \\frac{AC}{2} = ${cm}\\text{ cm}$.` },
              { text: 'El circunradio $R = OC$ se obtiene por Pitágoras:', tex: `R = \\sqrt{${om}^2 + ${cm}^2} = ${R}\\text{ cm}` },
            ],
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
          steps: [
            { text: 'El punto de corte es el baricentro $G$, que divide cada mediana en razón $2:1$ desde el vértice:', tex: `AG = \\frac{2}{3}(${am}) = ${ag}\\text{ cm},\\; BG = \\frac{2}{3}(${bn}) = ${bg}\\text{ cm}` },
            { text: 'Como $AM \\perp BN$, $\\triangle AGB$ es rectángulo en $G$:', tex: `AB = \\sqrt{${ag}^2 + ${bg}^2} = ${ab}\\text{ cm}` },
          ],
          hint: `AG = ${ag} cm, BG = ${bg} cm → AB = √(${ag}² + ${bg}²) = ${ab} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_tri_semejanza',
      topic: 'Triángulos',
      levels: ['intermedio', 'avanzado', 'deco'],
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
            steps: [
              { text: 'Sea $H$ la altura del triángulo superior sobre la base menor. Por paralelismo de bases, el triángulo superior y el triángulo total son semejantes:' , tex: `\\frac{H}{H + ${h}} = \\frac{${b}}{${B}}` },
              { text: 'Multiplicamos en cruz y despejamos $H$:', tex: `${B}H = ${b}H + ${b * h} \\implies ${den}H = ${num}` },
              { text: 'Simplificamos:', tex: `H = ${texAns}\\text{ m}` },
            ],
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
          steps: [
            { text: 'Sea $L$ el lado del cuadrado. El triángulo superior sobre el cuadrado es semejante al triángulo total:', tex: `\\frac{${h} - L}{${h}} = \\frac{L}{${b}}` },
            { text: 'Resolvemos la proporción:', tex: `${b}(${h} - L) = ${h}L \\implies ${num} = (${b} + ${h})L` },
            { text: 'Despejamos $L$:', tex: `L = ${texAns}\\text{ m}` },
          ],
          hint: `(h − L)/h = L/b → L = (${b}·${h})/(${b}+${h}) = ${rawAns} m.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_tri_proporcionalidad',
      topic: 'Triángulos',
      levels: ['intermedio', 'deco'],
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
            steps: [
              { text: 'Por la propiedad de la bisectriz interior $BD$, los segmentos $AD$ y $DC$ son proporcionales a $AB$ y $BC$.' },
              { text: 'En $\\triangle ABD$, $AI$ es bisectriz interior, lo que conduce a la razón del incentro:', tex: `\\frac{IB}{ID} = \\frac{AB + BC}{AC}` },
              { text: 'Sustituimos los lados y simplificamos:', tex: `\\frac{IB}{ID} = \\frac{${ab} + ${bc}}{${ac}} = ${texAns}` },
            ],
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
          distractors: [Math.round((bc * h1) / ab), h1 + Math.abs(ab - bc), Math.round((ab + bc) / 2), h2 + 2],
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
          steps: [
            { text: 'Expresamos el área del paralelogramo tomando como base cada par de lados:' , tex: `\\text{Área} = AB \\cdot h_1 = BC \\cdot h_2` },
            { text: 'Reemplazamos los valores conocidos:', tex: `${ab} \\cdot ${h1} = ${bc} \\cdot h_2` },
            { text: 'Despejamos $h_2$:', tex: `h_2 = \\frac{${ab * h1}}{${bc}} = ${h2}\\text{ cm}` },
          ],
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
            steps: [
              { text: `Planteamos la diferencia entre las diagonales con $n + ${m}$ lados y con $n$ lados:`, tex: `\\frac{(n + ${m})(n + ${m - 3})}{2} - \\frac{n(n - 3)}{2} = ${delta}` },
              { text: 'Desarrollamos y simplificamos el numerador:', tex: `${2 * m}n + ${m * (m - 3)} = ${2 * delta}` },
              { text: 'Despejamos $n$:', tex: `n = ${n}` },
            ],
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
            steps: [
              { text: 'Hallamos el número de lados $n$ a partir del total de diagonales:', tex: `\\frac{n(n - 3)}{2} = ${d} \\implies n(n - 3) = ${2 * d} \\implies n = ${n}` },
              { text: 'Calculamos la suma de ángulos interiores:', tex: `S_i = 180^\\circ(${n} - 2) = ${si}^\\circ` },
            ],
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
          steps: [
            { text: `Como un ángulo interior y uno exterior en el mismo vértice suman $180^\\circ$, tenemos $i = ${k}e$ y $i + e = 180^\\circ$.` },
            { text: 'Hallamos el ángulo exterior y el número de lados $n$:', tex: `${k + 1}e = 180^\\circ \\implies e = \\frac{360^\\circ}{n} \\implies n = ${n}` },
            { text: 'Calculamos el número total de diagonales:', tex: `D = \\frac{${n}(${n} - 3)}{2} = ${d}` },
          ],
          hint: `i = ${k}e y i+e = 180° → n = ${n} → D = ${n}(${n}−3)/2 = ${d}.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_cuad_rombo_trapecio',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['intermedio', 'avanzado', 'deco'],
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
            steps: [
              { text: 'Trazamos por un vértice de la base menor una paralela a una diagonal hasta cortar a la prolongación de la base mayor.' },
              { text: 'Se forma un triángulo rectángulo de catetos $d_1, d_2$ e hipotenusa $B + b$:', tex: `B + b = \\sqrt{${d1}^2 + ${d2}^2} = ${sumBases}\\text{ m}` },
              { text: 'La mediana del trapecio es la semisuma de las bases:', tex: `m = \\frac{B + b}{2} = \\frac{${sumBases}}{2} = ${med}\\text{ m}` },
            ],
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
          steps: [
            { text: `El ángulo agudo adyacente mide $180^\\circ - ${cfg.ang}^\\circ = ${cfg.agudo}^\\circ$.` },
            { text: `Al trazar la altura $h = ${h}\\text{ m}$ entre lados opuestos, se forma un triángulo rectángulo notable de $${cfg.agudo}^\\circ$ cuya hipotenusa es el lado $L$:` , tex: `L = \\frac{${h}}{\\sin ${cfg.agudo}^\\circ} = ${sideTex}\\text{ m}` },
            { text: 'Multiplicamos por 4 para hallar el perímetro:', tex: `2p = 4(${sideTex}) = ${perimTex}\\text{ m}` },
          ],
          hint: `Ángulo agudo = ${cfg.agudo}°, lado L = ${sideRaw} m → perímetro = ${perimRaw} m.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_cuad_trazos',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['intermedio', 'avanzado'],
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
            steps: [
              { text: 'Por ángulos alternos internos entre $BC \\parallel AD$, $\\angle BPA = \\angle PAD = \\angle BAP$, por lo que $\\triangle ABP$ es isósceles ($BP = AB$).' },
              { text: 'Análogamente, $\\triangle DCP$ es isósceles ($PC = CD$).' },
              { text: 'Sumamos ambos tramos sobre la base menor:', tex: `BC = BP + PC = ${ab} + ${cd} = ${bc}\\text{ cm}` },
            ],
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
          steps: [
            { text: `Trazamos la segunda diagonal $BD$, que corta a $AC$ perpendicularmente en su punto medio $O$. Como $AC = ${a + b}\\text{ cm}$, se tiene $AO = BO = ${(a + b) / 2}\\text{ cm}$.` },
            { text: 'Calculamos la distancia $OP$:', tex: `OP = ${(a + b) / 2} - ${a} = ${(b - a) / 2}\\text{ cm}` },
            { text: 'Aplicamos Pitágoras en el triángulo rectángulo $BOP$:', tex: `BP = \\sqrt{${(a + b) / 2}^2 + ${(b - a) / 2}^2} = \\sqrt{${sq}} = ${sim.tex}\\text{ cm}` },
          ],
          hint: `BO = ${(a + b) / 2} cm, OP = ${(b - a) / 2} cm → BP = √${sq} = ${rawAns} cm.`,
          ...opt,
        };
      },
    },

    // ==================== 4. CIRCUNFERENCIA (4 plantillas PUCP) ====================
    {
      tplId: 'pucp_circ_tangente_rueda',
      topic: 'Circunferencia',
      levels: ['intermedio', 'avanzado', 'deco'],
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
            steps: [
              { text: `Sea $R$ el radio. El centro $O$ está a altura $R$ sobre el piso, por lo que su distancia vertical a la esquina del escalón es $R - ${h}$ y la horizontal es $${d}$.` },
              { text: 'Aplicamos Pitágoras en el triángulo rectángulo formado con el radio $OP = R$:', tex: `(R - ${h})^2 + ${d}^2 = R^2` },
              { text: 'Desarrollamos y despejamos $R$:', tex: `${2 * h}R = ${d}^2 + ${h}^2 \\implies R = ${texAns}\\text{ cm}` },
            ],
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
          steps: [
            { text: 'Trazamos los radios a los puntos de tangencia y una paralela a la tangente común desde el centro menor.' },
            { text: 'Se forma un triángulo rectángulo de hipotenusa $d$, un cateto $R - r$ y el otro cateto $t$:', tex: `t = \\sqrt{${d}^2 - (${R} - ${r})^2} = \\sqrt{${d * d - diffR * diffR}}` },
            { text: 'Extraemos la raíz:', tex: `t = ${t}\\text{ cm}` },
          ],
          hint: `t = √(${d}² − (${R}−${r})²) = ${t} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_circ_inscrita',
      topic: 'Circunferencia',
      levels: ['intermedio', 'avanzado'],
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
            steps: [
              { text: 'En un rombo, las diagonales se cortan perpendicularmente en el centro $O$ de la circunferencia inscrita, y el radio al punto de tangencia es la altura relativa a la hipotenusa (el lado).' },
              { text: 'Por relaciones métricas en el triángulo rectángulo:', tex: `r^2 = ${m} \\cdot ${n} = ${m * n} \\implies r = ${sim.tex}\\text{ cm}` },
              { text: 'El diámetro es el doble del radio:', tex: `D = 2r = ${dTex}\\text{ cm}` },
            ],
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
          steps: [
            { text: 'Como los 4 lados son tangentes, la suma de las bases iguala a la suma de los lados laterales iguales $L$:', tex: `2L = ${B} + ${b} \\implies L = ${formatFrac(B + b, 2)}\\text{ cm}` },
            { text: 'La altura del trapecio equivale al diámetro $2r$, y por Pitágoras con la semidiferencia $\\frac{B - b}{2}$:', tex: `2r = \\sqrt{L^2 - \\left(\\frac{${B} - ${b}}{2}\\right)^2} = \\sqrt{${B} \\cdot ${b}} = ${sim.tex}\\text{ cm}` },
            { text: 'Dividimos entre 2 para obtener el radio:', tex: `r = ${rTex}\\text{ cm}` },
          ],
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
            answerRaw: rawAns,
            steps: [
              { text: 'Calculamos el segmento secante completo $PB$:', tex: `PB = PA + AB = ${pa} + ${ab} = ${pb}\\text{ cm}` },
              { text: 'Aplicamos la relación de potencia del punto $P$:', tex: `PT^2 = PA \\cdot PB = ${pa} \\cdot ${pb} = ${pa * pb}` },
              { text: 'Extraemos la raíz cuadrada:', tex: `PT = ${sim.tex}\\text{ cm}` },
            ],
            hint: `PT² = ${pa}·(${pa}+${ab}) = ${pa * pb} → PT = ${rawAns} cm.`,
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
          steps: [
            { text: `Por simetría, el centro $O$ dista $\\frac{${a}}{2}$ de los lados perpendiculares al lado tangente y $R$ de dicho lado, por lo que su distancia al lado de los vértices es $|${a} - R|$.` },
            { text: 'Aplicamos Pitágoras con el radio hacia uno de los vértices:', tex: `(${a} - R)^2 + \\left(\\frac{${a}}{2}\\right)^2 = R^2` },
            { text: 'Desarrollamos y despejamos $R$:', tex: `${a}^2 - ${2 * a}R + \\frac{${a * a}}{4} = 0 \\implies R = \\frac{5(${a})}{8} = ${texAns}\\text{ cm}` },
          ],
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
            steps: [
              { text: 'Por ángulo exterior, hallamos el arco mayor $\\widehat{BC}$:', tex: `${alpha}^\\circ = \\frac{m\\widehat{BC} - ${cd}^\\circ}{2} \\implies m\\widehat{BC} = ${ab}^\\circ` },
              { text: 'El ángulo interior entre las cuerdas $AC$ y $BD$ es la semisuma de los arcos opuestos:', tex: `\\theta = \\frac{${ab}^\\circ + ${cd}^\\circ}{2} = ${theta}^\\circ` },
            ],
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
          steps: [
            { text: 'Como las cuerdas son perpendiculares, el ángulo interior mide $90^\\circ$:', tex: `90^\\circ = \\frac{m\\widehat{AC} + m\\widehat{BD}}{2} \\implies m\\widehat{AC} + m\\widehat{BD} = 180^\\circ` },
            { text: 'Sumamos las expresiones de ambos arcos:', tex: `(${a}x + ${b}) + (${c === 1 ? 'x' : c + 'x'} ${d >= 0 ? '+ ' + d : '- ' + Math.abs(d)}) = 180` },
            { text: 'Resolvemos la ecuación lineal:', tex: `${a + c}x = ${(a + c) * x} \\implies x = ${x}^\\circ` },
          ],
          hint: `m(AC) + m(BD) = 180° → ${a + c}x = ${(a + c) * x}° → x = ${x}°.`,
          ...opt,
        };
      },
    },

    // ==================== 5. ÁREAS DE REGIONES PLANAS (4 plantillas PUCP) ====================
    {
      tplId: 'pucp_area_razon_paralela',
      topic: 'Áreas de Regiones Planas',
      levels: ['intermedio', 'avanzado', 'deco'],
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
            steps: [
              { text: 'Las tres medianas dividen al triángulo en $6$ regiones triangulares de igual área, cada una igual a $\\frac{1}{6}$ del área total.' },
              { text: askBgc ? 'La región $\\triangle BGC$ reúne $2$ de esas $6$ regiones (es decir, $\\frac{1}{3}$ del total):' : 'La región $\\triangle AGM$ corresponde directamente a $1$ de las $6$ regiones:', tex: askBgc ? `A_{\\triangle BGC} = \\frac{${areaTotal}}{3} = ${ans}\\text{ cm}^2` : `A_{\\triangle AGM} = \\frac{${areaTotal}}{6} = ${ans}\\text{ cm}^2` },
            ],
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
        const opt = buildSmartOptions({
          correctTex: String(mn),
          correctRaw: String(mn),
          correctNum: mn,
          distractors: [Math.round((ac * p) / (p + q)), ac - mn, Math.round((ac * n) / (m + n)), mn + 2],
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
          steps: [
            { text: 'La razón entre el área del triángulo superior $\\triangle MBN$ y el área total $\\triangle ABC$ es:', tex: `\\frac{A_{\\triangle MBN}}{A_{\\triangle ABC}} = \\frac{${p}}{${p} + ${q}} = \\frac{${p}}{${p + q}}` },
            { text: 'Por semejanza ($\\%triangle MBN \\sim \\triangle ABC$), la razón de áreas es el cuadrado de la razón de lados:'.replace('%', ''), tex: `\\left(\\frac{MN}{${ac}}\\right)^2 = \\frac{${p}}{${p + q}} \\implies \\frac{MN}{${ac}} = \\frac{${m}}{${n}}` },
            { text: 'Despejamos $MN$:', tex: `MN = ${mn}\\text{ cm}` },
          ],
          hint: `(MN/${ac})² = ${p}/${p + q} → MN/${ac} = ${m}/${n} → MN = ${mn} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_area_heron_inradio',
      topic: 'Áreas de Regiones Planas',
      levels: ['intermedio', 'avanzado'],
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
              { tex: String(k + 1), raw: String(k + 1), num: k + 1 },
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
            steps: [
              { text: 'Calculamos el semiperímetro $p$:', tex: `p = \\frac{${a} + ${b} + ${c}}{2} = ${p}\\text{ cm}` },
              { text: 'Calculamos el área $S$:', tex: `S = \\sqrt{${p}(${p - a})(${p - b})(${p - c})} = ${S}\\text{ cm}^2` },
              { text: 'Despejamos el inradio de $S = p \\cdot r$:', tex: `r = \\frac{${S}}{${p}} = ${texAns}\\text{ cm}` },
            ],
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
            steps: [
              { text: `Hallamos el semiperímetro $p = ${p}\\text{ cm}$ y el área total del triángulo:` , tex: `S = \\sqrt{${p}(${p - a})(${p - b})(${p - c})} = ${S}\\text{ cm}^2` },
              { text: 'Como $AM$ es mediana y $G$ el baricentro, $\\triangle AGM$ es $\\frac{1}{6}$ del área total:', tex: `A_{\\triangle AGM} = \\frac{${S}}{6} = ${texAns}\\text{ cm}^2` },
            ],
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
          steps: [
            { text: 'Calculamos el semiperímetro $p$:', tex: `p = \\frac{${a} + ${b} + ${c}}{2} = ${p}\\text{ cm}` },
            { text: 'Aplicamos el producto con los tres factores $(p - \\text{lado})$:', tex: `S = \\sqrt{${p}(${p - a})(${p - b})(${p - c})} = ${S}\\text{ cm}^2` },
          ],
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
            steps: [
              { text: 'Calculamos la longitud de cada lado del rombo:', tex: `L = \\frac{${perim}}{4} = ${L}\\text{ m}` },
              { text: 'La altura del rombo coincide con el diámetro de la circunferencia inscrita ($h = D$):', tex: `S = L \\cdot h = ${L} \\cdot ${D} = ${area}\\text{ m}^2` },
            ],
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
          steps: [
            { text: 'Si los lados son $a$ y $b$, tenemos $a + b = \\frac{P}{2}$ y $a^2 + b^2 = d^2$:', tex: `a + b = ${a + b},\\; a^2 + b^2 = ${d * d}` },
            { text: 'Elevamos al cuadrado $a + b$ para despejar $ab$:', tex: `(a + b)^2 = a^2 + b^2 + 2ab \\implies ${(a + b) * (a + b)} = ${d * d} + 2S` },
            { text: 'Calculamos el área $S = ab$:', tex: `S = \\frac{${(a + b) * (a + b) - d * d}}{2} = ${area}\\text{ m}^2` },
          ],
          hint: `(a+b)² − (a²+b²) = 2S → (${a + b}² − ${d}²)/2 = ${area} m².`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_area_circulares',
      topic: 'Áreas de Regiones Planas',
      levels: ['intermedio', 'avanzado', 'deco'],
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
              { tex: String(rVal * 2), raw: String(rVal * 2), num: rVal * 2 },
              { tex: simplifySqrt(rVal * ratio).tex, raw: simplifySqrt(rVal * ratio).raw, num: Math.sqrt(rVal * ratio) },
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
            steps: [
              { text: 'Igualamos las áreas de ambas figuras:' , tex: `\\frac{\\pi R^2 \\cdot ${theta}^\\circ}{360^\\circ} = \\pi (${rVal})^2` },
              { text: `Simplificamos $\\pi$ y la fracción $\\frac{${theta}^\\circ}{360^\\circ} = \\frac{1}{${ratio}}$:`, tex: `R^2 = ${ratio} \\cdot ${rVal * rVal} = ${sqR}` },
              { text: 'Extraemos la raíz:', tex: `R = ${simR.tex}\\text{ cm}` },
            ],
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
            steps: [
              { text: `Al unir los tres centros se forma un triángulo equilátero de lado $L = 2r = ${2 * r}\\text{ cm}$, cuya área es:`, tex: `A_{\\triangle} = \\frac{(${2 * r})^2\\sqrt{3}}{4} = ${coefR3}\\sqrt{3}\\text{ cm}^2` },
              { text: 'Dentro del triángulo quedan $3$ sectores circulares de $60^\\circ$ cada uno, que juntos forman un semicírculo de radio $r$:', tex: `A_{\\text{sectores}} = \\frac{\\pi(${r})^2}{2} = ${coef}\\pi\\text{ cm}^2` },
              { text: 'Restamos para hallar el área encerrada:', tex: `A = ${coefR3}\\sqrt{3} - ${coef}\\pi = ${ansTex}\\text{ cm}^2` },
            ],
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
          steps: [
            { text: 'La bisectriz del ángulo de $60^\\circ$ pasa por el centro del círculo inscrito (radio $r$), formando un ángulo de $30^\\circ$ con el radio del sector.' },
            { text: 'En el triángulo rectángulo formado, la hipotenusa es $R - r$ y el cateto opuesto a $30^\\circ$ es $r$:', tex: `\\sin 30^\\circ = \\frac{r}{R - r} = \\frac{1}{2} \\implies r = \\frac{${R}}{3} = ${r}\\text{ cm}` },
            { text: 'Calculamos el área del círculo inscrito:', tex: `A = \\pi(${r})^2 = ${texAns}\\text{ cm}^2` },
          ],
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
          steps: [
            { text: 'Como el rayo es perpendicular a la recta oblicua, la diferencia entre ambos ángulos es $90^\\circ$:', tex: `${m}\\alpha - ${n}\\alpha = 90^\\circ \\implies ${k}\\alpha = 90^\\circ \\implies \\alpha = ${alpha}^\\circ` },
            { text: 'Calculamos el ángulo pedido:', tex: `x = 180^\\circ - ${n}(${alpha}^\\circ) = ${x}^\\circ` },
          ],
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
          steps: [
            { text: 'Trazamos por el vértice inferior una recta auxiliar paralela a $L_1$ y $L_2$.' },
            { text: 'Por ángulos alternos internos, $x$ resulta igual a la suma de ambos ángulos agudos:', tex: `x = ${beta}^\\circ + ${gamma}^\\circ = ${x}^\\circ` },
          ],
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
            steps: [
              { text: `Expresamos los ángulos en función de una constante $k$: $x = ${p}k$, $y = ${q}k$, $z = ${r}k$.` },
              { text: 'Sustituimos en la razón pedida y simplificamos:', tex: `\\frac{x + y}{z} = \\frac{${p}k + ${q}k}{${r}k} = ${texAns}` },
            ],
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
          steps: [
            { text: 'Por ángulos entre paralelas y la perpendicular trazada a $L_1$, la suma de los tres ángulos iguala a $90^\\circ$:', tex: `${a}\\alpha + ${b}\\alpha + ${c}\\alpha = 90^\\circ` },
            { text: 'Despejamos $\\alpha$:', tex: `${sum}\\alpha = 90^\\circ \\implies \\alpha = ${alpha}^\\circ` },
          ],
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
          steps: [
            { text: 'Por la propiedad de la poligonal entre paralelas, los ángulos hacia la izquierda suman igual al ángulo recto central:' , tex: `${a === 1 ? 'x' : a + 'x'} + ${b === 1 ? 'x' : b + 'x'} = 90^\\circ` },
            { text: 'Despejamos $x$:', tex: `${sum}x = 90^\\circ \\implies x = ${x}^\\circ` },
            ...(askMode !== 'x' ? [{ text: `Calculamos el ángulo pedido ($${askLabel}$):`, tex: `${askLabel} = ${ans}^\\circ` }] : []),
          ],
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
          steps: [
            { text: `Como $CM \\perp AC$ y $m\\angle ACB = ${beta}^\\circ$, el ángulo $\\angle BCM$ mide $90^\\circ - ${beta}^\\circ = ${90 - beta}^\\circ$.` },
            { text: `En el triángulo isósceles $BMC$ ($BM = MC$), los ángulos en $B$ y $C$ son iguales a $${90 - beta}^\\circ$:`, tex: `x = 180^\\circ - 2(${90 - beta}^\\circ) = ${x}^\\circ` },
          ],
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
          steps: [
            { text: 'La suma de dos ángulos exteriores en $M$ y $P$ equivale a $180^\\circ + Q$:', tex: `4\\alpha + 4\\beta = 180^\\circ + ${Q}^\\circ = ${180 + Q}^\\circ \\implies \\alpha + \\beta = ${45 + k}^\\circ` },
            { text: 'En el triángulo $MRP$, despejamos $x$:', tex: `x = 180^\\circ - (\\alpha + \\beta) = 180^\\circ - ${45 + k}^\\circ = ${x}^\\circ` },
          ],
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
            steps: [
              { text: 'El ángulo agudo formado por las bisectrices exteriores en el punto de encuentro $E$ mide:', tex: `m\\angle AEC = 90^\\circ - \\frac{${B}^\\circ}{2} = ${90 - B / 2}^\\circ` },
              { text: 'En $\\triangle PRE$, la suma de ángulos interiores es $180^\\circ$:', tex: `\\alpha + ${phi}^\\circ = 90^\\circ + \\frac{${B}^\\circ}{2} = ${90 + B / 2}^\\circ \\implies \\alpha = ${alpha}^\\circ` },
            ],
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
          steps: [
            { text: 'La suma de los ángulos en $P$ y $R$ cumple:', tex: `${p}x + ${q}x = 90^\\circ + \\frac{${safeB}^\\circ}{2} = ${safeTotal}^\\circ` },
            { text: 'Despejamos $x$:', tex: `${sum}x = ${safeTotal}^\\circ \\implies x = ${safeX}^\\circ` },
          ],
          hint: `(${p}+${q})x = 90° + ${safeB}°/2 = ${safeTotal}° → x = ${safeX}°.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_cong_base_media_notable',
      topic: 'Triángulos',
      levels: ['intermedio', 'avanzado'],
      targets: ['main'],
      title: 'Base media y triángulo rectángulo notable',
      graphKey: 'triangulo_oblicuo',
      unit: 'cm',
      tex: 'QM = \\frac{AC}{2}',
      build({ level }) {
        const cfg = pickOne([
          { p: 37, c: 53, kMult: 6, qmMult: 3, pqMult: 4, rad: 1 },
          { p: 53, c: 37, kMult: 8, qmMult: 4, pqMult: 3, rad: 1 },
          { p: 30, c: 60, kMult: 4, qmMult: 2, pqMult: 2, rad: 3 },
          { p: 60, c: 30, kMult: 12, qmMult: 6, pqMult: 2, rad: 3 },
        ]);
        const k = randInt(1, 4);
        const L = cfg.kMult * k;
        const qm = cfg.qmMult * k;
        const pqCoef = cfg.pqMult * k;
        const pqTex = cfg.rad === 1 ? String(pqCoef) : `${pqCoef}\\sqrt{3}`;
        const pqRaw = cfg.rad === 1 ? String(pqCoef) : `${pqCoef}√3`;
        const pqNum = cfg.rad === 1 ? pqCoef : pqCoef * Math.sqrt(3);
        const opt = buildSmartOptions({
          correctTex: pqTex,
          correctRaw: pqRaw,
          correctNum: pqNum,
          distractors: [
            { tex: String(L / 2), raw: String(L / 2), num: L / 2 },
            { tex: String(2 * qm), raw: String(2 * qm), num: 2 * qm },
            { tex: String(L), raw: String(L), num: L },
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
          steps: [
            { text: `Trazamos por $Q$ la paralela $QM$ a $AC$ ($M$ punto medio de $BC$): $QM = \\frac{${L}}{2} = ${qm}\\text{ cm}$ y $m\\angle QMB = ${cfg.c}^\\circ$.` },
            { text: `Como $m\\angle P + m\\angle QMB = ${cfg.p}^\\circ + ${cfg.c}^\\circ = 90^\\circ$, el triángulo $PQM$ es rectángulo en $Q$.` },
            { text: `Por triángulo notable de $${cfg.p}^\\circ$ y $${cfg.c}^\\circ$ con cateto $QM = ${qm}\\text{ cm}$:`, tex: `PQ = ${pqTex}\\text{ cm}` },
          ],
          hint: `QM = ${L}/2 = ${qm} cm y ∠PQM = 90° → PQ = ${pqRaw} cm.`,
          ...opt,
        };
      },
    },

    // 3. Polígonos y Cuadriláteros (3 plantillas con gráfico)
    {
      tplId: 'pucp_graf_cuad_rect_romboide',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['intermedio', 'avanzado'],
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
          steps: [
            { text: `Por simetría de diagonales en el rectángulo, $BD = AC = ${ac}\\text{ cm}$ y $m\\angle BDA = ${theta}^\\circ$.` },
            { text: `Como $BE \\parallel CF$ y $m\\angle EFC = ${90 - theta}^\\circ$, el ángulo entre $BE$ (de longitud $CF = ${cf}\\text{ cm}$) y $BD$ resulta $90^\\circ$.` },
            { text: 'Aplicamos Pitágoras en el triángulo rectángulo $EBD$:', tex: `ED = \\sqrt{${cf}^2 + ${ac}^2} = ${ed}\\text{ cm}` },
          ],
          hint: `∠EBD = 90°, BE = CF = ${cf} cm, BD = AC = ${ac} cm → ED = ${ed} cm.`,
          ...opt,
        };
      },
    },

    {
      tplId: 'pucp_graf_cuad_trapecio_rect_pm',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['intermedio', 'avanzado'],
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
          steps: [
            { text: `Por ser $M$ punto medio del lado oblicuo $CD$, el segmento $MH$ proyecta la semialtura y forma con $BM$ un triángulo rectángulo notable de $${x}^\\circ$.` },
            { text: `De la razón dada entre $MH$ y $BM = ${bm}\\text{ cm}$, identificamos el ángulo pedido:`, tex: `x = m\\angle CBM = ${x}^\\circ` },
          ],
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
            steps: [
              { text: `Como $BC \\parallel AD$, se tiene $AD = BC = ${be} + ${ec} = ${ad}\\text{ cm}$.` },
              { text: 'Por semejanza $\\triangle BOE \\sim \\triangle DOA$:', tex: `\\frac{BO}{OD} = \\frac{BE}{AD} = ${texAns}` },
            ],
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
          steps: [
            { text: 'Por semejanza entre los triángulos formados con los lados paralelos ($BC \\parallel AD$ y $AB \\parallel DG$):', tex: `AP^2 = PF \\cdot PG \\implies ${ap}^2 = ${pf} \\cdot PG \\implies PG = ${pg}\\text{ cm}` },
            { text: 'Restamos $PF$ para obtener $FG$:', tex: `FG = PG - PF = ${pg} - ${pf} = ${fg}\\text{ cm}` },
          ],
          hint: `AP² = PF·PG → PG = ${ap}²/${pf} = ${pg} → FG = ${pg} − ${pf} = ${fg} cm.`,
          ...opt,
        };
      },
    },

    // 4. Circunferencia (3 plantillas con gráfico)
    {
      tplId: 'pucp_graf_circ_tangentes_perp',
      topic: 'Circunferencia',
      levels: ['intermedio', 'avanzado'],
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
          steps: [
            { text: `Como $PA = PB$, el triángulo $PAB$ es isósceles con $m\\angle PAB = m\\angle PBA = 45^\\circ + ${beta}^\\circ = ${45 + beta}^\\circ$.` },
            { text: 'Por suma de ángulos interiores en $\\triangle PAB$:', tex: `x = 180^\\circ - 2(${45 + beta}^\\circ) = 90^\\circ - 2(${beta}^\\circ) = ${x}^\\circ` },
          ],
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
            steps: [
              { text: 'Por tangentes iguales desde cada vértice, la suma de los lados alternos es igual:', tex: `${a === 1 ? 'x' : a + 'x'} + ${b === 1 ? 'x' : b + 'x'} + ${c === 1 ? 'x' : c + 'x'} = ${l2} + ${l4} + ${safeL6}` },
              { text: 'Reducimos y despejamos $x$:', tex: `${a + b + c}x = ${l2 + l4 + safeL6} \\implies x = ${safeX}\\text{ cm}` },
            ],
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
          steps: [
            { text: 'En la semicircunferencia, los arcos laterales suman $180^\\circ - ' + alpha + '^\\circ = ' + (180 - alpha) + '^\\circ$.' },
            { text: 'El ángulo inscrito/interior formado por las cuerdas cruzadas equivale a la semisuma de dichos arcos:', tex: `x = \\frac{180^\\circ - ${alpha}^\\circ}{2} = ${x}^\\circ` },
          ],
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
            answerRaw: rawAns,
            steps: [
              { text: 'Por el teorema de las cuerdas en la intersección $C$, hallamos $CD$:', tex: `BC \\cdot CD = TC \\cdot CQ \\implies ${bc} \\cdot CD = ${tc} \\cdot ${cq} \\implies CD = ${cd}\\text{ cm}` },
              { text: `Calculamos el segmento secante total $AD = ${ab} + ${bc} + ${cd} = ${ad}\\text{ cm}$ y aplicamos potencia en $A$:`, tex: `AT^2 = AB \\cdot AD = ${ab} \\cdot ${ad} = ${sq} \\implies AT = ${sim.tex}\\text{ cm}` },
            ],
            hint: `CD = (${tc}·${cq})/${bc} = ${cd} → AT = √(${ab}·${ad}) = ${rawAns} cm.`,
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
          steps: [
            { text: 'Por ángulo exterior, expresamos el arco intermedio $\\widehat{CD}$:', tex: `m\\widehat{CD} = ${arcMin}^\\circ + 2x` },
            { text: 'Aplicamos el ángulo exterior con el arco mayor:', tex: `${k === 1 ? 'x' : k + 'x'} = \\frac{${arcMax}^\\circ - (${arcMin}^\\circ + 2x)}{2} \\implies ${2 * k + 2}x = ${arcMax - arcMin}^\\circ \\implies x = ${x}^\\circ` },
          ],
          hint: `m(CD) = ${arcMin}° + 2x → ${2 * k + 2}x = ${arcMax - arcMin}° → x = ${x}°.`,
          ...opt,
        };
      },
    },

    // 5. Áreas de Regiones Planas (2 plantillas con múltiples variantes gráficas)
    {
      tplId: 'pucp_graf_area_eq_rombo',
      topic: 'Áreas de Regiones Planas',
      levels: ['intermedio', 'avanzado'],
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
            steps: [
              { text: `El área del rombo de lado $L = ${2 * R}\\text{ cm}$ y ángulo $60^\\circ$ es:`, tex: `A_{\\text{rombo}} = (${2 * R})^2\\sin 60^\\circ = ${2 * r2}\\sqrt{3}\\text{ cm}^2` },
              { text: 'Los cuatro sectores suman $2(60^\\circ) + 2(120^\\circ) = 360^\\circ$, formando un círculo completo de radio $R = ' + R + '$:', tex: `A_{\\text{sectores}} = \\pi(${R})^2 = ${r2}\\pi\\text{ cm}^2` },
              { text: 'Restamos para hallar el área sombreada:', tex: `S = ${2 * r2}\\sqrt{3} - ${r2}\\pi = ${ansTex}\\text{ cm}^2` },
            ],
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
            steps: [
              { text: `El triángulo equilátero que une los centros tiene lado $2r = ${2 * r}\\text{ cm}$ y área $${r * r}\\sqrt{3}\\text{ cm}^2$.` },
              { text: `Los $3$ sectores de $60^\\circ$ suman un semicírculo de área $${coef}\\pi\\text{ cm}^2$.` },
              { text: 'Restamos ambas áreas:', tex: `S = ${r * r}\\sqrt{3} - ${coef}\\pi = ${ansTex}\\text{ cm}^2` },
            ],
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
          steps: [
            { text: `El área del triángulo equilátero de lado $${2 * r}\\text{ cm}$ es $${r2}\\sqrt{3}\\text{ cm}^2$.` },
            { text: `El área del sector circular de $60^\\circ$ y radio $${r}\\text{ cm}$ es $\\frac{\\pi(${r})^2}{6} = ${piCoef}\\pi\\text{ cm}^2$.` },
            { text: 'Restamos para hallar el área pedida:', tex: `S = ${r2}\\sqrt{3} - ${piCoef}\\pi = ${ansTex}\\text{ cm}^2` },
          ],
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
            steps: [
              { text: 'Dividiendo $\\triangle ABC$ por la ceviana desde $B$ al centro del semicírculo, el radio $r$ es la altura de ambos subtriángulos:' , tex: `S = \\frac{AB\\cdot r}{2} + \\frac{BC\\cdot r}{2} \\implies r = \\frac{2S}{AB + BC} = ${formatFrac(num, den)}\\text{ cm}` },
              { text: 'Calculamos el área del semicírculo:', tex: `A_{\\text{semi}} = \\frac{\\pi r^2}{2} = ${texAns}\\text{ cm}^2` },
            ],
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
            steps: [
              { text: 'La bisectriz de $60^\\circ$ forma un triángulo rectángulo con $\\sin 30^\\circ = \\frac{r}{R - r}$:', tex: `r = \\frac{${R}}{3} = ${r}\\text{ cm}` },
              { text: 'Calculamos el área del círculo:', tex: `A = \\pi(${r})^2 = ${ansTex}\\text{ cm}^2` },
            ],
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
          steps: [
            { text: `El cuadrante tiene radio $${2 * r}\\text{ cm}$ y el semicírculo tiene radio $r = ${r}\\text{ cm}$.` },
            { text: 'Por corte de la tangente horizontal a distancia $r$, el ángulo central en el cuadrante es $60^\\circ$ y se resta un triángulo equilátero/rectángulo de área $\\frac{r^2\\sqrt{3}}{2}$:' , tex: `S = \\frac{2\\pi(${r})^2}{3} - \\frac{(${r})^2\\sqrt{3}}{2} = ${ansTex}\\text{ cm}^2` },
          ],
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
              steps: [
                { text: 'Cada lado del triángulo $TOP$ une dos centros de caras adyacentes y mide $\\frac{a\\sqrt{2}}{2}$, por lo que es equilátero:' , tex: `S_{TOP} = \\frac{(a\\sqrt{2}/2)^2\\sqrt{3}}{4} = \\frac{a^2\\sqrt{3}}{8}` },
                { text: `Igualamos con $${sTex}\\text{ cm}^2$ para hallar la arista $a$:` , tex: `\\frac{a^2}{8} = ${coef} \\implies a = ${a}\\text{ cm}` },
                { text: 'Calculamos el volumen del cubo:', tex: `V = ${a}^3 = ${vol}\\text{ cm}^3` },
              ],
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
            steps: [
              { text: 'Cada lado del triángulo es la diagonal de una cara cuadrada del cubo:', tex: `L = a\\sqrt{2} = ${a}\\sqrt{2}\\text{ cm}` },
              { text: 'Como los tres lados son iguales, el triángulo es equilátero y su área es:', tex: `S = \\frac{L^2\\sqrt{3}}{4} = \\frac{(${a}\\sqrt{2})^2\\sqrt{3}}{4} = \\frac{${2 * a * a}\\sqrt{3}}{4} = ${ansTex}\\text{ cm}^2` },
            ],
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
              steps: [
                { text: 'La arista del octaedro inscrito une los centros de dos caras adyacentes del cubo:', tex: `l = \\frac{a\\sqrt{2}}{2} = ${3 * k}\\sqrt{2}\\text{ cm}` },
                { text: 'El volumen del octaedro regular en función de su arista $l$ (o de $a$) es:', tex: `V_{\\text{oct}} = \\frac{l^3\\sqrt{2}}{3} = \\frac{a^3}{6} = \\frac{${a}^3}{6} = ${vol}\\text{ cm}^3` },
              ],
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
            steps: [
              { text: 'La arista $l$ del octaedro inscrito mide la mitad de la diagonal de una cara del cubo:', tex: `l = \\frac{a\\sqrt{2}}{2} \\implies l^2 = \\frac{a^2}{2}` },
              { text: 'Sustituimos en el área total de las $8$ caras equiláteras del octaedro:', tex: `A_{\\text{oct}} = 2l^2\\sqrt{3} = 2\\left(\\frac{${a}^2}{2}\\right)\\sqrt{3} = ${ansTex}\\text{ cm}^2` },
            ],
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
            steps: [
              { text: 'Por Pitágoras en el espacio, la distancia del vértice $A$ al centro $O$ de la cara opuesta cumple:', tex: `d^2 = a^2 + \\left(\\frac{a\\sqrt{2}}{2}\\right)^2 = \\frac{3a^2}{2}` },
              { text: 'Despejamos $a^2$ y multiplicamos por $6$ para hallar el área total:', tex: `A_T = 6a^2 = 4d^2 = 4(${d})^2 = ${areaT}\\text{ cm}^2` },
            ],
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
              { tex: String(6 * a * a), raw: String(6 * a * a), num: 6 * a * a },
              { tex: String(k * k * k * 6), raw: String(k * k * k * 6), num: k * k * k * 6 },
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
            steps: [
              { text: 'Por el teorema de Pitágoras en el espacio, con catetos $a$ y la semidiagonal de la cara $\\frac{a\\sqrt{2}}{2}$:', tex: `d^2 = a^2 + \\left(\\frac{a\\sqrt{2}}{2}\\right)^2 = \\frac{3a^2}{2} \\implies d = \\frac{a\\sqrt{6}}{2}` },
              { text: `Igualamos con el dato $${dTex}\\text{ cm}$ para hallar la arista $a$:`, tex: `\\frac{a\\sqrt{6}}{2} = ${dTex} \\implies a = ${a}\\text{ cm}` },
              { text: 'Calculamos el volumen del cubo:', tex: `V = a^3 = ${a}^3 = ${vol}\\text{ cm}^3` },
            ],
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
            { tex: String(a * a * a), raw: String(a * a * a), num: a * a * a },
            { tex: String(36 * k * k), raw: String(36 * k * k), num: 36 * k * k },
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
          steps: [
            { text: 'La distancia entre el centro de una cara y un vértice opuesto cumple:', tex: `d = \\sqrt{a^2 + \\left(\\frac{a\\sqrt{2}}{2}\\right)^2} = \\frac{a\\sqrt{6}}{2}` },
            { text: 'Despejamos la arista $a$:', tex: `\\frac{a\\sqrt{6}}{2} = ${dTex} \\implies a = ${a}\\text{ cm}` },
            { text: 'Calculamos el área total de las $6$ caras:', tex: `A_T = 6a^2 = 6(${a})^2 = ${areaT}\\text{ cm}^2` },
          ],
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
            steps: [
              { text: 'La diagonal del octaedro regular une dos vértices opuestos y mide $D = a\\sqrt{2}$, descomponiendo el sólido en dos pirámides cuadrangulares de base $a^2$ y altura $\\frac{D}{2}$:' },
              { text: 'Expresamos el volumen directamente en función de $D$ ($a^2 = \\frac{D^2}{2}$):', tex: `V = 2 \\cdot \\frac{1}{3} a^2 \\left(\\frac{D}{2}\\right) = \\frac{D^3}{6}` },
              { text: 'Sustituimos $D = ' + D + '$:', tex: `V = \\frac{${D}^3}{6} = ${vol}\\text{ cm}^3` },
            ],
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
              steps: [
                { text: 'Calculamos el número total de caras $C$:', tex: `C = ${c3} + ${c4} + ${c5} = ${C}` },
                { text: 'Hallamos el número de aristas $A$ (cada arista es compartida por $2$ caras):', tex: `A = \\frac{3(${c3}) + 4(${c4}) + 5(${c5})}{2} = \\frac{${2 * A}}{2} = ${A}` },
                { text: 'Aplicamos el Teorema de Euler ($C + V = A + 2$):', tex: `V = ${A} + 2 - ${C} = ${V}` },
              ],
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
            steps: [
              { text: 'Expresamos el total de caras $C$ y aristas $A$ en términos de $x$:', tex: `C = ${c3 + c4} + x,\\quad A = \\frac{3(${c3}) + 4(${c4}) + 5x}{2} = \\frac{${3 * c3 + 4 * c4} + 5x}{2}` },
              { text: 'Reemplazamos en el Teorema de Euler ($C + V = A + 2$):', tex: `(${c3 + c4} + x) + ${V} = \\frac{${3 * c3 + 4 * c4} + 5x}{2} + 2` },
              { text: 'Multiplicamos por $2$ y despejamos $x$:', tex: `${2 * (c3 + c4 + V)} + 2x = ${3 * c3 + 4 * c4 + 4} + 5x \\implies 3x = ${3 * c5} \\implies x = ${c5}` },
            ],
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
            steps: [
              { text: 'La distancia entre los puntos medios de dos aristas opuestas es $d = \\frac{a\\sqrt{2}}{2} \\implies a = d\\sqrt{2}$.' },
              { text: 'Sustituimos $a = ' + d + '\\sqrt{2}$ en el volumen $V = \\frac{a^3\\sqrt{2}}{12}$:', tex: `V = \\frac{(${d}\\sqrt{2})^3\\sqrt{2}}{12} = \\frac{${d}^3}{3} = ${vol}\\text{ cm}^3` },
            ],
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
          steps: [
            { text: 'La menor distancia entre dos aristas opuestas (cruzadas) de un tetraedro regular de arista $a$ es:', tex: `d = \\frac{a\\sqrt{2}}{2}` },
            { text: `Igualamos con $${dTex}\\text{ cm}$ para hallar la arista $a$:`, tex: `\\frac{a\\sqrt{2}}{2} = ${dTex} \\implies a = ${a}\\text{ cm}` },
            { text: 'Calculamos el volumen del tetraedro regular:', tex: `V = \\frac{a^3\\sqrt{2}}{12} = \\frac{${a}^3\\sqrt{2}}{12} = ${ansTex}\\text{ cm}^3` },
          ],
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
            steps: [
              { text: 'Elevamos al cuadrado cada diagonal de cara:', tex: `a^2+b^2 = ${s1},\\quad b^2+c^2 = ${s2},\\quad a^2+c^2 = ${s3}` },
              { text: 'Sumamos las tres ecuaciones y dividimos entre $2$:', tex: `a^2+b^2+c^2 = \\frac{${s1}+${s2}+${s3}}{2} = ${a * a + b * b + c * c}` },
              { text: 'Restando cada ecuación obtenemos $a = ' + a + '$, $b = ' + b + '$, $c = ' + c + '$, por lo que:', tex: `V = a\\cdot b\\cdot c = ${a}\\cdot${b}\\cdot${c} = ${vol}\\text{ cm}^3` },
            ],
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
            steps: [
              { text: 'Sean las dimensiones $x - r$, $x$ y $x + r$. De la suma de las $12$ aristas:', tex: `4[(x-r) + x + (x+r)] = ${sumEdges} \\implies 12x = ${sumEdges} \\implies x = ${x}\\text{ cm}` },
              { text: 'Usamos el área total $A_T = 2(ab + bc + ac)$ para hallar la razón $r$:', tex: `2(3x^2 - r^2) = ${areaT} \\implies 3(${x})^2 - r^2 = ${areaT / 2} \\implies r = ${r}\\text{ cm}` },
              { text: `Las aristas miden $${a}$, $${b}$ y $${c}\\text{ cm}$; luego el volumen es:`, tex: `V = ${a}\\cdot${b}\\cdot${c} = ${vol}\\text{ cm}^3` },
            ],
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
              { tex: String(a * b * c), raw: String(a * b * c), num: a * b * c },
              { tex: String(areaT / 2), raw: String(areaT / 2), num: areaT / 2 },
              { tex: String(D * D), raw: String(D * D), num: D * D },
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
            steps: [
              { text: `Expresamos las aristas como $${p}k$, $${q}k$ y $${r}k$ y aplicamos la fórmula de la diagonal:`, tex: `(${p}k)^2 + (${q}k)^2 + (${r}k)^2 = ${D}^2 \\implies ${d0 * d0}k^2 = ${D * D} \\implies k = ${k}` },
              { text: `Las aristas miden $${a}\\text{ cm}$, $${b}\\text{ cm}$ y $${c}\\text{ cm}$. Calculamos el área total:`, tex: `A_T = 2(${a}\\cdot${b} + ${b}\\cdot${c} + ${a}\\cdot${c}) = ${areaT}\\text{ cm}^2` },
            ],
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
            { tex: String(2 * (a * b + b * c + a * c)), raw: String(2 * (a * b + b * c + a * c)), num: 2 * (a * b + b * c + a * c) },
            { tex: String(p * q * r), raw: String(p * q * r), num: p * q * r },
            { tex: String(vol / k), raw: String(vol / k), num: vol / k },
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
          steps: [
            { text: `Sea $k$ la constante de proporcionalidad; la diagonal cumple:`, tex: `D = k\\sqrt{${p}^2 + ${q}^2 + ${r}^2} = ${d0}k = ${D} \\implies k = ${k}` },
            { text: `Las dimensiones son $${a}\\text{ cm}$, $${b}\\text{ cm}$ y $${c}\\text{ cm}$, luego:`, tex: `V = ${a}\\cdot${b}\\cdot${c} = ${vol}\\text{ cm}^3` },
          ],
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
            steps: [
              { text: 'La base del rectángulo de desarrollo es el perímetro de la base triangular ($3a$):', tex: `3a = \\sqrt{${D}^2 - ${h}^2} = ${perim}\\text{ cm} \\implies a = ${a}\\text{ cm}` },
              { text: 'Calculamos el volumen del prisma multiplicando el área del triángulo equilátero por la altura $h$:', tex: `V = \\frac{${a}^2\\sqrt{3}}{4}\\cdot ${h} = ${ansTex}\\text{ cm}^3` },
            ],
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
            steps: [
              { text: 'Hallamos el perímetro de la base hexagonal ($6a$) mediante Pitágoras:', tex: `6a = \\sqrt{${D}^2 - ${h}^2} = ${perim}\\text{ cm} \\implies a = ${a}\\text{ cm}` },
              { text: 'Calculamos el volumen del prisma hexagonal regular:', tex: `V = \\frac{3(${a})^2\\sqrt{3}}{2}\\cdot ${h} = ${ansTex}\\text{ cm}^3` },
            ],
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
          steps: [
            { text: 'Convertimos el volumen de agua a $\\text{cm}^3$ ($1\\text{ L} = 1000\\text{ cm}^3$):', tex: `V_{\\text{agua}} = ${litros} \\times 1000 = ${litros * 1000}\\text{ cm}^3` },
            { text: 'Hallamos la altura que alcanza el agua dentro del acuario:', tex: `h_{\\text{agua}} = \\frac{${litros * 1000}}{${a}\\cdot${b}} = ${hW}\\text{ cm}` },
            { text: 'Restamos de la altura total para obtener la distancia al borde:', tex: `h_{\\text{libre}} = ${H} - ${hW} = ${freeH}\\text{ cm}` },
          ],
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
              steps: [
                { text: 'La semidiagonal de la base cuadrada es $\\frac{a\\sqrt{2}}{2}$ y la arista lateral mide $a$. Por Pitágoras, la altura es:', tex: `h = \\sqrt{a^2 - \\left(\\frac{a\\sqrt{2}}{2}\\right)^2} = \\frac{a\\sqrt{2}}{2} = ${3 * k}\\sqrt{2}\\text{ cm}` },
                { text: 'Calculamos el volumen de la pirámide:', tex: `V = \\frac{1}{3} a^2 h = \\frac{${a}^2 \\cdot ${3 * k}\\sqrt{2}}{3} = ${ansTex}\\text{ cm}^3` },
              ],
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
            steps: [
              { text: 'El área de la base cuadrada es $A_B = a^2 = ' + a2 + '\\text{ cm}^2$.' },
              { text: 'Las $4$ caras laterales son triángulos equiláteros de lado $a$:', tex: `A_L = 4\\cdot\\frac{a^2\\sqrt{3}}{4} = ${a2}\\sqrt{3}\\text{ cm}^2` },
              { text: 'Sumamos base y área lateral:', tex: `A_T = ${a2} + ${a2}\\sqrt{3} = ${ansTex}\\text{ cm}^2` },
            ],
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
            steps: [
              { text: 'Calculamos el volumen inicial del ortoedro:', tex: `V_{\\text{ort}} = ${a}\\cdot${b}\\cdot${h} = ${vTotal}\\text{ cm}^3` },
              { text: 'La pirámide inscrita con igual base y altura tiene un tercio del volumen:', tex: `V_{\\text{pir}} = \\frac{${vTotal}}{3} = ${vPir}\\text{ cm}^3` },
              ...(askPir ? [] : [{ text: 'El volumen restante es:', tex: `V_{\\text{rest}} = ${vTotal} - ${vPir} = ${vRest}\\text{ cm}^3` }]),
            ],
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
          steps: [
            { text: 'Despejamos la altura $h$ a partir del volumen:', tex: `\\frac{${a}^2\\cdot h}{3} = ${vol} \\implies h = ${h}\\text{ cm}` },
            { text: 'Calculamos la apotema de la pirámide ($ap$) con la mitad de la arista básica ($a/2 = ' + a / 2 + '$):', tex: `ap = \\sqrt{${h}^2 + ${a / 2}^2} = ${ap}\\text{ cm}` },
            { text: askTot ? 'Calculamos el área total ($A_T = a^2 + 2a\\cdot ap$):' : 'Calculamos el área lateral ($A_L = 2a\\cdot ap$):', tex: askTot ? `A_T = ${a}^2 + 2(${a})(${ap}) = ${aTot}\\text{ cm}^2` : `A_L = 2(${a})(${ap}) = ${aLat}\\text{ cm}^2` },
          ],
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
            steps: [
              { text: 'Calculamos la proyección horizontal entre las aristas básicas:', tex: `d = \\frac{${a} - ${a2}}{2} = ${da}\\text{ cm}` },
              { text: 'Hallamos la apotema del tronco por Pitágoras:', tex: `ap = \\sqrt{${h0}^2 + ${da}^2} = ${ap0}\\text{ cm}` },
              { text: 'Calculamos el área lateral ($4$ trapecios isósceles):', tex: `A_L = 2(${a} + ${a2})(${ap0}) = ${aLat}\\text{ cm}^2` },
            ],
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
            steps: [
              { text: 'Aplicamos la fórmula del volumen del tronco de cono:', tex: `V = \\frac{\\pi\\cdot ${h}}{3}\\left(${R}^2 + ${r}^2 + ${R}\\cdot${r}\\right)` },
              { text: 'Operamos y simplificamos:', tex: `V = ${h / 3}\\pi(${R * R + r * r + R * r}) = ${ansTex}\\text{ cm}^3` },
            ],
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
            steps: [
              { text: 'Las alturas desde el vértice están en razón $1:2:3$, por lo que los volúmenes acumulados están en razón $1^3:2^3:3^3 = 1:8:27$.' },
              { text: 'Los tres sólidos resultantes tienen volúmenes proporcionales a $1$, $8-1=7$ y $27-8=19$:' },
              { text: `Como $27k = ${vTotal} \\implies k = ${c}$, el volumen pedido es:`, tex: askBot ? `V_{\\text{inf}} = 19(${c}) = ${vBot}\\text{ cm}^3` : `V_{\\text{med}} = 7(${c}) = ${vMid}\\text{ cm}^3` },
            ],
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
          steps: [
            { text: `La razón entre la altura del cono superior y la altura total es $k = \\frac{${m}}{${m} + ${n}} = \\frac{${m}}{${m + n}}$.` },
            { text: 'Por semejanza de sólidos, el volumen del cono superior es:', tex: `V_{\\text{sup}} = \\left(\\frac{${m}}{${m + n}}\\right)^3 \\cdot ${vTotal} = \\frac{${topCube}}{${totCube}}\\cdot ${vTotal} = ${vTop}\\text{ cm}^3` },
            { text: 'Restamos del volumen total para hallar el tronco:', tex: `V_{\\text{tronco}} = ${vTotal} - ${vTop} = ${vTronco}\\text{ cm}^3` },
          ],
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
            steps: [
              { text: 'En cada vuelta completa, el rodillo cubre su área lateral:', tex: `A_{\\text{vuelta}} = 2\\pi r L = 2\\pi(${r})(${L}) = ${2 * r * L}\\pi\\text{ cm}^2` },
              { text: `Multiplicamos por las $${numTurns}$ vueltas:`, tex: `A_{\\text{total}} = ${numTurns}\\cdot ${2 * r * L}\\pi = ${ansTex}\\text{ cm}^2` },
            ],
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
          steps: [
            { text: 'El volumen de agua desplazado iguala al volumen total de las $' + n + '$ esferas:', tex: `\\pi(${R})^2(${dh}) = ${n}\\cdot\\frac{4}{3}\\pi r^3` },
            { text: 'Simplificamos $\\pi$ y despejamos $r^3$:', tex: `r^3 = \\frac{3\\cdot ${R * R}\\cdot ${dh}}{4\\cdot ${n}} = ${r * r * r} \\implies r = ${r}\\text{ cm}` },
            ...(askDiam ? [{ text: 'El diámetro de cada esfera es el doble del radio:', tex: `d = 2(${r}) = ${2 * r}\\text{ cm}` }] : []),
          ],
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
            steps: [
              { text: 'Igualamos los volúmenes obtenidos tras cada incremento:', tex: `\\pi(R + ${d})^2(${h0}) = \\pi R^2(${h0} + ${d})` },
              { text: 'Simplificamos $\\pi$, desarrollamos y dividimos entre $' + d + '$:', tex: `R^2 - ${2 * h0}R - ${d * h0} = 0` },
              { text: 'Factorizamos la ecuación cuadrática (tomando la raíz positiva):', tex: `(R - ${R})(R + ${R - 2 * h0 === 0 ? 1 : (d * h0) / R}) = 0 \\implies R = ${R}\\text{ cm}` },
            ],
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
          steps: [
            { text: 'De la condición armónica despejamos $rh$ en función de $r + h$:', tex: `\\frac{r + h}{rh} = \\frac{1}{${k}} \\implies rh = ${k}(r + h)` },
            { text: 'Relacionamos el área total $S = 2\\pi r(r + h)$ con el volumen $V = \\pi r^2 h$:', tex: `V = \\pi r(rh) = \\pi r\\cdot ${k}(r+h) = \\frac{S\\cdot ${k}}{2}` },
            { text: 'Reemplazamos $S = ' + sCoef + '\\pi$:', tex: `V = \\frac{${sCoef}\\pi \\cdot ${k}}{2} = ${ansTex}\\text{ cm}^3` },
          ],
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
            steps: [
              { text: 'En la base circular de radio $R$, el inradio del triángulo equilátero inscrito mide la mitad del circunradio:', tex: `r_{\\text{cil}} = \\frac{R}{2}` },
              { text: 'Por semejanza de triángulos en la sección axial del cono, la altura del cilindro es $h_{\\text{cil}} = \\frac{H}{2}$.' },
              { text: 'Calculamos la razón de volúmenes:', tex: `V_{\\text{cil}} = \\pi\\left(\\frac{R}{2}\\right)^2\\left(\\frac{H}{2}\\right) = \\frac{1}{8}\\pi R^2 H = \\frac{3}{8}V_{\\text{cono}} = \\frac{3}{8}(${vCono}\\pi) = ${vCil}\\pi\\text{ cm}^3` },
            ],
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
              steps: [
                { text: 'Igualamos la longitud del arco del sector con el perímetro de la base del cono:', tex: `r = \\frac{${spec.theta}^\\circ}{360^\\circ}\\cdot ${g} = ${r}\\text{ cm}` },
                { text: 'Con la generatriz $g = ' + g + '$ y el radio $r = ' + r + '$, hallamos la altura $h$:', tex: `h = \\sqrt{${g}^2 - ${r}^2} = ${h}\\text{ cm}` },
                { text: 'Calculamos el volumen del cono:', tex: `V = \\frac{\\pi(${r})^2(${h})}{3} = ${ansTex}\\text{ cm}^3` },
              ],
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
            steps: [
              { text: 'Calculamos el radio de la base del cono:', tex: `r = \\frac{${spec.theta}^\\circ}{360^\\circ}\\cdot ${g} = ${r}\\text{ cm}` },
              { text: 'Sumamos el área lateral ($\\pi rg$) y el área de la base ($\\pi r^2$):', tex: `A_T = \\pi(${r})(${r} + ${g}) = ${ansTex}\\text{ cm}^2` },
            ],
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
          steps: [
            { text: 'Al ser un semicírculo ($180^\\circ$), el radio de la base es la mitad de la generatriz $g = ' + g + '$:', tex: `r = \\frac{180^\\circ}{360^\\circ}\\cdot ${g} = ${r}\\text{ cm}` },
            { text: 'Calculamos el área total ($A_T = \\pi r(r + g)$):', tex: `A_T = \\pi(${r})(${r} + ${g}) = ${ansTex}\\text{ cm}^2` },
          ],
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
            steps: [
              { text: `De las áreas de las secciones, sus radios son $r_1 = ${r1}\\text{ cm}$ y $r_2 = ${r2}\\text{ cm}$.` },
              { text: 'Si $x$ es la distancia del centro al plano más cercano:', tex: `x^2 + ${r1}^2 = (x + ${d})^2 + ${r2}^2 \\implies 2(${d})x = ${a1} - ${a2} - ${d * d} \\implies x = ${x}\\text{ cm}` },
              { text: 'Hallamos $R^2$ y el área de la esfera:', tex: `R^2 = ${x}^2 + ${r1}^2 = ${R * R} \\implies A = 4\\pi R^2 = ${areaSup}\\pi\\text{ cm}^2` },
            ],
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
            steps: [
              { text: 'Igualamos el volumen de la cuña esférica con el de las $' + N + '$ canicas de radio $r$:', tex: `\\frac{${theta}^\\circ}{360^\\circ}\\cdot\\frac{4}{3}\\pi(${R})^3 = ${N}\\cdot\\frac{4}{3}\\pi r^3` },
              { text: 'Despejamos $r$:', tex: `r^3 = \\frac{${theta}\\cdot ${R * R * R}}{360\\cdot ${N}} = ${r * r * r} \\implies r = ${r}\\text{ cm}` },
              { text: 'Calculamos el área superficial de una canica:', tex: `A = 4\\pi(${r})^2 = ${areaCanica}\\pi\\text{ cm}^2` },
            ],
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
            { tex: String(r + 2), raw: String(r + 2), num: r + 2 },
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
          steps: [
            { text: 'Conservando el volumen total del metal:', tex: `\\frac{${theta}^\\circ}{360^\\circ}\\cdot\\frac{4}{3}\\pi(${R})^3 = ${N}\\cdot\\frac{4}{3}\\pi r^3` },
            { text: 'Simplificamos $\\frac{4}{3}\\pi$ y extraemos la raíz cúbica:', tex: `r^3 = \\frac{${theta}\\cdot ${R * R * R}}{360\\cdot ${N}} = ${r * r * r} \\implies r = ${r}\\text{ cm}` },
          ],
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
          steps: [
            { text: 'Sea $M\'$ el punto medio de $BC$. Como $\\triangle ABC$ es rectángulo en $A$, la mediana relativa a la hipotenusa mide $AM\' = \\frac{L}{2}$ y la altura del prisma es $MM\' = L$.' },
            { text: 'Por Pitágoras en $\\triangle AM\'M$:', tex: `AM = \\sqrt{\\left(\\frac{L}{2}\\right)^2 + L^2} = \\frac{L\\sqrt{5}}{2} = ${amTex} \\implies L = ${L}\\text{ cm}` },
            { text: `En $\\triangle ABC$ hallamos $${otroName} = \\sqrt{${L}^2 - ${catDado}^2} = ${catOtro}\\text{ cm}$ y calculamos el volumen:`, tex: `V = \\frac{${catDado}\\cdot${catOtro}}{2}\\cdot ${L} = ${vol}\\text{ cm}^3` },
          ],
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
          steps: [
            { text: `La apotema de la pirámide mide $ap = ${m} + ${n} = ${ap}\\text{ cm}$. Por relaciones métricas en el triángulo rectángulo $VOH$ ($OH = \\frac{a}{2}$):`, tex: `\\left(\\frac{a}{2}\\right)^2 = ${n}(${m} + ${n}) = ${halfA * halfA} \\implies \\frac{a}{2} = ${halfA}\\text{ cm} \\implies a = ${a}\\text{ cm}` },
            { text: 'Calculamos el área lateral ($4$ caras triangulares):', tex: `A_L = 2a\\cdot ap = 2(${a})(${ap}) = ${aLat}\\text{ cm}^2` },
          ],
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
            steps: [
              { text: 'La base equilátera inscrita tiene lado $l = R\\sqrt{3}$ y área $A_B = \\frac{3R^2\\sqrt{3}}{4}$, mientras la altura es $h = R$:' , tex: `V = \\frac{1}{3}\\left(\\frac{3R^2\\sqrt{3}}{4}\\right)R = \\frac{R^3\\sqrt{3}}{4}` },
              { text: `Igualamos con $${volTex}\\text{ cm}^3$ y despejamos $R$:`, tex: `\\frac{R^3}{4} = ${coef} \\implies R^3 = ${R * R * R} \\implies R = ${R}\\text{ cm}` },
            ],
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
          steps: [
            { text: `El lado del triángulo equilátero inscrito en la circunferencia de radio $R = ${R}\\text{ cm}$ es $l = R\\sqrt{3}$ y su área es $A_B = \\frac{3R^2\\sqrt{3}}{4}$.` },
            { text: `La altura de la pirámide coincide con el radio de la semiesfera ($h = ${R}\\text{ cm}$):`, tex: `V = \\frac{1}{3}\\left(\\frac{3(${R})^2\\sqrt{3}}{4}\\right)(${R}) = ${ansTex}\\text{ cm}^3` },
          ],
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
            steps: [
              { text: 'Por ángulos entre rectas paralelas, la suma de los ángulos orientados hacia el este iguala a la de los orientados hacia el oeste:', tex: `${p}x + ${q}x = ${r === 1 ? 'x' : r + 'x'} + ${theta}^\\circ` },
              { text: 'Despejamos $x$:', tex: `${p + q - r}x = ${theta}^\\circ \\implies x = ${x}^\\circ` },
              ...(askObtuse ? [{ text: 'Calculamos el ángulo suplementario pedido:', tex: `180^\\circ - ${r}(${x}^\\circ) = ${targetAngle}^\\circ` }] : []),
            ],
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
          steps: [
            { text: 'La distancia entre los puntos medios $M$ y $N$ suma la mitad de los tramos extremos más el tramo central $BC$:', tex: `MN = \\frac{AB}{2} + BC + \\frac{CD}{2} = \\frac{AD + BC}{2}` },
            {
              text: askAd ? 'Despejamos la distancia total $AD$:' : 'Sustituimos los datos conocidos:',
              tex: askAd ? `AD = 2(${mn}) - ${bc} = ${ad}\\text{ m}` : `MN = \\frac{${ad} + ${bc}}{2} = ${mn}\\text{ m}`,
            },
          ],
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
  };
})();
