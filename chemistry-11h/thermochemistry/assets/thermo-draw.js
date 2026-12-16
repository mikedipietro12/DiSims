/* ThermoDraw: the pictures for the Thermochemistry Guide (guide.html), Chemistry 11H, Unit 6.
   Started from the taste page (taste-directions.html, picks made 2026-12-15). Every number comes from
   docs/reference/thermo-data.md.
   - Heat is always red waves that move toward whatever absorbs it (teacher, 2026-12-15; AGENTS.md). No blue for
     energy in: one heat colour, the direction of the waves carries in or out.
   - Every temperature is read on a digital probe.
   - A scene is drawn from k = { f, s, u, t }: f the eased step position, s the step reached, u the seconds since that
     step was reached (so a process plays when its step comes and then holds), t the clock.
   This file: the shared helpers and the scenes for Parts 6.1 to 6.3. thermo-draw-lab.js adds Parts 6.4 and 6.5. */
(function (global) {
  'use strict';
  const A = global.AbDraw, SD = global.StDraw;
  const { rrect, hexA, shade, mix, ease, clamp, rnd, circ } = A;
  const AT = SD.AT;

  // ---------- text with Unicode subscripts drawn as smaller, lowered characters ----------
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const SUBL = { 'ₐ': 'a', 'ₓ': 'x' };
  function runs(s) {
    const out = [];
    [...s].forEach(c => { const d = SUBS.indexOf(c), sub = d >= 0 || !!SUBL[c], ch = SUBL[c] || (d >= 0 ? String(d) : c), l = out[out.length - 1];
      if (l && l.sub === sub) l.s += ch; else out.push({ s: ch, sub }); });
    return out;
  }
  function measure(g, s, size, w) {
    g.save(); let W = 0; runs(s).forEach(q => { g.font = (w || 700) + ' ' + (q.sub ? size * 0.66 : size) + 'px ' + A.FONT; W += g.measureText(q.s).width; }); g.restore(); return W;
  }
  function text(g, s, x, y, col, size, weight, align, base) {
    const w = measure(g, s, size, weight || 700); let cx = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    g.save(); g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = base || 'alphabetic';
    runs(s).forEach(q => { g.font = (weight || 700) + ' ' + (q.sub ? size * 0.66 : size) + 'px ' + A.FONT; g.fillText(q.s, cx, q.sub ? y + size * 0.2 : y); cx += g.measureText(q.s).width; });
    g.restore(); return w;
  }

  function pal() {
    const p = SD.pal();
    p.heat = p.dark ? '#ff5a3c' : '#e0301e';   // heat is always red (teacher, 2026-12-15)
    p.foam = p.dark ? '#d7dbe3' : '#fbfaf6';
    p.steel = p.dark ? '#8d97ad' : '#b7c0cc';
    p.skin = p.dark ? '#c99d7d' : '#f2cba8';
    p.water = p.dark ? '#1d4f8a' : '#bfe0f5';
    p.soup = p.dark ? '#c9822c' : '#f0a63c';
    p.metal = p.dark ? '#3a4560' : '#4a5160';
    p.coil = p.dark ? '#5a6584' : '#7a8596';
    return p;
  }
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
  const fix = (x, d) => x.toFixed(d);
  const INK_ON = '#1d2433';   // ink on a light object stays dark in both themes
  function outline(g, p, w) { SD.outline(g, p, w); }

  // a scene drawn at its own size (w0 × h0), scaled to fit the canvas and centred, on the stage colour
  function framed(w0, h0, fn) {
    return (g, W, H, k) => {
      const p = pal(); SD.bg(g, W, H, p);
      const s = Math.min(W / w0, H / h0);
      g.save(); g.translate((W - w0 * s) / 2, (H - h0 * s) / 2); g.scale(s, s); fn(g, w0, h0, k, p); g.restore();
    };
  }

  // ---------- arrows ----------
  function varrow(g, x, y1, y2, col, w, label, side, lcol, size) {
    if (Math.abs(y2 - y1) < 2) return;
    const dir = Math.sign(y2 - y1), hh = Math.min(10, Math.abs(y2 - y1) * 0.45);
    g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = w || 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y2 - dir * hh); g.stroke();
    g.beginPath(); g.moveTo(x, y2); g.lineTo(x - 6, y2 - dir * hh); g.lineTo(x + 6, y2 - dir * hh); g.closePath(); g.fill(); g.restore();
    if (label) text(g, label, x + (side === 'left' ? -9 : 9), (y1 + y2) / 2 + 4, lcol || col, size || 11.5, 700, side === 'left' ? 'right' : 'left');
  }
  function harrow(g, x1, y, x2, col, w) {
    const dir = Math.sign(x2 - x1);
    g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = w || 2.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y); g.lineTo(x2 - dir * 9, y); g.stroke();
    g.beginPath(); g.moveTo(x2, y); g.lineTo(x2 - dir * 10, y - 5.5); g.lineTo(x2 - dir * 10, y + 5.5); g.closePath(); g.fill(); g.restore();
  }

  // ---------- heat waves ----------
  // short wavy strokes travelling from (x1, y1) toward (x2, y2), the absorber. Each has a small head at its leading end,
  // so the direction reads in a still frame too. a: strength (0..1). o: { n, speed, len, amp, lam, off, w, col }
  function heatWave(g, p, x1, y1, x2, y2, t, a, o) {
    o = o || {}; if (!(a > 0)) return;
    const n = o.n || 2, sp = o.speed || 0.55, L = o.len || 24, Am = o.amp || 3.2, lam = o.lam || 9;
    const dx = x2 - x1, dy = y2 - y1, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D, nx = -uy, ny = ux;
    for (let i = 0; i < n; i++) {
      const f = ((t * sp + i / n + (o.off || 0)) % 1 + 1) % 1, cx = x1 + dx * f, cy = y1 + dy * f, al = a * Math.sin(Math.PI * f);
      if (al <= 0.02) continue;
      g.save(); g.globalAlpha *= al; g.strokeStyle = o.col || p.heat; g.lineWidth = o.w || 2.3; g.lineCap = 'round'; g.lineJoin = 'round';
      if (p.dark) { g.shadowColor = o.col || p.heat; g.shadowBlur = 6; }
      g.beginPath();
      for (let k = 0; k <= L; k += 1) {
        const w = Am * Math.sin((k / lam) * Math.PI * 2 - t * 9) * Math.sin(Math.PI * k / L) ** 0.5;
        const px = cx + ux * (k - L / 2) + nx * w, py = cy + uy * (k - L / 2) + ny * w;
        k ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.stroke();
      const hx = cx + ux * (L / 2 + 2), hy = cy + uy * (L / 2 + 2);
      g.beginPath(); g.moveTo(hx - ux * 6 + nx * 4.5, hy - uy * 6 + ny * 4.5); g.lineTo(hx, hy); g.lineTo(hx - ux * 6 - nx * 4.5, hy - uy * 6 - ny * 4.5); g.stroke();
      g.restore();
    }
  }

  // ---------- the digital probe: a steel probe, a cable, and a reader on the bench ----------
  // the probe stands at x from top to bot; the reader is centred at box { x, y }; T: a number, or a string ('?')
  function reader(g, p, bx, by, T, d) {
    g.save(); g.fillStyle = p.dark ? '#26324d' : '#2f6fd0'; rrect(g, bx - 50, by - 22, 100, 46, 8); g.fill();
    g.fillStyle = p.dark ? '#a9d6e6' : '#d6eef6'; rrect(g, bx - 42, by - 15, 84, 24, 4); g.fill(); g.restore();
    text(g, typeof T === 'number' ? fix(T, d == null ? 2 : d) : T, bx + 26, by + 3, '#12293a', 14, 700, 'right');
    text(g, '°C', bx + 35, by + 3, '#12293a', 8.5, 700, 'center');
  }
  function probe(g, p, x, top, bot, T, box, d) {
    g.save(); const gr = g.createLinearGradient(x - 3, 0, x + 3, 0); gr.addColorStop(0, shade(p.steel, -0.25)); gr.addColorStop(0.5, shade(p.steel, 0.4)); gr.addColorStop(1, shade(p.steel, -0.2));
    g.fillStyle = gr; rrect(g, x - 2.6, top + 18, 5.2, bot - top - 18, 2.6); g.fill();
    g.fillStyle = p.dark ? '#2a3550' : '#2b2f38'; rrect(g, x - 5, top, 10, 22, 3); g.fill(); g.restore();
    const bx = box.x, by = box.y, side = bx > x ? 1 : -1;
    g.save(); g.strokeStyle = p.dark ? '#5a6584' : '#2b2f38'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, top);
    g.bezierCurveTo(x, top - 26, bx - side * 40, by - 50, bx, by - 22); g.stroke(); g.restore();
    reader(g, p, bx, by, T, d);
  }
  // a dashed boundary round the system
  function boundary(g, p, x, y, w, h, r) {
    g.save(); g.strokeStyle = p.accent; g.lineWidth = 1.6; g.setLineDash([6, 5]); rrect(g, x, y, w, h, r || 12); g.stroke(); g.restore();
  }
  function fade(g, a, fn) { if (a <= 0) return; g.save(); g.globalAlpha *= Math.min(1, a); fn(); g.restore(); }

  // ---------- a hot plate: a dark body, a coil that glows with k ----------
  function hotPlate(g, p, cx, y, w, k) {
    g.save(); g.fillStyle = p.dark ? '#2b3550' : '#3a4150'; rrect(g, cx - w / 2, y, w, 20, 6); g.fill();
    g.fillStyle = p.dark ? '#1b2236' : '#2b2f38'; rrect(g, cx - w / 2 + 6, y + 20, w - 12, 8, 3); g.fill(); g.restore();
    g.save(); g.strokeStyle = mix(p.coil, '#ff5a1f', ease(k)); g.lineWidth = 2.6;
    if (k > 0.3 && p.dark) { g.shadowColor = '#ff5a1f'; g.shadowBlur = 8 * k; }
    for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(cx, y + 4, w * (0.15 + i * 0.1), 2.2, 0, 0, 7); g.stroke(); }
    g.restore();
    g.save(); g.fillStyle = k > 0 ? '#ff5a1f' : p.coil; circ(g, cx + w / 2 - 12, y + 11, 3); g.restore();
  }

  // ========== 6.1 System and surroundings: a pot of soup three ways ==========
  // open (heat and steam leave), lidded (heat leaves, the steam stays in), a thermos (nothing leaves)
  function pot(g, p, cx, by, lid, t, u, show) {
    const w = 150, h = 92, top = by - h;
    // handles
    g.save(); g.strokeStyle = p.metal; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - w / 2 - 2, top + 22); g.lineTo(cx - w / 2 - 22, top + 18); g.stroke();
    g.beginPath(); g.moveTo(cx + w / 2 + 2, top + 22); g.lineTo(cx + w / 2 + 22, top + 18); g.stroke(); g.restore();
    // the body: steel, a little shine
    const body = () => { g.beginPath(); g.moveTo(cx - w / 2, top); g.lineTo(cx - w / 2, by - 12); g.quadraticCurveTo(cx - w / 2, by, cx - w / 2 + 12, by);
      g.lineTo(cx + w / 2 - 12, by); g.quadraticCurveTo(cx + w / 2, by, cx + w / 2, by - 12); g.lineTo(cx + w / 2, top); g.closePath(); };
    g.save(); body(); const gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    gr.addColorStop(0, shade(p.steel, -0.25)); gr.addColorStop(0.35, shade(p.steel, 0.35)); gr.addColorStop(1, shade(p.steel, -0.3));
    g.fillStyle = gr; g.fill(); outline(g, p, 2); g.stroke(); g.restore();
    // the rim and the soup inside
    g.save(); g.beginPath(); g.ellipse(cx, top, w / 2, 11, 0, 0, 7); g.fillStyle = p.dark ? '#1b2236' : '#d9dfe7'; g.fill();
    g.beginPath(); g.ellipse(cx, top + 2, w / 2 - 6, 8, 0, 0, 7); g.fillStyle = p.soup; g.fill();
    outline(g, p, 2); g.beginPath(); g.ellipse(cx, top, w / 2, 11, 0, 0, 7); g.stroke(); g.restore();
    if (lid) {
      g.save(); g.beginPath(); g.ellipse(cx, top - 2, w / 2 + 5, 12, 0, Math.PI, 0); g.quadraticCurveTo(cx, top - 44, cx - w / 2 - 5, top - 2);
      const lg = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); lg.addColorStop(0, shade(p.steel, -0.2)); lg.addColorStop(0.4, shade(p.steel, 0.4)); lg.addColorStop(1, shade(p.steel, -0.25));
      g.fillStyle = lg; g.fill(); outline(g, p, 2); g.stroke();
      g.fillStyle = p.metal; rrect(g, cx - 12, top - 34, 24, 10, 4); g.fill(); g.restore();
    } else if (show) {   // steam: water leaving the pot (matter)
      for (let i = 0; i < 6; i++) {
        const life = ((t * 0.35 + i / 6) % 1), x = cx - 40 + rnd(i, 3) * 80 + Math.sin(life * 7 + i) * 8, y = top - 6 - life * 92;
        g.save(); g.globalAlpha = (1 - life) * 0.75 * show; g.fillStyle = p.dark ? '#c9d6ee' : '#ffffff'; g.strokeStyle = hexA(p.dark ? '#c9d6ee' : '#9aa6b8', 0.7); g.lineWidth = 1.2;
        g.beginPath(); g.arc(x, y, 6 + life * 11, 0, 7); g.fill(); g.stroke(); g.restore();
      }
    }
  }
  function thermos(g, p, cx, by) {
    const w = 72, h = 168, top = by - h;
    g.save(); const gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    gr.addColorStop(0, shade('#3f7f6b', -0.25)); gr.addColorStop(0.35, shade('#3f7f6b', 0.3)); gr.addColorStop(1, shade('#3f7f6b', -0.3));
    g.fillStyle = gr; rrect(g, cx - w / 2, top + 26, w, h - 26, 14); g.fill(); outline(g, p, 2); rrect(g, cx - w / 2, top + 26, w, h - 26, 14); g.stroke();
    // the cap
    const cg = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); cg.addColorStop(0, shade(p.steel, -0.25)); cg.addColorStop(0.4, shade(p.steel, 0.4)); cg.addColorStop(1, shade(p.steel, -0.25));
    g.fillStyle = cg; rrect(g, cx - w / 2 + 4, top, w - 8, 30, 8); g.fill(); outline(g, p, 2); rrect(g, cx - w / 2 + 4, top, w - 8, 30, 8); g.stroke();
    g.strokeStyle = hexA(INK_ON, 0.35); g.lineWidth = 1; for (let i = 1; i < 8; i++) { const x = cx - w / 2 + 4 + (w - 8) * i / 8; g.beginPath(); g.moveTo(x, top + 4); g.lineTo(x, top + 26); g.stroke(); }
    // a cut-away: the inner flask, the vacuum gap, the soup
    g.fillStyle = p.dark ? '#0b1020' : '#eef1f6'; rrect(g, cx - w / 2 + 10, top + 42, w - 20, h - 58, 10); g.fill();
    g.fillStyle = p.soup; rrect(g, cx - w / 2 + 16, top + 62, w - 32, h - 84, 8); g.fill();
    g.strokeStyle = hexA(p.dark ? '#cfd8f2' : INK_ON, 0.5); g.lineWidth = 1.2; rrect(g, cx - w / 2 + 16, top + 48, w - 32, h - 70, 8); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + w / 2 - 9, top + 44); g.lineTo(cx + w / 2 - 9, by - 22); g.stroke();
    g.restore();
  }
  const systems = framed(760, 330, (g, W, H, k, p) => {
    const t = k.t, cols = [130, 380, 630], by = 238;
    const lab = [['open', 'heat and matter leave'], ['closed', 'heat leaves, matter stays'], ['isolated', 'nothing leaves']];
    cols.forEach((cx, i) => {
      // the first pot is there from the start (system and surroundings); each step adds the next system
      const a = i === 0 ? 1 : clamp(k.f - i, 0, 1), c = clamp(k.f - i, 0, 1); if (a <= 0) return;
      fade(g, a, () => {
        if (i < 2) {
          pot(g, p, cx, by, i === 1, t, k.u, 1);
          // the stove under each pot
          hotPlate(g, p, cx, by + 2, 170, 0.8);
          // heat leaves the pot into the air round it (the surroundings absorb it)
          [[-1, 0.35], [1, 0.35], [-1, 0.75], [1, 0.75]].forEach(([sd, yy], j) => heatWave(g, p, cx + sd * 80, by - 92 * (1 - yy), cx + sd * 122, by - 92 * (1 - yy) - 10, t, 1, { n: 1, off: j * 0.27, len: 18 }));
          if (i === 1) heatWave(g, p, cx, by - 140, cx, by - 182, t, 1, { n: 1, off: 0.5, len: 18 });
        } else {
          thermos(g, p, cx, by + 26);
        }
        fade(g, c, () => { text(g, lab[i][0], cx, 290, p.ink, 16, 700); text(g, lab[i][1], cx, 312, p.dim, 12.5, 700); });
      });
    });
    // system and surroundings, named on the first pot
    fade(g, 1, () => {
      text(g, 'system: the soup', cols[0], 36, p.accent, 15, 700);
      text(g, 'surroundings: the pot, the stove, the air', cols[0] + 6, 58, p.dim, 13, 700);
      if (k.s >= 1) { text(g, 'steam (matter)', cols[0] + 62, 100, p.dim, 11, 700, 'left'); text(g, 'heat', cols[0] - 118, 150, p.heat, 12, 700, 'left'); }
    });
  });

  // ========== 6.1 The first law: an ice pack in your hand ==========
  // An open hand, palm up, seen from above; the cold pack across the palm. The parts are drawn as one silhouette (a wide
  // ink pass first, then the skin), so there are no seams. Proportions after a real hand (taste round 2).
  const HAND = {
    palm: { x: 168, y: 182, w: 136, h: 124, r: 38 },
    fingers: [[187, 192, 106, 25, -0.15], [218, 188, 122, 26, -0.04], [249, 190, 112, 25, 0.07], [279, 198, 88, 22, 0.19]],
    thumb: [178, 268, 100, 28, -0.82]
  };
  function capsule(g, x, y, len, w, ang) {
    const wt = w * 0.8;
    g.save(); g.translate(x, y); g.rotate(ang); g.beginPath();
    g.moveTo(-w / 2, 0); g.lineTo(-wt / 2, -len + wt / 2); g.arc(0, -len + wt / 2, wt / 2, Math.PI, 0); g.lineTo(w / 2, 0); g.closePath(); g.restore();
  }
  function handShape(g, add) {
    const P = HAND.palm;
    add(() => { rrect(g, P.x, P.y, P.w, P.h, P.r); });
    add(() => { g.beginPath(); g.moveTo(P.x + 22, P.y + P.h - 10); g.lineTo(P.x + 30, 360); g.lineTo(P.x + P.w - 26, 360); g.lineTo(P.x + P.w - 14, P.y + P.h - 10); g.closePath(); });
    HAND.fingers.forEach(f => add(() => capsule(g, f[0], f[1] + 18, f[2] + 18, f[3], f[4])));
    const T = HAND.thumb; add(() => capsule(g, T[0] + 18, T[1] + 8, T[2] + 18, T[3], T[4]));
  }
  function drawHand(g, p, skin) {
    const ink = p.dark ? '#7a5642' : '#3a2418';
    handShape(g, fn => { g.save(); fn(); g.strokeStyle = ink; g.lineWidth = 4.4; g.lineJoin = 'round'; g.stroke(); g.restore(); });
    const gr = g.createLinearGradient(120, 0, 330, 0); gr.addColorStop(0, shade(skin, -0.06)); gr.addColorStop(0.5, shade(skin, 0.06)); gr.addColorStop(1, shade(skin, -0.1));
    handShape(g, fn => { g.save(); fn(); g.fillStyle = gr; g.fill(); g.restore(); });
    g.save(); g.strokeStyle = hexA(ink, 0.38); g.lineWidth = 1.3; g.lineCap = 'round';
    HAND.fingers.forEach(f => { [0.5, 0.76].forEach(q => { g.save(); g.translate(f[0], f[1]); g.rotate(f[4]);
      g.beginPath(); g.moveTo(-f[3] * 0.3, -f[2] * q); g.quadraticCurveTo(0, -f[2] * q + 2.2, f[3] * 0.3, -f[2] * q); g.stroke(); g.restore(); }); });
    const T = HAND.thumb; g.save(); g.translate(T[0], T[1]); g.rotate(T[4]); g.beginPath(); g.moveTo(-T[3] * 0.3, -T[2] * 0.55); g.quadraticCurveTo(0, -T[2] * 0.55 + 3, T[3] * 0.3, -T[2] * 0.55); g.stroke(); g.restore();
    g.beginPath(); g.moveTo(182, 290); g.quadraticCurveTo(232, 280, 292, 286); g.stroke();
    g.beginPath(); g.moveTo(196, 326); g.quadraticCurveTo(236, 332, 276, 326); g.stroke();
    g.restore();
    g.save(); HAND.fingers.forEach(f => { g.save(); g.translate(f[0], f[1]); g.rotate(f[4]); g.fillStyle = hexA('#ffffff', 0.18);
      g.beginPath(); g.ellipse(0, -f[2] + f[3] * 0.5, f[3] * 0.26, f[3] * 0.36, 0, 0, 7); g.fill(); g.restore(); }); g.restore();
  }
  // step 1: the pack is squeezed; heat moves from the hand into the pack and the pack frosts over
  const icePack = framed(520, 340, (g, W, H, k, p) => {
    const u = k.s >= 1 ? k.u : 0, t = k.t, flowK = seg(u, 0.6, 6.5), frost = ease(flowK);
    drawHand(g, p, mix(p.skin, p.dark ? '#a9b7cf' : '#dfe6ef', frost * 0.22));
    const pw = 184, ph = 78, cx0 = 236, cy0 = 238, squeeze = Math.sin(Math.PI * seg(u, 0, 0.6)) * 0.08;
    g.save(); g.translate(cx0, cy0); g.rotate(-0.07); g.scale(1 - squeeze, 1 + squeeze);
    g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.16)'; rrect(g, -pw / 2 + 4, -ph / 2 + 7, pw, ph, 8); g.fill();
    g.beginPath(); g.moveTo(-pw / 2 + 8, -ph / 2);
    for (let i = 0; i <= 8; i++) g.lineTo(-pw / 2 + 8 + (pw - 16) * i / 8, -ph / 2 + (i % 2 ? 0 : 1.5));
    for (let i = 0; i <= 10; i++) g.lineTo(pw / 2 - (i % 2 ? 0 : 6), -ph / 2 + ph * i / 10);
    for (let i = 8; i >= 0; i--) g.lineTo(-pw / 2 + 8 + (pw - 16) * i / 8, ph / 2 - (i % 2 ? 0 : 1.5));
    for (let i = 10; i >= 0; i--) g.lineTo(-pw / 2 + (i % 2 ? 0 : 6), -ph / 2 + ph * i / 10);
    g.closePath();
    const pg = g.createLinearGradient(0, -ph / 2, 0, ph / 2);
    pg.addColorStop(0, mix('#f4f9fe', '#d9effc', frost)); pg.addColorStop(1, mix('#e3eef8', '#bfe2f8', frost));
    g.fillStyle = pg; g.fill(); g.strokeStyle = INK_ON; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-pw / 2 + 20, -ph / 2 + 12); g.lineTo(pw / 2 - 44, -ph / 2 + 10); g.stroke();
    for (let i = 0; i < 16; i++) {   // crystals dissolving inside
      const x = -pw / 2 + 24 + rnd(i, 3) * (pw - 48), y = -ph / 2 + 22 + rnd(i, 4) * (ph - 40), sz = (1 - frost * 0.85) * (3.5 + rnd(i, 5) * 3);
      if (sz < 0.6) continue;
      g.save(); g.translate(x, y); g.rotate(rnd(i, 6) * 3); g.fillStyle = '#ffffff'; g.strokeStyle = hexA(INK_ON, 0.45); g.lineWidth = 1;
      g.beginPath(); g.moveTo(0, -sz); g.lineTo(sz, 0); g.lineTo(0, sz); g.lineTo(-sz, 0); g.closePath(); g.fill(); g.stroke(); g.restore();
    }
    text(g, 'COLD PACK', 0, ph / 2 - 12, hexA(INK_ON, 0.45 + 0.2 * frost), 12, 700);
    g.restore();
    const hk = seg(u, 0.8, 1.3);
    HAND.fingers.forEach((f, i) => { const tx = f[0] + Math.sin(f[4]) * 64, ty = f[1] - 64; heatWave(g, p, tx, ty, lerp(tx, cx0, 0.15), cy0 - ph / 2 + 8, t, hk, { n: 1, off: i * 0.27, len: 18 }); });
    heatWave(g, p, 110, 214, cx0 - pw / 2 + 14, 232, t, hk, { n: 1, off: 0.6, len: 18 });
    [0, 1, 2].forEach(i => heatWave(g, p, 200 + i * 36, 318, 204 + i * 34, cy0 + ph / 2 - 8, t, hk, { n: 1, off: i * 0.33 + 0.1, len: 18 }));
    g.save(); g.translate(cx0, cy0); g.rotate(-0.07); g.strokeStyle = p.accent; g.lineWidth = 1.6; g.setLineDash([6, 5]); rrect(g, -pw / 2 - 12, -ph / 2 - 12, pw + 24, ph + 24, 12); g.stroke(); g.restore();
    text(g, 'system: the cold pack', 352, 204, p.accent, 12, 700, 'left');
    text(g, 'surroundings: your hand', 352, 318, p.dim, 12, 700, 'left');
    fade(g, hk, () => { text(g, 'heat', 352, 246, p.heat, 13, 700, 'left'); text(g, 'hand → pack', 352, 262, p.heat, 11, 700, 'left'); });
  });

  // ========== 6.1 a kettle boiling (also 6.4's worked example: o.T0 the starting temperature, o.label) ==========
  function kettleDraw(g, W, H, k, p, o) {
    o = o || {};
    const T0 = o.T0 == null ? 20 : o.T0, u = k.s >= 1 ? k.u : 0, t = k.t, heat = seg(u, 0.4, 7), Tw = lerp(T0, 100, ease(heat)), boil = seg(u, 6.4, 7);
    g.save(); g.fillStyle = p.dark ? '#26324d' : '#eef1f6'; rrect(g, 20, 150, 44, 60, 8); g.fill(); outline(g, p, 1.8); rrect(g, 20, 150, 44, 60, 8); g.stroke(); g.restore();
    g.save(); g.fillStyle = p.ink; [[35, 172], [49, 172]].forEach(q => { rrect(g, q[0] - 2, q[1] - 6, 4, 12, 2); g.fill(); }); g.restore();
    const cord = v => { const x0 = 64, y0 = 186, x1 = 196, y1 = 292; return { x: lerp(x0, x1, v), y: lerp(y0, y1, v) + Math.sin(v * Math.PI) * 26 }; };
    g.save(); g.strokeStyle = p.dark ? '#5a6584' : '#2b2f38'; g.lineWidth = 3.4; g.beginPath();
    for (let i = 0; i <= 30; i++) { const q = cord(i / 30); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); } g.stroke(); g.restore();
    // electrical energy along the cord: small sparks moving to the kettle while it is on
    if (k.s >= 1) for (let i = 0; i < 4; i++) { const q = cord(((t * 0.6 + i / 4) % 1)); g.save(); g.fillStyle = '#ffb020'; if (p.dark) { g.shadowColor = '#ffb020'; g.shadowBlur = 8; } circ(g, q.x, q.y, 3.2); g.restore(); }
    g.save(); g.fillStyle = p.dark ? '#2b3550' : '#3a4150'; rrect(g, 190, 284, 190, 22, 9); g.fill(); g.restore();
    g.save(); g.fillStyle = k.s >= 1 ? '#ffb020' : '#7a8596'; circ(g, 360, 295, 3.5); g.restore();
    const kx = 204, ky = 112, kw = 162, kh = 168, bot = ky + kh;
    const body = () => { g.beginPath(); g.moveTo(kx + 14, ky); g.lineTo(kx + kw - 14, ky); g.quadraticCurveTo(kx + kw, bot - 60, kx + kw - 2, bot - 10); g.quadraticCurveTo(kx + kw - 4, bot, kx + kw - 16, bot);
      g.lineTo(kx + 16, bot); g.quadraticCurveTo(kx + 4, bot, kx + 2, bot - 10); g.quadraticCurveTo(kx, bot - 60, kx + 14, ky); g.closePath(); };
    g.save(); body(); g.fillStyle = p.dark ? 'rgba(150,185,235,0.07)' : 'rgba(170,198,228,0.18)'; g.fill(); g.clip();
    const surf = ky + 52;
    g.fillStyle = hexA(mix(p.water, p.dark ? '#2f6db0' : '#9fd0f0', heat * 0.3), p.dark ? 0.85 : 0.8); g.fillRect(kx - 4, surf, kw + 8, kh);
    const nb = Math.round(heat > 0 ? 4 + 26 * heat * heat : 0);
    for (let i = 0; i < nb; i++) {
      const sp = 0.25 + rnd(i, 8) * 0.5, life = ((t * sp + rnd(i, 9)) % 1), x = kx + 18 + rnd(i, 10) * (kw - 36) + Math.sin(t * 3 + i) * 3;
      const y = lerp(bot - 14, surf + 6, life * (0.3 + heat * 0.7)), r = 1.5 + rnd(i, 11) * 2.5 + heat * 2 * life;
      g.strokeStyle = hexA('#ffffff', 0.85); g.lineWidth = 1.3; g.fillStyle = hexA('#ffffff', 0.25); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
    }
    g.restore();
    g.save(); g.strokeStyle = mix(p.coil, '#ff5a1f', ease(heat)); g.lineWidth = 3; g.beginPath(); g.ellipse(kx + kw / 2, bot - 8, kw * 0.34, 4, 0, 0, 7); g.stroke(); g.restore();
    g.save(); outline(g, p, 2.2); body(); g.stroke(); g.restore();
    // the spout: a small triangle off the top of the right wall (taste round 3)
    const spA = [kx + kw - 13, ky + 4], spB = [kx + kw - 9, ky + 36], spT = [kx + kw + 26, ky - 2];
    g.save(); g.beginPath(); g.moveTo(spA[0], spA[1]); g.lineTo(spT[0], spT[1]); g.lineTo(spB[0], spB[1]); g.closePath();
    g.fillStyle = p.dark ? 'rgba(150,185,235,0.1)' : 'rgba(205,222,240,0.85)'; g.fill(); outline(g, p, 2.2); g.lineJoin = 'round'; g.stroke(); g.restore();
    g.save(); outline(g, p, 2.2);
    g.lineWidth = p.dark ? 1.5 : 6; g.strokeStyle = p.dark ? '#7fb4ff' : '#3a4150'; g.beginPath(); g.moveTo(kx + 6, ky + 26); g.bezierCurveTo(kx - 46, ky + 30, kx - 46, bot - 40, kx + 4, bot - 34); g.stroke(); g.restore();
    g.save(); g.fillStyle = p.dark ? '#2b3550' : '#3a4150'; rrect(g, kx + 8, ky - 10, kw - 16, 12, 5); g.fill(); rrect(g, kx + kw / 2 - 12, ky - 18, 24, 9, 4); g.fill(); g.restore();
    g.save(); g.strokeStyle = p.dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.85)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(kx + kw - 24, ky + 30); g.lineTo(kx + kw - 22, bot - 30); g.stroke(); g.restore();
    if (boil > 0) for (let i = 0; i < 6; i++) {
      const life = ((t * 0.6 + i / 6) % 1), x = kx + kw + 30 + life * 28 + Math.sin(life * 8 + i) * 6, y = ky - 10 - life * 70;
      g.save(); g.globalAlpha = boil * (1 - life) * 0.75; g.fillStyle = p.dark ? '#c9d6ee' : '#ffffff'; g.strokeStyle = hexA(p.dark ? '#c9d6ee' : '#9aa6b8', 0.7); g.lineWidth = 1.2;
      g.beginPath(); g.arc(x, y, 7 + life * 12, 0, 7); g.fill(); g.stroke(); g.restore();
    }
    boundary(g, p, kx - 8, surf - 10, kw + 16, bot - surf + 14);
    text(g, 'system: the water', kx + kw / 2, 330, p.accent, 12, 700);
    // the water's temperature, on a probe through the lid
    probe(g, p, kx + kw - 44, ky - 40, bot - 24, Tw, { x: 76, y: 66 }, 1);
    if (o.label) text(g, o.label, 76, 104, p.dim, 11, 700);
    const hk = seg(u, 0.4, 0.9);
    [-0.3, -0.1, 0.1, 0.3].forEach((f, i) => heatWave(g, p, kx + kw / 2 + f * kw, bot - 14, kx + kw / 2 + f * kw * 0.7, surf + 30, t, hk, { n: 2, off: i * 0.21, len: 20 }));
    fade(g, hk, () => { text(g, 'heat', kx + kw + 12, bot - 30, p.heat, 13, 700, 'left'); text(g, 'element → water', kx + kw + 12, bot - 14, p.heat, 11, 700, 'left'); });
  }
  const kettle = framed(520, 340, (g, W, H, k, p) => kettleDraw(g, W, H, k, p));

  // ========== 6.1 a car engine: chemical → thermal → motion, most of it lost as heat ==========
  // One cylinder cut open: a spark plug, the fuel and air above the piston, a rod down to the crank and a flywheel.
  // Each time the piston reaches the top, the spark fires, the burning gas pushes the piston down and the flywheel
  // turns. Heat moves out through the cylinder walls into the coolant round them.
  const engine = framed(520, 340, (g, W, H, k, p) => {
    const on = k.s >= 1, t = k.t, cx = 170, cy = 298, R = 26, L = 84;
    const th = on ? Math.max(0, k.u - 0.6) * 4.2 : 0;   // crank angle; 0 = piston at the top
    const pinY = cy - (R * Math.cos(th) + Math.sqrt(L * L - R * R * Math.sin(th) ** 2)), pinX = cx;
    const crX = cx + R * Math.sin(th), crY = cy - R * Math.cos(th);
    const pTop = pinY - 22, bore = 92, cTop = 70, cBot = 250;
    const phase = ((th % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), fired = on && k.u > 0.6, burn = fired ? Math.max(0, 1 - phase / 1.6) : 0;
    // the engine block with coolant channels either side
    g.save(); g.fillStyle = p.dark ? '#2b3550' : '#9aa3b2'; rrect(g, cx - bore / 2 - 44, cTop - 24, bore + 88, cBot - cTop + 30, 10); g.fill();
    outline(g, p, 2); rrect(g, cx - bore / 2 - 44, cTop - 24, bore + 88, cBot - cTop + 30, 10); g.stroke(); g.restore();
    [-1, 1].forEach(sd => { g.save(); g.fillStyle = hexA(p.water, p.dark ? 0.95 : 1); rrect(g, cx + sd * (bore / 2 + 22) - 11, cTop - 8, 22, cBot - cTop - 10, 8); g.fill();
      outline(g, p, 1.4); rrect(g, cx + sd * (bore / 2 + 22) - 11, cTop - 8, 22, cBot - cTop - 10, 8); g.stroke(); g.restore(); });
    // inside the cylinder: the gas above the piston
    g.save(); g.fillStyle = p.dark ? '#0b1020' : '#f4f7fb'; g.fillRect(cx - bore / 2, cTop, bore, cBot - cTop); g.restore();
    const gasCol = burn > 0 ? mix('#ffe08a', '#ff7a2f', 1 - burn) : (p.dark ? '#2a3550' : '#e7ecf3');
    g.save(); g.globalAlpha = burn > 0 ? 0.35 + 0.6 * burn : 1; g.fillStyle = gasCol; g.fillRect(cx - bore / 2, cTop, bore, pTop - cTop); g.restore();
    for (let i = 0; i < 14; i++) {   // fuel and air particles, faster when burning
      const jx = Math.sin(t * (3 + burn * 9) + i * 1.7) * (4 + burn * 6), jy = Math.cos(t * (2.6 + burn * 9) + i) * (3 + burn * 5);
      const x = cx - bore / 2 + 8 + rnd(i, 31) * (bore - 16) + jx, y = cTop + 6 + rnd(i, 32) * Math.max(4, pTop - cTop - 12) + jy;
      g.save(); g.fillStyle = i % 3 ? (p.dark ? '#8c93b8' : '#9aa3b2') : '#e5533d'; circ(g, x, Math.min(y, pTop - 4), 2.6); g.restore();
    }
    // the cylinder walls
    g.save(); outline(g, p, 2.2); g.beginPath(); g.moveTo(cx - bore / 2, cTop); g.lineTo(cx - bore / 2, cBot); g.moveTo(cx + bore / 2, cTop); g.lineTo(cx + bore / 2, cBot);
    g.moveTo(cx - bore / 2, cTop); g.lineTo(cx + bore / 2, cTop); g.stroke(); g.restore();
    // the spark plug
    g.save(); g.fillStyle = '#eef0f3'; rrect(g, cx - 7, cTop - 44, 14, 24, 4); g.fill(); outline(g, p, 1.6); rrect(g, cx - 7, cTop - 44, 14, 24, 4); g.stroke();
    g.fillStyle = p.metal; g.fillRect(cx - 4, cTop - 20, 8, 22); g.restore();
    if (burn > 0.75) { g.save(); g.globalAlpha = (burn - 0.75) * 4; g.strokeStyle = '#ffd257'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx - 6, cTop + 4); g.lineTo(cx + 2, cTop + 10); g.lineTo(cx - 3, cTop + 14); g.lineTo(cx + 6, cTop + 20); g.stroke(); g.restore(); }
    // the flywheel (behind) and the crank
    g.save(); g.fillStyle = p.dark ? '#26324d' : '#d9dfe7'; g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.fill(); outline(g, p, 2); g.stroke();
    g.strokeStyle = p.metal; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = th + i * 2.094; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * 31, cy - Math.cos(a) * 31); g.stroke(); } g.restore();
    // the rod and the piston
    g.save(); g.strokeStyle = p.dark ? '#cfd8f2' : '#4a5160'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(pinX, pinY); g.lineTo(crX, crY); g.stroke(); g.restore();
    g.save(); g.fillStyle = p.metal; circ(g, crX, crY, 6); circ(g, cx, cy, 5); g.restore();
    g.save(); const pg = g.createLinearGradient(cx - bore / 2, 0, cx + bore / 2, 0); pg.addColorStop(0, shade(p.steel, -0.25)); pg.addColorStop(0.4, shade(p.steel, 0.35)); pg.addColorStop(1, shade(p.steel, -0.25));
    g.fillStyle = pg; rrect(g, cx - bore / 2 + 2, pTop, bore - 4, 34, 4); g.fill(); outline(g, p, 1.8); rrect(g, cx - bore / 2 + 2, pTop, bore - 4, 34, 4); g.stroke();
    g.strokeStyle = hexA(INK_ON, 0.4); g.lineWidth = 1.2; [8, 14].forEach(d => { g.beginPath(); g.moveTo(cx - bore / 2 + 4, pTop + d); g.lineTo(cx + bore / 2 - 4, pTop + d); g.stroke(); }); g.restore();
    // heat moves out through the walls into the coolant, the whole time the engine runs
    const hk = on ? seg(k.u, 0.8, 1.4) : 0;
    [-1, 1].forEach(sd => [0.3, 0.65].forEach((yy, j) => heatWave(g, p, cx + sd * (bore / 2 - 18), lerp(cTop, cBot, yy), cx + sd * (bore / 2 + 26), lerp(cTop, cBot, yy), t, hk, { n: 1, off: j * 0.4 + (sd > 0 ? 0.2 : 0), len: 18 })));
    // motion: an arrow round the flywheel
    if (on) { g.save(); g.strokeStyle = p.ink; g.lineWidth = 2.2; g.beginPath(); g.arc(cx, cy, 44, -0.6, 0.9); g.stroke();
      const ax = cx + Math.cos(0.9) * 44, ay = cy + Math.sin(0.9) * 44; g.fillStyle = p.ink; g.save(); g.translate(ax, ay); g.rotate(0.9 + Math.PI / 2); g.beginPath(); g.moveTo(7, 0); g.lineTo(-5, -6); g.lineTo(-5, 6); g.closePath(); g.fill(); g.restore(); g.restore(); }
    // labels
    text(g, 'fuel + air', cx + bore / 2 + 60, cTop + 22, p.dim, 11.5, 700, 'left');
    text(g, 'coolant', cx + bore / 2 + 60, cTop + 80, p.dim, 11.5, 700, 'left');
    text(g, 'motion', cx + 54, cy + 22, p.ink, 11.5, 700, 'left');
    fade(g, hk, () => { text(g, 'heat', cx + bore / 2 + 60, cTop + 120, p.heat, 13, 700, 'left'); text(g, 'cylinder → coolant', cx + bore / 2 + 60, cTop + 136, p.heat, 11, 700, 'left');
      text(g, 'most of the energy leaves as heat', 494, 300, p.heat, 11.5, 700, 'right'); });
  });

  // ========== 6.1 Types of energy: five panels, one per step ==========
  function panelFrame(g, p, x, y, w, h) {
    g.save(); g.fillStyle = p.dark ? '#111a30' : '#f6f8fb'; rrect(g, x, y, w, h, 12); g.fill(); g.strokeStyle = p.dark ? '#2a3550' : '#d7dce4'; g.lineWidth = 1.4; rrect(g, x, y, w, h, 12); g.stroke(); g.restore();
  }
  function sun(g, cx, cy, r, t) {
    g.save(); const gr = g.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.9); gr.addColorStop(0, 'rgba(255,214,90,0.9)'); gr.addColorStop(1, 'rgba(255,214,90,0)');
    g.fillStyle = gr; circ(g, cx, cy, r * 1.9); g.fillStyle = '#ffc93c'; circ(g, cx, cy, r); g.restore();
  }
  function leaf(g, x, y, s, ang) {
    g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.5, -s * 0.42, s, 0); g.quadraticCurveTo(s * 0.5, s * 0.42, 0, 0); g.closePath();
    g.fillStyle = '#4caf50'; g.fill(); g.strokeStyle = '#2b6b2e'; g.lineWidth = 1.6; g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 0.92, 0); g.stroke(); g.restore();
  }
  function flame(g, x, y, s, t) {
    g.save(); const fl = s * (1 + Math.sin(t * 13) * 0.06);
    g.beginPath(); g.moveTo(x, y - fl * 1.6); g.bezierCurveTo(x + fl * 0.75, y - fl * 0.6, x + fl * 0.5, y + fl * 0.3, x, y + fl * 0.3); g.bezierCurveTo(x - fl * 0.5, y + fl * 0.3, x - fl * 0.75, y - fl * 0.6, x, y - fl * 1.6);
    const gr = g.createLinearGradient(0, y - fl * 1.6, 0, y + fl * 0.3); gr.addColorStop(0, '#ffd257'); gr.addColorStop(0.6, '#ff8a1f'); gr.addColorStop(1, '#ff5a1f');
    g.fillStyle = gr; g.fill(); g.fillStyle = 'rgba(255,250,220,0.9)'; g.beginPath(); g.ellipse(x, y - fl * 0.1, fl * 0.2, fl * 0.38, 0, 0, 7); g.fill(); g.restore();
  }
  const NUC_P = '#f2a65a', NUC_N = '#c9ced8';
  function nucleus(g, p, cx, cy, n, r, seed) {
    for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, d = r * 0.9 * Math.sqrt(i / n); SD.sphere(g, p, cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.42, i % 2 ? NUC_N : NUC_P, '', INK_ON, false); }
  }
  const TYPES = [['radiant', 'sunlight on a leaf'], ['thermal', 'a hot pan'], ['chemical', 'a match'], ['nuclear', 'nuclei joining in the Sun'], ['potential', 'water behind a dam']];
  const energyTypes = framed(760, 300, (g, W, H, k, p) => {
    const t = k.t, pw = 140, gap = 8, x0 = (W - (pw * 5 + gap * 4)) / 2, y0 = 16, ph = 268;
    TYPES.forEach((ty, i) => {
      const a = clamp(k.f - i, 0, 1); if (a <= 0) return;
      const x = x0 + i * (pw + gap), cx = x + pw / 2, cy = y0 + 110;
      fade(g, a, () => {
        panelFrame(g, p, x, y0, pw, ph);
        if (i === 0) {   // light from the Sun reaches a leaf
          sun(g, x + 30, y0 + 40, 16, t);
          for (let j = 0; j < 3; j++) { const f = ((t * 0.7 + j / 3) % 1); g.save(); g.globalAlpha = Math.sin(Math.PI * f); g.strokeStyle = '#e0a400'; g.lineWidth = 2.4; g.lineCap = 'round';
            const sx = lerp(x + 46, cx + 14, f), sy = lerp(y0 + 56, cy + 30, f); g.beginPath(); g.moveTo(sx - 9, sy - 9); g.lineTo(sx + 3, sy + 3); g.stroke(); g.restore(); }
          g.save(); g.strokeStyle = '#2b6b2e'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx + 22, y0 + 196); g.quadraticCurveTo(cx + 16, cy + 60, cx + 10, cy + 30); g.stroke(); g.restore();
          leaf(g, cx + 10, cy + 30, 52, -0.5); leaf(g, cx + 16, cy + 70, 42, -2.6);
        } else if (i === 1) {   // a pan on a burner: heat moves from the flame into the pan
          hotPlate(g, p, cx, cy + 70, 104, 1);
          g.save(); g.fillStyle = p.metal; rrect(g, cx - 42, cy + 30, 84, 34, 6); g.fill(); g.fillRect(cx + 40, cy + 36, 22, 7); g.restore();
          [-24, 0, 24].forEach((dx, j) => heatWave(g, p, cx + dx, cy + 68, cx + dx, cy + 40, t, 1, { n: 1, off: j * 0.33, len: 14, speed: 0.8 }));
        } else if (i === 2) {   // a match burning
          g.save(); g.translate(cx - 6, cy + 70); g.rotate(-0.25); g.fillStyle = '#e8c48a'; rrect(g, -4, -80, 8, 96, 2); g.fill(); g.strokeStyle = hexA(INK_ON, 0.6); g.lineWidth = 1.2; rrect(g, -4, -80, 8, 96, 2); g.stroke();
          g.fillStyle = '#8a2a1e'; g.beginPath(); g.ellipse(0, -84, 6.5, 9, 0, 0, 7); g.fill(); flame(g, 0, -92, 18, t); g.restore();
        } else if (i === 3) {   // two small nuclei join, with a flash
          const f = (t * 0.45) % 1, join = ease(seg(f, 0.1, 0.5));
          nucleus(g, p, lerp(cx - 42, cx - 9, join), cy, 5, 18, 0); nucleus(g, p, lerp(cx + 42, cx + 9, join), cy, 5, 18, 1);
          const fl = seg(f, 0.48, 0.52) * (1 - seg(f, 0.52, 0.9));
          if (fl > 0) { g.save(); g.globalAlpha = fl; const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 60); gr.addColorStop(0, 'rgba(255,250,220,0.95)'); gr.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = gr; circ(g, cx, cy, 60); g.restore(); }
        } else {   // water held behind a dam, falling through
          const db = y0 + 196;
          g.save(); g.fillStyle = hexA(p.water, 1); g.beginPath(); g.moveTo(x + 8, cy - 40); g.lineTo(cx + 2, cy - 40); g.lineTo(cx + 2, db); g.lineTo(x + 8, db); g.closePath(); g.fill();
          g.fillStyle = p.dark ? '#5a6584' : '#b7c0cc'; g.beginPath(); g.moveTo(cx, cy - 56); g.lineTo(cx + 16, cy - 56); g.lineTo(cx + 34, db); g.lineTo(cx, db); g.closePath(); g.fill(); outline(g, p, 1.8); g.stroke();
          g.fillStyle = hexA(p.water, 1); g.fillRect(cx + 34, db - 16, x + pw - 8 - cx - 34, 16);
          for (let j = 0; j < 5; j++) { const f = ((t * 0.9 + j / 5) % 1); g.fillStyle = hexA(p.dark ? '#7fb4ff' : '#4a90d9', 0.8); circ(g, cx + 22 + f * 30, lerp(db - 40, db - 16, f), 3); }
          g.restore();
          varrow(g, x + 22, cy - 32, db - 8, p.dim, 1.6);
        }
        text(g, ty[0], cx, y0 + ph - 38, p.ink, 15, 700);
        text(g, ty[1], cx, y0 + ph - 18, p.dim, 11, 700);
      });
    });
  });

  // ========== 6.1 Thermal and chemical energy, up close ==========
  // thermal: the particles in a pan move faster as heat moves in from the burner. chemical: CH₄ and 2 O₂ burn; the
  // bonds rearrange into CO₂ and 2 H₂O and heat moves out into the air.
  const CMB = {   // atoms (C, H ×4, O ×4) before and after, around (0, 0)
    el: ['C', 'H', 'H', 'H', 'H', 'O', 'O', 'O', 'O'],
    r: [[-50, 0], [-50, -32], [-50, 32], [-82, 0], [-18, 0], [30, -40], [66, -40], [30, 40], [66, 40]],
    p: [[-24, -50], [34, -2], [86, -2], [34, 72], [86, 72], [-62, -50], [14, -50], [60, 22], [60, 52]],
    rb: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [5, 6, 2], [7, 8, 2]],
    pb: [[0, 5, 2], [0, 6, 2], [7, 1, 1], [7, 2, 1], [8, 3, 1], [8, 4, 1]]
  };
  function stick(g, p, a, b, n, alpha) {
    if (alpha <= 0) return;
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * 3.2, ny = dx / L * 3.2;
    g.save(); g.globalAlpha *= alpha; g.strokeStyle = p.dark ? '#cfd8f2' : INK_ON; g.lineWidth = 2.6;
    for (let i = 0; i < n; i++) { const o = n === 1 ? 0 : (i - 0.5) * 2; g.beginPath(); g.moveTo(a[0] + nx * o, a[1] + ny * o); g.lineTo(b[0] + nx * o, b[1] + ny * o); g.stroke(); }
    g.restore();
  }
  function combust(g, p, ox, oy, sc, kk, t) {
    const pos = CMB.r.map((q, i) => { const e = ease(kk), m = Math.sin(Math.PI * e) * 18;
      return [ox + sc * lerp(q[0], CMB.p[i][0], e) + Math.sin(t * 3 + i) * m * 0.2, oy + sc * lerp(q[1], CMB.p[i][1], e) + Math.cos(t * 3.3 + i) * m * 0.2]; });
    CMB.rb.forEach(b => stick(g, p, pos[b[0]], pos[b[1]], b[2], 1 - seg(kk, 0, 0.45)));
    CMB.pb.forEach(b => stick(g, p, pos[b[0]], pos[b[1]], b[2], seg(kk, 0.55, 1)));
    pos.forEach((q, i) => SD.sphere(g, p, q[0], q[1], (CMB.el[i] === 'H' ? 8 : 11.5) * sc, AT[CMB.el[i]], CMB.el[i], CMB.el[i] === 'C' ? '#ffffff' : INK_ON));
    return pos;
  }
  const focus = framed(760, 320, (g, W, H, k, p) => {
    const t = k.t;
    // thermal
    fade(g, clamp(k.f, 0, 1), () => {
      const cx = 220, u1 = k.s >= 1 ? (k.s === 1 ? k.u : 99) : 0, hot = ease(seg(u1, 0.3, 6));
      text(g, 'thermal energy: particles moving', cx, 24, p.ink, 14, 700);
      hotPlate(g, p, cx, 262, 200, k.s >= 1 ? 1 : 0);
      g.save(); g.fillStyle = hexA(p.water, 0.85); rrect(g, cx - 90, 120, 180, 132, 8); g.fill(); g.restore();
      for (let i = 0; i < 22; i++) {
        const sp = 0.6 + hot * 2.6, x = cx - 80 + A.tri(rnd(i, 1) * 160 + t * sp * 30 * (0.5 + rnd(i, 2)), 0, 160), y = 130 + A.tri(rnd(i, 3) * 112 + t * sp * 24 * (0.5 + rnd(i, 4)), 0, 112);
        SD.sphere(g, p, x, y, 6.5, p.dark ? '#8c93b8' : '#c9d6e6', '', INK_ON, false);
      }
      g.save(); g.strokeStyle = p.metal; g.lineWidth = 5; rrect(g, cx - 92, 104, 184, 152, 10); g.stroke(); g.fillStyle = p.metal; g.fillRect(cx + 92, 116, 40, 9); g.restore();
      [-50, 0, 50].forEach((dx, j) => heatWave(g, p, cx + dx, 264, cx + dx, 236, t, k.s >= 1 ? 1 : 0, { n: 1, off: j * 0.33, len: 16, speed: 0.8 }));
      probe(g, p, cx - 56, 70, 210, lerp(20, 60, hot), { x: cx - 150, y: 92 }, 1);
    });
    // chemical
    fade(g, clamp(k.f - 1, 0, 1), () => {
      const cx = 560, u2 = k.s >= 2 ? k.u : 0, kk = seg(u2, 0.6, 2.4);
      text(g, 'chemical energy: stored in bonds', cx, 24, p.ink, 14, 700);
      const fl = seg(u2, 0.4, 0.7) * (1 - seg(u2, 1.4, 2.2));
      if (fl > 0) { g.save(); g.globalAlpha = fl; const gr = g.createRadialGradient(cx, 170, 0, cx, 170, 120); gr.addColorStop(0, 'rgba(255,214,90,0.85)'); gr.addColorStop(1, 'rgba(255,138,31,0)'); g.fillStyle = gr; circ(g, cx, 170, 120); g.restore(); }
      combust(g, p, cx - 6, 160, 1.15, kk, t);
      const hk = seg(u2, 1.8, 2.4);
      [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.3], [0, 1.3]].forEach(([dx, dy], j) => heatWave(g, p, cx + dx * 70, 170 + dy * 62, cx + dx * 140, 170 + dy * 100, t, hk, { n: 1, off: j * 0.17, len: 18 }));
      text(g, kk < 0.5 ? 'CH₄ + 2 O₂' : 'CO₂ + 2 H₂O', cx, 292, p.ink, 14, 700);
      fade(g, hk, () => text(g, 'heat: the reaction → the air', cx, 312, p.heat, 12, 700));
    });
  });

  // ========== 6.2 Up and over ==========
  // r: { eq, a: [el, el], b: [el, el], R, P (levels from the top, 0..1), dh: 'ΔH = −184.6 kJ', exo }
  // f: 0 reactants · 1 the climb to the activated complex · 2 down to products · 3 Eₐ · 4 ΔH
  function curveY(r, s) {
    const base = lerp(r.R, r.P, ease(seg(s, 0.32, 0.72)));
    return base - 0.36 * Math.exp(-Math.pow((s - 0.5) / 0.13, 2));
  }
  function upAtoms(g, p, r, cx, cy, kk, rad) {
    const d = rad * 2.1, a = kk < 0.5 ? ease(kk / 0.5) : 1, b = kk > 0.5 ? ease((kk - 0.5) / 0.5) : 0;
    const R0 = { Ha: [-d * 1.3, -rad * 1.05], Hb: [-d * 1.3, rad * 1.05], Ca: [d * 1.3, -rad * 1.25], Cb: [d * 1.3, rad * 1.25] };
    const C0 = { Ha: [-d * 0.55, -d * 0.62], Hb: [-d * 0.55, d * 0.62], Ca: [d * 0.6, -d * 0.62], Cb: [d * 0.6, d * 0.62] };
    const P0 = { Ha: [-d * 0.62, -d * 1.4], Hb: [-d * 0.62, d * 1.4], Ca: [d * 0.62, -d * 1.4], Cb: [d * 0.62, d * 1.4] };
    const pos = {};
    Object.keys(R0).forEach(key => { const q = R0[key].map((v, i) => lerp(v, C0[key][i], a)).map((v, i) => lerp(v, P0[key][i], b)); pos[key] = [cx + q[0], cy + q[1]]; });
    const old = kk < 0.38 ? 1 : kk < 0.62 ? 0.5 : 0, nw = kk < 0.38 ? 0 : kk < 0.62 ? 0.5 : 1;
    const bond = (A1, B1, f) => { if (f <= 0) return; g.save(); g.strokeStyle = p.dark ? '#cfd8f2' : INK_ON; g.lineWidth = 3; if (f < 1) g.setLineDash([3, 3]);
      g.beginPath(); g.moveTo(pos[A1][0], pos[A1][1]); g.lineTo(pos[B1][0], pos[B1][1]); g.stroke(); g.restore(); };
    bond('Ha', 'Hb', old); bond('Ca', 'Cb', old); bond('Ha', 'Ca', nw); bond('Hb', 'Cb', nw);
    const rr = el => el === 'H' ? rad * 0.8 : el === 'Cl' ? rad * 1.05 : rad * 0.95;
    [['Ha', r.a], ['Hb', r.a], ['Ca', r.b], ['Cb', r.b]].forEach(([key, el]) => SD.sphere(g, p, pos[key][0], pos[key][1], rr(el), AT[el], el, el === 'N' ? '#ffffff' : INK_ON));
  }
  function upOver(r) {
    return framed(560, 360, (g, W, H, k, p) => {
      const f = k.f, t = k.t, x0 = 74, x1 = W - 26, yT = 96, yB = H - 52, X = s => lerp(x0, x1, s), Y = e => lerp(yT, yB, e);
      text(g, r.eq, W / 2, 28, p.ink, 16, 700);
      g.save(); g.strokeStyle = p.ink; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x0 - 18, yT - 20); g.lineTo(x0 - 18, yB + 12); g.lineTo(x1, yB + 12); g.stroke(); g.restore();
      g.save(); g.translate(x0 - 32, (yT + yB) / 2); g.rotate(-Math.PI / 2); text(g, 'potential energy', 0, 0, p.dim, 11.5, 700); g.restore();
      text(g, 'reaction progress →', (x0 + x1) / 2, yB + 34, p.dim, 11.5, 700);
      g.save(); g.strokeStyle = p.ink; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
      for (let i = 0; i <= 140; i++) { const s = i / 140; i ? g.lineTo(X(s), Y(curveY(r, s))) : g.moveTo(X(s), Y(curveY(r, s))); } g.stroke(); g.restore();
      const ride = clamp(f / 2, 0, 1), s = lerp(0.07, 0.93, ride);
      let peak = 1; for (let i = 0; i <= 100; i++) peak = Math.min(peak, curveY(r, i / 100));
      upAtoms(g, p, r, X(s), Y(curveY(r, s)) - 36 - 12 * ease(seg(ride, 0.5, 1)), ride, 9.5);
      if (ride > 0.42 && ride < 0.58) { g.save(); g.strokeStyle = p.dim; g.setLineDash([4, 4]); g.lineWidth = 1.2; rrect(g, X(s) - 38, Y(curveY(r, s)) - 72, 76, 70, 8); g.stroke(); g.restore(); }
      text(g, 'reactants', X(0.1), Y(r.R) + 22, p.ink, 12.5, 700);
      fade(g, seg(f, 0.85, 1), () => text(g, 'activated complex', X(0.5) + 50, Y(peak) - 6, p.dim, 12.5, 700, 'left'));
      fade(g, seg(f, 1.85, 2), () => text(g, 'products', X(0.9), Y(r.P) + 22, p.ink, 12.5, 700));
      const ea = clamp(f - 2, 0, 1);
      if (ea > 0) {
        g.save(); g.globalAlpha = ea; g.strokeStyle = p.dim; g.setLineDash([3, 4]); g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(X(0.04), Y(r.R)); g.lineTo(X(0.34), Y(r.R)); g.stroke();
        g.beginPath(); g.moveTo(X(0.32), Y(peak)); g.lineTo(X(0.5), Y(peak)); g.stroke(); g.restore();
        fade(g, ea, () => varrow(g, X(0.33), Y(r.R), Y(peak), p.ink, 2.2, 'Eₐ', 'left', null, 13));
      }
      const dh = clamp(f - 3, 0, 1);
      if (dh > 0) {
        g.save(); g.globalAlpha = dh; g.strokeStyle = p.dim; g.setLineDash([3, 4]); g.lineWidth = 1.2;
        const from = r.exo ? r.R : r.P, xs = r.exo ? [X(0.62), X(0.82)] : [X(0.18), X(0.8)];
        g.beginPath(); g.moveTo(xs[0], Y(from)); g.lineTo(xs[1], Y(from)); g.stroke(); g.restore();
        fade(g, dh, () => { varrow(g, X(0.79), Y(r.R), Y(r.P), p.heat, 2.8); text(g, 'ΔH', X(0.79) - 9, (Y(r.R) + Y(r.P)) / 2 + 4, p.heat, 13, 700, 'right');
          text(g, r.dh, x1, 66, p.heat, 14, 700, 'right'); text(g, r.exo ? 'heat released: exothermic' : 'heat absorbed: endothermic', x1, 84, p.heat, 12, 700, 'right'); });
      }
    });
  }
  const upExo = upOver({ eq: 'H₂(g) + Cl₂(g) → 2 HCl(g)', a: 'H', b: 'Cl', R: 0.58, P: 0.84, dh: 'ΔH = −184.6 kJ', exo: true });
  const upEndo = upOver({ eq: 'N₂(g) + O₂(g) → 2 NO(g)', a: 'N', b: 'O', R: 0.84, P: 0.6, dh: 'ΔH = +180.8 kJ', exo: false });

  // ========== 6.2 Two reactions in a beaker ==========
  // left: Mg ribbon in HCl (exothermic; the same run as Part 6.5's Mg example, 21.50 → 32.99 °C).
  // right: NH₄NO₃ dissolving (endothermic, the cold pack; 20.0 g in 100.0 g of water, 22.0 → 6.6 °C).
  function demoBeaker(g, p, cx, k, kind, run, t) {
    const w = 150, h = 170, x = cx - w / 2, y = 96, surf = y + 52, bot = y + h;
    const prog = ease(seg(run, 0.4, 6.5));
    const T = kind === 'mg' ? lerp(21.5, 32.99, prog) : lerp(22.0, 6.6, prog);
    if (kind === 'nh4' && prog > 0.3) {   // frost on the outside of the glass
      g.save(); g.globalAlpha = seg(prog, 0.3, 1) * 0.8; g.fillStyle = p.dark ? 'rgba(220,235,255,0.25)' : 'rgba(225,240,252,0.9)'; rrect(g, x - 3, surf + 4, w + 6, bot - surf - 2, 14); g.fill(); g.restore();
    }
    SD.beaker(g, p, x, y, w, h, surf, { col: p.dark ? '#5a8fd0' : '#bfe0f5', a: 0.7 }, { inside: () => {
      if (kind === 'mg') {
        const len = 84 * (1 - prog * 0.8);   // the ribbon on the bottom, getting shorter, fizzing
        g.save(); g.fillStyle = '#a8b2bf'; rrect(g, cx - len / 2, bot - 22, len, 10, 2); g.fill(); g.strokeStyle = hexA(INK_ON, 0.6); g.lineWidth = 1.2; rrect(g, cx - len / 2, bot - 22, len, 10, 2); g.stroke(); g.restore();
        if (run > 0.2) for (let i = 0; i < 18; i++) { const life = ((t * (0.5 + rnd(i, 2) * 0.6) + rnd(i, 3)) % 1), bx = cx - len / 2 + rnd(i, 4) * len + Math.sin(t * 4 + i) * 2;
          g.save(); g.strokeStyle = hexA('#ffffff', 0.9); g.lineWidth = 1.2; g.fillStyle = hexA('#ffffff', 0.3); g.beginPath(); g.arc(bx, lerp(bot - 22, surf + 4, life), 1.6 + life * 2.4, 0, 7); g.fill(); g.stroke(); g.restore(); }
        if (run > 0.2 && prog < 1) [[-1, -0.3], [1, -0.3], [-0.5, -1], [0.5, -1]].forEach(([dx, dy], j) => heatWave(g, p, cx + dx * 30, bot - 34 + dy * 8, cx + dx * 62, bot - 34 + dy * 66, t, seg(run, 0.3, 0.8), { n: 1, off: j * 0.25, len: 20 }));
      } else {
        const left = 1 - prog;   // crystals on the bottom, dissolving
        for (let i = 0; i < 16; i++) { const sz = (3 + rnd(i, 7) * 4) * left; if (sz < 0.6) continue;
          g.save(); g.translate(cx - 50 + rnd(i, 8) * 100, bot - 14 - rnd(i, 9) * 10); g.rotate(rnd(i, 10) * 3); g.fillStyle = '#ffffff'; g.strokeStyle = hexA(INK_ON, 0.5); g.lineWidth = 1;
          g.beginPath(); g.moveTo(0, -sz); g.lineTo(sz, 0); g.lineTo(0, sz); g.lineTo(-sz, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); }
        if (run > 0.2 && prog < 1) [[-1, -0.3], [1, -0.3], [-0.5, -1], [0.5, -1]].forEach(([dx, dy], j) => heatWave(g, p, cx + dx * 62, bot - 22 + dy * 66, cx + dx * 26, bot - 22 + dy * 10, t, seg(run, 0.3, 0.8), { n: 1, off: j * 0.25, len: 20 }));
      }
    } });
    probe(g, p, cx + 44, y - 46, bot - 30, T, { x: cx + (kind === 'mg' ? -96 : 96), y: 66 }, kind === 'mg' ? 2 : 1);
    return T;
  }
  const demo = framed(760, 340, (g, W, H, k, p) => {
    const t = k.t, runA = k.s === 1 ? k.u : k.s > 1 ? 99 : 0, runB = k.s === 2 ? k.u : 0;
    demoBeaker(g, p, 210, k, 'mg', runA, t);
    text(g, 'Mg(s) in HCl(aq)', 210, 300, p.ink, 14, 700);
    fade(g, seg(runA, 0.3, 0.8), () => text(g, 'heat: the reaction → the water', 210, 322, p.heat, 12, 700));
    fade(g, clamp(k.f - 1, 0, 1), () => {
      demoBeaker(g, p, 550, k, 'nh4', runB, t);
      text(g, 'NH₄NO₃(s) in water', 550, 300, p.ink, 14, 700);
      fade(g, seg(runB, 0.3, 0.8), () => text(g, 'heat: the water → the dissolving solid', 550, 322, p.heat, 12, 700));
    });
  });

  // ========== 6.3 Types of enthalpy: five panels, the plan's Table 6.3 values ==========
  const ENTH = [['neutralization', '−56.2 kJ/mol', 'out'], ['ionization', '+56.2 kJ/mol', 'in'], ['fusion', '+6.01 kJ/mol', 'in'], ['vaporization', '+44.0 kJ/mol', 'in'], ['reaction', '−180.2 kJ', 'out']];
  const ACID = '#d62828', BASE = '#5b5fd6', NEUT = '#e4ebf3';
  const enthTypes = framed(760, 320, (g, W, H, k, p) => {
    const t = k.t, pw = 140, gap = 8, x0 = (W - (pw * 5 + gap * 4)) / 2, y0 = 12, ph = 296;
    ENTH.forEach((en, i) => {
      const a = clamp(k.f - i, 0, 1); if (a <= 0) return;
      const x = x0 + i * (pw + gap), cx = x + pw / 2, cy = y0 + 118, cyc = (t * 0.3 + i * 0.2) % 1;
      fade(g, a, () => {
        panelFrame(g, p, x, y0, pw, ph);
        if (i < 2) {   // H₃O⁺ + OH⁻ ⇄ 2 H₂O
          const kk = ease(seg(cyc, 0.1, 0.5)), fwd = i === 0;
          const m = fwd ? kk : 1 - kk;   // 0 = ions apart, 1 = two waters
          SD.sphere(g, p, lerp(cx - 38, cx - 14, m), cy - 6, 15, m > 0.98 ? NEUT : ACID, m > 0.98 ? 'H₂O' : 'H₃O⁺', m > 0.98 ? INK_ON : '#ffffff');
          SD.sphere(g, p, lerp(cx + 38, cx + 14, m), cy + 6, 14, m > 0.98 ? NEUT : BASE, m > 0.98 ? 'H₂O' : 'OH⁻', m > 0.98 ? INK_ON : '#ffffff');
          const hw = fwd ? seg(cyc, 0.45, 0.6) * (1 - seg(cyc, 0.85, 1)) : seg(cyc, 0.02, 0.12) * (1 - seg(cyc, 0.4, 0.55));
          [[-1, -1], [1, -1], [0, 1.2]].forEach(([dx, dy], j) => fwd ? heatWave(g, p, cx + dx * 26, cy + dy * 26, cx + dx * 56, cy + dy * 60, t, hw, { n: 1, off: j * 0.3, len: 14 })
            : heatWave(g, p, cx + dx * 56, cy + dy * 60, cx + dx * 26, cy + dy * 26, t, hw, { n: 1, off: j * 0.3, len: 14 }));
        } else if (i === 2) {   // an ice cube melting into a puddle; heat moves in from the air
          const mk = ease(seg(cyc, 0.05, 0.8)), s = 54 * (1 - mk * 0.45);
          g.save(); g.fillStyle = hexA(p.water, 0.9); g.beginPath(); g.ellipse(cx, cy + 42, 20 + mk * 36, 5 + mk * 5, 0, 0, 7); g.fill(); g.restore();
          g.save(); g.fillStyle = p.dark ? 'rgba(200,225,255,0.55)' : 'rgba(220,240,255,0.95)'; g.strokeStyle = p.dark ? '#a9c6f2' : '#4a90d9'; g.lineWidth = 1.8;
          rrect(g, cx - s / 2, cy + 42 - s, s, s, 8 + mk * 6); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - s / 2 + 8, cy + 42 - s + 8); g.lineTo(cx - s / 2 + 8, cy + 30); g.stroke(); g.restore();
          [[-1, -0.7], [1, -0.7], [0, -1.2]].forEach(([dx, dy], j) => heatWave(g, p, cx + dx * 60, cy + 20 + dy * 60, cx + dx * 30, cy + 20 + dy * 30, t, 1 - seg(cyc, 0.8, 0.9), { n: 1, off: j * 0.3, len: 14 }));
        } else if (i === 3) {   // water boiling; heat moves in from below
          SD.beaker(g, p, cx - 40, cy - 30, 80, 90, cy, { col: p.dark ? '#5a8fd0' : '#bfe0f5', a: 0.7 }, { ticks: false, shadow: false, inside: () => {
            for (let j = 0; j < 10; j++) { const life = ((t * (0.6 + rnd(j, 5) * 0.5) + rnd(j, 6)) % 1); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.2; g.beginPath(); g.arc(cx - 30 + rnd(j, 7) * 60, lerp(cy + 52, cy + 4, life), 2 + life * 3, 0, 7); g.stroke(); }
          } });
          hotPlate(g, p, cx, cy + 62, 96, 1);
          [-18, 18].forEach((dx, j) => heatWave(g, p, cx + dx, cy + 66, cx + dx, cy + 40, t, 1, { n: 1, off: j * 0.5, len: 14, speed: 0.8 }));
          for (let j = 0; j < 3; j++) { const life = ((t * 0.5 + j / 3) % 1); g.save(); g.globalAlpha = (1 - life) * 0.7; g.fillStyle = p.dark ? '#c9d6ee' : '#ffffff'; g.strokeStyle = hexA('#9aa6b8', 0.7); g.beginPath(); g.arc(cx + Math.sin(life * 6 + j) * 10, cy - 36 - life * 40, 5 + life * 8, 0, 7); g.fill(); g.stroke(); g.restore(); }
        } else {   // MgCl₂ + 2 Na → 2 NaCl + Mg, in a crucible, heat out
          g.save(); g.beginPath(); g.moveTo(cx - 36, cy - 4); g.lineTo(cx + 36, cy - 4); g.lineTo(cx + 26, cy + 46); g.lineTo(cx - 26, cy + 46); g.closePath();
          g.fillStyle = p.dark ? '#c3c9d6' : '#eef0f3'; g.fill(); outline(g, p, 2); g.stroke(); g.restore();
          const glow = 0.5 + 0.5 * Math.sin(t * 5); g.save(); g.fillStyle = mix('#ff8a1f', '#ffd257', glow); g.beginPath(); g.ellipse(cx, cy - 4, 30, 6, 0, 0, 7); g.fill(); g.restore();
          [[-1, -1], [1, -1], [0, -1.3]].forEach(([dx, dy], j) => heatWave(g, p, cx + dx * 22, cy - 14 + dy * 8, cx + dx * 50, cy - 14 + dy * 52, t, 1, { n: 1, off: j * 0.33, len: 14 }));
        }
        text(g, en[0], cx, y0 + ph - 62, p.ink, 14, 700);
        text(g, en[1], cx, y0 + ph - 38, p.heat, 14, 700);
        text(g, en[2] === 'out' ? 'heat released' : 'heat absorbed', cx, y0 + ph - 18, p.dim, 11.5, 700);
      });
    });
  });

  // ========== 6.3 Standard enthalpy of formation ==========
  // the elements in their standard states come together into 1 mol of the compound; heat moves out into the air.
  // Each step shows one: H₂O(l), CO₂(g), CaCO₃(s), then O₂(g), an element already in its standard state (ΔH°f = 0).
  const FORM = [
    { eq: 'H₂(g) + ½ O₂(g) → H₂O(l)', dh: 'ΔH°f = −285.8 kJ/mol',
      at: [['H', -150, -18, 104, -22], ['H', -150, 18, 136, -22], ['O', -23, 0, 120, 6]],
      rb: [[0, 1, 1]], pb: [[2, 0, 1], [2, 1, 1]], lab: [['H₂', -150, 56], ['½ O₂', -23, 56], ['H₂O', 120, 56]] },
    { eq: 'C(graphite) + O₂(g) → CO₂(g)', dh: 'ΔH°f = −393.5 kJ/mol',
      at: [['C', -150, 0, 120, 0], ['O', -36, 0, 88, 0], ['O', 0, 0, 152, 0]],
      rb: [[1, 2, 2]], pb: [[0, 1, 2], [0, 2, 2]], graphite: true, lab: [['C(graphite)', -150, 56], ['O₂', -18, 56], ['CO₂', 120, 56]] },
    { eq: 'Ca(s) + C(graphite) + 3/2 O₂(g) → CaCO₃(s)', dh: 'ΔH°f = −1206.9 kJ/mol',
      at: [['Ca', -210, 0, 76, 0], ['C', -120, 0, 150, 0], ['O', -44, -22, 150, -34], ['O', -10, -22, 120, 18], ['O', -27, 22, 180, 18]],
      rb: [[2, 3, 2]], pb: [[1, 2, 2], [1, 3, 1], [1, 4, 1]], graphite: true, metal: true, lab: [['Ca(s)', -210, 56], ['C(graphite)', -120, 56], ['3/2 O₂', -18, 56], ['CaCO₃', 130, 56]] },
    { eq: 'O₂(g) → O₂(g)', dh: 'ΔH°f = 0', zero: true,
      at: [['O', -150, 0, -150, 0], ['O', -114, 0, -114, 0], ['O', 102, 0, 102, 0], ['O', 138, 0, 138, 0]], rb: [[0, 1, 2], [2, 3, 2]], pb: [], lab: [['O₂', -132, 56], ['O₂', 120, 56]] }
  ];
  const formation = framed(640, 300, (g, W, H, k, p) => {
    const i = clamp(k.s, 1, 4) - 1, F = FORM[i], t = k.t, u = k.s >= 1 ? k.u : 0, kk = F.zero ? 0 : ease(seg(u, 0.5, 2.2)), cx = W / 2 + 10, cy = 150;
    if (k.s < 1) { text(g, 'formation: 1 mol of a compound from its elements', W / 2, H / 2, p.dim, 15, 700); return; }
    text(g, F.eq, W / 2, 34, p.ink, 17, 700);
    text(g, F.dh, W / 2, 62, F.zero ? p.ink : p.heat, 15, 700);
    // graphite: a small sheet of hexagons under the C atom; calcium metal: a block
    F.at.forEach((a, j) => {
      const sx = cx + a[1], sy = cy + a[2];
      if (a[0] === 'C' && F.graphite) fade(g, 1 - 0.72 * kk, () => { g.save(); g.strokeStyle = p.dark ? '#8f9ab8' : '#4a4f57'; g.lineWidth = 1.6;
        for (let q = -1; q <= 1; q++) { const hx = sx + q * 22, hy = sy + 26; g.beginPath(); for (let v = 0; v <= 6; v++) { const an = v / 6 * Math.PI * 2 + Math.PI / 6; v ? g.lineTo(hx + Math.cos(an) * 12, hy + Math.sin(an) * 12) : g.moveTo(hx + Math.cos(an) * 12, hy + Math.sin(an) * 12); } g.stroke(); }
        g.restore(); });
      if (a[0] === 'Ca' && F.metal) fade(g, 1 - 0.72 * kk, () => { g.save(); g.fillStyle = p.dark ? '#5a6584' : '#c9ced8'; rrect(g, sx - 24, sy + 16, 48, 18, 4); g.fill(); outline(g, p, 1.4); rrect(g, sx - 24, sy + 16, 48, 18, 4); g.stroke(); g.restore(); });
    });
    const R = a => a[0] === 'H' ? 10 : a[0] === 'Ca' ? 16 : 13.5, start = F.at.map(a => [cx + a[1], cy + a[2]]);
    // the elements stay behind, faint, so the picture still reads "these elements → this compound"
    if (kk > 0 && !F.zero) fade(g, 0.28 * seg(kk, 0, 0.3), () => { F.rb.forEach(b => stick(g, p, start[b[0]], start[b[1]], b[2], 1));
      F.at.forEach((a, j) => SD.sphere(g, p, start[j][0], start[j][1], R(a), AT[a[0]], a[0], a[0] === 'C' ? '#ffffff' : INK_ON, false)); });
    const pos = F.at.map(a => [lerp(cx + a[1], cx + a[3], kk), lerp(cy + a[2], cy + a[4], kk)]);
    F.rb.forEach(b => stick(g, p, pos[b[0]], pos[b[1]], b[2], F.zero ? 1 : 1 - seg(kk, 0, 0.4)));
    if (!F.zero) F.pb.forEach(b => stick(g, p, pos[b[0]], pos[b[1]], b[2], seg(kk, 0.6, 1)));
    F.at.forEach((a, j) => SD.sphere(g, p, pos[j][0], pos[j][1], R(a), AT[a[0]], a[0], a[0] === 'C' ? '#ffffff' : INK_ON));
    F.lab.forEach((l, j) => fade(g, j < F.lab.length - 1 ? 1 : (F.zero ? 1 : seg(kk, 0.8, 1)), () => text(g, l[0], cx + l[1], cy + l[2] + 30, p.dim, 13, 700)));
    harrow(g, cx + 30, cy + 86, cx + 62, p.ink, 2);
    if (!F.zero) { const hk = seg(kk, 0.7, 1); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy], j) => heatWave(g, p, cx + 120 + dx * 44, cy + dy * 34, cx + 120 + dx * 96, cy + dy * 76, t, hk, { n: 1, off: j * 0.25, len: 16 })); }
    else text(g, 'already an element in its standard state', W / 2, H - 14, p.dim, 13, 700);
  });

  global.ThermoDraw = { pal, text, measure, heatWave, varrow, harrow, probe, reader, boundary, fade, hotPlate, framed, seg, lerp, fix, INK_ON, kettleDraw, stick, combust,
    systems, icePack, kettle, engine, energyTypes, focus, upExo, upEndo, demo, enthTypes, formation };
})(window);
