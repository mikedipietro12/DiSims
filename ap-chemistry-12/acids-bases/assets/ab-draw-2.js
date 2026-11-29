/* AbDraw, Guide 2 scenes (acid-base-equilibrium.html). Loads after ab-draw.js and adds to window.AbDraw.
   Same look as Guide 1 (taste 2026-11-27): H₃O⁺ red, OH⁻ violet-blue, whole molecules grey, ink lines.
   - ionGrid:   1000 squares per solution, one per formula unit of acid or base; the ones that reacted with water
                turn red (H₃O⁺ formed) or violet-blue (OH⁻ formed). An honest picture of percent ionized at any Ka.
   - compete:   proton competition (Hebden IV.10). The stronger acid pushes the reaction away from its side
                (teacher, 2026-11-28): the favoured side grows, the forward or reverse arrow grows, Keq follows.
   - fiveRule:  the 5% check: x against the starting concentration
   - ladder:    a polyprotic acid giving up its protons one at a time, each Ka on a powers-of-ten bar
   - labFlasks: the ranking lab reminder: three flasks of HA, HB and HC with a made-up indicator. Gives nothing away.
   No particle wants, takes or gives anything in a label (repo AGENTS.md). */
(function (global) {
  'use strict';
  const D = global.AbDraw;
  const { C, pal, clamp, ease, rrect, shade, mix, circ, ring, ball, sup } = D;

  // ---------- formulas on a canvas ----------
  // The site fonts have no subscript digits or charge signs, so the browser borrows them from another font, large and
  // low (as assets/chem-text.js fixes for page text). ftext draws "H₂PO₄⁻" and "10⁻⁴" with real sub- and superscripts
  // in the font itself. Same arguments as AbDraw.text.
  const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPC = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−' };
  function runs(s) {
    const out = []; let cur = null;
    for (const ch of String(s)) {
      const k = SUBS.indexOf(ch) >= 0 ? 'sub' : SUPC[ch] ? 'sup' : 'n', c = k === 'sub' ? String(SUBS.indexOf(ch)) : k === 'sup' ? SUPC[ch] : ch;
      if (cur && cur.k === k) cur.t += c; else { cur = { k, t: c }; out.push(cur); }
    }
    return out;
  }
  const fontOf = (size, weight) => (weight || 700) + ' ' + size + 'px ' + D.FONT;
  function fwidth(g, s, size, weight) {
    return runs(s).reduce((w, r) => { g.font = fontOf(r.k === 'n' ? size : size * 0.62, weight); return w + g.measureText(r.t).width + (r.k === 'n' ? 0 : size * 0.02); }, 0);
  }
  function text(g, s, x, y, col, size, weight, align, base) {
    const rs = runs(s);
    if (rs.length === 1 && rs[0].k === 'n') return D.text(g, s, x, y, col, size, weight, align, base);
    const w = fwidth(g, s, size, weight);
    let x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    const y0 = base === 'middle' ? y + size * 0.36 : base === 'top' ? y + size * 0.8 : y;
    g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    rs.forEach(r => {
      const sz = r.k === 'n' ? size : size * 0.62, dy = r.k === 'sub' ? size * 0.2 : r.k === 'sup' ? -size * 0.4 : 0;
      g.font = fontOf(sz, weight); g.fillText(r.t, x0, y0 + dy); x0 += g.measureText(r.t).width + (r.k === 'n' ? 0 : size * 0.02);
    });
  }
  // particles Guide 1 never needed (ab-draw.js SPECIES): whole molecules grey, anions yellow, NH₄⁺ a cation (rose)
  Object.assign(D.SPECIES, {
    NH3: { label: 'NH₃', role: 'mol', charge: '', heavy: 'N', hs: [-90, 30, 150] },
    NH4: { label: 'NH₄⁺', role: 'cation', charge: '+', heavy: 'N', hs: [-90, 0, 90, 180] },
    HNO2: { label: 'HNO₂', role: 'mol', charge: '', heavy: 'N', hs: [0] },
    NO2: { label: 'NO₂⁻', role: 'anion', charge: '−', heavy: 'N', hs: [] },
    HCN: { label: 'HCN', role: 'mol', charge: '', heavy: 'N', hs: [0] },
    CN: { label: 'CN⁻', role: 'anion', charge: '−', heavy: 'N', hs: [] },
    // acetic acid and acetate: the formula is too long for inside the sphere, so it sits underneath (under: true)
    CH3COOH: { label: 'CH₃COOH', role: 'mol', charge: '', heavy: 'O', hs: [0], under: true },
    CH3COO: { label: 'CH₃COO⁻', role: 'anion', charge: '−', heavy: 'O', hs: [], under: true }
  });
  const acidText = P => P.dark ? shade(C.acid, 0.35) : C.acid;
  const baseText = P => P.dark ? shade(C.base, 0.4) : C.base;
  const sci = (v, sig) => { const e = Math.floor(Math.log10(Math.abs(v)) + 1e-9); let m = (v / Math.pow(10, e)).toFixed((sig || 2) - 1);
    if (+m >= 10) { m = (v / Math.pow(10, e + 1)).toFixed((sig || 2) - 1); return m + ' × 10' + sup(e + 1); } return m + ' × 10' + sup(e); };

  // ---------- 1000 squares: how much of each acid or base reacted with water ----------
  // cols: [{ title, sub, f (fraction ionized), kind: 'acid' | 'base', ph (text, shown once revealed) }]
  // k: 0 nothing shown reacted yet, 1 all of it (the controller eases it). Squares are scattered, the same every time.
  const ORDER = (() => { const a = Array.from({ length: 1000 }, (_, i) => i); let s = 7;
    for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
  const RANK = (() => { const r = new Array(1000); ORDER.forEach((j, k) => { r[j] = k; }); return r; })();   // square j turns on at step RANK[j]
  // the layout, shared by ionGrid and ionGridH (so the canvas is exactly as tall as the picture)
  const LENS = { w: 4, h: 3 };                         // the lens covers 4 × 3 = 12 squares: 10 × 8 places on the grid
  function gridGeom(W, n, o) {
    const per = Math.min(n, o.perRow || n), nRows = Math.ceil(n / per), pad = 16, gap = per > 1 ? 22 : 0, cw = (W - 2 * pad - gap * (per - 1)) / per;
    const top = o.compact ? 44 : 62, foot = o.compact ? 54 : 74, legendH = 28;
    const cell = Math.min(cw / 40, o.maxCell || 99), gw = cell * 40, gh = cell * 25;
    const zh = o.zoom ? Math.round(gw * 0.64) : 0, zGap = o.zoom ? 22 : 0, zCap = o.zoom ? 20 : 0;
    const rowH = top + gh + zGap + zh + zCap + foot;
    return { per, nRows, pad, gap, cw, top, foot, legendH, cell, gw, gh, zh, zGap, zCap, rowH, H: Math.round(nRows * rowH + legendH + 8) };
  }
  // a lens place that shows what the grid shows: for a weak acid, a patch with one ionized square in it if there is one
  // (nearest the middle); for a strong one or none at all, the middle. Other places are a click away.
  function ionLens(f) {
    const n = Math.round(f * 1000), mid = { bx: 4, by: 3 };
    if (n <= 0 || n >= 1000) return mid;
    let best = null, bd = 1e9;
    for (let by = 0; by < 8; by++) for (let bx = 0; bx < 10; bx++) {
      let c = 0;
      for (let r = 0; r < LENS.h; r++) for (let q = 0; q < LENS.w; q++) if (RANK[(by * LENS.h + r) * 40 + bx * LENS.w + q] < n) c++;
      const d = Math.hypot(bx - 4.5, by - 3.5) + (c === 1 ? 0 : c ? 3 : 100);
      if (d < bd) { bd = d; best = { bx, by }; }
    }
    return best;
  }
  // what one formula unit is, as particles, before and after it ionizes: { off: [kinds], on: [kinds] } (same length)
  // e.g. HF: off ['HF', null], on ['F', 'H3O']; NaF: off ['F', null, 'Na'], on ['HF', 'OH', 'Na']
  function ionGrid(g, W, H, cols, k, opts) {
    opts = opts || {};
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const G = gridGeom(W, cols.length, opts), n = cols.length, per = G.per, cell = G.cell, gw = G.gw, gh = G.gh;
    const molCol = P.dark ? '#3a4466' : '#d5dae3', kk = clamp(k, 0, 1);
    const hits = opts.hits ? (opts.hits.length = 0, opts.hits) : null;
    cols.forEach((c, i) => {
      const ri = Math.floor(i / per), inRow = Math.min(per, n - ri * per), ci = i % per;
      const x0 = G.pad + ci * (G.cw + G.gap) + (per - inRow) * (G.cw + G.gap) / 2, y0 = ri * G.rowH, gx = x0 + (G.cw - gw) / 2, gy = y0 + G.top;
      text(g, c.title, x0 + G.cw / 2, y0 + (opts.compact ? 20 : 24), P.ink, opts.compact ? 16 : 17, 700);
      if (c.sub) text(g, c.sub, x0 + G.cw / 2, y0 + (opts.compact ? 38 : 46), P.dim, 13, 700);
      const col = c.kind === 'base' ? C.base : C.acid;
      const nIon = Math.round(c.f * 1000 * kk), isOn = j => RANK[j] < nIon;   // the squares that have reacted, scattered
      for (let j = 0; j < 1000; j++) {
        const r = Math.floor(j / 40), q = j % 40;
        g.fillStyle = isOn(j) ? col : molCol;
        g.fillRect(gx + q * cell + 0.5, gy + r * cell + 0.5, cell - 1, cell - 1);
      }
      g.save(); g.strokeStyle = P.dark ? '#4a5680' : '#9aa6b8'; g.lineWidth = 1; g.strokeRect(gx, gy, gw, gh); g.restore();
      if (hits) hits.push({ i, x: gx, y: gy, w: gw, h: gh, cell });
      let yNext = gy + gh;
      // the lens: 12 squares, and under the grid the same 12 formula units as particles
      if (opts.zoom && c.units) {
        const L = (opts.zoom.lens && opts.zoom.lens[i]) || ionLens(c.f);
        const lx = gx + L.bx * LENS.w * cell, ly = gy + L.by * LENS.h * cell, lw = LENS.w * cell, lh = LENS.h * cell;
        const zx = gx, zy = gy + gh + G.zGap, zw = gw, zh = G.zh;
        // the callout from the lens down to the window
        g.save(); g.strokeStyle = P.dark ? 'rgba(232,236,246,0.45)' : 'rgba(29,36,51,0.35)'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(lx, ly + lh); g.lineTo(zx + 6, zy); g.moveTo(lx + lw, ly + lh); g.lineTo(zx + zw - 6, zy); g.stroke(); g.restore();
        g.save(); g.strokeStyle = P.ink; g.lineWidth = 2.5; g.strokeRect(lx - 1, ly - 1, lw + 2, lh + 2); g.restore();
        const list = [];
        for (let r = 0; r < LENS.h; r++) for (let q = 0; q < LENS.w; q++) {
          const j = (L.by * LENS.h + r) * 40 + L.bx * LENS.w + q;
          (isOn(j) ? c.units.on : c.units.off).forEach(x => list.push(x));
        }
        const s = clamp(zw / 16, 8, 13);
        D.solutionWindow(g, { x: zx, y: zy, w: zw, h: zh }, list, opts.t || 0,
          { key: (opts.zoom.key || 'grid') + i + '-' + L.bx + '-' + L.by, size: s, water: Math.round(zw * zh / 1500) });
        text(g, 'the 12 in the lens, as particles', zx + zw / 2, zy + zh + 15, P.dim, 12, 500);
        yNext = zy + zh + G.zCap - 4;
      }
      // under it all: how many of the 1000, then the pH
      const tc = c.kind === 'base' ? baseText(P) : acidText(P), per1k = c.f * 1000;
      const count = k <= 0.01 ? '? of 1000' : per1k >= 999.5 && kk > 0.99 ? 'all 1000' : per1k < 0.5 ? 'fewer than 1 in 1000' : Math.round(per1k * kk) + ' of 1000';
      text(g, count, x0 + G.cw / 2, yNext + 22, k > 0.01 ? tc : P.dim, 15, 700);
      if (k > 0.98) {
        const pct = c.f >= 0.9995 ? '100%' : c.f >= 0.01 ? (c.f * 100).toFixed(1) + '%' : c.f >= 0.0001 ? (c.f * 100).toFixed(2) + '%' : (c.f * 100).toPrecision(2) + '%';
        text(g, pct + (c.ph ? '  ·  ' + c.ph : ''), x0 + G.cw / 2, yNext + 44, P.ink, 15, 700);
      }
    });
    // legend
    const ly = H - 14, lab = opts.legend || ['whole molecule', cols[0].kind === 'base' ? 'made OH⁻' : 'made H₃O⁺'];
    const w1 = fwidth(g, lab[0], 13, 700), w2 = fwidth(g, lab[1], 13, 700), tot = 16 + w1 + 30 + 16 + w2;
    let lx = W / 2 - tot / 2;
    g.fillStyle = molCol; g.fillRect(lx, ly - 10, 11, 11); text(g, lab[0], lx + 16, ly, P.dim, 13, 700, 'left'); lx += 16 + w1 + 30;
    g.fillStyle = cols[0].kind === 'base' ? C.base : C.acid; g.fillRect(lx, ly - 10, 11, 11); text(g, lab[1], lx + 16, ly, P.dim, 13, 700, 'left');
  }

  // ---------- proton competition ----------
  // mix: { r: [text, text], acid: index of the reactant that gives up the H⁺, p: [conjugate of r0, conjugate of r1],
  //        kaR, kaP (Ka of the reactant acid and the product acid) }
  // pos: 0 reactants · 1 which is the acid (tags) · 2 the products (the H⁺ moves across) · 3 the two Ka values ·
  //      4 the stronger acid pushes the reaction away from its side: the favoured side grows
  // opts.compact: one row of the four-equation slide (teacher, 2026-11-28: all four on the stage, worked one at a time).
  //   Shorter: "stronger acid" on the Ka line, a thin arrow, and at step 5 Keq beside the favoured side. opts.num: the row's number.
  function compete(g, W, H, mx, pos, t, opts) {
    opts = opts || {};
    const P = pal(), cp = !!opts.compact;
    if (!opts.noFill) { g.fillStyle = P.stage; g.fillRect(0, 0, W, H); }
    // mx.amph: [Ka of r0, Ka of r1] when both reactants could be the acid (teacher, 2026-11-28): one extra step first shows
    // both Ka values; then the higher one is the acid, it donates the proton, and the rest of the equation follows
    const amp = !!mx.amph, pre = amp ? ease(clamp(pos, 0, 1)) : 0;
    if (amp) pos -= 1;
    const k1 = ease(clamp(pos, 0, 1)), k2 = ease(clamp(pos - 1, 0, 1)), k3 = ease(clamp(pos - 2, 0, 1)), k4 = ease(clamp(pos - 3, 0, 1)), k5 = ease(clamp(pos - 4, 0, 1));
    const prod = mx.kaR > mx.kaP;                       // products favoured: the stronger acid is on the left
    const grow = 1 + (cp ? 0.2 : 0.32) * k4, shrink = 1 - (cp ? 0.16 : 0.3) * k4;
    const sL = prod ? shrink : grow, sR = prod ? grow : shrink;
    const base = cp ? 26 : 34, y = cp ? 44 : 120, pillY = y + (cp ? 9 : 16), pillH = cp ? 20 : 22, kaY = y + (cp ? 47 : 68);
    const arY = cp ? y + 84 : H - 58, arT = cp ? 6 : 11, arHd = cp ? 14 : 22, labY = cp ? y + 107 : arY + 46, lead = opts.num ? 34 : 0;
    const pa = 1 - mx.acid;                              // the product that is an acid: the conjugate of the reactant base
    const terms = [
      { s: mx.r[0], f: base * sL, side: 0, role: mx.acid === 0 ? 'acid' : 'base' },
      { s: '+', f: base * 0.8 * sL, side: 0, op: true },
      { s: mx.r[1], f: base * sL, side: 0, role: mx.acid === 1 ? 'acid' : 'base' },
      { s: '⇌', f: base, arrow: true },
      { s: mx.p[0], f: base * sR, side: 1, role: pa === 0 ? 'acid' : 'base' },
      { s: '+', f: base * 0.8 * sR, side: 1, op: true },
      { s: mx.p[1], f: base * sR, side: 1, role: pa === 1 ? 'acid' : 'base' }
    ];
    const ARW = 96;                                      // the arrow's width, with room either side
    // compact rows: each acid keeps room for its Ka line underneath, so the two Ka lines never meet
    const kaAt = amp ? { 0: mx.amph[0], 2: mx.amph[1], [4 + pa * 2]: mx.kaP } : { [mx.acid * 2]: mx.kaR, [4 + pa * 2]: mx.kaP };
    const measure = sc => terms.map((tm, i) => tm.arrow ? ARW * sc : Math.max(fwidth(g, tm.s, tm.f * sc, 700) + (tm.op ? 22 : 14) * sc,
      cp && kaAt[i] ? fwidth(g, 'Ka = ' + sci(kaAt[i]), 14, 700) + 16 : 0));
    let sc = 1, ws = measure(1), tot = ws.reduce((a, b) => a + b, 0);
    if (tot > W - 40 - lead) { sc = (W - 40 - lead) / tot; ws = measure(sc); tot = W - 40 - lead; }
    let x = (W + lead) / 2 - tot / 2;
    if (opts.num) text(g, opts.num + '.', 16, y, P.dim, 20, 700, 'left');
    terms.forEach((tm, i) => { tm.x = x + ws[i] / 2; tm.w = ws[i]; x += ws[i]; });
    // the formulas: products fade in at step 2
    terms.forEach(tm => {
      if (tm.arrow) return;
      const a = tm.side === 1 ? k2 : 1;
      if (a <= 0.01) return;
      g.save(); g.globalAlpha = a; text(g, tm.s, tm.x, y, tm.op ? P.dim : P.ink, tm.f * sc, 700, 'center', 'alphabetic'); g.restore();
    });
    // a question mark where the products will go
    if (k2 < 0.99) { g.save(); g.globalAlpha = 1 - k2; text(g, '?', (terms[4].x + terms[6].x) / 2, y, P.dim, 40, 700); g.restore(); }
    // the double arrow: forward on top, reverse underneath; the favoured direction grows at step 4
    const ax = terms[3].x, half = ARW * sc / 2 - 12, n0 = half * 0.78;   // each half-arrow: 78% of its room, the favoured one all of it
    const lf = n0 + (prod ? half - n0 : -n0 * 0.55) * k4, lr = n0 + (prod ? -n0 * 0.55 : half - n0) * k4;
    g.save(); g.strokeStyle = P.ink; g.fillStyle = P.ink; g.lineWidth = 3; g.lineCap = 'round';
    const ay = y - 12 * sc;
    g.beginPath(); g.moveTo(ax - lf, ay - 5); g.lineTo(ax + lf, ay - 5); g.stroke();
    g.beginPath(); g.moveTo(ax + lf + 2, ay - 5); g.lineTo(ax + lf - 9, ay - 12); g.lineTo(ax + lf - 9, ay - 5); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(ax + lr, ay + 5); g.lineTo(ax - lr, ay + 5); g.stroke();
    g.beginPath(); g.moveTo(ax - lr - 2, ay + 5); g.lineTo(ax - lr + 9, ay + 12); g.lineTo(ax - lr + 9, ay + 5); g.closePath(); g.fill();
    g.restore();
    // acid / base pills under each formula: the reactants at step 1, the products at step 2
    terms.forEach(tm => {
      if (!tm.role) return;
      const a = tm.side === 1 ? k2 : k1;
      if (a <= 0.01) return;
      const pw = cp ? 48 : 54, ph = pillH, cy = pillY;
      g.save(); g.globalAlpha = a; rrect(g, tm.x - pw / 2, cy, pw, ph, ph / 2); g.fillStyle = tm.role === 'acid' ? C.acid : C.base; g.fill();
      text(g, tm.role, tm.x, cy + ph * 0.72, '#ffffff', cp ? 12 : 13, 700); g.restore();
    });
    // amphiprotic mixes: both reactants' Ka first; at the tags, "higher Ka" / "lower Ka"; the base's Ka fades with the products
    if (amp && pre > 0.01) [0, 1].forEach(r => {
      const tm = terms[r * 2], isAcid = r === mx.acid, a = pre * (isAcid ? 1 : 1 - k2);
      if (a <= 0.01) return;
      g.save(); g.globalAlpha = a;
      text(g, 'Ka = ' + sci(mx.amph[r]), tm.x, kaY, acidText(P), cp ? 14 : 16, 700);
      const a2 = k1 * (isAcid ? 1 - k3 : 1);
      if (a2 > 0.01) { g.globalAlpha = a * a2; text(g, isAcid ? 'higher Ka' : 'lower Ka', tm.x, cp ? kaY + 17 : y + 90, isAcid ? P.ink : P.dim, cp ? 13 : 15, 700); }
      g.restore();
    });
    // the proton: from the reactant acid to the reactant base, over the top, during step 2
    if (pos > 1 && pos < 2.02) {
      const from = terms[mx.acid * 2], to = terms[(1 - mx.acid) * 2], u = ease(clamp(pos - 1, 0, 1));
      const hx = from.x + (to.x - from.x) * u, hy = cp ? y - 34 - Math.sin(Math.PI * u) * 8 : y - 46 - Math.sin(Math.PI * u) * 34;
      g.save(); if (P.dark) { g.shadowColor = C.acid; g.shadowBlur = 14; } g.fillStyle = C.acid; circ(g, hx, hy, 13); g.restore();
      text(g, 'H⁺', hx, hy + 1, '#ffffff', 13, 700, 'center', 'middle');
    }
    // the two acids' Ka values at step 3: "stronger acid" under the bigger one
    if (k3 > 0.01) {
      const ra = terms[mx.acid * 2], pa2 = terms[4 + pa * 2];
      [[ra, mx.kaR, mx.kaR > mx.kaP], [pa2, mx.kaP, mx.kaP > mx.kaR]].forEach(([tm, ka, strong]) => {
        g.save(); g.globalAlpha = k3;
        const lab = 'Ka = ' + sci(ka);
        if (!(amp && tm === ra)) text(g, lab, tm.x, kaY, acidText(P), cp ? 14 : 16, 700);   // amphiprotic: already showing
        text(g, strong ? 'stronger acid' : 'weaker acid', tm.x, cp ? kaY + 17 : y + 90, strong ? P.ink : P.dim, cp ? 13 : 15, 700);
        if (strong) {
          const bw = Math.max(fwidth(g, tm.s, tm.f * sc, 700), fwidth(g, lab, cp ? 14 : 16, 700), cp ? 60 : 104) + (cp ? 10 : 22), top = y - tm.f * sc - (cp ? 2 : 6);
          g.strokeStyle = acidText(P); g.lineWidth = cp ? 2 : 2.5; rrect(g, tm.x - bw / 2, top, bw, (cp ? kaY + 24 : y + 102) - top, cp ? 9 : 12); g.stroke();
        }
        g.restore();
      });
    }
    // step 4: a wide arrow from the stronger acid's side to the other side, the favoured side named at its head
    if (k4 > 0.01) {
      const L = (terms[0].x + terms[2].x) / 2, R = (terms[4].x + terms[6].x) / 2;
      const x0 = prod ? L : R, x1 = prod ? R : L, dir = Math.sign(x1 - x0), yy = arY, T = arT, Hd = arHd;
      const xe = x0 + (x1 - x0) * k4;
      g.save(); g.globalAlpha = Math.min(1, k4 * 1.5);
      g.fillStyle = P.dark ? 'rgba(232,236,246,0.14)' : 'rgba(29,36,51,0.08)'; g.strokeStyle = P.ink; g.lineWidth = cp ? 2 : 2.5; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(x0, yy - T); g.lineTo(xe - dir * Hd, yy - T); g.lineTo(xe - dir * Hd, yy - T * 2); g.lineTo(xe, yy); g.lineTo(xe - dir * Hd, yy + T * 2); g.lineTo(xe - dir * Hd, yy + T); g.lineTo(x0, yy + T); g.closePath();
      g.fill(); g.stroke();
      const verdict = (prod ? 'products favoured' : 'reactants favoured') + (cp && k5 > 0.5 ? '   ·   Keq = ' + sci(mx.kaR / mx.kaP) : '');
      text(g, verdict, x1, labY, P.ink, cp ? 15 : 17, 700, prod ? 'right' : 'left');
      g.restore();
    }
  }

  // ---------- the 5% check ----------
  // spec: { name, c (starting M), x (M) }. pos: 0 the starting concentration · 1 at equilibrium, less the x that ionized ·
  // 2 the last 5% of the bar marked · 3 the verdict
  function fiveRule(g, W, H, spec, pos) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const k1 = ease(clamp(pos, 0, 1)), k2 = ease(clamp(pos - 1, 0, 1)), k3 = ease(clamp(pos - 2, 0, 1));
    const x0 = 150, x1 = W - 40, L = x1 - x0, bh = 38, y1 = 50, y2 = 128;
    const frac = spec.x / spec.c, molCol = P.dark ? '#59627e' : '#c9ced8';
    const bar = (y, len, col) => { g.save(); rrect(g, x0, y, Math.max(2, len), bh, 8); g.fillStyle = col; g.fill(); g.restore(); };
    text(g, '[' + spec.name + '] at the start', x0 - 14, y1 + bh / 2 + 5, P.ink, 15, 700, 'right');
    bar(y1, L, molCol);
    text(g, spec.cText, x0 + 12, y1 + bh / 2 + 6, C.ink, 17, 700, 'left');
    // the 5% zone, at the end of the bar
    if (k2 > 0.01) {
      g.save(); g.globalAlpha = k2;
      const zx = x0 + L * 0.95;
      g.fillStyle = P.dark ? 'rgba(127,180,255,0.16)' : 'rgba(65,82,217,0.10)'; g.fillRect(zx, y1 - 14, L * 0.05, y2 + bh - y1 + 28);
      g.setLineDash([6, 5]); g.strokeStyle = P.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(zx, y1 - 18); g.lineTo(zx, y2 + bh + 18); g.stroke();
      g.setLineDash([]); text(g, '5%', x0 + L * 0.975, y1 - 22, P.ink, 15, 700);
      g.restore();
    }
    if (k1 > 0.01) {
      g.save(); g.globalAlpha = k1;
      text(g, '[' + spec.name + '] at equilibrium', x0 - 14, y2 + bh / 2 + 5, P.ink, 15, 700, 'right');
      const left = L * (1 - Math.min(1, frac) * k1);
      bar(y2, left, molCol);
      // x: the part that ionized, in acid red (or base violet), at the end
      g.save(); rrect(g, x0 + left + 2, y2, Math.max(3, L - left - 2), bh, 8); g.fillStyle = spec.kind === 'base' ? C.base : C.acid; g.fill(); g.restore();
      text(g, spec.cText + ' − x', x0 + 12, y2 + bh / 2 + 6, C.ink, 17, 700, 'left');
      text(g, 'x = ' + spec.xText, x1, y2 + bh + 26, spec.kind === 'base' ? baseText(P) : acidText(P), 16, 700, 'right');
      g.restore();
    }
    if (k3 > 0.01) {
      const ok = frac <= 0.05, col = ok ? (P.dark ? '#4fe08a' : '#1f8a5b') : (P.dark ? '#ff6b86' : '#c8233f');
      g.save(); g.globalAlpha = k3;
      text(g, (ok ? '✓ ' : '✗ ') + spec.pctText + (ok ? ' ≤ 5%: the assumption holds' : ' > 5%: the assumption does not hold'), W / 2, H - 22, col, 20, 700);
      g.restore();
    }
  }

  // ---------- a polyprotic acid, one proton at a time ----------
  // spec: { steps: [[formula before, Ka], ...], last }. pos: how many steps are shown (eased); past the last, the first step lights up
  function ladder(g, W, H, spec, pos) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const n = spec.steps.length, names = spec.steps.map(s => s[0]).concat([spec.last]);
    const xs = names.map((_, i) => 70 + i * (W - 140) / n), y = 64;
    const lit = ease(clamp(pos - n, 0, 1)), fs = W < 600 ? 17 : 22, ah = W < 600 ? 20 : 30;
    names.forEach((nm, i) => {
      const a = i === 0 ? 1 : ease(clamp(pos - (i - 1), 0, 1));
      if (a <= 0.01) return;
      g.save(); g.globalAlpha = a * (lit > 0 && i > 1 ? 1 - 0.55 * lit : 1);
      text(g, nm, xs[i], y, P.ink, fs, 700); g.restore();
    });
    // under each arrow: its Ka on a bar from 10⁰ (top) to 10⁻¹⁴ (bottom)
    const bTop = 118, bBot = H - 40, bw = 34;
    [0, -7, -14].forEach(e => text(g, '10' + sup(e), 34, bBot - ((14 + e) / 14) * (bBot - bTop) + 4, P.dim, 11, 500, 'right'));
    spec.steps.forEach((s, i) => {
      const a = ease(clamp(pos - i, 0, 1));
      if (a <= 0.01) return;
      const mx = (xs[i] + xs[i + 1]) / 2;
      g.save(); g.globalAlpha = a * (lit > 0 && i > 0 ? 1 - 0.55 * lit : 1);
      const ac = i === 0 && lit > 0.01 ? mix(P.ink, acidText(P), lit) : P.ink;   // the step that counts turns red
      g.strokeStyle = ac; g.fillStyle = ac; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(mx - ah, y - 8); g.lineTo(mx + ah - 4, y - 8); g.stroke();
      g.beginPath(); g.moveTo(mx + ah + 2, y - 8); g.lineTo(mx + ah - 8, y - 14); g.lineTo(mx + ah - 8, y - 2); g.closePath(); g.fill();
      text(g, '+ H⁺', mx, y + 22, acidText(P), 15, 700);
      const frac = clamp((14 + Math.log10(s[1])) / 14, 0, 1), yv = bBot - frac * (bBot - bTop);
      rrect(g, mx - bw / 2, bTop, bw, bBot - bTop, 8); g.fillStyle = P.track; g.fill();
      g.save(); rrect(g, mx - bw / 2, bTop, bw, bBot - bTop, 8); g.clip();
      const gr = g.createLinearGradient(0, yv, 0, bBot); gr.addColorStop(0, shade(C.acid, 0.3)); gr.addColorStop(1, C.acid);
      g.fillStyle = gr; g.fillRect(mx - bw / 2, yv, bw, bBot - yv); g.restore();
      text(g, 'Ka = ' + sci(s[1]), mx, bBot + 24, P.ink, W < 600 ? 13 : 15, 700);
      if (i === 0 && lit > 0.01) { g.save(); g.globalAlpha = lit; g.strokeStyle = acidText(P); g.lineWidth = 3; rrect(g, mx - 64, y + 2, 128, bBot - y + 36, 14); g.stroke(); g.restore(); }
      g.restore();
    });
  }

  // ---------- the ranking lab reminder: three weak acids, the same indicator ----------
  // Teacher, 2026-11-28: HA1, HA2 and HA3 at the same concentration, each with the same made-up indicator, each at its
  // own colour: a hint at how the lab is solved. HIn + H₂O ⇌ H₃O⁺ + In⁻: more H₃O⁺ pushes the indicator back to HIn.
  // Made-up colours (HIn teal, In⁻ amber) and generic acids, so nothing real is given away. Each flask flickers a little
  // around its own colour (an equilibrium never stops), and shows a few H₃O⁺ in step with it.
  const IND = { hin: '#1aa39a', in: '#f0a22e' };
  const LAB = [['HA1', 0.5], ['HA2', 0.12], ['HA3', 0.86]];          // how much of the indicator is In⁻ in each
  function labFlasks(g, W, H, t) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const eq = [['HIn', 24, IND.hin], [' + H₂O  ⇌  H₃O⁺ + ', 20, P.ink], ['In⁻', 24, IND.in]];
    const ws = eq.map(e => fwidth(g, e[0], e[1], 700));
    let x = W / 2 - ws.reduce((a, b) => a + b, 0) / 2;
    eq.forEach((e, i) => { text(g, e[0], x, 40, e[2] === P.ink ? P.ink : shade(e[2], P.dark ? 0.15 : -0.2), e[1], 700, 'left'); x += ws[i]; });
    text(g, 'same indicator in each', W / 2, 62, P.dim, 13, 600);
    const base = H - 64, fh = 196, fw = Math.min(150, W / 3 - 24);
    LAB.forEach(([nm, f0], i) => {
      const cx = W * (i * 2 + 1) / 6;
      const f = clamp(f0 + 0.04 * Math.sin(t * (1.1 + i * 0.3) + i * 2.1), 0, 1);
      const col = mix(IND.hin, IND.in, f);
      const nw = 24, ny = base - fh, sy = base - fh * 0.6;
      const path = () => { g.beginPath(); g.moveTo(cx - nw, ny); g.lineTo(cx - nw, sy); g.lineTo(cx - fw / 2, base - 10); g.quadraticCurveTo(cx - fw / 2, base, cx - fw / 2 + 12, base);
        g.lineTo(cx + fw / 2 - 12, base); g.quadraticCurveTo(cx + fw / 2, base, cx + fw / 2, base - 10); g.lineTo(cx + nw, sy); g.lineTo(cx + nw, ny); };
      g.save(); path(); g.closePath(); g.clip();
      const ly = base - fh * 0.46;
      const gr = g.createLinearGradient(0, ly, 0, base); gr.addColorStop(0, shade(col, 0.25)); gr.addColorStop(1, col);
      g.fillStyle = gr; g.fillRect(cx - fw, ly, fw * 2, base - ly);
      // indicator particles: In⁻ amber, HIn teal, in proportion; one now and then flicks to the other form
      const N = 10, inner = (base - ly - 22);
      for (let j = 0; j < N; j++) {
        const px = cx + Math.sin(t * 0.6 + j * 2.3 + i) * 0.5 * (fw * 0.62 - j * 2.5), py = ly + 12 + ((j * 29 + t * 8 + i * 13) % inner);
        const isIn = (j + 0.5) / N < f + 0.1 * Math.sin(t * 1.9 + j * 1.7 + i);
        g.fillStyle = isIn ? shade(IND.in, -0.25) : shade(IND.hin, -0.3); circ(g, px, py, 5);
      }
      // H₃O⁺: more of it where the indicator is pushed back to HIn
      const nH = Math.round((1 - f0) * 6);
      for (let j = 0; j < nH; j++) {
        const px = cx + Math.cos(t * 0.5 + j * 1.9 + i * 3) * 0.5 * (fw * 0.55 - j * 3), py = ly + 16 + ((j * 37 + t * 10 + i * 17 + 9) % inner);
        g.save(); if (P.dark) { g.shadowColor = C.acid; g.shadowBlur = 8; } g.fillStyle = C.acid; circ(g, px, py, 4); g.restore();
      }
      g.restore();
      g.save(); path(); g.strokeStyle = P.dark ? '#a9bddf' : '#56657c'; g.lineWidth = 2.2; g.stroke();
      g.strokeStyle = P.dark ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.85)'; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - nw - 14, sy + 22); g.lineTo(cx - fw / 2 + 16, base - 22); g.stroke(); g.restore();
      text(g, nm, cx, base + 28, P.ink, 22, 700);
    });
    // a key: what each dot is
    const ky = H - 10; let kx = 14;
    [[shade(IND.hin, -0.3), 'HIn'], [shade(IND.in, -0.25), 'In⁻'], [C.acid, 'H₃O⁺']].forEach(([c2, l]) => { g.fillStyle = c2; circ(g, kx + 5, ky - 5, 5); text(g, l, kx + 14, ky, P.dim, 12, 700, 'left'); kx += 22 + fwidth(g, l, 12, 700) + 14; });
    text(g, 'made-up indicator colours', W - 12, H - 10, P.dim, 12, 500, 'right');
  }

  const ionGridH = (W, n, o) => gridGeom(W, n, o || {}).H;

  Object.assign(D, { ionGrid, ionGridH, ionLens, LENS, compete, fiveRule, ladder, labFlasks, ftext: text, fwidth, sci2: sci });
})(window);
