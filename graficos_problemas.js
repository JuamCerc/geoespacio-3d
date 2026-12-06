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

  // Registro limpio de constructores de diagramas (PDF 1A: Cap. 1 y Cap. 2)
  const BUILDERS = {};

  function register(type, fn) {
    if (typeof type !== 'string' || !type.trim() || typeof fn !== 'function') return false;
    BUILDERS[type.trim()] = fn;
    return true;
  }

  function rayPt(origin, deg, r = 10) {
    const rad = (num(deg, 0) * Math.PI) / 180;
    return pt(num(origin.x) + r * Math.cos(rad), num(origin.y) + r * Math.sin(rad));
  }

  // 1. Ángulos consecutivos con bisectrices o solapados sobre llano
  register('pdf1_ang_consec_bisect', (d = {}) => {
    const O = pt(0, 0);
    const R = 10;

    if (d.mode === 'solapados') {
      const a = clamp(num(d.aVal, 115), 95, 165);
      const b = clamp(num(d.bVal, 110), 95, 165);
      const A = rayPt(O, 180, R);
      const D = rayPt(O, 0, R);
      const angB = Math.max(15, Math.min(165, 180 - b));
      const angC = Math.max(10, Math.min(angB - 12, 180 - a));
      const B = rayPt(O, angB, R);
      const C = rayPt(O, angC, R);

      const sc = createScene([O, A, B, C, D], { pad: 34 });
      return sc.svg(
        sc.line(A, D, { extendPx: 14, color: PALETTE.line }) +
          sc.segment(O, B) +
          sc.segment(O, C) +
          sc.angleArc(A, O, C, d.aocLabel || `${a}°`, { radiusPx: 38, color: PALETTE.accent, labelOffsetPx: 14 }) +
          sc.angleArc(B, O, D, d.bodLabel || `${b}°`, { radiusPx: 52, color: PALETTE.amber, labelOffsetPx: 15 }) +
          sc.angleArc(B, O, C, d.xLabel || 'x', { radiusPx: 22, color: PALETTE.green, labelOffsetPx: 12 }) +
          sc.point(O) +
          sc.vertexLabel(O, 'O', pt(0, 4), 14) +
          sc.vertexLabel(A, 'A', O, 13) +
          sc.vertexLabel(B, 'B', O, 13) +
          sc.vertexLabel(C, 'C', O, 13) +
          sc.vertexLabel(D, 'D', O, 13),
        'Ángulos consecutivos solapados sobre un ángulo llano'
      );
    }

    const totalDeg = clamp(num(d.totalDeg, 160), 90, 180);
    const a2 = clamp(num(d.aobDeg, totalDeg * 0.35), 24, totalDeg * 0.45);
    const g2 = clamp(num(d.codDeg, totalDeg * 0.35), 24, totalDeg * 0.45);
    const betaDeg = Math.max(18, totalDeg - a2 - g2);

    const angA = 90 + totalDeg / 2;
    const angB = angA - a2;
    const angC = angB - betaDeg;
    const angD = angC - g2;
    const angX = angA - a2 / 2;
    const angY = angC - g2 / 2;

    const A = rayPt(O, angA, R);
    const B = rayPt(O, angB, R);
    const C = rayPt(O, angC, R);
    const D = rayPt(O, angD, R);
    const X = rayPt(O, angX, R * 1.05);
    const Y = rayPt(O, angY, R * 1.05);

    const sc = createScene([O, A, B, C, D, X, Y], { pad: 34 });
    let body =
      sc.segment(O, A) +
      sc.segment(O, B) +
      sc.segment(O, C) +
      sc.segment(O, D) +
      sc.dashed(O, X, { color: PALETTE.green, width: 1.7 }) +
      sc.dashed(O, Y, { color: PALETTE.green, width: 1.7 }) +
      sc.angleArc(A, O, X, 'α', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 11 }) +
      sc.angleArc(X, O, B, 'α', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 11 }) +
      sc.angleArc(C, O, Y, 'γ', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 11 }) +
      sc.angleArc(Y, O, D, 'γ', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 11 }) +
      sc.angleArc(B, O, C, d.betaLabel || `${Math.round(betaDeg)}°`, { radiusPx: 22, color: PALETTE.amber, labelOffsetPx: 12 }) +
      sc.angleArc(X, O, Y, d.xLabel || 'x', { radiusPx: 44, double: true, color: PALETTE.accent, labelOffsetPx: 14 });

    if (totalDeg < 179 && d.totalLabel) {
      body += sc.angleArc(A, O, D, d.totalLabel, { radiusPx: 62, color: PALETTE.line, labelOffsetPx: 13 });
    }

    body +=
      sc.point(O) +
      sc.vertexLabel(O, 'O', pt(0, 4), 14) +
      sc.vertexLabel(A, 'A', O, 13) +
      sc.vertexLabel(B, 'B', O, 13) +
      sc.vertexLabel(C, 'C', O, 13) +
      sc.vertexLabel(D, 'D', O, 13) +
      sc.vertexLabel(X, 'X', O, 13, { color: PALETTE.green }) +
      sc.vertexLabel(Y, 'Y', O, 13, { color: PALETTE.green });

    return sc.svg(body, 'Ángulos consecutivos con bisectrices OX y OY');
  });

  // 2. Rectas secantes y rayo perpendicular / bisectriz en llano
  register('pdf1_secante_perp', (d = {}) => {
    const O = pt(0, 0);
    const R = 10;

    if (d.mode === 'bisectriz_llano') {
      const beta = clamp(num(d.betaDeg, 56), 22, 136);
      const A = rayPt(O, 180, R);
      const C = rayPt(O, 0, R);
      const B = rayPt(O, beta, R);
      const angM = (180 + beta) / 2;
      const angN = angM - 90;
      const M = rayPt(O, angM, R * 1.05);
      const N = rayPt(O, angN, R * 1.05);

      const sc = createScene([O, A, B, C, M, N], { pad: 34 });
      return sc.svg(
        sc.line(A, C, { extendPx: 14, color: PALETTE.line }) +
          sc.segment(O, B) +
          sc.dashed(O, M, { color: PALETTE.green, width: 1.7 }) +
          sc.segment(O, N, { color: PALETTE.amber }) +
          sc.rightAngle(M, O, N, 9) +
          sc.angleArc(A, O, M, 'α', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 11 }) +
          sc.angleArc(M, O, B, 'α', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 11 }) +
          sc.angleArc(B, O, C, d.betaLabel || `${beta}°`, { radiusPx: 38, color: PALETTE.line, labelOffsetPx: 13 }) +
          sc.angleArc(N, O, C, d.xLabel || 'x', { radiusPx: 22, color: PALETTE.accent, labelOffsetPx: 12 }) +
          sc.point(O) +
          sc.vertexLabel(O, 'O', pt(0, 4), 14) +
          sc.vertexLabel(A, 'A', O, 13) +
          sc.vertexLabel(B, 'B', O, 13) +
          sc.vertexLabel(C, 'C', O, 13) +
          sc.vertexLabel(M, 'M', O, 13, { color: PALETTE.green }) +
          sc.vertexLabel(N, 'N', O, 13, { color: PALETTE.amber }),
        'Bisectriz en ángulo llano con rayo perpendicular'
      );
    }

    // Modo 'oblicua'
    const qDeg = clamp(num(d.qDeg, 36), 18, 72);
    const A = rayPt(O, 0, R);
    const C = rayPt(O, 180, R);
    const B = rayPt(O, qDeg, R);
    const Bp = rayPt(O, 180 + qDeg, R);
    const P = rayPt(O, 90 + qDeg, R);

    const sc = createScene([O, A, C, B, Bp, P], { pad: 34 });
    let body =
      sc.line(C, A, { extendPx: 14, color: PALETTE.line }) +
      sc.line(Bp, B, { extendPx: 12, color: PALETTE.line }) +
      sc.segment(O, P, { color: PALETTE.amber }) +
      sc.rightAngle(B, O, P, 9) +
      sc.angleArc(A, O, B, d.qLabel || 'α', { radiusPx: 24, color: PALETTE.accent, labelOffsetPx: 12 }) +
      sc.angleArc(A, O, P, d.pLabel || '4α', { radiusPx: 42, color: PALETTE.amber, labelOffsetPx: 14 });

    if (d.target === 'POC') {
      body += sc.angleArc(P, O, C, d.xLabel || 'x', { radiusPx: 26, color: PALETTE.green, labelOffsetPx: 12 });
    } else {
      // Arco x en AOB' por debajo de la horizontal (Q3-Q4, cero colisión)
      body += sc.angleArc(A, O, Bp, d.xLabel || 'x', { radiusPx: 30, color: PALETTE.green, labelOffsetPx: 13 });
    }

    body +=
      sc.point(O) +
      sc.vertexLabel(O, 'O', pt(-2, 3), 14) +
      sc.vertexLabel(A, 'A', O, 13) +
      sc.vertexLabel(C, 'C', O, 13) +
      sc.vertexLabel(B, 'B', O, 13) +
      sc.vertexLabel(Bp, "B'", O, 13) +
      sc.vertexLabel(P, 'P', O, 13, { color: PALETTE.amber });

    return sc.svg(body, 'Rectas secantes y rayo perpendicular OP');
  });

  // 3. Paralelas con un pico (regla del pico)
  register('pdf1_par_pico', (d = {}) => {
    const aDeg = clamp(num(d.alphaDeg, 35), 18, 72);
    const bDeg = clamp(num(d.betaDeg, 45), 18, 72);
    const h = 5;
    const P1 = pt(0, 0);
    const P0 = pt(-h / Math.tan((aDeg * Math.PI) / 180), h);
    const P2 = pt(-h / Math.tan((bDeg * Math.PI) / 180), -h);

    const minX = Math.min(P0.x, P2.x) - 3;
    const maxX = Math.max(P1.x + 3.5, 4);
    const L1L = pt(minX, h);
    const L1R = pt(maxX, h);
    const L2L = pt(minX, -h);
    const L2R = pt(maxX, -h);

    const sc = createScene([L1L, L1R, L2L, L2R, P0, P1, P2], { pad: 32 });
    return sc.svg(
      sc.line(L1L, L1R, { extendPx: 8, color: PALETTE.line }) +
        sc.line(L2L, L2R, { extendPx: 8, color: PALETTE.line }) +
        sc.parallelMark(pt(minX + 1.5, h), pt(minX + 3.5, h), 1) +
        sc.parallelMark(pt(minX + 1.5, -h), pt(minX + 3.5, -h), 1) +
        sc.segment(P0, P1, { color: PALETTE.accent }) +
        sc.segment(P1, P2, { color: PALETTE.accent }) +
        sc.angleArc(L1R, P0, P1, d.topLabel || `${aDeg}°`, { radiusPx: 22, color: PALETTE.amber, labelOffsetPx: 13 }) +
        sc.angleArc(L2R, P2, P1, d.botLabel || `${bDeg}°`, { radiusPx: 22, color: PALETTE.amber, labelOffsetPx: 13 }) +
        sc.angleArc(P0, P1, P2, d.midLabel || 'x', { radiusPx: 24, color: PALETTE.green, labelOffsetPx: 13 }) +
        sc.point(P0) +
        sc.point(P1) +
        sc.point(P2) +
        sc.vertexLabel(L1L, 'L₁', pt(minX + 2, h), 12) +
        sc.vertexLabel(L2L, 'L₂', pt(minX + 2, -h), 12),
      'Rectas paralelas con vértice angular'
    );
  });

  // 4. Paralelas con poligonal de 3 segmentos (serrucho)
  register('pdf1_par_serrucho', (d = {}) => {
    const a1 = clamp(num(d.a1Deg, 32), 18, 65);
    const phi1 = clamp(num(d.phi1Deg, 38), 18, 65);
    const b = clamp(num(d.bDeg, 28), 18, 65);
    const s = 4.2;

    const P0 = pt(0, 0);
    const P1 = add(P0, rayPt(pt(0, 0), -a1, s));
    const P2 = add(P1, rayPt(pt(0, 0), -(180 - phi1), s));
    const P3 = add(P2, rayPt(pt(0, 0), -b, s));

    const xs = [P0.x, P1.x, P2.x, P3.x];
    const minX = Math.min(...xs) - 3;
    const maxX = Math.max(...xs) + 3;
    const L1L = pt(minX, P0.y);
    const L1R = pt(maxX, P0.y);
    const L2L = pt(minX, P3.y);
    const L2R = pt(maxX, P3.y);

    const sc = createScene([L1L, L1R, L2L, L2R, P0, P1, P2, P3], { pad: 32 });
    return sc.svg(
      sc.line(L1L, L1R, { extendPx: 8, color: PALETTE.line }) +
        sc.line(L2L, L2R, { extendPx: 8, color: PALETTE.line }) +
        sc.parallelMark(pt(minX + 1.2, P0.y), pt(minX + 3, P0.y), 1) +
        sc.parallelMark(pt(minX + 1.2, P3.y), pt(minX + 3, P3.y), 1) +
        sc.segment(P0, P1, { color: PALETTE.accent }) +
        sc.segment(P1, P2, { color: PALETTE.accent }) +
        sc.segment(P2, P3, { color: PALETTE.accent }) +
        sc.angleArc(L1R, P0, P1, d.l0 || `${a1}°`, { radiusPx: 20, color: PALETTE.amber, labelOffsetPx: 12 }) +
        sc.angleArc(P0, P1, P2, d.l1 || `${a1 + phi1}°`, { radiusPx: 18, color: PALETTE.green, labelOffsetPx: 12 }) +
        sc.angleArc(P1, P2, P3, d.l2 || `${phi1 + b}°`, { radiusPx: 18, color: PALETTE.green, labelOffsetPx: 12 }) +
        sc.angleArc(L2L, P3, P2, d.l3 || 'x', { radiusPx: 20, color: PALETTE.amber, labelOffsetPx: 12 }) +
        sc.point(P0) +
        sc.point(P1) +
        sc.point(P2) +
        sc.point(P3) +
        sc.vertexLabel(L1L, 'L₁', pt(minX + 2, P0.y), 12) +
        sc.vertexLabel(L2L, 'L₂', pt(minX + 2, P3.y), 12),
      'Poligonal de tres segmentos entre rectas paralelas'
    );
  });

  // 5. Paralelas con rayos proporcionales (bisectrices / particiones)
  register('pdf1_par_bisect_ab', (d = {}) => {
    const k = clamp(num(d.k, 3), 2, 5);
    const m = clamp(num(d.m, 1), 1, k - 1);
    const alpha = clamp(num(d.alphaDeg, 18), 8, 26);
    const beta = clamp(num(d.betaDeg, 20), 8, 26);

    const kA = clamp(k * alpha, 24, 76);
    const kB = clamp(k * beta, 24, 76);
    const mA = clamp(m * alpha, 10, kA - 8);
    const mB = clamp(m * beta, 10, kB - 8);

    const A = pt(0, 5);
    const B = pt(0, -5);
    const P = intersectLines(A, add(A, rayPt(pt(0, 0), -kA, 1)), B, add(B, rayPt(pt(0, 0), kB, 1))) || pt(5, 0);
    const Q = intersectLines(A, add(A, rayPt(pt(0, 0), -mA, 1)), B, add(B, rayPt(pt(0, 0), mB, 1))) || pt(10, 0);

    const minX = -3;
    const maxX = Math.max(P.x, Q.x) + 3;
    const L1L = pt(minX, 5);
    const L1R = pt(maxX, 5);
    const L2L = pt(minX, -5);
    const L2R = pt(maxX, -5);

    const sc = createScene([L1L, L1R, L2L, L2R, A, B, P, Q], { pad: 32 });
    return sc.svg(
      sc.line(L1L, L1R, { extendPx: 6, color: PALETTE.line }) +
        sc.line(L2L, L2R, { extendPx: 6, color: PALETTE.line }) +
        sc.parallelMark(pt(minX + 1, 5), pt(minX + 2.5, 5), 1) +
        sc.parallelMark(pt(minX + 1, -5), pt(minX + 2.5, -5), 1) +
        sc.segment(A, P, { color: PALETTE.amber }) +
        sc.segment(B, P, { color: PALETTE.amber }) +
        sc.segment(A, Q, { color: PALETTE.accent }) +
        sc.segment(B, Q, { color: PALETTE.accent }) +
        sc.angleArc(L1R, A, Q, d.aTop || `${m}α`, { radiusPx: 26, color: PALETTE.accent, labelOffsetPx: 13 }) +
        sc.angleArc(Q, A, P, d.aBot || `${k - m}α`, { radiusPx: 40, color: PALETTE.amber, labelOffsetPx: 13 }) +
        sc.angleArc(L2R, B, Q, d.bBot || `${m}β`, { radiusPx: 26, color: PALETTE.accent, labelOffsetPx: 13 }) +
        sc.angleArc(Q, B, P, d.bTop || `${k - m}β`, { radiusPx: 40, color: PALETTE.amber, labelOffsetPx: 13 }) +
        sc.angleArc(A, P, B, d.mLabel || `${Math.round(kA + kB)}°`, { radiusPx: 20, color: PALETTE.amber, labelOffsetPx: 12 }) +
        sc.angleArc(A, Q, B, d.xLabel || 'x', { radiusPx: 22, color: PALETTE.green, labelOffsetPx: 12 }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(P) +
        sc.point(Q) +
        sc.vertexLabel(A, 'A', pt(0, 0), 13) +
        sc.vertexLabel(B, 'B', pt(0, 0), 13) +
        sc.vertexLabel(P, 'P', Q, 13) +
        sc.vertexLabel(Q, 'Q', P, 13),
      'Rayos proporcionales entre rectas paralelas'
    );
  });

  // 6. Boomerang y cuatro cortes en triángulo
  register('pdf1_tri_boomerang_cortes', (d = {}) => {
    if (d.mode === 'cuatro_cortes') {
      const phi = clamp(num(d.phiDeg, 56), 36, 92);
      const half = phi / 2;
      const h = 8;
      const B = pt(0, h);
      const A = pt(-h * Math.tan((half * Math.PI) / 180) * 1.15, 0);
      const C = pt(h * Math.tan((half * Math.PI) / 180) * 0.95, 0);

      const D = lerp(B, A, 0.35);
      const E = lerp(A, C, 0.35);
      const F = lerp(B, C, 0.35);
      const G = lerp(C, A, 0.35);

      const sc = createScene([A, B, C, D, E, F, G], { pad: 34 });
      return sc.svg(
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
          sc.segment(D, E, { color: PALETTE.accent }) +
          sc.segment(F, G, { color: PALETTE.amber }) +
          sc.angleArc(A, B, C, d.phiLabel || `${phi}°`, { radiusPx: 22, color: PALETTE.green, labelOffsetPx: 12 }) +
          sc.angleArc(A, D, E, d.alphaLabel || 'α', { radiusPx: 18, color: PALETTE.accent, labelOffsetPx: 11 }) +
          sc.angleArc(D, E, A, d.betaLabel || 'β', { radiusPx: 18, color: PALETTE.accent, labelOffsetPx: 11 }) +
          sc.angleArc(C, F, G, d.deltaLabel || 'δ', { radiusPx: 18, color: PALETTE.amber, labelOffsetPx: 11 }) +
          sc.angleArc(F, G, C, d.thetaLabel || 'θ', { radiusPx: 18, color: PALETTE.amber, labelOffsetPx: 11 }) +
          sc.point(A) +
          sc.point(B) +
          sc.point(C) +
          sc.vertexLabel(B, 'B', mid(A, C), 14) +
          sc.vertexLabel(A, 'A', mid(B, C), 14) +
          sc.vertexLabel(C, 'C', mid(A, B), 14) +
          sc.vertexLabel(D, 'D', E, 12) +
          sc.vertexLabel(E, 'E', B, 12) +
          sc.vertexLabel(F, 'F', G, 12) +
          sc.vertexLabel(G, 'G', B, 12),
        'Triángulo con dos segmentos secantes en las esquinas inferiores'
      );
    }

    // Modo 'boomerang'
    const b1 = clamp(num(d.b1Deg, 26), 15, 45);
    const b2 = clamp(num(d.b2Deg, 28), 15, 45);
    const b3 = clamp(num(d.b3Deg, 54), 30, 85);

    const B = pt(0, 8);
    const A = pt(-6.5, 0);
    const C = pt(6.5, 0);
    const dirAB = sub(B, A);
    const dirCB = sub(B, C);
    const rayAD = add(A, rotate(dirAB, pt(0, 0), -b1));
    const rayCD = add(C, rotate(dirCB, pt(0, 0), b2));
    const D = intersectLines(A, rayAD, C, rayCD) || pt(0, 2.8);

    const sc = createScene([A, B, C, D], { pad: 34 });
    return sc.svg(
      sc.polygon([A, B, C, D], { fill: PALETTE.fill, stroke: PALETTE.line }) +
        sc.angleArc(B, A, D, d.b1Label || `${b1}°`, { radiusPx: 24, color: PALETTE.accent, labelOffsetPx: 13 }) +
        sc.angleArc(A, B, C, d.b3Label || `${b3}°`, { radiusPx: 22, color: PALETTE.accent, labelOffsetPx: 13 }) +
        sc.angleArc(D, C, B, d.b2Label || `${b2}°`, { radiusPx: 24, color: PALETTE.accent, labelOffsetPx: 13 }) +
        sc.angleArc(A, D, C, d.dLabel || 'x', { radiusPx: 20, color: PALETTE.green, labelOffsetPx: 13 }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.vertexLabel(A, 'A', D, 13) +
        sc.vertexLabel(B, 'B', D, 13) +
        sc.vertexLabel(C, 'C', D, 13) +
        sc.vertexLabel(D, 'D', B, 14),
      'Cuadrilátero cóncavo (boomerang)'
    );
  });

  // 7. Triángulo con dos isósceles internos o altura + mediana
  register('pdf1_tri_iso_altura', (d = {}) => {
    if (d.mode === 'altura_mediana') {
      const aVal = Math.max(1, num(d.ah, 4));
      const bVal = Math.max(aVal + 2, num(d.hc, 10));
      const total = aVal + bVal;
      const h = total * 0.58;
      const A = pt(0, 0);
      const H = pt(aVal, 0);
      const C = pt(total, 0);
      const M = pt(total / 2, 0);
      const B = pt(aVal, h);

      const sc = createScene([A, B, C, H, M], { pad: 36 });
      return sc.svg(
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
          sc.segment(B, H, { color: PALETTE.green }) +
          sc.segment(B, M, { color: PALETTE.amber }) +
          sc.rightAngle(A, H, B, 9) +
          sc.tickMark(A, M, 1, { color: PALETTE.amber }) +
          sc.tickMark(M, C, 1, { color: PALETTE.amber }) +
          sc.segmentLabel(A, H, d.ahLabel || `${aVal}`, -1, 14, { color: PALETTE.accent }) +
          sc.segmentLabel(H, C, d.hcLabel || `${bVal}`, -1, 26, { color: PALETTE.line }) +
          sc.segmentLabel(H, M, d.xLabel || 'x', -1, 14, { color: PALETTE.green }) +
          sc.point(A) +
          sc.point(B) +
          sc.point(C) +
          sc.point(H) +
          sc.point(M) +
          sc.vertexLabel(A, 'A', mid(B, C), 14) +
          sc.vertexLabel(B, 'B', mid(A, C), 14) +
          sc.vertexLabel(C, 'C', mid(A, B), 14) +
          sc.vertexLabel(H, 'H', B, 14) +
          sc.vertexLabel(M, 'M', B, 14),
        'Triángulo con altura BH y mediana BM'
      );
    }

    // Modo 'dos_iso'
    const phi = clamp(num(d.phiDeg, 118), 96, 148);
    const sumAC = 180 - phi;
    const alpha = sumAC * 0.46;
    const gamma = sumAC * 0.54;

    const B = pt(0, 5.5);
    const A = intersectLines(pt(-20, 0), pt(20, 0), B, add(B, rayPt(pt(0, 0), 180 + alpha, 1))) || pt(-10, 0);
    const C = intersectLines(pt(-20, 0), pt(20, 0), B, add(B, rayPt(pt(0, 0), -gamma, 1))) || pt(10, 0);
    const P = intersectLines(A, C, B, add(B, rayPt(pt(0, 0), 180 + 2 * alpha, 1))) || lerp(A, C, 0.35);
    const Q = intersectLines(A, C, B, add(B, rayPt(pt(0, 0), -2 * gamma, 1))) || lerp(A, C, 0.65);

    const sc = createScene([A, B, C, P, Q], { pad: 34 });
    return sc.svg(
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.segment(B, P, { color: PALETTE.accent }) +
        sc.segment(B, Q, { color: PALETTE.amber }) +
        sc.tickMark(A, P, 1, { color: PALETTE.accent }) +
        sc.tickMark(P, B, 1, { color: PALETTE.accent }) +
        sc.tickMark(B, Q, 2, { color: PALETTE.amber }) +
        sc.tickMark(Q, C, 2, { color: PALETTE.amber }) +
        sc.angleArc(A, B, C, d.phiLabel || `${phi}°`, { radiusPx: 26, color: PALETTE.line, labelOffsetPx: 14 }) +
        sc.angleArc(P, B, Q, d.xLabel || 'x', { radiusPx: 42, double: true, color: PALETTE.green, labelOffsetPx: 13 }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(P) +
        sc.point(Q) +
        sc.vertexLabel(A, 'A', C, 13) +
        sc.vertexLabel(B, 'B', mid(A, C), 14) +
        sc.vertexLabel(C, 'C', A, 13) +
        sc.vertexLabel(P, 'P', B, 14) +
        sc.vertexLabel(Q, 'Q', B, 14),
      'Triángulo obtusángulo con dos triángulos isósceles internos'
    );
  });

  // 8. Bisectrices notables: incentro, excentro + secante PR, altura + bisectrices
  register('pdf1_tri_bisect_notables', (d = {}) => {
    if (d.mode === 'excentro_pr') {
      const phi = clamp(num(d.phiDeg, 64), 34, 96);
      const B = pt(-2.5, 4.5);
      const A = pt(-5.5, 0);
      const C = pt(1.5, 0);

      const dirBA = norm(sub(A, B));
      const dirBC = norm(sub(C, B));
      const extA = add(A, scale(dirBA, 5));
      const extC = add(C, scale(dirBC, 5));

      const bisA = norm(add(dirBA, norm(sub(C, A))));
      const bisC = norm(add(dirBC, norm(sub(A, C))));
      const E = intersectLines(A, add(A, bisA), C, add(C, bisC)) || pt(5, -4);

      const P = lerp(A, E, 0.52);
      const R = lerp(C, E, 0.52);

      const sc = createScene([A, B, C, extA, extC, E, P, R], { pad: 34 });
      return sc.svg(
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
          sc.dashed(A, extA, { color: PALETTE.aux }) +
          sc.dashed(C, extC, { color: PALETTE.aux }) +
          sc.segment(A, E, { color: PALETTE.amber }) +
          sc.segment(C, E, { color: PALETTE.amber }) +
          sc.segment(P, R, { color: PALETTE.green }) +
          sc.angleArc(A, B, C, d.phiLabel || `${phi}°`, { radiusPx: 20, color: PALETTE.line, labelOffsetPx: 12 }) +
          sc.angleArc(C, A, P, 'α', { radiusPx: 18, color: PALETTE.aux, labelOffsetPx: 10 }) +
          sc.angleArc(P, A, extA, 'α', { radiusPx: 18, color: PALETTE.aux, labelOffsetPx: 10 }) +
          sc.angleArc(A, C, R, 'β', { radiusPx: 18, color: PALETTE.aux, labelOffsetPx: 10 }) +
          sc.angleArc(R, C, extC, 'β', { radiusPx: 18, color: PALETTE.aux, labelOffsetPx: 10 }) +
          sc.angleArc(E, P, R, d.pLabel || 'αₚ', { radiusPx: 18, color: PALETTE.green, labelOffsetPx: 12 }) +
          sc.angleArc(P, R, E, d.rLabel || 'βᵣ', { radiusPx: 18, color: PALETTE.green, labelOffsetPx: 12 }) +
          sc.point(A) +
          sc.point(B) +
          sc.point(C) +
          sc.point(P) +
          sc.point(R) +
          sc.point(E) +
          sc.vertexLabel(B, 'B', mid(A, C), 13) +
          sc.vertexLabel(A, 'A', C, 13) +
          sc.vertexLabel(C, 'C', A, 13) +
          sc.vertexLabel(P, 'P', R, 13) +
          sc.vertexLabel(R, 'R', P, 13) +
          sc.vertexLabel(E, 'E', B, 13),
        'Excentro E con segmento secante PR'
      );
    }

    if (d.mode === 'altura_bisect') {
      const phi = clamp(num(d.phiDeg, 62), 28, 86);
      const h = 7;
      const B = pt(0, h);
      const A = pt(-h * Math.tan(((phi * 0.45) * Math.PI) / 180), 0);
      const C = pt(h * Math.tan(((phi * 0.55) * Math.PI) / 180), 0);
      const H = footOfPerp(B, A, C);

      const dirAB = norm(sub(B, A));
      const dirAH = norm(sub(H, A));
      const bisA = norm(add(dirAB, dirAH));

      const dirBH = norm(sub(H, B));
      const dirBC = norm(sub(C, B));
      const bisB = norm(add(dirBH, dirBC));

      const P = intersectLines(A, add(A, bisA), B, add(B, bisB)) || pt(0.5, 2.5);

      const sc = createScene([A, B, C, H, P], { pad: 34 });
      return sc.svg(
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
          sc.segment(B, H, { color: PALETTE.aux }) +
          sc.rightAngle(A, H, B, 8) +
          sc.segment(A, P, { color: PALETTE.amber }) +
          sc.segment(B, P, { color: PALETTE.amber }) +
          sc.angleArc(A, B, C, d.phiLabel || `${phi}°`, { radiusPx: 28, color: PALETTE.line, labelOffsetPx: 13 }) +
          sc.angleArc(B, A, P, 'α', { radiusPx: 20, color: PALETTE.aux, labelOffsetPx: 10 }) +
          sc.angleArc(P, A, H, 'α', { radiusPx: 20, color: PALETTE.aux, labelOffsetPx: 10 }) +
          sc.angleArc(H, B, P, 'β', { radiusPx: 18, color: PALETTE.aux, labelOffsetPx: 10 }) +
          sc.angleArc(P, B, C, 'β', { radiusPx: 18, color: PALETTE.aux, labelOffsetPx: 10 }) +
          sc.angleArc(A, P, B, d.xLabel || 'x', { radiusPx: 18, color: PALETTE.green, labelOffsetPx: 12 }) +
          sc.point(A) +
          sc.point(B) +
          sc.point(C) +
          sc.point(H) +
          sc.point(P) +
          sc.vertexLabel(A, 'A', C, 13) +
          sc.vertexLabel(B, 'B', H, 14) +
          sc.vertexLabel(C, 'C', A, 13) +
          sc.vertexLabel(H, 'H', B, 14) +
          sc.vertexLabel(P, 'P', C, 13),
        'Altura BH y bisectrices interiores cortándose en P'
      );
    }

    // Modo 'incentro'
    const phi = clamp(num(d.phiDeg, 70), 30, 120);
    const B = pt(-0.5, 7);
    const A = pt(-6, 0);
    const C = pt(6.5, 0);

    const bisA = norm(add(norm(sub(B, A)), norm(sub(C, A))));
    const bisC = norm(add(norm(sub(B, C)), norm(sub(A, C))));
    const I = intersectLines(A, add(A, bisA), C, add(C, bisC)) || pt(0, 2.5);

    const sc = createScene([A, B, C, I], { pad: 34 });
    return sc.svg(
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.segment(A, I, { color: PALETTE.amber }) +
        sc.segment(C, I, { color: PALETTE.amber }) +
        sc.angleArc(A, B, C, d.phiLabel || `${phi}°`, { radiusPx: 22, color: PALETTE.line, labelOffsetPx: 13 }) +
        sc.angleArc(B, A, I, 'α', { radiusPx: 20, color: PALETTE.aux, labelOffsetPx: 11 }) +
        sc.angleArc(I, A, C, 'α', { radiusPx: 20, color: PALETTE.aux, labelOffsetPx: 11 }) +
        sc.angleArc(B, C, I, 'β', { radiusPx: 20, color: PALETTE.aux, labelOffsetPx: 11 }) +
        sc.angleArc(I, C, A, 'β', { radiusPx: 20, color: PALETTE.aux, labelOffsetPx: 11 }) +
        sc.angleArc(A, I, C, d.xLabel || 'x', { radiusPx: 20, color: PALETTE.green, labelOffsetPx: 13 }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(I) +
        sc.vertexLabel(A, 'A', C, 13) +
        sc.vertexLabel(B, 'B', I, 14) +
        sc.vertexLabel(C, 'C', A, 13) +
        sc.vertexLabel(I, 'I', B, 14),
      'Incentro I en triángulo ABC'
    );
  });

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
