/* StDraw4: canvas scenes for Guide 4, Solubility and Net Ionic Equations (solubility-net-ionic.html, Chemistry 11H
   Unit 4, Part 2.1). Same look as the rest of the unit (StDraw / AbDraw: ink outlines and flat fills in light mode, the
   night lab in dark mode). Every scene is drawn from a state f (0, 1, 2, …) that the stage eases toward the step the
   teacher is on, so Back and Next step both work and a tap settles the picture; t (seconds) keeps things drifting.
   - precip: drops of KI(aq) fall into Pb(NO₃)₂(aq). A yellow cloud of PbI₂ forms where each drop lands, the liquid turns
     cloudy, then the solid settles to the bottom.
   - tank: the same two solutions as ions, a divider between them. The divider lifts; a Pb²⁺ that meets an I⁻ holds on
     to it, and once it holds two, the PbI₂ unit joins the solid at the bottom (in the solid's own pale yellow).
     'none': NaCl(aq) and KNO₃(aq). The ions bump and move apart again, and nothing forms.
   - bottles: the solutions for the spot plate lab, before it (full names and formulas, 0.1 M).
   - plate: a spot plate, anions in rows (the order of the Data Booklet), cations in columns. A click mixes one well;
     Next step mixes them all, then rings the patterns one rule at a time.
   - swap: two solutions as ions. The cations trade partners; a pair with low solubility packs into a solid.
   - nie: a reaction drawn as particles: formula units (molecular), the aqueous ones apart (complete ionic), the
     spectators struck through, then gone (net ionic).
   - qual: selective precipitation in test tubes, Cl⁻ first or SO₄²⁻ first. grav: seawater, AgNO₃, the dry AgCl weighed.
   Ion colours (AGENTS.md): cations rose, anions yellow, OH⁻ violet-blue; ions in a solid take the solid's colour
   (PbI₂ #f6e39a, paler than the anion yellow). Particles never want or take anything (AGENTS.md). */
