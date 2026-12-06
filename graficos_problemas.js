/* ============================================================================
 * graficos_problemas.js — GeoEspacio 3D
 * Motor geométrico SVG por coordenadas cartesianas reales (escala 1:1).
 * Expone window.GeoApp.problemDiagrams = { render, has, listTypes, register, GEO }.
 * ============================================================================ */

(function () {
  const GeoApp = window.GeoApp || (window.GeoApp = {});

  const VIEW_W = 360;
  const VIEW_H = 220;
  const DEFAULT_PAD = 36;

  const PALETTE = {
    bg: 'var(--svg-bg, rgba(148, 163, 184, 0.10))',
    border: 'var(--svg-border, rgba(148, 163, 184, 0.35))',
    line: 'var(--svg-line, #60a5fa)',
    aux: 'var(--svg-line-muted, #94a3b8)',
    accent: 'var(--svg-accent, #22d3ee)',
    green: '#34d399',
    amber: '#f59e0b',
    fill: 'var(--svg-fill, rgba(245, 158, 11, 0.22))',
    text: 'var(--svg-text, #e2e8f0)',
    halo: 'var(--svg-halo, rgba(15, 23, 42, 0.82))',
  };

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function num(v, fallback = 0) {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function f(v) {
    return num(v, 0).toFixed(2).replace(/\.?0+$/, '') || '0';
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // --------------------------------------------------------------------------
  // Álgebra vectorial 2D (eje Y hacia arriba)
  // --------------------------------------------------------------------------
  function pt(x, y) {
    return { x: num(x, 0), y: num(y, 0) };
  }

  function add(a, b) {
    return { x: num(a.x) + num(b.x), y: num(a.y) + num(b.y) };
  }

  function sub(a, b) {
    return { x: num(a.x) - num(b.x), y: num(a.y) - num(b.y) };
  }

  function scale(v, s) {
    const k = num(s, 1);
    return { x: num(v.x) * k, y: num(v.y) * k };
  }

  function dot(a, b) {
    return num(a.x) * num(b.x) + num(a.y) * num(b.y);
  }

  function cross(a, b) {
    return num(a.x) * num(b.y) - num(a.y) * num(b.x);
  }

  function len(v) {
    return Math.hypot(num(v.x), num(v.y));
  }

  function dist(a, b) {
    return len(sub(a, b));
  }

  function norm(v) {
    const l = len(v);
    if (l < 1e-12) return { x: 1, y: 0 };
    return { x: v.x / l, y: v.y / l };
  }

  function perp(v) {
    return { x: -num(v.y), y: num(v.x) };
  }

  function lerp(a, b, t) {
    const k = num(t, 0);
    return {
      x: num(a.x) + (num(b.x) - num(a.x)) * k,
      y: num(a.y) + (num(b.y) - num(a.y)) * k,
    };
  }

  function mid(a, b) {
    return lerp(a, b, 0.5);
  }

  function rotate(P, origin, deg) {
    const o = origin && typeof origin === 'object' ? origin : { x: 0, y: 0 };
    const rad = (num(deg, 0) * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    const dx = num(P.x) - num(o.x);
    const dy = num(P.y) - num(o.y);
    return {
      x: num(o.x) + dx * c - dy * s,
      y: num(o.y) + dx * s + dy * c,
    };
  }

  function intersectLines(A, B, C, D) {
    const r = sub(B, A);
    const s = sub(D, C);
    const denom = cross(r, s);
    if (Math.abs(denom) < 1e-10) return null;
    const t = cross(sub(C, A), s) / denom;
    return add(A, scale(r, t));
  }

  function footOfPerp(P, A, B) {
    const ab = sub(B, A);
    const ab2 = dot(ab, ab);
    if (ab2 < 1e-12) return pt(A.x, A.y);
    const t = dot(sub(P, A), ab) / ab2;
    return add(A, scale(ab, t));
  }

  // Recorta un segmento a una caja [xmin, xmax] x [ymin, ymax] (Liang-Barsky)
  function clipSegmentToBox(p1, p2, xmin, ymin, xmax, ymax) {
    let t0 = 0;
    let t1 = 1;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const checks = [
      [-dx, p1.x - xmin],
      [dx, xmax - p1.x],
      [-dy, p1.y - ymin],
      [dy, ymax - p1.y],
    ];
    for (const [p, q] of checks) {
      if (Math.abs(p) < 1e-12) {
        if (q < 0) return null;
      } else {
        const r = q / p;
        if (p < 0) {
          if (r > t1) return null;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return null;
          if (r < t1) t1 = r;
        }
      }
    }
    return [
      { x: p1.x + t0 * dx, y: p1.y + t0 * dy },
      { x: p1.x + t1 * dx, y: p1.y + t1 * dy },
    ];
  }

  function wrapSvg(body, ariaLabel = 'Diagrama geométrico') {
    const safeAria = esc(ariaLabel);
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" ` +
      `role="img" aria-label="${safeAria}" ` +
      `class="w-full h-auto rounded-xl border select-none block" ` +
      `style="background:${PALETTE.bg};border-color:${PALETTE.border};">` +
      body +
      `</svg>`
    );
  }

  function svgText(x, y, text, opts = {}) {
    const txt = esc(text);
    if (!txt) return '';
    const cx = clamp(num(x, VIEW_W / 2), 14, VIEW_W - 14);
    const cy = clamp(num(y, VIEW_H / 2), 14, VIEW_H - 14);
    const color = opts.color || PALETTE.text;
    const size = num(opts.size, 12);
    const anchor = opts.anchor || 'middle';
    const weight = opts.weight || '600';
    return (
      `<text x="${f(cx)}" y="${f(cy)}" fill="${color}" font-size="${f(size)}" font-weight="${esc(weight)}" ` +
      `font-family="ui-sans-serif, system-ui, sans-serif" text-anchor="${esc(anchor)}" dominant-baseline="central" ` +
      `style="paint-order:stroke;stroke:${PALETTE.halo};stroke-width:3.4px;stroke-linejoin:round;">${txt}</text>`
    );
  }

  // --------------------------------------------------------------------------
  // Auto-encuadre 1:1 (createScene) y primitivas SVG verificables
  // --------------------------------------------------------------------------
  function createScene(points = [], opts = {}) {
    const pad = clamp(num(opts.pad, DEFAULT_PAD), 8, 90);
    const circles = Array.isArray(opts.circles) ? opts.circles : [];

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    const expandPoint = (p) => {
      if (!p || !Number.isFinite(Number(p.x)) || !Number.isFinite(Number(p.y))) return;
      const px = Number(p.x);
      const py = Number(p.y);
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    };

    if (Array.isArray(points)) {
      for (const p of points) expandPoint(p);
    }

    for (const c of circles) {
      if (!c || !c.c) continue;
      const r = Math.max(0, num(c.r, 0));
      expandPoint({ x: num(c.c.x) - r, y: num(c.c.y) - r });
      expandPoint({ x: num(c.c.x) + r, y: num(c.c.y) + r });
    }

    if (!Number.isFinite(minX)) {
      minX = -1;
      maxX = 1;
      minY = -1;
      maxY = 1;
    }

    const worldW = Math.max(maxX - minX, 1e-6);
    const worldH = Math.max(maxY - minY, 1e-6);
    const availW = Math.max(VIEW_W - 2 * pad, 1);
    const availH = Math.max(VIEW_H - 2 * pad, 1);
    const uniformScale = Math.min(availW / worldW, availH / worldH);

    const cxWorld = (minX + maxX) / 2;
    const cyWorld = (minY + maxY) / 2;
    const cxSvg = VIEW_W / 2;
    const cySvg = VIEW_H / 2;

    function toSvg(P) {
      return {
        x: cxSvg + (num(P.x) - cxWorld) * uniformScale,
        y: cySvg - (num(P.y) - cyWorld) * uniformScale,
      };
    }

    function rToPx(r) {
      return Math.max(0.5, num(r, 0) * uniformScale);
    }

    function segment(A, B, sOpts = {}) {
      const a = toSvg(A);
      const b = toSvg(B);
      const stroke = sOpts.color || sOpts.stroke || PALETTE.line;
      const width = num(sOpts.width, 2);
      const opacity = sOpts.opacity !== undefined ? ` opacity="${f(sOpts.opacity)}"` : '';
      return `<line x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y)}" stroke="${stroke}" stroke-width="${f(width)}" stroke-linecap="round"${opacity}/>`;
    }

    function line(A, B, extendOpts = {}) {
      const a = toSvg(A);
      const b = toSvg(B);
      const dir = norm(sub(b, a));
      const extBefore = num(extendOpts.beforePx ?? extendOpts.extendPx, 28);
      const extAfter = num(extendOpts.afterPx ?? extendOpts.extendPx, 28);
      const rawStart = sub(a, scale(dir, extBefore));
      const rawEnd = add(b, scale(dir, extAfter));
      const clipped = clipSegmentToBox(rawStart, rawEnd, 4, 4, VIEW_W - 4, VIEW_H - 4);
      if (!clipped) return '';
      const [c1, c2] = clipped;
      const stroke = extendOpts.color || extendOpts.stroke || PALETTE.line;
      const width = num(extendOpts.width, 1.8);
      const dash = extendOpts.dashed ? ' stroke-dasharray="5 4"' : '';
      return `<line x1="${f(c1.x)}" y1="${f(c1.y)}" x2="${f(c2.x)}" y2="${f(c2.y)}" stroke="${stroke}" stroke-width="${f(width)}" stroke-linecap="round"${dash}/>`;
    }

    function dashed(A, B, dOpts = {}) {
      const a = toSvg(A);
      const b = toSvg(B);
      const stroke = dOpts.color || dOpts.stroke || PALETTE.aux;
      const width = num(dOpts.width, 1.5);
      const dash = dOpts.dash || '5 4';
      return `<line x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y)}" stroke="${stroke}" stroke-width="${f(width)}" stroke-dasharray="${esc(dash)}" stroke-linecap="round"/>`;
    }

    function polygon(pts, pOpts = {}) {
      if (!Array.isArray(pts) || pts.length < 2) return '';
      const pStr = pts
        .map((p) => {
          const s = toSvg(p);
          return `${f(s.x)},${f(s.y)}`;
        })
        .join(' ');
      const fill = pOpts.fill ?? 'none';
      const stroke = pOpts.stroke || pOpts.color || PALETTE.line;
      const width = num(pOpts.width, 2);
      const opacity = pOpts.opacity !== undefined ? ` fill-opacity="${f(pOpts.opacity)}"` : '';
      return `<polygon points="${pStr}" fill="${fill}" stroke="${stroke}" stroke-width="${f(width)}" stroke-linejoin="round"${opacity}/>`;
    }

    function circle(C, r, cOpts = {}) {
      const c = toSvg(C);
      const rp = rToPx(r);
      const fill = cOpts.fill ?? 'none';
      const stroke = cOpts.stroke || cOpts.color || PALETTE.line;
      const width = num(cOpts.width, 2);
      const dash = cOpts.dashed ? ' stroke-dasharray="5 4"' : '';
      return `<circle cx="${f(c.x)}" cy="${f(c.y)}" r="${f(rp)}" fill="${fill}" stroke="${stroke}" stroke-width="${f(width)}"${dash}/>`;
    }

    function sector(C, r, deg1, deg2, sOpts = {}) {
      const c = toSvg(C);
      const rp = rToPx(r);
      const rad1 = (num(deg1, 0) * Math.PI) / 180;
      const rad2 = (num(deg2, 90) * Math.PI) / 180;
      // En mundo Y-up, (cos, sin) -> en SVG Y-down es (cos, -sin)
      const p1 = { x: c.x + rp * Math.cos(rad1), y: c.y - rp * Math.sin(rad1) };
      const p2 = { x: c.x + rp * Math.cos(rad2), y: c.y - rp * Math.sin(rad2) };
      let diff = ((num(deg2) - num(deg1)) % 360 + 360) % 360;
      if (diff === 0 && num(deg2) !== num(deg1)) diff = 360;
      const large = diff > 180 ? 1 : 0;
      const sweep = 0; // CCW en mundo Y-up corresponde a sweep=0 en SVG Y-down
      const fill = sOpts.fill ?? PALETTE.fill;
      const stroke = sOpts.stroke || sOpts.color || PALETTE.line;
      const width = num(sOpts.width, 1.8);
      return `<path d="M ${f(c.x)} ${f(c.y)} L ${f(p1.x)} ${f(p1.y)} A ${f(rp)} ${f(rp)} 0 ${large} ${sweep} ${f(p2.x)} ${f(p2.y)} Z" fill="${fill}" stroke="${stroke}" stroke-width="${f(width)}" stroke-linejoin="round"/>`;
    }

    function rightAngle(A, V, B, sizePx = 10, rOpts = {}) {
      const sA = toSvg(A);
      const sV = toSvg(V);
      const sB = toSvg(B);
      const u = norm(sub(sA, sV));
      const v = norm(sub(sB, sV));
      const sz = clamp(num(sizePx, 10), 4, 28);
      const p1 = add(sV, scale(u, sz));
      const p2 = add(p1, scale(v, sz));
      const p3 = add(sV, scale(v, sz));
      const stroke = rOpts.color || rOpts.stroke || PALETTE.green;
      const width = num(rOpts.width, 1.6);
      return `<polyline points="${f(p1.x)},${f(p1.y)} ${f(p2.x)},${f(p2.y)} ${f(p3.x)},${f(p3.y)}" fill="none" stroke="${stroke}" stroke-width="${f(width)}" stroke-linejoin="miter"/>`;
    }

    function angleArc(A, V, B, text = '', aOpts = {}) {
      const sA = toSvg(A);
      const sV = toSvg(V);
      const sB = toSvg(B);
      const u = norm(sub(sA, sV));
      const v = norm(sub(sB, sV));
      const r = clamp(num(aOpts.radiusPx, 22), 6, 80);
      const color = aOpts.color || PALETTE.accent;
      const isDouble = Boolean(aOpts.double);
      const angA = Math.atan2(u.y, u.x);
      const angB = Math.atan2(v.y, v.x);

      let diff = angB - angA;
      while (diff <= -Math.PI) diff += 2 * Math.PI;
      while (diff > Math.PI) diff -= 2 * Math.PI;
      if (aOpts.major) {
        diff = diff > 0 ? diff - 2 * Math.PI : diff + 2 * Math.PI;
      }
      const sweep = diff >= 0 ? 1 : 0;
      const large = Math.abs(diff) > Math.PI ? 1 : 0;

      const drawArc = (rad) => {
        const p1 = add(sV, scale(u, rad));
        const p2 = add(sV, scale(v, rad));
        return `<path d="M ${f(p1.x)} ${f(p1.y)} A ${f(rad)} ${f(rad)} 0 ${large} ${sweep} ${f(p2.x)} ${f(p2.y)}" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round"/>`;
      };

      let out = drawArc(r);
      if (isDouble) out += drawArc(r + 4);

      if (text !== undefined && text !== null && String(text) !== '') {
        const midAng = angA + diff / 2;
        const labelR = r + num(aOpts.labelOffsetPx, 13);
        const lx = sV.x + labelR * Math.cos(midAng);
        const ly = sV.y + labelR * Math.sin(midAng);
        out += svgText(lx, ly, text, { color, size: num(aOpts.fontSize, 11.5) });
      }
      return out;
    }

    function tickMark(A, B, count = 1, tOpts = {}) {
      const sA = toSvg(A);
      const sB = toSvg(B);
      const m = mid(sA, sB);
      const u = norm(sub(sB, sA));
      const nVec = perp(u);
      const nCount = clamp(Math.round(num(count, 1)), 1, 3);
      const color = tOpts.color || PALETTE.green;
      const halfTick = num(tOpts.sizePx, 5);
      const spacing = num(tOpts.spacingPx, 4);
      let out = '';
      const start = -((nCount - 1) / 2);
      for (let i = 0; i < nCount; i++) {
        const c = add(m, scale(u, (start + i) * spacing));
        const p1 = add(c, scale(nVec, halfTick));
        const p2 = sub(c, scale(nVec, halfTick));
        out += `<line x1="${f(p1.x)}" y1="${f(p1.y)}" x2="${f(p2.x)}" y2="${f(p2.y)}" stroke="${color}" stroke-width="1.7" stroke-linecap="round"/>`;
      }
      return out;
    }

    function parallelMark(A, B, count = 1, pOpts = {}) {
      const sA = toSvg(A);
      const sB = toSvg(B);
      const m = mid(sA, sB);
      const u = norm(sub(sB, sA));
      const nVec = perp(u);
      const nCount = clamp(Math.round(num(count, 1)), 1, 3);
      const color = pOpts.color || PALETTE.accent;
      const sz = num(pOpts.sizePx, 5.5);
      const spacing = num(pOpts.spacingPx, 5);
      let out = '';
      const start = -((nCount - 1) / 2);
      for (let i = 0; i < nCount; i++) {
        const tip = add(m, scale(u, (start + i) * spacing + sz * 0.45));
        const back1 = add(sub(tip, scale(u, sz)), scale(nVec, sz * 0.72));
        const back2 = sub(sub(tip, scale(u, sz)), scale(nVec, sz * 0.72));
        out += `<polyline points="${f(back1.x)},${f(back1.y)} ${f(tip.x)},${f(tip.y)} ${f(back2.x)},${f(back2.y)}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      return out;
    }

    function vertexLabel(V, text, awayFromPt = null, distPx = 14, vOpts = {}) {
      const sV = toSvg(V);
      let dir;
      if (awayFromPt) {
        const sAway = toSvg(awayFromPt);
        const diff = sub(sV, sAway);
        dir = len(diff) > 1e-6 ? norm(diff) : { x: 0, y: -1 };
      } else {
        dir = { x: 0, y: -1 };
      }
      const pos = add(sV, scale(dir, num(distPx, 14)));
      return svgText(pos.x, pos.y, text, {
        color: vOpts.color || PALETTE.text,
        size: num(vOpts.size, 12),
        weight: vOpts.weight || '700',
      });
    }

    function segmentLabel(A, B, text, side = 1, offsetPx = 13, sOpts = {}) {
      const sA = toSvg(A);
      const sB = toSvg(B);
      const m = mid(sA, sB);
      const u = norm(sub(sB, sA));
      const nVec = perp(u);
      const sgn = num(side, 1) >= 0 ? 1 : -1;
      const pos = add(m, scale(nVec, sgn * num(offsetPx, 13)));
      return svgText(pos.x, pos.y, text, {
        color: sOpts.color || PALETTE.line,
        size: num(sOpts.size, 11.5),
        weight: sOpts.weight || '600',
      });
    }

    function point(P, pOpts = {}) {
      const sP = toSvg(P);
      const r = clamp(num(pOpts.r, 3.2), 1.5, 8);
      const color = pOpts.color || PALETTE.accent;
      return `<circle cx="${f(sP.x)}" cy="${f(sP.y)}" r="${f(r)}" fill="${color}" stroke="${PALETTE.halo}" stroke-width="1.2"/>`;
    }

    function svg(body, ariaLabel = 'Diagrama geométrico') {
      return wrapSvg(body, ariaLabel);
    }

    return {
      width: VIEW_W,
      height: VIEW_H,
      pad,
      scale: uniformScale,
      bounds: { minX, maxX, minY, maxY, width: worldW, height: worldH },
      toSvg,
      rToPx,
      segment,
      line,
      dashed,
      polygon,
      circle,
      sector,
      rightAngle,
      angleArc,
      tickMark,
      parallelMark,
      vertexLabel,
      segmentLabel,
      point,
      svg,
    };
  }

  const GEO = {
    VIEW_W,
    VIEW_H,
    PALETTE,
    esc,
    pt,
    add,
    sub,
    scale,
    dot,
    cross,
    len,
    dist,
    norm,
    perp,
    lerp,
    mid,
    rotate,
    intersectLines,
    footOfPerp,
    createScene,
    wrapSvg,
  };

  // Registro limpio de constructores de diagramas (listo para los bloques curados)
  const BUILDERS = {};

  function register(type, fn) {
    if (typeof type !== 'string' || !type.trim() || typeof fn !== 'function') return false;
    BUILDERS[type.trim()] = fn;
    return true;
  }

  function has(type) {
    return Boolean(type && Object.prototype.hasOwnProperty.call(BUILDERS, type));
  }

  function listTypes() {
    return Object.keys(BUILDERS);
  }

  function render(container, diagram) {
    if (!container) return false;
    if (!diagram || typeof diagram !== 'object' || !has(diagram.type)) {
      container.innerHTML = '';
      if (container.classList) container.classList.add('hidden');
      if (container.style) container.style.display = 'none';
      return false;
    }
    const svg = BUILDERS[diagram.type](diagram.data || {}, GEO);
    if (typeof svg !== 'string' || !svg.includes('<svg')) {
      container.innerHTML = '';
      if (container.classList) container.classList.add('hidden');
      if (container.style) container.style.display = 'none';
      return false;
    }
    container.innerHTML = svg;
    if (container.classList) container.classList.remove('hidden');
    if (container.style) container.style.display = '';
    return true;
  }

  GeoApp.problemDiagrams = {
    render,
    has,
    listTypes,
    register,
    GEO,
  };
})();
