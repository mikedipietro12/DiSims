/* AbDraw, Guide 3 scenes (titration-curves.html). Loads after ab-draw.js and ab-draw-2.js and adds to window.AbDraw.
   Takes the Weak Acid Titration Simulator's visual language (titration.html) in this unit's look (taste 2026-11-27):
   - tcurve:    pH against volume added, drawn as it builds; the regions named under it (the current one lit), a
                dashed equivalence line, the half-volume point (pH½ = pKa), the buffer region shaded; a particle view
                of the flask and the reaction equation with each term sized by how much of it is in the flask.
   - miniCurve: a small unlabelled curve as SVG, for the cards.
   Every curve is exact (AbChem.titration); particle counts in the flask are scaled, so the numbers come from the
   curve, not from counting particles. No particle wants, takes or gives anything in a label (repo AGENTS.md). */
(function (global) {
  'use strict';
  const D = global.AbDraw;
  const { C, pal, clamp, rrect, shade, circ, ring } = D;
  const ft = D.ftext, fw = D.fwidth;

  // particles Guides 1 and 2 never needed
  Object.assign(D.SPECIES, {
    HCOOH: { label: 'HCOOH', role: 'mol', charge: '', heavy: 'O', hs: [0], under: true },
    HCOO: { label: 'HCOO⁻', role: 'anion', charge: '−', heavy: 'O', hs: [], under: true },
    // ions made from water at the equivalence point (A⁻ + H₂O → HA + OH⁻, BH⁺ + H₂O → B + H₃O⁺): drawn like OH⁻ and
    // H₃O⁺, but the flask makes them in place of a water molecule instead of letting them fall in with the titrant
    OHw: { label: 'OH⁻', role: 'base', charge: '−', heavy: 'O', hs: [-35] },
    H3Ow: { label: 'H₃O⁺', role: 'acid', charge: '+', heavy: 'O', hs: [-90, 30, 150] }
  });

  const lineCol = P => P.dark ? '#8fc1ff' : '#3446c8';
  const ghostCol = P => P.dark ? '#4d5878' : '#bfc6d2';
  const gridCol = P => P.dark ? '#1b2540' : '#eef1f6';
  const roleText = (role, P) => role === 'acid' ? (P.dark ? shade(C.acid, 0.35) : C.acid)
    : role === 'base' ? (P.dark ? shade(C.base, 0.4) : C.base)
    : role === 'anion' ? (P.dark ? C.anion : '#946600')
    : role === 'cation' ? (P.dark ? C.cation : '#bf2f57')
    : role === 'water' ? P.dim : P.ink;
  // o.paint: once the whole curve is drawn, each region gets a colour, on its name and as a highlighter stroke along its
  // stretch of the curve (A weak acid curve): initial red, buffer region purple, equivalence point grey, excess blue
  const PAINT = [['#d62828', '#ff6b6b'], ['#8e44ad', '#c58af0'], ['#8a94a6', '#aab4c8'], ['#2f80ed', '#6fb0ff']];
  const paintCol = (i, P) => PAINT[i] && PAINT[i][P.dark ? 1 : 0];
  const phText = (ph, P) => ph < 6.995 ? roleText('acid', P) : ph > 7.005 ? roleText('base', P) : P.ink;

  // ---------- layout (shared with the controller, which maps a click or drag to a volume) ----------
  // lens: false gives the plot the whole width (the readout then sits inside the plot, top right).
  // W 1000 and up (presentation view): the curve on the left; the readout, a big flask and the equation on the right.
  function layout(W, lens) {
    // The width follows the space on the stage (the controller measures it), so the curve gets about 55 % of it.
    if (lens !== false && W >= 1000) {
      const x1 = Math.round(W * 0.55), lx = x1 + 40, lw = W - lx - 12;
      // the equation sits under the flask; 20 formula units, smaller, so the ratios in the flask are easy to see
      return { W, H: 470, plot: { x0: 58, x1, y0: 22, y1: 356 }, regionsY: 434, read: { x: lx, y: 30 },
        lens: { x: lx, y: 96, w: lw, h: 300, n: 20, water: Math.round(lw * 300 / 6000), size: 11, nozzle: true }, eqY: 448, eqX: Math.round(lx + lw / 2) };
    }
    if (W >= 600) {
      return lens === false
        ? { W, H: 400, plot: { x0: 58, x1: W - 20, y0: 22, y1: 300 }, regionsY: 374, read: { x: W - 30, y: 58, inside: true } }
        : { W, H: 470, plot: { x0: 58, x1: 498, y0: 22, y1: 318 }, regionsY: 392, read: { x: 524, y: 30 },
            lens: { x: 524, y: 96, w: 222, h: 212 }, eqY: 448 };
    }
    return lens === false
      ? { W, H: 400, plot: { x0: 50, x1: W - 14, y0: 22, y1: 300 }, regionsY: 374, read: { x: W - 24, y: 58, inside: true } }
      : { W, H: 600, plot: { x0: 50, x1: W - 14, y0: 22, y1: 288 }, regionsY: 362, read: { x: 272, y: 404 },
          lens: { x: 14, y: 390, w: 244, h: 160 }, eqY: 584 };
  }

  // ---------- the curve ----------
  // o: { T (AbChem.titration), pts, vMax, titrant ('NaOH' | 'HCl'), regions: [{ name, from, to }] (fractions of the
  //      equivalence volume), ghost: { pts, label }, lens: r → [species] (r = volume ÷ equivalence volume),
  //      eq: r → [[text, amount 0..1 or null, role]] or '+' / '→', lensKey, band: [v0, v1] }
  // st: { v, ph, show: { eq, half, band, ghost, letters: [[k, v]], readings: [{ v, text, side }], cursor } }
  function tcurve(g, W, H, o, st, t) {
    const P = pal(), L = layout(W, o.lens ? true : false), { x0, x1, y0, y1 } = L.plot, sh = st.show || {};
    const X = v => x0 + clamp(v / o.vMax, 0, 1) * (x1 - x0), Y = p => y1 - clamp(p, 0, 14) / 14 * (y1 - y0);
    g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const veq = o.T.veq;

    // the buffer region, shaded behind everything
    if (sh.band && o.band) {
      const bx0 = X(o.band[0]), bx1 = X(o.band[1]);
      g.fillStyle = P.dark ? 'rgba(143,193,255,0.10)' : 'rgba(52,70,200,0.07)'; g.fillRect(bx0, y0, bx1 - bx0, y1 - y0);
      g.strokeStyle = P.dark ? 'rgba(143,193,255,0.45)' : 'rgba(52,70,200,0.35)'; g.lineWidth = 1.2; g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(bx0, y0); g.lineTo(bx0, y1); g.moveTo(bx1, y0); g.lineTo(bx1, y1); g.stroke(); g.setLineDash([]);
      D.text(g, 'buffer region', (bx0 + bx1) / 2, Y(11) + 5, lineCol(P), 15, 700);   // between the gridlines, under the equivalence point label
    }

    // an indicator's colour change range, shaded across the graph (Guide 4): o.hband { lo, hi, col, label }
    if (o.hband && sh.hband !== false) {
      const hb = o.hband, ya = Y(hb.hi), yb = Y(hb.lo);
      g.save(); g.globalAlpha = P.dark ? 0.22 : 0.16; g.fillStyle = hb.col; g.fillRect(x0, ya, x1 - x0, yb - ya); g.restore();
      g.strokeStyle = P.dark ? 'rgba(232,236,246,0.45)' : 'rgba(29,36,51,0.35)'; g.lineWidth = 1.2; g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(x0, ya); g.lineTo(x1, ya); g.moveTo(x0, yb); g.lineTo(x1, yb); g.stroke(); g.setLineDash([]);
      if (hb.label) ft(g, hb.label, x1 - 6, yb - 6, P.ink, 13, 700, 'right');
    }

    // grid and axes
    g.strokeStyle = gridCol(P); g.lineWidth = 1;
    for (let p = 2; p <= 14; p += 2) { g.beginPath(); g.moveTo(x0, Y(p)); g.lineTo(x1, Y(p)); g.stroke(); }
    const stepV = o.vMax > 30 ? 5 : 2;
    for (let v = stepV; v <= o.vMax + 1e-6; v += stepV) { g.beginPath(); g.moveTo(X(v), y0); g.lineTo(X(v), y1); g.stroke(); }
    g.strokeStyle = P.ink; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y1); g.lineTo(x1, y1); g.stroke();
    for (let p = 0; p <= 14; p += 2) D.text(g, String(p), x0 - 8, Y(p) + 5, P.dim, 13, 600, 'right');
    for (let v = 0; v <= o.vMax + 1e-6; v += stepV * (W < 600 && o.vMax > 30 ? 2 : 1)) D.text(g, String(v), X(v), y1 + 19, P.dim, 13, 600);
    D.text(g, 'Volume of ' + o.titrant + ' added (mL)', (x0 + x1) / 2, y1 + 40, P.ink, 14, 700);
    g.save(); g.translate(x0 - 34, (y0 + y1) / 2); g.rotate(-Math.PI / 2); D.text(g, 'pH', 0, 0, P.ink, 15, 700); g.restore();
    // pH 7
    g.strokeStyle = P.dim; g.lineWidth = 1.2; g.setLineDash([6, 5]);
    g.beginPath(); g.moveTo(x0, Y(7)); g.lineTo(x1, Y(7)); g.stroke(); g.setLineDash([]);
    D.text(g, 'pH 7', x1 - 4, Y(7) - 6, P.dim, 12, 600, 'right');

    // a curve to compare with, faint and dashed
    if (o.ghost && sh.ghost !== false) {
      g.strokeStyle = ghostCol(P); g.lineWidth = 2.4; g.setLineDash([7, 5]);
      g.beginPath(); o.ghost.pts.forEach(([v, p], i) => { if (i) g.lineTo(X(v), Y(p)); else g.moveTo(X(v), Y(p)); }); g.stroke(); g.setLineDash([]);
      const p0 = o.ghost.pts[0][1];
      ft(g, o.ghost.label, X(0) + 10, Y(p0) - 10, P.dim, 13, 700, 'left');   // above its curve, clear of the axis
    }

    // the regions in colour once the whole curve is drawn: a highlighter along each region's stretch, under the line
    const full = o.paint && o.regions && st.v >= o.vMax - 1e-6 && st.target >= o.vMax - 1e-6;
    if (full) { if (st.paintT == null) st.paintT = t; } else st.paintT = null;
    const pa = full ? clamp((t - st.paintT) / 0.9, 0, 1) : 0;
    if (pa > 0) {
      g.save(); g.lineWidth = 18; g.lineCap = 'butt'; g.lineJoin = 'round'; g.globalAlpha = pa * (P.dark ? 0.5 : 0.38);
      o.regions.forEach((rg, i) => {
        const v0 = rg.from * veq, v1 = Math.min(rg.to * veq, o.vMax), seg = o.pts.filter(([v]) => v >= v0 && v <= v1);
        if (seg.length < 2) return;
        g.strokeStyle = paintCol(i, P); g.beginPath();
        seg.forEach(([v, p], k) => { if (k) g.lineTo(X(v), Y(p)); else g.moveTo(X(v), Y(p)); }); g.stroke();
      });
      g.restore();
    }

    // the curve so far
    const vNow = clamp(st.v, 0, o.vMax);
    // o.colAt(pH): the line drawn in an indicator's colour at each point (Guide 4), over a thin ink outline so a
    // colourless stretch still shows
    if (o.colAt) {
      const seg = o.pts.filter(([v]) => v <= vNow);
      if (seg.length > 1) {
        g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
        g.strokeStyle = P.dark ? '#5b6788' : '#1d2433'; g.lineWidth = 7;
        g.beginPath(); seg.forEach(([v, p], k) => { if (k) g.lineTo(X(v), Y(p)); else g.moveTo(X(v), Y(p)); }); g.lineTo(X(vNow), Y(st.ph)); g.stroke();
        g.lineWidth = 4.6;
        for (let k = 1; k < seg.length; k++) {
          g.strokeStyle = o.colAt((seg[k - 1][1] + seg[k][1]) / 2);
          g.beginPath(); g.moveTo(X(seg[k - 1][0]), Y(seg[k - 1][1])); g.lineTo(X(seg[k][0]), Y(seg[k][1])); g.stroke();
        }
        g.strokeStyle = o.colAt(st.ph); g.beginPath(); g.moveTo(X(seg[seg.length - 1][0]), Y(seg[seg.length - 1][1])); g.lineTo(X(vNow), Y(st.ph)); g.stroke();
        g.restore();
      }
    } else {
    g.save(); g.strokeStyle = lineCol(P); g.lineWidth = 3.6; g.lineJoin = 'round'; g.lineCap = 'round';
    if (P.dark) { g.shadowColor = lineCol(P); g.shadowBlur = 8; }
    g.beginPath(); let first = true;
    for (const [v, p] of o.pts) { if (v > vNow) break; if (first) { g.moveTo(X(v), Y(p)); first = false; } else g.lineTo(X(v), Y(p)); }
    if (!first) g.lineTo(X(vNow), Y(st.ph)); g.stroke(); g.restore();
    }

    const dot = (x, y, col, r) => { g.fillStyle = col; circ(g, x, y, r || 6); ring(g, x, y, r || 6, P.stage, 2); };
    // the equivalence point
    if (sh.eq) {
      const pe = o.T.phAt(veq), ex = X(veq), ey = Y(pe);
      g.strokeStyle = P.ink; g.lineWidth = 1.4; g.setLineDash([5, 4]);
      g.beginPath(); g.moveTo(ex, y1); g.lineTo(ex, y0 + 26); g.stroke(); g.setLineDash([]);
      D.text(g, 'equivalence point', ex, y0 + 14, P.ink, 14, 700);
      dot(ex, ey, P.ink, 6.5);
      const right = ex < x1 - 120, onSeven = Math.abs(pe - 7) < 0.6;   // lift it off the dashed pH 7 line
      D.text(g, 'pH ' + pe.toFixed(2), ex + (right ? 12 : -12), ey + (onSeven ? -9 : 5), phText(pe, P), 16, 700, right ? 'left' : 'right');
      D.text(g, veq.toFixed(2) + ' mL', ex + 6, y1 - 8, P.dim, 12, 700, 'left');
    }
    // the half-volume point: pH½ = pKa (or pOH½ = pKb for a base)
    if (sh.half) {
      const vh = veq / 2, ph = o.T.phAt(vh), hx = X(vh), hy = Y(ph);
      g.strokeStyle = lineCol(P); g.lineWidth = 1.6; g.setLineDash([5, 4]);
      g.beginPath(); g.moveTo(hx, y1); g.lineTo(hx, hy); g.lineTo(x0, hy); g.stroke(); g.setLineDash([]);
      dot(hx, hy, lineCol(P), 6.5);
      const lab = sh.half.label || ((o.T.spec.analyte === 'acid' ? 'pH½ = pKa' : 'pH½') + ' = ' + ph.toFixed(2));   // sh.half: true or { label }
      ft(g, lab, x0 + 8, hy + (o.T.spec.analyte === 'acid' ? -9 : 20), lineCol(P), 15, 700, 'left');
      ft(g, 'V½', hx + 6, y1 - 8, lineCol(P), 13, 700, 'left');
    }
    // an indicator's end point (Guide 4): where the curve crosses the middle of its range, sh.endPt = { ph, label }
    if (sh.endPt) {
      const pt = o.pts.find(([, p]) => o.T.spec.analyte === 'acid' ? p >= sh.endPt.ph : p <= sh.endPt.ph);
      if (pt) {
        const ex = X(pt[0]), ey = Y(sh.endPt.ph);
        g.strokeStyle = P.ink; g.lineWidth = 1.4; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex, y1); g.stroke(); g.setLineDash([]);
        dot(ex, ey, sh.endPt.col || P.ink, 6.5);
        const lft = ex - x0 < 110;   // an end point near the start: label below and to the right, off the axis and the curve
        ft(g, sh.endPt.label || 'end point', ex + (lft ? 10 : -10), ey + (lft ? 24 : -12), P.ink, 14, 700, lft ? 'left' : 'right');
      }
    }
    // lettered points, for reading the curve
    (sh.letters || []).forEach(([k, v]) => {
      const p = o.T.phAt(v), x = X(v), y = Y(p);
      dot(x, y, P.ink, 5.5);
      const bx = Math.max(x, x0 + 16);   // a point at 0 mL keeps its letter off the axis
      g.fillStyle = P.dark ? '#1b2540' : '#ffffff'; rrect(g, bx - 12, y - 36, 24, 22, 6); g.fill();
      g.strokeStyle = P.ink; g.lineWidth = 1.5; rrect(g, bx - 12, y - 36, 24, 22, 6); g.stroke();
      D.text(g, k, bx, y - 20, P.ink, 15, 700);
    });
    // the readings a problem gives (identity problems)
    (sh.readings || []).forEach(r => {
      const p = r.ph != null ? r.ph : o.T.phAt(r.v), x = X(r.v), y = Y(p);
      dot(x, y, P.ink, 5.5);
      ft(g, r.text, x + (r.side === 'left' ? -12 : 12), y + (r.dy || 5), P.ink, 14, 700, r.side === 'left' ? 'right' : 'left');
    });
    // where we are now
    if (sh.cursor !== false) {
      const cx = X(vNow), cy = Y(st.ph);
      g.strokeStyle = lineCol(P); g.globalAlpha = 0.35; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, y1); g.stroke(); g.globalAlpha = 1;
      g.save(); if (P.dark) { g.shadowColor = lineCol(P); g.shadowBlur = 12; } g.fillStyle = lineCol(P); circ(g, cx, cy, 7); g.restore();
      ring(g, cx, cy, 7, P.stage, 2.2);
    }

    // the regions, named along the bottom; the one we are in is lit
    st.pills = [];   // where each region is named (the controller moves to that point on a click)
    if (o.regions) {
      const r = vNow / veq, fs = W < 600 ? 12 : 13, pad = 10, gap = 8;
      g.font = '700 ' + fs + 'px ' + D.FONT;
      const ws = o.regions.map(rg => g.measureText(rg.name).width + pad * 2), total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
      let x = Math.max(8, (x0 + x1) / 2 - total / 2);
      o.regions.forEach((rg, i) => {
        const on = sh.cursor !== false && r >= rg.from && r < rg.to, y = L.regionsY;
        rrect(g, x, y - 13, ws[i], 24, 12);
        if (pa > 0) {   // painted: every name in its region's colour
          g.fillStyle = paintCol(i, P); g.globalAlpha = pa; g.fill(); g.globalAlpha = 1;
          if (pa < 1) { g.strokeStyle = P.dark ? '#33406a' : '#cfd5e0'; g.lineWidth = 1.4; g.stroke(); }
        } else if (on) { g.fillStyle = lineCol(P); g.fill(); } else { g.strokeStyle = P.dark ? '#33406a' : '#cfd5e0'; g.lineWidth = 1.4; g.stroke(); }
        D.text(g, rg.name, x + ws[i] / 2, y + 4, pa > 0.5 ? (P.dark ? '#0b1020' : '#ffffff') : on ? (P.dark ? '#0b1020' : '#ffffff') : P.dim, fs, 700);
        if (rg.at != null) st.pills.push({ x, y: y - 13, w: ws[i], h: 24, v: rg.at * veq });
        x += ws[i] + gap;
      });
    }

    // the readout (a still curve, cursor: false, has none)
    const R = L.read, al = R.inside ? 'right' : 'left';
    if (sh.cursor !== false) {
    if (R.inside) { g.fillStyle = P.stage; g.globalAlpha = 0.85; g.fillRect(R.x - 150, R.y - 44, 160, 66); g.globalAlpha = 1; }
    D.text(g, 'pH ' + st.ph.toFixed(2), R.x, R.y + (R.inside ? 0 : 20), phText(st.ph, P), R.inside ? 30 : 34, 700, al);
    D.text(g, vNow.toFixed(2) + ' mL ' + o.titrant, R.x, R.y + (R.inside ? 20 : 46), P.dim, 14, 700, al);
    }

    // the flask, as particles (counts scaled; no caption, it ran into the equation on narrow stages)
    if (o.lens && L.lens) {
      const b = L.lens;
      D.solutionWindow(g, b, o.lens(vNow / veq, b.n), t, { key: o.lensKey, size: b.size || (W < 600 ? 12 : 13), water: b.water || 12, drop: o.drop, look: o.look });
      if (b.nozzle) {   // the burette tip the titrant falls from; a drop falls while the titrant is going in
        const cx = b.x + b.w / 2, y0n = b.y - 42, y1n = b.y - 6, glass = P.dark ? 'rgba(200,220,255,0.55)' : 'rgba(29,36,51,0.55)';
        g.fillStyle = P.dark ? 'rgba(143,193,255,0.16)' : 'rgba(91,95,214,0.12)'; g.strokeStyle = glass; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(cx - 8, y0n); g.lineTo(cx + 8, y0n); g.lineTo(cx + 8, y1n - 12); g.lineTo(cx + 2.5, y1n); g.lineTo(cx - 2.5, y1n); g.lineTo(cx - 8, y1n - 12); g.closePath(); g.fill(); g.stroke();
        ft(g, o.titrant, cx + 16, y0n + 14, P.dim, 13, 700, 'left');
        if (st.target > st.v + 1e-6) {
          const k = (t * 1.3) % 1, dy = y1n + 3 + k * (b.y + 14 - y1n), dc = roleText(o.titrant === 'HCl' ? 'acid' : 'base', P);
          g.save(); g.globalAlpha = 1 - k * 0.6; g.fillStyle = dc; circ(g, cx, dy, 3.6); g.restore();
        }
      }
    }
    // the reaction, each term sized by how much of it is in the flask
    if (o.eq && L.eqY) {
      const terms = o.eq(vNow / veq), sz = tm => tm[1] == null ? 19 : 14 + 20 * clamp(tm[1], 0, 1);
      const parts = terms.map(tm => typeof tm === 'string' ? { s: tm, size: 20, col: P.dim, op: true } : { s: tm[0], size: sz(tm), col: roleText(tm[2], P) });
      const gapE = 12, wTot = parts.reduce((a, p) => a + fw(g, p.s, p.size, 700), 0) + gapE * (parts.length - 1);
      let x = (L.eqX || W / 2) - wTot / 2;
      parts.forEach(p => { ft(g, p.s, x, L.eqY, p.col, p.size, 700, 'left'); x += fw(g, p.s, p.size, 700) + gapE; });
    }
  }

  // ---------- a small curve for a card (SVG) ----------
  // curves: [[pts, label]]; the axes in ink (currentColor), the curve in the accent colour
  function miniCurve(curves, vMax) {
    const w = 120, h = 84, x0 = 8, x1 = 116, y0 = 6, y1 = 78;
    const X = v => x0 + v / vMax * (x1 - x0), Y = p => y1 - clamp(p, 0, 14) / 14 * (y1 - y0);
    const path = pts => pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1).map(([v, p], i) => (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(p).toFixed(1)).join(' ');
    return '<svg class="ab-mini-curve" viewBox="0 0 ' + w + ' ' + h + '" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M' + x0 + ' ' + y0 + ' V' + y1 + ' H' + x1 + '" stroke="currentColor" stroke-width="1.6"/>' +
      '<path d="M' + x0 + ' ' + Y(7) + ' H' + x1 + '" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3" opacity="0.5"/>' +
      curves.map(([pts, label], i) => '<path d="' + path(pts) + '" stroke="var(--accent)" stroke-width="' + (i ? 2.2 : 2.6) + '"' + (i ? ' stroke-dasharray="5 3"' : '') + '/>' +
        (label ? (() => { const at = pts.find(p => p[0] >= vMax * 0.3) || pts[0]; return '<text x="' + X(at[0]).toFixed(1) + '" y="' + (Y(at[1]) + (i ? -5 : 13)).toFixed(1) + '" font-size="11" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none">' + label + '</text>'; })() : '')).join('') +
      '</svg>';
  }

  Object.assign(D, { tcurve, tcurveLayout: layout, miniCurve, roleText });
})(window);
