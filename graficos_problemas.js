/* ============================================================================
 * graficos_problemas.js — GeoEspacio 3D
 * Motor de gráficos geométricos SVG paramétricos para problemas no-DECO.
 * Expone window.GeoApp.problemDiagrams = { render, has, listTypes }.
 * ============================================================================ */

(function () {
  const GeoApp = window.GeoApp || (window.GeoApp = {});

  const PALETTE = {
    bg: 'var(--svg-bg, rgba(148, 163, 184, 0.10))',
    border: 'var(--svg-border, rgba(148, 163, 184, 0.35))',
    line: 'var(--svg-line, #60a5fa)',
    aux: 'var(--svg-line-muted, #94a3b8)',
    accent: 'var(--svg-accent, #22d3ee)',
    green: '#34d399',
    amber: '#f59e0b',
    shade: 'var(--svg-fill, rgba(245, 158, 11, 0.28))',
    shadeBlue: 'var(--svg-fill, rgba(96, 165, 250, 0.18))',
    text: 'var(--svg-text, #e2e8f0)',
    halo: 'var(--svg-halo, rgba(15, 23, 42, 0.82))',
    point: 'var(--svg-accent, #38bdf8)',
  };

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function n(v, fallback = 0) {
    const num = Number(v);
    return Number.isFinite(num) ? num : fallback;
  }

  function f(v) {
    return n(v, 0).toFixed(1);
  }

  function valLabel(v, suffix = '') {
    if (v === undefined || v === null || v === '') return '';
    return `${v}${suffix}`;
  }

  function line(x1, y1, x2, y2, color = PALETTE.line, width = 2) {
    return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  }

  function dashedLine(x1, y1, x2, y2, color = PALETTE.aux, width = 1.5) {
    return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${color}" stroke-width="${width}" stroke-dasharray="5 4" stroke-linecap="round"/>`;
  }

  function poly(pts, stroke = PALETTE.line, fill = 'none', width = 2) {
    const pStr = pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
    return `<polygon points="${pStr}" stroke="${stroke}" fill="${fill}" stroke-width="${width}" stroke-linejoin="round"/>`;
  }

  function circle(cx, cy, r, stroke = PALETTE.line, fill = 'none', width = 2) {
    return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(Math.max(1, r))}" stroke="${stroke}" fill="${fill}" stroke-width="${width}"/>`;
  }

  function pointDot(x, y, color = PALETTE.point, r = 3.2) {
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${color}" stroke="${PALETTE.halo}" stroke-width="1"/>`;
  }

  function label(x, y, text, opts = {}) {
    const txt = esc(text);
    if (!txt) return '';
    const color = opts.color || PALETTE.text;
    const size = opts.size || 12;
    const anchor = opts.anchor || 'middle';
    const weight = opts.weight || '600';
    return `<text x="${f(x)}" y="${f(y)}" fill="${color}" font-size="${size}" font-weight="${weight}" font-family="ui-sans-serif, system-ui, sans-serif" text-anchor="${anchor}" dominant-baseline="central" style="paint-order:stroke;stroke:${PALETTE.halo};stroke-width:3.2px;stroke-linejoin:round;">${txt}</text>`;
  }

  function rightAngleMark(x, y, ux, uy, vx, vy, size = 10, color = PALETTE.green) {
    const lu = Math.hypot(ux, uy) || 1;
    const lv = Math.hypot(vx, vy) || 1;
    const ax = (ux / lu) * size;
    const ay = (uy / lu) * size;
    const bx = (vx / lv) * size;
    const by = (vy / lv) * size;
    const p1x = x + ax;
    const p1y = y + ay;
    const p2x = x + ax + bx;
    const p2y = y + ay + by;
    const p3x = x + bx;
    const p3y = y + by;
    return `<polyline points="${f(p1x)},${f(p1y)} ${f(p2x)},${f(p2y)} ${f(p3x)},${f(p3y)}" fill="none" stroke="${color}" stroke-width="1.6"/>`;
  }

  function angleArc(cx, cy, r, startDeg, endDeg, color = PALETTE.accent, fill = 'none') {
    const rad = Math.PI / 180;
    const x1 = cx + r * Math.cos(startDeg * rad);
    const y1 = cy + r * Math.sin(startDeg * rad);
    const x2 = cx + r * Math.cos(endDeg * rad);
    const y2 = cy + r * Math.sin(endDeg * rad);
    let diff = ((endDeg - startDeg) % 360 + 360) % 360;
    const large = diff > 180 ? 1 : 0;
    if (fill !== 'none') {
      return `<path d="M ${f(cx)} ${f(cy)} L ${f(x1)} ${f(y1)} A ${f(r)} ${f(r)} 0 ${large} 1 ${f(x2)} ${f(y2)} Z" fill="${fill}" stroke="${color}" stroke-width="1.6"/>`;
    }
    return `<path d="M ${f(x1)} ${f(y1)} A ${f(r)} ${f(r)} 0 ${large} 1 ${f(x2)} ${f(y2)}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
  }

  function tickMark(x1, y1, x2, y2, count = 1, color = PALETTE.green) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * 5;
    const ny = (dx / len) * 5;
    const ux = (dx / len) * 3.5;
    const uy = (dy / len) * 3.5;
    let out = '';
    const startOffset = -((count - 1) / 2);
    for (let i = 0; i < count; i++) {
      const k = startOffset + i;
      const cx = mx + ux * k;
      const cy = my + uy * k;
      out += line(cx - nx, cy - ny, cx + nx, cy + ny, color, 1.6);
    }
    return out;
  }

  function parallelArrow(x1, y1, x2, y2, count = 1, color = PALETTE.accent) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;
    let out = '';
    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) / 2) * 5;
      const cx = mx + ux * off;
      const cy = my + uy * off;
      const p1x = cx - ux * 5 + nx * 4;
      const p1y = cy - uy * 5 + ny * 4;
      const p2x = cx + ux * 2;
      const p2y = cy + uy * 2;
      const p3x = cx - ux * 5 - nx * 4;
      const p3y = cy - uy * 5 - ny * 4;
      out += `<polyline points="${f(p1x)},${f(p1y)} ${f(p2x)},${f(p2y)} ${f(p3x)},${f(p3y)}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    return out;
  }

  function wrapSvg(body, ariaLabel = 'Diagrama geométrico') {
    return `<svg viewBox="0 0 360 220" role="img" aria-label="${esc(ariaLabel)}" style="width:100%;max-width:380px;height:auto;display:block;margin:0 auto;">` +
      `<rect x="4" y="4" width="352" height="212" rx="14" fill="${PALETTE.bg}" stroke="${PALETTE.border}" stroke-width="1.2"/>` +
      body +
      `</svg>`;
  }

  const BUILDERS = {
    // ==================== 1. ÁNGULOS Y PARALELAS (5) ====================
    ang_recta_perp(d = {}) {
      const a = d.alpha ?? 'α';
      const b = d.beta ?? 'x';
      return wrapSvg(
        line(36, 158, 324, 158) +
        line(180, 158, 180, 36) +
        line(180, 158, 286, 62, PALETTE.accent) +
        line(180, 158, 86, 76, PALETTE.amber) +
        rightAngleMark(180, 158, 1, 0, 0, -1, 12) +
        angleArc(180, 158, 34, -42, 0, PALETTE.accent) +
        angleArc(180, 158, 42, -138, -90, PALETTE.amber) +
        pointDot(180, 158) +
        label(180, 174, 'O') +
        label(232, 134, valLabel(b), { color: PALETTE.accent }) +
        label(142, 108, valLabel(a), { color: PALETTE.amber }),
        'Ángulos sobre una recta y perpendicular'
      );
    },

    par_punta_abajo(d = {}) {
      const a = d.a ?? 'α';
      const b = d.b ?? 'β';
      const x = d.x ?? 'x';
      return wrapSvg(
        line(38, 52, 322, 52) +
        line(38, 170, 322, 170) +
        parallelArrow(58, 52, 92, 52) +
        parallelArrow(58, 170, 92, 170) +
        line(110, 52, 184, 140, PALETTE.accent) +
        line(184, 140, 268, 52, PALETTE.accent) +
        dashedLine(184, 140, 184, 170) +
        angleArc(110, 52, 24, 0, 50, PALETTE.amber) +
        angleArc(268, 52, 24, 134, 180, PALETTE.amber) +
        angleArc(184, 140, 22, -130, -46, PALETTE.green) +
        pointDot(184, 140) +
        label(32, 40, 'L₁', { anchor: 'start' }) +
        label(32, 184, 'L₂', { anchor: 'start' }) +
        label(142, 68, valLabel(a), { color: PALETTE.amber }) +
        label(234, 68, valLabel(b), { color: PALETTE.amber }) +
        label(184, 106, valLabel(x), { color: PALETTE.green }),
        'Poligonal punta abajo entre paralelas'
      );
    },

    par_boomerangs(d = {}) {
      const x = d.x ?? 'x';
      const y = d.y ?? 'θ';
      return wrapSvg(
        line(34, 48, 326, 48) +
        line(34, 174, 326, 174) +
        parallelArrow(60, 48, 95, 48) +
        parallelArrow(60, 174, 95, 174) +
        line(95, 48, 155, 110, PALETTE.accent) +
        line(155, 110, 108, 174, PALETTE.accent) +
        line(195, 48, 258, 112, PALETTE.amber) +
        line(258, 112, 204, 174, PALETTE.amber) +
        angleArc(155, 110, 20, 126, 225, PALETTE.accent) +
        angleArc(258, 112, 20, 132, 225, PALETTE.amber) +
        label(32, 36, 'L₁', { anchor: 'start' }) +
        label(32, 188, 'L₂', { anchor: 'start' }) +
        label(122, 110, valLabel(x), { color: PALETTE.accent }) +
        label(226, 112, valLabel(y), { color: PALETTE.amber }),
        'Ángulos entre paralelas en poligonal'
      );
    },

    par_escalera_90(d = {}) {
      const a = d.a ?? 'α';
      const b = d.b ?? 'β';
      const x = d.x ?? 'x';
      return wrapSvg(
        line(34, 46, 326, 46) +
        line(34, 176, 326, 176) +
        parallelArrow(58, 46, 90, 46) +
        parallelArrow(58, 176, 90, 176) +
        line(108, 46, 220, 102, PALETTE.accent) +
        line(220, 102, 148, 176, PALETTE.accent) +
        rightAngleMark(220, 102, -112, -56, -72, 74, 10) +
        angleArc(108, 46, 24, 0, 27, PALETTE.amber) +
        angleArc(148, 176, 24, -46, 0, PALETTE.green) +
        label(30, 34, 'L₁', { anchor: 'start' }) +
        label(30, 188, 'L₂', { anchor: 'start' }) +
        label(144, 58, valLabel(a), { color: PALETTE.amber }) +
        label(184, 162, valLabel(b), { color: PALETTE.green }) +
        label(240, 102, valLabel(x), { color: PALETTE.green, anchor: 'start', size: 12 }),
        'Escalera perpendicular entre paralelas'
      );
    },

    par_cruz_90(d = {}) {
      const a = d.a ?? 'α';
      const x = d.x ?? 'x';
      return wrapSvg(
        line(36, 54, 324, 54) +
        line(36, 168, 324, 168) +
        parallelArrow(56, 54, 88, 54) +
        parallelArrow(56, 168, 88, 168) +
        line(115, 54, 236, 168, PALETTE.accent) +
        line(224, 54, 130, 168, PALETTE.amber) +
        rightAngleMark(173, 109, -43, 59, 63, 59, 9) +
        angleArc(115, 54, 24, 0, 43, PALETTE.accent) +
        angleArc(130, 168, 24, -50, 0, PALETTE.amber) +
        pointDot(173, 109) +
        label(148, 68, valLabel(a), { color: PALETTE.accent }) +
        label(164, 152, valLabel(x), { color: PALETTE.amber }),
        'Rectas secantes perpendiculares entre paralelas'
      );
    },

    // ==================== 2. TRIÁNGULOS, CONGRUENCIA Y CUADRILÁTEROS (6) ====================
    tri_equilatero_perp(d = {}) {
      const side = d.lado ?? 'L';
      const x = d.x ?? 'x';
      return wrapSvg(
        poly([[180, 32], [86, 178], [274, 178]], PALETTE.line, PALETTE.shadeBlue) +
        tickMark(180, 32, 86, 178, 1) +
        tickMark(180, 32, 274, 178, 1) +
        tickMark(86, 178, 274, 178, 1) +
        line(132, 106, 224, 178, PALETTE.accent) +
        rightAngleMark(224, 178, -92, -72, -1, 0, 9) +
        pointDot(132, 106) +
        pointDot(224, 178) +
        label(180, 20, 'B') +
        label(74, 184, 'A') +
        label(286, 184, 'C') +
        label(116, 102, 'P') +
        label(224, 192, 'Q') +
        label(246, 102, valLabel(side), { color: PALETTE.line }) +
        label(188, 134, valLabel(x), { color: PALETTE.accent }),
        'Triángulo equilátero con segmento perpendicular'
      );
    },

    tri_bisectrices_ext(d = {}) {
      const a = d.angulo ?? 'α';
      const x = d.x ?? 'x';
      return wrapSvg(
        poly([[130, 62], [68, 166], [202, 166]], PALETTE.line, PALETTE.shadeBlue) +
        dashedLine(68, 166, 290, 166) +
        dashedLine(130, 62, 168, 24) +
        line(130, 62, 286, 112, PALETTE.accent) +
        line(202, 166, 286, 112, PALETTE.accent) +
        angleArc(130, 62, 18, 60, 122, PALETTE.amber) +
        angleArc(286, 112, 22, 146, 198, PALETTE.green) +
        pointDot(286, 112) +
        label(122, 48, 'B') +
        label(56, 174, 'A') +
        label(202, 180, 'C') +
        label(298, 112, 'E') +
        label(130, 92, valLabel(a), { color: PALETTE.amber }) +
        label(250, 116, valLabel(x), { color: PALETTE.green }),
        'Ángulo formado por bisectrices exteriores'
      );
    },

    tri_mariposa_bisect(d = {}) {
      const a = d.a ?? 'α';
      const b = d.b ?? 'β';
      const x = d.x ?? 'x';
      return wrapSvg(
        line(64, 52, 286, 172) +
        line(64, 172, 286, 52) +
        line(64, 52, 64, 172, PALETTE.line) +
        line(286, 52, 286, 172, PALETTE.line) +
        line(64, 112, 175, 112, PALETTE.accent) +
        line(286, 112, 175, 112, PALETTE.accent) +
        pointDot(175, 112) +
        label(52, 48, 'A') +
        label(52, 176, 'B') +
        label(298, 48, 'C') +
        label(298, 176, 'D') +
        label(94, 84, valLabel(a), { color: PALETTE.amber }) +
        label(256, 84, valLabel(b), { color: PALETTE.amber }) +
        label(175, 92, valLabel(x), { color: PALETTE.accent }),
        'Configuración mariposa con bisectrices'
      );
    },

    cong_base_media_notable(d = {}) {
      const m = d.m ?? 'M';
      const n = d.n ?? 'N';
      const base = d.base ?? 'AC';
      return wrapSvg(
        poly([[170, 36], [68, 178], [296, 178]], PALETTE.line, PALETTE.shadeBlue) +
        line(119, 107, 233, 107, PALETTE.green, 2.2) +
        tickMark(170, 36, 119, 107, 1) +
        tickMark(119, 107, 68, 178, 1) +
        tickMark(170, 36, 233, 107, 2) +
        tickMark(233, 107, 296, 178, 2) +
        pointDot(119, 107) +
        pointDot(233, 107) +
        label(170, 24, 'B') +
        label(56, 184, 'A') +
        label(308, 184, 'C') +
        label(104, 105, valLabel(m), { color: PALETTE.green }) +
        label(248, 105, valLabel(n), { color: PALETTE.green }) +
        label(182, 192, valLabel(base), { color: PALETTE.line }),
        'Base media en un triángulo'
      );
    },

    cuad_rect_romboide(d = {}) {
      const cf = d.ab ?? 'CF';
      const ac = d.bc ?? 'AC';
      const theta = d.h1 ?? 'θ';
      const ed = d.h2 ?? 'ED';
      return wrapSvg(
        poly([[64, 174], [64, 72], [174, 72], [174, 174]], PALETTE.line, PALETTE.shadeBlue) +
        poly([[64, 72], [134, 34], [244, 34], [174, 72]], PALETTE.accent, 'rgba(34, 211, 238, 0.12)') +
        rightAngleMark(64, 174, 1, 0, 0, -1, 9) +
        rightAngleMark(64, 72, 1, 0, 0, 1, 9) +
        dashedLine(64, 174, 174, 72, PALETTE.green) +
        line(134, 34, 174, 174, PALETTE.amber, 2.2) +
        angleArc(64, 174, 26, -43, 0, PALETTE.green) +
        angleArc(244, 34, 20, 151, 180, PALETTE.amber) +
        label(52, 178, 'A') +
        label(52, 72, 'B') +
        label(186, 80, 'C') +
        label(186, 178, 'D') +
        label(122, 26, 'E') +
        label(256, 30, 'F') +
        label(100, 156, valLabel(theta), { color: PALETTE.green, size: 11 }) +
        label(116, 114, valLabel(ac), { color: PALETTE.green }) +
        label(224, 62, valLabel(cf), { color: PALETTE.accent }) +
        label(172, 118, valLabel(ed), { color: PALETTE.amber }),
        'Rectángulo ABCD acoplado a romboide BEFC'
      );
    },

    cuad_trapecio_rect_pm(d = {}) {
      const B = d.B ?? 'B';
      const b = d.b ?? 'b';
      const h = d.h ?? 'h';
      const x = d.x ?? 'm';
      return wrapSvg(
        poly([[74, 52], [202, 52], [288, 174], [74, 174]], PALETTE.line, PALETTE.shadeBlue) +
        rightAngleMark(74, 52, 1, 0, 0, 1, 10) +
        rightAngleMark(74, 174, 1, 0, 0, -1, 10) +
        line(74, 113, 245, 113, PALETTE.green, 2) +
        pointDot(74, 113) +
        pointDot(245, 113) +
        label(138, 38, valLabel(b), { color: PALETTE.line }) +
        label(180, 190, valLabel(B), { color: PALETTE.line }) +
        label(56, 113, valLabel(h), { color: PALETTE.amber }) +
        label(162, 100, valLabel(x), { color: PALETTE.green }),
        'Trapecio rectángulo y mediana'
      );
    },

    // ==================== 3. CIRCUNFERENCIA, PUNTOS NOTABLES Y SEMEJANZA (6) ====================
    circ_tangentes_perp(d = {}) {
      const beta = d.r ?? 'β';
      const x = d.t ?? 'x';
      return wrapSvg(
        circle(224, 110, 58, PALETTE.line, PALETTE.shadeBlue) +
        line(64, 110, 203, 56, PALETTE.accent) +
        line(64, 110, 286, 196, PALETTE.accent) +
        line(203, 56, 203, 164, PALETTE.line) +
        line(203, 56, 166, 150, PALETTE.amber, 2) +
        rightAngleMark(166, 150, 139, 54, 37, -94, 9) +
        angleArc(64, 110, 28, -21, 21, PALETTE.green) +
        angleArc(203, 56, 28, 90, 112, PALETTE.amber) +
        pointDot(64, 110) +
        pointDot(203, 56) +
        pointDot(203, 164) +
        pointDot(166, 150, PALETTE.amber) +
        label(50, 110, 'P') +
        label(210, 42, 'A') +
        label(210, 178, 'B') +
        label(154, 158, 'H') +
        label(106, 110, valLabel(x), { color: PALETTE.green }) +
        label(188, 94, valLabel(beta), { color: PALETTE.amber }),
        'Tangentes exteriores desde P y perpendicular a tangente'
      );
    },

    circ_hexagono_pitot(d = {}) {
      const l1 = d.l1 ?? d.r ?? 'x';
      const l2 = d.l2 ?? d.a ?? 'a';
      const l3 = d.l3 ?? d.r ?? 'x';
      const l4 = d.l4 ?? d.b ?? 'b';
      const l5 = d.l5 ?? d.r ?? 'x';
      const l6 = d.l6 ?? 'c';
      return wrapSvg(
        poly([[213.5, 52], [247, 110], [213.5, 168], [146.5, 168], [113, 110], [146.5, 52]], PALETTE.line, PALETTE.shadeBlue) +
        circle(180, 110, 58, PALETTE.accent, 'none') +
        pointDot(180, 110) +
        label(180, 38, valLabel(l1), { color: PALETTE.amber }) +
        label(248, 74, valLabel(l2), { color: PALETTE.line }) +
        label(248, 146, valLabel(l3), { color: PALETTE.amber }) +
        label(180, 184, valLabel(l4), { color: PALETTE.line }) +
        label(112, 146, valLabel(l5), { color: PALETTE.amber }) +
        label(112, 74, valLabel(l6), { color: PALETTE.line }),
        'Hexágono convexo circunscrito a una circunferencia'
      );
    },

    circ_semicirc_cuerdas(d = {}) {
      const a = d.a ?? 'a';
      const b = d.b ?? 'b';
      const x = d.x ?? 'θ';
      return wrapSvg(
        circle(180, 110, 74, PALETTE.line, PALETTE.shadeBlue) +
        line(118, 70, 242, 150, PALETTE.accent) +
        line(118, 150, 242, 70, PALETTE.amber) +
        rightAngleMark(180, 110, 62, -40, 62, 40, 9) +
        angleArc(180, 110, 74, -33, 33, PALETTE.green) +
        angleArc(180, 110, 74, 147, 213, PALETTE.green) +
        pointDot(180, 110) +
        label(106, 64, 'A') +
        label(254, 156, 'B') +
        label(106, 156, 'C') +
        label(254, 64, 'D') +
        label(268, 110, valLabel(a), { color: PALETTE.green }) +
        label(92, 110, valLabel(b), { color: PALETTE.green }) +
        label(180, 86, valLabel(x), { color: PALETTE.accent }),
        'Cuerdas secantes en la circunferencia'
      );
    },

    circ_dos_secantes(d = {}) {
      const alpha = d.alpha ?? 'α';
      const arc = d.arco ?? 'θ';
      return wrapSvg(
        circle(224, 110, 68, PALETTE.line, PALETTE.shadeBlue) +
        line(48, 110, 286, 76, PALETTE.accent) +
        line(48, 110, 282, 152, PALETTE.accent) +
        angleArc(48, 110, 32, -8, 10, PALETTE.amber) +
        pointDot(48, 110) +
        pointDot(164, 94) +
        pointDot(286, 76) +
        pointDot(162, 128) +
        pointDot(282, 152) +
        label(36, 110, 'P') +
        label(156, 80, 'A') +
        label(296, 72, 'B') +
        label(154, 144, 'D') +
        label(294, 156, 'C') +
        label(98, 110, valLabel(alpha), { color: PALETTE.amber }) +
        label(298, 112, valLabel(arc), { color: PALETTE.green }),
        'Dos secantes desde un punto exterior'
      );
    },

    notable_baricentro_90(d = {}) {
      const am = d.am ?? 'AM';
      const bn = d.bn ?? 'BN';
      const ab = d.ab ?? 'AB';
      return wrapSvg(
        poly([[116, 44], [76, 176], [292, 176]], PALETTE.line, PALETTE.shadeBlue) +
        line(116, 44, 184, 176, PALETTE.accent) +
        line(76, 176, 204, 110, PALETTE.accent) +
        rightAngleMark(144, 141, 40, 35, 60, -31, 9) +
        pointDot(144, 141, PALETTE.amber, 4) +
        label(116, 30, 'A') +
        label(64, 182, 'B') +
        label(304, 182, 'C') +
        label(184, 190, 'M') +
        label(216, 106, 'N') +
        label(132, 128, 'G', { color: PALETTE.amber }) +
        label(80, 104, valLabel(ab), { color: PALETTE.line }) +
        label(166, 86, valLabel(am), { color: PALETTE.accent }) +
        label(246, 146, valLabel(bn), { color: PALETTE.accent }),
        'Medianas perpendiculares y baricentro'
      );
    },

    sem_paralelogramo_secante(d = {}) {
      const isBoOd = d.L === 'BO/OD' || d.mode === 'bo_od';
      if (isBoOd) {
        return wrapSvg(
          poly([[62, 168], [108, 62], [268, 62], [222, 168]], PALETTE.line, PALETTE.shadeBlue) +
          line(108, 62, 222, 168, PALETTE.green) +
          line(62, 168, 178, 62, PALETTE.amber, 2) +
          pointDot(178, 62) +
          pointDot(152, 103, PALETTE.amber) +
          label(50, 174, 'A') +
          label(96, 52, 'B') +
          label(280, 54, 'C') +
          label(234, 174, 'D') +
          label(178, 46, 'E') +
          label(144, 92, 'O', { color: PALETTE.amber }) +
          label(142, 46, valLabel(d.h), { color: PALETTE.amber }) +
          label(142, 184, valLabel(d.b), { color: PALETTE.line }),
          'Paralelogramo ABCD con punto E en BC y razón BO/OD'
        );
      }

      return wrapSvg(
        poly([[62, 168], [108, 62], [238, 62], [192, 168]], PALETTE.line, PALETTE.shadeBlue) +
        line(108, 62, 192, 168, PALETTE.green) +
        dashedLine(238, 62, 256, 22, PALETTE.aux) +
        line(62, 168, 256, 22, PALETTE.amber, 2) +
        pointDot(143, 106, PALETTE.amber) +
        pointDot(202, 62, PALETTE.amber) +
        pointDot(256, 22, PALETTE.amber) +
        label(50, 174, 'A') +
        label(96, 54, 'B') +
        label(246, 74, 'C') +
        label(204, 174, 'D') +
        label(140, 92, 'P') +
        label(200, 48, 'F') +
        label(270, 22, 'G') +
        label(94, 128, valLabel(d.h), { color: PALETTE.amber }) +
        label(174, 72, valLabel(d.b), { color: PALETTE.amber }) +
        label(238, 34, valLabel(d.L), { color: PALETTE.accent }),
        'Paralelogramo ABCD con diagonal BD y secante APFG'
      );
    },

    // ==================== 4. MÉTRICAS Y ÁREAS SOMBREADAS (7) ====================
    met_cuadrado_circ(d = {}) {
      const a = d.a ?? 'a';
      const R = d.R ?? 'R';
      return wrapSvg(
        poly([[110, 42], [250, 42], [250, 182], [110, 182]], PALETTE.line, PALETTE.shadeBlue) +
        circle(180, 96, 86, PALETTE.accent, 'none') +
        dashedLine(180, 96, 250, 42, PALETTE.amber) +
        dashedLine(180, 96, 180, 182, PALETTE.green) +
        pointDot(180, 96) +
        label(94, 112, valLabel(a), { color: PALETTE.line }) +
        label(222, 62, valLabel(R), { color: PALETTE.amber }),
        'Circunferencia en cuadrado tangente al lado opuesto'
      );
    },

    met_tangente_cuerdas(d = {}) {
      const pa = d.pa ?? 'PA';
      const ab = d.ab ?? 'AB';
      const pt = d.pt ?? 'PT';
      return wrapSvg(
        circle(224, 114, 64, PALETTE.line, PALETTE.shadeBlue) +
        line(48, 146, 206, 52, PALETTE.amber) +
        line(48, 146, 286, 126, PALETTE.accent) +
        pointDot(48, 146) +
        pointDot(194, 59) +
        pointDot(161, 136) +
        pointDot(286, 126) +
        label(36, 148, 'P') +
        label(194, 44, 'T') +
        label(154, 152, 'A') +
        label(296, 126, 'B') +
        label(116, 86, valLabel(pt), { color: PALETTE.amber }) +
        label(106, 154, valLabel(pa), { color: PALETTE.accent }) +
        label(224, 148, valLabel(ab), { color: PALETTE.accent }),
        'Potencia de punto exterior: tangente y secante'
      );
    },

    area_tri_eq_sector(d = {}) {
      const r = d.r ?? 'r';
      return wrapSvg(
        poly([[180, 50], [116, 160], [244, 160]], PALETTE.aux, PALETTE.shade) +
        circle(180, 50, 64, PALETTE.line, 'rgba(15, 23, 42, 0.25)') +
        circle(116, 160, 64, PALETTE.line, 'rgba(15, 23, 42, 0.25)') +
        circle(244, 160, 64, PALETTE.line, 'rgba(15, 23, 42, 0.25)') +
        pointDot(180, 50) +
        pointDot(116, 160) +
        pointDot(244, 160) +
        label(180, 124, 'S', { color: PALETTE.amber, size: 13 }) +
        label(144, 96, valLabel(r), { color: PALETTE.line }),
        'Región sombreada entre tres circunferencias tangentes'
      );
    },

    area_cuadrante_franja(d = {}) {
      const r = d.r ?? 'R';
      return wrapSvg(
        `<path d="M 96 178 L 264 178 A 168 168 0 0 0 96 10 Z" fill="${PALETTE.shade}" stroke="${PALETTE.line}" stroke-width="2"/>` +
        `<path d="M 96 178 L 204 178 A 108 108 0 0 0 96 70 Z" fill="rgba(15,23,42,0.45)" stroke="${PALETTE.accent}" stroke-width="1.8"/>` +
        rightAngleMark(96, 178, 1, 0, 0, -1, 12) +
        label(180, 194, valLabel(r), { color: PALETTE.line }) +
        label(210, 96, 'S', { color: PALETTE.amber, size: 13 }),
        'Cuadrante circular con región sombreada'
      );
    },

    area_semicirc_tri(d = {}) {
      const a = d.a ?? 'a';
      const b = d.b ?? 'b';
      return wrapSvg(
        `<path d="M 80 156 A 100 100 0 0 1 280 156 Z" fill="${PALETTE.shade}" stroke="${PALETTE.line}" stroke-width="2"/>` +
        poly([[80, 156], [148, 62], [280, 156]], PALETTE.accent, 'rgba(15,23,42,0.42)') +
        rightAngleMark(148, 62, -68, 94, 132, 94, 9) +
        label(106, 102, valLabel(a), { color: PALETTE.accent }) +
        label(222, 98, valLabel(b), { color: PALETTE.accent }),
        'Triángulo rectángulo inscrito en semicírculo'
      );
    },

    area_sector60_circ(d = {}) {
      const R = d.R ?? 'R';
      return wrapSvg(
        angleArc(72, 166, 180, -60, 0, PALETTE.line, PALETTE.shadeBlue) +
        circle(176, 106, 60, PALETTE.amber, PALETTE.shade) +
        dashedLine(72, 166, 252, 62, PALETTE.aux) +
        label(162, 182, valLabel(R), { color: PALETTE.line }) +
        label(176, 106, 'r', { color: PALETTE.amber }),
        'Círculo inscrito en sector circular de 60°'
      );
    },

    area_rombo_4sectores(d = {}) {
      const L = d.L ?? 'L';
      const R = d.D ?? 'R';
      return wrapSvg(
        poly([[76, 110], [180, 50], [284, 110], [180, 170]], PALETTE.line, PALETTE.shadeBlue) +
        `<path d="M 128.0 80.0 A 60.0 60.0 0 0 0 232.0 80.0 A 60.0 60.0 0 0 0 232.0 140.0 A 60.0 60.0 0 0 0 128.0 140.0 A 60.0 60.0 0 0 0 128.0 80.0 Z" fill="${PALETTE.shade}" stroke="${PALETTE.amber}" stroke-width="1.8"/>` +
        angleArc(76, 110, 60, -30, 30, PALETTE.accent) +
        angleArc(180, 50, 60, 30, 150, PALETTE.accent) +
        angleArc(284, 110, 60, 150, 210, PALETTE.accent) +
        angleArc(180, 170, 60, 210, 330, PALETTE.accent) +
        label(62, 110, 'A') +
        label(180, 36, 'B') +
        label(298, 110, 'C') +
        label(180, 184, 'D') +
        label(246, 72, valLabel(L), { color: PALETTE.line }) +
        label(104, 102, valLabel(R), { color: PALETTE.accent }) +
        label(180, 110, 'S', { color: PALETTE.amber, size: 13 }),
        'Rombo con cuatro sectores circulares en sus vértices'
      );
    },

    // ==================== 5. GEOMETRÍA DEL ESPACIO ISOMÉTRICO (7) ====================
    esp_cubo_triangulo(d = {}) {
      const a = d.a ?? 'a';
      return wrapSvg(
        // Cubo isométrico: frente (110,86)-(210,86)-(210,186)-(110,186), fondo +46,-34
        poly([[110, 86], [210, 86], [210, 186], [110, 186]], PALETTE.line, 'none') +
        line(110, 86, 156, 52) +
        line(210, 86, 256, 52) +
        line(210, 186, 256, 152) +
        line(156, 52, 256, 52) +
        line(256, 52, 256, 152) +
        dashedLine(110, 186, 156, 152) +
        dashedLine(156, 152, 156, 52) +
        dashedLine(156, 152, 256, 152) +
        poly([[110, 86], [210, 186], [256, 52]], PALETTE.amber, PALETTE.shade, 2) +
        pointDot(110, 86) +
        pointDot(210, 186) +
        pointDot(256, 52) +
        label(96, 136, valLabel(a), { color: PALETTE.line }),
        'Cubo con triángulo de vértices no consecutivos'
      );
    },

    esp_cubo_centro_cara(d = {}) {
      const a = d.a ?? 'a';
      const dist = d.d ?? 'd';
      return wrapSvg(
        poly([[110, 86], [210, 86], [210, 186], [110, 186]], PALETTE.line, 'none') +
        line(110, 86, 156, 52) +
        line(210, 86, 256, 52) +
        line(210, 186, 256, 152) +
        line(156, 52, 256, 52) +
        line(256, 52, 256, 152) +
        dashedLine(110, 186, 156, 152) +
        dashedLine(156, 152, 156, 52) +
        dashedLine(156, 152, 256, 152) +
        line(183, 69, 210, 186, PALETTE.amber, 2.2) +
        pointDot(183, 69, PALETTE.amber) +
        pointDot(210, 186, PALETTE.accent) +
        label(96, 136, valLabel(a), { color: PALETTE.line }) +
        label(212, 122, valLabel(dist), { color: PALETTE.amber }),
        'Cubo: distancia del centro de una cara a vértice opuesto'
      );
    },

    esp_tetraedro_pq(d = {}) {
      const dist = d.d ?? 'd';
      const a = d.a ?? 'a';
      return wrapSvg(
        poly([[180, 30], [88, 174], [254, 186]], PALETTE.line, PALETTE.shadeBlue) +
        line(180, 30, 272, 136, PALETTE.line) +
        line(254, 186, 272, 136, PALETTE.line) +
        dashedLine(88, 174, 272, 136, PALETTE.aux) +
        line(171, 180, 226, 83, PALETTE.amber, 2.2) +
        pointDot(171, 180, PALETTE.amber) +
        pointDot(226, 83, PALETTE.amber) +
        label(124, 96, valLabel(a), { color: PALETTE.line }) +
        label(210, 136, valLabel(dist), { color: PALETTE.amber }),
        'Tetraedro regular y distancia entre aristas opuestas'
      );
    },

    esp_prisma_desarrollo(d = {}) {
      const h = d.h ?? 'h';
      const D = d.D ?? 'D';
      return wrapSvg(
        poly([[118, 48], [242, 48], [242, 176], [118, 176]], PALETTE.line, PALETTE.shadeBlue) +
        line(118, 48, 242, 176, PALETTE.amber, 2) +
        rightAngleMark(118, 176, 1, 0, 0, -1, 10) +
        label(100, 112, valLabel(h), { color: PALETTE.line }) +
        label(190, 100, valLabel(D), { color: PALETTE.amber }) +
        label(180, 192, 'Perímetro base', { color: PALETTE.accent, size: 11 }),
        'Desarrollo lateral de prisma regular'
      );
    },

    esp_prisma_punto_m(d = {}) {
      const L = d.h ?? 'L';
      const am = d.D ?? 'AM';
      const ab = d.ab ?? 'AB';
      return wrapSvg(
        poly([[118, 76], [84, 48], [224, 48]], PALETTE.line, PALETTE.shadeBlue) +
        line(84, 48, 84, 144, PALETTE.line) +
        line(118, 76, 118, 172, PALETTE.line) +
        line(224, 48, 224, 144, PALETTE.line) +
        line(84, 144, 118, 172, PALETTE.line) +
        line(118, 172, 224, 144, PALETTE.line) +
        dashedLine(84, 144, 224, 144, PALETTE.aux) +
        rightAngleMark(118, 172, -34, -28, 106, -28, 8) +
        tickMark(84, 48, 154, 48, 1) +
        tickMark(154, 48, 224, 48, 1) +
        line(118, 172, 154, 48, PALETTE.amber, 2.2) +
        pointDot(154, 48, PALETTE.amber) +
        label(118, 188, 'A') +
        label(70, 146, 'B') +
        label(238, 146, 'C') +
        label(118, 90, 'D') +
        label(70, 46, 'E') +
        label(238, 46, 'F') +
        label(154, 34, 'M', { color: PALETTE.amber }) +
        label(86, 166, valLabel(ab), { color: PALETTE.line, size: 11 }) +
        label(242, 96, valLabel(L), { color: PALETTE.line, size: 11 }) +
        label(156, 112, valLabel(am), { color: PALETTE.amber, size: 11 }),
        'Prisma triangular recto ABC-DEF con punto medio M en EF'
      );
    },

    esp_ortoedro_piramide(d = {}) {
      const a = d.a ?? 'a';
      const b = d.b ?? 'b';
      const h = d.h ?? 'h';
      return wrapSvg(
        poly([[96, 86], [224, 86], [224, 178], [96, 178]], PALETTE.line, 'none') +
        line(96, 86, 142, 54) +
        line(224, 86, 270, 54) +
        line(224, 178, 270, 146) +
        line(142, 54, 270, 54) +
        line(270, 54, 270, 146) +
        dashedLine(96, 178, 142, 146) +
        dashedLine(142, 146, 142, 54) +
        dashedLine(142, 146, 270, 146) +
        poly([[183, 70], [96, 178], [224, 178]], PALETTE.amber, PALETTE.shade, 2) +
        line(183, 70, 270, 146, PALETTE.amber, 1.8) +
        label(160, 192, valLabel(a), { color: PALETTE.line }) +
        label(258, 168, valLabel(b), { color: PALETTE.line }) +
        label(80, 132, valLabel(h), { color: PALETTE.line }),
        'Pirámide inscrita en un ortoedro'
      );
    },

    esp_piramide_apotema_perp(d = {}) {
      const a = d.a ?? 'a';
      const h = d.h ?? 'h';
      const ap = d.ap ?? 'ap';
      return wrapSvg(
        poly([[92, 174], [220, 174], [268, 140], [140, 140]], PALETTE.line, PALETTE.shadeBlue) +
        line(180, 38, 92, 174, PALETTE.line) +
        line(180, 38, 220, 174, PALETTE.line) +
        line(180, 38, 268, 140, PALETTE.line) +
        dashedLine(180, 38, 140, 140, PALETTE.aux) +
        dashedLine(180, 38, 180, 157, PALETTE.green) +
        line(180, 38, 244, 157, PALETTE.amber, 2) +
        dashedLine(180, 157, 244, 157, PALETTE.green) +
        rightAngleMark(180, 157, 1, 0, 0, -1, 9) +
        pointDot(180, 38) +
        label(156, 190, valLabel(a), { color: PALETTE.line }) +
        label(168, 112, valLabel(h), { color: PALETTE.green }) +
        label(226, 98, valLabel(ap), { color: PALETTE.amber }),
        'Pirámide regular con altura y apotema'
      );
    },

    esp_piramide_semiesfera(d = {}) {
      const hLbl = d.r ?? 'h = R';
      const R = d.R ?? 'R';
      return wrapSvg(
        `<path d="M 88.0 152.0 A 92.0 92.0 0 0 1 272.0 152.0" fill="${PALETTE.shadeBlue}" stroke="${PALETTE.line}" stroke-width="2"/>` +
        `<path d="M 88.0 152.0 A 92.0 26.0 0 0 1 272.0 152.0" fill="none" stroke="${PALETTE.aux}" stroke-dasharray="4 4" stroke-width="1.4"/>` +
        `<path d="M 88.0 152.0 A 92.0 26.0 0 0 0 272.0 152.0" fill="none" stroke="${PALETTE.line}" stroke-width="1.8"/>` +
        poly([[116, 168], [244, 168], [180, 128]], PALETTE.amber, PALETTE.shade, 1.8) +
        line(180, 60, 116, 168, PALETTE.amber, 2) +
        line(180, 60, 244, 168, PALETTE.amber, 2) +
        dashedLine(180, 60, 180, 128, PALETTE.amber) +
        dashedLine(180, 60, 180, 152, PALETTE.green) +
        dashedLine(180, 152, 272, 152, PALETTE.accent) +
        rightAngleMark(180, 152, 1, 0, 0, -1, 8) +
        pointDot(180, 60, PALETTE.amber) +
        pointDot(180, 152, PALETTE.green) +
        label(180, 46, 'V') +
        label(104, 174, 'A') +
        label(256, 174, 'B') +
        label(180, 116, 'C') +
        label(166, 154, 'O', { color: PALETTE.green }) +
        label(162, 98, valLabel(hLbl), { color: PALETTE.green, size: 11 }) +
        label(228, 144, valLabel(R), { color: PALETTE.accent, size: 11 }),
        'Pirámide triangular regular V-ABC inscrita en semiesfera'
      );
    },
  };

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
      return false;
    }
    const svg = BUILDERS[diagram.type](diagram.data || {});
    container.innerHTML = svg;
    if (container.classList) container.classList.remove('hidden');
    return true;
  }

  GeoApp.problemDiagrams = {
    render,
    has,
    listTypes,
  };
})();