(function (global) {
  'use strict';
  const A = global.AbDraw, D = global.StDraw;
  const { text, rrect, hexA, shade, mix, ease, clamp, rnd, circ, C } = A;
  const FONT = A.FONT;
  const { bg, outline, seg, lerp, pal, sphere, beaker, balance } = D;

  // the ions this Guide adds to the Acids and Bases set (radius from a heavy atom of similar size)
  const ADD = {
    Pb: { label: 'Pb²⁺', role: 'cation', charge: '2+', heavy: 'Sr', hs: [] },
    K: { label: 'K⁺', role: 'cation', charge: '+', heavy: 'K', hs: [] },
    Ag: { label: 'Ag⁺', role: 'cation', charge: '+', heavy: 'K', hs: [] },
    Ca: { label: 'Ca²⁺', role: 'cation', charge: '2+', heavy: 'Ca', hs: [] },
    Cu: { label: 'Cu²⁺', role: 'cation', charge: '2+', heavy: 'Mg', hs: [] },
    Ba: { label: 'Ba²⁺', role: 'cation', charge: '2+', heavy: 'Sr', hs: [] },
    Mg: { label: 'Mg²⁺', role: 'cation', charge: '2+', heavy: 'Mg', hs: [] },
    I: { label: 'I⁻', role: 'anion', charge: '−', heavy: 'Br', hs: [] },
    CO3: { label: 'CO₃²⁻', role: 'anion', charge: '2−', heavy: 'S', hs: [] }
  };
  Object.keys(ADD).forEach(k => { if (!A.SPECIES[k]) A.SPECIES[k] = ADD[k]; });
  // an ion's radius as particle() draws it (s × its heavy atom's size), for the solids drawn here
  const RR = { Pb: 1.2, K: 1.22, Ag: 1.22, Ca: 1.15, Cu: 1.05, Ba: 1.2, Mg: 1.05, Na: 1.1, I: 1.34, Cl: 1.28, NO3: 1.05, SO4: 1.3, CO3: 1.3 };
  const ionR = (k, s) => s * (RR[k] || 1.1);
  const label = k => A.SPECIES[k].label;
  const roleCol = k => { const r = A.SPECIES[k].role; return r === 'cation' ? C.cation : r === 'base' ? C.base : C.anion; };

  // solids, in their real colours (AGENTS.md: a yellow solid is a paler yellow than the anion yellow)
  const PBI2 = '#f6e39a', WHITE = '#f3f3ee';
  const WATER = p => p.dark ? '#3a6aa8' : '#9cc6ea';
  const LIQ = p => ({ col: WATER(p), a: p.dark ? 0.3 : 0.26 });

  // an ion in a solid: a sphere in the solid's colour, labelled with its symbol and charge
  function solidIon(g, p, k, x, y, s, col, alpha) {
    g.save(); g.globalAlpha *= alpha == null ? 1 : alpha;
    sphere(g, p, x, y, ionR(k, s), col, label(k), C.ink, false);
    g.restore();
  }
  // a label with a thin leader line to what it names
  function tag(g, p, s, x, y, tx, ty, alpha, align) {
    if (alpha <= 0.01) return;
    g.save(); g.globalAlpha *= alpha;
    g.strokeStyle = hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.55); g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(x + (align === 'right' ? 6 : -6), y - 5); g.lineTo(tx, ty); g.stroke();
    g.fillStyle = p.ink; circ(g, tx, ty, 2.6);
    text(g, s, x, y, p.ink, 17, 700, align || 'left', 'alphabetic');
    g.restore();
  }

  // ---------- glassware: a dropper, a test tube, a funnel with filter paper ----------
  // a glass dropper: a rubber bulb, a straight glass tube, a taper to the tip. tipY: the tip. squeeze: 0 … 1
  function dropper(g, p, x, tipY, o) {
    o = o || {};
    const len = o.len || 112, w = o.w || 15, sq = o.squeeze || 0, top = tipY - len;
    g.save();
    // the bulb (a little flatter while it is squeezed)
    const bw = w * 1.45 * (1 - 0.16 * sq), bh = 46 * (1 - 0.08 * sq);
    g.beginPath(); g.moveTo(x - w * 0.62, top + 2); g.bezierCurveTo(x - bw / 2 - 3, top - 6, x - bw / 2, top - bh + 6, x, top - bh);
    g.bezierCurveTo(x + bw / 2, top - bh + 6, x + bw / 2 + 3, top - 6, x + w * 0.62, top + 2); g.closePath();
    g.fillStyle = p.dark ? '#5a6078' : '#4a4f57'; g.fill(); outline(g, p, 1.6); g.stroke(); g.shadowBlur = 0;
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(x - bw * 0.2, top - bh * 0.62, 3, bh * 0.22, 0.2, 0, Math.PI * 2); g.fill();
    // the glass, with its liquid
    const body = () => { g.beginPath(); g.moveTo(x - w / 2, top); g.lineTo(x - w / 2, tipY - 26); g.lineTo(x - 2.2, tipY); g.lineTo(x + 2.2, tipY);
      g.lineTo(x + w / 2, tipY - 26); g.lineTo(x + w / 2, top); g.closePath(); };
    body(); g.fillStyle = p.dark ? 'rgba(150,185,235,0.08)' : 'rgba(170,198,228,0.2)'; g.fill();
    g.save(); body(); g.clip(); g.fillStyle = hexA(o.liq || WATER(p), p.dark ? 0.45 : 0.4); g.fillRect(x - w, top + len * 0.3, w * 2, len); g.restore();
    body(); outline(g, p, 1.6); g.stroke(); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - w / 2 + 3.5, top + 8); g.lineTo(x - w / 2 + 3.5, tipY - 32); g.stroke();
    if (o.label) text(g, o.label, x - bw / 2 - 12, top - bh * 0.4, p.ink, 17, 700, 'right', 'middle');
    g.restore();
  }
  // a drop of solution, round at the bottom and drawn to a point at the top
  function drop(g, p, x, y, r) {
    g.save(); g.beginPath(); g.moveTo(x, y - r * 2.1); g.quadraticCurveTo(x + r * 1.05, y - r * 0.4, x + r, y);
    g.arc(x, y, r, 0, Math.PI); g.quadraticCurveTo(x - r * 1.05, y - r * 0.4, x, y - r * 2.1); g.closePath();
    g.fillStyle = hexA(WATER(p), p.dark ? 0.7 : 0.6); g.fill(); outline(g, p, 1.1); g.stroke(); g.restore();
  }
  // a dropper over a surface: drops fall at the moments in `at` (values of u, 0 … 1). Returns how squeezed the bulb is.
  function drops(g, p, x, tip, surf, u, at) {
    let sq = 0;
    at.forEach(d => {
      const s0 = d - 0.07, hang = d - 0.13;
      if (u > hang && u < s0) { const k = seg(u, hang, s0); sq = Math.max(sq, k); drop(g, p, x, tip + 2 + 3.5 * k, 2 + 2.5 * k); }
      else if (u >= s0 && u < d) { const k = seg(u, s0, d); drop(g, p, x, lerp(tip + 6, surf - 4, k * k), 4.5); sq = Math.max(sq, 1 - k); }
      if (u >= d && u < d + 0.12) {   // a ripple where it lands
        const k = seg(u, d, d + 0.12);
        g.save(); g.globalAlpha = 1 - k; g.strokeStyle = p.dark ? '#cfe3ff' : '#6d9cc8'; g.lineWidth = 1.4;
        g.beginPath(); g.ellipse(x, surf, 4 + 26 * k, 1.5 + 4 * k, 0, 0, Math.PI * 2); g.stroke(); g.restore();
      }
    });
    return sq;
  }
  // a cloud of solid where a drop lands: it billows down and spreads, then fades into the haze through the liquid
  function plume(g, x, surf, age, seed, t, depth, col, sc) {
    const a = 1 - ease(seg(age, 0.5, 1));
    if (a <= 0.01) return;
    for (let j = 0; j < 9; j++) {
      const u = j / 8, yy = surf + 5 + depth * (0.18 + 0.82 * ease(age)) * u;
      const xx = x + Math.sin(u * 5 + seed * 1.7 + t * 0.9) * 8 * sc * (0.3 + age) + (rnd(seed, j) - 0.5) * 26 * sc * age;
      const r = sc * (5 + 20 * age * (0.4 + u * 0.8));
      const gr = g.createRadialGradient(xx, yy, 0, xx, yy, r);
      gr.addColorStop(0, hexA(col, 0.75 * a)); gr.addColorStop(0.6, hexA(col, 0.45 * a)); gr.addColorStop(1, hexA(col, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(xx, yy, r, 0, Math.PI * 2); g.fill();
    }
  }
  // grains of solid: spread through the liquid (sus), then falling into the layer on the bottom (fs)
  function grains(g, x0, x1, surf, bot, sus, fs, t, col, n, layerH) {
    g.save(); g.fillStyle = shade(col, -0.18);
    for (let i = 0; i < n; i++) {
      const rx = rnd(i, 3), ry = rnd(i, 7), xx = lerp(x0, x1, rx) + Math.sin(t * 0.7 + i) * 3;
      const y0 = lerp(surf + 8, bot - 6, ry) + Math.sin(t * 0.5 + i * 1.3) * 3;
      const k = ease(seg(fs, rx * 0.25, 0.65 + ry * 0.35));
      const y = lerp(y0, bot - 3 - rnd(i, 9) * layerH, k);
      const a = fs > 0 ? (1 - k) * 0.9 : sus;
      if (a <= 0.02) continue;
      g.globalAlpha = a; g.beginPath(); g.arc(xx, y, 1.3 + rnd(i, 5) * 1.3, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  // the solid settled on the bottom: a low mound with a grainy top
  function layer(g, x0, x1, bot, h, col, seed) {
    if (h <= 0.3) return;
    g.save(); g.beginPath(); g.moveTo(x0, bot + 2);
    for (let i = 0; i <= 24; i++) { const u = i / 24, bump = Math.sin(u * Math.PI) * 0.55 + 0.45; g.lineTo(lerp(x0, x1, u), bot - h * bump - rnd(seed, i) * h * 0.18); }
    g.lineTo(x1, bot + 2); g.closePath();
    g.fillStyle = col; g.fill(); g.strokeStyle = shade(col, -0.32); g.lineWidth = 1.1; g.stroke();
    g.fillStyle = shade(col, -0.16);
    for (let i = 0; i < 30; i++) { const u = rnd(seed + 3, i); g.beginPath(); g.arc(lerp(x0 + 3, x1 - 3, u), bot - rnd(seed + 5, i) * h * 0.8, 1.1, 0, Math.PI * 2); g.fill(); }
    g.restore();
  }

  // a test tube, its mouth at (x, y), tilted by ang (radians, clockwise about the mouth). level: how full (0 … 1);
  // liq: { col, a }; o.inside(): drawn inside the liquid, in the tube's own frame (x across, y down from the mouth)
  function tube(g, p, x, y, w, h, ang, level, liq, o) {
    o = o || {};
    const r = w / 2;
    const path = (k) => { g.beginPath(); g.moveTo(-r + k, 0); g.lineTo(-r + k, h - r); g.arc(0, h - r, r - k, Math.PI, 0, true); g.lineTo(r - k, 0); };
    g.save(); g.translate(x, y); g.rotate(ang || 0);
    path(0); g.closePath(); g.fillStyle = p.dark ? 'rgba(150,185,235,0.07)' : 'rgba(170,198,228,0.18)'; g.fill();
    if (level > 0.003 && liq) {
      g.save(); path(2.2); g.closePath(); g.clip();
      // the surface stays level as the tube tips: fill everything below it, in the page's frame
      // upright, the liquid sits at the bottom; tipped past level, it runs to the mouth (and pours)
      const c = Math.cos(ang || 0), d = h - level * h, sy = c >= 0 ? c * d : c * level * h;
      g.rotate(-(ang || 0));
      g.fillStyle = hexA(liq.col, liq.a); g.fillRect(-h * 2, sy, h * 4, h * 3);
      g.rotate(ang || 0);
      if (o.inside) o.inside(d, sy);
      g.restore();
    }
    path(0); outline(g, p, 1.8); g.stroke(); g.shadowBlur = 0;
    // the lip, a little wider than the tube
    g.lineWidth = 2.4; g.beginPath(); g.moveTo(-r - 2.5, 0); g.lineTo(r + 2.5, 0); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-r + 5, 10); g.lineTo(-r + 5, h - r - 6); g.stroke();
    g.restore();
  }
  // a glass funnel with a cone of filter paper; top = y of the rim, w = width at the rim. solid: 0 … 1 of a layer on the paper
  function funnel(g, p, cx, top, w, o) {
    o = o || {};
    const hc = w * 0.62, stemW = 9, stemL = 46, apex = top + hc;
    g.save();
    const cone = () => { g.beginPath(); g.moveTo(cx - w / 2, top); g.lineTo(cx - stemW / 2, apex); g.lineTo(cx - stemW / 2, apex + stemL);
      g.lineTo(cx + stemW / 2, apex + stemL + 4); g.lineTo(cx + stemW / 2, apex); g.lineTo(cx + w / 2, top); };
    cone(); g.fillStyle = p.dark ? 'rgba(150,185,235,0.08)' : 'rgba(170,198,228,0.2)'; g.fill();
    // the paper: a folded cone a little below the rim, with liquid and solid in it
    const pw = w * 0.86, ph = hc * 0.9, py = top + 4;
    g.beginPath(); g.moveTo(cx - pw / 2, py); g.lineTo(cx, py + ph); g.lineTo(cx + pw / 2, py); g.closePath();
    g.fillStyle = p.dark ? '#d8dde8' : '#fbfcfd'; g.fill();
    if (o.wet > 0) { g.save(); g.clip(); g.fillStyle = hexA(WATER(p), 0.35 * o.wet); g.fillRect(cx - pw / 2, py + ph * (1 - 0.7 * o.wet), pw, ph); g.restore(); }
    if (o.solid > 0) {   // the solid sits in the point of the paper
      const sh = ph * 0.42 * o.solid, sy = py + ph - sh;
      g.save(); g.beginPath(); g.moveTo(cx - pw / 2 * sh / ph, sy); g.lineTo(cx, py + ph); g.lineTo(cx + pw / 2 * sh / ph, sy); g.closePath();
      g.fillStyle = o.col || WHITE; g.fill(); g.strokeStyle = shade(o.col || WHITE, -0.3); g.lineWidth = 1; g.stroke(); g.restore();
    }
    g.strokeStyle = hexA(p.dark ? '#a9b4cc' : '#9aa3b2', 0.8); g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(cx - pw / 2, py); g.lineTo(cx, py + ph); g.lineTo(cx + pw / 2, py); g.moveTo(cx - pw * 0.18, py); g.lineTo(cx, py + ph); g.stroke();
    cone(); outline(g, p, 1.8); g.stroke(); g.shadowBlur = 0;
    g.lineWidth = 2.6; g.beginPath(); g.ellipse(cx, top, w / 2, 3.5, 0, 0, Math.PI * 2); g.stroke();
    g.restore();
    return { tipX: cx, tipY: apex + stemL + 2, paperY: py + ph };
  }
  // a test tube rack: a wooden bar the tubes stand in
  function rack(g, p, x0, x1, y) {
    g.save(); g.fillStyle = p.dark ? '#6b4e34' : '#c89a64'; rrect(g, x0, y, x1 - x0, 16, 4); g.fill();
    g.strokeStyle = p.dark ? '#a98a68' : '#7d5a35'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = p.dark ? '#58402a' : '#b0844f'; g.fillRect(x0 + 10, y + 16, 12, 34); g.fillRect(x1 - 22, y + 16, 12, 34);
    g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.1)'; g.beginPath(); g.ellipse((x0 + x1) / 2, y + 52, (x1 - x0) * 0.52, 4, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  // ---------- What is a precipitate? KI(aq) dropped into Pb(NO₃)₂(aq) ----------
  // states: 0 the two solutions · 1 drops of KI: yellow PbI₂ clouds, the liquid turns cloudy · 2 the solid settles
  const P_DROPS = [0.1, 0.24, 0.38, 0.52, 0.66, 0.8];
  function precip(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const bx = 230, by = 168, bw = 270, bh = 176, bot = by + bh - 7, surf = by + 50, dx = bx + bw * 0.62, tip = by - 24;
    const fl = clamp(f, 0, 1), fs = ease(clamp(f - 1, 0, 1));
    const sus = 0.6 * ease(seg(fl, 0.12, 1)) * (1 - fs);
    beaker(g, p, bx, by, bw, bh, surf, LIQ(p), { inside() {
      if (sus > 0.005) { g.fillStyle = hexA(PBI2, sus * 0.8); g.fillRect(bx, surf - 12, bw, bh); }
      P_DROPS.forEach((d, i) => { if (fl > d) plume(g, dx + (i % 3 - 1) * 10, surf, clamp((fl - d) / (1 - d), 0, 1), i + 1, t, bot - surf - 20, PBI2, 1); });
      grains(g, bx + 12, bx + bw - 12, surf, bot, sus * 1.4, fs, t, PBI2, 90, 22);
      layer(g, bx + 4, bx + bw - 4, bot, 24 * fs, PBI2, 4);
    } });
    const sq = drops(g, p, dx, tip, surf, fl, P_DROPS);
    dropper(g, p, dx, tip, { squeeze: sq, label: 'KI(aq)', len: 92 });
    text(g, 'Pb(NO₃)₂(aq)', bx + bw / 2, by + bh + 32, p.ink, 18, 700);
    const k2 = seg(f, 1.35, 1.9);
    tag(g, p, 'PbI₂(s)', bx + bw + 40, bot - 2, bx + bw - 30, bot - 12, k2);
    tag(g, p, 'KNO₃(aq)', bx + bw + 40, surf + 60, bx + bw - 40, surf + 52, k2);
  }

  // ---------- Why does a solid form? the two solutions as ions ----------
  const TANK_SETS = { solid: [['Pb', 5, 0], ['NO3', 10, 0], ['K', 10, 1], ['I', 10, 1]], none: [['Na', 7, 0], ['Cl', 7, 0], ['K', 7, 1], ['NO3', 7, 1]] };
  const TANK_NAMES = { solid: ['Pb(NO₃)₂(aq)', 'KI(aq)'], none: ['NaCl(aq)', 'KNO₃(aq)'] };
  const TS = 15, TANKS = {};
  const tankBox = (W, H) => ({ x: 20, y: 50, w: W - 40, h: H - 50 - 14 });
  function tankBuild(kind, t, box) {
    const T = A.tank, b = T.make(t), half = { w: box.w / 2 - 10, h: box.h };
    [0, 1].forEach(side => {   // each side placed in its own box, so nothing starts overlapping
      const tmp = T.make(t);
      TANK_SETS[kind].filter(s => s[2] === side).forEach(([k, n]) => { for (let i = 0; i < n; i++) T.add(tmp, k, half, TS); });
      tmp.parts.forEach(q => { q.born = 1; q.att = []; q.id = b.id++; if (side) q.x += box.w / 2 + 10; b.parts.push(q); });
    });
    return { b, box, kind, units: [], lastT: t, went: false };
  }
  // the PbI₂ solid: units of I⁻ Pb²⁺ I⁻ in two rows on the bottom, the upper row over the joins of the lower one
  function slot(S, k) {
    const rPb = ionR('Pb', TS), rI = ionR('I', TS), d = (rPb + rI) * 0.93, sx = 2 * d + 2 * rI * 0.93, mid = S.box.w / 2;
    const y0 = S.box.h - rI - 2;
    return k < 3 ? { x: mid + (k - 1) * sx, y: y0 } : { x: mid + (k - 3.5) * sx, y: y0 - rI * 1.72 };
  }
  function unitIons(u, s) {   // the three ions of a unit, centre and angle
    const d = (ionR('Pb', s) + ionR('I', s)) * 0.93, c = Math.cos(u.ang), sn = Math.sin(u.ang);
    return [['I', u.x - c * d, u.y - sn * d], ['Pb', u.x, u.y], ['I', u.x + c * d, u.y + sn * d]];
  }
  function tankStep(S, f, dt) {
    const T = A.tank, b = S.b, box = S.box, mid = box.w / 2;
    T.step(b, box, dt);
    if (f >= 0.999) S.went = true;
    // the divider: anything level with it stays on its own side
    const dBot = (1 - ease(clamp(f, 0, 1))) * (box.h + 24) - 24;
    if (dBot > 0) b.parts.forEach(q => {
      if (q.y - q.r > dBot) return;
      if (q.x < mid && q.x + q.r > mid - 4) { q.x = mid - 4 - q.r; q.vx = -Math.abs(q.vx); }
      else if (q.x >= mid && q.x - q.r < mid + 4) { q.x = mid + 4 + q.r; q.vx = Math.abs(q.vx); }
    });
    // the solid on the bottom: particles bounce off it
    const solid = [];
    S.units.forEach(u => { if (u.k >= 1) unitIons(u, TS).forEach(([k, x, y]) => solid.push([x, y, ionR(k, TS)])); });
    b.parts.forEach(q => solid.forEach(([x, y, r]) => {
      const ex = q.x - x, ey = q.y - y, d = Math.hypot(ex, ey), m = q.r + r;
      if (d < m && d > 1e-6) { q.x = x + ex / d * m; q.y = y + ey / d * m; const vn = q.vx * ex / d + q.vy * ey / d; if (vn < 0) { q.vx -= 2 * vn * ex / d; q.vy -= 2 * vn * ey / d; } }
    }));
    S.units.forEach(u => { if (u.k < 1) { u.k = Math.min(1, u.k + dt / 1.8); const e = ease(u.k), s = slot(S, u.slot); u.x = lerp(u.x0, s.x, e); u.y = lerp(u.y0, s.y, e); u.ang = lerp(u.a0, u.a1, e); } });
    if (S.kind !== 'solid' || f < 0.2) return;
    // a Pb²⁺ and an I⁻ pull on each other (opposite charges); when they touch, the Pb²⁺ holds the I⁻
    const Is = b.parts.filter(q => q.kind === 'I' && !q.gone);
    b.parts.filter(q => q.kind === 'Pb' && !q.gone && q.att.length < 2).forEach(pb => {
      let best = null, bd = 1e9;
      Is.forEach(i => { const d = Math.hypot(i.x - pb.x, i.y - pb.y); if (d < bd) { bd = d; best = i; } });
      if (!best) return;
      const reach = (pb.r0 || pb.r) + best.r + (pb.att.length ? ionR('I', TS) * 1.6 : 0);
      if (bd < reach * 1.08) {
        b.parts = b.parts.filter(q => q !== best); Is.splice(Is.indexOf(best), 1);
        const a0 = Math.atan2(best.y - pb.y, best.x - pb.x) - pb.rot;
        pb.att.push({ ang: pb.att.length ? pb.att[0].ang + Math.PI : a0, k: 0, fx: best.x - pb.x, fy: best.y - pb.y });
        pb.r0 = pb.r0 || pb.r; pb.r = pb.r0 * (pb.att.length === 1 ? 1.55 : 2.1);
        S.pops = (S.pops || []).concat([{ x: (best.x + pb.x) / 2, y: (best.y + pb.y) / 2, age: 0 }]);
        return;
      }
      const k = (S.lateT > 8 ? 70 : 36) * dt / bd;
      pb.vx += (best.x - pb.x) * k; pb.vy += (best.y - pb.y) * k; best.vx -= (best.x - pb.x) * k; best.vy -= (best.y - pb.y) * k;
      pb.vz += (best.z - pb.z) * 2 * dt; best.vz -= (best.z - pb.z) * 2 * dt;
    });
    S.lateT = (S.lateT || 0) + dt;
    // a held I⁻ moves in to its place; a Pb²⁺ holding two leaves the water for the solid
    b.parts.filter(q => q.kind === 'Pb' && q.att && q.att.length).forEach(pb => {
      pb.att.forEach(a => { a.k = Math.min(1, a.k + dt / 0.35); });
      if (pb.att.length === 2 && pb.att.every(a => a.k >= 1)) {
        b.parts = b.parts.filter(q => q !== pb);
        const n = S.units.length, a = pb.att[0].ang + pb.rot, a1 = Math.round(a / Math.PI) * Math.PI;
        S.units.push({ x0: pb.x, y0: pb.y, x: pb.x, y: pb.y, a0: a, a1, ang: a, k: 0, slot: n, z: pb.z });
      }
    });
    if (S.pops) { S.pops.forEach(q => { q.age += dt; }); S.pops = S.pops.filter(q => q.age < 0.6); }
  }
  function tank(g, W, H, kind, f, t) {
    const p = pal(); bg(g, W, H, p);
    const box = tankBox(W, H);
    let S = TANKS[kind];
    if (!S || t < S.lastT - 1e-3 || (f < 0.5 && S.went)) S = TANKS[kind] = tankBuild(kind, t, box);
    const dt = clamp(t - S.lastT, 0, 0.05); S.lastT = t;
    tankStep(S, f, dt);
    // the window of water
    g.save(); rrect(g, box.x, box.y, box.w, box.h, 16); g.fillStyle = p.dark ? '#0c1830' : '#eef6fd'; g.fill(); g.clip();
    // the solid first (it sits on the bottom), then the ions in the water, then what is on its way to the solid
    const P = A.pal();
    S.units.forEach(u => {
      const e = ease(u.k), zN = (u.z + 1) / 2, sc = lerp(0.66 + 0.34 * zN, 1, e);
      unitIons(u, TS * sc).forEach(([k, x, y]) => solidIon(g, p, k, box.x + x, box.y + y, TS * sc, mix(roleCol(k), PBI2, e)));
    });
    A.tank.draw(g, S.b, box, P);
    S.b.parts.forEach(pb => {
      if (!pb.att || !pb.att.length) return;
      const zN = (pb.z + 1) / 2, sc = 0.66 + 0.34 * zN, a = 1 - 0.38 * (1 - zN);
      const d = (ionR('Pb', TS) + ionR('I', TS)) * 0.93 * sc;
      pb.att.forEach(at => {
        const e = ease(at.k), ang = at.ang + pb.rot;
        const x = lerp(pb.x + at.fx, pb.x + Math.cos(ang) * d, e), y = lerp(pb.y + at.fy, pb.y + Math.sin(ang) * d, e);
        A.particle(g, 'I', box.x + x, box.y + y, TS * sc, 0, a, P);
      });
      A.particle(g, 'Pb', box.x + pb.x, box.y + pb.y, TS * sc, 0, a, P);   // on top of the I⁻ it holds
    });
    (S.pops || []).forEach(q => { const k = q.age / 0.6; g.save(); g.globalAlpha = (1 - k) * 0.8; A.ring(g, box.x + q.x, box.y + q.y, 8 + k * 26, p.dark ? '#ffe9a0' : '#d9b235', 2.5); g.restore(); });
    g.restore();
    g.save(); rrect(g, box.x, box.y, box.w, box.h, 16); outline(g, p, 2); g.stroke(); g.restore();
    // the divider: a glass plate that lifts out of the water
    const dBot = (1 - ease(clamp(f, 0, 1))) * (box.h + 24) - 24;
    if (dBot > -20) {
      g.save(); g.beginPath(); g.rect(0, 0, W, box.y + box.h); g.clip();
      const top = box.y + dBot - box.h - 10;
      rrect(g, box.x + box.w / 2 - 5, top, 10, box.h + 10, 3); g.fillStyle = p.dark ? 'rgba(170,200,240,0.25)' : 'rgba(150,180,215,0.45)'; g.fill();
      outline(g, p, 1.6); g.stroke(); g.restore();
    }
    const names = TANK_NAMES[kind], ca = 1 - seg(f, 0, 0.45);
    g.save(); g.globalAlpha = ca;
    text(g, names[0], box.x + box.w / 4, 32, p.ink, 18, 700); text(g, names[1], box.x + box.w * 0.75, 32, p.ink, 18, 700);
    g.restore();
    if (kind === 'solid' && S.units.some(u => u.k >= 1)) {
      const s0 = slot(S, 2), x = box.x + s0.x + 2 * ionR('I', TS) + 26, y = box.y + s0.y;
      g.save(); g.globalAlpha = clamp(S.units.filter(u => u.k >= 1).length / 2, 0, 1);
      text(g, 'PbI₂(s)', x, y + 6, p.ink, 18, 700, 'left'); g.restore();
    }
  }
  const tankState = kind => { const S = TANKS[kind]; if (!S) return null;
    const left = k => S.b.parts.filter(q => q.kind === k && !q.gone).length;
    return { units: S.units.length, placed: S.units.filter(u => u.k >= 1).length, Pb: left('Pb'), I: left('I'), K: left('K'), NO3: left('NO3') }; };

  // ---------- Finding the rules ourselves: the spot plate ----------
  // anions in rows, as in the Data Booklet; cations in columns. PLATE[anion][cation]: the solid that forms (its colour
  // key), or nothing. Real colours: white AgCl, PbCl₂, sulphates, Mg(OH)₂, Ca(OH)₂, Pb(OH)₂ and carbonates; pale blue
  // Cu(OH)₂; brown for Ag⁺ with OH⁻ (it darkens to Ag₂O); blue-green copper carbonate; pale yellow Ag₂CO₃.
  const PL_CATS = ['Na', 'Mg', 'Ca', 'Cu', 'Ag', 'Pb'], PL_ANS = ['NO3', 'Cl', 'SO4', 'OH', 'CO3'];
  const PL_COL = { white: WHITE, paleBlue: '#9cc9ee', brown: '#7b5236', blueGreen: '#62ad9b', paleYellow: '#eee2a8' };
  const PL_WORDS = { white: 'a white solid', paleBlue: 'a pale blue solid', brown: 'a brown solid', blueGreen: 'a blue-green solid', paleYellow: 'a pale yellow solid' };
  const PLATE = {
    NO3: {}, Cl: { Ag: 'white', Pb: 'white' }, SO4: { Ca: 'white', Ag: 'white', Pb: 'white' },
    OH: { Mg: 'white', Ca: 'white', Cu: 'paleBlue', Ag: 'brown', Pb: 'white' },
    CO3: { Mg: 'white', Ca: 'white', Cu: 'blueGreen', Ag: 'paleYellow', Pb: 'white' }
  };
  // the patterns, one rule per step: the wells in focus, and the ones ringed
  const PL_FOCUS = {
    2: { rows: ['NO3'], cols: ['Na'], ring: 'focus' },
    3: { rows: ['Cl'], ring: [['Cl', 'Ag'], ['Cl', 'Pb']] },
    4: { rows: ['SO4'], ring: [['SO4', 'Ca'], ['SO4', 'Ag'], ['SO4', 'Pb']] },
    5: { rows: ['OH', 'CO3'], ring: [['OH', 'Na'], ['CO3', 'Na']] }
  };
  const PG = { x0: 170, y0: 98, cw: 84, rh: 70, r: 26 };
  const wellXY = (i, j) => [PG.x0 + i * PG.cw + PG.cw / 2, PG.y0 + j * PG.rh + PG.rh / 2];
  function plateHit(x, y) {
    for (let j = 0; j < PL_ANS.length; j++) for (let i = 0; i < PL_CATS.length; i++) {
      const [cx, cy] = wellXY(i, j);
      if (Math.hypot(x - cx, y - cy) < PG.r + 6) return { an: PL_ANS[j], cat: PL_CATS[i], i, j };
    }
    return null;
  }
  // a chip with an ion's symbol and charge, in its colour
  function chip(g, p, k, x, y, hi) {
    const s = label(k), base = A.SPECIES[k].role === 'base';
    g.save(); g.font = '700 17px ' + FONT; const w = g.measureText(s).width + 18, h = 28;
    rrect(g, x - w / 2, y - h / 2, w, h, 9); g.fillStyle = roleCol(k); g.fill();
    g.strokeStyle = hi > 0.01 ? p.accent : (p.dark ? 'rgba(255,255,255,0.25)' : p.ink); g.lineWidth = hi > 0.01 ? 1.5 + 2 * hi : 1.4; g.stroke();
    g.restore();
    text(g, s, x, y + 1, base ? '#ffffff' : C.ink, 17, 700, 'center', 'middle');
  }
  function well(g, p, cx, cy, r, m, res, cu, t, seed) {
    // the hollow in the plate: darker at the top edge, where the rim shades it
    const gr = g.createRadialGradient(cx, cy + r * 0.25, r * 0.2, cx, cy, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#d9dee6');   // white porcelain in both themes
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#b5bcc8'; g.lineWidth = 1.2; g.stroke();
    if (m > 0) {
      const fr = ease(seg(m, 0, 0.35)), k = ease(seg(m, 0.3, 1)), rr = r * 0.84 * (0.35 + 0.65 * fr);
      g.save(); g.beginPath(); g.arc(cx, cy + 1, rr, 0, Math.PI * 2); g.clip();
      g.fillStyle = cu ? hexA('#2f7fd8', 0.5) : hexA(WATER({ dark: false }), 0.3); g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      if (res && k > 0) {
        const col = PL_COL[res];
        g.fillStyle = hexA(col, 0.55 * k); g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
        for (let i = 0; i < 7; i++) {   // the cloud of solid, turning slowly
          const a = t * 0.35 + i * 0.9 + seed, d = rr * (0.15 + 0.5 * rnd(seed, i));
          const bx = cx + Math.cos(a) * d, by = cy + 1 + Math.sin(a) * d, br = rr * (0.35 + 0.25 * rnd(seed + 1, i));
          const q = g.createRadialGradient(bx, by, 0, bx, by, br); q.addColorStop(0, hexA(col, 0.85 * k)); q.addColorStop(1, hexA(col, 0));
          g.fillStyle = q; g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
        }
      }
      g.restore();
      g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r * 0.62, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
    }
  }
  // st: { clicks: { 'an|cat': t0 }, t }. f: 0 empty (clicks mix single wells) · 1 every well mixed · 2 … 5 the patterns
  function plate(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p);
    const nC = PL_CATS.length, nA = PL_ANS.length, x0 = PG.x0 - 16, y0 = PG.y0 - 12, pw = nC * PG.cw + 32, ph = nA * PG.rh + 24;
    // the plate: white glazed porcelain with a soft shadow
    g.save(); g.fillStyle = p.dark ? 'rgba(0,0,0,0.4)' : 'rgba(29,36,51,0.12)'; rrect(g, x0 + 5, y0 + 7, pw, ph, 18); g.fill(); g.restore();
    rrect(g, x0, y0, pw, ph, 18); g.fillStyle = '#f9fafc'; g.fill(); outline(g, p, 2); g.stroke(); g.shadowBlur = 0;
    // focus: how much each rule step is showing
    const amt = s => clamp(1 - Math.abs(f - s), 0, 1);
    const inFocus = (s, an, cat) => { const F = PL_FOCUS[s]; return (F.rows || []).indexOf(an) >= 0 || (F.cols || []).indexOf(cat) >= 0; };
    const ringed = (s, an, cat) => { const F = PL_FOCUS[s]; return F.ring === 'focus' ? inFocus(s, an, cat) : F.ring.some(([a, c]) => a === an && c === cat); };
    let n = 0;
    PL_ANS.forEach((an, j) => PL_CATS.forEach((cat, i) => {
      const [cx, cy] = wellXY(i, j), key = an + '|' + cat;
      const mf = clamp((f - n * 0.018) / 0.46, 0, 1), mc = st && st.clicks[key] != null ? clamp((t - st.clicks[key]) / 0.9, 0, 1) : 0;
      well(g, p, cx, cy, PG.r, Math.max(mf, mc), PLATE[an][cat], cat === 'Cu', t, n * 0.37);
      let dim = 0, ring = 0;
      [2, 3, 4, 5].forEach(s => { const a = amt(s); if (!a) return; if (!inFocus(s, an, cat)) dim = Math.max(dim, a); if (ringed(s, an, cat)) ring = Math.max(ring, a); });
      if (dim > 0) { g.save(); g.globalAlpha = 0.62 * dim; g.fillStyle = '#f9fafc'; g.beginPath(); g.arc(cx, cy, PG.r + 2, 0, Math.PI * 2); g.fill(); g.restore(); }
      if (ring > 0) { g.save(); g.globalAlpha = ring; g.strokeStyle = p.accent; g.lineWidth = 3.5; g.beginPath(); g.arc(cx, cy, PG.r + 5, 0, Math.PI * 2); g.stroke(); g.restore(); }
      n++;
    }));
    // the ions down the side and across the top; a chip lights while its row or column is in focus
    PL_ANS.forEach((an, j) => { let hi = 0; [2, 3, 4, 5].forEach(s => { if ((PL_FOCUS[s].rows || []).indexOf(an) >= 0) hi = Math.max(hi, amt(s)); }); chip(g, p, an, PG.x0 - 64, wellXY(0, j)[1], hi); });
    PL_CATS.forEach((cat, i) => { let hi = 0; [2, 3, 4, 5].forEach(s => { if ((PL_FOCUS[s].cols || []).indexOf(cat) >= 0) hi = Math.max(hi, amt(s)); }); chip(g, p, cat, wellXY(i, 0)[0], PG.y0 - 40, hi); });
  }
  const plateResult = (an, cat) => { const r = PLATE[an][cat]; return r ? PL_WORDS[r] : (cat === 'Cu' ? 'no solid (a blue solution)' : 'no solid'); };

  // ---------- Finding the rules ourselves: the solutions we test, before the lab ----------
  // One plastic dropper bottle per column and row of the plate: the nitrate of each cation (across the top), the sodium compound
  // of each anion (down the side). NaNO₃ is in both: it is the Na⁺ column and the NO₃⁻ row. Frosted plastic; the only
  // colour is the solution's own (Cu²⁺ blue). Labels carry the formula and 0.1 M; the name sits under the bottle.
  const BOTTLES = [
    [['Sodium', 'nitrate', 'NaNO₃'], ['Magnesium', 'nitrate', 'Mg(NO₃)₂'], ['Calcium', 'nitrate', 'Ca(NO₃)₂'],
     ['Copper(II)', 'nitrate', 'Cu(NO₃)₂'], ['Silver', 'nitrate', 'AgNO₃'], ['Lead(II)', 'nitrate', 'Pb(NO₃)₂']],
    [['Sodium', 'nitrate', 'NaNO₃'], ['Sodium', 'chloride', 'NaCl'], ['Sodium', 'sulphate', 'Na₂SO₄'],
     ['Sodium', 'hydroxide', 'NaOH'], ['Sodium', 'carbonate', 'Na₂CO₃']]
  ];
  // a plastic dropper bottle, as the class uses (private/design-refs/dropper-bottle.png): a frosted white cylinder with
  // rounded shoulders, the solution showing through its lower half, a ridged white screw cap and a tapered nozzle
  function bottle(g, p, x, base, f) {
    const bw = 70, bh = 110, top = base - bh, cw = 60, ch = 30, cy = top - ch + 2;
    const body = () => rrect(g, x - bw / 2, top, bw, bh, 9);
    // a soft shadow on the shelf
    g.save(); g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.1)'; g.beginPath(); g.ellipse(x + 4, base + 2, bw / 2 + 6, 6, 0, 0, Math.PI * 2); g.fill(); g.restore();
    // frosted plastic, then the solution behind it: colourless, except copper(II), which is blue
    body(); g.fillStyle = p.dark ? 'rgba(220,228,240,0.3)' : '#f6f8fb'; g.fill();
    const cu = /^Cu/.test(f), lev = top + bh * 0.6;
    g.save(); body(); g.clip();
    g.fillStyle = cu ? hexA('#2f7fd8', p.dark ? 0.55 : 0.5) : hexA(WATER(p), p.dark ? 0.34 : 0.3); g.fillRect(x - bw, lev, bw * 2, bh);
    g.fillStyle = hexA('#ffffff', p.dark ? 0.1 : 0.45); g.fillRect(x - bw, lev - 1, bw * 2, 3);   // the surface, seen through the plastic
    // the plastic's matte sheen: a soft lighter band, no sharp shine
    const sh = g.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
    sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.22, 'rgba(255,255,255,' + (p.dark ? 0.1 : 0.4) + ')');
    sh.addColorStop(0.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,' + (p.dark ? 0 : 0.05) + ')');
    g.fillStyle = sh; g.fillRect(x - bw / 2, top, bw, bh);
    g.restore();
    body(); outline(g, p, 1.8); g.stroke(); g.shadowBlur = 0;
    // the nozzle: a short white tube, narrower at the tip, cut at a slant
    const capW = p.dark ? '#e3e8f0' : '#ffffff', ridge = p.dark ? '#a9b3c3' : '#c9d0da';
    g.beginPath(); g.moveTo(x - 9, cy + 2); g.lineTo(x - 6, cy - 22); g.lineTo(x + 6, cy - 25); g.lineTo(x + 9, cy + 2); g.closePath();
    g.fillStyle = capW; g.fill(); outline(g, p, 1.5); g.stroke(); g.shadowBlur = 0;
    // the screw cap: a flat top band, then fine vertical ridges
    rrect(g, x - cw / 2, cy, cw, ch, 4); g.fillStyle = capW; g.fill(); outline(g, p, 1.6); g.stroke(); g.shadowBlur = 0;
    g.save(); rrect(g, x - cw / 2, cy, cw, ch, 4); g.clip();
    g.strokeStyle = ridge; g.lineWidth = 1;
    for (let rx = x - cw / 2 + 4; rx < x + cw / 2 - 2; rx += 3.6) { g.beginPath(); g.moveTo(rx, cy + 8); g.lineTo(rx, cy + ch); g.stroke(); }
    g.beginPath(); g.moveTo(x - cw / 2, cy + 7); g.lineTo(x + cw / 2, cy + 7); g.stroke();
    g.restore();
    // the paper label: formula and concentration (shrunk to fit if the formula is long)
    const lw = bw - 10, lh = 44, ly = top + 12;
    rrect(g, x - lw / 2, ly, lw, lh, 3); g.fillStyle = '#fbfbf7'; g.fill(); g.strokeStyle = 'rgba(29,36,51,0.35)'; g.lineWidth = 1; g.stroke();
    formula(g, f, x, ly + 20, Math.min(16, 16 * (lw - 8) / formula(g, f, 0, 0, 16, null)), C.ink);
    text(g, '0.1 M', x, ly + 36, '#56607a', 11, 600, 'center', 'alphabetic');
  }
  // a formula with its Unicode subscripts drawn as smaller, lowered digits (the font's own ₂ sits too low on a label);
  // centred on x, baseline y. col null: only measure. Returns the width.
  function formula(g, f, x, y, size, col) {
    const SUBS = '₀₁₂₃₄₅₆₇₈₉', parts = [];
    [...f].forEach(c => { const d = SUBS.indexOf(c), sub = d >= 0, ch = sub ? String(d) : c, last = parts[parts.length - 1];
      if (last && last.sub === sub) last.s += ch; else parts.push({ s: ch, sub }); });
    g.save();
    const fnt = sub => { g.font = '700 ' + (sub ? size * 0.68 : size) + 'px ' + FONT; };
    const w = parts.reduce((a, q) => { fnt(q.sub); return a + g.measureText(q.s).width; }, 0);
    if (col) {
      let cx = x - w / 2; g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      parts.forEach(q => { fnt(q.sub); g.fillText(q.s, cx, q.sub ? y + size * 0.22 : y); cx += g.measureText(q.s).width; });
    }
    g.restore();
    return w;
  }
  function bottles(g, W, H) {
    const p = pal(); bg(g, W, H, p);
    const slot = 120, rows = [190, 440];
    BOTTLES.forEach((row, r) => {
      const base = rows[r], x0 = W / 2 - (row.length * slot) / 2 + slot / 2;
      // the shelf
      const sx = x0 - slot / 2 + 8, sw = row.length * slot - 16;
      rrect(g, sx, base, sw, 9, 4); g.fillStyle = p.dark ? '#22305a' : '#dfe5ee'; g.fill(); outline(g, p, 1.4); g.stroke(); g.shadowBlur = 0;
      row.forEach(([n1, n2, f], i) => {
        const x = x0 + i * slot;
        bottle(g, p, x, base, f);
        text(g, n1, x, base + 30, p.ink, 15, 600, 'center', 'middle');
        text(g, n2, x, base + 48, p.ink, 15, 600, 'center', 'middle');
      });
    });
  }

  // ---------- Will a solid form? the cations trade partners ----------
  // spec: { A: [name, cat, nCat, an, nAn], B: [...], P1: [name, solidColour or null] (A's cation with B's anion, left),
  //         P2: [name, solidColour or null] (B's cation with A's anion, right) }
  const SWAP = {
    agcl: { A: ['AgNO₃(aq)', 'Ag', 1, 'NO3', 1], B: ['NaCl(aq)', 'Na', 1, 'Cl', 1], P1: ['AgCl', WHITE], P2: ['NaNO₃', null] },
    caco3: { A: ['CaCl₂(aq)', 'Ca', 1, 'Cl', 2], B: ['Na₂CO₃(aq)', 'Na', 2, 'CO3', 1], P1: ['CaCO₃', WHITE], P2: ['2 NaCl', null] },
    none: { A: ['Cu(NO₃)₂(aq)', 'Cu', 1, 'NO3', 2], B: ['Na₂SO₄(aq)', 'Na', 2, 'SO4', 1], P1: ['CuSO₄', null], P2: ['2 NaNO₃', null] }
  };
  const SW = { LX: 196, RX: 564, Y: 128, s: 17 };
  const rowSlots = (n, dy) => n === 1 ? [[0, dy]] : [[-46, dy], [46, dy]];
  function swap(g, W, H, key, f, t) {
    const p = pal(), P = A.pal(); bg(g, W, H, p);
    const S = SWAP[key], [nA, cA, ncA, aA, naA] = S.A, [nB, cB, ncB, aB, naB] = S.B;
    const k1 = ease(clamp(f, 0, 1)), k2 = ease(clamp(f - 1, 0, 1));
    // the two solutions: soft pools of water
    [SW.LX, SW.RX].forEach(x => {
      const gr = g.createRadialGradient(x, SW.Y, 20, x, SW.Y, 150); gr.addColorStop(0, hexA(WATER(p), p.dark ? 0.3 : 0.32)); gr.addColorStop(1, hexA(WATER(p), 0));
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, SW.Y, 160, 100, 0, 0, Math.PI * 2); g.fill();
    });
    const wob = (i, a) => [Math.sin(t * 0.9 + i * 2.1) * 5 * a, Math.cos(t * 0.8 + i * 1.3) * 4 * a];
    const ions = [];
    // the cations stay where they are; the anions cross over (A's along the bottom, B's along the top), so each
    // pool ends up as one product, in the order the equation writes them: P1 on the left, P2 on the right
    rowSlots(ncA, -30).forEach(([dx, dy]) => ions.push({ k: cA, x: SW.LX + dx, y: SW.Y + dy, solid: S.P1[1], side: 0 }));
    rowSlots(ncB, -30).forEach(([dx, dy]) => ions.push({ k: cB, x: SW.RX + dx, y: SW.Y + dy, solid: S.P2[1], side: 1 }));
    rowSlots(naA, 34).forEach(([dx, dy]) => {
      const to = rowSlots(naA, 34)[0];
      ions.push({ k: aA, x: lerp(SW.LX + dx, SW.RX + dx, k1), y: SW.Y + dy + Math.sin(Math.PI * k1) * 62, solid: S.P2[1], side: 1 });
    });
    rowSlots(naB, 34).forEach(([dx, dy]) => {
      ions.push({ k: aB, x: lerp(SW.RX + dx, SW.LX + dx, k1), y: SW.Y + dy - Math.sin(Math.PI * k1) * 118, solid: S.P1[1], side: 0 });
    });
    // a pair with low solubility packs together and sinks: a solid
    const packed = side => ions.filter(q => q.side === side);
    [0, 1].forEach(side => {
      const set = packed(side); if (!set.length || !set[0].solid) return;
      const cx = side ? SW.RX : SW.LX, tot = set.reduce((s, q) => s + 2 * ionR(q.k, SW.s) * 0.92, 0);
      let x = cx - tot / 2;
      set.sort((a, b) => (A.SPECIES[a.k].role === 'cation' ? 0 : 1) - (A.SPECIES[b.k].role === 'cation' ? 0 : 1));
      set.forEach(q => { const r = ionR(q.k, SW.s) * 0.92; q.px = x + r; q.py = SW.Y + 46; x += 2 * r; });
    });
    ions.forEach((q, i) => {
      const w = wob(i, 1 - (q.solid ? k2 : 0));
      let x = q.x + w[0], y = q.y + w[1];
      if (q.solid && k2 > 0) { x = lerp(x, q.px, k2); y = lerp(y, q.py, k2); }
      if (q.solid && k2 > 0.02) solidIon(g, p, q.k, x, y, SW.s, mix(roleCol(q.k), q.solid, k2));
      else A.particle(g, q.k, x, y, SW.s, 0, 1, P);
    });
    // names under each pool: the reactants, then the products, then the products with their states
    const lab = (s, x, a, sub, subCol) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; text(g, s, x, H - 44, p.ink, 19, 700); if (sub) text(g, sub, x, H - 18, subCol || p.dim, 15, 700); g.restore(); };
    const n1 = 1 - seg(f, 0, 0.4), n2 = seg(f, 0.6, 1);
    lab(nA, SW.LX, n1); lab(nB, SW.RX, n1);
    const st = (P_) => P_[1] ? '(s)' : '(aq)', why = P_ => P_[1] ? 'low solubility' : 'soluble';
    lab(S.P1[0] + (k2 > 0.5 ? st(S.P1) : ''), SW.LX, n2, k2 > 0.02 ? why(S.P1) : '', S.P1[1] ? p.ink : p.dim);
    lab(S.P2[0] + (k2 > 0.5 ? st(S.P2) : ''), SW.RX, n2, k2 > 0.02 ? why(S.P2) : '', S.P2[1] ? p.ink : p.dim);
    g.save(); g.globalAlpha = n1; text(g, '+', W / 2, SW.Y + 8, p.ink, 30, 700); g.restore();
  }

  // ---------- Three ways to write it: an equation drawn as particles ----------
  // terms: units of ions (a formula unit each). aq: dissolved; solid: the solid's colour. spect: the spectator ions.
  // netNames: what each term is called once the spectators are gone (net ionic)
  const NIE = {
    pbi2: { terms: [
      { units: [['NO3', 'Pb', 'NO3']], name: 'Pb(NO₃)₂(aq)', net: 'Pb²⁺(aq)' },
      { units: [['K', 'I'], ['K', 'I']], name: '2 KI(aq)', net: '2 I⁻(aq)' },
      { units: [['I', 'Pb', 'I']], solid: PBI2, name: 'PbI₂(s)', net: 'PbI₂(s)' },
      { units: [['K', 'NO3'], ['K', 'NO3']], name: '2 KNO₃(aq)', net: '' }], split: 2, spect: ['K', 'NO3'] },
    caco3: { terms: [
      { units: [['Cl', 'Ca', 'Cl']], name: 'CaCl₂(aq)', net: 'Ca²⁺(aq)' },
      { units: [['Na', 'CO3', 'Na']], name: 'Na₂CO₃(aq)', net: 'CO₃²⁻(aq)' },
      { units: [['Ca', 'CO3']], solid: WHITE, name: 'CaCO₃(s)', net: 'CaCO₃(s)' },
      { units: [['Na', 'Cl'], ['Na', 'Cl']], name: '2 NaCl(aq)', net: '' }], split: 2, spect: ['Na', 'Cl'] }
  };
  const NS = 15, NGAP = 44;
  // where every ion sits in one way of writing it: 'mol' (formula units), 'ion' (the aqueous ions apart), 'net'
  function nieLayout(spec, mode, W, Y) {
    const pos = [], boxes = [];
    spec.terms.forEach((T, ti) => {
      const list = [];
      T.units.forEach((u, ui) => u.forEach((k, ii) => list.push({ k, ti, ui, ii, spect: !T.solid && spec.spect.indexOf(k) >= 0 })));
      const keep = mode === 'net' ? list.filter(q => !q.spect) : list;
      const rMax = Math.max(...list.map(q => ionR(q.k, NS)));
      let w = 0;
      if (T.solid || mode === 'mol') {   // formula units: the ions touching in a row; two units one above the other
        const rowW = u => u.reduce((s, k) => s + 2 * ionR(k, NS) * 0.9, 0);
        w = Math.max(...T.units.map(rowW));
        const nU = T.units.length, uh = 2 * rMax + 12;
        T.units.forEach((u, ui) => {
          let x = -rowW(u) / 2; const y = (ui - (nU - 1) / 2) * uh;
          u.forEach((k, ii) => { const r = ionR(k, NS) * 0.9; list.find(q => q.ui === ui && q.ii === ii).at = [x + r, y]; x += 2 * r; });
        });
      } else {   // the aqueous ions apart: cations on the left, anions on the right
        const c = 2 * rMax + 18, cats = keep.filter(q => A.SPECIES[q.k].role === 'cation'), ans = keep.filter(q => A.SPECIES[q.k].role !== 'cation');
        const cols = [cats, ans].filter(s => s.length);
        w = cols.length ? cols.length * c - 18 : 0;
        cols.forEach((s, ci) => s.forEach((q, i) => { q.at = [(ci - (cols.length - 1) / 2) * c, (i - (s.length - 1) / 2) * c]; }));
      }
      list.forEach(q => { if (mode === 'net' && q.spect) q.gone = true; });
      boxes.push({ w: keep.length ? w : 0, list });
    });
    // the terms in a row with + and → between them; a term with nothing left takes no room
    const ops = []; let x = 0;
    boxes.forEach((b, i) => {
      if (i > 0) { const empty = !b.w || !boxes[i - 1].w; const op = i === spec.split ? '→' : '+';
        const show = !(op === '+' && empty) && !(op === '+' && i > spec.split && !b.w);
        ops.push({ op, x: x + (show ? NGAP / 2 : 0), a: show ? 1 : 0 }); if (show) x += NGAP; }
      b.x = x + b.w / 2; x += b.w;
    });
    const off = W / 2 - x / 2;
    boxes.forEach(b => { b.x += off; b.list.forEach(q => { pos.push({ k: q.k, spect: q.spect, gone: !!q.gone, ti: q.ti, x: b.x + (q.at ? q.at[0] : 0), y: Y + (q.at ? q.at[1] : 0) }); }); });
    ops.forEach(o => { o.x += off; });
    return { pos, ops, boxes };
  }
  function nie(g, W, H, key, f, t) {
    const p = pal(), P = A.pal(); bg(g, W, H, p);
    const spec = NIE[key], Y = 104;
    const L = { mol: nieLayout(spec, 'mol', W, Y), ion: nieLayout(spec, 'ion', W, Y), net: nieLayout(spec, 'net', W, Y) };
    const kI = ease(clamp(f, 0, 1)), kS = seg(f, 1, 1.6), kN = ease(clamp(f - 2, 0, 1));
    // the water round each aqueous term, once its ions are apart
    spec.terms.forEach((T, ti) => {
      if (T.solid) return;
      const bI = L.ion.boxes[ti], bN = L.net.boxes[ti], a = kI * (bN.w ? 1 : 1 - kN);
      if (a <= 0.01) return;
      const x = lerp(bI.x, bN.w ? bN.x : bI.x, kN), w = lerp(bI.w, bN.w || bI.w, kN) / 2 + 34;
      const gr = g.createRadialGradient(x, Y, 10, x, Y, w + 20); gr.addColorStop(0, hexA(WATER(p), 0.3 * a)); gr.addColorStop(1, hexA(WATER(p), 0));
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, Y, w + 20, 74, 0, 0, Math.PI * 2); g.fill();
    });
    // + and →
    L.mol.ops.forEach((o, i) => {
      const oI = L.ion.ops[i], oN = L.net.ops[i], x = lerp(lerp(o.x, oI.x, kI), oN.x, kN), a = lerp(1, oN.a, kN);
      if (a <= 0.01) return;
      g.save(); g.globalAlpha = a;
      if (o.op === '→') D.arrow(g, p, x - 18, Y, x + 18); else text(g, '+', x, Y + 9, p.ink, 26, 700);
      g.restore();
    });
    // the ions
    L.mol.pos.forEach((q, i) => {
      const qi = L.ion.pos[i], qn = L.net.pos[i], T = spec.terms[q.ti];
      let x = lerp(q.x, qi.x, kI), y = lerp(q.y, qi.y, kI);
      if (!qn.gone) { x = lerp(x, qn.x, kN); y = lerp(y, qn.y, kN); }
      const a = qn.gone ? 1 - kN : 1;
      if (a <= 0.01) return;
      if (T.solid) solidIon(g, p, q.k, x, y, NS, T.solid, a);
      else A.particle(g, q.k, x + Math.sin(t * 0.8 + i * 1.7) * 2.5 * kI, y + Math.cos(t * 0.7 + i) * 2.5 * kI, NS, 0, a, P, q.spect && kS > 0.5 ? 'dull' : null);
      if (q.spect && kS > 0) {   // struck through: the same diagonal line as a unit that cancels
        const r = ionR(q.k, NS) + 4;
        g.save(); g.globalAlpha = kS * a; g.strokeStyle = p.accent; g.lineWidth = 3; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x - r * 0.8, y + r * 0.8); g.lineTo(x - r * 0.8 + 1.6 * r * ease(kS), y + r * 0.8 - 1.6 * r * ease(kS)); g.stroke(); g.restore();
      }
    });
    // names under the terms: the formulas (molecular), the solid's, then the net ionic names
    spec.terms.forEach((T, ti) => {
      const bM = L.mol.boxes[ti], bN = L.net.boxes[ti];
      const aM = T.solid ? 1 - kN : 1 - kI, aN = kN * (T.net ? 1 : 0);
      if (aM > 0.01) { g.save(); g.globalAlpha = aM; text(g, T.name, T.solid ? lerp(bM.x, L.ion.boxes[ti].x, kI) : bM.x, H - 22, p.ink, 18, 700); g.restore(); }
      if (aN > 0.01) { g.save(); g.globalAlpha = aN; text(g, T.net, bN.x, H - 22, p.ink, 18, 700); g.restore(); }
    });
  }

  // ---------- One ion at a time: selective precipitation in test tubes ----------
  // order 'cl': Cl⁻ first (AgCl), filter, then SO₄²⁻ (BaSO₄) · order 'so4': SO₄²⁻ first: both solids at once
  // states: 0 the mixture · 1 drops: a white solid · 2 poured through the filter · 3 ('cl' only) SO₄²⁻ into the filtrate
  const Q = { ax: 150, ay: 180, tw: 46, th: 190, fx: 470, fy: 118, bx: 470, by: 220, bh: 150, pourX: 420, pourY: 84 };
  function qual(g, W, H, order, f, t) {
    const p = pal(); bg(g, W, H, p); const SW = p.dark ? WHITE : '#c4ccd6';   // a white solid, a little grey so it shows on a light stage
    const liq = LIQ(p), first = order === 'cl' ? 'NaCl(aq)' : 'Na₂SO₄(aq)';
    const f1 = clamp(f, 0, 1), f2 = clamp(f - 1, 0, 1), f3 = clamp(f - 2, 0, 1);
    rack(g, p, 60, 580, Q.by + Q.bh - 28);
    // tube A: moves over the funnel, tips and pours, then goes back to the rack, empty
    const go = ease(seg(f2, 0, 0.28)), back = ease(seg(f2, 0.84, 1)), tilt = ease(seg(f2, 0.2, 0.46)) * (1 - back);
    const ax = lerp(lerp(Q.ax, Q.pourX, go), Q.ax, back), ay = lerp(lerp(Q.ay, Q.pourY, go), Q.ay, back), ang = tilt * 1.85;
    const levelA = 0.55 * (1 - ease(seg(f2, 0.4, 0.84)));
    const sus = 0.75 * ease(seg(f1, 0.15, 1));
    const ADROPS = [0.12, 0.3, 0.48, 0.66];
    tube(g, p, ax, ay, Q.tw, Q.th, ang, levelA, liq, { inside(d, sy) {
      if (sus > 0.01) { g.save(); g.rotate(-ang); g.fillStyle = hexA(SW, sus * (p.dark ? 0.75 : 0.85)); g.fillRect(-Q.th * 2, sy - 2, Q.th * 4, Q.th * 3); g.restore(); }
      ADROPS.forEach((dd, i) => { if (f1 > dd && f1 < 1) plume(g, 0, d, clamp((f1 - dd) / (1.02 - dd), 0, 1), i + 3, t, Q.th - d - 30, SW, 0.55); });
    } });
    // the first dropper, over tube A until the drops are in
    const dA = 1 - ease(seg(f2, 0, 0.2));
    if (dA > 0.01) {
      g.save(); g.globalAlpha = dA;
      const surf = Q.ay + Q.th * (1 - 0.55), sq = drops(g, p, Q.ax, Q.ay - 30, surf, f1, ADROPS);
      dropper(g, p, Q.ax, Q.ay - 30, { squeeze: sq, label: first, len: 96 }); g.restore();
    }
    // tube B, with the funnel in it until the filtering is done
    const levelB = 0.5 * ease(seg(f2, 0.5, 1)), off = ease(seg(f3, 0, 0.35));
    const susB = order === 'cl' ? 0.75 * ease(seg(f3, 0.5, 1)) : 0, BDROPS = [0.5, 0.64, 0.78];
    tube(g, p, Q.bx, Q.by, Q.tw, Q.bh, 0, levelB, liq, { inside(d) {
      if (susB > 0.01) { g.fillStyle = hexA(SW, susB * (p.dark ? 0.75 : 0.85)); g.fillRect(-Q.tw, d - 2, Q.tw * 2, Q.bh); }
      BDROPS.forEach((dd, i) => { if (f3 > dd && f3 < 1) plume(g, 0, d, clamp((f3 - dd) / (1.02 - dd), 0, 1), i + 7, t, Q.bh - d - 20, SW, 0.5); });
    } });
    if (off < 0.999) {
      g.save(); g.globalAlpha = 1 - off;
      const F = funnel(g, p, Q.fx + off * 200, Q.fy - off * 40, 104, { solid: ease(seg(f2, 0.42, 0.9)), wet: seg(f2, 0.4, 0.6) * (1 - seg(f2, 0.9, 1)) * 0.8 + 0.2 * seg(f2, 0.4, 0.6) });
      // drips from the stem while the liquid runs through
      if (f2 > 0.45 && f2 < 0.98) for (let i = 0; i < 3; i++) { const u = ((t * 1.6 + i / 3) % 1); drop(g, p, F.tipX, F.tipY + 4 + u * 40, 2.6); }
      g.restore();
    }
    // the stream from the tipped tube into the funnel
    if (tilt > 0.85 && levelA > 0.02) {
      const mx = ax + Math.cos(ang) * 0 - Math.sin(ang) * 0, my = ay;
      g.save(); g.strokeStyle = hexA(order === 'cl' ? '#e9edf2' : '#e9edf2', 0.9); g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(mx + 6, my + 2); g.quadraticCurveTo(Q.fx - 6, my + 10, Q.fx - 4, Q.fy + 16); g.stroke(); g.restore();
    }
    // the second dropper ('cl' only): SO₄²⁻ into the filtrate
    if (order === 'cl') {
      const dB = ease(seg(f3, 0.2, 0.45));
      if (dB > 0.01) {
        g.save(); g.globalAlpha = dB;
        const surf = Q.by + Q.bh * (1 - 0.5), sq = drops(g, p, Q.bx, Q.by - 30, surf, f3, BDROPS);
        dropper(g, p, Q.bx, Q.by - 30, { squeeze: sq, label: 'Na₂SO₄(aq)', len: 96 }); g.restore();
      }
    }
    // names: the mixture, what is on the paper, what went through
    g.save(); g.globalAlpha = 1 - seg(f2, 0.5, 0.8); text(g, 'Ag⁺(aq), Ba²⁺(aq)', Q.ax, Q.ay + Q.th + 70, p.ink, 17, 700); g.restore();
    const onPaper = order === 'cl' ? 'AgCl(s)' : 'Ag₂SO₄(s) + BaSO₄(s)';
    tag(g, p, onPaper, Q.fx + 78, Q.fy + 10, Q.fx + 14, Q.fy + 44, seg(f2, 0.8, 1) * (1 - off));
    if (order === 'cl') {
      tag(g, p, 'Ba²⁺(aq)', Q.bx + 50, Q.by + Q.bh - 20, Q.bx + 12, Q.by + Q.bh - 40, seg(f2, 0.85, 1) * (1 - seg(f3, 0.4, 0.6)));
      tag(g, p, 'BaSO₄(s)', Q.bx + 50, Q.by + Q.bh - 20, Q.bx + 12, Q.by + Q.bh - 40, seg(f3, 0.8, 1));
    } else tag(g, p, 'Na⁺(aq), NO₃⁻(aq)', Q.bx + 50, Q.by + Q.bh - 20, Q.bx + 12, Q.by + Q.bh - 40, seg(f2, 0.85, 1));
  }

  // ---------- Weighing the solid: seawater, AgNO₃, the dry AgCl weighed ----------
  // states: 0 25.00 mL of seawater and AgNO₃(aq) · 1 drops: white AgCl · 2 filtered, dried and weighed: 1.96 g
  const G_DROPS = [0.1, 0.25, 0.4, 0.55, 0.7];
  function grav(g, W, H, f, t, mass) {
    const p = pal(); bg(g, W, H, p); const SW = p.dark ? WHITE : '#c4ccd6';   // a white solid, a little grey so it shows on a light stage
    const bx = 110, by = 168, bw = 220, bh = 170, bot = by + bh - 7, surf = by + 58, dx = bx + bw * 0.6, tip = by - 24;
    const f1 = clamp(f, 0, 1), f2 = ease(clamp(f - 1, 0, 1));
    const sus = 0.7 * ease(seg(f1, 0.15, 1)) * (1 - f2);
    const sea = { col: p.dark ? '#3f7fa0' : '#8cc7d6', a: p.dark ? 0.32 : 0.3 };
    beaker(g, p, bx, by, bw, bh, surf, sea, { inside() {
      if (sus > 0.005) { g.fillStyle = hexA(SW, sus * (p.dark ? 0.7 : 0.85)); g.fillRect(bx, surf - 12, bw, bh); }
      G_DROPS.forEach((d, i) => { if (f1 > d && f1 < 1) plume(g, dx + (i % 3 - 1) * 10, surf, clamp((f1 - d) / (1.03 - d), 0, 1), i + 11, t, bot - surf - 20, SW, 0.85); });
    } });
    const dA = 1 - ease(seg(f2, 0, 0.3));
    if (dA > 0.01) { g.save(); g.globalAlpha = dA; const sq = drops(g, p, dx, tip, surf, f1, G_DROPS); dropper(g, p, dx, tip, { squeeze: sq, label: 'AgNO₃(aq)', len: 92 }); g.restore(); }
    text(g, '25.00 mL of seawater', bx + bw / 2, by + bh + 32, p.ink, 18, 700);
    // the balance: the dry AgCl on a watch glass, the reading counting up to its mass
    const cx = 590, by2 = 348, panY = balance(g, p, cx, by2, 230, f2 > 0.01 ? (mass * ease(seg(f2, 0.35, 0.9))).toFixed(2) + ' g' : '0.00 g');
    const gl = ease(seg(f2, 0.05, 0.4));
    if (gl > 0.01) {
      g.save(); g.globalAlpha = gl;
      const wy = panY - 2 - (1 - gl) * 50;
      g.beginPath(); g.ellipse(cx, wy - 4, 64, 9, 0, 0, Math.PI); g.fillStyle = p.dark ? 'rgba(170,200,240,0.18)' : 'rgba(170,198,228,0.35)'; g.fill(); outline(g, p, 1.6); g.stroke(); g.shadowBlur = 0;
      D.heap(g, p, cx, wy - 6, 70, 18, 'powder', 3);
      g.restore();
      tag(g, p, 'AgCl(s)', cx + 70, wy - 50, cx + 18, wy - 16, seg(f2, 0.5, 0.9));
    }
  }

  global.StDraw4 = { precip, tank, tankState, plate, plateHit, plateResult, bottles, bottle, formula, BOTTLES, PLATE, PL_CATS, PL_ANS, swap, SWAP, nie, NIE, qual, grav, dropper, tube, funnel, PBI2, WHITE };
})(window);
