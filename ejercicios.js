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

    /* ==================== GENERADOR COMBINABLE DE PROBLEMAS DECO ==================== */

  const PROBLEM_TOPICS = [
    'Segmentos y Ángulos',
    'Triángulos',
    'Polígonos y Cuadriláteros',
    'Circunferencia',
    'Áreas de Regiones Planas',
    'Geometría del Espacio',
  ];

  const LEVEL_META = {
    esencial: { label: 'Esencial', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
    intermedio: { label: 'Intermedio', cls: 'bg-sky-500/15 text-sky-600 dark:text-sky-400' },
    avanzado: { label: 'Avanzado', cls: 'bg-violet-500/15 text-violet-600 dark:text-violet-400' },
    deco: { label: 'DECO', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  };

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

  function formatWithUnit(val, unit) {
    const s = String(val);
    if (!unit) return s;
    if (unit === 'S/') return `S/ ${s}`;
    if (unit === '°') return `${s}°`;
    return `${s} ${unit}`;
  }

  function buildOptions(correctVal, rawDistractors, unit) {
    const letters = ['A', 'B', 'C', 'D'];
    const cStr = String(correctVal);
    const correctLabel = formatWithUnit(cStr, unit);
    const seen = new Set([correctLabel]);
    const pool = [{ label: correctLabel, raw: cStr, isCorrect: true }];

    for (const d of rawDistractors) {
      const dStr = String(d);
      const label = formatWithUnit(dStr, unit);
      if (!seen.has(label) && pool.length < 4) {
        seen.add(label);
        pool.push({ label, raw: dStr, isCorrect: false });
      }
    }

    let step = 1;
    const sufMatch = cStr.match(/^(\d+(?:\.\d+)?)(π|√2|√3)$/);
    const baseNum = parseFloat(cStr);
    while (pool.length < 4) {
      let fallback;
      if (sufMatch) {
        fallback = `${Math.max(1, Math.round(parseFloat(sufMatch[1]) + step * 2))}${sufMatch[2]}`;
      } else if (Number.isFinite(baseNum) && !cStr.includes('π') && !cStr.includes('√')) {
        fallback = String(Math.max(1, Math.round(baseNum + step * 3)));
      } else {
        fallback = `${cStr} + ${step}`;
      }
      const label = formatWithUnit(fallback, unit);
      if (!seen.has(label)) {
        seen.add(label);
        pool.push({ label, raw: fallback, isCorrect: false });
      }
      step += 1;
    }

    const mixed = shuffle(pool).map((opt, idx) => ({ ...opt, letter: letters[idx] }));
    const correctIndex = mixed.findIndex((o) => o.isCorrect);
    return { options: mixed, correctIndex, answerLabel: correctLabel };
  }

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

  let nextProblemUid = 1;

  function generateProblem(topic = 'todos', level = 'todos', forcedTplId = null) {
    const tNorm = String(topic || 'todos').toLowerCase();
    const lNorm = String(level || 'todos').toLowerCase();

    let candidates = PROBLEM_TEMPLATES;
    if (forcedTplId) {
      const exact = PROBLEM_TEMPLATES.find((t) => t.tplId === forcedTplId);
      candidates = exact ? [exact] : PROBLEM_TEMPLATES;
    } else {
      let filtered = PROBLEM_TEMPLATES.filter((t) => {
        const okTopic = tNorm === 'todos' || t.topic.toLowerCase() === tNorm;
        const okLevel = lNorm === 'todos' || t.levels.includes(lNorm);
        return okTopic && okLevel;
      });
      if (!filtered.length && tNorm !== 'todos') {
        filtered = PROBLEM_TEMPLATES.filter((t) => t.topic.toLowerCase() === tNorm);
      }
      if (!filtered.length) filtered = PROBLEM_TEMPLATES;
      candidates = filtered;
    }

    const tpl = pickOne(candidates);
    const assignedLevel = lNorm !== 'todos' && tpl.levels.includes(lNorm) ? lNorm : pickOne(tpl.levels);
    const isDeco = assignedLevel === 'deco' ? true : Math.random() < 0.35;
    const combo = pickFreshCombo(tpl, assignedLevel);
    rememberKey(combo.key);

    const built = tpl.build({
      level: assignedLevel,
      isDeco,
      targetId: combo.targetId,
      clueMode: combo.clueMode,
    });

    return {
      id: nextProblemUid++,
      tplId: tpl.tplId,
      topic: tpl.topic,
      level: assignedLevel,
      title: built.title || tpl.title,
      graphKey: built.graphKey || tpl.graphKey,
      unit: built.unit || tpl.unit,
      tex: built.tex || tpl.tex,
      params: built.params,
      prompt: built.prompt,
      answerNum: built.answerNum,
      answerRaw: built.answerRaw,
      answerLabel: built.answerLabel,
      options: built.options,
      correctIndex: built.correctIndex,
      hint: built.hint,
    };
  }

  const EXERCISES = [];



       /* ==================== FORMULARIO KATEX ==================== */

  const FORMULA_LEVEL_META = {
    1: { label: 'Esencial', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
    2: { label: 'Intermedio', cls: 'bg-sky-500/15 text-sky-600 dark:text-sky-400' },
    3: { label: 'Avanzado', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  };

  const FORMULAS = [
    // 1. Segmentos
    { cat: '1. Segmentos', level: 1, name: 'Adición de segmentos consecutivos', graphKey: 'segmentos', params: { a: 3, b: 5 }, tex: 'AB + BC = AC' },
    { cat: '1. Segmentos', level: 1, name: 'Sustracción de segmentos', graphKey: 'segmentos', params: { a: 3, b: 7 }, tex: 'BC = AC - AB' },
    { cat: '1. Segmentos', level: 1, name: 'Punto medio de un segmento', graphKey: 'segmentos', params: { a: 4, b: 4 }, tex: 'AM = MB = \\frac{AB}{2}' },
    { cat: '1. Segmentos', level: 2, name: 'Distancia entre puntos medios', graphKey: 'segmentos', params: { a: 4, b: 6 }, tex: 'MN = \\frac{AB + BC}{2} = \\frac{AC}{2}' },
    { cat: '1. Segmentos', level: 2, name: 'División interna en una razón dada', graphKey: 'segmentos', params: { a: 2, b: 6 }, tex: '\\frac{AP}{PB} = \\frac{m}{n}' },
    { cat: '1. Segmentos', level: 2, name: 'Segmentos consecutivos proporcionales', graphKey: 'segmentos', params: { a: 2, b: 4, c: 6 }, tex: '\\frac{AB}{a} = \\frac{BC}{b} = \\frac{CD}{c} = k' },
    { cat: '1. Segmentos', level: 3, name: 'Cuaterna armónica', graphKey: 'segmentos', params: { a: 2, b: 1, c: 3 }, tex: '\\frac{AB}{BC} = \\frac{AD}{CD}' },
    { cat: '1. Segmentos', level: 3, name: 'Relación de Descartes', graphKey: 'segmentos', params: { a: 2, b: 1, c: 3 }, tex: '\\frac{1}{AB} + \\frac{1}{AD} = \\frac{2}{AC}' },
    { cat: '1. Segmentos', level: 3, name: 'Relación de Newton', graphKey: 'segmentos', params: { a: 3, b: 1, c: 5 }, tex: 'OC^2 = OB \\cdot OD' },

        // 2. Ángulos y Paralelas
    { cat: '2. Ángulos y Paralelas', level: 1, name: 'Ángulos complementarios', graphKey: 'angulos', params: { angle: 30, beta: 60 }, tex: '\\alpha + \\beta = 90^\\circ \\\\ C(\\alpha) = 90^\\circ - \\alpha' },
    { cat: '2. Ángulos y Paralelas', level: 1, name: 'Ángulos suplementarios', graphKey: 'angulos', params: { angle: 60, beta: 120 }, tex: '\\alpha + \\beta = 180^\\circ \\\\ S(\\alpha) = 180^\\circ - \\alpha' },
    { cat: '2. Ángulos y Paralelas', level: 1, name: 'Bisectriz de un ángulo', graphKey: 'angulos', params: { angle: 80 }, tex: 'm\\angle AOM = m\\angle MOB = \\frac{\\theta}{2}' },
    { cat: '2. Ángulos y Paralelas', level: 2, name: 'Conjugados internos entre paralelas', graphKey: 'angulos', params: { angle: 70, beta: 110 }, tex: '\\alpha + \\beta = 180^\\circ' },
    { cat: '2. Ángulos y Paralelas', level: 2, name: 'Alternos internos y correspondientes', graphKey: 'angulos', params: { angle: 55 }, tex: '\\alpha = \\beta' },
    { cat: '2. Ángulos y Paralelas', level: 2, name: 'Propiedad del serrucho simple', graphKey: 'angulos', params: { angle: 35, beta: 45 }, tex: 'x = \\alpha + \\beta' },
    { cat: '2. Ángulos y Paralelas', level: 2, name: 'Suplemento y complemento reiterado', graphKey: 'angulos', params: { angle: 40, beta: 50 }, tex: 'CC_{2k}(\\alpha) = \\alpha \\\\ S(\\alpha) - C(\\alpha) = 90^\\circ' },
    { cat: '2. Ángulos y Paralelas', level: 3, name: 'Regla del serrucho generalizada', graphKey: 'angulos', params: { angle: 30, beta: 40 }, tex: '\\alpha + \\beta + \\theta = x + y' },
    { cat: '2. Ángulos y Paralelas', level: 3, name: 'Escalera de ángulos entre paralelas', graphKey: 'angulos', params: { angle: 30, beta: 50 }, tex: '\\alpha_1 + \\alpha_2 + \\dots + \\alpha_n = 180^\\circ' },


    // 3. Triángulos y Propiedades
    { cat: '3. Triángulos y Propiedades', level: 1, name: 'Suma de ángulos internos', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 6, c: 7 }, tex: '\\alpha + \\beta + \\theta = 180^\\circ' },
    { cat: '3. Triángulos y Propiedades', level: 1, name: 'Suma de ángulos externos', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 6, c: 7 }, tex: 'x + y + z = 360^\\circ' },
    { cat: '3. Triángulos y Propiedades', level: 1, name: 'Teorema del ángulo exterior', graphKey: 'triangulo_oblicuo', params: { a: 4, b: 5, c: 6 }, tex: 'x = \\alpha + \\beta' },
    { cat: '3. Triángulos y Propiedades', level: 2, name: 'Desigualdad triangular (Existencia)', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 7, c: 9 }, tex: '|a - b| < c < a + b' },
    { cat: '3. Triángulos y Propiedades', level: 2, name: 'Propiedad del búmeran', graphKey: 'cuadrilatero', params: { a: 4, b: 5, c: 6, d: 3 }, tex: 'x = \\alpha + \\beta + \\theta' },
    { cat: '3. Triángulos y Propiedades', level: 2, name: 'Propiedad de la mariposa', graphKey: 'triangulo_oblicuo', params: { a: 4, b: 5, c: 6 }, tex: '\\alpha + \\beta = \\theta + \\omega' },
    { cat: '3. Triángulos y Propiedades', level: 2, name: 'Propiedad del pescadito', graphKey: 'cuadrilatero', params: { a: 5, b: 5, c: 4, d: 4 }, tex: '\\alpha + \\beta = x + y' },
    { cat: '3. Triángulos y Propiedades', level: 3, name: 'Naturaleza del triángulo según lado mayor', graphKey: 'triangulo_oblicuo', params: { a: 4, b: 5, c: 8 }, tex: 'c^2 < a^2 + b^2 \\; (\\text{acutángulo}) \\\\ c^2 > a^2 + b^2 \\; (\\text{obtusángulo})' },
    { cat: '3. Triángulos y Propiedades', level: 3, name: 'Teorema del punto interior y semiperímetro', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 7, c: 9 }, tex: 'p < PA + PB + PC < 2p' },

    // 4. Líneas Notables y Congruencia
    { cat: '4. Líneas Notables y Congruencia', level: 1, name: 'Ángulo entre dos bisectrices interiores', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 7, c: 8 }, tex: 'x = 90^\\circ + \\frac{\\theta}{2}' },
    { cat: '4. Líneas Notables y Congruencia', level: 1, name: 'Mediana relativa a la hipotenusa', graphKey: 'triangulo_rect', params: { a: 6, b: 8, c: 10 }, tex: 'BM = \\frac{AC}{2}' },
    { cat: '4. Líneas Notables y Congruencia', level: 1, name: 'Teorema de la base media', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 8, c: 10 }, tex: 'MN \\parallel AC, \\quad MN = \\frac{AC}{2}' },
    { cat: '4. Líneas Notables y Congruencia', level: 2, name: 'Ángulo entre dos bisectrices exteriores', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 6, c: 7 }, tex: 'x = 90^\\circ - \\frac{\\theta}{2}' },
    { cat: '4. Líneas Notables y Congruencia', level: 2, name: 'Ángulo entre bisectriz interior y exterior', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 7, c: 8 }, tex: 'x = \\frac{\\theta}{2}' },
    { cat: '4. Líneas Notables y Congruencia', level: 2, name: 'Teorema de la bisectriz y mediatriz', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 5, c: 6 }, tex: 'PA = PB, \\quad MA = MB' },
    { cat: '4. Líneas Notables y Congruencia', level: 2, name: 'Propiedad del baricentro', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 7, c: 9 }, tex: 'BG = 2 \\cdot GM, \\quad BG = \\frac{2}{3}BM' },
    { cat: '4. Líneas Notables y Congruencia', level: 3, name: 'Ángulo entre altura y bisectriz interior', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 8, c: 9 }, tex: 'x = \\frac{|\\alpha - \\beta|}{2}' },
    { cat: '4. Líneas Notables y Congruencia', level: 3, name: 'Recta de Euler', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 7, c: 8 }, tex: 'HG = 2 \\cdot GO, \\quad BH = 2 \\cdot OM' },

    // 5. Polígonos
    {
      cat: '5. Polígonos', level: 1, kind: 'Fórmula',
      name: 'Suma de ángulos internos', graphKey: 'poligono', params: { n: 5, a: 4 },
      tex: 'S_i = 180^\\circ(n - 2)',
      explanation: 'Permite calcular cuánto suman todos los ángulos interiores de cualquier polígono convexo (o simple) según su cantidad de lados. Donde Sᵢ = suma de ángulos internos y n = número de lados del polígono.',
      proof: '1) Elige un vértice cualquiera del polígono de n lados. 2) Traza las (n − 3) diagonales posibles desde ese vértice. 3) El polígono queda dividido en (n − 2) triángulos sin traslape, y como cada triángulo suma 180°, el total es 180°(n − 2).',
      tips: 'Recuerda que la fórmula depende SOLO del número de lados n, sin importar si el polígono es regular o irregular. Si te piden el número de lados a partir de Sᵢ, divide Sᵢ/180° y suma 2.'
    },
    {
      cat: '5. Polígonos', level: 1, kind: 'Propiedad',
      name: 'Suma de ángulos externos (convexo)', graphKey: 'poligono', params: { n: 4, a: 4 },
      tex: 'S_e = 360^\\circ',
      explanation: 'En todo polígono convexo, si tomas exactamente un ángulo exterior en cada vértice, su suma siempre vale 360° sin importar cuántos lados tenga. Donde Sₑ = suma de ángulos externos.',
      proof: '1) En cada uno de los n vértices, el ángulo interior iₖ y su exterior eₖ forman par lineal: iₖ + eₖ = 180°. 2) Sumando en los n vértices: Sᵢ + Sₑ = 180°n. 3) Sustituyendo Sᵢ = 180°(n − 2) resulta Sₑ = 180°n − 180°n + 360° = 360°.',
      tips: 'Error típico: creer que Sₑ cambia con n. Siempre es 360° en polígonos convexos (siempre que tomes uno por vértice).'
    },
    {
      cat: '5. Polígonos', level: 1, kind: 'Fórmula',
      name: 'Número total de diagonales', graphKey: 'poligono', params: { n: 5, a: 4 },
      tex: 'D = \\frac{n(n - 3)}{2}',
      explanation: 'Calcula el total de segmentos que unen pares de vértices no consecutivos en un polígono de n lados. Donde D = número total de diagonales y n = número de lados.',
      proof: '1) Desde cada uno de los n vértices salen (n − 3) diagonales (se excluyen el propio vértice y sus 2 vecinos). 2) Al multiplicar n(n − 3), cada diagonal queda contada dos veces (ida y vuelta). 3) Dividiendo entre 2 se obtiene n(n − 3)/2.',
      tips: 'Cuando el problema dice "si se aumenta en k lados, el número de diagonales aumenta en...", plantea D(n+k) − D(n) = dato y evita olvidar el denominador 2.'
    },
    {
      cat: '5. Polígonos', level: 2, kind: 'Fórmula',
      name: 'Ángulo interior (equiángulo y regular)', graphKey: 'poligono', params: { n: 6, a: 4 },
      tex: 'i = \\frac{180^\\circ(n - 2)}{n}',
      explanation: 'Da la medida exacta de cada ángulo interior cuando todos los ángulos del polígono son iguales (equiángulo o regular). Donde i = medida de un ángulo interior y n = número de lados.',
      proof: '1) En un polígono equiángulo de n lados, los n ángulos interiores miden igual (i). 2) Su suma es n·i = Sᵢ = 180°(n − 2). 3) Despejando i se obtiene 180°(n − 2)/n.',
      tips: 'Truco rápido de examen: muchas veces es más fácil hallar primero e = 360°/n y luego restar i = 180° − e, especialmente para despejar n.'
    },
    {
      cat: '5. Polígonos', level: 2, kind: 'Fórmula',
      name: 'Ángulo exterior y central (regular)', graphKey: 'poligono', params: { n: 6, a: 3 },
      tex: 'e = c = \\frac{360^\\circ}{n}',
      explanation: 'En un polígono equiángulo, cada ángulo exterior vale 360°/n; si además es regular, su ángulo central mide exactamente lo mismo que el exterior. Donde e = ángulo exterior, c = ángulo central y n = número de lados.',
      proof: '1) Como Sₑ = 360° y en un polígono equiángulo los n ángulos externos son iguales, cada uno mide e = 360°/n. 2) En un polígono regular, los n radios al centro forman n triángulos isósceles congruentes cuyo ángulo en el centro suma 360°, luego c = 360°/n.',
      tips: 'El ángulo central solo existe como valor único en polígonos regulares, mientras que e = 360°/n vale también para polígonos equiángulos no regulares.'
    },
    {
      cat: '5. Polígonos', level: 2, kind: 'Fórmula',
      name: 'Diagonales desde un vértice y medias totales', graphKey: 'poligono', params: { n: 5, a: 4 },
      tex: 'd_1 = n - 3, \\qquad D_m = \\frac{n(n - 1)}{2}',
      explanation: 'd₁ cuenta las diagonales que parten de un solo vértice, y Dₘ cuenta las diagonales medias totales (segmentos que unen los puntos medios de dos lados cualesquiera). Donde n = número de lados.',
      proof: '1) Un vértice no forma diagonal ni consigo mismo ni con sus 2 vértices adyacentes, por eso d₁ = n − 3. 2) Hay n puntos medios de lados y cada par distinto define una diagonal media, lo que da C(n, 2) = n(n − 1)/2.',
      tips: 'No confundas D = n(n − 3)/2 (entre vértices no vecinos) con Dₘ = n(n − 1)/2 (entre puntos medios de todos los lados, incluidos lados consecutivos).'
    },
    {
      cat: '5. Polígonos', level: 3, kind: 'Fórmula',
      name: 'Diagonales desde k vértices consecutivos', graphKey: 'poligono', params: { n: 6, a: 3 },
      tex: 'D_k = k \\cdot n - \\frac{(k + 1)(k + 2)}{2}',
      explanation: 'Calcula cuántas diagonales distintas se pueden trazar eligiendo únicamente k vértices consecutivos del polígono, sin contar dos veces las que los unen entre sí. Donde Dₖ = diagonales desde k vértices consecutivos, n = lados y k = vértices elegidos (k < n).',
      proof: '1) El 1.er vértice aporta (n − 3) diagonales; el 2.º aporta (n − 3); el 3.º aporta (n − 4) porque ya se contó la que va al 1.º, y así sucesivamente. 2) Sumando: k·n − [3 + 3 + 4 + ... + (k + 1)] = k·n − (k + 1)(k + 2)/2.',
      tips: 'Comprueba siempre la fórmula con k = 1: D₁ = n − 3·2/2 = n − 3. Si k ≥ n − 2 ya se trazaron todas las diagonales del polígono.'
    },
    {
      cat: '5. Polígonos', level: 3, kind: 'Fórmula',
      name: 'Diagonales medias desde k puntos consecutivos', graphKey: 'poligono', params: { n: 5, a: 4 },
      tex: 'D_{mk} = k \\cdot n - \\frac{k(k + 1)}{2}',
      explanation: 'Cuenta el número de diagonales medias distintas que parten desde k puntos medios de lados consecutivos. Donde Dₘₖ = diagonales medias desde k puntos consecutivos, n = número de lados y k = cantidad de puntos medios.',
      proof: '1) Desde el 1.er punto medio salen (n − 1) diagonales medias; desde el 2.º salen (n − 2) nuevas; desde el k-ésimo salen (n − k) nuevas. 2) Sumando los k términos: k·n − (1 + 2 + ... + k) = k·n − k(k + 1)/2.',
      tips: 'Fíjate en la diferencia clave con Dₖ: en diagonales medias se resta k(k + 1)/2, mientras que en diagonales de vértices se resta (k + 1)(k + 2)/2.'
    },
    {
      cat: '5. Polígonos', level: 3, kind: 'Teorema',
      name: 'Suma de ángulos en puntas de estrella', graphKey: 'poligono', params: { n: 5, a: 4 },
      tex: 'S = 180^\\circ(n - 4)',
      explanation: 'Da la suma de los ángulos agudos en las puntas de un polígono estrellado simple de n puntas (formado al prolongar los lados de un polígono convexo de n lados). Donde S = suma de los ángulos en las puntas y n = número de puntas (n ≥ 5).',
      proof: '1) En el polígono convexo central de n lados, cada triángulo exterior de una punta tiene un ángulo de punta y dos ángulos suplementarios a los internos del polígono central (es decir, dos externos). 2) Sumando en los n triángulos: S + 2·Sₑ = 180°n, y como Sₑ = 360°, queda S = 180°n − 720° = 180°(n − 4).',
      tips: 'Para la estrella clásica de 5 puntas (pentagrama), n = 5 y la suma siempre es 180°(5 − 4) = 180°.'
    },

    // 6. Cuadriláteros
    {
      cat: '6. Cuadriláteros', level: 1, kind: 'Propiedad',
      name: 'Suma de ángulos internos', graphKey: 'cuadrilatero', params: { a: 5, b: 6, c: 7, d: 4 },
      tex: '\\alpha + \\beta + \\theta + \\omega = 360^\\circ',
      explanation: 'En todo cuadrilátero (convexo o no convexo), la suma de sus cuatro ángulos interiores siempre es exactamente 360°. Donde α, β, θ, ω = los cuatro ángulos interiores.',
      proof: '1) Traza una diagonal que quede dentro del cuadrilátero para dividirlo en dos triángulos. 2) La suma de los ángulos del cuadrilátero equivale a la suma de los ángulos de ambos triángulos: 180° + 180° = 360°.',
      tips: 'Si un cuadrilátero tiene ángulos expresados en función de x, iguálalos a 360° de inmediato; en los no convexos también se cumple si tomas el ángulo interior mayor a 180°.'
    },
    {
      cat: '6. Cuadriláteros', level: 1, kind: 'Teorema',
      name: 'Mediana o base media del trapecio', graphKey: 'trapecio', params: { B: 10, b: 4, h: 4 },
      tex: 'm = \\frac{B + b}{2}',
      explanation: 'El segmento que une los puntos medios de los dos lados no paralelos de un trapecio es paralelo a ambas bases y mide la semisuma de ellas. Donde m = mediana o base media, B = base mayor y b = base menor.',
      proof: '1) Traza una diagonal AC que divide el trapecio ABCD en △ABC y △ACD. 2) En cada triángulo, el segmento que une los puntos medios es base media: mide B/2 en △ABC y b/2 en △ACD, ambos paralelos a las bases. 3) Al quedar alineados, m = B/2 + b/2 = (B + b)/2.',
      tips: 'No confundas la mediana (semisuma (B + b)/2) con el segmento entre puntos medios de diagonales (semidiferencia (B − b)/2).'
    },
    {
      cat: '6. Cuadriláteros', level: 1, kind: 'Propiedad',
      name: 'Ángulos consecutivos en paralelogramo', graphKey: 'cuadrilatero', params: { a: 6, b: 4, c: 6, d: 4 },
      tex: '\\alpha + \\beta = 180^\\circ \\\\ AB = CD, \\quad BC = AD',
      explanation: 'En todo paralelogramo los lados opuestos son paralelos e iguales, los ángulos opuestos son iguales, dos ángulos consecutivos siempre suman 180° y las diagonales se cortan en su punto medio. Donde α, β = ángulos consecutivos y AB, BC, CD, AD = lados.',
      proof: '1) Como AB ∥ CD y BC ∥ AD, α y β son conjugados internos entre paralelas, por lo que α + β = 180°. 2) Al trazar la diagonal AC, △ABC ≅ △CDA por ALA, de donde AB = CD y BC = AD.',
      tips: 'Si trazas una bisectriz interior en un paralelogramo, usa los ángulos alternos internos entre las bases paralelas: siempre aparece un triángulo isósceles.'
    },
    {
      cat: '6. Cuadriláteros', level: 2, kind: 'Teorema',
      name: 'Segmento entre puntos medios de diagonales', graphKey: 'trapecio', params: { B: 10, b: 4, h: 4 },
      tex: 'x = \\frac{B - b}{2}',
      explanation: 'En todo trapecio, el segmento que une los puntos medios de sus dos diagonales es paralelo a las bases y mide la semidiferencia de sus longitudes. Donde x = longitud del segmento PQ entre los puntos medios de las diagonales, B = base mayor y b = base menor.',
      proof: '1) La mediana MN mide (B + b)/2 y contiene a los puntos medios P y Q de las diagonales. 2) En △ABD y △ABC, los tramos laterales MP y QN son bases medias respecto a b, midiendo cada uno b/2. 3) Por diferencia: x = (B + b)/2 − b/2 − b/2 = (B − b)/2.',
      tips: 'Este segmento siempre vive sobre la misma línea de la mediana del trapecio; si el trapecio se convierte en paralelogramo (B = b), entonces x = 0.'
    },
    {
      cat: '6. Cuadriláteros', level: 2, kind: 'Propiedad',
      name: 'Ángulo entre bisectrices interiores consecutivas', graphKey: 'cuadrilatero', params: { a: 5, b: 6, c: 7, d: 4 },
      tex: 'x = \\frac{\\alpha + \\beta}{2}',
      explanation: 'El ángulo formado por las bisectrices interiores de dos vértices consecutivos de un cuadrilátero equivale a la semisuma de los otros dos ángulos interiores del cuadrilátero. Donde x = ángulo entre las bisectrices y α, β = los dos ángulos interiores donde NO se trazaron bisectrices.',
      proof: '1) Si las bisectrices salen de los vértices con ángulos θ y ω, en el cuadrilátero se cumple α + β + θ + ω = 360°. 2) En el triángulo formado por ambas bisectrices: x + θ/2 + ω/2 = 180°. 3) Como (θ + ω)/2 = 180° − (α + β)/2, resulta x = (α + β)/2.',
      tips: 'Verifica siempre qué ángulo x estás tomando: la fórmula da el ángulo formado hacia el lado que contiene a α y β (en un trapecio entre bases paralelas da 90°).'
    },
    {
      cat: '6. Cuadriláteros', level: 2, kind: 'Propiedad',
      name: 'Ángulo entre bisectrices interiores opuestas', graphKey: 'cuadrilatero', params: { a: 5, b: 6, c: 7, d: 4 },
      tex: 'x = \\frac{|\\alpha - \\beta|}{2}',
      explanation: 'El ángulo agudo formado al cruzarse las bisectrices interiores de dos vértices opuestos de un cuadrilátero equivale a la semidiferencia positiva de los otros dos ángulos opuestos. Donde x = ángulo agudo entre bisectrices y α, β = ángulos en los otros dos vértices opuestos.',
      proof: '1) Sumando ángulos en el cuadrilátero: α + β + θ + ω = 360°, luego θ/2 + ω/2 = 180° − (α + β)/2. 2) En uno de los dos cuadriláteros parciales formados por las bisectrices (por ejemplo con α), la suma es 360°: α + θ/2 + ω/2 + (180° − x) = 360° (o + x según el sentido). 3) Despejando el ángulo agudo queda x = |α − β|/2.',
      tips: 'Si el cuadrilátero es un paralelogramo o trapecio isósceles donde α = β, entonces x = 0° (las bisectrices opuestas son paralelas).'
    },
    {
      cat: '6. Cuadriláteros', level: 2, kind: 'Teorema',
      name: 'Teorema de Varignon (perímetro inscrito)', graphKey: 'cuadrilatero', params: { a: 6, b: 5, c: 7, d: 4 },
      tex: '2p_{MNPQ} = AC + BD',
      explanation: 'Al unir los puntos medios M, N, P, Q de los cuatro lados de cualquier cuadrilátero se forma siempre un paralelogramo cuyo perímetro es igual a la suma de las dos diagonales. Donde 2p_MNPQ = perímetro del paralelogramo de Varignon y AC, BD = diagonales.',
      proof: '1) En △ABC y △ADC, MN y PQ son bases medias paralelas a AC y miden AC/2 cada una. 2) En △ABD y △BCD, MQ y NP son bases medias paralelas a BD y miden BD/2 cada una. 3) Sumando los cuatro lados: 2p = 2(AC/2) + 2(BD/2) = AC + BD.',
      tips: 'Además del perímetro, el área del paralelogramo MNPQ es exactamente la mitad del área del cuadrilátero original ABCD.'
    },
    {
      cat: '6. Cuadriláteros', level: 3, kind: 'Teorema',
      name: 'Condición de cuadrilátero inscriptible', graphKey: 'circunferencia', params: { r: 5 },
      tex: '\\alpha + \\beta = 180^\\circ, \\quad \\theta = \\omega',
      explanation: 'Un cuadrilátero es inscriptible (sus 4 vértices pasan por una misma circunferencia) si cumple cualquiera de tres condiciones: ángulos opuestos suman 180°, ángulo exterior igual al interior opuesto, o rebote igual de diagonales. Donde α, β = ángulos opuestos y θ, ω = ángulos de rebote.',
      proof: '1) Si α + β = 180°, los arcos capaces sobre una diagonal son complementarios a 360°, haciendo coincidir el circuncentro de los 4 vértices. 2) Si θ = ω mirando un mismo lado, ambos vértices pertenecen al mismo arco capaz de ese segmento.',
      tips: 'En problemas sin circunferencia dibujada, busca dos ángulos de 90° opuestos o mirando al mismo segmento: es la señal más rápida de cuadrilátero inscriptible.'
    },
    {
      cat: '6. Cuadriláteros', level: 3, kind: 'Teorema',
      name: 'Teorema de Euler para cuadriláteros', graphKey: 'cuadrilatero', params: { a: 5, b: 6, c: 7, d: 4 },
      tex: 'a^2 + b^2 + c^2 + d^2 = d_1^2 + d_2^2 + 4x^2',
      explanation: 'Relaciona los cuatro lados de cualquier cuadrilátero con sus dos diagonales y la distancia entre los puntos medios de dichas diagonales. Donde a, b, c, d = lados, d₁, d₂ = diagonales y x = segmento entre los puntos medios de las diagonales.',
      proof: '1) Aplica el teorema de la mediana en los triángulos formados por una diagonal y los vértices opuestos para expresar las medianas hacia la diagonal. 2) Aplica nuevamente el teorema de la mediana en el triángulo formado por los puntos medios y un extremo de la otra diagonal. 3) Al sumar y simplificar se obtiene a² + b² + c² + d² = d₁² + d₂² + 4x².',
      tips: 'En un paralelogramo las diagonales se bisecan (x = 0), convirtiéndose en la famosa ley del paralelogramo: 2(a² + b²) = d₁² + d₂².'
    },

    // 7. Circunferencia y Ángulos
    {
      cat: '7. Circunferencia y Ángulos', level: 1, kind: 'Fórmula',
      name: 'Ángulo central e inscrito', graphKey: 'circunferencia', params: { r: 5 },
      tex: '\\theta_c = m\\widehat{AB} \\\\ \\theta_i = \\frac{m\\widehat{AB}}{2}',
      explanation: 'El ángulo central (vértice en el centro O) mide igual que el arco que subtiende, mientras que el ángulo inscrito (vértice sobre la circunferencia) mide exactamente la mitad de ese arco. Donde θ_c = ángulo central, θ_i = ángulo inscrito y m(AB) = medida del arco AB.',
      proof: '1) Por definición, la medida angular del arco AB es igual al ángulo central ∠AOB. 2) Al unir el vértice inscrito P con el centro O se forman triángulos isósceles de radios iguales (OP = OA = OB); aplicando ángulo exterior en el centro resulta ∠AOB = 2·∠APB.',
      tips: 'Todo ángulo inscrito que mira a un diámetro (arco de 180°) mide exactamente 90°: úsalo siempre que veas un diámetro en el enunciado.'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 1, kind: 'Fórmula',
      name: 'Ángulo semiinscrito', graphKey: 'circunferencia', params: { r: 5 },
      tex: 'x = \\frac{m\\widehat{AB}}{2}',
      explanation: 'Es el ángulo formado por una cuerda y una recta tangente en uno de sus extremos; su medida vale la mitad del arco comprendido entre la tangente y la cuerda. Donde x = ángulo semiinscrito y m(AB) = medida del arco AB.',
      proof: '1) En el punto de tangencia A, el radio OA es perpendicular a la tangente (90°). 2) En el triángulo isósceles OAB, el ángulo en A mide 90° − m∠AOB/2. 3) Por diferencia a 90° con la tangente, x = 90° − (90° − m(AB)/2) = m(AB)/2.',
      tips: 'Truco clave: un ángulo semiinscrito y un ángulo inscrito que subtienden el mismo arco AB son iguales entre sí.'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 1, kind: 'Teorema',
      name: 'Tangentes desde un punto exterior', graphKey: 'circunferencia', params: { r: 4 },
      tex: 'PA = PB, \\qquad \\alpha + m\\widehat{AB} = 180^\\circ',
      explanation: 'Los dos segmentos tangentes trazados desde un punto exterior P hasta los puntos de tangencia A y B miden lo mismo, y el ángulo en P más el arco menor AB suman 180°. Donde PA, PB = tangentes, α = ángulo ∠APB y m(AB) = arco menor.',
      proof: '1) Los radios OA y OB forman 90° con las tangentes PA y PB. 2) Los triángulos rectángulos OAP y OBP comparten hipotenusa OP y tienen catetos OA = OB = R, luego son congruentes: PA = PB. 3) En el cuadrilátero OAPB (dos ángulos de 90°), α + ∠AOB = 180°, y ∠AOB = m(AB).',
      tips: 'Además, el segmento PO biseca tanto al ángulo α en P como al ángulo central ∠AOB. Úsalo en problemas de circunferencia inscrita en un triángulo.'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 2, kind: 'Fórmula',
      name: 'Ángulo interior', graphKey: 'circunferencia', params: { r: 5 },
      tex: 'x = \\frac{m\\widehat{AB} + m\\widehat{CD}}{2}',
      explanation: 'El ángulo formado por dos cuerdas que se cortan dentro de la circunferencia equivale a la semisuma de los dos arcos opuestos que interceptan sus lados. Donde x = ángulo interior y m(AB), m(CD) = arcos interceptados.',
      proof: '1) Une B con C para formar el triángulo BPC (donde P es el cruce de las cuerdas). 2) En △BPC, x es ángulo exterior respecto a los ángulos inscritos ∠CBP (que mira a CD) y ∠BCP (que mira a AB). 3) Por tanto x = m(AB)/2 + m(CD)/2.',
      tips: 'Asegúrate de sumar los dos arcos que quedan FRENTE a x y frente a su opuesto por el vértice, no los arcos laterales.'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 2, kind: 'Fórmula',
      name: 'Ángulo exterior', graphKey: 'circunferencia', params: { r: 5 },
      tex: 'x = \\frac{m\\widehat{AB} - m\\widehat{CD}}{2}',
      explanation: 'El ángulo con vértice fuera de la circunferencia (formado por secantes o tangentes) mide la semidiferencia entre el arco mayor lejano y el arco menor cercano. Donde x = ángulo exterior, m(AB) = arco lejano y m(CD) = arco cercano.',
      proof: '1) Une el extremo lejano B con el cercano C para formar un triángulo. 2) El ángulo inscrito que mira al arco mayor AB es ángulo exterior de ese triángulo, igual a x más el ángulo inscrito que mira al arco menor CD. 3) Despejando: x = m(AB)/2 − m(CD)/2.',
      tips: 'Recuerda: ángulo interior SUMA arcos, ángulo exterior RESTA arcos (siempre arco grande menos arco chico sobre 2).'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 2, kind: 'Teorema',
      name: 'Perpendicularidad del radio a tangente y cuerda', graphKey: 'circunferencia', params: { r: 5 },
      tex: 'OT \\perp L, \\qquad OM \\perp AB \\implies AM = MB',
      explanation: 'Todo radio trazado al punto de tangencia T es perpendicular (90°) a la recta tangente L, y todo radio o diámetro perpendicular a una cuerda AB la divide en dos partes iguales (también biseca al arco AB). Donde O = centro, T = punto de tangencia y M = punto medio de AB.',
      proof: '1) La distancia más corta del centro O a la tangente L es el radio OT, por lo que OT ⊥ L. 2) En el triángulo isósceles OAB (OA = OB = R), la altura OM trazada desde O coincide con la mediana y la bisectriz, luego AM = MB.',
      tips: 'En casi todo problema con una cuerda y el centro O, traza el radio perpendicular OM para formar un triángulo rectángulo con R, OM y la mitad de la cuerda (AB/2).'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 3, kind: 'Teorema',
      name: 'Teorema de Poncelet', graphKey: 'triangulo_rect', params: { a: 6, b: 8, c: 10 },
      tex: 'a + b = c + 2r',
      explanation: 'En todo triángulo rectángulo, la suma de las longitudes de los catetos es igual a la hipotenusa más el doble del inradio. Donde a, b = catetos, c = hipotenusa y r = radio de la circunferencia inscrita (inradio).',
      proof: '1) Los radios a los puntos de tangencia en los catetos forman un cuadrado de lado r en el vértice del ángulo recto (90°). 2) Los tramos restantes de los catetos miden (a − r) y (b − r), e igualan por tangentes a los dos tramos de la hipotenusa. 3) Sumando sobre la hipotenusa: (a − r) + (b − r) = c ⇒ a + b = c + 2r.',
      tips: 'Válido ÚNICAMENTE en triángulos rectángulos. Si conoces los tres lados (por ejemplo 3-4-5 o 6-8-10), hallas el inradio al instante sin calcular áreas.'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 3, kind: 'Teorema',
      name: 'Teorema de Pitot', graphKey: 'cuadrilatero', params: { a: 5, b: 7, c: 6, d: 4 },
      tex: 'a + c = b + d',
      explanation: 'En todo cuadrilátero circunscrito a una circunferencia (sus cuatro lados son tangentes a ella), la suma de las longitudes de dos lados opuestos es igual a la suma de los otros dos lados opuestos. Donde a, c = par de lados opuestos y b, d = el otro par de lados opuestos.',
      proof: '1) Desde cada vértice, las dos tangentes hacia la circunferencia son iguales: llamemos x, y, z, w a esos cuatro pares de segmentos. 2) Entonces a + c = (x + y) + (z + w) y b + d = (y + z) + (w + x). 3) Ambas sumas contienen exactamente x + y + z + w, por lo que a + c = b + d.',
      tips: 'Pitot aplica cuando la circunferencia está DENTRO tocando los 4 lados (circunscrito); no lo confundas con el cuadrilátero inscrito (ángulos opuestos suman 180°).'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 3, kind: 'Teorema',
      name: 'Teorema de Steiner', graphKey: 'cuadrilatero', params: { a: 7, b: 5, c: 4, d: 2 },
      tex: 'a - c = d - b',
      explanation: 'En todo cuadrilátero exinscrito a una circunferencia (las prolongaciones de sus cuatro lados son tangentes a la misma circunferencia exterior), la diferencia de dos lados opuestos equivale a la diferencia de los otros dos en orden invertido. Donde a, c = par de lados opuestos (a > c) y b, d = el otro par.',
      proof: '1) Desde los vértices salen pares de tangentes iguales hacia la circunferencia exinscrita. 2) Expresando las longitudes hasta los puntos de tangencia común desde el vértice más cercano y el más lejano, los tramos externos se cancelan al restar lados opuestos. 3) Se obtiene a − c = d − b (o equivalentemente a + b = c + d).',
      tips: 'Cuidado con el orden de la resta: si a es el lado más cercano a la circunferencia y c su opuesto, entonces a − c = d − b (lados adyacentes suman igual por pares: a + b = c + d).'
    },

    // 8. Proporcionalidad y Semejanza
    { cat: '8. Proporcionalidad y Semejanza', level: 1, name: 'Teorema de Tales', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 8, c: 9 }, tex: '\\frac{AB}{BC} = \\frac{DE}{EF}' },
    { cat: '8. Proporcionalidad y Semejanza', level: 1, name: 'Corolario de Tales en el triángulo', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 8, c: 10 }, tex: 'MN \\parallel AC \\Rightarrow \\frac{BM}{MA} = \\frac{BN}{NC}' },
    { cat: '8. Proporcionalidad y Semejanza', level: 1, name: 'Razón de semejanza de triángulos', graphKey: 'triangulo_oblicuo', params: { a: 3, b: 4, c: 5 }, tex: '\\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} = \\frac{h_1}{h_2} = k' },
    { cat: '8. Proporcionalidad y Semejanza', level: 2, name: 'Teorema de la bisectriz interior', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 8, c: 7 }, tex: '\\frac{a}{b} = \\frac{m}{n}' },
    { cat: '8. Proporcionalidad y Semejanza', level: 2, name: 'Teorema de la bisectriz exterior', graphKey: 'triangulo_oblicuo', params: { a: 8, b: 5, c: 6 }, tex: '\\frac{a}{b} = \\frac{m}{n}' },
    { cat: '8. Proporcionalidad y Semejanza', level: 2, name: 'Teorema del incentro', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 8, c: 7 }, tex: '\\frac{BI}{ID} = \\frac{a + c}{b}' },
    { cat: '8. Proporcionalidad y Semejanza', level: 2, name: 'Paralela por el cruce de diagonales del trapecio', graphKey: 'trapecio', params: { B: 9, b: 3, h: 4 }, tex: 'x = \\frac{2Bb}{B + b}' },
    { cat: '8. Proporcionalidad y Semejanza', level: 3, name: 'Teorema de Menelao', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 7, c: 8 }, tex: 'AM \\cdot BN \\cdot CP = MB \\cdot NC \\cdot AP' },
    { cat: '8. Proporcionalidad y Semejanza', level: 3, name: 'Teorema de Ceva', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 7, c: 8 }, tex: 'AD \\cdot BE \\cdot CF = DB \\cdot EC \\cdot FA' },

    // 9. Relaciones Métricas (Triángulo y Circunferencia)
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 1, name: 'Teorema de Pitágoras', graphKey: 'triangulo_rect', params: { a: 3, b: 4, c: 5 }, tex: 'a^2 + b^2 = c^2' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 1, name: 'Relaciones en triángulo rectángulo', graphKey: 'triangulo_rect', params: { a: 6, b: 8, c: 10 }, tex: 'a^2 = c \\cdot m, \\qquad h^2 = m \\cdot n \\\\ a \\cdot b = c \\cdot h' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 1, name: 'Inversa del cuadrado de la altura', graphKey: 'triangulo_rect', params: { a: 6, b: 8, c: 10 }, tex: '\\frac{1}{h^2} = \\frac{1}{a^2} + \\frac{1}{b^2}' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 2, name: 'Teorema de las cuerdas', graphKey: 'circunferencia', params: { r: 5 }, tex: 'a \\cdot b = m \\cdot n' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 2, name: 'Teorema de las secantes y la tangente', graphKey: 'circunferencia', params: { r: 5 }, tex: 'PA \\cdot PB = PC \\cdot PD, \\quad PT^2 = PA \\cdot PB' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 2, name: 'Teorema de Euclides (proyección)', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 6, c: 7 }, tex: 'a^2 = b^2 + c^2 \\mp 2cm' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 2, name: 'Teorema de la mediana', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 7, c: 8 }, tex: 'a^2 + b^2 = 2m_c^2 + \\frac{c^2}{2}' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 3, name: 'Teorema de Stewart (ceviana)', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 8, c: 7 }, tex: 'a^2 n + b^2 m = x^2 c + c \\cdot m \\cdot n' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 3, name: 'Teorema de Ptolomeo', graphKey: 'circunferencia', params: { r: 5 }, tex: 'AC \\cdot BD = AB \\cdot CD + BC \\cdot AD' },

    // 10. Áreas de Regiones Poligonales
    { cat: '10. Áreas de Regiones Poligonales', level: 1, name: 'Área del triángulo y equilátero', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 6, c: 6 }, tex: 'A = \\frac{b \\cdot h}{2} \\\\ A_{\\text{eq}} = \\frac{L^2\\sqrt{3}}{4}' },
    { cat: '10. Áreas de Regiones Poligonales', level: 1, name: 'Área del cuadrado y rectángulo', graphKey: 'cuadrilatero', params: { a: 6, b: 4, c: 6, d: 4 }, tex: 'A_{\\square} = L^2, \\quad A_{\\text{rect}} = b \\cdot h' },
    { cat: '10. Áreas de Regiones Poligonales', level: 1, name: 'Área del trapecio y rombo', graphKey: 'trapecio', params: { B: 8, b: 4, h: 3 }, tex: 'A_{\\text{trap}} = \\left(\\frac{B + b}{2}\\right)h \\\\ A_{\\text{rombo}} = \\frac{D \\cdot d}{2}' },
    { cat: '10. Áreas de Regiones Poligonales', level: 2, name: 'Fórmula trigonométrica del triángulo', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 8, c: 7 }, tex: 'A = \\frac{a \\cdot b \\cdot \\sin\\theta}{2}' },
    { cat: '10. Áreas de Regiones Poligonales', level: 2, name: 'Fórmula de Herón', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 6, c: 7 }, tex: 'A = \\sqrt{p(p - a)(p - b)(p - c)} \\\\ p = \\frac{a + b + c}{2}' },
    { cat: '10. Áreas de Regiones Poligonales', level: 2, name: 'Relación de áreas en triángulos semejantes', graphKey: 'triangulo_oblicuo', params: { a: 3, b: 4, c: 5 }, tex: '\\frac{A_1}{A_2} = \\left(\\frac{a_1}{a_2}\\right)^2 = k^2' },
    { cat: '10. Áreas de Regiones Poligonales', level: 2, name: 'Área de un polígono regular', graphKey: 'poligono', params: { n: 6, a: 4 }, tex: 'A = p \\cdot a_p = \\frac{n \\cdot L \\cdot a_p}{2}' },
    { cat: '10. Áreas de Regiones Poligonales', level: 3, name: 'Área en función del inradio y circunradio', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 6, c: 7 }, tex: 'A = p \\cdot r = \\frac{a \\cdot b \\cdot c}{4R}' },
    { cat: '10. Áreas de Regiones Poligonales', level: 3, name: 'Fórmula de Brahmagupta (cuadrilátero inscrito)', graphKey: 'circunferencia', params: { r: 5 }, tex: 'A = \\sqrt{(p - a)(p - b)(p - c)(p - d)}' },

    // 11. Áreas de Regiones Circulares
    { cat: '11. Áreas de Regiones Circulares', level: 1, name: 'Área del círculo y longitud de circunferencia', graphKey: 'circunferencia', params: { r: 5 }, tex: 'A = \\pi r^2, \\quad L = 2\\pi r' },
        { cat: '11. Áreas de Regiones Circulares', level: 1, name: 'Área del semicírculo y cuadrante', graphKey: 'sector_circular', params: { r: 4, angle: 180 }, tex: 'A_{\\text{semi}} = \\frac{\\pi r^2}{2} \\\\ A_{\\text{cuad}} = \\frac{\\pi r^2}{4}' },
    { cat: '11. Áreas de Regiones Circulares', level: 1, name: 'Área del sector circular (en grados)', graphKey: 'sector_circular', params: { r: 6, theta: 60 }, tex: 'A = \\frac{\\pi r^2 \\theta}{360^\\circ}' },
    { cat: '11. Áreas de Regiones Circulares', level: 2, name: 'Área del sector circular (radianes y arco)', graphKey: 'sector_circular', params: { r: 6, theta: 60 }, tex: 'A = \\frac{\\theta r^2}{2} = \\frac{L \\cdot r}{2}' },
    { cat: '11. Áreas de Regiones Circulares', level: 2, name: 'Área de la corona circular', graphKey: 'circunferencia', params: { R: 6, r: 4, angle: 360 }, tex: 'A = \\pi(R^2 - r^2) = \\frac{\\pi \\cdot AB^2}{4}' },

    { cat: '11. Áreas de Regiones Circulares', level: 2, name: 'Área del trapecio circular', graphKey: 'sector_circular', params: { R: 6, r: 3, theta: 60 }, tex: 'A = \\frac{\\pi(R^2 - r^2)\\theta}{360^\\circ}' },
    { cat: '11. Áreas de Regiones Circulares', level: 3, name: 'Área del segmento circular', graphKey: 'sector_circular', params: { r: 6, theta: 60 }, tex: 'A = \\frac{\\pi r^2 \\theta}{360^\\circ} - \\frac{r^2 \\sin\\theta}{2}' },
    { cat: '11. Áreas de Regiones Circulares', level: 3, name: 'Lúnulas de Hipócrates', graphKey: 'triangulo_rect', params: { a: 3, b: 4, c: 5 }, tex: 'A_{\\text{lúnulas}} = A_{\\triangle ABC} = \\frac{a \\cdot b}{2}' },

    // 12. Geometría del Espacio (Diedros y Poliedros)
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 1, name: 'Teorema de Euler en poliedros convexos', graphKey: 'cubo', params: { a: 4 }, tex: 'C + V = A + 2' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 1, name: 'Teorema de las tres perpendiculares', graphKey: 'prisma', params: { a: 4, b: 3, h: 5 }, tex: 'L_1 \\perp P \\;\\land\\; L_2 \\perp L_3 \\Rightarrow L_4 \\perp L_3' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 1, name: 'Suma de caras de un ángulo poliedro', graphKey: 'piramide', params: { a: 4, h: 5 }, tex: '0^\\circ < \\alpha_1 + \\alpha_2 + \\dots + \\alpha_n < 360^\\circ' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 2, name: 'Número de aristas según tipo de caras', graphKey: 'octaedro', params: { a: 4 }, tex: 'A = \\frac{k_1 n_1 + k_2 n_2 + \\dots + k_m n_m}{2}' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 2, name: 'Suma de ángulos internos de todas las caras', graphKey: 'cubo', params: { a: 4 }, tex: 'S_i = 360^\\circ(V - 2)' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 2, name: 'Área de la proyección ortogonal', graphKey: 'prisma', params: { a: 5, b: 4, h: 3 }, tex: 'A_{\\text{proy}} = A \\cdot \\cos\\theta' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 3, name: 'Propiedades de caras y diedros en triedro', graphKey: 'tetraedro', params: { a: 4 }, tex: '|b - c| < a < b + c \\\\ 180^\\circ < \\alpha + \\beta + \\gamma < 540^\\circ' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 3, name: 'Número de diagonales de un poliedro', graphKey: 'dodecaedro', params: { a: 3 }, tex: 'D_p = \\frac{V(V - 1)}{2} - A - D_{\\text{caras}}' },

    // 13. Prisma y Cilindro
    { cat: '13. Prisma y Cilindro', level: 1, name: 'Área lateral y total del prisma recto', graphKey: 'prisma', params: { a: 4, b: 3, h: 6 }, tex: 'A_L = 2p_B \\cdot h, \\quad A_T = A_L + 2A_B' },
    { cat: '13. Prisma y Cilindro', level: 1, name: 'Volumen del prisma recto', graphKey: 'prisma', params: { a: 4, b: 3, h: 6 }, tex: 'V = A_B \\cdot h' },
    { cat: '13. Prisma y Cilindro', level: 1, name: 'Diagonal y volumen del ortoedro', graphKey: 'prisma', params: { a: 3, b: 4, h: 5 }, tex: 'd^2 = a^2 + b^2 + c^2, \\quad V = a \\cdot b \\cdot c' },
    { cat: '13. Prisma y Cilindro', level: 1, name: 'Áreas y volumen del cilindro recto', graphKey: 'cilindro', params: { r: 3, h: 6 }, tex: 'A_L = 2\\pi r h, \\qquad A_T = 2\\pi r(h + r) \\\\ V = \\pi r^2 h' },
    { cat: '13. Prisma y Cilindro', level: 2, name: 'Área total del ortoedro', graphKey: 'prisma', params: { a: 3, b: 4, h: 5 }, tex: 'A_T = 2(ab + bc + ac)' },
    { cat: '13. Prisma y Cilindro', level: 2, name: 'Prisma oblicuo (sección recta)', graphKey: 'prisma', params: { a: 4, b: 3, h: 6, tilt: 22 }, tex: 'A_L = 2p_{SR} \\cdot a_L \\\\ V = A_{SR} \\cdot a_L = A_B \\cdot h' },
    { cat: '13. Prisma y Cilindro', level: 2, name: 'Cilindro oblicuo (sección recta)', graphKey: 'cilindro', params: { r: 3, h: 6, tilt: 22 }, tex: 'A_L = 2p_{SR} \\cdot g \\\\ V = A_{SR} \\cdot g = A_B \\cdot h' },

    { cat: '13. Prisma y Cilindro', level: 3, name: 'Tronco de prisma triangular recto', graphKey: 'prisma', params: { a: 4, b: 4, h: 6 }, tex: 'V = A_B \\left(\\frac{a + b + c}{3}\\right)' },
    { cat: '13. Prisma y Cilindro', level: 3, name: 'Tronco de cilindro recto', graphKey: 'cilindro', params: { r: 3, h: 6 }, tex: 'e = \\frac{g_M + g_m}{2} \\\\ A_L = 2\\pi r e, \\qquad V = \\pi r^2 e' },

    // 14. Pirámide y Cono (incluye Troncos)
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 1, name: 'Área lateral y total de la pirámide regular', graphKey: 'piramide', params: { a: 4, h: 6 }, tex: 'A_L = p_B \\cdot A_p, \\quad A_T = A_L + A_B' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 1, name: 'Volumen de la pirámide', graphKey: 'piramide', params: { a: 4, h: 6 }, tex: 'V = \\frac{A_B \\cdot h}{3}' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 1, name: 'Áreas y volumen del cono circular recto', graphKey: 'cono', params: { r: 3, h: 4 }, tex: 'A_L = \\pi r g, \\qquad A_T = \\pi r(g + r) \\\\ V = \\frac{\\pi r^2 h}{3}' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 2, name: 'Generatriz y ángulo de desarrollo del cono', graphKey: 'cono', params: { r: 3, h: 4 }, tex: 'g^2 = r^2 + h^2 \\\\ \\theta = \\frac{360^\\circ \\cdot r}{g}' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 2, name: 'Cono equilátero', graphKey: 'cono', params: { r: 3, h: 5 }, tex: 'g = 2r, \\quad h = r\\sqrt{3}, \\quad A_T = 3\\pi r^2' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 2, name: 'Semejanza de pirámides y conos', graphKey: 'piramide', params: { a: 4, h: 6 }, tex: '\\frac{A_1}{A_2} = \\left(\\frac{h_1}{h_2}\\right)^2 \\\\ \\frac{V_1}{V_2} = \\left(\\frac{h_1}{h_2}\\right)^3' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 3, name: 'Tronco de pirámide regular', graphKey: 'tronco_piramide', params: { B: 6, b: 3, h: 4 }, tex: 'A_L = (p_1 + p_2)A_p \\\\ V = \\frac{h}{3}\\left(B_1 + B_2 + \\sqrt{B_1 B_2}\\right)' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 3, name: 'Área lateral y total del tronco de cono recto', graphKey: 'tronco_cono', params: { R: 5, r: 2, h: 4 }, tex: 'A_L = \\pi(R + r)g \\\\ A_T = \\pi(R + r)g + \\pi R^2 + \\pi r^2' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 3, name: 'Volumen del tronco de cono recto', graphKey: 'tronco_cono', params: { R: 5, r: 2, h: 4 }, tex: 'V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr)' },

    // 15. Esfera y Sólidos de Revolución (Pappus-Guldin)
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 1, name: 'Área de la superficie esférica', graphKey: 'esfera', params: { r: 4 }, tex: 'A = 4\\pi R^2' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 1, name: 'Volumen de la esfera', graphKey: 'esfera', params: { r: 4 }, tex: 'V = \\frac{4}{3}\\pi R^3' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 1, name: 'Área total y volumen de la semiesfera', graphKey: 'semiesfera', params: { r: 4 }, tex: 'A_T = 3\\pi R^2, \\quad V = \\frac{2}{3}\\pi R^3' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 2, name: 'Área de zona esférica y casquete esférico', graphKey: 'esfera', params: { r: 5, hCap: 2 }, tex: 'A_{ZE} = A_{CE} = 2\\pi R h' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 2, name: 'Huso esférico y cuña esférica', graphKey: 'esfera', params: { r: 5, angle: 60 }, tex: 'A_H = \\frac{\\pi R^2 \\alpha}{90^\\circ} \\\\ V_C = \\frac{\\pi R^3 \\alpha}{270^\\circ}' },

    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 2, name: 'Volumen del sector esférico', graphKey: 'esfera', params: { r: 5 }, tex: 'V_{SE} = \\frac{2}{3}\\pi R^2 h' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 3, name: 'Segmento esférico de una y dos bases', graphKey: 'esfera', params: { r: 5 }, tex: 'V_1 = \\frac{\\pi h^3}{6} + \\frac{\\pi h r^2}{2} \\\\ V_2 = \\frac{\\pi h^3}{6} + \\frac{\\pi h}{2}(r_1^2 + r_2^2)' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 3, name: 'Primer teorema de Pappus-Guldin (área)', graphKey: 'cilindro', params: { r: 4, h: 6 }, tex: 'A_{SG} = 2\\pi \\bar{x} \\cdot L' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 3, name: 'Segundo teorema de Pappus-Guldin (volumen)', graphKey: 'esfera', params: { r: 4 }, tex: 'V_{SG} = 2\\pi \\bar{x} \\cdot A' },

    // 16. Sólidos Platónicos
    { cat: '16. Sólidos Platónicos', level: 1, name: 'Hexaedro regular (cubo): diagonal, área y volumen', graphKey: 'cubo', params: { a: 4 }, tex: 'd = a\\sqrt{3}, \\quad A = 6a^2, \\quad V = a^3' },
    { cat: '16. Sólidos Platónicos', level: 1, name: 'Tetraedro regular: altura, área y volumen', graphKey: 'tetraedro', params: { a: 4 }, tex: 'h = \\frac{a\\sqrt{6}}{3}, \\qquad A = a^2\\sqrt{3} \\\\ V = \\frac{a^3\\sqrt{2}}{12}' },
    { cat: '16. Sólidos Platónicos', level: 1, name: 'Octaedro regular: diagonal, área y volumen', graphKey: 'octaedro', params: { a: 4 }, tex: 'd = a\\sqrt{2}, \\qquad A = 2a^2\\sqrt{3} \\\\ V = \\frac{a^3\\sqrt{2}}{3}' },
    { cat: '16. Sólidos Platónicos', level: 2, name: 'Dodecaedro regular: elementos', graphKey: 'dodecaedro', params: { a: 3 }, tex: 'C = 12, \\quad V = 20, \\quad A = 30 \\\\ \\text{caras: pentágonos regulares}' },
    { cat: '16. Sólidos Platónicos', level: 2, name: 'Icosaedro regular: elementos', graphKey: 'icosaedro', params: { a: 3 }, tex: 'C = 20, \\quad V = 12, \\quad A = 30 \\\\ \\text{caras: triángulos equiláteros}' },
    { cat: '16. Sólidos Platónicos', level: 2, name: 'Radios inscrito y circunscrito del cubo', graphKey: 'cubo', params: { a: 4 }, tex: 'r = \\frac{a}{2}, \\quad R = \\frac{a\\sqrt{3}}{2}' },
    { cat: '16. Sólidos Platónicos', level: 3, name: 'Radios inscrito y circunscrito del tetraedro regular', graphKey: 'tetraedro', params: { a: 4 }, tex: 'r = \\frac{a\\sqrt{6}}{12}, \\quad R = \\frac{a\\sqrt{6}}{4}' },
    { cat: '16. Sólidos Platónicos', level: 3, name: 'Radios inscrito y circunscrito del octaedro regular', graphKey: 'octaedro', params: { a: 4 }, tex: 'r = \\frac{a\\sqrt{6}}{6}, \\quad R = \\frac{a\\sqrt{2}}{2}' },
    { cat: '16. Sólidos Platónicos', level: 3, name: 'Área total del dodecaedro e icosaedro regular', graphKey: 'icosaedro', params: { a: 3 }, tex: 'A_{\\text{dod}} = 3a^2\\sqrt{25 + 10\\sqrt{5}} \\\\ A_{\\text{ico}} = 5a^2\\sqrt{3}' },
  ];

  if (Array.isArray(window.GEO_EXTRA_FORMULAS) && window.GEO_EXTRA_FORMULAS.length) {
    window.GEO_EXTRA_FORMULAS.forEach((item) => {
      if (item && typeof item === 'object' && item.name && item.tex) {
        FORMULAS.push({ cat: item.cat || '17. Teoría Complementaria', level: item.level || 1, ...item });
      }
    });
  }

  let FORMULA_FOLDERS = [...new Set(FORMULAS.map((f) => f.cat))];

  function rebuildFormulaFolders() {
    FORMULA_FOLDERS = [...new Set(FORMULAS.map((f) => f.cat))];
  }

  function registerExtraFormulas(list) {
    if (!Array.isArray(list) || !list.length) return;
    list.forEach((item) => {
      if (item && typeof item === 'object' && item.name && item.tex) {
        FORMULAS.push({ cat: item.cat || '17. Teoría Complementaria', level: item.level || 1, ...item });
      }
    });
    rebuildFormulaFolders();
    if (GeoApp.state?.activeTab === 'formulas') renderFormulasUI();
  }



    /* ==================== ESTADO Y LOTE DE PROBLEMAS ==================== */

    const st = {
    activeEx: null,
    showExInNotebook: false,
    nbExExpanded: false,
    exAnswer: '',
    selectedOptIdx: null,
    exStatus: null, // 'ok' | 'err' | null
    exScore: { ok: 0, total: 0 },
    exTopic: 'todos',
    exLevel: 'todos',
    formulaCat: 'Todos',
    formulaBlock: 'all', // 'all' | 'plana' | 'espacio'
    formulaLevel: 0,     // 0 (Todos) | 1 | 2 | 3
    formulaKind: 'all',  // 'all' | 'Fórmula' | 'Teorema' | 'Propiedad'
    formulaQuery: '',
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

  function generateBatch(count = 12, topic = st.exTopic, level = st.exLevel) {
    const tNorm = String(topic || 'todos').toLowerCase();
    const lNorm = String(level || 'todos').toLowerCase();

    let matching = PROBLEM_TEMPLATES.filter((t) => {
      const okTopic = tNorm === 'todos' || t.topic.toLowerCase() === tNorm;
      const okLevel = lNorm === 'todos' || t.levels.includes(lNorm);
      return okTopic && okLevel;
    });
    if (!matching.length && tNorm !== 'todos') {
      matching = PROBLEM_TEMPLATES.filter((t) => t.topic.toLowerCase() === tNorm);
    }
    if (!matching.length) matching = PROBLEM_TEMPLATES;

    nextProblemUid = 1;
    const pool = shuffle(matching);
    const batch = [];
    for (let i = 0; i < count; i++) {
      const tpl = pool[i % pool.length];
      batch.push(generateProblem(topic, level, tpl.tplId));
    }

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

  function checkExercise() {
    if (!st.activeEx) return;
    const raw = String(st.exAnswer || '').trim();
    if (!raw) return;

    const clean = raw.toLowerCase().replace(/\s+/g, '');
    const targetRaw = String(st.activeEx.answerRaw || '').toLowerCase().replace(/\s+/g, '');
    const targetLabel = String(st.activeEx.answerLabel || '').toLowerCase().replace(/\s+/g, '');
    let ok = clean === targetRaw || clean === targetLabel;

    if (!ok) {
      const numVal = parseFloat(raw.replace(',', '.'));
      if (Number.isFinite(numVal) && Number.isFinite(st.activeEx.answerNum)) {
        const tol = Math.max(0.08, Math.abs(st.activeEx.answerNum) * 0.02);
        ok = Math.abs(numVal - st.activeEx.answerNum) <= tol;
      }
    }

    st.exStatus = ok ? 'ok' : 'err';
    st.exScore.total += 1;
    if (ok) st.exScore.ok += 1;
    renderExercisesUI();
    renderNotebookExBar();
  }

  function solveInNotebook() {
    if (!st.activeEx) return;
    syncExerciseTo3D(st.activeEx);
    st.showExInNotebook = true;
    GeoApp.setNotebookExpanded(false);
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
        dom.nbExPrompt.className = 'block text-xs text-slate-700 dark:text-slate-200 whitespace-normal leading-relaxed select-text';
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
        <div id="nb-ex-options" class="grid grid-cols-2 sm:grid-cols-4 gap-1.5"></div>
        <p id="nb-ex-hint" class="hidden text-[11px] leading-relaxed px-2.5 py-1.5 rounded-xl"></p>
      `;

      const expandedWrap = document.createElement('div');
      expandedWrap.dataset.nbExExpandedWrap = '1';
      expandedWrap.className = 'flex flex-col gap-2 w-full';
      expandedWrap.append(header, promptWrap, answerRow, details);

      bar.replaceChildren(miniPill, expandedWrap);

      // Arrastre fluido (ratón, dedo, lápiz) con umbral de 6px y clamping seguro
      const MARGIN = 10;
      const DRAG_THRESHOLD = 6;
      let drag = null;
      let suppressMiniClick = false;

      const clampBarPos = (rawL, rawT) => {
        if (!host) return { left: MARGIN, top: MARGIN };
        const hRect = host.getBoundingClientRect();
        const bW = bar.offsetWidth || (st.nbExExpanded ? 280 : 104);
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
        const clamped = clampBarPos(nbExCardPos.left, nbExCardPos.top);
        nbExCardPos = clamped;
        bar.style.left = `${clamped.left.toFixed(1)}px`;
        bar.style.top = `${clamped.top.toFixed(1)}px`;
        bar.style.bottom = 'auto';
        bar.style.right = 'auto';
      };

      miniPill.addEventListener('click', (e) => {
        e.stopPropagation();
        if (suppressMiniClick) {
          suppressMiniClick = false;
          return;
        }
        st.nbExExpanded = true;
        renderNotebookExBar();
      });

      const startDrag = (e, handleEl) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (handleEl === header && (e.target === btnMin || actions.contains(e.target))) return;
        if (!host) return;
        e.stopPropagation();
        const hRect = host.getBoundingClientRect();
        const bRect = bar.getBoundingClientRect();
        const curL = nbExCardPos && Number.isFinite(nbExCardPos.left) ? nbExCardPos.left : bRect.left - hRect.left;
        const curT = nbExCardPos && Number.isFinite(nbExCardPos.top) ? nbExCardPos.top : bRect.top - hRect.top;
        drag = {
          pointerId: e.pointerId,
          handleEl,
          startX: e.clientX,
          startY: e.clientY,
          origL: Number.isFinite(curL) ? curL : MARGIN,
          origT: Number.isFinite(curT) ? curT : MARGIN,
          moved: false,
        };
      };

      const moveDrag = (e) => {
        if (!drag || drag.pointerId !== e.pointerId) return;
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        if (!drag.moved) {
          if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
          drag.moved = true;
          suppressMiniClick = true;
          bar.classList.add('is-dragging');
          drag.handleEl.style.cursor = 'grabbing';
          try {
            drag.handleEl.setPointerCapture(e.pointerId);
          } catch {}
        }
        e.preventDefault();
        e.stopPropagation();
        const next = clampBarPos(drag.origL + dx, drag.origT + dy);
        nbExCardPos = next;
        bar.style.left = `${next.left.toFixed(1)}px`;
        bar.style.top = `${next.top.toFixed(1)}px`;
        bar.style.bottom = 'auto';
        bar.style.right = 'auto';
      };

      const endDrag = (e) => {
        if (!drag || (e && e.pointerId !== undefined && drag.pointerId !== e.pointerId)) return;
        const d = drag;
        drag = null;
        bar.classList.remove('is-dragging');
        d.handleEl.style.cursor = 'grab';
        try {
          if (e && d.handleEl.hasPointerCapture && d.handleEl.hasPointerCapture(e.pointerId)) {
            d.handleEl.releasePointerCapture(e.pointerId);
          }
        } catch {}
        if (d.moved) {
          setTimeout(() => {
            suppressMiniClick = false;
          }, 60);
        } else {
          suppressMiniClick = false;
        }
      };

      [header, miniPill].forEach((handleEl) => {
        handleEl.addEventListener('pointerdown', (e) => startDrag(e, handleEl));
        handleEl.addEventListener('pointermove', moveDrag);
        handleEl.addEventListener('pointerup', endDrag);
        handleEl.addEventListener('pointercancel', endDrag);
        handleEl.addEventListener('lostpointercapture', endDrag);
      });

      if (typeof ResizeObserver !== 'undefined' && host) {
        const ro = new ResizeObserver(() => {
          if (!drag) bar._clampNbExPos();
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
      bar.style.left = '12px';
      bar.style.top = `${Math.max(12, tbBottom)}px`;
      bar.style.bottom = 'auto';
      bar.style.right = 'auto';
    }

    if (toggledState) {
      const hW = host ? host.clientWidth || 1 : 1;
      const hH = host ? host.clientHeight || 1 : 1;
      const curL = parseFloat(bar.style.left) || 12;
      const curT = parseFloat(bar.style.top) || 58;
      const ox = curL > hW * 0.5 ? 'right' : 'left';
      const oy = curT > hH * 0.5 ? 'bottom' : 'top';
      bar.style.transformOrigin = `${ox} ${oy}`;
      bar.style.transition = 'none';
      bar.style.transform = expanded ? 'scale(0.92)' : 'scale(1.06)';
      bar.style.opacity = '0.82';
      requestAnimationFrame(() => {
        bar.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms cubic-bezier(0.22, 1, 0.36, 1)';
        bar.style.transform = 'scale(1)';
        bar.style.opacity = '1';
      });
    }

    if (dom.nbExNum) dom.nbExNum.textContent = `#${prob.id}`;
    if (dom.nbExPrompt) {
      dom.nbExPrompt.textContent = `${prob.title}: ${prob.prompt}`;
    }
    if (dom.nbExInput) {
      dom.nbExInput.placeholder = prob.unit;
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
        btn.innerHTML = `
          <span class="w-5 h-5 rounded-md font-mono font-bold text-[10px] flex items-center justify-center shrink-0 ${
            answered && opt.isCorrect
              ? 'bg-emerald-500 text-white'
              : answered && isChosen
              ? 'bg-rose-500 text-white'
              : 'bg-slate-200/70 dark:bg-slate-800/80'
          }">${opt.letter}</span>
          <span class="truncate">${opt.label}</span>
        `;
        btn.addEventListener('click', () => answerOption(idx));
        dom.nbExOptions.appendChild(btn);
      });
    }

    if (dom.nbExHint) {
      const showHint = expanded && Boolean(st.exStatus) && Boolean(prob.hint);
      dom.nbExHint.classList.toggle('hidden', !showHint);
      if (showHint) {
        dom.nbExHint.className = `text-[11px] leading-relaxed px-2.5 py-1.5 rounded-xl ${
          st.exStatus === 'ok'
            ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
            : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
        }`;
        dom.nbExHint.textContent = `${st.exStatus === 'ok' ? 'Pista:' : `Exacto: ${prob.answerLabel} —`} ${prob.hint}`;
      }
    }
  }

    function mountActiveProblemControls() {
    if (!dom.exPrompt || !dom.exPrompt.parentElement) return;
    if (document.getElementById('ex-active-footer')) {
      dom.exOptionsBox = document.getElementById('ex-options-box');
      dom.btnExGraph = document.getElementById('btn-ex-graph');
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
      dom.exBadge.className = 'px-2.5 py-0.5 rounded-lg text-[11px] font-semibold shrink-0';
      headLeft.appendChild(dom.exBadge);
    }
    if (dom.exTitle) {
      dom.exTitle.className = 'text-sm sm:text-base font-bold tracking-tight truncate';
      headLeft.appendChild(dom.exTitle);
    }

    const scoreBox = document.createElement('div');
    scoreBox.className =
      'inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-mono bg-slate-200/50 dark:bg-slate-800/60 border border-slate-300/40 dark:border-slate-700/50 shrink-0';
    if (dom.exScoreOk && dom.exScoreTotal) {
      const lbl = document.createElement('span');
      lbl.className = 'opacity-65 mr-0.5';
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
    dom.exPrompt.className = 'text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200';

    const optBox = document.createElement('div');
    optBox.id = 'ex-options-box';
    optBox.className = 'grid grid-cols-1 sm:grid-cols-2 gap-2';
    dom.exOptionsBox = optBox;
    body.append(dom.exPrompt, optBox);

    const footer = document.createElement('div');
    footer.id = 'ex-active-footer';
    footer.className =
      'flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/50 dark:border-slate-700/40';

    const leftBtns = document.createElement('div');
    leftBtns.className = 'flex flex-wrap items-center gap-1.5';

    const btnGraph = document.createElement('button');
    btnGraph.type = 'button';
    btnGraph.id = 'btn-ex-graph';
    btnGraph.className =
      'fg-graph-btn px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 text-sky-600 dark:text-sky-300';
    btnGraph.innerHTML = '<i data-lucide="compass" class="w-3.5 h-3.5"></i><span>Graficar problema</span>';
    btnGraph.addEventListener('click', () => {
      if (st.activeEx) syncExerciseTo3D(st.activeEx);
    });
    dom.btnExGraph = btnGraph;
    leftBtns.appendChild(btnGraph);

    if (dom.btnExSolveNb) {
      dom.btnExSolveNb.className =
        'fg-pill px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 bg-violet-500/15 hover:bg-violet-500 text-violet-600 dark:text-violet-300 hover:text-white border-violet-400/35 transition';
      dom.btnExSolveNb.innerHTML =
        '<i data-lucide="pen-tool" class="w-3.5 h-3.5"></i><span>Resolver en Cuaderno + 3D</span>';
      leftBtns.appendChild(dom.btnExSolveNb);
    }

    if (dom.btnExRegen) {
      dom.btnExRegen.className =
        'fg-pill px-2.5 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1 opacity-75 hover:opacity-100 bg-slate-200/50 dark:bg-slate-800/60 hover:border-sky-400/50 transition';
      dom.btnExRegen.innerHTML = '<i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i><span>Nuevos datos</span>';
      leftBtns.appendChild(dom.btnExRegen);
    }

    const rightCheck = document.createElement('div');
    rightCheck.className = 'flex items-center gap-1.5 ml-auto';
    if (dom.exInput) {
      dom.exInput.className =
        'w-28 sm:w-32 px-2.5 py-1.5 rounded-xl text-xs bg-white/60 dark:bg-slate-950/50 border border-slate-300/60 dark:border-slate-700/70 outline-none focus:border-sky-400 transition';
      rightCheck.appendChild(dom.exInput);
    }
    if (dom.btnExCheck) {
      dom.btnExCheck.className =
        'px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-500/90 hover:bg-sky-500 text-white transition shrink-0';
      rightCheck.appendChild(dom.btnExCheck);
    }

    footer.append(leftBtns, rightCheck);

    const nodes = [header, body, footer];
    if (dom.exFeedback) {
      dom.exFeedback.classList.add('rounded-xl', 'px-3', 'py-2', 'text-xs');
      nodes.push(dom.exFeedback);
    }

    if (dom.exercisesGrid && card.contains(dom.exercisesGrid)) {
      const anchor = document.getElementById('ex-filter-bar') || dom.exercisesGrid;
      const wrap = document.createElement('div');
      wrap.className = 'fg-glass rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 mb-4';
      wrap.style.backdropFilter = 'blur(18px) saturate(160%)';
      wrap.style.webkitBackdropFilter = 'blur(18px) saturate(160%)';
      wrap.append(...nodes);
      card.insertBefore(wrap, anchor);
    } else {
      card.classList.remove(
        'bg-white',
        'bg-slate-50',
        'dark:bg-slate-900',
        'dark:bg-slate-900/80',
        'border-slate-200',
        'dark:border-slate-800'
      );
      card.classList.add('fg-glass', 'rounded-2xl', 'p-4', 'sm:p-5', 'flex', 'flex-col', 'gap-3.5');
      card.style.backdropFilter = 'blur(18px) saturate(160%)';
      card.style.webkitBackdropFilter = 'blur(18px) saturate(160%)';
      card.replaceChildren(...nodes);
    }
  }

  function mountExerciseFilterBar() {
    if (!dom.exercisesGrid || document.getElementById('ex-filter-bar')) return;

    const bar = document.createElement('div');
    bar.id = 'ex-filter-bar';
    bar.className = 'fg-glass flex flex-wrap items-center justify-between gap-2 mb-3.5 p-2.5 rounded-2xl text-xs';
    bar.style.backdropFilter = 'blur(18px) saturate(160%)';
    bar.style.webkitBackdropFilter = 'blur(18px) saturate(160%)';

    bar.innerHTML = `
      <div class="flex flex-wrap items-center gap-1.5">
        <select id="ex-filter-topic" aria-label="Filtrar por tema" class="px-2.5 py-1.5 rounded-xl border border-slate-300/60 dark:border-slate-700/70 bg-white/60 dark:bg-slate-950/50 text-xs outline-none focus:border-sky-400 transition">
          <option value="todos">Tema: Todos</option>
          ${PROBLEM_TOPICS.map((t) => `<option value="${t}">${t}</option>`).join('')}
        </select>
        <select id="ex-filter-level" aria-label="Filtrar por nivel" class="px-2.5 py-1.5 rounded-xl border border-slate-300/60 dark:border-slate-700/70 bg-white/60 dark:bg-slate-950/50 text-xs outline-none focus:border-sky-400 transition">
          <option value="todos">Nivel: Todos</option>
          <option value="esencial">Esencial</option>
          <option value="intermedio">Intermedio</option>
          <option value="avanzado">Avanzado</option>
          <option value="deco">DECO</option>
        </select>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" id="btn-ex-gen-deco" class="fg-pill px-3 py-1.5 rounded-xl font-semibold bg-amber-500/15 hover:bg-amber-500 text-amber-600 dark:text-amber-300 hover:text-white border-amber-400/40 transition inline-flex items-center gap-1.5">
          <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
          <span>Nuevos problemas (DECO)</span>
        </button>
        <span id="ex-filter-count" class="font-mono text-[11px] opacity-60"></span>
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
      empty.className = 'fg-glass col-span-full rounded-2xl text-center text-xs opacity-65 py-6';
      empty.textContent = 'No hay problemas para ese filtro. Pulsa "Nuevos problemas (DECO)".';
      dom.exercisesGrid.appendChild(empty);
      return;
    }

    for (const prob of list) {
      const active = st.activeEx && st.activeEx.id === prob.id;
      const lvl = LEVEL_META[prob.level] || LEVEL_META.deco;
      const isDeco = prob.level === 'deco';

      const card = document.createElement('div');
      card.role = 'button';
      card.tabIndex = 0;
      card.className = `fg-glass fg-interactive cursor-pointer text-left p-3.5 rounded-2xl flex flex-col gap-2 ${
        active
          ? isDeco
            ? 'ring-1 ring-amber-400/70 !border-amber-400/70'
            : 'ring-1 ring-sky-400/70 !border-sky-400/70'
          : ''
      }`;
      card.style.backdropFilter = 'blur(18px) saturate(160%)';
      card.style.webkitBackdropFilter = 'blur(18px) saturate(160%)';

      const head = document.createElement('div');
      head.className = 'flex items-center justify-between gap-2';
      head.innerHTML = `
        <span class="px-2 py-0.5 rounded-lg text-[10px] font-semibold ${lvl.cls}">${lvl.label}</span>
        <span class="font-mono text-[10px] opacity-45">#${prob.id}</span>
      `;

      const title = document.createElement('h4');
      title.className = 'text-xs font-bold leading-snug line-clamp-1';
      title.textContent = prob.title;

      const snippet = document.createElement('p');
      snippet.className = 'text-[11px] opacity-75 line-clamp-2 leading-relaxed';
      snippet.textContent = prob.prompt;

      const footer = document.createElement('div');
      footer.className = 'flex justify-end pt-1 mt-auto';

      const btnGraph = document.createElement('button');
      btnGraph.type = 'button';
      btnGraph.className =
        'fg-graph-btn px-2.5 py-1 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 text-sky-600 dark:text-sky-300';
      btnGraph.innerHTML = '<i data-lucide="compass" class="w-3 h-3"></i><span>Graficar</span>';
      btnGraph.addEventListener('click', (ev) => {
        ev.stopPropagation();
        selectExercise(prob, true);
      });

      footer.appendChild(btnGraph);
      card.append(head, title, snippet, footer);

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

  function renderExercisesUI() {
    if (!st.activeEx) return;
    mountActiveProblemControls();

    const prob = st.activeEx;
    const lvl = LEVEL_META[prob.level] || LEVEL_META.deco;

    if (dom.exBadge) {
      dom.exBadge.className = `px-2.5 py-0.5 rounded-lg text-[11px] font-semibold shrink-0 ${lvl.cls}`;
      dom.exBadge.textContent = `${lvl.label} · #${prob.id}`;
    }
    if (dom.exTitle) dom.exTitle.textContent = prob.title;
    if (dom.exScoreOk) dom.exScoreOk.textContent = String(st.exScore.ok);
    if (dom.exScoreTotal) dom.exScoreTotal.textContent = String(st.exScore.total);
    if (dom.exPrompt) dom.exPrompt.textContent = prob.prompt;

    if (dom.exInput) {
      dom.exInput.placeholder = `Respuesta (${prob.unit})`;
      if (dom.exInput.value !== st.exAnswer) dom.exInput.value = st.exAnswer;
    }

    if (dom.exOptionsBox) {
      dom.exOptionsBox.innerHTML = '';
      prob.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const answered = st.exStatus !== null;
        const isChosen = st.selectedOptIdx === idx;

        let cls = 'fg-glass fg-interactive';
        if (answered) {
          if (opt.isCorrect) {
            cls = 'border border-emerald-500/80 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold';
          } else if (isChosen) {
            cls = 'border border-rose-500/80 bg-rose-500/15 text-rose-700 dark:text-rose-300';
          } else {
            cls = 'fg-glass opacity-50';
          }
        }

        btn.className = `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-left text-xs transition ${cls}`;
        btn.innerHTML = `
          <span class="w-6 h-6 rounded-lg font-mono font-bold text-[11px] flex items-center justify-center shrink-0 ${
            answered && opt.isCorrect
              ? 'bg-emerald-500 text-white'
              : answered && isChosen
              ? 'bg-rose-500 text-white'
              : 'bg-slate-200/70 dark:bg-slate-800/80'
          }">${opt.letter}</span>
          <span class="truncate">${opt.label}</span>
        `;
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
        if (st.exStatus === 'ok') {
          dom.exFeedback.classList.add('bg-emerald-500/15', 'text-emerald-500');
          dom.exFeedbackText.textContent = `¡Correcto! (${prob.answerLabel}) — ${prob.hint}`;
        } else {
          dom.exFeedback.classList.add('bg-rose-500/15', 'text-rose-500');
          dom.exFeedbackText.textContent = `Incorrecto. Exacto: ${prob.answerLabel} — ${prob.hint}`;
        }
        GeoApp.renderTex?.(dom.exFeedbackFormula, prob.tex, false);
      }
    }

    renderExercisesGrid();
  }

  /* ==================== RENDERIZADO DEL FORMULARIO KATEX ==================== */

  function injectFormulaGlassStyles() {
    if (document.getElementById('geo-formulas-glass-styles')) return;
    const style = document.createElement('style');
    style.id = 'geo-formulas-glass-styles';
    style.textContent = `
      .fg-glass {
        background: rgba(255, 255, 255, 0.72);
        backdrop-filter: blur(20px) saturate(160%);
        -webkit-backdrop-filter: blur(20px) saturate(160%);
        border: 1px solid rgba(148, 163, 184, 0.28);
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.65),
          0 8px 24px -12px rgba(15, 23, 42, 0.14);
        transition: border-color 0.22s ease, box-shadow 0.22s ease, transform 0.22s ease, background 0.22s ease;
      }
      .dark .fg-glass {
        background: rgba(15, 23, 42, 0.58);
        border-color: rgba(148, 163, 184, 0.16);
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.18),
          0 10px 28px -12px rgba(2, 6, 23, 0.65);
      }
      .fg-interactive:hover,
      .fg-interactive:focus-visible {
        border-color: rgba(56, 189, 248, 0.58);
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.28),
          0 0 0 1px rgba(56, 189, 248, 0.28),
          0 10px 26px -10px rgba(56, 189, 248, 0.35),
          0 0 18px -6px rgba(139, 92, 246, 0.25);
        transform: translateY(-1px);
      }
      .fg-interactive:active {
        transform: translateY(0) scale(0.992);
      }
      .fg-folder-wrap {
        position: relative;
        padding-top: 16px;
      }
      .fg-folder-tab {
        position: absolute;
        top: 0;
        left: 14px;
        height: 20px;
        padding: 0 10px;
        border-radius: 10px 10px 0 0;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.03em;
        background: rgba(255, 255, 255, 0.8);
        border: 1px solid rgba(148, 163, 184, 0.28);
        border-bottom: none;
        backdrop-filter: blur(16px) saturate(160%);
        -webkit-backdrop-filter: blur(16px) saturate(160%);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7);
        z-index: 1;
      }
      .dark .fg-folder-tab {
        background: rgba(30, 41, 59, 0.72);
        border-color: rgba(148, 163, 184, 0.18);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
      }
      .fg-folder-card {
        border-radius: 16px;
        position: relative;
        z-index: 2;
      }
      .fg-pill {
        border: 1px solid transparent;
        transition: all 0.18s ease;
      }
      .fg-pill-active {
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.22), rgba(139, 92, 246, 0.22));
        border-color: rgba(56, 189, 248, 0.55);
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.25),
          0 0 14px -4px rgba(56, 189, 248, 0.45);
      }
      .fg-tex-box {
        background: rgba(241, 245, 249, 0.65);
        border: 1px solid rgba(148, 163, 184, 0.22);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
      }
      .dark .fg-tex-box {
        background: rgba(2, 6, 23, 0.46);
        border-color: rgba(148, 163, 184, 0.14);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
      }
      .fg-graph-btn {
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.18), rgba(99, 102, 241, 0.18));
        border: 1px solid rgba(56, 189, 248, 0.42);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28);
        transition: all 0.18s ease;
      }
      .fg-graph-btn:hover {
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.88), rgba(99, 102, 241, 0.88));
        border-color: rgba(125, 211, 252, 0.85);
        color: #fff;
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.35),
          0 0 16px -4px rgba(56, 189, 248, 0.65);
      }
    `;
    document.head.appendChild(style);
  }

  function cleanFormulaCat(cat) {
    return String(cat || '').replace(/^\d+\.\s*/, '');
  }

  function getFormulaFolderIndex(cat) {
    const idx = FORMULA_FOLDERS.indexOf(cat);
    return idx >= 0 ? idx + 1 : 0;
  }

  function getFormulaBlock(cat) {
    const raw = String(cat || '');
    const m = raw.match(/^(\d+)/);
    if (m) return Number(m[1]) >= 12 ? 'espacio' : 'plana';
    const norm = normalizeFormulaText(raw);
    if (/espacio|rectas y planos|diedro|triedro|poliedro|prisma|piramide|cilindro|cono|esfera|solido|pappus|platonico/.test(norm)) {
      return 'espacio';
    }
    if (/plana|angulo|segmento|triangulo|poligono|cuadrilatero|circunferencia|metrica|area|semejanza|congruencia|proporcionalidad/.test(norm)) {
      return 'plana';
    }
    const idx = getFormulaFolderIndex(cat);
    return idx >= 12 ? 'espacio' : 'plana';
  }

  function getFormulaKind(f) {
    if (f && f.kind) {
      const k = normalizeFormulaText(f.kind);
      if (k.startsWith('teo')) return 'Teorema';
      if (k.startsWith('prop')) return 'Propiedad';
      if (k.startsWith('form')) return 'Fórmula';
    }
    const name = normalizeFormulaText(f && f.name);
    if (/teorema|pitagoras|thales|menelao|ceva|stewart|ptolomeo|poncelet|pitot|heron|euler|pappus/.test(name)) {
      return 'Teorema';
    }
    if (/propiedad|criterio|relacion|naturaleza|elementos|suma de|desigualdad/.test(name)) {
      return 'Propiedad';
    }
    return 'Fórmula';
  }

  function getFormulaKindBadge(kind) {
    if (kind === 'Teorema') {
      return 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/25';
    }
    if (kind === 'Propiedad') {
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25';
    }
    return 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/25';
  }

  function normalizeFormulaText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  let formulaSearchTimer = null;

  function mountFormulaCategories() {
    if (!dom.formulasGrid) return;
    injectFormulaGlassStyles();

    // Ocultar botones antiguos .formula-cat-btn si existen en index.html sin romper el DOM
    const legacyBtns = document.querySelectorAll('.formula-cat-btn');
    if (legacyBtns.length) {
      const legacyParent = legacyBtns[0].parentElement;
      legacyBtns.forEach((btn) => btn.classList.add('hidden'));
      if (legacyParent && legacyParent.children.length === legacyBtns.length) {
        legacyParent.classList.add('hidden');
      }
    }

    if (st.formulaCat !== 'Todos' && !FORMULA_FOLDERS.includes(st.formulaCat)) {
      st.formulaCat = 'Todos';
    }

    let toolbar = document.getElementById('formulas-glass-toolbar');
    if (!toolbar) {
      toolbar = document.createElement('div');
      toolbar.id = 'formulas-glass-toolbar';
      toolbar.className = 'fg-glass rounded-2xl p-2.5 mb-4 flex flex-col gap-2.5';
      dom.formulasGrid.parentNode.insertBefore(toolbar, dom.formulasGrid);
    }

    toolbar.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1" role="group" aria-label="Filtrar por bloque">
          <button type="button" data-fg-block="all" class="fg-pill px-2.5 py-1 rounded-xl text-[11px] font-semibold">Todos</button>
          <button type="button" data-fg-block="plana" class="fg-pill px-2.5 py-1 rounded-xl text-[11px] font-semibold">Plana</button>
          <button type="button" data-fg-block="espacio" class="fg-pill px-2.5 py-1 rounded-xl text-[11px] font-semibold">Espacio</button>
        </div>

        <div class="relative flex-1 min-w-[200px] max-w-xs">
          <i data-lucide="search" class="w-3.5 h-3.5 opacity-55 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"></i>
          <input
            type="search"
            id="formulas-search-input"
            placeholder="Buscar fórmula, teorema o tema..."
            autocomplete="off"
            class="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-white/60 dark:bg-slate-950/50 border border-slate-300/60 dark:border-slate-700/70 outline-none focus:border-sky-400 transition"
          />
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-200/60 dark:border-slate-700/40">
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex flex-wrap items-center gap-1" role="group" aria-label="Filtrar por nivel">
            <span class="text-[10px] uppercase tracking-wider font-bold opacity-55 mr-0.5">Nivel</span>
            <button type="button" data-fg-level="0" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold">Todos</button>
            <button type="button" data-fg-level="1" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">Esencial</button>
            <button type="button" data-fg-level="2" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold text-sky-600 dark:text-sky-400">Intermedio</button>
            <button type="button" data-fg-level="3" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold text-amber-600 dark:text-amber-400">Avanzado</button>
          </div>
          <div class="flex flex-wrap items-center gap-1" role="group" aria-label="Filtrar por tipo">
            <span class="text-[10px] uppercase tracking-wider font-bold opacity-55 mr-0.5">Tipo</span>
            <button type="button" data-fg-kind="all" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold">Todos</button>
            <button type="button" data-fg-kind="Fórmula" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold text-sky-600 dark:text-sky-300">Fórmula</button>
            <button type="button" data-fg-kind="Teorema" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold text-violet-600 dark:text-violet-300">Teorema</button>
            <button type="button" data-fg-kind="Propiedad" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">Propiedad</button>
          </div>
        </div>
        <span id="formulas-toolbar-count" class="font-mono text-[10px] opacity-60"></span>
      </div>
    `;

    dom.formulasToolbar = toolbar;
    dom.formulasSearchInput = toolbar.querySelector('#formulas-search-input');
    dom.formulasToolbarCount = toolbar.querySelector('#formulas-toolbar-count');

    toolbar.querySelectorAll('[data-fg-block]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.formulaBlock = btn.dataset.fgBlock;
        if (st.formulaCat !== 'Todos' && st.formulaBlock !== 'all' && getFormulaBlock(st.formulaCat) !== st.formulaBlock) {
          st.formulaCat = 'Todos';
        }
        renderFormulasUI();
      });
    });

    toolbar.querySelectorAll('[data-fg-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.formulaLevel = Number(btn.dataset.fgLevel) || 0;
        renderFormulasUI();
      });
    });

    toolbar.querySelectorAll('[data-fg-kind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.formulaKind = btn.dataset.fgKind || 'all';
        renderFormulasUI();
      });
    });

    dom.formulasSearchInput?.addEventListener('input', (e) => {
      st.formulaQuery = e.target.value || '';
      clearTimeout(formulaSearchTimer);
      formulaSearchTimer = setTimeout(() => {
        renderFormulasUI();
      }, 80);
    });
  }


  const SOLID_3D_KEYS = new Set([
    'cubo', 'tetraedro', 'octaedro', 'dodecaedro', 'icosaedro',
    'prisma', 'cilindro', 'piramide', 'cono', 'esfera',
    'tronco_cono', 'tronco_piramide',
  ]);

      function inferFormulaSceneMode(f) {
    if (!f) return 'base';
    if (f.sceneMode) return f.sceneMode;

    const norm = (s) =>
      String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

    const name = norm(f.name);
    const tex = norm(f.tex);
    const key = f.graphKey || '';
    const isTriKey = key === 'triangulo_oblicuo' || key === 'triangulo_rect';

    // 1. Escenas 3D específicas (sin leer f.cat)
    if (name.includes('tres perpendiculares')) return 'tres_perpendiculares';
    if (name.includes('proyeccion ortogonal')) return 'proyeccion_plano';
    if (
      (name.includes('euler') && !name.includes('cuadrilatero') && !name.includes('recta de euler')) ||
      name.includes('numero de aristas') ||
      name.includes('diagonales de un poliedro') ||
      name.includes('suma de angulos internos de todas las caras')
    ) {
      return 'poliedro_euler';
    }
    if (/diedro|triedro|angulo poliedro/.test(name)) return 'diedro_triedro';
    if (/pappus|guldin/.test(name)) return 'pappus_revolucion';
    if (/huso|cuna|sector esferico|segmento esferico|zona esferica/.test(name)) {
      return 'huso_sector_esfera';
    }
    if (/semejanza de piramides|semejanza de conos/.test(name)) return 'solidos_semejantes';
    if (
      (name.includes('tronco') && (name.includes('prisma') || name.includes('cilindro'))) ||
      (name.includes('oblicuo') && (name.includes('prisma') || name.includes('cilindro')))
    ) {
      return 'tronco_prisma_cilindro';
    }
    if (key === 'tronco_cono' || key === 'tronco_piramide' || name.includes('casquete')) {
      return 'tronco_casquete';
    }
    if (SOLID_3D_KEYS.has(key) && /inscrit|circunscrit/.test(name)) return 'solido_esfera';
    if (SOLID_3D_KEYS.has(key) || key === 'semiesfera') return 'base';

    // 2. Trigonometría y leyes en triángulos
    if (/ley de senos|ley de cosenos|\beuclides\b/.test(name)) return 'ley_senos_cosenos';
    if (
      key !== 'sector_circular' &&
      (/\\(sin|cos|tan)(?![a-z])/.test(tex) || name.includes('trigonometr'))
    ) {
      return 'trig_triangulo';
    }

    // 3. Ángulos y segmentos
    if (key === 'angulos') {
      if (name.includes('bisectriz')) return 'ang_bisectriz';
      if (name.includes('complement')) return 'ang_complemento';
      if (name.includes('suplement')) return 'ang_suplemento';
      if (/paralela|serrucho|alterno|conjugado|escalera/.test(name)) return 'ang_paralelas';
      return 'ang_simple';
    }
    if (/\bth?ales\b|proporcional/.test(name)) return 'thales';
    if (key === 'segmentos') return 'seg_basico';

    // 4. Polígonos estrella, triángulos y líneas notables
    if (name.includes('estrella')) return 'estrella_poligono';
    if (
      /bumeran|mariposa|pescadito|lunula|recta de euler|punto interior/.test(name) ||
      (isTriKey && /angulo exterior|angulos externos|suma de angulos internos/.test(name))
    ) {
      return 'tri_propiedades';
    }
    if (
      key !== 'trapecio' &&
      key !== 'angulos' &&
      key !== 'cuadrilatero' &&
      /menelao|ceva|stewart|apolonio|incentro|baricentro|bisectri|mediana/.test(name)
    ) {
      return 'ceviana_teoremas';
    }
    if (/pitagoras|relaciones en triangulo|inversa del cuadrado|naturaleza del triangulo/.test(name)) {
      return 'tri_relaciones';
    }
    if ((name.includes('semejanza') && !name.includes('relacion de areas')) || name.includes('congruencia')) {
      return 'tri_semejanza';
    }
    if (name.includes('relacion de areas')) return 'relacion_areas';
    if ((name.includes('base media') && isTriKey) || /mediatriz|altura/.test(name)) {
      return 'tri_lineas';
    }

    // 5. Circunferencia, áreas circulares, trapecio y polígonos
    if (/poncelet|inradio/.test(name)) return 'poncelet';
    if (/pitot|steiner/.test(name)) return 'pitot';
    if (/inscriptible|ptolomeo|brahmagupta/.test(name)) return 'inscriptible';
    if (name.includes('tangente') && /secante|exterior|radio/.test(name)) {
      return 'circ_tangente_secante';
    }
    if (name.includes('cuerda') || (key === 'circunferencia' && name.includes('angulo interior'))) {
      return 'circ_cuerdas';
    }
    if (key === 'sector_circular' || /corona|sector|semicirculo|cuadrante/.test(name)) {
      return 'corona_sector';
    }
    if (key === 'circunferencia') return 'circ_angulos';
    if (key === 'trapecio') return 'trapecio_aux';
    if (key === 'poligono') return 'poligono_diag';

    // Respaldo final seguro
    return 'base';
  }



    const FORMULA_LEVEL_SECTIONS = [
    {
      level: 1,
      title: '01 · Nivel Esencial',
      dotCls: 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.75)]',
      titleCls: 'text-emerald-600 dark:text-emerald-400',
      lineCls: 'from-emerald-500/40 to-transparent',
    },
    {
      level: 2,
      title: '02 · Nivel Intermedio',
      dotCls: 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.75)]',
      titleCls: 'text-sky-600 dark:text-sky-400',
      lineCls: 'from-sky-500/40 to-transparent',
    },
    {
      level: 3,
      title: '03 · Nivel Avanzado',
      dotCls: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.75)]',
      titleCls: 'text-amber-600 dark:text-amber-400',
      lineCls: 'from-amber-500/40 via-violet-500/30 to-transparent',
    },
  ];

  let formulaTexObserver = null;

  function resetFormulaTexObserver() {
    if (formulaTexObserver) {
      formulaTexObserver.disconnect();
      formulaTexObserver = null;
    }
    if (typeof IntersectionObserver !== 'function') return;
    const rootEl = document.getElementById('view-formulas');
    formulaTexObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const span = entry.target;
          const rawTex = span.dataset.pendingTex;
          if (rawTex !== undefined) {
            delete span.dataset.pendingTex;
            GeoApp.renderTex?.(span, rawTex, true);
          }
          formulaTexObserver?.unobserve(span);
        });
      },
      { root: rootEl || null, rootMargin: '260px 0px', threshold: 0.01 }
    );
  }

  function observeFormulaTex(texSpan, texStr) {
    if (!texSpan) return;
    if (formulaTexObserver) {
      texSpan.dataset.pendingTex = texStr;
      texSpan.textContent = '…';
      formulaTexObserver.observe(texSpan);
    } else {
      GeoApp.renderTex?.(texSpan, texStr, true);
    }
  }

  function createFormulaCard(f, showFolderTag = false) {
    const card = document.createElement('div');
    card.className = 'fg-glass fg-interactive rounded-2xl p-3.5 flex flex-col justify-between gap-2.5';

    const top = document.createElement('div');
    top.className = 'flex items-start justify-between gap-2';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'min-w-0 flex flex-col gap-1';

    const metaRow = document.createElement('div');
    metaRow.className = 'flex flex-wrap items-center gap-1.5';

    const kind = getFormulaKind(f);
    const kindBadge = document.createElement('span');
    kindBadge.className = `px-1.5 py-0.5 rounded-md text-[9.5px] font-bold uppercase tracking-wide shrink-0 ${getFormulaKindBadge(kind)}`;
    kindBadge.textContent = kind;
    metaRow.appendChild(kindBadge);

    if (showFolderTag) {
      const folderIdx = String(getFormulaFolderIndex(f.cat)).padStart(2, '0');
      const tag = document.createElement('span');
      tag.className = 'text-[10px] font-mono opacity-60 truncate';
      tag.textContent = `${folderIdx} · ${cleanFormulaCat(f.cat)}`;
      metaRow.appendChild(tag);
    }
    titleWrap.appendChild(metaRow);

    const nameEl = document.createElement('h4');
    nameEl.className = 'text-xs font-bold leading-snug';
    nameEl.textContent = f.name;
    titleWrap.appendChild(nameEl);

    const btnGraph = document.createElement('button');
    btnGraph.type = 'button';
    btnGraph.className =
      'fg-graph-btn px-2.5 py-1 rounded-xl text-[11px] font-semibold shrink-0 inline-flex items-center gap-1 text-sky-600 dark:text-sky-300';
    btnGraph.innerHTML = '<i data-lucide="compass" class="w-3.5 h-3.5"></i><span>Graficar</span>';
    btnGraph.addEventListener('click', () => {
      if (GeoApp.motor3d && typeof GeoApp.motor3d.jumpToFormula === 'function') {
        GeoApp.motor3d.jumpToFormula({
          graphKey: f.graphKey || 'triangulo_oblicuo',
          sceneMode: f.sceneMode || null,
          params: f.params || {},
          title: f.name,
          tex: f.tex || '',
          cat: f.cat || '',
          explanation: f.explanation || '',
          proof: f.proof || '',
          tips: f.tips || '',
          symbolic: true,
          preferSymbolic: true,
        });
      }
    });


    top.appendChild(titleWrap);
    top.appendChild(btnGraph);

    const texBox = document.createElement('div');
    texBox.className = 'fg-tex-box rounded-xl px-3 py-2.5 overflow-x-auto flex items-center justify-center min-h-[48px]';
    const texSpan = document.createElement('span');
    texSpan.className = 'text-sm inline-block align-middle';
    observeFormulaTex(texSpan, f.tex);
    texBox.appendChild(texSpan);

    card.appendChild(top);
    card.appendChild(texBox);

    return card;
  }

  function renderGroupedFormulas(container, items, showFolderTag = false) {
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'fg-glass rounded-2xl p-6 text-center text-xs opacity-70';
      empty.textContent = 'No se encontraron fórmulas con los filtros actuales.';
      container.appendChild(empty);
      return;
    }

    for (const sec of FORMULA_LEVEL_SECTIONS) {
      if (st.formulaLevel && st.formulaLevel !== sec.level) continue;
      const groupItems = items.filter((f) => (f.level || 1) === sec.level);
      if (!groupItems.length) continue;

      const section = document.createElement('section');
      section.className = 'flex flex-col gap-2.5';

      const secHeader = document.createElement('div');
      secHeader.className = 'flex items-center gap-2 px-1';
      secHeader.innerHTML = `
        <span class="w-2 h-2 rounded-full shrink-0 ${sec.dotCls}"></span>
        <h3 class="text-xs font-extrabold tracking-wide uppercase ${sec.titleCls}">${sec.title}</h3>
        <span class="text-[10px] font-mono opacity-55">(${groupItems.length})</span>
        <span class="h-px flex-1 bg-gradient-to-r ${sec.lineCls}"></span>
      `;
      section.appendChild(secHeader);

      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-1 md:grid-cols-2 gap-3';
      for (const f of groupItems) {
        grid.appendChild(createFormulaCard(f, showFolderTag));
      }
      section.appendChild(grid);
      container.appendChild(section);
    }
  }

  function renderFormulasUI() {
    if (!dom.formulasGrid) return;

    // Sincronizar estado visual de la barra superior
    if (dom.formulasToolbar) {
      dom.formulasToolbar.querySelectorAll('[data-fg-block]').forEach((btn) => {
        const active = btn.dataset.fgBlock === st.formulaBlock;
        btn.classList.toggle('fg-pill-active', active);
        btn.classList.toggle('opacity-70', !active);
      });
      dom.formulasToolbar.querySelectorAll('[data-fg-level]').forEach((btn) => {
        const active = Number(btn.dataset.fgLevel) === st.formulaLevel;
        btn.classList.toggle('fg-pill-active', active);
        btn.classList.toggle('opacity-70', !active);
      });
      dom.formulasToolbar.querySelectorAll('[data-fg-kind]').forEach((btn) => {
        const active = (btn.dataset.fgKind || 'all') === st.formulaKind;
        btn.classList.toggle('fg-pill-active', active);
        btn.classList.toggle('opacity-70', !active);
      });
    }
    if (dom.formulasSearchInput && dom.formulasSearchInput.value !== st.formulaQuery) {
      dom.formulasSearchInput.value = st.formulaQuery;
    }

    resetFormulaTexObserver();
    dom.formulasGrid.innerHTML = '';

    const rawQuery = String(st.formulaQuery || '').trim();
    const normQuery = normalizeFormulaText(rawQuery);
    const matchesKind = (f) => st.formulaKind === 'all' || getFormulaKind(f) === st.formulaKind;

    const visibleFolders = FORMULA_FOLDERS.filter((cat) => {
      if (st.formulaBlock === 'all') return true;
      return getFormulaBlock(cat) === st.formulaBlock;
    });

    // MODO 1: Buscador activo → resultados agrupados directamente por nivel
    if (normQuery) {
      const matched = FORMULAS.filter((f) => {
        if (st.formulaBlock !== 'all' && getFormulaBlock(f.cat) !== st.formulaBlock) return false;
        if (st.formulaLevel && (f.level || 1) !== st.formulaLevel) return false;
        if (!matchesKind(f)) return false;
        const hay = normalizeFormulaText(`${f.name} ${f.tex} ${cleanFormulaCat(f.cat)} ${getFormulaKind(f)}`);
        return hay.includes(normQuery);
      });

      if (dom.formulasToolbarCount) {
        dom.formulasToolbarCount.textContent = `${matched.length} resultados`;
      }

      const wrap = document.createElement('div');
      wrap.className = 'col-span-full flex flex-col gap-4';
      renderGroupedFormulas(wrap, matched, true);
      dom.formulasGrid.appendChild(wrap);
      GeoApp.refreshIcons?.();
      return;
    }

    // MODO 2: Vista de Carpetas Visuales (st.formulaCat === 'Todos')
    if (st.formulaCat === 'Todos') {
      const wrap = document.createElement('div');
      wrap.className = 'col-span-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5';

      let totalVisibleFormulas = 0;

      visibleFolders.forEach((cat) => {
        const folderIdx = getFormulaFolderIndex(cat);
        const block = getFormulaBlock(cat);
        const isSpace = block === 'espacio';
        const cleanTitle = cleanFormulaCat(cat);

        const allInCat = FORMULAS.filter((f) => f.cat === cat);
        const filteredInCat = allInCat.filter((f) => {
          if (st.formulaLevel && (f.level || 1) !== st.formulaLevel) return false;
          if (!matchesKind(f)) return false;
          return true;
        });

        if (!filteredInCat.length) return;
        totalVisibleFormulas += filteredInCat.length;

        const c1 = allInCat.filter((f) => (f.level || 1) === 1).length;
        const c2 = allInCat.filter((f) => (f.level || 1) === 2).length;
        const c3 = allInCat.filter((f) => (f.level || 1) === 3).length;

        const folderWrap = document.createElement('div');
        folderWrap.className = 'fg-folder-wrap';

        const tab = document.createElement('div');
        tab.className = 'fg-folder-tab';
        tab.innerHTML = `
          <span class="font-mono ${isSpace ? 'text-violet-600 dark:text-violet-400' : 'text-sky-600 dark:text-sky-400'}">${String(folderIdx).padStart(2, '0')}</span>
          <span class="opacity-40">·</span>
          <span class="uppercase text-[9px] opacity-75">${isSpace ? 'Espacio' : 'Plana'}</span>
        `;

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'fg-glass fg-interactive fg-folder-card w-full text-left p-3.5 flex flex-col gap-3';
        card.innerHTML = `
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isSpace
                  ? 'bg-violet-500/15 text-violet-500 dark:text-violet-300'
                  : 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
              }">
                <i data-lucide="${isSpace ? 'box' : 'folder-open'}" class="w-4 h-4"></i>
              </div>
              <div class="min-w-0">
                <div class="text-xs font-bold leading-snug line-clamp-2">${cleanTitle}</div>
                <div class="text-[11px] opacity-60 font-mono mt-0.5">${filteredInCat.length} ${filteredInCat.length === 1 ? 'fórmula' : 'fórmulas'}</div>
              </div>
            </div>
            <i data-lucide="chevron-right" class="w-4 h-4 opacity-45 shrink-0 mt-1"></i>
          </div>

          <div class="flex items-center gap-2 pt-2 border-t border-slate-200/50 dark:border-slate-700/40 text-[10px] font-mono">
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" title="Nivel Esencial">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>${c1}
            </span>
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sky-500/12 text-sky-600 dark:text-sky-400" title="Nivel Intermedio">
              <span class="w-1.5 h-1.5 rounded-full bg-sky-400"></span>${c2}
            </span>
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/12 text-amber-600 dark:text-amber-400" title="Nivel Avanzado">
              <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>${c3}
            </span>
          </div>
        `;

        card.addEventListener('click', () => {
          st.formulaCat = cat;
          renderFormulasUI();
        });

        folderWrap.appendChild(tab);
        folderWrap.appendChild(card);
        wrap.appendChild(folderWrap);
      });

      if (dom.formulasToolbarCount) {
        dom.formulasToolbarCount.textContent = `${visibleFolders.length} carpetas · ${totalVisibleFormulas} fórmulas`;
      }

      dom.formulasGrid.appendChild(wrap);
      GeoApp.refreshIcons?.();
      return;
    }

    // MODO 3: Vista Interna de Carpeta (con navegación < > y agrupación por nivel)
    const activeCat = st.formulaCat;
    const folderIdx = getFormulaFolderIndex(activeCat);
    const cleanTitle = cleanFormulaCat(activeCat);
    const isSpace = getFormulaBlock(activeCat) === 'espacio';

    const navList = visibleFolders.includes(activeCat) ? visibleFolders : FORMULA_FOLDERS;
    const pos = navList.indexOf(activeCat);
    const prevCat = pos > 0 ? navList[pos - 1] : navList[navList.length - 1];
    const nextCat = pos >= 0 && pos < navList.length - 1 ? navList[pos + 1] : navList[0];

    const items = FORMULAS.filter((f) => {
      if (f.cat !== activeCat) return false;
      if (st.formulaLevel && (f.level || 1) !== st.formulaLevel) return false;
      if (!matchesKind(f)) return false;
      return true;
    });

    if (dom.formulasToolbarCount) {
      dom.formulasToolbarCount.textContent = `${items.length} fórmulas en carpeta`;
    }

    const wrap = document.createElement('div');
    wrap.className = 'col-span-full flex flex-col gap-4';

    const header = document.createElement('div');
    header.className = 'fg-glass rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5';
    header.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0">
        <button type="button" id="btn-fg-back" class="fg-pill px-2.5 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1 bg-slate-200/60 dark:bg-slate-800/70 hover:border-sky-400/60 transition shrink-0">
          <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
          <span>Carpetas</span>
        </button>
        <div class="flex items-center gap-2 min-w-0">
          <span class="px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold shrink-0 ${
            isSpace
              ? 'bg-violet-500/15 text-violet-600 dark:text-violet-400'
              : 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
          }">${String(folderIdx).padStart(2, '0')}</span>
          <h3 class="text-sm font-extrabold truncate">${cleanTitle}</h3>
        </div>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <button type="button" id="btn-fg-prev" title="Carpeta anterior: ${cleanFormulaCat(prevCat)}" class="fg-pill w-8 h-8 rounded-xl inline-flex items-center justify-center bg-slate-200/50 dark:bg-slate-800/60 hover:border-sky-400/60 transition">
          <i data-lucide="chevron-left" class="w-4 h-4"></i>
        </button>
        <button type="button" id="btn-fg-next" title="Carpeta siguiente: ${cleanFormulaCat(nextCat)}" class="fg-pill w-8 h-8 rounded-xl inline-flex items-center justify-center bg-slate-200/50 dark:bg-slate-800/60 hover:border-sky-400/60 transition">
          <i data-lucide="chevron-right" class="w-4 h-4"></i>
        </button>
      </div>
    `;

    header.querySelector('#btn-fg-back')?.addEventListener('click', () => {
      st.formulaCat = 'Todos';
      renderFormulasUI();
    });
    header.querySelector('#btn-fg-prev')?.addEventListener('click', () => {
      st.formulaCat = prevCat;
      renderFormulasUI();
    });
    header.querySelector('#btn-fg-next')?.addEventListener('click', () => {
      st.formulaCat = nextCat;
      renderFormulasUI();
    });

    wrap.appendChild(header);
    renderGroupedFormulas(wrap, items, false);
    dom.formulasGrid.appendChild(wrap);

    GeoApp.refreshIcons?.();
  }




  /* ==================== INICIALIZACIÓN ==================== */

  function init() {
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

    // Pestaña Fórmulas
    dom.formulasGrid = document.getElementById('formulas-grid');

    // Arranque obligatorio en 'todos' y generación automática del lote inicial DECO (12 problemas)
    st.exTopic = 'todos';
    st.exLevel = 'todos';
    const initialBatch = generateBatch(12, 'todos', 'todos');
    st.activeEx = initialBatch[0] || null;

    // Montar controles de alternativas, botón "Graficar problema" y barra de filtros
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
      const fresh = generateProblem(st.exTopic, st.exLevel, st.activeEx.tplId);
      const idx = EXERCISES.findIndex((e) => e.id === st.activeEx.id);
      if (idx >= 0) EXERCISES[idx] = fresh;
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

   // Inyectar estilos Liquid Glass y montar barra de filtros del Formulario
    injectFormulaGlassStyles();
    mountFormulaCategories();



    // Re-renderizado de KaTeX cuando termine la carga completa o al abrir la pestaña Fórmulas
    window.addEventListener('load', () => {
      renderExercisesUI();
      if (GeoApp.state?.activeTab === 'formulas') renderFormulasUI();
    });

    GeoApp.on?.('tabChange', ({ tab }) => {
      if (tab === 'formulas') renderFormulasUI();
    });

    renderExercisesUI();
    renderNotebookExBar();
    renderFormulasUI();
  }

  GeoApp.ejercicios = {
    init,
    EXERCISES,
    FORMULAS,
    registerExtraFormulas,
    selectExercise,
    checkExercise,
    solveInNotebook,
  };
})();
