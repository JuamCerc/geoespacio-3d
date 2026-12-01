/* ============================================================================
 * motor3d.js — GeoEspacio 3D
 * Motor Three.js completo: sólidos platónicos y clásicos, figuras inscritas,
 * Modo Interior (Rayos X), constructor 3D con imán de vértices/fracciones,
 * adaptación proporcional, Visor de Tamaños proyectado y captura limpia.
 * ============================================================================ */

(function () {
  const GeoApp = window.GeoApp;
  if (!GeoApp) return;

  const fmt = GeoApp.fmt;

  const SOLID_CATALOG = {
    platonic: [
      { id: 'tetrahedron', name: 'Tetraedro Regular', short: 'Tetraedro' },
      { id: 'cube', name: 'Hexaedro (Cubo)', short: 'Cubo' },
      { id: 'octahedron', name: 'Octaedro Regular', short: 'Octaedro' },
      { id: 'dodecahedron', name: 'Dodecaedro Regular', short: 'Dodecaedro' },
      { id: 'icosahedron', name: 'Icosaedro Regular', short: 'Icosaedro' },
    ],
    classic: [
      { id: 'prism', name: 'Prisma (Recto / Oblicuo)', short: 'Prisma' },
      { id: 'pyramid', name: 'Pirámide Regular', short: 'Pirámide' },
      { id: 'cylinder', name: 'Cilindro Circular', short: 'Cilindro' },
      { id: 'cone', name: 'Cono Circular', short: 'Cono' },
      { id: 'sphere', name: 'Esfera', short: 'Esfera' },
      { id: 'spherical_cap', name: 'Casquete Esférico', short: 'Casquete' },
            { id: 'pyramid_frustum', name: 'Tronco de Pirámide', short: 'Tr. Pirámide' },
      { id: 'cone_frustum', name: 'Tronco de Cono', short: 'Tr. Cono' },
    ],
    plane: [
      { id: 'triangle_eq', name: 'Triángulo Equilátero', short: 'Tri. Equil.' },
      { id: 'triangle_right', name: 'Triángulo Rectángulo', short: 'Tri. Rect.' },
      { id: 'triangle_iso', name: 'Triángulo Isósceles', short: 'Tri. Isósc.' },
      { id: 'square', name: 'Cuadrado', short: 'Cuadrado' },
      { id: 'rectangle', name: 'Rectángulo', short: 'Rectángulo' },
      { id: 'rhombus', name: 'Rombo', short: 'Rombo' },
      { id: 'trapezoid', name: 'Trapecio', short: 'Trapecio' },
      { id: 'pentagon', name: 'Pentágono Regular', short: 'Pentágono' },
      { id: 'hexagon', name: 'Hexágono Regular', short: 'Hexágono' },
      { id: 'circle', name: 'Círculo', short: 'Círculo' },
      { id: 'circular_sector', name: 'Sector Circular', short: 'Sector Circ.' },
    ],
    advanced: [
      { id: 'prism_tri', name: 'Prisma Triangular', short: 'Prisma Tri.' },
      { id: 'prism_hex', name: 'Prisma Hexagonal', short: 'Prisma Hex.' },
      { id: 'pyramid_tri', name: 'Pirámide Triangular', short: 'Pirámide Tri.' },
      { id: 'pyramid_hex', name: 'Pirámide Hexagonal', short: 'Pirámide Hex.' },
      { id: 'hemisphere', name: 'Semiesfera', short: 'Semiesfera' },
      { id: 'ellipsoid', name: 'Elipsoide', short: 'Elipsoide' },
      { id: 'torus', name: 'Toro (Toroide)', short: 'Toro' },
      { id: 'antiprism', name: 'Antiprisma Regular', short: 'Antiprisma' },
      { id: 'bipyramid', name: 'Bipirámide Regular', short: 'Bipirámide' },
    ],
  };

  const PLANE_TYPES = new Set(SOLID_CATALOG.plane.map((x) => x.id));

  const SOLID_DEFAULT_OVERRIDES = {
    dodecahedron: { a: 2 },
    icosahedron: { a: 2 },
    prism_tri: { n: 3, tilt: 0 },
    prism_hex: { a: 2, n: 6, tilt: 0 },
    pyramid_tri: { n: 3 },
    pyramid_hex: { a: 2, n: 6 },
    ellipsoid: { a: 3, a2: 2, c: 1 },
    torus: { r: 2, r2: 1 },
    circular_sector: { r: 2, angle: 90 },
    trapezoid: { a: 4, a2: 2, h: 2 },
    rhombus: { a: 4, a2: 2 },
    rectangle: { a: 4, h: 2 },
    triangle_right: { a: 3, h: 4 },
    triangle_iso: { a: 4, h: 3 },
        antiprism: { a: 2, h: 3, n: 4 },
    bipyramid: { a: 2, h: 4, n: 4 },
        xy_segmentos: { a: 3, a2: 2, c: 0 },
    xy_angulos: { r: 3, angle: 60 },
    xy_triangulo_rect: { a: 3, h: 4, c: 5 },
    xy_triangulo_oblicuo: { a: 6, a2: 5, c: 4, h: 3 },
    xy_cuadrilatero: { a: 4, a2: 3, h: 3, tilt: 0 },
    xy_trapecio: { a: 6, a2: 3, h: 2 },
    xy_poligono: { a: 2, n: 6 },
    xy_circunferencia: { r: 2, angle: 0 },
    xy_sector_circular: { r: 3, r2: 0, angle: 60 },
  };


  const XY_PLANE_TYPES = new Set([
    'xy_segmentos',
    'xy_angulos',
    'xy_triangulo_rect',
    'xy_triangulo_oblicuo',
    'xy_cuadrilatero',
    'xy_trapecio',
    'xy_poligono',
    'xy_circunferencia',
    'xy_sector_circular',
  ]);

  const GRAPH_KEY_MAP = {
    // Geometría plana (plano XY)
    segmentos: 'xy_segmentos',
    segmento: 'xy_segmentos',
    angulos: 'xy_angulos',
    angulo: 'xy_angulos',
    triangulo_rect: 'xy_triangulo_rect',
    triangulo_rectangulo: 'xy_triangulo_rect',
    triangulo_oblicuo: 'xy_triangulo_oblicuo',
    triangulo: 'xy_triangulo_oblicuo',
    cuadrilatero: 'xy_cuadrilatero',
    cuadrado: 'xy_cuadrilatero',
    rectangulo: 'xy_cuadrilatero',
    rombo: 'xy_cuadrilatero',
    paralelogramo: 'xy_cuadrilatero',
    trapecio: 'xy_trapecio',
    poligono: 'xy_poligono',
    poligono_regular: 'xy_poligono',
    pentagono: 'xy_poligono',
    hexagono: 'xy_poligono',
    circunferencia: 'xy_circunferencia',
    circulo: 'xy_circunferencia',
    sector_circular: 'xy_sector_circular',
    // Geometría espacial (sólidos 3D)
    prisma: 'prism',
    piramide: 'pyramid',
    cilindro: 'cylinder',
    cono: 'cone',
    tronco_piramide: 'pyramid_frustum',
    tronco_cono: 'cone_frustum',
    esfera: 'sphere',
    casquete: 'spherical_cap',
    semiesfera: 'hemisphere',
    elipsoide: 'ellipsoid',
    toro: 'torus',
    antiprisma: 'antiprism',
    bipiramide: 'bipyramid',
    tetraedro: 'tetrahedron',
    cubo: 'cube',
    hexaedro: 'cube',
    octaedro: 'octahedron',
    dodecaedro: 'dodecahedron',
    icosaedro: 'icosahedron',
  };

  function resolveGraphKey(rawKey) {
    if (!rawKey) return null;
    const raw = String(rawKey).trim();
    if (!raw) return null;
    const allDirect = new Set([
      ...SOLID_CATALOG.platonic.map((x) => x.id),
      ...SOLID_CATALOG.classic.map((x) => x.id),
      ...SOLID_CATALOG.plane.map((x) => x.id),
      ...SOLID_CATALOG.advanced.map((x) => x.id),
      ...XY_PLANE_TYPES,
    ]);
    if (allDirect.has(raw)) return raw;
    const norm = raw
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[\s-]+/g, '_');
    if (GRAPH_KEY_MAP[norm]) return GRAPH_KEY_MAP[norm];
    if (allDirect.has(norm)) return norm;
    return null;
  }

  function extractMappedParams(targetType, rawParams) {
    const base = { ...DEFAULT_PARAMS, ...(SOLID_DEFAULT_OVERRIDES[targetType] || {}) };
    if (!rawParams || typeof rawParams !== 'object') return base;

    const num = (...keys) => {
      for (const k of keys) {
        if (rawParams[k] === undefined || rawParams[k] === null || rawParams[k] === '') continue;
        const v = typeof rawParams[k] === 'number' ? rawParams[k] : parseMathExpr(rawParams[k]);
        if (Number.isFinite(v) && v > 0) return v;
      }
      return null;
    };

    const aVal = num('a', 'arista', 'lado', 'base', 'B', 'baseMayor', 'base_mayor', 'cateto1', 'catetoA', 'ab', 'seg1', 'D', 'diagMayor', 'diag1');
    const a2Val = num('a2', 'b', 'baseMenor', 'base_menor', 'arista2', 'bc', 'seg2', 'd', 'diagMenor', 'diag2');
    const hVal = num('h', 'altura', 'cateto2', 'catetoB');
    const hasBigR = rawParams.R !== undefined && rawParams.R !== null && rawParams.R !== '';
    const hasSmallR = rawParams.r !== undefined && rawParams.r !== null && rawParams.r !== '';
    const rVal = num('R', 'radioMayor', 'radio_mayor', 'r1', 'r', 'radio');
    let r2Val = num('r2', 'radioMenor', 'radio_menor');
    if (r2Val === null && hasBigR && hasSmallR) r2Val = num('r');

    const diamVal = num('diametro', 'diam');
    const cVal = num('c', 'hipotenusa', 'hyp', 'cd', 'seg3', 'lado3');
    const hCapVal = num('hCap', 'alturaCasquete', 'h_cap');
    const nVal = num('n', 'lados', 'numLados');
    const angVal = num('angle', 'angulo', 'theta', 'alfa', 'alpha');
    const tiltVal = rawParams.tilt ?? rawParams.inclinacion;

        if (aVal !== null) base.a = aVal;
    if (a2Val !== null) base.a2 = a2Val;
    if (hVal !== null) base.h = hVal;
    if (rVal !== null) base.r = rVal;
    else if (diamVal !== null) base.r = diamVal / 2;
    if (r2Val !== null) base.r2 = r2Val;
    if (cVal !== null) base.c = cVal;
    if (hCapVal !== null) base.hCap = hCapVal;
    if (nVal !== null) base.n = Math.max(3, Math.min(20, Math.round(nVal)));
    if (angVal !== null) base.angle = Math.max(5, Math.min(355, angVal));
    if (Number.isFinite(Number(tiltVal))) base.tilt = Math.max(0, Math.min(45, Number(tiltVal)));

    // Segmentos: { a, b } o { a, b, c }
    if (targetType === 'xy_segmentos') {
      if (cVal === null) base.c = 0;
    }

    // Ángulos: si llegan como { a, b } sin angle/theta explícito
    if (targetType === 'xy_angulos' && angVal === null && aVal !== null && aVal >= 5 && aVal <= 355) {
      base.angle = aVal;
      if (rVal === null && diamVal === null) base.r = 3;
      if (a2Val !== null && a2Val >= 5) {
        rawParams.beta = a2Val;
      }
    }


    // Triángulo rectángulo: { a, b, c }
    if (targetType === 'xy_triangulo_rect') {
      const cat1 = num('a', 'base', 'cateto1', 'catetoA');
      const cat2 = num('b', 'h', 'altura', 'cateto2', 'catetoB');
      const hyp = num('c', 'hipotenusa', 'hyp');
      if (cat1 !== null) base.a = cat1;
      if (cat2 !== null) base.h = cat2;
      if (hyp !== null && cat1 !== null && cat2 === null && hyp > cat1) {
        base.h = Math.sqrt(hyp * hyp - cat1 * cat1);
      } else if (hyp !== null && cat2 !== null && cat1 === null && hyp > cat2) {
        base.a = Math.sqrt(hyp * hyp - cat2 * cat2);
      }
      base.c = Math.hypot(base.a, base.h);
    }

    // Cuadrilátero: { a, b, h } (cuadrado, rectángulo o paralelogramo)
    if (targetType === 'xy_cuadrilatero') {
      if (hVal === null && a2Val !== null) base.h = a2Val;
      else if (hVal === null && aVal !== null) base.h = aVal;
      if (a2Val === null) base.a2 = base.h;
    }

    // Trapecio: { B, b, h } asegurando base mayor >= menor
    if (targetType === 'xy_trapecio' && base.a2 > base.a) {
      const tmp = base.a;
      base.a = base.a2;
      base.a2 = tmp;
    }

    // Circunferencia: conservar angle=0 si no se envió ángulo
    if (targetType === 'xy_circunferencia' && angVal === null) {
      base.angle = 0;
    }

    // Sector circular: corona r2=0 por defecto si no se envió r2
    if (targetType === 'xy_sector_circular' && r2Val === null) {
      base.r2 = 0;
    }

    return base;
  }


  const INSCRIBED_PRESETS = [


    { id: 'sphere_in_cube', name: 'Esfera inscrita en Cubo', relation: 'r = a / 2', outerType: 'cube' },
    { id: 'sphere_circum_cube', name: 'Esfera circunscrita a Cubo', relation: 'R = a√3 / 2', outerType: 'cube' },
    { id: 'cube_in_sphere', name: 'Cubo inscrito en Esfera', relation: 'a = 2R / √3', outerType: 'sphere' },
    { id: 'cone_in_cylinder', name: 'Cono inscrito en Cilindro', relation: 'V_cono = ⅓ V_cil', outerType: 'cylinder' },
    { id: 'sphere_in_cylinder', name: 'Esfera inscrita en Cilindro', relation: 'h = 2r (V = ⅔ V_cil)', outerType: 'cylinder' },
    { id: 'sphere_in_cone', name: 'Esfera inscrita en Cono', relation: 'r_e = rh / (r + g)', outerType: 'cone' },
    { id: 'octahedron_in_cube', name: 'Octaedro inscrito en Cubo', relation: 'a_oct = a / √2', outerType: 'cube' },
        { id: 'tetrahedron_in_cube', name: 'Tetraedro inscrito en Cubo', relation: 'V_tet = ⅓ V_cubo', outerType: 'cube' },
    { id: 'pyramid_in_prism', name: 'Pirámide inscrita en Prisma', relation: 'V_pir = ⅓ V_prisma', outerType: 'prism' },
  ];

    const DEFAULT_PARAMS = { a: 3, a2: 2, r: 2, r2: 1, h: 4, hCap: 1, n: 4, tilt: 0, angle: 90, c: 2 };

  const GEO_PALETTE = [

    '#ef4444', '#f97316', '#eab308', '#10b981', '#06b6d4', '#3b82f6',
    '#8b5cf6', '#ec4899', '#14b8a6', '#f43f5e', '#84cc16', '#6366f1',
  ];

  const GEO_VOL_SHAPES = [
    { id: 'cube', label: 'Cubo', paramKeys: ['a'] },
    { id: 'cuboid', label: 'Ortoedro', paramKeys: ['a', 'b', 'h'] },
    { id: 'prism_tri', label: 'Prisma triang.', paramKeys: ['a', 'h'] },
    { id: 'prism_hex', label: 'Prisma hexag.', paramKeys: ['a', 'h'] },
    { id: 'pyramid', label: 'Pirámide', paramKeys: ['a', 'h'] },
    { id: 'tetrahedron', label: 'Tetraedro', paramKeys: ['a', 'h'] },
    { id: 'octahedron', label: 'Octaedro', paramKeys: ['a'] },
    { id: 'cylinder', label: 'Cilindro', paramKeys: ['r', 'h'] },
    { id: 'cone', label: 'Cono', paramKeys: ['r', 'h'] },
    { id: 'cone_frustum', label: 'Tronco de cono', paramKeys: ['r', 'r2', 'h'] },
    { id: 'pyramid_frustum', label: 'Tronco de pirám.', paramKeys: ['a', 'a2', 'h'] },
    { id: 'sphere', label: 'Esfera', paramKeys: ['r'] },
    { id: 'hemisphere', label: 'Semiesfera', paramKeys: ['r'] },
  ];

  const MIN_GEO_VOL_DIM = 0.2;
  const MAX_GEO_VOL_DIM = 30;
  const MIN_GEO_VOL_SCALE = 0.2;
  const MAX_GEO_VOL_SCALE = 5;

  const HIGHLIGHT_LABELS = {
    height: 'Altura (h)',
    diagonal: 'Diagonal (D)',
    apothem: 'Apotema (ap)',
    generatrix: 'Generatriz (g)',
    r_in: 'Radio inscrito (r)',
    r_out: 'Radio circunscrito (R)',
    lateral: 'Área lateral',
    total: 'Área total',
    volume: 'Volumen',
    base: 'Base',
  };

    const getDistinctColor = (idx) =>
    idx < GEO_PALETTE.length ? GEO_PALETTE[idx] : `hsl(${Math.round((idx * 137.508) % 360)}, 78%, 54%)`;

  /* ==================== UTILIDADES MATEMÁTICAS ==================== */

  function gcdInt(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

  function fmtExact(v) {
    if (!Number.isFinite(v)) return '0';
    const TOL = 1e-3;
    if (Math.abs(v) <= TOL) return '0';
    const sign = v < 0 ? '-' : '';
    const abs = Math.abs(v);

    // 1. Enteros
    const rInt = Math.round(abs);
    if (Math.abs(abs - rInt) <= TOL) return `${sign}${rInt}`;

    // 2. Fracciones simples p/q (denominador 2 a 12)
    for (let q = 2; q <= 12; q++) {
      const p = Math.round(abs * q);
      if (p > 0 && gcdInt(p, q) === 1 && Math.abs(abs - p / q) <= TOL) {
        return `${sign}${p}/${q}`;
      }
    }

    // 3. Múltiplos exactos de π (tolerancia estricta para no colisionar con ∛31)
    for (const q of [1, 2, 3, 4, 6]) {
      const p = Math.round((abs * q) / Math.PI);
      if (p > 0 && gcdInt(p, q) === 1 && Math.abs(abs - (p * Math.PI) / q) <= 1e-4) {
        const numStr = p === 1 ? 'π' : `${p}π`;
        return q === 1 ? `${sign}${numStr}` : `${sign}${numStr}/${q}`;
      }
    }

    // 4. Raíces cuadradas: √n, a√b y a√b/c
    const sqRound = Math.round(abs * abs);
    if (sqRound >= 2 && sqRound <= 100 && Math.abs(abs - Math.sqrt(sqRound)) <= TOL) {
      let a = 1, b = sqRound;
      for (let d = 2; d * d <= b; d++) {
        while (b % (d * d) === 0) {
          a *= d;
          b /= d * d;
        }
      }
      if (b > 1) return `${sign}${a === 1 ? '' : a}√${b}`;
    }

    const SQ_RADS = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30];
    for (const b of SQ_RADS) {
      const sb = Math.sqrt(b);
      const a = Math.round(abs / sb);
      if (a >= 1 && Math.abs(abs - a * sb) <= TOL) {
        return `${sign}${a === 1 ? '' : a}√${b}`;
      }
    }

    const SQ_FRAC_RADS = [2, 3, 5, 6, 7, 10];
    for (let c = 2; c <= 12; c++) {
      for (const b of SQ_FRAC_RADS) {
        const sb = Math.sqrt(b);
        const a = Math.round((abs * c) / sb);
        if (a >= 1 && gcdInt(a, c) === 1 && Math.abs(abs - (a * sb) / c) <= TOL) {
          return `${sign}${a === 1 ? '' : a}√${b}/${c}`;
        }
      }
    }

    // 5. Raíces cúbicas: ∛n, a∛b y a∛b/c
    const cbRound = Math.round(abs * abs * abs);
    if (cbRound >= 2 && cbRound <= 100 && Math.abs(abs - Math.cbrt(cbRound)) <= TOL) {
      let a = 1, b = cbRound;
      for (let d = 2; d * d * d <= b; d++) {
        while (b % (d * d * d) === 0) {
          a *= d;
          b /= d * d * d;
        }
      }
      if (b > 1) return `${sign}${a === 1 ? '' : a}∛${b}`;
    }

    const CB_RADS = [2, 3, 4, 5, 6, 7, 9, 10];
    for (const b of CB_RADS) {
      const cb = Math.cbrt(b);
      const a = Math.round(abs / cb);
      if (a >= 1 && Math.abs(abs - a * cb) <= TOL) {
        return `${sign}${a === 1 ? '' : a}∛${b}`;
      }
    }

    for (let c = 2; c <= 6; c++) {
      for (const b of [2, 3, 4, 5, 6]) {
        const cb = Math.cbrt(b);
        const a = Math.round((abs * c) / cb);
        if (a >= 1 && gcdInt(a, c) === 1 && Math.abs(abs - (a * cb) / c) <= TOL) {
          return `${sign}${a === 1 ? '' : a}∛${b}/${c}`;
        }
      }
    }

    // 6. Respaldo: máximo 2 decimales sin ceros sobrantes
    return String(Number(v.toFixed(2)));
  }

  function parseMathExpr(raw) {
    const s = String(raw || '')
      .trim()
      .toLowerCase()
      .replace(/,/g, '.')
      .replace(/[×·]/g, '*')
      .replace(/÷/g, '/')
      .replace(/[−–—]/g, '-')
      .replace(/π/g, 'pi')
      .replace(/\s+/g, '');
    if (!s) return null;

    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if ((ch >= '0' && ch <= '9') || ch === '.') {
        let j = i;
        let dots = 0;
        while (j < s.length && ((s[j] >= '0' && s[j] <= '9') || s[j] === '.')) {
          if (s[j] === '.') dots++;
          j++;
        }
        if (dots > 1) return null;
        const num = Number(s.slice(i, j));
        if (!Number.isFinite(num)) return null;
        tokens.push({ t: 'num', v: num });
        i = j;
      } else if (s.startsWith('sqrt', i)) {
        tokens.push({ t: 'fn', v: 'sqrt' });
        i += 4;
      } else if (s.startsWith('cbrt', i)) {
        tokens.push({ t: 'fn', v: 'cbrt' });
        i += 4;
      } else if (s.startsWith('pi', i)) {
        tokens.push({ t: 'num', v: Math.PI });
        i += 2;
      } else if (ch === '√') {
        tokens.push({ t: 'fn', v: 'sqrt' });
        i += 1;
      } else if (ch === '∛') {
        tokens.push({ t: 'fn', v: 'cbrt' });
        i += 1;
      } else if ('+-*/^()'.includes(ch)) {
        tokens.push({ t: 'op', v: ch });
        i += 1;
      } else {
        return null;
      }
    }

    let pos = 0;
    const peek = () => tokens[pos] || null;
    const consume = () => tokens[pos++];
    const startsImplicitMul = (tok) =>
      tok && (tok.t === 'fn' || tok.t === 'num' || (tok.t === 'op' && tok.v === '('));

    function parseExpr() {
      let left = parseTerm();
      while (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
        const op = consume().v;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parsePower();
      while (peek()) {
        const tk = peek();
        if (tk.t === 'op' && (tk.v === '*' || tk.v === '/')) {
          const op = consume().v;
          const right = parsePower();
          left = op === '*' ? left * right : left / right;
        } else if (startsImplicitMul(tk)) {
          left = left * parsePower();
        } else {
          break;
        }
      }
      return left;
    }

    function parsePower() {
      let base = parseUnary();
      if (peek() && peek().t === 'op' && peek().v === '^') {
        consume();
        const exp = parsePower();
        base = Math.pow(base, exp);
      }
      return base;
    }

    function parseUnary() {
      const tk = peek();
      if (!tk) return NaN;
      if (tk.t === 'op' && (tk.v === '+' || tk.v === '-')) {
        consume();
        const val = parseUnary();
        return tk.v === '-' ? -val : val;
      }
      if (tk.t === 'fn') {
        consume();
        const arg = parseUnary();
        return tk.v === 'sqrt' ? Math.sqrt(arg) : Math.cbrt(arg);
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const tk = peek();
      if (!tk) return NaN;
      if (tk.t === 'num') {
        consume();
        return tk.v;
      }
      if (tk.t === 'op' && tk.v === '(') {
        consume();
        const val = parseExpr();
        if (!peek() || peek().t !== 'op' || peek().v !== ')') return NaN;
        consume();
        return val;
      }
      return NaN;
    }

    const res = parseExpr();
    if (pos !== tokens.length || !Number.isFinite(res)) return null;
    return res;
  }

  const GEO_KIND_META = {
    point: { tag: 'Punto', prefix: 'P', defaultUnit: '' },
    segment: { tag: 'Línea', prefix: 'd', defaultUnit: ' u' },
    perp: { tag: 'Perp.', prefix: 'h', defaultUnit: ' u' },
    polygon: { tag: 'Área', prefix: 'A', defaultUnit: ' u²' },
    angle: { tag: 'Ángulo', prefix: 'α', defaultUnit: '°' },
    volume: { tag: 'Volumen', prefix: 'V', defaultUnit: ' u³' },
  };

  function getGeoElementMeta(el) {
    if (!el) return GEO_KIND_META.point;
    if (el.kind === 'segment' && el.isPerp) return GEO_KIND_META.perp;
    return GEO_KIND_META[el.kind] || GEO_KIND_META.point;
  }

  function getGeoElementDefaultLabel(el, idx = 1) {
    return `${getGeoElementMeta(el).prefix}${idx}`;
  }

  function sanitizeBuilderVar(raw) {
    const cleaned = String(raw ?? '')
      .replace(/[=<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 12);
    if (/^(?:nan|undefined|null)$/i.test(cleaned)) return '';
    return cleaned;
  }

  function parseBuilderValueInput(raw, kind) {
    const text = String(raw ?? '').trim();
    if (!text) return { valid: true, empty: true, num: null, unit: '' };
    if (/^(?:nan|undefined|null|infinity|-infinity)$/i.test(text)) {
      return { valid: false, empty: false, num: null, unit: '' };
    }
    const hasDeg = text.includes('°');
    let unit = hasDeg || kind === 'angle' ? '°' : '';
    const cleaned = text
      .replace(/°/g, '')
      .replace(/\s*(?:u\^?3|u³|u\^?2|u²|u)\s*$/i, (m) => {
        if (!unit) {
          const low = m.trim().toLowerCase();
          if (low.includes('3') || low.includes('³')) unit = ' u³';
          else if (low.includes('2') || low.includes('²')) unit = ' u²';
          else unit = ' u';
        }
        return '';
      })
      .trim();
    if (!cleaned) return { valid: false, empty: false, num: null, unit: '' };
    const parsed = parseMathExpr(cleaned);
    if (parsed === null || !Number.isFinite(parsed)) {
      return { valid: false, empty: false, num: null, unit: '' };
    }
    if (kind === 'angle') {
      if (parsed <= 0 || parsed > 360) return { valid: false, empty: false, num: null, unit: '' };
    } else if (kind !== 'point') {
      if (parsed <= 1e-6) return { valid: false, empty: false, num: null, unit: '' };
    }
    return { valid: true, empty: false, num: parsed, unit };
  }

  function formatGeoElementValue(el) {
    if (!el || el.value === null || el.value === undefined) return '';
    const num = Number(el.value);
    if (!Number.isFinite(num)) return '';
    const meta = getGeoElementMeta(el);
    const unit = el.valueUnit !== undefined ? el.valueUnit : meta.defaultUnit;
    return `${fmtExact(num)}${unit}`;
  }

  function formatGeoElementInputValue(el) {
    if (!el || el.value === null || el.value === undefined) return '';
    const num = Number(el.value);
    if (!Number.isFinite(num)) return '';
    const suffix = el.valueUnit === '°' || (el.kind === 'angle' && el.valueUnit !== '') ? '°' : '';
    return `${fmtExact(num)}${suffix}`;
  }

  function formatGeoElementBadgeText(el) {
    if (!el) return '';
    const varName = sanitizeBuilderVar(el.label);
    const valStr = formatGeoElementValue(el);
    if (varName && valStr) return `${varName} = ${valStr}`;
    if (varName) return varName;
    if (valStr) return valStr;
    return '';
  }

  function getGeoElementMeasuredValue(el) {
    if (!el) return null;
    if (el.kind === 'segment' && el.points && el.points.length === 2) {
      const [p1, p2] = el.points;
      return Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
    }
    if (el.kind === 'polygon' && el.points && el.points.length >= 3) {
      return computePolygonArea3D(el.points);
    }
    if (el.kind === 'volume') {
      const p = ensureGeoVolParams(el);
      return computeGeoVolume(el.shape, p, el.scale);
    }
    if (el.kind === 'angle' && el.points && el.points.length === 3) {
      const [A, V, B] = el.points;
      const va = [A[0] - V[0], A[1] - V[1], A[2] - V[2]];
      const vb = [B[0] - V[0], B[1] - V[1], B[2] - V[2]];
      const la = Math.hypot(va[0], va[1], va[2]);
      const lb = Math.hypot(vb[0], vb[1], vb[2]);
      if (la > 1e-4 && lb > 1e-4) {
        const cosA = Math.max(-1, Math.min(1, (va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]) / (la * lb)));
        return (Math.acos(cosA) * 180) / Math.PI;
      }
    }
    return null;
  }

  function parseFraction(str) {
    const s = String(str || '').trim().replace(',', '.');
    if (!s) return null;

    if (s.includes('/')) {
      const [num, den] = s.split('/').map(Number);
      if (Number.isFinite(num) && Number.isFinite(den) && den > 0) {
        return Math.max(0.05, Math.min(2, num / den));
      }
      return null;
    }
    const n = Number(s);
    return Number.isFinite(n) && n > 0 ? Math.max(0.05, Math.min(2, n)) : null;
  }

      function getSolidRefMeasure(type, p) {
    if (XY_PLANE_TYPES.has(type)) {
      if (type === 'xy_circunferencia' || type === 'xy_sector_circular' || type === 'xy_angulos') {
        return { label: 'r', value: p.r, cy: type === 'xy_circunferencia' ? p.r : p.r * 0.4 };
      }
      return { label: 'a', value: p.a, cy: (p.h || p.a) / 2 };
    }
    if (PLANE_TYPES.has(type)) {
      if (type === 'circle' || type === 'circular_sector') return { label: 'r', value: p.r, cy: 0.02 };
      return { label: 'a', value: p.a, cy: 0.02 };
    }

    if (['sphere', 'spherical_cap'].includes(type)) return { label: 'R', value: p.r, cy: p.r };
    if (type === 'hemisphere') return { label: 'R', value: p.r, cy: p.r / 2 };
    if (type === 'ellipsoid') return { label: 'a', value: p.a, cy: p.a2 };
    if (type === 'torus') return { label: 'R', value: p.r, cy: Math.min(p.r2, p.r * 0.8) };
    if (['cylinder', 'cone', 'cone_frustum'].includes(type)) return { label: 'r', value: p.r, cy: p.h / 2 };
    if (type === 'tetrahedron') return { label: 'a', value: p.a, cy: (p.a * Math.sqrt(6)) / 6 };
    if (type === 'octahedron') return { label: 'a', value: p.a, cy: p.a / Math.SQRT2 };
    if (type === 'dodecahedron') return { label: 'a', value: p.a, cy: (p.a * Math.sqrt(250 + 110 * Math.sqrt(5))) / 20 };
    if (type === 'icosahedron') return { label: 'a', value: p.a, cy: (p.a * Math.sqrt(3) * (3 + Math.sqrt(5))) / 12 };
    if (['prism', 'prism_tri', 'prism_hex', 'pyramid', 'pyramid_tri', 'pyramid_hex', 'pyramid_frustum', 'antiprism', 'bipyramid'].includes(type)) {
      return { label: 'a', value: p.a, cy: p.h / 2 };
    }
    return { label: 'a', value: p.a, cy: p.a / 2 };
  }


  function computePolygonArea3D(pts) {
    if (!pts || pts.length < 3) return 0;
    let nx = 0, ny = 0, nz = 0;
    const [x0, y0, z0] = pts[0];
    for (let i = 1; i < pts.length - 1; i++) {
      const ux = pts[i][0] - x0, uy = pts[i][1] - y0, uz = pts[i][2] - z0;
      const vx = pts[i + 1][0] - x0, vy = pts[i + 1][1] - y0, vz = pts[i + 1][2] - z0;
      nx += uy * vz - uz * vy;
      ny += uz * vx - ux * vz;
      nz += ux * vy - uy * vx;
    }
    return 0.5 * Math.hypot(nx, ny, nz);
  }

  function clampGeoVolDim(val, fallback = 1.2) {
    const n = Number(val);
    return Number.isFinite(n) ? Math.max(MIN_GEO_VOL_DIM, Math.min(MAX_GEO_VOL_DIM, n)) : fallback;
  }

  function clampGeoVolScale(val) {
    const n = Number(val);
    return Number.isFinite(n) ? Math.max(MIN_GEO_VOL_SCALE, Math.min(MAX_GEO_VOL_SCALE, n)) : 1;
  }

  function createDefaultGeoVolParams(shape, size = 1.2) {
    const s = clampGeoVolDim(size, 1.2);
    const r = clampGeoVolDim(s / 2, 0.6);
    const hTet = clampGeoVolDim((s * Math.sqrt(6)) / 3, s);
    return {
      a: s,
      b: s,
      h: shape === 'tetrahedron' ? hTet : s,
      r,
      a2: clampGeoVolDim(s * 0.55, 0.5),
      r2: clampGeoVolDim(r * 0.55, 0.3),
    };
  }

  function ensureGeoVolParams(el) {
    if (!el) return createDefaultGeoVolParams('cube', 1.2);
    const def = createDefaultGeoVolParams(el.shape, el.size || 1.2);
    if (!el.params || typeof el.params !== 'object') {
      el.params = def;
    } else {
      el.params.a = clampGeoVolDim(el.params.a, def.a);
      el.params.b = clampGeoVolDim(el.params.b, def.b);
      el.params.h = clampGeoVolDim(el.params.h, def.h);
      el.params.r = clampGeoVolDim(el.params.r, def.r);
      el.params.a2 = clampGeoVolDim(el.params.a2, def.a2);
      el.params.r2 = clampGeoVolDim(el.params.r2, def.r2);
    }
    el.scale = clampGeoVolScale(el.scale !== undefined ? el.scale : 1);
    if (!Array.isArray(el.pos) || el.pos.length !== 3 || !el.pos.every(Number.isFinite)) {
      el.pos = [0, 0, 0];
    }
    return el.params;
  }

  function getGeoVolEffectiveDims(el) {
    const p = ensureGeoVolParams(el);
    const sc = el.scale || 1;
    return {
      a: clampGeoVolDim(p.a * sc),
      b: clampGeoVolDim(p.b * sc),
      h: clampGeoVolDim(p.h * sc),
      r: clampGeoVolDim(p.r * sc),
      a2: clampGeoVolDim(p.a2 * sc),
      r2: clampGeoVolDim(p.r2 * sc),
    };
  }

  function getGeoVolumeHeight(el) {
    const d = getGeoVolEffectiveDims(el);
    switch (el.shape) {
      case 'cube': return d.a;
      case 'octahedron': return d.a * Math.SQRT2;
      case 'sphere': return 2 * d.r;
      case 'hemisphere': return d.r;
      default: return d.h;
    }
  }

  function computeGeoVolume(shape, sizeOrParams, scale = 1) {
    let a, b, h, r, a2, r2;
    if (sizeOrParams && typeof sizeOrParams === 'object') {
      const sc = clampGeoVolScale(scale);
      a = clampGeoVolDim(sizeOrParams.a * sc);
      b = clampGeoVolDim(sizeOrParams.b * sc);
      h = clampGeoVolDim(sizeOrParams.h * sc);
      r = clampGeoVolDim(sizeOrParams.r * sc);
      a2 = clampGeoVolDim(sizeOrParams.a2 * sc);
      r2 = clampGeoVolDim(sizeOrParams.r2 * sc);
    } else {
      const s = clampGeoVolDim(sizeOrParams, 1);
      a = s;
      b = s;
      h = shape === 'tetrahedron' ? clampGeoVolDim((s * Math.sqrt(6)) / 3, s) : s;
      r = clampGeoVolDim(s / 2, 0.5);
      a2 = clampGeoVolDim(s * 0.55, 0.5);
      r2 = clampGeoVolDim(r * 0.55, 0.3);
    }
    switch (shape) {
      case 'cube': return a * a * a;
      case 'cuboid': return a * b * h;
      case 'prism_tri': return (Math.sqrt(3) / 4) * a * a * h;
      case 'prism_hex': return ((3 * Math.sqrt(3)) / 2) * a * a * h;
      case 'pyramid': return (a * a * h) / 3;
      case 'tetrahedron': return (Math.sqrt(3) / 12) * a * a * h;
      case 'octahedron': return (Math.SQRT2 / 3) * a * a * a;
      case 'cylinder': return Math.PI * r * r * h;
      case 'cone': return (Math.PI * r * r * h) / 3;
      case 'cone_frustum': return (Math.PI * h * (r * r + r * r2 + r2 * r2)) / 3;
      case 'pyramid_frustum': return (h * (a * a + a * a2 + a2 * a2)) / 3;
      case 'sphere': return (4 * Math.PI * r * r * r) / 3;
      case 'hemisphere': return (2 * Math.PI * r * r * r) / 3;
      default: return a * a * a;
    }
  }

  function buildGeoVolumeGeometry(THREE, shape, dims) {
    const PI = Math.PI;
    let geo;
    let isCurved = false;
    switch (shape) {
      case 'cuboid':
        geo = new THREE.BoxGeometry(dims.a, dims.h, dims.b);
        geo.translate(0, dims.h / 2, 0);
        break;
      case 'prism_tri': {
        const R = dims.a / Math.sqrt(3);
        geo = new THREE.CylinderGeometry(R, R, dims.h, 3, 1);
        geo.translate(0, dims.h / 2, 0);
        break;
      }
      case 'prism_hex':
        geo = new THREE.CylinderGeometry(dims.a, dims.a, dims.h, 6, 1);
        geo.translate(0, dims.h / 2, 0);
        break;
      case 'pyramid':
        geo = new THREE.ConeGeometry(dims.a / Math.SQRT2, dims.h, 4, 1);
        geo.rotateY(PI / 4);
        geo.translate(0, dims.h / 2, 0);
        break;
      case 'tetrahedron':
        geo = new THREE.ConeGeometry(dims.a / Math.sqrt(3), dims.h, 3, 1);
        geo.translate(0, dims.h / 2, 0);
        break;
      case 'octahedron':
        geo = new THREE.OctahedronGeometry(dims.a / Math.SQRT2, 0);
        geo.translate(0, (dims.a * Math.SQRT2) / 2, 0);
        break;
      case 'cylinder':
        geo = new THREE.CylinderGeometry(dims.r, dims.r, dims.h, 32, 1);
        geo.translate(0, dims.h / 2, 0);
        isCurved = true;
        break;
      case 'cone':
        geo = new THREE.ConeGeometry(dims.r, dims.h, 32, 1);
        geo.translate(0, dims.h / 2, 0);
        isCurved = true;
        break;
      case 'cone_frustum':
        geo = new THREE.CylinderGeometry(dims.r2, dims.r, dims.h, 32, 1);
        geo.translate(0, dims.h / 2, 0);
        isCurved = true;
        break;
      case 'pyramid_frustum':
        geo = new THREE.CylinderGeometry(dims.a2 / Math.SQRT2, dims.a / Math.SQRT2, dims.h, 4, 1);
        geo.rotateY(PI / 4);
        geo.translate(0, dims.h / 2, 0);
        break;
      case 'sphere':
        geo = new THREE.SphereGeometry(dims.r, 28, 20);
        geo.translate(0, dims.r, 0);
        isCurved = true;
        break;
      case 'hemisphere':
        geo = new THREE.SphereGeometry(dims.r, 28, 16, 0, PI * 2, 0, PI / 2);
        isCurved = true;
        break;
      case 'cube':
      default:
        geo = new THREE.BoxGeometry(dims.a, dims.a, dims.a);
        geo.translate(0, dims.a / 2, 0);
        break;
    }
    return { geo, isCurved };
  }

  function getGeoVolumeHandles(el) {
    if (!el || el.kind !== 'volume') return [];
    const d = getGeoVolEffectiveDims(el);
    const [px, py, pz] = el.pos;
    const out = [];
    const add = (role, label, lx, ly, lz, color = '#f59e0b') => {
      out.push({
        id: `gvol-${el.id}-${role}`,
        elId: el.id,
        role,
        label,
        pos: [px + lx, py + ly, pz + lz],
        color,
      });
    };
    add('move', 'Mover', 0, 0, 0, '#38bdf8');
    switch (el.shape) {
      case 'cube':
        add('apex-a', 'Arista (a)', 0, d.a, 0);
        add('corner-a', 'Esquina (a)', d.a / 2, 0, d.a / 2);
        break;
      case 'cuboid':
        add('top-h', 'Altura (h)', 0, d.h, 0);
        add('corner-ab', 'Base (a×b)', d.a / 2, 0, d.b / 2);
        break;
      case 'prism_tri':
        add('top-h', 'Altura (h)', 0, d.h, 0);
        add('base-tri', 'Base (a)', d.a / Math.sqrt(3), 0, 0);
        break;
      case 'prism_hex':
        add('top-h', 'Altura (h)', 0, d.h, 0);
        add('base-hex', 'Base (a)', d.a, 0, 0);
        break;
      case 'pyramid':
        add('top-h', 'Ápice (h)', 0, d.h, 0);
        add('corner-a', 'Base (a)', d.a / 2, 0, d.a / 2);
        break;
      case 'tetrahedron':
        add('top-h', 'Ápice (h)', 0, d.h, 0);
        add('base-tri', 'Base (a)', d.a / Math.sqrt(3), 0, 0);
        break;
      case 'octahedron':
        add('oct-top', 'Ápice (a)', 0, d.a * Math.SQRT2, 0);
        add('oct-mid', 'Arista (a)', d.a / Math.SQRT2, (d.a * Math.SQRT2) / 2, 0);
        break;
      case 'cylinder':
        add('top-h', 'Altura (h)', 0, d.h, 0);
        add('rad-r', 'Radio (r)', d.r, 0, 0);
        break;
      case 'cone':
        add('top-h', 'Ápice (h)', 0, d.h, 0);
        add('rad-r', 'Radio (r)', d.r, 0, 0);
        break;
      case 'cone_frustum':
        add('top-h', 'Altura (h)', 0, d.h, 0);
        add('rad-r', 'Radio inf. (r)', d.r, 0, 0);
        add('rad-r2', 'Radio sup. (r₂)', d.r2, d.h, 0);
        break;
      case 'pyramid_frustum':
        add('top-h', 'Altura (h)', 0, d.h, 0);
        add('corner-a', 'Base inf. (a)', d.a / 2, 0, d.a / 2);
        add('corner-a2', 'Base sup. (a₂)', d.a2 / 2, d.h, d.a2 / 2);
        break;
      case 'sphere':
        add('top-2r', 'Diámetro (2r)', 0, 2 * d.r, 0);
        add('rad-r', 'Radio (r)', d.r, d.r, 0);
        break;
      case 'hemisphere':
        add('top-r', 'Radio (r)', 0, d.r, 0);
        add('rad-r', 'Radio (r)', d.r, 0, 0);
        break;
      default:
        add('apex-a', 'Arista (a)', 0, d.a, 0);
        break;
    }
    return out;
  }

  function applyGeoVolumeHandleDrag(el, role, targetPos) {
    if (!el || el.kind !== 'volume') return;
    const p = ensureGeoVolParams(el);
    const sc = el.scale || 1;
    const [px, py, pz] = el.pos;
    const dx = targetPos[0] - px;
    const dy = targetPos[1] - py;
    const dz = targetPos[2] - pz;
    const radialXZ = Math.hypot(dx, dz);

    if (role === 'move') {
      el.pos = [
        Number.isFinite(targetPos[0]) ? targetPos[0] : px,
        Number.isFinite(targetPos[1]) ? targetPos[1] : py,
        Number.isFinite(targetPos[2]) ? targetPos[2] : pz,
      ];
    } else if (role === 'apex-a') {
      p.a = clampGeoVolDim(dy / sc, p.a);
    } else if (role === 'corner-a') {
      p.a = clampGeoVolDim((Math.max(Math.abs(dx), Math.abs(dz)) * 2) / sc, p.a);
    } else if (role === 'corner-a2') {
      p.a2 = clampGeoVolDim((Math.max(Math.abs(dx), Math.abs(dz)) * 2) / sc, p.a2);
    } else if (role === 'corner-ab') {
      p.a = clampGeoVolDim((Math.abs(dx) * 2) / sc, p.a);
      p.b = clampGeoVolDim((Math.abs(dz) * 2) / sc, p.b);
    } else if (role === 'top-h') {
      p.h = clampGeoVolDim(dy / sc, p.h);
    } else if (role === 'base-tri') {
      p.a = clampGeoVolDim((radialXZ * Math.sqrt(3)) / sc, p.a);
    } else if (role === 'base-hex') {
      p.a = clampGeoVolDim(radialXZ / sc, p.a);
    } else if (role === 'oct-top') {
      p.a = clampGeoVolDim(dy / Math.SQRT2 / sc, p.a);
    } else if (role === 'oct-mid') {
      p.a = clampGeoVolDim((radialXZ * Math.SQRT2) / sc, p.a);
    } else if (role === 'rad-r') {
      p.r = clampGeoVolDim(radialXZ / sc, p.r);
    } else if (role === 'rad-r2') {
      p.r2 = clampGeoVolDim(radialXZ / sc, p.r2);
    } else if (role === 'top-2r') {
      p.r = clampGeoVolDim(dy / (2 * sc), p.r);
    } else if (role === 'top-r') {
      p.r = clampGeoVolDim(dy / sc, p.r);
    }

    el.size = p.a;
    if (!el.hasCustomValue) {
      el.value = computeGeoVolume(el.shape, p, el.scale);
      el.valueUnit = ' u³';
    }
  }

      function buildPlanarGraph(graphKey, p, rawParams = null) {
    const type = XY_PLANE_TYPES.has(graphKey) ? graphKey : resolveGraphKey(graphKey) || 'xy_triangulo_rect';
    const PI = Math.PI;
    const a = Math.max(0.2, Number.isFinite(p.a) ? p.a : 3);
    const a2 = Math.max(0.2, Number.isFinite(p.a2) ? p.a2 : 2);
    const h = Math.max(0.2, Number.isFinite(p.h) ? p.h : 3);
    const r = Math.max(0.2, Number.isFinite(p.r) ? p.r : 2);
    const r2 = Number.isFinite(p.r2) && p.r2 > 0 ? p.r2 : 0;
    const deg = Math.max(5, Math.min(355, Number.isFinite(p.angle) && p.angle > 0 ? p.angle : 60));
    const rad = (deg * PI) / 180;
    const raw = rawParams && typeof rawParams === 'object' ? rawParams : {};

    const vertices = [];
    const midpoints = [];
    const edges = [];
    const helpers = [];
    const dashedHelpers = [];
    const arcs = [];
    const faintArcs = [];
    const rightAngles = [];
    const labels = [];
    let fillPts = null;
    let circleFill = null;
    let sectorFill = null;
    let ringFill = null;
    let metrics = { name: 'Figura Plana', is2D: true, P: 0, A: 0, AL: 0, AT: 0, V: 0, notables: [] };

        const addEdge = (p1, p2) => edges.push([p1, p2]);
    const addDashed = (p1, p2, color = null) => dashedHelpers.push({ p1, p2, color });
    const addMidLabel = (p1, p2, key, text, ox = 0, oy = 0) => {
      labels.push({ key, pos: [(p1[0] + p2[0]) / 2 + ox, (p1[1] + p2[1]) / 2 + oy, 0.03], text, kind: 'measure' });
    };
    const addVertexLabel = (pt, key, text, ox = 0, oy = 0) => {
      labels.push({ key, pos: [pt[0] + ox, pt[1] + oy, 0.03], text, kind: 'vertex' });
    };



    if (type === 'xy_segmentos') {
      let segs = null;
      const arr = raw.partes || raw.segmentos || raw.tramos || raw.lengths;
      if (Array.isArray(arr) && arr.length >= 1) {
        const parsed = arr.map((v) => (typeof v === 'number' ? v : parseMathExpr(v))).filter((v) => Number.isFinite(v) && v > 0);
        if (parsed.length) segs = parsed.slice(0, 5);
      }
      if (!segs) {
        segs = [a, a2];
        if (Number.isFinite(p.c) && p.c > 0) segs.push(p.c);
      }
      const total = segs.reduce((s, v) => s + v, 0);
      const y0 = 1.0;
      const off = Math.max(0.28, total * 0.055);
      const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
      let x = -total / 2;
      vertices.push([x, y0, 0]);
      addVertexLabel([x, y0, 0], letters[0], letters[0], 0, -off * 1.15);
      const notables = [];
      for (let i = 0; i < segs.length; i++) {
        const nx = x + segs[i];
        const p1 = [x, y0, 0];
        const p2 = [nx, y0, 0];
        const mid = [(x + nx) / 2, y0, 0];
        vertices.push(p2);
        midpoints.push(mid);
        addEdge(p1, p2);
        const segName = `${letters[i]}${letters[i + 1]}`;
        addMidLabel(p1, p2, segName.toLowerCase(), `${segName}=${fmtExact(segs[i])}`, 0, off * 1.1);
        addVertexLabel(p2, letters[i + 1], letters[i + 1], 0, -off * 1.15);
        notables.push({ label: `Segmento ${segName}`, value: segs[i], highlight: 'base' });
        x = nx;
      }
      // Marcas de división en vértices y marcas finas en puntos medios
      const tickH = Math.max(0.14, total * 0.032);
      for (const v of vertices) helpers.push([[v[0], v[1] - tickH, 0], [v[0], v[1] + tickH, 0]]);
      for (const m of midpoints) addDashed([m[0], m[1] - tickH * 0.6, 0], [m[0], m[1] + tickH * 0.6, 0], 0x10b981);
      notables.push({ label: 'Longitud total', value: total, highlight: 'diagonal' });
      metrics = {
        name: 'Segmentos Colineales',
        is2D: true,
        P: total,
        A: 0,
        AL: total,
        AT: 0,
        V: 0,
        pillHtml: `<span class="font-mono"><span class="text-sky-500 font-semibold">L</span> ${fmtExact(total)} u</span>`,
        notables,
      };
    } else if (type === 'xy_angulos') {
      const O = [0, 0.25, 0];
      const A = [r, 0.25, 0];
      const B = [r * Math.cos(rad), 0.25 + r * Math.sin(rad), 0];
      const off = Math.max(0.24, r * 0.09);
      vertices.push(O, A, B);
      addEdge(O, A);
      addEdge(O, B);
      // Extensión punteada para visualizar suplemento o paralela superior si se solicita
      if (deg < 178) addDashed(O, [-r * 0.72, 0.25, 0], 0x94a3b8);
      if (raw.paralelas || raw.secante) {
        const yTop = 0.25 + Math.max(1.2, r * 0.62);
        addDashed([-r * 0.85, yTop, 0], [r * 0.95, yTop, 0], 0x38bdf8);
      }
      const arcR = Math.max(0.35, r * 0.36);
      if (Math.abs(deg - 90) < 0.6) {
        rightAngles.push({ origin: O, u: [1, 0, 0], v: [0, 1, 0], size: Math.min(arcR * 0.75, r * 0.22) });
      } else {
        arcs.push({ cx: O[0], cy: O[1], r: arcR, angle: rad });
        sectorFill = { cx: O[0], cy: O[1], r: arcR, rad };
      }
      const midA = rad / 2;
      labels.push({
        key: 'angle',
        pos: [O[0] + Math.cos(midA) * (arcR * 1.48), O[1] + Math.sin(midA) * (arcR * 1.48), 0.03],
        text: `θ=${fmtExact(deg)}°`,
        kind: 'measure',
      });
      addVertexLabel(O, 'O', 'O', -off, -off);
      addVertexLabel(A, 'A', 'A', off * 0.9, -off * 0.75);
      addVertexLabel(B, 'B', 'B', Math.cos(rad) * off * 1.1, Math.sin(rad) * off * 1.1);

      const deg2 = typeof raw.beta === 'number' ? raw.beta : typeof raw.angle2 === 'number' ? raw.angle2 : null;
      if (deg2 && deg2 > 0 && deg + deg2 <= 355) {
        const rad2 = ((deg + deg2) * PI) / 180;
        const C = [r * Math.cos(rad2), 0.25 + r * Math.sin(rad2), 0];
        vertices.push(C);
        helpers.push([O, C]);
        arcs.push({ cx: O[0], cy: O[1], r: arcR * 1.18, angle: rad2 });
        const mid2 = ((deg + deg2 / 2) * PI) / 180;
        labels.push({
          key: 'beta',
          pos: [O[0] + Math.cos(mid2) * (arcR * 1.6), O[1] + Math.sin(mid2) * (arcR * 1.6), 0.03],
          text: `β=${fmtExact(deg2)}°`,
          kind: 'measure',
        });
      }
      const notables = [{ label: 'Ángulo (θ)', value: deg, highlight: 'base' }];
      if (deg < 90) notables.push({ label: 'Complemento (90°-θ)', value: 90 - deg, highlight: 'height' });
      if (deg < 180) notables.push({ label: 'Suplemento (180°-θ)', value: 180 - deg, highlight: 'diagonal' });
      metrics = {
        name: `Ángulo (${fmtExact(deg)}°)`,
        is2D: true,
        P: deg,
        A: 0,
        AL: deg,
        AT: 0,
        V: 0,
        pillHtml: `<span class="font-mono"><span class="text-sky-500 font-semibold">θ</span> ${fmtExact(deg)}°</span>`,
        notables,
      };
    } else if (type === 'xy_triangulo_rect') {
      const A = [-a / 2, 0, 0];
      const B = [a / 2, 0, 0];
      const C = [-a / 2, h, 0];
      const hyp = Math.hypot(a, h);
      vertices.push(A, B, C);
      fillPts = [A, B, C];
      addEdge(A, B);
      addEdge(B, C);
      addEdge(C, A);
      rightAngles.push({ origin: A, u: [1, 0, 0], v: [0, 1, 0], size: Math.min(a, h) * 0.16 });
      const off = Math.max(0.24, Math.max(a, h) * 0.075);

      addMidLabel(A, B, 'a', `a=${fmtExact(a)}`, 0, -off * 1.15);
      addMidLabel(A, C, 'b', `b=${fmtExact(h)}`, -off * 1.55, 0);
      addMidLabel(B, C, 'c', `c=${fmtExact(hyp)}`, off * 1.2, off * 0.7);
      addVertexLabel(A, 'A', 'A', -off, -off);
      addVertexLabel(B, 'B', 'B', off, -off);
      addVertexLabel(C, 'C', 'C', -off, off);
      metrics = {
        name: 'Triángulo Rectángulo',
        is2D: true,
        P: a + h + hyp,
        A: (a * h) / 2,
        AL: a + h + hyp,
        AT: (a * h) / 2,
        V: 0,
        notables: [
          { label: 'Hipotenusa (c)', value: hyp, highlight: 'diagonal' },
          { label: 'Cateto (a)', value: a, highlight: 'base' },
          { label: 'Cateto (b)', value: h, highlight: 'height' },
        ],
      };
    } else if (type === 'xy_triangulo_oblicuo') {
      const sb = Math.max(0.2, a2);
      const sc = Math.max(0.2, Number.isFinite(p.c) && p.c > 0 ? p.c : h);
      const hasExplicitSides =
        raw.b !== undefined || raw.a2 !== undefined || raw.c !== undefined || raw.lado3 !== undefined;
      const hasExplicitHeight = raw.h !== undefined || raw.altura !== undefined;
      let xOff = a * 0.36;
      let yC = h;
      const validTri = a + sb > sc + 1e-4 && a + sc > sb + 1e-4 && sb + sc > a + 1e-4;
      if (hasExplicitHeight && !hasExplicitSides) {
        xOff = a * 0.35;
        yC = Math.max(0.4, h);
      } else if (validTri) {
        // Ley de cosenos: x = (a² + b² - c²) / (2a)
        xOff = (a * a + sb * sb - sc * sc) / (2 * a);
        yC = Math.sqrt(Math.max(0.05, sb * sb - xOff * xOff));
      } else if (raw.angle !== undefined || raw.angulo !== undefined) {
        xOff = sb * Math.cos(rad);
        yC = Math.max(0.3, sb * Math.sin(rad));
      } else {
        // Respaldo seguro respetando la altura h
        xOff = a * 0.35;
        yC = Math.max(0.5, h);
      }

      const A = [-a / 2, 0, 0];
      const B = [a / 2, 0, 0];
      const C = [-a / 2 + xOff, yC, 0];
      const Hpt = [C[0], 0, 0];
            const sideAC = Math.hypot(C[0] - A[0], C[1] - A[1]);
      const sideBC = Math.hypot(C[0] - B[0], C[1] - B[1]);
      vertices.push(A, B, C);
      fillPts = [A, B, C];
      addEdge(A, B);
      addEdge(B, C);
      addEdge(C, A);
      // Altura punteada (y extensión de la base si cae fuera del segmento AB)
      addDashed(C, Hpt, 0x10b981);
      if (Hpt[0] < A[0] - 1e-3) addDashed(Hpt, A, 0x94a3b8);
      else if (Hpt[0] > B[0] + 1e-3) addDashed(B, Hpt, 0x94a3b8);
      const dirX = C[0] <= B[0] ? 1 : -1;
      rightAngles.push({ origin: Hpt, u: [dirX, 0, 0], v: [0, 1, 0], size: Math.min(a, yC) * 0.13 });
      const off = Math.max(0.24, Math.max(a, yC) * 0.075);

      addMidLabel(A, B, 'a', `a=${fmtExact(a)}`, 0, -off * 1.15);
      addMidLabel(A, C, 'b', `b=${fmtExact(sideAC)}`, -off * 1.4, off * 0.5);
      addMidLabel(B, C, 'c', `c=${fmtExact(sideBC)}`, off * 1.4, off * 0.5);
      addMidLabel(C, Hpt, 'h', `h=${fmtExact(yC)}`, dirX * off * 1.2, 0);
      addVertexLabel(A, 'A', 'A', -off, -off);
      addVertexLabel(B, 'B', 'B', off, -off);
      addVertexLabel(C, 'C', 'C', 0, off * 1.1);
      const area = (a * yC) / 2;
      const perim = a + sideAC + sideBC;
      metrics = {
        name: 'Triángulo',
        is2D: true,
        P: perim,
        A: area,
        AL: perim,
        AT: area,
        V: 0,
        notables: [
          { label: 'Base (a)', value: a, highlight: 'base' },
          { label: 'Altura (h)', value: yC, highlight: 'height' },
          { label: 'Lado (b)', value: sideAC, highlight: 'generatrix' },
          { label: 'Lado (c)', value: sideBC, highlight: 'diagonal' },
        ],
      };
    } else if (type === 'xy_cuadrilatero') {
      const isRhombus = raw.D !== undefined && raw.d !== undefined;
      if (isRhombus) {
        const D = a;
        const d = a2;
        const A = [-D / 2, d / 2, 0];
        const B = [0, 0, 0];
        const C = [D / 2, d / 2, 0];
        const Dp = [0, d, 0];
        const side = Math.hypot(D / 2, d / 2);
        vertices.push(A, B, C, Dp);
        fillPts = [A, B, C, Dp];
        addEdge(A, B); addEdge(B, C); addEdge(C, Dp); addEdge(Dp, A);
        addDashed(A, C, 0xf59e0b);
        addDashed(B, Dp, 0x10b981);
        const off = Math.max(0.24, Math.max(D, d) * 0.08);
        addMidLabel(A, C, 'D', `D=${fmtExact(D)}`, off * 1.2, off * 0.7);
        addMidLabel(B, Dp, 'd', `d=${fmtExact(d)}`, -off * 1.4, -off * 0.4);
        addMidLabel(C, Dp, 'l', `l=${fmtExact(side)}`, off * 1.1, off * 0.5);
        metrics = {
          name: 'Rombo',
          is2D: true,
          P: 4 * side,
          A: (D * d) / 2,
          AL: 4 * side,
          AT: (D * d) / 2,
          V: 0,
          notables: [
            { label: 'Diagonal mayor (D)', value: D, highlight: 'diagonal' },
            { label: 'Diagonal menor (d)', value: d, highlight: 'height' },
            { label: 'Lado (l)', value: side, highlight: 'base' },
          ],
        };
      } else {
        // Paralelogramo si b > h o tilt > 0; rectángulo/cuadrado en caso contrario
        let dx = 0;
        if (a2 > h + 1e-3) dx = Math.sqrt(Math.max(0, a2 * a2 - h * h));
        else if (p.tilt > 0.5) dx = h * Math.tan((p.tilt * PI) / 180);
        const cxShift = dx / 2;
        const A = [-a / 2 - cxShift, 0, 0];
        const B = [a / 2 - cxShift, 0, 0];
        const C = [a / 2 + dx - cxShift, h, 0];
        const Dp = [-a / 2 + dx - cxShift, h, 0];
        const side = Math.hypot(dx, h);
        const diag1 = Math.hypot(C[0] - A[0], C[1] - A[1]);
        const diag2 = Math.hypot(Dp[0] - B[0], Dp[1] - B[1]);
        vertices.push(A, B, C, Dp);
        fillPts = [A, B, C, Dp];
        addEdge(A, B); addEdge(B, C); addEdge(C, Dp); addEdge(Dp, A);
        // Diagonales tenues punteadas
        addDashed(A, C, 0x94a3b8);
        addDashed(B, Dp, 0x94a3b8);
        if (dx < 0.01) {
          rightAngles.push({ origin: A, u: [1, 0, 0], v: [0, 1, 0], size: Math.min(a, h) * 0.16 });
        } else {
          const Hpt = [Dp[0], 0, 0];
          addDashed(Dp, Hpt, 0x10b981);
          rightAngles.push({ origin: Hpt, u: [1, 0, 0], v: [0, 1, 0], size: Math.min(a, h) * 0.14 });
        }
        const off = Math.max(0.24, Math.max(a, h) * 0.075);
        addMidLabel(A, B, 'a', `a=${fmtExact(a)}`, 0, -off * 1.15);
        if (dx > 0.01) {
          addMidLabel(B, C, 'b', `b=${fmtExact(side)}`, off * 1.4, 0);
          addMidLabel(Dp, [Dp[0], 0, 0], 'h', `h=${fmtExact(h)}`, off * 1.1, 0);
        } else {
          addMidLabel(B, C, 'h', `${Math.abs(a - h) < 1e-3 ? 'a' : 'h'}=${fmtExact(h)}`, off * 1.4, 0);
        }
        addVertexLabel(A, 'A', 'A', -off, -off);
        addVertexLabel(B, 'B', 'B', off, -off);
        addVertexLabel(C, 'C', 'C', off, off);
        addVertexLabel(Dp, 'D', 'D', -off, off);
        const isSq = dx < 0.01 && Math.abs(a - h) < 1e-3;
        metrics = {
          name: dx > 0.01 ? 'Paralelogramo' : isSq ? 'Cuadrado' : 'Rectángulo',
          is2D: true,
          P: 2 * (a + side),
          A: a * h,
          AL: 2 * (a + side),
          AT: a * h,
          V: 0,
          notables: [
            { label: 'Base (a)', value: a, highlight: 'base' },
            { label: dx > 0.01 ? 'Lado (b)' : 'Altura (h)', value: dx > 0.01 ? side : h, highlight: 'height' },
            { label: 'Diagonal (d)', value: Math.max(diag1, diag2), highlight: 'diagonal' },
          ],
        };
      }
    } else if (type === 'xy_trapecio') {
      const B = Math.max(a, a2);
      const b = Math.min(a, a2);
      const A = [-B / 2, 0, 0];
      const Bv = [B / 2, 0, 0];
      const C = [b / 2, h, 0];
      const Dp = [-b / 2, h, 0];
      const Hpt = [-b / 2, 0, 0];
      const M1 = [-(B + b) / 4, h / 2, 0];
      const M2 = [(B + b) / 4, h / 2, 0];
      const leg = Math.hypot((B - b) / 2, h);
      const med = (B + b) / 2;
      vertices.push(A, Bv, C, Dp);
      midpoints.push(M1, M2);
      fillPts = [A, Bv, C, Dp];
      addEdge(A, Bv); addEdge(Bv, C); addEdge(C, Dp); addEdge(Dp, A);
      // Altura punteada + base media punteada
      addDashed(Dp, Hpt, 0x10b981);
      addDashed(M1, M2, 0xf59e0b);
      rightAngles.push({ origin: Hpt, u: [1, 0, 0], v: [0, 1, 0], size: Math.min(b, h) * 0.16 });


      const off = Math.max(0.24, Math.max(B, h) * 0.075);
      addMidLabel(A, Bv, 'B', `B=${fmtExact(B)}`, 0, -off * 1.15);
      addMidLabel(Dp, C, 'b', `b=${fmtExact(b)}`, 0, off * 1.15);
      addMidLabel(Dp, Hpt, 'h', `h=${fmtExact(h)}`, -off * 1.2, 0);
      addMidLabel(M1, M2, 'm', `m=${fmtExact(med)}`, off * 0.9, off * 0.7);
      addVertexLabel(A, 'A', 'A', -off, -off);
      addVertexLabel(Bv, 'B_v', 'B', off, -off);
      addVertexLabel(C, 'C', 'C', off, off);
      addVertexLabel(Dp, 'D', 'D', -off, off);
      const area = med * h;
      const perim = B + b + 2 * leg;
      metrics = {
        name: 'Trapecio Isósceles',
        is2D: true,
        P: perim,
        A: area,
        AL: perim,
        AT: area,
        V: 0,
        notables: [
          { label: 'Base mayor (B)', value: B, highlight: 'base' },
          { label: 'Base menor (b)', value: b, highlight: 'base' },
          { label: 'Altura (h)', value: h, highlight: 'height' },
          { label: 'Base media (m)', value: med, highlight: 'diagonal' },
        ],
      };
    } else if (type === 'xy_poligono') {
      const sides = Math.max(3, Math.min(20, Math.round(p.n || 6)));
      const Rb = a / (2 * Math.sin(PI / sides));
      const ap = a / (2 * Math.tan(PI / sides));
      const cy = ap;
      const startAng = -PI / 2 - PI / sides;
      const pts = [];
      for (let i = 0; i < sides; i++) {
        const ang = startAng + (2 * PI * i) / sides;
        pts.push([Rb * Math.cos(ang), cy + Rb * Math.sin(ang), 0]);
      }
      pts.forEach((pt) => vertices.push(pt));
      const O = [0, cy, 0];
      const M = [0, 0, 0];
      vertices.push(O);
      fillPts = pts;
      for (let i = 0; i < sides; i++) addEdge(pts[i], pts[(i + 1) % sides]);
                  // Apotema punteada y radio tenue al primer vértice
      addDashed(O, M, 0x10b981);
      addDashed(O, pts[0], 0x94a3b8);
      rightAngles.push({ origin: M, u: [1, 0, 0], v: [0, 1, 0], size: Math.min(a, ap) * 0.16 });


      const off = Math.max(0.24, Math.max(a, Rb) * 0.085);
      addMidLabel(pts[0], pts[1], 'a', `a=${fmtExact(a)}`, 0, -off * 1.2);
      addMidLabel(O, M, 'ap', `ap=${fmtExact(ap)}`, off * 1.4, 0);
      addVertexLabel(O, 'O', 'O', -off * 0.85, off * 0.65);
      labels.push({ key: 'n', pos: [0, cy + Rb + off * 1.15, 0.03], text: `n=${sides}`, kind: 'vertex' });
      const perim = sides * a;
      const area = (perim * ap) / 2;
      metrics = {
        name: `Polígono Regular (${sides}L)`,
        is2D: true,
        P: perim,
        A: area,
        AL: perim,
        AT: area,
        V: 0,
        notables: [
          { label: 'Lado (a)', value: a, highlight: 'base' },
          { label: 'Apotema (ap)', value: ap, highlight: 'apothem' },
          { label: 'Radio (R)', value: Rb, highlight: 'r_out' },
          { label: 'Ángulo int. (°)', value: ((sides - 2) * 180) / sides, highlight: 'diagonal' },
        ],
      };
    } else if (type === 'xy_circunferencia') {
      const O = [0, r, 0];
      const Rpt = [r, r, 0];
      const Lpt = [-r, r, 0];
      vertices.push(O, Rpt);
      circleFill = { cx: 0, cy: r, r };
      arcs.push({ cx: 0, cy: r, r, angle: PI * 2, isOuter: true });
      helpers.push([O, Rpt]);
      addDashed(Lpt, O, 0x94a3b8);
      const off = Math.max(0.22, r * 0.1);
      addVertexLabel(O, 'O', 'O', -off * 0.85, -off * 0.8);
      addMidLabel(O, Rpt, 'r', `r=${fmtExact(r)}`, 0, -off);

      const hasAng = Number.isFinite(p.angle) && p.angle > 0.5 && p.angle < 359.5;
      const notables = [
        { label: 'Radio (r)', value: r, highlight: 'r_out' },
        { label: 'Diámetro (D)', value: 2 * r, highlight: 'diagonal' },
        { label: 'Longitud (L)', value: 2 * PI * r, highlight: 'base' },
      ];
        if (hasAng) {
        const aRad = (p.angle * PI) / 180;
        const Bpt = [r * Math.cos(aRad), r + r * Math.sin(aRad), 0];
        const chord = 2 * r * Math.sin(aRad / 2);
        const arcLen = r * aRad;
        vertices.push(Bpt);
        helpers.push([O, Bpt]);
        addDashed(Rpt, Bpt, 0xf43f5e);
        arcs.push({ cx: 0, cy: r, r: r * 0.28, angle: aRad });
        arcs.push({ cx: 0, cy: r, r: r * 1.015, angle: aRad, color: 0xf59e0b });
        addMidLabel(Rpt, Bpt, 'c', `c=${fmtExact(chord)}`, -off * 0.6, off * 0.6);

        notables.push(
          { label: 'Arco (L)', value: arcLen, highlight: 'base' },
          { label: 'Cuerda (c)', value: chord, highlight: 'diagonal' }
        );
      }
      const perim = 2 * PI * r;
      const area = PI * r * r;
      metrics = {
        name: hasAng ? `Circunferencia (${fmtExact(p.angle)}°)` : 'Circunferencia',
        is2D: true,
        P: perim,
        A: area,
        AL: perim,
        AT: area,
        V: 0,
        notables,
      };
    } else if (type === 'xy_sector_circular') {
      const hasCorona = r2 > 0 && r2 < r - 1e-3;
      const O = [0, r, 0];
      const A = [r, r, 0];
      const B = [r * Math.cos(rad), r + r * Math.sin(rad), 0];
      const A2 = [r2, r, 0];
      const B2 = [r2 * Math.cos(rad), r + r2 * Math.sin(rad), 0];

      // Círculo completo de referencia (tenue) y corona interior si r2 > 0
      faintArcs.push({ cx: O[0], cy: O[1], r, angle: PI * 2 });
      if (hasCorona) {
        faintArcs.push({ cx: O[0], cy: O[1], r: r2, angle: PI * 2 });
        vertices.push(O, A2, A, B2, B);
        addEdge(A2, A);
        addEdge(B2, B);
        addDashed(O, A2, 0x94a3b8);
        addDashed(O, B2, 0x94a3b8);
        ringFill = { cx: O[0], cy: O[1], rInner: r2, rOuter: r, rad };
        arcs.push({ cx: O[0], cy: O[1], r, angle: rad, isOuter: true });
        arcs.push({ cx: O[0], cy: O[1], r: r2, angle: rad, isOuter: true });
      } else {
        vertices.push(O, A, B);
        addEdge(O, A);
        addEdge(O, B);
        sectorFill = { cx: O[0], cy: O[1], r, rad };
        arcs.push({ cx: O[0], cy: O[1], r, angle: rad, isOuter: true });
      }

      const innerR = Math.max(0.28, (hasCorona ? r2 * 0.65 : r * 0.3));
      if (Math.abs(deg - 90) < 0.6) {
        rightAngles.push({ origin: O, u: [1, 0, 0], v: [0, 1, 0], size: innerR * 0.65 });
      } else {
        arcs.push({ cx: O[0], cy: O[1], r: innerR, angle: rad });
      }

      const arcLen = r * rad;
      const area = hasCorona ? 0.5 * (r * r - r2 * r2) * rad : 0.5 * r * r * rad;
      const perim = hasCorona ? 2 * (r - r2) + (r + r2) * rad : 2 * r + arcLen;
      const midA = rad / 2;
      const off = Math.max(0.24, r * 0.09);
      addMidLabel(hasCorona ? A2 : O, A, 'r', `R=${fmtExact(r)}`, 0, -off * 1.15);
      if (hasCorona) addMidLabel(O, A2, 'r2', `r=${fmtExact(r2)}`, 0, -off * 1.15);
      labels.push({
        key: 'angle',
        pos: [O[0] + Math.cos(midA) * (innerR * 1.45), O[1] + Math.sin(midA) * (innerR * 1.45), 0.03],
        text: `θ=${fmtExact(deg)}°`,
        kind: 'measure',
      });
      labels.push({
        key: 'L',
        pos: [O[0] + Math.cos(midA) * (r + off * 1.25), O[1] + Math.sin(midA) * (r + off * 1.25), 0.03],
        text: `L=${fmtExact(arcLen)}`,
        kind: 'measure',
      });
      addVertexLabel(O, 'O', 'O', -off, -off);

      metrics = {
        name: hasCorona ? `Trapecio Circular (${fmtExact(deg)}°)` : `Sector Circular (${fmtExact(deg)}°)`,
        is2D: true,
        P: perim,
        A: area,
        AL: perim,
        AT: area,
        V: 0,
        notables: [
          { label: 'Arco ext. (L)', value: arcLen, highlight: 'base' },
          { label: hasCorona ? 'Radio mayor (R)' : 'Radio (r)', value: r, highlight: 'r_out' },
          ...(hasCorona
            ? [{ label: 'Radio menor (r)', value: r2, highlight: 'r_in' }]
            : [{ label: 'Cuerda (c)', value: 2 * r * Math.sin(rad / 2), highlight: 'diagonal' }]),
        ],
      };
    }

    return {
      type,
      vertices,
      midpoints,
      edges,
      helpers,
      dashedHelpers,
      arcs,
      faintArcs,
      rightAngles,
      labels,
      fillPts,
      circleFill,
      sectorFill,
      ringFill,
      metrics,
    };
  }

  function buildXYPlanarSpec(type, p, rawParams = null) {
    return buildPlanarGraph(type, p, rawParams);
  }


  function calculateSolidMetrics(type, p) {
    if (XY_PLANE_TYPES.has(type)) {
      return buildXYPlanarSpec(type, p, st.formulaRawParams).metrics;
    }
    const { a, a2, r, r2, h, hCap, n, tilt } = p;
    const PI = Math.PI, s2 = Math.SQRT2, s3 = Math.sqrt(3), s5 = Math.sqrt(5), s6 = Math.sqrt(6);

    switch (type) {

      case 'tetrahedron':
      case 'tetrahedron_cube':
        return {
          name: 'Tetraedro Regular',
          AL: (3 * s3 * a * a) / 4,
          AT: a * a * s3,
          V: (Math.pow(a, 3) * s2) / 12,
          notables: [
            { label: 'Altura (h)', value: (a * s6) / 3, highlight: 'height' },
            { label: 'Apotema cara (ap)', value: (a * s3) / 2, highlight: 'apothem' },
            { label: 'Radio inscrito (r)', value: (a * s6) / 12, highlight: 'r_in' },
            { label: 'Radio circunscrito (R)', value: (a * s6) / 4, highlight: 'r_out' },
          ],
          euler: { C: 4, V: 4, A: 6 },
        };
      case 'cube':
        return {
          name: 'Hexaedro (Cubo)',
          AL: 4 * a * a,
          AT: 6 * a * a,
          V: Math.pow(a, 3),
          notables: [
            { label: 'Diagonal espacial (D)', value: a * s3, highlight: 'diagonal' },
            { label: 'Diagonal cara (d)', value: a * s2, highlight: 'base' },
            { label: 'Radio inscrito (r)', value: a / 2, highlight: 'r_in' },
            { label: 'Radio circunscrito (R)', value: (a * s3) / 2, highlight: 'r_out' },
          ],
          euler: { C: 6, V: 8, A: 12 },
        };
      case 'octahedron': {
        const AT = 2 * a * a * s3;
        return {
          name: 'Octaedro Regular',
          AL: AT,
          AT,
          V: (Math.pow(a, 3) * s2) / 3,
          notables: [
            { label: 'Diagonal (D)', value: a * s2, highlight: 'diagonal' },
            { label: 'Radio inscrito (r)', value: (a * s6) / 6, highlight: 'r_in' },
            { label: 'Radio circunscrito (R)', value: (a * s2) / 2, highlight: 'r_out' },
          ],
          euler: { C: 8, V: 6, A: 12 },
        };
      }
      case 'dodecahedron': {
        const AT = 3 * a * a * Math.sqrt(25 + 10 * s5);
        return {
          name: 'Dodecaedro Regular',
          AL: AT,
          AT,
          V: (Math.pow(a, 3) * (15 + 7 * s5)) / 4,
          notables: [
            { label: 'Radio inscrito (r)', value: (a * Math.sqrt(250 + 110 * s5)) / 20, highlight: 'r_in' },
            { label: 'Radio circunscrito (R)', value: (a * s3 * (1 + s5)) / 4, highlight: 'r_out' },
          ],
          euler: { C: 12, V: 20, A: 30 },
        };
      }
      case 'icosahedron': {
        const AT = 5 * a * a * s3;
        return {
          name: 'Icosaedro Regular',
          AL: AT,
          AT,
          V: (5 * Math.pow(a, 3) * (3 + s5)) / 12,
          notables: [
            { label: 'Radio inscrito (r)', value: (a * s3 * (3 + s5)) / 12, highlight: 'r_in' },
            { label: 'Radio circunscrito (R)', value: (a * Math.sqrt(10 + 2 * s5)) / 4, highlight: 'r_out' },
          ],
          euler: { C: 20, V: 12, A: 30 },
        };
      }
      case 'prism': {
        const sides = Math.max(3, Math.round(n));
        const apBase = a / (2 * Math.tan(PI / sides));
        const RBase = a / (2 * Math.sin(PI / sides));
        const AB = (sides * a * apBase) / 2;
        const rad = (tilt * PI) / 180;
        const dx = h * Math.tan(rad);
        const rotOffset = sides === 4 ? PI / 4 : 0;
        let AL = 0;
        for (let i = 0; i < sides; i++) {
          const a1 = (2 * PI * i) / sides + rotOffset;
          const a2Ang = (2 * PI * (i + 1)) / sides + rotOffset;
          const ux = RBase * (Math.cos(a2Ang) - Math.cos(a1));
          const uz = RBase * (Math.sin(a2Ang) - Math.sin(a1));
          AL += Math.hypot(-uz * h, uz * dx, ux * h);
        }
        return {
          name: tilt > 0.5 ? `Prisma Oblicuo (${sides}L)` : `Prisma Recto (${sides}L)`,
          AL,
          AT: AL + 2 * AB,
          V: AB * h,
          notables: [
            { label: 'Área base (AB)', value: AB, highlight: 'base' },
            { label: 'Altura (h)', value: h, highlight: 'height' },
            { label: 'Arista lateral', value: h / Math.cos(rad), highlight: 'lateral' },
          ],
          euler: { C: sides + 2, V: 2 * sides, A: 3 * sides },
        };
      }
      case 'pyramid': {
        const sides = Math.max(3, Math.round(n));
        const apBase = a / (2 * Math.tan(PI / sides));
        const RBase = a / (2 * Math.sin(PI / sides));
        const AB = (sides * a * apBase) / 2;
        const apLat = Math.hypot(h, apBase);
        const AL = (sides * a * apLat) / 2;
        return {
          name: `Pirámide Regular (${sides}L)`,
          AL,
          AT: AB + AL,
          V: (AB * h) / 3,
          notables: [
            { label: 'Apotema lateral (ap)', value: apLat, highlight: 'apothem' },
            { label: 'Altura (h)', value: h, highlight: 'height' },
            { label: 'Arista lateral', value: Math.hypot(h, RBase), highlight: 'generatrix' },
          ],
          euler: { C: sides + 1, V: sides + 1, A: 2 * sides },
        };
      }
      case 'cylinder':
        return {
          name: 'Cilindro Circular',
          AL: 2 * PI * r * h,
          AT: 2 * PI * r * (r + h),
          V: PI * r * r * h,
          notables: [
            { label: 'Altura / Generatriz (h)', value: h, highlight: 'height' },
            { label: 'Diagonal axial (D)', value: Math.hypot(2 * r, h), highlight: 'diagonal' },
            { label: 'Área base (AB)', value: PI * r * r, highlight: 'base' },
          ],
        };
      case 'cone': {
        const g = Math.hypot(r, h);
        return {
          name: 'Cono Circular',
          AL: PI * r * g,
          AT: PI * r * (r + g),
          V: (PI * r * r * h) / 3,
          notables: [
            { label: 'Generatriz (g)', value: g, highlight: 'generatrix' },
            { label: 'Altura (h)', value: h, highlight: 'height' },
            { label: 'Radio esf. inscrita', value: (r * h) / (r + g), highlight: 'r_in' },
          ],
        };
      }
      case 'sphere': {
        const AT = 4 * PI * r * r;
        return {
          name: 'Esfera',
          AL: AT,
          AT,
          V: (4 * PI * Math.pow(r, 3)) / 3,
          notables: [
            { label: 'Diámetro (D)', value: 2 * r, highlight: 'diagonal' },
            { label: 'Radio (R)', value: r, highlight: 'r_out' },
            { label: 'Círculo máximo', value: PI * r * r, highlight: 'base' },
          ],
        };
      }
      case 'spherical_cap': {
        const hc = Math.min(2 * r - 0.1, Math.max(0.2, hCap));
        const AL = 2 * PI * r * hc;
        const aCap = Math.sqrt(Math.max(0, hc * (2 * r - hc)));
        return {
          name: 'Casquete Esférico',
          AL,
          AT: AL + PI * aCap * aCap,
          V: (PI * hc * hc * (3 * r - hc)) / 3,
          notables: [
            { label: 'Altura casquete (h)', value: hc, highlight: 'height' },
            { label: 'Radio de corte (a)', value: aCap, highlight: 'base' },
            { label: 'Radio esfera (R)', value: r, highlight: 'r_out' },
          ],
        };
      }
      case 'pyramid_frustum': {
        const sides = n === 6 ? 6 : 4;
        const ap1 = a / (2 * Math.tan(PI / sides));
        const ap2 = a2 / (2 * Math.tan(PI / sides));
        const B1 = (sides * a * ap1) / 2;
        const B2 = (sides * a2 * ap2) / 2;
        const apLat = Math.hypot(h, ap1 - ap2);
        const AL = ((sides * (a + a2)) / 2) * apLat;
        return {
          name: `Tronco de Pirámide (${sides}L)`,
          AL,
          AT: AL + B1 + B2,
          V: (h / 3) * (B1 + B2 + Math.sqrt(B1 * B2)),
          notables: [
            { label: 'Apotema lateral (ap)', value: apLat, highlight: 'apothem' },
            { label: 'Altura (h)', value: h, highlight: 'height' },
            { label: 'Base mayor (B₁)', value: B1, highlight: 'base' },
          ],
          euler: { C: sides + 2, V: 2 * sides, A: 3 * sides },
        };
      }
            case 'cone_frustum': {
        const g = Math.hypot(h, r - r2);
        const AL = PI * (r + r2) * g;
        const B1 = PI * r * r;
        const B2 = PI * r2 * r2;
        return {
          name: 'Tronco de Cono',
          AL,
          AT: AL + B1 + B2,
          V: (PI * h * (r * r + r2 * r2 + r * r2)) / 3,
          notables: [
            { label: 'Generatriz (g)', value: g, highlight: 'generatrix' },
            { label: 'Altura (h)', value: h, highlight: 'height' },
            { label: 'Base mayor (B₁)', value: B1, highlight: 'base' },
          ],
        };
      }
      case 'prism_tri':
        return calculateSolidMetrics('prism', { ...p, n: 3, tilt: 0 });
      case 'prism_hex':
        return calculateSolidMetrics('prism', { ...p, n: 6, tilt: 0 });
      case 'pyramid_tri':
        return calculateSolidMetrics('pyramid', { ...p, n: 3 });
      case 'pyramid_hex':
        return calculateSolidMetrics('pyramid', { ...p, n: 6 });
      case 'hemisphere': {
        const AL = 2 * PI * r * r;
        const AT = 3 * PI * r * r;
        return {
          name: 'Semiesfera',
          AL,
          AT,
          V: (2 * PI * Math.pow(r, 3)) / 3,
          notables: [
            { label: 'Radio (R)', value: r, highlight: 'r_out' },
            { label: 'Diámetro (D)', value: 2 * r, highlight: 'diagonal' },
            { label: 'Área base (AB)', value: PI * r * r, highlight: 'base' },
          ],
        };
      }
      case 'ellipsoid': {
        const rx = Math.max(0.2, a);
        const ry = Math.max(0.2, a2);
        const rz = Math.max(0.2, p.c || 1);
        const pw = 1.6075;
        const AT = 4 * PI * Math.pow((Math.pow(rx * ry, pw) + Math.pow(rx * rz, pw) + Math.pow(ry * rz, pw)) / 3, 1 / pw);
        return {
          name: 'Elipsoide',
          AL: AT,
          AT,
          V: (4 * PI * rx * ry * rz) / 3,
          notables: [
            { label: 'Semieje X (a)', value: rx, highlight: 'base' },
            { label: 'Semieje Y (b)', value: ry, highlight: 'height' },
            { label: 'Semieje Z (c)', value: rz, highlight: 'diagonal' },
          ],
        };
      }
      case 'torus': {
        const R = Math.max(0.5, r);
        const rt = Math.max(0.15, Math.min(r2, R - 0.15));
        const AT = 4 * PI * PI * R * rt;
        return {
          name: 'Toro (Toroide)',
          AL: AT,
          AT,
          V: 2 * PI * PI * R * rt * rt,
          notables: [
            { label: 'Radio mayor (R)', value: R, highlight: 'r_out' },
            { label: 'Radio tubo (r)', value: rt, highlight: 'r_in' },
            { label: 'Diámetro ext.', value: 2 * (R + rt), highlight: 'diagonal' },
          ],
        };
      }
      case 'antiprism': {
        const sides = Math.max(3, Math.round(n));
        const Rb = a / (2 * Math.sin(PI / sides));
        const AB = 0.5 * sides * Rb * Rb * Math.sin((2 * PI) / sides);
        const sHalf = Math.sin(PI / (2 * sides));
        const eLat = Math.hypot(h, 2 * Rb * sHalf);
        const apLat = Math.sqrt(Math.max(1e-6, eLat * eLat - (a * a) / 4));
        const AL = sides * a * apLat;
        const cHalf = Math.cos(PI / (2 * sides));
        const Amid = sides * Rb * Rb * cHalf * cHalf * Math.sin(PI / sides);
        const V = (h / 6) * (2 * AB + 4 * Amid);
        return {
          name: `Antiprisma Regular (${sides}L)`,
          AL,
          AT: AL + 2 * AB,
          V,
          notables: [
            { label: 'Área base (AB)', value: AB, highlight: 'base' },
            { label: 'Altura (h)', value: h, highlight: 'height' },
            { label: 'Arista lateral', value: eLat, highlight: 'generatrix' },
          ],
          euler: { C: 2 * sides + 2, V: 2 * sides, A: 4 * sides },
        };
      }
      case 'bipyramid': {
        const sides = Math.max(3, Math.round(n));
        const apBase = a / (2 * Math.tan(PI / sides));
        const Rb = a / (2 * Math.sin(PI / sides));
        const AB = (sides * a * apBase) / 2;
        const h2 = h / 2;
        const apLat = Math.hypot(h2, apBase);
        const AT = sides * a * apLat;
        return {
          name: `Bipirámide Regular (${sides}L)`,
          AL: AT,
          AT,
          V: (AB * h) / 3,
          notables: [
            { label: 'Altura total (h)', value: h, highlight: 'height' },
            { label: 'Apotema cara (ap)', value: apLat, highlight: 'apothem' },
            { label: 'Arista lateral', value: Math.hypot(h2, Rb), highlight: 'generatrix' },
          ],
          euler: { C: 2 * sides, V: sides + 2, A: 3 * sides },
        };
      }
      case 'triangle_eq': {
        const ht = (a * s3) / 2;
        const A = (a * a * s3) / 4;
        const P = 3 * a;
        return {
          name: 'Triángulo Equilátero',
          is2D: true,
          P,
          A,
          AL: P,
          AT: A,
          V: 0,
          notables: [
            { label: 'Altura (h)', value: ht, highlight: 'height' },
            { label: 'Radio inscrito (r)', value: (a * s3) / 6, highlight: 'r_in' },
            { label: 'Radio circunscrito (R)', value: a / s3, highlight: 'r_out' },
          ],
        };
      }
      case 'triangle_right': {
        const hyp = Math.hypot(a, h);
        const A = (a * h) / 2;
        const P = a + h + hyp;
        return {
          name: 'Triángulo Rectángulo',
          is2D: true,
          P,
          A,
          AL: P,
          AT: A,
          V: 0,
          notables: [
            { label: 'Hipotenusa (c)', value: hyp, highlight: 'diagonal' },
            { label: 'Cateto base (a)', value: a, highlight: 'base' },
            { label: 'Cateto altura (h)', value: h, highlight: 'height' },
          ],
        };
      }
      case 'triangle_iso': {
        const side = Math.hypot(a / 2, h);
        const A = (a * h) / 2;
        const P = a + 2 * side;
        return {
          name: 'Triángulo Isósceles',
          is2D: true,
          P,
          A,
          AL: P,
          AT: A,
          V: 0,
          notables: [
            { label: 'Lado igual (l)', value: side, highlight: 'generatrix' },
            { label: 'Altura (h)', value: h, highlight: 'height' },
            { label: 'Base (a)', value: a, highlight: 'base' },
          ],
        };
      }
      case 'square': {
        const A = a * a;
        const P = 4 * a;
        return {
          name: 'Cuadrado',
          is2D: true,
          P,
          A,
          AL: P,
          AT: A,
          V: 0,
          notables: [
            { label: 'Diagonal (d)', value: a * s2, highlight: 'diagonal' },
            { label: 'Apotema (ap)', value: a / 2, highlight: 'apothem' },
          ],
        };
      }
      case 'rectangle': {
        const A = a * h;
        const P = 2 * (a + h);
        return {
          name: 'Rectángulo',
          is2D: true,
          P,
          A,
          AL: P,
          AT: A,
          V: 0,
          notables: [
            { label: 'Diagonal (d)', value: Math.hypot(a, h), highlight: 'diagonal' },
            { label: 'Base (a)', value: a, highlight: 'base' },
            { label: 'Altura (h)', value: h, highlight: 'height' },
          ],
        };
      }
      case 'rhombus': {
        const side = Math.hypot(a / 2, a2 / 2);
        const A = (a * a2) / 2;
        const P = 4 * side;
        return {
          name: 'Rombo',
          is2D: true,
          P,
          A,
          AL: P,
          AT: A,
          V: 0,
          notables: [
            { label: 'Lado (l)', value: side, highlight: 'base' },
            { label: 'Diagonal mayor (D)', value: a, highlight: 'diagonal' },
            { label: 'Diagonal menor (d)', value: a2, highlight: 'height' },
          ],
        };
      }
      case 'trapezoid': {
        const leg = Math.hypot((a - a2) / 2, h);
        const A = ((a + a2) * h) / 2;
        const P = a + a2 + 2 * leg;
        return {
          name: 'Trapecio Isósceles',
          is2D: true,
          P,
          A,
          AL: P,
          AT: A,
          V: 0,
          notables: [
            { label: 'Lado oblicuo (l)', value: leg, highlight: 'generatrix' },
            { label: 'Mediana (m)', value: (a + a2) / 2, highlight: 'base' },
            { label: 'Altura (h)', value: h, highlight: 'height' },
          ],
        };
      }
      case 'pentagon': {
        const ap = a / (2 * Math.tan(PI / 5));
        const R = a / (2 * Math.sin(PI / 5));
        const P = 5 * a;
        const A = (P * ap) / 2;
        return {
          name: 'Pentágono Regular',
          is2D: true,
          P,
          A,
          AL: P,
          AT: A,
          V: 0,
          notables: [
            { label: 'Apotema (ap)', value: ap, highlight: 'apothem' },
            { label: 'Radio (R)', value: R, highlight: 'r_out' },
            { label: 'Diagonal (d)', value: (a * (1 + s5)) / 2, highlight: 'diagonal' },
          ],
        };
      }
      case 'hexagon': {
        const ap = (a * s3) / 2;
        const P = 6 * a;
        const A = (3 * s3 * a * a) / 2;
        return {
          name: 'Hexágono Regular',
          is2D: true,
          P,
          A,
          AL: P,
          AT: A,
          V: 0,
          notables: [
            { label: 'Apotema (ap)', value: ap, highlight: 'apothem' },
            { label: 'Diagonal mayor', value: 2 * a, highlight: 'diagonal' },
            { label: 'Diagonal menor', value: a * s3, highlight: 'base' },
          ],
        };
      }
      case 'circle': {
        const P = 2 * PI * r;
        const A = PI * r * r;
        return {
          name: 'Círculo',
          is2D: true,
          P,
          A,
          AL: P,
          AT: A,
          V: 0,
          notables: [
            { label: 'Diámetro (D)', value: 2 * r, highlight: 'diagonal' },
            { label: 'Radio (r)', value: r, highlight: 'r_out' },
            { label: 'Longitud (L)', value: P, highlight: 'base' },
          ],
        };
      }
      case 'circular_sector': {
        const deg = Math.max(10, Math.min(350, Number.isFinite(p.angle) ? p.angle : 90));
        const rad = (deg * PI) / 180;
        const arc = r * rad;
        const P = 2 * r + arc;
        const A = 0.5 * r * r * rad;
        return {
          name: `Sector Circular (${Math.round(deg)}°)`,
          is2D: true,
          P,
          A,
          AL: P,
          AT: A,
          V: 0,
          notables: [
            { label: 'Arco (L)', value: arc, highlight: 'base' },
            { label: 'Radio (r)', value: r, highlight: 'r_out' },
            { label: 'Cuerda (c)', value: 2 * r * Math.sin(rad / 2), highlight: 'diagonal' },
          ],
        };
      }
      default:
        return { name: 'Sólido', AL: 0, AT: 0, V: 0, notables: [] };

    }
  }

  function resolveInscribedConfig(presetId, params, innerScale = 1, innerOffsetY = 0) {
    const { a, r, h, n } = params;
    const s2 = Math.SQRT2, s3 = Math.sqrt(3);
    let outer = { type: 'cube', params: { ...params } };
    let inner = { type: 'sphere', params: { ...params }, baseY: 0, centerPivotY: 0 };

    switch (presetId) {
      case 'sphere_in_cube':
        outer = { type: 'cube', params: { ...params, a } };
        inner = { type: 'sphere', params: { ...params, r: a / 2 }, baseY: 0, centerPivotY: a / 2 };
        break;
      case 'sphere_circum_cube': {
        const R = (a * s3) / 2;
        outer = { type: 'sphere', params: { ...params, r: R } };
        inner = { type: 'cube', params: { ...params, a }, baseY: R - a / 2, centerPivotY: R };
        break;
      }
      case 'cube_in_sphere': {
        const aIn = (2 * r) / s3;
        outer = { type: 'sphere', params: { ...params, r } };
        inner = { type: 'cube', params: { ...params, a: aIn }, baseY: r - aIn / 2, centerPivotY: r };
        break;
      }
      case 'cone_in_cylinder':
        outer = { type: 'cylinder', params: { ...params, r, h } };
        inner = { type: 'cone', params: { ...params, r, h }, baseY: 0, centerPivotY: h / 2 };
        break;
      case 'sphere_in_cylinder':
        outer = { type: 'cylinder', params: { ...params, r, h: 2 * r } };
        inner = { type: 'sphere', params: { ...params, r }, baseY: 0, centerPivotY: r };
        break;
      case 'sphere_in_cone': {
        const rIn = (r * h) / (r + Math.hypot(r, h));
        outer = { type: 'cone', params: { ...params, r, h } };
        inner = { type: 'sphere', params: { ...params, r: rIn }, baseY: 0, centerPivotY: rIn };
        break;
      }
      case 'octahedron_in_cube':
        outer = { type: 'cube', params: { ...params, a } };
        inner = { type: 'octahedron', params: { ...params, a: a / s2 }, baseY: 0, centerPivotY: a / 2 };
        break;
      case 'tetrahedron_in_cube':
        outer = { type: 'cube', params: { ...params, a } };
        inner = { type: 'tetrahedron_cube', params: { ...params, a: a * s2, cubeEdge: a }, baseY: 0, centerPivotY: a / 2 };
        break;
      case 'pyramid_in_prism':
        outer = { type: 'prism', params: { ...params, a, h, n, tilt: 0 } };
        inner = { type: 'pyramid', params: { ...params, a, h, n }, baseY: 0, centerPivotY: h / 2 };
        break;
      default:
        break;
    }

    const scaledInnerParams = {
      ...inner.params,
      a: inner.params.a * innerScale,
      a2: inner.params.a2 * innerScale,
      r: inner.params.r * innerScale,
      r2: inner.params.r2 * innerScale,
      h: inner.params.h * innerScale,
      cubeEdge: inner.params.cubeEdge ? inner.params.cubeEdge * innerScale : undefined,
    };
    const finalBaseY = inner.centerPivotY + (inner.baseY - inner.centerPivotY) * innerScale + innerOffsetY;
    const outerMetrics = calculateSolidMetrics(outer.type, outer.params);
    const innerMetrics = calculateSolidMetrics(inner.type, scaledInnerParams);

    return {
      preset: INSCRIBED_PRESETS.find((x) => x.id === presetId) || INSCRIBED_PRESETS[0],
      outer,
      inner: { ...inner, params: scaledInnerParams, finalBaseY },
      outerMetrics,
      innerMetrics,
      deltaV: outerMetrics.V - innerMetrics.V,
      occupancyPct: outerMetrics.V > 0 ? (innerMetrics.V / outerMetrics.V) * 100 : 0,
    };
  }

  /* ==================== GENERACIÓN DE GEOMETRÍAS THREE.JS ==================== */

  function buildIndexedGeometry(THREE, verts, triangles) {
    const positions = [];
    for (let i = 0; i < triangles.length; i++) {
      const [ia, ib, ic] = triangles[i];
      positions.push(...verts[ia], ...verts[ib], ...verts[ic]);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.computeVertexNormals();
    return geom;
  }

    function buildConvexPolyhedron(THREE, verts, faces) {
    const tris = [];
    for (let fi = 0; fi < faces.length; fi++) {
      const f = [...faces[fi]];
      let cx = 0, cy = 0, cz = 0;
      for (const idx of f) {
        cx += verts[idx][0];
        cy += verts[idx][1];
        cz += verts[idx][2];
      }
      const v0 = verts[f[0]], v1 = verts[f[1]], v2 = verts[f[2]];
      const ux = v1[0] - v0[0], uy = v1[1] - v0[1], uz = v1[2] - v0[2];
      const vx = v2[0] - v0[0], vy = v2[1] - v0[1], vz = v2[2] - v0[2];
      const nx = uy * vz - uz * vy;
      const ny = uz * vx - ux * vz;
      const nz = ux * vy - uy * vx;
      if (nx * cx + ny * cy + nz * cz < 0) f.reverse();
      for (let k = 1; k < f.length - 1; k++) {
        tris.push([f[0], f[k], f[k + 1]]);
      }
    }
    return buildIndexedGeometry(THREE, verts, tris);
  }

  function buildFlatPolygonGeometry(THREE, pts2d, y = 0.015) {
    const verts = pts2d.map(([x, z]) => [x, y, z]);
    const tris = [];
    for (let i = 1; i < verts.length - 1; i++) {
      tris.push([0, i, i + 1]);
    }
    return buildIndexedGeometry(THREE, verts, tris);
  }

  function groundPolyhedronOnFace(THREE, geom) {
    const nonIndexed = geom.index ? geom.toNonIndexed() : geom;
    if (geom.index) geom.dispose();
    const pos = nonIndexed.getAttribute('position');
    if (!pos || pos.count < 3) return nonIndexed;

    const v0 = new THREE.Vector3();
    const v1 = new THREE.Vector3();
    const v2 = new THREE.Vector3();
    const normal = new THREE.Vector3();
    for (let i = 0; i + 2 < pos.count; i += 3) {
      v0.fromBufferAttribute(pos, i);
      v1.fromBufferAttribute(pos, i + 1);
      v2.fromBufferAttribute(pos, i + 2);
      normal.subVectors(v1, v0).cross(new THREE.Vector3().subVectors(v2, v0));
      if (normal.lengthSq() > 1e-10) {
        normal.normalize();
        if (normal.dot(v0) < 0) normal.negate();
        break;
      }
    }

    if (normal.lengthSq() > 0.5) {
      const down = new THREE.Vector3(0, -1, 0);
      const q = new THREE.Quaternion();
      if (normal.dot(down) < -0.9999) {
        q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);
      } else {
        q.setFromUnitVectors(normal, down);
      }
      nonIndexed.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q));
    }

    nonIndexed.computeBoundingBox();
    const bb = nonIndexed.boundingBox;
    nonIndexed.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
    nonIndexed.computeBoundingBox();
    nonIndexed.computeVertexNormals();
    return nonIndexed;
  }

    function createSolidGeometry(THREE, type, p) {
    if (XY_PLANE_TYPES.has(type)) {
      const xySpec = buildXYPlanarSpec(type, p, st.formulaRawParams);
      let geometry;
      if (xySpec.fillPts && xySpec.fillPts.length >= 3) {
        const tris = [];
        for (let i = 1; i < xySpec.fillPts.length - 1; i++) tris.push([0, i, i + 1]);
        geometry = buildIndexedGeometry(THREE, xySpec.fillPts, tris);
      } else if (xySpec.circleFill) {
        geometry = new THREE.CircleGeometry(xySpec.circleFill.r, 64);
        geometry.translate(xySpec.circleFill.cx, xySpec.circleFill.cy, 0);
      } else if (xySpec.ringFill) {
        const rf = xySpec.ringFill;
        const segs = Math.max(18, Math.round((rf.rad / (Math.PI * 2)) * 64));
        geometry = new THREE.RingGeometry(rf.rInner, rf.rOuter, segs, 1, 0, rf.rad);
        geometry.translate(rf.cx, rf.cy, 0);
      } else if (xySpec.sectorFill) {
        const segs = Math.max(18, Math.round((xySpec.sectorFill.rad / (Math.PI * 2)) * 64));
        geometry = new THREE.CircleGeometry(xySpec.sectorFill.r, segs, 0, xySpec.sectorFill.rad);
        geometry.translate(xySpec.sectorFill.cx, xySpec.sectorFill.cy, 0);
      } else {

        const xs = xySpec.vertices.map((v) => v[0]);
        const ys = xySpec.vertices.map((v) => v[1]);
        const minX = Math.min(...xs), maxX = Math.max(...xs);
        const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
        geometry = buildIndexedGeometry(
          THREE,
          [[minX, midY - 0.04, 0], [maxX, midY - 0.04, 0], [maxX, midY + 0.04, 0], [minX, midY + 0.04, 0]],
          [[0, 1, 2], [0, 2, 3]]
        );
        xySpec.hideFill = true;
      }
      geometry.computeBoundingBox();
      return { geometry, isCurved: false, sphereMeta: null, guideMeta: null, xySpec };
    }

    const { a, a2, r, r2, h, hCap, n, tilt } = p;
    const PI = Math.PI, s2 = Math.SQRT2, s3 = Math.sqrt(3), s5 = Math.sqrt(5), s6 = Math.sqrt(6);
    let geometry, isCurved = false, sphereMeta = null, guideMeta = null;



    switch (type) {
      case 'tetrahedron': {
        const Rb = a / s3, height = (a * s6) / 3;
        geometry = buildIndexedGeometry(
          THREE,
          [
            [Rb, 0, 0],
            [Rb * Math.cos((2 * PI) / 3), 0, Rb * Math.sin((2 * PI) / 3)],
            [Rb * Math.cos((4 * PI) / 3), 0, Rb * Math.sin((4 * PI) / 3)],
            [0, height, 0],
          ],
          [[0, 1, 2], [0, 3, 1], [1, 3, 2], [2, 3, 0]]
        );
        break;
      }
      case 'tetrahedron_cube': {
        const c = p.cubeEdge || a / s2, half = c / 2;
        geometry = buildIndexedGeometry(
          THREE,
          [[half, 0, half], [-half, 0, -half], [half, c, -half], [-half, c, half]],
          [[0, 2, 1], [0, 3, 2], [0, 1, 3], [1, 2, 3]]
        );
        break;
      }
      case 'cube':
        geometry = new THREE.BoxGeometry(a, a, a);
        geometry.translate(0, a / 2, 0);
        break;
      case 'octahedron': {
        const R = a / s2;
        geometry = buildIndexedGeometry(
          THREE,
          [[0, 0, 0], [R, R, 0], [0, R, R], [-R, R, 0], [0, R, -R], [0, 2 * R, 0]],
          [[5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4], [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1]]
        );
        break;
      }
            case 'dodecahedron': {
        const phi = (1 + s5) / 2;
        const inv = 1 / phi;
        const k = (a * phi) / 2;
        const rawV = [
          [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
          [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1],
          [0, inv, phi], [0, inv, -phi], [0, -inv, phi], [0, -inv, -phi],
          [inv, phi, 0], [inv, -phi, 0], [-inv, phi, 0], [-inv, -phi, 0],
          [phi, 0, inv], [phi, 0, -inv], [-phi, 0, inv], [-phi, 0, -inv],
        ].map(([x, y, z]) => [x * k, y * k, z * k]);
        const faces = [
          [8, 0, 12, 14, 4], [10, 6, 15, 13, 2], [9, 5, 14, 12, 1], [11, 3, 13, 15, 7],
          [16, 0, 8, 10, 2], [17, 3, 11, 9, 1], [18, 6, 10, 8, 4], [19, 5, 9, 11, 7],
          [12, 0, 16, 17, 1], [14, 5, 19, 18, 4], [13, 3, 17, 16, 2], [15, 6, 18, 19, 7],
        ];
        geometry = groundPolyhedronOnFace(THREE, buildConvexPolyhedron(THREE, rawV, faces));
        break;
      }
      case 'icosahedron': {
        const phi = (1 + s5) / 2;
        const k = a / 2;
        const rawV = [
          [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
          [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
          [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
        ].map(([x, y, z]) => [x * k, y * k, z * k]);
        const faces = [
          [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
          [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
          [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
          [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
        ];
        geometry = groundPolyhedronOnFace(THREE, buildConvexPolyhedron(THREE, rawV, faces));
        break;
      }

      case 'prism': {
        const sides = Math.max(3, Math.round(n));
        const Rb = a / (2 * Math.sin(PI / sides));
        const rot = sides === 4 ? PI / 4 : 0;
        const dx = h * Math.tan((tilt * PI) / 180);
        const verts = [], tris = [];
        for (let i = 0; i < sides; i++) {
          const ang = (2 * PI * i) / sides + rot;
          verts.push([Rb * Math.cos(ang), 0, Rb * Math.sin(ang)]);
        }
        for (let i = 0; i < sides; i++) {
          const ang = (2 * PI * i) / sides + rot;
          verts.push([Rb * Math.cos(ang) + dx, h, Rb * Math.sin(ang)]);
        }
        for (let i = 1; i < sides - 1; i++) tris.push([0, i, i + 1], [sides, sides + i + 1, sides + i]);
        for (let i = 0; i < sides; i++) {
          const next = (i + 1) % sides;
          tris.push([i, sides + i, sides + next], [i, sides + next, next]);
        }
        geometry = buildIndexedGeometry(THREE, verts, tris);
        break;
      }
      case 'pyramid': {
        const sides = Math.max(3, Math.round(n));
        const Rb = a / (2 * Math.sin(PI / sides));
        const rot = sides === 4 ? PI / 4 : 0;
        const verts = [], tris = [];
        for (let i = 0; i < sides; i++) {
          const ang = (2 * PI * i) / sides + rot;
          verts.push([Rb * Math.cos(ang), 0, Rb * Math.sin(ang)]);
        }
        verts.push([0, h, 0]);
        for (let i = 1; i < sides - 1; i++) tris.push([0, i, i + 1]);
        for (let i = 0; i < sides; i++) tris.push([i, sides, (i + 1) % sides]);
        geometry = buildIndexedGeometry(THREE, verts, tris);
        break;
      }
      case 'cylinder':
        geometry = new THREE.CylinderGeometry(r, r, h, 48, 1);
        geometry.translate(0, h / 2, 0);
        isCurved = true;
        break;
      case 'cone':
        geometry = new THREE.ConeGeometry(r, h, 48, 1);
        geometry.translate(0, h / 2, 0);
        isCurved = true;
        break;
      case 'sphere':
        geometry = new THREE.SphereGeometry(r, 40, 28);
        geometry.translate(0, r, 0);
        isCurved = true;
        sphereMeta = { radius: r, centerY: r };
        break;
      case 'spherical_cap': {
        const hc = Math.min(2 * r - 0.1, Math.max(0.2, hCap));
        geometry = new THREE.SphereGeometry(r, 40, 22, 0, PI * 2, 0, Math.acos(Math.max(-1, Math.min(1, (r - hc) / r))));
        geometry.translate(0, r, 0);
        isCurved = true;
        sphereMeta = { radius: r, centerY: r, capHeight: hc };
        break;
      }
      case 'pyramid_frustum': {
        const sides = n === 6 ? 6 : 4;
        const R1 = a / (2 * Math.sin(PI / sides));
        const R2 = a2 / (2 * Math.sin(PI / sides));
        const rot = sides === 4 ? PI / 4 : 0;
        const verts = [], tris = [];
        for (let i = 0; i < sides; i++) {
          const ang = (2 * PI * i) / sides + rot;
          verts.push([R1 * Math.cos(ang), 0, R1 * Math.sin(ang)]);
        }
        for (let i = 0; i < sides; i++) {
          const ang = (2 * PI * i) / sides + rot;
          verts.push([R2 * Math.cos(ang), h, R2 * Math.sin(ang)]);
        }
        for (let i = 1; i < sides - 1; i++) tris.push([0, i, i + 1], [sides, sides + i + 1, sides + i]);
        for (let i = 0; i < sides; i++) {
          const next = (i + 1) % sides;
          tris.push([i, sides + i, sides + next], [i, sides + next, next]);
        }
        geometry = buildIndexedGeometry(THREE, verts, tris);
        break;
      }
            case 'cone_frustum':
        geometry = new THREE.CylinderGeometry(r2, r, h, 48, 1);
        geometry.translate(0, h / 2, 0);
        isCurved = true;
        break;
      case 'prism_tri':
        return createSolidGeometry(THREE, 'prism', { ...p, n: 3, tilt: 0 });
      case 'prism_hex':
        return createSolidGeometry(THREE, 'prism', { ...p, n: 6, tilt: 0 });
      case 'pyramid_tri':
        return createSolidGeometry(THREE, 'pyramid', { ...p, n: 3 });
      case 'pyramid_hex':
        return createSolidGeometry(THREE, 'pyramid', { ...p, n: 6 });
      case 'hemisphere':
        geometry = new THREE.SphereGeometry(r, 40, 22, 0, PI * 2, 0, PI / 2);
        isCurved = true;
        guideMeta = { kind: 'hemisphere', radius: r };
        break;
      case 'ellipsoid': {
        const rx = Math.max(0.2, a);
        const ry = Math.max(0.2, a2);
        const rz = Math.max(0.2, p.c || 1);
        geometry = new THREE.SphereGeometry(1, 40, 28);
        geometry.scale(rx, ry, rz);
        geometry.translate(0, ry, 0);
        isCurved = true;
        guideMeta = { kind: 'ellipsoid', rx, ry, rz };
        break;
      }
      case 'torus': {
        const R = Math.max(0.5, r);
        const rt = Math.max(0.15, Math.min(r2, R - 0.15));
        geometry = new THREE.TorusGeometry(R, rt, 24, 56);
        geometry.rotateX(PI / 2);
        geometry.translate(0, rt, 0);
        isCurved = true;
        guideMeta = { kind: 'torus', R, rt };
        break;
      }
      case 'antiprism': {
        const sides = Math.max(3, Math.round(n));
        const Rb = a / (2 * Math.sin(PI / sides));
        const verts = [], tris = [];
        for (let i = 0; i < sides; i++) {
          const ang = (2 * PI * i) / sides;
          verts.push([Rb * Math.cos(ang), 0, Rb * Math.sin(ang)]);
        }
        for (let i = 0; i < sides; i++) {
          const ang = (2 * PI * i + PI) / sides;
          verts.push([Rb * Math.cos(ang), h, Rb * Math.sin(ang)]);
        }
        for (let i = 1; i < sides - 1; i++) tris.push([0, i, i + 1], [sides, sides + i + 1, sides + i]);
        for (let i = 0; i < sides; i++) {
          const next = (i + 1) % sides;
          tris.push([i, sides + i, next], [sides + i, sides + next, next]);
        }
        geometry = buildIndexedGeometry(THREE, verts, tris);
        break;
      }
      case 'bipyramid': {
        const sides = Math.max(3, Math.round(n));
        const Rb = a / (2 * Math.sin(PI / sides));
        const rot = sides === 4 ? PI / 4 : 0;
        const h2 = h / 2;
        const verts = [], tris = [];
        for (let i = 0; i < sides; i++) {
          const ang = (2 * PI * i) / sides + rot;
          verts.push([Rb * Math.cos(ang), h2, Rb * Math.sin(ang)]);
        }
        verts.push([0, h, 0], [0, 0, 0]);
        const topIdx = sides, botIdx = sides + 1;
        for (let i = 0; i < sides; i++) {
          const next = (i + 1) % sides;
          tris.push([i, topIdx, next], [next, botIdx, i]);
        }
        geometry = buildIndexedGeometry(THREE, verts, tris);
        break;
      }
      case 'triangle_eq': {
        const ht = (a * s3) / 2;
        geometry = buildFlatPolygonGeometry(THREE, [[-a / 2, ht / 3], [a / 2, ht / 3], [0, (-2 * ht) / 3]]);
        break;
      }
      case 'triangle_right':
        geometry = buildFlatPolygonGeometry(THREE, [[-a / 2, h / 2], [a / 2, h / 2], [-a / 2, -h / 2]]);
        break;
      case 'triangle_iso':
        geometry = buildFlatPolygonGeometry(THREE, [[-a / 2, h / 3], [a / 2, h / 3], [0, (-2 * h) / 3]]);
        break;
      case 'square':
        geometry = buildFlatPolygonGeometry(THREE, [[-a / 2, a / 2], [a / 2, a / 2], [a / 2, -a / 2], [-a / 2, -a / 2]]);
        break;
      case 'rectangle':
        geometry = buildFlatPolygonGeometry(THREE, [[-a / 2, h / 2], [a / 2, h / 2], [a / 2, -h / 2], [-a / 2, -h / 2]]);
        break;
      case 'rhombus':
        geometry = buildFlatPolygonGeometry(THREE, [[a / 2, 0], [0, -a2 / 2], [-a / 2, 0], [0, a2 / 2]]);
        break;
      case 'trapezoid':
        geometry = buildFlatPolygonGeometry(THREE, [[-a / 2, h / 2], [a / 2, h / 2], [a2 / 2, -h / 2], [-a2 / 2, -h / 2]]);
        break;
      case 'pentagon':
      case 'hexagon': {
        const sides = type === 'pentagon' ? 5 : 6;
        const Rb = a / (2 * Math.sin(PI / sides));
        const rot = type === 'pentagon' ? -PI / 2 : 0;
        const pts = [];
        for (let i = 0; i < sides; i++) {
          const ang = (2 * PI * i) / sides + rot;
          pts.push([Rb * Math.cos(ang), Rb * Math.sin(ang)]);
        }
        geometry = buildFlatPolygonGeometry(THREE, pts);
        break;
      }
      case 'circle':
        geometry = new THREE.CircleGeometry(r, 64);
        geometry.rotateX(-PI / 2);
        geometry.translate(0, 0.015, 0);
        break;
      case 'circular_sector': {
        const deg = Math.max(10, Math.min(350, Number.isFinite(p.angle) ? p.angle : 90));
        const rad = (deg * PI) / 180;
        geometry = new THREE.CircleGeometry(r, Math.max(18, Math.round(deg / 4)), 0, rad);
        geometry.rotateX(-PI / 2);
        geometry.translate(0, 0.015, 0);
        break;
      }
      default:
        geometry = new THREE.BoxGeometry(2, 2, 2);
        geometry.translate(0, 1, 0);
    }

    geometry.computeBoundingBox();
    return { geometry, isCurved, sphereMeta, guideMeta };
  }


  function computeSolidAnchors(THREE, type, p, geometry, isCurved, baseY = 0) {
    const anchors = [];
    const seen = new Set();
    const add = (x, y, z, label, prio = 2) => {
      const k = `${Math.round(x * 50)},${Math.round((y + baseY) * 50)},${Math.round(z * 50)}`;
      if (seen.has(k)) return;
      seen.add(k);
      anchors.push({ pos: [x, y + baseY, z], label, prio });
    };

    geometry.computeBoundingBox();
    const bb = geometry.boundingBox;
    const cx = (bb.min.x + bb.max.x) / 2;
    const cy = (bb.min.y + bb.max.y) / 2;
            const cz = (bb.min.z + bb.max.z) / 2;
    add(cx, cy, cz, 'Centro', 0);

    if (XY_PLANE_TYPES.has(type)) {
      const spec = buildXYPlanarSpec(type, p, st.formulaRawParams);
      for (const v of spec.vertices) add(v[0], v[1], v[2], 'Vértice', 1);
      for (const [p1, p2] of spec.edges) {
        for (const [f, lbl] of [[0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4']]) {
          add(p1[0] + (p2[0] - p1[0]) * f, p1[1] + (p2[1] - p1[1]) * f, 0, lbl, 2);
        }
      }
      if (spec.circleFill) {
        const { cx: ccx, cy: ccy, r: cr } = spec.circleFill;
        add(ccx, ccy, 0, 'Centro', 0);
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI) / 2;
          add(ccx + Math.cos(ang) * cr, ccy + Math.sin(ang) * cr, 0, 'Vértice', 1);
        }
      }
      return { anchors, center: [cx, cy + baseY, cz] };
    }

    if (type === 'circle' || type === 'circular_sector') {

      const y = 0.015;
      const rad = type === 'circle' ? Math.PI * 2 : (Math.max(10, Math.min(350, p.angle || 90)) * Math.PI) / 180;
      add(0, y, 0, type === 'circle' ? 'Centro' : 'Vértice', 0);
      const angles = type === 'circle' ? [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2] : [0, rad / 2, rad];
      for (const ang of angles) {
        const ex = Math.cos(ang) * p.r;
        const ez = -Math.sin(ang) * p.r;
        add(ex, y, ez, 'Vértice', 1);
        for (const [f, lbl] of [[0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4']]) {
          add(ex * f, y, ez * f, lbl, 2);
        }
      }
      return { anchors, center: [cx, cy + baseY, cz] };
    }

    if (isCurved) {
      const { a, a2, r, r2, h, hCap } = p;
      if (type === 'hemisphere') {
        add(0, r, 0, 'Vértice', 1);
        add(0, 0, 0, 'Centro cara', 1);
        for (const [f, lbl] of [[0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4']]) add(0, r * f, 0, lbl, 2);
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI) / 2;
          add(Math.cos(ang) * r, 0, Math.sin(ang) * r, 'Vértice', 1);
        }
        return { anchors, center: [cx, cy + baseY, cz] };
      }
      if (type === 'ellipsoid') {
        const rx = Math.max(0.2, a), ry = Math.max(0.2, a2), rz = Math.max(0.2, p.c || 1);
        add(rx, ry, 0, 'Vértice', 1); add(-rx, ry, 0, 'Vértice', 1);
        add(0, 2 * ry, 0, 'Vértice', 1); add(0, 0, 0, 'Vértice', 1);
        add(0, ry, rz, 'Vértice', 1); add(0, ry, -rz, 'Vértice', 1);
        for (const [f, lbl] of [[0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4']]) add(0, 2 * ry * f, 0, lbl, 2);
        return { anchors, center: [cx, cy + baseY, cz] };
      }
      if (type === 'torus') {
        const R = Math.max(0.5, r), rt = Math.max(0.15, Math.min(r2, R - 0.15));
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI) / 2;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          add(ca * (R + rt), rt, sa * (R + rt), 'Vértice', 1);
          add(ca * (R - rt), rt, sa * (R - rt), 'Vértice', 1);
          add(ca * R, 2 * rt, sa * R, '1/2', 2);
        }
        return { anchors, center: [cx, cy + baseY, cz] };
      }
      if (type === 'sphere' || type === 'spherical_cap') {

        const topY = 2 * r;
        const botY = type === 'spherical_cap' ? Math.max(0, 2 * r - Math.min(2 * r - 0.1, Math.max(0.2, hCap))) : 0;
        add(0, topY, 0, 'Vértice', 1);
        add(0, botY, 0, type === 'spherical_cap' ? 'Centro cara' : 'Vértice', 1);
        for (const [f, lbl] of [[0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4']]) {
          add(0, botY + (topY - botY) * f, 0, lbl, 2);
        }
        const eqR = type === 'spherical_cap' ? Math.sqrt(Math.max(0, (topY - botY) * (2 * r - (topY - botY)))) : r;
        const eqY = type === 'spherical_cap' ? botY : r;
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI) / 2;
          add(Math.cos(ang) * eqR, eqY, Math.sin(ang) * eqR, 'Vértice', 1);
        }
      } else {
        const rTop = type === 'cone' ? 0 : type === 'cone_frustum' ? r2 : r;
        add(0, 0, 0, 'Centro cara', 1);
        add(0, h, 0, type === 'cone' ? 'Vértice' : 'Centro cara', 1);
        for (const [f, lbl] of [[0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4']]) {
          add(0, h * f, 0, lbl, 2);
        }
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI) / 2;
          const bx = Math.cos(ang) * r, bz = Math.sin(ang) * r;
          const tx = Math.cos(ang) * rTop, tz = Math.sin(ang) * rTop;
          add(bx, 0, bz, 'Vértice', 1);
          if (rTop > 0.01) add(tx, h, tz, 'Vértice', 1);
          for (const [f, lbl] of [[0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4']]) {
            add(bx * f, 0, bz * f, lbl, 2);
            add(bx + (tx - bx) * f, h * f, bz + (tz - bz) * f, lbl, 2);
          }
        }
      }
      return { anchors, center: [cx, cy + baseY, cz] };
    }

    const eGeo = new THREE.EdgesGeometry(geometry, 14);
    const ePos = eGeo.attributes.position;
    for (let i = 0; i < ePos.count; i += 2) {
      const ax = ePos.getX(i), ay = ePos.getY(i), az = ePos.getZ(i);
      const bx = ePos.getX(i + 1), by = ePos.getY(i + 1), bz = ePos.getZ(i + 1);
      add(ax, ay, az, 'Vértice', 1);
      add(bx, by, bz, 'Vértice', 1);
      for (const [f, lbl] of [[0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4']]) {
        add(ax + (bx - ax) * f, ay + (by - ay) * f, az + (bz - az) * f, lbl, 2);
      }
    }
    eGeo.dispose();

    const nonIdx = geometry.index ? geometry.toNonIndexed() : geometry;
    const pAttr = nonIdx.attributes.position;
    const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
    const n = new THREE.Vector3(), tmp = new THREE.Vector3();
    const faceGroups = new Map();

    for (let i = 0; i < pAttr.count; i += 3) {
      v0.fromBufferAttribute(pAttr, i);
      v1.fromBufferAttribute(pAttr, i + 1);
      v2.fromBufferAttribute(pAttr, i + 2);
      n.subVectors(v1, v0).cross(tmp.subVectors(v2, v0));
      const area2 = n.length();
      if (area2 < 1e-6) continue;
      n.divideScalar(area2);
      const d = n.dot(v0);
      const key = `${Math.round(n.x * 20)},${Math.round(n.y * 20)},${Math.round(n.z * 20)},${Math.round(d * 20)}`;
      if (!faceGroups.has(key)) faceGroups.set(key, { sx: 0, sy: 0, sz: 0, w: 0 });
      const fg = faceGroups.get(key);
      fg.sx += ((v0.x + v1.x + v2.x) / 3) * area2;
      fg.sy += ((v0.y + v1.y + v2.y) / 3) * area2;
      fg.sz += ((v0.z + v1.z + v2.z) / 3) * area2;
      fg.w += area2;
    }
    if (geometry.index) nonIdx.dispose();
    for (const fg of faceGroups.values()) {
      if (fg.w > 1e-6) add(fg.sx / fg.w, fg.sy / fg.w, fg.sz / fg.w, 'Centro cara', 1);
    }

    return { anchors, center: [cx, cy + baseY, cz] };
  }

  function createSphereGuideRings(THREE, radius, centerY, colorHex, opacity) {
    const group = new THREE.Group();
    const makeRing = (rx, ry) => {
      const pts = Array.from({ length: 65 }, (_, i) => {
        const t = (i / 64) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(t) * radius, 0, Math.sin(t) * radius);
      });
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity })
      );
      line.rotation.set(rx, ry, 0);
      line.userData.isEdgeLine = true;
      return line;
    };
        group.add(makeRing(0, 0), makeRing(Math.PI / 2, 0), makeRing(Math.PI / 2, Math.PI / 2));
    group.position.y = centerY;
    return group;
  }

  function createCustomGuideRings(THREE, meta, colorHex, opacity) {
    const group = new THREE.Group();
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity });
    const addPts = (pts) => {
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
      line.userData.isEdgeLine = true;
      group.add(line);
    };

    if (meta.kind === 'hemisphere') {
      const r = meta.radius + 0.004;
      addPts(Array.from({ length: 65 }, (_, i) => {
        const t = (i / 64) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(t) * r, 0.004, Math.sin(t) * r);
      }));
      addPts(Array.from({ length: 33 }, (_, i) => {
        const t = (i / 32) * Math.PI;
        return new THREE.Vector3(Math.cos(t) * r, Math.sin(t) * r, 0);
      }));
      addPts(Array.from({ length: 33 }, (_, i) => {
        const t = (i / 32) * Math.PI;
        return new THREE.Vector3(0, Math.sin(t) * r, Math.cos(t) * r);
      }));
    } else if (meta.kind === 'ellipsoid') {
      const { rx, ry, rz } = meta;
      addPts(Array.from({ length: 65 }, (_, i) => {
        const t = (i / 64) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(t) * (rx + 0.004), ry, Math.sin(t) * (rz + 0.004));
      }));
      addPts(Array.from({ length: 65 }, (_, i) => {
        const t = (i / 64) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(t) * (rx + 0.004), ry + Math.sin(t) * (ry + 0.004), 0);
      }));
      addPts(Array.from({ length: 65 }, (_, i) => {
        const t = (i / 64) * Math.PI * 2;
        return new THREE.Vector3(0, ry + Math.sin(t) * (ry + 0.004), Math.cos(t) * (rz + 0.004));
      }));
    } else if (meta.kind === 'torus') {
      const { R, rt } = meta;
      for (const [rad, y] of [[R + rt + 0.004, rt], [Math.max(0.05, R - rt - 0.004), rt], [R, 2 * rt + 0.004], [R, 0.004]]) {
        addPts(Array.from({ length: 65 }, (_, i) => {
          const t = (i / 64) * Math.PI * 2;
          return new THREE.Vector3(Math.cos(t) * rad, y, Math.sin(t) * rad);
        }));
      }
      for (let k = 0; k < 4; k++) {
        const phi = (k * Math.PI) / 2;
        const cp = Math.cos(phi), sp = Math.sin(phi);
        addPts(Array.from({ length: 37 }, (_, i) => {
          const t = (i / 36) * Math.PI * 2;
          const rr = R + (rt + 0.004) * Math.cos(t);
          return new THREE.Vector3(cp * rr, rt + (rt + 0.004) * Math.sin(t), sp * rr);
        }));
      }
    }
    return group;
  }

    function createGlowingRod(THREE, p1, p2, colorHex = 0xf59e0b, thickness = 0.042) {

    const group = new THREE.Group();
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    if (len < 0.001) return group;
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(thickness, thickness, len, 12), mat);
    rod.position.copy(p1).add(p2).multiplyScalar(0.5);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    rod.renderOrder = 10;
    rod.userData.skipVecMesh = true;
    const dotGeo = new THREE.SphereGeometry(thickness * 2.1, 12, 12);
    const d1 = new THREE.Mesh(dotGeo, mat); d1.position.copy(p1); d1.renderOrder = 11; d1.userData.skipVecMesh = true;
    const d2 = new THREE.Mesh(dotGeo, mat); d2.position.copy(p2); d2.renderOrder = 11; d2.userData.skipVecMesh = true;
    group.userData.vecRod = { p1: p1.clone(), p2: p2.clone(), color: colorHex };
    group.add(rod, d1, d2);
    return group;
  }


  function createGlowingArc(THREE, radius, arcAngle, y, colorHex = 0xf59e0b, thickness = 0.036, showEnds = false) {
    const group = new THREE.Group();
    if (radius <= 0.01 || arcAngle <= 0.001) return group;
    const segs = Math.max(16, Math.round((arcAngle / (Math.PI * 2)) * 64));
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    const arcGeo = new THREE.TorusGeometry(radius, thickness, 10, segs, arcAngle);
    arcGeo.rotateX(-Math.PI / 2);
    const arcMesh = new THREE.Mesh(arcGeo, mat);
    arcMesh.position.y = y;
    arcMesh.renderOrder = 10;
    group.add(arcMesh);
    if (showEnds && arcAngle < Math.PI * 1.999) {
      const dotGeo = new THREE.SphereGeometry(thickness * 2.1, 12, 12);
      const d1 = new THREE.Mesh(dotGeo, mat);
      d1.position.set(radius, y, 0);
      d1.renderOrder = 11;
      const d2 = new THREE.Mesh(dotGeo, mat);
      d2.position.set(radius * Math.cos(arcAngle), y, -radius * Math.sin(arcAngle));
      d2.renderOrder = 11;
      group.add(d1, d2);
    }
    return group;
  }

  function createHighlightOverlay(THREE, type, p, feature, geometry) {
    const group = new THREE.Group();
    if (!feature) return group;
    if (type === 'prism_tri') return createHighlightOverlay(THREE, 'prism', { ...p, n: 3, tilt: 0 }, feature, geometry);
    if (type === 'prism_hex') return createHighlightOverlay(THREE, 'prism', { ...p, n: 6, tilt: 0 }, feature, geometry);
    if (type === 'pyramid_tri') return createHighlightOverlay(THREE, 'pyramid', { ...p, n: 3 }, feature, geometry);
    if (type === 'pyramid_hex') return createHighlightOverlay(THREE, 'pyramid', { ...p, n: 6 }, feature, geometry);

    const { a, a2, r, r2, h, hCap, n, tilt } = p;
    const PI = Math.PI, s2 = Math.SQRT2, s3 = Math.sqrt(3), s5 = Math.sqrt(5), s6 = Math.sqrt(6);
    const bbox = geometry.boundingBox;
    const centerY = bbox ? (bbox.min.y + bbox.max.y) / 2 : 1.5;
    const ACCENT = 0xf59e0b, EMERALD = 0x10b981, ROSE = 0xf43f5e, CYAN = 0x06b6d4;

    if (PLANE_TYPES.has(type)) {
      const y = 0.035;
      const V = (x, z) => new THREE.Vector3(x, y, z);

      if (type === 'triangle_eq') {
        const ht = (a * s3) / 2;
        if (feature === 'height') group.add(createGlowingRod(THREE, V(0, ht / 3), V(0, (-2 * ht) / 3), EMERALD));
        else if (feature === 'r_in') {
          const rIn = (a * s3) / 6;
          group.add(createGlowingArc(THREE, rIn, PI * 2, y, ACCENT, 0.026), createGlowingRod(THREE, V(0, 0), V(0, rIn), ACCENT));
        } else if (feature === 'r_out') {
          const rOut = a / s3;
          group.add(createGlowingArc(THREE, rOut, PI * 2, y, CYAN, 0.026), createGlowingRod(THREE, V(0, 0), V(0, -rOut), CYAN));
        }
      } else if (type === 'triangle_right') {
        if (feature === 'diagonal') group.add(createGlowingRod(THREE, V(a / 2, h / 2), V(-a / 2, -h / 2), ROSE));
        else if (feature === 'base') group.add(createGlowingRod(THREE, V(-a / 2, h / 2), V(a / 2, h / 2), ACCENT));
        else if (feature === 'height') group.add(createGlowingRod(THREE, V(-a / 2, h / 2), V(-a / 2, -h / 2), EMERALD));
      } else if (type === 'triangle_iso') {
        if (feature === 'generatrix') group.add(createGlowingRod(THREE, V(a / 2, h / 3), V(0, (-2 * h) / 3), ACCENT));
        else if (feature === 'height') group.add(createGlowingRod(THREE, V(0, h / 3), V(0, (-2 * h) / 3), EMERALD));
        else if (feature === 'base') group.add(createGlowingRod(THREE, V(-a / 2, h / 3), V(a / 2, h / 3), ACCENT));
      } else if (type === 'square') {
        if (feature === 'diagonal') group.add(createGlowingRod(THREE, V(-a / 2, -a / 2), V(a / 2, a / 2), ROSE));
        else if (feature === 'apothem') group.add(createGlowingRod(THREE, V(0, 0), V(a / 2, 0), ACCENT));
      } else if (type === 'rectangle') {
        if (feature === 'diagonal') group.add(createGlowingRod(THREE, V(-a / 2, -h / 2), V(a / 2, h / 2), ROSE));
        else if (feature === 'base') group.add(createGlowingRod(THREE, V(-a / 2, h / 2), V(a / 2, h / 2), ACCENT));
        else if (feature === 'height') group.add(createGlowingRod(THREE, V(a / 2, h / 2), V(a / 2, -h / 2), EMERALD));
      } else if (type === 'rhombus') {
        if (feature === 'base') group.add(createGlowingRod(THREE, V(a / 2, 0), V(0, -a2 / 2), ACCENT));
        else if (feature === 'diagonal') group.add(createGlowingRod(THREE, V(-a / 2, 0), V(a / 2, 0), ROSE));
        else if (feature === 'height') group.add(createGlowingRod(THREE, V(0, -a2 / 2), V(0, a2 / 2), EMERALD));
      } else if (type === 'trapezoid') {
        if (feature === 'generatrix') group.add(createGlowingRod(THREE, V(a / 2, h / 2), V(a2 / 2, -h / 2), ACCENT));
        else if (feature === 'base') group.add(createGlowingRod(THREE, V(-(a + a2) / 4, 0), V((a + a2) / 4, 0), ACCENT));
        else if (feature === 'height') group.add(createGlowingRod(THREE, V(a2 / 2, -h / 2), V(a2 / 2, h / 2), EMERALD));
      } else if (type === 'pentagon') {
        const rot = -PI / 2;
        const Rb = a / (2 * Math.sin(PI / 5));
        const ap = a / (2 * Math.tan(PI / 5));
        if (feature === 'apothem') {
          const mid = PI / 5 + rot;
          group.add(createGlowingRod(THREE, V(0, 0), V(ap * Math.cos(mid), ap * Math.sin(mid)), ACCENT));
        } else if (feature === 'r_out') {
          group.add(
            createGlowingArc(THREE, Rb, PI * 2, y, CYAN, 0.024),
            createGlowingRod(THREE, V(0, 0), V(Rb * Math.cos(rot), Rb * Math.sin(rot)), CYAN)
          );
        } else if (feature === 'diagonal') {
          const ang2 = (4 * PI) / 5 + rot;
          group.add(createGlowingRod(THREE, V(Rb * Math.cos(rot), Rb * Math.sin(rot)), V(Rb * Math.cos(ang2), Rb * Math.sin(ang2)), ROSE));
        }
      } else if (type === 'hexagon') {
        const ap = (a * s3) / 2;
        if (feature === 'apothem') group.add(createGlowingRod(THREE, V(0, 0), V(ap * Math.cos(PI / 6), ap * Math.sin(PI / 6)), ACCENT));
        else if (feature === 'diagonal') group.add(createGlowingRod(THREE, V(-a, 0), V(a, 0), ROSE));
        else if (feature === 'base') group.add(createGlowingRod(THREE, V(a, 0), V(-a / 2, (a * s3) / 2), ACCENT));
      } else if (type === 'circle') {
        if (feature === 'diagonal') group.add(createGlowingRod(THREE, V(-r, 0), V(r, 0), ROSE));
        else if (feature === 'r_out') group.add(createGlowingArc(THREE, r, PI * 2, y, CYAN, 0.024), createGlowingRod(THREE, V(0, 0), V(r, 0), CYAN));
        else if (feature === 'base') group.add(createGlowingArc(THREE, r, PI * 2, y, ACCENT, 0.04));
      } else if (type === 'circular_sector') {
        const deg = Math.max(10, Math.min(350, Number.isFinite(p.angle) ? p.angle : 90));
        const rad = (deg * PI) / 180;
        const ex = r * Math.cos(rad);
        const ez = -r * Math.sin(rad);
        if (feature === 'base') group.add(createGlowingArc(THREE, r, rad, y, ACCENT, 0.042, true));
        else if (feature === 'r_out') {
          group.add(
            createGlowingRod(THREE, V(0, 0), V(r, 0), CYAN),
            createGlowingRod(THREE, V(0, 0), V(ex, ez), CYAN, 0.028)
          );
        } else if (feature === 'diagonal') {
          group.add(createGlowingRod(THREE, V(r, 0), V(ex, ez), ROSE));
        }
      }
      return group;
    }

    if (feature === 'height') {
      if (type === 'tetrahedron') group.add(createGlowingRod(THREE, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, (a * s6) / 3, 0), EMERALD));
      else if (type === 'ellipsoid') {
        const ry = Math.max(0.2, a2);
        group.add(createGlowingRod(THREE, new THREE.Vector3(0, ry, 0), new THREE.Vector3(0, 2 * ry, 0), EMERALD));
      }

      else if (type === 'cube') group.add(createGlowingRod(THREE, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, a, 0), EMERALD));
      else if (type === 'octahedron') group.add(createGlowingRod(THREE, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, a * s2, 0), EMERALD));
      else if (type === 'prism') {
        const dx = h * Math.tan((tilt * PI) / 180);
        group.add(createGlowingRod(THREE, new THREE.Vector3(dx, 0, 0), new THREE.Vector3(dx, h, 0), EMERALD));
      } else if (type === 'spherical_cap') {
        const hc = Math.min(2 * r - 0.1, Math.max(0.2, hCap));
        group.add(createGlowingRod(THREE, new THREE.Vector3(0, 2 * r - hc, 0), new THREE.Vector3(0, 2 * r, 0), EMERALD));
      } else {
        group.add(createGlowingRod(THREE, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, bbox ? bbox.max.y : h, 0), EMERALD));
      }
    }

        if (feature === 'diagonal') {
      if (type === 'cube') group.add(createGlowingRod(THREE, new THREE.Vector3(-a / 2, 0, -a / 2), new THREE.Vector3(a / 2, a, a / 2), ROSE));
      else if (type === 'octahedron') group.add(createGlowingRod(THREE, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, a * s2, 0), ROSE));
      else if (type === 'cylinder') group.add(createGlowingRod(THREE, new THREE.Vector3(-r, 0, 0), new THREE.Vector3(r, h, 0), ROSE));
      else if (type === 'sphere' || type === 'spherical_cap') group.add(createGlowingRod(THREE, new THREE.Vector3(-r, r, 0), new THREE.Vector3(r, r, 0), ROSE));
      else if (type === 'hemisphere') group.add(createGlowingRod(THREE, new THREE.Vector3(-r, 0.02, 0), new THREE.Vector3(r, 0.02, 0), ROSE));
      else if (type === 'ellipsoid') {
        const ry = Math.max(0.2, a2);
        const rz = Math.max(0.2, p.c || 1);
        group.add(createGlowingRod(THREE, new THREE.Vector3(0, ry, 0), new THREE.Vector3(0, ry, rz), ROSE));
      } else if (type === 'torus') {
        const R = Math.max(0.5, r);
        const rt = Math.max(0.15, Math.min(r2, R - 0.15));
        group.add(createGlowingRod(THREE, new THREE.Vector3(-(R + rt), rt, 0), new THREE.Vector3(R + rt, rt, 0), ROSE));
      } else if (bbox) group.add(createGlowingRod(THREE, new THREE.Vector3(bbox.min.x, bbox.min.y, bbox.min.z), new THREE.Vector3(bbox.max.x, bbox.max.y, bbox.max.z), ROSE));
    }

    if (feature === 'apothem') {
      if (type === 'tetrahedron') {
        group.add(createGlowingRod(THREE, new THREE.Vector3(0, (a * s6) / 3, 0), new THREE.Vector3(-a / (2 * s3), 0, 0), ACCENT));
      } else if (type === 'pyramid') {
        const sides = Math.max(3, Math.round(n));
        const apB = a / (2 * Math.tan(PI / sides));
        const mid = PI / sides + (sides === 4 ? PI / 4 : 0);
        group.add(createGlowingRod(THREE, new THREE.Vector3(0, h, 0), new THREE.Vector3(apB * Math.cos(mid), 0, apB * Math.sin(mid)), ACCENT));
      } else if (type === 'pyramid_frustum') {
        const sides = n === 6 ? 6 : 4;
        const ap1 = a / (2 * Math.tan(PI / sides));
        const ap2 = a2 / (2 * Math.tan(PI / sides));
        const mid = PI / sides + (sides === 4 ? PI / 4 : 0);
        group.add(createGlowingRod(THREE, new THREE.Vector3(ap1 * Math.cos(mid), 0, ap1 * Math.sin(mid)), new THREE.Vector3(ap2 * Math.cos(mid), h, ap2 * Math.sin(mid)), ACCENT));
      } else if (type === 'bipyramid') {
        const sides = Math.max(3, Math.round(n));
        const apB = a / (2 * Math.tan(PI / sides));
        const mid = PI / sides + (sides === 4 ? PI / 4 : 0);
        group.add(createGlowingRod(THREE, new THREE.Vector3(0, h, 0), new THREE.Vector3(apB * Math.cos(mid), h / 2, apB * Math.sin(mid)), ACCENT));
      }
    }

    if (feature === 'generatrix') {
      if (type === 'cone') group.add(createGlowingRod(THREE, new THREE.Vector3(r, 0, 0), new THREE.Vector3(0, h, 0), ACCENT));
      else if (type === 'cylinder') group.add(createGlowingRod(THREE, new THREE.Vector3(r, 0, 0), new THREE.Vector3(r, h, 0), ACCENT));
      else if (type === 'cone_frustum') group.add(createGlowingRod(THREE, new THREE.Vector3(r, 0, 0), new THREE.Vector3(r2, h, 0), ACCENT));
      else if (type === 'pyramid') {
        const sides = Math.max(3, Math.round(n));
        const Rb = a / (2 * Math.sin(PI / sides));
        const rot = sides === 4 ? PI / 4 : 0;
        group.add(createGlowingRod(THREE, new THREE.Vector3(Rb * Math.cos(rot), 0, Rb * Math.sin(rot)), new THREE.Vector3(0, h, 0), ACCENT));
      } else if (type === 'antiprism') {
        const sides = Math.max(3, Math.round(n));
        const Rb = a / (2 * Math.sin(PI / sides));
        group.add(createGlowingRod(THREE, new THREE.Vector3(Rb, 0, 0), new THREE.Vector3(Rb * Math.cos(PI / sides), h, Rb * Math.sin(PI / sides)), ACCENT));
      } else if (type === 'bipyramid') {
        const sides = Math.max(3, Math.round(n));
        const Rb = a / (2 * Math.sin(PI / sides));
        const rot = sides === 4 ? PI / 4 : 0;
        group.add(createGlowingRod(THREE, new THREE.Vector3(Rb * Math.cos(rot), h / 2, Rb * Math.sin(rot)), new THREE.Vector3(0, h, 0), ACCENT));
      }
    }

    if (feature === 'r_in') {
      if (type === 'torus') {
        const R = Math.max(0.5, r);
        const rt = Math.max(0.15, Math.min(r2, R - 0.15));
        const tubeRing = new THREE.Mesh(
          new THREE.TorusGeometry(rt, 0.028, 10, 32),
          new THREE.MeshBasicMaterial({ color: ACCENT })
        );
        tubeRing.position.set(R, rt, 0);
        tubeRing.renderOrder = 10;
        group.add(
          tubeRing,
          createGlowingRod(THREE, new THREE.Vector3(R, rt, 0), new THREE.Vector3(R + rt, rt, 0), ACCENT)
        );
      } else {
        let rIn = 0, cy = centerY;
        if (type === 'cube') { rIn = a / 2; cy = a / 2; }
        else if (type === 'tetrahedron') { rIn = (a * s6) / 12; cy = rIn; }
        else if (type === 'octahedron') { rIn = (a * s6) / 6; cy = a / s2; }
        else if (type === 'dodecahedron') rIn = (a * Math.sqrt(250 + 110 * s5)) / 20;
        else if (type === 'icosahedron') rIn = (a * s3 * (3 + s5)) / 12;
        else if (type === 'cone') { rIn = (r * h) / (r + Math.hypot(r, h)); cy = rIn; }
        if (rIn > 0) {
          const sph = new THREE.Mesh(
            new THREE.SphereGeometry(rIn, 28, 20),
            new THREE.MeshPhysicalMaterial({ color: ACCENT, transparent: true, opacity: 0.28, roughness: 0.2, depthWrite: false })
          );
          sph.position.y = cy;
          sph.userData.hideOnCleanCapture = true;
          group.add(
            sph,
            createSphereGuideRings(THREE, rIn + 0.004, cy, ACCENT, 0.85),
            createGlowingRod(THREE, new THREE.Vector3(0, cy, 0), new THREE.Vector3(rIn, cy, 0), ACCENT)
          );
        }
      }
    }

    if (feature === 'r_out') {
      if (type === 'hemisphere') {
        group.add(
          createGlowingArc(THREE, r, PI * 2, 0.02, CYAN, 0.026),
          createGlowingRod(THREE, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, r, 0), CYAN)
        );
      } else if (type === 'torus') {
        const R = Math.max(0.5, r);
        const rt = Math.max(0.15, Math.min(r2, R - 0.15));
        group.add(
          createGlowingArc(THREE, R, PI * 2, rt, CYAN, 0.032),
          createGlowingRod(THREE, new THREE.Vector3(0, rt, 0), new THREE.Vector3(R, rt, 0), CYAN)
        );
      } else {
        let rOut = r, cy = centerY;
        if (type === 'cube') { rOut = (a * s3) / 2; cy = a / 2; }
        else if (type === 'tetrahedron') { rOut = (a * s6) / 4; cy = (a * s6) / 12; }
        else if (type === 'octahedron') { rOut = a / s2; cy = rOut; }
        else if (type === 'dodecahedron') rOut = (a * s3 * (1 + s5)) / 4;
        else if (type === 'icosahedron') rOut = (a * Math.sqrt(10 + 2 * s5)) / 4;
        else if (type === 'sphere' || type === 'spherical_cap') { rOut = r; cy = r; }
        if (rOut > 0) {
          group.add(
            createSphereGuideRings(THREE, rOut, cy, CYAN, 0.72),
            createGlowingRod(THREE, new THREE.Vector3(0, cy, 0), new THREE.Vector3(rOut, cy, 0), CYAN)
          );
        }
      }
    }

    if (feature === 'lateral' || feature === 'total' || feature === 'volume') {
      const m = new THREE.Mesh(
        geometry.clone(),
        new THREE.MeshBasicMaterial({
          color: feature === 'volume' ? EMERALD : ACCENT,
          transparent: true,
          opacity: feature === 'volume' ? 0.34 : 0.24,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      m.scale.setScalar(feature === 'volume' ? 0.96 : 1.012);
      m.renderOrder = 6;
      m.userData.hideOnCleanCapture = true;
      group.add(m);
    }

    if (feature === 'base') {
      if (type === 'cylinder' || type === 'cone' || type === 'cone_frustum' || type === 'hemisphere') {
        const disc = new THREE.Mesh(
          new THREE.CircleGeometry(r, 48).rotateX(-PI / 2),
          new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
        );
        disc.position.y = 0.012;
        disc.userData.hideOnCleanCapture = true;
        group.add(
          disc,
          createGlowingArc(THREE, r, PI * 2, 0.02, ACCENT, 0.03),
          createGlowingRod(THREE, new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(r, 0.02, 0), ACCENT)
        );
      } else if (type === 'ellipsoid') {
        const rx = Math.max(0.2, a);
        const ry = Math.max(0.2, a2);
        group.add(createGlowingRod(THREE, new THREE.Vector3(0, ry, 0), new THREE.Vector3(rx, ry, 0), ACCENT));
      } else if (type === 'antiprism') {
        const sides = Math.max(3, Math.round(n));
        const Rb = a / (2 * Math.sin(PI / sides));
        const pts2d = Array.from({ length: sides }, (_, i) => {
          const ang = (2 * PI * i) / sides;
          return [Rb * Math.cos(ang), Rb * Math.sin(ang)];
        });
        const baseMesh = new THREE.Mesh(
          buildFlatPolygonGeometry(THREE, pts2d, 0.014),
          new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false })
        );
        baseMesh.userData.hideOnCleanCapture = true;
        group.add(baseMesh);
        for (let i = 0; i < sides; i++) {
          const [x1, z1] = pts2d[i];
          const [x2, z2] = pts2d[(i + 1) % sides];
          group.add(createGlowingRod(THREE, new THREE.Vector3(x1, 0.02, z1), new THREE.Vector3(x2, 0.02, z2), ACCENT, 0.026));
        }
      } else if (type === 'cube') {
        group.add(createGlowingRod(THREE, new THREE.Vector3(-a / 2, 0.02, -a / 2), new THREE.Vector3(a / 2, 0.02, a / 2), ACCENT));
      } else if (bbox) {
        const ringGeo = new THREE.RingGeometry(0.05, Math.max(bbox.max.x, bbox.max.z), 32);
        ringGeo.rotateX(-PI / 2);
        const disc = new THREE.Mesh(

          ringGeo,
          new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
        );
        disc.position.y = 0.01;
        disc.userData.hideOnCleanCapture = true;
        group.add(disc);
      }
    }

    return group;
  }

  function disposeObject3D(obj) {
    if (!obj) return;
    const disposedGeos = new Set();
    const disposedMats = new Set();
    const disposedTexs = new Set();
    const disposeGeo = (g) => {
      if (g && typeof g.dispose === 'function' && !disposedGeos.has(g)) {
        disposedGeos.add(g);
        g.dispose();
      }
    };
    const disposeMat = (m) => {
      if (!m || disposedMats.has(m)) return;
      disposedMats.add(m);
      for (const texKey of [
        'map', 'alphaMap', 'aoMap', 'bumpMap', 'emissiveMap',
        'envMap', 'lightMap', 'metalnessMap', 'normalMap', 'roughnessMap',
      ]) {
        const tex = m[texKey];
        if (tex && typeof tex.dispose === 'function' && !disposedTexs.has(tex)) {
          disposedTexs.add(tex);
          tex.dispose();
        }
      }
      if (typeof m.dispose === 'function') m.dispose();
    };
    obj.traverse((child) => {
      if (child.userData && child.userData.edgesGeo) disposeGeo(child.userData.edgesGeo);
      if (child.geometry) disposeGeo(child.geometry);
      if (child.material) {
        (Array.isArray(child.material) ? child.material : [child.material]).forEach(disposeMat);
      }
    });
  }

  /* ==================== ESTADO DEL MOTOR 3D ==================== */

  const st = {
    solidType: 'cube',
    params: { ...DEFAULT_PARAMS },
    inscribedMode: false,
    inscribedPresetId: 'sphere_in_cube',
    innerScale: 1,
    innerOffsetY: 0,
    renderMode: 'xray', // 'xray' | 'solid' | 'wireframe'
    outerOpacity: 0.28,
    innerOpacity: 0.55,
    showAxes: true,
    showGrid: true,
    highlightFeature: null,
    geoElements: [],
    draftPoints: [],
    showSizes: false,
    sizeFilters: {
      srcFormula: true,   // Variables de la fórmula / figura base
      srcBuilder: true,   // Mis trazos del Constructor 3D (P, d, A, V)
      typeAngles: true,   // Ángulos (°, α, θ, x, y) + arcos y cuadraditos 90°
      typeMeasures: true, // Lados, radios, alturas, proyecciones (a, b, m, n, r, h)
      typeAreaVol: true,  // Resúmenes y etiquetas de áreas/volúmenes (A, A_T, V, P, S₁, S₂)
      typeVertices: true, // Letras de vértices, centros y nombres de planos/rectas (A, B, O, P, L₁)
    },
      interiorMode: false,
    builderTool: null, // 'point' | 'segment' | 'polygon' | 'volume' | 'angle' | 'perp' | null
    builderVolShape: 'cube',
    builderVolSize: 1.2,
    selectedGeoVolId: null,
    builderDashed: false,
    hideBaseSolid: false,
        propInput: '1/2',

    openMenu: null, // 'catalog' | 'builder' | 'dims' | 'view' | 'inscribed' | 'metrics' | 'sizes' | null

    colorSeq: 0,
    lastDimsKey: '',
        moveVertexMode: false,
    moveAxis: 'free', // 'free' | 'x' | 'y' | 'z'
    moveVertexSnap: true,
    formulaTitle: null,
    formulaLabels: null,
    formulaRawParams: null,
    formulaBannerDismissed: true,
    formulaTex: null,
    formulaCat: null,
    formulaExplanation: null,
    formulaProof: null,
    formulaTips: null,
    formulaCardDismissed: true,
    formulaCardMinimized: false,
    formulaSceneMode: null,
    symbolicMode: false,
    insightOpen: { proof: false, check: false, expanded: false },
  };


  const MIN_MAX_ORBIT_RADIUS = 120;
  const MIN_CAMERA_FAR = 800;
  let currentXYSpec = null;
  let maxOrbitRadius = MIN_MAX_ORBIT_RADIUS;
  let formulaBannerEl = null;
  let formulaCardEl = null;
  let formulaCardPos = null;
  let currentAngleLabels = [];
  let formulaSceneHidesBase = false;
  let formulaSceneIsPlanar = false;
  let formulaExtraLabels = [];
  let formulaExtraAngles = [];
  let formulaLastPayload = null;
  let currentFormulaIntent = null;


  // Referencias Three.js

  let THREE = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let solidsGroup = null;
  let formulaExtrasGroup = null;
  let helpersGroup = null;
  let geoGroup = null;
  let handlesGroup = null;
  let anglesGroup = null;

  let snapMesh = null;
  let solidAnchors = [];
  let solidCenter = [0, 1.5, 0];
  let snapPoints = [];
  let projectedLabelItems = [];
  let activeHandles = [];
  let vertexDrag = null;
  let moveBarEl = null;
  let hoverHandleId = null;


    const orbit = {
    enabled: true,
    maxDistance: MIN_MAX_ORBIT_RADIUS,
    target: { x: 0, y: 1.5, z: 0 },
    desiredTarget: { x: 0, y: 1.5, z: 0 },
    spherical: { radius: 8.6, theta: Math.PI / 4, phi: Math.PI / 3 },
    desiredSpherical: { radius: 8.6, theta: Math.PI / 4, phi: Math.PI / 3 },
    pointers: new Map(),
    downOrigin: null,
    movedDist: 0,
    lastDist: null,
    lastMid: null,
    mode: null,
  };
  const controls = orbit;

  function syncCameraBounds(targetOrbitRadius = 0, targetNear = null) {
    maxOrbitRadius = Math.max(MIN_MAX_ORBIT_RADIUS, targetOrbitRadius);
    orbit.maxDistance = maxOrbitRadius;
    if (!camera) return;
    const nextFar = Math.max(MIN_CAMERA_FAR, maxOrbitRadius * 6);
    const nextNear = targetNear !== null ? targetNear : camera.near;
    if ((targetNear !== null && Math.abs(camera.near - nextNear) > 0.01) || camera.far < nextFar) {
      camera.near = nextNear;
      camera.far = nextFar;
      camera.updateProjectionMatrix();
    }
  }


  const dom = {};

  function getInscribedConfig() {
    return resolveInscribedConfig(st.inscribedPresetId, st.params, st.innerScale, st.innerOffsetY);
  }

  function getEffectiveType() {
    return st.inscribedMode ? getInscribedConfig().preset.outerType : st.solidType;
  }

  function shouldShowLabel(source, kind) {
    const f = st.sizeFilters;
    if (!f) return true;
    if (source === 'formula' && !f.srcFormula) return false;
    if (source === 'builder' && !f.srcBuilder) return false;
    if (kind === 'angle' && !f.typeAngles) return false;
    if (kind === 'measure' && !f.typeMeasures) return false;
    if (kind === 'areavol' && !f.typeAreaVol) return false;
    if (kind === 'vertex' && !f.typeVertices) return false;
    return true;
  }

  function inferFormulaLabelKind(rawText) {
    const t = String(rawText || '').trim();
    if (!t) return 'measure';
    if (
      /u[²³]/.test(t) ||
      /^(?:S[₁₂△]|S\s*=\s*½|A[₁₂ₜ△_]|V[₁₂_]|(?:A|V)\s*=|(?:Huso|Cuña)\b|A[₁₂]\/A[₁₂]|V[₁₂]\/V[₁₂])/.test(t)
    ) {
      return 'areavol';
    }
    if (
      /^[A-Z](?:['′]|[₁₂₃₄₅₆₇₈₉])?$/.test(t) ||
      /^[A-Z](?:['′]|[₁₂₃₄₅₆₇₈₉])?\s*\([^)]+\)$/.test(t) ||
      /^(?:Plano|Eje|Arista|Mediatriz|Tangente|SR|Cara|Vértice)\b/.test(t) ||
      /^L[₁₂₃]\s*[∥⊥]/.test(t) ||
      /^[A-Z]{2}\s*⊥/.test(t) ||
      /^O[A-C]$/.test(t)
    ) {
      return 'vertex';
    }
    if (/^(?:A(?:[=\sₜ₁₂△_]|$)|V(?:[=\s₁₂_]|$)|S[₁₂△]|S\s*=)/.test(t)) {
      return t.includes('°') ? 'angle' : 'areavol';
    }

    if (/[°∠]/.test(t)) return 'angle';
    return 'measure';
  }


  /* ==================== ESCENA, LUCES Y RENDERIZADO THREE.JS ==================== */

  function updateSceneBackground() {
    if (!THREE || !scene) return;
    scene.background = new THREE.Color(GeoApp.state.darkMode ? 0x0e131d : 0xf4f6f9);
  }

  function rebuildHelpers() {
    if (!THREE || !helpersGroup) return;
    disposeObject3D(helpersGroup);
    helpersGroup.clear();
    const dark = GeoApp.state.darkMode;
    if (st.showGrid) {
      const grid = new THREE.GridHelper(
        60,
        60,
        dark ? 0x334155 : 0x94a3b8,
        dark ? 0x1e293b : 0xcbd5e1
      );
      const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
      gridMats.forEach((m) => {
        if (!m) return;
        m.transparent = true;
        m.opacity = dark ? 0.55 : 0.65;
        m.depthWrite = false;
      });
      grid.position.y = -0.003;
      helpersGroup.add(grid);
    }
    if (st.showAxes) {
      const mk = (v, c) =>
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), v]),
          new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.68 })
        );
      helpersGroup.add(
        mk(new THREE.Vector3(10, 0, 0), 0xf43f5e),
        mk(new THREE.Vector3(0, 10, 0), 0x10b981),
        mk(new THREE.Vector3(0, 0, 10), 0x3b82f6)
      );
    }
  }

  function rebuildSolids() {
    if (!THREE || !solidsGroup) return;
    disposeObject3D(solidsGroup);
    solidsGroup.clear();
    const collectedAnchors = [];
    const dark = GeoApp.state.darkMode;

    const buildMeshGroup = ({ type, solidParams, baseY = 0, fillColor, edgeColor, opacity, isInner = false }) => {
      const { geometry, isCurved, sphereMeta, guideMeta, xySpec } = createSolidGeometry(THREE, type, solidParams);
      let geometryAttached = false;
      let edgesGeoAttached = false;
      const { anchors, center } = computeSolidAnchors(THREE, type, solidParams, geometry, isCurved, baseY);
      collectedAnchors.push(...anchors);
      if (!isInner) {
        solidCenter = center;
        currentXYSpec = xySpec || null;
      }

      const sub = new THREE.Group();
      sub.position.y = baseY;
      const skipEdges = type === 'sphere' || Boolean(guideMeta) || Boolean(xySpec);
      const edgesGeo = skipEdges ? null : new THREE.EdgesGeometry(geometry, isCurved ? 24 : 14);



      if (type === 'spherical_cap' && sphereMeta) {
        const ghostGeo = new THREE.SphereGeometry(sphereMeta.radius, 32, 20);
        ghostGeo.translate(0, sphereMeta.centerY, 0);
        const ghost = new THREE.Mesh(
          ghostGeo,
          new THREE.MeshBasicMaterial({ color: dark ? 0x64748b : 0x94a3b8, transparent: true, opacity: 0.08, depthWrite: false })
        );
        ghost.userData.hideOnCleanCapture = true;
        sub.add(ghost, createSphereGuideRings(THREE, sphereMeta.radius, sphereMeta.centerY, dark ? 0x475569 : 0x94a3b8, 0.35));
      }

      const effOp = st.interiorMode
        ? isInner ? 0.14 : 0.09
        : st.renderMode === 'solid'
        ? Math.max(0.92, opacity)
        : st.renderMode === 'wireframe'
        ? 0
        : opacity;

      if ((!xySpec || !xySpec.hideFill) && (st.renderMode !== 'wireframe' || st.interiorMode) && effOp > 0.01) {
        const mesh = new THREE.Mesh(
          geometry,

          new THREE.MeshPhysicalMaterial({
            color: fillColor,
            transparent: effOp < 0.98,
            opacity: effOp,
            roughness: 0.24,
            metalness: 0.05,
            clearcoat: 0.35,
            clearcoatRoughness: 0.25,
            side: THREE.DoubleSide,
            depthWrite: !st.interiorMode && effOp >= 0.96,
            polygonOffset: true,
            polygonOffsetFactor: isInner ? 2 : 1,
            polygonOffsetUnits: 1,
          })
        );
        mesh.renderOrder = isInner ? 2 : 1;
        mesh.userData = { pickable: true, edgesGeo, hideOnCleanCapture: true };
        geometryAttached = true;
        if (edgesGeo) edgesGeoAttached = true;
        sub.add(mesh);
      }

      if (type === 'sphere' && sphereMeta) {
        sub.add(
          createSphereGuideRings(
            THREE,
            sphereMeta.radius + 0.004,
            sphereMeta.centerY,
            edgeColor,
            st.renderMode === 'wireframe' || st.interiorMode ? 0.92 : Math.max(0.45, effOp + 0.25)
          )
        );
        if (st.renderMode === 'wireframe') {
          const wf = new THREE.Mesh(
            geometry,
            new THREE.MeshBasicMaterial({ color: edgeColor, wireframe: true, transparent: true, opacity: 0.25 })
          );
          wf.userData.hideOnCleanCapture = true;
          geometryAttached = true;
          sub.add(wf);
        }
      } else if (guideMeta) {
        sub.add(
          createCustomGuideRings(
            THREE,
            guideMeta,
            edgeColor,
            st.renderMode === 'wireframe' || st.interiorMode ? 0.94 : Math.max(0.55, effOp + 0.3)
          )
        );
        if (st.renderMode === 'wireframe') {
          const wf = new THREE.Mesh(
            geometry,
            new THREE.MeshBasicMaterial({ color: edgeColor, wireframe: true, transparent: true, opacity: 0.22 })
          );
          wf.userData.hideOnCleanCapture = true;
          geometryAttached = true;
          sub.add(wf);
        }
      } else if (edgesGeo) {

        const edgeLines = new THREE.LineSegments(
          edgesGeo,
          new THREE.LineBasicMaterial({
            color: edgeColor,
            transparent: true,
            opacity: st.renderMode === 'wireframe' || st.interiorMode ? 0.96 : 0.88,
          })
        );
        edgeLines.renderOrder = isInner ? 4 : 3;
        edgeLines.userData.isEdgeLine = true;
        edgesGeoAttached = true;
        sub.add(edgeLines);
      }

      if (st.interiorMode && !isInner) {
        const cDot = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 12, 10),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, depthTest: false })
        );
        cDot.position.set(center[0], center[1] - baseY, center[2]);
        cDot.renderOrder = 15;
        cDot.userData.hideOnCleanCapture = true;
        sub.add(cDot);
      }

            if (xySpec) {
        const bb = geometry.boundingBox;
        const span = bb ? Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, 2) : 4;
        const rodW = Math.max(0.022, Math.min(0.055, span * 0.0085));
        const dotR = rodW * 2.35;
        const accentHex = 0xf59e0b;

        for (const [p1, p2] of xySpec.edges) {
          const rod = createGlowingRod(THREE, new THREE.Vector3(...p1), new THREE.Vector3(...p2), edgeColor, rodW);
          rod.traverse((c) => { c.userData.isEdgeLine = true; });
          sub.add(rod);
        }
                for (const [p1, p2] of xySpec.helpers) {
          const hRod = createGlowingRod(THREE, new THREE.Vector3(...p1), new THREE.Vector3(...p2), accentHex, rodW * 0.72);
          hRod.traverse((c) => { c.userData.isEdgeLine = true; });
          sub.add(hRod);
        }
        if (xySpec.dashedHelpers && xySpec.dashedHelpers.length) {
          const dashUnit = Math.max(0.08, span * 0.028);
          for (const dh of xySpec.dashedHelpers) {
            const dGeo = new THREE.BufferGeometry().setFromPoints([
              new THREE.Vector3(dh.p1[0], dh.p1[1], 0.008),
              new THREE.Vector3(dh.p2[0], dh.p2[1], 0.008),
            ]);
            const dMat = new THREE.LineDashedMaterial({
              color: dh.color || accentHex,
              dashSize: dashUnit,
              gapSize: dashUnit * 0.65,
              transparent: true,
              opacity: 0.9,
            });
            const dLine = new THREE.Line(dGeo, dMat);
            dLine.computeLineDistances();
            dLine.renderOrder = 11;
            dLine.userData.isEdgeLine = true;
            sub.add(dLine);
          }
        }
        if (xySpec.faintArcs && xySpec.faintArcs.length) {
          for (const fa of xySpec.faintArcs) {
            const segs = Math.max(24, Math.round((fa.angle / (Math.PI * 2)) * 64));
            const pts = Array.from({ length: segs + 1 }, (_, i) => {
              const t = (i / segs) * fa.angle;
              return new THREE.Vector3(fa.cx + Math.cos(t) * fa.r, fa.cy + Math.sin(t) * fa.r, 0.002);
            });
            const fLine = new THREE.Line(
              new THREE.BufferGeometry().setFromPoints(pts),
              new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.34 })
            );
            fLine.userData.isEdgeLine = true;
            sub.add(fLine);
          }
        }
                for (const arc of xySpec.arcs) {
          if (st.showSizes && !arc.isOuter && !arc.color) continue;
          const segs = Math.max(18, Math.round((arc.angle / (Math.PI * 2)) * 64));
          const arcColor = arc.color || (arc.isOuter ? edgeColor : accentHex);
          const arcMesh = new THREE.Mesh(
            new THREE.TorusGeometry(arc.r, arc.isOuter ? rodW : rodW * 0.78, 10, segs, arc.angle),
            new THREE.MeshBasicMaterial({ color: arcColor })
          );
          arcMesh.position.set(arc.cx, arc.cy, 0.004);
          arcMesh.renderOrder = 10;
          arcMesh.userData.isEdgeLine = true;
          sub.add(arcMesh);
        }
                if (xySpec.midpoints && xySpec.midpoints.length) {
          const midGeo = new THREE.SphereGeometry(dotR * 0.72, 12, 10);
          const midMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
          for (const mp of xySpec.midpoints) {
            const mDot = new THREE.Mesh(midGeo, midMat);
            mDot.position.set(mp[0], mp[1], 0.012);
            mDot.renderOrder = 12;
            mDot.userData.isEdgeLine = true;
            mDot.userData.vecDot = { color: 0x10b981 };
            sub.add(mDot);
          }
        }

        if (!st.showSizes) {
          for (const ra of xySpec.rightAngles) {
            const o = new THREE.Vector3(...ra.origin);
            const u = new THREE.Vector3(...ra.u).multiplyScalar(ra.size);
            const v = new THREE.Vector3(...ra.v).multiplyScalar(ra.size);
            const pA = o.clone().add(u);
            const pB = o.clone().add(u).add(v);
            const pC = o.clone().add(v);
            const raLine = new THREE.Line(
              new THREE.BufferGeometry().setFromPoints([pA, pB, pC]),
              new THREE.LineBasicMaterial({ color: accentHex })
            );
            raLine.position.z = 0.008;
            raLine.userData.isEdgeLine = true;
            sub.add(raLine);
          }
        }

        const dotGeo = new THREE.SphereGeometry(dotR, 14, 12);
        const dotMat = new THREE.MeshBasicMaterial({ color: accentHex });
        for (const v of xySpec.vertices) {
          const dot = new THREE.Mesh(dotGeo, dotMat);
          dot.position.set(v[0], v[1], 0.01);
          dot.renderOrder = 12;
          dot.userData.isEdgeLine = true;
          dot.userData.vecDot = { color: accentHex };
          sub.add(dot);
        }

      }

      if (!st.inscribedMode && st.highlightFeature) {
        sub.add(createHighlightOverlay(THREE, type, solidParams, st.highlightFeature, geometry));
      }
      if (!geometryAttached && geometry) geometry.dispose();
      if (!edgesGeoAttached && edgesGeo) edgesGeo.dispose();
      solidsGroup.add(sub);
    };


    if (st.inscribedMode) {
      const cfg = getInscribedConfig();
      buildMeshGroup({
        type: cfg.outer.type,
        solidParams: cfg.outer.params,
        fillColor: dark ? 0x38bdf8 : 0x0284c7,
        edgeColor: dark ? 0x7dd3fc : 0x0369a1,
        opacity: st.outerOpacity,
      });
      buildMeshGroup({
        type: cfg.inner.type,
        solidParams: cfg.inner.params,
        baseY: cfg.inner.finalBaseY,
        fillColor: dark ? 0xf59e0b : 0xea580c,
        edgeColor: dark ? 0xfde68a : 0xc2410c,
        opacity: st.innerOpacity,
        isInner: true,
      });
    } else {
      buildMeshGroup({
        type: st.solidType,
        solidParams: st.params,
        fillColor: dark ? 0x38bdf8 : 0x2563eb,
        edgeColor: dark ? 0x93c5fd : 0x1d4ed8,
        opacity: st.outerOpacity,
      });
    }

    solidAnchors = collectedAnchors;
    solidsGroup.visible = !formulaSceneHidesBase && !st.hideBaseSolid;
    if (formulaExtrasGroup) formulaExtrasGroup.visible = !st.hideBaseSolid;
    rebuildVertexHandles();

    const maxExtent = Math.max(
      st.params.a || 0,
      st.params.a2 || 0,
      st.params.c || 0,
      (st.params.r || 0) * 2,
      st.params.h || 0,
      st.params.hCap || 0
    );
    syncCameraBounds(maxExtent * 6);
    if (!st.formulaSceneMode) groundCurrentSceneOnGrid();
  }

  

  function rebuildGeoGroup() {

    if (!THREE || !geoGroup) return;
    disposeObject3D(geoGroup);
    geoGroup.clear();
    const existingPts = [];

    for (const el of st.geoElements) {
      const col = new THREE.Color(el.color);
            if (el.kind === 'point') {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.095, 16, 12),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
        );
        m.position.set(...el.pos);
        m.userData.vecDot = { color: el.color };
        existingPts.push(el.pos);
        geoGroup.add(m);
      } else if (el.kind === 'segment') {
        const v1 = new THREE.Vector3(...el.points[0]);
        const v2 = new THREE.Vector3(...el.points[1]);
        if (el.dashed) {
          const dGeo = new THREE.BufferGeometry().setFromPoints([v1, v2]);
          const dMat = new THREE.LineDashedMaterial({
            color: col,
            dashSize: 0.14,
            gapSize: 0.09,
            transparent: true,
            opacity: 0.95,
          });
          const dLine = new THREE.Line(dGeo, dMat);
          dLine.computeLineDistances();
          dLine.renderOrder = 10;
          dLine.userData.isEdgeLine = true;

          const dotGeo = new THREE.SphereGeometry(0.075, 12, 10);
          const dotMat = new THREE.MeshBasicMaterial({ color: col });
          const d1 = new THREE.Mesh(dotGeo, dotMat);
          d1.position.copy(v1);
          d1.renderOrder = 11;
          d1.userData.vecDot = { color: el.color };
          const d2 = new THREE.Mesh(dotGeo, dotMat.clone());
          d2.position.copy(v2);
          d2.renderOrder = 11;
          d2.userData.vecDot = { color: el.color };
          geoGroup.add(dLine, d1, d2);

          if (el.isPerp) {
            const H = v2;
            const dirY = v1.y >= H.y ? 1 : -1;
            const sq = Math.max(0.14, Math.min(0.32, Math.abs(v1.y - H.y) * 0.2));
            const pA = new THREE.Vector3(H.x + sq, H.y, H.z);
            const pB = new THREE.Vector3(H.x + sq, H.y + dirY * sq, H.z);
            const pC = new THREE.Vector3(H.x, H.y + dirY * sq, H.z);
            const sqLine = new THREE.Line(
              new THREE.BufferGeometry().setFromPoints([pA, pB, pC]),
              new THREE.LineBasicMaterial({ color: col })
            );
            sqLine.renderOrder = 11;
            sqLine.userData.isEdgeLine = true;
            geoGroup.add(sqLine);
          }
        } else {
          geoGroup.add(createGlowingRod(THREE, v1, v2, col, 0.042));
        }
        existingPts.push(el.points[0], el.points[1]);
      } else if (el.kind === 'angle' && el.points && el.points.length === 3) {
        const vA = new THREE.Vector3(...el.points[0]);
        const vV = new THREE.Vector3(...el.points[1]);
        const vB = new THREE.Vector3(...el.points[2]);
        const dirA = new THREE.Vector3().subVectors(vA, vV);
        const dirB = new THREE.Vector3().subVectors(vB, vV);
        const lenA = dirA.length();
        const lenB = dirB.length();

        if (lenA > 1e-4 && lenB > 1e-4) {
          const u = dirA.clone().divideScalar(lenA);
          const dB = dirB.clone().divideScalar(lenB);
          const dot = Math.max(-1, Math.min(1, u.dot(dB)));
          const rad = Math.acos(dot);
          const minLen = Math.min(lenA, lenB);
          const rayLen = Math.min(minLen, Math.max(0.5, minLen * 0.65));
          const arcR = Math.max(0.22, Math.min(0.7, minLen * 0.32));

          const rayA = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([vV.clone(), vV.clone().addScaledVector(u, rayLen)]),
            new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.72 })
          );
          rayA.renderOrder = 10;
          rayA.userData.isEdgeLine = true;

          const rayB = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([vV.clone(), vV.clone().addScaledVector(dB, rayLen)]),
            new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.72 })
          );
          rayB.renderOrder = 10;
          rayB.userData.isEdgeLine = true;
          geoGroup.add(rayA, rayB);

          const nVec = new THREE.Vector3().crossVectors(u, dB);
          if (nVec.lengthSq() > 1e-10) {
            nVec.normalize();
          } else {
            nVec.set(0, 0, 1);
            if (Math.abs(u.dot(nVec)) > 0.99) nVec.set(0, 1, 0);
          }
          const e1 = u.clone();
          let e2 = new THREE.Vector3().crossVectors(nVec, e1);
          if (e2.lengthSq() < 1e-10) {
            e2 = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), e1);
            if (e2.lengthSq() < 1e-10) e2.set(0, 1, 0);
          }
          e2.normalize();

          const angA = Math.atan2(u.dot(e2), u.dot(e1));
          const angB = Math.atan2(dB.dot(e2), dB.dot(e1));
          let ccwSweep = angB - angA;
          if (ccwSweep < 0) ccwSweep += Math.PI * 2;
          const sweepRad = ccwSweep <= Math.PI + 1e-6 ? ccwSweep : -(Math.PI * 2 - ccwSweep);
          const actualDeg = (Math.abs(sweepRad) * 180) / Math.PI;

          const arcMat = new THREE.LineBasicMaterial({ color: col });
          if (Math.abs(actualDeg - 90) < 0.5) {
            const sq = Math.max(0.16, arcR * 0.68);
            const p1 = vV.clone().addScaledVector(u, sq);
            const p2 = p1.clone().addScaledVector(dB, sq);
            const p3 = vV.clone().addScaledVector(dB, sq);
            const sqLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([p1, p2, p3]), arcMat);
            sqLine.renderOrder = 12;
            sqLine.userData.isEdgeLine = true;
            geoGroup.add(sqLine);
          } else {
            const segs = Math.max(16, Math.round((Math.abs(sweepRad) / (Math.PI * 2)) * 64));
            const arcPts = [];
            for (let i = 0; i <= segs; i++) {
              const t = angA + (i / segs) * sweepRad;
              arcPts.push(
                vV.clone().addScaledVector(e1, Math.cos(t) * arcR).addScaledVector(e2, Math.sin(t) * arcR)
              );
            }
            const arcLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), arcMat);
            arcLine.renderOrder = 12;
            arcLine.userData.isEdgeLine = true;
            geoGroup.add(arcLine);
          }

          const vDot = new THREE.Mesh(
            new THREE.SphereGeometry(0.068, 12, 10),
            new THREE.MeshBasicMaterial({ color: col })
          );
          vDot.position.copy(vV);
          vDot.renderOrder = 12;
          vDot.userData.vecDot = { color: el.color };
          geoGroup.add(vDot);
        }
        existingPts.push(el.points[0], el.points[1], el.points[2]);
      } else if (el.kind === 'polygon' && el.points.length >= 3) {

        const tris = [];
        for (let i = 1; i < el.points.length - 1; i++) tris.push([0, i, i + 1]);
        const geo = buildIndexedGeometry(THREE, el.points, tris);
        const segCoords = [];
        for (let i = 0; i < el.points.length; i++) {
          const nxt = el.points[(i + 1) % el.points.length];
          segCoords.push(...el.points[i], ...nxt);
        }
        const edgesGeo = new THREE.BufferGeometry();
        edgesGeo.setAttribute('position', new THREE.Float32BufferAttribute(segCoords, 3));

        const face = new THREE.Mesh(
          geo,
          new THREE.MeshPhysicalMaterial({
            color: col,
            transparent: true,
            opacity: 0.4,
            side: THREE.DoubleSide,
            roughness: 0.3,
            depthWrite: false,
          })
        );
                face.renderOrder = 5;
        face.userData = { pickable: true, edgesGeo, hideOnCleanCapture: true, geoElId: el.id, geoKind: 'polygon' };
        const border = new THREE.LineSegments(edgesGeo, new THREE.LineBasicMaterial({ color: col }));

        border.userData.isEdgeLine = true;
        geoGroup.add(face, border);

        for (const pt of el.points) {
          const dot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), new THREE.MeshBasicMaterial({ color: col }));
          dot.position.set(...pt);
          dot.userData.vecDot = { color: el.color };
          existingPts.push(pt);
          geoGroup.add(dot);
        }

      } else if (el.kind === 'volume') {
        const dims = getGeoVolEffectiveDims(el);
        const isSel = st.selectedGeoVolId === el.id;
        const { geo, isCurved } = buildGeoVolumeGeometry(THREE, el.shape, dims);
        const edgesGeo = el.shape === 'sphere' ? null : new THREE.EdgesGeometry(geo, 18);
        const sub = new THREE.Group();
        sub.position.set(...el.pos);
        const mesh = new THREE.Mesh(
          geo,
          new THREE.MeshPhysicalMaterial({
            color: col,
            emissive: isSel ? col : new THREE.Color(0x000000),
            emissiveIntensity: isSel ? 0.24 : 0,
            transparent: true,
            opacity: isSel ? 0.56 : 0.42,
            roughness: 0.25,
            side: THREE.DoubleSide,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1,
          })
        );
        mesh.userData = { pickable: true, edgesGeo, hideOnCleanCapture: true, geoElId: el.id, geoKind: 'volume' };
        sub.add(mesh);

        const edgeColor = isSel ? 0xfbbf24 : col;
        if (edgesGeo) {
          const ln = new THREE.LineSegments(
            edgesGeo,
            new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: isSel ? 1 : 0.92 })
          );
          ln.renderOrder = isSel ? 12 : 6;
          ln.userData.isEdgeLine = true;
          sub.add(ln);
        }
        if (el.shape === 'sphere') {
          sub.add(createSphereGuideRings(THREE, dims.r, dims.r, edgeColor, isSel ? 1 : 0.9));
        } else if (el.shape === 'hemisphere') {
          const ringGeo = new THREE.RingGeometry(Math.max(0.01, dims.r - 0.015), dims.r, 40);
          ringGeo.rotateX(-Math.PI / 2);
          const ringMesh = new THREE.Mesh(
            ringGeo,
            new THREE.MeshBasicMaterial({ color: edgeColor, side: THREE.DoubleSide, transparent: true, opacity: isSel ? 0.95 : 0.75 })
          );
          ringMesh.userData.isEdgeLine = true;
          sub.add(ringMesh);
        }
        if (isSel) {
          const hVol = getGeoVolumeHeight(el);
          const rSel = Math.max(dims.a, dims.b, dims.r * 2, 0.6) * 0.68;
          const selRingGeo = new THREE.RingGeometry(rSel, rSel + 0.04, 48);
          selRingGeo.rotateX(-Math.PI / 2);
          const selRing = new THREE.Mesh(
            selRingGeo,
            new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false })
          );
          selRing.position.y = 0.004;
          selRing.renderOrder = 11;
          selRing.userData.hideOnCleanCapture = true;
          sub.add(selRing);
          void hVol;
        }
        geoGroup.add(sub);
      }
    }

    if (st.draftPoints.length > 0) {
      for (const p of st.draftPoints) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
        m.position.set(...p);
        m.userData.vecDot = { color: 0xf59e0b };
        existingPts.push(p);
        geoGroup.add(m);
      }

            if (st.draftPoints.length >= 2) {
        geoGroup.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(st.draftPoints.map((p) => new THREE.Vector3(...p))),
            new THREE.LineBasicMaterial({ color: 0xf59e0b })
          )
        );
      }
    }

    snapPoints = existingPts;
    rebuildVertexHandles();
  }


  /* ==================== VISOR DE TAMAÑOS PROYECTADO Y EDICIÓN INLINE ==================== */

  let sizeEditorEl = null;
  let activeSizeEdit = null;

  function closeSizeEditor() {
    activeSizeEdit = null;
    if (sizeEditorEl) sizeEditorEl.style.display = 'none';
  }

    function applySizeEdit(editMeta, newVal) {
    if (!editMeta || !Number.isFinite(newVal) || newVal <= 1e-6) return false;

    if (editMeta.measureType === 'angle') {
      const minDeg = Number.isFinite(editMeta.minDeg) ? editMeta.minDeg : 5;
      const maxDeg = Number.isFinite(editMeta.maxDeg) ? editMeta.maxDeg : 175;
      if (newVal < minDeg || newVal > maxDeg) return false;

      const PI = Math.PI;
      const radNew = (newVal * PI) / 180;
      const effType = getEffectiveType();
      const key = editMeta.editableKey;

           
     if (key === 'angle') {
        if (effType === 'xy_cuadrilatero' && !st.formulaSceneMode) {
          const hCur = Math.max(0.2, st.params.h || 3);
          st.params.tilt = Math.max(0, Math.min(60, 90 - newVal));
          st.params.a2 = Math.max(hCur, hCur / Math.max(0.15, Math.sin(radNew)));
        } else {
          st.params.angle = newVal;
          if (st.formulaRawParams) {
            st.formulaRawParams.angle = newVal;
            if (st.formulaRawParams.angulo !== undefined) st.formulaRawParams.angulo = newVal;
          }
        }

      } else if (key === 'alpha') {
        if (effType === 'xy_triangulo_rect' || effType === 'triangle_right') {
          const aCur = Math.max(0.2, st.params.a || 3);
          const hNew = Math.max(0.2, aCur * Math.tan(radNew));
          st.params.h = hNew;
          st.params.c = Math.hypot(aCur, hNew);
          if (st.formulaRawParams && st.formulaRawParams.b !== undefined) st.formulaRawParams.b = hNew;
        } else if (effType === 'xy_triangulo_oblicuo') {
          const aCur = Math.max(0.2, st.params.a || 6);
          const bCur = Math.max(0.2, st.params.a2 || 5);
          const yC = Math.max(0.2, bCur * Math.sin(radNew));
          const xC = bCur * Math.cos(radNew);
          st.params.h = yC;
          st.params.c = Math.hypot(aCur - xC, yC);
          if (st.formulaRawParams && st.formulaRawParams.c !== undefined) st.formulaRawParams.c = st.params.c;
        } else if (effType === 'triangle_iso') {
          const aCur = Math.max(0.2, st.params.a || 4);
          st.params.h = Math.max(0.2, (aCur / 2) * Math.tan(radNew));
        } else if (effType === 'xy_trapecio' || effType === 'trapezoid') {
          const B = Math.max(st.params.a || 6, st.params.a2 || 3);
          const b = Math.min(st.params.a || 6, st.params.a2 || 3);
          const legDiff = Math.max(0.2, (B - b) / 2);
          st.params.h = Math.max(0.2, legDiff * Math.tan(radNew));
          if (st.formulaRawParams && st.formulaRawParams.h !== undefined) st.formulaRawParams.h = st.params.h;
        } else if (effType === 'rhombus' || effType === 'xy_cuadrilatero') {
          const D = Math.max(0.4, st.params.a || 4);
          st.params.a2 = Math.max(0.2, D * Math.tan(radNew / 2));
        }
      } else if (key === 'beta') {
        if (effType === 'xy_triangulo_rect' || effType === 'triangle_right') {
          const hCur = Math.max(0.2, st.params.h || 4);
          const aNew = Math.max(0.2, hCur * Math.tan(radNew));
          st.params.a = aNew;
          st.params.c = Math.hypot(aNew, hCur);
          if (st.formulaRawParams && st.formulaRawParams.a !== undefined) st.formulaRawParams.a = aNew;
        } else if (effType === 'xy_triangulo_oblicuo') {
          const aCur = Math.max(0.2, st.params.a || 6);
          const cCur = Math.max(0.2, st.params.c || 4);
          const yC = Math.max(0.2, cCur * Math.sin(radNew));
          const xFromB = cCur * Math.cos(radNew);
          st.params.h = yC;
          st.params.a2 = Math.hypot(aCur - xFromB, yC);
          if (st.formulaRawParams && st.formulaRawParams.b !== undefined) st.formulaRawParams.b = st.params.a2;
        } else if (effType === 'triangle_iso') {
          const aCur = Math.max(0.2, st.params.a || 4);
          const baseRad = ((90 - newVal / 2) * PI) / 180;
          st.params.h = Math.max(0.2, (aCur / 2) * Math.tan(baseRad));
        } else if (effType === 'xy_angulos') {
          if (!st.formulaRawParams) st.formulaRawParams = {};
          st.formulaRawParams.beta = newVal;
        } else if (effType === 'xy_circunferencia') {
          const central = Math.max(5, Math.min(355, newVal * 2));
          st.params.angle = central;
          if (st.formulaRawParams && st.formulaRawParams.angle !== undefined) st.formulaRawParams.angle = central;
        }
      } else if (key === 'ext_angle') {
        const central = Math.max(5, Math.min(175, 180 - newVal));
        st.params.angle = central;
        if (st.formulaRawParams && st.formulaRawParams.angle !== undefined) st.formulaRawParams.angle = central;
      } else if (key === 'poly_int') {
        const nSides = Math.max(3, Math.min(20, Math.round(360 / Math.max(18, 180 - newVal))));
        st.params.n = nSides;
        if (effType === 'pentagon' || effType === 'hexagon') st.solidType = 'xy_poligono';
        if (st.formulaRawParams && st.formulaRawParams.n !== undefined) st.formulaRawParams.n = nSides;
      } else if (key === 'tilt') {
        st.params.tilt = Math.max(0, Math.min(45, 90 - newVal));
      } else if (key === 'cone_angle') {
 const rCur = Math.max(0.2, st.params.r || 2);
 st.params.h = Math.max(0.2, rCur * Math.tan(radNew));
 if (st.formulaRawParams && st.formulaRawParams.h !== undefined) st.formulaRawParams.h = st.params.h;
 } else if (key === 'semi_angle') {
 const central = Math.max(10, Math.min(350, newVal * 2));
 st.params.angle = central;
 if (st.formulaRawParams) {
 if (st.formulaRawParams.angle !== undefined) st.formulaRawParams.angle = central;
 if (st.formulaRawParams.angulo !== undefined) st.formulaRawParams.angulo = central;
 }
 } else {
 st.params.angle = newVal;
 }

 closeSizeEditor();
 rebuildSolids();
 if (st.formulaSceneMode) buildFormulaScene(formulaLastPayload || {}, st.formulaSceneMode);
 rebuildSizeLabels();
 renderDimsSliders(true);
 updateUI();
 return true;
 }

 if (editMeta.kind === 'param-edit' && editMeta.paramKey) {
 const kMap = {
 a: 'a', B: 'a', D: 'a',
 a2: 'a2', b: 'a2', d: 'a2',
 h: 'h',
 r: 'r', R: 'r',
 r2: 'r2',
 c: 'c',
 hCap: 'hCap',
 n: 'n',
 };
 const targetKey = kMap[editMeta.paramKey] || editMeta.paramKey;
 if (targetKey === 'n') {
 st.params.n = Math.max(3, Math.min(20, Math.round(newVal)));
 } else if (targetKey in st.params) {
 st.params[targetKey] = Math.max(0.2, Math.min(25, newVal));
 } else {
 return false;
 }
 if (st.formulaRawParams) {
 if (editMeta.paramKey in st.formulaRawParams) st.formulaRawParams[editMeta.paramKey] = st.params[targetKey];
 if (targetKey in st.formulaRawParams) st.formulaRawParams[targetKey] = st.params[targetKey];
 }

      closeSizeEditor();
      rebuildSolids();
      if (st.formulaSceneMode) buildFormulaScene(formulaLastPayload || {}, st.formulaSceneMode);
      rebuildSizeLabels();
      renderDimsSliders(true);
      updateUI();
      return true;
    }

    const oldVal = editMeta.value;

    if (!Number.isFinite(oldVal) || oldVal <= 1e-6) return false;

    let k = 1;
    if (editMeta.measureType === 'length') k = newVal / oldVal;
    else if (editMeta.measureType === 'area') k = Math.sqrt(newVal / oldVal);
    else if (editMeta.measureType === 'volume') k = Math.cbrt(newVal / oldVal);
    if (!Number.isFinite(k) || k <= 1e-4 || k > 1000) return false;


        if (editMeta.kind === 'main-solid' || editMeta.kind === 'main-outer') {
      ['a', 'a2', 'r', 'r2', 'h', 'hCap', 'c'].forEach((key) => {
        if (Number.isFinite(st.params[key])) st.params[key] *= k;
      });

      if (st.inscribedMode) st.innerOffsetY *= k;
      for (const el of st.geoElements) {
        if (el.kind === 'point') {
          el.pos = [el.pos[0] * k, el.pos[1] * k, el.pos[2] * k];
        } else if (el.kind === 'segment') {
          el.points = el.points.map((p) => [p[0] * k, p[1] * k, p[2] * k]);
          const [p1, p2] = el.points;
          el.value = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
        } else if (el.kind === 'polygon') {
        el.points.forEach((pt, idx) => {
          addRef(pt, { elId: el.id, kind: 'polygon', idx }, el.color, el.label);
        });
      } else if (el.kind === 'angle' && el.points) {
        el.points.forEach((pt, idx) => {
          addRef(pt, { elId: el.id, kind: 'angle', idx }, el.color, el.label);
        });
      } else if (el.kind === 'volume') {
          el.pos = [el.pos[0] * k, el.pos[1] * k, el.pos[2] * k];
          const vp = ensureGeoVolParams(el);
          ['a', 'b', 'h', 'r', 'a2', 'r2'].forEach((key) => { vp[key] = clampGeoVolDim(vp[key] * k, vp[key]); });
          el.size = vp.a;
          el.value = computeGeoVolume(el.shape, vp, el.scale);
        }
      }
      if (st.draftPoints.length) {
        st.draftPoints = st.draftPoints.map((p) => [p[0] * k, p[1] * k, p[2] * k]);
      }
    } else if (editMeta.kind === 'main-inner') {
      st.innerScale = Math.max(0.05, Math.min(5, st.innerScale * k));
      if (dom.sliderInnerScale && st.innerScale > parseFloat(dom.sliderInnerScale.max)) {
        dom.sliderInnerScale.max = String(Math.ceil(st.innerScale * 1.5));
      }
    } else if (editMeta.kind === 'geo-segment') {
      const el = st.geoElements.find((x) => x.id === editMeta.elId);
      if (!el || el.kind !== 'segment') return false;
      const [p1, p2] = el.points;
      const mx = (p1[0] + p2[0]) / 2;
      const my = (p1[1] + p2[1]) / 2;
      const mz = (p1[2] + p2[2]) / 2;
      el.points = [
        [mx + (p1[0] - mx) * k, my + (p1[1] - my) * k, mz + (p1[2] - mz) * k],
        [mx + (p2[0] - mx) * k, my + (p2[1] - my) * k, mz + (p2[2] - mz) * k],
      ];
      el.value = Math.hypot(
        el.points[1][0] - el.points[0][0],
        el.points[1][1] - el.points[0][1],
        el.points[1][2] - el.points[0][2]
      );
      el.valueUnit = ' u';
      el.hasCustomValue = false;
    } else if (editMeta.kind === 'geo-polygon') {
      const el = st.geoElements.find((x) => x.id === editMeta.elId);
      if (!el || el.kind !== 'polygon' || el.points.length < 3) return false;
      const cnt = el.points.length;
      const cx = el.points.reduce((s, p) => s + p[0], 0) / cnt;
      const cy = el.points.reduce((s, p) => s + p[1], 0) / cnt;
      const cz = el.points.reduce((s, p) => s + p[2], 0) / cnt;
      el.points = el.points.map((p) => [
        cx + (p[0] - cx) * k,
        cy + (p[1] - cy) * k,
        cz + (p[2] - cz) * k,
      ]);
      el.value = computePolygonArea3D(el.points);
      el.valueUnit = ' u²';
      el.hasCustomValue = false;
    } else if (editMeta.kind === 'geo-volume') {
      const el = st.geoElements.find((x) => x.id === editMeta.elId);
      if (!el || el.kind !== 'volume') return false;
      const vp = ensureGeoVolParams(el);
      ['a', 'b', 'h', 'r', 'a2', 'r2'].forEach((key) => { vp[key] = clampGeoVolDim(vp[key] * k, vp[key]); });
      el.size = vp.a;
      el.value = computeGeoVolume(el.shape, vp, el.scale);
      el.valueUnit = ' u³';
      el.hasCustomValue = false;
    } else {
      return false;
    }

   closeSizeEditor();
    rebuildSolids();
    if (st.formulaSceneMode) buildFormulaScene(formulaLastPayload || {}, st.formulaSceneMode);
    rebuildGeoGroup();
    rebuildSizeLabels();
    renderDimsSliders(true);
    updateUI();
    return true;
  }


  function ensureSizeEditor() {
    if (sizeEditorEl || !dom.stage) return sizeEditorEl;
    if (getComputedStyle(dom.stage).position === 'static') {
      dom.stage.style.position = 'relative';
    }
    const box = document.createElement('div');
    box.id = 'size-inline-editor';
    Object.assign(box.style, {
      position: 'absolute',
      zIndex: '60',
      display: 'none',
      alignItems: 'center',
      gap: '4px',
      padding: '4px 6px',
      borderRadius: '10px',
      border: '1px solid rgba(148,163,184,0.45)',
      boxShadow: '0 8px 24px rgba(0,0,0,0.28)',
      backdropFilter: 'blur(10px)',
      pointerEvents: 'auto',
      fontSize: '12px',
    });

    const lbl = document.createElement('span');
    lbl.dataset.role = 'lbl';
    Object.assign(lbl.style, { fontWeight: '700', fontFamily: 'monospace', whiteSpace: 'nowrap' });

    const inp = document.createElement('input');
    inp.type = 'text';
    inp.autocomplete = 'off';
    inp.spellcheck = false;
    inp.placeholder = '3/2, 2√3';
    Object.assign(inp.style, {
      width: '84px',
      padding: '3px 6px',
      borderRadius: '6px',
      border: '1px solid rgba(148,163,184,0.45)',
      fontFamily: 'monospace',
      fontSize: '12px',
      fontWeight: '600',
      outline: 'none',
    });

    const mkMiniBtn = (txt, title, bg, fg) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = txt;
      b.title = title;
      Object.assign(b.style, {
        padding: '3px 6px',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        fontWeight: '700',
        fontSize: '12px',
        lineHeight: '1.1',
        background: bg,
        color: fg,
      });
      return b;
    };

    const btnSqrt = mkMiniBtn('√', 'Insertar raíz cuadrada', 'rgba(148,163,184,0.2)', 'inherit');
    const btnCbrt = mkMiniBtn('∛', 'Insertar raíz cúbica', 'rgba(148,163,184,0.2)', 'inherit');
    const btnOk = mkMiniBtn('✓', 'Aplicar tamaño', '#10b981', '#ffffff');
    const btnCancel = mkMiniBtn('✕', 'Cancelar', 'rgba(244,63,94,0.16)', '#f43f5e');

    const insertSym = (sym) => {
      const start = inp.selectionStart ?? inp.value.length;
      const end = inp.selectionEnd ?? inp.value.length;
      inp.value = inp.value.slice(0, start) + sym + inp.value.slice(end);
      inp.focus();
      inp.setSelectionRange(start + sym.length, start + sym.length);
    };

        const submit = () => {
      if (!activeSizeEdit) return;
      const cleaned = String(inp.value || '').replace(/°/g, '').trim();
      const parsed = parseMathExpr(cleaned);
      if (parsed === null || parsed <= 1e-6 || !applySizeEdit(activeSizeEdit, parsed)) {
        inp.style.borderColor = '#f43f5e';
        inp.focus();
        return;
      }
    };


    btnSqrt.addEventListener('click', (e) => { e.stopPropagation(); insertSym('√'); });
    btnCbrt.addEventListener('click', (e) => { e.stopPropagation(); insertSym('∛'); });
    btnOk.addEventListener('click', (e) => { e.stopPropagation(); submit(); });
    btnCancel.addEventListener('click', (e) => { e.stopPropagation(); closeSizeEditor(); });

    inp.addEventListener('input', () => {
      inp.style.borderColor = activeSizeEdit ? activeSizeEdit.color : 'rgba(148,163,184,0.45)';
    });
    inp.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        e.preventDefault();
        submit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeSizeEditor();
      }
    });

    ['pointerdown', 'pointerup', 'click', 'wheel'].forEach((ev) => {
      box.addEventListener(ev, (e) => e.stopPropagation());
    });

    box.append(lbl, inp, btnSqrt, btnCbrt, btnOk, btnCancel);
    dom.stage.appendChild(box);
    sizeEditorEl = box;
    return sizeEditorEl;
  }

  function openSizeEditor(editMeta, anchorEl) {
    const box = ensureSizeEditor();
    if (!box || !dom.stage || !anchorEl) return;
    activeSizeEdit = editMeta;

    const dark = GeoApp.state.darkMode;
    box.style.background = dark ? 'rgba(15,23,42,0.95)' : 'rgba(255,255,255,0.96)';
    box.style.color = dark ? '#f1f5f9' : '#0f172a';
    box.style.borderColor = editMeta.color;

        const lbl = box.querySelector('[data-role="lbl"]');
    const inp = box.querySelector('input');
    lbl.textContent = editMeta.measureType === 'angle' ? `${editMeta.label}°=` : `${editMeta.label}=`;
    lbl.style.color = editMeta.color;
    inp.placeholder =
      editMeta.measureType === 'angle'
        ? `${editMeta.minDeg || 5}..${editMeta.maxDeg || 175}°`
        : '3/2, 2√3';
    inp.value = fmtExact(editMeta.value);

    inp.style.background = dark ? 'rgba(30,41,59,0.9)' : '#f8fafc';
    inp.style.color = dark ? '#f8fafc' : '#0f172a';
    inp.style.borderColor = editMeta.color;

    box.style.display = 'flex';
    const stageRect = dom.stage.getBoundingClientRect();
    const anchorRect = anchorEl.getBoundingClientRect();
    const edW = box.offsetWidth || 230;
    const edH = box.offsetHeight || 36;
    const cx = anchorRect.left - stageRect.left + anchorRect.width / 2;
    const aboveY = anchorRect.top - stageRect.top - edH - 8;
    const left = Math.max(8, Math.min(stageRect.width - edW - 8, cx - edW / 2));
    const top = aboveY >= 8 ? aboveY : Math.min(stageRect.height - edH - 8, anchorRect.bottom - stageRect.top + 8);
    box.style.left = `${left.toFixed(1)}px`;
    box.style.top = `${top.toFixed(1)}px`;

    requestAnimationFrame(() => {
      inp.focus();
      inp.select();
    });
  }

  const SUBSCRIPT_CHAR_MAP = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ',
    k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ',
    p: 'ₚ', r: 'ᵣ', s: 'ₛ', t: 'ₜ', u: 'ᵤ',
    v: 'ᵥ', x: 'ₓ',
  };

  function formatCleanSubscripts(text) {
    if (text === undefined || text === null) return '';
    return String(text).replace(/_([A-Za-z0-9]+)/g, (_, sub) =>
      sub
        .split('')
        .map((ch) => SUBSCRIPT_CHAR_MAP[ch] || ch)
        .join('')
    );
  }

    function drawAngleMarker(vertex, dirA, dirB, deg, options = {}) {
    if (!THREE || !anglesGroup) return null;
    const v =
      vertex instanceof THREE.Vector3
        ? vertex.clone()
        : new THREE.Vector3(vertex[0] || 0, vertex[1] || 0, vertex[2] || 0);
    const u =
      dirA instanceof THREE.Vector3
        ? dirA.clone()
        : new THREE.Vector3(dirA[0] || 0, dirA[1] || 0, dirA[2] || 0);
    const dB =
      dirB instanceof THREE.Vector3
        ? dirB.clone()
        : new THREE.Vector3(dirB[0] || 0, dirB[1] || 0, dirB[2] || 0);
    if (u.lengthSq() < 1e-10 || dB.lengthSq() < 1e-10) return null;
    u.normalize();
    dB.normalize();

    // Determinar normal del plano de la figura
    let nVec = null;
    if (options.normal) {
      const nCand =
        options.normal instanceof THREE.Vector3
          ? options.normal.clone()
          : new THREE.Vector3(options.normal[0] || 0, options.normal[1] || 0, options.normal[2] || 0);
      if (nCand.lengthSq() > 1e-10) {
        nVec = nCand.normalize();
        const uProj = u.clone().addScaledVector(nVec, -u.dot(nVec));
        const bProj = dB.clone().addScaledVector(nVec, -dB.dot(nVec));
        if (uProj.lengthSq() > 1e-10 && bProj.lengthSq() > 1e-10) {
          u.copy(uProj.normalize());
          dB.copy(bProj.normalize());
        }
      }
    }
    if (!nVec) {
      const crossN = new THREE.Vector3().crossVectors(u, dB);
      if (crossN.lengthSq() > 1e-10) {
        nVec = crossN.normalize();
      } else {
        nVec = new THREE.Vector3(0, 0, 1);
        if (Math.abs(u.dot(nVec)) > 0.99) nVec.set(0, 1, 0);
      }
    }

    // Base ortonormal (e1, e2) en el plano de la figura y ángulos exactos con atan2
    const e1 = u.clone();
    let e2 = new THREE.Vector3().crossVectors(nVec, e1);
    if (e2.lengthSq() < 1e-10) e2 = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), e1);
    if (e2.lengthSq() < 1e-10) e2.set(0, 1, 0);
    e2.normalize();

    const angA = Math.atan2(u.dot(e2), u.dot(e1));
    const angB = Math.atan2(dB.dot(e2), dB.dot(e1));
    let ccwSweep = angB - angA;
    if (ccwSweep < 0) ccwSweep += Math.PI * 2;

    let sweepRad;
    if (options.directed || (options.normal && Number.isFinite(deg) && deg > 180.5)) {
      sweepRad = ccwSweep > 1e-6 ? ccwSweep : Math.PI * 2;
    } else if (options.reflex || (Number.isFinite(deg) && deg > 180.5)) {
      sweepRad = ccwSweep >= Math.PI - 1e-6 ? ccwSweep : -(Math.PI * 2 - ccwSweep);
    } else {
      sweepRad = ccwSweep <= Math.PI + 1e-6 ? ccwSweep : -(Math.PI * 2 - ccwSweep);
    }

    const actualDeg = (Math.abs(sweepRad) * 180) / Math.PI;
    const degVal = Number.isFinite(deg) ? deg : actualDeg;
    if (!Number.isFinite(actualDeg) || actualDeg <= 0.2 || actualDeg >= 359.8) return null;

    const symTxtRaw =
      options.symbolicText !== undefined && options.symbolicText !== null
        ? String(options.symbolicText).trim()
        : options.label !== undefined && options.label !== null
        ? String(options.label).trim()
        : '';
    const symTxt = formatCleanSubscripts(symTxtRaw);
    const hasExplicitSymbolic = Boolean(symTxt) && symTxt !== '90°' && symTxt !== '90';
    const isRight = Math.abs(actualDeg - 90) < 0.5 && Math.abs(degVal - 90) < 0.5;
    const drawSquare = isRight && !hasExplicitSymbolic && !options.forceArc;
    const txt = drawSquare
      ? '90°'
      : st.symbolicMode && symTxt
      ? symTxt
      : `${fmtExact(degVal)}°`;

    const dark = GeoApp.state.darkMode;
    const colorHex = options.color !== undefined ? options.color : drawSquare ? 0x10b981 : 0xf59e0b;
    const colorCss =
      options.colorCss ||
      (drawSquare ? (dark ? '#34d399' : '#059669') : dark ? '#fbbf24' : '#d97706');
    const baseR = Math.max(0.22, Number.isFinite(options.radius) ? options.radius : 0.45);
    if (options.zLift) v.z += options.zLift;

    const midRad = angA + sweepRad * 0.5;
    const bis = e1
      .clone()
      .multiplyScalar(Math.cos(midRad))
      .addScaledVector(e2, Math.sin(midRad))
      .normalize();

    const sq = Math.max(0.14, baseR * 0.62);
    const labelPos = drawSquare
      ? v.clone().addScaledVector(bis, sq * 1.8 + 0.08)
      : v.clone().addScaledVector(bis, baseR * 1.45 + 0.08);

    let skipDuplicateRightLabel = false;
    if (txt === '90°') {
      for (const prev of currentAngleLabels) {
        const prevTxt = prev.parts && prev.parts[0] && prev.parts[0].text;
        if (prevTxt !== '90°') continue;
        const sameVertex =
          Array.isArray(prev._vertex) &&
          Math.hypot(prev._vertex[0] - v.x, prev._vertex[1] - v.y, prev._vertex[2] - v.z) < 0.12;
        const closeLabel =
          Array.isArray(prev.pos) &&
          Math.hypot(prev.pos[0] - labelPos.x, prev.pos[1] - labelPos.y, prev.pos[2] - labelPos.z) < 0.28;
        if (
          sameVertex &&
          Array.isArray(prev._bis) &&
          prev._bis[0] * bis.x + prev._bis[1] * bis.y + prev._bis[2] * bis.z > 0.92
        ) {
          return null;
        }
        if (sameVertex || closeLabel) {
          skipDuplicateRightLabel = true;
        }
      }
    }

    if (drawSquare) {
      const p1 = v.clone().addScaledVector(u, sq);
      const p2 = p1.clone().addScaledVector(dB, sq);
      const p3 = v.clone().addScaledVector(dB, sq);

      const sqLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([p1, p2, p3]),
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.96, depthTest: false })
      );
      sqLine.renderOrder = 16;
      sqLine.userData.hideOnCleanCapture = true;

      const sqFill = new THREE.Mesh(
        new THREE.BufferGeometry().setFromPoints([v, p1, p2, v, p2, p3]),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.18,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      sqFill.renderOrder = 14;
      sqFill.userData.hideOnCleanCapture = true;
      anglesGroup.add(sqFill, sqLine);
    } else {
      const segs = Math.max(16, Math.round((Math.abs(sweepRad) / (Math.PI * 2)) * 64));
      const arcPts = [];
      const fanPts = [];
      for (let i = 0; i <= segs; i++) {
        const t = angA + (i / segs) * sweepRad;
        const pt = v
          .clone()
          .addScaledVector(e1, Math.cos(t) * baseR)
          .addScaledVector(e2, Math.sin(t) * baseR);
        arcPts.push(pt);
        if (i > 0) fanPts.push(v.clone(), arcPts[i - 1].clone(), pt.clone());
      }

      const arcLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(arcPts),
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.96, depthTest: false })
      );
      arcLine.renderOrder = 16;
      arcLine.userData.hideOnCleanCapture = true;

      const fanMesh = new THREE.Mesh(
        new THREE.BufferGeometry().setFromPoints(fanPts),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      fanMesh.renderOrder = 14;
      fanMesh.userData.hideOnCleanCapture = true;
      anglesGroup.add(fanMesh, arcLine);
    }

    if (skipDuplicateRightLabel) return null;

    const editableKey = options.editableKey || null;

    const item = {
      id: `ang-lbl-${currentAngleLabels.length}`,
      pos: [labelPos.x, labelPos.y, labelPos.z],
      _vertex: [v.x, v.y, v.z],
      _bis: [bis.x, bis.y, bis.z],
      color: colorCss,
      source: 'formula',
      kind: 'angle',
      parts: [
        {
          text: txt,
          edit: editableKey
            ? {
                kind: 'angle-edit',
                measureType: 'angle',
                editableKey,
                label: symTxt || options.label || 'θ',
                value: degVal,
                minDeg: Number.isFinite(options.minDeg) ? options.minDeg : 5,
                maxDeg: Number.isFinite(options.maxDeg) ? options.maxDeg : 175,
                color: colorCss,
              }
            : null,
        },
      ],
    };
    currentAngleLabels.push(item);
    return item;
  }

  function addAngleHelperLine(p1, p2, colorHex = 0x94a3b8) {
    if (!THREE || !anglesGroup) return;
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(p1[0], p1[1], p1[2]),
      new THREE.Vector3(p2[0], p2[1], p2[2]),
    ]);
    const mat = new THREE.LineDashedMaterial({
      color: colorHex,
      dashSize: 0.12,
      gapSize: 0.08,
      transparent: true,
      opacity: 0.72,
    });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    line.renderOrder = 13;
    line.userData.hideOnCleanCapture = true;
    anglesGroup.add(line);
  }

    function rebuildAngleMarkers() {
    currentAngleLabels = [];
    if (!THREE || !anglesGroup) return;
    disposeObject3D(anglesGroup);
    anglesGroup.clear();
    const showAngles = Boolean(st.showSizes && st.sizeFilters.srcFormula && st.sizeFilters.typeAngles && !st.hideBaseSolid);
    anglesGroup.visible = showAngles;
    if (!showAngles || st.inscribedMode) return;



    if (st.formulaSceneMode && formulaSceneHidesBase) {
      for (const aSpec of formulaExtraAngles) {
        drawAngleMarker(aSpec.vertex, aSpec.dirA, aSpec.dirB, aSpec.deg, aSpec.opts || {});
      }
      return;
    }
    if (st.formulaSceneMode && formulaExtraAngles.length) {
      for (const aSpec of formulaExtraAngles) {
        drawAngleMarker(aSpec.vertex, aSpec.dirA, aSpec.dirB, aSpec.deg, aSpec.opts || {});
      }
      return;
    }



     const PI = Math.PI;
 const type = st.solidType;
 const p = st.params;
 const raw = st.formulaRawParams && typeof st.formulaRawParams === 'object' ? st.formulaRawParams : {};
 const titleLower = String(st.formulaTitle || '').toLowerCase();
 const dark = GeoApp.state.darkMode;
 const intentAngs =
 currentFormulaIntent && Array.isArray(currentFormulaIntent.angles) ? currentFormulaIntent.angles : [];
 const angSym = (idx, fallback) => intentAngs[idx] || fallback;

 // 1. Figuras planas XY (Formulario y Problemas DECO)
 if (XY_PLANE_TYPES.has(type) && currentXYSpec) {
 const verts = currentXYSpec.vertices || [];
 const a = Math.max(0.2, p.a || 3);
 const h = Math.max(0.2, p.h || 3);
 const r = Math.max(0.2, p.r || 2);
 const zLift = 0.014;

 if (type === 'xy_angulos' && verts.length >= 3) {
 const [O, A, B] = verts;
 const deg = Math.max(5, Math.min(355, p.angle || 60));
 const a1 = angSym(0, 'θ');
 drawAngleMarker(O, [A[0] - O[0], A[1] - O[1], 0], [B[0] - O[0], B[1] - O[1], 0], deg, {
 editableKey: 'angle',
 label: a1,
 symbolicText: a1,
 minDeg: 5,
 maxDeg: 355,
 radius: Math.max(0.34, r * 0.36),
 normal: [0, 0, 1],
 zLift,
 });
 const deg2 = typeof raw.beta === 'number' ? raw.beta : typeof raw.angle2 === 'number' ? raw.angle2 : null;
 if (deg2 && deg2 > 0 && verts.length >= 4) {
 const C = verts[3];
 const a2 = angSym(1, 'β');
 drawAngleMarker(O, [B[0] - O[0], B[1] - O[1], 0], [C[0] - O[0], C[1] - O[1], 0], deg2, {
 editableKey: 'beta',
 label: a2,
 symbolicText: a2,
 minDeg: 5,
 maxDeg: 350,
 radius: Math.max(0.42, r * 0.44),
 normal: [0, 0, 1],
 color: 0x06b6d4,
 colorCss: dark ? '#22d3ee' : '#0891b2',
 zLift,
 });
 }
 } else if (type === 'xy_triangulo_rect' && verts.length >= 3) {
 const [A, B, C] = verts;
 const degB = (Math.atan2(h, a) * 180) / PI;
 const degC = 90 - degB;
 const radM = Math.max(0.26, Math.min(a, h) * 0.24);
 const a1 = angSym(0, 'α');
 const a2 = angSym(1, `90° - ${a1}`);
 drawAngleMarker(A, [1, 0, 0], [0, 1, 0], 90, { radius: radM, zLift });
 drawAngleMarker(B, [-1, 0, 0], [C[0] - B[0], C[1] - B[1], 0], degB, {
 editableKey: 'alpha',
 label: a1,
 symbolicText: a1,
 minDeg: 5,
 maxDeg: 85,
 radius: radM,
 zLift,
 });
 drawAngleMarker(C, [0, -1, 0], [B[0] - C[0], B[1] - C[1], 0], degC, {
 editableKey: 'beta',
 label: intentAngs[1] || 'β',
 symbolicText: a2,
 minDeg: 5,
 maxDeg: 85,
 radius: radM,
 color: 0x06b6d4,
 colorCss: dark ? '#22d3ee' : '#0891b2',
 zLift,
 });
 } else if (type === 'xy_triangulo_oblicuo' && verts.length >= 3) {
 const [A, B, C] = verts;
 const Hpt = [C[0], 0, 0];
 const sideAC = Math.hypot(C[0] - A[0], C[1] - A[1]);
 const sideBC = Math.hypot(C[0] - B[0], C[1] - B[1]);
 const degA = (Math.acos(Math.max(-1, Math.min(1, (C[0] - A[0]) / Math.max(1e-5, sideAC)))) * 180) / PI;
 const degB = (Math.acos(Math.max(-1, Math.min(1, (B[0] - C[0]) / Math.max(1e-5, sideBC)))) * 180) / PI;
 const radM = Math.max(0.26, Math.min(a, C[1]) * 0.22);
 const dirX = C[0] <= B[0] ? 1 : -1;
 const a1 = angSym(0, 'α');
 const a2 = angSym(1, 'β');
 drawAngleMarker(A, [1, 0, 0], [C[0] - A[0], C[1] - A[1], 0], degA, {
 editableKey: 'alpha',
 label: a1,
 symbolicText: a1,
 minDeg: 5,
 maxDeg: 170,
 radius: radM,
 zLift,
 });
 drawAngleMarker(B, [-1, 0, 0], [C[0] - B[0], C[1] - B[1], 0], degB, {
 editableKey: 'beta',
 label: a2,
 symbolicText: a2,
 minDeg: 5,
 maxDeg: 170,
 radius: radM,
 color: 0x06b6d4,
 colorCss: dark ? '#22d3ee' : '#0891b2',
 zLift,
 });
 drawAngleMarker(Hpt, [dirX, 0, 0], [0, 1, 0], 90, { radius: radM * 0.9, zLift });
 } else if (type === 'xy_cuadrilatero' && verts.length >= 4) {
 const [A, B, C, Dp] = verts;
 const isRhombus = raw.D !== undefined && raw.d !== undefined;
 if (isRhombus) {
 const centerR = [(A[0] + C[0]) / 2, (B[1] + Dp[1]) / 2, 0];
 const degA = (Math.atan2(Dp[1] - A[1], Dp[0] - A[0]) * 360) / PI;
 const radM = Math.max(0.24, Math.min(C[0] - A[0], Dp[1] - B[1]) * 0.22);
 const a1 = angSym(0, 'α');
 drawAngleMarker(centerR, [1, 0, 0], [0, 1, 0], 90, { radius: radM * 0.85, zLift });
 drawAngleMarker(A, [B[0] - A[0], B[1] - A[1], 0], [Dp[0] - A[0], Dp[1] - A[1], 0], degA, {
 editableKey: 'alpha',
 label: a1,
 symbolicText: a1,
 minDeg: 10,
 maxDeg: 170,
 radius: radM,
 zLift,
 });
 } else {
 const dx = Dp[0] - A[0];
 const radM = Math.max(0.26, Math.min(a, h) * 0.24);
 if (Math.abs(dx) < 0.02) {
 drawAngleMarker(A, [1, 0, 0], [0, 1, 0], 90, { radius: radM, zLift });
 } else {
 const degP = (Math.atan2(h, Math.abs(dx)) * 180) / PI;
 const a1 = angSym(0, 'θ');
 drawAngleMarker(A, [1, 0, 0], [dx, h, 0], degP, {
 editableKey: 'angle',
 label: a1,
 symbolicText: a1,
 minDeg: 15,
 maxDeg: 89,
 radius: radM,
 zLift,
 });
 drawAngleMarker([Dp[0], 0, 0], [1, 0, 0], [0, 1, 0], 90, { radius: radM * 0.85, zLift });
 }
 }
 } else if (type === 'xy_trapecio' && verts.length >= 4) {
 const [A, , , Dp] = verts;
 const Hpt = [Dp[0], 0, 0];
 const degTrap = (Math.atan2(Dp[1] - A[1], Math.max(0.05, Dp[0] - A[0])) * 180) / PI;
 const radM = Math.max(0.26, Math.min(a, h) * 0.24);
 const a1 = angSym(0, 'α');
 drawAngleMarker(A, [1, 0, 0], [Dp[0] - A[0], Dp[1] - A[1], 0], degTrap, {
 editableKey: 'alpha',
 label: a1,
 symbolicText: a1,
 minDeg: 10,
 maxDeg: 89,
 radius: radM,
 zLift,
 });
 drawAngleMarker(Hpt, [1, 0, 0], [0, 1, 0], 90, { radius: radM * 0.85, zLift });
 } else if (type === 'xy_poligono' && verts.length >= 4) {
 const sides = Math.max(3, Math.min(20, Math.round(p.n || 6)));
 const degInt = ((sides - 2) * 180) / sides;
 const radM = Math.max(0.24, Math.min(a, a / (2 * Math.tan(PI / sides))) * 0.28);
 const a1 = angSym(0, 'θ');
 drawAngleMarker([0, 0, 0], [1, 0, 0], [0, 1, 0], 90, { radius: radM * 0.85, zLift });
 drawAngleMarker(
 verts[1],
 [verts[0][0] - verts[1][0], verts[0][1] - verts[1][1], 0],
 [verts[2][0] - verts[1][0], verts[2][1] - verts[1][1], 0],
 degInt,
 { editableKey: 'poly_int', label: a1, symbolicText: a1, minDeg: 60, maxDeg: 162, radius: radM, zLift }
 );
 } else if (type === 'xy_circunferencia' && p.angle > 0.5 && p.angle < 359.5) {
 const deg = p.angle;
 const aRad = (deg * PI) / 180;
 const O = [0, r, 0];
 const A = [r, r, 0];
 const B = [r * Math.cos(aRad), r + r * Math.sin(aRad), 0];
 const radM = Math.max(0.28, r * 0.28);
 const isInsc = Boolean(raw.inscrito || titleLower.includes('inscrit'));
 const hasHalfTex = /\\frac\{[^}]*\}\{2\}|\/2/.test(String(st.formulaTex || ''));
 const centralSym = isInsc && !hasHalfTex ? `2${angSym(0, 'α')}` : angSym(0, 'θ');
 const inscSym = hasHalfTex ? `${angSym(0, 'θ')}/2` : angSym(0, 'α');
 drawAngleMarker(O, [1, 0, 0], [Math.cos(aRad), Math.sin(aRad), 0], deg, {
 editableKey: 'angle',
 label: centralSym,
 symbolicText: centralSym,
 minDeg: 5,
 maxDeg: 355,
 radius: radM,
 normal: [0, 0, 1],
 zLift,
 });
 if (isInsc) {
 const midA = aRad * 0.5;
 const P = [-r * Math.cos(midA), r - r * Math.sin(midA), 0];
 addAngleHelperLine([P[0], P[1], zLift], [A[0], A[1], zLift], 0x06b6d4);
 addAngleHelperLine([P[0], P[1], zLift], [B[0], B[1], zLift], 0x06b6d4);
 drawAngleMarker(P, [A[0] - P[0], A[1] - P[1], 0], [B[0] - P[0], B[1] - P[1], 0], deg / 2, {
 editableKey: 'beta',
 label: inscSym,
 symbolicText: inscSym,
 minDeg: 5,
 maxDeg: 175,
 radius: radM,
 color: 0x06b6d4,
 colorCss: dark ? '#22d3ee' : '#0891b2',
 zLift,
 });
 } else if ((raw.exterior || titleLower.includes('exterior')) && deg < 165) {
 const half = aRad * 0.5;
 const distOE = r / Math.max(0.15, Math.cos(half));
 const E = [distOE * Math.cos(half), r + distOE * Math.sin(half), 0];
 addAngleHelperLine([E[0], E[1], zLift], [A[0], A[1], zLift], 0xf43f5e);
 addAngleHelperLine([E[0], E[1], zLift], [B[0], B[1], zLift], 0xf43f5e);
 const extSym = angSym(1, `180° - ${centralSym}`);
 drawAngleMarker(E, [A[0] - E[0], A[1] - E[1], 0], [B[0] - E[0], B[1] - E[1], 0], 180 - deg, {
 editableKey: 'ext_angle',
 label: extSym,
 symbolicText: extSym,
 minDeg: 15,
 maxDeg: 175,
 radius: radM,
 color: 0xf43f5e,
 colorCss: '#f43f5e',
 zLift,
 });
 }
 } else if (type === 'xy_sector_circular') {
 const deg = Math.max(5, Math.min(355, p.angle || 60));
 const rad = (deg * PI) / 180;
 const O = [0, r, 0];
 const hasCorona = p.r2 > 0 && p.r2 < r - 1e-3;
 const radM = Math.max(0.28, hasCorona ? p.r2 * 0.62 : r * 0.3);
 const a1 = angSym(0, 'θ');
 drawAngleMarker(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, {
 editableKey: 'angle',
 label: a1,
 symbolicText: a1,
 minDeg: 5,
 maxDeg: 355,
 radius: radM,
 normal: [0, 0, 1],
 zLift,
 });
 }
 return;
 }

 // 2. Figuras planas del catálogo (en plano XZ, y = 0.025)
 if (PLANE_TYPES.has(type)) {
 const y = 0.025;
 const a = Math.max(0.2, p.a || 3);
 const a2 = Math.max(0.2, p.a2 || 2);
 const h = Math.max(0.2, p.h || 3);
 const r = Math.max(0.2, p.r || 2);

 if (type === 'triangle_right') {
 const A = [-a / 2, y, h / 2];
 const B = [a / 2, y, h / 2];
 const C = [-a / 2, y, -h / 2];
 const degB = (Math.atan2(h, a) * 180) / PI;
 const radM = Math.max(0.26, Math.min(a, h) * 0.24);
 const a1 = angSym(0, 'α');
 const a2Sym = angSym(1, `90° - ${a1}`);
 drawAngleMarker(A, [1, 0, 0], [0, 0, -1], 90, { radius: radM, normal: [0, 1, 0] });
 drawAngleMarker(B, [-1, 0, 0], [-a, 0, -h], degB, {
 editableKey: 'alpha',
 label: a1,
 symbolicText: a1,
 minDeg: 5,
 maxDeg: 85,
 radius: radM,
 normal: [0, 1, 0],
 });
 drawAngleMarker(C, [0, 0, 1], [a, 0, h], 90 - degB, {
 editableKey: 'beta',
 label: intentAngs[1] || 'β',
 symbolicText: a2Sym,
 minDeg: 5,
 maxDeg: 85,
 radius: radM,
 normal: [0, 1, 0],
 color: 0x06b6d4,
 colorCss: dark ? '#22d3ee' : '#0891b2',
 });
 } else if (type === 'triangle_eq') {
 const ht = (a * Math.sqrt(3)) / 2;
 drawAngleMarker([-a / 2, y, ht / 3], [1, 0, 0], [a / 2, 0, -ht], 60, {
 symbolicText: intentAngs[0] || '60°',
 radius: Math.max(0.26, a * 0.22),
 normal: [0, 1, 0],
 });
 } else if (type === 'triangle_iso') {
 const degBase = (Math.atan2(h, a / 2) * 180) / PI;
 const radM = Math.max(0.26, Math.min(a, h) * 0.22);
 const a1 = angSym(0, 'α');
 const a2Sym = angSym(1, 'β');
 drawAngleMarker([-a / 2, y, h / 3], [1, 0, 0], [a / 2, 0, -h], degBase, {
 editableKey: 'alpha',
 label: a1,
 symbolicText: a1,
 minDeg: 5,
 maxDeg: 85,
 radius: radM,
 normal: [0, 1, 0],
 });
 drawAngleMarker([0, y, (-2 * h) / 3], [-a / 2, 0, h], [a / 2, 0, h], 180 - 2 * degBase, {
 editableKey: 'beta',
 label: a2Sym,
 symbolicText: a2Sym,
 minDeg: 10,
 maxDeg: 170,
 radius: radM,
 normal: [0, 1, 0],
 color: 0x06b6d4,
 colorCss: dark ? '#22d3ee' : '#0891b2',
 });
 } else if (type === 'square' || type === 'rectangle') {
 const hh = type === 'square' ? a : h;
 drawAngleMarker([-a / 2, y, hh / 2], [1, 0, 0], [0, 0, -1], 90, {
 radius: Math.max(0.24, Math.min(a, hh) * 0.22),
 normal: [0, 1, 0],
 });
 } else if (type === 'rhombus') {
 const degA = (Math.atan2(a2 / 2, a / 2) * 360) / PI;
 const a1 = angSym(0, 'α');
 drawAngleMarker([0, y, 0], [1, 0, 0], [0, 0, -1], 90, {
 radius: Math.max(0.22, Math.min(a, a2) * 0.2),
 normal: [0, 1, 0],
 });
 drawAngleMarker([-a / 2, y, 0], [a / 2, 0, a2 / 2], [a / 2, 0, -a2 / 2], degA, {
 editableKey: 'alpha',
 label: a1,
 symbolicText: a1,
 minDeg: 10,
 maxDeg: 170,
 radius: Math.max(0.26, Math.min(a, a2) * 0.22),
 normal: [0, 1, 0],
 });
 } else if (type === 'trapezoid') {
 const degTrap = (Math.atan2(h, Math.max(0.05, (a - a2) / 2)) * 180) / PI;
 const a1 = angSym(0, 'α');
 drawAngleMarker([-a / 2, y, h / 2], [1, 0, 0], [(a - a2) / 2, 0, -h], degTrap, {
 editableKey: 'alpha',
 label: a1,
 symbolicText: a1,
 minDeg: 10,
 maxDeg: 89,
 radius: Math.max(0.26, Math.min(a, h) * 0.24),
 normal: [0, 1, 0],
 });
 } else if (type === 'pentagon' || type === 'hexagon') {
 const sides = type === 'pentagon' ? 5 : 6;
 const degInt = ((sides - 2) * 180) / sides;
 const Rb = a / (2 * Math.sin(PI / sides));
 const rot = type === 'pentagon' ? -PI / 2 : 0;
 const ptAt = (i) => [Rb * Math.cos((2 * PI * i) / sides + rot), y, Rb * Math.sin((2 * PI * i) / sides + rot)];
 const p0 = ptAt(0), p1 = ptAt(1), p2 = ptAt(2);
 const a1 = angSym(0, 'θ');
 drawAngleMarker(p1, [p0[0] - p1[0], 0, p0[2] - p1[2]], [p2[0] - p1[0], 0, p2[2] - p1[2]], degInt, {
 editableKey: 'poly_int',
 label: a1,
 symbolicText: a1,
 minDeg: 60,
 maxDeg: 162,
 radius: Math.max(0.24, a * 0.26),
 normal: [0, 1, 0],
 });
 } else if (type === 'circular_sector') {
 const deg = Math.max(10, Math.min(350, p.angle || 90));
 const rad = (deg * PI) / 180;
 const a1 = angSym(0, 'θ');
 drawAngleMarker([0, y, 0], [1, 0, 0], [Math.cos(rad), 0, -Math.sin(rad)], deg, {
 editableKey: 'angle',
 label: a1,
 symbolicText: a1,
 minDeg: 10,
 maxDeg: 350,
 radius: Math.max(0.28, r * 0.32),
 normal: [0, 1, 0],
 });
 }
 return;
 }

 // 3. Sólidos rectos y cuerpos de revolución (90° entre altura h y base)
 const hVal = Math.max(0.4, p.h || p.a || 3);
 const refR = Math.max(0.3, Math.min(p.r || p.a || 2, hVal) * 0.24);
 if (
 type === 'cylinder' ||
 type === 'cone' ||
 type === 'cone_frustum' ||
 type === 'pyramid' ||
 type === 'pyramid_tri' ||
 type === 'pyramid_hex' ||
 type === 'pyramid_frustum' ||
 type === 'prism_tri' ||
 type === 'prism_hex' ||
 type === 'prism'
 ) {
 const isOblique = type === 'prism' && p.tilt > 0.5;
 if (isOblique) {
 const dx = hVal * Math.tan((p.tilt * PI) / 180);
 const a1 = angSym(0, 'θ');
 addAngleHelperLine([0, 0, 0], [dx, hVal, 0], 0xf59e0b);
 addAngleHelperLine([dx, 0, 0], [dx, hVal, 0], 0x10b981);
 drawAngleMarker([dx, 0, 0], [-1, 0, 0], [0, 1, 0], 90, { radius: refR });
 drawAngleMarker([0, 0, 0], [1, 0, 0], [dx, hVal, 0], 90 - p.tilt, {
 editableKey: 'tilt',
 label: a1,
 symbolicText: a1,
 minDeg: 45,
 maxDeg: 90,
 radius: refR * 1.15,
 });
 } else {
 addAngleHelperLine([0, 0, 0], [0, hVal, 0], 0x10b981);
 drawAngleMarker([0, 0, 0], [1, 0, 0], [0, 1, 0], 90, { radius: refR });
 if (type === 'cone') {
 const degCone = (Math.atan2(hVal, Math.max(0.2, p.r || 2)) * 180) / PI;
 const a1 = angSym(0, 'α');
 drawAngleMarker([p.r || 2, 0, 0], [-1, 0, 0], [-(p.r || 2), hVal, 0], degCone, {
 editableKey: 'cone_angle',
 label: a1,
 symbolicText: a1,
 minDeg: 10,
 maxDeg: 85,
 radius: refR,
 });
 }
 }
 } else if (type === 'cube') {
 const a = Math.max(0.4, p.a || 3);
 drawAngleMarker([-a / 2, 0, a / 2], [1, 0, 0], [0, 1, 0], 90, { radius: Math.max(0.24, a * 0.18) });
 }

  }

  function rebuildSizeLabels() {
    const layer = dom.sizeLabelsLayer;
    if (!layer) return;

    layer.classList.toggle('hidden', !st.showSizes);
    layer.innerHTML = '';
    projectedLabelItems = [];
    rebuildAngleMarkers();
    if (!st.showSizes) {
      closeSizeEditor();
      return;
    }


    const dark = GeoApp.state.darkMode;
    const list = [];
    const mainH = Math.max(1.2, st.params.h || st.params.a || (st.params.r ? st.params.r * 2 : 2));

    if (!st.hideBaseSolid) {
    if (st.inscribedMode) {

      const cfg = getInscribedConfig();
      const outerCol = dark ? '#38bdf8' : '#0284c7';
      const innerCol = dark ? '#fbbf24' : '#d97706';
    list.push(
        {
          id: 'main-outer',
          pos: [0, mainH * 0.85, 0],
          color: outerCol,
          source: 'formula',
          kind: 'areavol',
          parts: [
            {
              text: `V₁=${fmtExact(cfg.outerMetrics.V)} u³`,
              edit: { kind: 'main-outer', measureType: 'volume', label: 'V₁', value: cfg.outerMetrics.V, color: outerCol },
            },
          ],
        },
        {
          id: 'main-inner',
          pos: [0, Math.max(0.4, cfg.inner.finalBaseY + mainH * 0.35), 0],
          color: innerCol,
          source: 'formula',
          kind: 'areavol',
          parts: [
            {
              text: `V₂=${fmtExact(cfg.innerMetrics.V)} u³`,
              edit: { kind: 'main-inner', measureType: 'volume', label: 'V₂', value: cfg.innerMetrics.V, color: innerCol },
            },
          ],
        }
      );

    } else {
      const sm = calculateSolidMetrics(st.solidType, st.params);
      const refM = getSolidRefMeasure(st.solidType, st.params);
      const mainCol = dark ? '#7dd3fc' : '#1d4ed8';
      const accentCol = dark ? '#fbbf24' : '#d97706';
      const isXY = XY_PLANE_TYPES.has(st.solidType) && Boolean(currentXYSpec);
      const labelY = isXY
        ? Math.max(1.5, (solidCenter[1] || 1) * 2 + 0.55)
        : sm.is2D
        ? 0.32
        : Math.max(0.45, solidCenter[1] || mainH * 0.5);

      let parts;
      if (st.solidType === 'xy_segmentos') {
        parts = [
          {
            text: `L=${fmtExact(sm.P)} u`,
            edit: { kind: 'main-solid', measureType: 'length', label: 'L', value: sm.P, color: mainCol },
          },
        ];
      } else if (st.solidType === 'xy_angulos') {
        const curAng = st.params.angle || 60;
        parts = [
          {
            text: `θ=${fmtExact(curAng)}°`,
            edit: {
              kind: 'angle-edit',
              measureType: 'angle',
              editableKey: 'angle',
              label: 'θ',
              value: curAng,
              minDeg: 5,
              maxDeg: 355,
              color: mainCol,
            },
          },
        ];
      } else if (sm.is2D) {

        parts = [
          {
            text: `${refM.label}=${fmtExact(refM.value)} u`,
            edit: { kind: 'main-solid', measureType: 'length', label: refM.label, value: refM.value, color: mainCol },
          },
          {
            text: `P=${fmtExact(sm.P)} u`,
            edit: { kind: 'main-solid', measureType: 'length', label: 'P', value: sm.P, color: mainCol },
          },
          {
            text: `A=${fmtExact(sm.A)} u²`,
            edit: { kind: 'main-solid', measureType: 'area', label: 'A', value: sm.A, color: mainCol },
          },
        ];
      } else {
        parts = [
          {
            text: `${refM.label}=${fmtExact(refM.value)} u`,
            edit: { kind: 'main-solid', measureType: 'length', label: refM.label, value: refM.value, color: mainCol },
          },
          {
            text: `Aₜ=${fmtExact(sm.AT)} u²`,
            edit: { kind: 'main-solid', measureType: 'area', label: 'Aₜ', value: sm.AT, color: mainCol },
          },
          {
            text: `V=${fmtExact(sm.V)} u³`,
            edit: { kind: 'main-solid', measureType: 'volume', label: 'V', value: sm.V, color: mainCol },
          },
        ];
      }

     if (!formulaSceneHidesBase && !st.symbolicMode) {
 const mainKind =
 st.solidType === 'xy_segmentos' ? 'measure' : st.solidType === 'xy_angulos' ? 'angle' : 'areavol';
 list.push({
 id: 'main-solid',
 pos: [solidCenter[0] || 0, labelY, solidCenter[2] || 0],
 color: mainCol,
 source: 'formula',
 kind: mainKind,
 parts,
 });
 }

   // Variables limpias (abc) y valores exactos editables (123) en sólidos 3D y figuras planas del catálogo en modo base
      if (!formulaSceneHidesBase && !isXY && !st.formulaSceneMode && (st.symbolicMode || st.formulaTex || st.formulaTitle)) {
        const t = st.solidType;
        const pp = st.params;
        const fi = currentFormulaIntent || {};
        const iv = Array.isArray(fi.vars) ? fi.vars : [];
        const pickV = (cands, fb) => (typeof fi.pickVar === 'function' ? fi.pickVar(cands, fb) : cands.find((c) => iv.includes(c)) || fb);
        const emeraldCol = dark ? '#34d399' : '#059669';
        const roseCol = '#f43f5e';
        const pushDim = (pos, symText, numVal, col = mainCol, paramKey = null, scaleOnEdit = false) => {
          const text = st.symbolicMode ? symText : `${symText}=${fmtExact(numVal)}`;
          const edit =
            !st.symbolicMode && Number.isFinite(numVal) && numVal > 1e-6
              ? paramKey
                ? { kind: 'param-edit', paramKey, measureType: 'length', label: symText, value: numVal, color: col }
                : scaleOnEdit
                ? { kind: 'main-solid', measureType: 'length', label: symText, value: numVal, color: col }
                : null
              : null;
          list.push({ id: `sym-solid-${list.length}`, pos, color: col, source: 'formula', kind: 'measure', parts: [{ text, edit }] });
        };


        if (t === 'cube') {
          const a = pp.a || 3;
          pushDim([0, -0.22, a / 2 + 0.15], pickV(['a', 'L', 'l'], 'a'), a, mainCol, 'a');
          if (st.highlightFeature === 'diagonal' || iv.includes('D') || iv.includes('d')) {
            pushDim([0, a * 0.56, 0], pickV(['D', 'd'], 'D'), a * Math.sqrt(3), roseCol, null, true);
          }
        } else if (['tetrahedron', 'octahedron', 'dodecahedron', 'icosahedron'].includes(t)) {
          const a = pp.a || 3;
          pushDim([a * 0.55, 0.25, 0.2], pickV(['a', 'L'], 'a'), a, mainCol, 'a');
          if (t === 'tetrahedron' && (st.highlightFeature === 'height' || iv.includes('h') || iv.includes('H'))) {
            pushDim([0.24, (a * Math.sqrt(6)) / 6, 0], pickV(['h', 'H'], 'h'), (a * Math.sqrt(6)) / 3, emeraldCol, null, true);
          }
        } else if (t === 'cylinder') {
          const r = pp.r || 2, h = pp.h || 4;
          pushDim([r * 0.5, 0.2, 0.1], pickV(['R', 'r'], 'r'), r, accentCol, 'r');
          pushDim([r + 0.35, h * 0.5, 0], pickV(['g', 'h', 'H'], 'h'), h, emeraldCol, 'h');
        } else if (t === 'cone') {
          const r = pp.r || 2, h = pp.h || 4;
          pushDim([r * 0.5, 0.18, 0.1], pickV(['R', 'r'], 'r'), r, accentCol, 'r');
          pushDim([-0.28, h * 0.5, 0], pickV(['h', 'H'], 'h'), h, emeraldCol, 'h');
          pushDim([r * 0.58 + 0.24, h * 0.54, 0], pickV(['g', 'l'], 'g'), Math.hypot(r, h), roseCol, null, true);
        } else if (t === 'cone_frustum') {
          const r = pp.r || 2, r2 = pp.r2 || 1, h = pp.h || 4;
          pushDim([r * 0.5, 0.16, 0.1], pickV(['R', 'r₁'], 'R'), r, mainCol, 'r');
          pushDim([r2 * 0.5, h + 0.2, 0.1], pickV(['r', 'r₂'], 'r'), r2, accentCol, 'r2');
          pushDim([-0.28, h * 0.5, 0], pickV(['h', 'H'], 'h'), h, emeraldCol, 'h');
          pushDim([(r + r2) * 0.5 + 0.28, h * 0.5, 0], pickV(['g'], 'g'), Math.hypot(h, r - r2), roseCol, null, true);
        } else if (t === 'sphere' || t === 'hemisphere') {
          const r = pp.r || 2;
          const cy = t === 'sphere' ? r : 0.2;
          pushDim([r * 0.55, cy + 0.2, 0], pickV(['R', 'r'], 'R'), r, accentCol, 'r');
        } else if (t === 'spherical_cap') {
          const r = pp.r || 2, hc = Math.min(2 * r - 0.1, Math.max(0.2, pp.hCap || 1));
          pushDim([r * 0.5, r + 0.2, 0], pickV(['R', 'r'], 'R'), r, mainCol, 'r');
          pushDim([0.28, 2 * r - hc * 0.5, 0], pickV(['h', 'H'], 'h'), hc, emeraldCol, 'hCap');
        } else if (['prism', 'prism_tri', 'prism_hex', 'antiprism', 'bipyramid'].includes(t)) {
          const a = pp.a || 3, h = pp.h || 4;
          const sides = t === 'prism_tri' ? 3 : t === 'prism_hex' ? 6 : Math.max(3, Math.round(pp.n || 4));
          pushDim([a * 0.45, 0.15, a * 0.4], pickV(['a', 'L', 'b'], 'a'), a, mainCol, 'a');
          pushDim([0.32, h * 0.5, 0], pickV(['h', 'H', 'g'], 'h'), h, emeraldCol, 'h');
          if (iv.includes('ap')) pushDim([0, 0.18, a * 0.25], 'ap', a / (2 * Math.tan(Math.PI / sides)), accentCol, null, true);
        } else if (['pyramid', 'pyramid_tri', 'pyramid_hex'].includes(t)) {
          const a = pp.a || 3, h = pp.h || 4;
          const sides = t === 'pyramid_tri' ? 3 : t === 'pyramid_hex' ? 6 : Math.max(3, Math.round(pp.n || 4));
          const apB = a / (2 * Math.tan(Math.PI / sides));
          pushDim([0, 0.15, a * 0.58], pickV(['a', 'L', 'b'], 'a'), a, mainCol, 'a');
          pushDim([-0.28, h * 0.5, 0], pickV(['h', 'H'], 'h'), h, emeraldCol, 'h');
          pushDim([a * 0.35 + 0.2, h * 0.5, 0], pickV(['ap', 'Ap', 'g'], 'ap'), Math.hypot(h, apB), accentCol, null, true);
        } else if (t === 'pyramid_frustum') {
          const a = pp.a || 3, a2 = pp.a2 || 2, h = pp.h || 4;
          const sides = pp.n === 6 ? 6 : 4;
          const apDiff = Math.abs(a - a2) / (2 * Math.tan(Math.PI / sides));
          pushDim([0, 0.15, a * 0.55], pickV(['B', 'a₁', 'L'], 'a₁'), a, mainCol, 'a');
          pushDim([0, h + 0.22, a2 * 0.55], pickV(['b', 'a₂', 'l'], 'a₂'), a2, accentCol, 'a2');
          pushDim([-0.28, h * 0.5, 0], pickV(['h', 'H'], 'h'), h, emeraldCol, 'h');
          pushDim([a * 0.36 + 0.22, h * 0.5, 0], pickV(['ap', 'Ap'], 'ap'), Math.hypot(h, apDiff), roseCol, null, true);
        } else if (t === 'torus') {
          const R = pp.r || 2, rt = Math.min(pp.r2 || 1, R - 0.15);
          pushDim([R * 0.5, rt + 0.22, 0], pickV(['R'], 'R'), R, mainCol, 'r');
          pushDim([R + rt * 0.5, rt * 1.9, 0], pickV(['r'], 'r'), rt, accentCol, 'r2');
        } else if (t === 'ellipsoid') {
          const rx = pp.a || 3, ry = pp.a2 || 2, rz = pp.c || 1;
          pushDim([rx * 0.55, ry + 0.15, 0], pickV(['a'], 'a'), rx, mainCol, 'a');
          pushDim([0.22, ry * 1.55, 0], pickV(['b'], 'b'), ry, emeraldCol, 'a2');
          pushDim([0, ry + 0.15, rz * 0.65], pickV(['c'], 'c'), rz, roseCol, 'c');
        } else if (PLANE_TYPES.has(t)) {
          const a = pp.a || 3, a2 = pp.a2 || 2, h = pp.h || 3, r = pp.r || 2;
          if (t === 'circle' || t === 'circular_sector') {
            pushDim([r * 0.52, 0.18, 0.22], pickV(['R', 'r'], 'r'), r, accentCol, 'r');
          } else if (t === 'rhombus') {
            pushDim([a * 0.28, 0.18, 0.22], pickV(['D'], 'D'), a, roseCol, 'a');
            pushDim([0.22, 0.18, a2 * 0.28], pickV(['d'], 'd'), a2, emeraldCol, 'a2');
          } else if (t === 'trapezoid') {
            pushDim([0, 0.18, h * 0.5 + 0.28], pickV(['B', 'a'], 'B'), a, mainCol, 'a');
            pushDim([0, 0.18, -h * 0.5 - 0.28], pickV(['b'], 'b'), a2, accentCol, 'a2');
            pushDim([a2 * 0.5 + 0.28, 0.18, 0], pickV(['h', 'H'], 'h'), h, emeraldCol, 'h');
          } else if (t === 'rectangle' || t === 'triangle_right' || t === 'triangle_iso') {
            pushDim([0, 0.18, h * 0.5 + 0.25], pickV(['b', 'a', 'L'], 'a'), a, mainCol, 'a');
            pushDim([-a * 0.5 - 0.28, 0.18, 0], t === 'triangle_right' ? pickV(['a', 'b', 'h'], 'b') : pickV(['h', 'H'], 'h'), h, emeraldCol, 'h');
            if (t === 'triangle_right') pushDim([0.25, 0.18, -0.15], pickV(['c', 'h'], 'c'), Math.hypot(a, h), roseCol, null, true);
          } else {
            pushDim([0, 0.18, a * 0.55 + 0.2], pickV(['a', 'L', 'l'], 'a'), a, mainCol, 'a');
            if (t === 'pentagon' || t === 'hexagon') {
              const sides = t === 'pentagon' ? 5 : 6;
              pushDim([0.25, 0.18, 0], pickV(['ap', 'r'], 'ap'), a / (2 * Math.tan(Math.PI / sides)), emeraldCol, null, true);
            }
          }
        }
      }

      // Etiquetas de aristas/vértices de figuras planas XY (con soporte limpio abc | 123 editable)
      if (!formulaSceneHidesBase && isXY && currentXYSpec.labels && currentXYSpec.labels.length) {
        const customMap = !st.formulaTex && st.formulaLabels && !Array.isArray(st.formulaLabels) && typeof st.formulaLabels === 'object'
          ? st.formulaLabels
          : null;
        const customArr = !st.formulaTex && Array.isArray(st.formulaLabels) ? st.formulaLabels : null;
        let arrIdx = 0;
        const xyParamKey = (lbKey) => {
          if (!lbKey) return null;
          if (st.solidType === 'xy_segmentos') {
            if (lbKey === 'ab') return 'a';
            if (lbKey === 'bc') return 'a2';
            if (lbKey === 'cd') return 'c';
            return null;
          }
          if (st.solidType === 'xy_triangulo_rect') {
            if (lbKey === 'a') return 'a';
            if (lbKey === 'b') return 'h';
            return null;
          }
          if (st.solidType === 'xy_triangulo_oblicuo') {
            if (lbKey === 'a') return 'a';
            if (lbKey === 'b') return 'a2';
            if (lbKey === 'c') return 'c';
            if (lbKey === 'h') return 'h';
            return null;
          }
          if (st.solidType === 'xy_trapecio') {
            if (lbKey === 'B') return 'a';
            if (lbKey === 'b') return 'a2';
            if (lbKey === 'h') return 'h';
            return null;
          }
          if (st.solidType === 'xy_cuadrilatero') {
            if (lbKey === 'a' || lbKey === 'D') return 'a';
            if (lbKey === 'b' || lbKey === 'd') return 'a2';
            if (lbKey === 'h') return 'h';
            return null;
          }
          if (st.solidType === 'xy_poligono' && lbKey === 'n') return 'n';
          if (lbKey === 'a' || lbKey === 'h' || lbKey === 'r' || lbKey === 'r2') return lbKey;
          return null;
        };

        currentXYSpec.labels.forEach((lb, idx) => {
          // Los ángulos se muestran con su arco y etiqueta editable desde drawAngleMarker
          if (lb.key === 'angle' || lb.key === 'beta') return;
          let txt = lb.text;
          if (st.symbolicMode && (lb.kind === 'measure' || lb.key === 'n')) {
            const eqIdx = String(txt).indexOf('=');
            const rawSym = eqIdx > 0 ? String(txt).slice(0, eqIdx).trim() : lb.key || txt;
            if (lb.key === 'h' && currentFormulaIntent && currentFormulaIntent.hasTrig) {
              const angSym = (currentFormulaIntent.angles && currentFormulaIntent.angles[0]) || 'θ';
              txt = `h = b·sen ${angSym}`;
            } else {
              txt = rawSym;
            }
          } else if (customMap && lb.key && customMap[lb.key] !== undefined && customMap[lb.key] !== null) {
            const val = customMap[lb.key];
            txt = typeof val === 'number' ? fmtExact(val) : String(val);
          } else if (customArr && lb.kind === 'measure' && arrIdx < customArr.length) {
            const item = customArr[arrIdx++];
            if (typeof item === 'string') txt = item;
            else if (typeof item === 'number') txt = fmtExact(item);
            else if (item && typeof item === 'object') {
              txt = item.text || `${item.label || ''}=${typeof item.value === 'number' ? fmtExact(item.value) : item.value || ''}`;
            }
          }
          const pKey = !st.symbolicMode && (lb.kind === 'measure' || lb.key === 'n') ? xyParamKey(lb.key) : null;
          const pVal = pKey ? st.params[pKey] : null;
          const col = lb.kind === 'vertex' ? accentCol : mainCol;
                    list.push({
            id: `xy-lbl-${idx}`,
            pos: lb.pos,
            color: col,
            source: 'formula',
            kind: lb.kind === 'vertex' ? 'vertex' : 'measure',
            parts: [
              {
                text: txt,
                edit:
                  pKey && Number.isFinite(pVal) && pVal > 1e-6
                    ? { kind: 'param-edit', paramKey: pKey, measureType: 'length', label: lb.key, value: pVal, color: col }
                    : null,
              },
            ],
          });
        });
      } else if (!formulaSceneHidesBase && !isXY && !st.symbolicMode && !st.formulaTex && st.formulaLabels) {

        // Etiquetas personalizadas en sólidos 3D (array o mapa clave-valor)
        const entries = Array.isArray(st.formulaLabels)
          ? st.formulaLabels.map((it, i) =>
              typeof it === 'object' && it !== null
                ? {
                    text: it.text || `${it.label || `L${i + 1}`}=${typeof it.value === 'number' ? fmtExact(it.value) : it.value || ''}`,
                    pos: Array.isArray(it.pos) ? it.pos : null,
                  }
                : { text: typeof it === 'number' ? fmtExact(it) : String(it), pos: null }
            )
          : typeof st.formulaLabels === 'object'
          ? Object.entries(st.formulaLabels).map(([k, v]) => ({
              text: `${k}=${typeof v === 'number' ? fmtExact(v) : String(v)}`,
              pos: null,
            }))
          : [];

        const baseX = Math.max(1.2, (st.params.a || st.params.r || 2) * 0.72);
        entries.slice(0, 6).forEach((entry, idx) => {
          const pos = entry.pos || [
            idx % 2 === 0 ? baseX : -baseX,
            Math.max(0.4, mainH * (0.25 + 0.25 * Math.floor(idx / 2))),
            0,
          ];
                    list.push({
            id: `f-lbl-${idx}`,
            pos,
            color: accentCol,
            source: 'formula',
            kind: inferFormulaLabelKind(entry.text),
            parts: [{ text: entry.text }],
          });
        });
      }
    }
    }

    const scx = solidCenter ? solidCenter[0] : 0;
    const scy = solidCenter ? solidCenter[1] : 1.5;
    const scz = solidCenter ? solidCenter[2] : 0;

    for (const el of st.geoElements) {
      const badgeText = formatGeoElementBadgeText(el);
      if (!badgeText) continue;
      const safeEditLabel = sanitizeBuilderVar(el.label) || getGeoElementMeta(el).prefix;

      if (el.kind === 'point') {
        list.push({
          id: el.id,
          pos: [el.pos[0], el.pos[1] + 0.28, el.pos[2]],
          color: el.color,
          source: 'builder',
          kind: 'vertex',
          parts: [{ text: badgeText }],
        });
      } else if (el.kind === 'segment') {
        const [p1, p2] = el.points;
        const mx = (p1[0] + p2[0]) / 2;
        const my = (p1[1] + p2[1]) / 2;
        const mz = (p1[2] + p2[2]) / 2;
        let lblPos;
        if (el.isPerp) {
          lblPos = [mx + (mx >= scx ? 0.36 : -0.36), my, mz];
        } else {
          const dx = mx - scx;
          const dy = my - scy;
          const dz = mz - scz;
          const dl = Math.hypot(dx, dy, dz);
          lblPos = dl > 0.08
            ? [mx + (dx / dl) * 0.28, my + (dy / dl) * 0.2 + 0.12, mz + (dz / dl) * 0.28]
            : [mx, my + 0.28, mz];
        }
        const geomVal = getGeoElementMeasuredValue(el);
        const canEdit = !el.hasCustomValue && Number.isFinite(geomVal) && geomVal > 1e-6;
        list.push({
          id: el.id,
          pos: lblPos,
          color: el.color,
          source: 'builder',
          kind: 'measure',
          parts: [
            canEdit
              ? {
                  text: badgeText,
                  edit: { kind: 'geo-segment', elId: el.id, measureType: 'length', label: safeEditLabel, value: geomVal, color: el.color },
                }
              : { text: badgeText },
          ],
        });
      } else if (el.kind === 'polygon') {
        const cnt = el.points.length || 1;
        const cx = el.points.reduce((s, p) => s + p[0], 0) / cnt;
        const cy = el.points.reduce((s, p) => s + p[1], 0) / cnt;
        const cz = el.points.reduce((s, p) => s + p[2], 0) / cnt;
        let ox = 0, oy = 0.24, oz = 0;
        if (el.points.length >= 3) {
          const [p0, p1, p2] = el.points;
          const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
          const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
          let nx = uy * vz - uz * vy;
          let ny = uz * vx - ux * vz;
          let nz = ux * vy - uy * vx;
          const nl = Math.hypot(nx, ny, nz);
          if (nl > 1e-4) {
            nx /= nl; ny /= nl; nz /= nl;
            if (nx * (cx - scx) + ny * (cy - scy) + nz * (cz - scz) < 0) {
              nx = -nx; ny = -ny; nz = -nz;
            }
            ox = nx * 0.24; oy = ny * 0.24; oz = nz * 0.24;
          }
        }
        const geomVal = getGeoElementMeasuredValue(el);
        const canEdit = !el.hasCustomValue && Number.isFinite(geomVal) && geomVal > 1e-6;
        list.push({
          id: el.id,
          pos: [cx + ox, cy + oy, cz + oz],
          color: el.color,
          source: 'builder',
          kind: 'areavol',
          parts: [
            canEdit
              ? {
                  text: badgeText,
                  edit: { kind: 'geo-polygon', elId: el.id, measureType: 'area', label: safeEditLabel, value: geomVal, color: el.color },
                }
              : { text: badgeText },
          ],
        });
      } else if (el.kind === 'angle' && el.points && el.points.length === 3) {
        const [A, V, B] = el.points;
        const va = [A[0] - V[0], A[1] - V[1], A[2] - V[2]];
        const vb = [B[0] - V[0], B[1] - V[1], B[2] - V[2]];
        const la = Math.hypot(va[0], va[1], va[2]) || 1;
        const lb = Math.hypot(vb[0], vb[1], vb[2]) || 1;
        const ua = [va[0] / la, va[1] / la, va[2] / la];
        const ub = [vb[0] / lb, vb[1] / lb, vb[2] / lb];
        let bx = ua[0] + ub[0];
        let by = ua[1] + ub[1];
        let bz = ua[2] + ub[2];
        const bl = Math.hypot(bx, by, bz);
        if (bl > 1e-4) {
          bx /= bl;
          by /= bl;
          bz /= bl;
        } else {
          bx = -ua[1];
          by = ua[0];
          bz = 0;
          const pl = Math.hypot(bx, by, bz) || 1;
          bx /= pl;
          by /= pl;
          bz /= pl;
        }
        const dist = Math.max(0.45, Math.min(1.05, Math.min(la, lb) * 0.45));
        list.push({
          id: el.id,
          pos: [V[0] + bx * dist, V[1] + by * dist, V[2] + bz * dist],
          color: el.color,
          source: 'builder',
          kind: 'angle',
          parts: [{ text: badgeText }],
        });
      } else if (el.kind === 'volume') {
        const s = getGeoVolumeHeight(el);
        const geomVal = getGeoElementMeasuredValue(el);
        const canEdit = !el.hasCustomValue && Number.isFinite(geomVal) && geomVal > 1e-6;
        list.push({
          id: el.id,
          pos: [el.pos[0], el.pos[1] + (s <= 4 ? s + 0.28 : s * 0.55), el.pos[2]],
          color: el.color,
          source: 'builder',
          kind: 'areavol',
          parts: [
            canEdit
              ? {
                  text: badgeText,
                  edit: { kind: 'geo-volume', elId: el.id, measureType: 'volume', label: safeEditLabel, value: geomVal, color: el.color },
                }
              : { text: badgeText },
          ],
        });
      }
    }

    if (!st.hideBaseSolid) {
      for (const fLbl of formulaExtraLabels) {
        const fTxt = (fLbl.parts && fLbl.parts[0] && fLbl.parts[0].text) || '';
        list.push({
          ...fLbl,
          source: fLbl.source || 'formula',
          kind: fLbl.kind || inferFormulaLabelKind(fTxt),
        });
      }
      for (const angItem of currentAngleLabels) {
        list.push({
          ...angItem,
          source: angItem.source || 'formula',
          kind: angItem.kind || 'angle',
        });
      }
    }


    const visibleList = list.filter((item) => shouldShowLabel(item.source || 'formula', item.kind || 'measure'));

    for (const item of visibleList) {

      const badge = document.createElement('div');
      badge.className = 'size-label-badge';

      badge.style.display = 'none';
      badge.style.opacity = '0';
      badge.style.borderColor = item.color;
      badge.style.maxWidth = 'none';
      badge.style.width = 'max-content';
      badge.style.overflow = 'visible';
      badge.style.textOverflow = 'clip';
      badge.style.whiteSpace = 'nowrap';
      const hasEditable = item.parts.some((p) => p.edit);
      if (hasEditable) {
        badge.style.pointerEvents = 'auto';
        badge.addEventListener('pointerdown', (e) => e.stopPropagation());
        badge.addEventListener('pointerup', (e) => e.stopPropagation());
      }

      item.parts.forEach((part, idx) => {
        if (idx > 0) {
          const sep = document.createElement('span');
          sep.textContent = ' · ';
          sep.style.opacity = '0.55';
          badge.appendChild(sep);
        }
        const sp = document.createElement('span');
        sp.textContent = formatCleanSubscripts(part.text);
        sp.style.color = item.color;
        if (part.edit) {
          sp.style.cursor = 'pointer';
          sp.style.textDecoration = 'underline dotted';
          sp.style.textUnderlineOffset = '2px';
          sp.title = 'Toca para editar medida';
          sp.addEventListener('click', (e) => {
            e.stopPropagation();
            openSizeEditor(part.edit, sp);
          });
        }
        badge.appendChild(sp);
      });

      layer.appendChild(badge);
      projectedLabelItems.push({ pos: item.pos, el: badge, kind: item.kind || 'measure' });
    }
  }


  /* ==================== CAPTURA LIMPIA DE ARISTAS ==================== */

  function captureClean() {
    if (!renderer || !scene || !camera) return null;
    const prevBg = scene.background;
    const prevAlpha = renderer.getClearAlpha();
        const prevHelpersVis = helpersGroup ? helpersGroup.visible : true;
    const prevAnglesVis = anglesGroup ? anglesGroup.visible : false;
    const prevSnapVis = snapMesh ? snapMesh.visible : false;
    const savedVis = [];
    const savedOp = [];

    scene.background = null;
    renderer.setClearAlpha(0);
    if (helpersGroup) helpersGroup.visible = false;
    if (anglesGroup) anglesGroup.visible = false;
    if (snapMesh) snapMesh.visible = false;


    scene.traverse((o) => {
      if (o.userData && o.userData.hideOnCleanCapture && o.visible) {
        savedVis.push(o);
        o.visible = false;
      } else if (o.userData && o.userData.isEdgeLine && o.material) {
        savedOp.push([o.material, o.material.opacity]);
        o.material.opacity = 1;
      }
    });

    renderer.clear();
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');

    for (const o of savedVis) o.visible = true;
    for (const [m, op] of savedOp) m.opacity = op;
        if (helpersGroup) helpersGroup.visible = prevHelpersVis;
    if (anglesGroup) anglesGroup.visible = prevAnglesVis;
    if (snapMesh) snapMesh.visible = prevSnapVis;
    scene.background = prevBg;

        renderer.setClearAlpha(prevAlpha);
    renderer.render(scene, camera);
    return dataUrl;
  }

  /* ==================== CAPTURA 100% VECTORIAL CON AUTO-RECORTE ==================== */

  function captureVector() {
    if (!THREE || !scene || !camera || !dom.threeContainer) return null;

    const vw =
      dom.threeContainer.clientWidth ||
      (renderer && renderer.domElement ? renderer.domElement.clientWidth : 600) ||
      600;
    const vh =
      dom.threeContainer.clientHeight ||
      (renderer && renderer.domElement ? renderer.domElement.clientHeight : 500) ||
      500;

    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);

    const COS_DIHEDRAL = Math.cos((22 * Math.PI) / 180);
    const camPos = new THREE.Vector3();
    camera.getWorldPosition(camPos);

    const toColorStr = (c, fallback = '#2563eb') => {
      if (c === undefined || c === null) return fallback;
      if (typeof c === 'string') return c;
      if (typeof c === 'number') return `#${(c & 0xffffff).toString(16).padStart(6, '0')}`;
      if (c && typeof c.getHexString === 'function') return `#${c.getHexString()}`;
      return fallback;
    };

    const tmpProj = new THREE.Vector3();
    const projectWorld = (v) => {
      tmpProj.copy(v).project(camera);
      if (!Number.isFinite(tmpProj.x) || !Number.isFinite(tmpProj.y) || tmpProj.z > 1 || tmpProj.z < -1) {
        return null;
      }
      return {
        x: (tmpProj.x * 0.5 + 0.5) * vw,
        y: (-tmpProj.y * 0.5 + 0.5) * vh,
      };
    };

    const rawFills = [];
    const rawLines = [];
    const lineBuckets = new Map();
    const dotMap = new Map();
    const pendingMeshes = [];
    const rootSet = new Set([solidsGroup, formulaExtrasGroup, geoGroup, anglesGroup]);

    const addDot2D = (x, y, color, prio = 2) => {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const key = `${Math.round(x * 0.5)}_${Math.round(y * 0.5)}`;
      const prev = dotMap.get(key);
      if (!prev || prio > prev.prio) {
        dotMap.set(key, { x, y, color, prio });
      }
    };

    const addLine2D = (x1, y1, x2, y2, color, dashed, isAngle, dedupe = false) => {
      if (!Number.isFinite(x1) || !Number.isFinite(y1) || !Number.isFinite(x2) || !Number.isFinite(y2)) return;
      if (Math.hypot(x2 - x1, y2 - y1) < 0.35) return;

      const bx = Math.floor((x1 + x2) / 16);
      const by = Math.floor((y1 + y2) / 16);

      if (dedupe) {
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            const arr = lineBuckets.get(`${bx + dx}_${by + dy}`);
            if (!arr) continue;
            for (let i = 0; i < arr.length; i++) {
              const l = arr[i];
              const sameFwd = Math.hypot(l.x1 - x1, l.y1 - y1) < 2.2 && Math.hypot(l.x2 - x2, l.y2 - y2) < 2.2;
              const sameRev = Math.hypot(l.x1 - x2, l.y1 - y2) < 2.2 && Math.hypot(l.x2 - x1, l.y2 - y1) < 2.2;
              if (sameFwd || sameRev) return;
            }
          }
        }
      }

      const seg = { x1, y1, x2, y2, color, dashed: Boolean(dashed), isAngle: Boolean(isAngle) };
      rawLines.push(seg);
      const bKey = `${bx}_${by}`;
      let arr = lineBuckets.get(bKey);
      if (!arr) {
        arr = [];
        lineBuckets.set(bKey, arr);
      }
      arr.push(seg);
    };

    const getSiblingEdgeColor = (mesh, fallbackColor) => {
      const parent = mesh.parent;
      if (!parent || rootSet.has(parent) || !parent.children) return fallbackColor;
      for (let i = 0; i < parent.children.length; i++) {
        const ch = parent.children[i];
        if (ch !== mesh && ch.visible && (ch.isLineSegments || ch.isLine) && ch.userData && ch.userData.isEdgeLine) {
          const m = Array.isArray(ch.material) ? ch.material[0] : ch.material;
          if (m && m.color) return toColorStr(m.color, fallbackColor);
        }
      }
      return fallbackColor;
    };

    // Extrae la línea central exacta de arcos finos creados con TorusGeometry (createGlowingArc / xySpec.arcs / addCircle2D)
    const extractThinTorusArc = (mesh, color, isAngle) => {
      const geom = mesh.geometry;
      const params = geom && geom.parameters;
      const posAttr = geom && geom.attributes && geom.attributes.position;
      if (!params || !posAttr) return false;
      const rSeg = params.radialSegments || 8;
      const tSeg = params.tubularSegments || 32;
      if (posAttr.count !== (rSeg + 1) * (tSeg + 1)) return false;

      const avg = new THREE.Vector3();
      const tmp = new THREE.Vector3();
      let prev = null;
      for (let i = 0; i <= tSeg; i++) {
        avg.set(0, 0, 0);
        for (let j = 0; j < rSeg; j++) {
          tmp.fromBufferAttribute(posAttr, j * (tSeg + 1) + i);
          avg.add(tmp);
        }
        avg.divideScalar(rSeg).applyMatrix4(mesh.matrixWorld);
        const sp = projectWorld(avg);
        if (prev && sp) addLine2D(prev.x, prev.y, sp.x, sp.y, color, false, isAngle, false);
        prev = sp;
      }
      return true;
    };

    // Recorre grupos visibles recolectando vecRod, vecDot, Line/LineSegments y aplazando Meshes para deduplicar siluetas
    const walkVisible = (obj, isAngle) => {
      if (!obj || !obj.visible) return;
      if (obj === helpersGroup || obj === handlesGroup || obj === snapMesh) return;

      const ud = obj.userData || {};

      // 1. Barras vectoriales (createGlowingRod)
      if (ud.vecRod) {
        const w1 = ud.vecRod.p1.clone().applyMatrix4(obj.matrixWorld);
        const w2 = ud.vecRod.p2.clone().applyMatrix4(obj.matrixWorld);
        const s1 = projectWorld(w1);
        const s2 = projectWorld(w2);
        const col = toColorStr(ud.vecRod.color);
        if (s1 && s2) {
          addLine2D(s1.x, s1.y, s2.x, s2.y, col, false, isAngle, false);
          addDot2D(s1.x, s1.y, col, 1);
          addDot2D(s2.x, s2.y, col, 1);
        }
        return;
      }

      // 2. Puntos vectoriales explícitos (vecDot)
      if (ud.vecDot) {
        const wp = new THREE.Vector3();
        obj.getWorldPosition(wp);
        const sp = projectWorld(wp);
        if (sp) addDot2D(sp.x, sp.y, toColorStr(ud.vecDot.color), 2);
        return;
      }

      // 3. Aristas y líneas (LineSegments / Line)
      if (obj.isLineSegments || obj.isLine) {
        if (ud.skipVecMesh) return;
        const geom = obj.geometry;
        const posAttr = geom && geom.attributes && geom.attributes.position;
        if (!posAttr || posAttr.count < 2) return;
        const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        if (mat && mat.visible === false) return;
        if (mat && mat.transparent && mat.opacity <= 0.02) return;

        const color = toColorStr(mat && mat.color, '#1d4ed8');
        const dashed = Boolean(mat && (mat.isLineDashedMaterial || mat.type === 'LineDashedMaterial'));
        const idxAttr = geom.index;
        const count = idxAttr ? idxAttr.count : posAttr.count;
        const vA = new THREE.Vector3();
        const vB = new THREE.Vector3();

        if (obj.isLineSegments) {
          for (let i = 0; i + 1 < count; i += 2) {
            const ia = idxAttr ? idxAttr.getX(i) : i;
            const ib = idxAttr ? idxAttr.getX(i + 1) : i + 1;
            vA.fromBufferAttribute(posAttr, ia).applyMatrix4(obj.matrixWorld);
            vB.fromBufferAttribute(posAttr, ib).applyMatrix4(obj.matrixWorld);
            const s1 = projectWorld(vA);
            const s2 = projectWorld(vB);
            if (s1 && s2) addLine2D(s1.x, s1.y, s2.x, s2.y, color, dashed, isAngle, false);
          }
        } else {
          let prev = null;
          let first = null;
          for (let i = 0; i < count; i++) {
            const idx = idxAttr ? idxAttr.getX(i) : i;
            vA.fromBufferAttribute(posAttr, idx).applyMatrix4(obj.matrixWorld);
            const sp = projectWorld(vA);
            if (i === 0) first = sp;
            if (prev && sp) addLine2D(prev.x, prev.y, sp.x, sp.y, color, dashed, isAngle, false);
            prev = sp;
          }
          if (obj.isLineLoop && prev && first) {
            addLine2D(prev.x, prev.y, first.x, first.y, color, dashed, isAngle, false);
          }
        }
        return;
      }

      // 4. Mallas (Mesh) sin skipVecMesh
      if (obj.isMesh) {
        if (ud.skipVecMesh) return;
        const geom = obj.geometry;
        const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        if (!geom || !mat || mat.visible === false || mat.wireframe) return;

        // Arcos delgados (createGlowingArc, xySpec.arcs, addCircle2D) -> curva vectorial limpia
        if (geom.type === 'TorusGeometry' && geom.parameters && geom.parameters.tube <= 0.08) {
          if (extractThinTorusArc(obj, toColorStr(mat.color), isAngle)) return;
        }
        // Esferas diminutas de extremos (ej. extremos de createGlowingArc o centro interior) -> punto vectorial
        if (geom.type === 'SphereGeometry' && geom.parameters && geom.parameters.radius <= 0.12) {
          const wp = new THREE.Vector3();
          obj.getWorldPosition(wp);
          const sp = projectWorld(wp);
          if (sp) addDot2D(sp.x, sp.y, toColorStr(mat.color), 2);
          return;
        }

        pendingMeshes.push({ mesh: obj, isAngle });
        return;
      }

      if (obj.children && obj.children.length) {
        for (let i = 0; i < obj.children.length; i++) {
          walkVisible(obj.children[i], isAngle);
        }
      }
    };

    const roots = [
      [solidsGroup, false],
      [formulaExtrasGroup, false],
      [geoGroup, false],
      [st.showSizes && st.sizeFilters.srcFormula && st.sizeFilters.typeAngles ? anglesGroup : null, true],
    ];

    for (let r = 0; r < roots.length; r++) {
      if (roots[r][0]) walkVisible(roots[r][0], roots[r][1]);
    }

    // Procesar mallas: bordes de silueta reales respecto a cámara, aristas con diedro > 22° y rellenos suaves
    const processMesh = (mesh, isAngle) => {
      const geom = mesh.geometry;
      const posAttr = geom && geom.attributes && geom.attributes.position;
      if (!posAttr || posAttr.count < 3) return;
      const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const effOpacity = mat.transparent ? (Number.isFinite(mat.opacity) ? mat.opacity : 1) : 1;
      const fillColor = toColorStr(mat.color, '#2563eb');
      const edgeColor = getSiblingEdgeColor(mesh, fillColor);

      // Transformar vértices a espacio mundial y soldar espacialmente (resuelve costuras UV y geometrías no indexadas)
      const vCount = posAttr.count;
      const rawWorld = new Array(vCount);
      let bMinX = Infinity, bMinY = Infinity, bMinZ = Infinity;
      let bMaxX = -Infinity, bMaxY = -Infinity, bMaxZ = -Infinity;

      for (let i = 0; i < vCount; i++) {
        const wv = new THREE.Vector3().fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld);
        rawWorld[i] = wv;
        if (wv.x < bMinX) bMinX = wv.x;
        if (wv.y < bMinY) bMinY = wv.y;
        if (wv.z < bMinZ) bMinZ = wv.z;
        if (wv.x > bMaxX) bMaxX = wv.x;
        if (wv.y > bMaxY) bMaxY = wv.y;
        if (wv.z > bMaxZ) bMaxZ = wv.z;
      }

      const diag = Math.hypot(bMaxX - bMinX, bMaxY - bMinY, bMaxZ - bMinZ);
      if (diag < 1e-5) return;
      const invWeld = 1 / Math.max(1e-4, diag * 1e-4);

      const weldMap = new Map();
      const canonVerts = [];
      const canonIdx = new Int32Array(vCount);
      for (let i = 0; i < vCount; i++) {
        const wv = rawWorld[i];
        const wk = `${Math.round(wv.x * invWeld)},${Math.round(wv.y * invWeld)},${Math.round(wv.z * invWeld)}`;
        let cid = weldMap.get(wk);
        if (cid === undefined) {
          cid = canonVerts.length;
          weldMap.set(wk, cid);
          canonVerts.push(wv);
        }
        canonIdx[i] = cid;
      }

      const projCanon = new Array(canonVerts.length);
      for (let i = 0; i < canonVerts.length; i++) {
        projCanon[i] = projectWorld(canonVerts[i]);
      }

      const idxAttr = geom.index;
      const indexCount = idxAttr ? idxAttr.count : vCount;
      const tris = [];
      const edgeMap = new Map();

      for (let i = 0; i + 2 < indexCount; i += 3) {
        const r0 = idxAttr ? idxAttr.getX(i) : i;
        const r1 = idxAttr ? idxAttr.getX(i + 1) : i + 1;
        const r2 = idxAttr ? idxAttr.getX(i + 2) : i + 2;
        const i0 = canonIdx[r0];
        const i1 = canonIdx[r1];
        const i2 = canonIdx[r2];
        if (i0 === i1 || i1 === i2 || i2 === i0) continue;

        const p0 = canonVerts[i0];
        const p1 = canonVerts[i1];
        const p2 = canonVerts[i2];
        const e1x = p1.x - p0.x, e1y = p1.y - p0.y, e1z = p1.z - p0.z;
        const e2x = p2.x - p0.x, e2y = p2.y - p0.y, e2z = p2.z - p0.z;
        let nx = e1y * e2z - e1z * e2y;
        let ny = e1z * e2x - e1x * e2z;
        let nz = e1x * e2y - e1y * e2x;
        const nLenSq = nx * nx + ny * ny + nz * nz;
        if (nLenSq < 1e-12) continue;
        const invLen = 1 / Math.sqrt(nLenSq);
        nx *= invLen; ny *= invLen; nz *= invLen;

        const cx = (p0.x + p1.x + p2.x) / 3;
        const cy = (p0.y + p1.y + p2.y) / 3;
        const cz = (p0.z + p1.z + p2.z) / 3;
        const dotCam = nx * (camPos.x - cx) + ny * (camPos.y - cy) + nz * (camPos.z - cz);
        const tIdx = tris.length;
        tris.push({ i0, i1, i2, nx, ny, nz, front: dotCam > 0 });

        const triEdges = [[i0, i1], [i1, i2], [i2, i0]];
        for (let k = 0; k < 3; k++) {
          const u = triEdges[k][0];
          const v = triEdges[k][1];
          const a = u < v ? u : v;
          const b = u < v ? v : u;
          const ek = `${a}_${b}`;
          let rec = edgeMap.get(ek);
          if (!rec) {
            rec = { a, b, tris: [tIdx] };
            edgeMap.set(ek, rec);
          } else {
            rec.tris.push(tIdx);
          }
        }
      }

      // A) Bordes de silueta reales + aristas con ángulo diedro > 22° (no sobre rellenos puros de ángulos)
      if (!isAngle) {
        edgeMap.forEach((rec) => {
          let include = false;
          if (rec.tris.length === 1) {
            include = true;
          } else {
            const tA = tris[rec.tris[0]];
            const tB = tris[rec.tris[1]];
            const isSil = tA.front !== tB.front;
            const dotN = tA.nx * tB.nx + tA.ny * tB.ny + tA.nz * tB.nz;
            if (isSil || dotN < COS_DIHEDRAL) include = true;
          }
          if (!include) return;
          const s1 = projCanon[rec.a];
          const s2 = projCanon[rec.b];
          if (s1 && s2) addLine2D(s1.x, s1.y, s2.x, s2.y, edgeColor, false, false, true);
        });
      }

      // B) Rellenos suaves visibles (opacidad <= 0.16) proyectando contornos exteriores sin costuras internas
      if (effOpacity > 0.05 && tris.length > 0) {
        const fillOpacity = Number(Math.min(0.16, Math.max(0.05, isAngle ? effOpacity : effOpacity * 0.42)).toFixed(3));

        // Corona circular completa (RingGeometry 360°): emitir segmentos radiales para preservar el hueco central
        if (
          geom.type === 'RingGeometry' &&
          geom.parameters &&
          geom.parameters.thetaLength >= Math.PI * 1.99 &&
          geom.parameters.phiSegments === 1
        ) {
          const segs = geom.parameters.thetaSegments || 32;
          const stride = segs + 1;
          if (posAttr.count >= stride * 2) {
            for (let i = 0; i < segs; i++) {
              const q0 = projCanon[canonIdx[i]];
              const q1 = projCanon[canonIdx[i + 1]];
              const q2 = projCanon[canonIdx[stride + i + 1]];
              const q3 = projCanon[canonIdx[stride + i]];
              if (q0 && q1 && q2 && q3) {
                rawFills.push({ pts: [q0, q1, q2, q3], color: fillColor, opacity: fillOpacity });
              }
            }
            return;
          }
        }

        let visTris = tris.filter((t) => t.front);
        if (visTris.length === 0 && mat.side === THREE.DoubleSide) {
          visTris = tris;
        }
        if (visTris.length === 0) return;

        // Cancelar aristas compartidas entre triángulos visibles para extraer el contorno exterior limpio
        const dirEdges = new Map();
        const addDirEdge = (u, v) => {
          const rev = `${v}_${u}`;
          const rc = dirEdges.get(rev);
          if (rc && rc > 0) {
            if (rc === 1) dirEdges.delete(rev);
            else dirEdges.set(rev, rc - 1);
          } else {
            const fk = `${u}_${v}`;
            dirEdges.set(fk, (dirEdges.get(fk) || 0) + 1);
          }
        };

        for (let i = 0; i < visTris.length; i++) {
          const t = visTris[i];
          const p0 = projCanon[t.i0];
          const p1 = projCanon[t.i1];
          const p2 = projCanon[t.i2];
          if (!p0 || !p1 || !p2) continue;
          const cross2 = (p1.x - p0.x) * (p2.y - p0.y) - (p1.y - p0.y) * (p2.x - p0.x);
          if (Math.abs(cross2) < 1e-3) continue;
          if (cross2 > 0) {
            addDirEdge(t.i0, t.i1);
            addDirEdge(t.i1, t.i2);
            addDirEdge(t.i2, t.i0);
          } else {
            addDirEdge(t.i0, t.i2);
            addDirEdge(t.i2, t.i1);
            addDirEdge(t.i1, t.i0);
          }
        }

        const outMap = new Map();
        dirEdges.forEach((cnt, key) => {
          const sep = key.indexOf('_');
          const u = Number(key.slice(0, sep));
          const v = Number(key.slice(sep + 1));
          let list = outMap.get(u);
          if (!list) {
            list = [];
            outMap.set(u, list);
          }
          for (let c = 0; c < cnt; c++) list.push(v);
        });

        const loops = [];
        let hasHole = false;
        while (outMap.size > 0) {
          const start = outMap.keys().next().value;
          const loopIdx = [start];
          let curr = start;
          let steps = 0;
          while (steps++ < 4096) {
            const nexts = outMap.get(curr);
            if (!nexts || !nexts.length) {
              outMap.delete(curr);
              break;
            }
            const nxt = nexts.pop();
            if (nexts.length === 0) outMap.delete(curr);
            if (nxt === start) break;
            loopIdx.push(nxt);
            curr = nxt;
          }
          if (loopIdx.length >= 3) {
            const pts = [];
            for (let k = 0; k < loopIdx.length; k++) {
              const sp = projCanon[loopIdx[k]];
              if (sp) pts.push(sp);
            }
            if (pts.length >= 3) {
              let area2 = 0;
              for (let k = 0; k < pts.length; k++) {
                const a = pts[k];
                const b = pts[(k + 1) % pts.length];
                area2 += a.x * b.y - b.x * a.y;
              }
              if (area2 < -4) hasHole = true;
              else if (area2 > 4) loops.push(pts);
            }
          }
        }

        // Si el contorno tiene hueco interior (ej. toro), evitar tapar el agujero central con un relleno sólido
        if (!hasHole) {
          for (let i = 0; i < loops.length; i++) {
            rawFills.push({ pts: loops[i], color: fillColor, opacity: fillOpacity });
          }
        }
      }
    };

    for (let i = 0; i < pendingMeshes.length; i++) {
      processMesh(pendingMeshes[i].mesh, pendingMeshes[i].isAngle);
    }

    // 5. Etiquetas visibles (projectedLabelItems)
    const rawLabels = [];
    if (st.showSizes && projectedLabelItems.length) {
      const lblVec = new THREE.Vector3();
      const defaultLblCol = GeoApp.state.darkMode ? '#f1f5f9' : '#0f172a';
      for (let i = 0; i < projectedLabelItems.length; i++) {
        const item = projectedLabelItems[i];
        if (!item || !item.el || item.el.style.display === 'none') continue;
        const text = (item.el.textContent || '').trim();
        if (!text) continue;
        lblVec.set(item.pos[0], item.pos[1], item.pos[2]);
        const sp = projectWorld(lblVec);
        if (!sp) continue;
        const firstSpan = item.el.querySelector('span');
        const color =
          (firstSpan && firstSpan.style.color) ||
          item.el.style.borderColor ||
          defaultLblCol;
        const lw = item.el.offsetWidth || Math.max(24, text.length * 7.2 + 12);
        const lh = item.el.offsetHeight || 20;
        rawLabels.push({
          x: sp.x,
          y: sp.y,
          text,
          color,
          kind: item.kind || 'measure',
          source: item.source || 'formula',
          _w: lw,
          _h: lh,
        });
      }
    }

    // Resolución simple de colisiones 2D entre etiquetas capturadas (margen 7px)
    if (rawLabels.length > 1) {
      const GAP = 7;
      rawLabels.sort((a, b) => a.y - b.y);
      const placed = [];
      for (let i = 0; i < rawLabels.length; i++) {
        const cur = rawLabels[i];
        let tries = 0;
        while (tries < 8) {
          let hit = null;
          for (let j = 0; j < placed.length; j++) {
            const p = placed[j];
            const ox = (cur._w + p._w) * 0.5 + GAP - Math.abs(cur.x - p.x);
            const oy = (cur._h + p._h) * 0.5 + GAP - Math.abs(cur.y - p.y);
            if (ox > 0 && oy > 0) {
              hit = { p, oy };
              break;
            }
          }
          if (!hit) break;
          const dir = cur.y >= hit.p.y ? 1 : -1;
          cur.y += dir * (hit.oy + 1);
          tries++;
        }
        placed.push(cur);
      }
    }

    const rawDots = Array.from(dotMap.values());

    // 6. Auto-recorte compacto (Tight Bounding Box) únicamente sobre geometría y etiquetas reales
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const expandBB = (x, y) => {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    };

    for (let i = 0; i < rawLines.length; i++) {
      const l = rawLines[i];
      expandBB(l.x1, l.y1);
      expandBB(l.x2, l.y2);
    }
    for (let i = 0; i < rawFills.length; i++) {
      const pts = rawFills[i].pts;
      for (let j = 0; j < pts.length; j++) expandBB(pts[j].x, pts[j].y);
    }
    for (let i = 0; i < rawDots.length; i++) {
      const d = rawDots[i];
      expandBB(d.x - 4, d.y - 4);
      expandBB(d.x + 4, d.y + 4);
    }
    for (let i = 0; i < rawLabels.length; i++) {
      const lb = rawLabels[i];
      const hw = lb._w * 0.5;
      const hh = lb._h * 0.5;
      expandBB(lb.x - hw, lb.y - hh);
      expandBB(lb.x + hw, lb.y + hh);
    }

    if (!Number.isFinite(minX) || !Number.isFinite(minY)) return null;

    const rawW = Math.max(1, maxX - minX);
    const rawH = Math.max(1, maxY - minY);
    const pad = Math.max(12, Math.round(Math.max(rawW, rawH) * 0.05));
    const ox = minX - pad;
    const oy = minY - pad;
    const r2 = (n) => Math.round(n * 100) / 100;

    return {
      kind: 'vector',
      width: r2(rawW + pad * 2),
      height: r2(rawH + pad * 2),
      fills: rawFills.map((f) => ({
        pts: f.pts.map((pt) => ({ x: r2(pt.x - ox), y: r2(pt.y - oy) })),
        color: f.color,
        opacity: f.opacity,
      })),
      lines: rawLines.map((l) => ({
        x1: r2(l.x1 - ox),
        y1: r2(l.y1 - oy),
        x2: r2(l.x2 - ox),
        y2: r2(l.y2 - oy),
        color: l.color,
        dashed: l.dashed,
        isAngle: l.isAngle,
      })),
      dots: rawDots.map((d) => ({
        x: r2(d.x - ox),
        y: r2(d.y - oy),
        color: d.color,
      })),
      labels: rawLabels.map((lb) => ({
        x: r2(lb.x - ox),
        y: r2(lb.y - oy),
        text: lb.text,
        color: lb.color,
        kind: lb.kind,
        source: lb.source,
      })),
    };
  }

  /* ==================== RAYCASTING E IMÁN DE FRACCIONES ==================== */


  function getGeoVolumeSnapData(el) {
    const pts = [];
    const edges = [];
    if (!el || el.kind !== 'volume') return { pts, edges };
    const d = getGeoVolEffectiveDims(el);
    const [px, py, pz] = el.pos;
    const hVol = getGeoVolumeHeight(el);
    const addPt = (x, y, z, label, prio) => pts.push({ pos: [px + x, py + y, pz + z], label, prio });
    const addEdge = (a, b) => {
      const pa = [px + a[0], py + a[1], pz + a[2]];
      const pb = [px + b[0], py + b[1], pz + b[2]];
      edges.push([pa, pb]);
      pts.push({ pos: [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, (pa[2] + pb[2]) / 2], label: 'Punto medio', prio: 2 });
    };

    addPt(0, 0, 0, 'Centro de cara', 3);
    addPt(0, hVol / 2, 0, 'Centro', 3);
    addPt(0, hVol, 0, el.shape === 'cone' || el.shape === 'pyramid' || el.shape === 'tetrahedron' || el.shape === 'octahedron' ? 'Vértice' : 'Centro de cara', el.shape === 'cone' || el.shape === 'pyramid' || el.shape === 'tetrahedron' || el.shape === 'octahedron' ? 1 : 3);

    const addBoxRing = (hx, hz, y) => [
      [-hx, y, -hz], [hx, y, -hz], [hx, y, hz], [-hx, y, hz],
    ];
    const addPolyRing = (sides, rad, y, rot = 0) => {
      const ring = [];
      for (let i = 0; i < sides; i++) {
        const ang = (2 * Math.PI * i) / sides + rot;
        ring.push([rad * Math.cos(ang), y, rad * Math.sin(ang)]);
      }
      return ring;
    };

    if (el.shape === 'cube' || el.shape === 'cuboid') {
      const hx = d.a / 2;
      const hz = (el.shape === 'cuboid' ? d.b : d.a) / 2;
      const bot = addBoxRing(hx, hz, 0);
      const top = addBoxRing(hx, hz, hVol);
      bot.forEach((v) => addPt(v[0], v[1], v[2], 'Vértice', 1));
      top.forEach((v) => addPt(v[0], v[1], v[2], 'Vértice', 1));
      for (let i = 0; i < 4; i++) {
        addEdge(bot[i], bot[(i + 1) % 4]);
        addEdge(top[i], top[(i + 1) % 4]);
        addEdge(bot[i], top[i]);
      }
    } else if (el.shape === 'prism_tri' || el.shape === 'prism_hex') {
      const sides = el.shape === 'prism_tri' ? 3 : 6;
      const rad = el.shape === 'prism_tri' ? d.a / Math.sqrt(3) : d.a;
      const bot = addPolyRing(sides, rad, 0, 0);
      const top = addPolyRing(sides, rad, d.h, 0);
      bot.forEach((v) => addPt(v[0], v[1], v[2], 'Vértice', 1));
      top.forEach((v) => addPt(v[0], v[1], v[2], 'Vértice', 1));
      for (let i = 0; i < sides; i++) {
        addEdge(bot[i], bot[(i + 1) % sides]);
        addEdge(top[i], top[(i + 1) % sides]);
        addEdge(bot[i], top[i]);
      }
    } else if (el.shape === 'pyramid' || el.shape === 'tetrahedron') {
      const sides = el.shape === 'pyramid' ? 4 : 3;
      const rad = el.shape === 'pyramid' ? d.a / Math.SQRT2 : d.a / Math.sqrt(3);
      const rot = el.shape === 'pyramid' ? Math.PI / 4 : 0;
      const bot = addPolyRing(sides, rad, 0, rot);
      const apex = [0, d.h, 0];
      bot.forEach((v) => addPt(v[0], v[1], v[2], 'Vértice', 1));
      for (let i = 0; i < sides; i++) {
        addEdge(bot[i], bot[(i + 1) % sides]);
        addEdge(bot[i], apex);
      }
    } else if (el.shape === 'pyramid_frustum') {
      const R1 = d.a / Math.SQRT2;
      const R2 = d.a2 / Math.SQRT2;
      const bot = addPolyRing(4, R1, 0, Math.PI / 4);
      const top = addPolyRing(4, R2, d.h, Math.PI / 4);
      bot.forEach((v) => addPt(v[0], v[1], v[2], 'Vértice', 1));
      top.forEach((v) => addPt(v[0], v[1], v[2], 'Vértice', 1));
      for (let i = 0; i < 4; i++) {
        addEdge(bot[i], bot[(i + 1) % 4]);
        addEdge(top[i], top[(i + 1) % 4]);
        addEdge(bot[i], top[i]);
      }
    } else if (el.shape === 'octahedron') {
      const R = d.a / Math.SQRT2;
      const midY = (d.a * Math.SQRT2) / 2;
      const mid = addPolyRing(4, R, midY, 0);
      const bot = [0, 0, 0];
      const top = [0, d.a * Math.SQRT2, 0];
      addPt(bot[0], bot[1], bot[2], 'Vértice', 1);
      mid.forEach((v) => addPt(v[0], v[1], v[2], 'Vértice', 1));
      for (let i = 0; i < 4; i++) {
        addEdge(mid[i], mid[(i + 1) % 4]);
        addEdge(mid[i], top);
        addEdge(mid[i], bot);
      }
    } else if (el.shape === 'cylinder' || el.shape === 'cone' || el.shape === 'cone_frustum') {
      const r1 = d.r;
      const r2 = el.shape === 'cone_frustum' ? d.r2 : el.shape === 'cylinder' ? d.r : 0;
      [[r1, 0], [-r1, 0], [0, r1], [0, -r1]].forEach(([x, z]) => addPt(x, 0, z, 'Punto notable', 3));
      if (r2 > 0) {
        [[r2, 0], [-r2, 0], [0, r2], [0, -r2]].forEach(([x, z]) => addPt(x, d.h, z, 'Punto notable', 3));
      }
    } else if (el.shape === 'sphere' || el.shape === 'hemisphere') {
      const cy = el.shape === 'sphere' ? d.r : 0;
      [[d.r, 0], [-d.r, 0], [0, d.r], [0, -d.r]].forEach(([x, z]) => addPt(x, cy, z, 'Punto notable', 3));
    }
    return { pts, edges };
  }

  function getSnapTargets(excludeElIds = null) {
    const points = [];
    const edges = [];

    if (!st.hideBaseSolid) {
      for (const a of solidAnchors) {
        const p = a.prio <= 0 || a.label === 'Vértice' ? 1 : a.label === '1/2' ? 2 : a.label === 'Centro' || a.label === 'Centro cara' ? 3 : 4;
        const lbl = p === 1 ? 'Vértice' : p === 2 ? 'Punto medio' : p === 3 ? 'Centro de cara' : a.label;
        points.push({ pos: a.pos, label: lbl, prio: p });
      }
    }

    for (const el of st.geoElements) {
      if (excludeElIds && excludeElIds.has(el.id)) continue;
      if (el.kind === 'point' && Array.isArray(el.pos)) {
        points.push({ pos: el.pos, label: 'Vértice', prio: 1 });
      } else if (el.kind === 'segment' && el.points && el.points.length === 2) {
        const [p1, p2] = el.points;
        points.push({ pos: p1, label: 'Vértice', prio: 1 });
        points.push({ pos: p2, label: 'Vértice', prio: 1 });
        points.push({ pos: [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2], label: 'Punto medio', prio: 2 });
        edges.push([p1, p2]);
      } else if (el.kind === 'polygon' && Array.isArray(el.points) && el.points.length >= 3) {
        let cx = 0, cy = 0, cz = 0;
        const n = el.points.length;
        for (let i = 0; i < n; i++) {
          const p1 = el.points[i];
          const p2 = el.points[(i + 1) % n];
          cx += p1[0]; cy += p1[1]; cz += p1[2];
          points.push({ pos: p1, label: 'Vértice', prio: 1 });
          points.push({ pos: [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2], label: 'Punto medio', prio: 2 });
          edges.push([p1, p2]);
        }
        points.push({ pos: [cx / n, cy / n, cz / n], label: 'Centro de cara', prio: 3 });
      } else if (el.kind === 'angle' && Array.isArray(el.points)) {
        el.points.forEach((pt) => points.push({ pos: pt, label: 'Vértice', prio: 1 }));
      } else if (el.kind === 'volume') {
        const vData = getGeoVolumeSnapData(el);
        for (const vp of vData.pts) points.push(vp);
        for (const ve of vData.edges) edges.push(ve);
      }
    }

    for (const dp of st.draftPoints) {
      points.push({ pos: dp, label: 'Vértice', prio: 1 });
    }

    return { points, edges };
  }

  function showSnapAtWorldPos(pos, label, snapped = true) {
    if (!THREE || !camera || !dom.threeContainer || !pos) return;
    if (snapMesh) {
      snapMesh.visible = true;
      snapMesh.position.set(pos[0], pos[1], pos[2]);
      snapMesh.material.color.setHex(snapped ? 0xf59e0b : 0x10b981);
    }
    if (dom.snapMarker && dom.snapLabel) {
      const rect = dom.threeContainer.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const proj = new THREE.Vector3(pos[0], pos[1], pos[2]).project(camera);
        if (proj.z <= 1 && proj.z >= -1 && Number.isFinite(proj.x) && Number.isFinite(proj.y)) {
          const sx = (proj.x * 0.5 + 0.5) * rect.width;
          const sy = (-proj.y * 0.5 + 0.5) * rect.height;
          dom.snapMarker.style.opacity = '1';
          dom.snapMarker.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
          dom.snapLabel.textContent = label;
          dom.snapLabel.style.backgroundColor = snapped ? '#f59e0b' : '#10b981';
        }
      }
    }
  }

  function findBestMagneticSnap(worldPos, excludeElIds = null) {
    if (!st.moveVertexSnap || !THREE || !camera || !worldPos) return null;
    const wv = new THREE.Vector3(worldPos[0], worldPos[1], worldPos[2]);
    const distCam = camera.position.distanceTo(wv);
    const threshold = Math.max(0.25, Math.min(0.65, distCam * 0.042));

    const { points, edges } = getSnapTargets(excludeElIds);
    let best = null;
    let bestScore = Infinity;

    for (const cand of points) {
      const d = Math.hypot(cand.pos[0] - worldPos[0], cand.pos[1] - worldPos[1], cand.pos[2] - worldPos[2]);
      if (d <= threshold) {
        const score = d + cand.prio * 0.045;
        if (score < bestScore) {
          bestScore = score;
          best = { pos: [...cand.pos], label: cand.label, prio: cand.prio };
        }
      }
    }
    if (best) return best;

    const edgeThresh = threshold * 0.72;
    for (const [a, b] of edges) {
      const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
      const len2 = abx * abx + aby * aby + abz * abz;
      if (len2 < 1e-6) continue;
      let t = ((worldPos[0] - a[0]) * abx + (worldPos[1] - a[1]) * aby + (worldPos[2] - a[2]) * abz) / len2;
      t = Math.max(0, Math.min(1, t));
      let edgeLbl = 'Arista';
      for (const frac of [0.25, 1 / 3, 2 / 3, 0.75]) {
        if (Math.abs(t - frac) < 0.06) {
          t = frac;
          edgeLbl = frac === 0.25 ? '1/4 arista' : frac === 0.75 ? '3/4 arista' : frac < 0.5 ? '1/3 arista' : '2/3 arista';
          break;
        }
      }
      const px = a[0] + abx * t;
      const py = a[1] + aby * t;
      const pz = a[2] + abz * t;
      const d = Math.hypot(px - worldPos[0], py - worldPos[1], pz - worldPos[2]);
      if (d <= edgeThresh) {
        const score = d + 4 * 0.045;
        if (score < bestScore) {
          bestScore = score;
          best = { pos: [px, py, pz], label: edgeLbl, prio: 4 };
        }
      }
    }
    if (best) return best;

    if (st.showGrid && Math.abs(worldPos[1]) <= threshold * 0.85 && Math.abs(worldPos[0]) <= 12 && Math.abs(worldPos[2]) <= 12) {
      const gx = Math.round(worldPos[0] * 2) / 2;
      const gz = Math.round(worldPos[2] * 2) / 2;
      const d = Math.hypot(gx - worldPos[0], worldPos[1], gz - worldPos[2]);
      if (d <= threshold * 0.85) {
        return { pos: [gx, 0, gz], label: 'Malla', prio: 5 };
      }
    }
    return null;
  }

    function hideSnapPreview() {
    if (snapMesh) snapMesh.visible = false;
    if (dom.snapMarker) dom.snapMarker.style.opacity = '0';
  }

  function resolveSnap(clientX, clientY, opts = null) {
    if (!THREE || !camera || !dom.threeContainer) return null;

    const rect = dom.threeContainer.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const ndc = new THREE.Vector2((px / rect.width) * 2 - 1, -(py / rect.height) * 2 + 1);
    if (!Number.isFinite(ndc.x) || !Number.isFinite(ndc.y)) return null;

        const ignoreElIds = opts && opts.ignoreElIds ? opts.ignoreElIds : null;
    const targets = [];
    const collect = (grp) => {
      if (!grp || !grp.visible) return;
      grp.traverse((o) => {

        if (o.isMesh && o.visible && o.userData && o.userData.pickable) {
          if (ignoreElIds && o.userData.geoElId && ignoreElIds.has(o.userData.geoElId)) return;
          targets.push(o);
        }
      });
    };
    collect(solidsGroup);
    collect(geoGroup);


    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, camera);
    const hits = targets.length ? raycaster.intersectObjects(targets, false) : [];
    const isInt = st.interiorMode;

    const proj = new THREE.Vector3();
    const worldPt = new THREE.Vector3();
    const maxPx = isInt ? 26 : 22;
    let bestAnchor = null;
    let bestScore = Infinity;

    const testCandidate = (pos, label, prio) => {
      worldPt.set(pos[0], pos[1], pos[2]);
      const distCam = camera.position.distanceTo(worldPt);
      if (!isInt && hits.length && distCam > hits[0].distance + 0.28) return;
      if (!isInt && !hits.length && prio > 1) return;
      proj.copy(worldPt).project(camera);
      if (proj.z > 1 || !Number.isFinite(proj.x)) return;
      const sx = (proj.x * 0.5 + 0.5) * rect.width;
      const sy = (-proj.y * 0.5 + 0.5) * rect.height;
      const dPx = Math.hypot(sx - px, sy - py);
      if (dPx <= maxPx) {
        const score = dPx + prio * 1.6;
        if (score < bestScore) {
          bestScore = score;
          bestAnchor = { pos: [...pos], screenX: sx, screenY: sy, label, snapped: true };
        }
      }
    };

    const ig = opts && opts.ignorePos ? opts.ignorePos : null;
    if (st.moveVertexSnap) {
      const { points: snapTargets } = getSnapTargets(ignoreElIds);
      for (const stg of snapTargets) {
        if (ig && Math.hypot(stg.pos[0] - ig[0], stg.pos[1] - ig[1], stg.pos[2] - ig[2]) < 1e-3) continue;
        testCandidate(stg.pos, stg.label, stg.prio);
      }
    }
    if (bestAnchor) return bestAnchor;

    if (st.hideBaseSolid && !hits.length) {
      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const out = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(groundPlane, out) && Math.abs(out.x) <= 12 && Math.abs(out.z) <= 12) {
        const gx = st.moveVertexSnap ? Math.round(out.x * 2) / 2 : out.x;
        const gz = st.moveVertexSnap ? Math.round(out.z * 2) / 2 : out.z;

        worldPt.set(gx, 0, gz);
        proj.copy(worldPt).project(camera);
        if (proj.z <= 1 && Number.isFinite(proj.x) && Number.isFinite(proj.y)) {
          return {
            pos: [gx, 0, gz],
            screenX: (proj.x * 0.5 + 0.5) * rect.width,
            screenY: (-proj.y * 0.5 + 0.5) * rect.height,
            label: st.moveVertexSnap ? 'Malla' : 'Plano',
            snapped: Boolean(st.moveVertexSnap),
          };
        }
      }
      return null;
    }

    if (isInt) {

      if (hits.length >= 2) {
        const pMid = hits[0].point.clone().add(hits[hits.length - 1].point).multiplyScalar(0.5);
        proj.copy(pMid).project(camera);
        return {
          pos: [pMid.x, pMid.y, pMid.z],
          screenX: (proj.x * 0.5 + 0.5) * rect.width,
          screenY: (-proj.y * 0.5 + 0.5) * rect.height,
          label: 'Interior',
          snapped: false,
        };
      }
      const c = new THREE.Vector3(...solidCenter);
      const planeNormal = new THREE.Vector3();
      camera.getWorldDirection(planeNormal);
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(planeNormal, c);
      const out = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(plane, out)) {
        proj.copy(out).project(camera);
        return {
          pos: [out.x, out.y, out.z],
          screenX: (proj.x * 0.5 + 0.5) * rect.width,
          screenY: (-proj.y * 0.5 + 0.5) * rect.height,
          label: 'Plano int.',
          snapped: false,
        };
      }
      return null;
    }

    if (!hits.length) return null;
    const hit = hits[0];
    const pt = hit.point.clone();
    const normal = new THREE.Vector3(0, 1, 0);
    if (hit.face) {
      const nMat = new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld);
      normal.copy(hit.face.normal).applyMatrix3(nMat).normalize();
      if (normal.dot(raycaster.ray.direction) > 0) normal.negate();
    }
    pt.addScaledVector(normal, 0.01);
    proj.copy(pt).project(camera);
    return {
      pos: [pt.x, pt.y, pt.z],
      screenX: (proj.x * 0.5 + 0.5) * rect.width,
      screenY: (-proj.y * 0.5 + 0.5) * rect.height,
      label: 'Cara',
      snapped: false,
    };
  }

  function updateSnapVisual(clientX, clientY) {
    if (!st.builderTool) {
      hideSnapPreview();
      return;
    }
    const res = resolveSnap(clientX, clientY);
    if (!res) {
      hideSnapPreview();
      return;
    }
    if (snapMesh) {
      snapMesh.visible = true;
      snapMesh.position.set(res.pos[0], res.pos[1], res.pos[2]);
      snapMesh.material.color.setHex(res.snapped ? 0xf59e0b : 0x10b981);
    }
        if (dom.snapMarker && dom.snapLabel) {
      dom.snapMarker.style.opacity = '1';
      dom.snapMarker.style.transform = `translate3d(${res.screenX.toFixed(1)}px, ${res.screenY.toFixed(1)}px, 0)`;
      dom.snapLabel.textContent = res.label;
      dom.snapLabel.style.backgroundColor = res.snapped ? '#f59e0b' : '#10b981';
    }
  }

  /* ==================== MOVIMIENTO DE VÉRTICES ==================== */

  function snapParamClean(val, minVal, maxVal) {
    let out = Math.max(minVal, Math.min(maxVal, val));
    if (st.moveVertexSnap) {
      const half = Math.round(out * 2) / 2;
      if (Math.abs(out - half) <= 0.12) out = half;
      else out = Math.round(out * 10) / 10;
    }
    return Math.max(minVal, Math.min(maxVal, out));
  }

  function collectGeoHandles() {
    const groups = [];
    const addRef = (pos, ref, color, label) => {
      for (const g of groups) {
        if (Math.hypot(g.pos[0] - pos[0], g.pos[1] - pos[1], g.pos[2] - pos[2]) < 0.025) {
          g.refs.push(ref);
          if (!g.labels.includes(label)) g.labels.push(label);
          return;
        }
      }
      groups.push({
        id: `geo-h-${groups.length}`,
        type: 'geo',
        pos: [pos[0], pos[1], pos[2]],
        color,
        labels: [label],
        refs: [ref],
      });
    };

    for (const el of st.geoElements) {
      const safeLbl = formatGeoElementBadgeText(el) || getGeoElementMeta(el).tag;
      if (el.kind === 'point') {
        addRef(el.pos, { elId: el.id, kind: 'point' }, el.color, safeLbl);
      } else if (el.kind === 'segment') {
        addRef(el.points[0], { elId: el.id, kind: 'segment', idx: 0 }, el.color, safeLbl);
        addRef(el.points[1], { elId: el.id, kind: 'segment', idx: 1 }, el.color, safeLbl);
      } else if (el.kind === 'polygon') {
          el.points = el.points.map((p) => [p[0] * k, p[1] * k, p[2] * k]);
          el.value = computePolygonArea3D(el.points);
        } else if (el.kind === 'angle' && el.points) {
          el.points = el.points.map((p) => [p[0] * k, p[1] * k, p[2] * k]);
        } else if (el.kind === 'volume') {

        addRef(el.pos, { elId: el.id, kind: 'volume' }, el.color, safeLbl);
      }
    }

    return groups.map((g) => ({
      ...g,
      label: g.labels.slice(0, 2).join('·'),
    }));
  }

  function collectSolidHandles() {
    const effType = getEffectiveType();
    const p = st.params;
    const PI = Math.PI;
    const s2 = Math.SQRT2;
    const s3 = Math.sqrt(3);
    const s6 = Math.sqrt(6);
    const out = [];
    const add = (id, label, pos, paramKind, extra = {}) => {
      out.push({ id, type: 'solid', label, pos, color: '#38bdf8', paramKind, ...extra });
    };

    if (effType === 'cube') {
      add('solid-cube-a', 'Arista (a)', [p.a / 2, p.a, p.a / 2], 'cube-a');
    } else if (effType === 'tetrahedron') {
      add('solid-tet-top', 'Vértice (a)', [0, (p.a * s6) / 3, 0], 'tet-top');
      add('solid-tet-base', 'Arista (a)', [p.a / s3, 0, 0], 'tet-base');
    } else if (effType === 'octahedron') {
      add('solid-oct-top', 'Vértice (a)', [0, p.a * s2, 0], 'oct-top');
      add('solid-oct-mid', 'Arista (a)', [p.a / s2, p.a / s2, 0], 'oct-mid');
    } else if (effType === 'dodecahedron' || effType === 'icosahedron') {
      add('solid-poly-top', 'Arista (a)', [0, Math.max(0.6, solidCenter[1] * 2), 0], 'poly-scale-a');
    } else if (effType === 'prism') {
      const sides = Math.max(3, Math.round(p.n));
      const Rb = p.a / (2 * Math.sin(PI / sides));
      const rot = sides === 4 ? PI / 4 : 0;
      const dx = st.inscribedMode ? 0 : p.h * Math.tan((p.tilt * PI) / 180);
      add('solid-prism-base', 'Arista (a)', [Rb * Math.cos(rot), 0, Rb * Math.sin(rot)], 'poly-base-a', { sides });
      add('solid-prism-top', st.inscribedMode ? 'Altura (h)' : 'Altura / Oblicuo', [dx, p.h, 0], st.inscribedMode ? 'height-only' : 'prism-top');
    } else if (effType === 'pyramid') {
      const sides = Math.max(3, Math.round(p.n));
      const Rb = p.a / (2 * Math.sin(PI / sides));
      const rot = sides === 4 ? PI / 4 : 0;
      add('solid-pyr-apex', 'Altura (h)', [0, p.h, 0], 'height-only');
      add('solid-pyr-base', 'Arista (a)', [Rb * Math.cos(rot), 0, Rb * Math.sin(rot)], 'poly-base-a', { sides });
    } else if (effType === 'pyramid_frustum') {
      const sides = p.n === 6 ? 6 : 4;
      const R1 = p.a / (2 * Math.sin(PI / sides));
      const R2 = p.a2 / (2 * Math.sin(PI / sides));
      const rot = sides === 4 ? PI / 4 : 0;
      add('solid-pf-base', 'Arista a₁', [R1 * Math.cos(rot), 0, R1 * Math.sin(rot)], 'poly-base-a', { sides });
      add('solid-pf-top', 'Arista a₂ / h', [R2 * Math.cos(rot), p.h, R2 * Math.sin(rot)], 'frustum-top-a2', { sides });
    } else if (effType === 'cylinder') {
      add('solid-cyl-top', 'Altura (h)', [0, p.h, 0], 'height-only');
      add('solid-cyl-r', 'Radio (r)', [p.r, 0, 0], 'radius-r');
    } else if (effType === 'cone') {
      add('solid-cone-apex', 'Altura (h)', [0, p.h, 0], 'height-only');
      add('solid-cone-r', 'Radio (r)', [p.r, 0, 0], 'radius-r');
    } else if (effType === 'cone_frustum') {
      add('solid-cf-r', 'Radio R', [p.r, 0, 0], 'radius-r');
      add('solid-cf-top', 'Radio r₂ / h', [p.r2, p.h, 0], 'frustum-top-r2');
    } else if (effType === 'sphere') {
      add('solid-sph-top', 'Radio (R)', [0, 2 * p.r, 0], 'sphere-top');
      add('solid-sph-eq', 'Radio (R)', [p.r, p.r, 0], 'radius-r');
    } else if (effType === 'spherical_cap') {
      const hc = Math.min(2 * p.r - 0.1, Math.max(0.2, p.hCap));
      const aCap = Math.sqrt(Math.max(0, hc * (2 * p.r - hc)));
      add('solid-cap-top', 'Radio (R)', [0, 2 * p.r, 0], 'sphere-top');
      add('solid-cap-h', 'Altura (h)', [aCap, 2 * p.r - hc, 0], 'cap-h');
    } else if (effType === 'prism_tri' || effType === 'prism_hex') {
      const sides = effType === 'prism_tri' ? 3 : 6;
      const Rb = p.a / (2 * Math.sin(PI / sides));
      add('solid-pt-base', 'Arista (a)', [Rb, 0, 0], 'poly-base-a', { sides });
      add('solid-pt-top', 'Altura (h)', [0, p.h, 0], 'height-only');
    } else if (effType === 'pyramid_tri' || effType === 'pyramid_hex') {
      const sides = effType === 'pyramid_tri' ? 3 : 6;
      const Rb = p.a / (2 * Math.sin(PI / sides));
      add('solid-py-apex', 'Altura (h)', [0, p.h, 0], 'height-only');
      add('solid-py-base', 'Arista (a)', [Rb, 0, 0], 'poly-base-a', { sides });
    } else if (effType === 'hemisphere') {
      add('solid-hemi-top', 'Radio (R)', [0, p.r, 0], 'hemi-top');
      add('solid-hemi-eq', 'Radio (R)', [p.r, 0, 0], 'radius-r');
    } else if (effType === 'ellipsoid') {
      const rx = Math.max(0.2, p.a), ry = Math.max(0.2, p.a2), rz = Math.max(0.2, p.c || 1);
      add('solid-ell-x', 'Semieje X', [rx, ry, 0], 'ell-x');
      add('solid-ell-y', 'Semieje Y', [0, 2 * ry, 0], 'ell-y');
      add('solid-ell-z', 'Semieje Z', [0, ry, rz], 'ell-z');
    } else if (effType === 'torus') {
      const R = Math.max(0.5, p.r), rt = Math.max(0.15, Math.min(p.r2, R - 0.15));
      add('solid-tor-r', 'Radio R', [R + rt, rt, 0], 'tor-r');
      add('solid-tor-rt', 'Radio tubo', [R, 2 * rt, 0], 'tor-rt');
    } else if (effType === 'antiprism' || effType === 'bipyramid') {
      const sides = Math.max(3, Math.round(p.n));
      const Rb = p.a / (2 * Math.sin(PI / sides));
      const rot = effType === 'bipyramid' && sides === 4 ? PI / 4 : 0;
      const baseY = effType === 'bipyramid' ? p.h / 2 : 0;
      add('solid-ab-base', 'Arista (a)', [Rb * Math.cos(rot), baseY, Rb * Math.sin(rot)], 'poly-base-a', { sides });
      add('solid-ab-top', 'Altura (h)', [0, p.h, 0], 'height-only');
    } else if (effType === 'square' || effType === 'triangle_eq') {
      add('solid-2d-a', 'Lado (a)', [p.a / 2, 0.02, effType === 'square' ? p.a / 2 : (p.a * s3) / 6], 'plane-a');
    } else if (effType === 'pentagon' || effType === 'hexagon') {
      const sides = effType === 'pentagon' ? 5 : 6;
      const Rb = p.a / (2 * Math.sin(PI / sides));
      const rot = effType === 'pentagon' ? -PI / 2 : 0;
      add('solid-2d-reg', 'Lado (a)', [Rb * Math.cos(rot), 0.02, Rb * Math.sin(rot)], 'poly-base-a', { sides });
    } else if (effType === 'rectangle' || effType === 'triangle_right' || effType === 'triangle_iso') {
      add('solid-2d-base', 'Base (a)', [p.a / 2, 0.02, effType === 'triangle_iso' ? p.h / 3 : p.h / 2], 'plane-a');
      add('solid-2d-h', 'Altura (h)', [effType === 'triangle_right' ? -p.a / 2 : 0, 0.02, effType === 'triangle_iso' ? (-2 * p.h) / 3 : -p.h / 2], 'plane-h');
    } else if (effType === 'rhombus') {
      add('solid-2d-D', 'Diag. D', [p.a / 2, 0.02, 0], 'plane-a');
      add('solid-2d-d', 'Diag. d', [0, 0.02, p.a2 / 2], 'plane-a2');
    } else if (effType === 'trapezoid') {
      add('solid-2d-B', 'Base B', [p.a / 2, 0.02, p.h / 2], 'plane-a');
      add('solid-2d-b', 'Base b / h', [p.a2 / 2, 0.02, -p.h / 2], 'plane-a2-h');
    } else if (effType === 'circle' || effType === 'circular_sector') {
      add('solid-2d-r', 'Radio (r)', [p.r, 0.02, 0], 'radius-r');
    }
    return out;
  }


  function rebuildVertexHandles() {
    if (!THREE || !handlesGroup) return;
    disposeObject3D(handlesGroup);
    handlesGroup.clear();
    activeHandles = [];

    const selVol = st.selectedGeoVolId
      ? st.geoElements.find((x) => x.id === st.selectedGeoVolId && x.kind === 'volume')
      : null;
    if (st.selectedGeoVolId && !selVol) st.selectedGeoVolId = null;

    if (!st.moveVertexMode && !selVol) {
      handlesGroup.visible = false;
      return;
    }

    handlesGroup.visible = true;
    const selVolHandles = selVol
      ? getGeoVolumeHandles(selVol).map((h) => ({ ...h, type: 'geo-vol' }))
      : [];
    if (st.moveVertexMode) {
      const baseHandles = st.hideBaseSolid ? collectGeoHandles() : [...collectGeoHandles(), ...collectSolidHandles()];
      activeHandles = [...selVolHandles, ...baseHandles];
    } else {
      activeHandles = selVolHandles;
    }

    const draggedId = vertexDrag ? vertexDrag.handle.id : null;

    for (const h of activeHandles) {
      const isDragged = draggedId === h.id;
      const isHover = hoverHandleId === h.id;
      const isGeoVol = h.type === 'geo-vol';
      const size = isDragged ? 0.15 : isHover ? 0.135 : isGeoVol ? 0.12 : 0.11;
      const geo =
        h.type === 'geo' || isGeoVol
          ? new THREE.SphereGeometry(size, 16, 12)
          : new THREE.OctahedronGeometry(size, 0);
      const col = isDragged ? 0xf59e0b : h.type === 'geo' || isGeoVol ? new THREE.Color(h.color) : 0x38bdf8;
      const mat = new THREE.MeshBasicMaterial({
        color: col,
        depthTest: !(st.interiorMode || isDragged || isGeoVol),
        transparent: true,
        opacity: isDragged ? 1 : 0.94,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(h.pos[0], h.pos[1], h.pos[2]);
      mesh.renderOrder = isDragged ? 28 : isGeoVol ? 26 : 24;
      mesh.userData.hideOnCleanCapture = true;

      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(size * 1.48, 14, 10),
        new THREE.MeshBasicMaterial({
          color: isDragged ? 0xfef08a : 0xffffff,
          transparent: true,
          opacity: isDragged ? 0.42 : isHover ? 0.34 : isGeoVol ? 0.28 : 0.2,
          depthWrite: false,
          depthTest: !(st.interiorMode || isDragged || isGeoVol),
        })
      );
      halo.position.copy(mesh.position);
      halo.renderOrder = 23;
      halo.userData.hideOnCleanCapture = true;
      handlesGroup.add(mesh, halo);
    }

    if (vertexDrag && st.moveAxis !== 'free' && vertexDrag.axisVec) {
      const axCol = st.moveAxis === 'x' ? 0xf43f5e : st.moveAxis === 'y' ? 0x10b981 : 0x3b82f6;
      const pA = vertexDrag.startPos.clone().addScaledVector(vertexDrag.axisVec, -8);
      const pB = vertexDrag.startPos.clone().addScaledVector(vertexDrag.axisVec, 8);
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([pA, pB]),
        new THREE.LineBasicMaterial({ color: axCol, transparent: true, opacity: 0.85, depthTest: false })
      );
      line.renderOrder = 25;
      line.userData.hideOnCleanCapture = true;
      handlesGroup.add(line);
    }
  }

  function pickVertexHandle(clientX, clientY) {
    if (!THREE || !camera || !dom.threeContainer || !activeHandles.length) return null;
    const rect = dom.threeContainer.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const ndc = new THREE.Vector2((px / rect.width) * 2 - 1, -(py / rect.height) * 2 + 1);

    // Raycasting sin traspasar cuando Modo Interior está desactivado
    let frontDist = Infinity;
    if (!st.interiorMode) {
      const targets = [];
      if (solidsGroup) {
        solidsGroup.traverse((o) => {
          if (o.isMesh && o.visible && o.userData && o.userData.pickable) targets.push(o);
        });
      }
      if (targets.length) {
        const rc = new THREE.Raycaster();
        rc.setFromCamera(ndc, camera);
        const hits = rc.intersectObjects(targets, false);
        if (hits.length) frontDist = hits[0].distance;
      }
    }

    const proj = new THREE.Vector3();
    const wpt = new THREE.Vector3();
    let best = null;
    let bestScore = Infinity;
    const maxPx = 30;

    for (const h of activeHandles) {
      wpt.set(h.pos[0], h.pos[1], h.pos[2]);
      const distCam = camera.position.distanceTo(wpt);
      if (!st.interiorMode && h.type !== 'geo-vol' && distCam > frontDist + 0.32) continue;
      proj.copy(wpt).project(camera);
      if (proj.z > 1 || !Number.isFinite(proj.x)) continue;
      const sx = (proj.x * 0.5 + 0.5) * rect.width;
      const sy = (-proj.y * 0.5 + 0.5) * rect.height;
      const dPx = Math.hypot(sx - px, sy - py);
      if (dPx <= maxPx) {
        const prioBonus = h.type === 'geo-vol' ? -8 : h.type === 'geo' ? -6 : 0;
        const score = dPx + prioBonus;
        if (score < bestScore) {
          bestScore = score;
          best = h;
        }
      }
    }
    return best;
  }

    function pickVolumeHandle(clientX, clientY) {
    if (!THREE || !camera || !dom.threeContainer || !geoGroup || !activeHandles.length) return null;
    const rect = dom.threeContainer.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    const rc = new THREE.Raycaster();
    rc.setFromCamera(ndc, camera);

    const volMeshes = [];
    geoGroup.traverse((o) => {
      if (o.isMesh && o.visible && o.userData && o.userData.geoKind === 'volume') volMeshes.push(o);
    });
    if (!volMeshes.length) return null;

    const volHits = rc.intersectObjects(volMeshes, false);
    if (!volHits.length) return null;
    const hit = volHits[0];

    // Respetar Raycasting sin traspasar si Modo Interior está apagado
    if (!st.interiorMode && solidsGroup) {
      const solidMeshes = [];
      solidsGroup.traverse((o) => {
        if (o.isMesh && o.visible && o.userData && o.userData.pickable) solidMeshes.push(o);
      });
      if (solidMeshes.length) {
        const sHits = rc.intersectObjects(solidMeshes, false);
        if (sHits.length && hit.distance > sHits[0].distance + 0.05) return null;
      }
    }

    const elId = hit.object.userData.geoElId;
    const handle = activeHandles.find(
      (h) => h.type === 'geo' && h.refs && h.refs.some((r) => r.elId === elId && r.kind === 'volume')
    );
    if (!handle) return null;
    return { handle, hitPoint: hit.point.clone() };
  }

  function pickGeoVolumeMesh(clientX, clientY) {
    if (!THREE || !camera || !dom.threeContainer || !geoGroup) return null;
    const rect = dom.threeContainer.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    const rc = new THREE.Raycaster();
    rc.setFromCamera(ndc, camera);
    const volMeshes = [];
    geoGroup.traverse((o) => {
      if (o.isMesh && o.visible && o.userData && o.userData.geoKind === 'volume') volMeshes.push(o);
    });
    if (!volMeshes.length) return null;
    const hits = rc.intersectObjects(volMeshes, false);
    if (!hits.length) return null;
    return hits[0].object.userData.geoElId || null;
  }

  function startVertexDrag(pointerId, handle, clientX, clientY, initialHitPoint = null) {
    closeSizeEditor();

    // Desactivar por completo el control de órbita/zoom y congelar la cámara
    controls.enabled = false;
    orbit.pointers.clear();
    orbit.downOrigin = null;
    orbit.mode = null;
    orbit.lastDist = null;
    orbit.lastMid = null;
    orbit.desiredSpherical = { ...orbit.spherical };
    orbit.desiredTarget = { ...orbit.target };

    const startPos = new THREE.Vector3(handle.pos[0], handle.pos[1], handle.pos[2]);
    const planeOrigin = initialHitPoint ? initialHitPoint.clone() : startPos.clone();
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const dragPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(camDir, planeOrigin);

    const grabOffset = new THREE.Vector3(0, 0, 0);
    if (dom.threeContainer && Number.isFinite(clientX) && Number.isFinite(clientY)) {
      const rect = dom.threeContainer.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const ndc = new THREE.Vector2(
          ((clientX - rect.left) / rect.width) * 2 - 1,
          -((clientY - rect.top) / rect.height) * 2 + 1
        );
        const rc = new THREE.Raycaster();
        rc.setFromCamera(ndc, camera);
        const hitStart = new THREE.Vector3();
        if (rc.ray.intersectPlane(dragPlane, hitStart)) {
          grabOffset.subVectors(startPos, hitStart);
        }
      }
    }

    const axisVec =
      st.moveAxis === 'x'
        ? new THREE.Vector3(1, 0, 0)
        : st.moveAxis === 'y'
        ? new THREE.Vector3(0, 1, 0)
        : st.moveAxis === 'z'
        ? new THREE.Vector3(0, 0, 1)
        : null;

    const ignoreElIds = new Set(handle.refs ? handle.refs.map((r) => r.elId) : []);
    if (handle.elId) ignoreElIds.add(handle.elId);

    vertexDrag = {
      pointerId,
      handle,
      startPos,
      currentPos: [...handle.pos],
      dragPlane,
      grabOffset,
      axisVec,
      ignoreElIds,
      initialParams: { ...st.params },
      startY: handle.pos[1],
    };
    rebuildVertexHandles();
    updateMoveVertexBar(`${handle.label} (${fmtExact(handle.pos[0])}, ${fmtExact(handle.pos[1])}, ${fmtExact(handle.pos[2])})`);
  }

  function applyVertexDrag(clientX, clientY) {
    if (!vertexDrag || !THREE || !camera || !dom.threeContainer) return;
    const rect = dom.threeContainer.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    const rc = new THREE.Raycaster();
    rc.setFromCamera(ndc, camera);

    // Desplazamiento estricto sobre el plano perpendicular a la cámara que pasa por el toque inicial
    const planeHit = new THREE.Vector3();
    if (!rc.ray.intersectPlane(vertexDrag.dragPlane, planeHit)) return;
    if (!Number.isFinite(planeHit.x) || !Number.isFinite(planeHit.y) || !Number.isFinite(planeHit.z)) return;
    const moved = planeHit.add(vertexDrag.grabOffset);
    if (!Number.isFinite(moved.x) || !Number.isFinite(moved.y) || !Number.isFinite(moved.z)) return;
    if (moved.length() > 22) moved.setLength(22);

    const h = vertexDrag.handle;
    let targetPos = null;
    let snapTag = '';

    if (st.moveAxis !== 'free' && vertexDrag.axisVec) {
      const u = vertexDrag.axisVec;
      const delta = Math.max(-18, Math.min(18, moved.clone().sub(vertexDrag.startPos).dot(u)));
      const p = vertexDrag.startPos.clone().addScaledVector(u, delta);
      if (st.moveVertexSnap && h.type === 'geo') {
        const axIdx = st.moveAxis === 'x' ? 0 : st.moveAxis === 'y' ? 1 : 2;
        let val = axIdx === 0 ? p.x : axIdx === 1 ? p.y : p.z;
        let bestAnchorCoord = null;
        let bestD = 0.14;
        for (const a of solidAnchors) {
          const d = Math.abs(a.pos[axIdx] - val);
          if (d < bestD) {
            bestD = d;
            bestAnchorCoord = a.pos[axIdx];
          }
        }
        if (bestAnchorCoord !== null) {
          val = bestAnchorCoord;
          snapTag = ' · Imán';
        } else {
          const half = Math.round(val * 2) / 2;
          if (Math.abs(val - half) <= 0.12) val = half;
        }
        if (axIdx === 0) p.x = val;
        else if (axIdx === 1) p.y = val;
        else p.z = val;
      }
      targetPos = [p.x, p.y, p.z];
      hideSnapPreview();
    } else if (h.type === 'geo' || h.type === 'geo-vol') {
      const candPos = [moved.x, moved.y, moved.z];
      const mag = st.moveVertexSnap ? findBestMagneticSnap(candPos, vertexDrag.ignoreElIds) : null;
      if (mag) {
        targetPos = [...mag.pos];
        snapTag = ` · ${mag.label}`;
        showSnapAtWorldPos(targetPos, mag.label, true);
      } else {
        hideSnapPreview();
        targetPos = candPos;
      }
    } else {
      hideSnapPreview();
      targetPos = [moved.x, moved.y, moved.z];
    }


    if (!targetPos) return;

    if (h.type === 'geo') {
      vertexDrag.currentPos = targetPos;
      h.pos = targetPos;
      const touchedIds = new Set();
      for (const ref of h.refs) {
        const el = st.geoElements.find((x) => x.id === ref.elId);
        if (!el) continue;
        touchedIds.add(el.id);
         if (ref.kind === 'point') el.pos = [...targetPos];
        else if (ref.kind === 'segment') el.points[ref.idx] = [...targetPos];
        else if (ref.kind === 'polygon') el.points[ref.idx] = [...targetPos];
        else if (ref.kind === 'angle') el.points[ref.idx] = [...targetPos];
        else if (ref.kind === 'volume') el.pos = [...targetPos];
      }
      for (const id of touchedIds) {
        const el = st.geoElements.find((x) => x.id === id);
        if (!el || el.hasCustomValue) continue;
        const measured = getGeoElementMeasuredValue(el);
        if (measured !== null && Number.isFinite(measured)) {
          el.value = measured;
        }
      }

      rebuildGeoGroup();
      rebuildSizeLabels();
      renderBuilderElementsList();
      updateMoveVertexBar(
        `${h.label} (${fmtExact(targetPos[0])}, ${fmtExact(targetPos[1])}, ${fmtExact(targetPos[2])})${snapTag}`
      );
      return;
    }

    if (h.type === 'geo-vol') {
      const el = st.geoElements.find((x) => x.id === h.elId && x.kind === 'volume');
      if (!el) return;
      vertexDrag.currentPos = targetPos;
      applyGeoVolumeHandleDrag(el, h.role, targetPos);
      const updated = getGeoVolumeHandles(el).find((uh) => uh.role === h.role);
      if (updated) h.pos = updated.pos;
      rebuildGeoGroup();
      rebuildSizeLabels();
      renderBuilderElementsList();
      renderVolEditor(false);
      updateMoveVertexBar(`${h.label}`);
      return;
    }

    // Arrastre de vértices paramétricos del sólido principal
    const [nx, ny, nz] = targetPos;
    const init = vertexDrag.initialParams;
    let statusTxt = '';

    if (h.paramKind === 'cube-a') {
      let newA = init.a;
      if (st.moveAxis === 'y') newA = ny;
      else if (st.moveAxis === 'x') newA = Math.abs(nx) * 2;
      else if (st.moveAxis === 'z') newA = Math.abs(nz) * 2;
      else {
        const dir = vertexDrag.startPos.clone().normalize();
        const projLen = new THREE.Vector3(nx, ny, nz).dot(dir);
        newA = init.a * (projLen / Math.max(0.1, vertexDrag.startPos.length()));
      }
      st.params.a = snapParamClean(newA, 0.5, 10);
      statusTxt = `a = ${fmtExact(st.params.a)} u`;
    } else if (h.paramKind === 'tet-top') {
      st.params.a = snapParamClean((ny * 3) / Math.sqrt(6), 0.5, 10);
      statusTxt = `a = ${fmtExact(st.params.a)} u`;
    } else if (h.paramKind === 'tet-base') {
      st.params.a = snapParamClean(Math.hypot(nx, nz) * Math.sqrt(3), 0.5, 10);
      statusTxt = `a = ${fmtExact(st.params.a)} u`;
    } else if (h.paramKind === 'oct-top') {
      st.params.a = snapParamClean(ny / Math.SQRT2, 0.5, 10);
      statusTxt = `a = ${fmtExact(st.params.a)} u`;
    } else if (h.paramKind === 'oct-mid') {
      st.params.a = snapParamClean(Math.hypot(nx, nz) * Math.SQRT2, 0.5, 10);
      statusTxt = `a = ${fmtExact(st.params.a)} u`;
    } else if (h.paramKind === 'poly-scale-a') {
      const ratio = ny / Math.max(0.2, vertexDrag.startY);
      st.params.a = snapParamClean(init.a * ratio, 0.5, 10);
      statusTxt = `a = ${fmtExact(st.params.a)} u`;
    } else if (h.paramKind === 'poly-base-a') {
      const Rnew = Math.hypot(nx, nz);
      st.params.a = snapParamClean(2 * Rnew * Math.sin(Math.PI / h.sides), 0.5, 10);
      statusTxt = `a = ${fmtExact(st.params.a)} u`;
    } else if (h.paramKind === 'height-only') {
      st.params.h = snapParamClean(ny, 0.5, 12);
      statusTxt = `h = ${fmtExact(st.params.h)} u`;
    } else if (h.paramKind === 'prism-top') {
      if (st.moveAxis !== 'x' && st.moveAxis !== 'z') {
        st.params.h = snapParamClean(ny, 0.5, 12);
      }
      if (st.moveAxis !== 'y' && st.moveAxis !== 'z') {
        const deg = (Math.atan2(Math.max(0, nx), Math.max(0.25, st.params.h)) * 180) / Math.PI;
        st.params.tilt = deg < 2.5 ? 0 : Math.min(38, Math.round(deg));
      }
      statusTxt = `h = ${fmtExact(st.params.h)} u · θ = ${st.params.tilt}°`;
    } else if (h.paramKind === 'frustum-top-a2') {
      if (st.moveAxis !== 'x' && st.moveAxis !== 'z') {
        st.params.h = snapParamClean(ny, 0.5, 12);
      }
      if (st.moveAxis !== 'y') {
        const R2 = Math.hypot(nx, nz);
        st.params.a2 = snapParamClean(2 * R2 * Math.sin(Math.PI / h.sides), 0.3, 10);
      }
      statusTxt = `a₂ = ${fmtExact(st.params.a2)} u · h = ${fmtExact(st.params.h)} u`;
    } else if (h.paramKind === 'radius-r') {
      st.params.r = snapParamClean(Math.hypot(nx, nz), 0.4, 8);
      statusTxt = `r = ${fmtExact(st.params.r)} u`;
    } else if (h.paramKind === 'sphere-top') {
      st.params.r = snapParamClean(ny / 2, 0.4, 8);
      statusTxt = `R = ${fmtExact(st.params.r)} u`;
    } else if (h.paramKind === 'frustum-top-r2') {
      if (st.moveAxis !== 'x' && st.moveAxis !== 'z') {
        st.params.h = snapParamClean(ny, 0.5, 12);
      }
      if (st.moveAxis !== 'y') {
        st.params.r2 = snapParamClean(Math.hypot(nx, nz), 0.2, 8);
      }
      statusTxt = `r₂ = ${fmtExact(st.params.r2)} u · h = ${fmtExact(st.params.h)} u`;
    } else if (h.paramKind === 'cap-h') {
      st.params.hCap = snapParamClean(2 * st.params.r - ny, 0.2, Math.max(0.3, 2 * st.params.r - 0.1));
      statusTxt = `h = ${fmtExact(st.params.hCap)} u`;
    } else if (h.paramKind === 'hemi-top') {
      st.params.r = snapParamClean(ny, 0.4, 8);
      statusTxt = `R = ${fmtExact(st.params.r)} u`;
    } else if (h.paramKind === 'ell-x') {
      st.params.a = snapParamClean(Math.abs(nx), 0.3, 8);
      statusTxt = `a = ${fmtExact(st.params.a)} u`;
    } else if (h.paramKind === 'ell-y') {
      st.params.a2 = snapParamClean(ny / 2, 0.3, 8);
      statusTxt = `b = ${fmtExact(st.params.a2)} u`;
    } else if (h.paramKind === 'ell-z') {
      st.params.c = snapParamClean(Math.abs(nz), 0.3, 8);
      statusTxt = `c = ${fmtExact(st.params.c)} u`;
    } else if (h.paramKind === 'tor-r') {
      const rt = Math.max(0.15, Math.min(st.params.r2, st.params.r - 0.15));
      st.params.r = snapParamClean(Math.hypot(nx, nz) - rt, rt + 0.2, 8);
      statusTxt = `R = ${fmtExact(st.params.r)} u`;
    } else if (h.paramKind === 'tor-rt') {
      st.params.r2 = snapParamClean(ny / 2, 0.2, Math.max(0.25, st.params.r - 0.15));
      statusTxt = `r = ${fmtExact(st.params.r2)} u`;
    } else if (h.paramKind === 'plane-a') {
      st.params.a = snapParamClean(Math.abs(nx) * 2, 0.5, 12);
      statusTxt = `a = ${fmtExact(st.params.a)} u`;
    } else if (h.paramKind === 'plane-h') {
      const mult = getEffectiveType() === 'triangle_iso' ? 1.5 : 2;
      st.params.h = snapParamClean(Math.abs(nz) * mult, 0.5, 12);
      statusTxt = `h = ${fmtExact(st.params.h)} u`;
    } else if (h.paramKind === 'plane-a2') {
      st.params.a2 = snapParamClean(Math.abs(nz) * 2, 0.4, 12);
      statusTxt = `d = ${fmtExact(st.params.a2)} u`;
    } else if (h.paramKind === 'plane-a2-h') {
      st.params.a2 = snapParamClean(Math.abs(nx) * 2, 0.4, 12);
      st.params.h = snapParamClean(Math.abs(nz) * 2, 0.5, 12);
      statusTxt = `b = ${fmtExact(st.params.a2)} u · h = ${fmtExact(st.params.h)} u`;
    }

    rebuildSolids();
    if (st.formulaSceneMode) buildFormulaScene(formulaLastPayload || {}, st.formulaSceneMode);
    rebuildSizeLabels();

    renderDimsSliders(false);
    renderMetricsUI();
    updateMoveVertexBar(statusTxt || h.label);
  }

    function endVertexDrag() {
    if (!vertexDrag) {
      controls.enabled = true;
      return;
    }
    vertexDrag = null;
    orbit.pointers.clear();
    orbit.downOrigin = null;
    orbit.mode = null;
    orbit.lastDist = null;
    orbit.lastMid = null;
    orbit.desiredSpherical = { ...orbit.spherical };
    orbit.desiredTarget = { ...orbit.target };
    controls.enabled = true;
    hideSnapPreview();
    rebuildVertexHandles();
    renderDimsSliders(true);
    updateUI();
  }


  function updateMoveVertexBar(statusOverride = null) {
    if (!moveBarEl) return;
    moveBarEl.style.display = st.moveVertexMode ? 'flex' : 'none';
    if (!st.moveVertexMode) return;

    const dark = GeoApp.state.darkMode;
    moveBarEl.style.background = dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.94)';
    moveBarEl.style.color = dark ? '#f1f5f9' : '#0f172a';
    moveBarEl.style.borderColor = dark ? 'rgba(148,163,184,0.3)' : 'rgba(148,163,184,0.45)';

    const statusEl = moveBarEl.querySelector('[data-mv-status]');
    if (statusEl) {
      statusEl.textContent = statusOverride || 'Arrastra un vértice · Toca fuera para rotar';
    }

    const axColors = { free: '#0ea5e9', x: '#f43f5e', y: '#10b981', z: '#3b82f6' };
    moveBarEl.querySelectorAll('button[data-mv-axis]').forEach((btn) => {
      const ax = btn.dataset.mvAxis;
      const active = st.moveAxis === ax;
      btn.style.background = active ? axColors[ax] : dark ? 'rgba(30,41,59,0.85)' : 'rgba(241,245,249,0.95)';
      btn.style.color = active ? '#ffffff' : dark ? '#cbd5e1' : '#334155';
    });

    const snapBtn = moveBarEl.querySelector('button[data-mv-snap]');
    if (snapBtn) {
      snapBtn.style.background = st.moveVertexSnap
        ? '#f59e0b'
        : dark
        ? 'rgba(30,41,59,0.85)'
        : 'rgba(241,245,249,0.95)';
      snapBtn.style.color = st.moveVertexSnap ? '#ffffff' : dark ? '#94a3b8' : '#64748b';
    }
  }

  function ensureMoveVertexControls() {
    // 1. Pill compacto junto a "Rayos X" en el HUD superior
    if (!dom.btnToggleMoveVertex && dom.btnToggleInterior && dom.btnToggleInterior.parentElement) {
      const btn = document.createElement('button');
      btn.id = 'btn-toggle-move-vertex';
      btn.type = 'button';
      btn.title = 'Mover vértices en 3D';
      btn.className = 'hud-pill px-2.5 gap-1.5 transition active:scale-95';
      btn.innerHTML =
        '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/></svg><span>Mover</span>';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        st.moveVertexMode = !st.moveVertexMode;
        if (st.moveVertexMode) {
          st.builderTool = null;
          st.draftPoints = [];
          hideSnapPreview();
          rebuildGeoGroup();
        } else {
          endVertexDrag();
        }
        rebuildVertexHandles();
        updateUI();
      });
      dom.btnToggleInterior.insertAdjacentElement('afterend', btn);
      dom.btnToggleMoveVertex = btn;
    }

    // 2. Mini-barra flotante contextual para ejes (Libre / X / Y / Z) e Imán
    if (!moveBarEl && dom.stage) {
      if (getComputedStyle(dom.stage).position === 'static') {
        dom.stage.style.position = 'relative';
      }
      const bar = document.createElement('div');
      bar.id = 'vertex-move-bar';
      Object.assign(bar.style, {
        position: 'absolute',
        left: '50%',
        bottom: '56px',
        transform: 'translateX(-50%)',
        zIndex: '45',
        display: 'none',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '5px',
        padding: '5px 8px',
        borderRadius: '9999px',
        border: '1px solid rgba(148,163,184,0.4)',
        boxShadow: '0 8px 22px rgba(0,0,0,0.22)',
        backdropFilter: 'blur(10px)',
        fontSize: '11px',
        maxWidth: '94%',
        pointerEvents: 'auto',
      });

      const status = document.createElement('span');
      status.dataset.mvStatus = '1';
      Object.assign(status.style, {
        fontFamily: 'monospace',
        fontWeight: '600',
        padding: '0 4px',
        whiteSpace: 'nowrap',
      });
      bar.appendChild(status);

      const mkBtn = (txt, attrs) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = txt;
        Object.entries(attrs).forEach(([k, v]) => (b.dataset[k] = v));
        Object.assign(b.style, {
          padding: '3px 7px',
          borderRadius: '9999px',
          border: 'none',
          cursor: 'pointer',
          fontWeight: '700',
          fontSize: '11px',
          lineHeight: '1.1',
          transition: 'transform 0.1s',
        });
        return b;
      };

      for (const [ax, lbl] of [['free', 'Libre'], ['x', 'X'], ['y', 'Y'], ['z', 'Z']]) {
        const b = mkBtn(lbl, { mvAxis: ax });
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          st.moveAxis = ax;
          rebuildVertexHandles();
          updateMoveVertexBar();
        });
        bar.appendChild(b);
      }

      const snapBtn = mkBtn('Imán', { mvSnap: '1' });
      snapBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        st.moveVertexSnap = !st.moveVertexSnap;
        updateMoveVertexBar();
      });
      bar.appendChild(snapBtn);

      const closeBtn = mkBtn('✕', {});
      closeBtn.style.background = 'rgba(244,63,94,0.16)';
      closeBtn.style.color = '#f43f5e';
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        st.moveVertexMode = false;
        endVertexDrag();
        rebuildVertexHandles();
        updateUI();
      });
      bar.appendChild(closeBtn);

      ['pointerdown', 'pointerup', 'click', 'wheel'].forEach((ev) => {
        bar.addEventListener(ev, (e) => e.stopPropagation());
      });

       dom.stage.appendChild(bar);
      moveBarEl = bar;
    }
  }

  /* ==================== FILTROS DEL VISOR DE TAMAÑOS ==================== */

  function positionSizesFilterPopover() {
    const pop = dom.popSizesFilter;
    const anchor = dom.sizesSplitGroup || dom.btnToggleSizes;
    if (!pop || !anchor || !dom.panel) return;
    const pRect = dom.panel.getBoundingClientRect();
    const aRect = anchor.getBoundingClientRect();
    const popW = Math.min(256, Math.max(200, pRect.width - 16));
    pop.style.width = `${popW}px`;
    const maxLeft = Math.max(8, pRect.width - popW - 8);
    const relLeft = aRect.left - pRect.left;
    const left = Math.max(8, Math.min(maxLeft, relLeft));
    const top = Math.max(8, aRect.bottom - pRect.top + 8);
    pop.style.left = `${left.toFixed(1)}px`;
    pop.style.top = `${top.toFixed(1)}px`;
  }

  function updateSizesFilterUI() {
    const f = st.sizeFilters;
    const allOn = f.srcFormula && f.srcBuilder && f.typeAngles && f.typeMeasures && f.typeAreaVol && f.typeVertices;

    if (dom.btnMenuSizesFilter) {
      const arrow = dom.btnMenuSizesFilter.querySelector('[data-sizes-arrow]');
      if (arrow) arrow.style.transform = st.openMenu === 'sizes' ? 'rotate(180deg)' : '';
      const dot = dom.btnMenuSizesFilter.querySelector('[data-sizes-dot]');
      if (dot) dot.style.display = allOn ? 'none' : 'inline-block';
    }

    const pop = dom.popSizesFilter;
    if (!pop) return;

    const isAll = allOn;
    const isClean = f.srcFormula && f.srcBuilder && f.typeAngles && f.typeMeasures && !f.typeVertices && !f.typeAreaVol;
    const isBuilderOnly = !f.srcFormula && f.srcBuilder && f.typeAngles && f.typeMeasures && f.typeAreaVol && f.typeVertices;
    const activePreset = isAll ? 'all' : isClean ? 'clean' : isBuilderOnly ? 'builder' : null;

    pop.querySelectorAll('button[data-sf-preset]').forEach((btn) => {
      const active = btn.dataset.sfPreset === activePreset;
      btn.className = `px-2 py-1 rounded-lg text-[11px] font-semibold transition truncate ${
        active
          ? 'bg-emerald-500 text-white shadow-sm'
          : 'sub-surface opacity-80 hover:opacity-100'
      }`;
    });

    pop.querySelectorAll('button[data-sf-key]').forEach((btn) => {
      const on = Boolean(f[btn.dataset.sfKey]);
      btn.className = `w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl text-[11px] font-medium transition ${
        on
          ? 'bg-sky-500/12 text-sky-600 dark:text-sky-300'
          : 'sub-surface opacity-60 hover:opacity-85'
      }`;
      const track = btn.querySelector('[data-sf-track]');
      const thumb = btn.querySelector('[data-sf-thumb]');
      if (track) {
        track.style.background = on ? '#10b981' : 'rgba(148,163,184,0.38)';
      }
      if (thumb) {
        thumb.style.transform = on ? 'translateX(12px)' : 'translateX(0px)';
      }
    });

    if (st.openMenu === 'sizes') {
      positionSizesFilterPopover();
    }
  }

  function ensureSizesFilterControls() {
    if (dom.btnMenuSizesFilter || !dom.btnToggleSizes || !dom.btnToggleSizes.parentElement) return;

    const group = document.createElement('div');
    group.id = 'sizes-split-group';
    group.className = 'hud-pill overflow-hidden p-0';
    dom.btnToggleSizes.parentElement.insertBefore(group, dom.btnToggleSizes);
    group.appendChild(dom.btnToggleSizes);
    dom.sizesSplitGroup = group;

    const arrowBtn = document.createElement('button');
    arrowBtn.id = 'btn-menu-sizes-filter';
    arrowBtn.type = 'button';
    arrowBtn.title = 'Filtrar variables del Visor de Tamaños';
    arrowBtn.setAttribute('aria-label', 'Filtrar variables del Visor de Tamaños');
    arrowBtn.innerHTML =
      '<span data-sizes-dot style="display:none;width:5px;height:5px;border-radius:9999px;background:#f59e0b;margin-right:3px;flex-shrink:0;"></span>' +
      '<span data-sizes-arrow style="display:inline-block;transition:transform 0.15s ease;line-height:1;">▾</span>';
    arrowBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      st.openMenu = st.openMenu === 'sizes' ? null : 'sizes';
      updateUI();
    });
    group.appendChild(arrowBtn);
    dom.btnMenuSizesFilter = arrowBtn;

    if (!dom.panel) return;
    if (getComputedStyle(dom.panel).position === 'static') {
      dom.panel.style.position = 'relative';
    }

    const pop = document.createElement('div');
    pop.id = 'popover-sizes-filter';
    pop.className = 'popover-card hidden';
    Object.assign(pop.style, {
      position: 'absolute',
      zIndex: '55',
      width: '256px',
      padding: '10px',
      borderRadius: '16px',
      fontSize: '12px',
      pointerEvents: 'auto',
    });

    const applyFilterChange = (mutator) => {
      closeSizeEditor();
      const wasOff = !st.showSizes;
      const prevAngles = st.sizeFilters.typeAngles;
      mutator();
      if (!st.showSizes) st.showSizes = true;
      const anglesChanged = prevAngles !== st.sizeFilters.typeAngles;
      if (XY_PLANE_TYPES.has(st.solidType) && (wasOff || anglesChanged)) {
        rebuildSolids();
      }
      rebuildSizeLabels();
      updateUI();
    };

    // Presets rápidos en 1 clic
    const presetRow = document.createElement('div');
    presetRow.className = 'grid grid-cols-3 gap-1 mb-2.5';
    const presets = [
      {
        id: 'all',
        label: 'Todo',
        apply: () => {
          st.sizeFilters.srcFormula = true;
          st.sizeFilters.srcBuilder = true;
          st.sizeFilters.typeAngles = true;
          st.sizeFilters.typeMeasures = true;
          st.sizeFilters.typeAreaVol = true;
          st.sizeFilters.typeVertices = true;
        },
      },
      {
        id: 'clean',
        label: 'Limpio',
        apply: () => {
          st.sizeFilters.srcFormula = true;
          st.sizeFilters.srcBuilder = true;
          st.sizeFilters.typeAngles = true;
          st.sizeFilters.typeMeasures = true;
          st.sizeFilters.typeAreaVol = false;
          st.sizeFilters.typeVertices = false;
        },
      },
      {
        id: 'builder',
        label: 'Solo mis trazos',
        apply: () => {
          st.sizeFilters.srcFormula = false;
          st.sizeFilters.srcBuilder = true;
          st.sizeFilters.typeAngles = true;
          st.sizeFilters.typeMeasures = true;
          st.sizeFilters.typeAreaVol = true;
          st.sizeFilters.typeVertices = true;
        },
      },
    ];
    for (const pr of presets) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.sfPreset = pr.id;
      b.textContent = pr.label;
      b.title = pr.label;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        applyFilterChange(pr.apply);
      });
      presetRow.appendChild(b);
    }
    pop.appendChild(presetRow);

    const addSection = (title, items, withTopBorder) => {
      const sec = document.createElement('div');
      sec.className = withTopBorder ? 'pt-2 mt-2 border-t border-slate-500/15' : '';
      const heading = document.createElement('div');
      heading.textContent = title;
      heading.className = 'text-[10px] font-bold uppercase tracking-wider opacity-60 mb-1.5 px-1';
      sec.appendChild(heading);

      const listWrap = document.createElement('div');
      listWrap.className = 'space-y-1';
      for (const it of items) {
        const rowBtn = document.createElement('button');
        rowBtn.type = 'button';
        rowBtn.dataset.sfKey = it.key;
        rowBtn.innerHTML =
          `<span class="truncate">${it.label}</span>` +
          '<span data-sf-track style="display:inline-flex;align-items:center;width:28px;height:16px;padding:2px;border-radius:9999px;transition:background 0.15s ease;flex-shrink:0;">' +
          '<span data-sf-thumb style="width:12px;height:12px;border-radius:9999px;background:#ffffff;box-shadow:0 1px 2px rgba(0,0,0,0.25);transition:transform 0.15s ease;"></span>' +
          '</span>';
        rowBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          applyFilterChange(() => {
            st.sizeFilters[it.key] = !st.sizeFilters[it.key];
          });
        });
        listWrap.appendChild(rowBtn);
      }
      sec.appendChild(listWrap);
      pop.appendChild(sec);
    };

    addSection(
      'Origen',
      [
        { key: 'srcFormula', label: 'Fórmula / Figura' },
        { key: 'srcBuilder', label: 'Mis trazos 3D' },
      ],
      false
    );
    addSection(
      'Tipo de variable',
      [
        { key: 'typeAngles', label: 'Ángulos °/α/x' },
        { key: 'typeMeasures', label: 'Medidas / Lados' },
        { key: 'typeAreaVol', label: 'Áreas y Volúmenes' },
        { key: 'typeVertices', label: 'Vértices y Puntos' },
      ],
      true
    );

    ['pointerdown', 'pointerup', 'wheel'].forEach((ev) => {
      pop.addEventListener(ev, (e) => e.stopPropagation());
    });

    dom.panel.appendChild(pop);
    dom.popSizesFilter = pop;
  }

  /* ==================== CONSTRUCTOR GEOMÉTRICO ==================== */



  function nextColor() {
    return getDistinctColor(st.colorSeq++);
  }

  function handleScenePick(pt) {
    if (!st.builderTool) return;
    if (st.builderTool === 'point') {
      const color = nextColor();
      st.geoElements.push({
        id: `pt-${Date.now()}-${Math.random()}`,
        kind: 'point',
        label: `P${st.geoElements.filter((e) => e.kind === 'point').length + 1}`,
        value: null,
        valueUnit: '',
        hasCustomValue: false,
        pos: pt,
        color,
      });
    } else if (st.builderTool === 'segment') {
      if (!st.draftPoints.length) {
        st.draftPoints = [pt];
      } else {
        const p1 = st.draftPoints[0];
        const dist = Math.hypot(pt[0] - p1[0], pt[1] - p1[1], pt[2] - p1[2]);
        if (dist > 0.01) {
          const color = nextColor();
          st.geoElements.push({
            id: `seg-${Date.now()}-${Math.random()}`,
            kind: 'segment',
            dashed: Boolean(st.builderDashed),
            label: `d${st.geoElements.filter((e) => e.kind === 'segment' && !e.isPerp).length + 1}`,
            points: [p1, pt],
            value: dist,
            valueUnit: ' u',
            hasCustomValue: false,
            color,
          });
        }
        st.draftPoints = [];
      }
    } else if (st.builderTool === 'angle') {
      st.draftPoints.push(pt);
      if (st.draftPoints.length === 3) {
        const [A, V, B] = st.draftPoints;
        const va = [A[0] - V[0], A[1] - V[1], A[2] - V[2]];
        const vb = [B[0] - V[0], B[1] - V[1], B[2] - V[2]];
        const la = Math.hypot(va[0], va[1], va[2]);
        const lb = Math.hypot(vb[0], vb[1], vb[2]);
        if (la > 1e-4 && lb > 1e-4) {
          const cosA = Math.max(-1, Math.min(1, (va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]) / (la * lb)));
          const deg = (Math.acos(cosA) * 180) / Math.PI;
          const color = nextColor();
          const n = st.geoElements.filter((e) => e.kind === 'angle').length + 1;
          st.geoElements.push({
            id: `ang-${Date.now()}-${Math.random()}`,
            kind: 'angle',
            label: `α${n}`,
            points: [A, V, B],
            value: deg,
            valueUnit: '°',
            hasCustomValue: false,
            color,
          });
        }
        st.draftPoints = [];
      }
    } else if (st.builderTool === 'perp') {
      if (Math.abs(pt[1]) > 0.05) {
        const H = [pt[0], 0, pt[2]];
        const color = nextColor();
        const n = st.geoElements.filter((e) => e.isPerp).length + 1;
        st.geoElements.push({
          id: `perp-${Date.now()}-${Math.random()}`,
          kind: 'segment',
          isPerp: true,
          dashed: true,
          label: `h${n}`,
          points: [pt, H],
          value: Math.abs(pt[1]),
          valueUnit: ' u',
          hasCustomValue: false,
          color,
        });
      }
    } else if (st.builderTool === 'polygon') {
      st.draftPoints.push(pt);
    } else if (st.builderTool === 'volume') {
      const color = nextColor();
      const s = clampGeoVolDim(st.builderVolSize, 1.2);
      const params = createDefaultGeoVolParams(st.builderVolShape, s);
      const vol = computeGeoVolume(st.builderVolShape, params, 1);
      const newId = `vol-${Date.now()}-${Math.random()}`;
      st.geoElements.push({
        id: newId,
        kind: 'volume',
        label: `V${st.geoElements.filter((e) => e.kind === 'volume').length + 1}`,
        shape: st.builderVolShape,
        pos: pt,
        size: s,
        params,
        scale: 1,
        value: vol,
        valueUnit: ' u³',
        hasCustomValue: false,
        color,
      });
      st.selectedGeoVolId = newId;
    }
    rebuildGeoGroup();
    rebuildSizeLabels();
    updateUI();
  }

  function finishPolygon() {
    if (st.draftPoints.length < 3) return;
    const area = computePolygonArea3D(st.draftPoints);
    const color = nextColor();
    st.geoElements.push({
      id: `poly-${Date.now()}-${Math.random()}`,
      kind: 'polygon',
      label: `A${st.geoElements.filter((e) => e.kind === 'polygon').length + 1}`,
      points: [...st.draftPoints],
      value: area,
      valueUnit: ' u²',
      hasCustomValue: false,
      color,
    });
    st.draftPoints = [];
    rebuildGeoGroup();
    rebuildSizeLabels();
    updateUI();
  }

  function applySolidProportion(ratioVal) {
    const ratio = ratioVal !== undefined && ratioVal !== null ? ratioVal : parseFraction(st.propInput);
    if (!ratio) return;
    const refMeasure = getSolidRefMeasure(getEffectiveType(), st.params);
    const len = Math.max(0.2, refMeasure.value * ratio);
    const cy = refMeasure.cy;
    const color = nextColor();

    if (st.builderTool === 'segment') {
      const p1 = st.draftPoints.length === 1 ? st.draftPoints[0] : [-len / 2, cy, 0];
      const p2 = st.draftPoints.length === 1 ? [p1[0] + len, p1[1], p1[2]] : [len / 2, cy, 0];
      st.geoElements.push({
        id: `seg-${Date.now()}-${Math.random()}`,
        kind: 'segment',
        dashed: Boolean(st.builderDashed),
        label: `d${st.geoElements.filter((e) => e.kind === 'segment' && !e.isPerp).length + 1}`,
        points: [p1, p2],
        value: len,
        valueUnit: ' u',
        hasCustomValue: false,
        color,
      });

      st.draftPoints = [];
    } else if (st.builderTool === 'polygon') {
      const hs = len / 2;
      const pts = [[-hs, cy, -hs], [hs, cy, -hs], [hs, cy, hs], [-hs, cy, hs]];
      st.geoElements.push({
        id: `poly-${Date.now()}-${Math.random()}`,
        kind: 'polygon',
        label: `A${st.geoElements.filter((e) => e.kind === 'polygon').length + 1}`,
        points: pts,
        value: len * len,
        valueUnit: ' u²',
        hasCustomValue: false,
        color,
      });
      st.draftPoints = [];
    } else if (st.builderTool === 'volume') {
      const s = clampGeoVolDim(len, 1.2);
      st.builderVolSize = s;
      const params = createDefaultGeoVolParams(st.builderVolShape, s);
      const pos = [0, Math.max(0, cy - s / 2), 0];
      const newId = `vol-${Date.now()}-${Math.random()}`;
      st.geoElements.push({
        id: newId,
        kind: 'volume',
        label: `V${st.geoElements.filter((e) => e.kind === 'volume').length + 1}`,
        shape: st.builderVolShape,
        pos,
        size: s,
        params,
        scale: 1,
        value: computeGeoVolume(st.builderVolShape, params, 1),
        valueUnit: ' u³',
        hasCustomValue: false,
        color,
      });
      st.selectedGeoVolId = newId;
    }
    rebuildGeoGroup();
    rebuildSizeLabels();
    updateUI();
  }

  /* ==================== CÁMARA Y CONTROL DE ÓRBITA ==================== */

  function triggerCamera(view) {
    if (vertexDrag || !controls.enabled) return;
    let cy = Math.max(1.2, (st.params.h || st.params.a || 3) * 0.46);
    let baseDist = 8.6;
    if (THREE && solidsGroup && solidsGroup.visible) {
      const box = new THREE.Box3().setFromObject(solidsGroup);
      if (!box.isEmpty()) {
        const sph = box.getBoundingSphere(new THREE.Sphere());
        cy = sph.center.y;
        baseDist = Math.max(8.6, sph.radius * 2.8);
      }
    }
    syncCameraBounds(baseDist * 4);
    orbit.desiredTarget = { x: 0, y: cy, z: 0 };
    if (view === 'front') orbit.desiredSpherical = { radius: baseDist, theta: 0, phi: Math.PI / 2 };
    else if (view === 'top') orbit.desiredSpherical = { radius: baseDist * 1.05, theta: 0, phi: 0.04 };
    else if (view === 'side') orbit.desiredSpherical = { radius: baseDist, theta: Math.PI / 2, phi: Math.PI / 2 };
    else orbit.desiredSpherical = { radius: baseDist, theta: Math.PI / 4, phi: Math.PI / 3 };
  }

  function frameCameraForCurrentSolid(isXY = false) {
    if (!THREE || !solidsGroup || vertexDrag) return;
    const isPlanar = Boolean(isXY || formulaSceneIsPlanar);
    const box = new THREE.Box3();
    if (solidsGroup.visible) box.expandByObject(solidsGroup);
    if (formulaExtrasGroup && formulaExtrasGroup.visible && formulaExtrasGroup.children.length) {
      box.expandByObject(formulaExtrasGroup);
    }

    if (box.isEmpty()) {
      triggerCamera(isPlanar ? 'front' : 'iso');
      return;
    }

    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const center = sphere.center;
    const size = box.getSize(new THREE.Vector3());
    const fovV = ((camera ? camera.fov : 40) * Math.PI) / 180;
    const aspect = camera && camera.aspect > 0.2 ? camera.aspect : 1;
    const fovH = 2 * Math.atan(Math.tan(fovV * 0.5) * aspect);
    const minFov = Math.min(fovV, fovH);

    // Compensación horizontal cuando la tarjeta flotante izquierda está desplegada
    const vw = dom.threeContainer ? dom.threeContainer.clientWidth : 0;
    const cardVisible = Boolean(
      formulaCardEl && !st.formulaCardDismissed && st.formulaTex && !st.formulaCardMinimized && !formulaCardPos
    );
    const cardW = cardVisible ? (formulaCardEl.offsetWidth || 240) + 16 : 0;
    const shiftFrac = cardVisible && vw >= 540 ? Math.min(0.16, (cardW * 0.48) / vw) : 0;
    const padScale = shiftFrac > 0 ? 1 / Math.max(0.72, 1 - shiftFrac * 1.4) : 1;

    const sphereDist = Math.max(1.2, sphere.radius) / Math.max(0.18, Math.sin(minFov * 0.5));
    const fitH = (Math.max(size.y, 1.6) * 0.5) / Math.tan(fovV * 0.5);
    const fitW = (Math.max(size.x, 1.6) * 0.5) / Math.tan(fovH * 0.5);
    const radius =
      Math.max(
        4.6,
        Math.max(sphereDist * (isPlanar ? 1.18 : 1.26), Math.max(fitH, fitW) * (isPlanar ? 1.48 : 1.42))
      ) * padScale;

    const nextNear = Math.max(0.05, Math.min(0.5, radius / 300));
    syncCameraBounds(radius * 4, nextNear);

    const theta = isPlanar ? 0 : Math.PI / 4;
    const phi = isPlanar ? Math.PI / 2 : Math.PI / 3;
    const visW = 2 * radius * Math.tan(fovH * 0.5);
    const shiftWorld = visW * shiftFrac;
    const rightX = Math.cos(theta);
    const rightZ = -Math.sin(theta);

    orbit.desiredTarget = {
      x: center.x - rightX * shiftWorld,
      y: center.y,
      z: isPlanar ? 0 : center.z - rightZ * shiftWorld,
    };
    orbit.desiredSpherical = { radius, theta, phi };
  }


  function formatParamsSummary(rawParams) {
    if (!rawParams || typeof rawParams !== 'object') return '';
    const skip = new Set(['paralelas', 'secante', 'partes', 'segmentos', 'tramos', 'lengths']);
    const degKeys = new Set(['angle', 'angulo', 'theta', 'alfa', 'alpha', 'beta', 'tilt']);
    const parts = [];
    for (const [k, rawVal] of Object.entries(rawParams)) {
      if (skip.has(k) || rawVal === undefined || rawVal === null || rawVal === '') continue;
      if (typeof rawVal === 'boolean' || typeof rawVal === 'object') continue;
      const v = typeof rawVal === 'number' ? rawVal : parseMathExpr(rawVal);
      if (!Number.isFinite(v)) continue;
      if (k === 'r2' && v <= 0) continue;
      const unit = degKeys.has(k) ? '°' : '';
      const lbl = formatCleanSubscripts(k === 'angle' || k === 'angulo' ? 'θ' : k === 'hCap' ? 'h' : k);
      parts.push(`${lbl}=${fmtExact(v)}${unit}`);
      if (parts.length >= 5) break;
    }
    return parts.join(' · ');
  }

  function ensureFormulaBanner() {
    if (formulaBannerEl || !dom.stage) return formulaBannerEl;
    if (getComputedStyle(dom.stage).position === 'static') {
      dom.stage.style.position = 'relative';
    }
    const pill = document.createElement('div');
    pill.id = 'formula-context-banner';
    Object.assign(pill.style, {
      position: 'absolute',
      top: 'var(--hud-top-offset, 50px)',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: '42',
      display: 'none',
      alignItems: 'center',
      gap: '8px',
      width: 'fit-content',
      maxWidth: '94%',
      padding: '4px 10px',
      borderRadius: '14px',
      border: '1px solid rgba(56,189,248,0.45)',
      boxShadow: '0 6px 18px rgba(0,0,0,0.18)',
      backdropFilter: 'blur(10px)',
      fontSize: '11px',
      lineHeight: '1.25',
      pointerEvents: 'auto',
    });

    const txtWrap = document.createElement('div');
    txtWrap.dataset.fbText = '1';
    Object.assign(txtWrap.style, {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '6px',
      overflow: 'visible',
      whiteSpace: 'normal',
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '×';
    closeBtn.title = 'Ocultar aviso';
    Object.assign(closeBtn.style, {
      border: 'none',
      background: 'rgba(148,163,184,0.2)',
      color: 'inherit',
      borderRadius: '9999px',
      width: '18px',
      height: '18px',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      fontWeight: '700',
      fontSize: '13px',
      flexShrink: '0',
      lineHeight: '1',
    });

    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      st.formulaBannerDismissed = true;
      updateFormulaBanner();
    });

    ['pointerdown', 'pointerup', 'click', 'wheel'].forEach((ev) => {
      pill.addEventListener(ev, (e) => e.stopPropagation());
    });

    pill.append(txtWrap, closeBtn);
    dom.stage.appendChild(pill);
    formulaBannerEl = pill;
    return pill;
  }

    function updateFormulaBanner() {
    const pill = ensureFormulaBanner();
    if (!pill) return;
    const cardActive = Boolean(!st.formulaCardDismissed && st.formulaTex);
    const summary = formatParamsSummary(st.formulaRawParams);
    const hasContent = Boolean(!cardActive && !st.formulaBannerDismissed && (st.formulaTitle || summary));
    pill.style.display = hasContent ? 'flex' : 'none';
    if (!hasContent) return;

    const dark = GeoApp.state.darkMode;
    pill.style.background = dark ? 'rgba(15,23,42,0.88)' : 'rgba(255,255,255,0.92)';
    pill.style.color = dark ? '#f1f5f9' : '#0f172a';
    pill.style.borderColor = dark ? 'rgba(56,189,248,0.42)' : 'rgba(2,132,199,0.35)';

    const wrap = pill.querySelector('[data-fb-text]');
    if (wrap) {
      wrap.innerHTML = '';
      if (st.formulaTitle) {
        const titleEl = document.createElement('span');
        titleEl.textContent = formatCleanSubscripts(st.formulaTitle);
        Object.assign(titleEl.style, { fontWeight: '700', whiteSpace: 'normal' });
        wrap.appendChild(titleEl);
      }
      if (summary) {
        const sumEl = document.createElement('span');
        sumEl.textContent = summary;
        Object.assign(sumEl.style, {
          fontFamily: 'monospace',
          fontWeight: '600',
          color: dark ? '#38bdf8' : '#0284c7',
          flexShrink: '0',
        });
        wrap.appendChild(sumEl);
      }
    }
  }

  function ensureFormulaFloatCard() {
    if (formulaCardEl || !dom.stage) return formulaCardEl;
    if (getComputedStyle(dom.stage).position === 'static') {
      dom.stage.style.position = 'relative';
    }
    const card = document.createElement('div');
    card.id = 'formula-float-card';
    card.className = 'formula-float-shell is-expanded';
    Object.assign(card.style, {
      position: 'absolute',
      left: '12px',
      top: '58px',
      right: 'auto',
      bottom: 'auto',
      margin: '0',
      transform: 'none',
      zIndex: '25',
      display: 'none',
      flexDirection: 'column',
      gap: '8px',
      pointerEvents: 'auto',
      userSelect: 'none',
    });

    const miniPill = document.createElement('div');
    miniPill.dataset.ffcPill = '1';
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
      '<svg class="w-3.5 h-3.5 text-sky-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 4H6l6 8-6 8h12"/></svg><span>Fórmula</span>';

    const header = document.createElement('div');
    header.dataset.ffcHeader = '1';
    Object.assign(header.style, {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '6px',
      cursor: 'grab',
      touchAction: 'none',
    });

    const headLeft = document.createElement('div');
    Object.assign(headLeft.style, {
      display: 'flex',
      flexDirection: 'column',
      gap: '2px',
      minWidth: '0',
      flex: '1',
    });

    const catTag = document.createElement('span');
    catTag.dataset.ffcCat = '1';
    Object.assign(catTag.style, {
      display: 'none',
      alignSelf: 'flex-start',
      fontSize: '10px',
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: '0.04em',
      lineHeight: '1.3',
      padding: '2px 7px',
      borderRadius: '9999px',
      background: 'rgba(56,189,248,0.18)',
      color: '#0284c7',
      whiteSpace: 'normal',
    });

    const titleEl = document.createElement('span');
    titleEl.dataset.ffcTitle = '1';
    Object.assign(titleEl.style, {
      fontSize: '12.5px',
      fontWeight: '700',
      lineHeight: '1.3',
      whiteSpace: 'normal',
    });
    headLeft.append(catTag, titleEl);

    const btnRow = document.createElement('div');
    Object.assign(btnRow.style, {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      flexShrink: '0',
    });

    const mkMini = (txt, title) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = txt;
      b.title = title;
      Object.assign(b.style, {
        border: 'none',
        background: 'rgba(148,163,184,0.2)',
        color: 'inherit',
        borderRadius: '9999px',
        width: '20px',
        height: '20px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        fontWeight: '700',
        fontSize: '13px',
        lineHeight: '1',
        padding: '0',
      });
      b.addEventListener('pointerdown', (e) => e.stopPropagation());
      return b;
    };

      const btnSym = document.createElement('button');
    btnSym.type = 'button';
    btnSym.dataset.ffcSym = '1';
    btnSym.title = 'Alternar variables simbólicas (abc) y valores numéricos (123)';
    Object.assign(btnSym.style, {
      border: '1px solid rgba(148,163,184,0.35)',
      background: 'rgba(148,163,184,0.16)',
      color: 'inherit',
      borderRadius: '9999px',
      height: '20px',
      padding: '0 6px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '3px',
      cursor: 'pointer',
      fontFamily: 'monospace',
      fontWeight: '700',
      fontSize: '10px',
      lineHeight: '1',
      flexShrink: '0',
    });
    btnSym.innerHTML =
      '<span data-sym-opt="abc">abc</span><span style="opacity:0.45">|</span><span data-sym-opt="123">123</span>';
    btnSym.addEventListener('pointerdown', (e) => e.stopPropagation());
   btnSym.addEventListener('click', (e) => {
 e.stopPropagation();
 closeSizeEditor();
 st.symbolicMode = !st.symbolicMode;
 const wasHidden = !st.showSizes;
 if (wasHidden) {
 st.showSizes = true;
 rebuildSolids();
 }
 if (st.formulaSceneMode) {
 buildFormulaScene(formulaLastPayload || {}, st.formulaSceneMode);
 }
 rebuildSizeLabels();
 if (wasHidden) updateUI();
 else updateFormulaFloatCard();
 });


    const btnMin = mkMini('−', 'Minimizar / expandir');
    btnMin.dataset.ffcMin = '1';
    btnMin.addEventListener('click', (e) => {
      e.stopPropagation();
      st.formulaCardMinimized = !st.formulaCardMinimized;
      updateFormulaFloatCard();
    });

    const btnToBoard = document.createElement('button');
    btnToBoard.type = 'button';
    btnToBoard.dataset.ffcBoard = '1';
    btnToBoard.textContent = '→ Hoja';
    btnToBoard.title = 'Pegar fórmula en la pizarra';
    Object.assign(btnToBoard.style, {
      border: '1px solid rgba(16,185,129,0.4)',
      background: 'rgba(16,185,129,0.14)',
      color: '#10b981',
      borderRadius: '9999px',
      height: '20px',
      padding: '0 6px',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      fontWeight: '700',
      fontSize: '10px',
      lineHeight: '1',
      whiteSpace: 'nowrap',
      flexShrink: '0',
    });
    btnToBoard.addEventListener('pointerdown', (e) => e.stopPropagation());
    let boardFeedbackTimer = null;
    btnToBoard.addEventListener('click', (e) => {
      e.stopPropagation();
      if (GeoApp.pizarra && typeof GeoApp.pizarra.insertFormulaCard === 'function') {
        const res = GeoApp.pizarra.insertFormulaCard({
          title: st.formulaTitle || 'Fórmula',
          tex: st.formulaTex || '',
          cat: st.formulaCat || '',
        });
        if (res !== false) {
          btnToBoard.textContent = '✓';
          if (boardFeedbackTimer) clearTimeout(boardFeedbackTimer);
          boardFeedbackTimer = setTimeout(() => {
            btnToBoard.textContent = '→ Hoja';
            boardFeedbackTimer = null;
          }, 900);
        }
      }
    });

    const btnClose = mkMini('×', 'Cerrar fórmula');
    btnClose.addEventListener('click', (e) => {
      e.stopPropagation();
      st.formulaCardDismissed = true;
      updateFormulaFloatCard();
      updateFormulaBanner();
    });

    btnRow.append(btnSym, btnToBoard, btnMin, btnClose);
    header.append(headLeft, btnRow);


    const body = document.createElement('div');
    body.dataset.ffcBody = '1';
    Object.assign(body.style, {
      fontSize: '15px',
      lineHeight: '1.5',
      overflowX: 'auto',
      maxWidth: '100%',
      paddingTop: '4px',
      paddingBottom: '2px',
    });

    // Arrastre fluido 120–144 FPS unificado (ratón, dedo, lápiz) sobre toda la píldora/tarjeta
    const MARGIN = 10;

    const getHudMinTop = () => {
      const hudTop = document.getElementById('viewer-hud-top');
      if (hudTop && hudTop.offsetHeight > 0) {
        return Math.max(MARGIN, hudTop.offsetTop + hudTop.offsetHeight + 8);
      }
      return MARGIN;
    };

    const clampCardPos = (rawL, rawT) => {
      if (!dom.stage) return { left: MARGIN, top: getHudMinTop() };
      const sRect = dom.stage.getBoundingClientRect();
      const cW = card.offsetWidth || (st.formulaCardMinimized ? 96 : 260);
      const cH = card.offsetHeight || (st.formulaCardMinimized ? 34 : 110);
      const minL = MARGIN;
      const maxL = Math.max(minL, sRect.width - cW - MARGIN);
      const minT = Math.min(getHudMinTop(), Math.max(MARGIN, sRect.height - cH - MARGIN));
      const maxT = Math.max(minT, sRect.height - cH - MARGIN);
      const safeL = Number.isFinite(rawL) ? rawL : minL;
      const safeT = Number.isFinite(rawT) ? rawT : minT;
      return {
        left: Math.max(minL, Math.min(maxL, safeL)),
        top: Math.max(minT, Math.min(maxT, safeT)),
      };
    };

    card._clampFormulaPos = () => {
      if (!formulaCardPos || card.style.display === 'none') return;
      const clamped = clampCardPos(formulaCardPos.left, formulaCardPos.top);
      formulaCardPos = clamped;
      card.style.left = `${clamped.left.toFixed(1)}px`;
      card.style.top = `${clamped.top.toFixed(1)}px`;
      card.style.right = 'auto';
      card.style.bottom = 'auto';
      card.style.transform = 'none';
    };

    miniPill.addEventListener('click', (e) => {
      e.stopPropagation();
      st.formulaCardMinimized = false;
      updateFormulaFloatCard();
    });

    const dragCtrl = GeoApp.enableSmoothDrag(card, {
      threshold: 5,
      margin: MARGIN,
      getContainer: () => dom.stage,
      getTopSafePad: () => getHudMinTop(),
      onCommit: (left, top) => {
        formulaCardPos = { left, top };
      },
    });

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        if (!dragCtrl.isDragging()) card._clampFormulaPos();
      });
      ro.observe(dom.stage);
      ro.observe(card);
    }

    ['pointerdown', 'pointerup', 'click', 'wheel'].forEach((ev) => {
      card.addEventListener(ev, (e) => e.stopPropagation());
    });

    card.append(miniPill, header, body);
    dom.stage.appendChild(card);
    formulaCardEl = card;
    return card;
  }

  function updateFormulaFloatCard() {
    const card = ensureFormulaFloatCard();
    if (!card) return;
    const visible = Boolean(!st.formulaCardDismissed && st.formulaTex);
    card.style.display = visible ? 'flex' : 'none';
    if (!visible) return;

    const dark = GeoApp.state.darkMode;
    const isMin = Boolean(st.formulaCardMinimized);
    card.classList.toggle('is-minimized', isMin);
    card.classList.toggle('is-expanded', !isMin);

    const miniPill = card.querySelector('[data-ffc-pill]');
    const header = card.querySelector('[data-ffc-header]');
    if (miniPill) miniPill.style.display = isMin ? 'inline-flex' : 'none';
    if (header) header.style.display = isMin ? 'none' : 'flex';

    if (formulaCardPos && dom.stage) {
      if (typeof card._clampFormulaPos === 'function') card._clampFormulaPos();
    } else {
      const hudTop = document.getElementById('viewer-hud-top');
      const minTop = hudTop && hudTop.offsetHeight > 0 ? Math.max(10, hudTop.offsetTop + hudTop.offsetHeight + 8) : 58;
      card.style.left = '12px';
      card.style.top = `${minTop.toFixed(1)}px`;
      card.style.right = 'auto';
      card.style.bottom = 'auto';
      card.style.transform = 'none';
    }

    const catTag = card.querySelector('[data-ffc-cat]');
    if (catTag) {
      if (st.formulaCat) {
        catTag.textContent = st.formulaCat;
        catTag.style.display = 'inline-block';
        catTag.style.color = dark ? '#38bdf8' : '#0284c7';
      } else {
        catTag.style.display = 'none';
      }
    }

    const titleEl = card.querySelector('[data-ffc-title]');
    if (titleEl) titleEl.textContent = st.formulaTitle || 'Fórmula';

        const btnSym = card.querySelector('[data-ffc-sym]');
    if (btnSym) {
      const optAbc = btnSym.querySelector('[data-sym-opt="abc"]');
      const optNum = btnSym.querySelector('[data-sym-opt="123"]');
      const actColor = dark ? '#38bdf8' : '#0284c7';
      btnSym.style.borderColor = st.symbolicMode
        ? dark ? 'rgba(56,189,248,0.55)' : 'rgba(2,132,199,0.45)'
        : dark ? 'rgba(148,163,184,0.35)' : 'rgba(148,163,184,0.45)';
      if (optAbc) {
        optAbc.style.color = st.symbolicMode ? actColor : 'inherit';
        optAbc.style.opacity = st.symbolicMode ? '1' : '0.45';
      }
      if (optNum) {
        optNum.style.color = !st.symbolicMode ? actColor : 'inherit';
        optNum.style.opacity = !st.symbolicMode ? '1' : '0.45';
      }
    }

    const btnMin = card.querySelector('[data-ffc-min]');
    if (btnMin) btnMin.textContent = isMin ? '+' : '−';

    const body = card.querySelector('[data-ffc-body]');
    if (body) {
      body.style.display = isMin ? 'none' : 'block';
      if (!isMin) {
        if (typeof GeoApp.renderTex === 'function') {
          GeoApp.renderTex(body, st.formulaTex, true);
        } else {
          body.textContent = st.formulaTex;
        }
        if (formulaCardPos && typeof card._clampFormulaPos === 'function') {
          requestAnimationFrame(() => card._clampFormulaPos());
        }
      }
    }
  }




  function resizeRenderer() {
    if (vertexDrag || !controls.enabled || !renderer || !camera || !dom.threeContainer) return;
    const w = Math.max(1, dom.threeContainer.clientWidth);

    const h = Math.max(1, dom.threeContainer.clientHeight);
    if (w > 1 && h > 1) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
  }

  /* ==================== ACTUALIZACIÓN DE LA INTERFAZ 3D ==================== */

  function renderDimsSliders(force = false) {
    const container = dom.dimsSlidersContainer;
    if (!container) return;
        const effType = getEffectiveType();
    const key = `${effType}|${st.inscribedMode ? '1' : '0'}|${st.formulaSceneMode || ''}`;

    if (!force && st.lastDimsKey === key) {
      // Actualización ligera de valores sin recrear inputs (preserva arrastre táctil)
      container.querySelectorAll('input[data-dim-key]').forEach((inp) => {
        const k = inp.dataset.dimKey;
        if (k === 'hCap') {
          const maxCap = Math.max(0.4, st.params.r * 1.9);
          inp.max = String(maxCap);
                    const clamped = Math.min(st.params.hCap, maxCap);
          inp.value = String(clamped);
          const span = container.querySelector(`span[data-dim-val="hCap"]`);
          if (span) span.textContent = fmtExact(clamped);
          }
          else {
            const curVal = st.params[k];
            if (curVal > parseFloat(inp.max)) inp.max = String(Math.ceil(curVal * 1.5));
            if (curVal < parseFloat(inp.min)) inp.min = String(Math.max(0.05, Number((curVal * 0.5).toFixed(2))));
            inp.value = String(curVal);
            const span = container.querySelector(`span[data-dim-val="${k}"]`);
            if (span) {
              const step = parseFloat(inp.step);
              const suffix = inp.dataset.dimSuffix || '';
              span.textContent = (step >= 1 ? Math.round(curVal) : fmtExact(curVal)) + suffix;
            }
          }
      });
      container.querySelectorAll('button[data-sides-val]').forEach((btn) => {
        const nv = Number(btn.dataset.sidesVal);
        const curN = effType === 'pyramid_frustum' ? (st.params.n === 6 ? 6 : 4) : st.params.n;
        btn.className = `w-7 py-0.5 rounded-lg font-mono font-semibold ${
          curN === nv ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
        }`;
      });
      return;
    }

    st.lastDimsKey = key;
    container.innerHTML = '';

            const needsEdge = [
      'tetrahedron', 'cube', 'octahedron', 'dodecahedron', 'icosahedron',
      'prism', 'prism_tri', 'prism_hex', 'pyramid', 'pyramid_tri', 'pyramid_hex',
      'pyramid_frustum', 'ellipsoid', 'antiprism', 'bipyramid',
      'triangle_eq', 'triangle_right', 'triangle_iso', 'square', 'rectangle',
      'rhombus', 'trapezoid', 'pentagon', 'hexagon',
      'xy_segmentos', 'xy_triangulo_rect', 'xy_triangulo_oblicuo', 'xy_cuadrilatero', 'xy_trapecio', 'xy_poligono',
    ].includes(effType);
    const needsEdge2 = ['pyramid_frustum', 'ellipsoid', 'rhombus', 'trapezoid', 'xy_segmentos', 'xy_trapecio'].includes(effType);
    const needsAxisC = effType === 'ellipsoid';
    const needsRadius = [
      'cylinder', 'cone', 'sphere', 'spherical_cap', 'cone_frustum', 'hemisphere', 'torus',
      'circle', 'circular_sector', 'xy_angulos', 'xy_circunferencia', 'xy_sector_circular',
    ].includes(effType);
        const needsRadius2 = ['cone_frustum', 'torus', 'xy_sector_circular'].includes(effType) ||
      ['corona_sector', 'circ_dos_secantes'].includes(st.formulaSceneMode);
    const needsHeight = [
      'prism', 'prism_tri', 'prism_hex', 'pyramid', 'pyramid_tri', 'pyramid_hex',
      'cylinder', 'cone', 'pyramid_frustum', 'cone_frustum', 'antiprism', 'bipyramid',
      'triangle_right', 'triangle_iso', 'rectangle', 'trapezoid',
      'xy_triangulo_rect', 'xy_triangulo_oblicuo', 'xy_cuadrilatero', 'xy_trapecio',
    ].includes(effType);
    const needsCapH = effType === 'spherical_cap';
    const needsAngle =
      ['circular_sector', 'xy_angulos', 'xy_sector_circular', 'xy_circunferencia'].includes(effType) ||
      [
        'thales', 'ang_simple', 'ang_complemento', 'ang_suplemento', 'ang_paralelas', 'ang_bisectriz',
        'tri_bisectrices_ang',
        'circ_angulos', 'circ_cuerdas', 'circ_tangente_secante', 'circ_ext_tangentes', 'inscriptible',
        'corona_sector', 'diedro_triedro', 'trig_triangulo', 'ley_senos_cosenos',
        'proyeccion_plano', 'huso_sector_esfera',
      ].includes(st.formulaSceneMode);





    const needsSides = ['prism', 'pyramid', 'antiprism', 'bipyramid', 'xy_poligono'].includes(effType);

    const needsFrustumSides = effType === 'pyramid_frustum';
    const needsTilt = effType === 'prism' && !st.inscribedMode;


        if (needsSides || needsFrustumSides) {
      const row = document.createElement('div');
      row.className = 'flex items-center justify-between gap-2';
      const curN = needsFrustumSides ? (st.params.n === 6 ? 6 : 4) : Math.max(3, Math.round(st.params.n || 4));
      const vals = needsFrustumSides ? [4, 6] : [3, 4, 5, 6];
      if (!needsFrustumSides && !vals.includes(curN)) vals.push(curN);

      row.innerHTML = `<span class="opacity-70">Lados base</span><div class="flex items-center gap-1">${vals
        .map(
          (nv) =>
            `<button type="button" data-sides-val="${nv}" class="w-7 py-0.5 rounded-lg font-mono font-semibold ${
              curN === nv ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }">${nv}</button>`
        )
        .join('')}</div>`;
            row.querySelectorAll('button[data-sides-val]').forEach((btn) => {
        btn.addEventListener('click', () => {
          st.params.n = Number(btn.dataset.sidesVal);
          rebuildSolids();
          if (st.formulaSceneMode) buildFormulaScene(formulaLastPayload || {}, st.formulaSceneMode);
          rebuildSizeLabels();
          updateUI();
        });
      });
      container.appendChild(row);
    }

    const addSlider = (label, paramKey, min, max, step, suffix = '') => {
      const val = paramKey === 'hCap' ? Math.min(st.params.hCap, st.params.r * 1.9) : st.params[paramKey];
      const effMin = val < min ? Math.max(0.05, Number((val * 0.5).toFixed(2))) : min;
      const effMax = val > max ? Math.ceil(val * 1.5) : max;
      const row = document.createElement('div');
      row.className = 'flex items-center gap-2';
      row.innerHTML = `
        <span class="w-16 opacity-75 truncate">${label}</span>
        <input type="range" data-dim-key="${paramKey}" data-dim-suffix="${suffix}" min="${effMin}" max="${effMax}" step="${step}" value="${val}" class="flex-1" />
        <span data-dim-val="${paramKey}" class="min-w-[3.2rem] text-right font-mono font-medium">${step >= 1 ? Math.round(val) : fmtExact(val)}${suffix}</span>
      `;

      const input = row.querySelector('input');
      input.addEventListener('input', (e) => {
        st.params[paramKey] = parseFloat(e.target.value);
        rebuildSolids();
        if (st.formulaSceneMode) buildFormulaScene(formulaLastPayload || {}, st.formulaSceneMode);
        rebuildSizeLabels();
        updateUI();
      });
      container.appendChild(row);
    };

    const edgeLbl =
      effType === 'ellipsoid' ? 'Semieje X'
      : effType === 'rhombus' ? 'Diag. D'
      : effType === 'trapezoid' || effType === 'xy_trapecio' ? 'Base B'
      : effType === 'pyramid_frustum' ? 'Arista a₁'
      : PLANE_TYPES.has(effType) || XY_PLANE_TYPES.has(effType) ? 'Base / Lado'
      : 'Arista (a)';
    const edge2Lbl =
      effType === 'ellipsoid' ? 'Semieje Y'
      : effType === 'rhombus' ? 'Diag. d'
      : effType === 'trapezoid' || effType === 'xy_trapecio' ? 'Base b'
      : 'Arista a₂';


    if (needsEdge) addSlider(edgeLbl, 'a', 1, 15, 0.1);
    if (needsEdge2) addSlider(edge2Lbl, 'a2', 0.4, 15, 0.1);
    if (needsAxisC) addSlider('Semieje Z', 'c', 0.4, 15, 0.1);
    if (needsRadius) addSlider(needsRadius2 ? 'Radio R' : 'Radio (r)', 'r', 0.8, 12, 0.1);
    if (needsRadius2) addSlider(effType === 'torus' ? 'Tubo r' : 'Radio r₂', 'r2', 0.3, 10, 0.1);
    if (needsHeight) addSlider('Altura (h)', 'h', 1, 15, 0.1);
    if (needsCapH) addSlider('Altura (h)', 'hCap', 0.3, st.params.r * 1.9, 0.1);
    if (needsAngle) addSlider('Ángulo θ', 'angle', 15, 345, 5, '°');
    if (needsTilt) addSlider('Oblicuo θ', 'tilt', 0, 38, 1, '°');
    if (st.formulaSceneMode === 'estrella_poligono') addSlider('Puntas (n)', 'n', 5, 12, 1);
  }



    let catalogTab = 'platonic';

  function getCatalogCategoryOf(id) {
    for (const key of ['plane', 'classic', 'platonic', 'advanced']) {
      if ((SOLID_CATALOG[key] || []).some((x) => x.id === id)) return key;
    }
    return 'platonic';
  }

  function renderCatalogMenu() {
    const pop = dom.popCatalog;
    if (!pop) return;

    const tabs = [
      { id: 'plane', label: 'Planas' },
      { id: 'classic', label: 'Clásicos' },
      { id: 'platonic', label: 'Platónicos' },
      { id: 'advanced', label: 'Avanzados' },
    ];

    pop.innerHTML = '';
    const tabRow = document.createElement('div');
    tabRow.className = 'grid grid-cols-4 gap-1 mb-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80';

    for (const t of tabs) {
      const tb = document.createElement('button');
      tb.type = 'button';
      tb.textContent = t.label;
      const isAct = catalogTab === t.id;
      tb.className = `py-1 px-1 rounded-lg text-[10px] font-semibold transition truncate ${
        isAct ? 'bg-sky-500 text-white shadow-sm' : 'opacity-75 hover:opacity-100'
      }`;
      tb.addEventListener('click', (e) => {
        e.stopPropagation();
        catalogTab = t.id;
        renderCatalogMenu();
      });
      tabRow.appendChild(tb);
    }
    pop.appendChild(tabRow);

    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-0.5 text-xs';
    const items = SOLID_CATALOG[catalogTab] || [];

    for (const item of items) {
      const active = !st.inscribedMode && st.solidType === item.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.solid = item.id;
      btn.title = item.name;
      btn.textContent = item.short;
      btn.className = `solid-btn px-2 py-1.5 rounded-xl font-medium truncate transition ${
        active
          ? 'bg-sky-500 text-white'
          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700'
      }`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeSizeEditor();
        if (vertexDrag) endVertexDrag();
        clearFormulaScene();
        st.selectedGeoVolId = null;
        hideSnapPreview();
        st.hideBaseSolid = false;
        st.params = { ...DEFAULT_PARAMS, ...(SOLID_DEFAULT_OVERRIDES[item.id] || {}) };
        st.inscribedMode = false;
        st.solidType = item.id;

        st.highlightFeature = null;
        st.formulaTitle = null;
        st.formulaLabels = null;
        st.formulaRawParams = null;
        st.formulaBannerDismissed = true;
        st.formulaTex = null;
        st.formulaCat = null;
        st.formulaExplanation = null;
        st.formulaProof = null;
        st.formulaTips = null;
        st.formulaCardDismissed = true;
        st.formulaCardMinimized = false;
        formulaCardPos = null;
        currentXYSpec = null;
        st.openMenu = null;

        rebuildSolids();

        rebuildSizeLabels();
        renderDimsSliders(true);
        updateUI();
        requestAnimationFrame(() => frameCameraForCurrentSolid(false));
      });


      grid.appendChild(btn);
    }
    pop.appendChild(grid);
  }

  function renderInscribedPresets() {
    if (!dom.inscribedPresetsList) return;

    dom.inscribedPresetsList.innerHTML = '';
    for (const preset of INSCRIBED_PRESETS) {
      const active = st.inscribedMode && st.inscribedPresetId === preset.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between transition ${
        active
          ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:ring-amber-500/40'
          : 'hover:bg-slate-100 dark:hover:bg-slate-800/80'
      }`;
      btn.innerHTML = `<span class="font-medium truncate pr-2">${preset.name}</span><span class="font-mono text-[10px] opacity-65 shrink-0">${preset.relation}</span>`;
            btn.addEventListener('click', () => {
        st.hideBaseSolid = false;
        clearFormulaScene();
        st.inscribedMode = true;
        st.inscribedPresetId = preset.id;

        st.innerScale = 1;
        st.innerOffsetY = 0;
        st.formulaTex = null;
        st.formulaCat = null;
        st.formulaExplanation = null;
        st.formulaProof = null;
        st.formulaTips = null;
        st.formulaCardDismissed = true;
        formulaCardPos = null;
        rebuildSolids();
        rebuildSizeLabels();
        updateUI();
      });

      dom.inscribedPresetsList.appendChild(btn);
    }
  }

  function getFormulaInsight(title, tex, mode, params, solidType) {
    const p = params && typeof params === 'object' ? params : DEFAULT_PARAMS;
    const raw = st.formulaRawParams && typeof st.formulaRawParams === 'object' ? st.formulaRawParams : {};
    const tNorm = String(title || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const txNorm = String(tex || '').toLowerCase();
    const both = `${tNorm} ${txNorm}`;
    const F = fmtExact;
    const PI = Math.PI;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const fracStr = (num, den) => {
      if (!Number.isFinite(num) || !Number.isFinite(den) || Math.abs(den) < 1e-9) return '0';
      const rn = Math.round(num), rd = Math.round(den);
      if (Math.abs(num - rn) < 1e-3 && Math.abs(den - rd) < 1e-3 && rn > 0 && rd > 0) {
        const g = gcdInt(rn, rd);
        const sn = rn / g, sd = rd / g;
        return sd === 1 ? `${sn}` : `${sn}/${sd}`;
      }
      return F(num / den);
    };

    /* ---------- 1. SEGMENTOS ---------- */
    if (/descartes/.test(tNorm)) {
      const ab = Math.max(1, p.a || 3);
      const bc = Math.max(0.5, Math.min(ab * 0.5, p.a2 || 1));
      const ac = ab + bc;
      const cd = (bc * ac) / Math.max(0.2, ab - bc);
      const ad = ac + cd;
      return {
        idea: 'Cuando cuatro puntos colineales forman una cuaterna armónica, las distancias medidas desde el primer punto A se enlazan por sus recíprocos: el tramo intermedio AC queda justo como la media armónica de AB y AD.',
        why: 'Parte de la proporción armónica AB/BC = AD/CD, escribe BC = AC − AB y CD = AD − AC, multiplica en aspa y divide todo entre el producto AB·AC·AD.',
        proofTex: '\\frac{AB}{AC-AB} = \\frac{AD}{AD-AC} \\\\ 2\\,AB\\cdot AD = AC(AB + AD) \\\\ \\frac{2}{AC} = \\frac{1}{AB} + \\frac{1}{AD}',
        check: `Con AB = ${F(ab)}, AC = ${F(ac)} y AD = ${F(ad)}: 2/AC = ${fracStr(2, ac)} y 1/AB + 1/AD = ${fracStr(1, ab)} + ${fracStr(1, ad)} = ${fracStr(ab + ad, ab * ad)} ✓`,
        tip: 'Aplica Descartes cuando el enunciado mencione división armónica y casi todos los datos salgan desde el extremo A.',
      };
    }

    if (/newton/.test(tNorm)) {
      const ob = Math.max(1, (p.a || 4) / 2);
      const oc = ob + Math.max(0.5, p.a2 || 1.5);
      const od = (ob * ob) / oc;
      const ocUse = Math.min(oc, ob * 0.6);
      const odUse = (ob * ob) / ocUse;
      const r1 = oc > ob ? oc : ocUse;
      const r2 = oc > ob ? od : odUse;
      return {
        idea: 'En una cuaterna armónica A, B, C, D, si marcas el punto medio O del primer segmento AB, su mitad al cuadrado equivale exactamente al producto de las distancias desde O hasta C y hasta D.',
        why: 'Al centrar todo en el punto medio O, los segmentos OA y OB miden lo mismo (r); sustituyendo AB = 2r, BC = OC − r y AD = r + OD en la proporción armónica, los términos cruzados se cancelan solos.',
        proofTex: 'OA = OB = r \\\\ \\frac{2r}{OC - r} = \\frac{OD + r}{OD - OC} \\\\ OB^2 = OC \\cdot OD',
        check: `Con OB = ${F(ob)}, OC = ${F(r1)} y OD = ${F(r2)}: OB² = ${F(ob * ob)} y OC · OD = ${F(r1)} · ${F(r2)} = ${F(r1 * r2)} ✓`,
        tip: 'Apenas leas “cuaterna armónica” junto con “punto medio de AB”, piensa directo en Newton: sale en una sola línea.',
      };
    }

    if (/armonica|cuaterna/.test(tNorm)) {
      const ab = Math.max(2, p.a || 6);
      const bc = Math.max(0.6, Math.min(ab * 0.45, p.a2 || 2));
      const cd = (bc * (ab + bc)) / Math.max(0.2, ab - bc);
      const ad = ab + bc + cd;
      return {
        idea: 'Ves cuatro puntos alineados donde B divide internamente a AC en la misma proporción en que D lo divide por fuera. Es una simetría de razones, no de longitudes iguales.',
        why: 'Por definición, el par (B, D) conjuga armónicamente a (A, C) cuando la razón interna AB/BC coincide con la razón externa AD/CD.',
        proofTex: '\\frac{AB}{BC} = \\frac{AD}{CD} \\\\ AB \\cdot CD = BC \\cdot AD',
        check: `Con AB = ${F(ab)}, BC = ${F(bc)}, CD = ${F(cd)} (AD = ${F(ad)}): AB·CD = ${F(ab * cd)} y BC·AD = ${F(bc * ad)} ✓`,
        tip: 'No confundas el orden de las letras: el segmento grande AD siempre va emparejado con el último tramo CD, nunca con AC.',
      };
    }

    if (/razon dada/.test(tNorm) || (mode === 'seg_basico' && /m\s*:\s*n|\bm\b.*\bn\b/.test(both))) {
      const m = Math.max(0.8, p.a || 3);
      const n = Math.max(0.8, p.a2 || 2);
      const tot = m + n;
      return {
        idea: 'El punto P reparte el segmento AB en dos tramos que guardan la proporción m : n. Aunque cambies el largo total, la fracción de cada parte respecto al total permanece fija.',
        why: 'Si llamas AP = m·k y PB = n·k, al sumarlos obtienes AB = (m + n)·k; despejar k te da inmediatamente cuánto vale cada tramo.',
        proofTex: 'AP = mk,\\quad PB = nk \\\\ AB = (m+n)k \\Rightarrow k = \\frac{AB}{m+n} \\\\ AP = \\frac{m}{m+n}AB',
        check: `Con m = ${F(m)} y n = ${F(n)} (AB = ${F(tot)}): AP/PB = ${F(m)}/${F(n)} = ${F(m / n)} y AP + PB = ${F(tot)} ✓`,
        tip: 'En problemas con varias razones encadenadas, evita fracciones asignando la constante k al mínimo común múltiplo de los denominadores.',
      };
    }

    if (/puntos medios/.test(tNorm) && (mode === 'seg_basico' || solidType === 'xy_segmentos')) {
      const ab = Math.max(1, p.a || 3.2);
      const bc = Math.max(1, p.a2 || 2.4);
      const ac = ab + bc;
      return {
        idea: 'Al unir los puntos medios M de AB y N de BC sobre una misma recta, el tramo MN recoge exactamente la mitad de cada segmento y termina midiendo la mitad del total AC.',
        why: 'Entre M y N quedan pegados la segunda mitad de AB (MB = AB/2) y la primera mitad de BC (BN = BC/2); al sumarlos se factoriza 1/2.',
        proofTex: 'MB = \\frac{AB}{2},\\quad BN = \\frac{BC}{2} \\\\ MN = MB + BN = \\frac{AB + BC}{2} = \\frac{AC}{2}',
        check: `Con AB = ${F(ab)} y BC = ${F(bc)} (AC = ${F(ac)}): MB + BN = ${F(ab / 2)} + ${F(bc / 2)} = ${F(ac / 2)} = AC/2 ✓`,
        tip: 'Este resultado vale sin importar dónde caiga B entre A y C; incluso si el problema no te da cuánto mide AB ni BC por separado.',
      };
    }

    if (/punto medio/.test(tNorm) || mode === 'seg_basico') {
      const ab = Math.max(0.8, p.a || 3);
      const bc = Math.max(0.8, p.a2 || 2);
      return {
        idea: 'En la recta ves cómo un segmento se descompone en tramos consecutivos que se suman limpiamente, y cómo el punto medio M parte AB en dos mitades exactas.',
        why: 'Por adición de segmentos colineales el total es la suma de sus partes, y el punto medio cumple AM = MB = AB/2.',
        proofTex: 'AC = AB + BC \\\\ AM = MB = \\frac{AB}{2}',
        check: `Con AB = ${F(ab)} y BC = ${F(bc)}: AM = MB = ${F(ab / 2)} y AC = ${F(ab)} + ${F(bc)} = ${F(ab + bc)} ✓`,
        tip: 'Dibuja siempre los puntos en orden sobre una sola línea y marca con rayitas iguales los tramos congruentes antes de plantear ecuaciones.',
      };
    }

    /* ---------- 2. ÁNGULOS Y PARALELAS ---------- */
    if (mode === 'ang_complemento' || /complement/.test(tNorm)) {
      const deg = clamp(p.angle > 5 && p.angle < 85 ? p.angle : 35, 8, 82);
      const comp = 90 - deg;
      return {
        idea: 'Dos ángulos son complementarios cuando juntos completan justo una esquina recta de 90°. Si agrandas uno en el visor, el otro cede exactamente esos mismos grados.',
        why: 'Al compartir el vértice dentro de un ángulo recto ∠AOC = 90°, la suma de ambas aberturas siempre da el total de 90°.',
        proofTex: '\\alpha + \\beta = 90^{\\circ} \\\\ C(\\alpha) = 90^{\\circ} - \\alpha',
        check: `Con α = ${F(deg)}°: su complemento es 90° − ${F(deg)}° = ${F(comp)}°, y ${F(deg)}° + ${F(comp)}° = 90° ✓`,
        tip: 'Si ves “complemento del complemento” repetido varias veces: cantidad par devuelve α; cantidad impar devuelve 90° − α.',
      };
    }

    if (mode === 'ang_suplemento' || /suplement|par lineal|llano/.test(tNorm)) {
      const deg = clamp(p.angle > 8 && p.angle < 172 ? p.angle : 55, 10, 170);
      const sup = 180 - deg;
      return {
        idea: 'Dos ángulos suplementarios se apoyan sobre una misma recta formando media vuelta completa (180°). Todo lo que uno abre de más, el otro lo cierra.',
        why: 'Una línea recta describe un ángulo llano de 180°; cualquier rayo que salga de ella divide esa media vuelta en dos partes cuya suma es fija.',
        proofTex: '\\alpha + \\beta = 180^{\\circ} \\\\ S(\\alpha) = 180^{\\circ} - \\alpha',
        check: `Con α = ${F(deg)}°: su suplemento es 180° − ${F(deg)}° = ${F(sup)}°, y ${F(deg)}° + ${F(sup)}° = 180° ✓`,
        tip: 'Cuando mezclan suplemento y complemento, recuerda el atajo: S(α) − C(α) siempre vale 90°, sin importar cuánto mida α.',
      };
    }

    if (mode === 'ang_bisectriz') {
      const deg = clamp(p.angle > 10 && p.angle < 340 ? p.angle : 68, 12, 330);
      const half = deg / 2;
      return {
        idea: 'La bisectriz es el rayo que sale del vértice y parte la abertura total en dos ángulos gemelos. Cada punto sobre ella queda a la misma distancia de ambos lados.',
        why: 'Por definición divide el ángulo ∠AOB en dos sectores congruentes, de modo que cada mitad vale exactamente ∠AOB / 2.',
        proofTex: 'm\\angle AOM = m\\angle MOB = \\frac{\\theta}{2} \\\\ \\frac{\\theta}{2} + \\frac{\\theta}{2} = \\theta',
        check: `Con ∠AOB = ${F(deg)}°: cada mitad mide ${F(half)}°, y ${F(half)}° + ${F(half)}° = ${F(deg)}° ✓`,
        tip: 'Las bisectrices de dos ángulos que forman par lineal (suman 180°) siempre se cortan formando un ángulo recto de 90°.',
      };
    }

    if (mode === 'ang_paralelas' || /paralela|serrucho|escalera|conjugado|alterno/.test(tNorm)) {
      if (/escalera/.test(tNorm)) {
        const d1 = clamp(p.angle > 22 && p.angle < 72 ? p.angle : 44, 24, 70);
        const d2 = clamp(Math.round((180 - d1) * 0.5), 32, 76);
        const d3 = 180 - d1 - d2;
        return {
          idea: 'En la regla de la escalera, los segmentos van girando siempre hacia el mismo lado entre dos rectas paralelas hasta completar media vuelta exacta.',
          why: 'Si trazas paralelas auxiliares por cada quiebre, los ángulos se van transfiriendo como correspondientes hasta quedar pegados sobre una misma recta formando 180°.',
          proofTex: 'L_1 \\parallel L_2 \\\\ \\alpha_1 + \\alpha_2 + \\dots + \\alpha_n = 180^{\\circ}',
          check: `Con tus giros actuales (${F(d1)}°, ${F(d2)}° y ${F(d3)}°): ${F(d1)}° + ${F(d2)}° + ${F(d3)}° = 180° ✓`,
          tip: 'Verifica que todos los ángulos se midan girando en el mismo sentido (todos “hacia arriba” o todos “hacia la izquierda”); si uno apunta al revés, toma su suplemento.',
        };
      }
      if (/generalizada/.test(tNorm) || /\bx\s*\+\s*y\b/.test(txNorm)) {
        const a1 = clamp(p.angle > 18 && p.angle < 62 ? p.angle : 34, 20, 60);
        const a2 = 30, a3 = 28, a4 = 36;
        const left = a1 + (a2 + a3) + a4;
        const right = (a1 + a2) + (a3 + a4);
        return {
          idea: 'Cuando una línea quebrada rebota varias veces entre dos paralelas, todo lo que “apunta a la izquierda” se equilibra exactamente con todo lo que “apunta a la derecha”.',
          why: 'Trazando una paralela por cada vértice intermedio, cada ángulo se parte en dos alternos internos que coinciden pieza por pieza con los del lado opuesto.',
          proofTex: 'x = \\alpha + \\gamma_1,\\quad y = \\gamma_2 + \\theta \\\\ \\alpha + (\\gamma_1+\\gamma_2) + \\theta = x + y \\\\ \\sum \\angle_{\\text{izq}} = \\sum \\angle_{\\text{der}}',
          check: `Izquierda: ${F(a1)}° + ${F(a2 + a3)}° + ${F(a4)}° = ${F(left)}° · Derecha: ${F(a1 + a2)}° + ${F(a3 + a4)}° = ${F(right)}° ✓`,
          tip: 'Asegúrate de que el primer y el último ángulo salgan apoyados directamente sobre las paralelas L₁ y L₂, y solo suma ángulos agudos/interiores coherentes.',
        };
      }
      if (/serrucho|quebrada|zigzag/.test(tNorm)) {
        const a1 = clamp(p.angle > 15 && p.angle < 75 ? p.angle : 38, 18, 72);
        const a2 = 32;
        return {
          idea: 'En el serrucho simple, el ángulo central x que apunta hacia un lado absorbe exactamente la suma de los dos ángulos α y β que miran hacia el lado contrario.',
          why: 'Si pasas una recta paralela auxiliar justo por el vértice de x, lo divides en dos pedazos que son alternos internos con α y con β.',
          proofTex: 'L_{\\text{aux}} \\parallel L_1 \\parallel L_2 \\\\ x_1 = \\alpha,\\quad x_2 = \\beta \\\\ x = \\alpha + \\beta',
          check: `Con α = ${F(a1)}° y β = ${F(a2)}°: el pico central mide x = ${F(a1)}° + ${F(a2)}° = ${F(a1 + a2)}° ✓`,
          tip: 'Si el dato del problema está por fuera del quiebre, completa primero el par lineal a 180° antes de sumar.',
        };
      }
      const deg = clamp(p.angle > 18 && p.angle < 162 ? p.angle : 58, 20, 160);
      return {
        idea: 'Cuando una secante corta dos paralelas, solo aparecen dos medidas de ángulo repetidas: los alternos y correspondientes son iguales, y los conjugados internos suman 180°.',
        why: 'Al ser paralelas, trasladar una recta sobre la otra superpone los cruces sin cambiar la inclinación, conservando los ángulos iguales y los suplementarios.',
        proofTex: '\\text{Alternos / Corresp.: } \\alpha = \\theta \\\\ \\text{Conjugados: } \\theta + \\beta = 180^{\\circ}',
        check: `Con θ = ${F(deg)}°: su alterno interno vale ${F(deg)}° y su conjugado vale 180° − ${F(deg)}° = ${F(180 - deg)}° ✓`,
        tip: 'Truco visual rápido: todos los ángulos agudos del cruce valen lo mismo entre sí, todos los obtusos también, y un agudo más un obtuso siempre da 180°.',
      };
    }

    if (mode === 'ang_simple') {
      const deg = clamp(p.angle || 60, 5, 355);
      const tipo = deg < 90 ? 'agudo' : Math.abs(deg - 90) < 0.5 ? 'recto' : deg < 180 ? 'obtuso' : 'cóncavo';
      return {
        idea: 'Dos rayos que comparten el vértice O describen una abertura medida en grados. Al mover el ángulo ves de inmediato cómo cambia su clasificación geométrica.',
        why: 'La vuelta completa se divide en 360°; media vuelta marca 180° y un cuarto de vuelta define el ángulo recto de 90°.',
        proofTex: '0^{\\circ} < \\text{agudo} < 90^{\\circ} < \\text{obtuso} < 180^{\\circ}',
        check: `Con θ = ${F(deg)}° estás viendo un ángulo ${tipo}${deg < 180 ? ` (le faltan ${F(180 - deg)}° para llegar a la recta llana)` : ''} ✓`,
        tip: 'Fíjate siempre en el arco marcado: un mismo par de rayos define un ángulo interior θ y uno exterior de 360° − θ.',
      };
    }

    /* ---------- 3. TRIÁNGULOS ---------- */
    if (/inversa del cuadrado|inversa de la altura|1\/h\^?2|\\frac\{1\}\{h\^?2\}|h\^\{-2\}/.test(both)) {
      const a = Math.max(1.2, p.a || 3);
      const b = Math.max(1.2, p.h || 4);
      const c = Math.hypot(a, b);
      const h = (a * b) / c;
      const numSum = a * a + b * b;
      const denProd = a * a * b * b;
      return {
        idea: 'En un triángulo rectángulo, la altura que cae sobre la hipotenusa siempre es más corta que los catetos y conecta directamente con ambos sin necesidad de calcular primero la hipotenusa.',
        why: 'El truco está en calcular el área de dos formas distintas (cateto por cateto e hipotenusa por altura) y luego reemplazar c² usando Pitágoras.',
        proofTex: 'a \\cdot b = c \\cdot h \\Rightarrow \\frac{1}{h^2} = \\frac{c^2}{a^2 b^2} \\\\ c^2 = a^2 + b^2 \\\\ \\frac{1}{h^2} = \\frac{a^2 + b^2}{a^2 b^2} = \\frac{1}{a^2} + \\frac{1}{b^2}',
        check: `Con tus medidas actuales (a = ${F(a)}, b = ${F(b)} → h = ${F(h)}): 1/h² = ${fracStr(numSum, denProd)} y 1/a² + 1/b² = ${fracStr(1, a * a)} + ${fracStr(1, b * b)} = ${fracStr(numSum, denProd)} ✓`,
        tip: 'Úsala cuando te den los dos catetos y te pidan directo la altura relativa a la hipotenusa; te ahorra sacar raíces.',
      };
    }

    if (mode === 'tri_relaciones' || /relaciones metricas|altura relativa|proyeccion.*hipotenusa/.test(tNorm)) {
      const a = Math.max(1.2, p.a || 3);
      const b = Math.max(1.2, p.h || 4);
      const c = Math.hypot(a, b);
      const m = (a * a) / c;
      const n = (b * b) / c;
      const h = (a * b) / c;
      if (/h\^2\s*=\s*m/.test(txNorm) || /altura relativa/.test(tNorm)) {
        return {
          idea: 'La altura trazada hacia la hipotenusa parte el triángulo rectángulo en dos triángulos más chicos semejantes entre sí, haciendo que h sea la media geométrica de las proyecciones m y n.',
          why: 'Como los triángulos rectángulos AHB y BHC tienen exactamente los mismos ángulos agudos, sus catetos son proporcionales: m/h = h/n.',
          proofTex: '\\triangle AHB \\sim \\triangle BHC \\\\ \\frac{m}{h} = \\frac{h}{n} \\Rightarrow h^2 = m \\cdot n',
          check: `Con m = ${F(m)}, n = ${F(n)} y h = ${F(h)}: h² = ${F(h * h)} y m · n = ${F(m * n)} ✓`,
          tip: 'Siempre que veas una altura cayendo a 90° dentro de un triángulo rectángulo, marca las proyecciones m y n: casi todo sale sin usar raíces.',
        };
      }
      if (/a\s*\\?cdot?\s*b\s*=\s*c/.test(txNorm) || /producto de catetos/.test(tNorm)) {
        return {
          idea: 'El producto de los dos catetos coincide siempre con el producto de la hipotenusa por su altura relativa. Es la misma superficie medida desde dos bases distintas.',
          why: 'El área del triángulo rectángulo vale (a·b)/2 mirando los catetos, y también (c·h)/2 tomando la hipotenusa como base.',
          proofTex: 'A = \\frac{a \\cdot b}{2} = \\frac{c \\cdot h}{2} \\\\ a \\cdot b = c \\cdot h',
          check: `Con a = ${F(a)}, b = ${F(b)}, c = ${F(c)} y h = ${F(h)}: a·b = ${F(a * b)} y c·h = ${F(c * h)} ✓`,
          tip: 'Es el atajo más rápido para hallar la altura a la hipotenusa cuando ya conoces los tres lados (por ejemplo en un 3-4-5 o 5-12-13).',
        };
      }
      return {
        idea: 'En un triángulo rectángulo, cada cateto al cuadrado equivale a toda la hipotenusa multiplicada por su propia sombra (proyección) sobre ella.',
        why: 'La altura BH crea dos triángulos rectángulos menores semejantes al grande; comparar hipotenusa con cateto adyacente da a/c = m/a.',
        proofTex: '\\triangle AHB \\sim \\triangle ABC \\\\ \\frac{a}{c} = \\frac{m}{a} \\Rightarrow a^2 = c \\cdot m \\\\ h^2 = m \\cdot n,\\quad a\\cdot b = c\\cdot h',
        check: `Con a = ${F(a)}, b = ${F(b)}, c = ${F(c)} (m = ${F(m)}, n = ${F(n)}, h = ${F(h)}): a² = ${F(a * a)} = c·m (${F(c * m)}) y h² = ${F(h * h)} = m·n ✓`,
        tip: 'No cruces las proyecciones: cada cateto se multiplica por la proyección que está de su mismo lado, nunca por la opuesta.',
      };
    }

    if (/pitagoras/.test(tNorm)) {
      const a = Math.max(0.5, p.a || 3);
      const b = Math.max(0.5, p.h || 4);
      const c = Math.hypot(a, b);
      return {
        idea: 'En cualquier triángulo rectángulo, el cuadrado construido sobre la hipotenusa tiene exactamente la misma área que los cuadrados de los dos catetos sumados.',
        why: 'Al bajar la altura sobre la hipotenusa obtienes a² = c·m y b² = c·n; si sumas ambas igualdades, factorizas c y recuerdas que m + n = c.',
        proofTex: 'a^2 = c\\,m,\\quad b^2 = c\\,n \\\\ a^2 + b^2 = c(m + n) = c^2',
        check: `Con a = ${F(a)}, b = ${F(b)} y c = ${F(c)}: a² + b² = ${F(a * a)} + ${F(b * b)} = ${F(a * a + b * b)} y c² = ${F(c * c)} ✓`,
        tip: 'Asegúrate de que c sea siempre el lado frente al ángulo de 90°; si te dan la hipotenusa y un cateto, debes restar cuadrados, no sumar.',
      };
    }

    if (/bumeran|boomerang|concavo/.test(tNorm)) {
      const a1 = 29, a2 = 58, a3 = 29;
      return {
        idea: 'En el cuadrilátero cóncavo con forma de búmeran, el ángulo exterior metido en la hendidura central reúne exactamente la suma de las tres puntas interiores.',
        why: 'Prolonga uno de los lados internos hasta cortar el lado opuesto: se forman dos triángulos seguidos donde el ángulo exterior va acumulando las tres puntas.',
        proofTex: '\\text{En } \\triangle_1: e = \\alpha + \\beta \\\\ \\text{En } \\triangle_2: x = e + \\theta = \\alpha + \\beta + \\theta',
        check: `En la figura actual: las tres puntas suman ${a1}° + ${a2}° + ${a3}° = ${a1 + a2 + a3}°, justo igual al ángulo entrante x ✓`,
        tip: 'Muy frecuente escondido dentro de triángulos con cevianas cruzadas: si ves una punta hundida hacia adentro, ahorras dos pasos de suma a 180°.',
      };
    }

    if (/mariposa|corbatin/.test(tNorm)) {
      const a1 = 56, a2 = 62, a3 = 54, a4 = 64;
      return {
        idea: 'Cuando dos segmentos se cruzan formando dos triángulos enfrentados por el vértice, las dos puntas de un ala suman exactamente lo mismo que las dos puntas del ala opuesta.',
        why: 'Ambos triángulos comparten el ángulo central por ser opuestos por el vértice; como los dos suman 180°, sus otros dos ángulos deben sumar lo mismo.',
        proofTex: '\\alpha + \\beta + \\varphi = 180^{\\circ} = \\theta + \\omega + \\varphi \\\\ \\alpha + \\beta = \\theta + \\omega',
        check: `En el corbatín: ala izquierda (${a1}° + ${a2}° = ${a1 + a2}°) coincide con ala derecha (${a3}° + ${a4}° = ${a3 + a4}°) ✓`,
        tip: 'No hace falta que las alas sean paralelas ni semejantes; basta con que los dos segmentos que se cruzan sean rectos.',
      };
    }

    if (/pescadito/.test(tNorm)) {
      const a1 = 76, a2 = 98, x = 85, y = 89;
      return {
        idea: 'En la figura del pescadito (un cuadrilátero con dos aletas exteriores), los dos ángulos interiores opuestos (cabeza y cola) suman lo mismo que las dos aletas exteriores x e y.',
        why: 'Los cuatro ángulos interiores del cuadrilátero suman 360°, mientras que los pares lineales en las aletas también suman 180° + 180° = 360°; al igualar se cancelan los otros dos ángulos.',
        proofTex: '\\alpha + \\beta + (180^{\\circ}-x) + (180^{\\circ}-y) = 360^{\\circ} \\\\ \\alpha + \\beta = x + y',
        check: `En el visor: cabeza + cola (${a1}° + ${a2}° = ${a1 + a2}°) iguala a las aletas (${x}° + ${y}° = ${x + y}°) ✓`,
        tip: 'Asegúrate de que x e y sean los suplementos exteriores en los otros dos vértices, no ángulos opuestos por el vértice.',
      };
    }

    if (/lunula|hipocrates/.test(tNorm)) {
      const a = clamp(p.a || 3, 1.6, 4.6);
      const b = clamp(p.h || 4, 1.6, 5);
      const areaT = (a * b) / 2;
      return {
        idea: 'Aunque las dos lúnulas tienen bordes curvos, si sumas sus áreas el número π desaparece por completo y obtienes exactamente el área del triángulo rectángulo.',
        why: 'Por Pitágoras, el semicírculo sobre la hipotenusa tiene el mismo área que los dos semicírculos sobre los catetos juntos; al restar las dos “tapitas” comunes queda solo el triángulo.',
        proofTex: 'S_a + S_b = S_c \\quad (\\text{pues } a^2+b^2=c^2) \\\\ S_1 + S_2 = (S_a + S_b + S_{\\triangle}) - S_c = S_{\\triangle}',
        check: `Con catetos a = ${F(a)} y b = ${F(b)}: S₁ + S₂ = S△ = (${F(a)} · ${F(b)}) / 2 = ${F(areaT)} u² ✓`,
        tip: 'No pierdas tiempo calculando áreas de sectores circulares: apenas reconozcas los tres semicírculos sobre un triángulo rectángulo, responde con a·b/2.',
      };
    }

    if (/recta de euler/.test(tNorm)) {
      return {
        idea: 'En cualquier triángulo que no sea equilátero, el ortocentro (H), el baricentro (G) y el circuncentro (O) quedan perfectamente alineados sobre una misma recta, con HG siempre igual al doble de GO.',
        why: 'Una homotecia centrada en el baricentro G con razón −1/2 lleva cada vértice al punto medio del lado opuesto y transforma las alturas en mediatrices, mandando H directo sobre O.',
        proofTex: '\\vec{GH} = -2\\,\\vec{GO} \\\\ HG = 2 \\cdot GO',
        check: 'Sobre la recta roja del visor, las tres marcas verdes dividen HO en tres tramos iguales: HG = 2k y GO = k ✓',
        tip: 'Recuerda el orden de las letras H–G–O: el baricentro G siempre queda en medio y más cerca del circuncentro O.',
      };
    }

    if (/desigualdad triangular|existencia/.test(tNorm)) {
      const a = Math.max(1, p.a || 6);
      const b = Math.max(1, p.a2 || 5);
      const c = Math.max(1, p.c || 4);
      const ok = Math.abs(b - c) < a && a < b + c;
      return {
        idea: 'Para que tres varillas puedan cerrar un triángulo sin quedar aplastadas ni abiertas, cualquier lado debe ser menor que la suma de los otros dos y mayor que su diferencia.',
        why: 'El camino más corto entre dos vértices es el segmento recto; rodear por el tercer vértice siempre obliga a recorrer una distancia estrictamente mayor.',
        proofTex: '|b - c| < a < b + c \\\\ |a - c| < b < a + c',
        check: ok
          ? `Con a = ${F(a)}, b = ${F(b)}, c = ${F(c)}: |${F(b)} − ${F(c)}| = ${F(Math.abs(b - c))} < ${F(a)} < ${F(b + c)} ✓`
          : `Con b = ${F(b)} y c = ${F(c)}, el tercer lado debe vivir entre ${F(Math.abs(b - c))} y ${F(b + c)} para cerrar el triángulo.`,
        tip: 'Cuando te pidan el máximo o mínimo valor entero de un lado, plantea |b − c| < x < b + c y revisa además si el problema exige que el triángulo sea acutángulo u obtusángulo.',
      };
    }

    if (/punto interior/.test(tNorm)) {
      const sA = 4.5, sB = 4.08, sC = 5.2;
      const semi = (sA + sB + sC) / 2;
      return {
        idea: 'Si eliges cualquier punto P dentro del triángulo y lo conectas a los tres vértices, la suma de esas tres distancias siempre queda atrapada entre el semiperímetro p y el perímetro completo 2p.',
        why: 'Aplicas desigualdad triangular en los tres subtriángulos (PA + PB > c, etc.) para la cota inferior, y la propiedad de la envolvente para la cota superior.',
        proofTex: '2(PA + PB + PC) > a + b + c = 2p \\\\ p < PA + PB + PC < 2p',
        check: `Con semiperímetro p ≈ ${F(semi)} y perímetro 2p ≈ ${F(2 * semi)}, la suma PA + PB + PC cae estrictamente en medio ✓`,
        tip: 'Es clásica para preguntas de “menor o mayor valor entero de x + y + z”: recuerda que las desigualdades son estrictas (<), nunca menores o iguales.',
      };
    }

    if (mode === 'tri_bisectrices_ang') {
      if (/altura.*bisectri|bisectri.*altura/.test(tNorm)) {
        const a1 = 70, a2 = 34;
        return {
          idea: 'El ángulo chiquito que se abre entre la altura y la bisectriz trazadas desde el mismo vértice mide justo la semidiferencia de los otros dos ángulos del triángulo.',
          why: 'Al comparar los ángulos que cada línea forma con el lado lateral, el ángulo total del vértice se cancela y queda solo la mitad de la diferencia entre α y β.',
          proofTex: 'x = \\frac{\\angle C}{2} - (90^{\\circ} - \\alpha) \\\\ \\angle C = 180^{\\circ} - \\alpha - \\beta \\\\ x = \\frac{|\\alpha - \\beta|}{2}',
          check: `Con α ≈ ${a1}° y β ≈ ${a2}°: x = |${a1}° − ${a2}°| / 2 = ${F(Math.abs(a1 - a2) / 2)}° ✓`,
          tip: 'Si el triángulo es isósceles (α = β), la fórmula da 0° porque la altura y la bisectriz se funden en una sola línea.',
        };
      }
      const degC = clamp(p.angle >= 30 && p.angle <= 126 ? p.angle : 64, 30, 126);
      if (/dos bisectrices exteriores/.test(tNorm)) {
        const x = 90 - degC / 2;
        return {
          idea: 'Cuando prolongas dos lados del triángulo y trazas sus bisectrices exteriores, el ángulo donde se cruzan siempre es agudo y vale 90° menos la mitad del tercer ángulo.',
          why: 'Las mitades de los ángulos exteriores suman 90° + θ/2; como el triángulo externo ABE suma 180°, el ángulo restante en E es 90° − θ/2.',
          proofTex: '\\alpha + \\beta = \\frac{(180^{\\circ}-A)+(180^{\\circ}-B)}{2} = 90^{\\circ} + \\frac{\\theta}{2} \\\\ x = 180^{\\circ} - (\\alpha + \\beta) = 90^{\\circ} - \\frac{\\theta}{2}',
          check: `Con θ = ${F(degC)}°: x = 90° − ${F(degC)}°/2 = 90° − ${F(degC / 2)}° = ${F(x)}° ✓`,
          tip: 'Memoriza el trío por signo: dos interiores suman (+θ/2), dos exteriores restan (−θ/2), y una de cada una da solo θ/2.',
        };
      }
      if (/interior y exterior/.test(tNorm)) {
        const x = degC / 2;
        return {
          idea: 'La bisectriz interior de un vértice y la bisectriz exterior de otro se encuentran formando exactamente la mitad del tercer ángulo del triángulo.',
          why: 'El ángulo exterior del triángulo original vale θ + 2α = 2β; al dividir entre 2 obtienes β − α = θ/2, que coincide con x por ángulo exterior en el triángulo menor.',
          proofTex: '2\\beta = 2\\alpha + \\theta \\Rightarrow \\beta - \\alpha = \\frac{\\theta}{2} \\\\ x = \\beta - \\alpha = \\frac{\\theta}{2}',
          check: `Con θ = ${F(degC)}°: el cruce mide x = ${F(degC)}° / 2 = ${F(x)}° ✓`,
          tip: 'Fíjate bien qué vértice corresponde a θ: siempre es el único vértice del triángulo del que NO salió ninguna de las dos bisectrices.',
        };
      }
      const x = 90 + degC / 2;
      return {
        idea: 'Al cruzarse dos bisectrices interiores en el incentro I, siempre forman un ángulo obtuso igual a 90° más la mitad del ángulo que quedó arriba.',
        why: 'En el triángulo grande 2α + 2β + θ = 180°, así que α + β = 90° − θ/2; reemplazando eso en el triángulo chiquito AIB sale x = 90° + θ/2.',
        proofTex: '\\alpha + \\beta = 90^{\\circ} - \\frac{\\theta}{2} \\\\ x = 180^{\\circ} - (\\alpha + \\beta) = 90^{\\circ} + \\frac{\\theta}{2}',
        check: `Con θ = ${F(degC)}°: x = 90° + ${F(degC)}°/2 = 90° + ${F(degC / 2)}° = ${F(x)}° ✓`,
        tip: 'El resultado siempre supera 90°; si obtienes un ángulo menor que 90°, revisa si el problema hablaba de bisectrices exteriores o del ángulo adyacente.',
      };
    }

    if (mode === 'tri_propiedades' || /angulo exterior|suma de angulos (internos|externos)/.test(tNorm)) {
      if (/suma.*extern/.test(tNorm) || /360/.test(txNorm)) {
        return {
          idea: 'Si caminas por el borde del triángulo girando en cada esquina por su ángulo exterior, al volver al punto de partida habrás dado exactamente una vuelta completa de 360°.',
          why: 'Cada ángulo exterior completa 180° con su interior; los tres pares suman 540° y, al restar los 180° internos, quedan 360°.',
          proofTex: '(x+\\alpha) + (y+\\beta) + (z+\\theta) = 540^{\\circ} \\\\ x + y + z = 540^{\\circ} - 180^{\\circ} = 360^{\\circ}',
          check: 'En cualquier triángulo (sea agudo, recto u obtuso), los tres giros exteriores x + y + z siempre suman 360° ✓',
          tip: 'Esta propiedad no es exclusiva del triángulo: en todo polígono convexo, la suma de sus ángulos exteriores siempre es 360°.',
        };
      }
      if (/exterior/.test(tNorm)) {
        return {
          idea: 'El ángulo que queda por fuera al prolongar un lado siempre vale lo mismo que la suma de los dos ángulos interiores que están enfrente (los no adyacentes).',
          why: 'Tanto x como la suma α + β completan 180° junto al mismo ángulo interior γ, así que necesariamente son iguales.',
          proofTex: '\\alpha + \\beta + \\gamma = 180^{\\circ} = x + \\gamma \\\\ x = \\alpha + \\beta',
          check: 'En la figura del visor, el ángulo exterior x en B coincide siempre con la suma de los ángulos internos en A y C ✓',
          tip: 'Es la herramienta más usada en ejercicios de ángulos: evita pasar por 180° − γ cuando puedes saltar directo a x = α + β.',
        };
      }
      return {
        idea: 'Por mucho que estires o inclines un triángulo plano, sus tres ángulos interiores siempre se compensan para sumar exactamente 180°.',
        why: 'Si trazas una paralela a la base por el vértice superior, los ángulos de la base suben como alternos internos y completan juntos una línea recta.',
        proofTex: 'L \\parallel AB \\Rightarrow \\alpha + \\theta + \\beta = 180^{\\circ}',
        check: 'En el triángulo del visor, α + β + θ se mantiene clavado en 180° sin importar sus lados ✓',
        tip: 'Si conoces dos ángulos de un triángulo, el tercero queda fijado de inmediato; en un triángulo rectángulo, los dos agudos ya suman 90°.',
      };
    }

    if (mode === 'ley_senos_cosenos' || /ley de senos|ley de cosenos|euclides/.test(tNorm)) {
      if (/senos|2r/.test(both) || /\\frac\{[a-z]\}\{\\?(sin|sen)/.test(txNorm)) {
        const R = clamp(p.r || 2.4, 1.5, 3.6);
        return {
          idea: 'En todo triángulo, cada lado dividido entre el seno del ángulo que tiene enfrente da siempre el mismo número: el diámetro (2R) de la circunferencia circunscrita.',
          why: 'Trazando el diámetro desde un vértice se forma un triángulo rectángulo inscrito cuyo ángulo agudo mira el mismo arco que α, dando a = 2R·sen α.',
          proofTex: '\\operatorname{sen}\\alpha = \\frac{a}{2R} \\Rightarrow \\frac{a}{\\operatorname{sen}\\alpha} = 2R \\\\ \\frac{a}{\\operatorname{sen}\\alpha} = \\frac{b}{\\operatorname{sen}\\beta} = \\frac{c}{\\operatorname{sen}\\gamma} = 2R',
          check: `Con circunradio R = ${F(R)}, la razón común a/sen α = b/sen β = c/sen γ vale 2R = ${F(2 * R)} ✓`,
          tip: 'Úsala apenas tengas una pareja completa “lado + ángulo opuesto” o cuando te pidan el circunradio R.',
        };
      }
      const c = clamp(p.a || 5, 2.2, 7.2);
      const b = clamp(p.a2 || p.h || 3.4, 1.8, 5.2);
      const defDeg = /obtus/.test(tNorm) ? 116 : 64;
      const deg = clamp(p.angle > 15 && p.angle < 162 ? p.angle : defDeg, 18, 158);
      const rad = (deg * PI) / 180;
      const aVal = Math.sqrt(Math.max(0.01, b * b + c * c - 2 * b * c * Math.cos(rad)));
      if (/euclides/.test(tNorm)) {
        const m = Math.abs(b * Math.cos(rad));
        const isObt = deg > 90;
        return {
          idea: isObt
            ? 'En un triángulo obtusángulo, el lado opuesto al ángulo obtuso crece por encima de Pitágoras: se le suma el doble producto de la base por la proyección exterior m.'
            : 'El teorema de Euclides ajusta Pitágoras para triángulos oblicuos: al lado opuesto a un ángulo agudo se le resta 2·c·m, usando la proyección m de b sobre c.',
          why: 'Aplicas Pitágoras en los dos triángulos rectángulos que separa la altura h y eliminas h² entre ambas ecuaciones.',
          proofTex: isObt
            ? 'h^2 = b^2 - m^2 = a^2 - (c + m)^2 \\\\ a^2 = b^2 + c^2 + 2cm'
            : 'h^2 = b^2 - m^2 = a^2 - (c - m)^2 \\\\ a^2 = b^2 + c^2 - 2cm',
          check: `Con b = ${F(b)}, c = ${F(c)} y proyección m = ${F(m)}: b² + c² ${isObt ? '+' : '−'} 2cm = ${F(aVal * aVal)} y a² = ${F(aVal * aVal)} ✓`,
          tip: 'Fíjate en el signo: ángulo agudo resta (−2cm), ángulo obtuso suma (+2cm) y ángulo recto anula m devolviendo Pitágoras.',
        };
      }
      return {
        idea: 'La Ley de Cosenos es la versión todoterreno de Pitágoras para cualquier triángulo: añade el término −2bc·cos θ para corregir cuánto se abre o se cierra el ángulo θ.',
        why: 'Bajas la altura desde C: la proyección sobre c vale b·cos θ y la altura vale b·sen θ; al aplicar Pitágoras al otro triángulo rectángulo y usar sen²θ + cos²θ = 1 aparece la fórmula.',
        proofTex: 'a^2 = (b\\operatorname{sen}\\theta)^2 + (c - b\\cos\\theta)^2 \\\\ a^2 = b^2 + c^2 - 2bc\\cos\\theta',
        check: `Con b = ${F(b)}, c = ${F(c)} y θ = ${F(deg)}°: √(b² + c² − 2bc·cos ${F(deg)}°) = ${F(aVal)} = a ✓`,
        tip: 'Ideal cuando conoces dos lados y el ángulo entre ellos (LAL) o cuando te dan los tres lados y necesitas despejar un ángulo.',
      };
    }

    if (/base media/.test(tNorm) && mode !== 'trapecio_aux' && solidType !== 'xy_trapecio') {
      const base = clamp(p.a || 5.2, 2.5, 7.5);
      return {
        idea: 'El segmento MN que conecta los puntos medios de dos lados del triángulo corre perfectamente paralelo a la base y mide exactamente su mitad.',
        why: 'El triángulo superior MBN comparte el ángulo superior con ABC y tiene dos lados reducidos a la mitad, así que son semejantes con razón 1/2.',
        proofTex: '\\triangle MBN \\sim \\triangle ABC \\quad (k = \\tfrac{1}{2}) \\\\ MN \\parallel AC \\quad \\text{y} \\quad MN = \\frac{AC}{2}',
        check: `Con base AC = ${F(base)}: la base media mide MN = ${F(base)} / 2 = ${F(base / 2)} ✓`,
        tip: 'Cada vez que veas un punto medio en un lado de un triángulo, intenta trazar una paralela a la base: suele destrabar el problema al instante.',
      };
    }

    if (/mediana relativa a la hipotenusa/.test(tNorm)) {
      const r = clamp((p.a || 5.4) * 0.5, 2, 3.4);
      return {
        idea: 'En todo triángulo rectángulo, la mediana que cae del ángulo recto al punto medio de la hipotenusa mide exactamente lo mismo que cada mitad de la hipotenusa.',
        why: 'Todo triángulo rectángulo puede inscribirse en una semicircunferencia cuyo diámetro es la hipotenusa; por eso AM, MC y BM son simplemente tres radios del mismo círculo.',
        proofTex: 'M = \\text{circuncentro} \\\\ AM = MC = BM = R = \\frac{AC}{2}',
        check: `Con hipotenusa AC = ${F(2 * r)}: AM = MC = BM = ${F(r)} (los tres tramos marcados son iguales) ✓`,
        tip: 'Este trazo parte el triángulo rectángulo en dos triángulos isósceles (AMB y BMC): úsalo para trasladar ángulos sin esfuerzo.',
      };
    }

    if (/baricentro/.test(tNorm)) {
      const med = 3.6;
      return {
        idea: 'El baricentro G es el centro de gravedad donde se cruzan las tres medianas. Siempre divide cada mediana en proporción 2 a 1: el doble desde el vértice que hacia el lado.',
        why: 'Al unir dos puntos medios aparece una base media paralela al lado y de mitad de longitud, formando dos triángulos semejantes en razón 2 : 1 justo alrededor de G.',
        proofTex: 'MN \\parallel AB,\\; MN = \\frac{AB}{2} \\\\ \\triangle ABG \\sim \\triangle NMG \\Rightarrow BG = 2\\,GM',
        check: `Si una mediana mide ${F(med)} (3k), entonces BG = 2k = ${F((2 * med) / 3)} y GM = k = ${F(med / 3)} ✓`,
        tip: 'Las tres medianas también dividen el triángulo en 6 triangulitos de igual área; recuerda siempre que el tramo largo (2k) va pegado al vértice.',
      };
    }

    if (/incentro/.test(tNorm) && mode === 'ceviana_teoremas') {
      return {
        idea: 'El incentro I divide la bisectriz interior BD en dos tramos cuya razón compara la suma de los dos lados que abrazan el ángulo contra la base opuesta.',
        why: 'Aplicas el teorema de la bisectriz en el triángulo grande (para hallar AD) y de nuevo en el subtriángulo ABD donde AI también es bisectriz.',
        proofTex: 'AD = \\frac{b\\,c}{a+c} \\\\ \\frac{BI}{ID} = \\frac{c}{AD} = \\frac{a + c}{b}',
        check: 'En la figura del visor, la razón BI / ID coincide exactamente con (a + c) / b ✓',
        tip: 'No lo confundas con el baricentro (que siempre es 2/1): en el incentro la razón depende de los lados del triángulo y solo vale 2/1 si el triángulo es equilátero.',
      };
    }

    if (/bisectriz exterior/.test(tNorm)) {
      return {
        idea: 'La bisectriz exterior divide la prolongación de la base en dos distancias medidas desde D (m hasta A y n hasta B) que guardan la misma razón que los lados a y b.',
        why: 'Trazando por B una paralela a la bisectriz exterior CD se forma un triángulo isósceles dentro de AC y se aplica Tales directamente.',
        proofTex: 'BE \\parallel CD \\Rightarrow CE = b \\\\ \\frac{a}{b} = \\frac{m}{n}',
        check: 'En el diagrama, la razón de los lados a/b coincide con la razón de las distancias m/n medidas hasta el pie exterior D ✓',
        tip: 'Ojo con las medidas: m va desde el vértice más lejano hasta D (incluye toda la base AB más n), no es solo el lado AB.',
      };
    }

    if (/teorema de la bisectriz/.test(tNorm)) {
      const a = 3.96, b = 4.6, c = 5.4;
      const m = (c * a) / (a + b), n = c - m;
      return {
        idea: 'La bisectriz interior parte el lado opuesto en dos segmentos m y n que heredan exactamente la misma proporción que los dos lados laterales a y b.',
        why: 'Si prolongas un lado y trazas una paralela a la bisectriz por el otro vértice, formas un triángulo isósceles que traslada el lado b y activa el teorema de Tales.',
        proofTex: 'BE \\parallel CD \\Rightarrow CE = b \\\\ \\frac{a}{b} = \\frac{m}{n}',
        check: `Con a ≈ ${F(a)}, b ≈ ${F(b)} → m ≈ ${F(m)}, n ≈ ${F(n)}: a/b = ${F(a / b)} y m/n = ${F(m / n)} ✓`,
        tip: 'El segmento mayor siempre cae debajo del lado mayor; si a = b, la bisectriz cae justo en el punto medio.',
      };
    }

    if (/menelao/.test(tNorm)) {
      return {
        idea: 'Cuando una recta secante atraviesa dos lados del triángulo y la prolongación del tercero, el producto alternado de los seis tramos en que se parten los lados siempre da 1.',
        why: 'Basta trazar una paralela a la recta secante por uno de los vértices y encadenar dos proporciones de Tales; al multiplicarlas, el segmento auxiliar se cancela.',
        proofTex: '\\frac{AP}{PC} \\cdot \\frac{CQ}{QB} \\cdot \\frac{BR}{RA} = 1 \\\\ a \\cdot c \\cdot e = b \\cdot d \\cdot f',
        check: 'Recorriendo el triángulo del visor en ciclo (A→P→C→Q→B→R→A), el producto alternado (a·c·e) / (b·d·f) da exactamente 1 ✓',
        tip: 'Para no equivocarte al armar las fracciones, empieza en un vértice y alterna siempre: vértice→corte sobre corte→siguiente vértice, sin saltarte el último punto exterior R.',
      };
    }

    if (/ceva/.test(tNorm)) {
      return {
        idea: 'Si tres cevianas trazadas desde los vértices se cruzan en un mismo punto interior O, el producto alternado de los seis tramos sobre el borde del triángulo siempre vale 1.',
        why: 'Cada par de segmentos sobre un lado tiene la misma razón que las áreas de los triángulos que comparten ceviana; al multiplicar las tres razones todas las áreas se cancelan.',
        proofTex: '\\frac{AF}{FB} = \\frac{S_{AOC}}{S_{BOC}},\\; \\frac{BD}{DC} = \\frac{S_{AOB}}{S_{AOC}},\\; \\frac{CE}{EA} = \\frac{S_{BOC}}{S_{AOB}} \\\\ \\frac{AF}{FB} \\cdot \\frac{BD}{DC} \\cdot \\frac{CE}{EA} = 1',
        check: 'En el triángulo del visor con concurrencia en O, (a·c·e) / (b·d·f) = 1 ✓',
        tip: 'Diferencia rápida: Ceva une tres vértices en un punto interior O; Menelao usa una sola recta que corta el triángulo por fuera.',
      };
    }

    if (/stewart/.test(tNorm)) {
      const a = 3.96, b = 4.6, m = 2.05, n = 3.35, c = m + n;
      const x = Math.sqrt((a * a * n + b * b * m) / c - m * n);
      return {
        idea: 'El teorema de Stewart te permite hallar el largo exacto de cualquier ceviana interior x sabiendo solo los lados del triángulo y cómo parte la base en m y n.',
        why: 'Aplicas Ley de Cosenos a los dos subtriángulos alrededor del pie D; como sus ángulos en D suman 180°, sus cosenos tienen signos opuestos y se eliminan al ponderarlos por n y m.',
        proofTex: 'a^2 = x^2 + m^2 - 2xm\\cos\\theta \\\\ b^2 = x^2 + n^2 + 2xn\\cos\\theta \\\\ x^2 c = a^2 n + b^2 m - m n c',
        check: `Con a ≈ ${F(a)}, b ≈ ${F(b)}, m ≈ ${F(m)}, n ≈ ${F(n)} (c = ${F(c)}): x²c = ${F(x * x * c)} y a²n + b²m − mnc = ${F(a * a * n + b * b * m - m * n * c)} ✓`,
        tip: 'Recuerda el cruce: el lado a se multiplica por el tramo opuesto n, y el lado b por el tramo opuesto m.',
      };
    }

    if (/mediana|apolonio/.test(tNorm) && (mode === 'ceviana_teoremas' || mode === 'tri_lineas')) {
      const a = 4, b = 4.5, c = 5.4;
      const mc = Math.sqrt((2 * (a * a + b * b) - c * c) / 4);
      return {
        idea: 'La fórmula de la mediana (Apolonio) relaciona los tres lados del triángulo directamente con el largo de la mediana que cae al punto medio del lado c.',
        why: 'Es el caso especial de Stewart cuando m = n = c/2: al reemplazar ambos tramos por la mitad de c, todo se simplifica en una suma muy limpia.',
        proofTex: 'm = n = \\frac{c}{2} \\text{ en Stewart:} \\\\ a^2 + b^2 = 2m_c^2 + \\frac{c^2}{2}',
        check: `Con a = ${F(a)}, b = ${F(b)}, c = ${F(c)} → m_c = ${F(mc)}: a² + b² = ${F(a * a + b * b)} y 2m_c² + c²/2 = ${F(2 * mc * mc + (c * c) / 2)} ✓`,
        tip: 'El lado que va dividido entre 2 (c²/2) es siempre el lado sobre el cual cae la mediana.',
      };
    }

    if (/heron/.test(tNorm)) {
      const a = Math.max(1, p.a || 6);
      const b = Math.max(1, p.a2 || 5);
      const c = Math.max(1, p.c || 4);
      const valid = a + b > c && a + c > b && b + c > a;
      const sa = valid ? a : 6, sb = valid ? b : 5, sc = valid ? c : 5;
      const sp = (sa + sb + sc) / 2;
      const area = Math.sqrt(Math.max(0, sp * (sp - sa) * (sp - sb) * (sp - sc)));
      return {
        idea: 'La fórmula de Herón calcula el área exacta de cualquier triángulo conociendo únicamente sus tres lados, sin necesidad de hallar alturas ni ángulos.',
        why: 'Se obtiene sustituyendo sen θ = √(1 − cos²θ) en el área trigonométrica y reemplazando cos θ mediante la Ley de Cosenos, factorizando todo con el semiperímetro p.',
        proofTex: 'p = \\frac{a+b+c}{2} \\\\ A = \\sqrt{p(p-a)(p-b)(p-c)}',
        check: `Con lados ${F(sa)}, ${F(sb)}, ${F(sc)} (p = ${F(sp)}): √(${F(sp)}·${F(sp - sa)}·${F(sp - sb)}·${F(sp - sc)}) = ${F(area)} u² ✓`,
        tip: 'Error clásico de examen: p es el SEMIPERÍMETRO (la mitad de la suma), nunca el perímetro completo.',
      };
    }

    if (mode === 'trig_triangulo' || (/area/.test(tNorm) && /sen|sin|trig/.test(both))) {
      const a = clamp(p.a || 5, 2.2, 7.2);
      const b = clamp(p.a2 || p.h || 3.4, 1.8, 5.4);
      const deg = clamp(p.angle > 12 && p.angle < 165 ? p.angle : 54, 15, 160);
      const rad = (deg * PI) / 180;
      const h = b * Math.sin(rad);
      const area = 0.5 * a * b * Math.sin(rad);
      return {
        idea: 'Si conoces dos lados y el ángulo θ que forman entre sí, el área sale al instante: el producto a·b·sen θ ya lleva escondida la altura vertical h = b·sen θ.',
        why: 'Basta ver el triángulo rectángulo formado por la altura h: sen θ = h/b, así que al reemplazar h en (a·h)/2 obtienes la forma trigonométrica.',
        proofTex: 'h = b\\operatorname{sen}\\theta \\\\ S = \\frac{a \\cdot h}{2} = \\frac{1}{2}\\,a\\,b\\operatorname{sen}\\theta',
        check: `Con a = ${F(a)}, b = ${F(b)} y θ = ${F(deg)}° (h = ${F(h)}): ½·${F(a)}·${F(b)}·sen ${F(deg)}° = ${F(area)} u² ✓`,
        tip: 'Asegúrate de usar el ángulo que está justo ENTRE los dos lados a y b; si el ángulo es de 30° o 150°, sen θ = 1/2 y el área es simplemente a·b/4.',
      };
    }

    if (mode === 'relacion_areas' || /relacion de areas|relaciones de areas|razon de areas/.test(tNorm)) {
      if (/trapecio|diagonal/.test(tNorm)) {
        const B = clamp(p.a || 5.4, 3, 7.2);
        const b = clamp(p.a2 || 2.8, 1.6, B - 0.6);
        const hT = clamp(p.h || 2.8, 1.8, 4.4);
        const yO = (hT * B) / (B + b);
        const s1 = (b * (hT - yO)) / 2;
        const s2 = (B * yO) / 2;
        const sLat = Math.sqrt(s1 * s2);
        return {
          idea: 'Al trazar las dos diagonales de un trapecio, las dos alas laterales siempre tienen exactamente la misma área S, y su cuadrado iguala al producto de los triángulos superior e inferior.',
          why: 'Los triángulos ABD y ABC comparten base y altura, así que al restar la parte inferior común quedan iguales las alas; luego la proporción de áreas en las diagonales da S₁/S = S/S₂.',
          proofTex: 'S_{\\text{izq}} = S_{\\text{der}} = S \\\\ \\frac{S_1}{S} = \\frac{S}{S_2} \\Rightarrow S^2 = S_1 \\cdot S_2',
          check: `Con B = ${F(B)}, b = ${F(b)} (S₁ = ${F(s1)}, S₂ = ${F(s2)}): cada ala mide S = √(S₁·S₂) = ${F(sLat)} u² ✓`,
          tip: 'Además el área total del trapecio se escribe muy bonito como (√S₁ + √S₂)²: te resuelve preguntas difíciles en dos segundos.',
        };
      }
      const base = clamp(p.a || 5.4, 2.8, 7.4);
      const hT = clamp(p.h || 3.3, 2, 4.8);
      const t = /mediana|igual|mitad/.test(tNorm) ? 0.5 : 0.37;
      const m = base * t, n = base * (1 - t);
      const s1 = (m * hT) / 2, s2 = (n * hT) / 2;
      return {
        idea: 'Cuando dos triángulos comparten el mismo vértice y se apoyan sobre la misma recta base, sus áreas se reparten exactamente en la misma proporción que sus bases m y n.',
        why: 'Ambos triángulos tienen exactamente la misma altura h; al dividir sus áreas (m·h/2) entre (n·h/2), el factor h/2 se cancela.',
        proofTex: '\\frac{S_1}{S_2} = \\frac{\\tfrac{1}{2}m\\,h}{\\tfrac{1}{2}n\\,h} = \\frac{m}{n}',
        check: `Con m = ${F(m)} y n = ${F(n)}: S₁/S₂ = ${F(s1)}/${F(s2)} = ${F(s1 / s2)} y m/n = ${F(m / n)} ✓`,
        tip: 'Funciona como un superpoder con cevianas: si la base se parte como 2 : 3, pon de frente áreas 2S y 3S sin calcular ninguna altura.',
      };
    }

    if (mode === 'tri_tales_inradio' || /corolario de t[h]?ales/.test(tNorm) || (/inradio/.test(tNorm) && /circunradio/.test(tNorm))) {
      if (/t[h]?ales/.test(tNorm)) {
        const bm = 1.9, ma = 2.32;
        return {
          idea: 'Trazar una recta paralela a un lado dentro de un triángulo recorta un triángulo superior en miniatura y divide ambos lados laterales exactamente en la misma proporción.',
          why: 'Como MN ∥ AC, los ángulos correspondientes son iguales; por criterio AA los triángulos MBN y ABC son semejantes y sus segmentos quedan proporcionales.',
          proofTex: 'MN \\parallel AC \\Rightarrow \\triangle MBN \\sim \\triangle ABC \\\\ \\frac{BM}{MA} = \\frac{BN}{NC}',
          check: `Con razón actual de corte t = 0.45: BM/MA = ${F(bm / ma)} coincide con BN/NC = ${F(bm / ma)} ✓`,
          tip: 'Cuidado con la base paralela MN: para hallar MN debes usar el lado COMPLETO (BM/BA = MN/AC), nunca solo el tramo inferior MA.',
        };
      }
      const R = clamp(p.r || 2.5, 1.5, 3.8);
      const sA = R * 1.96, sB = R * 1.13, sC = R * 1.7;
      const sp = (sA + sB + sC) / 2;
      const area = (sA * sB * sC) / (4 * R);
      const rIn = area / sp;
      return {
        idea: 'El área de un triángulo conecta los dos círculos clave: el círculo inscrito (radio r, que toca los lados por dentro) y el circunscrito (radio R, que pasa por los tres vértices).',
        why: 'Uniendo el incentro I con los vértices partes el triángulo en tres de altura r (dando S = p·r), y reemplazando sen C = c/(2R) en el área trigonométrica sale S = abc/(4R).',
        proofTex: 'S = \\frac{ar + br + cr}{2} = p \\cdot r \\\\ S = \\frac{1}{2}ab\\left(\\frac{c}{2R}\\right) = \\frac{abc}{4R}',
        check: `Con R = ${F(R)} y r = ${F(rIn)}: p·r = ${F(sp * rIn)} u² y abc/(4R) = ${F(area)} u² ✓`,
        tip: 'Si conoces los tres lados y te piden el inradio r o el circunradio R, calcula primero el área con Herón y luego despeja directo.',
      };
    }

    if (mode === 'thales' || /t[h]?ales/.test(tNorm)) {
      const h1 = clamp(p.a ? p.a * 0.65 : 1.9, 1.1, 2.8);
      const h2 = clamp(p.a2 ? p.a2 * 0.65 : 1.5, 1, 2.6);
      return {
        idea: 'Tres o más rectas paralelas actúan como pisos de un edificio: sin importar cuán inclinadas crucen las secantes, la proporción entre los tramos de un lado se replica exacta en el otro.',
        why: 'La razón entre los tramos de cualquier secante depende únicamente de la separación vertical entre los pisos paralelos (h₁/h₂), que es igual para ambas rectas.',
        proofTex: 'L_1 \\parallel L_2 \\parallel L_3 \\\\ \\frac{AB}{BC} = \\frac{h_1}{h_2} = \\frac{DE}{EF}',
        check: `Con separaciones h₁ = ${F(h1)} y h₂ = ${F(h2)}: tanto AB/BC como DE/EF valen ${F(h1 / h2)} ✓`,
        tip: 'Siempre respeta la correspondencia de pisos: tramo superior entre tramo inferior en la izquierda igual a superior entre inferior en la derecha.',
      };
    }

    if (mode === 'tri_semejanza' || /semejanza|congruencia/.test(tNorm)) {
      const isCong = /congruen/.test(tNorm);
      const k = isCong ? 1 : clamp(Number(raw.k) || 0.62, 0.45, 0.85);
      const b1 = clamp(p.a || 3.6, 2.2, 4.8);
      return {
        idea: isCong
          ? 'Dos triángulos congruentes son copias exactas: tienen los mismos ángulos y los mismos lados, aunque uno esté rotado o volteado.'
          : 'Dos triángulos semejantes tienen exactamente la misma forma (sus ángulos coinciden), pero uno es una versión a escala k del otro.',
        why: isCong
          ? 'Basta confirmar un criterio mínimo (LAL, ALA o LLL) para garantizar que todos los demás lados y ángulos también coinciden.'
          : 'Al conservar los tres ángulos, cada longitud (lados, alturas, medianas, radios) se multiplica por la misma constante k y el área por k².',
        proofTex: isCong
          ? '\\triangle ABC \\cong \\triangle A\'B\'C\' \\\\ a = a\',\\; b = b\',\\; c = c\''
          : '\\triangle ABC \\sim \\triangle A\'B\'C\' \\\\ \\frac{a\'}{a} = \\frac{b\'}{b} = \\frac{c\'}{c} = k,\\quad \\frac{A\'}{A} = k^2',
        check: isCong
          ? `Con base c = ${F(b1)}: ambos triángulos mantienen c = c' = ${F(b1)} (k = 1) ✓`
          : `Con escala k = ${F(k)} y base ${F(b1)}: la base homóloga mide ${F(b1 * k)} y el área se reduce por k² = ${F(k * k)} ✓`,
        tip: 'Para no cruzar lados homólogos, empareja siempre los lados que miran al mismo ángulo (opuesto a α con opuesto a α).',
      };
    }

    /* ---------- 4. CUADRILÁTEROS Y TRAPECIOS ---------- */
    if (mode === 'trapecio_aux' || (/trapecio/.test(tNorm) && !/circular/.test(tNorm))) {
      const B = Math.max(p.a || 6, p.a2 || 3);
      const b = Math.min(p.a || 6, p.a2 || 3);
      const hT = Math.max(1.4, p.h || 2.6);
      if (/segmento entre puntos medios de diagonales/.test(tNorm)) {
        return {
          idea: 'Si ubicas los puntos medios P y Q de las dos diagonales del trapecio, el tramo PQ queda alineado sobre la mediana y vale justo la semidiferencia de las bases.',
          why: 'Tomando la mediana completa (B + b)/2 y restándole los dos extremos que son bases medias de triángulos (b/2 a cada lado), queda exactamente (B − b)/2.',
          proofTex: 'MN = \\frac{B + b}{2},\\quad MP = NQ = \\frac{b}{2} \\\\ PQ = \\frac{B + b}{2} - b = \\frac{B - b}{2}',
          check: `Con B = ${F(B)} y b = ${F(b)}: PQ = (${F(B)} − ${F(b)}) / 2 = ${F((B - b) / 2)} ✓`,
          tip: 'Cuidado al confundir signos: la mediana (base media) suma (B + b)/2; el segmento entre diagonales resta (B − b)/2.',
        };
      }
      if (/cruce de diagonales/.test(tNorm)) {
        const x = (2 * B * b) / (B + b);
        return {
          idea: 'La paralela a las bases que pasa justo por el cruce O de las diagonales queda partida en dos mitades iguales y su largo total es la media armónica de B y b.',
          why: 'Por semejanza en los triángulos laterales (EO/B = CE/CB y EO/b = AE/AC), cada mitad EO y OF vale Bb/(B + b), así que juntas dan 2Bb/(B + b).',
          proofTex: '\\frac{1}{EO} = \\frac{1}{B} + \\frac{1}{b} \\Rightarrow EO = OF = \\frac{Bb}{B+b} \\\\ EF = \\frac{2Bb}{B+b}',
          check: `Con B = ${F(B)} y b = ${F(b)}: EF = (2·${F(B)}·${F(b)}) / (${F(B)} + ${F(b)}) = ${F(x)} ✓`,
          tip: 'Nota curiosa útil en examen: el punto de cruce O siempre divide el segmento EF exactamente por la mitad, incluso en trapecios escalenos.',
        };
      }
      if (/area/.test(tNorm)) {
        const area = ((B + b) * hT) / 2;
        return {
          idea: 'El área del trapecio equivale a multiplicar su base media (el promedio de B y b) por la altura perpendicular h.',
          why: 'Si giras una copia idéntica del trapecio y la pegas al costado, armas un paralelogramo de base B + b y altura h; la mitad de eso es el área del trapecio.',
          proofTex: 'A = \\frac{B + b}{2} \\cdot h = m \\cdot h',
          check: `Con B = ${F(B)}, b = ${F(b)} y h = ${F(hT)}: A = (${F(B)} + ${F(b)})/2 · ${F(hT)} = ${F(area)} u² ✓`,
          tip: 'Si el problema te da directo la mediana m y la altura h, ni siquiera necesitas hallar B y b por separado: multiplica m·h.',
        };
      }
      return {
        idea: 'La base media MN une los puntos medios de los lados no paralelos, corre paralela a ambas bases y mide exactamente el promedio entre B y b.',
        why: 'Una diagonal parte el trapecio en dos triángulos; la mediana queda dividida en dos bases medias que miden B/2 y b/2.',
        proofTex: 'MN = MP + PN = \\frac{B}{2} + \\frac{b}{2} = \\frac{B + b}{2}',
        check: `Con B = ${F(B)} y b = ${F(b)}: m = (${F(B)} + ${F(b)}) / 2 = ${F((B + b) / 2)} ✓`,
        tip: 'Recuerda que MN siempre queda a mitad de altura (h/2) y divide cualquier diagonal también por su punto medio.',
      };
    }

    if (mode === 'cuad_especial' || /varignon|euler.*cuadrilatero|bisectri.*(consecutiv|opuest)/.test(tNorm)) {
      if (/varignon/.test(tNorm)) {
        return {
          idea: 'No importa cuán irregular sea un cuadrilátero: al unir los puntos medios de sus cuatro lados siempre aparece un paralelogramo cuya área es exactamente la mitad de la original.',
          why: 'Cada par de lados opuestos del cuadrilátero interior son bases medias respecto a la misma diagonal (paralelos a ella y de la mitad de su largo).',
          proofTex: 'PQ \\parallel AC \\parallel MN,\\quad PQ = MN = \\frac{AC}{2} \\\\ A_{MNPQ} = \\frac{1}{2}\\,A_{ABCD}',
          check: 'En el visor, el cuadrilátero ámbar MNPQ es paralelogramo con perímetro igual a AC + BD y área exactamente igual a ½ A_ABCD ✓',
          tip: 'Si las diagonales del cuadrilátero grande son perpendiculares, Varignon da un rectángulo; si son iguales, da un rombo.',
        };
      }
      if (/euler/.test(tNorm)) {
        return {
          idea: 'El teorema de Euler generaliza la ley del paralelogramo a cualquier cuadrilátero: la diferencia entre la suma de cuadrados de los lados y la de las diagonales mide 4x², donde x une los puntos medios de las diagonales.',
          why: 'Aplicando la fórmula de la mediana en los triángulos formados por las diagonales y luego en el triángulo que contiene a MN, los términos intermedios se agrupan en 4x².',
          proofTex: 'a^2+b^2+c^2+d^2 = d_1^2 + d_2^2 + 4x^2',
          check: 'En la figura del visor, el segmento rojo x = MN mide cuánto le falta al cuadrilátero para ser un paralelogramo (donde x = 0) ✓',
          tip: 'En todo paralelogramo las diagonales se bisecan (M = N ⇒ x = 0), por lo que la fórmula se reduce directo a 2(a² + b²) = d₁² + d₂².',
        };
      }
      if (/consecutiv/.test(tNorm)) {
        return {
          idea: 'Cuando trazas las bisectrices interiores de dos ángulos vecinos del cuadrilátero, el ángulo x donde se encuentran vale exactamente el promedio de los otros dos ángulos del cuadrilátero.',
          why: 'Los cuatro ángulos suman 360° (2α + 2β + θ + ω = 360°), así que α + β = 180° − (θ + ω)/2; al reemplazar en el triángulo APB sale x = (θ + ω)/2.',
          proofTex: '\\alpha + \\beta = 180^{\\circ} - \\frac{\\theta + \\omega}{2} \\\\ x = 180^{\\circ} - (\\alpha + \\beta) = \\frac{\\theta + \\omega}{2}',
          check: 'En el cuadrilátero del visor, x coincide con el promedio de los dos ángulos superiores θ y ω ✓',
          tip: 'Fíjate en los vértices: x mira hacia el lado que comparten las bisectrices y se calcula con los dos ángulos donde NO se trazó bisectriz.',
        };
      }
      return {
        idea: 'Al cruzar las bisectrices de dos vértices opuestos de un cuadrilátero, el ángulo agudo que forman vale justo la semidiferencia de los otros dos ángulos.',
        why: 'Igualando la suma angular en los dos polígonos en que queda dividido el cuadrilátero se cancelan α y β, quedando x = |θ − ω|/2.',
        proofTex: 'x + \\alpha + \\beta + \\omega = 180^{\\circ} + \\dots \\\\ x = \\frac{|\\theta - \\omega|}{2}',
        check: 'En la escena actual, el ángulo agudo rojo en P coincide con la mitad de la diferencia entre D y B ✓',
        tip: 'Si los otros dos ángulos son iguales (como en un paralelogramo o cometa simétrica), x = 0°: las dos bisectrices resultan paralelas.',
      };
    }

    if (mode === 'inscriptible' || /ptolomeo|inscriptible|ciclico|brahmagupta/.test(tNorm)) {
      const degA = clamp(p.angle > 35 && p.angle < 145 ? p.angle : 74, 38, 142);
      if (/ptolomeo/.test(tNorm)) {
        return {
          idea: 'En todo cuadrilátero inscrito en una circunferencia, multiplicar sus dos diagonales da exactamente lo mismo que multiplicar los pares de lados opuestos y sumarlos.',
          why: 'Se traza un segmento auxiliar dentro de una diagonal para generar dos pares de triángulos semejantes (usando ángulos inscritos iguales) y se suman sus proporciones.',
          proofTex: 'x \\cdot y_1 = a \\cdot c,\\quad x \\cdot y_2 = b \\cdot d \\\\ x(y_1 + y_2) = x \\cdot y = a\\,c + b\\,d',
          check: 'Con los cuatro vértices sobre la circunferencia del visor, el producto de diagonales x·y iguala a a·c + b·d ✓',
          tip: 'Si aplicas Ptolomeo a un rectángulo (donde x = y, a = c y b = d), obtienes directamente el Teorema de Pitágoras.',
        };
      }
      return {
        idea: 'Un cuadrilátero entra perfecto dentro de una circunferencia si y solo si sus ángulos opuestos suman 180° (o si las diagonales producen el clásico “rebote” de ángulos iguales).',
        why: 'Los arcos que abarcan dos ángulos inscritos opuestos completan juntos la circunferencia entera de 360°, por lo que su suma es 360°/2 = 180°.',
        proofTex: '\\alpha + \\beta = \\frac{\\widehat{BCD} + \\widehat{BAD}}{2} = \\frac{360^{\\circ}}{2} = 180^{\\circ} \\\\ \\theta = \\omega \\;(\\text{rebote en mismo arco})',
        check: `Con α = ${F(degA)}° y su opuesto β = ${F(180 - degA)}°: α + β = ${F(degA)}° + ${F(180 - degA)}° = 180° ✓`,
        tip: 'Apenas detectes dos ángulos opuestos de 90° en un problema, dibuja mentalmente la circunferencia: te habilita el rebote de ángulos al instante.',
      };
    }

    if (mode === 'pitot' || /pitot/.test(tNorm)) {
      const r = clamp(p.r || 1.8, 1.1, 3.2);
      return {
        idea: 'Si una circunferencia cabe tocando por dentro los cuatro lados de un cuadrilátero, la suma de dos lados opuestos siempre es igual a la suma de los otros dos.',
        why: 'Desde cada vértice salen dos tangentes iguales hacia el círculo (x, y, z, w); al sumar lados opuestos aparecen exactamente las cuatro letras en ambos lados.',
        proofTex: 'a + c = (x+y) + (z+w) \\\\ b + d = (y+z) + (w+x) \\\\ a + c = b + d',
        check: `Con radio inscrito r = ${F(r)}, las parejas de tangentes iguales garantizan a + c = b + d (y área = p·r) ✓`,
        tip: 'No hace falta que el cuadrilátero sea simétrico: vale para cualquier cuadrilátero convexo que tenga un círculo tangente a sus 4 lados.',
      };
    }

    if (/steiner/.test(tNorm)) {
      return {
        idea: 'El teorema de Steiner es el hermano “exterior” de Pitot: cuando un cuadrilátero tiene una circunferencia exinscrita tangente a las prolongaciones de sus cuatro lados, las diferencias de lados opuestos son iguales.',
        why: 'Usando la igualdad de segmentos tangentes desde cada vértice hacia la circunferencia exterior, las prolongaciones se cancelan al restar lados opuestos.',
        proofTex: 'a - c = b - d \\quad (\\text{o } a + d = b + c)',
        check: 'Igualando las tangentes trazadas desde los vértices exteriores se cumple siempre |a − c| = |b − d| ✓',
        tip: 'Distínguelo de Pitot por la posición del círculo: Pitot = círculo adentro (sumas iguales); Steiner = círculo afuera (diferencias iguales).',
      };
    }

    if (mode === 'poncelet' || /poncelet/.test(tNorm)) {
      const a = Math.max(1.8, p.a || 4);
      const b = Math.max(1.8, p.h || 3);
      const c = Math.hypot(a, b);
      const rIn = (a + b - c) / 2;
      return {
        idea: 'En un triángulo rectángulo, sumar los dos catetos siempre supera a la hipotenusa exactamente en el diámetro (2r) de la circunferencia inscrita.',
        why: 'En el vértice recto los radios forman un cuadradito de lado r; los tramos sobrantes (a − r) y (b − r) se reflejan como tangentes iguales sobre la hipotenusa c.',
        proofTex: 'c = (a - r) + (b - r) \\\\ a + b = c + 2r',
        check: `Con a = ${F(a)}, b = ${F(b)}, c = ${F(c)} (r = ${F(rIn)}): a + b = ${F(a + b)} y c + 2r = ${F(c + 2 * rIn)} ✓`,
        tip: 'Solo sirve en triángulos RECTÁNGULOS. Para el clásico 3-4-5, el inradio vale r = 1; para un triángulo escalado k veces, r vale k.',
      };
    }

    /* ---------- 5. CIRCUNFERENCIA, POLÍGONOS Y REGIONES CIRCULARES ---------- */
    if (mode === 'circ_angulos' || /angulo central|semi.?inscrito|angulo inscrito/.test(tNorm)) {
      const deg = clamp(p.angle > 15 && p.angle < 170 ? p.angle : 80, 20, 165);
      if (/semi/.test(tNorm)) {
        return {
          idea: 'El ángulo semiinscrito se forma justo donde una cuerda se apoya sobre una recta tangente; igual que el inscrito, mide exactamente la mitad del arco que encierra.',
          why: 'El radio al punto de tangencia forma 90° con la tangente, y dentro del triángulo isósceles OAB la base forma 90° − θ/2; al restar queda θ/2.',
          proofTex: '\\angle OAT = 90^{\\circ},\\quad \\angle OAB = 90^{\\circ} - \\frac{\\theta}{2} \\\\ x = \\angle OAT - \\angle OAB = \\frac{\\theta}{2}',
          check: `Con arco AB = ${F(deg)}°: el ángulo entre tangente y cuerda mide ${F(deg)}° / 2 = ${F(deg / 2)}° ✓`,
          tip: 'Si ves una tangente y una cuerda saliendo del punto de contacto, el semiinscrito vale igual que cualquier ángulo inscrito que mire el mismo arco.',
        };
      }
      if (/inscrit/.test(tNorm)) {
        return {
          idea: 'Cuando el vértice se apoya sobre el borde de la circunferencia, la abertura se estrecha justo a la mitad del arco que mira enfrente.',
          why: 'Trazando el radio hacia el vértice aparecen triángulos isósceles cuyos ángulos de la base suman el ángulo central por teorema del ángulo exterior.',
          proofTex: '\\theta_{\\text{central}} = 2\\alpha \\\\ \\alpha = \\frac{\\widehat{AB}}{2}',
          check: `Con arco AB = ${F(deg)}°: el ángulo inscrito en P mide ${F(deg)}° / 2 = ${F(deg / 2)}° ✓`,
          tip: 'Caso estrella de examen: todo ángulo inscrito que mira un diámetro (arco de 180°) mide automáticamente 90°.',
        };
      }
      return {
        idea: 'Un ángulo central nace en el centro O de la circunferencia, por lo que su medida en grados coincide exactamente con la medida angular del arco que recorta.',
        why: 'Por definición, la medida angular de un arco se establece igual al ángulo central que lo subtiende.',
        proofTex: 'm\\angle AOB = m\\widehat{AB} = \\theta',
        check: `Con ángulo central θ = ${F(deg)}°: el arco destacado AB mide exactamente ${F(deg)}° ✓`,
        tip: 'No confundas medida angular del arco (en grados, igual a θ) con longitud del arco (en unidades, igual a θ·R en radianes).',
      };
    }

    if (mode === 'circ_cuerdas' || /teorema de las cuerdas/.test(tNorm) || (/angulo interior/.test(tNorm) && solidType === 'xy_circunferencia')) {
      const deg = clamp(p.angle > 20 && p.angle < 160 ? p.angle : 68, 25, 155);
      if (/angulo interior/.test(tNorm)) {
        return {
          idea: 'Al cruzarse dos cuerdas en un punto interior P (que no tiene por qué ser el centro), el ángulo que forman es el promedio de los dos arcos que quedan frente a frente.',
          why: 'Si cierras el triángulo conectando dos extremos opuestos, x es ángulo exterior igual a la suma de dos ángulos inscritos (uno de cada arco).',
          proofTex: 'x = \\frac{m\\widehat{AB}}{2} + \\frac{m\\widehat{CD}}{2} = \\frac{m\\widehat{AB} + m\\widehat{CD}}{2}',
          check: `Con tu ángulo interior actual x = ${F(deg)}°, la semisuma de los dos arcos destacados coincide exactamente con ${F(deg)}° ✓`,
          tip: 'Interior SUMA los arcos (semisuma); exterior RESTA los arcos (semidiferencia).',
        };
      }
      const R = clamp(p.r || 2.5, 1.5, 4.2);
      const dOP = Math.hypot(R * 0.22, R * 0.14);
      const pot = R * R - dOP * dOP;
      return {
        idea: 'Cuando dos cuerdas se cortan dentro del círculo en P, el producto de los dos pedazos de una cuerda siempre iguala al producto de los dos pedazos de la otra.',
        why: 'Uniendo extremos se forman dos triángulos semejantes porque sus ángulos inscritos miran los mismos arcos: PA/PC = PD/PB.',
        proofTex: '\\triangle PAC \\sim \\triangle PDB \\\\ \\frac{PA}{PD} = \\frac{PC}{PB} \\Rightarrow PA \\cdot PB = PC \\cdot PD',
        check: `Con radio R = ${F(R)} y el cruce actual P, ambos productos PA·PB y PC·PD dan la misma potencia ${F(pot)} ✓`,
        tip: 'Funciona incluso si una de las cuerdas es un diámetro perpendicular: allí los dos tramos iguales h cumplen h² = m·n.',
      };
    }

    if (mode === 'circ_ext_tangentes' || /tangentes desde un punto exterior|dos tangentes/.test(tNorm) || (/angulo exterior/.test(tNorm) && solidType === 'xy_circunferencia')) {
      const R = clamp(p.r || 2.1, 1.3, 3.6);
      const isSec = /secante/.test(tNorm) || (/angulo exterior/.test(tNorm) && !/tangente/.test(tNorm) && !/180/.test(txNorm));
      if (isSec) {
        const deg = clamp(p.angle > 14 && p.angle < 66 ? p.angle : 34, 14, 64);
        return {
          idea: 'Desde un punto exterior P, dos secantes recortan un arco lejano α y uno cercano β; el ángulo x en P mide exactamente la mitad de la diferencia entre ambos.',
          why: 'Al trazar una cuerda cruzada, el ángulo inscrito del arco mayor α actúa como exterior del triángulo formado con x y con el inscrito de β.',
          proofTex: '\\frac{\\alpha}{2} = x + \\frac{\\beta}{2} \\\\ x = \\frac{\\alpha - \\beta}{2}',
          check: `Con el ángulo exterior actual x = ${F(deg)}°, la semidiferencia (α − β)/2 de los dos arcos destacados da exactamente ${F(deg)}° ✓`,
          tip: 'Siempre resta el arco grande menos el arco chico; funciona igual para dos secantes, tangente-secante o dos tangentes.',
        };
      }
      const deg = clamp(p.angle > 22 && p.angle < 148 ? p.angle : 62, 24, 146);
      const halfRad = ((deg * 0.5) * PI) / 180;
      const tLen = R / Math.tan(halfRad);
      return {
        idea: 'Las dos tangentes trazadas desde un mismo punto exterior P siempre tienen exactamente el mismo largo (PA = PB), y el ángulo en P suma 180° con el arco menor que abrazan.',
        why: 'Los radios a los puntos de tangencia forman 90°, creando dos triángulos rectángulos congruentes (OAP ≅ OBP) y un cuadrilátero OAPB cuyos otros dos ángulos deben sumar 180°.',
        proofTex: '\\triangle OAP \\cong \\triangle OBP \\Rightarrow PA = PB \\\\ 90^{\\circ} + 90^{\\circ} + x + \\beta = 360^{\\circ} \\Rightarrow x + \\beta = 180^{\\circ}',
        check: `Con R = ${F(R)} y x = ${F(deg)}°: PA = PB = ${F(tLen)} y x + β = ${F(deg)}° + ${F(180 - deg)}° = 180° ✓`,
        tip: 'El “gorrito” (x + β = 180°) solo vale cuando AMBAS líneas son tangentes; si una es secante, vuelve a (α − β)/2.',
      };
    }

    if (mode === 'circ_tangente_secante' || /tangente.*secante|teorema de la tangente|teorema de las secantes|potencia/.test(tNorm)) {
      const R = clamp(p.r || 2.1, 1.3, 3.6);
      const deg = clamp(p.angle > 12 && p.angle < 110 ? p.angle : 36, 15, 105);
      const betaRad = (clamp(deg * 0.65, 22, 66) * PI) / 180;
      const d = R / Math.sin(betaRad);
      const pot = d * d - R * R;
      const pt = Math.sqrt(Math.max(0.01, pot));
      return {
        idea: 'Desde un punto exterior P, la tangente al cuadrado siempre iguala al producto de toda la secante completa PA por su parte exterior PB.',
        why: 'El ángulo semiinscrito en T iguala al inscrito en A; así los triángulos PTB y PAT resultan semejantes y producen PT/PA = PB/PT.',
        proofTex: '\\triangle PTB \\sim \\triangle PAT \\\\ \\frac{PT}{PA} = \\frac{PB}{PT} \\Rightarrow PT^2 = PA \\cdot PB',
        check: `Con R = ${F(R)} y PT = ${F(pt)}: PT² = ${F(pot)} coincide exactamente con el producto PA · PB ✓`,
        tip: 'Error número uno en examen: multiplicar la parte exterior PB por la cuerda interior AB. Siempre es TODA la secante (PA) por su parte de afuera (PB).',
      };
    }

    if (mode === 'circ_dos_secantes') {
      const R1 = clamp(p.r || 2.1, 1.1, 3.4);
      const R2 = clamp(p.r2 > 0 ? p.r2 : R1 * 0.72, 0.8, 3);
      if (/tangente/.test(tNorm)) {
        const tCom = 2 * Math.sqrt(R1 * R2);
        return {
          idea: 'Cuando dos circunferencias son tangentes exteriores, el segmento de tangente común entre sus puntos de contacto mide exactamente 2√(R·r).',
          why: 'Al bajar una paralela a la tangente común por el centro menor se arma un triángulo rectángulo de hipotenusa R + r y cateto vertical R − r.',
          proofTex: 't^2 + (R - r)^2 = (R + r)^2 \\\\ t^2 = 4Rr \\Rightarrow t = 2\\sqrt{Rr}',
          check: `Con R = ${F(R1)} y r = ${F(R2)}: t = 2√(${F(R1)}·${F(R2)}) = ${F(tCom)} ✓`,
          tip: 'Si metes una tercera circunferencia tangente a ambas y a la recta común, su radio x cumple 1/√x = 1/√R + 1/√r.',
        };
      }
      return {
        idea: 'Cuando dos circunferencias se cortan en M y N, la línea que une sus centros corta perpendicularmente a la cuerda común MN justo por su punto medio.',
        why: 'Ambos centros equidistan de M y N (son radios), por lo que la recta O₁O₂ es necesariamente la mediatriz del segmento MN.',
        proofTex: 'O_1M = O_1N = R,\\; O_2M = O_2N = r \\\\ O_1O_2 \\perp MN \\quad \\text{en el punto medio } H',
        check: `Con R = ${F(R1)} y r = ${F(R2)}, los centros están a distancia d = ${F((R1 + R2) * 0.68)} formando 90° en H ✓`,
        tip: 'Siempre traza O₁O₂ y el radio a una intersección M: te aparecen dos triángulos rectángulos pegados con la mitad de la cuerda en común.',
      };
    }

    if (mode === 'corona_sector' || /sector circular|corona|trapecio circular|segmento circular|semicirculo|cuadrante/.test(tNorm)) {
      const R = clamp(p.r || 2.8, 1.4, 4.6);
      const rIn = clamp(p.r2 > 0 && p.r2 < R - 0.15 ? p.r2 : R * 0.56, 0.4, R - 0.2);
      const deg = clamp(p.angle > 10 ? p.angle : 75, 15, 355);
      const rad = (deg * PI) / 180;
      if (/corona/.test(tNorm)) {
        const area = PI * (R * R - rIn * rIn);
        return {
          idea: 'La corona circular es el anillo comprendido entre dos círculos concéntricos; su área simplemente resta el círculo interior hueco al círculo exterior completo.',
          why: 'Al restar πR² − πr² y factorizar π queda π(R² − r²), que además coincide con π(t/2)² si conoces la cuerda tangente al círculo interior.',
          proofTex: 'A = \\pi R^2 - \\pi r^2 = \\pi(R^2 - r^2)',
          check: `Con R = ${F(R)} y r = ${F(rIn)}: A = π(${F(R * R)} − ${F(rIn * rIn)}) = ${F(area)} u² ✓`,
          tip: 'Atajo clásico: si te dan solo la cuerda AB tangente a la circunferencia menor, su mitad al cuadrado ya vale R² − r², así que A = π(AB/2)².',
        };
      }
      if (/trapecio circular/.test(tNorm)) {
        const area = (PI * (R * R - rIn * rIn) * deg) / 360;
        return {
          idea: 'Un trapecio circular es una tajada de corona circular de abertura θ; su área toma la fracción θ/360° de la corona completa.',
          why: 'Restas el sector pequeño al sector grande con el mismo ángulo θ; también puedes pensarlo como un trapecio curvo: promedio de arcos por el espesor (R − r).',
          proofTex: 'A = \\frac{\\theta}{360^{\\circ}}\\,\\pi(R^2 - r^2) = \\frac{L_1 + L_2}{2}(R - r)',
          check: `Con R = ${F(R)}, r = ${F(rIn)} y θ = ${F(deg)}°: A = ${F(area)} u² ✓`,
          tip: 'Si conoces los dos arcos L₁ y L₂ y la distancia entre ellos (R − r), la forma (L₁ + L₂)/2 · (R − r) evita pasar por ángulos.',
        };
      }
      if (/segmento circular/.test(tNorm)) {
        const aSec = 0.5 * R * R * rad;
        const aTri = 0.5 * R * R * Math.sin(rad);
        return {
          idea: 'El segmento circular es la “rebanada” que queda entre una cuerda y su arco; se calcula tomando toda la porción de pizza (sector) y quitándole el triángulo interior OAB.',
          why: 'El sector aporta ½R²θ (en radianes) y el triángulo isósceles de lados R, R y ángulo θ tiene área ½R²·sen θ.',
          proofTex: 'A_{\\text{seg}} = A_{\\text{sector}} - A_{\\triangle} \\\\ A_{\\text{seg}} = \\frac{\\theta}{360^{\\circ}}\\pi R^2 - \\frac{1}{2}R^2\\operatorname{sen}\\theta',
          check: `Con R = ${F(R)} y θ = ${F(deg)}°: sector (${F(aSec)}) − triángulo (${F(aTri)}) = ${F(aSec - aTri)} u² ✓`,
          tip: 'No mezcles unidades: si usas la forma ½R²(θ − sen θ), el primer θ debe ir obligatoriamente en radianes.',
        };
      }
      const aSec = (PI * R * R * deg) / 360;
      const arcL = R * rad;
      return {
        idea: 'Un sector circular es una porción de círculo de abertura θ: tanto su arco como su área guardan exactamente la misma fracción θ/360° respecto al círculo entero.',
        why: 'Por proporcionalidad directa, si 360° cubren πR², entonces θ grados cubren (θ/360°)·πR²; en radianes se simplifica a ½R²θ o ½L·R.',
        proofTex: 'L = \\frac{\\theta}{360^{\\circ}}(2\\pi R) \\\\ A = \\frac{\\theta}{360^{\\circ}}\\,\\pi R^2 = \\frac{L \\cdot R}{2}',
        check: `Con R = ${F(R)} y θ = ${F(deg)}°: arco L = ${F(arcL)} y área A = L·R/2 = ${F(aSec)} u² ✓`,
        tip: 'Fíjate en la forma A = (L·R)/2: funciona exactamente igual que el área de un triángulo con “base” curva L y “altura” R.',
      };
    }

    if (mode === 'estrella_poligono' || /estrellado|estrella/.test(tNorm)) {
      const n = clamp(Math.round(p.n >= 5 ? p.n : 5), 5, 12);
      const sum = 180 * (n - 4);
      return {
        idea: `En una estrella regular de ${n} puntas trazada saltando de 2 en 2 vértices, la suma de todas las puntas depende solo de n y vale 180°(n − 4).`,
        why: 'Cada punta es un ángulo inscrito que abarca el arco opuesto; al sumar las n puntas se cubre la circunferencia (n − 4) veces en semivueltas.',
        proofTex: 'S_{\\text{puntas}} = 180^{\\circ}(n - 4)',
        check: `Para n = ${n} puntas: S = 180°(${n} − 4) = ${F(sum)}° (cada punta mide ${F(sum / n)}°) ✓`,
        tip: 'Para la clásica estrella de 5 puntas (n = 5), la suma de las 5 puntas siempre es 180°, incluso si la estrella no es regular.',
      };
    }

    if (mode === 'poligono_diag' || /poligono|diagonal/.test(tNorm)) {
      const n = clamp(Math.round(p.n || 6), 3, 12);
      const dTot = (n * (n - 3)) / 2;
      const sumI = 180 * (n - 2);
      return {
        idea: `Desde un solo vértice de un polígono de ${n} lados salen ${n - 3} diagonales que lo parten en ${n - 2} triángulos, y de ahí nacen tanto sus ángulos como el total de diagonales.`,
        why: 'Cada uno de los n vértices conecta con n − 3 vértices no vecinos, pero dividir entre 2 evita contar cada diagonal dos veces (de ida y de vuelta).',
        proofTex: 'D = \\frac{n(n - 3)}{2},\\quad S_i = 180^{\\circ}(n - 2) \\\\ \\theta_i = \\frac{180^{\\circ}(n - 2)}{n}',
        check: `Con n = ${n}: diagonales D = ${F(dTot)}, suma interior = ${F(sumI)}° y ángulo interior regular = ${F(sumI / n)}° ✓`,
        tip: 'Para hallar un ángulo interior de un polígono regular es más rápido sacar primero el exterior (360°/n) y restárselo a 180°.',
      };
    }

    /* ---------- 6. GEOMETRÍA DEL ESPACIO ---------- */
    if (mode === 'poliedro_euler' || (/euler/.test(tNorm) && !/cuadrilatero|recta/.test(tNorm))) {
      return {
        idea: 'En todo poliedro convexo cerrado, si sumas sus caras (C) con sus vértices (V), siempre obtienes exactamente dos unidades más que su número de aristas (A).',
        why: 'Si quitas una cara y aplastas la red sobre un plano, cada vez que agregas una arista que cierra una cara nueva (o agrega un vértice nuevo), la cuenta C + V − A se mantiene invariante en 2.',
        proofTex: 'C + V = A + 2',
        check: 'En el cubo resaltado del visor: C = 6 caras, V = 8 vértices y A = 12 aristas → 6 + 8 = 12 + 2 = 14 ✓',
        tip: 'Combinada con la regla de aristas por cara (A = suma de lados / 2), te resuelve casi cualquier problema de poliedros mixtos.',
      };
    }

    if (mode === 'tres_perpendiculares' || /tres perpendiculares|3 perpendiculares/.test(tNorm)) {
      return {
        idea: 'Si tienes un poste vertical (1ra ⊥ al plano P) y desde su pie H trazas una perpendicular a una recta L₂ del piso (2da ⊥), entonces la línea inclinada desde lo alto del poste hasta M cae automáticamente a 90° sobre L₂ (3ra ⊥).',
        why: 'Como L₂ es perpendicular tanto a la recta vertical L₁ como al segmento horizontal HM, resulta perpendicular a todo el plano AHM y por tanto a la oblicua AM.',
        proofTex: 'L_1 \\perp P \\;\\land\\; HM \\perp L_2 \\\\ \\Rightarrow L_2 \\perp \\text{Plano}(AHM) \\Rightarrow AM \\perp L_2',
        check: 'En el visor 3D ves los 3 cuadraditos de 90° encadenados: en H (vertical-piso), en M (HM-L₂) y en M (AM-L₂) ✓',
        tip: 'Úsalo para descubrir ángulos rectos “escondidos” en 3D y poder aplicar Pitágoras en el espacio (AM² = AH² + HM²).',
      };
    }

    if (mode === 'proyeccion_plano' || /proyeccion.*plano|area proyectada/.test(tNorm)) {
      const deg = clamp(p.angle > 8 && p.angle < 85 ? p.angle : 42, 10, 82);
      const W = clamp(p.a || 3, 1.8, 4.4);
      const L = clamp(p.h || 2.8, 1.8, 4.2);
      const areaA = W * L;
      const proy = areaA * Math.cos((deg * PI) / 180);
      return {
        idea: 'Cuando proyectas verticalmente una figura plana inclinada sobre el piso (como su sombra al mediodía), su ancho paralelo a la bisagra no cambia, pero el largo se encoge por cos θ.',
        why: 'Cualquier figura se puede descomponer en franjas perpendiculares a la bisagra; cada franja de largo L se proyecta como L·cos θ, así que el área entera se multiplica por cos θ.',
        proofTex: 'L_{\\text{proy}} = L\\cos\\theta \\\\ A_{\\text{proy}} = A \\cdot \\cos\\theta',
        check: `Con A = ${F(areaA)} u² e inclinación θ = ${F(deg)}°: A_proy = ${F(areaA)} · cos ${F(deg)}° = ${F(proy)} u² ✓`,
        tip: 'Sirve tanto para hallar la sombra proyectada como al revés: si te piden el ángulo diedro θ entre dos planos, despeja cos θ = A_proy / A.',
      };
    }

    if (mode === 'diedro_triedro' || /diedro|triedro/.test(tNorm)) {
      const deg = clamp(p.angle > 15 && p.angle < 165 ? p.angle : 62, 18, 162);
      if (/triedro/.test(tNorm)) {
        return {
          idea: 'Un ángulo triedro es la esquina espacial formada por tres rayos que salen de un mismo vértice O; sus tres caras angulares se comportan parecido a los lados de un triángulo, pero sin pasar de 360°.',
          why: 'Para poder cerrarse como esquina convexa en 3D, ninguna cara puede superar la suma de las otras dos y la suma total debe ser estrictamente menor que una vuelta plana.',
          proofTex: '0^{\\circ} < a + b + c < 360^{\\circ} \\\\ |b - c| < a < b + c',
          check: `Con abertura frontal actual de ${F(deg)}°, las tres caras del triedro en O cumplen ambas cotas espaciales ✓`,
          tip: 'Los tres diedros de un triedro también están acotados: siempre suman más de 180° y menos de 540°.',
        };
      }
      return {
        idea: 'El ángulo diedro mide qué tan abiertos están dos planos unidos por una bisagra (arista AB), igual que las páginas de un libro.',
        why: 'Para medirlo bien no vale cualquier ángulo: debes trazar dos rayos perpendiculares a la arista desde un mismo punto; el ángulo plano entre ellos es el diedro θ.',
        proofTex: 'OA \\perp L,\\; OB \\perp L \\\\ \\theta = m\\angle AOB \\in (0^{\\circ}, 180^{\\circ})',
        check: `Con tus planos abiertos a θ = ${F(deg)}°: el diedro es ${deg < 90 ? 'agudo' : Math.abs(deg - 90) < 0.5 ? 'recto (planos perpendiculares)' : 'obtuso'} ✓`,
        tip: 'Para construir el ángulo plano de un diedro en problemas 3D, el teorema de las tres perpendiculares suele ser tu mejor aliado.',
      };
    }

    if (mode === 'solidos_semejantes' || /solidos semejantes|piramides semejantes|conos semejantes|razon de volumenes/.test(tNorm)) {
      const k = clamp(Number(raw.k) || 0.62, 0.45, 0.8);
      return {
        idea: 'Cuando dos sólidos tienen la misma forma (o cortas una pirámide/cono con un plano paralelo a la base), sus alturas van como k, sus áreas como k² y sus volúmenes como k³.',
        why: 'Escalar todas las dimensiones lineales por k multiplica dos dimensiones en cada área (k·k = k²) y las tres dimensiones en el volumen (k·k·k = k³).',
        proofTex: '\\frac{h_1}{h_2} = k \\Rightarrow \\frac{A_1}{A_2} = k^2,\\quad \\frac{V_1}{V_2} = k^3',
        check: `Con razón lineal k = ${F(k)}: razón de áreas k² = ${F(k * k)} y razón de volúmenes k³ = ${F(k * k * k)} ✓`,
        tip: 'Si cortan un cono a la mitad de su altura (k = 1/2), el conito de arriba solo tiene 1/8 del volumen total; el tronco de abajo se queda con 7/8.',
      };
    }

    if (mode === 'pappus_revolucion' || /pappus|guldin/.test(tNorm)) {
      const r = clamp(p.r || 2.1, 1.2, 3.4);
      const hP = clamp(p.h || 2.6, 1.4, 4.2);
      const w = clamp(p.a || 1.1, 0.6, r * 0.9);
      const areaProf = w * hP;
      const vol = 2 * PI * r * areaProf;
      return {
        idea: 'Los teoremas de Pappus-Guldin calculan áreas y volúmenes de revolución sin integrales: solo multiplicas el tamaño de la figura generatriz por el recorrido circular (2π·x̄) que hace su centroide G.',
        why: 'Cada elemento de línea o área describe un anillo de circunferencia 2π·x; al promediar todas las distancias respecto al eje aparece justo la distancia x̄ del centro de gravedad.',
        proofTex: 'A_{\\text{rev}} = 2\\pi\\,\\bar{x}\\cdot L \\\\ V_{\\text{rev}} = 2\\pi\\,\\bar{x}\\cdot A',
        check: `Con perfil de área A = ${F(areaProf)} y centroide a x̄ = ${F(r)} del eje: V = 2π(${F(r)})(${F(areaProf)}) = ${F(vol)} u³ ✓`,
        tip: 'Recuerda ubicar bien x̄: para un triángulo rectángulo apoyado en el eje, su baricentro está a un tercio de la base (R/3).',
      };
    }

    if (mode === 'huso_sector_esfera' || /huso|cuna esferica|sector esferico|segmento esferico|zona esferica/.test(tNorm)) {
      const R = clamp(p.r || 2.4, 1.3, 4);
      const deg = clamp(p.angle > 12 && p.angle < 180 ? p.angle : 55, 15, 175);
      if (/cuna/.test(tNorm)) {
        const vol = (4 * PI * Math.pow(R, 3) * deg) / 1080;
        return {
          idea: 'Una cuña esférica es como un gajo de naranja de abertura α: su volumen es exactamente la fracción α/360° de toda la esfera.',
          why: 'Al repartir uniformemente el volumen total (4/3)πR³ entre los 360° de vuelta completa se simplifica directo a (πR³α)/270°.',
          proofTex: 'V_{\\text{cuña}} = \\frac{\\alpha}{360^{\\circ}}\\left(\\frac{4}{3}\\pi R^3\\right) = \\frac{\\pi R^3 \\alpha}{270^{\\circ}}',
          check: `Con R = ${F(R)} y α = ${F(deg)}°: V = π·${F(Math.pow(R, 3))}·${F(deg)} / 270 = ${F(vol)} u³ ✓`,
          tip: 'No confundas huso (solo la cáscara/área) con cuña (todo el gajo relleno/volumen).',
        };
      }
      if (/huso/.test(tNorm)) {
        const area = (4 * PI * R * R * deg) / 360;
        return {
          idea: 'El huso esférico es la cáscara de un gajo de esfera comprendido entre dos meridianos que forman ángulo α; su área es la fracción α/360° de toda la superficie esférica.',
          why: 'Tomando la proporción directa sobre el área total 4πR² de la esfera, el 4 y el 360° se simplifican en πR²α/90°.',
          proofTex: 'A_{\\text{huso}} = \\frac{\\alpha}{360^{\\circ}}(4\\pi R^2) = \\frac{\\pi R^2 \\alpha}{90^{\\circ}}',
          check: `Con R = ${F(R)} y α = ${F(deg)}°: A = π·${F(R * R)}·${F(deg)} / 90 = ${F(area)} u² ✓`,
          tip: 'Si el problema te pide el área TOTAL de la cuña, recuerda sumar además los dos semicírculos planos laterales (= πR²).',
        };
      }
      if (/sector/.test(tNorm)) {
        const hSec = clamp(p.hCap || R * 0.62, 0.35, R * 0.92);
        const vol = (2 * PI * R * R * hSec) / 3;
        return {
          idea: 'El sector esférico es un cono con tapa abombada (casquete) que nace en el centro de la esfera; su volumen equivale al de un cono cuya base fuera el área del casquete.',
          why: 'Dividiendo la superficie del casquete (2πRh) en infinitas pirámides delgadas de altura R hacia el centro O, el volumen suma ⅓(2πRh)·R.',
          proofTex: 'A_{\\text{casq}} = 2\\pi R h \\\\ V_{\\text{sector}} = \\frac{1}{3}A_{\\text{casq}}\\cdot R = \\frac{2}{3}\\pi R^2 h',
          check: `Con R = ${F(R)} y h = ${F(hSec)}: V = (2/3)π(${F(R * R)})(${F(hSec)}) = ${F(vol)} u³ ✓`,
          tip: 'Fíjate que solo necesitas R y la altura vertical h del casquete; no te hace falta calcular el radio de corte r₁.',
        };
      }
      const hZone = clamp(p.hCap || R * 0.85, 0.4, R * 1.4);
      const y1 = R - hZone * 0.36, y2 = R + hZone * 0.64;
      const r1 = Math.sqrt(Math.max(0.05, R * R - (y1 - R) * (y1 - R)));
      const r2 = Math.sqrt(Math.max(0.05, R * R - (y2 - R) * (y2 - R)));
      const aZona = 2 * PI * R * hZone;
      const vSeg = (PI * hZone / 6) * (hZone * hZone + 3 * r1 * r1 + 3 * r2 * r2);
      return {
        idea: 'Al rebanar una esfera entre dos planos paralelos separados por h, la banda curva lateral (zona esférica) siempre tiene área 2πRh, sin importar si el corte está cerca del ecuador o del polo.',
        why: 'Por el teorema de Arquímedes, la proyección horizontal sobre el cilindro circunscrito conserva exactamente el área de cada franja.',
        proofTex: 'A_{\\text{zona}} = 2\\pi R h \\\\ V_{\\text{seg}} = \\frac{\\pi h}{6}(h^2 + 3r_1^2 + 3r_2^2)',
        check: `Con R = ${F(R)}, h = ${F(hZone)} (r₁ = ${F(r1)}, r₂ = ${F(r2)}): A_zona = ${F(aZona)} u² y V_seg = ${F(vSeg)} u³ ✓`,
        tip: 'Dos zonas de igual altura h en una misma esfera siempre tienen la misma área lateral, aunque una parezca más ancha y la otra más inclinada.',
      };
    }

    if (mode === 'tronco_prisma_cilindro' || /tronco de (prisma|cilindro)|(prisma|cilindro) oblicuo|seccion recta/.test(tNorm)) {
      const isObl = /oblicu|seccion recta/.test(tNorm);
      const isCyl = /cilindr/.test(tNorm) || solidType === 'cylinder';
      if (isObl) {
        const h = clamp(p.h || 3.6, 1.8, 5.4);
        const tilt = clamp(p.tilt > 4 ? p.tilt : 24, 12, 38);
        const gLen = h / Math.cos((tilt * PI) / 180);
        return {
          idea: 'Cuando un prisma o cilindro está inclinado, su sección recta (corte perpendicular a las aristas) permite calcular área lateral y volumen igual que en un sólido recto.',
          why: 'Si rebanas la parte inclinada de arriba y la acomodas abajo, el cuerpo oblicuo se transforma en uno recto cuya base es la sección recta SR y cuya altura es la arista/generatriz g.',
          proofTex: 'A_L = P_{SR} \\cdot g \\\\ V = A_{SR} \\cdot g = A_B \\cdot h',
          check: `Con altura h = ${F(h)} e inclinación ${F(tilt)}°: la generatriz mide g = h / cos ${F(tilt)}° = ${F(gLen)} ✓`,
          tip: 'No mezcles parejas: el área de la BASE (A_B) va con la altura vertical h; el área de la SECCIÓN RECTA (A_SR) va con la arista inclinada g.',
        };
      }
      if (isCyl) {
        const r = clamp(p.r || 1.6, 0.9, 3);
        const gM = clamp(p.h || 4.2, 2.2, 6);
        const gm = clamp(p.a2 > 0 && p.a2 < gM - 0.5 ? p.a2 : gM * 0.46, 0.9, gM - 0.6);
        const e = (gM + gm) / 2;
        return {
          idea: 'Un tronco de cilindro recto tiene la tapa cortada en diagonal, pero su eje central e (el promedio de la generatriz mayor y la menor) actúa como si fuera la altura de un cilindro recto normal.',
          why: 'Lo que sobra por encima del corte medio en el lado alto encaja exactamente en el hueco que falta en el lado bajo.',
          proofTex: 'e = \\frac{g_M + g_m}{2} \\\\ A_L = 2\\pi r \\cdot e,\\quad V = \\pi r^2 \\cdot e',
          check: `Con r = ${F(r)}, g_M = ${F(gM)} y g_m = ${F(gm)}: eje e = ${F(e)} y V = π(${F(r * r)})(${F(e)}) = ${F(PI * r * r * e)} u³ ✓`,
          tip: 'Si el plano corta justo tocando el borde de la base, simplemente haz g_m = 0 y el eje queda e = g_M / 2.',
        };
      }
      const s = clamp(p.a || 3, 1.8, 4.4);
      const hA = clamp(p.h || 4.2, 2.2, 5.8);
      const hB = clamp(p.a2 > 0 ? p.a2 : hA * 0.72, 1.2, hA - 0.4);
      const hC = clamp(p.c > 0 ? p.c : hA * 0.42, 0.8, hB - 0.3);
      const aB = (s * s * Math.sqrt(3)) / 4;
      const vol = aB * ((hA + hB + hC) / 3);
      return {
        idea: 'En un tronco de prisma triangular recto, las tres aristas verticales pueden tener alturas distintas (a, b, c), y el volumen equivale al área de la base por el promedio de las tres.',
        why: 'Al descomponer el tronco en un prisma recto de altura menor más dos pirámides complementarias, los coeficientes se agrupan exactamente en (a + b + c)/3.',
        proofTex: 'V = A_B \\cdot \\frac{a + b + c}{3}',
        check: `Con A_B = ${F(aB)} y aristas (${F(hA)}, ${F(hB)}, ${F(hC)}): promedio = ${F((hA + hB + hC) / 3)} → V = ${F(vol)} u³ ✓`,
        tip: 'Ojo: el promedio directo de aristas solo aplica sin trucos al tronco de prisma TRIANGULAR (para bases de más lados, parte primero la base en triángulos).',
      };
    }

    if (solidType === 'spherical_cap' || /casquete/.test(tNorm)) {
      const R = Math.max(0.6, p.r || 2.4);
      const hc = clamp(p.hCap || 1.1, 0.25, 2 * R - 0.2);
      const aL = 2 * PI * R * hc;
      const vol = (PI * hc * hc * (3 * R - hc)) / 3;
      return {
        idea: 'El casquete esférico es la cúpula que queda al rebanar la parte superior de una esfera con un solo corte plano de altura h.',
        why: 'Su superficie curva hereda la fórmula de zona esférica 2πRh, y su volumen sale de restarle al sector esférico el cono interior que llega hasta el centro O.',
        proofTex: 'A_L = 2\\pi R h \\\\ V = \\frac{\\pi h^2}{3}(3R - h)',
        check: `Con R = ${F(R)} y h = ${F(hc)}: A_L = ${F(aL)} u² y V = ${F(vol)} u³ ✓`,
        tip: 'El radio del círculo de corte a siempre se relaciona con R y h por relaciones métricas en la circunferencia: a² = h(2R − h).',
      };
    }

    if (solidType === 'cone_frustum' || /tronco de cono/.test(tNorm)) {
      const r1 = Math.max(0.4, p.r || 2);
      const r2 = Math.max(0.2, p.r2 || 1);
      const h = Math.max(0.5, p.h || 4);
      const g = Math.hypot(h, r1 - r2);
      const aL = PI * (r1 + r2) * g;
      const vol = (PI * h * (r1 * r1 + r2 * r2 + r1 * r2)) / 3;
      return {
        idea: 'Un tronco de cono es un cono al que le cortaron la punta de forma paralela a la base; sus radios R y r se combinan con la generatriz g y la altura h.',
        why: 'Al restar el cono pequeño quitado al cono grande original y factorizar (R³ − r³)/(R − r) aparece el trinomio R² + r² + Rr.',
        proofTex: 'g = \\sqrt{h^2 + (R - r)^2} \\\\ A_L = \\pi(R + r)g,\\quad V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr)',
        check: `Con R = ${F(r1)}, r = ${F(r2)} y h = ${F(h)} (g = ${F(g)}): A_L = ${F(aL)} u² y V = ${F(vol)} u³ ✓`,
        tip: 'Si ves un corte axial del tronco de cono, es simplemente un trapecio isósceles de bases 2R y 2r y lado oblicuo g.',
      };
    }

    if (solidType === 'pyramid_frustum' || /tronco de piramide/.test(tNorm)) {
      const sm = calculateSolidMetrics('pyramid_frustum', p);
      return {
        idea: 'Un tronco de pirámide conserva dos bases semejantes paralelas (B₁ y B₂) unidas por caras trapeciales, y su volumen suma ambas bases más su media geométrica √(B₁B₂).',
        why: 'Proviene de restar el volumen de la pirámide superior retirada a la pirámide completa usando la semejanza lineal entre sus alturas.',
        proofTex: 'A_L = \\frac{P_1 + P_2}{2}\\,ap \\\\ V = \\frac{h}{3}\\left(B_1 + B_2 + \\sqrt{B_1 B_2}\\right)',
        check: `Con a₁ = ${F(p.a)}, a₂ = ${F(p.a2)} y h = ${F(p.h)}: A_L = ${F(sm.AL)} u² y V = ${F(sm.V)} u³ ✓`,
        tip: 'No olvides el término central √(B₁B₂): sin él estarías promediando mal el estrechamiento de las paredes.',
      };
    }

    if (['tetrahedron', 'cube', 'octahedron', 'dodecahedron', 'icosahedron'].includes(solidType) || /tetraedro|hexaedro|cubo|octaedro|dodecaedro|icosaedro|platonico|esfera (inscrita|circunscrita)/.test(tNorm)) {
      const a = Math.max(0.5, p.a || 3);
      if (solidType === 'tetrahedron' || /tetraedro/.test(tNorm)) {
        const h = (a * Math.sqrt(6)) / 3;
        const rIn = (a * Math.sqrt(6)) / 12;
        const rOut = (a * Math.sqrt(6)) / 4;
        return {
          idea: 'El tetraedro regular está formado por 4 triángulos equiláteros idénticos. Su altura cae justo en el centro de la base y el centro del sólido la divide en 3 partes arriba (R) y 1 parte abajo (r).',
          why: 'Aplicando Pitágoras entre una arista a y el circunradio de la base triangular (a/√3) sale h = a√6/3, y de allí tanto el volumen como los radios r = h/4 y R = 3h/4.',
          proofTex: 'h = \\frac{a\\sqrt{6}}{3},\\quad A_T = a^2\\sqrt{3},\\quad V = \\frac{a^3\\sqrt{2}}{12} \\\\ r = \\frac{a\\sqrt{6}}{12},\\quad R = \\frac{a\\sqrt{6}}{4}',
          check: `Con arista a = ${F(a)}: h = ${F(h)}, r = ${F(rIn)} y R = ${F(rOut)} (nota que R = 3r) ✓`,
          tip: 'Relación de oro en examen: en todo tetraedro regular la esfera circunscrita tiene exactamente el triple de radio que la inscrita (R = 3r).',
        };
      }
      if (solidType === 'octahedron' || /octaedro/.test(tNorm)) {
        const D = a * Math.SQRT2;
        const rIn = (a * Math.sqrt(6)) / 6;
        const rOut = D / 2;
        return {
          idea: 'El octaedro regular son dos pirámides cuadrangulares equiláteras pegadas por su base; sus tres diagonales son perpendiculares y miden igual que la diagonal de un cuadrado (a√2).',
          why: 'Como son 8 triángulos equiláteros, el área es 8·(a²√3/4) = 2a²√3, y el volumen junta dos pirámides de base a² y altura a/√2.',
          proofTex: 'D = a\\sqrt{2},\\quad A_T = 2a^2\\sqrt{3},\\quad V = \\frac{a^3\\sqrt{2}}{3} \\\\ r = \\frac{a\\sqrt{6}}{6},\\quad R = \\frac{a\\sqrt{2}}{2}',
          check: `Con arista a = ${F(a)}: diagonal D = ${F(D)}, r = ${F(rIn)} y R = ${F(rOut)} ✓`,
          tip: 'El octaedro regular es el dual del cubo: si unes los centros de las 6 caras de un cubo de arista L, nace un octaedro de arista L/√2.',
        };
      }
      if (solidType === 'dodecahedron' || /dodecaedro/.test(tNorm)) {
        const sm = calculateSolidMetrics('dodecahedron', p);
        return {
          idea: 'El dodecaedro regular cierra 12 caras pentagonales idénticas (20 vértices y 30 aristas), gobernadas por la razón áurea φ = (1 + √5)/2.',
          why: 'Cada cara es un pentágono regular y los radios inscrito y circunscrito se obtienen descomponiendo el sólido en 12 pirámides pentagonales desde el centro.',
          proofTex: 'C = 12,\\; V = 20,\\; A = 30 \\\\ r = \\frac{a}{20}\\sqrt{250+110\\sqrt{5}},\\quad R = \\frac{a\\sqrt{3}(1+\\sqrt{5})}{4}',
          check: `Con arista a = ${F(a)}: A_T = ${F(sm.AT)} u², V = ${F(sm.V)} u³, r = ${F(sm.notables[0].value)} y R = ${F(sm.notables[1].value)} ✓`,
          tip: 'Si te piden el número de diagonales espaciales, resta aristas y diagonales de caras al total de pares de vértices C(20,2): salen 100.',
        };
      }
      if (solidType === 'icosahedron' || /icosaedro/.test(tNorm)) {
        const sm = calculateSolidMetrics('icosahedron', p);
        return {
          idea: 'El icosaedro regular arma 20 triángulos equiláteros alrededor de 12 vértices y 30 aristas; es el poliedro regular que mejor aproxima una esfera.',
          why: 'Su área total es simplemente 20 veces el área de un triángulo equilátero (5a²√3), y su volumen suma 20 pirámides triangulares de altura r.',
          proofTex: 'A_T = 5a^2\\sqrt{3},\\quad V = \\frac{5a^3(3+\\sqrt{5})}{12} \\\\ r = \\frac{a\\sqrt{3}(3+\\sqrt{5})}{12},\\quad R = \\frac{a\\sqrt{10+2\\sqrt{5}}}{4}',
          check: `Con arista a = ${F(a)}: A_T = ${F(sm.AT)} u², V = ${F(sm.V)} u³, r = ${F(sm.notables[0].value)} y R = ${F(sm.notables[1].value)} ✓`,
          tip: 'Recuerda la simetría dual con el dodecaedro: intercambian caras y vértices (20 y 12), pero ambos comparten exactamente 30 aristas.',
        };
      }
      const D = a * Math.sqrt(3);
      return {
        idea: 'En el cubo (hexaedro regular), sus 6 caras cuadradas hacen que la diagonal espacial atraviese las tres dimensiones (a, a, a), mientras la esfera inscrita toca las caras (r = a/2) y la circunscrita toca las esquinas (R = D/2).',
        why: 'Aplicando Pitágoras primero en la base (d = a√2) y luego en vertical con la arista a obtienes D = √(a² + a² + a²) = a√3.',
        proofTex: 'D = a\\sqrt{3},\\quad A_T = 6a^2,\\quad V = a^3 \\\\ r = \\frac{a}{2},\\quad R = \\frac{a\\sqrt{3}}{2}',
        check: `Con arista a = ${F(a)}: D = ${F(D)}, r = ${F(a / 2)}, R = ${F(D / 2)} y V = ${F(a * a * a)} u³ ✓`,
        tip: 'No confundas diagonal de cara (a√2) con diagonal del cubo (a√3): la circunscrita usa la espacial (a√3/2).',
      };
    }

    if (solidType === 'hemisphere' || /semiesfera/.test(tNorm)) {
      const r = Math.max(0.4, p.r || 2);
      return {
        idea: 'Una semiesfera es exactamente media esfera, pero cuidado con su área total: además del domo curvo (2πR²), al cortarla aparece un círculo plano en la base (+πR²).',
        why: 'El volumen y la cáscara curva son la mitad de la esfera completa; sumar el círculo máximo de la base lleva el área total a 3πR².',
        proofTex: 'A_{\\text{curva}} = 2\\pi R^2,\\quad A_T = 3\\pi R^2 \\\\ V = \\frac{2}{3}\\pi R^3',
        check: `Con R = ${F(r)}: A_T = 3π(${F(r * r)}) = ${F(3 * PI * r * r)} u² y V = ${F((2 * PI * Math.pow(r, 3)) / 3)} u³ ✓`,
        tip: 'Trampa clásica de examen: si preguntan área TOTAL de una semiesfera sólida, la respuesta es 3πR², no 2πR².',
      };
    }

    if (solidType === 'sphere' || /esfera/.test(tNorm)) {
      const r = Math.max(0.4, p.r || 2);
      return {
        idea: 'En la esfera todo depende de un solo número: su radio R. Su superficie equivale exactamente a 4 círculos máximos y su volumen ocupa 2/3 del cilindro que la envuelve justo.',
        why: 'Arquímedes probó por el principio de Cavalieri que el volumen de la esfera es igual al del cilindro circunscrito (2πR³) menos dos conos de radio y altura R.',
        proofTex: 'A = 4\\pi R^2 \\\\ V = 2\\pi R^3 - 2\\left(\\frac{1}{3}\\pi R^3\\right) = \\frac{4}{3}\\pi R^3',
        check: `Con R = ${F(r)}: A = ${F(4 * PI * r * r)} u² y V = ${F((4 * PI * Math.pow(r, 3)) / 3)} u³ ✓`,
        tip: 'Fíjate en la relación A = 3V/R: si conoces cuánto vale el volumen y el área de una esfera, despejas el radio sin sacar raíces cúbicas.',
      };
    }

    if (solidType === 'cone' || /cono/.test(tNorm)) {
      const r = Math.max(0.4, p.r || 2);
      const h = Math.max(0.5, p.h || 4);
      const g = Math.hypot(r, h);
      return {
        idea: 'El cono circular recto combina un triángulo rectángulo rotando (radio r, altura h y generatriz g) con un volumen que ocupa exactamente un tercio del cilindro de igual base y altura.',
        why: 'Si desenrollas la pared lateral del cono obtienes un sector circular de radio g y arco 2πr, cuya área es (2πr·g)/2 = πrg.',
        proofTex: 'g = \\sqrt{r^2 + h^2},\\quad A_L = \\pi r g \\\\ A_T = \\pi r(r + g),\\quad V = \\frac{1}{3}\\pi r^2 h',
        check: `Con r = ${F(r)} y h = ${F(h)} (g = ${F(g)}): A_L = ${F(PI * r * g)} u² y V = ${F((PI * r * r * h) / 3)} u³ ✓`,
        tip: 'No metas la generatriz g en la fórmula del volumen ni la altura h en el área lateral: el volumen usa h, el área lateral usa g.',
      };
    }

    if (solidType === 'cylinder' || /cilindro/.test(tNorm)) {
      const r = Math.max(0.4, p.r || 2);
      const h = Math.max(0.5, p.h || 4);
      return {
        idea: 'Un cilindro recto apila círculos idénticos de área πr² hasta una altura h, y si abres su superficie lateral como una etiqueta de lata obtienes un rectángulo de base 2πr y altura h.',
        why: 'El área lateral es la de ese rectángulo (2πrh); sumarle las dos tapas (2πr²) da el área total, y multiplicar base por altura da el volumen.',
        proofTex: 'A_L = 2\\pi r h,\\quad A_T = 2\\pi r(r + h) \\\\ V = \\pi r^2 h',
        check: `Con r = ${F(r)} y h = ${F(h)}: A_L = ${F(2 * PI * r * h)} u², A_T = ${F(2 * PI * r * (r + h))} u² y V = ${F(PI * r * r * h)} u³ ✓`,
        tip: 'Un “cilindro equilátero” significa que su corte vertical es un cuadrado, es decir, la altura vale el diámetro (h = 2r).',
      };
    }

    if (['pyramid', 'pyramid_tri', 'pyramid_hex'].includes(solidType) || /piramide/.test(tNorm)) {
      const sm = calculateSolidMetrics(solidType, p);
      return {
        idea: 'Toda pirámide regular concentra sus caras triangulares en un único vértice; su volumen siempre es exactamente la tercera parte de un prisma con la misma base y altura.',
        why: 'El área lateral suma los n triángulos de base a y altura ap (apotema lateral), dando (P_base·ap)/2, mientras el volumen integra secciones cuadráticas dando ⅓A_B·h.',
        proofTex: 'ap = \\sqrt{h^2 + ap_B^2},\\quad A_L = \\frac{P_B \\cdot ap}{2} \\\\ V = \\frac{1}{3}A_B \\cdot h',
        check: `Con a = ${F(p.a)} y h = ${F(p.h)}: A_L = ${F(sm.AL)} u², A_T = ${F(sm.AT)} u² y V = ${F(sm.V)} u³ ✓`,
        tip: 'Distingue bien las tres alturas: altura h (al centro de la base), apotema lateral ap (baja por la cara) y arista lateral (va a una esquina).',
      };
    }

    if (['prism', 'prism_tri', 'prism_hex'].includes(solidType) || /prisma/.test(tNorm)) {
      const sm = calculateSolidMetrics(solidType, p);
      return {
        idea: 'Un prisma recto eleva una base poligonal sin cambiar su forma: al desplegar sus paredes obtienes un solo rectángulo largo cuyo ancho es el perímetro de la base.',
        why: 'Multiplicar el perímetro de la base por la altura da el área lateral, sumar las dos tapas da el área total y apilar la base a lo largo de h da el volumen.',
        proofTex: 'A_L = P_B \\cdot h,\\quad A_T = A_L + 2A_B \\\\ V = A_B \\cdot h',
        check: `Con a = ${F(p.a)} y h = ${F(p.h)}: A_L = ${F(sm.AL)} u², A_T = ${F(sm.AT)} u² y V = ${F(sm.V)} u³ ✓`,
        tip: 'Recuerda sumar DOS bases (piso y techo) en el área total; es uno de los despistes más frecuentes.',
      };
    }

    /* ---------- 7. RESPALDO AUTOMÁTICO HUMANIZADO ---------- */
    const smFallback = calculateSolidMetrics(solidType || st.solidType, p);
    const cleanTitle = String(title || st.formulaTitle || smFallback.name || 'esta relación geométrica').trim();
    const catLabel = st.formulaCat ? ` dentro de ${st.formulaCat}` : '';
    const summaryVals = formatParamsSummary(st.formulaRawParams);
    const liveMeasures = summaryVals
      || (smFallback.is2D
        ? `P = ${F(smFallback.P)} u · A = ${F(smFallback.A)} u²`
        : `A_L = ${F(smFallback.AL)} u² · A_T = ${F(smFallback.AT)} u² · V = ${F(smFallback.V)} u³`);

    return {
      idea: `En pantalla tienes representada la figura asociada a ${cleanTitle}${catLabel}. Observa cómo las longitudes y ángulos destacados se ajustan de forma proporcional al mover los controles.`,
      why: `Esta relación surge directamente de la estructura de ${smFallback.name} y te conecta las medidas principales que ves etiquetadas en el visor sin pasos intermedios innecesarios.`,
      proofTex: String(tex || st.formulaTex || 'A = \\text{Base} \\cdot \\text{Altura}'),
      check: `Valores activos en tu figura ahora mismo: ${liveMeasures} ✓`,
      tip: 'Cambia un deslizador o toca una etiqueta subrayada en el visor para comprobar al vuelo cómo reacciona la figura antes de memorizar la fórmula.',
    };
  }

  function renderMetricsUI() {
    const sm = calculateSolidMetrics(st.solidType, st.params);
    const cfg = getInscribedConfig();
    const hasInsight = !st.inscribedMode && (formulaSceneHidesBase || Boolean(st.formulaTex || st.formulaExplanation || st.formulaProof || st.formulaTips));

    if (dom.currentSolidName) {
      dom.currentSolidName.textContent = st.inscribedMode ? cfg.preset.name : (st.formulaTitle || sm.name);
    }

    if (dom.popMetrics) {
      dom.popMetrics.classList.remove('w-72', 'w-80', 'sm:w-[420px]', 'max-w-[calc(100vw-24px)]', 'w-[min(420px,calc(100cqw-24px))]', 'w-[min(320px,calc(100cqw-24px))]');
      if (hasInsight && st.insightOpen.expanded) {
        dom.popMetrics.classList.add('w-[min(420px,calc(100cqw-24px))]');
      } else {
        dom.popMetrics.classList.add('w-[min(320px,calc(100cqw-24px))]');
      }
    }

    const escHtml = (str) =>
      String(str || '').replace(/[<>&"]/g, (ch) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[ch]));

    if (dom.metricsPillContent) {
      if (st.inscribedMode) {
        dom.metricsPillContent.innerHTML = '<span class="text-amber-500 font-semibold">Info</span>';
      } else if (hasInsight || formulaSceneHidesBase) {
        dom.metricsPillContent.innerHTML = '<span class="text-sky-500 font-semibold">Guía</span>';
      } else {
        dom.metricsPillContent.innerHTML = '<span>Info</span>';
      }
    }

    if (dom.metricsPopoverContent) {
      const prevScroll = dom.metricsPopoverContent.querySelector('[data-insight-scroll]')?.scrollTop || 0;

      if (st.inscribedMode) {
        dom.metricsPopoverContent.innerHTML = `
          <div class="font-semibold text-amber-500 mb-2">${cfg.preset.name}</div>
          <div class="grid grid-cols-3 gap-1.5 text-[11px] font-mono mb-2">
            <span class="font-sans opacity-60">Medida</span>
            <span class="text-right text-sky-500 font-sans font-semibold">Ext.</span>
            <span class="text-right text-amber-500 font-sans font-semibold">Int.</span>
            <span class="font-sans opacity-75">A<sub>L</sub></span>
            <span class="text-right">${fmtExact(cfg.outerMetrics.AL)}</span>
            <span class="text-right">${fmtExact(cfg.innerMetrics.AL)}</span>
            <span class="font-sans opacity-75">A<sub>T</sub></span>
            <span class="text-right">${fmtExact(cfg.outerMetrics.AT)}</span>
            <span class="text-right">${fmtExact(cfg.innerMetrics.AT)}</span>
            <span class="font-sans font-semibold">V</span>
            <span class="text-right font-bold text-sky-500">${fmtExact(cfg.outerMetrics.V)}</span>
            <span class="text-right font-bold text-amber-500">${fmtExact(cfg.innerMetrics.V)}</span>
          </div>
          <div class="pt-2 border-t border-slate-500/15 flex items-center justify-between text-emerald-500 font-semibold">
            <span>Libre (ΔV)</span>
            <span class="font-mono font-bold">${fmtExact(cfg.deltaV)} (${fmt(cfg.occupancyPct, 1)}%)</span>
          </div>
        `;
      } else {
        const buildNotablesBlock = () => {
          const eulerHtml = sm.euler
            ? `<span class="text-[10px] font-mono opacity-60">C:${sm.euler.C} V:${sm.euler.V} A:${sm.euler.A}</span>`
            : '';
          return `
            <div class="flex items-center justify-between mb-2">
              <span class="font-semibold">${sm.name}</span>
              ${eulerHtml}
            </div>
            <div id="notables-btn-list" class="space-y-1"></div>
          `;
        };

        if (!hasInsight) {
          dom.metricsPopoverContent.innerHTML = buildNotablesBlock();
        } else {
          const insight = getFormulaInsight(
            st.formulaTitle,
            st.formulaTex,
            st.formulaSceneMode,
            st.params,
            st.solidType
          );
          const ideaText = st.formulaExplanation || insight.idea;
          const whyText = st.formulaProof || insight.why;
          const tipText = st.formulaTips || insight.tip;
          const fullTitle = st.formulaTitle || sm.name || 'Guía interactiva';
          const proofOpen = Boolean(st.insightOpen.proof);
          const checkOpen = Boolean(st.insightOpen.check);
          const expanded = Boolean(st.insightOpen.expanded);

          const notablesSection = !formulaSceneHidesBase
            ? `<div class="pb-2.5 mb-2.5 border-b border-slate-500/15">${buildNotablesBlock()}</div>`
            : '';

          dom.metricsPopoverContent.innerHTML = `
            <div data-insight-scroll="1" class="max-h-[58vh] overflow-y-auto pr-0.5 leading-relaxed">
              ${notablesSection}
              <div class="space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    ${st.formulaCat ? `<div class="text-[10px] font-semibold uppercase tracking-wide text-sky-500/85 mb-0.5">${escHtml(st.formulaCat)}</div>` : ''}
                    <div class="font-semibold text-[13px] leading-snug text-sky-600 dark:text-sky-300">${escHtml(fullTitle)}</div>
                  </div>
                  <button type="button" data-insight-expand="1" title="${expanded ? 'Volver a ancho normal' : 'Ampliar vista de guía'}" class="shrink-0 px-2 py-1 rounded-lg text-xs font-bold border transition active:scale-95 ${
                    expanded
                      ? 'bg-sky-500 text-white border-sky-400 shadow-sm'
                      : 'sub-surface border-slate-400/25 opacity-80 hover:opacity-100'
                  }">↔</button>
                </div>

                <div class="rounded-xl p-2.5 bg-slate-500/5 dark:bg-white/[0.04] border border-slate-500/15 space-y-1">
                  <div class="text-[10.5px] font-bold uppercase tracking-wide opacity-65">¿Qué nos dice?</div>
                  <p class="text-[12px] leading-relaxed opacity-95">${escHtml(ideaText)}</p>
                </div>

                <div class="rounded-xl px-2.5 py-2 bg-amber-500/10 border border-amber-400/25 flex items-start gap-2">
                  <span class="text-sm leading-none mt-0.5 shrink-0" aria-hidden="true">💡</span>
                  <div class="text-[11.5px] leading-relaxed">
                    <span class="font-semibold text-amber-600 dark:text-amber-300">Ojo al resolver:</span>
                    <span class="opacity-90"> ${escHtml(tipText)}</span>
                  </div>
                </div>

                <div class="rounded-xl border border-slate-500/15 overflow-hidden bg-slate-500/[0.03] dark:bg-white/[0.03]">
                  <button type="button" data-insight-toggle="proof" class="w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left text-[11.5px] font-semibold hover:bg-slate-500/10 transition">
                    <span>¿De dónde sale? (Demostración)</span>
                    <span class="text-xs opacity-65 transition-transform duration-150 ${proofOpen ? 'rotate-180' : ''}">▾</span>
                  </button>
                  ${proofOpen ? `
                    <div class="px-2.5 pb-2.5 pt-1 border-t border-slate-500/10 space-y-2">
                      <p class="text-[11.5px] leading-relaxed opacity-90">${escHtml(whyText)}</p>
                      <div data-insight-proof-tex="1" class="overflow-x-auto px-2 py-1.5 rounded-lg bg-slate-500/10 dark:bg-slate-900/50 text-[12px]"></div>
                    </div>
                  ` : ''}
                </div>

                <div class="rounded-xl border border-emerald-500/25 overflow-hidden bg-emerald-500/[0.04]">
                  <button type="button" data-insight-toggle="check" class="w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 transition">
                    <span>Comprobación en vivo</span>
                    <span class="text-xs opacity-70 transition-transform duration-150 ${checkOpen ? 'rotate-180' : ''}">▾</span>
                  </button>
                  ${checkOpen ? `
                    <div class="px-2.5 pb-2.5 pt-1.5 border-t border-emerald-500/15 bg-emerald-500/10 text-[11.5px] leading-relaxed text-emerald-800 dark:text-emerald-200 font-medium">
                      ${escHtml(insight.check)}
                    </div>
                  ` : ''}
                </div>
              </div>
            </div>
          `;

          const proofTexBox = dom.metricsPopoverContent.querySelector('[data-insight-proof-tex]');
          if (proofTexBox && insight.proofTex) {
            if (typeof GeoApp.renderTex === 'function') {
              GeoApp.renderTex(proofTexBox, insight.proofTex, true);
            } else {
              proofTexBox.textContent = insight.proofTex;
            }
          }

          dom.metricsPopoverContent.querySelector('[data-insight-expand]')?.addEventListener('click', (e) => {
            e.stopPropagation();
            st.insightOpen.expanded = !st.insightOpen.expanded;
            renderMetricsUI();
          });

          dom.metricsPopoverContent.querySelectorAll('[data-insight-toggle]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              const k = btn.dataset.insightToggle;
              if (k === 'proof' || k === 'check') {
                st.insightOpen[k] = !st.insightOpen[k];
                renderMetricsUI();
              }
            });
          });
        }

        const listEl = dom.metricsPopoverContent.querySelector('#notables-btn-list');
        if (listEl && sm.notables) {
          for (const n of sm.notables) {
            const active = st.highlightFeature === n.highlight;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition ${
              active ? 'bg-amber-500/15 text-amber-500 ring-1 ring-amber-500/40' : 'sub-surface'
            }`;
            btn.innerHTML = `<span>${n.label}</span><span class="font-mono font-semibold">${fmtExact(n.value)}</span>`;
            btn.addEventListener('click', () => {
              st.highlightFeature = st.highlightFeature === n.highlight ? null : n.highlight;
              rebuildSolids();
              updateUI();
            });
            listEl.appendChild(btn);
          }
        }

        const scrollEl = dom.metricsPopoverContent.querySelector('[data-insight-scroll]');
        if (scrollEl && prevScroll > 0) scrollEl.scrollTop = prevScroll;
      }
    }
  }


  let lastVolEditorKey = '';

  function getVolParamLabel(shape, key) {
    if (key === 'scale') return 'Escala';
    if (key === 'b') return 'Profund. (b)';
    if (key === 'h') return 'Altura (h)';
    if (key === 'r2') return 'Radio sup. (r₂)';
    if (key === 'a2') return 'Base sup. (a₂)';
    if (key === 'r') return shape === 'cone_frustum' ? 'Radio inf. (r)' : 'Radio (r)';
    if (key === 'a') {
      if (shape === 'cube' || shape === 'octahedron') return 'Arista (a)';
      if (shape === 'pyramid_frustum') return 'Base inf. (a)';
      if (shape === 'cuboid') return 'Ancho (a)';
      return 'Base (a)';
    }
    return key;
  }

  function renderVolEditor(rebuildStructure = true) {
    if (!dom.builderVolEditor) return;
    const selVol = st.selectedGeoVolId
      ? st.geoElements.find((x) => x.id === st.selectedGeoVolId && x.kind === 'volume')
      : null;
    if (!selVol) {
      dom.builderVolEditor.classList.add('hidden');
      lastVolEditorKey = '';
      return;
    }

    dom.builderVolEditor.classList.remove('hidden');
    const params = ensureGeoVolParams(selVol);
    const shapeInfo = GEO_VOL_SHAPES.find((s) => s.id === selVol.shape) || { label: 'Sólido', paramKeys: ['a'] };
    const lblName = sanitizeBuilderVar(selVol.label) || 'V';
    if (dom.volEditorDot) dom.volEditorDot.style.backgroundColor = selVol.color;
    if (dom.volEditorTitle) dom.volEditorTitle.textContent = `${lblName} · ${shapeInfo.label}`;

    if (dom.volPosX && document.activeElement !== dom.volPosX) dom.volPosX.value = Number(selVol.pos[0].toFixed(2));
    if (dom.volPosY && document.activeElement !== dom.volPosY) dom.volPosY.value = Number(selVol.pos[1].toFixed(2));
    if (dom.volPosZ && document.activeElement !== dom.volPosZ) dom.volPosZ.value = Number(selVol.pos[2].toFixed(2));

    const keys = [...(shapeInfo.paramKeys || ['a']), 'scale'];
    const editorKey = `${selVol.id}:${selVol.shape}:${keys.join(',')}`;

    if (!rebuildStructure && editorKey === lastVolEditorKey && dom.volEditorParams) {
      keys.forEach((k) => {
        const val = k === 'scale' ? selVol.scale : params[k];
        const inp = dom.volEditorParams.querySelector(`input[data-vol-param="${k}"]`);
        const span = dom.volEditorParams.querySelector(`span[data-vol-param-val="${k}"]`);
        if (inp) {
          if (val > parseFloat(inp.max)) inp.max = String(Math.ceil(val * 1.5));
          inp.value = String(val);
        }
        if (span) span.textContent = k === 'scale' ? `${fmtExact(val)}×` : fmtExact(val);
      });
      return;
    }

    lastVolEditorKey = editorKey;
    if (!dom.volEditorParams) return;
    dom.volEditorParams.innerHTML = '';

    for (const k of keys) {
      const isScale = k === 'scale';
      const val = isScale ? selVol.scale : params[k];
      const min = isScale ? MIN_GEO_VOL_SCALE : MIN_GEO_VOL_DIM;
      const max = Math.max(isScale ? 5 : 12, Math.ceil(val * 1.5));

      const row = document.createElement('div');
      row.className = 'flex items-center gap-2';
      const lbl = document.createElement('span');
      lbl.className = 'w-20 text-[10.5px] opacity-80 truncate';
      lbl.textContent = getVolParamLabel(selVol.shape, k);

      const inp = document.createElement('input');
      inp.type = 'range';
      inp.min = String(min);
      inp.max = String(max);
      inp.step = isScale ? '0.05' : '0.1';
      inp.value = String(val);
      inp.dataset.volParam = k;
      inp.className = 'flex-1 min-w-0';

      const valSpan = document.createElement('span');
      valSpan.dataset.volParamVal = k;
      valSpan.className = 'w-10 text-right font-mono text-[10.5px] font-semibold';
      valSpan.textContent = isScale ? `${fmtExact(val)}×` : fmtExact(val);

      inp.addEventListener('pointerdown', (ev) => ev.stopPropagation());
      inp.addEventListener('input', (ev) => {
        const nextVal = parseFloat(ev.target.value);
        if (!Number.isFinite(nextVal)) return;
        if (isScale) {
          selVol.scale = clampGeoVolScale(nextVal);
        } else {
          params[k] = clampGeoVolDim(nextVal, params[k]);
          if (k === 'a') selVol.size = params.a;
        }
        if (!selVol.hasCustomValue) {
          selVol.value = computeGeoVolume(selVol.shape, params, selVol.scale);
          selVol.valueUnit = ' u³';
        }
        valSpan.textContent = isScale ? `${fmtExact(selVol.scale)}×` : fmtExact(params[k]);
        rebuildGeoGroup();
        rebuildSizeLabels();
        renderBuilderElementsList(false);
      });

      row.append(lbl, inp, valSpan);
      dom.volEditorParams.appendChild(row);
    }
  }


  function renderBuilderElementsList(force = false) {
    if (!dom.builderElementsSection || !dom.builderElementsList) return;
    const has = st.geoElements.length > 0;
    dom.builderElementsSection.classList.toggle('hidden', !has);
    if (dom.builderElementsCount) dom.builderElementsCount.textContent = String(st.geoElements.length);
    if (!has) {
      dom.builderElementsList.innerHTML = '';
      return;
    }
    if (
      !force &&
      dom.builderElementsList.contains(document.activeElement) &&
      dom.builderElementsList.children.length === st.geoElements.length
    ) {
      return;
    }

    dom.builderElementsList.innerHTML = '';
    st.geoElements.forEach((el, idx) => {
      const meta = getGeoElementMeta(el);
      let headerMeta = meta.tag;
      if (el.kind === 'point' && Array.isArray(el.pos)) {
        headerMeta = `${meta.tag} (${fmtExact(el.pos[0])},${fmtExact(el.pos[1])},${fmtExact(el.pos[2])})`;
      } else if (el.kind === 'volume') {
        const shapeLbl = (GEO_VOL_SHAPES.find((s) => s.id === el.shape) || {}).label || 'Sólido';
        headerMeta = `${meta.tag} · ${shapeLbl}`;
      }

      const isVolSel = el.kind === 'volume' && st.selectedGeoVolId === el.id;
      const row = document.createElement('div');
      row.className = `sub-surface px-2 py-1.5 rounded-xl space-y-1.5 border transition-colors ${
        isVolSel ? 'border-sky-500/70 ring-1 ring-sky-500/40 bg-sky-500/10' : 'border-slate-500/10'
      }${el.kind === 'volume' ? ' cursor-pointer' : ''}`;
      row.innerHTML = `
        <div class="flex items-center justify-between gap-1.5">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color:${el.color}"></span>
            <span data-el-meta="1" class="text-[11px] font-medium opacity-75 truncate"></span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <span data-el-preview="1" class="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/70 dark:bg-slate-900/70 max-w-[105px] truncate"></span>
            <button type="button" data-el-del="1" class="p-0.5 text-rose-500 hover:bg-rose-500/15 rounded leading-none" title="Eliminar">✕</button>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <label data-box="var" class="flex items-center gap-1 rounded-lg border px-1.5 py-0.5 bg-white/85 dark:bg-slate-900/85 border-slate-300/70 dark:border-slate-700/80 focus-within:border-sky-500 transition-colors">
            <span class="text-[10px] opacity-60 shrink-0 select-none">Var</span>
            <input data-field="var" type="text" maxlength="12" autocomplete="off" spellcheck="false" placeholder="a, h, θ"
                   class="w-full min-w-0 bg-transparent font-mono text-[11px] font-semibold outline-none" />
          </label>
          <label data-box="val" class="flex items-center gap-1 rounded-lg border px-1.5 py-0.5 bg-white/85 dark:bg-slate-900/85 border-slate-300/70 dark:border-slate-700/80 focus-within:border-sky-500 transition-colors">
            <span class="text-[10px] opacity-60 shrink-0 select-none">Val</span>
            <input data-field="val" type="text" maxlength="16" autocomplete="off" spellcheck="false" placeholder="5, 12.5, 60°"
                   class="w-full min-w-0 bg-transparent font-mono text-[11px] font-semibold outline-none" />
          </label>
        </div>
      `;

      const metaSpan = row.querySelector('[data-el-meta="1"]');
      const previewSpan = row.querySelector('[data-el-preview="1"]');
      const varBox = row.querySelector('[data-box="var"]');
      const valBox = row.querySelector('[data-box="val"]');
      const varInp = row.querySelector('[data-field="var"]');
      const valInp = row.querySelector('[data-field="val"]');

      metaSpan.textContent = headerMeta;
      previewSpan.textContent = formatGeoElementBadgeText(el) || meta.tag;
      previewSpan.style.color = el.color;

      let lastValidVar = sanitizeBuilderVar(el.label) || getGeoElementDefaultLabel(el, idx + 1);
      varInp.value = sanitizeBuilderVar(el.label);
      valInp.value = formatGeoElementInputValue(el);

      const setBoxError = (box, msg) => {
        if (!box) return;
        box.classList.toggle('border-rose-500', Boolean(msg));
        box.classList.toggle('border-slate-300/70', !msg);
        box.classList.toggle('dark:border-slate-700/80', !msg);
        box.title = msg || '';
      };

      const revealLabelsAndSync = () => {
        if (!st.showSizes || !st.sizeFilters.srcBuilder) {
          st.showSizes = true;
          st.sizeFilters.srcBuilder = true;
          updateUI();
        }
        rebuildSizeLabels();
        previewSpan.textContent = formatGeoElementBadgeText(el) || meta.tag;
      };

      const applyVar = (commit) => {
        const nextVar = sanitizeBuilderVar(varInp.value);
        const hasVal = el.value !== null && el.value !== undefined && Number.isFinite(Number(el.value));
        if (!nextVar && !hasVal) {
          if (!commit) {
            setBoxError(varBox, 'Ingresa una variable o un valor');
            return;
          }
          el.label = lastValidVar;
          varInp.value = el.label;
          setBoxError(varBox, '');
          revealLabelsAndSync();
          return;
        }
        setBoxError(varBox, '');
        if (nextVar) setBoxError(valBox, '');
        el.label = nextVar;
        if (nextVar) lastValidVar = nextVar;
        if (commit) varInp.value = nextVar;
        revealLabelsAndSync();
      };

      const applyVal = (commit) => {
        const res = parseBuilderValueInput(valInp.value, el.kind);
        const curVar = sanitizeBuilderVar(varInp.value);
        if (!res.valid) {
          if (!commit) {
            const hint =
              el.kind === 'angle'
                ? 'Ingresa un ángulo válido (>0° a 360°)'
                : el.kind === 'point'
                ? 'Ingresa un número o expresión válida'
                : 'Ingresa un valor positivo válido (ej. 5, 12.5, 60°)';
            setBoxError(valBox, hint);
            return;
          }
          valInp.value = formatGeoElementInputValue(el);
          setBoxError(valBox, '');
          return;
        }
        if (res.empty && !curVar) {
          if (!commit) {
            setBoxError(valBox, 'Deja un valor o asigna una variable');
            return;
          }
          valInp.value = formatGeoElementInputValue(el);
          setBoxError(valBox, '');
          return;
        }
        setBoxError(valBox, '');
        if (!res.empty) setBoxError(varBox, '');
        if (res.empty) {
          el.value = null;
          el.valueUnit = '';
          el.hasCustomValue = true;
        } else {
          el.value = res.num;
          el.valueUnit = res.unit;
          el.hasCustomValue = true;
          if (commit) valInp.value = formatGeoElementInputValue(el);
        }
        revealLabelsAndSync();
      };

      [varInp, valInp].forEach((inp) => {
        inp.addEventListener('pointerdown', (ev) => ev.stopPropagation());
        inp.addEventListener('click', (ev) => ev.stopPropagation());
      });

      varInp.addEventListener('input', () => applyVar(false));
      varInp.addEventListener('blur', () => applyVar(true));
      varInp.addEventListener('keydown', (ev) => {
        ev.stopPropagation();
        if (ev.key === 'Enter') {
          ev.preventDefault();
          applyVar(true);
          valInp.focus();
          valInp.select();
        } else if (ev.key === 'Escape') {
          ev.preventDefault();
          varInp.value = sanitizeBuilderVar(el.label);
          setBoxError(varBox, '');
          varInp.blur();
        }
      });

      valInp.addEventListener('input', () => applyVal(false));
      valInp.addEventListener('blur', () => applyVal(true));
      valInp.addEventListener('keydown', (ev) => {
        ev.stopPropagation();
        if (ev.key === 'Enter') {
          ev.preventDefault();
          applyVal(true);
          valInp.blur();
        } else if (ev.key === 'Escape') {
          ev.preventDefault();
          valInp.value = formatGeoElementInputValue(el);
          setBoxError(valBox, '');
          valInp.blur();
        }
      });

      if (el.kind === 'volume') {
        row.addEventListener('click', () => {
          st.selectedGeoVolId = st.selectedGeoVolId === el.id ? null : el.id;
          rebuildGeoGroup();
          renderVolEditor(true);
          renderBuilderElementsList(true);
        });
      }

      row.querySelector('[data-el-del="1"]').addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (st.selectedGeoVolId === el.id) st.selectedGeoVolId = null;
        st.geoElements = st.geoElements.filter((x) => x.id !== el.id);
        rebuildGeoGroup();
        rebuildSizeLabels();
        updateUI();
        renderBuilderElementsList(true);
      });

      dom.builderElementsList.appendChild(row);
    });
  }

  function updateUI() {
    const canOrbit = true;

        // Cursor del lienzo 3D
    if (dom.threeContainer) {
      dom.threeContainer.className = `w-full h-full ${
        (st.moveVertexMode || st.selectedGeoVolId) && (vertexDrag || hoverHandleId)
          ? 'cursor-move'
          : st.builderTool
          ? 'cursor-crosshair'
          : canOrbit
          ? 'cursor-grab active:cursor-grabbing'
          : 'cursor-default'
      }`;
    }


    // Popovers abiertos
    const mapPop = {
      catalog: dom.popCatalog,
      builder: dom.popBuilder,
      dims: dom.popDims,
      view: dom.popView,
      inscribed: dom.popInscribed,
      metrics: dom.popMetrics,
      sizes: dom.popSizesFilter,
    };
    Object.entries(mapPop).forEach(([k, el]) => {
      if (el) el.classList.toggle('hidden', st.openMenu !== k);
    });

    if (dom.chevronCatalog) dom.chevronCatalog.classList.toggle('rotate-180', st.openMenu === 'catalog');
    if (dom.chevronMetrics) dom.chevronMetrics.classList.toggle('rotate-180', st.openMenu === 'metrics');

    // Botones del HUD superior unificado
    if (dom.sizesSplitGroup) {
      dom.sizesSplitGroup.className = `hud-pill overflow-hidden p-0 ${
        st.showSizes ? 'hud-pill-active-emerald' : ''
      }`;
    }
    if (dom.btnToggleSizes) {
      dom.btnToggleSizes.className = dom.sizesSplitGroup
        ? 'h-full flex items-center gap-1.5 pl-2.5 pr-1.5 bg-transparent border-0 text-xs font-semibold transition active:scale-95'
        : `hud-pill px-2.5 gap-1.5 transition active:scale-95 ${
            st.showSizes ? 'hud-pill-active-emerald' : ''
          }`;
      dom.btnToggleSizes.style.borderRadius = '';
      dom.btnToggleSizes.style.paddingRight = '';
    }
    if (dom.btnMenuSizesFilter) {
      const isSizesOpen = st.openMenu === 'sizes';
      dom.btnMenuSizesFilter.className = `h-full flex items-center justify-center pl-1.5 pr-2.5 bg-transparent border-0 text-xs font-semibold transition active:scale-95 ${
        isSizesOpen ? 'bg-black/15 dark:bg-white/15' : 'hover:bg-black/5 dark:hover:bg-white/10'
      }`;
      dom.btnMenuSizesFilter.style.borderRadius = '';
      dom.btnMenuSizesFilter.style.marginLeft = '';
    }
    updateSizesFilterUI();

    if (dom.btnToggleInterior) {
      dom.btnToggleInterior.className = `hud-pill px-2.5 gap-1.5 transition active:scale-95 ${
        st.interiorMode ? 'hud-pill-active-amber' : ''
      }`;
    }
    if (dom.btnToggleMoveVertex) {
      dom.btnToggleMoveVertex.className = `hud-pill px-2.5 gap-1.5 transition active:scale-95 ${
        st.moveVertexMode ? 'hud-pill-active-sky' : ''
      }`;
    }
    updateMoveVertexBar();
    updateFormulaFloatCard();
    updateFormulaBanner();




    // Insignia de resaltado
    if (dom.highlightBadge && dom.highlightBadgeText) {
      const showHl = Boolean(st.highlightFeature && !st.inscribedMode);
      dom.highlightBadge.classList.toggle('hidden', !showHl);
      dom.highlightBadge.classList.toggle('flex', showHl);
      if (showHl) dom.highlightBadgeText.textContent = HIGHLIGHT_LABELS[st.highlightFeature] || st.highlightFeature;
    }

    // Botones del catálogo
    document.querySelectorAll('.solid-btn').forEach((btn) => {
      const active = !st.inscribedMode && btn.dataset.solid === st.solidType;
      btn.className = `solid-btn px-2 py-1.5 rounded-xl font-medium truncate transition ${
        active
          ? 'bg-sky-500 text-white'
          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700'
      }`;
    });

    // Iconos de menús superiores derecha
    const menuBadges = {
      builder: Boolean(st.builderTool || st.geoElements.length),
      dims: false,
      view: false,
      inscribed: st.inscribedMode,
    };
    const menuButtons = {
      builder: dom.btnMenuBuilder,
      dims: dom.btnMenuDims,
      view: dom.btnMenuView,
      inscribed: dom.btnMenuInscribed,
    };
    Object.entries(menuButtons).forEach(([id, btn]) => {
      if (!btn) return;
      const isOpen = st.openMenu === id;
      const hasBadge = menuBadges[id];
      btn.className = `menu3d-btn p-2 rounded-full transition active:scale-95 ${
        isOpen
          ? 'bg-sky-500 text-white'
          : hasBadge
          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
          : 'hover:bg-slate-100 text-slate-600 dark:hover:bg-slate-800 dark:text-slate-300'
      }`;
    });

    // Constructor 3D
    if (dom.btnBuilderExit) dom.btnBuilderExit.classList.toggle('hidden', !st.builderTool);
        document.querySelectorAll('.builder-tool-btn').forEach((btn) => {
      const active = st.builderTool === btn.dataset.builderTool;
      btn.className = `builder-tool-btn px-2.5 py-2 rounded-xl font-medium transition ${
        active
          ? 'bg-emerald-500 text-white'
          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700'
      }`;
    });
    if (dom.btnBuilderDashed) {
      dom.btnBuilderDashed.className = `px-2 py-1 rounded-lg text-[11px] font-semibold transition ${
        st.builderDashed
          ? 'bg-amber-500 text-white shadow-sm'
          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300'
      }`;
    }
    if (dom.btnBuilderFree) {
      dom.btnBuilderFree.className = `px-2 py-1 rounded-lg text-[11px] font-semibold transition ${
        st.hideBaseSolid
          ? 'bg-sky-500 text-white shadow-sm'
          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300'
      }`;
    }
    if (dom.btnBuilderSnap) {
      dom.btnBuilderSnap.textContent = st.moveVertexSnap ? 'Imán ON' : 'Imán OFF';
      dom.btnBuilderSnap.className = `px-2 py-1 rounded-lg text-[11px] font-semibold transition ${
        st.moveVertexSnap
          ? 'bg-emerald-500 text-white shadow-sm'
          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300'
      }`;
    }
    if (dom.builderVolPanel) dom.builderVolPanel.classList.toggle('hidden', st.builderTool !== 'volume');

    document.querySelectorAll('.vol-shape-btn').forEach((btn) => {
      const active = st.builderVolShape === btn.dataset.volShape;
      btn.className = `vol-shape-btn py-1 px-1 rounded-lg text-[10.5px] font-medium truncate transition ${
        active ? 'bg-sky-500 text-white shadow-sm' : 'bg-white hover:bg-slate-100 dark:bg-slate-900/60 dark:hover:bg-slate-800/80'
      }`;
    });
    if (dom.sliderBuilderVolSize) {
      if (st.builderVolSize > parseFloat(dom.sliderBuilderVolSize.max)) {
        dom.sliderBuilderVolSize.max = String(Math.ceil(st.builderVolSize * 1.5));
      }
      if (st.builderVolSize < parseFloat(dom.sliderBuilderVolSize.min)) {
        dom.sliderBuilderVolSize.min = String(Math.max(0.05, Number((st.builderVolSize * 0.5).toFixed(2))));
      }
      dom.sliderBuilderVolSize.value = String(st.builderVolSize);
    }
    if (dom.valBuilderVolSize) dom.valBuilderVolSize.textContent = fmtExact(st.builderVolSize);
    renderVolEditor(!(dom.builderVolEditor && dom.builderVolEditor.contains(document.activeElement)));
    renderBuilderElementsList();


    // Barra contextual del constructor (imán + proporción)
    if (dom.builderContextBar) {
      const showBar = Boolean(st.builderTool);
      dom.builderContextBar.classList.toggle('hidden', !showBar);
      dom.builderContextBar.classList.toggle('flex', showBar);
      if (showBar) {
        if (dom.builderStatusText) {
          if (st.builderTool === 'point') dom.builderStatusText.textContent = 'Desliza y toca un punto imantado';
          else if (st.builderTool === 'segment') {
            dom.builderStatusText.textContent =
              st.draftPoints.length === 0 ? 'Une 2 puntos imantados o adapta al sólido' : 'Toca el 2° punto imantado';
          } else if (st.builderTool === 'polygon') {
            dom.builderStatusText.textContent = `Área (${st.draftPoints.length} pts) · Une puntos o adapta`;
          } else if (st.builderTool === 'volume') {
            const lbl = (GEO_VOL_SHAPES.find((s) => s.id === st.builderVolShape) || {}).label || 'Volumen';
            dom.builderStatusText.textContent = `Volumen (${lbl}) · Toca o adapta`;
          } else if (st.builderTool === 'angle') {
            dom.builderStatusText.textContent = `Ángulo (${st.draftPoints.length}/3 pts) · Toca A → Vértice → B`;
          } else if (st.builderTool === 'perp') {
            dom.builderStatusText.textContent = 'Perpendicular · Toca un punto elevado para proyectar a y=0';
          }
        }

        if (dom.btnFinishPolygon) {
          dom.btnFinishPolygon.classList.toggle('hidden', !(st.builderTool === 'polygon' && st.draftPoints.length >= 3));
        }
        const showProp = st.builderTool === 'segment' || st.builderTool === 'polygon' || st.builderTool === 'volume';
        if (dom.builderPropRow) {
          dom.builderPropRow.classList.toggle('hidden', !showProp);
          dom.builderPropRow.classList.toggle('flex', showProp);
        }
                if (dom.builderRefLabel) {
          const refM = getSolidRefMeasure(getEffectiveType(), st.params);
          dom.builderRefLabel.textContent = `${refM.label}=${fmtExact(refM.value)}×`;
        }
      }
    }


    // Popover Vistas y Renderizado
    document.querySelectorAll('.render-mode-btn').forEach((btn) => {
      const active = btn.dataset.renderMode === st.renderMode;
      btn.className = `render-mode-btn py-1 rounded-lg font-medium ${
        active ? 'bg-sky-500 text-white' : 'opacity-70'
      }`;
    });
    if (dom.labelOuterOpacity) dom.labelOuterOpacity.textContent = st.inscribedMode ? 'Opac. ext.' : 'Opacidad';
    if (dom.sliderOuterOpacity) dom.sliderOuterOpacity.value = String(st.outerOpacity);
    if (dom.valOuterOpacity) dom.valOuterOpacity.textContent = st.outerOpacity.toFixed(1);
    if (dom.rowInnerOpacity) {
      dom.rowInnerOpacity.classList.toggle('hidden', !st.inscribedMode);
      dom.rowInnerOpacity.classList.toggle('flex', st.inscribedMode);
    }
    if (dom.sliderInnerOpacity) dom.sliderInnerOpacity.value = String(st.innerOpacity);
    if (dom.valInnerOpacity) dom.valInnerOpacity.textContent = st.innerOpacity.toFixed(1);

    if (dom.btnToggleGrid) {
      dom.btnToggleGrid.className = `px-2.5 py-1 rounded-lg font-medium ${
        st.showGrid ? 'bg-sky-500/15 text-sky-500' : 'sub-surface opacity-60'
      }`;
    }
    if (dom.btnToggleAxes) {
      dom.btnToggleAxes.className = `px-2.5 py-1 rounded-lg font-medium ${
        st.showAxes ? 'bg-sky-500/15 text-sky-500' : 'sub-surface opacity-60'
      }`;
    }

    // Popover Inscritas
    if (dom.btnToggleInscribed) {
      dom.btnToggleInscribed.textContent = st.inscribedMode ? 'Activo' : 'Activar';
      dom.btnToggleInscribed.className = `px-2.5 py-1 rounded-full text-[11px] font-semibold ${
        st.inscribedMode ? 'bg-amber-500 text-white' : 'sub-surface'
      }`;
    }
        if (dom.inscribedSliders) dom.inscribedSliders.classList.toggle('hidden', !st.inscribedMode);
    if (dom.sliderInnerScale) dom.sliderInnerScale.value = String(st.innerScale);
    if (dom.valInnerScale) dom.valInnerScale.textContent = `${fmtExact(st.innerScale)}×`;
    if (dom.sliderInnerOffset) dom.sliderInnerOffset.value = String(st.innerOffsetY);
    if (dom.valInnerOffset) dom.valInnerOffset.textContent = fmtExact(st.innerOffsetY);
    renderInscribedPresets();


    // Sliders de dimensiones y métricas
    renderDimsSliders(false);
    renderMetricsUI();
  }

  /* ==================== EVENTOS DE PUNTERO DEL ESCENARIO 3D ==================== */

      function onStagePointerDown(e) {
    // Bloquear cualquier toque secundario/pinch-zoom mientras haya un arrastre activo
    if (vertexDrag) {
      e.preventDefault();
      return;
    }

    const canOrbit = true;
    if (!canOrbit && !st.builderTool && !st.moveVertexMode && !st.selectedGeoVolId) return;

    if ((st.moveVertexMode || st.selectedGeoVolId) && orbit.pointers.size === 0 && e.button !== 2) {
      const hitHandle = pickVertexHandle(e.clientX, e.clientY);
      if (hitHandle && (st.moveVertexMode || hitHandle.type === 'geo-vol')) {
        e.preventDefault();
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
        startVertexDrag(e.pointerId, hitHandle, e.clientX, e.clientY, null);
        return;
      }
      if (st.moveVertexMode) {
        const hitVol = pickVolumeHandle(e.clientX, e.clientY);
        if (hitVol) {
          e.preventDefault();
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
          startVertexDrag(e.pointerId, hitVol.handle, e.clientX, e.clientY, hitVol.hitPoint);
          return;
        }
      }
    }

    if (!controls.enabled || (!canOrbit && !st.builderTool)) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    orbit.downOrigin = { x: e.clientX, y: e.clientY, id: e.pointerId };
    orbit.movedDist = 0;
    if (st.builderTool) updateSnapVisual(e.clientX, e.clientY);
    if (!canOrbit) return;

    orbit.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, button: e.button });
    if (orbit.pointers.size === 1) {
      orbit.mode = e.button === 2 || e.shiftKey ? 'pan' : 'rotate';
    } else if (orbit.pointers.size === 2) {
      orbit.mode = 'pinch';
      const pts = Array.from(orbit.pointers.values());
      orbit.lastDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      orbit.lastMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    }
  }

  function onStagePointerMove(e) {
    if (vertexDrag) {
      if (vertexDrag.pointerId === e.pointerId) {
        e.preventDefault();
        applyVertexDrag(e.clientX, e.clientY);
      }
      return;
    }

    if ((st.moveVertexMode || st.selectedGeoVolId) && orbit.pointers.size === 0) {
      const hit = pickVertexHandle(e.clientX, e.clientY);
      const validHit = hit && (st.moveVertexMode || hit.type === 'geo-vol') ? hit : null;
      const nextId = validHit ? validHit.id : null;
      if (nextId !== hoverHandleId) {
        hoverHandleId = nextId;
        rebuildVertexHandles();
        if (dom.threeContainer) {
          dom.threeContainer.style.cursor = nextId ? 'move' : '';
        }
      }
    }

    if (!controls.enabled) return;
    const canOrbit = true;

    if (orbit.downOrigin && orbit.downOrigin.id === e.pointerId) {
      orbit.movedDist = Math.max(
        orbit.movedDist,
        Math.hypot(e.clientX - orbit.downOrigin.x, e.clientY - orbit.downOrigin.y)
      );
    }
    if (st.builderTool && (!canOrbit || !orbit.pointers.has(e.pointerId))) {
      updateSnapVisual(e.clientX, e.clientY);
    }
    if (!canOrbit || !orbit.pointers.has(e.pointerId)) return;


    const prev = orbit.pointers.get(e.pointerId);
    const rawDx = e.clientX - prev.x;
    const rawDy = e.clientY - prev.y;
    if (!Number.isFinite(rawDx) || !Number.isFinite(rawDy)) return;
    const dx = Math.max(-80, Math.min(80, rawDx));
    const dy = Math.max(-80, Math.min(80, rawDy));
    orbit.pointers.set(e.pointerId, { ...prev, x: e.clientX, y: e.clientY });

    const panOrbitTarget = (pdx, pdy, factor) => {
      if (!camera || !THREE) return;
      const sc = orbit.desiredSpherical.radius * factor;
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      const nx = orbit.desiredTarget.x - right.x * pdx * sc + up.x * pdy * sc;
      const ny = orbit.desiredTarget.y - right.y * pdx * sc + up.y * pdy * sc;
      const nz = orbit.desiredTarget.z - right.z * pdx * sc + up.z * pdy * sc;
      if (Number.isFinite(nx) && Number.isFinite(ny) && Number.isFinite(nz)) {
        orbit.desiredTarget.x = Math.max(-40, Math.min(40, nx));
        orbit.desiredTarget.y = Math.max(-40, Math.min(40, ny));
        orbit.desiredTarget.z = Math.max(-40, Math.min(40, nz));
      }
    };

    if (orbit.pointers.size === 1) {
      if (orbit.mode === 'rotate') {
        orbit.desiredSpherical.theta -= dx * 0.008;
        orbit.desiredSpherical.phi = Math.max(0.05, Math.min(Math.PI - 0.05, orbit.desiredSpherical.phi - dy * 0.008));
      } else {
        panOrbitTarget(dx, dy, 0.0016);
      }
    } else if (orbit.pointers.size === 2) {
      const pts = Array.from(orbit.pointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      if (orbit.lastDist && dist > 1) {
        const nextRadius = orbit.desiredSpherical.radius * (orbit.lastDist / dist);
        if (Number.isFinite(nextRadius)) {
          orbit.desiredSpherical.radius = Math.max(2.4, Math.min(maxOrbitRadius, nextRadius));
        }
      }

      if (orbit.lastMid) {
        const mdx = Math.max(-80, Math.min(80, mid.x - orbit.lastMid.x));
        const mdy = Math.max(-80, Math.min(80, mid.y - orbit.lastMid.y));
        panOrbitTarget(mdx, mdy, 0.0014);
      }
      orbit.lastDist = dist;
      orbit.lastMid = mid;
    }
  }

    function releaseStagePointer(e, allowClick) {
    try {
      if (e.currentTarget && e.currentTarget.hasPointerCapture && e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}

        if (vertexDrag) {
      if (vertexDrag.pointerId === e.pointerId) endVertexDrag();
      return;
    }

    const canOrbit = true;


    const isTap =
      allowClick &&
      orbit.downOrigin &&
      orbit.downOrigin.id === e.pointerId &&
      (!canOrbit || orbit.movedDist < 7);

    if (isTap && st.builderTool) {
      const res = resolveSnap(e.clientX, e.clientY);
      if (res && res.pos) handleScenePick(res.pos);
    } else if (isTap && !st.builderTool && !st.moveVertexMode) {
      const hitVolId = pickGeoVolumeMesh(e.clientX, e.clientY);
      if (hitVolId) {
        st.selectedGeoVolId = hitVolId;
        if (st.openMenu !== 'builder') st.openMenu = 'builder';
        rebuildGeoGroup();
        updateUI();
      } else if (st.selectedGeoVolId) {
        st.selectedGeoVolId = null;
        hideSnapPreview();
        rebuildGeoGroup();
        updateUI();
      }
    }
    if (!allowClick && !st.builderTool) hideSnapPreview();

    if (orbit.downOrigin && orbit.downOrigin.id === e.pointerId) orbit.downOrigin = null;
    orbit.pointers.delete(e.pointerId);
    if (orbit.pointers.size < 2) {
      orbit.lastDist = null;
      orbit.lastMid = null;
    }
    orbit.mode = orbit.pointers.size === 1 ? 'rotate' : null;
  }

      function onStageWheel(e) {
    if (vertexDrag || !controls.enabled) return;
    e.preventDefault();
    orbit.desiredSpherical.radius = Math.max(
      2.4,
      Math.min(maxOrbitRadius, orbit.desiredSpherical.radius * (e.deltaY > 0 ? 1.08 : 0.92))
    );
  }

  /* ==================== CONSTRUCTOR DE ESCENAS GEOMÉTRICAS COMPLETAS ==================== */

     const PLANAR_FORMULA_MODES = new Set([
    'seg_basico', 'thales',
    'ang_simple', 'ang_complemento', 'ang_suplemento', 'ang_paralelas', 'ang_bisectriz',
    'ang_clasificacion', 'ang_opuestos', 'ang_alrededor', 'ang_lados_paralelos', 'ang_bisectrices_sup',
    'tri_lineas', 'tri_relaciones', 'tri_semejanza', 'tri_propiedades', 'tri_bisectrices_ang',
    'tri_correspondencia', 'tri_isosceles_prop', 'tri_notable',
    'trig_triangulo', 'ley_senos_cosenos', 'ceviana_teoremas', 'relacion_areas', 'tri_tales_inradio',
    'circ_angulos', 'circ_cuerdas', 'circ_tangente_secante', 'circ_dos_secantes', 'circ_ext_tangentes',
    'circ_cuerdas_prop', 'circ_cuerdas_eq', 'circ_exinscrito', 'circ_exterior_casos', 'circ_inscriptible_rebote',
    'poncelet', 'pitot', 'steiner', 'inscriptible', 'corona_sector',
    'trapecio_aux', 'cuad_especial', 'poligono_diag', 'estrella_poligono',
    'poligono_convexo', 'poligono_triangulacion', 'trapezoide_asimetrico',
    'trapezoide_simetrico', 'trapecio_conjugados', 'trapecio_isosceles', 'trapecio_rectangulo', 'paralelogramos_cuadro',
    'cuad_paralelogramo', 'circ_inscriptible_cond',
  ]);


  const SPATIAL_FORMULA_MODES = new Set([
    'diedro_triedro', 'tres_perpendiculares', 'poliedro_euler',
    'solido_esfera', 'pappus_revolucion', 'tronco_casquete',
    'proyeccion_plano', 'huso_sector_esfera', 'tronco_prisma_cilindro', 'solidos_semejantes',
  ]);



  const ALL_FORMULA_MODES = new Set([...PLANAR_FORMULA_MODES, ...SPATIAL_FORMULA_MODES]);

  function clearFormulaScene() {
    st.formulaSceneMode = null;
    formulaSceneHidesBase = false;
    formulaSceneIsPlanar = false;
    formulaExtraLabels = [];
    formulaExtraAngles = [];
    formulaLastPayload = null;
    currentFormulaIntent = null;
    st.symbolicMode = false;
    if (THREE && formulaExtrasGroup) {
      disposeObject3D(formulaExtrasGroup);
      formulaExtrasGroup.clear();
      formulaExtrasGroup.position.y = 0;
      formulaExtrasGroup.userData._lastDeltaY = 0;
      formulaExtrasGroup.visible = !st.hideBaseSolid;
    }
    if (solidsGroup) {
      solidsGroup.position.y = 0;
      solidsGroup.userData._lastDeltaY = 0;
      solidsGroup.visible = !st.hideBaseSolid;
    }
  }

  function groundCurrentSceneOnGrid() {
    if (!THREE) return { deltaY: 0, minY: 0, maxY: 0 };
    const prevFormulaDY = (formulaExtrasGroup && formulaExtrasGroup.userData && Number.isFinite(formulaExtrasGroup.userData._lastDeltaY))
      ? formulaExtrasGroup.userData._lastDeltaY : 0;
    const prevSolidDY = (solidsGroup && solidsGroup.userData && Number.isFinite(solidsGroup.userData._lastDeltaY))
      ? solidsGroup.userData._lastDeltaY : 0;

    if (solidsGroup) {
      solidsGroup.position.y = 0;
      if (typeof solidsGroup.updateMatrixWorld === 'function') solidsGroup.updateMatrixWorld(true);
    }
    if (formulaExtrasGroup) {
      formulaExtrasGroup.position.y = 0;
      if (typeof formulaExtrasGroup.updateMatrixWorld === 'function') formulaExtrasGroup.updateMatrixWorld(true);
    }

    const box = new THREE.Box3();
    if (solidsGroup && solidsGroup.visible && solidsGroup.children.length) {
      box.expandByObject(solidsGroup);
    }
    if (formulaExtrasGroup && formulaExtrasGroup.visible && formulaExtrasGroup.children.length) {
      box.expandByObject(formulaExtrasGroup);
    }

    let minY = !box.isEmpty() && Number.isFinite(box.min.y) ? box.min.y : 0;
    let maxY = !box.isEmpty() && Number.isFinite(box.max.y) ? box.max.y : 0;

    // Incluir etiquetas 3D locales (ajustadas por prevFormulaDY para no acumular)
    for (const lbl of formulaExtraLabels) {
      if (lbl && Array.isArray(lbl.pos) && Number.isFinite(lbl.pos[1])) {
        const rawY = lbl.pos[1] - prevFormulaDY;
        if (rawY < minY) minY = rawY;
        if (rawY > maxY) maxY = rawY;
      }
    }

    const deltaY = minY < 0.02 ? 0.02 - minY : 0;

    if (solidsGroup) {
      solidsGroup.position.y = deltaY;
      solidsGroup.userData._lastDeltaY = deltaY;
      const dSolid = deltaY - prevSolidDY;
      if (Math.abs(dSolid) > 1e-6 && Array.isArray(solidAnchors)) {
        for (const anc of solidAnchors) {
          if (anc && anc.pos && Number.isFinite(anc.pos.y)) anc.pos.y += dSolid;
        }
      }
    }

    if (formulaExtrasGroup) {
      formulaExtrasGroup.position.y = deltaY;
      formulaExtrasGroup.userData._lastDeltaY = deltaY;
      const dFormula = deltaY - prevFormulaDY;
      if (Math.abs(dFormula) > 1e-6) {
        for (const lbl of formulaExtraLabels) {
          if (lbl && Array.isArray(lbl.pos) && Number.isFinite(lbl.pos[1])) lbl.pos[1] += dFormula;
        }
        for (const ang of formulaExtraAngles) {
          if (ang && Array.isArray(ang.vertex) && Number.isFinite(ang.vertex[1])) ang.vertex[1] += dFormula;
        }
      }
    }

    // Separación mínima anti-colisión para etiquetas 3D locales
    for (let i = 0; i < formulaExtraLabels.length; i++) {
      const a = formulaExtraLabels[i];
      if (!a || !Array.isArray(a.pos)) continue;
      for (let j = i + 1; j < formulaExtraLabels.length; j++) {
        const b = formulaExtraLabels[j];
        if (!b || !Array.isArray(b.pos)) continue;
        const dx = b.pos[0] - a.pos[0];
        const dy = b.pos[1] - a.pos[1];
        const dz = (b.pos[2] || 0) - (a.pos[2] || 0);
        if (Math.hypot(dx, dy, dz) < 0.36) {
          b.pos[1] += 0.24;
          a.pos[1] = Math.max(0.05, a.pos[1] - 0.1);
        }
      }
    }

    const finalMinY = minY + deltaY;
    const finalMaxY = maxY + deltaY;
    const centerY = Number.isFinite(finalMinY) && Number.isFinite(finalMaxY) ? (finalMinY + finalMaxY) * 0.5 : 1.0;
    if (orbit && orbit.desiredTarget && Number.isFinite(centerY)) {
      orbit.desiredTarget.y = Math.max(0.25, centerY);
    }
    if (controls && controls.target && Number.isFinite(centerY)) {
      controls.target.y = Math.max(0.25, centerY);
    }
    return { deltaY, minY: finalMinY, maxY: finalMaxY };
  }


    function analyzeFormula(cfg) {
    if (!cfg || typeof cfg !== 'object') return null;
    const tex = String(cfg.tex || '');
    const title = String(cfg.title || '');
    const cat = String(cfg.cat || '');
    const gk = String(cfg.graphKey || '');
    const combined = `${tex} ${title}`;
    const rawText = `${title} ${gk} ${cat}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const greekMap = {
      alpha: 'α',
      beta: 'β',
      theta: 'θ',
      gamma: 'γ',
      phi: 'φ',
      varphi: 'φ',
      omega: 'ω',
      delta: 'δ',
      lambda: 'λ',
      psi: 'ψ',
    };

    const angles = [];
    const pushAngle = (sym) => {
      if (sym && !angles.includes(sym)) angles.push(sym);
    };

    const greekRe = /\\(alpha|beta|theta|gamma|varphi|phi|omega|delta|lambda|psi)\b|([αβθγφωδλψ])/g;
    let m;
    while ((m = greekRe.exec(combined)) !== null) {
      pushAngle(m[1] ? greekMap[m[1]] : m[2]);
    }

    const eqMatch = tex.match(/^\s*([a-zA-Z](?:_\{?[a-zA-Z0-9]+\}?)?|\\[a-zA-Z]+)\s*=/);
    let targetVar = null;
    if (eqMatch) {
      const rawT = eqMatch[1];
      targetVar = rawT.startsWith('\\') ? (greekMap[rawT.slice(1)] || null) : rawT.replace(/[{}]/g, '');
    }

    const stripped = tex
      .replace(/\\(?:text|mathrm|operatorname|mathbf)\{([^}]*)\}/g, ' $1 ')
      .replace(/\\[a-zA-Z]+/g, ' ');

    const segments = [];
    const pushSeg = (s) => {
      if (s && !segments.includes(s)) segments.push(s);
    };
    const segRe = /\b([A-Z]{2})\b/g;
    while ((m = segRe.exec(stripped)) !== null) {
      if (m[1] !== 'AL' && m[1] !== 'AT' && m[1] !== 'AB' || m[1] === 'AB') {
        if (m[1] !== 'AL' && m[1] !== 'AT') pushSeg(m[1]);
      }
    }

    const vars = [];
    const pushVar = (v) => {
      if (v && !vars.includes(v)) vars.push(v);
    };
    if (/\bap\b/i.test(stripped)) pushVar('ap');
    const subRe = /\b([a-zA-Z])_\{?([a-zA-Z0-9]+)\}?\b/g;
    while ((m = subRe.exec(stripped)) !== null) {
      pushVar(`${m[1]}_${m[2]}`);
    }
    const varRe = /\b([a-zA-Z])\b/g;
    while ((m = varRe.exec(stripped)) !== null) {
      const ch = m[1];
      if (ch === 'u' || ch === 'V' || ch === 'P') continue;
      pushVar(ch);
    }

    const hasAngularCue =
      /(?:90|180|360)\s*(?:°|\\circ|\^\\circ|\\deg)|\\angle|\\widehat|∠/.test(tex) ||
      /\b(angulo|bisectri|paralela|serrucho|bumeran|boomerang|mariposa|corbatin|pescadito|escalera|complement|suplement)\b/.test(
        rawText
      ) ||
      (angles.length > 0 &&
        (/\b[xyz]\s*\+\s*[xyz]\b/.test(stripped) || /^\s*[xyz]\s*=/.test(stripped)));

    const angleVars = [];
    if (hasAngularCue) {
      const latRe = /\b([xyz])\b/g;
      while ((m = latRe.exec(stripped)) !== null) {
        if (!angleVars.includes(m[1])) angleVars.push(m[1]);
      }
    }
    const hasMN = vars.includes('m') && vars.includes('n');

    const hasTrig = /\\(sin|cos|tan|cot|sec|csc|sen)\b|\b(sen|sin|cos|tan)\b/i.test(combined);
    const isHalfAngle = /\\frac\{[^}]*\}\{2\}|\/2/.test(tex);
    const hasArea =
      /\b(area|region|superficie)\b/.test(rawText) ||
      /\b([AS])_\{?[12]\}?/.test(tex) ||
      /^\s*[AS]\s*=/.test(tex);

    const pickVar = (cands, fallback) => {
      if (Array.isArray(cands)) {
        for (const c of cands) {
          if (segments.includes(c) || vars.includes(c)) return c;
        }
      }
      return fallback;
    };

    return {
      angles,
      angleVars,
      hasMN,
      vars,
      segments,
      hasTrig,
      hasArea,
      isHalfAngle,
      targetVar,
      rawText,
      tex,
      pickVar,
    };

  }

  function parseFormulaIntent(cfg) {
    return analyzeFormula(cfg);
  }

  function inferFormulaSceneMode(cfg, intentArg = null) {
    if (!cfg || typeof cfg !== 'object') return null;
    if (cfg.sceneMode === 'base') return null;
    if (cfg.sceneMode && ALL_FORMULA_MODES.has(cfg.sceneMode)) return cfg.sceneMode;

    const intent = intentArg || analyzeFormula(cfg) || {};
    const titleLow = String(cfg.title || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    const texLow = String(cfg.tex || '').toLowerCase();
    const gk = String(cfg.graphKey || '').toLowerCase();
    const rp = cfg.params && typeof cfg.params === 'object' ? cfg.params : {};

    if (!titleLow.trim() && !texLow.trim() && !gk.trim()) return null;

    const isTriGk =
      gk === 'triangulo' ||
      gk === 'triangulo_oblicuo' ||
      gk === 'triangulo_rect' ||
      gk === 'triangulo_rectangulo';

    // 1. Prioridad estricta de escenas especializadas
    if (gk === 'cuadrilatero' && /suma de angulos internos/.test(titleLow)) {
      return 'trapezoide_asimetrico';
    }
    if (gk === 'cuadrilatero' && /angulos consecutivos/.test(titleLow)) {
      return 'cuad_paralelogramo';
    }
    if (/condicion de cuadrilatero inscriptible|cuadrilatero inscriptible/.test(titleLow)) {
      return 'circ_inscriptible_cond';
    }
    if (
      (gk === 'cuadrilatero' && /bisectri|varignon|euler/.test(titleLow)) ||
      /varignon|euler para cuadrilatero|euler.*cuadrilatero/.test(titleLow) ||
      (/bisectri/.test(titleLow) && /consecutiv|opuest|cuadrilater/.test(titleLow))
    ) {
      return 'cuad_especial';
    }

    if (
      gk !== 'cuadrilatero' &&
      ((/angulo entre/.test(titleLow) && /bisectri|altura/.test(titleLow)) ||
        /dos bisectrices interiores|dos bisectrices exteriores|interior y exterior|altura y bisectriz|bisectriz y altura/.test(
          titleLow
        ))
    ) {
      return 'tri_bisectrices_ang';
    }

    if (
      /corolario de t[h]?ales/.test(titleLow) ||
      (/inradio/.test(titleLow) && /circunradio/.test(titleLow))
    ) {
      return 'tri_tales_inradio';
    }

    if (
      /tangentes desde un punto exterior|dos tangentes/.test(titleLow) ||
      (/angulo exterior/.test(titleLow) && gk === 'circunferencia')
    ) {
      return 'circ_ext_tangentes';
    }

    if (
      /bumeran|boomerang|mariposa|corbatin|pescadito|lunula|hipocrates|recta de euler|punto interior|teorema del angulo exterior/.test(
        titleLow
      ) ||
      (isTriGk && /suma de angulos (internos|externos)/.test(titleLow)) ||
      (/exter/.test(titleLow) && (isTriGk || /triangul/.test(titleLow)) && !/bisectriz/.test(titleLow))
    ) {
      return 'tri_propiedades';
    }

    if (
      !/trapecio circular/.test(titleLow) &&
      !/relacion de areas|relaciones de areas|razon de areas/.test(titleLow) &&
      (gk === 'trapecio' || /trapecio/.test(titleLow))
    ) {
      return 'trapecio_aux';
    }

    if (
      gk !== 'angulos' &&
      gk !== 'trapecio' &&
      /menelao|ceva|stewart|apolonio|baricentro|incentro|mediana relativa|teorema de la mediana|teorema de la bisectriz|bisectriz exterior/.test(
        titleLow
      )
    ) {
      return 'ceviana_teoremas';
    }

    if (
      /inversa del cuadrado|inversa de la altura|1\/h\^?2|\\frac\{1\}\{h\^?2\}|h\^\{-2\}/.test(`${titleLow} ${texLow}`)
    ) {
      return 'tri_relaciones';
    }

    if (
      (/base media/.test(titleLow) && gk !== 'trapecio') ||
      /mediatriz|ortocentro|circuncentro|linea notable|ceviana/.test(titleLow) ||
      (/altura/.test(titleLow) &&
        (isTriGk || /triangul/.test(titleLow)) &&
        !/relativa a la hipotenusa|relaciones metricas|area/.test(titleLow))
    ) {
      return 'tri_lineas';
    }


    if (
      /teorema de las cuerdas/.test(titleLow) ||
      (/angulo interior/.test(titleLow) && gk === 'circunferencia') ||
      (/cuerdas/.test(titleLow) && !/poligon|comun/.test(titleLow) && gk !== 'poligono')
    ) {
      return 'circ_cuerdas';
    }

    if (
      /secantes y la tangente|tangente.*secante|secante.*tangente|teorema de la tangente|teorema de las secantes|potencia/.test(
        titleLow
      ) ||
      (/tangente/.test(titleLow) &&
        /secante|perpendicularidad|radio/.test(titleLow) &&
        !/dos circunferencias|tangente comun/.test(titleLow))
    ) {
      return 'circ_tangente_secante';
    }

    if (
      /angulo central|inscrito|semi.?inscrito/.test(titleLow) &&
      !/cuadrilatero|poligono|esfera|cubo|cono|cilindro|prisma|piramide/.test(titleLow) &&
      gk !== 'poligono' &&
      gk !== 'cuadrilatero' &&
      (gk === 'circunferencia' || /circunf|arco/.test(titleLow) || !gk)
    ) {
      return 'circ_angulos';
    }

    // 2. Geometría del espacio 3D
    if (/poligono estrellado|estrella/.test(titleLow)) return 'estrella_poligono';
    if (
      /bisectriz/.test(titleLow) &&
      (/angulo/.test(titleLow) || gk === 'angulos') &&
      !/triangul|cuadrilater/.test(titleLow)
    ) {
      return 'ang_bisectriz';
    }
    if (/proyeccion.*plano|area proyectada|teorema de la proyeccion/.test(titleLow)) return 'proyeccion_plano';
    if (/solidos semejantes|piramides semejantes|conos semejantes|razon de volumenes/.test(titleLow)) {
      return 'solidos_semejantes';
    }
    if (/tronco de (prisma|cilindro)|(prisma|cilindro) oblicuo|seccion recta/.test(titleLow)) {
      return 'tronco_prisma_cilindro';
    }
    if (/huso|cuna esferica|sector esferico|segmento esferico|zona esferica/.test(titleLow)) {
      return 'huso_sector_esfera';
    }
    if (/tres perpendiculares|3 perpendiculares|teorema de las tres|pie de perpendicular/.test(titleLow)) {
      return 'tres_perpendiculares';
    }
    if (
      gk !== 'cuadrilatero' &&
      !/cuadrilatero|recta de euler/.test(titleLow) &&
      /euler|poliedro.*(cara|vertice|arista)|c\s*\+\s*v\s*=\s*a\s*\+\s*2/.test(`${titleLow} ${texLow}`)
    ) {
      return 'poliedro_euler';
    }
    if (
      /diedro|triedro|perpendicularidad en el espacio/.test(titleLow) ||
      (/recta.*plano|dos planos/.test(titleLow) && !/proyeccion/.test(titleLow))
    ) {
      return 'diedro_triedro';
    }
    if (
      /pappus|guldin|eje de rotacion/.test(titleLow) ||
      (/revolucion/.test(titleLow) && !/cono circular|cilindro circular|esfera/.test(titleLow))
    ) {
      return 'pappus_revolucion';
    }
    if (/tronco de (cono|piramide)|casquete|faja|frustum|hcap/.test(titleLow) || rp.hCap > 0) return 'tronco_casquete';
    if (
      /esfera inscrita|esfera circunscrita|inscrito en esfera|inscrita en (cubo|cono|cilindro|tetraedro|octaedro|prisma|piramide)|platonico.*esfera/.test(
        titleLow
      )
    ) {
      return 'solido_esfera';
    }

    // 3. Otras escenas demostrativas planas
    if (
      /ley de senos|teorema de senos|ley de cosenos|teorema de cosenos|euclides.*(oblicuangulo|acutangulo|obtusangulo)/.test(
        titleLow
      ) ||
      /\\frac\{a\}\{\\?(sin|sen)/.test(texLow) ||
      /2\s*b\s*c\s*\\?cos/.test(texLow)
    ) {
      return 'ley_senos_cosenos';
    }
    if (
      /relacion de areas|relaciones de areas|areas proporcionales|razon de areas|regiones.*(sombread|proporcional)/.test(
        titleLow
      ) ||
      (/s_\{?1\}?/.test(texLow) && /s_\{?2\}?/.test(texLow)) ||
      (/a_\{?1\}?/.test(texLow) && /a_\{?2\}?/.test(texLow) && /triangul|trapecio|ceviana|base/.test(titleLow))
    ) {
      return 'relacion_areas';
    }
    if (intent.hasTrig && !/sector|corona|poligono|esfera|cilindro|cono|prisma|piramide/.test(titleLow)) {
      return 'trig_triangulo';
    }

    if (/poncelet/.test(titleLow)) return 'poncelet';
    if (/pitot|cuadrilatero circunscrito/.test(titleLow)) return 'pitot';
    if (/steiner/.test(titleLow)) return 'steiner';
    if (/inscriptible|ptolomeo|brahmagupta|cuadrilatero inscrito|ciclico/.test(titleLow)) return 'inscriptible';
    if (
      /corona|trapecio circular|concentrica|sector circular|segmento circular|semicirculo|cuadrante/.test(titleLow) ||
      gk.includes('sector')
    ) {
      return 'corona_sector';
    }
    if (/dos circunferencias|circunferencias (secantes|tangentes|exteriores)|tangente comun|cuerda comun/.test(titleLow)) {
      return 'circ_dos_secantes';
    }

    // 4. Segmentos, ángulos, paralelas, semejanza, relaciones métricas y polígonos
    if (/thales|tales|proporcionalidad|paralelas.*secantes/.test(titleLow)) return 'thales';
    if (
      (/segmento|colineal|punto medio|puntos medios|cuaterna|razon dada|newton|armonica|descartes/.test(titleLow) &&
        !/trapecio|diagonal|triangul|cuadrilater|varignon|esferic|circular/.test(titleLow)) ||
      gk.includes('segment')
    ) {
      return 'seg_basico';
    }

    if (/paralela|serrucho|escalera|conjugado|alterno|correspondiente|quebrada/.test(titleLow) || Boolean(rp.paralelas)) {
      return 'ang_paralelas';
    }
    if (/complement/.test(titleLow)) return 'ang_complemento';
    if (/suplement|par lineal|llano/.test(titleLow)) return 'ang_suplemento';
    if (
      gk === 'angulos' ||
      gk === 'angulo' ||
      (/\bangulos?\b/.test(titleLow) &&
        !gk &&
        !/triangul|rectangul|poligon|circunf|cuadrilater|trapecio|diedro|triedro/.test(titleLow))
    ) {
      return 'ang_simple';
    }

    if (/semejanza|congruencia|criterios|lal|ala|lll/.test(titleLow)) return 'tri_semejanza';
    if (/relaciones metricas|proyeccion|euclides|altura relativa|cateto.*hipotenusa/.test(titleLow)) {
      return 'tri_relaciones';
    }
    if (
      (/poligono|diagonal|apotema|pentagono|hexagono|octogono/.test(titleLow) &&
        !/cuadrilatero|trapecio|rombo|cuadrado|rectangulo|cubo|prisma|piramide/.test(titleLow)) ||
      gk.includes('poligono')
    ) {
      return 'poligono_diag';
    }

    // Fallback semántico solo cuando no existe figura base nativa mapeada
    const hasMappedBase = Boolean(resolveGraphKey(cfg.graphKey || cfg.solidType || cfg.type));
    if (!hasMappedBase) {
      if (intent.hasTrig) return 'trig_triangulo';
      if (/paralel/.test(titleLow)) return 'ang_paralelas';
      if (/perpendicular|plano|recta/.test(titleLow) && /espacio|plano/.test(titleLow)) return 'tres_perpendiculares';
      if (/diedro|triedro/.test(titleLow)) return 'diedro_triedro';
      if (/poliedro|euler/.test(titleLow)) return 'poliedro_euler';
      if (intent.hasArea || /area|region/.test(titleLow)) return 'relacion_areas';
    }

    return null;
  }



    function buildFormulaScene(payload = {}, explicitMode = null) {
    if (!THREE || !formulaExtrasGroup) return null;
    const cfg = payload && typeof payload === 'object' ? payload : {};
    const intent = analyzeFormula(cfg) || currentFormulaIntent || {};
    currentFormulaIntent = intent;

    const candidateMode = explicitMode && ALL_FORMULA_MODES.has(explicitMode)
      ? explicitMode
      : inferFormulaSceneMode(cfg, intent);
    const mode = candidateMode && ALL_FORMULA_MODES.has(candidateMode) ? candidateMode : null;

    disposeObject3D(formulaExtrasGroup);
    formulaExtrasGroup.clear();
    formulaExtrasGroup.position.y = 0;
    formulaExtrasGroup.userData._lastDeltaY = 0;
    formulaExtraLabels = [];
    formulaExtraAngles = [];

    if (!mode) {
      st.formulaSceneMode = null;
      formulaSceneHidesBase = false;
      formulaSceneIsPlanar = false;
      if (solidsGroup) solidsGroup.visible = !st.hideBaseSolid;
      if (formulaExtrasGroup) formulaExtrasGroup.visible = !st.hideBaseSolid;
      return null;
    }

    st.formulaSceneMode = mode;
    formulaLastPayload = cfg;
    formulaSceneIsPlanar = PLANAR_FORMULA_MODES.has(mode);
    formulaSceneHidesBase = mode !== 'solido_esfera' && mode !== 'tronco_casquete';
    if (solidsGroup) solidsGroup.visible = !formulaSceneHidesBase && !st.hideBaseSolid;
    if (formulaExtrasGroup) formulaExtrasGroup.visible = !st.hideBaseSolid;


    try {
    const p = st.params;
    const raw = (st.formulaRawParams && typeof st.formulaRawParams === 'object') ? st.formulaRawParams : {};
    const titleLow = String(st.formulaTitle || cfg.title || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const dark = GeoApp.state.darkMode;
    const sym = Boolean(st.symbolicMode);
    const intentAngs = Array.isArray(intent.angles) ? intent.angles : [];
    const intentVars = Array.isArray(intent.vars) ? intent.vars : [];
    const intentSegs = Array.isArray(intent.segments) ? intent.segments : [];
    const angSym = (idx, fallback) => intentAngs[idx] || fallback;
    const lblVal = (symName, numVal, unit = '') => (sym ? symName : `${symName}=${fmtExact(numVal)}${unit}`);
    const PI = Math.PI;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

    const COL = {
      blue: dark ? 0x38bdf8 : 0x2563eb,
      blueEdge: dark ? 0x93c5fd : 0x1d4ed8,
      amber: dark ? 0xf59e0b : 0xd97706,
      emerald: dark ? 0x10b981 : 0x059669,
      rose: dark ? 0xf43f5e : 0xe11d48,
      cyan: dark ? 0x06b6d4 : 0x0891b2,
      violet: dark ? 0xa78bfa : 0x7c3aed,
      muted: dark ? 0x94a3b8 : 0x64748b,
    };
    const CSS = {
      blue: dark ? '#7dd3fc' : '#1d4ed8',
      amber: dark ? '#fbbf24' : '#d97706',
      emerald: dark ? '#34d399' : '#059669',
      rose: '#f43f5e',
      cyan: dark ? '#22d3ee' : '#0891b2',
      violet: dark ? '#c4b5fd' : '#6d28d9',
      muted: dark ? '#cbd5e1' : '#475569',
    };

    const g = formulaExtrasGroup;
    const zL = 0.014;

    const addSeg = (p1, p2, color = COL.blueEdge, rad = 0.032, dashed = false) => {
      if (dashed) {
        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(p1[0], p1[1], p1[2] || 0),
          new THREE.Vector3(p2[0], p2[1], p2[2] || 0),
        ]);
        const line = new THREE.Line(
          geo,
          new THREE.LineDashedMaterial({ color, dashSize: 0.14, gapSize: 0.09, transparent: true, opacity: 0.92 })
        );
        line.computeLineDistances();
        line.renderOrder = 11;
        line.userData.isEdgeLine = true;
        g.add(line);
        return line;
      }
      const rod = createGlowingRod(THREE, new THREE.Vector3(...p1), new THREE.Vector3(...p2), color, rad);
      rod.traverse((c) => { c.userData.isEdgeLine = true; });
      g.add(rod);
      return rod;
    };

   const addDot = (pt, color = COL.amber, rad = 0.075) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(rad, 14, 12),
        new THREE.MeshBasicMaterial({ color })
      );
      m.position.set(pt[0], pt[1], (pt[2] || 0) + 0.012);
      m.renderOrder = 14;
      m.userData.isEdgeLine = true;
      m.userData.vecDot = { color };
      g.add(m);
    };


    const addPoly = (pts, fillCol = COL.blue, edgeCol = COL.blueEdge, opacity = 0.22, rodW = 0.032) => {
      if (pts.length >= 3) {
        const tris = [];
        for (let i = 1; i < pts.length - 1; i++) tris.push([0, i, i + 1]);
        const mesh = new THREE.Mesh(
          buildIndexedGeometry(THREE, pts, tris),
          new THREE.MeshPhysicalMaterial({
            color: fillCol,
            transparent: true,
            opacity,
            roughness: 0.28,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        mesh.renderOrder = 2;
        mesh.userData.hideOnCleanCapture = true;
        g.add(mesh);
      }
      for (let i = 0; i < pts.length; i++) {
        addSeg(pts[i], pts[(i + 1) % pts.length], edgeCol, rodW, false);
        addDot(pts[i], COL.amber, rodW * 2.1);
      }
    };

    const addCircle2D = (cx, cy, r, fillCol, edgeCol, opacity = 0.16, rodW = 0.032, startA = 0, sweep = PI * 2) => {
      const segs = Math.max(24, Math.round((sweep / (PI * 2)) * 72));
      if (opacity > 0.01) {
        const fill = new THREE.Mesh(
          new THREE.CircleGeometry(r, segs, startA, sweep),
          new THREE.MeshBasicMaterial({ color: fillCol, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })
        );
        fill.position.set(cx, cy, 0);
        fill.renderOrder = 1;
        fill.userData.hideOnCleanCapture = true;
        g.add(fill);
      }
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(r, rodW, 10, segs, sweep),
        new THREE.MeshBasicMaterial({ color: edgeCol })
      );
      arc.position.set(cx, cy, 0.005);
      arc.rotation.z = startA;
      arc.renderOrder = 10;
      arc.userData.isEdgeLine = true;
      g.add(arc);
    };

    const drawEqualTick = (p1, p2, count = 1, color = COL.emerald, len = 0.18) => {
      const dx = p2[0] - p1[0], dy = p2[1] - p1[1], dz = (p2[2] || 0) - (p1[2] || 0);
      const L = Math.hypot(dx, dy, dz) || 1;
      const ux = dx / L, uy = dy / L, uz = dz / L;
      let nx = -uy, ny = ux, nz = 0;
      if (Math.hypot(nx, ny) < 1e-4) { nx = 1; ny = 0; nz = 0; }
      const nL = Math.hypot(nx, ny, nz) || 1;
      nx /= nL; ny /= nL; nz /= nL;
      const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2, mz = ((p1[2] || 0) + (p2[2] || 0)) / 2;
      const step = 0.095;
      for (let i = 0; i < count; i++) {
        const sh = (i - (count - 1) / 2) * step;
        const cx = mx + ux * sh, cy = my + uy * sh, cz = mz + uz * sh;
        addSeg(
          [cx - nx * len * 0.5, cy - ny * len * 0.5, cz - nz * len * 0.5 + 0.01],
          [cx + nx * len * 0.5, cy + ny * len * 0.5, cz + nz * len * 0.5 + 0.01],
          color,
          0.02
        );
      }
    };
    const addTick = drawEqualTick;

    const drawParallelMark = (p1, p2, count = 1, color = COL.emerald, size = 0.17, tPos = 0.5) => {
      const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
      const L = Math.hypot(dx, dy) || 1;
      const ux = dx / L, uy = dy / L;
      const nx = -uy, ny = ux;
      const bx = p1[0] + dx * tPos, by = p1[1] + dy * tPos, bz = (p1[2] || 0) + 0.012;
      const step = size * 0.85;
      for (let i = 0; i < count; i++) {
        const sh = (i - (count - 1) / 2) * step;
        const tipX = bx + ux * (sh + size * 0.45);
        const tipY = by + uy * (sh + size * 0.45);
        const backX = tipX - ux * size;
        const backY = tipY - uy * size;
        addSeg([backX + nx * size * 0.62, backY + ny * size * 0.62, bz], [tipX, tipY, bz], color, 0.022);
        addSeg([backX - nx * size * 0.62, backY - ny * size * 0.62, bz], [tipX, tipY, bz], color, 0.022);
      }
    };

        const addLbl = (pos, text, color = CSS.blue, kind = null) => {
      const str = formatCleanSubscripts(text);
      formulaExtraLabels.push({
        id: `fx-lbl-${formulaExtraLabels.length}`,
        pos: [pos[0], pos[1], pos[2] ?? 0.04],
        color,
        source: 'formula',
        kind: kind || inferFormulaLabelKind(str),
        parts: [{ text: str }],
      });
    };

    const drawVarLabel = (pos, symName, numVal = null, color = CSS.blue, opts = {}) => {
      const chosen =
        Array.isArray(opts.cands) && typeof intent.pickVar === 'function'
          ? intent.pickVar(opts.cands, symName)
          : symName;
      const txt = sym
        ? (opts.symText !== undefined ? opts.symText : chosen)
        : (Number.isFinite(numVal)
            ? `${opts.numPrefix || chosen}=${fmtExact(numVal)}${opts.unit || ''}`
            : chosen);
      let kind = opts.kind || null;
      if (!kind) {
        if (opts.unit && String(opts.unit).includes('°')) kind = 'angle';
        else if (
          (opts.unit && /u[²³]/.test(String(opts.unit))) ||
          /^(?:S[₁₂△]|A[₁₂ₜ△_]|V[₁₂_])/.test(String(chosen))
        ) {
          kind = 'areavol';
        } else if (numVal === null) {
          kind = inferFormulaLabelKind(txt);
        } else {
          kind = 'measure';
        }
      }
      addLbl(pos, txt, color, kind);
      return chosen;
    };

    const addAng = (vertex, dirA, dirB, deg, opts = {}) => {
      formulaExtraAngles.push({ vertex, dirA, dirB, deg, opts: { zLift: formulaSceneIsPlanar ? zL : 0, ...opts } });
    };

    const addQuote = (p1, p2, offY, text, colorHex = COL.muted, colorCss = CSS.blue, kind = null) => {
      const q1 = [p1[0], p1[1] + offY, 0.008];
      const q2 = [p2[0], p2[1] + offY, 0.008];
      addSeg(q1, q2, colorHex, 0.016, true);
      addSeg([p1[0], p1[1] + offY * 0.25, 0.008], q1, colorHex, 0.014, true);
      addSeg([p2[0], p2[1] + offY * 0.25, 0.008], q2, colorHex, 0.014, true);
      addLbl(
        [(q1[0] + q2[0]) / 2, q1[1] + (offY >= 0 ? 0.22 : -0.24), 0.04],
        text,
        colorCss,
        kind || inferFormulaLabelKind(text)
      );
    };



    /* ---------- 0. BLOQUE 3: CARPETAS 7 Y 8 (PROPORCIONALIDAD, SEMEJANZA Y RELACIONES MÉTRICAS) ---------- */
    const renderMetricasAreas78 = (gk) => {
      if (!gk || !gk.startsWith('ma_')) return false;
      const pval = (k, fb) => {
        const pv = p && p[k];
        if (Number.isFinite(pv) && pv > 0) return pv;
        const rv = raw && raw[k];
        if (Number.isFinite(rv) && rv > 0) return rv;
        return fb;
      };
      const u2 = (A, B) => {
        const dx = B[0] - A[0], dy = B[1] - A[1];
        const L = Math.hypot(dx, dy);
        return L > 1e-6 ? [dx / L, dy / L] : [1, 0];
      };
      const lerp2 = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 0];
      const midOff = (A, B, off, side = 1) => {
        const u = u2(A, B);
        const mx = (A[0] + B[0]) * 0.5, my = (A[1] + B[1]) * 0.5;
        return [mx - u[1] * off * side, my + u[0] * off * side, 0.04];
      };
      const angDeg2 = (V, P, Q) => {
        const u = u2(V, P), v = u2(V, Q);
        const dot = clamp(u[0] * v[0] + u[1] * v[1], -1, 1);
        return Math.acos(dot) * (180 / PI);
      };
      const addRightSq = (V, P, Q, sz = 0.24, col = COL.emerald) => {
        const u = u2(V, P), v = u2(V, Q);
        const p1 = [V[0] + u[0] * sz, V[1] + u[1] * sz, 0.014];
        const p2 = [p1[0] + v[0] * sz, p1[1] + v[1] * sz, 0.014];
        const p3 = [V[0] + v[0] * sz, V[1] + v[1] * sz, 0.014];
        addSeg(p1, p2, col, 0.02);
        addSeg(p2, p3, col, 0.02);
      };
      const solveTri2D = (aIn, bIn, cIn, maxSpan = 4.8) => {
        let a = Math.max(0.5, aIn), b = Math.max(0.5, bIn), c = Math.max(0.5, cIn);
        if (a + b <= c * 1.05) c = (a + b) * 0.92;
        if (a + c <= b * 1.05) b = (a + c) * 0.92;
        if (b + c <= a * 1.05) a = (b + c) * 0.92;
        const cosA = clamp((b * b + c * c - a * a) / (2 * b * c), -0.98, 0.98);
        const sinA = Math.sqrt(Math.max(1e-4, 1 - cosA * cosA));
        const rawW = Math.max(c, b * cosA, 0) - Math.min(0, b * cosA);
        const rawH = b * sinA;
        const sc = maxSpan / Math.max(rawW, rawH, 1e-3);
        const xMin = Math.min(0, b * cosA) * sc;
        const xMax = Math.max(c, b * cosA) * sc;
        const cx = (xMin + xMax) * 0.5;
        const cy = (rawH * sc) * 0.42;
        const A = [-cx, -cy, 0];
        const C = [c * sc - cx, -cy, 0];
        const B = [b * cosA * sc - cx, b * sinA * sc - cy, 0];
        return { A, B, C, a, b, c, sc };
      };

      switch (gk) {
        case 'ma_thales': {
          const a = pval('a', 4), b = pval('b', 6), c = pval('c', 5);
          const d = Number.isFinite(p.d) && p.d > 0 ? p.d : (c * b) / Math.max(0.2, a);
          const r = clamp(a / Math.max(0.2, a + b), 0.22, 0.78);
          const y1 = 2.0, y3 = -1.2, y2 = y1 + (y3 - y1) * r;
          [y1, y2, y3].forEach((y, idx) => {
            const pL = [-3.0, y, 0], pR = [3.0, y, 0];
            addSeg(pL, pR, COL.emerald, 0.028);
            drawParallelMark(pL, pR, 1, COL.emerald, 0.16, 0.12);
            drawParallelMark(pL, pR, 1, COL.emerald, 0.16, 0.88);
            addLbl([-3.32, y, 0.04], ['L₁', 'L₂', 'L₃'][idx], CSS.emerald);
          });
          const xL1 = -1.9, xL2 = -0.8, xR1 = 1.0, xR2 = 2.25;
          const P1 = [xL1, y1, 0], P2 = [xL1 + (xL2 - xL1) * r, y2, 0], P3 = [xL2, y3, 0];
          const Q1 = [xR1, y1, 0], Q2 = [xR1 + (xR2 - xR1) * r, y2, 0], Q3 = [xR2, y3, 0];
          addSeg(P1, P2, COL.blueEdge, 0.036);
          addSeg(P2, P3, COL.cyan, 0.036);
          addSeg(Q1, Q2, COL.amber, 0.036);
          addSeg(Q2, Q3, COL.rose, 0.036);
          [P1, P2, P3, Q1, Q2, Q3].forEach((pt) => addDot(pt, COL.amber, 0.078));
          drawVarLabel(midOff(P1, P2, 0.36, 1), 'a', a, CSS.blue);
          drawVarLabel(midOff(P2, P3, 0.36, 1), 'b', b, CSS.cyan);
          drawVarLabel(midOff(Q1, Q2, 0.36, -1), 'c', c, CSS.amber);
          drawVarLabel(midOff(Q2, Q3, 0.36, -1), 'd', d, CSS.rose);
          return true;
        }

        case 'ma_bisectriz_interior': {
          const a = pval('a', 6), b = pval('b', 8), c = pval('c', 7);
          const { A, B, C, a: bb, b: aa, c: cc } = solveTri2D(b, a, c);
          const tD = aa / Math.max(0.2, aa + bb);
          const D = lerp2(A, C, tD);
          const mVal = cc * tD, nVal = cc * (1 - tD);
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.16, 0.034);
          addSeg(B, D, COL.rose, 0.04);
          addDot(D, COL.rose, 0.082);
          const halfDeg = angDeg2(B, A, C) * 0.5;
          addAng(B, [A[0] - B[0], A[1] - B[1], 0], [D[0] - B[0], D[1] - B[1], 0], halfDeg, { symbolicText: 'α', radius: 0.55, color: COL.amber, colorCss: CSS.amber });
          addAng(B, [D[0] - B[0], D[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], halfDeg, { symbolicText: 'α', radius: 0.68, color: COL.amber, colorCss: CSS.amber });
          drawVarLabel(midOff(A, B, 0.34, 1), 'a', aa, CSS.blue);
          drawVarLabel(midOff(B, C, 0.34, 1), 'b', bb, CSS.cyan);
          drawVarLabel(midOff(A, D, 0.32, -1), 'm', mVal, CSS.emerald);
          drawVarLabel(midOff(D, C, 0.32, -1), 'n', nVal, CSS.rose);
          return true;
        }

        case 'ma_bisectriz_exterior': {
          let a = pval('a', 8), b = pval('b', 5), c = pval('c', 6);
          if (Math.abs(a - b) < 0.8) a = b + 2.2;
          if (a < b) { const tmp = a; a = b; b = tmp; }
          const { A, B, C, a: bb, b: aa, c: cc } = solveTri2D(b, a, c, 3.3);
          const mVal = (aa * cc) / Math.max(0.2, aa - bb);
          const nVal = (bb * cc) / Math.max(0.2, aa - bb);
          const ratioCE = nVal / Math.max(0.2, cc);
          const uAC = u2(A, C);
          const lenAC = Math.hypot(C[0] - A[0], C[1] - A[1]);
          const E = [C[0] + uAC[0] * lenAC * Math.min(ratioCE, 1.35), C[1], 0];
          const uAB = u2(A, B);
          const Bext = [B[0] + uAB[0] * 1.15, B[1] + uAB[1] * 1.15, 0];
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.16, 0.034);
          addSeg(C, E, COL.muted, 0.022, true);
          addSeg(B, Bext, COL.muted, 0.022, true);
          addSeg(B, E, COL.rose, 0.04);
          addDot(E, COL.rose, 0.082);
          const extDeg = angDeg2(B, Bext, C) * 0.5;
          addAng(B, [Bext[0] - B[0], Bext[1] - B[1], 0], [E[0] - B[0], E[1] - B[1], 0], extDeg, { symbolicText: 'θ', radius: 0.48, color: COL.amber, colorCss: CSS.amber });
          addAng(B, [E[0] - B[0], E[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], extDeg, { symbolicText: 'θ', radius: 0.6, color: COL.amber, colorCss: CSS.amber });
          drawVarLabel(midOff(A, B, 0.34, 1), 'a', aa, CSS.blue);
          drawVarLabel(midOff(B, C, 0.3, -1), 'b', bb, CSS.cyan);
          addQuote(C, E, -0.45, lblVal('n', nVal), COL.emerald, CSS.emerald);
          addQuote(A, E, -0.95, lblVal('m', mVal), COL.amber, CSS.amber);
          return true;
        }

        case 'ma_teorema_incentro': {
          const { A, B, C, a, b, c } = solveTri2D(pval('a', 6), pval('b', 7), pval('c', 5));
          const per = a + b + c;
          const I = [
            (a * A[0] + b * B[0] + c * C[0]) / per,
            (a * A[1] + b * B[1] + c * C[1]) / per,
            0,
          ];
          const tD = a / Math.max(0.2, a + b);
          const D = lerp2(A, C, tD);
          const s = per * 0.5;
          const rIn = Math.sqrt(Math.max(1e-4, ((s - a) * (s - b) * (s - c)) / s)) * (Math.hypot(C[0] - A[0], C[1] - A[1]) / c);
          addCircle2D(I[0], I[1], rIn, COL.emerald, COL.emerald, 0.09, 0.022);
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.14, 0.034);
          addSeg(B, I, COL.rose, 0.042);
          addSeg(I, D, COL.amber, 0.042);
          addSeg(A, I, COL.muted, 0.02, true);
          addDot(I, COL.rose, 0.088);
          addDot(D, COL.amber, 0.075);
          const halfB = angDeg2(B, A, C) * 0.5;
          addAng(B, [A[0] - B[0], A[1] - B[1], 0], [D[0] - B[0], D[1] - B[1], 0], halfB, { symbolicText: 'α', radius: 0.48, color: COL.amber, colorCss: CSS.amber });
          addAng(B, [D[0] - B[0], D[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], halfB, { symbolicText: 'α', radius: 0.6, color: COL.amber, colorCss: CSS.amber });
          const xRatio = (a + b) / Math.max(0.2, c);
          const lenBD = Math.sqrt(Math.max(0.01, a * b - (c * a / (a + b)) * (c * b / (a + b))));
          const xVal = (lenBD * xRatio) / (1 + xRatio), yVal = lenBD / (1 + xRatio);
          addLbl([I[0] - 0.28, I[1] + 0.18, 0.04], 'I', CSS.rose);
          drawVarLabel(midOff(A, B, 0.34, 1), 'a', a, CSS.blue);
          drawVarLabel(midOff(B, C, 0.34, 1), 'b', b, CSS.cyan);
          drawVarLabel(midOff(A, C, 0.36, -1), 'c', c, CSS.emerald);
          drawVarLabel(midOff(B, I, 0.28, 1), 'x', xVal, CSS.rose);
          drawVarLabel(midOff(I, D, 0.28, 1), 'y', yVal, CSS.amber);
          return true;
        }

        case 'ma_menelao': {
          const { A, B, C, a, b, c } = solveTri2D(pval('a', 6), pval('b', 7), pval('c', 5), 3.6);
          const D = lerp2(B, A, 0.42);
          const E = lerp2(B, C, 0.65);
          const denom = (D[0] - E[0]) * (A[1] - C[1]) - (D[1] - E[1]) * (A[0] - C[0]);
          let F = [C[0] + 1.5, C[1], 0];
          if (Math.abs(denom) > 1e-4) {
            const t = ((D[0] - A[0]) * (A[1] - C[1]) - (D[1] - A[1]) * (A[0] - C[0])) / denom;
            F = [D[0] + t * (E[0] - D[0]), D[1] + t * (E[1] - D[1]), 0];
          }
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.15, 0.034);
          addSeg(C, F, COL.muted, 0.022, true);
          const uDF = u2(D, F);
          addSeg([D[0] - uDF[0] * 0.5, D[1] - uDF[1] * 0.5, 0], [F[0] + uDF[0] * 0.4, F[1] + uDF[1] * 0.4, 0], COL.rose, 0.038);
          [D, E, F].forEach((pt) => addDot(pt, COL.rose, 0.082));
          const aV = b * 0.42, bV = b * 0.58, cV = a * 0.65, dV = a * 0.35;
          const eV = (bV * dV * c) / Math.max(0.1, aV * cV - bV * dV);
          const fV = c + eV;
          drawVarLabel(midOff(B, D, 0.32, 1), 'a', aV, CSS.blue);
          drawVarLabel(midOff(D, A, 0.32, 1), 'b', bV, CSS.cyan);
          drawVarLabel(midOff(B, E, 0.32, 1), 'c', cV, CSS.emerald);
          drawVarLabel(midOff(E, C, 0.32, 1), 'd', dV, CSS.amber);
          addQuote(C, F, -0.42, lblVal('e', eV), COL.rose, CSS.rose);
          addQuote(A, F, -0.92, lblVal('f', fV), COL.violet, CSS.violet);
          return true;
        }

        case 'ma_ceva': {
          const { A, B, C, a, b, c } = solveTri2D(pval('a', 6), pval('b', 7), pval('c', 5));
          const D = lerp2(B, C, 0.42);
          const E = lerp2(C, A, 0.52);
          const denom = (A[0] - D[0]) * (B[1] - E[1]) - (A[1] - D[1]) * (B[0] - E[0]);
          const tA = Math.abs(denom) > 1e-4 ? ((A[0] - B[0]) * (B[1] - E[1]) - (A[1] - B[1]) * (B[0] - E[0])) / denom : 0.5;
          const P = lerp2(A, D, clamp(tA, 0.2, 0.8));
          const denomCF = (C[0] - P[0]) * (A[1] - B[1]) - (C[1] - P[1]) * (A[0] - B[0]);
          const tC = Math.abs(denomCF) > 1e-4 ? ((C[0] - A[0]) * (A[1] - B[1]) - (C[1] - A[1]) * (A[0] - B[0])) / denomCF : 1.5;
          const F = [C[0] + tC * (P[0] - C[0]), C[1] + tC * (P[1] - C[1]), 0];
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.15, 0.034);
          addSeg(A, D, COL.amber, 0.03);
          addSeg(B, E, COL.emerald, 0.03);
          addSeg(C, F, COL.rose, 0.03);
          addDot(P, COL.rose, 0.09);
          [D, E, F].forEach((pt) => addDot(pt, COL.amber, 0.07));
          addLbl([P[0] + 0.18, P[1] + 0.22, 0.04], 'P', CSS.rose);
          const aV = b * 0.5, bV = b * 0.5, cV = a * 0.42, dV = a * 0.58, eV = c * 0.52, fV = c * 0.48;
          drawVarLabel(midOff(A, F, 0.3, 1), 'a', aV, CSS.blue);
          drawVarLabel(midOff(F, B, 0.3, 1), 'b', bV, CSS.cyan);
          drawVarLabel(midOff(B, D, 0.3, 1), 'c', cV, CSS.emerald);
          drawVarLabel(midOff(D, C, 0.3, 1), 'd', dV, CSS.amber);
          drawVarLabel(midOff(C, E, 0.32, 1), 'e', eV, CSS.rose);
          drawVarLabel(midOff(E, A, 0.32, 1), 'f', fV, CSS.violet);
          return true;
        }

        case 'ma_criterios_semejanza': {
          const a = pval('a', 6), b = pval('b', 4.5), c = pval('c', 5.5), k = clamp(pval('k', 1.5), 1.15, 2.2);
          const t1 = solveTri2D(a, b, c, 2.2);
          const shift1 = -1.75;
          const A = [t1.A[0] + shift1, t1.A[1] - 0.1, 0];
          const B = [t1.B[0] + shift1, t1.B[1] - 0.1, 0];
          const C = [t1.C[0] + shift1, t1.C[1] - 0.1, 0];
          const sc2 = Math.min(k, 1.55);
          const shift2 = 1.65;
          const A2 = [t1.A[0] * sc2 + shift2, t1.A[1] * sc2 - 0.1, 0];
          const B2 = [t1.B[0] * sc2 + shift2, t1.B[1] * sc2 - 0.1, 0];
          const C2 = [t1.C[0] * sc2 + shift2, t1.C[1] * sc2 - 0.1, 0];
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.18, 0.032);
          addPoly([A2, B2, C2], COL.cyan, COL.cyan, 0.16, 0.032);
          const dA = angDeg2(A, C, B), dB = angDeg2(B, A, C), dC = angDeg2(C, B, A);
          addAng(A, [C[0] - A[0], C[1] - A[1], 0], [B[0] - A[0], B[1] - A[1], 0], dA, { symbolicText: 'α', radius: 0.42, color: COL.amber, colorCss: CSS.amber });
          addAng(C, [B[0] - C[0], B[1] - C[1], 0], [A[0] - C[0], A[1] - C[1], 0], dC, { symbolicText: 'β', radius: 0.42, color: COL.emerald, colorCss: CSS.emerald });
          addAng(B, [A[0] - B[0], A[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], dB, { symbolicText: 'θ', radius: 0.42, color: COL.rose, colorCss: CSS.rose });
          addAng(A2, [C2[0] - A2[0], C2[1] - A2[1], 0], [B2[0] - A2[0], B2[1] - A2[1], 0], dA, { symbolicText: "α'", radius: 0.52, color: COL.amber, colorCss: CSS.amber });
          addAng(C2, [B2[0] - C2[0], B2[1] - C2[1], 0], [A2[0] - C2[0], A2[1] - C2[1], 0], dC, { symbolicText: "β'", radius: 0.52, color: COL.emerald, colorCss: CSS.emerald });
          addAng(B2, [A2[0] - B2[0], A2[1] - B2[1], 0], [C2[0] - B2[0], C2[1] - B2[1], 0], dB, { symbolicText: "θ'", radius: 0.52, color: COL.rose, colorCss: CSS.rose });
          drawVarLabel(midOff(B, C, 0.28, 1), 'a', t1.a, CSS.blue);
          drawVarLabel(midOff(A, B, 0.28, 1), 'b', t1.b, CSS.blue);
          drawVarLabel(midOff(A, C, 0.3, -1), 'c', t1.c, CSS.blue);
          drawVarLabel(midOff(B2, C2, 0.32, 1), "a'", t1.a * k, CSS.cyan);
          drawVarLabel(midOff(A2, B2, 0.32, 1), "b'", t1.b * k, CSS.cyan);
          drawVarLabel(midOff(A2, C2, 0.34, -1), "c'", t1.c * k, CSS.cyan);
          addLbl([0, 2.2, 0.04], sym ? 'k' : `k=${fmtExact(k)}`, CSS.violet);
          return true;
        }

        case 'ma_antiparalelas': {
          const { A, B, C, a, b, c } = solveTri2D(pval('a', 7), pval('b', 6), pval('c', 8));
          const Btop = [0, 1.9, 0], Aleft = [-2.4, -1.2, 0], Cright = [2.4, -1.2, 0];
          const D = lerp2(Btop, Aleft, 0.45);
          const E = Cright;
          addPoly([Btop, Aleft, Cright], COL.blue, COL.blueEdge, 0.14, 0.034);
          addSeg(D, E, COL.rose, 0.04);
          addDot(D, COL.rose, 0.082);
          const dAng = angDeg2(D, Btop, E);
          const cAng = angDeg2(Cright, Btop, Aleft);
          addAng(D, [Btop[0] - D[0], Btop[1] - D[1], 0], [E[0] - D[0], E[1] - D[1], 0], dAng, { symbolicText: 'θ', radius: 0.45, color: COL.amber, colorCss: CSS.amber });
          addAng(Cright, [Btop[0] - Cright[0], Btop[1] - Cright[1], 0], [Aleft[0] - Cright[0], Aleft[1] - Cright[1], 0], cAng, { symbolicText: 'θ', radius: 0.5, color: COL.amber, colorCss: CSS.amber });
          addLbl([Btop[0], Btop[1] + 0.28, 0.04], 'A', CSS.blue);
          addLbl([Aleft[0] - 0.28, Aleft[1] - 0.18, 0.04], 'B', CSS.blue);
          addLbl([Cright[0] + 0.28, Cright[1] - 0.18, 0.04], 'C', CSS.blue);
          addLbl([D[0] - 0.3, D[1] + 0.08, 0.04], 'D', CSS.rose);
          addLbl([E[0] + 0.28, E[1] + 0.2, 0.04], 'E', CSS.rose);
          const mVal = c * 0.45, nVal = c, xVal = Math.sqrt(mVal * nVal);
          drawVarLabel(midOff(Btop, D, 0.34, -1), 'm', mVal, CSS.emerald);
          drawVarLabel(midOff(Btop, Cright, 0.34, 1), 'x', xVal, CSS.rose);
          drawVarLabel(midOff(Btop, Aleft, 0.68, -1), 'n', nVal, CSS.cyan);
          return true;
        }

        case 'ma_cateto':
        case 'ma_altura_rect':
        case 'ma_producto_catetos':
        case 'ma_inversas_cuadrados': {
          const a = pval('a', 6), b = pval('b', 8);
          const c = Math.hypot(a, b);
          const m = (a * a) / Math.max(0.2, c), n = (b * b) / Math.max(0.2, c);
          const h = (a * b) / Math.max(0.2, c);
          const sc = 5.0 / Math.max(c, 1e-3);
          const A = [-c * sc * 0.5, -1.0, 0], C = [c * sc * 0.5, -1.0, 0];
          const H = [-c * sc * 0.5 + m * sc, -1.0, 0];
          const B = [H[0], -1.0 + h * sc, 0];
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.14, 0.032);
          addRightSq(B, A, C, 0.24, COL.emerald);
          addRightSq(H, B, C, 0.22, COL.emerald);
          const isH = gk === 'ma_altura_rect';
          const isInv = gk === 'ma_inversas_cuadrados';
          const isProd = gk === 'ma_producto_catetos';
          addSeg(B, H, isH || isInv || isProd ? COL.rose : COL.muted, isH ? 0.045 : 0.03, !isH && !isInv && !isProd);
          if (gk === 'ma_cateto' || isH) {
            addSeg(A, H, COL.amber, 0.044);
            addSeg(H, C, COL.cyan, 0.044);
            addDot(H, COL.rose, 0.08);
            drawVarLabel(midOff(A, H, 0.32, -1), 'm', m, CSS.amber);
            drawVarLabel(midOff(H, C, 0.32, -1), 'n', n, CSS.cyan);
          }
          if (gk === 'ma_cateto' || isProd || isInv) {
            addSeg(A, B, COL.blueEdge, 0.042);
            addSeg(B, C, COL.emerald, 0.042);
            drawVarLabel(midOff(A, B, 0.34, 1), 'a', a, CSS.blue);
            drawVarLabel(midOff(B, C, 0.34, 1), 'b', b, CSS.emerald);
          }
          if (isH || isProd || isInv) {
            drawVarLabel(midOff(B, H, 0.3, 1), 'h', h, CSS.rose);
          }
          if (gk === 'ma_cateto' || isProd) {
            addQuote(A, C, -0.78, lblVal('c', c), COL.muted, CSS.violet);
          }
          return true;
        }

        case 'ma_pitagoras': {
          const a = pval('a', 6), b = pval('b', 8);
          const c = Math.hypot(a, b);
          const sc = 4.2 / Math.max(a, b, 1e-3);
          const C = [-b * sc * 0.5, -1.2, 0];
          const A = [-b * sc * 0.5, -1.2 + a * sc, 0];
          const B = [b * sc * 0.5, -1.2, 0];
          addPoly([C, A, B], COL.blue, COL.blueEdge, 0.18, 0.036);
          addRightSq(C, A, B, 0.26, COL.emerald);
          addSeg(C, A, COL.amber, 0.04);
          addSeg(C, B, COL.cyan, 0.04);
          addSeg(A, B, COL.rose, 0.044);
          drawVarLabel(midOff(C, A, 0.36, 1), 'a', a, CSS.amber);
          drawVarLabel(midOff(C, B, 0.34, -1), 'b', b, CSS.cyan);
          drawVarLabel(midOff(A, B, 0.36, 1), 'c', c, CSS.rose);
          return true;
        }

        case 'ma_euclides_acutangulo': {
          let a = pval('a', 5), b = pval('b', 6), c = pval('c', 7);
          if (a * a >= b * b + c * c) a = Math.sqrt(Math.max(1, b * b + c * c - 2 * c * 1.5));
          const { A, B, C, a: aa, b: bb, c: cc, sc } = solveTri2D(a, b, c);
          const m = clamp((bb * bb + cc * cc - aa * aa) / (2 * cc), 0.2, cc - 0.2);
          const H = [A[0] + m * sc, A[1], 0];
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.15, 0.034);
          addSeg(B, H, COL.muted, 0.024, true);
          addSeg(A, H, COL.amber, 0.044);
          addDot(H, COL.amber, 0.075);
          addRightSq(H, B, C, 0.22, COL.emerald);
          const degA = angDeg2(A, C, B);
          addAng(A, [C[0] - A[0], C[1] - A[1], 0], [B[0] - A[0], B[1] - A[1], 0], degA, { symbolicText: 'α', radius: 0.52, color: COL.rose, colorCss: CSS.rose });
          drawVarLabel(midOff(B, C, 0.34, 1), 'a', aa, CSS.blue);
          drawVarLabel(midOff(A, B, 0.34, 1), 'b', bb, CSS.cyan);
          drawVarLabel(midOff(A, H, 0.3, -1), 'm', m, CSS.amber);
          addQuote(A, C, -0.78, lblVal('c', cc), COL.muted, CSS.emerald);
          return true;
        }

        case 'ma_euclides_obtusangulo': {
          let a = pval('a', 8), b = pval('b', 5), c = pval('c', 4);
          if (a * a <= b * b + c * c) a = Math.sqrt(b * b + c * c + 2 * c * 1.6);
          const { A, B, C, a: aa, b: bb, c: cc, sc } = solveTri2D(a, b, c, 4.6);
          const m = Math.max(0.25, (aa * aa - bb * bb - cc * cc) / (2 * cc));
          const H = [B[0], A[1], 0];
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.15, 0.034);
          addSeg(H, A, COL.amber, 0.034, true);
          addSeg(B, H, COL.muted, 0.024, true);
          addDot(H, COL.amber, 0.075);
          addRightSq(H, B, A, 0.22, COL.emerald);
          const degA = angDeg2(A, C, B);
          addAng(A, [C[0] - A[0], C[1] - A[1], 0], [B[0] - A[0], B[1] - A[1], 0], degA, { symbolicText: 'α', radius: 0.45, color: COL.rose, colorCss: CSS.rose });
          drawVarLabel(midOff(B, C, 0.34, 1), 'a', aa, CSS.rose);
          drawVarLabel(midOff(A, B, 0.34, 1), 'b', bb, CSS.cyan);
          drawVarLabel(midOff(H, A, 0.32, -1), 'm', m, CSS.amber);
          drawVarLabel(midOff(A, C, 0.32, -1), 'c', cc, CSS.emerald);
          return true;
        }

        case 'ma_heron_altura': {
          const { A, B, C, a, b, c } = solveTri2D(pval('a', 5), pval('b', 6), pval('c', 7));
          const s = (a + b + c) * 0.5;
          const hc = (2 / c) * Math.sqrt(Math.max(1e-4, s * (s - a) * (s - b) * (s - c)));
          const H = [B[0], A[1], 0];
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.15, 0.034);
          addSeg(B, H, COL.rose, 0.04);
          addDot(H, COL.rose, 0.075);
          addRightSq(H, B, C, 0.22, COL.emerald);
          drawVarLabel(midOff(B, C, 0.34, 1), 'a', a, CSS.blue);
          drawVarLabel(midOff(A, B, 0.34, 1), 'b', b, CSS.cyan);
          drawVarLabel(midOff(A, C, 0.34, -1), 'c', c, CSS.emerald);
          drawVarLabel(midOff(B, H, 0.34, 1), 'h_c', hc, CSS.rose);
          return true;
        }

        case 'ma_teorema_mediana': {
          const { A, B, C, a, b, c } = solveTri2D(pval('a', 5), pval('b', 7), pval('c', 6));
          const M = lerp2(A, C, 0.5);
          const mc = Math.sqrt(Math.max(0.05, (a * a + b * b - c * c * 0.5) * 0.5));
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.15, 0.034);
          addSeg(B, M, COL.rose, 0.04);
          addDot(M, COL.rose, 0.08);
          drawEqualTick(A, M, 1, COL.emerald, 0.2);
          drawEqualTick(M, C, 1, COL.emerald, 0.2);
          drawVarLabel(midOff(A, B, 0.34, 1), 'a', a, CSS.blue);
          drawVarLabel(midOff(B, C, 0.34, 1), 'b', b, CSS.cyan);
          drawVarLabel(midOff(B, M, 0.3, 1), 'm_c', mc, CSS.rose);
          addQuote(A, C, -0.58, lblVal('c', c), COL.muted, CSS.emerald);
          return true;
        }

        case 'ma_stewart': {
          const { A, B, C, a, b, c } = solveTri2D(pval('a', 6), pval('b', 7), pval('c', 5));
          const t = 0.4;
          const D = lerp2(A, C, t);
          const m = c * t, n = c * (1 - t);
          const xVal = Math.sqrt(Math.max(0.05, (b * b * n + a * a * m - c * m * n) / c));
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.15, 0.034);
          addSeg(B, D, COL.rose, 0.04);
          addDot(D, COL.rose, 0.08);
          drawVarLabel(midOff(A, B, 0.34, 1), 'a', a, CSS.blue);
          drawVarLabel(midOff(B, C, 0.34, 1), 'b', b, CSS.cyan);
          drawVarLabel(midOff(B, D, 0.28, 1), 'x', xVal, CSS.rose);
          drawVarLabel(midOff(A, D, 0.3, -1), 'm', m, CSS.amber);
          drawVarLabel(midOff(D, C, 0.3, -1), 'n', n, CSS.emerald);
          addQuote(A, C, -0.78, lblVal('c', c), COL.muted, CSS.violet);
          return true;
        }

        case 'ma_calculo_bisectriz_int': {
          const { A, B, C, a, b, c } = solveTri2D(pval('b', 8), pval('a', 6), pval('c', 7));
          const tD = b / Math.max(0.2, b + a);
          const D = lerp2(A, C, tD);
          const m = c * tD, n = c * (1 - tD);
          const xVal = Math.sqrt(Math.max(0.05, b * a - m * n));
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.15, 0.034);
          addSeg(B, D, COL.rose, 0.042);
          addDot(D, COL.rose, 0.08);
          const halfB = angDeg2(B, A, C) * 0.5;
          addAng(B, [A[0] - B[0], A[1] - B[1], 0], [D[0] - B[0], D[1] - B[1], 0], halfB, { symbolicText: 'α', radius: 0.48, color: COL.amber, colorCss: CSS.amber });
          addAng(B, [D[0] - B[0], D[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], halfB, { symbolicText: 'α', radius: 0.6, color: COL.amber, colorCss: CSS.amber });
          drawVarLabel(midOff(A, B, 0.34, 1), 'a', b, CSS.blue);
          drawVarLabel(midOff(B, C, 0.34, 1), 'b', a, CSS.cyan);
          drawVarLabel(midOff(B, D, 0.28, 1), 'x', xVal, CSS.rose);
          drawVarLabel(midOff(A, D, 0.3, -1), 'm', m, CSS.amber);
          drawVarLabel(midOff(D, C, 0.3, -1), 'n', n, CSS.emerald);
          return true;
        }

        case 'ma_calculo_bisectriz_ext': {
          let a = pval('a', 6), b = pval('b', 4), c = pval('c', 5);
          if (Math.abs(a - b) < 0.7) a = b + 1.8;
          if (a < b) { const tmp = a; a = b; b = tmp; }
          const { A, B, C } = solveTri2D(b, a, c, 3.3);
          const mVal = (a * c) / Math.max(0.2, a - b);
          const nVal = (b * c) / Math.max(0.2, a - b);
          const xeVal = Math.sqrt(Math.max(0.05, mVal * nVal - a * b));
          const uAC = u2(A, C);
          const lenAC = Math.hypot(C[0] - A[0], C[1] - A[1]);
          const E = [C[0] + uAC[0] * lenAC * Math.min(nVal / Math.max(0.2, c), 1.3), C[1], 0];
          const uAB = u2(A, B);
          const Bext = [B[0] + uAB[0] * 1.1, B[1] + uAB[1] * 1.1, 0];
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.15, 0.034);
          addSeg(C, E, COL.muted, 0.022, true);
          addSeg(B, Bext, COL.muted, 0.022, true);
          addSeg(B, E, COL.rose, 0.042);
          addDot(E, COL.rose, 0.082);
          const extDeg = angDeg2(B, Bext, C) * 0.5;
          addAng(B, [Bext[0] - B[0], Bext[1] - B[1], 0], [E[0] - B[0], E[1] - B[1], 0], extDeg, { symbolicText: 'θ', radius: 0.45, color: COL.amber, colorCss: CSS.amber });
          addAng(B, [E[0] - B[0], E[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], extDeg, { symbolicText: 'θ', radius: 0.57, color: COL.amber, colorCss: CSS.amber });
          drawVarLabel(midOff(A, B, 0.34, 1), 'a', a, CSS.blue);
          drawVarLabel(midOff(B, C, 0.3, -1), 'b', b, CSS.cyan);
          drawVarLabel(midOff(B, E, 0.34, 1), 'x_e', xeVal, CSS.rose);
          addQuote(C, E, -0.45, lblVal('n', nVal), COL.emerald, CSS.emerald);
          addQuote(A, E, -0.95, lblVal('m', mVal), COL.amber, CSS.amber);
          return true;
        }

        case 'ma_cuerdas': {
          const R = 2.15;
          const a = pval('a', 3), b = pval('b', 6), c = pval('c', 4.5);
          const d = (a * b) / Math.max(0.2, c);
          addCircle2D(0, 0.4, R, COL.blue, COL.blueEdge, 0.1, 0.032);
          const cy = 0.4;
          const A = [Math.cos(2.6) * R, cy + Math.sin(2.6) * R, 0];
          const B = [Math.cos(-0.45) * R, cy + Math.sin(-0.45) * R, 0];
          const C = [Math.cos(0.95) * R, cy + Math.sin(0.95) * R, 0];
          const D = [Math.cos(-2.15) * R, cy + Math.sin(-2.15) * R, 0];
          const denom = (A[0] - B[0]) * (C[1] - D[1]) - (A[1] - B[1]) * (C[0] - D[0]);
          const tP = Math.abs(denom) > 1e-4 ? ((A[0] - C[0]) * (C[1] - D[1]) - (A[1] - C[1]) * (C[0] - D[0])) / denom : 0.45;
          const P = lerp2(A, B, clamp(tP, 0.2, 0.8));
          addSeg(A, P, COL.amber, 0.038);
          addSeg(P, B, COL.cyan, 0.038);
          addSeg(C, P, COL.emerald, 0.038);
          addSeg(P, D, COL.rose, 0.038);
          [A, B, C, D].forEach((pt) => addDot(pt, COL.blueEdge, 0.072));
          addDot(P, COL.rose, 0.09);
          drawVarLabel(midOff(A, P, 0.3, 1), 'a', a, CSS.amber);
          drawVarLabel(midOff(P, B, 0.3, 1), 'b', b, CSS.cyan);
          drawVarLabel(midOff(C, P, 0.3, -1), 'c', c, CSS.emerald);
          drawVarLabel(midOff(P, D, 0.3, -1), 'd', d, CSS.rose);
          return true;
        }

        case 'ma_secantes': {
          const R = 1.65, cx = 1.0, cy = 0.4;
          const a = pval('a', 9), b = pval('b', 4), c = pval('c', 8);
          const d = (a * b) / Math.max(0.2, c);
          addCircle2D(cx, cy, R, COL.blue, COL.blueEdge, 0.1, 0.032);
          const P = [-2.5, cy, 0];
          const rayHits = (angRad) => {
            const dx = Math.cos(angRad), dy = Math.sin(angRad);
            const fx = P[0] - cx, fy = P[1] - cy;
            const B2 = 2 * (fx * dx + fy * dy);
            const C2 = fx * fx + fy * fy - R * R;
            const disc = Math.max(0.01, B2 * B2 - 4 * C2);
            const t1 = (-B2 - Math.sqrt(disc)) * 0.5, t2 = (-B2 + Math.sqrt(disc)) * 0.5;
            return [[P[0] + dx * t1, P[1] + dy * t1, 0], [P[0] + dx * t2, P[1] + dy * t2, 0]];
          };
          const [A1, B1] = rayHits(0.26);
          const [A2, B2] = rayHits(-0.28);
          addSeg(P, B1, COL.amber, 0.036);
          addSeg(P, B2, COL.cyan, 0.036);
          [P, A1, B1, A2, B2].forEach((pt) => addDot(pt, COL.rose, 0.078));
          drawVarLabel(midOff(P, A1, 0.28, 1), 'b', b, CSS.amber);
          drawVarLabel(midOff(P, B1, 0.62, 1), 'a', a, CSS.rose);
          drawVarLabel(midOff(P, A2, 0.28, -1), 'd', d, CSS.cyan);
          drawVarLabel(midOff(P, B2, 0.62, -1), 'c', c, CSS.emerald);
          return true;
        }

        case 'ma_tangente': {
          const R = 1.65, cx = 1.0, cy = 0.2;
          const a = pval('a', 9), b = pval('b', 4);
          const tVal = Math.sqrt(Math.max(0.1, a * b));
          addCircle2D(cx, cy, R, COL.blue, COL.blueEdge, 0.1, 0.032);
          const P = [-2.4, cy - 0.55, 0];
          const dx = cx - P[0], dy = cy - P[1];
          const distPO = Math.hypot(dx, dy);
          const alpha = Math.acos(clamp(R / distPO, -0.99, 0.99));
          const baseAng = Math.atan2(P[1] - cy, P[0] - cx);
          const T = [cx + R * Math.cos(baseAng - alpha), cy + R * Math.sin(baseAng - alpha), 0];
          const O = [cx, cy, 0];
          const secAng = Math.atan2(dy, dx) - 0.15;
          const ux = Math.cos(secAng), uy = Math.sin(secAng);
          const fx = P[0] - cx, fy = P[1] - cy;
          const B2 = 2 * (fx * ux + fy * uy), C2 = fx * fx + fy * fy - R * R;
          const disc = Math.max(0.01, B2 * B2 - 4 * C2);
          const s1 = (-B2 - Math.sqrt(disc)) * 0.5, s2 = (-B2 + Math.sqrt(disc)) * 0.5;
          const A1 = [P[0] + ux * s1, P[1] + uy * s1, 0];
          const B1 = [P[0] + ux * s2, P[1] + uy * s2, 0];
          addSeg(P, T, COL.rose, 0.042);
          addSeg(O, T, COL.muted, 0.024, true);
          addRightSq(T, O, P, 0.22, COL.emerald);
          addSeg(P, B1, COL.cyan, 0.036);
          [P, T, A1, B1].forEach((pt) => addDot(pt, COL.amber, 0.08));
          addDot(O, COL.emerald, 0.07);
          addLbl([O[0] + 0.18, O[1] - 0.2, 0.04], 'O', CSS.emerald);
          addLbl([T[0] - 0.05, T[1] + 0.28, 0.04], 'T', CSS.rose);
          drawVarLabel(midOff(P, T, 0.34, 1), 't', tVal, CSS.rose);
          drawVarLabel(midOff(P, A1, 0.3, -1), 'b', b, CSS.cyan);
          drawVarLabel(midOff(P, B1, 0.65, -1), 'a', a, CSS.amber);
          return true;
        }

        case 'ma_ptolomeo':
        case 'ma_viette': {
          const a = pval('a', 4), b = pval('b', 5), c = pval('c', 6), d = pval('d', 5);
          const R = 2.05, cy = 0.35;
          addCircle2D(0, cy, R, COL.blue, COL.blueEdge, 0.09, 0.028);
          const A = [Math.cos(2.35) * R, cy + Math.sin(2.35) * R, 0];
          const B = [Math.cos(0.75) * R, cy + Math.sin(0.75) * R, 0];
          const C = [Math.cos(-0.62) * R, cy + Math.sin(-0.62) * R, 0];
          const D = [Math.cos(-2.22) * R, cy + Math.sin(-2.22) * R, 0];
          addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.14, 0.034);
          addSeg(A, C, COL.rose, 0.038);
          addSeg(B, D, COL.amber, 0.038);
          const xyProd = a * c + b * d;
          const xyRatio = (a * d + b * c) / Math.max(0.2, a * b + c * d);
          const xVal = Math.sqrt(Math.max(0.1, xyProd * xyRatio));
          const yVal = xyProd / Math.max(0.1, xVal);
          drawVarLabel(midOff(A, B, 0.34, 1), 'a', a, CSS.blue);
          drawVarLabel(midOff(B, C, 0.34, 1), 'b', b, CSS.cyan);
          drawVarLabel(midOff(C, D, 0.34, 1), 'c', c, CSS.emerald);
          drawVarLabel(midOff(D, A, 0.34, 1), 'd', d, CSS.violet);
          drawVarLabel(lerp2(A, C, 0.34).map((v, i) => (i === 1 ? v + 0.2 : v)), 'x', xVal, CSS.rose);
          drawVarLabel(lerp2(B, D, 0.66).map((v, i) => (i === 1 ? v + 0.2 : v)), 'y', yVal, CSS.amber);
          return true;
        }

        // ==================== 9. ÁREAS DE REGIONES PLANAS ====================
        case 'ma_area_base_altura':
        case 'ma_area_trigonometrica':
        case 'ma_area_heron':
        case 'ma_area_inradio':
        case 'ma_area_circunradio':
        case 'ma_area_exradio':
        case 'ma_rel_areas_ceviana':
        case 'ma_rel_areas_mediana':
        case 'ma_rel_areas_baricentro':
        case 'ma_rel_areas_semejantes':
        case 'ma_area_paralelogramo':
        case 'ma_area_trapecio':
        case 'ma_area_rombo':
        case 'ma_area_cuadrilatero_diagonales':
        case 'ma_brahmagupta':
        case 'ma_area_circulo':
        case 'ma_area_sector_circular':
        case 'ma_area_segmento_circular':
        case 'ma_area_corona_circular':
        case 'ma_area_trapecio_circular':
        case 'ma_lunulas_hipocrates': {
          const addFillPoly = (pts, color, opacity = 0.24, zOff = 0.005) => {
            if (!pts || pts.length < 3) return;
            const tris = [];
            for (let i = 1; i < pts.length - 1; i++) tris.push([0, i, i + 1]);
            const mesh = new THREE.Mesh(
              buildIndexedGeometry(THREE, pts, tris),
              new THREE.MeshBasicMaterial({
                color,
                transparent: true,
                opacity,
                side: THREE.DoubleSide,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -1,
                polygonOffsetUnits: -1,
              })
            );
            mesh.position.z = zOff;
            mesh.renderOrder = 2;
            mesh.userData.hideOnCleanCapture = true;
            g.add(mesh);
          };
          const addShapeFill = (shape, color, opacity = 0.28, zOff = 0.006) => {
            const geo = new THREE.ShapeGeometry(shape, 48);
            const mat = new THREE.MeshBasicMaterial({
              color,
              transparent: true,
              opacity,
              side: THREE.DoubleSide,
              depthWrite: false,
              polygonOffset: true,
              polygonOffsetFactor: -1,
              polygonOffsetUnits: -1,
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.z = zOff;
            mesh.renderOrder = 3;
            mesh.userData.hideOnCleanCapture = true;
            g.add(mesh);
          };
          const addRingFill = (rIn, rOut, color, opacity = 0.28, startA = 0, sweep = PI * 2, zOff = 0.005) => {
            const geo = new THREE.RingGeometry(Math.max(0.01, rIn), Math.max(rIn + 0.02, rOut), 64, 1, startA, sweep);
            const mat = new THREE.MeshBasicMaterial({
              color,
              transparent: true,
              opacity,
              side: THREE.DoubleSide,
              depthWrite: false,
              polygonOffset: true,
              polygonOffsetFactor: -1,
              polygonOffsetUnits: -1,
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.z = zOff;
            mesh.renderOrder = 3;
            mesh.userData.hideOnCleanCapture = true;
            g.add(mesh);
          };
          const centroid = (pts) => [
            pts.reduce((s, q) => s + q[0], 0) / pts.length,
            pts.reduce((s, q) => s + q[1], 0) / pts.length,
            0.04,
          ];

          if (gk === 'ma_area_base_altura') {
            const b = pval('b', 6), h = pval('h', 4);
            const sc = 4.6 / Math.max(b, h, 1e-3);
            const A = [-b * sc * 0.5, -1.1, 0], C = [b * sc * 0.5, -1.1, 0];
            const B = [-b * sc * 0.14, -1.1 + h * sc, 0];
            const H = [B[0], A[1], 0];
            addFillPoly([A, B, C], COL.blue, 0.25);
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.08, 0.034);
            addSeg(B, H, COL.rose, 0.036, true);
            addDot(H, COL.rose, 0.075);
            addRightSq(H, B, C, 0.22, COL.emerald);
            drawVarLabel(midOff(A, C, 0.34, -1), 'b', b, CSS.blue);
            drawVarLabel(midOff(B, H, 0.32, 1), 'h', h, CSS.rose);
            drawVarLabel([C[0] * 0.38, (A[1] + B[1]) * 0.42, 0.04], 'S', (b * h) * 0.5, CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_area_trigonometrica') {
            const a = pval('a', 6), b = pval('b', 5);
            const deg = clamp(pval('alpha', 50), 18, 145);
            const rad = deg * (PI / 180);
            const sc = 4.4 / Math.max(a, b, 1e-3);
            const A = [-b * sc * 0.5, -1.1, 0], C = [b * sc * 0.5, -1.1, 0];
            const B = [A[0] + a * Math.cos(rad) * sc, A[1] + a * Math.sin(rad) * sc, 0];
            addFillPoly([A, B, C], COL.cyan, 0.24);
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.08, 0.034);
            addAng(A, [C[0] - A[0], C[1] - A[1], 0], [B[0] - A[0], B[1] - A[1], 0], deg, { symbolicText: 'θ', radius: 0.52, color: COL.amber, colorCss: CSS.amber });
            drawVarLabel(midOff(A, B, 0.34, 1), 'a', a, CSS.blue);
            drawVarLabel(midOff(A, C, 0.34, -1), 'b', b, CSS.cyan);
            const sVal = 0.5 * a * b * Math.sin(rad);
            drawVarLabel(centroid([A, B, C]), 'S', sVal, CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_area_heron') {
            const { A, B, C, a, b, c } = solveTri2D(pval('a', 5), pval('b', 6), pval('c', 7));
            const s = (a + b + c) * 0.5;
            const area = Math.sqrt(Math.max(1e-4, s * (s - a) * (s - b) * (s - c)));
            addFillPoly([A, B, C], COL.emerald, 0.24);
            addPoly([A, B, C], COL.emerald, COL.blueEdge, 0.08, 0.034);
            drawVarLabel(midOff(B, C, 0.34, 1), 'a', a, CSS.blue);
            drawVarLabel(midOff(A, B, 0.34, 1), 'b', b, CSS.cyan);
            drawVarLabel(midOff(A, C, 0.34, -1), 'c', c, CSS.emerald);
            drawVarLabel(centroid([A, B, C]), 'S', area, CSS.amber, { unit: ' u²' });
            drawVarLabel([0, A[1] - 0.82, 0.04], 'p', s, CSS.violet);
            return true;
          }

          if (gk === 'ma_area_inradio') {
            const { A, B, C, a, b, c, sc } = solveTri2D(pval('a', 5), pval('b', 6), pval('c', 7));
            const per = a + b + c, s = per * 0.5;
            const area = Math.sqrt(Math.max(1e-4, s * (s - a) * (s - b) * (s - c)));
            const rVal = area / s;
            const I = [(a * A[0] + b * B[0] + c * C[0]) / per, (a * A[1] + b * B[1] + c * C[1]) / per, 0];
            const T = [I[0], A[1], 0];
            addFillPoly([A, B, C], COL.blue, 0.2, 0.004);
            addCircle2D(I[0], I[1], rVal * sc, COL.emerald, COL.emerald, 0.22, 0.028);
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.06, 0.034);
            addSeg(I, T, COL.rose, 0.036);
            addDot(I, COL.rose, 0.08);
            addRightSq(T, I, C, 0.2, COL.emerald);
            drawVarLabel(midOff(B, C, 0.34, 1), 'a', a, CSS.blue);
            drawVarLabel(midOff(A, B, 0.34, 1), 'b', b, CSS.cyan);
            drawVarLabel(midOff(A, C, 0.34, -1), 'c', c, CSS.emerald);
            drawVarLabel(midOff(I, T, 0.28, 1), 'r', rVal, CSS.rose);
            drawVarLabel([I[0] - 0.5, I[1] + 0.55, 0.04], 'S', area, CSS.amber, { unit: ' u²' });
            drawVarLabel([0, A[1] - 0.82, 0.04], 'p', s, CSS.violet);
            return true;
          }

          if (gk === 'ma_area_circunradio') {
            const { A, B, C, a, b, c } = solveTri2D(pval('a', 5), pval('b', 6), pval('c', 7), 3.6);
            const s = (a + b + c) * 0.5;
            const area = Math.sqrt(Math.max(1e-4, s * (s - a) * (s - b) * (s - c)));
            const Rval = (a * b * c) / (4 * area);
            const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
            const ux = ((A[0] ** 2 + A[1] ** 2) * (B[1] - C[1]) + (B[0] ** 2 + B[1] ** 2) * (C[1] - A[1]) + (C[0] ** 2 + C[1] ** 2) * (A[1] - B[1])) / (d || 1);
            const uy = ((A[0] ** 2 + A[1] ** 2) * (C[0] - B[0]) + (B[0] ** 2 + B[1] ** 2) * (A[0] - C[0]) + (C[0] ** 2 + C[1] ** 2) * (B[0] - A[0])) / (d || 1);
            const O = [ux, uy, 0];
            const Rvis = Math.hypot(A[0] - O[0], A[1] - O[1]);
            addCircle2D(O[0], O[1], Rvis, COL.cyan, COL.cyan, 0.1, 0.026);
            addFillPoly([A, B, C], COL.blue, 0.24, 0.005);
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.06, 0.034);
            addSeg(O, B, COL.rose, 0.036);
            addDot(O, COL.amber, 0.08);
            addLbl([O[0] + 0.2, O[1] - 0.18, 0.04], 'O', CSS.amber);
            drawVarLabel(midOff(B, C, 0.34, 1), 'a', a, CSS.blue);
            drawVarLabel(midOff(A, B, 0.34, 1), 'b', b, CSS.cyan);
            drawVarLabel(midOff(A, C, 0.34, -1), 'c', c, CSS.emerald);
            drawVarLabel(midOff(O, B, 0.28, -1), 'R', Rval, CSS.rose);
            drawVarLabel(centroid([A, B, C]), 'S', area, CSS.amber, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_area_exradio') {
            const { A: A0, B: B0, C: C0, a, b, c, sc } = solveTri2D(pval('a', 5), pval('b', 6), pval('c', 7), 2.3);
            const sh = -1.25;
            const A = [A0[0] + sh, A0[1], 0], B = [B0[0] + sh, B0[1], 0], C = [C0[0] + sh, C0[1], 0];
            const s = (a + b + c) * 0.5;
            const area = Math.sqrt(Math.max(1e-4, s * (s - a) * (s - b) * (s - c)));
            const ra = area / Math.max(0.2, s - a);
            const den = Math.max(0.2, b + c - a);
            const Ea = [(-a * A[0] + b * B[0] + c * C[0]) / den, (-a * A[1] + b * B[1] + c * C[1]) / den, 0];
            const Ta = [Ea[0], A[1], 0];
            const uAB = u2(A, B);
            const Bext = [B[0] + uAB[0] * 1.9, B[1] + uAB[1] * 1.9, 0];
            addCircle2D(Ea[0], Ea[1], ra * sc, COL.amber, COL.amber, 0.16, 0.028);
            addFillPoly([A, B, C], COL.blue, 0.25, 0.005);
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.06, 0.034);
            addSeg(C, Ta, COL.muted, 0.022, true);
            addSeg(B, Bext, COL.muted, 0.022, true);
            addSeg(Ea, Ta, COL.rose, 0.036);
            addDot(Ea, COL.rose, 0.08);
            addRightSq(Ta, Ea, A, 0.2, COL.emerald);
            drawVarLabel(midOff(B, C, 0.28, 1), 'a', a, CSS.blue);
            drawVarLabel(midOff(A, B, 0.3, 1), 'b', b, CSS.cyan);
            drawVarLabel(midOff(A, C, 0.3, -1), 'c', c, CSS.emerald);
            drawVarLabel(midOff(Ea, Ta, 0.3, -1), 'r_a', ra, CSS.rose);
            drawVarLabel(centroid([A, B, C]), 'S', area, CSS.amber, { unit: ' u²' });
            drawVarLabel([0, A[1] - 0.82, 0.04], 'p', s, CSS.violet);
            return true;
          }

          if (gk === 'ma_rel_areas_ceviana') {
            const m = pval('m', 3), n = pval('n', 5), h = pval('h', 4);
            const tot = m + n;
            const sc = 4.8 / Math.max(tot, h, 1e-3);
            const A = [-tot * sc * 0.5, -1.1, 0], C = [tot * sc * 0.5, -1.1, 0];
            const D = [A[0] + m * sc, A[1], 0];
            const B = [A[0] + tot * sc * 0.42, -1.1 + h * sc, 0];
            addFillPoly([A, B, D], COL.blue, 0.28, 0.005);
            addFillPoly([D, B, C], COL.emerald, 0.28, 0.005);
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.04, 0.034);
            addSeg(B, D, COL.rose, 0.04);
            addDot(D, COL.rose, 0.08);
            drawVarLabel(midOff(A, D, 0.32, -1), 'm', m, CSS.blue);
            drawVarLabel(midOff(D, C, 0.32, -1), 'n', n, CSS.emerald);
            drawVarLabel(centroid([A, B, D]), 'S₁', (m * h) * 0.5, CSS.blue, { unit: ' u²' });
            drawVarLabel(centroid([D, B, C]), 'S₂', (n * h) * 0.5, CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_rel_areas_mediana') {
            const a = pval('a', 6), h = pval('h', 4);
            const sc = 4.6 / Math.max(a, h, 1e-3);
            const A = [-a * sc * 0.5, -1.1, 0], C = [a * sc * 0.5, -1.1, 0];
            const M = [0, -1.1, 0], B = [-0.4, -1.1 + h * sc, 0];
            addFillPoly([A, B, M], COL.blue, 0.28, 0.005);
            addFillPoly([M, B, C], COL.cyan, 0.28, 0.005);
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.04, 0.034);
            addSeg(B, M, COL.rose, 0.04);
            addDot(M, COL.rose, 0.08);
            drawEqualTick(A, M, 1, COL.emerald, 0.2);
            drawEqualTick(M, C, 1, COL.emerald, 0.2);
            const sTot = (a * h) * 0.5;
            drawVarLabel(centroid([A, B, M]), 'S₁', sTot * 0.5, CSS.blue, { unit: ' u²' });
            drawVarLabel(centroid([M, B, C]), 'S₂', sTot * 0.5, CSS.cyan, { unit: ' u²' });
            drawVarLabel([0, A[1] - 0.65, 0.04], 'S_total', sTot, CSS.amber, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_rel_areas_baricentro') {
            const { A, B, C, a, b, c } = solveTri2D(pval('a', 6), pval('b', 7), pval('c', 5));
            const s = (a + b + c) * 0.5;
            const sTot = Math.sqrt(Math.max(1e-4, s * (s - a) * (s - b) * (s - c)));
            const Mab = lerp2(A, B, 0.5), Mbc = lerp2(B, C, 0.5), Mac = lerp2(A, C, 0.5);
            const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, 0];
            const subCols = [COL.blue, COL.cyan, COL.emerald, COL.amber, COL.violet, COL.rose];
            const sectors = [
              [G, A, Mab], [G, Mab, B], [G, B, Mbc],
              [G, Mbc, C], [G, C, Mac], [G, Mac, A],
            ];
            sectors.forEach((tri, idx) => addFillPoly(tri, subCols[idx], 0.26, 0.005));
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.04, 0.034);
            addSeg(A, Mbc, COL.muted, 0.026);
            addSeg(B, Mac, COL.muted, 0.026);
            addSeg(C, Mab, COL.muted, 0.026);
            addDot(G, COL.rose, 0.09);
            drawEqualTick(A, Mab, 1, COL.emerald, 0.16);
            drawEqualTick(Mab, B, 1, COL.emerald, 0.16);
            drawEqualTick(B, Mbc, 2, COL.cyan, 0.16);
            drawEqualTick(Mbc, C, 2, COL.cyan, 0.16);
            drawEqualTick(A, Mac, 3, COL.amber, 0.16);
            drawEqualTick(Mac, C, 3, COL.amber, 0.16);
            addLbl([G[0] + 0.18, G[1] + 0.2, 0.04], 'G', CSS.rose);
            drawVarLabel(centroid([G, A, Mac]), 'S_sexto', sTot / 6, CSS.violet);
            drawVarLabel([0, A[1] - 0.65, 0.04], 'S_total', sTot, CSS.amber, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_rel_areas_semejantes') {
            const a = pval('a', 4), b = pval('b', 6), k = clamp(pval('k', 1.5), 1.15, 2.1);
            const t1 = solveTri2D(a, b, (a + b) * 0.72, 2.0);
            const sh1 = -1.85, sh2 = 1.65, sc2 = Math.min(k, 1.55);
            const A = [t1.A[0] + sh1, t1.A[1], 0], B = [t1.B[0] + sh1, t1.B[1], 0], C = [t1.C[0] + sh1, t1.C[1], 0];
            const A2 = [t1.A[0] * sc2 + sh2, t1.A[1] * sc2, 0], B2 = [t1.B[0] * sc2 + sh2, t1.B[1] * sc2, 0], C2 = [t1.C[0] * sc2 + sh2, t1.C[1] * sc2, 0];
            const H1 = [B[0], A[1], 0], H2 = [B2[0], A2[1], 0];
            addFillPoly([A, B, C], COL.blue, 0.25, 0.005);
            addFillPoly([A2, B2, C2], COL.emerald, 0.25, 0.005);
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.04, 0.03);
            addPoly([A2, B2, C2], COL.emerald, COL.emerald, 0.04, 0.03);
            addSeg(B, H1, COL.rose, 0.026, true);
            addSeg(B2, H2, COL.rose, 0.026, true);
            addRightSq(H1, B, C, 0.16, COL.emerald);
            addRightSq(H2, B2, C2, 0.2, COL.emerald);
            const s = (t1.a + t1.b + t1.c) * 0.5;
            const s1 = Math.sqrt(Math.max(1e-4, s * (s - t1.a) * (s - t1.b) * (s - t1.c)));
            const h1Val = (2 * s1) / t1.c;
            drawVarLabel(midOff(A, C, 0.3, -1), 'a', t1.c, CSS.blue);
            drawVarLabel(midOff(B, H1, 0.25, 1), 'h₁', h1Val, CSS.rose);
            drawVarLabel(centroid([A, B, C]), 'S₁', s1, CSS.blue, { unit: ' u²' });
            drawVarLabel(midOff(A2, C2, 0.34, -1), "a'", t1.c * k, CSS.emerald);
            drawVarLabel(midOff(B2, H2, 0.28, 1), 'h₂', h1Val * k, CSS.rose);
            drawVarLabel(centroid([A2, B2, C2]), 'S₂', s1 * k * k, CSS.emerald, { unit: ' u²' });
            drawVarLabel([0, 2.25, 0.04], 'k', k, CSS.violet);
            return true;
          }

          if (gk === 'ma_area_paralelogramo') {
            const a = pval('a', 6), b = pval('b', 4);
            const deg = clamp(pval('alpha', 60), 25, 135);
            const rad = deg * (PI / 180);
            const h = a * Math.sin(rad);
            const sc = 4.2 / Math.max(b + a * Math.abs(Math.cos(rad)), h, 1e-3);
            const dx = a * Math.cos(rad) * sc, dy = h * sc, bw = b * sc;
            const A = [-(bw + dx) * 0.5, -1.1, 0], B = [A[0] + bw, -1.1, 0];
            const D = [A[0] + dx, -1.1 + dy, 0], C = [B[0] + dx, -1.1 + dy, 0];
            const H = [D[0], A[1], 0];
            addFillPoly([A, B, C, D], COL.blue, 0.24, 0.005);
            addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.05, 0.034);
            drawParallelMark(A, B, 1, COL.emerald, 0.15, 0.25);
            drawParallelMark(D, C, 1, COL.emerald, 0.15, 0.25);
            addSeg(D, H, COL.rose, 0.034, true);
            addRightSq(H, D, B, 0.2, COL.emerald);
            addAng(A, [B[0] - A[0], 0, 0], [D[0] - A[0], D[1] - A[1], 0], deg, { symbolicText: 'θ', radius: 0.48, color: COL.amber, colorCss: CSS.amber });
            drawVarLabel(midOff(A, D, 0.34, 1), 'a', a, CSS.cyan);
            drawVarLabel(midOff(A, B, 0.34, -1), 'b', b, CSS.blue);
            drawVarLabel(midOff(D, H, 0.3, 1), 'h', h, CSS.rose);
            drawVarLabel(centroid([A, B, C, D]), 'S', b * h, CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_area_trapecio') {
            let B = pval('a', 8), b = pval('b', 4), h = pval('h', 3.5);
            if (B < b) { const tmp = B; B = b; b = tmp; }
            const sc = 4.6 / Math.max(B, h, 1e-3);
            const A = [-B * sc * 0.5, -1.1, 0], D = [B * sc * 0.5, -1.1, 0];
            const C = [b * sc * 0.5 + 0.18, -1.1 + h * sc, 0], Bpt = [-b * sc * 0.5 + 0.18, -1.1 + h * sc, 0];
            const M1 = lerp2(A, Bpt, 0.5), M2 = lerp2(D, C, 0.5);
            const H = [Bpt[0], A[1], 0];
            addFillPoly([A, D, C, Bpt], COL.cyan, 0.24, 0.005);
            addPoly([A, D, C, Bpt], COL.blue, COL.blueEdge, 0.05, 0.034);
            drawParallelMark(A, D, 1, COL.emerald, 0.15, 0.22);
            drawParallelMark(Bpt, C, 1, COL.emerald, 0.15, 0.22);
            addSeg(M1, M2, COL.amber, 0.03, true);
            addSeg(Bpt, H, COL.rose, 0.034, true);
            addRightSq(H, Bpt, D, 0.2, COL.emerald);
            const mVal = (B + b) * 0.5;
            drawVarLabel(midOff(A, D, 0.34, -1), 'B', B, CSS.blue);
            drawVarLabel(midOff(Bpt, C, 0.34, 1), 'b', b, CSS.cyan);
            drawVarLabel([M2[0] + 0.35, M2[1], 0.04], 'm', mVal, CSS.amber);
            drawVarLabel(midOff(Bpt, H, 0.3, -1), 'h', h, CSS.rose);
            drawVarLabel(centroid([A, D, C, Bpt]), 'S', mVal * h, CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_area_rombo') {
            const D = pval('d1', 8), d = pval('d2', 6);
            const sc = 4.6 / Math.max(D, d, 1e-3);
            const cy = 0.25;
            const L = [-D * sc * 0.5, cy, 0], R = [D * sc * 0.5, cy, 0];
            const T = [0, cy + d * sc * 0.5, 0], B = [0, cy - d * sc * 0.5, 0];
            const O = [0, cy, 0];
            addFillPoly([L, B, R, T], COL.violet, 0.24, 0.005);
            addPoly([L, B, R, T], COL.blue, COL.blueEdge, 0.05, 0.034);
            addSeg(L, R, COL.rose, 0.032, true);
            addSeg(T, B, COL.amber, 0.032, true);
            addRightSq(O, T, R, 0.22, COL.emerald);
            [[L, T], [T, R], [R, B], [B, L]].forEach(([p1, p2]) => drawEqualTick(p1, p2, 1, COL.emerald, 0.18));
            drawVarLabel([L[0] * 0.52, cy + 0.22, 0.04], 'D', D, CSS.rose);
            drawVarLabel([0.28, (cy + T[1]) * 0.52, 0.04], 'd', d, CSS.amber);
            drawVarLabel([0, B[1] - 0.48, 0.04], 'S', (D * d) * 0.5, CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_area_cuadrilatero_diagonales') {
            const d1 = pval('d1', 7), d2 = pval('d2', 6);
            const deg = clamp(pval('alpha', 60), 25, 135);
            const rad = deg * (PI / 180);
            const sc = 4.4 / Math.max(d1, d2, 1e-3);
            const cy = 0.25;
            const A = [-d1 * sc * 0.52, cy - 0.35, 0], C = [d1 * sc * 0.48, cy + 0.25, 0];
            const P = lerp2(A, C, 0.46);
            const u1 = u2(A, C);
            const baseA = Math.atan2(u1[1], u1[0]) + rad;
            const u2v = [Math.cos(baseA), Math.sin(baseA)];
            const B = [P[0] + u2v[0] * d2 * sc * 0.54, P[1] + u2v[1] * d2 * sc * 0.54, 0];
            const D = [P[0] - u2v[0] * d2 * sc * 0.46, P[1] - u2v[1] * d2 * sc * 0.46, 0];
            addFillPoly([A, D, C, B], COL.cyan, 0.24, 0.005);
            addPoly([A, D, C, B], COL.blue, COL.blueEdge, 0.05, 0.034);
            addSeg(A, C, COL.rose, 0.036);
            addSeg(B, D, COL.amber, 0.036);
            addDot(P, COL.rose, 0.08);
            addAng(P, [C[0] - P[0], C[1] - P[1], 0], [B[0] - P[0], B[1] - P[1], 0], deg, { symbolicText: 'θ', radius: 0.46, color: COL.emerald, colorCss: CSS.emerald });
            drawVarLabel(midOff(P, C, 0.28, -1), 'd₁', d1, CSS.rose);
            drawVarLabel(midOff(P, B, 0.28, 1), 'd₂', d2, CSS.amber);
            drawVarLabel([0, D[1] - 0.52, 0.04], 'S', 0.5 * d1 * d2 * Math.sin(rad), CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_brahmagupta') {
            const a = pval('a', 4), b = pval('b', 5), c = pval('c', 6), d = pval('d', 5);
            const s = (a + b + c + d) * 0.5;
            const area = Math.sqrt(Math.max(1e-4, (s - a) * (s - b) * (s - c) * (s - d)));
            const R = 2.0, cy = 0.3;
            addCircle2D(0, cy, R, COL.cyan, COL.cyan, 0.1, 0.026);
            const A = [Math.cos(2.35) * R, cy + Math.sin(2.35) * R, 0];
            const B = [Math.cos(0.75) * R, cy + Math.sin(0.75) * R, 0];
            const C = [Math.cos(-0.62) * R, cy + Math.sin(-0.62) * R, 0];
            const D = [Math.cos(-2.22) * R, cy + Math.sin(-2.22) * R, 0];
            addFillPoly([A, B, C, D], COL.blue, 0.24, 0.005);
            addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.05, 0.034);
            drawVarLabel(midOff(A, B, 0.32, 1), 'a', a, CSS.blue);
            drawVarLabel(midOff(B, C, 0.32, 1), 'b', b, CSS.cyan);
            drawVarLabel(midOff(C, D, 0.32, 1), 'c', c, CSS.emerald);
            drawVarLabel(midOff(D, A, 0.32, 1), 'd', d, CSS.violet);
            drawVarLabel([0, cy, 0.04], 'S', area, CSS.amber, { unit: ' u²' });
            drawVarLabel([0, cy - R - 0.45, 0.04], 'p', s, CSS.rose);
            return true;
          }

          if (gk === 'ma_area_circulo') {
            const R = pval('R', 5);
            const Rv = 2.0, cy = 0.25;
            addCircle2D(0, cy, Rv, COL.blue, COL.blueEdge, 0.25, 0.034);
            const O = [0, cy, 0], P = [Rv, cy, 0], L = [-Rv * 0.707, cy - Rv * 0.707, 0], Q = [Rv * 0.707, cy + Rv * 0.707, 0];
            addSeg(O, P, COL.rose, 0.038);
            addSeg(L, Q, COL.muted, 0.024, true);
            addDot(O, COL.amber, 0.08);
            drawVarLabel([Rv * 0.5, cy + 0.24, 0.04], 'R', R, CSS.rose);
            drawVarLabel([-0.55, cy - 0.28, 0.04], 'D', 2 * R, CSS.cyan);
            drawVarLabel([0, cy - Rv - 0.48, 0.04], 'S', PI * R * R, CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_area_sector_circular') {
            const R = pval('R', 5);
            const deg = clamp(pval('alpha', 60), 20, 300);
            const rad = deg * (PI / 180);
            const Rv = 2.05, cy = 0.25;
            addCircle2D(0, cy, Rv, COL.muted, COL.muted, 0.05, 0.02);
            const secMesh = new THREE.Mesh(
              new THREE.CircleGeometry(Rv, 64, 0, rad),
              new THREE.MeshBasicMaterial({
                color: COL.amber, transparent: true, opacity: 0.3,
                side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
              })
            );
            secMesh.position.set(0, cy, 0.005);
            secMesh.renderOrder = 3;
            secMesh.userData.hideOnCleanCapture = true;
            g.add(secMesh);
            addCircle2D(0, cy, Rv, COL.amber, COL.rose, 0, 0.036, 0, rad);
            const O = [0, cy, 0], A = [Rv, cy, 0], B = [Rv * Math.cos(rad), cy + Rv * Math.sin(rad), 0];
            addSeg(O, A, COL.blueEdge, 0.036);
            addSeg(O, B, COL.blueEdge, 0.036);
            addDot(O, COL.amber, 0.08);
            addAng(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, { symbolicText: 'α', radius: 0.55, color: COL.amber, colorCss: CSS.amber });
            drawVarLabel([Rv * 0.5, cy - 0.26, 0.04], 'R', R, CSS.blue);
            drawVarLabel([(Rv + 0.38) * Math.cos(rad * 0.5), cy + (Rv + 0.38) * Math.sin(rad * 0.5), 0.04], 'L', R * rad, CSS.rose);
            drawVarLabel([0, cy - Rv - 0.48, 0.04], 'S', 0.5 * R * R * rad, CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_area_segmento_circular') {
            const R = pval('R', 5);
            const deg = clamp(pval('alpha', 90), 30, 165);
            const rad = deg * (PI / 180);
            const Rv = 2.05, cy = 0.2;
            const startA = (PI - rad) * 0.5, endA = startA + rad;
            addCircle2D(0, cy, Rv, COL.muted, COL.muted, 0.05, 0.02);
            const O = [0, cy, 0];
            const A = [Rv * Math.cos(startA), cy + Rv * Math.sin(startA), 0];
            const B = [Rv * Math.cos(endA), cy + Rv * Math.sin(endA), 0];
            addFillPoly([O, A, B], COL.blue, 0.18, 0.004);
            const segShape = new THREE.Shape();
            segShape.moveTo(A[0], A[1] - cy);
            segShape.absarc(0, 0, Rv, startA, endA, false);
            segShape.lineTo(A[0], A[1] - cy);
            const segGeo = new THREE.ShapeGeometry(segShape, 48);
            const segMat = new THREE.MeshBasicMaterial({
              color: COL.rose, transparent: true, opacity: 0.34,
              side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
            });
            const segMesh = new THREE.Mesh(segGeo, segMat);
            segMesh.position.set(0, cy, 0.006);
            segMesh.renderOrder = 3;
            segMesh.userData.hideOnCleanCapture = true;
            g.add(segMesh);
            addSeg(O, A, COL.blueEdge, 0.032);
            addSeg(O, B, COL.blueEdge, 0.032);
            addSeg(A, B, COL.rose, 0.036);
            addDot(O, COL.amber, 0.08);
            addAng(O, [Math.cos(startA), Math.sin(startA), 0], [Math.cos(endA), Math.sin(endA), 0], deg, { symbolicText: 'α', radius: 0.5, color: COL.amber, colorCss: CSS.amber });
            drawVarLabel(midOff(O, A, 0.28, -1), 'R', R, CSS.blue);
            drawVarLabel([0, cy + Rv * 0.84, 0.04], 'S', 0.5 * R * R * (rad - Math.sin(rad)), CSS.rose, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_area_corona_circular') {
            let R = pval('R', 5), r = pval('r', 3);
            if (r >= R) { R = r + 1.5; }
            const Rv = 2.1, rv = clamp((r / R) * Rv, 0.45, Rv - 0.35), cy = 0.25;
            addRingFill(rv, Rv, COL.cyan, 0.26, 0, PI * 2, 0.005);
            const ringChild = g.children[g.children.length - 1];
            if (ringChild) ringChild.position.y = cy;
            addCircle2D(0, cy, Rv, COL.cyan, COL.blueEdge, 0, 0.032);
            addCircle2D(0, cy, rv, COL.amber, COL.amber, 0, 0.03);
            const O = [0, cy, 0], P = [Rv, cy, 0], Q = [0, cy - rv, 0];
            const halfC = Math.sqrt(Math.max(0.05, Rv * Rv - rv * rv));
            const A = [-halfC, cy - rv, 0], B = [halfC, cy - rv, 0];
            addSeg(O, P, COL.blueEdge, 0.034);
            addSeg(O, Q, COL.amber, 0.032, true);
            addSeg(A, B, COL.rose, 0.036);
            addRightSq(Q, O, B, 0.2, COL.emerald);
            addDot(O, COL.amber, 0.08);
            addDot(Q, COL.emerald, 0.075);
            addLbl([O[0] - 0.22, O[1] + 0.18, 0.04], 'O', CSS.amber);
            addLbl([Q[0], Q[1] - 0.28, 0.04], 'T', CSS.emerald);
            addLbl([A[0] - 0.25, A[1] - 0.22, 0.04], 'A', CSS.rose);
            addLbl([B[0] + 0.25, B[1] - 0.22, 0.04], 'B', CSS.rose);
            drawVarLabel([Rv * 0.55, cy + 0.22, 0.04], 'R', R, CSS.blue);
            drawVarLabel([0.24, cy - rv * 0.5, 0.04], 'r', r, CSS.amber);
            drawVarLabel([0, cy + (Rv + rv) * 0.5, 0.04], 'S', PI * (R * R - r * r), CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_area_trapecio_circular') {
            let R = pval('R', 5), r = pval('r', 3);
            if (r >= R) R = r + 1.5;
            const deg = clamp(pval('alpha', 60), 25, 240);
            const rad = deg * (PI / 180);
            const Rv = 2.1, rv = clamp((r / R) * Rv, 0.5, Rv - 0.35), cy = 0.2;
            addCircle2D(0, cy, Rv, COL.muted, COL.muted, 0.04, 0.018);
            addCircle2D(0, cy, rv, COL.muted, COL.muted, 0.04, 0.018);
            addRingFill(rv, Rv, COL.emerald, 0.3, 0, rad, 0.005);
            const ringChild = g.children[g.children.length - 1];
            if (ringChild) ringChild.position.y = cy;
            addCircle2D(0, cy, Rv, COL.emerald, COL.rose, 0, 0.036, 0, rad);
            addCircle2D(0, cy, rv, COL.emerald, COL.amber, 0, 0.034, 0, rad);
            const O = [0, cy, 0], A = [Rv, cy, 0], B = [Rv * Math.cos(rad), cy + Rv * Math.sin(rad), 0];
            addSeg(O, A, COL.blueEdge, 0.03);
            addSeg(O, B, COL.blueEdge, 0.03);
            addDot(O, COL.amber, 0.08);
            addAng(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, { symbolicText: 'α', radius: 0.42, color: COL.amber, colorCss: CSS.amber });
            drawVarLabel([Rv * 0.68, cy - 0.26, 0.04], 'R', R, CSS.blue);
            drawVarLabel([rv * 0.5, cy + 0.16, 0.04], 'r', r, CSS.amber);
            drawVarLabel([(Rv + 0.35) * Math.cos(rad * 0.5), cy + (Rv + 0.35) * Math.sin(rad * 0.5), 0.04], 'L₁', R * rad, CSS.rose);
            drawVarLabel([(rv - 0.25) * Math.cos(rad * 0.5), cy + (rv - 0.25) * Math.sin(rad * 0.5), 0.04], 'L₂', r * rad, CSS.cyan);
            drawVarLabel([0, cy - Rv - 0.48, 0.04], 'S', 0.5 * (R * R - r * r) * rad, CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'ma_lunulas_hipocrates') {
            const a = pval('a', 6), b = pval('b', 8);
            const c = Math.hypot(a, b);
            const sc = 4.2 / Math.max(c, 1e-3);
            const Rc = (c * sc) * 0.5;
            const cy = -0.6;
            const A = [-Rc, cy, 0], C = [Rc, cy, 0];
            const thetaB = PI - 2 * Math.atan2(a, b);
            const B = [Rc * Math.cos(thetaB), cy + Rc * Math.sin(thetaB), 0];
            const Mab = lerp2(A, B, 0.5), ra = (a * sc) * 0.5;
            const Mbc = lerp2(B, C, 0.5), rb = (b * sc) * 0.5;

            const angAB = Math.atan2(B[1] - A[1], B[0] - A[0]);
            const lune1 = new THREE.Shape();
            lune1.moveTo(A[0], A[1]);
            lune1.absarc(Mab[0], Mab[1], ra, angAB, angAB + PI, false);
            lune1.absarc(0, cy, Rc, PI, thetaB, true);
            addShapeFill(lune1, COL.amber, 0.36, 0.006);

            const angBC = Math.atan2(C[1] - B[1], C[0] - B[0]);
            const lune2 = new THREE.Shape();
            lune2.moveTo(B[0], B[1]);
            lune2.absarc(Mbc[0], Mbc[1], rb, angBC, angBC + PI, false);
            lune2.absarc(0, cy, Rc, 0, thetaB, false);
            addShapeFill(lune2, COL.rose, 0.36, 0.006);

            addFillPoly([A, B, C], COL.emerald, 0.28, 0.005);
            addPoly([A, B, C], COL.emerald, COL.blueEdge, 0.04, 0.034);
            addRightSq(B, A, C, 0.22, COL.emerald);
            addCircle2D(0, cy, Rc, COL.muted, COL.muted, 0, 0.022, 0, PI);
            addCircle2D(Mab[0], Mab[1], ra, COL.amber, COL.amber, 0, 0.03, angAB, PI);
            addCircle2D(Mbc[0], Mbc[1], rb, COL.rose, COL.rose, 0, 0.03, angBC, PI);

            drawVarLabel(midOff(A, B, 0.26, -1), 'a', a, CSS.blue);
            drawVarLabel(midOff(B, C, 0.26, -1), 'b', b, CSS.cyan);
            addLbl([Mab[0] - Math.sin(angAB) * (ra * 0.55), Mab[1] + Math.cos(angAB) * (ra * 0.55), 0.04], 'S₁', CSS.amber);
            addLbl([Mbc[0] - Math.sin(angBC) * (rb * 0.55), Mbc[1] + Math.cos(angBC) * (rb * 0.55), 0.04], 'S₂', CSS.rose);
            drawVarLabel(centroid([A, B, C]), 'S_△ABC', (a * b) * 0.5, CSS.emerald, { unit: ' u²' });
            return true;
          }
        }
      }
      return false;
    };

    const handledMA = renderMetricasAreas78(String(cfg.graphKey || ''));

    /* ---------- 0B. BLOQUE 4: CARPETAS 10, 11 Y 12 (GEOMETRÍA DEL ESPACIO) ---------- */
    const renderEspacio1012 = (gk) => {
      if (!gk || !gk.startsWith('es_')) return false;
      const pval = (k, fb) => {
        const pv = p && p[k];
        if (Number.isFinite(pv) && pv > 0) return pv;
        const rv = raw && raw[k];
        if (Number.isFinite(rv) && rv > 0) return rv;
        return fb;
      };
      const u3 = (A, B) => {
        const dx = B[0] - A[0], dy = B[1] - A[1], dz = (B[2] || 0) - (A[2] || 0);
        const L = Math.hypot(dx, dy, dz);
        return L > 1e-6 ? [dx / L, dy / L, dz / L] : [1, 0, 0];
      };
      const lerp3 = (A, B, t) => [
        A[0] + (B[0] - A[0]) * t,
        A[1] + (B[1] - A[1]) * t,
        (A[2] || 0) + ((B[2] || 0) - (A[2] || 0)) * t,
      ];
      const mid3 = (A, B, ox = 0, oy = 0, oz = 0) => [
        (A[0] + B[0]) * 0.5 + ox,
        (A[1] + B[1]) * 0.5 + oy,
        ((A[2] || 0) + (B[2] || 0)) * 0.5 + oz,
      ];
      const addRightSq3D = (V, P, Q, sz = 0.24, col = COL.emerald) => {
        const u = u3(V, P), v = u3(V, Q);
        const p1 = [V[0] + u[0] * sz, V[1] + u[1] * sz, (V[2] || 0) + u[2] * sz];
        const p2 = [p1[0] + v[0] * sz, p1[1] + v[1] * sz, p1[2] + v[2] * sz];
        const p3 = [V[0] + v[0] * sz, V[1] + v[1] * sz, (V[2] || 0) + v[2] * sz];
        addSeg(p1, p2, col, 0.02);
        addSeg(p2, p3, col, 0.02);
      };
      const addPlane3D = (pts, fillCol, edgeCol, opacity = 0.18, rodW = 0.026) => {
        if (!pts || pts.length < 3) return;
        const tris = [];
        for (let i = 1; i < pts.length - 1; i++) tris.push([0, i, i + 1]);
        const mesh = new THREE.Mesh(
          buildIndexedGeometry(THREE, pts, tris),
          new THREE.MeshBasicMaterial({
            color: fillCol,
            transparent: true,
            opacity,
            side: THREE.DoubleSide,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
          })
        );
        mesh.renderOrder = 2;
        mesh.userData.hideOnCleanCapture = true;
        g.add(mesh);
        for (let i = 0; i < pts.length; i++) {
          addSeg(pts[i], pts[(i + 1) % pts.length], edgeCol, rodW);
        }
      };
      const addSolidMeshAndEdges = (geo, fillCol, edgeCol, opacity = 0.22, pos = [0, 0, 0]) => {
        const mesh = new THREE.Mesh(
          geo,
          new THREE.MeshBasicMaterial({
            color: fillCol,
            transparent: true,
            opacity,
            side: THREE.DoubleSide,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
          })
        );
        mesh.position.set(pos[0], pos[1], pos[2]);
        mesh.renderOrder = 2;
        mesh.userData.hideOnCleanCapture = true;
        g.add(mesh);
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(geo, 12),
          new THREE.LineBasicMaterial({ color: edgeCol, transparent: true, opacity: 0.92 })
        );
        edges.position.set(pos[0], pos[1], pos[2]);
        edges.renderOrder = 10;
        edges.userData.isEdgeLine = true;
        g.add(edges);
      };

      switch (gk) {
        case 'es_determinacion_plano': {
          const P1 = [-2.6, -0.5, -1.8], P2 = [2.6, -0.5, -1.8], P3 = [2.6, -0.5, 1.8], P4 = [-2.6, -0.5, 1.8];
          addPlane3D([P1, P2, P3, P4], COL.blue, COL.blueEdge, 0.16, 0.022);
          const A = [-1.4, -0.5, 0.9], B = [1.4, -0.5, 0.8], C = [0.2, -0.5, -1.1], Q = [1.2, -0.5, -0.6], O = [-0.4, -0.5, 0.86];
          addSeg([-2.1, -0.5, 0.93], [2.1, -0.5, 0.77], COL.amber, 0.032);
          addSeg([-1.1, -0.5, -1.4], [0.4, -0.5, 1.5], COL.emerald, 0.032);
          addSeg(A, C, COL.cyan, 0.022, true);
          addSeg(B, C, COL.cyan, 0.022, true);
          [[A, 'A', CSS.amber], [B, 'B', CSS.amber], [C, 'C', CSS.cyan], [O, 'O', CSS.emerald], [Q, 'Q', CSS.rose]].forEach(([pt, nm, col]) => {
            addDot(pt, COL.rose, 0.08);
            addLbl([pt[0], pt[1] + 0.28, pt[2]], nm, col);
          });
          addLbl([-2.3, -0.5 + 0.22, 1.65], 'P', CSS.blue);
          addLbl([2.15, -0.5 + 0.22, 0.77], 'L₁', CSS.amber);
          addLbl([-1.15, -0.5 + 0.22, -1.45], 'L₂', CSS.emerald);
          return true;
        }

        case 'es_recta_perp_plano': {
          const h = pval('h', 5);
          const hv = clamp(h * 0.55, 1.6, 3.0);
          const y0 = -0.8;
          addPlane3D([[-2.6, y0, -1.9], [2.6, y0, -1.9], [2.6, y0, 1.9], [-2.6, y0, 1.9]], COL.blue, COL.blueEdge, 0.16, 0.022);
          const O = [0, y0, 0], Q = [0, y0 + hv, 0];
          const L1a = [-2.0, y0, 0.4], L1b = [2.0, y0, -0.4];
          const L2a = [-0.5, y0, -1.6], L2b = [0.5, y0, 1.6];
          addSeg(O, Q, COL.rose, 0.04);
          addSeg(L1a, L1b, COL.amber, 0.03);
          addSeg(L2a, L2b, COL.emerald, 0.03);
          addRightSq3D(O, Q, L1b, 0.28, COL.amber);
          addRightSq3D(O, Q, L2b, 0.28, COL.emerald);
          addDot(O, COL.amber, 0.085);
          addDot(Q, COL.rose, 0.085);
          addLbl([-2.3, y0 + 0.22, 1.7], 'P', CSS.blue);
          addLbl([0.22, y0 + hv + 0.15, 0], 'Q', CSS.rose);
          addLbl([-0.24, y0 + hv * 0.6, 0], 'L', CSS.rose);
          drawVarLabel([0.32, y0 + hv * 0.45, 0], 'h', h, CSS.rose);
          addLbl([2.05, y0 + 0.2, -0.4], 'L₁', CSS.amber);
          addLbl([0.55, y0 + 0.2, 1.6], 'L₂', CSS.emerald);
          addLbl([0.25, y0 + 0.18, -0.25], 'O', CSS.amber);
          return true;
        }

        case 'es_angulo_diedro_bisector': {
          const deg = clamp(pval('angle', 60), 25, 130);
          const rad = deg * (PI / 180);
          const W = 2.4, D = 1.7, y0 = -0.6;
          addPlane3D([[0, y0, -D], [W, y0, -D], [W, y0, D], [0, y0, D]], COL.blue, COL.blueEdge, 0.18, 0.024);
          const H2x = W * Math.cos(rad), H2y = y0 + W * Math.sin(rad);
          addPlane3D([[0, y0, -D], [H2x, H2y, -D], [H2x, H2y, D], [0, y0, D]], COL.cyan, COL.cyan, 0.18, 0.024);
          const Bx = W * 0.95 * Math.cos(rad * 0.5), By = y0 + W * 0.95 * Math.sin(rad * 0.5);
          addPlane3D([[0, y0, -D * 0.9], [Bx, By, -D * 0.9], [Bx, By, D * 0.9], [0, y0, D * 0.9]], COL.emerald, COL.emerald, 0.16, 0.02);
          addSeg([0, y0, -D], [0, y0, D], COL.amber, 0.04);
          const O = [0, y0, 0], A = [W * 0.72, y0, 0], B = [W * 0.72 * Math.cos(rad), y0 + W * 0.72 * Math.sin(rad), 0];
          addSeg(O, A, COL.rose, 0.034);
          addSeg(O, B, COL.rose, 0.034);
          addRightSq3D(O, A, [0, y0, D], 0.22, COL.amber);
          addRightSq3D(O, B, [0, y0, D], 0.22, COL.amber);
          addAng(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, { symbolicText: 'θ', radius: 0.65, color: COL.rose, colorCss: CSS.rose });
          const dM = 1.65;
          const M = [dM * Math.cos(rad * 0.5), y0 + dM * Math.sin(rad * 0.5), 0.55];
          const M1 = [M[0], y0, M[2]];
          const n2 = [Math.cos(rad), Math.sin(rad)];
          const proj2 = (M[0]) * n2[0] + (M[1] - y0) * n2[1];
          const M2 = [proj2 * n2[0], y0 + proj2 * n2[1], M[2]];
          addSeg(M, M1, COL.emerald, 0.026, true);
          addSeg(M, M2, COL.emerald, 0.026, true);
          drawEqualTick(M, M1, 1, COL.emerald, 0.16);
          drawEqualTick(M, M2, 1, COL.emerald, 0.16);
          addDot(O, COL.amber, 0.08);
          addDot(M, COL.emerald, 0.085);
          addLbl([W * 0.88, y0 + 0.15, D * 0.85], 'H₁', CSS.blue);
          addLbl([H2x * 0.9, H2y + 0.2, D * 0.85], 'H₂', CSS.cyan);
          addLbl([Bx * 0.95, By + 0.18, -D * 0.8], 'P_bis', CSS.emerald);
          addLbl([O[0] - 0.22, O[1] - 0.18, 0.15], 'O', CSS.amber);
          addLbl([A[0] + 0.2, A[1] - 0.15, 0], 'A', CSS.rose);
          addLbl([B[0], B[1] + 0.22, 0], 'B', CSS.rose);
          addLbl([M[0] + 0.2, M[1] + 0.18, M[2]], 'M', CSS.emerald);
          return true;
        }

        case 'es_triedro_polar_orden': {
          const O = [0, 1.7, 0];
          const A = [-1.8, -0.8, 1.1], B = [1.8, -0.8, 0.9], C = [0.1, -0.7, -1.8];
          addPlane3D([O, A, B], COL.blue, COL.blueEdge, 0.18, 0.032);
          addPlane3D([O, B, C], COL.cyan, COL.cyan, 0.18, 0.032);
          addPlane3D([O, C, A], COL.emerald, COL.emerald, 0.18, 0.032);
          addSeg(A, B, COL.muted, 0.018, true);
          addSeg(B, C, COL.muted, 0.018, true);
          addSeg(C, A, COL.muted, 0.018, true);
          addDot(O, COL.rose, 0.095);
          addLbl([0, 1.98, 0], 'O', CSS.rose);
          addLbl(mid3(O, A, -0.25, 0.1, 0.15), 'a', CSS.blue);
          addLbl(mid3(O, B, 0.25, 0.1, 0.15), 'b', CSS.cyan);
          addLbl(mid3(O, C, 0.18, 0.15, -0.25), 'c', CSS.emerald);
          addLbl([0, 0.1, 1.15], 'α', CSS.amber);
          addLbl([1.15, 0.1, -0.4], 'β', CSS.rose);
          addLbl([-1.05, 0.1, -0.35], 'γ', CSS.violet);
          return true;
        }

        case 'es_euler_platonicos_condicion': {
          const a = clamp(pval('a', 3) * 0.72, 1.6, 2.6);
          const geo = new THREE.BoxGeometry(a, a, a);
          addSolidMeshAndEdges(geo, COL.blue, COL.blueEdge, 0.16, [0, 0.2, 0]);
          const h = a * 0.5, cy = 0.2;
          const V0 = [h, h + cy, h];
          addDot(V0, COL.rose, 0.11);
          addPlane3D([[-h, -h + cy, h], [h, -h + cy, h], [h, h + cy, h], [-h, h + cy, h]], COL.amber, COL.amber, 0.22, 0.032);
          addLbl([h + 0.3, h + cy + 0.25, h], 'V (q)', CSS.rose);
          addLbl([0, cy, h + 0.22], 'C (p)', CSS.amber);
          addLbl([h + 0.28, cy, h + 0.1], 'A', CSS.blue);
          return true;
        }

        case 'es_tetraedro_diedro_baricentro': {
          const a = pval('a', 4);
          const av = clamp(a * 0.78, 2.2, 3.4);
          const rBase = av / Math.sqrt(3);
          const hVis = av * Math.sqrt(6) / 3;
          const y0 = -0.9;
          const A = [-av * 0.5, y0, rBase * 0.5], B = [av * 0.5, y0, rBase * 0.5], C = [0, y0, -rBase];
          const G = [0, y0, 0], D = [0, y0 + hVis, 0];
          const Mab = mid3(A, B);
          addPlane3D([A, B, C], COL.blue, COL.blueEdge, 0.18, 0.032);
          addPlane3D([A, B, D], COL.cyan, COL.blueEdge, 0.16, 0.032);
          addPlane3D([B, C, D], COL.blue, COL.blueEdge, 0.14, 0.032);
          addPlane3D([C, A, D], COL.blue, COL.blueEdge, 0.14, 0.032);
          addSeg(D, G, COL.rose, 0.032, true);
          addSeg(D, Mab, COL.amber, 0.034);
          addSeg(G, Mab, COL.emerald, 0.028, true);
          addRightSq3D(G, D, Mab, 0.2, COL.emerald);
          const Ocen = [0, y0 + hVis * 0.25, 0];
          addDot(G, COL.emerald, 0.075);
          addDot(Ocen, COL.rose, 0.085);
          drawVarLabel(mid3(A, B, 0, -0.28, 0.18), 'a', a, CSS.blue);
          drawVarLabel(mid3(D, Mab, 0.3, 0.05, 0.18), 'a_p', a * Math.sqrt(3) * 0.5, CSS.amber);
          drawVarLabel(mid3(D, G, -0.32, 0.18, 0), 'R', a * Math.sqrt(6) / 4, CSS.rose);
          drawVarLabel([-0.42, y0 + hVis * 0.34, 0], 'h', a * Math.sqrt(6) / 3, CSS.violet);
          drawVarLabel([0.28, y0 + hVis * 0.14, 0], 'r', a * Math.sqrt(6) / 12, CSS.emerald);
          addLbl([Mab[0] - 0.25, y0 + 0.25, Mab[2] - 0.15], 'θ', CSS.amber);
          return true;
        }

        case 'es_dodecaedro_volumen': {
          const a = pval('a', 3);
          const Rvis = 1.9, cy = 0.25;
          const geo = new THREE.DodecahedronGeometry(Rvis, 0);
          addSolidMeshAndEdges(geo, COL.blue, COL.blueEdge, 0.2, [0, cy, 0]);
          const O = [0, cy, 0], V = [0, cy + Rvis, 0], F = [0, cy, Rvis * 0.79];
          addSeg(O, V, COL.rose, 0.036);
          addSeg(O, F, COL.emerald, 0.03, true);
          addRightSq3D(F, O, [0.4, cy, Rvis * 0.79], 0.18, COL.emerald);
          addDot(O, COL.amber, 0.085);
          drawVarLabel([0.28, cy + Rvis * 0.55, 0], 'R', a * Math.sqrt(3) * (1 + Math.sqrt(5)) / 4, CSS.rose);
          drawVarLabel([0.25, cy - 0.2, Rvis * 0.45], 'r', a * 0.5 * Math.sqrt((25 + 11 * Math.sqrt(5)) / 10), CSS.emerald);
          drawVarLabel([-1.35, cy + 1.0, 1.0], 'a', a, CSS.blue);
          drawVarLabel([0, cy - Rvis - 0.38, 0], 'V', (a ** 3 / 4) * (15 + 7 * Math.sqrt(5)), CSS.amber, { unit: ' u³' });
          return true;
        }

        case 'es_icosaedro_volumen': {
          const a = pval('a', 3);
          const Rvis = 1.9, cy = 0.25;
          const geo = new THREE.IcosahedronGeometry(Rvis, 0);
          addSolidMeshAndEdges(geo, COL.cyan, COL.blueEdge, 0.2, [0, cy, 0]);
          const O = [0, cy, 0], V = [0, cy + Rvis, 0], F = [0, cy, Rvis * 0.79];
          addSeg(O, V, COL.rose, 0.036);
          addSeg(O, F, COL.emerald, 0.03, true);
          addDot(O, COL.amber, 0.085);
          drawVarLabel([0.28, cy + Rvis * 0.55, 0], 'R', (a / 4) * Math.sqrt(10 + 2 * Math.sqrt(5)), CSS.rose);
          drawVarLabel([0.25, cy - 0.2, Rvis * 0.45], 'r', (a * Math.sqrt(3) / 12) * (3 + Math.sqrt(5)), CSS.emerald);
          drawVarLabel([-1.35, cy + 1.0, 1.0], 'a', a, CSS.blue);
          drawVarLabel([0, cy - Rvis - 0.38, 0], 'V', (5 * a ** 3 / 12) * (3 + Math.sqrt(5)), CSS.amber, { unit: ' u³' });
          return true;
        }

        case 'es_poliedros_conjugados': {
          const a = pval('a', 4);
          const av = clamp(a * 0.65, 2.0, 2.8), cy = 0.25;
          addSolidMeshAndEdges(new THREE.BoxGeometry(av, av, av), COL.blue, COL.blueEdge, 0.12, [0, cy, 0]);
          const rOct = av * 0.5;
          addSolidMeshAndEdges(new THREE.OctahedronGeometry(rOct, 0), COL.amber, COL.rose, 0.3, [0, cy, 0]);
          [[rOct, cy, 0], [-rOct, cy, 0], [0, cy + rOct, 0], [0, cy - rOct, 0], [0, cy, rOct], [0, cy, -rOct]].forEach((pt) => addDot(pt, COL.rose, 0.075));
          drawVarLabel([av * 0.62, cy - av * 0.5, av * 0.5], 'a_cubo', a, CSS.blue);
          drawVarLabel([rOct * 0.55, cy + rOct * 0.55, 0.2], 'a_oct', a / Math.SQRT2, CSS.rose);
          addLbl([-av * 0.65, cy + av * 0.62, 0], 'C* = V, V* = C', CSS.amber);
          return true;
        }

        case 'es_prisma_desarrollo': {
          const a = pval('a', 3), h = pval('h', 5), n = clamp(Math.round(pval('n', 4)), 3, 6);
          const sc = 2.4 / Math.max(a, h, 1e-3);
          const hv = h * sc, rv = clamp((a * sc) / (2 * Math.sin(PI / n)), 0.6, 1.15);
          const cxP = -1.65, y0 = -0.9;
          const bot = [], top = [];
          for (let i = 0; i < n; i++) {
            const ang = (i / n) * PI * 2 + PI / n;
            bot.push([cxP + rv * Math.cos(ang), y0, rv * Math.sin(ang)]);
            top.push([cxP + rv * Math.cos(ang), y0 + hv, rv * Math.sin(ang)]);
          }
          addPlane3D(bot, COL.blue, COL.blueEdge, 0.2, 0.028);
          addPlane3D(top, COL.blue, COL.blueEdge, 0.2, 0.028);
          for (let i = 0; i < n; i++) addSeg(bot[i], top[i], COL.blueEdge, 0.028);
          const W = clamp(n * a * sc * 0.48, 1.8, 3.0);
          const D1 = [0.1, y0, 0], D2 = [0.1 + W, y0, 0], D3 = [0.1 + W, y0 + hv, 0], D4 = [0.1, y0 + hv, 0];
          addPlane3D([D1, D2, D3, D4], COL.emerald, COL.emerald, 0.22, 0.03);
          addSeg(D1, D3, COL.rose, 0.034, true);
          const pb = n * a;
          drawVarLabel([cxP - rv - 0.3, y0 + hv * 0.5, 0], 'a_L', h, CSS.blue);
          drawVarLabel([D2[0] + 0.3, y0 + hv * 0.5, 0], 'h', h, CSS.emerald);
          drawVarLabel([(D1[0] + D2[0]) * 0.5, y0 - 0.32, 0], 'P_B', pb, CSS.emerald);
          drawVarLabel(mid3(D1, D3, -0.25, 0.22, 0), 'd_des', Math.hypot(pb, h), CSS.rose);
          drawVarLabel([(D1[0] + D2[0]) * 0.5, y0 + hv + 0.3, 0], 'A_L', pb * h, CSS.amber, { unit: ' u²' });
          return true;
        }

        case 'es_prisma_oblicuo_angulo': {
          const aL = pval('h', 5);
          const deg = clamp(pval('angle', 30), 15, 50);
          const rad = deg * (PI / 180);
          const hVal = aL * Math.cos(rad);
          const hv = 2.4, dx = hv * Math.tan(rad), y0 = -1.0;
          const B = [[ -1.4, y0, 0.9 ], [ 0.6, y0, 0.9 ], [ 0.6, y0, -0.9 ], [ -1.4, y0, -0.9 ]];
          const T = B.map(pt => [pt[0] + dx, y0 + hv, pt[2]]);
          addPlane3D(B, COL.blue, COL.blueEdge, 0.22, 0.028);
          addPlane3D(T, COL.blue, COL.blueEdge, 0.22, 0.028);
          for (let i = 0; i < 4; i++) addSeg(B[i], T[i], COL.blueEdge, 0.03);
          const SR = B.map((pt, i) => lerp3(pt, T[i], 0.5));
          addPlane3D(SR, COL.amber, COL.amber, 0.28, 0.032);
          const Hfoot = [T[0][0], y0, T[0][2]];
          addSeg(T[0], Hfoot, COL.rose, 0.032, true);
          addRightSq3D(Hfoot, T[0], B[0], 0.22, COL.emerald);
          addAng(T[0], [0, -1, 0], [B[0][0] - T[0][0], B[0][1] - T[0][1], 0], deg, { symbolicText: 'θ', radius: 0.58, color: COL.rose, colorCss: CSS.rose });
          drawVarLabel(mid3(B[1], T[1], 0.35, 0, 0), 'a_L', aL, CSS.blue);
          drawVarLabel(mid3(T[0], Hfoot, 0.3, 0, 0), 'h', hVal, CSS.rose);
          addLbl([-0.4, y0 - 0.28, 1.05], 'A_B', CSS.blue);
          addLbl([SR[1][0] + 0.32, SR[1][1], SR[1][2]], 'A_SR', CSS.amber);
          return true;
        }

        case 'es_tronco_prisma_oblicuo': {
          const a = pval('a', 4), b = pval('b', 5), c = pval('c', 3);
          const sc = 2.6 / Math.max(a, b, c, 1e-3);
          const y0 = -1.0;
          const B = [[-1.5, y0, 1.0], [1.3, y0, 0.9], [-0.1, y0, -1.2]];
          const T = [[-1.1, y0 + a * sc, 0.85], [1.6, y0 + b * sc, 0.75], [0.2, y0 + c * sc, -1.35]];
          addPlane3D(B, COL.blue, COL.blueEdge, 0.22, 0.028);
          addPlane3D(T, COL.cyan, COL.cyan, 0.24, 0.032);
          const SR = B.map((pt, i) => lerp3(pt, T[i], 0.45));
          addPlane3D(SR, COL.amber, COL.amber, 0.22, 0.024);
          for (let i = 0; i < 3; i++) {
            addSeg(B[i], T[i], COL.blueEdge, 0.032);
            const Hf = [T[i][0], y0, T[i][2]];
            addSeg(T[i], Hf, COL.rose, 0.022, true);
          }
          drawVarLabel(mid3(B[0], T[0], -0.32, 0, 0), 'a', a, CSS.blue);
          drawVarLabel(mid3(B[1], T[1], 0.32, 0, 0), 'b', b, CSS.blue);
          drawVarLabel(mid3(B[2], T[2], 0.3, 0, -0.2), 'c', c, CSS.blue);
          addLbl([-0.1, y0 - 0.3, 1.15], 'A_B', CSS.blue);
          addLbl([1.5, SR[1][1], 0.85], 'A_SR', CSS.amber);
          addLbl([T[0][0] + 0.25, y0 + a * sc * 0.35, T[0][2]], 'h₁', CSS.rose);
          addLbl([T[1][0] - 0.25, y0 + b * sc * 0.35, T[1][2]], 'h₂', CSS.rose);
          addLbl([T[2][0] - 0.25, y0 + c * sc * 0.35, T[2][2]], 'h₃', CSS.rose);
          return true;
        }

        case 'es_cilindro_equilatero_axial': {
          const r = pval('r', 3);
          const rv = 1.25, hv = 2.5, cy = 0.2;
          const geo = new THREE.CylinderGeometry(rv, rv, hv, 48, 1, false);
          addSolidMeshAndEdges(geo, COL.blue, COL.blueEdge, 0.16, [0, cy, 0]);
          const P1 = [-rv, cy - hv * 0.5, 0], P2 = [rv, cy - hv * 0.5, 0], P3 = [rv, cy + hv * 0.5, 0], P4 = [-rv, cy + hv * 0.5, 0];
          addPlane3D([P1, P2, P3, P4], COL.amber, COL.rose, 0.32, 0.036);
          addSeg([0, cy - hv * 0.5, 0], [0, cy + hv * 0.5, 0], COL.muted, 0.022, true);
          drawVarLabel([rv * 0.5, cy - hv * 0.5 - 0.25, 0.15], 'r', r, CSS.blue);
          drawVarLabel([rv + 0.32, cy, 0], 'h', 2 * r, CSS.rose);
          drawVarLabel([0, cy, 0.15], 'A_axial', 4 * r * r, CSS.amber, { unit: ' u²' });
          return true;
        }

        case 'es_tronco_cilindro_oblicuo': {
          const r = pval('r', 2.5);
          let gM = pval('a', 6), gm = pval('b', 3);
          if (gM < gm) { const t = gM; gM = gm; gm = t; }
          const eVal = (gM + gm) * 0.5;
          const rv = 1.15, sc = 2.8 / Math.max(gM, 1e-3);
          const y0 = -1.1, tilt = 0.65;
          const nSeg = 36;
          const bot = [], top = [], sr = [];
          for (let i = 0; i < nSeg; i++) {
            const ang = (i / nSeg) * PI * 2;
            const x = rv * Math.cos(ang), z = rv * Math.sin(ang);
            const tFrac = (1 + Math.cos(ang)) * 0.5;
            const gCur = (gm + (gM - gm) * tFrac) * sc;
            bot.push([x - tilt * 0.5, y0, z]);
            top.push([x + tilt * 0.5, y0 + gCur, z]);
            sr.push([x, y0 + eVal * sc * 0.5, z]);
          }
          addPlane3D(bot, COL.blue, COL.blueEdge, 0.2, 0.026);
          addPlane3D(top, COL.cyan, COL.rose, 0.24, 0.028);
          addPlane3D(sr, COL.amber, COL.amber, 0.22, 0.024);
          addSeg(bot[0], top[0], COL.rose, 0.036);
          addSeg(bot[nSeg / 2], top[nSeg / 2], COL.emerald, 0.036);
          const Cbot = [-tilt * 0.5, y0, 0], Ctop = [tilt * 0.5, y0 + eVal * sc, 0];
          addSeg(Cbot, Ctop, COL.amber, 0.03, true);
          drawVarLabel(mid3(bot[0], top[0], 0.34, 0, 0), 'g_M', gM, CSS.rose);
          drawVarLabel(mid3(bot[nSeg / 2], top[nSeg / 2], -0.34, 0, 0), 'g_m', gm, CSS.emerald);
          drawVarLabel(mid3(Cbot, Ctop, 0.25, 0.15, 0), 'e', eVal, CSS.amber);
          drawVarLabel([rv * 0.5, y0 + eVal * sc * 0.5 + 0.22, 0.2], 'r_SR', r, CSS.amber);
          addLbl([-tilt * 0.5, y0 - 0.3, 0.9], 'A_B', CSS.blue);
          addLbl([tilt * 0.5, y0 + gM * sc + 0.25, 0], 'A_elipse', CSS.cyan);
          return true;
        }

        // ==================== 13. PIRÁMIDES Y CONOS ====================
        case 'es_piramide_elementos_pitagoras': {
          const L = pval('a', 4), h = pval('h', 5), n = clamp(Math.round(pval('n', 4)), 3, 6);
          const apBase = L / (2 * Math.tan(PI / n));
          const rBase = L / (2 * Math.sin(PI / n));
          const Ap = Math.hypot(h, apBase), aL = Math.hypot(h, rBase);
          const sc = 2.6 / Math.max(L, h, 1e-3);
          const hv = h * sc, rv = clamp(rBase * sc, 1.1, 2.0), y0 = -1.0;
          const base = [];
          for (let i = 0; i < n; i++) {
            const ang = (i / n) * PI * 2 + PI / n;
            base.push([rv * Math.cos(ang), y0, rv * Math.sin(ang)]);
          }
          const V = [0, y0 + hv, 0], O = [0, y0, 0];
          const M = mid3(base[0], base[1]);
          addPlane3D(base, COL.blue, COL.blueEdge, 0.2, 0.028);
          for (let i = 0; i < n; i++) {
            addPlane3D([base[i], base[(i + 1) % n], V], COL.blue, COL.blueEdge, 0.14, 0.028);
          }
          addSeg(V, O, COL.rose, 0.032, true);
          addSeg(O, M, COL.emerald, 0.032, true);
          addSeg(V, M, COL.amber, 0.038);
          addSeg(O, base[0], COL.cyan, 0.026, true);
          addSeg(V, base[0], COL.violet, 0.036);
          addRightSq3D(O, V, M, 0.2, COL.emerald);
          addRightSq3D(M, V, base[0], 0.18, COL.amber);
          addDot(O, COL.emerald, 0.075);
          addDot(V, COL.rose, 0.085);
          drawVarLabel([-0.26, y0 + hv * 0.55, 0], 'h', h, CSS.rose);
          drawVarLabel(mid3(O, M, 0.18, -0.22, 0.18), 'a_p', apBase, CSS.emerald);
          drawVarLabel(mid3(V, M, 0.28, 0.08, 0.22), 'A_p', Ap, CSS.amber);
          drawVarLabel(mid3(V, base[0], 0.28, 0.1, 0), 'a_L', aL, CSS.violet);
          drawVarLabel(mid3(O, base[0], -0.15, -0.24, 0), 'R_B', rBase, CSS.cyan);
          drawVarLabel(mid3(base[0], base[1], 0, -0.28, 0.25), 'L', L, CSS.blue);
          return true;
        }

        case 'es_semejanza_razon_tronco': {
          const r2 = pval('r', 3), h2 = pval('h', 6), k = clamp(pval('k', 0.5), 0.28, 0.78);
          const r1 = r2 * k, h1 = h2 * k;
          const g2 = Math.hypot(r2, h2), g1 = Math.hypot(r1, h1);
          const hv = 2.8, rv2 = 1.65, y0 = -1.15;
          const rv1 = rv2 * k, yCut = y0 + hv * (1 - k);
          addSolidMeshAndEdges(new THREE.CylinderGeometry(rv1, rv2, hv * (1 - k), 40, 1, false), COL.blue, COL.blueEdge, 0.18, [0, y0 + hv * (1 - k) * 0.5, 0]);
          addSolidMeshAndEdges(new THREE.CylinderGeometry(0.01, rv1, hv * k, 40, 1, false), COL.amber, COL.rose, 0.3, [0, yCut + hv * k * 0.5, 0]);
          addSeg([0, y0, 0], [0, y0 + hv, 0], COL.rose, 0.028, true);
          addSeg([0, yCut, 0], [rv1, yCut, 0], COL.emerald, 0.03);
          addSeg([0, y0, 0], [rv2, y0, 0], COL.cyan, 0.03);
          addRightSq3D([0, y0, 0], [0, y0 + hv, 0], [rv2, y0, 0], 0.2, COL.emerald);
          drawVarLabel([rv1 * 0.5, yCut + 0.18, 0.15], 'r₁', r1, CSS.emerald);
          drawVarLabel([rv2 * 0.5, y0 - 0.24, 0.15], 'r₂', r2, CSS.cyan);
          drawVarLabel([-0.32, yCut + hv * k * 0.5, 0], 'h₁', h1, CSS.amber);
          drawVarLabel([-0.68, y0 + hv * 0.45, 0], 'h₂', h2, CSS.rose);
          drawVarLabel([rv1 * 0.5 + 0.35, yCut + hv * k * 0.5, 0], 'g₁', g1, CSS.rose);
          drawVarLabel([rv2 * 0.8 + 0.38, y0 + hv * 0.28, 0], 'g₂', g2, CSS.blue);
          drawVarLabel([1.65, yCut + 0.35, 0], 'k', k, CSS.violet);
          const vTot = (PI * r2 * r2 * h2) / 3;
          drawVarLabel([-1.45, yCut + hv * k * 0.55, 0], 'V_sup', vTot * k * k * k, CSS.amber, { unit: ' u³' });
          drawVarLabel([-1.65, y0 + hv * (1 - k) * 0.5, 0], 'V_tronco', vTot * (1 - k * k * k), CSS.blue, { unit: ' u³' });
          drawVarLabel([0, y0 - 0.68, 0], 'V_total', vTot, CSS.emerald, { unit: ' u³' });
          return true;
        }

        case 'es_tronco_piramide_apotema': {
          let a1 = pval('a', 5), a2 = pval('b', 3);
          if (a1 < a2) { const t = a1; a1 = a2; a2 = t; }
          const h = pval('h', 4), n = clamp(Math.round(pval('n', 4)), 3, 6);
          const ap1 = a1 / (2 * Math.tan(PI / n)), ap2 = a2 / (2 * Math.tan(PI / n));
          const Ap = Math.hypot(h, ap1 - ap2);
          const sc = 2.6 / Math.max(a1, h, 1e-3);
          const hv = h * sc, r1 = clamp((a1 * sc) / (2 * Math.sin(PI / n)), 1.0, 1.9);
          const r2 = r1 * (a2 / Math.max(0.2, a1)), y0 = -1.0;
          const B1 = [], B2 = [];
          for (let i = 0; i < n; i++) {
            const ang = (i / n) * PI * 2 + PI / n;
            B1.push([r1 * Math.cos(ang), y0, r1 * Math.sin(ang)]);
            B2.push([r2 * Math.cos(ang), y0 + hv, r2 * Math.sin(ang)]);
          }
          addPlane3D(B1, COL.blue, COL.blueEdge, 0.2, 0.028);
          addPlane3D(B2, COL.cyan, COL.cyan, 0.24, 0.028);
          for (let i = 0; i < n; i++) addSeg(B1[i], B2[i], COL.blueEdge, 0.028);
          const O1 = [0, y0, 0], O2 = [0, y0 + hv, 0];
          const M1 = mid3(B1[0], B1[1]), M2 = mid3(B2[0], B2[1]);
          addSeg(O1, O2, COL.rose, 0.03, true);
          addSeg(O1, M1, COL.emerald, 0.028, true);
          addSeg(O2, M2, COL.cyan, 0.028, true);
          addSeg(M1, M2, COL.amber, 0.038);
          addRightSq3D(O1, O2, M1, 0.2, COL.emerald);
          drawVarLabel([-0.26, y0 + hv * 0.5, 0], 'h', h, CSS.rose);
          drawVarLabel(mid3(M1, M2, 0.28, 0.05, 0.2), 'A_p', Ap, CSS.amber);
          drawVarLabel(mid3(O1, M1, 0.15, -0.22, 0.15), 'a_p1', ap1, CSS.emerald);
          drawVarLabel(mid3(O2, M2, 0.15, 0.22, 0.15), 'a_p2', ap2, CSS.cyan);
          addLbl([-r1 * 0.85, y0 - 0.28, 0.7], 'B₁', CSS.blue);
          addLbl([-r2 * 0.85, y0 + hv + 0.28, 0.7], 'B₂', CSS.cyan);
          return true;
        }

        case 'es_tronco_cono_generatriz': {
          let R = pval('R', 5), r = pval('r', 2.5);
          if (R <= r) R = r + 1.5;
          const h = pval('h', 4);
          const gVal = Math.hypot(h, R - r);
          const thetaDeg = (360 * (R - r)) / Math.max(0.2, gVal);
          const sc = 2.4 / Math.max(R, h, 1e-3);
          const Rv = clamp(R * sc * 0.75, 0.9, 1.55), rv = Rv * (r / R), hv = clamp(h * sc, 1.4, 2.3);
          const cx = -1.25, y0 = -1.0;
          addSolidMeshAndEdges(new THREE.CylinderGeometry(rv, Rv, hv, 48, 1, false), COL.blue, COL.blueEdge, 0.2, [cx, y0 + hv * 0.5, 0]);
          const Ttop = [cx + rv, y0 + hv, 0], Tdrop = [cx + rv, y0, 0], Tbot = [cx + Rv, y0, 0];
          addSeg([cx, y0, 0], [cx, y0 + hv, 0], COL.muted, 0.02, true);
          addSeg(Ttop, Tdrop, COL.rose, 0.032, true);
          addSeg(Tdrop, Tbot, COL.emerald, 0.03);
          addSeg(Ttop, Tbot, COL.amber, 0.038);
          addRightSq3D(Tdrop, Ttop, Tbot, 0.18, COL.emerald);
          const radDev = clamp(thetaDeg * (PI / 180), 0.4, PI * 1.4);
          const devX = 1.65, devY = 0.0, rIn = 0.75, rOut = 1.65;
          const devGeo = new THREE.RingGeometry(rIn, rOut, 48, 1, -radDev * 0.5, radDev);
          const devMesh = new THREE.Mesh(devGeo, new THREE.MeshBasicMaterial({
            color: COL.amber, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
          }));
          devMesh.position.set(devX, devY, 0);
          g.add(devMesh);
          addAng([devX, devY, 0], [Math.cos(-radDev * 0.5), Math.sin(-radDev * 0.5), 0], [Math.cos(radDev * 0.5), Math.sin(radDev * 0.5), 0], thetaDeg, { symbolicText: 'θ', radius: 0.48, color: COL.rose, colorCss: CSS.rose });
          drawVarLabel([cx + Rv * 0.5, y0 - 0.28, 0.2], 'R', R, CSS.blue);
          drawVarLabel([cx + rv * 0.5, y0 + hv + 0.26, 0.2], 'r', r, CSS.cyan);
          drawVarLabel([cx + rv - 0.28, y0 + hv * 0.5, 0], 'h', h, CSS.rose);
          drawVarLabel(mid3(Ttop, Tbot, 0.28, 0.12, 0), 'g', gVal, CSS.amber);
          return true;
        }

        case 'es_cono_equilatero_volumen': {
          const r = pval('r', 3);
          const gVal = 2 * r, hVal = r * Math.sqrt(3);
          const rv = 1.25, hv = rv * Math.sqrt(3), cx = -1.25, y0 = -1.0;
          addSolidMeshAndEdges(new THREE.CylinderGeometry(0.01, rv, hv, 48, 1, false), COL.blue, COL.blueEdge, 0.16, [cx, y0 + hv * 0.5, 0]);
          const A = [cx - rv, y0, 0], B = [cx + rv, y0, 0], V = [cx, y0 + hv, 0];
          addPlane3D([A, B, V], COL.amber, COL.rose, 0.28, 0.034);
          addSeg([cx, y0, 0], V, COL.emerald, 0.026, true);
          addRightSq3D([cx, y0, 0], V, B, 0.18, COL.emerald);
          const devX = 1.65, devY = -0.35, Rdev = 1.45;
          const semiMesh = new THREE.Mesh(
            new THREE.CircleGeometry(Rdev, 48, 0, PI),
            new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          semiMesh.position.set(devX, devY, 0);
          g.add(semiMesh);
          addCircle2D(devX, devY, Rdev, COL.cyan, COL.cyan, 0, 0.028, 0, PI);
          addSeg([devX - Rdev, devY, 0], [devX + Rdev, devY, 0], COL.cyan, 0.028);
          addAng([devX, devY, 0], [1, 0, 0], [-1, 0, 0], 180, { symbolicText: 'θ_des', radius: 0.45, color: COL.rose, colorCss: CSS.rose });
          drawVarLabel([cx + rv * 0.5, y0 - 0.26, 0.15], 'r', r, CSS.blue);
          drawVarLabel(mid3(B, V, 0.3, 0.1, 0), 'g', gVal, CSS.rose);
          drawVarLabel([cx - 0.26, y0 + hv * 0.48, 0], 'h', hVal, CSS.emerald);
          drawVarLabel([cx, y0 - 0.68, 0], 'V', (PI * r ** 3 * Math.sqrt(3)) / 3, CSS.amber, { unit: ' u³' });
          return true;
        }

        // ==================== 14. ESFERA Y TEOREMA DE PAPPUS-GULDIN ====================
        case 'es_casquete_cuerda_volumen': {
          const R = pval('R', 5), h = clamp(pval('h', 2), 0.3, 2 * R - 0.3);
          const Rv = 1.95, hv = (h / R) * Rv, cy = 0.2;
          const phiCap = Math.acos(clamp(1 - hv / Rv, -0.99, 0.99));
          const sphMesh = new THREE.Mesh(
            new THREE.SphereGeometry(Rv, 40, 28),
            new THREE.MeshBasicMaterial({ color: COL.blue, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false })
          );
          sphMesh.position.set(0, cy, 0);
          g.add(sphMesh);
          const capMesh = new THREE.Mesh(
            new THREE.SphereGeometry(Rv * 1.005, 40, 20, 0, PI * 2, 0, phiCap),
            new THREE.MeshBasicMaterial({ color: COL.amber, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          capMesh.position.set(0, cy, 0);
          g.add(capMesh);
          const yRim = cy + Rv - hv, rRim = Math.sqrt(Math.max(0.01, Rv * Rv - (Rv - hv) ** 2));
          const rim = new THREE.Mesh(new THREE.TorusGeometry(rRim, 0.028, 10, 48), new THREE.MeshBasicMaterial({ color: COL.rose }));
          rim.position.set(0, yRim, 0);
          rim.rotation.x = PI * 0.5;
          g.add(rim);
          const O = [0, cy, 0], A = [0, cy + Rv, 0], B = [rRim, yRim, 0], M = [0, yRim, 0];
          addSeg(O, A, COL.muted, 0.022, true);
          addSeg(M, A, COL.emerald, 0.034);
          addSeg(A, B, COL.rose, 0.04);
          addSeg(O, [-Rv, cy, 0], COL.blueEdge, 0.028);
          addDot(O, COL.amber, 0.075);
          addDot(A, COL.rose, 0.08);
          addDot(B, COL.rose, 0.08);
          addLbl([A[0], A[1] + 0.25, 0], 'A', CSS.rose);
          addLbl([B[0] + 0.24, B[1] + 0.1, 0], 'B', CSS.rose);
          drawVarLabel([-Rv * 0.5, cy - 0.24, 0], 'R', R, CSS.blue);
          drawVarLabel([-0.26, (M[1] + A[1]) * 0.5, 0], 'h', h, CSS.emerald);
          drawVarLabel([0, cy - Rv - 0.35, 0], 'A_CE', 2 * PI * R * h, CSS.amber, { unit: ' u²' });
          drawVarLabel([0, cy - Rv - 0.72, 0], 'V_CE', (PI * h * h / 3) * (3 * R - h), CSS.cyan, { unit: ' u³' });
          return true;
        }

        case 'es_anillo_esferico': {
          const R = pval('R', 5), h = clamp(pval('h', 3), 0.5, 1.8 * R);
          const Rv = 1.95, hv = (h / R) * Rv * 0.65, cy = 0.2;
          const sphMesh = new THREE.Mesh(
            new THREE.SphereGeometry(Rv, 40, 28),
            new THREE.MeshBasicMaterial({ color: COL.blue, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false })
          );
          sphMesh.position.set(0, cy, 0);
          g.add(sphMesh);
          const y1 = -hv * 0.35, y2 = hv * 0.65;
          const r1 = Math.sqrt(Math.max(0.05, Rv * Rv - y1 * y1));
          const r2 = Math.sqrt(Math.max(0.05, Rv * Rv - y2 * y2));
          const th1 = Math.atan2(y1, r1), th2 = Math.atan2(y2, r2);
          const pts = [];
          const steps = 20;
          for (let i = 0; i <= steps; i++) {
            const th = th1 + (th2 - th1) * (i / steps);
            pts.push(new THREE.Vector2(Rv * Math.cos(th), Rv * Math.sin(th)));
          }
          pts.push(new THREE.Vector2(r1, y1));
          const latheMesh = new THREE.Mesh(
            new THREE.LatheGeometry(pts, 48),
            new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          latheMesh.position.set(0, cy, 0);
          g.add(latheMesh);
          const A = [r1, cy + y1, 0], B = [r2, cy + y2, 0], Hfoot = [r1, cy + y2, 0];
          addSeg([0, cy - Rv * 1.15, 0], [0, cy + Rv * 1.15, 0], COL.muted, 0.022, true);
          addSeg(A, B, COL.rose, 0.042);
          addSeg(A, Hfoot, COL.emerald, 0.028, true);
          addRightSq3D(Hfoot, A, B, 0.18, COL.emerald);
          addDot(A, COL.rose, 0.08);
          addDot(B, COL.rose, 0.08);
          const abLen = Math.hypot((r1 - r2) * (R / Rv), h);
          addLbl([A[0] + 0.25, A[1] - 0.12, 0], 'A', CSS.rose);
          addLbl([B[0] + 0.25, B[1] + 0.12, 0], 'B', CSS.rose);
          drawVarLabel([r1 + 0.3, cy + (y1 + y2) * 0.5, 0], 'h', h, CSS.emerald);
          drawVarLabel([0, cy - Rv - 0.42, 0], 'V_AE', (PI * abLen * abLen * h) / 6, CSS.cyan, { unit: ' u³' });
          return true;
        }

        case 'es_cuna_area_total': {
          const R = pval('R', 4), deg = clamp(pval('angle', 60), 20, 160);
          const rad = deg * (PI / 180), Rv = 1.9, cy = 0.2;
          const sphMesh = new THREE.Mesh(
            new THREE.SphereGeometry(Rv, 36, 24),
            new THREE.MeshBasicMaterial({ color: COL.blue, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false })
          );
          sphMesh.position.set(0, cy, 0);
          g.add(sphMesh);
          const wedge = new THREE.Mesh(
            new THREE.SphereGeometry(Rv * 1.004, 28, 24, 0, rad, 0, PI),
            new THREE.MeshBasicMaterial({ color: COL.amber, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          wedge.position.set(0, cy, 0);
          g.add(wedge);
          [0, rad].forEach((aRot) => {
            const semi = new THREE.Mesh(
              new THREE.CircleGeometry(Rv, 36, -PI * 0.5, PI),
              new THREE.MeshBasicMaterial({ color: COL.rose, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
            );
            semi.position.set(0, cy, 0);
            semi.rotation.y = -aRot + PI * 0.5;
            g.add(semi);
          });
          const O = [0, cy, 0], P1 = [0, cy, Rv], P2 = [Rv * Math.sin(rad), cy, Rv * Math.cos(rad)];
          addSeg([0, cy - Rv, 0], [0, cy + Rv, 0], COL.emerald, 0.032);
          addSeg(O, P1, COL.rose, 0.032);
          addSeg(O, P2, COL.rose, 0.032);
          addAng(O, [0, 0, 1], [Math.sin(rad), 0, Math.cos(rad)], deg, { symbolicText: 'α', radius: 0.65, color: COL.rose, colorCss: CSS.rose });
          drawVarLabel([0, cy, Rv * 0.55], 'R', R, CSS.rose);
          drawVarLabel([0, cy - Rv - 0.35, 0], 'A_cuña', PI * R * R * (deg / 90 + 1), CSS.amber, { unit: ' u²' });
          drawVarLabel([0, cy - Rv - 0.72, 0], 'A_max', PI * R * R, CSS.cyan, { unit: ' u²' });
          return true;
        }

        case 'es_pappus_toro_centroide': {
          let R = pval('R', 4), r = pval('r', 1.5);
          if (R <= r) R = r + 1.2;
          const Rv = 1.65, rv = clamp((r / R) * Rv, 0.35, 0.9), cy = 0.2;
          const torus = new THREE.Mesh(
            new THREE.TorusGeometry(Rv, rv, 28, 64),
            new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          torus.position.set(0, cy, 0);
          torus.rotation.x = PI * 0.5;
          g.add(torus);
          const path = new THREE.Mesh(
            new THREE.TorusGeometry(Rv, 0.022, 8, 64),
            new THREE.MeshBasicMaterial({ color: COL.amber })
          );
          path.position.set(0, cy, 0);
          path.rotation.x = PI * 0.5;
          g.add(path);
          addCircle2D(Rv, cy, rv, COL.rose, COL.rose, 0.32, 0.034);
          addSeg([0, cy - rv * 1.8, 0], [0, cy + rv * 1.8, 0], COL.muted, 0.026, true);
          const O = [0, cy, 0], G = [Rv, cy, 0];
          addSeg(O, G, COL.amber, 0.034);
          addRightSq3D(O, [0, cy + 1, 0], G, 0.2, COL.emerald);
          addDot(G, COL.rose, 0.085);
          addLbl([G[0] + 0.18, G[1] + 0.22, 0], 'G', CSS.rose);
          drawVarLabel([Rv * 0.5, cy - 0.24, 0], 'x̄', R, CSS.amber);
          drawVarLabel([Rv * 0.5, cy + 0.24, 0], 'R', R, CSS.amber);
          drawVarLabel([Rv + rv * 0.65, cy + rv * 0.65, 0], 'r', r, CSS.rose);
          drawVarLabel([0, cy - rv - 0.65, 0], 'A_toro', 4 * PI * PI * R * r, CSS.cyan, { unit: ' u²' });
          drawVarLabel([0, cy - rv - 1.02, 0], 'V_toro', 2 * PI * PI * R * r * r, CSS.emerald, { unit: ' u³' });
          return true;
        }

        // ==================== AMPLIACIÓN BLOQUE 4 (te-24 a te-38) ====================
        case 'es_tales_espacio': {
          const a = pval('a', 3), b = pval('b', 4.5), c = pval('c', 4);
          const d = Number.isFinite(p.d) && p.d > 0 ? p.d : (c * b) / Math.max(0.2, a);
          const r = clamp(a / Math.max(0.2, a + b), 0.25, 0.75);
          const y1 = 1.65, y3 = -1.25, y2 = y1 + (y3 - y1) * r;
          [y1, y2, y3].forEach((y, i) => {
            addPlane3D([[-2.5, y, -1.5], [2.5, y, -1.5], [2.5, y, 1.5], [-2.5, y, 1.5]], [COL.blue, COL.emerald, COL.cyan][i], COL.blueEdge, 0.14, 0.02);
            addLbl([-2.65, y + 0.15, 1.4], ['P₁', 'P₂', 'P₃'][i], CSS.blue);
          });
          const A = [-1.5, y1, 0.5], C = [-0.7, y3, -0.6], B = lerp3(A, C, r);
          const D = [0.7, y1, -0.4], F = [1.65, y3, 0.65], E = lerp3(D, F, r);
          addSeg(A, B, COL.amber, 0.038);
          addSeg(B, C, COL.rose, 0.038);
          addSeg(D, E, COL.emerald, 0.038);
          addSeg(E, F, COL.cyan, 0.038);
          [[A, 'A'], [B, 'B'], [C, 'C'], [D, 'D'], [E, 'E'], [F, 'F']].forEach(([pt, nm]) => {
            addDot(pt, COL.amber, 0.08);
            addLbl([pt[0] - 0.24, pt[1] + 0.18, pt[2]], nm, CSS.amber);
          });
          drawVarLabel(mid3(A, B, -0.38, 0, 0), 'AB', a, CSS.amber);
          drawVarLabel(mid3(B, C, -0.38, 0, 0), 'BC', b, CSS.rose);
          drawVarLabel(mid3(D, E, 0.38, 0, 0), 'DE', c, CSS.emerald);
          drawVarLabel(mid3(E, F, 0.38, 0, 0), 'EF', d, CSS.cyan);
          return true;
        }

        case 'es_rectas_alabeadas': {
          const d = pval('d', 3), deg = clamp(pval('angle', 50), 20, 85);
          const rad = deg * (PI / 180);
          const y1 = -0.65, y2 = 1.05;
          const M = [0, y1, 0], N = [0, y2, 0];
          const L1a = [-2.2, y1, 0], L1b = [2.2, y1, 0];
          const dx2 = 2.1 * Math.cos(rad), dz2 = 2.1 * Math.sin(rad);
          const L2a = [-dx2, y2, -dz2], L2b = [dx2, y2, dz2];
          const L2pa = [-dx2, y1, -dz2], L2pb = [dx2, y1, dz2];
          addPlane3D([[-2.4, y1, -1.7], [2.4, y1, -1.7], [2.4, y1, 1.7], [-2.4, y1, 1.7]], COL.blue, COL.muted, 0.12, 0.018);
          addSeg(L1a, L1b, COL.blueEdge, 0.036);
          addSeg(L2a, L2b, COL.cyan, 0.036);
          addSeg(L2pa, L2pb, COL.amber, 0.026, true);
          addSeg(M, N, COL.rose, 0.04);
          addRightSq3D(M, N, L1b, 0.24, COL.emerald);
          addRightSq3D(N, M, L2b, 0.24, COL.emerald);
          addDot(M, COL.amber, 0.085);
          addDot(N, COL.rose, 0.085);
          addAng(M, [1, 0, 0], [Math.cos(rad), 0, Math.sin(rad)], deg, { symbolicText: 'θ', radius: 0.72, color: COL.amber, colorCss: CSS.amber });
          addLbl([2.25, y1 + 0.18, 0], 'L₁', CSS.blue);
          addLbl([dx2 + 0.18, y2 + 0.18, dz2], 'L₂', CSS.cyan);
          addLbl([dx2 + 0.18, y1 + 0.16, dz2], "L₂'", CSS.amber);
          addLbl([-0.24, y1 - 0.2, 0.15], 'M (O)', CSS.amber);
          addLbl([-0.22, y2 + 0.22, 0], 'N', CSS.rose);
          drawVarLabel([0.28, (y1 + y2) * 0.5, 0], 'd', d, CSS.rose);
          return true;
        }

        case 'es_triedro_trirrectangulo': {
          const a = pval('a', 3), b = pval('b', 4), c = pval('c', 6);
          const sc = 2.8 / Math.max(a, b, c, 1e-3);
          const av = a * sc, bv = b * sc, cv = c * sc;
          const O = [-0.95, -0.85, -0.75];
          const A = [O[0] + av, O[1], O[2]], B = [O[0], O[1] + bv, O[2]], C = [O[0], O[1], O[2] + cv];
          addPlane3D([O, A, B], COL.blue, COL.blueEdge, 0.14, 0.028);
          addPlane3D([O, B, C], COL.cyan, COL.blueEdge, 0.14, 0.028);
          addPlane3D([O, C, A], COL.emerald, COL.blueEdge, 0.14, 0.028);
          addPlane3D([A, B, C], COL.amber, COL.rose, 0.24, 0.032);
          addRightSq3D(O, A, B, 0.22, COL.emerald);
          addRightSq3D(O, B, C, 0.22, COL.emerald);
          addRightSq3D(O, C, A, 0.22, COL.emerald);
          const invH2 = 1 / (a * a) + 1 / (b * b) + 1 / (c * c);
          const hVal = 1 / Math.sqrt(Math.max(1e-6, invH2));
          const invH2v = 1 / (av * av) + 1 / (bv * bv) + 1 / (cv * cv);
          const hv2 = 1 / invH2v;
          const H = [O[0] + hv2 / av, O[1] + hv2 / bv, O[2] + hv2 / cv];
          addSeg(O, H, COL.rose, 0.036, true);
          addRightSq3D(H, O, B, 0.18, COL.rose);
          addDot(O, COL.amber, 0.085);
          addDot(H, COL.rose, 0.075);
          const sAOB = (a * b) * 0.5, sBOC = (b * c) * 0.5, sCOA = (c * a) * 0.5;
          const sABC = Math.hypot(sAOB, sBOC, sCOA);
          addLbl([O[0] - 0.22, O[1] - 0.18, O[2]], 'O', CSS.amber);
          drawVarLabel(mid3(O, A, 0, -0.25, 0), 'a', a, CSS.blue);
          drawVarLabel(mid3(O, B, -0.28, 0, 0), 'b', b, CSS.cyan);
          drawVarLabel(mid3(O, C, -0.22, -0.18, 0.15), 'c', c, CSS.emerald);
          drawVarLabel(mid3(O, H, 0.25, 0.12, 0.15), 'h', hVal, CSS.rose);
          drawVarLabel([(A[0] + B[0] + C[0]) / 3 + 0.2, (A[1] + B[1] + C[1]) / 3 + 0.2, (A[2] + B[2] + C[2]) / 3], 'S_ABC', sABC, CSS.amber, { unit: ' u²' });
          drawVarLabel([(O[0] + A[0] + B[0]) / 3, (O[1] + A[1] + B[1]) / 3, O[2] - 0.12], 'S_AOB', sAOB, CSS.blue);
          drawVarLabel([O[0] - 0.15, (O[1] + B[1] + C[1]) / 3, (O[2] + B[2] + C[2]) / 3], 'S_BOC', sBOC, CSS.cyan);
          drawVarLabel([(O[0] + C[0] + A[0]) / 3, O[1] - 0.12, (O[2] + C[2] + A[2]) / 3], 'S_COA', sCOA, CSS.emerald);
          return true;
        }

        case 'es_cubo_secciones_notables': {
          const a = pval('a', 4);
          const av = 2.4, h = av * 0.5, cy = 0.2;
          addSolidMeshAndEdges(new THREE.BoxGeometry(av, av, av), COL.blue, COL.blueEdge, 0.1, [0, cy, 0]);
          const T1 = [h, cy - h, h], T2 = [h, cy + h, -h], T3 = [-h, cy + h, h];
          addPlane3D([T1, T2, T3], COL.amber, COL.amber, 0.28, 0.034);
          const H1 = [0, cy - h, h], H2 = [h, cy - h, 0], H3 = [h, cy, -h];
          const H4 = [0, cy + h, -h], H5 = [-h, cy + h, 0], H6 = [-h, cy, h];
          addPlane3D([H1, H2, H3, H4, H5, H6], COL.rose, COL.rose, 0.28, 0.034);
          drawVarLabel([h + 0.28, cy - h, 0], 'a', a, CSS.blue);
          drawVarLabel(mid3(T1, T3, -0.3, 0.25, 0.2), 'L_△', a * Math.SQRT2, CSS.amber);
          drawVarLabel([0.35, cy + 0.45, 0.2], 'A_△', (a * a * Math.sqrt(3)) * 0.5, CSS.amber, { unit: ' u²' });
          drawVarLabel(mid3(H1, H2, 0.25, -0.22, 0.2), 'L_hex', (a * Math.SQRT2) * 0.5, CSS.rose);
          drawVarLabel([-0.2, cy - 0.15, 0], 'A_hex', (3 * a * a * Math.sqrt(3)) * 0.25, CSS.rose, { unit: ' u²' });
          return true;
        }

        case 'es_octaedro_diedro_caras': {
          const a = pval('a', 4);
          const R = 1.9, cy = 0.2;
          const Vtop = [0, cy + R, 0], Vbot = [0, cy - R, 0];
          const P1 = [R, cy, 0], P2 = [0, cy, R], P3 = [-R, cy, 0], P4 = [0, cy, -R];
          addPlane3D([Vtop, P1, P2], COL.amber, COL.rose, 0.3, 0.034);
          addPlane3D([Vbot, P1, P2], COL.cyan, COL.rose, 0.3, 0.034);
          [[Vtop, P2, P3], [Vtop, P3, P4], [Vtop, P4, P1], [Vbot, P2, P3], [Vbot, P3, P4], [Vbot, P4, P1]].forEach((f) =>
            addPlane3D(f, COL.blue, COL.blueEdge, 0.12, 0.024)
          );
          const M = mid3(P1, P2);
          addSeg(Vtop, M, COL.rose, 0.032, true);
          addSeg(Vbot, M, COL.rose, 0.032, true);
          addAng(M, [Vtop[0] - M[0], Vtop[1] - M[1], Vtop[2] - M[2]], [Vbot[0] - M[0], Vbot[1] - M[1], Vbot[2] - M[2]], 109.47, { symbolicText: 'θ', radius: 0.45, color: COL.rose, colorCss: CSS.rose });
          const F1 = [(P3[0] + P4[0] + Vtop[0]) / 3, (P3[1] + P4[1] + Vtop[1]) / 3, (P3[2] + P4[2] + Vtop[2]) / 3];
          const F2 = [(P1[0] + P2[0] + Vbot[0]) / 3, (P1[1] + P2[1] + Vbot[1]) / 3, (P1[2] + P2[2] + Vbot[2]) / 3];
          addSeg(F1, F2, COL.emerald, 0.034, true);
          drawVarLabel(mid3(P1, P2, 0.25, 0, 0.25), 'a', a, CSS.blue);
          drawVarLabel(mid3(F1, F2, -0.35, 0.25, 0), 'd_caras', (a * Math.sqrt(6)) / 3, CSS.emerald);
          drawVarLabel([0.22, cy - 0.25, 0], 'r', (a * Math.sqrt(6)) / 6, CSS.emerald);
          return true;
        }

        case 'es_prisma_regular_casos': {
          const a = pval('a', 4), h = pval('h', 6);
          const hv = 2.2, y0 = 0.02;
          [[-2.7, 3, COL.blue, CSS.blue], [0.0, 4, COL.cyan, CSS.cyan], [2.7, 6, COL.emerald, CSS.emerald]].forEach(([cx, n, col, cssCol]) => {
            const rv = 0.72;
            const bot = [], top = [];
            for (let i = 0; i < n; i++) {
              const ang = (i / n) * PI * 2 + PI / n;
              bot.push([cx + rv * Math.cos(ang), y0, rv * Math.sin(ang)]);
              top.push([cx + rv * Math.cos(ang), y0 + hv, rv * Math.sin(ang)]);
            }
            addPlane3D(bot, col, COL.blueEdge, 0.26, 0.024);
            addPlane3D(top, col, COL.blueEdge, 0.24, 0.024);
            for (let i = 0; i < n; i++) {
              const ni = (i + 1) % n;
              addPlane3D([bot[i], bot[ni], top[ni], top[i]], col, COL.blueEdge, 0.18, 0.022);
            }
            addLbl([cx, y0 + hv + 0.42, 0], `n = ${n}`, cssCol);
          });
          drawVarLabel([-2.7, y0 - 0.34, 0.75], 'a', a, CSS.blue);
          drawVarLabel([0.0, y0 + 0.14, 0.75], 'A_B', a * a, CSS.cyan, { unit: ' u²' });
          drawVarLabel([3.65, y0 + hv * 0.5, 0], 'h', h, CSS.rose);
          return true;
        }

        case 'es_ortoedro_identidades': {
          const a = pval('a', 3), b = pval('b', 4), c = pval('c', 5);
          const sc = 2.8 / Math.max(a, b, c, 1e-3);
          const av = clamp(a * sc, 1.3, 2.8), bv = clamp(b * sc, 1.3, 2.4), cv = clamp(c * sc, 1.3, 2.5);
          const x0 = -av * 0.5, x1 = av * 0.5, y0 = -cv * 0.5 + 0.2, y1 = cv * 0.5 + 0.2, z0 = -bv * 0.5, z1 = bv * 0.5;
          addSolidMeshAndEdges(new THREE.BoxGeometry(av, cv, bv), COL.blue, COL.blueEdge, 0.1, [0, 0.2, 0]);
          addPlane3D([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], COL.amber, COL.amber, 0.22, 0.022);
          addPlane3D([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], COL.emerald, COL.emerald, 0.22, 0.022);
          addPlane3D([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], COL.cyan, COL.cyan, 0.22, 0.022);
          addSeg([x0, y0, z0], [x1, y1, z1], COL.rose, 0.04);
          addSeg([x0, y0, z0], [x1, y0, z1], COL.muted, 0.022, true);
          const dVal = Math.hypot(a, b, c);
          drawVarLabel([0, y0 - 0.25, z1 + 0.15], 'a', a, CSS.blue);
          drawVarLabel([x1 + 0.25, y0 - 0.15, 0], 'b', b, CSS.emerald);
          drawVarLabel([x0 - 0.28, (y0 + y1) * 0.5, z1], 'c', c, CSS.cyan);
          drawVarLabel([0.2, (y0 + y1) * 0.5 + 0.18, 0.1], 'd', dVal, CSS.rose);
          drawVarLabel([0, (y0 + y1) * 0.5, z1 + 0.1], 'S₁', a * c, CSS.amber);
          drawVarLabel([x1 + 0.1, (y0 + y1) * 0.5, 0], 'S₂', b * c, CSS.emerald);
          drawVarLabel([0, y1 + 0.2, 0], 'S₃', a * b, CSS.cyan);
          drawVarLabel([0, y0 - 0.65, 0], 'V', a * b * c, CSS.violet, { unit: ' u³' });
          drawVarLabel([0, y0 - 1.0, 0], 'A_T', 2 * (a * b + b * c + a * c), CSS.amber, { unit: ' u²' });
          return true;
        }

        case 'es_tronco_prisma_cuadrangular': {
          const a = pval('a', 3), b = pval('b', 4), c = pval('c', 6);
          const d = Math.max(0.5, a + c - b);
          const sc = 2.6 / Math.max(a, b, c, d, 1e-3);
          const y0 = -1.0;
          const B = [[-1.3, y0, 1.0], [1.3, y0, 1.0], [1.5, y0, -1.0], [-1.1, y0, -1.0]];
          const hs = [a * sc, b * sc, c * sc, d * sc];
          const T = B.map((pt, i) => [pt[0], y0 + hs[i], pt[2]]);
          addPlane3D(B, COL.blue, COL.blueEdge, 0.2, 0.028);
          addPlane3D(T, COL.cyan, COL.rose, 0.24, 0.032);
          [0, 2].forEach((i) => addSeg(B[i], T[i], COL.rose, 0.036));
          [1, 3].forEach((i) => addSeg(B[i], T[i], COL.amber, 0.036));
          drawVarLabel(mid3(B[0], T[0], -0.28, 0, 0.15), 'a', a, CSS.rose);
          drawVarLabel(mid3(B[1], T[1], 0.28, 0, 0.15), 'b', b, CSS.amber);
          drawVarLabel(mid3(B[2], T[2], 0.28, 0, -0.15), 'c', c, CSS.rose);
          drawVarLabel(mid3(B[3], T[3], -0.28, 0, -0.15), 'd', d, CSS.amber);
          addLbl([0, y0 - 0.3, 1.15], 'A_B', CSS.blue);
          addLbl([0, y0 + Math.max(...hs) + 0.35, 0], 'V = A_B · (a + c)/2', CSS.emerald);
          return true;
        }

        case 'es_tronco_prisma_arista_nula': {
          const a = pval('a', 6), b = pval('b', 4);
          const sc = 2.4 / Math.max(a, b, 1e-3);
          const y0 = -1.0;
          const B1 = [[-2.3, y0, 0.9], [-0.5, y0, 0.9], [-1.4, y0, -1.0]];
          const T1 = [[-2.3, y0 + a * sc, 0.9], [-0.5, y0 + b * sc, 0.9], [-1.4, y0, -1.0]];
          addPlane3D(B1, COL.blue, COL.blueEdge, 0.2, 0.026);
          addPlane3D(T1, COL.amber, COL.rose, 0.24, 0.03);
          addSeg(B1[0], T1[0], COL.rose, 0.036);
          addSeg(B1[1], T1[1], COL.cyan, 0.036);
          const B2 = [[0.5, y0, 0.9], [2.3, y0, 0.9], [1.4, y0, -1.0]];
          const T2apex = [0.5, y0 + a * sc, 0.9];
          addPlane3D(B2, COL.blue, COL.blueEdge, 0.2, 0.026);
          addPlane3D([B2[1], B2[2], T2apex], COL.emerald, COL.emerald, 0.24, 0.03);
          addSeg(B2[0], T2apex, COL.rose, 0.036);
          addSeg(B2[1], T2apex, COL.blueEdge, 0.026);
          addSeg(B2[2], T2apex, COL.blueEdge, 0.026);
          drawVarLabel(mid3(B1[0], T1[0], -0.28, 0, 0), 'a', a, CSS.rose);
          drawVarLabel(mid3(B1[1], T1[1], 0.28, 0, 0), 'b', b, CSS.cyan);
          addLbl([-1.4, y0 - 0.28, -1.1], 'c = 0', CSS.amber);
          drawVarLabel(mid3(B2[0], T2apex, -0.26, 0, 0), 'a', a, CSS.rose);
          addLbl([1.6, y0 - 0.28, 0.1], 'b = c = 0', CSS.emerald);
          addLbl([0, y0 - 0.65, 0], 'A_B · (a + b)/3  |  A_B · a/3', CSS.violet);
          return true;
        }

        case 'es_paralelepipedo_oblicuo': {
          const aL = pval('h', 5), deg = clamp(pval('angle', 60), 25, 80);
          const rad = deg * (PI / 180);
          const hVal = aL * Math.sin(rad);
          const lv = 2.4, dx = lv * Math.cos(rad), hv = lv * Math.sin(rad), y0 = -1.0;
          const B = [[-1.6, y0, 0.85], [0.5, y0, 0.85], [0.8, y0, -0.85], [-1.3, y0, -0.85]];
          const T = B.map(pt => [pt[0] + dx, y0 + hv, pt[2]]);
          addPlane3D(B, COL.blue, COL.blueEdge, 0.22, 0.028);
          addPlane3D(T, COL.cyan, COL.blueEdge, 0.22, 0.028);
          for (let i = 0; i < 4; i++) addSeg(B[i], T[i], COL.blueEdge, 0.03);
          const Hfoot = [T[1][0], y0, T[1][2]];
          addSeg(B[1], Hfoot, COL.muted, 0.022, true);
          addSeg(T[1], Hfoot, COL.rose, 0.034, true);
          addRightSq3D(Hfoot, T[1], B[1], 0.2, COL.emerald);
          addAng(B[1], [1, 0, 0], [T[1][0] - B[1][0], T[1][1] - B[1][1], 0], deg, { symbolicText: 'α', radius: 0.55, color: COL.amber, colorCss: CSS.amber });
          drawVarLabel(mid3(B[1], T[1], -0.25, 0.2, 0), 'a_L', aL, CSS.blue);
          drawVarLabel(mid3(T[1], Hfoot, 0.3, 0, 0), 'h', hVal, CSS.rose);
          addLbl([-0.5, y0 - 0.3, 1.0], 'A_B', CSS.blue);
          addLbl([0, y0 - 0.65, 0], 'V = A_B · a_L · sen α', CSS.emerald);
          return true;
        }

        case 'es_cilindro_desarrollo_helice': {
          const r = pval('r', 2.5), h = pval('h', 6);
          const rv = 1.05, hv = 2.4, cx = -1.45, y0 = -1.0;
          addSolidMeshAndEdges(new THREE.CylinderGeometry(rv, rv, hv, 40, 1, false), COL.blue, COL.blueEdge, 0.16, [cx, y0 + hv * 0.5, 0]);
          const nPts = 56;
          for (let i = 0; i < nPts; i++) {
            const t1 = (i / nPts) * PI * 2, t2 = ((i + 1) / nPts) * PI * 2;
            const p1 = [cx + rv * Math.cos(t1), y0 + hv * (i / nPts), rv * Math.sin(t1)];
            const p2 = [cx + rv * Math.cos(t2), y0 + hv * ((i + 1) / nPts), rv * Math.sin(t2)];
            addSeg(p1, p2, COL.rose, 0.032);
          }
          const W = 2.6, D1 = [0.15, y0, 0], D2 = [0.15 + W, y0, 0], D3 = [0.15 + W, y0 + hv, 0], D4 = [0.15, y0 + hv, 0];
          addPlane3D([D1, D2, D3, D4], COL.emerald, COL.emerald, 0.22, 0.028);
          addSeg(D1, D3, COL.rose, 0.036, true);
          const Lmin = Math.hypot(2 * PI * r, h);
          drawVarLabel([cx + rv * 0.5, y0 - 0.28, 0.2], 'r', r, CSS.blue);
          drawVarLabel([D2[0] + 0.3, y0 + hv * 0.5, 0], 'h', h, CSS.emerald);
          drawVarLabel([(D1[0] + D2[0]) * 0.5, y0 - 0.3, 0], '2πr', 2 * PI * r, CSS.emerald);
          drawVarLabel(mid3(D1, D3, -0.25, 0.22, 0), 'L_mín', Lmin, CSS.rose);
          drawVarLabel([(D1[0] + D2[0]) * 0.5, y0 + hv + 0.3, 0], 'A_L', 2 * PI * r * h, CSS.amber, { unit: ' u²' });
          return true;
        }

        case 'es_cuna_cilindrica': {
          const r = pval('r', 3), h = pval('h', 5);
          const rv = 1.65, hv = 2.2, y0 = -0.9;
          const nS = 28;
          const basePts = [], topPts = [];
          for (let i = 0; i <= nS; i++) {
            const ang = (i / nS) * PI;
            const x = rv * Math.cos(ang), z = rv * Math.sin(ang);
            basePts.push([x, y0, z]);
            topPts.push([x, y0 + hv * Math.sin(ang), z]);
          }
          const wallPts = [], wallTris = [];
          for (let i = 0; i <= nS; i++) { wallPts.push(basePts[i]); wallPts.push(topPts[i]); }
          for (let i = 0; i < nS; i++) {
            const b0 = i * 2, t0 = i * 2 + 1, b1 = (i + 1) * 2, t1 = (i + 1) * 2 + 1;
            wallTris.push([b0, b1, t1], [b0, t1, t0]);
          }
          const wallMesh = new THREE.Mesh(
            buildIndexedGeometry(THREE, wallPts, wallTris),
            new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          wallMesh.renderOrder = 2;
          g.add(wallMesh);
          addPlane3D(basePts, COL.blue, COL.blueEdge, 0.22, 0.026);
          addPlane3D(topPts, COL.amber, COL.rose, 0.28, 0.032);
          const O = [0, y0, 0], F = [0, y0, rv], Tmax = [0, y0 + hv, rv];
          addSeg(F, Tmax, COL.rose, 0.036);
          addRightSq3D(F, Tmax, O, 0.2, COL.emerald);
          drawVarLabel([rv * 0.5, y0 - 0.28, 0], 'r', r, CSS.blue);
          drawVarLabel([0.28, y0 + hv * 0.5, rv], 'h', h, CSS.rose);
          drawVarLabel([-0.9, y0 + hv * 0.55, rv * 0.6], 'A_L', 2 * r * h, CSS.cyan, { unit: ' u²' });
          drawVarLabel([0, y0 - 0.68, 0], 'V', (2 / 3) * r * r * h, CSS.amber, { unit: ' u³' });
          return true;
        }

        case 'es_tronco_cilindro_nula': {
          const r = pval('r', 3), gM = pval('a', 6), deg = clamp(pval('angle', 45), 20, 70);
          const rv = 1.35, hv = 2.5, y0 = -1.0, nS = 36;
          const bot = [], top = [];
          for (let i = 0; i < nS; i++) {
            const ang = (i / nS) * PI * 2;
            const x = rv * Math.cos(ang), z = rv * Math.sin(ang);
            const tFrac = (1 + Math.cos(ang)) * 0.5;
            bot.push([x, y0, z]);
            top.push([x, y0 + hv * tFrac, z]);
          }
          addPlane3D(bot, COL.blue, COL.blueEdge, 0.22, 0.026);
          addPlane3D(top, COL.amber, COL.rose, 0.28, 0.032);
          addSeg(bot[0], top[0], COL.rose, 0.038);
          addSeg([0, y0, 0], [0, y0 + hv * 0.5, 0], COL.emerald, 0.032, true);
          const Pzero = bot[nS / 2];
          addAng(Pzero, [1, 0, 0], [top[0][0] - Pzero[0], top[0][1] - Pzero[1], 0], deg, { symbolicText: 'θ', radius: 0.65, color: COL.amber, colorCss: CSS.amber });
          drawVarLabel([rv * 0.5, y0 - 0.26, 0.15], 'r', r, CSS.blue);
          drawVarLabel([rv + 0.34, y0 + hv * 0.5, 0], 'g_M', gM, CSS.rose);
          addLbl([Pzero[0] - 0.42, y0 + 0.16, 0], 'g_m = 0', CSS.cyan);
          drawVarLabel([-0.26, y0 + hv * 0.28, 0], 'e', gM * 0.5, CSS.emerald);
          drawVarLabel([0, y0 + hv * 0.68, 0], 'A_elipse', (PI * r * r) / Math.cos(deg * PI / 180), CSS.amber, { unit: ' u²' });
          drawVarLabel([0, y0 - 0.68, 0], 'V', PI * r * r * gM * 0.5, CSS.violet, { unit: ' u³' });
          return true;
        }

        case 'es_cilindro_hueco': {
          let R = pval('R', 5), r = pval('r', 3);
          if (R <= r) R = r + 1.5;
          const h = pval('h', 6);
          const Rv = 1.65, rv = clamp((r / R) * Rv, 0.45, Rv - 0.35), hv = 2.4, cy = 0.15;
          addSolidMeshAndEdges(new THREE.CylinderGeometry(Rv, Rv, hv, 48, 1, true), COL.blue, COL.blueEdge, 0.16, [0, cy, 0]);
          addSolidMeshAndEdges(new THREE.CylinderGeometry(rv, rv, hv, 40, 1, true), COL.amber, COL.rose, 0.22, [0, cy, 0]);
          [cy + hv * 0.5, cy - hv * 0.5].forEach((yy) => {
            const ring = new THREE.Mesh(
              new THREE.RingGeometry(rv, Rv, 48),
              new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
            );
            ring.position.set(0, yy, 0);
            ring.rotation.x = PI * 0.5;
            g.add(ring);
          });
          const yTop = cy + hv * 0.5;
          addSeg([0, yTop, 0], [Rv, yTop, 0], COL.blueEdge, 0.032);
          addSeg([0, yTop, 0], [-rv, yTop, 0], COL.rose, 0.032);
          addDot([0, yTop, 0], COL.amber, 0.07);
          drawVarLabel([Rv * 0.65, yTop + 0.28, 0], 'R', R, CSS.blue);
          drawVarLabel([-rv * 0.55, yTop + 0.28, 0], 'r', r, CSS.rose);
          drawVarLabel([-Rv - 0.36, cy, 0], 'h', h, CSS.emerald);
          drawVarLabel([Rv + 1.05, cy + 0.35, 0], 'V', PI * (R * R - r * r) * h, CSS.cyan, { unit: ' u³' });
          drawVarLabel([Rv + 1.05, cy - 0.35, 0], 'A_T', 2 * PI * (R + r) * (h + R - r), CSS.amber, { unit: ' u²' });
          return true;
        }

        case 'es_cilindro_seccion_paralela': {
          const R = pval('R', 5), d = clamp(pval('d', 3), 0.3, R - 0.3), h = pval('h', 6);
          const Rv = 1.65, dv = (d / R) * Rv, hv = 2.4, y0 = -0.95;
          const halfC = Math.sqrt(Math.max(0.05, Rv * Rv - dv * dv));
          addSolidMeshAndEdges(new THREE.CylinderGeometry(Rv, Rv, hv, 48, 1, false), COL.blue, COL.blueEdge, 0.14, [0, y0 + hv * 0.5, 0]);
          const S1 = [-halfC, y0, dv], S2 = [halfC, y0, dv], S3 = [halfC, y0 + hv, dv], S4 = [-halfC, y0 + hv, dv];
          addPlane3D([S1, S2, S3, S4], COL.amber, COL.rose, 0.3, 0.034);
          const O = [0, y0, 0], M = [0, y0, dv];
          addSeg([0, y0, 0], [0, y0 + hv, 0], COL.muted, 0.022, true);
          addSeg(O, M, COL.emerald, 0.032, true);
          addSeg(O, S2, COL.cyan, 0.028);
          addRightSq3D(M, O, S2, 0.18, COL.emerald);
          const cVal = 2 * Math.sqrt(Math.max(0.01, R * R - d * d));
          drawVarLabel(mid3(O, S2, 0.25, -0.22, 0), 'R', R, CSS.cyan);
          drawVarLabel(mid3(O, M, -0.22, -0.18, 0), 'd', d, CSS.emerald);
          drawVarLabel([halfC + 0.32, y0 + hv * 0.5, dv], 'h', h, CSS.rose);
          drawVarLabel([0, y0 - 0.28, dv + 0.15], 'c', cVal, CSS.rose);
          drawVarLabel([0, y0 + hv * 0.55, dv + 0.1], 'A_sec', cVal * h, CSS.amber, { unit: ' u²' });
          return true;
        }

        // ==================== AMPLIACIÓN BLOQUE 4 (te-39 a te-48) ====================
        case 'es_tetraedro_triedro_comun': {
          const a2 = pval('a', 4), b2 = pval('b', 5), c2 = pval('c', 6);
          const kA = 0.55, kB = 0.62, kC = 0.52;
          const a1 = a2 * kA, b1 = b2 * kB, c1 = c2 * kC;
          const O = [-1.15, -0.95, -0.85];
          const A2 = [O[0] + 2.6, O[1] + 0.2, O[2] + 0.4];
          const B2 = [O[0] + 0.6, O[1] + 2.5, O[2] + 0.3];
          const C2 = [O[0] + 0.8, O[1] + 0.3, O[2] + 2.5];
          const A1 = lerp3(O, A2, kA), B1 = lerp3(O, B2, kB), C1 = lerp3(O, C2, kC);
          addPlane3D([A2, B2, C2], COL.blue, COL.blueEdge, 0.13, 0.024);
          [A2, B2, C2].forEach((pt) => addSeg(O, pt, COL.blueEdge, 0.028));
          addPlane3D([O, A1, B1], COL.amber, COL.rose, 0.22, 0.03);
          addPlane3D([O, B1, C1], COL.amber, COL.rose, 0.22, 0.03);
          addPlane3D([A1, B1, C1], COL.rose, COL.rose, 0.3, 0.034);
          addDot(O, COL.amber, 0.09);
          addLbl([O[0] - 0.22, O[1] - 0.18, O[2]], 'O', CSS.amber);
          drawVarLabel(mid3(O, A1, 0, -0.25, 0.1), 'a₁', a1, CSS.rose);
          drawVarLabel(mid3(O, B1, -0.28, 0, 0), 'b₁', b1, CSS.rose);
          drawVarLabel(mid3(O, C1, -0.22, -0.18, 0.15), 'c₁', c1, CSS.rose);
          drawVarLabel(mid3(A1, A2, 0.15, -0.22, 0), 'a₂', a2, CSS.blue);
          drawVarLabel(mid3(B1, B2, -0.25, 0.1, 0), 'b₂', b2, CSS.blue);
          drawVarLabel(mid3(C1, C2, 0.1, -0.22, 0.18), 'c₂', c2, CSS.blue);
          addLbl([(A1[0] + B1[0] + C1[0]) / 3, (A1[1] + B1[1] + C1[1]) / 3, (A1[2] + B1[2] + C1[2]) / 3], 'V₁', CSS.rose);
          addLbl([(A2[0] + B2[0] + C2[0]) / 3 + 0.25, (A2[1] + B2[1] + C2[1]) / 3, (A2[2] + B2[2] + C2[2]) / 3], 'V₂', CSS.blue);
          return true;
        }

        case 'es_piramide_pie_altura': {
          const a = pval('a', 5), h = pval('h', 4), deg = clamp(pval('angle', 60), 30, 78);
          const y0 = -0.95, hv = 2.3, rv = 1.65;
          const B1 = [-rv, y0, rv * 0.75], B2 = [rv, y0, rv * 0.75], B3 = [0, y0, -rv * 0.95];
          const H = [0, y0, 0], V = [0, y0 + hv, 0];
          const M = mid3(B1, B2);
          addPlane3D([B1, B2, B3], COL.blue, COL.blueEdge, 0.2, 0.028);
          addPlane3D([B1, B2, V], COL.amber, COL.blueEdge, 0.16, 0.028);
          addPlane3D([B2, B3, V], COL.blue, COL.blueEdge, 0.14, 0.028);
          addPlane3D([B3, B1, V], COL.blue, COL.blueEdge, 0.14, 0.028);
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(rv * 0.56, 0.02, 8, 48),
            new THREE.MeshBasicMaterial({ color: COL.emerald })
          );
          ring.position.set(0, y0 + 0.01, 0);
          ring.rotation.x = PI * 0.5;
          g.add(ring);
          addSeg(V, H, COL.rose, 0.034, true);
          addSeg(H, M, COL.emerald, 0.028, true);
          addSeg(V, M, COL.amber, 0.036);
          addRightSq3D(H, V, M, 0.2, COL.emerald);
          addDot(H, COL.rose, 0.085);
          addAng(M, [H[0] - M[0], H[1] - M[1], H[2] - M[2]], [V[0] - M[0], V[1] - M[1], V[2] - M[2]], deg, { symbolicText: 'θ', radius: 0.48, color: COL.amber, colorCss: CSS.amber });
          addLbl([0.28, y0 - 0.22, -0.2], 'H (O / I)', CSS.rose);
          drawVarLabel([-0.26, y0 + hv * 0.55, 0], 'h', h, CSS.rose);
          const aB = (a * a * Math.sqrt(3)) * 0.25;
          drawVarLabel([-rv * 0.7, y0 - 0.3, 0.7], 'A_B', aB, CSS.blue, { unit: ' u²' });
          drawVarLabel([rv * 0.7, y0 + hv * 0.45, 0.5], 'A_L', aB / Math.cos(deg * PI / 180), CSS.amber, { unit: ' u²' });
          return true;
        }

        case 'es_prismatoide': {
          const a = pval('a', 5), b = pval('b', 3), h = pval('h', 4);
          const y0 = -1.0, hv = 2.4, r1 = 1.65, r2 = 1.15;
          const B1 = [], B2 = [];
          for (let i = 0; i < 4; i++) {
            const aBot = (i / 4) * PI * 2 + PI / 4;
            const aTop = (i / 4) * PI * 2;
            B1.push([r1 * Math.cos(aBot), y0, r1 * Math.sin(aBot)]);
            B2.push([r2 * Math.cos(aTop), y0 + hv, r2 * Math.sin(aTop)]);
          }
          addPlane3D(B1, COL.blue, COL.blueEdge, 0.22, 0.028);
          addPlane3D(B2, COL.cyan, COL.cyan, 0.24, 0.028);
          for (let i = 0; i < 4; i++) {
            const ni = (i + 1) % 4;
            addSeg(B1[i], B2[i], COL.blueEdge, 0.026);
            addSeg(B1[ni], B2[i], COL.blueEdge, 0.024);
          }
          const Sm = [];
          for (let i = 0; i < 4; i++) {
            const ni = (i + 1) % 4;
            Sm.push(mid3(B1[i], B2[i]));
            Sm.push(mid3(B1[ni], B2[i]));
          }
          addPlane3D(Sm, COL.amber, COL.rose, 0.32, 0.032);
          addSeg([0, y0, 0], [0, y0 + hv, 0], COL.rose, 0.03, true);
          addRightSq3D([0, y0, 0], [0, y0 + hv, 0], B1[0], 0.2, COL.emerald);
          const b1Area = a * a, b2Area = b * b, smArea = ((a + b) * 0.5) ** 2;
          drawVarLabel([-0.26, y0 + hv * 0.28, 0], 'h', h, CSS.rose);
          drawVarLabel([0, y0 - 0.35, r1 * 0.7], 'B₁', b1Area, CSS.blue, { unit: ' u²' });
          drawVarLabel([0, y0 + hv + 0.3, 0], 'B₂', b2Area, CSS.cyan, { unit: ' u²' });
          drawVarLabel([r1 * 0.95, y0 + hv * 0.5, 0], 'S_m', smArea, CSS.amber, { unit: ' u²' });
          drawVarLabel([0, y0 - 0.72, 0], 'V', (h / 6) * (b1Area + b2Area + 4 * smArea), CSS.emerald, { unit: ' u³' });
          return true;
        }

        case 'es_cono_oblicuo_seccion': {
          const r = pval('r', 4), d = clamp(pval('d', 2), 0.3, r - 0.3), h = pval('h', 5);
          const rv = 1.15, hv = 2.2, y0 = -0.95;
          const cx1 = -1.45, V1 = [cx1 + 0.95, y0 + hv, 0], H1 = [cx1 + 0.95, y0, 0];
          const nS = 32, base1 = [];
          for (let i = 0; i < nS; i++) {
            const ang = (i / nS) * PI * 2;
            base1.push([cx1 + rv * Math.cos(ang), y0, rv * Math.sin(ang)]);
          }
          addPlane3D(base1, COL.blue, COL.blueEdge, 0.22, 0.026);
          for (let i = 0; i < nS; i += 4) addSeg(base1[i], V1, COL.blueEdge, 0.02);
          addSeg(V1, H1, COL.rose, 0.032, true);
          addSeg([cx1, y0, 0], H1, COL.muted, 0.02, true);
          addRightSq3D(H1, V1, [cx1, y0, 0], 0.18, COL.emerald);
          const cx2 = 1.45, V2 = [cx2, y0 + hv, 0], O2 = [cx2, y0, 0];
          addSolidMeshAndEdges(new THREE.CylinderGeometry(0.01, rv, hv, 40, 1, false), COL.blue, COL.blueEdge, 0.14, [cx2, y0 + hv * 0.5, 0]);
          const dv = (d / r) * rv, halfC = Math.sqrt(Math.max(0.04, rv * rv - dv * dv));
          const P1 = [cx2 - halfC, y0, dv], P2 = [cx2 + halfC, y0, dv], M = [cx2, y0, dv];
          addPlane3D([P1, P2, V2], COL.amber, COL.rose, 0.32, 0.034);
          addSeg(O2, M, COL.emerald, 0.03, true);
          addSeg(V2, M, COL.rose, 0.03);
          addRightSq3D(M, O2, P2, 0.16, COL.emerald);
          const cVal = 2 * Math.sqrt(Math.max(0.01, r * r - d * d)), asVal = Math.hypot(h, d);
          addLbl([cx1, y0 - 0.3, rv * 0.8], 'A_B', CSS.blue);
          drawVarLabel([V1[0] + 0.28, y0 + hv * 0.5, 0], 'h', h, CSS.rose);
          drawVarLabel(mid3(O2, M, -0.22, -0.18, 0), 'd', d, CSS.emerald);
          drawVarLabel([cx2, y0 - 0.28, dv + 0.15], 'c', cVal, CSS.rose);
          drawVarLabel(mid3(V2, M, 0.28, 0.1, 0.12), 'a_s', asVal, CSS.amber);
          drawVarLabel([cx2 + 0.95, y0 + hv * 0.55, dv], 'A_sec', (cVal * asVal) * 0.5, CSS.amber, { unit: ' u²' });
          drawVarLabel([cx1, y0 - 0.68, 0], 'V', (PI * r * r * h) / 3, CSS.violet, { unit: ' u³' });
          return true;
        }

        case 'es_tronco_cono_esfera': {
          let R = pval('R', 4), r = pval('r', 1.5);
          if (R <= r) R = r + 1.2;
          const gVal = R + r, hVal = 2 * Math.sqrt(R * r), reVal = Math.sqrt(R * r);
          const sc = 1.75 / R;
          const Rv = R * sc, rv = r * sc, hv = hVal * sc, rev = reVal * sc;
          const y0 = -hv * 0.5 + 0.15;
          addSolidMeshAndEdges(new THREE.CylinderGeometry(rv, Rv, hv, 48, 1, false), COL.blue, COL.blueEdge, 0.15, [0, y0 + hv * 0.5, 0]);
          const sph = new THREE.Mesh(
            new THREE.SphereGeometry(rev, 36, 24),
            new THREE.MeshBasicMaterial({ color: COL.amber, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          sph.position.set(0, y0 + hv * 0.5, 0);
          g.add(sph);
          const O = [0, y0 + hv * 0.5, 0];
          const tFrac = (R - r) / (R + r);
          const xTan = Rv - (Rv - rv) * (0.5 * (1 - tFrac) + 0.5 * (r / R));
          const Tlat = [rev * (hv * 0.5 / ((Rv + rv) * 0.5)), O[1] + rev * ((Rv - rv) / (Rv + rv)), 0];
          addSeg([0, y0, 0], [0, y0 + hv, 0], COL.emerald, 0.026, true);
          addSeg(O, Tlat, COL.rose, 0.034);
          addSeg([rv, y0 + hv, 0], [Rv, y0, 0], COL.amber, 0.038);
          addDot([0, y0, 0], COL.rose, 0.075);
          addDot([0, y0 + hv, 0], COL.rose, 0.075);
          addDot(Tlat, COL.rose, 0.08);
          addDot(O, COL.amber, 0.075);
          drawVarLabel([Rv * 0.5, y0 - 0.28, 0.15], 'R', R, CSS.blue);
          drawVarLabel([rv * 0.5, y0 + hv + 0.26, 0.15], 'r', r, CSS.cyan);
          drawVarLabel(mid3([rv, y0 + hv, 0], [Rv, y0, 0], 0.32, 0.1, 0), 'g', gVal, CSS.amber);
          drawVarLabel([-0.26, y0 + hv * 0.5, 0], 'h', hVal, CSS.emerald);
          drawVarLabel(mid3(O, Tlat, 0.12, 0.2, 0), 'r_e', reVal, CSS.rose);
          return true;
        }

        case 'es_cono_esferas_ins_circ': {
          const r = pval('r', 3), h = pval('h', 4);
          const gVal = Math.hypot(r, h);
          const reVal = (r * h) / (r + gVal), ReVal = (gVal * gVal) / (2 * h);
          const sc = 2.4 / Math.max(h, 2 * ReVal, 1e-3);
          const rv = r * sc, hv = h * sc, rev = reVal * sc, Rev = ReVal * sc;
          const y0 = -hv * 0.45;
          addSolidMeshAndEdges(new THREE.CylinderGeometry(0.01, rv, hv, 40, 1, false), COL.blue, COL.blueEdge, 0.16, [0, y0 + hv * 0.5, 0]);
          const sphIn = new THREE.Mesh(
            new THREE.SphereGeometry(rev, 32, 20),
            new THREE.MeshBasicMaterial({ color: COL.emerald, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          sphIn.position.set(0, y0 + rev, 0);
          g.add(sphIn);
          const cyOut = y0 + hv - Rev;
          const sphOut = new THREE.Mesh(
            new THREE.SphereGeometry(Rev, 36, 24),
            new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false })
          );
          sphOut.position.set(0, cyOut, 0);
          g.add(sphOut);
          const eq = new THREE.Mesh(new THREE.TorusGeometry(Rev, 0.018, 8, 48), new THREE.MeshBasicMaterial({ color: COL.cyan }));
          eq.position.set(0, cyOut, 0);
          eq.rotation.x = PI * 0.5;
          g.add(eq);
          addSeg([0, y0, 0], [0, y0 + hv, 0], COL.rose, 0.026, true);
          addSeg([0, y0 + rev, 0], [rev, y0 + rev, 0], COL.emerald, 0.032);
          addSeg([0, cyOut, 0], [-Rev, cyOut, 0], COL.cyan, 0.03);
          drawVarLabel([rv * 0.5, y0 - 0.25, 0.15], 'r', r, CSS.blue);
          drawVarLabel([-0.24, y0 + hv * 0.65, 0], 'h', h, CSS.rose);
          drawVarLabel([rv * 0.55 + 0.25, y0 + hv * 0.48, 0], 'g', gVal, CSS.amber);
          drawVarLabel([rev * 0.55, y0 + rev + 0.18, 0], 'r_e', reVal, CSS.emerald);
          drawVarLabel([-Rev * 0.55, cyOut + 0.2, 0], 'R_e', ReVal, CSS.cyan);
          return true;
        }

        case 'es_esfera_circulo_menor': {
          const R = pval('R', 5), d = clamp(pval('d', 3), 0.3, R - 0.3);
          const rVal = Math.sqrt(Math.max(0.01, R * R - d * d));
          const Rv = 1.95, dv = (d / R) * Rv, rv = (rVal / R) * Rv, cy = 0.2;
          const sph = new THREE.Mesh(
            new THREE.SphereGeometry(Rv, 40, 28),
            new THREE.MeshBasicMaterial({ color: COL.blue, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false })
          );
          sph.position.set(0, cy, 0);
          g.add(sph);
          const disc = new THREE.Mesh(
            new THREE.CircleGeometry(rv, 48),
            new THREE.MeshBasicMaterial({ color: COL.amber, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          disc.position.set(0, cy + dv, 0);
          disc.rotation.x = PI * 0.5;
          g.add(disc);
          const rim = new THREE.Mesh(new THREE.TorusGeometry(rv, 0.028, 10, 48), new THREE.MeshBasicMaterial({ color: COL.rose }));
          rim.position.set(0, cy + dv, 0);
          rim.rotation.x = PI * 0.5;
          g.add(rim);
          const O = [0, cy, 0], M = [0, cy + dv, 0], P = [rv, cy + dv, 0];
          addSeg(O, M, COL.emerald, 0.034);
          addSeg(M, P, COL.rose, 0.034);
          addSeg(O, P, COL.cyan, 0.036);
          addRightSq3D(M, O, P, 0.18, COL.emerald);
          addDot(O, COL.amber, 0.08);
          addDot(M, COL.emerald, 0.075);
          addDot(P, COL.rose, 0.075);
          addLbl([O[0] - 0.22, O[1] - 0.18, 0], 'O', CSS.amber);
          drawVarLabel([-0.24, cy + dv * 0.5, 0], 'd', d, CSS.emerald);
          drawVarLabel([rv * 0.5, cy + dv + 0.22, 0], 'r', rVal, CSS.rose);
          drawVarLabel(mid3(O, P, 0.26, -0.15, 0), 'R', R, CSS.cyan);
          drawVarLabel([0, cy - Rv - 0.42, 0], 'A_menor', PI * rVal * rVal, CSS.amber, { unit: ' u²' });
          return true;
        }

        case 'es_cascaron_esferico': {
          let R = pval('R', 5), r = pval('r', 3);
          if (R <= r) R = r + 1.5;
          const Rv = 1.95, rv = clamp((r / R) * Rv, 0.55, Rv - 0.35), cy = 0.2;
          const outer = new THREE.Mesh(
            new THREE.SphereGeometry(Rv, 40, 28, 0, PI * 1.5, 0, PI),
            new THREE.MeshBasicMaterial({ color: COL.blue, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          outer.position.set(0, cy, 0);
          g.add(outer);
          const inner = new THREE.Mesh(
            new THREE.SphereGeometry(rv, 32, 22, 0, PI * 1.5, 0, PI),
            new THREE.MeshBasicMaterial({ color: COL.amber, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          inner.position.set(0, cy, 0);
          g.add(inner);
          [0, PI * 1.5].forEach((aRot) => {
            const wall = new THREE.Mesh(
              new THREE.RingGeometry(rv, Rv, 40, 1, -PI * 0.5, PI),
              new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
            );
            wall.position.set(0, cy, 0);
            wall.rotation.y = -aRot + PI * 0.5;
            g.add(wall);
          });
          const O = [0, cy, 0];
          addSeg(O, [0, cy, Rv], COL.blueEdge, 0.032);
          addSeg(O, [rv, cy, 0], COL.amber, 0.032);
          addDot(O, COL.rose, 0.08);
          drawVarLabel([0, cy + 0.22, Rv * 0.65], 'R', R, CSS.blue);
          drawVarLabel([rv * 0.55, cy + 0.22, 0], 'r', r, CSS.amber);
          drawVarLabel([0, cy - Rv - 0.35, 0], 'V', (4 / 3) * PI * (R ** 3 - r ** 3), CSS.cyan, { unit: ' u³' });
          drawVarLabel([0, cy - Rv - 0.72, 0], 'A_ext', 4 * PI * R * R, CSS.blue, { unit: ' u²' });
          return true;
        }

        case 'es_arquimedes_cono_esfera_cilindro': {
          const R = pval('R', 3);
          const Rv = 1.45, hv = 2 * Rv, cy = 0.15;
          addSolidMeshAndEdges(new THREE.CylinderGeometry(Rv, Rv, hv, 48, 1, false), COL.blue, COL.blueEdge, 0.12, [0, cy, 0]);
          const sph = new THREE.Mesh(
            new THREE.SphereGeometry(Rv, 36, 24),
            new THREE.MeshBasicMaterial({ color: COL.amber, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          sph.position.set(0, cy, 0);
          g.add(sph);
          addSolidMeshAndEdges(new THREE.CylinderGeometry(0.01, Rv, hv, 40, 1, false), COL.rose, COL.rose, 0.28, [0, cy, 0]);
          addSeg([0, cy - Rv, 0], [Rv, cy - Rv, 0], COL.blueEdge, 0.03);
          addSeg([Rv, cy - Rv, 0], [Rv, cy + Rv, 0], COL.emerald, 0.028);
          const vCono = (2 / 3) * PI * R ** 3, vEsf = (4 / 3) * PI * R ** 3, vCil = 2 * PI * R ** 3;
          drawVarLabel([Rv * 0.5, cy - Rv - 0.26, 0.15], 'R', R, CSS.blue);
          drawVarLabel([Rv + 0.32, cy, 0], '2R', 2 * R, CSS.emerald);
          drawVarLabel([-1.85, cy + 0.7, 0], 'V_cono', vCono, CSS.rose, { unit: ' u³' });
          drawVarLabel([-1.85, cy, 0], 'V_esfera', vEsf, CSS.amber, { unit: ' u³' });
          drawVarLabel([-1.85, cy - 0.7, 0], 'V_cil', vCil, CSS.blue, { unit: ' u³' });
          drawVarLabel([1.95, cy + 0.35, 0], 'A_esfera', 4 * PI * R * R, CSS.amber, { unit: ' u²' });
          drawVarLabel([1.95, cy - 0.35, 0], 'A_L,cil', 4 * PI * R * R, CSS.blue, { unit: ' u²' });
          return true;
        }

        case 'es_centroides_notables_pappus': {
          const R = pval('R', 4);
          const ax = -2.2, Rv = 0.85;
          addSeg([ax, -1.8, 0], [ax, 2.2, 0], COL.muted, 0.03, true);
          // 1. Semicircunferencia (arco)
          const cy1 = 1.25, x1c = -0.7;
          addCircle2D(x1c, cy1, Rv, COL.amber, COL.amber, 0, 0.034, -PI * 0.5, PI);
          const G1 = [x1c + (2 * Rv) / PI, cy1, 0];
          addSeg([ax, cy1, 0], G1, COL.amber, 0.026, true);
          addRightSq3D([ax, cy1, 0], [ax, cy1 + 1, 0], G1, 0.16, COL.emerald);
          addDot(G1, COL.rose, 0.075);
          addLbl([G1[0] + 0.18, G1[1] + 0.18, 0], 'G', CSS.rose);
          drawVarLabel([(ax + x1c) * 0.5, cy1 - 0.22, 0], 'x̄_arco', (2 * R) / PI, CSS.amber);
          // 2. Semicírculo (área)
          const cy2 = -0.15, x2c = 0.65;
          const semiM = new THREE.Mesh(
            new THREE.CircleGeometry(Rv, 40, -PI * 0.5, PI),
            new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
          );
          semiM.position.set(x2c, cy2, 0);
          g.add(semiM);
          addCircle2D(x2c, cy2, Rv, COL.cyan, COL.cyan, 0, 0.03, -PI * 0.5, PI);
          addSeg([x2c, cy2 - Rv, 0], [x2c, cy2 + Rv, 0], COL.cyan, 0.028);
          const G2 = [x2c + (4 * Rv) / (3 * PI), cy2, 0];
          addSeg([ax, cy2, 0], G2, COL.cyan, 0.026, true);
          addRightSq3D([ax, cy2, 0], [ax, cy2 + 1, 0], G2, 0.16, COL.emerald);
          addDot(G2, COL.rose, 0.075);
          addLbl([G2[0] + 0.18, G2[1] + 0.18, 0], 'G', CSS.rose);
          drawVarLabel([(ax + x2c) * 0.5, cy2 - 0.22, 0], 'x̄_semi', (4 * R) / (3 * PI), CSS.cyan);
          drawVarLabel([x2c + Rv * 0.5, cy2 + Rv * 0.75, 0], 'R', R, CSS.cyan);
          // 3. Triángulo
          const P1 = [-1.1, -1.55, 0], P2 = [0.6, -1.65, 0], P3 = [-0.2, -0.9, 0];
          addPlane3D([P1, P2, P3], COL.emerald, COL.emerald, 0.26, 0.028);
          addSeg([ax, P1[1], 0], P1, COL.muted, 0.018, true);
          addSeg([ax, P2[1], 0], P2, COL.muted, 0.018, true);
          addSeg([ax, P3[1], 0], P3, COL.muted, 0.018, true);
          const d1 = P1[0] - ax, d2 = P2[0] - ax, d3 = P3[0] - ax;
          const G3 = [(P1[0] + P2[0] + P3[0]) / 3, (P1[1] + P2[1] + P3[1]) / 3, 0];
          addSeg([ax, G3[1], 0], G3, COL.emerald, 0.026, true);
          addRightSq3D([ax, G3[1], 0], [ax, G3[1] + 1, 0], G3, 0.16, COL.emerald);
          addDot(G3, COL.rose, 0.075);
          addLbl([G3[0] + 0.18, G3[1] + 0.16, 0], 'G', CSS.rose);
          drawVarLabel([(ax + P1[0]) * 0.5, P1[1] - 0.22, 0], 'x₁', d1, CSS.muted);
          drawVarLabel([P2[0] + 0.28, P2[1] - 0.18, 0], 'x₂', d2, CSS.muted);
          drawVarLabel([(ax + P3[0]) * 0.5, P3[1] + 0.18, 0], 'x₃', d3, CSS.muted);
          drawVarLabel([(ax + G3[0]) * 0.5, G3[1] + 0.16, 0], 'x̄_△', (d1 + d2 + d3) / 3, CSS.emerald);
          return true;
        }
      }
      return false;
    };

    const handledES = renderEspacio1012(String(cfg.graphKey || ''));

    /* ---------- 0C. COMPLEMENTO PLANA (tp3-01 a tp3-15) ---------- */
    const renderPlana3A = (gk) => {
      if (!gk || !gk.startsWith('gp_')) return false;
      const pval = (k, fb) => {
        const pv = p && p[k];
        if (Number.isFinite(pv) && pv > 0) return pv;
        const rv = raw && raw[k];
        if (Number.isFinite(rv) && rv > 0) return rv;
        return fb;
      };
      const u2 = (A, B) => {
        const dx = B[0] - A[0], dy = B[1] - A[1];
        const L = Math.hypot(dx, dy);
        return L > 1e-6 ? [dx / L, dy / L] : [1, 0];
      };
      const lerp2 = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 0];
      const midOff = (A, B, off, side = 1) => {
        const u = u2(A, B);
        return [(A[0] + B[0]) * 0.5 - u[1] * off * side, (A[1] + B[1]) * 0.5 + u[0] * off * side, 0.04];
      };
      const angDeg2 = (V, P, Q) => {
        const u = u2(V, P), v = u2(V, Q);
        return Math.acos(clamp(u[0] * v[0] + u[1] * v[1], -1, 1)) * (180 / PI);
      };
      const addRightSq = (V, P, Q, sz = 0.22, col = COL.emerald) => {
        const u = u2(V, P), v = u2(V, Q);
        const p1 = [V[0] + u[0] * sz, V[1] + u[1] * sz, 0.014];
        const p2 = [p1[0] + v[0] * sz, p1[1] + v[1] * sz, 0.014];
        const p3 = [V[0] + v[0] * sz, V[1] + v[1] * sz, 0.014];
        addSeg(p1, p2, col, 0.02);
        addSeg(p2, p3, col, 0.02);
      };

      switch (gk) {
        case 'gp_notable_8_82':
        case 'gp_notable_14_76': {
          const is8 = gk === 'gp_notable_8_82';
          const degA = is8 ? 8 : 14;
          const degB = 90 - degA;
          const bRatio = is8 ? 7 : 4;
          const bw = 4.6, bh = bw / bRatio;
          const C = [-bw * 0.5, -0.7, 0], A = [bw * 0.5, -0.7, 0], B = [-bw * 0.5, -0.7 + bh, 0];
          addPoly([C, A, B], COL.blue, COL.blueEdge, 0.18, 0.034);
          addRightSq(C, A, B, 0.2, COL.emerald);
          addAng(A, [C[0] - A[0], C[1] - A[1], 0], [B[0] - A[0], B[1] - A[1], 0], degA, { symbolicText: `${degA}°`, radius: 0.95, color: COL.rose, colorCss: CSS.rose });
          addAng(B, [C[0] - B[0], C[1] - B[1], 0], [A[0] - B[0], A[1] - B[1], 0], degB, { symbolicText: `${degB}°`, radius: 0.42, color: COL.amber, colorCss: CSS.amber });
          addLbl([C[0] - 0.28, (C[1] + B[1]) * 0.5, 0.04], 'k', CSS.amber);
          addLbl([0, C[1] - 0.32, 0.04], is8 ? '7k' : '4k', CSS.cyan);
          addLbl(midOff(A, B, 0.34, -1), is8 ? '5k√2' : 'k√17', CSS.rose);
          return true;
        }

        case 'gp_isosceles_30_120': {
          const a = pval('a', 4);
          const sc = 2.5 / Math.max(a, 1e-3);
          const L = a * sc;
          const halfBase = L * Math.cos(PI / 6), h = L * Math.sin(PI / 6);
          const A = [-halfBase, -0.6, 0], C = [halfBase, -0.6, 0], B = [0, -0.6 + h, 0];
          addPoly([A, B, C], COL.cyan, COL.blueEdge, 0.18, 0.034);
          drawEqualTick(A, B, 1, COL.emerald, 0.2);
          drawEqualTick(B, C, 1, COL.emerald, 0.2);
          addAng(A, [C[0] - A[0], C[1] - A[1], 0], [B[0] - A[0], B[1] - A[1], 0], 30, { symbolicText: '30°', radius: 0.65, color: COL.amber, colorCss: CSS.amber });
          addAng(C, [B[0] - C[0], B[1] - C[1], 0], [A[0] - C[0], A[1] - C[1], 0], 30, { symbolicText: '30°', radius: 0.65, color: COL.amber, colorCss: CSS.amber });
          addAng(B, [A[0] - B[0], A[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], 120, { symbolicText: '120°', radius: 0.48, color: COL.rose, colorCss: CSS.rose });
          drawVarLabel(midOff(A, B, 0.32, 1), 'a', a, CSS.blue);
          drawVarLabel(midOff(B, C, 0.32, 1), 'a', a, CSS.blue);
          drawVarLabel([0, A[1] - 0.34, 0.04], 'a√3', a * Math.sqrt(3), CSS.rose);
          return true;
        }

        case 'gp_tangencia_in_excirculo': {
          let a = pval('a', 5), b = pval('b', 6), c = pval('c', 7);
          if (a + b <= c * 1.05) c = (a + b) * 0.92;
          const cosA = clamp((b * b + c * c - a * a) / (2 * b * c), -0.95, 0.95);
          const sinA = Math.sqrt(Math.max(1e-4, 1 - cosA * cosA));
          const sc = 2.4 / Math.max(a, b, c, 1e-3);
          const A = [-1.8, -0.9, 0];
          const C = [A[0] + b * sc, A[1], 0];
          const B = [A[0] + c * cosA * sc, A[1] + c * sinA * sc, 0];
          const per = a + b + c, s = per * 0.5;
          const area = Math.sqrt(Math.max(1e-4, s * (s - a) * (s - b) * (s - c)));
          const rIn = (area / s) * sc, ra = (area / Math.max(0.2, s - a)) * sc;
          const I = [(a * A[0] + b * B[0] + c * C[0]) / per, (a * A[1] + b * B[1] + c * C[1]) / per, 0];
          const Ea = [(-a * A[0] + b * B[0] + c * C[0]) / Math.max(0.2, b + c - a), (-a * A[1] + b * B[1] + c * C[1]) / Math.max(0.2, b + c - a), 0];
          const uAB = u2(A, B);
          const ATlen = (s - a) * sc, APlen = s * sc;
          const T = [A[0] + uAB[0] * ATlen, A[1] + uAB[1] * ATlen, 0];
          const P = [A[0] + uAB[0] * APlen, A[1] + uAB[1] * APlen, 0];
          const Pac = [A[0] + APlen, A[1], 0];
          addCircle2D(I[0], I[1], rIn, COL.emerald, COL.emerald, 0.14, 0.024);
          addCircle2D(Ea[0], Ea[1], ra, COL.amber, COL.amber, 0.12, 0.024);
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.14, 0.032);
          addSeg(B, P, COL.muted, 0.022, true);
          addSeg(C, Pac, COL.muted, 0.022, true);
          addSeg(I, T, COL.emerald, 0.026, true);
          addSeg(Ea, P, COL.amber, 0.026, true);
          addRightSq(T, I, A, 0.16, COL.emerald);
          addRightSq(P, Ea, A, 0.16, COL.amber);
          addDot(T, COL.emerald, 0.075);
          addDot(P, COL.rose, 0.08);
          addLbl([A[0] - 0.25, A[1] - 0.2, 0.04], 'A', CSS.blue);
          addLbl([B[0] - 0.22, B[1] + 0.2, 0.04], 'B', CSS.blue);
          addLbl([C[0] + 0.1, C[1] - 0.25, 0.04], 'C', CSS.blue);
          addLbl([T[0] - 0.25, T[1] + 0.12, 0.04], 'T', CSS.emerald);
          addLbl([P[0] - 0.25, P[1] + 0.15, 0.04], 'P', CSS.rose);
          drawVarLabel(midOff(A, T, 0.34, 1), 'AT = p - a', s - a, CSS.emerald);
          drawVarLabel(midOff(A, P, 0.72, 1), 'AP = p', s, CSS.rose);
          return true;
        }

        case 'gp_circuncentro_triangulo_mediano': {
          const A = [-2.0, -0.9, 0], C = [2.0, -0.9, 0], B = [-0.4, 1.85, 0];
          const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
          const ux = ((A[0] ** 2 + A[1] ** 2) * (B[1] - C[1]) + (B[0] ** 2 + B[1] ** 2) * (C[1] - A[1]) + (C[0] ** 2 + C[1] ** 2) * (A[1] - B[1])) / (d || 1);
          const uy = ((A[0] ** 2 + A[1] ** 2) * (C[0] - B[0]) + (B[0] ** 2 + B[1] ** 2) * (A[0] - C[0]) + (C[0] ** 2 + C[1] ** 2) * (B[0] - A[0])) / (d || 1);
          const O = [ux, uy, 0];
          const R = Math.hypot(A[0] - O[0], A[1] - O[1]);
          const M = lerp2(A, B, 0.5), N = lerp2(B, C, 0.5), P = lerp2(A, C, 0.5);
          addCircle2D(O[0], O[1], R, COL.cyan, COL.cyan, 0.08, 0.024);
          addPoly([A, B, C], COL.blue, COL.blueEdge, 0.1, 0.032);
          addPoly([M, N, P], COL.amber, COL.rose, 0.25, 0.028);
          addSeg(O, A, COL.emerald, 0.026, true);
          addSeg(O, C, COL.emerald, 0.026, true);
          addDot(O, COL.rose, 0.085);
          drawEqualTick(A, M, 1, COL.emerald, 0.16);
          drawEqualTick(M, B, 1, COL.emerald, 0.16);
          drawEqualTick(B, N, 2, COL.cyan, 0.16);
          drawEqualTick(N, C, 2, COL.cyan, 0.16);
          drawEqualTick(A, P, 3, COL.amber, 0.16);
          drawEqualTick(P, C, 3, COL.amber, 0.16);
          const degB = angDeg2(B, A, C), degO = angDeg2(O, A, C);
          addAng(B, [A[0] - B[0], A[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], degB, { symbolicText: 'B', radius: 0.45, color: COL.amber, colorCss: CSS.amber });
          addAng(O, [A[0] - O[0], A[1] - O[1], 0], [C[0] - O[0], C[1] - O[1], 0], degO, { symbolicText: '2B', radius: 0.52, color: COL.rose, colorCss: CSS.rose });
          addLbl([A[0] - 0.25, A[1] - 0.18, 0.04], 'A', CSS.blue);
          addLbl([B[0], B[1] + 0.26, 0.04], 'B', CSS.blue);
          addLbl([C[0] + 0.25, C[1] - 0.18, 0.04], 'C', CSS.blue);
          addLbl([O[0] + 0.2, O[1] + 0.12, 0.04], 'O', CSS.rose);
          addLbl([M[0] - 0.25, M[1] + 0.1, 0.04], 'M', CSS.rose);
          addLbl([N[0] + 0.25, N[1] + 0.1, 0.04], 'N', CSS.rose);
          addLbl([P[0], P[1] - 0.26, 0.04], 'P', CSS.rose);
          return true;
        }

        case 'gp_posiciones_dos_circunferencias': {
          let R = pval('R', 5), r = pval('r', 3);
          if (R <= r) R = r + 1.5;
          const dOrt = Math.hypot(R, r);
          const sc = 3.2 / Math.max(dOrt, 1e-3);
          const Rv = R * sc, rv = r * sc, dv = dOrt * sc;
          const O1 = [-dv * 0.5, 0.2, 0], O2 = [dv * 0.5, 0.2, 0];
          const xT = (Rv * Rv - rv * rv + dv * dv) / (2 * dv) - dv * 0.5;
          const yT = 0.2 + Math.sqrt(Math.max(0.05, Rv * Rv - (xT - O1[0]) ** 2));
          const T = [xT, yT, 0];
          addCircle2D(O1[0], O1[1], Rv, COL.blue, COL.blueEdge, 0.12, 0.03);
          addCircle2D(O2[0], O2[1], rv, COL.cyan, COL.cyan, 0.12, 0.03);
          addSeg(O1, O2, COL.amber, 0.034);
          addSeg(O1, T, COL.blueEdge, 0.03);
          addSeg(O2, T, COL.cyan, 0.03);
          addRightSq(T, O1, O2, 0.2, COL.emerald);
          addDot(O1, COL.amber, 0.075);
          addDot(O2, COL.amber, 0.075);
          addDot(T, COL.rose, 0.08);
          addLbl([O1[0] - 0.22, O1[1] - 0.24, 0.04], 'O₁', CSS.blue);
          addLbl([O2[0] + 0.22, O2[1] - 0.24, 0.04], 'O₂', CSS.cyan);
          drawVarLabel(midOff(O1, T, 0.28, 1), 'R', R, CSS.blue);
          drawVarLabel(midOff(O2, T, 0.28, -1), 'r', r, CSS.cyan);
          drawVarLabel([0, O1[1] - 0.26, 0.04], 'd', dOrt, CSS.amber);
          return true;
        }

        case 'gp_tangentes_comunes_dos_circ': {
          let R = pval('R', 5), r = pval('r', 2);
          if (R <= r) R = r + 1.5;
          const d = Math.max(R + r + 0.8, pval('d', 8));
          const sc = 3.8 / Math.max(d, 1e-3);
          const Rv = R * sc, rv = r * sc, dv = d * sc;
          const O1 = [-dv * 0.5, 0.1, 0], O2 = [dv * 0.5, 0.1, 0];
          addCircle2D(O1[0], O1[1], Rv, COL.blue, COL.blueEdge, 0.12, 0.03);
          addCircle2D(O2[0], O2[1], rv, COL.cyan, COL.cyan, 0.12, 0.03);
          const sinA = clamp((Rv - rv) / dv, 0.05, 0.92);
          const cosA = Math.sqrt(1 - sinA * sinA);
          const nx = sinA, ny = cosA;
          const T1 = [O1[0] + nx * Rv, O1[1] + ny * Rv, 0];
          const T2 = [O2[0] + nx * rv, O2[1] + ny * rv, 0];
          const Paux = [O1[0] + nx * (Rv - rv), O1[1] + ny * (Rv - rv), 0];
          addSeg(T1, T2, COL.rose, 0.038);
          addSeg(O1, T1, COL.blueEdge, 0.026);
          addSeg(O2, T2, COL.cyan, 0.026);
          addSeg(O1, O2, COL.amber, 0.03);
          addSeg(O2, Paux, COL.emerald, 0.026, true);
          addRightSq(T1, O1, T2, 0.18, COL.emerald);
          addRightSq(T2, O2, T1, 0.18, COL.emerald);
          addRightSq(Paux, O1, O2, 0.18, COL.amber);
          const tExt = Math.sqrt(Math.max(0.05, d * d - (R - r) * (R - r)));
          const tInt = Math.sqrt(Math.max(0.05, d * d - (R + r) * (R + r)));
          addLbl([O1[0] - 0.22, O1[1] - 0.24, 0.04], 'O₁', CSS.blue);
          addLbl([O2[0] + 0.22, O2[1] - 0.24, 0.04], 'O₂', CSS.cyan);
          drawVarLabel(midOff(O1, T1, 0.26, 1), 'R', R, CSS.blue);
          drawVarLabel(midOff(O2, T2, 0.26, -1), 'r', r, CSS.cyan);
          drawVarLabel([0, O1[1] - 0.26, 0.04], 'd', d, CSS.amber);
          drawVarLabel(midOff(T1, T2, 0.3, 1), 't_ext', tExt, CSS.rose);
          drawVarLabel([0, O1[1] - Rv - 0.45, 0.04], 't_int', tInt, CSS.emerald);
          // Sub-esquema inferior: dos circunferencias tangentes exteriores + tercera tangente de radio x
          const sc2 = 0.85 / Math.max(R, 1e-3);
          const R2 = R * sc2, r2 = r * sc2;
          const xVal = (R * r) / Math.pow(Math.sqrt(R) + Math.sqrt(r), 2);
          const x2 = xVal * sc2;
          const yLine = O1[1] - Rv - 2.35;
          const tHalf = Math.sqrt(Math.max(0.01, R2 * r2));
          const xC1 = -tHalf, xC2 = tHalf;
          const xC3 = xC1 + 2 * Math.sqrt(Math.max(0.001, R2 * x2));
          addCircle2D(xC1, yLine + R2, R2, COL.blue, COL.blueEdge, 0.1, 0.026);
          addCircle2D(xC2, yLine + r2, r2, COL.cyan, COL.cyan, 0.1, 0.026);
          addCircle2D(xC3, yLine + x2, x2, COL.rose, COL.rose, 0.2, 0.026);
          addSeg([xC1 - 0.5, yLine, 0], [xC2 + 0.5, yLine, 0], COL.muted, 0.02, true);
          addSeg([xC1, yLine, 0], [xC2, yLine, 0], COL.amber, 0.036);
          addSeg([xC3, yLine + x2, 0], [xC3, yLine, 0], COL.rose, 0.026);
          addDot([xC1, yLine, 0], COL.amber, 0.065);
          addDot([xC2, yLine, 0], COL.amber, 0.065);
          addDot([xC3, yLine + x2, 0], COL.rose, 0.06);
          drawVarLabel([0, yLine - 0.28, 0.04], 't', 2 * Math.sqrt(R * r), CSS.amber);
          drawVarLabel([xC3 + 0.26, yLine + x2 + 0.2, 0.04], 'x', xVal, CSS.rose);
          return true;
        }

        case 'gp_polreg_triangulo_3':
        case 'gp_polreg_cuadrado_4':
        case 'gp_polreg_hexagono_6':
        case 'gp_polreg_octogono_8':
        case 'gp_polreg_dodecagono_12':
        case 'gp_polreg_decagono_10':
        case 'gp_polreg_pentagono_5':
        case 'gp_polreg_general_apotema': {
          const nMap = {
            gp_polreg_triangulo_3: 3, gp_polreg_cuadrado_4: 4, gp_polreg_hexagono_6: 6,
            gp_polreg_octogono_8: 8, gp_polreg_dodecagono_12: 12, gp_polreg_decagono_10: 10,
            gp_polreg_pentagono_5: 5,
          };
          const n = nMap[gk] || clamp(Math.round(pval('n', 6)), 3, 16);
          const R = pval('R', 4);
          const Rv = 2.05, cy = 0.25;
          addCircle2D(0, cy, Rv, COL.cyan, COL.cyan, 0.08, 0.026);
          const pts = [];
          const alphaRad = (2 * PI) / n;
          const startAng = -PI * 0.5 - alphaRad * 0.5;
          for (let i = 0; i < n; i++) {
            const ang = startAng + i * alphaRad;
            pts.push([Rv * Math.cos(ang), cy + Rv * Math.sin(ang), 0]);
          }
          addPoly(pts, COL.blue, COL.blueEdge, 0.16, 0.032);
          const O = [0, cy, 0], V1 = pts[0], V2 = pts[1], M = lerp2(V1, V2, 0.5);
          addSeg(O, V1, COL.rose, 0.03);
          addSeg(O, V2, COL.rose, 0.03);
          addSeg(O, M, COL.emerald, 0.034);
          addRightSq(M, O, V2, 0.18, COL.emerald);
          addDot(O, COL.amber, 0.08);
          addDot(M, COL.emerald, 0.07);
          const alphaDeg = 360 / n;
          addAng(O, [V1[0] - O[0], V1[1] - O[1], 0], [V2[0] - O[0], V2[1] - O[1], 0], alphaDeg, { symbolicText: `α_${n}`, radius: 0.55, color: COL.amber, colorCss: CSS.amber });
          const lnVal = 2 * R * Math.sin(PI / n);
          const anVal = R * Math.cos(PI / n);
          drawVarLabel(midOff(O, V1, 0.26, 1), 'R', R, CSS.rose);
          drawVarLabel(midOff(O, M, 0.26, 1), gk === 'gp_polreg_general_apotema' ? 'a_n' : `a_${n}`, anVal, CSS.emerald);
          drawVarLabel([0, M[1] - 0.34, 0.04], gk === 'gp_polreg_general_apotema' ? 'l_n' : `l_${n}`, lnVal, CSS.blue);
          if (gk === 'gp_polreg_general_apotema') {
            const K = [0, cy - Rv, 0];
            addSeg(M, K, COL.muted, 0.022, true);
            addSeg(V1, K, COL.amber, 0.036);
            addSeg(K, V2, COL.amber, 0.036);
            addDot(K, COL.rose, 0.075);
            const l2nVal = Math.sqrt(Math.max(0.01, 2 * R * R - R * Math.sqrt(Math.max(0, 4 * R * R - lnVal * lnVal))));
            drawVarLabel(midOff(K, V2, 0.32, -1), 'l_2n', l2nVal, CSS.amber);
          }
          if (gk === 'gp_polreg_pentagono_5') {
            const l6Val = R;
            const l10Val = (R * (Math.sqrt(5) - 1)) * 0.5;
            const scAux = 1.45 / Math.max(R, 1e-3);
            const P0 = [2.65, -0.75, 0];
            const P1 = [P0[0] + l10Val * scAux, P0[1], 0];
            const P2 = [P0[0], P0[1] + l6Val * scAux, 0];
            addPoly([P0, P1, P2], COL.emerald, COL.emerald, 0.16, 0.028);
            addRightSq(P0, P1, P2, 0.18, COL.emerald);
            drawVarLabel(midOff(P0, P2, 0.28, 1), 'l_6', l6Val, CSS.emerald);
            drawVarLabel(midOff(P0, P1, 0.28, -1), 'l_10', l10Val, CSS.amber);
          }
          return true;
        }

        // ==================== COMPLEMENTO PLANA 2 (tp3-16 a tp3-28) ====================
        case 'gp_semejanza_paralelas_trapecio':
        case 'gp_cuadrado_inscrito_armonica':
        case 'gp_teorema_marlen':
        case 'gp_teorema_faure':
        case 'gp_teorema_chadu':
        case 'gp_proyeccion_suma_medianas':
        case 'gp_producto_lados_circunradio':
        case 'gp_areas_cuadrilatero_varignon':
        case 'gp_areas_trapecio_diagonales':
        case 'gp_areas_mitad_paralelogramo_trapecio':
        case 'gp_areas_tangencia_exradios':
        case 'gp_area_faja_circular':
        case 'gp_area_hoja_circular': {
          const addFillPoly = (pts, color, opacity = 0.25, zOff = 0.005) => {
            if (!pts || pts.length < 3) return;
            const tris = [];
            for (let i = 1; i < pts.length - 1; i++) tris.push([0, i, i + 1]);
            const mesh = new THREE.Mesh(
              buildIndexedGeometry(THREE, pts, tris),
              new THREE.MeshBasicMaterial({
                color, transparent: true, opacity, side: THREE.DoubleSide,
                depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
              })
            );
            mesh.position.z = zOff;
            mesh.renderOrder = 2;
            mesh.userData.hideOnCleanCapture = true;
            g.add(mesh);
          };
          const addShapeFill = (shape, color, opacity = 0.32, zOff = 0.006) => {
            const mesh = new THREE.Mesh(
              new THREE.ShapeGeometry(shape, 48),
              new THREE.MeshBasicMaterial({
                color, transparent: true, opacity, side: THREE.DoubleSide,
                depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
              })
            );
            mesh.position.z = zOff;
            mesh.renderOrder = 3;
            mesh.userData.hideOnCleanCapture = true;
            g.add(mesh);
          };
          const centroid = (pts) => [
            pts.reduce((s, q) => s + q[0], 0) / pts.length,
            pts.reduce((s, q) => s + q[1], 0) / pts.length,
            0.04,
          ];

          if (gk === 'gp_semejanza_paralelas_trapecio') {
            let B = pval('a', 9), b = pval('b', 4);
            if (B < b) { const t = B; B = b; b = t; }
            const m = pval('m', 2), n = pval('n', 3);
            const t = clamp(m / Math.max(0.2, m + n), 0.2, 0.8);
            const A = [-2.3, -1.1, 0], D = [2.3, -1.1, 0], C = [1.2, 1.7, 0], Bpt = [-1.0, 1.7, 0];
            const P = lerp2(Bpt, A, t), Q = lerp2(C, D, t);
            addFillPoly([A, D, C, Bpt], COL.blue, 0.16);
            addPoly([A, D, C, Bpt], COL.blue, COL.blueEdge, 0.04, 0.032);
            addSeg(P, Q, COL.rose, 0.04);
            drawParallelMark(A, D, 1, COL.emerald, 0.15, 0.2);
            drawParallelMark(Bpt, C, 1, COL.emerald, 0.15, 0.2);
            drawParallelMark(P, Q, 1, COL.emerald, 0.15, 0.2);
            addDot(P, COL.rose, 0.075);
            addDot(Q, COL.rose, 0.075);
            const xVal = (m * B + n * b) / (m + n);
            drawVarLabel([0, A[1] - 0.34, 0.04], 'B', B, CSS.blue);
            drawVarLabel([0, Bpt[1] + 0.3, 0.04], 'b', b, CSS.cyan);
            drawVarLabel([0, P[1] + 0.24, 0.04], 'x', xVal, CSS.rose);
            drawVarLabel(midOff(Bpt, P, 0.3, 1), 'm', m, CSS.amber);
            drawVarLabel(midOff(P, A, 0.3, 1), 'n', n, CSS.emerald);
            drawVarLabel([0, A[1] - 0.78, 0.04], 'x_sem', Math.sqrt(B * b), CSS.violet);
            return true;
          }

          if (gk === 'gp_cuadrado_inscrito_armonica') {
            const b = pval('b', 6), h = pval('h', 4);
            const sc = 3.4 / Math.max(b, h, 1e-3);
            const bv = b * sc, hv = h * sc;
            const xVal = (b * h) / (b + h), xv = xVal * sc;
            const A = [-bv * 0.5 - 0.5, -0.9, 0], C = [bv * 0.5 - 0.5, -0.9, 0], B = [-0.8, -0.9 + hv, 0];
            const tY = xv / Math.max(0.1, hv);
            const P1 = lerp2(A, B, tY), P2 = lerp2(C, B, tY);
            const Q1 = [P1[0], A[1], 0], Q2 = [P2[0], A[1], 0];
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.14, 0.03);
            addFillPoly([Q1, P1, P2, Q2], COL.amber, 0.3, 0.006);
            addPoly([Q1, P1, P2, Q2], COL.amber, COL.rose, 0.06, 0.03);
            addSeg(B, [B[0], A[1], 0], COL.muted, 0.022, true);
            addRightSq(Q1, P1, Q2, 0.16, COL.emerald);
            addRightSq([B[0], A[1], 0], B, C, 0.16, COL.emerald);
            const D = lerp2(A, C, 0.42), E = [C[0] + 1.45, A[1], 0];
            addSeg(C, E, COL.muted, 0.022, true);
            addSeg(B, D, COL.cyan, 0.028);
            addSeg(B, E, COL.violet, 0.028, true);
            [A, D, C, E].forEach((pt, idx) => {
              addDot(pt, COL.rose, 0.072);
              addLbl([pt[0], A[1] - 0.28, 0.04], ['A', 'D', 'C', 'E'][idx], CSS.blue);
            });
            drawVarLabel([0, A[1] - 0.68, 0.04], 'b', b, CSS.blue);
            drawVarLabel([B[0] - 0.26, A[1] + hv * 0.72, 0.04], 'h', h, CSS.muted);
            drawVarLabel([Q2[0] + 0.28, (Q2[1] + P2[1]) * 0.5, 0.04], 'x', xVal, CSS.rose);
            return true;
          }

          if (gk === 'gp_teorema_marlen') {
            const A = [-2.2, 1.35, 0], B = [2.2, 1.35, 0], C = [2.2, -1.15, 0], D = [-2.2, -1.15, 0];
            const P = [-0.55, 0.35, 0];
            addFillPoly([A, B, C, D], COL.blue, 0.14);
            addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.04, 0.034);
            addSeg(P, A, COL.rose, 0.036);
            addSeg(P, C, COL.rose, 0.036);
            addSeg(P, B, COL.cyan, 0.036);
            addSeg(P, D, COL.cyan, 0.036);
            addDot(P, COL.amber, 0.09);
            addLbl([A[0] - 0.24, A[1] + 0.18, 0.04], 'A', CSS.blue);
            addLbl([B[0] + 0.24, B[1] + 0.18, 0.04], 'B', CSS.blue);
            addLbl([C[0] + 0.24, C[1] - 0.2, 0.04], 'C', CSS.blue);
            addLbl([D[0] - 0.24, D[1] - 0.2, 0.04], 'D', CSS.blue);
            addLbl([P[0], P[1] + 0.24, 0.04], 'P', CSS.amber);
            const a = pval('a', 3), b = pval('b', 4), c = pval('c', 5);
            const d = Math.sqrt(Math.max(0.1, a * a + c * c - b * b));
            drawVarLabel(midOff(P, A, 0.25, 1), 'a', a, CSS.rose);
            drawVarLabel(midOff(P, B, 0.25, -1), 'b', b, CSS.cyan);
            drawVarLabel(midOff(P, C, 0.25, -1), 'c', c, CSS.rose);
            drawVarLabel(midOff(P, D, 0.25, 1), 'd', d, CSS.cyan);
            return true;
          }

          if (gk === 'gp_teorema_faure') {
            const R = pval('R', 5), a = pval('a', 2), b = pval('b', 6), c = pval('c', 3);
            const d = (a * b) / Math.max(0.2, c);
            const Rv = 2.05, cy = 0.25;
            addCircle2D(0, cy, Rv, COL.blue, COL.blueEdge, 0.1, 0.032);
            const px = -0.5, py = cy + 0.35;
            const P = [px, py, 0];
            const dx = Math.sqrt(Math.max(0.1, Rv * Rv - (py - cy) ** 2));
            const dy = Math.sqrt(Math.max(0.1, Rv * Rv - px * px));
            const A = [-dx, py, 0], B = [dx, py, 0], C = [px, cy + dy, 0], D = [px, cy - dy, 0];
            addSeg(A, P, COL.amber, 0.038);
            addSeg(P, B, COL.cyan, 0.038);
            addSeg(C, P, COL.emerald, 0.038);
            addSeg(P, D, COL.rose, 0.038);
            addRightSq(P, B, C, 0.2, COL.emerald);
            addDot(P, COL.rose, 0.085);
            addLbl([P[0] - 0.22, P[1] - 0.22, 0.04], 'P', CSS.rose);
            drawVarLabel(midOff(A, P, 0.28, 1), 'a', a, CSS.amber);
            drawVarLabel(midOff(P, B, 0.28, 1), 'b', b, CSS.cyan);
            drawVarLabel(midOff(C, P, 0.28, -1), 'c', c, CSS.emerald);
            drawVarLabel(midOff(P, D, 0.28, -1), 'd', d, CSS.rose);
            drawVarLabel([0, cy - Rv - 0.42, 0.04], 'R', R, CSS.blue);
            return true;
          }

          if (gk === 'gp_teorema_chadu') {
            const b = pval('b', 2), c = pval('c', 3), a = b + c;
            const Rv = 2.0, cy = 0.25;
            addCircle2D(0, cy, Rv, COL.cyan, COL.cyan, 0.09, 0.028);
            const A = [0, cy + Rv, 0];
            const B = [-Rv * Math.cos(PI / 6), cy - Rv * Math.sin(PI / 6), 0];
            const C = [Rv * Math.cos(PI / 6), cy - Rv * Math.sin(PI / 6), 0];
            const P = [Rv * Math.cos(-1.15), cy + Rv * Math.sin(-1.15), 0];
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.14, 0.032);
            [[A, B], [B, C], [C, A]].forEach(([p1, p2]) => drawEqualTick(p1, p2, 1, COL.emerald, 0.16));
            addSeg(P, A, COL.rose, 0.04);
            addSeg(P, B, COL.cyan, 0.034);
            addSeg(P, C, COL.amber, 0.034);
            addDot(P, COL.rose, 0.085);
            addLbl([0, A[1] + 0.24, 0.04], 'A', CSS.blue);
            addLbl([B[0] - 0.25, B[1] - 0.15, 0.04], 'B', CSS.blue);
            addLbl([C[0] + 0.25, C[1] - 0.15, 0.04], 'C', CSS.blue);
            addLbl([P[0] + 0.22, P[1] - 0.2, 0.04], 'P', CSS.rose);
            drawVarLabel(midOff(P, A, 0.26, 1), 'PA', a, CSS.rose);
            drawVarLabel(midOff(P, B, 0.26, -1), 'PB', b, CSS.cyan);
            drawVarLabel(midOff(P, C, 0.26, 1), 'PC', c, CSS.amber);
            return true;
          }

          if (gk === 'gp_proyeccion_suma_medianas') {
            let a = pval('a', 7), b = pval('b', 5), c = pval('c', 6);
            if (a + b <= c * 1.05) c = (a + b) * 0.92;
            const cosA = clamp((b * b + c * c - a * a) / (2 * b * c), -0.95, 0.95);
            const sinA = Math.sqrt(Math.max(1e-4, 1 - cosA * cosA));
            const sc = 4.6 / Math.max(a, b, c, 1e-3);
            const A = [-c * sc * 0.5, -0.95, 0], C = [c * sc * 0.5, -0.95, 0];
            const B = [A[0] + b * cosA * sc, A[1] + b * sinA * sc, 0];
            const Ma = lerp2(B, C, 0.5), Mb = lerp2(A, B, 0.5), Mc = lerp2(A, C, 0.5);
            const H = [B[0], A[1], 0];
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.14, 0.032);
            addSeg(A, Ma, COL.amber, 0.028);
            addSeg(C, Mb, COL.cyan, 0.028);
            addSeg(B, Mc, COL.emerald, 0.032);
            addSeg(B, H, COL.muted, 0.024, true);
            addSeg(H, Mc, COL.rose, 0.042);
            addRightSq(H, B, C, 0.18, COL.emerald);
            drawEqualTick(B, Ma, 1, COL.amber, 0.15); drawEqualTick(Ma, C, 1, COL.amber, 0.15);
            drawEqualTick(A, Mb, 2, COL.cyan, 0.15); drawEqualTick(Mb, B, 2, COL.cyan, 0.15);
            drawEqualTick(A, Mc, 3, COL.emerald, 0.15); drawEqualTick(Mc, C, 3, COL.emerald, 0.15);
            const xVal = Math.abs(a * a - b * b) / (2 * c);
            drawVarLabel(midOff(B, C, 0.34, 1), 'a', a, CSS.blue);
            drawVarLabel(midOff(A, B, 0.34, 1), 'b', b, CSS.blue);
            drawVarLabel([0, A[1] - 0.65, 0.04], 'c', c, CSS.blue);
            drawVarLabel(midOff(H, Mc, 0.28, -1), 'x', xVal, CSS.rose);
            addLbl(lerp2(A, Ma, 0.32), 'm_a', CSS.amber);
            addLbl(lerp2(C, Mb, 0.32), 'm_b', CSS.cyan);
            addLbl(midOff(B, Mc, 0.25, 1), 'm_c', CSS.emerald);
            return true;
          }

          if (gk === 'gp_producto_lados_circunradio') {
            const a = pval('a', 5), b = pval('b', 6), c = pval('c', 7);
            const s = (a + b + c) * 0.5;
            const area = Math.sqrt(Math.max(1e-4, s * (s - a) * (s - b) * (s - c)));
            const R = (a * b * c) / (4 * area), hc = (2 * area) / c;
            const Rv = 2.0, cy = 0.25;
            const O = [0, cy, 0];
            const A = [-Rv * 0.9, cy - Rv * 0.44, 0], C = [Rv * 0.9, cy - Rv * 0.44, 0], B = [-0.45, cy + Rv * 0.95, 0];
            const H = [B[0], A[1], 0];
            addCircle2D(0, cy, Rv, COL.cyan, COL.cyan, 0.08, 0.026);
            addPoly([A, B, C], COL.blue, COL.blueEdge, 0.16, 0.032);
            addSeg(B, H, COL.rose, 0.034, true);
            addSeg(O, C, COL.amber, 0.032);
            addRightSq(H, B, C, 0.18, COL.emerald);
            addDot(O, COL.amber, 0.08);
            addLbl([O[0] - 0.22, O[1] + 0.16, 0.04], 'O', CSS.amber);
            drawVarLabel(midOff(A, B, 0.3, 1), 'a', a, CSS.blue);
            drawVarLabel(midOff(B, C, 0.3, 1), 'b', b, CSS.blue);
            drawVarLabel(midOff(B, H, 0.28, -1), 'h_c', hc, CSS.rose);
            drawVarLabel(midOff(O, C, 0.26, 1), 'R', R, CSS.amber);
            return true;
          }

          if (gk === 'gp_areas_cuadrilatero_varignon') {
            const A = [-2.2, -1.0, 0], B = [-1.4, 1.65, 0], C = [2.1, 1.35, 0], D = [1.8, -1.2, 0];
            const denom = (A[0] - C[0]) * (B[1] - D[1]) - (A[1] - C[1]) * (B[0] - D[0]);
            const tP = Math.abs(denom) > 1e-4 ? ((A[0] - B[0]) * (B[1] - D[1]) - (A[1] - B[1]) * (B[0] - D[0])) / denom : 0.48;
            const P = lerp2(A, C, tP);
            addFillPoly([A, B, P], COL.blue, 0.22, 0.004);
            addFillPoly([B, C, P], COL.cyan, 0.22, 0.004);
            addFillPoly([C, D, P], COL.emerald, 0.22, 0.004);
            addFillPoly([D, A, P], COL.amber, 0.22, 0.004);
            const M = lerp2(A, B, 0.5), N = lerp2(B, C, 0.5), Ppt = lerp2(C, D, 0.5), Q = lerp2(D, A, 0.5);
            addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.04, 0.03);
            addPoly([M, N, Ppt, Q], COL.rose, COL.rose, 0.16, 0.036);
            addSeg(A, C, COL.muted, 0.022, true);
            addSeg(B, D, COL.muted, 0.022, true);
            addLbl(centroid([A, B, P]), 'S₁', CSS.blue);
            addLbl(centroid([B, C, P]), 'S₂', CSS.cyan);
            addLbl(centroid([C, D, P]), 'S₃', CSS.emerald);
            addLbl(centroid([D, A, P]), 'S₄', CSS.amber);
            addLbl([M[0] - 0.26, M[1] + 0.1, 0.04], 'M', CSS.rose);
            addLbl([N[0] + 0.1, N[1] + 0.24, 0.04], 'N', CSS.rose);
            addLbl([Ppt[0] + 0.26, Ppt[1], 0.04], 'P', CSS.rose);
            addLbl([Q[0], Q[1] - 0.28, 0.04], 'Q', CSS.rose);
            addLbl([0, -1.65, 0.04], 'S_MNPQ = S_ABCD / 2', CSS.rose);
            return true;
          }

          if (gk === 'gp_areas_trapecio_diagonales') {
            const B = pval('a', 8), b = pval('b', 4), h = pval('h', 3.5);
            const A = [-2.4, -1.0, 0], D = [2.4, -1.0, 0], C = [1.2, 1.5, 0], Bpt = [-1.2, 1.5, 0];
            const tP = 1.2 / 3.6;
            const P = lerp2(Bpt, D, tP);
            addFillPoly([Bpt, C, P], COL.cyan, 0.28, 0.005);
            addFillPoly([A, D, P], COL.blue, 0.28, 0.005);
            addFillPoly([A, Bpt, P], COL.amber, 0.28, 0.005);
            addFillPoly([D, C, P], COL.amber, 0.28, 0.005);
            addPoly([A, D, C, Bpt], COL.blue, COL.blueEdge, 0.04, 0.032);
            drawParallelMark(A, D, 1, COL.emerald, 0.15, 0.22);
            drawParallelMark(Bpt, C, 1, COL.emerald, 0.15, 0.22);
            addSeg(A, C, COL.rose, 0.03);
            addSeg(Bpt, D, COL.rose, 0.03);
            const sTot = ((B + b) * 0.5) * h;
            const k = b / (B + b);
            const Aarea = sTot * (k * k) * (B / (b + B) + 0.35);
            const Barea = sTot * ((1 - k) ** 2) * 0.65;
            addLbl(centroid([Bpt, C, P]), 'A', CSS.cyan);
            addLbl(centroid([A, D, P]), 'B', CSS.blue);
            addLbl(centroid([A, Bpt, P]), 'S₁', CSS.amber);
            addLbl(centroid([D, C, P]), 'S₂', CSS.amber);
            drawVarLabel([0, A[1] - 0.52, 0.04], 'S_total', sTot, CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'gp_areas_mitad_paralelogramo_trapecio') {
            const A = [-2.6, -1.0, 0], D = [-0.3, -1.0, 0], C = [-0.6, 1.3, 0], B = [-2.2, 1.3, 0];
            const M = lerp2(D, C, 0.5);
            addFillPoly([A, B, D, C], COL.blue, 0.14, 0.004);
            addFillPoly([A, B, M], COL.rose, 0.3, 0.006);
            addPoly([A, D, C, B], COL.blue, COL.blueEdge, 0.04, 0.028);
            addSeg(A, M, COL.rose, 0.032);
            addSeg(B, M, COL.rose, 0.032);
            drawEqualTick(D, M, 1, COL.emerald, 0.15);
            drawEqualTick(M, C, 1, COL.emerald, 0.15);
            addLbl([M[0] + 0.22, M[1], 0.04], 'M', CSS.rose);
            addLbl(centroid([A, B, M]), 'S_△ABM', CSS.rose);
            addLbl([-1.45, -1.45, 0.04], 'S_trap / 2', CSS.blue);
            const P1 = [0.4, -1.0, 0], P2 = [2.6, -1.0, 0], P3 = [2.9, 1.3, 0], P4 = [0.7, 1.3, 0];
            const P = [1.45, 0.35, 0];
            addFillPoly([P1, P2, P], COL.amber, 0.26, 0.005);
            addFillPoly([P3, P4, P], COL.amber, 0.26, 0.005);
            addFillPoly([P2, P3, P], COL.cyan, 0.26, 0.005);
            addFillPoly([P4, P1, P], COL.cyan, 0.26, 0.005);
            addPoly([P1, P2, P3, P4], COL.blue, COL.blueEdge, 0.04, 0.028);
            [P1, P2, P3, P4].forEach((pt) => addSeg(P, pt, COL.emerald, 0.024));
            addDot(P, COL.rose, 0.075);
            addLbl(centroid([P1, P2, P]), 'S₁', CSS.amber);
            addLbl(centroid([P2, P3, P]), 'S₂', CSS.cyan);
            addLbl(centroid([P3, P4, P]), 'S₃', CSS.amber);
            addLbl(centroid([P4, P1, P]), 'S₄', CSS.cyan);
            addLbl([1.65, -1.45, 0.04], 'S_par / 2', CSS.emerald);
            return true;
          }

          if (gk === 'gp_areas_tangencia_exradios') {
            const m = pval('m', 4), n = pval('n', 6);
            const a = 6, b = 8, c = 10, rVal = 2;
            const C = [-1.8, -0.9, 0], A = [-1.8, 1.2, 0], B = [1.0, -0.9, 0];
            const uAB = u2(A, B);
            const T = lerp2(A, B, m / (m + n));
            const I = [-1.1, -0.2, 0];
            const rIn = 0.7;
            addFillPoly([C, A, B], COL.blue, 0.16, 0.004);
            addCircle2D(I[0], I[1], rIn, COL.emerald, COL.emerald, 0.2, 0.026);
            addPoly([C, A, B], COL.blue, COL.blueEdge, 0.04, 0.032);
            addRightSq(C, A, B, 0.2, COL.emerald);
            addSeg(I, T, COL.rose, 0.03);
            addRightSq(T, I, B, 0.16, COL.rose);
            addDot(T, COL.rose, 0.08);
            addCircle2D(1.55, 0.65, 0.9, COL.amber, COL.amber, 0.1, 0.022);
            drawVarLabel(midOff(A, T, 0.32, 1), 'm', m, CSS.blue);
            drawVarLabel(midOff(T, B, 0.32, 1), 'n', n, CSS.cyan);
            drawVarLabel(midOff(I, T, 0.26, -1), 'r', rVal, CSS.rose);
            addLbl([1.55, 0.65, 0.04], 'r_c', CSS.amber);
            addLbl([-2.4, 0.2, 0.04], 'r_a, r_b', CSS.violet);
            drawVarLabel([0, -1.52, 0.04], 'S_△rect', m * n, CSS.emerald, { unit: ' u²' });
            return true;
          }

          if (gk === 'gp_area_faja_circular') {
            const R = pval('R', 5);
            let degA = clamp(pval('alpha', 120), 60, 165);
            let degB = clamp(pval('beta', 60), 20, degA - 20);
            const radA = degA * (PI / 180), radB = degB * (PI / 180);
            const Rv = 2.05, cy = 0.2;
            const sA1 = (PI - radA) * 0.5, sA2 = sA1 + radA;
            const sB1 = (PI - radB) * 0.5, sB2 = sB1 + radB;
            addCircle2D(0, cy, Rv, COL.muted, COL.blueEdge, 0.06, 0.028);
            const shape = new THREE.Shape();
            shape.moveTo(Rv * Math.cos(sA1), Rv * Math.sin(sA1));
            shape.absarc(0, 0, Rv, sA1, sB1, false);
            shape.lineTo(Rv * Math.cos(sB2), Rv * Math.sin(sB2));
            shape.absarc(0, 0, Rv, sB2, sA2, false);
            shape.closePath();
            const fajaMesh = new THREE.Mesh(
              new THREE.ShapeGeometry(shape, 48),
              new THREE.MeshBasicMaterial({ color: COL.amber, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
            );
            fajaMesh.position.set(0, cy, 0.006);
            g.add(fajaMesh);
            const A1 = [Rv * Math.cos(sA1), cy + Rv * Math.sin(sA1), 0], A2 = [Rv * Math.cos(sA2), cy + Rv * Math.sin(sA2), 0];
            const B1 = [Rv * Math.cos(sB1), cy + Rv * Math.sin(sB1), 0], B2 = [Rv * Math.cos(sB2), cy + Rv * Math.sin(sB2), 0];
            addSeg(A1, A2, COL.rose, 0.034);
            addSeg(B1, B2, COL.rose, 0.034);
            drawParallelMark(A2, A1, 1, COL.emerald, 0.15, 0.22);
            drawParallelMark(B2, B1, 1, COL.emerald, 0.15, 0.22);
            const O = [0, cy, 0];
            addSeg(O, A1, COL.muted, 0.02, true); addSeg(O, A2, COL.muted, 0.02, true);
            addAng(O, [A1[0], A1[1] - cy, 0], [A2[0], A2[1] - cy, 0], degA, { symbolicText: 'α', radius: 0.55, color: COL.amber, colorCss: CSS.amber });
            addAng(O, [B1[0], B1[1] - cy, 0], [B2[0], B2[1] - cy, 0], degB, { symbolicText: 'β', radius: 0.85, color: COL.cyan, colorCss: CSS.cyan });
            drawVarLabel(midOff(O, A1, 0.26, -1), 'R', R, CSS.blue);
            const segA = 0.5 * R * R * (radA - Math.sin(radA)), segB = 0.5 * R * R * (radB - Math.sin(radB));
            drawVarLabel([0, cy + Rv * 0.72, 0.04], 'S_faja', segA - segB, CSS.amber, { unit: ' u²' });
            return true;
          }

          if (gk === 'gp_area_hoja_circular') {
            const R = pval('R', 4), deg = clamp(pval('alpha', 90), 30, 150);
            const rad = deg * (PI / 180);
            const Rv = 2.2, x0 = -Rv * 0.5, y0 = -Rv * 0.5 + 0.2;
            const P1 = [x0, y0, 0], P2 = [x0 + Rv, y0, 0], P3 = [x0 + Rv, y0 + Rv, 0], P4 = [x0, y0 + Rv, 0];
            addPoly([P1, P2, P3, P4], COL.blue, COL.blueEdge, 0.08, 0.026);
            addCircle2D(x0, y0, Rv, COL.cyan, COL.cyan, 0, 0.028, 0, PI * 0.5);
            addCircle2D(x0 + Rv, y0 + Rv, Rv, COL.amber, COL.amber, 0, 0.028, PI, PI * 1.5);
            const leaf = new THREE.Shape();
            leaf.moveTo(x0, y0 + Rv);
            leaf.absarc(x0, y0, Rv, PI * 0.5, 0, true);
            leaf.absarc(x0 + Rv, y0 + Rv, Rv, PI * 1.5, PI, true);
            addShapeFill(leaf, COL.rose, 0.36, 0.006);
            addSeg(P1, P3, COL.muted, 0.02, true);
            addAng(P1, [1, 0, 0], [0, 1, 0], deg, { symbolicText: 'α', radius: 0.45, color: COL.amber, colorCss: CSS.amber });
            drawVarLabel([0, y0 - 0.28, 0.04], 'R', R, CSS.blue);
            const sHoja = R * R * ((PI * deg) / 180 - Math.sin(rad));
            drawVarLabel([0, y0 + Rv * 0.5, 0.04], 'S_hoja', sHoja, CSS.rose, { unit: ' u²' });
            return true;
          }
        }
      }
      return false;
    };

    const handledTP3A = renderPlana3A(String(cfg.graphKey || ''));

    /* ---------- 1. SEGMENTOS Y PROPORCIONALIDAD ---------- */
    if (handledMA || handledES || handledTP3A) {
      // Escena dedicada Bloque 3, Bloque 4 o Complemento Plana renderizada
    } else if (mode === 'seg_basico') {
      const y0 = 1.2;
      const isNewton = /newton/.test(titleLow);
      const isArmonica = /armonica|descartes/.test(titleLow);
      const isPuntosMedios = /puntos medios/.test(titleLow);
      const isRazonDada = !isNewton && !isArmonica && !isPuntosMedios && (/razon dada/.test(titleLow) || Boolean(intent.hasMN));

      if (isRazonDada) {
        const mLen = Math.max(0.9, p.a || 3);
        const nLen = Math.max(0.9, p.a2 || 2);
        const tot = mLen + nLen;
        const A = [-tot / 2, y0, 0], P = [-tot / 2 + mLen, y0, 0], B = [tot / 2, y0, 0];
        addSeg([A[0] - 0.8, y0, 0], [B[0] + 0.8, y0, 0], COL.muted, 0.016, true);
        addSeg(A, P, COL.blueEdge, 0.04);
        addSeg(P, B, COL.cyan, 0.04);
        [[A, 'A', COL.amber, CSS.amber], [P, 'P', COL.rose, CSS.rose], [B, 'B', COL.amber, CSS.amber]].forEach(([pt, nm, dc, lc]) => {
          addDot(pt, dc, 0.088);
          addLbl([pt[0], y0 - 0.34, 0.04], nm, lc);
        });
        addQuote(A, P, 0.55, lblVal('m', mLen), COL.blueEdge, CSS.blue);
        addQuote(P, B, 0.55, lblVal('n', nLen), COL.cyan, CSS.cyan);
        addQuote(A, B, -0.82, sym ? 'AB' : `AB=${fmtExact(tot)}`, COL.amber, CSS.amber);
      } else if (isPuntosMedios) {
        const s1 = Math.max(1.4, p.a || 3.2);
        const s2 = Math.max(1.2, p.a2 || 2.4);
        const tot = s1 + s2;
        const A = [-tot / 2, y0, 0], B = [-tot / 2 + s1, y0, 0], C = [tot / 2, y0, 0];
        const M = [(A[0] + B[0]) / 2, y0, 0], N = [(B[0] + C[0]) / 2, y0, 0];
        addSeg([A[0] - 0.8, y0, 0], [C[0] + 0.8, y0, 0], COL.muted, 0.016, true);
        addSeg(A, B, COL.blueEdge, 0.038);
        addSeg(B, C, COL.cyan, 0.038);
        addSeg(M, N, COL.rose, 0.044);
        [[A, 'A'], [B, 'B'], [C, 'C']].forEach(([pt, nm]) => {
          addDot(pt, COL.amber, 0.085);
          addLbl([pt[0], y0 - 0.34, 0.04], nm, CSS.amber);
        });
        addDot(M, COL.emerald, 0.078);
        addDot(N, COL.rose, 0.078);
        addLbl([M[0], y0 - 0.34, 0.04], 'M', CSS.emerald);
        addLbl([N[0], y0 - 0.34, 0.04], 'N', CSS.rose);
        addTick(A, M, 1, COL.emerald, 0.22);
        addTick(M, B, 1, COL.emerald, 0.22);
        addTick(B, N, 2, COL.cyan, 0.22);
        addTick(N, C, 2, COL.cyan, 0.22);
        addQuote(M, N, 0.62, sym ? 'MN' : `MN=${fmtExact(tot / 2)}`, COL.rose, CSS.rose);
        addQuote(A, C, -0.82, sym ? 'AC' : `AC=${fmtExact(tot)}`, COL.amber, CSS.amber);
      } else if (isNewton) {
        const s1 = Math.max(1.6, p.a || 2.6);
        const s2 = Math.max(1.0, p.a2 || 1.4);
        const s3 = Math.max(1.0, p.c > 0 ? p.c : 1.8);
        const tot = s1 + s2 + s3;
        const xA = -tot / 2, xB = xA + s1, xC = xB + s2, xD = xC + s3;
        const A = [xA, y0, 0], O = [(xA + xB) / 2, y0, 0], B = [xB, y0, 0], C = [xC, y0, 0], D = [xD, y0, 0];
        addSeg([xA - 0.7, y0, 0], [xD + 0.7, y0, 0], COL.muted, 0.016, true);
        addSeg(A, B, COL.blueEdge, 0.038);
        addSeg(B, C, COL.cyan, 0.038);
        addSeg(C, D, COL.violet, 0.038);
        [[A, 'A'], [B, 'B'], [C, 'C'], [D, 'D']].forEach(([pt, nm]) => {
          addDot(pt, COL.amber, 0.085);
          addLbl([pt[0], y0 - 0.34, 0.04], nm, CSS.amber);
        });
        addDot(O, COL.emerald, 0.085);
        addLbl([O[0], y0 - 0.34, 0.04], 'O', CSS.emerald);
        addTick(A, O, 1, COL.emerald, 0.22);
        addTick(O, B, 1, COL.emerald, 0.22);
        addQuote(O, B, 0.52, lblVal('OB', B[0] - O[0]), COL.blueEdge, CSS.blue);
        addQuote(O, C, 1.06, lblVal('OC', C[0] - O[0]), COL.cyan, CSS.cyan);
        addQuote(O, D, -0.82, lblVal('OD', D[0] - O[0]), COL.rose, CSS.rose);
      } else if (isArmonica) {
        const s1 = Math.max(0.9, p.a || 2.0);
        const s2 = Math.max(0.8, p.a2 || 1.2);
        const s3 = Math.max(0.9, p.c > 0 ? p.c : 2.8);
        const tot = s1 + s2 + s3;
        const xA = -tot / 2, xB = xA + s1, xC = xB + s2, xD = xC + s3;
        const A = [xA, y0, 0], B = [xB, y0, 0], C = [xC, y0, 0], D = [xD, y0, 0];
        addSeg([xA - 0.7, y0, 0], [xD + 0.7, y0, 0], COL.muted, 0.016, true);
        addSeg(A, B, COL.blueEdge, 0.038);
        addSeg(B, C, COL.cyan, 0.038);
        addSeg(C, D, COL.violet, 0.038);
        [[A, 'A'], [B, 'B'], [C, 'C'], [D, 'D']].forEach(([pt, nm]) => {
          addDot(pt, COL.amber, 0.085);
          addLbl([pt[0], y0 - 0.34, 0.04], nm, CSS.amber);
        });
        addQuote(A, B, 0.55, sym ? 'AB' : `AB=${fmtExact(s1)}`, COL.blueEdge, CSS.blue);
        addQuote(B, C, 0.55, sym ? 'BC' : `BC=${fmtExact(s2)}`, COL.cyan, CSS.cyan);
        addQuote(C, D, 0.55, sym ? 'CD' : `CD=${fmtExact(s3)}`, COL.violet, CSS.violet);
        addQuote(A, D, -0.82, sym ? 'AD' : `AD=${fmtExact(tot)}`, COL.amber, CSS.amber);
      } else {
        const s1 = Math.max(0.8, p.a || 3);
        const s2 = Math.max(0.8, p.a2 || 2);
        const s3 = Math.max(0.8, p.c > 0 ? p.c : (s1 + s2) * 0.45);
        const tot = s1 + s2 + s3;
        const xA = -tot / 2, xB = xA + s1, xC = xB + s2, xD = xC + s3;
        const A = [xA, y0, 0], B = [xB, y0, 0], C = [xC, y0, 0], D = [xD, y0, 0];
        const M = [(xA + xB) / 2, y0, 0];

        addSeg([xA - 0.8, y0, 0], [xD + 0.8, y0, 0], COL.muted, 0.016, true);
        addSeg(A, B, COL.blueEdge, 0.038);
        addSeg(B, C, COL.cyan, 0.038);
        addSeg(C, D, COL.violet, 0.038);
        [A, B, C, D].forEach((pt, idx) => {
          addDot(pt, COL.amber, 0.085);
          addLbl([pt[0], y0 - 0.34, 0.04], ['A', 'B', 'C', 'D'][idx], CSS.amber);
        });
        addDot(M, COL.emerald, 0.068);
        addLbl([M[0], y0 - 0.34, 0.04], 'M', CSS.emerald);
        addTick(A, M, 1, COL.emerald, 0.22);
        addTick(M, B, 1, COL.emerald, 0.22);

        addQuote(A, B, 0.55, sym ? 'a' : `AB=${fmtExact(s1)}`, COL.blueEdge, CSS.blue);
        addQuote(B, C, 0.55, sym ? 'b' : `BC=${fmtExact(s2)}`, COL.cyan, CSS.cyan);
        addQuote(C, D, 0.55, sym ? 'c' : `CD=${fmtExact(s3)}`, COL.violet, CSS.violet);
        addQuote(A, D, -0.82, sym ? 'AD' : `AD=${fmtExact(tot)}`, COL.amber, CSS.amber);
      }
    } else if (mode === 'thales') {

      const h1 = clamp(p.a ? p.a * 0.65 : 1.9, 1.1, 2.8);
      const h2 = clamp(p.a2 ? p.a2 * 0.65 : 1.5, 1.0, 2.6);
      const y0 = 0.2, y1 = y0 + h1, y2 = y1 + h2;
      const deg1 = clamp(p.angle > 10 && p.angle < 88 ? p.angle : 70, 48, 84);
      const deg2 = 62;
      const cot1 = 1 / Math.tan((deg1 * PI) / 180);
      const cot2 = -1 / Math.tan((deg2 * PI) / 180);

      const A = [-2.2, y0, 0], B = [-2.2 + cot1 * h1, y1, 0], C = [-2.2 + cot1 * (h1 + h2), y2, 0];
      const D = [2.2, y0, 0], E = [2.2 + cot2 * h1, y1, 0], F = [2.2 + cot2 * (h1 + h2), y2, 0];
      const xMin = Math.min(A[0], C[0]) - 1.1, xMax = Math.max(D[0], F[0]) + 1.1;

            [y0, y1, y2].forEach((yy, idx) => {
        const pL = [xMin, yy, 0], pR = [xMax, yy, 0];
        addSeg(pL, pR, COL.blueEdge, 0.028);
        drawParallelMark(pL, pR, 1, COL.emerald, 0.16, 0.88);
        addLbl([xMin - 0.38, yy, 0.04], `L${['₁', '₂', '₃'][idx]}`, CSS.blue);
      });
      addLbl([xMax + 0.55, y1, 0.04], 'L₁ ∥ L₂ ∥ L₃', CSS.emerald);
      addSeg([A[0] - cot1 * 0.55, y0 - 0.55, 0], [C[0] + cot1 * 0.55, y2 + 0.55, 0], COL.amber, 0.036);
      addSeg([D[0] - cot2 * 0.55, y0 - 0.55, 0], [F[0] + cot2 * 0.55, y2 + 0.55, 0], COL.rose, 0.036);

      const pts = [[A, 'A'], [B, 'B'], [C, 'C'], [D, 'D'], [E, 'E'], [F, 'F']];
      pts.forEach(([pt, nm], i) => {
        addDot(pt, i < 3 ? COL.amber : COL.rose, 0.08);
        addLbl([pt[0] + (i < 3 ? -0.32 : 0.32), pt[1] + 0.2, 0.04], nm, i < 3 ? CSS.amber : CSS.rose);
      });

      const ab = Math.hypot(B[0] - A[0], B[1] - A[1]);
      const bc = Math.hypot(C[0] - B[0], C[1] - B[1]);
      const de = Math.hypot(E[0] - D[0], E[1] - D[1]);
      const ef = Math.hypot(F[0] - E[0], F[1] - E[1]);
      const useSegs = intentSegs.includes('AB') || intentSegs.includes('BC') || intentSegs.includes('DE') || !intentVars.includes('a');
      drawVarLabel([(A[0] + B[0]) / 2 - 0.56, (A[1] + B[1]) / 2, 0.04], useSegs ? 'AB' : 'a', ab, CSS.amber, { cands: useSegs ? ['AB', 'a', 'm'] : ['a', 'm', 'AB'] });
      drawVarLabel([(B[0] + C[0]) / 2 - 0.56, (B[1] + C[1]) / 2, 0.04], useSegs ? 'BC' : 'b', bc, CSS.amber, { cands: useSegs ? ['BC', 'b', 'n'] : ['b', 'n', 'BC'] });
      drawVarLabel([(D[0] + E[0]) / 2 + 0.56, (D[1] + E[1]) / 2, 0.04], useSegs ? 'DE' : 'c', de, CSS.rose, { cands: useSegs ? ['DE', 'c', 'p'] : ['c', 'p', 'DE'] });
      drawVarLabel([(E[0] + F[0]) / 2 + 0.56, (E[1] + F[1]) / 2, 0.04], useSegs ? 'EF' : 'd', ef, CSS.rose, { cands: useSegs ? ['EF', 'd', 'q'] : ['d', 'q', 'EF'] });


      addAng(A, [1, 0, 0], [B[0] - A[0], B[1] - A[1], 0], deg1, {
        editableKey: 'angle', label: angSym(0, 'θ₁'), symbolicText: angSym(0, 'θ₁'), minDeg: 48, maxDeg: 84, radius: 0.55, normal: [0, 0, 1],
      });
      addAng(D, [-1, 0, 0], [E[0] - D[0], E[1] - D[1], 0], deg2, {
        symbolicText: angSym(1, 'θ₂'), radius: 0.55, color: COL.rose, colorCss: CSS.rose, normal: [0, 0, 1],
      });

    /* ---------- 2. ÁNGULOS Y PARALELAS ---------- */
    } else if (mode === 'ang_simple') {
      const r = clamp(p.r || 3.2, 1.8, 5);
      const deg = clamp(p.angle || 60, 5, 355);
      const rad = (deg * PI) / 180;
      const O = [0, 0.3, 0], A = [r, 0.3, 0], B = [r * Math.cos(rad), 0.3 + r * Math.sin(rad), 0];
      const a1 = angSym(0, 'θ');
      addSeg(O, A, COL.blueEdge, 0.036);
      addSeg(O, B, COL.amber, 0.036);
      addDot(O, COL.amber, 0.085); addDot(A, COL.blueEdge, 0.07); addDot(B, COL.amber, 0.07);
      addLbl([O[0] - 0.3, O[1] - 0.28, 0.04], 'O', CSS.amber);
      addLbl([A[0] + 0.25, A[1] - 0.22, 0.04], 'A', CSS.blue);
      addLbl([B[0] + Math.cos(rad) * 0.28, B[1] + Math.sin(rad) * 0.28, 0.04], 'B', CSS.amber);
      addAng(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, {
        editableKey: 'angle', label: a1, symbolicText: a1, minDeg: 5, maxDeg: 355, radius: r * 0.34, normal: [0, 0, 1],
      });
    } else if (mode === 'ang_clasificacion') {
      const r = 3.2;
      const O = [0, 0.2, 0];
      const A = [r, 0.2, 0], D = [-r, 0.2, 0], R = [0, 0.2 + r, 0];
      const degAg = clamp(p.angle || 42, 15, 75);
      const degOb = clamp(raw.beta || 128, 105, 165);
      const rAg = (degAg * PI) / 180;
      const rOb = (degOb * PI) / 180;
      const B = [r * Math.cos(rAg), 0.2 + r * Math.sin(rAg), 0];
      const C = [r * Math.cos(rOb), 0.2 + r * Math.sin(rOb), 0];
      addSeg(D, A, COL.blueEdge, 0.032);
      addSeg(O, R, COL.emerald, 0.026, true);
      addSeg(O, B, COL.amber, 0.034);
      addSeg(O, C, COL.rose, 0.034);
      [O, A, B, C, D, R].forEach((pt) => addDot(pt, COL.amber, 0.068));
      addAng(O, [1, 0, 0], [0, 1, 0], 90, { radius: 0.45 });
      addAng(O, [1, 0, 0], [Math.cos(rAg), Math.sin(rAg), 0], degAg, { symbolicText: 'α', radius: 1.05, color: COL.amber, colorCss: CSS.amber });
      addAng(O, [1, 0, 0], [Math.cos(rOb), Math.sin(rOb), 0], degOb, { symbolicText: 'β', radius: 1.65, color: COL.rose, colorCss: CSS.rose });
      addLbl([B[0] + 0.35, B[1] + 0.15, 0.04], 'Agudo (α<90°)', CSS.amber);
      addLbl([R[0] + 0.1, R[1] + 0.28, 0.04], 'Recto (90°)', CSS.emerald);
      addLbl([C[0] - 0.55, C[1] + 0.18, 0.04], 'Obtuso (β>90°)', CSS.rose);
      addLbl([0, -0.25, 0.04], 'Llano (180°)', CSS.blue);
    } else if (mode === 'ang_opuestos') {
      const r = 3.1;
      const deg = clamp(p.angle || 52, 20, 80);
      const rad = (deg * PI) / 180;
      const O = [0, 0.8, 0];
      const A1 = [-r, 0.8, 0], A2 = [r, 0.8, 0];
      const B1 = [-r * Math.cos(rad), 0.8 - r * Math.sin(rad), 0];
      const B2 = [r * Math.cos(rad), 0.8 + r * Math.sin(rad), 0];
      addSeg(A1, A2, COL.blueEdge, 0.034);
      addSeg(B1, B2, COL.amber, 0.034);
      addDot(O, COL.amber, 0.085);
      addAng(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, { symbolicText: 'α', radius: 0.9, color: COL.amber, colorCss: CSS.amber });
      addAng(O, [-1, 0, 0], [-Math.cos(rad), -Math.sin(rad), 0], deg, { symbolicText: 'β', radius: 0.9, color: COL.amber, colorCss: CSS.amber });
      addAng(O, [Math.cos(rad), Math.sin(rad), 0], [-1, 0, 0], 180 - deg, { symbolicText: 'θ', radius: 1.15, color: COL.cyan, colorCss: CSS.cyan });
      addLbl([0, 0.8 + r * Math.sin(rad) + 0.35, 0.04], 'α = β  |  α + θ = 180°', CSS.emerald);
    } else if (mode === 'ang_alrededor') {
      const r = 2.4;
      const O1 = [-2.5, 0.2, 0];
      const A = [O1[0] - r, O1[1], 0], D = [O1[0] + r, O1[1], 0];
      const d1 = clamp(p.angle || 45, 20, 75);
      const d2 = clamp(raw.beta || 65, 25, 85);
      const r1 = (d1 * PI) / 180, r2 = ((d1 + d2) * PI) / 180;
      const B = [O1[0] + r * Math.cos(r1), O1[1] + r * Math.sin(r1), 0];
      const C = [O1[0] + r * Math.cos(r2), O1[1] + r * Math.sin(r2), 0];
      addSeg(A, D, COL.blueEdge, 0.034);
      addSeg(O1, B, COL.amber, 0.03);
      addSeg(O1, C, COL.cyan, 0.03);
      [O1, A, B, C, D].forEach((pt) => addDot(pt, COL.amber, 0.065));
      addAng(O1, [1, 0, 0], [Math.cos(r1), Math.sin(r1), 0], d1, { symbolicText: 'α', radius: 0.78, color: COL.amber, colorCss: CSS.amber });
      addAng(O1, [Math.cos(r1), Math.sin(r1), 0], [Math.cos(r2), Math.sin(r2), 0], d2, { symbolicText: 'β', radius: 0.95, color: COL.cyan, colorCss: CSS.cyan });
      addAng(O1, [Math.cos(r2), Math.sin(r2), 0], [-1, 0, 0], 180 - d1 - d2, { symbolicText: 'θ', radius: 0.78, color: COL.emerald, colorCss: CSS.emerald });
      addLbl([O1[0], O1[1] + r + 0.35, 0.04], 'α + β + θ = 180°', CSS.emerald);

      const O2 = [2.6, 1.2, 0];
      const rPt = 1.9;
      const angs = [0, 75, 165, 260];
      const cols = [COL.amber, COL.cyan, COL.emerald, COL.rose];
      const cssCols = [CSS.amber, CSS.cyan, CSS.emerald, CSS.rose];
      const wLbls = ['ω₁', 'ω₂', 'ω₃', 'ω₄'];
      addDot(O2, COL.amber, 0.075);
      for (let i = 0; i < 4; i++) {
        const aCur = (angs[i] * PI) / 180;
        const aNxt = ((i === 3 ? 360 : angs[i + 1]) * PI) / 180;
        const P = [O2[0] + rPt * Math.cos(aCur), O2[1] + rPt * Math.sin(aCur), 0];
        addSeg(O2, P, cols[i], 0.03);
        addDot(P, cols[i], 0.06);
        addAng(O2, [Math.cos(aCur), Math.sin(aCur), 0], [Math.cos(aNxt), Math.sin(aNxt), 0], (aNxt - aCur) * (180 / PI), {
          symbolicText: wLbls[i], radius: 0.72, color: cols[i], colorCss: cssCols[i],
        });
      }
      addLbl([O2[0], O2[1] + rPt + 0.38, 0.04], '∑ ωᵢ = 360°', CSS.amber);
    } else if (mode === 'ang_lados_paralelos') {
      const deg = clamp(p.angle || 55, 25, 78);
      const rad = (deg * PI) / 180;
      const r = 2.4;
      const O1 = [-1.8, 0.2, 0], A1 = [O1[0] + r, O1[1], 0], B1 = [O1[0] + r * Math.cos(rad), O1[1] + r * Math.sin(rad), 0];
      const O2 = [0.6, 1.1, 0], A2 = [O2[0] + r, O2[1], 0], B2 = [O2[0] + r * Math.cos(rad), O2[1] + r * Math.sin(rad), 0];
      addSeg(O1, A1, COL.blueEdge, 0.034); addSeg(O1, B1, COL.amber, 0.034);
      addSeg(O2, A2, COL.blueEdge, 0.034); addSeg(O2, B2, COL.amber, 0.034);
      drawParallelMark(O1, A1, 1, COL.emerald, 0.14, 0.55); drawParallelMark(O2, A2, 1, COL.emerald, 0.14, 0.55);
      drawParallelMark(O1, B1, 2, COL.cyan, 0.14, 0.55); drawParallelMark(O2, B2, 2, COL.cyan, 0.14, 0.55);
      addDot(O1, COL.amber, 0.075); addDot(O2, COL.amber, 0.075);
      addAng(O1, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, { symbolicText: 'α', radius: 0.85, color: COL.amber, colorCss: CSS.amber });
      addAng(O2, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, { symbolicText: 'β', radius: 0.85, color: COL.cyan, colorCss: CSS.cyan });
      addLbl([0, -0.35, 0.04], 'α = β (lados paralelos)', CSS.emerald);
    } else if (mode === 'ang_bisectrices_sup') {
      const r = 3.2;
      const deg = clamp(p.angle || 64, 24, 150);
      const rad = (deg * PI) / 180;
      const rM = rad / 2;
      const rN = (rad + PI) / 2;
      const O = [0, 0.2, 0], A = [r, 0.2, 0], C = [-r, 0.2, 0];
      const B = [r * Math.cos(rad), 0.2 + r * Math.sin(rad), 0];
      const M = [r * Math.cos(rM), 0.2 + r * Math.sin(rM), 0];
      const N = [r * Math.cos(rN), 0.2 + r * Math.sin(rN), 0];
      addSeg(C, A, COL.blueEdge, 0.036);
      addSeg(O, B, COL.muted, 0.028);
      addSeg(O, M, COL.amber, 0.034, true);
      addSeg(O, N, COL.cyan, 0.034, true);
      [O, A, B, C, M, N].forEach((pt) => addDot(pt, COL.amber, 0.068));
      addAng(O, [1, 0, 0], [Math.cos(rM), Math.sin(rM), 0], deg / 2, { symbolicText: 'α', radius: 1.0, color: COL.amber, colorCss: CSS.amber });
      addAng(O, [Math.cos(rM), Math.sin(rM), 0], [Math.cos(rad), Math.sin(rad), 0], deg / 2, { symbolicText: 'α', radius: 1.18, color: COL.amber, colorCss: CSS.amber });
      addAng(O, [Math.cos(rad), Math.sin(rad), 0], [Math.cos(rN), Math.sin(rN), 0], (180 - deg) / 2, { symbolicText: 'β', radius: 1.0, color: COL.cyan, colorCss: CSS.cyan });
      addAng(O, [Math.cos(rN), Math.sin(rN), 0], [-1, 0, 0], (180 - deg) / 2, { symbolicText: 'β', radius: 1.18, color: COL.cyan, colorCss: CSS.cyan });
      addAng(O, [Math.cos(rM), Math.sin(rM), 0], [Math.cos(rN), Math.sin(rN), 0], 90, { radius: 0.55, color: COL.emerald, colorCss: CSS.emerald });
      addLbl([M[0] + 0.22, M[1] + 0.16, 0.04], 'M', CSS.amber);
      addLbl([N[0] - 0.24, N[1] + 0.16, 0.04], 'N', CSS.cyan);
      addLbl([0, 0.2 + r + 0.28, 0.04], 'm∠MON = α + β = 90°', CSS.emerald);
    } else if (mode === 'ang_complemento') {
      const r = clamp(p.r || 3.2, 2, 4.8);
      const deg = clamp(p.angle > 5 && p.angle < 85 ? p.angle : 35, 8, 82);
      const rad = (deg * PI) / 180;
      const O = [-0.6, 0.2, 0], A = [O[0] + r, O[1], 0], C = [O[0], O[1] + r, 0];
      const B = [O[0] + r * Math.cos(rad), O[1] + r * Math.sin(rad), 0];
      const a1 = angSym(0, 'α');
      const a2 = angSym(1, `90° - ${a1}`);
      addSeg(O, A, COL.blueEdge, 0.036);
      addSeg(O, C, COL.blueEdge, 0.036);
      addSeg(O, B, COL.amber, 0.036);
      [O, A, B, C].forEach((pt) => addDot(pt, COL.amber, 0.075));
      const sq = r * 0.14;
      addSeg([O[0] + sq, O[1], 0.01], [O[0] + sq, O[1] + sq, 0.01], COL.emerald, 0.02);
      addSeg([O[0] + sq, O[1] + sq, 0.01], [O[0], O[1] + sq, 0.01], COL.emerald, 0.02);
      addAng(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, {
        editableKey: 'angle', label: a1, symbolicText: a1, minDeg: 8, maxDeg: 82, radius: r * 0.38, normal: [0, 0, 1],
      });
      addAng(O, [Math.cos(rad), Math.sin(rad), 0], [0, 1, 0], 90 - deg, {
        symbolicText: a2, radius: r * 0.48, color: COL.cyan, colorCss: CSS.cyan, normal: [0, 0, 1],
      });
      addLbl([O[0] - 0.3, O[1] - 0.25, 0.04], 'O', CSS.amber);
      addLbl([A[0] + 0.24, A[1] - 0.1, 0.04], 'A', CSS.blue);
      addLbl([B[0] + 0.22, B[1] + 0.2, 0.04], 'B', CSS.amber);
      addLbl([C[0] - 0.26, C[1] + 0.16, 0.04], 'C', CSS.blue);
      addLbl([O[0] + r * 0.6, O[1] + r * 0.92, 0.04], `${a1} + ${intentAngs[1] || 'β'} = 90°`, CSS.emerald);
    } else if (mode === 'ang_suplemento') {
      const r = clamp(p.r || 3.2, 2, 4.8);
      const deg = clamp(p.angle > 8 && p.angle < 172 ? p.angle : 55, 10, 170);
      const rad = (deg * PI) / 180;
      const O = [0, 0.3, 0], A = [-r, 0.3, 0], C = [r, 0.3, 0];
      const B = [r * Math.cos(rad), 0.3 + r * Math.sin(rad), 0];
      const a1 = angSym(0, 'α');
      const a2 = angSym(1, `180° - ${a1}`);
      addSeg(A, C, COL.blueEdge, 0.036);
      addSeg(O, B, COL.amber, 0.036);
      [A, O, C, B].forEach((pt) => addDot(pt, COL.amber, 0.075));
      addAng(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, {
        editableKey: 'angle', label: a1, symbolicText: a1, minDeg: 10, maxDeg: 170, radius: r * 0.36, normal: [0, 0, 1],
      });
      addAng(O, [Math.cos(rad), Math.sin(rad), 0], [-1, 0, 0], 180 - deg, {
        symbolicText: a2, radius: r * 0.46, color: COL.cyan, colorCss: CSS.cyan, normal: [0, 0, 1],
      });
      addLbl([A[0] - 0.25, A[1] - 0.26, 0.04], 'A', CSS.blue);
      addLbl([O[0], O[1] - 0.32, 0.04], 'O', CSS.amber);
      addLbl([C[0] + 0.25, C[1] - 0.26, 0.04], 'C', CSS.blue);
      addLbl([B[0] + Math.cos(rad) * 0.28, B[1] + Math.sin(rad) * 0.28, 0.04], 'B', CSS.amber);
      addLbl([0, 0.3 + r * 0.92, 0.04], `${a1} + ${intentAngs[1] || 'β'} = 180°`, CSS.emerald);
    } else if (mode === 'ang_paralelas') {
      const texCur = String(cfg.tex || st.formulaTex || '').toLowerCase();
      const isEscalera = /escalera/.test(titleLow);
      const isGen = !isEscalera && (/generalizada/.test(titleLow) || /\bx\s*\+\s*y\b/.test(texCur));
      const isZig = !isEscalera && !isGen && (/serrucho|quebrada|zigzag|poligonal/.test(titleLow) || Boolean(raw.quebrada));
      const sep = isGen ? 3.2 : 2.8;
      const y1 = 0.25, y2 = y1 + sep;
      addSeg([-3.4, y1, 0], [3.4, y1, 0], COL.blueEdge, 0.034);
      addSeg([-3.4, y2, 0], [3.4, y2, 0], COL.blueEdge, 0.034);
      drawParallelMark([-3.4, y2, 0], [3.4, y2, 0], 1, COL.emerald, 0.17, 0.88);
      drawParallelMark([-3.4, y1, 0], [3.4, y1, 0], 1, COL.emerald, 0.17, 0.88);
      drawVarLabel([-3.75, y2, 0.04], 'L₁', null, CSS.blue);
      drawVarLabel([-3.75, y1, 0.04], 'L₂', null, CSS.blue);
      drawVarLabel([3.72, y1 + sep * 0.5, 0.04], 'L₁ ∥ L₂', null, CSS.emerald);

      if (isGen) {
        const a1 = clamp(p.angle > 18 && p.angle < 62 ? p.angle : 34, 20, 60);
        const a2 = 30, a3 = 28, a4 = 36;
        const dy = sep / 4;
        const P0 = [-0.95, y2, 0];
        const P1 = [P0[0] + dy / Math.tan((a1 * PI) / 180), y2 - dy, 0];
        const P2 = [P1[0] - dy / Math.tan((a2 * PI) / 180), y2 - 2 * dy, 0];
        const P3 = [P2[0] + dy / Math.tan((a3 * PI) / 180), y2 - 3 * dy, 0];
        const P4 = [P3[0] - dy / Math.tan((a4 * PI) / 180), y1, 0];
        [P0, P1, P2, P3].forEach((pt, idx) => addSeg(pt, [P1, P2, P3, P4][idx], COL.amber, 0.038));
        [P0, P1, P2, P3, P4].forEach((pt) => addDot(pt, COL.amber, 0.075));

        const sA = angSym(0, 'α'), sB = angSym(1, 'β'), sT = angSym(2, 'θ');
        const latV = Array.isArray(intent.angleVars) ? intent.angleVars : [];
        const sX = latV[0] || 'x', sY = latV[1] || 'y';

        addAng(P0, [1, 0, 0], [P1[0] - P0[0], P1[1] - P0[1], 0], a1, {
          editableKey: 'angle', label: sA, symbolicText: sA, minDeg: 20, maxDeg: 60, radius: 0.48, color: COL.amber, colorCss: CSS.amber, normal: [0, 0, 1],
        });
        addAng(P2, [P1[0] - P2[0], P1[1] - P2[1], 0], [P3[0] - P2[0], P3[1] - P2[1], 0], a2 + a3, {
          symbolicText: sB, radius: 0.48, color: COL.amber, colorCss: CSS.amber, normal: [0, 0, 1],
        });
        addAng(P4, [1, 0, 0], [P3[0] - P4[0], P3[1] - P4[1], 0], a4, {
          symbolicText: sT, radius: 0.48, color: COL.amber, colorCss: CSS.amber, normal: [0, 0, 1],
        });
        addAng(P1, [P0[0] - P1[0], P0[1] - P1[1], 0], [P2[0] - P1[0], P2[1] - P1[1], 0], a1 + a2, {
          symbolicText: sX, radius: 0.48, color: COL.rose, colorCss: CSS.rose, normal: [0, 0, 1],
        });
        addAng(P3, [P2[0] - P3[0], P2[1] - P3[1], 0], [P4[0] - P3[0], P4[1] - P3[1], 0], a3 + a4, {
          symbolicText: sY, radius: 0.48, color: COL.cyan, colorCss: CSS.cyan, normal: [0, 0, 1],
        });
        addLbl([0, y2 + 0.44, 0.04], sym ? `${sA} + ${sB} + ${sT} = ${sX} + ${sY}` : `${fmtExact(a1 + a2 + a3 + a4)}° = ${fmtExact(a1 + a2 + a3 + a4)}°`, CSS.emerald, 'angle');
      } else if (isEscalera) {
        const d1 = clamp(p.angle > 22 && p.angle < 72 ? p.angle : 44, 24, 70);
        const d2 = clamp(Math.round((180 - d1) * 0.5), 32, 76);
        const d3 = 180 - d1 - d2;
        const r1 = (d1 * PI) / 180;
        const r2 = ((d1 + d2) * PI) / 180;
        const yMid = y1 + sep * 0.48;
        const P0 = [-1.45, y1, 0];
        const P1 = [P0[0] + (yMid - y1) / Math.tan(r1), yMid, 0];
        const P2 = [P1[0] + (y2 - yMid) / Math.tan(r2), y2, 0];
        const P3 = [P2[0] - 1.55, y2, 0];
        const P1ext = [P1[0] + Math.cos(r1) * 1.15, P1[1] + Math.sin(r1) * 1.15, 0];

        addSeg(P0, P1, COL.amber, 0.038);
        addSeg(P1, P2, COL.amber, 0.038);
        addSeg(P2, P3, COL.amber, 0.038);
        addSeg(P1, P1ext, COL.muted, 0.018, true);
        [P0, P1, P2, P3].forEach((pt) => addDot(pt, COL.amber, 0.078));

        addAng(P0, [1, 0, 0], [P1[0] - P0[0], P1[1] - P0[1], 0], d1, {
          editableKey: 'angle', label: 'α₁', symbolicText: 'α₁', minDeg: 24, maxDeg: 70, radius: 0.54, color: COL.amber, colorCss: CSS.amber, normal: [0, 0, 1],
        });
        addAng(P1, [P1ext[0] - P1[0], P1ext[1] - P1[1], 0], [P2[0] - P1[0], P2[1] - P1[1], 0], d2, {
          symbolicText: 'α₂', radius: 0.54, color: COL.cyan, colorCss: CSS.cyan, normal: [0, 0, 1],
        });
        addAng(P2, [1, 0, 0], [P1[0] - P2[0], P1[1] - P2[1], 0], d3, {
          symbolicText: 'α₃', radius: 0.54, color: COL.rose, colorCss: CSS.rose, normal: [0, 0, 1],
        });
        addLbl([0, y2 + 0.44, 0.04], sym ? 'α₁ + α₂ + α₃ = 180°' : `${fmtExact(d1)}° + ${fmtExact(d2)}° + ${fmtExact(d3)}° = 180°`, CSS.emerald, 'angle');
      } else if (isZig) {

        const deg1 = clamp(p.angle > 15 && p.angle < 75 ? p.angle : 38, 18, 72);
        const deg2 = 32;
        const P = [0.6, y1 + sep * 0.48, 0];
        const Ptop = [P[0] - (y2 - P[1]) / Math.tan((deg1 * PI) / 180), y2, 0];
        const Pbot = [P[0] - (P[1] - y1) / Math.tan((deg2 * PI) / 180), y1, 0];
        const a1 = angSym(0, 'α');
        const a2 = angSym(1, 'β');
        const ax = intent.targetVar || angSym(2, 'x');
        addSeg(Ptop, P, COL.amber, 0.038);
        addSeg(P, Pbot, COL.amber, 0.038);
        [Ptop, P, Pbot].forEach((pt) => addDot(pt, COL.amber, 0.08));
        addSeg([P[0] - 1.5, P[1], 0], [P[0] + 1.1, P[1], 0], COL.muted, 0.018, true);
        addAng(Ptop, [1, 0, 0], [P[0] - Ptop[0], P[1] - Ptop[1], 0], deg1, {
          editableKey: 'angle', label: a1, symbolicText: a1, minDeg: 18, maxDeg: 72, radius: 0.55, normal: [0, 0, 1],
        });
        addAng(Pbot, [1, 0, 0], [P[0] - Pbot[0], P[1] - Pbot[1], 0], deg2, {
          symbolicText: a2, radius: 0.55, color: COL.cyan, colorCss: CSS.cyan, normal: [0, 0, 1],
        });
        addAng(P, [Ptop[0] - P[0], Ptop[1] - P[1], 0], [Pbot[0] - P[0], Pbot[1] - P[1], 0], deg1 + deg2, {
          symbolicText: ax, radius: 0.62, color: COL.rose, colorCss: CSS.rose, normal: [0, 0, 1],
        });
      } else {
        const deg = clamp(p.angle > 18 && p.angle < 162 ? p.angle : 58, 20, 160);
        const cot = 1 / Math.tan((deg * PI) / 180);
        const P2 = [-cot * sep * 0.5, y1, 0];
        const P1 = [cot * sep * 0.5, y2, 0];
        const a1 = angSym(0, 'θ');
        const a2 = angSym(1, `180° - ${a1}`);
        addSeg([P2[0] - cot * 0.85, y1 - 0.85, 0], [P1[0] + cot * 0.85, y2 + 0.85, 0], COL.amber, 0.038);
        addDot(P1, COL.amber, 0.08);
        addDot(P2, COL.amber, 0.08);
        addAng(P2, [1, 0, 0], [P1[0] - P2[0], P1[1] - P2[1], 0], deg, {
          editableKey: 'angle', label: a1, symbolicText: a1, minDeg: 20, maxDeg: 160, radius: 0.58, normal: [0, 0, 1],
        });
        addAng(P1, [-1, 0, 0], [P2[0] - P1[0], P2[1] - P1[1], 0], deg, {
          symbolicText: a1, radius: 0.58, color: COL.amber, colorCss: CSS.amber, normal: [0, 0, 1],
        });
        addAng(P1, [P2[0] - P1[0], P2[1] - P1[1], 0], [1, 0, 0], 180 - deg, {
          symbolicText: a2, radius: 0.52, color: COL.cyan, colorCss: CSS.cyan, normal: [0, 0, 1],
        });
      }

    /* ---------- 3. TRIÁNGULOS Y ESCENAS DE 2 TRIÁNGULOS ---------- */
    } else if (mode === 'tri_lineas') {
      const base = clamp(p.a || 5.2, 2.5, 7.5);
      const hT = clamp(p.h || 3.4, 2.0, 5.5);
      const A = [-base / 2, 0, 0], B = [base / 2, 0, 0], C = [-base * 0.14, hT, 0];
      const sub = String(raw.subtype || raw.linea || titleLow);
      const isBaseMedia = /base media|puntos medios/.test(sub);
      addPoly([A, B, C], COL.blue, COL.blueEdge, 0.18, 0.036);
      addLbl([A[0] - 0.28, -0.24, 0.04], 'A', CSS.amber);
      addLbl([B[0] + 0.28, -0.24, 0.04], isBaseMedia ? 'C' : 'B', CSS.amber);
      addLbl([C[0], C[1] + 0.3, 0.04], isBaseMedia ? 'B' : 'C', CSS.amber);

      if (/bisect/.test(sub)) {
        const sCA = Math.hypot(A[0] - C[0], A[1] - C[1]);
        const sCB = Math.hypot(B[0] - C[0], B[1] - C[1]);
        const t = sCA / (sCA + sCB);
        const D = [A[0] + (B[0] - A[0]) * t, 0, 0];
        const aBis = angSym(0, 'α');
        addSeg(C, D, COL.rose, 0.03, true);
        addDot(D, COL.rose, 0.075);
        addLbl([D[0], -0.32, 0.04], 'D (Bisectriz)', CSS.rose);
        const uA = [A[0] - C[0], A[1] - C[1], 0], uD = [D[0] - C[0], D[1] - C[1], 0], uB = [B[0] - C[0], B[1] - C[1], 0];
        const halfDeg = (Math.acos(clamp((uA[0] * uD[0] + uA[1] * uD[1]) / (Math.hypot(uA[0], uA[1]) * Math.hypot(uD[0], uD[1])), -1, 1)) * 180) / PI;
        addAng(C, uA, uD, halfDeg, { symbolicText: aBis, radius: 0.56, color: COL.amber, colorCss: CSS.amber });
        addAng(C, uD, uB, halfDeg, { symbolicText: aBis, radius: 0.66, color: COL.cyan, colorCss: CSS.cyan });
        if (sym) {
          addLbl([(A[0] + C[0]) / 2 - 0.36, (A[1] + C[1]) / 2 + 0.14, 0.04], 'a', CSS.blue);
          addLbl([(B[0] + C[0]) / 2 + 0.36, (B[1] + C[1]) / 2 + 0.14, 0.04], 'b', CSS.blue);
          addLbl([(A[0] + D[0]) / 2, -0.3, 0.04], 'm', CSS.amber);
          addLbl([(B[0] + D[0]) / 2, -0.3, 0.04], 'n', CSS.cyan);
        }
      } else if (isBaseMedia) {
        const M = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2, 0];
        const N = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2, 0];
        addSeg(M, N, COL.amber, 0.036, true);
        drawParallelMark(M, N, 1, COL.emerald, 0.16, 0.5);
        drawParallelMark(A, B, 1, COL.emerald, 0.16, 0.5);
        addDot(M, COL.emerald, 0.075); addDot(N, COL.emerald, 0.075);
        addTick(A, M, 1, COL.emerald, 0.18); addTick(M, C, 1, COL.emerald, 0.18);
        addTick(B, N, 2, COL.cyan, 0.18); addTick(N, C, 2, COL.cyan, 0.18);
        addLbl([M[0] - 0.34, M[1], 0.04], 'M', CSS.emerald);
        addLbl([N[0] + 0.34, N[1], 0.04], 'N', CSS.emerald);
        addLbl([(M[0] + N[0]) / 2, M[1] + 0.3, 0.04], sym ? 'MN = AC/2' : `MN = ${fmtExact(base / 2)}`, CSS.amber, 'measure');
        addLbl([0, -0.34, 0.04], sym ? 'AC' : `AC = ${fmtExact(base)}`, CSS.blue, 'measure');

      } else if (/mediatriz|circuncentro/.test(sub)) {
        const M = [0, 0, 0];
        addSeg([0, -0.6, 0], [0, hT + 0.5, 0], COL.emerald, 0.03, true);
        addDot(M, COL.emerald, 0.075);
        addTick(A, M, 1, COL.emerald, 0.2); addTick(M, B, 1, COL.emerald, 0.2);
        addAng(M, [1, 0, 0], [0, 1, 0], 90, { radius: 0.45 });
        addLbl([0.28, hT + 0.35, 0.04], 'Mediatriz', CSS.emerald);
      } else if (/mediana|baricentro/.test(sub)) {
        const M = [0, 0, 0];
        addSeg(C, M, COL.emerald, 0.032, true);
        addDot(M, COL.emerald, 0.075);
        addTick(A, M, 1, COL.emerald, 0.2); addTick(M, B, 1, COL.emerald, 0.2);
        addLbl([0, -0.34, 0.04], 'M (Mediana)', CSS.emerald);
      } else {
        const H = [C[0], 0, 0];
        addSeg(C, H, COL.emerald, 0.032, true);
        addDot(H, COL.emerald, 0.075);
        addAng(H, [1, 0, 0], [0, 1, 0], 90, { radius: 0.45 });
        addLbl([H[0] + 0.28, hT * 0.5, 0.04], lblVal('h', hT), CSS.emerald);
        addLbl([H[0], -0.32, 0.04], 'H', CSS.emerald);
      }
    } else if (mode === 'tri_relaciones') {
      let m, n, c, hAlt, catA, catB;
      if (Number(raw.m) > 0 && Number(raw.n) > 0) {
        m = Number(raw.m); n = Number(raw.n);
        c = m + n; hAlt = Math.sqrt(m * n);
        catA = Math.sqrt(c * m); catB = Math.sqrt(c * n);
      } else {
        catA = Math.max(1.2, p.a || 3);
        catB = Math.max(1.2, p.h || 4);
        c = Math.hypot(catA, catB);
        m = (catA * catA) / c;
        n = (catB * catB) / c;
        hAlt = (catA * catB) / c;
      }
      const A = [-c / 2, 0, 0], C = [c / 2, 0, 0], H = [-c / 2 + m, 0, 0], B = [-c / 2 + m, hAlt, 0];
      addPoly([A, C, B], COL.blue, COL.blueEdge, 0.18, 0.036);
      addSeg(B, H, COL.emerald, 0.032, true);
      addDot(H, COL.emerald, 0.075);

      const radM = clamp(Math.min(hAlt, m, n) * 0.28, 0.24, 0.5);
      const a1 = angSym(0, 'α');
      const a2 = angSym(1, 'β');
      addAng(B, [A[0] - B[0], A[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], 90, { radius: radM });
      addAng(H, [1, 0, 0], [0, 1, 0], 90, { radius: radM * 0.9 });
      const degA = (Math.atan2(hAlt, m) * 180) / PI;
      addAng(A, [1, 0, 0], [B[0] - A[0], B[1] - A[1], 0], degA, { symbolicText: a1, radius: radM * 1.15, color: COL.amber, colorCss: CSS.amber });
      addAng(C, [-1, 0, 0], [B[0] - C[0], B[1] - C[1], 0], 90 - degA, { symbolicText: a2, radius: radM * 1.15, color: COL.cyan, colorCss: CSS.cyan });

      addLbl([A[0] - 0.28, -0.22, 0.04], 'A', CSS.amber);
      addLbl([C[0] + 0.28, -0.22, 0.04], 'C', CSS.amber);
      addLbl([B[0], B[1] + 0.32, 0.04], 'B', CSS.amber);
      addLbl([H[0], -0.28, 0.04], 'H', CSS.emerald);
      addLbl([(A[0] + B[0]) / 2 - 0.42, (A[1] + B[1]) / 2 + 0.18, 0.04], lblVal('a', catA), CSS.blue);
      addLbl([(B[0] + C[0]) / 2 + 0.42, (B[1] + C[1]) / 2 + 0.18, 0.04], lblVal('b', catB), CSS.blue);
      addLbl([H[0] + 0.34, hAlt * 0.5, 0.04], lblVal('h', hAlt), CSS.emerald);
       addQuote(A, H, -0.58, lblVal('m', m), COL.amber, CSS.amber);
      addQuote(H, C, -0.58, lblVal('n', n), COL.cyan, CSS.cyan);
      addQuote(A, C, -1.16, lblVal('c', c), COL.muted, CSS.blue);
      }
      else if (mode === 'tri_correspondencia') {
        const A = [-2.8, 0, 0], B = [2.8, 0, 0], C = [-1.4, 3.1, 0];
        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.18, 0.036);
        const degA = (Math.atan2(3.1, 1.4) * 180) / PI;
        const degB = (Math.atan2(3.1, 4.2) * 180) / PI;
        addAng(A, [1, 0, 0], [C[0] - A[0], C[1] - A[1], 0], degA, { symbolicText: 'α', radius: 0.65, color: COL.amber, colorCss: CSS.amber });
        addAng(B, [-1, 0, 0], [C[0] - B[0], C[1] - B[1], 0], degB, { symbolicText: 'β', radius: 0.78, color: COL.cyan, colorCss: CSS.cyan });
        addLbl([A[0] - 0.25, -0.24, 0.04], 'A', CSS.amber);
        addLbl([B[0] + 0.25, -0.24, 0.04], 'B', CSS.amber);
        addLbl([C[0], C[1] + 0.28, 0.04], 'C', CSS.amber);
        addLbl([(B[0] + C[0]) / 2 + 0.35, (B[1] + C[1]) / 2 + 0.15, 0.04], 'a (mayor)', CSS.amber);
        addLbl([(A[0] + C[0]) / 2 - 0.45, (A[1] + C[1]) / 2 + 0.15, 0.04], 'b (menor)', CSS.cyan);
        addLbl([0, -0.45, 0.04], 'a > b  ⇔  α > β', CSS.emerald);
      } else if (mode === 'tri_isosceles_prop') {
        const base = clamp(p.a || 4.8, 2.8, 6.8);
        const hT = clamp(p.h || 3.8, 2.2, 5.2);
        const A = [-base / 2, 0, 0], C = [base / 2, 0, 0], B = [0, hT, 0], H = [0, 0, 0];
        addPoly([A, C, B], COL.blue, COL.blueEdge, 0.18, 0.036);
        addSeg(B, H, COL.emerald, 0.032, true);
        addDot(H, COL.emerald, 0.075);
        addTick(A, B, 2, COL.amber, 0.18); addTick(B, C, 2, COL.amber, 0.18);
        addTick(A, H, 1, COL.emerald, 0.16); addTick(H, C, 1, COL.emerald, 0.16);
        addAng(H, [1, 0, 0], [0, 1, 0], 90, { radius: 0.4 });
        const halfTop = (Math.atan2(base / 2, hT) * 180) / PI;
        addAng(B, [A[0] - B[0], A[1] - B[1], 0], [0, -1, 0], halfTop, { symbolicText: 'θ', radius: 0.72, color: COL.amber, colorCss: CSS.amber });
        addAng(B, [0, -1, 0], [C[0] - B[0], C[1] - B[1], 0], halfTop, { symbolicText: 'θ', radius: 0.84, color: COL.cyan, colorCss: CSS.cyan });
        addLbl([A[0] - 0.25, -0.24, 0.04], 'A', CSS.blue);
        addLbl([C[0] + 0.25, -0.24, 0.04], 'C', CSS.blue);
        addLbl([B[0], B[1] + 0.28, 0.04], 'B', CSS.amber);
        addLbl([H[0], -0.32, 0.04], 'H (altura = mediana = bisectriz)', CSS.emerald);
      } else if (mode === 'tri_notable') {
        const ang1 = clamp(Number(raw.ang1) || 30, 12, 78);
        const ang2 = clamp(Number(raw.ang2) || (90 - ang1), 12, 78);
        const rad1 = (ang1 * PI) / 180;
        const hyp = 5.4;
        const catA = hyp * Math.cos(rad1);
        const catB = hyp * Math.sin(rad1);
        const A = [-catA / 2, 0, 0], B = [catA / 2, 0, 0], C = [catA / 2, catB, 0];
        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.2, 0.038);
        const radM = clamp(Math.min(catA, catB) * 0.34, 0.26, 0.55);
        addAng(B, [-1, 0, 0], [0, 1, 0], 90, { radius: radM * 0.85 });
        const lblAng1 = raw.ang1Label || `${ang1}°`;
        const lblAng2 = raw.ang2Label || `${ang2}°`;
        addAng(A, [1, 0, 0], [C[0] - A[0], C[1] - A[1], 0], ang1, {
          symbolicText: lblAng1, radius: Math.max(0.55, radM * 1.45), color: COL.amber, colorCss: CSS.amber,
        });
        addAng(C, [0, -1, 0], [A[0] - C[0], A[1] - C[1], 0], ang2, {
          symbolicText: lblAng2, radius: Math.max(0.45, radM * 1.15), color: COL.cyan, colorCss: CSS.cyan,
        });
        addLbl([A[0] - 0.25, -0.22, 0.04], 'A', CSS.amber);
        addLbl([B[0] + 0.25, -0.22, 0.04], 'B', CSS.blue);
        addLbl([C[0] + 0.1, C[1] + 0.28, 0.04], 'C', CSS.cyan);
        addLbl([(A[0] + B[0]) / 2, -0.34, 0.04], raw.lblA || 'a', CSS.blue);
        addLbl([B[0] + 0.42, catB / 2, 0.04], raw.lblB || 'b', CSS.amber);
        addLbl([(A[0] + C[0]) / 2 - 0.42, (A[1] + C[1]) / 2 + 0.22, 0.04], raw.lblC || 'c', CSS.emerald);
        if (raw.showAlt) {
          const acx = C[0] - A[0], acy = C[1] - A[1];
          const acLen2 = acx * acx + acy * acy;
          const tH = ((B[0] - A[0]) * acx + (B[1] - A[1]) * acy) / acLen2;
          const H = [A[0] + tH * acx, A[1] + tH * acy, 0];
          addSeg(B, H, COL.emerald, 0.032, true);
          addDot(H, COL.emerald, 0.072);
          addAng(H, [A[0] - H[0], A[1] - H[1], 0], [B[0] - H[0], B[1] - H[1], 0], 90, { radius: 0.26 });
          addLbl([(B[0] + H[0]) / 2 + 0.48, (B[1] + H[1]) / 2 - 0.08, 0.04], raw.lblH || 'h = c/4', CSS.emerald);
        }
      }
      else if (mode === 'tri_semejanza') {
      const isCong = /congruen/.test(titleLow) || raw.congruente === true;
      if (isCong) {
        const bw = 2.05, bh = 1.6;
        const degA = (Math.atan2(bh, bw * 0.34) * 180) / PI;
        const degB = (Math.atan2(bh, bw * 0.66) * 180) / PI;
        const cases = [
          { tag: 'LAL (Lado-Ángulo-Lado)', oy: 4.1, kind: 'LAL', colCss: CSS.emerald },
          { tag: 'ALA (Ángulo-Lado-Ángulo)', oy: 1.4, kind: 'ALA', colCss: CSS.blue },
          { tag: 'LLL (Lado-Lado-Lado)', oy: -1.3, kind: 'LLL', colCss: CSS.amber },
        ];
        for (const cs of cases) {
          const oy = cs.oy;
          const A1 = [-2.55, oy, 0], B1 = [-2.55 + bw, oy, 0], C1 = [-2.55 + bw * 0.34, oy + bh, 0];
          const A2 = [0.5, oy, 0], B2 = [0.5 + bw, oy, 0], C2 = [0.5 + bw * 0.34, oy + bh, 0];
          addPoly([A1, B1, C1], COL.blue, COL.blueEdge, 0.18, 0.032);
          addPoly([A2, B2, C2], COL.amber, COL.amber, 0.18, 0.032);
          addLbl([0, oy + bh + 0.36, 0.04], cs.tag, cs.colCss);
          addLbl([0, oy + bh * 0.45, 0.04], '≅', CSS.emerald);
          addLbl([A1[0] - 0.18, oy - 0.16, 0.04], 'A', CSS.blue);
          addLbl([B1[0] + 0.18, oy - 0.16, 0.04], 'B', CSS.blue);
          addLbl([C1[0], oy + bh + 0.2, 0.04], 'C', CSS.blue);
          addLbl([A2[0] - 0.18, oy - 0.16, 0.04], "A'", CSS.amber);
          addLbl([B2[0] + 0.18, oy - 0.16, 0.04], "B'", CSS.amber);
          addLbl([C2[0], oy + bh + 0.2, 0.04], "C'", CSS.amber);

          if (cs.kind === 'LAL') {
            addTick(B1, C1, 1, COL.amber, 0.14); addTick(B2, C2, 1, COL.amber, 0.14);
            addTick(A1, B1, 2, COL.cyan, 0.14); addTick(A2, B2, 2, COL.cyan, 0.14);
            addAng(B1, [-1, 0, 0], [C1[0] - B1[0], C1[1] - B1[1], 0], degB, { symbolicText: 'β', radius: 0.4, color: COL.emerald, colorCss: CSS.emerald });
            addAng(B2, [-1, 0, 0], [C2[0] - B2[0], C2[1] - B2[1], 0], degB, { symbolicText: 'β', radius: 0.4, color: COL.emerald, colorCss: CSS.emerald });
            addLbl([(B1[0] + C1[0]) / 2 + 0.24, (B1[1] + C1[1]) / 2 + 0.1, 0.04], 'a', CSS.amber);
            addLbl([(B2[0] + C2[0]) / 2 + 0.24, (B2[1] + C2[1]) / 2 + 0.1, 0.04], 'a', CSS.amber);
            addLbl([(A1[0] + B1[0]) / 2, oy - 0.24, 0.04], 'c', CSS.cyan);
            addLbl([(A2[0] + B2[0]) / 2, oy - 0.24, 0.04], 'c', CSS.cyan);
          } else if (cs.kind === 'ALA') {
            addTick(A1, B1, 1, COL.emerald, 0.14); addTick(A2, B2, 1, COL.emerald, 0.14);
            addAng(A1, [1, 0, 0], [C1[0] - A1[0], C1[1] - A1[1], 0], degA, { symbolicText: 'α', radius: 0.36, color: COL.amber, colorCss: CSS.amber });
            addAng(B1, [-1, 0, 0], [C1[0] - B1[0], C1[1] - B1[1], 0], degB, { symbolicText: 'β', radius: 0.38, color: COL.cyan, colorCss: CSS.cyan });
            addAng(A2, [1, 0, 0], [C2[0] - A2[0], C2[1] - A2[1], 0], degA, { symbolicText: 'α', radius: 0.36, color: COL.amber, colorCss: CSS.amber });
            addAng(B2, [-1, 0, 0], [C2[0] - B2[0], C2[1] - B2[1], 0], degB, { symbolicText: 'β', radius: 0.38, color: COL.cyan, colorCss: CSS.cyan });
            addLbl([(A1[0] + B1[0]) / 2, oy - 0.24, 0.04], 'c', CSS.emerald);
            addLbl([(A2[0] + B2[0]) / 2, oy - 0.24, 0.04], 'c', CSS.emerald);
          } else {
            addTick(B1, C1, 1, COL.amber, 0.14); addTick(B2, C2, 1, COL.amber, 0.14);
            addTick(A1, C1, 2, COL.cyan, 0.14); addTick(A2, C2, 2, COL.cyan, 0.14);
            addTick(A1, B1, 3, COL.emerald, 0.14); addTick(A2, B2, 3, COL.emerald, 0.14);
            addLbl([(B1[0] + C1[0]) / 2 + 0.24, (B1[1] + C1[1]) / 2 + 0.1, 0.04], 'a', CSS.amber);
            addLbl([(B2[0] + C2[0]) / 2 + 0.24, (B2[1] + C2[1]) / 2 + 0.1, 0.04], 'a', CSS.amber);
            addLbl([(A1[0] + C1[0]) / 2 - 0.24, (A1[1] + C1[1]) / 2 + 0.1, 0.04], 'b', CSS.cyan);
            addLbl([(A2[0] + C2[0]) / 2 - 0.24, (A2[1] + C2[1]) / 2 + 0.1, 0.04], 'b', CSS.cyan);
            addLbl([(A1[0] + B1[0]) / 2, oy - 0.24, 0.04], 'c', CSS.emerald);
            addLbl([(A2[0] + B2[0]) / 2, oy - 0.24, 0.04], 'c', CSS.emerald);
          }
        }
      } else {
      const k = clamp(Number(raw.k) || 0.62, 0.45, 0.85);
      const b1 = clamp(p.a || 3.6, 2.2, 4.8);
      const h1 = clamp(p.h || 2.8, 1.8, 4.0);
      const xShift1 = -b1 * 0.72 - 0.45;
      const xShift2 = b1 * 0.55 + 0.55;

      const A1 = [xShift1, 0, 0], B1 = [xShift1 + b1, 0, 0], C1 = [xShift1 + b1 * 0.34, h1, 0];
      const A2 = [xShift2, 0, 0], B2 = [xShift2 + b1 * k, 0, 0], C2 = [xShift2 + b1 * 0.34 * k, h1 * k, 0];

      addPoly([A1, B1, C1], COL.blue, COL.blueEdge, 0.2, 0.036);
      addPoly([A2, B2, C2], COL.amber, COL.amber, 0.22, 0.034);

      const degA = (Math.atan2(h1, b1 * 0.34) * 180) / PI;
      const degB = (Math.atan2(h1, b1 * 0.66) * 180) / PI;
      const degC = 180 - degA - degB;
      const r1 = clamp(Math.min(b1, h1) * 0.2, 0.28, 0.52);
      const r2 = r1 * Math.max(0.7, k);
      const a1 = angSym(0, 'α'), a2 = angSym(1, 'β'), a3 = angSym(2, 'γ');

      addAng(A1, [1, 0, 0], [C1[0] - A1[0], C1[1] - A1[1], 0], degA, { symbolicText: a1, radius: r1, color: COL.amber, colorCss: CSS.amber });
      addAng(B1, [-1, 0, 0], [C1[0] - B1[0], C1[1] - B1[1], 0], degB, { symbolicText: a2, radius: r1, color: COL.cyan, colorCss: CSS.cyan });
      addAng(C1, [A1[0] - C1[0], A1[1] - C1[1], 0], [B1[0] - C1[0], B1[1] - C1[1], 0], degC, { symbolicText: a3, radius: r1, color: COL.emerald, colorCss: CSS.emerald });

      addAng(A2, [1, 0, 0], [C2[0] - A2[0], C2[1] - A2[1], 0], degA, { symbolicText: a1, radius: r2, color: COL.amber, colorCss: CSS.amber });
      addAng(B2, [-1, 0, 0], [C2[0] - B2[0], C2[1] - B2[1], 0], degB, { symbolicText: a2, radius: r2, color: COL.cyan, colorCss: CSS.cyan });
      addAng(C2, [A2[0] - C2[0], A2[1] - C2[1], 0], [B2[0] - C2[0], B2[1] - C2[1], 0], degC, { symbolicText: a3, radius: r2, color: COL.emerald, colorCss: CSS.emerald });

      addLbl([A1[0] - 0.24, -0.24, 0.04], 'A', CSS.blue);
      addLbl([B1[0] + 0.24, -0.24, 0.04], 'B', CSS.blue);
      addLbl([C1[0], C1[1] + 0.28, 0.04], 'C', CSS.blue);
      addLbl([A2[0] - 0.24, -0.24, 0.04], "A'", CSS.amber);
      addLbl([B2[0] + 0.24, -0.24, 0.04], "B'", CSS.amber);
      addLbl([C2[0], C2[1] + 0.28, 0.04], "C'", CSS.amber);
      if (sym) {
        addLbl([(A1[0] + B1[0]) / 2, -0.34, 0.04], 'c', CSS.blue);
        addLbl([(A2[0] + B2[0]) / 2, -0.34, 0.04], isCong ? 'c' : 'kc', CSS.amber);
        addLbl([(B1[0] + A2[0]) / 2, h1 * 0.45, 0.04], isCong ? '≅' : '~ (k)', CSS.emerald);
      } else {
        addLbl([(B1[0] + A2[0]) / 2, h1 * 0.45, 0.04], isCong ? '≅ (k=1)' : `~ (k=${fmtExact(k)})`, CSS.emerald);
      }
      }

    /* ---------- 4. CIRCUNFERENCIA Y COMBINACIONES DE 2 FIGURAS ---------- */
    } else if (mode === 'circ_angulos') {
      const R = clamp(p.r || 2.4, 1.4, 4.2);
      const deg = clamp(p.angle > 15 && p.angle < 170 ? p.angle : 80, 20, 165);
      const rad = (deg * PI) / 180;
      const O = [0, R, 0];
      const A = [R, R, 0], B = [R * Math.cos(rad), R + R * Math.sin(rad), 0];
      addCircle2D(0, R, R, COL.blue, COL.blueEdge, 0.12, 0.032);
      addCircle2D(0, R, R + 0.02, COL.amber, COL.amber, 0, 0.048, 0, rad);
      addDot(O, COL.blueEdge, 0.075); addDot(A, COL.amber, 0.08); addDot(B, COL.amber, 0.08);

      const isSemi = /semi/.test(titleLow) || Boolean(raw.semiinscrito);
      const isInsc = !isSemi && (/inscrit/.test(titleLow) || Boolean(raw.inscrito));
      const arcSym = intent.isHalfAngle ? angSym(0, 'θ') : `2${angSym(0, 'α')}`;
      const halfSym = intent.targetVar === 'x' ? 'x' : intent.isHalfAngle ? `${angSym(0, 'θ')}/2` : angSym(0, 'α');

      if (isSemi) {
        addSeg(O, A, COL.muted, 0.022, true);
        addSeg(A, B, COL.cyan, 0.038);
        const Ttop = [R, R + R * 0.95, 0], Tbot = [R, R - R * 0.65, 0];
        addSeg(Tbot, Ttop, COL.rose, 0.036);
        addAng(A, [-1, 0, 0], [0, -1, 0], 90, { radius: R * 0.18 });
        addAng(A, [0, 1, 0], [B[0] - A[0], B[1] - A[1], 0], deg / 2, {
          editableKey: 'semi_angle', label: halfSym, symbolicText: halfSym, minDeg: 10, maxDeg: 82, radius: R * 0.34, color: COL.rose, colorCss: CSS.rose,
        });
        addLbl([Ttop[0] + 0.25, Ttop[1], 0.04], 'Tangente', CSS.rose);
      } else if (isInsc) {
        const pAng = rad * 0.5 + PI;
        const P = [R * Math.cos(pAng), R + R * Math.sin(pAng), 0];
        addSeg(O, A, COL.muted, 0.02, true); addSeg(O, B, COL.muted, 0.02, true);
        addSeg(P, A, COL.cyan, 0.036); addSeg(P, B, COL.cyan, 0.036);
        addDot(P, COL.cyan, 0.085);
        addLbl([P[0] - 0.3, P[1] - 0.26, 0.04], 'P', CSS.cyan);
        addAng(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, {
          editableKey: 'angle', label: arcSym, symbolicText: arcSym, minDeg: 20, maxDeg: 165, radius: R * 0.26,
        });
        addAng(P, [A[0] - P[0], A[1] - P[1], 0], [B[0] - P[0], B[1] - P[1], 0], deg / 2, {
          editableKey: 'semi_angle', label: halfSym, symbolicText: halfSym, minDeg: 10, maxDeg: 82, radius: R * 0.32, color: COL.cyan, colorCss: CSS.cyan,
        });
      } else {
        const cSym = angSym(0, 'θ');
        addSeg(O, A, COL.amber, 0.034); addSeg(O, B, COL.amber, 0.034);
        drawEqualTick(O, A, 1, COL.emerald, 0.16);
        drawEqualTick(O, B, 1, COL.emerald, 0.16);
        drawVarLabel([(O[0] + A[0]) / 2, O[1] - 0.26, 0.04], 'R', R, CSS.emerald, { cands: ['R', 'r'] });
        addAng(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, {
          editableKey: 'angle', label: cSym, symbolicText: cSym, minDeg: 20, maxDeg: 165, radius: R * 0.32,
        });
      }
      const mArc = rad * 0.5;
      drawVarLabel(
        [Math.cos(mArc) * (R + 0.42), R + Math.sin(mArc) * (R + 0.42), 0.04],
        isSemi || isInsc ? arcSym : angSym(0, 'θ'),
        deg,
        CSS.amber,
        { numPrefix: 'arco', unit: '°' }
      );
      addLbl([O[0] - 0.24, O[1] - 0.24, 0.04], 'O', CSS.blue);
      addLbl([A[0] + 0.24, A[1] - 0.2, 0.04], 'A', CSS.amber);
      addLbl([B[0] + 0.22, B[1] + 0.22, 0.04], 'B', CSS.amber);
    } else if (mode === 'circ_cuerdas') {
      const R = clamp(p.r || 2.5, 1.5, 4.2);
      const O = [0, R, 0];
      const P = [R * 0.22, R - R * 0.14, 0];
      const deg = clamp(p.angle > 20 && p.angle < 160 ? p.angle : 68, 25, 155);
      const rad = (deg * PI) / 180;
      const isAngInt = /angulo interior/.test(titleLow);
      const chordThrough = (ang) => {
        const dx = Math.cos(ang), dy = Math.sin(ang);
        const vx = P[0] - O[0], vy = P[1] - O[1];
        const bQ = 2 * (vx * dx + vy * dy);
        const cQ = vx * vx + vy * vy - R * R;
        const disc = Math.sqrt(Math.max(0, bQ * bQ - 4 * cQ));
        const t1 = (-bQ - disc) / 2, t2 = (-bQ + disc) / 2;
        return [[P[0] + t1 * dx, P[1] + t1 * dy, 0], [P[0] + t2 * dx, P[1] + t2 * dy, 0]];
      };
      const [P1a, P1b] = chordThrough(0.18);
      const [P2a, P2b] = chordThrough(0.18 + rad);
      const angX = (intent.angleVars && intent.angleVars[0]) || (intent.targetVar === 'x' ? 'x' : angSym(0, 'x'));
      addCircle2D(0, R, R, COL.blue, COL.blueEdge, 0.12, 0.032);
      addSeg(P1a, P1b, COL.amber, 0.036);
      addSeg(P2a, P2b, COL.cyan, 0.036);

      if (isAngInt) {
        // Cuerdas AC y BD cruzándose en P para que los arcos opuestos subtendidos por x sean exactamente AB y CD
        const C = P1a, A = P1b, D = P2a, B = P2b;
        const angA = Math.atan2(A[1] - O[1], A[0] - O[0]);
        const angB = Math.atan2(B[1] - O[1], B[0] - O[0]);
        const angC = Math.atan2(C[1] - O[1], C[0] - O[0]);
        const angD = Math.atan2(D[1] - O[1], D[0] - O[0]);
        const sweepAB = ((angB - angA) % (2 * PI) + 2 * PI) % (2 * PI);
        const sweepCD = ((angD - angC) % (2 * PI) + 2 * PI) % (2 * PI);
        const degAB = (sweepAB * 180) / PI;
        const degCD = (sweepCD * 180) / PI;

        addCircle2D(0, R, R + 0.02, COL.amber, COL.amber, 0, 0.052, angA, sweepAB);
        addCircle2D(0, R, R + 0.02, COL.cyan, COL.cyan, 0, 0.052, angC, sweepCD);
        [A, B, C, D, P].forEach((pt, idx) => addDot(pt, idx === 4 ? COL.rose : idx < 2 ? COL.amber : COL.cyan, 0.075));

        addAng(P, [A[0] - P[0], A[1] - P[1], 0], [B[0] - P[0], B[1] - P[1], 0], deg, {
          editableKey: 'angle', label: angX, symbolicText: angX, minDeg: 25, maxDeg: 155, radius: R * 0.28, color: COL.rose, colorCss: CSS.rose,
        });

        const midAB = angA + sweepAB * 0.5;
        const midCD = angC + sweepCD * 0.5;
        addLbl([Math.cos(midAB) * (R + 0.44), R + Math.sin(midAB) * (R + 0.44), 0.04], sym ? 'mAB̂' : `mAB̂=${fmtExact(degAB)}°`, CSS.amber, 'angle');
        addLbl([Math.cos(midCD) * (R + 0.44), R + Math.sin(midCD) * (R + 0.44), 0.04], sym ? 'mCD̂' : `mCD̂=${fmtExact(degCD)}°`, CSS.cyan, 'angle');
        addLbl([A[0] + 0.28, A[1] + 0.1, 0.04], 'A', CSS.amber);
        addLbl([B[0] + 0.18, B[1] + 0.26, 0.04], 'B', CSS.amber);
        addLbl([C[0] - 0.28, C[1] - 0.14, 0.04], 'C', CSS.cyan);
        addLbl([D[0] - 0.2, D[1] - 0.26, 0.04], 'D', CSS.cyan);
        addLbl([P[0] - 0.22, P[1] + 0.26, 0.04], 'P', CSS.rose);
      } else {
        const A = P1a, B = P1b, C = P2a, D = P2b;
        [A, B, C, D, P].forEach((pt, idx) => addDot(pt, idx === 4 ? COL.rose : COL.amber, 0.075));
        addAng(P, [B[0] - P[0], B[1] - P[1], 0], [D[0] - P[0], D[1] - P[1], 0], deg, {
          editableKey: 'angle', label: angX, symbolicText: angX, minDeg: 25, maxDeg: 155, radius: R * 0.28, color: COL.rose, colorCss: CSS.rose,
        });
        const pa = Math.hypot(P[0] - A[0], P[1] - A[1]), pb = Math.hypot(B[0] - P[0], B[1] - P[1]);
        const pc = Math.hypot(P[0] - C[0], P[1] - C[1]), pd = Math.hypot(D[0] - P[0], D[1] - P[1]);
        addLbl([A[0] - 0.28, A[1] - 0.14, 0.04], 'A', CSS.amber);
        addLbl([B[0] + 0.28, B[1] + 0.14, 0.04], 'B', CSS.amber);
        addLbl([C[0] - 0.24, C[1] - 0.26, 0.04], 'C', CSS.cyan);
        addLbl([D[0] + 0.24, D[1] + 0.24, 0.04], 'D', CSS.cyan);
        addLbl([P[0] - 0.22, P[1] + 0.26, 0.04], 'P', CSS.rose);
        if (intent.hasMN) {
          drawVarLabel([(A[0] + P[0]) / 2, (A[1] + P[1]) / 2 - 0.26, 0.04], 'a', pa, CSS.amber);
          drawVarLabel([(B[0] + P[0]) / 2, (B[1] + P[1]) / 2 - 0.26, 0.04], 'b', pb, CSS.amber);
          drawVarLabel([(C[0] + P[0]) / 2 - 0.36, (C[1] + P[1]) / 2, 0.04], 'm', pc, CSS.cyan);
          drawVarLabel([(D[0] + P[0]) / 2 + 0.36, (D[1] + P[1]) / 2, 0.04], 'n', pd, CSS.cyan);
        } else {
          drawVarLabel([(A[0] + P[0]) / 2, (A[1] + P[1]) / 2 - 0.26, 0.04], 'a', pa, CSS.amber, { cands: ['AP', 'PA', 'a', 'm'] });
          drawVarLabel([(B[0] + P[0]) / 2, (B[1] + P[1]) / 2 - 0.26, 0.04], 'b', pb, CSS.amber, { cands: ['PB', 'BP', 'b', 'n'] });
          drawVarLabel([(C[0] + P[0]) / 2 - 0.36, (C[1] + P[1]) / 2, 0.04], 'c', pc, CSS.cyan, { cands: ['CP', 'PC', 'c', 'p'] });
          drawVarLabel([(D[0] + P[0]) / 2 + 0.36, (D[1] + P[1]) / 2, 0.04], 'd', pd, CSS.cyan, { cands: ['PD', 'DP', 'd', 'q'] });
        }
      }
    } else if (mode === 'circ_tangente_secante') {

      const R = clamp(p.r || 2.1, 1.3, 3.6);
      const deg = clamp(p.angle > 12 && p.angle < 110 ? p.angle : 36, 15, 105);
      const betaDeg = clamp(deg * 0.65, 22, 66);
      const betaRad = (betaDeg * PI) / 180;
      const degRad = (deg * PI) / 180;
      const d = R / Math.sin(betaRad);
      const O = [-d * 0.28, R, 0];
      const P = [O[0] + d, R, 0];
      const gamma = Math.acos(clamp(R / d, -1, 1));
      const T = [O[0] + R * Math.cos(gamma), O[1] + R * Math.sin(gamma), 0];

      const secAng = PI - betaRad + degRad;
      const dx = Math.cos(secAng), dy = Math.sin(secAng);
      const vx = P[0] - O[0], vy = P[1] - O[1];
      const bQ = 2 * (vx * dx + vy * dy);
      const cQ = vx * vx + vy * vy - R * R;
      const disc = Math.sqrt(Math.max(1e-4, bQ * bQ - 4 * cQ));
      const tNear = (-bQ - disc) / 2, tFar = (-bQ + disc) / 2;
      const B = [P[0] + tNear * dx, P[1] + tNear * dy, 0];
      const A = [P[0] + tFar * dx, P[1] + tFar * dy, 0];
      const a1 = intent.targetVar === 'x' ? 'x' : angSym(0, 'α');

      addCircle2D(O[0], O[1], R, COL.blue, COL.blueEdge, 0.14, 0.032);
      addSeg(P, T, COL.amber, 0.038);
      addSeg(P, A, COL.cyan, 0.036);
      addSeg(O, T, COL.emerald, 0.024, true);
      [O, T, P, B, A].forEach((pt, idx) => addDot(pt, idx === 2 ? COL.rose : COL.amber, 0.075));

      addAng(T, [O[0] - T[0], O[1] - T[1], 0], [P[0] - T[0], P[1] - T[1], 0], 90, { radius: R * 0.2 });
      addAng(P, [T[0] - P[0], T[1] - P[1], 0], [A[0] - P[0], A[1] - P[1], 0], deg, {
        editableKey: 'angle', label: a1, symbolicText: a1, minDeg: 15, maxDeg: 105, radius: Math.min(R * 0.55, d * 0.28),
        color: COL.rose, colorCss: CSS.rose,
      });

      const ptLen = Math.hypot(P[0] - T[0], P[1] - T[1]);
      const useSegsTS = intentSegs.includes('PT') || intentSegs.includes('PA') || intentSegs.includes('PB') || (!intentVars.includes('t') && !intentVars.includes('x'));
      addLbl([O[0] - 0.24, O[1] - 0.24, 0.04], 'O', CSS.blue);
      addLbl([T[0], T[1] + 0.3, 0.04], 'T', CSS.amber);
      addLbl([P[0] + 0.28, P[1], 0.04], 'P', CSS.rose);
      addLbl([B[0] + 0.12, B[1] - 0.28, 0.04], 'B', CSS.cyan);
      addLbl([A[0] - 0.28, A[1] - 0.24, 0.04], 'A', CSS.cyan);
      drawVarLabel([(O[0] + T[0]) / 2 - 0.24, (O[1] + T[1]) / 2, 0.04], 'R', R, CSS.emerald, { cands: ['R', 'r'] });
      drawVarLabel([(P[0] + T[0]) / 2 + 0.22, (P[1] + T[1]) / 2 + 0.28, 0.04], useSegsTS ? 'PT' : 't', ptLen, CSS.amber, { cands: useSegsTS ? ['PT', 't', 'x'] : ['t', 'x', 'PT'] });
      drawVarLabel([(P[0] + B[0]) / 2, (P[1] + B[1]) / 2 - 0.3, 0.04], useSegsTS ? 'PB' : 'b', tNear, CSS.cyan, { cands: useSegsTS ? ['PB', 'b', 'n'] : ['b', 'n', 'PB'] });
      // Cota paralela a la secante completa PA
      const sLen = Math.hypot(A[0] - P[0], A[1] - P[1]) || 1;
      const snx = (A[1] - P[1]) / sLen, sny = -(A[0] - P[0]) / sLen;
      const signN = sny < 0 ? 1 : -1;
      const qOff = 0.56 * signN;
      const qP = [P[0] + snx * qOff, P[1] + sny * qOff, 0.008];
      const qA = [A[0] + snx * qOff, A[1] + sny * qOff, 0.008];
      addSeg(qP, qA, COL.violet, 0.016, true);
      addSeg(P, qP, COL.violet, 0.012, true);
      addSeg(A, qA, COL.violet, 0.012, true);
      drawVarLabel([(qP[0] + qA[0]) / 2 + snx * (0.24 * signN), (qP[1] + qA[1]) / 2 + sny * (0.24 * signN), 0.04], useSegsTS ? 'PA' : 'a', tFar, CSS.violet, { cands: useSegsTS ? ['PA', 'a', 'm'] : ['a', 'm', 'PA'] });

    } else if (mode === 'circ_dos_secantes') {
      const R1 = clamp(p.r || 2.1, 1.1, 3.4);
      const R2 = clamp(p.r2 > 0 ? p.r2 : R1 * 0.72, 0.8, 3.0);
      const isTan = raw.mode === 'tangent' || raw.mode === 'tangente' || /tangente/.test(titleLow);
      const dist = isTan ? R1 + R2 : (R1 + R2) * 0.68;
      const O1 = [-dist * 0.45, Math.max(R1, R2), 0];
      const O2 = [O1[0] + dist, O1[1], 0];

      addCircle2D(O1[0], O1[1], R1, COL.blue, COL.blueEdge, 0.14, 0.034);
      addCircle2D(O2[0], O2[1], R2, COL.amber, COL.amber, 0.14, 0.034);
      addSeg(O1, O2, COL.emerald, 0.028, true);
      addDot(O1, COL.blueEdge, 0.08); addDot(O2, COL.amber, 0.08);
      addLbl([O1[0] - 0.26, O1[1] - 0.28, 0.04], 'O₁', CSS.blue);
      addLbl([O2[0] + 0.26, O2[1] - 0.28, 0.04], 'O₂', CSS.amber);

      if (isTan) {
        const T = [O1[0] + R1, O1[1], 0];
        const hT = Math.max(R1, R2) * 1.15;
        addSeg([T[0], T[1] - hT, 0], [T[0], T[1] + hT, 0], COL.rose, 0.032, true);
        addDot(T, COL.rose, 0.08);
        addAng(T, [1, 0, 0], [0, 1, 0], 90, { radius: 0.36 });
        const sinA = clamp((R1 - R2) / dist, -0.95, 0.95);
        const angN = PI / 2 - Math.asin(sinA);
        const T1 = [O1[0] + R1 * Math.cos(angN), O1[1] + R1 * Math.sin(angN), 0];
        const T2 = [O2[0] + R2 * Math.cos(angN), O2[1] + R2 * Math.sin(angN), 0];
        addSeg(T1, T2, COL.cyan, 0.036);
        addSeg(O1, T1, COL.blueEdge, 0.022, true);
        addSeg(O2, T2, COL.amber, 0.022, true);
        addDot(T1, COL.cyan, 0.075); addDot(T2, COL.cyan, 0.075);
        addLbl([(T1[0] + T2[0]) / 2, (T1[1] + T2[1]) / 2 + 0.32, 0.04], lblVal('t', Math.hypot(T2[0] - T1[0], T2[1] - T1[1])), CSS.cyan);
        addLbl([T[0] + 0.24, T[1] - 0.26, 0.04], 'T', CSS.rose);
        if (sym) {
          addLbl([(O1[0] + T1[0]) / 2 - 0.25, (O1[1] + T1[1]) / 2, 0.04], 'R', CSS.blue);
          addLbl([(O2[0] + T2[0]) / 2 + 0.25, (O2[1] + T2[1]) / 2, 0.04], 'r', CSS.amber);
        }
      } else {
        const xH = (R1 * R1 - R2 * R2 + dist * dist) / (2 * dist);
        const hC = Math.sqrt(Math.max(0.05, R1 * R1 - xH * xH));
        const H = [O1[0] + xH, O1[1], 0];
        const M = [H[0], H[1] + hC, 0], N = [H[0], H[1] - hC, 0];
        addSeg(M, N, COL.rose, 0.038);
        addSeg(O1, M, COL.blueEdge, 0.024, true);
        addSeg(O2, M, COL.amber, 0.024, true);
        [M, N, H].forEach((pt) => addDot(pt, COL.rose, 0.075));
        addAng(H, [1, 0, 0], [0, 1, 0], 90, { radius: 0.34 });
        const cosM = clamp((R1 * R1 + R2 * R2 - dist * dist) / (2 * R1 * R2), -1, 1);
        addAng(M, [O1[0] - M[0], O1[1] - M[1], 0], [O2[0] - M[0], O2[1] - M[1], 0], (Math.acos(cosM) * 180) / PI, {
          symbolicText: angSym(0, 'θ'), radius: 0.42, color: COL.cyan, colorCss: CSS.cyan,
        });
        addLbl([M[0], M[1] + 0.3, 0.04], 'M', CSS.rose);
        addLbl([N[0], N[1] - 0.3, 0.04], 'N', CSS.rose);
        if (sym) {
          addLbl([(O1[0] + M[0]) / 2 - 0.25, (O1[1] + M[1]) / 2 + 0.12, 0.04], 'R', CSS.blue);
          addLbl([(O2[0] + M[0]) / 2 + 0.25, (O2[1] + M[1]) / 2 + 0.12, 0.04], 'r', CSS.amber);
        }
      }
      addLbl([(O1[0] + O2[0]) / 2, O1[1] - 0.34, 0.04], lblVal('d', dist), CSS.emerald);
    } else if (mode === 'poncelet') {
      const a = Math.max(1.8, p.a || 4), b = Math.max(1.8, p.h || 3);
      const c = Math.hypot(a, b);
      const rIn = (a + b - c) / 2;
      const A = [-a / 2, 0, 0], B = [a / 2, 0, 0], C = [-a / 2, b, 0];
      const I = [A[0] + rIn, A[1] + rIn, 0];
      const T1 = [I[0], 0, 0], T2 = [A[0], I[1], 0];
      const ux = (C[0] - B[0]) / c, uy = (C[1] - B[1]) / c;
      const proj = (I[0] - B[0]) * ux + (I[1] - B[1]) * uy;
      const T3 = [B[0] + ux * proj, B[1] + uy * proj, 0];

      addPoly([A, B, C], COL.blue, COL.blueEdge, 0.16, 0.036);
      addCircle2D(I[0], I[1], rIn, COL.amber, COL.amber, 0.2, 0.034);
      addSeg(I, T1, COL.emerald, 0.024, true);
      addSeg(I, T2, COL.emerald, 0.024, true);
      addSeg(I, T3, COL.emerald, 0.026, true);
      [I, T1, T2, T3].forEach((pt) => addDot(pt, COL.emerald, 0.07));

            drawEqualTick(I, T1, 1, COL.emerald, 0.15);
      drawEqualTick(I, T2, 1, COL.emerald, 0.15);
      drawEqualTick(I, T3, 1, COL.emerald, 0.15);
      const radM = Math.max(0.22, rIn * 0.42);
      addAng(A, [1, 0, 0], [0, 1, 0], 90, { radius: radM });
      addAng(T1, [1, 0, 0], [0, 1, 0], 90, { radius: radM * 0.8 });
      addAng(T3, [C[0] - B[0], C[1] - B[1], 0], [I[0] - T3[0], I[1] - T3[1], 0], 90, { radius: radM * 0.8 });

      drawVarLabel([0, -0.34, 0.04], 'a', a, CSS.blue, { cands: ['a', 'b'] });
      drawVarLabel([A[0] - 0.5, b / 2, 0.04], 'b', b, CSS.blue, { cands: ['b', 'a'] });
      drawVarLabel([(B[0] + C[0]) / 2 + 0.42, (B[1] + C[1]) / 2 + 0.22, 0.04], 'c', c, CSS.blue, { cands: ['c', 'h'] });
      drawVarLabel([(I[0] + T3[0]) / 2 + 0.18, (I[1] + T3[1]) / 2 - 0.14, 0.04], 'r', rIn, CSS.amber, { cands: ['r', 'R'] });
    } else if (mode === 'pitot') {
      const r = clamp(p.r || 1.8, 1.1, 3.2);
      const O = [0, r, 0];
      const angs = [-PI / 2, -0.18, 1.32, 2.92];
      const norms = angs.map((t) => [Math.cos(t), Math.sin(t)]);
      const verts = norms.map((n1, i) => {
        const n2 = norms[(i + 1) % 4];
        const denom = 1 + n1[0] * n2[0] + n1[1] * n2[1];
        return [O[0] + (r * (n1[0] + n2[0])) / denom, O[1] + (r * (n1[1] + n2[1])) / denom, 0];
      });
      addPoly(verts, COL.blue, COL.blueEdge, 0.16, 0.036);
      addCircle2D(O[0], O[1], r, COL.amber, COL.amber, 0.2, 0.034);
      addDot(O, COL.amber, 0.075);

      const tPts = norms.map((n) => [O[0] + r * n[0], O[1] + r * n[1], 0]);
      tPts.forEach((tp) => {
        addSeg(O, tp, COL.emerald, 0.02, true);
        addDot(tp, COL.emerald, 0.068);
      });
      drawEqualTick(verts[0], tPts[0], 1, COL.emerald, 0.15);
      drawEqualTick(verts[0], tPts[1], 1, COL.emerald, 0.15);
      drawEqualTick(verts[2], tPts[2], 2, COL.cyan, 0.15);
      drawEqualTick(verts[2], tPts[3], 2, COL.cyan, 0.15);
      addAng(tPts[0], [1, 0, 0], [0, 1, 0], 90, { radius: r * 0.24 });

      const useSegP = intentSegs.includes('AB') && intentSegs.includes('CD');
      const sideNames = useSegP ? ['BC', 'CD', 'AD', 'AB'] : ['a', 'b', 'c', 'd'];
      verts.forEach((v1, i) => {
        const v2 = verts[(i + 1) % 4];
        const L = Math.hypot(v2[0] - v1[0], v2[1] - v1[1]);
        const nx = norms[(i + 1) % 4][0], ny = norms[(i + 1) % 4][1];
        drawVarLabel([(v1[0] + v2[0]) / 2 + nx * 0.38, (v1[1] + v2[1]) / 2 + ny * 0.38, 0.04], sideNames[i], L, CSS.blue);
        addLbl([v1[0] * 1.12, O[1] + (v1[1] - O[1]) * 1.12, 0.04], ['B', 'C', 'D', 'A'][i], CSS.amber);
      });
      drawVarLabel([O[0] + 0.28, O[1] - r * 0.45, 0.04], 'r', r, CSS.emerald, { cands: ['r', 'R'] });
    } else if (mode === 'steiner') {
      // Cuadrilátero ABCD exinscrito a una circunferencia con centro O a la derecha
      const r = clamp(p.r || 1.65, 1.1, 2.4);
      const O = [2.3, 1.7, 0];
      addCircle2D(O[0], O[1], r, COL.amber, COL.amber, 0.16, 0.032);
      addDot(O, COL.amber, 0.072);
      const ths = [132 * PI / 180, -135 * PI / 180, -45 * PI / 180, 48 * PI / 180];
      const Tpts = ths.map((th) => [O[0] + r * Math.cos(th), O[1] + r * Math.sin(th), 0]);
      const Q = [[-3.3, 2.65, 0], [-3.1, 0.75, 0], [-1.35, 1.05, 0], [-1.25, 2.35, 0]];
      addPoly(Q, COL.blue, COL.blueEdge, 0.18, 0.036);
      // Prolongaciones tangentes hacia el círculo O
      addSeg(Q[0], Tpts[0], COL.rose, 0.024, true);
      addSeg(Q[1], Tpts[1], COL.rose, 0.024, true);
      addSeg(Q[2], Tpts[2], COL.rose, 0.024, true);
      addSeg(Q[3], Tpts[3], COL.rose, 0.024, true);
      Tpts.forEach((tp) => {
        addSeg(O, tp, COL.emerald, 0.02, true);
        addDot(tp, COL.emerald, 0.065);
      });
      addAng(Tpts[0], [O[0] - Tpts[0][0], O[1] - Tpts[0][1], 0], [Q[0][0] - Tpts[0][0], Q[0][1] - Tpts[0][1], 0], 90, { radius: 0.24 });
      addLbl([(Q[0][0] + Q[1][0]) / 2 - 0.3, (Q[0][1] + Q[1][1]) / 2, 0.04], 'a', CSS.blue);
      addLbl([(Q[1][0] + Q[2][0]) / 2, (Q[1][1] + Q[2][1]) / 2 - 0.28, 0.04], 'b', CSS.blue);
      addLbl([(Q[2][0] + Q[3][0]) / 2 + 0.28, (Q[2][1] + Q[3][1]) / 2, 0.04], 'c', CSS.blue);
      addLbl([(Q[3][0] + Q[0][0]) / 2, (Q[3][1] + Q[0][1]) / 2 + 0.28, 0.04], 'd', CSS.blue);
      addLbl([O[0] + 0.22, O[1] + 0.18, 0.04], 'O', CSS.amber);
      addLbl([O[0], O[1] + r + 0.36, 0.04], 'a − c = d − b', CSS.emerald);
    } else if (mode === 'inscriptible') {
      const R = clamp(p.r || 2.4, 1.4, 4.0);
      const O = [0, R, 0];
      const degA = clamp(p.angle > 35 && p.angle < 145 ? p.angle : 74, 38, 142);
      const aRad = (degA * PI) / 180;
      const thB = -aRad, thC = 0.24 * aRad, thD = aRad, thA = PI + 0.22 * (PI - aRad);
      const pt = (th) => [O[0] + R * Math.cos(th), O[1] + R * Math.sin(th), 0];
      const A = pt(thA), B = pt(thB), C = pt(thC), D = pt(thD);
      const texCur = String(cfg.tex || st.formulaTex || '');
      const isCondInscr = /condicion|inscriptible/.test(titleLow) && !/ptolomeo|brahmagupta/.test(titleLow);
      const isPtol = !isCondInscr && (/ptolomeo|brahmagupta/.test(titleLow) || (intentVars.includes('a') && intentVars.includes('c')));
      const a1 = angSym(0, 'α');
      const a2 = /\\beta|β/.test(texCur) ? 'β' : angSym(1, isCondInscr ? 'β' : 'γ');

      addCircle2D(O[0], O[1], R, COL.blue, COL.blueEdge, 0.1, 0.032);
      addPoly([A, B, C, D], COL.amber, COL.amber, 0.18, 0.036);
      addSeg(A, C, COL.cyan, 0.026, true);
      addSeg(B, D, COL.rose, 0.026, true);

      addAng(A, [B[0] - A[0], B[1] - A[1], 0], [D[0] - A[0], D[1] - A[1], 0], degA, {
        editableKey: 'angle', label: a1, symbolicText: a1, minDeg: 38, maxDeg: 142, radius: R * 0.24,
      });
      addAng(C, [D[0] - C[0], D[1] - C[1], 0], [B[0] - C[0], B[1] - C[1], 0], 180 - degA, {
        symbolicText: a2, radius: R * 0.24, color: COL.cyan, colorCss: CSS.cyan,
      });

      if (isCondInscr) {
        const ang2D = (v, p1, p2) => {
          const ux = p1[0] - v[0], uy = p1[1] - v[1];
          const vx = p2[0] - v[0], vy = p2[1] - v[1];
          return (Math.acos(clamp((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1), -1, 1)) * 180) / PI;
        };
        const degBounce = ang2D(D, A, B);
        addAng(D, [A[0] - D[0], A[1] - D[1], 0], [B[0] - D[0], B[1] - D[1], 0], degBounce, {
          symbolicText: 'θ', radius: R * 0.3, color: COL.rose, colorCss: CSS.rose,
        });
        addAng(C, [A[0] - C[0], A[1] - C[1], 0], [B[0] - C[0], B[1] - C[1], 0], degBounce, {
          symbolicText: 'ω', radius: R * 0.42, color: COL.rose, colorCss: CSS.rose,
        });
      }

      [[A, 'A'], [B, 'B'], [C, 'C'], [D, 'D']].forEach(([v, nm]) => {
        const dx = v[0] - O[0], dy = v[1] - O[1];
        const L = Math.hypot(dx, dy) || 1;
        addLbl([v[0] + (dx / L) * 0.34, v[1] + (dy / L) * 0.34, 0.04], nm, CSS.amber);
      });
      if (!isCondInscr && (isPtol || sym)) {
        const quadV = [A, B, C, D];
        const qNames = ['a', 'b', 'c', 'd'];
        quadV.forEach((v1, i) => {
          const v2 = quadV[(i + 1) % 4];
          const mx = (v1[0] + v2[0]) / 2, my = (v1[1] + v2[1]) / 2;
          const ox = mx - O[0], oy = my - O[1];
          const ol = Math.hypot(ox, oy) || 1;
          drawVarLabel([mx + (ox / ol) * 0.3, my + (oy / ol) * 0.3, 0.04], qNames[i], Math.hypot(v2[0] - v1[0], v2[1] - v1[1]), CSS.blue);
        });
        drawVarLabel([(A[0] + C[0]) / 2 - 0.25, (A[1] + C[1]) / 2 + 0.16, 0.04], 'x', Math.hypot(C[0] - A[0], C[1] - A[1]), CSS.cyan, { cands: ['x', 'AC', 'm', 'd₁'] });
        drawVarLabel([(B[0] + D[0]) / 2 + 0.25, (B[1] + D[1]) / 2 + 0.16, 0.04], 'y', Math.hypot(D[0] - B[0], D[1] - B[1]), CSS.rose, { cands: ['y', 'BD', 'n', 'd₂'] });
      }
      addLbl(
        [0, O[1] + R + 0.68, 0.04],
        isCondInscr ? `${a1} + ${a2} = 180° · θ = ω` : isPtol ? 'x·y = a·c + b·d' : `${a1} + ${a2} = 180°`,
        CSS.emerald,
        isCondInscr ? 'angle' : null
      );


    } else if (mode === 'corona_sector') {
      const R = clamp(p.r || 2.8, 1.4, 4.6);
      const O = [0, R, 0];
      const a1 = angSym(0, 'θ');
      const isRing = (p.r2 > 0 && p.r2 < R - 0.15) || /corona|trapecio circular|concentrica/.test(titleLow);

      if (isRing) {
        const rIn = clamp(p.r2 > 0 && p.r2 < R - 0.15 ? p.r2 : R * 0.56, 0.4, R - 0.2);
        const isFullCorona = /corona/.test(titleLow) && !(raw.theta || raw.angle);
        const deg = isFullCorona ? 360 : clamp(p.angle || 60, 15, 355);
        const rad = (deg * PI) / 180;
        const segs = Math.max(20, Math.round((rad / (PI * 2)) * 72));

        addCircle2D(O[0], O[1], R, COL.blue, COL.blueEdge, 0.06, 0.024);
        addCircle2D(O[0], O[1], rIn, COL.blue, COL.muted, 0.04, 0.022);
        const ringMesh = new THREE.Mesh(
          new THREE.RingGeometry(rIn, R, segs, 1, 0, rad),
          new THREE.MeshBasicMaterial({ color: COL.amber, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
        );
        ringMesh.position.set(O[0], O[1], 0.004);
        ringMesh.renderOrder = 4;
        ringMesh.userData.hideOnCleanCapture = true;
        g.add(ringMesh);
        addCircle2D(O[0], O[1], R, COL.amber, COL.amber, 0, 0.04, 0, rad);
        addCircle2D(O[0], O[1], rIn, COL.amber, COL.amber, 0, 0.036, 0, rad);

        if (deg < 358) {
          addSeg([O[0] + rIn, O[1], 0], [O[0] + R, O[1], 0], COL.amber, 0.036);
          addSeg(
            [O[0] + rIn * Math.cos(rad), O[1] + rIn * Math.sin(rad), 0],
            [O[0] + R * Math.cos(rad), O[1] + R * Math.sin(rad), 0],
            COL.amber, 0.036
          );
          addSeg(O, [O[0] + rIn, O[1], 0], COL.muted, 0.02, true);
          addSeg(O, [O[0] + rIn * Math.cos(rad), O[1] + rIn * Math.sin(rad), 0], COL.muted, 0.02, true);
          addAng(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, {
            editableKey: 'angle', label: a1, symbolicText: a1, minDeg: 15, maxDeg: 355, radius: rIn * 0.58, normal: [0, 0, 1],
          });
          addLbl([O[0] + (R + rIn) * 0.5, O[1] - 0.3, 0.04], lblVal('R', R), CSS.blue);
          addLbl([O[0] + rIn * 0.52, O[1] - 0.3, 0.04], lblVal('r', rIn), CSS.emerald);
        } else {
          addSeg(O, [O[0] + R, O[1], 0], COL.blueEdge, 0.034);
          addSeg(O, [O[0], O[1] + rIn, 0], COL.emerald, 0.034);
          addDot([O[0] + R, O[1], 0], COL.blueEdge, 0.068);
          addDot([O[0], O[1] + rIn, 0], COL.emerald, 0.068);
          addLbl([O[0] + R * 0.62, O[1] - 0.3, 0.04], lblVal('R', R), CSS.blue);
          addLbl([O[0] - 0.32, O[1] + rIn * 0.54, 0.04], lblVal('r', rIn), CSS.emerald);
        }
        addDot(O, COL.amber, 0.08);
        addLbl([O[0] - 0.25, O[1] - 0.25, 0.04], 'O', CSS.amber);
      } else {
        const isSemi = /semicirculo/.test(titleLow);
        const isQuad = /cuadrante/.test(titleLow);
        const isSeg = /segmento circular/.test(titleLow);
        const defOverAng = (SOLID_DEFAULT_OVERRIDES[st.solidType] && SOLID_DEFAULT_OVERRIDES[st.solidType].angle) || DEFAULT_PARAMS.angle;
        const hasExplicitAng = Boolean(raw.theta || raw.angle || raw.angulo) || (Number.isFinite(p.angle) && Math.abs(p.angle - defOverAng) > 0.01);
        const deg = isSemi && !hasExplicitAng
          ? 180
          : isQuad && !hasExplicitAng
          ? 90
          : clamp(p.angle > 10 ? p.angle : 75, 15, 355);
        const rad = (deg * PI) / 180;
        const segs = Math.max(20, Math.round((rad / (PI * 2)) * 72));
        const A = [O[0] + R, O[1], 0];
        const B = [O[0] + R * Math.cos(rad), O[1] + R * Math.sin(rad), 0];

        addCircle2D(O[0], O[1], R, COL.blue, COL.blueEdge, 0.05, 0.022);
        addCircle2D(O[0], O[1], R, COL.amber, COL.amber, 0, 0.042, 0, rad);

        if (isSeg) {
          const segShape = new THREE.Shape();
          segShape.moveTo(R, 0);
          segShape.absarc(0, 0, R, 0, rad, false);
          segShape.lineTo(R, 0);
          const segMesh = new THREE.Mesh(
            new THREE.ShapeGeometry(segShape, segs),
            new THREE.MeshBasicMaterial({ color: COL.amber, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false })
          );
          segMesh.position.set(O[0], O[1], 0.004);
          segMesh.renderOrder = 4;
          segMesh.userData.hideOnCleanCapture = true;
          g.add(segMesh);

          addSeg(O, A, COL.blueEdge, 0.034);
          addSeg(O, B, COL.blueEdge, 0.034);
          addSeg(A, B, COL.rose, 0.038);

          const H = [B[0], O[1], 0];
          const hTri = Math.abs(R * Math.sin(rad));
          if (Math.abs(deg - 90) > 1 && deg < 176) {
            addSeg(B, H, COL.emerald, 0.024, true);
            if (H[0] < O[0] - 0.04) addSeg(H, O, COL.muted, 0.018, true);
            addDot(H, COL.emerald, 0.065);
            addAng(H, [H[0] <= A[0] ? 1 : -1, 0, 0], [0, 1, 0], 90, { radius: R * 0.16 });
          }
          addAng(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, {
            editableKey: 'angle', label: a1, symbolicText: a1, minDeg: 15, maxDeg: 355, radius: R * 0.3, normal: [0, 0, 1],
          });

          addDot(O, COL.amber, 0.08);
          addDot(A, COL.rose, 0.075);
          addDot(B, COL.rose, 0.075);
          addLbl([O[0] - 0.25, O[1] - 0.25, 0.04], 'O', CSS.amber);
          addLbl([A[0] + 0.24, A[1] - 0.18, 0.04], 'A', CSS.rose);
          addLbl([B[0] + Math.cos(rad) * 0.26, B[1] + Math.sin(rad) * 0.26, 0.04], 'B', CSS.rose);
          addLbl([O[0] + R * 0.52, O[1] - 0.3, 0.04], lblVal('R', R), CSS.blue);
          addLbl([H[0] + (H[0] >= O[0] ? 0.46 : -0.46), O[1] + hTri * 0.5, 0.04], sym ? `h = R·sen ${a1}` : `h=${fmtExact(hTri)}`, CSS.emerald);
          addLbl([(O[0] + A[0] + B[0]) / 3, (O[1] + A[1] + B[1]) / 3, 0.04], sym ? `r²·sen ${a1} / 2` : `A△=${fmtExact(0.5 * R * R * Math.sin(rad))}`, CSS.rose);
        } else {
          const sectorMesh = new THREE.Mesh(
            new THREE.CircleGeometry(R, segs, 0, rad),
            new THREE.MeshBasicMaterial({ color: COL.amber, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
          );
          sectorMesh.position.set(O[0], O[1], 0.004);
          sectorMesh.renderOrder = 4;
          sectorMesh.userData.hideOnCleanCapture = true;
          g.add(sectorMesh);

          addSeg(O, A, COL.amber, 0.036);
          addSeg(O, B, COL.amber, 0.036);
          addAng(O, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, {
            editableKey: 'angle', label: a1, symbolicText: a1, minDeg: 15, maxDeg: 355, radius: R * 0.32, normal: [0, 0, 1],
          });

          addDot(O, COL.amber, 0.08);
          addDot(A, COL.amber, 0.072);
          addDot(B, COL.amber, 0.072);
          const midA = rad * 0.5;
          addLbl([O[0] - 0.25, O[1] - 0.25, 0.04], 'O', CSS.amber);
          addLbl([O[0] + R * 0.52, O[1] - 0.3, 0.04], lblVal('R', R), CSS.blue);
          addLbl([O[0] + Math.cos(midA) * (R + 0.42), O[1] + Math.sin(midA) * (R + 0.42), 0.04], lblVal('L', R * rad), CSS.amber);
        }
      }


        /* ---------- 4b. ESCENAS DETALLADAS BLOQUE 2 ---------- */
    } else if (mode === 'circ_cuerdas_prop') {
      const R = 2.4;
      const O = [0, R, 0];
      addCircle2D(0, R, R, COL.blue, COL.blueEdge, 0.1, 0.032);
      addDot(O, COL.blueEdge, 0.07);
      const a1 = (24 * PI) / 180, a2 = (156 * PI) / 180;
      const b1 = (-26 * PI) / 180, b2 = (-154 * PI) / 180;
      const B = [R * Math.cos(a1), R + R * Math.sin(a1), 0];
      const A = [R * Math.cos(a2), R + R * Math.sin(a2), 0];
      const C = [R * Math.cos(b1), R + R * Math.sin(b1), 0];
      const D = [R * Math.cos(b2), R + R * Math.sin(b2), 0];
      addSeg(A, B, COL.blueEdge, 0.036);
      addSeg(D, C, COL.blueEdge, 0.036);
      drawParallelMark(A, B, 1, COL.emerald, 0.16, 0.5);
      drawParallelMark(D, C, 1, COL.emerald, 0.16, 0.5);
      addCircle2D(0, R, R + 0.02, COL.amber, COL.amber, 0, 0.05, a2, (50 * PI) / 180);
      addCircle2D(0, R, R + 0.02, COL.cyan, COL.cyan, 0, 0.05, b1, (50 * PI) / 180);
      [A, B, C, D].forEach((pt) => addDot(pt, COL.amber, 0.075));
      addLbl([A[0] - 0.25, A[1] + 0.15, 0.04], 'A', CSS.blue);
      addLbl([B[0] + 0.25, B[1] + 0.15, 0.04], 'B', CSS.blue);
      addLbl([C[0] + 0.25, C[1] - 0.2, 0.04], 'C', CSS.blue);
      addLbl([D[0] - 0.25, D[1] - 0.2, 0.04], 'D', CSS.blue);
      addLbl([-R - 0.42, R, 0.04], 'α', CSS.amber);
      addLbl([R + 0.42, R, 0.04], 'β', CSS.cyan);
      addLbl([0, R * 2 + 0.38, 0.04], 'AB ∥ CD  ⇒  α = β', CSS.emerald);
    } else if (mode === 'circ_cuerdas_eq') {
      const R = 2.4;
      const O = [0, R, 0];
      addCircle2D(0, R, R, COL.blue, COL.blueEdge, 0.1, 0.032);
      addDot(O, COL.amber, 0.075);
      addLbl([0.2, R + 0.18, 0.04], 'O', CSS.amber);
      const A = [R * Math.cos(135 * PI / 180), R + R * Math.sin(135 * PI / 180), 0];
      const B = [R * Math.cos(45 * PI / 180), R + R * Math.sin(45 * PI / 180), 0];
      const C = [R * Math.cos(-45 * PI / 180), R + R * Math.sin(-45 * PI / 180), 0];
      const D = [R * Math.cos(-135 * PI / 180), R + R * Math.sin(-135 * PI / 180), 0];
      const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0];
      const N = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2, 0];
      addSeg(A, B, COL.blueEdge, 0.036);
      addSeg(D, C, COL.blueEdge, 0.036);
      addTick(A, B, 1, COL.emerald, 0.16);
      addTick(D, C, 1, COL.emerald, 0.16);
      addSeg(O, M, COL.rose, 0.028, true);
      addSeg(O, N, COL.rose, 0.028, true);
      addTick(O, M, 2, COL.rose, 0.12);
      addTick(O, N, 2, COL.rose, 0.12);
      addAng(M, [1, 0, 0], [0, -1, 0], 90, { radius: 0.24 });
      addAng(N, [1, 0, 0], [0, 1, 0], 90, { radius: 0.24 });
      addCircle2D(0, R, R + 0.02, COL.amber, COL.amber, 0, 0.048, (45 * PI) / 180, PI / 2);
      addCircle2D(0, R, R + 0.02, COL.cyan, COL.cyan, 0, 0.048, (-135 * PI) / 180, PI / 2);
      [A, B, C, D, M, N].forEach((pt) => addDot(pt, COL.amber, 0.068));
      addLbl([0, R * 2 + 0.35, 0.04], 'α', CSS.amber);
      addLbl([0, -0.35, 0.04], 'β', CSS.cyan);
      addLbl([0.36, (O[1] + M[1]) / 2, 0.04], 'd₁', CSS.rose);
      addLbl([0.36, (O[1] + N[1]) / 2, 0.04], 'd₂', CSS.rose);
      addLbl([A[0] - 0.25, A[1] + 0.16, 0.04], 'A', CSS.blue);
      addLbl([B[0] + 0.25, B[1] + 0.16, 0.04], 'B', CSS.blue);
      addLbl([C[0] + 0.25, C[1] - 0.18, 0.04], 'C', CSS.blue);
      addLbl([D[0] - 0.25, D[1] - 0.18, 0.04], 'D', CSS.blue);
    } else if (mode === 'circ_exinscrito') {
      const R = 2.3;
      const O = [0, R, 0];
      addCircle2D(0, R, R, COL.blue, COL.blueEdge, 0.1, 0.032);
      addDot(O, COL.blueEdge, 0.07);
      const A = [R * Math.cos(150 * PI / 180), R + R * Math.sin(150 * PI / 180), 0];
      const B = [R * Math.cos(215 * PI / 180), R + R * Math.sin(215 * PI / 180), 0];
      const C = [R * Math.cos(-40 * PI / 180), R + R * Math.sin(-40 * PI / 180), 0];
      const dirCB = [C[0] - B[0], C[1] - B[1], 0];
      const lenCB = Math.hypot(dirCB[0], dirCB[1]);
      const P = [C[0] + (dirCB[0] / lenCB) * 1.9, C[1] + (dirCB[1] / lenCB) * 1.9, 0];
      addSeg(A, B, COL.blueEdge, 0.036);
      addSeg(B, C, COL.blueEdge, 0.036);
      addSeg(C, P, COL.rose, 0.034, true);
      addCircle2D(0, R, R + 0.02, COL.amber, COL.amber, 0, 0.05, (150 * PI) / 180, (170 * PI) / 180);
      [A, B, C].forEach((pt) => addDot(pt, COL.amber, 0.075));
      const angEx = (Math.acos(clamp(((A[0] - C[0]) * (P[0] - C[0]) + (A[1] - C[1]) * (P[1] - C[1])) / (Math.hypot(A[0] - C[0], A[1] - C[1]) * Math.hypot(P[0] - C[0], P[1] - C[1])), -1, 1)) * 180) / PI;
      addSeg(A, C, COL.muted, 0.022, true);
      addAng(C, [P[0] - C[0], P[1] - C[1], 0], [A[0] - C[0], A[1] - C[1], 0], angEx, { symbolicText: 'x', radius: 0.62, color: COL.rose, colorCss: CSS.rose });
      addLbl([A[0] - 0.25, A[1] + 0.16, 0.04], 'A', CSS.blue);
      addLbl([B[0] - 0.28, B[1] - 0.18, 0.04], 'B', CSS.blue);
      addLbl([C[0] + 0.12, C[1] - 0.34, 0.04], 'C', CSS.amber);
      addLbl([P[0] + 0.22, P[1] - 0.14, 0.04], 'P', CSS.rose);
      addLbl([R + 0.45, R + 0.8, 0.04], 'α', CSS.amber);
    } else if (mode === 'circ_exterior_casos') {
      const cases = [
        { title: '1) Secante - Secante', cx: -4.4, kind: 'sec-sec', lbl: 'x = (α − β)/2' },
        { title: '2) Tangente - Secante', cx: 0, kind: 'tan-sec', lbl: 'x = (α − β)/2' },
        { title: '3) Tangente - Tangente', cx: 4.4, kind: 'tan-tan', lbl: 'x + β = 180°' },
      ];
      const R = 1.35, cy = 2.6;
      for (const cs of cases) {
        const cx = cs.cx;
        const O = [cx, cy, 0];
        const P = [cx, cy - 2.65, 0];
        addCircle2D(cx, cy, R, COL.blue, COL.blueEdge, 0.1, 0.028);
        addDot(O, COL.blueEdge, 0.055);
        addDot(P, COL.rose, 0.07);
        addLbl([cx, cy + R + 0.42, 0.04], cs.title, CSS.blue);
        addLbl([cx, P[1] - 0.32, 0.04], cs.lbl, CSS.emerald);
        if (cs.kind === 'tan-tan') {
          const sinA = R / 2.65;
          const th = Math.asin(sinA);
          const T1 = [cx - R * Math.cos(th), cy - R * Math.sin(th), 0];
          const T2 = [cx + R * Math.cos(th), cy - R * Math.sin(th), 0];
          addSeg(P, T1, COL.amber, 0.032); addSeg(P, T2, COL.amber, 0.032);
          addSeg(O, T1, COL.emerald, 0.02, true); addSeg(O, T2, COL.emerald, 0.02, true);
          addAng(T1, [O[0] - T1[0], O[1] - T1[1], 0], [P[0] - T1[0], P[1] - T1[1], 0], 90, { radius: 0.22 });
          addAng(T2, [P[0] - T2[0], P[1] - T2[1], 0], [O[0] - T2[0], O[1] - T2[1], 0], 90, { radius: 0.22 });
          addCircle2D(cx, cy, R + 0.02, COL.amber, COL.amber, 0, 0.045, -th, PI + 2 * th);
          addCircle2D(cx, cy, R + 0.02, COL.cyan, COL.cyan, 0, 0.045, PI + th, PI - 2 * th);
          addAng(P, [T2[0] - P[0], T2[1] - P[1], 0], [T1[0] - P[0], T1[1] - P[1], 0], (2 * th * 180) / PI, { symbolicText: 'x', radius: 0.55, color: COL.rose, colorCss: CSS.rose });
          addLbl([cx, cy + R + 0.16, 0.04], 'α', CSS.amber);
          addLbl([cx, cy - R - 0.18, 0.04], 'β', CSS.cyan);
        } else if (cs.kind === 'tan-sec') {
          const th = Math.asin(R / 2.65);
          const T = [cx - R * Math.cos(th), cy - R * Math.sin(th), 0];
          const angA = (55 * PI) / 180;
          const A = [cx + R * Math.cos(angA), cy + R * Math.sin(angA), 0];
          const ux = A[0] - P[0], uy = A[1] - P[1], ul = Math.hypot(ux, uy);
          const dx = P[0] - O[0], dy = P[1] - O[1];
          const bq = (dx * ux + dy * uy) / ul;
          const cq = dx * dx + dy * dy - R * R;
          const tEntry = -bq - Math.sqrt(Math.max(0, bq * bq - cq));
          const B = [P[0] + (ux / ul) * tEntry, P[1] + (uy / ul) * tEntry, 0];
          const angB = Math.atan2(B[1] - cy, B[0] - cx);
          const angT = PI + th;
          const sweepA = angT - angA;
          const sweepB = (angB < 0 ? angB + 2 * PI : angB) - angT;
          addSeg(P, T, COL.amber, 0.032);
          addSeg(P, A, COL.cyan, 0.032);
          addSeg(O, T, COL.emerald, 0.02, true);
          addAng(T, [O[0] - T[0], O[1] - T[1], 0], [P[0] - T[0], P[1] - T[1], 0], 90, { radius: 0.22 });
          addCircle2D(cx, cy, R + 0.02, COL.amber, COL.amber, 0, 0.045, angA, sweepA);
          addCircle2D(cx, cy, R + 0.02, COL.cyan, COL.cyan, 0, 0.045, angT, Math.max(0.15, sweepB));
          const degX = (Math.acos(clamp(((A[0] - P[0]) * (T[0] - P[0]) + (A[1] - P[1]) * (T[1] - P[1])) / (Math.hypot(A[0] - P[0], A[1] - P[1]) * Math.hypot(T[0] - P[0], T[1] - P[1])), -1, 1)) * 180) / PI;
          addAng(P, [A[0] - P[0], A[1] - P[1], 0], [T[0] - P[0], T[1] - P[1], 0], degX, { symbolicText: 'x', radius: 0.62, color: COL.rose, colorCss: CSS.rose });
          addLbl([cx - R * 0.65, cy + R + 0.14, 0.04], 'α', CSS.amber);
          addLbl([cx - 0.15, cy - R - 0.16, 0.04], 'β', CSS.cyan);
        } else {
          const angB = (65 * PI) / 180, angA = (115 * PI) / 180;
          const A = [cx + R * Math.cos(angA), cy + R * Math.sin(angA), 0];
          const B = [cx + R * Math.cos(angB), cy + R * Math.sin(angB), 0];
          const entryPt = (Q) => {
            const ux = Q[0] - P[0], uy = Q[1] - P[1], ul = Math.hypot(ux, uy);
            const dx = P[0] - O[0], dy = P[1] - O[1];
            const bq = (dx * ux + dy * uy) / ul;
            const tE = -bq - Math.sqrt(Math.max(0, bq * bq - (dx * dx + dy * dy - R * R)));
            return [P[0] + (ux / ul) * tE, P[1] + (uy / ul) * tE, 0];
          };
          const C = entryPt(A), D = entryPt(B);
          const angC = Math.atan2(C[1] - cy, C[0] - cx);
          const angD = Math.atan2(D[1] - cy, D[0] - cx);
          addSeg(P, A, COL.amber, 0.032); addSeg(P, B, COL.amber, 0.032);
          addCircle2D(cx, cy, R + 0.02, COL.amber, COL.amber, 0, 0.045, angB, angA - angB);
          addCircle2D(cx, cy, R + 0.02, COL.cyan, COL.cyan, 0, 0.045, angC, angD - angC);
          const degX = (Math.acos(clamp(((A[0] - P[0]) * (B[0] - P[0]) + (A[1] - P[1]) * (B[1] - P[1])) / (Math.hypot(A[0] - P[0], A[1] - P[1]) * Math.hypot(B[0] - P[0], B[1] - P[1])), -1, 1)) * 180) / PI;
          addAng(P, [B[0] - P[0], B[1] - P[1], 0], [A[0] - P[0], A[1] - P[1], 0], degX, { symbolicText: 'x', radius: 0.72, color: COL.rose, colorCss: CSS.rose });
          addLbl([cx, cy + R + 0.16, 0.04], 'α', CSS.amber);
          addLbl([cx, cy - R - 0.18, 0.04], 'β', CSS.cyan);
        }
      }
    } else if (mode === 'circ_inscriptible_rebote') {
      const R = 2.4;
      addCircle2D(0, R, R, COL.blue, COL.blueEdge, 0.08, 0.028);
      const A = [R * Math.cos((210 * PI) / 180), R + R * Math.sin((210 * PI) / 180), 0];
      const B = [R * Math.cos((135 * PI) / 180), R + R * Math.sin((135 * PI) / 180), 0];
      const C = [R * Math.cos((40 * PI) / 180), R + R * Math.sin((40 * PI) / 180), 0];
      const D = [R * Math.cos((-20 * PI) / 180), R + R * Math.sin((-20 * PI) / 180), 0];
      addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.16, 0.036);
      addSeg(A, C, COL.amber, 0.032, true);
      addSeg(B, D, COL.amber, 0.032, true);
      const dirAD = [D[0] - A[0], D[1] - A[1], 0];
      const dLen = Math.hypot(dirAD[0], dirAD[1]) || 1;
      const Pext = [D[0] + (dirAD[0] / dLen) * 1.65, D[1] + (dirAD[1] / dLen) * 1.65, 0];
      addSeg(D, Pext, COL.rose, 0.032, true);
      [A, B, C, D].forEach((pt) => addDot(pt, COL.amber, 0.075));
      addDot(Pext, COL.rose, 0.068);
      const angBetween = (V, P1, P2) => {
        const ax = P1[0] - V[0], ay = P1[1] - V[1];
        const bx = P2[0] - V[0], by = P2[1] - V[1];
        const la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1;
        return (Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by) / (la * lb)))) * 180) / PI;
      };
      const degAlpha = angBetween(A, B, C);
      const degTheta = angBetween(B, A, C);
      addAng(A, [C[0] - A[0], C[1] - A[1], 0], [B[0] - A[0], B[1] - A[1], 0], degAlpha, {
        symbolicText: 'α', radius: 0.65, color: COL.amber, colorCss: CSS.amber, forceArc: true,
      });
      addAng(D, [C[0] - D[0], C[1] - D[1], 0], [B[0] - D[0], B[1] - D[1], 0], degAlpha, {
        symbolicText: 'α', radius: 0.65, color: COL.amber, colorCss: CSS.amber, forceArc: true,
      });
      addAng(B, [A[0] - B[0], A[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], degTheta, {
        symbolicText: 'θ', radius: 0.54, color: COL.cyan, colorCss: CSS.cyan, forceArc: true,
      });
      addAng(D, [Pext[0] - D[0], Pext[1] - D[1], 0], [C[0] - D[0], C[1] - D[1], 0], degTheta, {
        symbolicText: 'θ', radius: 0.54, color: COL.rose, colorCss: CSS.rose, forceArc: true,
      });
      addLbl([A[0] - 0.25, A[1] - 0.16, 0.04], 'A', CSS.blue);
      addLbl([B[0] - 0.16, B[1] + 0.26, 0.04], 'B', CSS.cyan);
      addLbl([C[0] + 0.24, C[1] + 0.18, 0.04], 'C', CSS.blue);
      addLbl([D[0] + 0.24, D[1] - 0.2, 0.04], 'D', CSS.rose);
      addLbl([Pext[0] + 0.22, Pext[1] - 0.16, 0.04], 'P', CSS.rose);
    } else if (mode === 'circ_inscriptible_cond') {
      const R = 2.4;
      addCircle2D(0, R, R, COL.blue, COL.blueEdge, 0.08, 0.028);
      const A = [R * Math.cos((210 * PI) / 180), R + R * Math.sin((210 * PI) / 180), 0];
      const B = [R * Math.cos((135 * PI) / 180), R + R * Math.sin((135 * PI) / 180), 0];
      const C = [R * Math.cos((40 * PI) / 180), R + R * Math.sin((40 * PI) / 180), 0];
      const D = [R * Math.cos((-20 * PI) / 180), R + R * Math.sin((-20 * PI) / 180), 0];
      addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.16, 0.036);
      addSeg(A, C, COL.emerald, 0.028, true);
      addSeg(B, D, COL.emerald, 0.028, true);
      [A, B, C, D].forEach((pt) => addDot(pt, COL.amber, 0.075));
      const angBetween = (V, P1, P2) => {
        const ax = P1[0] - V[0], ay = P1[1] - V[1];
        const bx = P2[0] - V[0], by = P2[1] - V[1];
        const la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1;
        return (Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by) / (la * lb)))) * 180) / PI;
      };
      addAng(B, [A[0] - B[0], A[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], angBetween(B, A, C), {
        symbolicText: 'α', radius: 0.54, color: COL.amber, colorCss: CSS.amber, forceArc: true,
      });
      addAng(D, [C[0] - D[0], C[1] - D[1], 0], [A[0] - D[0], A[1] - D[1], 0], angBetween(D, C, A), {
        symbolicText: 'β', radius: 0.54, color: COL.cyan, colorCss: CSS.cyan, forceArc: true,
      });
      addAng(A, [C[0] - A[0], C[1] - A[1], 0], [B[0] - A[0], B[1] - A[1], 0], angBetween(A, C, B), {
        symbolicText: 'θ', radius: 0.68, color: COL.emerald, colorCss: CSS.emerald, forceArc: true,
      });
      addAng(D, [C[0] - D[0], C[1] - D[1], 0], [B[0] - D[0], B[1] - D[1], 0], angBetween(D, C, B), {
        symbolicText: 'ω', radius: 0.68, color: COL.rose, colorCss: CSS.rose, forceArc: true,
      });
      addLbl([A[0] - 0.25, A[1] - 0.16, 0.04], 'A', CSS.blue);
      addLbl([B[0] - 0.16, B[1] + 0.26, 0.04], 'B', CSS.amber);
      addLbl([C[0] + 0.24, C[1] + 0.18, 0.04], 'C', CSS.blue);
      addLbl([D[0] + 0.24, D[1] - 0.2, 0.04], 'D', CSS.cyan);
      addLbl([0, 2 * R + 0.36, 0.04], 'α + β = 180°   |   θ = ω', CSS.emerald);
    } else if (mode === 'trapezoide_simetrico') {
      const A = [0, 4.4, 0], C = [0, 0, 0], B = [-2.0, 2.7, 0], D = [2.0, 2.7, 0], H = [0, 2.7, 0];
      addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.18, 0.036);
      addSeg(A, C, COL.emerald, 0.032, true);
      addSeg(B, D, COL.cyan, 0.028, true);
      addTick(A, B, 1, COL.amber, 0.18); addTick(A, D, 1, COL.amber, 0.18);
      addTick(B, C, 2, COL.rose, 0.18); addTick(D, C, 2, COL.rose, 0.18);
      addTick(B, H, 3, COL.cyan, 0.14); addTick(H, D, 3, COL.cyan, 0.14);
      addAng(H, [1, 0, 0], [0, 1, 0], 90, { radius: 0.35 });
      const degSemi = (Math.atan2(2.0, 1.7) * 180) / PI;
      addAng(A, [B[0] - A[0], B[1] - A[1], 0], [0, -1, 0], degSemi, { symbolicText: 'α', radius: 0.62, color: COL.amber, colorCss: CSS.amber, forceArc: true });
      addAng(A, [0, -1, 0], [D[0] - A[0], D[1] - A[1], 0], degSemi, { symbolicText: 'α', radius: 0.62, color: COL.amber, colorCss: CSS.amber, forceArc: true });
      [A, B, C, D, H].forEach((pt) => addDot(pt, COL.amber, 0.07));
      addLbl([0, 4.7, 0.04], 'A', CSS.amber);
      addLbl([B[0] - 0.28, B[1], 0.04], 'B', CSS.blue);
      addLbl([0, -0.3, 0.04], 'C', CSS.blue);
      addLbl([D[0] + 0.28, D[1], 0.04], 'D', CSS.blue);
    } else if (mode === 'trapecio_conjugados') {
      const A = [-3.0, 0, 0], Bv = [-1.8, 2.8, 0], C = [1.6, 2.8, 0], D = [3.0, 0, 0];
      addPoly([A, Bv, C, D], COL.blue, COL.blueEdge, 0.18, 0.036);
      drawParallelMark(Bv, C, 1, COL.emerald, 0.18, 0.5);
      drawParallelMark(A, D, 1, COL.emerald, 0.18, 0.5);
      addAng(A, [1, 0, 0], [Bv[0] - A[0], Bv[1] - A[1], 0], 67, { symbolicText: 'α', radius: 0.6, color: COL.amber, colorCss: CSS.amber, forceArc: true });
      addAng(Bv, [A[0] - Bv[0], A[1] - Bv[1], 0], [1, 0, 0], 113, { symbolicText: 'β', radius: 0.6, color: COL.cyan, colorCss: CSS.cyan, forceArc: true });
      addAng(D, [-1, 0, 0], [C[0] - D[0], C[1] - D[1], 0], 63, { symbolicText: 'θ', radius: 0.6, color: COL.emerald, colorCss: CSS.emerald, forceArc: true });
      addAng(C, [-1, 0, 0], [D[0] - C[0], D[1] - C[1], 0], 117, { symbolicText: 'ω', radius: 0.6, color: COL.rose, colorCss: CSS.rose, forceArc: true });
      [A, Bv, C, D].forEach((pt) => addDot(pt, COL.amber, 0.07));
      addLbl([A[0] - 0.26, -0.22, 0.04], 'A', CSS.blue);
      addLbl([Bv[0] - 0.24, Bv[1] + 0.24, 0.04], 'B', CSS.blue);
      addLbl([C[0] + 0.24, C[1] + 0.24, 0.04], 'C', CSS.blue);
      addLbl([D[0] + 0.26, -0.22, 0.04], 'D', CSS.blue);
      addLbl([0, 3.22, 0.04], 'α + β = 180°   |   θ + ω = 180°', CSS.emerald);
    } else if (mode === 'trapecio_isosceles') {
      const A = [-3.0, 0, 0], Bv = [-1.7, 2.7, 0], C = [1.7, 2.7, 0], D = [3.0, 0, 0];
      addPoly([A, Bv, C, D], COL.blue, COL.blueEdge, 0.18, 0.036);
      drawParallelMark(Bv, C, 1, COL.emerald, 0.18, 0.5);
      drawParallelMark(A, D, 1, COL.emerald, 0.18, 0.5);
      addTick(A, Bv, 1, COL.amber, 0.18); addTick(C, D, 1, COL.amber, 0.18);
      addSeg(A, C, COL.cyan, 0.026, true);
      addSeg(Bv, D, COL.cyan, 0.026, true);
      const degBase = (Math.atan2(2.7, 1.3) * 180) / PI;
      addAng(A, [1, 0, 0], [Bv[0] - A[0], Bv[1] - A[1], 0], degBase, { symbolicText: 'α', radius: 0.58, color: COL.amber, colorCss: CSS.amber, forceArc: true });
      addAng(D, [-1, 0, 0], [C[0] - D[0], C[1] - D[1], 0], degBase, { symbolicText: 'α', radius: 0.58, color: COL.amber, colorCss: CSS.amber, forceArc: true });
      addAng(Bv, [A[0] - Bv[0], A[1] - Bv[1], 0], [1, 0, 0], 180 - degBase, { symbolicText: 'β', radius: 0.58, color: COL.cyan, colorCss: CSS.cyan, forceArc: true });
      addAng(C, [-1, 0, 0], [D[0] - C[0], D[1] - C[1], 0], 180 - degBase, { symbolicText: 'β', radius: 0.58, color: COL.cyan, colorCss: CSS.cyan, forceArc: true });
      [A, Bv, C, D].forEach((pt) => addDot(pt, COL.amber, 0.07));
      addLbl([A[0] - 0.28, -0.22, 0.04], 'A', CSS.blue);
      addLbl([Bv[0] - 0.24, Bv[1] + 0.24, 0.04], 'B', CSS.blue);
      addLbl([C[0] + 0.24, C[1] + 0.24, 0.04], 'C', CSS.blue);
      addLbl([D[0] + 0.28, -0.22, 0.04], 'D', CSS.blue);
      addLbl([0, 3.16, 0.04], 'AC = BD  (diagonales iguales)', CSS.cyan);
      addLbl([0, -0.35, 0.04], 'B', CSS.blue);
      addLbl([0, 2.38, 0.04], 'b', CSS.blue);
    } else if (mode === 'trapecio_rectangulo') {
      const A = [-2.5, 0, 0], Bv = [-2.5, 2.7, 0], C = [1.4, 2.7, 0], D = [2.8, 0, 0];
      addPoly([A, Bv, C, D], COL.blue, COL.blueEdge, 0.18, 0.036);
      drawParallelMark(Bv, C, 1, COL.emerald, 0.18, 0.5);
      drawParallelMark(A, D, 1, COL.emerald, 0.18, 0.5);
      addAng(A, [1, 0, 0], [0, 1, 0], 90, { radius: 0.42 });
      addAng(Bv, [1, 0, 0], [0, -1, 0], 90, { radius: 0.42 });
      const H = [C[0], 0, 0];
      addSeg(C, H, COL.emerald, 0.026, true);
      addAng(H, [-1, 0, 0], [0, 1, 0], 90, { radius: 0.35 });
      [A, Bv, C, D, H].forEach((pt) => addDot(pt, COL.amber, 0.07));
      addLbl([A[0] - 0.28, -0.22, 0.04], 'A', CSS.blue);
      addLbl([Bv[0] - 0.28, Bv[1] + 0.22, 0.04], 'B', CSS.blue);
      addLbl([C[0] + 0.24, C[1] + 0.22, 0.04], 'C', CSS.blue);
      addLbl([D[0] + 0.28, -0.22, 0.04], 'D', CSS.blue);
      addLbl([A[0] - 0.38, 1.35, 0.04], 'h', CSS.emerald);
      addLbl([0.15, -0.35, 0.04], 'B', CSS.blue);
      addLbl([-0.55, 3.05, 0.04], 'b', CSS.blue);
    } else if (mode === 'paralelogramos_cuadro') {
      const cards = [
        { title: '1) Romboide', ox: -3.2, oy: 2.8, kind: 'romboide' },
        { title: '2) Rectángulo', ox: 3.2, oy: 2.8, kind: 'rect' },
        { title: '3) Rombo', ox: -3.2, oy: -0.6, kind: 'rombo' },
        { title: '4) Cuadrado', ox: 3.2, oy: -0.6, kind: 'cuad' },
      ];
      for (const c of cards) {
        const ox = c.ox, oy = c.oy;
        addLbl([ox, oy + 2.15, 0.04], c.title, CSS.blue);
        if (c.kind === 'romboide') {
          const A = [ox - 1.6, oy, 0], B = [ox + 1.0, oy, 0], C = [ox + 1.6, oy + 1.5, 0], D = [ox - 1.0, oy + 1.5, 0];
          addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.16, 0.03);
          drawParallelMark(A, B, 1, COL.emerald, 0.12, 0.35); drawParallelMark(D, C, 1, COL.emerald, 0.12, 0.35);
          addTick(A, B, 1, COL.amber, 0.12); addTick(D, C, 1, COL.amber, 0.12);
          addTick(A, D, 2, COL.cyan, 0.12); addTick(B, C, 2, COL.cyan, 0.12);
          addSeg(A, C, COL.muted, 0.02, true); addSeg(B, D, COL.muted, 0.02, true);
        } else if (c.kind === 'rect') {
          const A = [ox - 1.5, oy, 0], B = [ox + 1.5, oy, 0], C = [ox + 1.5, oy + 1.5, 0], D = [ox - 1.5, oy + 1.5, 0];
          addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.16, 0.03);
          addAng(A, [1, 0, 0], [0, 1, 0], 90, { radius: 0.25 });
          addAng(B, [-1, 0, 0], [0, 1, 0], 90, { radius: 0.25 });
          addSeg(A, C, COL.cyan, 0.022, true); addSeg(B, D, COL.cyan, 0.022, true);
          addLbl([A[0] - 0.2, A[1] - 0.16, 0.04], 'A', CSS.blue);
          addLbl([B[0] + 0.2, B[1] - 0.16, 0.04], 'B', CSS.blue);
          addLbl([C[0] + 0.2, C[1] + 0.18, 0.04], 'C', CSS.blue);
          addLbl([D[0] - 0.2, D[1] + 0.18, 0.04], 'D', CSS.blue);
          addLbl([ox, oy - 0.28, 0.04], 'AC = BD (90°)', CSS.cyan);
        } else if (c.kind === 'rombo') {
          const A = [ox, oy + 1.7, 0], B = [ox + 1.4, oy + 0.85, 0], C = [ox, oy, 0], D = [ox - 1.4, oy + 0.85, 0], H = [ox, oy + 0.85, 0];
          addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.16, 0.03);
          [ [A, B], [B, C], [C, D], [D, A] ].forEach(([p1, p2]) => addTick(p1, p2, 1, COL.amber, 0.12));
          addSeg(A, C, COL.emerald, 0.024, true); addSeg(B, D, COL.emerald, 0.024, true);
          addAng(H, [1, 0, 0], [0, 1, 0], 90, { radius: 0.22 });
          addLbl([A[0], A[1] + 0.2, 0.04], 'A', CSS.blue);
          addLbl([B[0] + 0.22, B[1], 0.04], 'B', CSS.blue);
          addLbl([C[0] + 0.2, C[1] - 0.14, 0.04], 'C', CSS.blue);
          addLbl([D[0] - 0.22, D[1], 0.04], 'D', CSS.blue);
          addLbl([ox, oy - 0.3, 0.04], 'Lados =, diag. ⊥', CSS.emerald);
        } else {
          const A = [ox - 0.9, oy, 0], B = [ox + 0.9, oy, 0], C = [ox + 0.9, oy + 1.8, 0], D = [ox - 0.9, oy + 1.8, 0], H = [ox, oy + 0.9, 0];
          addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.18, 0.032);
          [ [A, B], [B, C], [C, D], [D, A] ].forEach(([p1, p2]) => addTick(p1, p2, 1, COL.amber, 0.12));
          addAng(A, [1, 0, 0], [0, 1, 0], 90, { radius: 0.25 });
          addSeg(A, C, COL.emerald, 0.024, true); addSeg(B, D, COL.emerald, 0.024, true);
          addAng(H, [1, 0, 0], [0, 1, 0], 90, { radius: 0.22 });
          addLbl([A[0] - 0.2, A[1] - 0.16, 0.04], 'A', CSS.blue);
          addLbl([B[0] + 0.2, B[1] - 0.16, 0.04], 'B', CSS.blue);
          addLbl([C[0] + 0.2, C[1] + 0.18, 0.04], 'C', CSS.blue);
          addLbl([D[0] - 0.2, D[1] + 0.18, 0.04], 'D', CSS.blue);
          addLbl([ox, oy - 0.3, 0.04], '90° + Lados = + diag. ⊥', CSS.amber);
        }
      }
    } else if (mode === 'poligono_convexo') {
      const n = 5, R = 1.65;
      const ox1 = -2.6, oy1 = 1.6;
      const pts1 = Array.from({ length: n }, (_, i) => {
        const a = PI / 2 + (2 * PI * i) / n;
        return [ox1 + R * Math.cos(a), oy1 + R * Math.sin(a), 0];
      });
      addPoly(pts1, COL.blue, COL.blueEdge, 0.18, 0.034);
      addAng(pts1[1], [pts1[0][0] - pts1[1][0], pts1[0][1] - pts1[1][1], 0], [pts1[2][0] - pts1[1][0], pts1[2][1] - pts1[1][1], 0], 108, { symbolicText: 'iₖ', radius: 0.42, color: COL.emerald, colorCss: CSS.emerald });
      addLbl([ox1, oy1 + R + 0.42, 0.04], 'Convexo (iₖ < 180°)', CSS.emerald);

      const ox2 = 2.6, oy2 = 1.6;
      const pts2 = [
        [ox2, oy2 + R, 0],
        [ox2 - R * 0.95, oy2 + 0.35, 0],
        [ox2 - R * 0.65, oy2 - R * 0.85, 0],
        [ox2, oy2 - 0.1, 0],
        [ox2 + R * 0.85, oy2 - R * 0.85, 0],
        [ox2 + R * 0.95, oy2 + 0.35, 0],
      ];
      addPoly(pts2, COL.rose, COL.rose, 0.16, 0.034);
      addAng(pts2[3], [pts2[2][0] - pts2[3][0], pts2[2][1] - pts2[3][1], 0], [pts2[4][0] - pts2[3][0], pts2[4][1] - pts2[3][1], 0], 240, { symbolicText: 'iₖ > 180°', radius: 0.45, color: COL.rose, colorCss: CSS.rose });
      addLbl([ox2, oy2 + R + 0.42, 0.04], 'No convexo / Cóncavo', CSS.rose);
    } else if (mode === 'poligono_triangulacion') {
      const n = clamp(Math.round(p.n || 5), 4, 10);
      const R = 2.4, oy = 2.2;
      const pts = Array.from({ length: n }, (_, i) => {
        const a = -PI / 2 - PI / n + (2 * PI * i) / n;
        return [R * Math.cos(a), oy + R * Math.sin(a), 0];
      });
      addPoly(pts, COL.blue, COL.blueEdge, 0.16, 0.036);
      for (let i = 2; i < n - 1; i++) {
        addSeg(pts[0], pts[i], COL.amber, 0.032, true);
      }
      for (let i = 1; i < n - 1; i++) {
        const cx = (pts[0][0] + pts[i][0] + pts[i + 1][0]) / 3;
        const cy = (pts[0][1] + pts[i][1] + pts[i + 1][1]) / 3;
        addLbl([cx, cy, 0.04], `T${i}`, CSS.emerald);
      }
      addDot(pts[0], COL.amber, 0.09);
      addLbl([pts[0][0] - 0.25, pts[0][1] - 0.25, 0.04], 'A', CSS.amber);
      addLbl([0, oy + R + 0.4, 0.04], `Ejemplo: n = ${n} → d₁ = ${n - 3}, T = ${n - 2}`, CSS.amber);
    } else if (mode === 'trapezoide_asimetrico') {
      const A = [-2.6, 0, 0], B = [2.4, 0.4, 0], C = [1.5, 3.0, 0], D = [-1.6, 2.3, 0];
      addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.18, 0.036);
      [A, B, C, D].forEach((pt) => addDot(pt, COL.amber, 0.072));
      addLbl([A[0] - 0.28, A[1] - 0.22, 0.04], 'A', CSS.blue);
      addLbl([B[0] + 0.28, B[1] - 0.22, 0.04], 'B', CSS.blue);
      addLbl([C[0] + 0.26, C[1] + 0.24, 0.04], 'C', CSS.blue);
      addLbl([D[0] - 0.28, D[1] + 0.24, 0.04], 'D', CSS.blue);
      addAng(A, [B[0] - A[0], B[1] - A[1], 0], [D[0] - A[0], D[1] - A[1], 0], 58, { symbolicText: 'α', radius: 0.55, color: COL.amber, colorCss: CSS.amber, forceArc: true });
      addAng(B, [C[0] - B[0], C[1] - B[1], 0], [A[0] - B[0], A[1] - B[1], 0], 102, { symbolicText: 'β', radius: 0.52, color: COL.cyan, colorCss: CSS.cyan, forceArc: true });
      addAng(C, [D[0] - C[0], D[1] - C[1], 0], [B[0] - C[0], B[1] - C[1], 0], 86, { symbolicText: 'θ', radius: 0.52, color: COL.emerald, colorCss: CSS.emerald, forceArc: true });
      addAng(D, [A[0] - D[0], A[1] - D[1], 0], [C[0] - D[0], C[1] - D[1], 0], 114, { symbolicText: 'ω', radius: 0.52, color: COL.rose, colorCss: CSS.rose, forceArc: true });
      const topTxt = /suma de angulos internos/.test(titleLow)
        ? 'α + β + θ + ω = 360°'
        : 'Sin lados paralelos  |  α + β + θ + ω = 360°';
      addLbl([0, 3.45, 0.04], topTxt, CSS.emerald);
    } else if (mode === 'cuad_paralelogramo') {
      const A = [-2.8, 0, 0], B = [-1.6, 2.6, 0], C = [2.8, 2.6, 0], D = [1.6, 0, 0];
      addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.18, 0.036);
      drawParallelMark(A, D, 1, COL.emerald, 0.16, 0.5);
      drawParallelMark(B, C, 1, COL.emerald, 0.16, 0.5);
      drawParallelMark(A, B, 2, COL.cyan, 0.14, 0.5);
      drawParallelMark(D, C, 2, COL.cyan, 0.14, 0.5);
      addTick(A, B, 1, COL.amber, 0.16); addTick(D, C, 1, COL.amber, 0.16);
      addTick(B, C, 2, COL.rose, 0.16); addTick(A, D, 2, COL.rose, 0.16);
      const degA = (Math.atan2(2.6, 1.2) * 180) / PI;
      addAng(A, [D[0] - A[0], D[1] - A[1], 0], [B[0] - A[0], B[1] - A[1], 0], degA, { symbolicText: 'α', radius: 0.56, color: COL.amber, colorCss: CSS.amber, forceArc: true });
      addAng(B, [A[0] - B[0], A[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], 180 - degA, { symbolicText: 'β', radius: 0.56, color: COL.cyan, colorCss: CSS.cyan, forceArc: true });
      [A, B, C, D].forEach((pt) => addDot(pt, COL.amber, 0.072));
      addLbl([A[0] - 0.28, A[1] - 0.22, 0.04], 'A', CSS.blue);
      addLbl([B[0] - 0.26, B[1] + 0.24, 0.04], 'B', CSS.blue);
      addLbl([C[0] + 0.26, C[1] + 0.24, 0.04], 'C', CSS.blue);
      addLbl([D[0] + 0.28, D[1] - 0.22, 0.04], 'D', CSS.blue);
      addLbl([0.3, 3.1, 0.04], 'α + β = 180°  |  AB = CD, BC = AD', CSS.emerald);

        /* ---------- 5. POLÍGONOS, CUADRILÁTEROS Y ÁREAS ---------- */
    } else if (mode === 'trapecio_aux') {
      const B = Math.max(p.a || 6, p.a2 || 3);
      const b = Math.min(p.a || 6, p.a2 || 3);
      const hT = Math.max(1.4, p.h || 2.6);
      const A = [-B / 2, 0, 0], Bv = [B / 2, 0, 0], C = [b / 2, hT, 0], D = [-b / 2, hT, 0];
      const M = [(A[0] + D[0]) / 2, hT / 2, 0], N = [(Bv[0] + C[0]) / 2, hT / 2, 0];
      const Pq = [(A[0] + C[0]) / 2, hT / 2, 0], Qq = [(Bv[0] + D[0]) / 2, hT / 2, 0];
      const isMidDiag = /segmento entre puntos medios de diagonales/.test(titleLow);
      const isCruceDiag = /cruce de diagonales/.test(titleLow);

      addPoly([A, Bv, C, D], COL.blue, COL.blueEdge, 0.16, 0.036);
      if (isCruceDiag || isMidDiag) {
        addSeg(A, C, COL.cyan, 0.024, true);
        addSeg(Bv, D, COL.cyan, 0.024, true);
      }
      addLbl([A[0] - 0.26, -0.22, 0.04], 'A', CSS.blue);
      addLbl([Bv[0] + 0.26, -0.22, 0.04], 'B', CSS.blue);
      addLbl([C[0] + 0.24, hT + 0.22, 0.04], 'C', CSS.blue);
      addLbl([D[0] - 0.24, hT + 0.22, 0.04], 'D', CSS.blue);
      addLbl([0, -0.34, 0.04], lblVal('B', B), CSS.blue);
      addLbl([0, hT + 0.32, 0.04], lblVal('b', b), CSS.blue);

      if (isCruceDiag) {
        const yO = (hT * B) / (B + b);
        const halfPar = (B * b) / (B + b);
        const O = [0, yO, 0];
        const E = [-halfPar, yO, 0], F = [halfPar, yO, 0];
        addSeg(E, F, COL.rose, 0.044);
        drawParallelMark(D, C, 1, COL.emerald, 0.16, 0.72);
        drawParallelMark(E, F, 1, COL.emerald, 0.16, 0.78);
        drawParallelMark(A, Bv, 1, COL.emerald, 0.16, 0.72);
        [E, O, F].forEach((pt) => addDot(pt, COL.rose, 0.08));
        addLbl([O[0] + 0.2, yO - 0.24, 0.04], 'O', CSS.rose);
        addLbl([0, yO + 0.3, 0.04], sym ? 'x' : `x=${fmtExact((2 * B * b) / (B + b))}`, CSS.rose, 'measure');
      } else if (isMidDiag) {
        addSeg(M, N, COL.muted, 0.02, true);
        addSeg(Pq, Qq, COL.rose, 0.046);
        addDot(Pq, COL.rose, 0.082);
        addDot(Qq, COL.rose, 0.082);
        addLbl([Pq[0] - 0.22, hT / 2 - 0.26, 0.04], 'P', CSS.rose);
        addLbl([Qq[0] + 0.22, hT / 2 - 0.26, 0.04], 'Q', CSS.rose);
        addLbl([0, hT / 2 + 0.3, 0.04], sym ? 'x' : `x=${fmtExact((B - b) / 2)}`, CSS.rose, 'measure');
      } else {
        addSeg(M, N, COL.rose, 0.046);
        drawParallelMark(D, C, 1, COL.emerald, 0.16, 0.72);
        drawParallelMark(M, N, 1, COL.emerald, 0.16, 0.75);
        drawParallelMark(A, Bv, 1, COL.emerald, 0.16, 0.72);
        addDot(M, COL.rose, 0.08);
        addDot(N, COL.rose, 0.08);
        addTick(A, M, 1, COL.emerald, 0.18); addTick(M, D, 1, COL.emerald, 0.18);
        addTick(Bv, N, 2, COL.cyan, 0.18); addTick(N, C, 2, COL.cyan, 0.18);
        addLbl([0, hT * 0.5 + 0.28, 0.04], lblVal('m', (B + b) / 2), CSS.rose);
      }
    } else if (mode === 'poligono_diag') {
      const isSumaInt = /suma de angulos internos/.test(titleLow);
      const isSumaExt = /suma de angulos externos/.test(titleLow);
      const isAngInt = /angulo interior/.test(titleLow);
      const isAngExtCent = /angulo exterior y central/.test(titleLow);
      const isDiagK = /diagonales desde k vertices/.test(titleLow);
      const isDiagMediasK = /diagonales medias desde k/.test(titleLow);
      const isDiagVert = /diagonales desde un vertice/.test(titleLow);

      const defaultN = isSumaExt ? 4 : isAngInt || isAngExtCent || isDiagK ? 6 : 5;
      const n = clamp(Math.round(p.n || defaultN), 3, 10);
      const R = 2.45;
      const oy = 2.5;
      const startA = -PI / 2 - PI / n;
      const regPts = (count) =>
        Array.from({ length: count }, (_, i) => {
          const ang = startA + (2 * PI * i) / count;
          return [R * Math.cos(ang), oy + R * Math.sin(ang), 0];
        });

      if (isSumaInt) {
        const pts = regPts(n);
        addPoly(pts, COL.blue, COL.blueEdge, 0.16, 0.036);
        for (let i = 2; i < n - 1; i++) {
          addSeg(pts[0], pts[i], COL.amber, 0.032, true);
        }
        for (let i = 1; i < n - 1; i++) {
          const cx = (pts[0][0] + pts[i][0] + pts[i + 1][0]) / 3;
          const cy = (pts[0][1] + pts[i][1] + pts[i + 1][1]) / 3;
          addLbl([cx, cy, 0.04], `T${i}`, CSS.emerald);
        }
        addDot(pts[0], COL.amber, 0.09);
        addLbl([pts[0][0] - 0.25, pts[0][1] - 0.24, 0.04], 'A', CSS.amber);
        addLbl([0, oy + R + 0.42, 0.04], `Ejemplo: n = ${n} → Sᵢ = ${180 * (n - 2)}°`, CSS.amber);
      } else if (isSumaExt) {
        const pts =
          n === 4
            ? [
                [-2.2, 0.4, 0],
                [2.1, 0.2, 0],
                [1.6, 3.2, 0],
                [-1.4, 3.6, 0],
              ]
            : regPts(n);
        addPoly(pts, COL.blue, COL.blueEdge, 0.16, 0.036);
        const extCols = [
          [COL.amber, CSS.amber],
          [COL.cyan, CSS.cyan],
          [COL.emerald, CSS.emerald],
          [COL.rose, CSS.rose],
          [COL.violet, CSS.violet],
        ];
        for (let i = 0; i < n; i++) {
          const prev = pts[(i - 1 + n) % n];
          const curr = pts[i];
          const next = pts[(i + 1) % n];
          const dx = curr[0] - prev[0], dy = curr[1] - prev[1];
          const len = Math.hypot(dx, dy) || 1;
          const ux = dx / len, uy = dy / len;
          const ext = [curr[0] + ux * 1.25, curr[1] + uy * 1.25, 0];
          addSeg(curr, ext, COL.muted, 0.024, true);
          addDot(curr, COL.amber, 0.075);
          const [cHex, cCss] = extCols[i % extCols.length];
          const nx = next[0] - curr[0], ny = next[1] - curr[1];
          const nLen = Math.hypot(nx, ny) || 1;
          const dot = Math.max(-1, Math.min(1, (ux * nx + uy * ny) / nLen));
          const extDeg = (Math.acos(dot) * 180) / PI;
          addAng(curr, [ux, uy, 0], [nx / nLen, ny / nLen, 0], extDeg, {
            symbolicText: `e${i + 1}`,
            radius: 0.48,
            color: cHex,
            colorCss: cCss,
            forceArc: true,
          });
        }
        addLbl([0, oy + R + 0.55, 0.04], `Ejemplo: n = ${n} → Sₑ = 360°`, CSS.emerald);
      } else if (isAngInt) {
        const pts = regPts(n);
        addPoly(pts, COL.blue, COL.blueEdge, 0.16, 0.036);
        const intDeg = ((n - 2) * 180) / n;
        const vIdx = 1;
        const prev = pts[(vIdx - 1 + n) % n];
        const curr = pts[vIdx];
        const next = pts[(vIdx + 1) % n];
        addDot(curr, COL.cyan, 0.085);
        addAng(
          curr,
          [prev[0] - curr[0], prev[1] - curr[1], 0],
          [next[0] - curr[0], next[1] - curr[1], 0],
          intDeg,
          {
            symbolicText: 'αᵢ',
            radius: 0.58,
            color: COL.cyan,
            colorCss: CSS.cyan,
            forceArc: true,
          }
        );
        addLbl([0, oy + R + 0.42, 0.04], `Ejemplo: n = ${n} → αᵢ = ${fmtExact(intDeg)}°`, CSS.cyan);
      } else if (isAngExtCent) {
        const pts = regPts(n);
        const O = [0, oy, 0];
        addPoly(pts, COL.blue, COL.blueEdge, 0.16, 0.036);
        addSeg(O, pts[0], COL.amber, 0.028, true);
        addSeg(O, pts[1], COL.amber, 0.028, true);
        addDot(O, COL.amber, 0.08);
        addLbl([O[0] - 0.24, O[1] + 0.16, 0.04], 'O', CSS.amber);
        const centDeg = 360 / n;
        addAng(
          O,
          [pts[0][0] - O[0], pts[0][1] - O[1], 0],
          [pts[1][0] - O[0], pts[1][1] - O[1], 0],
          centDeg,
          {
            symbolicText: 'αc',
            radius: 0.72,
            color: COL.amber,
            colorCss: CSS.amber,
            forceArc: true,
          }
        );
        const d01x = pts[1][0] - pts[0][0], d01y = pts[1][1] - pts[0][1];
        const l01 = Math.hypot(d01x, d01y) || 1;
        const ux = d01x / l01, uy = d01y / l01;
        const ext = [pts[1][0] + ux * 1.45, pts[1][1] + uy * 1.45, 0];
        addSeg(pts[1], ext, COL.rose, 0.028, true);
        addAng(
          pts[1],
          [ux, uy, 0],
          [pts[2][0] - pts[1][0], pts[2][1] - pts[1][1], 0],
          centDeg,
          {
            symbolicText: 'αₑ',
            radius: 0.56,
            color: COL.rose,
            colorCss: CSS.rose,
            forceArc: true,
          }
        );
        addLbl([0, oy + R + 0.42, 0.04], `Ejemplo: n = ${n} → αₑ = αc = ${fmtExact(centDeg)}°`, CSS.emerald);
      } else if (isDiagK) {
        const pts = regPts(n);
        const k = 2;
        addPoly(pts, COL.blue, COL.blueEdge, 0.15, 0.036);
        const drawn = new Set();
        const kCols = [COL.amber, COL.cyan];
        for (let s = 0; s < k; s++) {
          for (let j = 0; j < n; j++) {
            const diff = Math.abs(s - j);
            if (diff <= 1 || diff >= n - 1) continue;
            const key = s < j ? `${s}-${j}` : `${j}-${s}`;
            if (drawn.has(key)) continue;
            drawn.add(key);
            addSeg(pts[s], pts[j], kCols[s], 0.032, true);
          }
        }
        addDot(pts[0], COL.amber, 0.095);
        addDot(pts[1], COL.cyan, 0.095);
        addLbl([pts[0][0] - 0.28, pts[0][1] - 0.26, 0.04], 'V₁', CSS.amber);
        addLbl([pts[1][0] + 0.28, pts[1][1] - 0.26, 0.04], 'V₂', CSS.cyan);
        const dkVal = k * n - ((k + 1) * (k + 2)) / 2;
        addLbl([0, oy + R + 0.42, 0.04], `Ejemplo: n = ${n}, k = ${k} → D₂ = ${dkVal}`, CSS.amber);
      } else if (isDiagMediasK) {
        const pts = regPts(n);
        const k = 2;
        addPoly(pts, COL.blue, COL.blueEdge, 0.15, 0.036);
        const mids = pts.map((pt, i) => {
          const nxt = pts[(i + 1) % n];
          return [(pt[0] + nxt[0]) / 2, (pt[1] + nxt[1]) / 2, 0];
        });
        const drawn = new Set();
        const kCols = [COL.amber, COL.cyan];
        for (let s = 0; s < k; s++) {
          for (let j = 0; j < n; j++) {
            if (s === j) continue;
            const key = s < j ? `${s}-${j}` : `${j}-${s}`;
            if (drawn.has(key)) continue;
            drawn.add(key);
            addSeg(mids[s], mids[j], kCols[s], 0.03, true);
          }
        }
        mids.forEach((m, i) => {
          addDot(m, i === 0 ? COL.amber : i === 1 ? COL.cyan : COL.emerald, i < k ? 0.09 : 0.068);
        });
        addLbl([mids[0][0], mids[0][1] - 0.3, 0.04], 'M₁', CSS.amber);
        addLbl([mids[1][0] + 0.3, mids[1][1] - 0.1, 0.04], 'M₂', CSS.cyan);
        const dmkVal = k * n - (k * (k + 1)) / 2;
        addLbl([0, oy + R + 0.42, 0.04], `Ejemplo: n = ${n}, k = ${k} → Dₘ₂ = ${dmkVal}`, CSS.amber);
      } else if (isDiagVert) {
        const pts = regPts(n);
        addPoly(pts, COL.blue, COL.blueEdge, 0.15, 0.036);
        for (let i = 2; i < n - 1; i++) {
          addSeg(pts[0], pts[i], COL.amber, 0.034, true);
        }
        addDot(pts[0], COL.amber, 0.095);
        addLbl([pts[0][0] - 0.25, pts[0][1] - 0.24, 0.04], 'A', CSS.amber);
        const d1 = n - 3;
        const dm = (n * (n - 1)) / 2;
        addLbl([0, oy + R + 0.42, 0.04], `Ejemplo: n = ${n} → d₁ = ${d1}  |  Dₘ = ${dm}`, CSS.amber);
      } else {
        const pts = regPts(n);
        addPoly(pts, COL.blue, COL.blueEdge, 0.15, 0.036);
        for (let i = 0; i < n; i++) {
          for (let j = i + 2; j < n; j++) {
            if (i === 0 && j === n - 1) continue;
            addSeg(pts[i], pts[j], COL.violet, 0.028, true);
          }
        }
        pts.forEach((pt) => addDot(pt, COL.amber, 0.072));
        const dTot = (n * (n - 3)) / 2;
        addLbl([0, oy + R + 0.42, 0.04], `Ejemplo: n = ${n} → D = ${dTot}`, CSS.violet);
      }

    /* ---------- 6. GEOMETRÍA DEL ESPACIO (3D SIMPLES Y COMPUESTAS) ---------- */
    } else if (mode === 'diedro_triedro') {
      const isTri = /triedro/.test(titleLow) || raw.triedro === true;
      const deg = clamp(p.angle > 15 && p.angle < 165 ? p.angle : 62, 18, 162);
      const rad = (deg * PI) / 180;
      const addQuadPlane = (pts, color, op = 0.28) => {
        const mesh = new THREE.Mesh(
          buildIndexedGeometry(THREE, pts, [[0, 1, 2], [0, 2, 3]]),
          new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity: op, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false })
        );
        mesh.renderOrder = 2;
        mesh.userData.hideOnCleanCapture = true;
        g.add(mesh);
        for (let i = 0; i < 4; i++) addSeg(pts[i], pts[(i + 1) % 4], color, 0.022);
      };

      if (isTri) {
        const L = 3.0;
        const O = [0, 0.2, 0];
        const A = [L, 0.2, 0];
        const B = [L * Math.cos(rad), 0.2, L * Math.sin(rad)];
        const C = [L * 0.32, 0.2 + L * 0.9, L * 0.28];
        const a1 = angSym(0, 'α');
        const addFace = (p1, p2, col) => {
          const m = new THREE.Mesh(
            buildIndexedGeometry(THREE, [O, p1, p2], [[0, 1, 2]]),
            new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false })
          );
          m.userData.hideOnCleanCapture = true;
          g.add(m);
        };
        addFace(A, B, COL.blue);
        addFace(A, C, COL.amber);
        addFace(B, C, COL.emerald);
        addSeg(O, A, COL.blueEdge, 0.042);
        addSeg(O, B, COL.emerald, 0.042);
        addSeg(O, C, COL.amber, 0.042);
        [O, A, B, C].forEach((pt) => addDot(pt, COL.amber, 0.085));
        addAng(O, [A[0] - O[0], 0, A[2] - O[2]], [B[0] - O[0], 0, B[2] - O[2]], deg, {
          editableKey: 'angle', label: a1, symbolicText: a1, minDeg: 20, maxDeg: 140, radius: 0.9, normal: [0, 1, 0],
        });
        addLbl([O[0] - 0.3, O[1] - 0.2, 0], 'O', CSS.amber);
        addLbl([A[0] + 0.25, A[1], 0], 'OA', CSS.blue);
        addLbl([B[0], B[1], B[2] + 0.25], 'OB', CSS.emerald);
        addLbl([C[0], C[1] + 0.28, C[2]], 'OC', CSS.amber);
      } else {
        const W = 2.6, D = 3.2;
        const P1 = [[0, 0.2, -D / 2], [W, 0.2, -D / 2], [W, 0.2, D / 2], [0, 0.2, D / 2]];
        const qx = W * Math.cos(rad), qy = 0.2 + W * Math.sin(rad);
        const P2 = [[0, 0.2, -D / 2], [qx, qy, -D / 2], [qx, qy, D / 2], [0, 0.2, D / 2]];
        const a1 = angSym(0, 'θ');
        addQuadPlane(P1, COL.blue, 0.26);
        addQuadPlane(P2, COL.amber, 0.28);
        addSeg([0, 0.2, -D / 2], [0, 0.2, D / 2], COL.rose, 0.045);
        addSeg([0, 0.2, 0], [W * 0.78, 0.2, 0], COL.blueEdge, 0.03, true);
        addSeg([0, 0.2, 0], [qx * 0.78, 0.2 + W * 0.78 * Math.sin(rad), 0], COL.amber, 0.03, true);
        addDot([0, 0.2, 0], COL.rose, 0.085);
        addAng([0, 0.2, 0], [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, {
          editableKey: 'angle', label: a1, symbolicText: a1, minDeg: 18, maxDeg: 162, radius: 1.0, normal: [0, 0, 1],
        });
        addAng([0, 0.2, 0], [1, 0, 0], [0, 0, 1], 90, { radius: 0.42, normal: [0, 1, 0] });
        addLbl([W * 0.85, 0.2, D * 0.42], 'Plano P', CSS.blue);
        addLbl([qx * 0.85, qy + 0.15, D * 0.42], 'Plano Q', CSS.amber);
        addLbl([0, 0.2, D * 0.56], 'Arista AB', CSS.rose);
      }
    } else if (mode === 'solido_esfera') {
      const t = st.solidType;
      const s2 = Math.SQRT2, s3 = Math.sqrt(3), s5 = Math.sqrt(5), s6 = Math.sqrt(6);
      const a = p.a || 3, h = p.h || 4, r = p.r || 2;
      let rIn = a / 2, rOut = (a * s3) / 2, cyIn = solidCenter[1] || a / 2, cyOut = cyIn;
      if (t === 'tetrahedron') {
        rIn = (a * s6) / 12; rOut = (a * s6) / 4; cyIn = rIn; cyOut = rIn;
      } else if (t === 'octahedron') {
        rIn = (a * s6) / 6; rOut = a / s2; cyIn = rOut; cyOut = rOut;
      } else if (t === 'dodecahedron') {
        rIn = (a * Math.sqrt(250 + 110 * s5)) / 20; rOut = (a * s3 * (1 + s5)) / 4;
      } else if (t === 'icosahedron') {
        rIn = (a * s3 * (3 + s5)) / 12; rOut = (a * Math.sqrt(10 + 2 * s5)) / 4;
      } else if (t === 'cone') {
        const gC = Math.hypot(r, h);
        rIn = (r * h) / (r + gC); rOut = (r * r + h * h) / (2 * h);
        cyIn = rIn; cyOut = h - rOut;
      } else if (t === 'cylinder') {
        rIn = Math.min(r, h / 2); rOut = Math.hypot(r, h / 2); cyIn = h / 2; cyOut = h / 2;
      } else if (t === 'prism' || t === 'prism_tri' || t === 'prism_hex') {
        const sides = t === 'prism_tri' ? 3 : t === 'prism_hex' ? 6 : Math.max(3, Math.round(p.n || 4));
        const apB = a / (2 * Math.tan(PI / sides)), Rb = a / (2 * Math.sin(PI / sides));
        rIn = Math.min(apB, h / 2); rOut = Math.hypot(Rb, h / 2); cyIn = h / 2; cyOut = h / 2;
      } else if (t === 'pyramid' || t === 'pyramid_tri' || t === 'pyramid_hex') {
        const sides = t === 'pyramid_tri' ? 3 : t === 'pyramid_hex' ? 6 : Math.max(3, Math.round(p.n || 4));
        const apB = a / (2 * Math.tan(PI / sides)), Rb = a / (2 * Math.sin(PI / sides));
        const apL = Math.hypot(h, apB);
        rIn = (apB * h) / (apB + apL); rOut = (Rb * Rb + h * h) / (2 * h);
        cyIn = rIn; cyOut = h - rOut;
      }

            const wantOut = /circunscrit/.test(titleLow) || raw.esfera === 'circunscrita';
      const wantIn = /inscrit/.test(titleLow) || !wantOut;
      const addSph = (radS, cyS, col, css, lblName, dirX, cands) => {
        const sph = new THREE.Mesh(
          new THREE.SphereGeometry(radS, 32, 22),
          new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: 0.22, roughness: 0.2, depthWrite: false })
        );
        sph.position.y = cyS;
        sph.userData.hideOnCleanCapture = true;
        g.add(sph, createSphereGuideRings(THREE, radS + 0.005, cyS, col, 0.78));
        addSeg([0, cyS, 0], [radS * dirX, cyS, 0], col, 0.036);
        addDot([0, cyS, 0], COL.rose, 0.075);
        drawVarLabel([radS * dirX * 0.55, cyS + 0.24, 0], lblName, radS, css, { cands });
      };
      if (wantIn) {
        addSph(rIn, cyIn, COL.amber, CSS.amber, 'r', 1, ['r', 'r_e']);
        addAng([0, 0, 0], [1, 0, 0], [0, 1, 0], 90, { radius: Math.min(0.45, rIn * 0.35) });
      }
      if (wantOut) {
        addSph(rOut, cyOut, COL.cyan, CSS.cyan, 'R', -1, ['R', 'r']);
      }
      if (t === 'cone' || t === 'cylinder') {
        drawVarLabel([0, h * 0.5, -0.35], 'h', h, CSS.emerald, { cands: ['h', 'H'] });
        if (t === 'cone') drawVarLabel([r * 0.6 + 0.25, h * 0.55, 0], 'g', Math.hypot(r, h), CSS.rose, { cands: ['g'] });
      } else if (['pyramid', 'pyramid_tri', 'pyramid_hex'].includes(t)) {
        drawVarLabel([0, h * 0.5, -0.35], 'h', h, CSS.emerald, { cands: ['h', 'H'] });
        drawVarLabel([a * 0.4 + 0.22, h * 0.45, 0], 'ap', Math.hypot(h, a / 2), CSS.rose, { cands: ['ap', 'Ap'] });
      } else {
        drawVarLabel([0, -0.22, a * 0.55], 'a', a, CSS.blue, { cands: ['a', 'L'] });
      }

    } else if (mode === 'pappus_revolucion') {
      const R = clamp(p.r || 2.1, 1.2, 3.4);
      const hP = clamp(p.h || 2.6, 1.4, 4.2);
      const isTorus = /toro|circulo|esfera/.test(titleLow);
      const isCone = !isTorus && /cono|triangulo/.test(titleLow);
      const lathePts = [];
      let cgPos, profPts;

      if (isTorus) {
        const rTube = clamp(p.r2 > 0 ? p.r2 : R * 0.38, 0.45, R * 0.65);
        for (let i = 0; i <= 32; i++) {
          const t = (i / 32) * PI * 2;
          lathePts.push(new THREE.Vector2(R + rTube * Math.cos(t), rTube + 0.5 + rTube * Math.sin(t)));
        }
        cgPos = [R, rTube + 0.5, 0];
        addCircle2D(R, rTube + 0.5, rTube, COL.amber, COL.amber, 0.45, 0.042);
      } else if (isCone) {
        lathePts.push(new THREE.Vector2(0.02, 0), new THREE.Vector2(R, 0), new THREE.Vector2(0.02, hP), new THREE.Vector2(0.02, 0));
        profPts = [[0.02, 0, 0], [R, 0, 0], [0.02, hP, 0]];
        cgPos = [R / 3, hP / 3, 0];
        addPoly(profPts, COL.amber, COL.amber, 0.48, 0.042);
      } else {
        const w = clamp(p.a || 1.1, 0.6, R * 0.9);
        const x1 = Math.max(0.45, R - w * 0.5), x2 = x1 + w;
        lathePts.push(
          new THREE.Vector2(x1, 0), new THREE.Vector2(x2, 0),
          new THREE.Vector2(x2, hP), new THREE.Vector2(x1, hP), new THREE.Vector2(x1, 0)
        );
        profPts = [[x1, 0, 0], [x2, 0, 0], [x2, hP, 0], [x1, hP, 0]];
        cgPos = [(x1 + x2) / 2, hP / 2, 0];
        addPoly(profPts, COL.amber, COL.amber, 0.48, 0.042);
      }

      const revGeo = new THREE.LatheGeometry(lathePts, 44, PI / 2, PI * 1.55);
      const revMesh = new THREE.Mesh(
        revGeo,
        new THREE.MeshPhysicalMaterial({ color: COL.blue, transparent: true, opacity: 0.24, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false })
      );
      revMesh.userData.hideOnCleanCapture = true;
      const revEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(revGeo, 28),
        new THREE.LineBasicMaterial({ color: COL.blueEdge, transparent: true, opacity: 0.65 })
      );
      revEdges.userData.isEdgeLine = true;
      g.add(revMesh, revEdges);

      const yTop = Math.max(hP, cgPos[1] * 2) + 0.9;
      addSeg([0, -0.5, 0], [0, yTop, 0], COL.rose, 0.042);
      addSeg([0, cgPos[1], 0], cgPos, COL.emerald, 0.032, true);
      addDot(cgPos, COL.emerald, 0.09);
      addAng([0, cgPos[1], 0], [1, 0, 0], [0, 1, 0], 90, { radius: 0.38 });
      addLbl([0.28, yTop, 0], 'Eje L', CSS.rose);
      addLbl([cgPos[0] * 0.5, cgPos[1] + 0.28, 0], lblVal(intentVars.includes('d') ? 'd' : 'x̄', cgPos[0]), CSS.emerald);
      addLbl([cgPos[0] + 0.28, cgPos[1] - 0.18, 0], 'G', CSS.amber);
    } else if (mode === 'tronco_casquete') {
      const t = st.solidType;
      if (t === 'spherical_cap' || t === 'sphere') {
        const R = Math.max(0.6, p.r || 2.4);
        const hc = clamp(p.hCap || 1.1, 0.25, 2 * R - 0.2);
        const yCut = 2 * R - hc;
        const aCut = Math.sqrt(Math.max(0.02, hc * (2 * R - hc)));
        const cutDisc = new THREE.Mesh(
          new THREE.CircleGeometry(aCut, 48).rotateX(-PI / 2),
          new THREE.MeshBasicMaterial({ color: COL.amber, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false })
        );
        cutDisc.position.y = yCut;
        cutDisc.userData.hideOnCleanCapture = true;
        g.add(cutDisc, createGlowingArc(THREE, aCut, PI * 2, yCut, COL.amber, 0.036));
        addSeg([0, yCut, 0], [0, 2 * R, 0], COL.emerald, 0.036);
        addSeg([0, yCut, 0], [aCut, yCut, 0], COL.amber, 0.03);
        addSeg([0, R, 0], [aCut, yCut, 0], COL.cyan, 0.026, true);
        addAng([0, yCut, 0], [1, 0, 0], [0, 1, 0], 90, { radius: Math.min(0.42, hc * 0.45) });
        addLbl([0.34, yCut + hc * 0.5, 0], lblVal('h', hc), CSS.emerald);
        addLbl([aCut * 0.55, yCut - 0.22, 0], lblVal('a', aCut), CSS.amber);
        addLbl([aCut * 0.55, (R + yCut) * 0.5 - 0.15, 0], lblVal('R', R), CSS.cyan);
      } else {
        const h = Math.max(0.8, p.h || 3.5);
        const isConeF = t === 'cone_frustum';
        const r1 = isConeF ? (p.r || 2.2) : (p.a || 3.2) / 2;
        const r2 = isConeF ? (p.r2 || 1.1) : (p.a2 || 1.8) / 2;
        addSeg([0, 0, 0], [0, h, 0], COL.emerald, 0.034, true);
        addSeg([0, 0, 0], [r1, 0, 0], COL.blueEdge, 0.032);
        addSeg([0, h, 0], [r2, h, 0], COL.amber, 0.032);
        addSeg([r1, 0, 0], [r2, h, 0], COL.rose, 0.038);
        addAng([0, 0, 0], [1, 0, 0], [0, 1, 0], 90, { radius: Math.min(0.45, r1 * 0.3) });
        const degG = (Math.atan2(h, Math.max(0.05, r1 - r2)) * 180) / PI;
        addAng([r1, 0, 0], [-1, 0, 0], [r2 - r1, h, 0], degG, {
          symbolicText: angSym(0, 'α'), radius: Math.min(0.48, h * 0.22), color: COL.rose, colorCss: CSS.rose,
        });
                drawVarLabel([-0.34, h * 0.5, 0], 'h', h, CSS.emerald, { cands: ['h', 'H'] });
        drawVarLabel([r1 * 0.55, -0.25, 0], isConeF ? 'R' : 'a₁', isConeF ? r1 : p.a, CSS.blue, { cands: isConeF ? ['R', 'r₁'] : ['a₁', 'B', 'L'] });
        drawVarLabel([r2 * 0.55, h + 0.26, 0], isConeF ? 'r' : 'a₂', isConeF ? r2 : p.a2, CSS.amber, { cands: isConeF ? ['r', 'r₂'] : ['a₂', 'b', 'l'] });
        drawVarLabel([(r1 + r2) * 0.5 + 0.34, h * 0.5, 0], isConeF ? 'g' : 'ap', isConeF ? Math.hypot(h, r1 - r2) : Math.hypot(h, r1 - r2), CSS.rose, { cands: isConeF ? ['g'] : ['ap', 'Ap'] });
      }

    /* ---------- 7. NUEVAS ESCENAS DEMOSTRATIVAS ---------- */
    } else if (mode === 'trig_triangulo') {
      const base = clamp(p.a || 5.0, 2.2, 7.2);
      const sideB = clamp(p.a2 || p.h || 3.4, 1.8, 5.4);
      const deg = clamp(p.angle > 12 && p.angle < 165 ? p.angle : 54, 15, 160);
      const rad = (deg * PI) / 180;
      const A = [-base / 2, 0, 0];
      const B = [base / 2, 0, 0];
      const C = [A[0] + sideB * Math.cos(rad), sideB * Math.sin(rad), 0];
      const H = [C[0], 0, 0];
      const hVal = Math.abs(C[1]);
      const projVal = Math.abs(C[0] - A[0]);
      const sideC = Math.hypot(B[0] - C[0], B[1] - C[1]);
      const a0 = angSym(0, 'θ');
      const vA = intent.pickVar ? intent.pickVar(['a', 'c'], 'a') : 'a';
      const vB = intent.pickVar ? intent.pickVar(['b'], 'b') : 'b';
      const isAreaTrig = Boolean(intent.hasArea || /area|superficie|\\frac\{1\}\{2\}|\/2/.test(`${titleLow} ${String(cfg.tex || '')}`));

      addPoly([A, B, C], isAreaTrig ? COL.emerald : COL.blue, COL.blueEdge, isAreaTrig ? 0.28 : 0.16, 0.036);
      addSeg(C, H, COL.emerald, 0.03, true);
      if (H[0] < A[0] - 0.04) addSeg(H, A, COL.muted, 0.02, true);
      else if (H[0] > B[0] + 0.04) addSeg(B, H, COL.muted, 0.02, true);
      addDot(H, COL.emerald, 0.072);

      const dirX = H[0] <= B[0] ? 1 : -1;
      const radM = clamp(Math.min(base, sideB, hVal) * 0.24, 0.24, 0.54);
      addAng(H, [dirX, 0, 0], [0, 1, 0], 90, { radius: radM * 0.85 });
      addAng(A, [1, 0, 0], [C[0] - A[0], C[1] - A[1], 0], deg, {
        editableKey: 'angle', label: a0, symbolicText: a0, minDeg: 15, maxDeg: 160, radius: radM, normal: [0, 0, 1],
      });

      addLbl([A[0] - 0.28, -0.24, 0.04], 'A', CSS.amber);
      addLbl([B[0] + 0.28, -0.24, 0.04], 'B', CSS.amber);
      addLbl([C[0], C[1] + 0.3, 0.04], 'C', CSS.amber);
      addLbl([H[0], -0.28, 0.04], 'H', CSS.emerald);
      drawVarLabel([(A[0] + B[0]) / 2, -0.34, 0.04], vA, base, CSS.blue);
      drawVarLabel([(A[0] + C[0]) / 2 - 0.42, (A[1] + C[1]) / 2 + 0.16, 0.04], vB, sideB, CSS.blue);
      drawVarLabel([(B[0] + C[0]) / 2 + 0.42, (B[1] + C[1]) / 2 + 0.16, 0.04], 'c', sideC, CSS.blue, { cands: ['c', 'l'] });
      drawVarLabel([H[0] + dirX * 0.72, hVal * 0.52, 0.04], 'h', hVal, CSS.emerald, { symText: `h = ${vB}·sen ${a0}` });
      addQuote(A, H, -0.72, sym ? `${vB}·cos ${a0}` : `p=${fmtExact(projVal)}`, COL.amber, CSS.amber);
      if (isAreaTrig) {
        const cx = (A[0] + B[0] + C[0]) / 3, cy = (A[1] + B[1] + C[1]) / 3;
        addLbl([cx, cy, 0.04], sym ? `S = ½ ${vA}·${vB}·sen ${a0}` : `S=${fmtExact((base * hVal) / 2)}`, CSS.emerald);
      }

    } else if (mode === 'ley_senos_cosenos') {
      const texLow = String(cfg.tex || '').toLowerCase();
      const isSeno =
        /ley de senos|teorema de senos|circunradio|2r/.test(titleLow) ||
        /\\frac\{[a-z]\}\{\\?(sin|sen)/.test(texLow);

      if (isSeno) {
        const R = clamp(p.r || 2.4, 1.5, 3.6);
        const O = [0, R, 0];
        const thA = (-145 * PI) / 180;
        const thB = (-30 * PI) / 180;
        const thC = (clamp(p.angle > 40 && p.angle < 150 ? p.angle : 98, 45, 145) * PI) / 180;
        const ptC = (th) => [O[0] + R * Math.cos(th), O[1] + R * Math.sin(th), 0];
        const A = ptC(thA), B = ptC(thB), C = ptC(thC);

        addCircle2D(O[0], O[1], R, COL.blue, COL.blueEdge, 0.08, 0.028);
        addPoly([A, B, C], COL.amber, COL.amber, 0.14, 0.036);
        addSeg(O, C, COL.emerald, 0.028, true);
        addDot(O, COL.emerald, 0.075);

        const dist2 = (u, v) => Math.hypot(v[0] - u[0], v[1] - u[1]);
        const sA = dist2(B, C), sB = dist2(A, C), sC = dist2(A, B);
        const angAt = (v, p1, p2) => {
          const ux = p1[0] - v[0], uy = p1[1] - v[1], vx = p2[0] - v[0], vy = p2[1] - v[1];
          return (Math.acos(clamp((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1), -1, 1)) * 180) / PI;
        };
        const degA = angAt(A, B, C), degB = angAt(B, C, A), degC = angAt(C, A, B);
        const rM = R * 0.24;
        const al = angSym(0, 'α'), be = angSym(1, 'β'), ga = angSym(2, 'γ');

        addAng(A, [B[0] - A[0], B[1] - A[1], 0], [C[0] - A[0], C[1] - A[1], 0], degA, { symbolicText: al, radius: rM, color: COL.amber, colorCss: CSS.amber });
        addAng(B, [C[0] - B[0], C[1] - B[1], 0], [A[0] - B[0], A[1] - B[1], 0], degB, { symbolicText: be, radius: rM, color: COL.cyan, colorCss: CSS.cyan });
        addAng(C, [A[0] - C[0], A[1] - C[1], 0], [B[0] - C[0], B[1] - C[1], 0], degC, { symbolicText: ga, radius: rM, color: COL.rose, colorCss: CSS.rose });

        addLbl([O[0] - 0.24, O[1] - 0.22, 0.04], 'O', CSS.emerald);
        drawVarLabel([(O[0] + C[0]) / 2 + 0.24, (O[1] + C[1]) / 2, 0.04], 'R', R, CSS.emerald, { cands: ['R', 'r'] });
        drawVarLabel([(B[0] + C[0]) / 2 + 0.36, (B[1] + C[1]) / 2 + 0.14, 0.04], 'a', sA, CSS.amber);
        drawVarLabel([(A[0] + C[0]) / 2 - 0.36, (A[1] + C[1]) / 2 + 0.14, 0.04], 'b', sB, CSS.cyan);
        drawVarLabel([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 0.3, 0.04], 'c', sC, CSS.rose);
        addLbl([0, R * 2 + 0.42, 0.04], sym ? `a/sen ${al} = b/sen ${be} = c/sen ${ga} = 2R` : `2R=${fmtExact(2 * R)}`, CSS.emerald);
      } else {
        const baseC = clamp(p.a || 5.0, 2.2, 7.2);
        const sideB = clamp(p.a2 || p.h || 3.4, 1.8, 5.2);
        const defDeg = /obtus/.test(titleLow) ? 116 : 64;
        const deg = clamp(p.angle > 15 && p.angle < 162 ? p.angle : defDeg, 18, 158);
        const rad = (deg * PI) / 180;
        const A = [-baseC / 2, 0, 0];
        const B = [baseC / 2, 0, 0];
        const C = [A[0] + sideB * Math.cos(rad), sideB * Math.sin(rad), 0];
        const H = [C[0], 0, 0];
        const sideA = Math.hypot(B[0] - C[0], B[1] - C[1]);
        const projM = Math.abs(C[0] - A[0]);
        const a0 = angSym(0, 'θ');

        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.16, 0.036);
        addSeg(B, C, COL.rose, 0.042);
        addSeg(C, H, COL.emerald, 0.028, true);
        if (H[0] < A[0] - 0.04) addSeg(H, A, COL.muted, 0.022, true);
        else if (H[0] > B[0] + 0.04) addSeg(B, H, COL.muted, 0.022, true);
        addDot(H, COL.emerald, 0.072);

        const dirX = H[0] <= B[0] ? 1 : -1;
        const radM = clamp(Math.min(baseC, sideB) * 0.22, 0.24, 0.52);
        addAng(H, [dirX, 0, 0], [0, 1, 0], 90, { radius: radM * 0.82 });
        addAng(A, [1, 0, 0], [C[0] - A[0], C[1] - A[1], 0], deg, {
          editableKey: 'angle', label: a0, symbolicText: a0, minDeg: 18, maxDeg: 158, radius: radM, normal: [0, 0, 1],
        });

        addLbl([A[0] - 0.28, -0.24, 0.04], 'A', CSS.amber);
        addLbl([B[0] + 0.28, -0.24, 0.04], 'B', CSS.amber);
        addLbl([C[0], C[1] + 0.3, 0.04], 'C', CSS.amber);
        addLbl([H[0], -0.28, 0.04], 'H', CSS.emerald);
        drawVarLabel([(B[0] + C[0]) / 2 + 0.42, (B[1] + C[1]) / 2 + 0.16, 0.04], 'a', sideA, CSS.rose);
        drawVarLabel([(A[0] + C[0]) / 2 - 0.42, (A[1] + C[1]) / 2 + 0.16, 0.04], 'b', sideB, CSS.blue);
        drawVarLabel([(A[0] + B[0]) / 2, -0.34, 0.04], 'c', baseC, CSS.blue);
        addQuote(A, H, -0.72, sym ? (intent.pickVar ? intent.pickVar(['m', 'p'], 'm') : 'm') : `m=${fmtExact(projM)}`, COL.amber, CSS.amber);
      }

    } else if (mode === 'ceviana_teoremas') {
      const isBisExt = /bisectriz exterior/.test(titleLow);
      const isIncentro = !isBisExt && /incentro/.test(titleLow);
      const isBaricentro = !isBisExt && !isIncentro && /baricentro/.test(titleLow);
      const isMedHip = !isBisExt && !isIncentro && !isBaricentro && /mediana relativa a la hipotenusa/.test(titleLow);
      const isMenelao = !isBisExt && !isIncentro && !isBaricentro && !isMedHip && /menelao/.test(titleLow);
      const isCeva = !isBisExt && !isIncentro && !isBaricentro && !isMedHip && !isMenelao && /ceva/.test(titleLow);
      const isMediana = !isBisExt && !isIncentro && !isBaricentro && !isMedHip && !isMenelao && !isCeva && /mediana|apolonio/.test(titleLow);
      const isBisectriz = !isBisExt && !isIncentro && !isBaricentro && !isMedHip && !isMenelao && !isCeva && !isMediana && /bisectriz/.test(titleLow);

      if (isBisExt) {
        const A = [-2.4, 0, 0], B = [-0.2, 0, 0], C = [0.6, 2.1, 0];
        const aLen = Math.hypot(C[0] - A[0], C[1] - A[1]);
        const bLen = Math.hypot(C[0] - B[0], C[1] - B[1]);
        const abLen = B[0] - A[0];
        const nLen = (abLen * bLen) / Math.max(0.1, aLen - bLen);
        const mLen = abLen + nLen;
        const D = [B[0] + nLen, 0, 0];
        const uAC = [(C[0] - A[0]) / aLen, (C[1] - A[1]) / aLen, 0];
        const E = [C[0] + uAC[0] * 1.45, C[1] + uAC[1] * 1.45, 0];
        const uCB = [B[0] - C[0], B[1] - C[1], 0];
        const uCD = [D[0] - C[0], D[1] - C[1], 0];
        const halfExt = (Math.acos(clamp((uAC[0] * uCD[0] + uAC[1] * uCD[1]) / Math.hypot(uCD[0], uCD[1]), -1, 1)) * 180) / PI;
        const aBis = angSym(0, 'α');

        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.16, 0.036);
        addSeg(B, D, COL.muted, 0.026, true);
        addSeg(C, E, COL.muted, 0.022, true);
        addSeg(C, D, COL.rose, 0.04);
        addDot(D, COL.rose, 0.085);

        addAng(C, uAC, uCD, halfExt, { symbolicText: aBis, radius: 0.54, color: COL.amber, colorCss: CSS.amber });
        addAng(C, uCD, uCB, halfExt, { symbolicText: aBis, radius: 0.64, color: COL.cyan, colorCss: CSS.cyan });

        addLbl([A[0] - 0.26, -0.22, 0.04], 'A', CSS.amber);
        addLbl([B[0], -0.26, 0.04], 'B', CSS.amber);
        addLbl([C[0] - 0.16, C[1] + 0.34, 0.04], 'C', CSS.amber);
        addLbl([D[0] + 0.26, -0.22, 0.04], 'D', CSS.rose);
        drawVarLabel([(A[0] + C[0]) / 2 - 0.38, (A[1] + C[1]) / 2 + 0.14, 0.04], 'a', aLen, CSS.blue);
        drawVarLabel([(B[0] + C[0]) / 2 - 0.34, (B[1] + C[1]) / 2, 0.04], 'b', bLen, CSS.blue);
        addQuote(B, D, -0.54, lblVal('n', nLen), COL.cyan, CSS.cyan);
        addQuote(A, D, -1.12, lblVal('m', mLen), COL.amber, CSS.amber);
      } else if (isIncentro) {
        const A = [-2.6, 0, 0], C = [2.6, 0, 0], B = [-0.4, 3.5, 0];
        const cLen = Math.hypot(B[0] - A[0], B[1] - A[1]);
        const aLen = Math.hypot(C[0] - B[0], C[1] - B[1]);
        const bLen = C[0] - A[0];
        const per = aLen + bLen + cLen;
        const I = [(aLen * A[0] + bLen * B[0] + cLen * C[0]) / per, (aLen * A[1] + bLen * B[1] + cLen * C[1]) / per, 0];
        const tD = cLen / (cLen + aLen);
        const D = [A[0] + (C[0] - A[0]) * tD, 0, 0];
        const biLen = Math.hypot(I[0] - B[0], I[1] - B[1]);
        const idLen = Math.hypot(D[0] - I[0], D[1] - I[1]);

        addPoly([A, C, B], COL.blue, COL.blueEdge, 0.15, 0.036);
        addSeg(A, I, COL.muted, 0.02, true);
        addSeg(C, I, COL.muted, 0.02, true);
        addSeg(B, I, COL.rose, 0.042);
        addSeg(I, D, COL.emerald, 0.042);
        addDot(I, COL.rose, 0.09);
        addDot(D, COL.emerald, 0.075);

        const uBA = [A[0] - B[0], A[1] - B[1], 0], uBD = [D[0] - B[0], D[1] - B[1], 0], uBC = [C[0] - B[0], C[1] - B[1], 0];
        const halfB = (Math.acos(clamp((uBA[0] * uBD[0] + uBA[1] * uBD[1]) / (Math.hypot(uBA[0], uBA[1]) * Math.hypot(uBD[0], uBD[1])), -1, 1)) * 180) / PI;
        const aBis = angSym(0, 'α');
        addAng(B, uBA, uBD, halfB, { symbolicText: aBis, radius: 0.54, color: COL.amber, colorCss: CSS.amber });
        addAng(B, uBD, uBC, halfB, { symbolicText: aBis, radius: 0.64, color: COL.cyan, colorCss: CSS.cyan });

        addLbl([A[0] - 0.26, -0.22, 0.04], 'A', CSS.amber);
        addLbl([C[0] + 0.26, -0.22, 0.04], 'C', CSS.amber);
        addLbl([B[0], B[1] + 0.3, 0.04], 'B', CSS.amber);
        addLbl([D[0], -0.28, 0.04], 'D', CSS.emerald);
        addLbl([I[0] - 0.28, I[1] + 0.12, 0.04], 'I', CSS.rose);
        drawVarLabel([(B[0] + C[0]) / 2 + 0.38, (B[1] + C[1]) / 2 + 0.14, 0.04], 'a', aLen, CSS.blue);
        drawVarLabel([(A[0] + C[0]) / 2, -0.34, 0.04], 'b', bLen, CSS.blue);
        drawVarLabel([(A[0] + B[0]) / 2 - 0.38, (A[1] + B[1]) / 2 + 0.14, 0.04], 'c', cLen, CSS.blue);
        drawVarLabel([(B[0] + I[0]) / 2 + 0.36, (B[1] + I[1]) / 2, 0.04], 'BI', biLen, CSS.rose);
        drawVarLabel([(I[0] + D[0]) / 2 + 0.36, (I[1] + D[1]) / 2, 0.04], 'ID', idLen, CSS.emerald);
      } else if (isBaricentro) {
        const A = [-2.7, 0, 0], C = [2.7, 0, 0], B = [-0.5, 3.5, 0];
        const M = [(A[0] + C[0]) / 2, 0, 0];
        const N = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2, 0];
        const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, 0];
        const gmLen = Math.hypot(M[0] - G[0], M[1] - G[1]);

        addPoly([A, C, B], COL.blue, COL.blueEdge, 0.15, 0.036);
        addSeg(A, N, COL.muted, 0.02, true);
        addSeg(B, G, COL.rose, 0.042);
        addSeg(G, M, COL.amber, 0.042);
        addDot(G, COL.rose, 0.095);
        addDot(M, COL.emerald, 0.08);
        addDot(N, COL.muted, 0.065);
        drawEqualTick(A, M, 1, COL.emerald, 0.22);
        drawEqualTick(M, C, 1, COL.emerald, 0.22);

        addLbl([A[0] - 0.26, -0.22, 0.04], 'A', CSS.blue);
        addLbl([C[0] + 0.26, -0.22, 0.04], 'C', CSS.blue);
        addLbl([B[0], B[1] + 0.3, 0.04], 'B', CSS.blue);
        addLbl([M[0], -0.3, 0.04], 'M', CSS.emerald);
        addLbl([G[0] - 0.3, G[1] + 0.12, 0.04], 'G', CSS.rose);
        drawVarLabel([(B[0] + G[0]) / 2 + 0.52, (B[1] + G[1]) / 2, 0.04], 'BG = 2k', 2 * gmLen, CSS.rose, { numPrefix: 'BG' });
        drawVarLabel([(G[0] + M[0]) / 2 + 0.46, (G[1] + M[1]) / 2, 0.04], 'GM = k', gmLen, CSS.amber, { numPrefix: 'GM' });
      } else if (isMedHip) {
        const R = clamp((p.a || 5.4) * 0.5, 2.0, 3.4);
        const A = [-R, 0, 0], C = [R, 0, 0], M = [0, 0, 0];
        const angB = (118 * PI) / 180;
        const B = [R * Math.cos(angB), R * Math.sin(angB), 0];

        addPoly([A, C, B], COL.blue, COL.blueEdge, 0.16, 0.036);
        addSeg(B, M, COL.rose, 0.042);
        addDot(M, COL.rose, 0.085);
        drawEqualTick(A, M, 1, COL.emerald, 0.22);
        drawEqualTick(M, C, 1, COL.emerald, 0.22);
        drawEqualTick(B, M, 1, COL.emerald, 0.22);
        addAng(B, [A[0] - B[0], A[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], 90, { radius: 0.44 });

        addLbl([A[0] - 0.26, -0.22, 0.04], 'A', CSS.blue);
        addLbl([C[0] + 0.26, -0.22, 0.04], 'C', CSS.blue);
        addLbl([B[0] - 0.1, B[1] + 0.32, 0.04], 'B', CSS.blue);
        addLbl([M[0], -0.32, 0.04], 'M', CSS.rose);
        drawVarLabel([(B[0] + M[0]) / 2 + 0.44, (B[1] + M[1]) / 2 + 0.12, 0.04], 'BM', R, CSS.rose);
        addLbl([0, B[1] + 0.62, 0.04], sym ? 'AM = MC = BM = AC/2' : `AM = MC = BM = ${fmtExact(R)}`, CSS.emerald);
      } else if (isMenelao) {

        const A = [-2.4, 0, 0], B = [1.5, 0, 0], C = [-0.6, 3.3, 0];
        const P = [A[0] + (C[0] - A[0]) * 0.62, A[1] + (C[1] - A[1]) * 0.62, 0];
        const Q = [B[0] + (C[0] - B[0]) * 0.28, B[1] + (C[1] - B[1]) * 0.28, 0];
        const tR = -P[1] / (Q[1] - P[1]);
        const R = [P[0] + (Q[0] - P[0]) * tR, 0, 0];

        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.15, 0.035);
        addSeg(B, R, COL.muted, 0.026, true);
        const dx = R[0] - P[0], dy = R[1] - P[1];
        const L = Math.hypot(dx, dy) || 1;
        addSeg([P[0] - (dx / L) * 0.55, P[1] - (dy / L) * 0.55, 0], [R[0] + (dx / L) * 0.45, R[1] + (dy / L) * 0.45, 0], COL.rose, 0.038);
        [P, Q, R].forEach((pt) => addDot(pt, COL.rose, 0.08));

        addLbl([A[0] - 0.26, -0.24, 0.04], 'A', CSS.amber);
        addLbl([B[0], -0.28, 0.04], 'B', CSS.amber);
        addLbl([C[0], C[1] + 0.28, 0.04], 'C', CSS.amber);
        addLbl([P[0] - 0.3, P[1] + 0.18, 0.04], 'P', CSS.rose);
        addLbl([Q[0] + 0.3, Q[1] + 0.14, 0.04], 'Q', CSS.rose);
        addLbl([R[0] + 0.24, -0.26, 0.04], 'R', CSS.rose);

        const segL = (u, v) => Math.hypot(v[0] - u[0], v[1] - u[1]);
        drawVarLabel([(A[0] + P[0]) / 2 - 0.34, (A[1] + P[1]) / 2, 0.04], 'a', segL(A, P), CSS.blue, { cands: ['a', 'AP'] });
        drawVarLabel([(P[0] + C[0]) / 2 - 0.34, (P[1] + C[1]) / 2 + 0.1, 0.04], 'b', segL(P, C), CSS.cyan, { cands: ['b', 'PC'] });
        drawVarLabel([(C[0] + Q[0]) / 2 + 0.34, (C[1] + Q[1]) / 2 + 0.1, 0.04], 'c', segL(C, Q), CSS.blue, { cands: ['c', 'CQ'] });
        drawVarLabel([(Q[0] + B[0]) / 2 + 0.34, (Q[1] + B[1]) / 2, 0.04], 'd', segL(Q, B), CSS.cyan, { cands: ['d', 'QB'] });
        drawVarLabel([(B[0] + R[0]) / 2, 0.24, 0.04], 'e', segL(B, R), CSS.rose, { cands: ['e', 'BR', 'm'] });
        addQuote(A, R, -0.68, sym ? (intent.pickVar ? intent.pickVar(['f', 'AR', 'n'], 'f') : 'f') : `AR=${fmtExact(segL(A, R))}`, COL.emerald, CSS.emerald);
      } else if (isCeva) {
        const A = [-2.6, 0, 0], B = [2.6, 0, 0], C = [-0.25, 3.4, 0];
        const wA = 0.34, wB = 0.28, wC = 0.38;
        const O = [wA * A[0] + wB * B[0] + wC * C[0], wA * A[1] + wB * B[1] + wC * C[1], 0];
        const D = [(wB * B[0] + wC * C[0]) / (wB + wC), (wB * B[1] + wC * C[1]) / (wB + wC), 0];
        const E = [(wA * A[0] + wC * C[0]) / (wA + wC), (wA * A[1] + wC * C[1]) / (wA + wC), 0];
        const F = [(wA * A[0] + wB * B[0]) / (wA + wB), 0, 0];

        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.14, 0.036);
        addSeg(A, D, COL.amber, 0.03);
        addSeg(B, E, COL.cyan, 0.03);
        addSeg(C, F, COL.emerald, 0.03);
        [D, E, F].forEach((pt) => addDot(pt, COL.emerald, 0.072));
        addDot(O, COL.rose, 0.09);

        addLbl([A[0] - 0.26, -0.24, 0.04], 'A', CSS.amber);
        addLbl([B[0] + 0.26, -0.24, 0.04], 'B', CSS.amber);
        addLbl([C[0], C[1] + 0.28, 0.04], 'C', CSS.amber);
        addLbl([D[0] + 0.28, D[1] + 0.14, 0.04], 'D', CSS.emerald);
        addLbl([E[0] - 0.28, E[1] + 0.14, 0.04], 'E', CSS.emerald);
        addLbl([F[0], -0.28, 0.04], 'F', CSS.emerald);
        addLbl([O[0] + 0.22, O[1] + 0.2, 0.04], 'O', CSS.rose);

        const segL = (u, v) => Math.hypot(v[0] - u[0], v[1] - u[1]);
        drawVarLabel([(A[0] + F[0]) / 2, -0.32, 0.04], 'a', segL(A, F), CSS.blue, { cands: ['a', 'AF', 'm'] });
        drawVarLabel([(F[0] + B[0]) / 2, -0.32, 0.04], 'b', segL(F, B), CSS.cyan, { cands: ['b', 'FB', 'n'] });
        drawVarLabel([(B[0] + D[0]) / 2 + 0.34, (B[1] + D[1]) / 2, 0.04], 'c', segL(B, D), CSS.blue, { cands: ['c', 'BD'] });
        drawVarLabel([(D[0] + C[0]) / 2 + 0.34, (D[1] + C[1]) / 2 + 0.08, 0.04], 'd', segL(D, C), CSS.cyan, { cands: ['d', 'DC'] });
        drawVarLabel([(C[0] + E[0]) / 2 - 0.34, (C[1] + E[1]) / 2 + 0.08, 0.04], 'e', segL(C, E), CSS.blue, { cands: ['e', 'CE'] });
        drawVarLabel([(E[0] + A[0]) / 2 - 0.34, (E[1] + A[1]) / 2, 0.04], 'f', segL(E, A), CSS.cyan, { cands: ['f', 'EA'] });
      } else {
        const A = [-2.7, 0, 0], B = [2.7, 0, 0], C = [-0.5, 3.3, 0];
        const sCA = Math.hypot(A[0] - C[0], A[1] - C[1]);
        const sCB = Math.hypot(B[0] - C[0], B[1] - C[1]);
        const t = isMediana ? 0.5 : isBisectriz ? sCA / (sCA + sCB) : 0.38;
        const D = [A[0] + (B[0] - A[0]) * t, 0, 0];
        const cevLen = Math.hypot(D[0] - C[0], D[1] - C[1]);
        const mLen = D[0] - A[0], nLen = B[0] - D[0];

        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.16, 0.036);
        addSeg(C, D, COL.rose, 0.038);
        addDot(D, COL.rose, 0.08);

        if (isMediana) {
          drawEqualTick(A, D, 1, COL.emerald, 0.22);
          drawEqualTick(D, B, 1, COL.emerald, 0.22);
        } else if (isBisectriz) {
          const uA = [A[0] - C[0], A[1] - C[1], 0], uD = [D[0] - C[0], D[1] - C[1], 0], uB = [B[0] - C[0], B[1] - C[1], 0];
          const halfDeg = (Math.acos(clamp((uA[0] * uD[0] + uA[1] * uD[1]) / (Math.hypot(uA[0], uA[1]) * Math.hypot(uD[0], uD[1])), -1, 1)) * 180) / PI;
          const aBis = angSym(0, 'α');
          addAng(C, uA, uD, halfDeg, { symbolicText: aBis, radius: 0.56, color: COL.amber, colorCss: CSS.amber });
          addAng(C, uD, uB, halfDeg, { symbolicText: aBis, radius: 0.66, color: COL.cyan, colorCss: CSS.cyan });
        }

        addLbl([A[0] - 0.26, -0.24, 0.04], 'A', CSS.amber);
        addLbl([B[0] + 0.26, -0.24, 0.04], 'B', CSS.amber);
        addLbl([C[0], C[1] + 0.28, 0.04], 'C', CSS.amber);
        addLbl([D[0], -0.28, 0.04], isMediana ? 'M' : 'D', CSS.rose);
        drawVarLabel([(A[0] + C[0]) / 2 - 0.38, (A[1] + C[1]) / 2 + 0.14, 0.04], 'a', sCA, CSS.blue, { cands: ['a', 'b'] });
        drawVarLabel([(B[0] + C[0]) / 2 + 0.38, (B[1] + C[1]) / 2 + 0.14, 0.04], 'b', sCB, CSS.blue, { cands: ['b', 'a'] });
        drawVarLabel([(C[0] + D[0]) / 2 + 0.32, (C[1] + D[1]) / 2 + 0.08, 0.04], isMediana ? 'm_c' : 'x', cevLen, CSS.rose, { cands: isMediana ? ['m_c', 'm', 'x'] : ['x', 'd', 'b_c'] });
        addQuote(A, D, -0.52, sym ? (isMediana ? 'c/2' : 'm') : `m=${fmtExact(mLen)}`, COL.amber, CSS.amber);
        addQuote(D, B, -0.52, sym ? (isMediana ? 'c/2' : 'n') : `n=${fmtExact(nLen)}`, COL.cyan, CSS.cyan);
        addQuote(A, B, -1.04, sym ? 'c' : `c=${fmtExact(mLen + nLen)}`, COL.muted, CSS.blue);
      }

    } else if (mode === 'relacion_areas') {
      const useA = /\ba_\{?1\}?|\ba_\{?2\}?/.test(String(cfg.tex || '').toLowerCase());
      const lbl1 = useA ? 'A₁' : 'S₁';
      const lbl2 = useA ? 'A₂' : 'S₂';
      const isTrap = /trapecio|diagonal|cuadrilatero/.test(titleLow);

      if (isTrap) {
        const B = clamp(p.a || 5.4, 3.0, 7.2);
        const b = clamp(p.a2 || 2.8, 1.6, B - 0.6);
        const hT = clamp(p.h || 2.8, 1.8, 4.4);
        const A = [-B / 2, 0, 0], Bv = [B / 2, 0, 0], C = [b / 2, hT, 0], D = [-b / 2, hT, 0];
        const O = [0, (hT * B) / (B + b), 0];

        addPoly([D, C, O], COL.cyan, COL.blueEdge, 0.34, 0.022);
        addPoly([A, Bv, O], COL.amber, COL.blueEdge, 0.34, 0.022);
        addPoly([A, D, O], COL.emerald, COL.blueEdge, 0.16, 0.02);
        addPoly([Bv, C, O], COL.emerald, COL.blueEdge, 0.16, 0.02);
        addSeg(A, Bv, COL.blueEdge, 0.036);
        addSeg(D, C, COL.blueEdge, 0.036);
        addSeg(A, D, COL.blueEdge, 0.034);
        addSeg(Bv, C, COL.blueEdge, 0.034);
        addSeg(A, C, COL.rose, 0.03);
        addSeg(Bv, D, COL.rose, 0.03);
        drawParallelMark(D, C, 1, COL.emerald, 0.15, 0.5);
        drawParallelMark(A, Bv, 1, COL.emerald, 0.15, 0.5);
        addDot(O, COL.rose, 0.08);

        const sTop = (b * (hT - O[1])) / 2;
        const sBot = (B * O[1]) / 2;
        drawVarLabel([0, (hT * 2 + O[1]) / 3, 0.04], lbl1, sTop, CSS.cyan);
        drawVarLabel([0, O[1] / 3, 0.04], lbl2, sBot, CSS.amber);
        addLbl([-(B + b) / 6, hT * 0.48, 0.04], useA ? 'A' : 'S', CSS.emerald);
        addLbl([(B + b) / 6, hT * 0.48, 0.04], useA ? 'A' : 'S', CSS.emerald);
        drawVarLabel([0, hT + 0.32, 0.04], 'b', b, CSS.blue);
        drawVarLabel([0, -0.34, 0.04], 'B', B, CSS.blue);
      } else {
        const base = clamp(p.a || 5.4, 2.8, 7.4);
        const hT = clamp(p.h || 3.3, 2.0, 4.8);
        const isEq = /mediana|igual|mitad/.test(titleLow);
        const t = isEq ? 0.5 : 0.37;
        const A = [-base / 2, 0, 0], B = [base / 2, 0, 0], C = [-base * 0.08, hT, 0];
        const D = [A[0] + base * t, 0, 0];
        const mLen = base * t, nLen = base * (1 - t);

        addPoly([A, D, C], COL.blue, COL.blueEdge, 0.32, 0.034);
        addPoly([D, B, C], COL.amber, COL.amber, 0.32, 0.034);
        addSeg(C, D, COL.rose, 0.04);
        addDot(D, COL.rose, 0.08);
        if (isEq) {
          drawEqualTick(A, D, 1, COL.emerald, 0.2);
          drawEqualTick(D, B, 1, COL.emerald, 0.2);
        }

        const c1 = [(A[0] + D[0] + C[0]) / 3, (A[1] + D[1] + C[1]) / 3, 0.04];
        const c2 = [(D[0] + B[0] + C[0]) / 3, (D[1] + B[1] + C[1]) / 3, 0.04];
        drawVarLabel(c1, lbl1, (mLen * hT) / 2, CSS.blue);
        drawVarLabel(c2, lbl2, (nLen * hT) / 2, CSS.amber);
        addQuote(A, D, -0.56, sym ? (intent.pickVar ? intent.pickVar(['m', 'a'], 'm') : 'm') : `m=${fmtExact(mLen)}`, COL.blueEdge, CSS.blue);
        addQuote(D, B, -0.56, sym ? (intent.pickVar ? intent.pickVar(['n', 'b'], 'n') : 'n') : `n=${fmtExact(nLen)}`, COL.amber, CSS.amber);
        addLbl([A[0] - 0.26, -0.22, 0.04], 'A', CSS.blue);
        addLbl([B[0] + 0.26, -0.22, 0.04], 'B', CSS.amber);
        addLbl([C[0], C[1] + 0.28, 0.04], 'C', CSS.rose);
        addLbl([D[0], -0.26, 0.04], 'D', CSS.rose);
      }

    } else if (mode === 'tres_perpendiculares') {
      const planePts = [[-3.1, 0, -2.3], [3.1, 0, -2.3], [3.1, 0, 2.3], [-3.1, 0, 2.3]];
      const pMesh = new THREE.Mesh(
        buildIndexedGeometry(THREE, planePts, [[0, 1, 2], [0, 2, 3]]),
        new THREE.MeshPhysicalMaterial({ color: COL.blue, transparent: true, opacity: 0.22, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false })
      );
      pMesh.renderOrder = 1;
      pMesh.userData.hideOnCleanCapture = true;
      g.add(pMesh);
      for (let i = 0; i < 4; i++) addSeg(planePts[i], planePts[(i + 1) % 4], COL.blueEdge, 0.022);

      const H = [-1.2, 0, 0.25];
      const A = [-1.2, 3.0, 0.25];
      const M = [1.25, 0, 0.25];
      const L2a = [1.25, 0, -2.0], L2b = [1.25, 0, 2.0];

      // 1ra perpendicular: L₁ ⊥ Plano P en H
      addSeg(H, [-1.2, 3.45, 0.25], COL.amber, 0.042);
      addSeg(H, [-1.2, -0.65, 0.25], COL.amber, 0.022, true);
      // Recta L₂ contenida en P
      addSeg(L2a, L2b, COL.cyan, 0.04);
      // 2da perpendicular: HM ⊥ L₂ en el plano P
      addSeg(H, M, COL.emerald, 0.036);
      // 3ra perpendicular: oblicua AM ⊥ L₂
      addSeg(A, M, COL.rose, 0.042);
      [A, H, M].forEach((pt, idx) => addDot(pt, [COL.amber, COL.emerald, COL.rose][idx], 0.088));

      // Los 3 cuadraditos de 90°
      addAng(H, [1, 0, 0], [0, 1, 0], 90, { radius: 0.44, color: COL.amber, colorCss: CSS.amber });
      addAng(M, [-1, 0, 0], [0, 0, 1], 90, { radius: 0.44, color: COL.emerald, colorCss: CSS.emerald });
      addAng(M, [A[0] - M[0], A[1] - M[1], 0], [0, 0, 1], 90, { radius: 0.5, color: COL.rose, colorCss: CSS.rose });

      addLbl([-2.5, 0.12, 1.95], 'Plano P', CSS.blue);
      addLbl([-1.2, 3.7, 0.25], 'L₁ ⊥ P', CSS.amber);
      addLbl([1.55, 0.14, -1.85], 'L₂', CSS.cyan);
      addLbl([A[0] - 0.34, A[1], A[2]], 'A', CSS.amber);
      addLbl([H[0] - 0.32, 0.14, H[2] + 0.3], 'H', CSS.emerald);
      addLbl([M[0] + 0.32, 0.14, M[2] + 0.34], 'M', CSS.rose);
      addLbl([(A[0] + M[0]) / 2 + 0.25, A[1] * 0.56, 0.25], 'AM ⊥ L₂', CSS.rose);

    } else if (mode === 'poliedro_euler') {
      const s = clamp(p.a || 2.6, 1.8, 3.8);
      const half = s / 2;
      const boxGeo = new THREE.BoxGeometry(s, s, s);
      boxGeo.translate(0, half, 0);
      const bodyMesh = new THREE.Mesh(
        boxGeo,
        new THREE.MeshPhysicalMaterial({ color: COL.blue, transparent: true, opacity: 0.16, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false })
      );
      bodyMesh.userData.hideOnCleanCapture = true;
      const bodyEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(boxGeo, 15),
        new THREE.LineBasicMaterial({ color: COL.blueEdge, transparent: true, opacity: 0.88 })
      );
      bodyEdges.userData.isEdgeLine = true;
      g.add(bodyMesh, bodyEdges);

      // Resaltar 1 Cara (C) — cara superior
      const facePts = [[-half, s + 0.015, -half], [half, s + 0.015, -half], [half, s + 0.015, half], [-half, s + 0.015, half]];
      const faceMesh = new THREE.Mesh(
        buildIndexedGeometry(THREE, facePts, [[0, 1, 2], [0, 2, 3]]),
        new THREE.MeshPhysicalMaterial({ color: COL.amber, transparent: true, opacity: 0.44, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false })
      );
      faceMesh.renderOrder = 6;
      faceMesh.userData.hideOnCleanCapture = true;
      g.add(faceMesh);

      // Resaltar 1 Arista (A) — arista frontal derecha
      addSeg([half, 0, half], [half, s, half], COL.emerald, 0.068);
      // Resaltar 1 Vértice (V) — vértice frontal superior izquierdo
      addDot([-half, s, half], COL.rose, 0.145);

            addLbl([0, s + 0.34, 0], sym ? 'Cara (C)' : 'C = 6 caras', CSS.amber);
      addLbl([half + 0.56, half, half + 0.25], sym ? 'Arista (A)' : 'A = 12 aristas', CSS.emerald);
      addLbl([-half - 0.52, s + 0.24, half + 0.25], sym ? 'Vértice (V)' : 'V = 8 vértices', CSS.rose);
      addLbl([0, -0.38, half + 0.4], sym ? 'C + V = A + 2' : '6 + 8 = 12 + 2', CSS.blue);

    /* ---------- 8. ESCENAS COMPLEMENTARIAS (PLANAS Y 3D) ---------- */
    } else if (mode === 'ang_bisectriz') {
      const r = clamp(p.r || 3.4, 2.0, 5.0);
      const deg = clamp(p.angle > 10 && p.angle < 340 ? p.angle : 68, 12, 330);
      const rad = (deg * PI) / 180;
      const halfDeg = deg / 2;
      const halfRad = rad / 2;
      const O = [-r * 0.14, 0.3, 0];
      const A = [O[0] + r, O[1], 0];
      const B = [O[0] + r * Math.cos(rad), O[1] + r * Math.sin(rad), 0];
      const M = [O[0] + r * 1.08 * Math.cos(halfRad), O[1] + r * 1.08 * Math.sin(halfRad), 0];
      const baseSym = angSym(0, 'θ');
      const halfSym = `${baseSym}/2`;

      addSeg(O, A, COL.blueEdge, 0.036);
      addSeg(O, B, COL.blueEdge, 0.036);
      addSeg(O, M, COL.rose, 0.034, true);
      addDot(O, COL.amber, 0.085);
      addDot(A, COL.blueEdge, 0.072);
      addDot(B, COL.blueEdge, 0.072);
      addDot(M, COL.rose, 0.078);

      const rArc1 = r * 0.34;
      const rArc2 = r * 0.44;
      addAng(O, [1, 0, 0], [Math.cos(halfRad), Math.sin(halfRad), 0], halfDeg, {
        editableKey: 'semi_angle',
        label: halfSym,
        symbolicText: halfSym,
        minDeg: 6,
        maxDeg: 165,
        radius: rArc1,
        color: COL.amber,
        colorCss: CSS.amber,
        normal: [0, 0, 1],
      });
      addAng(O, [Math.cos(halfRad), Math.sin(halfRad), 0], [Math.cos(rad), Math.sin(rad), 0], halfDeg, {
        editableKey: 'semi_angle',
        label: halfSym,
        symbolicText: halfSym,
        minDeg: 6,
        maxDeg: 165,
        radius: rArc2,
        color: COL.cyan,
        colorCss: CSS.cyan,
        normal: [0, 0, 1],
      });

      // Marcas de igualdad perpendiculares sobre ambos arcos
      const addArcTick = (arcR, angMid, col) => {
        const cx = O[0] + arcR * Math.cos(angMid);
        const cy = O[1] + arcR * Math.sin(angMid);
        const tx = -Math.sin(angMid) * 0.06;
        const ty = Math.cos(angMid) * 0.06;
        drawEqualTick([cx - tx, cy - ty, 0], [cx + tx, cy + ty, 0], 1, col, 0.2);
      };
      addArcTick(rArc1, halfRad * 0.5, COL.emerald);
      addArcTick(rArc2, halfRad * 1.5, COL.emerald);

      addLbl([O[0] - 0.3, O[1] - 0.26, 0.04], 'O', CSS.amber);
      addLbl([A[0] + 0.26, A[1] - 0.18, 0.04], 'A', CSS.blue);
      addLbl([B[0] + Math.cos(rad) * 0.28, B[1] + Math.sin(rad) * 0.28, 0.04], 'B', CSS.blue);
      addLbl([M[0] + Math.cos(halfRad) * 0.34, M[1] + Math.sin(halfRad) * 0.34, 0.04], 'M (Bisectriz)', CSS.rose);
      drawVarLabel(
        [O[0] + r * 0.55, O[1] + Math.max(r * 0.92, Math.sin(rad) * r + 0.38), 0.04],
        `∠AOB = ${baseSym}`,
        deg,
        CSS.emerald,
        { numPrefix: '∠AOB', unit: '°' }
      );

    } else if (mode === 'tri_propiedades') {
      const ang2D = (v, p1, p2) => {
        const ux = p1[0] - v[0], uy = p1[1] - v[1];
        const vx = p2[0] - v[0], vy = p2[1] - v[1];
        return (Math.acos(clamp((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1), -1, 1)) * 180) / PI;
      };
      const a1 = angSym(0, 'α');
      const a2 = angSym(1, 'β');
      const a3 = angSym(2, 'θ');
      const a4 = angSym(3, 'ω');

      if (/bumeran|boomerang|concavo|punta de flecha/.test(titleLow)) {
        const A = [-2.5, 0, 0], C = [2.5, 0, 0], B = [0, 3.6, 0], D = [0, 1.35, 0];
        // Orden [D, A, B, C] asegura triangulación cóncava válida desde D
        addPoly([D, A, B, C], COL.blue, COL.blueEdge, 0.2, 0.036);
        const degA = ang2D(A, D, B);
        const degB = ang2D(B, A, C);
        const degC = ang2D(C, B, D);
        const degX = degA + degB + degC;

        addAng(A, [D[0] - A[0], D[1] - A[1], 0], [B[0] - A[0], B[1] - A[1], 0], degA, {
          symbolicText: a1, radius: 0.65, color: COL.amber, colorCss: CSS.amber,
        });
        addAng(B, [A[0] - B[0], A[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], degB, {
          symbolicText: a2, radius: 0.56, color: COL.cyan, colorCss: CSS.cyan,
        });
        addAng(C, [B[0] - C[0], B[1] - C[1], 0], [D[0] - C[0], D[1] - C[1], 0], degC, {
          symbolicText: a3, radius: 0.65, color: COL.emerald, colorCss: CSS.emerald,
        });
        addAng(D, [A[0] - D[0], A[1] - D[1], 0], [C[0] - D[0], C[1] - D[1], 0], degX, {
          symbolicText: 'x', radius: 0.56, color: COL.rose, colorCss: CSS.rose,
        });

        addLbl([A[0] - 0.3, A[1] - 0.22, 0.04], 'A', CSS.blue);
        addLbl([B[0], B[1] + 0.3, 0.04], 'B', CSS.blue);
        addLbl([C[0] + 0.3, C[1] - 0.22, 0.04], 'C', CSS.blue);
        addLbl([D[0], D[1] + 0.32, 0.04], 'D', CSS.rose);
        drawVarLabel([0, -0.52, 0.04], `x = ${a1} + ${a2} + ${a3}`, degX, CSS.rose, { numPrefix: 'x', unit: '°' });

      } else if (/mariposa|corbatin/.test(titleLow)) {
        const O = [0, 1.65, 0];
        const u1 = [1, -0.52], u2 = [1, 0.58];
        const A = [O[0] - 2.6 * u1[0], O[1] - 2.6 * u1[1], 0];
        const D = [O[0] + 2.2 * u1[0], O[1] + 2.2 * u1[1], 0];
        const B = [O[0] - 2.3 * u2[0], O[1] - 2.3 * u2[1], 0];
        const C = [O[0] + 2.5 * u2[0], O[1] + 2.5 * u2[1], 0];

        addPoly([A, B, O], COL.blue, COL.blueEdge, 0.2, 0.036);
        addPoly([C, D, O], COL.amber, COL.amber, 0.2, 0.036);
        addDot(O, COL.rose, 0.085);

        const degA = ang2D(A, B, O), degB = ang2D(B, O, A);
        const degC = ang2D(C, O, D), degD = ang2D(D, C, O);
        const degO = ang2D(O, A, B);

        addAng(A, [B[0] - A[0], B[1] - A[1], 0], [O[0] - A[0], O[1] - A[1], 0], degA, {
          symbolicText: a1, radius: 0.52, color: COL.amber, colorCss: CSS.amber,
        });
        addAng(B, [O[0] - B[0], O[1] - B[1], 0], [A[0] - B[0], A[1] - B[1], 0], degB, {
          symbolicText: a2, radius: 0.52, color: COL.cyan, colorCss: CSS.cyan,
        });
        addAng(C, [O[0] - C[0], O[1] - C[1], 0], [D[0] - C[0], D[1] - C[1], 0], degC, {
          symbolicText: a3, radius: 0.52, color: COL.rose, colorCss: CSS.rose,
        });
        addAng(D, [C[0] - D[0], C[1] - D[1], 0], [O[0] - D[0], O[1] - D[1], 0], degD, {
          symbolicText: a4, radius: 0.52, color: COL.violet, colorCss: CSS.violet,
        });
        addAng(O, [A[0] - O[0], A[1] - O[1], 0], [B[0] - O[0], B[1] - O[1], 0], degO, {
          symbolicText: 'φ', radius: 0.36, color: COL.emerald, colorCss: CSS.emerald,
        });
        addAng(O, [C[0] - O[0], C[1] - O[1], 0], [D[0] - O[0], D[1] - O[1], 0], degO, {
          symbolicText: 'φ', radius: 0.36, color: COL.emerald, colorCss: CSS.emerald,
        });

        addLbl([A[0] - 0.3, A[1] + 0.16, 0.04], 'A', CSS.blue);
        addLbl([B[0] - 0.3, B[1] - 0.16, 0.04], 'B', CSS.blue);
        addLbl([C[0] + 0.3, C[1] + 0.16, 0.04], 'C', CSS.amber);
        addLbl([D[0] + 0.3, D[1] - 0.16, 0.04], 'D', CSS.amber);
        addLbl([O[0], O[1] + 0.36, 0.04], 'O', CSS.rose);
        drawVarLabel([0, 3.6, 0.04], `${a1} + ${a2} = ${a3} + ${a4}`, degA + degB, CSS.emerald, {
          numPrefix: `${a1}+${a2}=${a3}+${a4}`,
          unit: '°',
        });

      } else if (/pescadito/.test(titleLow)) {
        const A = [-1.85, 1.85, 0], B = [0.1, 3.45, 0], C = [2.0, 1.7, 0], D = [-0.15, 0.25, 0];
        const Aext = [A[0] + (A[0] - B[0]) * 0.52, A[1] + (A[1] - B[1]) * 0.52, 0];
        const Cext = [C[0] + (C[0] - B[0]) * 0.52, C[1] + (C[1] - B[1]) * 0.52, 0];

        addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.18, 0.036);
        addSeg(A, Aext, COL.rose, 0.03, true);
        addSeg(C, Cext, COL.rose, 0.03, true);

        const degB = ang2D(B, A, C);
        const degD = ang2D(D, C, A);
        const degX = ang2D(A, Aext, D);
        const degY = ang2D(C, Cext, D);

        addAng(B, [A[0] - B[0], A[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], degB, {
          symbolicText: a1, radius: 0.54, color: COL.amber, colorCss: CSS.amber,
        });
        addAng(D, [C[0] - D[0], C[1] - D[1], 0], [A[0] - D[0], A[1] - D[1], 0], degD, {
          symbolicText: a2, radius: 0.54, color: COL.cyan, colorCss: CSS.cyan,
        });
        addAng(A, [Aext[0] - A[0], Aext[1] - A[1], 0], [D[0] - A[0], D[1] - A[1], 0], degX, {
          symbolicText: 'x', radius: 0.52, color: COL.rose, colorCss: CSS.rose,
        });
        addAng(C, [Cext[0] - C[0], Cext[1] - C[1], 0], [D[0] - C[0], D[1] - C[1], 0], degY, {
          symbolicText: 'y', radius: 0.52, color: COL.emerald, colorCss: CSS.emerald,
        });

        addLbl([A[0] - 0.12, A[1] + 0.34, 0.04], 'A', CSS.blue);
        addLbl([B[0], B[1] + 0.32, 0.04], 'B', CSS.amber);
        addLbl([C[0] + 0.12, C[1] + 0.34, 0.04], 'C', CSS.blue);
        addLbl([D[0], D[1] - 0.32, 0.04], 'D', CSS.cyan);
        drawVarLabel([0, -0.45, 0.04], `${a1} + ${a2} = x + y`, degB + degD, CSS.emerald, {
          numPrefix: `${a1}+${a2}=x+y`,
          unit: '°',
        });

      } else if (/exter/.test(titleLow)) {
        const A = [-2.2, 0.3, 0], B = [1.8, 0.3, 0], C = [-0.35, 3.1, 0];
        const isSum3 = /suma|360|tres/.test(titleLow);
        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.18, 0.036);

        if (isSum3) {
          const extPt = (p1, p2, len = 1.5) => {
            const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
            const L = Math.hypot(dx, dy) || 1;
            return [p2[0] + (dx / L) * len, p2[1] + (dy / L) * len, 0];
          };
          const Bext = extPt(A, B), Cext = extPt(B, C), Aext = extPt(C, A);
          addSeg(B, Bext, COL.rose, 0.03, true);
          addSeg(C, Cext, COL.amber, 0.03, true);
          addSeg(A, Aext, COL.cyan, 0.03, true);

          const degX = ang2D(B, Bext, C);
          const degY = ang2D(C, Cext, A);
          const degZ = ang2D(A, Aext, B);
          addAng(B, [Bext[0] - B[0], Bext[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], degX, {
            symbolicText: 'x', radius: 0.56, color: COL.rose, colorCss: CSS.rose,
          });
          addAng(C, [Cext[0] - C[0], Cext[1] - C[1], 0], [A[0] - C[0], A[1] - C[1], 0], degY, {
            symbolicText: 'y', radius: 0.56, color: COL.amber, colorCss: CSS.amber,
          });
          addAng(A, [Aext[0] - A[0], Aext[1] - A[1], 0], [B[0] - A[0], B[1] - A[1], 0], degZ, {
            symbolicText: 'z', radius: 0.56, color: COL.cyan, colorCss: CSS.cyan,
          });
          drawVarLabel([0, -0.65, 0.04], 'x + y + z = 360°', 360, CSS.emerald, { numPrefix: 'x+y+z', unit: '°' });
        } else {
          const D = [B[0] + 1.9, B[1], 0];
          addSeg(B, D, COL.rose, 0.032, true);
          addDot(D, COL.rose, 0.07);
          addLbl([D[0] + 0.26, D[1] - 0.24, 0.04], 'D', CSS.rose);
          const degA = ang2D(A, B, C);
          const degC = ang2D(C, A, B);
          const degX = degA + degC;

          addAng(A, [1, 0, 0], [C[0] - A[0], C[1] - A[1], 0], degA, {
            symbolicText: a1, radius: 0.56, color: COL.amber, colorCss: CSS.amber,
          });
          addAng(C, [A[0] - C[0], A[1] - C[1], 0], [B[0] - C[0], B[1] - C[1], 0], degC, {
            symbolicText: a2, radius: 0.56, color: COL.cyan, colorCss: CSS.cyan,
          });
          addAng(B, [1, 0, 0], [C[0] - B[0], C[1] - B[1], 0], degX, {
            symbolicText: 'x', radius: 0.62, color: COL.rose, colorCss: CSS.rose,
          });
          drawVarLabel([0.3, -0.45, 0.04], `x = ${a1} + ${a2}`, degX, CSS.rose, { numPrefix: 'x', unit: '°' });
        }

        addLbl([A[0] - 0.3, A[1] - 0.24, 0.04], 'A', CSS.blue);
        addLbl([B[0], B[1] - 0.3, 0.04], 'B', CSS.blue);
        addLbl([C[0], C[1] + 0.32, 0.04], 'C', CSS.blue);

      } else if (/punto interior/.test(titleLow)) {
        const A = [-2.6, 0, 0], B = [2.6, 0, 0], C = [-0.35, 3.4, 0], P = [0.15, 1.25, 0];
        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.16, 0.036);
        addSeg(P, A, COL.amber, 0.032, true);
        addSeg(P, B, COL.cyan, 0.032, true);
        addSeg(P, C, COL.rose, 0.032, true);
        addDot(P, COL.rose, 0.09);

        const segL = (u, v) => Math.hypot(v[0] - u[0], v[1] - u[1]);
        const sA = segL(B, C), sB = segL(A, C), sC = segL(A, B);
        const pa = segL(P, A), pb = segL(P, B), pc = segL(P, C);

        addLbl([A[0] - 0.28, -0.24, 0.04], 'A', CSS.blue);
        addLbl([B[0] + 0.28, -0.24, 0.04], 'B', CSS.blue);
        addLbl([C[0], C[1] + 0.3, 0.04], 'C', CSS.blue);
        addLbl([P[0] + 0.24, P[1] + 0.22, 0.04], 'P', CSS.rose);

        drawVarLabel([(B[0] + C[0]) / 2 + 0.36, (B[1] + C[1]) / 2 + 0.14, 0.04], 'a', sA, CSS.blue);
        drawVarLabel([(A[0] + C[0]) / 2 - 0.36, (A[1] + C[1]) / 2 + 0.14, 0.04], 'b', sB, CSS.blue);
        drawVarLabel([(A[0] + B[0]) / 2, -0.34, 0.04], 'c', sC, CSS.blue);
        drawVarLabel([(P[0] + A[0]) / 2 - 0.12, (P[1] + A[1]) / 2 + 0.22, 0.04], 'PA', pa, CSS.amber, { cands: ['PA', 'x'] });
        drawVarLabel([(P[0] + B[0]) / 2 + 0.12, (P[1] + B[1]) / 2 + 0.22, 0.04], 'PB', pb, CSS.cyan, { cands: ['PB', 'y'] });
        drawVarLabel([(P[0] + C[0]) / 2 + 0.32, (P[1] + C[1]) / 2, 0.04], 'PC', pc, CSS.rose, { cands: ['PC', 'z'] });
        addLbl([0, 3.85, 0.04], sym ? 'p < PA + PB + PC < 2p' : `PA+PB+PC=${fmtExact(pa + pb + pc)}`, CSS.emerald);

      } else if (/recta de euler|euler/.test(titleLow)) {
        const A = [-3.0, 0, 0], B = [3.0, 0, 0], C = [-1.4, 3.8, 0];
        const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, 0];
        const Oy = (C[0] * C[0] + C[1] * C[1] - B[0] * B[0]) / (2 * C[1]);
        const O = [0, Oy, 0];
        const H = [3 * G[0] - 2 * O[0], 3 * G[1] - 2 * O[1], 0];
        const K = [(H[0] + G[0]) / 2, (H[1] + G[1]) / 2, 0];
        const M = [0, 0, 0];
        const Hfoot = [C[0], 0, 0];

        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.14, 0.034);
        // Guías notables: altura CH, mediana CM y mediatriz MO
        addSeg(C, Hfoot, COL.muted, 0.018, true);
        addSeg(C, M, COL.muted, 0.018, true);
        addSeg(M, O, COL.muted, 0.018, true);
        drawEqualTick(A, M, 1, COL.muted, 0.16);
        drawEqualTick(M, B, 1, COL.muted, 0.16);
        addAng(Hfoot, [1, 0, 0], [0, 1, 0], 90, { radius: 0.34, color: COL.muted, colorCss: CSS.muted });
        addAng(M, [1, 0, 0], [0, 1, 0], 90, { radius: 0.34, color: COL.muted, colorCss: CSS.muted });

        // Recta de Euler destacada pasando por H, G y O
        const ex = O[0] - H[0], ey = O[1] - H[1];
        const eL = Math.hypot(ex, ey) || 1;
        addSeg(
          [H[0] - (ex / eL) * 0.95, H[1] - (ey / eL) * 0.95, 0.008],
          [O[0] + (ex / eL) * 0.95, O[1] + (ey / eL) * 0.95, 0.008],
          COL.rose,
          0.042
        );
        drawEqualTick(H, K, 1, COL.emerald, 0.18);
        drawEqualTick(K, G, 1, COL.emerald, 0.18);
        drawEqualTick(G, O, 1, COL.emerald, 0.18);

        addDot(H, COL.rose, 0.095);
        addDot(G, COL.amber, 0.095);
        addDot(O, COL.cyan, 0.095);

        const goLen = Math.hypot(G[0] - O[0], G[1] - O[1]);
        addLbl([A[0] - 0.28, -0.24, 0.04], 'A', CSS.blue);
        addLbl([B[0] + 0.28, -0.24, 0.04], 'B', CSS.blue);
        addLbl([C[0], C[1] + 0.3, 0.04], 'C', CSS.blue);
        addLbl([H[0] - 0.32, H[1] + 0.22, 0.04], 'H', CSS.rose);
        addLbl([G[0] + 0.16, G[1] + 0.32, 0.04], 'G', CSS.amber);
        addLbl([O[0] + 0.3, O[1] + 0.18, 0.04], 'O', CSS.cyan);
        drawVarLabel([(H[0] + G[0]) / 2 - 0.14, (H[1] + G[1]) / 2 - 0.34, 0.04], '2k', 2 * goLen, CSS.rose, { numPrefix: 'HG' });
        drawVarLabel([(G[0] + O[0]) / 2 + 0.08, (G[1] + O[1]) / 2 - 0.34, 0.04], 'k', goLen, CSS.cyan, { numPrefix: 'GO' });
        addLbl([0.65, 3.55, 0.04], sym ? 'HG = 2·GO' : `HG=${fmtExact(2 * goLen)} = 2·${fmtExact(goLen)}`, CSS.emerald);

      } else if (/lunula|hipocrates/.test(titleLow)) {
        const a = clamp(p.a || 3.0, 1.6, 4.6);
        const b = clamp(p.h || 4.0, 1.6, 5.0);
        const c = Math.hypot(a, b);
        const mProj = (a * a) / c;
        const hC = (a * b) / c;
        const A = [-c / 2, 0, 0], B = [c / 2, 0, 0], C = [-c / 2 + mProj, hC, 0];
        const M1 = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2, 0];
        const M2 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2, 0];
        const r1 = a / 2, r2 = b / 2, rc = c / 2;
        const ang1 = Math.atan2(C[1] - A[1], C[0] - A[0]);
        const ang2 = Math.atan2(B[1] - C[1], B[0] - C[0]);
        const angOC = Math.atan2(C[1], C[0]);

        // Lúnulas sombreadas exactas (semicírculo sobre cada cateto menos casquete del semicírculo sobre c)
        const addLunulaMesh = (cx, cy, rSide, startA, endA, innerStart, innerEnd, col) => {
          const sh = new THREE.Shape();
          sh.absarc(cx, cy, rSide, startA, endA, false);
          sh.absarc(0, 0, rc, innerStart, innerEnd, true);
          const mesh = new THREE.Mesh(
            new THREE.ShapeGeometry(sh, 48),
            new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false })
          );
          mesh.position.z = 0.004;
          mesh.renderOrder = 3;
          mesh.userData.hideOnCleanCapture = true;
          g.add(mesh);
        };
        addLunulaMesh(M1[0], M1[1], r1, ang1, ang1 + PI, PI, angOC, COL.amber);
        addLunulaMesh(M2[0], M2[1], r2, ang2, ang2 + PI, angOC, 0, COL.cyan);

        // Semicírculos sobre a, b y c
        addCircle2D(0, 0, rc, COL.blue, COL.muted, 0.05, 0.022, 0, PI);
        addCircle2D(M1[0], M1[1], r1, COL.amber, COL.amber, 0, 0.032, ang1, PI);
        addCircle2D(M2[0], M2[1], r2, COL.cyan, COL.cyan, 0, 0.032, ang2, PI);
        addPoly([A, B, C], COL.emerald, COL.blueEdge, 0.24, 0.036);

        addAng(C, [A[0] - C[0], A[1] - C[1], 0], [B[0] - C[0], B[1] - C[1], 0], 90, { radius: Math.min(a, b) * 0.2 });

        const areaTri = (a * b) / 2;
        const pL1 = [M1[0] + Math.cos(ang1 + PI / 2) * r1 * 0.65, M1[1] + Math.sin(ang1 + PI / 2) * r1 * 0.65, 0.04];
        const pL2 = [M2[0] + Math.cos(ang2 + PI / 2) * r2 * 0.65, M2[1] + Math.sin(ang2 + PI / 2) * r2 * 0.65, 0.04];
        addLbl(pL1, 'S₁', CSS.amber);
        addLbl(pL2, 'S₂', CSS.cyan);
        drawVarLabel([(A[0] + B[0] + C[0]) / 3, hC * 0.34, 0.04], 'S△', areaTri, CSS.emerald);
        drawVarLabel([(A[0] + C[0]) / 2 + 0.16, (A[1] + C[1]) / 2 - 0.2, 0.04], 'a', a, CSS.blue);
        drawVarLabel([(B[0] + C[0]) / 2 - 0.16, (B[1] + C[1]) / 2 - 0.2, 0.04], 'b', b, CSS.blue);
        drawVarLabel([0, -0.34, 0.04], 'c', c, CSS.blue);
        addLbl([0, rc + 0.95, 0.04], sym ? 'S₁ + S₂ = S△' : `S₁+S₂=${fmtExact(areaTri)} u²`, CSS.amber);

      } else {
        // Por defecto: triángulo general con ángulos interiores α, β, θ y lados a, b, c
        const base = clamp(p.a || 5.2, 2.5, 7.2);
        const hT = clamp(p.h || 3.4, 2.0, 5.2);
        const A = [-base / 2, 0, 0], B = [base / 2, 0, 0], C = [-base * 0.14, hT, 0];
        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.18, 0.036);

        const degA = ang2D(A, B, C), degB = ang2D(B, C, A), degC = 180 - degA - degB;
        const rM = clamp(Math.min(base, hT) * 0.22, 0.28, 0.56);
        addAng(A, [1, 0, 0], [C[0] - A[0], C[1] - A[1], 0], degA, {
          symbolicText: a1, radius: rM, color: COL.amber, colorCss: CSS.amber,
        });
        addAng(B, [-1, 0, 0], [C[0] - B[0], C[1] - B[1], 0], degB, {
          symbolicText: a2, radius: rM, color: COL.cyan, colorCss: CSS.cyan,
        });
        addAng(C, [A[0] - C[0], A[1] - C[1], 0], [B[0] - C[0], B[1] - C[1], 0], degC, {
          symbolicText: a3, radius: rM, color: COL.rose, colorCss: CSS.rose,
        });

        const sA = Math.hypot(C[0] - B[0], C[1] - B[1]);
        const sB = Math.hypot(C[0] - A[0], C[1] - A[1]);
        addLbl([A[0] - 0.28, -0.24, 0.04], 'A', CSS.blue);
        addLbl([B[0] + 0.28, -0.24, 0.04], 'B', CSS.blue);
        addLbl([C[0], C[1] + 0.3, 0.04], 'C', CSS.blue);
        drawVarLabel([(B[0] + C[0]) / 2 + 0.36, (B[1] + C[1]) / 2 + 0.14, 0.04], 'a', sA, CSS.blue);
        drawVarLabel([(A[0] + C[0]) / 2 - 0.36, (A[1] + C[1]) / 2 + 0.14, 0.04], 'b', sB, CSS.blue);
        drawVarLabel([(A[0] + B[0]) / 2, -0.34, 0.04], 'c', base, CSS.blue);
        addLbl([0, hT + 0.62, 0.04], `${a1} + ${a2} + ${a3} = 180°`, CSS.emerald);
      }

    } else if (mode === 'estrella_poligono') {
      const n = clamp(Math.round(p.n >= 5 ? p.n : 5), 5, 12);
      const R = clamp(p.r || 2.8, 1.8, 4.2);
      const O = [0, R, 0];
      const rIn = (R * Math.cos((2 * PI) / n)) / Math.cos(PI / n);
      const startA = PI / 2;

      const outerV = [];
      const innerV = [];
      for (let i = 0; i < n; i++) {
        const aOut = startA + (2 * PI * i) / n;
        const aIn = aOut + PI / n;
        outerV.push([O[0] + R * Math.cos(aOut), O[1] + R * Math.sin(aOut), 0]);
        innerV.push([O[0] + rIn * Math.cos(aIn), O[1] + rIn * Math.sin(aIn), 0]);
      }

      // Relleno suave del polígono estrellado
      const starVerts = [O];
      const starTris = [];
      for (let i = 0; i < n; i++) {
        starVerts.push(outerV[i], innerV[i]);
      }
      for (let i = 0; i < n; i++) {
        const iOut = 1 + 2 * i;
        const iIn = iOut + 1;
        const iNextOut = 1 + 2 * ((i + 1) % n);
        starTris.push([0, iOut, iIn], [0, iIn, iNextOut]);
      }
      const starMesh = new THREE.Mesh(
        buildIndexedGeometry(THREE, starVerts, starTris),
        new THREE.MeshPhysicalMaterial({
          color: COL.blue,
          transparent: true,
          opacity: 0.16,
          roughness: 0.3,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      starMesh.renderOrder = 2;
      starMesh.userData.hideOnCleanCapture = true;
      g.add(starMesh);

      // Cuerdas {n/2} que forman la estrella regular de n puntas
      const tipDeg = (180 * (n - 4)) / n;
      const sumDeg = 180 * (n - 4);
      const tipSyms = ['α', 'β', 'θ', 'γ', 'ω', 'φ', 'δ', 'λ', 'ψ', 'μ', 'ν', 'ρ'];
      const tipCols = [
        [COL.amber, CSS.amber],
        [COL.cyan, CSS.cyan],
        [COL.rose, CSS.rose],
        [COL.emerald, CSS.emerald],
        [COL.violet, CSS.violet],
      ];

      for (let i = 0; i < n; i++) {
        const next2 = (i + 2) % n;
        const prev2 = (i + n - 2) % n;
        addSeg(outerV[i], outerV[next2], COL.blueEdge, 0.034);
        addDot(outerV[i], COL.amber, 0.075);

        const [cHex, cCss] = tipCols[i % tipCols.length];
        const tSym = n <= 6 ? tipSyms[i] : `α${i + 1}`;
        addAng(
          outerV[i],
          [outerV[next2][0] - outerV[i][0], outerV[next2][1] - outerV[i][1], 0],
          [outerV[prev2][0] - outerV[i][0], outerV[prev2][1] - outerV[i][1], 0],
          tipDeg,
          {
            symbolicText: tSym,
            radius: clamp(R * 0.24, 0.34, 0.62),
            color: cHex,
            colorCss: cCss,
          }
        );
      }

      addLbl(
        [0, -0.42, 0.04],
        `Ejemplo: n = ${n} → S = 180°(${n} - 4) = ${fmtExact(sumDeg)}°`,
        CSS.emerald
      );

    } else if (mode === 'proyeccion_plano') {
      const deg = clamp(p.angle > 8 && p.angle < 85 ? p.angle : 42, 10, 82);
      const rad = (deg * PI) / 180;
      const W = clamp(p.a || 3.0, 1.8, 4.4);
      const L = clamp(p.h || 2.8, 1.8, 4.2);
      const aSym = angSym(0, 'θ');

      // Plano horizontal P
      const pPts = [[-1.1, 0, -W * 0.85], [L + 1.2, 0, -W * 0.85], [L + 1.2, 0, W * 0.85], [-1.1, 0, W * 0.85]];
      const planeMesh = new THREE.Mesh(
        buildIndexedGeometry(THREE, pPts, [[0, 1, 2], [0, 2, 3]]),
        new THREE.MeshPhysicalMaterial({
          color: COL.blue,
          transparent: true,
          opacity: 0.18,
          roughness: 0.28,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      planeMesh.renderOrder = 1;
      planeMesh.userData.hideOnCleanCapture = true;
      g.add(planeMesh);
      for (let i = 0; i < 4; i++) addSeg(pPts[i], pPts[(i + 1) % 4], COL.blueEdge, 0.022);

      // Polígono inclinado ABCD (bisagra AB sobre P)
      const px = L * Math.cos(rad);
      const py = L * Math.sin(rad);
      const A = [0, 0, -W / 2], B = [0, 0, W / 2];
      const C = [px, py, W / 2], D = [px, py, -W / 2];
      const Cp = [px, 0.014, W / 2], Dp = [px, 0.014, -W / 2];

      const addQuad = (pts, col, op, edgeCol) => {
        const m = new THREE.Mesh(
          buildIndexedGeometry(THREE, pts, [[0, 1, 2], [0, 2, 3]]),
          new THREE.MeshPhysicalMaterial({
            color: col,
            transparent: true,
            opacity: op,
            roughness: 0.24,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        m.renderOrder = 4;
        m.userData.hideOnCleanCapture = true;
        g.add(m);
        for (let i = 0; i < 4; i++) addSeg(pts[i], pts[(i + 1) % 4], edgeCol, 0.034);
      };
      addQuad([A, B, C, D], COL.amber, 0.34, COL.amber);
      addQuad([A, B, Cp, Dp], COL.emerald, 0.34, COL.emerald);

      // Líneas proyectantes verticales punteadas + 90°
      addSeg(C, Cp, COL.rose, 0.028, true);
      addSeg(D, Dp, COL.rose, 0.028, true);
      [A, B, C, D, Cp, Dp].forEach((pt, idx) => addDot(pt, idx >= 4 ? COL.emerald : COL.amber, 0.078));

      const sqR = clamp(Math.min(px, py) * 0.28, 0.26, 0.48);
      addAng(Cp, [-1, 0, 0], [0, 1, 0], 90, { radius: sqR, color: COL.rose, colorCss: CSS.rose });
      addAng(Dp, [-1, 0, 0], [0, 1, 0], 90, { radius: sqR, color: COL.rose, colorCss: CSS.rose });
      addAng(B, [1, 0, 0], [Math.cos(rad), Math.sin(rad), 0], deg, {
        editableKey: 'angle',
        label: aSym,
        symbolicText: aSym,
        minDeg: 10,
        maxDeg: 82,
        radius: clamp(L * 0.34, 0.55, 1.05),
        normal: [0, 0, 1],
      });

      const areaA = W * L;
      const areaProy = areaA * Math.cos(rad);
      addLbl([-0.75, 0.1, W * 0.7], 'Plano P', CSS.blue);
      drawVarLabel([px * 0.52, py * 0.55 + 0.18, 0], 'A', areaA, CSS.amber, { unit: ' u²' });
      drawVarLabel([px * 0.52, 0.14, 0], 'A_proy', areaProy, CSS.emerald, {
        symText: `A_proy = A·cos ${aSym}`,
        unit: ' u²',
      });

    } else if (mode === 'huso_sector_esfera') {
      const R = clamp(p.r || 2.4, 1.3, 4.0);
      const cy = R;

      // Esfera semitransparente base + anillos guía
      const ghostGeo = new THREE.SphereGeometry(R, 36, 24);
      ghostGeo.translate(0, cy, 0);
      const ghost = new THREE.Mesh(
        ghostGeo,
        new THREE.MeshPhysicalMaterial({
          color: COL.blue,
          transparent: true,
          opacity: 0.12,
          roughness: 0.25,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      ghost.userData.hideOnCleanCapture = true;
      g.add(ghost, createSphereGuideRings(THREE, R + 0.004, cy, COL.muted, 0.35));

      if (/huso|cuna/.test(titleLow)) {
        const deg = clamp(p.angle > 12 && p.angle < 180 ? p.angle : 55, 15, 175);
        const rad = (deg * PI) / 180;
        const a1 = angSym(0, 'α');
        const isCuna = /cuna/.test(titleLow);

        // Superficie del huso orientada hacia el frente-derecha (+Z -> +X)
        const husoGeo = new THREE.SphereGeometry(R + 0.012, 28, 24, PI / 2, rad, 0, PI);
        husoGeo.translate(0, cy, 0);
        const husoMesh = new THREE.Mesh(
          husoGeo,
          new THREE.MeshPhysicalMaterial({
            color: COL.amber,
            transparent: true,
            opacity: 0.46,
            roughness: 0.22,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        husoMesh.renderOrder = 5;
        husoMesh.userData.hideOnCleanCapture = true;
        g.add(husoMesh);

        // Caras meridianas y arcos de frontera
        const addMeridian = (tAng, col, showFace) => {
          const ux = Math.sin(tAng), uz = Math.cos(tAng);
          const segs = 32;
          const arcPts = [];
          const verts = [[0, cy, 0]];
          const tris = [];
          for (let i = 0; i <= segs; i++) {
            const th = (i / segs) * PI;
            const pt = [ux * R * Math.sin(th), cy + R * Math.cos(th), uz * R * Math.sin(th)];
            arcPts.push(new THREE.Vector3(...pt));
            verts.push(pt);
            if (i > 0) tris.push([0, i, i + 1]);
          }
          const line = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(arcPts),
            new THREE.LineBasicMaterial({ color: col })
          );
          line.userData.isEdgeLine = true;
          g.add(line);
          if (showFace) {
            const fMesh = new THREE.Mesh(
              buildIndexedGeometry(THREE, verts, tris),
              new THREE.MeshPhysicalMaterial({
                color: COL.cyan,
                transparent: true,
                opacity: 0.22,
                roughness: 0.25,
                side: THREE.DoubleSide,
                depthWrite: false,
              })
            );
            fMesh.renderOrder = 3;
            fMesh.userData.hideOnCleanCapture = true;
            g.add(fMesh);
          }
        };
        addMeridian(0, COL.amber, true);
        addMeridian(rad, COL.amber, true);

        const O = [0, cy, 0];
        const P1 = [0, cy, R];
        const P2 = [R * Math.sin(rad), cy, R * Math.cos(rad)];
        addSeg([0, 0, 0], [0, 2 * R, 0], COL.rose, 0.032, true);
        addSeg(O, P1, COL.emerald, 0.036);
        addSeg(O, P2, COL.emerald, 0.036);
        addDot(O, COL.rose, 0.085);

        addAng(O, [0, 0, 1], [Math.sin(rad), 0, Math.cos(rad)], deg, {
          editableKey: 'angle',
          label: a1,
          symbolicText: a1,
          minDeg: 15,
          maxDeg: 175,
          radius: R * 0.44,
          normal: [0, 1, 0],
        });

        drawVarLabel([0.16, cy - 0.22, R * 0.56], 'R', R, CSS.emerald, { cands: ['R', 'r'] });
        addLbl(
          [R * Math.sin(rad * 0.5) * 1.18, cy + 0.3, R * Math.cos(rad * 0.5) * 1.18],
          isCuna ? (sym ? 'Cuña (V)' : `V=${fmtExact((4 * PI * Math.pow(R, 3) * deg) / 1080)}`) : (sym ? 'Huso (A)' : `A=${fmtExact((4 * PI * R * R * deg) / 360)}`),
          CSS.amber
        );

      } else if (/sector/.test(titleLow)) {
        const hSec = clamp(p.hCap || R * 0.62, 0.35, R * 0.92);
        const yCut = 2 * R - hSec;
        const r1 = Math.sqrt(Math.max(0.05, hSec * (2 * R - hSec)));
        const thCap = Math.acos(clamp((R - hSec) / R, -1, 1));

        const capGeo = new THREE.SphereGeometry(R + 0.012, 36, 20, 0, PI * 2, 0, thCap);
        capGeo.translate(0, cy, 0);
        const capMesh = new THREE.Mesh(
          capGeo,
          new THREE.MeshPhysicalMaterial({ color: COL.amber, transparent: true, opacity: 0.42, roughness: 0.22, side: THREE.DoubleSide, depthWrite: false })
        );
        capMesh.renderOrder = 5;
        capMesh.userData.hideOnCleanCapture = true;

        // Cono interior del sector desde el centro O hasta el círculo de corte
        const coneH = yCut - cy;
        const coneGeo = new THREE.ConeGeometry(r1, coneH, 40, 1, true);
        coneGeo.rotateX(PI);
        coneGeo.translate(0, cy + coneH * 0.5, 0);
        const coneMesh = new THREE.Mesh(
          coneGeo,
          new THREE.MeshPhysicalMaterial({ color: COL.cyan, transparent: true, opacity: 0.26, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false })
        );
        coneMesh.renderOrder = 4;
        coneMesh.userData.hideOnCleanCapture = true;
        g.add(capMesh, coneMesh, createGlowingArc(THREE, r1, PI * 2, yCut, COL.amber, 0.032));

        addSeg([0, cy, 0], [0, 2 * R, 0], COL.muted, 0.02, true);
        addSeg([0, yCut, 0], [0, 2 * R, 0], COL.emerald, 0.04);
        addSeg([0, yCut, 0], [r1, yCut, 0], COL.amber, 0.034);
        addSeg([0, cy, 0], [r1, yCut, 0], COL.rose, 0.036);
        addDot([0, cy, 0], COL.rose, 0.085);
        addAng([0, yCut, 0], [1, 0, 0], [0, 1, 0], 90, { radius: Math.min(0.4, r1 * 0.35, hSec * 0.5) });

        drawVarLabel([0.32, yCut + hSec * 0.5, 0], 'h', hSec, CSS.emerald);
        drawVarLabel([r1 * 0.52, yCut - 0.22, 0], 'r₁', r1, CSS.amber);
        drawVarLabel([r1 * 0.56 + 0.22, (cy + yCut) * 0.5 - 0.14, 0], 'R', R, CSS.rose);

      } else {
        // Segmento o zona esférica de 2 bases (cortes horizontales r₁ y r₂ + altura h)
        const hZone = clamp(p.hCap || R * 0.85, 0.4, R * 1.4);
        const y1 = cy - hZone * 0.36;
        const y2 = cy + hZone * 0.64;
        const r1 = Math.sqrt(Math.max(0.05, R * R - (y1 - cy) * (y1 - cy)));
        const r2 = Math.sqrt(Math.max(0.05, R * R - (y2 - cy) * (y2 - cy)));
        const thTop = Math.acos(clamp((y2 - cy) / R, -1, 1));
        const thBot = Math.acos(clamp((y1 - cy) / R, -1, 1));

        const bandGeo = new THREE.SphereGeometry(R + 0.012, 40, 22, 0, PI * 2, thTop, Math.max(0.05, thBot - thTop));
        bandGeo.translate(0, cy, 0);
        const bandMesh = new THREE.Mesh(
          bandGeo,
          new THREE.MeshPhysicalMaterial({ color: COL.amber, transparent: true, opacity: 0.42, roughness: 0.22, side: THREE.DoubleSide, depthWrite: false })
        );
        bandMesh.renderOrder = 5;
        bandMesh.userData.hideOnCleanCapture = true;
        g.add(bandMesh);

        for (const [yy, rr, col] of [[y1, r1, COL.cyan], [y2, r2, COL.amber]]) {
          const disc = new THREE.Mesh(
            new THREE.CircleGeometry(rr, 48).rotateX(-PI / 2),
            new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
          );
          disc.position.y = yy;
          disc.userData.hideOnCleanCapture = true;
          g.add(disc, createGlowingArc(THREE, rr, PI * 2, yy, col, 0.032));
        }

        addSeg([0, y1, 0], [0, y2, 0], COL.emerald, 0.04);
        addSeg([0, y1, 0], [r1, y1, 0], COL.cyan, 0.034);
        addSeg([0, y2, 0], [r2, y2, 0], COL.amber, 0.034);
        addSeg([0, cy, 0], [-r2, y2, 0], COL.rose, 0.032, true);
        addDot([0, cy, 0], COL.rose, 0.08);

        const sqR = clamp(Math.min(hZone, r1, r2) * 0.26, 0.22, 0.42);
        addAng([0, y1, 0], [1, 0, 0], [0, 1, 0], 90, { radius: sqR });
        addAng([0, y2, 0], [1, 0, 0], [0, -1, 0], 90, { radius: sqR });

        drawVarLabel([0.3, (y1 + y2) * 0.5, 0], 'h', hZone, CSS.emerald);
        drawVarLabel([r1 * 0.55, y1 - 0.24, 0], 'r₁', r1, CSS.cyan);
        drawVarLabel([r2 * 0.55, y2 + 0.24, 0], 'r₂', r2, CSS.amber);
        drawVarLabel([-r2 * 0.55 - 0.2, (cy + y2) * 0.5 + 0.16, 0], 'R', R, CSS.rose);
      }

    } else if (mode === 'tronco_prisma_cilindro') {
      const isOblique = /oblicu|seccion recta/.test(titleLow);
      const isCyl = /cilindr/.test(titleLow) || st.solidType === 'cylinder';

      if (isOblique) {
        const h = clamp(p.h || 3.6, 1.8, 5.4);
        const tiltDeg = clamp(p.tilt > 4 ? p.tilt : 24, 12, 38);
        const tiltRad = (tiltDeg * PI) / 180;
        const dx = h * Math.tan(tiltRad);
        const gLen = h / Math.cos(tiltRad);
        const uAxis = [Math.sin(tiltRad), Math.cos(tiltRad), 0];
        const uPerp = [Math.cos(tiltRad), -Math.sin(tiltRad), 0];
        const M = [dx * 0.5, h * 0.5, 0];

        if (isCyl) {
          const r = clamp(p.r || 1.45, 0.8, 2.6);
          const segs = 40;
          const verts = [];
          const tris = [];
          for (let i = 0; i < segs; i++) {
            const t = (i / segs) * PI * 2;
            const bx = r * Math.cos(t), bz = r * Math.sin(t);
            verts.push([bx, 0, bz], [bx + dx, h, bz]);
          }
          for (let i = 0; i < segs; i++) {
            const b0 = 2 * i, t0 = b0 + 1;
            const b1 = 2 * ((i + 1) % segs), t1 = b1 + 1;
            tris.push([b0, t0, t1], [b0, t1, b1]);
          }
          const cMesh = new THREE.Mesh(
            buildIndexedGeometry(THREE, verts, tris),
            new THREE.MeshPhysicalMaterial({ color: COL.blue, transparent: true, opacity: 0.2, roughness: 0.26, side: THREE.DoubleSide, depthWrite: false })
          );
          cMesh.userData.hideOnCleanCapture = true;
          g.add(cMesh, createGlowingArc(THREE, r, PI * 2, 0.005, COL.blueEdge, 0.028));
          const topArc = createGlowingArc(THREE, r, PI * 2, h, COL.blueEdge, 0.028);
          topArc.position.x = dx;
          g.add(topArc);

          // Sección recta (SR) exacta perpendicular a las generatrices
          const srPts = [];
          for (let i = 0; i < 40; i++) {
            const t = (i / 40) * PI * 2;
            const sC = r * Math.cos(tiltRad) * Math.cos(t);
            const wC = r * Math.sin(t);
            srPts.push([M[0] + sC * uPerp[0], M[1] + sC * uPerp[1], wC]);
          }
          const srTris = [];
          for (let i = 1; i < srPts.length - 1; i++) srTris.push([0, i, i + 1]);
          const srMesh = new THREE.Mesh(
            buildIndexedGeometry(THREE, srPts, srTris),
            new THREE.MeshPhysicalMaterial({ color: COL.amber, transparent: true, opacity: 0.42, roughness: 0.22, side: THREE.DoubleSide, depthWrite: false })
          );
          srMesh.renderOrder = 6;
          srMesh.userData.hideOnCleanCapture = true;
          g.add(srMesh);
          for (let i = 0; i < srPts.length; i++) addSeg(srPts[i], srPts[(i + 1) % srPts.length], COL.amber, 0.024);

          // Generatriz destacada g + 90° con SR + altura vertical h
          const G0 = [r, 0, 0], G1 = [r + dx, h, 0];
          const Qsr = srPts[0];
          addSeg(G0, G1, COL.rose, 0.044);
          addSeg([-r, 0, 0], [-r + dx, h, 0], COL.blueEdge, 0.028);
          addSeg([dx, h, 0], [dx, 0, 0], COL.emerald, 0.034, true);
          addSeg([0, 0, 0], [dx, 0, 0], COL.muted, 0.02, true);
          addAng(Qsr, uAxis, [-uPerp[0], -uPerp[1], 0], 90, { radius: 0.42, color: COL.amber, colorCss: CSS.amber });
          addAng([dx, 0, 0], [-1, 0, 0], [0, 1, 0], 90, { radius: 0.4, color: COL.emerald, colorCss: CSS.emerald });

          drawVarLabel([(G0[0] + G1[0]) / 2 + 0.42, h * 0.56, 0], 'g', gLen, CSS.rose);
          drawVarLabel([dx + 0.34, h * 0.34, 0], 'h', h, CSS.emerald);
          addLbl([M[0] - 0.1, M[1] + 0.14, r + 0.26], 'SR', CSS.amber);
        } else {
          // Prisma oblicuo con Sección Recta (SR) perpendicular a a_L
          const sides = p.n === 3 ? 3 : 4;
          const a = clamp(p.a || 2.4, 1.4, 3.6);
          const Rb = a / (2 * Math.sin(PI / sides));
          const rot = sides === 4 ? PI / 4 : 0;
          const bot = [], top = [], srPts = [];
          for (let i = 0; i < sides; i++) {
            const ang = (2 * PI * i) / sides + rot;
            const bp = [Rb * Math.cos(ang), 0, Rb * Math.sin(ang)];
            bot.push(bp);
            top.push([bp[0] + dx, h, bp[2]]);
            const tSr = (M[0] - bp[0]) * uAxis[0] + (M[1] - bp[1]) * uAxis[1];
            srPts.push([bp[0] + tSr * uAxis[0], bp[1] + tSr * uAxis[1], bp[2]]);
          }
          const pVerts = [...bot, ...top];
          const pTris = [];
          for (let i = 1; i < sides - 1; i++) pTris.push([0, i, i + 1], [sides, sides + i + 1, sides + i]);
          for (let i = 0; i < sides; i++) {
            const nxt = (i + 1) % sides;
            pTris.push([i, sides + i, sides + nxt], [i, sides + nxt, nxt]);
          }
          const pMesh = new THREE.Mesh(
            buildIndexedGeometry(THREE, pVerts, pTris),
            new THREE.MeshPhysicalMaterial({ color: COL.blue, transparent: true, opacity: 0.18, roughness: 0.26, side: THREE.DoubleSide, depthWrite: false })
          );
          pMesh.userData.hideOnCleanCapture = true;
          g.add(pMesh);
          for (let i = 0; i < sides; i++) {
            const nxt = (i + 1) % sides;
            addSeg(bot[i], bot[nxt], COL.blueEdge, 0.028);
            addSeg(top[i], top[nxt], COL.blueEdge, 0.028);
            addSeg(bot[i], top[i], i === 0 ? COL.rose : COL.blueEdge, i === 0 ? 0.046 : 0.028);
          }

          const srTris = [];
          for (let i = 1; i < sides - 1; i++) srTris.push([0, i, i + 1]);
          const srMesh = new THREE.Mesh(
            buildIndexedGeometry(THREE, srPts, srTris),
            new THREE.MeshPhysicalMaterial({ color: COL.amber, transparent: true, opacity: 0.42, roughness: 0.22, side: THREE.DoubleSide, depthWrite: false })
          );
          srMesh.renderOrder = 6;
          srMesh.userData.hideOnCleanCapture = true;
          g.add(srMesh);
          for (let i = 0; i < sides; i++) addSeg(srPts[i], srPts[(i + 1) % sides], COL.amber, 0.034);

          addSeg([dx, h, 0], [dx, 0, 0], COL.emerald, 0.034, true);
          addAng(
            srPts[0],
            uAxis,
            [srPts[1][0] - srPts[0][0], srPts[1][1] - srPts[0][1], srPts[1][2] - srPts[0][2]],
            90,
            { radius: 0.42, color: COL.amber, colorCss: CSS.amber }
          );
          addAng([dx, 0, 0], [-1, 0, 0], [0, 1, 0], 90, { radius: 0.4, color: COL.emerald, colorCss: CSS.emerald });

          drawVarLabel([(bot[0][0] + top[0][0]) / 2 + 0.44, h * 0.54, bot[0][2]], 'a_L', gLen, CSS.rose);
          drawVarLabel([dx + 0.34, h * 0.34, 0], 'h', h, CSS.emerald);
          addLbl([M[0], M[1] + 0.16, Rb + 0.2], 'SR', CSS.amber);
        }

      } else if (isCyl) {
        // Tronco de cilindro recto (corte inclinado superior)
        const r = clamp(p.r || 1.6, 0.9, 3.0);
        const gM = clamp(p.h || 4.2, 2.2, 6.0);
        const gm = clamp(p.a2 > 0 && p.a2 < gM - 0.5 ? p.a2 : gM * 0.46, 0.9, gM - 0.6);
        const eVal = (gM + gm) / 2;
        const segs = 44;
        const verts = [[0, 0, 0], [0, eVal, 0]];
        const tris = [];
        for (let i = 0; i < segs; i++) {
          const t = (i / segs) * PI * 2;
          const x = r * Math.cos(t), z = r * Math.sin(t);
          const yt = eVal + ((gM - gm) / 2) * Math.cos(t);
          verts.push([x, 0, z], [x, yt, z]);
        }
        for (let i = 0; i < segs; i++) {
          const b0 = 2 + 2 * i, t0 = b0 + 1;
          const b1 = 2 + 2 * ((i + 1) % segs), t1 = b1 + 1;
          tris.push([b0, t0, t1], [b0, t1, b1], [0, b1, b0], [1, t0, t1]);
        }
        const cylMesh = new THREE.Mesh(
          buildIndexedGeometry(THREE, verts, tris),
          new THREE.MeshPhysicalMaterial({ color: COL.blue, transparent: true, opacity: 0.22, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false })
        );
        cylMesh.userData.hideOnCleanCapture = true;
        g.add(cylMesh, createGlowingArc(THREE, r, PI * 2, 0.005, COL.blueEdge, 0.028));

        // Borde elíptico superior
        const topRing = [];
        for (let i = 0; i <= segs; i++) {
          const t = (i / segs) * PI * 2;
          topRing.push(new THREE.Vector3(r * Math.cos(t), eVal + ((gM - gm) / 2) * Math.cos(t), r * Math.sin(t)));
        }
        const topLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(topRing),
          new THREE.LineBasicMaterial({ color: COL.amber })
        );
        topLine.userData.isEdgeLine = true;
        g.add(topLine);

        addSeg([r, 0, 0], [r, gM, 0], COL.rose, 0.044);
        addSeg([-r, 0, 0], [-r, gm, 0], COL.cyan, 0.044);
        addSeg([0, 0, 0], [0, eVal, 0], COL.emerald, 0.038, true);
        addSeg([0, 0, 0], [r, 0, 0], COL.amber, 0.034);
        addSeg([-r, gm, 0], [r, gM, 0], COL.amber, 0.024, true);
        addDot([0, eVal, 0], COL.emerald, 0.085);
        addAng([0, 0, 0], [1, 0, 0], [0, 1, 0], 90, { radius: Math.min(0.42, r * 0.35) });

        drawVarLabel([r + 0.42, gM * 0.5, 0], 'g_M', gM, CSS.rose);
        drawVarLabel([-r - 0.42, gm * 0.5, 0], 'g_m', gm, CSS.cyan);
        drawVarLabel([0.36, eVal * 0.56, 0.22], 'e', eVal, CSS.emerald, { symText: 'e = (g_M + g_m)/2' });
        drawVarLabel([r * 0.52, -0.24, 0.16], 'r', r, CSS.amber);

      } else {
        // Tronco de prisma triangular recto (3 aristas verticales a, b, c + base A_B)
        const s = clamp(p.a || 3.0, 1.8, 4.4);
        const Rb = s / Math.sqrt(3);
        const hA = clamp(p.h || 4.2, 2.2, 5.8);
        const hB = clamp(p.a2 > 0 ? p.a2 : hA * 0.72, 1.2, hA - 0.4);
        const hC = clamp(p.c > 0 ? p.c : hA * 0.42, 0.8, hB - 0.3);

        const B0 = [Rb, 0, 0];
        const B1 = [-Rb * 0.5, 0, Rb * Math.sqrt(3) * 0.5];
        const B2 = [-Rb * 0.5, 0, -Rb * Math.sqrt(3) * 0.5];
        const T0 = [B0[0], hA, B0[2]];
        const T1 = [B1[0], hB, B1[2]];
        const T2 = [B2[0], hC, B2[2]];

        const pVerts = [B0, B1, B2, T0, T1, T2];
        const pTris = [
          [0, 1, 2], [3, 5, 4],
          [0, 3, 4], [0, 4, 1],
          [1, 4, 5], [1, 5, 2],
          [2, 5, 3], [2, 3, 0],
        ];
        const prMesh = new THREE.Mesh(
          buildIndexedGeometry(THREE, pVerts, pTris),
          new THREE.MeshPhysicalMaterial({ color: COL.blue, transparent: true, opacity: 0.18, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false })
        );
        prMesh.userData.hideOnCleanCapture = true;
        const baseMesh = new THREE.Mesh(
          buildIndexedGeometry(THREE, [B0, B1, B2], [[0, 1, 2]]),
          new THREE.MeshPhysicalMaterial({ color: COL.emerald, transparent: true, opacity: 0.32, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false })
        );
        baseMesh.position.y = 0.01;
        baseMesh.userData.hideOnCleanCapture = true;
        const topMesh = new THREE.Mesh(
          buildIndexedGeometry(THREE, [T0, T1, T2], [[0, 1, 2]]),
          new THREE.MeshPhysicalMaterial({ color: COL.amber, transparent: true, opacity: 0.34, roughness: 0.22, side: THREE.DoubleSide, depthWrite: false })
        );
        topMesh.userData.hideOnCleanCapture = true;
        g.add(prMesh, baseMesh, topMesh);

        [[B0, B1], [B1, B2], [B2, B0]].forEach(([u, v]) => addSeg(u, v, COL.emerald, 0.032));
        [[T0, T1], [T1, T2], [T2, T0]].forEach(([u, v]) => addSeg(u, v, COL.amber, 0.034));
        addSeg(B0, T0, COL.rose, 0.044);
        addSeg(B1, T1, COL.amber, 0.044);
        addSeg(B2, T2, COL.cyan, 0.044);
        addAng(B0, [B1[0] - B0[0], 0, B1[2] - B0[2]], [0, 1, 0], 90, { radius: 0.42 });

        const areaB = (s * s * Math.sqrt(3)) / 4;
        drawVarLabel([B0[0] + 0.34, hA * 0.5, B0[2]], 'a', hA, CSS.rose);
        drawVarLabel([B1[0] - 0.3, hB * 0.5, B1[2] + 0.3], 'b', hB, CSS.amber);
        drawVarLabel([B2[0] - 0.3, hC * 0.5, B2[2] - 0.3], 'c', hC, CSS.cyan);
        drawVarLabel([0, 0.14, 0], 'A_B', areaB, CSS.emerald, { unit: ' u²' });
      }

    } else if (mode === 'solidos_semejantes') {
      const isCone = /cono/.test(titleLow) || st.solidType === 'cone' || st.solidType === 'cone_frustum';
      const isSliced = /plano paralelo|seccion|cortad/.test(titleLow);
      const k = clamp(Number(raw.k) || 0.62, 0.45, 0.8);
      const h1 = clamp(p.h || 3.8, 2.2, 5.4);
      const r1 = clamp(p.r || 1.6, 1.0, 2.4);

      if (isSliced) {
        // 1 pirámide o cono cortado por un plano paralelo a la base
        const hTop = h1 * k;
        const yCut = h1 - hTop;
        const rTop = r1 * k;

        const addPiece = (rBot, rUp, hSeg, yOff, col, op, edgeCol) => {
          const geo = isCone
            ? new THREE.CylinderGeometry(rUp, rBot, hSeg, 44, 1)
            : new THREE.CylinderGeometry(rUp * Math.SQRT2, rBot * Math.SQRT2, hSeg, 4, 1);
          if (!isCone) geo.rotateY(PI / 4);
          geo.translate(0, yOff + hSeg * 0.5, 0);
          const m = new THREE.Mesh(
            geo,
            new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: op, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false })
          );
          m.userData.hideOnCleanCapture = true;
          g.add(m);
          if (isCone) {
            g.add(createGlowingArc(THREE, rBot, PI * 2, yOff + 0.005, edgeCol, 0.026));
          } else {
            const ln = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 16), new THREE.LineBasicMaterial({ color: edgeCol }));
            ln.userData.isEdgeLine = true;
            g.add(ln);
          }
        };
        addPiece(r1, rTop, yCut, 0, COL.blue, 0.16, COL.blueEdge);
        addPiece(rTop, 0.001, hTop, yCut, COL.amber, 0.34, COL.amber);

        // Plano de corte paralelo resaltado
        if (isCone) {
          const cutDisc = new THREE.Mesh(
            new THREE.CircleGeometry(rTop, 44).rotateX(-PI / 2),
            new THREE.MeshBasicMaterial({ color: COL.emerald, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
          );
          cutDisc.position.y = yCut;
          cutDisc.userData.hideOnCleanCapture = true;
          g.add(cutDisc, createGlowingArc(THREE, rTop, PI * 2, yCut, COL.emerald, 0.034));
        } else {
          const sqCut = [[-rTop, yCut, -rTop], [rTop, yCut, -rTop], [rTop, yCut, rTop], [-rTop, yCut, rTop]];
          const cutM = new THREE.Mesh(
            buildIndexedGeometry(THREE, sqCut, [[0, 1, 2], [0, 2, 3]]),
            new THREE.MeshBasicMaterial({ color: COL.emerald, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
          );
          cutM.userData.hideOnCleanCapture = true;
          g.add(cutM);
          for (let i = 0; i < 4; i++) addSeg(sqCut[i], sqCut[(i + 1) % 4], COL.emerald, 0.034);
        }

        addSeg([0, 0, 0], [0, h1, 0], COL.emerald, 0.032, true);
        addSeg([r1 + 0.55, 0, 0], [r1 + 0.55, h1, 0], COL.blueEdge, 0.024, true);
        addAng([0, 0, 0], [1, 0, 0], [0, 1, 0], 90, { radius: 0.38 });
        addAng([0, yCut, 0], [1, 0, 0], [0, 1, 0], 90, { radius: 0.34 });

        const area2 = isCone ? PI * r1 * r1 : 4 * r1 * r1;
        const area1 = area2 * k * k;
        const vol2 = (area2 * h1) / 3;
        const vol1 = vol2 * k * k * k;

        drawVarLabel([-0.34, yCut + hTop * 0.5, 0], 'h₁', hTop, CSS.amber);
        drawVarLabel([r1 + 0.9, h1 * 0.5, 0], 'h₂', h1, CSS.blue);
        drawVarLabel([rTop + 0.35, yCut + 0.12, 0], 'A₁', area1, CSS.emerald, { unit: ' u²' });
        drawVarLabel([r1 + 0.35, 0.14, 0], 'A₂', area2, CSS.blue, { unit: ' u²' });
        drawVarLabel([-rTop - 0.5, yCut + hTop * 0.45, 0], 'V₁', vol1, CSS.amber, { unit: ' u³' });
        drawVarLabel([-r1 - 0.5, yCut * 0.45, 0], 'V₂', vol2, CSS.cyan, { unit: ' u³' });
        addLbl([0, h1 + 0.55, 0], sym ? 'A₁/A₂ = (h₁/h₂)² · V₁/V₂ = (h₁/h₂)³' : `k=${fmtExact(k)} · k²=${fmtExact(k * k)} · k³=${fmtExact(k * k * k)}`, CSS.emerald);

      } else {
        // 2 pirámides o 2 conos simultáneos (razón lineal, cuadrática y cúbica)
        const h2 = h1 * k;
        const r2 = r1 * k;
        const x1 = -(r1 + r2) * 0.72 - 0.55;
        const x2 = (r1 + r2) * 0.72 + 0.55;

        const addSimilarSolid = (cx, radB, hS, fillCol, edgeCol) => {
          const geo = isCone
            ? new THREE.ConeGeometry(radB, hS, 44, 1)
            : new THREE.ConeGeometry(radB * Math.SQRT2, hS, 4, 1);
          if (!isCone) geo.rotateY(PI / 4);
          geo.translate(cx, hS * 0.5, 0);
          const mesh = new THREE.Mesh(
            geo,
            new THREE.MeshPhysicalMaterial({ color: fillCol, transparent: true, opacity: 0.24, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false })
          );
          mesh.userData.hideOnCleanCapture = true;
          g.add(mesh);

          if (isCone) {
            const baseArc = createGlowingArc(THREE, radB, PI * 2, 0.008, edgeCol, 0.028);
            baseArc.position.x = cx;
            g.add(baseArc);
            addSeg([cx + radB, 0, 0], [cx, hS, 0], edgeCol, 0.026);
            addSeg([cx - radB, 0, 0], [cx, hS, 0], edgeCol, 0.026);
          } else {
            const ln = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 16), new THREE.LineBasicMaterial({ color: edgeCol }));
            ln.userData.isEdgeLine = true;
            g.add(ln);
          }
          addSeg([cx, 0, 0], [cx, hS, 0], COL.emerald, 0.032, true);
          addAng([cx, 0, 0], [1, 0, 0], [0, 1, 0], 90, { radius: Math.min(0.4, radB * 0.35) });
        };

        addSimilarSolid(x1, r1, h1, COL.blue, COL.blueEdge);
        addSimilarSolid(x2, r2, h2, COL.amber, COL.amber);

        const area1 = isCone ? PI * r1 * r1 : 4 * r1 * r1;
        const area2 = area1 * k * k;
        const vol1 = (area1 * h1) / 3;
        const vol2 = vol1 * k * k * k;

        drawVarLabel([x1 - 0.34, h1 * 0.52, 0], 'h₁', h1, CSS.emerald);
        drawVarLabel([x2 - 0.3, h2 * 0.52, 0], 'h₂', h2, CSS.emerald);
        drawVarLabel([x1, -0.32, r1 + 0.15], 'A₁', area1, CSS.blue, { unit: ' u²' });
        drawVarLabel([x2, -0.32, r2 + 0.15], 'A₂', area2, CSS.amber, { unit: ' u²' });
        drawVarLabel([x1 + r1 * 0.65 + 0.2, h1 * 0.46, 0], 'V₁', vol1, CSS.blue, { unit: ' u³' });
        drawVarLabel([x2 + r2 * 0.65 + 0.2, h2 * 0.46, 0], 'V₂', vol2, CSS.amber, { unit: ' u³' });
           addLbl(
          [0, h1 + 0.52, 0],
          sym ? 'A₂/A₁ = (h₂/h₁)² · V₂/V₁ = (h₂/h₁)³' : `k=${fmtExact(k)} · k²=${fmtExact(k * k)} · k³=${fmtExact(k * k * k)}`,
          CSS.emerald
        );
      }
    } else if (mode === 'tri_bisectrices_ang') {
      const ang2D = (v, p1, p2) => {
        const ux = p1[0] - v[0], uy = p1[1] - v[1];
        const vx = p2[0] - v[0], vy = p2[1] - v[1];
        return (Math.acos(clamp((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1), -1, 1)) * 180) / PI;
      };
      const unit2D = (from, to) => {
        const dx = to[0] - from[0], dy = to[1] - from[1];
        const L = Math.hypot(dx, dy) || 1;
        return [dx / L, dy / L];
      };
      const intersect2D = (p1, p2, p3, p4) => {
        const x1 = p1[0], y1 = p1[1], x2 = p2[0], y2 = p2[1];
        const x3 = p3[0], y3 = p3[1], x4 = p4[0], y4 = p4[1];
        const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
        if (Math.abs(den) < 1e-6) return [(x1 + x3) / 2, (y1 + y3) / 2, 0];
        const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
        return [x1 + t * (x2 - x1), y1 + t * (y2 - y1), 0];
      };

      const isAltBis = /altura.*bisectri|bisectri.*altura/.test(titleLow);

      const isDosExt = !isAltBis && /dos bisectrices exteriores/.test(titleLow);
      const isIntExt = !isAltBis && !isDosExt && /interior y exterior/.test(titleLow);
      const thSym = angSym(0, 'θ');

      if (isAltBis) {
        const A = [-2.7, 0, 0], B = [2.7, 0, 0], C = [-1.65, 2.95, 0];
        const H = [C[0], 0, 0];
        const sCA = Math.hypot(A[0] - C[0], A[1] - C[1]);
        const sCB = Math.hypot(B[0] - C[0], B[1] - C[1]);
        const D = [A[0] + (B[0] - A[0]) * (sCA / (sCA + sCB)), 0, 0];

        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.16, 0.036);
        addSeg(C, H, COL.emerald, 0.03, true);
        addSeg(C, D, COL.rose, 0.038);
        addDot(H, COL.emerald, 0.075);
        addDot(D, COL.rose, 0.075);

        const degA = ang2D(A, B, C);
        const degB = ang2D(B, C, A);
        const degX = Math.abs(degA - degB) / 2;
        const a1 = angSym(0, 'α'), a2 = angSym(1, 'β');

        addAng(H, [1, 0, 0], [0, 1, 0], 90, { radius: 0.38 });
        addAng(A, [1, 0, 0], [C[0] - A[0], C[1] - A[1], 0], degA, {
          symbolicText: a1, radius: 0.56, color: COL.amber, colorCss: CSS.amber,
        });
        addAng(B, [-1, 0, 0], [C[0] - B[0], C[1] - B[1], 0], degB, {
          symbolicText: a2, radius: 0.62, color: COL.cyan, colorCss: CSS.cyan,
        });
        addAng(C, [H[0] - C[0], H[1] - C[1], 0], [D[0] - C[0], D[1] - C[1], 0], degX, {
          symbolicText: 'x', radius: 0.92, color: COL.rose, colorCss: CSS.rose,
        });

        addLbl([A[0] - 0.28, -0.24, 0.04], 'A', CSS.blue);
        addLbl([B[0] + 0.28, -0.24, 0.04], 'B', CSS.blue);
        addLbl([C[0], C[1] + 0.3, 0.04], 'C', CSS.blue);
        addLbl([H[0], -0.3, 0.04], 'H', CSS.emerald);
        addLbl([D[0], -0.3, 0.04], 'D', CSS.rose);
        drawVarLabel([0.65, 3.2, 0.04], `x = |${a1} - ${a2}| / 2`, degX, CSS.rose, { numPrefix: 'x', unit: '°' });
      } else {
        const minC = isIntExt ? 44 : 30;
        const degC = clamp(p.angle >= minC && p.angle <= 126 ? p.angle : 64, minC, 126);
        const degA = clamp((180 - degC) * 0.5 + 8, 22, 128);
        const degB = 180 - degC - degA;
        const rA = (degA * PI) / 180, rB = (degB * PI) / 180, rC = (degC * PI) / 180;
        const base0 = isDosExt ? 3.8 : isIntExt ? 3.6 : 5.0;
        const sideB0 = (base0 * Math.sin(rB)) / Math.max(0.2, Math.sin(rC));
        const rawCy = sideB0 * Math.sin(rA);
        const sc = rawCy > 3.6 ? 3.6 / rawCy : 1;
        const base = base0 * sc;
        const yOff = isDosExt ? 2.1 : 0;
        const A = [-base / 2, yOff, 0];
        const B = [base / 2, yOff, 0];
        const C = [A[0] + sideB0 * sc * Math.cos(rA), yOff + rawCy * sc, 0];

        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.16, 0.036);
        addAng(C, [A[0] - C[0], A[1] - C[1], 0], [B[0] - C[0], B[1] - C[1], 0], degC, {
          editableKey: 'angle',
          label: thSym,
          symbolicText: thSym,
          minDeg: minC,
          maxDeg: 126,
          radius: 0.56,
          color: COL.emerald,
          colorCss: CSS.emerald,
        });

        if (isDosExt) {
          const uCA = unit2D(C, A), uCB = unit2D(C, B);
          const Aext = [A[0] + uCA[0] * 1.65, A[1] + uCA[1] * 1.65, 0];
          const Bext = [B[0] + uCB[0] * 1.65, B[1] + uCB[1] * 1.65, 0];
          const dA = [uCA[0] + 1, uCA[1]];
          const dB = [uCB[0] - 1, uCB[1]];
          const E = intersect2D(A, [A[0] + dA[0], A[1] + dA[1], 0], B, [B[0] + dB[0], B[1] + dB[1], 0]);

          addSeg(A, Aext, COL.muted, 0.022, true);
          addSeg(B, Bext, COL.muted, 0.022, true);
          addSeg(A, E, COL.rose, 0.036);
          addSeg(B, E, COL.rose, 0.036);
          addDot(E, COL.rose, 0.088);

          const halfExtA = (180 - degA) / 2;
          const halfExtB = (180 - degB) / 2;
          const degX = 90 - degC / 2;
          addAng(A, [Aext[0] - A[0], Aext[1] - A[1], 0], [E[0] - A[0], E[1] - A[1], 0], halfExtA, {
            symbolicText: 'α', radius: 0.44, color: COL.amber, colorCss: CSS.amber,
          });
          addAng(A, [E[0] - A[0], E[1] - A[1], 0], [1, 0, 0], halfExtA, {
            symbolicText: 'α', radius: 0.54, color: COL.amber, colorCss: CSS.amber,
          });
          addAng(B, [Bext[0] - B[0], Bext[1] - B[1], 0], [E[0] - B[0], E[1] - B[1], 0], halfExtB, {
            symbolicText: 'β', radius: 0.44, color: COL.cyan, colorCss: CSS.cyan,
          });
          addAng(B, [E[0] - B[0], E[1] - B[1], 0], [-1, 0, 0], halfExtB, {
            symbolicText: 'β', radius: 0.54, color: COL.cyan, colorCss: CSS.cyan,
          });
          addAng(E, [A[0] - E[0], A[1] - E[1], 0], [B[0] - E[0], B[1] - E[1], 0], degX, {
            symbolicText: 'x', radius: 0.58, color: COL.rose, colorCss: CSS.rose,
          });

          addLbl([A[0] - 0.34, A[1] + 0.14, 0.04], 'A', CSS.blue);
          addLbl([B[0] + 0.34, B[1] + 0.14, 0.04], 'B', CSS.blue);
          addLbl([C[0], C[1] + 0.3, 0.04], 'C', CSS.emerald);
          addLbl([E[0], E[1] - 0.34, 0.04], 'E', CSS.rose);
          drawVarLabel([E[0], E[1] - 0.72, 0.04], `x = 90° - ${thSym}/2`, degX, CSS.rose, { numPrefix: 'x', unit: '°' });
        } else if (isIntExt) {
          const uAC = unit2D(A, C), uBC = unit2D(B, C);
          const Bext = [B[0] + 2.3, B[1], 0];
          const dA = [uAC[0] + 1, uAC[1]];
          const dB = [uBC[0] + 1, uBC[1]];
          const E = intersect2D(A, [A[0] + dA[0], A[1] + dA[1], 0], B, [B[0] + dB[0], B[1] + dB[1], 0]);

          addSeg(B, Bext, COL.muted, 0.022, true);
          addSeg(A, E, COL.rose, 0.036);
          addSeg(B, E, COL.rose, 0.036);
          addDot(E, COL.rose, 0.088);

          const degX = degC / 2;
          addAng(A, [1, 0, 0], [E[0] - A[0], E[1] - A[1], 0], degA / 2, {
            symbolicText: 'α', radius: 0.54, color: COL.amber, colorCss: CSS.amber,
          });
          addAng(A, [E[0] - A[0], E[1] - A[1], 0], [C[0] - A[0], C[1] - A[1], 0], degA / 2, {
            symbolicText: 'α', radius: 0.64, color: COL.amber, colorCss: CSS.amber,
          });
          addAng(B, [1, 0, 0], [E[0] - B[0], E[1] - B[1], 0], (180 - degB) / 2, {
            symbolicText: 'β', radius: 0.46, color: COL.cyan, colorCss: CSS.cyan,
          });
          addAng(B, [E[0] - B[0], E[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], (180 - degB) / 2, {
            symbolicText: 'β', radius: 0.56, color: COL.cyan, colorCss: CSS.cyan,
          });
          addAng(E, [A[0] - E[0], A[1] - E[1], 0], [B[0] - E[0], B[1] - E[1], 0], degX, {
            symbolicText: 'x', radius: 0.64, color: COL.rose, colorCss: CSS.rose,
          });

          addLbl([A[0] - 0.28, -0.24, 0.04], 'A', CSS.blue);
          addLbl([B[0], -0.3, 0.04], 'B', CSS.blue);
          addLbl([C[0], C[1] + 0.3, 0.04], 'C', CSS.emerald);
          addLbl([E[0] + 0.28, E[1] + 0.22, 0.04], 'E', CSS.rose);
          drawVarLabel([E[0], E[1] + 0.58, 0.04], `x = ${thSym}/2`, degX, CSS.rose, { numPrefix: 'x', unit: '°' });
        } else {
          const sA = Math.hypot(C[0] - B[0], C[1] - B[1]);
          const sB = Math.hypot(C[0] - A[0], C[1] - A[1]);
          const sC = base;
          const per = sA + sB + sC;
          const I = [
            (sA * A[0] + sB * B[0] + sC * C[0]) / per,
            (sA * A[1] + sB * B[1] + sC * C[1]) / per,
            0,
          ];

          addSeg(A, I, COL.rose, 0.036);
          addSeg(B, I, COL.rose, 0.036);
          addDot(I, COL.rose, 0.088);

          const degX = 90 + degC / 2;
          addAng(A, [1, 0, 0], [I[0] - A[0], I[1] - A[1], 0], degA / 2, {
            symbolicText: 'α', radius: 0.52, color: COL.amber, colorCss: CSS.amber,
          });
          addAng(A, [I[0] - A[0], I[1] - A[1], 0], [C[0] - A[0], C[1] - A[1], 0], degA / 2, {
            symbolicText: 'α', radius: 0.62, color: COL.amber, colorCss: CSS.amber,
          });
          addAng(B, [-1, 0, 0], [I[0] - B[0], I[1] - B[1], 0], degB / 2, {
            symbolicText: 'β', radius: 0.52, color: COL.cyan, colorCss: CSS.cyan,
          });
          addAng(B, [I[0] - B[0], I[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], degB / 2, {
            symbolicText: 'β', radius: 0.62, color: COL.cyan, colorCss: CSS.cyan,
          });
          addAng(I, [A[0] - I[0], A[1] - I[1], 0], [B[0] - I[0], B[1] - I[1], 0], degX, {
            symbolicText: 'x', radius: 0.54, color: COL.rose, colorCss: CSS.rose,
          });

          addLbl([A[0] - 0.28, -0.24, 0.04], 'A', CSS.blue);
          addLbl([B[0] + 0.28, -0.24, 0.04], 'B', CSS.blue);
          addLbl([C[0], C[1] + 0.3, 0.04], 'C', CSS.emerald);
               addLbl([I[0], I[1] + 0.3, 0.04], 'I', CSS.rose);
          drawVarLabel([0, -0.52, 0.04], `x = 90° + ${thSym}/2`, degX, CSS.rose, { numPrefix: 'x', unit: '°' });
        }
      }
    } else if (mode === 'tri_tales_inradio') {
      const isThales = /t[h]?ales/.test(titleLow);

      if (isThales) {
        const base = clamp(p.a || 5.2, 2.8, 7.2);
        const hT = clamp(p.h || 3.8, 2.2, 5.2);
        const A = [-base / 2, 0, 0], C = [base / 2, 0, 0], B = [-base * 0.1, hT, 0];
        const t = 0.45;
        const M = [B[0] + (A[0] - B[0]) * t, B[1] + (A[1] - B[1]) * t, 0];
        const N = [B[0] + (C[0] - B[0]) * t, B[1] + (C[1] - B[1]) * t, 0];

        addPoly([A, C, B], COL.blue, COL.blueEdge, 0.14, 0.036);
        addPoly([M, N, B], COL.amber, COL.amber, 0.22, 0.028);
        addSeg(M, N, COL.rose, 0.04);
        addDot(M, COL.rose, 0.08);
        addDot(N, COL.rose, 0.08);
          drawParallelMark(M, N, 1, COL.emerald, 0.16, 0.5);
        drawParallelMark(A, C, 1, COL.emerald, 0.16, 0.5);
        const degA = (Math.atan2(B[1] - A[1], B[0] - A[0]) * 180) / PI;
        addAng(A, [1, 0, 0], [B[0] - A[0], B[1] - A[1], 0], degA, {
          symbolicText: 'α', radius: 0.48, color: COL.emerald, colorCss: CSS.emerald,
        });
        addAng(M, [1, 0, 0], [B[0] - M[0], B[1] - M[1], 0], degA, {
          symbolicText: 'α', radius: 0.44, color: COL.emerald, colorCss: CSS.emerald,
        });


        const segL = (u, v) => Math.hypot(v[0] - u[0], v[1] - u[1]);
        const bm = segL(B, M), ma = segL(M, A), bn = segL(B, N), nc = segL(N, C);
        const useSegs = intentSegs.includes('BM') || intentSegs.includes('MA') || intentSegs.includes('BN');

        addLbl([A[0] - 0.28, -0.24, 0.04], 'A', CSS.blue);
        addLbl([C[0] + 0.28, -0.24, 0.04], 'C', CSS.blue);
        addLbl([B[0], B[1] + 0.3, 0.04], 'B', CSS.blue);
        addLbl([M[0] - 0.32, M[1] + 0.06, 0.04], 'M', CSS.rose);
        addLbl([N[0] + 0.32, N[1] + 0.06, 0.04], 'N', CSS.rose);

        drawVarLabel([(B[0] + M[0]) / 2 - 0.42, (B[1] + M[1]) / 2 + 0.1, 0.04], useSegs ? 'BM' : 'a', bm, CSS.amber, { cands: ['BM', 'a'] });
        drawVarLabel([(M[0] + A[0]) / 2 - 0.42, (M[1] + A[1]) / 2 + 0.06, 0.04], useSegs ? 'MA' : 'b', ma, CSS.blue, { cands: ['MA', 'b'] });
        drawVarLabel([(B[0] + N[0]) / 2 + 0.42, (B[1] + N[1]) / 2 + 0.1, 0.04], useSegs ? 'BN' : 'm', bn, CSS.amber, { cands: ['BN', 'm', 'c'] });
        drawVarLabel([(N[0] + C[0]) / 2 + 0.42, (N[1] + C[1]) / 2 + 0.06, 0.04], useSegs ? 'NC' : 'n', nc, CSS.blue, { cands: ['NC', 'n', 'd'] });
        addLbl([0, -0.46, 0.04], sym ? 'MN ∥ AC · a/b = m/n' : `MN ∥ AC · razón=${fmtExact(bm / ma)}`, CSS.emerald);
      } else {
        const R = clamp(p.r || 2.5, 1.5, 3.8);
        const O = [0, R, 0];
        const ptC = (deg) => {
          const rad = (deg * PI) / 180;
          return [O[0] + R * Math.cos(rad), O[1] + R * Math.sin(rad), 0];
        };
        const A = ptC(-148), B = ptC(-32), C = ptC(128);
        const sA = Math.hypot(C[0] - B[0], C[1] - B[1]);
        const sB = Math.hypot(C[0] - A[0], C[1] - A[1]);
        const sC = Math.hypot(B[0] - A[0], B[1] - A[1]);
        const per = sA + sB + sC;
        const semiP = per / 2;
        const area = 0.5 * sC * Math.abs(C[1] - A[1]);
        const rIn = area / semiP;
        const I = [
          (sA * A[0] + sB * B[0] + sC * C[0]) / per,
          (sA * A[1] + sB * B[1] + sC * C[1]) / per,
          0,
        ];
        const T = [I[0], A[1], 0];
        const dOI = Math.hypot(O[0] - I[0], O[1] - I[1]);

        addCircle2D(O[0], O[1], R, COL.cyan, COL.cyan, 0.07, 0.028);
        addPoly([A, B, C], COL.blue, COL.blueEdge, 0.14, 0.036);
        addCircle2D(I[0], I[1], rIn, COL.amber, COL.amber, 0.2, 0.032);

        addSeg(O, B, COL.cyan, 0.028, true);
        addSeg(I, T, COL.emerald, 0.03, true);
        addSeg(O, I, COL.rose, 0.032);
        addDot(O, COL.cyan, 0.085);
        addDot(I, COL.amber, 0.085);
        addDot(T, COL.emerald, 0.07);
        addAng(T, [1, 0, 0], [0, 1, 0], 90, { radius: Math.min(0.36, rIn * 0.34) });

        addLbl([A[0] - 0.3, A[1] - 0.2, 0.04], 'A', CSS.blue);
        addLbl([B[0] + 0.3, B[1] - 0.2, 0.04], 'B', CSS.blue);
        addLbl([C[0] - 0.24, C[1] + 0.28, 0.04], 'C', CSS.blue);
        addLbl([O[0] + 0.24, O[1] + 0.22, 0.04], 'O', CSS.cyan);
        addLbl([I[0] - 0.26, I[1] + 0.22, 0.04], 'I', CSS.amber);

        drawVarLabel([(O[0] + B[0]) / 2 + 0.28, (O[1] + B[1]) / 2 + 0.16, 0.04], 'R', R, CSS.cyan, { cands: ['R'] });
        drawVarLabel([I[0] + 0.26, (I[1] + T[1]) / 2, 0.04], 'r', rIn, CSS.emerald, { cands: ['r'] });
        drawVarLabel([(O[0] + I[0]) / 2, (O[1] + I[1]) / 2 + 0.28, 0.04], 'OI', dOI, CSS.rose, { cands: ['OI', 'd'] });
        drawVarLabel([(B[0] + C[0]) / 2 + 0.34, (B[1] + C[1]) / 2 + 0.14, 0.04], 'a', sA, CSS.blue);
        drawVarLabel([(A[0] + C[0]) / 2 - 0.36, (A[1] + C[1]) / 2 + 0.1, 0.04], 'b', sB, CSS.blue);
             drawVarLabel([(A[0] + B[0]) / 2, A[1] - 0.32, 0.04], 'c', sC, CSS.blue);
        addLbl([0, R * 2 + 0.42, 0.04], sym ? 'S = p·r = abc/(4R)' : `R=${fmtExact(R)} · r=${fmtExact(rIn)}`, CSS.emerald);
      }
    } else if (mode === 'circ_ext_tangentes') {
      const R = clamp(p.r || 2.1, 1.3, 3.6);
      const texCurExt = String(cfg.tex || st.formulaTex || '').toLowerCase();
      const isSecExt =
        /secante/.test(titleLow) ||
        (/angulo exterior/.test(titleLow) && !/tangente/.test(titleLow) && !/180/.test(texCurExt));
      const xSym = (intent.angleVars && intent.angleVars[0]) || (intent.targetVar === 'x' ? 'x' : angSym(0, 'x'));


      if (isSecExt) {
        const deg = clamp(p.angle > 14 && p.angle < 66 ? p.angle : 34, 14, 64);
        const rad = (deg * PI) / 180;
        const d = R * 2.15;
        const O = [-d * 0.32, R, 0];
        const P = [O[0] + d, R, 0];

        const rayCircle = (dirAng) => {
          const dx = Math.cos(dirAng), dy = Math.sin(dirAng);
          const vx = P[0] - O[0], vy = P[1] - O[1];
          const bQ = 2 * (vx * dx + vy * dy);
          const cQ = vx * vx + vy * vy - R * R;
          const disc = Math.sqrt(Math.max(1e-4, bQ * bQ - 4 * cQ));
          const t1 = (-bQ - disc) / 2, t2 = (-bQ + disc) / 2;
          return [
            [P[0] + t1 * dx, P[1] + t1 * dy, 0],
            [P[0] + t2 * dx, P[1] + t2 * dy, 0],
          ];
        };

        const [B, A] = rayCircle(PI - rad * 0.56);
        const [D, C] = rayCircle(PI + rad * 0.44);
        const angA = Math.atan2(A[1] - O[1], A[0] - O[0]);
        const angB = Math.atan2(B[1] - O[1], B[0] - O[0]);
        const angC = Math.atan2(C[1] - O[1], C[0] - O[0]);
        const angD = Math.atan2(D[1] - O[1], D[0] - O[0]);
        const sweepBD = ((angB - angD) % (2 * PI) + 2 * PI) % (2 * PI);
        const sweepAC = ((angC - angA) % (2 * PI) + 2 * PI) % (2 * PI);
        const degBD = (sweepBD * 180) / PI;
        const degAC = (sweepAC * 180) / PI;

        addCircle2D(O[0], O[1], R, COL.blue, COL.blueEdge, 0.12, 0.032);
        addCircle2D(O[0], O[1], R + 0.02, COL.amber, COL.amber, 0, 0.052, angA, sweepAC);
        addCircle2D(O[0], O[1], R + 0.02, COL.cyan, COL.cyan, 0, 0.052, angD, sweepBD);
        addSeg(P, A, COL.amber, 0.036);
        addSeg(P, C, COL.cyan, 0.036);
        [A, B, C, D, P].forEach((pt, idx) => addDot(pt, idx === 4 ? COL.rose : COL.amber, 0.075));

        addAng(P, [A[0] - P[0], A[1] - P[1], 0], [C[0] - P[0], C[1] - P[1], 0], deg, {
          editableKey: 'angle', label: xSym, symbolicText: xSym, minDeg: 14, maxDeg: 64, radius: Math.min(R * 0.55, d * 0.28),
          color: COL.rose, colorCss: CSS.rose,
        });

        const midAC = angA + sweepAC * 0.5;
        const midBD = angD + sweepBD * 0.5;
        addLbl([O[0] + Math.cos(midAC) * (R + 0.46), O[1] + Math.sin(midAC) * (R + 0.46), 0.04], sym ? 'α' : `α=${fmtExact(degAC)}°`, CSS.amber, 'angle');
        addLbl([O[0] + Math.cos(midBD) * (R - 0.46), O[1] + Math.sin(midBD) * (R - 0.46), 0.04], sym ? 'β' : `β=${fmtExact(degBD)}°`, CSS.cyan, 'angle');
        addLbl([A[0] - 0.28, A[1] + 0.22, 0.04], 'A', CSS.amber);
        addLbl([B[0] + 0.16, B[1] + 0.26, 0.04], 'B', CSS.amber);
        addLbl([C[0] - 0.28, C[1] - 0.24, 0.04], 'C', CSS.cyan);
        addLbl([D[0] + 0.16, D[1] - 0.28, 0.04], 'D', CSS.cyan);
        addLbl([P[0] + 0.28, P[1], 0.04], 'P', CSS.rose);
        addLbl([O[0], R * 2 + 0.45, 0.04], sym ? `${xSym} = (α - β)/2` : `${xSym} = ${fmtExact(deg)}°`, CSS.emerald, 'angle');
      } else {
        const deg = clamp(p.angle > 22 && p.angle < 148 ? p.angle : 62, 24, 146);
        const halfRad = ((deg * 0.5) * PI) / 180;
        const d = R / Math.sin(halfRad);
        const gamma = PI / 2 - halfRad;
        const O = [-d * 0.32, R, 0];
        const P = [O[0] + d, R, 0];
        const A = [O[0] + R * Math.cos(gamma), O[1] + R * Math.sin(gamma), 0];
        const B = [O[0] + R * Math.cos(gamma), O[1] - R * Math.sin(gamma), 0];
        const tLen = Math.hypot(P[0] - A[0], P[1] - A[1]);
        const betaDeg = 180 - deg;
        const bSym = angSym(1, 'β');

        addCircle2D(O[0], O[1], R, COL.blue, COL.blueEdge, 0.12, 0.032);
        addCircle2D(O[0], O[1], R + 0.02, COL.cyan, COL.cyan, 0, 0.052, -gamma, 2 * gamma);
        addSeg(P, A, COL.amber, 0.038);
        addSeg(P, B, COL.amber, 0.038);
        addSeg(O, A, COL.emerald, 0.026, true);
        addSeg(O, B, COL.emerald, 0.026, true);
        addSeg(O, P, COL.muted, 0.018, true);
        drawEqualTick(P, A, 1, COL.emerald, 0.2);
        drawEqualTick(P, B, 1, COL.emerald, 0.2);
        [O, A, B, P].forEach((pt, idx) => addDot(pt, idx === 3 ? COL.rose : COL.amber, 0.08));

        const sqR = Math.min(0.4, R * 0.22);
        addAng(A, [O[0] - A[0], O[1] - A[1], 0], [P[0] - A[0], P[1] - A[1], 0], 90, { radius: sqR });
        addAng(B, [O[0] - B[0], O[1] - B[1], 0], [P[0] - B[0], P[1] - B[1], 0], 90, { radius: sqR });
        addAng(P, [A[0] - P[0], A[1] - P[1], 0], [B[0] - P[0], B[1] - P[1], 0], deg, {
          editableKey: 'angle', label: xSym, symbolicText: xSym, minDeg: 24, maxDeg: 146, radius: Math.min(R * 0.56, tLen * 0.34),
          color: COL.rose, colorCss: CSS.rose,
        });

        addLbl([O[0] - 0.28, O[1] - 0.24, 0.04], 'O', CSS.blue);
        addLbl([A[0], A[1] + 0.32, 0.04], 'A', CSS.amber);
        addLbl([B[0], B[1] - 0.32, 0.04], 'B', CSS.amber);
        addLbl([P[0] + 0.3, P[1], 0.04], 'P', CSS.rose);
        drawVarLabel([(O[0] + A[0]) / 2 - 0.26, (O[1] + A[1]) / 2 + 0.14, 0.04], 'R', R, CSS.emerald, { cands: ['R', 'r'] });
        drawVarLabel([(P[0] + A[0]) / 2 + 0.24, (P[1] + A[1]) / 2 + 0.32, 0.04], 'PA', tLen, CSS.amber, { cands: ['PA', 't'] });
        drawVarLabel([(P[0] + B[0]) / 2 + 0.24, (P[1] + B[1]) / 2 - 0.32, 0.04], 'PB', tLen, CSS.amber, { cands: ['PB', 't'] });
             addLbl([O[0] + R + 0.36, O[1] + 0.28, 0.04], sym ? bSym : `${bSym}=${fmtExact(betaDeg)}°`, CSS.cyan, 'angle');
        addLbl([O[0] + d * 0.35, R * 2 + 0.45, 0.04], sym ? `PA = PB · ${xSym} + ${bSym} = 180°` : `PA=PB=${fmtExact(tLen)} · ${fmtExact(deg)}°+${fmtExact(betaDeg)}°=180°`, CSS.emerald);
      }
    } else if (mode === 'cuad_especial') {
      const ang2D = (v, p1, p2) => {
        const ux = p1[0] - v[0], uy = p1[1] - v[1];
        const vx = p2[0] - v[0], vy = p2[1] - v[1];
        return (Math.acos(clamp((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1), -1, 1)) * 180) / PI;
      };
      const unit2D = (from, to) => {
        const dx = to[0] - from[0], dy = to[1] - from[1];
        const L = Math.hypot(dx, dy) || 1;
        return [dx / L, dy / L];
      };
      const intersect2D = (p1, p2, p3, p4) => {
        const x1 = p1[0], y1 = p1[1], x2 = p2[0], y2 = p2[1];
        const x3 = p3[0], y3 = p3[1], x4 = p4[0], y4 = p4[1];
        const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
        if (Math.abs(den) < 1e-6) return [(x1 + x3) / 2, (y1 + y3) / 2, 0];
        const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
        return [x1 + t * (x2 - x1), y1 + t * (y2 - y1), 0];
      };
      const mid2D = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, 0];
      const segL = (u, v) => Math.hypot(v[0] - u[0], v[1] - u[1]);

      const isVarignon = /varignon/.test(titleLow);
      const isEulerQ = !isVarignon && /euler/.test(titleLow);
      const isConsec = !isVarignon && !isEulerQ && /consecutiv/.test(titleLow);

      if (isVarignon) {
        const A = [-2.5, 0.1, 0], B = [2.4, 0, 0], C = [1.85, 3.15, 0], D = [-1.9, 2.55, 0];
        const M = mid2D(A, B), N = mid2D(B, C), P = mid2D(C, D), Q = mid2D(D, A);

        addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.12, 0.034);
        addPoly([M, N, P, Q], COL.amber, COL.amber, 0.28, 0.036);
        addSeg(A, C, COL.muted, 0.02, true);
        addSeg(B, D, COL.muted, 0.02, true);

        drawEqualTick(A, M, 1, COL.emerald, 0.18); drawEqualTick(M, B, 1, COL.emerald, 0.18);
        drawEqualTick(B, N, 2, COL.cyan, 0.18); drawEqualTick(N, C, 2, COL.cyan, 0.18);
        drawEqualTick(C, P, 3, COL.rose, 0.16); drawEqualTick(P, D, 3, COL.rose, 0.16);
        drawEqualTick(D, Q, 1, COL.violet, 0.18); drawEqualTick(Q, A, 1, COL.violet, 0.18);
        drawParallelMark(P, Q, 1, COL.emerald, 0.15, 0.5);
        drawParallelMark(M, N, 1, COL.emerald, 0.15, 0.5);

        const areaQuad = computePolygonArea3D([A, B, C, D]);
        [[A, 'A', -0.28, -0.22], [B, 'B', 0.28, -0.22], [C, 'C', 0.26, 0.26], [D, 'D', -0.28, 0.24]].forEach(([pt, nm, ox, oy]) => {
          addLbl([pt[0] + ox, pt[1] + oy, 0.04], nm, CSS.blue);
        });
        [[M, 'M', 0, -0.3], [N, 'N', 0.3, 0.04], [P, 'P', 0, 0.3], [Q, 'Q', -0.32, 0.06]].forEach(([pt, nm, ox, oy]) => {
          addDot(pt, COL.amber, 0.08);
          addLbl([pt[0] + ox, pt[1] + oy, 0.04], nm, CSS.amber);
        });
        drawVarLabel([0, 1.5, 0.04], '2pMNPQ', areaQuad / 2, CSS.amber, { symText: '2pMNPQ = AC + BD', unit: ' u²' });
      } else if (isEulerQ) {
        const A = [-2.6, 0, 0], B = [2.6, 0.2, 0], C = [0.8, 3.5, 0], D = [-2.2, 1.8, 0];
        const M = mid2D(A, C), N = mid2D(B, D);
        const a = segL(A, B), b = segL(B, C), c = segL(C, D), d = segL(D, A);
        const d1 = segL(A, C), d2 = segL(B, D), xLen = segL(M, N);

        addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.14, 0.036);
        addSeg(A, C, COL.cyan, 0.026, true);
        addSeg(B, D, COL.violet, 0.026, true);
        addSeg(M, N, COL.rose, 0.046);
        drawEqualTick(A, M, 1, COL.cyan, 0.14); drawEqualTick(M, C, 1, COL.cyan, 0.14);
        drawEqualTick(B, N, 2, COL.violet, 0.14); drawEqualTick(N, D, 2, COL.violet, 0.14);
        addDot(M, COL.rose, 0.085);
        addDot(N, COL.rose, 0.085);

        [[A, 'A', -0.28, -0.22], [B, 'B', 0.28, -0.22], [C, 'C', 0.28, 0.24], [D, 'D', -0.28, 0.24]].forEach(([pt, nm, ox, oy]) => {
          addLbl([pt[0] + ox, pt[1] + oy, 0.04], nm, CSS.blue);
        });
        addLbl([M[0] - 0.28, M[1] + 0.24, 0.04], 'M', CSS.rose);
        addLbl([N[0] + 0.28, N[1] - 0.24, 0.04], 'N', CSS.rose);

        drawVarLabel([(A[0] + B[0]) / 2, -0.28, 0.04], 'a', a, CSS.blue);
        drawVarLabel([(B[0] + C[0]) / 2 + 0.36, (B[1] + C[1]) / 2, 0.04], 'b', b, CSS.blue);
        drawVarLabel([(C[0] + D[0]) / 2 - 0.1, (C[1] + D[1]) / 2 + 0.32, 0.04], 'c', c, CSS.blue);
        drawVarLabel([(D[0] + A[0]) / 2 - 0.36, (D[1] + A[1]) / 2 + 0.06, 0.04], 'd', d, CSS.blue);
        drawVarLabel([M[0] - 0.85, M[1] - 0.56, 0.04], 'd₁', d1, CSS.cyan, { cands: ['d₁', 'AC', 'm'] });
        drawVarLabel([N[0] + 0.85, N[1] - 0.42, 0.04], 'd₂', d2, CSS.violet, { cands: ['d₂', 'BD', 'n'] });
        drawVarLabel([(M[0] + N[0]) / 2 + 0.18, (M[1] + N[1]) / 2 + 0.26, 0.04], 'x', xLen, CSS.rose, { cands: ['x', 'MN'] });
        addLbl([0, 3.92, 0.04], sym ? 'a² + b² + c² + d² = d₁² + d₂² + 4x²' : `MN = ${fmtExact(xLen)}`, CSS.emerald);
      } else if (isConsec) {
        const A = [-2.5, 0, 0], B = [2.5, 0, 0], C = [1.8, 3.35, 0], D = [-2.1, 2.75, 0];
        const uAB = unit2D(A, B), uAD = unit2D(A, D);
        const uBA = unit2D(B, A), uBC = unit2D(B, C);
        const dA = [uAB[0] + uAD[0], uAB[1] + uAD[1]];
        const dB = [uBA[0] + uBC[0], uBA[1] + uBC[1]];
        const P = intersect2D(A, [A[0] + dA[0], A[1] + dA[1], 0], B, [B[0] + dB[0], B[1] + dB[1], 0]);

        addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.15, 0.036);
        addSeg(A, P, COL.rose, 0.036);
        addSeg(B, P, COL.rose, 0.036);
        addDot(P, COL.rose, 0.088);

        const degA = ang2D(A, B, D), degB = ang2D(B, C, A);
        const degC = ang2D(C, D, B), degD = ang2D(D, A, C);
        const degX = (degC + degD) / 2;
        const thSym = angSym(0, 'θ'), omSym = angSym(1, 'ω');

        addAng(A, [1, 0, 0], [P[0] - A[0], P[1] - A[1], 0], degA / 2, { symbolicText: 'α', radius: 0.48, color: COL.amber, colorCss: CSS.amber });
        addAng(A, [P[0] - A[0], P[1] - A[1], 0], [D[0] - A[0], D[1] - A[1], 0], degA / 2, { symbolicText: 'α', radius: 0.58, color: COL.amber, colorCss: CSS.amber });
        addAng(B, [-1, 0, 0], [P[0] - B[0], P[1] - B[1], 0], degB / 2, { symbolicText: 'β', radius: 0.48, color: COL.cyan, colorCss: CSS.cyan });
        addAng(B, [P[0] - B[0], P[1] - B[1], 0], [C[0] - B[0], C[1] - B[1], 0], degB / 2, { symbolicText: 'β', radius: 0.58, color: COL.cyan, colorCss: CSS.cyan });
        addAng(C, [D[0] - C[0], D[1] - C[1], 0], [B[0] - C[0], B[1] - C[1], 0], degC, { symbolicText: thSym, radius: 0.52, color: COL.emerald, colorCss: CSS.emerald });
        addAng(D, [A[0] - D[0], A[1] - D[1], 0], [C[0] - D[0], C[1] - D[1], 0], degD, { symbolicText: omSym, radius: 0.52, color: COL.violet, colorCss: CSS.violet });
        addAng(P, [A[0] - P[0], A[1] - P[1], 0], [B[0] - P[0], B[1] - P[1], 0], degX, { symbolicText: 'x', radius: 0.54, color: COL.rose, colorCss: CSS.rose });

        addLbl([A[0] - 0.28, -0.24, 0.04], 'A', CSS.blue);
        addLbl([B[0] + 0.28, -0.24, 0.04], 'B', CSS.blue);
        addLbl([C[0] + 0.26, C[1] + 0.26, 0.04], 'C', CSS.emerald);
        addLbl([D[0] - 0.28, D[1] + 0.24, 0.04], 'D', CSS.violet);
        addLbl([P[0], P[1] + 0.3, 0.04], 'P', CSS.rose);
        drawVarLabel([0, -0.5, 0.04], `x = (${thSym} + ${omSym})/2`, degX, CSS.rose, { numPrefix: 'x', unit: '°' });
      } else {
        const A = [-2.6, 0.2, 0], B = [2.5, 0, 0], C = [2.1, 3.3, 0], D = [-0.3, 3.0, 0];
        const uAB = unit2D(A, B), uAD = unit2D(A, D);
        const uCB = unit2D(C, B), uCD = unit2D(C, D);
        const dA = [uAB[0] + uAD[0], uAB[1] + uAD[1]];
        const dC = [uCB[0] + uCD[0], uCB[1] + uCD[1]];
        const P = intersect2D(A, [A[0] + dA[0], A[1] + dA[1], 0], C, [C[0] + dC[0], C[1] + dC[1], 0]);
        const uAP = unit2D(A, P);
        const Pext = [P[0] + uAP[0] * 1.15, P[1] + uAP[1] * 1.15, 0];

        addPoly([A, B, C, D], COL.blue, COL.blueEdge, 0.15, 0.036);
        addSeg(A, Pext, COL.amber, 0.036);
        addSeg(C, P, COL.rose, 0.036);
        addDot(P, COL.rose, 0.088);

        const degA = ang2D(A, B, D), degB = ang2D(B, C, A);
        const degC = ang2D(C, D, B), degD = ang2D(D, A, C);
        const degX = Math.abs(degD - degB) / 2;
        const thSym = angSym(0, 'θ'), omSym = angSym(1, 'ω');

        addAng(A, [B[0] - A[0], B[1] - A[1], 0], [P[0] - A[0], P[1] - A[1], 0], degA / 2, { symbolicText: 'α', radius: 0.56, color: COL.amber, colorCss: CSS.amber });
        addAng(A, [P[0] - A[0], P[1] - A[1], 0], [D[0] - A[0], D[1] - A[1], 0], degA / 2, { symbolicText: 'α', radius: 0.66, color: COL.amber, colorCss: CSS.amber });
        addAng(C, [D[0] - C[0], D[1] - C[1], 0], [P[0] - C[0], P[1] - C[1], 0], degC / 2, { symbolicText: 'β', radius: 0.48, color: COL.cyan, colorCss: CSS.cyan });
        addAng(C, [P[0] - C[0], P[1] - C[1], 0], [B[0] - C[0], B[1] - C[1], 0], degC / 2, { symbolicText: 'β', radius: 0.58, color: COL.cyan, colorCss: CSS.cyan });
        addAng(D, [A[0] - D[0], A[1] - D[1], 0], [C[0] - D[0], C[1] - D[1], 0], degD, { symbolicText: thSym, radius: 0.48, color: COL.violet, colorCss: CSS.violet });
        addAng(B, [C[0] - B[0], C[1] - B[1], 0], [A[0] - B[0], A[1] - B[1], 0], degB, { symbolicText: omSym, radius: 0.52, color: COL.emerald, colorCss: CSS.emerald });
        addAng(P, [Pext[0] - P[0], Pext[1] - P[1], 0], [C[0] - P[0], C[1] - P[1], 0], degX, { symbolicText: 'x', radius: 0.72, color: COL.rose, colorCss: CSS.rose });

        addLbl([A[0] - 0.28, A[1] - 0.22, 0.04], 'A', CSS.blue);
        addLbl([B[0] + 0.28, -0.22, 0.04], 'B', CSS.emerald);
        addLbl([C[0] + 0.26, C[1] + 0.24, 0.04], 'C', CSS.blue);
        addLbl([D[0] - 0.16, D[1] + 0.3, 0.04], 'D', CSS.violet);
        addLbl([P[0] - 0.28, P[1] + 0.22, 0.04], 'P', CSS.rose);
        drawVarLabel([0, -0.5, 0.04], `x = |${thSym} - ${omSym}| / 2`, degX, CSS.rose, { numPrefix: 'x', unit: '°' });
      }
    }

    } catch (err) {





      console.warn('buildFormulaScene respaldo seguro:', err);
      disposeObject3D(formulaExtrasGroup);
      formulaExtrasGroup.clear();
      formulaExtraLabels = [];
      formulaExtraAngles = [];
      st.formulaSceneMode = null;
      formulaSceneHidesBase = false;
      formulaSceneIsPlanar = false;
      if (solidsGroup) solidsGroup.visible = !st.hideBaseSolid;
      if (formulaExtrasGroup) formulaExtrasGroup.visible = !st.hideBaseSolid;
      return null;

    }

    groundCurrentSceneOnGrid();
    return mode;
  }


  /* ==================== API PÚBLICA PARA EJERCICIOS Y FÓRMULAS ==================== */

  function applyGraphPayload(payload, forceSwitchTab = true, skipFormulaScene = false) {
    closeSizeEditor();
    if (vertexDrag) endVertexDrag();
    clearFormulaScene();
    st.selectedGeoVolId = null;
    hideSnapPreview();
    rebuildVertexHandles();

    const cfg = payload && typeof payload === 'object' ? payload : {};
    const rawKey = cfg.graphKey || cfg.solidType || cfg.type || null;
    let resolvedType = resolveGraphKey(rawKey);
    const rawParams = cfg.params && typeof cfg.params === 'object' ? { ...cfg.params } : null;

    // Si llega esfera con hCap, usar casquete esférico (spherical_cap)
    if (resolvedType === 'sphere' && rawParams) {
      const capVal = rawParams.hCap ?? rawParams.alturaCasquete ?? rawParams.h_cap;
      if (capVal !== undefined && capVal !== null && Number(capVal) > 0) {
        resolvedType = 'spherical_cap';
      }
    }

    const hasInscribed = Boolean(cfg.inscribedPresetId);

    // Limpiar geometría plana previa antes de dibujar sólido 3D (y viceversa)
    st.hideBaseSolid = false;
    currentXYSpec = null;

    st.formulaTitle = cfg.title ? String(cfg.title) : null;
    st.formulaLabels = cfg.labels || null;
    st.formulaRawParams = rawParams;
    st.formulaBannerDismissed = !(st.formulaTitle || rawParams);
    st.formulaTex = cfg.tex ? String(cfg.tex) : null;
    st.formulaCat = cfg.cat ? String(cfg.cat) : null;
    st.formulaExplanation = cfg.explanation ? String(cfg.explanation).trim() : null;
    st.formulaProof = cfg.proof ? String(cfg.proof).trim() : null;
    st.formulaTips = cfg.tips ? String(cfg.tips).trim() : null;
    st.formulaCardDismissed = !st.formulaTex;
    st.formulaCardMinimized = false;
    if (st.formulaTex) formulaCardPos = null;
    st.insightOpen.proof = false;
    st.insightOpen.check = false;


   // Analizar intención simbólica de la fórmula (variables, ángulos, segmentos, trigonometría)
    currentFormulaIntent = analyzeFormula(cfg);
    st.symbolicMode =
      cfg.symbolic !== undefined
        ? Boolean(cfg.symbolic)
        : cfg.preferSymbolic !== undefined
        ? Boolean(cfg.preferSymbolic)
        : Boolean(cfg.fromFormula && st.formulaTex);


    // Restablecer modo interior si la nueva escena no lo solicita explícitamente
    st.interiorMode = cfg.sceneMode === 'interior';
    if (cfg.sceneMode === 'solid' || cfg.sceneMode === 'xray' || cfg.sceneMode === 'wireframe') {
      st.renderMode = cfg.sceneMode;
    }

    if (hasInscribed) {
      const preset = INSCRIBED_PRESETS.find((x) => x.id === cfg.inscribedPresetId) || INSCRIBED_PRESETS[0];
      st.inscribedMode = true;
      st.inscribedPresetId = preset.id;
      st.innerScale = 1;
      st.innerOffsetY = 0;
      st.highlightFeature = null;
      st.params = extractMappedParams(preset.outerType, rawParams);
    } else {
      let safeType = resolvedType;
      if (!safeType && currentFormulaIntent) {
        const iv = currentFormulaIntent.vars || [];
        const rt = currentFormulaIntent.rawText || '';
        if (currentFormulaIntent.hasTrig || /triangul/.test(rt)) safeType = 'xy_triangulo_oblicuo';
        else if (/circul|circunf|radio/.test(rt) || iv.includes('R') || iv.includes('r')) safeType = 'xy_circunferencia';
        else if (/trapecio/.test(rt) || (iv.includes('B') && iv.includes('b'))) safeType = 'xy_trapecio';
        else if (/poligon/.test(rt) || iv.includes('n')) safeType = 'xy_poligono';
        else safeType = 'cube';
      }
      safeType = safeType || 'cube';
      st.inscribedMode = false;
      st.solidType = safeType;
      st.highlightFeature = XY_PLANE_TYPES.has(safeType) ? null : (cfg.highlightFeature || cfg.feature || null);
      st.params = extractMappedParams(safeType, rawParams);
    }

    if (cfg.tex || cfg.labels || rawParams || cfg.graphKey || cfg.sceneMode) {
      st.showSizes = true;
    }

    if (forceSwitchTab && cfg.stayOnTab !== true) {
      if (typeof GeoApp.setTab === 'function') GeoApp.setTab('viewer');
    }

     rebuildSolids();
    if (!skipFormulaScene && !st.inscribedMode && cfg.sceneMode !== 'base') {
      const targetMode =
        cfg.sceneMode && ALL_FORMULA_MODES.has(cfg.sceneMode)
          ? cfg.sceneMode
          : inferFormulaSceneMode(cfg, currentFormulaIntent);
      if (targetMode) buildFormulaScene(cfg, targetMode);
    }


    rebuildSizeLabels();
    renderDimsSliders(true);
    updateUI();

    const isXY =
      !st.inscribedMode &&
      (formulaSceneIsPlanar || XY_PLANE_TYPES.has(st.solidType) || cfg.sceneMode === '2d' || cfg.sceneMode === 'planar');

    requestAnimationFrame(() => {
      resizeRenderer();
      frameCameraForCurrentSolid(isXY);
    });
  }

  function syncFromExercise(payload) {
    try {
      const cfg = payload && typeof payload === 'object' ? { ...payload, fromFormula: false } : { fromFormula: false };
      applyGraphPayload(cfg, true, false);
    } catch (err) {
      console.warn('syncFromExercise respaldo:', err);
      applyGraphPayload({ graphKey: 'cubo', fromFormula: false }, true, false);
    }
  }

  function jumpToFormula(payloadOrSolid, feature) {
    try {
      const payload =
        payloadOrSolid && typeof payloadOrSolid === 'object'
          ? { fromFormula: true, ...payloadOrSolid }
          : { graphKey: payloadOrSolid, highlightFeature: feature || null, fromFormula: true };
      applyGraphPayload(payload, true, false);
    } catch (err) {
      console.warn('jumpToFormula respaldo:', err);
      applyGraphPayload({ graphKey: 'cubo', fromFormula: true }, true, false);
    }
  }

  /* ==================== INICIALIZACIÓN ==================== */

  function initThreeEngine() {
    THREE = window.THREE;
    if (!THREE || !dom.threeContainer) {
      if (dom.threeLoading) dom.threeLoading.classList.add('hidden');
      if (dom.threeError) dom.threeError.classList.remove('hidden');
      return;
    }

    const container = dom.threeContainer;
    scene = new THREE.Scene();
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 500;
    camera = new THREE.PerspectiveCamera(40, width / height, 0.05, MIN_CAMERA_FAR);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    Object.assign(renderer.domElement.style, { display: 'block', width: '100%', height: '100%', touchAction: 'none' });
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    if (dom.threeLoading) dom.threeLoading.classList.add('hidden');
    if (dom.threeError) dom.threeError.classList.add('hidden');

    scene.add(new THREE.HemisphereLight(0xf8fafc, 0x334155, 0.65), new THREE.AmbientLight(0xffffff, 0.35));
    const key = new THREE.DirectionalLight(0xffffff, 0.85); key.position.set(7, 13, 9);
    const fill = new THREE.DirectionalLight(0xbae6fd, 0.42); fill.position.set(-9, 6, -7);
    const rim = new THREE.DirectionalLight(0xfef3c7, 0.24); rim.position.set(0, -6, -9);
    scene.add(key, fill, rim);

    helpersGroup = new THREE.Group();
    solidsGroup = new THREE.Group();
    formulaExtrasGroup = new THREE.Group();
    geoGroup = new THREE.Group();
    handlesGroup = new THREE.Group();
    handlesGroup.visible = false;
    anglesGroup = new THREE.Group();
    anglesGroup.visible = false;
    snapMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, depthTest: false, transparent: true, opacity: 0.95 })
    );
    snapMesh.visible = false;
    snapMesh.renderOrder = 30;
    scene.add(helpersGroup, solidsGroup, formulaExtrasGroup, geoGroup, handlesGroup, anglesGroup, snapMesh);

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => resizeRenderer()).observe(container);
    } else {
      window.addEventListener('resize', resizeRenderer);
    }

    updateSceneBackground();
    rebuildHelpers();
    rebuildSolids();
    rebuildGeoGroup();
    rebuildSizeLabels();

    const projVec = new THREE.Vector3();
    const camDirVec = new THREE.Vector3();
    let animFrameId = 0;

    const shouldRender3D = () => {
      const tab = GeoApp.state?.activeTab;
      if (tab === 'home' || tab === 'exercises' || tab === 'formulas') return false;
      if (tab === 'notebook' && GeoApp.state?.notebookExpanded) return false;
      return !document.hidden;
    };

    const animate = () => {
      animFrameId = 0;
      if (!shouldRender3D()) return;
      animFrameId = requestAnimationFrame(animate);
      if (controls.enabled && !vertexDrag) {
        const damp = 0.14;
        if (!Number.isFinite(orbit.desiredSpherical.radius)) orbit.desiredSpherical.radius = 8.6;
        if (!Number.isFinite(orbit.desiredSpherical.theta)) orbit.desiredSpherical.theta = Math.PI / 4;
        if (!Number.isFinite(orbit.desiredSpherical.phi)) orbit.desiredSpherical.phi = Math.PI / 3;
        if (!Number.isFinite(orbit.desiredTarget.x)) orbit.desiredTarget.x = 0;
        if (!Number.isFinite(orbit.desiredTarget.y)) orbit.desiredTarget.y = 1.5;
        if (!Number.isFinite(orbit.desiredTarget.z)) orbit.desiredTarget.z = 0;

        orbit.spherical.radius += (orbit.desiredSpherical.radius - orbit.spherical.radius) * damp;
        orbit.spherical.theta += (orbit.desiredSpherical.theta - orbit.spherical.theta) * damp;
        orbit.spherical.phi += (orbit.desiredSpherical.phi - orbit.spherical.phi) * damp;
        orbit.target.x += (orbit.desiredTarget.x - orbit.target.x) * damp;
        orbit.target.y += (orbit.desiredTarget.y - orbit.target.y) * damp;
        orbit.target.z += (orbit.desiredTarget.z - orbit.target.z) * damp;

        const sinPhi = Math.sin(orbit.spherical.phi);
        camera.position.set(
          orbit.target.x + orbit.spherical.radius * sinPhi * Math.sin(orbit.spherical.theta),
          orbit.target.y + orbit.spherical.radius * Math.cos(orbit.spherical.phi),
          orbit.target.z + orbit.spherical.radius * sinPhi * Math.cos(orbit.spherical.theta)
        );
        camera.lookAt(orbit.target.x, orbit.target.y, orbit.target.z);
      }
      renderer.render(scene, camera);

      if (st.showSizes && projectedLabelItems.length) {
        const w = container.clientWidth || 1;
        const h = container.clientHeight || 1;
        camera.getWorldDirection(camDirVec);

        for (let i = 0; i < projectedLabelItems.length; i++) {
          const item = projectedLabelItems[i];
          if (
            !item ||
            !item.el ||
            !Array.isArray(item.pos) ||
            !Number.isFinite(item.pos[0]) ||
            !Number.isFinite(item.pos[1]) ||
            !Number.isFinite(item.pos[2])
          ) {
            if (item && item.el && item._vis !== false) {
              item.el.style.display = 'none';
              item._vis = false;
            }
            continue;
          }

          const toPtX = item.pos[0] - camera.position.x;
          const toPtY = item.pos[1] - camera.position.y;
          const toPtZ = item.pos[2] - camera.position.z;
          const dotCam = toPtX * camDirVec.x + toPtY * camDirVec.y + toPtZ * camDirVec.z;
          if (dotCam <= 0) {
            if (item._vis !== false) {
              item.el.style.display = 'none';
              item._vis = false;
            }
            continue;
          }

          projVec.set(item.pos[0], item.pos[1], item.pos[2]).project(camera);
          if (
            !Number.isFinite(projVec.x) ||
            !Number.isFinite(projVec.y) ||
            !Number.isFinite(projVec.z) ||
            projVec.z > 1 ||
            projVec.z < -1 ||
            Math.abs(projVec.x) > 1 ||
            Math.abs(projVec.y) > 1
          ) {
            if (item._vis !== false) {
              item.el.style.display = 'none';
              item._vis = false;
            }
            continue;
          }

          if (item._vis !== true) {
            item.el.style.display = '';
            item.el.style.opacity = '1';
            item._vis = true;
          }

          const rawX = (projVec.x * 0.5 + 0.5) * w;
          const rawY = (-projVec.y * 0.5 + 0.5) * h;
          const dist = Math.max(0.5, Math.hypot(toPtX, toPtY, toPtZ));
          const labelScale = Math.max(0.85, Math.min(1.25, Math.pow(9.0 / dist, 0.25)));

          const sx = rawX.toFixed(1);
          const sy = rawY.toFixed(1);
          const scStr = labelScale.toFixed(2);
          if (item._lx !== sx || item._ly !== sy || item._lsc !== scStr) {
            item._lx = sx;
            item._ly = sy;
            item._lsc = scStr;
            item.el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%) scale(${scStr})`;
          }
        }
      }
    };

    const syncRenderLoop = () => {
      if (shouldRender3D()) {
        if (!animFrameId) {
          animFrameId = requestAnimationFrame(animate);
        }
      } else if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = 0;
      }
    };

    GeoApp.on?.('layoutChange', syncRenderLoop);
    document.addEventListener('visibilitychange', syncRenderLoop);
    syncRenderLoop();
  }

  function init() {
    dom.panel = document.getElementById('viewer-3d-panel');
    dom.stage = document.getElementById('viewer-3d-stage');
    dom.threeContainer = document.getElementById('three-container');
    dom.snapMarker = document.getElementById('snap-marker');
    dom.snapLabel = document.getElementById('snap-label');
    dom.sizeLabelsLayer = document.getElementById('size-labels-layer');
    dom.threeLoading = document.getElementById('three-loading');
    dom.threeError = document.getElementById('three-error');

    dom.btnMenuCatalog = document.getElementById('btn-menu-catalog');
    dom.currentSolidName = document.getElementById('current-solid-name');
    dom.chevronCatalog = document.getElementById('chevron-catalog');
    dom.btnToggleSizes = document.getElementById('btn-toggle-sizes');
    dom.btnToggleInterior = document.getElementById('btn-toggle-interior');
    dom.highlightBadge = document.getElementById('highlight-badge');
    dom.highlightBadgeText = document.getElementById('highlight-badge-text');
    dom.btnClearHighlight = document.getElementById('btn-clear-highlight');
    dom.popCatalog = document.getElementById('popover-catalog');

    dom.btnMenuBuilder = document.getElementById('btn-menu-builder');
    dom.btnMenuDims = document.getElementById('btn-menu-dims');
    dom.btnMenuView = document.getElementById('btn-menu-view');
    dom.btnMenuInscribed = document.getElementById('btn-menu-inscribed');

    dom.popBuilder = document.getElementById('popover-builder');
    dom.btnBuilderExit = document.getElementById('btn-builder-exit');
    dom.builderVolPanel = document.getElementById('builder-vol-panel');
    dom.sliderBuilderVolSize = document.getElementById('slider-builder-vol-size');
    dom.valBuilderVolSize = document.getElementById('val-builder-vol-size');
    dom.builderVolEditor = document.getElementById('builder-vol-editor');
    dom.volEditorDot = document.getElementById('vol-editor-dot');
    dom.volEditorTitle = document.getElementById('vol-editor-title');
    dom.btnVolEditorClose = document.getElementById('btn-vol-editor-close');
    dom.volEditorParams = document.getElementById('vol-editor-params');
    dom.volPosX = document.getElementById('vol-pos-x');
    dom.volPosY = document.getElementById('vol-pos-y');
    dom.volPosZ = document.getElementById('vol-pos-z');
    dom.builderElementsSection = document.getElementById('builder-elements-section');
    dom.builderElementsCount = document.getElementById('builder-elements-count');
    dom.btnClearGeo = document.getElementById('btn-clear-geo');
    dom.builderElementsList = document.getElementById('builder-elements-list');

    dom.popDims = document.getElementById('popover-dims');
    dom.btnResetDims = document.getElementById('btn-reset-dims');
    dom.dimsSlidersContainer = document.getElementById('dims-sliders-container');

    dom.popView = document.getElementById('popover-view');
    dom.labelOuterOpacity = document.getElementById('label-outer-opacity');
    dom.sliderOuterOpacity = document.getElementById('slider-outer-opacity');
    dom.valOuterOpacity = document.getElementById('val-outer-opacity');
    dom.rowInnerOpacity = document.getElementById('row-inner-opacity');
    dom.sliderInnerOpacity = document.getElementById('slider-inner-opacity');
    dom.valInnerOpacity = document.getElementById('val-inner-opacity');
    dom.btnToggleGrid = document.getElementById('btn-toggle-grid');
    dom.btnToggleAxes = document.getElementById('btn-toggle-axes');

    dom.popInscribed = document.getElementById('popover-inscribed');
    dom.btnToggleInscribed = document.getElementById('btn-toggle-inscribed');
    dom.inscribedPresetsList = document.getElementById('inscribed-presets-list');
    dom.inscribedSliders = document.getElementById('inscribed-sliders');
    dom.sliderInnerScale = document.getElementById('slider-inner-scale');
    dom.valInnerScale = document.getElementById('val-inner-scale');
    dom.sliderInnerOffset = document.getElementById('slider-inner-offset');
    dom.valInnerOffset = document.getElementById('val-inner-offset');

    dom.builderContextBar = document.getElementById('builder-context-bar');
    dom.builderStatusText = document.getElementById('builder-status-text');
    dom.btnFinishPolygon = document.getElementById('btn-finish-polygon');
    dom.btnBuilderBarClose = document.getElementById('btn-builder-bar-close');
    dom.builderPropRow = document.getElementById('builder-prop-row');
    dom.builderRefLabel = document.getElementById('builder-ref-label');
    dom.builderPropInput = document.getElementById('builder-prop-input');
    dom.btnApplyProp = document.getElementById('btn-apply-prop');

    dom.popMetrics = document.getElementById('popover-metrics');
    dom.metricsPopoverContent = document.getElementById('metrics-popover-content');
    dom.btnMenuMetrics = document.getElementById('btn-menu-metrics');
    dom.metricsPillContent = document.getElementById('metrics-pill-content');
    dom.chevronMetrics = document.getElementById('chevron-metrics');

    const toggleMenu = (name) => {
      st.openMenu = st.openMenu === name ? null : name;
      updateUI();
    };

    // Cerrar menús y editor inline al hacer clic fuera
    window.addEventListener('pointerdown', (e) => {
      if (activeSizeEdit && sizeEditorEl && !sizeEditorEl.contains(e.target)) {
        closeSizeEditor();
      }
      if (
        st.openMenu === 'sizes' &&
        dom.popSizesFilter &&
        !dom.popSizesFilter.contains(e.target) &&
        dom.btnMenuSizesFilter &&
        !dom.btnMenuSizesFilter.contains(e.target)
      ) {
        st.openMenu = null;
        updateUI();
        return;
      }
      if (st.openMenu && dom.panel && !dom.panel.contains(e.target)) {
        st.openMenu = null;
        updateUI();
      }
    });


    // Menús principales
    dom.btnMenuCatalog?.addEventListener('click', () => toggleMenu('catalog'));
    dom.btnMenuBuilder?.addEventListener('click', () => toggleMenu('builder'));
    dom.btnMenuDims?.addEventListener('click', () => toggleMenu('dims'));
    dom.btnMenuView?.addEventListener('click', () => toggleMenu('view'));
    dom.btnMenuInscribed?.addEventListener('click', () => toggleMenu('inscribed'));
    dom.btnMenuMetrics?.addEventListener('click', () => toggleMenu('metrics'));

    // Visor de Tamaños y Modo Interior (Rayos X)
    dom.btnToggleSizes?.addEventListener('click', () => {
      st.showSizes = !st.showSizes;
      rebuildSolids();
      rebuildSizeLabels();
      updateUI();
    });

    dom.btnToggleInterior?.addEventListener('click', () => {
      st.interiorMode = !st.interiorMode;
      rebuildSolids();
      updateUI();
    });

    dom.btnClearHighlight?.addEventListener('click', () => {
      st.highlightFeature = null;
      rebuildSolids();
      updateUI();
    });

    // Catálogo dinámico (Planas, Clásicos, Platónicos y Avanzados)
    dom.btnMenuCatalog?.addEventListener('click', () => {
      if (st.openMenu === 'catalog') {
        catalogTab = getCatalogCategoryOf(st.solidType);
        renderCatalogMenu();
      }
    });
    renderCatalogMenu();

    // Constructor 3D
    if (dom.popBuilder) {
      const toolGrid = dom.popBuilder.querySelector('.grid-cols-2');
      if (toolGrid) {
        if (!toolGrid.querySelector('[data-builder-tool="angle"]')) {
          const btnAng = document.createElement('button');
          btnAng.type = 'button';
          btnAng.dataset.builderTool = 'angle';
          btnAng.className = 'builder-tool-btn px-2.5 py-2 rounded-xl font-medium transition';
          btnAng.textContent = 'Ángulo (3)';
          toolGrid.appendChild(btnAng);
        }
        if (!toolGrid.querySelector('[data-builder-tool="perp"]')) {
          const btnPerp = document.createElement('button');
          btnPerp.type = 'button';
          btnPerp.dataset.builderTool = 'perp';
          btnPerp.className = 'builder-tool-btn px-2.5 py-2 rounded-xl font-medium transition';
          btnPerp.textContent = 'Perpend. (1)';
          toolGrid.appendChild(btnPerp);
        }
        if (!dom.popBuilder.querySelector('#btn-builder-dashed')) {
          const toggleRow = document.createElement('div');
          toggleRow.className = 'grid grid-cols-3 gap-1.5 mt-1.5';
          toggleRow.innerHTML = `
            <button type="button" id="btn-builder-dashed" title="Dibujar segmentos auxiliares punteados">Punteada</button>
            <button type="button" id="btn-builder-free" title="Ocultar sólido base y construir sobre la grilla">Modo libre</button>
            <button type="button" id="btn-builder-snap" title="Activar o desactivar imán a puntos notables">Imán ON</button>
          `;
          toolGrid.insertAdjacentElement('afterend', toggleRow);
        }
        dom.btnBuilderDashed = dom.popBuilder.querySelector('#btn-builder-dashed');
        dom.btnBuilderFree = dom.popBuilder.querySelector('#btn-builder-free');
        dom.btnBuilderSnap = dom.popBuilder.querySelector('#btn-builder-snap');

        dom.btnBuilderDashed?.addEventListener('click', () => {
          st.builderDashed = !st.builderDashed;
          updateUI();
        });
        dom.btnBuilderFree?.addEventListener('click', () => {
          st.hideBaseSolid = !st.hideBaseSolid;
          if (st.hideBaseSolid) {
            st.showGrid = true;
            rebuildHelpers();
          }
          rebuildSolids();
          rebuildSizeLabels();
          updateUI();
        });
        dom.btnBuilderSnap?.addEventListener('click', () => {
          st.moveVertexSnap = !st.moveVertexSnap;
          if (!st.moveVertexSnap) hideSnapPreview();
          updateMoveVertexBar();
          updateUI();
        });
      }
    }

    const exitBuilder = () => {
      st.builderTool = null;
      st.draftPoints = [];
      st.selectedGeoVolId = null;
      if (vertexDrag) endVertexDrag();
      hideSnapPreview();
      rebuildGeoGroup();
      updateUI();
    };
    dom.btnBuilderExit?.addEventListener('click', exitBuilder);
    dom.btnBuilderBarClose?.addEventListener('click', exitBuilder);

    document.querySelectorAll('.builder-tool-btn').forEach((btn) => {

      btn.addEventListener('click', () => {
        const next = btn.dataset.builderTool;
        st.builderTool = st.builderTool === next ? null : next;
        st.draftPoints = [];
        if (st.builderTool !== 'volume') st.selectedGeoVolId = null;
        if (st.builderTool && st.moveVertexMode) {
          st.moveVertexMode = false;
          endVertexDrag();
          rebuildVertexHandles();
        }
        if (st.builderTool && st.renderMode === 'wireframe') {
          st.renderMode = 'xray';
          rebuildSolids();
        }
        if (!st.builderTool) hideSnapPreview();
        rebuildGeoGroup();
        updateUI();
      });
    });

    document.querySelectorAll('.vol-shape-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.builderVolShape = btn.dataset.volShape;
        updateUI();
      });
    });

    dom.sliderBuilderVolSize?.addEventListener('input', (e) => {
      st.builderVolSize = clampGeoVolDim(parseFloat(e.target.value), 1.2);
      updateUI();
    });

    dom.btnVolEditorClose?.addEventListener('click', () => {
      st.selectedGeoVolId = null;
      rebuildGeoGroup();
      updateUI();
    });

    [
      [dom.volPosX, 0],
      [dom.volPosY, 1],
      [dom.volPosZ, 2],
    ].forEach(([inp, axIdx]) => {
      if (!inp) return;
      inp.addEventListener('pointerdown', (ev) => ev.stopPropagation());
      inp.addEventListener('click', (ev) => ev.stopPropagation());
      inp.addEventListener('keydown', (ev) => ev.stopPropagation());
      inp.addEventListener('input', (ev) => {
        const selVol = st.selectedGeoVolId
          ? st.geoElements.find((x) => x.id === st.selectedGeoVolId && x.kind === 'volume')
          : null;
        if (!selVol) return;
        const val = parseFloat(ev.target.value);
        if (!Number.isFinite(val)) return;
        selVol.pos[axIdx] = Math.max(-25, Math.min(25, val));
        rebuildGeoGroup();
        rebuildSizeLabels();
      });
    });

    dom.btnClearGeo?.addEventListener('click', () => {
      closeSizeEditor();
      st.selectedGeoVolId = null;
      st.geoElements = [];
      st.draftPoints = [];
      rebuildGeoGroup();
      rebuildSizeLabels();
      updateUI();
    });

    dom.btnFinishPolygon?.addEventListener('click', finishPolygon);

    // Adaptación proporcional (chips 1/4, 1/2, 3/4, 1 + input libre)
    document.querySelectorAll('button[data-prop-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = parseFloat(btn.dataset.propChip);
        st.propInput = btn.dataset.propLabel || String(val);
        if (dom.builderPropInput) dom.builderPropInput.value = st.propInput;
        if (st.builderTool === 'volume') {
          const refM = getSolidRefMeasure(getEffectiveType(), st.params);
          st.builderVolSize = refM.value * val;
        }
        applySolidProportion(val);
      });
    });

    dom.builderPropInput?.addEventListener('input', (e) => {
      st.propInput = e.target.value;
    });
    dom.builderPropInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') applySolidProportion();
    });
    dom.btnApplyProp?.addEventListener('click', () => applySolidProportion());

    // Restablecer dimensiones
    dom.btnResetDims?.addEventListener('click', () => {
      st.params = { ...DEFAULT_PARAMS, ...(SOLID_DEFAULT_OVERRIDES[getEffectiveType()] || {}) };
      rebuildSolids();
      if (st.formulaSceneMode) buildFormulaScene(formulaLastPayload || {}, st.formulaSceneMode);
      rebuildSizeLabels();
      renderDimsSliders(true);
      updateUI();
    });

    // Vistas de cámara
    document.querySelectorAll('button[data-cam-view]').forEach((btn) => {
      btn.addEventListener('click', () => triggerCamera(btn.dataset.camView));
    });

    // Modos de renderizado
    document.querySelectorAll('.render-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.renderMode = btn.dataset.renderMode;
        rebuildSolids();
        updateUI();
      });
    });

    dom.sliderOuterOpacity?.addEventListener('input', (e) => {
      st.outerOpacity = parseFloat(e.target.value);
      rebuildSolids();
      updateUI();
    });
    dom.sliderInnerOpacity?.addEventListener('input', (e) => {
      st.innerOpacity = parseFloat(e.target.value);
      rebuildSolids();
      updateUI();
    });

    dom.btnToggleGrid?.addEventListener('click', () => {
      st.showGrid = !st.showGrid;
      rebuildHelpers();
      updateUI();
    });
    dom.btnToggleAxes?.addEventListener('click', () => {
      st.showAxes = !st.showAxes;
      rebuildHelpers();
      updateUI();
    });

    // Figuras inscritas
    dom.btnToggleInscribed?.addEventListener('click', () => {
      st.inscribedMode = !st.inscribedMode;
      if (st.inscribedMode) clearFormulaScene();
      rebuildSolids();
      rebuildSizeLabels();
      renderDimsSliders(true);
      updateUI();
    });
    dom.sliderInnerScale?.addEventListener('input', (e) => {
      st.innerScale = parseFloat(e.target.value);
      rebuildSolids();
      rebuildSizeLabels();
      updateUI();
    });
    dom.sliderInnerOffset?.addEventListener('input', (e) => {
      st.innerOffsetY = parseFloat(e.target.value);
      rebuildSolids();
      rebuildSizeLabels();
      updateUI();
    });

    // Eventos del lienzo 3D
    if (dom.stage) {
      dom.stage.addEventListener('contextmenu', (e) => e.preventDefault());
      dom.stage.addEventListener('pointerdown', onStagePointerDown);
      dom.stage.addEventListener('pointermove', onStagePointerMove);
      dom.stage.addEventListener('pointerup', (e) => releaseStagePointer(e, true));
      dom.stage.addEventListener('pointercancel', (e) => releaseStagePointer(e, false));
      dom.stage.addEventListener('pointerleave', (e) => {
        if (vertexDrag) return;
        if (e.currentTarget && e.currentTarget.hasPointerCapture && e.currentTarget.hasPointerCapture(e.pointerId)) return;
        releaseStagePointer(e, false);
        hideSnapPreview();
      });

      dom.stage.addEventListener('lostpointercapture', (e) => releaseStagePointer(e, false));
      dom.stage.addEventListener('wheel', onStageWheel, { passive: false });
    }

    // Reacción a eventos globales del shell
    GeoApp.on('themeChange', () => {
      updateSceneBackground();
      rebuildHelpers();
      rebuildSolids();
      if (st.formulaSceneMode) buildFormulaScene(formulaLastPayload || {}, st.formulaSceneMode);
      rebuildSizeLabels();
      updateUI();
    });
    GeoApp.on('layoutChange', () => {
      requestAnimationFrame(() => {
        resizeRenderer();
        if (st.openMenu === 'sizes') positionSizesFilterPopover();
      });
    });

    ensureSizesFilterControls();
    ensureMoveVertexControls();
    initThreeEngine();

    renderDimsSliders(true);
    updateUI();
    enableDraggable3DTools();
  }

   function enableDraggable3DTools() {
    const panel = dom.panel;
    const hudTop = document.getElementById('viewer-hud-top');
    if (!panel || !hudTop || hudTop.dataset.hudResizeReady) return;
    hudTop.dataset.hudResizeReady = '1';

    const syncHudOffset = () => {
      const topPx = hudTop.offsetTop + hudTop.offsetHeight + 8;
      panel.style.setProperty('--hud-top-offset', `${Math.max(46, topPx)}px`);
      if (st.openMenu === 'sizes') positionSizesFilterPopover();
    };
    syncHudOffset();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncHudOffset);
      ro.observe(hudTop);
      ro.observe(panel);
    }
  }



  GeoApp.motor3d = {
    init,
    DEFAULT_PARAMS,
    SOLID_CATALOG,
    INSCRIBED_PRESETS,
    calculateSolidMetrics,
    captureClean,
    captureVector,
    syncFromExercise,
    jumpToFormula,
    resize: resizeRenderer,
  };
  })();
