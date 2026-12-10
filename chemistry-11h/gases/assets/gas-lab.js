/* GasLab: the five experiments of Part 5.2 (guide.html) as a lab bench the students work with their own hands.
   Teacher, 2026-12-07: no prediction question on the experiments, just the simulation; a pump the students can pump;
   everything more dynamic, more interactive and more real. Each rig is the picture and its controls in one:
     A  a rigid round-bottom flask on a silicone ring, a digital pressure sensor on its screw cap and a hand pump on a
        clear hose: each push of the handle sends four particles down the hose into the flask (16 to 48 particles, 1 to 3 atm)
     B  the same flask in a heating block on the class hot plate, a temperature probe through its cap: the students turn
        the knob and the gas warms toward it (200 to 600 K)
     C  a balloon on a nozzle, filled by the same hand pump (16 to 48 particles, 1 to 3 units)
     D  a balloon held above the hot plate, an infrared thermometer on a stand aimed at it, its red dot on the latex
        (teacher, 2026-12-08: instead of a probe in the air) (200 to 600 K, 1 to 3 units)
     E  a balloon in an acrylic vacuum chamber; an electric vacuum pump with one on / off button (teacher, 2026-12-08:
        instead of a hand pump) pulls four particles of air out of the chamber at a time, out through its exhaust, down
        to 16 particles of air (1.00 to 0.33 atm, 1 to 3 units)
   The modern kit (teacher, 2026-12-08: less "classic" chemistry): digital sensors instead of dial gauges and glass
   thermometers, screw caps instead of rubber stoppers, white plastic fittings instead of brass, a slim holder instead
   of the ring stand and clamp (GasDraw's KIT helpers). More, smaller particles: the model counts in strokes (S.n, S.nAir:
   4 to 12), and each stroke is K3 = 4 particles on screen and in the readings.
   The worksheet's three readings sit at level 0, 1 and 2 (rig.level()). The slider and Next step drive the same rig
   (rig.goTo, rig.setValue): the rig then works its own pump or knob to get there, so every change is seen happening.
   Teacher, 2026-12-08: discovery only (no readings table, slider, Next step or Name the variables tab), as long as the
   students want, and every change can be undone: the release valve lets gas out of the flask (A) or balloon (C) until it
   is back to the start (the pressure inside matches the 1 atm outside); the knob turns back down (B, D); the air valve
   lets room air back into the chamber (E). A click on a valve opens it, another click closes it; it closes on its own
   once it is back to the start, or when the pump is used.
   Teacher, 2026-12-08: the four variable tiles are hidden at first, so the students work out from the rig itself what
   changes and what stays the same; a quiet "Show variables" in the picture's bottom corner brings them in (rig.tiles).
   Without them the picture is cropped under the bench (GasLab.H_BARE); both heights keep a strip free for the toggle.
   Air in the room is grey and bounces off the balloons (the 1 atm outside); the gas we study is blue.
   Drawn in the GasDraw look (gas-draw.js): its particle engine, spheres and variable tiles; the hand pump and the hot
   plate are in the class balance's family (blue body, orange band). Every rig is 760 × 476 with its tiles (GasLab.H), 760 × 392 without them. */
