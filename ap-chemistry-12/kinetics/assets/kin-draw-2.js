/* KinDraw, Parts 1.2 to 1.4 (guide-1.html): the six factors at both scales, collisions up close and in a crowd,
   the energy diagrams (PE, ΔH, the KE curve, Ea, the two side by side), and the mechanism pictures.
   Adds to window.KinDraw (kin-draw.js loads first). Scenes are 520 wide; particle worlds from KinLab (kin-lab.js). */
(function (global) {
  'use strict';
  const A = global.AbDraw, SD = global.StDraw, KC = global.KinChem, KL = global.KinLab, D = global.KinDraw;
  const { ring, rrect, hexA, ease, clamp, rnd, circ } = A;
  const { pal, bg, text, sphere, molecule, flashAt, tapAt, bubbles, chips, ribbon, lerp, seg } = D;

  // ---------- particle worlds, drawn ----------
  const KIND_COL = p => ({ H3O: A.C.acid, HCO3: A.C.anion, H2O2: '#9fd3f0', A: '#4a9be8', B: '#f0a640', C: '#62c27a' });
  function drawWorld(g, p, W, ox, oy, w, h, o) {
    o = o || {};
    g.save(); rrect(g, ox, oy, w, h, 10); g.fillStyle = p.dark ? '#101c34' : '#eef6fc'; g.fill(); g.clip();
    if (o.wall) { g.fillStyle = p.dark ? '#26314d' : '#cfd6e2'; g.fillRect(ox + o.wall, oy, w - o.wall, h); g.fillStyle = p.dark ? '#5b6a8f' : '#8d97aa'; g.fillRect(ox + o.wall, oy, 5, h); }
    if (o.floor) { g.fillStyle = hexA(p.dark ? '#a9c6f2' : '#1d2433', 0.18); g.fillRect(ox, oy + h - 5, w, 5); }
    W.solids.forEach(q => {   // a solid particle that has reacted shrinks away over 0.3 s
      const k = q.gone ? 1 - (W.t - q.goneAt) / 0.3 : 1;
      if (k > 0) sphere(g, p, ox + q.x, oy + q.y, q.r * k, q.col || p.solid);
    });
    const cols = KIND_COL(p);
    W.ps.forEach(q => {
      if (D.MOL[q.kind]) molecule(g, p, ox + q.x, oy + q.y, q.kind, q.ang);
      else sphere(g, p, ox + q.x, oy + q.y, q.r, cols[q.kind] || p.solid, o.labels ? o.labels[q.kind] : null);
    });
    W.flashes.forEach(f => f.eff || o.allFlash ? flashAt(g, ox + f.x, oy + f.y, 1 - f.age / 0.5, f.small ? 10 : 20) : tapAt(g, p, ox + f.x, oy + f.y, 1 - f.age / 0.5, 6));
    g.restore();
    g.save(); g.strokeStyle = p.line; g.lineWidth = 1.6; rrect(g, ox, oy, w, h, 10); g.stroke(); g.restore();
  }

  // ---------- Part 1.2: the six factors, a demo (top) above the same thing as particles (bottom) ----------
  const WW = 222, WH = 112, WY = 196, WX = [19, 279];
  const row = (n, y, r, x0, dx, col) => Array.from({ length: n }, (_, i) => ({ x: x0 + i * dx, y, r, col }));
  // the two particle windows of each factor: build(side) makes the world; rule its effective hits; say the counter
  // a product gas leaving: it floats straight up and out of the window (KinLab moves it; it hits nothing)
  const rising = (kind, x, y, n) => ({ kind, r: KL.R[kind], x, y, vx: ((n * 0.754877666) % 1 - 0.5) * 16, vy: -34, ang: (n % 7) * 0.45, spin: 1.2, rise: true, born: 0 });
  // about one hit in seven reacts, the same hits every run (a golden-ratio sequence, counted per world)
  const reacts = (W, share) => { W.k = (W.k || 0) + 1; return (W.k * 0.6180339887) % 1 < share; };
  // the two particle windows of each factor: build(side) makes the world; rule makes the effective hits react;
  // key: what each particle is, drawn under the windows (in place of a counter: the class watches the reaction)
  const FACT = {
    surface: {
      build: k => KL.world({ w: WW, h: WH, seed: 5, gap: 10,
        solids: !k ? [].concat(...[0, 1, 2, 3].map(j => row(5, WH - 10 - j * 14, 7, WW / 2 - 28, 14)))
          // the powder: the same 20 CaCO₃ particles as single grains, spread through the acid (a jittered grid)
          : Array.from({ length: 20 }, (_, i) => ({ x: 18 + (i % 7) * 31 + ((i * 37) % 11) - 5, y: 22 + Math.floor(i / 7) * 34 + ((i * 53) % 13) - 6, r: 7 })),
        groups: [{ kind: 'H3O', n: 9, speed: 70 }] }),
      // a hit that reacts: that CaCO₃ particle leaves the solid and a CO₂ molecule floats up and out
      rule: { pairs: false, solid: (W, a, q) => {
        if (!reacts(W, 0.15)) return false;
        q.gone = true; q.goneAt = W.t; W.ps.push(rising('CO2', q.x, q.y - q.r, W.k));
        return true;
      } },
      key: [['H3O', 'H₃O⁺'], ['solid', 'CaCO₃'], ['CO2', 'CO₂']]
    },
    temp: {
      build: k => KL.world({ w: WW, h: WH, seed: 8, groups: [{ kind: 'H3O', n: 6, sig: k ? 52 : 32 }, { kind: 'HCO3', n: 6, sig: k ? 52 : 32 }] }),
      // H₃O⁺ meets HCO₃⁻ hard enough: they react; one becomes H₂O, the other a CO₂ that floats out
      rule: { pair: (W, a, c, vn) => {
        const ok = ((a.kind === 'H3O' && c.kind === 'HCO3') || (a.kind === 'HCO3' && c.kind === 'H3O')) && vn > 125;
        if (ok) { W.n = (W.n || 0) + 1; Object.assign(a, { kind: 'H2O', r: KL.R.H2O, born: W.t }); Object.assign(c, rising('CO2', c.x, c.y, W.n), { born: W.t }); }
        return ok;
      } },
      key: [['H3O', 'H₃O⁺'], ['HCO3', 'HCO₃⁻'], ['CO2', 'CO₂'], ['H2O', 'H₂O']]
    },
    pressure: {
      build: k => KL.world({ w: k ? WW / 2 : WW, h: WH, seed: 3, groups: [{ kind: 'H2', n: 5, sig: 46 }, { kind: 'I2', n: 5, sig: 46 }] }),
      // H₂ meets I₂ hard enough: they react to make two HI
      rule: k => ({ wall: k ? WW / 2 : WW, pair: (W, a, c, vn) => {
        const ok = ((a.kind === 'H2' && c.kind === 'I2') || (a.kind === 'I2' && c.kind === 'H2')) && vn > PRESS_VN;
        if (ok) { a.kind = c.kind = 'HI'; a.r = c.r = KL.R.HI; a.born = c.born = W.t; }
        return ok;
      } }), wall: k => k ? WW / 2 : 0,
      key: [['H2', 'H₂'], ['I2', 'I₂'], ['HI', 'HI']]
    },
    conc: {
      build: k => KL.world({ w: WW, h: WH, seed: 4, solids: row(16, WH - 7, 7, 7, 13.9, null), groups: [{ kind: 'H3O', n: k ? 12 : 3, speed: 70 }] }),
      // a hit that reacts (about one in three): that Mg atom leaves the metal and an H₂ molecule floats up and out
      rule: { pairs: false, solid: (W, a, q) => {
        if (!reacts(W, 0.3)) return false;
        q.gone = true; q.goneAt = W.t; W.ps.push(rising('H2', q.x, q.y - q.r, W.k));
        return true;
      } }, metal: true,
      key: [['H3O', 'H₃O⁺'], ['metal', 'Mg'], ['H2', 'H₂']]
    },
    cat: {
      build: k => KL.world({ w: WW, h: WH, seed: 6, solids: k ? row(16, WH - 7, 7, 7, 13.9, '#3a3f47') : [], groups: [{ kind: 'H2O2', n: 8, speed: 60 }] }),
      // H₂O₂ that hits the MnO₂ breaks down to H₂O; every second one also lets go of an O₂, which floats out
      // (2 H₂O₂ → 2 H₂O + O₂). The MnO₂ is left as it was. Without it, none break down in the picture.
      rule: k => ({ pairs: false, solid: (W, a, q) => {
        if (!k || a.kind !== 'H2O2') return false;
        Object.assign(a, { kind: 'H2O', r: KL.R.H2O, born: W.t });
        W.k = (W.k || 0) + 1; if (W.k % 2 === 0) W.ps.push(Object.assign(rising('O2', a.x, a.y, W.k), { born: W.t }));
        return true;
      } }), floor: k => !k,
      key: [['H2O2', 'H₂O₂'], ['mno2', 'MnO₂'], ['H2O', 'H₂O'], ['O2', 'O₂']]
    }
  };
  const PRESS_VN = 3.2 * KL.SIG;   // H₂ + I₂ in the syringes: about one H₂–I₂ collision in thirteen is hard enough
  // st: { L, R } worlds (made here); u: seconds since Start (null: not started)
  function factorMicro(g, p, key, st, u) {
    const F = FACT[key], v = u == null ? 0 : u;
    [0, 1].forEach(k => {
      const name = k ? 'R' : 'L', rule = typeof F.rule === 'function' ? F.rule(k) : F.rule;
      st[name] = KL.runTo(st[name], Math.min(v, 30), rule, () => F.build(k));
      const W = st[name];
      if (F.metal) W.solids.forEach(q => { q.col = p.metal; });
      drawWorld(g, p, W, WX[k], WY, WW, WH, { wall: F.wall ? F.wall(k) : 0, floor: F.floor ? F.floor(k) : false, allFlash: key === 'cat' });
    });
    // a key under the two windows, in place of a counter: what each particle is
    if (F.key) F.key.forEach(([kind, lab], i) => {
      const x = 260 + (i - (F.key.length - 1) / 2) * 110, y = WY + WH + 18;
      const solidCol = { solid: p.solid, metal: p.metal, mno2: '#3a3f47' }[kind];
      if (solidCol) sphere(g, p, x - 26, y - 4, 6, solidCol);
      else if (D.MOL[kind]) molecule(g, p, x - 34, y - 4, kind, 0, 0.9);
      else sphere(g, p, x - 26, y - 4, 5.5, KIND_COL(p)[kind]);
      text(g, lab, x - 12, y, p.ink, 12.5, 700, 'left');
    });
    text(g, 'particles drawn larger', 500, WY - 8, p.dim, 10, 500, 'right');
  }
  // the zoom lines from a demo down to its particle window
  function zoom(g, p, x, y) {
    g.save(); g.strokeStyle = hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.28); g.setLineDash([3, 4]); g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 50, WY - 2); g.moveTo(x, y); g.lineTo(x + 50, WY - 2); g.stroke(); g.restore();
  }
  const CX = [130, 390];
  // a clock under a demo: seconds of reaction; `done` once it has finished
  function clock(g, p, x, y, s, done) { text(g, done != null && s >= done ? 'finished at ' + done + ' s' : Math.floor(s) + ' s', x, y, done != null && s >= done ? p.cat : p.ink, 12.5, 700, 'center'); }

  // a scallop shell (CaCO₃), hinge at (x, y), lying on the bottom of a beaker: a ribbed fan with a scalloped rim and
  // two small ears at the hinge. k scales it (it shrinks a little as it reacts). Shell colours in both themes.
  function shell(g, x, y, k) {
    const R = 34 * k, N = 9, a0 = Math.PI * 1.13, a1 = Math.PI * 1.87, ry = 0.92;
    const at = (a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r * ry];
    const ang = i => a0 + (a1 - a0) * i / N;
    g.save(); g.lineJoin = 'round';
    // the ears, behind the fan
    g.fillStyle = '#e2c7a4'; g.strokeStyle = '#8a7660'; g.lineWidth = 1;
    [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + sd * R * 0.42, y - R * 0.06); g.lineTo(x + sd * R * 0.36, y - R * 0.3); g.lineTo(x, y - R * 0.22); g.closePath(); g.fill(); g.stroke(); });
    // the fan: one wedge per rib, light and darker in turn, each with a rounded bump on the rim
    const wedge = i => { const [sx, sy] = at(ang(i), R), [ex, ey] = at(ang(i + 1), R), [cx2, cy2] = at((ang(i) + ang(i + 1)) / 2, R * 1.13);
      g.beginPath(); g.moveTo(x, y); g.lineTo(sx, sy); g.quadraticCurveTo(cx2, cy2, ex, ey); g.closePath(); };
    for (let i = 0; i < N; i++) { wedge(i); g.fillStyle = i % 2 ? '#e8d0b1' : '#f6e9d5'; g.fill(); }
    // a warm tint near the hinge, fading out to the rim
    const gr = g.createRadialGradient(x, y, 0, x, y, R);
    gr.addColorStop(0, 'rgba(214,150,118,0.55)'); gr.addColorStop(0.55, 'rgba(214,150,118,0.12)'); gr.addColorStop(1, 'rgba(214,150,118,0)');
    for (let i = 0; i < N; i++) { wedge(i); g.fillStyle = gr; g.fill(); }
    // growth lines across the ribs
    g.strokeStyle = 'rgba(138,118,96,0.45)'; g.lineWidth = 0.8;
    [0.45, 0.66, 0.84].forEach(f => { g.beginPath(); for (let j = 0; j <= 24; j++) { const [px, py] = at(a0 + (a1 - a0) * j / 24, R * f); j ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); });
    // rib lines and the outline
    g.strokeStyle = '#8a7660'; g.lineWidth = 1;
    for (let i = 1; i < N; i++) { const [px, py] = at(ang(i), R); g.beginPath(); g.moveTo(x, y); g.lineTo(px, py); g.stroke(); }
    g.beginPath(); g.moveTo(x, y);
    for (let i = 0; i < N; i++) { const [sx, sy] = at(ang(i), R), [ex, ey] = at(ang(i + 1), R), [cx2, cy2] = at((ang(i) + ang(i + 1)) / 2, R * 1.13); if (!i) g.lineTo(sx, sy); g.quadraticCurveTo(cx2, cy2, ex, ey); }
    g.closePath(); g.lineWidth = 1.3; g.stroke();
    g.restore();
  }
  // a sealed glass syringe lying on its side, tip to the left: capped tapered tip, glass barrel with graduation marks
  // (no numbers) and a shine, a flange at the open end, a ridged rubber stopper, and a rod with a thumb press. vol (0 to
  // 1) is how far out the stopper sits; the rod is the same length whatever the volume. fill: the gas colour.
  function syringe(g, p, x0, y, len, vol, fill) {
    const h = 20, pl = x0 + len * vol, ROD = 75, glass = p.dark ? 'rgba(170,200,240,0.10)' : 'rgba(170,198,228,0.20)';
    const rod = p.dark ? '#8d97aa' : '#c3cad6', rodEdge = p.dark ? '#5b6a8f' : '#7d889c';
    g.save(); g.lineJoin = 'round';
    // a soft shadow on the bench
    g.fillStyle = 'rgba(0,0,0,0.16)'; g.beginPath(); g.ellipse(x0 + (len + ROD) / 2, y + h + 9, (len + ROD) / 2 + 10, 4, 0, 0, Math.PI * 2); g.fill();
    // the tapered tip and its rubber cap (sealed)
    g.beginPath(); g.moveTo(x0, y - 8); g.lineTo(x0 - 11, y - 3.5); g.lineTo(x0 - 11, y + 3.5); g.lineTo(x0, y + 8); g.closePath();
    g.fillStyle = glass; g.fill(); g.strokeStyle = p.line; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = '#5d6676'; rrect(g, x0 - 19, y - 5.5, 9, 11, 2.5); g.fill(); g.strokeStyle = p.line; g.lineWidth = 1.2; g.stroke();
    // the barrel's glass, then the gas from the tip to the stopper
    g.fillStyle = glass; rrect(g, x0, y - h, len, 2 * h, 7); g.fill();
    if (pl > x0 + 3) {
      g.save(); rrect(g, x0, y - h, len, 2 * h, 7); g.clip();
      g.fillStyle = fill; g.fillRect(x0, y - h, pl - x0, 2 * h);
      const gr = g.createLinearGradient(0, y - h, 0, y + h); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.10)');
      g.fillStyle = gr; g.fillRect(x0, y - h, pl - x0, 2 * h); g.restore();
    }
    // graduation marks along the top, a longer one every fifth
    g.strokeStyle = hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.55); g.lineWidth = 1.1;
    for (let i = 1; i < 10; i++) { const tx = x0 + len * i / 10; g.beginPath(); g.moveTo(tx, y - h + 1); g.lineTo(tx, y - h + (i % 5 ? 6 : 10)); g.stroke(); }
    // the rubber stopper, with its ridges
    g.fillStyle = '#2b2f38'; rrect(g, pl, y - h + 1.5, 12, 2 * h - 3, 3); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 1.2; [4, 8].forEach(d => { g.beginPath(); g.moveTo(pl + d, y - h + 3); g.lineTo(pl + d, y + h - 3); g.stroke(); });
    // a shine along the glass, then the barrel's outline and the flange at its open end
    g.fillStyle = 'rgba(255,255,255,0.32)'; rrect(g, x0 + 8, y - h + 4, len - 20, 3, 1.5); g.fill();
    g.strokeStyle = p.line; g.lineWidth = 2; rrect(g, x0, y - h, len, 2 * h, 7); g.stroke();
    g.fillStyle = p.dark ? 'rgba(170,200,240,0.22)' : 'rgba(205,220,238,0.9)'; rrect(g, x0 + len - 3, y - h - 8, 7, 2 * h + 16, 3); g.fill(); g.lineWidth = 1.6; g.stroke();
    // the rod (out through the flange) and the thumb press
    const rx = pl + 12, re = pl + ROD;
    g.fillStyle = rod; g.fillRect(rx, y - 4, re - rx, 8); g.strokeStyle = rodEdge; g.lineWidth = 1; g.strokeRect(rx, y - 4, re - rx, 8);
    g.fillStyle = rod; rrect(g, re, y - h + 3, 7, 2 * h - 6, 3); g.fill(); g.strokeStyle = rodEdge; g.lineWidth = 1.2; g.stroke();
    g.restore();
  }
  function factorScene(g, W, H, key, u, st) {
    const p = pal(); bg(g, W, H, p);
    const v = u == null ? 0 : u, on = u != null, liq = { col: p.acidL, a: 0.55 };
    if (key === 'surface') {
      // the same mass of CaCO₃ in acid: one sea shell (it barely shrinks in 30 s) and powder (each grain is used up and
      // gone by about 18 s; the fizzing dies away with it)
      const POWDER_END = 18;
      [[0, 'one sea shell'], [1, 'powder']].forEach(([k, lab]) => {
        const bx = CX[k] - 66, bt = 22, bw = 132, bh = 110, surf = bt + 30;
        SD.beaker(g, p, bx, bt, bw, bh, surf, liq, { ticks: false, inside: () => {
          if (!k) {
            shell(g, bx + bw / 2, bt + bh - 7, 1 - 0.08 * clamp(v / 30, 0, 1));
            if (on) bubbles(g, p, v, { x0: bx + bw / 2 - 22, x1: bx + bw / 2 + 22, yBot: bt + bh - 30, ySurf: surf, speed: 36, rate: 3.6, seed: 11 });
          } else {
            g.save(); g.fillStyle = p.solid; g.strokeStyle = p.solidEdge; g.lineWidth = 1;
            for (let i = 0; i < 46; i++) {
              const end = 2 + rnd(i, 7) * (POWDER_END - 2), left = on ? clamp((end - v) / 1.5, 0, 1) : 1;   // each grain shrinks away by its own time
              if (left <= 0) continue;
              const x = bx + 12 + rnd(i, 4) * (bw - 24), y = bt + bh - 9 - rnd(i, 5) * 6;
              g.beginPath(); g.arc(x, y, (1.6 + rnd(i, 6) * 1.4) * left, 0, Math.PI * 2); g.fill();
            }
            g.restore();
            if (on) bubbles(g, p, v, { x0: bx + 14, x1: bx + bw - 14, yBot: bt + bh - 14, ySurf: surf, speed: 36, rate: 16, seed: 12, keep: born => clamp((POWDER_END - born) / (POWDER_END - 2), 0, 1) });
          }
        } });
        text(g, lab, CX[k], bt + bh + 20, p.ink, 13, 700, 'center');
        zoom(g, p, CX[k], bt + bh + 30);
      });
    } else if (key === 'temp') {
      // an Alka-Seltzer tablet in cold and warm water (typical class times: 80 s at 10 °C, 25 s at 40 °C); 12 s = 90 s
      const s = v / 12 * 90;
      [[0, '10 °C water', 80], [1, '40 °C water', 25]].forEach(([k, lab, done]) => {
        const bx = CX[k] - 66, bt = 26, bw = 132, bh = 104, surf = bt + 26, left = clamp(1 - s / done, 0, 1);
        SD.beaker(g, p, bx, bt, bw, bh, surf, { col: '#a8d4f2', a: 0.5 }, { ticks: false, inside: () => {
          D.tablet(g, bx + bw / 2, bt + bh - 16, 24 * Math.sqrt(left));   // a whole tablet, getting smaller
          if (on && left > 0) bubbles(g, p, v, { x0: bx + bw / 2 - 26, x1: bx + bw / 2 + 26, yBot: bt + bh - 14, ySurf: surf, speed: 40, rate: k ? 16 : 5, seed: 21 + k, keep: born => born / 12 * 90 < done ? 1 : 0 });
        } });
        text(g, lab, CX[k], bt + bh + 18, p.ink, 13, 700, 'center');
        clock(g, p, CX[k], bt - 17, on ? s : 0, done);
        zoom(g, p, CX[k], bt + bh + 28);
      });
    } else if (key === 'nature') {
      // Li, Na and K in water: the same reaction (2 M + 2 H₂O → 2 MOH + H₂), faster down the group
      [['Li', 0.8, 0], ['Na', 3.5, 1], ['K', 10, 2]].forEach(([m, rate, i]) => {
        const cx = 95 + i * 165, bx = cx - 52, bt = 26, bw = 104, bh = 84, surf = bt + 22;
        SD.beaker(g, p, bx, bt, bw, bh, surf, { col: '#a8d4f2', a: 0.45 }, { ticks: false });
        const dx = on ? Math.sin(v * (1 + i * 1.6) + i) * (8 + i * 12) : 0, mx = cx + dx;
        if (on) bubbles(g, p, v, { x0: mx - 8, x1: mx + 8, yBot: surf + 6, ySurf: surf - 26, speed: 26, rate: rate, seed: 31 + i, size: 0.8 });
        g.save(); g.fillStyle = p.metal; g.strokeStyle = p.line; g.lineWidth = 1; rrect(g, mx - 9, surf - 5, 18, 8, 3); g.fill(); g.stroke(); g.restore();
        if (m === 'K' && on) {   // K catches fire: a lilac flame
          g.save(); for (let j = 0; j < 3; j++) { const h = 22 + Math.sin(v * 13 + j * 2) * 6; g.globalAlpha = 0.55 - j * 0.12; g.fillStyle = j ? '#c9a4ff' : '#9b6bff';
            g.beginPath(); g.moveTo(mx - 9 + j * 2, surf - 4); g.quadraticCurveTo(mx - 6, surf - h * 0.6, mx, surf - h); g.quadraticCurveTo(mx + 6, surf - h * 0.6, mx + 9 - j * 2, surf - 4); g.closePath(); g.fill(); } g.restore();
        }
        text(g, m, cx, bt + bh + 22, p.ink, 15, 700, 'center');
        // the atom: its outer electron, farther from the nucleus in each one
        const ay = 236, shells = i + 2, R0 = 9, dr = 10;   // the atoms sit lower, leaving room for Start above them
        g.save(); g.fillStyle = p.dark ? '#cfd8f2' : '#3a3f47'; circ(g, cx, ay, 7); g.restore();
        for (let sh = 1; sh <= shells; sh++) ring(g, cx, ay, R0 + sh * dr * 0.85, hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.25), 1);
        const Ro = R0 + shells * dr * 0.85, a = v * (1.4 - i * 0.3) + i;
        g.save(); g.fillStyle = p.accent; circ(g, cx + Math.cos(a) * Ro, ay + Math.sin(a) * Ro, 4); g.restore();
        g.save(); g.strokeStyle = p.accent; g.setLineDash([3, 3]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx, ay); g.lineTo(cx + Math.cos(a) * Ro, ay + Math.sin(a) * Ro); g.stroke(); g.restore();
      });
      text(g, 'outer electron farther from the nucleus →', W / 2, 308, p.dim, 12, 600, 'center');
    } else if (key === 'pressure') {
      // the same H₂ and violet I₂ in a sealed syringe at 100 mL and pushed in to 50 mL. The violet fades as the I₂ is
      // used up: slowly in the 100 mL syringe, and within about 10 s in the 50 mL one (it starts darker: the same gas
      // in half the room)
      [0, 1].forEach(k => {
        const len = 130, x0 = CX[k] - 97, y = 64, vol = k ? 0.5 : 1;
        const iodine = on ? Math.exp(-Math.min(v, 30) / (k ? 3.5 : 30)) : 1;
        syringe(g, p, x0, y, len, vol, hexA('#8a4fc8', (k ? 0.78 : 0.42) * iodine));
        text(g, k ? '50 mL' : '100 mL', CX[k], y + 50, p.ink, 13, 700, 'center');
        // a bar under each syringe: the I₂ left, emptying as it is used up (the colour alone is hard to compare,
        // since the 50 mL syringe starts darker)
        const bw = 92, bx = CX[k] - bw / 2 + 18, by = y + 60;
        text(g, 'I₂ left', bx - 7, by + 7.5, p.dim, 11, 700, 'right');
        g.save(); g.fillStyle = p.dark ? 'rgba(255,255,255,0.06)' : 'rgba(29,36,51,0.06)'; rrect(g, bx, by, bw, 9, 4.5); g.fill();
        if (iodine > 0.01) { g.fillStyle = '#8a4fc8'; rrect(g, bx, by, Math.max(9, bw * iodine), 9, 4.5); g.fill(); }
        g.strokeStyle = p.line; g.lineWidth = 1.2; rrect(g, bx, by, bw, 9, 4.5); g.stroke(); g.restore();
        zoom(g, p, CX[k], y + 76);
      });
    } else if (key === 'conc') {
      // Mg ribbon in 0.50 M and 2.0 M HCl (typical class times: 120 s and 30 s); 12 s = 140 s
      const s = v / 12 * 140;
      [[0, '0.50 M HCl', 120, 3], [1, '2.0 M HCl', 30, 14]].forEach(([k, lab, done, rate]) => {
        const bx = CX[k] - 66, bt = 26, bw = 132, bh = 104, surf = bt + 28, left = clamp(1 - s / done, 0, 1);
        SD.beaker(g, p, bx, bt, bw, bh, surf, liq, { ticks: false, inside: () => {
          ribbon(g, p, bx + bw / 2, bt + bh - 8, 70, on ? left : 1);
          if (on && left > 0) bubbles(g, p, v, { x0: bx + bw / 2 - 34, x1: bx + bw / 2 + 34, yBot: bt + bh - 14, ySurf: surf, speed: 40, rate, seed: 41 + k, keep: born => born / 12 * 140 < done ? 1 : 0 });
        } });
        text(g, lab, CX[k], bt + bh + 18, p.ink, 13, 700, 'center');
        clock(g, p, CX[k], bt - 17, on ? s : 0, done);
        zoom(g, p, CX[k], bt + bh + 28);
      });
    } else if (key === 'cat') {
      // 3% H₂O₂, then the same with a pinch of MnO₂: a glowing splint held over it relights
      [[0, 'H₂O₂', 0.6], [1, 'H₂O₂ + MnO₂', 22]].forEach(([k, lab, rate]) => {
        const bx = CX[k] - 52, bt = 46, bw = 104, bh = 96, surf = bt + 30;
        SD.beaker(g, p, bx, bt, bw, bh, surf, { col: '#cfe8f7', a: 0.45 }, { ticks: false, inside: () => {
          if (k) { g.save(); g.fillStyle = '#2b2f38'; for (let i = 0; i < 40; i++) circ(g, bx + 10 + rnd(i, 51) * (bw - 20), bt + bh - 9 - rnd(i, 52) * 5, 1.4 + rnd(i, 53)); g.restore(); }
          if (on) bubbles(g, p, v, { x0: bx + 10, x1: bx + bw - 10, yBot: bt + bh - 12, ySurf: surf, speed: k ? 60 : 30, rate, seed: 61 + k });
        } });
        // the splint: glowing tip, then a flame once enough O₂ comes off
        const sx = CX[k] + 14, sy = bt - 12, flame = k && on ? ease(seg(v, 2, 3)) : 0;
        g.save(); g.strokeStyle = '#c8a774'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx + 40, sy - 26); g.lineTo(sx, sy); g.stroke();
        g.fillStyle = '#ff6a2a'; g.shadowColor = '#ff8a3a'; g.shadowBlur = 8; circ(g, sx, sy, 3); g.restore();
        if (flame > 0) { g.save(); g.globalAlpha = flame; g.fillStyle = '#ffb000'; g.beginPath(); g.moveTo(sx - 5, sy); g.quadraticCurveTo(sx - 6, sy - 14, sx - 2, sy - 22 - Math.sin(v * 12) * 3); g.quadraticCurveTo(sx + 6, sy - 12, sx + 5, sy); g.closePath(); g.fill(); g.restore(); }
        text(g, lab, CX[k], bt + bh + 20, p.ink, 13, 700, 'center');
        zoom(g, p, CX[k], bt + bh + 30);
      });
    }
    if (key !== 'nature') factorMicro(g, p, key, st, u);
  }

  // the nature of the reactants: one electron moves, or many bonds break
  function bondsScene(g, W, H, t) {
    const p = pal(); bg(g, W, H, p);
    const cy = 130, a = (t % 3) / 3;
    // Fe²⁺ + Ce⁴⁺ → Fe³⁺ + Ce³⁺
    sphere(g, p, 70, cy, 22, A.C.cation, a > 0.5 ? 'Fe³⁺' : 'Fe²⁺'); sphere(g, p, 170, cy, 26, A.C.cation, a > 0.5 ? 'Ce³⁺' : 'Ce⁴⁺');
    const ex = lerp(70, 170, ease(seg(a, 0.2, 0.5)));
    g.save(); g.fillStyle = p.accent; circ(g, ex, cy - 34 - Math.sin(ease(seg(a, 0.2, 0.5)) * Math.PI) * 18, 5); g.restore();
    text(g, 'one electron moves', 120, 245, p.ink, 14, 700, 'center'); text(g, 'fast at room temperature', 120, 263, p.dim, 12, 600, 'center');
    // C₃H₈ + 5 O₂: ten bonds in propane, five in the oxygen
    const px = 380, C = [[px - 40, cy], [px, cy - 14], [px + 40, cy]];
    g.save(); g.strokeStyle = p.line; g.lineWidth = 2;
    C.forEach(([x, y], i) => { if (i) { g.beginPath(); g.moveTo(C[i - 1][0], C[i - 1][1]); g.lineTo(x, y); g.stroke(); } });
    const Hs = [];
    C.forEach(([x, y], i) => { const n = i === 1 ? 2 : 3; for (let j = 0; j < n; j++) { const ang = i === 1 ? (j ? -2.0 : -1.1) : (i === 0 ? [Math.PI, 2.3, -2.3][j] : [0, 0.85, -0.85][j]); const hx = x + Math.cos(ang) * 26, hy = y + Math.sin(ang) * 26 + (i === 1 ? 0 : 0); Hs.push([hx, hy]); g.beginPath(); g.moveTo(x, y); g.lineTo(hx, hy); g.stroke(); } });
    g.restore();
    Hs.forEach(([x, y]) => sphere(g, p, x, y, 7, '#f4f6f8')); C.forEach(([x, y]) => sphere(g, p, x, y, 11, '#3a3f47'));
    for (let i = 0; i < 5; i++) molecule(g, p, px - 80 + i * 40, cy + 62, 'O2', 0);
    text(g, '10 bonds + 5 bonds to break', px, 245, p.ink, 14, 700, 'center'); text(g, 'very slow at room temperature', px, 263, p.dim, 12, 600, 'center');
    text(g, 'C₃H₈', px, cy - 50, p.dim, 12, 600, 'center'); text(g, '5 O₂', px, cy + 86, p.dim, 12, 600, 'center');
  }

  // ---------- Part 1.2: correct orientation: three reactions colliding at the same moment ----------
  // Each row: a molecule from the left meets one from the right. Lined up, the right atoms touch, there is a flash and
  // the products fly apart; not lined up, the same molecules meet the wrong way round and bounce apart. Atoms are
  // [element, dx, dy] from the molecule's centre (picture units, before the 1.55 scale).
  const ORIENT = [
    { eq: 'H₂ + I₂ → 2 HI',
      A: { ok: [['H', 0, -5], ['H', 0, 5]], bad: [['H', -5, 0], ['H', 5, 0]], gap: 7 },
      B: { at: [['I', 0, -8], ['I', 0, 8]], gap: 11 },
      P: [{ at: [['H', -6, 0], ['I', 7, 0]], to: [12, -34] }, { at: [['H', -6, 0], ['I', 7, 0]], to: [12, 34] }] },
    { eq: 'NO + O₃ → NO₂ + O₂',
      A: { ok: [['O', -6, 0], ['N', 6, 0]], bad: [['N', -6, 0], ['O', 6, 0]], gap: 13 },
      B: { at: [['O', -10, 4], ['O', 0, -3], ['O', 10, 4]], gap: 18 },
      P: [{ at: [['O', -9, 5], ['N', 0, -1], ['O', 9, 5]], to: [-70, -22] }, { at: [['O', -5, 0], ['O', 5, 0]], to: [80, 22] }] },
    { eq: 'CO + NO₂ → CO₂ + NO',
      A: { ok: [['O', -6, 0], ['C', 6, 0]], bad: [['C', -6, 0], ['O', 6, 0]], gap: 13 },
      B: { at: [['O', -9, 0], ['N', 0, 0], ['O', 7, -8]], gap: 17 },
      P: [{ at: [['O', -11, 0], ['C', 0, 0], ['O', 11, 0]], to: [-80, -18] }, { at: [['N', -5, 0], ['O', 5, 0]], to: [80, 18] }] }
  ];
  const ATOM_R = { H: 6, I: 10, N: 7.5, O: 7, C: 7.5 };
  // the loop: close in (2 s), hold while they touch (1.3 s), then react or bounce
  function orientScene(g, W, H, t, lined) {
    const p = pal(); bg(g, W, H, p);
    const per = 6.8, v = t % per, hit = 2.0, go = hit + 1.3, cx = 210, S = 1.55, dist = 150;
    const draw = (atoms, x, y) => atoms.forEach(([el, dx, dy]) => sphere(g, p, x + dx * S, y + dy * S, ATOM_R[el] * S, D.COL[el]));
    // the atoms of a molecule on the side facing the other one (rightmost for the one from the left, leftmost for the
    // other): one atom end on, both atoms of H₂ or I₂ side on
    const facing = (atoms, right) => { const e = right ? Math.max(...atoms.map(q => q[1])) : Math.min(...atoms.map(q => q[1])); return atoms.filter(q => Math.abs(q[1] - e) < 0.5); };
    ORIENT.forEach((R, i) => {
      const y = 70 + i * 118, A = lined ? R.A.ok : R.A.bad;
      text(g, R.eq, 446, y + 6, p.ink, 16, 700, 'left');
      if (v >= go && lined) {   // they react: a flash, then the products fly apart
        const b = ease(seg(v, go, go + 1.8));
        R.P.forEach(P => draw(P.at, cx + P.to[0] * b, y + P.to[1] * b));
        if (v < go + 0.5) flashAt(g, cx, y, 1 - seg(v, go, go + 0.45), 34);
        return;
      }
      // close in, hold together, then (not lined up) bounce back the way they came
      const k = v < hit ? 1 - v / hit : v < go ? 0 : (v - go) / (per - go);
      const ax = cx - R.A.gap * S - dist * k, bx = cx + R.B.gap * S + dist * k * 0.8;
      draw(A, ax, y); draw(R.B.at, bx, y);
      if (!lined && v >= hit && v < go) {   // the pause: not lined up, the wrong atoms that touch are circled in red (lined up: no circles, teacher 2026-12-10)
        const a = ease(seg(v, hit, hit + 0.3)), rings = facing(A, true).map(q => [ax, q]).concat(facing(R.B.at, false).map(q => [bx, q]));
        g.save(); g.globalAlpha = a; g.strokeStyle = p.hot; g.lineWidth = 2;
        rings.forEach(([x0, [el, dx, dy]]) => { g.beginPath(); g.arc(x0 + dx * S, y + dy * S, ATOM_R[el] * S + 2.5, 0, Math.PI * 2); g.stroke(); });
        g.restore();
      }
      if (!lined && v >= go && v < go + 0.3) {   // the bump of the bounce
        g.save(); g.globalAlpha = 1 - seg(v, go, go + 0.3); g.strokeStyle = p.dim; g.lineWidth = 1.5;
        [-1, 1].forEach(s => { g.beginPath(); g.arc(cx, y, 32, s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5); g.stroke(); }); g.restore();
      }
    });
  }

  // ---------- Part 1.2: collisions up close (H₂ + I₂ → 2 HI) ----------
  const CASES = {
    lined: { cap: 'lined up, hard enough', hAng: Math.PI / 2, speed: 1, react: true, e: 0.82 },
    not: { cap: 'not lined up', hAng: 0, speed: 1, react: false, e: 0.82 },
    slow: { cap: 'lined up, too slow', hAng: Math.PI / 2, speed: 0.38, react: false, e: 0.3 }
  };
  function closeScene(g, W, H, t, key, meter) {
    const p = pal(); bg(g, W, H, p);
    const per = 5.2, v = t % per, Cs = CASES[key];
    const cx = 270, cy = 140, gapH = Cs.hAng ? 7 : 11.5, gapI = 11, hit = 2.0, dist = 200 * Cs.speed, before = v < hit;
    let xh, xi;
    if (before) { const k = 1 - v / hit; xh = cx - gapH - dist * k; xi = cx + gapI + dist * k; }
    else { const b = (v - hit) / (per - hit); xh = cx - gapH - dist * b; xi = cx + gapI + dist * b; }
    if (!before && Cs.react) {
      const b = ease(seg(v, hit, hit + 1.6)), dy = 6 + b * 66;
      molecule(g, p, cx - 4 + b * 10, cy - dy, 'HI', 0, 1.4); molecule(g, p, cx - 4 + b * 10, cy + dy, 'HI', 0, 1.4);
      if (v < hit + 0.5) flashAt(g, cx, cy, 1 - seg(v, hit, hit + 0.45), 40);
      if (v > hit + 0.6) { text(g, 'HI', cx + 40, cy - dy + 5, p.dim, 14, 600, 'left'); text(g, 'HI', cx + 40, cy + dy + 5, p.dim, 14, 600, 'left'); }
    } else {
      molecule(g, p, xh, cy, 'H2', Cs.hAng, 1.4); molecule(g, p, xi, cy, 'I2', Math.PI / 2, 1.4);
      text(g, 'H₂', xh, cy + 52, p.dim, 14, 600, 'center'); text(g, 'I₂', xi, cy + 56, p.dim, 14, 600, 'center');
      if (!before && v < hit + 0.3) { g.save(); g.globalAlpha = 1 - seg(v, hit, hit + 0.3); g.strokeStyle = p.dim; g.lineWidth = 1.5; [-1, 1].forEach(s => { g.beginPath(); g.arc(cx + 2, cy, 34, s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5); g.stroke(); }); g.restore(); }
    }
    text(g, Cs.cap, W / 2, 30, p.ink, 17, 700, 'center');
    if (meter) {   // the energy of the collision against Ea
      const mx = 40, my0 = 270, mh = 170, ea = 0.6;
      g.save(); g.strokeStyle = p.line; g.lineWidth = 1.4; rrect(g, mx, my0 - mh, 18, mh, 4); g.stroke();
      const fill = Cs.e * ease(seg(v, 0.3, 1.2)); g.fillStyle = Cs.e > ea ? p.hot : p.accent; rrect(g, mx + 2, my0 - mh * fill, 14, Math.max(0, mh * fill - 2), 3); g.fill();
      g.setLineDash([4, 3]); g.strokeStyle = p.ink; g.beginPath(); g.moveTo(mx - 6, my0 - mh * ea); g.lineTo(mx + 28, my0 - mh * ea); g.stroke(); g.restore();
      text(g, 'Ea', mx + 32, my0 - mh * ea + 4, p.ink, 13, 700, 'left');
      g.save(); g.translate(mx - 12, my0 - mh / 2); g.rotate(-Math.PI / 2); text(g, 'collision energy', 0, 0, p.dim, 11, 600, 'center'); g.restore();
    }
    const done = v >= hit;
    text(g, (Cs.react ? (done ? 'effective collision' : '') : (done ? 'no reaction: they bounce apart' : '')), W / 2, H - 16, Cs.react ? p.hot : p.dim, 14, 700, 'center');
  }

  // ---------- Part 1.2: a crowd of H₂ and I₂ (heated from 300 K to 600 K when heat is set) ----------
  // 12 of each; seed 20 shows one effective collision in the first 5 s at 300 K and seven from 6.5 to 12 s at 600 K
  // (each reaction uses up an H₂ and an I₂, so fewer than 12 of each would run out too soon to see the change).
  const CROWD = { w: 330, h: 250 };
  const Tof = (u, heat) => !heat ? 300 : u < 5 ? 300 : u < 6.5 ? lerp(300, 600, ease((u - 5) / 1.5)) : 600;
  // heated: averages over 0 to 5 s (300 K) and 6.5 s to the end (600 K), so the two stay side by side
  const CROWD_END = 12, avg = (list, a, b) => b - a < 0.5 ? null : list.filter(x => x > a && x <= b).length / (b - a);
  function crowdScene(g, W, H, u, st, heat) {
    const p = pal(); bg(g, W, H, p);
    const v = Math.min(u == null ? 0 : u, heat ? CROWD_END : 40);
    const build = () => { const w = KL.world({ w: CROWD.w, h: CROWD.h, seed: 20, gap: 14, groups: [{ kind: 'H2', n: 12, sig: KL.SIG }, { kind: 'I2', n: 12, sig: KL.SIG }] }); w.T = 300; return w; };
    let Wd = st.W;
    if (!Wd || v < Wd.t - 1e-9) Wd = build();
    let n = 0;
    while (Wd.t + KL.DT <= v + 1e-9 && n++ < 4000) {
      const T = Tof(Wd.t, heat); if (T !== Wd.T) { KL.heat(Wd, Math.sqrt(T / Wd.T)); Wd.T = T; }
      KL.step(Wd, KL.DT, KL.hiRule);
    }
    st.W = Wd;
    const ox = 18, oy = 34;
    g.save(); rrect(g, ox, oy, CROWD.w, CROWD.h, 12); g.fillStyle = p.air; g.fill(); g.clip();
    Wd.ps.forEach(q => molecule(g, p, ox + q.x, oy + q.y, q.kind, q.ang));
    Wd.flashes.forEach(f => { if (f.eff) flashAt(g, ox + f.x, oy + f.y, 1 - f.age / 0.5, 22); });
    g.restore();
    g.save(); g.strokeStyle = p.line; g.lineWidth = 2; rrect(g, ox, oy, CROWD.w, CROWD.h, 12); g.stroke(); g.restore();
    text(g, 'particles drawn larger', ox + CROWD.w, oy - 8, p.dim, 10.5, 500, 'right');
    const t = Wd.t, cR = KL.perSec(Wd.coll, t, 3), eR = KL.perSec(Wd.eff, t, 3), nHI = Wd.ps.filter(q => q.kind === 'HI').length, rx = 368;
    text(g, 'T = ' + Math.round(Wd.T) + ' K', rx, 62, Wd.T > 310 ? p.hot : p.ink, 18, 700, 'left');
    const bar = (y, lab, val, max, col) => {
      text(g, lab, rx, y, p.dim, 11.5, 600, 'left');
      g.save(); rrect(g, rx, y + 7, 132, 12, 6); g.fillStyle = p.grid; g.fill();
      if (val > 0) { rrect(g, rx, y + 7, Math.max(12, 132 * Math.min(1, val / max)), 12, 6); g.fillStyle = col; g.fill(); } g.restore();
      text(g, val.toFixed(1) + ' per s', rx + 132, y + 36, p.ink, 12, 700, 'right');
    };
    if (!heat) {
      bar(100, 'collisions', cR, 20, p.accent);
      bar(162, 'effective collisions', eR, 20, p.flash);
    } else {
      // two rows per measure: the 300 K average, then the 600 K average (blank until it has a second of data)
      const pair = (y, lab, list, max, col) => {
        text(g, lab, rx, y, p.dim, 11.5, 600, 'left');
        [[300, avg(list, 0, Math.min(t, 5))], [600, t > 6.5 ? avg(list, 6.5, t) : null]].forEach(([T, val], i) => {
          const yy = y + 12 + i * 20;
          text(g, T + ' K', rx, yy + 9, T > 310 ? p.hot : p.ink, 11, 700, 'left');
          g.save(); rrect(g, rx + 40, yy, 72, 11, 5.5); g.fillStyle = p.grid; g.fill();
          if (val > 0) { rrect(g, rx + 40, yy, Math.max(11, 72 * Math.min(1, val / max)), 11, 5.5); g.fillStyle = col; g.fill(); } g.restore();
          text(g, val == null ? '–' : val.toFixed(1), rx + 146, yy + 9, p.ink, 11.5, 700, 'right');
        });
      };
      text(g, 'per second, on average', rx, 92, p.dim, 10.5, 500, 'left');
      pair(114, 'collisions', Wd.coll, 32, p.accent);
      pair(176, 'effective collisions', Wd.eff, 1.2, p.flash);
    }
    text(g, 'HI made: ' + nHI, rx, 244, p.ink, 13, 700, 'left');
    molecule(g, p, rx + 12, 270, 'H2', 0); text(g, 'H₂', rx + 27, 274, p.dim, 11, 600, 'left');
    molecule(g, p, rx + 64, 270, 'I2', 0); text(g, 'I₂', rx + 81, 274, p.dim, 11, 600, 'left');
    molecule(g, p, rx + 114, 270, 'HI', 0); text(g, 'HI', rx + 129, 274, p.dim, 11, 600, 'left');
    if (heat && u != null && u >= CROWD_END) text(g, 'stopped at ' + CROWD_END + ' s', ox, oy - 8, p.dim, 10.5, 600, 'left');
  }

  // ---------- Part 1.3: bond energy (H + H) ----------
  // Morse curve for H₂: depth 436 kJ, bond length 74 pm. f: 0 to 1 the atoms come together, 1 to 2 the bond breaks
  const morse = r => 436 * Math.pow(1 - Math.exp(-0.019 * (r - 74)), 2) - 436;
  function bondScene(g, W, H, f) {
    const p = pal(); bg(g, W, H, p);
    const b = { x: 70, y: 30, w: 400, h: 190 }, M = D.axes(g, p, b, { x0: 0, x1: 300, y0: -500, y1: 150, xt: [0, 100, 200, 300], yt: [-400, -200, 0], xf: v => v, xl: 'Distance between the H atoms (pm)', yl: 'Potential energy (kJ)', ylOff: 44 });
    g.save(); g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip(); g.strokeStyle = p.accent; g.lineWidth = 2.6; g.beginPath();
    for (let r = 40; r <= 300; r += 1) { const y = M.Y(morse(r)); r === 40 ? g.moveTo(M.X(r), y) : g.lineTo(M.X(r), y); } g.stroke(); g.restore();
    const r = f <= 1 ? lerp(300, 74, ease(clamp(f, 0, 1))) : lerp(74, 300, ease(clamp(f - 1, 0, 1)));
    g.save(); g.fillStyle = p.hot; circ(g, M.X(r), M.Y(morse(r)), 6); g.restore();
    // the two atoms under the graph (not to scale). At the bond length they overlap into one H₂ molecule, the shape
    // molecule() draws, and their electron clouds merge into one; pulling them apart splits it back into two atoms
    // (teacher 2026-12-14: show them actually bonding)
    const ay = 272, R = 14, sep = 20 + (r - 74) * 0.64, bond = clamp(1 - (r - 74) / 20, 0, 1), x1 = 260 - sep / 2, x2 = 260 + sep / 2;
    const cloud = p.dark ? '#8fb8ff' : '#4a7fd8', CR = R + 5;
    g.save();
    if (bond > 0) { g.shadowColor = cloud; g.shadowBlur = 12 * bond; }
    g.fillStyle = hexA(cloud, 0.16 + 0.14 * bond);
    g.beginPath(); g.arc(x1, ay, CR, 0, Math.PI * 2); g.moveTo(x2 + CR, ay); g.arc(x2, ay, CR, 0, Math.PI * 2); g.fill();   // one shape: overlaps are not doubled
    g.restore();
    sphere(g, p, x1, ay, R, '#f4f6f8', 'H'); sphere(g, p, x2, ay, R, '#f4f6f8', 'H');
    // the bond forms: a burst as the energy is released, on the way in only
    if (f > 0.8 && f < 1) flashAt(g, 260, ay, Math.sin(Math.PI * (f - 0.8) / 0.2), 30);
    if (bond > 0.5) { g.save(); g.globalAlpha = (bond - 0.5) * 2; text(g, 'H₂', x2 + CR + 8, ay + 5, p.ink, 15, 700, 'left'); g.restore(); }
    if (f >= 0.98) {
      const out = f < 1.5;
      g.save(); g.strokeStyle = out ? p.hot : p.cat; g.fillStyle = out ? p.hot : p.cat; g.lineWidth = 2; const x = M.X(150);
      g.beginPath(); g.moveTo(x, M.Y(-436)); g.lineTo(x, M.Y(0)); g.stroke(); g.restore();
      text(g, out ? '436 kJ released' : '436 kJ absorbed', M.X(155), M.Y(-218), out ? p.hot : p.cat, 13, 700, 'left');
    }
  }

  // ---------- Part 1.3: ΔH, exothermic and endothermic ----------
  // a0, am, a1: where the rise starts, the top, where the fall ends (default 0.14, 0.5, 0.86)
  function hump(E0, E1, Ea, a0, am, a1) {
    a0 = a0 == null ? 0.14 : a0; am = am == null ? 0.5 : am; a1 = a1 == null ? 0.86 : a1;
    return a => { const c = s => (1 - Math.cos(Math.PI * s)) / 2; if (a < a0) return E0; if (a > a1) return E1; return a < am ? E0 + (Ea - E0) * c((a - a0) / (am - a0)) : Ea + (E1 - Ea) * c((a - am) / (a1 - am)); };
  }
  // a rounder hump for the ΔH diagrams (teacher 2026-12-14: the top was too pointed): a smooth step from E0 to E1 with a
  // bell on it, B sized so the top is exactly Ea. Flat at both ends; one smooth curve, so the top is round.
  const BELL = {};
  function bell(E0, E1, Ea) {
    const key = E0 + ',' + E1 + ',' + Ea;
    if (BELL[key]) return BELL[key];
    const sg = a => 1 / (1 + Math.exp(-(a - 0.52) / 0.05)), s0 = sg(0), s1 = sg(1), step = a => (sg(a) - s0) / (s1 - s0);
    const make = B => a => E0 + (E1 - E0) * step(a) + B * Math.exp(-Math.pow((a - 0.42) / 0.13, 2));
    const peak = B => { const f = make(B); let m = -Infinity; for (let a = 0; a <= 1; a += 0.0025) m = Math.max(m, f(a)); return m; };
    let lo = 0, hi = 4 * (Math.abs(Ea - E0) + Math.abs(E1 - E0));
    for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (peak(mid) < Ea) lo = mid; else hi = mid; }
    return (BELL[key] = make((lo + hi) / 2));
  }
  // a double-headed arrow from y0 to y1 at x
  function arrow2(g, x, y0, y1, col) {
    const d = y1 > y0 ? 1 : -1;
    g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y0 + d * 6); g.lineTo(x, y1 - d * 6); g.stroke();
    [[y0, d], [y1, -d]].forEach(([y, s]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y + s * 9); g.lineTo(x + 5, y + s * 9); g.closePath(); g.fill(); });
    g.restore();
  }
  // the look of the teacher's reference (2026-12-14): one colour per kind, blue endothermic and red exothermic; long flat
  // reactant and product lines with a narrow hump between; light axes with grey titles; thin pale guide lines and a
  // pale double-headed ΔH arrow, its label in the curve's colour
  function dhScene(g, W, H, kind, f) {
    const p = pal(); bg(g, W, H, p);
    const exo = kind === 'exo', E0 = 0, E1 = exo ? -890 : 181, top = exo ? 140 : 420;
    const y0 = exo ? -1080 : -60, y1 = exo ? 250 : 500;
    const col = exo ? (p.dark ? '#ff6a4a' : '#e0401c') : (p.dark ? '#5aa7dd' : '#1b6a9c'), pale = hexA(col, p.dark ? 0.6 : 0.55);
    const b = { x: 60, y: 24, w: 270, h: 236 }, Y = E => b.y + b.h - (E - y0) / (y1 - y0) * b.h, X = a => b.x + a * b.w;
    g.save(); g.strokeStyle = hexA(p.dark ? '#cfd8f2' : '#1d2433', p.dark ? 0.35 : 0.25); g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x, b.y + b.h); g.lineTo(b.x + b.w, b.y + b.h); g.stroke(); g.restore();
    g.save(); g.translate(b.x - 14, b.y + b.h / 2); g.rotate(-Math.PI / 2); text(g, 'Potential energy', 0, 0, p.dim, 12, 700, 'center'); g.restore();
    text(g, 'Reaction progress', b.x + b.w / 2, b.y + b.h + 18, p.dim, 12, 700, 'center');
    const h = bell(E0, E1, top), ax = X(0.84);
    // the guide line at the reactants' level, out to the ΔH arrow
    if (f >= 1) { g.save(); g.strokeStyle = pale; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(0.1), Y(E0)); g.lineTo(ax + 10, Y(E0)); g.stroke(); g.restore(); }
    g.save(); g.strokeStyle = col; g.lineWidth = 4; g.lineJoin = 'round'; g.lineCap = 'butt'; g.beginPath();
    for (let a = 0; a <= 1.0001; a += 0.005) { a ? g.lineTo(X(a), Y(h(a))) : g.moveTo(X(a), Y(h(a))); } g.stroke(); g.restore();
    // reactants under their line; products above theirs (endothermic) or under (exothermic)
    text(g, exo ? 'CH₄ + 2 O₂' : 'N₂ + O₂', X(0.01) + 2, Y(E0) + 18, p.ink, 12, 700, 'left');
    if (exo) text(g, 'CO₂ + 2 H₂O', X(0.99), Y(E1) + 18, p.ink, 12, 700, 'right'); else text(g, '2 NO', X(0.99), Y(E1) - 9, p.ink, 12, 700, 'right');
    if (f >= 1) {
      arrow2(g, ax, Y(E0), Y(E1), pale);
      const my = (Y(E0) + Y(E1)) / 2;
      text(g, 'ΔH = ' + (exo ? '−890 kJ' : '+181 kJ'), ax + 9, my - 3, col, 14, 700, 'left');
      text(g, exo ? 'energy released' : 'energy absorbed', ax + 9, my + 13, pale, 12, 700, 'left');
    }
    // the surroundings: a thermometer in the water around the reaction
    const tx = 448, tb = 252, warm = exo ? 1 : -1, k = f >= 2 ? 1 : 0, lev = 0.45 + warm * 0.3 * k;
    g.save(); rrect(g, tx - 8, tb - 190, 16, 180, 8); g.fillStyle = p.dark ? '#1c2742' : '#f4f7fb'; g.fill(); g.strokeStyle = p.line; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = p.hot; circ(g, tx, tb, 13); g.fillRect(tx - 3.5, tb - 10 - 170 * lev, 7, 170 * lev + 4); ring(g, tx, tb, 13, p.line, 1.6); g.restore();
    text(g, 'surroundings', tx, 40, p.dim, 12, 600, 'center');
    if (k) text(g, exo ? 'warmer' : 'cooler', tx + 22, tb - 10 - 170 * lev + 4, col, 14, 700, 'left');
  }

  // ---------- Part 1.3: the KE distribution (stretched, Hebden's way) ----------
  // T from 25 to 35 °C; the shape widens so the area past Ea doubles, as the real numbers do (readout)
  const KEB = { x: 60, y: 36, w: 420, h: 210 };
  const keEaAt = x => (x - KEB.x) / KEB.w * 90;   // the Ea (kJ) at a picture x on the KE curve (Emax 90)
  function keScene(g, W, H, T, o) {
    const p = pal(); bg(g, W, H, p); o = o || {};
    const b = o.cat ? Object.assign({}, KEB, { h: 186 }) : KEB, Emax = 90, Ea = o.Ea || KC.EA, th = Tc => lerp(12, 14.7, (Tc - 25) / 10);
    const shape = (E, q) => (E / q) * Math.exp(-E / q), X = E => b.x + E / Emax * b.w;
    const peak = q => shape(q, q), Y = v => b.y + b.h - v / peak(12) * b.h * 0.88;
    g.save(); g.strokeStyle = p.line; g.lineWidth = 1.6; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x, b.y + b.h); g.lineTo(b.x + b.w + 4, b.y + b.h); g.stroke(); g.restore();
    text(g, 'Kinetic energy', b.x + b.w / 2, b.y + b.h + 20, p.ink, 12.5, 600, 'center');
    g.save(); g.translate(b.x - 14, b.y + b.h / 2); g.rotate(-Math.PI / 2); text(g, 'Number of particles', 0, 0, p.ink, 12.5, 600, 'center'); g.restore();
    const curve = (q, col, w, fill, ea) => {
      if (fill) { g.save(); g.beginPath(); g.moveTo(X(ea), b.y + b.h); for (let E = ea; E <= Emax; E += 0.25) g.lineTo(X(E), Y(shape(E, q))); g.lineTo(X(Emax), b.y + b.h); g.closePath(); g.fillStyle = hexA(fill, 0.35); g.fill(); g.restore(); }
      g.save(); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let E = 0; E <= Emax; E += 0.25) { const y = Y(shape(E, q)); E ? g.lineTo(X(E), y) : g.moveTo(X(E), y); } g.stroke(); g.restore();
    };
    if (T > 25.05) curve(th(25), hexA(p.line, 0.45), 1.6, null);
    curve(th(T), T > 25.05 ? p.hot : p.accent, 2.6, p.hot, Ea);
    // o.cat: true (Ea 30 kJ with a catalyst) or the catalyst's Ea in kJ. o.drag: the line can be dragged (p13-catke);
    // its x is left in o.drag.hit, and a grip sits on it
    const eaC = o.cat === true ? KC.EA_CAT : o.cat, lowered = o.cat && eaC < Ea - 0.5;
    if (lowered) curve(th(T), 'rgba(0,0,0,0)', 0, p.cat, eaC);
    const line = (ea, col, lab, left) => { g.save(); g.strokeStyle = col; g.setLineDash([5, 4]); g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(ea), b.y + 6); g.lineTo(X(ea), b.y + b.h); g.stroke(); g.restore(); if (left) D.label(g, p, lab, X(ea) - 6, b.y + 18, col, 13, 'right'); else text(g, lab, X(ea) + 5, b.y + 18, col, 13, 700, 'left'); };
    line(Ea, p.hot, o.cat ? 'Ea (no catalyst)' : 'Ea');
    if (lowered) line(eaC, p.cat, 'Ea (catalyst)', true);
    if (o.drag) {
      const x = X(eaC), y = b.y + b.h * 0.55; o.drag.hit = x;
      g.save(); g.fillStyle = p.cat; rrect(g, x - 7, y - 16, 14, 32, 7); g.fill();
      g.strokeStyle = p.stage; g.lineWidth = 1.4; g.beginPath(); [-3, 3].forEach(d => { g.moveTo(x + d, y - 7); g.lineTo(x + d, y + 7); }); g.stroke(); g.restore();
    }
    text(g, 'stretched to show the tail', b.x + b.w, b.y + 4, p.dim, 10.5, 600, 'right');
    const fr = KC.frac(Ea, T + 273);
    if (o.cat) {   // one line each, under the shorter plot
      const fc = KC.frac(eaC, T + 273), r = fc / fr, rs = r < 100 ? r.toFixed(1) : 'about ' + String(Number(r.toPrecision(2))).replace(/\B(?=(\d{3})+$)/g, ' ');
      text(g, 'fraction past Ea, no catalyst: ' + KC.sci(fr), b.x + 8, H - 32, p.hot, 14, 700, 'left');
      text(g, 'fraction past Ea, with a catalyst: ' + KC.sci(fc), b.x + 8, H - 12, p.cat, 14, 700, 'left');
      if (o.drag) text(g, '× ' + rs, b.x + b.w, H - 12, p.cat, 14, 700, 'right');
      else text(g, 'T = ' + T.toFixed(0) + ' °C', b.x + b.w, H - 12, p.ink, 14, 700, 'right');
      return;
    }
    text(g, 'T = ' + T.toFixed(0) + ' °C', b.x + 8, H - 34, T > 25.05 ? p.hot : p.ink, 14, 700, 'left');
    text(g, 'fraction with at least Ea: ' + KC.sci(fr), b.x + 8, H - 14, p.ink, 14, 700, 'left');
    if (T > 25.05) text(g, '× ' + (fr / KC.frac(Ea, 298)).toFixed(1) + ' since 25 °C', b.x + b.w, H - 14, p.hot, 14, 700, 'right');
  }



  // ---------- Part 1.3: activation energy: a collision climbing the hill ----------
  // E: the pair's total energy, in the same units as the hill (Ea = 60, ΔH = −20). KE + PE stays the same.
  const EA_CASE = { bounce: 40, just: 62, extra: 92 };
  function eaScene(g, W, H, t, key) {
    const p = pal(); bg(g, W, H, p);
    const E = EA_CASE[key], h = hump(0, -20, 60), b = { x: 50, y: 30, w: 320, h: 200 };
    const Y = e => b.y + b.h - (e + 30) / 130 * b.h, X = a => b.x + a * b.w;
    // where the pair turns back: the hill's height equals its energy
    let aTurn = 1; if (E < 60) { for (let a = 0.14; a < 0.5; a += 0.001) if (h(a) >= E) { aTurn = a; break; } }
    const per = 6, v = t % per, react = E >= 60;
    let a;
    if (react) a = lerp(0.04, 0.96, ease(seg(v, 0.3, 4.8)));
    else { const k = seg(v, 0.3, 5.3); a = k < 0.5 ? lerp(0.04, aTurn, Math.sin(k * Math.PI)) : lerp(0.04, aTurn, Math.sin(k * Math.PI)); }
    g.save(); g.strokeStyle = p.line; g.lineWidth = 1.6; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x, b.y + b.h); g.lineTo(b.x + b.w, b.y + b.h); g.stroke(); g.restore();
    g.save(); g.translate(b.x - 14, b.y + b.h / 2); g.rotate(-Math.PI / 2); text(g, 'Potential energy', 0, 0, p.ink, 12, 600, 'center'); g.restore();
    text(g, 'Reaction progress', b.x + b.w / 2, b.y + b.h + 18, p.ink, 12, 600, 'center');
    g.save(); g.strokeStyle = p.accent; g.lineWidth = 2.6; g.beginPath(); for (let q = 0; q <= 1.0001; q += 0.01) { q ? g.lineTo(X(q), Y(h(q))) : g.moveTo(X(q), Y(h(q))); } g.stroke(); g.restore();
    // the pair's total energy: a dashed line
    g.save(); g.strokeStyle = p.hot; g.setLineDash([5, 4]); g.lineWidth = 1.4; g.beginPath(); g.moveTo(b.x, Y(E)); g.lineTo(b.x + b.w, Y(E)); g.stroke(); g.restore();
    text(g, 'total energy', b.x + b.w - 4, Y(E) - 6, p.hot, 11.5, 700, 'right');
    text(g, 'activated complex', X(0.5), Y(60) - 10, p.dim, 11, 600, 'center');
    g.save(); g.fillStyle = p.ink; circ(g, X(a), Y(h(a)), 7); g.restore();
    text(g, 'H₂ + I₂', X(0.07), Y(0) + 18, p.ink, 12, 700, 'center'); text(g, '2 HI', X(0.93), Y(-20) - 8, p.ink, 12, 700, 'center');
    // KE and PE as one stacked bar: the total stays the same
    const pe = h(a), ke = Math.max(0, E - pe), bx = 420, by = Y(-30), sc = b.h / 130;
    g.save(); g.fillStyle = hexA(p.accent, 0.85); g.fillRect(bx, by - (pe + 30) * sc, 34, (pe + 30) * sc);
    g.fillStyle = hexA(p.hot, 0.85); g.fillRect(bx, by - (pe + 30 + ke) * sc, 34, ke * sc);
    g.strokeStyle = p.line; g.lineWidth = 1.4; g.strokeRect(bx, by - (E + 30) * sc, 34, (E + 30) * sc); g.restore();
    text(g, 'KE', bx + 42, by - (pe + 30 + ke / 2) * sc + 4, p.hot, 13, 700, 'left');
    text(g, 'PE', bx + 42, by - (pe + 30) / 2 * sc + 4, p.accent, 13, 700, 'left');
    // the molecules under the graph: close in, then react or bounce back
    const gap = a < 0.5 ? lerp(120, 8, a / 0.5) : lerp(8, 120, (a - 0.5) / 0.5), my = 274;
    if (react && a > 0.5) { molecule(g, p, 210 - gap / 2, my - (a - 0.5) * 30, 'HI', 0); molecule(g, p, 210 + gap / 2, my + (a - 0.5) * 30, 'HI', 0); }
    else { molecule(g, p, 210 - gap / 2 - 8, my, 'H2', Math.PI / 2); molecule(g, p, 210 + gap / 2 + 8, my, 'I2', Math.PI / 2); }
  }

  // ---------- Parts 1.3 and 1.4: the PE diagram beside the KE curve, on one energy axis ----------
  // heat: 0 to 1, 25 to 35 °C; cat: 0 to 1, Ea 53 to 30 kJ. Readout: the real fractions past Ea.
  function sideScene(g, W, H, heat, cat) {
    const p = pal(); bg(g, W, H, p);
    const yR = 214, kpx = 1.95, Y = E => yR - E * kpx;
    const Ea = lerp(KC.EA, KC.EA_CAT, cat), dH = KC.DH;
    const px0 = 214, px1 = 462, h = E => { const f = hump(0, dH, E); return x => f((x - px0) / (px1 - px0)); };
    const drawHump = (E, col, dash, w) => { g.save(); g.strokeStyle = col; g.lineWidth = w; if (dash) g.setLineDash([6, 4]); g.beginPath(); const f = h(E); for (let x = px0; x <= px1; x += 2) { const y = Y(f(x)); x === px0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.restore(); };
    if (cat > 0) drawHump(KC.EA, hexA(p.line, 0.35), true, 2);
    drawHump(Ea, cat > 0 ? p.cat : p.line, false, 2.6);
    text(g, 'reactants', px0 + 4, yR + 16, p.dim, 11, 600, 'left');
    text(g, 'products', px1 - 22, Y(dH) + 16, p.dim, 11, 600, 'center');
    const ax = px1 + 8; g.save(); g.strokeStyle = p.accent; g.fillStyle = p.accent; g.lineWidth = 1.6; g.beginPath(); g.moveTo(ax, yR); g.lineTo(ax, Y(dH) - 6); g.stroke();
    g.beginPath(); g.moveTo(ax, Y(dH)); g.lineTo(ax - 4, Y(dH) - 8); g.lineTo(ax + 4, Y(dH) - 8); g.closePath(); g.fill(); g.restore();
    g.save(); g.strokeStyle = hexA(p.line, 0.3); g.setLineDash([3, 3]); g.beginPath(); g.moveTo(px0 + 60, yR); g.lineTo(ax + 4, yR); g.moveTo(px1, Y(dH)); g.lineTo(ax + 4, Y(dH)); g.stroke(); g.restore();
    text(g, 'ΔH =', ax + 7, (yR + Y(dH)) / 2 - 2, p.accent, 11.5, 700, 'left'); text(g, '−40 kJ', ax + 7, (yR + Y(dH)) / 2 + 12, p.accent, 11.5, 700, 'left');
    const mxX = (px0 + px1) / 2 + 2; g.save(); g.strokeStyle = p.hot; g.fillStyle = p.hot; g.lineWidth = 1.6; g.beginPath(); g.moveTo(mxX, yR); g.lineTo(mxX, Y(Ea) + 6); g.stroke();
    g.beginPath(); g.moveTo(mxX, Y(Ea)); g.lineTo(mxX - 4, Y(Ea) + 8); g.lineTo(mxX + 4, Y(Ea) + 8); g.closePath(); g.fill(); g.restore();
    text(g, 'Ea = ' + Math.round(Ea) + ' kJ', mxX - 7, yR - 9, p.hot, 11.5, 700, 'right');
    text(g, 'activated complex', mxX, Y(cat > 0 ? KC.EA : Ea) - 9, p.dim, 10.5, 600, 'center');
    g.save(); g.strokeStyle = p.hot; g.setLineDash([5, 4]); g.lineWidth = 1.3; g.beginPath(); g.moveTo(26, Y(Ea)); g.lineTo(mxX - 4, Y(Ea)); g.stroke(); g.restore();
    // the KE curve on its side: number of particles to the left, energy up
    const kx1 = 190, kx0 = 30, Emax = 92;
    g.save(); g.strokeStyle = p.line; g.lineWidth = 1.6; g.beginPath(); g.moveTo(kx1, Y(Emax)); g.lineTo(kx1, yR); g.lineTo(kx0 - 4, yR); g.stroke(); g.restore();
    text(g, 'number of particles', (kx0 + kx1) / 2, yR + 16, p.dim, 10.5, 600, 'center');
    g.save(); g.translate(kx1 + 12, Y(Emax) + 26); g.rotate(-Math.PI / 2); text(g, 'energy', 0, 0, p.dim, 10.5, 600, 'center'); g.restore();
    const T = lerp(298, 308, heat), shapeF = (E, q) => (E / q) * Math.exp(-E / q), q = k => lerp(12, 14.7, k);
    const peakOf = qq => shapeF(qq, qq);
    const drawKE = (qq, col, w, fill) => {
      const pk = peakOf(q(0)), X = v => kx1 - v / pk * (kx1 - kx0) * 0.95;
      g.save(); g.beginPath(); g.moveTo(kx1, yR);
      for (let E = 0; E <= Emax; E += 0.25) g.lineTo(X(shapeF(E, qq)), Y(E));
      g.strokeStyle = col; g.lineWidth = w; g.stroke();
      if (fill) { g.beginPath(); g.moveTo(kx1, Y(Ea)); for (let E = Ea; E <= Emax; E += 0.25) g.lineTo(X(shapeF(E, qq)), Y(E)); g.lineTo(kx1, Y(Emax)); g.closePath(); g.fillStyle = hexA(cat > 0 ? p.cat : p.hot, 0.35); g.fill(); }
      g.restore();
    };
    if (heat > 0) drawKE(q(0), hexA(p.line, 0.4), 1.6, false);
    drawKE(q(heat), heat > 0 ? p.hot : p.accent, 2.4, true);
    text(g, 'stretched to show the tail', kx0, 30, p.dim, 10.5, 600, 'left');
    const f1 = KC.frac(Ea, T);
    text(g, 'T = ' + Math.round(T - 273) + ' °C', 20, H - 52, heat > 0 ? p.hot : p.ink, 13, 700, 'left');
    text(g, 'fraction past Ea: ' + KC.sci(f1), 20, H - 32, p.ink, 13, 700, 'left');
    const r = f1 / KC.frac(KC.EA, 298), rs = r < 100 ? r.toFixed(1) : 'about ' + String(Number(r.toPrecision(2))).replace(/\B(?=(\d{3})+$)/g, ' ');
    if (heat > 0.99 || cat > 0.99) text(g, '× ' + rs + ' compared with 25 °C' + (cat > 0 ? ' and no catalyst' : ''), 20, H - 13, cat > 0 ? p.cat : p.hot, 12, 700, 'left');
    if (cat > 0) text(g, 'with a catalyst', W - 14, 30, p.cat, 12, 700, 'right');
  }

  // ---------- Part 1.3: reading a PE diagram (reactants 40 kJ, activated complex 110 kJ, products 70 kJ) ----------
  function readScene(g, W, H, f) {
    const p = pal(); bg(g, W, H, p);
    const R = KC.READ, b = { x: 70, y: 22, w: 330, h: 236 };
    const M = D.axes(g, p, b, { x0: 0, x1: 1, y0: 0, y1: 120, xt: [], yt: [0, 20, 40, 60, 80, 100, 120], xl: 'Reaction progress', yl: 'Potential energy (kJ)', ylOff: 38 });
    const h = hump(R.react, R.prod, R.top);
    g.save(); g.strokeStyle = p.accent; g.lineWidth = 2.8; g.beginPath(); for (let a = 0; a <= 1.0001; a += 0.01) { a ? g.lineTo(M.X(a), M.Y(h(a))) : g.moveTo(M.X(a), M.Y(h(a))); } g.stroke(); g.restore();
    const arrow = (x, e0, e1, col, lab, side, le) => {   // le: the energy the label sits at (default: halfway)
      g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(x, M.Y(e0)); g.lineTo(x, M.Y(e1) + (e1 > e0 ? 7 : -7)); g.stroke();
      g.beginPath(); g.moveTo(x, M.Y(e1)); g.lineTo(x - 5, M.Y(e1) + (e1 > e0 ? 10 : -10)); g.lineTo(x + 5, M.Y(e1) + (e1 > e0 ? 10 : -10)); g.closePath(); g.fill(); g.restore();
      text(g, lab, x + (side > 0 ? 9 : -9), (le == null ? (M.Y(e0) + M.Y(e1)) / 2 : M.Y(le)) + 4, col, 14, 700, side > 0 ? 'left' : 'right');
    };
    const dash = (a0, e, a1) => { g.save(); g.strokeStyle = hexA(p.line, 0.35); g.setLineDash([3, 3]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(M.X(a0), M.Y(e)); g.lineTo(M.X(a1), M.Y(e)); g.stroke(); g.restore(); };
    if (f >= 1) { dash(0.1, R.react, 0.5); arrow(M.X(0.36), R.react, R.top, p.hot, 'Ea(forward) = ' + R.eaF + ' kJ', 1, R.react + 12); }   // under the hump
    if (f >= 2) { dash(0.5, R.prod, 0.9); arrow(M.X(0.66), R.prod, R.top, p.cat, 'Ea(reverse) = ' + R.eaR + ' kJ', 1, R.top - 6); }   // above the falling side
    if (f >= 3) { dash(0.1, R.react, 1.0); arrow(M.X(1) + 18, R.react, R.prod, p.accent, 'ΔH = +' + R.dH + ' kJ', 1); }
  }

  // ---------- Part 1.4: why reactions happen in steps: two-particle and three-particle collisions ----------
  function whyScene(g, W, H, u, st) {
    const p = pal(); bg(g, W, H, p);
    const v = Math.min(u == null ? 0 : u, 60);
    st.W = KL.runTo(st.W, v, {}, () => KL.world({ w: 330, h: 250, seed: 12, gap: 10, groups: [{ kind: 'A', n: 7, sig: 50 }, { kind: 'B', n: 7, sig: 50 }, { kind: 'C', n: 7, sig: 50 }] }));
    const Wd = st.W, ox = 18, oy = 34;
    drawWorld(g, p, Wd, ox, oy, 330, 250, { labels: { A: 'A', B: 'B', C: 'C' }, allFlash: true });
    const rx = 372;
    text(g, 'two at once', rx, 100, p.dim, 13, 600, 'left'); text(g, String(Wd.coll.length - Wd.triple.length), rx, 132, p.accent, 30, 700, 'left');
    text(g, 'three at once', rx, 190, p.dim, 13, 600, 'left'); text(g, String(Wd.triple.length), rx, 222, p.hot, 30, 700, 'left');
    text(g, 'time: ' + Math.floor(v) + ' s', rx, 270, p.dim, 12, 600, 'left');
  }

  // ---------- Part 1.4: 4 HBr + O₂ → 2 H₂O + 2 Br₂, first in one step (impossible), then in its three steps ----------
  // n: the Next step state, e: seconds since it began (Infinity when stepped back to, so it shows its end).
  // 0 the five spread out and labelled; 1 all five come together at the same moment; 2 a red "no" sign: impossible
  // (teacher 2026-12-14); 3, 4, 5 the three steps, played by the same molecules, each a collision of 2 molecules
  // (step 3 twice, side by side); 6 and on: the products. A step that reacts gets the yellow burst (an effective
  // collision); the five coming together does not.
  const FM = 1.45, FAR = { H: 6, O: 7, Br: 9.5 };
  const FSHAPE = {
    HBr: [['H', -5.5, 0], ['Br', 5.5, 0]], O2: [['O', -5, 0], ['O', 5, 0]],
    HOOBr: [['H', -17, 3], ['O', -9, -2], ['O', 0, 2], ['Br', 12, -1]], HOBr: [['H', -11, 3], ['O', -3, -1], ['Br', 8, 1]],
    H2O: [['H', -6.5, 4], ['O', 0, -1.5], ['H', 6.5, 4]], Br2: [['Br', -6.5, 0], ['Br', 6.5, 0]]
  };
  const FLAB = { HBr: 'HBr', O2: 'O₂', HOOBr: 'HOOBr', HOBr: 'HOBr', H2O: 'H₂O', Br2: 'Br₂' };
  const fHalf = k => Math.max(...FSHAPE[k].map(([el, x]) => Math.abs(x) + FAR[el])) * FM;
  function fMol(g, p, m) {
    if (!(m.a > 0)) return;
    const c = Math.cos(m.ang || 0), sn = Math.sin(m.ang || 0);
    g.save(); g.globalAlpha = m.a;
    FSHAPE[m.k].map(([el, dx, dy]) => ({ el, x: m.x + (c * dx - sn * dy) * FM, y: m.y + (sn * dx + c * dy) * FM, r: FAR[el] * FM }))
      .sort((q1, q2) => q2.r - q1.r).forEach(q => sphere(g, p, q.x, q.y, q.r, D.COL[q.el]));
    if (m.lab !== false) text(g, FLAB[m.k], m.x, m.y + 30, p.ink, 13, 700, 'center');
    g.restore();
  }
  // where everything rests: the five at the start, then each step's products
  const F0 = { o2: [260, 32], h1: [441, 87], h2: [372, 177], h3: [148, 177], h4: [79, 87] };
  const F1 = [350, 60], F2 = { a: [240, 95], b: [265, 165] }, F3 = { a: [[150, 62], [290, 62]], b: [[210, 172], [350, 172]] };
  const FCAP = ['4 HBr + O₂: 5 molecules', '4 HBr + O₂: 5 molecules', '', 'Step 1: 2 molecules collide', 'Step 2: 2 molecules collide',
    'Step 3: 2 molecules collide, twice', 'Every step: a collision of 2 molecules'];
  // A and B ([kind, [x, y]]) move in to touch, hold, then become the products P ([kind, [x, y]]), which move to their places
  function fCollide(out, A, B, P, e) {
    const [ax, ay] = A[1], [bx, by] = B[1], mx = (ax + bx) / 2, my = (ay + by) / 2, L = Math.hypot(bx - ax, by - ay);
    const ux = (bx - ax) / L, uy = (by - ay) / L, ang = Math.atan2(uy, ux);
    const go = ease(seg(e, 0, 1.4)), sw = seg(e, 2.0, 2.5), mv = ease(seg(e, 2.5, 3.6));
    const ha = fHalf(A[0]) * 0.88, hb = fHalf(B[0]) * 0.88;
    out.mols.push({ k: A[0], x: lerp(ax, mx - ux * ha, go), y: lerp(ay, my - uy * ha, go), ang: ang * go, a: 1 - sw, lab: sw === 0 && go < 0.6 });
    out.mols.push({ k: B[0], x: lerp(bx, mx + ux * hb, go), y: lerp(by, my + uy * hb, go), ang: ang * go, a: 1 - sw, lab: sw === 0 && go < 0.6 });
    P.forEach(([k, [px, py]], i) => out.mols.push({ k, x: lerp(mx + (i - (P.length - 1) / 2) * 20, px, mv), y: lerp(my, py, mv), a: sw, lab: mv > 0.6 }));
    if (e >= 2.0 && e < 2.5) out.flash.push([mx, my, 1 - seg(e, 2.0, 2.45)]);
  }
  function fiveScene(g, W, H, n, e, t) {
    const p = pal(); bg(g, W, H, p);
    const cx = 260, cy = 112, out = { mols: [], flash: [] };
    if (n <= 2) {   // the one-step picture
      const come = n === 0 ? 0 : n === 1 ? ease(seg(e, 0, 1.6)) : 1, wob = 1 - come;
      ['o2', 'h1', 'h2', 'h3', 'h4'].forEach((key, i) => {
        const q = -Math.PI / 2 + i * 2 * Math.PI / 5, R1 = i ? 36 : 32, [x0, y0] = F0[key];
        out.mols.push({ k: i ? 'HBr' : 'O2', ang: q + Math.sin(t * 0.9 + i) * 0.5 * wob, a: 1, lab: come < 0.5,
          x: lerp(x0, cx + Math.cos(q) * R1, come) + Math.sin(t * 1.3 + i * 2.1) * 5 * wob, y: lerp(y0, cy + Math.sin(q) * R1, come) + Math.cos(t * 1.1 + i * 1.7) * 4 * wob });
      });
    } else if (n === 3) {   // back out of the huddle, then step 1: HBr + O₂ → HOOBr
      const back = ease(seg(e, 0, 0.9));
      if (back < 1) {
        ['o2', 'h1', 'h2', 'h3', 'h4'].forEach((key, i) => {
          const q = -Math.PI / 2 + i * 2 * Math.PI / 5, R1 = i ? 36 : 32, [x0, y0] = F0[key];
          out.mols.push({ k: i ? 'HBr' : 'O2', ang: q * (1 - back), a: 1, lab: back > 0.6, x: lerp(cx + Math.cos(q) * R1, x0, back), y: lerp(cy + Math.sin(q) * R1, y0, back) });
        });
      } else {
        fCollide(out, ['O2', F0.o2], ['HBr', F0.h1], [['HOOBr', F1]], e - 1.0);
        ['h2', 'h3', 'h4'].forEach(key => out.mols.push({ k: 'HBr', x: F0[key][0], y: F0[key][1], a: 1 }));
      }
    } else if (n === 4) {   // step 2: HOOBr + HBr → 2 HOBr
      fCollide(out, ['HOOBr', F1], ['HBr', F0.h2], [['HOBr', F2.a], ['HOBr', F2.b]], e);
      ['h3', 'h4'].forEach(key => out.mols.push({ k: 'HBr', x: F0[key][0], y: F0[key][1], a: 1 }));
    } else {   // step 3, twice at once: HOBr + HBr → H₂O + Br₂ (states after it show where it ends)
      const e3 = n === 5 ? e : Infinity;
      fCollide(out, ['HOBr', F2.a], ['HBr', F0.h4], [['H2O', F3.a[0]], ['Br2', F3.a[1]]], e3);
      fCollide(out, ['HOBr', F2.b], ['HBr', F0.h3], [['H2O', F3.b[0]], ['Br2', F3.b[1]]], e3);
    }
    out.mols.forEach(m => fMol(g, p, m));
    out.flash.forEach(([x, y, a]) => flashAt(g, x, y, a, 34));
    // the red "no" sign over the huddle (state 2), fading as step 1 begins
    const no = n === 2 ? ease(seg(e, 0, 0.5)) : n === 3 ? 1 - seg(e, 0, 0.5) : 0;
    if (no > 0) {
      g.save(); g.globalAlpha = no; g.strokeStyle = p.hot; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.arc(cx, cy, 74, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(cx - 52, cy - 52); g.lineTo(cx + 52, cy + 52); g.stroke(); g.restore();
      g.save(); g.globalAlpha = no;
      text(g, '5 molecules colliding at once: impossible', cx, 232, p.hot, 17, 700, 'center');
      text(g, 'It has to happen in steps.', cx, 258, p.ink, 15, 600, 'center'); g.restore();
    }
    const cap = FCAP[Math.min(n, 6)];
    if (cap) { g.save(); g.globalAlpha = n === 3 ? seg(e, 0.3, 0.8) : 1; text(g, cap, cx, 240, p.ink, 17, 700, 'center'); g.restore(); }
  }

  // ---------- Part 1.4: the activated complex of each HBr step, atom by atom (teacher 2026-12-14) ----------
  // The reactants come in, their atoms bunch into the activated complex (held in a dashed box with its formula), then
  // move apart into the products. Molecules: [kind, x, y, ang] at the moment they touch (picture units from the centre);
  // each atom goes from its place there to the nearest free atom of the same element in the products.
  const CX_STEPS = [
    { r: [['HBr', 0, 13, 0], ['O2', 0, -13, 0]], p: [['HOOBr', 4, 0, 0]] },
    { r: [['HOOBr', -2, -13, 0], ['HBr', 2, 15, Math.PI]], p: [['HOBr', -6, -14, 0], ['HOBr', 6, 14, Math.PI]] },
    { r: [['HOBr', -22, -15, 0], ['HOBr', 22, 15, Math.PI], ['HBr', 24, -15, 0], ['HBr', -24, 15, Math.PI]],
      p: [['H2O', -24, -14, 0], ['H2O', 24, 14, Math.PI], ['Br2', 24, -14, 0], ['Br2', -24, 14, 0]] }
  ];
  const cxAtoms = list => list.flatMap(([k, x, y, ang], m) => FSHAPE[k].map(([el, dx, dy]) => {
    const c = Math.cos(ang), sn = Math.sin(ang);
    return { el, x: x + (c * dx - sn * dy) * FM, y: y + (sn * dx + c * dy) * FM, m };
  }));
  const CX_PATHS = CX_STEPS.map(S => {
    const A = cxAtoms(S.r), B = cxAtoms(S.p), used = new Set(), pairs = [];
    A.forEach((a, i) => B.forEach((b, j) => { if (a.el === b.el) pairs.push([Math.hypot(a.x - b.x, a.y - b.y), i, j]); }));
    pairs.sort((u, v) => u[0] - v[0]);
    const to = [], done = new Set();
    pairs.forEach(([, i, j]) => { if (!done.has(i) && !used.has(j)) { to[i] = j; done.add(i); used.add(j); } });
    return A.map((a, i) => ({ a, b: B[to[i]] }));
  });
  // dir: the way a molecule centred at (x, y) comes in from or leaves to
  const cxDir = (x, y) => { const L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
  // k: the step (0 to 2); t: seconds; showCx: name the complex (false: "?")
  function complexScene(g, W, H, k, t, showCx) {
    const p = pal(); bg(g, W, H, p);
    const S = CX_STEPS[k], P = CX_PATHS[k], cx = 260, cy = 112, per = 8, v = t % per, Z = 1.6;   // Z: drawn bigger
    // how far a molecule runs in or out: wide across, short up and down, so it stays in the picture; a lone product stays put
    const run = (x, y, n) => { if (n === 1) return [0, 0]; const [dx, dy] = cxDir(x, y); return [dx * 170, dy * 66]; };
    const come = ease(seg(v, 0, 1.6)), join = ease(seg(v, 1.6, 2.4)), part = ease(seg(v, 4.2, 5.0)), go = ease(seg(v, 5.0, 6.6));
    const fade = 1 - seg(v, 7.2, 8);
    const hold = v >= 2.4 && v < 4.2, jit = hold ? 1 : join * (1 - part);
    g.save(); g.globalAlpha = Math.min(fade, seg(v, 0, 0.3) * 2 + 0.0001);
    const atoms = P.map(({ a, b }, i) => {
      const [rx, ry] = run(S.r[a.m][1], S.r[a.m][2], S.r.length), [px, py] = run(S.p[b.m][1], S.p[b.m][2], S.p.length);
      // reactant place (with the run-in), the bunched complex (between, pulled in), product place (with the run-out)
      const x0 = a.x * Z + rx * (1 - come), y0 = a.y * Z + ry * (1 - come);
      const xm = (a.x + b.x) / 2 * 0.8 * Z, ym = (a.y + b.y) / 2 * 0.8 * Z;
      const x1 = b.x * Z + px * go, y1 = b.y * Z + py * go;
      let x = part > 0 ? lerp(xm, x1, part) : lerp(x0, xm, join), y = part > 0 ? lerp(ym, y1, part) : lerp(y0, ym, join);
      x += Math.sin(t * 23 + i * 1.7) * 1.6 * jit; y += Math.cos(t * 19 + i * 2.3) * 1.6 * jit;   // unstable: it shakes
      return { el: a.el, x: cx + x, y: cy + y, r: FAR[a.el] * FM * Z };
    });
    atoms.slice().sort((q1, q2) => q2.r - q1.r).forEach(q => sphere(g, p, q.x, q.y, q.r, D.COL[q.el]));
    // labels: the reactants as they come in, the products as they leave
    const lab = (list, kOut, a) => { if (a <= 0) return; g.save(); g.globalAlpha *= a;
      list.forEach(([kind, x, y]) => { const [dx, dy] = run(x, y, list.length); text(g, FLAB[kind], cx + x * Z + dx * kOut, cy + y * Z + dy * kOut + 40, p.ink, 15, 700, 'center'); });   // under each one
      g.restore(); };
    lab(S.r, 1 - come, 1 - seg(v, 0.9, 1.5));
    lab(S.p, go, seg(v, 5.2, 5.8));
    // the complex: a dashed box round the bunched atoms, named
    const box = seg(v, 2.2, 2.6) * (1 - seg(v, 4.1, 4.4));
    if (box > 0) {
      const xs = atoms.map(q => q.x), ys = atoms.map(q => q.y), r = 22;
      const x0 = Math.min(...xs) - r, x1 = Math.max(...xs) + r, y0 = Math.min(...ys) - r, y1 = Math.max(...ys) + r;
      g.save(); g.globalAlpha *= box; g.strokeStyle = p.accent; g.lineWidth = 2; g.setLineDash([6, 5]);
      rrect(g, x0, y0, x1 - x0, y1 - y0, 10); g.stroke(); g.restore();
      g.save(); g.globalAlpha *= box;
      text(g, 'activated complex', cx, y0 - 12, p.accent, 16, 700, 'center');
      text(g, showCx ? KC.MECH.hbr.steps[k].cx : '?', cx, y1 + 30, p.accent, 22, 700, 'center');
      g.restore();
    }
    g.restore();
    text(g, 'Step ' + (k + 1), 18, 26, p.dim, 15, 700, 'left');
  }

  // ---------- Part 1.4: the rate-determining step: three gates, one after another ----------
  // Each gate passes one particle every tau seconds; particles arrive every 0.25 s. Overall rate = the slowest gate.
  const GATES = { base: [2, 0.4, 0.4], fast2: [2, 0.1, 0.4], fast1: [1, 0.4, 0.4] };
  function gates(tau, N) {
    const out = [], arr = 0.25, travel = 0.6; let d = [0, 0, 0].map(() => -Infinity);
    for (let n = 0; n < N; n++) {
      const a = n * arr, ev = { a, s: [], e: [] };
      let ready = a;
      for (let k = 0; k < 3; k++) { const s = Math.max(ready, d[k]); ev.s.push(s); ev.e.push(s + tau[k]); d[k] = s + tau[k]; ready = s + tau[k] + travel; }
      out.push(ev);
    }
    return out;
  }
  function rdsScene(g, W, H, t, key) {
    const p = pal(); bg(g, W, H, p);
    const tau = GATES[key], EV = gates(tau, 140), v = t % 30, y = 140, GX = [150, 290, 430], gw = k => 18 + 30 / tau[k] * 0.4;
    // the track
    g.save(); g.strokeStyle = p.grid; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(20, y); g.lineTo(505, y); g.stroke(); g.restore();
    GX.forEach((x, k) => {
      const w = Math.min(40, gw(k)), slow = tau[k] >= 1;
      g.save(); g.fillStyle = slow ? hexA(p.hot, 0.25) : hexA(p.cat, 0.2); g.strokeStyle = slow ? p.hot : p.cat; g.lineWidth = 2;
      rrect(g, x - 26, y - 44, 52, 88, 8); g.fill(); g.stroke(); g.restore();
      g.save(); g.fillStyle = p.stage; g.fillRect(x - w / 2, y - 14, w, 28); g.restore();
      text(g, 'step ' + (k + 1), x, y - 54, p.ink, 13, 700, 'center');
      text(g, slow ? 'slow' : 'fast', x, y + 64, slow ? p.hot : p.cat, 13, 700, 'center');
    });
    // particles: queued, in a gate, moving between gates, or done
    let queue = 0, done = 0;
    EV.forEach(ev => {
      if (ev.a > v) return;
      let x;
      if (v < ev.s[0]) { x = GX[0] - 40 - queue * 14; queue++; if (x < 14) return; }
      else if (v >= ev.e[2] + 0.6) { done++; return; }
      else {
        let k = 0; while (k < 2 && v >= ev.e[k]) k++;
        if (v >= ev.s[k] && v < ev.e[k]) x = GX[k];
        else if (v >= ev.e[k]) x = GX[k] + (v - ev.e[k]) / 0.6 * 70;
        else { const from = GX[k - 1], prev = ev.e[k - 1], to = GX[k]; x = Math.min(to - 16, from + (v - prev) / 0.6 * (to - from)); }
      }
      sphere(g, p, x, y, 8, '#4a9be8');
    });
    const rate = EV.filter(ev => ev.e[2] > v - 10 && ev.e[2] <= v).length;
    text(g, 'made in the last 10 s: ' + rate, W / 2, H - 20, p.ink, 15, 700, 'center');
    text(g, 'waiting: ' + queue, 20, 40, p.dim, 12, 600, 'left');
  }

  // ---------- Part 1.4: the PE diagram of a three-step mechanism ----------
  const MECH_PE = [0, 82, 22, 52, -6, 18, -55];   // reactants, peak 1, intermediate, peak 2, intermediate, peak 3, products
  function mechPEScene(g, W, H, f) {
    const p = pal(); bg(g, W, H, p);
    const b = { x: 50, y: 24, w: 420, h: 236 }, Y = e => b.y + b.h - (e + 70) / 170 * b.h, X = a => b.x + a * b.w;
    g.save(); g.strokeStyle = p.line; g.lineWidth = 1.6; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x, b.y + b.h); g.lineTo(b.x + b.w, b.y + b.h); g.stroke(); g.restore();
    g.save(); g.translate(b.x - 14, b.y + b.h / 2); g.rotate(-Math.PI / 2); text(g, 'Potential energy', 0, 0, p.ink, 12, 600, 'center'); g.restore();
    text(g, 'Reaction progress', b.x + b.w / 2, b.y + b.h + 18, p.ink, 12, 600, 'center');
    const E = MECH_PE, segs = [[0, 1 / 3], [1 / 3, 2 / 3], [2 / 3, 1]], on = Math.round(clamp(f, 0, 3));
    segs.forEach(([a0, a1], k) => {
      const hh = hump(E[2 * k], E[2 * k + 2], E[2 * k + 1]);
      g.save(); g.strokeStyle = on === k + 1 ? (k === 0 ? p.hot : p.cat) : p.accent; g.lineWidth = on === k + 1 ? 3.4 : 2.4; g.beginPath();
      for (let a = 0; a <= 1.0001; a += 0.02) { const x = X(lerp(a0, a1, a)), y = Y(hh(a)); a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
      text(g, 'step ' + (k + 1), X((a0 + a1) / 2), Y(E[2 * k + 1]) - 10, on === k + 1 ? p.ink : p.dim, 12, 700, 'center');
      if (on === k + 1) {
        const x = X(lerp(a0, a1, 0.14)), col = k === 0 ? p.hot : p.cat;   // on the flat start of the hump, clear of the curve
        g.save(); g.strokeStyle = hexA(p.line, 0.35); g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(a0), Y(E[2 * k])); g.lineTo(x + 4, Y(E[2 * k])); g.stroke(); g.restore();
        g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(x, Y(E[2 * k])); g.lineTo(x, Y(E[2 * k + 1]) + 7); g.stroke();
        g.beginPath(); g.moveTo(x, Y(E[2 * k + 1])); g.lineTo(x - 5, Y(E[2 * k + 1]) + 10); g.lineTo(x + 5, Y(E[2 * k + 1]) + 10); g.closePath(); g.fill(); g.restore();
        text(g, 'Ea', x - 7, (Y(E[2 * k]) + Y(E[2 * k + 1])) / 2 + 5, col, 14, 700, 'right');
      }
    });
    text(g, 'reactants', X(0.03), Y(0) + 18, p.dim, 11, 600, 'left');
    text(g, 'products', X(0.97), Y(E[6]) + 18, p.dim, 11, 600, 'right');
    text(g, 'intermediates', X(1 / 3), Y(E[2]) + 22, p.dim, 11, 600, 'center'); text(g, 'intermediates', X(2 / 3), Y(E[4]) + 22, p.dim, 11, 600, 'center');
  }

  // ---------- Part 1.4: real catalysts ----------
  // an enzyme (maltase) and its substrate (maltose): the shapes fit, the bond breaks, two glucose leave
  function enzymeScene(g, W, H, t) {
    const p = pal(); bg(g, W, H, p);
    const v = t % 7, ex = 260, ey = 190;
    // the enzyme: a large shape with a pocket on top
    g.save(); g.fillStyle = hexA(p.cat, 0.35); g.strokeStyle = p.cat; g.lineWidth = 2.4; g.beginPath();
    g.moveTo(ex - 120, ey + 60); g.quadraticCurveTo(ex - 140, ey - 20, ex - 70, ey - 40); g.lineTo(ex - 46, ey - 40); g.lineTo(ex - 30, ey - 10); g.lineTo(ex + 30, ey - 10); g.lineTo(ex + 46, ey - 40); g.lineTo(ex + 70, ey - 40);
    g.quadraticCurveTo(ex + 140, ey - 20, ex + 120, ey + 60); g.closePath(); g.fill(); g.stroke(); g.restore();
    text(g, 'maltase (enzyme)', ex, ey + 40, p.ink, 14, 700, 'center');
    // the substrate: two hexagon rings joined
    const ring6 = (x, y, col) => { g.save(); g.fillStyle = hexA(col, 0.8); g.strokeStyle = p.line; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; i ? g.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20) : g.moveTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20); } g.closePath(); g.fill(); g.stroke(); g.restore(); };
    const inY = lerp(40, ey - 32, ease(seg(v, 0.3, 2))), split = ease(seg(v, 2.8, 4.6)), outY = inY - split * 120;
    const dx = 24 + split * 70;
    if (split < 0.05) { g.save(); g.strokeStyle = p.line; g.lineWidth = 3; g.beginPath(); g.moveTo(ex - dx + 18, inY); g.lineTo(ex + dx - 18, inY); g.stroke(); g.restore(); }
    else if (split < 0.6) flashAt(g, ex, inY, 1 - split / 0.6, 22);
    ring6(ex - dx, split > 0 ? lerp(inY, outY, split) : inY, '#f6e39a'); ring6(ex + dx, split > 0 ? lerp(inY, outY, split) : inY, '#f6e39a');
    text(g, split > 0.5 ? 'glucose + glucose' : 'maltose', ex, Math.min(inY, split > 0 ? lerp(inY, outY, split) : inY) - 30, p.ink, 13, 700, 'center');
  }
  // a catalytic converter, up close (teacher 2026-12-14): CO, O₂ and NO land on the Pt and stick (dashed lines to the
  // surface), bonds break on the metal, the atoms slide and join, and CO₂, N₂ and O₂ leave. The Pt is the same after.
  // Left: 2 CO + O₂ → 2 CO₂. Right: 2 NO → N₂ + O₂ (N₂ leaves first, then the two O join).
  const atomCol = (p, el) => el === 'C' && p.dark ? '#8a93a3' : el === 'Pt' ? '#c9ced8' : D.COL[el];
  const CV_R = { C: 12, O: 11.5, N: 12 }, CV_Y = 178, CV_TOP = 204;
  function converterScene(g, W, H, t) {
    const p = pal(); bg(g, W, H, p);
    const per = 11.5, v = t % per, fade = 1 - seg(v, 10.8, 11.5);
    // the Pt surface
    g.save(); g.fillStyle = p.panel; g.fillRect(0, CV_TOP + 12, W, H - CV_TOP - 12); g.restore();
    for (let x = 14; x < W; x += 24) sphere(g, p, x, CV_TOP + 12, 12, '#c9ced8');
    text(g, 'Pt surface', W / 2, H - 10, p.ink, 14, 700, 'center');
    const fall = ease(seg(v, 0, 1.8)), drop = y => lerp(-30, CV_Y, fall);   // the gases come down onto the metal
    const lift = (a, b) => ease(seg(v, a, b));                                 // a product leaves
    const atoms = [];   // [el, x, y, stuck]
    const put = (el, x, y, stuck) => atoms.push([el, x, y, stuck]);
    // left: 2 CO + O₂. O₂ splits (2.6–3.4), each O slides to a CO (3.4–4.6), CO₂ leaves (5.0–7.0)
    const sp = ease(seg(v, 2.6, 3.4)), sl = ease(seg(v, 3.4, 4.6)), up1 = lift(5.0, 7.0), yL = up1 > 0 ? lerp(CV_Y, -40, up1) : drop();
    put('O', 48, yL, !up1); put('C', 70, yL, !up1); put('C', 190, yL, !up1); put('O', 212, yL, !up1);
    put('O', lerp(lerp(120, 106, sp), 92, sl), yL, !up1); put('O', lerp(lerp(140, 154, sp), 168, sl), yL, !up1);
    // right: 2 NO. Each splits (2.6–3.4), the N slide together (3.4–4.6) and leave (5.0–7.0), then the O (6.0–7.2, 7.6–9.6)
    const yR = drop(), upN = lift(5.0, 7.0), so = ease(seg(v, 6.0, 7.2)), upO = lift(7.6, 9.6);
    const yN = upN > 0 ? lerp(CV_Y, -40, upN) : yR, yO = upO > 0 ? lerp(CV_Y, -40, upO) : yR;
    put('N', lerp(lerp(318, 330, sp), 358, sl), yN, !upN); put('N', lerp(lerp(424, 412, sp), 381, sl), yN, !upN);
    put('O', lerp(lerp(296, 288, sp), 358, so), yO, !upO); put('O', lerp(lerp(446, 454, sp), 381, so), yO, !upO);
    g.save(); g.globalAlpha = fade;
    // stuck to the metal: a short dashed line down to the surface
    if (fall >= 1) atoms.forEach(([el, x, y, stuck]) => { if (!stuck || y < CV_Y - 1) return;
      g.save(); g.strokeStyle = p.accent; g.lineWidth = 1.6; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x, y + CV_R[el]); g.lineTo(x, CV_TOP + 2); g.stroke(); g.restore(); });
    atoms.forEach(([el, x, y]) => sphere(g, p, x, y, CV_R[el], atomCol(p, el), el, el === 'C' || el === 'N' ? '#ffffff' : '#1d2433'));
    // a bond forms on the surface: the yellow burst
    [[81, 4.6], [179, 4.6], [370, 4.6], [370, 7.2]].forEach(([x, at]) => { const a = 1 - seg(v, at, at + 0.45); if (v >= at && a > 0) flashAt(g, x, CV_Y, a, 22); });
    // names: the gases coming in and going out
    const name = (s, x, y, a) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; text(g, s, x, y, p.ink, 14, 700, 'center'); g.restore(); };
    const inA = 1 - seg(v, 1.5, 2.2);
    name('CO', 59, yL - 22, inA); name('O₂', 130, yL - 22, inA); name('CO', 201, yL - 22, inA); name('NO', 307, yR - 22, inA); name('NO', 435, yR - 22, inA);
    name('CO₂', 70, yL - 22, seg(v, 5.2, 5.6)); name('CO₂', 190, yL - 22, seg(v, 5.2, 5.6));
    name('N₂', 370, yN - 22, seg(v, 5.2, 5.6)); name('O₂', 370, yO - 22, seg(v, 7.8, 8.2));
    g.restore();
    // what is happening, one short line
    const cap = v < 2.6 ? 'The gases land on the Pt and stick' : v < 3.4 ? 'Bonds break on the surface' : v < 5.0 ? 'The atoms move and join' : v < 10 ? 'The products leave' : 'The Pt is unchanged';
    text(g, cap, W / 2, 26, p.dim, 15, 700, 'center');
  }

  // ---------- Part 1.4: acid catalysis, step by step (teacher 2026-12-14) ----------
  // HCOOH + H⁺ → HCOOH₂⁺; HCOOH₂⁺ → HCO⁺ + H₂O; HCO⁺ → CO + H⁺. H⁺ is drawn in the acid red, with a ring and
  // "catalyst" while it is free: it is used in step 1 (the H it brings becomes part of the H₂O and goes white) and made
  // again in step 3 (the H on the carbon leaves as H⁺ and turns red). n: the Next step state, e: seconds since it began.
  const AC_Z = 2.4, AC_R = { H: 6, C: 7.5, O: 7 };
  // atoms of HCOOH, then the H⁺: [el, x, y] (units, from the acid's centre)
  const AC = { Hc: ['H', -13, 3], C: ['C', 0, 0], O1: ['O', 5, -11], O2: ['O', 11, 8], Ho: ['H', 21, 6], Hp: ['H', 12, 19] };
  function acidCatScene(g, W, H, n, e, t) {
    const p = pal(); bg(g, W, H, p);
    const cx = 240, cy = 106, red = A.C.acid, Z = AC_Z;
    const k = n >= 1 && n <= 3 ? ease(seg(e, 0, 1.6)) : 1;   // progress of the step being played
    const at = (s) => s >= 4 ? 1 : n > s ? 1 : n === s ? k : 0;   // how far step s has gone
    const s1 = at(1), s2 = at(2), s3 = at(3);
    // the H⁺ comes in (step 1); the H₂O group moves off (step 2); the H on the carbon leaves (step 3)
    const hpFrom = [70, 32], hp = [lerp(hpFrom[0], AC.Hp[1], s1), lerp(hpFrom[1], AC.Hp[2], s1)];
    const w = [44 * s2, 22 * s2], hc = [-46 * s3, 26 * s3];
    const pos = {
      Hc: [AC.Hc[1] + hc[0], AC.Hc[2] + hc[1]], C: [0, 0], O1: [5, -11],
      O2: [11 + w[0], 8 + w[1]], Ho: [21 + w[0], 6 + w[1]], Hp: [hp[0] + w[0], hp[1] + w[1]]
    };
    const P = key => [cx + pos[key][0] * Z, cy + pos[key][1] * Z];
    // colours: the H⁺ red until it is in the water; the carbon's H turns red as it leaves as H⁺
    const mix = (c1, c2, q) => { const a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16), ch = sh => Math.round(lerp((a >> sh) & 255, (b >> sh) & 255, q));
      return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1); };
    const hW = D.COL.H, col = { Hc: mix(hW, red, s3), C: atomCol(p, 'C'), O1: D.COL.O, O2: D.COL.O, Ho: hW, Hp: mix(red, hW, s2) };
    ['O1', 'O2', 'C', 'Hc', 'Ho', 'Hp'].forEach(key => { const [x, y] = P(key), el = AC[key][0];
      sphere(g, p, x, y, AC_R[el] * Z, col[key], el, el === 'C' ? '#ffffff' : '#1d2433'); });
    // the free H⁺ (at the start, then the new one at the end): a pulsing red ring and its name
    const ring = (key, a) => { if (a <= 0) return; const [x, y] = P(key), r = AC_R.H * Z + 6 + Math.sin(t * 4) * 2;
      g.save(); g.globalAlpha = a; g.strokeStyle = red; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); g.restore();
      g.save(); g.globalAlpha = a; text(g, 'H⁺ (catalyst)', x, y + r + 20, red, 15, 700, 'center'); g.restore(); };
    ring('Hp', 1 - s1); ring('Hc', s3);
    // names of the other species, and the charge on the ion
    const name = (s, x, y, a) => { if (a > 0) { g.save(); g.globalAlpha = a; text(g, s, x, y, p.ink, 16, 700, 'center'); g.restore(); } };
    const st = n >= 4 ? 4 : n, gone = 1 - seg(k, 0, 0.45), come = seg(k, 0.55, 1);   // an old name fades out before the new one comes in
    name('HCOOH', cx, cy + 62, st === 0 ? 1 : st === 1 ? gone : 0);
    name('HCOOH₂⁺', cx, cy + 74, st === 1 ? come : st === 2 ? gone : 0);
    name('HCO⁺', cx - 10, cy + 52, st === 2 ? come : st === 3 ? gone : 0);
    name('H₂O', cx + 82 * Z, cy + 34 * Z, st === 2 ? come : st >= 3 ? 1 : 0);
    name('CO', cx + 4, cy + 52, st === 3 ? come : st >= 4 ? 1 : 0);
    // what each step does with H⁺
    const cap = ['HCOOH → CO + H₂O, with H⁺ as the catalyst', 'Step 1: H⁺ is used', 'Step 2: H₂O leaves', 'Step 3: H⁺ is made again', 'H⁺ is used, then made again: it is the catalyst'][Math.min(n, 4)];
    text(g, cap, W / 2, H - 14, n === 1 || n === 3 || n >= 4 ? red : p.ink, 16, 700, 'center');
  }

  // ---------- Part 1.2: a small looping picture for each factor tile ("What could change a rate?") ----------
  // Drawn 240 × 140 on a clear canvas (the tile shows through). key: surface, temp, nature, pressure, conc, cat.
  const ICON_W = 240, ICON_H = 140;
  function cubeAt(g, x, y, d, col) {   // an isometric cube, d its edge: top lightest, left middle, right darkest
    const c = d * 0.866, h = d * 0.5;
    const face = (pts, f) => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(x + a, y + b) : g.moveTo(x + a, y + b)); g.closePath(); g.fillStyle = f; g.fill(); g.stroke(); };
    face([[0, -d], [c, -d - h], [0, -d - 2 * h], [-c, -d - h]].map(([a, b]) => [a, b + h + d * 0]), A.shade(col, 0.22));
    face([[-c, -h], [0, 0], [0, d], [-c, d - h]].map(([a, b]) => [a, b - d + h]), col);
    face([[c, -h], [0, 0], [0, d], [c, d - h]].map(([a, b]) => [a, b - d + h]), A.shade(col, -0.22));
  }
  function factorIcon(g, W, H, key, t) {
    const p = pal(); g.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    if (key === 'surface') {
      // one cube cracks into 8 pieces that drift apart, then each piece cracks into 8 (64): the same solid, cut smaller,
      // so there are more faces on the outside each time. 9 s loop: hold, crack, apart, hold, crack, apart, hold, fade.
      const L = 56, u = t % 9, col = p.dark ? '#d9d4c8' : '#ebe7dc', S = 0.32;
      const lvl = u < 1.5 ? 0 : u < 4.7 ? 1 : 2;
      const s1 = lvl === 0 ? 0 : ease(clamp((u - 1.7) / 1.3, 0, 1)) * S, s2 = lvl < 2 ? 0 : ease(clamp((u - 4.9) / 1.3, 0, 1)) * S;
      const n = [1, 2, 4][lvl], d = L / n, cs = [];
      // each piece sits inside the piece it came from: at the moment of a crack the pieces fill the old cube exactly
      const off = q => lvl === 0 ? 0 : lvl === 1 ? (q - 0.5) * (L / 2) * (1 + s1)
        : (Math.floor(q / 2) - 0.5) * (L / 2) * (1 + s1) + ((q % 2) - 0.5) * (L / 4) * (1 + s2);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let z = 0; z < n; z++) cs.push([off(i), off(j), off(z)]);
      cs.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));   // back to front, seen from above
      g.globalAlpha = u < 0.4 ? u / 0.4 : u > 8.4 ? 1 - (u - 8.4) / 0.6 : 1;
      g.strokeStyle = p.dark ? '#7d7768' : '#8a8475'; g.lineWidth = lvl === 2 ? 0.8 : 1.1;
      cs.forEach(([x, y, z]) => cubeAt(g, cx + (x - y) * 0.866, cy - 2 + (x + y) * 0.5 - z + d * 0.5, d, col));
      g.globalAlpha = 1;
    } else if (key === 'temp') {
      // particles in a box shaking harder and faster; a thermometer beside them rises with them
      const k = (t % 6) / 6, amp = 1 + 7 * k, f = 6 + 20 * k;
      const bx = 52, by = 22, bw = 118, bh = 96;
      g.fillStyle = p.dark ? '#101c34' : '#eef6fc'; rrect(g, bx, by, bw, bh, 8); g.fill(); g.strokeStyle = p.line; g.lineWidth = 1.4; g.stroke();
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
        const i = r * 4 + c, x = bx + 22 + c * 25 + amp * Math.sin(t * f + rnd(i, 61) * 9), y = by + 22 + r * 26 + amp * Math.cos(t * f * 1.13 + rnd(i, 62) * 9);
        sphere(g, p, x, y, 8, A.shade('#4a9be8', -0.1 + 0.25 * k));
      }
      const tx = 196, ty = 24, th = 86;
      g.fillStyle = p.dark ? '#1c2742' : '#ffffff'; rrect(g, tx - 6, ty, 12, th, 6); g.fill(); g.strokeStyle = p.line; g.lineWidth = 1.4; g.stroke();
      g.fillStyle = p.hot; circ(g, tx, ty + th + 4, 9); rrect(g, tx - 3, ty + th - (12 + 64 * k), 6, 12 + 64 * k, 3); g.fill();
    } else if (key === 'nature') {
      // two atoms as Bohr diagrams, Li and K: the same one outer electron, held at very different distances
      const atom = (x, y, shells, sym) => {
        const r0 = 10, dr = shells.length > 2 ? 8.5 : 11;
        g.fillStyle = p.dark ? '#ff8a6a' : '#e8503a'; circ(g, x, y, 6.5);
        shells.forEach((ne, si) => {
          const r = r0 + dr * (si + 1), outer = si === shells.length - 1;
          g.strokeStyle = outer ? p.accent : hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.35); g.lineWidth = outer ? 1.8 : 1;
          g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
          for (let e = 0; e < ne; e++) {
            const a = e / ne * Math.PI * 2 + (outer ? t * 0.9 : t * 0.25 * (si % 2 ? -1 : 1));
            g.fillStyle = outer ? p.accent : p.line; circ(g, x + Math.cos(a) * r, y + Math.sin(a) * r, outer ? 3.6 : 2.2);
          }
        });
        text(g, sym, x, y + 3.5, '#ffffff', 8.5, 700, 'center');
      };
      atom(62, 64, [2, 1], 'Li'); atom(166, 64, [2, 8, 8, 1], 'K');
      text(g, 'Li', 62, 132, p.ink, 13, 700, 'center'); text(g, 'K', 166, 132, p.ink, 13, 700, 'center');
    } else if (key === 'pressure') {
      // a tube closed by a piston that pushes in: the same particles zip around in less and less room
      const k = ease(clamp(((t % 6) - 0.6) / 3.6, 0, 1)), x0 = 22, x1 = 196, y0 = 38, y1 = 102, xp = lerp(x1, x0 + 66, k);
      g.fillStyle = p.dark ? '#101c34' : '#eef6fc'; g.fillRect(x0, y0, xp - x0, y1 - y0);
      const tri = u => { u = ((u % 2) + 2) % 2; return u < 1 ? u : 2 - u; };
      for (let i = 0; i < 12; i++) {
        const u = tri(rnd(i, 71) * 2 + t * (0.5 + rnd(i, 72) * 0.7)), v = tri(rnd(i, 73) * 2 + t * (0.4 + rnd(i, 74) * 0.6));
        sphere(g, p, x0 + 6 + u * (xp - x0 - 12), y0 + 6 + v * (y1 - y0 - 12), 4.5, '#62c27a');
      }
      g.strokeStyle = p.line; g.lineWidth = 2; g.beginPath(); g.moveTo(x1 + 8, y0); g.lineTo(x0, y0); g.lineTo(x0, y1); g.lineTo(x1 + 8, y1); g.stroke();
      g.fillStyle = p.metal; g.fillRect(xp, y0 + 2, 8, y1 - y0 - 4); g.fillRect(xp + 8, cy - 4, W - 18 - xp, 8); rrect(g, W - 18, cy - 16, 8, 32, 2); g.fill();
      g.strokeStyle = p.line; g.lineWidth = 1.2; g.strokeRect(xp, y0 + 2, 8, y1 - y0 - 4);
    } else if (key === 'conc') {
      // a small beaker: more and more H⁺ (acid red) in the same water
      const bx = 70, bt = 16, bw = 100, bh = 100, surf = bt + 22, n = 2 + Math.floor(((t % 7) / 7) * 15);
      SD.beaker(g, p, bx, bt, bw, bh, surf, { col: p.dark ? '#5d86c9' : '#bcdcf2', a: 0.45 }, { ticks: false, inside: () => {
        for (let i = 0; i < n; i++) {
          const x = bx + 16 + rnd(i, 81) * (bw - 32) + 3 * Math.sin(t * 1.3 + i), y = surf + 12 + rnd(i, 82) * (bh - 30) + 3 * Math.cos(t * 1.1 + i * 2);
          sphere(g, p, x, y, 6.5, A.C.acid); text(g, '+', x, y + 3.2, '#ffffff', 9, 700, 'center');
        }
      } });
      text(g, 'H⁺', bx + bw + 22, surf + 30, A.C.acid, 14, 700, 'center');
    } else if (key === 'cat') {
      // a catalyst (teal, a small notch for a mouth) and a molecule: a triangle joined to a square. The triangle slides
      // into the notch (it is the notch's shape), the square breaks off, then the triangle leaves too, and the catalyst
      // is left as it was. 5 s loop.
      const u = t % 5, kx = 84, R = 28, half = 0.16 * Math.PI;
      g.fillStyle = p.cat; g.beginPath(); g.moveTo(kx, cy); g.arc(kx, cy, R, half, Math.PI * 2 - half); g.closePath(); g.fill();
      g.fillStyle = p.dark ? '#0b1020' : '#ffffff'; circ(g, kx + 3, cy - 15, 3.2);
      const TW = R * Math.cos(half), TH = R * Math.sin(half), SQ = 22, tri = '#f0a640', sq = '#9fd3f0';
      const come = ease(clamp(u / 1.4, 0, 1)), brk = ease(clamp((u - 2.0) / 0.8, 0, 1)), go = ease(clamp((u - 2.9) / 1.1, 0, 1));
      const tx = lerp(W + 12, kx + 1, come) + go * (W - kx + 30), ty = cy - go * 30;   // the triangle's tip
      g.strokeStyle = p.line; g.lineWidth = 1.4;
      if (u < 4.2) {   // the square: joined to the triangle's flat side until it breaks off, then it drifts away
        const sx = u < 2.0 ? tx + TW : kx + 1 + TW + brk * 44, sy = u < 2.0 ? cy : cy + brk * 28;
        g.save(); g.globalAlpha = 1 - clamp((u - 3.5) / 0.6, 0, 1);
        g.translate(sx + SQ / 2, sy); g.rotate(brk * 0.6); g.fillStyle = sq; g.fillRect(-SQ / 2, -SQ / 2, SQ, SQ); g.strokeRect(-SQ / 2, -SQ / 2, SQ, SQ);
        g.restore();
        if (brk > 0 && brk < 0.7) { g.globalAlpha = 1 - brk / 0.7; flashAt(g, kx + 1 + TW, cy, 1, 13); g.globalAlpha = 1; }
      }
      if (u < 4.2) { g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + TW, ty - TH); g.lineTo(tx + TW, ty + TH); g.closePath(); g.fillStyle = tri; g.fill(); g.stroke(); }
    }
    g.restore();
  }

  // ---------- Part 1.2: which state reacts fastest: (aq) > (g) > (l) > (s), one panel per Next step ----------
  // f: how many panels are showing (0 to 4, fractional while one fades in). 720 wide. Each panel is a small loop:
  // ions moving through water (a flash where a + meets a −), fast gas molecules, a liquid's close particles sliding
  // slowly, a solid's lattice vibrating in place with its surface particles outlined (only those can be hit).
  const STATES = [['(aq)', 'ions in water'], ['(g)', 'gas'], ['(l)', 'liquid'], ['(s)', 'solid']];
  function statesScene(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const PW = 140, PH = 150, GAP = 46, X0 = (W - (4 * PW + 3 * GAP)) / 2, Y0 = 26;
    const tri = u => { u = ((u % 2) + 2) % 2; return u < 1 ? u : 2 - u; };
    STATES.forEach(([sym, name], i) => {
      const a = clamp(f - i, 0, 1); if (a <= 0) return;
      const px = X0 + i * (PW + GAP), py = Y0 + (1 - ease(a)) * 14;
      g.save(); g.globalAlpha = a;
      if (i) text(g, '>', px - GAP / 2, py + PH / 2 + 10, p.ink, 30, 700, 'center');
      g.save(); rrect(g, px, py, PW, PH, 10);
      g.fillStyle = i === 0 ? (p.dark ? '#16325a' : '#dcefff') : (p.dark ? '#101c34' : '#eef6fc'); g.fill(); g.clip();
      if (i === 0) {   // (aq): ions spread through the water, already apart, meeting often
        const ions = [];
        for (let k = 0; k < 12; k++) {
          const x = px + 12 + tri(rnd(k, 91) * 2 + t * (0.18 + rnd(k, 92) * 0.16)) * (PW - 24), y = py + 12 + tri(rnd(k, 93) * 2 + t * (0.15 + rnd(k, 94) * 0.14)) * (PH - 24);
          ions.push({ x, y, plus: k % 2 === 0 });
        }
        ions.forEach(q => sphere(g, p, q.x, q.y, 7, q.plus ? A.C.cation : A.C.anion, q.plus ? '+' : '−', '#1d2433'));
        ions.forEach(q => { if (!q.plus) return; ions.forEach(r => { if (!r.plus && Math.hypot(q.x - r.x, q.y - r.y) < 15) flashAt(g, (q.x + r.x) / 2, (q.y + r.y) / 2, 1, 9); }); });
      } else if (i === 1) {   // (g): molecules far apart, moving fast
        for (let k = 0; k < 8; k++) {
          const x = px + 12 + tri(rnd(k, 95) * 2 + t * (0.55 + rnd(k, 96) * 0.4)) * (PW - 24), y = py + 12 + tri(rnd(k, 97) * 2 + t * (0.5 + rnd(k, 98) * 0.4)) * (PH - 24);
          const an = rnd(k, 99) * 6 + t * (2 + rnd(k, 100) * 2), dx = Math.cos(an) * 3.5, dy = Math.sin(an) * 3.5;
          sphere(g, p, x - dx, y - dy, 5.5, '#4a9be8'); sphere(g, p, x + dx, y + dy, 5.5, '#4a9be8');
        }
      } else if (i === 2) {   // (l): close together, sliding past one another slowly
        for (let k = 0; k < 26; k++) {
          const c = k % 6, r = Math.floor(k / 6);
          const x = px + 16 + c * 19 + (r % 2) * 9 + 3.5 * Math.sin(t * 0.55 + k * 1.7) + 1.2 * Math.sin(t * 9 + k * 3);
          const y = py + PH - 14 - r * 18 + 3 * Math.cos(t * 0.5 + k * 2.3) + 1.2 * Math.cos(t * 8 + k);
          sphere(g, p, x, y, 8, '#62c27a');
        }
      } else {   // (s): locked in a lattice, vibrating in place; the outside ones (outlined) are the only ones that can be hit
        const n = 6, d = 17, x0 = px + PW / 2 - (n - 1) * d / 2, yb = py + PH - 16;
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
          const k = r * n + c, x = x0 + c * d + 0.9 * Math.sin(t * 13 + k * 2.1), y = yb - r * d + 0.9 * Math.cos(t * 11 + k * 1.3);
          sphere(g, p, x, y, 8.3, p.solid);
          if (r === n - 1 || c === 0 || c === n - 1) { g.strokeStyle = p.accent; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 9.2, 0, Math.PI * 2); g.stroke(); }
        }
      }
      g.restore();
      g.strokeStyle = p.line; g.lineWidth = 1.6; rrect(g, px, py, PW, PH, 10); g.stroke();
      text(g, sym, px + PW / 2, py + PH + 34, p.ink, 24, 700, 'center');
      text(g, name, px + PW / 2, py + PH + 58, p.dim, 14, 600, 'center');
      g.restore();
    });
    if (f >= 4) text(g, 'fastest', X0 + PW / 2, Y0 - 8, p.cat, 12.5, 700, 'center');
    if (f >= 4) text(g, 'slowest', X0 + 3 * (PW + GAP) + PW / 2, Y0 - 8, p.hot, 12.5, 700, 'center');
  }

  // the middle of the particle box (x 18, y 34, 330 × 250) in the collision and three-particle scenes: where Start sits
  const BOX_MID = [18 + 165, 34 + 125];
  Object.assign(D, { ICON_W, ICON_H, factorIcon, BOX_MID, statesScene, STATES, orientScene, ORIENT, drawWorld, FACT, factorScene, bondsScene, CASES, closeScene, crowdScene, Tof, morse, bondScene, hump, dhScene, keScene, keEaAt, EA_CASE, eaScene, sideScene, readScene, whyScene, fiveScene, complexScene, acidCatScene, GATES, gates, rdsScene, MECH_PE, mechPEScene, enzymeScene, converterScene });
})(window);
