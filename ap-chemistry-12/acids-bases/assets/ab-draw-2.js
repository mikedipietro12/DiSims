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
  const { C, pal, clamp, ease, text, rrect, shade, mix, circ, ring, ball, sup } = D;
  const acidText = P => P.dark ? shade(C.acid, 0.35) : C.acid;
  const baseText = P => P.dark ? shade(C.base, 0.4) : C.base;
  const sci = (v, sig) => { const e = Math.floor(Math.log10(Math.abs(v)) + 1e-9); let m = (v / Math.pow(10, e)).toFixed((sig || 2) - 1);
    if (+m >= 10) { m = (v / Math.pow(10, e + 1)).toFixed((sig || 2) - 1); return m + ' × 10' + sup(e + 1); } return m + ' × 10' + sup(e); };

  // ---------- 1000 squares: how much of each acid or base reacted with water ----------
  // cols: [{ title, sub, f (fraction ionized), kind: 'acid' | 'base', ph (text, shown once revealed) }]
  // k: 0 nothing shown reacted yet, 1 all of it (the controller eases it). Squares are scattered, the same every time.
  const ORDER = (() => { const a = Array.from({ length: 1000 }, (_, i) => i); let s = 7;
    for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
  function ionGrid(g, W, H, cols, k, opts) {
    opts = opts || {};
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const n = cols.length, pad = 16, gap = n > 1 ? 22 : 0, cw = (W - 2 * pad - gap * (n - 1)) / n;
    const top = opts.compact ? 44 : 62, legendH = 28, foot = opts.compact ? 54 : 74;
    const cell = Math.min(cw / 40, (H - top - foot - legendH) / 25), gw = cell * 40, gh = cell * 25;
    const molCol = P.dark ? '#3a4466' : '#d5dae3';
    cols.forEach((c, i) => {
      const x0 = pad + i * (cw + gap), gx = x0 + (cw - gw) / 2, gy = top;
      text(g, c.title, x0 + cw / 2, opts.compact ? 20 : 24, P.ink, opts.compact ? 16 : 17, 700);
      if (c.sub) text(g, c.sub, x0 + cw / 2, opts.compact ? 38 : 46, P.dim, 13, 700);
      const col = c.kind === 'base' ? C.base : C.acid;
      const nIon = Math.round(c.f * 1000 * clamp(k, 0, 1));
      // the squares: a set of who reacted, scattered
      const on = new Set(ORDER.slice(0, nIon));
      for (let j = 0; j < 1000; j++) {
        const r = Math.floor(j / 40), q = j % 40, x = gx + q * cell, y = gy + r * cell;
        g.fillStyle = on.has(j) ? col : molCol;
        g.fillRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
      }
      g.save(); g.strokeStyle = P.dark ? '#4a5680' : '#9aa6b8'; g.lineWidth = 1; g.strokeRect(gx, gy, gw, gh); g.restore();
      // under the grid: how many of the 1000, then the pH
      const tc = c.kind === 'base' ? baseText(P) : acidText(P), per = c.f * 1000;
      const count = k <= 0.01 ? '?' : per >= 999.5 ? 'all 1000' : per < 0.5 ? 'fewer than 1' : Math.round(per * clamp(k, 0, 1)) + '';
      text(g, count + ' of 1000', x0 + cw / 2, gy + gh + 22, k > 0.01 ? tc : P.dim, 15, 700);
      if (k > 0.98) {
        const pct = c.f >= 0.9995 ? '100%' : c.f >= 0.01 ? (c.f * 100).toFixed(1) + '%' : c.f >= 0.0001 ? (c.f * 100).toFixed(2) + '%' : (c.f * 100).toPrecision(2) + '%';
        text(g, pct + (c.ph ? '  ·  ' + c.ph : ''), x0 + cw / 2, gy + gh + 44, P.ink, 15, 700);
      }
    });
    // legend
    const ly = H - 14, lab = opts.legend || ['whole molecule', cols[0].kind === 'base' ? 'made OH⁻' : 'made H₃O⁺'];
    g.font = '700 13px ' + D.FONT;
    const w1 = g.measureText(lab[0]).width, w2 = g.measureText(lab[1]).width, tot = 16 + w1 + 30 + 16 + w2;
    let lx = W / 2 - tot / 2;
    g.fillStyle = molCol; g.fillRect(lx, ly - 10, 11, 11); text(g, lab[0], lx + 16, ly, P.dim, 13, 700, 'left'); lx += 16 + w1 + 30;
    g.fillStyle = cols[0].kind === 'base' ? C.base : C.acid; g.fillRect(lx, ly - 10, 11, 11); text(g, lab[1], lx + 16, ly, P.dim, 13, 700, 'left');
  }

  // ---------- proton competition ----------
  // mix: { r: [text, text], acid: index of the reactant that gives up the H⁺, p: [conjugate of r0, conjugate of r1],
  //        kaR, kaP (Ka of the reactant acid and the product acid) }
  // pos: 0 reactants · 1 which is the acid (tags) · 2 the products (the H⁺ moves across) · 3 the two Ka values ·
  //      4 the stronger acid pushes the reaction away from its side: the favoured side grows
  function compete(g, W, H, mx, pos, t) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    const k1 = ease(clamp(pos, 0, 1)), k2 = ease(clamp(pos - 1, 0, 1)), k3 = ease(clamp(pos - 2, 0, 1)), k4 = ease(clamp(pos - 3, 0, 1));
    const prod = mx.kaR > mx.kaP;                       // products favoured: the stronger acid is on the left
    const grow = 1 + 0.32 * k4, shrink = 1 - 0.3 * k4;
    const sL = prod ? shrink : grow, sR = prod ? grow : shrink;
    const base = 34, y = 120;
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
    const ARW = 74;                                      // the arrow's width
    const measure = sc => terms.map(tm => { if (tm.arrow) return ARW * sc; g.font = '700 ' + (tm.f * sc) + 'px ' + D.FONT; return g.measureText(tm.s).width + (tm.op ? 22 : 10) * sc; });
    let sc = 1, ws = measure(1), tot = ws.reduce((a, b) => a + b, 0);
    if (tot > W - 40) { sc = (W - 40) / tot; ws = measure(sc); tot = W - 40; }
    let x = W / 2 - tot / 2;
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
    const ax = terms[3].x, half = ARW * sc / 2 - 6, lf = half * (prod ? 1 + 0.25 * k4 : 1 - 0.45 * k4), lr = half * (prod ? 1 - 0.45 * k4 : 1 + 0.25 * k4);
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
      const pw = 54, ph = 22, cy = y + 16;
      g.save(); g.globalAlpha = a; rrect(g, tm.x - pw / 2, cy, pw, ph, 11); g.fillStyle = tm.role === 'acid' ? C.acid : C.base; g.fill();
      text(g, tm.role, tm.x, cy + 16, '#ffffff', 13, 700); g.restore();
    });
    // the proton: from the reactant acid to the reactant base, over the top, during step 2
    if (pos > 1 && pos < 2.02) {
      const from = terms[mx.acid * 2], to = terms[(1 - mx.acid) * 2], u = ease(clamp(pos - 1, 0, 1));
      const hx = from.x + (to.x - from.x) * u, hy = y - 46 - Math.sin(Math.PI * u) * 34;
      g.save(); if (P.dark) { g.shadowColor = C.acid; g.shadowBlur = 14; } g.fillStyle = C.acid; circ(g, hx, hy, 13); g.restore();
      text(g, 'H⁺', hx, hy + 1, '#ffffff', 13, 700, 'center', 'middle');
    }
    // the two acids' Ka values at step 3: "stronger acid" under the bigger one
    if (k3 > 0.01) {
      const ra = terms[mx.acid * 2], pa2 = terms[4 + pa * 2];
      [[ra, mx.kaR, mx.kaR > mx.kaP], [pa2, mx.kaP, mx.kaP > mx.kaR]].forEach(([tm, ka, strong]) => {
        g.save(); g.globalAlpha = k3;
        text(g, 'Ka = ' + sci(ka), tm.x, y + 64, acidText(P), 15, 700);
        text(g, strong ? 'stronger acid' : 'weaker acid', tm.x, y + 84, strong ? P.ink : P.dim, 14, 700);
        if (strong) { g.strokeStyle = acidText(P); g.lineWidth = 2.5; rrect(g, tm.x - tm.w / 2 - 4, y - 44 * sc, tm.w + 8, 98 * sc + 52, 12); g.stroke(); }
        g.restore();
      });
    }
    // step 4: a wide arrow from the stronger acid's side to the other side, the favoured side named at its head
    if (k4 > 0.01) {
      const L = (terms[0].x + terms[2].x) / 2, R = (terms[4].x + terms[6].x) / 2;
      const x0 = prod ? L : R, x1 = prod ? R : L, dir = Math.sign(x1 - x0), yy = H - 58;
      const xe = x0 + (x1 - x0) * k4;
      g.save(); g.globalAlpha = Math.min(1, k4 * 1.5);
      g.fillStyle = P.dark ? 'rgba(232,236,246,0.14)' : 'rgba(29,36,51,0.08)'; g.strokeStyle = P.ink; g.lineWidth = 2.5; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(x0, yy - 11); g.lineTo(xe - dir * 22, yy - 11); g.lineTo(xe - dir * 22, yy - 22); g.lineTo(xe, yy); g.lineTo(xe - dir * 22, yy + 22); g.lineTo(xe - dir * 22, yy + 11); g.lineTo(x0, yy + 11); g.closePath();
      g.fill(); g.stroke();
      text(g, prod ? 'products favoured' : 'reactants favoured', x1, yy + 46, P.ink, 17, 700, prod ? 'right' : 'left');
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
    const lit = ease(clamp(pos - n, 0, 1));
    names.forEach((nm, i) => {
      const a = i === 0 ? 1 : ease(clamp(pos - (i - 1), 0, 1));
      if (a <= 0.01) return;
      g.save(); g.globalAlpha = a * (lit > 0 && i > 1 ? 1 - 0.55 * lit : 1);
      text(g, nm, xs[i], y, P.ink, 22, 700); g.restore();
    });
    // under each arrow: its Ka on a bar from 10⁰ (top) to 10⁻¹⁴ (bottom)
    const bTop = 118, bBot = H - 40, bw = 34;
    [0, -7, -14].forEach(e => text(g, '10' + sup(e), 34, bBot - ((14 + e) / 14) * (bBot - bTop) + 4, P.dim, 11, 500, 'right'));
    spec.steps.forEach((s, i) => {
      const a = ease(clamp(pos - i, 0, 1));
      if (a <= 0.01) return;
      const mx = (xs[i] + xs[i + 1]) / 2;
      g.save(); g.globalAlpha = a * (lit > 0 && i > 0 ? 1 - 0.55 * lit : 1);
      g.strokeStyle = P.ink; g.fillStyle = P.ink; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(mx - 30, y - 8); g.lineTo(mx + 26, y - 8); g.stroke();
      g.beginPath(); g.moveTo(mx + 32, y - 8); g.lineTo(mx + 22, y - 14); g.lineTo(mx + 22, y - 2); g.closePath(); g.fill();
      text(g, '+ H⁺', mx, y + 22, acidText(P), 15, 700);
      const frac = clamp((14 + Math.log10(s[1])) / 14, 0, 1), yv = bBot - frac * (bBot - bTop);
      rrect(g, mx - bw / 2, bTop, bw, bBot - bTop, 8); g.fillStyle = P.track; g.fill();
      g.save(); rrect(g, mx - bw / 2, bTop, bw, bBot - bTop, 8); g.clip();
      const gr = g.createLinearGradient(0, yv, 0, bBot); gr.addColorStop(0, shade(C.acid, 0.3)); gr.addColorStop(1, C.acid);
      g.fillStyle = gr; g.fillRect(mx - bw / 2, yv, bw, bBot - yv); g.restore();
      text(g, 'Ka = ' + sci(s[1]), mx, bBot + 24, P.ink, 15, 700);
      if (i === 0 && lit > 0.01) { g.save(); g.globalAlpha = lit; g.strokeStyle = acidText(P); g.lineWidth = 3; rrect(g, mx - 74, y - 40, 148, bBot - y + 76, 14); g.stroke(); g.restore(); }
      g.restore();
    });
  }

  // ---------- the ranking lab reminder: HA, HB, HC with a made-up indicator ----------
  // Made-up colours (teacher, 2026-11-27: generic acids, nothing that gives the lab away): HIn teal, In⁻ amber.
  // Every flask flickers between the same two colours around the same middle, each at its own pace, so no order shows.
  const IND = { hin: '#1aa39a', in: '#f0a22e' };
  function labFlasks(g, W, H, t) {
    const P = pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
    // the indicator equation, each side in its colour, the two sides swelling in turn
    const sw = Math.sin(t * 1.3) * 0.5 + 0.5;
    const eq = [['HIn', 22 + 8 * (1 - sw), IND.hin], [' + H₂O  ⇌  H₃O⁺ + ', 20, P.ink], ['In⁻', 22 + 8 * sw, IND.in]];
    const ws = eq.map(e => { g.font = '700 ' + e[1] + 'px ' + D.FONT; return g.measureText(e[0]).width; });
    let x = W / 2 - ws.reduce((a, b) => a + b, 0) / 2;
    eq.forEach((e, i) => { text(g, e[0], x, 44, e[2] === P.ink ? P.ink : shade(e[2], P.dark ? 0.15 : -0.2), e[1], 700, 'left'); x += ws[i]; });
    const names = ['HA', 'HB', 'HC'], base = H - 50, fh = 190, fw = 150;
    names.forEach((nm, i) => {
      const cx = W * (i * 2 + 1) / 6;
      const f = 0.5 + 0.38 * Math.sin(t * (0.9 + i * 0.23) + i * 2.1);   // how much is In⁻ right now
      const col = mix(IND.hin, IND.in, clamp(f, 0, 1));
      // an Erlenmeyer: neck, straight sloping sides, flat base
      const nw = 26, ny = base - fh, sy = base - fh * 0.62;
      const path = () => { g.beginPath(); g.moveTo(cx - nw, ny); g.lineTo(cx - nw, sy); g.lineTo(cx - fw / 2, base - 10); g.quadraticCurveTo(cx - fw / 2, base, cx - fw / 2 + 12, base);
        g.lineTo(cx + fw / 2 - 12, base); g.quadraticCurveTo(cx + fw / 2, base, cx + fw / 2, base - 10); g.lineTo(cx + nw, sy); g.lineTo(cx + nw, ny); };
      g.save(); path(); g.closePath(); g.clip();
      const ly = base - fh * 0.46;
      const gr = g.createLinearGradient(0, ly, 0, base); gr.addColorStop(0, shade(col, 0.25)); gr.addColorStop(1, col);
      g.fillStyle = gr; g.fillRect(cx - fw, ly, fw * 2, base - ly);
      // indicator particles flicking between HIn and In⁻
      for (let j = 0; j < 9; j++) {
        const px = cx + (Math.sin(t * 0.7 + j * 2.3 + i) * 0.5) * (fw * 0.7 - j * 3), py = ly + 14 + ((j * 23 + t * 9 + i * 11) % (base - ly - 24));
        const isIn = Math.sin(t * 1.7 + j * 1.9 + i * 0.8) > 0.6 - f * 1.2;
        g.fillStyle = isIn ? shade(IND.in, -0.25) : shade(IND.hin, -0.3); circ(g, px, py, 5);
      }
      g.restore();
      g.save(); path(); g.strokeStyle = P.dark ? '#a9bddf' : '#56657c'; g.lineWidth = 2.2; g.stroke();
      g.strokeStyle = P.dark ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.85)'; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - nw - 14, sy + 22); g.lineTo(cx - fw / 2 + 16, base - 22); g.stroke(); g.restore();
      text(g, nm, cx, base + 30, P.ink, 22, 700);
    });
    text(g, 'made-up indicator colours', W - 12, H - 8, P.dim, 11, 500, 'right');
  }

  Object.assign(D, { ionGrid, compete, fiveRule, ladder, labFlasks, sci2: sci });
})(window);