(function (global) {
  'use strict';
  const GD = global.GasDraw, A = global.AbDraw;
  const { rrect, hexA, shade, clamp, rnd, circ } = A;
  const text = GD.text;
  const H0 = 476, H_BARE = 392, BY = 350, FLOOR = BY - 7;     // the bench's front edge; where things stand on it
  const SPEED = 420;                            // px/s along a hose
  const K3 = 4, PR = 2.8, AR = 2.3, GAP = 16;  // particles per stroke; their radius in a hose; the room air's radius; px apart in a hose
  const lerp = (a, b, k) => a + (b - a) * k;

  function pal() {
    const p = GD.pal();
    p.glassTint = p.dark ? '#7fb4ff' : '#8fa6bf';
    p.steel = p.dark ? ['#6d7a96', '#56637f', '#262f45'] : ['#d7dce3', '#f4f6f9', '#99a3b1'];
    p.room = p.dark ? '#8392b3' : '#a3afc0';    // the air in the room
    p.gas = GD.GAS.gas.col;
    p.kit = p.dark ? { body: '#2b5fae', band: '#d9731c', grip: '#161a22', foot: '#04070d' } : { body: '#2f6fd0', band: '#f28c28', grip: '#2b2f38', foot: '#2b2f38' };
    return p;
  }
  function outline(g, p, w) {
    if (p.dark) { g.strokeStyle = '#7fb4ff'; g.lineWidth = Math.min(1.7, w || 1.6); g.shadowColor = '#6fa8e8'; g.shadowBlur = 6; }
    else { g.strokeStyle = p.line; g.lineWidth = w || 2.2; }
    g.lineJoin = 'round'; g.lineCap = 'round';
  }
  function stroke(g, p, w, path) { g.save(); outline(g, p, w); g.beginPath(); path(); g.stroke(); g.restore(); }
  function metal(g, p, x0, y0, x1, y1) { const s = p.steel, gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, s[0]); gr.addColorStop(0.4, s[1]); gr.addColorStop(1, s[2]); return gr; }
  function shadow(g, p, cx, w, y) {
    g.save(); g.translate(cx, y); g.scale(1, 0.14);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, w / 2); gr.addColorStop(0, p.dark ? 'rgba(0,0,0,0.55)' : 'rgba(29,36,51,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; circ(g, 0, 0, w / 2); g.restore();
  }

  // ---------- the bench ----------
  function bench(g, p, W) {
    const D = p.dark, top = BY - 18;
    g.save();
    let gr = g.createLinearGradient(0, top, 0, BY);
    gr.addColorStop(0, D ? '#141c30' : '#d6dbe3'); gr.addColorStop(1, D ? '#1f2942' : '#e8ebf0');
    g.fillStyle = gr; g.fillRect(0, top, W, BY - top);
    gr = g.createLinearGradient(0, BY, 0, BY + 13);
    gr.addColorStop(0, D ? '#2b3753' : '#b6bfcb'); gr.addColorStop(1, D ? '#111827' : '#8e98a7');
    g.fillStyle = gr; g.fillRect(0, BY, W, 13);
    g.fillStyle = D ? 'rgba(160,200,255,0.22)' : 'rgba(255,255,255,0.85)'; g.fillRect(0, BY, W, 1.3);
    g.restore();
  }

  // ---------- curves: hoses and the paths particles take along them ----------
  function spline(pts, seg) {
    seg = seg || 14; const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        const f = j => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(pts[pts.length - 1].slice());
    return out;
  }
  function path(pts) {
    const len = [0]; let L = 0;
    for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(L); }
    return { pts, len, L: L || 1 };
  }
  function along(c, u) {
    const d = clamp(u, 0, 1) * c.L; let i = 1;
    while (i < c.len.length - 1 && c.len[i] < d) i++;
    const a = c.pts[i - 1], b = c.pts[i], s = c.len[i] - c.len[i - 1], k = s ? (d - c.len[i - 1]) / s : 0;
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  }
  // a tube along the points: clear vinyl hose, or glass tubing (o.glass)
  function tube(g, p, pts, w, o) {
    o = o || {};
    const D = p.dark, trace = () => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); };
    g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
    trace(); g.strokeStyle = o.glass ? (D ? '#6f9fe0' : '#4a556a') : (D ? '#5d7fb5' : '#8496ab'); g.lineWidth = w; g.stroke();
    trace(); g.strokeStyle = o.glass ? (D ? '#14203a' : '#f4f8fc') : (D ? '#1a2843' : '#e3ecf5'); g.lineWidth = w - (o.glass ? 2.6 : 3.4); g.stroke();
    g.translate(0, -w * 0.18); trace(); g.strokeStyle = D ? 'rgba(200,225,255,0.22)' : 'rgba(255,255,255,0.95)'; g.lineWidth = 1.2; g.stroke();
    g.restore();
  }

  // ---------- the holder: a slim modern stand ----------
  // a blue base with an orange band, one steel rod, a white arm at armY reaching to an object of width toW centred at toX,
  // and a white clip round it
  function holder(g, p, x, top, armY, toX, toW) {
    const C = GD.KIT(p), dir = toX > x ? 1 : -1, jaw = toX - dir * (toW / 2 + 4);
    shadow(g, p, x, 96, FLOOR + 1);
    g.save(); rrect(g, x - 38, FLOOR - 12, 76, 13, 5); g.fillStyle = C.body; g.fill(); g.clip(); g.fillStyle = C.band; g.fillRect(x - 38, FLOOR - 5, 76, 6);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x - 38, FLOOR - 12, 76, 2); g.restore();
    g.save(); g.fillStyle = metal(g, p, x - 3, 0, x + 3, 0); rrect(g, x - 3, top, 6, FLOOR - 12 - top, 3); g.fill(); g.restore();
    g.save(); g.fillStyle = C.fit; g.strokeStyle = C.fitDk; g.lineWidth = 1;
    rrect(g, Math.min(x, jaw), armY - 3.5, Math.abs(jaw - x), 7, 3.5); g.fill(); g.stroke();
    rrect(g, x - 7, armY - 8, 14, 16, 4); g.fill(); g.stroke();
    [-1, 1].forEach(s2 => { rrect(g, toX + s2 * (toW / 2 + 2) - 3, armY - 9, 6, 18, 3); g.fill(); g.stroke(); });
    g.restore();
  }

  // ---------- glassware ----------
  // a round-bottom flask: bulb centre (cx, cy), radius R, neck neckH tall. inner(shape) draws what is in it.
  // warm: 0 to 1, the glow of the hot plate on its bottom. Returns { shape, top, nw }.
  function flask(g, p, cx, cy, R, neckH, inner, warm) {
    const D = p.dark, nw = R * 0.4, top = cy - R - neckH, hh = Math.sqrt(R * R - nw * nw / 4);
    const aR = Math.atan2(-hh, nw / 2), aL = Math.atan2(-hh, -nw / 2);
    const body = () => { g.moveTo(cx + nw / 2, top); g.lineTo(cx + nw / 2, cy - hh); g.arc(cx, cy, R, aR, aL + Math.PI * 2); g.lineTo(cx - nw / 2, top); };
    g.save(); g.beginPath(); body(); g.closePath();
    let gr = g.createRadialGradient(cx - R * 0.2, cy - R * 0.25, R * 0.15, cx, cy, R);
    gr.addColorStop(0, hexA(p.glassTint, 0.03)); gr.addColorStop(0.8, hexA(p.glassTint, 0.1)); gr.addColorStop(1, hexA(p.glassTint, D ? 0.28 : 0.32));
    g.fillStyle = p.air; g.fill(); g.fillStyle = gr; g.fill();
    if (warm > 0.01) { const w = g.createRadialGradient(cx, cy + R, 0, cx, cy + R, R * 1.4); w.addColorStop(0, hexA('#ff6a3d', 0.3 * warm)); w.addColorStop(1, hexA('#ff6a3d', 0)); g.fillStyle = w; g.fill(); }
    g.restore();
    const shape = { type: 'circle', cx, cy, R: R - 3 };
    if (inner) inner(shape);
    stroke(g, p, 2.4, body);
    g.save(); g.strokeStyle = D ? 'rgba(127,180,255,0.25)' : 'rgba(29,36,51,0.16)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R - 4, aR + 0.08, aL + Math.PI * 2 - 0.08); g.stroke(); g.restore();
    g.save(); g.lineCap = 'round'; g.strokeStyle = D ? 'rgba(210,230,255,0.3)' : 'rgba(255,255,255,0.95)';
    g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, R * 0.8, Math.PI * 1.03, Math.PI * 1.3); g.stroke();
    g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, R * 0.8, Math.PI * 1.36, Math.PI * 1.42); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(cx - nw / 2 + 5, top + 10); g.lineTo(cx - nw / 2 + 5, cy - hh - 2); g.stroke();
    g.strokeStyle = D ? 'rgba(0,0,0,0.25)' : 'rgba(29,36,51,0.07)'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R * 0.86, -0.15 * Math.PI, 0.2 * Math.PI); g.stroke();
    g.restore();
    return { shape, top, nw };
  }
  // a silicone ring under a round flask, in the kit's orange
  function ring(g, p, cx, w) {
    const C = GD.KIT(p), y = FLOOR - 6;
    shadow(g, p, cx, w + 30, FLOOR + 1);
    g.save(); g.beginPath(); g.ellipse(cx, y, w / 2, 8, 0, 0, Math.PI * 2); g.ellipse(cx, y - 2, w * 0.3, 4, 0, 0, Math.PI * 2);
    const gr = g.createLinearGradient(0, y - 8, 0, y + 8); gr.addColorStop(0, A.shade(C.band, 0.25)); gr.addColorStop(1, A.shade(C.band, -0.2));
    g.fillStyle = gr; g.fill('evenodd'); g.restore();
    g.save(); g.fillStyle = A.shade(C.band, -0.1); g.fillRect(cx - w / 2, y, w, 5); g.beginPath(); g.ellipse(cx, y + 5, w / 2, 8, 0, 0, Math.PI); g.fill(); g.restore();
  }
  // an aluminium heating block on the hot plate (y = the plate's top), cradling the bottom of a round flask; it glows as it heats
  function block(g, p, cx, y, w, heat) {
    const D = p.dark, h = 24, x0 = cx - w / 2, top = y - h, k = clamp(heat, 0, 1);
    g.save(); rrect(g, x0, top, w, h, 4);
    const gr = g.createLinearGradient(0, top, 0, y); gr.addColorStop(0, A.mix(D ? '#7a85a0' : '#eef1f5', '#ff7a45', k * 0.35)); gr.addColorStop(1, A.mix(D ? '#4b5470' : '#b9c1ce', '#e0502a', k * 0.5));
    g.fillStyle = gr; if (k > 0.05) { g.shadowColor = '#ff5a2a'; g.shadowBlur = 12 * k; } g.fill(); g.shadowBlur = 0;
    g.strokeStyle = D ? 'rgba(160,200,255,0.35)' : 'rgba(29,36,51,0.35)'; g.lineWidth = 1; g.stroke(); g.restore();
    g.save(); g.fillStyle = 'rgba(255,255,255,' + (D ? 0.15 : 0.6) + ')'; g.fillRect(x0 + 4, top + 2, w - 8, 2); g.restore();
    g.save(); g.strokeStyle = 'rgba(0,0,0,' + (D ? 0.3 : 0.12) + ')'; g.lineWidth = 1; [0.25, 0.75].forEach(u => { g.beginPath(); g.moveTo(x0 + w * u, top + 7); g.lineTo(x0 + w * u, y - 3); g.stroke(); }); g.restore();
  }
  // an acrylic vacuum chamber: a clear cylinder on the base plate, an aluminium lid with a fitting on top
  function chamber(g, p, cx, w, base, top, inner) {
    const D = p.dark, x0 = cx - w / 2, x1 = cx + w / 2, C = GD.KIT(p);
    g.save(); g.fillStyle = p.air; g.fillRect(x0, top, w, base - top); g.restore();
    GD.clearTint(g, p, x0, top, x1, base);
    g.save(); g.strokeStyle = D ? 'rgba(160,200,255,0.2)' : 'rgba(29,36,51,0.16)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(cx, base - 2, w / 2, 9, 0, Math.PI, Math.PI * 2); g.stroke(); g.restore();
    if (inner) inner();
    stroke(g, p, 2.2, () => { g.moveTo(x0, top); g.lineTo(x0, base); g.moveTo(x1, top); g.lineTo(x1, base); });
    stroke(g, p, 1.6, () => g.ellipse(cx, base - 2, w / 2, 9, 0, 0, Math.PI));
    GD.shine(g, p, x0 + 16, top + 18, base - 24, 7); GD.shine(g, p, x0 + 30, top + 34, base - 44, 2.5); GD.shine(g, p, x1 - 14, top + 30, base - 60, 2);
    g.save(); g.fillStyle = C.grip; g.fillRect(x0 - 4, top - 1, w + 8, 3); g.restore();
    g.save(); rrect(g, x0 - 12, top - 15, w + 24, 15, 4); g.fillStyle = metal(g, p, 0, top - 15, 0, top); g.fill();
    g.strokeStyle = D ? 'rgba(160,200,255,0.4)' : 'rgba(29,36,51,0.45)'; g.lineWidth = 1; g.stroke(); g.restore();
    GD.fitting(g, p, cx, top - 19, 16, 9);
  }

  // ---------- the class hot plate, drawn big so the students can turn its knob ----------
  // y = the top of the plate (it stands 46 px tall); heat 0 to 1 sets the glow, knob 0 to 1 the knob. Returns the knob.
  // floor: where its shadow falls (the bench by default; the Part 5.3 laws, gas-laws.js, stand it elsewhere)
  function plate(g, p, cx, y, w, heat, knob, hot, floor) {
    const D = p.dark, C = p.kit, k = clamp(heat, 0, 1), ph = 7, bh = 34, top = y + ph, bot = top + bh, inset = 9, x0 = cx - w / 2, x1 = cx + w / 2, glow = '#ff5a2a';
    shadow(g, p, cx, w + 30, (floor == null ? FLOOR : floor) + 1);
    g.save(); g.fillStyle = C.foot; rrect(g, x0 + 14, bot - 3, 28, 8, 3); g.fill(); rrect(g, x1 - 42, bot - 3, 28, 8, 3); g.fill(); g.restore();
    const bodyPath = () => { g.beginPath(); g.moveTo(cx, top); g.arcTo(x1 - inset, top, x1, bot, 8); g.arcTo(x1, bot, x0, bot, 6); g.arcTo(x0, bot, x0 + inset, top, 6); g.arcTo(x0 + inset, top, cx, top, 8); g.closePath(); };
    g.save(); bodyPath(); g.fillStyle = C.body; g.fill(); g.clip(); g.fillStyle = C.band; g.fillRect(x0, bot - 8, w, 8);
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x0, top, w, 3); g.restore();
    const my = top + (bh - 8) / 2;
    GD.heatBars(g, p, x0 + inset + 10, my - 8, 48, 16, knob);
    const kx = x1 - inset - 30, kr = 11.5;
    // the scale around the knob: the marks it has passed light up
    for (let i = 0; i <= 6; i++) {
      const v = i / 6, a = (-90 - 135 + 270 * v) * Math.PI / 180, on = v <= knob + 1e-6 && knob > 0.01;
      g.save(); g.strokeStyle = on ? '#ffd2a8' : 'rgba(255,255,255,0.55)'; g.lineWidth = 1.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(kx + Math.cos(a) * (kr + 2.5), my + Math.sin(a) * (kr + 2.5)); g.lineTo(kx + Math.cos(a) * (kr + 5.5), my + Math.sin(a) * (kr + 5.5)); g.stroke(); g.restore();
    }
    g.save(); if (hot) { g.shadowColor = '#ffd257'; g.shadowBlur = 14; }
    const kg = g.createRadialGradient(kx - 3, my - 4, 1, kx, my, kr); kg.addColorStop(0, '#ffc488'); kg.addColorStop(1, C.band);
    g.fillStyle = kg; circ(g, kx, my, kr); g.restore();
    g.save(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1; g.beginPath(); g.arc(kx, my, kr, 0, Math.PI * 2); g.stroke();
    const a = (-90 - 135 + 270 * knob) * Math.PI / 180;
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(kx + Math.cos(a) * 3, my + Math.sin(a) * 3); g.lineTo(kx + Math.cos(a) * (kr - 2), my + Math.sin(a) * (kr - 2)); g.stroke(); g.restore();
    g.save(); rrect(g, cx - w * 0.43, y, w * 0.86, ph + 1, 2); g.fillStyle = A.mix(D ? '#6b7390' : '#e3e7ee', glow, k * 0.85);
    if (k > 0.05) { g.shadowColor = glow; g.shadowBlur = 18 * k; } g.fill(); g.restore();
    g.save(); g.fillStyle = A.mix(D ? '#4b5270' : '#b9c1ce', '#c2361a', k * 0.8); g.fillRect(cx - w * 0.43 + 1.5, y + ph - 1.5, w * 0.86 - 3, 1.5); g.restore();
    return { x: kx, y: my, r: kr };
  }
  // heat rising from the plate: faint wavy lines
  function shimmer(g, x0, x1, yBot, h, k, t) {
    if (k < 0.02) return;
    g.save(); g.lineCap = 'round'; g.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const x = lerp(x0, x1, (i + 0.5) / 10), ph = rnd(i, 41) * 6, hh = h * (0.6 + rnd(i, 42) * 0.4);
      const gr = g.createLinearGradient(0, yBot, 0, yBot - hh); gr.addColorStop(0, hexA('#ff7a45', 0.4 * k)); gr.addColorStop(1, hexA('#ff7a45', 0));
      g.strokeStyle = gr; g.beginPath();
      for (let s = 0; s <= 1.0001; s += 0.05) { const yy = yBot - s * hh, xx = x + Math.sin(s * 10 + ph - t * (3 + 2 * k)) * (2 + 6 * s); s ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
      g.stroke();
    }
    g.restore();
  }

  // ---------- the latex balloon ----------
  const LATEX = '#4fc792';
  function balloonPath(g, cx, cy, r) {
    const nb = cy + r * 1.08;
    g.beginPath(); g.moveTo(cx, nb);
    g.bezierCurveTo(cx + r * 0.3, nb - r * 0.06, cx + r * 1.02, cy + r * 0.62, cx + r, cy - r * 0.05);
    g.bezierCurveTo(cx + r * 0.98, cy - r * 0.7, cx + r * 0.56, cy - r * 1.05, cx, cy - r * 1.05);
    g.bezierCurveTo(cx - r * 0.56, cy - r * 1.05, cx - r * 0.98, cy - r * 0.7, cx - r, cy - r * 0.05);
    g.bezierCurveTo(cx - r * 1.02, cy + r * 0.62, cx - r * 0.3, nb - r * 0.06, cx, nb);
    g.closePath();
  }
  // centre (cx, cy), size r; stretch 0 to 1: the more the latex stretches, the thinner and paler it gets
  function latex(g, p, cx, cy, r, stretch, inner) {
    const D = p.dark, a = (D ? 0.32 : 0.44) * (1 - 0.4 * clamp(stretch, 0, 1));
    g.save(); balloonPath(g, cx, cy, r);
    let gr = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.05, cx, cy, r * 1.15);
    gr.addColorStop(0, hexA(shade(LATEX, 0.55), a * 0.6)); gr.addColorStop(0.6, hexA(LATEX, a)); gr.addColorStop(1, hexA(shade(LATEX, -0.35), Math.min(1, a * 1.9)));
    g.fillStyle = gr; g.fill(); g.restore();
    const shape = { type: 'circle', cx, cy: cy - r * 0.02, R: r * 0.93 };
    if (inner) inner(shape);
    g.save(); balloonPath(g, cx, cy, r); g.fillStyle = hexA(LATEX, (D ? 0.05 : 0.08) * (1 - 0.4 * stretch)); g.fill();
    g.strokeStyle = D ? shade(LATEX, 0.15) : shade(LATEX, -0.5); g.lineWidth = 1.8; if (D) { g.shadowColor = LATEX; g.shadowBlur = 6; } g.stroke(); g.restore();
    g.save(); g.translate(cx - r * 0.42, cy - r * 0.5); g.rotate(-0.7); g.scale(1, 0.5);
    gr = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.28); gr.addColorStop(0, 'rgba(255,255,255,' + (D ? 0.5 : 0.92) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; circ(g, 0, 0, r * 0.28); g.restore();
    g.save(); g.fillStyle = 'rgba(255,255,255,' + (D ? 0.4 : 0.85) + ')'; circ(g, cx - r * 0.16, cy - r * 0.76, Math.max(1.5, r * 0.035)); g.restore();
    // the neck and its rolled lip
    const nb = cy + r * 1.08;
    g.save(); g.fillStyle = shade(LATEX, D ? -0.2 : -0.1); g.beginPath(); g.moveTo(cx - 3, nb - 1); g.lineTo(cx + 3, nb - 1); g.lineTo(cx + 4.5, nb + 8); g.lineTo(cx - 4.5, nb + 8); g.closePath(); g.fill();
    rrect(g, cx - 8, nb + 7, 16, 7, 3.5); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(cx - 6, nb + 8.5, 12, 1.5); g.restore();
    return shape;
  }

  // ---------- the hand pump: a clear barrel on a foot plate, a plunger with a T handle ----------
  // hp: 0 handle up, 1 handle down. bar: the particles in the barrel under the piston. The hose fits on the left port;
  // the right port is open to the room.
  const PUMP = { bTop: 170, bBot: FLOOR - 24, bw: 38, travel: 116, rod: 146 };   // the handle stops just above the barrel
  const pumpGeo = (x, hp) => { const pistonY = PUMP.bTop + 12 + clamp(hp, 0, 1) * PUMP.travel; return { pistonY, handleY: pistonY - PUMP.rod }; };
  const pumpPorts = x => ({ hose: [x - PUMP.bw / 2 - 13, PUMP.bBot - 5.5], room: [x + PUMP.bw / 2 + 9, PUMP.bBot - 5.5] });
  function pump(g, p, x, hp, bar, o) {
    o = o || {};
    const D = p.dark, C = p.kit, G = pumpGeo(x, hp), bw = PUMP.bw, x0 = x - bw / 2, bT = PUMP.bTop, bB = PUMP.bBot;
    shadow(g, p, x, 130, FLOOR + 1);
    g.save(); rrect(g, x - 56, FLOOR - 13, 112, 14, 5); g.fillStyle = C.body; g.fill(); g.clip(); g.fillStyle = C.band; g.fillRect(x - 56, FLOOR - 5, 112, 6);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x - 56, FLOOR - 13, 112, 2); g.restore();
    g.save(); const gr = g.createLinearGradient(x0, 0, x0 + bw, 0);
    gr.addColorStop(0, hexA(p.glassTint, D ? 0.3 : 0.34)); gr.addColorStop(0.3, hexA(p.glassTint, 0.05)); gr.addColorStop(0.75, hexA(p.glassTint, 0.08)); gr.addColorStop(1, hexA(p.glassTint, D ? 0.32 : 0.38));
    g.fillStyle = p.air; g.fillRect(x0, bT, bw, bB - bT); g.fillStyle = gr; g.fillRect(x0, bT, bw, bB - bT); g.restore();
    const sp = { x: x0 + 3, y: G.pistonY + 6, w: bw - 6, h: Math.max(10, bB - G.pistonY - 8) };
    bar.forEach(b => GD.sphere(g, p, sp.x + 5 + b.fx * (sp.w - 10), sp.y + 5 + b.fy * Math.max(0, sp.h - 10), PR, b.col, ''));
    g.save(); g.fillStyle = metal(g, p, x - 4, 0, x + 4, 0); g.fillRect(x - 4, G.handleY + 6, 8, G.pistonY - G.handleY - 6);
    g.strokeStyle = D ? 'rgba(160,200,255,0.4)' : 'rgba(29,36,51,0.5)'; g.lineWidth = 1; g.strokeRect(x - 4, G.handleY + 6, 8, G.pistonY - G.handleY - 6); g.restore();
    g.save(); rrect(g, x0 + 1.5, G.pistonY - 6, bw - 3, 12, 3); g.fillStyle = '#2b2f38'; g.fill(); g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(x0 + 4, G.pistonY - 4, bw - 8, 2); g.restore();
    stroke(g, p, 2, () => { g.moveTo(x0, bT); g.lineTo(x0, bB); g.moveTo(x0 + bw, bT); g.lineTo(x0 + bw, bB); });
    g.save(); g.lineCap = 'round'; g.strokeStyle = D ? 'rgba(210,230,255,0.25)' : 'rgba(255,255,255,0.95)'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(x0 + 7, bT + 8); g.lineTo(x0 + 7, bB - 10); g.stroke(); g.restore();
    [bT - 9, bB - 1].forEach(yy => { g.save(); rrect(g, x0 - 5, yy, bw + 10, 10, 3); g.fillStyle = C.band; g.fill(); outline(g, p, 1.4); g.stroke(); g.restore(); });
    GD.fitting(g, p, x0 - 7, bB - 5.5, 14, 8); GD.fitting(g, p, x0 + bw + 4.5, bB - 5.5, 9, 8);
    // the T handle, glowing when the pointer is on it
    g.save(); if (o.hot) { g.shadowColor = '#ffd257'; g.shadowBlur = 16; }
    rrect(g, x - 54, G.handleY - 8, 108, 16, 8); g.fillStyle = C.grip; g.fill(); g.restore();
    g.save(); g.fillStyle = C.band; rrect(g, x - 54, G.handleY - 8, 30, 16, 8); g.fill(); rrect(g, x + 24, G.handleY - 8, 30, 16, 8); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.3)'; rrect(g, x - 50, G.handleY - 6, 100, 3.5, 1.75); g.fill(); g.restore();
    return G;
  }
  // a pulsing double arrow: "this moves" (drawn until the students first use the control)
  function nudge(g, p, x, y, t, a) {
    if (a <= 0.01) return;
    const k = 0.5 + 0.5 * Math.sin(t * 4), d = 18 + 4 * k;
    g.save(); g.globalAlpha *= a * (0.55 + 0.45 * k); g.strokeStyle = p.accent; g.fillStyle = p.accent; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y - d + 6); g.lineTo(x, y + d - 6); g.stroke();
    [-1, 1].forEach(s => { g.beginPath(); g.moveTo(x, y + s * d); g.lineTo(x - 6, y + s * (d - 8)); g.lineTo(x + 6, y + s * (d - 8)); g.closePath(); g.fill(); });
    g.restore();
  }
  function turnNudge(g, p, x, y, r, t, a) {
    if (a <= 0.01) return;
    const k = 0.5 + 0.5 * Math.sin(t * 4), a0 = -Math.PI * 1.15, a1 = a0 + 0.9 + 0.25 * k;
    g.save(); g.globalAlpha *= a * (0.55 + 0.45 * k); g.strokeStyle = p.accent; g.fillStyle = p.accent; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke();
    const hx = x + Math.cos(a1) * r, hy = y + Math.sin(a1) * r, ta = a1 + Math.PI / 2;
    g.beginPath(); g.moveTo(hx + Math.cos(ta) * 7, hy + Math.sin(ta) * 7); g.lineTo(hx + Math.cos(ta + 2.4) * 6, hy + Math.sin(ta + 2.4) * 6); g.lineTo(hx + Math.cos(ta - 2.4) * 6, hy + Math.sin(ta - 2.4) * 6); g.closePath(); g.fill();
    g.restore();
  }

  // ---------- the infrared thermometer: a handheld gun on a stand, its laser dot on what it reads ----------
  // (nx, ny): the lens at the front; the gun points left. dot: [x, y] where the beam lands. s: the reading.
  function irGun(g, p, nx, ny, s, dot) {
    const C = GD.KIT(p), sx = nx + 97, grip = p.dark ? '#4a5675' : C.grip;   // the grip stays visible on the dark stage
    // the beam and its dot
    g.save(); g.strokeStyle = 'rgba(255,40,40,0.5)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(nx, ny); g.lineTo(dot[0], dot[1]); g.stroke();
    let gr = g.createRadialGradient(dot[0], dot[1], 0, dot[0], dot[1], 8); gr.addColorStop(0, 'rgba(255,60,60,0.85)'); gr.addColorStop(1, 'rgba(255,60,60,0)');
    g.fillStyle = gr; circ(g, dot[0], dot[1], 8); g.fillStyle = '#ff2b2b'; circ(g, dot[0], dot[1], 2.4); g.restore();
    // the stand: a blue base with an orange band, a steel post up to the handle
    shadow(g, p, sx, 90, FLOOR + 1);
    g.save(); rrect(g, sx - 36, FLOOR - 12, 72, 13, 5); g.fillStyle = C.body; g.fill(); g.clip(); g.fillStyle = C.band; g.fillRect(sx - 36, FLOOR - 5, 72, 6);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(sx - 36, FLOOR - 12, 72, 2); g.restore();
    g.save(); g.fillStyle = metal(g, p, sx - 3, 0, sx + 3, 0); rrect(g, sx - 3, ny + 58, 6, FLOOR - 12 - ny - 58, 3); g.fill(); g.restore();
    // the handle and the trigger
    g.save(); g.fillStyle = grip; g.beginPath(); g.moveTo(nx + 72, ny + 10); g.lineTo(nx + 98, ny + 10); g.lineTo(nx + 110, ny + 60);
    g.quadraticCurveTo(nx + 111, ny + 66, nx + 104, ny + 67); g.lineTo(nx + 90, ny + 67); g.quadraticCurveTo(nx + 84, ny + 66, nx + 83, ny + 60); g.closePath(); g.fill();
    g.fillStyle = C.band; rrect(g, nx + 62, ny + 13, 8, 17, 3); g.fill(); g.restore();
    // the body, the nose and its lens
    g.save(); rrect(g, nx + 6, ny - 16, 114, 31, 10); g.fillStyle = C.body; g.fill(); g.clip(); g.fillStyle = C.band; g.fillRect(nx + 6, ny + 10, 114, 6);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(nx + 6, ny - 16, 114, 3); g.restore();
    g.save(); g.fillStyle = grip; g.beginPath(); g.moveTo(nx, ny - 10); g.lineTo(nx + 10, ny - 14); g.lineTo(nx + 10, ny + 13); g.lineTo(nx, ny + 9); g.closePath(); g.fill();
    g.fillStyle = p.dark ? '#5a6a8a' : '#6b7690'; circ(g, nx + 1.5, ny, 4); g.fillStyle = 'rgba(255,255,255,0.6)'; circ(g, nx + 0.5, ny - 1.5, 1.2); g.restore();
    text(g, 'T', nx + 25, ny - 2, '#ffffff', 15, 700, 'center', 'middle');
    GD.lcd(g, p, nx + 36, ny - 12, 78, 20, s, 13);
  }

  // ---------- the electric vacuum pump: a motor box with a fan, an exhaust on top and one on / off button ----------
  // x0 to x1 wide, top to the bench. on: the motor runs (it shakes a little, the fan spins, the light is green).
  // Returns the button { x, y, r }.
  function ePump(g, p, x0, x1, top, on, fan, t, hot) {
    const D = p.dark, C = p.kit, w = x1 - x0, bot = FLOOR - 4, j = on ? Math.sin(t * 90) * 0.5 : 0;
    shadow(g, p, (x0 + x1) / 2, w + 30, FLOOR + 1);
    g.save(); g.fillStyle = C.foot; rrect(g, x0 + 10, bot - 3, 24, 8, 3); g.fill(); rrect(g, x1 - 34, bot - 3, 24, 8, 3); g.fill(); g.restore();
    g.save(); g.translate(j, 0);
    // the exhaust on top
    g.save(); rrect(g, x1 - 30, top - 16, 18, 18, 3); g.fillStyle = C.grip; g.fill(); g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(x1 - 28, top - 14, 14, 2); g.restore();
    g.save(); rrect(g, x0, top, w, bot - top, 9); g.fillStyle = C.body; g.fill(); g.clip(); g.fillStyle = C.band; g.fillRect(x0, bot - 9, w, 9);
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x0, top, w, 3); g.restore();
    // the fan behind its grille
    const fx = x0 + 34, fy = top + (bot - 9 - top) / 2, fr = 21;
    g.save(); g.fillStyle = D ? '#0b0f18' : '#1d2433'; circ(g, fx, fy, fr); g.restore();
    g.save(); g.translate(fx, fy); g.rotate(fan); g.fillStyle = D ? '#56637f' : '#8b96a8';
    for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, -fr * 0.48, 4.5, fr * 0.42, 0.35, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = C.grip; circ(g, 0, 0, 4); g.restore();
    g.save(); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.3; [0.35, 0.68, 1].forEach(k => { g.beginPath(); g.arc(fx, fy, fr * k, 0, Math.PI * 2); g.stroke(); });
    g.beginPath(); g.moveTo(fx - fr, fy); g.lineTo(fx + fr, fy); g.moveTo(fx, fy - fr); g.lineTo(fx, fy + fr); g.stroke(); g.restore();
    // the button: green and glowing when on, with a light above it
    const bx = x1 - 34, by = fy - 4, br = 15;
    g.save(); if (hot || on) { g.shadowColor = on ? '#3fe08a' : '#ffd257'; g.shadowBlur = 14; }
    g.fillStyle = on ? '#2fbf71' : (D ? '#c9d1de' : '#f4f6f9'); circ(g, bx, by, br); g.restore();
    g.save(); g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.2; g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = on ? '#ffffff' : '#2b2f38'; g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath(); g.arc(bx, by + 1, 7, -Math.PI / 2 + 0.75, Math.PI * 1.5 - 0.75); g.stroke(); g.beginPath(); g.moveTo(bx, by - 8); g.lineTo(bx, by - 1); g.stroke(); g.restore();
    text(g, on ? 'ON' : 'OFF', bx, by + br + 10, '#ffffff', 11, 700, 'center', 'middle');
    g.restore();
    GD.fitting(g, p, x0 - 3, bot - 24, 10, 10);
    return { x: bx, y: by, r: br };
  }

  // ---------- one experiment ----------
  function rig(kind) {
    const fill = kind === 'A' || kind === 'C', vac = kind === 'E', hot = kind === 'B' || kind === 'D', ball = !(kind === 'A' || kind === 'B');
    const st = GD.state();
    const newBar = (fx, fy, col) => { const a = Math.random() * Math.PI * 2; return { fx: fx == null ? 0.5 : fx, fy: fy == null ? 0.5 : fy, dx: Math.cos(a), dy: Math.sin(a), col: col || GD.GAS.gas.col }; };
    const bars = (fx, fy, col) => Array.from({ length: K3 }, (_, i) => newBar(fx == null ? 0.2 + 0.3 * i : fx, fy == null ? 0.3 + 0.2 * i : fy, col));
    const S = { n: 4, nAir: 12, T: 200, knob: 0, hp: vac ? 1 : 0, ready: fill, bar: fill ? bars() : [], trans: [], puffs: [],
      goal: null, auto: false, drag: null, grab: 0, hint: 1, hover: '', ventT: 0, vent: 0, valve: false, motor: false, pumpT: 0, fan: 0, pw: null, r: null, rv: 0, needle: null, nv: 0, kn: null, air: [] };
    const count = tag => S.trans.filter(q => q.tag === tag).length;
    const model = () => {
      if (kind === 'A') return { P: S.n / 4, V: 1, T: 200, n: S.n };
      if (kind === 'B') return { P: S.T / 200, V: 1, T: S.T, n: 4 };
      if (kind === 'C') return { P: 1, V: S.n / 4, T: 200, n: S.n };
      if (kind === 'D') return { P: 1, V: S.T / 200, T: S.T, n: 4 };
      return { P: S.nAir / 12, V: 12 / S.nAir, T: 200, n: 4 };
    };
    const level = () => fill ? (S.n - 4) / 4 : hot ? (S.T - 200) / 200 : 12 / S.nAir - 1;
    const rTarget = () => 56 * Math.sqrt(model().V);

    // ----- the layout -----
    const PX = vac ? 668 : 640, ports = pumpPorts(PX);
    const FX = 330, FR = kind === 'A' ? 90 : 86, PLY = FLOOR - 46;                    // flask; hot plate top
    const FCY = kind === 'A' ? FLOOR - 8 - FR : PLY - 3 - FR, NECK = kind === 'A' ? 50 : 46, FTOP = FCY - FR - NECK;
    const LINE = kind === 'A' ? FTOP - 22 : FTOP - 16;                               // the sensor line's height
    const BX = vac ? 280 : 300, NY = kind === 'C' ? FLOOR - 72 : kind === 'D' ? PLY - 26 : FLOOR - 17;   // balloon: where its neck lip ends
    const bal = () => ({ cx: BX, cy: NY - 14 - 1.08 * S.r, r: S.r });
    const JAR = { cx: 280, w: 336, base: FLOOR - 16, top: 34 };
    const EP = { x0: 618, x1: 740, top: FLOOR - 86 };                                 // E's electric pump
    const EXH = [EP.x1 - 21, EP.top - 18];                                            // its exhaust
    const SX = FX - 210, SW = 124, TSX = 470, TSW = 120;                              // the P sensor; B's T sensor
    let hosePts = [], inPath = null, ventPath = null, outPath = null, airIn = null;
    if (kind === 'A') {
      hosePts = spline([[FX + 88, LINE], [FX + 150, LINE + 4], [505, 150], [528, FLOOR - 70], [560, FLOOR - 26], ports.hose]);
      inPath = () => path(hosePts.slice().reverse().concat([[FX + 9, LINE], [FX + 9, FTOP + 26], [FX + 4, FCY - FR + 16]]));
      ventPath = () => path([[FX + 4, FCY - FR + 16], [FX + 9, FTOP + 26], [FX + 9, LINE], [FX + 76, LINE], [FX + 76, LINE - 30]]);
    } else if (kind === 'C') {
      hosePts = spline([[BX, NY + 34], [BX, NY + 48], [BX + 60, FLOOR - 14], [470, FLOOR - 12], [560, FLOOR - 14], ports.hose]);
      inPath = () => { const b = bal(); return path(hosePts.slice().reverse().concat([[BX, NY - 4], [BX, b.cy + b.r * 0.85]])); };
      ventPath = () => { const b = bal(); return path([[BX, b.cy + b.r * 0.85], [BX, NY + 10], [BX + 24, NY + 10], [BX + 24, NY - 22]]); };
    } else if (vac) {
      hosePts = spline([[482, FLOOR - 8], [540, FLOOR - 8], [580, FLOOR - 9], [600, FLOOR - 26], [EP.x0 - 6, FLOOR - 28]]);
      outPath = path([[430, JAR.base - 8], [430, FLOOR - 8], [482, FLOOR - 8]].concat(hosePts));
      airIn = path([[58, FLOOR - 44], [80, FLOOR - 8], [150, FLOOR - 8], [150, JAR.base - 10]]);
    }
    // the valve the students click to undo: A's release valve on the line, C's on the nozzle, E's air valve on the plate
    const VALVE = kind === 'A' ? { x: FX + 76, y: LINE, lab: 'release valve', lx: FX + 76, ly: LINE + 26, al: 'center' }
      : kind === 'C' ? { x: BX + 22, y: NY + 14, lab: 'release valve', lx: BX + 42, ly: NY + 18, al: 'left' }
      : vac ? { x: 80, y: FLOOR - 8, lab: 'air valve', lx: 66, ly: FLOOR - 58, al: 'center' } : null;
    const ROOM = { x: 24, y: 18, w: 500, h: FLOOR - 36 };
    const JAIR = { x: JAR.cx - JAR.w / 2 + 6, y: JAR.top + 6, w: JAR.w - 12, h: JAR.base - JAR.top - 16 };
    function airInit(nMax, box, seed) {
      const L = [];
      for (let i = 0; i < nMax; i++) { const a = rnd(i, seed) * Math.PI * 2; L.push({ x: box.x + 8 + rnd(i, seed + 1) * (box.w - 16), y: box.y + 8 + rnd(i, seed + 2) * (box.h - 16), dx: Math.cos(a), dy: Math.sin(a), z: rnd(i, seed + 3), sf: 0.7 + rnd(i, seed + 4) * 0.6, on: true }); }
      return L;
    }
    if (kind === 'C' || kind === 'D') S.air = airInit(48, ROOM, 211);
    if (vac) S.air = airInit(12 * K3, JAIR, 223);
    // the room's air (C, D) or the air left in the chamber (E): straight lines, off the walls, off the balloon
    function airMove(dt, n, box, avoid, dome, enter) {
      const r = AR;
      S.air.forEach((q, i) => {
        if (i >= n) { q.on = false; return; }
        if (!q.on) { q.on = true; if (enter) { q.x = enter[0]; q.y = enter[1]; q.dy = -Math.abs(q.dy); } }
        const v = 95 * q.sf; q.x += q.dx * v * dt; q.y += q.dy * v * dt;
        if (q.x < box.x + r) { q.x = box.x + r; q.dx = Math.abs(q.dx); } if (q.x > box.x + box.w - r) { q.x = box.x + box.w - r; q.dx = -Math.abs(q.dx); }
        if (q.y < box.y + r) { q.y = box.y + r; q.dy = Math.abs(q.dy); } if (q.y > box.y + box.h - r) { q.y = box.y + box.h - r; q.dy = -Math.abs(q.dy); }
        if (dome && q.y < dome.y) {
          const ex = (q.x - dome.x) / dome.rx, ey = (q.y - dome.y) / dome.ry, d = Math.hypot(ex, ey);
          if (d > 1) {
            let ux = ex / dome.rx, uy = ey / dome.ry; const nn = Math.hypot(ux, uy); ux /= nn; uy /= nn;
            const vn = q.dx * ux + q.dy * uy; if (vn > 0) { q.dx -= 2 * vn * ux; q.dy -= 2 * vn * uy; }
            q.x = dome.x + ex / d * dome.rx * 0.995; q.y = dome.y + ey / d * dome.ry * 0.995;
          }
        }
        if (avoid) {
          const ex = q.x - avoid.cx, ey = q.y - avoid.cy, d = Math.hypot(ex, ey) || 1, lim = avoid.R + r + 2;
          if (d < lim) {
            const nx = ex / d, ny = ey / d, vn = q.dx * nx + q.dy * ny;
            if (vn < 0) { q.dx -= 2 * vn * nx; q.dy -= 2 * vn * ny; st.hits.push({ x: avoid.cx + nx * (avoid.R + 2), y: avoid.cy + ny * (avoid.R + 2), nx, ny, t: st.clock, v, out: true }); }
            q.x = avoid.cx + nx * lim; q.y = avoid.cy + ny * lim;
          }
        }
      });
    }
    function airDraw(g, p, n) {
      S.air.slice(0, n).sort((a, b) => a.z - b.z).forEach(q => { g.save(); g.globalAlpha *= 0.45 + 0.45 * q.z; GD.sphere(g, p, q.x, q.y, AR * (0.75 + 0.25 * q.z), p.room, ''); g.restore(); });
    }
    const puff = (x, y, vx, vy, col) => S.puffs.push({ x, y, vx, vy, age: 0, col });

    // ----- the rig at work -----
    function strokes() {
      if (fill) {
        if (S.ready && S.hp > 0.9) {
          S.ready = false; S.bar.splice(0);
          S.trans.push({ c: inPath(), u: 0, tag: 'in', col: GD.GAS.gas.col, done: () => { S.n = Math.min(12, S.n + 1); } });
        } else if (!S.ready && S.hp < 0.1 && S.n + count('in') + 1 <= 12) { S.ready = true; S.bar.push(...bars(null, 0.85)); }
      }
    }
    function autoStep(dt) {
      if (fill) {
        const need = S.goal - (S.n + count('in')), v = 2.4 * dt;
        S.hp = need > 0 && S.ready ? Math.min(1, S.hp + v) : Math.max(0, S.hp - v);
        if (need < 0) {   // too much gas: the valve lets some out, one particle at a time
          S.ventT -= dt;
          if (S.ventT <= 0) { S.ventT = 0.3; S.n--; S.vent = 0.5; const c = ventPath(), e = c.pts[c.pts.length - 1]; S.trans.push({ c, u: 0, tag: 'vent', col: GD.GAS.gas.col, done: () => { for (let i = 0; i < K3; i++) puff(e[0] + (i - 1) * 4, e[1], 10 * (i - 1), -40 - i * 8, GD.GAS.gas.col); } }); }
        }
        if (need === 0 && S.hp === 0 && !count('in') && !count('vent')) S.auto = false;
      } else if (vac) {   // the motor runs down to the goal; the air valve lets air back in up to it
        S.motor = S.nAir > S.goal;
        if (S.nAir + count('airin') < S.goal) {
          S.ventT -= dt;
          if (S.ventT <= 0) { S.ventT = 0.3; S.vent = 0.5; S.trans.push({ c: airIn, u: 0, tag: 'airin', col: pal().room, done: () => { S.nAir = Math.min(12, S.nAir + 1); } }); }
        }
        if (S.nAir === S.goal && !count('airin')) { S.motor = false; S.auto = false; }
      } else if (hot) {
        const d = S.goal - S.knob; S.knob += clamp(d, -0.7 * dt, 0.7 * dt);
        if (Math.abs(S.goal - S.knob) < 1e-9 && S.T === 200 + 400 * S.knob) S.auto = false;
      }
    }
    // an open valve: gas out of the flask or balloon (A, C), or room air back into the chamber (E), one stroke at a time
    function valveStep(dt) {
      if (!S.valve) return;
      S.ventT -= dt;
      if (fill) {
        if (S.n > 4 && S.ventT <= 0) {
          S.ventT = 0.3; S.n--; const c = ventPath(), e = c.pts[c.pts.length - 1];
          S.trans.push({ c, u: 0, tag: 'vent', col: GD.GAS.gas.col, done: () => { for (let i = 0; i < K3; i++) puff(e[0] + (i - 1) * 4, e[1], 10 * (i - 1), -40 - i * 8, GD.GAS.gas.col); } });
        }
        if (S.n <= 4 && !count('vent')) S.valve = false;
      } else if (vac) {
        if (S.nAir + count('airin') < 12 && S.ventT <= 0) {
          S.ventT = 0.3; S.trans.push({ c: airIn, u: 0, tag: 'airin', col: pal().room, done: () => { S.nAir = Math.min(12, S.nAir + 1); } });
        }
        if (S.nAir >= 12 && !count('airin')) S.valve = false;
      }
    }
    // E's electric pump: while it runs, four particles of air leave the chamber at a time, down to 16 (0.33 atm)
    function motorStep(dt) {
      S.fan += (S.motor ? 26 : 0) * dt;
      if (!vac || !S.motor) return;
      S.pumpT -= dt;
      if (S.pumpT <= 0 && S.nAir > 4) {
        S.pumpT = 0.55; S.nAir--;
        S.trans.push({ c: outPath, u: 0, tag: 'out', col: pal().room, done: () => { for (let i = 0; i < K3; i++) puff(EXH[0] + (i - 1.5) * 3, EXH[1], 18 * (i - 1.5), -50 - i * 8, pal().room); } });
      }
    }
    function step(dt) {
      st.clock += dt;
      if (S.auto && S.goal != null) autoStep(dt);
      valveStep(dt);
      motorStep(dt);
      strokes();
      S.trans = S.trans.filter(q => { q.u += SPEED * dt / q.c.L; if (q.u - (K3 - 1) * GAP / q.c.L >= 1) { q.done(); return false; } return true; });
      S.puffs = S.puffs.filter(q => { q.age += dt; q.x += q.vx * dt; q.y += q.vy * dt; return q.age < 0.9; });
      S.vent = Math.max(0, S.vent - dt);
      if (hot) { const Ts = 200 + 400 * S.knob; S.T += (Ts - S.T) * (1 - Math.exp(-dt / 0.8)); if (Math.abs(Ts - S.T) < 0.4) S.T = Ts; }
      if (ball) { const rt = rTarget(); if (S.r == null) S.r = rt; S.rv += (70 * (rt - S.r) - 9 * S.rv) * dt; S.r += S.rv * dt; }
      // the sensor's reading eases to the pressure
      const P = model().P; if (S.needle == null) S.needle = P; S.needle += (P - S.needle) * (1 - Math.exp(-dt / 0.12)); if (Math.abs(P - S.needle) < 1e-4) S.needle = P;
      S.bar.forEach(b => {
        b.fx += b.dx * dt * 1.8; b.fy += b.dy * dt * 2.6;
        if (b.fx < 0) { b.fx = 0; b.dx = Math.abs(b.dx); } if (b.fx > 1) { b.fx = 1; b.dx = -Math.abs(b.dx); }
        if (b.fy < 0) { b.fy = 0; b.dy = Math.abs(b.dy); } if (b.fy > 1) { b.fy = 1; b.dy = -Math.abs(b.dy); }
      });
    }

    // ----- drawing -----
    function gas(g, p, shape, dt, enter) {
      const G = GD.group(st, 'g', 'gas', 12 * K3, shape, 81 + kind.charCodeAt(0), 8), n = (fill ? S.n : 4) * K3;
      GD.move(st, G, shape, dt, n, { T: model().T, r: 8, hits: true, base: 105, enter });
      GD.drawParticles(g, p, G, n, { r: 8 });
      g.save(); st.hits = st.hits.filter(h => st.clock - h.t < 0.3); GD.drawHits(g, p, st, { hard: hot }); g.restore();
    }
    function transits(g, p) {
      S.trans.forEach(q => { for (let i = 0; i < K3; i++) { const u = q.u - i * GAP / q.c.L; if (u < 0 || u > 1) continue; const [x, y] = along(q.c, u); GD.sphere(g, p, x, y, PR, q.col, ''); } });
      S.puffs.forEach(q => { g.save(); g.globalAlpha *= 1 - q.age / 0.9; GD.sphere(g, p, q.x, q.y, PR * (1 + q.age * 0.4), q.col, ''); g.restore(); });
    }
    function rigidFlask(g, p, dt, warm) {
      const f = flask(g, p, FX, FCY, FR, NECK, shape => gas(g, p, shape, dt, kind === 'A' ? { x: FX + 4, y: FCY - FR + 16, dx: 0, dy: 1 } : null), warm);
      if (kind === 'B') block(g, p, FX, PLY, FR * 1.6, (S.T - 200) / 400);
      // the line from the cap to the pressure sensor; A's line to the pump
      tube(g, p, [[SX + SW - 2, LINE], [FX - 9, LINE], [FX - 9, FTOP - 8]], 7);
      if (kind === 'A') { tube(g, p, [[FX + 9, FTOP - 8], [FX + 9, LINE], [FX + 66, LINE]], 7); tube(g, p, [[FX + 86, LINE]].concat(hosePts.slice(1)), 13); }
      GD.screwCap(g, p, FX, FTOP, f.nw, [-9, 9]);
      if (kind === 'A') GD.stopcock(g, p, FX + 76, LINE, S.vent > 0 || S.valve ? 1 : 0);
      if (kind === 'B') {   // the temperature probe through the cap, its cable to the T sensor
        GD.probe(g, p, FX + 9, FTOP - 6, FCY + 26, [[FX + 9, LINE - 34], [TSX + TSW / 2, LINE - 34], [TSX + TSW / 2, LINE - 20]]);
        GD.sensor(g, p, TSX, LINE - 20, TSW, 40, Math.round(S.T) + ' K', 'T');
      }
      GD.sensor(g, p, SX, LINE - 20, SW, 40, S.needle.toFixed(2) + ' atm', 'P');
    }
    function draw(g, W, H, t, dt) {
      dt = clamp(dt || 0, 0, 0.05); step(dt);
      const p = pal(); g.fillStyle = p.stage; g.fillRect(0, 0, W, H);
      bench(g, p, W);
      const m = model(), heat = hot ? S.knob : 0;
      if (kind === 'A') { rigidFlask(g, p, dt, 0); ring(g, p, FX, 84); }
      if (kind === 'B') {
        S.kn = plate(g, p, FX, PLY, 250, heat, S.knob, S.hover === 'knob' || S.drag === 'knob');
        shimmer(g, FX - 120, FX + 120, PLY, 150, heat, t);
        rigidFlask(g, p, dt, (S.T - 200) / 400);
      }
      if (kind === 'C' || kind === 'D') {
        const b = bal();
        airMove(dt, S.air.length, ROOM, { cx: b.cx, cy: b.cy - b.r * 0.02, R: b.r * 0.97 });
        if (kind === 'D') S.kn = plate(g, p, BX, PLY, 250, heat, S.knob, S.hover === 'knob' || S.drag === 'knob');   // the hot plate
        airDraw(g, p, S.air.length);
        if (kind === 'C') {   // the hose and the nozzle the balloon's neck is stretched over
          tube(g, p, hosePts, 13);
          g.save(); rrect(g, BX - 6, NY - 8, 12, 42, 3); g.fillStyle = GD.KIT(p).fit; g.fill(); g.strokeStyle = GD.KIT(p).fitDk; g.lineWidth = 1; g.stroke(); g.restore();
        }
        latex(g, p, b.cx, b.cy, b.r, (b.r - 56) / 44, shape => gas(g, p, shape, dt, kind === 'C' ? { x: BX, y: shape.cy + shape.R - 10, dx: 0, dy: -1 } : null));
        if (kind === 'C') {
          GD.stopcock(g, p, BX + 22, NY + 14, S.vent > 0 || S.valve ? 1 : 0);
          holder(g, p, 112, 120, NY + 22, BX, 12);
        } else holder(g, p, 112, 120, NY - 3, BX, 16);
        if (kind === 'D') {
          shimmer(g, BX - 120, BX + 120, PLY, 170, heat, t);
          // the infrared thermometer, its red dot on the side of the balloon nearest it
          const gx = 556, gy = 176, cy = b.cy - b.r * 0.05, d = Math.hypot(gx - b.cx, gy - cy) || 1;
          irGun(g, p, gx, gy, Math.round(S.T) + ' K', [b.cx + (gx - b.cx) / d * b.r * 0.98, cy + (gy - cy) / d * b.r * 0.98]);
        }
      }
      if (vac) {
        const b = bal();
        shadow(g, p, JAR.cx, JAR.w + 80, FLOOR + 1);
        g.save(); rrect(g, JAR.cx - 192, FLOOR - 16, 384, 17, 4); g.fillStyle = metal(g, p, 0, FLOOR - 16, 0, FLOOR + 1); g.fill();
        g.strokeStyle = p.dark ? 'rgba(160,200,255,0.35)' : 'rgba(29,36,51,0.45)'; g.lineWidth = 1; g.stroke();
        g.fillStyle = p.dark ? '#05080f' : '#2b2f38'; g.fillRect(JAR.cx - JAR.w / 2 - 10, FLOOR - 17, JAR.w + 20, 3); g.restore();
        tube(g, p, [[60, FLOOR - 44], [72, FLOOR - 20], [JAR.cx - 192, FLOOR - 8]], 9);
        GD.stopcock(g, p, 80, FLOOR - 8, S.vent > 0 || S.valve ? 1 : 0);
        tube(g, p, hosePts, 13);
        GD.fitting(g, p, JAR.cx + 197, FLOOR - 8, 14, 9);
        S.pw = ePump(g, p, EP.x0, EP.x1, EP.top, S.motor, S.fan, t, S.hover === 'power');
        // the pressure sensor on the line
        GD.cleanTube(g, p, [[540, FLOOR - 8], [540, 270]], 7); GD.fitting(g, p, 540, FLOOR - 8, 12, 9);
        GD.sensor(g, p, 480, 232, 120, 40, S.needle.toFixed(2) + ' atm', 'P');
        airMove(dt, S.nAir * K3, JAIR, { cx: b.cx, cy: b.cy - b.r * 0.02, R: b.r * 0.97 }, null, [150, JAR.base - 12]);
        chamber(g, p, JAR.cx, JAR.w, JAR.base, JAR.top, () => {
          airDraw(g, p, S.nAir * K3);
          latex(g, p, b.cx, b.cy, b.r, (b.r - 56) / 44, shape => gas(g, p, shape, dt, null));
        });
      }
      if (fill) {
        const G = pump(g, p, PX, S.hp, S.bar, { hot: S.hover === 'handle' || S.drag === 'handle' });
        nudge(g, p, PX + 72, G.handleY, t, S.hint);
      }
      if (vac && S.pw && S.hint > 0.01) {   // "press this": a ring that pulses round the button until it is first used
        const k = 0.5 + 0.5 * Math.sin(t * 4);
        g.save(); g.globalAlpha *= S.hint * (0.5 + 0.5 * k); g.strokeStyle = p.accent; g.lineWidth = 3; g.beginPath(); g.arc(S.pw.x, S.pw.y, S.pw.r + 6 + 3 * k, 0, Math.PI * 2); g.stroke(); g.restore();
      }
      if (hot && S.kn) turnNudge(g, p, S.kn.x, S.kn.y, S.kn.r + 14, t, S.hint);
      if (VALVE) {   // the valve's name, and a glow when the pointer is on it or it is open
        if (S.hover === 'valve' || S.valve) { g.save(); g.strokeStyle = '#ffd257'; g.globalAlpha *= S.valve ? 0.6 + 0.4 * Math.sin(t * 6) : 0.9; g.lineWidth = 3; g.shadowColor = '#ffd257'; g.shadowBlur = 10; g.beginPath(); g.arc(VALVE.x, VALVE.y - 3, 17, 0, Math.PI * 2); g.stroke(); g.restore(); }
        text(g, VALVE.lab, VALVE.lx, VALVE.ly, p.dim, 12, 600, VALVE.al);
      }
      transits(g, p);
      if (kind === 'A' || kind === 'B') text(g, 'outside: 1 atm', 24, 28, p.dim, 13, 600, 'left');
      if (!api.tiles) return;
      // the four variables
      const vfmt = V => Math.abs(V - Math.round(V)) < 0.005 ? Math.round(V) + (Math.round(V) === 1 ? ' unit' : ' units') : V.toFixed(2) + ' units';
      const stOf = { A: ['dep', 'lock', 'lock', 'ind'], B: ['dep', 'lock', 'ind', 'lock'], C: ['lock', 'dep', 'lock', 'ind'], D: ['lock', 'dep', 'ind', 'lock'], E: ['ind', 'dep', 'lock', 'lock'] }[kind];
      GD.tiles(g, p, 20, BY + 32, W - 40, 66, [
        { sym: 'P', name: vac ? 'pressure' : 'pressure inside', val: m.P.toFixed(2) + ' atm', st: stOf[0], dir: 1, f: m.P / (vac ? 1.3 : 3.5) },
        { sym: 'V', name: 'volume', val: vfmt(m.V), st: stOf[1], dir: 1, f: m.V / 3.5 },
        { sym: 'T', name: 'temperature', val: Math.round(m.T) + ' K', st: stOf[2], f: m.T / 700 },
        { sym: 'n', name: 'amount', val: m.n * K3 + ' particles', st: stOf[3], f: m.n / 14 }
      ], t);
    }

    // ----- the students' hands -----
    function what(x, y) {
      if (vac && x > EP.x0 - 6 && x < EP.x1 + 6 && y > EP.top - 20 && y < FLOOR) return 'power';
      if (fill) {
        const G = pumpGeo(PX, S.hp);
        if (Math.abs(x - PX) < 62 && Math.abs(y - G.handleY) < 22) return 'handle';
        if (Math.abs(x - PX) < PUMP.bw / 2 + 12 && y > PUMP.bTop - 12 && y < FLOOR) return 'barrel';
      }
      if (hot && S.kn && Math.hypot(x - S.kn.x, y - S.kn.y) < S.kn.r + 16) return 'knob';
      if (VALVE && Math.hypot(x - VALVE.x, y - VALVE.y + 3) < 22) return 'valve';
      return '';
    }
    function knobTo(x, y, fresh) {
      let rel = Math.atan2(y - S.kn.y, x - S.kn.x) * 180 / Math.PI + 90;
      if (rel > 180) rel -= 360;
      const v = clamp((rel + 135) / 270, 0, 1);
      if (fresh || Math.abs(v - S.knob) < 0.6) S.knob = v;   // no jump across the gap at the bottom
    }
    const api = {
      kind, S, model, level,
      tiles: false,   // the four variable tiles under the bench
      draw,
      // pointer down: grab the handle or the knob, or click the pump for one stroke. Returns true if it took the pointer.
      down(x, y) {
        const w = what(x, y); if (!w) return false;
        S.hint = 0;
        if (w === 'valve') { S.valve = !S.valve; S.auto = false; S.goal = null; S.ventT = 0; if (S.valve) S.motor = false; return true; }
        S.valve = false;   // using the pump closes the valve
        if (w === 'power') { S.motor = !S.motor; S.auto = false; S.goal = null; S.pumpT = 0.2; return true; }
        if (w === 'handle') { S.drag = 'handle'; S.grab = y - pumpGeo(PX, S.hp).handleY; S.auto = false; S.goal = null; }
        else if (w === 'barrel') { S.goal = fill ? Math.min(12, S.n + count('in') + 1) : Math.max(4, S.nAir - 1); S.auto = true; }
        else { S.drag = 'knob'; S.auto = false; S.goal = null; knobTo(x, y, true); }
        return true;
      },
      move(x, y) {
        if (S.drag === 'handle') S.hp = clamp((y - S.grab - (PUMP.bTop + 12 - PUMP.rod)) / PUMP.travel, 0, 1);
        else if (S.drag === 'knob') knobTo(x, y);
        else S.hover = what(x, y);
        return S.drag ? 'grabbing' : S.hover === 'barrel' || S.hover === 'valve' || S.hover === 'power' ? 'pointer' : S.hover ? 'grab' : 'default';
      },
      up() { S.drag = null; },
      leave() { if (!S.drag) S.hover = ''; },
      // Next step and the slider: the rig runs its own pump or knob to the reading
      goTo(k) { k = clamp(Math.round(k), 0, 2); api.setValue(fill ? 4 + 4 * k : hot ? 200 + 200 * k : [0, 6, 8][k]); },
      setValue(v) {
        S.goal = fill ? clamp(Math.round(v), 4, 12) : hot ? clamp((v - 200) / 400, 0, 1) : 12 - clamp(Math.round(v), 0, 8);
        S.auto = true; S.drag = null;
      },
      // the slider's position: particles (A, C), the knob's temperature (B, D), air taken out of the jar (E)
      value() { return fill ? (S.auto ? S.goal : S.n) : hot ? 200 + 400 * (S.auto ? S.goal : S.knob) : 12 - (S.auto ? S.goal : S.nAir); },
      readout() { return fill ? S.n * K3 + ' particles' : hot ? Math.round(S.T) + ' K' : (S.nAir / 12).toFixed(2) + ' atm'; },
      range: fill ? { min: 4, max: 12, step: 1 } : hot ? { min: 200, max: 600, step: 10 } : { min: 0, max: 8, step: 1 },
      get busy() { return S.auto; },
      // jump straight to a reading (the Name the variables picture)
      set(k) {
        k = clamp(Math.round(k), 0, 2);
        S.n = 4 + 4 * k; S.knob = k / 2; S.T = 200 + 200 * k; S.nAir = [12, 6, 4][k];
        S.trans = []; S.puffs = []; S.auto = false; S.goal = null; S.valve = false; S.motor = false; S.pumpT = 0; S.hp = vac ? 1 : 0; S.ready = fill; S.bar = fill ? bars() : []; S.hint = 0;
        S.r = ball ? rTarget() : null; S.rv = 0; S.needle = model().P; S.nv = 0;
      },
      aria() {
        const m = model(), v = (m.V % 1 ? m.V.toFixed(2) : m.V) + (m.V === 1 ? ' unit' : ' units');
        const say = {
          A: 'A rigid round-bottom flask on a silicone ring, with a digital pressure sensor on its screw cap, joined by a clear hose to a hand pump. Each push of the pump handle sends four more particles into the flask. A release valve on the line lets gas back out until the pressure inside is 1 atm again.',
          B: 'The rigid flask in a heating block on a hot plate, with a digital pressure sensor and a temperature probe in its screw cap. Turning the hot plate knob up heats the gas, and turning it back down cools it.',
          C: 'A balloon on a nozzle, joined by a clear hose to a hand pump. Each push of the pump handle sends four more particles into the balloon. A release valve on the nozzle lets gas back out. Air particles from the room bounce off the outside of the balloon.',
          D: 'A balloon held above a hot plate, with an infrared thermometer on a stand aimed at it, its red dot on the balloon. Turning the hot plate knob up heats the gas in the balloon, and turning it back down cools it. Air particles from the room bounce off the outside of the balloon.',
          E: 'A balloon inside a clear vacuum chamber on a base plate, joined by a hose to an electric vacuum pump with an on / off button, and a digital pressure sensor. While the pump runs, it pulls the air out of the chamber four particles at a time, down to 0.33 atm. An air valve on the base plate lets the room air back in.'
        }[kind];
        return say + ' Now: pressure ' + m.P.toFixed(2) + ' atm, volume ' + v + ', temperature ' + Math.round(m.T) + ' K, ' + m.n * K3 + ' particles of gas.';
      }
    };
    api.set(0);
    S.hint = 1;
    return api;
  }

  // ---------- Part 5.2 around the experiments (teacher, 2026-12-08) ----------
  // the five experiments: a short name and each variable's part (P, V, T, n): ind independent, dep dependent, lock controlled
  const FIVE = [
    ['A', 'A: add gas, rigid flask', ['dep', 'lock', 'lock', 'ind']],
    ['B', 'B: heat, rigid flask', ['dep', 'lock', 'ind', 'lock']],
    ['C', 'C: add gas, balloon', ['lock', 'dep', 'lock', 'ind']],
    ['D', 'D: heat, balloon', ['lock', 'dep', 'ind', 'lock']],
    ['E', 'E: lower the outside pressure', ['ind', 'dep', 'lock', 'lock']]
  ];
  const WORD = { ind: 'independent', dep: 'dependent', lock: 'controlled' };
  // before the experiments: the table the students copy and fill in (760 × TASK_H)
  const TASK_H = 340;
  function taskScene(g, W, H) {
    const p = GD.pal(), D = p.dark, cols = [200, 130, 130, 140, 120], x0 = (W - cols.reduce((a, b) => a + b)) / 2, y0 = 14, hh = 36, rh = 56;
    g.fillStyle = p.stage; g.fillRect(0, 0, W, H);
    const xs = cols.reduce((a, c) => (a.push(a[a.length - 1] + c), a), [x0]), y1 = y0 + hh + rh * FIVE.length;
    g.save(); g.fillStyle = D ? '#16203a' : '#eef1f6'; rrect(g, x0, y0, xs[xs.length - 1] - x0, hh, 8); g.fill(); g.restore();
    ['Experiment', 'Independent', 'Dependent', 'Controlled', 'Graph'].forEach((s2, i) => text(g, s2, xs[i] + (i ? cols[i] / 2 : 14), y0 + hh / 2, p.ink, 15, 700, i ? 'center' : 'left', 'middle'));
    g.save(); g.strokeStyle = D ? '#2a3554' : '#c9d0db'; g.lineWidth = 1.2;
    for (let r = 0; r <= FIVE.length; r++) { const y = y0 + hh + r * rh; g.beginPath(); g.moveTo(x0, y); g.lineTo(xs[xs.length - 1], y); g.stroke(); }
    xs.slice(1, -1).forEach(x => { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); });
    g.restore();
    FIVE.forEach((e, r) => {
      const y = y0 + hh + r * rh, [L, ...rest] = e[1].split(': ');
      text(g, L, xs[0] + 14, y + rh / 2, p.accent, 17, 700, 'left', 'middle');
      text(g, rest.join(': '), xs[0] + 34, y + rh / 2, p.ink, 13, 600, 'left', 'middle');
      // blank axes to sketch on
      const ax = xs[4] + 34, ay = y + rh - 10, aw = 64, ah = rh - 20;
      g.save(); g.strokeStyle = p.dim; g.fillStyle = p.dim; g.lineWidth = 1.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(ax, ay - ah); g.lineTo(ax, ay); g.lineTo(ax + aw, ay); g.stroke();
      g.beginPath(); g.moveTo(ax, ay - ah - 4); g.lineTo(ax - 3.5, ay - ah + 2); g.lineTo(ax + 3.5, ay - ah + 2); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(ax + aw + 4, ay); g.lineTo(ax + aw - 2, ay - 3.5); g.lineTo(ax + aw - 2, ay + 3.5); g.closePath(); g.fill(); g.restore();
    });
  }
  // after the experiments: the five rigs, small, each running back and forth on its own, with its variables named
  // (760 × SUM_H; the rigs are the real ones, cropped and scaled, tiles off)
  const SUM_H = 454;
  function summary() {
    const runs = FIVE.map((e, i) => { const R = rig(e[0]); R.S.hint = 0; return { R, e, to: 2, hold: 0.8 + i * 0.45 }; });
    const cw = (760 - 24 - 20) / 3, ch = 212, SX = 20, SY = 14, SW = 720, SH = 350, k = (cw - 12) / SW, ih = SH * k;
    return function draw(g, W, H, t, dt) {
      dt = clamp(dt || 0, 0, 0.05);
      const p = GD.pal(), D = p.dark;
      g.fillStyle = p.stage; g.fillRect(0, 0, W, H);
      runs.forEach((o, i) => {
        // back and forth: to the last reading, hold, back to the start, hold
        if (!o.R.busy) { o.hold -= dt; if (o.hold <= 0) { o.R.goTo(o.to); o.to = 2 - o.to; o.hold = 1.6; } }
        const row = i < 3 ? 0 : 1, x = row ? (W - 2 * cw - 10) / 2 + (i - 3) * (cw + 10) : 12 + i * (cw + 10), y = 10 + row * (ch + 10);
        g.save(); rrect(g, x, y, cw, ch, 10); g.fillStyle = D ? '#0e1528' : '#fbfcfe'; g.fill(); g.strokeStyle = D ? '#2a3554' : '#d7dce4'; g.lineWidth = 1.2; g.stroke(); g.restore();
        text(g, o.e[1], x + 10, y + 15, p.ink, 13, 700, 'left', 'middle');
        g.save(); rrect(g, x + 6, y + 26, cw - 12, ih, 6); g.clip(); g.translate(x + 6 - SX * k, y + 26 - SY * k); g.scale(k, k);
        o.R.draw(g, 760, H_BARE, t, dt); g.restore();
        // the four tiles, two by two
        const tw = (cw - 12 - 6) / 2, th = 30;
        ['P', 'V', 'T', 'n'].forEach((sym, j) => {
          const st2 = o.e[2][j], c = GD.stateCol(p, st2), lk = st2 === 'lock', tx = x + 6 + (j % 2) * (tw + 6), ty = y + 26 + ih + 8 + Math.floor(j / 2) * (th + 6);
          g.save(); rrect(g, tx, ty, tw, th, 8);
          g.fillStyle = lk ? (D ? '#10172a' : '#f3f5f8') : hexA(c, D ? 0.14 : 0.08); g.fill();
          g.strokeStyle = lk ? (D ? '#2a3554' : '#c9d0db') : c; g.lineWidth = lk ? 1.2 : 2; g.stroke(); g.restore();
          text(g, sym, tx + 11, ty + th / 2 + 0.5, lk ? p.dim : p.ink, 16, 700, 'left', 'middle');
          const ix = tx + 31, iy = ty + th / 2, room = tx + tw - 7 - (ix + 9), fs = Math.min(12, 12 * room / GD.measure(g, WORD[st2], 12, 700));
          if (lk) GD.lockIcon(g, ix, iy + 1, c, 0.75); else if (st2 === 'ind') GD.slideIcon(g, ix, iy - 1, c); else GD.changeIcon(g, ix, iy, c, 1);
          text(g, WORD[st2], ix + 9, iy + 0.5, c, fs, 700, 'left', 'middle');   // the word shrinks to fit its tile
        });
      });
    };
  }

  global.GasLab = { rig, H: H0, H_BARE, pumpGeo, PUMP, FIVE, taskScene, TASK_H, summary, SUM_H, pal, plate, shimmer, turnNudge };
})(window);
