/* ThermoDraw, lab scenes: Parts 6.4 (Q = mcΔT) and 6.5 (calorimetry) of the Thermochemistry Guide.
   Loads after thermo-draw.js and adds to window.ThermoDraw. Numbers from docs/reference/thermo-data.md (c = 4.18).
   run(k, n): the seconds the process started at step n has been running (0 before it, and it holds once the
   steps move past it). */
(function (global) {
  'use strict';
  const A = global.AbDraw, SD = global.StDraw, TD = global.ThermoDraw;
  const { rrect, hexA, shade, mix, ease, clamp, rnd, circ } = A;
  const { text, heatWave, varrow, probe, reader, boundary, fade, hotPlate, framed, seg, lerp, fix, INK_ON } = TD;
  const run = (k, n) => k.s === n ? k.u : k.s > n ? 99 : 0;
  const outline = (g, p, w) => SD.outline(g, p, w);
  const WATER = p => ({ col: p.dark ? '#5a8fd0' : '#bfe0f5', a: 0.7 });

  // ========== 6.4 Same heat, different ΔT: 100.0 g each of water, aluminium and copper take in 2.00 kJ ==========
  const SAMPLES = [['water', 4.18, null], ['aluminium', 0.897, '#c9ced6'], ['copper', 0.385, '#c8743f']];
  function block(g, p, cx, by, w, h, col) {
    g.save(); const gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); gr.addColorStop(0, shade(col, -0.25)); gr.addColorStop(0.4, shade(col, 0.3)); gr.addColorStop(1, shade(col, -0.3));
    g.fillStyle = gr; rrect(g, cx - w / 2, by - h, w, h, 5); g.fill(); g.fillStyle = shade(col, 0.45); g.beginPath(); g.moveTo(cx - w / 2, by - h); g.lineTo(cx - w / 2 + 12, by - h - 10);
    g.lineTo(cx + w / 2 + 12, by - h - 10); g.lineTo(cx + w / 2, by - h); g.closePath(); g.fill(); g.fillStyle = shade(col, -0.35); g.beginPath(); g.moveTo(cx + w / 2, by - h); g.lineTo(cx + w / 2 + 12, by - h - 10);
    g.lineTo(cx + w / 2 + 12, by - 10); g.lineTo(cx + w / 2, by); g.closePath(); g.fill(); outline(g, p, 1.6); g.beginPath(); g.moveTo(cx - w / 2, by); g.lineTo(cx - w / 2, by - h); g.lineTo(cx - w / 2 + 12, by - h - 10);
    g.lineTo(cx + w / 2 + 12, by - h - 10); g.lineTo(cx + w / 2 + 12, by - 10); g.lineTo(cx + w / 2, by); g.closePath(); g.stroke(); g.restore();
  }
  // each sample's ΔT sits above its thermometer's reading and grows as the heat goes in (teacher, 2026-12-16)
  const sameHeat = framed(760, 370, (g, W, H, k, p) => {
    const t = k.t, u = run(k, 1), q = ease(seg(u, 0.4, 6.4)), by = 264;
    text(g, 'heat added to each: ' + fix(2.00 * q, 2) + ' kJ', W / 2, 24, p.heat, 15, 700);
    SAMPLES.forEach((s, i) => {
      const cx = 140 + i * 240, dT = 2000 / (100.0 * s[1]), T = 20 + dT * q;
      hotPlate(g, p, cx, by + 2, 150, u > 0.3 ? 1 : 0);
      if (s[2]) { block(g, p, cx - 6, by, 84, 56, s[2]); }
      else SD.beaker(g, p, cx - 44, by - 104, 88, 104, by - 60, WATER(p), { ticks: false });
      [-28, 0, 28].forEach((dx, j) => heatWave(g, p, cx + dx, by + 6, cx + dx, by - 24, t, u > 0.3 ? 1 : 0, { n: 1, off: j * 0.33, len: 14, speed: 0.8 }));
      probe(g, p, cx + (s[2] ? 4 : 18), by - 150, by - (s[2] ? 40 : 18), T, { x: cx - 44, y: 112 }, 1);
      text(g, 'ΔT = ' + fix(dT * q, dT < 10 ? 2 : 1) + ' °C', cx - 44, 54, p.ink, 15, 700);
      text(g, s[0], cx, by + 56, p.ink, 15, 700);
      text(g, '100.0 g · c = ' + s[1] + ' J/(g·°C)', cx, by + 76, p.dim, 12, 700);
    });
  });

  // ========== 6.4 Worked example: a kettle (1.50 L from 18.0 °C) ==========
  const kettleEx = framed(520, 340, (g, W, H, k, p) => TD.kettleDraw(g, W, H, k, p, { T0: 18.0, label: '1.50 L of water' }));

  // ========== 6.4 Worked example: a hot copper block into water ==========
  // 50.0 g of copper at 100.00 °C, 100.0 g of water at 20.00 °C; both end at 23.52 °C. Heat: block → water.
  const copperBlock = framed(620, 340, (g, W, H, k, p) => {
    const t = k.t, u = run(k, 1), drop = ease(seg(u, 0.2, 1.4)), mixk = ease(seg(u, 1.4, 7));
    const Tb = lerp(100.0, 23.52, mixk), Tw = lerp(20.0, 23.52, mixk);
    const bx = 280, bw = 190, by = 110, bh = 190, surf = by + 60, bot = by + bh;
    SD.beaker(g, p, bx - bw / 2, by, bw, bh, surf, WATER(p), { ticks: false });
    const blkY = lerp(by - 30, bot - 16, drop);   // the block's base
    // tongs holding the block until it drops
    if (drop < 1) fade(g, 1 - drop, () => { g.save(); g.strokeStyle = p.metal; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(bx - 30, blkY - 46); g.lineTo(bx - 60, by - 90); g.moveTo(bx + 30, blkY - 46); g.lineTo(bx + 60, by - 90); g.stroke(); g.restore(); });
    g.save(); if (drop > 0.5) { g.beginPath(); g.rect(bx - bw / 2, 0, bw, H); g.clip(); }
    block(g, p, bx - 6, blkY, 56, 40, '#c8743f'); g.restore();
    if (drop >= 1 && mixk < 1) [[-1, -0.6], [1, -0.6], [-1, 0.2], [1, 0.2]].forEach(([dx, dy], j) => heatWave(g, p, bx + dx * 30, blkY - 20 + dy * 20, bx + dx * 76, blkY - 20 + dy * 50, t, 1 - seg(mixk, 0.85, 1), { n: 1, off: j * 0.25, len: 16 }));
    // the water's probe, and the block's temperature beside it
    probe(g, p, bx + 64, by - 50, bot - 30, Tw, { x: 520, y: 120 }, 2);
    text(g, 'water', 520, 160, p.dim, 12, 700);
    reader(g, p, 90, 120, Tb, 2); text(g, 'copper block', 90, 160, p.dim, 12, 700);
    text(g, '100.0 g of water', bx, bot + 30, p.ink, 13, 700);
    text(g, '50.0 g of copper', 90, 186, p.ink, 13, 700);
    fade(g, drop >= 1 ? 1 - seg(mixk, 0.9, 1) : 0, () => text(g, 'heat: block → water', bx + bw / 2 + 12, surf + 50, p.heat, 13, 700, 'left'));
  });

  // ========== 6.4 Find the missing variable ==========
  // A beaker of water on a balance, an immersion heater with an energy meter, a probe. spec: { m, Q, T1, T2, unknown }
  // unknown: 'Q', 'm' or 'dT' (the end temperature shows "?"). Step 1 runs the heater.
  function findVar(spec) {
    return framed(620, 340, (g, W, H, k, p) => {
      const t = k.t, u = run(k, 1), q = ease(seg(u, 0.4, 6)), bx = 250, bw = 170, by = 96, bh = 150, bot = by + bh, surf = by + 44;
      const pan = SD.balance(g, p, bx, 318, 230, spec.unknown === 'm' ? '? g' : fix(spec.m, 1) + ' g');
      const y0 = pan - bh;
      SD.beaker(g, p, bx - bw / 2, y0, bw, bh, y0 + 44, WATER(p), { ticks: false, shadow: false });
      // the heater: a coil in the water, wires up to a meter
      g.save(); g.strokeStyle = mix(p.coil, '#ff5a1f', u > 0.3 && q < 1 ? 1 : 0); g.lineWidth = 3; g.beginPath();
      for (let i = 0; i <= 60; i++) { const yy = y0 + 60 + i * 1.2, xx = bx - 30 + Math.sin(i * 0.9) * 12; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke();
      g.strokeStyle = p.metal; g.lineWidth = 3; g.beginPath(); g.moveTo(bx - 30, y0 + 60); g.lineTo(bx - 30, y0 - 20); g.bezierCurveTo(bx - 30, y0 - 60, 90, y0 - 50, 90, y0 - 10); g.stroke(); g.restore();
      g.save(); g.fillStyle = p.dark ? '#26324d' : '#3a4150'; rrect(g, 40, y0 - 10, 100, 58, 8); g.fill();
      g.fillStyle = p.dark ? '#a9d6e6' : '#d6eef6'; rrect(g, 50, y0 - 2, 80, 26, 4); g.fill(); g.restore();
      const Qs = spec.unknown === 'Q' ? (q > 0 ? '?' : '0.0') : fix(spec.Q * q, 1);
      text(g, Qs + ' kJ', 90, y0 + 16, '#12293a', 14, 700);
      text(g, 'energy in', 90, y0 + 40, '#ffffff', 10.5, 700);
      if (u > 0.3 && q < 1) [0, 1, 2].forEach(j => heatWave(g, p, bx - 30, y0 + 96, bx + 20 + j * 10, y0 + 70 + j * 26, t, 1, { n: 1, off: j * 0.33, len: 16 }));
      const T = lerp(spec.T1, spec.T2, q), Tshow = spec.unknown === 'dT' && q > 0.02 ? '?' : T;
      probe(g, p, bx + 44, y0 - 46, y0 + bh - 26, Tshow, { x: 520, y: 110 }, 1);
      text(g, 'start: ' + fix(spec.T1, 1) + ' °C', 520, 150, p.dim, 12, 700);
      if (q >= 1) text(g, 'end: ' + (spec.unknown === 'dT' ? '?' : fix(spec.T2, 1) + ' °C'), 520, 168, p.dim, 12, 700);
      text(g, 'water', bx, pan + 64, p.dim, 12, 700);
    });
  }

  // ========== 6.5 The coffee cup calorimeter ==========
  // spec: { eq, T0, T1, kind: 'agcl' | 'mg' | 'mgo', zoom (equation under the zoom ring), heat (label) }
  // step 1: the second solution (or the solid) goes in and the trace climbs; step 2: ΔT is marked on the trace
  function cup(spec) {
    const T0 = spec.T0, T1 = spec.T1, TT = u => u < 1.8 ? T0 : T0 + (T1 - T0) * (1 - Math.exp(-(u - 1.8) / 1.1));
    return framed(560, 360, (g, W, H, k, p) => {
      const t = k.t, u = run(k, 1), T = u >= 99 ? T1 : TT(u), add = seg(u, 0.3, 1.9);
      text(g, spec.eq, W / 2, 26, p.ink, 16, 700);
      const cx = 128, top = 138, bot = 310, tw = 150, bw = 108;
      g.save(); g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.1)'; g.beginPath(); g.ellipse(cx + 5, bot + 2, bw * 0.6, 5, 0, 0, 7); g.fill(); g.restore();
      const cupP = () => { g.beginPath(); g.moveTo(cx - tw / 2, top); g.lineTo(cx + tw / 2, top); g.lineTo(cx + bw / 2, bot); g.lineTo(cx - bw / 2, bot); g.closePath(); };
      g.save(); cupP(); const fg = g.createLinearGradient(cx - tw / 2, 0, cx + tw / 2, 0);
      fg.addColorStop(0, shade(p.foam, -0.08)); fg.addColorStop(0.45, p.foam); fg.addColorStop(1, shade(p.foam, -0.12)); g.fillStyle = fg; g.fill();
      g.strokeStyle = INK_ON; g.lineWidth = 2; g.stroke(); g.restore();
      g.save(); g.strokeStyle = hexA(INK_ON, 0.35); g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx - tw / 2 + 4, top + 12); g.lineTo(cx + tw / 2 - 4, top + 12); g.stroke(); g.restore();
      const lift = Math.sin(Math.PI * add) * 22;
      g.save(); g.fillStyle = p.dark ? '#c3c9d6' : '#eef0f3'; rrect(g, cx - tw / 2 - 6, top - 10 - lift, tw + 12, 12, 5); g.fill(); g.strokeStyle = INK_ON; g.lineWidth = 1.8; g.stroke(); g.restore();
      if (add > 0 && add < 1) {
        if (spec.kind === 'agcl') {   // the second solution poured from a beaker
          const tilt = Math.sin(Math.PI * add) * 1.0, px = cx - 70, py = 60;
          g.save(); g.translate(px, py); g.rotate(tilt);
          SD.beaker(g, p, -26, -34, 52, 60, -34 + 60 * (0.45 + 0.4 * (1 - add)), { col: '#d8eaf7', a: 0.85 }, { shadow: false, ticks: false }); g.restore();
          if (tilt > 0.6) { g.save(); g.strokeStyle = hexA('#9fd0f0', 0.9); g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(px - 34, py - 6); g.quadraticCurveTo(cx - 40, top - 40, cx - 30, top - 8 - lift); g.stroke(); g.restore(); }
        } else {   // the solid dropped in: a ribbon, or a spoonful of white powder
          const y = lerp(56, top + 20, ease(add));
          g.save(); if (spec.kind === 'mg') { g.fillStyle = '#a8b2bf'; g.translate(cx - 30, y); g.rotate(0.4); rrect(g, -18, -3, 36, 6, 2); g.fill(); g.strokeStyle = INK_ON; g.lineWidth = 1; rrect(g, -18, -3, 36, 6, 2); g.stroke(); }
          else { g.fillStyle = '#f4f6f9'; for (let i = 0; i < 14; i++) circ(g, cx - 30 + (rnd(i, 1) - 0.5) * 16, y + (rnd(i, 2) - 0.5) * 12 * (1 + add), 2.4); }
          g.restore();
        }
      }
      const bob = Math.sin(t * 7) * 6 * seg(u, 1.8, 2.4) * (u >= 99 ? 0 : 1 - seg(u, 8, 9));
      g.save(); g.strokeStyle = p.dark ? '#cfd8f2' : '#4a5160'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(cx - 22, top - 60 + bob); g.lineTo(cx - 22, top + 6); g.stroke();
      g.beginPath(); g.ellipse(cx - 22, top - 62 + bob, 6, 3, 0, 0, 7); g.stroke(); g.restore();
      probe(g, p, cx + 22, top - 76, top + 6, T, { x: 240, y: 92 }, 2);
      // the zoom ring: what happens in the water; heat moves out of the forming solid (or the dissolving one) into the water
      const zx = 310, zy = 224, zr = 54, go = seg(u, 1.8, 6.5);
      g.save(); g.strokeStyle = p.dim; g.lineWidth = 1.2; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(cx + 44, zy); g.lineTo(zx - zr, zy); g.stroke(); g.restore();
      g.save(); g.beginPath(); g.arc(zx, zy, zr, 0, 7); g.fillStyle = hexA(p.water, p.dark ? 0.9 : 0.85); g.fill(); g.clip();
      if (spec.kind === 'agcl') {
        for (let i = 0; i < 6; i++) {
          const lx = zx + ((i % 3) - 1) * 15, ly = zy + 14 + Math.floor(i / 3) * 14;
          const fx = zx + (rnd(i, 21) - 0.5) * 2 * zr * 0.7 + Math.sin(t * 1.3 + i) * 6, fy = zy + (rnd(i, 22) - 0.5) * 2 * zr * 0.7 + Math.cos(t * 1.1 + i) * 6;
          const kk = ease(seg(go, i / 6 * 0.8, i / 6 * 0.8 + 0.25)), isAg = (i + Math.floor(i / 3)) % 2 === 0;
          if (!isAg && add < 0.3 && u < 99) continue;
          const x = lerp(fx, lx, kk), y = lerp(fy, ly, kk), col = kk > 0.98 ? (p.dark ? '#e9edf3' : '#dfe3ea') : isAg ? A.C.cation : A.C.anion;
          SD.sphere(g, p, x, y, isAg ? 7 : 8.5, col, kk > 0.98 ? '' : isAg ? 'Ag⁺' : 'Cl⁻', INK_ON);
        }
      } else if (spec.kind === 'mg') {
        const len = 64 * (1 - go * 0.8);
        if (add > 0.6 || u >= 99) { g.save(); g.fillStyle = '#a8b2bf'; rrect(g, zx - len / 2, zy + 16, len, 9, 2); g.fill(); g.strokeStyle = INK_ON; g.lineWidth = 1; rrect(g, zx - len / 2, zy + 16, len, 9, 2); g.stroke(); g.restore();
          if (go > 0 && go < 1) for (let i = 0; i < 10; i++) { const life = ((t * (0.5 + rnd(i, 2) * 0.5) + rnd(i, 3)) % 1); g.save(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.2; g.beginPath(); g.arc(zx - len / 2 + rnd(i, 4) * len, lerp(zy + 14, zy - zr, life), 2 + life * 3, 0, 7); g.stroke(); g.restore(); } }
      } else {
        if (add > 0.6 || u >= 99) for (let i = 0; i < 14; i++) { const sz = (3 + rnd(i, 7) * 3) * (1 - go); if (sz < 0.5) continue; g.save(); g.fillStyle = '#ffffff'; g.strokeStyle = hexA(INK_ON, 0.5); g.lineWidth = 1;
          g.beginPath(); g.arc(zx - 30 + rnd(i, 8) * 60, zy + 14 + rnd(i, 9) * 18, sz, 0, 7); g.fill(); g.stroke(); g.restore(); }
      }
      const hk = u >= 99 ? 0 : seg(u, 2, 2.5) * (1 - seg(u, 7.5, 8.2));
      [-2.4, -1.6, -0.8, -0.2].forEach((an, i) => heatWave(g, p, zx + Math.cos(an) * 20, zy + 18 + Math.sin(an) * 16, zx + Math.cos(an) * 52, zy + 18 + Math.sin(an) * 52, t, hk, { n: 1, off: i * 0.25, len: 16, amp: 2.6 }));
      g.restore();
      g.save(); outline(g, p, 2); g.beginPath(); g.arc(zx, zy, zr, 0, 7); g.stroke(); g.restore();
      fade(g, hk, () => text(g, spec.heat, zx - 24, zy - zr - 10, p.heat, 13.5, 700));
      text(g, spec.zoom, zx, zy + zr + 20, p.ink, 13.5, 700);
      // the temperature trace
      const gx = 404, gy = 76, gw = 120, gh = 120, Tl = Math.floor(T0) - 1, Th = Math.ceil(T1) + 1, th = 12;
      const GX = s => gx + s / th * gw, GY = v => gy + gh - (v - Tl) / (Th - Tl) * gh;
      g.save(); g.strokeStyle = p.ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(gx, gy - 6); g.lineTo(gx, gy + gh); g.lineTo(gx + gw + 6, gy + gh); g.stroke(); g.restore();
      const stp = Th - Tl > 8 ? 4 : 2; for (let v = Math.ceil(Tl / stp) * stp; v <= Th; v += stp) text(g, String(v), gx - 5, GY(v) + 4, p.dim, 12, 600, 'right');
      text(g, 'T (°C)', gx - 8, gy - 14, p.dim, 12, 700, 'left'); text(g, 'time', gx + gw / 2, gy + gh + 18, p.dim, 12, 700);
      g.save(); g.strokeStyle = p.heat; g.lineWidth = 2.6; g.beginPath();
      for (let s2 = 0; s2 <= Math.min(u, th); s2 += 0.05) { const yy = GY(TT(s2)); s2 ? g.lineTo(GX(s2), yy) : g.moveTo(GX(s2), yy); } g.stroke(); g.restore();
      const dT = clamp(k.f - 1, 0, 1);
      if (dT > 0) fade(g, dT, () => { varrow(g, gx + gw + 4, GY(T0), GY(T1), p.ink, 1.8); text(g, 'ΔT = ' + fix(T1 - T0, 2) + ' °C', gx + gw / 2, gy + gh + 42, p.ink, 15, 700); });
      boundary(g, p, cx - tw / 2 - 12, top - 4, tw + 24, bot - top + 12);
      text(g, 'system: the reaction · surroundings: the water', cx - tw / 2 - 12, H - 10, p.dim, 13, 700, 'left');
    });
  }
  const cupAgCl = cup({ eq: 'AgNO₃(aq) + NaCl(aq) → AgCl(s) + NaNO₃(aq)', T0: 22.50, T1: 26.41, kind: 'agcl', zoom: 'Ag⁺(aq) + Cl⁻(aq) → AgCl(s)', heat: 'heat: solid → water' });
  const cupMg = cup({ eq: 'Mg(s) + 2 HCl(aq) → MgCl₂(aq) + H₂(g)', T0: 21.50, T1: 32.99, kind: 'mg', zoom: 'Mg(s) reacting in HCl(aq)', heat: 'heat: reaction → water' });
  const cupMgO = cup({ eq: 'MgO(s) + 2 HCl(aq) → MgCl₂(aq) + H₂O(l)', T0: 21.50, T1: 30.46, kind: 'mgo', zoom: 'MgO(s) reacting in HCl(aq)', heat: 'heat: reaction → water' });

  // ========== 6.5 The bomb calorimeter: 1.000 g of benzoic acid, C(cal) = 10.0 kJ/°C, 22.00 → 24.64 °C ==========
  // step 1: ignite; step 2: ΔT marked
  const bomb = framed(520, 350, (g, W, H, k, p) => {
    const t = k.t, u = run(k, 1), fire = seg(u, 0.6, 1), rise = u >= 99 ? 1 : 1 - Math.exp(-Math.max(0, u - 0.8) / 1.6), T = 22 + 2.64 * rise;
    const jx = 120, jy = 92, jw = 260, jh = 220;
    g.save(); g.fillStyle = p.dark ? '#26324d' : '#dfe4ea'; rrect(g, jx, jy, jw, jh, 18); g.fill(); outline(g, p, 2.2); rrect(g, jx, jy, jw, jh, 18); g.stroke(); g.restore();
    const bx = jx + 22, by = jy + 22, bw = jw - 44, bh = jh - 40;
    g.save(); g.fillStyle = hexA(p.water, p.dark ? 0.95 : 0.9); rrect(g, bx, by, bw, bh, 10); g.fill(); g.clip();
    const hk = u >= 99 ? 0 : seg(u, 1, 1.5) * (1 - seg(u, 7.5, 8.5));
    [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => { const an = i / 8 * Math.PI * 2 + 0.2, cx0 = bx + bw / 2, cy0 = by + bh * 0.6;
      heatWave(g, p, cx0 + Math.cos(an) * 48, cy0 + Math.sin(an) * 58, cx0 + Math.cos(an) * 96, cy0 + Math.sin(an) * 84, t, hk, { n: 1, off: i * 0.13, len: 18 }); });
    g.restore();
    g.save(); outline(g, p, 1.8); rrect(g, bx, by, bw, bh, 10); g.stroke(); g.restore();
    const ox = bx + bw / 2, oy = by + bh * 0.6, ow = 74, oh = 104;
    g.save(); const sg = g.createLinearGradient(ox - ow / 2, 0, ox + ow / 2, 0);
    sg.addColorStop(0, shade(p.steel, -0.3)); sg.addColorStop(0.4, shade(p.steel, 0.35)); sg.addColorStop(1, shade(p.steel, -0.25));
    g.fillStyle = sg; rrect(g, ox - ow / 2, oy - oh / 2, ow, oh, 20); g.fill(); outline(g, p, 2); rrect(g, ox - ow / 2, oy - oh / 2, ow, oh, 20); g.stroke(); g.restore();
    g.save(); g.fillStyle = p.dark ? '#0b1020' : '#2b2f38'; rrect(g, ox - ow / 2 + 6, oy - oh / 2 - 8, ow - 12, 12, 4); g.fill(); g.restore();
    g.save(); g.fillStyle = p.dark ? '#141c30' : '#3a4150'; g.beginPath(); g.arc(ox, oy + 6, 24, 0, 7); g.fill(); g.restore();
    g.save(); g.strokeStyle = p.steel; g.lineWidth = 2; g.beginPath(); g.moveTo(ox - 14, oy + 22); g.lineTo(ox + 14, oy + 22); g.lineTo(ox + 10, oy + 14); g.lineTo(ox - 10, oy + 14); g.closePath(); g.stroke(); g.restore();
    if (u < 1.2) { g.save(); g.fillStyle = fire > 0 ? '#ffd257' : '#f4f6f8'; circ(g, ox, oy + 11, 5); g.restore(); }
    const spark = fire * (1 - seg(u, 1.2, 1.8));
    g.save(); g.strokeStyle = mix(p.coil, '#ff5a1f', spark); g.lineWidth = 1.6; g.beginPath(); g.moveTo(ox - 12, oy - 18); g.quadraticCurveTo(ox, oy, ox + 12, oy - 18); g.stroke(); g.restore();
    if (fire > 0 && u < 2) {
      const f = seg(u, 0.6, 2); g.save(); g.globalAlpha = 1 - f; const fl = g.createRadialGradient(ox, oy + 6, 0, ox, oy + 6, 30);
      fl.addColorStop(0, '#fffbe6'); fl.addColorStop(0.4, '#ffb020'); fl.addColorStop(1, 'rgba(255,90,31,0)'); g.fillStyle = fl; circ(g, ox, oy + 6, 30); g.restore();
    }
    g.save(); outline(g, p, 1.6); g.beginPath(); g.arc(ox, oy + 6, 24, 0, 7); g.stroke(); g.restore();
    g.save(); g.strokeStyle = mix(p.dark ? '#8f9ab8' : '#4a5160', '#ff5a1f', spark); g.lineWidth = 2;
    g.beginPath(); g.moveTo(ox - 14, oy - oh / 2 - 8); g.bezierCurveTo(ox - 20, jy - 30, 70, jy - 20, 62, 190); g.stroke();
    g.beginPath(); g.moveTo(ox + 14, oy - oh / 2 - 8); g.bezierCurveTo(ox + 8, jy - 44, 80, jy - 34, 74, 190); g.stroke(); g.restore();
    g.save(); g.fillStyle = p.dark ? '#26324d' : '#3a4150'; rrect(g, 36, 190, 64, 40, 7); g.fill(); g.fillStyle = spark > 0 ? '#ff5a1f' : '#7a8596'; circ(g, 68, 210, 7); g.restore();
    text(g, 'ignite', 68, 248, p.dim, 11, 700);
    fade(g, hk, () => text(g, 'heat: bomb → water', bx + bw / 2, jy + jh + 22, p.heat, 12.5, 700));
    g.save(); g.strokeStyle = p.dark ? '#cfd8f2' : '#4a5160'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(bx + bw - 26, jy - 26); g.lineTo(bx + bw - 26, by + bh - 20); g.stroke();
    const sp = t * 9; g.lineWidth = 3; g.beginPath(); g.moveTo(bx + bw - 26 - 10 * Math.cos(sp), by + bh - 20); g.lineTo(bx + bw - 26 + 10 * Math.cos(sp), by + bh - 20); g.stroke(); g.restore();
    g.save(); g.fillStyle = p.dark ? '#2b3550' : '#3a4150'; rrect(g, bx + bw - 40, jy - 42, 28, 18, 5); g.fill(); g.restore();
    probe(g, p, bx + 30, jy - 50, by + 70, T, { x: 456, y: 140 }, 2);
    text(g, 'C(cal) = 10.0 kJ/°C', 456, 196, p.ink, 12, 700);
    const dT = clamp(k.f - 1, 0, 1);
    if (dT > 0) fade(g, dT, () => text(g, 'ΔT = 2.64 °C', 456, 222, p.ink, 13, 700));
    text(g, '1.000 g of benzoic acid burns in oxygen', W / 2, 28, p.ink, 14, 700);
  });

  Object.assign(TD, { block, sameHeat, kettleEx, copperBlock, findVar, cup, cupAgCl, cupMg, cupMgO, bomb, run });
})(window);
