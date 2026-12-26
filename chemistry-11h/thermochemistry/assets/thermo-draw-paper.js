/* ThermoDraw, Sections 2 and 3 of the Thermochemistry Guide: Hess's law (6.6), bond energy (6.7) and the direct
   method (6.8). Loads after thermo-draw-lab.js and adds to window.ThermoDraw. Numbers from docs/reference/thermo-data.md.
   Scenes follow the stage's animated state k.f, so Back runs them backwards. A process inside one step (bonds breaking
   one by one) follows run(k, n): the seconds since step n was reached (0 before it, and it holds once past it).
   Taste picks (teacher, 2026-12-15): a ladder for the first Hess example only (CO since 2026-12-22, was MgO); after it, equations that flip (the
   sign turns over like a card) and double (the coefficients grow in place); bond energy as break, rearrange, form,
   with a staircase. Heat and energy arrows are always red. */
(function (global) {
  'use strict';
  const A = global.AbDraw, SD = global.StDraw, TD = global.ThermoDraw;
  const { rrect, ease, clamp, hexA } = A;
  const { text, measure, heatWave, varrow, fade, framed, seg, lerp, INK_ON, stick, probe } = TD;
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

  // ========== 6.6 Why we need Hess's law: ΔH°f of CO can't be measured ==========
  // (teacher, 2026-12-22: show why before solving.) A sealed glass jar with a little O₂ and a piece of graphite sits in
  // the water of a calorimeter. 0: unlit, five O₂ drifting. 1: it burns until the O₂ is used up; the five O₂ become
  // 4 CO and 3 CO₂ (10 O atoms both ways), heat moves out of the jar into the water and the probe climbs (the numbers are
  // only a picture: no calculation uses them). 2: one bar, the heat the water took in. 3: the bar splits between CO and
  // CO₂ and the line between them won't settle: we can't tell how much heat came from each reaction.
  const JO2 = [[45, 52], [115, 70], [40, 124], [112, 140], [78, 96]];
  const JCO = [[42, 46], [120, 96], [44, 158], [104, 176]], JCO2 = [[100, 40], [62, 104], [96, 138]];
  function molecule(g, p, kind, x, y, ang, r) {
    r = r || 12;
    const c = Math.cos(ang), s = Math.sin(ang), at = (d, el) => SD.sphere(g, p, x + c * d, y + s * d, r, AT[el], el, el === 'C' ? '#ffffff' : INK_ON);
    const k = r / 13;
    if (kind === 'O₂') { at(-9 * k, 'O'); at(9 * k, 'O'); }
    else if (kind === 'CO') { at(-9 * k, 'C'); at(9 * k, 'O'); }
    else { at(-18 * k, 'O'); at(18 * k, 'O'); at(0, 'C'); }
  }
  // the jar, 160 × 250 with its top-left corner at (x, y). lit: the flame (0..1); mix: O₂ (0) → CO and CO₂ (1)
  function jar(g, p, x, y, t, lit, mix) {
    const w = 160, h = 250, cx = w / 2;
    g.save(); g.translate(x, y);
    g.fillStyle = p.stage; rrect(g, 0, 0, w, h, 16); g.fill();
    g.fillStyle = p.dark ? 'rgba(127,180,255,0.07)' : 'rgba(160,185,205,0.12)'; rrect(g, 0, 0, w, h, 16); g.fill();
    // the dish, and the graphite on it (a little smaller once it has burned)
    const dy = h - 34, gs = 1 - 0.35 * mix;
    g.fillStyle = p.dark ? '#c9ced8' : '#f1eee6'; g.strokeStyle = p.dark ? '#9fb3d8' : '#3a4150'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(cx - 40, dy); g.lineTo(cx + 40, dy); g.lineTo(cx + 29, dy + 20); g.lineTo(cx - 29, dy + 20); g.closePath(); g.fill(); g.stroke();
    if (lit > 0) { const gl = g.createRadialGradient(cx, dy - 6, 2, cx, dy - 6, 40); gl.addColorStop(0, 'rgba(255,150,50,' + 0.55 * lit + ')'); gl.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = gl; g.fillRect(cx - 50, dy - 50, 100, 70); }
    g.fillStyle = '#34383f'; g.beginPath(); g.moveTo(cx - 24 * gs, dy); g.lineTo(cx - 18 * gs, dy - 11 * gs); g.lineTo(cx - 5 * gs, dy - 15 * gs); g.lineTo(cx + 11 * gs, dy - 12 * gs); g.lineTo(cx + 22 * gs, dy - 4 * gs); g.lineTo(cx + 24 * gs, dy); g.closePath(); g.fill();
    // the flame: orange outside, pale yellow inside
    if (lit > 0) {
      const fl = (1 + Math.sin(t * 13) * 0.05 + Math.sin(t * 7.3) * 0.04) * (0.4 + 0.6 * lit), sway = Math.sin(t * 3.1) * 2;
      g.save(); g.globalAlpha *= Math.min(1, lit * 1.5); g.translate(cx, dy - 12 * gs);
      const fpath = (s, dx) => { g.beginPath(); g.moveTo(dx * s, -46 * s * fl); g.bezierCurveTo(18 * s, -22 * s, 16 * s, 4 * s, 0, 4 * s); g.bezierCurveTo(-16 * s, 4 * s, -18 * s, -22 * s, dx * s, -46 * s * fl); g.closePath(); };
      if (p.dark) { g.shadowColor = '#ff8a1f'; g.shadowBlur = 16; }
      const vg = (y1, y2, cols) => { const gr = g.createLinearGradient(0, y1, 0, y2); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; };
      fpath(1, sway); g.fillStyle = vg(-46, 4, ['#ffd257', '#ff8a1f', '#ff5a1f']); g.fill(); g.shadowBlur = 0;
      fpath(0.56, sway / 2); g.fillStyle = vg(-26, 4, ['#fffbe0', '#ffe27a']); g.fill(); g.restore();
    }
    // the gases: O₂ before, CO and CO₂ after (they drift; the O₂ fades as the products come in)
    const drift = (q, i) => [q[0] + Math.sin(t * 0.7 + i * 1.9) * 5, q[1] + Math.cos(t * 0.6 + i * 1.3) * 5, Math.sin(t * 0.4 + i) * 0.5];
    fade(g, 1 - seg(mix, 0.2, 0.7), () => JO2.forEach((q, i) => { const d = drift(q, i); molecule(g, p, 'O₂', d[0], d[1], d[2] + 0.4); }));
    fade(g, seg(mix, 0.3, 0.8), () => {
      JCO.forEach((q, i) => { const d = drift(q, i + 5); molecule(g, p, 'CO', d[0], d[1], d[2]); });
      JCO2.forEach((q, i) => { const d = drift(q, i + 9); molecule(g, p, 'CO₂', d[0], d[1], d[2]); });
    });
    // the glass, its lid and one shine streak
    g.strokeStyle = p.dark ? '#9fb3d8' : '#3a4150'; g.lineWidth = 2.2; rrect(g, 0, 0, w, h, 16); g.stroke();
    g.fillStyle = p.dark ? '#4a5878' : '#5a6272'; rrect(g, -6, -14, w + 12, 16, 5); g.fill();
    g.strokeStyle = 'rgba(255,255,255,' + (p.dark ? 0.18 : 0.75) + ')'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(13, 30); g.lineTo(13, 120); g.stroke();
    g.restore();
  }
  const whyCO = framed(760, 360, (g, W, H, k, p) => {
    const f = clamp(k.f, 0, 3), t = k.t, burn = k.s >= 1 ? Math.min(seg(run(k, 1), 0, 5), seg(f, 0, 0.3) * 99) : seg(f, 0, 1);   // the burn takes 5 s
    const lit = burn > 0 && burn < 1 ? seg(burn, 0, 0.15) * (1 - seg(burn, 0.75, 1)) : 0;
    // the calorimeter: an insulated container of water
    const cx0 = 30, cx1 = 390, cy0 = 34, cy1 = 346, wall = 14, wTop = 78;
    g.save(); g.fillStyle = p.foam; g.strokeStyle = p.ink; g.lineWidth = 2;
    rrect(g, cx0, cy0, cx1 - cx0, cy1 - cy0, 12); g.fill(); g.stroke();
    g.fillStyle = p.water; g.fillRect(cx0 + wall, wTop, cx1 - cx0 - 2 * wall, cy1 - wall - wTop);
    g.strokeStyle = p.dark ? '#5a8fd0' : '#7fb3d8'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx0 + wall, wTop); g.lineTo(cx1 - wall, wTop); g.stroke();
    g.strokeStyle = p.ink; g.lineWidth = 1.4; g.strokeRect(cx0 + wall, cy0 + wall, cx1 - cx0 - 2 * wall, cy1 - cy0 - 2 * wall); g.restore();
    const jx = 110, jy = 72;
    jar(g, p, jx, jy, t, lit, burn);
    // heat moves out of the jar into the water while it burns
    [[jx + 4, 150, cx0 + wall + 10, 140], [jx + 4, 250, cx0 + wall + 10, 262], [jx + 156, 150, jx + 200, 140], [jx + 156, 250, jx + 200, 262]]
      .forEach(([x1, y1, x2, y2], i) => heatWave(g, p, x1, y1, x2, y2, t, lit, { n: 1, off: i * 0.25, len: 18, amp: 2.6 }));
    // the probe in the water
    const T = lerp(22.0, 27.4, ease(seg(burn, 0.1, 1)));
    probe(g, p, 352, 40, 310, T, { x: 520, y: 70 }, 2);
    // 2: the one number the calorimeter gives: the heat the water took in
    const bx0 = 440, bx1 = 730, by0 = 172, by1 = 212;
    fade(g, seg(f, 1, 1.6), () => {
      text(g, 'heat the water took in', (bx0 + bx1) / 2, by0 - 14, p.ink, 16, 700);
      g.save(); g.fillStyle = hexA(p.heat, p.dark ? 0.28 : 0.18); rrect(g, bx0, by0, bx1 - bx0, by1 - by0, 8); g.fill();
      g.strokeStyle = p.heat; g.lineWidth = 2.4; rrect(g, bx0, by0, bx1 - bx0, by1 - by0, 8); g.stroke(); g.restore();
    });
    // 3: it holds the heat of two reactions, and the line between them won't settle
    fade(g, seg(f, 2, 2.6), () => {
      const xd = (bx0 + bx1) / 2 + Math.sin(t * 1.3) * 70 + Math.sin(t * 0.7) * 20;
      g.save(); g.strokeStyle = p.ink; g.lineWidth = 2.2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(xd, by0 - 6); g.lineTo(xd, by1 + 6); g.stroke(); g.restore();
      text(g, '?', (bx0 + xd) / 2, by1 - 10, p.heat, 24, 700);
      text(g, '?', (xd + bx1) / 2, by1 - 10, p.heat, 24, 700);
      molecule(g, p, 'CO', 515, 256, 0, 13); text(g, 'from CO(g)', 515, 300, p.ink, 15, 700);
      molecule(g, p, 'CO₂', 655, 256, 0, 13); text(g, 'from CO₂(g)', 655, 300, p.ink, 15, 700);
    });
  });

  // ========== 6.6 Hess's law: equations that flip and double ==========
  // Each token keeps its identity, so a flip moves the two sides past each other and a × 2 grows each coefficient in
  // place. A token is { id, a, b, ai, bi, side, x, hl, need }: its text before (a) and after (b), its place before and
  // after, the side it starts on (a flip arcs the left side up and the right side down), x: struck once it cancels,
  // hl: 'r' or 'p' when it is a reactant or product of the equation we want (highlighted, and the highlight travels with
  // it), need: the coefficient the equation we want has for it. The steps are in hessSteps, below.
  const T = (id, a, b, ai, bi, side, x, hl, need) => ({ id, a, b: b == null ? a : b, ai, bi: bi == null ? ai : bi, side, x, hl, need });
  // the highlighter colours, the same as .th-hl-r and .th-hl-p in thermo.css: reactants blue, products green
  // x: on both sides of the arrow, about to cancel (a pale red, teacher 2026-12-22)
  const HLC = p => p.dark ? { r: 'rgba(88,150,255,0.40)', p: 'rgba(70,190,100,0.40)', x: 'rgba(255,90,60,0.42)', rt: '#8cc0ff', pt: '#7fdc8f' }
    : { r: '#c4defc', p: '#c6ebbd', x: '#f9c4bd', rt: '#1f5fb8', pt: '#1e7a32' };
  function rowLayout(g, toks, x, size, key, wide) {   // x of each token in a state ('a' before, 'b' after); wide: room for both
    const out = {}; let cx = x;
    toks.slice().sort((m, n) => m[key + 'i'] - n[key + 'i']).forEach(tk => {
      out[tk.id] = cx; cx += (wide ? Math.max(measure(g, tk.a, size, 700), measure(g, tk.b, size, 700)) : measure(g, tk[key], size, 700)) + size * 0.32; });
    return out;
  }
  // One equation. k: how far its flip or multiply has got. opt: { hl, need, flip, grow, strike, fx }; fx(tk) gives a
  // token's own effects: { red (the "on both sides" mark), sc (its size), st (its strike), a (its opacity), hide }.
  // Returns where each token is: { id: { x, y, w } }.
  function drawRow(g, p, toks, x, y, size, k, opt) {
    const A0 = rowLayout(g, toks, x, size, 'a'), B0 = rowLayout(g, toks, x, size, 'b'), M0 = rowLayout(g, toks, x, size, 'b', true);
    const e = opt.grow ? ease(seg(k, 0, 0.35)) : ease(k), sw = opt.grow ? ease(seg(k, 0.35, 0.8)) : 1, se = ease(seg(k, 0.8, 1));
    const C = HLC(p), pos = {};
    toks.forEach(tk => {
      const xa = A0[tk.id], xb = B0[tk.id], xx = opt.grow ? lerp(lerp(xa, M0[tk.id], e), xb, se) : lerp(xa, xb, e);
      const arc = opt.flip ? Math.sin(Math.PI * e) * 22 * (tk.side === 'L' ? -1 : tk.side === 'R' ? 1 : 0) : 0;
      const wa = measure(g, tk.a, size, 700), wb = measure(g, tk.b, size, 700), w = opt.grow ? lerp(wa, wb, sw) : wb;
      pos[tk.id] = { x: xx, y: y + arc, w };
      const fx = opt.fx ? opt.fx(tk) : {};
      if (fx.hide) return;
      g.save();
      if (fx.a != null) g.globalAlpha *= fx.a;
      if (fx.sc && fx.sc !== 1) { const cx = xx + w / 2, cy = y + arc - size * 0.3; g.translate(cx, cy); g.scale(fx.sc, fx.sc); g.translate(-cx, -cy); }
      if (fx.red > 0)   // on both sides: a red highlighter mark
        fade(g, fx.red, () => { g.fillStyle = C.x; rrect(g, xx - 3, y + arc - size * 0.86, w + 6, size * 1.22, 5); g.fill(); });
      if (tk.hl && opt.hl > 0)   // a highlighter mark behind it, as wide as what it reads now
        fade(g, opt.hl, () => { g.fillStyle = C[tk.hl]; rrect(g, xx - 3, y + arc - size * 0.86, w + 6, size * 1.22, 5); g.fill(); });
      if (tk.need && opt.need > 0)   // the coefficient the equation we want has for it
        fade(g, opt.need, () => text(g, 'need ' + tk.need, xx + wb / 2, y - size - 10, C[tk.hl + 't'], 16, 700, 'center'));
      if (tk.a === tk.b || !opt.grow) text(g, k < 1 && opt.grow ? tk.a : tk.b, xx, y + arc, p.ink, size, 700, 'left');
      else if (sw <= 0) text(g, tk.a, xx, y, p.ink, size, 700, 'left');
      else {
        g.save(); g.globalAlpha *= 1 - sw; text(g, tk.a, xx, y - 12 * sw, p.ink, size, 700, 'left'); g.restore();
        g.save(); g.globalAlpha *= sw; text(g, tk.b, xx, y + 12 * (1 - sw), p.accent, size, 700, 'left'); g.restore();
      }
      const stk = fx.st != null ? fx.st : tk.x ? opt.strike || 0 : 0;
      if (stk > 0) {   // struck with a diagonal line, like the units that cancel
        g.strokeStyle = p.accent; g.lineWidth = 2.4;
        g.beginPath(); g.moveTo(xx - 1, y + 4); g.lineTo(xx - 1 + (wb + 2) * stk, y + 4 - (size + 3) * stk); g.stroke();
      }
      g.restore();
    });
    return pos;
  }
  // the ΔH value turns over like a card, the new sign on its back
  function cardFlip(g, p, x, y, a, b, k, size) {
    const sc = Math.abs(Math.cos(Math.PI * k)), s1 = k < 0.5 ? a : b;
    g.save(); g.translate(x, y - size * 0.35); g.scale(1, Math.max(0.04, sc)); text(g, s1, 0, size * 0.35, p.heat, size, 700, 'right'); g.restore();
  }
  // ========== 6.6 Hess's law, step by step: the equations are the whole picture ==========
  // (teacher, 2026-12-22: the given equations adding up to the one we want are the main display, no working beside
  // them.) The equation we want is in the top strip (thermo-guide.js), its reactants and products highlighted on step 1.
  // Then, one step each: the ΔH values come in at the side · the same substances light up in the given equations, and
  // one on the wrong side is labelled ("needs to be a product") · that equation flips · its ΔH turns over and says why
  // ("the sign changes: now endothermic") · if any coefficient is short: "need 2" over each highlighted substance · that
  // equation is multiplied, ΔH too · the cancelling, one substance at a time (teacher, 2026-12-22): each one on both
  // sides is marked red, grows, shrinks back and is crossed out (what only partly cancels says what is left over); once
  // all are crossed out they go, with the + signs, and only the blue and green are left, each still beside its
  // equation's arrow · the ΔH values add up at
  // the side · the blue and green slide down and join into the equation we want, with its ΔH.
  // spec: { rows: [{ toks, dh, flip?: { dh }, times?: { n, dh } }], cancel: [[[row, id], ...], ...] (one group per
  // substance, in order), left?: [{ row, id, text, note }], add, sum: { toks, from: { sumId: [row, id] or 'L' }, dh } }.
  // The scene carries .steps, its number of steps.
  const PER = 1.8;   // seconds for each substance that cancels
  function hessSteps(spec) {
    const anyFlip = spec.rows.some(r => r.flip), anyTimes = spec.rows.some(r => r.times);
    const S = {}; let n = 1;
    S.want = n++; S.dh = n++; S.find = n++;
    if (anyFlip) { S.flip = n++; S.sign = n++; }
    if (anyTimes) { S.need = n++; S.mult = n++; }
    S.cancel = n++; S.add = n++; S.sum = n++;
    const steps = n - 1, sz = 24, X0 = 70, ys = spec.rows.map((r, i) => 70 + i * 92);
    const yLine = ys[ys.length - 1] + 54, yAdd = yLine + 46, ySum = yAdd + 62, H0 = ySum + 52;
    const G = spec.cancel.length, total = G * PER + 1.2, grp = {};
    spec.cancel.forEach((gp, gi) => gp.forEach(([r, id]) => { grp[r + ':' + id] = gi; }));
    const left = spec.left || [];
    const draw = framed(800, H0, (g, W, H, k, p) => {
      const f = clamp(k.f, 0, steps), XR = W - 20, C = HLC(p), on = (st, d) => seg(f, st - 1, st - 1 + (d || 0.6));
      const dhA = on(S.dh), hl = on(S.find), fl = anyFlip ? seg(f, S.flip - 1, S.flip - 0.2) : 0;
      const sg = anyFlip ? seg(f, S.sign - 1, S.sign - 0.5) : 0, sgL = anyFlip ? seg(f, S.sign - 0.5, S.sign - 0.2) : 0;
      const need = anyTimes ? on(S.need, 0.5) * (1 - on(S.cancel, 0.4)) : 0;
      const m2 = anyTimes ? seg(f, S.mult - 1, S.mult - 0.75) : 0, gr = anyTimes ? seg(f, S.mult - 0.8, S.mult - 0.25) : 0, dh2 = anyTimes ? seg(f, S.mult - 0.25, S.mult) : 0;
      // the cancelling runs on its own clock once its step is reached; Back runs it backwards with the step
      const tc = k.s >= S.cancel ? Math.min(run(k, S.cancel), total) : seg(f, S.cancel - 1, S.cancel) * total;
      const gone = seg(tc, G * PER, G * PER + 0.8), add = on(S.add), sl = ease(seg(f, S.sum - 1, S.sum - 0.25)), sumEnd = seg(f, S.sum - 0.35, S.sum);
      const cancelFx = (i, tk) => {
        if (tk.hl) return sl > 0 ? { hide: true } : {};
        const gi = grp[i + ':' + tk.id];
        // the arrows stay, so what is left still shows which side it is on (teacher, 2026-12-22); they fade as it slides down
        if (gi == null && tk.a === '→') return { a: 1 - seg(sl, 0, 0.5), hide: sl >= 0.5 };
        if (gi == null) return { a: 1 - gone, hide: gone >= 1 };   // the + signs
        const tt = tc - gi * PER;
        return { red: seg(tt, 0, 0.35), sc: 1 + 0.25 * Math.sin(Math.PI * seg(tt, 0.35, 1.1)), st: seg(tt, 1.15, 1.55), a: 1 - gone, hide: gone >= 1 };
      };
      const pos = spec.rows.map((r, i) => {
        const y = ys[i], o = { hl, need: need * (1 - gone), fx: tk => cancelFx(i, tk) };
        text(g, '(' + (i + 1) + ')', 18, y, p.dim, sz - 2, 700, 'left');
        if (r.times) {
          // "2 ×" comes in front, the coefficients grow, then the "2 ×" goes (it is in the coefficients now)
          const gn = ease(dh2), pre = 46 * ease(m2) * (1 - gn);
          fade(g, m2 * (1 - gn), () => text(g, r.times.n + ' ×', X0 - 4, y, p.accent, sz, 700, 'left'));
          const ps = drawRow(g, p, r.toks, X0 + pre, y, sz, gr, Object.assign(o, { grow: true }));
          fade(g, dhA * (1 - gn), () => text(g, r.dh, XR, y, p.heat, sz, 700, 'right'));
          fade(g, gn, () => { text(g, r.times.dh, XR, y, p.heat, sz, 700, 'right'); text(g, r.times.n + ' × (' + r.dh + ')', XR, y + 28, p.accent, 16, 700, 'right'); });
          return ps;
        }
        if (r.flip) {
          const ps = drawRow(g, p, r.toks, X0, y, sz, fl, Object.assign(o, { flip: true }));
          fade(g, dhA, () => cardFlip(g, p, XR, y, r.dh, r.flip.dh, sg, sz));
          fade(g, sgL, () => text(g, 'the sign changes: now ' + (r.flip.dh[0] === '+' ? 'endothermic' : 'exothermic'), XR, y + 28, p.accent, 16, 700, 'right'));
          // the substance on the wrong side, labelled until the equation flips
          const A0 = rowLayout(g, r.toks, X0, sz, 'a');
          r.toks.filter(tk => tk.hl && (tk.side === 'L') !== (tk.hl === 'p')).forEach(tk =>
            fade(g, hl * (1 - seg(f, S.flip - 1, S.flip - 0.7)), () => text(g, 'needs to be a ' + (tk.hl === 'p' ? 'product' : 'reactant'), A0[tk.id] + measure(g, tk.a, sz, 700) / 2, y + 30, C[tk.hl + 't'], 16, 700, 'center')));
          return ps;
        }
        const ps = drawRow(g, p, r.toks, X0, y, sz, 1, o);
        fade(g, dhA, () => text(g, r.dh, XR, y, p.heat, sz, 700, 'right'));
        return ps;
      });
      // what only partly cancels: a note once it is crossed out, then what is left of it takes its place
      const leftPos = {};
      left.forEach((L, li) => {
        const q = pos[L.row][L.id], tt = tc - grp[L.row + ':' + L.id] * PER, cx = q.x + q.w / 2;
        fade(g, seg(tt, 1.4, 1.8) * (1 - gone), () => text(g, L.note, cx, ys[L.row] - sz - 12, p.accent, 16, 700, 'center'));
        const w = measure(g, L.text, sz, 700); leftPos[li] = { x: cx - w / 2, y: ys[L.row], w };
        if (sl <= 0) fade(g, gone, () => {
          g.save(); g.fillStyle = C[L.hl || 'r']; rrect(g, cx - w / 2 - 3, ys[L.row] - sz * 0.86, w + 6, sz * 1.22, 5); g.fill(); g.restore();
          text(g, L.text, cx - w / 2, ys[L.row], p.ink, sz, 700, 'left');
        });
      });
      // the ΔH values add up at the side
      fade(g, add, () => {
        g.save(); g.strokeStyle = p.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(18, yLine); g.lineTo(XR, yLine); g.stroke(); g.restore();
        text(g, spec.add, XR, yAdd, p.heat, sz - 2, 700, 'right');
      });
      // the blue and green slide down and join into the equation we want
      if (sl > 0) {
        const SL = rowLayout(g, spec.sum.toks, X0, sz, 'b');
        spec.sum.toks.forEach(tk => {
          const src = spec.sum.from[tk.id], w = measure(g, tk.b, sz, 700);
          if (!src) { fade(g, seg(sl, 0.6, 1), () => text(g, tk.b, SL[tk.id], ySum, p.ink, sz, 700, 'left')); return; }
          const q = src === 'L' ? leftPos[0] : pos[src[0]][src[1]], x = lerp(q.x, SL[tk.id], sl), y = lerp(q.y, ySum, sl);
          g.save(); g.fillStyle = C[tk.hl]; rrect(g, x - 3, y - sz * 0.86, w + 6, sz * 1.22, 5); g.fill(); g.restore();
          text(g, tk.b, x, y, p.ink, sz, 700, 'left');
        });
      }
      fade(g, sumEnd, () => {
        text(g, 'ΔH = ' + spec.sum.dh, XR, ySum, p.heat, sz + 2, 700, 'right');
        text(g, 'the same as the equation we want', X0, ySum + 30, p.dim, 15, 700, 'left');
      });
    });
    draw.steps = steps; draw.h0 = H0;
    return draw;
  }
  const want = (...toks) => toks.map((s, i) => Array.isArray(s) ? T(i + 1, s[0], null, i, null, null, 0, s[1]) : T(i + 1, s, null, i));
  // ΔH°f of CO: (1) as written · (2) flipped. −393.5 + 283.0 = −110.5 kJ. Half of (1)'s O₂ cancels: ½ O₂ is left over.
  const hessCO = hessSteps({
    rows: [
      { toks: [T(1, 'C(graphite)', null, 0, null, null, 0, 'r'), T(2, '+', null, 1), T(3, 'O₂(g)', null, 2, null, null, 1), T(4, '→', null, 3), T(5, 'CO₂(g)', null, 4, null, null, 1)], dh: '−393.5 kJ' },
      { toks: [T(1, 'CO(g)', null, 0, 2, 'L', 0, 'p'), T(2, '+', null, 1, 3, 'L'), T(3, '½ O₂(g)', null, 2, 4, 'L', 1), T(4, '→', null, 3, 1), T(5, 'CO₂(g)', null, 4, 0, 'R', 1)],
        dh: '−283.0 kJ', flip: { dh: '+283.0 kJ' } }
    ],
    cancel: [[[0, 5], [1, 5]], [[0, 3], [1, 3]]],   // CO₂, then O₂
    left: [{ row: 0, id: 3, text: '½ O₂(g)', note: '½ O₂(g) left over' }],
    add: 'ΔH = −393.5 kJ + 283.0 kJ = −110.5 kJ',
    sum: { toks: want(['C(graphite)', 'r'], '+', ['½ O₂(g)', 'r'], '→', ['CO(g)', 'p']), from: { 1: [0, 1], 3: 'L', 5: [1, 1] }, dh: '−110.5 kJ' }
  });
  // C(graphite) + 2 H₂(g) → CH₄(g) from three combustions: (1) as written · (2) × 2 · (3) flipped.
  // −393.5 + 2(−285.8) + 890.5 = −74.6 kJ, ΔH°f of CH₄. The O₂ cancels all the way: 1 + 1 on the left, 2 on the right.
  const hessCH4 = hessSteps({
    rows: [
      { toks: [T(1, 'C(graphite)', null, 0, null, null, 0, 'r', 1), T(2, '+', null, 1), T(3, 'O₂(g)', null, 2, null, null, 1), T(4, '→', null, 3), T(5, 'CO₂(g)', null, 4, null, null, 1)], dh: '−393.5 kJ' },
      { toks: [T(1, 'H₂(g)', '2 H₂(g)', 0, null, null, 0, 'r', 2), T(2, '+', null, 1), T(3, '½ O₂(g)', 'O₂(g)', 2, null, null, 1), T(4, '→', null, 3), T(5, 'H₂O(l)', '2 H₂O(l)', 4, null, null, 1)],
        dh: '−285.8 kJ', times: { n: 2, dh: '−571.6 kJ' } },
      { toks: [T(1, 'CH₄(g)', null, 0, 4, 'L', 0, 'p', 1), T(2, '+', null, 1, 5, 'L'), T(3, '2 O₂(g)', null, 2, 6, 'L', 1), T(4, '→', null, 3, 3),
               T(5, 'CO₂(g)', null, 4, 0, 'R', 1), T(6, '+', null, 5, 1, 'R'), T(7, '2 H₂O(l)', null, 6, 2, 'R', 1)], dh: '−890.5 kJ', flip: { dh: '+890.5 kJ' } }
    ],
    cancel: [[[0, 5], [2, 5]], [[1, 5], [2, 7]], [[0, 3], [1, 3], [2, 3]]],   // CO₂, H₂O, then O₂
    add: 'ΔH = −393.5 kJ + (−571.6 kJ) + 890.5 kJ = −74.6 kJ',
    sum: { toks: want(['C(graphite)', 'r'], '+', ['2 H₂(g)', 'r'], '→', ['CH₄(g)', 'p']), from: { 1: [0, 1], 3: [1, 1], 5: [2, 1] }, dh: '−74.6 kJ' }
  });
  // Your turn: 2 C(graphite) + H₂(g) → C₂H₂(g). (1) × 2 · (2) as written · (3) flipped (C₂H₂ burning: 2(−393.5) +
  // (−285.8) − 227.4 = −1300.2 kJ, from thermo-data.md). −787.0 + (−285.8) + 1300.2 = +227.4 kJ, ΔH°f of C₂H₂.
  // The O₂ cancels all the way: 2 + ½ on the left, 5/2 on the right.
  const hessC2H2 = hessSteps({
    rows: [
      { toks: [T(1, 'C(graphite)', '2 C(graphite)', 0, null, null, 0, 'r', 2), T(2, '+', null, 1), T(3, 'O₂(g)', '2 O₂(g)', 2, null, null, 1), T(4, '→', null, 3), T(5, 'CO₂(g)', '2 CO₂(g)', 4, null, null, 1)],
        dh: '−393.5 kJ', times: { n: 2, dh: '−787.0 kJ' } },
      { toks: [T(1, 'H₂(g)', null, 0, null, null, 0, 'r', 1), T(2, '+', null, 1), T(3, '½ O₂(g)', null, 2, null, null, 1), T(4, '→', null, 3), T(5, 'H₂O(l)', null, 4, null, null, 1)], dh: '−285.8 kJ' },
      { toks: [T(1, 'C₂H₂(g)', null, 0, 4, 'L', 0, 'p', 1), T(2, '+', null, 1, 5, 'L'), T(3, '5/2 O₂(g)', null, 2, 6, 'L', 1), T(4, '→', null, 3, 3),
               T(5, '2 CO₂(g)', null, 4, 0, 'R', 1), T(6, '+', null, 5, 1, 'R'), T(7, 'H₂O(l)', null, 6, 2, 'R', 1)], dh: '−1300.2 kJ', flip: { dh: '+1300.2 kJ' } }
    ],
    cancel: [[[0, 5], [2, 5]], [[1, 5], [2, 7]], [[0, 3], [1, 3], [2, 3]]],   // CO₂, H₂O, then O₂
    add: 'ΔH = −787.0 kJ + (−285.8 kJ) + 1300.2 kJ = +227.4 kJ',
    sum: { toks: want(['2 C(graphite)', 'r'], '+', ['H₂(g)', 'r'], '→', ['C₂H₂(g)', 'p']), from: { 1: [0, 1], 3: [1, 1], 5: [2, 1] }, dh: '+227.4 kJ' }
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
    { t: 'Hess’s law (6.6)', r: 'ΔH°f of CO(g)', v: '−110.5 kJ/mol', c: 'table: −110.5 kJ/mol', icon: 'rows' },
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

  Object.assign(TD, { whyCO, hessCO, hessCH4, hessC2H2, lewisCH4, bondsCH4, bondsHCl, estimate, directCH4, directCaCO3, directEthanol, compare });
})(window);
