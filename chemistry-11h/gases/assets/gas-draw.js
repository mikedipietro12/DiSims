/* GasDraw: the pictures for the Gas Chemistry Guide (Chemistry 11H, Unit 5; guide.html).
   The Unit 4 look (taste, teacher 2026-12-07): AbDraw's spheres and palette, Illustrated objects (ink outlines in light
   mode, the night-lab glow in dark mode), IBM Plex Sans with Unicode subscripts drawn as smaller lowered digits.
   Taste picks: P, V, T, n as tiles, each with a small gauge (a locked dial is grey and perfectly still); single spheres
   while a gas is treated as ideal, molecules only where it is not (real gases, gas over water, deviations); no trails;
   smooth speed curves. Numbers are real: R = 0.08206 L·atm/(mol·K), K = °C + 273, 1 atm = 101.3 kPa = 760 mmHg;
   on-screen speeds follow T (teacher, 2026-12-07: a hotter gas must look plainly faster; the true √T would barely show)
   and 1/√M. The speed graphs (speedScene) keep the true Maxwell curves. Sizes are exaggerated (plan).
   Every scene is draw(g, W, H, f, t, st): f is the stage position (Next step), t the clock, st the scene's own state
   (particles, last clock; make one with GasDraw.state()). */
(function (global) {
  'use strict';
  const A = global.AbDraw;
  const { ball, ring, rrect, hexA, shade, mix, ease, clamp, rnd, circ, ATOM } = A;
  const R = 0.08206, RJ = 8.314;
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

  function pal() {
    const p = A.pal();
    p.line = p.dark ? '#cfd8f2' : '#1d2433';
    p.accent = p.dark ? '#8f9bff' : '#4152d9';
    p.dep = p.dark ? '#3fd6bd' : '#0b8a78';
    p.lock = p.dark ? '#6f7a99' : '#8a93a3';
    p.air = p.dark ? '#0e1630' : '#f4f7fb';
    p.metal = p.dark ? '#26324d' : '#dfe4ea';
    p.hot = '#ff6a3d';
    p.hit = p.dark ? '#ffe08a' : '#e0a000';
    p.strike = p.dark ? '#ff8a6a' : '#c8233f';
    p.waterFill = p.dark ? hexA('#3a6aa8', 0.38) : hexA('#9cc7e6', 0.42);
    return p;
  }
  const bg = (g, W, H, p) => { g.fillStyle = p.stage; g.fillRect(0, 0, W, H); };

  // ---------- text: Unicode subscripts (₀–₉) drawn smaller and lower (the canvas font's own ₂ is spaced too wide) ----------
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  function runs(s) {
    const out = [];
    [...String(s)].forEach(c => { const d = SUBS.indexOf(c), sub = d >= 0, ch = sub ? String(d) : c, l = out[out.length - 1]; if (l && l.sub === sub) l.s += ch; else out.push({ s: ch, sub }); });
    return out;
  }
  function measure(g, s, size, w) {
    g.save(); let W = 0;
    runs(s).forEach(q => { g.font = (w || 700) + ' ' + (q.sub ? size * 0.66 : size) + 'px ' + A.FONT; W += g.measureText(q.s).width; });
    g.restore(); return W;
  }
  function text(g, s, x, y, col, size, weight, align, base) {
    s = String(s);
    if (![...s].some(c => SUBS.includes(c))) { A.text(g, s, x, y, col, size, weight, align, base); return measure(g, s, size, weight); }
    const w = measure(g, s, size, weight || 700); let cx = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    g.save(); g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = base || 'alphabetic';
    runs(s).forEach(q => { g.font = (weight || 700) + ' ' + (q.sub ? size * 0.66 : size) + 'px ' + A.FONT; g.fillText(q.s, cx, q.sub ? y + size * 0.2 : y); cx += g.measureText(q.s).width; });
    g.restore(); return w;
  }
  function withAlpha(g, a, fn) { if (a <= 0) return; g.save(); g.globalAlpha *= clamp(a, 0, 1); fn(); g.restore(); }

  // ---------- spheres, outlines ----------
  function sphere(g, p, x, y, r, col, lab, labCol) {
    g.save();
    if (p.dark) {
      g.shadowColor = col; g.shadowBlur = 8;
      const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, 0, x, y, r);
      gr.addColorStop(0, shade(col, 0.5)); gr.addColorStop(0.7, col); gr.addColorStop(1, shade(col, -0.25));
      g.fillStyle = gr; circ(g, x, y, r); g.shadowBlur = 0;
    } else { ball(g, x, y, r, col, false); ring(g, x, y, r, p.ink, 1.2); }
    if (lab) text(g, lab, x, y + 0.5, labCol || '#1d2433', Math.max(7, Math.round(r * 0.8)), 700, 'center', 'middle');
    g.restore();
  }
  function outline(g, p, w) {
    if (p.dark) { g.strokeStyle = '#7fb4ff'; g.lineWidth = 1.6; g.shadowColor = '#6fa8e8'; g.shadowBlur = 7; }
    else { g.strokeStyle = p.line; g.lineWidth = w || 2.2; }
    g.lineJoin = 'round'; g.lineCap = 'round';
  }
  function stroke(g, p, w, path) { g.save(); outline(g, p, w); g.beginPath(); path(); g.stroke(); g.restore(); }
  function arrow(g, x1, y1, x2, y2, col, w, head) {
    head = head || 8; const a = Math.atan2(y2 - y1, x2 - x1);
    g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = w || 2.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * head * 0.7, y2 - Math.sin(a) * head * 0.7); g.stroke();
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - 0.45) * head, y2 - Math.sin(a - 0.45) * head); g.lineTo(x2 - Math.cos(a + 0.45) * head, y2 - Math.sin(a + 0.45) * head); g.closePath(); g.fill();
    g.restore();
  }

  // ---------- gases ----------
  const GAS = {
    gas: { f: 'gas', M: 28.0, col: '#4f7be8', atoms: ['g'] },
    N2: { f: 'N₂', M: 28.0, col: ATOM.N, atoms: ['N', 'N'] },
    O2: { f: 'O₂', M: 32.0, col: ATOM.O, atoms: ['O', 'O'] },
    CO2: { f: 'CO₂', M: 44.0, col: '#4a4f57', atoms: ['O', 'C', 'O'] },
    CH4: { f: 'CH₄', M: 16.0, col: '#4a4f57', atoms: ['C'] },
    He: { f: 'He', M: 4.0, col: '#7fe0bf', atoms: ['He'] },
    Ar: { f: 'Ar', M: 39.9, col: '#6cc6e8', atoms: ['Ar'] },
    H2O: { f: 'H₂O', M: 18.0, col: '#e4ebf3', atoms: ['H', 'O', 'H'] },
    NH3: { f: 'NH₃', M: 17.0, col: ATOM.N, atoms: ['N', 'H', 'H', 'H'] },
    water: { f: 'H₂O', M: 18.0, col: '#cfe0f2', atoms: ['w'] }   // water as one sphere (Part 1, ideal-style pictures)
  };
  const AC = Object.assign({}, ATOM, { C: '#4a4f57', He: GAS.He.col, Ar: GAS.Ar.col });
  // a particle: one sphere while the gas is ideal; its molecule shape when mols is on
  function particle(g, p, x, y, kind, r, ang, mols) {
    const G = GAS[kind] || GAS.gas;
    if (!mols || G.atoms.length === 1) { sphere(g, p, x, y, r, G.col, ''); return; }
    const c = Math.cos(ang), s = Math.sin(ang);
    if (kind === 'H2O') {
      [-1, 1].forEach(k => { const q = ang + k * 0.91; sphere(g, p, x + Math.cos(q) * r * 0.95, y + Math.sin(q) * r * 0.95, r * 0.55, AC.H, ''); });
      sphere(g, p, x, y, r * 0.85, AC.O, ''); return;
    }
    if (kind === 'NH3') {
      [0, 2.1, 4.2].forEach(k => { const q = ang + k; sphere(g, p, x + Math.cos(q) * r * 0.9, y + Math.sin(q) * r * 0.9, r * 0.5, AC.H, ''); });
      sphere(g, p, x, y, r * 0.82, AC.N, ''); return;
    }
    const n = G.atoms.length, d = r * 0.82;
    G.atoms.forEach((el, k) => { const o = (k - (n - 1) / 2) * d; sphere(g, p, x + c * o, y + s * o, el === 'C' ? r * 0.72 : r * 0.68, AC[el], ''); });
  }

  // ---------- the particle engine ----------
  // A scene's state holds its particles. Each frame: particles move straight, reflect off the walls of the shape (a
  // rectangle or a circle, which may move), and each wall hit is kept for a moment so it can flash. No collisions
  // between particles (an ideal gas). Speed = sf × base × √(T / 273) × √(28 / M), so 4 × the kelvin temperature doubles it.
  // Depth, as in the Le Chatelier sim: each particle also has z, from −1 (the back wall) to +1 (the front glass), and
  // drifts in and out of the scene as it moves. x and y are on the front glass; a particle is drawn pulled toward the
  // container's vanishing point (its middle) by PB at the back wall, so far particles are smaller, fainter and nearer
  // the middle. Wall hits count only on the four walls we see edge-on, as before.
  // SZ: every gas particle is drawn (and bounces) at this share of the r a scene asks for, so the gas looks mostly empty.
  const PB = 0.62, SZ = 0.7, FADE = 0.32;
  const view = shape => shape.view || (shape.type === 'circle' ? { x: shape.cx, y: shape.cy } : { x: shape.x + shape.w / 2, y: shape.y + shape.h / 2 });
  const depthPx = shape => shape.d || (shape.type === 'circle' ? 2 * shape.R : Math.max(50, Math.min(shape.w, shape.h)));
  const persp = z => PB + (1 - PB) * (z + 1) / 2;
  function proj(shape, x, y, z) { const V = view(shape), k = persp(z); return { x: V.x + (x - V.x) * k, y: V.y + (y - V.y) * k, s: k }; }
  function state() { return { groups: {}, last: null, hits: [], clock: 0 }; }
  function tick(st, t) {
    let dt = st.last == null ? 0 : t - st.last; st.last = t;
    dt = clamp(dt, 0, 0.05); st.clock += dt; return dt;
  }
  function inside(shape, i, seed, r) {
    if (shape.type === 'circle') {
      const a = rnd(i, seed) * Math.PI * 2, d = Math.sqrt(rnd(i, seed + 1)) * (shape.R - r - 2);
      return { x: shape.cx + Math.cos(a) * d, y: shape.cy + Math.sin(a) * d };
    }
    return { x: shape.x + r + rnd(i, seed) * (shape.w - 2 * r), y: shape.y + r + rnd(i, seed + 1) * (shape.h - 2 * r) };
  }
  // the particles of one gas in a scene, made once (n is the most it will ever hold)
  function group(st, key, kind, n, shape, seed, r) {
    let G = st.groups[key];
    if (!G) {
      G = st.groups[key] = [];
      for (let i = 0; i < n; i++) {
        const q = inside(shape, i, seed, r || 7), a = rnd(i, seed + 2) * Math.PI * 2;
        G.push({ kind, x: q.x, y: q.y, dx: Math.cos(a), dy: Math.sin(a), sf: 0.65 + rnd(i, seed + 3) * 0.7, spin: (rnd(i, seed + 4) - 0.5) * 4, ang: rnd(i, seed + 5) * 6, on: false,
          z: (rnd(i, seed + 6) * 2 - 1) * 0.85, dz: (rnd(i, seed + 7) < 0.5 ? -1 : 1) * (0.35 + rnd(i, seed + 8) * 0.5) });
      }
    }
    return G;
  }
  // move the first `count` particles of G. o: { T (K), r, base (px/s at 273 K for M = 28), enter: {x, y, dx, dy} where a
  // newly added particle comes in, hits: collect wall hits into st.hits, scale: an extra speed factor }
  function move(st, G, shape, dt, count, o) {
    const r = (o.r || 7) * (o.sz || SZ), D = depthPx(shape), zl = Math.max(0.2, 1 - 2 * r / D), base = (o.base || 120) * ((o.T == null ? 273 : o.T) / 273) * (o.scale == null ? 1 : o.scale);
    for (let i = 0; i < G.length; i++) {
      const q = G[i];
      if (i >= count) { q.on = false; continue; }
      if (!q.on) {
        q.on = true;
        if (o.enter && st.clock > 0.05) { q.x = o.enter.x + (rnd(i, 7) - 0.5) * 6; q.y = o.enter.y; q.z = zl * 0.9; q.dz = -Math.abs(q.dz); const a = Math.atan2(o.enter.dy, o.enter.dx) + (rnd(i, 9) - 0.5) * 1.2; q.dx = Math.cos(a); q.dy = Math.sin(a); }
      }
      const M = (GAS[q.kind] || GAS.gas).M, v = base * q.sf * Math.sqrt(28 / M);
      q.x += q.dx * v * dt; q.y += q.dy * v * dt; q.ang += q.spin * dt;
      q.z += q.dz * v * dt * 2 / D;
      if (q.z > zl) { q.z = zl; q.dz = -Math.abs(q.dz); } else if (q.z < -zl) { q.z = -zl; q.dz = Math.abs(q.dz); }
      let hit = null;
      if (shape.type === 'circle') {
        const ex = q.x - shape.cx, ey = q.y - shape.cy, d = Math.hypot(ex, ey), lim = shape.R - r;
        if (d > lim) {
          const nx = ex / d, ny = ey / d, vn = q.dx * nx + q.dy * ny;
          if (vn > 0) { q.dx -= 2 * vn * nx; q.dy -= 2 * vn * ny; hit = { x: shape.cx + nx * shape.R, y: shape.cy + ny * shape.R, nx, ny }; }
          q.x = shape.cx + nx * lim; q.y = shape.cy + ny * lim;
        }
      } else {
        if (q.x < shape.x + r) { q.x = shape.x + r; if (q.dx < 0) { q.dx = -q.dx; hit = { x: shape.x, y: q.y, nx: -1, ny: 0 }; } }
        if (q.x > shape.x + shape.w - r) { q.x = shape.x + shape.w - r; if (q.dx > 0) { q.dx = -q.dx; hit = { x: shape.x + shape.w, y: q.y, nx: 1, ny: 0 }; } }
        if (q.y < shape.y + r) { q.y = shape.y + r; if (q.dy < 0) { q.dy = -q.dy; hit = { x: q.x, y: shape.y, nx: 0, ny: -1 }; } }
        if (q.y > shape.y + shape.h - r) { q.y = shape.y + shape.h - r; if (q.dy > 0) { q.dy = -q.dy; hit = { x: q.x, y: shape.y + shape.h, nx: 0, ny: 1 }; } }
      }
      if (hit && o.hits) { const V = view(shape); hit.t = st.clock; hit.v = v; hit.z = q.z; hit.vx = V.x; hit.vy = V.y; st.hits.push(hit); }
      const pr = proj(shape, q.x, q.y, q.z); q.px = pr.x; q.py = pr.y; q.ps = pr.s;
    }
    G.shape = shape;
    if (st.hits.length > 400) st.hits.splice(0, st.hits.length - 400);
  }
  // the inside of a container, seen in depth (after the Le Chatelier vessel). A box: floor, ceiling and side walls run
  // back to a back wall PB the size of the front, each a little darker toward the back. A round flask or balloon: the far
  // side shaded toward the middle. Drawn after the container's fill, before its particles and its outline.
  function room(g, p, shape) {
    const D = p.dark, V = view(shape), tint = a => D ? 'rgba(0,0,0,' + (a * 3).toFixed(3) + ')' : 'rgba(29,36,51,' + a.toFixed(3) + ')';
    if (shape.type === 'circle') {
      const gr = g.createRadialGradient(V.x, V.y, 0, V.x, V.y, shape.R);
      gr.addColorStop(0, tint(0.07)); gr.addColorStop(PB, tint(0.04)); gr.addColorStop(1, tint(0));
      g.save(); g.fillStyle = gr; g.beginPath(); g.arc(V.x, V.y, shape.R, 0, Math.PI * 2); g.fill();
      g.strokeStyle = D ? 'rgba(160,200,255,0.10)' : 'rgba(29,36,51,0.08)'; g.lineWidth = 1.2; g.setLineDash([4, 5]);
      g.beginPath(); g.ellipse(V.x, V.y, shape.R * 0.98, shape.R * 0.3, 0, Math.PI, Math.PI * 2); g.stroke(); g.restore();
      return;
    }
    const x0 = shape.x, y0 = shape.y, x1 = x0 + shape.w, y1 = y0 + shape.h;
    const B = (x, y) => [V.x + (x - V.x) * PB, V.y + (y - V.y) * PB], [bx0, by0] = B(x0, y0), [bx1, by1] = B(x1, y1);
    const quad = (pts, a0, a1, gx0, gy0, gx1, gy1) => {
      const gr = g.createLinearGradient(gx0, gy0, gx1, gy1); gr.addColorStop(0, tint(a0)); gr.addColorStop(1, tint(a1));
      g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fillStyle = gr; g.fill();
    };
    g.save();
    quad([x0, y1, x1, y1, bx1, by1, bx0, by1], 0.03, 0.10, 0, y1, 0, by1);   // floor
    quad([x0, y0, x1, y0, bx1, by0, bx0, by0], 0.01, 0.05, 0, y0, 0, by0);   // ceiling
    quad([x0, y0, bx0, by0, bx0, by1, x0, y1], 0.01, 0.06, x0, 0, bx0, 0);   // left wall
    quad([x1, y0, bx1, by0, bx1, by1, x1, y1], 0.01, 0.06, x1, 0, bx1, 0);   // right wall
    g.beginPath(); g.rect(bx0, by0, bx1 - bx0, by1 - by0); g.fillStyle = D ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.45)'; g.fill();
    g.strokeStyle = D ? 'rgba(160,200,255,0.16)' : 'rgba(29,36,51,0.2)'; g.lineWidth = 1.5; g.stroke();
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(bx0, by0); g.moveTo(x1, y0); g.lineTo(bx1, by0); g.moveTo(x0, y1); g.lineTo(bx0, by1); g.moveTo(x1, y1); g.lineTo(bx1, by1);
    g.strokeStyle = D ? 'rgba(160,200,255,0.12)' : 'rgba(29,36,51,0.14)'; g.stroke();
    g.restore();
  }
  // draw one or more groups that share a container, farthest first. sets: [[G, count], ...].
  // o: { r, sz, mols, room: false to skip the walls (already drawn), shadows: false }
  function drawSet(g, p, sets, o) {
    o = o || {};
    const r = (o.r || 7) * (o.sz || SZ), shape = sets[0] && sets[0][0].shape;
    if (shape && o.room !== false) room(g, p, shape);
    const list = [];
    sets.forEach(([G, count]) => { for (let i = 0; i < Math.min(count, G.length); i++) list.push(G[i]); });
    list.sort((a, b) => (a.z || 0) - (b.z || 0));
    // soft shadows on the floor of a box, fainter the higher the particle is
    if (shape && shape.type === 'rect' && o.shadows !== false) {
      const y1 = shape.y + shape.h;
      g.save(); list.forEach(q => {
        const f = proj(shape, q.x, y1, q.z || 0), lift = clamp((y1 - q.y) / shape.h, 0, 1), a = (p.dark ? 0.22 : 0.1) * (1 - 0.85 * lift);
        g.fillStyle = 'rgba(' + (p.dark ? '0,0,0,' : '29,36,51,') + a.toFixed(3) + ')';
        g.beginPath(); g.ellipse(f.x, f.y - 2 * f.s, r * f.s * (1 + 0.4 * lift), r * f.s * 0.3, 0, 0, Math.PI * 2); g.fill();
      }); g.restore();
    }
    list.forEach(q => {
      const s = q.ps || 1, zN = ((q.z || 0) + 1) / 2;
      g.save(); g.globalAlpha *= 1 - FADE * (1 - zN);
      particle(g, p, q.px == null ? q.x : q.px, q.py == null ? q.y : q.py, q.kind, r * s, q.ang, o.mols);
      g.restore();
    });
  }
  function drawParticles(g, p, G, count, o) { drawSet(g, p, [[G, count]], o); }
  // wall hits flash for a moment; harder hits (faster particles) flash longer
  function drawHits(g, p, st, o) {
    o = o || {};
    g.save(); g.strokeStyle = p.hit; g.lineCap = 'round';
    st.hits.forEach(h => {
      const age = st.clock - h.t, life = 0.22; if (age > life || age < 0) return;
      const k = 1 - age / life, len = 5 + Math.min(10, h.v / 30) * (o.hard ? 1 : 0.6);
      g.globalAlpha = k; g.lineWidth = 2 + Math.min(2.5, h.v / 120);
      const tx = -h.ny, ty = h.nx, k2 = h.z == null ? 1 : persp(h.z);
      const hx = h.vx == null ? h.x : h.vx + (h.x - h.vx) * k2, hy = h.vy == null ? h.y : h.vy + (h.y - h.vy) * k2;
      g.globalAlpha = k * (1 - FADE * (1 - k2) / (1 - PB));
      g.beginPath(); g.moveTo(hx - tx * len * k2, hy - ty * len * k2); g.lineTo(hx + tx * len * k2, hy + ty * len * k2); g.stroke();
    });
    g.restore();
  }
  // hits in the last `win` seconds (a live count for "how often")
  const hitRate = (st, win) => st.hits.filter(h => st.clock - h.t <= (win || 1)).length;

  // ---------- the four variables: tiles with a small gauge each ----------
  function lockIcon(g, x, y, col, s) {
    s = s || 1; g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.6 * s;
    g.beginPath(); g.arc(x, y - 3 * s, 3.4 * s, Math.PI, 0); g.stroke();
    rrect(g, x - 5 * s, y - 3 * s, 10 * s, 8 * s, 1.5 * s); g.fill(); g.restore();
  }
  function slideIcon(g, x, y, col) {
    g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 6, y + 1); g.lineTo(x + 6, y + 1); g.stroke(); circ(g, x + 1, y + 1, 3.4); g.restore();
  }
  function changeIcon(g, x, y, col, dir) {
    g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.8; g.lineCap = 'round';
    const d = dir < 0 ? -1 : 1;
    g.beginPath(); g.moveTo(x, y + 5 * d); g.lineTo(x, y - 4 * d); g.stroke();
    g.beginPath(); g.moveTo(x, y - 6 * d); g.lineTo(x - 4, y - 1 * d); g.lineTo(x + 4, y - 1 * d); g.closePath(); g.fill(); g.restore();
  }
  const STATE = { lock: 'constant', ind: 'you change', dep: 'changes', show: '' };
  const stateCol = (p, st) => st === 'ind' ? p.accent : st === 'dep' ? p.dep : st === 'show' ? p.ink : p.lock;
  // a small dial: needle at f (0 to 1). A free pressure needle quivers a little, as a real gauge does; locked: grey, still
  function miniGauge(g, p, cx, cy, r, f, st, quiver, t) {
    const a0 = Math.PI * 1.1, a1 = Math.PI * 1.9, c = stateCol(p, st), lk = st === 'lock';
    const k = clamp(f + (quiver ? Math.sin(t * 23) * 0.006 + Math.sin(t * 37) * 0.004 : 0), 0, 1), a = lerp(a0, a1, k);
    g.save(); g.lineCap = 'round';
    g.strokeStyle = p.dark ? '#2a3554' : '#dde2ea'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
    g.strokeStyle = lk ? p.lock : c; g.beginPath(); g.arc(cx, cy, r, a0, a); g.stroke();
    g.strokeStyle = lk ? p.lock : p.ink; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1)); g.stroke();
    g.fillStyle = lk ? p.lock : p.ink; circ(g, cx, cy, 2.2);
    g.restore();
  }
  // vars: [{ sym, name, val, st ('lock' | 'ind' | 'dep' | 'show'), dir, f (0 to 1 on its gauge) }] in the order P, V, T, n
  function tiles(g, p, x, y, w, h, vars, t, layout) {
    const n = vars.length, col = layout === 'col', gap = 10;
    const tw = col ? w : (w - gap * (n - 1)) / n, th = col ? (h - gap * (n - 1)) / n : h;
    vars.forEach((v, i) => {
      const tx = col ? x : x + i * (tw + gap), ty = col ? y + i * (th + gap) : y, c = stateCol(p, v.st), lk = v.st === 'lock';
      g.save(); rrect(g, tx, ty, tw, th, 10);
      g.fillStyle = lk || v.st === 'show' ? (p.dark ? '#10172a' : '#f3f5f8') : (p.dark ? hexA(c, 0.14) : hexA(c, 0.08)); g.fill();
      g.strokeStyle = lk || v.st === 'show' ? (p.dark ? '#2a3554' : '#c9d0db') : c; g.lineWidth = lk || v.st === 'show' ? 1.4 : 2.2; g.stroke(); g.restore();
      const ink = lk ? p.dim : p.ink, quiver = v.sym === 'P' && (v.st === 'ind' || v.st === 'dep');
      if (col) {
        miniGauge(g, p, tx + tw - 18, ty + th / 2 + 7, 11, v.f, v.st, quiver, t);
        text(g, v.sym, tx + 12, ty + th / 2 + 1, ink, 18, 700, 'left', 'middle');
        text(g, v.val, tx + 34, ty + th / 2 + (STATE[v.st] ? -7 : 1), ink, 14, 700, 'left', 'middle');
        if (STATE[v.st]) { stateMark(g, p, tx + 39, ty + th / 2 + 10, v); }
      } else {
        text(g, v.sym, tx + 12, ty + 17, ink, 19, 700, 'left', 'middle');
        if (v.name) text(g, v.name, tx + 30, ty + 17, p.dim, 12, 600, 'left', 'middle');
        text(g, v.val, tx + 12, ty + 41, ink, 17, 700, 'left', 'middle');
        miniGauge(g, p, tx + tw - 18, ty + th - 9, 12, v.f, v.st, quiver, t);
        if (STATE[v.st]) stateMark(g, p, tx + 17, ty + th - 12, v);
      }
    });
  }
  function stateMark(g, p, x, y, v) {
    const c = stateCol(p, v.st);
    if (v.st === 'lock') lockIcon(g, x, y + 1, c, 0.75); else if (v.st === 'ind') slideIcon(g, x, y - 1, c); else changeIcon(g, x, y, c, v.dir);
    text(g, STATE[v.st], x + 9, y + 0.5, c, 12, 700, 'left', 'middle');
  }
  // a big dial gauge (pressure on apparatus)
  function gauge(g, p, cx, cy, r, val, max, unit) {
    g.save(); g.fillStyle = p.dark ? '#0f1830' : '#ffffff'; circ(g, cx, cy, r); g.restore();
    stroke(g, p, 2, () => g.arc(cx, cy, r, 0, Math.PI * 2));
    const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
    g.save(); g.strokeStyle = p.dim; g.lineWidth = 1.2;
    for (let k = 0; k <= 8; k++) { const a = lerp(a0, a1, k / 8), L = k % 2 ? 0.8 : 0.7; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * L, cy + Math.sin(a) * r * L); g.lineTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); g.stroke(); }
    const a = lerp(a0, a1, clamp(val / max, 0, 1));
    g.strokeStyle = p.strike; g.lineWidth = 2.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); g.stroke();
    g.fillStyle = p.ink; circ(g, cx, cy, 2.6); g.restore();
    if (unit) text(g, unit, cx, cy + r * 0.55, p.dim, 9, 600, 'center', 'middle');
  }
  function thermometer(g, p, x, top, h, frac) {
    g.save(); rrect(g, x - 4.5, top, 9, h, 4.5); g.fillStyle = p.dark ? '#0f1830' : '#ffffff'; g.fill(); outline(g, p, 1.5); g.stroke(); g.restore();
    g.save(); g.fillStyle = '#e5533d'; circ(g, x, top + h + 3, 7); const lh = (h - 8) * clamp(frac, 0, 1) + 4; g.fillRect(x - 2, top + h - lh, 4, lh + 2); g.restore();
    stroke(g, p, 1.5, () => g.arc(x, top + h + 3, 7, 0, Math.PI * 2));
  }
  // the class hot plate, drawn in the same family as the class balance (StDraw.balance, Unit 4): a blue body a little
  // narrower at the top, an orange band along its base, dark feet and a soft shadow, a steel plate on top that glows as it
  // heats, an indicator light and two orange knobs on the front (the right knob turns with the heat).
  // y = the top of the plate, where the container sits; it stands 31 px tall. heat: 0 (off) to 1 (full).
  function hotplate(g, p, cx, y, w, heat) {
    const D = p.dark, k = clamp(heat, 0, 1), ph = 5, bh = 22, fh = 4, top = y + ph, bot = top + bh, by = bot + fh, inset = 7;
    const x0 = cx - w / 2, x1 = cx + w / 2;
    const C2 = D ? { body: '#2b5fae', base: '#d9731c', plate: '#6b7390', plateEdge: '#4b5270', key: '#e8862a', foot: '#04070d', off: '#3a2a2a' }
      : { body: '#2f6fd0', base: '#f28c28', plate: '#e3e7ee', plateEdge: '#b9c1ce', key: '#f28c28', foot: '#2b2f38', off: '#7d5a5a' };
    const glow = '#ff5a2a';
    g.save(); g.fillStyle = D ? 'rgba(0,0,0,0.4)' : 'rgba(29,36,51,0.1)';
    g.beginPath(); g.ellipse(cx, by + 1, w * 0.52, 3.5, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.save(); g.fillStyle = C2.foot; rrect(g, x0 + 10, bot - 3, 22, fh + 3, 3); g.fill(); rrect(g, x1 - 32, bot - 3, 22, fh + 3, 3); g.fill(); g.restore();
    // the body, the orange band along its base
    const bodyPath = () => { g.beginPath(); g.moveTo(cx, top); g.arcTo(x1 - inset, top, x1, bot, 6); g.arcTo(x1, bot, x0, bot, 5);
      g.arcTo(x0, bot, x0 + inset, top, 5); g.arcTo(x0 + inset, top, cx, top, 6); g.closePath(); };
    g.save(); bodyPath(); g.fillStyle = C2.body; g.fill(); g.clip(); g.fillStyle = C2.base; g.fillRect(x0, bot - 6, w, 6); g.restore();
    // the front: an indicator light on the left, two knobs on the right
    const my = top + (bh - 6) / 2;
    g.save(); g.fillStyle = k > 0.02 ? mix('#ff9a5a', glow, k) : C2.off;
    if (k > 0.02) { g.shadowColor = glow; g.shadowBlur = 6 + 6 * k; }
    circ(g, x0 + inset + 14, my, 3.2); g.restore();
    [[x1 - inset - 34, 0.35], [x1 - inset - 16, k]].forEach(([kx, v]) => {
      g.save(); g.fillStyle = C2.key; circ(g, kx, my, 6.5);
      const a = -Math.PI * 1.25 + v * Math.PI * 1.5;
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(kx, my); g.lineTo(kx + Math.cos(a) * 4.6, my + Math.sin(a) * 4.6); g.stroke(); g.restore();
    });
    // the steel plate, glowing as it heats
    g.save(); rrect(g, cx - w * 0.43, y, w * 0.86, ph + 1, 1.5); g.fillStyle = mix(C2.plate, glow, k * 0.85);
    if (k > 0.05) { g.shadowColor = glow; g.shadowBlur = 16 * k; } g.fill(); g.restore();
    g.save(); g.fillStyle = mix(C2.plateEdge, '#c2361a', k * 0.8); g.fillRect(cx - w * 0.43 + 1.5, y + ph - 1.5, w * 0.86 - 3, 1.5); g.restore();
  }
  function label(g, p, s, x, y, size, col, align) { return text(g, s, x, y, col || p.dim, size || 13, 600, align || 'center'); }

  // ---------- graphs ----------
  // axes: o = { x, y (bottom-left), w, h, xmax, ymax, xlab, ylab, xt: [ticks], yt: [ticks], xmin }
  function axes(g, p, o) {
    const xmin = o.xmin || 0, X = v => o.x + (v - xmin) / (o.xmax - xmin) * o.w, Y = v => o.y - v / o.ymax * o.h;
    g.save(); g.strokeStyle = p.ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(o.x, o.y - o.h - 6); g.lineTo(o.x, o.y); g.lineTo(o.x + o.w + 6, o.y); g.stroke(); g.restore();
    (o.xt || []).forEach(v => text(g, String(v), X(v), o.y + 15, p.dim, 11, 600));
    (o.yt || []).forEach(v => text(g, String(v), o.x - 7, Y(v) + 4, p.dim, 11, 600, 'right'));
    if (o.xlab) text(g, o.xlab, o.x + o.w / 2, o.y + 33, p.dim, 12, 700);
    if (o.ylab) { g.save(); g.translate(o.x - 38, o.y - o.h / 2); g.rotate(-Math.PI / 2); text(g, o.ylab, 0, 0, p.dim, 12, 700); g.restore(); }
    return { X, Y };
  }
  function dot(g, p, x, y, col) { g.save(); g.fillStyle = col || p.dep; circ(g, x, y, 5); g.strokeStyle = p.stage; g.lineWidth = 1.5; g.stroke(); g.restore(); }

  // ---------- glassware and containers ----------
  // a round-bottom flask: bulb centre (cx, cy), radius Rb; the neck rises above it. Returns the bulb as a shape.
  function flask(g, p, cx, cy, Rb, o) {
    o = o || {};
    const nw = Rb * 0.42, top = cy - Rb - 58, hh = Math.sqrt(Rb * Rb - (nw / 2) * (nw / 2));
    const aR = Math.atan2(-hh, nw / 2), aL = Math.atan2(-hh, -nw / 2);
    const path = () => { g.moveTo(cx + nw / 2, top); g.lineTo(cx + nw / 2, cy - hh); g.arc(cx, cy, Rb, aR, aL + Math.PI * 2); g.lineTo(cx - nw / 2, top); };
    g.save(); g.beginPath(); path(); g.closePath(); g.fillStyle = p.air; g.fill(); g.restore();
    if (o.inner) o.inner();
    stroke(g, p, 2.4, path);
    // shine
    g.save(); g.strokeStyle = p.dark ? 'rgba(160,200,255,0.25)' : 'rgba(29,36,51,0.12)'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.arc(cx, cy, Rb * 0.78, Math.PI * 0.95, Math.PI * 1.25); g.stroke(); g.restore();
    // stopper
    g.save(); rrect(g, cx - nw / 2 - 4, top - 14, nw + 8, 18, 4); g.fillStyle = p.dark ? '#3a3f4b' : '#4a4f5a'; g.fill(); g.restore();
    return { type: 'circle', cx, cy, R: Rb, neckTop: top, nw };
  }
  // a balloon: centre (cx, cy), radius r; mylar = foil (silver, does not stretch)
  function balloon(g, p, cx, cy, r, o) {
    o = o || {};
    const col = o.mylar ? '#c9d2de' : '#8fdcb4';
    g.save(); g.beginPath(); g.ellipse(cx, cy, r, r * 1.06, 0, 0, Math.PI * 2);
    if (o.mylar) { const gr = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r); gr.addColorStop(0, '#eef2f7'); gr.addColorStop(0.5, '#b9c3d1'); gr.addColorStop(1, '#e3e8ef'); g.fillStyle = gr; }
    else g.fillStyle = hexA(col, p.dark ? 0.22 : 0.3);
    g.fill(); g.restore();
    if (o.inner) o.inner();
    stroke(g, p, 2.2, () => g.ellipse(cx, cy, r, r * 1.06, 0, 0, Math.PI * 2));
    if (o.mylar) stroke(g, p, 1, () => { g.moveTo(cx - r * 0.5, cy - r * 0.2); g.quadraticCurveTo(cx, cy - r * 0.05, cx + r * 0.45, cy - r * 0.3); });
    // knot and string
    const ky = cy + r * 1.06;
    g.save(); g.fillStyle = o.mylar ? '#9aa4b2' : col; g.beginPath(); g.moveTo(cx - 6, ky + 8); g.lineTo(cx + 6, ky + 8); g.lineTo(cx, ky - 1); g.closePath(); g.fill(); g.restore();
    if (o.string !== false) stroke(g, p, 1.3, () => { g.moveTo(cx, ky + 8); g.bezierCurveTo(cx + 10, ky + 30, cx - 10, ky + 50, cx + 2, ky + (o.stringLen || 70)); });
    return { type: 'circle', cx, cy, R: r * 0.98 };
  }
  // a cylinder with a free piston. bot: inside bottom; top: piston underside. Returns the gas space.
  function pistonCyl(g, p, cx, w, bot, top, wallTop, o) {
    o = o || {};
    const x0 = cx - w / 2;
    g.save(); g.fillStyle = p.air; g.fillRect(x0, top + 10, w, bot - top - 10); g.restore();
    if (o.inner) o.inner();
    stroke(g, p, 2.4, () => { g.moveTo(x0, wallTop); g.lineTo(x0, bot); g.lineTo(x0 + w, bot); g.lineTo(x0 + w, wallTop); });
    g.save(); rrect(g, x0 + 2, top, w - 4, 10, 2); g.fillStyle = p.metal; g.fill(); outline(g, p, 1.8); g.stroke(); g.restore();
    g.save(); g.fillStyle = p.metal; g.fillRect(cx - 5, top - 22, 10, 22); outline(g, p, 1.6); g.strokeRect(cx - 5, top - 22, 10, 22); g.restore();
    if (o.marks) { g.save(); g.strokeStyle = p.dim; g.lineWidth = 1; for (let k = 0; k <= 10; k++) { const y = bot - (bot - wallTop - 10) * k / 10; g.beginPath(); g.moveTo(x0 + w, y); g.lineTo(x0 + w - (k % 5 ? 6 : 11), y); g.stroke(); } g.restore(); }
    return { type: 'rect', x: x0, y: top + 10, w, h: bot - top - 10 };
  }
  // a rigid sealed cylinder with metal end caps
  function rigidCyl(g, p, x, y, w, h, o) {
    o = o || {};
    g.save(); g.fillStyle = p.air; g.fillRect(x, y, w, h); g.restore();
    if (o.inner) o.inner();
    g.save(); outline(g, p, 2.4); g.strokeRect(x, y, w, h); g.restore();
    [y - 12, y + h].forEach(yy => { g.save(); rrect(g, x - 10, yy, w + 20, 12, 3); g.fillStyle = p.metal; g.fill(); outline(g, p, 1.8); g.stroke(); g.restore(); });
    return { type: 'rect', x, y, w, h };
  }
  // a sealed syringe lying flat: tip at x0 on the left; barrel full length L px; gas length gl px
  function syringe(g, p, x0, y0, bh, L, gl, o) {
    o = o || {};
    g.save(); g.fillStyle = p.air; g.fillRect(x0, y0, gl, bh); g.restore();
    if (o.inner) o.inner();
    stroke(g, p, 2.2, () => { g.moveTo(x0 + L, y0); g.lineTo(x0, y0); g.lineTo(x0, y0 + bh); g.lineTo(x0 + L, y0 + bh); g.moveTo(x0, y0 + bh / 2); g.lineTo(x0 - 18, y0 + bh / 2); });
    g.save(); g.fillStyle = p.ink; rrect(g, x0 - 26, y0 + bh / 2 - 6, 10, 12, 2); g.fill(); g.restore();
    g.save(); g.strokeStyle = p.dim; g.lineWidth = 1; for (let k = 0; k <= 14; k++) { const x = x0 + k * L / 14; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + (k % 2 ? 6 : 11)); g.stroke(); } g.restore();
    const gx = x0 + gl;
    g.save(); g.fillStyle = p.metal; rrect(g, gx, y0 + 3, 10, bh - 6, 2); g.fill(); outline(g, p, 1.6); g.stroke();
    g.fillRect(gx + 10, y0 + bh / 2 - 4, L + 50 - gl, 8); g.strokeRect(gx + 10, y0 + bh / 2 - 4, L + 50 - gl, 8); g.restore();
    g.save(); rrect(g, x0 + L + 50, y0 + bh / 2 - 22, 10, 44, 3); g.fillStyle = p.metal; g.fill(); outline(g, p, 1.6); g.stroke(); g.restore();
    return { type: 'rect', x: x0, y: y0, w: gl, h: bh };
  }

  // ---------- Part 1: states of matter ----------
  // three sealed containers of water: solid, liquid, gas, all on show from the start (teacher, 2026-12-07: no fading in)
  function states(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const cw = 200, ch = 210, y = 40, xs = [W / 2 - 240, W / 2, W / 2 + 240];
    ['Solid', 'Liquid', 'Gas'].forEach((nm, k) => {
      const x = xs[k] - cw / 2;
      g.save();
      g.save(); g.fillStyle = p.air; g.fillRect(x, y, cw, ch); g.restore();
      const r = 9, col = GAS.water.col, box = { type: 'rect', x, y, w: cw, h: ch };
      room(g, p, box);
      if (k === 0) { // a lattice that vibrates in place
        const pts = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) pts.push([x + 30 + i * 28 + (j % 2) * 14, y + ch - 24 - j * 26]);
        g.save(); g.strokeStyle = hexA(p.accent, 0.35); g.lineWidth = 2; g.setLineDash([3, 4]);
        pts.forEach((q, i) => pts.forEach((s, j) => { if (j > i && Math.hypot(q[0] - s[0], q[1] - s[1]) < 30) { g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(s[0], s[1]); g.stroke(); } }));
        g.restore();
        pts.forEach((q, i) => sphere(g, p, q[0] + Math.sin(t * 9 + i * 1.7) * 1.6, q[1] + Math.cos(t * 8 + i * 2.3) * 1.6, r, col, ''));
      } else if (k === 1) { // close together, sliding past one another, filling the bottom
        const lb = { type: 'rect', x: x + 4, y: y + ch - 112, w: cw - 8, h: 108, view: view(box), d: cw };
        const Gl = group(st, 'liq', 'water', 22, lb, 41, r);
        move(st, Gl, lb, dt, 22, { T: 273, r, base: 20, sz: 1 });
        g.save(); g.fillStyle = p.waterFill; g.fillRect(x + 1, y + ch - 116, cw - 2, 115); g.restore();
        drawParticles(g, p, Gl, 22, { r, sz: 1, room: false, shadows: false });
      } else { // far apart and fast, filling the whole container
        const Gg = group(st, 'gas', 'water', 7, box, 43, r);
        move(st, Gg, box, dt, 7, { T: 373, r, base: 145, sz: 1 });
        drawParticles(g, p, Gg, 7, { r, sz: 1, room: false });
      }
      g.save(); outline(g, p, 2.4); g.strokeRect(x, y, cw, ch); g.restore();
      text(g, nm, xs[k], y + ch + 32, p.ink, 18, 700);
      g.restore();
    });
  }
  // what we measure: a sample of each state on the bench, all three on show from the start. Each Next step brings in what we
  // can measure or describe for one state (teacher, 2026-12-07): f 1 the solid's, 2 the liquid's, 3 the gas's (P, V, T, n
  // as tiles, then the rest). The last of each list spans both columns.
  const PROPS = [
    ['mass', 'volume', 'temperature', 'density', 'colour', 'smell', 'hardness', 'melting point', 'shape: fixed'],
    ['mass', 'volume', 'temperature', 'density', 'colour', 'smell', 'viscosity', 'boiling point', 'shape: its container']
  ];
  const GAS_TILES = [{ sym: 'P', val: '1.00 atm', st: 'show', f: 0.5 }, { sym: 'V', val: '1.00 L', st: 'show', f: 0.4 },
    { sym: 'T', val: '298 K', st: 'show', f: 0.6 }, { sym: 'n', val: '0.0409 mol', st: 'show', f: 0.4 }];
  function measureScene(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const xs = [128, 380, 632], base = 200;
    // item i of state k comes in on step k + 1, one after another, rising a little as it fades in
    const pop = (k, i, fn) => {
      const a = ease(seg(f, k + 0.08 + i * 0.07, k + 0.3 + i * 0.07));
      if (a > 0) withAlpha(g, a, () => { g.save(); g.translate(0, (1 - a) * 8); fn(); g.restore(); });
    };
    // solid: an ice cube on a balance
    const panY = global.StDraw.balance(g, p, xs[0], base + 22, 160, '18.0 g');
    g.save(); g.fillStyle = p.dark ? hexA('#bfe3ff', 0.35) : 'rgba(207,230,250,0.9)'; rrect(g, xs[0] - 32, panY - 64, 64, 64, 8); g.fill(); outline(g, p, 2); g.stroke(); g.restore();
    // liquid: water in a graduated cylinder
    (() => {
      const cx = xs[1];
      g.save(); g.fillStyle = p.waterFill; g.fillRect(cx - 22, base - 90, 44, 100); g.restore();
      stroke(g, p, 2.2, () => { g.moveTo(cx - 22, base - 150); g.lineTo(cx - 22, base + 10); g.lineTo(cx + 22, base + 10); g.lineTo(cx + 22, base - 150); g.moveTo(cx - 40, base + 22); g.lineTo(cx + 40, base + 22); });
      stroke(g, p, 2.2, () => { g.moveTo(cx - 22, base + 10); g.lineTo(cx - 38, base + 22); g.moveTo(cx + 22, base + 10); g.lineTo(cx + 38, base + 22); });
      g.save(); g.strokeStyle = p.dim; g.lineWidth = 1; for (let k = 0; k < 12; k++) { const y = base - 140 + k * 12; g.beginPath(); g.moveTo(cx + 22, y); g.lineTo(cx + 22 - (k % 2 ? 6 : 11), y); g.stroke(); } g.restore();
    })();
    // gas: a sealed container with a gauge and a thermometer
    const gb = { type: 'rect', x: xs[2] - 70, y: base - 130, w: 140, h: 140 };
    const Gg = group(st, 'g', 'gas', 9, gb, 51, 7);
    g.save(); g.fillStyle = p.air; g.fillRect(gb.x, gb.y, gb.w, gb.h); g.restore();
    move(st, Gg, gb, dt, 9, { T: 298, r: 7, hits: true });
    drawParticles(g, p, Gg, 9, { r: 7 }); drawHits(g, p, st);
    g.save(); outline(g, p, 2.4); g.strokeRect(gb.x, gb.y, gb.w, gb.h); g.restore();
    stroke(g, p, 2, () => { g.moveTo(gb.x + gb.w - 24, gb.y); g.lineTo(gb.x + gb.w - 24, gb.y - 14); g.lineTo(gb.x + gb.w + 18, gb.y - 14); g.lineTo(gb.x + gb.w + 18, gb.y + 4); });
    gauge(g, p, gb.x + gb.w + 18, gb.y + 26, 20, 1.0, 2, 'atm');
    thermometer(g, p, gb.x + 26, gb.y - 28, 90, 0.55);
    // what we measure, one state per step: solid and liquid in two columns
    PROPS.forEach((list, k) => list.forEach((v, i) => {
      const last = i === list.length - 1, cx = last ? xs[k] : xs[k] + (i % 2 ? 60 : -60);
      pop(k, i, () => chipBox(g, p, cx, base + 62 + Math.floor(i / 2) * 32, v, true));
    }));
    // the gas: P, V, T and n as tiles, then the others
    GAS_TILES.forEach((v, i) => pop(2, i, () => tiles(g, p, xs[2] - 115, base + 46 + i * 40, 230, 30, [v], t, 'col')));
    ['density', 'colour', 'smell'].forEach((v, i) => pop(2, 4 + i, () => chipBox(g, p, xs[2] - 84 + i * 84, base + 222, v, true)));
    ['Solid', 'Liquid', 'Gas'].forEach((s, k) => text(g, s, xs[k], 28, p.ink, 18, 700));
  }
  function chipBox(g, p, cx, cy, s, on) {
    const w = measure(g, s, 13, 700) + 26;
    g.save(); rrect(g, cx - w / 2, cy - 12, w, 24, 12); g.fillStyle = on ? (p.dark ? hexA(p.accent, 0.18) : hexA(p.accent, 0.1)) : (p.dark ? '#10172a' : '#f3f5f8'); g.fill();
    g.strokeStyle = on ? p.accent : p.lock; g.lineWidth = on ? 1.8 : 1.2; g.stroke(); g.restore();
    text(g, s, cx, cy + 0.5, on ? p.ink : p.dim, 13, 700, 'center', 'middle');
  }
  // pressure: particles hitting one wall with P = F / A beside it (f 1). Then the box slides away and two mercury barometers
  // come in, at sea level and high on a mountain, with the air particles above each dish hitting the mercury (f 2; teacher,
  // 2026-12-07: sell mmHg as the air pushing down on the mercury). Then three open-end manometers (f 3 to 5).
  function pressureScene(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const out = ease(seg(f, 1.05, 1.55)), inn = ease(seg(f, 1.3, 1.85));
    if (out < 1) withAlpha(g, 1 - out, () => { g.save(); g.translate(-out * 560, 0); pressureWall(g, W, H, f, t, st, p, dt); g.restore(); });
    if (inn > 0 && f < 2.4) withAlpha(g, inn * (1 - seg(f, 2.05, 2.4)), () => { g.save(); g.translate((1 - inn) * 90, 0); barometers(g, W, H, f, t, st, p); g.restore(); });
    if (f > 2.05) manometers(g, W, H, f - 2, t, st, p, dt);
  }
  function pressureWall(g, W, H, f, t, st, p, dt) {
    const b = { type: 'rect', x: 40, y: 40, w: 330, h: 250 };
    const G = group(st, 'w', 'gas', 14, b, 61, 9);
    g.save(); g.fillStyle = p.air; g.fillRect(b.x, b.y, b.w, b.h); g.restore();
    move(st, G, b, dt, 14, { T: 298, r: 9, hits: true, base: 300 });
    // only the right-hand wall is drawn solid: the wall we look at
    st.hits = st.hits.filter(h => h.nx === 1);
    drawParticles(g, p, G, 14, { r: 9 }); drawHits(g, p, st, { hard: true });
    g.save(); g.fillStyle = p.metal; g.fillRect(b.x + b.w, b.y - 10, 16, b.h + 20); outline(g, p, 1.8); g.strokeRect(b.x + b.w, b.y - 10, 16, b.h + 20); g.restore();
    withAlpha(g, seg(f, 0.2, 0.9), () => {
      text(g, 'hits on this wall in the last 5 seconds: ' + hitRate(st, 5), b.x + b.w / 2, b.y + b.h + 34, p.ink, 14, 700);
      // P = F / A: the push of the hits, spread over the wall
      const ex = 560, ey = 150;
      text(g, 'P =', ex - 16, ey + 7, p.ink, 22, 700, 'right');
      fracText(g, p, ex + 6, ey, 'F', 'A', 22, p.ink);
      text(g, 'F: the push of the hits', ex - 50, ey + 52, p.dim, 12, 600, 'left');
      text(g, 'A: the area of the wall', ex - 50, ey + 70, p.dim, 12, 600, 'left');
    });
    // the other three walls, drawn lightly: the right-hand wall is the one we watch
    g.save(); g.strokeStyle = p.dark ? 'rgba(160,200,255,0.3)' : 'rgba(29,36,51,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(b.x + b.w, b.y); g.lineTo(b.x, b.y); g.lineTo(b.x, b.y + b.h); g.lineTo(b.x + b.w, b.y + b.h); g.stroke(); g.restore();
  }
  // two mercury barometers: a tube of mercury standing in a dish, nothing above the column (a vacuum), so only the air
  // hitting the mercury in the dish holds the column up. High on a mountain there is less air above us: fewer particles,
  // fewer hits, a shorter column. 3000 m: 70.1 kPa (standard atmosphere) = 526 mmHg. Each has its own particle state.
  const BARO = [
    { name: 'Sea level', mm: 760, n: 20, read: ['760 mmHg', '= 1 atm'], seed: 401 },
    { name: 'High on a mountain (3000 m)', mm: 526, n: 13, read: ['526 mmHg', ''], seed: 409 }
  ];
  function barometers(g, W, H, f, t, st, p) {
    const hg = p.dark ? '#aeb6c4' : '#9aa4b2', hgTop = p.dark ? '#d3d9e3' : '#c3cad4', s = 0.28;   // px per mm of mercury
    const dt = st.baroLast == null ? 0 : clamp(st.clock - st.baroLast, 0, 0.05); st.baroLast = st.clock;
    BARO.forEach((B, k) => {
      const cx = k ? 560 : 200, surf = 286, pool = surf - 12, rx = 84, top = 26, tw = 9;
      const colTop = pool - B.mm * s, drop = ease(seg(f, 1.5 + k * 0.08, 1.98)), y = lerp(top + 6, colTop, drop);
      // backdrop: the sea, or a mountain behind the barometer (each half of the stage)
      const x0 = k ? W / 2 : 0, x1 = k ? W : W / 2;
      g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, H); g.clip(); g.globalAlpha = p.dark ? 0.22 : 0.14;
      if (k === 0) {
        const wave = (x, ph) => surf + 18 + Math.sin(x / 16 + t * 1.4 + ph) * 3;
        g.fillStyle = p.accent; g.beginPath(); g.moveTo(x0, H);
        for (let x = x0; x <= x1; x += 4) g.lineTo(x, wave(x, 0));
        g.lineTo(x1, H); g.closePath(); g.fill();
      } else {
        g.fillStyle = p.lock; g.beginPath(); g.moveTo(x0 - 20, H); g.lineTo(cx - 110, 130); g.lineTo(cx - 70, 160); g.lineTo(cx + 10, 40); g.lineTo(cx + 100, 175); g.lineTo(cx + 140, 145); g.lineTo(x1 + 40, 240); g.lineTo(x1 + 40, H); g.closePath(); g.fill();
        g.globalAlpha *= 1.8; g.fillStyle = p.dark ? '#dfe7f5' : '#ffffff'; g.beginPath(); g.moveTo(cx - 16, 80); g.lineTo(cx + 10, 40); g.lineTo(cx + 37, 81); g.lineTo(cx + 22, 72); g.lineTo(cx + 10, 84); g.lineTo(cx - 2, 72); g.closePath(); g.fill();
      }
      g.restore();
      const box = { type: 'rect', x: cx - rx + 6, y: surf - 130, w: 2 * rx - 12, h: 130, view: { x: cx, y: surf - 62 } };
      // the dish of mercury, seen from a little above: rim, the pool's surface, its front
      g.save();
      g.fillStyle = hg; g.beginPath(); g.moveTo(cx - rx, pool); g.lineTo(cx - rx, surf + 8); g.ellipse(cx, surf + 8, rx, 12, 0, Math.PI, 0, true); g.lineTo(cx + rx, pool); g.closePath(); g.fill();
      g.fillStyle = hgTop; g.beginPath(); g.ellipse(cx, pool, rx, 12, 0, 0, Math.PI * 2); g.fill();
      g.restore();
      stroke(g, p, 2, () => { g.ellipse(cx, pool - 8, rx + 6, 13, 0, Math.PI, 0); });
      stroke(g, p, 2, () => { g.moveTo(cx - rx - 6, pool - 8); g.lineTo(cx - rx - 6, surf + 8); g.ellipse(cx, surf + 8, rx + 6, 14, 0, Math.PI, 0, true); g.lineTo(cx + rx + 6, pool - 8); });
      // the tube: glass closed at the top, a vacuum above the mercury, its open end under the pool
      g.save(); g.fillStyle = p.air; rrect(g, cx - tw, top, 2 * tw, pool - top, tw); g.fill();
      g.fillStyle = hg; g.fillRect(cx - tw + 2.5, y, 2 * tw - 5, pool - y);
      g.fillStyle = hgTop; g.beginPath(); g.ellipse(cx, y, tw - 2.5, 2.5, 0, 0, Math.PI * 2); g.fill(); g.restore();
      stroke(g, p, 2, () => { g.moveTo(cx - tw, pool); g.lineTo(cx - tw, top + tw); g.arc(cx, top + tw, tw, Math.PI, 0); g.lineTo(cx + tw, pool); });
      // the air: particles moving above the pool; each hit on the mercury flashes
      const S = st['baro' + k] || (st['baro' + k] = state()); S.clock = st.clock;
      const G = group(S, 'air', 'gas', B.n, box, B.seed, 9);
      move(S, G, box, dt, B.n, { T: 298, r: 9, hits: true, base: 230 });
      S.hits = S.hits.filter(h => h.ny === 1);
      drawParticles(g, p, G, B.n, { r: 9, room: false, shadows: false }); drawHits(g, p, S, { hard: true });
      text(g, 'air', cx - rx - 4, surf - 70, p.dim, 13, 700, 'right');
      // the height of the column, from the pool's surface to the top of the mercury
      withAlpha(g, seg(f, 1.85, 2), () => {
        const xr = cx + rx + 18;
        g.save(); g.strokeStyle = p.dim; g.lineWidth = 1.2; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(cx + tw + 4, colTop); g.lineTo(xr + 6, colTop); g.moveTo(cx + rx + 8, pool); g.lineTo(xr + 6, pool); g.stroke(); g.restore();
        arrow(g, xr, (colTop + pool) / 2 - 16, xr, colTop + 2, p.dim, 1.5, 6); arrow(g, xr, (colTop + pool) / 2 + 16, xr, pool - 2, p.dim, 1.5, 6);
        text(g, B.read[0], xr + 8, (colTop + pool) / 2 + (B.read[1] ? -3 : 5), p.ink, 14, 700, 'left');
        if (B.read[1]) text(g, B.read[1], xr + 8, (colTop + pool) / 2 + 15, p.ink, 14, 700, 'left');
        text(g, 'vacuum', cx - tw - 6, top + 22, p.dim, 12, 600, 'right');
      });
      text(g, B.name, cx, surf + 44, p.ink, 15, 700);
      text(g, 'hits on the mercury in the last 5 seconds: ' + hitRate(S, 5), cx, surf + 64, p.dim, 12, 600);
    });
  }
  // P with a word as its subscript (P_gas, P_surroundings)
  function subP(g, s, x, y, col, size, align) {
    const w = measure(g, 'P', size, 700) + measure(g, s, size * 0.66, 700);
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    text(g, 'P', x0, y, col, size, 700, 'left'); text(g, s, x0 + measure(g, 'P', size, 700), y + size * 0.22, col, size * 0.66, 700, 'left');
    return w;
  }
  // small particles in a container made of pieces (a bulb, a tube, an arm of the U-tube, the open air above it). Each axis
  // moves on its own and turns back where it would leave ok(x, y). A particle turned back at the mercury (y past surf) is a
  // hit, which flashes. Made once per key; box: where to start them { x, y, w, h }.
  function pipe(S, key, n, seed, box, ok) {
    if (!S.groups[key]) {
      const G = S.groups[key] = [];
      for (let i = 0, j = 0; G.length < n && j < 4000; j++) {
        const px = box.x + rnd(j, seed) * box.w, py = box.y + rnd(j, seed + 1) * box.h;
        if (!ok(px, py)) continue;
        const an = rnd(i, seed + 2) * Math.PI * 2; G.push({ x: px, y: py, dx: Math.cos(an), dy: Math.sin(an), sf: 0.7 + rnd(i, seed + 3) * 0.6 }); i++;
      }
    }
    return S.groups[key];
  }
  function pipeMove(S, G, n, dt, v, ok, surf, rr) {
    G.forEach((q, i) => {
      if (i >= n) return;
      const sp = v * q.sf * dt;
      const nx = q.x + q.dx * sp; if (ok(nx, q.y)) q.x = nx; else q.dx = -q.dx;
      const ny = q.y + q.dy * sp;
      if (ok(q.x, ny)) q.y = ny;
      else { if (surf && q.dy > 0 && ny > surf.y - rr - 0.5 && Math.abs(q.x - surf.x) < 8) S.hits.push({ x: q.x, y: surf.y, nx: 0, ny: 1, t: S.clock, v: 40 }); q.dy = -q.dy; }
      // the mercury moved up past the particle: lift it back above the surface
      if (surf && Math.abs(q.x - surf.x) < 8 && q.y > surf.y - rr) q.y = surf.y - rr - 0.1;
    });
  }
  // the manometers, one at a time (teacher, 2026-12-07): a bulb of gas joined to a U-tube of mercury. First a closed-end one
  // (the other arm sealed, a vacuum above its mercury: the height difference is the gas pressure itself), then three
  // open-end ones (the other arm open to the air at 760 mmHg: the height difference is the gap between the two pressures).
  // The mercury sits lower on the side pushed harder. The particles are small enough to travel down the tubes: the gas
  // hits the mercury on the left, the air on the right, and each hit flashes. f: 1 closed, 2 open equal, 3 gas higher,
  // 4 gas lower; each comes in alone as the one before it goes.
  const MANO = [
    { closed: true, n: 4, dmm: 120, title: 'Closed-end manometer', sum: 'h = 120 mmHg' },
    { n: 14, dmm: 0, title: 'Open-end manometer', rel: '=', how: 'no difference in height', sum: '760 mmHg' },
    { n: 26, dmm: 50, title: 'Open-end manometer', rel: '>', how: '50 mm lower on the gas side', sum: '760 + 50 = 810 mmHg' },
    { n: 6, dmm: -50, title: 'Open-end manometer', rel: '<', how: '50 mm higher on the gas side', sum: '760 − 50 = 710 mmHg' }
  ];
  function manometers(g, W, H, f, t, st, p, dt) {
    const hg = p.dark ? '#aeb6c4' : '#9aa4b2', gasCol = p.dep, airCol = p.accent, rr = 2.4, hw = 6;
    const airDot = p.dark ? '#8f9bff' : '#6f7fe0', gasDot = p.dark ? '#3fd6bd' : '#14a58c';   // as their P labels
    // a P with its subscript, then plain text (left-aligned at x)
    const pline = (parts, x, y, size) => { let cx = x; parts.forEach(([kind, s2, col]) => { cx += kind === 'P' ? subP(g, s2, cx, y, col, size, 'left') : text(g, s2, cx, y, col || p.ink, size, 700, 'left'); }); };
    MANO.forEach((m, k) => {
      const a = k === MANO.length - 1 ? seg(f, k + 0.55, k + 0.95) : seg(f, k + 0.55, k + 0.95) * (1 - seg(f, k + 1.05, k + 1.45));
      if (a <= 0) return;
      const lv = ease(seg(f, k + 0.75, k + 1));
      withAlpha(g, a, () => {
        // the apparatus, drawn in its own frame and scaled up
        g.save(); g.translate(60, 20); g.scale(1.22, 1.22);
        const bx = 52, by = 110, br = 34, L = 124, Rx = 182, top = 70, yB = 240, rU = (Rx - L) / 2, base = m.closed ? 175 : 190;
        const d = m.dmm / 2 * lv, yl = base + d, yr = base - d;   // dmm: how much higher the right arm's mercury is, in mm (1 px each)
        const path = () => { g.beginPath(); g.moveTo(bx + br - 2, by); g.lineTo(L, by); g.lineTo(L, yB); g.arc(L + rU, yB, rU, Math.PI, 0, true); g.lineTo(Rx, top + (m.closed ? 7 : 0)); };
        g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
        path(); g.strokeStyle = p.line; g.lineWidth = 17; g.stroke();
        if (m.closed) { g.beginPath(); g.arc(Rx, top + 7, 8.5, Math.PI, 0); g.fillStyle = p.line; g.fill(); }
        path(); g.strokeStyle = p.air; g.lineWidth = 12.5; g.stroke();
        if (m.closed) { g.beginPath(); g.arc(Rx, top + 7, 6.25, Math.PI, 0); g.fillStyle = p.air; g.fill(); }
        g.beginPath(); g.moveTo(L, yl); g.lineTo(L, yB); g.arc(L + rU, yB, rU, Math.PI, 0, true); g.lineTo(Rx, yr);
        g.strokeStyle = hg; g.lineWidth = 12.5; g.stroke();
        g.restore();
        // the bulb
        g.save(); g.fillStyle = p.air; g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill(); g.restore();
        stroke(g, p, 2.4, () => g.arc(bx, by, br, 0, Math.PI * 2));
        g.save(); g.fillStyle = p.air; g.fillRect(bx + br - 4, by - 6.2, 8, 12.4); g.restore();
        text(g, 'gas', bx, by + br + 18, p.dim, 12, 700);
        // the gas: the bulb, the tube across, the left arm down to the mercury
        const inGas = (px, py) => (Math.hypot(px - bx, py - by) <= br - 3 - rr) ||
          (px >= bx && px <= L + hw - rr && Math.abs(py - by) <= hw - rr) ||
          (Math.abs(px - L) <= hw - rr && py >= by - hw + rr && py <= yl - rr);
        const Sg = st['manoG' + k] || (st['manoG' + k] = state()); Sg.clock = st.clock;
        const Gg = pipe(Sg, 'g', 26, 301 + k * 7, { x: bx - br, y: by - br, w: L - bx + br + hw, h: yl - by + br }, inGas);
        pipeMove(Sg, Gg, m.n, dt, 95, inGas, { x: L, y: yl }, rr);
        Sg.hits = Sg.hits.filter(h => Sg.clock - h.t < 1);
        Gg.slice(0, m.n).forEach(q => sphere(g, p, q.x, q.y, rr, gasDot, ''));
        drawHits(g, p, Sg);
        subP(g, 'gas', L - 12, yl - 8, gasCol, 14, 'right');
        if (m.closed) text(g, 'vacuum', Rx + 12, top + 22, p.dim, 12, 700, 'left');
        else { // the air: above the open end, and down the right arm to the mercury
          const inAir = (px, py) => (Math.abs(px - Rx) <= 34 && py >= top - 40 + rr && py <= top) ||
            (Math.abs(px - Rx) <= hw - rr && py >= top - 40 + rr && py <= yr - rr);
          const Sa = st['manoA' + k] || (st['manoA' + k] = state()); Sa.clock = st.clock;
          const Ga = pipe(Sa, 'a', 12, 331 + k * 7, { x: Rx - 34, y: top - 40, w: 68, h: yr - top + 40 }, inAir);
          pipeMove(Sa, Ga, 12, dt, 95, inAir, { x: Rx, y: yr }, rr);
          Sa.hits = Sa.hits.filter(h => Sa.clock - h.t < 1);
          Ga.forEach(q => sphere(g, p, q.x, q.y, rr, airDot, ''));
          drawHits(g, p, Sa);
          subP(g, 'surroundings', Rx, top - 48, airCol, 14, 'center');
        }
        // the height difference
        if (m.dmm && lv > 0.05) {
          const hi = Math.min(yl, yr), lo = Math.max(yl, yr), xr = Rx + 16;
          g.save(); g.strokeStyle = p.dim; g.lineWidth = 1.2; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(L - 8, yl); g.lineTo(xr + 6, yl); g.moveTo(Rx - 8, yr); g.lineTo(xr + 6, yr); g.stroke(); g.restore();
          g.save(); g.strokeStyle = p.ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(xr + 2, hi); g.lineTo(xr + 2, lo); g.moveTo(xr - 2, hi); g.lineTo(xr + 6, hi); g.moveTo(xr - 2, lo); g.lineTo(xr + 6, lo); g.stroke(); g.restore();
          withAlpha(g, lv, () => text(g, (m.closed ? 'h = ' : '') + Math.abs(m.dmm) + ' mm', xr + 10, (hi + lo) / 2 + 4, p.ink, 13, 700, 'left'));
        }
        g.restore();
        // what it tells us, beside it
        const tx = 430;
        text(g, m.title, tx, 70, p.ink, 22, 700, 'left');
        if (m.closed) {
          pline([['P', 'gas', gasCol], ['t', ' = h']], tx, 130, 24);
          text(g, 'nothing pushes on the closed side', tx, 160, p.dim, 14, 600, 'left');
          withAlpha(g, lv, () => pline([['P', 'gas', gasCol], ['t', ' = 120 mmHg']], tx, 214, 22));
        } else {
          pline([['P', 'surroundings', airCol], ['t', ' = 760 mmHg']], tx, 116, 18);
          pline([['P', 'gas', gasCol], ['t', ' ' + m.rel + ' '], ['P', 'surroundings', airCol]], tx, 166, 24);
          text(g, m.how, tx, 196, p.dim, 14, 600, 'left');
          withAlpha(g, k === 1 ? 1 : lv, () => pline([['P', 'gas', gasCol], ['t', ' = ' + m.sum]], tx, 248, 22));
        }
      });
    });
  }
  // kelvin: a °C and a K scale side by side, and a gas whose speed follows the temperature.
  // f: 0 25 °C, 1 0 °C, 2 −273 °C (0 K: the particles stop and fall to the floor), 3 100 °C (373 K: faster than at the start).
  // Speed here goes as T^1.5 (the extra √T in scale) so 298 K → 373 K is plain to see.
  function kelvinScene(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const Ts = [298, 273, 0, 373], k = clamp(f, 0, 3), i0 = Math.floor(Math.min(k, 2.999)), T = lerp(Ts[i0], Ts[i0 + 1], ease(k - i0));
    const b = { type: 'rect', x: 40, y: 50, w: 360, h: 250 }, r = 8 * SZ;
    const G = group(st, 'k', 'gas', 14, b, 71, 8);
    g.save(); g.fillStyle = p.air; g.fillRect(b.x, b.y, b.w, b.h); g.restore();
    move(st, G, b, dt, 14, { T: Math.max(T, 0), r: 8, scale: Math.sqrt(Math.max(T, 0) / 273) });
    // near 0 K nothing keeps the particles up: they fall and come to rest on the floor
    const floor = b.y + b.h - r, cold = T < 25;
    G.forEach(q => {
      if (!cold) { q.fall = 0; return; }
      q.fall = (q.fall || 0) + 900 * dt; q.y = Math.min(floor, q.y + q.fall * dt);
      if (q.y >= floor) q.fall = 0;
      const pr = proj(b, q.x, q.y, q.z); q.px = pr.x; q.py = pr.y; q.ps = pr.s;
    });
    drawParticles(g, p, G, 14, { r: 8 });
    g.save(); outline(g, p, 2.4); g.strokeRect(b.x, b.y, b.w, b.h); g.restore();
    // two scales
    const top = 40, bot = 300, Y = K => bot - K / 400 * (bot - top), xC = 520, xK = 660;
    [xC, xK].forEach(x => stroke(g, p, 2, () => { g.moveTo(x, top); g.lineTo(x, bot); }));
    [0, 100, 200, 300, 400].forEach(K => {
      g.save(); g.strokeStyle = p.dim; g.lineWidth = 1.2; g.beginPath(); g.moveTo(xC - 6, Y(K)); g.lineTo(xC, Y(K)); g.moveTo(xK, Y(K)); g.lineTo(xK + 6, Y(K)); g.stroke(); g.restore();
    });
    [[373, '100 °C', '373 K'], [273, '0 °C', '273 K'], [0, '−273 °C', '0 K']].forEach(([K, c, kk]) => { text(g, c, xC - 12, Y(K) + 4, p.dim, 12, 600, 'right'); text(g, kk, xK + 12, Y(K) + 4, p.dim, 12, 600, 'left'); });
    text(g, '°C', xC, top - 12, p.ink, 15, 700); text(g, 'K', xK, top - 12, p.ink, 15, 700);
    const y = Y(T);
    g.save(); g.strokeStyle = p.accent; g.lineWidth = 3; g.beginPath(); g.moveTo(xC, y); g.lineTo(xK, y); g.stroke(); g.restore();
    g.save(); g.fillStyle = p.accent; circ(g, xC, y, 5); circ(g, xK, y, 5); g.restore();
    text(g, Math.round(T - 273) + ' °C', (xC + xK) / 2, y - 10, p.accent, 14, 700);
    text(g, Math.round(T) + ' K', (xC + xK) / 2, y + 22, p.accent, 14, 700);
  }

  // ---------- Part 2: the worksheet's models ----------
  // Model 1, a rigid flask. exp 'A' (adding gas: 4, 8, 12 particles) or 'B' (heating: 200, 400, 600 K). f: 0 to 2
  function flaskScene(g, W, H, f, t, st, exp) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const s = clamp(f, 0, 2), A_ = exp === 'A';
    const n = A_ ? 4 + 4 * s : 4, T = A_ ? 200 : 200 + 200 * s, P = A_ ? n / 4 : T / 200;
    const cx = 380, cy = 200, Rb = 104;
    const shape = { type: 'circle', cx, cy, R: Rb };
    const G = group(st, 'f', 'gas', 12, shape, exp === 'A' ? 81 : 83, 8);
    flask(g, p, cx, cy, Rb, { inner: () => {
      move(st, G, shape, dt, Math.round(n), { T, r: 8, hits: true, base: 105, enter: A_ ? { x: cx, y: cy - Rb + 14, dx: 0, dy: 1 } : null });
      drawParticles(g, p, G, Math.round(n), { r: 8 }); drawHits(g, p, st);
    } });
    if (A_) { // the gas line through the stopper, with its valve
      const ly = cy - Rb - 82;
      stroke(g, p, 2, () => { g.moveTo(cx + 6, cy - Rb - 72); g.lineTo(cx + 6, ly); g.lineTo(cx + 120, ly); });
      g.save(); g.fillStyle = p.metal; rrect(g, cx + 56, ly - 10, 22, 20, 4); g.fill(); outline(g, p, 1.6); g.stroke(); g.restore();
      text(g, 'gas in', cx + 128, ly + 4, p.dim, 12, 600, 'left');
    } else hotplate(g, p, cx, cy + Rb + 1, 190, (T - 200) / 400);
    text(g, 'outside: 1 atm', cx + Rb + 34, cy - 30, p.dim, 13, 600, 'left');
    arrow(g, cx + Rb + 30, cy - 8, cx + Rb + 8, cy - 2, p.dim, 1.6, 7);
    tiles(g, p, 20, H - 82, W - 40, 70, [
      { sym: 'P', name: 'pressure inside', val: P.toFixed(2) + ' atm', st: 'dep', dir: 1, f: P / 3.5 },
      { sym: 'V', name: 'volume', val: '1 unit', st: 'lock', f: 1 / 3.5 },
      { sym: 'T', name: 'temperature', val: Math.round(T) + ' K', st: A_ ? 'lock' : 'ind', f: T / 700 },
      { sym: 'n', name: 'amount', val: Math.round(n) + ' particles', st: A_ ? 'ind' : 'lock', f: n / 14 }
    ], t);
  }
  // Model 2, a balloon. exp 'C' (adding gas), 'D' (heating), 'E' (lowering the outside pressure, in a bell jar). f: 0 to 2
  function balloonScene(g, W, H, f, t, st, exp) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const s = clamp(f, 0, 2), V = 1 + s;
    const n = exp === 'C' ? 4 + 4 * s : 4, T = exp === 'D' ? 200 + 200 * s : 200, Pout = exp === 'E' ? 1 / V : 1;
    const cx = 380, cy = 166, r = 58 * Math.sqrt(V);   // radius grows with √V so the picture shows the doubling plainly
    let shape;
    if (exp === 'E') { // bell jar on a plate, with the hose to the vacuum pump
      stroke(g, p, 2.2, () => { g.moveTo(cx - 150, 318); g.lineTo(cx - 150, 120); g.bezierCurveTo(cx - 150, 10, cx + 150, 10, cx + 150, 120); g.lineTo(cx + 150, 318); });
      g.save(); rrect(g, cx - 170, 318, 340, 12, 3); g.fillStyle = p.metal; g.fill(); outline(g, p, 1.8); g.stroke(); g.restore();
      stroke(g, p, 2.4, () => { g.moveTo(cx + 150, 300); g.lineTo(cx + 215, 300); g.lineTo(cx + 215, 250); });
      g.save(); rrect(g, cx + 190, 200, 54, 50, 6); g.fillStyle = p.metal; g.fill(); outline(g, p, 1.8); g.stroke(); g.restore();
      text(g, 'pump', cx + 217, 230, p.ink, 12, 700);
      gauge(g, p, cx + 217, 160, 22, Pout, 1.2, 'atm');
      text(g, 'outside: ' + Pout.toFixed(2) + ' atm', cx + 217, 124, p.ink, 13, 700);
      // the air left in the jar
      const air = group(st, 'air', 'gas', 10, { type: 'rect', x: cx - 146, y: 60, w: 292, h: 256 }, 95, 5);
      const nAir = Math.round(10 * Pout);
      move(st, air, { type: 'rect', x: cx - 146, y: 60, w: 292, h: 256 }, dt, nAir, { T: 200, r: 5, base: 105 });
      g.save(); g.globalAlpha = 0.55; air.slice(0, nAir).sort((a, b) => a.z - b.z).forEach(q => { const dx = q.px - cx, dy = q.py - cy; if (Math.hypot(dx, dy / 1.06) > r + 6) sphere(g, p, q.px, q.py, 5 * SZ * q.ps, '#9aa4b2', ''); }); g.restore();
    }
    shape = { type: 'circle', cx, cy, R: r * 0.98 };
    const G = group(st, 'b', 'gas', 12, { type: 'circle', cx, cy, R: 56 }, exp === 'C' ? 85 : exp === 'D' ? 87 : 89, 8);
    balloon(g, p, cx, cy, r, { stringLen: exp === 'E' ? 30 : 40, string: exp !== 'D', inner: () => {
      move(st, G, shape, dt, Math.round(n), { T, r: 8, hits: true, base: 105, enter: exp === 'C' ? { x: cx, y: cy + r - 10, dx: 0, dy: -1 } : null });
      drawParticles(g, p, G, Math.round(n), { r: 8 }); drawHits(g, p, st);
    } });
    if (exp === 'D') hotplate(g, p, cx, 298, 220, (T - 200) / 400);
    if (exp === 'C') { // a hand pump on the knot
      stroke(g, p, 2, () => { g.moveTo(cx, cy + r * 1.06 + 8); g.lineTo(cx, cy + r * 1.06 + 22); g.lineTo(cx - 110, cy + r * 1.06 + 22); });
      text(g, 'gas in', cx - 116, cy + r * 1.06 + 26, p.dim, 12, 600, 'right');
    }
    if (exp !== 'E') {
      text(g, 'outside: 1 atm', cx + r + 30, cy - 10, p.dim, 13, 600, 'left');
      arrow(g, cx + r + 26, cy + 8, cx + r + 6, cy + 10, p.dim, 1.6, 7);
    }
    tiles(g, p, 20, H - 82, W - 40, 70, [
      { sym: 'P', name: exp === 'E' ? 'pressure (inside = outside)' : 'pressure inside', val: (exp === 'E' ? Pout : 1).toFixed(2) + ' atm', st: exp === 'E' ? 'ind' : 'lock', f: (exp === 'E' ? Pout : 1) / 1.3 },
      { sym: 'V', name: 'volume', val: V.toFixed(V % 1 ? 1 : 0) + (V === 1 ? ' unit' : ' units'), st: 'dep', dir: 1, f: V / 3.5 },
      { sym: 'T', name: 'temperature', val: Math.round(T) + ' K', st: exp === 'D' ? 'ind' : 'lock', f: T / 700 },
      { sym: 'n', name: 'amount', val: Math.round(n) + ' particles', st: exp === 'C' ? 'ind' : 'lock', f: n / 14 }
    ], t);
  }
  // the "why": a latex balloon and a foil balloon at room temperature, on a hot day, in a snowstorm. f: 0 room, 1 hot, 2 cold.
  // Exaggerated so it shows (teacher, 2026-12-07: nothing seemed to happen): the latex balloon's size and every particle's
  // speed change far more than 35 °C or −10 °C would really make them. The foil balloon can't stretch, so its particles hit
  // harder (flashes) when hot, and it goes soft and wrinkles in the cold.
  function whyScene(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const Ts = [295, 308, 263], s = clamp(f, 0, 2), i0 = Math.floor(Math.min(s, 1.999)), T = lerp(Ts[i0], Ts[i0 + 1], ease(s - i0));
    const hot = Math.max(0, (T - 295) / 13), cold = Math.max(0, (295 - T) / 32);
    // the weather: a sun or snow
    withAlpha(g, hot, () => { g.save(); g.fillStyle = '#ffc94d'; g.shadowColor = '#ffb300'; g.shadowBlur = 24; circ(g, 90, 70, 34); g.restore(); });
    withAlpha(g, cold, () => { for (let i = 0; i < 30; i++) { const x = (rnd(i, 3) * W + t * 12 * (0.5 + rnd(i, 4))) % W, y = (rnd(i, 5) * H + t * 30 * (0.6 + rnd(i, 6))) % H; g.save(); g.fillStyle = p.dark ? '#dfe7ff' : '#9fb4cc'; circ(g, x, y, 2 + rnd(i, 7) * 1.5); g.restore(); } });
    thermometer(g, p, 690, 60, 180, (T - 250) / 70);
    text(g, Math.round(T - 273) + ' °C', 690, 285, p.ink, 15, 700);
    const sp = Math.pow(T / 295, 9);   // on-screen speed: 1.5 × on the hot day, 0.35 × in the snowstorm
    const rL = 70 * (1 + 3 * (T - 295) / 295), rF = 70;
    const L = { type: 'circle', cx: 250, cy: 150, R: rL * 0.98 }, F = { type: 'circle', cx: 480, cy: 150, R: rF * 0.98 };
    const GL = group(st, 'l', 'He', 8, { type: 'circle', cx: 250, cy: 150, R: 60 }, 101, 7), GF = group(st, 'f', 'He', 8, { type: 'circle', cx: 480, cy: 150, R: 66 }, 103, 7);
    balloon(g, p, L.cx, L.cy, rL, { stringLen: 60, inner: () => { move(st, GL, L, dt, 8, { T: 273, r: 7, base: 90, scale: sp }); drawParticles(g, p, GL, 8, { r: 7 }); } });
    balloon(g, p, F.cx, F.cy, rF, { mylar: true, stringLen: 60, inner: () => {
      move(st, GF, F, dt, 8, { T: 273, r: 7, base: 90, scale: sp, hits: true }); drawParticles(g, p, GF, 8, { r: 7 }); drawHits(g, p, st, { hard: true });
    } });
    // the foil goes soft in the cold: creases across it
    withAlpha(g, cold, () => {
      g.save(); g.strokeStyle = p.dark ? 'rgba(20,28,48,0.7)' : 'rgba(80,92,110,0.55)'; g.lineWidth = 1.6; g.lineCap = 'round';
      [[-40, -30, 10, -12, 42, -38], [-52, 14, -6, 26, 36, 8], [-20, 46, 8, 36, 30, 52], [18, -56, 30, -20, 52, -6]].forEach(([x1, y1, xm, ym, x2, y2]) => {
        g.beginPath(); g.moveTo(F.cx + x1, F.cy + y1); g.quadraticCurveTo(F.cx + xm, F.cy + ym, F.cx + x2, F.cy + y2); g.stroke(); });
      g.restore();
    });
    text(g, 'latex', 250, 318, p.ink, 15, 700); text(g, 'foil', 480, 318, p.ink, 15, 700);
  }
  // what makes pressure: one wall. f: 0 four particles · 1 twelve particles (more often) · 2 four particles, 4 × the temperature (more often, harder)
  function hitsScene(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const s = clamp(Math.round(f * 10) / 10, 0, 2), n = s <= 1 ? Math.round(4 + 8 * clamp(s, 0, 1)) : Math.round(12 - 8 * clamp(s - 1, 0, 1)), T = s <= 1 ? 200 : 200 + 600 * clamp(s - 1, 0, 1);
    const b = { type: 'rect', x: 60, y: 40, w: 420, h: 250 };
    const G = group(st, 'h', 'gas', 12, b, 111, 9);
    g.save(); g.fillStyle = p.air; g.fillRect(b.x, b.y, b.w, b.h); g.restore();
    move(st, G, b, dt, n, { T, r: 9, hits: true, base: 280 });
    st.hits = st.hits.filter(h => h.nx === 1);
    drawParticles(g, p, G, n, { r: 9 }); drawHits(g, p, st, { hard: true });
    stroke(g, p, 2.4, () => { g.moveTo(b.x + b.w, b.y - 10); g.lineTo(b.x, b.y - 10); g.lineTo(b.x, b.y + b.h + 10); g.lineTo(b.x + b.w, b.y + b.h + 10); });
    g.save(); g.fillStyle = p.metal; g.fillRect(b.x + b.w, b.y - 10, 16, b.h + 20); outline(g, p, 1.8); g.strokeRect(b.x + b.w, b.y - 10, 16, b.h + 20); g.restore();
    const x0 = 540;
    text(g, 'hits in the last 5 seconds', x0, 90, p.dim, 13, 600, 'left');
    text(g, String(hitRate(st, 5)), x0, 128, p.ink, 34, 700, 'left');
    text(g, 'particles: ' + n, x0, 190, p.ink, 15, 700, 'left');
    text(g, 'temperature: ' + Math.round(T) + ' K', x0, 218, p.ink, 15, 700, 'left');
  }
  // five small graphs, one per experiment. f: 1 to 5 reveals them in turn
  const FIVE = [
    ['A', 'n', 'P', 'P = kn', 'direct'], ['B', 'T', 'P', 'P = kT', 'direct'], ['C', 'n', 'V', 'V = kn', 'direct'],
    ['D', 'T', 'V', 'V = kT', 'direct'], ['E', 'P', 'V', 'V = k ÷ P', 'inverse']
  ];
  function fiveScene(g, W, H, f) {
    const p = pal(); bg(g, W, H, p);
    const gw = 118, gap = 30, x0 = (W - (5 * gw + 4 * gap)) / 2;
    FIVE.forEach(([e, xv, yv, expr, kind], k) => {
      const a = seg(f, k + 0.1, k + 0.9), x = x0 + k * (gw + gap), y = 210;
      withAlpha(g, 0.2 + 0.8 * a, () => {
        text(g, 'Experiment ' + e, x + gw / 2, 50, p.ink, 15, 700);
        g.save(); g.strokeStyle = p.ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y - 130); g.lineTo(x, y); g.lineTo(x + gw, y); g.stroke(); g.restore();
        text(g, xv, x + gw, y + 18, p.dim, 13, 700, 'right'); text(g, yv, x - 8, y - 118, p.dim, 13, 700, 'right');
        g.save(); g.strokeStyle = kind === 'direct' ? p.dep : p.accent; g.lineWidth = 3; g.beginPath();
        if (kind === 'direct') { g.moveTo(x, y); g.lineTo(x + gw * a, y - 120 * a); }
        else for (let u = 0.12; u <= 0.12 + 0.88 * a; u += 0.01) { const xx = x + u * gw, yy = y - Math.min(125, 15 / u); u === 0.12 ? g.moveTo(xx, yy) : g.lineTo(xx, yy); }
        g.stroke(); g.restore();
        text(g, expr, x + gw / 2, y + 48, p.ink, 17, 700);
        text(g, kind, x + gw / 2, y + 72, kind === 'direct' ? p.dep : p.accent, 13, 700);
      });
    });
  }
  // where the model breaks. f: 1 a balloon past its stretch, 2 a gas cooled until it condenses, 3 a gas squeezed hard
  function limitsScene(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const xs = [130, 380, 630], y = 160;
    withAlpha(g, 0.25 + 0.75 * seg(f, 0.1, 0.9), () => {
      const k = seg(f, 0.2, 0.9), r = 50 + 34 * k;
      if (k < 0.92) balloon(g, p, xs[0], y - 20, r, { stringLen: 40 });
      else { // popped: pieces fly out
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.save(); g.fillStyle = hexA('#8fdcb4', 0.7); g.translate(xs[0] + Math.cos(a) * 90, y - 20 + Math.sin(a) * 90); g.rotate(a); g.fillRect(-10, -4, 20, 8); g.restore(); }
        text(g, 'pop', xs[0], y - 14, p.strike, 26, 700);
      }
      text(g, 'too much gas', xs[0], 300, p.ink, 14, 700);
    });
    withAlpha(g, 0.25 + 0.75 * seg(f, 1.1, 1.9), () => {
      const b = { type: 'rect', x: xs[1] - 80, y: 60, w: 160, h: 180 };
      g.save(); g.fillStyle = p.air; g.fillRect(b.x, b.y, b.w, b.h); g.restore();
      const k = seg(f, 1.2, 1.95), G = group(st, 'c', 'water', 10, b, 121, 8);
      move(st, G, b, dt, Math.round(10 * (1 - k)), { T: 300 * (1 - k) + 20, r: 8 });
      drawParticles(g, p, G, Math.round(10 * (1 - k)), { r: 8 });
      const drops = Math.round(10 * k);
      for (let i = 0; i < drops; i++) sphere(g, p, b.x + 40 + (i % 5) * 20, b.y + b.h - 8 - Math.floor(i / 5) * 12, 8 * SZ, GAS.water.col, '');
      g.save(); g.fillStyle = p.waterFill; g.fillRect(b.x + 2, b.y + b.h - 4 - 16 * k, b.w - 4, 16 * k); g.restore();
      g.save(); outline(g, p, 2.4); g.strokeRect(b.x, b.y, b.w, b.h); g.restore();
      text(g, 'too cold', xs[1], 300, p.ink, 14, 700);
    });
    withAlpha(g, 0.25 + 0.75 * seg(f, 2.1, 2.9), () => {
      const k = seg(f, 2.2, 2.95), h = 180 - 110 * k, b = { type: 'rect', x: xs[2] - 80, y: 240 - h, w: 160, h };
      g.save(); g.fillStyle = p.air; g.fillRect(b.x, b.y, b.w, b.h); g.restore();
      const G = group(st, 'p', 'gas', 14, { type: 'rect', x: xs[2] - 80, y: 60, w: 160, h: 180 }, 131, 11);
      move(st, G, b, dt, 14, { T: 298, r: 11 });
      drawParticles(g, p, G, 14, { r: 11 });
      stroke(g, p, 2.4, () => { g.moveTo(b.x, 40); g.lineTo(b.x, 240); g.lineTo(b.x + b.w, 240); g.lineTo(b.x + b.w, 40); });
      g.save(); rrect(g, b.x + 2, b.y - 10, b.w - 4, 10, 2); g.fillStyle = p.metal; g.fill(); outline(g, p, 1.8); g.stroke(); g.restore();
      text(g, 'squeezed hard', xs[2], 300, p.ink, 14, 700);
    });
  }

  // ---------- Part 3: the four laws ----------
  // each law: an apparatus (left), its graph (right), the tiles under them. f: 0 to 3 the four readings, 4 the line
  const LAWS = {
    boyle: { xs: [60, 45, 30, 20], unitX: 'mL', xlab: 'V (mL)', ylab: 'P (atm)', xmax: 70, ymax: 3.5, xt: [0, 20, 40, 60], yt: [0, 1, 2, 3],
      y: v => 60 / v, curve: true, fx: 'V', fy: 'P' },
    charles: { xs: [273, 323, 373, 423], xlab: 'T (K)', ylab: 'V (L)', xmax: 500, ymax: 4.5, xt: [0, 100, 200, 300, 400, 500], yt: [0, 1, 2, 3, 4],
      y: T => 0.100 * R * T / 1.00, through0: true, fx: 'T', fy: 'V' },
    gay: { xs: [250, 300, 350, 400], xlab: 'T (K)', ylab: 'P (atm)', xmax: 500, ymax: 1.8, xt: [0, 100, 200, 300, 400, 500], yt: [0, 0.5, 1, 1.5],
      y: T => 0.400 * R * T / 10.0, through0: true, fx: 'T', fy: 'P' },
    avogadro: { xs: [0.50, 1.00, 1.50, 2.00], xlab: 'n (mol)', ylab: 'V (L)', xmax: 2.5, xmin: 0, ymax: 55, xt: [0, 0.5, 1, 1.5, 2, 2.5], yt: [0, 10, 20, 30, 40, 50],
      y: n => 22.4 * n, through0: true, fx: 'n', fy: 'V' }
  };
  function lawScene(g, W, H, f, t, st, key) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const L = LAWS[key], s = clamp(f, 0, 3), i0 = Math.floor(Math.min(s, 2.999)), xv = lerp(L.xs[i0], L.xs[i0 + 1], ease(s - i0)), yv = L.y(xv);
    // apparatus, left half
    if (key === 'boyle') {
      const x0 = 70, gl = xv * 4.2, sh = syringe(g, p, x0, 70, 60, 290, gl, { inner: () => {
        const b = { type: 'rect', x: x0, y: 70, w: gl, h: 60 }, G = group(st, 's', 'gas', 10, { type: 'rect', x: x0, y: 70, w: 250, h: 60 }, 141, 7);
        move(st, G, b, dt, 10, { T: 293, r: 7, hits: true }); drawParticles(g, p, G, 10, { r: 7 }); drawHits(g, p, st);
      } });
      void sh;
    } else if (key === 'charles' || key === 'avogadro') {
      const cx = 170, w = 150, bot = 282, top = bot - 205 * yv / (key === 'charles' ? 4.5 : 55) - 10;
      const T = key === 'charles' ? xv : 273, n = key === 'avogadro' ? Math.round(xv * 6) : 8;
      pistonCyl(g, p, cx, w, bot, top, 50, { marks: true, inner: () => {
        const b = { type: 'rect', x: cx - w / 2, y: top + 10, w, h: bot - top - 10 }, G = group(st, 'c', 'gas', 12, { type: 'rect', x: cx - w / 2, y: 150, w, h: 120 }, 151, 7);
        move(st, G, b, dt, n, { T, r: 7, hits: true, enter: key === 'avogadro' ? { x: cx - w / 2 + 10, y: bot - 14, dx: 1, dy: -0.3 } : null }); drawParticles(g, p, G, n, { r: 7 }); drawHits(g, p, st);
      } });
      if (key === 'charles') hotplate(g, p, cx, bot + 1, 190, (xv - 273) / 150);
      else { stroke(g, p, 2, () => { g.moveTo(cx - w / 2, bot - 14); g.lineTo(cx - w / 2 - 40, bot - 14); }); text(g, 'gas in', cx - w / 2 - 44, bot - 10, p.dim, 12, 600, 'right'); }
      arrow(g, cx - 40, 30, cx - 40, top - 26, p.dim, 2, 8); arrow(g, cx + 40, 30, cx + 40, top - 26, p.dim, 2, 8);
      text(g, '1.00 atm', cx + 56, 34, p.dim, 12, 600, 'left');
    } else { // gay: a rigid cylinder on a hot plate, with a gauge
      const T = xv, b0 = { type: 'rect', x: 95, y: 70, w: 150, h: 190 };
      rigidCyl(g, p, b0.x, b0.y, b0.w, b0.h, { inner: () => { const G = group(st, 'g', 'gas', 12, b0, 161, 7); move(st, G, b0, dt, 12, { T, r: 7, hits: true }); drawParticles(g, p, G, 12, { r: 7 }); drawHits(g, p, st); } });
      hotplate(g, p, 170, b0.y + b0.h + 1, 190, (T - 250) / 150);
      stroke(g, p, 2, () => { g.moveTo(215, 58); g.lineTo(215, 44); g.lineTo(282, 44); g.lineTo(282, 64); });
      gauge(g, p, 282, 88, 24, yv, 1.8, 'atm');
    }
    // graph, right half
    const ax = axes(g, p, { x: 440, y: 270, w: 280, h: 220, xmax: L.xmax, xmin: L.xmin, ymax: L.ymax, xlab: L.xlab, ylab: L.ylab, xt: L.xt, yt: L.yt });
    const line = seg(f, 3.2, 4);
    if (line > 0) {
      g.save(); g.strokeStyle = hexA(p.accent, 0.85); g.lineWidth = 2.4; g.beginPath();
      if (L.curve) { for (let v = 17.5; v <= 17.5 + (68 - 17.5) * line; v += 0.5) { const yy = ax.Y(L.y(v)); v === 17.5 ? g.moveTo(ax.X(v), yy) : g.lineTo(ax.X(v), yy); } }
      else { const x1 = L.xs[0] + (L.xmax * 0.96 - L.xs[0]) * line; g.moveTo(ax.X(L.xs[0]), ax.Y(L.y(L.xs[0]))); g.lineTo(ax.X(x1), ax.Y(L.y(x1))); }
      g.stroke();
      if (L.through0) { g.setLineDash([5, 5]); g.globalAlpha = line; g.beginPath(); g.moveTo(ax.X(L.xs[0]), ax.Y(L.y(L.xs[0]))); g.lineTo(ax.X(0), ax.Y(0)); g.stroke(); }
      g.restore();
      if (key === 'charles' || key === 'gay') withAlpha(g, line, () => text(g, '0 K (−273 °C)', ax.X(0) + 6, ax.Y(0) - 10, p.dim, 11, 700, 'left'));
    }
    L.xs.forEach((v, k) => { if (f >= k - 0.02) dot(g, p, ax.X(v), ax.Y(L.y(v))); });
    // tiles
    const vals = {
      boyle: [['P', yv.toFixed(2) + ' atm', 'dep', yv / 3.5], ['V', Math.round(xv) + ' mL', 'ind', xv / 70], ['T', '293 K', 'lock', 293 / 600], ['n', '0.00250 mol', 'lock', 0.5]],
      charles: [['P', '1.00 atm', 'lock', 1 / 2], ['V', yv.toFixed(2) + ' L', 'dep', yv / 4.5], ['T', Math.round(xv) + ' K', 'ind', xv / 500], ['n', '0.100 mol', 'lock', 0.5]],
      gay: [['P', yv.toFixed(3) + ' atm', 'dep', yv / 1.8], ['V', '10.0 L', 'lock', 0.5], ['T', Math.round(xv) + ' K', 'ind', xv / 500], ['n', '0.400 mol', 'lock', 0.5]],
      avogadro: [['P', '1.00 atm', 'lock', 1 / 2], ['V', yv.toFixed(1) + ' L', 'dep', yv / 55], ['T', '273 K', 'lock', 273 / 600], ['n', xv.toFixed(2) + ' mol', 'ind', xv / 2.5]]
    }[key];
    const NAMES = { P: 'pressure', V: 'volume', T: 'temperature', n: 'amount' };
    tiles(g, p, 20, H - 80, W - 40, 68, vals.map(([sym, val, s2, ff]) => ({ sym, name: NAMES[sym], val, st: s2, dir: 1, f: ff })), t);
  }

  // ---------- Part 4: STP, and two situations stacked ----------
  function stpScene(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    // a 22.4 L cube (28.2 cm on each side), drawn in a little perspective
    const x = 200, y = 90, s = 190, d = 50;
    const b = { type: 'rect', x: x + 4, y: y + 4, w: s - 8, h: s - 8 };
    g.save(); g.fillStyle = p.air; g.fillRect(x, y, s, s); g.restore();
    const G = group(st, 'stp', 'gas', 16, b, 171, 7);
    room(g, p, { type: 'rect', x, y, w: s, h: s });
    move(st, G, b, dt, 16, { T: 273, r: 7, sz: 0.8 }); drawParticles(g, p, G, 16, { r: 7, sz: 0.8, room: false });
    stroke(g, p, 2.2, () => g.rect(x, y, s, s));
    text(g, '28.2 cm', x + s / 2, y + s + 24, p.dim, 13, 600);
    text(g, '1 mol of any gas', x + s / 2, y - 16, p.ink, 15, 700); void d;
    tiles(g, p, 470, 40, 250, 260, [
      { sym: 'P', val: '1 atm', st: 'show', f: 1 / 2 }, { sym: 'V', val: '22.4 L', st: 'show', f: 22.4 / 40 },
      { sym: 'T', val: '273 K (0 °C)', st: 'show', f: 273 / 500 }, { sym: 'n', val: '1.00 mol', st: 'show', f: 0.5 }], t, 'col');
  }
  // two situations: P₁V₁ = n₁RT₁ over P₂V₂ = n₂RT₂. spec: { pic, consts: ['n', 'T'], result: text or [ln, ld, rn, rd], s1, s2 }
  // f: 0 the first equation (picture before), 1 the second (picture after), 2 the bars, 3 R struck, 4 the constants struck,
  // 5 what is left
  const TOP = [['P', '₁'], ['V', '₁'], ['=', ''], ['n', '₁'], ['R', ''], ['T', '₁']];
  const BOT = [['P', '₂'], ['V', '₂'], ['=', ''], ['n', '₂'], ['R', ''], ['T', '₂']];
  const IDX = { P: 0, V: 1, n: 3, R: 4, T: 5 };
  function eqRow(g, p, toks, y, size, eqX) {
    const gapEq = size * 0.55, w = toks.map(([a, s]) => measure(g, a + s, size, 600)), iEq = 2;
    const out = []; let x = eqX - gapEq - w[0] - w[1] - 2;
    toks.forEach(([a, s], i) => {
      if (i === iEq) { text(g, '=', eqX, y, p.ink, size, 500); out.push(null); x = eqX + gapEq; return; }
      text(g, a + s, x, y, p.ink, size, 600, 'left');
      out.push({ x, y, w: w[i], h: size }); x += w[i] + 2;
    });
    return out;
  }
  function strike(g, p, box, e) {
    if (!box || e <= 0) return;
    const x1 = box.x - 2, y1 = box.y + 5, x2 = box.x + box.w + 2, y2 = box.y - box.h * 0.8;
    g.save(); g.strokeStyle = p.strike; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(lerp(x1, x2, e), lerp(y1, y2, e)); g.stroke(); g.restore();
  }
  function lockChip(g, p, x, y, s, a) {
    withAlpha(g, a, () => {
      const w = measure(g, s, 13) + 32;
      g.save(); rrect(g, x - w / 2, y - 13, w, 26, 13); g.fillStyle = p.dark ? '#10172a' : '#f3f5f8'; g.fill(); g.strokeStyle = p.lock; g.lineWidth = 1.4; g.stroke(); g.restore();
      lockIcon(g, x - w / 2 + 14, y + 1, p.lock, 0.8); text(g, s, x - w / 2 + 25, y + 0.5, p.ink, 13, 700, 'left', 'middle');
    });
  }
  function fracText(g, p, cx, y, num, den, size, col) {
    const w = Math.max(measure(g, num, size, 600), measure(g, den, size, 600)) + 8;
    text(g, num, cx, y - size * 0.35, col, size, 600); text(g, den, cx, y + size * 0.95, col, size, 600);
    g.save(); g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - w / 2, y); g.lineTo(cx + w / 2, y); g.stroke(); g.restore();
    return w;
  }
  function stackScene(g, W, H, f, t, st, spec) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const k = ease(seg(f, 0.6, 1.4));
    PICS[spec.pic](g, p, 16, 16, 250, H - 32, k, t, dt, st);
    const size = 32, eqX = 520, yT = 86, yB = 150;
    const a1 = 1, a2 = seg(f, 0.5, 1);
    let tb = [], bb = [];
    withAlpha(g, a1, () => { tb = eqRow(g, p, TOP, yT, size, eqX); text(g, spec.s1 || 'before', 300, yT - 10, p.dim, 13, 700, 'left'); });
    withAlpha(g, a2, () => { bb = eqRow(g, p, BOT, yB, size, eqX); text(g, spec.s2 || 'after', 300, yB - 10, p.dim, 13, 700, 'left'); });
    if (!tb.length || !bb.length) { tb = eqRow(g, { ink: 'rgba(0,0,0,0)' }, TOP, yT, size, eqX); bb = eqRow(g, { ink: 'rgba(0,0,0,0)' }, BOT, yB, size, eqX); }
    const bar = ease(seg(f, 1.5, 2.2));
    if (bar > 0) {
      const L = [tb[0].x - 4, tb[1].x + tb[1].w + 4], Rr = [tb[3].x - 4, tb[5].x + tb[5].w + 4], yb = (yT + yB) / 2 - 13;
      g.save(); g.strokeStyle = p.ink; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(L[0], yb); g.lineTo(lerp(L[0], L[1], bar), yb); g.moveTo(Rr[0], yb); g.lineTo(lerp(Rr[0], Rr[1], bar), yb); g.stroke(); g.restore();
    }
    const sR = ease(seg(f, 2.4, 3)); strike(g, p, tb[4], sR); strike(g, p, bb[4], sR);
    const consts = spec.consts || [];
    consts.forEach((c, i) => lockChip(g, p, eqX - (consts.length - 1) * 75 + i * 150, 200, c + ' constant', seg(f, 3.2, 3.6)));
    const sC = ease(seg(f, 3.5, 4.1));
    consts.forEach(c => { strike(g, p, tb[IDX[c]], sC); strike(g, p, bb[IDX[c]], sC); });
    const r = seg(f, 4.4, 5);
    withAlpha(g, r, () => {
      if (typeof spec.result === 'string') text(g, spec.result, eqX, 262, p.accent, 26, 700);
      else { const [ln, ld, rn, rd] = spec.result; const wl = measure(g, ln, 24, 600) + 8; fracText(g, p, eqX - wl / 2 - 22, 254, ln, ld, 24, p.accent); text(g, '=', eqX, 262, p.accent, 24, 600); fracText(g, p, eqX + measure(g, rn, 24, 600) / 2 + 30, 254, rn, rd, 24, p.accent); }
    });
  }
  // a stadium seen from a little above (teacher, 2026-12-07): a curved outer wall with columns, two tiers of seats, a striped
  // field with its lines, four light towers. (cx, sy): the middle of the rim; k: scale (1 = 100 px across the rim's half-width)
  function stadium(g, p, cx, sy, k) {
    k = k || 1;
    const D = p.dark, rx = 100 * k, ry = 30 * k, wh = 16 * k;
    const C = D ? { wall: '#3a4766', col: '#27324d', rim: '#4b5a7d', up: '#3d5f9e', low: '#b8653a', ring: '#55617e', g1: '#2f7a4f', g2: '#286a45', bank: '#ffe9a8' }
                : { wall: '#dfe4ec', col: '#b7c0ce', rim: '#eef1f5', up: '#4a74b8', low: '#ea8a4e', ring: '#c4ccd8', g1: '#6dbb7f', g2: '#5eab70', bank: '#fff2c2' };
    const ell = (r, col) => { g.beginPath(); g.ellipse(cx, sy, rx * r, ry * r, 0, 0, Math.PI * 2); g.fillStyle = col; g.fill(); };
    const tower = a => {
      const tx = cx + rx * 1.04 * Math.cos(a), ty = sy + ry * 1.04 * Math.sin(a), top = ty - 50 * k;
      stroke(g, p, 1.6 * Math.max(k, 0.7), () => { g.moveTo(tx, ty); g.lineTo(tx, top); });
      g.save(); if (D) { g.shadowColor = '#ffd76a'; g.shadowBlur = 14; }
      rrect(g, tx - 9 * k, top - 8 * k, 18 * k, 9 * k, 2 * k); g.fillStyle = C.bank; g.fill(); g.restore();
      g.save(); rrect(g, tx - 9 * k, top - 8 * k, 18 * k, 9 * k, 2 * k); outline(g, p, 1.2); g.stroke();
      g.strokeStyle = D ? 'rgba(0,0,0,0.25)' : 'rgba(29,36,51,0.25)'; g.lineWidth = 0.8;
      g.beginPath(); for (let i = 1; i < 4; i++) { g.moveTo(tx - 9 * k + i * 4.5 * k, top - 8 * k); g.lineTo(tx - 9 * k + i * 4.5 * k, top + 1 * k); } g.stroke(); g.restore();
    };
    // its shadow on the ground, then the two towers behind it
    g.save(); g.fillStyle = D ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.14)'; g.beginPath(); g.ellipse(cx + 10 * k, sy + wh + 6 * k, rx * 1.08, ry * 1.15, 0, 0, Math.PI * 2); g.fill(); g.restore();
    tower(Math.PI * 1.18); tower(Math.PI * 1.82);
    // the outer wall: the front half of the rim, dropped by its height, with columns
    g.save(); g.beginPath(); g.ellipse(cx, sy, rx, ry, 0, 0, Math.PI); g.lineTo(cx - rx, sy + wh); g.ellipse(cx, sy + wh, rx, ry, 0, Math.PI, 0, true); g.closePath();
    g.fillStyle = C.wall; g.fill(); g.clip();
    g.strokeStyle = C.col; g.lineWidth = 2.2 * k;
    for (let i = 1; i < 24; i++) { const an = i / 24 * Math.PI, xx = cx + rx * Math.cos(an), yy = sy + ry * Math.sin(an); g.beginPath(); g.moveTo(xx, yy + 2 * k); g.lineTo(xx, yy + wh); g.stroke(); }
    g.restore();
    stroke(g, p, 1.6, () => { g.ellipse(cx, sy, rx, ry, 0, 0, Math.PI); g.lineTo(cx - rx, sy + wh); g.ellipse(cx, sy + wh, rx, ry, 0, Math.PI, 0, true); g.closePath(); });
    // the bowl: rim, upper tier, lower tier, the wall round the field
    g.save();
    ell(1, C.rim); ell(0.93, C.up); ell(0.79, C.low); ell(0.68, C.ring);
    // rows of seats: thin lighter rings across each tier
    g.strokeStyle = D ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.4)'; g.lineWidth = 0.8;
    [0.9, 0.86, 0.82, 0.76, 0.73].forEach(r => { g.beginPath(); g.ellipse(cx, sy, rx * r, ry * r, 0, 0, Math.PI * 2); g.stroke(); });
    // the field, mowed in stripes, with its lines
    const fx = rx * 0.62, fy = ry * 0.62;
    g.beginPath(); g.ellipse(cx, sy, fx, fy, 0, 0, Math.PI * 2); g.fillStyle = C.g1; g.fill(); g.clip();
    g.fillStyle = C.g2; for (let i = -5; i <= 5; i += 2) g.fillRect(cx + i * fx / 6, sy - fy, fx / 6, 2 * fy);
    g.strokeStyle = D ? 'rgba(240,245,255,0.75)' : '#ffffff'; g.lineWidth = 1.2 * Math.max(k, 0.7);
    g.strokeRect(cx - fx * 0.78, sy - fy * 0.6, fx * 1.56, fy * 1.2);
    g.beginPath(); g.moveTo(cx, sy - fy * 0.6); g.lineTo(cx, sy + fy * 0.6); [-0.62, 0.62].forEach(u => { g.moveTo(cx + u * fx, sy - fy * 0.6); g.lineTo(cx + u * fx, sy + fy * 0.6); }); g.stroke();
    g.restore();
    stroke(g, p, 1.6, () => g.ellipse(cx, sy, rx, ry, 0, 0, Math.PI * 2));
    stroke(g, p, 1, () => g.ellipse(cx, sy, rx * 0.68, ry * 0.68, 0, 0, Math.PI * 2));
    // the two towers in front
    tower(Math.PI * 0.82); tower(Math.PI * 0.18);
  }
  // a flat-topped mountain with the stadium on top, other peaks behind it, a road up and trees on the lower slopes, filling
  // the box (x, y, w, h). top: the plateau's height as a share of h. The stadium's scale follows w (1 at 350 px).
  function mountainStadium(g, p, x, y, w, h, top) {
    const D = p.dark, k = w / 350, cx = x + w / 2, py = y + h * top;
    const C = D ? { far: '#1b2540', farSnow: '#8a9bc0', lit: '#33425f', shade: '#25314c', flat: '#3b4b69', snow: '#c9d6ee', road: '#58627c', tree: '#24553a', trunk: '#3b2f2a' }
                : { far: '#d3dbe6', farSnow: '#ffffff', lit: '#aab8c9', shade: '#8a9bb1', flat: '#bcc8d4', snow: '#ffffff', road: '#efe6d2', tree: '#4f8a63', trunk: '#7a5a44' };
    const P = (u, dy) => [x + u * w, py + dy * k];
    // far peaks, with snow on the tall ones
    const far = [[-0.05, 120], [0.1, -40], [0.2, 10], [0.34, -110], [0.47, -20], [0.62, -150], [0.76, -30], [0.9, -100], [1.05, 40]].map(([u, d]) => P(u, d));
    g.save(); g.fillStyle = C.far; g.beginPath(); g.moveTo(x - 20, y + h); far.forEach(([a, b]) => g.lineTo(a, b)); g.lineTo(x + w + 20, y + h); g.closePath(); g.fill();
    g.fillStyle = C.farSnow; g.globalAlpha = D ? 0.55 : 0.95;
    far.forEach(([a, b], i) => {
      if (i === 0 || i === far.length - 1 || b > py - 60 * k) return;
      const [la, lb] = far[i - 1], [ra, rb] = far[i + 1], f = 0.28;
      const L = [a + (la - a) * f, b + (lb - b) * f], R = [a + (ra - a) * f, b + (rb - b) * f];
      g.beginPath(); g.moveTo(a, b); g.lineTo(L[0], L[1]); g.lineTo(lerp(L[0], a, 0.45), lerp(L[1], b, 0.45) + 8 * k); g.lineTo(a, L[1] - 2 * k); g.lineTo(lerp(R[0], a, 0.45), lerp(R[1], b, 0.45) + 8 * k); g.lineTo(R[0], R[1]); g.closePath(); g.fill();
    });
    g.restore();
    // the mountain: a lit left face, a shaded right face, a flat top
    const L0 = [cx - 150 * k, py], R0 = [cx + 150 * k, py];
    const body = [[x - 20, y + h], P(0.04, 190), P(0.14, 70), L0, R0, P(0.86, 60), P(0.97, 200), [x + w + 20, y + h]];
    g.save(); g.fillStyle = C.lit; g.beginPath(); body.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill();
    g.fillStyle = C.shade; g.beginPath(); g.moveTo(R0[0], R0[1]); [P(0.86, 60), P(0.97, 200), [x + w + 20, y + h], [cx + 70 * k, y + h], [cx + 110 * k, py + 170 * k], [cx + 95 * k, py + 70 * k]].forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); g.fill();
    // rock lines down the faces
    g.strokeStyle = D ? 'rgba(0,0,0,0.25)' : 'rgba(29,36,51,0.12)'; g.lineWidth = 1.4 * k; g.lineCap = 'round';
    [[-120, 30, -160, 150], [-70, 60, -105, 210], [40, 40, 25, 140], [150, 60, 190, 190]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(cx + a * k, py + b * k); g.lineTo(cx + c * k, py + d * k); g.stroke(); });
    // the flat top, seen from a little above
    g.fillStyle = C.flat; g.beginPath(); g.ellipse(cx, py, 150 * k, 30 * k, 0, 0, Math.PI * 2); g.fill();
    g.restore();
    stroke(g, p, 1.6, () => { body.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); });
    stroke(g, p, 1.4, () => g.ellipse(cx, py, 150 * k, 30 * k, 0, 0, Math.PI));
    // the road: switchbacks up the front face to the top
    const road = [[cx - 30 * k, y + h + 4], [cx + 80 * k, py + 230 * k], [cx - 70 * k, py + 160 * k], [cx + 60 * k, py + 95 * k], [cx - 20 * k, py + 44 * k], [cx + 10 * k, py + 24 * k]];
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = D ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.25)'; g.lineWidth = 8 * k; g.beginPath(); road.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke();
    g.strokeStyle = C.road; g.lineWidth = 5.5 * k; g.stroke();
    g.restore();
    // trees on the lower slopes, farthest first
    const trees = [];
    for (let i = 0; i < 26; i++) { const u = rnd(i, 501), v = rnd(i, 503); const ty = py + (150 + v * 280) * k; if (ty < y + h - 8) trees.push([x + 0.03 * w + u * 0.94 * w, ty, 0.75 + rnd(i, 505) * 0.5]); }
    trees.sort((a, b2) => a[1] - b2[1]).forEach(([tx, ty, sc]) => {
      const s2 = sc * k * (0.7 + 0.5 * (ty - py) / (h - (py - y)));
      g.save(); g.fillStyle = C.trunk; g.fillRect(tx - 1.2 * s2, ty - 2 * s2, 2.4 * s2, 5 * s2);
      g.fillStyle = C.tree; g.beginPath(); g.moveTo(tx, ty - 20 * s2); g.lineTo(tx + 7 * s2, ty - 1 * s2); g.lineTo(tx - 7 * s2, ty - 1 * s2); g.closePath(); g.fill();
      g.fillStyle = D ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.12)'; g.beginPath(); g.moveTo(tx, ty - 20 * s2); g.lineTo(tx + 7 * s2, ty - 1 * s2); g.lineTo(tx, ty - 1 * s2); g.closePath(); g.fill(); g.restore();
    });
    // the stadium on the flat top
    stadium(g, p, cx, py - 6 * k, 1.12 * k);
  }
  // Part 1's first conversion (teacher, 2026-12-07): sea level beside Mile High Stadium on top of a mountain, the same
  // space of air above each. Fewer air particles up the mountain (40 to 28; the true ratio, 0.82, would barely show).
  // Drawn tall (760 × 700): it fills half the stage beside the working.
  function mileHighScene(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    [['Sea level', '101.3 kPa', 40], ['Mile High Stadium', '83.1 kPa', 28]].forEach(([name, kPa, n], k) => {
      const x = k ? W / 2 + 10 : 20, w = W / 2 - 30, y = 16, h = H - 32, cx = x + w / 2;
      g.save(); rrect(g, x, y, w, h, 12); g.fillStyle = p.air; g.fill(); g.clip();
      if (k === 0) { // the sea: layers of waves, darker toward us
        [[0, '#cfe6f7', '#16325a'], [36, '#b3d6f0', '#1a3c6a'], [72, '#9cc7e6', '#1f467a']].forEach(([dy, lc, dc], i) => {
          g.fillStyle = p.dark ? dc : lc; g.beginPath(); g.moveTo(x, y + h);
          for (let xx = x; xx <= x + w; xx += 4) g.lineTo(xx, y + h - 130 + dy + Math.sin(xx / (20 - i * 3) + t * (1.2 + i * 0.4) + i * 2) * (4 + i));
          g.lineTo(x + w, y + h); g.closePath(); g.fill();
        });
      } else mountainStadium(g, p, x, y, w, h, 0.5);
      const box = { type: 'rect', x: x + 8, y: y + 8, w: w - 16, h: h - 90 };
      const G = group(st, 'air' + k, 'gas', n, box, 197 + k * 4, 11);
      move(st, G, box, dt, n, { T: 298, r: 11, base: 110 });
      drawParticles(g, p, G, n, { r: 11, room: false, shadows: false });
      g.restore();
      g.save(); rrect(g, x, y, w, h, 12); outline(g, p, 2); g.stroke(); g.restore();
      const lw = Math.max(measure(g, name, 24, 700), measure(g, kPa, 22, 700)) + 36;
      g.save(); rrect(g, cx - lw / 2, y + h - 82, lw, 74, 12); g.fillStyle = hexA(p.dark ? '#0b1020' : '#ffffff', 0.85); g.fill(); g.restore();
      text(g, name, cx, y + h - 52, p.ink, 24, 700); text(g, kPa, cx, y + h - 20, p.ink, 22, 700);
    });
  }
  // the pictures beside the stacked equations: k goes 0 (before) to 1 (after)
  const PICS = {
    bag(g, p, x, y, w, h, k, t, dt, st) { // a sealed bag of chips at sea level, then at Mile High Stadium (83.1 kPa): it puffs up.
      // The air around it thins out: fewer air particles up the mountain (24 to 17; the true ratio, 0.82, would barely show)
      const cx = x + w / 2;
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      withAlpha(g, 1 - k, () => { // the sea
        g.save(); g.fillStyle = p.dark ? '#16325a' : '#cfe6f7'; g.beginPath(); g.moveTo(x, y + h);
        for (let xx = x; xx <= x + w; xx += 4) g.lineTo(xx, y + h - 58 + Math.sin(xx / 14 + (t || 0) * 1.4) * 3);
        g.lineTo(x + w, y + h); g.closePath(); g.fill(); g.restore();
      });
      withAlpha(g, k, () => { // a mountain with the stadium on top
        mountainStadium(g, p, x, y, w, h, 0.3);
        text(g, 'Mile High Stadium', cx, y + 13, p.ink, 12, 700);
      });
      // the air: more particles at sea level than up the mountain
      if (st) {
        const box = { type: 'rect', x: x + 6, y: y + 24, w: w - 12, h: h - 66 }, nA = Math.round(lerp(24, 17, k));
        const G = group(st, 'air', 'gas', 24, box, 191, 7);
        move(st, G, box, dt || 0, nA, { T: 298, r: 7, base: 90 });
        drawParticles(g, p, G, nA, { r: 7, room: false, shadows: false });
      }
      g.restore();
      // the bag
      const cy = y + h - 96, bw = 64 * (1 + 0.14 * k), bh = 80 * (1 + 0.14 * k), bulge = 4 + 12 * k;
      g.save(); g.beginPath();
      g.moveTo(cx - bw / 2, cy - bh / 2); g.lineTo(cx + bw / 2, cy - bh / 2);
      g.quadraticCurveTo(cx + bw / 2 + bulge, cy, cx + bw / 2, cy + bh / 2); g.lineTo(cx - bw / 2, cy + bh / 2);
      g.quadraticCurveTo(cx - bw / 2 - bulge, cy, cx - bw / 2, cy - bh / 2); g.closePath();
      g.fillStyle = p.dark ? '#5b4a1f' : '#ffd88a'; g.fill(); outline(g, p, 2); g.stroke(); g.restore();
      g.save(); g.strokeStyle = p.dark ? '#cfd8f2' : '#1d2433'; g.lineWidth = 1.4;
      [cy - bh / 2, cy + bh / 2].forEach(yy => { g.beginPath(); for (let i = 0; i <= 10; i++) { const xx = cx - bw / 2 + i * bw / 10; g.lineTo(xx, yy + (i % 2 ? 4 : -4)); } g.stroke(); });
      g.restore();
      text(g, k < 0.5 ? '100.0 mL' : 'V₂ = ?', cx, cy + 5, p.ink, 13, 700);
      text(g, k < 0.5 ? 'sea level · 101.3 kPa' : 'Mile High · 83.1 kPa', cx, y + h - 14, p.ink, 13, 700);
    },
    diver(g, p, x, y, w, h, k) { // 2.50 L of air at 3.00 atm, 20 m down, rises to 1.00 atm at the surface
      g.save(); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, p.dark ? '#16325a' : '#cfe6f7'); gr.addColorStop(1, p.dark ? '#0a1730' : '#7fb0d6'); g.fillStyle = gr; g.fillRect(x, y + 30, w, h - 30); g.restore();
      const cy = lerp(y + h - 60, y + 70, k), r = 26 * Math.cbrt(lerp(1, 3, k));
      g.save(); g.fillStyle = hexA('#ffffff', 0.35); circ(g, x + w / 2, cy, r); g.restore();
      stroke(g, p, 2, () => g.arc(x + w / 2, cy, r, 0, Math.PI * 2));
      text(g, k < 0.5 ? '3.00 atm' : '1.00 atm', x + w / 2 + r + 8, cy + 4, p.ink, 13, 700, 'left');
      text(g, k < 0.5 ? '2.50 L' : '7.50 L', x + w / 2, cy + 5, p.ink, 13, 700);
    },
    freezer(g, p, x, y, w, h, k) { // a 2.00 L balloon at 22.0 °C goes into a freezer at −18.0 °C
      withAlpha(g, k, () => { g.save(); rrect(g, x + 10, y + 20, w - 20, h - 40, 10); g.fillStyle = p.dark ? '#14243f' : '#e6f2fb'; g.fill(); outline(g, p, 2); g.stroke(); g.restore(); text(g, 'freezer', x + w / 2, y + 44, p.dim, 13, 700); });
      const r = 66 * Math.sqrt(lerp(1, 255 / 295, k));
      balloon(g, p, x + w / 2, y + h / 2 - 10, r, { stringLen: 40 });
      text(g, k < 0.5 ? '22.0 °C · 2.00 L' : '−18.0 °C · 1.73 L', x + w / 2, y + h - 28, p.ink, 13, 700);
    },
    can(g, p, x, y, w, h, k) { // an aerosol can at 20.0 °C heats to 85.0 °C: the pressure climbs
      const cx = x + w / 2, top = y + 70, bot = y + h - 60;
      g.save(); rrect(g, cx - 40, top, 80, bot - top, 10); g.fillStyle = p.dark ? '#26324d' : '#e7ebf0'; g.fill(); outline(g, p, 2); g.stroke(); g.restore();
      g.save(); rrect(g, cx - 14, top - 22, 28, 22, 4); g.fillStyle = p.metal; g.fill(); outline(g, p, 1.6); g.stroke(); g.restore();
      hotplate(g, p, cx, bot + 1, 150, k);
      gauge(g, p, cx, top + 70, 26, lerp(152, 186, k), 250, 'kPa');
      text(g, k < 0.5 ? '20.0 °C' : '85.0 °C', cx, bot - 30, p.ink, 14, 700);
    },
    weather(g, p, x, y, w, h, k) { // a weather balloon rises: 101.3 kPa, 15.0 °C → 30.5 kPa, −40.0 °C
      g.save(); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, mix(p.dark ? '#0b1020' : '#cfe6f7', p.dark ? '#000000' : '#5b7fa6', k)); gr.addColorStop(1, p.dark ? '#16325a' : '#eaf4fc'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.restore();
      const r = 36 * Math.sqrt(lerp(1, 13.4 / 5, k)), cy = lerp(y + h - 90, y + 90, k);
      balloon(g, p, x + w / 2, cy, r, { stringLen: 30 });
      text(g, k < 0.5 ? '5.00 L' : '13.4 L', x + w / 2, cy + 5, p.ink, 14, 700);
      text(g, k < 0.5 ? '101.3 kPa · 15.0 °C' : '30.5 kPa · −40.0 °C', x + w / 2, y + h - 12, p.ink, 13, 700);
    }
  };
  // the given values for a PV = nRT problem, as tiles; the unknown fills in at state 1
  function givenScene(g, W, H, f, t, st, spec) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const b = { type: 'circle', cx: 210, cy: 190, R: 100 };
    const G = group(st, 'gv', spec.kind || 'gas', 10, b, 181, 8);
    flask(g, p, 210, 190, 100, { inner: () => { move(st, G, b, dt, 10, { T: spec.T || 298, r: 8 }); drawParticles(g, p, G, 10, { r: 8 }); } });
    tiles(g, p, 400, 40, 330, 270, spec.vars.map(v => ({ sym: v[0], val: f >= 0.98 && v[2] ? v[2] : v[1], st: f >= 0.98 && v[2] ? 'dep' : 'show', dir: 1, f: v[3] })), t, 'col');
  }

  // ---------- Part 6: partial pressures ----------
  // counts: { N2, O2, Ar } particles in the box (each particle = 0.05 mol here: 24.5 L at 298 K gives 0.05 atm each)
  function mixScene(g, W, H, f, t, st, counts, o) {
    o = o || {};
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const b = { type: 'rect', x: 40, y: 40, w: 340, h: 230 };
    g.save(); g.fillStyle = p.air; g.fillRect(b.x, b.y, b.w, b.h); g.restore();
    const sets = ['N2', 'O2', 'Ar'].map((kk, j) => {
      const G = group(st, kk, kk, 20, b, 191 + j * 7, 8), n = counts[kk] || 0;
      move(st, G, b, dt, n, { T: 298, r: 8, enter: { x: b.x + 14, y: b.y + 14, dx: 1, dy: 0.6 } });
      return [G, n];
    });
    drawSet(g, p, sets, { r: 8 });
    g.save(); outline(g, p, 2.4); g.strokeRect(b.x, b.y, b.w, b.h); g.restore();
    g.save(); g.fillStyle = p.metal; g.fillRect(b.x + 6, b.y - 18, 18, 18); outline(g, p, 1.6); g.strokeRect(b.x + 6, b.y - 18, 18, 18); g.restore();
    text(g, '24.5 L · 298 K', b.x + b.w, b.y - 8, p.dim, 12, 600, 'right');
    // stacked bar
    const bx = 470, bw = 70, y0 = 270, bh = 220, Pmax = 1.2, Y = v => y0 - v / Pmax * bh;
    g.save(); g.strokeStyle = p.ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(bx - 10, Y(Pmax)); g.lineTo(bx - 10, y0); g.lineTo(bx + bw + 10, y0); g.stroke(); g.restore();
    [0, 0.5, 1.0].forEach(v => text(g, v.toFixed(1), bx - 16, Y(v) + 4, p.dim, 11, 600, 'right'));
    text(g, 'atm', bx - 16, Y(Pmax) + 4, p.dim, 11, 600, 'right');
    let base = 0;
    ['N2', 'O2', 'Ar'].forEach(kk => {
      const n = counts[kk] || 0; if (!n) return;
      const h = n * 0.05 * R * 298 / 24.5, hi = o.hi === kk;   // each sphere stands for 0.0500 mol
      g.save(); g.fillStyle = hexA(GAS[kk].col, p.dark ? 0.75 : 0.85); g.fillRect(bx, Y(base + h), bw, Y(base) - Y(base + h));
      g.strokeStyle = hi ? p.accent : p.ink; g.lineWidth = hi ? 3 : 1.2; g.strokeRect(bx, Y(base + h), bw, Y(base) - Y(base + h)); g.restore();
      text(g, GAS[kk].f + '  ' + h.toFixed(2) + ' atm', bx + bw + 12, Y(base + h / 2) + 5, p.ink, 13, 700, 'left');
      base += h;
    });
    text(g, 'total ' + base.toFixed(2) + ' atm', bx + bw / 2, Y(Pmax) - 8, p.ink, 14, 700);
  }
  // real gases: the same particles with and without attractions. f: 0 ideal only, 1 the real gas beside it
  function realScene(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const boxes = [{ type: 'rect', x: 40, y: 50, w: 300, h: 200 }, { type: 'rect', x: 420, y: 50, w: 300, h: 200 }];
    boxes.forEach((b, j) => withAlpha(g, j ? seg(f, 0.1, 0.9) : 1, () => {
      g.save(); g.fillStyle = p.air; g.fillRect(b.x, b.y, b.w, b.h); g.restore();
      const G = group(st, 'r' + j, j ? 'NH3' : 'gas', 12, b, 201 + j * 9, 10);
      if (j) { // attractions: nearby molecules pull on each other (dashed), and those near a wall are pulled back from it
        room(g, p, b);
        G.forEach((q, i) => G.forEach((s, k) => { if (k > i && q.px != null && Math.hypot(q.x - s.x, q.y - s.y, (q.z - s.z) * 100) < 60) { g.save(); g.strokeStyle = hexA(p.accent, 0.45); g.setLineDash([3, 4]); g.lineWidth = 1.6; g.beginPath(); g.moveTo(q.px, q.py); g.lineTo(s.px, s.py); g.stroke(); g.restore(); } }));
      }
      const sub = { groups: st.groups, hits: st['h' + j] || (st['h' + j] = []), clock: st.clock };
      move(sub, G, b, dt, 12, { T: 298, r: 10, hits: true, scale: j ? 0.8 : 1 });
      st['h' + j] = sub.hits;
      drawParticles(g, p, G, 12, { r: 10, mols: !!j, room: !j }); drawHits(g, p, sub, { hard: !j });
      g.save(); outline(g, p, 2.4); g.strokeRect(b.x, b.y, b.w, b.h); g.restore();
      gauge(g, p, b.x + b.w / 2, b.y + b.h + 48, 26, j ? 0.93 : 1.0, 1.6, 'atm');
      text(g, j ? 'real gas (NH₃): below 1.00 atm' : 'ideal gas: 1.00 atm', b.x + b.w / 2, b.y - 14, p.ink, 14, 700);
    }));
  }

  // ---------- Part 7: collecting a gas over water ----------
  const VAP = { 15: 1.71, 16: 1.82, 17: 1.94, 18: 2.06, 19: 2.20, 20: 2.34, 21: 2.49, 22: 2.64, 23: 2.81, 24: 2.99, 25: 3.17, 26: 3.36, 27: 3.57, 28: 3.78, 29: 4.01, 30: 4.25 };
  // mode 'collect': f 0 start, 1 the tube fills, 2 the levels are matched, 3 the zoom. mode 'temp': o.T sets the water temperature
  function waterScene(g, W, H, f, t, st, mode, o) {
    o = o || {};
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const collect = mode !== 'temp', fill = collect ? ease(seg(f, 0.1, 1)) : 1, match = collect ? ease(seg(f, 1.1, 2)) : 1, zoom = collect ? seg(f, 2.1, 2.9) : 1;
    const Tc = collect ? 22 : o.T, pv = VAP[Math.round(Tc)], Proom = 100.5;
    // flask of H₂O₂ with black MnO₂
    const fx = 110, fb = 300;
    g.save(); g.beginPath(); g.moveTo(fx - 13, fb - 130); g.lineTo(fx - 13, fb - 92); g.lineTo(fx - 56, fb - 6); g.quadraticCurveTo(fx - 58, fb, fx - 50, fb); g.lineTo(fx + 50, fb); g.quadraticCurveTo(fx + 58, fb, fx + 56, fb - 6); g.lineTo(fx + 13, fb - 92); g.lineTo(fx + 13, fb - 130);
    g.save(); g.clip(); g.fillStyle = p.waterFill; g.fillRect(fx - 70, fb - 52, 140, 52); g.restore(); outline(g, p, 2.2); g.stroke(); g.restore();
    for (let i = 0; i < 30; i++) { g.save(); g.fillStyle = p.dark ? '#5a5a66' : '#2b2b2b'; circ(g, fx - 40 + rnd(i, 3) * 80, fb - 3 - rnd(i, 4) * 4, 1.7); g.restore(); }
    const bubbling = collect ? (f > 0.05 && f < 1.05) : false;
    if (bubbling || !collect) for (let i = 0; i < 10; i++) { const ph = (t * 0.6 + rnd(i, 7)) % 1; g.save(); g.strokeStyle = hexA(p.dark ? '#cfe3ff' : '#3a6aa8', 0.8); g.lineWidth = 1; g.beginPath(); g.arc(fx - 34 + rnd(i, 8) * 68, fb - 6 - ph * 42, 2 + rnd(i, 9) * 1.5, 0, Math.PI * 2); g.stroke(); g.restore(); }
    g.save(); g.fillStyle = p.dark ? '#3a3a46' : '#6b5b4b'; rrect(g, fx - 15, fb - 142, 30, 14, 3); g.fill(); g.restore();
    // trough, delivery tube, upturned gas tube
    const tw0 = 230, tw1 = 520, ty0 = 230, ty1 = 320, tx = 370, gw = 44;
    const tubeLift = lerp(0, 36, match);   // matching the levels: the tube is lowered until the water inside and out are level
    const gTop = 40 + tubeLift, gBot = 300, wl = lerp(gTop + 4, lerp(ty0 - 36, ty0, match), fill);
    stroke(g, p, 2, () => { g.moveTo(fx, fb - 142); g.lineTo(fx, fb - 170); g.lineTo(210, fb - 170); g.lineTo(210, 308); g.lineTo(tx - 6, 308); g.lineTo(tx - 6, 292); });
    g.save(); g.fillStyle = p.waterFill; g.fillRect(tw0, ty0, tw1 - tw0, ty1 - ty0); g.restore();
    stroke(g, p, 2.2, () => { g.moveTo(tw0, ty0 - 18); g.lineTo(tw0, ty1); g.lineTo(tw1, ty1); g.lineTo(tw1, ty0 - 18); });
    const gx = tx - gw / 2;
    g.save(); g.fillStyle = p.waterFill; g.fillRect(gx, wl, gw, gBot - wl); g.fillStyle = p.air; g.fillRect(gx, gTop, gw, wl - gTop); g.restore();
    // the gas in the tube: O₂ and a little water vapour (molecules: this gas is not treated as ideal)
    const tb = { type: 'rect', x: gx + 2, y: gTop + 2, w: gw - 4, h: Math.max(4, wl - gTop - 4) };
    const GO = group(st, 'o2', 'O2', 6, { type: 'rect', x: gx + 2, y: gTop + 2, w: gw - 4, h: 120 }, 211, 5);
    const nO = Math.round(6 * fill);
    move(st, GO, tb, dt, nO, { T: 295, r: 5, base: 50, enter: { x: tx, y: wl - 6, dx: 0, dy: -1 } });
    drawParticles(g, p, GO, nO, { r: 5, mols: true });
    stroke(g, p, 2.2, () => { g.moveTo(gx, gBot); g.lineTo(gx, gTop + 8); g.quadraticCurveTo(gx, gTop, gx + 8, gTop); g.lineTo(gx + gw - 8, gTop); g.quadraticCurveTo(gx + gw, gTop, gx + gw, gTop + 8); g.lineTo(gx + gw, gBot); });
    g.save(); g.strokeStyle = p.dim; g.lineWidth = 1; for (let k = 0; k < 18; k++) { const y = gTop + 12 + k * 13; if (y > gBot - 4) break; g.beginPath(); g.moveTo(gx + gw, y); g.lineTo(gx + gw - (k % 5 ? 6 : 12), y); g.stroke(); } g.restore();
    if (collect && f > 0.05 && f < 1.05) for (let i = 0; i < 4; i++) { const ph = (t * 0.9 + i / 4) % 1; g.save(); g.strokeStyle = hexA(p.dark ? '#cfe3ff' : '#3a6aa8', 0.8); g.lineWidth = 1; g.beginPath(); g.arc(tx + Math.sin(i * 3 + t) * 4, lerp(gBot - 4, wl + 3, ph), 2.6, 0, Math.PI * 2); g.stroke(); g.restore(); }
    // levels: a dashed line across shows inside and outside water at the same height once matched
    withAlpha(g, collect ? seg(f, 1.6, 2) : 1, () => { g.save(); g.strokeStyle = p.accent; g.lineWidth = 1.6; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(tw0 - 10, ty0); g.lineTo(tw1 + 10, ty0); g.stroke(); g.restore(); text(g, 'levels matched', tw1 + 14, ty0 + 4, p.accent, 12, 700, 'left'); });
    thermometer(g, p, 490, ty0 - 80, 90, (Tc - 10) / 25);
    text(g, Tc + ' °C', 503, ty0 - 58, p.ink, 13, 700, 'left');
    // the zoom: O₂ molecules and water molecules; more water vapour when the water is warmer
    withAlpha(g, zoom, () => {
      const zx = 640, zy = 110, zr = 70;
      g.save(); g.strokeStyle = hexA(p.dark ? '#7fb4ff' : '#1d2433', 0.3); g.lineWidth = 1.2; g.beginPath(); g.moveTo(gx + gw, (gTop + wl) / 2); g.lineTo(zx - zr, zy); g.stroke(); g.restore();
      g.save(); g.beginPath(); g.arc(zx, zy, zr, 0, Math.PI * 2); g.fillStyle = p.air; g.fill(); g.clip();
      const zb = { type: 'circle', cx: zx, cy: zy, R: zr };
      const ZO = group(st, 'zo', 'O2', 10, zb, 221, 9), ZW = group(st, 'zw', 'H2O', 4, zb, 223, 9);
      const nW = pv < 2.0 ? 1 : pv < 2.8 ? 2 : pv < 3.6 ? 3 : 4;
      move(st, ZO, zb, dt, 10, { T: Tc + 273, r: 9, base: 60 }); move(st, ZW, zb, dt, nW, { T: Tc + 273, r: 9, base: 60 });
      drawSet(g, p, [[ZO, 10], [ZW, nW]], { r: 9, mols: true });
      g.restore();
      stroke(g, p, 2, () => g.arc(zx, zy, zr, 0, Math.PI * 2));
      text(g, 'O₂ and H₂O', zx, zy + zr + 20, p.dim, 12, 700);
    });
    // the partial pressures as a bar
    withAlpha(g, collect ? seg(f, 2.3, 3) : 1, () => {
      const bx = 590, by = 330, bw = 150, h = 14;
      const wO = bw * (Proom - pv) / Proom, wW = bw - wO;
      g.save(); g.fillStyle = hexA(GAS.O2.col, 0.85); g.fillRect(bx, by - h, wO, h); g.fillStyle = p.dark ? '#9fc0ff' : '#7fb3d9'; g.fillRect(bx + wO, by - h, wW, h); g.strokeStyle = p.ink; g.lineWidth = 1.2; g.strokeRect(bx, by - h, bw, h); g.restore();
      text(g, 'P(H₂O) = ' + pv.toFixed(2) + ' kPa', bx + bw, by - h - 30, p.ink, 12, 700, 'right');
      text(g, 'P(O₂) = ' + (Proom - pv).toFixed(2) + ' kPa', bx, by - h - 12, p.ink, 12, 700, 'left');
    });
    text(g, '2 H₂O₂ → 2 H₂O + O₂', fx, fb + 32, p.ink, 13, 700);
  }
  // levels not matched: water inside the tube higher than outside, so the gas is below room pressure. f: 0 not matched, 1 matched
  function levelsScene(g, W, H, f) {
    const p = pal(); bg(g, W, H, p);
    const k = ease(clamp(f, 0, 1));
    [[190, 0], [570, 1]].forEach(([cx, j]) => withAlpha(g, j ? seg(f, 0.1, 0.9) : 1, () => {
      const ty0 = 220, inside = j ? ty0 : ty0 - 60;
      g.save(); g.fillStyle = p.waterFill; g.fillRect(cx - 130, ty0, 260, 90); g.restore();
      stroke(g, p, 2.2, () => { g.moveTo(cx - 130, ty0 - 16); g.lineTo(cx - 130, 310); g.lineTo(cx + 130, 310); g.lineTo(cx + 130, ty0 - 16); });
      g.save(); g.fillStyle = p.waterFill; g.fillRect(cx - 22, inside, 44, 290 - inside); g.fillStyle = p.air; g.fillRect(cx - 22, 40, 44, inside - 40); g.restore();
      stroke(g, p, 2.2, () => { g.moveTo(cx - 22, 290); g.lineTo(cx - 22, 48); g.quadraticCurveTo(cx - 22, 40, cx - 14, 40); g.lineTo(cx + 14, 40); g.quadraticCurveTo(cx + 22, 40, cx + 22, 48); g.lineTo(cx + 22, 290); });
      g.save(); g.strokeStyle = j ? p.dep : p.strike; g.lineWidth = 1.6; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(cx - 150, inside); g.lineTo(cx + 150, inside); g.moveTo(cx - 150, ty0); g.lineTo(cx + 150, ty0); g.stroke(); g.restore();
      text(g, j ? 'matched: gas pressure = room pressure' : 'water inside is higher: gas pressure is below room pressure', cx, 345, j ? p.dep : p.strike, 13, 700);
    }));
    void k;
  }

  // ---------- Part 8: KMT ----------
  // the four ideas, each in its own panel. f: 1 to 4 lights each in turn
  function kmtScene(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const PW = 340, PH = 150, pos = [[30, 20], [390, 20], [30, 200], [390, 200]];
    const titles = ['tiny, far apart', 'always moving, elastic collisions', 'no attractions or repulsions', 'average KE ∝ kelvin temperature'];
    pos.forEach(([x, y], k) => {
      const on = Math.round(f) === k + 1 || f >= 4.5, a = f < 0.5 ? 1 : on ? 1 : 0.35;
      withAlpha(g, a, () => {
        const b = { type: 'rect', x, y: y + 24, w: PW, h: PH - 24 };
        g.save(); g.fillStyle = p.air; g.fillRect(b.x, b.y, b.w, b.h); g.restore();
        if (k !== 0) room(g, p, b);
        if (k === 0) { const G = group(st, 'k0', 'gas', 10, b, 231, 4); move(st, G, b, dt, 10, { T: 298, r: 4 }); drawParticles(g, p, G, 10, { r: 4 }); }
        if (k === 1) { // two particles meet head-on and bounce apart at the same speed
          const u = (t * 0.5) % 1, d = Math.abs(u - 0.5) * 2, cx = x + PW / 2, cy = y + 24 + (PH - 24) / 2;
          sphere(g, p, cx - 10 - d * 130, cy, 12 * SZ, GAS.gas.col, ''); sphere(g, p, cx + 10 + d * 130, cy, 12 * SZ, GAS.gas.col, '');
          if (d < 0.06) { g.save(); g.strokeStyle = p.hit; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2); g.stroke(); g.restore(); }
        }
        if (k === 2) { // they pass close by without pulling on each other: straight paths
          const u = (t * 0.35) % 1, cy = y + 24 + (PH - 24) / 2;
          sphere(g, p, x + 20 + u * (PW - 40), cy - 14, 12 * SZ, GAS.gas.col, ''); sphere(g, p, x + PW - 20 - u * (PW - 40), cy + 14, 12 * SZ, GAS.gas.col, '');
          g.save(); g.strokeStyle = p.dim; g.setLineDash([4, 5]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 10, cy - 14); g.lineTo(x + PW - 10, cy - 14); g.moveTo(x + 10, cy + 14); g.lineTo(x + PW - 10, cy + 14); g.stroke(); g.restore();
        }
        if (k === 3) { // cold and hot side by side
          [0, 1].forEach(j => {
            const bb = { type: 'rect', x: x + 6 + j * (PW / 2), y: y + 30, w: PW / 2 - 12, h: PH - 36 };
            const G = group(st, 'k3' + j, 'gas', 6, bb, 241 + j, 7);
            move(st, G, bb, dt, 6, { T: j ? 700 : 150, r: 7, base: 100 }); drawParticles(g, p, G, 6, { r: 7 });
            g.save(); g.strokeStyle = p.dim; g.lineWidth = 1; g.strokeRect(bb.x, bb.y, bb.w, bb.h); g.restore();
            text(g, j ? 'hot' : 'cold', bb.x + bb.w / 2, bb.y + bb.h - 6, j ? p.hot : p.accent, 12, 700);
          });
        }
        g.save(); outline(g, p, 2); g.strokeRect(b.x, b.y, b.w, b.h); g.restore();
        text(g, (k + 1) + '. ' + titles[k], x + 4, y + 14, p.ink, 14, 700, 'left');
      });
    });
  }
  // number of molecules against speed. sets: [{ g: gas key, T }]; f eases each curve in. Maxwell's speed distribution.
  function fv(v, T, M) { const m = M / 1000, a = m / (2 * RJ * T); return 4 * Math.PI * Math.pow(a / Math.PI, 1.5) * v * v * Math.exp(-a * v * v); }
  const urms = (T, M) => Math.sqrt(3 * RJ * T / (M / 1000));
  const CURVE_COL = { N2_1200: '#d9480f' };
  function speedScene(g, W, H, f, t, st, sets, o) {
    o = o || {};
    const p = pal(); bg(g, W, H, p);
    const x0 = 80, y0 = H - 56, gw = W - 130, gh = H - 120, Vmax = o.vmax || 2500;
    const X = s => x0 + s / Vmax * gw;
    const peakOf = s => fv(Math.sqrt(2 * RJ * s.T / (GAS[s.g].M / 1000)), s.T, GAS[s.g].M);
    const peak = Math.max.apply(null, (o.scaleSets || sets).map(peakOf));
    const Y = v => y0 - v / peak * gh * 0.9;
    g.save(); g.strokeStyle = p.ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y0 - gh - 6); g.lineTo(x0, y0); g.lineTo(x0 + gw + 6, y0); g.stroke(); g.restore();
    for (let s = 0; s <= Vmax; s += 500) text(g, String(s), X(s), y0 + 16, p.dim, 11, 600);
    text(g, 'Molecule speed (m/s)', x0 + gw / 2, y0 + 38, p.dim, 13, 700);
    g.save(); g.translate(x0 - 22, y0 - gh / 2); g.rotate(-Math.PI / 2); text(g, 'Number of molecules', 0, 0, p.dim, 13, 700); g.restore();
    sets.forEach((s, i) => {
      const fr0 = o.from || 0, e = o.instant ? 1 : ease(seg(f, i + 0.05 + fr0, i + 0.8 + fr0)); if (e <= 0) return;
      const M = GAS[s.g].M, col = p.dark && s.g === 'CO2' && !s.col ? '#a3acba' : s.col ? (p.dark ? shade(s.col, 0.25) : s.col) : (s.g === 'N2' && s.T > 600 ? (p.dark ? '#ff8a6a' : '#d9480f') : GAS[s.g].col), vEnd = Vmax * e;
      g.save(); g.beginPath(); g.moveTo(X(0), y0);
      for (let sp = 0; sp <= vEnd; sp += 10) g.lineTo(X(sp), Y(fv(sp, s.T, M)));
      g.lineTo(X(vEnd), y0); g.closePath(); g.fillStyle = hexA(col, p.dark ? 0.16 : 0.12); g.fill();
      g.beginPath(); for (let sp = 0; sp <= vEnd; sp += 10) { const yy = Y(fv(sp, s.T, M)); sp ? g.lineTo(X(sp), yy) : g.moveTo(X(sp), yy); }
      g.strokeStyle = col; g.lineWidth = 2.8; g.stroke(); g.restore();
      const ur = urms(s.T, M), la = o.instant ? 1 : seg(f, i + 0.7 + fr0, i + 1 + fr0);
      if (la > 0 && ur < Vmax) withAlpha(g, la, () => {
        g.save(); g.setLineDash([4, 4]); g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(ur), y0); g.lineTo(X(ur), Y(fv(ur, s.T, M)) - 8); g.stroke(); g.restore();
        text(g, (s.lab || GAS[s.g].f) + ': ' + Math.round(ur) + ' m/s', X(ur) + 6, Y(fv(ur, s.T, M)) - 12, p.dark ? shade(col, 0.2) : shade(col, -0.25), 13, 700, 'left');
      });
    });
    void CURVE_COL; void t; void st;
  }
  // KMT explains the laws: four small experiments. f: 1 to 4 lights each
  function kmtLawsScene(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    const cells = [[30, 30, 'Boyle: less room, more hits'], [400, 30, 'Charles: faster, pushes the piston up'], [30, 200, 'Gay-Lussac: faster, harder hits'], [400, 200, 'Avogadro: more particles, more room']];
    const u = (t * 0.25) % 2, k = u < 1 ? ease(u) : ease(2 - u);
    cells.forEach(([x, y, lab], j) => {
      const on = Math.round(f) === j + 1 || f >= 4.5, a = f < 0.5 ? 1 : on ? 1 : 0.3;
      withAlpha(g, a, () => {
        const full = { type: 'rect', x: x + 40, y: y + 30, w: 250, h: 120 };
        let b = full, T = 298, n = 6;
        if (j === 0) b = { type: 'rect', x: x + 40, y: y + 30, w: 250 - 120 * k, h: 120 };
        if (j === 1) { T = 298 + 300 * k; b = { type: 'rect', x: x + 40, y: y + 30 + 50 * (1 - k), w: 250, h: 70 + 50 * k }; }
        if (j === 2) T = 298 + 400 * k;
        if (j === 3) { n = Math.round(4 + 6 * k); b = { type: 'rect', x: x + 40, y: y + 30 + 50 * (1 - k), w: 250, h: 70 + 50 * k }; }
        g.save(); g.fillStyle = p.air; g.fillRect(b.x, b.y, b.w, b.h); g.restore();
        const sub = { groups: st.groups, hits: st['kh' + j] || (st['kh' + j] = []), clock: st.clock };
        const G = group(st, 'kl' + j, 'gas', 10, full, 251 + j * 3, 6);
        move(sub, G, b, dt, n, { T, r: 6, hits: true, base: 90 }); st['kh' + j] = sub.hits;
        drawParticles(g, p, G, n, { r: 6 }); drawHits(g, p, sub);
        g.save(); outline(g, p, 2); g.strokeRect(b.x, b.y, b.w, b.h); g.restore();
        text(g, lab, x + 40, y + 18, p.ink, 13, 700, 'left');
      });
    });
  }
  // deviations: high pressure (the molecules' own volume) and low temperature (attractions). f: 1 high P, 2 low T
  function deviationScene(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p); const dt = tick(st, t);
    // high pressure: crowded, the molecules take up a real share of the space
    withAlpha(g, f < 0.5 ? 1 : f < 1.5 ? 1 : 0.35, () => {
      const b = { type: 'rect', x: 50, y: 60, w: 280, h: 200 };
      g.save(); g.fillStyle = p.air; g.fillRect(b.x, b.y, b.w, b.h); g.restore();
      const G = group(st, 'hp', 'N2', 40, b, 261, 13);
      move(st, G, b, dt, 40, { T: 298, r: 13, base: 40 }); drawParticles(g, p, G, 40, { r: 13, mols: true });
      g.save(); outline(g, p, 2.4); g.strokeRect(b.x, b.y, b.w, b.h); g.restore();
      text(g, 'high pressure', b.x + b.w / 2, 40, p.ink, 16, 700);
      text(g, 'the molecules take up space', b.x + b.w / 2, 292, p.dim, 13, 700);
    });
    // low temperature: slow molecules that pull on each other clump together
    withAlpha(g, f < 0.5 ? 1 : f >= 1.5 ? 1 : 0.35, () => {
      const b = { type: 'rect', x: 430, y: 60, w: 280, h: 200 };
      g.save(); g.fillStyle = p.air; g.fillRect(b.x, b.y, b.w, b.h); g.restore();
      const G = group(st, 'lt', 'H2O', 12, b, 271, 11), cx = b.x + b.w / 2, cy = b.y + b.h - 50;
      move(st, G, b, dt, 12, { T: 60, r: 11, base: 105 });
      const pull = 0.5 + 0.5 * Math.sin(t * 0.6);
      G.forEach((q, i) => { const tx = cx + (i % 4 - 1.5) * 22, ty = cy + Math.floor(i / 4) * 20 - 20; q.x = lerp(q.x, tx, 0.03 * pull); q.y = lerp(q.y, ty, 0.03 * pull); q.z = lerp(q.z, (i % 3 - 1) * 0.25, 0.03 * pull); const pr = proj(b, q.x, q.y, q.z); q.px = pr.x; q.py = pr.y; q.ps = pr.s; });
      room(g, p, b);
      G.forEach((q, i) => G.forEach((s, k) => { if (k > i && Math.hypot(q.x - s.x, q.y - s.y, (q.z - s.z) * 100) < 40) { g.save(); g.strokeStyle = hexA(p.accent, 0.5); g.setLineDash([3, 4]); g.lineWidth = 1.6; g.beginPath(); g.moveTo(q.px, q.py); g.lineTo(s.px, s.py); g.stroke(); g.restore(); } }));
      drawParticles(g, p, G, 12, { r: 11, mols: true, room: false });
      g.save(); outline(g, p, 2.4); g.strokeRect(b.x, b.y, b.w, b.h); g.restore();
      text(g, 'low temperature', b.x + b.w / 2, 40, p.ink, 16, 700);
      text(g, 'the molecules attract each other', b.x + b.w / 2, 292, p.dim, 13, 700);
    });
  }

  global.GasDraw = {
    pal, text, measure, sphere, state, tick, group, move, drawParticles, drawSet, room, proj, SZ, drawHits, hitRate, tiles, gauge, thermometer, hotplate,
    axes, dot, flask, balloon, pistonCyl, rigidCyl, syringe, GAS, VAP, urms, fv, R, LAWS,
    states, measureScene, pressureScene, mileHighScene, kelvinScene, flaskScene, balloonScene, whyScene, hitsScene, fiveScene, limitsScene,
    lawScene, stpScene, stackScene, givenScene, mixScene, realScene, waterScene, levelsScene, kmtScene, speedScene,
    kmtLawsScene, deviationScene
  };
})(window);
