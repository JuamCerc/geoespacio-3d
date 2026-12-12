(function () {
  const GeoApp = window.GeoApp;
  if (!GeoApp) return;

  const SHEET_FORMATS = {
    a4: { label: 'A4 Vertical', w: 794, h: 1123 },
    notebook: { label: 'Libreta (B5)', w: 760, h: 1026 },
    a4_land: { label: 'A4 Horizontal', w: 1123, h: 794 },
  };

  const NOTE_COLORS = [
    { id: 'ink', darkHex: '#f1f5f9', lightHex: '#1e293b' },
    { id: 'blue', darkHex: '#38bdf8', lightHex: '#2563eb' },
    { id: 'red', darkHex: '#fb7185', lightHex: '#e11d48' },
    { id: 'green', darkHex: '#34d399', lightHex: '#059669' },
    { id: 'amber', darkHex: '#fbbf24', lightHex: '#d97706' },
    { id: 'purple', darkHex: '#c084fc', lightHex: '#7c3aed' },
  ];

  const QUICK_COLORS = ['ink', 'blue', 'red', 'green'];
  const LASSO_COLOR_CYCLE = ['ink', 'blue', 'red', 'green', 'amber'];
  const FORMULA_COLOR_CYCLE = ['blue', 'ink', 'red', 'green', 'amber', 'purple'];
  const isSvgSnapshot = (s) => Boolean(s && (s.kind === 'vector' || s.kind === 'formula'));

  const PEN_PRESETS = [
    { label: 'F', size: 1.8, title: 'Grosor fino (1.8)' },
    { label: 'M', size: 2.8, title: 'Grosor medio (2.8)' },
    { label: 'G', size: 4.5, title: 'Grosor grueso (4.5)' },
  ];

  function getPenPresetIndex(size) {
    return size <= 2.3 ? 0 : size <= 3.65 ? 1 : 2;
  }

  function snapLineEndpointAngle(x1, y1, x2, y2, tolDeg = 6) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1e-3) return { x: x2, y: y2, snapped: false, deg: 0 };
    const ang = Math.atan2(dy, dx);
    const step = Math.PI / 4;
    const nearest = Math.round(ang / step) * step;
    const tolRad = (tolDeg * Math.PI) / 180;
    if (Math.abs(ang - nearest) < tolRad) {
      const deg = ((Math.round((nearest * 180) / Math.PI) % 360) + 360) % 360;
      return {
        x: x1 + Math.cos(nearest) * len,
        y: y1 + Math.sin(nearest) * len,
        snapped: true,
        deg,
      };
    }
    return { x: x2, y: y2, snapped: false, deg: 0 };
  }


  const getStabilizerLabel = (v) => (v <= 0 ? 'Libre' : v <= 35 ? 'Suave' : v <= 70 ? 'Caligráfico' : 'Preciso');

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, lenSq = dx * dx + dy * dy;
    if (lenSq <= 1e-8) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function ensureStrokeBounds(stroke, force = false) {
    if (!stroke) return null;
    if (!force && stroke._bb) return stroke._bb;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    if (stroke.kind === 'freehand' || (!stroke.kind && Array.isArray(stroke.points))) {
      const pts = stroke.points;
      if (!pts || !pts.length) return null;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
    } else if (stroke.kind === 'shape') {
      if (stroke.shape === 'polygon' && Array.isArray(stroke.vertices) && stroke.vertices.length >= 3) {
        const v = stroke.vertices;
        for (let i = 0; i < v.length; i++) {
          if (v[i].x < minX) minX = v[i].x;
          if (v[i].y < minY) minY = v[i].y;
          if (v[i].x > maxX) maxX = v[i].x;
          if (v[i].y > maxY) maxY = v[i].y;
        }
      } else {
        minX = Math.min(stroke.x1, stroke.x2);
        maxX = Math.max(stroke.x1, stroke.x2);
        minY = Math.min(stroke.y1, stroke.y2);
        maxY = Math.max(stroke.y1, stroke.y2);
      }
    } else {
      return null;
    }
    if (!Number.isFinite(minX)) return null;
    stroke._bb = { minX, minY, maxX, maxY };
    return stroke._bb;
  }

  function hitTestStroke(stroke, wx, wy, tol) {
    if (stroke.tool === 'area_eraser') return false;
    const halfW = (stroke.width ?? stroke.size ?? 2) / 2;
    const bb = ensureStrokeBounds(stroke);
    if (bb) {
      const pad = tol + halfW + (stroke.kind === 'shape' && stroke.shape === 'circle' ? 5 : 0);
      if (wx < bb.minX - pad || wx > bb.maxX + pad || wy < bb.minY - pad || wy > bb.maxY + pad) {
        return false;
      }
    }
    if (stroke.kind === 'freehand' || (!stroke.kind && Array.isArray(stroke.points))) {

      const pts = stroke.points;
      if (!pts || !pts.length) return false;
      if (pts.length === 1) return Math.hypot(wx - pts[0].x, wy - pts[0].y) <= tol + halfW;
      for (let i = 0; i < pts.length - 1; i++) {
        if (distToSegment(wx, wy, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y) <= tol + halfW) return true;
      }
      return false;
    }
    if (stroke.kind === 'shape') {
      const { x1, y1, x2, y2, shape } = stroke, t = tol + halfW;

      if (shape === 'line') return distToSegment(wx, wy, x1, y1, x2, y2) <= t;
      if (shape === 'rect') {
        return (
          distToSegment(wx, wy, x1, y1, x2, y1) <= t ||
          distToSegment(wx, wy, x2, y1, x2, y2) <= t ||
          distToSegment(wx, wy, x2, y2, x1, y2) <= t ||
          distToSegment(wx, wy, x1, y2, x1, y1) <= t
        );
      }
      if (shape === 'triangle') {
        const mx = (x1 + x2) / 2;
        return (
          distToSegment(wx, wy, mx, y1, x2, y2) <= t ||
          distToSegment(wx, wy, x2, y2, x1, y2) <= t ||
          distToSegment(wx, wy, x1, y2, mx, y1) <= t
        );
      }
            if (shape === 'circle') {
        const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, rx = Math.abs(x2 - x1) / 2, ry = Math.abs(y2 - y1) / 2;
        return rx < 1 || ry < 1
          ? Math.hypot(wx - cx, wy - cy) <= t
          : Math.abs(Math.hypot((wx - cx) / rx, (wy - cy) / ry) - 1) * Math.min(rx, ry) <= t + 5;
      }
      if (shape === 'polygon' && Array.isArray(stroke.vertices) && stroke.vertices.length >= 3) {
        const v = stroke.vertices;
        for (let i = 0; i < v.length; i++) {
          const a = v[i], b = v[(i + 1) % v.length];
          if (distToSegment(wx, wy, a.x, a.y, b.x, b.y) <= t) return true;
        }
        return false;
      }
    }
    return false;
  }


  function smoothStrokePoints(points, stabilization) {
    if (!points || points.length < 3 || !Number.isFinite(stabilization) || stabilization <= 0) return points;
    const radius = stabilization > 70 ? 3 : stabilization > 35 ? 2 : 1;
    const blend = Math.max(0, Math.min(1, stabilization / 100));
    const out = [points[0]];
    for (let i = 1; i < points.length - 1; i++) {
      let sx = 0, sy = 0, sp = 0, wSum = 0;
      for (let k = -radius; k <= radius; k++) {
        const p = points[Math.max(0, Math.min(points.length - 1, i + k))];
        if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
        const w = radius + 1 - Math.abs(k);
        sx += p.x * w;
        sy += p.y * w;
        sp += (Number.isFinite(p.pScale) ? p.pScale : 1) * w;
        wSum += w;
      }
      if (wSum <= 0) {
        out.push(points[i]);
        continue;
      }
      const nx = points[i].x * (1 - blend) + (sx / wSum) * blend;
      const ny = points[i].y * (1 - blend) + (sy / wSum) * blend;
      const np = (Number.isFinite(points[i].pScale) ? points[i].pScale : 1) * (1 - blend) + (sp / wSum) * blend;
      out.push({
        x: Number.isFinite(nx) ? nx : points[i].x,
        y: Number.isFinite(ny) ? ny : points[i].y,
        pScale: Number.isFinite(np) ? Math.max(0.4, Math.min(2, np)) : 1,
      });
    }
           out.push(points[points.length - 1]);
    return out;
  }

  const MAX_HISTORY = 40;

  function pointInPolygon(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].x, yi = poly[i].y;
      const xj = poly[j].x, yj = poly[j].y;
      const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function getStrokeTestPoints(stroke) {
    if (!stroke || stroke.tool === 'area_eraser') return [];
    if (stroke.kind === 'freehand' || (!stroke.kind && Array.isArray(stroke.points))) {
      const pts = Array.isArray(stroke.points) ? stroke.points : [];
      if (pts.length === 2) {
        return [pts[0], { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 }, pts[1]];
      }
      return pts;
    }
        if (stroke.kind === 'shape') {
      if (stroke.shape === 'polygon' && Array.isArray(stroke.vertices) && stroke.vertices.length >= 3) {
        const v = stroke.vertices, out = [];
        for (let i = 0; i < v.length; i++) {
          const a = v[i], b = v[(i + 1) % v.length];
          out.push(a, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
        }
        return out;
      }
      const { x1, y1, x2, y2, shape } = stroke;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      if (shape === 'line') return [{ x: x1, y: y1 }, { x: mx, y: my }, { x: x2, y: y2 }];
      if (shape === 'triangle') return [{ x: mx, y: y1 }, { x: x2, y: y2 }, { x: x1, y: y2 }, { x: mx, y: (y1 + y2 * 2) / 3 }];
      return [
        { x: x1, y: y1 }, { x: x2, y: y1 },
        { x: x2, y: y2 }, { x: x1, y: y2 },
        { x: mx, y: my },
      ];
    }
    return [];
  }

  function isStrokeInPolygon(stroke, poly) {
    const pts = getStrokeTestPoints(stroke);
    if (!pts.length) return false;
    let inside = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pointInPolygon(pts[i].x, pts[i].y, poly)) inside++;
    }
    return inside > 0 && inside >= Math.ceil(pts.length * 0.5);
  }

  function resamplePath(pts, n) {
    if (!pts || pts.length < 2) return pts || [];
    const cum = [0];
    for (let i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    }
    const total = cum[cum.length - 1];
    if (total < 1e-6) return [pts[0]];
    const out = [];
    let seg = 0;
    for (let k = 0; k < n; k++) {
      const target = (k / (n - 1)) * total;
      while (seg < cum.length - 2 && cum[seg + 1] < target) seg++;
      const segLen = cum[seg + 1] - cum[seg];
      const t = segLen > 1e-6 ? (target - cum[seg]) / segLen : 0;
      out.push({
        x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * t,
        y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * t,
      });
    }
    return out;
  }

  function recognizeGeometricShape(pts) {
    if (!pts || pts.length < 2) return null;
    const start = pts[0], end = pts[pts.length - 1];
    let pathLen = 0, minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      if (i > 0) pathLen += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y);
    }
    const bw = maxX - minX, bh = maxY - minY, diag = Math.hypot(bw, bh);
    const endDist = Math.hypot(end.x - start.x, end.y - start.y);
    if (pathLen < 14 || diag < 10) return null;

    let maxLineDev = 0;
    for (let i = 0; i < pts.length; i++) {
      const d = distToSegment(pts[i].x, pts[i].y, start.x, start.y, end.x, end.y);
      if (d > maxLineDev) maxLineDev = d;
    }
    if (endDist >= 10 && pathLen / endDist < 1.25 && maxLineDev <= Math.max(10, endDist * 0.14)) {
      return { shape: 'line', label: 'Línea recta', x1: start.x, y1: start.y, x2: end.x, y2: end.y };
    }

    const isClosed = endDist <= Math.max(42, diag * 0.45) && pathLen >= diag * 1.55;
    if (isClosed && bw > 10 && bh > 10) {
      const rp = resamplePath(pts, 36);
      let rMinX = Infinity, rMaxX = -Infinity, rMinY = Infinity, rMaxY = -Infinity;
      for (let i = 0; i < rp.length; i++) {
        if (rp[i].x < rMinX) rMinX = rp[i].x;
        if (rp[i].x > rMaxX) rMaxX = rp[i].x;
        if (rp[i].y < rMinY) rMinY = rp[i].y;
        if (rp[i].y > rMaxY) rMaxY = rp[i].y;
      }
      const rbw = Math.max(1, rMaxX - rMinX), rbh = Math.max(1, rMaxY - rMinY);
      const rDiag = Math.hypot(rbw, rbh);
      const cx = (rMinX + rMaxX) / 2, cy = (rMinY + rMaxY) / 2;

      const candidates = [];

      // 1. Círculo o Elipse
      let rx = rbw / 2, ry = rbh / 2;
      const isCircle = Math.min(rx, ry) / Math.max(rx, ry) >= 0.80;
      if (isCircle) {
        const r = (rx + ry) / 2;
        rx = r;
        ry = r;
      }
      let eSum = 0;
      for (let i = 0; i < rp.length; i++) {
        const dx = rp[i].x - cx, dy = rp[i].y - cy;
        const nr = Math.hypot(dx / Math.max(1, rx), dy / Math.max(1, ry));
        eSum += nr > 1e-6 ? Math.abs(1 - 1 / nr) * Math.hypot(dx, dy) : Math.min(rx, ry);
      }
      candidates.push({
        shape: 'circle',
        label: isCircle ? 'Círculo' : 'Elipse',
        x1: cx - rx,
        y1: cy - ry,
        x2: cx + rx,
        y2: cy + ry,
        cx,
        cy,
        err: eSum / (rp.length * rDiag),
      });

      // 2. Triángulo (cualquier orientación)
      const tp = resamplePath(pts, 28);
      let bestArea = -1, triVerts = null;
      for (let i = 0; i < tp.length - 2; i++) {
        const a = tp[i];
        for (let j = i + 1; j < tp.length - 1; j++) {
          const b = tp[j];
          const abx = b.x - a.x, aby = b.y - a.y;
          for (let k = j + 1; k < tp.length; k++) {
            const c = tp[k];
            const area = Math.abs(abx * (c.y - a.y) - aby * (c.x - a.x)) * 0.5;
            if (area > bestArea) {
              bestArea = area;
              triVerts = [{ x: a.x, y: a.y }, { x: b.x, y: b.y }, { x: c.x, y: c.y }];
            }
          }
        }
      }
      if (triVerts && bestArea > rbw * rbh * 0.16) {
        let tSum = 0;
        const [v0, v1, v2] = triVerts;
        for (let i = 0; i < rp.length; i++) {
          const p = rp[i];
          tSum += Math.min(
            distToSegment(p.x, p.y, v0.x, v0.y, v1.x, v1.y),
            distToSegment(p.x, p.y, v1.x, v1.y, v2.x, v2.y),
            distToSegment(p.x, p.y, v2.x, v2.y, v0.x, v0.y)
          );
        }
        candidates.push({
          shape: 'polygon',
          label: 'Triángulo',
          vertices: triVerts,
          x1: rMinX,
          y1: rMinY,
          x2: rMaxX,
          y2: rMaxY,
          cx: (v0.x + v1.x + v2.x) / 3,
          cy: (v0.y + v1.y + v2.y) / 3,
          err: tSum / (rp.length * rDiag),
        });
      }

      // 3. Rectángulo / Cuadrado / Rombo (mejor caja orientada en pasos de 5°)
      let bestObbArea = Infinity, bestObb = null;
      for (let k = 0; k < 18; k++) {
        const ang = (k * 5 * Math.PI) / 180;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
        for (let i = 0; i < rp.length; i++) {
          const u = rp[i].x * ca + rp[i].y * sa;
          const v = -rp[i].x * sa + rp[i].y * ca;
          if (u < minU) minU = u;
          if (u > maxU) maxU = u;
          if (v < minV) minV = v;
          if (v > maxV) maxV = v;
        }
        const area = (maxU - minU) * (maxV - minV);
        if (area < bestObbArea) {
          bestObbArea = area;
          bestObb = { k, ca, sa, minU, maxU, minV, maxV };
        }
      }
      if (bestObb) {
        const axisAligned = bestObb.k <= 2 || bestObb.k >= 16;
        if (axisAligned) {
          const isSquare = Math.min(rbw, rbh) / Math.max(rbw, rbh) >= 0.84;
          const rw = isSquare ? (rbw + rbh) / 2 : rbw;
          const rh = isSquare ? (rbw + rbh) / 2 : rbh;
          const rx1 = cx - rw / 2, ry1 = cy - rh / 2, rx2 = cx + rw / 2, ry2 = cy + rh / 2;
          let rSum = 0;
          for (let i = 0; i < rp.length; i++) {
            const p = rp[i];
            rSum += Math.min(
              distToSegment(p.x, p.y, rx1, ry1, rx2, ry1),
              distToSegment(p.x, p.y, rx2, ry1, rx2, ry2),
              distToSegment(p.x, p.y, rx2, ry2, rx1, ry2),
              distToSegment(p.x, p.y, rx1, ry2, rx1, ry1)
            );
          }
          candidates.push({
            shape: 'rect',
            label: isSquare ? 'Cuadrado' : 'Rectángulo',
            x1: rx1,
            y1: ry1,
            x2: rx2,
            y2: ry2,
            cx,
            cy,
            err: rSum / (rp.length * rDiag),
          });
        } else {
          const { ca, sa } = bestObb;
          let { minU, maxU, minV, maxV } = bestObb;
          const uw = maxU - minU, vh = maxV - minV;
          const isDiamond = Math.min(uw, vh) / Math.max(uw, vh) >= 0.84;
          if (isDiamond) {
            const s = (uw + vh) / 2, cu = (minU + maxU) / 2, cv = (minV + maxV) / 2;
            minU = cu - s / 2; maxU = cu + s / 2;
            minV = cv - s / 2; maxV = cv + s / 2;
          }
          const toXY = (u, v) => ({ x: u * ca - v * sa, y: u * sa + v * ca });
          const quad = [toXY(minU, minV), toXY(maxU, minV), toXY(maxU, maxV), toXY(minU, maxV)];
          let qSum = 0;
          for (let i = 0; i < rp.length; i++) {
            const p = rp[i];
            qSum += Math.min(
              distToSegment(p.x, p.y, quad[0].x, quad[0].y, quad[1].x, quad[1].y),
              distToSegment(p.x, p.y, quad[1].x, quad[1].y, quad[2].x, quad[2].y),
              distToSegment(p.x, p.y, quad[2].x, quad[2].y, quad[3].x, quad[3].y),
              distToSegment(p.x, p.y, quad[3].x, quad[3].y, quad[0].x, quad[0].y)
            );
          }
          candidates.push({
            shape: 'polygon',
            label: isDiamond ? 'Rombo' : 'Rectángulo',
            vertices: quad,
            x1: rMinX,
            y1: rMinY,
            x2: rMaxX,
            y2: rMaxY,
            cx: (quad[0].x + quad[2].x) / 2,
            cy: (quad[0].y + quad[2].y) / 2,
            err: qSum / (rp.length * rDiag),
          });
        }
      }

      candidates.sort((a, b) => a.err - b.err);
      if (candidates.length && candidates[0].err <= 0.14) return candidates[0];
    }

    if (endDist >= 8) {
      return { shape: 'line', label: 'Línea recta', x1: start.x, y1: start.y, x2: end.x, y2: end.y };
    }
    return null;
  }

  function cloneStrokes(strokes) {
    if (!Array.isArray(strokes)) return [];
    return strokes.map((s) => ({
      ...s,
      points: Array.isArray(s.points) ? s.points.map((p) => ({ ...p })) : s.points,
      vertices: Array.isArray(s.vertices) ? s.vertices.map((v) => ({ ...v })) : s.vertices,
      _bb: s._bb ? { ...s._bb } : undefined,
    }));
  }


  function capturePageState(pg) {
    return {
      strokes: Array.isArray(pg && pg.strokes) ? pg.strokes.slice() : [],
      snapshots: getPageSnapshots(pg).map((s) => ({ ...s })),
    };
  }



    function pushUndoState(pg, prevState) {
    const stack = Array.isArray(pg.undoStack) ? pg.undoStack : [];
    const next = [...stack, prevState];
    return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
  }

  const TEMPLATE_CYCLE = ['blank', 'grid', 'dots', 'ruled', 'plain'];

  const TEMPLATE_META = {
    blank: {
      label: 'Liso',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/></svg>',
    },
    grid: {
      label: 'Cuadrícula matemática',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
    },
    ruled: {
      label: 'Rayado',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h8"/></svg>',
    },
    plain: {
      label: 'Liso',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/></svg>',
    },
    dots: {
      label: 'Puntos (Dotted)',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="6" cy="6" r="1.5"/><circle cx="12" cy="6" r="1.5"/><circle cx="18" cy="6" r="1.5"/><circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/><circle cx="6" cy="18" r="1.5"/><circle cx="12" cy="18" r="1.5"/><circle cx="18" cy="18" r="1.5"/></svg>',
    },
  };

  const st = {
    pages: [{ id: 1, strokes: [], undoStack: [], redoStack: [], snapshots: [], template: 'grid' }],

    currentPageIdx: 0,




    tool: 'pen',
    eraserMode: 'stroke_eraser',
    shapeMode: 'line',
    colorId: 'ink',
    penSize: 2.6,
    highlighterSize: 18,
    stabilization: 45,
    sheetFormat: 'a4',
    template: 'grid',
    zoomMode: 'fit',
        penOnly: true,
    dashed: false,
    openPopover: null,
    deskWidth: 640,
    snapshotToastTimer: null,
    selectedSnapId: null,

    toolbarDock: (() => {
      try {
        const d = localStorage.getItem('geo_nb_dock') || 'top';
        return ['top', 'bottom', 'left', 'right'].includes(d) ? d : 'top';
      } catch {
        return 'top';
      }
    })(),
    toolbarFreePos: null,
    toolbarCollapsed: false,

    toolbarCompact: (() => { try { return localStorage.getItem('geo_nb_compact') === '1'; } catch { return false; } })(),
    toolbarNarrow: false,
  };


  const view = { scale: 1, x: 0, y: 0 };
  const touchPts = new Map();
  let isPinching = false;
  let pinchPrev = null;
  let oneFingerPan = null;

    let activeStroke = null;
  let snapDrag = null;
  let holdTimer = null;
  let holdAnchorClient = null;
  let tapGesture = null;
  let erasePreState = null;
  let lassoPath = null;
  const lassoSelectedIds = new Set();
  let lassoBounds = null;
  let lassoDrag = null;



  let activePointerId = null;
  let lastPenActivityTs = 0;
  const PEN_PALM_GUARD_MS = 500;
  let activePointerType = null;
  let emaPoint = null;
  let smoothPressure = 0.5;
  let prevMid = null;
  let liveRect = null;
  let liveCtx = null;
  let liveScaleX = 0;
  let liveScaleY = 0;
  let liveDpr = 0;
    let inkZoomTimer = null;
  let autoSaveTimer = null;
  let hasUserEdit = false;
  const snapshotCache = new Map();
  const dom = {};

  const NotebookStorage = (() => {
    const DB_NAME = 'geo_espacio_notebook_db';
    const STORE_NAME = 'notebook';
    const RECORD_KEY = 'current';
    let dbPromise = null;

    function openDb() {
      if (dbPromise) return dbPromise;
      dbPromise = new Promise((resolve, reject) => {
        try {
          if (typeof window === 'undefined' || !window.indexedDB) {
            reject(new Error('IndexedDB no disponible'));
            return;
          }
          const req = window.indexedDB.open(DB_NAME, 1);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
              db.createObjectStore(STORE_NAME);
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error || new Error('Error abriendo IndexedDB'));
        } catch (err) {
          reject(err);
        }
      }).catch(() => {
        dbPromise = null;
        return null;
      });
      return dbPromise;
    }

    async function save(payload) {
      try {
        const db = await openDb();
        if (!db) return false;
        return await new Promise((resolve) => {
          try {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).put(payload, RECORD_KEY);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
            tx.onabort = () => resolve(false);
          } catch {
            resolve(false);
          }
        });
      } catch {
        return false;
      }
    }

    async function load() {
      try {
        const db = await openDb();
        if (!db) return null;
        return await new Promise((resolve) => {
          try {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => resolve(null);
          } catch {
            resolve(null);
          }
        });
      } catch {
        return null;
      }
    }

    return { save, load };
  })();

  function setAutoSaveStatus(text) {
    if (dom.autoSaveStatus) dom.autoSaveStatus.textContent = text;
  }

  function serializeNotebook() {
    return {
      version: 1,
      savedAt: Date.now(),
      currentPageIdx: st.currentPageIdx,
      sheetFormat: st.sheetFormat,
      pages: st.pages.map((pg, idx) => ({
        id: pg && pg.id !== undefined ? pg.id : idx + 1,
        template: (pg && pg.template) || st.template || 'grid',
        strokes: Array.isArray(pg && pg.strokes)
          ? pg.strokes.map((s) => {
              const clean = { ...s };
              delete clean._bb;
              delete clean.snapEdit;
              return clean;
            })
          : [],
        snapshots: getPageSnapshots(pg).map((s) => ({ ...s })),
      })),
    };
  }

  function scheduleAutoSave() {
    hasUserEdit = true;
    if (autoSaveTimer !== null) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => {
      autoSaveTimer = null;
      NotebookStorage.save(serializeNotebook()).then((ok) => {
        if (ok) setAutoSaveStatus('Guardado ✓');
      });
    }, 650);
  }

  function restoreNotebookData(data, { persist = false } = {}) {
    if (!data || !Array.isArray(data.pages) || !data.pages.length) return false;
    cancelLassoDrag(false);
    clearLassoSelection();
    cancelSnapDrag();
    st.selectedSnapId = null;
    if (data.sheetFormat && SHEET_FORMATS[data.sheetFormat]) {
      st.sheetFormat = data.sheetFormat;
    }
    st.pages = data.pages.map((pg, idx) => {
      const strokes = Array.isArray(pg && pg.strokes) ? cloneStrokes(pg.strokes) : [];
      for (let i = 0; i < strokes.length; i++) ensureStrokeBounds(strokes[i], true);
      const snapshots = Array.isArray(pg && pg.snapshots) ? pg.snapshots.map((s) => ({ ...s })) : [];
      return {
        id: pg && pg.id !== undefined ? pg.id : Date.now() + idx,
        template: (pg && pg.template) || 'grid',
        strokes,
        snapshots,
        undoStack: [],
        redoStack: [],
      };
    });
    const nextIdx = Number.isInteger(data.currentPageIdx) ? data.currentPageIdx : 0;
    st.currentPageIdx = Math.max(0, Math.min(st.pages.length - 1, nextIdx));
    st.template = currentTemplate();

    st.pages.forEach((pg) => {
      getPageSnapshots(pg).forEach((s) => {
        if (s && s.kind !== 'vector' && s.kind !== 'formula' && s.url) ensureSnapshotLoaded(s.url);
      });
    });

    updateSheetDisplaySize();
    renderBaseSheet();
    updateToolbarUI();

    if (persist) {
      hasUserEdit = true;
      if (autoSaveTimer !== null) {
        clearTimeout(autoSaveTimer);
        autoSaveTimer = null;
      }
      NotebookStorage.save(serializeNotebook()).then((ok) => {
        setAutoSaveStatus(ok ? 'Guardado ✓' : 'Auto-guardado activo');
      });
    }
    return true;
  }

  function exportNotebookJSON() {
    const json = JSON.stringify(serializeNotebook());
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.download = `GeoEspacio_Cuaderno_${stamp}.json`;
    a.href = url;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }



  function clearLiveCache() {
    liveRect = null;
    liveCtx = null;
    liveScaleX = 0;
    liveScaleY = 0;
    liveDpr = 0;
  }

  function scheduleInkZoomRender() {
    if (inkZoomTimer !== null) clearTimeout(inkZoomTimer);
    inkZoomTimer = setTimeout(() => {
      inkZoomTimer = null;
      renderInkLayer();
    }, 120);
  }


  const currentPage = () => st.pages[st.currentPageIdx] || st.pages[0];
  const currentTemplate = () => (currentPage() && currentPage().template) || st.template || 'grid';
  const currentFormat = () => SHEET_FORMATS[st.sheetFormat] || SHEET_FORMATS.a4;

  function getPageSnapshots(pg) {
    if (!pg) return [];
    if (!Array.isArray(pg.snapshots)) pg.snapshots = [];
    return pg.snapshots;
  }

  function getSelectedSnap() {
    if (!st.selectedSnapId) return null;
    return getPageSnapshots(currentPage()).find((s) => s.id === st.selectedSnapId) || null;
  }


  const isShapeTool = (t) => t === 'line' || t === 'rect' || t === 'circle' || t === 'triangle';
  const isEraserTool = (t) => t === 'stroke_eraser' || t === 'area_eraser';

  function resolveColor(cId) {
    const found = NOTE_COLORS.find((c) => c.id === cId) || NOTE_COLORS[0];
    return GeoApp.state.darkMode ? found.darkHex : found.lightHex;
  }

        function applyViewTransform() {
    if (dom.sheetWrap) {
      dom.sheetWrap.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
    }
    if (dom.resetZoomBtn) {
      const atOrigin = Math.abs(view.scale - 1) < 0.001 && Math.abs(view.x) < 2 && Math.abs(view.y) < 2;
      dom.resetZoomBtn.classList.toggle('hidden', atOrigin);
    }
    const inv = 1 / Math.max(0.5, view.scale);
    if (dom.snapHandles) {
      Object.values(dom.snapHandles).forEach((h) => {
        h.style.transform = `translate(-50%, -50%) scale(${inv})`;
      });
    }
    if (dom.snapBar) {
      if (dom.snapOverlay && !dom.snapOverlay.classList.contains('hidden')) {
        updateSnapOverlay();
      } else {
        dom.snapBar.style.transform = `translateX(-50%) scale(${inv})`;
      }
    }
    if (dom.lassoBar) {
      dom.lassoBar.style.transform = `translateX(-50%) scale(${inv})`;
    }
    if (dom.lassoResizeHandle) {
      dom.lassoResizeHandle.style.transform = `translate(50%, 50%) scale(${inv})`;
    }
  }



  
    function resetView() {
    view.scale = 1;
    view.x = 0;
    view.y = 0;
    applyViewTransform();
    scheduleInkZoomRender();
  }
  
  function getPinchMetrics() {
    const pts = Array.from(touchPts.values());
    const a = pts[0],
      b = pts[1];
    return { dist: Math.hypot(b.x - a.x, b.y - a.y), midX: (a.x + b.x) / 2, midY: (a.y + b.y) / 2 };
  }
  
  function cancelTouchStroke() {
    if (activePointerType !== 'touch') return;
    if (dom.liveCanvas && activePointerId !== null) {
      try {
        if (dom.liveCanvas.hasPointerCapture && dom.liveCanvas.hasPointerCapture(activePointerId)) {
          dom.liveCanvas.releasePointerCapture(activePointerId);
        }
      } catch {}
    }
    clearHoldTimer();
    erasePreState = null;
    lassoPath = null;
    activeStroke = null;
    activePointerId = null;
    activePointerType = null;
    emaPoint = null;
    prevMid = null;
    clearLiveCache();
    clearLiveCanvas();
  }


  function computeLassoBounds() {
    if (!lassoSelectedIds.size) {
      lassoBounds = null;
      return null;
    }
    const strokes = (currentPage() && currentPage().strokes) || [];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    let found = 0;
    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[i];
      if (!lassoSelectedIds.has(s.id)) continue;
      const bb = ensureStrokeBounds(s);
      if (!bb) continue;
      found++;
      const pad = (s.width ?? s.size ?? 2) / 2 + 6;
      if (bb.minX - pad < minX) minX = bb.minX - pad;
      if (bb.minY - pad < minY) minY = bb.minY - pad;
      if (bb.maxX + pad > maxX) maxX = bb.maxX + pad;
      if (bb.maxY + pad > maxY) maxY = bb.maxY + pad;
    }

    if (!found || !Number.isFinite(minX)) {
      lassoSelectedIds.clear();
      lassoBounds = null;
      return null;
    }
    lassoBounds = { minX, minY, maxX, maxY };
    return lassoBounds;
  }

  function updateLassoOverlay() {
    if (!dom.lassoOverlay) return;
    if (!lassoBounds || !lassoSelectedIds.size) {
      dom.lassoOverlay.classList.add('hidden');
      return;
    }
    const fmtSpec = currentFormat();
    dom.lassoOverlay.classList.remove('hidden');
    dom.lassoOverlay.style.left = `${(lassoBounds.minX / fmtSpec.w) * 100}%`;
    dom.lassoOverlay.style.top = `${(lassoBounds.minY / fmtSpec.h) * 100}%`;
    dom.lassoOverlay.style.width = `${((lassoBounds.maxX - lassoBounds.minX) / fmtSpec.w) * 100}%`;
    dom.lassoOverlay.style.height = `${((lassoBounds.maxY - lassoBounds.minY) / fmtSpec.h) * 100}%`;
    
    const inv = 1 / Math.max(0.5, view.scale);
    if (dom.lassoBar) {
      const flipBelow = lassoBounds.minY < 44;
      dom.lassoBar.style.bottom = flipBelow ? 'auto' : 'calc(100% + 6px)';
      dom.lassoBar.style.top = flipBelow ? 'calc(100% + 6px)' : 'auto';
      dom.lassoBar.style.transformOrigin = flipBelow ? 'center top' : 'center bottom';
      dom.lassoBar.style.transform = `translateX(-50%) scale(${inv})`;
    }
    if (dom.lassoResizeHandle) {
      dom.lassoResizeHandle.style.transform = `translate(50%, 50%) scale(${inv})`;
    }

    if (dom.lassoColorDot) {
      const strokes = (currentPage() && currentPage().strokes) || [];
      const first = strokes.find((s) => lassoSelectedIds.has(s.id));
      dom.lassoColorDot.style.backgroundColor = resolveColor((first && first.colorId) || 'ink');
    }
  }
  
  function duplicateLassoSelection() {
    if (!lassoSelectedIds.size) return;
    const page = currentPage();
    const strokes = (page && page.strokes) || [];
    const selected = strokes.filter((s) => lassoSelectedIds.has(s.id));
    if (!selected.length) return;
    
    const prevState = capturePageState(page);
    const dx = 18,
      dy = 18;
    const clones = cloneStrokes(selected).map((s, idx) => {
      s.id = Date.now() + Math.random() + idx * 0.001;
      if (Array.isArray(s.points)) {
        for (let i = 0; i < s.points.length; i++) {
          s.points[i].x += dx;
          s.points[i].y += dy;
        }
      }
      if (s.kind === 'shape') {
        s.x1 += dx;
        s.y1 += dy;
        s.x2 += dx;
        s.y2 += dy;
        if (Array.isArray(s.vertices)) {
          for (let i = 0; i < s.vertices.length; i++) {
            s.vertices[i].x += dx;
            s.vertices[i].y += dy;
          }
        }
      }
      if (s._bb) {
        s._bb.minX += dx;
        s._bb.maxX += dx;
        s._bb.minY += dy;
        s._bb.maxY += dy;
      } else {
        ensureStrokeBounds(s, true);
      }
      return s;
    });

    
    lassoSelectedIds.clear();
    clones.forEach((c) => lassoSelectedIds.add(c.id));
    
    mutateCurrentPage((pg) => ({
      ...pg,
      undoStack: pushUndoState(pg, prevState),
      strokes: [...pg.strokes, ...clones],
      redoStack: [],
    }));
    computeLassoBounds();
    updateLassoOverlay();
  }
  
  function cycleLassoColor() {
    if (!lassoSelectedIds.size) return;
    const page = currentPage();
    const strokes = (page && page.strokes) || [];
    const first = strokes.find((s) => lassoSelectedIds.has(s.id));
    if (!first) return;
    
    const curIdx = LASSO_COLOR_CYCLE.indexOf(first.colorId || 'ink');
    const nextColorId = LASSO_COLOR_CYCLE[(curIdx + 1) % LASSO_COLOR_CYCLE.length];
    const nextHex = resolveColor(nextColorId);
    const prevState = capturePageState(page);
    
    const nextStrokes = strokes.map((s) =>
      lassoSelectedIds.has(s.id) ? { ...s, colorId: nextColorId, color: nextHex } : s
    );
    
    mutateCurrentPage((pg) => ({
      ...pg,
      undoStack: pushUndoState(pg, prevState),
      strokes: nextStrokes,
      redoStack: [],
    }));
    updateLassoOverlay();
  }
  
  function deleteLassoSelection() {
    if (!lassoSelectedIds.size) return;
    const page = currentPage();
    const strokes = (page && page.strokes) || [];
    const nextStrokes = strokes.filter((s) => !lassoSelectedIds.has(s.id));
    if (nextStrokes.length === strokes.length) return;
    
    const prevState = capturePageState(page);
    clearLassoSelection();
    mutateCurrentPage((pg) => ({
      ...pg,
      undoStack: pushUndoState(pg, prevState),
      strokes: nextStrokes,
      redoStack: [],
    }));
  }

  function clearLassoSelection() {
    lassoSelectedIds.clear();
    lassoBounds = null;
    lassoPath = null;
    updateLassoOverlay();
  }

  function cancelLassoDrag(touchOnly = false) {
    if (!lassoDrag) return;
    if (touchOnly && lassoDrag.pointerType !== 'touch') return;
    if (dom.liveCanvas && lassoDrag.pointerId !== null) {
      try {
        if (dom.liveCanvas.hasPointerCapture && dom.liveCanvas.hasPointerCapture(lassoDrag.pointerId)) {
          dom.liveCanvas.releasePointerCapture(lassoDrag.pointerId);
        }
      } catch {}
    }
     if (touchOnly && lassoDrag.moved && lassoDrag.preState) {
      currentPage().strokes = lassoDrag.preState.strokes.slice();
      computeLassoBounds();
      renderInkLayer();
      updateLassoOverlay();
    }

    lassoDrag = null;
  }

  function isInsideLassoBounds(pt) {
    return Boolean(
      lassoBounds &&
      lassoSelectedIds.size &&
      pt.x >= lassoBounds.minX &&
      pt.x <= lassoBounds.maxX &&
      pt.y >= lassoBounds.minY &&
      pt.y <= lassoBounds.maxY
    );
  }

  function drawLassoContour(poly) {
    clearLiveCanvas();
    const live = dom.liveCanvas;
    if (!live || !poly || poly.length < 2) return;
    const dpr = live.width / currentFormat().w;
    if (!Number.isFinite(dpr) || dpr <= 0) return;
    const ctx = live.getContext('2d');
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = '#8b5cf6';
    ctx.fillStyle = 'rgba(139, 92, 246, 0.08)';
    ctx.lineWidth = Math.max(1.2, 1.8 / Math.max(1, view.scale));
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function updateLassoDrag(e) {
    if (!lassoDrag) return;
    const pt = toPageCoords(e.clientX, e.clientY);
    if (!pt) return;
    const dx = pt.x - lassoDrag.prevPt.x;
    const dy = pt.y - lassoDrag.prevPt.y;
    if (Math.abs(dx) < 1e-4 && Math.abs(dy) < 1e-4) return;
    lassoDrag.prevPt = pt;
    lassoDrag.moved = true;

    const strokes = currentPage().strokes || [];
    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[i];
      if (!lassoSelectedIds.has(s.id)) continue;
      if (Array.isArray(s.points)) {
        for (let j = 0; j < s.points.length; j++) {
          s.points[j].x += dx;
          s.points[j].y += dy;
        }
      }
           if (s.kind === 'shape') {
        s.x1 += dx;
        s.y1 += dy;
        s.x2 += dx;
        s.y2 += dy;
        if (Array.isArray(s.vertices)) {
          for (let j = 0; j < s.vertices.length; j++) {
            s.vertices[j].x += dx;
            s.vertices[j].y += dy;
          }
        }
      }
      if (s._bb) {
        s._bb.minX += dx;
        s._bb.maxX += dx;
        s._bb.minY += dy;
        s._bb.maxY += dy;
      } else {
        ensureStrokeBounds(s, true);
      }
    }
    if (lassoBounds) {
      lassoBounds.minX += dx;
      lassoBounds.maxX += dx;
      lassoBounds.minY += dy;
      lassoBounds.maxY += dy;
    }
    renderInkLayer();
    updateLassoOverlay();
  }

  
  function cancelSnapDrag() {


    if (!snapDrag) return;
    if (dom.liveCanvas && snapDrag.pointerId !== null) {
      try {
        if (dom.liveCanvas.hasPointerCapture && dom.liveCanvas.hasPointerCapture(snapDrag.pointerId)) {
          dom.liveCanvas.releasePointerCapture(snapDrag.pointerId);
        }
      } catch {}
    }
    snapDrag = null;
  }
  
      function ensureSnapshotRect(snap, img) {
      if (!snap) return null;
      const fmtSpec = currentFormat();
      if (snap.kind === 'formula') {
        if (!Number.isFinite(snap.w) || snap.w <= 0) snap.w = 270;
        if (!Number.isFinite(snap.h) || snap.h <= 0) snap.h = 74;
        if (!Number.isFinite(snap.x) || !Number.isFinite(snap.y)) {
          const minX = 12;
          const minY = 24;
          const maxX = Math.max(minX, fmtSpec.w - snap.w - 12);
          const maxY = Math.max(minY, fmtSpec.h - snap.h - 12);
          let bx = (fmtSpec.w - snap.w) / 2;
          let by = 38;
          const others = getPageSnapshots(currentPage()).filter(
            (s) => s && s !== snap && Number.isFinite(s.x) && Number.isFinite(s.y)
          );
          if (others.length) {
            const last = others[others.length - 1];
            bx = last.x + 28;
            by = last.y + 28;
            if (bx > maxX) bx = minX + ((bx - minX) % Math.max(1, maxX - minX));
            if (by > maxY) by = minY + ((by - minY) % Math.max(1, maxY - minY));
          }
          snap.x = Math.max(minX, Math.min(maxX, bx));
          snap.y = Math.max(minY, Math.min(maxY, by));
        }
        return snap;
      }
      const isVec = snap.kind === 'vector' && snap.data;
      const srcW = isVec ? snap.data.width : (img && img.width);
      const srcH = isVec ? snap.data.height : (img && img.height);
      if (!Number.isFinite(srcW) || !Number.isFinite(srcH) || srcW <= 0 || srcH <= 0) return null;

      const defaultSc = isVec ?
        Math.min((fmtSpec.w * 0.55) / srcW, (fmtSpec.h * 0.44) / srcH) :
        Math.min((fmtSpec.w * 0.78) / srcW, (fmtSpec.h * 0.46) / srcH);
    if (isVec && (!Number.isFinite(snap.refScale) || snap.refScale <= 0)) {
      snap.refScale = defaultSc;
    }
    if (!Number.isFinite(snap.x) || !Number.isFinite(snap.y) || !Number.isFinite(snap.w) || !Number.isFinite(snap.h) || snap.w <= 0 || snap.h <= 0) {
      snap.w = srcW * defaultSc;
      snap.h = srcH * defaultSc;
      let bx = (fmtSpec.w - snap.w) / 2;
      let by = 42;
      const others = getPageSnapshots(currentPage()).filter(
        (s) => s && s !== snap && Number.isFinite(s.x) && Number.isFinite(s.y)
      );
      if (others.length) {
        const last = others[others.length - 1];
        const minX = 12;
        const minY = 24;
        const maxX = Math.max(minX, fmtSpec.w - snap.w - 12);
        const maxY = Math.max(minY, fmtSpec.h - snap.h - 12);
        bx = last.x + 28;
        by = last.y + 28;
        if (bx > maxX) bx = minX + ((bx - minX) % Math.max(1, maxX - minX));
        if (by > maxY) by = minY + ((by - minY) % Math.max(1, maxY - minY));
        bx = Math.max(minX, Math.min(maxX, bx));
        by = Math.max(minY, Math.min(maxY, by));
      }
      snap.x = bx;
      snap.y = by;
    }

    return snap;
  }

    function syncSnapBarUI(snap) {
    if (!dom.snapBar || !snap) return;
    const isVec = snap.kind === 'vector';
    const isFormula = snap.kind === 'formula';
    const showVecWrap = isSvgSnapshot(snap);
    if (dom.snapBarLock) {
      dom.snapBarLock.textContent = snap.locked ? '🔒' : '🔓';
      dom.snapBarLock.title = snap.locked ? 'Desbloquear captura' : 'Bloquear captura para escribir encima';
    }
    if (dom.snapBarRefresh) {
      dom.snapBarRefresh.classList.toggle('hidden', !isVec);
    }
    if (dom.snapBarVecWrap) {
      dom.snapBarVecWrap.classList.toggle('hidden', !showVecWrap);
      dom.snapBarVecWrap.classList.toggle('flex', showVecWrap);
    }
    if (dom.snapBarStrokeWrap) dom.snapBarStrokeWrap.classList.toggle('hidden', !showVecWrap);
    if (dom.snapBarDotsWrap) dom.snapBarDotsWrap.classList.toggle('hidden', !isVec);
    if (dom.snapBarFills) dom.snapBarFills.classList.toggle('hidden', !showVecWrap);
    if (dom.snapBarFilterWrap) dom.snapBarFilterWrap.classList.toggle('hidden', !isVec);
    if (dom.snapBarFormulaColor) {
      dom.snapBarFormulaColor.classList.toggle('hidden', !isFormula);
      dom.snapBarFormulaColor.classList.toggle('flex', isFormula);
    }
    if (dom.snapBarFormulaEdit) {
      dom.snapBarFormulaEdit.classList.toggle('hidden', !isFormula);
    }
    if (!isVec && dom.snapFilterPop) {
      dom.snapFilterPop.classList.add('hidden');
    }
    if (showVecWrap) {
      const strokeVal = snap.strokeScale !== undefined ? snap.strokeScale : 1.0;
      const labelVal = snap.labelScale !== undefined ? snap.labelScale : 1.0;
      const showFills = snap.showFills !== false;
      if (dom.snapBarStroke && document.activeElement !== dom.snapBarStroke) {
        dom.snapBarStroke.value = String(strokeVal);
      }
      if (dom.snapBarLabelSize && document.activeElement !== dom.snapBarLabelSize) {
        dom.snapBarLabelSize.value = String(labelVal);
      }
      if (dom.snapBarFills) {
        dom.snapBarFills.textContent = isFormula ? 'Fondo' : 'Relleno';
        dom.snapBarFills.title = isFormula ? 'Alternar caja de fondo o texto transparente' : 'Mostrar u ocultar rellenos';
        dom.snapBarFills.className = `snap-bar-btn ${showFills ? 'bg-sky-500 text-white' : 'opacity-70 hover:bg-slate-500/15'}`;
      }
      if (dom.snapBarStrokeWrap) {
        const strokeEnabled = isVec || showFills;
        dom.snapBarStrokeWrap.style.opacity = strokeEnabled ? '1' : '0.4';
        dom.snapBarStrokeWrap.style.pointerEvents = strokeEnabled ? 'auto' : 'none';
      }
    }
    if (isFormula) {
      if (dom.snapBarLabelWrap) {
        dom.snapBarLabelWrap.style.opacity = '1';
        dom.snapBarLabelWrap.style.pointerEvents = 'auto';
      }
      if (dom.snapBarFormulaColorDot) {
        dom.snapBarFormulaColorDot.style.backgroundColor = resolveColor(snap.colorId || 'blue');
      }
    }
    if (isVec) {
      const dotVal = snap.dotScale !== undefined ? snap.dotScale : 0.65;
      const showLabels = snap.showLabels !== false;
      const showAngles = snap.showAngles !== false;
      const showMeasures = snap.showMeasures !== false;
      const showAreaVol = snap.showAreaVol !== false;
      const showVertices = snap.showVertices !== false;
      const showSrcFormula = snap.showSrcFormula !== false;
      const showSrcBuilder = snap.showSrcBuilder !== false;

      if (dom.snapBarDots && document.activeElement !== dom.snapBarDots) {
        dom.snapBarDots.value = String(dotVal);
      }
      if (dom.snapBarLabelWrap) {
        dom.snapBarLabelWrap.style.opacity = showLabels ? '1' : '0.4';
        dom.snapBarLabelWrap.style.pointerEvents = showLabels ? 'auto' : 'none';
      }

      if (dom.snapBarFilterBtn) {
        const popOpen = Boolean(dom.snapFilterPop && !dom.snapFilterPop.classList.contains('hidden'));
        const isFiltered = !showLabels || !showAngles || !showMeasures || !showAreaVol || !showVertices || !showSrcFormula || !showSrcBuilder;
        dom.snapBarFilterBtn.className = `snap-bar-btn ${popOpen || isFiltered ? 'bg-sky-500 text-white' : 'bg-slate-500/10 hover:bg-slate-500/20'}`;
      }
      if (dom.snapFilterPresets) {
        const isAll = showLabels && showAngles && showMeasures && showAreaVol && showVertices && showSrcFormula && showSrcBuilder;
        const isClean = showLabels && showAngles && showMeasures && !showAreaVol && !showVertices && showSrcFormula && showSrcBuilder;
        dom.snapFilterPresets.all.className = `px-2 py-1 rounded-lg text-[10px] font-semibold transition active:scale-95 ${isAll ? 'bg-sky-500 text-white' : 'bg-slate-500/10 hover:bg-slate-500/20'}`;
        dom.snapFilterPresets.clean.className = `px-2 py-1 rounded-lg text-[10px] font-semibold transition active:scale-95 ${isClean ? 'bg-sky-500 text-white' : 'bg-slate-500/10 hover:bg-slate-500/20'}`;
      }
      if (dom.snapFilterToggles) {
        const stateMap = { showSrcFormula, showSrcBuilder, showAngles, showMeasures, showAreaVol, showVertices, showLabels };
        Object.keys(dom.snapFilterToggles).forEach((key) => {
          const btn = dom.snapFilterToggles[key];
          const act = stateMap[key];
          const extra = btn.dataset.extraCls ? ` ${btn.dataset.extraCls}` : '';
          btn.className = `px-2 py-1 rounded-lg text-[10px] font-semibold transition active:scale-95 text-center${extra} ${act ? 'bg-sky-500 text-white' : 'bg-slate-500/10 opacity-60 hover:opacity-100 hover:bg-slate-500/20'}`;
        });
      }
    }
  }


  
    function updateUnlockFloatBtn() {
    if (!dom.btnUnlockSnapFloat) return;
    const lockedCount = getPageSnapshots(currentPage()).filter((s) => s && s.visible && s.locked).length;
    dom.btnUnlockSnapFloat.classList.toggle('hidden', lockedCount === 0);
    if (lockedCount > 0) {
      dom.btnUnlockSnapFloat.textContent = lockedCount > 1 ? `🔓 Desbloquear (${lockedCount})` : '🔓 Desbloquear';
    }
  }

  function updateSnapOverlay() {
    updateUnlockFloatBtn();
    if (!dom.snapOverlay) return;
    const snap = getSelectedSnap();
    const visible = Boolean(
      snap &&
      snap.visible &&
      !snap.locked &&
      Number.isFinite(snap.x) &&
      Number.isFinite(snap.y) &&
      Number.isFinite(snap.w) &&
      Number.isFinite(snap.h)
    );
        dom.snapOverlay.classList.toggle('hidden', !visible);
    if (!visible) {
      if (dom.snapFilterPop) dom.snapFilterPop.classList.add('hidden');
      if (dom.liveCanvas) dom.liveCanvas.style.cursor = '';
      return;
    }
    const fmtSpec = currentFormat();
    dom.snapOverlay.style.left = `${(snap.x / fmtSpec.w) * 100}%`;
    dom.snapOverlay.style.top = `${(snap.y / fmtSpec.h) * 100}%`;
    dom.snapOverlay.style.width = `${(snap.w / fmtSpec.w) * 100}%`;
    dom.snapOverlay.style.height = `${(snap.h / fmtSpec.h) * 100}%`;
    if (dom.snapBar) {
      const inv = 1 / Math.max(0.5, view.scale);
      const hostEl = (dom.desk && dom.desk.parentElement) || dom.desk;
      const pRect = hostEl ? hostEl.getBoundingClientRect() : null;
      const oRect = dom.snapOverlay.getBoundingClientRect();
      const sScale = Math.max(0.1, view.scale);
      const MARGIN = 10;

      if (pRect && pRect.width > 40 && oRect.width > 0) {
        const maxScreenW = Math.max(180, pRect.width - MARGIN * 2);
        dom.snapBar.style.maxWidth = `${(maxScreenW / inv).toFixed(1)}px`;
        const barW = Math.min(dom.snapBar.offsetWidth * inv || 240, maxScreenW);
        const barH = (dom.snapBar.offsetHeight || 34) * inv;

        const desiredCx = oRect.left + oRect.width * 0.5;
        const minCx = pRect.left + MARGIN + barW * 0.5;
        const maxCx = Math.max(minCx, pRect.right - MARGIN - barW * 0.5);
        const clampedCx = Math.max(minCx, Math.min(maxCx, desiredCx));
        const localLeft = (clampedCx - oRect.left) / sScale;

        let topScreen = oRect.top - 8 - barH;
        let flipBelow = false;
        if (topScreen < pRect.top + MARGIN) {
          topScreen = oRect.bottom + 8;
          flipBelow = true;
        }
        const maxTopScreen = Math.max(pRect.top + MARGIN, pRect.bottom - MARGIN - barH);
        const clampedTopScreen = Math.max(pRect.top + MARGIN, Math.min(maxTopScreen, topScreen));
        const localTop = (clampedTopScreen - oRect.top) / sScale;

        if (Number.isFinite(localLeft) && Number.isFinite(localTop)) {
          dom.snapBar.style.left = `${localLeft.toFixed(1)}px`;
          dom.snapBar.style.top = `${localTop.toFixed(1)}px`;
          dom.snapBar.style.bottom = 'auto';
          dom.snapBar.style.transformOrigin = 'center top';
          dom.snapBar.style.transform = `translateX(-50%) scale(${inv})`;
        }

        if (dom.snapFilterPop) {
          const openUp = clampedTopScreen > pRect.top + pRect.height * 0.55;
          const popTop = openUp ? localTop - 8 : localTop + barH / sScale + 8;
          const popLeft = Math.max(0, localLeft + (barW * 0.5) / sScale - 196 / sScale);
          dom.snapFilterPop.style.left = `${popLeft.toFixed(1)}px`;
          dom.snapFilterPop.style.right = 'auto';
          dom.snapFilterPop.style.top = openUp ? 'auto' : `${popTop.toFixed(1)}px`;
          dom.snapFilterPop.style.bottom = openUp ? `calc(100% - ${(localTop - 6).toFixed(1)}px)` : 'auto';
          dom.snapFilterPop.style.transformOrigin = openUp ? 'right bottom' : 'right top';
          dom.snapFilterPop.style.transform = `scale(${inv})`;
        }
      } else {
        const flipBelow = snap.y < 44;
        dom.snapBar.style.left = '50%';
        dom.snapBar.style.bottom = flipBelow ? 'auto' : 'calc(100% + 6px)';
        dom.snapBar.style.top = flipBelow ? 'calc(100% + 6px)' : 'auto';
        dom.snapBar.style.transformOrigin = flipBelow ? 'center top' : 'center bottom';
        dom.snapBar.style.transform = `translateX(-50%) scale(${inv})`;
      }
      syncSnapBarUI(snap);
    }

  }

  function hitTestSnapshot(pt) {
    const snaps = getPageSnapshots(currentPage());
    if (!snaps.length) return null;
    const rect = dom.liveCanvas ? dom.liveCanvas.getBoundingClientRect() : null;
    const pxToPage = rect && rect.width > 0 ? currentFormat().w / rect.width : 1;
    const tol = 24 * pxToPage;

    const sel = getSelectedSnap();
    if (sel && sel.visible && !sel.locked && Number.isFinite(sel.w) && Number.isFinite(sel.h)) {
      const corners = [
        { key: 'nw', x: sel.x, y: sel.y },
        { key: 'ne', x: sel.x + sel.w, y: sel.y },
        { key: 'sw', x: sel.x, y: sel.y + sel.h },
        { key: 'se', x: sel.x + sel.w, y: sel.y + sel.h },
      ];
      for (let i = 0; i < corners.length; i++) {
        if (Math.hypot(pt.x - corners[i].x, pt.y - corners[i].y) <= tol) {
          return { snap: sel, mode: corners[i].key };
        }
      }
    }

    for (let i = snaps.length - 1; i >= 0; i--) {
      const s = snaps[i];
      if (!s || !s.visible || s.locked || !Number.isFinite(s.w) || !Number.isFinite(s.h)) continue;
      if (pt.x >= s.x && pt.x <= s.x + s.w && pt.y >= s.y && pt.y <= s.y + s.h) {
        return { snap: s, mode: 'move' };
      }
    }
    return null;
  }

  function tryStartSnapInteraction(e) {
    if (e.pointerType === 'touch' && (st.penOnly || (activePointerId !== null && activePointerType === 'pen'))) return false;
    const snaps = getPageSnapshots(currentPage());
    if (!snaps.length) return false;
    let hasEditable = false;
    for (let i = 0; i < snaps.length; i++) {
      const s = snaps[i];
      if (!s || !s.visible || s.locked) continue;
      if (isSvgSnapshot(s)) ensureSnapshotRect(s);
      else if (s.url && snapshotCache.has(s.url)) ensureSnapshotRect(s, snapshotCache.get(s.url));
      if (Number.isFinite(s.w) && Number.isFinite(s.h)) hasEditable = true;
    }


    if (!hasEditable) return false;

    const isPen = e.pointerType === 'pen';
    const isPenMode = true;
    if (isPen && isPenMode) {
      if (st.selectedSnapId) {
        st.selectedSnapId = null;
        updateSnapOverlay();
      }
      return false;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return false;

    const pt = toPageCoords(e.clientX, e.clientY);
    if (!pt) return false;
    const hit = hitTestSnapshot(pt);
    const hasSel = Boolean(st.selectedSnapId);

    const canSelectOrMove =
      (e.pointerType === 'touch' && (st.penOnly || !isPenMode || hasSel)) ||
      (e.pointerType === 'mouse' && (!isPenMode || hasSel)) ||
      (isPen && !isPenMode);

    if (hit && (hit.mode !== 'move' || canSelectOrMove)) {
      const target = hit.snap;
      st.selectedSnapId = target.id;
      const idx = snaps.indexOf(target);
      if (idx !== -1 && idx < snaps.length - 1) {
        snaps.splice(idx, 1);
        snaps.push(target);
        if (isSvgSnapshot(target)) renderSnapshotLayer();
        else renderPaperLayer();
      }


      updateSnapOverlay();
      if (st.openPopover !== null) {
        st.openPopover = null;
        updateToolbarUI();
      }
      e.preventDefault();
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
      snapDrag = {
        pointerId: e.pointerId,
        pointerType: e.pointerType,
        snapId: target.id,
        mode: hit.mode,
        startPt: pt,
        orig: { x: target.x, y: target.y, w: target.w, h: target.h },
      };
      return true;
    }

    if (st.selectedSnapId) {
      st.selectedSnapId = null;
      updateSnapOverlay();
      if (!allowDraw(e.pointerType) || !isPenMode) {
        e.preventDefault();
        return true;
      }
    }
    return false;
  }

  function updateSnapDrag(e) {
    if (!snapDrag) return;
    const snap = getPageSnapshots(currentPage()).find((s) => s.id === snapDrag.snapId);
    if (!snap) return;
    const pt = toPageCoords(e.clientX, e.clientY);
    if (!pt) return;

    const fmtSpec = currentFormat();

    const { mode, orig, startPt } = snapDrag;
    
    if (mode === 'move') {
      const dx = pt.x - startPt.x;
      const dy = pt.y - startPt.y;
      snap.x = Math.max(-orig.w + 32, Math.min(fmtSpec.w - 32, orig.x + dx));
      snap.y = Math.max(-orig.h + 32, Math.min(fmtSpec.h - 32, orig.y + dy));
    } else {
      const minSize = 48;
      const ax = mode === 'nw' || mode === 'sw' ? orig.x + orig.w : orig.x;
      const ay = mode === 'nw' || mode === 'ne' ? orig.y + orig.h : orig.y;
      const cx = mode === 'nw' || mode === 'sw' ? orig.x : orig.x + orig.w;
      const cy = mode === 'nw' || mode === 'ne' ? orig.y : orig.y + orig.h;
      
      let nw, nh;
      if (e.shiftKey) {
        nw = Math.max(minSize, Math.min(fmtSpec.w * 1.5, Math.abs(pt.x - ax)));
        nh = Math.max(minSize, Math.min(fmtSpec.h * 1.5, Math.abs(pt.y - ay)));
      } else {
        const dx = cx - ax;
        const dy = cy - ay;
        const lenSq = dx * dx + dy * dy;
        const proj = lenSq > 1e-6 ? ((pt.x - ax) * dx + (pt.y - ay) * dy) / lenSq : 1;
        const minT = Math.max(minSize / orig.w, minSize / orig.h);
        const maxT = Math.min((fmtSpec.w * 1.5) / orig.w, (fmtSpec.h * 1.5) / orig.h);
        const t = Math.max(minT, Math.min(maxT, proj));
        nw = orig.w * t;
        nh = orig.h * t;
      }
      
      snap.w = nw;
      snap.h = nh;
      snap.x = mode === 'nw' || mode === 'sw' ? ax - nw : ax;
      snap.y = mode === 'nw' || mode === 'ne' ? ay - nh : ay;
    }
    
    if (isSvgSnapshot(snap)) renderSnapshotLayer();
    else renderPaperLayer();
    updateSnapOverlay();
  }




    function drawStroke(ctx, stroke, isLive = false) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash(stroke.dashed ? [8, 6] : []);
    
    const width = stroke.width ?? stroke.size ?? 2;
    const color = stroke.colorId ? resolveColor(stroke.colorId) : (stroke.color || resolveColor('ink'));
    const alpha = stroke.alpha !== undefined ? stroke.alpha : (stroke.tool === 'highlighter' ? 0.32 : 1);
    
    if (stroke.tool === 'area_eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.lineWidth = width;
    } else if (stroke.tool === 'highlighter') {
      ctx.globalCompositeOperation = isLive ? 'source-over' : 'destination-over';
      ctx.globalAlpha = isLive ? 1 : alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
    } else {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
    }
    
    if (stroke.kind === 'freehand' || (!stroke.kind && Array.isArray(stroke.points))) {
      const pts = stroke.points;
      if (!pts || !pts.length) {
        ctx.restore();
        return;
      }
      if (pts.length === 1) {
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, Math.max(0.5, (width * (pts[0].pScale || 1)) / 2), 0, Math.PI * 2);
        ctx.fillStyle = stroke.tool === 'area_eraser' ? 'rgba(0,0,0,1)' : ctx.strokeStyle;
        ctx.fill();
        ctx.restore();
        return;
      }
      if (stroke.tool === 'pen' && stroke.hasPressure && !stroke.dashed && !stroke.straightened) {
        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1],
            p1 = pts[i];
          const pmx = i === 1 ? p0.x : (pts[i - 2].x + p0.x) / 2;
          const pmy = i === 1 ? p0.y : (pts[i - 2].y + p0.y) / 2;
          const mx = i === pts.length - 1 ? p1.x : (p0.x + p1.x) / 2;
          const my = i === pts.length - 1 ? p1.y : (p0.y + p1.y) / 2;
          ctx.beginPath();
          ctx.lineWidth = Math.max(0.8, width * (((p0.pScale || 1) + (p1.pScale || 1)) / 2));
          ctx.moveTo(pmx, pmy);
          ctx.quadraticCurveTo(p0.x, p0.y, mx, my);
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.stroke();
      }
    } else if (stroke.kind === 'shape') {
      const { x1, y1, x2, y2, shape } = stroke;
      ctx.beginPath();
      if (shape === 'line') {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      } else if (shape === 'rect') {
        ctx.rect(x1, y1, x2 - x1, y2 - y1);
      } else if (shape === 'triangle') {
        ctx.moveTo((x1 + x2) / 2, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x1, y2);
        ctx.closePath();
      } else if (shape === 'circle') {
        ctx.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.max(1, Math.abs(x2 - x1) / 2), Math.max(1, Math.abs(y2 - y1) / 2), 0, 0, Math.PI * 2);
      } else if (shape === 'polygon' && Array.isArray(stroke.vertices) && stroke.vertices.length >= 3) {
        const v = stroke.vertices;
        ctx.moveTo(v[0].x, v[0].y);
        for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x, v[i].y);
        ctx.closePath();
      }
      ctx.stroke();
    }
    ctx.restore();
  }


  function updateSheetDisplaySize() {
    const fmtSpec = currentFormat();
    const scale = st.zoomMode === 'fit' ? Math.min(1.15, Math.max(0.32, st.deskWidth / fmtSpec.w)) : Number(st.zoomMode);
    const dw = Math.round(fmtSpec.w * scale);
    const dh = Math.round(fmtSpec.h * scale);
    if (dom.sheetWrap) {
      dom.sheetWrap.style.width = `${dw}px`;
      dom.sheetWrap.style.height = `${dh}px`;
    }
    if (dom.baseCanvas) {
      dom.baseCanvas.style.width = `${dw}px`;
      dom.baseCanvas.style.height = `${dh}px`;
    }
    if (dom.liveCanvas) {
      dom.liveCanvas.style.width = `${dw}px`;
      dom.liveCanvas.style.height = `${dh}px`;
    }
  }

    function drawPageBackground(ctx, pw, ph, tpl, darkMode) {
    const sheetTheme = GeoApp.themes?.getCurrent?.()?.sheet;
    const useCustom = Boolean(sheetTheme && GeoApp.state.themeId && GeoApp.state.themeId !== 'default');
    ctx.fillStyle = useCustom && sheetTheme.bg ? sheetTheme.bg : (darkMode ? '#151b26' : '#fdfdfb');
    ctx.fillRect(0, 0, pw, ph);

    const step = 28;
    if (tpl === 'grid') {
      ctx.strokeStyle = useCustom && sheetTheme.grid ? sheetTheme.grid : (darkMode ? 'rgba(148,163,184,0.08)' : 'rgba(100,116,139,0.13)');
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = step; x < pw; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, ph); }
      for (let y = step; y < ph; y += step) { ctx.moveTo(0, y); ctx.lineTo(pw, y); }
      ctx.stroke();
    } else if (tpl === 'dots') {
      ctx.fillStyle = useCustom && sheetTheme.grid ? sheetTheme.grid : (darkMode ? 'rgba(148,163,184,0.22)' : 'rgba(100,116,139,0.28)');
      for (let x = step; x < pw; x += step) {
        for (let y = step; y < ph; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (tpl === 'ruled') {
      ctx.strokeStyle = useCustom && sheetTheme.grid ? sheetTheme.grid : (darkMode ? 'rgba(148,163,184,0.11)' : 'rgba(100,116,139,0.18)');
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let y = 72; y < ph - 32; y += 32) { ctx.moveTo(32, y); ctx.lineTo(pw - 32, y); }
      ctx.stroke();
      ctx.strokeStyle = darkMode ? 'rgba(244,63,94,0.22)' : 'rgba(244,63,94,0.26)';
      ctx.beginPath();
      ctx.moveTo(68, 0);
      ctx.lineTo(68, ph);
      ctx.stroke();
    }
  }

    function getAdaptiveInkDpr(pw, ph) {
    const rawDpr = Math.min(3, Math.max(Math.min(window.devicePixelRatio || 1, 2), view.scale * 1.5));
    const maxSide = Math.max(pw, ph);
    return maxSide * rawDpr > 3400 ? 3400 / maxSide : rawDpr;
  }

  function renderPaperLayer() {
    const canvas = dom.baseCanvas, live = dom.liveCanvas;
    if (!canvas) return;
    const darkMode = GeoApp.state.darkMode;
    const fmtSpec = currentFormat();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = fmtSpec.w, ph = fmtSpec.h;
    const tw = Math.round(pw * dpr), th = Math.round(ph * dpr);

    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }
    if (live && (live.width !== tw || live.height !== th)) {
      live.width = tw;
      live.height = th;
    }

    const page = currentPage();
    const tpl = currentTemplate();
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawPageBackground(ctx, pw, ph, tpl, darkMode);

        const snaps = getPageSnapshots(page);
    for (let i = 0; i < snaps.length; i++) {
      const snap = snaps[i];
      if (!snap || !snap.visible) continue;
      if (isSvgSnapshot(snap)) {
        ensureSnapshotRect(snap);
        if (!dom.vectorSvg) {
          if (snap.kind === 'formula') drawFormulaSnapshotCanvas(ctx, snap);
          else drawVectorSnapshotCanvas(ctx, snap);
        }
      } else if (snap.url && snapshotCache.has(snap.url)) {
        const img = snapshotCache.get(snap.url);
        if (img.width > 0 && img.height > 0) {
          ensureSnapshotRect(snap, img);
          ctx.save();
          ctx.globalAlpha = snap.opacity !== undefined ? snap.opacity : 0.85;
          ctx.drawImage(img, snap.x, snap.y, snap.w, snap.h);
          ctx.restore();
        }
      }
    }
    ctx.restore();
    updateSnapOverlay();
    }
    
    function renderSnapshotLayer() {
      if (!dom.vectorSvg) return;
      const fmtSpec = currentFormat();
      const pw = fmtSpec.w,
        ph = fmtSpec.h;
      const snaps = getPageSnapshots(currentPage());
      dom.vectorSvg.setAttribute('viewBox', `0 0 ${pw} ${ph}`);
      let markup = '';
      for (let i = 0; i < snaps.length; i++) {
        const s = snaps[i];
        if (!s || !s.visible || !isSvgSnapshot(s)) continue;
        if (s.kind === 'vector') markup += buildVectorSnapshotSvg(s);
        else if (s.kind === 'formula') markup += buildFormulaSnapshotSvg(s);
      }
      dom.vectorSvg.innerHTML = markup;
    }



  function renderInkLayer() {
    if (inkZoomTimer !== null) {
      clearTimeout(inkZoomTimer);
      inkZoomTimer = null;
    }
    const ink = dom.inkCanvas;
    if (!ink) return;
    const fmtSpec = currentFormat();
    const pw = fmtSpec.w, ph = fmtSpec.h;
    const dpr = getAdaptiveInkDpr(pw, ph);
    const tw = Math.min(3400, Math.round(pw * dpr));
    const th = Math.min(3400, Math.round(ph * dpr));

    if (ink.width !== tw || ink.height !== th) {
      ink.width = tw;
      ink.height = th;
    }
    const ctx = ink.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, tw, th);
    ctx.save();
    ctx.setTransform(tw / pw, 0, 0, th / ph, 0, 0);
    const page = currentPage();
    const list = (page && page.strokes) || [];
    for (let i = 0; i < list.length; i++) drawStroke(ctx, list[i]);
    ctx.restore();
  }

  function appendStrokeToInk(stroke) {
    if (!stroke) return;
    const ink = dom.inkCanvas;
    if (!ink) {
      renderBaseSheet();
      return;
    }
    if (ink.width <= 0 || ink.height <= 0) {
      renderInkLayer();
      return;
    }
    const fmtSpec = currentFormat();
    const ctx = ink.getContext('2d');
    ctx.save();
    ctx.setTransform(ink.width / fmtSpec.w, 0, 0, ink.height / fmtSpec.h, 0, 0);
    drawStroke(ctx, stroke);
    ctx.restore();
  }

  function renderBaseSheet() {
    renderPaperLayer();
    renderSnapshotLayer();
    renderInkLayer();
  }

    
    const fmtNum = (v) => (Number.isFinite(v) ? Number(v).toFixed(2) : '0');
    
    function buildStrokeSvgMarkup(stroke, overrideColor = null) {
      const width = stroke.width ?? stroke.size ?? 2;
      const color = overrideColor || (stroke.colorId ? resolveColor(stroke.colorId) : (stroke.color || resolveColor('ink')));
      const alpha = overrideColor ? 1 : (stroke.alpha !== undefined ? stroke.alpha : (stroke.tool === 'highlighter' ? 0.32 : 1));
      const dashAttr = stroke.dashed ? ' stroke-dasharray="8 6"' : '';
      const opAttr = alpha < 0.999 ? ` stroke-opacity="${alpha}"` : '';
      
      if (stroke.kind === 'freehand' || (!stroke.kind && Array.isArray(stroke.points))) {
        const pts = stroke.points;
        if (!pts || !pts.length) return '';
        if (pts.length === 1) {
          const r = Math.max(0.5, (width * (pts[0].pScale || 1)) / 2);
          const fOp = alpha < 0.999 ? ` fill-opacity="${alpha}"` : '';
          return `<circle cx="${fmtNum(pts[0].x)}" cy="${fmtNum(pts[0].y)}" r="${fmtNum(r)}" fill="${color}"${fOp}/>`;
        }
        if (!overrideColor && stroke.tool === 'pen' && stroke.hasPressure && !stroke.dashed && !stroke.straightened) {
          let segs = '';
          for (let i = 1; i < pts.length; i++) {
            const p0 = pts[i - 1],
              p1 = pts[i];
            const pmx = i === 1 ? p0.x : (pts[i - 2].x + p0.x) / 2;
            const pmy = i === 1 ? p0.y : (pts[i - 2].y + p0.y) / 2;
            const mx = i === pts.length - 1 ? p1.x : (p0.x + p1.x) / 2;
            const my = i === pts.length - 1 ? p1.y : (p0.y + p1.y) / 2;
            const lw = Math.max(0.8, width * (((p0.pScale || 1) + (p1.pScale || 1)) / 2));
            segs += `<path d="M${fmtNum(pmx)} ${fmtNum(pmy)}Q${fmtNum(p0.x)} ${fmtNum(p0.y)} ${fmtNum(mx)} ${fmtNum(my)}" stroke-width="${fmtNum(lw)}"/>`;
          }
          return `<g fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round"${opAttr}>${segs}</g>`;
        }
        let d = `M${fmtNum(pts[0].x)} ${fmtNum(pts[0].y)}`;
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2;
          const my = (pts[i].y + pts[i + 1].y) / 2;
          d += `Q${fmtNum(pts[i].x)} ${fmtNum(pts[i].y)} ${fmtNum(mx)} ${fmtNum(my)}`;
        }
        const last = pts[pts.length - 1];
        d += `L${fmtNum(last.x)} ${fmtNum(last.y)}`;
        return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${fmtNum(width)}" stroke-linecap="round" stroke-linejoin="round"${opAttr}${dashAttr}/>`;
      }
      
      if (stroke.kind === 'shape') {
        const { x1, y1, x2, y2, shape } = stroke;
        const base = `fill="none" stroke="${color}" stroke-width="${fmtNum(width)}" stroke-linecap="round" stroke-linejoin="round"${opAttr}${dashAttr}`;
        if (shape === 'line') {
          return `<line x1="${fmtNum(x1)}" y1="${fmtNum(y1)}" x2="${fmtNum(x2)}" y2="${fmtNum(y2)}" ${base}/>`;
        }
        if (shape === 'rect') {
          return `<rect x="${fmtNum(Math.min(x1, x2))}" y="${fmtNum(Math.min(y1, y2))}" width="${fmtNum(Math.abs(x2 - x1))}" height="${fmtNum(Math.abs(y2 - y1))}" ${base}/>`;
        }
        if (shape === 'triangle') {
          const mx = (x1 + x2) / 2;
          return `<polygon points="${fmtNum(mx)},${fmtNum(y1)} ${fmtNum(x2)},${fmtNum(y2)} ${fmtNum(x1)},${fmtNum(y2)}" ${base}/>`;
        }
        if (shape === 'circle') {
          return `<ellipse cx="${fmtNum((x1 + x2) / 2)}" cy="${fmtNum((y1 + y2) / 2)}" rx="${fmtNum(Math.max(1, Math.abs(x2 - x1) / 2))}" ry="${fmtNum(Math.max(1, Math.abs(y2 - y1) / 2))}" ${base}/>`;
        }
        if (shape === 'polygon' && Array.isArray(stroke.vertices) && stroke.vertices.length >= 3) {
          const ptsAttr = stroke.vertices.map((v) => `${fmtNum(v.x)},${fmtNum(v.y)}`).join(' ');
          return `<polygon points="${ptsAttr}" ${base}/>`;
        }
      }
      return '';
    }
    
    function buildVectorInkSvgContent(list, pw, ph, idPrefix = 'geo-m') {
      let defs = '';
      let hlMarkup = '';
      let inkMarkup = '';
      let maskIdx = 0;
      
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (!s) continue;
        if (s.tool === 'area_eraser') {
          const er = buildStrokeSvgMarkup(s, '#000000');
          if (!er) continue;
          const mid = `${idPrefix}-${maskIdx++}`;
          defs += `<mask id="${mid}" maskUnits="userSpaceOnUse"><rect x="0" y="0" width="${pw}" height="${ph}" fill="#ffffff"/>${er}</mask>`;
          if (hlMarkup) hlMarkup = `<g mask="url(#${mid})">${hlMarkup}</g>`;
          if (inkMarkup) inkMarkup = `<g mask="url(#${mid})">${inkMarkup}</g>`;
        } else if (s.tool === 'highlighter') {
          hlMarkup += buildStrokeSvgMarkup(s);
        } else {
          inkMarkup += buildStrokeSvgMarkup(s);
        }
      }
      
      return `${defs ? `<defs>${defs}</defs>` : ''}<g>${hlMarkup}</g><g>${inkMarkup}</g>`;
    }
    
    const escapeSvgText = (s) =>
      String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    function texToPrettyMath(tex) {
      let s = String(tex ?? '').trim();
      if (!s) return '';
      s = s
        .replace(/\\(?:text|mathrm|mathbf|operatorname)\s*\{([^{}]*)\}/g, '$1')
        .replace(/\\widehat\s*\{([^{}]+)\}/g, '$1\u0302');
      for (let i = 0; i < 5; i++) {
        const prev = s;
        s = s
          .replace(/\\(?:d|t)?frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '($1)/($2)')
          .replace(/\\sqrt\s*\{([^{}]+)\}/g, '√($1)');
        if (s === prev) break;
      }
      s = s
        .replace(/\\(?:qquad|quad|,|;|!|:)/g, ' ')
        .replace(/\\(?:left|right)\b/g, '')
        .replace(/\^\s*\{\s*\\circ\s*\}|\^\s*\\circ|\\circ\b/g, '°')
        .replace(/\\alpha\b/g, 'α')
        .replace(/\\beta\b/g, 'β')
        .replace(/\\theta\b/g, 'θ')
        .replace(/\\omega\b/g, 'ω')
        .replace(/\\gamma\b/g, 'γ')
        .replace(/\\pi\b/g, 'π')
        .replace(/\\cdot\b/g, '·')
        .replace(/\\times\b/g, '×')
        .replace(/\\parallel\b/g, '∥')
        .replace(/\\perp\b/g, '⊥')
        .replace(/\\angle\b/g, '∠')
        .replace(/\\Delta\b/g, 'Δ')
        .replace(/\\phi\b/g, 'φ')
        .replace(/\\pm\b/g, '±')
        .replace(/\\leq\b/g, '≤')
        .replace(/\\geq\b/g, '≥')
        .replace(/\\neq\b/g, '≠')
        .replace(/\\approx\b/g, '≈')
        .replace(/\\triangle\b/g, '△')
        .replace(/\\Rightarrow\b/g, '⇒')
        .replace(/\\rightarrow\b/g, '→')
        .replace(/\^\{\s*2\s*\}|\^2/g, '²')
        .replace(/\^\{\s*3\s*\}|\^3/g, '³')
        .replace(/_\{\s*0\s*\}|_0/g, '₀')
        .replace(/_\{\s*1\s*\}|_1/g, '₁')
        .replace(/_\{\s*2\s*\}|_2/g, '₂')
        .replace(/_\{\s*3\s*\}|_3/g, '₃')
        .replace(/\\(sin|cos|tan|cot|sec|csc|log|ln)\b/g, '$1')
        .replace(/[{}]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      return s;
    }

        function buildFormulaSnapshotSvg(snap) {
      if (!snap || snap.kind !== 'formula' || !snap.visible) return '';
      if (!ensureSnapshotRect(snap)) return '';
      const darkMode = GeoApp.state.darkMode;
      const op = snap.opacity !== undefined ? snap.opacity : 0.94;
      const labelScale = snap.labelScale !== undefined ? snap.labelScale : 1.0;
      const strokeScale = snap.strokeScale !== undefined ? snap.strokeScale : 1.0;
      const showFills = snap.showFills !== false;
      const showTitle = snap.showTitle !== false;
      const accentCol = resolveColor(snap.colorId || 'blue');
      const bgHalo = darkMode ? '#151b26' : '#fdfdfb';

      const x = snap.x, y = snap.y, w = snap.w, h = snap.h;
      const r = Math.min(12, w * 0.08, h * 0.22);
      const cardScale = Math.min(w / 270, h / 74);
      const titleTxt = showTitle ? String(snap.title || '').trim() : '';
      const eqTxt = String(snap.pretty || texToPrettyMath(snap.tex) || '').trim();
      const hasTitle = Boolean(titleTxt);
      const hasEq = Boolean(eqTxt);
      const maxTextW = Math.max(24, w - (showFills ? 22 : 10));

      let inner = '';
      if (showFills) {
        const bgFill = darkMode ? '#0f172a' : '#ffffff';
        const bgOp = darkMode ? '0.80' : '0.88';
        const borderOp = darkMode ? '0.52' : '0.45';
        const borderW = Math.max(0.4, 1.25 * strokeScale);
        inner += `<rect x="${fmtNum(x)}" y="${fmtNum(y)}" width="${fmtNum(w)}" height="${fmtNum(h)}" rx="${fmtNum(r)}" ry="${fmtNum(r)}" fill="${bgFill}" fill-opacity="${bgOp}" stroke="${accentCol}" stroke-opacity="${borderOp}" stroke-width="${fmtNum(borderW)}"/>`;
      }

      if (hasTitle) {
        let tSize = Math.max(7.5, Math.min(24, 10.5 * cardScale * labelScale));
        const tFit = maxTextW / Math.max(1, titleTxt.length * 0.56);
        if (tSize > tFit) tSize = Math.max(7, tFit);
        const ty = hasEq ? y + h * 0.27 : y + h * 0.5;
        const haloAttr = showFills ? '' : ` paint-order="stroke" stroke="${bgHalo}" stroke-width="${fmtNum(Math.max(1.2, tSize * 0.22))}" stroke-linejoin="round"`;
        inner += `<text x="${fmtNum(x + w / 2)}" y="${fmtNum(ty)}" fill="${accentCol}" fill-opacity="0.80" font-size="${fmtNum(tSize)}" font-weight="700" font-family="ui-sans-serif,system-ui,-apple-system,sans-serif" text-anchor="middle" dominant-baseline="central"${haloAttr}>${escapeSvgText(titleTxt)}</text>`;
      }
      if (hasEq) {
        let eSize = Math.max(9.5, Math.min(42, 17 * cardScale * labelScale));
        const eFit = maxTextW / Math.max(1, eqTxt.length * 0.56);
        if (eSize > eFit) eSize = Math.max(8, eFit);
        const ey = hasTitle ? y + h * 0.66 : y + h * 0.52;
        const haloAttr = showFills ? '' : ` paint-order="stroke" stroke="${bgHalo}" stroke-width="${fmtNum(Math.max(1.6, eSize * 0.2))}" stroke-linejoin="round"`;
        inner += `<text x="${fmtNum(x + w / 2)}" y="${fmtNum(ey)}" fill="${accentCol}" font-size="${fmtNum(eSize)}" font-weight="600" font-family="Cambria Math,STIX Two Math,Georgia,ui-sans-serif,system-ui,sans-serif" text-anchor="middle" dominant-baseline="central"${haloAttr}>${escapeSvgText(eqTxt)}</text>`;
      }
      return `<g opacity="${fmtNum(op)}">${inner}</g>`;
    }

    function drawFormulaSnapshotCanvas(ctx, snap) {
      if (!snap || snap.kind !== 'formula' || !snap.visible) return;
      if (!ensureSnapshotRect(snap)) return;
      const darkMode = GeoApp.state.darkMode;
      const op = snap.opacity !== undefined ? snap.opacity : 0.94;
      const labelScale = snap.labelScale !== undefined ? snap.labelScale : 1.0;
      const strokeScale = snap.strokeScale !== undefined ? snap.strokeScale : 1.0;
      const showFills = snap.showFills !== false;
      const showTitle = snap.showTitle !== false;
      const accentCol = resolveColor(snap.colorId || 'blue');
      const bgHalo = darkMode ? '#151b26' : '#fdfdfb';

      const x = snap.x, y = snap.y, w = snap.w, h = snap.h;
      const r = Math.min(12, w * 0.08, h * 0.22);
      const cardScale = Math.min(w / 270, h / 74);
      const titleTxt = showTitle ? String(snap.title || '').trim() : '';
      const eqTxt = String(snap.pretty || texToPrettyMath(snap.tex) || '').trim();
      const hasTitle = Boolean(titleTxt);
      const hasEq = Boolean(eqTxt);
      const maxTextW = Math.max(24, w - (showFills ? 22 : 10));

      ctx.save();
      if (showFills) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();

        ctx.globalAlpha = op;
        ctx.fillStyle = darkMode ? 'rgba(15, 23, 42, 0.80)' : 'rgba(255, 255, 255, 0.88)';
        ctx.fill();

        ctx.globalAlpha = op * (darkMode ? 0.52 : 0.45);
        ctx.strokeStyle = accentCol;
        ctx.lineWidth = Math.max(0.4, 1.25 * strokeScale);
        ctx.stroke();
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      if (hasTitle) {
        let tSize = Math.max(7.5, Math.min(24, 10.5 * cardScale * labelScale));
        const tFit = maxTextW / Math.max(1, titleTxt.length * 0.56);
        if (tSize > tFit) tSize = Math.max(7, tFit);
        const ty = hasEq ? y + h * 0.27 : y + h * 0.5;
        ctx.font = `700 ${tSize.toFixed(2)}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
        ctx.globalAlpha = op * 0.8;
        if (!showFills) {
          ctx.strokeStyle = bgHalo;
          ctx.lineWidth = Math.max(1.2, tSize * 0.22);
          ctx.strokeText(titleTxt, x + w / 2, ty);
        }
        ctx.fillStyle = accentCol;
        ctx.fillText(titleTxt, x + w / 2, ty);
      }
      if (hasEq) {
        let eSize = Math.max(9.5, Math.min(42, 17 * cardScale * labelScale));
        const eFit = maxTextW / Math.max(1, eqTxt.length * 0.56);
        if (eSize > eFit) eSize = Math.max(8, eFit);
        const ey = hasTitle ? y + h * 0.66 : y + h * 0.52;
        ctx.font = `600 ${eSize.toFixed(2)}px "Cambria Math", "STIX Two Math", Georgia, ui-sans-serif, system-ui, sans-serif`;
        ctx.globalAlpha = op;
        if (!showFills) {
          ctx.strokeStyle = bgHalo;
          ctx.lineWidth = Math.max(1.6, eSize * 0.2);
          ctx.strokeText(eqTxt, x + w / 2, ey);
        }
        ctx.fillStyle = accentCol;
        ctx.fillText(eqTxt, x + w / 2, ey);
      }
      ctx.restore();
    }



    function extractVectorPoints(pts) {
      if (!Array.isArray(pts)) return [];
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])) out.push({ x: p[0], y: p[1] });
        else if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) out.push({ x: p.x, y: p.y });
      }
      return out;
    }

    function adaptVectorColor(col, darkMode, fallback) {
      const raw = typeof col === 'string' ? col.trim() : '';
      if (!raw) return fallback;
      let r, g, b;
      const low = raw.toLowerCase();
      if (low === 'white') {
        r = g = b = 255;
      } else if (low === 'black') {
        r = g = b = 0;
      } else if (low[0] === '#') {
        const hex = low.slice(1);
        if (hex.length === 3 || hex.length === 4) {
          r = parseInt(hex[0] + hex[0], 16);
          g = parseInt(hex[1] + hex[1], 16);
          b = parseInt(hex[2] + hex[2], 16);
        } else if (hex.length === 6 || hex.length === 8) {
          r = parseInt(hex.slice(0, 2), 16);
          g = parseInt(hex.slice(2, 4), 16);
          b = parseInt(hex.slice(4, 6), 16);
        }
      } else {
        const m = low.match(/^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/);
        if (m) {
          r = parseFloat(m[1]);
          g = parseFloat(m[2]);
          b = parseFloat(m[3]);
        }
      }
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        if (!darkMode && lum > 0.78) return '#1e293b';
        if (darkMode && lum < 0.22) return '#f1f5f9';
      }
      return raw;
    }

    function classifyCapturedLabel(lb) {
      const source = (lb && lb.source) || 'formula';
      if (lb && lb.kind) return { source, kind: lb.kind };
      const raw = lb && (lb.text !== undefined ? lb.text : lb.label);
      const t = String(raw ?? '').trim();
      let kind = 'measure';
      if (t) {
        if (
          t.includes('°') ||
          /^(?:\d*\s*[αβθγωφ](?:\s*\/\s*\d+|\s*=\s*.+)?|[xyz](?:\s*\/\s*\d+|\s*=\s*.+)?)$/.test(t)
        ) {
          kind = 'angle';
        } else if (
          /u[²³]/i.test(t) ||
          /^(?:A\s*=|A[ₜt]\s*=|V[₁₂]?\s*=|P\s*=|S[₁₂△]|A[₁₂])/.test(t)
        ) {
          kind = 'areavol';
        } else if (
          (t !== 'R' && /^[A-Z](?:['′]|[₀-₉0-9]+)?$/.test(t)) ||
          /^L[₀-₉0-9]*\s*(?:∥|\/\/)\s*L[₀-₉0-9]*$/.test(t) ||
          /^(?:Plano|Eje)\s+\S+/i.test(t) ||
          /^[A-Z][₀-₉0-9'′]*\s*\([^)]*\)$/.test(t)
        ) {
          kind = 'vertex';
        }
      }
      return { source, kind };
    }

    function shouldShowCapturedLabel(snap, lb) {
      if (snap.showLabels === false) return false;
      const { source, kind } = classifyCapturedLabel(lb);
      if (source === 'builder' ? snap.showSrcBuilder === false : snap.showSrcFormula === false) return false;
      if (kind === 'angle' && snap.showAngles === false) return false;
      if (kind === 'measure' && snap.showMeasures === false) return false;
      if (kind === 'areavol' && snap.showAreaVol === false) return false;
      if (kind === 'vertex' && snap.showVertices === false) return false;
      return true;
    }


    function buildVectorSnapshotSvg(snap) {
      if (!snap || snap.kind !== 'vector' || !snap.visible || !snap.data) return '';
      if (!ensureSnapshotRect(snap)) return '';
      const d = snap.data;
      const dw = d.width, dh = d.height;
      if (!Number.isFinite(dw) || !Number.isFinite(dh) || dw <= 0 || dh <= 0) return '';

       const sx = snap.w / dw;
      const sy = snap.h / dh;
      const avgScale = Math.max(0.05, (sx + sy) / 2);
      const fmtSpec = currentFormat();
      const refScale = (Number.isFinite(snap.refScale) && snap.refScale > 0)
        ? snap.refScale
        : Math.min((fmtSpec.w * 0.55) / dw, (fmtSpec.h * 0.44) / dh);
      const sizeRatio = avgScale / Math.max(0.05, refScale);
      const op = snap.opacity !== undefined ? snap.opacity : 0.9;
      const strokeScale = snap.strokeScale !== undefined ? snap.strokeScale : 1.0;
      const dotScale = snap.dotScale !== undefined ? snap.dotScale : 0.65;
      const labelScale = snap.labelScale !== undefined ? snap.labelScale : 1.0;
      const showFills = snap.showFills !== false;
      const showLabels = snap.showLabels !== false;

            const darkMode = GeoApp.state.darkMode;
      const fallbackInk = resolveColor('ink');
      const bgHalo = darkMode ? '#151b26' : '#fdfdfb';
      const pickCol = (item, fb, adapt = true) => {
        const raw = (darkMode ? (item.darkColor || item.color) : (item.lightColor || item.color)) || fb;
        return adapt ? adaptVectorColor(raw, darkMode, fb) : raw;
      };

      let inner = '';

      if (showFills && Array.isArray(d.fills)) {
        for (let i = 0; i < d.fills.length; i++) {
          const f = d.fills[i];
          if (!f) continue;
          const col = pickCol(f, f.fill || '#38bdf8', false);
          const fOp = Number.isFinite(f.opacity) ? f.opacity : (Number.isFinite(f.alpha) ? f.alpha : 0.16);
          if (typeof f.d === 'string' && f.d) {
            inner += `<path d="${escapeSvgText(f.d)}" fill="${col}" fill-opacity="${fmtNum(fOp)}" stroke="none"/>`;
          } else {
            const pts = extractVectorPoints(f.pts || f.points);
            if (pts.length >= 3) {
              const attr = pts.map((p) => `${fmtNum(p.x)},${fmtNum(p.y)}`).join(' ');
              inner += `<polygon points="${attr}" fill="${col}" fill-opacity="${fmtNum(fOp)}" stroke="none"/>`;
            }
          }
        }
      }

      if (Array.isArray(d.lines)) {
        for (let i = 0; i < d.lines.length; i++) {
          const l = d.lines[i];
          if (!l) continue;
          if (l.isAngle && (snap.showAngles === false || (l.source === 'builder' ? snap.showSrcBuilder === false : snap.showSrcFormula === false))) continue;
          const col = pickCol(l, l.stroke || fallbackInk);

          const baseW = Number.isFinite(l.width) ? l.width : (Number.isFinite(l.strokeWidth) ? l.strokeWidth : 1.6);
          const lw = Math.max(0.3, baseW * strokeScale);
          const lOp = Number.isFinite(l.opacity) ? l.opacity : (Number.isFinite(l.alpha) ? l.alpha : 1);
          const opAttr = lOp < 0.999 ? ` stroke-opacity="${fmtNum(lOp)}"` : '';
          const dashAttr = l.dashed ? ' stroke-dasharray="6 4"' : '';
          const common = `fill="none" stroke="${col}" stroke-width="${fmtNum(lw)}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"${opAttr}${dashAttr}`;

          if (Array.isArray(l.points) && l.points.length >= 2) {
            const pts = extractVectorPoints(l.points);
            if (pts.length >= 2) {
              const attr = pts.map((p) => `${fmtNum(p.x)},${fmtNum(p.y)}`).join(' ');
              inner += l.closed ? `<polygon points="${attr}" ${common}/>` : `<polyline points="${attr}" ${common}/>`;
            }
          } else if (Number.isFinite(l.x1) && Number.isFinite(l.y1) && Number.isFinite(l.x2) && Number.isFinite(l.y2)) {
            inner += `<line x1="${fmtNum(l.x1)}" y1="${fmtNum(l.y1)}" x2="${fmtNum(l.x2)}" y2="${fmtNum(l.y2)}" ${common}/>`;
          }
        }
      }

      if (dotScale > 0.05 && Array.isArray(d.dots)) {
        const baseR = 2.4 * dotScale;
        const uniform = Math.abs(sx - sy) < 1e-3;
        const rx = baseR / sx;
        const ry = baseR / sy;
        for (let i = 0; i < d.dots.length; i++) {
          const p = d.dots[i];
          if (!p) continue;
          const px = Array.isArray(p) ? p[0] : p.x;
          const py = Array.isArray(p) ? p[1] : p.y;
          if (!Number.isFinite(px) || !Number.isFinite(py)) continue;
          const col = pickCol(p, p.fill || fallbackInk);
          const pOp = Number.isFinite(p.opacity) ? p.opacity : (Number.isFinite(p.alpha) ? p.alpha : 1);
          const opAttr = pOp < 0.999 ? ` fill-opacity="${fmtNum(pOp)}"` : '';
          if (uniform) {
            inner += `<circle cx="${fmtNum(px)}" cy="${fmtNum(py)}" r="${fmtNum(rx)}" fill="${col}"${opAttr}/>`;
          } else {
            inner += `<ellipse cx="${fmtNum(px)}" cy="${fmtNum(py)}" rx="${fmtNum(rx)}" ry="${fmtNum(ry)}" fill="${col}"${opAttr}/>`;
          }
        }
      }

       if (showLabels && Array.isArray(d.labels)) {
        for (let i = 0; i < d.labels.length; i++) {
          const lb = d.labels[i];
          if (!lb || !Number.isFinite(lb.x) || !Number.isFinite(lb.y)) continue;
          if (!shouldShowCapturedLabel(snap, lb)) continue;
          const txt = lb.text !== undefined ? lb.text : (lb.label !== undefined ? lb.label : '');
          if (txt === '') continue;
          const col = pickCol(lb, lb.fill || fallbackInk);

          const rawFont = Number.isFinite(lb.fontSize) ? lb.fontSize : (Number.isFinite(lb.size) ? lb.size : 12);
          const pageFont = Math.max(3, Math.min(48, rawFont * sizeRatio * labelScale));
          const lbOp = Number.isFinite(lb.opacity) ? lb.opacity : (Number.isFinite(lb.alpha) ? lb.alpha : 1);
          const opAttr = lbOp < 0.999 ? ` fill-opacity="${fmtNum(lbOp)}"` : '';
          const anchor = lb.anchor || lb.align || 'middle';
          const pillPadX = pageFont * 0.42;
          const pillPadY = pageFont * 0.25;
          const pillW = Math.max(pageFont * 1.1, txt.length * pageFont * 0.58 + pillPadX * 2);
          const pillH = pageFont + pillPadY * 2;
          const pillX = anchor === 'start' ? -pillPadX : anchor === 'end' ? -pillW + pillPadX : -pillW * 0.5;
          const pillY = -pillH * 0.5;
          const legCol = /^#(?:0f172a|1e293b|334155)$/i.test(String(col).trim()) ? '#f8fafc' : col;
          inner += `<g transform="translate(${fmtNum(lb.x)} ${fmtNum(lb.y)}) scale(${fmtNum(1 / sx)} ${fmtNum(1 / sy)})"><rect x="${fmtNum(pillX)}" y="${fmtNum(pillY)}" width="${fmtNum(pillW)}" height="${fmtNum(pillH)}" rx="${fmtNum(Math.min(6, pillH * 0.28))}" fill="rgba(15,23,42,0.64)"${opAttr}/><text x="0" y="0" fill="${legCol}" font-size="${fmtNum(pageFont)}" font-weight="600" font-family="ui-sans-serif,system-ui,-apple-system,sans-serif" text-anchor="${anchor}" dominant-baseline="central"${opAttr}>${escapeSvgText(txt)}</text></g>`;

        }
      }

      return `<g transform="translate(${fmtNum(snap.x)} ${fmtNum(snap.y)}) scale(${fmtNum(sx)} ${fmtNum(sy)})" opacity="${fmtNum(op)}">${inner}</g>`;
    }

        function drawVectorSnapshotCanvas(ctx, snap) {
      if (snap && snap.kind === 'formula') {
        drawFormulaSnapshotCanvas(ctx, snap);
        return;
      }
      if (!snap || snap.kind !== 'vector' || !snap.visible || !snap.data) return;

      if (!ensureSnapshotRect(snap)) return;

      const d = snap.data;
      const dw = d.width, dh = d.height;
      if (!Number.isFinite(dw) || !Number.isFinite(dh) || dw <= 0 || dh <= 0) return;

      const sx = snap.w / dw;
      const sy = snap.h / dh;
      const avgScale = Math.max(0.05, (sx + sy) / 2);
      const fmtSpec = currentFormat();
      const refScale = (Number.isFinite(snap.refScale) && snap.refScale > 0)
        ? snap.refScale
        : Math.min((fmtSpec.w * 0.55) / dw, (fmtSpec.h * 0.44) / dh);
      const sizeRatio = avgScale / Math.max(0.05, refScale);
      const op = snap.opacity !== undefined ? snap.opacity : 0.9;
      const strokeScale = snap.strokeScale !== undefined ? snap.strokeScale : 1.0;
      const dotScale = snap.dotScale !== undefined ? snap.dotScale : 0.65;
      const labelScale = snap.labelScale !== undefined ? snap.labelScale : 1.0;
      const showFills = snap.showFills !== false;
      const showLabels = snap.showLabels !== false;

            const darkMode = GeoApp.state.darkMode;
      const fallbackInk = resolveColor('ink');
      const bgHalo = darkMode ? '#151b26' : '#fdfdfb';
      const pickCol = (item, fb, adapt = true) => {
        const raw = (darkMode ? (item.darkColor || item.color) : (item.lightColor || item.color)) || fb;
        return adapt ? adaptVectorColor(raw, darkMode, fb) : raw;
      };
      const tx = (x) => snap.x + x * sx;
      const ty = (y) => snap.y + y * sy;

      ctx.save();

      if (showFills && Array.isArray(d.fills)) {
        for (let i = 0; i < d.fills.length; i++) {
          const f = d.fills[i];
          if (!f) continue;
          const pts = extractVectorPoints(f.pts || f.points);
          if (pts.length < 3) continue;
          const fOp = Number.isFinite(f.opacity) ? f.opacity : (Number.isFinite(f.alpha) ? f.alpha : 0.16);
          ctx.save();
          ctx.globalAlpha = op * fOp;
          ctx.fillStyle = pickCol(f, f.fill || '#38bdf8', false);
          ctx.beginPath();
          ctx.moveTo(tx(pts[0].x), ty(pts[0].y));
          for (let j = 1; j < pts.length; j++) ctx.lineTo(tx(pts[j].x), ty(pts[j].y));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      if (Array.isArray(d.lines)) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < d.lines.length; i++) {
          const l = d.lines[i];
          if (!l) continue;
          if (l.isAngle && (snap.showAngles === false || (l.source === 'builder' ? snap.showSrcBuilder === false : snap.showSrcFormula === false))) continue;

          const baseW = Number.isFinite(l.width) ? l.width : (Number.isFinite(l.strokeWidth) ? l.strokeWidth : 1.6);
          const lOp = Number.isFinite(l.opacity) ? l.opacity : (Number.isFinite(l.alpha) ? l.alpha : 1);
          ctx.save();
          ctx.globalAlpha = op * lOp;
          ctx.strokeStyle = pickCol(l, l.stroke || fallbackInk);
          ctx.lineWidth = Math.max(0.3, baseW * strokeScale);
          ctx.setLineDash(l.dashed ? [6, 4] : []);
          ctx.beginPath();
          if (Array.isArray(l.points) && l.points.length >= 2) {
            const pts = extractVectorPoints(l.points);
            if (pts.length >= 2) {
              ctx.moveTo(tx(pts[0].x), ty(pts[0].y));
              for (let j = 1; j < pts.length; j++) ctx.lineTo(tx(pts[j].x), ty(pts[j].y));
              if (l.closed) ctx.closePath();
              ctx.stroke();
            }
          } else if (Number.isFinite(l.x1) && Number.isFinite(l.y1) && Number.isFinite(l.x2) && Number.isFinite(l.y2)) {
            ctx.moveTo(tx(l.x1), ty(l.y1));
            ctx.lineTo(tx(l.x2), ty(l.y2));
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      if (dotScale > 0.05 && Array.isArray(d.dots)) {
        const r = 2.4 * dotScale;
        for (let i = 0; i < d.dots.length; i++) {
          const p = d.dots[i];
          if (!p) continue;
          const px = Array.isArray(p) ? p[0] : p.x;
          const py = Array.isArray(p) ? p[1] : p.y;
          if (!Number.isFinite(px) || !Number.isFinite(py)) continue;
          const pOp = Number.isFinite(p.opacity) ? p.opacity : (Number.isFinite(p.alpha) ? p.alpha : 1);
          ctx.save();
          ctx.globalAlpha = op * pOp;
          ctx.fillStyle = pickCol(p, p.fill || fallbackInk);
          ctx.beginPath();
          ctx.arc(tx(px), ty(py), r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

     if (showLabels && Array.isArray(d.labels)) {
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        for (let i = 0; i < d.labels.length; i++) {
          const lb = d.labels[i];
          if (!lb || !Number.isFinite(lb.x) || !Number.isFinite(lb.y)) continue;
          if (!shouldShowCapturedLabel(snap, lb)) continue;
          const txt = lb.text !== undefined ? String(lb.text) : (lb.label !== undefined ? String(lb.label) : '');
          if (!txt) continue;

          const rawFont = Number.isFinite(lb.fontSize) ? lb.fontSize : (Number.isFinite(lb.size) ? lb.size : 12);
          const pageFont = Math.max(3, Math.min(48, rawFont * sizeRatio * labelScale));
          const lbOp = Number.isFinite(lb.opacity) ? lb.opacity : (Number.isFinite(lb.alpha) ? lb.alpha : 1);
          ctx.save();
          ctx.globalAlpha = op * lbOp;
          ctx.font = `600 ${pageFont.toFixed(2)}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
          ctx.textAlign = lb.anchor === 'start' ? 'left' : lb.anchor === 'end' ? 'right' : 'center';
          const cx = tx(lb.x);
          const cy = ty(lb.y);
          const metrics = ctx.measureText(txt);
          const padX = pageFont * 0.42;
          const padY = pageFont * 0.24;
          const rw = metrics.width + padX * 2;
          const rh = pageFont + padY * 2;
          const rx = ctx.textAlign === 'left' ? cx - padX : ctx.textAlign === 'right' ? cx - rw + padX : cx - rw * 0.5;
          const ry = cy - rh * 0.5;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.64)';
          if (typeof ctx.roundRect === 'function') {
            ctx.beginPath();
            ctx.roundRect(rx, ry, rw, rh, Math.min(6, rh * 0.28));
            ctx.fill();
          } else {
            ctx.fillRect(rx, ry, rw, rh);
          }
          const rawCol = pickCol(lb, lb.fill || fallbackInk);
          ctx.fillStyle = /^#(?:0f172a|1e293b|334155)$/i.test(String(rawCol).trim()) ? '#f8fafc' : rawCol;
          ctx.fillText(txt, cx, cy);
          ctx.restore();
        }
      }

      ctx.restore();
    }

  // renderVectorLayer reemplazado por renderSnapshotLayer + renderInkLayer (buildVectorInkSvgContent se reserva para exportPageSVG)


    
    function buildPageBackgroundSvg(pw, ph, tpl, darkMode) {
      const sheetTheme = GeoApp.themes?.getCurrent?.()?.sheet;
      const useCustom = Boolean(sheetTheme && GeoApp.state.themeId && GeoApp.state.themeId !== 'default');
      const bg = useCustom && sheetTheme.bg ? sheetTheme.bg : (darkMode ? '#151b26' : '#fdfdfb');
      const themedGrid = useCustom && sheetTheme.grid ? sheetTheme.grid : null;
      let out = `<rect x="0" y="0" width="${pw}" height="${ph}" fill="${bg}"/>`;
      const step = 28;
            if (tpl === 'grid') {
        const col = themedGrid || (darkMode ? '#94a3b8' : '#64748b');
        const op = themedGrid ? '1' : (darkMode ? '0.08' : '0.13');
        let d = '';
        for (let x = step; x < pw; x += step) d += `M${x} 0V${ph}`;
        for (let y = step; y < ph; y += step) d += `M0 ${y}H${pw}`;
        out += `<path d="${d}" stroke="${col}" stroke-opacity="${op}" stroke-width="1" fill="none"/>`;
      } else if (tpl === 'dots') {
        const col = themedGrid || (darkMode ? '#94a3b8' : '#64748b');
        const op = themedGrid ? '1' : (darkMode ? '0.22' : '0.28');
        let dots = '';
        for (let x = step; x < pw; x += step) {
          for (let y = step; y < ph; y += step) {
            dots += `<circle cx="${x}" cy="${y}" r="1.15"/>`;
          }
        }
        out += `<g fill="${col}" fill-opacity="${op}">${dots}</g>`;
      } else if (tpl === 'ruled') {
        const col = themedGrid || (darkMode ? '#94a3b8' : '#64748b');
        const op = themedGrid ? '1' : (darkMode ? '0.11' : '0.18');
        const mOp = darkMode ? '0.22' : '0.26';
        let d = '';
        for (let y = 72; y < ph - 32; y += 32) d += `M32 ${y}H${pw - 32}`;
        out += `<path d="${d}" stroke="${col}" stroke-opacity="${op}" stroke-width="1" fill="none"/><line x1="68" y1="0" x2="68" y2="${ph}" stroke="#f43f5e" stroke-opacity="${mOp}" stroke-width="1"/>`;
      }

      return out;
    }

  function setActiveTemplate(nextTpl) {
    st.template = nextTpl;
    mutateCurrentPage((pg) => ({ ...pg, template: nextTpl }));
  }

  function cycleTemplate() {
    const cur = currentTemplate();
    const idx = TEMPLATE_CYCLE.indexOf(cur);
    const next = TEMPLATE_CYCLE[(idx + 1) % TEMPLATE_CYCLE.length];
    setActiveTemplate(next);
  }

    function switchToPage(nextIdx) {
    if (nextIdx < 0 || nextIdx >= st.pages.length || nextIdx === st.currentPageIdx) return;
    cancelLassoDrag(false);
    clearLassoSelection();
    cancelSnapDrag();
    st.selectedSnapId = null;
    st.currentPageIdx = nextIdx;
    st.template = currentTemplate();
    getPageSnapshots(currentPage()).forEach((s) => {
      if (s && s.kind !== 'vector' && s.kind !== 'formula' && s.url) ensureSnapshotLoaded(s.url);
    });

    renderBaseSheet();
    updateToolbarUI();
    scheduleAutoSave();
  }

  function addNewPage() {
    cancelLassoDrag(false);
    clearLassoSelection();
    cancelSnapDrag();
    st.selectedSnapId = null;
    const tpl = currentTemplate();
    st.pages.push({ id: Date.now(), strokes: [], undoStack: [], redoStack: [], snapshots: [], template: tpl });
    st.currentPageIdx = st.pages.length - 1;
    st.template = tpl;
    renderBaseSheet();
    updateToolbarUI();
    scheduleAutoSave();
  }

  function duplicateCurrentPage() {
    const pg = currentPage();
    if (!pg) return;
    cancelLassoDrag(false);
    clearLassoSelection();
    cancelSnapDrag();
    st.selectedSnapId = null;
    const tpl = currentTemplate();
    const clonedSnaps = getPageSnapshots(pg).map((s, idx) => ({
      ...s,
      id: (s.kind === 'formula' ? 'formula-' : 'snap-') + Date.now() + '-' + idx + '-' + Math.random().toString(36).slice(2, 5),
    }));
    const clonedPage = {
      id: Date.now() + Math.random(),
      strokes: cloneStrokes(pg.strokes || []),
      undoStack: [],
      redoStack: [],
      snapshots: clonedSnaps,
      template: tpl,
    };
    const nextIdx = st.currentPageIdx + 1;
    st.pages.splice(nextIdx, 0, clonedPage);
    st.currentPageIdx = nextIdx;
    st.template = tpl;
    clonedSnaps.forEach((s) => {
      if (s && s.kind !== 'vector' && s.kind !== 'formula' && s.url) ensureSnapshotLoaded(s.url);
    });
    renderBaseSheet();
    updateToolbarUI();
    scheduleAutoSave();
  }

  function deleteCurrentPage() {
    if (st.pages.length <= 1) return;
    cancelLassoDrag(false);
    clearLassoSelection();
    cancelSnapDrag();
    st.selectedSnapId = null;
    st.pages.splice(st.currentPageIdx, 1);
    if (st.currentPageIdx >= st.pages.length) {
      st.currentPageIdx = st.pages.length - 1;
    }
    st.template = currentTemplate();
    getPageSnapshots(currentPage()).forEach((s) => {
      if (s && s.kind !== 'vector' && s.kind !== 'formula' && s.url) ensureSnapshotLoaded(s.url);
    });
    renderBaseSheet();
    updateToolbarUI();
    scheduleAutoSave();
  }


    function exportPagePNG() {
    const page = currentPage();
    if (!page) return;
    const snaps = getPageSnapshots(page);
    const pending = snaps.find((s) => s && s.visible && !isSvgSnapshot(s) && s.url && !snapshotCache.has(s.url));
    if (pending) {
      ensureSnapshotLoaded(pending.url, exportPagePNG);
      return;
    }

    const fmtSpec = currentFormat();
    const darkMode = GeoApp.state.darkMode;
    const pw = fmtSpec.w, ph = fmtSpec.h;
    const scale4K = 3840 / Math.max(pw, ph);
    const tw = Math.round(pw * scale4K), th = Math.round(ph * scale4K);

    const out = document.createElement('canvas');
    out.width = tw;
    out.height = th;
    const ctx = out.getContext('2d');
    ctx.save();
    ctx.setTransform(scale4K, 0, 0, scale4K, 0, 0);

    drawPageBackground(ctx, pw, ph, currentTemplate(), darkMode);

    for (let i = 0; i < snaps.length; i++) {
      const snap = snaps[i];
      if (!snap || !snap.visible) continue;
      if (isSvgSnapshot(snap)) {
        if (snap.kind === 'formula') drawFormulaSnapshotCanvas(ctx, snap);
        else drawVectorSnapshotCanvas(ctx, snap);
      } else if (snap.url && snapshotCache.has(snap.url)) {

        const img = snapshotCache.get(snap.url);
        if (img.width > 0 && img.height > 0) {
          ensureSnapshotRect(snap, img);
          ctx.save();
          ctx.globalAlpha = snap.opacity !== undefined ? snap.opacity : 0.85;
          ctx.drawImage(img, snap.x, snap.y, snap.w, snap.h);
          ctx.restore();
        }
      }
    }

    const tmpInk = document.createElement('canvas');
    tmpInk.width = tw;
    tmpInk.height = th;
    const inkCtx = tmpInk.getContext('2d');
    inkCtx.setTransform(scale4K, 0, 0, scale4K, 0, 0);
    const list = page.strokes || [];
    for (let i = 0; i < list.length; i++) drawStroke(inkCtx, list[i]);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(tmpInk, 0, 0);
    ctx.restore();

    const a = document.createElement('a');
    a.download = `GeoEspacio_Hoja_${st.currentPageIdx + 1}_4K.png`;
    a.href = out.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function buildMultiPagePdfBlob(jpegPages) {
    const enc = new TextEncoder();
    const chunks = [];
    const offsets = [0];
    let pos = 0;
    const pushStr = (s) => { const b = enc.encode(s); chunks.push(b); pos += b.length; };
    const pushBytes = (b) => { chunks.push(b); pos += b.length; };
    const startObj = (id) => { offsets[id] = pos; pushStr(`${id} 0 obj\n`); };

    pushStr('%PDF-1.4\n');
    pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

    const kids = jpegPages.map((_, i) => `${5 + i * 3} 0 R`).join(' ');
    startObj(1);
    pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    startObj(2);
    pushStr(`<< /Type /Pages /Kids [${kids}] /Count ${jpegPages.length} >>\nendobj\n`);

    jpegPages.forEach((p, i) => {
      const imgId = 3 + i * 3, cntId = 4 + i * 3, pgId = 5 + i * 3;
      const wPt = Number(p.wPt).toFixed(2), hPt = Number(p.hPt).toFixed(2);
      startObj(imgId);
      pushStr(`<< /Type /XObject /Subtype /Image /Width ${p.imgW} /Height ${p.imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`);
      pushBytes(p.bytes);
      pushStr('\nendstream\nendobj\n');

      const content = `q\n${wPt} 0 0 ${hPt} 0 0 cm\n/Im${i} Do\nQ\n`;
      startObj(cntId);
      pushStr(`<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);

      startObj(pgId);
      pushStr(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt} ${hPt}] /Resources << /XObject << /Im${i} ${imgId} 0 R >> >> /Contents ${cntId} 0 R >>\nendobj\n`);
    });

    const totalObjs = 2 + jpegPages.length * 3;
    const xrefPos = pos;
    pushStr(`xref\n0 ${totalObjs + 1}\n0000000000 65535 f \n`);
    for (let id = 1; id <= totalObjs; id++) pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
    pushStr(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);
    return new Blob(chunks, { type: 'application/pdf' });
  }

  async function exportNotebookPDF() {
    if (!st.pages.length) return;
    const pendingUrls = new Set();
    st.pages.forEach((pg) => {
      getPageSnapshots(pg).forEach((s) => {
        if (s && s.visible && !isSvgSnapshot(s) && s.url && !snapshotCache.has(s.url)) {
          pendingUrls.add(s.url);
        }
      });
    });

    if (pendingUrls.size) {
      await Promise.all(
        Array.from(pendingUrls).map(
          (url) =>
            new Promise((resolve) => {
              const img = new Image();
              img.onload = () => {
                snapshotCache.set(url, img);
                resolve();
              };
              img.onerror = () => resolve();
              img.src = url;
            })
        )
      );
    }

    const fmtSpec = currentFormat();
    const darkMode = GeoApp.state.darkMode;
    const pw = fmtSpec.w;
    const ph = fmtSpec.h;
    const scale = 2.2;
    const tw = Math.round(pw * scale);
    const th = Math.round(ph * scale);
    const wPt = pw * 0.75;
    const hPt = ph * 0.75;

    const out = document.createElement('canvas');
    out.width = tw;
    out.height = th;
    const ctx = out.getContext('2d');

    const tmpInk = document.createElement('canvas');
    tmpInk.width = tw;
    tmpInk.height = th;
    const inkCtx = tmpInk.getContext('2d');

    const jpegPages = [];
    for (let pIdx = 0; pIdx < st.pages.length; pIdx++) {
      const pg = st.pages[pIdx];
      const tpl = (pg && pg.template) || st.template || 'grid';
      const snaps = getPageSnapshots(pg);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, tw, th);
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawPageBackground(ctx, pw, ph, tpl, darkMode);

      for (let i = 0; i < snaps.length; i++) {
        const snap = snaps[i];
        if (!snap || !snap.visible) continue;
        if (isSvgSnapshot(snap)) {
          if (snap.kind === 'formula') drawFormulaSnapshotCanvas(ctx, snap);
          else drawVectorSnapshotCanvas(ctx, snap);
        } else if (snap.url && snapshotCache.has(snap.url)) {

          const img = snapshotCache.get(snap.url);
          if (img.width > 0 && img.height > 0) {
            ensureSnapshotRect(snap, img);
            ctx.save();
            ctx.globalAlpha = snap.opacity !== undefined ? snap.opacity : 0.85;
            ctx.drawImage(img, snap.x, snap.y, snap.w, snap.h);
            ctx.restore();
          }
        }
      }

      inkCtx.setTransform(1, 0, 0, 1, 0, 0);
      inkCtx.clearRect(0, 0, tw, th);
      inkCtx.setTransform(scale, 0, 0, scale, 0, 0);
      const list = (pg && pg.strokes) || [];
      for (let i = 0; i < list.length; i++) drawStroke(inkCtx, list[i]);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(tmpInk, 0, 0);
      ctx.restore();

      const dataUrl = out.toDataURL('image/jpeg', 0.92);
      const bin = atob(dataUrl.split(',')[1]);
      const bytes = new Uint8Array(bin.length);
      for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
      jpegPages.push({ bytes, imgW: tw, imgH: th, wPt, hPt });
    }

    const blob = buildMultiPagePdfBlob(jpegPages);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.download = 'GeoEspacio_Cuaderno.pdf';
    a.href = url;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  }

    function exportPageSVG() {
    const page = currentPage();

    if (!page) return;
    const snaps = getPageSnapshots(page);
    const pending = snaps.find((s) => s && s.visible && !isSvgSnapshot(s) && s.url && !snapshotCache.has(s.url));
    if (pending) {
      ensureSnapshotLoaded(pending.url, exportPageSVG);
      return;
    }

    const fmtSpec = currentFormat();
    const darkMode = GeoApp.state.darkMode;
    const pw = fmtSpec.w,
      ph = fmtSpec.h;

    const bgSvg = buildPageBackgroundSvg(pw, ph, currentTemplate(), darkMode);
    let snapSvg = '';
    for (let i = 0; i < snaps.length; i++) {
      const snap = snaps[i];
      if (!snap || !snap.visible) continue;
      if (isSvgSnapshot(snap)) {
        snapSvg += snap.kind === 'formula' ? buildFormulaSnapshotSvg(snap) : buildVectorSnapshotSvg(snap);
      } else if (snap.url && snapshotCache.has(snap.url)) {


        const img = snapshotCache.get(snap.url);
        if (img.width > 0 && img.height > 0) {
          ensureSnapshotRect(snap, img);
          const op = snap.opacity !== undefined ? snap.opacity : 0.85;
          snapSvg += `<image href="${snap.url}" x="${fmtNum(snap.x)}" y="${fmtNum(snap.y)}" width="${fmtNum(snap.w)}" height="${fmtNum(snap.h)}" opacity="${fmtNum(op)}" preserveAspectRatio="none"/>`;
        }
      }
    }

    const inkSvg = buildVectorInkSvgContent(page.strokes || [], pw, ph, 'geo-exp-m');

    const fullSvg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${pw} ${ph}" shape-rendering="geometricPrecision">${bgSvg}${snapSvg}${inkSvg}</svg>`;
    const blob = new Blob([fullSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.download = `GeoEspacio_Hoja_${st.currentPageIdx + 1}.svg`;
    a.href = url;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }





   function clearLiveCanvas() {
    const live = dom.liveCanvas;
    if (!live) return;
    const ctx = liveCtx || live.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, live.width, live.height);
  }

  function clearHoldTimer() {
    if (holdTimer !== null) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    holdAnchorClient = null;
  }

  function redrawLiveStroke(stroke) {
    clearLiveCanvas();
    const live = dom.liveCanvas;
    if (!live || !stroke) return;
    const dpr = liveDpr || live.width / currentFormat().w;
    if (!Number.isFinite(dpr) || dpr <= 0) return;
    const ctx = liveCtx || live.getContext('2d');
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawStroke(ctx, stroke, true);
    ctx.restore();
  }


    let shapeBadgeTimer = null;
  
  function showQuickShapeToast(label) {
    if (!dom.shapeBadge || !label) return;
    dom.shapeBadge.textContent = label;
    dom.shapeBadge.classList.remove('hidden');
    clearTimeout(shapeBadgeTimer);
    shapeBadgeTimer = setTimeout(() => {
      if (dom.shapeBadge) dom.shapeBadge.classList.add('hidden');
    }, 950);
  }
  
  function triggerHoldStraighten() {
    holdTimer = null;
    if (!activeStroke || activeStroke.kind !== 'freehand' || activeStroke.straightened) return;
    if (activeStroke.tool !== 'pen' && activeStroke.tool !== 'highlighter') return;
    const pts = activeStroke.points;
    if (!pts || pts.length < 2) return;
    
    const rec = recognizeGeometricShape(pts);
    if (!rec) return;
    
    const lastPt = pts[pts.length - 1];
    activeStroke.kind = 'shape';
    activeStroke.shape = rec.shape;
    activeStroke.straightened = true;
    activeStroke.hasPressure = false;
    activeStroke.x1 = rec.x1;
    activeStroke.y1 = rec.y1;
    activeStroke.x2 = rec.x2;
    activeStroke.y2 = rec.y2;
    
    let toastLabel = rec.label;
    if (rec.shape === 'line') {
      const snapped = snapLineEndpointAngle(rec.x1, rec.y1, rec.x2, rec.y2, 6);
      activeStroke.x2 = snapped.x;
      activeStroke.y2 = snapped.y;
      activeStroke.points = [{ x: rec.x1, y: rec.y1 }, { x: snapped.x, y: snapped.y }];
      activeStroke.snapEdit = { mode: 'line' };
      if (snapped.snapped) toastLabel = `${rec.label} · ${snapped.deg % 180}°`;
    } else {
      if (rec.vertices) activeStroke.vertices = rec.vertices.map((v) => ({ x: v.x, y: v.y }));
      const cx = rec.cx !== undefined ? rec.cx : (rec.x1 + rec.x2) / 2;
      const cy = rec.cy !== undefined ? rec.cy : (rec.y1 + rec.y2) / 2;
      const baseR = Math.max(12, Math.hypot(lastPt.x - cx, lastPt.y - cy));
      activeStroke.snapEdit = {
        mode: 'scale',
        cx,
        cy,
        baseR,
        orig: {
          x1: rec.x1,
          y1: rec.y1,
          x2: rec.x2,
          y2: rec.y2,
          vertices: rec.vertices ? rec.vertices.map((v) => ({ x: v.x, y: v.y })) : null,
        },
      };
    }
    
    redrawLiveStroke(activeStroke);
    showQuickShapeToast(toastLabel);
  }


  function updateHoldStraighten(clientX, clientY) {
    if (!activeStroke || activeStroke.kind !== 'freehand' || activeStroke.straightened) return;
    if (activeStroke.tool !== 'pen' && activeStroke.tool !== 'highlighter') return;
    if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return;
    if (!holdAnchorClient || Math.hypot(clientX - holdAnchorClient.x, clientY - holdAnchorClient.y) >= 4) {
      holdAnchorClient = { x: clientX, y: clientY };
      if (holdTimer !== null) clearTimeout(holdTimer);
      holdTimer = setTimeout(triggerHoldStraighten, 450);
    }
  }


  function drawLiveSegment(stroke, prevPt, currPt, ctx) {
    if (!ctx) return;
    if (stroke.hasPressure) {
      const scale = ((prevPt.pScale || 1) + (currPt.pScale || 1)) / 2;
      ctx.lineWidth = Math.max(0.8, stroke.size * scale);
    }
    const midX = (prevPt.x + currPt.x) / 2,
      midY = (prevPt.y + currPt.y) / 2;
    const start = prevMid || prevPt;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.quadraticCurveTo(prevPt.x, prevPt.y, midX, midY);
    ctx.stroke();
    prevMid = { x: midX, y: midY };
  }

    function injectToolbarDockStyles() {
    if (document.getElementById('nb-toolbar-dock-styles')) return;
    const style = document.createElement('style');
    style.id = 'nb-toolbar-dock-styles';
    style.textContent = `
       #nb-toolbar-wrap[data-dock] {
        position: absolute !important;
        z-index: 25 !important;
        width: auto !important;
        height: auto !important;
        max-width: none !important;
        overflow: visible !important;
        margin: 0 !important;
        padding: 0 !important;
        pointer-events: none;
      }

      #nb-toolbar-wrap[data-dock] > * {
        pointer-events: auto;
      }
      #nb-toolbar-wrap[data-dock="top"] {
        top: 10px !important; bottom: auto !important;
        left: 8px !important; right: 8px !important;
        transform: none !important;
        display: flex !important;
        justify-content: center !important;
        align-items: flex-start !important;
      }
      #nb-toolbar-wrap[data-dock="bottom"] {
        bottom: 12px !important; top: auto !important;
        left: 8px !important; right: 8px !important;
        transform: none !important;
        display: flex !important;
        justify-content: center !important;
        align-items: flex-end !important;
      }
      #nb-toolbar-wrap[data-dock="left"] {
        left: 10px !important; right: auto !important;
        top: 10px !important; bottom: 12px !important;
        transform: none !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: center !important;
        align-items: flex-start !important;
      }
      #nb-toolbar-wrap[data-dock="right"] {
        right: 10px !important; left: auto !important;
        top: 10px !important; bottom: 12px !important;
        transform: none !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: center !important;
        align-items: flex-end !important;
      }

      #nb-toolbar-wrap[data-dock="top"] .nb-tools-bar,
      #nb-toolbar-wrap[data-dock="bottom"] .nb-tools-bar {
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: nowrap !important;
        justify-content: flex-start !important;
        align-items: center !important;
        max-width: calc(100% - 16px) !important;
        overflow: hidden !important;
        gap: 2px !important;
        border-radius: 9999px !important;
      }
      #nb-toolbar-wrap[data-dock="top"] .nb-tools-track,
      #nb-toolbar-wrap[data-dock="bottom"] .nb-tools-track {
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: nowrap !important;
        align-items: center !important;
        gap: 2px !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        touch-action: pan-x !important;
        -webkit-overflow-scrolling: touch;
        min-width: 0 !important;
        flex: 1 1 auto !important;
        scrollbar-width: none;
      }
      #nb-toolbar-wrap[data-dock="left"] .nb-tools-bar,
      #nb-toolbar-wrap[data-dock="right"] .nb-tools-bar {
        display: flex !important;
        flex-direction: column !important;
        flex-wrap: nowrap !important;
        justify-content: flex-start !important;
        align-items: center !important;
        max-height: calc(100% - 24px) !important;
        overflow: hidden !important;
        gap: 3px !important;
        padding: 6px 4px !important;
        border-radius: 9999px !important;
      }
      #nb-toolbar-wrap[data-dock="left"] .nb-tools-track,
      #nb-toolbar-wrap[data-dock="right"] .nb-tools-track {
        display: flex !important;
        flex-direction: column !important;
        flex-wrap: nowrap !important;
        align-items: center !important;
        gap: 3px !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        touch-action: pan-y !important;
        -webkit-overflow-scrolling: touch;
        min-height: 0 !important;
        flex: 1 1 auto !important;
        scrollbar-width: none;
      }
      #nb-toolbar-wrap .nb-tools-track > * {
        flex-shrink: 0 !important;
      }
      #nb-toolbar-wrap .nb-tools-fixed {
        display: flex !important;
        flex-direction: row;
        align-items: center;
        gap: 2px;
        flex: 0 0 auto !important;
      }
      #nb-toolbar-wrap[data-dock="left"] .nb-tools-fixed,
      #nb-toolbar-wrap[data-dock="right"] .nb-tools-fixed {
        flex-direction: column;
      }
      #nb-toolbar-wrap[data-dock="left"] .nb-tools-fixed .nb-dock-sep,
      #nb-toolbar-wrap[data-dock="right"] .nb-tools-fixed .nb-dock-sep {
        width: 18px !important;
        height: 1px !important;
        margin: 2px 0 !important;
      }
      #nb-toolbar-wrap .nb-tools-track::-webkit-scrollbar,
      #nb-toolbar-wrap .nb-tools-bar::-webkit-scrollbar {
        display: none;
      }
      @keyframes nbDockSpring {
        0% { transform: scale(0.9); opacity: 0.65; }
        65% { transform: scale(1.02); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
      #nb-toolbar-wrap.nb-dock-spring .nb-tools-bar {
        animation: nbDockSpring 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      #nb-drag-pill {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 60;
        height: 34px;
        padding: 0 12px;
        border-radius: 9999px;
        border: 1px solid var(--hud-border, rgba(148,163,184,0.35));
        background: var(--hud-bg, rgba(255,255,255,0.78));
        color: var(--hud-color, #0f172a);
        box-shadow: 0 12px 28px -6px rgba(14,165,233,0.35), inset 0 1px 0 rgba(255,255,255,0.6);
        backdrop-filter: blur(14px) saturate(150%);
        -webkit-backdrop-filter: blur(14px) saturate(150%);
        display: none;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 600;
        pointer-events: none;
        will-change: transform;
      }
      #nb-dock-ghost {
        position: absolute;
        z-index: 22;
        border-radius: 9999px;
        border: 1.5px dashed rgba(56, 189, 248, 0.72);
        background: rgba(56, 189, 248, 0.14);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        pointer-events: none;
        display: none;
        transition: all 0.14s ease;
      }
      #nb-toolbar-wrap .nb-tools-bar::-webkit-scrollbar {
        display: none;
      }

      #nb-toolbar-wrap[data-dock="left"] .nb-tools-track .nb-dock-sep,
      #nb-toolbar-wrap[data-dock="right"] .nb-tools-track .nb-dock-sep,
      #nb-toolbar-wrap[data-dock="left"] .nb-tools-track > .w-px,
      #nb-toolbar-wrap[data-dock="right"] .nb-tools-track > .w-px {
        width: 18px !important;
        height: 1px !important;
        margin: 2px 0 !important;
      }

      #nb-toolbar-wrap[data-dock="left"] .nb-quick-strip,
      #nb-toolbar-wrap[data-dock="right"] .nb-quick-strip {
        display: grid !important;
        grid-template-columns: repeat(2, 1fr);
        justify-items: center;
        align-items: center;
        gap: 4px !important;
        padding: 5px 4px !important;
      }
      #nb-toolbar-wrap[data-dock="left"] .nb-quick-strip > span,
      #nb-toolbar-wrap[data-dock="right"] .nb-quick-strip > span {
        grid-column: 1 / -1;
        width: 100% !important;
        height: 1px !important;
        margin: 1px 0 !important;
      }
      #nb-toolbar-wrap[data-dock="left"] .nb-quick-strip > button[data-quick-size],
      #nb-toolbar-wrap[data-dock="right"] .nb-quick-strip > button[data-quick-size] {
        grid-column: 1 / -1;
      }

      #nb-toolbar-wrap[data-compact="true"] .nb-tools-bar,
      #nb-toolbar-wrap[data-narrow="true"] .nb-tools-bar {
        padding: 4px 6px !important;
        gap: 2px !important;
      }
      #nb-toolbar-wrap[data-compact="true"] .nb-tools-bar button:not([data-quick-color]):not([data-quick-size]),
      #nb-toolbar-wrap[data-narrow="true"] .nb-tools-bar button:not([data-quick-color]):not([data-quick-size]) {
        padding: 5px !important;
        border-radius: 10px !important;
      }
      #nb-toolbar-wrap[data-compact="true"] .nb-tools-bar button svg,
      #nb-toolbar-wrap[data-narrow="true"] .nb-tools-bar button svg {
        width: 15px !important;
        height: 15px !important;
      }
      #nb-toolbar-wrap[data-compact="true"] .nb-quick-strip,
      #nb-toolbar-wrap[data-narrow="true"] .nb-quick-strip {
        padding: 3px 5px !important;
        gap: 4px !important;
      }
      #nb-toolbar-wrap[data-compact="true"] .nb-quick-strip button[data-quick-color],
      #nb-toolbar-wrap[data-narrow="true"] .nb-quick-strip button[data-quick-color] {
        width: 13px !important;
        height: 13px !important;
      }

      #nb-toolbar-wrap[data-dock][data-collapsed="true"] .nb-tools-bar {
        display: none !important;
      }
      #nb-toolbar-wrap[data-dock][data-collapsed="false"] .nb-restore-btn {
        display: none !important;
      }


            #nb-toolbar-wrap[data-dock="left"] .nb-tools-track > div:not(.nb-quick-strip),
      #nb-toolbar-wrap[data-dock="right"] .nb-tools-track > div:not(.nb-quick-strip) {
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        gap: 3px !important;
      }
      #nb-toolbar-wrap[data-dock="left"][data-compact="true"] .nb-tools-bar,
      #nb-toolbar-wrap[data-dock="right"][data-compact="true"] .nb-tools-bar,
      #nb-toolbar-wrap[data-dock="left"][data-narrow="true"] .nb-tools-bar,
      #nb-toolbar-wrap[data-dock="right"][data-narrow="true"] .nb-tools-bar {
        padding: 4px 3px !important;
      }

      #nb-toolbar-wrap[data-dock] .nb-dock-pop {
        position: absolute !important;
        z-index: 30 !important;
        margin: 0 !important;
        max-width: min(290px, calc(var(--nb-panel-w, 100vw) - 24px)) !important;
        max-height: 70vh !important;
        overflow-y: auto !important;
        background: var(--hud-bg, rgba(255,255,255,0.82)) !important;
        border-color: var(--hud-border, rgba(148,163,184,0.32)) !important;
        box-shadow: var(--hud-shadow, 0 18px 36px -8px rgba(15,23,42,0.18)) !important;
        backdrop-filter: blur(14px) saturate(150%) !important;
        -webkit-backdrop-filter: blur(14px) saturate(150%) !important;
      }
      #nb-toolbar-wrap[data-dock="top"] .nb-dock-pop {
        top: calc(100% + 8px) !important; bottom: auto !important;
        left: 50% !important; right: auto !important;
        transform: translateX(-50%) !important;
      }
      #nb-toolbar-wrap[data-dock="bottom"] .nb-dock-pop {
        bottom: calc(100% + 8px) !important; top: auto !important;
        left: 50% !important; right: auto !important;
        transform: translateX(-50%) !important;
      }
      #nb-toolbar-wrap[data-dock="left"] .nb-dock-pop {
        left: calc(100% + 8px) !important; right: auto !important;
        top: 50% !important; bottom: auto !important;
        transform: translateY(-50%) !important;
        max-width: min(280px, calc(var(--nb-panel-w, 100vw) - 74px)) !important;
      }
           #nb-toolbar-wrap[data-dock="right"] .nb-dock-pop {
        right: calc(100% + 8px) !important; left: auto !important;
        top: 50% !important; bottom: auto !important;
        transform: translateY(-50%) !important;
        max-width: min(280px, calc(var(--nb-panel-w, 100vw) - 74px)) !important;
      }
      #nb-toolbar-wrap[data-dock="free"] {
        right: auto !important;
        bottom: auto !important;
        transform: none !important;
        display: flex !important;
        align-items: center !important;
      }
      #nb-toolbar-wrap[data-dock="free"] .nb-tools-bar {
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: wrap !important;
        justify-content: center !important;
        align-items: center !important;
        max-width: calc(var(--nb-panel-w, 100vw) - 20px) !important;
        max-height: 36vh;
        overflow-y: auto;
        row-gap: 3px !important;
        column-gap: 2px !important;
        border-radius: 16px !important;
        scrollbar-width: none;
      }
      #nb-toolbar-wrap[data-dock="free"][data-free-v="down"] .nb-dock-pop {
        top: calc(100% + 8px) !important; bottom: auto !important;
      }
      #nb-toolbar-wrap[data-dock="free"][data-free-v="up"] .nb-dock-pop {
        bottom: calc(100% + 8px) !important; top: auto !important;
      }
      #nb-toolbar-wrap[data-dock="free"][data-free-h="left"] .nb-dock-pop {
        left: 0 !important; right: auto !important; transform: none !important;
      }
      #nb-toolbar-wrap[data-dock="free"][data-free-h="right"] .nb-dock-pop {
        right: 0 !important; left: auto !important; transform: none !important;
      }
      #nb-toolbar-wrap[data-dock="free"][data-free-h="center"] .nb-dock-pop {
        left: 50% !important; right: auto !important; transform: translateX(-50%) !important;
      }

    `;

    document.head.appendChild(style);
  }

    function positionFreeToolbar(panel) {
    if (!dom.toolbarWrap || !st.toolbarFreePos) return;
    const host = panel || (dom.desk && dom.desk.parentElement) || dom.toolbarWrap.parentElement;
    if (!host) return;
        const pad = 8;
    const pw = host.clientWidth;
    const ph = host.clientHeight;
    dom.toolbarWrap.style.left = `${pad}px`;
    dom.toolbarWrap.style.top = `${pad}px`;
    const w = dom.toolbarWrap.offsetWidth || 0;
    const h = dom.toolbarWrap.offsetHeight || 0;

    const left = Math.max(pad, Math.min(Math.max(pad, pw - w - pad), st.toolbarFreePos.left));
    const top = Math.max(pad, Math.min(Math.max(pad, ph - h - pad), st.toolbarFreePos.top));
    st.toolbarFreePos.left = left;
    st.toolbarFreePos.top = top;
    dom.toolbarWrap.style.left = `${Math.round(left)}px`;
    dom.toolbarWrap.style.top = `${Math.round(top)}px`;
    dom.toolbarWrap.dataset.freeV = (top + h / 2) > ph / 2 ? 'up' : 'down';
    dom.toolbarWrap.dataset.freeH = (left + w / 2) < pw * 0.33 ? 'left' : (left + w / 2) > pw * 0.67 ? 'right' : 'center';
  }

  function applyToolbarDockLayout() {
    if (!dom.toolbarWrap) return;
    const dock = (st.toolbarDock === 'free' && st.toolbarFreePos)
      ? 'free'
      : (['top', 'bottom', 'left', 'right'].includes(st.toolbarDock) ? st.toolbarDock : 'top');
    const panel = (dom.desk && dom.desk.parentElement) || dom.toolbarWrap.parentElement;
    if (panel && getComputedStyle(panel).position === 'static') {
      panel.style.position = 'relative';
    }
    const panelW = panel ? panel.clientWidth : st.deskWidth;
    st.toolbarNarrow = panelW > 0 && panelW < 620;
    if (panelW > 0) dom.toolbarWrap.style.setProperty('--nb-panel-w', `${panelW}px`);

    dom.toolbarWrap.dataset.dock = dock;
    dom.toolbarWrap.dataset.collapsed = String(Boolean(st.toolbarCollapsed));
    dom.toolbarWrap.dataset.compact = String(Boolean(st.toolbarCompact));
    dom.toolbarWrap.dataset.narrow = String(Boolean(st.toolbarNarrow));
    if (dock === 'free') {
      positionFreeToolbar(panel);
    } else {
      dom.toolbarWrap.style.left = '';
      dom.toolbarWrap.style.top = '';
      delete dom.toolbarWrap.dataset.freeV;
      delete dom.toolbarWrap.dataset.freeH;
    }


    if (dom.btnToolbarCollapse) {
      const rot = dock === 'bottom' ? 180 : dock === 'left' ? -90 : dock === 'right' ? 90 : 0;
      const svg = dom.btnToolbarCollapse.querySelector('svg');
      if (svg) svg.style.transform = `rotate(${rot}deg)`;
    }
    if (dom.btnToolbarRestore) {
      const lbl = dom.btnToolbarRestore.querySelector('.nb-restore-lbl');
      if (lbl) lbl.classList.toggle('hidden', dock === 'left' || dock === 'right');
    }

    if (dom.desk) {
      requestAnimationFrame(() => {
        if (!dom.desk || !dom.toolbarWrap) return;
        const barEl = dom.toolsBar;
        const barH = (!st.toolbarCollapsed && barEl) ? barEl.offsetHeight : 0;
        const barW = (!st.toolbarCollapsed && barEl) ? barEl.offsetWidth : 0;

        if (dom.exportMenu) {
          dom.exportMenu.style.top = dock === 'bottom' ? 'auto' : dock === 'top' && barH ? `${barH + 18}px` : '14px';
          dom.exportMenu.style.bottom = dock === 'bottom' ? `${barH + 22}px` : 'auto';
          dom.exportMenu.style.right = (!st.toolbarCollapsed && dock === 'right' && barW) ? `${barW + 18}px` : '12px';
        }
        if (dom.btnUnlockSnapFloat) {
          dom.btnUnlockSnapFloat.style.top = (dock === 'top' && barH) ? `${barH + 18}px` : '12px';
          dom.btnUnlockSnapFloat.style.left = (!st.toolbarCollapsed && dock === 'left' && barW) ? `${barW + 18}px` : '12px';
        }

        dom.desk.style.paddingTop = dock === 'top' && barH ? `${barH + 20}px` : '';
        dom.desk.style.paddingBottom = dock === 'bottom' && barH ? `${barH + 24}px` : '';
        dom.desk.style.paddingLeft = dock === 'left' && barW ? `${barW + 20}px` : '';
        dom.desk.style.paddingRight = dock === 'right' && barW ? `${barW + 20}px` : '';
        const sidePad = (!st.toolbarCollapsed && (dock === 'left' || dock === 'right')) ? (barW + 16) : 0;
        const nextW = Math.max(220, dom.desk.clientWidth - 36 - sidePad);
        if (Math.abs(nextW - st.deskWidth) > 2) {
          st.deskWidth = nextW;
          updateSheetDisplaySize();
        }
      });
    }
  }

  function setToolbarDock(pos) {
    if (!['top', 'bottom', 'left', 'right'].includes(pos)) return;
    st.toolbarFreePos = null;
    st.toolbarDock = pos;

    try { localStorage.setItem('geo_nb_dock', pos); } catch {}
    applyToolbarDockLayout();
    updateToolbarUI();
  }

  function toggleToolbarCollapsed(forceVal) {
    st.toolbarCollapsed = typeof forceVal === 'boolean' ? forceVal : !st.toolbarCollapsed;
    if (st.toolbarCollapsed) st.openPopover = null;
    applyToolbarDockLayout();
    updateToolbarUI();
  }

  function toggleToolbarCompact() {
    st.toolbarCompact = !st.toolbarCompact;
    try { localStorage.setItem('geo_nb_compact', st.toolbarCompact ? '1' : '0'); } catch {}
    applyToolbarDockLayout();
    updateToolbarUI();
  }

  function updateToolbarUI() {
    const darkMode = GeoApp.state.darkMode;

    const isPenMode = true;
    const page = currentPage();
    const shapeAct = isShapeTool(st.tool);
    const eraserAct = isEraserTool(st.tool);

    if (dom.btnPen) {
      dom.btnPen.className = `relative p-2 rounded-xl active:scale-95 transition ${st.tool === 'pen' && isPenMode ? 'bg-sky-500 text-white' : 'hover:bg-slate-500/10'}`;
    }
    if (dom.penColorDot) dom.penColorDot.style.backgroundColor = resolveColor(st.colorId);
    if (dom.quickColorBtns) {
      dom.quickColorBtns.forEach((btn) => {
        const cid = btn.dataset.quickColor;
        const active = cid === st.colorId && st.tool === 'pen' && isPenMode;
        btn.style.backgroundColor = resolveColor(cid);
        btn.className = `w-4 h-4 rounded-full transition active:scale-90 ${active ? 'scale-110 ring-2 ring-sky-500 ring-offset-1 ring-offset-transparent opacity-100' : 'opacity-75 hover:opacity-100'}`;
      });
    }
    if (dom.btnQuickPenSize) {
      const preset = PEN_PRESETS[getPenPresetIndex(st.penSize)];
      const active = st.tool === 'pen' && isPenMode;
      dom.btnQuickPenSize.textContent = preset.label;
      dom.btnQuickPenSize.title = `${preset.title} (clic para cambiar)`;
      dom.btnQuickPenSize.className = `w-5 h-5 rounded-md text-[10px] font-mono font-bold leading-none flex items-center justify-center active:scale-90 transition ${active ? 'bg-sky-500/20 text-sky-500' : 'hover:bg-slate-500/15 opacity-80'}`;
    }
    if (dom.lassoOverlay && !dom.lassoOverlay.classList.contains('hidden')) {
      updateLassoOverlay();
    }

    if (dom.btnHighlighter) {
      dom.btnHighlighter.className = `p-2 rounded-xl active:scale-95 transition ${st.tool === 'highlighter' && isPenMode ? 'bg-amber-500 text-white' : 'hover:bg-slate-500/10'}`;
    }
    if (dom.btnEraser) {
      dom.btnEraser.className = `p-2 rounded-xl active:scale-95 transition ${eraserAct && isPenMode ? 'bg-rose-500 text-white' : 'hover:bg-slate-500/10'}`;
    }
        if (dom.btnShapes) {
      dom.btnShapes.className = `p-2 rounded-xl active:scale-95 transition ${shapeAct && isPenMode ? 'bg-indigo-500 text-white' : 'hover:bg-slate-500/10'}`;
    }
        if (dom.btnDashed) {
      dom.btnDashed.className = `p-2 rounded-xl active:scale-95 transition ${st.dashed ? 'bg-sky-500 text-white' : 'hover:bg-slate-500/10'}`;
      dom.btnDashed.setAttribute('aria-pressed', String(st.dashed));
    }
    if (dom.btnLasso) {
      dom.btnLasso.className = `p-2 rounded-xl active:scale-95 transition ${st.tool === 'lasso' && isPenMode ? 'bg-violet-500 text-white' : 'hover:bg-slate-500/10'}`;
    }


    if (dom.btnPopoverSheet) {
      dom.btnPopoverSheet.className = `p-2 rounded-xl transition ${st.openPopover === 'sheet' ? 'bg-sky-500 text-white' : 'hover:bg-slate-500/10'}`;
    }

    ['line', 'rect', 'triangle', 'circle'].forEach((sh) => {
      const icon = document.getElementById(`shape-icon-${sh}`);
      if (icon) icon.classList.toggle('hidden', st.shapeMode !== sh);
    });

        if (dom.btnUndo) dom.btnUndo.disabled = !(page && page.undoStack && page.undoStack.length);
    if (dom.btnRedo) dom.btnRedo.disabled = !(page && page.redoStack && page.redoStack.length);


    const showBrush = st.openPopover === 'pen' || st.openPopover === 'highlighter';
    if (dom.popBrush) dom.popBrush.classList.toggle('hidden', !showBrush);
    if (dom.popEraser) {
      const showEr = st.openPopover === 'eraser';
      dom.popEraser.classList.toggle('hidden', !showEr);
      dom.popEraser.classList.toggle('flex', showEr);
    }
    if (dom.popShapes) {
      const showSh = st.openPopover === 'shapes';
      dom.popShapes.classList.toggle('hidden', !showSh);
      dom.popShapes.classList.toggle('flex', showSh);
    }
    if (dom.popSheet) dom.popSheet.classList.toggle('hidden', st.openPopover !== 'sheet');
    if (dom.restoreColorDot) {
      dom.restoreColorDot.style.backgroundColor = resolveColor(st.colorId);
    }


    document.querySelectorAll('.note-swatch').forEach((btn) => {
      const cid = btn.dataset.noteColor;
      const spec = NOTE_COLORS.find((c) => c.id === cid) || NOTE_COLORS[0];
      btn.style.backgroundColor = darkMode ? spec.darkHex : spec.lightHex;
      btn.className = `note-swatch w-7 h-7 rounded-full transition ${cid === st.colorId ? 'scale-110 ring-2 ring-sky-500 ring-offset-2 ring-offset-slate-900' : 'opacity-80'}`;
    });

    if (dom.sliderBrushSize && dom.valBrushSize) {
      const isPenPop = st.openPopover === 'pen' || (st.openPopover !== 'highlighter' && st.tool === 'pen');
      dom.sliderBrushSize.min = isPenPop ? '1' : '10';
      dom.sliderBrushSize.max = isPenPop ? '7' : '30';
      dom.sliderBrushSize.step = isPenPop ? '0.2' : '1';
      const val = isPenPop ? st.penSize : st.highlighterSize;
      dom.sliderBrushSize.value = String(val);
      dom.valBrushSize.textContent = isPenPop ? val.toFixed(1) : String(Math.round(val));
    }

    if (dom.sliderStabilizer && dom.valStabilizerLabel) {
      dom.sliderStabilizer.value = String(st.stabilization);
      dom.valStabilizerLabel.textContent = `${getStabilizerLabel(st.stabilization)} · ${st.stabilization}%`;
    }

    document.querySelectorAll('.eraser-mode-btn').forEach((btn) => {
      btn.className = `eraser-mode-btn px-3 py-1.5 rounded-xl font-medium ${st.tool === btn.dataset.eraserMode ? 'bg-rose-500 text-white' : 'hover:bg-slate-500/10'}`;
    });
    document.querySelectorAll('.shape-mode-btn').forEach((btn) => {
      btn.className = `shape-mode-btn px-2.5 py-1.5 rounded-xl flex items-center gap-1 font-medium ${st.tool === btn.dataset.shapeMode ? 'bg-indigo-500 text-white' : 'hover:bg-slate-500/10'}`;
    });

    if (dom.btnPenOnly && dom.penOnlyKnob) {
      dom.btnPenOnly.className = `w-10 h-5 rounded-full p-0.5 transition-colors ${st.penOnly ? 'bg-emerald-500' : darkMode ? 'bg-slate-700' : 'bg-slate-300'}`;
      dom.penOnlyKnob.className = `w-4 h-4 rounded-full bg-white transition-transform ${st.penOnly ? 'translate-x-5' : ''}`;
    }

            document.querySelectorAll('.sheet-format-btn').forEach((btn) => {
      btn.className = `sheet-format-btn py-1.5 rounded-xl text-[11px] font-medium ${btn.dataset.sheetFormat === st.sheetFormat ? 'bg-sky-500 text-white' : 'bg-slate-100 dark:bg-slate-800'}`;
    });

        const activeTpl = currentTemplate();
    document.querySelectorAll('.sheet-template-btn').forEach((btn) => {
      btn.className = `sheet-template-btn py-1.5 rounded-xl text-[11px] font-medium ${btn.dataset.sheetTemplate === activeTpl ? 'bg-sky-500 text-white' : 'bg-slate-100 dark:bg-slate-800'}`;
    });
    if (dom.btnTemplateCycle) {
      const meta = TEMPLATE_META[activeTpl] || TEMPLATE_META.grid;
      dom.btnTemplateCycle.innerHTML = meta.icon;
      dom.btnTemplateCycle.title = `Papel: ${meta.label} (clic para cambiar)`;
      dom.btnTemplateCycle.setAttribute('aria-label', `Papel: ${meta.label}`);
    }

    document.querySelectorAll('.sheet-zoom-btn').forEach((btn) => {

      btn.className = `sheet-zoom-btn py-1.5 rounded-xl text-[11px] font-medium ${String(btn.dataset.sheetZoom) === String(st.zoomMode) ? 'bg-sky-500 text-white' : 'bg-slate-100 dark:bg-slate-800'}`;
    });

    const snaps = getPageSnapshots(page);
    const activeSnap = getSelectedSnap() || (snaps.length ? snaps[snaps.length - 1] : null);
    if (dom.snapControls) {
      dom.snapControls.classList.toggle('hidden', snaps.length === 0);
      if (activeSnap) {
        if (dom.iconSnapEye && dom.iconSnapEyeOff) {
          dom.iconSnapEye.classList.toggle('hidden', !activeSnap.visible);
          dom.iconSnapEyeOff.classList.toggle('hidden', activeSnap.visible);
        }
        const defOp = activeSnap.kind === 'formula' ? 0.94 : activeSnap.kind === 'vector' ? 0.9 : 0.85;
        if (dom.sliderSnapOpacity) dom.sliderSnapOpacity.value = String(activeSnap.opacity !== undefined ? activeSnap.opacity : defOp);
        if (dom.btnSnapUnlockCtrl) {
          dom.btnSnapUnlockCtrl.classList.toggle('hidden', !activeSnap.locked);
        }
      }
    }
    updateUnlockFloatBtn();

    st.currentPageIdx = Math.max(0, Math.min(st.currentPageIdx || 0, Math.max(0, st.pages.length - 1)));

        if (dom.liveCanvas) {
      dom.liveCanvas.classList.remove('cursor-not-allowed', 'cursor-cell', 'cursor-crosshair');
      dom.liveCanvas.classList.add(!isPenMode ? 'cursor-not-allowed' : eraserAct ? 'cursor-cell' : 'cursor-crosshair');
      dom.liveCanvas.style.opacity = st.tool === 'highlighter' ? '0.32' : '1';
    }

  }

  function mutateCurrentPage(updater) {
    st.pages[st.currentPageIdx] = updater(currentPage());
    renderBaseSheet();
    updateToolbarUI();
    scheduleAutoSave();
  }


  function handleUndo() {
    const p = currentPage();
    if (!p || !p.undoStack || !p.undoStack.length) return;
    cancelLassoDrag(false);
    clearLassoSelection();
    cancelSnapDrag();
    st.selectedSnapId = null;
    const prev = p.undoStack[p.undoStack.length - 1];
    const curr = capturePageState(p);
    const nextRedo = [...(p.redoStack || []), curr];
    const trimmedRedo = nextRedo.length > MAX_HISTORY ? nextRedo.slice(nextRedo.length - MAX_HISTORY) : nextRedo;
    const restoredSnaps = Array.isArray(prev.snapshots) ? prev.snapshots.map((s) => ({ ...s })) : [];
    mutateCurrentPage((pg) => ({
      ...pg,
      strokes: Array.isArray(prev.strokes) ? prev.strokes.slice() : [],
      snapshots: restoredSnaps,
      undoStack: pg.undoStack.slice(0, -1),
      redoStack: trimmedRedo,
    }));

    restoredSnaps.forEach((s) => {
      if (s && s.kind !== 'vector' && s.kind !== 'formula' && s.url) ensureSnapshotLoaded(s.url);
    });
    updateSnapOverlay();
  }

  function handleRedo() {
    const p = currentPage();
    if (!p || !p.redoStack || !p.redoStack.length) return;
    cancelLassoDrag(false);
    clearLassoSelection();
    cancelSnapDrag();
    st.selectedSnapId = null;
    const next = p.redoStack[p.redoStack.length - 1];
    const curr = capturePageState(p);
    const restoredSnaps = Array.isArray(next.snapshots) ? next.snapshots.map((s) => ({ ...s })) : [];
    mutateCurrentPage((pg) => ({
      ...pg,
      strokes: Array.isArray(next.strokes) ? next.strokes.slice() : [],
      snapshots: restoredSnaps,
      undoStack: pushUndoState(pg, curr),
      redoStack: pg.redoStack.slice(0, -1),
    }));

    restoredSnaps.forEach((s) => {
      if (s && s.kind !== 'vector' && s.kind !== 'formula' && s.url) ensureSnapshotLoaded(s.url);
    });
    updateSnapOverlay();
  }


  function handleClearBoard() {
    clearHoldTimer();
    erasePreState = null;
    cancelLassoDrag(false);
    clearLassoSelection();
    cancelSnapDrag();
    st.selectedSnapId = null;
    activeStroke = null;
    activePointerId = null;
    activePointerType = null;
    emaPoint = null;
    prevMid = null;
    clearLiveCache();
    clearLiveCanvas();
    st.openPopover = null;
    mutateCurrentPage((pg) => {
      const hasContent = (pg.strokes && pg.strokes.length) || getPageSnapshots(pg).length > 0;
      return {
        ...pg,
        undoStack: hasContent ? pushUndoState(pg, capturePageState(pg)) : (pg.undoStack || []),
        strokes: [],
        redoStack: [],
        snapshots: [],
      };
    });
    updateSnapOverlay();
  }



  function ensureSnapshotLoaded(url, onReady) {
    if (!url) return;
    if (snapshotCache.has(url)) {
      renderBaseSheet();
      updateSnapOverlay();
      if (onReady) onReady();
      return;
    }
    const img = new Image();
    img.onload = () => {
      snapshotCache.set(url, img);
      renderBaseSheet();
      updateSnapOverlay();
      if (onReady) onReady();
    };
    img.src = url;
  }

    function handleInsertSnapshot() {
    const vec = GeoApp.motor3d && typeof GeoApp.motor3d.captureVector === 'function' ? GeoApp.motor3d.captureVector() : null;
    const vecData = vec && vec.kind === 'vector'
      ? (vec.data && Number.isFinite(vec.data.width) && Number.isFinite(vec.data.height) ? vec.data : vec)
      : null;

        const newId = 'snap-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);

    if (vecData && Number.isFinite(vecData.width) && Number.isFinite(vecData.height) && vecData.width > 0 && vecData.height > 0) {
      const newSnap = {
        id: newId,
        kind: 'vector',
        data: vecData,
        visible: true,
        locked: false,
        opacity: 0.9,
        strokeScale: 1.0,
        dotScale: 0.65,
        labelScale: 1.0,
        showFills: true,
        showLabels: true,
        showAngles: true,
        showMeasures: true,
        showAreaVol: true,
        showVertices: true,
        showSrcFormula: true,
        showSrcBuilder: true,
        x: null,
        y: null,
        w: null,
        h: null,
      };

      st.selectedSnapId = newSnap.id;
      mutateCurrentPage((pg) => ({
        ...pg,
        undoStack: pushUndoState(pg, capturePageState(pg)),
        redoStack: [],
        snapshots: [...getPageSnapshots(pg), newSnap],
      }));
    } else {
      const url = GeoApp.motor3d && typeof GeoApp.motor3d.captureClean === 'function' ? GeoApp.motor3d.captureClean() : null;
      if (!url) return;
      const newSnap = {
        id: newId,
        url,
        visible: true,
        locked: false,
        opacity: 0.85,
        x: null,
        y: null,
        w: null,
        h: null,
      };
      st.selectedSnapId = newSnap.id;
      mutateCurrentPage((pg) => ({
        ...pg,
        undoStack: pushUndoState(pg, capturePageState(pg)),
        redoStack: [],
        snapshots: [...getPageSnapshots(pg), newSnap],
      }));
      ensureSnapshotLoaded(url);
    }





    if (dom.btnCapture3d && dom.iconCaptureCam && dom.iconCaptureOk) {
      dom.btnCapture3d.classList.remove('hover:bg-slate-500/10', 'text-sky-500');
      dom.btnCapture3d.classList.add('bg-emerald-500', 'text-white');
      dom.iconCaptureCam.classList.add('hidden');
      dom.iconCaptureOk.classList.remove('hidden');
      clearTimeout(st.snapshotToastTimer);
      st.snapshotToastTimer = setTimeout(() => {
        dom.btnCapture3d.classList.remove('bg-emerald-500', 'text-white');
        dom.btnCapture3d.classList.add('hover:bg-slate-500/10', 'text-sky-500');
        dom.iconCaptureCam.classList.remove('hidden');
        dom.iconCaptureOk.classList.add('hidden');
      }, 1400);
    }
  }

    function handleInsertFormulaCard({ title, tex, cat } = {}) {
    const pg = currentPage();
    if (!pg) return;
    const cleanTitle = String(title || 'Fórmula').trim() || 'Fórmula';
    const cleanTex = String(tex || '').trim();
    const pretty = texToPrettyMath(cleanTex || cleanTitle);
    const prevState = capturePageState(pg);

    const newSnap = {
      id: 'formula-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      kind: 'formula',
      title: cleanTitle,
      tex: cleanTex,
      pretty,
      cat: String(cat || ''),
      visible: true,
      locked: false,
      opacity: 0.94,
      strokeScale: 1.0,
      labelScale: 1.0,
      showFills: true,
      showTitle: true,
      colorId: 'blue',
      x: null,
      y: null,
      w: 270,
      h: 74,
    };

    ensureSnapshotRect(newSnap);
    st.pages[st.currentPageIdx] = {
      ...pg,
      undoStack: pushUndoState(pg, prevState),
      redoStack: [],
      snapshots: [...getPageSnapshots(pg), newSnap],
    };
    st.selectedSnapId = newSnap.id;
    renderSnapshotLayer();
    if (!dom.vectorSvg) renderPaperLayer();
    updateSnapOverlay();
    updateToolbarUI();
    scheduleAutoSave();
  }


    function selectDrawTool(nextTool, pop) {

    if (nextTool !== 'lasso') {
      cancelLassoDrag(false);
      clearLassoSelection();
    }
    st.tool = nextTool;
    st.openPopover = pop || null;
    updateToolbarUI();
  }


    function toPageCoords(clientX, clientY) {
    const el = dom.liveCanvas;
    if (!el || !Number.isFinite(clientX) || !Number.isFinite(clientY)) return null;
    const fmtSpec = currentFormat();
    let rect, sx, sy;
    if (activePointerId !== null && liveRect && liveScaleX > 0 && liveScaleY > 0) {
      rect = liveRect;
      sx = liveScaleX;
      sy = liveScaleY;
    } else {
      rect = el.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return null;
      sx = fmtSpec.w / rect.width;
      sy = fmtSpec.h / rect.height;
    }
    const x = (clientX - rect.left) * sx;
    const y = (clientY - rect.top) * sy;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x: Math.max(0, Math.min(fmtSpec.w, x)), y: Math.max(0, Math.min(fmtSpec.h, y)) };
  }


  function getSafePressure(e) {
    if (e.pointerType !== 'pen') return 0.5;
    return Number.isFinite(e.pressure) && e.pressure > 0 ? Math.min(1, Math.max(0.05, e.pressure)) : 0.5;
  }

  function allowDraw(pointerType) {
    return pointerType === 'pen' || !st.penOnly || pointerType === 'mouse';
  }

  function eraseAt(x, y) {
    const tol = Math.max(6, Math.min(18, 12 / view.scale));
    const pg = currentPage();
    const cur = pg.strokes;
    const next = cur.filter((stroke) => !hitTestStroke(stroke, x, y, tol));
    if (next.length !== cur.length) {
      const prev = erasePreState;
      erasePreState = null;
      st.pages[st.currentPageIdx] = {
        ...pg,
        undoStack: prev ? pushUndoState(pg, prev) : (pg.undoStack || []),
        strokes: next,
        redoStack: [],
      };
      renderInkLayer();
      const updated = currentPage();
      if (dom.btnUndo) dom.btnUndo.disabled = !(updated && updated.undoStack && updated.undoStack.length);
      if (dom.btnRedo) dom.btnRedo.disabled = !(updated && updated.redoStack && updated.redoStack.length);
      scheduleAutoSave();
    }
  }



  function onDeskTouchDown(e) {
    if (e.pointerType !== 'touch') return;
    if (dom.toolbarWrap && dom.toolbarWrap.contains(e.target)) return;
    touchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointerId !== null && activePointerType === 'pen') {
      tapGesture = null;
      oneFingerPan = null;
      return;
    }

    if (!tapGesture && touchPts.size === 1) {
      tapGesture = {
        startTime: performance.now(),
        maxFingers: 1,
        moved: false,
        starts: new Map([[e.pointerId, { x: e.clientX, y: e.clientY }]]),
      };
    } else if (tapGesture) {
      tapGesture.starts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touchPts.size > tapGesture.maxFingers) tapGesture.maxFingers = touchPts.size;
    }

    const onOverlayCtrl =
      (dom.snapBar && dom.snapBar.contains(e.target)) ||
      (dom.lassoBar && dom.lassoBar.contains(e.target)) ||
      (dom.lassoResizeHandle && dom.lassoResizeHandle.contains(e.target));


    if (touchPts.size === 1 && st.penOnly && !isPinching && !snapDrag && !lassoDrag && activePointerId === null && !onOverlayCtrl) {
      oneFingerPan = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        active: false,
      };
    } else if (touchPts.size === 2) {
      oneFingerPan = null;
      isPinching = true;
      cancelTouchStroke();
      cancelSnapDrag();
      cancelLassoDrag(true);
      pinchPrev = getPinchMetrics();
      e.preventDefault();
      e.stopPropagation();
    } else if (isPinching || touchPts.size > 2) {
      oneFingerPan = null;
      isPinching = true;
      cancelTouchStroke();
      cancelSnapDrag();
      cancelLassoDrag(true);
      pinchPrev = null;
      e.preventDefault();
      e.stopPropagation();
    }
  }

  function onGlobalTouchMove(e) {
    if (e.pointerType !== 'touch' || !touchPts.has(e.pointerId)) return;
    touchPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointerId !== null && activePointerType === 'pen') {
      tapGesture = null;
      oneFingerPan = null;
      return;
    }

    if (tapGesture && !tapGesture.moved) {
      const start = tapGesture.starts.get(e.pointerId);
      if ((start && Math.hypot(e.clientX - start.x, e.clientY - start.y) >= 10) || (performance.now() - tapGesture.startTime) >= 220) {
        tapGesture.moved = true;
        if (touchPts.size === 2) pinchPrev = getPinchMetrics();
      }
    }

    if (touchPts.size === 1 && oneFingerPan && oneFingerPan.pointerId === e.pointerId) {
      if (!st.penOnly || isPinching || snapDrag || lassoDrag || activePointerId !== null) {
        oneFingerPan = null;
      } else {
        if (!oneFingerPan.active) {
          if (Math.hypot(e.clientX - oneFingerPan.startX, e.clientY - oneFingerPan.startY) > 6) {
            oneFingerPan.active = true;
            oneFingerPan.lastX = e.clientX;
            oneFingerPan.lastY = e.clientY;
            if (tapGesture) tapGesture.moved = true;
          }
        }
        if (oneFingerPan.active) {
          const dx = e.clientX - oneFingerPan.lastX;
          const dy = e.clientY - oneFingerPan.lastY;
          oneFingerPan.lastX = e.clientX;
          oneFingerPan.lastY = e.clientY;
          view.x += dx;
          view.y += dy;
          applyViewTransform();
          e.preventDefault();
          e.stopPropagation();
          return;
        }
      }
    }

    if (touchPts.size === 2 && dom.sheetWrap) {
      oneFingerPan = null;
      if (!isPinching) {
        isPinching = true;
        cancelTouchStroke();
        cancelSnapDrag();
        cancelLassoDrag(true);
        pinchPrev = getPinchMetrics();
      }

      e.preventDefault();
      e.stopPropagation();
      if (tapGesture && !tapGesture.moved) return;

      const curr = getPinchMetrics();
      if (pinchPrev) {
        const nextScale =
          pinchPrev.dist > 4 && curr.dist > 4
            ? Math.max(0.5, Math.min(4, view.scale * (curr.dist / pinchPrev.dist)))
            : view.scale;
        const factor = nextScale / view.scale;
        const rect = dom.sheetWrap.getBoundingClientRect();
        view.x = view.x + (curr.midX - rect.left) - (pinchPrev.midX - rect.left) * factor;
        view.y = view.y + (curr.midY - rect.top) - (pinchPrev.midY - rect.top) * factor;
        view.scale = nextScale;
        applyViewTransform();
      }
      pinchPrev = curr;
    } else if (isPinching) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  function onGlobalTouchEnd(e) {
    if (e.pointerType !== 'touch' || !touchPts.has(e.pointerId)) return;
    if (e.type === 'pointercancel') tapGesture = null;
    if (oneFingerPan && oneFingerPan.pointerId === e.pointerId) oneFingerPan = null;
    if (tapGesture && !tapGesture.moved) {
      const start = tapGesture.starts.get(e.pointerId);
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) >= 10) {
        tapGesture.moved = true;
      }
    }
    touchPts.delete(e.pointerId);
    if (touchPts.size < 2) pinchPrev = null;
    if (touchPts.size === 0) {
      const gesture = tapGesture;
      const wasPinching = isPinching;
      tapGesture = null;
      oneFingerPan = null;
      isPinching = false;
      if (wasPinching && (!gesture || gesture.moved)) scheduleInkZoomRender();
      const penRecent = activePointerId !== null || (performance.now() - lastPenActivityTs) < PEN_PALM_GUARD_MS;
      if (gesture && !gesture.moved && !penRecent && (performance.now() - gesture.startTime) < 220) {
        if (gesture.maxFingers === 2) handleUndo();
        else if (gesture.maxFingers === 3) handleRedo();
      }
    }

  }




      function onPointerDown(e) {
    const isPen = e.pointerType === 'pen';
    if (isPen) lastPenActivityTs = performance.now();
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    if (e.pointerType === 'touch' && (isPinching || touchPts.size >= 2)) return;

    if (st.tool === 'lasso' && allowDraw(e.pointerType) && !(e.pointerType === 'mouse' && e.button !== 0)) {
      const lpt = toPageCoords(e.clientX, e.clientY);
      if (lpt && isInsideLassoBounds(lpt)) {
        e.preventDefault();
        if (st.openPopover !== null) {
          st.openPopover = null;
          updateToolbarUI();
        }
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
        const pg = currentPage();
        const preState = capturePageState(pg);
        const clonedSelected = cloneStrokes(pg.strokes.filter((s) => lassoSelectedIds.has(s.id)));
        const cloneMap = new Map(clonedSelected.map((s) => [s.id, s]));
        pg.strokes = pg.strokes.map((s) => cloneMap.get(s.id) || s);
        lassoDrag = {
          pointerId: e.pointerId,
          pointerType: e.pointerType,
          startPt: lpt,
          prevPt: lpt,
          moved: false,
          preState,
        };
        return;

      }
    }

    if (tryStartSnapInteraction(e)) return;
    if (!allowDraw(e.pointerType)) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const pt = toPageCoords(e.clientX, e.clientY);
    if (!pt) return;

    e.preventDefault();
    if (st.openPopover !== null) {
      st.openPopover = null;
      updateToolbarUI();
    }
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}

    activePointerId = e.pointerId;
    activePointerType = e.pointerType;
    emaPoint = { x: pt.x, y: pt.y };
    prevMid = { x: pt.x, y: pt.y };
    const rect = dom.liveCanvas ? dom.liveCanvas.getBoundingClientRect() : null;
    if (rect && rect.width > 0 && rect.height > 0) {
      const fmtSpec = currentFormat();
      liveRect = rect;
      liveCtx = dom.liveCanvas.getContext('2d');
      liveScaleX = fmtSpec.w / rect.width;
      liveScaleY = fmtSpec.h / rect.height;
      liveDpr = dom.liveCanvas.width / fmtSpec.w;
    } else {
      clearLiveCache();
    }


    const rawP = getSafePressure(e);
    smoothPressure = rawP;
    const pScale = isPen ? 0.68 + rawP * 0.65 : 1;

    clearHoldTimer();

    if (st.tool === 'lasso') {
      clearLassoSelection();
      lassoPath = [{ x: pt.x, y: pt.y }];
      return;
    }

    if (st.tool === 'stroke_eraser') {
      erasePreState = capturePageState(currentPage());
      eraseAt(pt.x, pt.y);
      return;
    }


    const resolvedColor = resolveColor(st.colorId);

    if (isShapeTool(st.tool)) {
      activeStroke = {
        id: Date.now() + Math.random(),
        kind: 'shape',
        tool: 'pen',
        shape: st.tool,
        colorId: st.colorId,
        color: resolvedColor,
        size: st.penSize,
        width: st.penSize,
        dashed: st.dashed,
        alpha: 1,
        points: [{ x: pt.x, y: pt.y }, { x: pt.x, y: pt.y }],
        x1: pt.x,
        y1: pt.y,
        x2: pt.x,
        y2: pt.y,
      };
    } else {
      const size = st.tool === 'highlighter' ? st.highlighterSize : st.tool === 'area_eraser' ? 24 : st.penSize;
      const strokeAlpha = st.tool === 'highlighter' ? 0.32 : 1;
      activeStroke = {
        id: Date.now() + Math.random(),
        kind: 'freehand',
        tool: st.tool,
        colorId: st.colorId,
        color: resolvedColor,
        size,
        width: size,
        dashed: st.dashed && st.tool !== 'area_eraser',
        alpha: strokeAlpha,
        straightened: false,
        stabilization: st.stabilization,
        hasPressure: isPen && st.tool === 'pen',
        points: [{ x: pt.x, y: pt.y, pScale }],
      };
      updateHoldStraighten(e.clientX, e.clientY);
      const live = dom.liveCanvas;
      if (live) {
        const dpr = liveDpr || live.width / currentFormat().w;
        const ctx = liveCtx || live.getContext('2d');
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = st.tool === 'area_eraser' ? 'rgba(244,63,94,0.4)' : resolvedColor;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(0.5, (size * pScale) / 2), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

    }
  }

  function processMoveSample(sampleEvent, batchState) {
    const raw = toPageCoords(sampleEvent.clientX, sampleEvent.clientY);
    if (!raw) return;
    if (st.tool === 'lasso' && lassoPath) {
      const last = lassoPath[lassoPath.length - 1];
      if (Math.hypot(raw.x - last.x, raw.y - last.y) >= 3 / Math.max(1, view.scale)) {
        lassoPath.push({ x: raw.x, y: raw.y });
        batchState.lassoDirty = true;
      }
      return;
    }
    if (st.tool === 'stroke_eraser') {
      eraseAt(raw.x, raw.y);
      return;
    }
    if (!activeStroke) return;

    if (activeStroke.kind === 'shape') {
      if (activeStroke.snapEdit && activeStroke.snapEdit.mode === 'scale') {
        const { cx, cy, baseR, orig } = activeStroke.snapEdit;
        const factor = Math.max(0.25, Math.min(3.5, Math.hypot(raw.x - cx, raw.y - cy) / baseR));
        activeStroke.x1 = cx + (orig.x1 - cx) * factor;
        activeStroke.y1 = cy + (orig.y1 - cy) * factor;
        activeStroke.x2 = cx + (orig.x2 - cx) * factor;
        activeStroke.y2 = cy + (orig.y2 - cy) * factor;
        if (orig.vertices) {
          activeStroke.vertices = orig.vertices.map((v) => ({
            x: cx + (v.x - cx) * factor,
            y: cy + (v.y - cy) * factor,
          }));
        }
      } else {
        let nx = raw.x;
        let ny = raw.y;
        if (activeStroke.snapEdit && activeStroke.snapEdit.mode === 'line') {
          const snapped = snapLineEndpointAngle(activeStroke.x1, activeStroke.y1, raw.x, raw.y, 6);
          nx = snapped.x;
          ny = snapped.y;
        }
        activeStroke.x2 = nx;
        activeStroke.y2 = ny;
        if (activeStroke.points && activeStroke.points.length >= 2) {
          activeStroke.points[1] = { x: nx, y: ny };
        }
      }
      batchState.needsRedraw = true;
      return;
    }

    updateHoldStraighten(sampleEvent.clientX, sampleEvent.clientY);

    const stab = activeStroke.stabilization !== undefined ? activeStroke.stabilization : st.stabilization;
    const alpha = 1 - Math.max(0, Math.min(1, stab / 100)) * 0.78;
    const prevEma = emaPoint || raw;
    const fx = prevEma.x + (raw.x - prevEma.x) * alpha;
    const fy = prevEma.y + (raw.y - prevEma.y) * alpha;
    if (!Number.isFinite(fx) || !Number.isFinite(fy)) return;
    emaPoint = { x: fx, y: fy };

    const last = activeStroke.points[activeStroke.points.length - 1];
    if (Math.hypot(fx - last.x, fy - last.y) < 1.2 / Math.max(1, view.scale)) return;

    smoothPressure = smoothPressure * 0.65 + getSafePressure(sampleEvent) * 0.35;
    const nextPt = { x: fx, y: fy, pScale: sampleEvent.pointerType === 'pen' ? 0.68 + smoothPressure * 0.65 : 1 };
    activeStroke.points.push(nextPt);
    if (activeStroke.dashed) {
      batchState.needsRedraw = true;
    } else {
      if (!batchState.ctx) {
        const live = dom.liveCanvas;
        const dpr = liveDpr || (live ? live.width / currentFormat().w : 0);
        const ctx = liveCtx || (live && live.getContext('2d'));
        if (ctx && Number.isFinite(dpr) && dpr > 0) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.setLineDash([]);
          ctx.strokeStyle =
            activeStroke.tool === 'area_eraser'
              ? GeoApp.state.darkMode ? 'rgba(244,63,94,0.45)' : 'rgba(225,29,72,0.35)'
              : resolveColor(activeStroke.colorId);
          ctx.lineWidth = Math.max(0.8, activeStroke.size);
          batchState.ctx = ctx;
        }
      }
      drawLiveSegment(activeStroke, last, nextPt, batchState.ctx);
    }
  }

  function onPointerMove(e) {
    if (lassoDrag && lassoDrag.pointerId === e.pointerId) {
      e.preventDefault();
      updateLassoDrag(e);
      return;
    }
    if (snapDrag && snapDrag.pointerId === e.pointerId) {
      e.preventDefault();
      updateSnapDrag(e);
      return;
    }
    if (activePointerId === null && e.pointerType === 'mouse' && dom.liveCanvas) {
      if (st.tool === 'lasso' && lassoBounds) {
        const pt = toPageCoords(e.clientX, e.clientY);
        dom.liveCanvas.style.cursor = pt && isInsideLassoBounds(pt) ? 'move' : '';
      } else if (st.selectedSnapId) {
        const pt = toPageCoords(e.clientX, e.clientY);
        const hit = pt ? hitTestSnapshot(pt) : null;
        const mode = hit ? hit.mode : null;
        dom.liveCanvas.style.cursor =
          mode === 'nw' || mode === 'se' ? 'nwse-resize' :
          mode === 'ne' || mode === 'sw' ? 'nesw-resize' :
          mode === 'move' ? 'move' : '';
      }

    }
    if (activePointerId !== e.pointerId) return;
    if (e.pointerType === 'pen') lastPenActivityTs = performance.now();

    const batchState = { needsRedraw: false, lassoDirty: false, ctx: null };
    if (e.pointerType === 'pen' && typeof e.getCoalescedEvents === 'function') {
      const coalesced = e.getCoalescedEvents();
      if (coalesced && coalesced.length > 0) {
        for (let i = 0; i < coalesced.length; i++) processMoveSample(coalesced[i], batchState);
      } else {
        processMoveSample(e, batchState);
      }
    } else {
      processMoveSample(e, batchState);
    }
    if (batchState.lassoDirty && lassoPath) drawLassoContour(lassoPath);
    else if (batchState.needsRedraw && activeStroke) redrawLiveStroke(activeStroke);
  }


    function finishStroke(e) {
    if (lassoDrag) {
      if (e && e.type === 'pointerleave') return;
      if (!e || e.pointerId === undefined || lassoDrag.pointerId === e.pointerId) {
        try {
          if (e && e.currentTarget && e.currentTarget.hasPointerCapture && e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {}
        const finishedDrag = lassoDrag;
        lassoDrag = null;
        if (finishedDrag.moved) {
          mutateCurrentPage((pg) => ({
            ...pg,
            undoStack: pushUndoState(pg, finishedDrag.preState),
            redoStack: [],
          }));
        }
        return;
      }
    }
    if (snapDrag) {
      if (e && e.type === 'pointerleave') return;
      if (!e || e.pointerId === undefined || snapDrag.pointerId === e.pointerId) {
        cancelSnapDrag();
        scheduleAutoSave();
        return;
      }
    }

    if (activePointerId === null) return;
    if (e && e.pointerId !== undefined && activePointerId !== e.pointerId) return;

    try {
      if (e && e.currentTarget && e.currentTarget.hasPointerCapture && e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}

        clearHoldTimer();
    erasePreState = null;
    activePointerId = null;
    activePointerType = null;
    emaPoint = null;
    prevMid = null;
    clearLiveCache();
    clearLiveCanvas();

    if (lassoPath) {
      const poly = lassoPath;
      lassoPath = null;
      if (poly.length >= 3) {
        let pMinX = Infinity, pMinY = Infinity, pMaxX = -Infinity, pMaxY = -Infinity;
        for (let i = 0; i < poly.length; i++) {
          if (poly[i].x < pMinX) pMinX = poly[i].x;
          if (poly[i].y < pMinY) pMinY = poly[i].y;
          if (poly[i].x > pMaxX) pMaxX = poly[i].x;
          if (poly[i].y > pMaxY) pMaxY = poly[i].y;
        }
        const strokes = (currentPage() && currentPage().strokes) || [];
        lassoSelectedIds.clear();
        for (let i = 0; i < strokes.length; i++) {
          const bb = ensureStrokeBounds(strokes[i]);
          if (bb && (bb.maxX < pMinX || bb.minX > pMaxX || bb.maxY < pMinY || bb.minY > pMaxY)) continue;
          if (isStrokeInPolygon(strokes[i], poly)) {
            if (strokes[i].id === undefined) strokes[i].id = Date.now() + Math.random();
            lassoSelectedIds.add(strokes[i].id);
          }
        }
        computeLassoBounds();
        updateLassoOverlay();
      } else {
        clearLassoSelection();
      }
      return;
    }

    if (activeStroke) {
      const finished = activeStroke;
      activeStroke = null;
      delete finished.snapEdit;
      if (e && e.type === 'pointerup') {
        if (e.pointerType === 'pen') lastPenActivityTs = performance.now();
        if (finished.kind === 'freehand' && finished.tool !== 'area_eraser' && finished.points.length) {
          const endPt = toPageCoords(e.clientX, e.clientY);
          const lastP = finished.points[finished.points.length - 1];
          if (endPt && Number.isFinite(endPt.x) && Number.isFinite(endPt.y) && Math.hypot(endPt.x - lastP.x, endPt.y - lastP.y) > 0.4) {
            finished.points.push({ x: endPt.x, y: endPt.y, pScale: lastP.pScale !== undefined ? lastP.pScale : 1 });
          }
        }
      }
      if (finished.kind === 'freehand' && !finished.straightened) {
        finished.points = smoothStrokePoints(
          finished.points,
          finished.stabilization !== undefined ? finished.stabilization : st.stabilization
        );
      }
      ensureStrokeBounds(finished, true);
      const pg = currentPage();
      st.pages[st.currentPageIdx] = {
        ...pg,
        undoStack: pushUndoState(pg, capturePageState(pg)),
        strokes: [...pg.strokes, finished],
        redoStack: [],
      };
      appendStrokeToInk(finished);
      const updated = currentPage();
      if (dom.btnUndo) dom.btnUndo.disabled = !(updated && updated.undoStack && updated.undoStack.length);
      if (dom.btnRedo) dom.btnRedo.disabled = !(updated && updated.redoStack && updated.redoStack.length);
      scheduleAutoSave();
    }

  }



  function init() {
    dom.toolbarWrap = document.getElementById('nb-toolbar-wrap');
    dom.desk = document.getElementById('nb-desk');
    dom.sheetWrap = document.getElementById('nb-sheet-wrap');
    dom.baseCanvas = document.getElementById('canvas-base');
    dom.liveCanvas = document.getElementById('canvas-live');

    dom.btnPen = document.getElementById('btn-tool-pen');
    dom.penColorDot = document.getElementById('pen-color-indicator');
    dom.btnHighlighter = document.getElementById('btn-tool-highlighter');
    dom.btnEraser = document.getElementById('btn-tool-eraser');
    dom.btnShapes = document.getElementById('btn-tool-shapes');
    dom.btnUndo = document.getElementById('btn-undo');
    dom.btnRedo = document.getElementById('btn-redo');
    dom.btnCapture3d = document.getElementById('btn-capture-3d');
    dom.iconCaptureCam = document.getElementById('icon-capture-cam');
    dom.iconCaptureOk = document.getElementById('icon-capture-ok');
    dom.btnClearBoard = document.getElementById('btn-clear-board');
    dom.btnClearBoardPop = document.getElementById('btn-clear-board-pop');
    dom.btnPopoverSheet = document.getElementById('btn-popover-sheet');

    dom.popBrush = document.getElementById('popover-nb-brush');
    dom.popEraser = document.getElementById('popover-nb-eraser');
    dom.popShapes = document.getElementById('popover-nb-shapes');
    dom.popSheet = document.getElementById('popover-nb-sheet');

    dom.sliderBrushSize = document.getElementById('slider-brush-size');
    dom.valBrushSize = document.getElementById('val-brush-size');
    dom.sliderStabilizer = document.getElementById('slider-stabilizer');
    dom.valStabilizerLabel = document.getElementById('val-stabilizer-label');

    dom.btnPenOnly = document.getElementById('btn-toggle-pen-only');
    dom.penOnlyKnob = document.getElementById('pen-only-knob');
    dom.snapControls = document.getElementById('nb-snapshot-controls');
    dom.btnToggleSnapVis = document.getElementById('btn-toggle-snap-vis');
    dom.iconSnapEye = document.getElementById('icon-snap-eye');
    dom.iconSnapEyeOff = document.getElementById('icon-snap-eye-off');
    dom.btnRemoveSnap = document.getElementById('btn-remove-snap');
    dom.sliderSnapOpacity = document.getElementById('slider-snap-opacity');

    

    window.addEventListener('pointermove', onGlobalTouchMove, { capture: true });
    window.addEventListener('pointerup', onGlobalTouchEnd, { capture: true });
    window.addEventListener('pointercancel', onGlobalTouchEnd, { capture: true });

    const flushAutoSave = () => {
      if (autoSaveTimer !== null) {
        clearTimeout(autoSaveTimer);
        autoSaveTimer = null;
        NotebookStorage.save(serializeNotebook());
      }
    };
    window.addEventListener('pagehide', flushAutoSave);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushAutoSave();
    });


    window.addEventListener('pointerdown', (e) => {
      if (st.openPopover && dom.toolbarWrap && !dom.toolbarWrap.contains(e.target)) {
        st.openPopover = null;
        updateToolbarUI();
      }
      if (
        dom.snapFilterPop &&
        !dom.snapFilterPop.classList.contains('hidden') &&
        !dom.snapFilterPop.contains(e.target) &&
        (!dom.snapBarFilterBtn || !dom.snapBarFilterBtn.contains(e.target))
      ) {
        dom.snapFilterPop.classList.add('hidden');
        syncSnapBarUI(getSelectedSnap());
      }
    });


    window.addEventListener('keydown', (e) => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    });

    dom.btnPen?.addEventListener('click', () => {
      if (st.tool === 'pen') {
        st.openPopover = st.openPopover === 'pen' ? null : 'pen';
        updateToolbarUI();
      } else selectDrawTool('pen', null);
    });
    
            if (dom.sheetWrap) {
      if (getComputedStyle(dom.sheetWrap).position === 'static') {
        dom.sheetWrap.style.position = 'relative';
      }
            dom.sheetWrap.style.transformOrigin = '0 0';
      dom.sheetWrap.style.touchAction = 'none';

      if (!dom.vectorSvg) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('shape-rendering', 'geometricPrecision');
        svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;touch-action:none;overflow:hidden;';
        if (dom.liveCanvas && dom.liveCanvas.parentElement === dom.sheetWrap) {
          dom.sheetWrap.insertBefore(svg, dom.liveCanvas);
        } else {
          dom.sheetWrap.appendChild(svg);
        }
        dom.vectorSvg = svg;
      }

      if (!dom.inkCanvas) {
        const ink = document.createElement('canvas');
        ink.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;touch-action:none;';
        if (dom.liveCanvas && dom.liveCanvas.parentElement === dom.sheetWrap) {
          dom.sheetWrap.insertBefore(ink, dom.liveCanvas);
        } else {
          dom.sheetWrap.appendChild(ink);
        }
        dom.inkCanvas = ink;
      }


            if (!dom.snapOverlay) {
        const overlay = document.createElement('div');
        overlay.className = 'hidden';
        overlay.style.cssText = 'position:absolute;pointer-events:none;touch-action:none;z-index:15;border:1.5px dashed #38bdf8;box-sizing:border-box;box-shadow:0 0 0 1px rgba(15,23,42,0.2);';
        dom.snapHandles = {};
        [
          ['nw', '0%', '0%'],
          ['ne', '100%', '0%'],
          ['sw', '0%', '100%'],
          ['se', '100%', '100%'],
        ].forEach(([key, left, top]) => {
          const h = document.createElement('div');
          h.style.cssText = `position:absolute;left:${left};top:${top};width:11px;height:11px;border-radius:9999px;background:#ffffff;border:2px solid #0284c7;box-shadow:0 1px 3px rgba(0,0,0,0.3);transform:translate(-50%,-50%);pointer-events:none;touch-action:none;`;
          overlay.appendChild(h);
          dom.snapHandles[key] = h;
        });

        const bar = document.createElement('div');
        bar.className = 'snap-liquid-bar';
        bar.style.cssText = 'position:absolute;left:50%;top:0;transform:translateX(-50%);transform-origin:center top;pointer-events:auto;z-index:18;';
            bar.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          if (
            dom.snapFilterPop &&
            !dom.snapFilterPop.classList.contains('hidden') &&
            !dom.snapFilterPop.contains(e.target) &&
            (!dom.snapBarFilterBtn || !dom.snapBarFilterBtn.contains(e.target))
          ) {
            dom.snapFilterPop.classList.add('hidden');
            syncSnapBarUI(getSelectedSnap());
          }
        });
        bar.addEventListener('dblclick', (e) => {
          e.stopPropagation();
          if (e.target && e.target.tagName === 'INPUT') scheduleAutoSave();
        });
        bar.addEventListener('input', () => scheduleAutoSave());
         bar.addEventListener('click', (e) => {
          const btn = e.target && e.target.closest ? e.target.closest('button') : null;
          if (btn && btn !== dom.snapBarFilterBtn && btn !== dom.snapBarFormulaEdit) scheduleAutoSave();
        });



        const btnLock = document.createElement('button');
        btnLock.type = 'button';
        btnLock.textContent = '🔓';
        btnLock.title = 'Bloquear captura para escribir encima';
        btnLock.className = 'snap-bar-btn hover:bg-slate-500/15 active:scale-95';
            btnLock.addEventListener('click', () => {
          const snap = getSelectedSnap();
          if (!snap) return;
          const nextLocked = !snap.locked;
          snap.locked = nextLocked;
          if (nextLocked) {
            cancelSnapDrag();
            st.selectedSnapId = null;
          }
          updateSnapOverlay();
          updateToolbarUI();
        });

        const btnRefresh = document.createElement('button');
        btnRefresh.type = 'button';
        btnRefresh.textContent = '↻';
        btnRefresh.title = 'Actualizar desde el Visor 3D';
        btnRefresh.className = 'snap-bar-btn hover:bg-sky-500/20 text-sky-500 active:scale-95 font-bold';
        btnRefresh.addEventListener('click', () => {
          const snap = getSelectedSnap();
          if (!snap || snap.kind !== 'vector') return;
          const vec = GeoApp.motor3d && typeof GeoApp.motor3d.captureVector === 'function' ? GeoApp.motor3d.captureVector() : null;
          const newData = vec && vec.kind === 'vector'
            ? (vec.data && Number.isFinite(vec.data.width) && Number.isFinite(vec.data.height) ? vec.data : vec)
            : (vec && Number.isFinite(vec.width) && Number.isFinite(vec.height) ? vec : null);
          if (!newData || !Number.isFinite(newData.width) || !Number.isFinite(newData.height) || newData.width <= 0 || newData.height <= 0) return;
          ensureSnapshotRect(snap);
          const pg = currentPage();
          const prevState = capturePageState(pg);
          const fmtSpec = currentFormat();
          snap.data = newData;
          snap.h = snap.w * (newData.height / newData.width);
          snap.refScale = Math.min((fmtSpec.w * 0.55) / newData.width, (fmtSpec.h * 0.44) / newData.height);
          st.pages[st.currentPageIdx] = {
            ...pg,
            undoStack: pushUndoState(pg, prevState),
            redoStack: [],
          };
          renderSnapshotLayer();
          updateSnapOverlay();
          updateToolbarUI();
        });


        const vecWrap = document.createElement('div');
        vecWrap.className = 'flex items-center gap-1.5 shrink-0';

        const lblStroke = document.createElement('label');
        lblStroke.className = 'flex items-center gap-1 shrink-0';
        lblStroke.innerHTML = '<span class="opacity-75">Línea</span>';
        const slStroke = document.createElement('input');
        slStroke.type = 'range';
        slStroke.min = '0.4';
        slStroke.max = '3.0';
        slStroke.step = '0.05';
        slStroke.value = '1.0';
        slStroke.title = 'Grosor de líneas (doble clic para restablecer)';
        slStroke.className = 'snap-slider';
            slStroke.addEventListener('input', (e) => {
          const snap = getSelectedSnap();
          if (!isSvgSnapshot(snap)) return;
          snap.strokeScale = parseFloat(e.target.value);
          renderSnapshotLayer();
        });
        slStroke.addEventListener('dblclick', () => {
          const snap = getSelectedSnap();
          if (!isSvgSnapshot(snap)) return;
          snap.strokeScale = 1.0;
          slStroke.value = '1.0';
          renderSnapshotLayer();
        });

        lblStroke.appendChild(slStroke);

        const lblDots = document.createElement('label');
        lblDots.className = 'flex items-center gap-1 shrink-0';
        lblDots.innerHTML = '<span class="opacity-75">Puntos</span>';
        const slDots = document.createElement('input');
        slDots.type = 'range';
        slDots.min = '0';
        slDots.max = '2.0';
        slDots.step = '0.05';
        slDots.value = '0.65';
        slDots.title = 'Tamaño de puntos (doble clic para restablecer)';
        slDots.className = 'snap-slider';
        slDots.addEventListener('input', (e) => {
          const snap = getSelectedSnap();
          if (!snap || snap.kind !== 'vector') return;
          snap.dotScale = parseFloat(e.target.value);
          renderSnapshotLayer();
        });
        slDots.addEventListener('dblclick', () => {
          const snap = getSelectedSnap();
          if (!snap || snap.kind !== 'vector') return;
          snap.dotScale = 0.65;
          slDots.value = '0.65';
          renderSnapshotLayer();
        });
        lblDots.appendChild(slDots);

        const lblTextSize = document.createElement('label');
        lblTextSize.className = 'flex items-center gap-1 transition-opacity shrink-0';
        lblTextSize.innerHTML = '<span class="opacity-75">Texto</span>';
        const slTextSize = document.createElement('input');
        slTextSize.type = 'range';
        slTextSize.min = '0.35';
        slTextSize.max = '2.4';
        slTextSize.step = '0.05';
        slTextSize.value = '1.0';
        slTextSize.title = 'Tamaño del texto (doble clic para restablecer)';
        slTextSize.className = 'snap-slider';
             slTextSize.addEventListener('input', (e) => {
          const snap = getSelectedSnap();
          if (!isSvgSnapshot(snap)) return;
          snap.labelScale = parseFloat(e.target.value);
          renderSnapshotLayer();
        });
        slTextSize.addEventListener('dblclick', () => {
          const snap = getSelectedSnap();
          if (!isSvgSnapshot(snap)) return;
          snap.labelScale = 1.0;
          slTextSize.value = '1.0';
          renderSnapshotLayer();
        });

        lblTextSize.appendChild(slTextSize);

        const btnFills = document.createElement('button');
        btnFills.type = 'button';
        btnFills.textContent = 'Relleno';
        btnFills.title = 'Mostrar u ocultar rellenos';
        btnFills.addEventListener('click', () => {
          const snap = getSelectedSnap();
          if (!isSvgSnapshot(snap)) return;
          snap.showFills = snap.showFills === false;
          renderSnapshotLayer();
          syncSnapBarUI(snap);
        });

        const btnFormulaColor = document.createElement('button');
        btnFormulaColor.type = 'button';
        btnFormulaColor.title = 'Cambiar color de la fórmula';
        btnFormulaColor.className = 'hidden items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-500/10 hover:bg-slate-500/20 active:scale-95 transition font-semibold';
        const formulaColorDot = document.createElement('span');
        formulaColorDot.className = 'inline-block w-2.5 h-2.5 rounded-full border border-white/40';
        const formulaColorTxt = document.createElement('span');
        formulaColorTxt.textContent = 'Color';
        btnFormulaColor.append(formulaColorDot, formulaColorTxt);
        btnFormulaColor.addEventListener('click', () => {
          const snap = getSelectedSnap();
          if (!snap || snap.kind !== 'formula') return;
          const curIdx = FORMULA_COLOR_CYCLE.indexOf(snap.colorId || 'blue');
          snap.colorId = FORMULA_COLOR_CYCLE[(curIdx + 1) % FORMULA_COLOR_CYCLE.length];
          renderSnapshotLayer();
          syncSnapBarUI(snap);
        });

        const btnFormulaEdit = document.createElement('button');
        btnFormulaEdit.type = 'button';
        btnFormulaEdit.textContent = '✎';
        btnFormulaEdit.title = 'Editar texto de la fórmula';
        btnFormulaEdit.className = 'hidden px-1.5 py-0.5 rounded-full bg-slate-500/10 hover:bg-sky-500 hover:text-white active:scale-95 transition text-xs font-bold leading-none';
        btnFormulaEdit.addEventListener('click', () => {
          const snap = getSelectedSnap();
          if (!snap || snap.kind !== 'formula') return;
          const nextVal = window.prompt('Editar fórmula:', snap.pretty || texToPrettyMath(snap.tex) || '');
          if (nextVal === null) return;
          const trimmed = nextVal.trim();
          if (!trimmed || trimmed === snap.pretty) return;
          const pg = currentPage();
          const prevState = capturePageState(pg);
          snap.pretty = trimmed;
          st.pages[st.currentPageIdx] = {
            ...pg,
            undoStack: pushUndoState(pg, prevState),
            redoStack: [],
          };
          renderSnapshotLayer();
          updateToolbarUI();
          scheduleAutoSave();
        });


                const filterWrap = document.createElement('div');
        filterWrap.style.cssText = 'position:relative;display:inline-flex;align-items:center;';

        const btnFilter = document.createElement('button');
        btnFilter.type = 'button';
        btnFilter.textContent = 'Filtros ▾';
        btnFilter.title = 'Filtrar etiquetas y ángulos por tipo y origen';
        btnFilter.addEventListener('click', () => {
          const snap = getSelectedSnap();
          if (!snap || snap.kind !== 'vector') return;
          filterPop.classList.toggle('hidden');
          syncSnapBarUI(snap);
        });

        const filterPop = document.createElement('div');
        filterPop.className = 'toolbar-glass hidden p-2 rounded-2xl border backdrop-blur-xl shadow-xl text-[10px] font-medium select-none space-y-1.5';
        filterPop.style.cssText = 'position:absolute;right:0;top:calc(100% + 6px);width:196px;white-space:normal;z-index:25;pointer-events:auto;touch-action:manipulation;';
        filterPop.addEventListener('pointerdown', (e) => e.stopPropagation());
        filterPop.addEventListener('dblclick', (e) => e.stopPropagation());

        const mkChip = (label, onClick) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = label;
          b.addEventListener('click', onClick);
          return b;
        };

        const presetRow = document.createElement('div');
        presetRow.className = 'grid grid-cols-2 gap-1';
        const btnPresetAll = mkChip('Todo', () => {
          const snap = getSelectedSnap();
          if (!snap || snap.kind !== 'vector') return;
          snap.showLabels = true;
          snap.showAngles = true;
          snap.showMeasures = true;
          snap.showAreaVol = true;
          snap.showVertices = true;
          snap.showSrcFormula = true;
          snap.showSrcBuilder = true;
          renderSnapshotLayer();
          syncSnapBarUI(snap);
        });
        const btnPresetClean = mkChip('Limpio', () => {
          const snap = getSelectedSnap();
          if (!snap || snap.kind !== 'vector') return;
          snap.showLabels = true;
          snap.showAngles = true;
          snap.showMeasures = true;
          snap.showAreaVol = false;
          snap.showVertices = false;
          snap.showSrcFormula = true;
          snap.showSrcBuilder = true;
          renderSnapshotLayer();
          syncSnapBarUI(snap);
        });
        presetRow.append(btnPresetAll, btnPresetClean);

        const srcTitle = document.createElement('div');
        srcTitle.className = 'text-[9px] font-semibold uppercase tracking-wide opacity-60 px-0.5';
        srcTitle.textContent = 'Origen';

        const srcRow = document.createElement('div');
        srcRow.className = 'grid grid-cols-2 gap-1';

        const typeTitle = document.createElement('div');
        typeTitle.className = 'text-[9px] font-semibold uppercase tracking-wide opacity-60 px-0.5';
        typeTitle.textContent = 'Tipo';

        const typeGrid = document.createElement('div');
        typeGrid.className = 'grid grid-cols-2 gap-1';

        const toggleButtons = {};
        const addToggle = (parent, key, label, extraCls = '') => {
          const b = mkChip(label, () => {
            const snap = getSelectedSnap();
            if (!snap || snap.kind !== 'vector') return;
            snap[key] = snap[key] === false;
            renderSnapshotLayer();
            syncSnapBarUI(snap);
          });
          b.dataset.snapToggle = key;
          b.dataset.extraCls = extraCls;
          parent.appendChild(b);
          toggleButtons[key] = b;
        };

        addToggle(srcRow, 'showSrcFormula', 'Fórmula');
        addToggle(srcRow, 'showSrcBuilder', 'Mis trazos');
        addToggle(typeGrid, 'showAngles', 'Ángulos');
        addToggle(typeGrid, 'showMeasures', 'Medidas');
        addToggle(typeGrid, 'showAreaVol', 'Áreas/Vol.');
        addToggle(typeGrid, 'showVertices', 'Vértices');
        addToggle(typeGrid, 'showLabels', 'Todas las etiquetas', 'col-span-2');

        filterPop.append(presetRow, srcTitle, srcRow, typeTitle, typeGrid);
        filterWrap.appendChild(btnFilter);
        overlay.appendChild(filterPop);

        const btnDelSnap = document.createElement('button');
        btnDelSnap.type = 'button';
        btnDelSnap.textContent = '✕';
        btnDelSnap.title = 'Eliminar solo esta captura';
        btnDelSnap.className = 'snap-bar-btn bg-rose-500/12 text-rose-500 hover:bg-rose-500 hover:text-white active:scale-95 font-bold';
        btnDelSnap.addEventListener('click', () => {
          const snap = getSelectedSnap();
          if (!snap) return;
          const delId = snap.id;
          cancelSnapDrag();
          st.selectedSnapId = null;
          mutateCurrentPage((pg) => ({
            ...pg,
            undoStack: pushUndoState(pg, capturePageState(pg)),
            redoStack: [],
            snapshots: getPageSnapshots(pg).filter((s) => s.id !== delId),
          }));
          updateSnapOverlay();
        });

             vecWrap.append(lblStroke, lblDots, lblTextSize, btnFills, btnFormulaColor, btnFormulaEdit, filterWrap);
        bar.append(btnLock, btnRefresh, vecWrap, btnDelSnap);
        overlay.appendChild(bar);

        dom.snapBar = bar;
        dom.snapBarLock = btnLock;
        dom.snapBarRefresh = btnRefresh;
        dom.snapBarVecWrap = vecWrap;
        dom.snapBarStrokeWrap = lblStroke;
        dom.snapBarStroke = slStroke;
        dom.snapBarDotsWrap = lblDots;
        dom.snapBarDots = slDots;
        dom.snapBarLabelWrap = lblTextSize;
        dom.snapBarLabelSize = slTextSize;
        dom.snapBarFills = btnFills;
        dom.snapBarFormulaColor = btnFormulaColor;
        dom.snapBarFormulaColorDot = formulaColorDot;
        dom.snapBarFormulaEdit = btnFormulaEdit;
        dom.snapBarFilterWrap = filterWrap;

        dom.snapBarFilterBtn = btnFilter;

        dom.snapFilterPop = filterPop;
        dom.snapFilterPresets = { all: btnPresetAll, clean: btnPresetClean };
        dom.snapFilterToggles = toggleButtons;
        dom.snapBarDelete = btnDelSnap;




        dom.sheetWrap.appendChild(overlay);
        dom.snapOverlay = overlay;
      }


      if (!dom.lassoOverlay) {
        const lOverlay = document.createElement('div');
        lOverlay.className = 'hidden';
        lOverlay.style.cssText = 'position:absolute;pointer-events:none;touch-action:none;z-index:16;border:2px dashed #8b5cf6;border-radius:6px;box-sizing:border-box;background:rgba(139,92,246,0.06);';

        const lBar = document.createElement('div');
        lBar.className = 'toolbar-glass flex items-center gap-1 px-1.5 py-1 rounded-full border backdrop-blur-xl shadow-md text-[10px] font-semibold whitespace-nowrap select-none';
        lBar.style.cssText = 'position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%);transform-origin:center bottom;pointer-events:auto;touch-action:manipulation;z-index:19;';
        lBar.addEventListener('pointerdown', (e) => e.stopPropagation());
        lBar.addEventListener('dblclick', (e) => e.stopPropagation());

        const btnDup = document.createElement('button');
        btnDup.type = 'button';
        btnDup.textContent = 'Duplicar';
        btnDup.title = 'Duplicar trazos seleccionados';
        btnDup.className = 'px-2 py-0.5 rounded-full hover:bg-violet-500/15 active:scale-95 transition';
        btnDup.addEventListener('click', duplicateLassoSelection);

        const btnCol = document.createElement('button');
        btnCol.type = 'button';
        btnCol.title = 'Cambiar color de los trazos seleccionados';
        btnCol.className = 'flex items-center gap-1 px-2 py-0.5 rounded-full hover:bg-violet-500/15 active:scale-95 transition';
        const colDot = document.createElement('span');
        colDot.className = 'inline-block w-2.5 h-2.5 rounded-full border border-white/40';
        const colTxt = document.createElement('span');
        colTxt.textContent = 'Color';
        btnCol.append(colDot, colTxt);
        btnCol.addEventListener('click', cycleLassoColor);

        const btnDel = document.createElement('button');
        btnDel.type = 'button';
        btnDel.textContent = 'Eliminar';
        btnDel.title = 'Eliminar trazos seleccionados';
        btnDel.className = 'px-2 py-0.5 rounded-full text-rose-500 hover:bg-rose-500 hover:text-white active:scale-95 transition';
        btnDel.addEventListener('click', deleteLassoSelection);

           lBar.append(btnDup, btnCol, btnDel);
        lOverlay.appendChild(lBar);
        dom.lassoBar = lBar;
        dom.lassoColorDot = colDot;

        const resizeHandle = document.createElement('div');
        resizeHandle.title = 'Redimensionar trazos seleccionados';
        resizeHandle.style.cssText = 'position:absolute;right:0;bottom:0;width:14px;height:14px;border-radius:9999px;background:#ffffff;border:2px solid #8b5cf6;transform:translate(50%, 50%);pointer-events:auto;cursor:nwse-resize;touch-action:none;box-shadow:0 1px 3px rgba(0,0,0,0.25);z-index:19;';

        let lassoResize = null;
        resizeHandle.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          if (!lassoBounds || !lassoSelectedIds.size) return;
          e.preventDefault();
          e.stopPropagation();
          if (st.openPopover !== null) {
            st.openPopover = null;
            updateToolbarUI();
          }
          try { resizeHandle.setPointerCapture(e.pointerId); } catch {}
          const pg = currentPage();
          const preState = capturePageState(pg);
          const clonedSelected = cloneStrokes(pg.strokes.filter((s) => lassoSelectedIds.has(s.id)));
          const cloneMap = new Map(clonedSelected.map((s) => [s.id, s]));
          pg.strokes = pg.strokes.map((s) => cloneMap.get(s.id) || s);
          const origMap = new Map(cloneStrokes(clonedSelected).map((s) => [s.id, s]));
          const ax = lassoBounds.minX;
          const ay = lassoBounds.minY;
          const baseDist = Math.max(20, Math.hypot(lassoBounds.maxX - ax, lassoBounds.maxY - ay));
          lassoResize = {
            pointerId: e.pointerId,
            ax,
            ay,
            baseDist,
            preState,
            origMap,
            changed: false,
          };
        });

        resizeHandle.addEventListener('pointermove', (e) => {
          if (!lassoResize || lassoResize.pointerId !== e.pointerId) return;
          const pt = toPageCoords(e.clientX, e.clientY);
          if (!pt) return;
          e.preventDefault();
          e.stopPropagation();
          const { ax, ay, baseDist, origMap } = lassoResize;
          const sc = Math.max(0.25, Math.min(3.5, Math.hypot(pt.x - ax, pt.y - ay) / baseDist));
          if (Math.abs(sc - 1) > 1e-3) lassoResize.changed = true;
          const strokes = currentPage().strokes || [];
          for (let i = 0; i < strokes.length; i++) {
            const s = strokes[i];
            const orig = origMap.get(s.id);
            if (!orig) continue;
            if (Array.isArray(s.points) && Array.isArray(orig.points)) {
              for (let j = 0; j < s.points.length; j++) {
                s.points[j].x = ax + (orig.points[j].x - ax) * sc;
                s.points[j].y = ay + (orig.points[j].y - ay) * sc;
              }
            }
            if (s.kind === 'shape') {
              s.x1 = ax + (orig.x1 - ax) * sc;
              s.y1 = ay + (orig.y1 - ay) * sc;
              s.x2 = ax + (orig.x2 - ax) * sc;
              s.y2 = ay + (orig.y2 - ay) * sc;
              if (Array.isArray(s.vertices) && Array.isArray(orig.vertices)) {
                for (let j = 0; j < s.vertices.length; j++) {
                  s.vertices[j].x = ax + (orig.vertices[j].x - ax) * sc;
                  s.vertices[j].y = ay + (orig.vertices[j].y - ay) * sc;
                }
              }
            }
            ensureStrokeBounds(s, true);
          }
          computeLassoBounds();
          renderInkLayer();
          updateLassoOverlay();
        });

        const endLassoResize = (e) => {
          if (!lassoResize || (e.pointerId !== undefined && lassoResize.pointerId !== e.pointerId)) return;
          e.stopPropagation();
          try {
            if (resizeHandle.hasPointerCapture && resizeHandle.hasPointerCapture(e.pointerId)) {
              resizeHandle.releasePointerCapture(e.pointerId);
            }
          } catch {}
          const finished = lassoResize;
          lassoResize = null;
           if (finished.changed) {
            const pg = currentPage();
            st.pages[st.currentPageIdx] = {
              ...pg,
              undoStack: pushUndoState(pg, finished.preState),
              redoStack: [],
            };
            if (dom.btnUndo) dom.btnUndo.disabled = false;
            if (dom.btnRedo) dom.btnRedo.disabled = true;
            scheduleAutoSave();
          }

        };

        resizeHandle.addEventListener('pointerup', endLassoResize);
        resizeHandle.addEventListener('pointercancel', endLassoResize);
        resizeHandle.addEventListener('lostpointercapture', endLassoResize);

        lOverlay.appendChild(resizeHandle);
        dom.lassoResizeHandle = resizeHandle;

        dom.sheetWrap.appendChild(lOverlay);
        dom.lassoOverlay = lOverlay;
      }


    }


    if (dom.baseCanvas) dom.baseCanvas.style.touchAction = 'none';
    if (dom.liveCanvas) dom.liveCanvas.style.touchAction = 'none';

    if (dom.desk) {
      dom.desk.style.touchAction = 'none';
      const measure = () => {
        const dockSide = !st.toolbarCollapsed && (st.toolbarDock === 'left' || st.toolbarDock === 'right');
        const sidePad = dockSide && dom.toolsBar ? dom.toolsBar.offsetWidth + 16 : 0;
        st.deskWidth = Math.max(220, dom.desk.clientWidth - 36 - sidePad);
        updateSheetDisplaySize();
        applyToolbarDockLayout();
      };
      measure();

      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(measure).observe(dom.desk);
      else window.addEventListener('resize', measure);

      dom.desk.addEventListener('contextmenu', (e) => e.preventDefault());
      dom.desk.addEventListener('pointerdown', onDeskTouchDown, { capture: true });
      dom.desk.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length >= 2) e.preventDefault();
      }, { passive: false });
      dom.desk.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches.length >= 2) e.preventDefault();
      }, { passive: false });

      if (dom.desk.parentElement && !dom.resetZoomBtn) {
        if (getComputedStyle(dom.desk.parentElement).position === 'static') {
          dom.desk.parentElement.style.position = 'relative';
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = '100%';
        btn.title = 'Restablecer vista';
        btn.className = 'toolbar-glass hidden absolute bottom-3 right-3 z-20 px-2.5 py-1 rounded-full border backdrop-blur-xl text-[11px] font-mono font-semibold active:scale-95 transition';
                btn.addEventListener('click', resetView);
        dom.desk.parentElement.appendChild(btn);
        dom.resetZoomBtn = btn;
      }

      if (dom.desk.parentElement && !dom.shapeBadge) {
        const badge = document.createElement('div');
        badge.className = 'toolbar-glass hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 px-2.5 py-1 rounded-full border backdrop-blur-xl text-[11px] font-semibold pointer-events-none select-none';
        dom.desk.parentElement.appendChild(badge);
        dom.shapeBadge = badge;
      }

                if (dom.desk.parentElement && !dom.btnUnlockSnapFloat) {
        const unlockBtn = document.createElement('button');
        unlockBtn.type = 'button';
        unlockBtn.textContent = '🔓 Desbloquear';
        unlockBtn.title = 'Desbloquear capturas bloqueadas para moverlas o editarlas';
        unlockBtn.className = 'toolbar-glass hidden absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full border backdrop-blur-xl text-[11px] font-semibold active:scale-95 transition select-none';
        unlockBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
        unlockBtn.addEventListener('click', () => {
          const snaps = getPageSnapshots(currentPage());
          let lastUnlocked = null;
          for (let i = 0; i < snaps.length; i++) {
            if (snaps[i] && snaps[i].locked) {
              snaps[i].locked = false;
              if (snaps[i].visible) lastUnlocked = snaps[i];
            }
          }
                    if (lastUnlocked) st.selectedSnapId = lastUnlocked.id;
          updateSnapOverlay();
          updateToolbarUI();
          scheduleAutoSave();
        });
        dom.desk.parentElement.appendChild(unlockBtn);
        dom.btnUnlockSnapFloat = unlockBtn;
      }

      if (dom.snapControls && !dom.btnSnapUnlockCtrl) {
        const ctrlUnlock = document.createElement('button');
        ctrlUnlock.type = 'button';
        ctrlUnlock.textContent = '🔓';
        ctrlUnlock.title = 'Desbloquear captura';
        ctrlUnlock.className = 'hidden px-2 py-1 rounded-lg text-xs hover:bg-slate-500/15 active:scale-95 transition';
        ctrlUnlock.addEventListener('click', () => {
          const snaps = getPageSnapshots(currentPage());
          const snap = getSelectedSnap() || (snaps.length ? snaps[snaps.length - 1] : null);
          if (!snap) return;
          snap.locked = false;
          st.selectedSnapId = snap.id;
          updateSnapOverlay();
          updateToolbarUI();
          scheduleAutoSave();
        });
        dom.snapControls.appendChild(ctrlUnlock);
        dom.btnSnapUnlockCtrl = ctrlUnlock;
      }




      if (dom.desk.parentElement && !dom.exportMenu) {
        const menu = document.createElement('div');
        menu.className = 'toolbar-glass hidden absolute top-14 right-3 z-30 flex flex-col gap-1 p-1.5 rounded-2xl border backdrop-blur-xl shadow-lg text-xs min-w-[156px]';
        menu.addEventListener('pointerdown', (e) => e.stopPropagation());

        const btn4k = document.createElement('button');
        btn4k.type = 'button';
        btn4k.className = 'flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl hover:bg-sky-500 hover:text-white transition font-medium text-left';
        btn4k.innerHTML = '<span>Imagen 4K</span><span class="text-[10px] font-mono opacity-75">PNG</span>';
        btn4k.addEventListener('click', () => {
          menu.classList.add('hidden');
          exportPagePNG();
        });

        const btnSvg = document.createElement('button');
        btnSvg.type = 'button';
        btnSvg.className = 'flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl hover:bg-violet-500 hover:text-white transition font-medium text-left';
        btnSvg.innerHTML = '<span>Vectorial</span><span class="text-[10px] font-mono opacity-75">SVG</span>';
        btnSvg.addEventListener('click', () => {
          menu.classList.add('hidden');
          exportPageSVG();
        });

        const btnPdf = document.createElement('button');
        btnPdf.type = 'button';
        btnPdf.className = 'flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl hover:bg-rose-500 hover:text-white transition font-medium text-left';
        btnPdf.innerHTML = '<span>Cuaderno (PDF)</span><span class="text-[10px] font-mono opacity-75">PDF</span>';
        btnPdf.addEventListener('click', () => {
          menu.classList.add('hidden');
          exportNotebookPDF();
        });

        menu.append(btn4k, btnSvg, btnPdf);

        dom.desk.parentElement.appendChild(menu);
        dom.exportMenu = menu;

        window.addEventListener('pointerdown', (e) => {
          if (!menu.classList.contains('hidden') && !menu.contains(e.target) && (!dom.btnExportPng || !dom.btnExportPng.contains(e.target))) {
            menu.classList.add('hidden');
          }
        });
      }
    }



    dom.btnHighlighter?.addEventListener('click', () => {
      if (st.tool === 'highlighter') {
        st.openPopover = st.openPopover === 'highlighter' ? null : 'highlighter';
        updateToolbarUI();
      } else selectDrawTool('highlighter', null);
    });

    dom.btnEraser?.addEventListener('click', () => {
      if (isEraserTool(st.tool)) {
        st.openPopover = st.openPopover === 'eraser' ? null : 'eraser';
        updateToolbarUI();
      } else selectDrawTool(st.eraserMode, null);
    });

        dom.btnShapes?.addEventListener('click', () => {
      if (isShapeTool(st.tool)) {
        st.openPopover = st.openPopover === 'shapes' ? null : 'shapes';
        updateToolbarUI();
      } else selectDrawTool(st.shapeMode, 'shapes');
    });

    const toolsParent = (dom.btnShapes && dom.btnShapes.parentElement) || (dom.btnPen && dom.btnPen.parentElement);
    const penParent = (dom.btnPen && dom.btnPen.parentElement) || toolsParent;
    if (penParent && !dom.quickPenStrip) {
      const strip = document.createElement('div');
      strip.className = 'nb-quick-strip flex items-center gap-1 px-1.5 py-1 rounded-xl bg-slate-500/10 select-none';

      strip.addEventListener('pointerdown', (e) => e.stopPropagation());

      dom.quickColorBtns = QUICK_COLORS.map((cid) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.dataset.quickColor = cid;
        dot.title = `Lápiz (${cid})`;
        dot.setAttribute('aria-label', `Color ${cid}`);
        dot.addEventListener('click', () => {
          st.colorId = cid;
          selectDrawTool('pen', null);
        });
        strip.appendChild(dot);
        return dot;
      });

      const sep = document.createElement('span');
      sep.className = 'w-px h-3.5 bg-slate-500/25 mx-0.5';
      strip.appendChild(sep);

      const btnSize = document.createElement('button');
      btnSize.type = 'button';
      btnSize.dataset.quickSize = '1';
      btnSize.addEventListener('click', () => {

        const nextIdx = (getPenPresetIndex(st.penSize) + 1) % PEN_PRESETS.length;
        st.penSize = PEN_PRESETS[nextIdx].size;
        selectDrawTool('pen', null);
      });
      strip.appendChild(btnSize);

      if (dom.btnPen && dom.btnPen.parentElement === penParent) {
        penParent.insertBefore(strip, dom.btnPen.nextSibling);
      } else {
        penParent.appendChild(strip);
      }
      dom.quickPenStrip = strip;
      dom.btnQuickPenSize = btnSize;
    }

    if (toolsParent && !dom.btnHighlighter) {

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = 'Resaltador translúcido';
      btn.setAttribute('aria-label', 'Resaltador translúcido');
      btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>';
      btn.addEventListener('click', () => {
        if (st.tool === 'highlighter') {
          st.openPopover = st.openPopover === 'highlighter' ? null : 'highlighter';
          updateToolbarUI();
        } else selectDrawTool('highlighter', null);
      });
     const hlAnchor = dom.quickPenStrip || dom.btnPen;
      toolsParent.insertBefore(btn, (hlAnchor && hlAnchor.nextSibling) || null);
      dom.btnHighlighter = btn;

    }

    if (toolsParent && !dom.btnEraser) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = 'Borrador por trazo';
      btn.setAttribute('aria-label', 'Borrador por trazo');
      btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>';
      btn.addEventListener('click', () => selectDrawTool('stroke_eraser', null));
      toolsParent.insertBefore(btn, (dom.btnHighlighter && dom.btnHighlighter.nextSibling) || null);
      dom.btnEraser = btn;
    }

    if (toolsParent && !dom.btnDashed) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = 'Línea punteada';
      btn.setAttribute('aria-label', 'Línea punteada');
      btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 4"><line x1="4" y1="20" x2="20" y2="4"/></svg>';
      btn.addEventListener('click', () => {
        st.dashed = !st.dashed;
        updateToolbarUI();
      });
            const anchor = dom.btnShapes || dom.btnEraser || dom.btnPen;
      toolsParent.insertBefore(btn, (anchor && anchor.nextSibling) || null);
      dom.btnDashed = btn;
    }

    if (toolsParent && !dom.btnLasso) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = 'Lazo (seleccionar y mover)';
      btn.setAttribute('aria-label', 'Lazo');
      btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 22a5 5 0 0 1-2-4"/><path d="M3.3 14A6.8 6.8 0 0 1 2 10c0-4.4 4.5-8 10-8s10 3.6 10 8-4.5 8-10 8a12 12 0 0 1-5-1"/><path d="M5 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>';
      btn.addEventListener('click', () => selectDrawTool('lasso', null));
      const anchor = dom.btnDashed || dom.btnShapes || dom.btnPen;
      toolsParent.insertBefore(btn, (anchor && anchor.nextSibling) || null);
      dom.btnLasso = btn;
    }

    if (toolsParent && !dom.btnUndo) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '↶';
      btn.title = 'Deshacer (2 dedos)';
      btn.setAttribute('aria-label', 'Deshacer');
      btn.className = 'p-2 rounded-xl active:scale-95 transition hover:bg-slate-500/10 disabled:opacity-35 text-sm font-semibold leading-none';
      const anchor = dom.btnLasso || dom.btnDashed || dom.btnPen;
      toolsParent.insertBefore(btn, (anchor && anchor.nextSibling) || null);
      dom.btnUndo = btn;
    }

        if (toolsParent && !dom.btnRedo) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '↷';
      btn.title = 'Rehacer (3 dedos)';
      btn.setAttribute('aria-label', 'Rehacer');
      btn.className = 'p-2 rounded-xl active:scale-95 transition hover:bg-slate-500/10 disabled:opacity-35 text-sm font-semibold leading-none';
      toolsParent.insertBefore(btn, (dom.btnUndo && dom.btnUndo.nextSibling) || null);
      dom.btnRedo = btn;
    }

    const insertAfterSafe = (parent, el, ref) => {
      if (ref && ref.parentElement === parent) parent.insertBefore(el, ref.nextSibling);
      else parent.appendChild(el);
    };

    if (toolsParent && !dom.btnTemplateCycle) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'p-2 rounded-xl active:scale-95 transition hover:bg-slate-500/10';
      btn.addEventListener('click', cycleTemplate);
      insertAfterSafe(toolsParent, btn, dom.btnRedo || dom.btnUndo || dom.btnLasso || dom.btnDashed || dom.btnPen);
      dom.btnTemplateCycle = btn;
    }

    if (toolsParent && !dom.btnExportPng) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = 'Descargar (4K PNG / SVG / Cuaderno PDF)';

      btn.setAttribute('aria-label', 'Descargar hoja');
      btn.className = 'p-2 rounded-xl active:scale-95 transition hover:bg-slate-500/10';
      btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
      btn.addEventListener('click', () => {
        if (dom.exportMenu) dom.exportMenu.classList.toggle('hidden');
        else exportPagePNG();
      });

       insertAfterSafe(toolsParent, btn, dom.btnTemplateCycle || dom.btnRedo || dom.btnLasso || dom.btnPen);
      dom.btnExportPng = btn;
    }

    injectToolbarDockStyles();
    if (dom.toolbarWrap && toolsParent) {
      let barEl = toolsParent;
      while (barEl && barEl.parentElement && barEl.parentElement !== dom.toolbarWrap) {
        barEl = barEl.parentElement;
      }
            dom.toolsBar = barEl || toolsParent;
      dom.toolsBar.classList.add('nb-tools-bar');

      const bindToolbarDrag = (handleEl) => {
        if (!handleEl || handleEl.dataset.dragBound) return;
        handleEl.dataset.dragBound = '1';
        handleEl.style.touchAction = 'none';
        handleEl.style.cursor = 'grab';
        let drag = null;
        let suppressClick = false;

        const ensureOverlayEls = (panel) => {
          let dragPill = panel.querySelector('#nb-drag-pill');
          if (!dragPill) {
            dragPill = document.createElement('div');
            dragPill.id = 'nb-drag-pill';
            dragPill.innerHTML =
              '<span style="letter-spacing:-2px;opacity:0.65;">⋮⋮</span>' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>' +
              '<span data-nb-drag-dot style="width:8px;height:8px;border-radius:9999px;background:#0ea5e9;"></span>';
            panel.appendChild(dragPill);
          }
          let ghost = panel.querySelector('#nb-dock-ghost');
          if (!ghost) {
            ghost = document.createElement('div');
            ghost.id = 'nb-dock-ghost';
            panel.appendChild(ghost);
          }
          return { dragPill, ghost };
        };

        const computeClosestEdge = (relX, relY, pw, ph) => {
          const dTop = Math.max(0, relY);
          const dBottom = Math.max(0, ph - relY);
          const dLeft = Math.max(0, relX);
          const dRight = Math.max(0, pw - relX);
          const minD = Math.min(dTop, dBottom, dLeft, dRight);
          if (minD === dBottom) return 'bottom';
          if (minD === dLeft) return 'left';
          if (minD === dRight) return 'right';
          return 'top';
        };

        const positionGhost = (ghost, edge, pw, ph) => {
          const barW = Math.min(260, Math.max(120, pw * 0.45));
          const barH = Math.min(240, Math.max(120, ph * 0.42));
          if (edge === 'top') {
            Object.assign(ghost.style, {
              left: `${((pw - barW) / 2).toFixed(1)}px`,
              top: '10px',
              right: 'auto',
              bottom: 'auto',
              width: `${barW.toFixed(1)}px`,
              height: '38px',
            });
          } else if (edge === 'bottom') {
            Object.assign(ghost.style, {
              left: `${((pw - barW) / 2).toFixed(1)}px`,
              top: 'auto',
              right: 'auto',
              bottom: '56px',
              width: `${barW.toFixed(1)}px`,
              height: '38px',
            });
          } else if (edge === 'left') {
            Object.assign(ghost.style, {
              left: '10px',
              top: `${((ph - 46 - barH) / 2).toFixed(1)}px`,
              right: 'auto',
              bottom: 'auto',
              width: '40px',
              height: `${barH.toFixed(1)}px`,
            });
          } else {
            Object.assign(ghost.style, {
              left: 'auto',
              top: `${((ph - 46 - barH) / 2).toFixed(1)}px`,
              right: '10px',
              bottom: 'auto',
              width: '40px',
              height: `${barH.toFixed(1)}px`,
            });
          }
        };

        handleEl.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          e.stopPropagation();
          const panel = (dom.desk && dom.desk.parentElement) || dom.toolbarWrap.parentElement;
          const activeEl = st.toolbarCollapsed ? dom.btnToolbarRestore : dom.toolsBar;
          if (!panel || !activeEl) return;
          const pRect = panel.getBoundingClientRect();
          drag = {
            id: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            lastX: e.clientX,
            lastY: e.clientY,
            pRect,
            pillW: 72,
            pillH: 34,
            moved: false,
            panel,
            edge: st.toolbarDock || 'top',
            dragPill: null,
            ghost: null,
            rafId: 0,
          };
          try { handleEl.setPointerCapture(e.pointerId); } catch {}
          window.addEventListener('pointermove', onWindowMove, { passive: false });
          window.addEventListener('pointerup', onWindowEnd);
          window.addEventListener('pointercancel', onWindowEnd);
        });

        const applyDragFrame = () => {
          if (!drag) return;
          drag.rafId = 0;
          const pw = drag.pRect.width || 1;
          const ph = drag.pRect.height || 1;
          const relX = Math.max(12, Math.min(pw - 12, drag.lastX - drag.pRect.left));
          const relY = Math.max(12, Math.min(ph - 12, drag.lastY - drag.pRect.top));
          const tx = Math.max(6, Math.min(pw - drag.pillW - 6, relX - drag.pillW / 2));
          const ty = Math.max(6, Math.min(ph - drag.pillH - 6, relY - drag.pillH / 2));
          drag.dragPill.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
          drag.edge = computeClosestEdge(relX, relY, pw, ph);
          positionGhost(drag.ghost, drag.edge, pw, ph);
        };

        const onWindowMove = (e) => {
          if (!drag || drag.id !== e.pointerId) return;
          drag.lastX = e.clientX;
          drag.lastY = e.clientY;
          const dx = e.clientX - drag.startX;
          const dy = e.clientY - drag.startY;
          if (!drag.moved) {
            if (Math.hypot(dx, dy) < 5) return;
            drag.moved = true;
            suppressClick = true;
            handleEl.style.cursor = 'grabbing';
            if (st.openPopover !== null) {
              st.openPopover = null;
              updateToolbarUI();
            }
            const els = ensureOverlayEls(drag.panel);
            drag.dragPill = els.dragPill;
            drag.ghost = els.ghost;
            const dot = drag.dragPill.querySelector('[data-nb-drag-dot]');
            if (dot) dot.style.background = resolveColor(st.colorId);
            drag.dragPill.classList.add('is-dragging');
            drag.dragPill.style.display = 'inline-flex';
            drag.pillW = drag.dragPill.offsetWidth || 72;
            drag.pillH = drag.dragPill.offsetHeight || 34;
            drag.ghost.style.display = 'block';
            dom.toolbarWrap.style.opacity = '0';
            dom.toolbarWrap.style.pointerEvents = 'none';
          }
          e.preventDefault();
          e.stopPropagation();
          if (!drag.rafId) {
            drag.rafId = requestAnimationFrame(applyDragFrame);
          }
        };

        const onWindowEnd = (e) => {
          if (!drag || (e && e.pointerId !== undefined && drag.id !== e.pointerId)) return;
          const d = drag;
          drag = null;
          window.removeEventListener('pointermove', onWindowMove);
          window.removeEventListener('pointerup', onWindowEnd);
          window.removeEventListener('pointercancel', onWindowEnd);
          if (d.rafId) cancelAnimationFrame(d.rafId);
          handleEl.style.cursor = 'grab';
          try {
            if (e && handleEl.hasPointerCapture && handleEl.hasPointerCapture(e.pointerId)) {
              handleEl.releasePointerCapture(e.pointerId);
            }
          } catch {}
          if (d.dragPill) {
            d.dragPill.classList.remove('is-dragging');
            d.dragPill.style.display = 'none';
          }
          if (d.ghost) d.ghost.style.display = 'none';
          dom.toolbarWrap.style.opacity = '';
          dom.toolbarWrap.style.pointerEvents = '';
          if (d.moved) {
            if (e) e.stopPropagation();
            dom.toolbarWrap.classList.remove('nb-dock-spring');
            void dom.toolbarWrap.offsetWidth;
            dom.toolbarWrap.classList.add('nb-dock-spring');
            setToolbarDock(d.edge);
            setTimeout(() => {
              dom.toolbarWrap.classList.remove('nb-dock-spring');
            }, 260);
            setTimeout(() => { suppressClick = false; }, 80);
          }
        };

        handleEl.addEventListener('click', (e) => {
          if (!suppressClick) return;
          suppressClick = false;
          e.preventDefault();
          e.stopImmediatePropagation();
        }, true);
      };

      if (!dom.btnToolbarDrag) {
        const grip = document.createElement('button');
        grip.type = 'button';
        grip.title = 'Arrastrar barra a cualquier borde';
        grip.setAttribute('aria-label', 'Arrastrar barra a cualquier borde');
        grip.className = 'nb-drag-handle px-1.5 py-1.5 rounded-lg opacity-60 hover:opacity-100 hover:bg-slate-500/10 transition select-none text-sm leading-none tracking-[-2px] shrink-0';
        grip.textContent = '⋮⋮';
        dom.toolsBar.insertBefore(grip, dom.toolsBar.firstChild);
        dom.btnToolbarDrag = grip;
      }
      bindToolbarDrag(dom.btnToolbarDrag);

      if (!dom.toolsTrack) {
        const track = document.createElement('div');
        track.className = 'nb-tools-track';
        const toMove = Array.from(dom.toolsBar.children).filter(
          (el) => el !== dom.btnToolbarDrag && el !== track
        );
        toMove.forEach((el) => track.appendChild(el));
        dom.toolsBar.appendChild(track);
        dom.toolsTrack = track;
      }

      [dom.popBrush, dom.popEraser, dom.popShapes, dom.popSheet].forEach((pop) => {
        if (!pop) return;
        pop.classList.add('nb-dock-pop');
        if (pop.parentElement !== dom.toolbarWrap) dom.toolbarWrap.appendChild(pop);
      });

      if (!dom.btnToolbarCollapse) {
        const dockSep = document.createElement('span');
        dockSep.className = 'nb-dock-sep w-px h-4 bg-slate-500/25 mx-0.5 shrink-0';

        const btnHide = document.createElement('button');
        btnHide.type = 'button';
        btnHide.title = 'Ocultar barra de herramientas';
        btnHide.setAttribute('aria-label', 'Ocultar barra de herramientas');
        btnHide.className = 'p-2 rounded-xl active:scale-95 transition hover:bg-slate-500/10 shrink-0';
        btnHide.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="transition:transform 0.18s ease;"><polyline points="18 15 12 9 6 15"/></svg>';
        btnHide.addEventListener('click', () => toggleToolbarCollapsed(true));

        const fixedActions = document.createElement('div');
        fixedActions.className = 'nb-tools-fixed';
        fixedActions.appendChild(dockSep);
        const expandBtn = document.getElementById('btn-expand-notebook');
        if (expandBtn) fixedActions.appendChild(expandBtn);
        fixedActions.appendChild(btnHide);
        (dom.toolsBar || toolsParent).appendChild(fixedActions);
        dom.toolsFixed = fixedActions;
        dom.btnToolbarCollapse = btnHide;
      }

      if (!dom.btnToolbarRestore) {
        const restore = document.createElement('button');
        restore.type = 'button';
        restore.title = 'Mostrar barra de herramientas';
        restore.setAttribute('aria-label', 'Mostrar barra de herramientas');
                restore.className = 'nb-restore-btn toolbar-glass flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border backdrop-blur-xl shadow-lg text-[11px] font-semibold active:scale-95 transition select-none';
        bindToolbarDrag(restore);
        restore.addEventListener('click', () => toggleToolbarCollapsed(false));


        const dot = document.createElement('span');
        dot.className = 'w-2.5 h-2.5 rounded-full border border-white/40 shrink-0';

        const ico = document.createElement('span');
        ico.className = 'flex items-center';
        ico.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';

        const lbl = document.createElement('span');
        lbl.className = 'nb-restore-lbl';
        lbl.textContent = 'Barra';

        restore.append(dot, ico, lbl);
        dom.toolbarWrap.appendChild(restore);
        dom.btnToolbarRestore = restore;
        dom.restoreColorDot = dot;
      }
    }

    dom.btnUndo?.addEventListener('click', handleUndo);



    dom.btnRedo?.addEventListener('click', handleRedo);
    dom.btnCapture3d?.addEventListener('click', handleInsertSnapshot);

    if (dom.popSheet && !dom.sheetBackupBox) {
      const box = document.createElement('div');
      box.className = 'space-y-1.5 pt-1 border-t border-slate-500/15';

      const statusLine = document.createElement('div');
      statusLine.className = 'text-[10px] opacity-70 text-center font-medium select-none';
      statusLine.textContent = 'Auto-guardado activo';

      const jsonRow = document.createElement('div');
      jsonRow.className = 'grid grid-cols-2 gap-1.5';

      const btnSaveJson = document.createElement('button');
      btnSaveJson.type = 'button';
      btnSaveJson.textContent = 'Guardar .json';
      btnSaveJson.title = 'Descargar respaldo completo del cuaderno';
      btnSaveJson.className = 'py-1.5 px-2 rounded-xl text-[11px] font-semibold bg-slate-500/10 hover:bg-slate-500/20 active:scale-95 transition';
      btnSaveJson.addEventListener('click', exportNotebookJSON);

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.json,application/json';
      fileInput.className = 'hidden';
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files && fileInput.files[0];
        fileInput.value = '';
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          if (!restoreNotebookData(parsed, { persist: true })) {
            setAutoSaveStatus('Archivo no válido');
          }
        } catch {
          setAutoSaveStatus('Error al leer .json');
        }
      });

      const btnLoadJson = document.createElement('button');
      btnLoadJson.type = 'button';
      btnLoadJson.textContent = 'Cargar .json';
      btnLoadJson.title = 'Restaurar cuaderno desde un archivo .json';
      btnLoadJson.className = 'py-1.5 px-2 rounded-xl text-[11px] font-semibold bg-slate-500/10 hover:bg-slate-500/20 active:scale-95 transition';
      btnLoadJson.addEventListener('click', () => fileInput.click());

      jsonRow.append(btnSaveJson, btnLoadJson);
      box.append(statusLine, jsonRow, fileInput);

      const clearAnchor = dom.btnClearBoardPop && dom.popSheet.contains(dom.btnClearBoardPop) ? dom.btnClearBoardPop : null;
      if (clearAnchor && clearAnchor.parentElement) {
        clearAnchor.parentElement.insertBefore(box, clearAnchor);
      } else {
        dom.popSheet.appendChild(box);
      }
      dom.sheetBackupBox = box;
      dom.autoSaveStatus = statusLine;
    }

    dom.btnClearBoard?.addEventListener('click', handleClearBoard);

    dom.btnClearBoardPop?.addEventListener('click', handleClearBoard);

    dom.btnPopoverSheet?.addEventListener('click', () => {
      st.openPopover = st.openPopover === 'sheet' ? null : 'sheet';
      updateToolbarUI();
    });

    document.querySelectorAll('.note-swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.colorId = btn.dataset.noteColor;
        updateToolbarUI();
      });
    });

    dom.sliderBrushSize?.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (st.openPopover === 'pen') st.penSize = val;
      else st.highlighterSize = val;
      updateToolbarUI();
    });

    dom.sliderStabilizer?.addEventListener('input', (e) => {
      st.stabilization = parseInt(e.target.value, 10);
      updateToolbarUI();
    });

    document.querySelectorAll('.eraser-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.eraserMode = btn.dataset.eraserMode;
        selectDrawTool(st.eraserMode, null);
      });
    });

    document.querySelectorAll('.shape-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.shapeMode = btn.dataset.shapeMode;
        selectDrawTool(st.shapeMode, null);
      });
    });

    dom.btnPenOnly?.addEventListener('click', () => {
      st.penOnly = !st.penOnly;
      updateToolbarUI();
    });

    document.querySelectorAll('.sheet-format-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.sheetFormat = btn.dataset.sheetFormat;
        resetView();
        updateSheetDisplaySize();
        applyViewTransform();
        renderBaseSheet();
        updateToolbarUI();
        scheduleAutoSave();
      });
    });


        document.querySelectorAll('.sheet-template-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setActiveTemplate(btn.dataset.sheetTemplate);
      });
    });


    document.querySelectorAll('.sheet-zoom-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.zoomMode = btn.dataset.sheetZoom === 'fit' ? 'fit' : parseFloat(btn.dataset.sheetZoom);
        resetView();
        updateSheetDisplaySize();
        updateToolbarUI();
      });
    });

      dom.btnToggleSnapVis?.addEventListener('click', () => {
      const snaps = getPageSnapshots(currentPage());
      const target = getSelectedSnap() || (snaps.length ? snaps[snaps.length - 1] : null);
      if (!target) return;
      cancelSnapDrag();
      const targetId = target.id;
      if (target.visible && st.selectedSnapId === targetId) st.selectedSnapId = null;
      mutateCurrentPage((pg) => ({
        ...pg,
        snapshots: getPageSnapshots(pg).map((s) => (s.id === targetId ? { ...s, visible: !s.visible } : s)),
      }));
    });
    dom.btnRemoveSnap?.addEventListener('click', () => {
      const snaps = getPageSnapshots(currentPage());
      const target = getSelectedSnap() || (snaps.length ? snaps[snaps.length - 1] : null);
      if (!target) return;
      cancelSnapDrag();
      const targetId = target.id;
      if (st.selectedSnapId === targetId) st.selectedSnapId = null;
      mutateCurrentPage((pg) => ({
        ...pg,
        undoStack: pushUndoState(pg, capturePageState(pg)),
        redoStack: [],
        snapshots: getPageSnapshots(pg).filter((s) => s.id !== targetId),
      }));
    });
    dom.sliderSnapOpacity?.addEventListener('input', (e) => {
      const snaps = getPageSnapshots(currentPage());
      const snap = getSelectedSnap() || (snaps.length ? snaps[snaps.length - 1] : null);
      if (!snap) return;
      snap.opacity = parseFloat(e.target.value);
      if (isSvgSnapshot(snap)) renderSnapshotLayer();
      else renderPaperLayer();
      scheduleAutoSave();
    });






    if (dom.liveCanvas) {
      dom.liveCanvas.addEventListener('pointerdown', onPointerDown);
      dom.liveCanvas.addEventListener('pointermove', onPointerMove);
      dom.liveCanvas.addEventListener('pointerup', finishStroke);
      dom.liveCanvas.addEventListener('pointercancel', finishStroke);
      dom.liveCanvas.addEventListener('pointerleave', (e) => {
        if (
          activePointerId !== null &&
          e.pointerId === activePointerId &&
          e.buttons > 0 &&
          typeof dom.liveCanvas.hasPointerCapture === 'function' &&
          dom.liveCanvas.hasPointerCapture(e.pointerId)
        ) {
          return;
        }
        finishStroke(e);
      });
      dom.liveCanvas.addEventListener('lostpointercapture', finishStroke);
        dom.liveCanvas.addEventListener('dblclick', (e) => {
        const snaps = getPageSnapshots(currentPage());
        for (let i = 0; i < snaps.length; i++) {
          const s = snaps[i];
          if (!s || !s.visible || s.locked) continue;
          if (isSvgSnapshot(s)) ensureSnapshotRect(s);
          else if (s.url && snapshotCache.has(s.url)) ensureSnapshotRect(s, snapshotCache.get(s.url));
        }
        const pt = toPageCoords(e.clientX, e.clientY);
        const hit = pt ? hitTestSnapshot(pt) : null;
        if (hit && hit.snap) {
          const idx = snaps.indexOf(hit.snap);
          if (idx !== -1 && idx < snaps.length - 1) {
            snaps.splice(idx, 1);
            snaps.push(hit.snap);
            if (isSvgSnapshot(hit.snap)) renderSnapshotLayer();
            else renderPaperLayer();
          }
          st.selectedSnapId = hit.snap.id;
          updateSnapOverlay();
          updateToolbarUI();
        }
      });



      dom.liveCanvas.addEventListener('contextmenu', (e) => e.preventDefault());
    }


    let lastThemeSyncKey = null;
    const handleThemeSync = () => {
      const sheetNow = GeoApp.themes?.getCurrent?.()?.sheet;
      const key = `${GeoApp.state.themeId || 'default'}|${Boolean(GeoApp.state.darkMode)}|${sheetNow?.bg || ''}|${sheetNow?.grid || ''}`;
      if (key === lastThemeSyncKey) return;
      lastThemeSyncKey = key;
      renderBaseSheet();
      updateToolbarUI();
    };
    const resetTransientInput = () => {
      touchPts.clear();
      isPinching = false;
      pinchPrev = null;
      tapGesture = null;
      oneFingerPan = null;
    };
    window.addEventListener('blur', resetTransientInput);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) resetTransientInput();
    });
    GeoApp.on('themeChange', handleThemeSync);
    GeoApp.on('themePaletteChange', handleThemeSync);
    GeoApp.on('layoutChange', () => {
      if (dom.desk && dom.desk.clientWidth > 0) {
        const dockSide = !st.toolbarCollapsed && (st.toolbarDock === 'left' || st.toolbarDock === 'right');
        const sidePad = dockSide && dom.toolsBar ? dom.toolsBar.offsetWidth + 16 : 0;
        st.deskWidth = Math.max(220, dom.desk.clientWidth - 36 - sidePad);
        updateSheetDisplaySize();
        applyToolbarDockLayout();
      }
    });

    applyToolbarDockLayout();
    updateSheetDisplaySize();
    applyViewTransform();
    renderBaseSheet();
    updateToolbarUI();

    NotebookStorage.load().then((saved) => {
      if (hasUserEdit) return;
      if (saved && restoreNotebookData(saved, { persist: false })) {
        setAutoSaveStatus('Guardado ✓');
      } else {
        setAutoSaveStatus('Auto-guardado activo');
      }
    });

  }


   GeoApp.pizarra = {
    init,
    renderBaseSheet,
    clearBoard: handleClearBoard,
    insertSnapshot: handleInsertSnapshot,
    insertFormulaCard: handleInsertFormulaCard,
    resetView,
    exportPNG: exportPagePNG,
    exportSVG: exportPageSVG,
    exportPDF: exportNotebookPDF,
  };



})();
