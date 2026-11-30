/* AbDraw, Guide 4 scenes (indicators-buffers.html). Loads after ab-draw.js, ab-draw-2.js and ab-draw-3.js and adds to
   window.AbDraw. Plan: docs/designpowers/plans/2026-11-29-guide-4-plan.md.
   - Indicators: the real colours of each form (booklet p. 7), mixed the way dyes mix (light through one, then the
     other), so yellow and blue make green and three indicators make a universal indicator's colour.
   - Every number shown is exact (AbChem); particle counts are scaled for the picture.
   - No particle wants, takes or gives anything in a label (repo AGENTS.md): physical verbs only. */
(function (global) {
  'use strict';
  const D = global.AbDraw;
  const { C, ATOM, pal, clamp, ease, rrect, shade, mix, hexA, circ, ring, ball, haze } = D;
  const ft = D.ftext, fw = D.fwidth, CH = global.AbChem;
  const roleText = D.roleText;

  // ---------- indicator colours ----------
  // [light mode, dark mode]. The indicator's blue is a sky blue, kept clear of the OH⁻ violet-blue.
  const ICOL = {
    yellow: ['#f2c418', '#ffd84a'], blue: ['#1f86d6', '#5bb2ff'], red: ['#d33a2c', '#ff6a5a'],
    pink: ['#e2479c', '#ff74bd'], amber: ['#e0952a', '#ffb55a'], colourless: ['#ffffff', '#dfe6f4']
  };
  const icol = (name, P) => (ICOL[name] || ICOL.colourless)[(P || pal()).dark ? 1 : 0];
  const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const hex = c => '#' + c.map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
  // light through a dye: each channel's share is multiplied (in log space, so half of each form gives the mixed colour)
  const dye = (cols, ws) => hex([0, 1, 2].map(i => cols.reduce((p, c, k) => p * Math.pow(Math.max(0.03, rgb(c)[i]), ws ? ws[k] : 1), 1)));
  // the colour of one indicator at a pH: its two forms, by the share of In⁻ (light-mode colours, which are the dyes)
  function indHex(ind, ph) {
    const f = CH.indFrac(ind, ph);
    return dye([ICOL[ind.acid][0], ICOL[ind.base][0]], [1 - f, f]);
  }
  // several indicators in one solution (a universal indicator)
  const mixHex = (inds, ph) => dye(inds.map(ind => indHex(ind, ph)), inds.map(() => 0.75));
  // a solution's colour on the stage: the dye over the water; in dark mode, lifted so it glows on the night stage
  function liquid(col, P) {
    if (!P.dark) return col;
    const c = rgb(col), m = Math.max(...c), k = m > 0.05 ? 0.9 / m : 1;
    return col.toLowerCase() === '#ffffff' ? '#1a2c4a' : hex(c.map(v => v * k * 0.85));
  }

  // indicator particles: each form in its own real colour (Guide 4's species colour, ab-draw.js roleColour)
  Object.assign(D.SPECIES, {
    HIn: { label: 'HIn', role: 'mol', charge: '', heavy: 'O', hs: [0], col: [ICOL.yellow[0], ICOL.yellow[1]] },
    In: { label: 'In⁻', role: 'anion', charge: '−', heavy: 'O', hs: [], col: [ICOL.blue[0], ICOL.blue[1]] },
    K: { label: 'K⁺', role: 'cation', charge: '+', heavy: 'K', hs: [] },
    Li: { label: 'Li⁺', role: 'cation', charge: '+', heavy: 'Li', hs: [] },
    Br: { label: 'Br⁻', role: 'anion', charge: '−', heavy: 'Br', hs: [] },
    ClO4: { label: 'ClO₄⁻', role: 'anion', charge: '−', heavy: 'Cl', hs: [], under: true },
    CO3: { label: 'CO₃²⁻', role: 'anion', charge: '2−', heavy: 'C', hs: [], under: true },
    HCO3: { label: 'HCO₃⁻', role: 'anion', charge: '−', heavy: 'C', hs: [0], under: true },
    SO4b: { label: 'SO₄²⁻', role: 'anion', charge: '2−', heavy: 'S', hs: [], under: true },
    Cr: { label: 'Cr(H₂O)₆³⁺', role: 'cation', charge: '3+', heavy: 'Cr', hs: [], under: true },
    CrOH: { label: 'Cr(H₂O)₅(OH)²⁺', role: 'cation', charge: '2+', heavy: 'Cr', hs: [], under: true },
    Al: { label: 'Al(H₂O)₆³⁺', role: 'cation', charge: '3+', heavy: 'Al', hs: [], under: true },
    H2PO4: { label: 'H₂PO₄⁻', role: 'anion', charge: '−', heavy: 'P', hs: [0, 180], under: true },
    HPO4: { label: 'HPO₄²⁻', role: 'anion', charge: '2−', heavy: 'P', hs: [0], under: true },
    CO2: { label: 'CO₂', role: 'mol', charge: '', heavy: 'C', hs: [] },
    Ca: { label: 'Ca²⁺', role: 'cation', charge: '2+', heavy: 'Ca', hs: [] }
  });

  // ---------- small pieces ----------
  // an equation whose terms are sized by how much of each there is: parts [{ s, size, col }] or a string (an operator)
  function sizedEq(g, parts, cx, y, P) {
    const ps = parts.map(p => typeof p === 'string' ? { s: p, size: 22, col: P.dim } : p), gap = 12;
    const wT = ps.reduce((a, p) => a + fw(g, p.s, p.size, 700), 0) + gap * (ps.length - 1);
    let x = cx - wT / 2;
    ps.forEach(p => {
      if (p.box) {   // a coloured chip behind the term: the colour of that form of the indicator
        const w = fw(g, p.s, p.size, 700);
        g.fillStyle = p.box; g.globalAlpha = P.dark ? 0.35 : 0.28; rrect(g, x - 6, y - p.size * 0.95, w + 12, p.size * 1.3, 8); g.fill(); g.globalAlpha = 1;
      }
      ft(g, p.s, x, y, p.col, p.size, 700, 'left'); x += fw(g, p.s, p.size, 700) + gap;
    });
    return wT;
  }
  // a glass beaker of solution: col is the liquid's colour
  function beaker(g, x, y, w, h, col, P, level) {
    const lv = level == null ? 0.72 : level, top = y + h * (1 - lv);
    g.save();
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h - 10); g.quadraticCurveTo(x, y + h, x + 10, y + h); g.lineTo(x + w - 10, y + h); g.quadraticCurveTo(x + w, y + h, x + w, y + h - 10); g.lineTo(x + w, y); g.closePath();
    g.save(); g.clip();
    g.fillStyle = liquid(col, P); g.fillRect(x, top, w, h);
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x + 8, top + 6, 8, h - (top - y) - 16);   // a shine down the glass
    g.restore();
    g.strokeStyle = P.dark ? 'rgba(200,220,255,0.75)' : P.ink; g.lineWidth = 2.4; g.stroke();
    g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 4, y); g.stroke();   // the lip
    g.strokeStyle = P.dark ? 'rgba(255,255,255,0.25)' : 'rgba(29,36,51,0.25)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(x, top); g.lineTo(x + w, top); g.stroke();
    g.restore();
  }
  const phCol = (ph, P) => ph < 6.995 ? roleText('acid', P) : ph > 7.005 ? roleText('base', P) : P.ink;

  // ---------- 4.1 What is an indicator? HIn ⇌ H₃O⁺ + In⁻ ----------
  // st: { ph (eased), dir (−1 acid just added, +1 base, 0) }, ind: the indicator (bromthymol blue)
  // The equation's terms are sized by how much of each form there is; the arrow under ⇌ shows the shift.
  function indScene(g, W, H, ind, st, t, o) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const f = CH.indFrac(ind, st.ph), nar = W < 600;
    const ca = icol(ind.acid, P), cb = icol(ind.base, P);
    const tc = c => P.dark ? c : shade(c, -0.3);
    const h3 = clamp((7 - st.ph) / 5, 0, 1);
    const parts = [{ s: 'HIn', size: 16 + 22 * (1 - f), col: tc(ca), box: ca }, '+', { s: 'H₂O', size: 18, col: P.dim }, '⇌',
      { s: 'H₃O⁺', size: 14 + 20 * h3, col: roleText('acid', P) }, '+', { s: 'In⁻', size: 16 + 22 * f, col: tc(cb), box: cb }];
    const eqY = nar ? 44 : 52;
    sizedEq(g, parts, W / 2, eqY, P);
    // under ⇌: which way it is shifting
    if (st.dir) {
      const ax = W / 2 + (nar ? 0 : 6), ay = eqY + 22, len = 46, k = 0.5 + 0.5 * Math.sin(t * 5);
      g.strokeStyle = st.dir > 0 ? tc(cb) : tc(ca); g.fillStyle = g.strokeStyle; g.lineWidth = 3;
      const x0 = ax - len / 2 * st.dir, x1 = ax + len / 2 * st.dir;
      g.globalAlpha = 0.6 + 0.4 * k; g.beginPath(); g.moveTo(x0, ay); g.lineTo(x1, ay); g.stroke();
      g.beginPath(); g.moveTo(x1, ay); g.lineTo(x1 - 10 * st.dir, ay - 6); g.lineTo(x1 - 10 * st.dir, ay + 6); g.closePath(); g.fill(); g.globalAlpha = 1;
      ft(g, st.dir > 0 ? 'shifts right' : 'shifts left', ax, ay + 22, P.dim, 13, 700, 'center');
    }
    // the particles: 12 indicator formula units (scaled), plus H₃O⁺ or OH⁻ by the pH
    const N = 12, nIn = Math.round(N * f), list = [];
    for (let i = 0; i < N; i++) list.push(i < nIn ? 'In' : 'HIn');
    const nH = st.ph < 6.5 ? Math.max(1, Math.round(4 * clamp((6.5 - st.ph) / 3.5, 0, 1))) : 0, nOH = st.ph > 7.5 ? Math.max(1, Math.round(4 * clamp((st.ph - 7.5) / 3.5, 0, 1))) : 0;
    for (let i = 0; i < 4; i++) list.push(i < nH ? 'H3O' : null);
    for (let i = 0; i < 4; i++) list.push(i < nOH ? 'OH' : null);
    const wy = eqY + 52, wh = H - wy - 16;
    const win = { x: nar ? 12 : 16, y: wy, w: W - (nar ? 24 : 32), h: wh };
    const drop = st.dir < 0 ? { ion: 'H3O', spect: [], from: 'In', to: 'HIn' } : st.dir > 0 ? { ion: 'OH', spect: [], from: 'HIn', to: 'In' } : null;
    // the solution itself takes the indicator's colour, faintly, behind the particles
    D.solutionWindow(g, win, list, t, { key: o.key, size: nar ? 12 : 15, water: 18, drop, tint: liquid(indHex(ind, st.ph), P) });
    // the pH, on the row under the equation
    D.text(g, 'pH ' + st.ph.toFixed(1), win.x + win.w, eqY + 40, phCol(st.ph, P), nar ? 20 : 24, 700, 'right');
    ft(g, ind.name, win.x, eqY + 36, P.dim, 13, 700, 'left');
  }

  // ---------- an indicator's range on the pH scale ----------
  // box: { x, y, w, h }; marks the range and its middle (pH = pKa); ph: the solution's pH (a marker)
  function rangeBar(g, box, ind, ph, P, o) {
    o = o || {};
    const { x, y, w, h } = box, X = p => x + p / 14 * w;
    for (let i = 0; i < w; i += 2) { g.fillStyle = indHex(ind, i / w * 14); g.fillRect(x + i, y, 2.5, h); }
    g.strokeStyle = P.dark ? 'rgba(232,236,246,0.6)' : P.ink; g.lineWidth = 1.5; rrect(g, x, y, w, h, 6); g.stroke();
    for (let p = 0; p <= 14; p += 2) D.text(g, String(p), X(p), y + h + 16, P.dim, 12, 600);
    if (o.label !== false) ft(g, ind.name, x, y - 8, P.ink, 14, 700, 'left');
    if (o.range !== false) {
      [ind.lo, ind.hi].forEach(p => { g.strokeStyle = P.ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(p), y - 4); g.lineTo(X(p), y + h + 4); g.stroke(); });
      ft(g, ind.lo.toFixed(1) + ' to ' + ind.hi.toFixed(1), X(ind.hi) + 6, y - 8, P.dim, 13, 700, 'left');
    }
    if (o.mid) {
      const mx = X(ind.pKa);
      g.fillStyle = P.ink; g.beginPath(); g.moveTo(mx, y + h + 2); g.lineTo(mx - 7, y + h + 13); g.lineTo(mx + 7, y + h + 13); g.closePath(); g.fill();
      ft(g, 'pKa = ' + ind.pKa.toFixed(1), mx, y + h + 34, P.ink, 15, 700, 'center');
    }
    if (ph != null) {
      const px = X(clamp(ph, 0, 14));
      g.strokeStyle = P.dark ? '#ffffff' : '#1d2433'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, y - 6); g.lineTo(px, y + h + 6); g.stroke();
      g.strokeStyle = P.dark ? '#0b1020' : '#ffffff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px, y - 5); g.lineTo(px, y + h + 5); g.stroke();
    }
  }

  // ---------- 4.1 The middle of the range: the range, the middle, and the beaker at the middle ----------
  function endScene(g, W, H, ind, st, t, o) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const nar = W < 600, bx = nar ? 20 : 40, bw = W - 2 * bx;
    rangeBar(g, { x: bx, y: 40, w: bw, h: 34 }, ind, st.ph, P, { mid: st.mid });
    const f = CH.indFrac(ind, st.ph), by = 140, bh = H - by - 20, cw = nar ? 120 : 170, cx = W / 2 - cw / 2;
    beaker(g, cx, by, cw, bh - 34, indHex(ind, st.ph), P, 0.8);
    D.text(g, 'pH ' + st.ph.toFixed(1), cx + cw / 2, H - 14, phCol(st.ph, P), nar ? 20 : 24, 700);
    // the two forms, counted as bars beside the beaker: [HIn] and [In⁻]
    const barW = nar ? 34 : 46, bmax = bh - 70, b1 = cx - (nar ? 64 : 110), b2 = cx + cw + (nar ? 30 : 64);
    [[b1, 1 - f, 'HIn', ind.acid], [b2, f, 'In⁻', ind.base]].forEach(([x0, v, lab, c]) => {
      const hh = bmax * v, col = icol(c, P);
      g.fillStyle = P.track; rrect(g, x0, by + 10, barW, bmax, 6); g.fill();
      g.fillStyle = col; rrect(g, x0, by + 10 + bmax - hh, barW, hh, 6); g.fill();
      g.strokeStyle = P.dark ? 'rgba(232,236,246,0.5)' : P.ink; g.lineWidth = 1.4; rrect(g, x0, by + 10, barW, bmax, 6); g.stroke();
      ft(g, '[' + lab + ']', x0 + barW / 2, by + bmax + 34, P.ink, 15, 700, 'center');
    });
  }

  // ---------- 4.1 A real indicator: phenolphthalein, simplified ----------
  // f: 0 the acid form (colourless; the central carbon tetrahedral, so the three rings point different ways),
  // 1 one H⁺ gone (still colourless), 2 the second H⁺ gone: the ring opens, the central carbon goes flat, and the two
  // rings line up with it, so the molecule takes in green light and looks pink.
  // Skeletal drawing: rings as hexagons. Each ring is laid out along the bond to the central carbon: vertex 0 bonds to the
  // centre and vertex 3 (para) carries the O. A ring turned out of the page is squashed across that axis (sx < 1).
  function ringPts(cx, cy, r, ang, sx) {
    const ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux, pts = [];
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, u = Math.cos(a) * r, v = Math.sin(a) * r * sx; pts.push([cx + u * ux + v * vx, cy + u * uy + v * vy]); }
    return pts;
  }
  function phenol(g, W, H, f, t) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const nar = W < 600, s = nar ? 0.8 : 1.05, cx = nar ? W * 0.5 : W * 0.40, cy = H * 0.44;
    const k1 = ease(clamp(f, 0, 1)), k2 = ease(clamp(f - 1, 0, 1)), open = k2 > 0.5;
    const ink = P.dark ? '#dfe6f4' : '#1d2433', pink = icol('pink', P), r = 26 * s, b = 28 * s;
    const C0 = [cx, cy];
    // the glow of the flat, lined-up part (what makes it pink)
    if (k2 > 0) {
      g.save(); g.globalAlpha = k2 * (P.dark ? 0.5 : 0.35);
      const gr = g.createRadialGradient(cx, cy - 40 * s, 10, cx, cy - 40 * s, 160 * s); gr.addColorStop(0, pink); gr.addColorStop(1, hexA(pink, 0));
      g.fillStyle = gr; g.fillRect(cx - 200 * s, cy - 170 * s, 400 * s, 260 * s); g.restore();
    }
    g.lineCap = 'round'; g.lineJoin = 'round';
    const line = (a, c, w) => { g.strokeStyle = ink; g.lineWidth = w || 2.6; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); };
    const dbl = (a, c, off, w, inner) => { const dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy), nx = -dy / d * off, ny = dx / d * off, k = inner ? 0.16 : 0;
      line(a, c, w); line([a[0] + nx + dx * k, a[1] + ny + dy * k], [c[0] + nx - dx * k, c[1] + ny - dy * k], w); };
    const at = (p, ang, d) => [p[0] + Math.cos(ang) * d, p[1] + Math.sin(ang) * d];
    // a ring: its centre is b + r out from the centre along ang; quinoid: two C=C across the ring (the flat pink form)
    function ring(ang, sx, quinoid, alpha) {
      const c = at(C0, ang, b + r), pts = ringPts(c[0], c[1], r, ang + Math.PI, sx);
      g.globalAlpha = alpha;
      for (let i = 0; i < 6; i++) {
        if (quinoid && (i === 1 || i === 4)) dbl(pts[i], pts[(i + 1) % 6], 4.5 * s * Math.sign(i === 1 ? 1 : 1), 2.4, true);
        else line(pts[i], pts[(i + 1) % 6], 2.6);
      }
      if (!quinoid) { g.strokeStyle = ink; g.lineWidth = 1.8; g.beginPath(); g.ellipse(c[0], c[1], r * 0.58, r * 0.58 * sx, ang, 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = 1;
      return { c, pts };
    }
    // rings A (up left) and B (up right) are turned out of the page while the centre is tetrahedral, flat once it is not
    const sxAB = 0.45 + 0.55 * k2;
    const RA = ring(-Math.PI * 5 / 6, sxAB, open, 0.6 + 0.4 * k2);
    const RB = ring(-Math.PI / 6, sxAB, false, 0.6 + 0.4 * k2);
    // ring C (below, part of the five-membered ring with the centre) turns away once the ring opens
    const RC = ring(Math.PI / 2, 1 - 0.5 * k2, false, 1 - 0.35 * k2);
    if (open) dbl(C0, RA.pts[0], 4.5 * s, 2.4); else line(C0, RA.pts[0], 2.6);
    line(C0, RB.pts[0], 2.6); line(C0, RC.pts[0], 2.6);
    const atom = (p, sym, col) => { g.fillStyle = P.stage; circ(g, p[0], p[1], 10 * s); D.text(g, sym, p[0], p[1] + 6 * s, col || ATOM.O, 18 * s, 700); };
    const minus = p => ft(g, '−', p[0] + 12 * s, p[1] - 9 * s, roleText('anion', P), 18 * s, 700, 'center');
    // the para O on rings A and B: OH, then O⁻ (B, first H⁺ gone) and C=O (A, the quinoid ring, second H⁺ gone)
    const angA = -Math.PI * 5 / 6, angB = -Math.PI / 6, OA = at(RA.pts[3], angA, 24 * s), OB = at(RB.pts[3], angB, 24 * s);
    if (open) dbl(RA.pts[3], OA, 4.2 * s, 2.4); else line(RA.pts[3], OA, 2.6);
    line(RB.pts[3], OB, 2.6);
    atom(OA, 'O'); atom(OB, 'O');
    const hOut = (O, ang, k) => {
      const p = at(O, ang, 22 * s + 46 * s * k);
      if (k < 0.02) { D.text(g, 'H', p[0], p[1] + 6 * s, ink, 18 * s, 700); return; }
      g.fillStyle = C.acid; circ(g, p[0], p[1], 8 * s); ft(g, 'H⁺', p[0], p[1] + 22 * s, roleText('acid', P), 14 * s, 700, 'center');
    };
    hOut(OB, angB, k1); hOut(OA, angA, k2);
    if (k1 > 0.5) minus(OB);
    // the five-membered ring: the centre, ring C's top two carbons, C=O and the ring O. Once it opens: COO⁻
    const v1 = RC.pts[1], Cco = at(v1, open ? 0 : -Math.PI / 6, b), Oc = at(Cco, open ? Math.PI / 3 : Math.PI / 6, 24 * s);
    line(v1, Cco, 2.6); dbl(Cco, Oc, 4.2 * s, 2.2); atom(Oc, 'O');
    if (!open) { const Ol = [(C0[0] + Cco[0]) / 2 + 10 * s, (C0[1] + Cco[1]) / 2 - 6 * s]; line(Cco, Ol, 2.6); line(Ol, C0, 2.6); atom(Ol, 'O'); }
    else { const Om = at(Cco, -Math.PI / 6, 24 * s); line(Cco, Om, 2.6); atom(Om, 'O'); minus(Om); }
    g.fillStyle = ink; circ(g, C0[0], C0[1], 3.2 * s);
    // the name of the form, and a flask beside it
    const name = open ? 'pink form (In²⁻)' : k1 > 0.5 ? 'one H⁺ gone (still colourless)' : 'acid form (H₂In): colourless';
    ft(g, name, cx, H - 16, open ? (P.dark ? pink : shade(pink, -0.25)) : P.ink, nar ? 15 : 17, 700, 'center');
    if (!nar) {
      const fx = W - 150, fy = 80, fwid = 110, fh = H - 150;
      beaker(g, fx, fy, fwid, fh, dye(['#ffffff', ICOL.pink[0]], [1 - k2, k2]), P, 0.7);
      ft(g, open ? 'pink' : 'colourless', fx + fwid / 2, fy + fh + 26, P.dim, 14, 700, 'center');
    }
  }

  // ---------- 4.1 Universal indicator: three indicators and their mix ----------
  // inds: [ind, ...]; ph: the solution's pH. Each indicator's own strip, then the mix, with a test tube in its colour.
  function uniScene(g, W, H, inds, ph) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const nar = W < 600, x = nar ? 16 : 30, tubeW = nar ? 70 : 110, w = W - x * 2 - tubeW - (nar ? 16 : 30);
    let y = 30;
    inds.forEach(ind => {
      rangeBar(g, { x, y, w, h: 22 }, ind, ph, P, { range: !nar });
      const side = CH.indSide(ind, ph), sc = side === 'between' ? 'changing' : side;
      ft(g, sc, x + w, y - 8, P.dim, 13, 700, 'right');
      y += nar ? 64 : 70;
    });
    // the mix: every indicator together
    const X = p => x + p / 14 * w;
    for (let i = 0; i < w; i += 2) { g.fillStyle = liquid(mixHex(inds, i / w * 14), P); g.fillRect(x + i, y, 2.5, 34); }
    g.strokeStyle = P.dark ? 'rgba(232,236,246,0.6)' : P.ink; g.lineWidth = 1.6; rrect(g, x, y, w, 34, 7); g.stroke();
    ft(g, 'All three together', x, y - 8, P.ink, 15, 700, 'left');
    for (let p = 0; p <= 14; p += 2) D.text(g, String(p), X(p), y + 52, P.dim, 12, 600);
    const px = X(clamp(ph, 0, 14));
    g.strokeStyle = P.dark ? '#ffffff' : '#1d2433'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, y - 6); g.lineTo(px, y + 40); g.stroke();
    // the test tube
    const tx = W - tubeW - (nar ? 12 : 26), ty = 34, th = H - 90;
    g.save(); g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx, ty + th - tubeW / 2); g.arc(tx + tubeW / 2, ty + th - tubeW / 2, tubeW / 2, Math.PI, 0, true); g.lineTo(tx + tubeW, ty); g.closePath();
    g.save(); g.clip(); g.fillStyle = liquid(mixHex(inds, ph), P); g.fillRect(tx, ty + th * 0.2, tubeW, th); g.restore();
    g.strokeStyle = P.dark ? 'rgba(200,220,255,0.75)' : P.ink; g.lineWidth = 2.4; g.stroke(); g.restore();
    D.text(g, 'pH ' + ph.toFixed(1), tx + tubeW / 2, H - 20, phCol(ph, P), nar ? 20 : 24, 700);
  }

  // ---------- 4.1 Reading a pH range from several indicators ----------
  // tests: [{ ind, said ('acid' | 'base' colour name), text }]; n: how many are applied so far
  function rangeLine(g, W, H, tests, n) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const nar = W < 600, x0 = nar ? 18 : 40, x1 = W - (nar ? 18 : 40), X = p => x0 + p / 14 * (x1 - x0);
    let lo = 0, hi = 14, y = 34;
    tests.forEach((ts, i) => {
      const on = i < n, ind = ts.ind, isAcid = ts.said === ind.acid, a = isAcid ? 0 : ind.hi, b = isAcid ? ind.lo : 14;
      if (on) { lo = Math.max(lo, a); hi = Math.min(hi, b); }
      g.globalAlpha = on ? 1 : 0.28;
      ft(g, ind.name + ': ' + ts.said, x0, y, P.ink, nar ? 13 : 15, 700, 'left');
      g.fillStyle = icol(ts.said, P); g.globalAlpha *= 0.85; rrect(g, X(a), y + 10, X(b) - X(a), 16, 6); g.fill();
      g.globalAlpha = on ? 1 : 0.28; g.strokeStyle = P.dark ? 'rgba(232,236,246,0.5)' : P.ink; g.lineWidth = 1.2; rrect(g, X(a), y + 10, X(b) - X(a), 16, 6); g.stroke();
      ft(g, (isAcid ? 'below ' + ind.lo.toFixed(1) : 'above ' + ind.hi.toFixed(1)), isAcid ? X(b) + 8 : X(a) - 8, y + 23, P.dim, 13, 700, isAcid ? 'left' : 'right');
      g.globalAlpha = 1;
      y += nar ? 54 : 58;
    });
    // the number line and what is left
    const ly = y + 18;
    g.strokeStyle = P.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, ly); g.lineTo(x1, ly); g.stroke();
    for (let p = 0; p <= 14; p++) { g.beginPath(); g.moveTo(X(p), ly - 5); g.lineTo(X(p), ly + 5); g.stroke(); if (p % 2 === 0 || !nar) D.text(g, String(p), X(p), ly + 22, P.dim, 12, 600); }
    if (n > 0 && hi > lo) {
      g.fillStyle = P.dark ? '#8fc1ff' : '#3446c8'; rrect(g, X(lo), ly - 9, Math.max(4, X(hi) - X(lo)), 18, 6); g.fill();
      ft(g, 'pH ' + lo.toFixed(1) + ' to ' + hi.toFixed(1), (X(lo) + X(hi)) / 2, ly + 46, P.dark ? '#8fc1ff' : '#3446c8', nar ? 18 : 22, 700, 'center');
    }
  }

  // ---------- 4.2 A metal ion in water: Al(H₂O)₆³⁺ ----------
  // f: 0 the ion with its six waters · 1 the 3+ charge pulls electrons toward it (from each O, so from each O–H bond)
  // · 2 one H⁺ moves to a water outside: H₃O⁺, and the ion is Al(H₂O)₅(OH)²⁺
  function hydrated(g, W, H, f, t, o) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    o = o || {}; const sym = o.sym || 'Al', nar = W < 600, s = nar ? 0.95 : 1;
    const k1 = ease(clamp(f, 0, 1)), k2 = ease(clamp(f - 1, 0, 1));
    const cx = nar ? W * 0.42 : W * 0.38, cy = H * 0.5, R = 92 * s;
    const ink = P.dark ? '#dfe6f4' : '#1d2433';
    const pos = []; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; pos.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, a]); }
    const out = 2;   // the water at the lower right gives up an H⁺
    // the ion
    g.save(); if (P.dark) { g.shadowColor = C.cation; g.shadowBlur = 18; }
    ball(g, cx, cy, 30 * s, C.cation, true); g.restore();
    ft(g, sym + '³⁺', cx, cy + 8 * s, C.ink, 21 * s, 700, 'center');
    pos.forEach(([x, y, a], i) => {
      const lost = i === out ? k2 : 0;
      // the O–metal attraction (dashed) and, once shown, the pull: arrows from the O toward the metal
      g.strokeStyle = P.dark ? 'rgba(232,236,246,0.5)' : 'rgba(29,36,51,0.45)'; g.lineWidth = 1.6; g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(cx + Math.cos(a) * 32 * s, cy + Math.sin(a) * 32 * s); g.lineTo(x - Math.cos(a) * 18 * s, y - Math.sin(a) * 18 * s); g.stroke(); g.setLineDash([]);
      if (k1 > 0) {
        g.globalAlpha = k1; g.strokeStyle = roleText('cation', P); g.fillStyle = g.strokeStyle; g.lineWidth = 2.2;
        const mx = (cx + x) / 2, my = (cy + y) / 2, ux = -Math.cos(a), uy = -Math.sin(a), px = -uy * 12, py = ux * 12;
        g.beginPath(); g.moveTo(mx + px - ux * 10, my + py - uy * 10); g.lineTo(mx + px + ux * 10, my + py + uy * 10); g.stroke();
        g.beginPath(); g.moveTo(mx + px + ux * 14, my + py + uy * 14); g.lineTo(mx + px + ux * 6 - uy * 4, my + py + uy * 6 + ux * 4); g.lineTo(mx + px + ux * 6 + uy * 4, my + py + uy * 6 - ux * 4); g.closePath(); g.fill();
        g.globalAlpha = 1;
      }
      // the water: O facing the metal, two H pointing away
      const hs = [a - 0.9, a + 0.9];
      hs.forEach((ha, j) => {
        const leaving = i === out && j === 1, d = 30 * s * (1 + (leaving ? 0.25 * k1 : 0.08 * k1));
        let hx = x + Math.cos(ha) * d, hy = y + Math.sin(ha) * d;
        if (leaving && k2 > 0) { const tx = x + Math.cos(a) * 140 * s, ty = y + Math.sin(a) * 140 * s - 10; hx += (tx - hx) * k2; hy += (ty - hy) * k2; }
        if (!(leaving && k2 > 0.02)) {
          g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(hx, hy); g.stroke();
          D.haze(g, hx, hy, 10 * s, D.DPOS, 0.5 * k1);
          ball(g, hx, hy, 9 * s, '#f4f6f8', true); ring(g, hx, hy, 9 * s, P.dark ? 'rgba(0,0,0,0.3)' : 'rgba(29,36,51,0.5)', 1);
        } else {   // the H⁺ on its way to the water outside
          g.fillStyle = C.acid; circ(g, hx, hy, 6 * s);
        }
      });
      ball(g, x, y, 16 * s, lost > 0.5 ? C.base : ATOM.O, true);
      if (lost > 0.5) D.text(g, '−', x + Math.cos(a) * 24 * s, y + Math.sin(a) * 24 * s, roleText('base', P), 18 * s, 700, 'center', 'middle');
    });
    // the water outside, which becomes H₃O⁺
    const [ox, oy, oa] = pos[out], wx = ox + Math.cos(oa) * 170 * s, wy = oy + Math.sin(oa) * 170 * s - 10;
    if (k1 > 0) {
      g.globalAlpha = Math.min(1, k1 * 1.5);
      const col = k2 > 0.95 ? C.acid : ATOM.O;
      [[-0.7, 1], [0.7, 1]].forEach(([da]) => { const hx = wx + Math.cos(oa + Math.PI + da + 0.9) * 28 * s, hy = wy + Math.sin(oa + Math.PI + da + 0.9) * 28 * s;
        g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.moveTo(wx, wy); g.lineTo(hx, hy); g.stroke(); ball(g, hx, hy, 9 * s, '#f4f6f8', true); });
      if (k2 > 0.95) { const hx = wx - Math.cos(oa) * 28 * s, hy = wy - Math.sin(oa) * 28 * s; g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.moveTo(wx, wy); g.lineTo(hx, hy); g.stroke(); ball(g, hx, hy, 9 * s, '#f4f6f8', true); }
      ball(g, wx, wy, 16 * s, col, true);
      ft(g, k2 > 0.95 ? 'H₃O⁺' : 'H₂O', wx, wy + 40 * s, k2 > 0.95 ? roleText('acid', P) : P.dim, 16 * s, 700, 'center');
      g.globalAlpha = 1;
    }
    const lab = k2 > 0.95 ? sym + '(H₂O)₅(OH)²⁺' : sym + '(H₂O)₆³⁺';
    ft(g, lab, cx, H - 14, roleText('cation', P), nar ? 17 : 20, 700, 'center');
  }

  // ---------- 4.2 Low-solubility salts in acid: CaCO₃ and AgCl ----------
  // k: 0 each solid in water · 1 HCl added: the CaCO₃ dissolves (CO₂ bubbles), the AgCl stays
  function tubes(g, W, H, k, t) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const nar = W < 600, tw = nar ? 80 : 110, th = H - 110, gap = (W - 2 * tw) / 3;
    [['CaCO₃(s)', true], ['AgCl(s)', false]].forEach(([name, dissolves], i) => {
      const x = gap + i * (tw + gap), y = 50;
      const tube = () => { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + th - tw / 2); g.arc(x + tw / 2, y + th - tw / 2, tw / 2, Math.PI, 0, true); g.lineTo(x + tw, y); };
      g.save(); tube(); g.closePath();
      g.save(); g.clip();
      g.fillStyle = P.dark ? '#16294a' : '#e3f1fb'; g.fillRect(x, y + th * 0.25, tw, th);
      // the solid at the bottom
      const left = dissolves ? 1 - 0.85 * ease(k) : 1, sh = (tw * 0.42) * left;
      g.fillStyle = P.dark ? '#dfe6f4' : '#f4f6f8'; g.strokeStyle = P.dark ? '#8f9ab8' : '#8d99a8'; g.lineWidth = 1.2;
      for (let j = 0; j < 14 * left + 2; j++) { const gx = x + tw / 2 + Math.sin(j * 2.3) * tw * 0.3 * Math.min(1, left + 0.2), gy = y + th - 8 - Math.abs(Math.cos(j * 1.7)) * sh; g.beginPath(); g.arc(gx, gy, 5, 0, 7); g.fill(); g.stroke(); }
      // bubbles of CO₂ while it dissolves
      if (dissolves && k > 0.05) for (let j = 0; j < 9; j++) {
        const ph = (t * 0.45 + j / 9) % 1, bx = x + tw * (0.3 + 0.4 * ((j * 37) % 10) / 10), by = y + th - 20 - ph * (th * 0.72);
        g.globalAlpha = (1 - ph) * Math.min(1, k * 3) * (0.4 + 0.6 * left); ring(g, bx, by, 3 + 2 * ((j * 13) % 3), P.dark ? '#cfe3ff' : '#5b6474', 1.4); g.globalAlpha = 1;
      }
      g.restore();
      tube(); g.strokeStyle = P.dark ? 'rgba(200,220,255,0.75)' : P.ink; g.lineWidth = 2.4; g.stroke(); g.restore();
      ft(g, name, x + tw / 2, H - 28, P.ink, nar ? 15 : 18, 700, 'center');
      if (k > 0.05) { g.globalAlpha = Math.min(1, k * 2); ft(g, '+ HCl', x + tw / 2, 34, roleText('acid', P), 16, 700, 'center'); g.globalAlpha = 1;
        if (dissolves && k > 0.6) ft(g, 'CO₂(g)', x + tw + 8, y + 40, P.dim, 14, 700, 'left'); }
    });
  }

  // ---------- 4.2 A salt in a beaker with bromthymol blue ----------
  // st: { ph (eased), salt: { list: [species], look } or null }; the beaker takes the indicator's colour at that pH
  function saltScene(g, W, H, ind, st, t, o) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const nar = W < 600, wx = 12, ww = nar ? W * 0.56 : W * 0.55, wy = 16, wh = H - 32;
    const list = st.salt ? st.salt.list : [];
    D.solutionWindow(g, { x: wx, y: wy, w: ww, h: wh }, list, t, { key: o.key, size: nar ? 12 : 14, water: 16, look: st.salt && st.salt.look });
    const bx = wx + ww + (nar ? 16 : 36), bw = W - bx - (nar ? 12 : 30), bh = wh * 0.66;
    beaker(g, bx, wy + 22, bw, bh, indHex(ind, st.ph), P, 0.78);
    ft(g, ind.name, bx + bw / 2, wy + 12, P.dim, 13, 700, 'center');
    if (st.show) {
      D.text(g, 'pH ' + st.ph.toFixed(2), bx + bw / 2, wy + bh + 62, phCol(st.ph, P), nar ? 20 : 26, 700);
      const v = st.target < 6.5 ? 'acidic' : st.target > 7.5 ? 'basic' : 'neutral';
      ft(g, v, bx + bw / 2, wy + bh + 90, phCol(st.target, P), 16, 700, 'center');
    }
  }

  // ---------- 4.2 Ka against Kb, on a log scale ----------
  // spec: { ka, kb, kaLab, kbLab }; k: 0 nothing, 1 Ka shown, 2 Kb shown, 3 the bigger one marked
  function kaKb(g, W, H, spec, k) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const nar = W < 600, x0 = nar ? 110 : 150, x1 = W - (nar ? 24 : 40), lg = v => (Math.log10(v) + 14) / 14, X = v => x0 + lg(v) * (x1 - x0);
    // the axis
    const ay = H - 40;
    g.strokeStyle = P.ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, ay); g.lineTo(x1, ay); g.stroke();
    for (let e = -14; e <= 0; e += 2) { const x = x0 + (e + 14) / 14 * (x1 - x0); g.beginPath(); g.moveTo(x, ay - 4); g.lineTo(x, ay + 4); g.stroke(); ft(g, '10' + D.sup(e), x, ay + 22, P.dim, 12, 600, 'center'); }
    const rows = [[spec.kaLab || 'Ka', spec.ka, 'acid', 1], [spec.kbLab || 'Kb', spec.kb, 'base', 2]];
    rows.forEach(([lab, v, role, n], i) => {
      const y = 40 + i * (nar ? 62 : 74), on = clamp(k - n + 1, 0, 1);
      ft(g, lab, x0 - 14, y + 22, roleText(role, P), nar ? 16 : 19, 700, 'right');
      g.fillStyle = P.track; rrect(g, x0, y, x1 - x0, 32, 8); g.fill();
      if (on > 0) {
        g.fillStyle = role === 'acid' ? C.acid : C.base; g.globalAlpha = 0.85; rrect(g, x0, y, (X(v) - x0) * ease(on), 32, 8); g.fill(); g.globalAlpha = 1;
        if (on > 0.9) ft(g, D.sci2(v, 2), X(v) + 8, y + 22, P.ink, nar ? 14 : 16, 700, 'left');
      }
      if (k >= 3 && ((role === 'acid') === (spec.ka > spec.kb))) { g.strokeStyle = P.ink; g.lineWidth = 3; rrect(g, x0 - 4, y - 4, x1 - x0 + 8, 40, 10); g.stroke(); }
    });
  }

  // ---------- 4.3 Water beside a buffer: add a strong acid or base to each ----------
  // spec: { add: 'acid' | 'base', water: [pH before, after], buffer: [pH before, after], mol: [[HA, A⁻] before, after] }
  // st: { k (0 before, 1 after, eased) }. 20 CH₃COOH and 20 CH₃COO⁻ (scaled: 0.40 mol each); Na⁺ not drawn.
  function bufferPair(g, W, H, spec, st, t, o) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const nar = W < 600, gap = nar ? 10 : 24, ww = (W - 3 * gap) / 2, wy = 34, wh = nar ? 170 : 210, after = st.k >= 0.5;
    const acid = spec.add === 'acid', ion = acid ? 'H3O' : 'OH', sp = acid ? 'Cl' : 'Na';
    // water: the added ions stay (scaled: 4 of them)
    const wl = []; for (let i = 0; i < 4; i++) { wl.push(after ? ion : null); wl.push(after ? sp : null); }
    ft(g, '1.00 L water', gap + ww / 2, 22, P.ink, nar ? 14 : 16, 700, 'center');
    D.solutionWindow(g, { x: gap, y: wy, w: ww, h: wh }, wl, t, { key: o.key + '-w', size: nar ? 11 : 13, water: 14, look: { Cl: 'dull', Na: 'dull' } });
    // the buffer: one CH₃COO⁻ becomes CH₃COOH (acid added) or one CH₃COOH becomes CH₃COO⁻ (base added)
    const bl = []; for (let i = 0; i < 20; i++) bl.push('CH3COOH'); for (let i = 0; i < 20; i++) bl.push('CH3COO');
    if (after) { if (acid) bl[20] = 'CH3COOH'; else bl[0] = 'CH3COO'; }
    const bx = 2 * gap + ww;
    ft(g, '1.00 L buffer', bx + ww / 2, 22, P.ink, nar ? 14 : 16, 700, 'center');
    D.solutionWindow(g, { x: bx, y: wy, w: ww, h: wh }, bl, t, { key: o.key + '-b', size: nar ? 8 : 9, water: 10,
      drop: acid ? { ion: 'H3O', spect: [], from: 'CH3COO', to: 'CH3COOH' } : { ion: 'OH', spect: [], from: 'CH3COOH', to: 'CH3COO' } });
    // the pH under each
    const py = wy + wh + (nar ? 30 : 38), pw = after ? spec.water[1] : spec.water[0], pb = after ? spec.buffer[1] : spec.buffer[0];
    D.text(g, 'pH ' + pw.toFixed(2), gap + ww / 2, py, phCol(pw, P), nar ? 20 : 26, 700);
    D.text(g, 'pH ' + pb.toFixed(2), bx + ww / 2, py, phCol(pb, P), nar ? 20 : 26, 700);
    if (after) { ft(g, 'was ' + spec.water[0].toFixed(2), gap + ww / 2, py + 22, P.dim, 13, 700, 'center'); ft(g, 'was ' + spec.buffer[0].toFixed(2), bx + ww / 2, py + 22, P.dim, 13, 700, 'center'); }
    // the buffer's two amounts, as bars (Hebden's picture of the ratio)
    const m = after ? spec.mol[1] : spec.mol[0], by = py + 40, bh = H - by - 30, barW = (ww - 3 * 14) / 2, top = 0.5;
    [['CH₃COOH', m[0], P.molFill], ['CH₃COO⁻', m[1], C.anion]].forEach(([lab, v, col], i) => {
      const x = bx + 14 + i * (barW + 14), hh = bh * v / top;
      g.fillStyle = P.track; rrect(g, x, by, barW, bh, 6); g.fill();
      g.fillStyle = col; rrect(g, x, by + bh - hh, barW, hh, 6); g.fill();
      g.strokeStyle = P.dark ? 'rgba(232,236,246,0.5)' : P.ink; g.lineWidth = 1.2; rrect(g, x, by, barW, bh, 6); g.stroke();
      ft(g, v.toFixed(2) + ' mol', x + barW / 2, by + bh - hh - 6, P.ink, 13, 700, 'center');
      ft(g, lab, x + barW / 2, by + bh + 18, P.ink, 13, 700, 'center');
    });
    ft(g, 'Na⁺ not drawn', W - 10, H - 6, P.dim, 11, 600, 'right');
  }

  // ---------- 4.3 Buffer capacity: pH as HCl goes in ----------
  // pts: [[mol HCl, pH]], n: mol added so far (eased), n0: mol of each in the buffer
  function capacity(g, W, H, pts, n, n0) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const nar = W < 600, x0 = 56, x1 = W - (nar ? 130 : 200), y0 = 20, y1 = H - 56, nMax = pts[pts.length - 1][0];
    const X = v => x0 + v / nMax * (x1 - x0), Y = p => y1 - clamp(p, 0, 7) / 7 * (y1 - y0);
    g.strokeStyle = P.dark ? '#1b2540' : '#eef1f6'; g.lineWidth = 1;
    for (let p = 1; p <= 7; p++) { g.beginPath(); g.moveTo(x0, Y(p)); g.lineTo(x1, Y(p)); g.stroke(); }
    g.strokeStyle = P.ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y1); g.lineTo(x1, y1); g.stroke();
    for (let p = 0; p <= 7; p++) D.text(g, String(p), x0 - 8, Y(p) + 5, P.dim, 12, 600, 'right');
    for (let v = 0; v <= nMax + 1e-9; v += 0.1) D.text(g, v.toFixed(1), X(v), y1 + 18, P.dim, 12, 600);
    D.text(g, 'mol of HCl added', (x0 + x1) / 2, y1 + 40, P.ink, 14, 700);
    g.save(); g.translate(x0 - 36, (y0 + y1) / 2); g.rotate(-Math.PI / 2); D.text(g, 'pH', 0, 0, P.ink, 15, 700); g.restore();
    const lc = P.dark ? '#8fc1ff' : '#3446c8';
    g.strokeStyle = lc; g.lineWidth = 3.4; g.lineJoin = 'round'; g.beginPath(); let first = true;
    pts.forEach(([v, p]) => { if (v > n + 1e-9) return; if (first) { g.moveTo(X(v), Y(p)); first = false; } else g.lineTo(X(v), Y(p)); }); g.stroke();
    const cur = pts.reduce((b, q) => Math.abs(q[0] - n) < Math.abs(b[0] - n) ? q : b);
    g.fillStyle = lc; circ(g, X(cur[0]), Y(cur[1]), 7); ring(g, X(cur[0]), Y(cur[1]), 7, P.stage, 2);
    const nearEnd = X(cur[0]) > x1 - 90;
    D.text(g, 'pH ' + cur[1].toFixed(2), X(cur[0]) + (nearEnd ? -12 : 12), Y(cur[1]) - 12, lc, 16, 700, nearEnd ? 'right' : 'left');
    // what is left of each, as bars
    const bx = x1 + (nar ? 24 : 40), barW = nar ? 34 : 50, bh = y1 - y0 - 30, used = Math.min(n, n0);
    [['HA', n0 + used, P.molFill], ['A⁻', n0 - used, C.anion]].forEach(([lab, v, col], i) => {
      const x = bx + i * (barW + 12), hh = bh * v / (2 * n0);
      g.fillStyle = P.track; rrect(g, x, y0, barW, bh, 6); g.fill();
      g.fillStyle = col; rrect(g, x, y0 + bh - hh, barW, hh, 6); g.fill();
      g.strokeStyle = P.dark ? 'rgba(232,236,246,0.5)' : P.ink; g.lineWidth = 1.2; rrect(g, x, y0, barW, bh, 6); g.stroke();
      ft(g, lab === 'HA' ? 'CH₃COOH' : 'CH₃COO⁻', x + barW / 2, y0 + bh + 18, P.ink, nar ? 10 : 12, 700, 'center');
      ft(g, v.toFixed(2), x + barW / 2, y0 + bh + 34, P.dim, 12, 700, 'center');
    });
  }

  // ---------- 4.3 Buffers in the blood: three linked equilibria ----------
  // st: { k (eased 0..1 toward the mode), mode: 'normal' | 'hold' | 'hyper' }
  function blood(g, W, H, st, t) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const nar = W < 600, k = st.k, up = st.mode === 'hold' ? 1 : st.mode === 'hyper' ? -1 : 0, d = up * k;
    const cx = nar ? W * 0.5 : W * 0.40, sz = (base, dv) => clamp(base * (1 + 0.45 * dv), 11, 40);
    const sc = nar ? 0.72 : 1, row = (y, parts, shift) => {
      sizedEq(g, parts.map(p => typeof p === 'string' ? p : Object.assign({}, p, { size: p.size * sc })), cx, y, P);
      if (shift) {   // which way it shifts
        const ax = cx, ay = y + 20, len = 40, dir = Math.sign(shift);
        g.globalAlpha = Math.min(1, Math.abs(shift) * 1.4); g.strokeStyle = P.ink; g.fillStyle = P.ink; g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(ax - len / 2 * dir, ay); g.lineTo(ax + len / 2 * dir, ay); g.stroke();
        g.beginPath(); g.moveTo(ax + len / 2 * dir, ay); g.lineTo(ax + len / 2 * dir - 9 * dir, ay - 5); g.lineTo(ax + len / 2 * dir - 9 * dir, ay + 5); g.closePath(); g.fill(); g.globalAlpha = 1;
      }
    };
    const ink = P.ink, aq = { s: 'CO₂(aq)', size: sz(22, d), col: ink };
    // breathing out removes CO₂(g); holding our breath keeps it: CO₂(aq) builds up (hold) or drops (hyperventilating)
    row(nar ? 40 : 46, [{ s: 'CO₂(g)', size: sz(22, 0.4 * d), col: P.dim }, '⇌', aq], d);
    row(nar ? 112 : 128, [{ s: 'CO₂(aq)', size: sz(22, d), col: ink }, '+', { s: '2 H₂O', size: 18, col: P.dim }, '⇌', { s: 'H₃O⁺', size: sz(22, d), col: roleText('acid', P) }, '+', { s: 'HCO₃⁻', size: sz(22, 0.5 * d), col: roleText('anion', P) }], d);
    row(nar ? 184 : 210, [{ s: 'HHb', size: sz(20, 0.6 * d), col: ink }, '+', { s: 'O₂', size: sz(20, 0.4 * d), col: ink }, '+', { s: 'H₂O', size: 16, col: P.dim }, '⇌', { s: 'H₃O⁺', size: sz(20, d), col: roleText('acid', P) }, '+', { s: 'HbO₂⁻', size: sz(20, -d), col: roleText('anion', P) }], -d);
    if (!nar) { ft(g, 'breathing', 14, 18, P.dim, 13, 700, 'left'); ft(g, 'the blood buffer', 14, 88, P.dim, 13, 700, 'left'); ft(g, 'haemoglobin', 14, 172, P.dim, 13, 700, 'left'); }
    // the pH gauge: acidosis below 7.20, alkalosis above 7.50; normal blood 7.35
    const gx = nar ? 30 : W - 150, gy = nar ? 232 : 30, gw = nar ? W - 60 : 36, gh = nar ? 24 : H - 70;
    const lo = 6.9, hi = 7.8, frac = p => (p - lo) / (hi - lo);
    const ph = 7.35 - d * 0.27;   // illustrative: holding our breath moves it past 7.20, hyperventilating past 7.50 (no reading shown)
    const zones = [[lo, 7.20, roleText('acid', P), 'acidosis'], [7.20, 7.50, P.dark ? '#2f6b4a' : '#bfe6cf', 'normal'], [7.50, hi, roleText('base', P), 'alkalosis']];
    zones.forEach(([a, b, col, lab]) => {
      g.fillStyle = col; g.globalAlpha = lab === 'normal' ? 0.9 : 0.35;
      if (nar) g.fillRect(gx + frac(a) * gw, gy, (frac(b) - frac(a)) * gw, gh); else g.fillRect(gx, gy + gh - frac(b) * gh, gw, (frac(b) - frac(a)) * gh);
      g.globalAlpha = 1;
      if (nar) ft(g, lab, gx + (frac(a) + frac(b)) / 2 * gw, gy + gh + 16, P.ink, 12, 700, 'center');
      else ft(g, lab, gx + gw + 10, gy + gh - (frac(a) + frac(b)) / 2 * gh + 5, P.ink, 13, 700, 'left');
    });
    g.strokeStyle = P.ink; g.lineWidth = 1.4; g.strokeRect(gx, gy, gw, gh);
    [7.20, 7.50].forEach(p => { if (nar) ft(g, p.toFixed(2), gx + frac(p) * gw, gy - 6, P.dim, 11, 700, 'center'); else ft(g, p.toFixed(2), gx - 6, gy + gh - frac(p) * gh + 4, P.dim, 11, 700, 'right'); });
    if (nar) { const mx = gx + frac(ph) * gw; g.fillStyle = P.ink; g.beginPath(); g.moveTo(mx, gy - 2); g.lineTo(mx - 7, gy - 14); g.lineTo(mx + 7, gy - 14); g.closePath(); g.fill(); }
    else { const my = gy + gh - frac(ph) * gh; g.fillStyle = P.ink; g.beginPath(); g.moveTo(gx - 2, my); g.lineTo(gx - 16, my - 7); g.lineTo(gx - 16, my + 7); g.closePath(); g.fill();
      if (up === 0) ft(g, 'pH 7.35', gx + gw / 2, gy + gh + 22, P.ink, 15, 700, 'center'); }
  }

  // ---------- 4.4 Structures ----------
  const ACOL = Object.assign({}, ATOM, { Br: '#a8322d', I: '#7d3fb2', C: '#5d6878', P: '#ef8a2c' });
  const RAD = { H: 31, C: 76, N: 71, O: 66, F: 57, Cl: 102, Br: 120, I: 139, P: 107 };   // covalent radii in pm: sizes drawn to scale
  // an atom's drawn radius at scale 1 (space-filling spheres overlap); Lewis symbols and lone pairs take about 26
  const atomR = (s, model) => model === 'fill' ? 1.7 * RAD[s] / 66 * 26 : model === 'ball' ? 0.42 * RAD[s] / 66 * 26 : 26;
  // where a leaving H⁺ (atom hi) ends up, at scale 1: straight out from the atom it was bonded to, and a little up
  const leaveBy = (m, hi) => {
    const a = m.atoms[hi], bd = m.bonds.find(q => q[0] === hi || q[1] === hi), b = bd ? m.atoms[bd[0] === hi ? bd[1] : bd[0]] : a;
    const ux = a.x - b.x, uy = a.y - b.y, d = Math.hypot(ux, uy) || 1;
    return [ux / d * 56, uy / d * 56 - 14];
  };
  // what a molecule covers at scale 1: { x0, x1, y }, its left and right edges and how far it reaches up or down.
  // leaves: the H at index 0 will leave as H⁺, so where it ends up (and its label) counts too
  // s: the acid strength (its H pulses out by pulseAmp(s), and the cloud is drawn in ball and stick / space-filling)
  const extent = (m, model, leaves, s) => {
    const R = q => s != null && model !== 'lewis' ? cloudR(q) * 1.03 : atomR(q, model);
    const pts = m.atoms.map(a => [a.x, a.y, R(a.s)]);
    if (s != null) { const p0 = partnerOf(m, 0), b = m.atoms[p0];
      m.atoms.forEach((a, i) => { if (a.s !== 'H' || partnerOf(m, i) !== p0) return;
        const ux = a.x - b.x, uy = a.y - b.y, d = Math.hypot(ux, uy) || 1;
        pts.push([a.x + ux / d * pulseAmp(s), a.y + uy / d * pulseAmp(s), model === 'lewis' ? 16 : R('H') * 0.8]); }); }
    if (leaves) { const [dx, dy] = leaveBy(m, 0); pts.push([m.atoms[0].x + dx, m.atoms[0].y + dy + 12, 16]); }
    return pts.reduce((e, [x, y, r]) => ({ x0: Math.min(e.x0, x - r), x1: Math.max(e.x1, x + r), y: Math.max(e.y, Math.abs(y) + r) }), { x0: 0, x1: 0, y: 0 });
  };
  // a molecule: atoms [{ s: symbol, x, y, lp: [angles of lone pairs], q: charge text }], bonds [[i, j, order]]
  // model: 'lewis' | 'ball' | 'fill'. o: { pull: 0..1 (the H's δ+ haze), leave: 0..1 (the H at index o.h leaves as H⁺),
  //   spread: [atom indexes] the conjugate base's negative charge spreads over (a yellow haze) }
  function molecule(g, m, cx, cy, sc, model, P, o) {
    o = o || {};
    const at = m.atoms.map(a => ({ ...a, X: cx + a.x * sc, Y: cy + a.y * sc }));
    const hi = o.h != null ? o.h : -1, lv = ease(clamp(o.leave || 0, 0, 1));
    // o.acid { s, t, seed }: how strong an acid it is, animated (every model). The H on the acidic atom sits further
    // out along its bond for a stronger acid (its bonding pair circles mostly the other atom: orbitsOf), drifting gently.
    const ext = at.map(() => 0);
    if (o.acid && hi >= 0) {
      const p0 = partnerOf(m, hi), b = at[p0], s = o.acid.s;
      at.forEach((a, i) => {
        if (a.s !== 'H' || partnerOf(m, i) !== p0) return;
        const e = (0.72 + 0.28 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.3 * (o.acid.t || 0) + (o.acid.seed || 0) * 1.9 + i * 2.3))) * (i === hi ? 1 - lv : 1);
        const ux = a.X - b.X, uy = a.Y - b.Y, d = Math.hypot(ux, uy) || 1, amp = pulseAmp(s) * sc;
        a.X += ux / d * amp * e; a.Y += uy / d * amp * e; ext[i] = e;
      });
    }
    if (hi >= 0 && lv > 0) { const [dx, dy] = leaveBy(m, hi); at[hi].X += dx * sc * lv; at[hi].Y += dy * sc * lv; }
    const r = s => atomR(s, model) * sc;
    // the electron cloud and the orbiting electrons (ball and stick, space-filling).
    // o.flow { chains: [[from, to, pull, order]] }: bonds whose electrons are pulled toward "to"
    const chains = o.flow ? o.flow.chains : [];
    const fl = chains.map(c => ({ f: c[0], to: c[1], str: c[2], gather: 0.5, a: c[0] === hi || c[1] === hi ? 1 - lv : 1 }));
    const cloud = model !== 'lewis' && o.acid ? cloudOf(m, at, hi, lv, sc, o.acid, ext, fl) : null;
    if (cloud) D.eCloud(g, cloud, P);
    const els = model !== 'lewis' && o.acid ? electronsOf(m, at, hi, lv, sc, o.acid, chains, model) : null;
    if (els) drawElectrons(g, els, sc, P, false, model === 'fill');
    // charge spread over the conjugate base
    if (o.spread && lv > 0.5) o.spread.forEach(i => D.haze(g, at[i].X, at[i].Y, Math.max(18 * sc, r(at[i].s)), D.DNEG, 0.55 * (lv - 0.5) * 2 / Math.sqrt(o.spread.length)));
    const ink = P.dark ? '#dfe6f4' : '#1d2433';
    if (model === 'lewis') {
      m.bonds.forEach(([i, j, n]) => {
        if ((i === hi || j === hi) && lv > 0.02) return;
        const a = at[i], b = at[j], dx = b.X - a.X, dy = b.Y - a.Y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, px = -uy, py = ux, sh = 15 * sc;
        for (let k = 0; k < n; k++) { const off = (k - (n - 1) / 2) * 6 * sc; g.strokeStyle = ink; g.lineWidth = 2.4 * sc; g.beginPath(); g.moveTo(a.X + ux * sh + px * off, a.Y + uy * sh + py * off); g.lineTo(b.X - ux * sh + px * off, b.Y - uy * sh + py * off); g.stroke(); }
      });
      at.forEach((a, i) => {
        if (i === hi && lv > 0.02) { g.fillStyle = C.acid; circ(g, a.X, a.Y, 9 * sc); ft(g, 'H⁺', a.X, a.Y + 24 * sc, roleText('acid', P), 14 * sc, 700, 'center'); return; }
        if (a.s === 'H' && o.acid && partnerOf(m, i) === partnerOf(m, hi)) D.haze(g, a.X, a.Y, 13 * sc, D.DPOS, (redOf(o.acid.s, ext[i]) - redOf(0, 0)) * 1.5 * (i === hi ? 1 - lv : 1));   // none for a non-acid
        else if (a.s === 'H' && o.pull) D.haze(g, a.X, a.Y, 12 * sc, D.DPOS, 0.6 * o.pull);
        D.text(g, a.s, a.X, a.Y + 7 * sc, a.s === 'H' ? ink : (P.dark ? shade(ACOL[a.s], 0.25) : shade(ACOL[a.s], -0.15)), 21 * sc, 700);
        (a.lp || []).forEach(ang => { const rr = 17 * sc, t = ang * Math.PI / 180, ex = a.X + Math.cos(t) * rr, ey = a.Y + Math.sin(t) * rr, qx = -Math.sin(t) * 4 * sc, qy = Math.cos(t) * 4 * sc;
          g.fillStyle = ink; circ(g, ex + qx, ey + qy, 2.1 * sc); circ(g, ex - qx, ey - qy, 2.1 * sc); });
      });
    } else {
      if (model === 'ball') m.bonds.forEach(([i, j, n]) => { if ((i === hi || j === hi) && lv > 0.02) return; const a = at[i], b = at[j]; g.strokeStyle = P.dark ? '#8f9ab8' : '#8d99a8';
        g.lineWidth = (n > 1 ? 7 : 5) * sc * (o.acid && (i === hi || j === hi) ? 1 - 0.55 * o.acid.s : 1);   // a weaker bond to the H: a thinner stick
        g.beginPath(); g.moveTo(a.X, a.Y); g.lineTo(b.X, b.Y); g.stroke(); });
      at.map((a, i) => [a, i]).sort((p, q) => (q[0].s === 'H') - (p[0].s === 'H')).forEach(([a, i]) => {
        if (i === hi && lv > 0.02) { g.fillStyle = C.acid; circ(g, a.X, a.Y, 9 * sc); ft(g, 'H⁺', a.X, a.Y + 24 * sc, roleText('acid', P), 14 * sc, 700, 'center'); return; }
        if (a.s === 'H' && o.pull && !o.acid) D.haze(g, a.X, a.Y, r('H') * 1.1, D.DPOS, 0.6 * o.pull);
        ball(g, a.X, a.Y, r(a.s), ACOL[a.s], true);
        if (model === 'ball') D.text(g, a.s, a.X, a.Y + 5 * sc, a.s === 'H' || a.s === 'Cl' ? C.ink : '#ffffff', 13 * sc, 700);
      });
    }
    // space-filling: the spheres hide the cloud behind them, so a faint veil of it goes over them too
    if (cloud && model === 'fill') D.eCloud(g, Object.assign({}, cloud, { a: 0.42, ta: 0.55 }), P);
    if (els) drawElectrons(g, els, sc, P, true, model === 'fill');
    if (model === 'lewis') fl.forEach(c => { if (c.a > 0.01) D.haze(g, at[c.to].X, at[c.to].Y, 15 * sc, D.DNEG, 0.35 * c.str * c.a); });
    // charges once the H⁺ has gone
    if (lv > 0.6 && o.q) { const a = at[o.q[0]]; ft(g, o.q[1], a.X + 16 * sc, a.Y - 14 * sc, roleText('anion', P), 18 * sc, 700, 'center'); }
    return at;
  }
  // The acid strength animation (Guide 4), one number s (0..1) per molecule: how strong an acid it is, in its row.
  //   pulse: the acidic H stretches out along its bond and back. Further for a larger s (a weaker hold on the H),
  //     and slower, as a looser spring would: HF stays tight and quick, HI swings far out.
  //   cloud (ball and stick, space-filling; the spec D.eCloud draws): the H sits in thinner cloud for a larger s, and
  //     thinner still as it stretches out, so a strong acid's H is nearly bare at the end of each pulse.
  //   red on the H: the larger s, the redder (the closer it is to a free H⁺); yellow on the atom it would leave on.
  // When the H leaves as H⁺ (lv), its share of the cloud goes to 0: the bonding pair stays with the atom it was on.
  const partnerOf = (m, j) => { const bd = m.bonds.find(q => q[0] === j || q[1] === j); return bd ? (bd[0] === j ? bd[1] : bd[0]) : j; };
  const { amp: pulseAmp, hold: holdOf, red: redOf, yellow: yellowOf } = D.acidAnim;   // ab-draw.js
  // the cloud's size is the same in both models: just past the space-filling spheres
  const cloudR = s => atomR(s, 'fill') + 18;
  function cloudOf(m, at, hi, lv, sc, ac, ext, fl) {
    const s = ac.s, br = 1 + 0.03 * Math.sin((ac.t || 0) * 1.3 + (ac.seed || 0) * 2.1);
    const p0 = hi >= 0 ? partnerOf(m, hi) : -1, Rc = q => cloudR(q) * sc * br;
    const held = i => at[i].s === 'H' && partnerOf(m, i) === p0;
    const ks = at.map((a, i) => held(i) ? holdOf(s, ext[i]) * (i === hi ? 1 - lv : 1) : 1);
    const atoms = at.map((a, i) => {
      if (a.s !== 'H') return { x: a.X, y: a.Y, r: Rc(a.s), k: 1 };
      const b = at[partnerOf(m, i)], back = (1 - ks[i]) * 0.3;   // a weak hold: the H's share of the cloud sits back toward its partner
      return { x: a.X + (b.X - a.X) * back, y: a.Y + (b.Y - a.Y) * back, r: Rc('H') * (0.5 + 0.6 * ks[i]), k: ks[i] };
    });
    const bonds = m.bonds.map(([i, j]) => { const k = Math.min(ks[i], ks[j]); return [i, j, 2 * Math.min(Rc(at[i].s), Rc(at[j].s)) * (0.55 + 0.4 * k), k]; });
    const tints = [];
    at.forEach((a, i) => { if (held(i)) tints.push({ x: a.X, y: a.Y, r: Rc('H') * 1.3, col: D.DPOS, a: redOf(s, ext[i]) * (i === hi ? 1 - lv : 1) }); });
    if (p0 >= 0) tints.push({ x: at[p0].X, y: at[p0].Y, r: Rc(at[p0].s) * 1.1, col: D.DNEG, a: yellowOf(s) });
    (fl || []).forEach(c => { if (c.a > 0.01) tints.push({ x: at[c.to].X, y: at[c.to].Y, r: Rc(at[c.to].s) * 0.95, col: D.DNEG, a: (0.12 + 0.4 * c.gather) * c.str * c.a }); });
    return { atoms, bonds, tints };
  }

  // Electrons zipping around the molecule (Guide 4, ball and stick / space-filling). Each electron circles one atom
  // fast, on a path tilted at random, then darts to another atom, again and again. Which atom it goes to is random,
  // weighted by how strongly each atom attracts the electrons:
  //   the acidic H (and any H on the same atom): much more for a weak acid, almost never for a strong one (s);
  //   other atoms: more with lone pairs, more for the atom the H is on (s), more at the end of a pull (chains "to").
  // Everything is worked out from t (no state), so the picture is the same however time jumps. When the H leaves
  // as H⁺ (lv), the electrons stop going to it: the bonding pair stays with the atom it was on.
  const hash = x => { const v = Math.sin(x * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  function electronsOf(m, at, hi, lv, sc, ac, chains, model) {
    const s = ac.s, t = ac.t || 0, seed = (ac.seed || 0) * 17.3, p0 = hi >= 0 ? partnerOf(m, hi) : -1;
    const held = i => at[i].s === 'H' && partnerOf(m, i) === p0;
    const w = at.map((q, i) => {
      if (q.s === 'H') return held(i) ? 1.5 * Math.pow(1 - s, 1.6) * (i === hi ? 1 - lv : 1) : 0.8;
      return 1 + 0.3 * (q.lp || []).length + (i === p0 ? 0.8 * s : 0) + (chains || []).reduce((k, c) => k + (c[1] === i ? 1.2 * c[2] : 0), 0);
    });
    const tot = w.reduce((a, b) => a + b, 0);
    const pick = u => { let x = u * tot; for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return i; } return w.length - 1; };
    const R = i => model === 'fill' ? atomR(at[i].s, 'fill') * sc * 0.85 + 5 * sc : (at[i].s === 'H' ? 15 : 17 + 0.13 * RAD[at[i].s]) * sc;
    // where electron k is at time tt, circling the atom it is on in segment n
    const on = (k, n, tt) => {
      const h = hash(k * 13.1 + n * 7.7 + seed), i = pick(h), a = at[i];
      const tilt = 2 * Math.PI * hash(h * 91 + 3), flat = 0.25 + 0.55 * hash(h * 53 + 5), rad = R(i) * (0.75 + 0.45 * hash(h * 37 + 7));
      const om = 2 * Math.PI * (0.55 + 0.5 * hash(h * 29 + 11)) * (hash(h * 17 + 13) < 0.5 ? -1 : 1), th = om * tt + 2 * Math.PI * hash(h * 71 + 17);
      const lx = rad * Math.cos(th), ly = rad * flat * Math.sin(th), c = Math.cos(tilt), sn = Math.sin(tilt);
      return [a.X + lx * c - ly * sn, a.Y + lx * sn + ly * c, Math.sin(th)];
    };
    const where = (k, tt) => {
      const T = 1.1 + 1.1 * hash(k * 3.7 + seed), x = tt / T + hash(k * 5.3 + seed), n = Math.floor(x), u = x - n;
      const b = ease(clamp(u / 0.3, 0, 1)), A = on(k, n - 1, tt), B = on(k, n, tt);   // darting from the last atom to this one
      return [A[0] + (B[0] - A[0]) * b, A[1] + (B[1] - A[1]) * b, A[2] + (B[2] - A[2]) * b];
    };
    const lps = at.filter(q => q.s !== 'H' && (q.lp || []).length).length, N = clamp(2 * m.bonds.length + 2 * lps, 6, 16), out = [];
    for (let k = 0; k < N; k++) { const p = where(k, t), q = where(k, t - 0.07); out.push({ x: p[0], y: p[1], z: p[2], px: q[0], py: q[1] }); }
    return out;
  }
  function drawElectrons(g, els, sc, P, front, big) {
    const col = P.dark ? '#ffd84a' : '#e0a400', edge = P.dark ? null : '#6b4f00', r = Math.max(2.4, 3.1 * sc) * (big ? 1.3 : 1);
    g.save(); g.lineCap = 'round';
    els.forEach(e => {
      if ((e.z >= 0) !== front) return;
      // a short streak behind it, never longer than a few dots
      const dx = e.px - e.x, dy = e.py - e.y, L = Math.hypot(dx, dy), k = L > r * 4 ? r * 4 / L : 1;
      g.globalAlpha = front ? 0.4 : 0.2; g.strokeStyle = col; g.lineWidth = r * 1.3;
      g.beginPath(); g.moveTo(e.x + dx * k, e.y + dy * k); g.lineTo(e.x, e.y); g.stroke();
      g.globalAlpha = front ? 1 : 0.45;
      if (P.dark && front) { g.shadowColor = col; g.shadowBlur = 6; }
      g.fillStyle = col; circ(g, e.x, e.y, r * (front ? 1 : 0.85)); g.shadowBlur = 0;
      if (edge && front) ring(g, e.x, e.y, r, edge, 1);
    });
    g.restore();
  }

  // H–O–X (an oxoacid with one O) and the chlorine oxoacids, drawn with the O–H on the left
  const HOX = X => ({ atoms: [{ s: 'H', x: -64, y: 26 }, { s: 'O', x: -30, y: 0, lp: [-80, 75] }, { s: X, x: 30 + (RAD[X] - 100) * 0.3, y: 0, lp: [-90, 0, 90] }], bonds: [[0, 1, 1], [1, 2, 1]] });
  const HCLO = n => {
    const atoms = [{ s: 'H', x: -86, y: 26 }, { s: 'O', x: -50, y: 0, lp: [-80, 75] }, { s: 'Cl', x: 14, y: 0, lp: [] }], bonds = [[0, 1, 1], [1, 2, 1]];
    const spots = [[14, -62, -90], [76, 0, 0], [14, 62, 90]];   // the extra O's: above, right, below
    for (let i = 0; i < n - 1; i++) { const [x, y, a] = spots[i]; atoms.push({ s: 'O', x, y, lp: [a - 60, a + 60] }); bonds.push([2, atoms.length - 1, 2]); }
    atoms[2].lp = [[-90, 0, 90], [0, 90], [90], []][n - 1];   // Cl's lone pairs where no O is
    return { atoms, bonds };
  };
  // the H–X distance drawn to scale (covalent radii), centred on the molecule
  const BINARY = X => { const d = (RAD.H + RAD[X]) * 0.62; return { atoms: [{ s: 'H', x: -d / 2, y: 0 }, { s: X, x: d / 2, y: 0, lp: [-90, 90, 0] }], bonds: [[0, 1, 1]] }; };

  // a row of molecules, each with a name and its Ka. items: [{ m, name, ka, mark (a small note under the Ka), q }]
  function structRow(g, W, H, items, model, st, t) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const nar = W < 600, n = items.length, cw = W / n;
    // one scale for the whole row, so sizes compare: as big as it can be with every molecule inside its column
    let sc = (nar ? 0.8 : 0.95) * Math.min(1, 4 / n * 0.9);
    const ext = items.map(it => extent(it.m, model, st.leaves, it.s));
    items.forEach((it, i) => { const e = ext[i], k = it.scale || 1;
      sc = Math.min(sc, (cw - 16) / ((e.x1 - e.x0) * k), (H * 0.42 - 36) / (e.y * k)); });
    items.forEach((it, i) => {
      const k = sc * (it.scale || 1), cx = cw * (i + 0.5), cy = H * 0.42;
      const sNow = it.s != null ? it.s : null;
      const atoms = molecule(g, it.m, cx - (ext[i].x0 + ext[i].x1) / 2 * k, cy, k, model, P, { pull: it.pull != null ? it.pull * (st.pull || 0) : 0, h: 0, leave: st.leave || 0, spread: it.spread, q: it.q,
        acid: sNow != null ? { s: sNow, t, seed: i } : null, flow: it.flow ? { chains: it.flow } : null });
      ft(g, it.name, cx, H - (nar ? 60 : 72), P.ink, nar ? 15 : 19, 700, 'center');
      ft(g, it.ka, cx, H - (nar ? 38 : 44), it.strong ? roleText('acid', P) : P.ink, nar ? 13 : 16, 700, 'center');
      if (it.mark) ft(g, it.mark, cx, H - (nar ? 20 : 22), P.dim, nar ? 10 : 12, 600, 'center');
      if (it.en != null) ft(g, 'electronegativity ' + it.en.toFixed(1), cx, 26, P.dim, nar ? 11 : 13, 700, 'center');
    });
    // the trend, as an arrow under the row
    if (st.arrow) {
      const y = H - (nar ? 84 : 100), x0 = cw * 0.4, x1 = W - cw * 0.4;
      g.strokeStyle = roleText('acid', P); g.fillStyle = g.strokeStyle; g.lineWidth = 3; g.globalAlpha = 0.85;
      g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.beginPath(); g.moveTo(x1 + 4, y); g.lineTo(x1 - 10, y - 7); g.lineTo(x1 - 10, y + 7); g.closePath(); g.fill(); g.globalAlpha = 1;
      ft(g, st.arrow, (x0 + x1) / 2, y - 10, roleText('acid', P), nar ? 13 : 15, 700, 'center');
    }
  }

  // ---------- 4.4 One proton at a time: the Ka of each step, on a log scale ----------
  // steps: [{ from, to, ka }]; k: how many are shown
  function ladder4(g, W, H, steps, k) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const nar = W < 600, x0 = nar ? 120 : 200, x1 = W - (nar ? 20 : 40), X = v => x0 + (Math.log10(v) + 14) / 14 * (x1 - x0);
    const rowH = (H - 70) / steps.length;
    steps.forEach((s, i) => {
      const y = 20 + i * rowH, on = clamp(k - i, 0, 1);
      g.globalAlpha = 0.3 + 0.7 * on;
      ft(g, s.from + ' → ' + s.to, x0 - 14, y + rowH / 2 + 6, P.ink, nar ? 12 : 16, 700, 'right');
      g.fillStyle = P.track; rrect(g, x0, y + rowH / 2 - 14, x1 - x0, 28, 8); g.fill();
      if (on > 0) { g.fillStyle = C.acid; g.globalAlpha = 0.85 * on; rrect(g, x0, y + rowH / 2 - 14, (X(s.ka) - x0) * ease(on), 28, 8); g.fill(); g.globalAlpha = 1;
        ft(g, 'Ka ' + D.sci2(s.ka, 2), X(s.ka) + 8, y + rowH / 2 + 6, P.ink, nar ? 12 : 15, 700, 'left'); }
      g.globalAlpha = 1;
    });
    const ay = H - 34;
    g.strokeStyle = P.ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0, ay); g.lineTo(x1, ay); g.stroke();
    for (let e = -14; e <= 0; e += 2) { const x = x0 + (e + 14) / 14 * (x1 - x0); ft(g, '10' + D.sup(e), x, ay + 20, P.dim, 11, 600, 'center'); }
  }

  Object.assign(D, { hydrated, tubes, saltScene, kaKb, bufferPair, capacity, blood, molecule, HOX, HCLO, BINARY, RAD, ACOL, structRow, ladder4 });

  Object.assign(D, { ICOL, icol, indHex, mixHex, dye, liquid, sizedEq, beaker4: beaker, indScene, rangeBar, endScene, phenol, uniScene, rangeLine });
})(window);
