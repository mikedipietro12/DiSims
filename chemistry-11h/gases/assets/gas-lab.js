/* GasLab: the five experiments of Part 5.2 (guide.html) as a lab bench the students work with their own hands.
   Teacher, 2026-12-07: no prediction question on the experiments, just the simulation; a pump the students can pump;
   everything more dynamic, more interactive and more real. Each rig is the picture and its controls in one:
     A  a rigid round-bottom flask with a pressure gauge on its stopper and a hand pump on a clear hose: each push of the
        handle sends one particle down the hose into the flask (4 to 12 particles, 1 to 3 atm)
     B  the same flask on the class hot plate: the students turn the knob and the gas warms toward it (200 to 600 K)
     C  a balloon on a nozzle, filled by the same hand pump (4 to 12 particles, 1 to 3 units)
     D  a balloon held above the hot plate (200 to 600 K, 1 to 3 units)
     E  a balloon in a bell jar; a hand vacuum pump pulls one particle of air out of the jar each time its handle comes
        up (12 to 4 particles of air: 1.00 to 0.33 atm, 1 to 3 units)
   The worksheet's three readings sit at level 0, 1 and 2 (rig.level()). The slider and Next step drive the same rig
   (rig.goTo, rig.setValue): the rig then works its own pump or knob to get there, so every change is seen happening.
   Air in the room is grey and bounces off the balloons (the 1 atm outside); the gas we study is blue.
   Drawn in the GasDraw look (gas-draw.js): its particle engine, spheres and variable tiles; the hand pump and the hot
   plate are in the class balance's family (blue body, orange band). Every rig is 760 × 460 (GasLab.H). */
