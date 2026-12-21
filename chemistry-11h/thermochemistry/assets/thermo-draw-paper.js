/* ThermoDraw, Sections 2 and 3 of the Thermochemistry Guide: Hess's law (6.6), bond energy (6.7) and the direct
   method (6.8). Loads after thermo-draw-lab.js and adds to window.ThermoDraw. Numbers from docs/reference/thermo-data.md.
   Scenes follow the stage's animated state k.f, so Back runs them backwards. A process inside one step (bonds breaking
   one by one) follows run(k, n): the seconds since step n was reached (0 before it, and it holds once past it).
   Taste picks (teacher, 2026-12-15): a ladder for the first Hess example only; after it, equations that flip (the
   sign turns over like a card) and double (the coefficients grow in place); bond energy as break, rearrange, form,
   with a staircase. Heat and energy arrows are always red. */
(function (global) {
  'use strict';
  const A = global.AbDraw, SD = global.StDraw, TD = global.ThermoDraw;
  const { rrect, ease, clamp } = A;
  const { text, measure, heatWave, varrow, fade, framed, seg, lerp, INK_ON, stick } = TD;
  const AT = SD.AT;
  const run = (k, n) => k.s === n ? k.u : k.s > n ? 99 : 0;

  // ---------- shared pieces ----------
  function level(g, p, x0, x1, y, a) {
    fade(g, a == null ? 1 : a, () => { g.save(); g.strokeStyle = p.ink; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.restore(); });
  }
  function dashed(g, p, x0, x1, y, a) {
    fade(g, a, () => { g.save(); g.strokeStyle = p.dim; g.lineWidth = 1.6; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.restore(); });
  }
  // an arrow that grows from y1 toward y2 as k goes 0 → 1
  function grow(g, p, x, y1, y2, k, w) { if (k > 0) varrow(g, x, y1, lerp(y1, y2, ease(k)), p.heat, w || 2.8); }
  // the enthalpy axis: higher is more energy
  function axis(g, p, x, yTop, yBot) { varrow(g, x, yBot, yTop, p.dim, 2); text(g, 'H', x + 10, yTop + 8, p.dim, 15, 700, 'left'); }

  // ========== 6.6 Hess's law, the first example: ΔH°f of MgO as a ladder ==========
  // (1) Mg + 2 HCl → MgCl₂ + H₂, −466.9 · (3) H₂ + ½ O₂ → H₂O, −285.8 · (2) flipped, MgCl₂ + H₂O → MgO + 2 HCl, +150.9.
  // Each step adds one rung; step 4 draws the whole reaction, start to finish: −601.8 kJ, the value in the table.
  // Levels are staggered, so each arrow has its own column and no label sits on an arrow.
  const hessMgO = framed(740, 520, (g, W, H, k, p) => {
    const f = clamp(k.f, 0, 4), Y = v => 70 - v * 400 / 780;
    const y0 = Y(0), y1 = Y(-466.9), y2 = Y(-752.7), y3 = Y(-601.8);
    axis(g, p, 24, 36, 492);
    level(g, p, 60, 260, y0); text(g, 'Mg(s) + ½ O₂(g) + 2 HCl(aq)', 60, y0 - 12, p.ink, 15, 700, 'left');
    // (1)
    grow(g, p, 240, y0, y1, seg(f, 0, 0.75));
    fade(g, seg(f, 0.6, 1), () => {
      level(g, p, 220, 430, y1); text(g, 'MgCl₂(aq) + H₂(g) + ½ O₂(g)', 254, y1 - 12, p.ink, 15, 700, 'left');
      text(g, '(1)  −466.9 kJ', 230, (y0 + y1) / 2 + 5, p.heat, 17, 700, 'right');
    });
    // (3)
    grow(g, p, 412, y1, y2, seg(f, 1, 1.75));
    fade(g, seg(f, 1.6, 2), () => {
      level(g, p, 392, 600, y2); text(g, 'MgCl₂(aq) + H₂O(l)', 426, y2 - 12, p.ink, 15, 700, 'left');
      text(g, '(3)  −285.8 kJ', 402, (y1 + y2) / 2 + 5, p.heat, 17, 700, 'right');
    });
    // (2), flipped: back up
    grow(g, p, 584, y2, y3, seg(f, 2, 2.75));
    fade(g, seg(f, 2.6, 3), () => {
      level(g, p, 570, 730, y3); text(g, 'MgO(s) + 2 HCl(aq)', 730, y3 + 26, p.ink, 15, 700, 'right');
      text(g, '(2) flipped', 574, y2 - 48, p.heat, 15, 700, 'right');
      text(g, '+150.9 kJ', 574, y2 - 28, p.heat, 17, 700, 'right');
    });
    // the whole reaction, start to finish
    dashed(g, p, 264, 730, y0, seg(f, 3, 3.4));
    grow(g, p, 716, y0, y3, seg(f, 3.1, 3.9), 3.2);
    fade(g, seg(f, 3.7, 4), () => text(g, 'ΔH = −601.8 kJ', 706, (y0 + y3) / 2 + 6, p.heat, 19, 700, 'right'));
  });

  // ========== 6.6 Hess's law on paper: equations that flip and double ==========
  // Each token keeps its identity, so a flip moves the two sides past each other and a × 2 grows each coefficient in
  // place. spec: { rows: [{ toks, dh, flip?: { dh }, times?: { n, dh } }], sum: { eq, dh } }. A token is
  // { id, a, b, ai, bi, side, x }: its text before (a) and after (b), its place before and after, the side it starts on
  // (a flip arcs the left side up and the right side down), and x: struck once it cancels.
  // States: 1 flips every flipped row, 2 multiplies every multiplied row, 3 strikes what cancels, 4 adds them up.
  const T = (id, a, b, ai, bi, side, x) => ({ id, a, b: b == null ? a : b, ai, bi: bi == null ? ai : bi, side, x });
  function rowLayout(g, toks, x, size, key, wide) {   // x of each token in a state ('a' before, 'b' after); wide: room for both
    const out = {}; let cx = x;
    toks.slice().sort((m, n) => m[key + 'i'] - n[key + 'i']).forEach(tk => {
      out[tk.id] = cx; cx += (wide ? Math.max(measure(g, tk.a, size, 700), measure(g, tk.b, size, 700)) : measure(g, tk[key], size, 700)) + size * 0.32; });
    return out;
  }
  function drawRow(g, p, toks, x, y, size, k, opt) {
    const A0 = rowLayout(g, toks, x, size, 'a'), B0 = rowLayout(g, toks, x, size, 'b'), M0 = rowLayout(g, toks, x, size, 'b', true);
    const e = opt.grow ? ease(seg(k, 0, 0.35)) : ease(k), sw = opt.grow ? ease(seg(k, 0.35, 0.8)) : 1, se = ease(seg(k, 0.8, 1));
    toks.forEach(tk => {
      const xa = A0[tk.id], xb = B0[tk.id], xx = opt.grow ? lerp(lerp(xa, M0[tk.id], e), xb, se) : lerp(xa, xb, e);
      const arc = opt.flip ? Math.sin(Math.PI * e) * 22 * (tk.side === 'L' ? -1 : tk.side === 'R' ? 1 : 0) : 0;
      if (tk.a === tk.b || !opt.grow) text(g, k < 1 && opt.grow ? tk.a : tk.b, xx, y + arc, p.ink, size, 700, 'left');
      else if (sw <= 0) text(g, tk.a, xx, y, p.ink, size, 700, 'left');
      else {
        g.save(); g.globalAlpha *= 1 - sw; text(g, tk.a, xx, y - 12 * sw, p.ink, size, 700, 'left'); g.restore();
        g.save(); g.globalAlpha *= sw; text(g, tk.b, xx, y + 12 * (1 - sw), p.accent, size, 700, 'left'); g.restore();
      }
      if (tk.x && opt.strike > 0) {   // struck with a diagonal line, like the units that cancel
        const w = measure(g, tk.b, size, 700); g.save(); g.globalAlpha *= opt.strike; g.strokeStyle = p.accent; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(xx - 1, y + 4); g.lineTo(xx - 1 + (w + 2) * opt.strike, y + 4 - (size + 3) * opt.strike); g.stroke(); g.restore();
      }
    });
  }
  // the ΔH value turns over like a card, the new sign on its back
  function cardFlip(g, p, x, y, a, b, k, size) {
    const sc = Math.abs(Math.cos(Math.PI * k)), s1 = k < 0.5 ? a : b;
    g.save(); g.translate(x, y - size * 0.35); g.scale(1, Math.max(0.04, sc)); text(g, s1, 0, size * 0.35, p.heat, size, 700, 'right'); g.restore();
  }
  function hessRows(spec) {
    return framed(660, 440, (g, W, H, k, p) => {
      const f = clamp(k.f, 0, 4), sz = 19, X0 = 70, XR = W - 18, ys = spec.rows.map((r, i) => 70 + i * 86);
      const fl = seg(f, 0, 0.6), sg = seg(f, 0.6, 1), m2 = seg(f, 1, 1.25), gr = seg(f, 1.2, 1.75), dh2 = seg(f, 1.75, 2), st = seg(f, 2, 2.8), sum = seg(f, 3, 3.6);
      spec.rows.forEach((r, i) => {
        const y = ys[i];
        text(g, '(' + (i + 1) + ')', 18, y, p.dim, sz, 700, 'left');
        if (r.times) {
          const pre = 40 * ease(m2);
          fade(g, m2, () => text(g, r.times.n + ' ×', X0 - 4, y, p.accent, sz, 700, 'left'));
          drawRow(g, p, r.toks, X0 + pre, y, sz, gr, { grow: true, strike: st });
          if (dh2 <= 0) text(g, r.dh, XR, y, p.heat, sz, 700, 'right');
          else {
            fade(g, 1 - ease(dh2), () => text(g, r.dh, XR, y, p.heat, sz, 700, 'right'));
            fade(g, ease(dh2), () => { text(g, r.times.dh, XR, y, p.heat, sz, 700, 'right'); text(g, r.times.n + ' × (' + r.dh + ')', XR, y + 24, p.accent, 14, 700, 'right'); });
          }
        } else if (r.flip) {
          drawRow(g, p, r.toks, X0, y, sz, fl, { flip: true, strike: st });
          cardFlip(g, p, XR, y, r.dh, r.flip.dh, sg, sz);
          if (sg >= 1) text(g, 'flipped: the sign changes', XR, y + 24, p.accent, 14, 700, 'right');
        } else {
          drawRow(g, p, r.toks, X0, y, sz, 1, { strike: st });
          text(g, r.dh, XR, y, p.heat, sz, 700, 'right');
        }
      });
      fade(g, sum, () => {
        const yl = ys[ys.length - 1] + 50;
        g.save(); g.strokeStyle = p.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(18, yl); g.lineTo(XR, yl); g.stroke(); g.restore();
        text(g, spec.sum.eq, X0, yl + 40, p.ink, sz, 700, 'left');
        text(g, 'ΔH = ' + spec.sum.dh, XR, yl + 40, p.heat, sz + 2, 700, 'right');
      });
    });
  }
  // C(graphite) + 2 H₂(g) → CH₄(g) from three combustions: (1) as written · (2) × 2 · (3) flipped.
  // −393.5 + 2(−285.8) + 890.5 = −74.6 kJ, ΔH°f of CH₄.
  const hessCH4 = hessRows({
    rows: [
      { toks: [T(1, 'C(graphite)', null, 0), T(2, '+', null, 1), T(3, 'O₂(g)', null, 2, null, null, 1), T(4, '→', null, 3), T(5, 'CO₂(g)', null, 4, null, null, 1)], dh: '−393.5 kJ' },
      { toks: [T(1, 'H₂(g)', '2 H₂(g)', 0), T(2, '+', null, 1), T(3, '½ O₂(g)', 'O₂(g)', 2, null, null, 1), T(4, '→', null, 3), T(5, 'H₂O(l)', '2 H₂O(l)', 4, null, null, 1)],
        dh: '−285.8 kJ', times: { n: 2, dh: '−571.6 kJ' } },
      { toks: [T(1, 'CH₄(g)', null, 0, 4, 'L'), T(2, '+', null, 1, 5, 'L'), T(3, '2 O₂(g)', null, 2, 6, 'L', 1), T(4, '→', null, 3, 3),
               T(5, 'CO₂(g)', null, 4, 0, 'R', 1), T(6, '+', null, 5, 1, 'R'), T(7, '2 H₂O(l)', null, 6, 2, 'R', 1)], dh: '−890.5 kJ', flip: { dh: '+890.5 kJ' } }
    ],
    sum: { eq: 'C(graphite) + 2 H₂(g) → CH₄(g)', dh: '−74.6 kJ' }
  });

  // ========== 6.7 Lewis structures: count the bonds ==========
  // CH₄ + 2 O₂ → CO₂ + 2 H₂O, every structure on the stage from the start. Step 1 counts the bonds in the reactants
  // (these break), step 2 the bonds in the products (these form).
  function lewisAtom(g, p, s, x, y) { text(g, s, x, y + 8, p.ink, 24, 700); }
  function lewisBond(g, p, a, b, n, col) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy * 4, ny = ux * 4, r = 15;
    g.save(); g.strokeStyle = col || p.ink; g.lineWidth = 2.6; g.lineCap = 'round';
    for (let i = 0; i < n; i++) { const o = n === 1 ? 0 : (i - 0.5) * 2; g.beginPath(); g.moveTo(a[0] + ux * r + nx * o, a[1] + uy * r + ny * o); g.lineTo(b[0] - ux * r + nx * o, b[1] - uy * r + ny * o); g.stroke(); }
    g.restore();
  }
  function lonePair(g, p, x, y, ang) {   // two dots, 19 px out from the atom's centre, side by side
    const cx = x + Math.cos(ang) * 19, cy = y + Math.sin(ang) * 19, nx = -Math.sin(ang) * 4.5, ny = Math.cos(ang) * 4.5;
    g.save(); g.fillStyle = p.ink; g.beginPath(); g.arc(cx + nx, cy + ny, 2.4, 0, 7); g.arc(cx - nx, cy - ny, 2.4, 0, 7); g.fill(); g.restore();
  }
  const D = Math.PI / 180;
  const lewisCH4 = framed(760, 300, (g, W, H, k, p) => {
    const f = clamp(k.f, 0, 2), r = seg(f, 0, 0.8), pr = seg(f, 1, 1.8), y = 130;
    const colR = r > 0 ? p.heat : p.ink, colP = pr > 0 ? p.heat : p.ink;
    // CH₄
    const C = [90, y];
    [[90, y - 52], [90, y + 52], [38, y], [142, y]].forEach(h => { lewisBond(g, p, C, h, 1, colR); lewisAtom(g, p, 'H', h[0], h[1]); });
    lewisAtom(g, p, 'C', C[0], C[1]);
    text(g, '+', 184, y + 8, p.ink, 24, 700);
    // 2 O₂
    text(g, '2', 220, y + 8, p.ink, 24, 700);
    const O1 = [252, y], O2 = [306, y]; lewisBond(g, p, O1, O2, 2, colR); lewisAtom(g, p, 'O', O1[0], O1[1]); lewisAtom(g, p, 'O', O2[0], O2[1]);
    [135, 225].forEach(a => lonePair(g, p, O1[0], O1[1], a * D)); [45, -45].forEach(a => lonePair(g, p, O2[0], O2[1], a * D));
    text(g, '→', 360, y + 8, p.ink, 24, 700);
    // CO₂
    const Oa = [412, y], Cc = [464, y], Ob = [516, y];
    lewisBond(g, p, Oa, Cc, 2, colP); lewisBond(g, p, Cc, Ob, 2, colP);
    [Oa, Cc, Ob].forEach((q, i) => lewisAtom(g, p, i === 1 ? 'C' : 'O', q[0], q[1]));
    [135, 225].forEach(a => lonePair(g, p, Oa[0], Oa[1], a * D)); [45, -45].forEach(a => lonePair(g, p, Ob[0], Ob[1], a * D));
    text(g, '+', 566, y + 8, p.ink, 24, 700);
    // 2 H₂O
    text(g, '2', 600, y + 8, p.ink, 24, 700);
    const Ow = [672, y - 14], Ha = [632, y + 26], Hb = [712, y + 26];
    lewisBond(g, p, Ow, Ha, 1, colP); lewisBond(g, p, Ow, Hb, 1, colP);
    lewisAtom(g, p, 'O', Ow[0], Ow[1]); lewisAtom(g, p, 'H', Ha[0], Ha[1]); lewisAtom(g, p, 'H', Hb[0], Hb[1]);
    [-125, -55].forEach(a => lonePair(g, p, Ow[0], Ow[1], a * D));
    // the counts
    fade(g, r, () => {
      text(g, '4 C–H', 90, 220, p.ink, 17, 700); text(g, '2 × 1 O=O', 270, 220, p.ink, 17, 700);
      text(g, 'bonds broken: 4 C–H + 2 O=O', 175, 266, p.heat, 18, 700);
    });
    fade(g, pr, () => {
      text(g, '2 C=O', 464, 220, p.ink, 17, 700); text(g, '2 × 2 O–H', 660, 220, p.ink, 17, 700);
      text(g, 'bonds formed: 2 C=O + 4 O–H', 570, 266, p.heat, 18, 700);
    });
  });

  // ========== 6.7 Bond energy: break, rearrange, form, with the staircase ==========
  // spec: { atoms, r, a, pr (positions: reactants, apart, products), brk, frm ([i, j, order, kJ]), lo, hi, dh }.
  // Step 1: each bond breaks in turn as heat moves into it, and the staircase climbs; then the atoms drift apart.
  // Step 2: the atoms move into the products and each new bond forms as heat moves out of it; the staircase drops.
  // Step 3: ΔH, where the staircase ends.
  function bondScene(spec) {
    const tB = i => 0.4 + i * 0.55, tF = i => 1.2 + i * 0.55, nB = spec.brk.length, nF = spec.frm.length;
    const broken = spec.brk.reduce((s, b) => s + b[3], 0), formed = spec.frm.reduce((s, b) => s + b[3], 0);
    return framed(540, 380, (g, W, H, k, p) => {
      const t = k.t, r1 = run(k, 1), r2 = run(k, 2), r3 = run(k, 3);
      const kb = i => seg(r1, tB(i), tB(i) + 0.35), kf = i => seg(r2, tF(i), tF(i) + 0.35);
      const apart = ease(seg(r1, tB(nB - 1) + 0.5, tB(nB - 1) + 1.3)), toP = ease(seg(r2, 0, 1));
      const pos = spec.r.map((q, i) => {
        const a1 = [lerp(q[0], spec.a[i][0], apart), lerp(q[1], spec.a[i][1], apart)], wob = apart * (1 - toP);
        return [lerp(a1[0], spec.pr[i][0], toP) + Math.sin(t * 2 + i) * 2 * wob, lerp(a1[1], spec.pr[i][1], toP) + Math.cos(t * 2.3 + i) * 2 * wob];
      });
      spec.brk.forEach((b, i) => {
        stick(g, p, pos[b[0]], pos[b[1]], b[2], 1 - kb(i));
        const hb = seg(r1, tB(i) - 0.45, tB(i)) * (1 - seg(r1, tB(i) + 0.2, tB(i) + 0.45));
        if (hb > 0) { const mx = (pos[b[0]][0] + pos[b[1]][0]) / 2, my = (pos[b[0]][1] + pos[b[1]][1]) / 2;
          heatWave(g, p, mx - 4, my - 42, mx - 1, my - 10, t, hb, { n: 1, len: 16, speed: 1.4 }); heatWave(g, p, mx + 4, my + 42, mx + 1, my + 10, t, hb, { n: 1, len: 16, speed: 1.4, off: 0.5 }); }
      });
      spec.frm.forEach((b, i) => {
        stick(g, p, pos[b[0]], pos[b[1]], b[2], kf(i));
        const hf = seg(r2, tF(i), tF(i) + 0.25) * (1 - seg(r2, tF(i) + 0.6, tF(i) + 0.9));
        if (hf > 0) { const mx = (pos[b[0]][0] + pos[b[1]][0]) / 2, my = (pos[b[0]][1] + pos[b[1]][1]) / 2;
          heatWave(g, p, mx - 1, my - 10, mx - 4, my - 44, t, hf, { n: 1, len: 16, speed: 1.4 }); heatWave(g, p, mx + 1, my + 10, mx + 4, my + 44, t, hf, { n: 1, len: 16, speed: 1.4, off: 0.5 }); }
      });
      pos.forEach((q, i) => { const e = spec.atoms[i]; SD.sphere(g, p, q[0], q[1], e === 'H' ? 10 : e === 'Cl' ? 15 : 13.5, AT[e], e, e === 'C' ? '#ffffff' : INK_ON); });
      const stage = k.s < 1 ? 'reactants' : k.s === 1 ? (apart < 1 ? 'breaking bonds: heat absorbed' : 'separate atoms') : k.s === 2 ? 'forming bonds: heat released' : 'products';
      text(g, stage, 160, 352, k.s === 1 || k.s === 2 ? p.heat : p.ink, 16, 700);
      // the staircase: up one step for each bond broken, down one for each bond formed
      const x0 = 352, x1 = 528, yT = 54, yB = 330, Y = v => lerp(yB, yT, (v - spec.lo) / (spec.hi - spec.lo)), dx = (x1 - x0) / (nB + nF + 1);
      varrow(g, x0 - 12, yB + 8, yT - 14, p.dim, 2); text(g, 'H', x0 - 2, yT - 6, p.dim, 15, 700, 'left');
      g.save(); g.strokeStyle = p.dim; g.setLineDash([4, 4]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0 - 12, Y(0)); g.lineTo(x1, Y(0)); g.stroke(); g.restore();
      let e = 0, x = x0, go = true;
      g.save(); g.lineWidth = 3; g.lineCap = 'round';
      const step = (dv, kk) => { if (kk <= 0) return false; g.strokeStyle = p.ink; g.beginPath(); g.moveTo(x, Y(e)); g.lineTo(x + dx, Y(e)); g.stroke(); x += dx;
        g.strokeStyle = p.heat; g.beginPath(); g.moveTo(x, Y(e)); g.lineTo(x, Y(e + dv * kk)); g.stroke(); e += dv * kk; return kk >= 1; };
      g.strokeStyle = p.ink; g.beginPath(); g.moveTo(x0 - 12, Y(0)); g.lineTo(x0, Y(0)); g.stroke();
      spec.brk.forEach((b, i) => { if (go) go = step(b[3], kb(i)); });
      if (go) spec.frm.forEach((b, i) => { if (go) go = step(-b[3], kf(i)); });
      g.strokeStyle = p.ink; g.beginPath(); g.moveTo(x, Y(e)); g.lineTo(x + dx * 0.8, Y(e)); g.stroke(); g.restore();
      fade(g, seg(r1, tB(nB - 1) + 0.35, tB(nB - 1) + 0.8), () => text(g, '+' + broken + ' kJ', x0 + dx * (nB + 0.5), Y(broken) - 12, p.heat, 16, 700, 'center'));
      fade(g, seg(r2, tF(nF - 1) + 0.35, tF(nF - 1) + 0.8), () => text(g, '−' + formed + ' kJ', x1, Y(broken - formed) + 24, p.heat, 16, 700, 'right'));
      fade(g, seg(r3, 0, 0.6), () => text(g, 'ΔH = ' + spec.dh, x1, yB + 36, p.heat, 18, 700, 'right'));
    });
  }
  // CH₄ + 2 O₂ → CO₂ + 2 H₂O(g): C, H × 4, O × 4. Broken 4(415) + 2(498) = 2656; formed 2(804) + 4(464) = 3464; −808 kJ.
  const bondsCH4 = bondScene({
    atoms: ['C', 'H', 'H', 'H', 'H', 'O', 'O', 'O', 'O'],
    r: [[74, 196], [74, 160], [74, 232], [38, 196], [110, 196], [176, 150], [216, 150], [176, 246], [216, 246]],
    a: [[64, 70], [30, 112], [118, 52], [156, 104], [276, 62], [208, 96], [92, 132], [250, 128], [290, 92]],
    pr: [[96, 196], [184, 152], [244, 152], [184, 250], [244, 250], [54, 196], [138, 196], [214, 176], [214, 226]],
    brk: [[0, 1, 1, 415], [0, 2, 1, 415], [0, 3, 1, 415], [0, 4, 1, 415], [5, 6, 2, 498], [7, 8, 2, 498]],
    frm: [[0, 5, 2, 804], [0, 6, 2, 804], [7, 1, 1, 464], [7, 2, 1, 464], [8, 3, 1, 464], [8, 4, 1, 464]],
    lo: -1000, hi: 2900, dh: '−808 kJ'
  });
  // H₂ + Cl₂ → 2 HCl: broken 436 + 243 = 679; formed 2(432) = 864; −185 kJ (the table gives −184.6).
  const bondsHCl = bondScene({
    atoms: ['H', 'H', 'Cl', 'Cl'],
    r: [[84, 196], [118, 196], [190, 196], [234, 196]],
    a: [[70, 90], [250, 80], [140, 120], [280, 140]],
    pr: [[78, 196], [196, 196], [116, 196], [234, 196]],   // H–Cl and H–Cl
    brk: [[0, 1, 1, 436], [2, 3, 1, 243]],
    frm: [[0, 2, 1, 432], [1, 3, 1, 432]],
    lo: -300, hi: 800, dh: '−185 kJ'
  });

  // ========== 6.7 Why bond energy is an estimate ==========
  // CH₄ burning three ways: bond energies with C=O in CO₂ (804), with the average C=O (741), and the formation tables.
  // The first bar is there from the start; each step adds the next.
  const estimate = framed(760, 300, (g, W, H, k, p) => {
    const f = clamp(k.f, 0, 2), x0 = 360, sc = 360 / 900;
    const rows = [['bond energies, C=O in CO₂ = 804', 808, '−808 kJ', 0], ['bond energies, average C=O = 741', 682, '−682 kJ', 1], ['formation tables (Part 6.8)', 802.5, '−802.5 kJ', 2]];
    text(g, 'CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(g)', W / 2, 32, p.ink, 18, 700);
    rows.forEach(([lab, v, s, st], i) => {
      const y = 92 + i * 74, a = st ? seg(f, st - 1, st - 0.4) : 1, len = v * sc * ease(st ? seg(f, st - 1, st) : 1);
      fade(g, a, () => {
        text(g, lab, x0 - 14, y + 6, p.ink, 16, 700, 'right');
        g.save(); g.fillStyle = p.heat; g.globalAlpha *= 0.85; rrect(g, x0, y - 16, Math.max(2, len), 32, 6); g.fill(); g.restore();
        text(g, s, x0 + len + 10, y + 6, p.heat, 17, 700, 'left');
      });
    });
    g.save(); g.strokeStyle = p.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, 62); g.lineTo(x0, 264); g.stroke(); g.restore();
    text(g, 'heat released', x0 + 2, 286, p.dim, 13, 700, 'left');
  });

  // ========== 6.8 The direct method: break the reactants up into their elements, then form the products ==========
  // spec: { elems, react: [label, ΣnΔH°f], prod: [label, ΣnΔH°f], dh }. The elements sit at 0. Step 1: up from the
  // reactants to the elements (the opposite sign of their ΣnΔH°f); step 2: down to the products; step 3: ΔH.
  function direct(spec) {
    return framed(700, 520, (g, W, H, k, p) => {
      const f = clamp(k.f, 0, 3), lo = Math.min(spec.react[1], spec.prod[1]), sc = 360 / -lo, Y = v => 80 - v * sc;
      const yE = Y(0), yR = Y(spec.react[1]), yP = Y(spec.prod[1]), fx = v => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1) + ' kJ';
      axis(g, p, 22, 30, 480);
      level(g, p, 50, 235, yR); text(g, spec.react[0], 142, yR + 26, p.ink, 15, 700);
      level(g, p, 270, 460, yE); text(g, spec.elems, 365, yE - 14, p.ink, 15, 700);
      text(g, '0 kJ', 466, yE + 5, p.dim, 13, 700, 'left');
      // step 1: break the reactants up into their elements
      grow(g, p, 252, yR, yE, seg(f, 0, 0.75));
      fade(g, seg(f, 0.6, 1), () => text(g, fx(-spec.react[1]), 242, Math.min((yR + yE) / 2 + 6, yR - 10), p.heat, 17, 700, 'right'));
      // step 2: form the products from the elements
      grow(g, p, 478, yE, yP, seg(f, 1, 1.75));
      fade(g, seg(f, 1.6, 2), () => {
        level(g, p, 494, 680, yP); text(g, spec.prod[0], 587, yP - 12, p.ink, 15, 700);
        text(g, fx(spec.prod[1]), 468, (yE + yP) / 2 + 6, p.heat, 17, 700, 'right');
      });
      // step 3: the whole reaction
      dashed(g, p, 239, 690, yR, seg(f, 2, 2.4));
      grow(g, p, 668, yR, yP, seg(f, 2.1, 2.8), 3.2);
      fade(g, seg(f, 2.6, 3), () => text(g, 'ΔH° = ' + spec.dh, 658, (yR + yP) / 2 + 6, p.heat, 19, 700, 'right'));
    });
  }
  const directCH4 = direct({ elems: 'C(graphite) + 2 H₂(g) + 2 O₂(g)', react: ['CH₄(g) + 2 O₂(g)', -74.6], prod: ['CO₂(g) + 2 H₂O(g)', -877.1], dh: '−802.5 kJ' });
  const directCaCO3 = direct({ elems: 'Ca(s) + C(graphite) + 3/2 O₂(g)', react: ['CaCO₃(s)', -1206.9], prod: ['CaO(s) + CO₂(g)', -1029.1], dh: '+177.8 kJ' });
  const directEthanol = direct({ elems: '2 C(graphite) + 3 H₂(g) + 7/2 O₂(g)', react: ['C₂H₅OH(l) + 3 O₂(g)', -277.6], prod: ['2 CO₂(g) + 3 H₂O(l)', -1644.4], dh: '−1366.8 kJ' });

  // ========== 6.8 Three ways, one answer ==========
  // Each method next to the value it is checked against. The first card is there from the start; each step adds one.
  const CARDS = [
    { t: 'Calorimetry (6.5)', r: 'Mg(s) in HCl(aq)', v: '−467 kJ/mol', c: 'table: −466.9 kJ/mol', icon: 'cup' },
    { t: 'Hess’s law (6.6)', r: 'ΔH°f of MgO(s)', v: '−601.8 kJ/mol', c: 'table: −601.8 kJ/mol', icon: 'rows' },
    { t: 'Bond energy (6.7)', r: 'CH₄(g) burning', v: '−808 kJ', c: 'direct method: −802.5 kJ', icon: 'bond' }
  ];
  const compare = framed(760, 330, (g, W, H, k, p) => {
    const f = clamp(k.f, 0, 2), w = 228, gap = 18, x0 = (W - 3 * w - 2 * gap) / 2;
    CARDS.forEach((c, i) => fade(g, i ? seg(f, i - 1, i - 0.4) : 1, () => {
      const x = x0 + i * (w + gap), cx = x + w / 2, y = 24;
      g.save(); g.fillStyle = p.dark ? 'rgba(255,255,255,0.04)' : 'rgba(29,36,51,0.04)'; rrect(g, x, y, w, 284, 14); g.fill();
      g.strokeStyle = p.dark ? 'rgba(255,255,255,0.18)' : 'rgba(29,36,51,0.2)'; g.lineWidth = 1.5; rrect(g, x, y, w, 284, 14); g.stroke(); g.restore();
      text(g, c.t, cx, y + 32, p.ink, 18, 700);
      // the icon
      g.save(); g.strokeStyle = p.ink; g.lineWidth = 2.4; g.lineCap = 'round'; g.lineJoin = 'round';
      const iy = y + 92;
      if (c.icon === 'cup') {
        g.fillStyle = p.foam; g.beginPath(); g.moveTo(cx - 34, iy - 34); g.lineTo(cx + 34, iy - 34); g.lineTo(cx + 24, iy + 30); g.lineTo(cx - 24, iy + 30); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = p.steel; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + 12, iy - 52); g.lineTo(cx + 12, iy + 14); g.stroke();
      } else if (c.icon === 'rows') {
        [-26, 0, 26].forEach((dy, j) => { g.beginPath(); g.moveTo(cx - 50, iy + dy); g.lineTo(cx + (j === 1 ? 20 : 44), iy + dy); g.stroke(); });
        g.strokeStyle = p.accent; g.beginPath(); g.moveTo(cx - 50, iy + 44); g.lineTo(cx + 50, iy + 44); g.stroke();
      } else {
        g.restore(); g.save();
        stick(g, p, [cx - 34, iy], [cx, iy], 1, 1); stick(g, p, [cx, iy], [cx + 34, iy], 2, 1);
        SD.sphere(g, p, cx - 34, iy, 10, AT.H, 'H', INK_ON); SD.sphere(g, p, cx, iy, 13.5, AT.C, 'C', '#ffffff'); SD.sphere(g, p, cx + 34, iy, 13.5, AT.O, 'O', INK_ON);
      }
      g.restore();
      text(g, c.r, cx, y + 168, p.dim, 15, 700);
      text(g, c.v, cx, y + 206, p.heat, 22, 700);
      text(g, c.c, cx, y + 244, p.ink, 15, 700);
    }));
  });

  Object.assign(TD, { hessMgO, hessCH4, lewisCH4, bondsCH4, bondsHCl, estimate, directCH4, directCaCO3, directEthanol, compare });
})(window);
