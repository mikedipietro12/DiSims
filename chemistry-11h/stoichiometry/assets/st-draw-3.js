/* StDraw3: canvas scenes for Guide 3, Excess and Limiting (excess-limiting.html, Chemistry 11H Unit 4).
   Same look as the rest of the unit (StDraw / AbDraw: ink outlines and flat fills in light mode, night lab in dark
   mode; taste approved 2026-12-01: Illustrated objects). Every scene is drawn from a state f (0, 1, 2, …) that the stage
   eases toward the step the teacher is on, so Back and Next step both work and a tap settles the picture.
   (The burger game is its own file: st-burger.js.)
   - h2o2: 6 H₂ + 5 O₂ as particles. Three groups of 2 H₂ + 1 O₂ become 2 H₂O each; 2 O₂ are left.
   - limitRows: each reactant crosses the bridge to the product, one row per reactant (grams → moles → moles of product →
     grams of product). The row that makes the least product is the limiting reactant. Optional rows: the excess used,
     and a bar for what is left over. The mole ratio is blue: its arc and both mole boxes (teacher, 2026-12-02).
   - yieldLab (copper wire in silver nitrate, the silver weighed, theoretical vs actual), purity (a limestone sample
     heated, CO₂ given off, the CaCO₃ part of the sample), marble (marble chips in HCl on a balance; the mass lost is CO₂).
   Particles never want or take anything (AGENTS.md). Numbers come from the Guide (StChem, Data Booklet masses). */