(function (global) {
  'use strict';
  const GD = global.GasDraw, A = global.AbDraw;
  const { rrect, hexA, shade, clamp, rnd, circ } = A;
  const text = GD.text;
  const H0 = 460, BY = 350, FLOOR = BY - 7;     // the bench's front edge; where things stand on it
  const SPEED = 420;                            // px/s along a hose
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
  function brass(g, p, x, y, w, h) {
    g.save(); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#f1d58a'); gr.addColorStop(0.5, '#c99a3c'); gr.addColorStop(1, '#8a6420');
    rrect(g, x, y, w, h, 1.5); g.fillStyle = gr; g.fill(); g.strokeStyle = p.dark ? '#e8c77a' : '#5e4413'; g.lineWidth = 1; g.stroke(); g.restore();
  }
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

  // ---------- instruments ----------
  // a Bourdon pressure gauge: a chrome bezel, a white face with numbers on the major ticks, a red needle.
  // o: { max, major (divisions), minor (ticks per division), unit, labels, red (where the red band starts) }
  function dial(g, p, cx, cy, r, val, o) {
    const D = p.dark, max = o.max, a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, ang = v => lerp(a0, a1, clamp(v / max, -0.02, 1.03));
    g.save();
    g.fillStyle = D ? 'rgba(0,0,0,0.45)' : 'rgba(29,36,51,0.16)'; circ(g, cx + 2, cy + 3, r + 1);
    let gr = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    gr.addColorStop(0, D ? '#8a98b8' : '#ffffff'); gr.addColorStop(0.5, D ? '#3a4560' : '#a9b2bf'); gr.addColorStop(1, D ? '#6c7a99' : '#e4e8ee');
    g.fillStyle = gr; circ(g, cx, cy, r);
    g.strokeStyle = D ? '#9fb4dd' : '#4d5666'; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    const fr = r - 5; g.fillStyle = D ? '#0f1830' : '#fbfcfd'; circ(g, cx, cy, fr);
    if (o.red != null) { g.strokeStyle = hexA('#e5533d', 0.85); g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, fr - 3.5, ang(o.red), a1); g.stroke(); }
    g.strokeStyle = D ? '#c9d3ea' : '#1d2433'; g.lineCap = 'round';
    const minor = o.minor || 4, all = o.major * minor;
    for (let k = 0; k <= all; k++) {
      const a = ang(max * k / all), big = k % minor === 0, L1 = fr - 2.5, L0 = big ? fr - 9 : fr - 5.5;
      g.lineWidth = big ? 1.6 : 0.9; g.beginPath(); g.moveTo(cx + Math.cos(a) * L0, cy + Math.sin(a) * L0); g.lineTo(cx + Math.cos(a) * L1, cy + Math.sin(a) * L1); g.stroke();
      if (big) { const lab = o.labels ? o.labels[k / minor] : String(max * k / all); text(g, lab, cx + Math.cos(a) * (fr - 17), cy + Math.sin(a) * (fr - 17) + 0.5, p.ink, Math.max(8, Math.round(r * 0.23)), 700, 'center', 'middle'); }
    }
    text(g, o.unit, cx, cy + fr * 0.52, p.dim, Math.max(8, Math.round(r * 0.22)), 700, 'center', 'middle');
    const a = ang(val), nl = fr - 6, q = Math.PI / 2;
    g.fillStyle = '#d63a2a'; g.beginPath(); g.moveTo(cx + Math.cos(a) * nl, cy + Math.sin(a) * nl);
    g.lineTo(cx + Math.cos(a + q) * 2.6, cy + Math.sin(a + q) * 2.6); g.lineTo(cx - Math.cos(a) * 9, cy - Math.sin(a) * 9);
    g.lineTo(cx + Math.cos(a - q) * 2.6, cy + Math.sin(a - q) * 2.6); g.closePath(); g.fill();
    g.fillStyle = D ? '#cfd8f2' : '#2b3140'; circ(g, cx, cy, 4); g.fillStyle = D ? '#0f1830' : '#ffffff'; circ(g, cx - 1, cy - 1, 1.2);
    g.save(); g.beginPath(); g.arc(cx, cy, fr, 0, Math.PI * 2); g.clip();
    gr = g.createLinearGradient(cx - fr, cy - fr, cx + fr * 0.2, cy + fr * 0.2);
    gr.addColorStop(0, 'rgba(255,255,255,' + (D ? 0.16 : 0.6) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx - fr * 0.3, cy - fr * 0.45, fr * 0.9, fr * 0.42, -0.5, 0, Math.PI * 2); g.fill(); g.restore();
    g.restore();
  }
  // a glass thermometer: red liquid up to frac (0 to 1), fine marks, no numbers
  function thermo(g, p, x, top, bot, frac) {
    const D = p.dark;
    g.save(); rrect(g, x - 4, top, 8, bot - top, 4); g.fillStyle = D ? 'rgba(127,180,255,0.14)' : 'rgba(255,255,255,0.9)'; g.fill(); outline(g, p, 1.3); g.stroke(); g.restore();
    g.save(); g.strokeStyle = p.dim; g.lineWidth = 0.8; let k = 0;
    for (let y = bot - 12; y > top + 8; y -= 6, k++) { g.beginPath(); g.moveTo(x + 1.5, y); g.lineTo(x + (k % 5 ? 3.2 : 4.5), y); g.stroke(); }
    g.restore();
    const ly = lerp(bot - 6, top + 8, clamp(frac, 0, 1));
    g.save(); g.fillStyle = '#e5533d'; g.fillRect(x - 1.4, ly, 2.8, bot - ly); circ(g, x, bot + 1, 6); g.fillStyle = 'rgba(255,255,255,0.6)'; circ(g, x - 2, bot - 1, 1.6); g.restore();
    stroke(g, p, 1.3, () => g.arc(x, bot + 1, 6, 0, Math.PI * 2));
  }
  // a valve on a line: brass body, a red lever across the line (closed) or along it (open)
  function valve(g, p, x, y, open) {
    brass(g, p, x - 11, y - 7, 22, 14);
    const a = lerp(-Math.PI / 2, 0, clamp(open, 0, 1));
    g.save(); g.strokeStyle = '#d63a2a'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + Math.cos(a) * 15, y - 7 + Math.sin(a) * 15); g.stroke();
    g.fillStyle = p.dark ? '#cfd8f2' : '#2b3140'; circ(g, x, y - 7, 2.6); g.restore();
  }

  // ---------- the ring stand ----------
  function stand(g, p, x, top, x0, x1) {
    shadow(g, p, (x0 + x1) / 2, x1 - x0 + 20, FLOOR + 1);
    g.save(); rrect(g, x0, FLOOR - 9, x1 - x0, 11, 3);
    const gr = g.createLinearGradient(0, FLOOR - 9, 0, FLOOR + 2); gr.addColorStop(0, p.dark ? '#3b4560' : '#59606d'); gr.addColorStop(1, p.dark ? '#1b2234' : '#2f343d');
    g.fillStyle = gr; g.fill(); g.restore();
    g.save(); g.fillStyle = metal(g, p, x - 4, 0, x + 4, 0); g.fillRect(x - 3.5, top, 7, FLOOR - 9 - top);
    g.strokeStyle = p.dark ? 'rgba(160,200,255,0.4)' : 'rgba(29,36,51,0.45)'; g.lineWidth = 1; g.strokeRect(x - 3.5, top, 7, FLOOR - 9 - top);
    g.fillStyle = p.dark ? '#56637f' : '#c4cbd5'; circ(g, x, top, 3.5); g.restore();
  }
  // a clamp from the rod at rx to an object of width jw centred at jx, at height y
  function clampTo(g, p, rx, y, jx, jw) {
    const dir = jx > rx ? 1 : -1, near = jx - dir * (jw / 2 + 9);
    g.save(); g.fillStyle = metal(g, p, 0, y - 3, 0, y + 3); g.fillRect(Math.min(rx, near), y - 3, Math.abs(near - rx), 6); g.restore();
    g.save(); rrect(g, rx - 9, y - 10, 18, 20, 3); g.fillStyle = p.dark ? '#3b4560' : '#4b525e'; g.fill(); g.restore();
    g.save(); g.fillStyle = p.dark ? '#56637f' : '#7a828f'; rrect(g, rx - dir * 17, y - 3.5, 8, 7, 2); g.fill(); circ(g, rx - dir * 19, y, 4.5); g.restore();
    [-1, 1].forEach(s => {
      const px = jx + s * (jw / 2 + 2.5);
      g.save(); rrect(g, px - 3.5 + s * 4.5, y - 11, 5, 22, 2); g.fillStyle = p.dark ? '#56637f' : '#8a93a3'; g.fill(); g.restore();
      g.save(); rrect(g, px - 3, y - 9, 6, 18, 2); g.fillStyle = '#c79a6a'; g.fill(); g.strokeStyle = 'rgba(80,50,20,0.5)'; g.lineWidth = 0.8; g.stroke(); g.restore();
    });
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
    g.save(); rrect(g, cx - nw / 2 - 4, top - 2, nw + 8, 7, 3); g.fillStyle = hexA(p.glassTint, 0.3); g.fill(); outline(g, p, 1.6); g.stroke(); g.restore();
    g.save(); g.lineCap = 'round'; g.strokeStyle = D ? 'rgba(210,230,255,0.3)' : 'rgba(255,255,255,0.95)';
    g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, R * 0.8, Math.PI * 1.03, Math.PI * 1.3); g.stroke();
    g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, R * 0.8, Math.PI * 1.36, Math.PI * 1.42); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(cx - nw / 2 + 5, top + 10); g.lineTo(cx - nw / 2 + 5, cy - hh - 2); g.stroke();
    g.strokeStyle = D ? 'rgba(0,0,0,0.25)' : 'rgba(29,36,51,0.07)'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R * 0.86, -0.15 * Math.PI, 0.2 * Math.PI); g.stroke();
    g.restore();
    return { shape, top, nw };
  }
  // a red-brown rubber stopper in the neck: y = the top of the neck
  function stopper(g, p, cx, y, nw) {
    const tw = nw + 12, bw = nw - 1, top = y - 11, bot = y + 12;
    g.save(); g.beginPath(); g.moveTo(cx - tw / 2, top); g.lineTo(cx + tw / 2, top); g.lineTo(cx + bw / 2, bot); g.lineTo(cx - bw / 2, bot); g.closePath();
    const gr = g.createLinearGradient(cx - tw / 2, 0, cx + tw / 2, 0); gr.addColorStop(0, '#6e2c22'); gr.addColorStop(0.35, '#b0533f'); gr.addColorStop(1, '#5a221a');
    g.fillStyle = gr; g.fill(); g.strokeStyle = p.dark ? '#d08a78' : '#3a1712'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(cx - tw / 2 + 2, top + 1, tw - 4, 2.5); g.restore();
  }
  // a cork ring under a round flask
  function cork(g, p, cx, w) {
    shadow(g, p, cx, w + 30, FLOOR + 1);
    g.save(); g.translate(cx, FLOOR - 4); g.scale(1, 0.22);
    const gr = g.createRadialGradient(0, -10, w * 0.2, 0, 0, w / 2); gr.addColorStop(0, '#e0b27a'); gr.addColorStop(1, '#9a6a3a');
    g.fillStyle = gr; circ(g, 0, 0, w / 2); g.fillStyle = p.dark ? '#0b1020' : '#c48d55'; circ(g, 0, -4, w * 0.3); g.restore();
  }
  // a bell jar on its vacuum plate: the dome is an ellipse on straight sides
  function bellJar(g, p, cx, w, base, sh, top, inner) {
    const D = p.dark, x0 = cx - w / 2, x1 = cx + w / 2;
    const body = () => { g.moveTo(x0, base); g.lineTo(x0, sh); g.ellipse(cx, sh, w / 2, sh - top, 0, Math.PI, Math.PI * 2); g.lineTo(x1, base); };
    g.save(); g.beginPath(); body(); g.closePath();
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, hexA(p.glassTint, D ? 0.26 : 0.3)); gr.addColorStop(0.12, hexA(p.glassTint, 0.06)); gr.addColorStop(0.85, hexA(p.glassTint, 0.06)); gr.addColorStop(1, hexA(p.glassTint, D ? 0.3 : 0.34));
    g.fillStyle = p.air; g.fill(); g.fillStyle = gr; g.fill(); g.restore();
    if (inner) inner();
    stroke(g, p, 2.4, body);
    g.save(); rrect(g, x0 - 8, base - 8, w + 16, 9, 3); g.fillStyle = hexA(p.glassTint, 0.3); g.fill(); outline(g, p, 1.6); g.stroke(); g.restore();
    g.save(); g.fillStyle = hexA(p.glassTint, 0.35); g.fillRect(cx - 5, top - 12, 10, 13); circ(g, cx, top - 16, 9); g.restore();
    stroke(g, p, 1.6, () => { g.moveTo(cx - 5, top + 1); g.lineTo(cx - 5, top - 9); g.moveTo(cx + 5, top + 1); g.lineTo(cx + 5, top - 9); g.moveTo(cx + 9, top - 16); g.arc(cx, top - 16, 9, 0, Math.PI * 2); });
    g.save(); g.lineCap = 'round'; g.strokeStyle = D ? 'rgba(210,230,255,0.3)' : 'rgba(255,255,255,0.95)';
    g.lineWidth = 7; g.beginPath(); g.moveTo(x0 + 16, base - 22); g.lineTo(x0 + 16, sh); g.ellipse(cx, sh, w / 2 - 16, sh - top - 14, 0, Math.PI, Math.PI * 1.22); g.stroke();
    g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0 + 30, base - 40); g.lineTo(x0 + 30, sh + 20); g.stroke(); g.restore();
  }

  // ---------- the class hot plate, drawn big so the students can turn its knob ----------
  // y = the top of the plate (it stands 46 px tall); heat 0 to 1 sets the glow, knob 0 to 1 the knob. Returns the knob.
  function plate(g, p, cx, y, w, heat, knob, hot) {
    const D = p.dark, C = p.kit, k = clamp(heat, 0, 1), ph = 7, bh = 34, top = y + ph, bot = top + bh, inset = 9, x0 = cx - w / 2, x1 = cx + w / 2, glow = '#ff5a2a';
    shadow(g, p, cx, w + 30, FLOOR + 1);
    g.save(); g.fillStyle = C.foot; rrect(g, x0 + 14, bot - 3, 28, 8, 3); g.fill(); rrect(g, x1 - 42, bot - 3, 28, 8, 3); g.fill(); g.restore();
    const bodyPath = () => { g.beginPath(); g.moveTo(cx, top); g.arcTo(x1 - inset, top, x1, bot, 8); g.arcTo(x1, bot, x0, bot, 6); g.arcTo(x0, bot, x0 + inset, top, 6); g.arcTo(x0 + inset, top, cx, top, 8); g.closePath(); };
    g.save(); bodyPath(); g.fillStyle = C.body; g.fill(); g.clip(); g.fillStyle = C.band; g.fillRect(x0, bot - 8, w, 8);
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x0, top, w, 3); g.restore();
    const my = top + (bh - 8) / 2;
    g.save(); g.fillStyle = k > 0.02 ? A.mix('#ff9a5a', glow, k) : (D ? '#3a2a2a' : '#7d5a5a');
    if (k > 0.02) { g.shadowColor = glow; g.shadowBlur = 6 + 8 * k; } circ(g, x0 + inset + 18, my, 4); g.restore();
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
    bar.forEach(b => GD.sphere(g, p, sp.x + 5 + b.fx * (sp.w - 10), sp.y + 5 + b.fy * Math.max(0, sp.h - 10), 5.2, b.col, ''));
    g.save(); g.fillStyle = metal(g, p, x - 4, 0, x + 4, 0); g.fillRect(x - 4, G.handleY + 6, 8, G.pistonY - G.handleY - 6);
    g.strokeStyle = D ? 'rgba(160,200,255,0.4)' : 'rgba(29,36,51,0.5)'; g.lineWidth = 1; g.strokeRect(x - 4, G.handleY + 6, 8, G.pistonY - G.handleY - 6); g.restore();
    g.save(); rrect(g, x0 + 1.5, G.pistonY - 6, bw - 3, 12, 3); g.fillStyle = '#2b2f38'; g.fill(); g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(x0 + 4, G.pistonY - 4, bw - 8, 2); g.restore();
    stroke(g, p, 2, () => { g.moveTo(x0, bT); g.lineTo(x0, bB); g.moveTo(x0 + bw, bT); g.lineTo(x0 + bw, bB); });
    g.save(); g.lineCap = 'round'; g.strokeStyle = D ? 'rgba(210,230,255,0.25)' : 'rgba(255,255,255,0.95)'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(x0 + 7, bT + 8); g.lineTo(x0 + 7, bB - 10); g.stroke(); g.restore();
    [bT - 9, bB - 1].forEach(yy => { g.save(); rrect(g, x0 - 5, yy, bw + 10, 10, 3); g.fillStyle = C.band; g.fill(); outline(g, p, 1.4); g.stroke(); g.restore(); });
    brass(g, p, x0 - 14, bB - 9, 14, 7); brass(g, p, x0 + bw, bB - 9, 9, 7);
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

  // ---------- one experiment ----------
  function rig(kind) {
    const fill = kind === 'A' || kind === 'C', vac = kind === 'E', hot = kind === 'B' || kind === 'D', ball = !(kind === 'A' || kind === 'B');
    const st = GD.state();
    const newBar = (fx, fy, col) => { const a = Math.random() * Math.PI * 2; return { fx: fx == null ? 0.5 : fx, fy: fy == null ? 0.5 : fy, dx: Math.cos(a), dy: Math.sin(a), col: col || GD.GAS.gas.col }; };
    const S = { n: 4, nAir: 12, T: 200, knob: 0, hp: vac ? 1 : 0, ready: fill, bar: fill ? [newBar(0.5, 0.6)] : [], trans: [], puffs: [],
      goal: null, auto: false, drag: null, grab: 0, hint: 1, hover: '', ventT: 0, vent: 0, r: null, rv: 0, needle: null, nv: 0, kn: null, air: [] };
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
    const LINE = kind === 'A' ? FTOP - 22 : FTOP - 16, GX = FX - 120;                 // gauge line height; gauge centre
    const BX = vac ? 280 : 300, NY = kind === 'C' ? FLOOR - 72 : kind === 'D' ? PLY - 26 : FLOOR - 17;   // balloon: where its neck lip ends
    const bal = () => ({ cx: BX, cy: NY - 14 - 1.08 * S.r, r: S.r });
    const JAR = { cx: 280, w: 336, base: FLOOR - 16, sh: 150, top: 30 };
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
      hosePts = spline([[482, FLOOR - 8], [540, FLOOR - 8], [596, FLOOR - 8], [618, ports.hose[1] + 6], ports.hose]);
      outPath = path([[430, JAR.base - 8], [430, FLOOR - 8], [482, FLOOR - 8]].concat(hosePts));
      airIn = path([[58, FLOOR - 44], [80, FLOOR - 8], [150, FLOOR - 8], [150, JAR.base - 10]]);
    }
    const ROOM = { x: 24, y: 18, w: 500, h: FLOOR - 36 };
    const JAIR = { x: JAR.cx - JAR.w / 2 + 6, y: JAR.top + 6, w: JAR.w - 12, h: JAR.base - JAR.top - 12 };
    function airInit(nMax, box, seed) {
      const L = [];
      for (let i = 0; i < nMax; i++) { const a = rnd(i, seed) * Math.PI * 2; L.push({ x: box.x + 8 + rnd(i, seed + 1) * (box.w - 16), y: box.y + 8 + rnd(i, seed + 2) * (box.h - 16), dx: Math.cos(a), dy: Math.sin(a), z: rnd(i, seed + 3), sf: 0.7 + rnd(i, seed + 4) * 0.6, on: true }); }
      return L;
    }
    if (kind === 'C' || kind === 'D') S.air = airInit(16, ROOM, 211);
    if (vac) S.air = airInit(12, JAIR, 223).map(q => { if (q.y < JAR.sh) q.y = JAR.sh + 10 + rnd(q.x, 5) * 100; return q; });
    // the room's air (C, D) or the air left in the jar (E): straight lines, off the walls, off the dome, off the balloon
    function airMove(dt, n, box, avoid, dome, enter) {
      const r = 3.6;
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
      S.air.slice(0, n).sort((a, b) => a.z - b.z).forEach(q => { g.save(); g.globalAlpha *= 0.45 + 0.45 * q.z; GD.sphere(g, p, q.x, q.y, 3.6 * (0.75 + 0.25 * q.z), p.room, ''); g.restore(); });
    }
    const puff = (x, y, vx, vy, col) => S.puffs.push({ x, y, vx, vy, age: 0, col });

    // ----- the rig at work -----
    function strokes() {
      if (fill) {
        if (S.ready && S.hp > 0.9) {
          S.ready = false; S.bar.pop();
          S.trans.push({ c: inPath(), u: 0, tag: 'in', col: GD.GAS.gas.col, done: () => { S.n = Math.min(12, S.n + 1); } });
        } else if (!S.ready && S.hp < 0.1 && S.n + count('in') + 1 <= 12) { S.ready = true; S.bar.push(newBar(1, 0.85)); }
      } else if (vac) {
        if (!S.ready && S.hp < 0.1 && S.nAir > 4) {
          S.ready = true; S.nAir--;
          S.trans.push({ c: outPath, u: 0, tag: 'out', col: pal().room, done: () => { if (S.ready) S.bar.push(newBar(0, 0.85, pal().room)); else puff(ports.room[0], ports.room[1], 70, -30, pal().room); } });
        } else if (S.ready && S.hp > 0.9 && !count('out')) { S.ready = false; S.bar.splice(0).forEach((b, i) => puff(ports.room[0] + i * 4, ports.room[1], 70, -30 - i * 10, b.col)); }
      }
    }
    function autoStep(dt) {
      if (fill) {
        const need = S.goal - (S.n + count('in')), v = 2.4 * dt;
        S.hp = need > 0 && S.ready ? Math.min(1, S.hp + v) : Math.max(0, S.hp - v);
        if (need < 0) {   // too much gas: the valve lets some out, one particle at a time
          S.ventT -= dt;
          if (S.ventT <= 0) { S.ventT = 0.3; S.n--; S.vent = 0.5; const c = ventPath(), e = c.pts[c.pts.length - 1]; S.trans.push({ c, u: 0, tag: 'vent', col: GD.GAS.gas.col, done: () => puff(e[0], e[1], 10, -40, GD.GAS.gas.col) }); }
        }
        if (need === 0 && S.hp === 0 && !count('in') && !count('vent')) S.auto = false;
      } else if (vac) {
        const need = S.nAir - S.goal, v = 1.9 * dt;
        S.hp = need > 0 && !S.ready ? Math.max(0, S.hp - v) : Math.min(1, S.hp + v);
        if (S.nAir + count('airin') < S.goal) {   // the valve on the plate lets air back into the jar
          S.ventT -= dt;
          if (S.ventT <= 0) { S.ventT = 0.3; S.vent = 0.5; S.trans.push({ c: airIn, u: 0, tag: 'airin', col: pal().room, done: () => { S.nAir = Math.min(12, S.nAir + 1); } }); }
        }
        if (S.nAir === S.goal && S.hp === 1 && !S.ready && !count('out') && !count('airin')) S.auto = false;
      } else if (hot) {
        const d = S.goal - S.knob; S.knob += clamp(d, -0.7 * dt, 0.7 * dt);
        if (Math.abs(S.goal - S.knob) < 1e-9 && S.T === 200 + 400 * S.knob) S.auto = false;
      }
    }
    function step(dt) {
      st.clock += dt;
      if (S.auto && S.goal != null) autoStep(dt);
      strokes();
      S.trans = S.trans.filter(q => { q.u += SPEED * dt / q.c.L; if (q.u >= 1) { q.done(); return false; } return true; });
      S.puffs = S.puffs.filter(q => { q.age += dt; q.x += q.vx * dt; q.y += q.vy * dt; return q.age < 0.9; });
      S.vent = Math.max(0, S.vent - dt);
      if (hot) { const Ts = 200 + 400 * S.knob; S.T += (Ts - S.T) * (1 - Math.exp(-dt / 0.8)); if (Math.abs(Ts - S.T) < 0.4) S.T = Ts; }
      if (ball) { const rt = rTarget(); if (S.r == null) S.r = rt; S.rv += (70 * (rt - S.r) - 9 * S.rv) * dt; S.r += S.rv * dt; }
      const P = model().P; if (S.needle == null) S.needle = P; S.nv += (110 * (P - S.needle) - 14 * S.nv) * dt; S.needle += S.nv * dt;
      S.bar.forEach(b => {
        b.fx += b.dx * dt * 1.8; b.fy += b.dy * dt * 2.6;
        if (b.fx < 0) { b.fx = 0; b.dx = Math.abs(b.dx); } if (b.fx > 1) { b.fx = 1; b.dx = -Math.abs(b.dx); }
        if (b.fy < 0) { b.fy = 0; b.dy = Math.abs(b.dy); } if (b.fy > 1) { b.fy = 1; b.dy = -Math.abs(b.dy); }
      });
    }

    // ----- drawing -----
    function gas(g, p, shape, dt, enter) {
      const G = GD.group(st, 'g', 'gas', 12, shape, 81 + kind.charCodeAt(0), 8), n = fill ? S.n : 4;
      GD.move(st, G, shape, dt, n, { T: model().T, r: 8, hits: true, base: 105, enter });
      GD.drawParticles(g, p, G, n, { r: 8 });
      g.save(); st.hits = st.hits.filter(h => st.clock - h.t < 0.3); GD.drawHits(g, p, st, { hard: hot }); g.restore();
    }
    function transits(g, p) {
      S.trans.forEach(q => { const [x, y] = along(q.c, q.u); GD.sphere(g, p, x, y, 5, q.col, ''); });
      S.puffs.forEach(q => { g.save(); g.globalAlpha *= 1 - q.age / 0.9; GD.sphere(g, p, q.x, q.y, 5 * (1 + q.age * 0.4), q.col, ''); g.restore(); });
    }
    function rigidFlask(g, p, dt, warm) {
      stand(g, p, 112, kind === 'A' ? 70 : 48, 58, 196);
      const f = flask(g, p, FX, FCY, FR, NECK, shape => {
        if (kind === 'B') thermo(g, p, FX + 9, FTOP - 44, FCY + 22, (S.T - 150) / 500);
        gas(g, p, shape, dt, kind === 'A' ? { x: FX + 4, y: FCY - FR + 16, dx: 0, dy: 1 } : null);
      }, warm);
      clampTo(g, p, 112, FTOP + (kind === 'A' ? 36 : 32), FX, f.nw);
      // the gauge line from the stopper
      tube(g, p, [[GX + 46, LINE], [FX - 9, LINE], [FX - 9, FTOP + 14]], 7, { glass: true });
      brass(g, p, GX + 34, LINE - 5, 14, 10);
      if (kind === 'A') { tube(g, p, [[FX + 9, FTOP + 26], [FX + 9, LINE], [FX + 66, LINE]], 7, { glass: true }); tube(g, p, [[FX + 86, LINE]].concat(hosePts.slice(1)), 13); }
      stopper(g, p, FX, FTOP, f.nw);
      if (kind === 'A') valve(g, p, FX + 76, LINE, S.vent > 0 ? 1 : 0);
      dial(g, p, GX, LINE, 40, S.needle, { max: 4, major: 4, minor: 5, unit: 'atm', red: 3.5 });
    }
    function draw(g, W, H, t, dt) {
      dt = clamp(dt || 0, 0, 0.05); step(dt);
      const p = pal(); g.fillStyle = p.stage; g.fillRect(0, 0, W, H);
      bench(g, p, W);
      const m = model(), heat = hot ? S.knob : 0;
      if (kind === 'A') { rigidFlask(g, p, dt, 0); cork(g, p, FX, 74); }
      if (kind === 'B') {
        S.kn = plate(g, p, FX, PLY, 250, heat, S.knob, S.hover === 'knob' || S.drag === 'knob');
        shimmer(g, FX - 120, FX + 120, PLY, 150, heat, t);
        rigidFlask(g, p, dt, (S.T - 200) / 400);
      }
      if (kind === 'C' || kind === 'D') {
        const b = bal();
        airMove(dt, S.air.length, ROOM, { cx: b.cx, cy: b.cy - b.r * 0.02, R: b.r * 0.97 });
        if (kind === 'D') {
          S.kn = plate(g, p, BX, PLY, 250, heat, S.knob, S.hover === 'knob' || S.drag === 'knob');
          stand(g, p, 600, 80, 556, 660); clampTo(g, p, 600, 150, 530, 8); thermo(g, p, 530, 110, 280, (S.T - 150) / 500);
        }
        stand(g, p, 112, 120, 58, 196);
        airDraw(g, p, S.air.length);
        if (kind === 'C') {   // the hose and the glass nozzle the balloon's neck is stretched over
          tube(g, p, hosePts, 13);
          g.save(); rrect(g, BX - 6, NY - 8, 12, 42, 3); g.fillStyle = hexA(p.glassTint, 0.3); g.fill(); outline(g, p, 1.6); g.stroke(); g.restore();
        }
        latex(g, p, b.cx, b.cy, b.r, (b.r - 56) / 44, shape => gas(g, p, shape, dt, kind === 'C' ? { x: BX, y: shape.cy + shape.R - 10, dx: 0, dy: -1 } : null));
        if (kind === 'C') {
          valve(g, p, BX + 20, NY + 14, S.vent > 0 ? 1 : 0);
          clampTo(g, p, 112, NY + 22, BX, 12);
        } else clampTo(g, p, 112, NY - 3, BX, 16);
        if (kind === 'D') shimmer(g, BX - 120, BX + 120, PLY, 170, heat, t);
      }
      if (vac) {
        const b = bal();
        shadow(g, p, JAR.cx, JAR.w + 80, FLOOR + 1);
        g.save(); rrect(g, JAR.cx - 192, FLOOR - 16, 384, 17, 4); g.fillStyle = metal(g, p, 0, FLOOR - 16, 0, FLOOR + 1); g.fill();
        g.strokeStyle = p.dark ? 'rgba(160,200,255,0.35)' : 'rgba(29,36,51,0.45)'; g.lineWidth = 1; g.stroke();
        g.fillStyle = p.dark ? '#05080f' : '#2b2f38'; g.fillRect(JAR.cx - JAR.w / 2 - 10, FLOOR - 17, JAR.w + 20, 3); g.restore();
        tube(g, p, [[60, FLOOR - 44], [72, FLOOR - 20], [JAR.cx - 192, FLOOR - 8]], 9);
        valve(g, p, 80, FLOOR - 8, S.vent > 0 ? 1 : 0);
        tube(g, p, hosePts, 13);
        brass(g, p, JAR.cx + 190, FLOOR - 12, 14, 8);
        // the vacuum gauge on the line
        g.save(); g.fillStyle = metal(g, p, 536, 0, 544, 0); g.fillRect(536, 284, 8, FLOOR - 16 - 284); g.restore();
        brass(g, p, 532, FLOOR - 15, 16, 12);
        dial(g, p, 540, 248, 38, S.needle, { max: 1, major: 2, minor: 5, unit: 'atm', labels: ['0', '0.5', '1'] });
        airMove(dt, S.nAir, JAIR, { cx: b.cx, cy: b.cy - b.r * 0.02, R: b.r * 0.97 }, { x: JAR.cx, y: JAR.sh, rx: JAR.w / 2 - 6, ry: JAR.sh - JAR.top - 6 }, [150, JAR.base - 12]);
        bellJar(g, p, JAR.cx, JAR.w, JAR.base, JAR.sh, JAR.top, () => {
          airDraw(g, p, S.nAir);
          latex(g, p, b.cx, b.cy, b.r, (b.r - 56) / 44, shape => gas(g, p, shape, dt, null));
        });
      }
      if (fill || vac) {
        const G = pump(g, p, PX, S.hp, S.bar, { hot: S.hover === 'handle' || S.drag === 'handle' });
        nudge(g, p, PX + 72, G.handleY, t, S.hint);
      }
      if (hot && S.kn) turnNudge(g, p, S.kn.x, S.kn.y, S.kn.r + 14, t, S.hint);
      transits(g, p);
      if (kind === 'A' || kind === 'B') text(g, 'outside: 1 atm', 24, 28, p.dim, 13, 600, 'left');
      // the four variables
      const vfmt = V => Math.abs(V - Math.round(V)) < 0.005 ? Math.round(V) + (Math.round(V) === 1 ? ' unit' : ' units') : V.toFixed(2) + ' units';
      const stOf = { A: ['dep', 'lock', 'lock', 'ind'], B: ['dep', 'lock', 'ind', 'lock'], C: ['lock', 'dep', 'lock', 'ind'], D: ['lock', 'dep', 'ind', 'lock'], E: ['ind', 'dep', 'lock', 'lock'] }[kind];
      GD.tiles(g, p, 20, H - 78, W - 40, 66, [
        { sym: 'P', name: vac ? 'pressure' : 'pressure inside', val: m.P.toFixed(2) + ' atm', st: stOf[0], dir: 1, f: m.P / (vac ? 1.3 : 3.5) },
        { sym: 'V', name: 'volume', val: vfmt(m.V), st: stOf[1], dir: 1, f: m.V / 3.5 },
        { sym: 'T', name: 'temperature', val: Math.round(m.T) + ' K', st: stOf[2], f: m.T / 700 },
        { sym: 'n', name: 'amount', val: m.n + ' particles', st: stOf[3], f: m.n / 14 }
      ], t);
    }

    // ----- the students' hands -----
    function what(x, y) {
      if (fill || vac) {
        const G = pumpGeo(PX, S.hp);
        if (Math.abs(x - PX) < 62 && Math.abs(y - G.handleY) < 22) return 'handle';
        if (Math.abs(x - PX) < PUMP.bw / 2 + 12 && y > PUMP.bTop - 12 && y < FLOOR) return 'barrel';
      }
      if (hot && S.kn && Math.hypot(x - S.kn.x, y - S.kn.y) < S.kn.r + 16) return 'knob';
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
      draw,
      // pointer down: grab the handle or the knob, or click the pump for one stroke. Returns true if it took the pointer.
      down(x, y) {
        const w = what(x, y); if (!w) return false;
        S.hint = 0;
        if (w === 'handle') { S.drag = 'handle'; S.grab = y - pumpGeo(PX, S.hp).handleY; S.auto = false; S.goal = null; }
        else if (w === 'barrel') { S.goal = fill ? Math.min(12, S.n + count('in') + 1) : Math.max(4, S.nAir - 1); S.auto = true; }
        else { S.drag = 'knob'; S.auto = false; S.goal = null; knobTo(x, y, true); }
        return true;
      },
      move(x, y) {
        if (S.drag === 'handle') S.hp = clamp((y - S.grab - (PUMP.bTop + 12 - PUMP.rod)) / PUMP.travel, 0, 1);
        else if (S.drag === 'knob') knobTo(x, y);
        else S.hover = what(x, y);
        return S.drag ? 'grabbing' : S.hover === 'barrel' ? 'pointer' : S.hover ? 'grab' : 'default';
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
      readout() { return fill ? S.n + ' particles' : hot ? Math.round(S.T) + ' K' : (S.nAir / 12).toFixed(2) + ' atm'; },
      range: fill ? { min: 4, max: 12, step: 1 } : hot ? { min: 200, max: 600, step: 10 } : { min: 0, max: 8, step: 1 },
      get busy() { return S.auto; },
      // jump straight to a reading (the Name the variables picture)
      set(k) {
        k = clamp(Math.round(k), 0, 2);
        S.n = 4 + 4 * k; S.knob = k / 2; S.T = 200 + 200 * k; S.nAir = [12, 6, 4][k];
        S.trans = []; S.puffs = []; S.auto = false; S.goal = null; S.hp = vac ? 1 : 0; S.ready = fill; S.bar = fill ? [newBar()] : []; S.hint = 0;
        S.r = ball ? rTarget() : null; S.rv = 0; S.needle = model().P; S.nv = 0;
      },
      aria() {
        const m = model(), v = (m.V % 1 ? m.V.toFixed(2) : m.V) + (m.V === 1 ? ' unit' : ' units');
        const say = {
          A: 'A rigid round-bottom flask with a pressure gauge on its stopper, joined by a clear hose to a hand pump. Each push of the pump handle sends one more particle into the flask.',
          B: 'The rigid flask, with a pressure gauge and a thermometer in its stopper, on a hot plate. Turning the hot plate knob heats the gas.',
          C: 'A balloon on a nozzle, joined by a clear hose to a hand pump. Each push of the pump handle sends one more particle into the balloon. Air particles from the room bounce off the outside of the balloon.',
          D: 'A balloon held above a hot plate, with a thermometer beside it. Turning the hot plate knob heats the gas in the balloon. Air particles from the room bounce off the outside of the balloon.',
          E: 'A balloon inside a bell jar on a vacuum plate, joined by a hose to a hand vacuum pump and a vacuum gauge. Each time the pump handle comes up, one particle of air is pulled out of the jar.'
        }[kind];
        return say + ' Now: pressure ' + m.P.toFixed(2) + ' atm, volume ' + v + ', temperature ' + Math.round(m.T) + ' K, ' + m.n + ' particles of gas.';
      }
    };
    api.set(0);
    S.hint = 1;
    return api;
  }

  global.GasLab = { rig, H: H0, pumpGeo, PUMP };
})(window);
