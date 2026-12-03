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
    // 1. Segmentos y Ángulos · Puntos medios encadenados
    {
      tplId: 'seg_puntos_medios',
      topic: 'Segmentos y Ángulos',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['mn', 'bc', 'costo'],
      title: 'Segmentos y puntos medios',
      graphKey: 'segmentos',
      unit: 'm',
      tex: 'MN = \\frac{AB}{2} + BC + \\frac{CD}{2}',
      build({ isDeco, targetId, clueMode }) {
        const p = pickOne([3, 4, 5, 6]);
        const r = pickOne([3, 4, 5, 6].filter((v) => v !== p));
        const q = pickOne([2, 3, 4, 5]);
        const ab = 2 * p, bc = 2 * q, cd = 2 * r, ad = ab + bc + cd;
        const mn = p + bc + r;
        const rel = describeRelation('AB', ab, 'CD', cd, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `${pickOne(STORY_BANK.personas)} marca cuatro puntos A, B, C y D en orden sobre ${pickOne(STORY_BANK.vias)} de ${ad} m (AD = ${ad} m).`,
          `Sobre una recta se ubican los puntos consecutivos A, B, C y D tales que AD = ${ad} m.`
        );

        if (targetId === 'bc') {
          const opt = buildOptions(bc, [p + r, mn, Math.abs(ab - cd) + 2], 'm');
          return {
            title: 'Tramo central en segmentos consecutivos',
            params: { a: ab, b: bc, c: cd },
            prompt: `${lead} Se sabe que ${rel.text}. ¿Cuánto mide el tramo central BC?`,
            answerNum: bc,
            answerRaw: String(bc),
            hint: `${rel.hint}Luego BC = ${ad} − (${ab} + ${cd}) = ${bc} m.`,
            ...opt,
          };
        }

        if (targetId === 'costo') {
          const price = pickOne([15, 20, 25]);
          const fixed = pickOne([30, 50]);
          const ans = mn * price + fixed;
          const opt = buildOptions(ans, [mn * price, (p + r) * price + fixed, ad * price], 'S/');
          return {
            title: 'Cableado entre puntos medios',
            unit: 'S/',
            params: { a: ab, b: bc, c: cd },
            prompt: `${lead} Se sabe que ${rel.text}. Si se tiende cable entre los puntos medios M de AB y N de CD a S/ ${price} por metro más S/ ${fixed} de instalación, ¿cuánto se paga?`,
            answerNum: ans,
            answerRaw: String(ans),
            hint: `${rel.hint}BC = ${bc} m → MN = ${p} + ${bc} + ${r} = ${mn} m. Total = ${mn}×${price} + ${fixed} = S/ ${ans}.`,
            ...opt,
          };
        }

        const opt = buildOptions(mn, [p + r, p + q + r, ad - p], 'm');
        return {
          params: { a: ab, b: bc, c: cd },
          prompt: `${lead} Se sabe que ${rel.text}. Si M es punto medio de AB y N es punto medio de CD, calcula la distancia MN.`,
          answerNum: mn,
          answerRaw: String(mn),
          hint: `${rel.hint}BC = ${ad} − ${ab} − ${cd} = ${bc} m. Entonces MN = ${p} + ${bc} + ${r} = ${mn} m.`,
          ...opt,
        };
      },
    },

    // 2. Segmentos y Ángulos · Paralelas + Complemento/Suplemento
    {
      tplId: 'ang_paralelas_comp',
      topic: 'Segmentos y Ángulos',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      clueModes: ['razon', 'exceso', 'fraccion'],
      targets: ['x_dir', 'supl_comp', 'doble_supl'],
      title: 'Ángulos entre rectas paralelas',
      graphKey: 'angulos',
      unit: '°',
      tex: 'x = \\alpha + \\beta,\\; C_x = 90^\\circ - x,\\; S_\\theta = 180^\\circ - \\theta',
      build({ isDeco, targetId, clueMode }) {
        const alpha = pickOne([20, 24, 28, 32, 36]);
        const beta = pickOne([18, 22, 26, 30, 34].filter((v) => v !== alpha));
        const x = alpha + beta;
        const rel = describeRelation('α', alpha, 'β', beta, '°', clueMode);
        const lead = storyText(
          isDeco,
          `${pickOne(STORY_BANK.personas)} revisa un soporte en zigzag entre dos rieles paralelos L₁ ∥ L₂, donde los ángulos a la izquierda son α y β y forman un ángulo x a la derecha.`,
          `Entre dos rectas paralelas L₁ ∥ L₂ se traza una poligonal cuyos ángulos hacia la izquierda son α y β, formando un ángulo x hacia la derecha.`
        );

        if (targetId === 'x_dir') {
          const opt = buildOptions(x, [180 - x, 90 - x, Math.abs(alpha - beta) + 12], '°');
          return {
            title: 'Ángulo central entre paralelas',
            tex: 'x = \\alpha + \\beta',
            params: { angle: x },
            prompt: `${lead} Si ${rel.text}, ¿cuánto mide el ángulo x?`,
            answerNum: x,
            answerRaw: String(x),
            hint: `${rel.hint}Por ángulos entre paralelas: x = ${alpha}° + ${beta}° = ${x}°.`,
            ...opt,
          };
        }

        if (targetId === 'doble_supl') {
          const ans = 180 - 2 * x;
          const opt = buildOptions(ans, [180 - x, 2 * x, 90 - x], '°');
          return {
            title: 'Paralelas y suplemento del doble',
            tex: 'x = \\alpha + \\beta,\\; S_{2x} = 180^\\circ - 2x',
            params: { angle: x },
            prompt: `${lead} Sabiendo que ${rel.text}, calcula el suplemento de 2x.`,
            answerNum: ans,
            answerRaw: String(ans),
            hint: `${rel.hint}x = ${alpha}° + ${beta}° = ${x}° → 2x = ${2 * x}° → S = 180° − ${2 * x}° = ${ans}°.`,
            ...opt,
          };
        }

        const d = pickOne([10, 12, 15, 20]);
        const cx = 90 - x;
        const theta = cx + d;
        const ans = 180 - theta;
        const opt = buildOptions(ans, [theta, 90 + x, 90 + x + d], '°');
        return {
          title: 'Paralelas, complemento y suplemento',
          params: { angle: x },
          prompt: `${lead} Si ${rel.text}, y otro ángulo θ excede en ${d}° al complemento de x, halla el suplemento de θ.`,
          answerNum: ans,
          answerRaw: String(ans),
          hint: `${rel.hint}x = ${x}° → C_x = ${cx}° → θ = ${cx}° + ${d}° = ${theta}° → S_θ = 180° − ${theta}° = ${ans}°.`,
          ...opt,
        };
      },
    },

    // 3. Triángulos · Pitágoras + Perímetro + Presupuesto/Descuento
    {
      tplId: 'tri_pitagoras_costo',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['hip', 'costo', 'descuento'],
      title: 'Triángulo rectángulo y Pitágoras',
      graphKey: 'triangulo_rect',
      unit: 'S/',
      tex: 'c = \\sqrt{a^2 + b^2},\\; P = a + b + c',
      build({ isDeco, targetId, clueMode }) {
        const [a0, b0, c0] = pickOne([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15]]);
        const k = pickOne([1, 2]);
        const a = a0 * k, b = b0 * k, c = c0 * k;
        const perim = a + b + c;
        const rel = describeRelation('el cateto menor', a, 'el cateto mayor', b, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `${pickOne(STORY_BANK.personas)} prepara ${pickOne(STORY_BANK.piezas)} en forma de triángulo rectángulo donde ${rel.text}.`,
          `En un triángulo rectángulo, ${rel.text}.`
        );

        if (targetId === 'hip') {
          const opt = buildOptions(c, [a + b, c + 2, Math.max(2, c - 2)], 'm');
          return {
            title: 'Hipotenusa de triángulo rectángulo',
            unit: 'm',
            tex: 'c = \\sqrt{a^2 + b^2}',
            params: { a, b, c },
            prompt: `${lead} ¿Cuánto mide su hipotenusa?`,
            answerNum: c,
            answerRaw: String(c),
            hint: `${rel.hint}Por Pitágoras: c = √(${a}² + ${b}²) = ${c} m.`,
            ...opt,
          };
        }

        if (targetId === 'descuento') {
          const price = pickOne([20, 30, 40]);
          const disc = pickOne([10, 20]);
          const base = perim * price;
          const ans = (base * (100 - disc)) / 100;
          const opt = buildOptions(ans, [base, ((a + b) * price * (100 - disc)) / 100, ans + price], 'S/');
          return {
            title: 'Perímetro triangular con descuento',
            params: { a, b, c },
            prompt: `${lead} Si se bordea todo el perímetro a S/ ${price} el metro y la ferretería aplica un ${disc}% de descuento, ¿cuánto se paga al final?`,
            answerNum: ans,
            answerRaw: String(ans),
            hint: `${rel.hint}Hipotenusa c = ${c} m → Perímetro = ${perim} m. Sin descuento: S/ ${base}; con ${disc}% menos: S/ ${ans}.`,
            ...opt,
          };
        }

        const price = pickOne([15, 20, 25]);
        const fixed = pickOne([40, 50, 60]);
        const ans = perim * price + fixed;
        const opt = buildOptions(ans, [perim * price, (a + b) * price + fixed, (a + c) * price + fixed], 'S/');
        return {
          title: 'Marco triangular y costo total',
          params: { a, b, c },
          prompt: `${lead} Si se cubre todo el borde a S/ ${price} por metro más S/ ${fixed} por el armado, ¿cuál es el gasto total?`,
          answerNum: ans,
          answerRaw: String(ans),
          hint: `${rel.hint}c = √(${a}² + ${b}²) = ${c} m → Perímetro = ${perim} m. Costo = ${perim}×${price} + ${fixed} = S/ ${ans}.`,
          ...opt,
        };
      },
    },

    // 4. Triángulos · Semejanza de sombras
    {
      tplId: 'tri_semejanza_torre',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['neta', 'total', 'nueva_sombra'],
      title: 'Semejanza de triángulos y sombras',
      graphKey: 'triangulo_oblicuo',
      unit: 'm',
      tex: '\\frac{H}{h_1} = \\frac{s_2}{s_1}',
      build({ isDeco, targetId, clueMode }) {
        const obj = pickOne(['una antena', 'un faro', 'una estatua', 'un árbol']);
        const h1 = pickOne([2, 3, 4, 5]);
        const s1 = pickOne([3, 4, 5, 6].filter((v) => v !== h1));
        const scale = pickOne([3, 4, 5]);
        const e = pickOne([1, 2]);
        const s2 = s1 * scale;
        const hTot = h1 * scale;
        const rel = describeRelation('la altura de un poste', h1, 'su sombra', s1, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `A la misma hora del día, ${pickOne(STORY_BANK.personas).toLowerCase()} comprueba que ${rel.text}.`,
          `En el mismo instante, ${rel.text}.`
        );

        if (targetId === 'total') {
          const opt = buildOptions(hTot, [hTot + h1, hTot - h1, s2], 'm');
          return {
            title: 'Altura por semejanza de sombras',
            params: { a: hTot, b: s2, c: Math.round(Math.hypot(hTot, s2)) },
            prompt: `${lead} Si cerca de ahí ${obj} proyecta una sombra de ${s2} m, ¿cuál es su altura?`,
            answerNum: hTot,
            answerRaw: String(hTot),
            hint: `${rel.hint}Razón k = ${s2}/${s1} = ${scale} → Altura = ${h1}×${scale} = ${hTot} m.`,
            ...opt,
          };
        }

        if (targetId === 'nueva_sombra') {
          const ans = s2 + s1;
          const opt = buildOptions(ans, [s2, s2 + h1, s2 + 2 * s1], 'm');
          return {
            title: 'Proyección de sombra al aumentar altura',
            params: { a: hTot + h1, b: ans, c: Math.round(Math.hypot(hTot + h1, ans)) },
            prompt: `${lead} Si ${obj} mide ${hTot} m y se le coloca encima una extensión de ${h1} m, ¿cuánto medirá su sombra total a esa misma hora?`,
            answerNum: ans,
            answerRaw: String(ans),
            hint: `${rel.hint}Altura total = ${hTot} + ${h1} = ${hTot + h1} m (${scale + 1} veces el poste). Sombra = ${s1}×${scale + 1} = ${ans} m.`,
            ...opt,
          };
        }

        const ans = hTot - e;
        const opt = buildOptions(ans, [hTot, hTot + e, Math.max(2, ans - h1)], 'm');
        return {
          title: 'Semejanza de sombras y altura neta',
          tex: '\\frac{H_{\\text{tot}}}{h_1} = \\frac{s_2}{s_1},\\; H = H_{\\text{tot}} - e',
          params: { a: hTot, b: s2, c: Math.round(Math.hypot(hTot, s2)) },
          prompt: `${lead} Al lado, ${obj} sobre una base de ${e} m proyecta una sombra total de ${s2} m. ¿Cuál es la altura de ${obj} sin contar la base?`,
          answerNum: ans,
          answerRaw: String(ans),
          hint: `${rel.hint}k = ${s2}/${s1} = ${scale} → Altura total = ${hTot} m. Restando la base (${e} m): ${ans} m.`,
          ...opt,
        };
      },
    },

    // 5. [NUEVA] Triángulos · Relaciones métricas en triángulo rectángulo
    {
      tplId: 'tri_relaciones_metricas',
      topic: 'Triángulos',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['altura', 'area', 'costo_viga'],
      title: 'Relaciones métricas en triángulo rectángulo',
      graphKey: 'triangulo_rect',
      unit: 'm',
      tex: 'h^2 = m\\cdot n,\\; A = \\frac{(m+n)h}{2}',
      build({ isDeco, targetId, clueMode }) {
        const [m, n, h] = pickOne([
          [4, 9, 6],
          [4, 16, 8],
          [9, 16, 12],
          [3, 12, 6],
          [2, 8, 4],
          [5, 20, 10],
          [8, 18, 12],
          [9, 25, 15],
        ]);
        const c = m + n;
        const area = (c * h) / 2;
        const rel = describeRelation('la proyección menor', m, 'la proyección mayor', n, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `En el diseño de un techo triangular rectángulo, ${pickOne(STORY_BANK.personas).toLowerCase()} coloca una columna desde el ángulo recto hasta la base, dividiéndola en dos tramos donde ${rel.text}.`,
          `En un triángulo rectángulo, la altura trazada desde el ángulo recto divide a la hipotenusa en dos segmentos tales que ${rel.text}.`
        );

        if (targetId === 'area') {
          const opt = buildOptions(area, [c * h, m * n, area + h], 'm²');
          return {
            title: 'Área mediante relaciones métricas',
            unit: 'm²',
            params: { a: Math.round(Math.hypot(m, h)), b: Math.round(Math.hypot(n, h)), c },
            prompt: `${lead} Calcula el área del triángulo rectángulo.`,
            answerNum: area,
            answerRaw: String(area),
            hint: `${rel.hint}h = √(${m}×${n}) = ${h} m y la hipotenusa es ${m} + ${n} = ${c} m. Área = (${c}×${h})/2 = ${area} m².`,
            ...opt,
          };
        }

        if (targetId === 'costo_viga') {
          const price = pickOne([25, 30, 40]);
          const fixed = pickOne([50, 80]);
          const ans = h * price + fixed;
          const opt = buildOptions(ans, [h * price, c * price + fixed, Math.round((m + n) / 2) * price + fixed], 'S/');
          return {
            title: 'Columna interior y presupuesto',
            unit: 'S/',
            tex: 'h = \\sqrt{m\\cdot n}',
            params: { a: Math.round(Math.hypot(m, h)), b: Math.round(Math.hypot(n, h)), c },
            prompt: `${lead} Si cada metro de esa columna vertical cuesta S/ ${price} y la fijación cuesta S/ ${fixed}, ¿cuánto cuesta instalarla?`,
            answerNum: ans,
            answerRaw: String(ans),
            hint: `${rel.hint}Por relaciones métricas, h = √(${m}×${n}) = ${h} m. Costo = ${h}×${price} + ${fixed} = S/ ${ans}.`,
            ...opt,
          };
        }

        const opt = buildOptions(h, [Math.round((m + n) / 2), m + n, h + 2], 'm');
        return {
          title: 'Altura relativa a la hipotenusa',
          tex: 'h^2 = m\\cdot n',
          params: { a: Math.round(Math.hypot(m, h)), b: Math.round(Math.hypot(n, h)), c },
          prompt: `${lead} ¿Cuánto mide esa altura?`,
          answerNum: h,
          answerRaw: String(h),
          hint: `${rel.hint}Por relaciones métricas: h² = ${m}×${n} = ${m * n} → h = ${h} m.`,
          ...opt,
        };
      },
    },

    // 6. Polígonos y Cuadriláteros · Trapecio isósceles
    {
      tplId: 'cuad_trapecio_isosceles',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['area', 'perim', 'base_mayor'],
      title: 'Trapecio isósceles: Pitágoras y medidas',
      graphKey: 'trapecio',
      unit: 'm²',
      tex: 'dx = \\sqrt{L^2 - h^2},\\; B = b + 2dx,\\; A = \\frac{B+b}{2}h',
      build({ isDeco, targetId, clueMode }) {
        const [dx, h, L] = pickOne([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
        const b = pickOne([4, 6, 8, 10].filter((v) => v !== h));
        const B = b + 2 * dx;
        const area = (b + dx) * h;
        const perim = B + b + 2 * L;
        const rel = describeRelation('la base menor', b, 'la altura', h, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `${pickOne(STORY_BANK.personas)} diseña una fachada en forma de trapecio isósceles donde ${rel.text}, y cada lado inclinado mide ${L} m.`,
          `En un trapecio isósceles, ${rel.text}, y cada lado lateral mide ${L} m.`
        );

        if (targetId === 'perim') {
          const opt = buildOptions(perim, [B + b + L, B + b + 2 * h, perim - 2 * dx], 'm');
          return {
            title: 'Perímetro de un trapecio isósceles',
            unit: 'm',
            tex: 'dx = \\sqrt{L^2 - h^2},\\; P = B + b + 2L',
            params: { B, b, h },
            prompt: `${lead} ¿Cuál es su perímetro total?`,
            answerNum: perim,
            answerRaw: String(perim),
            hint: `${rel.hint}dx = √(${L}² − ${h}²) = ${dx} m → B = ${b} + 2(${dx}) = ${B} m. Perímetro = ${B} + ${b} + 2(${L}) = ${perim} m.`,
            ...opt,
          };
        }

        if (targetId === 'base_mayor') {
          const opt = buildOptions(B, [b + dx, b + 2 * h, b + 2 * L], 'm');
          return {
            title: 'Base mayor de un trapecio isósceles',
            unit: 'm',
            tex: 'B = b + 2\\sqrt{L^2 - h^2}',
            params: { B, b, h },
            prompt: `${lead} ¿Cuánto mide la base mayor?`,
            answerNum: B,
            answerRaw: String(B),
            hint: `${rel.hint}Cada extremo proyecta dx = √(${L}² − ${h}²) = ${dx} m. Luego B = ${b} + 2(${dx}) = ${B} m.`,
            ...opt,
          };
        }

        const opt = buildOptions(area, [2 * area, (b + dx) * L, b * h], 'm²');
        return {
          title: 'Área de un trapecio isósceles',
          params: { B, b, h },
          prompt: `${lead} Calcula el área exacta del trapecio.`,
          answerNum: area,
          answerRaw: String(area),
          hint: `${rel.hint}dx = √(${L}² − ${h}²) = ${dx} m → B = ${B} m. Área = ((${B}+${b})/2)×${h} = ${area} m².`,
          ...opt,
        };
      },
    },

    // 7. Polígonos y Cuadriláteros · Polígono regular
    {
      tplId: 'poli_diagonales_costo',
      topic: 'Polígonos y Cuadriláteros',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      clueModes: ['razon', 'exceso', 'equivalencia'],
      targets: ['diagonales', 'costo', 'perim'],
      title: 'Polígono regular: ángulos y diagonales',
      graphKey: 'poligono',
      unit: 'S/',
      tex: 'S_i = 180^\\circ(n-2),\\; D = \\frac{n(n-3)}{2}',
      build({ isDeco, targetId, clueMode }) {
        const n = pickOne([6, 8, 9, 10, 12]);
        const si = 180 * (n - 2);
        const intA = si / n;
        const extA = 360 / n;
        const d = (n * (n - 3)) / 2;
        const side = pickOne([4, 5, 6, 8]);

        let clueTxt = `tiene ${n} lados`;
        let clueHint = '';
        if (clueMode === 'razon') {
          const g = gcd(intA, extA);
          clueTxt = `su ángulo interior y exterior están en relación de ${intA / g} a ${extA / g}`;
          clueHint = `Ángulos ${intA / g}k + ${extA / g}k = 180° → e = ${extA}° → n = 360°/${extA}° = ${n}. `;
        } else if (clueMode === 'exceso') {
          clueTxt = `su ángulo interior excede a su ángulo exterior en ${intA - extA}°`;
          clueHint = `i + e = 180° y i − e = ${intA - extA}° → e = ${extA}° → n = ${n}. `;
        } else if (clueMode === 'equivalencia') {
          clueTxt = `la suma de sus ángulos interiores es ${si}°`;
          clueHint = `180°(n − 2) = ${si}° → n = ${n}. `;
        }

        const lead = storyText(
          isDeco,
          `${pickOne(STORY_BANK.personas)} proyecta ${pickOne(STORY_BANK.plazas)} en forma de polígono regular donde ${clueTxt}.`,
          `En un polígono regular se cumple que ${clueTxt}.`
        );

        if (targetId === 'diagonales') {
          const opt = buildOptions(d, [n * (n - 3), (n * (n - 1)) / 2, d + n], 'diagonales');
          return {
            title: 'Total de diagonales en polígono regular',
            unit: 'diagonales',
            params: { n, a: side },
            prompt: `${lead} ¿Cuántas diagonales tiene en total?`,
            answerNum: d,
            answerRaw: String(d),
            hint: `${clueHint}Diagonales D = ${n}(${n} − 3)/2 = ${d}.`,
            ...opt,
          };
        }

        if (targetId === 'perim') {
          const perim = n * side;
          const opt = buildOptions(perim, [(n - 1) * side, (n + 1) * side, d * side], 'm');
          return {
            title: 'Perímetro de un polígono regular',
            unit: 'm',
            tex: '2p = n\\cdot a',
            params: { n, a: side },
            prompt: `${lead} Si cada lado mide ${side} m, ¿cuál es su perímetro?`,
            answerNum: perim,
            answerRaw: String(perim),
            hint: `${clueHint}Perímetro = ${n}×${side} = ${perim} m.`,
            ...opt,
          };
        }

        const cDiag = pickOne([10, 15, 20]);
        const cVert = pickOne([10, 20, 25]);
        const ans = d * cDiag + n * cVert;
        const opt = buildOptions(ans, [d * cDiag, n * (n - 3) * cDiag + n * cVert, ans + n * cDiag], 'S/');
        return {
          title: 'Presupuesto en diagonales y vértices',
          params: { n, a: side },
          prompt: `${lead} Si se coloca una guirnalda por cada diagonal (S/ ${cDiag} c/u) y una luz en cada vértice (S/ ${cVert} c/u), ¿cuál es el gasto total?`,
          answerNum: ans,
          answerRaw: String(ans),
          hint: `${clueHint}D = ${d}. Total = ${d}×${cDiag} + ${n}×${cVert} = S/ ${ans}.`,
          ...opt,
        };
      },
    },

    // 8. Circunferencia · Poncelet
    {
      tplId: 'circ_poncelet_vueltas',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['vueltas', 'area_cir', 'diam'],
      title: 'Teorema de Poncelet y círculo inscrito',
      graphKey: 'circunferencia',
      unit: 'm',
      tex: 'a + b = c + 2r,\\; L = 2\\pi r',
      build({ isDeco, targetId, clueMode }) {
        const [a, b, c] = pickOne([[6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [10, 24, 26]]);
        const r = (a + b - c) / 2;
        const rel = describeRelation('el cateto menor', a, 'el cateto mayor', b, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `Dentro de ${pickOne(STORY_BANK.terrenos)} triangular rectángulo, ${pickOne(STORY_BANK.personas).toLowerCase()} dibuja una pileta circular tangente a los tres lados; ${rel.text}.`,
          `En un triángulo rectángulo, ${rel.text}, y contiene una circunferencia inscrita.`
        );

        if (targetId === 'diam') {
          const diam = 2 * r;
          const opt = buildOptions(diam, [r, diam + 2, r + 3], 'm');
          return {
            title: 'Diámetro del círculo inscrito (Poncelet)',
            tex: 'a + b = c + D',
            params: { r },
            prompt: `${lead} ¿Cuánto mide el diámetro del círculo inscrito?`,
            answerNum: diam,
            answerRaw: String(diam),
            hint: `${rel.hint}Hipotenusa c = ${c} m. Por Poncelet: ${a} + ${b} = ${c} + 2r → diámetro 2r = ${diam} m.`,
            ...opt,
          };
        }

        if (targetId === 'area_cir') {
          const ansStr = `${r * r}π`;
          const opt = buildOptions(ansStr, [`${2 * r}π`, `${4 * r * r}π`, `${(r + 1) * (r + 1)}π`], 'm²');
          return {
            title: 'Área del círculo inscrito (Poncelet)',
            unit: 'm²',
            tex: 'a + b = c + 2r,\\; A = \\pi r^2',
            params: { r },
            prompt: `${lead} ¿Cuál es el área exacta del círculo inscrito?`,
            answerNum: r * r * Math.PI,
            answerRaw: ansStr,
            hint: `${rel.hint}c = ${c} m → Poncelet: r = (${a}+${b}−${c})/2 = ${r} m. Área = π(${r}²) = ${ansStr} m².`,
            ...opt,
          };
        }

        const v = pickOne([2, 3, 4, 5]);
        const kAns = 2 * v * r;
        const ansStr = `${kAns}π`;
        const opt = buildOptions(ansStr, [`${2 * r}π`, `${v * r}π`, `${4 * v * r}π`], 'm');
        return {
          title: 'Borde circular inscrito y vueltas',
          tex: 'a + b = c + 2r,\\; L = v\\cdot 2\\pi r',
          params: { r },
          prompt: `${lead} Si se rodea el borde circular con ${v} vueltas de luces, ¿cuántos metros exactos de cable se necesitan?`,
          answerNum: kAns * Math.PI,
          answerRaw: ansStr,
          hint: `${rel.hint}c = ${c} m → r = ${r} m. En ${v} vueltas: ${v}×(2π·${r}) = ${ansStr} m.`,
          ...opt,
        };
      },
    },

    // 9. Circunferencia · Tangente y Secante
    {
      tplId: 'circ_tangente_secante',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['pt', 'costo', 'suma'],
      title: 'Teorema de la tangente y secante',
      graphKey: 'circunferencia',
      unit: 'm',
      tex: 'PT^2 = PB \\cdot PA',
      build({ isDeco, targetId, clueMode }) {
        const [pb, ba, pt] = pickOne([[4, 5, 6], [4, 12, 8], [3, 24, 9], [2, 16, 6], [5, 15, 10], [9, 7, 12], [8, 10, 12]]);
        const pa = pb + ba;
        const rel = describeRelation('el tramo exterior PB', pb, 'la cuerda interna BA', ba, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `Desde un punto P fuera de una rotonda circular salen una vía tangente PT y una vía secante PBA donde ${rel.text}.`,
          `Desde un punto exterior P a una circunferencia se trazan la tangente PT y la secante PBA, donde ${rel.text}.`
        );

        if (targetId === 'costo') {
          const price = pickOne([15, 20, 25]);
          const fixed = pickOne([40, 60, 80]);
          const ans = pt * price + fixed;
          const opt = buildOptions(ans, [pt * price, pa * price + fixed, Math.round((pb + pa) / 2) * price + fixed], 'S/');
          return {
            title: 'Vía tangente y costo de obra',
            unit: 'S/',
            params: { r: Math.max(3, Math.round(ba / 2)) },
            prompt: `${lead} Si pavimentar PT cuesta S/ ${price} el metro más S/ ${fixed} de señalización, ¿cuál es el costo total?`,
            answerNum: ans,
            answerRaw: String(ans),
            hint: `${rel.hint}PA = ${pb} + ${ba} = ${pa} m → PT = √(${pb}×${pa}) = ${pt} m. Costo = ${pt}×${price} + ${fixed} = S/ ${ans}.`,
            ...opt,
          };
        }

        if (targetId === 'suma') {
          const ans = pt + pb;
          const opt = buildOptions(ans, [pt, pa, pt + ba], 'm');
          return {
            title: 'Tramos exteriores tangente y secante',
            params: { r: Math.max(3, Math.round(ba / 2)) },
            prompt: `${lead} Calcula la suma de los tramos exteriores PT + PB.`,
            answerNum: ans,
            answerRaw: String(ans),
            hint: `${rel.hint}PA = ${pa} m → PT = √(${pb}×${pa}) = ${pt} m. Luego PT + PB = ${pt} + ${pb} = ${ans} m.`,
            ...opt,
          };
        }

        const opt = buildOptions(pt, [Math.round((pb + pa) / 2), pa, pt + 2], 'm');
        return {
          params: { r: Math.max(3, Math.round(ba / 2)) },
          prompt: `${lead} ¿Cuánto mide el segmento tangente PT?`,
          answerNum: pt,
          answerRaw: String(pt),
          hint: `${rel.hint}Secante total PA = ${pb} + ${ba} = ${pa} m → PT = √(${pb}×${pa}) = ${pt} m.`,
          ...opt,
        };
      },
    },

    // 10. [NUEVA] Circunferencia · Teorema de Cuerdas y Pitot
    {
      tplId: 'circ_cuerdas_pitot',
      topic: 'Circunferencia',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['cuerdas_tramo', 'cuerdas_total', 'pitot_perim'],
      title: 'Cuerdas secantes y teorema de Pitot',
      graphKey: 'circunferencia',
      unit: 'cm',
      tex: 'AP\\cdot PB = CP\\cdot PD,\\; a + c = b + d',
      build({ isDeco, targetId, clueMode }) {
        if (targetId === 'pitot_perim') {
          const a = pickOne([6, 8, 9, 10, 12]);
          const c = pickOne([7, 10, 11, 13, 14].filter((v) => v !== a));
          const sum = a + c;
          const perim = 2 * sum;
          const rel = describeRelation('un lado', a, 'su lado opuesto', c, 'm', clueMode);
          const lead = storyText(
            isDeco,
            `${pickOne(STORY_BANK.personas)} cerca un parque circular con cuatro tramos rectos que tocan el borde circular; se sabe que ${rel.text}.`,
            `Un cuadrilátero está circunscrito a una circunferencia y se sabe que ${rel.text}.`
          );
          const opt = buildOptions(perim, [sum, perim + 4, perim - 4], 'm');
          return {
            title: 'Perímetro circunscrito (Teorema de Pitot)',
            unit: 'm',
            tex: 'a + c = b + d,\\; P = 2(a + c)',
            params: { r: 4 },
            prompt: `${lead} ¿Cuál es el perímetro total del cuadrilátero?`,
            answerNum: perim,
            answerRaw: String(perim),
            hint: `${rel.hint}Por Pitot, los otros dos lados también suman ${sum} m. Perímetro = 2(${sum}) = ${perim} m.`,
            ...opt,
          };
        }

        const [ap, pb, cp, pd] = pickOne([
          [4, 9, 6, 6],
          [3, 12, 4, 9],
          [6, 8, 4, 12],
          [5, 12, 6, 10],
          [4, 15, 6, 10],
          [8, 9, 6, 12],
          [4, 10, 5, 8],
        ]);
        const rel = describeRelation('el tramo AP', ap, 'el tramo PB', pb, 'cm', clueMode);
        const lead = storyText(
          isDeco,
          `Dos varillas rectas AB y CD se cruzan en P dentro de un aro circular; ${rel.text} y CP = ${cp} cm.`,
          `En una circunferencia, dos cuerdas AB y CD se intersecan en P de modo que ${rel.text} y CP = ${cp} cm.`
        );

        if (targetId === 'cuerdas_total') {
          const cd = cp + pd;
          const opt = buildOptions(cd, [pd, ap + pb, cd + 2], 'cm');
          return {
            title: 'Longitud total de una cuerda',
            tex: 'AP\\cdot PB = CP\\cdot PD',
            params: { r: 5 },
            prompt: `${lead} ¿Cuánto mide la cuerda completa CD?`,
            answerNum: cd,
            answerRaw: String(cd),
            hint: `${rel.hint}Por cuerdas: ${ap}×${pb} = ${cp}×PD → PD = ${pd} cm. Luego CD = ${cp} + ${pd} = ${cd} cm.`,
            ...opt,
          };
        }

        const opt = buildOptions(pd, [cp + pd, Math.abs(ap - pb) + cp, pd + 2], 'cm');
        return {
          title: 'Teorema de las cuerdas',
          tex: 'AP\\cdot PB = CP\\cdot PD',
          params: { r: 5 },
          prompt: `${lead} ¿Cuánto mide el segmento PD?`,
          answerNum: pd,
          answerRaw: String(pd),
          hint: `${rel.hint}Por teorema de cuerdas: ${ap}×${pb} = ${cp}×PD → PD = ${ap * pb}/${cp} = ${pd} cm.`,
          ...opt,
        };
      },
    },

    // 11. Áreas Planas · Región rectangular compuesta
    {
      tplId: 'area_patio_compuesto',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['area_neta', 'costo', 'costo_desc'],
      title: 'Área neta de región rectangular',
      graphKey: 'cuadrilatero',
      unit: 'S/',
      tex: 'A_{\\text{neta}} = L\\cdot W - s^2',
      build({ isDeco, targetId, clueMode }) {
        const L = pickOne([12, 14, 16, 18]);
        const W = pickOne([6, 8, 9, 10]);
        const s = pickOne([2, 3, 4, 5]);
        const aTot = L * W;
        const aNet = aTot - s * s;
        const rel = describeRelation('el largo', L, 'el ancho', W, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `${pickOne(STORY_BANK.personas)} remodela ${pickOne(STORY_BANK.terrenos)} rectangular donde ${rel.text}, dejando al centro una losa cuadrada de ${s} m de lado.`,
          `Un rectángulo donde ${rel.text} tiene en su interior un cuadrado recortado de ${s} m de lado.`
        );

        if (targetId === 'area_neta') {
          const opt = buildOptions(aNet, [aTot, aTot - 4 * s, aTot + s * s], 'm²');
          return {
            title: 'Área libre en rectángulo con recorte',
            unit: 'm²',
            params: { a: L, b: W, h: W },
            prompt: `${lead} ¿Cuál es el área de la región libre?`,
            answerNum: aNet,
            answerRaw: String(aNet),
            hint: `${rel.hint}Área total = ${L}×${W} = ${aTot} m². Restando ${s}² = ${s * s} m² quedan ${aNet} m².`,
            ...opt,
          };
        }

        if (targetId === 'costo_desc') {
          const price = pickOne([20, 30, 40]);
          const disc = pickOne([10, 20]);
          const gross = aNet * price;
          const ans = (gross * (100 - disc)) / 100;
          const opt = buildOptions(ans, [gross, (aTot * price * (100 - disc)) / 100, ans + price * 2], 'S/');
          return {
            title: 'Área neta con descuento en material',
            params: { a: L, b: W, h: W },
            prompt: `${lead} Si el área libre se cubre con césped a S/ ${price} el m² y dan un ${disc}% de descuento, ¿cuánto se paga?`,
            answerNum: ans,
            answerRaw: String(ans),
            hint: `${rel.hint}Área libre = ${aTot} − ${s * s} = ${aNet} m². Sin descuento: S/ ${gross}; con ${disc}% menos: S/ ${ans}.`,
            ...opt,
          };
        }

        const price = pickOne([20, 25, 30]);
        const ans = aNet * price;
        const opt = buildOptions(ans, [aTot * price, (aTot - 4 * s) * price, (aTot + s * s) * price], 'S/');
        return {
          title: 'Área libre y presupuesto de acabado',
          params: { a: L, b: W, h: W },
          prompt: `${lead} Si el resto se cubre con césped sintético a S/ ${price} por m², ¿cuál es el gasto total?`,
          answerNum: ans,
          answerRaw: String(ans),
          hint: `${rel.hint}Área total = ${aTot} m² → Área libre = ${aTot} − ${s * s} = ${aNet} m². Total = ${aNet}×${price} = S/ ${ans}.`,
          ...opt,
        };
      },
    },

    // 12. Áreas Planas · Sector y corona circular
    {
      tplId: 'area_sector_corona',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['sector_corona', 'corona_total', 'sector_ext'],
      title: 'Sector y corona circular',
      graphKey: 'sector_circular',
      unit: 'm²',
      tex: 'A = \\frac{\\pi(R^2 - r^2)\\theta}{360^\\circ}',
      build({ isDeco, targetId, clueMode }) {
        const [R, r, angle] = pickOne([
          [6, 4, 90],
          [8, 4, 90],
          [10, 6, 90],
          [12, 8, 90],
          [6, 3, 120],
          [9, 6, 120],
          [12, 6, 120],
          [8, 6, 180],
          [10, 8, 180],
          [10, 6, 180],
        ]);
        const fullRing = R * R - r * r;
        const rel = describeRelation('el radio exterior R', R, 'el radio interior r', r, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `En ${pickOne(STORY_BANK.plazas)} circular, una pileta central queda rodeada por un paseo en anillo donde ${rel.text}.`,
          `Dos circunferencias concéntricas forman una corona circular donde ${rel.text}.`
        );

        if (targetId === 'corona_total') {
          const ansStr = `${fullRing}π`;
          const opt = buildOptions(ansStr, [`${R * R}π`, `${(R - r) * (R - r)}π`, `${R * R + r * r}π`], 'm²');
          return {
            title: 'Área exacta de una corona circular',
            tex: 'A = \\pi(R^2 - r^2)',
            params: { r: R, r2: r, angle: 360 },
            prompt: `${lead} ¿Cuál es el área exacta de todo el anillo?`,
            answerNum: fullRing * Math.PI,
            answerRaw: ansStr,
            hint: `${rel.hint}Corona = π(${R}² − ${r}²) = π(${R * R} − ${r * r}) = ${ansStr} m².`,
            ...opt,
          };
        }

        if (targetId === 'sector_ext') {
          const coef = (R * R * angle) / 360;
          const ansStr = `${coef}π`;
          const opt = buildOptions(ansStr, [`${R * R}π`, `${((fullRing) * angle) / 360}π`, `${2 * coef}π`], 'm²');
          return {
            title: 'Área de un sector circular',
            tex: 'A = \\frac{\\pi R^2\\theta}{360^\\circ}',
            params: { r: R, r2: 0, angle },
            prompt: `${lead} Si solo consideras el círculo grande de radio R, ¿cuál es el área exacta de un sector de ${angle}°?`,
            answerNum: coef * Math.PI,
            answerRaw: ansStr,
            hint: `${rel.hint}Sector = π(${R}²)(${angle}°/360°) = ${R * R}π / ${360 / angle} = ${ansStr} m².`,
            ...opt,
          };
        }

        const ansCoef = (fullRing * angle) / 360;
        const ansStr = `${ansCoef}π`;
        const dOuter = (R * R * angle) / 360;
        const dWrong = Math.max(1, Math.round(((R - r) * (R - r) * angle) / 360));
        const opt = buildOptions(ansStr, [`${dOuter}π`, `${dWrong}π`, `${fullRing}π`], 'm²');
        return {
          title: 'Sector de corona circular',
          params: { r: R, r2: r, angle },
          prompt: `${lead} Si solo se pavimenta un sector de ${angle}° del anillo, ¿cuál es el área exacta pavimentada?`,
          answerNum: ansCoef * Math.PI,
          answerRaw: ansStr,
          hint: `${rel.hint}Corona = ${fullRing}π m². Fracción ${angle}°/360° = 1/${360 / angle} → ${ansStr} m².`,
          ...opt,
        };
      },
    },

    // 13. Áreas Planas · Rombo, relación de áreas y figura recortada
    {
      tplId: 'area_rombo_relaciones',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['rombo', 'ceviana', 'cuad_circ'],
      title: 'Rombo, reparto de áreas y recorte circular',
      graphKey: 'cuadrilatero',
      unit: 'm²',
      tex: 'A_{\\diamond} = \\frac{D\\cdot d}{2},\\; \\frac{A_1}{A_2} = \\frac{m}{n}',
      build({ isDeco, targetId, clueMode }) {
        if (targetId === 'ceviana') {
          const [m, n] = pickOne([[1, 2], [2, 3], [1, 3], [3, 4], [2, 5]]);
          const unitArea = pickOne([6, 8, 10, 12, 15]);
          const total = (m + n) * unitArea;
          const big = n * unitArea;
          const small = m * unitArea;
          const askBig = pickOne([true, false]);
          const ans = askBig ? big : small;
          const lead = storyText(
            isDeco,
            `${pickOne(STORY_BANK.personas)} divide un terreno triangular de ${total} m² con un cerco desde un vértice hasta el lado opuesto, partiéndolo en relación de ${m} a ${n}.`,
            `En un triángulo de ${total} m² de área se traza una ceviana que divide a la base en dos segmentos en relación de ${m} a ${n}.`
          );
          const opt = buildOptions(ans, [askBig ? small : big, total / 2, ans + unitArea], 'm²');
          return {
            title: 'Relación de áreas por ceviana',
            graphKey: 'triangulo_oblicuo',
            tex: '\\frac{A_1}{A_2} = \\frac{m}{n}',
            params: { a: 6, b: 7, c: m + n },
            prompt: `${lead} ¿Cuál es el área de la región ${askBig ? 'mayor' : 'menor'}?`,
            answerNum: ans,
            answerRaw: String(ans),
            hint: `Misma altura → áreas proporcionales: ${m}k + ${n}k = ${total} → k = ${unitArea}. Región pedida = ${ans} m².`,
            ...opt,
          };
        }

        if (targetId === 'cuad_circ') {
          const r = pickOne([3, 4, 5, 6, 8]);
          const L = 2 * r;
          const eq = describeScalar('el lado del cuadrado', L, 'cm', clueMode === 'directo' ? 'directo' : 'equivalencia');
          const sq = L * L;
          const cir = r * r;
          const ansStr = `${sq} - ${cir}π`;
          const lead = storyText(
            isDeco,
            `De una plancha cuadrada donde ${eq.text}, ${pickOne(STORY_BANK.personas).toLowerCase()} recorta el círculo más grande posible.`,
            `Dentro de un cuadrado donde ${eq.text} se inscribe un círculo.`
          );
          const opt = buildOptions(ansStr, [`${sq} - ${2 * r}π`, `${sq} - ${sq}π`, `${cir} - ${r}π`], 'cm²');
          return {
            title: 'Área sobrante entre cuadrado y círculo',
            graphKey: 'circunferencia',
            unit: 'cm²',
            tex: 'A_{\\text{sobra}} = L^2 - \\pi r^2',
            params: { r },
            prompt: `${lead} ¿Cuál es el área exacta de la región exterior al círculo?`,
            answerNum: sq - cir * Math.PI,
            answerRaw: ansStr,
            hint: `${eq.hint}Cuadrado = ${L}² = ${sq} cm²; radio r = ${L}/2 = ${r} cm → círculo = ${cir}π cm². Sobra: (${ansStr}) cm².`,
            ...opt,
          };
        }

        const D = pickOne([12, 16, 18, 20, 24]);
        const d = pickOne([6, 8, 10, 12].filter((v) => v < D));
        const qty = isDeco ? pickOne([1, 4, 5]) : 1;
        const a1 = (D * d) / 2;
        const ans = a1 * qty;
        const rel = describeRelation('la diagonal mayor', D, 'la diagonal menor', d, 'cm', clueMode);
        const lead = storyText(
          isDeco,
          qty > 1
            ? `${pickOne(STORY_BANK.personas)} coloca ${qty} baldosas iguales en forma de rombo, donde ${rel.text}.`
            : `${pickOne(STORY_BANK.personas)} corta un espejo en forma de rombo donde ${rel.text}.`,
          `En un rombo, ${rel.text}.`
        );
        const opt = buildOptions(ans, [D * d * qty, (D + d) * qty, Math.max(4, Math.round(ans / 2))], 'cm²');
        return {
          title: qty > 1 ? 'Área total de baldosas en rombo' : 'Área de un rombo',
          unit: 'cm²',
          tex: 'A = \\frac{D\\cdot d}{2}',
          params: { a: Math.round(D / 2), b: Math.round(d / 2), h: Math.round(d / 2) },
          prompt: `${lead} ¿Cuál es el área ${qty > 1 ? 'total cubierta' : 'del rombo'}?`,
          answerNum: ans,
          answerRaw: String(ans),
          hint: `${rel.hint}Área de 1 rombo = (${D}×${d})/2 = ${a1} cm²${qty > 1 ? ` → ×${qty} = ${ans} cm²` : ''}.`,
          ...opt,
        };
      },
    },

    // 14. Áreas Planas · Equilátero, Polígono regular y Herón
    {
      tplId: 'area_poligono_heron',
      topic: 'Áreas de Regiones Planas',
      levels: ['esencial', 'intermedio', 'avanzado', 'deco'],
      targets: ['equilatero', 'poligono_reg', 'heron'],
      title: 'Área de triángulo equilátero, polígono y Herón',
      graphKey: 'poligono',
      unit: 'm²',
      tex: 'A_{\\text{eq}} = \\frac{L^2\\sqrt{3}}{4},\\; A = \\frac{P\\cdot ap}{2}',
      build({ isDeco, targetId, clueMode }) {
        if (targetId === 'equilatero') {
          const L = pickOne([4, 6, 8, 10, 12]);
          const sc = describeScalar('el lado del triángulo equilátero', L, 'cm', clueMode);
          const coef = (L * L) / 4;
          const ansStr = `${coef}√3`;
          const lead = storyText(
            isDeco,
            `${pickOne(STORY_BANK.personas)} corta una señal en forma de triángulo equilátero donde ${sc.text}.`,
            `Se tiene un triángulo equilátero en el que ${sc.text}.`
          );
          const opt = buildOptions(ansStr, [`${L * L}√3`, `${2 * coef}√3`, `${3 * L}√3`], 'cm²');
          return {
            title: 'Área de un triángulo equilátero',
            graphKey: 'triangulo_oblicuo',
            unit: 'cm²',
            tex: 'A = \\frac{L^2\\sqrt{3}}{4}',
            params: { a: L, b: L, c: L },
            prompt: `${lead} Calcula su área exacta.`,
            answerNum: coef * Math.sqrt(3),
            answerRaw: ansStr,
            hint: `${sc.hint}Área = (${L}²√3)/4 = ${ansStr} cm².`,
            ...opt,
          };
        }

        if (targetId === 'heron') {
          const [a, b, c, p, area] = pickOne([
            [5, 5, 6, 8, 12],
            [10, 10, 12, 16, 48],
            [13, 13, 10, 18, 60],
            [13, 14, 15, 21, 84],
            [15, 15, 18, 24, 108],
          ]);
          const lead = storyText(
            isDeco,
            `${pickOne(STORY_BANK.personas)} mide un terreno triangular cuyos bordes miden ${a} m, ${b} m y ${c} m.`,
            `Un triángulo tiene lados de ${a} m, ${b} m y ${c} m.`
          );
          const opt = buildOptions(area, [2 * area, a + b + c, Math.round(area * 0.75)], 'm²');
          return {
            title: 'Área triangular con tres lados (Herón)',
            graphKey: 'triangulo_oblicuo',
            tex: 'A = \\sqrt{p(p-a)(p-b)(p-c)}',
            params: { a, b, c },
            prompt: `${lead} ¿Cuál es su área exacta?`,
            answerNum: area,
            answerRaw: String(area),
            hint: `Semiperímetro p = (${a}+${b}+${c})/2 = ${p} m. Por Herón: √(${p}×${p - a}×${p - b}×${p - c}) = ${area} m².`,
            ...opt,
          };
        }

        const [n, name] = pickOne([
          [5, 'pentágono regular'],
          [6, 'hexágono regular'],
          [8, 'octógono regular'],
          [10, 'decágono regular'],
        ]);
        const side = pickOne([4, 6, 8, 10]);
        const ap = pickOne([3, 5, 7, 9]);
        const perim = n * side;
        const area = (perim * ap) / 2;
        const rel = describeRelation('su lado', side, 'su apotema', ap, 'm', clueMode);
        const lead = storyText(
          isDeco,
          `El piso de un quiosco tiene forma de ${name} donde ${rel.text}.`,
          `En un ${name}, ${rel.text}.`
        );
        const opt = buildOptions(area, [perim * ap, side * ap, area + perim], 'm²');
        return {
          title: 'Área de un polígono regular',
          tex: 'A = \\frac{n\\cdot a\\cdot ap}{2}',
          params: { n, a: side },
          prompt: `${lead} ¿Cuál es su área total?`,
          answerNum: area,
          answerRaw: String(area),
          hint: `${rel.hint}Perímetro P = ${n}×${side} = ${perim} m → Área = (${perim}×${ap})/2 = ${area} m².`,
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