(function (global) {
  'use strict';
  const A = global.AbDraw, D = global.StDraw;
  const { text, rrect, hexA, shade, ease, clamp, rnd, circ } = A;
  const FONT = A.FONT;
  const { bg, outline, seg, lerp, pal, atomSphere, build, drawAtoms, balance, beaker, arc } = D;

  // ---------- 6 H₂ + 5 O₂: three groups react, 2 O₂ are left ----------
  const H2O2 = (function () {
    const s = 1.3;
    const groups = [
      { R: [['H2', 140, 92], ['H2', 196, 222], ['O2', 266, 132]] },
      { R: [['H2', 400, 82], ['H2', 352, 236], ['O2', 462, 190]] },
      { R: [['H2', 612, 96], ['H2', 640, 232], ['O2', 552, 146]] }
    ];
    groups.forEach(G => {
      const cx = G.R.reduce((a, r) => a + r[1], 0) / 3, cy = G.R.reduce((a, r) => a + r[2], 0) / 3;
      G.P = [['H2O', cx - 34, cy - 4], ['H2O', cx + 34, cy + 8]];
      G.B = build(G.R, G.P, s);
    });
    const left = [[108, 262], [520, 268]];   // the two O₂ that are left over
    return { s, groups, left };
  })();
  // f: 0 the mixture · 1, 2, 3 each group reacts · 4 what ran out and what is left
  function h2o2(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    g.save(); rrect(g, 40, 22, W - 80, H - 60, 18); g.fillStyle = p.air; g.fill(); outline(g, p, 1.8); g.stroke(); g.restore();
    const reveal = ease(seg(f, 3, 4));
    H2O2.groups.forEach((G, k) => {
      const e = ease(seg(f, k, k + 1));
      g.save(); g.translate(Math.sin(t * 0.7 + k * 2) * 3, Math.cos(t * 0.6 + k) * 3); drawAtoms(g, p, G.B, e, t); g.restore();
    });
    H2O2.left.forEach(([x, y], i) => {
      const dx = Math.sin(t * 0.8 + i * 3) * 4, dy = Math.cos(t * 0.7 + i) * 3;
      if (reveal > 0) { g.save(); g.globalAlpha = reveal; g.strokeStyle = p.accent; g.lineWidth = 2.4; g.setLineDash([5, 4]); g.beginPath(); g.ellipse(x + dx, y + dy, 40, 26, 0, 0, Math.PI * 2); g.stroke(); g.restore(); }
      atomSphere(g, p, 'O', x + dx - 11 * H2O2.s, y + dy, H2O2.s); atomSphere(g, p, 'O', x + dx + 11 * H2O2.s, y + dy, H2O2.s);
      if (reveal > 0) { g.save(); g.globalAlpha = reveal; text(g, 'left over', x + dx, y + dy - 34, p.accent, 13, 700, 'center', 'middle'); g.restore(); }
    });
    if (reveal > 0) {
      g.save(); g.globalAlpha = reveal;
      text(g, 'H₂ ran out first', W / 2, H - 18, p.dark ? '#ff6b86' : '#c8233f', 16, 700, 'center', 'middle');
      g.restore();
    }
  }

  // ---------- each reactant crosses the bridge to the product ----------
  // spec: { rows: [{ nodes: [[title, value] × 4] }], win: the limiting row, caps: [3 arc captions],
  //   used: { nodes: [[title, value] × 4] } (the excess reactant used, from the limiting reactant),
  //   bar: { name, have, used, left } (what is left over: values as text, have and used as numbers for the split) }
  // States: row i crosses while f goes i → i + 1; then the limiting row is marked; then the used row; then the bar.
  const ROW_H = 96, BOX_H = 46, Y0 = 8;
  function limitRows(g, W, H, spec, f) {
    const p = pal(); bg(g, W, H, p);
    const R = spec.rows.length, n = 4, gap = (W - 20) / n, xs = [0, 1, 2, 3].map(k => 10 + gap * (k + 0.5));
    const bw = Math.min(164, gap - 20), inset = Math.min(34, bw * 0.24), ri = 1;
    const good = p.right, mark = ease(seg(f, R, R + 1));
    const caps = spec.caps || ['molar mass', 'mole ratio', 'molar mass'];
    function row(nodes, top, prog, o) {
      o = o || {};
      const bt = top + 34;
      for (let k = 0; k < n - 1; k++) {
        const x1 = xs[k] + inset, x2 = xs[k + 1] - inset, mx = (x1 + x2) / 2, ratio = k === ri;
        g.save(); g.strokeStyle = ratio ? p.bridge : hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.5); g.lineWidth = ratio ? 3.2 : 2.2;
        arc(g, x1, bt - 3, mx, bt - 30, x2, bt - 4, ratio ? 13 : 11); g.restore();
        text(g, caps[k], mx, top + 6, ratio ? p.bridge : p.dim, 12.5, ratio ? 700 : 600, 'center', 'middle');
      }
      nodes.forEach((nd, k) => {
        const x = xs[k], on = prog >= k / (n - 1) - 0.02, blue = k === 1 || k === 2;
        const hi = o.hi && o.hi[k], dim = o.dim && o.dim[k];
        g.save(); g.globalAlpha = dim ? 1 - 0.45 * dim : 1;
        rrect(g, x - bw / 2, bt, bw, BOX_H, 11);
        g.fillStyle = hi ? hexA(good, (p.dark ? 0.2 : 0.12) * hi) : on ? (blue ? hexA(p.bridge, p.dark ? 0.18 : 0.1) : (p.dark ? '#141f38' : '#ffffff')) : (p.dark ? '#0e1630' : '#f4f6f9');
        g.fill();
        g.strokeStyle = hi ? good : on ? (blue ? p.bridge : p.line) : (blue ? hexA(p.bridge, 0.45) : hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.25));
        g.lineWidth = hi ? 2.8 : on ? 2.1 : 1.4; g.stroke(); g.restore();
        const title = (o.titles && o.titles[k]) || nd[0];
        text(g, title, x, bt + 13, hi ? good : blue ? p.bridge : p.dim, 12, 700, 'center', 'middle');
        let size = 16; g.font = '700 16px ' + FONT;
        const tw = g.measureText(nd[1]).width; if (tw > bw - 14) size = Math.max(11, 16 * (bw - 14) / tw);
        g.save(); g.globalAlpha = (on ? 1 : 0) * (dim ? 1 - 0.45 * dim : 1); text(g, nd[1], x, bt + 32, hi ? good : p.ink, size, 700, 'center', 'middle'); g.restore();
      });
      // the token crossing the row
      if (prog > 0.01 && prog < 0.99) {
        const s = prog * (n - 1), k = Math.min(n - 2, Math.floor(s)), e = ease(s - k);
        if (e > 0.02 && e < 0.98) {
          const x1 = xs[k] + inset, x2 = xs[k + 1] - inset, mx = (x1 + x2) / 2, col = k === ri ? p.bridge : p.accent;
          const x = (1 - e) * (1 - e) * x1 + 2 * (1 - e) * e * mx + e * e * x2, y = (1 - e) * (1 - e) * (bt - 3) + 2 * (1 - e) * e * (bt - 30) + e * e * (bt - 3);
          g.save(); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 14; circ(g, x, y, 6.5); g.restore();
        }
      }
    }
    spec.rows.forEach((r, i) => {
      const win = i === spec.win;
      row(r.nodes, Y0 + i * ROW_H, clamp(f - i, 0, 1), {
        hi: win ? [mark, 0, 0, mark] : null,
        dim: win ? null : [0, mark, mark, mark],
        titles: mark > 0.5 ? [win ? 'limiting reactant' : 'excess reactant', null, null, win ? 'theoretical yield' : null] : null
      });
    });
    let y = Y0 + R * ROW_H;
    if (spec.used) {
      const u = clamp(f - R - 1, 0, 1);
      g.save(); g.globalAlpha = 0.25 + 0.75 * ease(clamp((f - R - 0.6) / 0.4, 0, 1));
      g.strokeStyle = hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.22); g.lineWidth = 1.2; g.setLineDash([4, 5]);
      g.beginPath(); g.moveTo(20, y - 4); g.lineTo(W - 20, y - 4); g.stroke(); g.restore();
      g.save(); g.globalAlpha = 0.3 + 0.7 * ease(clamp((f - R - 0.6) / 0.4, 0, 1));
      row(spec.used.nodes, y + 4, u, { titles: [null, null, null, 'used'] }); g.restore();
      y += ROW_H + 4;
    }
    if (spec.bar) {
      const b = spec.bar, k = ease(clamp(f - R - 2, 0, 1)), x0 = 150, x1 = W - 30, by = y + 20, bh = 34;
      g.save(); g.globalAlpha = 0.25 + 0.75 * k;
      text(g, b.name, x0 - 14, by + bh / 2, p.ink, 15, 700, 'right', 'middle');
      const xu = x0 + (x1 - x0) * b.used / b.have;
      rrect(g, x0, by, x1 - x0, bh, 9); g.fillStyle = p.dark ? '#0e1630' : '#f4f6f9'; g.fill();
      g.save(); g.clip();
      g.fillStyle = hexA(p.dark ? '#8f9ab8' : '#5b6474', 0.3); g.fillRect(x0, by, (xu - x0) * k, bh);
      g.fillStyle = hexA(p.accent, p.dark ? 0.35 : 0.2); g.fillRect(x0 + (xu - x0) * k, by, (x1 - x0) * k - (xu - x0) * k, bh);
      g.restore();
      rrect(g, x0, by, x1 - x0, bh, 9); outline(g, p, 1.8); g.stroke(); g.shadowBlur = 0;
      g.globalAlpha *= k;
      g.strokeStyle = p.line; g.lineWidth = 1.6; g.beginPath(); g.moveTo(xu, by); g.lineTo(xu, by + bh); g.stroke();
      text(g, b.usedText, (x0 + xu) / 2, by + bh / 2, p.ink, 14, 700, 'center', 'middle');
      text(g, b.leftText, (xu + x1) / 2, by + bh / 2, p.accent, 14, 700, 'center', 'middle');
      g.restore();
    }
  }
  limitRows.height = spec => Y0 + spec.rows.length * ROW_H + (spec.used ? ROW_H + 4 : 0) + (spec.bar ? 74 : 0) + 6;

  // ---------- small lab pieces ----------
  // a Bunsen burner with a pale blue flame; returns the y of the flame's tip
  function bunsen(g, p, cx, by, t, on) {
    g.save(); rrect(g, cx - 30, by - 10, 60, 10, 4); g.fillStyle = p.dark ? '#5a6884' : '#7d8797'; g.fill(); outline(g, p, 1.6); g.stroke();
    rrect(g, cx - 7, by - 62, 14, 54, 3); g.fillStyle = p.dark ? '#7a88a6' : '#aab3c0'; g.fill(); outline(g, p, 1.6); g.stroke(); g.restore();
    const top = by - 62;
    if (on > 0) {
      const fl = 1 + Math.sin(t * 9) * 0.05;
      g.save(); g.globalAlpha = on;
      g.beginPath(); g.moveTo(cx - 8, top); g.quadraticCurveTo(cx - 10, top - 26 * fl, cx, top - 46 * fl); g.quadraticCurveTo(cx + 10, top - 26 * fl, cx + 8, top); g.closePath();
      g.fillStyle = 'rgba(110,160,255,0.45)'; g.fill();
      g.beginPath(); g.moveTo(cx - 4.5, top); g.quadraticCurveTo(cx - 5, top - 13, cx, top - 22 * fl); g.quadraticCurveTo(cx + 5, top - 13, cx + 4.5, top); g.closePath();
      g.fillStyle = 'rgba(60,110,240,0.75)'; g.fill(); g.restore();
    }
    return top;
  }
  // a lump of rock: an uneven outline with speckles
  function rock(g, p, cx, cy, r, seed, col) {
    g.save(); g.beginPath();
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, rr = r * (0.82 + rnd(i % 14, seed) * 0.3) * (Math.abs(Math.sin(a)) > 0.7 && Math.sin(a) > 0 ? 0.78 : 1); const x = cx + Math.cos(a) * rr * 1.25, y = cy + Math.sin(a) * rr * 0.8; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath(); g.fillStyle = col || '#d9d2c1'; g.fill(); outline(g, p, 1.8); g.stroke(); g.shadowBlur = 0; g.clip();
    for (let i = 0; i < 26; i++) { g.fillStyle = rnd(i, seed + 5) > 0.5 ? 'rgba(120,108,90,0.55)' : 'rgba(255,255,255,0.6)'; circ(g, cx + (rnd(i, seed + 1) - 0.5) * r * 2.4, cy + (rnd(i, seed + 2) - 0.5) * r * 1.6, 1.2 + rnd(i, seed + 3) * 1.6); }
    g.restore();
  }
  // a vertical bar pair: theoretical (dashed, faint) and actual (solid)
  function barPair(g, p, x, base, hMax, bars, k) {
    const most = Math.max.apply(null, bars.map(b => b.v));
    bars.forEach((b, i) => {
      const bx = x + i * 74, h = hMax * b.v / most * (b.grow ? k : 1), w = 50;
      g.save(); g.globalAlpha = b.grow ? 1 : 0.35 + 0.65 * k;
      rrect(g, bx, base - h, w, h, 6);
      g.fillStyle = b.solid ? b.col : hexA(b.col, 0.18); g.fill();
      if (b.solid) { outline(g, p, 1.8); g.stroke(); } else { g.strokeStyle = p.line; g.lineWidth = 1.8; g.setLineDash([6, 4]); g.stroke(); }
      g.restore();
      g.save(); g.globalAlpha = b.grow ? k : 0.35 + 0.65 * k;
      text(g, b.val, bx + w / 2, base - h - 12, p.ink, 14, 700, 'center', 'middle');
      g.restore();
      text(g, b.lab, bx + w / 2, base + 16, p.dim, 13, 700, 'center', 'middle');
    });
  }

  // ---------- percentage yield: copper wire in silver nitrate ----------
  // spec: { theo, actual, theoText, actualText, pct }. f: 0 the wire in the solution · 1 silver grows, the solution turns
  // blue · 2 the silver, dried on filter paper, on the balance · 3 theoretical and actual yield side by side
  function yieldLab(g, W, H, spec, f, t) {
    const p = pal(); bg(g, W, H, p);
    const k1 = ease(seg(f, 0, 1)), k2 = ease(seg(f, 1, 2)), k3 = ease(seg(f, 2, 3));
    const bx = 40, by = 74, bw = 200, bh = 210, surf = by + 44, ccx = bx + bw / 2;
    const liq = { col: k1 > 0 ? A.mix('#cfe0ee', '#3f8fdc', k1 * 0.85) : '#cfe0ee', a: 0.32 + 0.2 * k1 };
    // the coil: back halves first, the solution over them, then the front halves and the silver
    const turns = 6, top = surf + 30, bot = by + bh - 26, rx = 30, ry = 8;
    const coil = front => {
      g.save(); g.strokeStyle = front ? '#c8743f' : '#8a4a26'; g.lineWidth = 4; g.lineCap = 'round';
      for (let i = 0; i < turns; i++) {
        const y = top + (bot - top) * (i + 0.5) / turns;
        g.beginPath(); g.ellipse(ccx, y, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : 2 * Math.PI); g.stroke();
      }
      g.restore();
    };
    beaker(g, p, bx, by, bw, bh, surf, liq, { inside: () => {
      coil(false);
    } });
    // the wire up to the glass rod across the top
    g.save(); g.strokeStyle = '#c8743f'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(ccx + rx, top + (bot - top) * 0.5 / turns); g.lineTo(ccx + 6, by - 12); g.stroke(); g.restore();
    g.save(); rrect(g, bx - 18, by - 18, bw + 36, 8, 4); g.fillStyle = p.dark ? 'rgba(190,210,245,0.35)' : 'rgba(222,232,244,0.95)'; g.fill(); outline(g, p, 1.6); g.stroke(); g.restore();
    coil(true);
    // silver crystals growing along the front of the coil
    if (k1 > 0) {
      for (let i = 0; i < 46; i++) {
        const tu = rnd(i, 7), y0 = top + (bot - top) * Math.floor(tu * turns + 0.5) / turns + (rnd(i, 8) - 0.5) * 6, a = rnd(i, 9) * Math.PI;
        const x0 = ccx + Math.cos(a) * rx, yy = y0 + Math.sin(a) * ry, len = (5 + rnd(i, 10) * 11) * k1;
        g.save(); g.strokeStyle = p.dark ? '#dfe5ee' : '#9aa3b0'; g.lineWidth = 1.6; g.lineCap = 'round';
        for (let j = 0; j < 3; j++) { const ang = -Math.PI / 2 + (rnd(i, 11 + j) - 0.5) * 2.6; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 + Math.cos(ang) * len, yy + Math.sin(ang) * len); g.stroke(); }
        g.restore();
      }
    }
    text(g, 'Cu wire in AgNO₃(aq)', ccx, H - 14, p.dim, 13, 600, 'center', 'middle');
    // the balance, and the silver on filter paper dropping onto it
    const cx = 392, bench = H - 34, pan = balance(g, p, cx, bench, 190, (spec.actual * k2).toFixed(2) + ' g');
    if (k2 > 0) {
      const y = lerp(pan - 60, pan, k2);
      g.save(); g.globalAlpha = Math.min(1, k2 * 3);
      g.beginPath(); g.ellipse(cx, y - 2, 58, 6, 0, 0, Math.PI * 2); g.fillStyle = p.dark ? '#e8ecf3' : '#ffffff'; g.fill(); outline(g, p, 1.4); g.stroke();
      g.beginPath(); g.moveTo(cx - 34, y - 4); g.quadraticCurveTo(cx - 18, y - 20, cx, y - 22); g.quadraticCurveTo(cx + 18, y - 20, cx + 34, y - 4); g.closePath();
      g.fillStyle = '#a7afba'; g.fill(); outline(g, p, 1.4); g.stroke(); g.clip();
      for (let i = 0; i < 40; i++) { g.fillStyle = rnd(i, 3) > 0.5 ? '#e6eaf0' : '#7d8692'; circ(g, cx - 32 + rnd(i, 4) * 64, y - 4 - rnd(i, 5) * 18, 1.2 + rnd(i, 6)); }
      g.restore();
    }
    text(g, 'Ag, dried', cx, H - 14, p.dim, 13, 600, 'center', 'middle');
    // theoretical and actual yield
    const base = H - 52;
    g.save(); g.globalAlpha = k3; barPair(g, p, 560, base, 170, [
      { v: spec.theo, val: spec.theoText, lab: 'theoretical', col: '#9aa3b0' },
      { v: spec.actual, val: spec.actualText, lab: 'actual', col: '#b8c0cb', solid: true, grow: true }], k3);
    text(g, spec.pct, 622, 70, p.accent, 26, 700, 'center', 'middle');
    g.restore();
  }

  // ---------- percentage purity: a limestone sample ----------
  // spec: { sample, sampleText, pure, pureText, otherText, gasText, pct }. f: 0 the sample on the balance · 1 heated: CO₂
  // leaves · 2 the sample as a bar: the CaCO₃ part and the rest
  function purity(g, W, H, spec, f, t) {
    const p = pal(); bg(g, W, H, p);
    const k1 = ease(seg(f, 0, 1)), k2 = ease(seg(f, 1, 2));
    const bench = H - 34;
    // the balance, with the sample on it until it moves to the flame
    const pan = balance(g, p, 140, bench, 190, f < 0.5 ? spec.sampleText : '0.0 g');
    // the burner, a tripod with a gauze, and the sample on it
    const bcx = 380, flameOn = clamp((f - 0.3) / 0.3, 0, 1), ftop = bunsen(g, p, bcx, bench, t, flameOn);
    const gy = ftop - 34;
    g.save(); g.strokeStyle = p.dark ? '#9aa6c2' : '#4b5363'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(bcx - 54, bench); g.lineTo(bcx - 46, gy); g.moveTo(bcx + 54, bench); g.lineTo(bcx + 46, gy); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(bcx - 58, gy); g.lineTo(bcx + 58, gy); g.stroke(); g.restore();
    const mv = ease(clamp(f / 0.45, 0, 1)), rx = lerp(140, bcx, mv), ry = lerp(pan - 20, gy - 18, mv) - Math.sin(Math.PI * mv) * 40;
    rock(g, p, rx, ry, 24, 3);
    // CO₂ leaving while it heats
    if (f > 0.4) {
      const on = clamp((f - 0.4) / 0.3, 0, 1);
      // a loose plume: each CO₂ drifts up and outward from the sample, fading as it goes
      for (let i = 0; i < 5; i++) {
        const u = ((t * 0.22 + i / 5) % 1), side = i % 2 ? 1 : -1;
        const x = bcx + side * (14 + rnd(i, 2) * 30) * (0.4 + u) + Math.sin(t * 1.3 + i) * 6, y = gy - 46 - u * 150;
        g.save(); g.globalAlpha = on * Math.min(1, (1 - u) * 1.6) * (f < 2 ? 1 : 0.5);
        g.translate(x, y); g.rotate(Math.sin(t * 0.8 + i * 2) * 0.5);
        atomSphere(g, p, 'O', -18, 0, 0.85); atomSphere(g, p, 'O', 18, 0, 0.85); atomSphere(g, p, 'C', 0, 0, 0.85);
        g.restore();
      }
      g.save(); g.globalAlpha = on; text(g, spec.gasText, bcx - 84, gy - 118, p.ink, 15, 700, 'right', 'middle'); g.restore();
    }
    text(g, 'sample', 140, H - 14, p.dim, 13, 600, 'center', 'middle');
    // the sample as a bar: CaCO₃ and the other minerals
    if (k2 > 0) {
      const x = 560, w = 70, top = 40, hh = H - 74 - top, hp = hh * spec.pure / spec.sample;
      g.save(); g.globalAlpha = k2;
      rrect(g, x, top, w, hh, 8); g.fillStyle = '#b8a98d'; g.fill(); g.save(); g.clip();
      g.fillStyle = '#f2eee4'; g.fillRect(x, top + hh - hp * k2, w, hp * k2); g.restore();
      rrect(g, x, top, w, hh, 8); outline(g, p, 1.8); g.stroke(); g.shadowBlur = 0;
      g.strokeStyle = p.line; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, top + hh - hp); g.lineTo(x + w, top + hh - hp); g.stroke();
      text(g, spec.pureText, x + w + 12, top + hh - hp / 2, p.ink, 14, 700, 'left', 'middle');
      text(g, spec.otherText, x + w + 12, top + (hh - hp) / 2, p.dim, 13, 700, 'left', 'middle');
      text(g, spec.pct, x + w / 2, top + hh - hp / 2, '#1d2433', 18, 700, 'center', 'middle');
      text(g, spec.sampleText + ' sample', x + w / 2, H - 14, p.dim, 13, 700, 'center', 'middle');
      g.restore();
    }
  }

  // ---------- putting it together: marble chips in HCl on a balance ----------
  // spec: { start, end, answers: [[label, value] × 3] }. f: 0 the chips go in · 1 they fizz for 5 minutes and the reading
  // drops · 2, 3, 4 the answers A, B, C fill in beside the picture. The bubbles stop once the stopwatch reads 5:00.
  function marble(g, W, H, spec, f, t) {
    const p = pal(); bg(g, W, H, p);
    const k1 = seg(f, 0, 1), bench = H - 34, cx = 190;
    const reading = lerp(spec.start, spec.end, ease(k1));
    const pan = balance(g, p, cx, bench, 240, reading.toFixed(2) + ' g');
    const bw = 140, bh = 150, bx = cx - bw / 2, byy = pan - bh, surf = byy + 46, floor = pan - 8;
    const fizz = f > 0.02 && f < 1 ? 1 : 0, tt = fizz ? t : 0;
    beaker(g, p, bx, byy, bw, bh, surf, { col: '#cfe0ee', a: 0.32 }, { inside: () => {
      // marble chips on the bottom, a little smaller as they react
      const sh = 1 - 0.22 * ease(k1);
      [[-40, 0, 13], [-14, -3, 15], [14, 0, 12], [38, -2, 14], [-26, -18, 11], [4, -20, 12], [28, -19, 10]].forEach(([dx, dy, r], i) => {
        rock(g, p, cx + dx, floor - 12 + dy, r * sh, 20 + i, '#eeece6');
      });
      // bubbles of CO₂ rising off the chips
      for (let i = 0; i < 22; i++) {
        const u = ((tt * (0.5 + rnd(i, 2) * 0.4) + rnd(i, 3)) % 1), x = cx + (rnd(i, 4) - 0.5) * 100 + Math.sin(tt * 3 + i) * 2;
        const y = floor - 22 - u * (floor - 22 - surf);
        g.save(); g.globalAlpha = (fizz ? 1 : 0.5) * (0.35 + 0.65 * (1 - u)); g.strokeStyle = p.dark ? '#cfe3ff' : '#5b6474'; g.lineWidth = 1.2;
        g.beginPath(); g.arc(x, y, 2 + rnd(i, 5) * 2.5, 0, Math.PI * 2); g.stroke(); g.restore();
      }
    } });
    // a stopwatch beside it
    (function () {
      const sx = 380, sy = 120, r = 34, secs = Math.round(300 * ease(k1)), mm = Math.floor(secs / 60), ss = secs % 60;
      g.save(); rrect(g, sx - 7, sy - r - 12, 14, 9, 2); g.fillStyle = p.dark ? '#5a6884' : '#aab3c0'; g.fill(); outline(g, p, 1.5); g.stroke();
      g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fillStyle = p.dark ? '#141f38' : '#ffffff'; g.fill(); outline(g, p, 2); g.stroke();
      const a = -Math.PI / 2 + Math.PI * 2 * (secs % 60) / 60;
      g.strokeStyle = p.dark ? '#ff6b86' : '#c8233f'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a) * r * 0.75, sy + Math.sin(a) * r * 0.75); g.stroke();
      g.restore();
      text(g, mm + ':' + String(ss).padStart(2, '0'), sx, sy + r + 18, p.ink, 15, 700, 'center', 'middle');
    })();
    text(g, 'CaCO₃ chips in HCl(aq)', cx, H - 12, p.dim, 13, 600, 'center', 'middle');
    // the answers fill in on the right
    const x = 470, w = W - x - 20, h = 62;
    spec.answers.forEach(([lab, val], i) => {
      const y = 36 + i * (h + 18), on = ease(seg(f, i + 1, i + 2));
      g.save(); rrect(g, x, y, w, h, 12);
      g.fillStyle = on > 0.5 ? (p.dark ? '#141f38' : '#ffffff') : (p.dark ? '#0e1630' : '#f4f6f9'); g.fill();
      g.strokeStyle = on > 0.5 ? p.line : hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.25); g.lineWidth = on > 0.5 ? 2 : 1.4; g.stroke(); g.restore();
      text(g, lab, x + 14, y + 18, p.dim, 12.5, 700, 'left', 'middle');
      g.save(); g.globalAlpha = on; text(g, val, x + 14, y + 42, p.ink, 18, 700, 'left', 'middle'); g.restore();
    });
  }

  global.StDraw3 = { h2o2, limitRows, yieldLab, purity, marble };
})(window);
