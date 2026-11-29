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
    HCOO: { label: 'HCOO⁻', role: 'anion', charge: '−', heavy: 'O', hs: [], under: true }
  });

  const lineCol = P => P.dark ? '#8fc1ff' : '#3446c8';
  const ghostCol = P => P.dark ? '#4d5878' : '#bfc6d2';
  const gridCol = P => P.dark ? '#1b2540' : '#eef1f6';
  const roleText = (role, P) => role === 'acid' ? (P.dark ? shade(C.acid, 0.35) : C.acid)
    : role === 'base' ? (P.dark ? shade(C.base, 0.4) : C.base)
    : role === 'anion' ? (P.dark ? C.anion : '#946600')
    : role === 'cation' ? (P.dark ? C.cation : '#bf2f57')
    : role === 'water' ? P.dim : P.ink;
  const phText = (ph, P) => ph < 6.995 ? roleText('acid', P) : ph > 7.005 ? roleText('base', P) : P.ink;

  // ---------- layout (shared with the controller, which maps a click or drag to a volume) ----------
  // lens: false gives the plot the whole width (the readout then sits inside the plot, top right)
  function layout(W, lens) {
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
      D.text(g, 'buffer region', (bx0 + bx1) / 2, y0 + 18, lineCol(P), 15, 700);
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
      ft(g, o.ghost.label, X(0) + 10, Y(p0) + 18, P.dim, 13, 700, 'left');
    }

    // the curve so far
    const vNow = clamp(st.v, 0, o.vMax);
    g.save(); g.strokeStyle = lineCol(P); g.lineWidth = 3.6; g.lineJoin = 'round'; g.lineCap = 'round';
    if (P.dark) { g.shadowColor = lineCol(P); g.shadowBlur = 8; }
    g.beginPath(); let first = true;
    for (const [v, p] of o.pts) { if (v > vNow) break; if (first) { g.moveTo(X(v), Y(p)); first = false; } else g.lineTo(X(v), Y(p)); }
    if (!first) g.lineTo(X(vNow), Y(st.ph)); g.stroke(); g.restore();

    const dot = (x, y, col, r) => { g.fillStyle = col; circ(g, x, y, r || 6); ring(g, x, y, r || 6, P.stage, 2); };
    // the equivalence point
    if (sh.eq) {
      const pe = o.T.phAt(veq), ex = X(veq), ey = Y(pe);
      g.strokeStyle = P.ink; g.lineWidth = 1.4; g.setLineDash([5, 4]);
      g.beginPath(); g.moveTo(ex, y1); g.lineTo(ex, y0 + 26); g.stroke(); g.setLineDash([]);
      D.text(g, 'equivalence point', ex, y0 + 14, P.ink, 14, 700);
      dot(ex, ey, P.ink, 6.5);
      const right = ex < x1 - 120;
      D.text(g, 'pH ' + pe.toFixed(2), ex + (right ? 12 : -12), ey + 5, phText(pe, P), 16, 700, right ? 'left' : 'right');
      D.text(g, veq.toFixed(2) + ' mL', ex + 6, y1 - 8, P.dim, 12, 700, 'left');
    }
    // the half-volume point: pH½ = pKa (or pOH½ = pKb for a base)
    if (sh.half) {
      const vh = veq / 2, ph = o.T.phAt(vh), hx = X(vh), hy = Y(ph);
      g.strokeStyle = lineCol(P); g.lineWidth = 1.6; g.setLineDash([5, 4]);
      g.beginPath(); g.moveTo(hx, y1); g.lineTo(hx, hy); g.lineTo(x0, hy); g.stroke(); g.setLineDash([]);
      dot(hx, hy, lineCol(P), 6.5);
      const lab = o.T.spec.analyte === 'acid' ? 'pH½ = pKa' : 'pH½';
      ft(g, lab + ' = ' + ph.toFixed(2), x0 + 8, hy + (o.T.spec.analyte === 'acid' ? -9 : 20), lineCol(P), 15, 700, 'left');
      ft(g, 'V½', hx + 6, y1 - 8, lineCol(P), 13, 700, 'left');
    }
    // lettered points, for reading the curve
    (sh.letters || []).forEach(([k, v]) => {
      const p = o.T.phAt(v), x = X(v), y = Y(p);
      dot(x, y, P.ink, 5.5);
      g.fillStyle = P.dark ? '#1b2540' : '#ffffff'; rrect(g, x - 12, y - 36, 24, 22, 6); g.fill();
      g.strokeStyle = P.ink; g.lineWidth = 1.5; rrect(g, x - 12, y - 36, 24, 22, 6); g.stroke();
      D.text(g, k, x, y - 20, P.ink, 15, 700);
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
    if (o.regions) {
      const r = vNow / veq, fs = W < 600 ? 12 : 13, pad = 10, gap = 8;
      g.font = '700 ' + fs + 'px ' + D.FONT;
      const ws = o.regions.map(rg => g.measureText(rg.name).width + pad * 2), total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
      let x = Math.max(8, (x0 + x1) / 2 - total / 2);
      o.regions.forEach((rg, i) => {
        const on = sh.cursor !== false && r >= rg.from && r < rg.to, y = L.regionsY;
        rrect(g, x, y - 13, ws[i], 24, 12);
        if (on) { g.fillStyle = lineCol(P); g.fill(); } else { g.strokeStyle = P.dark ? '#33406a' : '#cfd5e0'; g.lineWidth = 1.4; g.stroke(); }
        D.text(g, rg.name, x + ws[i] / 2, y + 4, on ? (P.dark ? '#0b1020' : '#ffffff') : P.dim, fs, 700);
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

    // the flask, as particles (scaled)
    if (o.lens && L.lens) {
      const b = L.lens;
      D.solutionWindow(g, b, o.lens(vNow / veq), t, { key: o.lensKey, size: W < 600 ? 12 : 13, water: 12 });
      D.text(g, 'in the flask · scaled', b.x + b.w - 8, b.y + b.h + 16, P.dim, 11, 600, 'right');
    }
    // the reaction, each term sized by how much of it is in the flask
    if (o.eq && L.eqY) {
      const terms = o.eq(vNow / veq), sz = tm => tm[1] == null ? 19 : 14 + 20 * clamp(tm[1], 0, 1);
      const parts = terms.map(tm => typeof tm === 'string' ? { s: tm, size: 20, col: P.dim, op: true } : { s: tm[0], size: sz(tm), col: roleText(tm[2], P) });
      const gapE = 12, wTot = parts.reduce((a, p) => a + fw(g, p.s, p.size, 700), 0) + gapE * (parts.length - 1);
      let x = W / 2 - wTot / 2;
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
