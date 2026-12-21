/* StDraw2: canvas scenes for Guide 2, Solutions and Dilutions (Chemistry 11H, Unit 4, Part 1.3).
   Same look as Guide 1 (StDraw on top of AbDraw: ink outlines in light mode, the night lab in dark mode). Every scene is
   drawn from a state f (0, 1, 2, …) that the stage eases toward the step the teacher is on, and t (seconds) for drift.
   Particle counts in a window are representative; every number on the stage is real (booklet masses, StChem).
   Ion colours (AGENTS.md): cations rose, anions yellow, H₃O⁺ red, molecules grey. Particles never want or take anything. */
(function (global) {
  'use strict';
  const A = global.AbDraw, D = global.StDraw;
  const { text, rrect, hexA, shade, ease, clamp, rnd, circ, tri, haze, DPOS, DNEG } = A;
  const { bg, outline, connector, zoomRing, beaker, balance, weighBoat, heap, seg, lerp, sphere, AT } = D;

  // the ions and molecules this Guide adds to the Acids and Bases set (radius from an existing heavy atom of similar size)
  Object.assign(A.SPECIES, {
    Cu: { label: 'Cu²⁺', role: 'cation', charge: '2+', heavy: 'Mg', hs: [] },
    Ag: { label: 'Ag⁺', role: 'cation', charge: '+', heavy: 'K', hs: [] },
    Mg: { label: 'Mg²⁺', role: 'cation', charge: '2+', heavy: 'Mg', hs: [] },
    Sug: { label: 'C₁₂H₂₂O₁₁', role: 'mol', charge: '', heavy: 'S', hs: [], under: true },
    AcH: { label: 'CH₃COOH', role: 'mol', charge: '', heavy: 'Cl', hs: [], under: true },
    Ac: { label: 'CH₃COO⁻', role: 'anion', charge: '−', heavy: 'Cl', hs: [], under: true }
  });

  const pal = () => D.pal();
  const CUSO4 = '#2f7fd8';                       // copper(II) sulfate solution: the deeper, the more concentrated
  const cuAlpha = (c, p) => Math.min(0.85, (p.dark ? 0.24 : 0.12) + Math.sqrt(c / 0.6) * (p.dark ? 0.6 : 0.6));
  const WATER = p => p.dark ? '#3a6aa8' : '#9cc6ea';

  // particles spread evenly through a box (x0…x1, y0…y1), each wandering a little inside its own cell, so they never
  // pile up. Stateless, so any t can be drawn. A null in the list is an empty place: the rest keep their spots.
  function drift(g, p, list, box, t, s, seed, alpha) {
    const { x0, x1, y0, y1 } = box, n = list.length, W = x1 - x0, H = y1 - y0;
    if (!n || !(W > 0) || !(H > 0)) return;   // an empty or not-yet-filled box: nothing to place (a throw here stops every picture)
    const cols = Math.max(1, Math.round(Math.sqrt(n * W / H))), rows = Math.ceil(n / cols), cw = W / cols, ch = H / rows;
    const cell = list.map((_, i) => i).sort((a, b) => rnd(a, seed + 11) - rnd(b, seed + 11));
    list.map((key, i) => {
      const c = cell.indexOf(i), col = c % cols, row = Math.floor(c / cols), sp = 0.35 + rnd(i, seed + 3) * 0.3;
      return { key, i, z: rnd(i, 9 + seed),
        x: x0 + (col + 0.5 + (row % 2 ? 0.18 : -0.18)) * cw + Math.sin(t * sp + rnd(i, seed + 5) * 6.3) * cw * 0.22,
        y: y0 + (row + 0.5) * ch + Math.cos(t * sp * 0.8 + rnd(i, seed + 6) * 6.3) * ch * 0.2 };
    }).sort((a, b) => a.z - b.z).filter(q => q.key)
      .forEach(q => A.particle(g, q.key, q.x, q.y, s * (0.88 + q.z * 0.2), t * 0.5 + q.i * 1.7, (alpha == null ? 1 : alpha) * (0.75 + q.z * 0.25), p));
  }
  const pairs = (a, b, n) => [].concat(...Array.from({ length: n }, () => [a, b]));

  // a round window into a solution: water, the solution's tint, the particles drifting, a ring
  function lens(g, p, cx, cy, r, list, t, o) {
    o = o || {};
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = p.water || (p.dark ? '#101c34' : '#e3f1fb'); g.fill(); g.clip();
    if (o.tint) { g.fillStyle = hexA(o.tint, o.tintA || 0.18); g.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
    const s = o.size || 13, nw = o.water == null ? Math.round(r * r / 900) : o.water;
    for (let i = 0; i < nw; i++) {
      const x = tri(cx - r + 14 + rnd(i, 21) * (2 * r - 28) + (rnd(i, 23) - 0.5) * 14 * t, cx - r + 10, cx + r - 10);
      const y = tri(cy - r + 14 + rnd(i, 22) * (2 * r - 28) + (rnd(i, 24) - 0.5) * 12 * t, cy - r + 10, cy + r - 10);
      A.particle(g, 'H2O', x, y, s * 0.75, t * 0.6 + i, 0.75, p);
    }
    const m = r * 0.66;
    drift(g, p, list, { x0: cx - m, x1: cx + m, y0: cy - m, y1: cy + m * 0.9 }, t, s, o.seed || 0);
    g.restore();
    zoomRing(g, p, cx, cy, r);
  }

  // ---------- a volumetric flask (after the teacher's reference): a teardrop bulb, widest near its flat base, narrowing
  // smoothly into a long neck with one etched ring; a ground-glass collar at the mouth; a round stopper. No printed
  // numbers, so it fits any volume. The same glass as StDraw.beaker (faint tint, shadow, white shine, ink outline / glow).
  // R: the bulb's half width at its widest (y = cy); sy: where the bulb meets the neck; neckTop: the mouth (top of the collar).
  function flaskGeom(cx, by, R) {
    const sy = by - R * 2.05, nw = R * 0.19, neckTop = sy - R * 2.1, collar = 14;
    return { cx, by, R, cy: by - R * 0.5, bw: R * 0.7, nw, sy, neckTop, collar, markY: neckTop + collar + R * 0.75, joinY: sy };
  }
  function flaskPath(g, F) {
    const { cx, by, R, cy, nw, sy, neckTop, bw, collar } = F;
    g.beginPath(); g.moveTo(cx - nw - 3, neckTop); g.lineTo(cx - nw, neckTop + collar); g.lineTo(cx - nw, sy);
    g.bezierCurveTo(cx - nw, sy + R * 0.7, cx - R, cy - R * 0.85, cx - R, cy);
    g.bezierCurveTo(cx - R, cy + R * 0.32, cx - bw - R * 0.12, by, cx - bw, by);
    g.lineTo(cx + bw, by);
    g.bezierCurveTo(cx + bw + R * 0.12, by, cx + R, cy + R * 0.32, cx + R, cy);
    g.bezierCurveTo(cx + R, cy - R * 0.85, cx + nw, sy + R * 0.7, cx + nw, sy);
    g.lineTo(cx + nw, neckTop + collar); g.lineTo(cx + nw + 3, neckTop);
  }
  // o: { level: y of the liquid surface (or null), col, a, label (a caption under it), inside(): drawn in the liquid
  //      (clipped to the glass), stopper: 0 … 1 (it comes down into the neck) }
  function flask(g, p, F, o) {
    o = o || {};
    const { cx, by, R, cy, nw, neckTop, collar } = F, faint = hexA(p.dark ? '#a9c6f2' : '#1d2433', p.dark ? 0.35 : 0.3);
    g.save(); g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.1)';
    g.beginPath(); g.ellipse(cx + 5, by + 1.5, F.bw + R * 0.25, 4.5, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.save(); flaskPath(g, F); g.closePath(); g.fillStyle = p.dark ? 'rgba(150,185,235,0.06)' : 'rgba(170,198,228,0.16)'; g.fill(); g.restore();
    // the ground-glass collar (frosted)
    g.save(); g.beginPath(); g.moveTo(cx - nw - 3, neckTop); g.lineTo(cx + nw + 3, neckTop); g.lineTo(cx + nw, neckTop + collar); g.lineTo(cx - nw, neckTop + collar); g.closePath();
    g.fillStyle = p.dark ? 'rgba(200,215,240,0.2)' : 'rgba(196,204,218,0.6)'; g.fill(); g.restore();
    g.save(); g.strokeStyle = faint; g.lineWidth = 1.4; g.beginPath(); g.ellipse(cx, F.markY, nw, 2.6, 0, Math.PI, 2 * Math.PI); g.stroke(); g.restore();
    // the liquid: in the neck its surface is a meniscus, curving down to the level in the middle
    if (o.level != null && o.level < by - 0.5) {
      const lv = o.level, m = lv < F.sy ? 2.4 : 0;
      g.save(); flaskPath(g, F); g.closePath(); g.clip();
      const top = () => { g.moveTo(cx - R - 4, lv - m); g.lineTo(cx - nw, lv - m); g.quadraticCurveTo(cx, lv + m, cx + nw, lv - m); g.lineTo(cx + R + 4, lv - m); };
      g.beginPath(); top(); g.lineTo(cx + R + 4, by + 2); g.lineTo(cx - R - 4, by + 2); g.closePath();
      const col = o.col || WATER(p), a = o.a == null ? 0.45 : o.a, gr = g.createLinearGradient(0, lv, 0, by);
      gr.addColorStop(0, hexA(col, a * 0.8)); gr.addColorStop(1, hexA(shade(col, -0.15), Math.min(0.95, a * 1.15)));
      g.fillStyle = gr; g.fill();
      if (o.inside) o.inside();
      g.strokeStyle = hexA(p.dark ? '#cfe3ff' : shade(col, -0.4), 0.6); g.lineWidth = 1.2; g.beginPath(); top(); g.stroke();
      g.restore();
    } else if (o.inside) { g.save(); flaskPath(g, F); g.closePath(); g.clip(); o.inside(); g.restore(); }
    // shine: a streak round the left of the bulb, a thin one down the neck
    g.save(); g.lineCap = 'round'; g.strokeStyle = p.dark ? 'rgba(255,255,255,0.13)' : 'rgba(255,255,255,0.8)';
    g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, R * 0.78, Math.PI * 0.95, Math.PI * 1.3); g.stroke();
    g.lineWidth = 2; g.beginPath(); g.moveTo(cx - nw + 3.5, neckTop + collar + 8); g.lineTo(cx - nw + 3.5, F.sy + 6); g.stroke();
    g.restore();
    // the glass, a heavier base, the lip, then the front half of the etched ring
    g.save(); outline(g, p, 2); flaskPath(g, F); g.stroke();
    g.lineWidth = p.dark ? 2.4 : 3.4; g.beginPath(); g.moveTo(cx - F.bw + 2, by - 0.5); g.lineTo(cx + F.bw - 2, by - 0.5); g.stroke();
    g.lineWidth = p.dark ? 1.5 : 1.8; g.beginPath(); g.ellipse(cx, neckTop, nw + 3, 2, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(cx - nw, neckTop + collar); g.lineTo(cx + nw, neckTop + collar); g.globalAlpha *= 0.5; g.stroke(); g.restore();
    g.save(); g.strokeStyle = p.dark ? '#cfe0ff' : p.line; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.ellipse(cx, F.markY, nw, 2.6, 0, 0, Math.PI); g.stroke(); g.restore();
    if (o.stopper > 0) stopper(g, p, F, o.stopper);
    if (o.label) text(g, o.label, cx, by + 22, p.dim, 13.5, 700);
  }
  // a round glass stopper on a tapered plug: k 0 … 1, it comes down from above and sits in the collar
  function stopper(g, p, F, k) {
    const { cx, nw, neckTop, collar } = F, y = neckTop - (1 - ease(k)) * 46, rb = nw + 5;
    g.save(); g.globalAlpha *= Math.min(1, k * 3);
    const plug = () => { g.beginPath(); g.moveTo(cx - nw - 2.5, y - 3); g.lineTo(cx - nw + 0.5, y + collar - 2); g.lineTo(cx + nw - 0.5, y + collar - 2); g.lineTo(cx + nw + 2.5, y - 3); g.closePath(); };
    const glass = p.dark ? 'rgba(150,185,235,0.16)' : 'rgba(214,226,240,0.95)';
    plug(); g.fillStyle = p.dark ? 'rgba(200,215,240,0.22)' : '#dde3ec'; g.fill(); outline(g, p, 1.6); g.stroke(); g.shadowBlur = 0;
    g.beginPath(); g.rect(cx - 4, y - 9, 8, 7); g.fillStyle = glass; g.fill(); outline(g, p, 1.6); g.stroke(); g.shadowBlur = 0;
    g.beginPath(); g.arc(cx, y - 9 - rb + 1, rb, 0, Math.PI * 2); g.fillStyle = glass; g.fill(); outline(g, p, 1.8); g.stroke(); g.shadowBlur = 0;
    g.strokeStyle = p.dark ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.95)'; g.lineWidth = 2.5; g.lineCap = 'round';
    g.beginPath(); g.arc(cx, y - 9 - rb + 1, rb * 0.62, Math.PI * 1.05, Math.PI * 1.45); g.stroke();
    g.restore();
  }
  // a glass funnel sitting in the neck; lift raises it out, a fades it
  function funnel(g, p, F, lift, a) {
    const { cx, neckTop } = F, rim = neckTop - 36 - lift, low = neckTop - 6 - lift, end = neckTop + 30 - lift, rw = 30, sw = 3.5;
    g.save(); g.globalAlpha *= a;
    const path = () => { g.beginPath(); g.moveTo(cx - rw, rim); g.lineTo(cx - sw, low); g.lineTo(cx - sw, end); g.lineTo(cx + sw, end + 3); g.lineTo(cx + sw, low); g.lineTo(cx + rw, rim); };
    path(); g.closePath(); g.fillStyle = p.dark ? 'rgba(150,185,235,0.1)' : 'rgba(170,198,228,0.28)'; g.fill();
    g.save(); g.strokeStyle = p.dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.85)'; g.lineWidth = 2.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - rw + 8, rim + 4); g.lineTo(cx - sw - 3, low - 3); g.stroke(); g.restore();
    outline(g, p, 1.8); path(); g.stroke();
    g.beginPath(); g.ellipse(cx, rim, rw, 4, 0, 0, Math.PI * 2); g.stroke();
    g.restore();
  }

  // ---------- a volumetric pipette (after the teacher's reference): a straight top tube with one mark, an oval bulb,
  // a long stem tapering to a point. Tip at (x, tipY); fill 0 … 1 from the tip up to the mark. 150 px tall.
  const PIP = { tip: 12, stem: 56, bulb: 38, up: 44, w: 6, bw: 9 };
  PIP.len = PIP.tip + PIP.stem + PIP.bulb + PIP.up;
  function pipette(g, p, x, tipY, fill, col, a, alpha) {
    const yTip = tipY, yLow = yTip - PIP.tip, yB0 = yLow - PIP.stem, yB1 = yB0 - PIP.bulb, yTop = yB1 - PIP.up, yMark = yB1 - PIP.up * 0.5;
    const hw = PIP.w / 2, bw = PIP.bw, rr = 9;
    const path = () => {
      g.beginPath(); g.moveTo(x - 1, yTip); g.lineTo(x - hw, yLow); g.lineTo(x - hw, yB0);
      g.quadraticCurveTo(x - bw, yB0, x - bw, yB0 - rr); g.lineTo(x - bw, yB1 + rr); g.quadraticCurveTo(x - bw, yB1, x - hw, yB1);
      g.lineTo(x - hw, yTop); g.lineTo(x + hw, yTop); g.lineTo(x + hw, yB1);
      g.quadraticCurveTo(x + bw, yB1, x + bw, yB1 + rr); g.lineTo(x + bw, yB0 - rr); g.quadraticCurveTo(x + bw, yB0, x + hw, yB0);
      g.lineTo(x + hw, yLow); g.lineTo(x + 1, yTip); g.closePath();
    };
    g.save(); g.globalAlpha *= alpha == null ? 1 : alpha;
    path(); g.fillStyle = p.dark ? 'rgba(150,185,235,0.08)' : 'rgba(170,198,228,0.22)'; g.fill();
    if (fill > 0.001) {
      g.save(); path(); g.clip(); const lev = lerp(yTip, yMark, fill);
      g.fillStyle = hexA(col, a); g.fillRect(x - 20, lev, 40, yTip - lev + 1); g.restore();
    }
    g.save(); g.strokeStyle = p.dark ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.85)'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - bw + 3, yB0 - rr); g.lineTo(x - bw + 3, yB1 + rr); g.stroke(); g.restore();
    g.save(); path(); outline(g, p, 1.8); g.stroke(); g.restore();
    g.save(); g.strokeStyle = p.dark ? '#cfe0ff' : p.line; g.lineWidth = 2; g.beginPath(); g.moveTo(x - hw - 1, yMark); g.lineTo(x + hw + 1, yMark); g.stroke(); g.restore();
    g.restore();
  }

  // ---------- 1.3 What is concentration? Three beakers of CuSO₄ ----------
  // f: 1 0.30 mol in 1.00 L · 2 the same 0.30 mol in 2.00 L · 3 0.60 mol in 1.00 L. Each Cu²⁺ and SO₄²⁻ pair stands for
  // 0.030 mol, so the first two beakers hold the same 10 pairs and the third holds 20.
  // The ions move with the Acids and Bases tank (AbDraw.tank, after equilibrium/le-chatelier.html): each has a depth
  // (far ones smaller and fainter), wanders with small random kicks at a steady speed, and bounces off the glass and
  // off ions at the same depth. The tank holds the full volume; while the beaker fills, the rising liquid reveals it.
  const CONC = [{ mol: '0.30', L: 1, c: 0.30, n: 10 }, { mol: '0.30', L: 2, c: 0.15, n: 10 }, { mol: '0.60', L: 1, c: 0.60, n: 20 }];
  const CONC_G = (W, i) => ({ cx: W / 6 * (2 * i + 1), bot: 318, rx: 94, ry: 9, top: 318 - 106 * 2.25, per: 106, cap: 2 });
  const concTank = { lastT: -1, bs: null };
  function concBeakers(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const T = A.tank, S = 8.5;
    if (!concTank.bs || t < concTank.lastT - 1e-3) {   // first draw, or the canvas started again
      concTank.bs = CONC.map((s, i) => {
        const G = CONC_G(W, i), box = { w: 2 * G.rx - 12, h: G.per * s.L + G.ry * 0.4 }, b = T.make(t);
        pairs('Cu', 'SO4', s.n).forEach(k => { T.add(b, k, box, S).born = 1; });
        return { b, box };
      });
    }
    const dt = clamp(t - concTank.lastT, 0, 0.05); concTank.lastT = t;
    CONC.forEach((s, i) => {
      // the three solutions are in their beakers from the start (no slide starts blank, teacher 2026-12-16);
      // each step names one: its moles, its volume and its concentration
      const G = CONC_G(W, i), k = ease(seg(f, i, i + 1)), { b, box } = concTank.bs[i];
      T.step(b, box, dt);
      const level = G.bot - G.per * s.L, full = G.bot - G.per * s.L;
      // graduation marks every 0.25 L (no numbers), so the 1.00 L and 2.00 L levels sit on a mark
      beaker(g, p, G.cx - G.rx, G.top, 2 * G.rx, G.bot - G.top, level, { col: CUSO4, a: cuAlpha(s.c, p) }, { tick: G.per * 0.25, inside: () => {
        T.draw(g, b, { x: G.cx - box.w / 2, y: full - G.ry * 0.2, w: box.w, h: box.h }, p);
      } });
      if (k > 0.02) {
        g.save(); g.globalAlpha = k;
        text(g, s.mol + ' mol CuSO₄ in ' + s.L.toFixed(2) + ' L', G.cx, G.bot + G.ry + 30, p.ink, 14, 700);
        text(g, s.c.toFixed(2) + ' M', G.cx, G.bot + G.ry + 60, p.accent, 22, 700);
        g.restore();
      }
    });
  }

  // ---------- 1.3 Making a solution: 8.92 g AgNO₃ made up to 500.0 mL ----------
  // f: 0 the balance and the flask with a funnel in its neck · 1 the solid weighed on a weighing boat ·
  //    2 the boat tipped over the funnel, the funnel rinsed with a little water, the funnel out, swirled until the solid
  //    dissolves · 3 water from a wash bottle up to the line (the bottom of the meniscus on it) · 4 the stopper in, and
  //    the zoom: Ag⁺ and NO₃⁻ ions spread through the water. The Guide runs this scene slower (StKit scene, slow).
  function makeSolution(g, W, H, f, t, o) {
    const p = pal(); bg(g, W, H, p);
    o = o || { mass: '8.92 g', vol: '500.0 mL', conc: '0.105 M AgNO₃', ions: ['Ag', 'NO3'] };
    const F = flaskGeom(400, H - 34, 50), BX = 140;
    const w1 = seg(f, 0.1, 0.9);                                                     // the solid onto the boat
    const go = ease(seg(f, 1.02, 1.2)), tip = ease(seg(f, 1.2, 1.26)), pour = seg(f, 1.24, 1.42);
    const untip = ease(seg(f, 1.42, 1.47)), back = ease(seg(f, 1.47, 1.62));
    const rinse = ease(seg(f, 1.5, 1.72)), fOut = ease(seg(f, 1.74, 1.86)), dis = ease(seg(f, 1.8, 2));
    const fill = ease(seg(f, 2.05, 2.92)), stop = seg(f, 3, 3.3), zoom = ease(seg(f, 3.3, 4));
    // the balance: it reads the solid while the boat sits on it, nothing while the boat is off, 0.00 g with the empty boat back
    const away = go > 0 && back < 1, onPan = go === 0;
    const panY = balance(g, p, BX, H - 34, 176, away ? '' : ((onPan ? parseFloat(o.mass) * w1 : 0).toFixed(2) + ' g'));
    if (!away) {
      weighBoat(g, p, BX, panY, 74);
      if (onPan && w1 > 0.02) heap(g, p, BX, panY - 7, 66 * Math.sqrt(w1), 30 * Math.sqrt(w1), 'salt', 31);
    }
    // the flask: water from the rinse, then up to the line; the solid on the bottom shrinks as the flask is swirled
    const some = F.cy + F.R * 0.3, level = rinse > 0 ? (fill > 0 ? lerp(some, F.markY, fill) : lerp(F.by, some, rinse)) : null;
    const pile = pour * (1 - dis), sway = Math.sin(Math.PI * seg(f, 1.8, 2)) * Math.sin(t * 10) * 3;
    g.save(); g.translate(sway, 0);
    flask(g, p, F, { level, col: WATER(p), a: p.dark ? 0.5 : 0.42, label: o.vol, stopper: stop, inside: () => {
      if (pile > 0.02) heap(g, p, F.cx, F.by - 2, 58 * Math.sqrt(pile), 15 * Math.sqrt(pile), 'salt', 37);
      if (pour > 0 && pour < 1) grains(g, p, F.cx, F.neckTop + 24, F.by - 8, t, 1);
    } });
    if (fOut < 1) funnel(g, p, F, fOut * 40, 1 - fOut);
    g.restore();
    // the boat: lifted across, tipped over the funnel (the solid slides off its lip), then back to the balance
    if (away) {
      const sx = F.cx - 38, sy = F.neckTop - 60, k = back > 0 ? 1 - back : go;
      const bx = lerp(BX, sx, k), by = lerp(panY, sy, k) - Math.sin(Math.PI * k) * 26, rot = 0.55 * (tip - untip);
      g.save(); g.translate(bx, by); g.rotate(rot);
      const left = 1 - pour;
      if (left > 0.02) heap(g, p, 0, -7, 66 * Math.sqrt(left), 30 * Math.sqrt(left), 'salt', 31);
      weighBoat(g, p, 0, 0, 74);
      g.restore();
      if (pour > 0 && pour < 1) grains(g, p, F.cx - 4, sy + 20, F.neckTop - 12, t, 0.9);
    }
    // the wash bottle: rinses the funnel, then fills to the line (slower near the end)
    const wb1 = seg(f, 1.44, 1.5) * (1 - seg(f, 1.72, 1.78)), wb2 = seg(f, 2, 2.06) * (1 - seg(f, 2.92, 2.98));
    if (wb1 > 0) washBottle(g, p, F.cx + 44, F.neckTop - 62, F.cx + 10, F.neckTop - 34, wb1, t, rinse > 0 && rinse < 1);
    if (wb2 > 0) washBottle(g, p, F.cx + 40, F.neckTop - 36, F.cx + 3, F.neckTop + 2, wb2, t, fill > 0 && fill < 1);
    if (zoom > 0.02) {
      g.save(); g.globalAlpha = zoom;
      connector(g, p, F.cx + 30, F.cy - 4, 640 - 92, 170);
      lens(g, p, 640, 170, 98, pairs(o.ions[0], o.ions[1], 5), t, { size: 14, seed: 3 });
      text(g, o.conc, 640, 296, p.accent, 18, 700);
      g.restore();
    }
  }
  // a thin fall of grains from y0 to y1 at x (stateless: positions come from t)
  function grains(g, p, x, y0, y1, t, a) {
    g.save(); g.globalAlpha *= a;
    for (let i = 0; i < 14; i++) {
      const u = (t * 1.6 + rnd(i, 71)) % 1, y = lerp(y0, y1, u * u), s = 2 + rnd(i, 73) * 1.4;
      g.fillStyle = p.dark ? '#dfe5f0' : (i % 2 ? '#ffffff' : '#d7dde6');
      g.fillRect(x + (rnd(i, 72) - 0.5) * 5 - s / 2, y - s / 2, s, s);
      if (!p.dark) { g.strokeStyle = 'rgba(29,36,51,0.35)'; g.lineWidth = 0.6; g.strokeRect(x + (rnd(i, 72) - 0.5) * 5 - s / 2, y - s / 2, s, s); }
    }
    g.restore();
  }
  // a squeeze wash bottle, tilted toward the flask, its nozzle tip at (x, y); the stream falls from the tip to (sx, sy)
  function washBottle(g, p, x, y, sx, sy, a, t, pouring) {
    const ang = -0.5, TIPL = [-25, -31];                      // the tip, in the bottle's own frame
    const c = Math.cos(ang), s = Math.sin(ang), ox = x - (TIPL[0] * c - TIPL[1] * s), oy = y - (TIPL[0] * s + TIPL[1] * c);
    if (pouring) {   // the stream: leaves the tip, curves down into the target
      g.save(); g.globalAlpha *= a; g.lineCap = 'round';
      const path = () => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(sx + 2, y - 2, sx, sy); };
      g.strokeStyle = hexA(p.dark ? '#7fb4ff' : '#4a90d9', 0.75); g.lineWidth = 2.6; path(); g.stroke();
      g.strokeStyle = p.dark ? 'rgba(220,235,255,0.6)' : 'rgba(255,255,255,0.9)'; g.lineWidth = 1.2; g.setLineDash([3, 9]); g.lineDashOffset = -t * 50; path(); g.stroke();
      g.restore();
    }
    g.save(); g.globalAlpha *= a; g.translate(ox, oy); g.rotate(ang);
    // the body (soft plastic) with water in its lower part, the cap, the bent nozzle
    const body = () => { g.beginPath(); g.moveTo(-9, 0); g.bezierCurveTo(-9, 6, -21, 6, -21, 16); g.lineTo(-21, 58); g.quadraticCurveTo(-21, 66, -13, 66);
      g.lineTo(13, 66); g.quadraticCurveTo(21, 66, 21, 58); g.lineTo(21, 16); g.bezierCurveTo(21, 6, 9, 6, 9, 0); g.closePath(); };
    body(); g.fillStyle = p.dark ? '#1a2a48' : '#f3f7fb'; g.fill();
    g.save(); body(); g.clip(); g.fillStyle = hexA(WATER(p), p.dark ? 0.55 : 0.5); g.fillRect(-25, 30, 50, 40); g.restore();
    g.save(); g.strokeStyle = p.dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.9)'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-14, 20); g.lineTo(-14, 56); g.stroke(); g.restore();
    outline(g, p, 1.8); body(); g.stroke();
    rrect(g, -10, -9, 20, 10, 3); g.fillStyle = p.dark ? '#33476e' : '#e3e9f1'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(1, -9); g.lineTo(1, -27); g.quadraticCurveTo(1, -35, -7, -35); g.lineTo(TIPL[0], TIPL[1]); outline(g, p, 2.6); g.stroke();
    g.restore();
  }

  // ---------- 1.3 Dilution: 25.00 mL of 0.500 M CuSO₄ made up to 250.0 mL (teacher, 2026-12-02) ----------
  // CᵢVᵢ = C_fV_f sits top left, and each letter gives way to its number as the picture shows it (the number flies up
  // from its label). Nothing is worked under the picture: every value is on the stage, with its unit.
  // f: 0 the equation alone · 1 the stock beaker (Cᵢ = 0.500 M) · 2 the pipette draws 25.00 mL (Vᵢ) ·
  //    3 the pipette stops between the glassware: Cᵢ × Vᵢ = 0.0125 mol CuSO₄, then the litres are crossed out (the last
  //      check of that working, teacher 2026-12-03), and the left side becomes those moles ·
  //    4 into the flask, and the moles go under it · 5 the wash bottle fills it to the line and it is swirled
  //    (V_f = 250.0 mL) · 6 V_f in litres; the moles over it give C_f (worked under the equation, not yet in it) ·
  //    7 C_f goes in, the left side is Cᵢ × Vᵢ again, and a brace under each side shows the same 0.0125 mol CuSO₄:
  //    crowded in 25.00 mL, spread through 250.0 mL.
  const FONT = A.FONT, SUB = 0.7;
  const setF = (g, size, weight) => { g.font = (weight || 700) + ' ' + size + 'px ' + FONT; };
  // a run of text: parts [[text, flags]]; flag 's' a subscript, 'x' struck corner to corner (a unit that cancels).
  // xk: 0 … 1, how far those strokes have drawn in (default 1): the crossing out is the last check (teacher, 2026-12-03)
  function runW(g, parts, size) {
    let w = 0;
    parts.forEach(([s, fl]) => { setF(g, fl && fl.includes('s') ? size * SUB : size); w += g.measureText(s).width; });
    return w;
  }
  function run(g, p, parts, x, y, size, col, xk) {      // left end at x, baseline at y
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; let cx = x; const k = xk == null ? 1 : xk;
    parts.forEach(([s, fl]) => {
      const sub = fl && fl.includes('s'); setF(g, sub ? size * SUB : size); g.fillStyle = col;
      const w = g.measureText(s).width; g.fillText(s, cx, sub ? y + size * 0.24 : y);
      if (fl && fl.includes('x') && k > 0) {
        const x0 = cx - 1, y0 = y + size * 0.14, x1 = cx + w + 1, y1 = y - size * 0.8;
        g.save(); g.strokeStyle = p.accent; g.lineWidth = 2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); g.stroke(); g.restore();
      }
      cx += w;
    });
    return cx - x;
  }
  // a fraction with its bar at y: numerator over denominator (runs)
  const fracW = (g, top, bot, size) => Math.max(runW(g, top, size), runW(g, bot, size)) + 12;
  function frac(g, p, top, bot, x, y, size, col, show) {   // show: { top, bar, bot } alphas (default 1), xk: the strokes
    const s = show || {}, w = fracW(g, top, bot, size), a = g.globalAlpha;
    g.globalAlpha = a * (s.top == null ? 1 : s.top); run(g, p, top, x + (w - runW(g, top, size)) / 2, y - size * 0.34, size, col, s.xk);
    g.globalAlpha = a * (s.bot == null ? 1 : s.bot); run(g, p, bot, x + (w - runW(g, bot, size)) / 2, y + size * 1.04, size, col, s.xk);
    g.globalAlpha = a * (s.bar == null ? 1 : s.bar); g.strokeStyle = col; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke();
    g.globalAlpha = a;
    return w;
  }
  // the equation, left end at x, baseline y. s.on[k] 0 … 1: letter k gives way to its number, which flies in from
  // from[k] ({ x, y, size }: the middle of the same number's baseline in the picture). s.conv[k] 0 … 1: that number
  // changes in place from mL to L. s.merge 0 … 1: the left side becomes the moles (which fly in from from[4]);
  // s.unmerge 0 … 1: the moles give way to Cᵢ × Vᵢ again. Returns where the moles and V_f sit, and where each side runs.
  const DIL_EQ = [
    { sym: [['C'], ['i', 's']], val: '0.500 M' }, { sym: [['V'], ['i', 's']], val: '25.00 mL', val2: '0.02500 L' },
    { sym: [['C'], ['f', 's']], val: '0.0500 M' }, { sym: [['V'], ['f', 's']], val: '250.0 mL', val2: '0.2500 L' }
  ], DIL_MOL = '0.0125 mol CuSO₄';
  function dilEquation(g, p, x, y, size, s, from) {
    const on = s.on, valW = v => runW(g, [[v]], size), conv = k => ease(s.conv[k] || 0);
    const ws = DIL_EQ.map((d, k) => lerp(runW(g, d.sym, size), d.val2 ? lerp(valW(d.val), valW(d.val2), conv(k)) : valW(d.val), ease(on[k])));
    const tw = runW(g, [[' × ']], size), ew = runW(g, [[' = ']], size);
    const times = [Math.max(on[0], on[1]), Math.max(on[2], on[3])].map(v => ease(clamp(v * 3, 0, 1)));
    const m = s.merge * (1 - (s.unmerge || 0));
    const left0 = ws[0] + tw * times[0] + ws[1], leftW = lerp(left0, valW(DIL_MOL), ease(m));
    let cx = x;
    const slot = k => {
      const c = cx + ws[k] / 2, d = DIL_EQ[k], k1 = on[k];
      g.save(); g.globalAlpha *= 1 - seg(k1, 0.5, 0.9); run(g, p, d.sym, c - runW(g, d.sym, size) / 2, y, size, p.ink); g.restore();
      if (k1 > 0) {
        const e = ease(k1), o = from[k] || { x: c, y, size }, sz = lerp(o.size, size, e), X = lerp(o.x, c, e), Y = lerp(o.y, y, e);
        g.save(); g.globalAlpha *= clamp(k1 * 6, 0, 1); setF(g, sz); g.fillStyle = p.accent; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        const a = g.globalAlpha, cv = d.val2 ? conv(k) : 0;
        g.globalAlpha = a * (1 - cv); g.fillText(d.val, X, Y);
        if (cv > 0) { g.globalAlpha = a * cv; g.fillText(d.val2, X, Y); }
        g.restore();
      }
      cx += ws[k];
    };
    const op = (t, w, a) => { g.save(); g.globalAlpha *= a; run(g, p, [[t]], cx, y, size, p.ink); g.restore(); cx += w; };
    // the left side: Cᵢ × Vᵢ, centred in the space it has while it gives way to the moles (and comes back)
    const hide = s.unmerge > 0 ? 1 - seg(s.unmerge, 0.35, 0.85) : seg(s.merge, 0.35, 0.8);
    g.save(); g.globalAlpha *= 1 - hide; cx = x + (leftW - left0) / 2;
    slot(0); op(' × ', tw * times[0], times[0]); slot(1); g.restore();
    const molC = x + leftW / 2;
    if (s.merge > 0) {
      const e = ease(s.merge), o = from[4];
      g.save(); g.globalAlpha *= clamp(s.merge * 6, 0, 1) * (1 - seg(s.unmerge || 0, 0, 0.5));
      setF(g, lerp(o.size, size, e)); g.fillStyle = p.accent; g.textAlign = 'center';
      g.fillText(DIL_MOL, s.unmerge > 0 ? molC : lerp(o.x, molC, e), lerp(o.y, y, e)); g.restore();
    }
    cx = x + leftW; op(' = ', ew, 1); const r0 = cx; slot(2); op(' × ', tw * times[1], times[1]);
    const vfC = cx + ws[3] / 2; slot(3);
    return { molC, vfC, left: [x, x + leftW], right: [r0, cx] };
  }
  // a curly brace under x0 … x1, its tips at y, its point h lower
  function brace(g, p, x0, x1, y, h, col) {
    const m = (x0 + x1) / 2, q = h / 2;
    g.save(); g.strokeStyle = col; g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    g.moveTo(x0, y); g.quadraticCurveTo(x0, y + q, x0 + q * 2, y + q); g.lineTo(m - q * 2, y + q); g.quadraticCurveTo(m, y + q, m, y + h);
    g.quadraticCurveTo(m, y + q, m + q * 2, y + q); g.lineTo(x1 - q * 2, y + q); g.quadraticCurveTo(x1, y + q, x1, y);
    g.stroke(); g.restore();
  }
  // a window of particles in solution, tinted with the solution's colour
  function box(g, p, x, y, w, h, list, t, tint, a, seed) {
    g.save(); rrect(g, x, y, w, h, 12); g.fillStyle = p.water || (p.dark ? '#101c34' : '#e3f1fb'); g.fill();
    g.fillStyle = hexA(tint, a); g.fill();
    if (p.dark) { g.strokeStyle = hexA('#6fa8e8', 0.6); g.lineWidth = 1.6; } else { g.strokeStyle = p.line; g.lineWidth = 2; }
    g.stroke(); g.clip();
    drift(g, p, list, { x0: x + 6, x1: x + w - 6, y0: y + 6, y1: y + h - 8 }, t, 10.5, seed);
    g.restore();
  }
  function dilution(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const ci = 0.5, cf = 0.05, by = H - 60, bx = 44, bw = 112, btop = by - 132, bsurf = btop + 30, bcx = bx + bw / 2;
    const F = flaskGeom(630, by, 42), MID = 372, EQ_X = 24, EQ_Y = 44, EQ_S = 28, CAP = 15, S2 = 18, S3 = 22;
    // the moments, step by step
    // the beaker and the flask are on the bench from the start (no slide starts blank, teacher 2026-12-16)
    const showB = 1, showF = 1, onCi = seg(f, 0.55, 1);
    const pipIn = ease(seg(f, 1, 1.15)), dip = ease(seg(f, 1.05, 1.4)), draw = ease(seg(f, 1.4, 1.75)), vLab = ease(seg(f, 1.68, 1.78)), onVi = seg(f, 1.76, 2);
    const lift = ease(seg(f, 2, 2.25)), toMid = ease(seg(f, 2.2, 2.55)), tag1 = ease(seg(f, 2.5, 2.65)), tag2 = ease(seg(f, 2.65, 2.78)), strike = ease(seg(f, 2.76, 2.88)), merge = seg(f, 2.86, 3);
    const toF = ease(seg(f, 3, 3.4)), rise = ease(seg(f, 3.04, 3.3)), lower = ease(seg(f, 3.4, 3.55)), drain = ease(seg(f, 3.55, 3.85));
    const tag1Off = ease(seg(f, 3, 3.15)), fly = ease(seg(f, 3.55, 3.95));
    const out = ease(seg(f, 4, 4.15)), wb = seg(f, 4.08, 4.16) * (1 - seg(f, 4.66, 4.74)), fill = ease(seg(f, 4.16, 4.66));
    const swirl = seg(f, 4.68, 4.9), fLab = ease(seg(f, 4.84, 4.9)), onVf = seg(f, 4.88, 5);
    const convF = seg(f, 5, 5.18), lead = ease(seg(f, 5.14, 5.3)), num = seg(f, 5.2, 5.48), den = seg(f, 5.36, 5.64), res = ease(seg(f, 5.64, 5.8));
    // 7: C_f goes in; the left side is Cᵢ × Vᵢ again (Vᵢ in litres), and both sides are the same moles in different volumes
    const onCf = seg(f, 6, 6.25), workOff = ease(seg(f, 6.22, 6.4)), convI = seg(f, 6, 6.05), unmerge = seg(f, 6.3, 6.6);
    const both = ease(seg(f, 6.6, 6.8)), wins = ease(seg(f, 6.72, 7));

    // the stock beaker and its label
    setF(g, CAP); const capW = g.measureText('0.500 M CuSO₄').width, ciW = g.measureText('0.500 M').width;
    if (showB > 0) {
      g.save(); g.globalAlpha = showB;
      beaker(g, p, bx, btop, bw, by - btop, bsurf, { col: CUSO4, a: cuAlpha(ci, p) });
      text(g, '0.500 M CuSO₄', bcx, by + 26, p.ink, CAP, 700);
      g.restore();
    }
    // the flask: the 25.00 mL sits at the bottom, then water from the wash bottle brings it to the line, and a swirl
    // mixes it: the blue pales as it fills and evens out as it is swirled
    const low = F.by - 12, level = drain > 0 ? (fill > 0 ? lerp(low, F.markY, fill) : lerp(F.by, low, drain)) : null;
    const c = lerp(ci, cf, ease(clamp(fill * 0.7 + swirl * 0.3, 0, 1)));
    const sway = Math.sin(Math.PI * swirl) * Math.sin(t * 10) * 3;
    if (showF > 0) {
      g.save(); g.globalAlpha = showF; g.translate(sway, 0); flask(g, p, F, { level, col: CUSO4, a: cuAlpha(c, p) }); g.restore();
    }
    if (wb > 0) washBottle(g, p, F.cx + 40, F.neckTop - 36, F.cx + 3, F.neckTop + 2, wb, t, fill > 0 && fill < 1);
    setF(g, CAP); const viW = g.measureText('25.00 mL').width, vfW = g.measureText('250.0 mL').width;
    const vfX = F.cx + F.nw + 14;
    if (fLab > 0) { g.save(); g.globalAlpha = fLab; text(g, '250.0 mL', vfX, F.markY + 5, p.ink, CAP, 700, 'left'); g.restore(); }

    // the pipette: comes in over the beaker, dips and draws to its mark, lifts out and stops between the glassware,
    // then crosses just clear of the flask's mouth, goes down into the neck and drains, then lifts out and leaves
    const tipAbove = btop - 34, tipIn = by - 40, tipClear = btop - 14, tipTravel = F.neckTop - 8, tipNeck = F.neckTop + 34;
    let px = bcx, tip = lerp(tipAbove, tipIn, dip);
    if (f > 2) { px = lerp(bcx, MID, toMid); tip = lerp(tipIn, tipClear, lift); }
    if (f > 3) { px = lerp(MID, F.cx, toF); tip = lower > 0 ? lerp(tipTravel, tipNeck, lower) : lerp(tipClear, tipTravel, rise); }
    tip -= out * 40;
    const pa = pipIn * (1 - out), markY = tip - (PIP.len - PIP.up * 0.5), viX = px + 15;
    if (pa > 0) {
      pipette(g, p, px, tip, draw * (1 - drain), CUSO4, cuAlpha(ci, p), pa);
      g.save(); g.globalAlpha = pa * vLab; text(g, '25.00 mL', viX, markY + 5, p.ink, CAP, 700, 'left'); g.restore();
    }

    // Cᵢ × Vᵢ: the moles in the pipette, worked out while it waits between the glassware
    const t1y = Math.max(tipClear + 52, by - 92);
    if (tag1 * (1 - tag1Off) > 0) {
      const top = [['0.500 mol CuSO₄']], bot = [['1 '], ['L', 'x']], fw = fracW(g, top, bot, S2);
      const times = runW(g, [[' × ']], S2), vol = [['0.02500 '], ['L', 'x']], w = fw + times + runW(g, vol, S2), x0 = MID - w / 2;
      g.save(); g.globalAlpha = tag1 * (1 - tag1Off);
      frac(g, p, top, bot, x0, t1y, S2, p.ink, { xk: strike });
      run(g, p, [[' × ']].concat(vol), x0 + fw, t1y + S2 * 0.36, S2, p.ink, strike);
      g.restore();
    }
    // the moles: under the pipette, then into the flask with it (they stay the same)
    setF(g, S2); const eqW = g.measureText('= ').width, molW = g.measureText(DIL_MOL).width;
    const lx = MID - (eqW + molW) / 2, y2 = t1y + 54, molX = lx + eqW + molW / 2;
    if (tag2 > 0) {
      g.save();
      g.globalAlpha = tag2 * (1 - tag1Off); text(g, '=', lx, y2, p.ink, S2, 700, 'left');
      g.globalAlpha = tag2; text(g, DIL_MOL, lerp(molX, F.cx, fly), lerp(y2, by + 30, fly), p.accent, S2, 700);
      g.restore();
    }

    // C_f: the moles over V_f (in litres), under the equation
    const cTop = [[DIL_MOL]], cBot = [['0.2500 L']], cFw = fracW(g, cTop, cBot, S3);
    const cLead = runW(g, [['C'], ['f', 's'], [' = ']], S3), cBar = 112, cInl = cBar + S3 * 0.36;
    setF(g, S3); const cfValX = EQ_X + cLead + cFw + g.measureText(' = ').width + g.measureText('0.0500 M').width / 2;
    // CᵢVᵢ = C_fV_f, top left
    const at = dilEquation(g, p, EQ_X, EQ_Y, EQ_S, { on: [onCi, onVi, onCf, onVf], conv: [0, convI, 0, convF], merge, unmerge }, [
      { x: bcx - capW / 2 + ciW / 2, y: by + 26, size: CAP }, { x: viX + viW / 2, y: markY + 5, size: CAP },
      { x: cfValX, y: cInl, size: S3 }, { x: vfX + vfW / 2, y: F.markY + 5, size: CAP }, { x: molX, y: y2, size: S2 }]);
    g.save(); g.globalAlpha = 1 - workOff;
    if (lead > 0) {
      g.save(); g.globalAlpha *= lead;
      run(g, p, [['C'], ['f', 's'], [' = ']], EQ_X, cInl, S3, p.ink);
      frac(g, p, cTop, cBot, EQ_X + cLead, cBar, S3, p.ink, { top: 0, bot: 0 });   // the bar: the values fly in
      g.restore();
    }
    const copy = (s, k, o, cx, cy) => {   // a copy of a value in the equation, flying down into the working
      if (k <= 0) return; const e = ease(k);
      g.save(); g.globalAlpha *= clamp(k * 6, 0, 1); setF(g, lerp(EQ_S, S3, e)); g.fillStyle = p.accent; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.fillText(s, lerp(o, cx, e), lerp(EQ_Y, cy, e)); g.restore();
    };
    if (workOff < 1) {
      copy(DIL_MOL, num, at.molC, EQ_X + cLead + cFw / 2, cBar - S3 * 0.34);
      copy('0.2500 L', den, at.vfC, EQ_X + cLead + cFw / 2, cBar + S3 * 1.04);
      if (res > 0) { g.save(); g.globalAlpha *= res; run(g, p, [[' = 0.0500 M CuSO₄']], EQ_X + cLead + cFw, cInl, S3, p.ink); g.restore(); }
    }
    g.restore();

    // both sides: the same moles, in 25.00 mL and in 250.0 mL (the same particles in each window, crowded and spread out)
    if (both > 0) {
      const bY = EQ_Y + 14, list = pairs('Cu', 'SO4', 7);
      [[at.left, 110, 76, '25.00 mL', ci], [at.right, 210, 104, '250.0 mL', cf]].forEach(([sp, bw2, bh, vol, conc], i) => {
        const m = (sp[0] + sp[1]) / 2;
        g.save(); g.globalAlpha = both;
        brace(g, p, sp[0] + 4, sp[1] - 4, bY, 14, p.accent);
        text(g, DIL_MOL, m, bY + 36, p.accent, S2, 700);
        g.globalAlpha = wins;
        box(g, p, m - bw2 / 2, bY + 46, bw2, bh, list, t, CUSO4, cuAlpha(conc, p) * 0.55, 1);
        text(g, 'in ' + vol, m, bY + 46 + bh + 20, p.ink, CAP, 700);
        g.restore();
      });
    }
  }

  // ---------- 1.3 Hydration: NaCl dissolving ----------
  // f: 0 a crystal in water · 1 a Na⁺ leaves, water around it, oxygen ends in · 2 a Cl⁻ leaves, hydrogen ends in ·
  //    3 the δ− and δ+ ends glow, and each ion is labelled (aq)
  const RNA = 17.6, RCL = 20.5;
  function water(g, p, x, y, ux, uy, alpha, glow) {   // O at (x, y); the H end points along (ux, uy)
    g.save(); g.globalAlpha *= alpha == null ? 1 : alpha;
    const h = [52, -52].map(d => { const a = Math.atan2(uy, ux) + d * Math.PI / 180; return [x + Math.cos(a) * 12, y + Math.sin(a) * 12]; });
    if (glow === 'H') h.forEach(([hx, hy]) => haze(g, hx, hy, 15, DPOS, 0.55));
    if (glow === 'O') haze(g, x, y, 20, DNEG, 0.6);
    h.forEach(([hx, hy]) => sphere(g, p, hx, hy, 6.5, AT.H, '', '', false));
    sphere(g, p, x, y, 10.5, AT.O, '', '', false);
    g.restore();
  }
  function hydration(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    g.save(); rrect(g, 8, 8, W - 16, H - 16, 16); g.fillStyle = p.water || (p.dark ? '#101c34' : '#e3f1fb'); g.fill(); g.restore();
    const sp = 38, ox = 64, oy = 170, isNa = (i, j) => (i + j) % 2 === 1;
    const kNa = ease(seg(f, 0, 1)), kCl = ease(seg(f, 1, 2)), lab = ease(seg(f, 2, 3));
    const naFrom = [ox + 3 * sp, oy], clFrom = [ox + 3 * sp, oy + sp], naTo = [380, 112], clTo = [600, 236];
    const na = [lerp(naFrom[0], naTo[0], ease(seg(kNa, 0.25, 1))), lerp(naFrom[1], naTo[1], ease(seg(kNa, 0.25, 1)))];
    const cl = [lerp(clFrom[0], clTo[0], ease(seg(kCl, 0.25, 1))), lerp(clFrom[1], clTo[1], ease(seg(kCl, 0.25, 1)))];
    // free water, drifting (faint), away from the shells
    for (let i = 0; i < 16; i++) {
      const x = tri(30 + rnd(i, 41) * (W - 60) + (rnd(i, 43) - 0.5) * 16 * t, 24, W - 24), y = tri(30 + rnd(i, 42) * (H - 60) + (rnd(i, 44) - 0.5) * 14 * t, 24, H - 24);
      if (x < ox + 4 * sp + 10 && y > oy - 30 && y < oy + 3 * sp + 10) continue;
      const a = t * 0.5 + i * 1.3; water(g, p, x, y, Math.cos(a), Math.sin(a), 0.45);
    }
    // the crystal, less the two ions that leave
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      if (i === 3 && (j === 0 || j === 1)) continue;
      const x = ox + i * sp + Math.sin(t * 5 + i + j) * 0.5, y = oy + j * sp;
      A.particle(g, isNa(i, j) ? 'Na' : 'Cl', x, y, isNa(i, j) ? 16 : 16, 0, 1, p);
    }
    // a shell of six waters around each ion that leaves; each comes in from its own spot
    const shell = (ion, k, R, oIn, seed) => {
      for (let q = 0; q < 6; q++) {
        const a = q / 6 * Math.PI * 2 + 0.3, d = R + (oIn ? 13 : 22);
        const tx = ion[0] + Math.cos(a) * d, ty = ion[1] + Math.sin(a) * d;
        const sx = ion[0] + (rnd(q, seed) - 0.5) * 240, sy = ion[1] + (rnd(q, seed + 1) - 0.5) * 160;
        const e = ease(seg(k, q * 0.06, 0.55 + q * 0.06));
        const x = lerp(sx, tx, e), y = lerp(sy, ty, e);
        const ux = oIn ? Math.cos(a) : -Math.cos(a), uy = oIn ? Math.sin(a) : -Math.sin(a);
        const ra = rnd(q, seed + 2) * 6, fx = Math.cos(ra + t * 0.4), fy = Math.sin(ra + t * 0.4);
        water(g, p, x, y, lerp(fx, ux, e), lerp(fy, uy, e), lerp(0.45, 1, e), lab > 0.3 ? (oIn ? 'O' : 'H') : null);
      }
    };
    if (kNa > 0) shell(na, kNa, RNA, true, 51);
    if (kCl > 0) shell(cl, kCl, RCL, false, 61);
    A.particle(g, 'Na', na[0], na[1], 16, 0, 1, p);
    A.particle(g, 'Cl', cl[0], cl[1], 16, 0, 1, p);
    if (lab > 0) {
      g.save(); g.globalAlpha = lab;
      text(g, 'Na⁺(aq)', na[0], na[1] + 74, p.ink, 16, 700);
      text(g, 'Cl⁻(aq)', cl[0], cl[1] + 80, p.ink, 16, 700);
      // the key: which end of the water is which
      g.save(); haze(g, 46, 34, 12, DNEG, 0.8); g.restore(); text(g, 'δ− oxygen end', 62, 39, p.ink, 13.5, 700, 'left');
      g.save(); haze(g, 196, 34, 10, DPOS, 0.8); g.restore(); text(g, 'δ+ hydrogen end', 210, 39, p.ink, 13.5, 700, 'left');
      g.restore();
    }
    text(g, 'NaCl(s)', ox + 1.5 * sp, oy + 4 * sp - 6, p.dim, 14, 700);
  }

  // ---------- 1.3 Electrolytes: a conductivity tester in four solutions (teacher's reference style, 2026-12-02) ----------
  // A flat, friendly rig with some depth: a wall outlet, a bulb in its socket, two graphite electrodes, joined by tube-like
  // wires. tab: nacl · sugar · hcl · acetic. f: 0 the rig above the solution · 1 lowered in: the circuit closes only
  // through ions, so the bulb lights (bright, dim or not at all) and charge runs round the wires · 2 the zoom between the
  // electrodes: cations drift toward the − electrode and anions toward the +, with faint trails; whole molecules stay put.
  const ELEC = {
    nacl: { name: 'NaCl(aq)', glow: 1, list: pairs('Na', 'Cl', 5) },
    sugar: { name: 'C₁₂H₂₂O₁₁(aq)', glow: 0, list: ['Sug', 'Sug', 'Sug', 'Sug', 'Sug'] },
    hcl: { name: 'HCl(aq)', glow: 1, list: pairs('H3O', 'Cl', 5) },
    acetic: { name: 'CH₃COOH(aq)', glow: 0.32, list: ['AcH', 'AcH', 'H3O', 'AcH', 'AcH', 'Ac', 'AcH'] }
  };
  const RIG = { wire: '#7f89e3', sock: '#5b5366', collar: '#9fdcf0', elec: '#5a5364' };
  // a run of straight wire through pts, its corners rounded; drawn as a tube (dark edge, body, light streak)
  function wirePath(g, pts, r) {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) g.arcTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r);
    g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  }
  function wire(g, p, pts) {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    wirePath(g, pts, 12); g.strokeStyle = shade(RIG.wire, -0.32); g.lineWidth = 9; g.stroke();
    wirePath(g, pts, 12); g.strokeStyle = RIG.wire; g.lineWidth = 6.5; g.stroke();
    g.translate(-1.2, -1.2); wirePath(g, pts, 12); g.strokeStyle = hexA('#ffffff', 0.45); g.lineWidth = 1.8; g.stroke();
    g.restore();
  }
  // charge running round the circuit: bright dots moving along pts (corners not rounded: close enough at this size)
  function current(g, pts, t, k) {
    if (k <= 0.02) return;
    const segs = [], gap = 22; let total = 0;
    for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(L); total += L; }
    g.save(); g.fillStyle = '#fff3b0'; g.shadowColor = '#ffd84d'; g.shadowBlur = 6; g.globalAlpha = Math.min(1, k * 1.4);
    for (let d = (t * 46 * k) % gap; d < total; d += gap) {
      let s = d, i = 0; while (i < segs.length - 1 && s > segs[i]) { s -= segs[i]; i++; }
      const u = segs[i] ? s / segs[i] : 0, x = lerp(pts[i][0], pts[i + 1][0], u), y = lerp(pts[i][1], pts[i + 1][1], u);
      g.beginPath(); g.arc(x, y, 2.1, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  // a graphite electrode, top at (x, y)
  function electrode(g, x, y, w, h) {
    const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    gr.addColorStop(0, shade(RIG.elec, 0.22)); gr.addColorStop(0.45, RIG.elec); gr.addColorStop(1, shade(RIG.elec, -0.32));
    g.save(); rrect(g, x - w / 2, y, w, h, 5); g.fillStyle = gr; g.fill();
    g.fillStyle = hexA('#ffffff', 0.18); rrect(g, x - w / 2 + 3, y + 4, 3, h - 10, 1.5); g.fill(); g.restore();
  }
  // the bulb: glass (lit 0 … 1), a collar, the socket; its base (the two contacts) at (x, y)
  function bulb(g, p, x, y, lit, t) {
    const R = 29, cy = y - 58;
    if (lit > 0.02) haze(g, x, cy, 64 * (0.55 + lit * 0.45), '#ffd84d', 0.7 * lit * (0.94 + 0.06 * Math.sin(t * 7)));
    // the socket and its threads, then the collar
    const sg = g.createLinearGradient(x - 17, 0, x + 17, 0);
    sg.addColorStop(0, shade(RIG.sock, 0.25)); sg.addColorStop(0.5, RIG.sock); sg.addColorStop(1, shade(RIG.sock, -0.3));
    g.save(); g.fillStyle = sg; g.beginPath(); g.moveTo(x - 17, y - 26); g.lineTo(x + 17, y - 26); g.lineTo(x + 14, y - 4);
    g.quadraticCurveTo(x + 12, y, x + 8, y); g.lineTo(x - 8, y); g.quadraticCurveTo(x - 12, y, x - 14, y - 4); g.closePath(); g.fill();
    g.strokeStyle = hexA('#000000', 0.25); g.lineWidth = 1.4;
    [-18, -11].forEach(d => { g.beginPath(); g.moveTo(x - 15.5 + (d + 26) * 0.1, y + d); g.lineTo(x + 15.5 - (d + 26) * 0.1, y + d); g.stroke(); });
    const cg = g.createLinearGradient(x - 21, 0, x + 21, 0);
    cg.addColorStop(0, shade(RIG.collar, 0.3)); cg.addColorStop(0.5, RIG.collar); cg.addColorStop(1, shade(RIG.collar, -0.2));
    g.fillStyle = cg; rrect(g, x - 21, y - 34, 42, 9, 4.5); g.fill(); g.restore();
    // the glass: a globe narrowing into a neck that sits in the collar
    const off = p.dark ? '#3a4560' : '#e9eef5', glassC = A.mix(off, '#ffe36b', Math.min(1, lit * 1.15));
    const gg = g.createRadialGradient(x - R * 0.35, cy - R * 0.4, R * 0.1, x, cy, R * 1.15);
    gg.addColorStop(0, A.mix(glassC, '#ffffff', lit > 0.02 ? 0.75 : 0.6)); gg.addColorStop(0.6, glassC); gg.addColorStop(1, shade(glassC, lit > 0.02 ? -0.12 : -0.15));
    g.save(); g.beginPath(); g.arc(x, cy, R, Math.PI * 0.72, Math.PI * 0.28);
    g.quadraticCurveTo(x + R * 0.55, cy + R * 1.05, x + 13, y - 34); g.lineTo(x - 13, y - 34); g.quadraticCurveTo(x - R * 0.55, cy + R * 1.05, x - R * Math.cos(Math.PI * 0.28), cy + R * Math.sin(Math.PI * 0.28));
    g.closePath(); g.fillStyle = gg; g.fill();
    if (!p.dark && lit < 0.02) { g.strokeStyle = hexA('#1d2433', 0.18); g.lineWidth = 1.4; g.stroke(); }
    g.restore();
    // the filament on its two supports, glowing when lit
    const fc = lit > 0.02 ? A.mix('#b07a2a', '#fff8d8', lit) : (p.dark ? '#8f9ab8' : '#8b93a3');
    g.save(); g.strokeStyle = fc; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round';
    if (lit > 0.3) { g.shadowColor = '#fff2a0'; g.shadowBlur = 10 * lit; }
    g.beginPath(); g.moveTo(x - 6, y - 34); g.lineTo(x - 6, cy + 2); g.lineTo(x - 2, cy - 5); g.lineTo(x + 2, cy + 2); g.lineTo(x + 6, cy - 5); g.lineTo(x + 6, y - 34); g.stroke();
    g.restore();
    // a shine on the glass
    g.save(); g.strokeStyle = hexA('#ffffff', p.dark ? 0.3 : 0.85); g.lineWidth = 3.5; g.lineCap = 'round';
    g.beginPath(); g.arc(x, cy, R * 0.72, Math.PI * 1.08, Math.PI * 1.38); g.stroke(); g.restore();
    // rays: short rounded dashes round the top, longer as it gets brighter
    if (lit > 0.05) for (let q = 0; q < 7; q++) {
      const a = Math.PI * (1.05 + q * 0.15), r0 = R + 10, r1 = r0 + (7 + 9 * lit) * (0.9 + 0.1 * Math.sin(t * 6 + q));
      g.save(); g.strokeStyle = hexA('#f5c400', Math.min(1, lit * 1.3)); g.lineWidth = 4.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); g.restore();
    }
  }
  // the wall outlet (teacher, 2026-12-02): an ivory faceplate on the wall with a screw, one open receptacle (two slots
  // and the round ground hole) and a plug in the other. outlet() draws the plate; plug() goes on top, over the wire ends.
  function outlet(g, p, x, y, w, h) {
    const base = p.dark ? '#c7c1b3' : '#f4efe2', gr = g.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, shade(base, 0.06)); gr.addColorStop(1, shade(base, -0.12));
    g.save(); g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.12)'; rrect(g, x + 3, y + 4, w, h, 8); g.fill();
    g.fillStyle = gr; rrect(g, x, y, w, h, 8); g.fill();
    g.strokeStyle = hexA('#ffffff', p.dark ? 0.35 : 0.8); g.lineWidth = 1.5; rrect(g, x + 2, y + 2, w - 4, h - 4, 6); g.stroke();
    // the open receptacle, near the top
    const rc = { x: x + w / 2, y: y + 24 }, face = shade(base, -0.06), slot = '#3b3540';
    g.fillStyle = face; rrect(g, rc.x - 15, rc.y - 15, 30, 28, 9); g.fill();
    g.fillStyle = slot; rrect(g, rc.x - 8, rc.y - 9, 3.5, 11, 1.2); g.fill(); rrect(g, rc.x + 4.5, rc.y - 9, 3.5, 11, 1.2); g.fill();
    g.beginPath(); g.arc(rc.x, rc.y + 7, 3, Math.PI, 0); g.lineTo(rc.x + 3, rc.y + 9.5); g.lineTo(rc.x - 3, rc.y + 9.5); g.closePath(); g.fill();
    // the screw between the receptacles
    g.fillStyle = shade(base, -0.25); g.beginPath(); g.arc(x + w / 2, y + h * 0.5, 3.2, 0, Math.PI * 2); g.fill();
    g.strokeStyle = shade(base, -0.45); g.lineWidth = 1; g.beginPath(); g.moveTo(x + w / 2 - 2.2, y + h * 0.5); g.lineTo(x + w / 2 + 2.2, y + h * 0.5); g.stroke();
    g.restore();
  }
  // the plug in the lower receptacle: a dark body with grip ridges; the wires leave its right side
  function plug(g, p, x, y, w, h) {
    const gr = g.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, '#5e5869'); gr.addColorStop(0.5, '#47414f'); gr.addColorStop(1, '#2f2a36');
    g.save(); g.fillStyle = 'rgba(0,0,0,0.25)'; rrect(g, x + 2, y + 3, w, h, 7); g.fill();
    g.fillStyle = gr; rrect(g, x, y, w, h, 7); g.fill();
    g.strokeStyle = hexA('#ffffff', 0.14); g.lineWidth = 1.4;
    for (let k = 0; k < 3; k++) { const yy = y + h * (0.3 + k * 0.2); g.beginPath(); g.moveTo(x + 6, yy); g.lineTo(x + w - 8, yy); g.stroke(); }
    g.fillStyle = hexA('#ffffff', 0.18); rrect(g, x + 3, y + 3, w - 10, 3, 1.5); g.fill();
    g.restore();
  }
  // the zoom between the electrodes: − slab on the left, + on the right. Ions drift toward the opposite charge
  // (run 0 … 1: how fast), wrapping round so the drift never ends; molecules only wobble where they are.
  function elecLens(g, p, cx, cy, r, list, t, run, seed) {
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = p.water || (p.dark ? '#101c34' : '#e3f1fb'); g.fill(); g.clip();
    const s = 15, nw = Math.round(r * r / 900);
    for (let i = 0; i < nw; i++) {
      const x = tri(cx - r + 14 + rnd(i, 21) * (2 * r - 28) + (rnd(i, 23) - 0.5) * 14 * t, cx - r + 10, cx + r - 10);
      const y = tri(cy - r + 14 + rnd(i, 22) * (2 * r - 28) + (rnd(i, 24) - 0.5) * 12 * t, cy - r + 10, cy + r - 10);
      A.particle(g, 'H2O', x, y, s * 0.75, t * 0.6 + i, 0.75, p);
    }
    // the electrodes' faces
    const sw = 30;
    [[-1, '−'], [1, '+']].forEach(([side, sign]) => {
      const x0 = side < 0 ? cx - r - 4 : cx + r - sw, gr = g.createLinearGradient(x0, 0, x0 + sw + 4, 0);
      gr.addColorStop(0, shade(RIG.elec, side < 0 ? 0.1 : -0.05)); gr.addColorStop(1, shade(RIG.elec, side < 0 ? -0.25 : 0.2));
      g.fillStyle = gr; g.fillRect(x0, cy - r, sw + 4, 2 * r);
      text(g, sign, side < 0 ? cx - r + sw / 2 + 4 : cx + r - sw / 2, cy, '#ffffff', 24, 700, 'center', 'middle');
    });
    // the particles, in lanes: each lane holds two of the same charge (so they never pass through each other), half a
    // lane apart; ions slide along their lane toward the electrode of opposite charge
    const x0 = cx - r + sw + 12, x1 = cx + r - sw - 12, span = x1 - x0;
    const sign = k => { const c = A.SPECIES[k].charge; return /\+/.test(c) ? 1 : /−|-/.test(c) ? -1 : 0; };
    const groups = [1, -1, 0].map(c => list.map((k, i) => ({ k, i })).filter(q => sign(q.k) === c));
    const lanes = [];
    while (groups.some(gq => gq.length)) groups.forEach(gq => { if (gq.length) lanes.push(gq.splice(0, 2)); });
    const nl = lanes.length, y0 = cy - r * 0.6, y1 = cy + r * 0.46;   // room under the bottom lane for the labels
    lanes.forEach((lane, j) => lane.forEach((q, m) => {
      const key = q.k, i = q.i, ch = sign(key), dir = -ch;   // + goes to −
      const ly = lerp(y0, y1, nl > 1 ? j / (nl - 1) : 0.5), y = ly + Math.sin(t * 0.9 + i * 2.1) * 4;
      // the lane runs only as far as the circle allows at its height
      const chord = Math.sqrt(Math.max(0, r * r - (ly - cy) * (ly - cy))), lx0 = Math.max(x0, cx - chord + 32), lx1 = Math.min(x1, cx + chord - 32), lspan = lx1 - lx0;
      const home = lx0 + lspan * ((m * 0.5 + (j % 2) * 0.25 + rnd(i, seed + 31) * 0.12) % 1), wob = Math.sin(t * 0.7 + i * 1.3) * 6;
      const pos = u => lx0 + (((u - lx0) % lspan) + lspan) % lspan;
      const x = ch ? pos(home + dir * run * 34 * t) : home + wob;
      const fade = ch ? Math.min(1, (x - lx0) / 26, (lx1 - x) / 26) : 1;
      if (ch && run > 0.05) for (let k = 3; k >= 1; k--) {   // a faint trail behind a moving ion
        const tx = x - dir * k * 9;
        if (tx > lx0 && tx < lx1) { g.save(); g.globalAlpha = 0.13 * (4 - k) * run * Math.max(0, fade); g.fillStyle = ch > 0 ? (key === 'H3O' ? '#d62828' : '#f06a84') : '#ffd257';
          g.beginPath(); g.arc(tx, y, s * 0.75 * (1 - k * 0.12), 0, Math.PI * 2); g.fill(); g.restore(); }
      }
      A.particle(g, key, x, y, s, t * 0.5 + i * 1.7, Math.max(0, fade), p);
    }));
    g.restore();
    zoomRing(g, p, cx, cy, r);
  }
  function electrolytes(g, W, H, key, f, t) {
    const p = pal(); bg(g, W, H, p);
    const S = ELEC[key], bx = 84, bw = 262, bbot = H - 30, btop = bbot - 120, surf = btop + 30, bcx = bx + bw / 2;
    const dip = ease(seg(f, 0, 1)), zoom = ease(seg(f, 1, 2)), closed = seg(f, 0.8, 1), lit = S.glow * closed;
    beaker(g, p, bx, btop, bw, bbot - btop, surf, { col: WATER(p), a: p.dark ? 0.45 : 0.35 });
    text(g, S.name, bcx, bbot + 22, p.ink, 15, 700);
    // the rig, laid out lowered (electrodes in the solution), and lifted clear of it before the dip
    // (everything above the rim: the wires never cross the glass, and the electrodes clear the surface when lifted)
    const dy = -(1 - dip) * 56, eL = bcx - 54, eR = bcx + 54, eTop = btop - 10 + dy, eH = 84, ew = 20;
    const bulbX = bcx - 10, bulbY = btop - 90 + dy, wy = bulbY + 18;
    // the outlet is on the wall, so it stays put: the cords take up the slack with a bend while the rig is lifted
    const wyF = btop - 72, wall = { x: 10, y: wyF - 46, w: 52, h: 100 }, pl = { x: 16, y: wyF - 12, w: 38, h: 38 };
    const pr = pl.x + pl.w - 4;
    const wA = [[bulbX - 7, bulbY], [bulbX - 7, wy], [80, wy], [80, wyF], [pr, wyF]];
    const wB = [[pr, wyF + 20], [98, wyF + 20], [98, wy + 20], [eL, wy + 20], [eL, eTop + 2]];
    const wC = [[eR, eTop + 2], [eR, wy], [bulbX + 7, wy], [bulbX + 7, bulbY]];
    outlet(g, p, wall.x, wall.y, wall.w, wall.h);
    [wA, wB, wC].forEach(w => wire(g, p, w));
    plug(g, p, pl.x, pl.y, pl.w, pl.h);
    electrode(g, eL, eTop, ew, eH); electrode(g, eR, eTop, ew, eH);
    // the parts under the surface look under water
    const under = Math.max(surf, eTop);
    if (eTop + eH > surf) {
      g.save(); g.fillStyle = hexA(WATER(p), p.dark ? 0.35 : 0.38);
      [eL, eR].forEach(x => { g.fillRect(x - ew / 2, under, ew, eTop + eH - under); });
      g.restore();
    }
    // charge runs round only while the circuit is closed
    [wB, wC, wA].forEach(w => current(g, w, t, lit));
    bulb(g, p, bulbX, bulbY, lit, t);
    if (zoom > 0.02) {
      g.save(); g.globalAlpha = zoom;
      connector(g, p, bcx, surf + 34, 580 - 160, 205);
      elecLens(g, p, 580, 205, 160, S.list, t, closed * zoom, key.length);
      g.restore();
    }
  }

  // ---------- 1.3 Solution stoichiometry: Mg + 2 HCl → MgCl₂ + H₂, drawn as its particles (teacher, 2026-12-02) ----------
  // One beaker and no zoom, after Le Chatelier's PbI₂ tank: 25.0 mL of 1.00 M HCl as H₃O⁺ and Cl⁻ moving with the Acids
  // and Bases tank (AbDraw.tank: depth, collisions, steady speed), the water drifting faintly behind. The magnesium ribbon
  // is a metallic crystal: a strip of close-packed Mg atoms in the metal's own silver.
  // f: 0 the ribbon held over the acid · 1 it drops in and lands on the floor, and the reaction runs by itself: an H₃O⁺ that
  //    hits an Mg atom on the surface of the ribbon passes its H across (the red hop) and is left as H₂O. An Mg atom holding
  //    two H atoms becomes Mg²⁺ (silver to rose, and smaller, as the ion is) and moves off into the water; the two H atoms
  //    join into an H₂ molecule inside a bubble, which rises and leaves at the surface. Cl⁻ is not changed.
  // The counts keep the 1 : 2 ratio exactly (14 Mg, 28 H₃O⁺, 28 Cl⁻), so the ribbon and the acid run out together, as
  // 0.304 g of Mg and 25.0 mL of 1.00 M HCl do. Back to 0 starts it again.
  // The water is not in the tank: two waters that bump there pass a proton (a red hop), which would look like this reaction.
  const MG = { n: 7, R: 15, s: 11.5, bx: 60, bw: 640, top: 70, bot: 380, surf: 116, hang: 45 };
  const METAL = { lit: ['#ffffff', '#dde2ea', '#a3acba', '#7b8495'], dark: ['#f4f7fc', '#c3ccda', '#8592a8', '#5c677b'] };
  const mgSim = { lastT: -1, S: null };
  const mgBox = () => ({ x: MG.bx + 7, y: MG.surf + 6, w: MG.bw - 14, h: MG.bot - 8 - MG.surf - 8 });
  function mgBuild(t) {
    const T = A.tank, box = mgBox(), b = T.make(t), R = MG.R, len = (2 * MG.n - 1) * R;
    b.mergeWater = true;   // the H₂O the reaction makes shows for a moment, then is part of the water
    const atoms = [];
    for (let i = 0; i < MG.n; i++) atoms.push({ dx: i * 2 * R - len / 2 + R, dy: 0, st: 'metal', h: [], res: 0, k: 0 });
    for (let i = 0; i < MG.n; i++) atoms.push({ dx: i * 2 * R - len / 2 + 2 * R, dy: -R * Math.sqrt(3), st: 'metal', h: [], res: 0, k: 0 });
    // the acid starts above where the ribbon will land
    const keep = { w: box.w, h: box.h - 2 * R - R * Math.sqrt(3) - 6 };
    for (let i = 0; i < 2 * atoms.length; i++) { T.add(b, 'H3O', keep, MG.s).born = 1; T.add(b, 'Cl', keep, MG.s).born = 1; }
    return { b, box, atoms, bubbles: [], gas: [], pops: [], made: 0, on: false, seekT: 0,
      cx: box.w / 2, rest: box.h - R - 1, y0: MG.hang - box.y };
  }
  // an Mg atom with nothing above it: H₃O⁺ can reach it
  const mgOpen = (S, a) => a.st === 'metal' && !S.atoms.some(c => c !== a && c.st !== 'gone' && c.dy < a.dy - 1 && Math.abs(c.dx - a.dx) < 1.9 * MG.R);
  function mgStep(S, f, dt, t) {
    const T = A.tank, b = S.b, box = S.box, R = MG.R;
    T.step(b, box, dt);
    const oy = lerp(S.y0, S.rest, ease(clamp(f, 0, 1)));
    S.on = f >= 0.999; if (S.on) S.went = true;
    S.atoms.forEach(a => { if (a.st === 'metal') { a.x = S.cx + a.dx; a.y = oy + a.dy; } });
    const solid = S.atoms.filter(a => a.st !== 'gone');
    // H₃O⁺ heading for an open Mg atom: a few at a time, all of the last ones, so the reaction finishes
    if (S.on) {
      const acid = b.parts.filter(q => q.kind === 'H3O' && !q.gone), going = acid.filter(q => q.seek2);
      S.seekT -= dt;
      if (going.length < (acid.length <= 10 ? acid.length : 6) && S.seekT <= 0) {
        const q = acid.filter(q => !q.seek2)[Math.floor(Math.random() * (acid.length - going.length))];
        let best = null, bd = 1e9;
        if (q) S.atoms.forEach(a => { if (mgOpen(S, a) && a.h.length + a.res < 2) { const d = Math.hypot(a.x - q.x, a.y - q.y); if (d < bd) { bd = d; best = a; } } });
        if (best) { q.seek2 = best; best.res++; S.seekT = 0.25; }
      }
      going.forEach(q => {
        const a = q.seek2;
        if (a.st !== 'metal') { a.res--; q.seek2 = null; return; }
        const ex = a.x - q.x, ey = a.y - R - q.y, d = Math.hypot(ex, ey) || 1, k = Math.min(1, dt * 2.2);
        q.vx += (ex / d * 72 - q.vx) * k; q.vy += (ey / d * 72 - q.vy) * k;
      });
    }
    // a particle level with the bottom of the ribbon slides out sideways: the acid flows round the strip as it falls, and
    // none is left pinned under it
    const xs = solid.filter(a => a.st === 'metal').map(a => a.x), lo = Math.min(...xs) - R, hi = Math.max(...xs) + R;
    const under = q => xs.length && q.kind !== 'Mg' && q.x > lo - q.r && q.x < hi + q.r && q.y > oy - R * 0.3 && q.y < oy + R + q.r;
    b.parts.forEach(q => { if (!q.gone && under(q)) q.x += (q.x < (lo + hi) / 2 ? -1 : 1) * 240 * dt; });
    // the ribbon is solid: particles bounce off its atoms; an H₃O⁺ that hits an open atom passes its H across
    b.parts.forEach(q => {
      if (q.gone || under(q)) return;   // one sliding out from under the strip is left to slide (atoms on each side would hold it)
      solid.forEach(a => {
        const dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy), min = q.r + R * 0.95;
        if (d >= min || d < 1e-6) return;
        const nx = dx / d, ny = dy / d, vn = q.vx * nx + q.vy * ny;
        q.x = a.x + nx * min; q.y = a.y + ny * min;
        if (vn < 0) { q.vx -= 1.9 * vn * nx; q.vy -= 1.9 * vn * ny; }
        if (!S.on || q.kind !== 'H3O' || !mgOpen(S, a) || (q.seek2 !== a && a.h.length + a.res >= 2)) return;
        let ang = Math.atan2(dy, dx);   // the H lands on the side the H₃O⁺ came from, on the top half
        ang = ang > Math.PI / 2 ? -Math.PI + 0.45 : ang > 0 ? -0.45 : clamp(ang, -Math.PI + 0.45, -0.45);
        a.h.push({ ang, age: 0 });
        if (q.seek2) { q.seek2.res--; q.seek2 = null; }
        b.flashes.push({ x1: q.x, y1: q.y, x2: a.x + Math.cos(ang) * (R + 3), y2: a.y + Math.sin(ang) * (R + 3), type: 'hop', age: 0 });
        q.kind = 'Wn'; q.pop = 0.35; q.cd = 0.6; q.toWater = 1.6; q.vy = -Math.abs(q.vy) - 15;   // the same size as H₃O⁺
      });
    });
    // an atom holding two H atoms: H₂ forms in a bubble, and the atom, now Mg²⁺, moves off into the water
    S.atoms.forEach(a => {
      a.h.forEach(hh => { hh.age += dt; });
      if (a.st === 'metal' && a.h.length === 2 && a.h.every(hh => hh.age > 0.35)) { a.st = 'leaving'; a.k = 0; S.made++; }
      if (a.st !== 'leaving') return;
      a.k += dt / 0.9;
      if (a.k < 1) return;
      a.st = 'gone';
      T.add(b, 'Mg', box, MG.s, { x: a.x, y: a.y, z: 0.2, vx: (Math.random() - 0.5) * 50, vy: -35, instant: true });
      S.bubbles.push({ x: a.x, y: a.y - R - 9, vy: -12, ph: Math.random() * 6.3 });
    });
    S.bubbles.forEach(u => { u.vy = Math.max(-80, u.vy - 75 * dt); u.y += u.vy * dt; u.x += Math.sin(t * 3.1 + u.ph) * 10 * dt; });
    S.bubbles = S.bubbles.filter(u => {
      if (u.y - 17 > 0) return true;
      S.pops.push({ x: u.x, age: 0 }); S.gas.push({ x: u.x, y: 0, age: 0, ph: u.ph });
      return false;
    });
    S.pops.forEach(o => { o.age += dt; }); S.pops = S.pops.filter(o => o.age < 0.6);
    S.gas.forEach(o => { o.age += dt; o.y -= 26 * dt; }); S.gas = S.gas.filter(o => o.age < 1.6);
  }
  function metalAtom(g, p, x, y, r, alpha, labelA) {
    const c = p.dark ? METAL.dark : METAL.lit;
    g.save(); g.globalAlpha *= alpha;
    if (p.dark) { g.shadowColor = '#9fb2d4'; g.shadowBlur = 6; }
    const gr = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x, y, r);
    gr.addColorStop(0, c[0]); gr.addColorStop(0.3, c[1]); gr.addColorStop(0.82, c[2]); gr.addColorStop(1, c[3]);
    g.fillStyle = gr; circ(g, x, y, r); g.shadowBlur = 0;
    if (!p.dark) { g.strokeStyle = p.ink; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
    g.globalAlpha *= labelA == null ? 1 : clamp(labelA, 0, 1);
    text(g, 'Mg', x, y + 0.5, A.C.ink, Math.round(r * 0.72), 700, 'center', 'middle');
    g.restore();
  }
  // an H atom (white, its red ring while it is the H that moved, as in the Acids and Bases Guides)
  function hAtom(g, p, x, y, red) {
    sphere(g, p, x, y, 5.4, AT.H, '', '', false);
    if (red > 0.01) { g.save(); g.globalAlpha *= red; A.ring(g, x, y, 6.6, A.C.acid, 1.8); g.restore(); }
  }
  const h2At = (g, p, x, y, red) => { hAtom(g, p, x - 4.3, y + 0.4, red); hAtom(g, p, x + 4.3, y - 0.4, red); };
  // a bubble of hydrogen gas with its H₂ molecule inside
  function bubble(g, p, x, y, r, alpha, red, own) {   // own: the H₂ inside is drawn by the caller (a bubble forming)
    if (r < 0.5) return;
    g.save(); g.globalAlpha *= alpha;
    const gr = g.createRadialGradient(x, y, r * 0.2, x, y, r);
    gr.addColorStop(0, p.dark ? 'rgba(200,225,255,0.04)' : 'rgba(255,255,255,0.18)');
    gr.addColorStop(1, p.dark ? 'rgba(200,225,255,0.22)' : 'rgba(255,255,255,0.7)');
    g.fillStyle = gr; circ(g, x, y, r);
    g.strokeStyle = p.dark ? 'rgba(205,228,255,0.75)' : 'rgba(38,84,140,0.6)'; g.lineWidth = 1.3;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,' + (p.dark ? 0.55 : 0.95) + ')'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, r * 0.72, -2.7, -1.95); g.stroke();
    if (!own) { h2At(g, p, x, y - 3.5, red || 0); text(g, 'H₂', x, y + 9.5, p.ink, 8.5, 700, 'center', 'middle'); }
    g.restore();
  }
  function mgRibbon(g, p, S) {
    const R = MG.R, X = a => S.box.x + a.x, Y = a => S.box.y + a.y, metal = S.atoms.filter(a => a.st === 'metal');
    // one outline round the metal, so the strip reads as one piece: a ribbon of close-packed atoms
    if (metal.length) {
      g.save(); g.beginPath();
      metal.forEach(a => { g.moveTo(X(a) + R + 3, Y(a)); g.arc(X(a), Y(a), R + 3, 0, Math.PI * 2); });
      g.fillStyle = p.dark ? 'rgba(170,188,220,0.2)' : 'rgba(102,114,134,0.2)'; g.fill(); g.restore();
    }
    metal.forEach(a => metalAtom(g, p, X(a), Y(a), R, 1));
    S.atoms.forEach(a => {
      if (a.st === 'gone') return;
      const x = X(a), y = Y(a);
      if (a.st === 'leaving') {   // the atom becomes the smaller rose Mg²⁺; the two H atoms join into H₂ in a growing bubble
        const k = ease(clamp(a.k, 0, 1)), j = ease(clamp(a.k * 1.6, 0, 1));
        A.particle(g, 'Mg', x, y, MG.s * 0.9, 0, k, p);
        metalAtom(g, p, x, y, lerp(R, MG.s, k), 1 - k, 1 - a.k / 0.3);   // its Mg label goes first, so the two labels never overlap
        const cx = x, cy = y - R - 9;
        bubble(g, p, cx, cy, lerp(3, 17, ease(clamp((a.k - 0.25) / 0.75, 0, 1))), 1, 0, true);
        a.h.forEach((hh, i) => {
          const hx = x + Math.cos(hh.ang) * (R + 3), hy = y + Math.sin(hh.ang) * (R + 3);
          hAtom(g, p, lerp(hx, cx + (i ? 4.3 : -4.3), j), lerp(hy, cy - (i ? 3.9 : 3.1), j), 1 - k);
        });
        g.save(); g.globalAlpha *= ease(clamp((a.k - 0.6) / 0.4, 0, 1)); text(g, 'H₂', cx, cy + 9.5, p.ink, 8.5, 700, 'center', 'middle'); g.restore();
        return;
      }
      a.h.forEach(hh => { g.save(); g.globalAlpha *= clamp(hh.age / 0.25, 0, 1); hAtom(g, p, x + Math.cos(hh.ang) * (R + 3), y + Math.sin(hh.ang) * (R + 3), 1); g.restore(); });
    });
  }
  function mgAcid(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    if (!mgSim.S || t < mgSim.lastT - 1e-3 || (f < 0.5 && mgSim.S.went)) mgSim.S = mgBuild(t);   // a new canvas, or back to the start
    const S = mgSim.S, dt = clamp(t - mgSim.lastT, 0, 0.05); mgSim.lastT = t;
    mgStep(S, f, dt, t);
    const box = S.box;
    beaker(g, p, MG.bx, MG.top, MG.bw, MG.bot - MG.top, MG.surf, { col: WATER(p), a: p.dark ? 0.32 : 0.28 }, { inside: () => {
      // the water: faint, drifting
      for (let i = 0; i < 24; i++) {
        const x = tri(box.x + rnd(i, 61) * box.w + (rnd(i, 63) - 0.5) * 16 * t, box.x + 8, box.x + box.w - 8);
        const y = tri(box.y + rnd(i, 62) * box.h + (rnd(i, 64) - 0.5) * 12 * t, box.y + 6, box.y + box.h - 6);
        A.particle(g, 'H2O', x, y, MG.s * 0.8, t * 0.5 + i, 0.7, p);
      }
      mgRibbon(g, p, S);
      A.tank.draw(g, S.b, box, p);
      S.bubbles.forEach(u => bubble(g, p, box.x + u.x, box.y + u.y, 17, 1, 0));
    } });
    // the ribbon above the acid, before it drops in
    if (f < 0.999) { g.save(); g.beginPath(); g.rect(0, 0, W, MG.surf); g.clip(); mgRibbon(g, p, S); g.restore(); }
    if (f < 0.6) {
      g.save(); g.globalAlpha = clamp(1 - f / 0.6, 0, 1);
      text(g, '0.304 g Mg', box.x + S.cx + MG.n * MG.R + 22, MG.hang - 8, p.ink, 15, 700, 'left', 'middle');
      g.restore();
    }
    // H₂ leaving at the surface
    S.pops.forEach(o => {
      const k = o.age / 0.6;
      g.save(); g.globalAlpha = (1 - k) * 0.8; g.strokeStyle = p.dark ? '#cfe3ff' : '#3f6fa8'; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(box.x + o.x, MG.surf, 6 + 20 * k, 2 + 4 * k, 0, 0, Math.PI * 2); g.stroke(); g.restore();
    });
    S.gas.forEach(o => {
      g.save(); g.globalAlpha = clamp(1 - o.age / 1.6, 0, 1);
      const x = box.x + o.x + Math.sin(o.age * 3 + o.ph) * 3, y = MG.surf - 10 + o.y;
      h2At(g, p, x, y, 0); text(g, 'H₂', x, y + 13, p.ink, 9, 700, 'center', 'middle');
      g.restore();
    });
    text(g, '25.0 mL of 1.00 M HCl', MG.bx + MG.bw / 2, MG.bot + 26, p.ink, 15, 700);
  }

  global.StDraw2 = { concBeakers, makeSolution, dilution, hydration, electrolytes, mgAcid, mgState: () => mgSim.S, lens, flask, flaskGeom, pipette, ELEC, CONC };
})(window);
