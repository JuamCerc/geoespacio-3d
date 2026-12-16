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

  function decodeSvgEntities(s) {
    return String(s || '')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&');
  }

  function estimateTextHalfExtents(rawText, fontSize) {
    const plain = String(rawText ?? '');
    const sz = Math.max(8, num(fontSize, 12));
    const halfW = Math.max(6, plain.length * (sz * 0.305) + 0.6);
    const halfH = Math.max(6, sz * 0.55 + 0.4);
    return { halfW, halfH };
  }

  function clampTextBoxCenter(cx, cy, halfW, halfH) {
    const minCx = 12 + halfW;
    const maxCx = VIEW_W - 12 - halfW;
    const minCy = 12 + halfH;
    const maxCy = VIEW_H - 12 - halfH;
    return {
      cx: minCx <= maxCx ? clamp(cx, minCx, maxCx) : VIEW_W / 2,
      cy: minCy <= maxCy ? clamp(cy, minCy, maxCy) : VIEW_H / 2,
    };
  }

  function anchorFromCenter(cx, halfW, anchor) {
    if (anchor === 'start') return cx - halfW;
    if (anchor === 'end') return cx + halfW;
    return cx;
  }

  function centerFromAnchor(x, halfW, anchor) {
    if (anchor === 'start') return x + halfW;
    if (anchor === 'end') return x - halfW;
    return x;
  }

  function ptSegClosest(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    if (l2 < 1e-9) return { x: x1, y: y1, d: Math.hypot(px - x1, py - y1) };
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
    const qx = x1 + t * dx;
    const qy = y1 + t * dy;
    return { x: qx, y: qy, d: Math.hypot(px - qx, py - qy) };
  }

  function segIntersectsBox(x1, y1, x2, y2, bx0, by0, bx1, by1) {
    const cl = clipSegmentToBox({ x: x1, y: y1 }, { x: x2, y: y2 }, bx0, by0, bx1, by1);
    return Boolean(cl);
  }

  function boxSegDistance(cx, cy, halfW, halfH, s) {
    const bx0 = cx - halfW, bx1 = cx + halfW, by0 = cy - halfH, by1 = cy + halfH;
    if (segIntersectsBox(s.x1, s.y1, s.x2, s.y2, bx0, by0, bx1, by1)) return 0;
    const corners = [
      [bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1],
    ];
    let best = Infinity;
    for (const [px, py] of corners) {
      const d = ptSegClosest(px, py, s.x1, s.y1, s.x2, s.y2).d;
      if (d < best) best = d;
    }
    const checkEnd = (ex, ey) => {
      const dx = ex < bx0 ? bx0 - ex : ex > bx1 ? ex - bx1 : 0;
      const dy = ey < by0 ? by0 - ey : ey > by1 ? ey - by1 : 0;
      const d = Math.hypot(dx, dy);
      if (d < best) best = d;
    };
    checkEnd(s.x1, s.y1);
    checkEnd(s.x2, s.y2);
    return best;
  }

  function boxBoxDistance(a, b) {
    const gx = Math.abs(a.cx - b.cx) - (a.halfW + b.halfW);
    const gy = Math.abs(a.cy - b.cy) - (a.halfH + b.halfH);
    if (gx < 0 && gy < 0) return -Math.min(-gx, -gy);
    return Math.hypot(Math.max(0, gx), Math.max(0, gy));
  }

  function relaxSvgLabels(body) {
    if (!body || !body.includes('<text ')) return body;

    const segs = [];
    const lineRe = /<line\b[^>]*\bx1="([^"]+)"[^>]*\by1="([^"]+)"[^>]*\bx2="([^"]+)"[^>]*\by2="([^"]+)"[^>]*>/g;
    let m;
    while ((m = lineRe.exec(body)) !== null) {
      const x1 = Number(m[1]), y1 = Number(m[2]), x2 = Number(m[3]), y2 = Number(m[4]);
      if (Number.isFinite(x1) && Math.hypot(x2 - x1, y2 - y1) >= 8) {
        segs.push({ x1, y1, x2, y2 });
      }
    }
    const polyRe = /<(polygon|polyline)\b[^>]*\bpoints="([^"]+)"[^>]*>/g;
    while ((m = polyRe.exec(body)) !== null) {
      const isClosed = m[1] === 'polygon';
      const coords = m[2].trim().split(/\s+/).map((pair) => {
        const [px, py] = pair.split(',').map(Number);
        return { x: px, y: py };
      }).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
      for (let i = 0; i < coords.length - 1; i++) {
        const p1 = coords[i], p2 = coords[i + 1];
        if (Math.hypot(p2.x - p1.x, p2.y - p1.y) >= 8) {
          segs.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
        }
      }
      if (isClosed && coords.length >= 3) {
        const p1 = coords[coords.length - 1], p2 = coords[0];
        if (Math.hypot(p2.x - p1.x, p2.y - p1.y) >= 8) {
          segs.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
        }
      }
    }

    const items = [];
    const textRe = /<text\b([^>]*)>([\s\S]*?)<\/text>/g;
    while ((m = textRe.exec(body)) !== null) {
      const attrs = m[1];
      const inner = m[2];
      const xm = attrs.match(/\bx="([^"]+)"/);
      const ym = attrs.match(/\by="([^"]+)"/);
      if (!xm || !ym) continue;
      const x = Number(xm[1]);
      const y = Number(ym[1]);
      const sm = attrs.match(/\bfont-size="([^"]+)"/);
      const am = attrs.match(/\btext-anchor="([^"]+)"/);
      const size = sm ? Number(sm[1]) : 12;
      const anchor = am ? am[1] : 'middle';
      const plain = decodeSvgEntities(inner.replace(/<[^>]*>/g, ''));
      const { halfW, halfH } = estimateTextHalfExtents(plain, size);
      const rawCx = centerFromAnchor(x, halfW, anchor);
      const cl = clampTextBoxCenter(rawCx, y, halfW, halfH);
      items.push({
        full: m[0],
        index: m.index,
        len: m[0].length,
        attrs,
        inner,
        anchor,
        halfW,
        halfH,
        cx: cl.cx,
        cy: cl.cy,
        origCx: cl.cx,
        origCy: cl.cy,
      });
    }

    if (!items.length) return body;

    const MIN_TEXT_GAP = 12.2;
    const MIN_SEG_GAP = 4.2;

    for (let iter = 0; iter < 24; iter++) {
      const forces = items.map(() => ({ dx: 0, dy: 0 }));

      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j];
          const d = boxBoxDistance(a, b);
          if (d < MIN_TEXT_GAP) {
            let vx = a.cx - b.cx;
            let vy = a.cy - b.cy;
            const vLen = Math.hypot(vx, vy);
            if (vLen < 0.5) {
              vx = (i % 2 === 0 ? 1 : -1);
              vy = (j % 2 === 0 ? -1 : 1);
            } else {
              vx /= vLen;
              vy /= vLen;
            }
            const push = d <= 0 ? (-d + 6.5) * 0.62 : (MIN_TEXT_GAP - d) * 0.42;
            forces[i].dx += vx * push;
            forces[i].dy += vy * push;
            forces[j].dx -= vx * push;
            forces[j].dy -= vy * push;
          }
        }
      }

      for (let i = 0; i < items.length; i++) {
        const a = items[i];
        for (let k = 0; k < segs.length; k++) {
          const s = segs[k];
          const d = boxSegDistance(a.cx, a.cy, a.halfW, a.halfH, s);
          if (d < MIN_SEG_GAP) {
            const q = ptSegClosest(a.cx, a.cy, s.x1, s.y1, s.x2, s.y2);
            let nx = a.cx - q.x;
            let ny = a.cy - q.y;
            const nLen = Math.hypot(nx, ny);
            if (nLen < 0.4) {
              const sdx = s.x2 - s.x1, sdy = s.y2 - s.y1;
              const sl = Math.hypot(sdx, sdy) || 1;
              nx = -sdy / sl;
              ny = sdx / sl;
              if (nx * (a.origCx - VIEW_W / 2) + ny * (a.origCy - VIEW_H / 2) < 0) {
                nx = -nx;
                ny = -ny;
              }
            } else {
              nx /= nLen;
              ny /= nLen;
            }
            const push = (MIN_SEG_GAP - d) * 0.36;
            forces[i].dx += nx * push;
            forces[i].dy += ny * push;
          }
        }
      }

      let moved = false;
      for (let i = 0; i < items.length; i++) {
        const fx = clamp(forces[i].dx, -9, 9);
        const fy = clamp(forces[i].dy, -9, 9);
        if (Math.abs(fx) > 0.05 || Math.abs(fy) > 0.05) {
          const cl = clampTextBoxCenter(items[i].cx + fx, items[i].cy + fy, items[i].halfW, items[i].halfH);
          items[i].cx = cl.cx;
          items[i].cy = cl.cy;
          moved = true;
        }
      }
      if (!moved) break;
    }

    // Seguridad final contra cualquier solapamiento directo residual (<= 0.5 px)
    for (let i = 0; i < items.length; i++) {
      let minOther = Infinity;
      for (let j = 0; j < items.length; j++) {
        if (i === j) continue;
        minOther = Math.min(minOther, boxBoxDistance(items[i], items[j]));
      }
      if (minOther <= 0.5) {
        let bestCand = { cx: items[i].cx, cy: items[i].cy };
        let bestScore = minOther;
        const radii = [12, 18, 24, 30, 38];
        for (const rad of radii) {
          for (let angIdx = 0; angIdx < 16; angIdx++) {
            const ang = (angIdx * Math.PI * 2) / 16;
            const cand = clampTextBoxCenter(
              items[i].origCx + Math.cos(ang) * rad,
              items[i].origCy + Math.sin(ang) * rad,
              items[i].halfW,
              items[i].halfH
            );
            const probe = { cx: cand.cx, cy: cand.cy, halfW: items[i].halfW, halfH: items[i].halfH };
            let mTxt = Infinity;
            for (let j = 0; j < items.length; j++) {
              if (i === j) continue;
              mTxt = Math.min(mTxt, boxBoxDistance(probe, items[j]));
            }
            let mSeg = 8;
            for (let k = 0; k < segs.length; k++) {
              mSeg = Math.min(mSeg, boxSegDistance(probe.cx, probe.cy, probe.halfW, probe.halfH, segs[k]));
            }
            const score = Math.min(mTxt, 13) * 2 + Math.min(mSeg, 5) - Math.hypot(cand.cx - items[i].origCx, cand.cy - items[i].origCy) * 0.03;
            if (mTxt > 1.5 && score > bestScore) {
              bestScore = score;
              bestCand = cand;
            }
          }
        }
        items[i].cx = bestCand.cx;
        items[i].cy = bestCand.cy;
      }
    }

    let out = '';
    let cursor = 0;
    for (const it of items) {
      out += body.slice(cursor, it.index);
      const finalX = anchorFromCenter(it.cx, it.halfW, it.anchor);
      const finalY = it.cy;
      const newAttrs = it.attrs
        .replace(/\bx="[^"]+"/, `x="${f(finalX)}"`)
        .replace(/\by="[^"]+"/, `y="${f(finalY)}"`);
      out += `<text${newAttrs}>${it.inner}</text>`;
      cursor = it.index + it.len;
    }
    out += body.slice(cursor);
    return out;
  }

  function wrapSvg(body, ariaLabel = 'Diagrama geométrico') {
    const safeAria = esc(ariaLabel);
    const relaxed = relaxSvgLabels(body);
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" ` +
      `role="img" aria-label="${safeAria}" ` +
      `class="w-full h-auto rounded-xl border select-none block" ` +
      `style="background:${PALETTE.bg};border-color:${PALETTE.border};">` +
      relaxed +
      `</svg>`
    );
  }

  function svgText(x, y, text, opts = {}) {
    const rawStr = String(text ?? '');
    const txt = esc(rawStr);
    if (!txt) return '';
    const color = opts.color || PALETTE.text;
    const size = num(opts.size, 12);
    const anchor = opts.anchor || 'middle';
    const weight = opts.weight || '600';
    const { halfW, halfH } = estimateTextHalfExtents(rawStr, size);
    const rawCx = centerFromAnchor(num(x, VIEW_W / 2), halfW, anchor);
    const clamped = clampTextBoxCenter(rawCx, num(y, VIEW_H / 2), halfW, halfH);
    const cx = anchorFromCenter(clamped.cx, halfW, anchor);
    const cy = clamped.cy;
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

  // --------------------------------------------------------------------------
  // Mini-motor de proyección ortográfica 3D (sistema derecho: X der, Y atrás, Z arriba)
  // --------------------------------------------------------------------------
  function p3(x, y, z) {
    return { x: num(x, 0), y: num(y, 0), z: num(z, 0) };
  }

  function add3(a, b) {
    return { x: num(a.x) + num(b.x), y: num(a.y) + num(b.y), z: num(a.z) + num(b.z) };
  }

  function sub3(a, b) {
    return { x: num(a.x) - num(b.x), y: num(a.y) - num(b.y), z: num(a.z) - num(b.z) };
  }

  function scale3(a, k) {
    const s = num(k, 1);
    return { x: num(a.x) * s, y: num(a.y) * s, z: num(a.z) * s };
  }

  function lerp3(a, b, t) {
    const k = num(t, 0);
    return {
      x: num(a.x) + (num(b.x) - num(a.x)) * k,
      y: num(a.y) + (num(b.y) - num(a.y)) * k,
      z: num(a.z) + (num(b.z) - num(a.z)) * k,
    };
  }

  function mid3(a, b) {
    return lerp3(a, b, 0.5);
  }

  function project3D(p, cam = {}) {
    const yaw = (num(cam?.yawDeg, 24) * Math.PI) / 180;
    const pitch = (num(cam?.pitchDeg, 22) * Math.PI) / 180;
    const px = num(p?.x, 0);
    const py = num(p?.y, 0);
    const pz = num(p?.z, 0);
    const yr = -px * Math.sin(yaw) + py * Math.cos(yaw);
    const u = px * Math.cos(yaw) + py * Math.sin(yaw);
    const v = pz * Math.cos(pitch) + yr * Math.sin(pitch);
    return pt(u, v);
  }

  function ellipse3DBounds(center3, r, cam = {}) {
    const c = project3D(center3, cam);
    const pitch = (num(cam?.pitchDeg, 22) * Math.PI) / 180;
    const rad = Math.max(0, num(r, 0));
    const ry = rad * Math.abs(Math.sin(pitch));
    return [
      pt(c.x - rad, c.y - ry),
      pt(c.x + rad, c.y - ry),
      pt(c.x + rad, c.y + ry),
      pt(c.x - rad, c.y + ry),
    ];
  }

  function ellipse3D(scene, center3, r, cam = {}, opts = {}) {
    const c = scene.toSvg(project3D(center3, cam));
    const pitch = (num(cam?.pitchDeg, 22) * Math.PI) / 180;
    const rad = Math.max(0, num(r, 0));
    const rx = Math.max(0.5, rad * scene.scale);
    const ry = Math.max(0.5, rad * Math.abs(Math.sin(pitch)) * scene.scale);
    const stroke = opts.stroke || opts.color || PALETTE.line;
    const backStroke = opts.backStroke || PALETTE.aux;
    const width = num(opts.width, 2);
    const fullSolid = Boolean(opts.fullSolid);
    const dashedBack = opts.dashedBack !== false;
    let out = '';
    if (opts.fill) {
      out += `<ellipse cx="${f(c.x)}" cy="${f(c.y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${opts.fill}" stroke="none"/>`;
    }
    if (fullSolid || !dashedBack) {
      out += `<ellipse cx="${f(c.x)}" cy="${f(c.y)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${stroke}" stroke-width="${f(width)}"/>`;
      return out;
    }
    const xL = c.x - rx;
    const xR = c.x + rx;
    out += `<path d="M ${f(xL)} ${f(c.y)} A ${f(rx)} ${f(ry)} 0 0 1 ${f(xR)} ${f(c.y)}" fill="none" stroke="${backStroke}" stroke-width="${f(num(opts.backWidth, 1.5))}" stroke-dasharray="5 4" stroke-linecap="round"/>`;
    out += `<path d="M ${f(xL)} ${f(c.y)} A ${f(rx)} ${f(ry)} 0 0 0 ${f(xR)} ${f(c.y)}" fill="none" stroke="${stroke}" stroke-width="${f(width)}" stroke-linecap="round"/>`;
    return out;
  }

  function coneTangentPoints(cx, cy, rx, ry, apexY) {
    const H = Math.abs(num(cy) - num(apexY));
    const rX = Math.max(0.5, num(rx, 1));
    const rY = Math.max(0.5, num(ry, 1));
    if (H <= rY) {
      return {
        left: { x: num(cx) - rX, y: num(cy) },
        right: { x: num(cx) + rX, y: num(cy) },
      };
    }
    const dy = (rY * rY) / H;
    const dx = rX * Math.sqrt(Math.max(0, 1 - (rY * rY) / (H * H)));
    const ty = num(cy) + (num(apexY) < num(cy) ? -dy : dy);
    return {
      left: { x: num(cx) - dx, y: ty },
      right: { x: num(cx) + dx, y: ty },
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
    p3,
    add3,
    sub3,
    scale3,
    lerp3,
    mid3,
    project3D,
    ellipse3DBounds,
    ellipse3D,
    coneTangentPoints,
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
      const angC = clamp(180 - a, 12, 160);
      const angB = clamp(b, angC + 10, 168);
      const B = rayPt(O, angB, R);
      const C = rayPt(O, angC, R);

      const sc = createScene([O, A, B, C, D], { pad: 34 });
      const rX = 30;
      const rBod = 54;
      const rAoc = 78;
      return sc.svg(
        sc.line(A, D, { extendPx: 14, color: PALETTE.line }) +
          sc.segment(O, B) +
          sc.segment(O, C) +
          sc.angleArc(B, O, C, d.xLabel || 'x', { radiusPx: rX, color: PALETTE.green, labelOffsetPx: 12 }) +
          sc.angleArc(B, O, D, d.bodLabel || `${b}°`, { radiusPx: rBod, color: PALETTE.amber, labelOffsetPx: 13 }) +
          sc.angleArc(A, O, C, d.aocLabel || `${a}°`, { radiusPx: rAoc, color: PALETTE.accent, labelOffsetPx: 13 }) +
          sc.point(O) +
          sc.vertexLabel(O, 'O', pt(0, 4), 14) +
          sc.vertexLabel(A, 'A', pt(A.x, A.y + 3), 13) +
          sc.vertexLabel(B, 'B', O, 13) +
          sc.vertexLabel(C, 'C', O, 13) +
          sc.vertexLabel(D, 'D', pt(D.x, D.y + 3), 13),
        'Ángulos consecutivos solapados sobre un ángulo llano'
      );
    }

    const totalDeg = clamp(num(d.totalDeg, 160), 90, 180);
    const a2 = clamp(num(d.aobDeg, totalDeg * 0.35), 32, totalDeg * 0.45);
    const g2 = clamp(num(d.codDeg, totalDeg * 0.35), 32, totalDeg * 0.45);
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
    const rA1 = 36;
    const rA2 = a2 / 2 < 28 ? 52 : 36;
    const rG1 = 36;
    const rG2 = g2 / 2 < 28 ? 52 : 36;
    let body =
      sc.segment(O, A) +
      sc.segment(O, B) +
      sc.segment(O, C) +
      sc.segment(O, D) +
      sc.dashed(O, X, { color: PALETTE.green, width: 1.7 }) +
      sc.dashed(O, Y, { color: PALETTE.green, width: 1.7 }) +
      sc.angleArc(A, O, X, 'α', { radiusPx: rA1, color: PALETTE.aux, labelOffsetPx: 12 }) +
      sc.angleArc(X, O, B, 'α', { radiusPx: rA2, color: PALETTE.aux, labelOffsetPx: 12 }) +
      sc.angleArc(C, O, Y, 'γ', { radiusPx: rG1, color: PALETTE.aux, labelOffsetPx: 12 }) +
      sc.angleArc(Y, O, D, 'γ', { radiusPx: rG2, color: PALETTE.aux, labelOffsetPx: 12 }) +
      sc.angleArc(B, O, C, d.betaLabel || `${Math.round(betaDeg)}°`, { radiusPx: 26, color: PALETTE.amber, labelOffsetPx: 13 }) +
      sc.angleArc(X, O, Y, d.xLabel || 'x', { radiusPx: 48, double: true, color: PALETTE.accent, labelOffsetPx: 13 });

    const totalLbl = d.totalLabel || (totalDeg === 180 ? '180°' : '');
    if (totalLbl) {
      body += sc.angleArc(A, O, D, totalLbl, { radiusPx: 66, color: PALETTE.line, labelOffsetPx: 13 });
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
      const betaLblPt = rayPt(O, beta * 0.75, 1);
      const sO = sc.toSvg(O);
      const sBetaDir = norm(sub(sc.toSvg(betaLblPt), sO));
      const betaPos = add(sO, scale(sBetaDir, 80));
      return sc.svg(
        sc.line(A, C, { extendPx: 14, color: PALETTE.line }) +
          sc.segment(O, B) +
          sc.dashed(O, M, { color: PALETTE.green, width: 1.7 }) +
          sc.segment(O, N, { color: PALETTE.amber }) +
          sc.rightAngle(M, O, N, 9) +
          sc.angleArc(A, O, M, 'α', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 11 }) +
          sc.angleArc(M, O, B, 'α', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 11 }) +
          sc.angleArc(B, O, C, '', { radiusPx: 64, color: PALETTE.line }) +
          svgText(betaPos.x, betaPos.y, d.betaLabel || `${beta}°`, { color: PALETTE.line, size: 11.5 }) +
          sc.angleArc(N, O, C, d.xLabel || 'x', { radiusPx: 50, color: PALETTE.accent, labelOffsetPx: 14 }) +
          sc.point(O) +
          sc.vertexLabel(O, 'O', pt(0, 4), 14) +
          sc.vertexLabel(A, 'A', pt(A.x, A.y + 3), 13) +
          sc.vertexLabel(B, 'B', O, 13) +
          sc.vertexLabel(C, 'C', pt(C.x, C.y + 3), 13) +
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
      sc.angleArc(A, O, B, d.qLabel || 'α', { radiusPx: 30, color: PALETTE.accent, labelOffsetPx: 13 }) +
      sc.angleArc(A, O, P, d.pLabel || '4α', { radiusPx: 42, color: PALETTE.amber, labelOffsetPx: 14 });

    if (d.target === 'POC') {
      body += sc.angleArc(P, O, C, d.xLabel || 'x', { radiusPx: 32, color: PALETTE.green, labelOffsetPx: 14 });
    } else {
      // Arco x en AOB' por debajo de la horizontal (Q3-Q4, cero colisión)
      body += sc.angleArc(A, O, Bp, d.xLabel || 'x', { radiusPx: 34, color: PALETTE.green, labelOffsetPx: 14 });
    }

    const bPerp = perp(norm(sub(B, Bp)));
    body +=
      sc.point(O) +
      sc.vertexLabel(O, 'O', pt(-2, 3), 14) +
      sc.vertexLabel(A, 'A', pt(A.x, A.y + 3), 13) +
      sc.vertexLabel(C, 'C', pt(C.x, C.y + 3), 13) +
      sc.vertexLabel(B, 'B', sub(B, bPerp), 13) +
      sc.vertexLabel(Bp, "B'", add(Bp, bPerp), 13) +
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
        sc.vertexLabel(L1L, 'L₁', pt(minX + 1, h - 2), 12) +
        sc.vertexLabel(L2L, 'L₂', pt(minX + 1, -h + 2), 12),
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
        sc.angleArc(L1R, P0, P1, d.l0 || `${a1}°`, { radiusPx: 26, color: PALETTE.amber, labelOffsetPx: 14 }) +
        sc.angleArc(P0, P1, P2, d.l1 || `${a1 + phi1}°`, { radiusPx: 18, color: PALETTE.green, labelOffsetPx: 12 }) +
        sc.angleArc(P1, P2, P3, d.l2 || `${phi1 + b}°`, { radiusPx: 18, color: PALETTE.green, labelOffsetPx: 12 }) +
        sc.angleArc(L2L, P3, P2, d.l3 || 'x', { radiusPx: 26, color: PALETTE.amber, labelOffsetPx: 13 }) +
        sc.point(P0) +
        sc.point(P1) +
        sc.point(P2) +
        sc.point(P3) +
        sc.vertexLabel(L1L, 'L₁', pt(minX + 1, P0.y - 2), 12) +
        sc.vertexLabel(L2L, 'L₂', pt(minX + 1, P3.y + 2), 12),
      'Poligonal de tres segmentos entre rectas paralelas'
    );
  });

  // 5. Paralelas con rayos proporcionales (bisectrices / particiones)
  register('pdf1_par_bisect_ab', (d = {}) => {
    const k = clamp(num(d.k, 3), 2, 5);
    const m = clamp(num(d.m, 1), 1, k - 1);
    const alpha = clamp(num(d.alphaDeg, 18), 8, 26);
    const beta = clamp(num(d.betaDeg, 20), 8, 26);

    const kA = clamp(k * alpha, 32, 76);
    const kB = clamp(k * beta, 32, 76);
    const mA = clamp(m * alpha, 18, kA - 12);
    const mB = clamp(m * beta, 18, kB - 12);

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

    const fmtCoef = (s) => String(s).replace(/^1([αβ])$/, '$1');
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
        sc.angleArc(L1R, A, Q, fmtCoef(d.aTop || `${m === 1 ? '' : m}α`), { radiusPx: 38, color: PALETTE.accent, labelOffsetPx: 15 }) +
        sc.angleArc(Q, A, P, fmtCoef(d.aBot || `${k - m === 1 ? '' : k - m}α`), { radiusPx: 54, color: PALETTE.amber, labelOffsetPx: 14 }) +
        sc.angleArc(L2R, B, Q, fmtCoef(d.bBot || `${m === 1 ? '' : m}β`), { radiusPx: 38, color: PALETTE.accent, labelOffsetPx: 15 }) +
        sc.angleArc(Q, B, P, fmtCoef(d.bTop || `${k - m === 1 ? '' : k - m}β`), { radiusPx: 54, color: PALETTE.amber, labelOffsetPx: 14 }) +
        sc.angleArc(A, P, B, d.mLabel || `${Math.round(kA + kB)}°`, { radiusPx: 20, color: PALETTE.amber, labelOffsetPx: 12 }) +
        sc.angleArc(A, Q, B, d.xLabel || 'x', { radiusPx: 14, color: PALETTE.green, labelOffsetPx: 10 }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(P) +
        sc.point(Q) +
        sc.vertexLabel(A, 'A', pt(0, 0), 13) +
        sc.vertexLabel(B, 'B', pt(0, 0), 13) +
        sc.vertexLabel(P, 'P', Q, 16) +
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
      const aePx = dist(sc.toSvg(A), sc.toSvg(E));
      const cgPx = dist(sc.toSvg(C), sc.toSvg(G));
      const rDE = clamp(aePx * 0.42, 12, 20);
      const rFG = clamp(cgPx * 0.42, 12, 20);
      return sc.svg(
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
          sc.segment(D, E, { color: PALETTE.accent }) +
          sc.segment(F, G, { color: PALETTE.amber }) +
          sc.angleArc(A, B, C, d.phiLabel || `${phi}°`, { radiusPx: 22, color: PALETTE.green, labelOffsetPx: 12 }) +
          sc.angleArc(A, D, E, d.alphaLabel || 'α', { radiusPx: 24, color: PALETTE.accent, labelOffsetPx: 13 }) +
          sc.angleArc(D, E, A, d.betaLabel || 'β', { radiusPx: rDE, color: PALETTE.accent, labelOffsetPx: 11 }) +
          sc.angleArc(C, F, G, d.deltaLabel || 'δ', { radiusPx: 24, color: PALETTE.amber, labelOffsetPx: 13 }) +
          sc.angleArc(F, G, C, d.thetaLabel || 'θ', { radiusPx: rFG, color: PALETTE.amber, labelOffsetPx: 11 }) +
          sc.point(A) +
          sc.point(B) +
          sc.point(C) +
          sc.vertexLabel(B, 'B', mid(A, C), 14) +
          sc.vertexLabel(A, 'A', mid(B, C), 14) +
          sc.vertexLabel(C, 'C', mid(A, B), 14) +
          sc.vertexLabel(D, 'D', C, 14) +
          sc.vertexLabel(E, 'E', B, 12) +
          sc.vertexLabel(F, 'F', A, 14) +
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
        sc.angleArc(B, A, D, d.b1Label || `${b1}°`, { radiusPx: 28, color: PALETTE.accent, labelOffsetPx: 14 }) +
        sc.angleArc(A, B, C, d.b3Label || `${b3}°`, { radiusPx: 24, color: PALETTE.accent, labelOffsetPx: 13 }) +
        sc.angleArc(D, C, B, d.b2Label || `${b2}°`, { radiusPx: 28, color: PALETTE.accent, labelOffsetPx: 14 }) +
        sc.angleArc(A, D, C, d.dLabel || 'x', { radiusPx: 20, color: PALETTE.green, labelOffsetPx: 13 }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.vertexLabel(A, 'A', D, 13) +
        sc.vertexLabel(B, 'B', D, 13) +
        sc.vertexLabel(C, 'C', D, 13) +
        sc.vertexLabel(D, 'D', B, 16),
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
      const hmPx = dist(sc.toSvg(H), sc.toSvg(M));
      return sc.svg(
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
          sc.segment(B, H, { color: PALETTE.green }) +
          sc.segment(B, M, { color: PALETTE.amber }) +
          sc.rightAngle(A, H, B, 9) +
          sc.tickMark(A, M, 1, { color: PALETTE.amber }) +
          sc.tickMark(M, C, 1, { color: PALETTE.amber }) +
          sc.segmentLabel(A, H, d.ahLabel || `${aVal}`, -1, 14, { color: PALETTE.accent }) +
          sc.segmentLabel(H, C, d.hcLabel || `${bVal}`, -1, 26, { color: PALETTE.line }) +
          sc.segmentLabel(H, M, d.xLabel || 'x', 1, hmPx < 36 ? 28 : 14, { color: PALETTE.green }) +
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
    const sB = sc.toSvg(B), sP = sc.toSvg(P), sQ = sc.toSvg(Q);
    const xBisDir = norm(add(norm(sub(sP, sB)), norm(sub(sQ, sB))));
    const xPos = add(sB, scale(xBisDir, phi < 104 ? dist(sB, sP) * 0.80 : dist(sB, sP) * 0.34));
    return sc.svg(
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.segment(B, P, { color: PALETTE.accent }) +
        sc.segment(B, Q, { color: PALETTE.amber }) +
        sc.tickMark(A, P, 1, { color: PALETTE.accent }) +
        sc.tickMark(P, B, 1, { color: PALETTE.accent }) +
        sc.tickMark(B, Q, 2, { color: PALETTE.amber }) +
        sc.tickMark(Q, C, 2, { color: PALETTE.amber }) +
        sc.angleArc(A, B, C, '', { radiusPx: 22, color: PALETTE.line }) +
        svgText(sB.x, sB.y - 28, d.phiLabel || `${phi}°`, { color: PALETTE.line, size: 11.5 }) +
        sc.angleArc(P, B, Q, '', { radiusPx: 26, double: true, color: PALETTE.green }) +
        svgText(xPos.x, xPos.y, d.xLabel || 'x', { color: PALETTE.green, size: 11.5 }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(P) +
        sc.point(Q) +
        sc.vertexLabel(A, 'A', C, 13) +
        sc.vertexLabel(B, 'B', mid(A, C), 14) +
        sc.vertexLabel(C, 'C', A, 15) +
        sc.vertexLabel(P, 'P', B, 14) +
        sc.vertexLabel(Q, 'Q', B, 14),
      'Triángulo obtusángulo con dos triángulos isósceles internos'
    );
  });

  // 8. Bisectrices notables: incentro, excentro + secante PR, altura + bisectrices
  register('pdf1_tri_bisect_notables', (d = {}) => {
    if (d.mode === 'excentro_pr') {
      const phi = clamp(num(d.phiDeg, 64), 34, 96);
      const B = pt(-2.5, 5.5);
      const A = pt(-6.5, 0);
      const C = pt(2.0, 0);

      const dirBA = norm(sub(A, B));
      const dirBC = norm(sub(C, B));
      const extA = add(A, scale(dirBA, 5));
      const extC = add(C, scale(dirBC, 5));

      const bisA = norm(add(dirBA, norm(sub(C, A))));
      const bisC = norm(add(dirBC, norm(sub(A, C))));
      const E = intersectLines(A, add(A, bisA), C, add(C, bisC)) || pt(5, -4);

      const P = lerp(A, E, 0.48);
      const R = lerp(C, E, 0.48);

      const sc = createScene([A, B, C, extA, extC, E, P, R], { pad: 34 });
      return sc.svg(
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
          sc.dashed(A, extA, { color: PALETTE.aux }) +
          sc.dashed(C, extC, { color: PALETTE.aux }) +
          sc.segment(A, E, { color: PALETTE.amber }) +
          sc.segment(C, E, { color: PALETTE.amber }) +
          sc.segment(P, R, { color: PALETTE.green }) +
          sc.angleArc(A, B, C, d.phiLabel || `${phi}°`, { radiusPx: 20, color: PALETTE.line, labelOffsetPx: 12 }) +
          sc.angleArc(C, A, P, 'α', { radiusPx: 12, color: PALETTE.aux, labelOffsetPx: 8 }) +
          sc.angleArc(P, A, extA, 'α', { radiusPx: 21, color: PALETTE.aux, labelOffsetPx: 8 }) +
          sc.angleArc(A, C, R, 'β', { radiusPx: 12, color: PALETTE.aux, labelOffsetPx: 8 }) +
          sc.angleArc(R, C, extC, 'β', { radiusPx: 21, color: PALETTE.aux, labelOffsetPx: 8 }) +
          sc.angleArc(E, P, R, d.pLabel || 'αₚ', { radiusPx: 11, color: PALETTE.green, labelOffsetPx: 8 }) +
          sc.angleArc(P, R, E, d.rLabel || 'βᵣ', { radiusPx: 11, color: PALETTE.green, labelOffsetPx: 8 }) +
          sc.point(A) +
          sc.point(B) +
          sc.point(C) +
          sc.point(P) +
          sc.point(R) +
          sc.point(E) +
          sc.vertexLabel(B, 'B', mid(A, C), 13) +
          sc.vertexLabel(A, 'A', C, 13) +
          sc.vertexLabel(C, 'C', pt(C.x, C.y - 3), 14) +
          sc.vertexLabel(P, 'P', R, 14) +
          sc.vertexLabel(R, 'R', P, 14) +
          sc.vertexLabel(E, 'E', B, 13),
        'Excentro E con segmento secante PR'
      );
    }

    if (d.mode === 'altura_bisect') {
      const phi = clamp(num(d.phiDeg, 62), 54, 86);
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
      const sA = sc.toSvg(A);
      const sB = sc.toSvg(B);
      const sP = sc.toSvg(P);
      const xDir = norm(add(norm(sub(sA, sP)), norm(sub(sB, sP))));
      const xPos = add(sP, scale(xDir, 13));
      return sc.svg(
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
          sc.segment(B, H, { color: PALETTE.aux }) +
          sc.rightAngle(A, H, B, 8) +
          sc.segment(A, P, { color: PALETTE.amber }) +
          sc.segment(B, P, { color: PALETTE.amber }) +
          sc.angleArc(A, B, C, '', { radiusPx: 46, color: PALETTE.line }) +
          sc.vertexLabel(B, d.phiLabel || `${phi}°`, pt(B.x, B.y - 3), 24, { color: PALETTE.line }) +
          sc.angleArc(B, A, P, 'α', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 12 }) +
          sc.angleArc(P, A, H, 'α', { radiusPx: 40, color: PALETTE.aux, labelOffsetPx: 12 }) +
          sc.angleArc(H, B, P, 'β', { radiusPx: 42, color: PALETTE.aux, labelOffsetPx: 12 }) +
          sc.angleArc(P, B, C, 'β', { radiusPx: 56, color: PALETTE.aux, labelOffsetPx: 12 }) +
          sc.angleArc(A, P, B, '', { radiusPx: 14, color: PALETTE.green }) +
          svgText(xPos.x, xPos.y, d.xLabel || 'x', { color: PALETTE.green, size: 11.5 }) +
          sc.point(A) +
          sc.point(B) +
          sc.point(C) +
          sc.point(H) +
          sc.point(P) +
          sc.vertexLabel(A, 'A', C, 13) +
          sc.vertexLabel(B, 'B', pt(B.x + 2, B.y - 1), 14) +
          sc.vertexLabel(C, 'C', A, 15) +
          sc.vertexLabel(H, 'H', B, 14) +
          sc.vertexLabel(P, 'P', B, 14),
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
        sc.angleArc(B, A, I, 'α', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 12 }) +
        sc.angleArc(I, A, C, 'α', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 12 }) +
        sc.angleArc(B, C, I, 'β', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 12 }) +
        sc.angleArc(I, C, A, 'β', { radiusPx: 26, color: PALETTE.aux, labelOffsetPx: 12 }) +
        sc.angleArc(A, I, C, d.xLabel || 'x', { radiusPx: 20, color: PALETTE.green, labelOffsetPx: 13 }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(I) +
        sc.vertexLabel(A, 'A', C, 13) +
        sc.vertexLabel(B, 'B', I, 14) +
        sc.vertexLabel(C, 'C', A, 15) +
        sc.vertexLabel(I, 'I', B, 14),
      'Incentro I en triángulo ABC'
    );
  });

  // ==================== PDF 1B: CAP. 3 CONGRUENCIA Y CAP. 4 CUADRILÁTEROS ====================
  // 9. Triángulo rectángulo con mediatrices de AD y DC pasando por M y N
  register('pdf1_cong_med_rect', (d = {}) => {
    const a = Math.max(1, num(d.a, 6));
    const b = Math.max(1, num(d.b, 8));
    const alpha = clamp(Math.atan2(b, a), (32 * Math.PI) / 180, (58 * Math.PI) / 180);
    const cosA = Math.cos(alpha);
    const sinA = Math.sin(alpha);
    const AC = 2 * a * cosA + 2 * b * sinA;
    const H = AC * cosA;
    const W = AC * sinA;

    const B = pt(0, 0);
    const A = pt(0, H);
    const C = pt(W, 0);
    const D = add(A, scale(pt(sinA, -cosA), 2 * a * cosA));
    const M = pt(0, H - a);
    const N = pt(W - b, 0);
    const P = mid(A, D);
    const Q = mid(D, C);

    const sc = createScene([A, B, C, D, M, N, P, Q], { pad: 36 });
    return sc.svg(
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.rightAngle(A, B, C, 9) +
        sc.segment(P, M, { color: PALETTE.aux }) +
        sc.segment(Q, N, { color: PALETTE.aux }) +
        sc.rightAngle(D, P, M, 8) +
        sc.rightAngle(C, Q, N, 8) +
        sc.tickMark(A, P, 1, { color: PALETTE.accent }) +
        sc.tickMark(P, D, 1, { color: PALETTE.accent }) +
        sc.tickMark(D, Q, 2, { color: PALETTE.amber }) +
        sc.tickMark(Q, C, 2, { color: PALETTE.amber }) +
        sc.segment(M, N, { color: PALETTE.green, width: 2.3 }) +
        sc.segmentLabel(A, M, d.amLabel || `${a}`, 1, 16, { color: PALETTE.accent }) +
        sc.segmentLabel(lerp(N, C, 0.45), C, d.ncLabel || `${b}`, 1, 17, { color: PALETTE.amber }) +
        sc.segmentLabel(M, N, d.mnLabel || 'x', 1, 14, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.point(M) +
        sc.point(N) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(B, 'B', mid(A, C), 14) +
        sc.vertexLabel(C, 'C', pt(A.x, B.y), 16) +
        sc.vertexLabel(D, 'D', B, 13) +
        sc.vertexLabel(M, 'M', C, 13) +
        sc.vertexLabel(N, 'N', B, 14),
      'Triángulo rectángulo con dos mediatrices y segmento MN'
    );
  });

  // 10. Base media oculta por prolongación CB -> P (sin trazar QM)
  register('pdf1_cong_bm_prolong', (d = {}) => {
    const L = Math.max(4, num(d.ac, 12));
    const theta2 = clamp(num(d.theta2Deg, 53), 25, 68);
    const theta1 = 90 - theta2;
    const rad2 = (theta2 * Math.PI) / 180;
    const dB = (0.5 * L) / Math.cos(rad2);

    const A = pt(0, 0);
    const C = pt(L, 0);
    const B = add(C, pt(dB * Math.cos(Math.PI - rad2), dB * Math.sin(Math.PI - rad2)));
    const Q = mid(A, B);
    const P = intersectLines(C, B, Q, pt(Q.x, Q.y + 1)) || pt(Q.x, B.y * 1.4);

    const sc = createScene([A, B, C, P, Q], { pad: 36 });
    return sc.svg(
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.segment(B, P, { color: PALETTE.line }) +
        sc.segment(P, Q, { color: PALETTE.green, width: 2.2 }) +
        sc.tickMark(A, Q, 1, { color: PALETTE.accent }) +
        sc.tickMark(Q, B, 1, { color: PALETTE.accent }) +
        sc.angleArc(Q, P, B, d.theta1Label || `${theta1}°`, { radiusPx: 17, color: PALETTE.amber, labelOffsetPx: 10 }) +
        sc.angleArc(B, C, A, d.theta2Label || `${theta2}°`, { radiusPx: 22, color: PALETTE.amber, labelOffsetPx: 13 }) +
        sc.segmentLabel(A, C, d.acLabel || 'x', 1, 15, { color: PALETTE.line }) +
        sc.segmentLabel(lerp(P, Q, 0.58), Q, d.pqLabel || 'PQ', 1, 16, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(P) +
        sc.point(Q) +
        sc.vertexLabel(A, 'A', C, 13) +
        sc.vertexLabel(B, 'B', A, 13) +
        sc.vertexLabel(C, 'C', A, 15) +
        sc.vertexLabel(P, 'P', A, 13) +
        sc.vertexLabel(Q, 'Q', C, 13),
      'Triángulo ABC con prolongación BP y segmento PQ'
    );
  });

  // 11. Bisectriz + perpendicular + punto medio, o altura con ángulos 2α y α
  register('pdf1_cong_bisect_2alpha', (d = {}) => {
    if (d.mode === 'altura_2alpha') {
      const a = Math.max(1, num(d.ah, 4));
      const c = Math.max(2 * a + 2, num(d.hc, 14));
      const h = c * Math.sqrt(Math.max(0.08, 1 - (2 * a) / c));
      const A = pt(0, 0);
      const H = pt(a, 0);
      const C = pt(a + c, 0);
      const B = pt(a, h);

      const sc = createScene([A, B, C, H], { pad: 36 });
      const ahPx = sc.toSvg(H).x - sc.toSvg(A).x;
      const r2a = ahPx < 48 ? 12 : 26;
      const off2a = ahPx < 48 ? 9 : 15;
      return sc.svg(
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
          sc.segment(B, H, { color: PALETTE.aux }) +
          sc.rightAngle(A, H, B, 9) +
          sc.angleArc(B, A, C, d.aLabel || '2α', { radiusPx: r2a, color: PALETTE.amber, labelOffsetPx: off2a }) +
          sc.angleArc(B, C, A, d.cLabel || 'α', { radiusPx: 28, color: PALETTE.amber, labelOffsetPx: 14 }) +
          sc.segmentLabel(A, H, d.ahLabel || `${a}`, 1, 16, { color: PALETTE.accent }) +
          sc.segmentLabel(lerp(H, C, 0.25), C, d.hcLabel || `${c}`, 1, 16, { color: PALETTE.line }) +
          sc.segmentLabel(A, B, d.xLabel || 'x', -1, 15, { color: PALETTE.green }) +
          sc.point(A) +
          sc.point(B) +
          sc.point(C) +
          sc.point(H) +
          sc.vertexLabel(A, 'A', C, 13) +
          sc.vertexLabel(B, 'B', H, 14) +
          sc.vertexLabel(C, 'C', A, 15) +
          sc.vertexLabel(H, 'H', pt(H.x - 0.6 * a, H.y + 0.8 * a), 14),
        'Triángulo ABC con altura BH y ángulos 2α y α'
      );
    }

    // Modo 'bisect_perp_bm' (sin prolongar BP hasta AC)
    const a = Math.max(3, num(d.ab, 8));
    const b = Math.max(a + 2, num(d.ac, 14));
    const angA = (56 * Math.PI) / 180;
    const A = pt(0, 0);
    const C = pt(b, 0);
    const B = pt(a * Math.cos(angA), a * Math.sin(angA));
    const bisPt = rayPt(A, 28, b * 0.75);
    const P = footOfPerp(B, A, bisPt);
    const M = mid(B, C);

    const sc = createScene([A, B, C, P, M], { pad: 36 });
    return sc.svg(
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.segment(A, P, { color: PALETTE.amber }) +
        sc.segment(B, P, { color: PALETTE.aux }) +
        sc.rightAngle(A, P, B, 8) +
        sc.segment(P, M, { color: PALETTE.green, width: 2.2 }) +
        sc.tickMark(B, M, 1, { color: PALETTE.accent }) +
        sc.tickMark(M, C, 1, { color: PALETTE.accent }) +
        sc.angleArc(B, A, P, 'α', { radiusPx: 20, color: PALETTE.aux, labelOffsetPx: 11 }) +
        sc.angleArc(P, A, C, 'α', { radiusPx: 30, color: PALETTE.aux, labelOffsetPx: 11 }) +
        sc.segmentLabel(lerp(A, B, 0.42), lerp(A, B, 0.74), d.abLabel || `${a}`, -1, 16, { color: PALETTE.line }) +
        sc.segmentLabel(A, C, d.acLabel || `${b}`, 1, 15, { color: PALETTE.line }) +
        sc.segmentLabel(lerp(P, M, 0.30), lerp(P, M, 0.70), d.xLabel || 'x', 1, 16, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(P) +
        sc.point(M) +
        sc.vertexLabel(A, 'A', C, 13) +
        sc.vertexLabel(B, 'B', mid(A, C), 14) +
        sc.vertexLabel(C, 'C', A, 15) +
        sc.vertexLabel(P, 'P', pt(P.x - 1, P.y - 3), 14) +
        sc.vertexLabel(M, 'M', pt(M.x - 2, M.y - 2), 14),
      'Bisectriz AP perpendicular a BP y mediana PM'
    );
  });

  // 12. Dos bisectrices interiores con pies perpendiculares M y N desde B
  register('pdf1_cong_dos_bisect_mn', (d = {}) => {
    const cRaw = Math.max(3, num(d.ab, 10));
    const aRaw = Math.max(3, num(d.bc, 12));
    const bRaw = Math.max(3, num(d.ac, 14));
    const c = Math.max(cRaw, aRaw * 0.72);
    const a = Math.max(aRaw, cRaw * 0.72);
    const b = Math.min((c + a) * 0.72, Math.max(bRaw, Math.hypot(a, c) * 0.92));
    const A = pt(0, 0);
    const C = pt(b, 0);
    const cosA = clamp((b * b + c * c - a * a) / (2 * b * c), -0.92, 0.92);
    const sinA = Math.sqrt(Math.max(0.05, 1 - cosA * cosA));
    const B = pt(c * cosA, c * sinA);

    const bisA = norm(add(norm(sub(B, A)), norm(sub(C, A))));
    const bisC = norm(add(norm(sub(B, C)), norm(sub(A, C))));
    const M = footOfPerp(B, A, add(A, bisA));
    const N = footOfPerp(B, C, add(C, bisC));

    const sc = createScene([A, B, C, M, N], { pad: 36 });
    const sA = sc.toSvg(A), sB = sc.toSvg(B), sC = sc.toSvg(C), sM = sc.toSvg(M), sN = sc.toSvg(N);
    const angA = Math.abs(Math.atan2(cross(sub(sB, sA), sub(sM, sA)), dot(sub(sB, sA), sub(sM, sA))));
    const angC = Math.abs(Math.atan2(cross(sub(sB, sC), sub(sN, sC)), dot(sub(sB, sC), sub(sN, sC))));
    const rA1 = 41, rA2 = 54;
    const rC1 = 41, rC2 = 54;
    const outAB = sc.segmentLabel(lerp(A, B, 0.25), lerp(A, B, 0.55), d.abLabel || `${cRaw}`, -1, 20, { color: PALETTE.line });
    const outBC = sc.segmentLabel(lerp(B, C, 0.45), lerp(B, C, 0.75), d.bcLabel || `${aRaw}`, -1, 20, { color: PALETTE.line });
    const [mnL, mnR] = M.x <= N.x ? [M, N] : [N, M];
    const mnPx = dist(sM, sN);
    const mDir = norm(add(norm(sub(sB, sM)), norm(sub(sN, sM))));
    const nDir = norm(add(norm(sub(sB, sN)), norm(sub(sM, sN))));
    const mPos = mnPx < 36 ? add(sM, pt(14, -10)) : add(sM, scale(mDir, 14));
    const nPos = mnPx < 36 ? add(sN, pt(-14, -10)) : add(sN, scale(nDir, 14));
    return sc.svg(
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.segment(A, M, { color: PALETTE.amber }) +
        sc.segment(B, M, { color: PALETTE.aux }) +
        sc.segment(C, N, { color: PALETTE.amber }) +
        sc.segment(B, N, { color: PALETTE.aux }) +
        sc.rightAngle(A, M, B, 7) +
        sc.rightAngle(C, N, B, 7) +
        sc.segment(M, N, { color: PALETTE.green, width: 2.3 }) +
        sc.angleArc(B, A, M, 'α', { radiusPx: rA1, color: PALETTE.aux, labelOffsetPx: 13 }) +
        sc.angleArc(M, A, C, 'α', { radiusPx: rA2, color: PALETTE.aux, labelOffsetPx: 13 }) +
        sc.angleArc(B, C, N, 'β', { radiusPx: rC1, color: PALETTE.aux, labelOffsetPx: 13 }) +
        sc.angleArc(N, C, A, 'β', { radiusPx: rC2, color: PALETTE.aux, labelOffsetPx: 13 }) +
        outAB +
        outBC +
        sc.segmentLabel(A, C, d.acLabel || `${bRaw}`, 1, 25, { color: PALETTE.line }) +
        sc.segmentLabel(mnL, mnR, d.mnLabel || 'x', -1, 15, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(M) +
        sc.point(N) +
        sc.vertexLabel(A, 'A', C, 13) +
        sc.vertexLabel(B, 'B', mid(A, C), 14) +
        sc.vertexLabel(C, 'C', A, 15) +
        svgText(mPos.x, mPos.y, 'M', { color: PALETTE.text, size: 12, weight: 'bold' }) +
        svgText(nPos.x, nPos.y, 'N', { color: PALETTE.text, size: 12, weight: 'bold' }),
      'Dos bisectrices con perpendiculares BM y BN y segmento MN'
    );
  });

  // 13. Rombo con altura BH
  register('pdf1_cuad_rombo_alt', (d = {}) => {
    const L = 10;
    const angA = clamp(num(d.angA, 60), 34, 72);
    const radA = (angA * Math.PI) / 180;
    const A = pt(0, 0);
    const D = pt(L, 0);
    const B = pt(L * Math.cos(radA), L * Math.sin(radA));
    const C = add(B, pt(L, 0));
    const H = pt(B.x, 0);

    const sc = createScene([A, B, C, D, H], { pad: 36 });
    let body =
      sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
      sc.segment(B, H, { color: PALETTE.green }) +
      sc.rightAngle(D, H, B, 9) +
      sc.tickMark(A, B, 1, { color: PALETTE.accent }) +
      sc.tickMark(B, C, 1, { color: PALETTE.accent }) +
      sc.tickMark(C, D, 1, { color: PALETTE.accent });

    if (d.isMid) {
      body +=
        sc.tickMark(A, H, 2, { color: PALETTE.amber }) +
        sc.tickMark(H, D, 2, { color: PALETTE.amber });
    } else {
      body +=
        sc.segmentLabel(A, H, d.ahLabel || '3k', -1, 14, { color: PALETTE.amber }) +
        sc.segmentLabel(H, D, d.hdLabel || '2k', -1, 14, { color: PALETTE.amber });
    }

    if (d.askObtuse) {
      body += sc.angleArc(A, B, C, d.xLabel || 'x', { radiusPx: 22, color: PALETTE.green, labelOffsetPx: 13 });
    } else {
      body += sc.angleArc(B, A, D, d.xLabel || 'x', { radiusPx: 22, color: PALETTE.green, labelOffsetPx: 13 });
    }
    body +=
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(D) +
      sc.point(H) +
      sc.vertexLabel(A, 'A', C, 13) +
      sc.vertexLabel(B, 'B', D, 13) +
      sc.vertexLabel(C, 'C', A, 13) +
      sc.vertexLabel(D, 'D', B, 13) +
      sc.vertexLabel(H, 'H', B, 14);

    return sc.svg(body, 'Rombo ABCD con altura BH');
  });

  // 14. Rectángulo acoplado a romboide (sin BD) o romboide con bisectriz
  register('pdf1_cuad_rect_romboide', (d = {}) => {
    if (d.mode === 'romboide_bisect') {
      const a = Math.max(3, num(d.a, 6));
      const b = Math.max(a + 3, num(d.b, 10));
      const rad = (62 * Math.PI) / 180;
      const A = pt(0, 0);
      const D = pt(b, 0);
      const B = pt(a * Math.cos(rad), a * Math.sin(rad));
      const C = add(B, pt(b, 0));
      const F = pt(a, 0);

      const sc = createScene([A, B, C, D, F], { pad: 36 });
      return sc.svg(
        sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
          sc.segment(B, F, { color: PALETTE.amber }) +
          sc.angleArc(A, B, F, 'α', { radiusPx: 20, color: PALETTE.aux, labelOffsetPx: 11 }) +
          sc.angleArc(F, B, C, 'α', { radiusPx: 20, color: PALETTE.aux, labelOffsetPx: 11 }) +
          sc.segmentLabel(C, D, d.aLabel || `${a}`, -1, 14, { color: PALETTE.accent }) +
          sc.segmentLabel(F, D, d.fdLabel || `${b - a}`, 1, 14, { color: PALETTE.amber }) +
          (d.bcLabel ? sc.segmentLabel(B, C, d.bcLabel, -1, 14, { color: PALETTE.green }) : '') +
          sc.point(A) +
          sc.point(B) +
          sc.point(C) +
          sc.point(D) +
          sc.point(F) +
          sc.vertexLabel(A, 'A', C, 13) +
          sc.vertexLabel(B, 'B', D, 13) +
          sc.vertexLabel(C, 'C', A, 15) +
          sc.vertexLabel(D, 'D', B, 13) +
          sc.vertexLabel(F, 'F', B, 14),
        'Romboide ABCD con bisectriz BF'
      );
    }

    // Modo 'rect_romboide' (sin dibujar BD)
    const w = Math.max(4, num(d.w, 10));
    const h = Math.max(3, num(d.h, 6));
    const Lbe = Math.max(3, num(d.lbe, 5));
    const theta = Math.atan2(h, w);

    const A = pt(0, 0);
    const D = pt(w, 0);
    const B = pt(0, h);
    const C = pt(w, h);
    const E = add(B, pt(Lbe * Math.sin(theta), Lbe * Math.cos(theta)));
    const F = add(E, pt(w, 0));

    const sc = createScene([A, B, C, D, E, F], { pad: 36 });
    return sc.svg(
      sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
        sc.polygon([B, E, F, C], { fill: 'none', stroke: PALETTE.accent }) +
        sc.rightAngle(B, A, D, 8) +
        sc.rightAngle(A, D, C, 8) +
        sc.segment(A, C, { color: PALETTE.amber }) +
        sc.segment(E, D, { color: PALETTE.green, width: 2.3 }) +
        sc.angleArc(C, A, D, 'θ', { radiusPx: 22, color: PALETTE.amber, labelOffsetPx: 12 }) +
        sc.angleArc(E, F, C, '90°-θ', { radiusPx: 22, color: PALETTE.accent, labelOffsetPx: 16 }) +
        sc.segmentLabel(A, C, d.acLabel || `${d.ac || 12}`, 1, 13, { color: PALETTE.amber }) +
        sc.segmentLabel(C, F, d.cfLabel || `${d.cf || 5}`, 1, 16, { color: PALETTE.accent }) +
        sc.segmentLabel(E, D, d.edLabel || 'x', 1, 13, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.point(E) +
        sc.point(F) +
        sc.vertexLabel(A, 'A', C, 13) +
        sc.vertexLabel(B, 'B', D, 13) +
        sc.vertexLabel(C, 'C', A, 15) +
        sc.vertexLabel(D, 'D', B, 13) +
        sc.vertexLabel(E, 'E', A, 13) +
        sc.vertexLabel(F, 'F', A, 13),
      'Rectángulo ABCD acoplado a romboide BEFC'
    );
  });

  // 15. Trapecio escaleno con ángulos θ y 2θ (obtuso en C)
  register('pdf1_cuad_trapecio_2theta', (d = {}) => {
    const a = Math.max(3, num(d.a, 8));
    const b = Math.max(3, num(d.b, 7));
    const thetaDeg = clamp(num(d.thetaDeg, 52), 48, 62);
    const theta = (thetaDeg * Math.PI) / 180;

    const A = pt(0, 0);
    const B = pt(2 * a * Math.cos(theta) ** 2, a * Math.sin(2 * theta));
    const C = add(B, pt(b, 0));
    const D = pt(b + a, 0);

    const sc = createScene([A, B, C, D], { pad: 36 });
    const sA = sc.toSvg(A), sB = sc.toSvg(B), sC = sc.toSvg(C), sD = sc.toSvg(D);
    const thDir = d.mode === 'pm_diag'
      ? norm(add(scale(norm(sub(sB, sA)), 0.17), scale(norm(sub(sD, sA)), 0.83)))
      : norm(add(norm(sub(sB, sA)), norm(sub(sD, sA))));
    const thPos = add(sA, scale(thDir, d.mode === 'pm_diag' ? 52 : 34));
    const th2Dir = norm(add(scale(norm(sub(sD, sC)), 0.75), scale(norm(sub(sB, sC)), 0.25)));
    const th2Pos = add(sC, scale(th2Dir, 28));
    let body =
      sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
      sc.parallelMark(B, C, 1) +
      sc.parallelMark(A, D, 1) +
      sc.angleArc(B, A, D, '', { radiusPx: 22, color: PALETTE.amber }) +
      svgText(thPos.x, thPos.y, 'θ', { color: PALETTE.amber, size: 11.5 }) +
      sc.angleArc(B, C, D, '', { radiusPx: 20, color: PALETTE.amber }) +
      svgText(th2Pos.x, th2Pos.y, '2θ', { color: PALETTE.amber, size: 11.5 }) +
      sc.segmentLabel(lerp(C, D, 0.52), D, d.cdLabel || `${a}`, -1, 18, { color: PALETTE.accent });

    if (d.bcLabel) {
      body += sc.segmentLabel(B, C, d.bcLabel, -1, 16, { color: PALETTE.line });
    }

    if (d.mode === 'pm_diag') {
      const M = mid(A, C);
      const N = mid(B, D);
      const sM = sc.toSvg(M), sN = sc.toSvg(N);
      body +=
        sc.dashed(A, C, { color: PALETTE.aux }) +
        sc.dashed(B, D, { color: PALETTE.aux }) +
        sc.segment(M, N, { color: PALETTE.green, width: 2.2 }) +
        svgText(mid(sM, sN).x, mid(sM, sN).y + 16, d.xLabel || 'x', { color: PALETTE.green, size: 11.5 });
    } else {
      const M = mid(A, B);
      const N = mid(C, D);
      body +=
        sc.segment(M, N, { color: PALETTE.green, width: 2.2 }) +
        sc.segmentLabel(M, N, d.xLabel || 'x', 1, 13, { color: PALETTE.green });
    }

    body +=
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(D) +
      sc.vertexLabel(A, 'A', C, 13) +
      sc.vertexLabel(B, 'B', D, 13) +
      sc.vertexLabel(C, 'C', A, 13) +
      sc.vertexLabel(D, 'D', B, 13);

    return sc.svg(body, 'Trapecio ABCD con ángulos θ y 2θ');
  });

  // 16. Trapecio con diagonales perpendiculares o bisectrices concurrentes
  register('pdf1_cuad_trap_diag_bisect', (d = {}) => {
    if (d.mode === 'bisect_concurren') {
      const a = Math.max(4, num(d.a, 8));
      const c = Math.max(4, num(d.c, 10));
      const h = 0.88 * Math.min(a, c);
      const dxA = Math.sqrt(Math.max(0.25, a * a - h * h));
      const dxD = Math.sqrt(Math.max(0.25, c * c - h * h));
      const isMenor = Boolean(d.flipVert);

      let A, B, C, D, N, extraPts;
      if (isMenor) {
        // Trapecio ABCD (BC || AD) con BC base menor = a + c arriba y AD base mayor abajo
        B = pt(0, h);
        N = pt(a, h);
        C = pt(a + c, h);
        A = pt(-dxA, 0);
        D = pt(a + c + dxD, 0);
        extraPts = [pt((a + c) / 2, h + h * 0.35)];
      } else {
        // Trapecio ABCD (BC || AD) con AD base mayor = a + c abajo y BC base menor arriba (sin clamp artificial)
        const b = a + c - dxA - dxD;
        A = pt(0, 0);
        N = pt(a, 0);
        D = pt(a + c, 0);
        B = pt(dxA, h);
        C = pt(dxA + b, h);
        extraPts = [pt((a + c) / 2, -h * 0.35)];
      }

      const sc = createScene([A, B, C, D, N, ...extraPts], { pad: 34 });
      const sA = sc.toSvg(A), sB = sc.toSvg(B), sC = sc.toSvg(C), sD = sc.toSvg(D);
      let body =
        sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
        sc.parallelMark(B, C, 1) +
        sc.parallelMark(A, D, 1);

      if (isMenor) {
        const dimY = sB.y - 24;
        const bcDim =
          `<line x1="${f(sB.x)}" y1="${f(sB.y - 6)}" x2="${f(sB.x)}" y2="${f(dimY - 4)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
          `<line x1="${f(sC.x)}" y1="${f(sC.y - 6)}" x2="${f(sC.x)}" y2="${f(dimY - 4)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
          `<line x1="${f(sB.x)}" y1="${f(dimY)}" x2="${f(sC.x)}" y2="${f(dimY)}" stroke="${PALETTE.green}" stroke-width="1.5" stroke-dasharray="4 3"/>` +
          svgText((sB.x + sC.x) / 2, dimY - 10, d.xLabel || 'x', { color: PALETTE.green, size: 11.5, weight: '700' });

        body +=
          sc.segment(A, N, { color: PALETTE.amber }) +
          sc.segment(D, N, { color: PALETTE.amber }) +
          sc.angleArc(B, A, N, 'α', { radiusPx: 22, color: PALETTE.aux, labelOffsetPx: 9 }) +
          sc.angleArc(N, A, D, 'α', { radiusPx: 14, color: PALETTE.aux, labelOffsetPx: 8 }) +
          sc.angleArc(C, D, N, 'β', { radiusPx: 22, color: PALETTE.aux, labelOffsetPx: 9 }) +
          sc.angleArc(N, D, A, 'β', { radiusPx: 14, color: PALETTE.aux, labelOffsetPx: 8 }) +
          bcDim +
          sc.segmentLabel(A, B, d.abLabel || `${a}`, -1, 16, { color: PALETTE.accent }) +
          sc.segmentLabel(C, D, d.cdLabel || `${c}`, -1, 16, { color: PALETTE.accent });
      } else {
        const dimY = sA.y + 24;
        const adDim =
          `<line x1="${f(sA.x)}" y1="${f(sA.y + 6)}" x2="${f(sA.x)}" y2="${f(dimY + 4)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
          `<line x1="${f(sD.x)}" y1="${f(sD.y + 6)}" x2="${f(sD.x)}" y2="${f(dimY + 4)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
          `<line x1="${f(sA.x)}" y1="${f(dimY)}" x2="${f(sD.x)}" y2="${f(dimY)}" stroke="${PALETTE.green}" stroke-width="1.5" stroke-dasharray="4 3"/>` +
          svgText((sA.x + sD.x) / 2, dimY + 11, d.xLabel || 'x', { color: PALETTE.green, size: 11.5, weight: '700' });

        body +=
          sc.segment(B, N, { color: PALETTE.amber }) +
          sc.segment(C, N, { color: PALETTE.amber }) +
          sc.angleArc(A, B, N, 'α', { radiusPx: 23, color: PALETTE.aux, labelOffsetPx: 9 }) +
          sc.angleArc(N, B, C, 'α', { radiusPx: 14, color: PALETTE.aux, labelOffsetPx: 8 }) +
          sc.angleArc(B, C, N, 'β', { radiusPx: 14, color: PALETTE.aux, labelOffsetPx: 8 }) +
          sc.angleArc(N, C, D, 'β', { radiusPx: 23, color: PALETTE.aux, labelOffsetPx: 9 }) +
          adDim +
          sc.segmentLabel(A, B, d.abLabel || `${a}`, -1, 16, { color: PALETTE.accent }) +
          sc.segmentLabel(C, D, d.cdLabel || `${c}`, -1, 16, { color: PALETTE.accent });
      }

      body +=
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.point(N) +
        sc.vertexLabel(A, 'A', C, 13) +
        sc.vertexLabel(B, 'B', D, 13) +
        sc.vertexLabel(C, 'C', A, 15) +
        sc.vertexLabel(D, 'D', B, 13) +
        sc.vertexLabel(N, 'N', pt(N.x, isMenor ? 0 : h), 12);

      return sc.svg(body, 'Trapecio ABCD con bisectrices concurrentes en N');
    }

    // Modo 'diag_perp'
    const d1 = Math.max(4, num(d.d1, 12));
    const d2 = Math.max(4, num(d.d2, 16));
    const hyp = Math.hypot(d1, d2);
    const Bbase = clamp(num(d.B, hyp * 0.65), hyp * 0.52, hyp * 0.85);
    const t = Bbase / hyp;
    const phi = Math.atan2(d2, d1);
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);

    const O = pt(0, 0);
    const A = pt(-t * d1 * cosP, -t * d1 * sinP);
    const C = pt((1 - t) * d1 * cosP, (1 - t) * d1 * sinP);
    const D = pt(t * d2 * sinP, -t * d2 * cosP);
    const B = pt(-(1 - t) * d2 * sinP, (1 - t) * d2 * cosP);

    const sc = createScene([A, B, C, D, O], { pad: 36 });
    return sc.svg(
      sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
        sc.parallelMark(B, C, 1) +
        sc.parallelMark(A, D, 1) +
        sc.segment(A, C, { color: PALETTE.amber }) +
        sc.segment(B, D, { color: PALETTE.accent }) +
        sc.rightAngle(A, O, D, 8) +
        (d1 <= d2
          ? sc.segmentLabel(lerp(O, A, 0.30), lerp(O, A, 0.70), d.d1Label || `${d1}`, 1, 14, { color: PALETTE.amber })
          : sc.segmentLabel(O, C, d.d1Label || `${d1}`, 1, 15, { color: PALETTE.amber })) +
        sc.segmentLabel(lerp(O, D, 0.35), lerp(O, D, 0.75), d.d2Label || `${d2}`, 1, 13, { color: PALETTE.accent }) +
        sc.segmentLabel(B, C, d.bcLabel || `${d.b || 6}`, -1, 15, { color: PALETTE.line }) +
        sc.segmentLabel(A, D, d.adLabel || 'x', 1, 15, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.point(O) +
        sc.vertexLabel(A, 'A', C, 13) +
        sc.vertexLabel(B, 'B', D, 13) +
        sc.vertexLabel(C, 'C', A, 15) +
        sc.vertexLabel(D, 'D', B, 13),
      'Trapecio ABCD con diagonales perpendiculares'
    );
  });

  // ==========================================================================
  // PDF 2A: Cap. 1 (Circunferencia) y Cap. 2 (Ángulos en la Circunferencia)
  // ==========================================================================

  // Helper local: intersección exacta de rayo (origin -> dirUnit) con círculo (O, R)
  function rayCircleIntersections(O, R, P, deg) {
    const rad = (num(deg, 0) * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    const fx = P.x - O.x;
    const fy = P.y - O.y;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - R * R;
    const disc = b * b - 4 * c;
    if (disc < 0) return [];
    const s = Math.sqrt(disc);
    const t1 = (-b - s) / 2;
    const t2 = (-b + s) / 2;
    return [
      pt(P.x + t1 * dx, P.y + t1 * dy),
      pt(P.x + t2 * dx, P.y + t2 * dy),
    ];
  }

  // 1. Tangentes exteriores desde P (lados o ángulo con cuerda AB)
  register('pdf2_circ_tangentes_ext', (d = {}) => {
    const O = pt(0, 0);
    const R = 1;
    const px = -2.25;
    const P = pt(px, 0);
    const ax = -1 / 2.25;
    const ay = Math.sqrt(1 - ax * ax);
    const A = pt(ax, ay);
    const B = pt(ax, -ay);

    const sc = createScene([P, A, B], { circles: [{ c: O, r: R }], pad: 34 });
    let body =
      sc.circle(O, R, { stroke: PALETTE.line }) +
      sc.segment(P, A, { color: PALETTE.accent }) +
      sc.segment(P, B, { color: PALETTE.accent });

    if (d.mode === 'angulo') {
      body +=
        sc.segment(A, B, { color: PALETTE.line }) +
        sc.angleArc(B, P, A, d.pLabel || 'θ', { radiusPx: 26, labelOffsetPx: 14, color: PALETTE.amber }) +
        sc.angleArc(P, A, B, d.xLabel || 'x', { radiusPx: 18, labelOffsetPx: 13, color: PALETTE.green });
    } else {
      body +=
        sc.segmentLabel(P, A, d.paLabel || 'PA', -1, 15, { color: PALETTE.amber }) +
        sc.segmentLabel(P, B, d.pbLabel || 'PB', 1, 15, { color: PALETTE.green });
    }

    body +=
      sc.point(P) +
      sc.point(A) +
      sc.point(B) +
      sc.vertexLabel(P, 'P', O, 14) +
      sc.vertexLabel(A, 'A', O, 14) +
      sc.vertexLabel(B, 'B', O, 14);

    return sc.svg(body, 'Tangentes PA y PB a una circunferencia desde P');
  });

  // 2. Cuerda AB y flecha/distancia desde el centro O
  register('pdf2_circ_cuerda_flecha', (d = {}) => {
    const O = pt(0, 0);
    const R = Math.max(2, num(d.R, 5));
    const dVal = clamp(num(d.d, 3), 0.6, R * 0.85);
    const m = Math.sqrt(R * R - dVal * dVal);
    const A = pt(-m, dVal);
    const B = pt(m, dVal);
    const H = pt(0, dVal);
    const M = pt(0, R);
    const showFlecha = d.mode === 'flecha' || Boolean(d.showFlecha);

    const pts = [O, A, B, H];
    if (showFlecha) pts.push(M);
    const sc = createScene(pts, { circles: [{ c: O, r: R }], pad: 34 });

    let body =
      sc.circle(O, R, { stroke: PALETTE.line }) +
      sc.segment(A, B, { color: PALETTE.line }) +
      sc.segment(O, A, { color: PALETTE.amber }) +
      sc.segment(O, showFlecha ? M : H, { color: PALETTE.accent }) +
      sc.rightAngle(A, H, O, 8);

    if (d.rLabel) {
      body += sc.segmentLabel(O, A, d.rLabel, -1, 14, { color: PALETTE.amber });
    }
    if (d.dLabel) {
      body += sc.segmentLabel(O, H, d.dLabel, 1, 15, { color: PALETTE.accent });
    }
    if (showFlecha && d.flechaLabel) {
      const sM = sc.toSvg(M);
      body += svgText(sM.x + 15, sM.y - 10, d.flechaLabel, { color: PALETTE.green, size: 11.5 });
    }
    if (d.cuerdaLabel) {
      body += sc.segmentLabel(H, B, d.cuerdaLabel, 1, 15, { color: PALETTE.green });
    }

    body +=
      sc.point(O) +
      sc.point(A) +
      sc.point(B) +
      sc.point(H) +
      sc.vertexLabel(O, 'O', M, 14) +
      sc.vertexLabel(A, 'A', B, 14) +
      sc.vertexLabel(B, 'B', A, 14) +
      sc.vertexLabel(H, 'H', pt(H.x + 1, H.y + 1), 15);

    if (showFlecha) {
      body += sc.point(M) + sc.vertexLabel(M, 'M', O, 14);
    }

    return sc.svg(body, 'Circunferencia con cuerda AB y perpendicular desde el centro');
  });

  // 3. Teorema de Poncelet (triángulo rectángulo) y Teorema de Pitot (cuadrilátero circunscrito)
  register('pdf2_circ_poncelet_pitot', (d = {}) => {
    if (d.mode === 'pitot') {
      const O = pt(0, 0);
      const parseSide = (lbl, fallback) => {
        const m = String(lbl || '').trim().match(/^(\d+(?:\.\d+)?)$/);
        const v = m ? Number(m[1]) : NaN;
        return Number.isFinite(v) && v > 0 ? v : fallback;
      };
      let bcLen = parseSide(d.bcLabel, 13);
      let cdLen = parseSide(d.cdLabel, 17);
      let daLen = parseSide(d.daLabel, 8);
      let abLen = bcLen + daLen - cdLen;
      if (!Number.isFinite(abLen) || abLen <= 0.5) {
        abLen = 4;
        daLen = 8;
        bcLen = 13;
        cdLen = 17;
      }

      // Calcular segmentos tangentes exactos tA, tB, tC, tD > 0 y radio inscrito R
      const tALo = Math.max(0.25, abLen - bcLen + 0.25);
      const tAHi = Math.min(abLen, daLen) - 0.25;
      const tA = tALo < tAHi ? tALo + 0.42 * (tAHi - tALo) : Math.max(0.5, Math.min(abLen, daLen) * 0.45);
      const tB = Math.max(0.3, abLen - tA);
      const tD = Math.max(0.3, daLen - tA);
      const tC = Math.max(0.3, bcLen - tB);

      let loR = 1e-4;
      let hiR = (abLen + bcLen + cdLen + daLen) * 2;
      for (let iter = 0; iter < 40; iter++) {
        const midR = (loR + hiR) / 2;
        const sumAng =
          Math.atan(tA / midR) + Math.atan(tB / midR) + Math.atan(tC / midR) + Math.atan(tD / midR);
        if (sumAng > Math.PI) loR = midR;
        else hiR = midR;
      }
      const R = (loR + hiR) / 2;
      const aA = 2 * Math.atan(tA / R);
      const aB = 2 * Math.atan(tB / R);
      const aD = 2 * Math.atan(tD / R);

      // Lado CD horizontal en la base (-PI/2); recorrido horario A -> B -> C -> D
      const thCD = -Math.PI / 2;
      const thDA = thCD - aD;
      const thAB = thDA - aA;
      const thBC = thAB - aB;
      const tangLine = (rad) => {
        const T = pt(R * Math.cos(rad), R * Math.sin(rad));
        const dir = pt(-Math.sin(rad), Math.cos(rad));
        return [T, add(T, dir)];
      };
      const lAB = tangLine(thAB);
      const lBC = tangLine(thBC);
      const lCD = tangLine(thCD);
      const lDA = tangLine(thDA);

      const A = intersectLines(lDA[0], lDA[1], lAB[0], lAB[1]);
      const B = intersectLines(lAB[0], lAB[1], lBC[0], lBC[1]);
      const C = intersectLines(lBC[0], lBC[1], lCD[0], lCD[1]);
      const D = intersectLines(lCD[0], lCD[1], lDA[0], lDA[1]);

      const sc = createScene([A, B, C, D], { circles: [{ c: O, r: R }], pad: 38 });
      const outSide = (P, Q) => {
        const m = mid(P, Q);
        const n = perp(norm(sub(Q, P)));
        return dot(n, sub(m, O)) >= 0 ? -1 : 1; // En SVG Y-down, perp(u) invierte signo Y respecto al mundo
      };

      const body =
        sc.circle(O, R, { stroke: PALETTE.accent }) +
        sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
        sc.segmentLabel(A, B, d.abLabel || 'a', outSide(A, B), 16, { color: PALETTE.amber }) +
        sc.segmentLabel(B, C, d.bcLabel || 'b', outSide(B, C), 16, { color: PALETTE.line }) +
        sc.segmentLabel(C, D, d.cdLabel || 'c', outSide(C, D), 16, { color: PALETTE.amber }) +
        sc.segmentLabel(D, A, d.daLabel || 'd', outSide(D, A), 16, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.vertexLabel(A, 'A', O, 14) +
        sc.vertexLabel(B, 'B', O, 14) +
        sc.vertexLabel(C, 'C', O, 14) +
        sc.vertexLabel(D, 'D', O, 14);

      return sc.svg(body, 'Cuadrilátero ABCD circunscrito a una circunferencia');
    }

    // Modo 'poncelet'
    const aRaw = Math.max(3, num(d.a, 8));
    const bRaw = Math.max(3, num(d.b, 6));
    const a = Math.max(aRaw, bRaw * 0.55);
    const b = Math.max(bRaw, aRaw * 0.55);
    const c = Math.hypot(a, b);
    const r = (a + b - c) / 2;
    const B = pt(0, 0);
    const C = pt(a, 0);
    const A = pt(0, b);
    const I = pt(r, r);
    const T = pt(r, 0);

    const sc = createScene([A, B, C, I], { circles: [{ c: I, r }], pad: 42 });
    const sI = sc.toSvg(I);
    const sT = sc.toSvg(T);
    let body =
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
      sc.rightAngle(A, B, C, 9) +
      sc.circle(I, r, { stroke: PALETTE.accent }) +
      sc.segment(I, T, { color: PALETTE.green }) +
      svgText(sT.x, sT.y + 14, d.rLabel || 'r', { color: PALETTE.green, size: 11.5 }) +
      sc.segmentLabel(A, B, d.abLabel || `${bRaw}`, 1, 15, { color: PALETTE.line }) +
      sc.segmentLabel(lerp(B, C, 0.50), lerp(B, C, 0.78), d.bcLabel || `${aRaw}`, 1, 27, { color: PALETTE.line }) +
      sc.segmentLabel(A, C, d.acLabel || `${f(Math.hypot(aRaw, bRaw))}`, -1, 15, { color: PALETTE.amber });

    const rPx = sc.rToPx(r);
    const iOff = Math.max(7.2, Math.min(10, rPx * 0.42));
    body +=
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(I) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(B, 'B', mid(A, C), 14) +
      sc.vertexLabel(C, 'C', A, 14) +
      svgText(sI.x - iOff, sI.y - iOff * 0.5, 'I', { color: PALETTE.text, size: 12, weight: 'bold' });

    return sc.svg(body, 'Triángulo rectángulo ABC con circunferencia inscrita (Poncelet)');
  });

  // 4. Triángulo con circunferencia inscrita o Trapecio rectángulo circunscrito
  register('pdf2_circ_tri_trap_insc', (d = {}) => {
    if (d.mode === 'trap_rect') {
      const r = Math.max(2, num(d.r, 6));
      const b = Math.max(r * 1.15, num(d.b, 8));
      const B = Math.max(b + 2, num(d.B, 14));
      const A = pt(0, 0);
      const Bpt = pt(0, 2 * r);
      const C = pt(b, 2 * r);
      const D = pt(B, 0);
      const I = pt(r, r);
      const T = pt(0, r);

      const sc = createScene([A, Bpt, C, D, I], { circles: [{ c: I, r }], pad: 36 });
      let body =
        sc.polygon([A, Bpt, C, D], { fill: 'none', stroke: PALETTE.line }) +
        sc.circle(I, r, { stroke: PALETTE.accent }) +
        sc.rightAngle(D, A, Bpt, 9) +
        sc.rightAngle(A, Bpt, C, 9) +
        sc.segment(I, T, { color: PALETTE.green }) +
        sc.segmentLabel(I, T, d.rLabel || 'r', 1, 12, { color: PALETTE.green }) +
        sc.segmentLabel(Bpt, C, d.bcLabel || `${b}`, -1, 15, { color: PALETTE.line }) +
        sc.segmentLabel(C, D, d.cdLabel || 'L', -1, 16, { color: PALETTE.amber }) +
        sc.segmentLabel(A, D, d.adLabel || `${B}`, 1, 15, { color: PALETTE.line });

      if (d.abLabel) {
        body += sc.segmentLabel(A, Bpt, d.abLabel, -1, 15, { color: PALETTE.accent });
      }

      body +=
        sc.point(A) +
        sc.point(Bpt) +
        sc.point(C) +
        sc.point(D) +
        sc.point(I) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(Bpt, 'B', D, 14) +
        sc.vertexLabel(C, 'C', A, 14) +
        sc.vertexLabel(D, 'D', Bpt, 14);

      return sc.svg(body, 'Trapecio rectángulo ABCD circunscrito');
    }

    // Modo 'tri_inscrita'
    const a = Math.max(4, num(d.a, 10)); // BC
    const b = Math.max(4, num(d.b, 9));  // AC
    const c = Math.max(4, num(d.c, 8));  // AB
    const cosA = clamp((b * b + c * c - a * a) / (2 * b * c), -0.85, 0.85);
    const sinA = Math.sqrt(1 - cosA * cosA);
    const A = pt(0, 0);
    const C = pt(b, 0);
    const B = pt(c * cosA, c * sinA);
    const per = a + b + c;
    const I = pt((a * A.x + b * B.x + c * C.x) / per, (a * A.y + b * B.y + c * C.y) / per);
    const area = 0.5 * b * B.y;
    const r = (2 * area) / per;
    const P = footOfPerp(I, A, B);
    const Q = footOfPerp(I, B, C);
    const R = footOfPerp(I, A, C);

    const sc = createScene([A, B, C, I], { circles: [{ c: I, r }], pad: 38 });
    const body =
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
      sc.circle(I, r, { stroke: PALETTE.accent }) +
      sc.segmentLabel(A, B, d.abLabel || `${c}`, -1, 17, { color: PALETTE.line }) +
      sc.segmentLabel(B, C, d.bcLabel || `${a}`, -1, 16, { color: PALETTE.line }) +
      sc.segmentLabel(A, C, d.acLabel || `${b}`, 1, 16, { color: PALETTE.line }) +
      sc.segmentLabel(A, P, d.xLabel || 'x', -1, 15, { color: PALETTE.green }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(P) +
      sc.point(Q) +
      sc.point(R) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(B, 'B', R, 14) +
      sc.vertexLabel(C, 'C', A, 14) +
      sc.vertexLabel(P, 'P', add(P, sub(P, I)), 12) +
      sc.vertexLabel(Q, 'Q', add(Q, sub(Q, I)), 12) +
      sc.vertexLabel(R, 'R', add(R, sub(R, I)), 12);

    return sc.svg(body, 'Triángulo ABC con circunferencia inscrita tangente en P, Q y R');
  });

  // 5. Dos circunferencias tangentes exteriores sobre tangente común AB
  register('pdf2_circ_dos_tangentes', (d = {}) => {
    const R = Math.max(2, num(d.R, 9));
    const r = clamp(num(d.r, 4), 1, R * 0.85);
    const rVis = Math.max(r, 0.30 * R);
    const distAB = 2 * Math.sqrt(R * rVis);
    const O1 = pt(0, R);
    const O2 = pt(distAB, rVis);
    const A = pt(0, 0);
    const B = pt(distAB, 0);

    const sc = createScene([O1, O2, A, B], {
      circles: [
        { c: O1, r: R },
        { c: O2, r: rVis },
      ],
      pad: 34,
    });

    const body =
      sc.circle(O1, R, { stroke: PALETTE.line }) +
      sc.circle(O2, rVis, { stroke: PALETTE.accent }) +
      sc.segment(A, B, { color: PALETTE.amber }) +
      sc.segment(O1, A, { color: PALETTE.line }) +
      sc.segment(O2, B, { color: PALETTE.accent }) +
      sc.rightAngle(B, A, O1, 8) +
      sc.rightAngle(A, B, O2, 8) +
      sc.segmentLabel(O1, A, d.RLabel || 'R', 1, 13, { color: PALETTE.line }) +
      sc.segmentLabel(O2, B, d.rLabel || 'r', -1, 10, { color: PALETTE.accent }) +
      sc.segmentLabel(A, B, d.xLabel || 'x', 1, 16, { color: PALETTE.green }) +
      sc.point(O1) +
      sc.point(O2) +
      sc.point(A) +
      sc.point(B) +
      sc.vertexLabel(O1, 'O₁', A, 13) +
      sc.vertexLabel(O2, 'O₂', pt(O2.x - 1, O2.y - 1), 14) +
      sc.vertexLabel(A, 'A', O1, 14) +
      sc.vertexLabel(B, 'B', O2, 14);

    return sc.svg(body, 'Dos circunferencias tangentes exteriores apoyadas en tangente común AB');
  });

  // 6. Ángulo central e inscrito / Semicircunferencia con diámetro AB
  register('pdf2_circ_ang_central_insc', (d = {}) => {
    const O = pt(0, 0);
    const R = 1;

    if (d.mode === 'semicirc_diam') {
      const phi = clamp(num(d.phi, 74), 50, 125);
      const A = pt(-1, 0);
      const B = pt(1, 0);
      const P = rayPt(O, phi, R);

      const sc = createScene([A, B, O, P, pt(0, 1)], { pad: 34 });
      const sA = sc.toSvg(A);
      const sB = sc.toSvg(B);
      const rp = sc.rToPx(R);
      const semiPath = `<path d="M ${f(sB.x)} ${f(sB.y)} A ${f(rp)} ${f(rp)} 0 0 0 ${f(sA.x)} ${f(sA.y)}" fill="none" stroke="${PALETTE.line}" stroke-width="2" stroke-linecap="round"/>`;

      const body =
        semiPath +
        sc.segment(A, B, { color: PALETTE.line }) +
        sc.segment(P, A, { color: PALETTE.accent }) +
        sc.segment(P, B, { color: PALETTE.accent }) +
        sc.angleArc(B, A, P, d.aLabel || 'α', { radiusPx: 22, labelOffsetPx: 14, color: PALETTE.amber }) +
        sc.angleArc(P, B, A, d.bLabel || 'x', { radiusPx: 22, labelOffsetPx: 14, color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(O) +
        sc.point(P) +
        sc.vertexLabel(A, 'A', B, 14) +
        sc.vertexLabel(B, 'B', A, 14) +
        sc.vertexLabel(O, 'O', P, 14) +
        sc.vertexLabel(P, 'P', O, 14);

      return sc.svg(body, 'Semicircunferencia de diámetro AB con punto P');
    }

    // Modo 'central_insc'
    const theta = clamp(num(d.theta, 96), 64, 136);
    const A = rayPt(O, 270 - theta / 2, R);
    const C = rayPt(O, 270 + theta / 2, R);
    const B = rayPt(O, 78, R);

    const sc = createScene([O, A, B, C], { circles: [{ c: O, r: R }], pad: 34 });
    const body =
      sc.circle(O, R, { stroke: PALETTE.line }) +
      sc.segment(O, A, { color: PALETTE.amber }) +
      sc.segment(O, C, { color: PALETTE.amber }) +
      sc.segment(B, A, { color: PALETTE.accent }) +
      sc.segment(B, C, { color: PALETTE.accent }) +
      sc.angleArc(A, O, C, d.oLabel || 'θ', { radiusPx: 20, labelOffsetPx: 14, color: PALETTE.amber }) +
      sc.angleArc(A, B, C, d.bLabel || 'x', { radiusPx: 22, labelOffsetPx: 14, color: PALETTE.green }) +
      sc.point(O) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.vertexLabel(O, 'O', pt(0, -1), 14) +
      sc.vertexLabel(A, 'A', O, 14) +
      sc.vertexLabel(B, 'B', O, 14) +
      sc.vertexLabel(C, 'C', O, 14);

    return sc.svg(body, 'Ángulo central AOC y ángulo inscrito ABC');
  });

  // 7. Ángulo interior entre cuerdas y exterior entre secantes
  register('pdf2_circ_int_ext', (d = {}) => {
    const O = pt(0, 0);
    const R = 1;

    if (d.mode === 'secantes_cuerdas') {
      const P = pt(-2.35, 0);
      const [A, B] = rayCircleIntersections(O, R, P, 15);
      const [C, D] = rayCircleIntersections(O, R, P, -17);
      const M = intersectLines(A, D, B, C);
      const midBD = norm(mid(B, D));
      const bdLabelPos = scale(midBD, 1.24);

      const sc = createScene([P, B, D, bdLabelPos], { circles: [{ c: O, r: R }], pad: 34 });
      const body =
        sc.circle(O, R, { stroke: PALETTE.line }) +
        sc.segment(P, B, { color: PALETTE.accent }) +
        sc.segment(P, D, { color: PALETTE.accent }) +
        sc.segment(A, D, { color: PALETTE.amber }) +
        sc.segment(B, C, { color: PALETTE.amber }) +
        sc.angleArc(D, P, B, d.pLabel || 'α', { radiusPx: 26, labelOffsetPx: 14, color: PALETTE.accent }) +
        sc.angleArc(B, M, D, d.mLabel || 'x', { radiusPx: 16, labelOffsetPx: 13, color: PALETTE.green }) +
        sc.vertexLabel(bdLabelPos, d.bdLabel || 'BD', O, 0, { color: PALETTE.amber, size: 11.5 }) +
        sc.point(P) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.point(M) +
        sc.vertexLabel(P, 'P', O, 14) +
        sc.vertexLabel(A, 'A', pt(A.x + 0.3, A.y - 0.5), 13) +
        sc.vertexLabel(B, 'B', O, 14) +
        sc.vertexLabel(C, 'C', pt(C.x + 0.3, C.y + 0.5), 13) +
        sc.vertexLabel(D, 'D', O, 14) +
        sc.vertexLabel(M, 'M', pt(M.x - 0.5, M.y), 14);

      return sc.svg(body, 'Secantes PAB y PCD con cuerdas interiores AD y BC');
    }

    // Modo 'cuerdas'
    const angA = num(d.angA, 138);
    const angB = num(d.angB, 42);
    const angC = num(d.angC, 308);
    const angD = num(d.angD, 224);
    const A = rayPt(O, angA, R);
    const B = rayPt(O, angB, R);
    const C = rayPt(O, angC, R);
    const D = rayPt(O, angD, R);
    const M = intersectLines(A, C, B, D) || O;
    const bisAB = rayPt(O, (angA + angB) / 2, 1.24);
    const bisCD = rayPt(O, (angC + angD) / 2, 1.24);

    const sc = createScene([A, B, C, D, bisAB, bisCD], { circles: [{ c: O, r: R }], pad: 34 });
    let body =
      sc.circle(O, R, { stroke: PALETTE.line }) +
      sc.segment(A, C, { color: PALETTE.accent }) +
      sc.segment(B, D, { color: PALETTE.accent });

    if (d.perp) {
      body += sc.rightAngle(A, M, B, 9);
    } else if (d.mLabel) {
      body += sc.angleArc(A, M, B, d.mLabel, { radiusPx: 16, labelOffsetPx: 13, color: PALETTE.green });
    }

    body +=
      sc.vertexLabel(bisAB, d.arcAB || 'AB', O, 0, { color: PALETTE.amber, size: 11.5 }) +
      sc.vertexLabel(bisCD, d.arcCD || 'CD', O, 0, { color: PALETTE.green, size: 11.5 }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(D) +
      sc.point(M) +
      sc.vertexLabel(A, 'A', O, 14) +
      sc.vertexLabel(B, 'B', O, 14) +
      sc.vertexLabel(C, 'C', O, 14) +
      sc.vertexLabel(D, 'D', O, 14) +
      sc.vertexLabel(M, 'M', pt(M.x + 0.5, M.y), 14);

    return sc.svg(body, 'Cuerdas secantes AC y BD en la circunferencia');
  });

  // 8. Tangentes + arco mayor, semiinscrito e inscrito, y hexágono de cuerdas
  register('pdf2_circ_tan_inscriptible', (d = {}) => {
    const O = pt(0, 0);
    const R = 1;

    if (d.mode === 'semiinscrito') {
      const A = pt(0, -1);
      const B = rayPt(O, 34, R);
      const C = rayPt(O, 146, R);
      const tL = pt(-1.35, -1);
      const tR = pt(1.35, -1);

      const sc = createScene([tL, tR, B, C], { circles: [{ c: O, r: R }], pad: 34 });
      const body =
        sc.circle(O, R, { stroke: PALETTE.line }) +
        sc.segment(tL, tR, { color: PALETTE.amber }) +
        sc.segment(A, B, { color: PALETTE.accent }) +
        sc.segment(B, C, { color: PALETTE.line }) +
        sc.segment(A, C, { color: PALETTE.accent }) +
        sc.angleArc(tR, A, B, d.semiLabel || 'α', { radiusPx: 24, labelOffsetPx: 14, color: PALETTE.amber }) +
        sc.angleArc(A, C, B, d.inscLabel || 'x', { radiusPx: 22, labelOffsetPx: 14, color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.vertexLabel(A, 'A', O, 14) +
        sc.vertexLabel(B, 'B', O, 14) +
        sc.vertexLabel(C, 'C', O, 14);

      return sc.svg(body, 'Ángulo semiinscrito y ángulo inscrito sobre la misma cuerda AB');
    }

    if (d.mode === 'hex_cuerdas') {
      const alpha = clamp(num(d.alpha, 118), 96, 144);
      const beta = clamp(num(d.beta, 112), 96, 144);
      const arcAC = 360 - 2 * alpha;
      const arcDF = 360 - 2 * beta;
      const A = rayPt(O, 180 + arcAC / 2, R);
      const B = rayPt(O, 180, R);
      const C = rayPt(O, 180 - arcAC / 2, R);
      const D = rayPt(O, arcDF / 2, R);
      const E = rayPt(O, 0, R);
      const F = rayPt(O, -arcDF / 2, R);
      const K = intersectLines(A, D, F, C) || O;

      const sc = createScene([A, B, C, D, E, F], { circles: [{ c: O, r: R }], pad: 34 });
      const sK = sc.toSvg(K);
      const body =
        sc.circle(O, R, { stroke: PALETTE.line }) +
        sc.segment(A, B, { color: PALETTE.line }) +
        sc.segment(B, C, { color: PALETTE.line }) +
        sc.segment(F, E, { color: PALETTE.line }) +
        sc.segment(E, D, { color: PALETTE.line }) +
        sc.segment(A, D, { color: PALETTE.accent }) +
        sc.segment(F, C, { color: PALETTE.accent }) +
        sc.angleArc(C, B, A, d.alphaLabel || `${alpha}°`, { radiusPx: 18, labelOffsetPx: 14, color: PALETTE.amber }) +
        sc.angleArc(F, E, D, d.betaLabel || `${beta}°`, { radiusPx: 18, labelOffsetPx: 14, color: PALETTE.amber }) +
        sc.angleArc(A, K, F, d.xLabel || 'x', { radiusPx: 26, labelOffsetPx: 14, color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.point(E) +
        sc.point(F) +
        sc.point(K) +
        sc.vertexLabel(A, 'A', O, 14) +
        sc.vertexLabel(B, 'B', O, 14) +
        sc.vertexLabel(C, 'C', O, 14) +
        sc.vertexLabel(D, 'D', O, 14) +
        sc.vertexLabel(E, 'E', O, 14) +
        sc.vertexLabel(F, 'F', O, 14) +
        svgText(sK.x - 16, sK.y, 'K', { color: PALETTE.text, size: 12, weight: 'bold' });

      return sc.svg(body, 'Seis puntos en la circunferencia con cuerdas secantes AD y FC');
    }

    // Modo 'dos_tan_m'
    const P = pt(-2.3, 0);
    const ax = -1 / 2.3;
    const ay = Math.sqrt(1 - ax * ax);
    const A = pt(ax, ay);
    const B = pt(ax, -ay);
    const M = rayPt(O, 12, R);

    const sc = createScene([P, A, B, M], { circles: [{ c: O, r: R }], pad: 34 });
    const body =
      sc.circle(O, R, { stroke: PALETTE.line }) +
      sc.segment(P, A, { color: PALETTE.amber }) +
      sc.segment(P, B, { color: PALETTE.amber }) +
      sc.segment(M, A, { color: PALETTE.accent }) +
      sc.segment(M, B, { color: PALETTE.accent }) +
      sc.angleArc(B, P, A, d.pLabel || 'θ', { radiusPx: 24, labelOffsetPx: 14, color: PALETTE.amber }) +
      sc.angleArc(A, M, B, d.mLabel || 'x', { radiusPx: 22, labelOffsetPx: 14, color: PALETTE.green }) +
      sc.point(P) +
      sc.point(A) +
      sc.point(B) +
      sc.point(M) +
      sc.vertexLabel(P, 'P', O, 14) +
      sc.vertexLabel(A, 'A', O, 14) +
      sc.vertexLabel(B, 'B', O, 14) +
      sc.vertexLabel(M, 'M', O, 14);

    return sc.svg(body, 'Tangentes PA y PB con punto M en el arco mayor');
  });

  // ==========================================================================
  // PDF 2B: Cap. 3 (Puntos Notables) y Cap. 4 (Proporcionalidad y Semejanza)
  // ==========================================================================

  // 9. Baricentro: medianas perpendiculares o triángulo rectángulo con BG
  register('pdf2_not_baricentro', (d = {}) => {
    if (d.mode === 'rect_bg') {
      const a = Math.max(4, num(d.a, 12));
      const b = Math.max(4, num(d.b, 9));
      const B = pt(0, 0);
      const C = pt(a, 0);
      const A = pt(0, b);
      const M = mid(A, C);
      const G = pt(a / 3, b / 3);
      const nWorld = norm(pt(b, a));

      const sc = createScene(
        [A, B, C, add(M, scale(nWorld, 2.8)), add(A, scale(nWorld, 2.0)), add(C, scale(nWorld, 2.0))],
        { pad: 34 }
      );
      const sA = sc.toSvg(A);
      const sB = sc.toSvg(B);
      const sC = sc.toSvg(C);
      const uAC = norm(sub(sC, sA));
      let nOut = perp(uAC);
      if (dot(nOut, sub(mid(sA, sC), sB)) < 0) nOut = scale(nOut, -1);

      const gapPx = 8;
      const dimOff = 28;
      const extPx = 4;
      const aExt1 = add(sA, scale(nOut, gapPx));
      const aExt2 = add(sA, scale(nOut, dimOff + extPx));
      const cExt1 = add(sC, scale(nOut, gapPx));
      const cExt2 = add(sC, scale(nOut, dimOff + extPx));
      const dA = add(sA, scale(nOut, dimOff));
      const dC = add(sC, scale(nOut, dimOff));
      const acLblPos = add(mid(dA, dC), scale(nOut, 12));

      const acDim =
        `<line x1="${f(aExt1.x)}" y1="${f(aExt1.y)}" x2="${f(aExt2.x)}" y2="${f(aExt2.y)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
        `<line x1="${f(cExt1.x)}" y1="${f(cExt1.y)}" x2="${f(cExt2.x)}" y2="${f(cExt2.y)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
        `<line x1="${f(dA.x)}" y1="${f(dA.y)}" x2="${f(dC.x)}" y2="${f(dC.y)}" stroke="${PALETTE.amber}" stroke-width="1.5" stroke-dasharray="4 3"/>` +
        svgText(acLblPos.x, acLblPos.y, d.acLabel || 'AC', { color: PALETTE.amber, size: 11.5, weight: '700' });

      const body =
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.rightAngle(A, B, C, 9) +
        sc.segment(B, M, { color: PALETTE.accent }) +
        sc.tickMark(A, M, 1) +
        sc.tickMark(M, C, 1) +
        acDim +
        sc.segmentLabel(B, G, d.bgLabel || 'BG', 1, 14, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(M) +
        sc.point(G) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(B, 'B', M, 14) +
        sc.vertexLabel(C, 'C', A, 14) +
        sc.vertexLabel(M, 'M', B, 12) +
        sc.vertexLabel(G, 'G', C, 13);

      return sc.svg(body, 'Triángulo rectángulo ABC con mediana BM y baricentro G');
    }

    // Modo 'medianas_perp'
    const g1Raw = Math.max(2, num(d.ag, 6));
    const g2Raw = Math.max(2, num(d.bg, 8));
    const g1 = Math.max(g1Raw, g2Raw * 0.80);
    const g2 = Math.max(g2Raw, g1Raw * 0.55);
    const G = pt(0, 0);
    const A = pt(-g1, 0);
    const B = pt(0, g2);
    const M = pt(g1 / 2, 0);
    const N = pt(0, -g2 / 2);
    const C = pt(g1, -g2);

    const sc = createScene([A, B, C], { pad: 36 });
    const body =
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
      sc.segment(A, M, { color: PALETTE.accent }) +
      sc.segment(B, N, { color: PALETTE.accent }) +
      sc.rightAngle(A, G, B, 9) +
      sc.tickMark(B, M, 1) +
      sc.tickMark(M, C, 1) +
      sc.tickMark(A, N, 2) +
      sc.tickMark(N, C, 2) +
      sc.segmentLabel(G, M, d.amLabel || 'AM', 1, 13, { color: PALETTE.amber }) +
      sc.segmentLabel(lerp(B, G, 0.35), G, d.bnLabel || 'BN', -1, 11, { color: PALETTE.amber }) +
      sc.segmentLabel(A, B, d.xLabel || 'x', -1, 16, { color: PALETTE.green }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(M) +
      sc.point(N) +
      sc.point(G) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(B, 'B', C, 14) +
      sc.vertexLabel(C, 'C', A, 14) +
      sc.vertexLabel(M, 'M', A, 14) +
      sc.vertexLabel(N, 'N', B, 14) +
      sc.vertexLabel(G, 'G', pt(G.x + 2, G.y - 2), 15);

    return sc.svg(body, 'Triángulo ABC con medianas perpendiculares AM y BN en G');
  });

  // 10. Ortocentro y circuncentro / Triángulo isósceles con I y H
  register('pdf2_not_orto_circ', (d = {}) => {
    if (d.mode === 'iso_ih') {
      const beta = clamp(num(d.beta, 40), 24, 52);
      const halfRad = ((beta / 2) * Math.PI) / 180;
      const inRad = (((90 - beta / 2) / 2) * Math.PI) / 180;
      const A = pt(-1, 0);
      const C = pt(1, 0);
      const B = pt(0, 1 / Math.tan(halfRad));
      const I = pt(0, Math.tan(inRad));
      const H = pt(0, Math.tan(halfRad));

      const sc = createScene([A, B, C], { pad: 34 });
      const sA = sc.toSvg(A), sI = sc.toSvg(I), sH = sc.toSvg(H);
      const uI = norm(sub(sI, sA)), uH = norm(sub(sH, sA));
      const angIH = Math.abs(Math.atan2(cross(uI, uH), dot(uI, uH)));
      const xBis = norm(add(uI, uH));
      const ahPx = dist(sA, sH);
      const xPos = angIH < 0.36
        ? add(add(sA, scale(uH, 48)), pt(0, 8))
        : (ahPx < 65 ? add(add(sA, scale(uI, 32)), pt(10, 2)) : add(sA, scale(xBis, Math.min(56, ahPx * 0.65))));
      const body =
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.tickMark(A, B, 1) +
        sc.tickMark(B, C, 1) +
        sc.segment(A, I, { color: PALETTE.accent }) +
        sc.segment(A, H, { color: PALETTE.amber }) +
        sc.angleArc(A, B, C, d.bLabel || `${beta}°`, { radiusPx: 22, labelOffsetPx: 14, color: PALETTE.amber }) +
        sc.angleArc(H, A, I, '', { radiusPx: 42, color: PALETTE.green }) +
        svgText(xPos.x, xPos.y, d.xLabel || 'x', { color: PALETTE.green, size: 11.5 }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(I) +
        sc.point(H) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(B, 'B', pt(0, 0), 14) +
        sc.vertexLabel(C, 'C', A, 14) +
        sc.vertexLabel(I, 'I', pt(-1, I.y - 1), 15) +
        sc.vertexLabel(H, 'H', pt(H.x - 1, H.y), 15);

      return sc.svg(body, 'Triángulo isósceles ABC con incentro I y ortocentro H');
    }

    // Modo 'bh_ac_r'
    const R = Math.max(4, num(d.R, 10));
    const dDefault = d.angleDeg ? R * Math.cos((num(d.angleDeg, 60) * Math.PI) / 180) : 5;
    const dVal = clamp(num(d.d, dDefault), 1.5, R * 0.90);
    const m = Math.sqrt(R * R - dVal * dVal);
    const O = pt(0, 0);
    const A = pt(-m, -dVal);
    const C = pt(m, -dVal);
    const B = rayPt(O, 68, R);
    const H = add(add(A, B), C);

    const sc = createScene([O, A, B, C, H], { circles: [{ c: O, r: R }], pad: 36 });
    let body =
      sc.circle(O, R, { stroke: PALETTE.aux, dashed: true, width: 1.4 }) +
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
      sc.segment(B, H, { color: PALETTE.accent });

    if (d.rLabel) {
      const rSide = dVal > 0.35 * R ? -1 : 1;
      body += sc.dashed(O, A, { color: PALETTE.amber }) + sc.segmentLabel(lerp(O, A, 0.15), lerp(O, A, 0.45), d.rLabel, rSide, 12, { color: PALETTE.amber });
    }
    const bhPx = dist(sc.toSvg(B), sc.toSvg(H));
    if (d.bhLabel) {
      const pBh = sc.toSvg(lerp(B, H, d.bLabel ? 0.68 : (dVal > 0.65 * R ? 0.72 : 0.60)));
      body += svgText(pBh.x - 14, pBh.y, d.bhLabel, { color: PALETTE.accent, size: 11.5 });
    }
    if (d.acLabel) {
      if (dVal > 0.65 * R) {
        body += sc.segmentLabel(lerp(A, C, 0.15), lerp(A, C, 0.40), d.acLabel, -1, 13, { color: PALETTE.green });
      } else {
        body += sc.segmentLabel(lerp(A, C, 0.58), lerp(A, C, 0.85), d.acLabel, 1, 15, { color: PALETTE.green });
      }
    }
    if (d.bLabel) {
      body += sc.angleArc(A, B, C, d.bLabel, { radiusPx: 23, labelOffsetPx: 13, color: PALETTE.amber });
    }

    const sH = sc.toSvg(H);
    const sO = sc.toSvg(O);
    const sACy = sc.toSvg(A).y;
    let hY = sH.y + (H.y > -dVal ? -10 : 12);
    if (Math.abs(sH.y - sACy) < 16 || Math.abs(hY - sACy) < 12) hY = sACy - 14;
    if (H.y > 0.25 * R) hY = sH.y + 14;
    const oX = dVal > 0.65 * R ? sO.x + 12 : sO.x;
    const oY = dVal > 0.65 * R ? sO.y - 11 : sO.y - 13;
    body +=
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(H) +
      sc.point(O) +
      sc.vertexLabel(A, 'A', B, 14) +
      sc.vertexLabel(B, 'B', O, 14) +
      sc.vertexLabel(C, 'C', B, 14) +
      svgText(sH.x - 14, hY, 'H', { color: PALETTE.text, size: 12, weight: 'bold' }) +
      svgText(oX, oY, 'O', { color: PALETTE.text, size: 12, weight: 'bold' });

    return sc.svg(body, 'Triángulo ABC inscrito con ortocentro H y circuncentro O');
  });

  // 11. Excentro e incentro en triángulo ABC
  register('pdf2_not_excentro', (d = {}) => {
    const A = pt(0, 0);
    const C = pt(6, 0);
    const B = pt(2.2, 4.6);
    const uA = add(norm(sub(B, A)), norm(sub(C, A)));
    const uCext = add(pt(1, 0), norm(sub(B, C)));
    const E = intersectLines(A, add(A, uA), C, add(C, uCext));
    const Pext = pt(E.x + 1.2, 0);

    const pts = [A, B, C, E, Pext];
    const sc = createScene(pts, { pad: 34 });

    let body =
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
      sc.dashed(C, Pext, { color: PALETTE.aux }) +
      sc.segment(A, E, { color: PALETTE.accent }) +
      sc.segment(C, E, { color: PALETTE.accent });

    if (d.mode === 'ie_diff') {
      const uCint = add(pt(-1, 0), norm(sub(B, C)));
      const I = intersectLines(A, add(A, uA), C, add(C, uCint));
      const bTxt = d.bLabel || 'B';
      const bOff = String(bTxt).length > 4 ? 26 : 14;
      body +=
        sc.segment(C, I, { color: PALETTE.amber }) +
        sc.rightAngle(I, C, E, 8) +
        sc.angleArc(A, B, C, String(bTxt).length > 4 ? '' : bTxt, { radiusPx: 20, labelOffsetPx: bOff, color: PALETTE.amber }) +
        (String(bTxt).length > 4 ? sc.vertexLabel(B, bTxt, mid(A, C), 24, { color: PALETTE.amber, size: 11 }) : '') +
        sc.point(I) +
        sc.vertexLabel(I, 'I', C, 13);
    } else {
      const bTxt = d.bLabel || 'B';
      body +=
        sc.angleArc(B, A, E, 'α', { radiusPx: 22, labelOffsetPx: 12, color: PALETTE.aux }) +
        sc.angleArc(E, A, C, 'α', { radiusPx: 14, labelOffsetPx: 10, color: PALETTE.aux }) +
        sc.angleArc(B, C, E, 'θ', { radiusPx: 18, labelOffsetPx: 12, color: PALETTE.aux }) +
        sc.angleArc(E, C, Pext, 'θ', { radiusPx: 12, labelOffsetPx: 10, color: PALETTE.aux }) +
        sc.angleArc(A, B, C, String(bTxt).length > 4 ? '' : bTxt, { radiusPx: 20, labelOffsetPx: 14, color: PALETTE.amber }) +
        (String(bTxt).length > 4 ? sc.vertexLabel(B, bTxt, mid(A, C), 24, { color: PALETTE.amber, size: 11 }) : '') +
        sc.angleArc(A, E, C, d.eLabel || 'x', { radiusPx: 20, labelOffsetPx: 14, color: PALETTE.green });
    }

    body +=
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(E) +
      sc.vertexLabel(A, 'A', B, 14) +
      sc.vertexLabel(B, 'B', pt(B.x, 0), 16) +
      sc.vertexLabel(C, 'C', B, 14) +
      sc.vertexLabel(E, 'E', C, 14);

    return sc.svg(body, 'Triángulo ABC con excentro E relativo a BC');
  });

  // 12. Circuncentro e incentro en triángulo rectángulo
  register('pdf2_not_circuncentro', (d = {}) => {
    const gamma = clamp(num(d.gamma, 30), 20, 70);
    const a = 10;
    const b = a * Math.tan((gamma * Math.PI) / 180);
    const c = Math.hypot(a, b);
    const r = (a + b - c) / 2;
    const B = pt(0, 0);
    const C = pt(a, 0);
    const A = pt(0, b);
    const O = mid(A, C);
    const I = pt(r, r);

    const sc = createScene([A, B, C], { pad: 36 });
    let body =
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
      sc.rightAngle(A, B, C, 9) +
      sc.segment(B, O, { color: PALETTE.amber }) +
      sc.segment(B, I, { color: PALETTE.accent }) +
      sc.tickMark(A, O, 1) +
      sc.tickMark(O, C, 1) +
      sc.angleArc(B, C, A, d.cLabel || `${gamma}°`, { radiusPx: gamma >= 60 ? 12 : 26, labelOffsetPx: gamma >= 60 ? 9 : 14, color: PALETTE.amber });

    const sB = sc.toSvg(B), sA = sc.toSvg(A), sO = sc.toSvg(O), sI = sc.toSvg(I);
    if (d.mode === 'iao') {
      const uO = norm(sub(sO, sA)), uI = norm(sub(sI, sA));
      const angDiff = Math.abs(Math.atan2(cross(uO, uI), dot(uO, uI)));
      const xDir = norm(add(uO, uI));
      const sideSign = dot(perp(uO), uI) > 0 ? -1 : 1;
      const rUse = Math.min(52, dist(sA, sO) * 0.58);
      const xPos = angDiff < 0.28
        ? add(add(sA, scale(uO, rUse)), scale(perp(uO), sideSign * 13))
        : add(sA, scale(xDir, 60));
      body +=
        sc.segment(A, I, { color: PALETTE.green }) +
        sc.angleArc(O, A, I, '', { radiusPx: 38, color: PALETTE.green }) +
        svgText(xPos.x, xPos.y, d.xLabel || 'x', { color: PALETTE.green, size: 11.5 });
    } else {
      const uO = norm(sub(sO, sB)), uI = norm(sub(sI, sB));
      const angDiff = Math.abs(Math.atan2(cross(uO, uI), dot(uO, uI)));
      const xDir = norm(add(uO, uI));
      const sideSign = dot(perp(uO), uI) > 0 ? -1 : 1;
      const rUse = Math.min(48, dist(sB, sO) * 0.54);
      const xPos = angDiff < 0.28
        ? add(add(sB, scale(uO, rUse)), scale(perp(uO), sideSign * 13))
        : add(sB, scale(xDir, rUse));
      body +=
        sc.angleArc(O, B, I, '', { radiusPx: 40, color: PALETTE.green }) +
        svgText(xPos.x, xPos.y, d.xLabel || 'x', { color: PALETTE.green, size: 11.5 });
    }

    const iX = gamma >= 64
      ? sI.x + 12
      : (d.mode === 'iao' ? (b >= a ? sI.x + 9 : sI.x + 2) : (b > a ? sI.x + 9 : sI.x - 9));
    const iY = gamma >= 64
      ? sI.y - 4
      : (d.mode === 'iao' ? (b >= a ? sI.y + 9 : sI.y - 14) : (b > a ? sI.y + 9 : sI.y - 9));
    body +=
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(O) +
      sc.point(I) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(B, 'B', O, 14) +
      sc.vertexLabel(C, 'C', A, 14) +
      sc.vertexLabel(O, 'O', B, 14) +
      svgText(iX, iY, 'I', { color: PALETTE.text, size: 12, weight: 'bold' });

    return sc.svg(body, 'Triángulo rectángulo ABC con circuncentro O e incentro I');
  });

  // 13. Tales con doble paralela y bisectriz armónica (Círculo de Apolonio)
  register('pdf2_sem_tales_armonica', (d = {}) => {
    if (d.mode === 'bisect_armonica') {
      const p = Math.max(3, num(d.p, 6));
      const q = clamp(num(d.q, 4), 1, p * 0.78);
      const qVis = Math.min(q, p * 0.52);
      const A = pt(0, 0);
      const I = pt(p, 0);
      const C = pt(p + qVis, 0);
      const cf = (qVis * (p + qVis)) / (p - qVis);
      const F = pt(p + qVis + cf, 0);
      const Oap = mid(I, F);
      const rap = (F.x - I.x) / 2;
      const B = pt(Oap.x + rap * Math.cos((115 * Math.PI) / 180), rap * Math.sin((115 * Math.PI) / 180));

      const sc = createScene([A, B, C, F], { pad: 36 });
      const bLenPx = Math.min(dist(sc.toSvg(B), sc.toSvg(I)), dist(sc.toSvg(B), sc.toSvg(C)));
      const rA1 = clamp(bLenPx * 0.45, 18, 26);
      const rA2 = clamp(bLenPx * 0.60, 22, 34);
      const body =
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.dashed(C, F, { color: PALETTE.aux }) +
        sc.segment(B, I, { color: PALETTE.accent }) +
        sc.segment(B, F, { color: PALETTE.amber }) +
        sc.angleArc(A, B, I, 'α', { radiusPx: rA1, labelOffsetPx: 14, color: PALETTE.aux }) +
        sc.angleArc(I, B, C, 'α', { radiusPx: rA2, labelOffsetPx: 14, color: PALETTE.aux }) +
        sc.segmentLabel(A, I, d.aiLabel || `${p}`, 1, 15, { color: PALETTE.line }) +
        sc.segmentLabel(I, C, d.icLabel || `${q}`, 1, 15, { color: PALETTE.accent }) +
        sc.segmentLabel(C, F, d.cfLabel || 'x', 1, 15, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(I) +
        sc.point(F) +
        sc.vertexLabel(A, 'A', B, 14) +
        sc.vertexLabel(B, 'B', I, 14) +
        sc.vertexLabel(C, 'C', pt(C.x, C.y + 3), 14) +
        sc.vertexLabel(I, 'I', pt(I.x + 1.5, -2), 13) +
        sc.vertexLabel(F, 'F', pt(F.x - 1.5, -2), 13);

      return sc.svg(body, 'Triángulo ABC con bisectriz interior BI y bisectriz exterior BF');
    }

    // Modo 'doble_paralela'
    const be = Math.max(1, num(d.be, 4));
    const ef = Math.max(1, num(d.ef, 6));
    const fc = Math.max(2, num(d.fc, 15));
    const tF = (be + ef) / (be + ef + fc);
    const tE = tF * tF;
    const A = pt(0, 0);
    const C = pt(10, 0);
    const B = pt(3.4, 7.8);
    const F = lerp(B, C, tF);
    const E = lerp(B, C, tE);
    const R = lerp(B, A, tF);

    const sc = createScene([A, B, C], { pad: 42 });
    const body =
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
      sc.segment(A, F, { color: PALETTE.accent }) +
      sc.segment(R, F, { color: PALETTE.amber }) +
      sc.segment(E, R, { color: PALETTE.green }) +
      sc.parallelMark(R, F, 1) +
      sc.parallelMark(A, C, 1) +
      sc.parallelMark(E, R, 2) +
      sc.parallelMark(A, F, 2) +
      sc.segmentLabel(B, E, d.beLabel || `${be}`, -1, 28, { color: PALETTE.line }) +
      sc.segmentLabel(E, F, d.efLabel || `${ef}`, -1, 28, { color: PALETTE.amber }) +
      sc.segmentLabel(F, C, d.fcLabel || 'x', -1, 28, { color: PALETTE.green }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(R) +
      sc.point(E) +
      sc.point(F) +
      sc.vertexLabel(A, 'A', B, 14) +
      sc.vertexLabel(B, 'B', pt(B.x, 0), 16) +
      sc.vertexLabel(C, 'C', B, 14) +
      sc.vertexLabel(R, 'R', C, 14) +
      sc.vertexLabel(E, 'E', pt(A.x, A.y - 2), 13) +
      sc.vertexLabel(F, 'F', pt(A.x, A.y - 2), 13);

    return sc.svg(body, 'Triángulo ABC con paralelas RF y ER');
  });

  // 14. Cuadrado inscrito en triángulo y antiparalela
  register('pdf2_sem_cuadrado_antipar', (d = {}) => {
    if (d.mode === 'antiparalela') {
      const a = Math.max(2, num(d.a, 4));
      const c = Math.max(a + 2, num(d.c, 9));
      const B = pt(0, 0);
      const C = pt(c, 0);
      const E = pt(a, 0);
      const A = rayPt(B, 64, Math.sqrt(a * c));

      const sc = createScene([A, B, C], { pad: 36 });
      const sE = sc.toSvg(E);
      const abPx = dist(sc.toSvg(A), sc.toSvg(B));
      const rBAE = clamp(abPx * 0.68, 37, 42);
      const body =
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.segment(A, E, { color: PALETTE.accent }) +
        sc.angleArc(B, A, E, 'α', { radiusPx: rBAE, labelOffsetPx: 14, color: PALETTE.amber }) +
        sc.angleArc(A, C, B, 'α', { radiusPx: 48, labelOffsetPx: 14, color: PALETTE.amber }) +
        sc.segmentLabel(B, E, d.beLabel || `${a}`, 1, 26, { color: PALETTE.line }) +
        sc.segmentLabel(E, C, d.ecLabel || `${c - a}`, 1, 26, { color: PALETTE.accent }) +
        sc.segmentLabel(A, B, d.xLabel || 'x', 1, 16, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(E) +
        sc.vertexLabel(A, 'A', B, 14) +
        sc.vertexLabel(B, 'B', C, 14) +
        sc.vertexLabel(C, 'C', B, 14) +
        svgText(sE.x, sE.y + 15, 'E', { color: PALETTE.text, size: 12, weight: 'bold' });

      return sc.svg(body, 'Triángulo ABC con ceviana antiparalela AE');
    }

    // Modo 'cuadrado_tri'
    const b = Math.max(4, num(d.b, 12));
    const h = Math.max(4, num(d.h, 6));
    const A = pt(0, 0);
    const C = pt(b, 0);
    const B = pt(0.4 * b, h);
    const H = pt(0.4 * b, 0);
    const L = (b * h) / (b + h);
    const x0 = 0.4 * b * (L / h);
    const S1 = pt(x0, 0);
    const S2 = pt(x0 + L, 0);
    const S3 = pt(x0 + L, L);
    const S4 = pt(x0, L);

    const xCota = -0.14 * b;
    const cotaBot = pt(xCota, 0);
    const cotaTop = pt(xCota, h);
    const cap = 0.03 * b;

    const sc = createScene([A, B, C, cotaBot, cotaTop], { pad: 36 });
    const body =
      sc.polygon([S1, S2, S3, S4], { fill: PALETTE.fill, stroke: PALETTE.accent }) +
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
      sc.dashed(B, H, { color: PALETTE.amber }) +
      sc.rightAngle(B, H, C, 8) +
      sc.dashed(A, cotaBot, { color: PALETTE.aux, width: 1.1 }) +
      sc.dashed(B, cotaTop, { color: PALETTE.aux, width: 1.1 }) +
      sc.segment(cotaBot, cotaTop, { color: PALETTE.amber, width: 1.5 }) +
      sc.segment(pt(xCota - cap, 0), pt(xCota + cap, 0), { color: PALETTE.amber, width: 1.5 }) +
      sc.segment(pt(xCota - cap, h), pt(xCota + cap, h), { color: PALETTE.amber, width: 1.5 }) +
      sc.segmentLabel(cotaBot, cotaTop, d.hLabel || `${h}`, -1, 14, { color: PALETTE.amber }) +
      sc.segmentLabel(A, C, d.bLabel || `${b}`, 1, 16, { color: PALETTE.line }) +
      sc.segmentLabel(S2, S3, d.xLabel || 'x', -1, 13, { color: PALETTE.green }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.vertexLabel(A, 'A', B, 14) +
      sc.vertexLabel(B, 'B', H, 14) +
      sc.vertexLabel(C, 'C', B, 14);

    return sc.svg(body, 'Cuadrado inscrito en el triángulo ABC');
  });

  // 15. Teorema de Menelao
  register('pdf2_sem_menelao', (d = {}) => {
    const L = 10;
    const A = pt(0, 0);
    const C = pt(L, 0);
    const B = pt(0.35 * L, 0.72 * L);
    const tP = 0.62;
    const tQ = 0.56;
    const P = lerp(A, B, tP);
    const Q = lerp(B, C, tQ);
    const R = intersectLines(P, Q, A, C) || pt(L * 1.4, 0);

    const sc = createScene([A, B, C, R], { pad: 36 });
    let body =
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
      sc.dashed(C, R, { color: PALETTE.aux }) +
      sc.segment(P, R, { color: PALETTE.accent }) +
      sc.segmentLabel(A, lerp(A, P, 0.50), d.apLabel || 'AP', -1, 16, { color: PALETTE.line }) +
      sc.segmentLabel(lerp(P, B, 0.50), B, d.pbLabel || 'PB', -1, 16, { color: PALETTE.amber }) +
      sc.segmentLabel(A, C, d.acLabel || 'AC', 1, 15, { color: PALETTE.line }) +
      sc.segmentLabel(C, R, d.crLabel || 'x', 1, 15, { color: PALETTE.green });

    if (d.equalBC) {
      body += sc.tickMark(B, Q, 1) + sc.tickMark(Q, C, 1);
    } else if (d.bqLabel && d.qcLabel) {
      body +=
        sc.segmentLabel(lerp(B, Q, 0.10), lerp(B, Q, 0.40), d.bqLabel, -1, 14, { color: PALETTE.amber }) +
        sc.segmentLabel(lerp(Q, C, 0.25), lerp(Q, C, 0.55), d.qcLabel, 1, 14, { color: PALETTE.amber });
    }

    const nBC = perp(norm(sub(C, B)));
    body +=
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(P) +
      sc.point(Q) +
      sc.point(R) +
      sc.vertexLabel(A, 'A', B, 14) +
      sc.vertexLabel(B, 'B', pt(B.x, 0), 16) +
      sc.vertexLabel(C, 'C', B, 14) +
      sc.vertexLabel(P, 'P', pt(P.x + 2, P.y - 1), 16) +
      sc.vertexLabel(Q, 'Q', sub(Q, nBC), 14) +
      sc.vertexLabel(R, 'R', B, 14);

    return sc.svg(body, 'Teorema de Menelao en el triángulo ABC con secante PQR');
  });

  // 16. Semejanza en paralelogramo / romboide
  register('pdf2_sem_paralelogramo', (d = {}) => {
    const w = 10;
    const dx = 2.6;
    const h = 5.2;
    const A = pt(0, 0);
    const D = pt(w, 0);
    const B = pt(dx, h);
    const C = pt(w + dx, h);

    if (d.mode === 'razon_bo_od') {
      const ratio = clamp(num(d.ratio, 0.4), 0.25, 0.65);
      const E = lerp(B, C, ratio);
      const O = intersectLines(A, E, B, D);

      const sc = createScene([A, B, C, D], { pad: 36 });
      const body =
        sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
        sc.segment(B, D, { color: PALETTE.amber }) +
        sc.segment(A, E, { color: PALETTE.accent }) +
        sc.segmentLabel(B, E, d.beLabel || 'BE', -1, 15, { color: PALETTE.accent }) +
        sc.segmentLabel(E, C, d.ecLabel || 'EC', -1, 15, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.point(E) +
        sc.point(O) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(B, 'B', D, 14) +
        sc.vertexLabel(C, 'C', A, 14) +
        sc.vertexLabel(D, 'D', B, 14) +
        sc.vertexLabel(E, 'E', A, 14) +
        sc.vertexLabel(O, 'O', pt(O.x, O.y + 3), 14);

      return sc.svg(body, 'Paralelogramo ABCD con AE cortando a la diagonal BD en O');
    }

    if (d.mode === 'alturas_romboide') {
      const H1 = footOfPerp(B, A, D);
      const H2 = footOfPerp(B, C, D);

      const sc = createScene([A, B, C, D], { pad: 36 });
      const body =
        sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
        sc.segment(B, H1, { color: PALETTE.accent }) +
        sc.segment(B, H2, { color: PALETTE.amber }) +
        sc.rightAngle(B, H1, D, 8) +
        sc.rightAngle(B, H2, D, 8) +
        sc.segmentLabel(A, D, d.adLabel || 'a', 1, 15, { color: PALETTE.line }) +
        sc.segmentLabel(C, D, d.cdLabel || 'b', -1, 15, { color: PALETTE.line }) +
        sc.segmentLabel(B, H1, d.h1Label || 'h₁', 1, 14, { color: PALETTE.accent }) +
        sc.segmentLabel(B, H2, d.h2Label || 'x', -1, 14, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.point(H1) +
        sc.point(H2) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(B, 'B', D, 14) +
        sc.vertexLabel(C, 'C', A, 14) +
        sc.vertexLabel(D, 'D', B, 14);

      return sc.svg(body, 'Romboide ABCD con alturas relativas a dos lados consecutivos');
    }

    // Modo 'secante_apfg'
    const F = lerp(B, C, 0.36);
    const P = intersectLines(A, F, B, D);
    const G = intersectLines(A, F, D, C);

    const sc = createScene([A, B, C, D, G], { pad: 36 });
    const body =
      sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
      sc.dashed(C, G, { color: PALETTE.aux }) +
      sc.segment(B, D, { color: PALETTE.amber }) +
      sc.segment(A, G, { color: PALETTE.accent }) +
      sc.segmentLabel(A, P, d.apLabel || 'AP', 1, 14, { color: PALETTE.accent }) +
      sc.segmentLabel(P, F, d.pfLabel || 'PF', 1, 14, { color: PALETTE.amber }) +
      sc.segmentLabel(F, G, d.fgLabel || 'x', -1, 14, { color: PALETTE.green }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(D) +
      sc.point(P) +
      sc.point(F) +
      sc.point(G) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(B, 'B', D, 14) +
      sc.vertexLabel(C, 'C', A, 14) +
      sc.vertexLabel(D, 'D', B, 14) +
      sc.vertexLabel(P, 'P', C, 13) +
      sc.vertexLabel(F, 'F', pt(F.x, F.y - 3), 14) +
      sc.vertexLabel(G, 'G', A, 14);

    return sc.svg(body, 'Paralelogramo ABCD con secante exterior APFG');
  });

  // ==========================================================================
  // PDF 3A: Cap. 1 (Relaciones Métricas) y Cap. 2 (Polígonos Regulares)
  // ==========================================================================

  // 17. Relaciones métricas en el triángulo rectángulo
  register('pdf3_met_tri_rect', (d = {}) => {
    if (d.mode === 'ceviana_iso') {
      const m = Math.max(1, num(d.m, 3));
      const n = Math.max(1, num(d.n, 3));
      const h = Math.sqrt(m * (m + n));
      const A = pt(0, 0);
      const F = pt(2 * m, 0);
      const C = pt(2 * m + n, 0);
      const B = pt(m, h);

      const sc = createScene([A, B, C], { pad: 36 });
      const body =
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.segment(B, F, { color: PALETTE.accent }) +
        sc.rightAngle(A, B, C, 9) +
        sc.tickMark(A, B, 1) +
        sc.tickMark(B, F, 1) +
        sc.segmentLabel(A, F, d.afLabel || `${2 * m}`, 1, 15, { color: PALETTE.line }) +
        sc.segmentLabel(F, C, d.fcLabel || `${n}`, 1, 15, { color: PALETTE.amber }) +
        sc.segmentLabel(A, B, d.xLabel || 'x', -1, 16, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(F) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(B, 'B', F, 14) +
        sc.vertexLabel(C, 'C', A, 16) +
        sc.vertexLabel(F, 'F', pt(F.x - 1, -2), 14);

      return sc.svg(body, 'Triángulo rectángulo ABC con ceviana BF igual a AB');
    }

    // Modo 'altura_proy'
    const m = Math.max(1, num(d.m, 4));
    const n = Math.max(1, num(d.n, 9));
    const h = Math.sqrt(m * n);
    const A = pt(0, 0);
    const H = pt(m, 0);
    const C = pt(m + n, 0);
    const B = pt(m, h);

    const sc = createScene([A, B, C], { pad: 36 });
    let body =
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
      sc.segment(B, H, { color: PALETTE.accent }) +
      sc.rightAngle(A, B, C, 9) +
      sc.rightAngle(A, H, B, 8);

    if (d.mLabel) body += sc.segmentLabel(A, H, d.mLabel, 1, 15, { color: PALETTE.line });
    if (d.nLabel) body += sc.segmentLabel(H, C, d.nLabel, 1, 15, { color: PALETTE.amber });
    if (d.hLabel) body += sc.segmentLabel(B, H, d.hLabel, -1, 14, { color: PALETTE.green });
    if (d.abLabel) body += sc.segmentLabel(A, B, d.abLabel, -1, 16, { color: PALETTE.green });

    body +=
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(H) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(B, 'B', H, 14) +
      sc.vertexLabel(C, 'C', A, 16) +
      sc.vertexLabel(H, 'H', pt(H.x - 1.5, -2), 14);

    return sc.svg(body, 'Triángulo rectángulo ABC con altura BH y proyecciones');
  });

  // 18. Tangente común exterior y cuadrado con circunferencia
  register('pdf3_met_tang_cuad', (d = {}) => {
    if (d.mode === 'cuad_circ') {
      const a = Math.max(4, num(d.a, 8));
      const A = pt(0, 0);
      const D = pt(a, 0);
      const C = pt(a, a);
      const B = pt(0, a);
      const T = pt(a / 2, 0);
      const R = (5 * a) / 8;
      const O = pt(a / 2, R);

      const sc = createScene([A, B, C, D], { circles: [{ c: O, r: R }], pad: 36 });
      const body =
        sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
        sc.circle(O, R, { stroke: PALETTE.accent }) +
        sc.rightAngle(B, A, D, 8) +
        sc.rightAngle(A, D, C, 8) +
        sc.segment(O, T, { color: PALETTE.green }) +
        sc.segmentLabel(O, T, d.xLabel || 'x', -1, 13, { color: PALETTE.green }) +
        sc.segmentLabel(A, B, d.aLabel || `${a}`, 1, 15, { color: PALETTE.amber }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.point(O) +
        sc.point(T) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(B, 'B', D, 14) +
        sc.vertexLabel(C, 'C', A, 16) +
        sc.vertexLabel(D, 'D', B, 14) +
        sc.vertexLabel(O, 'O', T, 13) +
        sc.vertexLabel(T, 'T', O, 14);

      return sc.svg(body, 'Cuadrado ABCD con circunferencia pasando por B, C y tangente a AD');
    }

    // Modo 'tang_ext'
    const R = Math.max(2, num(d.R, 8));
    const r = clamp(num(d.r, 3), 1, R - 1);
    const dVal = Math.max(R + r + 1.5, num(d.d, 13));
    const O1 = pt(0, 0);
    const O2 = pt(dVal, 0);
    const phi = Math.acos(clamp((R - r) / dVal, -0.95, 0.95));
    const T1 = pt(R * Math.cos(phi), R * Math.sin(phi));
    const T2 = pt(dVal + r * Math.cos(phi), r * Math.sin(phi));

    const sc = createScene([O1, O2, T1, T2], {
      circles: [
        { c: O1, r: R },
        { c: O2, r },
      ],
      pad: 36,
    });
    const sO1 = sc.toSvg(O1), sO2 = sc.toSvg(O2), sT2 = sc.toSvg(T2);
    const r1px = sc.rToPx(R), r2px = sc.rToPx(r);
    const dimY = Math.max(sO1.y + r1px, sO2.y + r2px) + 14;
    const uO2T2 = norm(sub(sT2, sO2));
    const r2Pos = add(sT2, scale(uO2T2, 13));

    const body =
      sc.circle(O1, R, { stroke: PALETTE.line }) +
      sc.circle(O2, r, { stroke: PALETTE.accent }) +
      sc.segment(O1, O2, { color: PALETTE.aux }) +
      sc.segment(O1, T1, { color: PALETTE.line }) +
      sc.segment(O2, T2, { color: PALETTE.accent }) +
      sc.segment(T1, T2, { color: PALETTE.green }) +
      sc.rightAngle(O1, T1, T2, 8) +
      sc.rightAngle(O2, T2, T1, 8) +
      `<line x1="${f(sO1.x)}" y1="${f(sO1.y + 4)}" x2="${f(sO1.x)}" y2="${f(dimY + 3)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
      `<line x1="${f(sO2.x)}" y1="${f(sO2.y + 4)}" x2="${f(sO2.x)}" y2="${f(dimY + 3)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
      `<line x1="${f(sO1.x)}" y1="${f(dimY)}" x2="${f(sO2.x)}" y2="${f(dimY)}" stroke="${PALETTE.aux}" stroke-width="1.1"/>` +
      svgText((sO1.x + sO2.x) / 2, dimY - 9, d.dLabel || `${dVal}`, { color: PALETTE.aux, size: 11, weight: '600' }) +
      sc.segmentLabel(O1, T1, d.RLabel || `${R}`, 1, 14, { color: PALETTE.line }) +
      svgText(r2Pos.x + 14, r2Pos.y - 2, d.rLabel || `${r}`, { color: PALETTE.accent, size: 11, weight: '600' }) +
      sc.segmentLabel(T1, T2, d.xLabel || 'x', -1, 15, { color: PALETTE.green }) +
      sc.point(O1) +
      sc.point(O2) +
      sc.point(T1) +
      sc.point(T2) +
      sc.vertexLabel(O1, 'O₁', pt(O1.x + 1, O1.y + 0.5), 15) +
      (r2px <= 24
        ? svgText(sO2.x + r2px + 18, sO2.y + 4, 'O₂', { color: PALETTE.text, size: 12, weight: '700' })
        : sc.vertexLabel(O2, 'O₂', pt(O2.x - 0.5, O2.y + 1), 15)) +
      sc.vertexLabel(T1, 'T₁', O1, 15) +
      sc.vertexLabel(T2, 'T₂', pt(T2.x + 0.2, T2.y - 1), 16);

    return sc.svg(body, 'Dos circunferencias exteriores con tangente común T1T2');
  });

  // 19. Potencia de un punto: cuerdas, tangente-secante y dos secantes
  register('pdf3_met_potencia', (d = {}) => {
    const O = pt(0, 0);
    const R = 1;

    if (d.mode === 'tangente') {
      const P = pt(-2.4, 0);
      const tx = -1 / 2.4;
      const ty = Math.sqrt(1 - tx * tx);
      const T = pt(tx, ty);
      const [A, B] = rayCircleIntersections(O, R, P, -14);

      const sc = createScene([P, T, B], { circles: [{ c: O, r: R }], pad: 34 });
      const body =
        sc.circle(O, R, { stroke: PALETTE.line }) +
        sc.segment(P, T, { color: PALETTE.green }) +
        sc.segment(P, B, { color: PALETTE.accent }) +
        sc.segmentLabel(P, T, d.ptLabel || 'x', -1, 15, { color: PALETTE.green }) +
        sc.segmentLabel(P, A, d.paLabel || 'PA', 1, 15, { color: PALETTE.amber }) +
        sc.segmentLabel(A, B, d.abLabel || 'AB', 1, 15, { color: PALETTE.accent }) +
        sc.point(P) +
        sc.point(T) +
        sc.point(A) +
        sc.point(B) +
        sc.vertexLabel(P, 'P', O, 14) +
        sc.vertexLabel(T, 'T', O, 14) +
        sc.vertexLabel(A, 'A', add(A, sub(A, O)), 15) +
        sc.vertexLabel(B, 'B', O, 14);

      return sc.svg(body, 'Teorema de la tangente PT y secante PAB');
    }

    if (d.mode === 'secantes') {
      const P = pt(-2.4, 0);
      const [A, B] = rayCircleIntersections(O, R, P, 16);
      const [C, D] = rayCircleIntersections(O, R, P, -16);

      const sc = createScene([P, B, D], { circles: [{ c: O, r: R }], pad: 34 });
      const body =
        sc.circle(O, R, { stroke: PALETTE.line }) +
        sc.segment(P, B, { color: PALETTE.accent }) +
        sc.segment(P, D, { color: PALETTE.amber }) +
        sc.segmentLabel(P, A, d.paLabel || 'PA', -1, 15, { color: PALETTE.accent }) +
        sc.segmentLabel(A, B, d.abLabel || 'AB', -1, 15, { color: PALETTE.accent }) +
        sc.segmentLabel(P, C, d.pcLabel || 'PC', 1, 15, { color: PALETTE.amber }) +
        sc.segmentLabel(C, D, d.cdLabel || 'CD', 1, 15, { color: PALETTE.green }) +
        sc.point(P) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.vertexLabel(P, 'P', O, 14) +
        sc.vertexLabel(A, 'A', add(A, sub(A, O)), 15) +
        sc.vertexLabel(B, 'B', O, 14) +
        sc.vertexLabel(C, 'C', add(C, sub(C, O)), 15) +
        sc.vertexLabel(D, 'D', O, 14);

      return sc.svg(body, 'Teorema de las secantes PAB y PCD');
    }

    // Modo 'cuerdas'
    const A = rayPt(O, 144, R);
    const B = rayPt(O, 326, R);
    const C = rayPt(O, 40, R);
    const D = rayPt(O, 218, R);
    const E = intersectLines(A, B, C, D) || O;

    const sc = createScene([A, B, C, D], { circles: [{ c: O, r: R }], pad: 34 });
    const body =
      sc.circle(O, R, { stroke: PALETTE.line }) +
      sc.segment(A, B, { color: PALETTE.accent }) +
      sc.segment(C, D, { color: PALETTE.amber }) +
      sc.segmentLabel(A, E, d.aeLabel || 'a', -1, 14, { color: PALETTE.accent }) +
      sc.segmentLabel(E, B, d.ebLabel || 'b', -1, 14, { color: PALETTE.accent }) +
      sc.segmentLabel(C, E, d.ceLabel || 'c', -1, 14, { color: PALETTE.amber }) +
      sc.segmentLabel(E, D, d.edLabel || 'x', 1, 14, { color: PALETTE.green }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(D) +
      sc.point(E) +
      sc.vertexLabel(A, 'A', O, 14) +
      sc.vertexLabel(B, 'B', O, 14) +
      sc.vertexLabel(C, 'C', O, 14) +
      sc.vertexLabel(D, 'D', O, 14) +
      sc.vertexLabel(E, 'E', pt(E.x - 1, E.y), 14);

    return sc.svg(body, 'Teorema de las cuerdas secantes AB y CD en E');
  });

  // 20. Rombo y trapecio isósceles con circunferencia inscrita
  register('pdf3_met_rombo_trap', (d = {}) => {
    if (d.mode === 'trap_iso_inradio') {
      const b = Math.max(2, num(d.b, 4));
      const B = Math.max(b + 2, num(d.B, 16));
      const r = Math.sqrt(B * b) / 2;
      const A = pt(0, 0);
      const D = pt(B, 0);
      const Bv = pt((B - b) / 2, 2 * r);
      const C = pt((B + b) / 2, 2 * r);
      const O = pt(B / 2, r);
      const M = pt(B / 2, 0);

      const sc = createScene([A, Bv, C, D], { pad: 36 });
      const body =
        sc.polygon([A, Bv, C, D], { fill: 'none', stroke: PALETTE.line }) +
        sc.circle(O, r, { stroke: PALETTE.accent }) +
        sc.segment(O, M, { color: PALETTE.green }) +
        sc.rightAngle(D, M, O, 8) +
        sc.segmentLabel(O, M, d.xLabel || 'x', 1, 13, { color: PALETTE.green, weight: '700' }) +
        sc.segmentLabel(Bv, C, d.bLabel || `${b}`, -1, 15, { color: PALETTE.amber }) +
        sc.segmentLabel(A, D, d.BLabel || `${B}`, 1, 15, { color: PALETTE.line }) +
        sc.point(A) +
        sc.point(Bv) +
        sc.point(C) +
        sc.point(D) +
        sc.point(O) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(Bv, 'B', D, 14) +
        sc.vertexLabel(C, 'C', pt(C.x - 1, C.y - 0.5), 16) +
        sc.vertexLabel(D, 'D', pt(D.x + 1, D.y + 1), 15) +
        sc.vertexLabel(O, 'O', M, 13);

      return sc.svg(body, 'Trapecio isósceles ABCD circunscrito a una circunferencia');
    }

    // Modo 'rombo_inradio'
    const m = Math.max(1, num(d.m, 4));
    const n = Math.max(1, num(d.n, 9));
    const r = Math.sqrt(m * n);
    const L = m + n;
    // dx = m - n: si m < n (ej. AT=2, TB=18), A es obtuso y B es agudo, con AT = m y TB = n exactos
    const dx = m - n;
    const A = pt(0, 0);
    const D = pt(L, 0);
    const B = pt(dx, 2 * r);
    const C = pt(dx + L, 2 * r);
    const O = mid(A, C);
    const T = footOfPerp(O, A, B);
    const maxRightX = Math.max(D.x, C.x);

    const sc = createScene([A, B, C, D, pt(maxRightX + r * 0.9, 0)], { pad: 36 });
    const sA = sc.toSvg(A), sB = sc.toSvg(B), sC = sc.toSvg(C), sD = sc.toSvg(D), sO = sc.toSvg(O);
    const hX = Math.max(sC.x, sD.x) + 14;
    const abNormal = perp(norm(sub(sB, sA)));
    const abOutSide = dot(abNormal, sub(mid(sA, sB), sO)) >= 0 ? 1 : -1;
    const body =
      sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
      sc.circle(O, r, { stroke: PALETTE.accent }) +
      sc.segment(O, T, { color: PALETTE.amber }) +
      sc.rightAngle(B, T, O, 8) +
      `<line x1="${f(sC.x + 2)}" y1="${f(sC.y)}" x2="${f(hX + 4)}" y2="${f(sC.y)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
      `<line x1="${f(sD.x + 2)}" y1="${f(sD.y)}" x2="${f(hX + 4)}" y2="${f(sD.y)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
      `<line x1="${f(hX)}" y1="${f(sC.y)}" x2="${f(hX)}" y2="${f(sD.y)}" stroke="${PALETTE.green}" stroke-width="1.6" stroke-dasharray="4 3"/>` +
      svgText(hX + 12, (sC.y + sD.y) / 2, d.xLabel || 'x', { color: PALETTE.green, size: 11.5, weight: '700' }) +
      sc.segmentLabel(A, T, d.mLabel || `${m}`, abOutSide, 14, { color: PALETTE.line }) +
      sc.segmentLabel(T, B, d.nLabel || `${n}`, abOutSide, 14, { color: PALETTE.amber }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(D) +
      sc.point(O) +
      sc.point(T) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(B, 'B', D, 14) +
      sc.vertexLabel(C, 'C', A, 14) +
      sc.vertexLabel(D, 'D', B, 14) +
      sc.vertexLabel(O, 'O', T, 13) +
      sc.vertexLabel(T, 'T', lerp(A, O, 0.5), 13);

    return sc.svg(body, 'Rombo ABCD con circunferencia inscrita y punto de tangencia T');
  });

  // 21. Dos polígonos regulares adyacentes compartiendo lado AB
  register('pdf3_poli_dos_regulares', (d = {}) => {
    const n1 = clamp(Math.round(num(d.n1, 5)), 3, 12);
    const n2 = clamp(Math.round(num(d.n2, 6)), 3, 12);

    const buildPoly = (n, dirSign) => {
      const pts = [pt(0, 0), pt(0, 1)];
      let ang = 90;
      const step = dirSign * (360 / n);
      for (let i = 1; i < n - 1; i++) {
        ang += step;
        const prev = pts[pts.length - 1];
        pts.push(rayPt(prev, ang, 1));
      }
      return pts;
    };

    const leftPoly = buildPoly(n1, 1);
    const rightPoly = buildPoly(n2, -1);
    const A = pt(0, 0);
    const B = pt(0, 1);
    const P = leftPoly[2];
    const Q = rightPoly[2];
    const allPts = [...leftPoly, ...rightPoly];

    const sc = createScene(allPts, { pad: 36 });
    let body =
      sc.polygon(leftPoly, { fill: 'none', stroke: PALETTE.line }) +
      sc.polygon(rightPoly, { fill: 'none', stroke: PALETTE.accent }) +
      sc.segment(A, B, { color: PALETTE.amber, width: 2.2 });

    if (d.mode === 'tri_iso') {
      const sP = sc.toSvg(P), sQ = sc.toSvg(Q), sB = sc.toSvg(B);
      const xPos = pt(sP.x + (sQ.x - sP.x) * 0.28, Math.min(sP.y, sQ.y) - 24);
      const arcPt = lerp(sP, mid(sB, sQ), 0.16);
      body +=
        sc.segment(P, Q, { color: PALETTE.green }) +
        sc.tickMark(B, P, 1) +
        sc.tickMark(B, Q, 1) +
        `<line x1="${f(arcPt.x)}" y1="${f(arcPt.y)}" x2="${f(xPos.x)}" y2="${f(xPos.y + 10)}" stroke="${PALETTE.green}" stroke-width="1" stroke-dasharray="2 2"/>` +
        svgText(xPos.x, xPos.y, d.xLabel || 'x', { color: PALETTE.green, size: 11.5, weight: '700' }) +
        sc.point(P) +
        sc.point(Q) +
        sc.vertexLabel(P, 'P', pt(P.x, P.y - 1), 15) +
        sc.vertexLabel(Q, 'Q', pt(Q.x, Q.y - 1), 15);
    } else {
      body += sc.angleArc(Q, B, P, d.xLabel || 'x', { radiusPx: 20, labelOffsetPx: 14, color: PALETTE.green });
    }

    const sB2 = sc.toSvg(B);
    body +=
      sc.point(A) +
      sc.point(B) +
      sc.vertexLabel(A, 'A', B, 14) +
      svgText(sB2.x + 14, sB2.y + 12, 'B', { color: PALETTE.text, size: 12, weight: '700' });

    return sc.svg(body, 'Dos polígonos regulares adyacentes compartiendo el lado AB');
  });

  // 22. Polígono equiángulo: hexágono 120° y octógono 135°
  register('pdf3_poli_equiangulo', (d = {}) => {
    if (d.mode === 'octogono') {
      const a = Math.max(2, num(d.a, 4));
      const k = Math.max(1, num(d.k, 2));
      const c = Math.max(2, num(d.c, 3));
      const s2 = k * Math.SQRT2;
      const lens = [a, s2, c, s2, a, s2, c, s2];
      const A = pt(0, 0);
      const pts = [A];
      for (let i = 0; i < 7; i++) {
        pts.push(add(pts[i], rayPt(pt(0, 0), i * 45, lens[i])));
      }
      const [_, B, C, D] = pts;
      const center = mid(pts[0], pts[4]);

      const sc = createScene(pts, { pad: 36 });
      const body =
        sc.polygon(pts, { fill: 'none', stroke: PALETTE.line }) +
        sc.segment(A, D, { color: PALETTE.green }) +
        sc.segmentLabel(A, lerp(A, B, 0.45), d.abLabel || `${a}`, 1, 30, { color: PALETTE.line }) +
        sc.segmentLabel(lerp(B, C, 0.7), C, d.bcLabel || `${k}√2`, 1, 28, { color: PALETTE.amber }) +
        sc.segmentLabel(C, D, d.cdLabel || `${c}`, 1, 24, { color: PALETTE.line }) +
        sc.segmentLabel(A, D, d.xLabel || 'x', -1, 14, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.vertexLabel(A, 'A', C, 13) +
        sc.vertexLabel(B, 'B', pt(B.x, B.y + 1), 13) +
        sc.vertexLabel(C, 'C', pt(C.x - 1, C.y), 13) +
        sc.vertexLabel(D, 'D', center, 13);

      return sc.svg(body, 'Octógono equiángulo con segmento AD');
    }

    // Modo 'hexagono'
    const ab = Math.max(2, num(d.ab, 4));
    const bc = Math.max(2, num(d.bc, 5));
    const cd = Math.max(2, num(d.cd, 3));
    const de = Math.max(2, num(d.de, 2 * ab - cd));
    const ef = Math.max(2, num(d.ef, ab + bc - de));
    const fa = Math.max(2, num(d.fa, cd + de - ab));
    const lens = [ab, bc, cd, de, ef, fa];
    const degs = [60, 0, 300, 240, 180, 120];
    const A = pt(0, 0);
    const pts = [A];
    for (let i = 0; i < 5; i++) {
      pts.push(add(pts[i], rayPt(pt(0, 0), degs[i], lens[i])));
    }
    const [_, B, C, D, E, F] = pts;
    const center = mid(A, D);

    const sc = createScene(pts, { pad: 36 });
    const body =
      sc.polygon(pts, { fill: 'none', stroke: PALETTE.line }) +
      sc.segment(B, F, { color: PALETTE.green }) +
      sc.angleArc(B, C, D, '120°', { radiusPx: 13, labelOffsetPx: 9, color: PALETTE.aux, fontSize: 9.5 }) +
      sc.segmentLabel(A, B, d.abLabel || `${ab}`, -1, 15, { color: PALETTE.amber }) +
      sc.segmentLabel(B, C, d.bcLabel || `${bc}`, -1, 15, { color: PALETTE.line }) +
      sc.segmentLabel(C, D, d.cdLabel || `${cd}`, -1, 15, { color: PALETTE.line }) +
      sc.segmentLabel(D, E, d.deLabel || `${de}`, -1, 15, { color: PALETTE.line }) +
      sc.segmentLabel(B, F, d.xLabel || 'x', 1, 14, { color: PALETTE.green }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(D) +
      sc.point(E) +
      sc.point(F) +
      sc.vertexLabel(A, 'A', center, 14) +
      sc.vertexLabel(B, 'B', center, 14) +
      sc.vertexLabel(C, 'C', pt(C.x, C.y - 3), 14) +
      sc.vertexLabel(D, 'D', center, 14) +
      sc.vertexLabel(E, 'E', pt(E.x + 1, E.y + 0.35), 15) +
      sc.vertexLabel(F, 'F', center, 14);

    return sc.svg(body, 'Hexágono equiángulo ABCDEF con diagonal BF');
  });

  // 23. Polígonos regulares inscritos: secantes o semicircunferencia
  register('pdf3_poli_reg_cuerdas', (d = {}) => {
    const O = pt(0, 0);
    const R = 1;

    if (d.mode === 'semicirc_ln') {
      const n1 = Math.max(3, num(d.n1, 6));
      const n2 = Math.max(4, num(d.n2, 12));
      const a1 = 360 / n1;
      const a2 = 360 / n2;
      const A = pt(-1, 0);
      const D = pt(1, 0);
      const B = rayPt(O, 180 - a1, R);
      const C = rayPt(O, 180 - a1 - a2, R);
      const P = intersectLines(A, D, B, C) || pt(2.2, 0);

      const sc = createScene([A, B, C, D, P, pt(0, 1)], { pad: 34 });
      const sA = sc.toSvg(A);
      const sD = sc.toSvg(D);
      const rp = sc.rToPx(R);
      const semiPath = `<path d="M ${f(sD.x)} ${f(sD.y)} A ${f(rp)} ${f(rp)} 0 0 0 ${f(sA.x)} ${f(sA.y)}" fill="none" stroke="${PALETTE.line}" stroke-width="2" stroke-linecap="round"/>`;

      const sC = sc.toSvg(C), sP = sc.toSvg(P);
      const pAB = mid(A, B), pBC = mid(B, C);
      const body =
        semiPath +
        sc.segment(A, D, { color: PALETTE.line }) +
        sc.dashed(D, P, { color: PALETTE.aux }) +
        sc.segment(B, P, { color: PALETTE.accent }) +
        sc.segment(A, B, { color: PALETTE.amber }) +
        sc.angleArc(C, P, D, d.xLabel || 'x', { radiusPx: 26, color: PALETTE.green, labelOffsetPx: 14 }) +
        svgText(56, 22, `AB = ${d.abLabel || `L${n1}`}`, { color: PALETTE.amber, size: 11.5, weight: '700' }) +
        svgText(56, 38, `BC = ${d.bcLabel || `L${n2}`}`, { color: PALETTE.accent, size: 11.5, weight: '700' }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.point(P) +
        sc.vertexLabel(A, 'A', B, 14) +
        sc.vertexLabel(B, 'B', O, 11) +
        sc.vertexLabel(C, 'C', O, 11) +
        sc.vertexLabel(D, 'D', pt(D.x, D.y + 1), 15) +
        sc.vertexLabel(P, 'P', C, 14);

      return sc.svg(body, 'Semicircunferencia de diámetro AD con cuerdas regulares AB y BC');
    }

    // Modo 'secantes_ln'
    const n1 = Math.max(4, num(d.n1, 6));
    const n2 = Math.max(3, Math.min(n1 - 1, num(d.n2, 3)));
    const a1 = clamp(360 / n1, 30, 72);
    const a2 = clamp(360 / n2, a1 + 42, 124);
    const B = rayPt(O, 180 - a1 / 2, R);
    const D = rayPt(O, 180 + a1 / 2, R);
    const C = rayPt(O, a2 / 2, R);
    const E = rayPt(O, -a2 / 2, R);
    const P = intersectLines(B, C, D, E) || pt(-2.4, 0);

    const sc = createScene([B, C, D, E, P], { circles: [{ c: O, r: R }], pad: 34 });
    const sP = sc.toSvg(P);
    const body =
      sc.circle(O, R, { stroke: PALETTE.line }) +
      sc.segment(P, C, { color: PALETTE.accent }) +
      sc.segment(P, E, { color: PALETTE.accent }) +
      sc.segment(B, D, { color: PALETTE.amber }) +
      sc.segment(C, E, { color: PALETTE.amber }) +
      svgText(sP.x + 36, sP.y, d.xLabel || 'x', { color: PALETTE.green, size: 11.5, weight: '700' }) +
      sc.segmentLabel(B, D, d.bdLabel || `L${n1}`, -1, 14, { color: PALETTE.amber }) +
      sc.segmentLabel(C, E, d.ceLabel || `L${n2}`, 1, 14, { color: PALETTE.amber }) +
      sc.point(P) +
      sc.point(B) +
      sc.point(C) +
      sc.point(D) +
      sc.point(E) +
      sc.vertexLabel(P, 'P', O, 14) +
      sc.vertexLabel(B, 'B', pt(B.x + 1, B.y - 1), 15) +
      sc.vertexLabel(C, 'C', O, 14) +
      sc.vertexLabel(D, 'D', pt(D.x + 1, D.y + 1), 15) +
      sc.vertexLabel(E, 'E', O, 14);

    return sc.svg(body, 'Secantes PBD y PCE con cuerdas de polígonos regulares');
  });

  // 24. Cuerdas paralelas de 60° (L6) y 120° (L3) en la circunferencia
  register('pdf3_poli_paralelas_circ', (d = {}) => {
    const O = pt(0, 0);
    const R = 1;
    const sameSide = d.sameSide !== false;
    const y1 = Math.sqrt(3) / 2;
    const y2 = sameSide ? 0.5 : -0.5;
    const P = pt(-0.5, y1);
    const Q = pt(0.5, y1);
    const Rpt = pt(-Math.sqrt(3) / 2, y2);
    const S = pt(Math.sqrt(3) / 2, y2);
    const M1 = pt(0, y1);
    const M2 = pt(0, y2);

    const sc = createScene([P, Q, Rpt, S, O], { circles: [{ c: O, r: R }], pad: 34 });
    let body =
      sc.circle(O, R, { stroke: PALETTE.line }) +
      sc.segment(P, Q, { color: PALETTE.accent }) +
      sc.segment(Rpt, S, { color: PALETTE.amber }) +
      sc.parallelMark(P, Q, 1) +
      sc.parallelMark(Rpt, S, 1) +
      sc.dashed(M1, M2, { color: PALETTE.green }) +
      sc.rightAngle(Q, M1, M2, 7) +
      sc.segmentLabel(M1, M2, d.xLabel || 'x', -1, 13, { color: PALETTE.green }) +
      sc.segmentLabel(P, Q, d.pqLabel || 'L₆', -1, 18, { color: PALETTE.accent }) +
      sc.segmentLabel(Rpt, S, d.rsLabel || 'L₃', 1, 15, { color: PALETTE.amber });
    if (d.rLabel) {
      body +=
        sc.segment(O, P, { color: PALETTE.line, width: 1.5 }) +
        sc.segmentLabel(O, P, d.rLabel, -1, 14, { color: PALETTE.line });
    }
    body +=
      sc.point(O) +
      sc.point(P) +
      sc.point(Q) +
      sc.point(Rpt) +
      sc.point(S) +
      sc.vertexLabel(O, 'O', pt(1, 0), 14) +
      sc.vertexLabel(P, 'P', O, 14) +
      sc.vertexLabel(Q, 'Q', O, 14) +
      sc.vertexLabel(Rpt, 'R', O, 14) +
      sc.vertexLabel(S, 'S', O, 14);

    return sc.svg(body, 'Cuerdas paralelas L6 y L3 en una circunferencia');
  });

  // ==========================================================================
  // PDF 3B: Cap. 3 (Áreas Triangulares/Cuadrangulares) y Cap. 4 (Circulares)
  // ==========================================================================

  // 25. Herón, inradio, triángulo rectángulo con tangencia y cuadrado con arcos
  register('pdf3_area_tri_heron', (d = {}) => {
    if (d.mode === 'rect_tangencia') {
      const m = Math.max(1, num(d.m, 4));
      const n = Math.max(1, num(d.n, 6));
      const r = Math.sqrt(m * n + Math.pow(m + n, 2) / 4) - (m + n) / 2;
      const B = pt(0, 0);
      const C = pt(n + r, 0);
      const A = pt(0, m + r);
      const I = pt(r, r);
      const D = footOfPerp(I, A, C);

      const sc = createScene([A, B, C], { pad: 36 });
      const body =
        sc.polygon([A, B, C], { fill: PALETTE.fill, stroke: PALETTE.line }) +
        sc.circle(I, r, { stroke: PALETTE.accent }) +
        sc.rightAngle(A, B, C, 9) +
        sc.segmentLabel(A, D, d.mLabel || `${m}`, -1, 15, { color: PALETTE.amber }) +
        sc.segmentLabel(D, C, d.nLabel || `${n}`, -1, 15, { color: PALETTE.green }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(B, 'B', D, 14) +
        sc.vertexLabel(C, 'C', A, 16) +
        sc.vertexLabel(D, 'D', B, 13);

      return sc.svg(body, 'Triángulo rectángulo ABC con circunferencia inscrita tangente en D');
    }

    if (d.mode === 'cuad_arcos') {
      const a = Math.max(2, num(d.a, 6));
      const A = pt(0, 0);
      const B = pt(0, a);
      const C = pt(a, a);
      const D = pt(a, 0);
      const P = pt(a / 2, (a * Math.sqrt(3)) / 2);

      const sc = createScene([A, B, C, D], { pad: 36 });
      const sA = sc.toSvg(A);
      const sB = sc.toSvg(B);
      const sC = sc.toSvg(C);
      const sD = sc.toSvg(D);
      const rp = sc.rToPx(a);
      const arc1 = `<path d="M ${f(sB.x)} ${f(sB.y)} A ${f(rp)} ${f(rp)} 0 0 1 ${f(sD.x)} ${f(sD.y)}" fill="none" stroke="${PALETTE.accent}" stroke-width="1.6"/>`;
      const arc2 = `<path d="M ${f(sA.x)} ${f(sA.y)} A ${f(rp)} ${f(rp)} 0 0 1 ${f(sC.x)} ${f(sC.y)}" fill="none" stroke="${PALETTE.amber}" stroke-width="1.6"/>`;

      const body =
        sc.polygon([A, P, D], { fill: PALETTE.fill, stroke: PALETTE.green }) +
        sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
        arc1 +
        arc2 +
        sc.segmentLabel(A, B, d.aLabel || `${a}`, 1, 15, { color: PALETTE.line }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.point(P) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(B, 'B', D, 14) +
        sc.vertexLabel(C, 'C', A, 16) +
        sc.vertexLabel(D, 'D', B, 14) +
        sc.vertexLabel(P, 'P', pt(P.x, P.y + 1), 15);

      return sc.svg(body, 'Cuadrado ABCD con arcos de radio a y triángulo sombreado APD');
    }

    // Modo 'heron'
    const a = Math.max(4, num(d.a, 14)); // BC
    const b = Math.max(4, num(d.b, 15)); // AC
    const c = Math.max(4, num(d.c, 13)); // AB
    const cosA = clamp((b * b + c * c - a * a) / (2 * b * c), -0.85, 0.85);
    const sinA = Math.sqrt(1 - cosA * cosA);
    const A = pt(0, 0);
    const C = pt(b, 0);
    const B = pt(c * cosA, c * sinA);
    const per = a + b + c;
    const I = pt((a * A.x + b * B.x + c * C.x) / per, (a * A.y + b * B.y + c * C.y) / per);
    const r = (b * B.y) / per;
    const T = footOfPerp(I, A, C);

    const sc = createScene([A, B, C], { pad: 36 });
    let body = sc.polygon([A, B, C], {
      fill: d.showIncircle ? 'none' : PALETTE.fill,
      stroke: PALETTE.line,
    });

    if (d.showIncircle) {
      body +=
        sc.circle(I, r, { stroke: PALETTE.accent }) +
        sc.segment(I, T, { color: PALETTE.green }) +
        sc.segmentLabel(I, T, d.rLabel || 'x', -1, 13, { color: PALETTE.green }) +
        sc.point(I) +
        sc.vertexLabel(I, 'I', T, 13);
    }

    body +=
      sc.segmentLabel(A, B, d.abLabel || `${c}`, -1, 16, { color: PALETTE.line }) +
      sc.segmentLabel(B, C, d.bcLabel || `${a}`, -1, 16, { color: PALETTE.line }) +
      sc.segmentLabel(A, C, d.acLabel || `${b}`, 1, 16, { color: PALETTE.amber }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(B, 'B', mid(A, C), 14) +
      sc.vertexLabel(C, 'C', A, 14);

    return sc.svg(body, 'Triángulo ABC con lados conocidos');
  });

  // 26. Trapecio notable y rombo (diagonales o inradio)
  register('pdf3_area_trap_rombo', (d = {}) => {
    if (d.mode === 'rombo') {
      if (d.subMode === 'inradio') {
        const r = Math.max(2, num(d.r, 4));
        const L = Math.max(2 * r + 1, num(d.L, 10));
        const ang = Math.asin(clamp((2 * r) / L, 0.28, 0.92));
        const A = pt(0, 0);
        const D = pt(L, 0);
        const Bv = pt(L * Math.cos(ang), 2 * r);
        const C = pt(L * Math.cos(ang) + L, 2 * r);
        const O = mid(A, C);
        const T = pt(O.x, 0);

        const sc = createScene([A, Bv, C, D], { pad: 36 });
        const sT = sc.toSvg(T);
        const rpx = sc.rToPx(r);
        let body =
          sc.polygon([A, Bv, C, D], { fill: PALETTE.fill, stroke: PALETTE.line }) +
          sc.circle(O, r, { stroke: PALETTE.accent }) +
          sc.segment(O, T, { color: PALETTE.green }) +
          sc.rightAngle(D, T, O, 8) +
          sc.tickMark(A, Bv, 1) +
          sc.tickMark(Bv, C, 1) +
          sc.tickMark(C, D, 1) +
          sc.tickMark(D, A, 1);
        if (d.lLabel) body += sc.segmentLabel(A, Bv, d.lLabel, -1, 15, { color: PALETTE.amber });
        body +=
          (rpx <= 26
            ? svgText(56, 22, `r = ${d.rLabel || r}`, { color: PALETTE.green, size: 11.5, weight: '700' })
            : sc.segmentLabel(O, T, d.rLabel || `${r}`, 1, 13, { color: PALETTE.green })) +
          sc.point(A) +
          sc.point(Bv) +
          sc.point(C) +
          sc.point(D) +
          sc.point(O) +
          sc.vertexLabel(A, 'A', C, 14) +
          sc.vertexLabel(Bv, 'B', D, 14) +
          sc.vertexLabel(C, 'C', A, 16) +
          sc.vertexLabel(D, 'D', Bv, 14);

        return sc.svg(body, 'Rombo ABCD con circunferencia inscrita');
      }

      const d1 = Math.max(4, num(d.d1, 10));
      const d2 = Math.max(4, num(d.d2, 14));
      const A = pt(-d2 / 2, 0);
      const C = pt(d2 / 2, 0);
      const Bv = pt(0, d1 / 2);
      const D = pt(0, -d1 / 2);
      const O = pt(0, 0);

      const sc = createScene([A, Bv, C, D], { pad: 36 });
      let body =
        sc.polygon([A, Bv, C, D], { fill: PALETTE.fill, stroke: PALETTE.line }) +
        sc.dashed(A, C, { color: PALETTE.amber }) +
        sc.dashed(Bv, D, { color: PALETTE.accent }) +
        sc.rightAngle(Bv, O, C, 8) +
        sc.tickMark(A, Bv, 1) +
        sc.tickMark(Bv, C, 1) +
        sc.tickMark(C, D, 1) +
        sc.tickMark(D, A, 1);
      if (d.lLabel) body += sc.segmentLabel(A, Bv, d.lLabel, -1, 15, { color: PALETTE.line });
      if (d.d2Label) body += sc.segmentLabel(A, C, d.d2Label, 1, 15, { color: PALETTE.amber });
      if (d.d1Label) body += svgText(60, 38, `d₁ = ${d.d1Label}`, { color: PALETTE.accent, size: 11.5, weight: '700' });
      if (d.perimLabel) body += svgText(60, 22, d.perimLabel, { color: PALETTE.amber, size: 11.5, weight: '700' });
      body +=
        sc.point(A) +
        sc.point(Bv) +
        sc.point(C) +
        sc.point(D) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(Bv, 'B', D, 14) +
        sc.vertexLabel(C, 'C', A, 16) +
        sc.vertexLabel(D, 'D', Bv, 14);

      return sc.svg(body, 'Rombo ABCD con diagonales perpendiculares');
    }

    // Modo 'trapecio'
    const B = Math.max(6, num(d.B, 14));
    const b = clamp(num(d.b, 6), 2, B - 2);
    const L = Math.max(3, num(d.L, 6));
    const angA = clamp(num(d.angA, 60), 30, 80);
    const A = pt(0, 0);
    const D = pt(B, 0);
    const Bv = rayPt(A, angA, L);
    const C = pt(Bv.x + b, Bv.y);

    const sc = createScene([A, Bv, C, D], { pad: 36 });
    const body =
      sc.polygon([A, Bv, C, D], { fill: PALETTE.fill, stroke: PALETTE.line }) +
      sc.parallelMark(Bv, C, 1) +
      sc.parallelMark(A, D, 1) +
      sc.angleArc(D, A, Bv, `${angA}°`, { radiusPx: 20, labelOffsetPx: 13, color: PALETTE.amber }) +
      sc.segmentLabel(Bv, C, d.bLabel || `${b}`, -1, 15, { color: PALETTE.line }) +
      sc.segmentLabel(A, D, d.BLabel || `${B}`, 1, 15, { color: PALETTE.line }) +
      sc.segmentLabel(A, Bv, d.lLabel || `${L}`, -1, 15, { color: PALETTE.accent }) +
      sc.point(A) +
      sc.point(Bv) +
      sc.point(C) +
      sc.point(D) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(Bv, 'B', D, 14) +
      sc.vertexLabel(C, 'C', A, 16) +
      sc.vertexLabel(D, 'D', Bv, 14);

    return sc.svg(body, 'Trapecio ABCD sombreado con ángulo notable en A');
  });

  // 27. Áreas en cuadrado (equilátero interior, octógono estrellado, trapecio rectángulo)
  register('pdf3_area_cuad_somb', (d = {}) => {
    if (d.mode === 'octogono_pucp') {
      const O = pt(0, 0);
      const R = 1;
      const P1 = rayPt(O, 135, R);
      const P2 = rayPt(O, 45, R);
      const P3 = rayPt(O, -45, R);
      const P4 = rayPt(O, -135, R);
      const rTip = (1 + Math.sqrt(3)) / Math.SQRT2;
      const Qt = rayPt(O, 90, rTip);
      const Qr = rayPt(O, 0, rTip);
      const Qb = rayPt(O, -90, rTip);
      const Ql = rayPt(O, 180, rTip);
      const poly = [Qt, P2, Qr, P3, Qb, P4, Ql, P1];

      const sc = createScene(poly, { circles: [{ c: O, r: R }], pad: 34 });
      const body =
        sc.polygon(poly, { fill: PALETTE.fill, stroke: PALETTE.line }) +
        sc.polygon([P1, P2, P3, P4], { fill: 'none', stroke: PALETTE.accent }) +
        sc.circle(O, R, { stroke: PALETTE.aux, dashed: true, width: 1.4 }) +
        sc.segment(O, P2, { color: PALETTE.amber }) +
        sc.segmentLabel(O, lerp(O, P2, 0.8), d.rLabel || 'R', -1, 10, { color: PALETTE.amber }) +
        sc.point(O) +
        sc.vertexLabel(O, 'O', P2, 13);

      return sc.svg(body, 'Cuadrado inscrito con cuatro triángulos equiláteros exteriores');
    }

    if (d.mode === 'trap_rect_tri') {
      const p = Math.max(2, num(d.p, 4));
      const q = Math.max(2, num(d.q, 6));
      const b = Math.max(3, num(d.b, 6));
      const B = Math.max(b + 2, num(d.B, 10));
      const A = pt(0, 0);
      const Bv = pt(0, p + q);
      const C = pt(b, p + q);
      const D = pt(B, 0);
      const P = pt(0, q);

      const sc = createScene([A, Bv, C, D], { pad: 36 });
      const body =
        sc.polygon([P, C, D], { fill: PALETTE.fill, stroke: PALETTE.green }) +
        sc.polygon([A, Bv, C, D], { fill: 'none', stroke: PALETTE.line }) +
        sc.rightAngle(D, A, Bv, 8) +
        sc.rightAngle(A, Bv, C, 8) +
        sc.segmentLabel(Bv, C, d.bLabel || `${b}`, -1, 15, { color: PALETTE.line }) +
        sc.segmentLabel(A, D, d.BLabel || `${B}`, 1, 15, { color: PALETTE.line }) +
        sc.segmentLabel(Bv, P, d.pLabel || `${p}`, 1, 24, { color: PALETTE.amber }) +
        sc.segmentLabel(P, A, d.qLabel || `${q}`, 1, 26, { color: PALETTE.accent }) +
        sc.point(A) +
        sc.point(Bv) +
        sc.point(C) +
        sc.point(D) +
        sc.point(P) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(Bv, 'B', D, 14) +
        sc.vertexLabel(C, 'C', A, 16) +
        sc.vertexLabel(D, 'D', Bv, 14) +
        sc.vertexLabel(P, 'P', pt(P.x + 1, P.y), 11);

      return sc.svg(body, 'Trapecio rectángulo ABCD con triángulo sombreado PCD');
    }

    // Modo 'cuad_eq'
    const a = 10;
    const B = pt(0, 0);
    const C = pt(a, 0);
    const D = pt(a, a);
    const A = pt(0, a);
    const E = pt(a - (a * Math.sqrt(3)) / 2, a / 2);
    const centBCE = pt((B.x + C.x + E.x) / 3, (B.y + C.y + E.y) / 3);

    const sc = createScene([A, B, C, D], { pad: 36 });
    const body =
      sc.polygon([A, B, E, D], { fill: PALETTE.fill, stroke: 'none' }) +
      sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
      sc.polygon([C, D, E], { fill: 'none', stroke: PALETTE.accent }) +
      sc.segment(B, E, { color: PALETTE.amber }) +
      sc.tickMark(C, D, 1) +
      sc.tickMark(D, E, 1) +
      sc.tickMark(C, E, 1) +
      sc.vertexLabel(centBCE, d.sLabel || 'S', null, 0, { color: PALETTE.green, size: 12.5 }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(D) +
      sc.point(E) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(B, 'B', D, 14) +
      sc.vertexLabel(C, 'C', A, 16) +
      sc.vertexLabel(D, 'D', B, 14) +
      sc.vertexLabel(E, 'E', C, 13);

    return sc.svg(body, 'Cuadrado ABCD con triángulo equilátero interior CDE y región sombreada ABED');
  });

  // 28. Relación de áreas: baricentro, paralela y romboide con punto medio
  register('pdf3_rel_baricentro', (d = {}) => {
    if (d.mode === 'paralela') {
      const p = Math.max(1, num(d.p, 4));
      const q = Math.max(1, num(d.q, 5));
      const t = Math.sqrt(p / (p + q));
      const A = pt(0, 0);
      const C = pt(10, 0);
      const B = pt(4, 7.5);
      const M = lerp(B, A, t);
      const N = lerp(B, C, t);
      const centTop = pt((B.x + M.x + N.x) / 3, (B.y + M.y + N.y) / 3);
      const centBot = pt((A.x + M.x + N.x + C.x) / 4, (A.y + M.y + N.y + C.y) / 4);

      const sc = createScene([A, B, C], { pad: 36 });
      const sB = sc.toSvg(B), sM = sc.toSvg(M), sN = sc.toSvg(N);
      const topTooSmall = p / (p + q) < 0.14;
      const body =
        sc.polygon([M, B, N], { fill: PALETTE.fill, stroke: PALETTE.accent }) +
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.parallelMark(M, N, 1) +
        sc.parallelMark(A, C, 1) +
        sc.segmentLabel(M, N, d.mnLabel || 'x', 1, 13, { color: PALETTE.green }) +
        sc.segmentLabel(A, C, d.acLabel || 'AC', 1, 15, { color: PALETTE.line }) +
        (topTooSmall
          ? `<line x1="${f((sB.x + sM.x) / 2)}" y1="${f((sB.y + sM.y) / 2)}" x2="${f(sB.x - 24)}" y2="${f(sB.y + 2)}" stroke="${PALETTE.amber}" stroke-width="1" stroke-dasharray="2 2"/>` +
            svgText(sB.x - 36, sB.y + 2, d.topLabel || `${p}S`, { color: PALETTE.amber, size: 11.5, weight: '700' })
          : sc.vertexLabel(centTop, d.topLabel || `${p}S`, null, 0, { color: PALETTE.amber, size: 11.5 })) +
        sc.vertexLabel(centBot, d.botLabel || `${q}S`, null, 0, { color: PALETTE.accent, size: 11.5 }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(M) +
        sc.point(N) +
        sc.vertexLabel(A, 'A', B, 14) +
        sc.vertexLabel(B, 'B', mid(A, C), 14) +
        sc.vertexLabel(C, 'C', B, 14) +
        sc.vertexLabel(M, 'M', N, 16) +
        sc.vertexLabel(N, 'N', A, 14);

      return sc.svg(body, 'Triángulo ABC con paralela MN y relación de áreas');
    }

    if (d.mode === 'romboide_pm') {
      const A = pt(0, 0);
      const D = pt(10, 0);
      const B = pt(2.6, 5.4);
      const C = pt(12.6, 5.4);
      const M = mid(C, D);
      const P = intersectLines(A, M, B, D);
      const centPMD = pt((P.x + M.x + D.x) / 3, (P.y + M.y + D.y) / 3);

      const sc = createScene([A, B, C, D], { pad: 36 });
      const sCent = sc.toSvg(centPMD);
      let body =
        sc.polygon([P, M, D], { fill: PALETTE.fill, stroke: PALETTE.green }) +
        sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
        sc.segment(B, D, { color: PALETTE.amber }) +
        sc.segment(A, M, { color: PALETTE.accent }) +
        sc.tickMark(C, M, 1) +
        sc.tickMark(M, D, 1);
      if (d.sLabel) {
        body += svgText(sCent.x, sCent.y, d.sLabel, { color: PALETTE.green, size: 10, weight: '700' });
      }
      body +=
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.point(D) +
        sc.point(M) +
        sc.point(P) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(B, 'B', D, 14) +
        sc.vertexLabel(C, 'C', A, 16) +
        sc.vertexLabel(D, 'D', B, 14) +
        sc.vertexLabel(M, 'M', A, 14) +
        sc.vertexLabel(P, 'P', pt(P.x + 1, P.y + 0.8), 16);

      return sc.svg(body, 'Romboide ABCD con punto medio M y triángulo sombreado PMD');
    }

    // Modo 'baricentro'
    const A = pt(0, 0);
    const C = pt(10, 0);
    const B = pt(3.5, 7.2);
    const M = mid(B, C);
    const N = mid(A, C);
    const P = mid(A, B);
    const G = pt((A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3);
    const shaded = (d.subMode === 'agm' || d.subMode === 'bgm') ? [B, G, M] : [A, B, G];

    const sc = createScene([A, B, C], { pad: 36 });
    const sG = sc.toSvg(G);
    const body =
      sc.polygon(shaded, { fill: PALETTE.fill, stroke: 'none' }) +
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
      sc.segment(A, M, { color: PALETTE.accent }) +
      sc.segment(B, N, { color: PALETTE.accent }) +
      sc.segment(C, P, { color: PALETTE.accent }) +
      sc.tickMark(A, P, 1) +
      sc.tickMark(P, B, 1) +
      sc.tickMark(B, M, 2) +
      sc.tickMark(M, C, 2) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(M) +
      sc.point(G) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(B, 'B', N, 14) +
      sc.vertexLabel(C, 'C', A, 16) +
      sc.vertexLabel(M, 'M', A, 14) +
      svgText(sG.x + 8, sG.y - 18, 'G', { color: PALETTE.text, size: 12, weight: '700' });

    return sc.svg(body, 'Triángulo ABC con medianas concurriendo en el baricentro G');
  });

  // 29. Área circular dentro de triángulo equilátero (3 arcos o 1 sector)
  register('pdf3_area_circ_tri', (d = {}) => {
    const r = 5;
    const A = pt(0, 0);
    const C = pt(2 * r, 0);
    const B = pt(r, r * Math.sqrt(3));
    const Mab = mid(A, B);
    const Mbc = mid(B, C);
    const Mca = mid(C, A);

    const sc = createScene([A, B, C], { pad: 36 });
    const sA = sc.toSvg(A);
    const sC = sc.toSvg(C);
    const sMab = sc.toSvg(Mab);
    const sMbc = sc.toSvg(Mbc);
    const sMca = sc.toSvg(Mca);
    const rp = sc.rToPx(r);

    if (d.mode === 'un_sector') {
      const remPath =
        `<path d="M ${f(sA.x)} ${f(sA.y)} L ${f(sMab.x)} ${f(sMab.y)} ` +
        `A ${f(rp)} ${f(rp)} 0 0 0 ${f(sMbc.x)} ${f(sMbc.y)} L ${f(sC.x)} ${f(sC.y)} Z" ` +
        `fill="${PALETTE.fill}" stroke="${PALETTE.accent}" stroke-width="1.6" stroke-linejoin="round"/>`;

      const body =
        remPath +
        sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
        sc.segmentLabel(B, Mab, d.rLabel || 'r', -1, 15, { color: PALETTE.amber }) +
        sc.segmentLabel(A, C, d.sideLabel || '2r', 1, 15, { color: PALETTE.line }) +
        sc.point(A) +
        sc.point(B) +
        sc.point(C) +
        sc.vertexLabel(A, 'A', C, 14) +
        sc.vertexLabel(B, 'B', Mca, 14) +
        sc.vertexLabel(C, 'C', A, 14);

      return sc.svg(body, 'Triángulo equilátero ABC con un sector circular interior en B');
    }

    // Modo 'tres_arcos'
    const lensPath =
      `<path d="M ${f(sMca.x)} ${f(sMca.y)} ` +
      `A ${f(rp)} ${f(rp)} 0 0 0 ${f(sMab.x)} ${f(sMab.y)} ` +
      `A ${f(rp)} ${f(rp)} 0 0 0 ${f(sMbc.x)} ${f(sMbc.y)} ` +
      `A ${f(rp)} ${f(rp)} 0 0 0 ${f(sMca.x)} ${f(sMca.y)} Z" ` +
      `fill="${PALETTE.fill}" stroke="${PALETTE.accent}" stroke-width="1.6" stroke-linejoin="round"/>`;

    const body =
      lensPath +
      sc.polygon([A, B, C], { fill: 'none', stroke: PALETTE.line }) +
      sc.segmentLabel(A, C, d.sideLabel || '2r', 1, 15, { color: PALETTE.amber }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(B, 'B', Mca, 14) +
      sc.vertexLabel(C, 'C', A, 14);

    return sc.svg(body, 'Triángulo equilátero ABC con región central limitada por tres arcos');
  });

  // 30. Rombo 60°-120° con 4 sectores circulares tangentes
  register('pdf3_area_rombo_sectores', (d = {}) => {
    const R = 5;
    const A = pt(0, 0);
    const D = pt(2 * R, 0);
    const B = rayPt(A, 60, 2 * R);
    const C = add(B, pt(2 * R, 0));
    const M1 = mid(A, B);
    const M2 = mid(B, C);
    const M3 = mid(C, D);
    const M4 = mid(D, A);

    const sc = createScene([A, B, C, D], { pad: 36 });
    const s1 = sc.toSvg(M1);
    const s2 = sc.toSvg(M2);
    const s3 = sc.toSvg(M3);
    const s4 = sc.toSvg(M4);
    const rp = sc.rToPx(R);

    const centerPath =
      `<path d="M ${f(s4.x)} ${f(s4.y)} ` +
      `A ${f(rp)} ${f(rp)} 0 0 0 ${f(s1.x)} ${f(s1.y)} ` +
      `A ${f(rp)} ${f(rp)} 0 0 0 ${f(s2.x)} ${f(s2.y)} ` +
      `A ${f(rp)} ${f(rp)} 0 0 0 ${f(s3.x)} ${f(s3.y)} ` +
      `A ${f(rp)} ${f(rp)} 0 0 0 ${f(s4.x)} ${f(s4.y)} Z" ` +
      `fill="${PALETTE.fill}" stroke="${PALETTE.accent}" stroke-width="1.6" stroke-linejoin="round"/>`;

    const body =
      centerPath +
      sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line }) +
      sc.angleArc(D, A, B, '60°', { radiusPx: 18, labelOffsetPx: 12, color: PALETTE.amber }) +
      sc.segmentLabel(A, M4, d.rLabel || 'R', 1, 15, { color: PALETTE.green }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(C) +
      sc.point(D) +
      sc.vertexLabel(A, 'A', C, 14) +
      sc.vertexLabel(B, 'B', D, 14) +
      sc.vertexLabel(C, 'C', A, 16) +
      sc.vertexLabel(D, 'D', B, 14);

    return sc.svg(body, 'Rombo de 60° con cuatro sectores circulares interiores');
  });

  // ============================================================================
  // PDF #4 — Geometría del Espacio (Proyección ortográfica 3D real)
  // ============================================================================

  // 1. Cubo / Hexaedro regular con secciones y diagonales
  register('pdf4_esp_cubo_secciones', (d = {}) => {
    const cam = { yawDeg: 25, pitchDeg: 21 };
    const mode = d.mode || 'triangulo_beg';
    // Tapa superior ABCD (z=1), base inferior EFGH (z=0), H=(0,1,0) atrás-izq-abajo
    const A3 = p3(0, 0, 1);
    const B3 = p3(1, 0, 1);
    const C3 = p3(1, 1, 1);
    const D3 = p3(0, 1, 1);
    const E3 = p3(0, 0, 0);
    const F3 = p3(1, 0, 0);
    const G3 = p3(1, 1, 0);
    const H3 = p3(0, 1, 0);
    const center3 = p3(0.5, 0.5, 0.5);

    const A = project3D(A3, cam);
    const B = project3D(B3, cam);
    const C = project3D(C3, cam);
    const D = project3D(D3, cam);
    const E = project3D(E3, cam);
    const F = project3D(F3, cam);
    const G = project3D(G3, cam);
    const H = project3D(H3, cam);
    const CTR = project3D(center3, cam);

    const extraPts = [];
    let body = '';

    // Aristas ocultas (3 concurrentes en H)
    body += scPlaceholder();
    function scPlaceholder() { return ''; }

    const allPts = [A, B, C, D, E, F, G, H, ...extraPts];
    const sc = createScene(allPts, { pad: 34 });

    const hiddenEdges = [
      [E, H],
      [H, G],
      [H, D],
    ];
    const visibleEdges = [
      [A, B], [B, C], [C, D], [D, A],
      [E, F], [F, G],
      [A, E], [B, F], [C, G],
    ];

    body = '';
    for (const [p1, p2] of hiddenEdges) {
      body += sc.dashed(p1, p2, { color: PALETTE.aux, width: 1.4 });
    }
    for (const [p1, p2] of visibleEdges) {
      body += sc.segment(p1, p2, { color: PALETTE.line, width: 1.9 });
    }

    const cubeLabels =
      sc.vertexLabel(A, 'A', CTR, 14) +
      sc.vertexLabel(B, 'B', F, 15) +
      sc.vertexLabel(C, 'C', CTR, 14) +
      sc.vertexLabel(D, 'D', CTR, 14) +
      sc.vertexLabel(E, 'E', CTR, 14) +
      sc.vertexLabel(F, 'F', CTR, 14) +
      sc.vertexLabel(G, 'G', CTR, 14) +
      sc.vertexLabel(H, 'H', C, 16);

    if (mode === 'triangulo_beg') {
      body += sc.polygon([B, E, G], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 2.1 });
      if (d.aLabel) body += sc.segmentLabel(E, F, d.aLabel, 1, 16, { color: PALETTE.amber });
      body += sc.point(B) + sc.point(E) + sc.point(G) + cubeLabels;
      return sc.svg(body, 'Hexaedro regular con triángulo BEG sombreado');
    }

    if (mode === 'centro_cara') {
      const O3 = mid3(C3, H3);
      const O = project3D(O3, cam);
      body +=
        sc.dashed(C, H, { color: PALETTE.aux, width: 1.1 }) +
        sc.dashed(D, G, { color: PALETTE.aux, width: 1.1 }) +
        sc.segment(A, O, { color: PALETTE.accent, width: 2.3 }) +
        sc.segmentLabel(A, O, d.dLabel || 'x', -1, 24, { color: PALETTE.accent }) +
        sc.point(A) + sc.point(O, { color: PALETTE.amber }) +
        cubeLabels +
        sc.vertexLabel(O, 'O', E, 20, { color: PALETTE.amber });
      return sc.svg(body, 'Hexaedro regular con segmento AO al centro de la cara CDHG');
    }

    if (mode === 'centros_top') {
      const T3 = p3(0.5, 0.5, 1); // cara superior ABCD
      const O3 = p3(0.5, 0, 0.5); // cara frontal ABFE
      const P3 = p3(1, 0.5, 0.5); // cara derecha BCGF
      const T = project3D(T3, cam);
      const O = project3D(O3, cam);
      const P = project3D(P3, cam);
      const triC = project3D(scale3(add3(add3(T3, O3), P3), 1 / 3), cam);
      body +=
        sc.polygon([T, O, P], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 2.1 }) +
        sc.point(T, { color: PALETTE.accent }) +
        sc.point(O, { color: PALETTE.accent }) +
        sc.point(P, { color: PALETTE.accent }) +
        sc.vertexLabel(T, 'T', triC, 15, { color: PALETTE.accent }) +
        sc.vertexLabel(O, 'O', T, 15, { color: PALETTE.accent }) +
        sc.vertexLabel(P, 'P', O, 15, { color: PALETTE.accent }) +
        cubeLabels;
      if (d.sLabel) {
        const sPos = sc.toSvg(P);
        body += svgText(sPos.x + 36, sPos.y + 18, d.sLabel, { color: PALETTE.amber, size: 11, weight: '700' });
      }
      return sc.svg(body, 'Hexaedro regular con triángulo TOP de centros de tres caras');
    }

    // mode === 'diagonal'
    body +=
      sc.dashed(A, G, { color: PALETTE.accent, width: 2.2 }) +
      sc.segmentLabel(A, G, d.dLabel || 'D', 1, 14, { color: PALETTE.accent }) +
      sc.point(A) + sc.point(G) +
      cubeLabels;
    if (d.aLabel) {
      body += sc.segmentLabel(C, G, d.aLabel, -1, 15, { color: PALETTE.amber });
    }
    return sc.svg(body, 'Hexaedro regular con diagonal espacial');
  });

  // 2. Tetraedro regular exacto en 3D
  register('pdf4_esp_tetraedro', (d = {}) => {
    const cam = { yawDeg: 22, pitchDeg: 20 };
    const mode = d.mode || 'basico';
    const A3 = p3(-0.5, -Math.sqrt(3) / 6, 0);
    const B3 = p3(0.5, -Math.sqrt(3) / 6, 0);
    const C3 = p3(0, Math.sqrt(3) / 3, 0);
    const P3 = p3(0, 0, Math.sqrt(2 / 3));
    const G3 = p3(0, 0, 0);

    const A = project3D(A3, cam);
    const B = project3D(B3, cam);
    const C = project3D(C3, cam);
    const P = project3D(P3, cam);
    const G = project3D(G3, cam);
    const CTR = project3D(p3(0, 0, 0.25), cam);

    const sc = createScene([A, B, C, P], { pad: 34 });
    let body =
      sc.dashed(A, C, { color: PALETTE.aux, width: 1.5 }) +
      sc.segment(A, B, { color: PALETTE.line, width: 2 }) +
      sc.segment(B, C, { color: PALETTE.line, width: 2 }) +
      sc.segment(P, A, { color: PALETTE.line, width: 2 }) +
      sc.segment(P, B, { color: PALETTE.line, width: 2 }) +
      sc.segment(P, C, { color: PALETTE.line, width: 2 });

    if (mode === 'pq') {
      const Pmid3 = mid3(P3, A3);
      const Qmid3 = mid3(B3, C3);
      const Pmid = project3D(Pmid3, cam);
      const Qmid = project3D(Qmid3, cam);
      body +=
        sc.tickMark(P, Pmid, 1, { color: PALETTE.green }) +
        sc.tickMark(Pmid, A, 1, { color: PALETTE.green }) +
        sc.tickMark(B, Qmid, 2, { color: PALETTE.green }) +
        sc.tickMark(Qmid, C, 2, { color: PALETTE.green }) +
        sc.segment(Pmid, Qmid, { color: PALETTE.accent, width: 2.3 }) +
        sc.segmentLabel(Pmid, Qmid, d.dLabel || 'd', -1, 15, { color: PALETTE.accent }) +
        sc.point(Pmid, { color: PALETTE.amber }) +
        sc.point(Qmid, { color: PALETTE.amber }) +
        sc.vertexLabel(P, 'D', CTR, 13) +
        sc.vertexLabel(A, 'A', CTR, 13) +
        sc.vertexLabel(B, 'B', CTR, 13) +
        sc.vertexLabel(C, 'C', CTR, 13) +
        sc.vertexLabel(Pmid, 'P', B, 13, { color: PALETTE.amber }) +
        sc.vertexLabel(Qmid, 'Q', A, 13, { color: PALETTE.amber });
      return sc.svg(body, 'Tetraedro regular con segmento PQ entre aristas opuestas');
    }

    if (mode === 'altura_pm') {
      const M3 = mid3(P3, G3);
      const M = project3D(M3, cam);
      body +=
        sc.dashed(P, G, { color: PALETTE.aux, width: 1.6 }) +
        sc.rightAngle(B, G, P, 9, { color: PALETTE.green }) +
        sc.tickMark(P, M, 1, { color: PALETTE.green }) +
        sc.tickMark(M, G, 1, { color: PALETTE.green }) +
        sc.segment(A, M, { color: PALETTE.accent, width: 2.3 }) +
        sc.segmentLabel(A, M, d.xLabel || 'x', 1, 12, { color: PALETTE.accent }) +
        sc.point(G, { color: PALETTE.aux, r: 2.6 }) +
        sc.point(M, { color: PALETTE.amber }) +
        sc.vertexLabel(P, 'P', CTR, 13) +
        sc.vertexLabel(A, 'A', CTR, 13) +
        sc.vertexLabel(B, 'B', CTR, 13) +
        sc.vertexLabel(C, 'C', CTR, 13) +
        sc.vertexLabel(G, 'G', A, 15, { color: PALETTE.aux }) +
        sc.vertexLabel(M, 'M', A, 13, { color: PALETTE.amber });
      if (d.aLabel) {
        body += sc.segmentLabel(P, B, d.aLabel, -1, 13, { color: PALETTE.amber });
      }
      return sc.svg(body, 'Tetraedro regular con altura PG y punto medio M');
    }

    // mode === 'basico'
    if (d.aLabel) {
      body += sc.segmentLabel(A, B, d.aLabel, -1, 14, { color: PALETTE.amber });
    }
    body +=
      sc.vertexLabel(P, 'P', CTR, 13) +
      sc.vertexLabel(A, 'A', CTR, 13) +
      sc.vertexLabel(B, 'B', CTR, 13) +
      sc.vertexLabel(C, 'C', CTR, 13);
    return sc.svg(body, 'Tetraedro regular');
  });

  // 3. Octaedro regular y conjugado en cubo
  register('pdf4_esp_octaedro', (d = {}) => {
    const cam = { yawDeg: 26, pitchDeg: 20 };
    const mode = d.mode || 'diag';
    const A3 = p3(-1, 0, 0);
    const B3 = p3(0, -1, 0);
    const C3 = p3(1, 0, 0);
    const D3 = p3(0, 1, 0);
    const M3 = p3(0, 0, 1);
    const N3 = p3(0, 0, -1);
    const O3 = p3(0, 0, 0);

    const A = project3D(A3, cam);
    const B = project3D(B3, cam);
    const C = project3D(C3, cam);
    const D = project3D(D3, cam);
    const M = project3D(M3, cam);
    const N = project3D(N3, cam);
    const O = project3D(O3, cam);

    if (mode === 'conjugado') {
      // Cubo exterior [-1, 1]^3 con vértice trasero (-1, 1, -1)
      const cA3 = p3(-1, -1, 1), cB3 = p3(1, -1, 1), cC3 = p3(1, 1, 1), cD3 = p3(-1, 1, 1);
      const cE3 = p3(-1, -1, -1), cF3 = p3(1, -1, -1), cG3 = p3(1, 1, -1), cH3 = p3(-1, 1, -1);
      const cA = project3D(cA3, cam), cB = project3D(cB3, cam), cC = project3D(cC3, cam), cD = project3D(cD3, cam);
      const cE = project3D(cE3, cam), cF = project3D(cF3, cam), cG = project3D(cG3, cam), cH = project3D(cH3, cam);
      const sc = createScene([cA, cB, cC, cD, cE, cF, cG, cH], { pad: 32 });
      let body = '';
      for (const [p1, p2] of [[cE, cH], [cH, cG], [cH, cD]]) {
        body += sc.dashed(p1, p2, { color: PALETTE.aux, width: 1.2 });
      }
      for (const [p1, p2] of [[cA, cB], [cB, cC], [cC, cD], [cD, cA], [cE, cF], [cF, cG], [cA, cE], [cB, cF], [cC, cG]]) {
        body += sc.segment(p1, p2, { color: PALETTE.aux, width: 1.4, opacity: 0.7 });
      }
      // Octaedro conjugado sombreado (caras frontales)
      body +=
        sc.polygon([M, A, B], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 1.8 }) +
        sc.polygon([M, B, C], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 1.8 }) +
        sc.polygon([N, A, B], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 1.8 }) +
        sc.polygon([N, B, C], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 1.8 }) +
        sc.dashed(D, A, { color: PALETTE.accent, width: 1.2 }) +
        sc.dashed(D, C, { color: PALETTE.accent, width: 1.2 }) +
        sc.dashed(D, M, { color: PALETTE.accent, width: 1.2 }) +
        sc.dashed(D, N, { color: PALETTE.accent, width: 1.2 });
      if (d.aLabel) {
        body += sc.segmentLabel(cE, cF, d.aLabel, -1, 14, { color: PALETTE.amber });
      }
      return sc.svg(body, 'Octaedro regular conjugado inscrito en un cubo');
    }

    const sc = createScene([A, B, C, D, M, N], { pad: 34 });
    let body = '';
    for (const [p1, p2] of [[D, A], [D, C], [D, M], [D, N]]) {
      body += sc.dashed(p1, p2, { color: PALETTE.aux, width: 1.4 });
    }
    for (const [p1, p2] of [[A, B], [B, C], [M, A], [M, B], [M, C], [N, A], [N, B], [N, C]]) {
      body += sc.segment(p1, p2, { color: PALETTE.line, width: 1.9 });
    }

    if (mode === 'centro_cara') {
      const K3 = scale3(add3(add3(M3, B3), C3), 1 / 3);
      const K = project3D(K3, cam);
      body +=
        sc.dashed(O, K, { color: PALETTE.accent, width: 2.2 }) +
        sc.rightAngle(M, K, O, 8, { color: PALETTE.green }) +
        sc.segmentLabel(O, K, d.dLabel || 'd', 1, 14, { color: PALETTE.accent }) +
        sc.point(O, { color: PALETTE.aux, r: 2.8 }) +
        sc.point(K, { color: PALETTE.amber }) +
        sc.vertexLabel(M, 'M', O, 13) +
        sc.vertexLabel(N, 'N', O, 13) +
        sc.vertexLabel(A, 'A', O, 13) +
        sc.vertexLabel(B, 'B', M, 15) +
        sc.vertexLabel(C, 'C', O, 13) +
        sc.vertexLabel(O, 'O', K, 13, { color: PALETTE.aux }) +
        sc.vertexLabel(K, 'K', pt(K.x, K.y - 1), 17, { color: PALETTE.amber });
      if (d.aLabel) {
        body += sc.segmentLabel(N, C, d.aLabel, 1, 15, { color: PALETTE.amber });
      }
      return sc.svg(body, 'Octaedro regular con distancia del centro O al baricentro K de una cara');
    }

    // mode === 'diag'
    body += sc.dashed(M, N, { color: PALETTE.accent, width: 2.1 });
    if (d.dLabel) {
      body += sc.segmentLabel(M, N, d.dLabel, -1, 13, { color: PALETTE.accent });
    }
    body +=
      sc.point(M) + sc.point(N) +
      sc.vertexLabel(M, 'M', O, 13) +
      sc.vertexLabel(N, 'N', O, 13) +
      sc.vertexLabel(A, 'A', O, 13) +
      sc.vertexLabel(B, 'B', M, 15) +
      sc.vertexLabel(C, 'C', O, 13) +
      sc.vertexLabel(D, 'D', O, 13);
    if (d.aLabel) {
      body += sc.segmentLabel(N, C, d.aLabel, 1, 15, { color: PALETTE.amber });
    }
    return sc.svg(body, 'Octaedro regular con diagonal MN');
  });

  // 4. Prisma triangular recto exacto en 3D
  register('pdf4_esp_prisma_tri', (d = {}) => {
    const cam = { yawDeg: 24, pitchDeg: 20 };
    const mode = d.mode || 'regular';

    if (mode === 'punto_m') {
      // Cara trasera EBCF cuadrada de lado L=1; B=(0,1,0), C=(1,1,0), E=(0,1,1), F=(1,1,1)
      // A en semicircunferencia de diámetro BC (ángulo BAC = 90° real en 3D)
      const B3 = p3(0, 1, 0);
      const C3 = p3(1, 1, 0);
      const A3 = p3(0.36, 0.52, 0); // (0.36)(0.64) = 0.2304 = (0.48)^2 -> recto en A!
      const E3 = p3(0, 1, 1);
      const F3 = p3(1, 1, 1);
      const D3 = p3(0.36, 0.52, 1);
      const M3 = mid3(E3, F3);

      const A = project3D(A3, cam);
      const B = project3D(B3, cam);
      const C = project3D(C3, cam);
      const D = project3D(D3, cam);
      const E = project3D(E3, cam);
      const F = project3D(F3, cam);
      const M = project3D(M3, cam);
      const CTR = project3D(p3(0.45, 0.85, 0.5), cam);

      const sc = createScene([A, B, C, D, E, F], { pad: 34 });
      let body =
        sc.dashed(B, C, { color: PALETTE.aux, width: 1.5 }) +
        sc.segment(A, B, { color: PALETTE.line, width: 2 }) +
        sc.segment(A, C, { color: PALETTE.line, width: 2 }) +
        sc.segment(D, E, { color: PALETTE.line, width: 2 }) +
        sc.segment(E, F, { color: PALETTE.line, width: 2 }) +
        sc.segment(F, D, { color: PALETTE.line, width: 2 }) +
        sc.segment(A, D, { color: PALETTE.line, width: 2 }) +
        sc.segment(B, E, { color: PALETTE.line, width: 2 }) +
        sc.segment(C, F, { color: PALETTE.line, width: 2 }) +
        sc.rightAngle(B, A, C, 9, { color: PALETTE.green }) +
        sc.tickMark(E, M, 1, { color: PALETTE.green }) +
        sc.tickMark(M, F, 1, { color: PALETTE.green }) +
        sc.segment(A, M, { color: PALETTE.accent, width: 2.3 }) +
        sc.segmentLabel(A, M, d.amLabel || 'AM', 1, 12, { color: PALETTE.accent }) +
        sc.point(A) +
        sc.point(M, { color: PALETTE.amber }) +
        sc.vertexLabel(A, 'A', B, 15) +
        sc.vertexLabel(B, 'B', F, 15) +
        sc.vertexLabel(C, 'C', CTR, 13) +
        sc.vertexLabel(D, 'D', A, 16) +
        sc.vertexLabel(E, 'E', CTR, 13) +
        sc.vertexLabel(F, 'F', CTR, 13) +
        sc.vertexLabel(M, 'M', A, 13, { color: PALETTE.amber });

      // Cero spoilers en CF/BE: solo rotular el cateto conocido
      if (d.abLabel) body += sc.segmentLabel(lerp(A, B, 0.38), B, d.abLabel, -1, 17, { color: PALETTE.amber });
      if (d.acLabel) body += sc.segmentLabel(A, C, d.acLabel, 1, 15, { color: PALETTE.amber });
      return sc.svg(body, 'Prisma triangular recto con cara cuadrada EBCF y punto medio M');
    }

    const h = 1.25;
    let A3, B3, C3;
    if (mode === 'recto') {
      A3 = p3(-0.6, 0.25, 0);
      B3 = p3(-0.2, -0.45, 0);
      C3 = p3(0.65, 0.05, 0);
      // Recto en B: (A-B)·(C-B) = (-0.4)(0.85) + (0.7)(0.5) = -0.34 + 0.35 ≈ 0 -> ajustemos exacto:
      A3 = p3(-0.55, 0.25, 0);
      B3 = p3(-0.15, -0.45, 0);
      // (A-B) = (-0.4, 0.7), perp = (0.7, 0.4) -> C = B + (0.7, 0.4) = (0.55, -0.05, 0)
      C3 = p3(0.55, -0.05, 0);
    } else {
      // Equilátero rotado para que AC sea atrás y AB, BC adelante
      const angA = (165 * Math.PI) / 180;
      const angB = (285 * Math.PI) / 180;
      const angC = (45 * Math.PI) / 180;
      const r = 0.62;
      A3 = p3(r * Math.cos(angA), r * Math.sin(angA), 0);
      B3 = p3(r * Math.cos(angB), r * Math.sin(angB), 0);
      C3 = p3(r * Math.cos(angC), r * Math.sin(angC), 0);
    }
    const D3 = add3(A3, p3(0, 0, h));
    const E3 = add3(B3, p3(0, 0, h));
    const F3 = add3(C3, p3(0, 0, h));

    const A = project3D(A3, cam), B = project3D(B3, cam), C = project3D(C3, cam);
    const D = project3D(D3, cam), E = project3D(E3, cam), F = project3D(F3, cam);
    const CTR = project3D(p3(0, 0, h / 2), cam);

    const sc = createScene([A, B, C, D, E, F], { pad: 34 });
    let body =
      sc.dashed(A, C, { color: PALETTE.aux, width: 1.5 }) +
      sc.segment(A, B, { color: PALETTE.line, width: 2 }) +
      sc.segment(B, C, { color: PALETTE.line, width: 2 }) +
      sc.segment(D, E, { color: PALETTE.line, width: 2 }) +
      sc.segment(E, F, { color: PALETTE.line, width: 2 }) +
      sc.segment(F, D, { color: PALETTE.line, width: 2 }) +
      sc.segment(A, D, { color: PALETTE.line, width: 2 }) +
      sc.segment(B, E, { color: PALETTE.line, width: 2 }) +
      sc.segment(C, F, { color: PALETTE.line, width: 2 });

    if (mode === 'recto') {
      body += sc.rightAngle(A, B, C, 9, { color: PALETTE.green });
      if (d.aLabel) body += sc.segmentLabel(A, B, d.aLabel, -1, 18, { color: PALETTE.amber });
      if (d.bLabel) body += sc.segmentLabel(B, C, d.bLabel, 1, 16, { color: PALETTE.amber });
    } else {
      if (d.aLabel) body += sc.segmentLabel(A, B, d.aLabel, -1, 18, { color: PALETTE.amber });
    }

    if (d.dLabel) {
      body +=
        sc.segment(B, F, { color: PALETTE.accent, width: 2.1 }) +
        sc.segmentLabel(B, F, d.dLabel, 1, 14, { color: PALETTE.accent });
    } else if (d.hLabel) {
      body += sc.segmentLabel(C, F, d.hLabel, -1, 16, { color: PALETTE.accent });
    }

    body +=
      sc.vertexLabel(A, 'A', C, 15) +
      sc.vertexLabel(B, 'B', E, 15) +
      sc.vertexLabel(C, 'C', CTR, 14) +
      sc.vertexLabel(D, 'D', CTR, 14) +
      sc.vertexLabel(E, 'E', F, 16) +
      sc.vertexLabel(F, 'F', CTR, 14);
    return sc.svg(body, 'Prisma triangular recto');
  });

  // 5. Rectoedro (paralelepípedo rectangular) en 3D
  register('pdf4_esp_rectoedro', (d = {}) => {
    const cam = { yawDeg: 25, pitchDeg: 21 };
    const mode = d.mode || 'diagonal';
    const ax = 1.45, by = 0.9, cz = 0.85;
    const A3 = p3(0, 0, cz), B3 = p3(ax, 0, cz), C3 = p3(ax, by, cz), D3 = p3(0, by, cz);
    const E3 = p3(0, 0, 0), F3 = p3(ax, 0, 0), G3 = p3(ax, by, 0), H3 = p3(0, by, 0);
    const CTR = project3D(p3(ax / 2, by / 2, cz / 2), cam);

    const A = project3D(A3, cam), B = project3D(B3, cam), C = project3D(C3, cam), D = project3D(D3, cam);
    const E = project3D(E3, cam), F = project3D(F3, cam), G = project3D(G3, cam), H = project3D(H3, cam);

    const sc = createScene([A, B, C, D, E, F, G, H], { pad: 34 });
    let body = '';
    for (const [p1, p2] of [[E, H], [H, G], [H, D]]) {
      body += sc.dashed(p1, p2, { color: PALETTE.aux, width: 1.4 });
    }
    for (const [p1, p2] of [[A, B], [B, C], [C, D], [D, A], [E, F], [F, G], [A, E], [B, F], [C, G]]) {
      body += sc.segment(p1, p2, { color: PALETTE.line, width: 1.9 });
    }

    if (mode === 'caras') {
      body +=
        sc.segment(A, F, { color: PALETTE.accent, width: 2.0 }) +
        sc.segment(B, G, { color: PALETTE.amber, width: 2.0 }) +
        sc.segment(A, C, { color: PALETTE.green, width: 2.0 }) +
        sc.segmentLabel(A, F, d.d1Label || 'd₁', -1, 12, { color: PALETTE.accent }) +
        sc.segmentLabel(B, G, d.d2Label || 'd₂', 1, 12, { color: PALETTE.amber }) +
        sc.segmentLabel(A, C, d.d3Label || 'd₃', 1, 11, { color: PALETTE.green });
    } else {
      body +=
        sc.dashed(A, G, { color: PALETTE.accent, width: 2.2 }) +
        sc.segmentLabel(A, G, d.dLabel || 'D', 1, 12, { color: PALETTE.accent });
      if (d.aLabel) body += sc.segmentLabel(E, F, d.aLabel, -1, 14, { color: PALETTE.amber });
      if (d.bLabel) body += sc.segmentLabel(F, G, d.bLabel, 1, 14, { color: PALETTE.amber });
      if (d.cLabel) body += sc.segmentLabel(C, G, d.cLabel, -1, 14, { color: PALETTE.amber });
    }

    body +=
      sc.vertexLabel(A, 'A', CTR, 13) +
      sc.vertexLabel(B, 'B', pt(B.x - 1, B.y), 16) +
      sc.vertexLabel(C, 'C', CTR, 13) +
      sc.vertexLabel(D, 'D', CTR, 13) +
      sc.vertexLabel(E, 'E', CTR, 13) +
      sc.vertexLabel(F, 'F', CTR, 13) +
      sc.vertexLabel(G, 'G', CTR, 13) +
      sc.vertexLabel(H, 'H', G, 16);
    return sc.svg(body, 'Rectoedro o paralelepípedo rectangular');
  });

  // 6. Desarrollo lateral 2D exacto de prisma recto
  register('pdf4_esp_desarrollo_prisma', (d = {}) => {
    const n = d.n === 6 ? 6 : 3;
    const h = 1.0;
    const w = n === 6 ? 2.4 : 1.8;
    const A = pt(0, 0), B = pt(w, 0), C = pt(w, h), D = pt(0, h);
    const sc = createScene([A, B, C, D], { pad: 34 });
    let body = sc.polygon([A, B, C, D], { fill: 'none', stroke: PALETTE.line, width: 2 });
    for (let i = 1; i < n; i++) {
      const xi = (w * i) / n;
      body += sc.dashed(pt(xi, 0), pt(xi, h), { color: PALETTE.aux, width: 1.4 });
    }
    body +=
      sc.rightAngle(B, A, D, 9, { color: PALETTE.green }) +
      sc.segment(A, C, { color: PALETTE.accent, width: 2.2 }) +
      sc.segmentLabel(A, C, d.dLabel || 'D', -1, 18, { color: PALETTE.accent }) +
      sc.segmentLabel(B, C, d.hLabel || 'h', -1, 15, { color: PALETTE.amber });
    if (d.baseLabel) {
      body += sc.segmentLabel(A, B, d.baseLabel, -1, 15, { color: PALETTE.line });
    }
    return sc.svg(body, `Desarrollo de la superficie lateral de un prisma de ${n} caras`);
  });

  // 7. Pirámide cuadrangular regular en 3D
  register('pdf4_esp_piramide_cuad', (d = {}) => {
    const cam = { yawDeg: 24, pitchDeg: 21 };
    const mode = d.mode || 'estandar';
    const h = 1.45;
    const s = 0.72;
    const A3 = p3(-s, -s, 0);
    const B3 = p3(s, -s, 0);
    const C3 = p3(s, s, 0);
    const D3 = p3(-s, s, 0);
    const O3 = p3(0, 0, 0);
    const V3 = p3(0, 0, h);
    const M3 = mid3(B3, C3);

    const A = project3D(A3, cam), B = project3D(B3, cam), C = project3D(C3, cam), D = project3D(D3, cam);
    const O = project3D(O3, cam), V = project3D(V3, cam), M = project3D(M3, cam);
    const CTR = project3D(p3(0, 0, h * 0.35), cam);

    const sc = createScene([A, B, C, D, V], { pad: 34 });
    let body =
      sc.dashed(A, D, { color: PALETTE.aux, width: 1.4 }) +
      sc.dashed(C, D, { color: PALETTE.aux, width: 1.4 }) +
      sc.dashed(V, D, { color: PALETTE.aux, width: 1.4 }) +
      sc.dashed(V, O, { color: PALETTE.aux, width: 1.5 }) +
      sc.segment(A, B, { color: PALETTE.line, width: 2 }) +
      sc.segment(B, C, { color: PALETTE.line, width: 2 }) +
      sc.segment(V, A, { color: PALETTE.line, width: 2 }) +
      sc.segment(V, B, { color: PALETTE.line, width: 2 }) +
      sc.segment(V, C, { color: PALETTE.line, width: 2 }) +
      sc.rightAngle(M, O, V, 8, { color: PALETTE.green });

    if (mode === 'apotema_perp') {
      const vecVM = sub3(M3, V3);
      const t = (-(h * (-h))) / (s * s + h * h); // dot(O-V, M-V) / |M-V|^2
      const K3 = lerp3(V3, M3, t);
      const K = project3D(K3, cam);
      const sV = sc.toSvg(V), sK = sc.toSvg(K), sM = sc.toSvg(M);
      const mPos = pt(sK.x + 36, (sV.y + sK.y) / 2);
      const nPos = pt(sM.x + 34, sM.y + 10);
      body +=
        sc.dashed(O, M, { color: PALETTE.aux, width: 1.3 }) +
        sc.segment(V, M, { color: PALETTE.accent, width: 2.2 }) +
        sc.segment(O, K, { color: PALETTE.amber, width: 2.1 }) +
        sc.rightAngle(O, K, M, 8, { color: PALETTE.green }) +
        `<line x1="${f((sV.x + sK.x) / 2)}" y1="${f((sV.y + sK.y) / 2)}" x2="${f(mPos.x - 16)}" y2="${f(mPos.y)}" stroke="${PALETTE.accent}" stroke-width="1" stroke-dasharray="2 2"/>` +
        svgText(mPos.x, mPos.y, d.mLabel || 'm', { color: PALETTE.accent, size: 11, weight: '700' }) +
        `<line x1="${f((sK.x + sM.x) / 2)}" y1="${f((sK.y + sM.y) / 2)}" x2="${f(nPos.x - 16)}" y2="${f(nPos.y)}" stroke="${PALETTE.amber}" stroke-width="1" stroke-dasharray="2 2"/>` +
        svgText(nPos.x, nPos.y, d.nLabel || 'n', { color: PALETTE.amber, size: 11, weight: '700' }) +
        sc.point(O, { color: PALETTE.aux, r: 2.6 }) +
        sc.point(K, { color: PALETTE.amber }) +
        sc.point(M, { color: PALETTE.accent }) +
        svgText(sK.x + 12, sK.y - 14, 'K', { color: PALETTE.amber, size: 12, weight: '700' }) +
        sc.vertexLabel(M, 'M', V, 15, { color: PALETTE.accent });
    } else if (mode === 'equilatera') {
      body +=
        sc.tickMark(A, B, 1, { color: PALETTE.green }) +
        sc.tickMark(V, A, 1, { color: PALETTE.green }) +
        sc.tickMark(V, B, 1, { color: PALETTE.green }) +
        sc.tickMark(V, C, 1, { color: PALETTE.green });
      if (d.aLabel) body += sc.segmentLabel(A, B, d.aLabel, -1, 15, { color: PALETTE.amber });
    } else {
      const sV = sc.toSvg(V), sM = sc.toSvg(M), sA = sc.toSvg(A), sO = sc.toSvg(O);
      body +=
        sc.dashed(O, M, { color: PALETTE.aux, width: 1.3 }) +
        sc.segment(V, M, { color: PALETTE.accent, width: 2.1 }) +
        sc.point(M, { color: PALETTE.accent }) +
        sc.vertexLabel(M, 'M', CTR, 14, { color: PALETTE.accent });
      if (d.aLabel) body += sc.segmentLabel(A, B, d.aLabel, 1, 15, { color: PALETTE.amber });
      if (d.hLabel) {
        const hX = sA.x - 18;
        body +=
          `<line x1="${f(sV.x - 4)}" y1="${f(sV.y)}" x2="${f(hX - 4)}" y2="${f(sV.y)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
          `<line x1="${f(sO.x - 4)}" y1="${f(sO.y)}" x2="${f(hX - 4)}" y2="${f(sO.y)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
          `<line x1="${f(hX)}" y1="${f(sV.y)}" x2="${f(hX)}" y2="${f(sO.y)}" stroke="${PALETTE.green}" stroke-width="1.4" stroke-dasharray="4 3"/>` +
          svgText(hX - 18, (sV.y + sO.y) / 2, d.hLabel, { color: PALETTE.green, size: 11, weight: '700' });
      }
      if (d.apLabel) {
        const apPos = pt(sM.x + 34, (sV.y + sM.y) / 2);
        body +=
          `<line x1="${f((sV.x + sM.x) / 2)}" y1="${f((sV.y + sM.y) / 2)}" x2="${f(apPos.x - 18)}" y2="${f(apPos.y)}" stroke="${PALETTE.accent}" stroke-width="1" stroke-dasharray="2 2"/>` +
          svgText(apPos.x, apPos.y, d.apLabel, { color: PALETTE.accent, size: 11, weight: '700' });
      }
    }

    body +=
      sc.point(O, { color: PALETTE.aux, r: 2.5 }) +
      sc.vertexLabel(V, 'V', CTR, 13) +
      sc.vertexLabel(A, 'A', CTR, 14) +
      sc.vertexLabel(B, 'B', CTR, 14) +
      sc.vertexLabel(C, 'C', CTR, 14) +
      sc.vertexLabel(D, 'D', B, 15) +
      sc.vertexLabel(O, 'O', V, 14, { color: PALETTE.aux });
    return sc.svg(body, 'Pirámide cuadrangular regular');
  });

  // 8. Ortoedro con pirámide inscrita
  register('pdf4_esp_ortoedro_piramide', (d = {}) => {
    const cam = { yawDeg: 25, pitchDeg: 21 };
    const subMode = d.subMode || 'cuad';
    const parseDim = (val, lbl, fallback) => {
      const nVal = Number(val);
      if (Number.isFinite(nVal) && nVal > 0) return nVal;
      const m = String(lbl || '').match(/[\d.]+/);
      const p = m ? Number(m[0]) : NaN;
      return Number.isFinite(p) && p > 0 ? p : fallback;
    };
    const aNum = parseDim(d.a, d.aLabel, 16);
    const bNum = parseDim(d.b, d.bLabel, 10);
    const cNum = parseDim(d.c, d.cLabel, 18);
    const maxDim = Math.max(aNum, bNum, cNum, 1);
    const ax = clamp((aNum / maxDim) * 1.45, 0.75, 1.55);
    const by = clamp((bNum / maxDim) * 1.45, 0.65, 1.35);
    const cz = clamp((cNum / maxDim) * 1.45, 0.75, 1.55);

    const A3 = p3(0, 0, cz), B3 = p3(ax, 0, cz), C3 = p3(ax, by, cz), D3 = p3(0, by, cz);
    const E3 = p3(0, 0, 0), F3 = p3(ax, 0, 0), G3 = p3(ax, by, 0), H3 = p3(0, by, 0);
    const V3 = p3(0.45 * ax, 0.55 * by, cz);
    const CTR = project3D(p3(ax / 2, by / 2, cz / 2), cam);

    const A = project3D(A3, cam), B = project3D(B3, cam), C = project3D(C3, cam), D = project3D(D3, cam);
    const E = project3D(E3, cam), F = project3D(F3, cam), G = project3D(G3, cam), H = project3D(H3, cam);
    const V = project3D(V3, cam);

    // Símbolo de ángulo recto en perspectiva en el vértice F sobre la base EFG
    const raSize = Math.min(ax, by) * 0.18;
    const raF1 = project3D(p3(ax - raSize, 0, 0), cam);
    const raF2 = project3D(p3(ax - raSize, raSize, 0), cam);
    const raF3 = project3D(p3(ax, raSize, 0), cam);

    const sc = createScene([A, B, C, D, E, F, G, H], { pad: 34 });
    let body = '';
    for (const [p1, p2] of [[E, H], [H, G], [H, D]]) {
      body += sc.dashed(p1, p2, { color: PALETTE.aux, width: 1.3 });
    }
    for (const [p1, p2] of [[A, B], [B, C], [C, D], [D, A], [E, F], [F, G], [A, E], [B, F], [C, G]]) {
      body += sc.segment(p1, p2, { color: PALETTE.aux, width: 1.4, opacity: 0.75 });
    }

    if (subMode === 'tri') {
      body +=
        sc.polygon([V, E, F], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 2.0 }) +
        sc.polygon([V, F, G], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 2.0 }) +
        sc.dashed(E, G, { color: PALETTE.accent, width: 1.6 });
    } else {
      body +=
        sc.polygon([V, E, F], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 2.0 }) +
        sc.polygon([V, F, G], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 2.0 }) +
        sc.dashed(V, H, { color: PALETTE.accent, width: 1.5 });
    }

    body +=
      sc.segment(raF1, raF2, { color: PALETTE.green, width: 1.5 }) +
      sc.segment(raF2, raF3, { color: PALETTE.green, width: 1.5 }) +
      sc.point(V, { color: PALETTE.amber }) +
      sc.vertexLabel(V, 'V', pt(V.x, V.y - 1), 10, { color: PALETTE.amber }) +
      sc.vertexLabel(E, 'E', CTR, 13) +
      sc.vertexLabel(F, 'F', CTR, 13) +
      sc.vertexLabel(G, 'G', CTR, 13) +
      sc.vertexLabel(H, 'H', D, 15);
    if (d.aLabel) body += sc.segmentLabel(E, F, d.aLabel, 1, 15, { color: PALETTE.amber });
    if (d.bLabel) body += sc.segmentLabel(F, G, d.bLabel, 1, 15, { color: PALETTE.amber });
    if (d.cLabel) body += sc.segmentLabel(C, G, d.cLabel, -1, 15, { color: PALETTE.amber });
    return sc.svg(body, 'Ortoedro con pirámide inscrita');
  });

  // 9. Tronco de pirámide y cortes paralelos
  register('pdf4_esp_tronco_piramide', (d = {}) => {
    const cam = { yawDeg: 24, pitchDeg: 21 };
    const mode = d.mode || 'planos_paralelos';

    if (mode === 'planos_paralelos') {
      const h = 1.65, s = 0.78;
      const A3 = p3(-s, -s, 0), B3 = p3(s, -s, 0), C3 = p3(s, s, 0), D3 = p3(-s, s, 0);
      const V3 = p3(0, 0, h);
      const t1 = clamp(num(d.t1, 0.35), 0.2, 0.55);
      const t2 = clamp(num(d.t2, 0.68), t1 + 0.18, 0.85);

      const lerpRing = (t) => [lerp3(V3, A3, t), lerp3(V3, B3, t), lerp3(V3, C3, t), lerp3(V3, D3, t)].map(p => project3D(p, cam));
      const r1 = lerpRing(t1);
      const r2 = lerpRing(t2);
      const [A, B, C, D] = [A3, B3, C3, D3].map(p => project3D(p, cam));
      const V = project3D(V3, cam);

      const sc = createScene([A, B, C, D, V], { pad: 34 });
      let body =
        sc.dashed(A, D, { color: PALETTE.aux, width: 1.3 }) +
        sc.dashed(C, D, { color: PALETTE.aux, width: 1.3 }) +
        sc.dashed(V, D, { color: PALETTE.aux, width: 1.3 });

      if (d.shadeTop) {
        body +=
          sc.polygon([V, r1[0], r1[1]], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 1.8 }) +
          sc.polygon([V, r1[1], r1[2]], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 1.8 });
      } else {
        body +=
          sc.polygon([r1[0], r1[1], r2[1], r2[0]], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 1.8 }) +
          sc.polygon([r1[1], r1[2], r2[2], r2[1]], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 1.8 });
      }

      body +=
        sc.segment(A, B, { color: PALETTE.line, width: 2 }) +
        sc.segment(B, C, { color: PALETTE.line, width: 2 }) +
        sc.segment(V, A, { color: PALETTE.line, width: 2 }) +
        sc.segment(V, B, { color: PALETTE.line, width: 2 }) +
        sc.segment(V, C, { color: PALETTE.line, width: 2 }) +
        sc.segment(r1[0], r1[1], { color: PALETTE.accent, width: 1.7 }) +
        sc.segment(r1[1], r1[2], { color: PALETTE.accent, width: 1.7 }) +
        sc.segment(r2[0], r2[1], { color: PALETTE.accent, width: 1.7 }) +
        sc.segment(r2[1], r2[2], { color: PALETTE.accent, width: 1.7 });

      if (d.pLabel) body += sc.segmentLabel(V, r1[2], d.pLabel, -1, 13, { color: PALETTE.amber });
      if (d.qLabel) body += sc.segmentLabel(r1[2], r2[2], d.qLabel, -1, 13, { color: PALETTE.amber });
      if (d.rLabel) body += sc.segmentLabel(r2[2], C, d.rLabel, -1, 13, { color: PALETTE.amber });
      return sc.svg(body, 'Pirámide cortada por dos planos paralelos');
    }

    // mode === 'tronco_apotema'
    const sBot = 0.85, sTop = 0.45, h = 0.95;
    const bA = project3D(p3(-sBot, -sBot, 0), cam), bB = project3D(p3(sBot, -sBot, 0), cam), bC = project3D(p3(sBot, sBot, 0), cam), bD = project3D(p3(-sBot, sBot, 0), cam);
    const tA = project3D(p3(-sTop, -sTop, h), cam), tB = project3D(p3(sTop, -sTop, h), cam), tC = project3D(p3(sTop, sTop, h), cam), tD = project3D(p3(-sTop, sTop, h), cam);
    const mTop = mid(tA, tB), mBot = mid(bA, bB);

    const sc = createScene([bA, bB, bC, bD, tA, tB, tC, tD], { pad: 34 });
    let body =
      sc.dashed(bA, bD, { color: PALETTE.aux, width: 1.4 }) +
      sc.dashed(bC, bD, { color: PALETTE.aux, width: 1.4 }) +
      sc.dashed(tD, bD, { color: PALETTE.aux, width: 1.4 }) +
      sc.segment(bA, bB, { color: PALETTE.line, width: 2 }) +
      sc.segment(bB, bC, { color: PALETTE.line, width: 2 }) +
      sc.segment(tA, tB, { color: PALETTE.line, width: 2 }) +
      sc.segment(tB, tC, { color: PALETTE.line, width: 2 }) +
      sc.segment(tC, tD, { color: PALETTE.line, width: 2 }) +
      sc.segment(tD, tA, { color: PALETTE.line, width: 2 }) +
      sc.segment(tA, bA, { color: PALETTE.line, width: 2 }) +
      sc.segment(tB, bB, { color: PALETTE.line, width: 2 }) +
      sc.segment(tC, bC, { color: PALETTE.line, width: 2 }) +
      sc.segment(mTop, mBot, { color: PALETTE.accent, width: 2.2 }) +
      sc.rightAngle(bB, mBot, mTop, 8, { color: PALETTE.green }) +
      sc.segmentLabel(mTop, mBot, d.apLabel || 'x', 1, 13, { color: PALETTE.accent });
    if (d.a1Label) body += sc.segmentLabel(tA, tB, d.a1Label, -1, 15, { color: PALETTE.amber });
    if (d.a2Label) body += sc.segmentLabel(bA, bB, d.a2Label, 1, 16, { color: PALETTE.amber });
    if (d.lLabel) body += sc.segmentLabel(tC, bC, d.lLabel, -1, 15, { color: PALETTE.line });
    return sc.svg(body, 'Tronco de pirámide regular');
  });

  // 10. Pirámide inscrita en semiesfera
  register('pdf4_esp_piramide_semiesfera', (d = {}) => {
    const cam = { yawDeg: 24, pitchDeg: 21 };
    const R = 1;
    const O3 = p3(0, 0, 0);
    const V3 = p3(0, 0, R);
    const deg = (a) => (a * Math.PI) / 180;
    const A3 = p3(R * Math.cos(deg(210)), R * Math.sin(deg(210)), 0);
    const B3 = p3(R * Math.cos(deg(330)), R * Math.sin(deg(330)), 0);
    const C3 = p3(R * Math.cos(deg(90)), R * Math.sin(deg(90)), 0);

    const O = project3D(O3, cam), V = project3D(V3, cam);
    const A = project3D(A3, cam), B = project3D(B3, cam), C = project3D(C3, cam);
    const bounds = [...ellipse3DBounds(O3, R, cam), V, pt(-R, 0), pt(R, 0), pt(0, R)];

    const sc = createScene(bounds, { pad: 32 });
    const cSvg = sc.toSvg(O);
    const rp = sc.rToPx(R);
    const dome = `<path d="M ${f(cSvg.x - rp)} ${f(cSvg.y)} A ${f(rp)} ${f(rp)} 0 0 1 ${f(cSvg.x + rp)} ${f(cSvg.y)}" fill="none" stroke="${PALETTE.aux}" stroke-width="1.6"/>`;

    let body =
      dome +
      ellipse3D(sc, O3, R, cam, { stroke: PALETTE.aux, backStroke: PALETTE.aux, width: 1.5 }) +
      sc.polygon([V, A, B], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 1.9 }) +
      sc.polygon([V, B, C], { fill: PALETTE.fill, stroke: PALETTE.accent, width: 1.9 }) +
      sc.dashed(A, C, { color: PALETTE.aux, width: 1.4 }) +
      sc.dashed(O, V, { color: PALETTE.amber, width: 1.8 }) +
      sc.rightAngle(B, O, V, 8, { color: PALETTE.green }) +
      sc.segmentLabel(O, V, d.rLabel || 'R', -1, 12, { color: PALETTE.amber }) +
      sc.point(O, { color: PALETTE.aux, r: 2.5 }) +
      sc.vertexLabel(V, 'V', O, 13) +
      sc.vertexLabel(A, 'A', O, 13) +
      sc.vertexLabel(B, 'B', O, 13) +
      sc.vertexLabel(C, 'C', O, 13) +
      sc.vertexLabel(O, 'O', V, 13, { color: PALETTE.aux });
    return sc.svg(body, 'Pirámide triangular regular inscrita en una semiesfera');
  });

  // 11. Cilindro recto y sección inscrita/circunscrita
  register('pdf4_esp_cilindro', (d = {}) => {
    const mode = d.mode || 'estandar';
    if (mode === 'inscrito_hex') {
      const n = d.n === 3 ? 3 : d.n === 4 ? 4 : 6;
      const R = 1;
      const r = R * Math.cos(Math.PI / n);
      const O = pt(0, 0);
      const offsetDeg = n === 3 ? 90 : n === 4 ? 45 : 0;
      const verts = [];
      for (let i = 0; i < n; i++) {
        const ang = ((i * 360) / n + offsetDeg) * (Math.PI / 180);
        verts.push(pt(R * Math.cos(ang), R * Math.sin(ang)));
      }
      const sc = createScene(verts, { pad: 34, circles: [{ c: O, r: R }] });
      const P_r = mid(verts[0], verts[1]);
      const P_R = verts[0];
      let body =
        sc.circle(O, R, { stroke: PALETTE.accent, width: 1.9 }) +
        sc.polygon(verts, { fill: PALETTE.fill, stroke: PALETTE.line, width: 2 }) +
        sc.circle(O, r, { stroke: PALETTE.green, width: 1.8, dashed: true }) +
        sc.segment(O, P_R, { color: PALETTE.accent, width: 1.8 }) +
        sc.segment(O, P_r, { color: PALETTE.green, width: 1.8 }) +
        sc.segmentLabel(O, P_R, d.RLabel || 'R', 1, 12, { color: PALETTE.accent }) +
        sc.segmentLabel(O, P_r, d.rLabel || 'r', -1, 12, { color: PALETTE.green }) +
        sc.point(O);
      return sc.svg(body, 'Cilindro inscrito y circunscrito a un prisma regular');
    }

    const cam = { yawDeg: 0, pitchDeg: 22 };
    const r = 0.72, h = 1.45;
    const O_bot = p3(0, 0, 0);
    const O_top = p3(0, 0, h);
    const bounds = [...ellipse3DBounds(O_bot, r, cam), ...ellipse3DBounds(O_top, r, cam)];
    const sc = createScene(bounds, { pad: 32 });
    const cBot = sc.toSvg(project3D(O_bot, cam));
    const cTop = sc.toSvg(project3D(O_top, cam));
    const rx = r * sc.scale;

    let body =
      ellipse3D(sc, O_bot, r, cam, { stroke: PALETTE.line, width: 2 }) +
      ellipse3D(sc, O_top, r, cam, { fullSolid: true, fill: PALETTE.fill, stroke: PALETTE.line, width: 2 }) +
      `<line x1="${f(cBot.x - rx)}" y1="${f(cBot.y)}" x2="${f(cTop.x - rx)}" y2="${f(cTop.y)}" stroke="${PALETTE.line}" stroke-width="2"/>` +
      `<line x1="${f(cBot.x + rx)}" y1="${f(cBot.y)}" x2="${f(cTop.x + rx)}" y2="${f(cTop.y)}" stroke="${PALETTE.line}" stroke-width="2"/>` +
      sc.dashed(project3D(O_bot, cam), project3D(O_top, cam), { color: PALETTE.aux, width: 1.4 }) +
      sc.segment(project3D(O_top, cam), project3D(p3(r, 0, h), cam), { color: PALETTE.amber, width: 2 }) +
      sc.segmentLabel(project3D(O_top, cam), project3D(p3(r, 0, h), cam), d.rLabel || 'R', 1, 12, { color: PALETTE.amber }) +
      sc.segmentLabel(project3D(p3(r, 0, 0), cam), project3D(p3(r, 0, h), cam), d.hLabel || 'h', -1, 15, { color: PALETTE.accent }) +
      sc.point(project3D(O_top, cam), { color: PALETTE.amber, r: 2.6 });
    return sc.svg(body, 'Cilindro circular recto');
  });

  // 12. Cono circular recto: desarrollo, distancia a generatriz, corte paralelo y giro 360
  register('pdf4_esp_cono', (d = {}) => {
    const mode = d.mode || 'dist_gen';

    if (mode === 'desarrollo') {
      const deg = clamp(num(d.thetaDeg, 216), 120, 300);
      const r = 6;
      const O = pt(0, 0);
      const a1 = 90 - deg / 2;
      const a2 = 90 + deg / 2;
      const pts = [O, rayPt(O, a1, r), rayPt(O, a2, r)];
      for (let ang = Math.ceil(a1 / 30) * 30; ang < a2; ang += 30) {
        pts.push(rayPt(O, ang, r));
      }
      const sc = createScene(pts, { pad: 34 });
      const sO = sc.toSvg(O);
      const thetaLbl = d.thetaLabel || `${deg}°`;
      const body =
        sc.sector(O, r, a1, a2, { fill: PALETTE.fill, stroke: PALETTE.line, width: 2 }) +
        (deg >= 180
          ? svgText(sO.x, sO.y - 20, thetaLbl, { color: PALETTE.amber, size: 11.5, weight: '700' })
          : sc.angleArc(rayPt(O, a1, r), O, rayPt(O, a2, r), thetaLbl, { radiusPx: 22, color: PALETTE.amber, labelOffsetPx: 14 })) +
        sc.segmentLabel(O, rayPt(O, a1, r), d.gLabel || 'g', -1, 14, { color: PALETTE.accent }) +
        sc.point(O);
      return sc.svg(body, 'Desarrollo de la superficie lateral de un cono');
    }

    if (mode === 'giro_360') {
      const A = pt(0, 0);
      const C = pt(0, 5);
      const B = pt(3.2, 2.2);
      const L1 = pt(0, -1);
      const L2 = pt(0, 6);
      const sc = createScene([L1, L2, B], { pad: 36 });
      const sC = sc.toSvg(C);
      const body =
        sc.dashed(L1, L2, { color: PALETTE.aux, width: 1.6 }) +
        sc.polygon([A, B, C], { fill: PALETTE.fill, stroke: PALETTE.line, width: 2 }) +
        sc.angleArc(C, A, B, d.theta1 || '30°', { radiusPx: 20, color: PALETTE.amber, labelOffsetPx: 12 }) +
        sc.angleArc(B, C, A, d.theta2 || '45°', { radiusPx: 20, color: PALETTE.green, labelOffsetPx: 12 }) +
        sc.segmentLabel(A, C, d.sideLabel || 'L', 1, 16, { color: PALETTE.accent }) +
        `<path d="M ${f(sC.x - 14)} ${f(sC.y - 12)} A 14 5 0 1 0 ${f(sC.x + 14)} ${f(sC.y - 12)}" fill="none" stroke="${PALETTE.accent}" stroke-width="1.6"/>` +
        svgText(sC.x + 28, sC.y - 12, '360°', { color: PALETTE.accent, size: 11 }) +
        sc.vertexLabel(A, 'A', B, 14) +
        sc.vertexLabel(B, 'B', A, 14) +
        sc.vertexLabel(C, 'C', pt(C.x + 1.5, C.y - 0.5), 14);
      return sc.svg(body, 'Triángulo girando 360 grados alrededor de un eje');
    }

    const cam = { yawDeg: 0, pitchDeg: 22 };
    const r = 0.85, h = 1.5;
    const O3 = p3(0, 0, 0);
    const V3 = p3(0, 0, h);
    const bounds = [...ellipse3DBounds(O3, r, cam), project3D(V3, cam)];
    const sc = createScene(bounds, { pad: 34 });
    const cSvg = sc.toSvg(project3D(O3, cam));
    const vSvg = sc.toSvg(project3D(V3, cam));
    const rx = r * sc.scale;
    const ry = r * Math.abs(Math.sin((cam.pitchDeg * Math.PI) / 180)) * sc.scale;
    const tang = coneTangentPoints(cSvg.x, cSvg.y, rx, ry, vSvg.y);

    if (mode === 'corte_paralelo') {
      const t = clamp(num(d.t, 0.5), 0.3, 0.75);
      const zCut = h * (1 - t);
      const rCut = r * t;
      const O_cut = p3(0, 0, zCut);
      const cCut = sc.toSvg(project3D(O_cut, cam));
      const rxC = rCut * sc.scale;
      const ryC = rCut * Math.abs(Math.sin((cam.pitchDeg * Math.PI) / 180)) * sc.scale;
      const tangC = coneTangentPoints(cCut.x, cCut.y, rxC, ryC, vSvg.y);

      let body = '';
      if (d.shadeTop) {
        body += `<path d="M ${f(vSvg.x)} ${f(vSvg.y)} L ${f(tangC.left.x)} ${f(tangC.left.y)} A ${f(rxC)} ${f(ryC)} 0 0 0 ${f(tangC.right.x)} ${f(tangC.right.y)} Z" fill="${PALETTE.fill}" stroke="none"/>`;
      } else {
        body += `<path d="M ${f(tangC.left.x)} ${f(tangC.left.y)} L ${f(tang.left.x)} ${f(tang.left.y)} A ${f(rx)} ${f(ry)} 0 0 0 ${f(tang.right.x)} ${f(tang.right.y)} L ${f(tangC.right.x)} ${f(tangC.right.y)} A ${f(rxC)} ${f(ryC)} 0 0 1 ${f(tangC.left.x)} ${f(tangC.left.y)} Z" fill="${PALETTE.fill}" stroke="none"/>`;
      }
      body +=
        ellipse3D(sc, O3, r, cam, { stroke: PALETTE.line, width: 2 }) +
        ellipse3D(sc, O_cut, rCut, cam, { stroke: PALETTE.accent, width: 1.8 }) +
        `<line x1="${f(vSvg.x)}" y1="${f(vSvg.y)}" x2="${f(tang.left.x)}" y2="${f(tang.left.y)}" stroke="${PALETTE.line}" stroke-width="2"/>` +
        `<line x1="${f(vSvg.x)}" y1="${f(vSvg.y)}" x2="${f(tang.right.x)}" y2="${f(tang.right.y)}" stroke="${PALETTE.line}" stroke-width="2"/>` +
        sc.dashed(project3D(O3, cam), project3D(V3, cam), { color: PALETTE.aux, width: 1.4 });
      const dimX = tang.right.x + 18;
      if (d.hTopLabel) {
        body += `<line x1="${f(vSvg.x + 4)}" y1="${f(vSvg.y)}" x2="${f(dimX + 4)}" y2="${f(vSvg.y)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>`;
        body += `<line x1="${f(cCut.x + rxC + 2)}" y1="${f(cCut.y)}" x2="${f(dimX + 4)}" y2="${f(cCut.y)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>`;
        body += svgText(dimX + 12, (vSvg.y + cCut.y) / 2, d.hTopLabel, { color: PALETTE.amber, size: 11.5, weight: '700' });
      }
      if (d.hBotLabel) {
        body += `<line x1="${f(cSvg.x + rx + 2)}" y1="${f(cSvg.y)}" x2="${f(dimX + 4)}" y2="${f(cSvg.y)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>`;
        body += svgText(dimX + 12, (cCut.y + cSvg.y) / 2, d.hBotLabel, { color: PALETTE.amber, size: 11.5, weight: '700' });
      }
      return sc.svg(body, 'Cono circular recto cortado por plano paralelo a la base');
    }

    // mode === 'dist_gen'
    const O2 = project3D(O3, cam);
    const V2 = project3D(V3, cam);
    const B2 = project3D(p3(r, 0, 0), cam);
    const K2 = footOfPerp(O2, V2, B2);
    let body =
      ellipse3D(sc, O3, r, cam, { stroke: PALETTE.line, width: 2 }) +
      `<line x1="${f(vSvg.x)}" y1="${f(vSvg.y)}" x2="${f(tang.left.x)}" y2="${f(tang.left.y)}" stroke="${PALETTE.line}" stroke-width="2"/>` +
      `<line x1="${f(vSvg.x)}" y1="${f(vSvg.y)}" x2="${f(tang.right.x)}" y2="${f(tang.right.y)}" stroke="${PALETTE.line}" stroke-width="2"/>` +
      sc.dashed(O2, V2, { color: PALETTE.aux, width: 1.5 }) +
      sc.dashed(O2, B2, { color: PALETTE.aux, width: 1.4 }) +
      sc.rightAngle(B2, O2, V2, 8, { color: PALETTE.green }) +
      sc.segment(O2, K2, { color: PALETTE.accent, width: 2.2 }) +
      sc.rightAngle(O2, K2, B2, 8, { color: PALETTE.green }) +
      sc.segmentLabel(O2, K2, d.dLabel || 'd', -1, 15, { color: PALETTE.accent });
    if (d.rLabel) body += sc.segmentLabel(O2, B2, d.rLabel, 1, 16, { color: PALETTE.amber });
    if (d.hLabel) body += sc.segmentLabel(O2, V2, d.hLabel, -1, 15, { color: PALETTE.line });
    body +=
      sc.point(O2, { color: PALETTE.aux, r: 2.5 }) +
      sc.point(K2, { color: PALETTE.amber }) +
      sc.vertexLabel(V2, 'V', O2, 13) +
      sc.vertexLabel(O2, 'O', V2, 14, { color: PALETTE.aux }) +
      sc.vertexLabel(K2, 'K', O2, 14, { color: PALETTE.amber });
    return sc.svg(body, 'Cono circular recto con distancia del centro de la base a la generatriz');
  });

  // 13. Esfera (cuña, secciones paralelas) y Tronco de cono recto
  register('pdf4_esp_esfera_tronco', (d = {}) => {
    const mode = d.mode || 'cuna';

    if (mode === 'tronco_cono') {
      const cam = { yawDeg: 0, pitchDeg: 22 };
      const R = 0.9, r = 0.48, h = 1.15;
      const O_bot = p3(0, 0, 0), O_top = p3(0, 0, h);
      const bounds = [...ellipse3DBounds(O_bot, R, cam), ...ellipse3DBounds(O_top, r, cam)];
      const sc = createScene(bounds, { pad: 34 });
      const cBot = sc.toSvg(project3D(O_bot, cam));
      const cTop = sc.toSvg(project3D(O_top, cam));
      const sinP = Math.abs(Math.sin((cam.pitchDeg * Math.PI) / 180));
      const rxB = R * sc.scale, ryB = R * sinP * sc.scale;
      const rxT = r * sc.scale, ryT = r * sinP * sc.scale;
      const apexY = cTop.y - ((cBot.y - cTop.y) * r) / (R - r);
      const tBot = coneTangentPoints(cBot.x, cBot.y, rxB, ryB, apexY);
      const tTop = coneTangentPoints(cTop.x, cTop.y, rxT, ryT, apexY);

      let body =
        ellipse3D(sc, O_bot, R, cam, { stroke: PALETTE.line, width: 2 }) +
        ellipse3D(sc, O_top, r, cam, { fullSolid: true, fill: PALETTE.fill, stroke: PALETTE.line, width: 2 }) +
        `<line x1="${f(tBot.left.x)}" y1="${f(tBot.left.y)}" x2="${f(tTop.left.x)}" y2="${f(tTop.left.y)}" stroke="${PALETTE.line}" stroke-width="2"/>` +
        `<line x1="${f(tBot.right.x)}" y1="${f(tBot.right.y)}" x2="${f(tTop.right.x)}" y2="${f(tTop.right.y)}" stroke="${PALETTE.line}" stroke-width="2"/>` +
        sc.dashed(project3D(O_bot, cam), project3D(O_top, cam), { color: PALETTE.aux, width: 1.4 }) +
        sc.segment(project3D(O_top, cam), project3D(p3(r, 0, h), cam), { color: PALETTE.accent, width: 1.9 }) +
        sc.segment(project3D(O_bot, cam), project3D(p3(R, 0, 0), cam), { color: PALETTE.amber, width: 1.9 }) +
        `<line x1="${f(cTop.x + rxT * 0.5)}" y1="${f(cTop.y)}" x2="${f(cTop.x + rxT + 10)}" y2="${f(cTop.y)}" stroke="${PALETTE.accent}" stroke-width="1" stroke-dasharray="2 2"/>` +
        svgText(cTop.x + rxT + 26, cTop.y, d.rLabel || 'r', { color: PALETTE.accent, size: 11, weight: '700' }) +
        sc.segmentLabel(project3D(O_bot, cam), project3D(p3(R, 0, 0), cam), d.RLabel || 'R', 1, 14, { color: PALETTE.amber });
      return sc.svg(body, 'Tronco de cono circular recto');
    }

    const cam = { yawDeg: 0, pitchDeg: 22 };
    const R = 1;
    const O3 = p3(0, 0, 0);
    const sc = createScene([pt(-R, -R), pt(R, -R), pt(R, R), pt(-R, R)], { pad: 30 });
    const cSvg = sc.toSvg(pt(0, 0));
    const rp = sc.rToPx(R);

    if (mode === 'secciones') {
      const opp = d.oppositeSides !== false;
      const z1 = opp ? 0.58 : 0.65;
      const z2 = opp ? -0.45 : 0.25;
      const r1 = Math.sqrt(1 - z1 * z1), r2 = Math.sqrt(1 - z2 * z2);
      const C1 = p3(0, 0, z1), C2 = p3(0, 0, z2);
      const pC1 = project3D(C1, cam), pC2 = project3D(C2, cam), pO = project3D(O3, cam);
      const sC1 = sc.toSvg(pC1), sC2 = sc.toSvg(pC2);
      const lblX = cSvg.x + rp + 24;
      const a1Text = d.a1Label ? `A₁ = ${d.a1Label}` : 'A₁';
      const a2Text = d.a2Label ? `A₂ = ${d.a2Label}` : 'A₂';
      const body =
        `<circle cx="${f(cSvg.x)}" cy="${f(cSvg.y)}" r="${f(rp)}" fill="none" stroke="${PALETTE.line}" stroke-width="2"/>` +
        ellipse3D(sc, C1, r1, cam, { fullSolid: true, fill: PALETTE.fill, stroke: PALETTE.accent, width: 1.8 }) +
        ellipse3D(sc, C2, r2, cam, { fullSolid: true, fill: PALETTE.fill, stroke: PALETTE.amber, width: 1.8 }) +
        sc.dashed(pC1, pC2, { color: PALETTE.green, width: 1.8 }) +
        sc.segmentLabel(pC1, pC2, d.deltaLabel || 'd', -1, 16, { color: PALETTE.green }) +
        sc.point(pO, { color: PALETTE.aux, r: 2.5 }) +
        sc.vertexLabel(pO, 'O', pt(1, 0), 13, { color: PALETTE.aux }) +
        `<line x1="${f(sC1.x + r1 * sc.scale + 2)}" y1="${f(sC1.y)}" x2="${f(lblX - 18)}" y2="${f(sC1.y)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
        `<line x1="${f(sC2.x + r2 * sc.scale + 2)}" y1="${f(sC2.y)}" x2="${f(lblX - 18)}" y2="${f(sC2.y)}" stroke="${PALETTE.aux}" stroke-width="1" stroke-dasharray="3 3"/>` +
        svgText(lblX, sC1.y, a1Text, { color: PALETTE.accent, size: 11, weight: '700' }) +
        svgText(lblX, sC2.y, a2Text, { color: PALETTE.amber, size: 11, weight: '700' });
      return sc.svg(body, 'Esfera con dos secciones planas paralelas');
    }

    // mode === 'cuna'
    const rxW = rp * 0.45;
    const wedge =
      `<path d="M ${f(cSvg.x)} ${f(cSvg.y - rp)} A ${f(rp)} ${f(rp)} 0 0 1 ${f(cSvg.x)} ${f(cSvg.y + rp)} A ${f(rxW)} ${f(rp)} 0 0 1 ${f(cSvg.x)} ${f(cSvg.y - rp)} Z" fill="${PALETTE.fill}" stroke="${PALETTE.accent}" stroke-width="1.9"/>`;
    const body =
      `<circle cx="${f(cSvg.x)}" cy="${f(cSvg.y)}" r="${f(rp)}" fill="none" stroke="${PALETTE.line}" stroke-width="2"/>` +
      ellipse3D(sc, O3, R, cam, { stroke: PALETTE.aux, backStroke: PALETTE.aux, width: 1.2 }) +
      sc.dashed(pt(0, -R), pt(0, R), { color: PALETTE.aux, width: 1.3 }) +
      `<path d="M ${f(cSvg.x)} ${f(cSvg.y - rp)} A ${f(rxW * 0.55)} ${f(rp)} 0 0 0 ${f(cSvg.x)} ${f(cSvg.y + rp)}" fill="none" stroke="${PALETTE.aux}" stroke-width="1.3" stroke-dasharray="4 3"/>` +
      wedge +
      sc.segment(pt(0, 0), rayPt(pt(0, 0), 152, R), { color: PALETTE.amber, width: 1.9 }) +
      sc.segmentLabel(pt(0, 0), rayPt(pt(0, 0), 152, R), d.rLabel || 'R', 1, 14, { color: PALETTE.amber }) +
      svgText(cSvg.x + rxW * 0.52, cSvg.y - 16, d.thetaLabel || 'θ', { color: PALETTE.accent, size: 12, weight: '700' }) +
      sc.point(pt(0, 0), { color: PALETTE.aux, r: 2.6 }) +
      sc.vertexLabel(pt(0, 0), 'O', pt(1, 1), 15, { color: PALETTE.aux });
    return sc.svg(body, 'Cuña esférica y huso esférico');
  });

  // 31. Círculo inscrito en sector circular de 60°
  register('pdf3_area_sector_circ', (d = {}) => {
    const R = 6;
    const O = pt(0, 0);
    const A = rayPt(O, 30, R);
    const B = rayPt(O, -30, R);
    const C = pt((2 * R) / 3, 0);
    const r = R / 3;

    const sc = createScene([O, A, B, pt(R, 0)], { pad: 36 });
    const body =
      sc.sector(O, R, -30, 30, { fill: 'none', stroke: PALETTE.line }) +
      sc.circle(C, r, { fill: PALETTE.fill, stroke: PALETTE.accent }) +
      sc.angleArc(B, O, A, '60°', { radiusPx: 20, labelOffsetPx: 14, color: PALETTE.amber }) +
      sc.segmentLabel(O, A, d.rLabel || 'R', -1, 15, { color: PALETTE.green }) +
      sc.point(O) +
      sc.point(A) +
      sc.point(B) +
      sc.vertexLabel(O, 'O', C, 14) +
      sc.vertexLabel(A, 'A', O, 14) +
      sc.vertexLabel(B, 'B', O, 14);

    return sc.svg(body, 'Sector circular de 60° con círculo inscrito sombreado');
  });

  // 32. Arbelos y segmento circular notable
  register('pdf3_area_arbelos_seg', (d = {}) => {
    if (d.mode === 'segmento') {
      const O = pt(0, 0);
      const R = 1;
      const theta = clamp(num(d.theta, 90), 60, 120);
      const A = rayPt(O, 90 + theta / 2, R);
      const B = rayPt(O, 90 - theta / 2, R);

      const sc = createScene([O, A, B], { circles: [{ c: O, r: R }], pad: 34 });
      const sA = sc.toSvg(A);
      const sB = sc.toSvg(B);
      const rp = sc.rToPx(R);
      const segPath = `<path d="M ${f(sA.x)} ${f(sA.y)} A ${f(rp)} ${f(rp)} 0 0 1 ${f(sB.x)} ${f(sB.y)} Z" fill="${PALETTE.fill}" stroke="${PALETTE.accent}" stroke-width="1.6"/>`;

      let body =
        sc.circle(O, R, { stroke: PALETTE.line }) +
        segPath +
        sc.segment(O, A, { color: PALETTE.amber }) +
        sc.segment(O, B, { color: PALETTE.amber }) +
        sc.segmentLabel(O, A, d.rLabel || 'R', -1, 14, { color: PALETTE.green });

      if (Math.round(theta) === 90) {
        body += sc.rightAngle(B, O, A, 9);
      } else {
        body += sc.angleArc(B, O, A, `${theta}°`, { radiusPx: 14, labelOffsetPx: 11, color: PALETTE.amber });
      }

      body +=
        sc.point(O) +
        sc.point(A) +
        sc.point(B) +
        sc.vertexLabel(O, 'O', pt(0, 1), 14) +
        sc.vertexLabel(A, 'A', O, 14) +
        sc.vertexLabel(B, 'B', O, 14);

      return sc.svg(body, 'Segmento circular sombreado con ángulo central notable');
    }

    // Modo 'arbelos'
    const r1 = Math.max(2, num(d.r1, 4));
    const r2 = Math.max(2, num(d.r2, 9));
    const R = r1 + r2;
    const A = pt(0, 0);
    const B = pt(2 * R, 0);
    const H = pt(2 * r1, 0);
    const P = pt(2 * r1, 2 * Math.sqrt(r1 * r2));

    const sc = createScene([A, B, P, pt(R, R)], { pad: 34 });
    const sA = sc.toSvg(A);
    const sB = sc.toSvg(B);
    const sH = sc.toSvg(H);
    const rpBig = sc.rToPx(R);
    const rp1 = sc.rToPx(r1);
    const rp2 = sc.rToPx(r2);

    const arbelosPath =
      `<path d="M ${f(sA.x)} ${f(sA.y)} ` +
      `A ${f(rpBig)} ${f(rpBig)} 0 0 1 ${f(sB.x)} ${f(sB.y)} ` +
      `A ${f(rp2)} ${f(rp2)} 0 0 0 ${f(sH.x)} ${f(sH.y)} ` +
      `A ${f(rp1)} ${f(rp1)} 0 0 0 ${f(sA.x)} ${f(sA.y)} Z" ` +
      `fill="${PALETTE.fill}" stroke="${PALETTE.line}" stroke-width="1.8" stroke-linejoin="round"/>`;

    const body =
      arbelosPath +
      sc.segment(A, B, { color: PALETTE.line }) +
      sc.segment(P, H, { color: PALETTE.green }) +
      sc.rightAngle(B, H, P, 8) +
      sc.segmentLabel(P, H, d.hLabel || 'h', -1, 14, { color: PALETTE.green }) +
      sc.point(A) +
      sc.point(B) +
      sc.point(H) +
      sc.point(P) +
      sc.vertexLabel(A, 'A', B, 14) +
      sc.vertexLabel(B, 'B', A, 14) +
      sc.vertexLabel(H, 'H', P, 14) +
      sc.vertexLabel(P, 'P', H, 14);

    return sc.svg(body, 'Arbelos sombreado con altura PH perpendicular al diámetro AB');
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
