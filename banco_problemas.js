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
      return { coef: 0, rad: 0, tex: '0', num: 0 };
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
    if (rad === 1) tex = String(coef);
    else if (coef === 1) tex = `\\sqrt{${rad}}`;
    else tex = `${coef}\\sqrt{${rad}}`;
    return { coef, rad, tex, num: Math.sqrt(val) };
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

  function buildOptions(correctVal, rawDistractors, unit) {
    const cStr = String(correctVal);
    return buildSmartOptions({
      correctTex: normalizeSymbolicToTex(cStr),
      correctRaw: cStr,
      correctNum: parseNumericExpr(cStr),
      distractors: rawDistractors,
      unit,
    });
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
    formatPi,
    formatWithUnit,
    formatTexWithUnit,
    buildSmartOptions,
    buildOptions,
    validateProblem,
  };

  // 1. Traductor compacto de datos a relaciones matemáticas (clueMode)
  function unitSuffix(unit) {
    if (!unit) return '';
    return unit === '°' ? '°' : ` ${unit}`;
  }

  function describeScalar(name, val, unit, clueMode) {
    const u = unitSuffix(unit);
    if (clueMode === 'directo') {
      return { text: `${name} mide ${val}${u}`, hint: '' };
    }
    if (clueMode === 'equivalencia' && (unit === 'm' || unit === 'cm')) {
      const pick = pickOne([0, 1, 2]);
      if (pick === 0) {
        return {
          text: `${name} equivale al lado de un cuadrado de ${val * val} ${unit}² de área`,
          hint: `Despeje: √${val * val} = ${val} ${unit}. `,
        };
      }
      if (pick === 1) {
        return {
          text: `${name} coincide con el lado de un triángulo equilátero de ${3 * val} ${unit} de perímetro`,
          hint: `Despeje: ${3 * val}/3 = ${val} ${unit}. `,
        };
      }
      return {
        text: `${name} es igual al lado de un cuadrado de ${4 * val} ${unit} de perímetro`,
        hint: `Despeje: ${4 * val}/4 = ${val} ${unit}. `,
      };
    }
    if (clueMode === 'fraccion') {
      if (val % 3 === 0) {
        const ref = (val * 4) / 3;
        return {
          text: `${name} representa el 75% de una medida de ${ref}${u}`,
          hint: `Despeje: 75% de ${ref} = ${val}${u}. `,
        };
      }
      if (val % 2 === 0) {
        const ref = (val * 5) / 2;
        return {
          text: `${name} representa los 2/5 de ${ref}${u}`,
          hint: `Despeje: (2/5)×${ref} = ${val}${u}. `,
        };
      }
    }
    const extra = pickOne([2, 3, 4]);
    return {
      text: `el doble de ${name} menos ${extra}${u} equivale a ${2 * val - extra}${u}`,
      hint: `Despeje: 2x − ${extra} = ${2 * val - extra} → ${name} = ${val}${u}. `,
    };
  }

  function describeRelation(name1, v1, name2, v2, unit, clueMode) {
    const u = unitSuffix(unit);
    if (clueMode === 'directo' || v1 === v2) {
      return { text: `${name1} mide ${v1}${u} y ${name2} mide ${v2}${u}`, hint: '' };
    }
    const hi = v1 > v2 ? { n: name1, v: v1 } : { n: name2, v: v2 };
    const lo = v1 > v2 ? { n: name2, v: v2 } : { n: name1, v: v1 };
    const sum = v1 + v2;

    if (clueMode === 'razon') {
      const g = gcd(v1, v2);
      const p = v1 / g;
      const q = v2 / g;
      return {
        text: `${name1} y ${name2} están en relación de ${p} a ${q} y juntos suman ${sum}${u}`,
        hint: `Proporción ${p}:${q}: (${p}+${q})k = ${sum} → k = ${g} (${name1} = ${v1}${u}, ${name2} = ${v2}${u}). `,
      };
    }

    if (clueMode === 'exceso') {
      const diff = hi.v - lo.v;
      const k = 2 * lo.v - hi.v;
      if (k > 0 && Math.random() < 0.45) {
        return {
          text: `${hi.n} mide el doble de ${lo.n} menos ${k}${u}, y entre ambos suman ${sum}${u}`,
          hint: `Ecuación: x + (2x − ${k}) = ${sum} → ${lo.n} = ${lo.v}${u}, ${hi.n} = ${hi.v}${u}. `,
        };
      }
      return {
        text: `${hi.n} excede a ${lo.n} en ${diff}${u} y su suma es ${sum}${u}`,
        hint: `Ecuación: x + (x + ${diff}) = ${sum} → ${lo.n} = ${lo.v}${u}, ${hi.n} = ${hi.v}${u}. `,
      };
    }

    if (clueMode === 'fraccion') {
      const g = gcd(lo.v, hi.v);
      const p = lo.v / g;
      const q = hi.v / g;
      if ((100 * lo.v) % hi.v === 0) {
        const pct = (100 * lo.v) / hi.v;
        return {
          text: `${hi.n} mide ${hi.v}${u} y ${lo.n} representa el ${pct}% de ${hi.n}`,
          hint: `Porcentaje: ${pct}% de ${hi.v} = ${lo.v}${u}. `,
        };
      }
      return {
        text: `${hi.n} mide ${hi.v}${u} y ${lo.n} equivale a los ${p}/${q} de ${hi.n}`,
        hint: `Fracción: (${p}/${q})×${hi.v} = ${lo.v}${u}. `,
      };
    }

    // equivalencia
    const eq = describeScalar(name1, v1, unit, 'equivalencia');
    return {
      text: `${eq.text}, mientras que ${name2} mide ${v2}${u}`,
      hint: eq.hint,
    };
  }

  // 2. Banco modular de contextos humanos (DECO y Académico Normal)
  const STORY_BANK = {
    personas: [
      'Una arquitecta',
      'Un carpintero',
      'Un topógrafo',
      'Una ingeniera civil',
      'Un diseñador',
      'Una paisajista',
      'Un maestro de obra',
    ],
    vias: ['una avenida recta', 'un camino recto', 'una tubería recta', 'una vereda recta'],
    terrenos: ['un jardín', 'un patio', 'una terraza', 'una losa deportiva'],
    piezas: ['un marco metálico', 'un cartel de madera', 'una estructura triangular'],
    plazas: ['una plaza', 'una glorieta', 'un parque circular'],
    talleres: ['Un taller', 'Una fábrica', 'Una empresa de envases'],
  };

  function storyText(isDeco, decoTxt, normalTxt) {
    return isDeco ? decoTxt : normalTxt;
  }

  // 4. Memoria circular anti-repetición (tplId|targetId|clueMode)
  const RECENT_LIMIT = 24;
  const recentKeys = [];

  function rememberKey(key) {
    recentKeys.push(key);
    if (recentKeys.length > RECENT_LIMIT) recentKeys.shift();
  }

  function pickFreshCombo(tpl, assignedLevel) {
    const allowedClues =
      assignedLevel === 'esencial'
        ? ['directo']
        : tpl.clueModes || ['razon', 'exceso', 'fraccion', 'equivalencia'];
    const targets = tpl.targets || ['main'];
    const all = [];
    for (const targetId of targets) {
      for (const clueMode of allowedClues) {
        all.push({ targetId, clueMode, key: `${tpl.tplId}|${targetId}|${clueMode}` });
      }
    }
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
              { tex: formatFrac(z, num), raw: `${z}/${num}`, num: z / num },
              { tex: formatFrac(Math.abs(p - q) || 1, z), raw: `${Math.abs(p - q) || 1}/${z}`, num: (Math.abs(p - q) || 1) / z },
              { tex: formatFrac(num + 1, z), raw: `${num + 1}/${z}`, num: (num + 1) / z },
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

        const x = randInt(8, 22);
        const p = randInt(2, 4);
        const q = randInt(2, 5);
        const r = randInt(1, p + q - 1);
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
            prompt: `En un triángulo rectángulo $ABC$ (recto en $B$), se ubican los puntos $M$ y $N$ sobre la hipotenusa $AC$ (en el orden $A, M, N, C$) de modo que $m\\angle MBN = 45^\\circ$. Si $AM = ${am}\\text{ cm}$ y $NC = ${nc}\\text{ cm}$, calcula $MN$.`,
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
      build({ targetId }) {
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
              { tex: formatFrac(B * h, den), raw: `${(B * h) / gcd(B * h, den)}/${den / gcd(B * h, den)}`, num: (B * h) / den },
              { tex: formatFrac(num, B + b), raw: `${num / gcd(num, B + b)}/${(B + b) / gcd(num, B + b)}`, num: num / (B + b) },
              { tex: formatFrac(B * h, B + b), raw: `${(B * h) / gcd(B * h, B + b)}/${(B + b) / gcd(B * h, B + b)}`, num: (B * h) / (B + b) },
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
              { tex: formatFrac(ac, num), raw: `${ac / g}/${num / g}`, num: ac / num },
              { tex: formatFrac(ab, bc), raw: `${ab / gcd(ab, bc)}/${bc / gcd(ab, bc)}`, num: ab / bc },
              { tex: formatFrac(num + ac, ac), raw: `${(num + ac) / gcd(num + ac, ac)}/${ac / gcd(num + ac, ac)}`, num: (num + ac) / ac },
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
          const ad = bc + randInt(4, 14);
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
              { tex: formatFrac(num, h), raw: `${num / gcd(num, h)}/${h / gcd(num, h)}`, num: num / h },
              { tex: formatFrac(d * d - h * h, den), raw: `${(d * d - h * h) / gcd(d * d - h * h, den)}/${den / gcd(d * d - h * h, den)}`, num: (d * d - h * h) / den },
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
            { tex: sim.tex, raw: sim.rad === 1 ? String(sim.coef) : `${sim.coef}√${sim.rad}`, num: sim.num },
            { tex: formatFrac(B + b, 4), raw: `${B + b}/4`, num: (B + b) / 4 },
            { tex: formatFrac(B - b, 2), raw: `${B - b}/2`, num: (B - b) / 2 },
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
      build({ targetId }) {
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
              { tex: simplifySqrt(pa * ab).tex, raw: `√${pa * ab}`, num: Math.sqrt(pa * ab) },
              { tex: formatFrac(pa + pb, 2), raw: `${pa + pb}/2`, num: (pa + pb) / 2 },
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
            { tex: formatFrac(a, 2), raw: `${a / gcd(a, 2)}/${2 / gcd(a, 2)}`, num: a / 2 },
            { tex: formatFrac(3 * a, 4), raw: `${(3 * a) / gcd(3 * a, 4)}/${4 / gcd(3 * a, 4)}`, num: (3 * a) / 4 },
            { tex: formatFrac(3 * a, 8), raw: `${(3 * a) / gcd(3 * a, 8)}/${8 / gcd(3 * a, 8)}`, num: (3 * a) / 8 },
          ],
          unit: 'cm',
        });
        return {
          title: 'Circunferencia en un cuadrado',
          params: { r: Math.max(3, Math.round(num / 8)) },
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
            prompt: `Desde un punto exterior $P$ se trazan las secantes $PAB$ y $PDC$ a una circunferencia ($A$ entre $P$ y $B$; $D$ entre $P$ y $C$) formando un ángulo $\\angle BPC = ${alpha}^\\circ$. Si el arco $\\widehat{AD}$ mide $${cd}^\\circ$, calcula la medida del ángulo obtuso o agudo $\\theta$ formado al cortarse las cuerdas $AC$ y $BD$ (frente a los arcos $\\widehat{BC}$ y $\\widehat{AD}$).`,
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
              { tex: formatFrac(S, 2 * p), raw: `${S / gcd(S, 2 * p)}/${(2 * p) / gcd(S, 2 * p)}`, num: S / (2 * p) },
              { tex: formatFrac(2 * S, p), raw: `${(2 * S) / gcd(2 * S, p)}/${p / gcd(2 * S, p)}`, num: (2 * S) / p },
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
              { tex: formatFrac(S, 3), raw: `${S / gcd(S, 3)}/${3 / gcd(S, 3)}`, num: S / 3 },
              { tex: formatFrac(S, 2), raw: `${S / gcd(S, 2)}/${2 / gcd(S, 2)}`, num: S / 2 },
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
              { tex: simplifySqrt(rVal * ratio).tex, raw: `√${rVal * ratio}`, num: Math.sqrt(rVal * ratio) },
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
              { tex: `${coefR3}(\\sqrt{3} - \\pi)`, raw: `${coefR3}(√3 - π)`, num: coefR3 * (Math.sqrt(3) - Math.PI) },
              { tex: `${coef}(2\\sqrt{3} - 2\\pi)`, raw: `${coef}(2√3 - 2π)`, num: coef * (2 * Math.sqrt(3) - 2 * Math.PI) },
              { tex: `${coefR3}(2\\sqrt{3} - \\pi)`, raw: `${coefR3}(2√3 - π)`, num: coefR3 * (2 * Math.sqrt(3) - Math.PI) },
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
    // 15. Geometría del Espacio · Prisma cuadrangular
    {
      tplId: 'esp_prisma_tanque',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['falta', 'area_tot', 'costo_lat'],
      title: 'Prisma recto de base cuadrada',
      graphKey: 'prisma',
      unit: 'm³',
      tex: 'V = a^2 h,\\; A_T = 2a^2 + 4ah',
      build({ isDeco, targetId, clueMode }) {
        const [a, h] = pickOne([[4, 5], [6, 5], [4, 10], [5, 4], [5, 8], [6, 10]]);
        const vol = a * a * h;
        const rel = describeRelation('la arista básica', a, 'la altura', h, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `${pickOne(STORY_BANK.personas)} supervisa un tanque prismático de base cuadrada donde ${rel.text}.`,
          `En un prisma recto de base cuadrada, ${rel.text}.`
        );

        if (targetId === 'area_tot') {
          const areaT = 2 * a * a + 4 * a * h;
          const opt = buildOptions(areaT, [4 * a * h, a * a + 4 * a * h, vol], 'm²');
          return {
            title: 'Área total de un prisma recto',
            unit: 'm²',
            tex: 'A_T = 2a^2 + 4ah',
            params: { n: 4, a, h },
            prompt: `${lead} ¿Cuál es su área total exterior (incluyendo bases)?`,
            answerNum: areaT,
            answerRaw: String(areaT),
            hint: `${rel.hint}Bases: 2(${a}²) = ${2 * a * a} m². Lateral: 4(${a})(${h}) = ${4 * a * h} m². Total = ${areaT} m².`,
            ...opt,
          };
        }

        if (targetId === 'costo_lat') {
          const price = pickOne([10, 15, 20]);
          const aLat = 4 * a * h;
          const ans = aLat * price;
          const opt = buildOptions(ans, [(aLat + a * a) * price, (aLat / 2) * price, vol * price], 'S/');
          return {
            title: 'Pintado lateral de reservorio prismático',
            unit: 'S/',
            tex: 'A_L = 4ah',
            params: { n: 4, a, h },
            prompt: `${lead} Si impermeabilizar sus 4 paredes laterales cuesta S/ ${price} por m², ¿cuál es el gasto total?`,
            answerNum: ans,
            answerRaw: String(ans),
            hint: `${rel.hint}Área lateral = 4(${a})(${h}) = ${aLat} m². Costo = ${aLat}×${price} = S/ ${ans}.`,
            ...opt,
          };
        }

        const pct = pickOne([60, 75, 80]);
        const filled = (vol * pct) / 100;
        const ans = vol - filled;
        const opt = buildOptions(ans, [vol / 2, filled, vol], 'm³');
        return {
          title: 'Reservorio prismático y agua faltante',
          tex: 'V_{\\text{falta}} = a^2 h(1 - p)',
          params: { n: 4, a, h },
          prompt: `${lead} Si actualmente está lleno al ${pct}%, ¿cuántos m³ de agua faltan para completarlo?`,
          answerNum: ans,
          answerRaw: String(ans),
          hint: `${rel.hint}Volumen = ${a}²×${h} = ${vol} m³. Falta el ${100 - pct}%: ${vol}×${(100 - pct) / 100} = ${ans} m³.`,
          ...opt,
        };
      },
    },

    // 16. Geometría del Espacio · Cilindro
    {
      tplId: 'esp_cilindro_lote',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['vol_lote', 'etiqueta', 'area_tot'],
      title: 'Cilindro circular recto',
      graphKey: 'cilindro',
      unit: 'cm³',
      tex: 'V = \\pi r^2 h,\\; A_L = 2\\pi rh',
      build({ isDeco, targetId, clueMode }) {
        const r = pickOne([3, 4, 5, 6]);
        const h = pickOne([4, 5, 6, 8, 10].filter((v) => v !== r));
        const qty = pickOne([2, 3, 4, 5]);
        const rel = describeRelation('el radio', r, 'la altura', h, 'cm', clueMode);
        const lead = storyText(
          isDeco,
          `${pickOne(STORY_BANK.talleres)} produce envases cilíndricos donde ${rel.text}.`,
          `En un cilindro circular recto, ${rel.text}.`
        );

        if (targetId === 'etiqueta') {
          const k = isDeco ? qty : 1;
          const coef = k * 2 * r * h;
          const ansStr = `${coef}π`;
          const opt = buildOptions(ansStr, [`${k * r * h}π`, `${k * r * r * h}π`, `${2 * coef}π`], 'cm²');
          return {
            title: k > 1 ? 'Etiquetas para lote cilíndrico' : 'Área lateral del cilindro',
            unit: 'cm²',
            tex: 'A_L = k\\cdot 2\\pi rh',
            params: { r, h },
            prompt: `${lead} ¿Cuántos cm² exactos de etiqueta cubren la cara lateral de ${k > 1 ? `${k} envases` : 'un envase'}?`,
            answerNum: coef * Math.PI,
            answerRaw: ansStr,
            hint: `${rel.hint}1 cilindro = 2π(${r})(${h}) = ${2 * r * h}π cm²${k > 1 ? ` → ×${k} = ${ansStr} cm²` : ''}.`,
            ...opt,
          };
        }

        if (targetId === 'area_tot') {
          const coef = 2 * r * (r + h);
          const ansStr = `${coef}π`;
          const opt = buildOptions(ansStr, [`${2 * r * h}π`, `${r * (r + h)}π`, `${r * r * h}π`], 'cm²');
          return {
            title: 'Área total de un cilindro cerrado',
            unit: 'cm²',
            tex: 'A_T = 2\\pi r(r + h)',
            params: { r, h },
            prompt: `${lead} ¿Cuál es el área total exacta (lateral más tapas) de un envase?`,
            answerNum: coef * Math.PI,
            answerRaw: ansStr,
            hint: `${rel.hint}A_T = 2π(${r})(${r} + ${h}) = ${ansStr} cm².`,
            ...opt,
          };
        }

        const v1 = r * r * h;
        const vTot = qty * v1;
        const ansStr = `${vTot}π`;
        const opt = buildOptions(ansStr, [`${v1}π`, `${qty * 2 * r * h}π`, `${2 * vTot}π`], 'cm³');
        return {
          title: 'Volumen total de envases cilíndricos',
          params: { r, h },
          prompt: `${lead} Si una caja contiene ${qty} envases idénticos, ¿cuál es su volumen exacto combinado?`,
          answerNum: vTot * Math.PI,
          answerRaw: ansStr,
          hint: `${rel.hint}1 cilindro = π(${r}²)(${h}) = ${v1}π cm³ → ${qty} envases = ${ansStr} cm³.`,
          ...opt,
        };
      },
    },

    // 17. Geometría del Espacio · Cono circular
    {
      tplId: 'esp_cono_lateral',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['lat_lote', 'vol_cono', 'area_tot'],
      title: 'Cono circular: generatriz, área y volumen',
      graphKey: 'cono',
      unit: 'cm²',
      tex: 'g = \\sqrt{r^2 + h^2},\\; A_L = \\pi rg',
      build({ isDeco, targetId, clueMode }) {
        const [r, h, g] = pickOne([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
        const rel = describeRelation('el radio de la base', r, 'la altura', h, 'cm', clueMode);
        const lead = storyText(
          isDeco,
          `${pickOne(STORY_BANK.talleres)} confecciona pantallas cónicas donde ${rel.text}.`,
          `En un cono circular recto, ${rel.text}.`
        );

        if (targetId === 'vol_cono') {
          const coef = (r * r * h) / 3;
          const ansStr = `${coef}π`;
          const opt = buildOptions(ansStr, [`${r * r * h}π`, `${r * g}π`, `${2 * coef}π`], 'cm³');
          return {
            title: 'Volumen de un cono recto',
            unit: 'cm³',
            tex: 'V = \\frac{\\pi r^2 h}{3}',
            params: { r, h },
            prompt: `${lead} ¿Cuál es el volumen exacto de un cono?`,
            answerNum: coef * Math.PI,
            answerRaw: ansStr,
            hint: `${rel.hint}V = π(${r}²)(${h})/3 = ${ansStr} cm³.`,
            ...opt,
          };
        }

        if (targetId === 'area_tot') {
          const coef = r * (r + g);
          const ansStr = `${coef}π`;
          const opt = buildOptions(ansStr, [`${r * g}π`, `${r * (r + h)}π`, `${2 * r * g}π`], 'cm²');
          return {
            title: 'Área total de un cono con base',
            tex: 'g = \\sqrt{r^2+h^2},\\; A_T = \\pi r(r+g)',
            params: { r, h },
            prompt: `${lead} Calcula el área total exacta de un cono cerrado.`,
            answerNum: coef * Math.PI,
            answerRaw: ansStr,
            hint: `${rel.hint}Generatriz g = √(${r}²+${h}²) = ${g} cm. A_T = π(${r})(${r}+${g}) = ${ansStr} cm².`,
            ...opt,
          };
        }

        const qty = pickOne([2, 3, 4]);
        const ansCoef = qty * r * g;
        const ansStr = `${ansCoef}π`;
        const opt = buildOptions(ansStr, [`${r * g}π`, `${qty * r * h}π`, `${2 * ansCoef}π`], 'cm²');
        return {
          title: 'Área lateral de pantallas cónicas',
          params: { r, h },
          prompt: `${lead} ¿Cuántos cm² exactos de material se requieren para la superficie lateral de ${qty} conos sin base?`,
          answerNum: ansCoef * Math.PI,
          answerRaw: ansStr,
          hint: `${rel.hint}g = √(${r}²+${h}²) = ${g} cm. 1 cono = ${r * g}π cm² → ${qty} conos = ${ansStr} cm².`,
          ...opt,
        };
      },
    },

    // 18. Geometría del Espacio · Pirámide cuadrangular regular
    {
      tplId: 'esp_piramide_revestimiento',
      topic: 'Geometría del Espacio',
      levels: ['intermedio', 'avanzado', 'deco'],
      targets: ['costo_lat', 'area_tot', 'vol'],
      title: 'Pirámide cuadrangular regular',
      graphKey: 'piramide',
      unit: 'S/',
      tex: 'ap = \\sqrt{h^2 + (a/2)^2},\\; A_L = 2a\\cdot ap',
      build({ isDeco, targetId, clueMode }) {
        const [apb, h, ap] = pickOne([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
        const a = 2 * apb;
        const aLat = 2 * a * ap;
        const rel = describeRelation('la arista básica', a, 'la altura', h, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `${pickOne(STORY_BANK.personas)} diseña el techo de un mirador como pirámide cuadrangular regular donde ${rel.text}.`,
          `En una pirámide cuadrangular regular, ${rel.text}.`
        );

        if (targetId === 'vol') {
          const vol = (a * a * h) / 3;
          const opt = buildOptions(vol, [a * a * h, aLat, Math.round(vol / 2)], 'm³');
          return {
            title: 'Volumen de una pirámide cuadrangular',
            unit: 'm³',
            tex: 'V = \\frac{a^2 h}{3}',
            params: { n: 4, a, h },
            prompt: `${lead} Calcula su volumen exacto.`,
            answerNum: vol,
            answerRaw: String(vol),
            hint: `${rel.hint}V = (${a}² × ${h})/3 = ${vol} m³.`,
            ...opt,
          };
        }

        if (targetId === 'area_tot') {
          const areaT = aLat + a * a;
          const opt = buildOptions(areaT, [aLat, 2 * a * h + a * a, areaT + a * a], 'm²');
          return {
            title: 'Área total de una pirámide regular',
            unit: 'm²',
            tex: 'A_T = a^2 + 2a\\cdot ap',
            params: { n: 4, a, h },
            prompt: `${lead} Halla su área total (base más caras laterales).`,
            answerNum: areaT,
            answerRaw: String(areaT),
            hint: `${rel.hint}ap = √(${h}² + ${apb}²) = ${ap} m → A_L = ${aLat} m². Más base (${a * a} m²) = ${areaT} m².`,
            ...opt,
          };
        }

        const price = pickOne([10, 15, 20]);
        const ans = aLat * price;
        const opt = buildOptions(ans, [2 * a * h * price, (aLat + a * a) * price, 2 * ans], 'S/');
        return {
          title: 'Techo piramidal y costo lateral',
          params: { n: 4, a, h },
          prompt: `${lead} Si revestir sus 4 caras triangulares cuesta S/ ${price} por m², ¿cuál es el costo total?`,
          answerNum: ans,
          answerRaw: String(ans),
          hint: `${rel.hint}ap = √(${h}² + ${apb}²) = ${ap} m → A_L = 2(${a})(${ap}) = ${aLat} m². Costo = ${aLat}×${price} = S/ ${ans}.`,
          ...opt,
        };
      },
    },

    // 19. Geometría del Espacio · Esfera inscrita en cubo
    {
      tplId: 'esp_esfera_en_cubos',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['vol_lote', 'area_sup', 'vol_vacio'],
      title: 'Esfera inscrita en cubo',
      graphKey: 'esfera',
      unit: 'cm³',
      tex: 'r = \\frac{a}{2},\\; V = \\frac{4}{3}\\pi r^3,\\; A = 4\\pi r^2',
      build({ isDeco, targetId, clueMode }) {
        const r = pickOne([3, 6]);
        const a = 2 * r;
        const k = pickOne([2, 3, 4, 5]);
        const sc = describeScalar('la arista de la caja cúbica', a, 'cm', clueMode);
        const v1 = (4 * r * r * r) / 3;
        const lead = storyText(
          isDeco,
          `${pickOne(STORY_BANK.talleres)} embala esferas sólidas exactas dentro de cajas cúbicas donde ${sc.text}.`,
          `Una esfera está inscrita en un cubo donde ${sc.text}.`
        );

        if (targetId === 'area_sup') {
          const coef = k * 4 * r * r;
          const ansStr = `${coef}π`;
          const opt = buildOptions(ansStr, [`${4 * r * r}π`, `${k * 2 * r * r}π`, `${2 * coef}π`], 'cm²');
          return {
            title: 'Área superficial de esferas inscritas',
            unit: 'cm²',
            tex: 'A = k\\cdot 4\\pi r^2',
            params: { r },
            prompt: `${lead} ¿Cuál es el área superficial exacta de ${k} esferas juntas?`,
            answerNum: coef * Math.PI,
            answerRaw: ansStr,
            hint: `${sc.hint}Radio r = ${a}/2 = ${r} cm. 1 esfera = 4π(${r}²) = ${4 * r * r}π cm² → ${k} esferas = ${ansStr} cm².`,
            ...opt,
          };
        }

        if (targetId === 'vol_vacio') {
          const cubeV = a * a * a;
          const ansStr = `${cubeV} - ${v1}π`;
          const opt = buildOptions(ansStr, [`${cubeV} - ${4 * r * r}π`, `${cubeV} - ${v1 / 2}π`, `${a * a} - ${r * r}π`], 'cm³');
          return {
            title: 'Espacio vacío entre cubo y esfera inscrita',
            tex: 'V_{\\text{libre}} = a^3 - \\frac{4}{3}\\pi r^3',
            params: { r },
            prompt: `${lead} ¿Qué volumen exacto queda libre dentro de una caja alrededor de la esfera?`,
            answerNum: cubeV - v1 * Math.PI,
            answerRaw: ansStr,
            hint: `${sc.hint}Cubo = ${a}³ = ${cubeV} cm³; esfera (r = ${r} cm) = ${v1}π cm³. Libre = (${ansStr}) cm³.`,
            ...opt,
          };
        }

        const vTot = k * v1;
        const ansStr = `${vTot}π`;
        const opt = buildOptions(ansStr, [`${v1}π`, `${vTot / 2}π`, `${3 * vTot}π`], 'cm³');
        return {
          title: 'Volumen combinado de esferas inscritas',
          params: { r },
          prompt: `${lead} Halla el volumen exacto combinado de ${k} esferas.`,
          answerNum: vTot * Math.PI,
          answerRaw: ansStr,
          hint: `${sc.hint}r = ${a}/2 = ${r} cm → V₁ = (4/3)π(${r}³) = ${v1}π cm³ → ${k} esferas = ${ansStr} cm³.`,
          ...opt,
        };
      },
    },

    // 20. [NUEVA] Geometría del Espacio · Tronco de Cono y Tronco de Pirámide
    {
      tplId: 'esp_tronco_solido',
      topic: 'Geometría del Espacio',
      levels: ['intermedio', 'avanzado', 'deco'],
      targets: ['tronco_cono', 'tronco_pir_vol', 'tronco_pir_lat'],
      title: 'Tronco de cono y tronco de pirámide',
      graphKey: 'tronco_cono',
      unit: 'cm³',
      tex: 'V = \\frac{\\pi h}{3}(R^2+r^2+Rr)',
      build({ isDeco, targetId, clueMode }) {
        if (targetId === 'tronco_cono') {
          const [R, r] = pickOne([[4, 2], [5, 2], [6, 3], [5, 3], [6, 2], [7, 3]]);
          const h = pickOne([3, 6, 9]);
          const coef = (h / 3) * (R * R + r * r + R * r);
          const ansStr = `${coef}π`;
          const rel = describeRelation('el radio mayor R', R, 'el radio menor r', r, 'cm', clueMode);
          const lead = storyText(
            isDeco,
            `${pickOne(STORY_BANK.talleres)} fabrica una maceta con forma de tronco de cono de ${h} cm de altura donde ${rel.text}.`,
            `Un tronco de cono recto mide ${h} cm de altura y ${rel.text}.`
          );
          const opt = buildOptions(ansStr, [`${(h / 3) * (R * R + r * r)}π`, `${h * (R * R + r * r)}π`, `${2 * coef}π`], 'cm³');
          return {
            title: 'Volumen de un tronco de cono',
            graphKey: 'tronco_cono',
            params: { r: R, r2: r, h },
            prompt: `${lead} ¿Cuál es su volumen exacto?`,
            answerNum: coef * Math.PI,
            answerRaw: ansStr,
            hint: `${rel.hint}V = (π·${h}/3)(${R}² + ${r}² + ${R}·${r}) = ${ansStr} cm³.`,
            ...opt,
          };
        }

        if (targetId === 'tronco_pir_lat') {
          const [da, h, ap] = pickOne([[3, 4, 5], [6, 8, 10]]);
          const a2 = pickOne([2, 4, 6]);
          const a = a2 + 2 * da;
          const aLat = 2 * (a + a2) * ap;
          const rel = describeRelation('la arista inferior', a, 'la arista superior', a2, 'm', clueMode);
          const lead = storyText(
            isDeco,
            `${pickOne(STORY_BANK.personas)} reviste una tolva en forma de tronco de pirámide cuadrangular regular de ${h} m de altura donde ${rel.text}.`,
            `Un tronco de pirámide cuadrangular regular tiene ${h} m de altura y ${rel.text}.`
          );
          const opt = buildOptions(aLat, [2 * (a + a2) * h, (a + a2) * ap, aLat + a * a], 'm²');
          return {
            title: 'Área lateral de tronco de pirámide',
            graphKey: 'tronco_piramide',
            unit: 'm²',
            tex: 'ap = \\sqrt{h^2 + \\left(\\frac{a-a_2}{2}\\right)^2},\\; A_L = 2(a+a_2)ap',
            params: { n: 4, a, a2, h },
            prompt: `${lead} ¿Cuál es su área lateral?`,
            answerNum: aLat,
            answerRaw: String(aLat),
            hint: `${rel.hint}Diferencia media = (${a}−${a2})/2 = ${da} m → ap = √(${h}²+${da}²) = ${ap} m. A_L = 2(${a}+${a2})(${ap}) = ${aLat} m².`,
            ...opt,
          };
        }

        const [a, a2] = pickOne([[6, 3], [8, 4], [6, 2], [9, 3], [8, 2]]);
        const h = pickOne([3, 6, 9]);
        const vol = (h / 3) * (a * a + a2 * a2 + a * a2);
        const rel = describeRelation('la arista de la base mayor', a, 'la arista de la base menor', a2, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `Un pedestal con forma de tronco de pirámide cuadrangular regular tiene ${h} m de altura y ${rel.text}.`,
          `En un tronco de pirámide cuadrangular regular de ${h} m de altura, ${rel.text}.`
        );
        const opt = buildOptions(vol, [(h / 3) * (a * a + a2 * a2), h * (a * a + a2 * a2), vol + a * a], 'm³');
        return {
          title: 'Volumen de un tronco de pirámide',
          graphKey: 'tronco_piramide',
          unit: 'm³',
          tex: 'V = \\frac{h}{3}(a^2 + a_2^2 + a\\cdot a_2)',
          params: { n: 4, a, a2, h },
          prompt: `${lead} Calcula su volumen exacto.`,
          answerNum: vol,
          answerRaw: String(vol),
          hint: `${rel.hint}B₁ = ${a * a}, B₂ = ${a2 * a2}, √(B₁B₂) = ${a * a2}. V = (${h}/3)(${a * a + a2 * a2 + a * a2}) = ${vol} m³.`,
          ...opt,
        };
      },
    },

    // 21. [NUEVA] Geometría del Espacio · Prisma hexagonal, Dodecaedro e Icosaedro
    {
      tplId: 'esp_hex_poliedros',
      topic: 'Geometría del Espacio',
      levels: ['intermedio', 'avanzado', 'deco'],
      targets: ['prisma_hex', 'dodecaedro', 'icosaedro'],
      title: 'Prisma hexagonal y poliedros regulares',
      graphKey: 'prisma',
      unit: 'cm³',
      tex: 'V_{\\text{hex}} = \\frac{3a^2\\sqrt{3}}{2}h,\\; C + V = A + 2',
      build({ isDeco, targetId, clueMode }) {
        if (targetId === 'dodecaedro') {
          const a = pickOne([3, 4, 5, 6, 8]);
          const sc = describeScalar('cada arista', a, 'cm', clueMode);
          const total = 30 * a;
          const lead = storyText(
            isDeco,
            `${pickOne(STORY_BANK.personas)} arma con alambre el esqueleto de un dodecaedro regular (12 caras y 20 vértices) donde ${sc.text}.`,
            `En un dodecaedro regular de 12 caras y 20 vértices, ${sc.text}.`
          );
          const opt = buildOptions(total, [20 * a, 12 * a, 32 * a], 'cm');
          return {
            title: 'Dodecaedro regular y Teorema de Euler',
            graphKey: 'dodecaedro',
            unit: 'cm',
            tex: 'C + V = A + 2,\\; L = A\\cdot a',
            params: { a },
            prompt: `${lead} Usando el teorema de Euler, ¿cuántos cm de alambre se necesitan para todas sus aristas?`,
            answerNum: total,
            answerRaw: String(total),
            hint: `${sc.hint}Por Euler: 12 + 20 = A + 2 → A = 30 aristas. Longitud = 30×${a} = ${total} cm.`,
            ...opt,
          };
        }

        if (targetId === 'icosaedro') {
          const a = pickOne([2, 4, 6]);
          const sc = describeScalar('la arista del icosaedro regular', a, 'cm', clueMode);
          const coef = 5 * a * a;
          const ansStr = `${coef}√3`;
          const lead = storyText(
            isDeco,
            `Se fabrica una lámpara con forma de icosaedro regular (20 caras triangulares equiláteras) donde ${sc.text}.`,
            `En un icosaedro regular (20 caras equiláteras), ${sc.text}.`
          );
          const opt = buildOptions(ansStr, [`${20 * a * a}√3`, `${10 * a * a}√3`, `${2 * a * a}√3`], 'cm²');
          return {
            title: 'Icosaedro regular · Área total',
            graphKey: 'icosaedro',
            unit: 'cm²',
            tex: 'A_T = 20\\cdot\\frac{a^2\\sqrt{3}}{4} = 5a^2\\sqrt{3}',
            params: { a },
            prompt: `${lead} ¿Cuál es su área superficial exacta?`,
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansStr,
            hint: `${sc.hint}20 caras equiláteras: A_T = 5(${a}²)√3 = ${ansStr} cm².`,
            ...opt,
          };
        }

        const a = pickOne([2, 4, 6]);
        const h = pickOne([5, 7, 8, 10].filter((v) => v !== a));
        const coef = ((3 * a * a) / 2) * h;
        const ansStr = `${coef}√3`;
        const rel = describeRelation('la arista básica', a, 'la altura', h, 'cm', clueMode);
        const lead = storyText(
          isDeco,
          `${pickOne(STORY_BANK.talleres)} produce un estuche con forma de prisma hexagonal regular donde ${rel.text}.`,
          `En un prisma hexagonal regular recto, ${rel.text}.`
        );
        const opt = buildOptions(ansStr, [`${(3 * a * a) / 2}√3`, `${a * a * h}√3`, `${2 * coef}√3`], 'cm³');
        return {
          title: 'Volumen de un prisma hexagonal regular',
          graphKey: 'prisma',
          tex: 'V = \\frac{3a^2\\sqrt{3}}{2}\\cdot h',
          params: { n: 6, a, h },
          prompt: `${lead} Calcula su volumen exacto.`,
          answerNum: coef * Math.sqrt(3),
          answerRaw: ansStr,
          hint: `${rel.hint}Área base = (3×${a}²√3)/2 = ${(3 * a * a) / 2}√3 cm². Volumen = ${(3 * a * a) / 2}√3 × ${h} = ${ansStr} cm³.`,
          ...opt,
        };
      },
    },

    // 22. Geometría del Espacio · Tetraedro, Octaedro y Cubo
    {
      tplId: 'esp_platonicos_raices',
      topic: 'Geometría del Espacio',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['tetraedro', 'octaedro', 'cubo'],
      title: 'Sólidos platónicos con raíces exactas',
      graphKey: 'tetraedro',
      unit: 'cm²',
      tex: 'A_{\\text{tet}} = a^2\\sqrt{3},\\; A_{\\text{oct}} = 2a^2\\sqrt{3},\\; D_{\\text{cubo}} = a\\sqrt{3}',
      build({ isDeco, targetId, clueMode }) {
        if (targetId === 'tetraedro') {
          const a = pickOne([4, 6, 8]);
          const k = isDeco ? pickOne([2, 3]) : 1;
          const sc =
            clueMode === 'directo'
              ? { text: `cada arista mide ${a} cm`, hint: '' }
              : { text: `la suma de sus 6 aristas es ${6 * a} cm`, hint: `Arista a = ${6 * a}/6 = ${a} cm. ` };
          const coef = k * a * a;
          const ansStr = `${coef}√3`;
          const opt = buildOptions(ansStr, [`${a * a}√3`, `${(k * a * a) / 4}√3`, `${2 * coef}√3`], 'cm²');
          return {
            title: 'Tetraedro regular · Área total',
            graphKey: 'tetraedro',
            unit: 'cm²',
            tex: 'A_T = k\\cdot a^2\\sqrt{3}',
            params: { a },
            prompt: storyText(
              isDeco,
              `Un artesano barniza ${k} esculturas iguales en forma de tetraedro regular donde ${sc.text} en cada una. ¿Cuál es el área total exacta?`,
              `En un tetraedro regular, ${sc.text}. Calcula su área total exacta.`
            ),
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansStr,
            hint: `${sc.hint}Área de 1 tetraedro = ${a}²√3 = ${a * a}√3 cm²${k > 1 ? ` → ×${k} = ${ansStr} cm²` : ''}.`,
            ...opt,
          };
        }

        if (targetId === 'octaedro') {
          const a = pickOne([2, 3, 4, 5]);
          const k = isDeco ? pickOne([2, 3]) : 1;
          const sc =
            clueMode === 'directo'
              ? { text: `cada arista mide ${a} cm`, hint: '' }
              : { text: `sus 12 aristas suman ${12 * a} cm`, hint: `Arista a = ${12 * a}/12 = ${a} cm. ` };
          const coef = 2 * k * a * a;
          const ansStr = `${coef}√3`;
          const opt = buildOptions(ansStr, [`${2 * a * a}√3`, `${k * a * a}√3`, `${2 * coef}√3`], 'cm²');
          return {
            title: 'Octaedro regular · Área superficial',
            graphKey: 'octaedro',
            unit: 'cm²',
            tex: 'A_T = k\\cdot 2a^2\\sqrt{3}',
            params: { a },
            prompt: storyText(
              isDeco,
              `Se tallan ${k} cristales iguales con forma de octaedro regular donde ${sc.text} por pieza. ¿Cuál es el área total exacta?`,
              `En un octaedro regular, ${sc.text}. Halla su área superficial exacta.`
            ),
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansStr,
            hint: `${sc.hint}Área de 1 octaedro = 2(${a}²)√3 = ${2 * a * a}√3 cm²${k > 1 ? ` → ×${k} = ${ansStr} cm²` : ''}.`,
            ...opt,
          };
        }

        const a = pickOne([4, 6, 8, 10]);
        const k = isDeco ? pickOne([2, 3]) : 1;
        const areaT = 6 * a * a;
        const sc =
          clueMode === 'directo'
            ? { text: `su arista mide ${a} cm`, hint: '' }
            : { text: `su área total exterior es ${areaT} cm²`, hint: `6a² = ${areaT} → a = ${a} cm. ` };
        const coef = k * a;
        const ansStr = `${coef}√3`;
        const opt = buildOptions(ansStr, [`${a}√3`, `${coef}√2`, `${2 * coef}√3`], 'cm');
        return {
          title: 'Cubo · Diagonal espacial',
          graphKey: 'cubo',
          unit: 'cm',
          tex: 'D = k\\cdot a\\sqrt{3}',
          params: { a },
          prompt: storyText(
            isDeco,
            `Se colocan tensores por la diagonal espacial interna de ${k} módulos cúbicos iguales donde ${sc.text} en cada uno. ¿Cuál es la longitud exacta total?`,
            `En un cubo, ${sc.text}. Halla la longitud exacta de su diagonal espacial.`
          ),
          answerNum: coef * Math.sqrt(3),
          answerRaw: ansStr,
          hint: `${sc.hint}Diagonal de 1 cubo = ${a}√3 cm${k > 1 ? ` → en ${k} cubos = ${ansStr} cm` : ''}.`,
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
