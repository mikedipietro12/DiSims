/* StDraw6: canvas scenes for Guide 6, Redox (redox.html, Chemistry 11H Unit 4, Part 2.3). Same look as the rest of the
   unit (StDraw / AbDraw: ink outlines and flat fills in light mode, the night lab in dark mode). Every scene is drawn from
   a state f (0, 1, 2, …) that the stage eases toward the step the teacher is on, so Back and Next step both work and a
   tap settles the picture; t (seconds) keeps things moving.
   - znBeaker: a zinc strip lowered into blue copper(II) sulphate. A dark reddish-brown coat of copper grows on it; later
     the blue has faded and copper has fallen to the bottom.
   - znTank: the same reaction as particles, after Guide 2's Mg + HCl picture. A Cu²⁺ that reaches a Zn atom on the
     surface of the strip gets two electrons from it: the Cu²⁺ becomes a Cu atom and takes that place in the metal, and
     the Zn atom, now Zn²⁺, moves off into the water. SO₄²⁻ is not changed. The water's blue fades as the Cu²⁺ is used up.
   - compare: precipitation (ions pair up), acid-base (a proton moves), redox (electrons move), side by side.
   - halves: the two half-reactions as particles (Zn and Cu²⁺; Cu and two Ag⁺, where the electrons have to be doubled).
   - silverTree: a copper wire coil in silver nitrate. Silver crystals grow on it and the solution turns blue.
   - rankLab / plate: the metals and solutions for the spot plate lab, then the plate (metals in rows, ions in columns).
   - rust, boat, mine: redox in real life (a nail rusting, zinc protecting a steel hull, Britannia Mine on Howe Sound).
   Electrons are small lemon-yellow spheres with a dark minus sign (smaller and brighter than the anion yellow). Metal atoms are drawn in the
   metal's own colour; ions follow AGENTS.md (cations rose, anions yellow). Particles never want or take anything. */
(function (global) {
  'use strict';
  const A = global.AbDraw, D = global.StDraw, D4 = global.StDraw4;
  const { text, rrect, hexA, shade, mix, ease, clamp, rnd, circ, tri, C } = A;
  const FONT = A.FONT;
  const { bg, outline, seg, lerp, pal, beaker } = D;

  // the ions this Guide adds (Cu²⁺, Ag⁺, Mg²⁺, Pb²⁺ come from StDraw4)
  const ADD = {
    Zn: { label: 'Zn²⁺', role: 'cation', charge: '2+', heavy: 'Mg', hs: [] },
    Cu: { label: 'Cu²⁺', role: 'cation', charge: '2+', heavy: 'Mg', hs: [] },
    Ag: { label: 'Ag⁺', role: 'cation', charge: '+', heavy: 'K', hs: [] },
    Fe: { label: 'Fe²⁺', role: 'cation', charge: '2+', heavy: 'Mg', hs: [] }
  };
  Object.keys(ADD).forEach(k => { if (!A.SPECIES[k]) A.SPECIES[k] = ADD[k]; });

  const CUSO4 = '#2f7fd8';
  const WATER = p => p.dark ? '#3a6aa8' : '#9cc6ea';
  const ECOL = p => p.dark ? '#ffe94a' : '#ffe14d';            // an electron: lemon yellow, brighter and smaller than an anion (#ffd257)
  const ELINE = p => p.dark ? '#ffe94a' : '#b88a00';           // its arrows and labels: a darker gold on a light stage (matches --st-e in st.css)
  const OXC = p => p.dark ? '#fb923c' : '#c2410c', REDC = p => p.dark ? '#22d3ee' : '#0e7490';   // oxidized, reduced (--st-ox, --st-red)
  const RUST = ['#9a4416', '#b8571f', '#cf7236', '#7c3510'];

  // ---------- metal atoms, ions, electrons ----------
  // a metal atom: a sphere in the metal's own colour (light, mid, shade, edge), its symbol on it
  const METAL = {
    Zn: { lit: ['#ffffff', '#d3dbe6', '#92a0b5', '#66728a'], dark: ['#f2f6fc', '#c3cddd', '#8593ab', '#5b6780'] },
    Cu: { lit: ['#ffe8d4', '#eaa476', '#bf6d3d', '#7e4221'], dark: ['#ffe8d4', '#f0ab7c', '#c87a4b', '#8d4c28'] },
    Ag: { lit: ['#ffffff', '#eef0f4', '#bcc3cd', '#8b94a1'], dark: ['#ffffff', '#dfe4ec', '#a9b2c0', '#77808f'] },
    Mg: { lit: ['#ffffff', '#dde2ea', '#a3acba', '#7b8495'], dark: ['#f4f7fc', '#c3ccda', '#8592a8', '#5c677b'] },
    Pb: { lit: ['#e3e6ec', '#a7adb8', '#767c88', '#51565f'], dark: ['#d8dce4', '#9aa1ad', '#6c7380', '#4a4f59'] },
    Fe: { lit: ['#f1f2f4', '#b8bcc3', '#80868f', '#585d66'], dark: ['#e6e8ec', '#a9aeb7', '#757b85', '#545962'] }
  };
  function metalAtom(g, p, el, x, y, r, alpha, labA) {
    if (alpha <= 0.01 || r < 0.5) return;
    const c = (METAL[el] || METAL.Zn)[p.dark ? 'dark' : 'lit'];
    g.save(); g.globalAlpha *= alpha;
    if (p.dark) { g.shadowColor = el === 'Cu' ? '#e39a63' : '#9fb2d4'; g.shadowBlur = 6; }
    const gr = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x, y, r);
    gr.addColorStop(0, c[0]); gr.addColorStop(0.3, c[1]); gr.addColorStop(0.82, c[2]); gr.addColorStop(1, c[3]);
    g.fillStyle = gr; circ(g, x, y, r); g.shadowBlur = 0;
    if (!p.dark) { g.strokeStyle = p.ink; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
    g.globalAlpha *= labA == null ? 1 : clamp(labA, 0, 1);
    text(g, el, x, y + 0.5, C.ink, Math.round(r * 0.72), 700, 'center', 'middle');
    g.restore();
  }
  // an ion in the water (AbDraw's particle: rose cation, yellow anion, its symbol and charge)
  const ion = (g, p, k, x, y, s, alpha) => { if (alpha > 0.01) A.particle(g, k, x, y, s, 0, alpha, A.pal()); };
  const ionR = s => s * 1.05;   // a 2+ ion drawn by particle() (heavy Mg)
  // an electron: a small yellow sphere with a minus sign
  function electron(g, p, x, y, alpha, r) {
    if (alpha <= 0.01) return;
    r = r || 5.4;
    g.save(); g.globalAlpha *= alpha;
    if (p.dark) { g.shadowColor = ECOL(p); g.shadowBlur = 12; }
    g.fillStyle = ECOL(p); circ(g, x, y, r); g.shadowBlur = 0;
    if (!p.dark) { g.strokeStyle = p.ink; g.lineWidth = 1.1; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
    g.strokeStyle = '#1d2433'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - r * 0.45, y); g.lineTo(x + r * 0.45, y); g.stroke();
    g.restore();
  }
  // a point along an arc from (x1, y1) to (x2, y2) that bows out by h (to the left of the direction of travel: up, going right)
  function arcPt(x1, y1, x2, y2, h, u) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, cx = (x1 + x2) / 2 + dy / L * h, cy = (y1 + y2) / 2 - dx / L * h, v = 1 - u;
    return [v * v * x1 + 2 * v * u * cx + u * u * x2, v * v * y1 + 2 * v * u * cy + u * u * y2];
  }
  // an electron on its way, with a fading trail behind it
  function eFly(g, p, x1, y1, x2, y2, h, u, alpha) {
    if (u <= 0 || u >= 1) return;
    for (let k = 3; k >= 1; k--) { const q = arcPt(x1, y1, x2, y2, h, Math.max(0, u - k * 0.05)); g.save(); g.globalAlpha *= 0.18 * (4 - k) / 3 * (alpha == null ? 1 : alpha); g.fillStyle = ECOL(p); circ(g, q[0], q[1], 3.4); g.restore(); }
    const q = arcPt(x1, y1, x2, y2, h, u);
    electron(g, p, q[0], q[1], alpha == null ? 1 : alpha);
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
  // a small clock: its hands go round while time passes (k 0 … 1), so "later" needs no words on the stage
  function clock(g, p, x, y, r, k, alpha) {
    if (alpha <= 0.01) return;
    g.save(); g.globalAlpha *= alpha;
    g.fillStyle = p.dark ? '#16213d' : '#ffffff'; circ(g, x, y, r); outline(g, p, 2); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); g.shadowBlur = 0;
    g.strokeStyle = p.ink; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r0 = i % 3 ? r * 0.8 : r * 0.7; g.lineWidth = i % 3 ? 1 : 2; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); g.stroke(); }
    const m = -Math.PI / 2 + k * Math.PI * 2 * 6, hr = -Math.PI / 2 + k * Math.PI;
    g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(hr) * r * 0.48, y + Math.sin(hr) * r * 0.48); g.stroke();
    g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(m) * r * 0.74, y + Math.sin(m) * r * 0.74); g.stroke();
    g.fillStyle = p.ink; circ(g, x, y, 2.4);
    g.restore();
  }
  // a solid settled on the bottom: a low mound with a grainy top
  function layer(g, x0, x1, bot, h, col, seed) {
    if (h <= 0.3) return;
    g.save(); g.beginPath(); g.moveTo(x0, bot + 2);
    for (let i = 0; i <= 24; i++) { const u = i / 24, bump = Math.sin(u * Math.PI) * 0.55 + 0.45; g.lineTo(lerp(x0, x1, u), bot - h * bump - rnd(seed, i) * h * 0.25); }
    g.lineTo(x1, bot + 2); g.closePath();
    g.fillStyle = col; g.fill(); g.strokeStyle = shade(col, -0.32); g.lineWidth = 1.1; g.stroke();
    g.fillStyle = shade(col, -0.2);
    for (let i = 0; i < 26; i++) { const u = rnd(seed + 3, i); g.beginPath(); g.arc(lerp(x0 + 3, x1 - 3, u), bot - rnd(seed + 5, i) * h * 0.8, 1.2, 0, Math.PI * 2); g.fill(); }
    g.restore();
  }
  // a metal surface coated with a fuzzy deposit: blobs inside the rectangle, each one appearing as k passes its own start
  function deposit(g, x, y, w, h, k, cols, seed, n, rmax) {
    if (k <= 0.01) return;
    g.save();
    for (let i = 0; i < n; i++) {
      const on = rnd(seed, i) * 0.85;
      const a = clamp((k - on) / 0.15, 0, 1);
      if (a <= 0) continue;
      const xx = x + rnd(seed + 1, i) * w, yy = y + rnd(seed + 2, i) * h, r = (1.6 + rnd(seed + 3, i) * (rmax || 4)) * (0.5 + 0.5 * a);
      g.globalAlpha = 0.95 * a; g.fillStyle = cols[i % cols.length];
      g.beginPath(); g.arc(xx, yy, r, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  // ---------- Zinc in copper(II) sulphate: the real thing ----------
  // f: 0 the strip held above the blue solution · 1 lowered in: a dark coat of copper grows where it is wet ·
  //    2 later (the clock turns): the blue has almost gone, the strip is thickly coated and copper lies on the bottom
  const ZB = { bx: 220, by: 150, bw: 320, bh: 214, sw: 36, L: 250 };
  function znBeaker(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const { bx, by, bw, bh, sw, L } = ZB, bot = by + bh - 7, surf = by + 42, cx = bx + bw * 0.56;
    const lower = ease(seg(f, 0, 0.45)), later = ease(clamp(f - 1, 0, 1));
    const sBot = lerp(by - 16, bot - 24, lower), sTop = sBot - L, sx = cx - sw / 2;
    const coat = 0.55 * ease(seg(f, 0.45, 1)) + 0.45 * later;
    // the rod and clamp holding the strip (from the right, off the stage)
    g.save(); g.fillStyle = p.dark ? '#5d6684' : '#6b7280';
    rrect(g, cx + 6, sTop + 14, W - cx, 9, 4); g.fill(); g.restore();
    rrect(g, cx - sw / 2 - 6, sTop + 4, sw + 12, 28, 5); g.fillStyle = p.dark ? '#46506e' : '#3c4352'; g.fill(); outline(g, p, 1.4); g.stroke(); g.shadowBlur = 0;
    // the zinc strip: bluish grey metal with a shine down one side
    const zg = g.createLinearGradient(sx, 0, sx + sw, 0);
    zg.addColorStop(0, '#8d99ab'); zg.addColorStop(0.25, '#d9e0ea'); zg.addColorStop(0.55, '#aab5c5'); zg.addColorStop(1, '#7b879a');
    g.fillStyle = zg; g.fillRect(sx, sTop + 30, sw, L - 30);
    // the copper coat where the strip is wet: dark reddish-brown, fuzzy at the edges
    const wetTop = Math.max(surf + 3, sTop + 30);
    // (drawn over the solution, inside the beaker, so the blue doesn't turn the copper grey)
    const coatDraw = () => {
      if (sBot > wetTop) deposit(g, sx - 2, wetTop, sw + 4, sBot - wetTop, coat, ['#9a4a22', '#b65f2e', '#7f3a18', '#c87a46'], 11, 260, 4.5);
      if (later > 0.02 && sBot > wetTop) { g.save(); g.globalAlpha = 0.7 * later; g.fillStyle = '#8a4524'; g.fillRect(sx - 1, wetTop + 2, sw + 2, sBot - wetTop - 2); g.restore();
        deposit(g, sx - 5, wetTop, sw + 10, sBot - wetTop, later, ['#a65530', '#c06a38', '#87411e'], 23, 140, 5); }
    };
    g.save(); g.strokeStyle = p.dark ? '#cfd8f2' : '#1d2433'; g.lineWidth = p.dark ? 1.3 : 1.8; g.strokeRect(sx, sTop + 30, sw, L - 30); g.restore();
    // the solution over it: blue, fading as the Cu²⁺ is used up (Zn²⁺ is colourless)
    const fade = 0.12 * ease(seg(f, 0.45, 1)) + 0.84 * later;
    const liq = { col: mix(CUSO4, WATER(p), fade), a: lerp(p.dark ? 0.62 : 0.56, p.dark ? 0.3 : 0.24, fade) };
    beaker(g, p, bx, by, bw, bh, surf, liq, { inside() {
      coatDraw();
      // flakes of copper falling off the strip, then lying on the bottom
      if (later > 0.01) {
        g.save(); g.fillStyle = '#9a4a22';
        for (let i = 0; i < 18; i++) {
          const k = clamp((later - rnd(4, i) * 0.6) / 0.4, 0, 1); if (k <= 0 || k >= 1) continue;
          const xx = sx + rnd(5, i) * sw + Math.sin(t * 2 + i) * 4, yy = lerp(surf + 20 + rnd(6, i) * 60, bot - 6, k);
          g.globalAlpha = 0.9; g.fillRect(xx, yy, 3, 2);
        }
        g.restore();
        layer(g, bx + 16, bx + bw - 16, bot, 13 * later, '#8b4a24', 7);
      }
    } });
    // names
    text(g, 'Zn(s)', sx - 14, clamp(sBot - 50, 30, by - 22), p.ink, 18, 700, 'right', 'middle');
    g.save(); g.globalAlpha = 1 - seg(f, 1.3, 1.8); text(g, 'CuSO₄(aq)', bx + bw / 2, by + bh + 32, p.ink, 18, 700); g.restore();
    g.save(); g.globalAlpha = seg(f, 1.5, 1.95); text(g, 'ZnSO₄(aq)', bx + bw / 2, by + bh + 32, p.ink, 18, 700); g.restore();
    tag(g, p, 'Cu(s)', bx + bw + 34, surf + 70, sx + sw + 2, surf + 80, seg(f, 0.75, 1));
    clock(g, p, 90, 92, 30, later, seg(f, 0.85, 1.05));
  }

  // ---------- What moved? the same reaction as particles ----------
  // One beaker and no zoom, as Guide 2's Mg + HCl: Cu²⁺ and SO₄²⁻ moving with the Acids and Bases tank, the water drifting
  // faintly behind. The zinc strip is a metallic crystal: two rows of close-packed Zn atoms.
  // f: 0 the strip held over the solution · 1 it drops in and the reaction runs by itself: a Cu²⁺ that reaches an open Zn
  //    atom gets two electrons from it (two yellow spheres cross); the Cu²⁺ grows into a Cu atom (atoms are bigger than
  //    their ions) and takes the Zn atom's place; the Zn atom shrinks into Zn²⁺ and moves off into the water.
  // Eight Cu²⁺ for the eight Zn atoms on the top row, so the blue is gone when the surface is copper. Back to 0 starts again.
  const ZN = { n: 8, R: 15, s: 11.5, bx: 60, bw: 640, top: 64, bot: 404, surf: 112, hang: 42 };
  const znSim = { lastT: -1, S: null };
  const znBox = () => ({ x: ZN.bx + 7, y: ZN.surf + 6, w: ZN.bw - 14, h: ZN.bot - 8 - ZN.surf - 8 });
  function znBuild(t) {
    const T = A.tank, box = znBox(), b = T.make(t), R = ZN.R, len = (2 * ZN.n - 1) * R;
    const atoms = [];
    for (let i = 0; i < ZN.n; i++) atoms.push({ dx: i * 2 * R - len / 2 + R, dy: 0, el: 'Zn', st: 'metal' });
    for (let i = 0; i < ZN.n; i++) atoms.push({ dx: i * 2 * R - len / 2 + 2 * R, dy: -R * Math.sqrt(3), el: 'Zn', st: 'metal' });
    const keep = { w: box.w, h: box.h - 2 * R - R * Math.sqrt(3) - 6 };
    for (let i = 0; i < ZN.n; i++) { T.add(b, 'Cu', keep, ZN.s).born = 1; T.add(b, 'SO4', keep, ZN.s).born = 1; }
    return { b, box, atoms, ev: [], made: 0, on: false, aimT: 0, cx: box.w / 2, rest: box.h - R - 1, y0: ZN.hang - box.y };
  }
  // a Zn atom with nothing above it: a Cu²⁺ can reach it
  const znOpen = (S, a) => a.el === 'Zn' && a.st === 'metal' && !S.atoms.some(c => c !== a && c.st !== 'gone' && c.dy < a.dy - 1 && Math.abs(c.dx - a.dx) < 1.9 * ZN.R);
  function znStep(S, f, dt) {
    const T = A.tank, b = S.b, box = S.box, R = ZN.R;
    T.step(b, box, dt);
    const oy = lerp(S.y0, S.rest, ease(clamp(f, 0, 1)));
    S.on = f >= 0.999; if (S.on) S.went = true;
    S.atoms.forEach(a => { a.x = S.cx + a.dx; a.y = oy + a.dy; });
    const solid = S.atoms.filter(a => a.st !== 'gone');
    // a few Cu²⁺ at a time head for an open Zn atom, so the reaction finishes in about 15 s
    if (S.on) {
      const cu = b.parts.filter(q => q.kind === 'Cu' && !q.gone && !q.taken), going = cu.filter(q => q.aim);
      S.aimT -= dt;
      if (going.length < Math.min(3, cu.length) && S.aimT <= 0) {
        const free = cu.filter(q => !q.aim), q = free[Math.floor(Math.random() * free.length)];
        let best = null, bd = 1e9;
        if (q) S.atoms.forEach(a => { if (znOpen(S, a) && !a.res && !a.busy) { const d = Math.hypot(a.x - q.x, a.y - q.y); if (d < bd) { bd = d; best = a; } } });
        if (best) { q.aim = best; best.res = 1; S.aimT = 0.7; }
      }
      going.forEach(q => {
        const a = q.aim;
        if (!znOpen(S, a) || a.busy) { a.res = 0; q.aim = null; return; }
        const ex = a.x - q.x, ey = a.y - R - q.y, d = Math.hypot(ex, ey) || 1, k = Math.min(1, dt * 2.2);
        q.vx += (ex / d * 70 - q.vx) * k; q.vy += (ey / d * 70 - q.vy) * k;
      });
    }
    // a particle level with the bottom of the strip slides out sideways as it falls, so none is pinned under it
    const xs = solid.map(a => a.x), lo = Math.min(...xs) - R, hi = Math.max(...xs) + R;
    const under = q => q.x > lo - q.r && q.x < hi + q.r && q.y > oy - R * 0.3 && q.y < oy + R + q.r;
    b.parts.forEach(q => { if (!q.gone && !q.taken && under(q)) q.x += (q.x < (lo + hi) / 2 ? -1 : 1) * 240 * dt; });
    // the strip is solid: particles bounce off its atoms; a Cu²⁺ that touches an open Zn atom starts the transfer
    b.parts.forEach(q => {
      if (q.gone || q.taken || under(q)) return;
      solid.forEach(a => {
        if (q.taken) return;
        const dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy), min = q.r + R * 0.95;
        if (d >= min || d < 1e-6) return;
        const nx = dx / d, ny = dy / d, vn = q.vx * nx + q.vy * ny;
        q.x = a.x + nx * min; q.y = a.y + ny * min;
        if (vn < 0) { q.vx -= 1.9 * vn * nx; q.vy -= 1.9 * vn * ny; }
        if (!S.on || q.kind !== 'Cu' || !znOpen(S, a) || a.busy || (a.res && q.aim !== a)) return;
        if (ny > -0.2) return;   // it reaches the atom from above (the side open to the water)
        if (q.aim) { q.aim.res = 0; q.aim = null; }
        a.res = 0; a.busy = true; q.taken = true;
        const rI = ionR(ZN.s);
        S.ev.push({ a, ux: nx, uy: ny, ix: nx * (R + rI), iy: ny * (R + rI), k: 0, z: q.z });
      });
    });
    b.parts = b.parts.filter(q => !q.taken);
    // each transfer: electrons cross (0 … 0.6 s), the two particles change (… 1.05 s), they trade places (… 1.7 s)
    S.ev.forEach(e => {
      e.k += dt;
      if (e.k < 1.7) return;
      e.done = true; e.a.el = 'Cu'; e.a.busy = false; S.made++;
      const out = rot(e.ux, e.uy, 0.9), d = 2 * R + 8;
      T.add(b, 'Zn', box, ZN.s, { x: e.a.x + out[0] * d, y: e.a.y + out[1] * d, z: e.z, vx: out[0] * 40, vy: out[1] * 40 - 10, instant: true });
    });
    S.ev = S.ev.filter(e => !e.done);
  }
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  // the strip: one outline round the metal, then its atoms; an atom in a transfer is drawn by its event
  function znStrip(g, p, S) {
    const R = ZN.R, X = a => S.box.x + a.x, Y = a => S.box.y + a.y, metal = S.atoms.filter(a => a.st !== 'gone');
    g.save(); g.beginPath();
    metal.forEach(a => { g.moveTo(X(a) + R + 3, Y(a)); g.arc(X(a), Y(a), R + 3, 0, Math.PI * 2); });
    g.fillStyle = p.dark ? 'rgba(170,188,220,0.2)' : 'rgba(102,114,134,0.2)'; g.fill(); g.restore();
    metal.forEach(a => { if (!a.busy) metalAtom(g, p, a.el, X(a), Y(a), R, 1); });
  }
  function znEvent(g, p, S, e) {
    const R = ZN.R, s = ZN.s, rI = ionR(s), ax = S.box.x + e.a.x, ay = S.box.y + e.a.y, ix = ax + e.ix, iy = ay + e.iy;
    const m = ease(seg(e.k, 0.6, 1.05)), w = ease(seg(e.k, 1.05, 1.7));
    const out = rot(e.ux, e.uy, 0.9), zx = lerp(ax, ax + out[0] * (2 * R + 8), w), zy = lerp(ay, ay + out[1] * (2 * R + 8), w);
    const cx = lerp(ix, ax, w), cy = lerp(iy, ay, w);
    // Zn atom → Zn²⁺ (smaller: an ion has fewer electrons than its atom), moving out
    metalAtom(g, p, 'Zn', zx, zy, lerp(R, rI, m), 1 - m, 1 - m * 3);
    ion(g, p, 'Zn', zx, zy, s, m);
    // Cu²⁺ → Cu atom (bigger), moving into the place the Zn atom left
    ion(g, p, 'Cu', cx, cy, s, 1 - m);
    metalAtom(g, p, 'Cu', cx, cy, lerp(rI, R, m), m, (m - 0.5) * 2);
    // the two electrons, from the Zn atom to the Cu²⁺
    const perp = [-e.uy, e.ux];
    [0, 1].forEach(j => {
      const u = ease(seg(e.k, 0.05 + j * 0.12, 0.5 + j * 0.1)), o = (j ? 1 : -1) * 5;
      eFly(g, p, ax + e.ux * R * 0.5 + perp[0] * o, ay + e.uy * R * 0.5 + perp[1] * o, ix + perp[0] * o, iy + perp[1] * o, 16 * (j ? 1 : -1), u);
    });
  }
  function znTank(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    if (!znSim.S || t < znSim.lastT - 1e-3 || (f < 0.5 && znSim.S.went)) znSim.S = znBuild(t);   // a new canvas, or back to the start
    const S = znSim.S, dt = clamp(t - znSim.lastT, 0, 0.05); znSim.lastT = t;
    znStep(S, f, dt);
    const box = S.box;
    const cuLeft = S.b.parts.filter(q => q.kind === 'Cu').length + S.ev.filter(e => e.k < 1.05).length;
    beaker(g, p, ZN.bx, ZN.top, ZN.bw, ZN.bot - ZN.top, ZN.surf, { col: WATER(p), a: p.dark ? 0.32 : 0.28 }, { inside: () => {
      // the blue of the Cu²⁺, fading as it is used up
      g.fillStyle = hexA(CUSO4, (p.dark ? 0.3 : 0.24) * cuLeft / ZN.n); g.fillRect(ZN.bx, ZN.surf - 12, ZN.bw, ZN.bot - ZN.surf + 12);
      for (let i = 0; i < 24; i++) {   // the water: faint, drifting
        const x = tri(box.x + rnd(i, 61) * box.w + (rnd(i, 63) - 0.5) * 16 * t, box.x + 8, box.x + box.w - 8);
        const y = tri(box.y + rnd(i, 62) * box.h + (rnd(i, 64) - 0.5) * 12 * t, box.y + 6, box.y + box.h - 6);
        A.particle(g, 'H2O', x, y, ZN.s * 0.8, t * 0.5 + i, 0.7, p);
      }
      if (f >= 0.999) znStrip(g, p, S);
      A.tank.draw(g, S.b, box, p);
      S.ev.forEach(e => znEvent(g, p, S, e));
    } });
    // the strip above the solution, before it drops in
    if (f < 0.999) znStrip(g, p, S);
    if (f < 0.6) { g.save(); g.globalAlpha = clamp(1 - f / 0.6, 0, 1); text(g, 'Zn(s)', box.x + S.cx + ZN.n * ZN.R + 24, ZN.hang - 8, p.ink, 16, 700, 'left', 'middle'); g.restore(); }
    const done = S.made >= ZN.n ? 1 : 0;
    g.save(); g.globalAlpha = 1 - done; text(g, 'CuSO₄(aq)', ZN.bx + ZN.bw / 2, ZN.bot + 26, p.ink, 16, 700); g.restore();
    g.save(); g.globalAlpha = done; text(g, 'ZnSO₄(aq)', ZN.bx + ZN.bw / 2, ZN.bot + 26, p.ink, 16, 700); g.restore();
  }

  // ---------- Three kinds of reaction in water ----------
  // f: 0 precipitation (Ag⁺ and Cl⁻ pair up into a solid) · 1 acid-base (a proton moves from HF to water) ·
  //    2 redox (two electrons move from a Zn atom to a Cu²⁺). Each panel repeats every 4 s once it is shown.
  function compare(g, W, H, f, t) {
    const p = pal(), P = A.pal(); bg(g, W, H, p);
    const pw = 228, gap = 18, x0 = (W - 3 * pw - 2 * gap) / 2, top = 40, ph = 170, cy = top + ph / 2 + 6, s = 15;
    const names = [['Precipitation', 'ions pair up', 'Ag⁺ + Cl⁻ → AgCl(s)'], ['Acid-base', 'a proton moves', 'HF + H₂O ⇌ F⁻ + H₃O⁺'], ['Redox', 'electrons move', 'Zn + Cu²⁺ → Zn²⁺ + Cu']];
    names.forEach(([nm, what, eq], k) => {
      const a = ease(seg(f, k - 1, k - 0.3));
      if (a <= 0.01) return;
      const x = x0 + k * (pw + gap), mx = x + pw / 2;
      g.save(); g.globalAlpha = a;
      text(g, nm, mx, 26, p.ink, 19, 700);
      rrect(g, x, top, pw, ph, 14); g.fillStyle = p.dark ? '#0c1830' : '#eef6fd'; g.fill(); outline(g, p, 1.8); g.stroke(); g.shadowBlur = 0;
      g.save(); rrect(g, x, top, pw, ph, 14); g.clip();
      const u = ((t + k * 1.3) % 4) / 4;   // where this panel is in its loop
      if (k === 0) {   // Ag⁺ and Cl⁻ come together and stay: a white solid
        const c = ease(seg(u, 0.05, 0.42)), sol = ease(seg(u, 0.45, 0.62)), out = seg(u, 0.88, 1);
        const xa = lerp(mx - 62, mx - 15, c), xb = lerp(mx + 62, mx + 16, c), y = cy + Math.sin(t * 1.4) * 4 * (1 - c) + 16 * sol;
        g.save(); g.globalAlpha *= 1 - out;
        if (sol < 0.02) { ion(g, p, 'Ag', xa, y, s, 1); ion(g, p, 'Cl', xb, y, s, 1); }
        else { [['Ag', xa], ['Cl', xb]].forEach(([kk, xx]) => { D.sphere(g, p, xx, y, s * (kk === 'Ag' ? 1.22 : 1.28), mix(kk === 'Ag' ? C.cation : C.anion, '#f3f3ee', sol), A.SPECIES[kk].label, C.ink, false); }); }
        g.restore();
        g.save(); g.globalAlpha *= sol * (1 - out); text(g, 'AgCl(s)', mx, cy + 58, p.ink, 15, 700); g.restore();
      } else if (k === 1) {   // HF passes its H⁺ to a water molecule
        const hop = ease(seg(u, 0.3, 0.55)), out = seg(u, 0.88, 1), xf = mx - 46, xw = mx + 44, y = cy;
        g.save(); g.globalAlpha *= 1 - out;
        if (hop <= 0) { A.particle(g, 'HF', xf, y, s, 0, 1, P); A.particle(g, 'Wn', xw, y, s, Math.PI * 0.92, 1, P); }
        else if (hop < 1) {
          ion(g, p, 'F', xf, y, s, 1); A.particle(g, 'Wn', xw, y, s, Math.PI * 0.92, 1, P);
          const hx = lerp(xf + 16, xw - 17, hop), hy = y - Math.sin(hop * Math.PI) * 20;
          D.sphere(g, p, hx, hy, 8, '#ffffff', '', '', false); A.ring(g, hx, hy, 10.5, C.acid, 2.2);
        } else { ion(g, p, 'F', xf, y, s, 1); A.particle(g, 'H3O', xw, y, s, Math.PI, 1, P); }
        g.restore();
      } else {   // two electrons go from a Zn atom to a Cu²⁺
        const go = seg(u, 0.25, 0.6), m = ease(seg(u, 0.58, 0.74)), out = seg(u, 0.88, 1), xz = mx - 50, xc = mx + 50, y = cy;
        g.save(); g.globalAlpha *= 1 - out;
        metalAtom(g, p, 'Zn', xz, y, lerp(17, ionR(s), m), 1 - m, 1 - m * 3); ion(g, p, 'Zn', xz, y, s, m);
        ion(g, p, 'Cu', xc, y, s, 1 - m); metalAtom(g, p, 'Cu', xc, y, lerp(ionR(s), 17, m), m, (m - 0.5) * 2);
        [0, 1].forEach(j => eFly(g, p, xz + 12, y + (j ? 6 : -6), xc - 12, y + (j ? 6 : -6), j ? -14 : 14, ease(clamp((go - j * 0.15) / 0.85, 0, 1))));
        g.restore();
      }
      g.restore();
      text(g, what, mx, top + ph + 26, p.accent, 17, 700);
      text(g, eq, mx, top + ph + 52, p.ink, 15, 700);
      g.restore();
    });
  }

  // ---------- the half-reactions as particles ----------
  // 'zn': 1 oxidation: a Zn atom loses two electrons and is left as Zn²⁺ · 2 reduction: a Cu²⁺ gains two electrons and
  //       becomes a Cu atom · 3 the arrow: the electrons the Zn lost are the ones the Cu²⁺ gained
  // 'ag': 1 a Cu atom loses two electrons · 2 one Ag⁺ gains one of them · 3 a second Ag⁺ gains the other (× 2)
  function halves(g, W, H, key, f, t) {
    const p = pal(); bg(g, W, H, p);
    const y = 112, s = 15, R = 22, bob = k => Math.sin(t * 1.3 + k) * 3;
    const lab = (s0, x, a, col) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; text(g, s0, x, y + 70, col || p.accent, 18, 700); g.restore(); };
    const e1 = ease(clamp(f, 0, 1)), e2 = ease(clamp(f - 1, 0, 1)), e3 = ease(clamp(f - 2, 0, 1));
    if (key === 'zn') {
      const xz = 150, xc = 610, wl = 300, wr = 460;
      // the two halves, on their own sides of a faint divide
      g.save(); g.strokeStyle = hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.18); g.setLineDash([6, 8]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(W / 2, 24); g.lineTo(W / 2, H - 18); g.stroke(); g.restore();
      const m1 = ease(seg(f, 0.45, 0.95)), m2 = ease(seg(f, 1.5, 1.95));
      metalAtom(g, p, 'Zn', xz, y + bob(0), lerp(R, ionR(s), m1), 1 - m1, 1 - m1 * 3); ion(g, p, 'Zn', xz, y + bob(0), s, m1);
      ion(g, p, 'Cu', xc, y + bob(1), s, 1 - m2); metalAtom(g, p, 'Cu', xc, y + bob(1), lerp(ionR(s), R, m2), m2, (m2 - 0.5) * 2);
      // oxidation: the electrons leave the Zn atom and wait beside it
      [0, 1].forEach(j => {
        const dy = j ? 9 : -9, u = ease(seg(f, 0.05 + j * 0.1, 0.55 + j * 0.1));
        if (f < 2 && u > 0) { const q = arcPt(xz + 14, y + dy, wl, y + dy, j ? -12 : 12, u); electron(g, p, q[0], q[1] + bob(2 + j) * 0.5, 1); }
        // reduction: two electrons come in and join the Cu²⁺
        const v = ease(seg(f, 1.05 + j * 0.1, 1.5 + j * 0.1));
        if (f > 1 && v < 1) { const q = arcPt(wr, y + dy, xc - 14, y + dy, j ? -12 : 12, v); electron(g, p, q[0], q[1], seg(f, 1, 1.12)); }
      });
      if (f >= 2) [0, 1].forEach(j => electron(g, p, wl, y + (j ? 9 : -9) + bob(2 + j) * 0.5, 1));
      text(g, '2e⁻', wl, y - 26, p.ink, 15, 700); g.save(); g.globalAlpha = seg(f, 1, 1.2); text(g, '2e⁻', wr, y - 26, p.ink, 15, 700); g.restore();
      lab('oxidation', xz + 70, seg(f, 0.5, 1), OXC(p)); lab('reduction', xc - 70, seg(f, 1.5, 2), REDC(p));
      // the same electrons: an arrow from the ones lost to the ones gained
      if (e3 > 0.01) {
        g.save(); g.globalAlpha = e3; g.strokeStyle = ELINE(p); g.lineWidth = 3; g.lineCap = 'round';
        g.beginPath(); for (let i = 0; i <= 30; i++) { const q = arcPt(wl, y - 40, wr, y - 40, 34, i / 30 * e3); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.stroke();
        const q1 = arcPt(wl, y - 40, wr, y - 40, 34, 0.96 * e3), q2 = arcPt(wl, y - 40, wr, y - 40, 34, e3), a = Math.atan2(q2[1] - q1[1], q2[0] - q1[0]);
        g.fillStyle = ELINE(p); g.beginPath(); g.moveTo(q2[0] + Math.cos(a) * 4, q2[1] + Math.sin(a) * 4);
        g.lineTo(q2[0] - Math.cos(a - 0.5) * 12, q2[1] - Math.sin(a - 0.5) * 12); g.lineTo(q2[0] - Math.cos(a + 0.5) * 12, q2[1] - Math.sin(a + 0.5) * 12); g.closePath(); g.fill();
        g.restore();
      }
      return;
    }
    // 'ag': one Cu atom, two Ag⁺
    const xc = W / 2, xl = 150, xr = W - 150, wl = xc - 105, wr = xc + 105;
    const m1 = ease(seg(f, 0.45, 0.95)), mL = ease(seg(f, 1.5, 1.95)), mR = ease(seg(f, 2.5, 2.95));
    metalAtom(g, p, 'Cu', xc, y + bob(0), lerp(R, ionR(s), m1), 1 - m1, 1 - m1 * 3); ion(g, p, 'Cu', xc, y + bob(0), s, m1);
    [[xl, mL, 1], [xr, mR, 2]].forEach(([x, m, k]) => { ion(g, p, 'Ag', x, y + bob(k), s, 1 - m); metalAtom(g, p, 'Ag', x, y + bob(k), lerp(s * 1.22, R, m), m, (m - 0.5) * 2); });
    // the two electrons leave the Cu atom, one to each side; then each goes to an Ag⁺
    [[wl, xl + 16, 1, -1], [wr, xr - 16, 2, 1]].forEach(([w, x, k, dir]) => {
      const u = ease(seg(f, 0.05 + (k - 1) * 0.1, 0.55 + (k - 1) * 0.1)), v = ease(seg(f, k + 0.05, k + 0.5));
      if (v <= 0) { const q = arcPt(xc + dir * 14, y, w, y, 12 * dir, u); if (u > 0) electron(g, p, q[0], q[1], 1); }
      else if (v < 1) { const q = arcPt(w, y, x, y, 12 * dir, v); electron(g, p, q[0], q[1], 1); }
    });
    lab('oxidation', xc, seg(f, 0.5, 1), OXC(p));
    lab('reduction', xl, seg(f, 1.5, 2), REDC(p)); lab('reduction', xr, seg(f, 2.5, 3), REDC(p));
  }

  // ---------- Balancing the electrons: a copper wire in silver nitrate ----------
  // f: 0 the coil held above the colourless AgNO₃(aq) · 1 lowered in: silver crystals start to grow along the wire ·
  //    2 later (the clock turns): a tree of silver crystals, and the solution has turned blue with Cu²⁺
  const ST = { bx: 220, by: 120, bw: 320, bh: 250 };
  // a branching crystal of silver from (x, y) at angle a, length len; gr: how grown (0 … 1); drawn to its share of gr
  function crystal(g, p, x, y, a, len, depth, gr, start, seed, pass) {
    const k = clamp((gr - start) / 0.4, 0, 1);
    if (k <= 0) return;
    const L = len * k, x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L;
    g.lineWidth = pass ? Math.max(1, 1.2 + depth * 0.6) : Math.max(2.2, 3 + depth * 0.8);
    g.strokeStyle = pass ? (p.dark ? '#eef2f8' : '#dfe3e9') : (p.dark ? '#7f8898' : '#4f5662');
    g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    if (depth <= 0 || k < 1) return;
    [-1, 1].forEach(sg => {
      const n = 2;
      for (let i = 1; i <= n; i++) {
        const u = i / (n + 1), bx = x + Math.cos(a) * len * u, by = y + Math.sin(a) * len * u;
        crystal(g, p, bx, by, a + sg * (0.75 + rnd(seed, i * 3 + sg) * 0.35), len * (0.38 + rnd(seed + 1, i + sg * 5) * 0.2), depth - 1, gr, start + 0.12, seed * 7 + i + sg, pass);
      }
    });
  }
  function silverTree(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const { bx, by, bw, bh } = ST, bot = by + bh - 7, surf = by + 36, cx = bx + bw / 2;
    const lower = ease(seg(f, 0, 0.45)), later = ease(clamp(f - 1, 0, 1));
    const gr = 0.5 * ease(seg(f, 0.45, 1)) + 0.5 * later;
    const cTop = lerp(by - 150, by + 70, lower), cBot = cTop + 130, top = cTop - 90;
    // the coil: a copper wire wound round a pencil, then a straight end up to a clamp
    const coil = [];
    for (let i = 0; i <= 120; i++) { const th = i / 120 * Math.PI * 2 * 5.5; coil.push([cx + Math.sin(th) * 30, cTop + i / 120 * (cBot - cTop) + Math.cos(th) * 6, Math.cos(th)]); }
    const wire = (back, lw, col) => {
      g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(cx + 30 * Math.sin(0), top); g.lineTo(coil[0][0], coil[0][1]); g.stroke();
      for (let i = 1; i < coil.length; i++) { const a = coil[i - 1], b = coil[i]; if ((a[2] < 0) !== back) continue; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    };
    // the clamp at the top
    g.save(); g.fillStyle = p.dark ? '#5d6684' : '#6b7280'; rrect(g, cx + 4, top - 6, W - cx, 9, 4); g.fill(); g.restore();
    rrect(g, cx - 12, top - 14, 24, 24, 5); g.fillStyle = p.dark ? '#46506e' : '#3c4352'; g.fill(); outline(g, p, 1.4); g.stroke(); g.shadowBlur = 0;
    // the back of the coil, the crystals, then the front of the coil; the liquid goes over the top of them
    const seeds = [];
    for (let i = 4; i < coil.length; i += 7) if (coil[i][1] > surf + 8) seeds.push(coil[i]);
    const drawCrystals = pass => seeds.forEach((q, i) => {
      const side = q[0] < cx ? -1 : 1, a = (side < 0 ? Math.PI : 0) + (rnd(31, i) - 0.5) * 1.2 + (rnd(33, i) < 0.3 ? -side * 0.9 : 0);
      crystal(g, p, q[0], q[1], a, 26 + rnd(35, i) * 26, 2, gr, rnd(37, i) * 0.25, i + 3, pass);
    });
    wire(true, 6, p.dark ? '#a35a2f' : '#8f4a22');
    drawCrystals(false); drawCrystals(true);
    wire(false, 7, p.dark ? '#6a3417' : '#5f2e12'); wire(false, 4.6, p.dark ? '#e39a63' : '#d58650');
    // sparkle on the silver
    if (gr > 0.3) seeds.forEach((q, i) => { const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); if (tw < 0.7 || rnd(41, i) < 0.5) return;
      const xx = q[0] + (q[0] < cx ? -1 : 1) * (14 + rnd(43, i) * 22) * gr, yy = q[1] + (rnd(45, i) - 0.5) * 20;
      g.save(); g.globalAlpha = (tw - 0.7) / 0.3; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(xx - 5, yy); g.lineTo(xx + 5, yy); g.moveTo(xx, yy - 5); g.lineTo(xx, yy + 5); g.stroke(); g.restore(); });
    // the solution: colourless, turning blue as Cu²⁺ goes into it
    const liq = { col: mix(WATER(p), CUSO4, 0.15 * ease(seg(f, 0.5, 1)) + 0.75 * later), a: lerp(p.dark ? 0.3 : 0.24, p.dark ? 0.45 : 0.38, later) };
    beaker(g, p, bx, by, bw, bh, surf, liq, { inside() { if (later > 0.01) layer(g, bx + 30, bx + bw - 30, bot, 6 * later, p.dark ? '#c9ced6' : '#b8bec8', 13); } });
    text(g, 'Cu(s)', cx - 26, top + 4, p.ink, 18, 700, 'right', 'middle');
    g.save(); g.globalAlpha = 1 - seg(f, 1.3, 1.8); text(g, 'AgNO₃(aq)', cx, by + bh + 32, p.ink, 18, 700); g.restore();
    g.save(); g.globalAlpha = seg(f, 1.5, 1.95); text(g, 'Cu(NO₃)₂(aq)', cx, by + bh + 32, p.ink, 18, 700); g.restore();
    tag(g, p, 'Ag(s)', bx + bw + 30, by + 140, cx + 62, by + 150, seg(f, 0.8, 1.05));
    clock(g, p, 90, 92, 30, later, seg(f, 0.85, 1.05));
  }

  // ---------- Ranking the metals: the lab ----------
  // the metals go down the side of the spot plate, the solutions of their ions across the top (nitrates, 0.1 mol/L)
  const RK_METALS = ['Mg', 'Zn', 'Pb', 'Cu'], RK_IONS = ['Mg', 'Zn', 'Pb', 'Cu', 'Ag'];
  const RK_NAME = { Mg: 'Magnesium', Zn: 'Zinc', Pb: 'Lead', Cu: 'Copper', Ag: 'Silver' };
  const RK_SOL = { Mg: ['Magnesium', 'nitrate', 'Mg(NO₃)₂'], Zn: ['Zinc', 'nitrate', 'Zn(NO₃)₂'], Pb: ['Lead(II)', 'nitrate', 'Pb(NO₃)₂'],
    Cu: ['Copper(II)', 'nitrate', 'Cu(NO₃)₂'], Ag: ['Silver', 'nitrate', 'AgNO₃'] };
  // the order of the Data Booklet's reduction table: a metal reacts with the ion of any metal below it in this list
  const ACTIVITY = ['Mg', 'Zn', 'Pb', 'Cu', 'Ag'];
  const reacts = (metal, ionK) => ACTIVITY.indexOf(metal) < ACTIVITY.indexOf(ionK);
  // a small piece of metal, as it looks on the bench
  function piece(g, p, el, x, y, w, h, ang) {
    const c = METAL[el][p.dark ? 'dark' : 'lit'];
    g.save(); g.translate(x, y); g.rotate(ang || 0);
    const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, c[1]); gr.addColorStop(0.35, c[0]); gr.addColorStop(1, c[2]);
    rrect(g, -w / 2, -h / 2, w, h, Math.min(3, h / 3)); g.fillStyle = gr; g.fill();
    g.strokeStyle = p.dark ? '#cfd8f2' : '#1d2433'; g.lineWidth = 1.2; g.stroke();
    g.restore();
  }
  const PIECE = { Mg: [34, 7], Zn: [26, 12], Pb: [26, 12], Cu: [26, 11] };
  function rankLab(g, W, H) {
    const p = pal(); bg(g, W, H, p);
    const slot = 132, base = 196, x0 = W / 2 - (RK_IONS.length * slot) / 2 + slot / 2;
    rrect(g, x0 - slot / 2 + 8, base, RK_IONS.length * slot - 16, 9, 4); g.fillStyle = p.dark ? '#22305a' : '#dfe5ee'; g.fill(); outline(g, p, 1.4); g.stroke(); g.shadowBlur = 0;
    RK_IONS.forEach((k, i) => {
      const x = x0 + i * slot, [n1, n2, f] = RK_SOL[k];
      D4.bottle(g, p, x, base, f);
      text(g, n1, x, base + 30, p.ink, 15, 600, 'center', 'middle'); text(g, n2, x, base + 48, p.ink, 15, 600, 'center', 'middle');
    });
    // the metals on a white tile
    const ty = 282, tw = 560, th = 84, tx = W / 2 - tw / 2;
    g.save(); g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.1)'; rrect(g, tx + 5, ty + 6, tw, th, 10); g.fill(); g.restore();
    rrect(g, tx, ty, tw, th, 10); g.fillStyle = '#f9fafc'; g.fill(); outline(g, p, 1.8); g.stroke(); g.shadowBlur = 0;
    RK_METALS.forEach((k, i) => {
      const x = tx + tw / 8 * (2 * i + 1);
      const [pw, ph] = PIECE[k];
      piece(g, p, k, x - 14, ty + 40, pw * 1.5, ph * 1.5, -0.25); piece(g, p, k, x + 15, ty + 46, pw * 1.5, ph * 1.5, 0.35);
      text(g, RK_NAME[k], x, ty + th + 24, p.ink, 15, 600, 'center', 'middle');
    });
  }

  // ---------- Ranking the metals: the spot plate ----------
  // st: { clicks: { 'metal|ion': t0 } }. f: 0 the solutions in the wells · 1 a piece of each metal in every well ·
  //    2 how many ions each metal reacts with (down the side) · 3 how many metals react with each ion (along the bottom)
  const RG = { x0: 190, y0: 92, cw: 100, rh: 80, r: 31 };
  const rkXY = (i, j) => [RG.x0 + i * RG.cw + RG.cw / 2, RG.y0 + j * RG.rh + RG.rh / 2];
  // what forms on the metal: the metal of the ion, in its own look
  const COAT = { Cu: ['#6e3519', '#8b4a24', '#a2582b'], Pb: ['#3a3d45', '#55595f', '#2b2e34'], Ag: ['#4d535d', '#6b727d', '#9aa2ad'], Zn: ['#4a4f58', '#626873', '#3c4048'] };
  const COAT_WORDS = { Cu: 'a reddish-brown coat of copper forms on it', Pb: 'a dark grey, feathery coat of lead forms on it', Ag: 'grey crystals of silver grow on it', Zn: 'a dark grey coat of zinc forms on it' };
  function rankHit(x, y) {
    for (let j = 0; j < RK_METALS.length; j++) for (let i = 0; i < RK_IONS.length; i++) {
      const [cx, cy] = rkXY(i, j);
      if (Math.hypot(x - cx, y - cy) < RG.r + 6) return { metal: RK_METALS[j], ion: RK_IONS[i] };
    }
    return null;
  }
  const rankResult = (metal, ionK) => metal === ionK ? 'no reaction (its own ion)' : reacts(metal, ionK) ? COAT_WORDS[ionK] : 'no reaction';
  function rkWell(g, p, cx, cy, r, m, metal, ionK, t, seed) {
    const gr = g.createRadialGradient(cx, cy + r * 0.25, r * 0.2, cx, cy, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#d9dee6');   // white porcelain in both themes
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#b5bcc8'; g.lineWidth = 1.2; g.stroke();
    const rr = r * 0.84, rx = reacts(metal, ionK) && metal !== ionK, k = rx ? ease(seg(m, 0.35, 1)) : 0;
    g.save(); g.beginPath(); g.arc(cx, cy + 1, rr, 0, Math.PI * 2); g.clip();
    // the solution: Cu²⁺ is blue (paler as it is used up); copper metal in Ag⁺ turns it a little blue
    const blue = ionK === 'Cu' ? 0.5 * (1 - 0.45 * k) : metal === 'Cu' && ionK === 'Ag' ? 0.32 * k : 0;
    g.fillStyle = hexA(WATER({ dark: false }), 0.3); g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    if (blue > 0) { g.fillStyle = hexA('#2f7fd8', blue); g.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
    // the metal piece drops in, then its coat grows
    const drop = ease(seg(m, 0, 0.3));
    if (m > 0) {
      const [w, h] = PIECE[metal], ang = (rnd(seed, 1) - 0.5) * 0.9, y = cy + 2 - (1 - drop) * 14;
      g.save(); g.globalAlpha = drop; piece(g, p, metal, cx, y, w, h, ang); g.restore();
      if (k > 0) {
        g.save(); g.translate(cx, y); g.rotate(ang);
        if (ionK === 'Ag' || ionK === 'Pb') {   // crystals and feathers grow out from the metal
          g.lineCap = 'round';
          for (let i = 0; i < 14; i++) {
            const x0 = (rnd(seed, i + 3) - 0.5) * w, sg = rnd(seed, i + 9) < 0.5 ? -1 : 1, a = sg * (Math.PI / 2) + (rnd(seed, i + 15) - 0.5) * 1.2, L = (4 + rnd(seed, i + 21) * 9) * k;
            g.strokeStyle = COAT[ionK][i % 3]; g.lineWidth = 2;
            g.beginPath(); g.moveTo(x0, sg * h / 2); g.lineTo(x0 + Math.cos(a) * L, sg * h / 2 + Math.sin(a) * L); g.stroke();
          }
        }
        deposit(g, -w / 2 - 1, -h / 2 - 1, w + 2, h + 2, k, COAT[ionK], seed + 5, 40, 2.2);
        g.restore();
        if (ionK === 'Ag') { const tw = 0.5 + 0.5 * Math.sin(t * 3 + seed * 3); if (tw > 0.75) { g.save(); g.globalAlpha = (tw - 0.75) * 4 * k; g.strokeStyle = '#ffffff'; g.lineWidth = 1.4;
          const sx = cx + (rnd(seed, 40) - 0.5) * 20, sy = cy + (rnd(seed, 41) - 0.5) * 16; g.beginPath(); g.moveTo(sx - 4, sy); g.lineTo(sx + 4, sy); g.moveTo(sx, sy - 4); g.lineTo(sx, sy + 4); g.stroke(); g.restore(); } }
      }
    }
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r * 0.62, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
  }
  // a chip with a metal's symbol (its own colour) or an ion's symbol and charge (rose)
  function chip(g, p, s, x, y, col, hi) {
    g.save(); g.font = '700 17px ' + FONT; const w = g.measureText(s).width + 18, h = 28;
    rrect(g, x - w / 2, y - h / 2, w, h, 9); g.fillStyle = col; g.fill();
    g.strokeStyle = hi > 0.01 ? p.accent : (p.dark ? 'rgba(255,255,255,0.25)' : p.ink); g.lineWidth = hi > 0.01 ? 1.5 + 2 * hi : 1.4; g.stroke();
    g.restore();
    text(g, s, x, y + 1, C.ink, 17, 700, 'center', 'middle');
  }
  function plate(g, W, H, f, t, st) {
    const p = pal(); bg(g, W, H, p);
    const nI = RK_IONS.length, nM = RK_METALS.length, x0 = RG.x0 - 16, y0 = RG.y0 - 12, pw = nI * RG.cw + 32, ph = nM * RG.rh + 24;
    g.save(); g.fillStyle = p.dark ? 'rgba(0,0,0,0.4)' : 'rgba(29,36,51,0.12)'; rrect(g, x0 + 5, y0 + 7, pw, ph, 18); g.fill(); g.restore();
    rrect(g, x0, y0, pw, ph, 18); g.fillStyle = '#f9fafc'; g.fill(); outline(g, p, 2); g.stroke(); g.shadowBlur = 0;
    let n = 0;
    const kR = ease(seg(f, 1.2, 2)), kC = ease(seg(f, 2.2, 3));
    RK_METALS.forEach((metal, j) => RK_IONS.forEach((ionK, i) => {
      const [cx, cy] = rkXY(i, j), key = metal + '|' + ionK;
      const mf = clamp((f - n * 0.02) / 0.6, 0, 1), mc = st && st.clicks[key] != null ? clamp((t - st.clicks[key]) / 1.4, 0, 1) : 0;
      rkWell(g, p, cx, cy, RG.r, Math.max(mf, mc), metal, ionK, t, n * 0.37 + 1);
      if (metal === ionK && Math.max(mf, mc) > 0.3) {   // a metal in its own ion: nothing to see
        g.save(); g.globalAlpha = 0.5; g.strokeStyle = '#9aa3b2'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - RG.r * 0.55, cy + RG.r * 0.55); g.lineTo(cx + RG.r * 0.55, cy - RG.r * 0.55); g.stroke(); g.restore();
      }
      const hit = reacts(metal, ionK) && metal !== ionK;
      if (hit && (kR > 0 || kC > 0)) { g.save(); g.globalAlpha = Math.max(kR, kC); g.strokeStyle = p.accent; g.lineWidth = 3.5; g.beginPath(); g.arc(cx, cy, RG.r + 5, 0, Math.PI * 2); g.stroke(); g.restore(); }
      n++;
    }));
    RK_METALS.forEach((k, j) => chip(g, p, k, RG.x0 - 62, rkXY(0, j)[1], METAL[k].lit[1], 0));
    RK_IONS.forEach((k, i) => chip(g, p, A.SPECIES[k].label, rkXY(i, 0)[0], RG.y0 - 38, C.cation, 0));
    // the counts: reactions for each metal (on the right), and for each ion (along the bottom)
    const badge = (s, x, y, a) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.fillStyle = p.accent; circ(g, x, y, 15); text(g, s, x, y + 1, '#ffffff', 17, 700, 'center', 'middle'); g.restore(); };
    RK_METALS.forEach((m, j) => badge(String(RK_IONS.filter(k => k !== m && reacts(m, k)).length), RG.x0 + nI * RG.cw + 40, rkXY(0, j)[1], kR));
    RK_IONS.forEach((k, i) => badge(String(RK_METALS.filter(m => m !== k && reacts(m, k)).length), rkXY(i, 0)[0], RG.y0 + nM * RG.rh + 34, kC));
  }

  // ---------- Redox in real life: rust ----------
  // f: 0 a new iron nail in a dish · 1 a drop of salt water on it: rust forms round the edge of the drop, where water and
  //    air meet · 2 later: thick, flaking rust
  function rust(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const ny = 210, nx0 = 140, nx1 = 620, nh = 22, later = ease(clamp(f - 1, 0, 1));
    // a white dish
    g.save(); g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.1)'; g.beginPath(); g.ellipse(W / 2 + 6, ny + 64, 330, 46, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.beginPath(); g.ellipse(W / 2, ny + 54, 330, 46, 0, 0, Math.PI * 2); g.fillStyle = '#f4f6f9'; g.fill(); outline(g, p, 1.8); g.stroke(); g.shadowBlur = 0;
    g.beginPath(); g.ellipse(W / 2, ny + 50, 290, 34, 0, 0, Math.PI * 2); g.strokeStyle = '#d3d9e2'; g.lineWidth = 2; g.stroke();
    // the nail: a flat head, a shank, a point; steel grey with a shine
    const sg = g.createLinearGradient(0, ny - nh / 2, 0, ny + nh / 2);
    sg.addColorStop(0, '#8b929c'); sg.addColorStop(0.3, '#e7eaef'); sg.addColorStop(0.6, '#a8afb9'); sg.addColorStop(1, '#6f7680');
    g.beginPath(); g.moveTo(nx0, ny - nh / 2); g.lineTo(nx1 - 50, ny - nh / 2); g.lineTo(nx1, ny); g.lineTo(nx1 - 50, ny + nh / 2); g.lineTo(nx0, ny + nh / 2); g.closePath();
    g.fillStyle = sg; g.fill(); outline(g, p, 1.6); g.stroke(); g.shadowBlur = 0;
    rrect(g, nx0 - 16, ny - 34, 18, 68, 5); g.fillStyle = sg; g.fill(); outline(g, p, 1.6); g.stroke(); g.shadowBlur = 0;
    // the drop of salt water, and the rust where its edge meets the air
    const dx = 390, drop = ease(seg(f, 0.3, 0.6)), rk = 0.5 * ease(seg(f, 0.55, 1)) + 0.5 * later;
    if (rk > 0) {
      deposit(g, dx - 96, ny - nh / 2 - 3, 50, nh + 6, rk, RUST, 3, 70, 4);
      deposit(g, dx + 46, ny - nh / 2 - 3, 50, nh + 6, rk, RUST, 5, 70, 4);
      deposit(g, dx - 60, ny - nh / 2, 120, nh, later, RUST, 9, 80, 3.5);
      if (later > 0.3) deposit(g, dx - 130, ny + nh / 2 + 8, 260, 10, later, RUST, 15, 30, 3);   // flakes in the dish
    }
    if (drop > 0.01) {
      g.save(); g.globalAlpha = drop;
      g.beginPath(); g.ellipse(dx, ny - 2, 72 * drop, 30 * drop, 0, 0, Math.PI * 2);
      g.fillStyle = hexA(WATER(p), p.dark ? 0.45 : 0.4); g.fill(); g.strokeStyle = hexA(p.dark ? '#cfe3ff' : '#4f7fb0', 0.8); g.lineWidth = 1.6; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.ellipse(dx - 18, ny - 14, 26 * drop, 9 * drop, -0.2, Math.PI * 1.05, Math.PI * 1.5); g.stroke();
      g.restore();
    }
    // the dropper that adds it
    const dA = 1 - seg(f, 0.65, 0.95);
    if (dA > 0.01 && f > 0.01) { g.save(); g.globalAlpha = Math.min(dA, seg(f, 0, 0.15)); D4.dropper(g, p, dx, ny - 70, { squeeze: seg(f, 0.2, 0.4), label: 'NaCl(aq)', len: 90 }); g.restore(); }
    text(g, 'Fe(s)', nx0 + 30, ny - 40, p.ink, 18, 700, 'left', 'alphabetic');
    tag(g, p, 'Fe₂O₃(s)', dx + 160, ny - 70, dx + 70, ny - 10, seg(f, 0.8, 1));
    clock(g, p, 90, 70, 30, later, seg(f, 0.85, 1.05));
  }

  // ---------- Redox in real life: zinc on a steel hull ----------
  // f: 0 a new block of zinc bolted to the steel under the water · 1 months later (the clock turns): the zinc is worn
  //    and pitted, Zn²⁺ ions have gone into the sea, electrons have moved from the zinc into the steel, and the steel is clean
  function boat(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const wl = 70, k = ease(clamp(f, 0, 1));
    // the sea under the waterline
    const sea = g.createLinearGradient(0, wl, 0, H);
    sea.addColorStop(0, p.dark ? '#123a5c' : '#bfe0f2'); sea.addColorStop(1, p.dark ? '#0a2238' : '#86bfe0');
    g.fillStyle = sea; g.fillRect(0, wl, W, H - wl);
    g.strokeStyle = p.dark ? '#5fa8d8' : '#3d7fb0'; g.lineWidth = 2; g.beginPath();
    for (let x = 0; x <= W; x += 8) { const y = wl + Math.sin(x / 30 + t * 1.5) * 3; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    // the hull: painted above the water, bare steel where the zinc is
    g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 150); g.quadraticCurveTo(W * 0.55, 250, 0, 210); g.closePath();
    const hg = g.createLinearGradient(0, 0, 0, 240); hg.addColorStop(0, p.dark ? '#4a5368' : '#5a6476'); hg.addColorStop(1, p.dark ? '#2e3546' : '#3b4352');
    g.fillStyle = hg; g.fill(); outline(g, p, 2); g.stroke(); g.shadowBlur = 0;
    g.fillStyle = p.dark ? '#7a2b2b' : '#9c3b32'; g.beginPath(); g.moveTo(0, wl - 22); g.lineTo(W, wl - 22); g.lineTo(W, wl + 14); g.lineTo(0, wl + 14); g.closePath(); g.fill();   // the waterline stripe
    // where the zinc is bolted on
    const px = 250, py = 176, pw2 = 260;
    // the zinc block: it wears away and pits as it is oxidized
    const zw = 120 - 34 * k, zh = 46 - 12 * k, zx = px - zw / 2, zy = py + 6;
    const zg = g.createLinearGradient(0, zy, 0, zy + zh); zg.addColorStop(0, '#e3e8ee'); zg.addColorStop(1, '#a6b0bd');
    rrect(g, zx, zy, zw, zh, 8); g.fillStyle = zg; g.fill(); outline(g, p, 1.8); g.stroke(); g.shadowBlur = 0;
    if (k > 0.05) { g.save(); g.globalAlpha = k; g.fillStyle = '#c9cfd8'; rrect(g, zx, zy, zw, zh, 8); g.fill();
      for (let i = 0; i < 26; i++) { g.fillStyle = '#8a94a2'; g.beginPath(); g.arc(zx + 6 + rnd(51, i) * (zw - 12), zy + 5 + rnd(53, i) * (zh - 10), 1.5 + rnd(55, i) * 3, 0, Math.PI * 2); g.fill(); }
      g.restore(); }
    [zx + 14, zx + zw - 14].forEach(bx2 => { g.fillStyle = '#5b6372'; circ(g, bx2, zy + 10, 4); });
    text(g, 'Zn', px, zy + zh / 2 + 6, C.ink, 16, 700, 'center', 'middle');
    // Zn²⁺ going into the sea, and electrons moving from the zinc into the steel
    if (k > 0.02) {
      for (let i = 0; i < 6; i++) {
        const u = ((t * 0.18 + i / 6) % 1), x = px - 50 + i * 20 + Math.sin(t + i) * 6, y = zy + zh + 14 + u * 120;
        ion(g, p, 'Zn', x, y, 11, k * (1 - u) * 0.95);
      }
      for (let i = 0; i < 4; i++) {
        const u = ((t * 0.35 + i / 4) % 1), sx = px + (i % 2 ? 1 : -1) * (30 + u * 90), sy = zy - 8 - u * 26;
        electron(g, p, sx, sy, k * Math.sin(u * Math.PI));
      }
    }
    text(g, 'steel hull', px + pw2 / 2 + 46, py - 40, '#ffffff', 17, 700, 'left', 'middle');
    tag(g, p, 'zinc block', px + 150, zy + zh + 50, px + zw / 2 - 6, zy + zh - 8, 1);
    clock(g, p, W - 70, H - 60, 30, k, 1);
  }

  // ---------- Our local environment: Britannia Mine on Howe Sound ----------
  // f: 0 the mountain, the old mine and the creek running into the sound · 1 acid rock drainage: orange, metal-rich water
  //    runs out of the mine, down the creek and into the sea; the fish leave · 2 the treatment plant: lime is added, the
  //    metals settle out as a sludge, the water that leaves is clean, and the fish come back
  function mine(g, W, H, f, t) {
    const p = pal(), dark = p.dark;
    const k1 = ease(clamp(f, 0, 1)), k2 = ease(clamp(f - 1, 0, 1));
    // sky and mountains
    const sky = g.createLinearGradient(0, 0, 0, H * 0.6); sky.addColorStop(0, dark ? '#0d1730' : '#cfe6f7'); sky.addColorStop(1, dark ? '#1b2b4d' : '#eef6fb');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    const ridge = (pts, col) => { g.beginPath(); g.moveTo(0, H); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, H); g.closePath(); g.fillStyle = col; g.fill(); };
    ridge([[0, 120], [90, 70], [170, 96], [260, 40], [360, 100], [450, 64], [560, 118], [660, 80], [760, 130]], dark ? '#2b3b5c' : '#a9bfd4');
    ridge([[0, 170], [120, 110], [230, 150], [330, 118], [430, 190], [540, 230], [760, 250]], dark ? '#1d4a3a' : '#5f9a6d');
    // snow
    g.fillStyle = dark ? '#c9d6ea' : '#ffffff'; [[260, 40, 22], [90, 70, 16], [450, 64, 16]].forEach(([x, y, w]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x - w, y + 18); g.lineTo(x + w, y + 18); g.closePath(); g.fill(); });
    // Howe Sound: the sea along the bottom right
    const shore = [[300, H], [380, 330], [470, 300], [560, 286], [660, 276], [760, 270], [760, H]];
    g.beginPath(); shore.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
    g.fillStyle = dark ? '#123a5c' : '#4f97c8'; g.fill();
    // the creek: from the mine, down the slope, to the sea
    const creek = [[176, 172], [200, 210], [236, 236], [262, 270], [300, 298], [352, 318], [400, 322]];
    const clean = dark ? '#3f86c0' : '#7fbfe6', acid = '#c76a24';
    const water = k1 > 0 ? mix(clean, acid, k1) : clean;
    g.strokeStyle = water; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); creek.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    // after the plant the creek runs clean again
    if (k2 > 0) { g.save(); g.globalAlpha = k2; g.strokeStyle = clean; g.beginPath(); creek.slice(4).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); }
    // moving water: light dashes down the creek
    g.save(); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 2; g.setLineDash([6, 14]); g.lineDashOffset = -t * 30;
    g.beginPath(); creek.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore();
    // the plume of metal-rich water in the sound
    const plume = k1 * (1 - k2);
    if (plume > 0.01) {
      const pg = g.createRadialGradient(410, 326, 4, 410, 326, 170);
      pg.addColorStop(0, hexA('#3aa88f', 0.75 * plume)); pg.addColorStop(0.5, hexA('#4fb39a', 0.4 * plume)); pg.addColorStop(1, hexA('#4fb39a', 0));
      g.save(); g.beginPath(); shore.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
      g.fillStyle = pg; g.fillRect(240, 180, 400, 260); g.restore();
    }
    // the mine: a timbered entrance in the hillside, orange stains under it once the drainage starts
    g.fillStyle = dark ? '#0a0e18' : '#2a2620'; g.beginPath(); g.moveTo(150, 176); g.lineTo(150, 150); g.quadraticCurveTo(166, 134, 182, 150); g.lineTo(182, 176); g.closePath(); g.fill();
    g.strokeStyle = dark ? '#a98a68' : '#7d5a35'; g.lineWidth = 5; g.beginPath(); g.moveTo(148, 178); g.lineTo(148, 148); g.lineTo(184, 148); g.lineTo(184, 178); g.stroke();
    if (k1 > 0) { g.save(); g.globalAlpha = 0.6 * k1; g.fillStyle = acid; g.beginPath(); g.ellipse(170, 186, 26, 8, 0.4, 0, Math.PI * 2); g.fill(); g.restore(); }
    // the treatment plant: a building beside the creek, with a settling pond of sludge
    if (k2 > 0.01) {
      g.save(); g.globalAlpha = k2;
      rrect(g, 228, 252, 58, 34, 3); g.fillStyle = dark ? '#8a93a8' : '#e9edf2'; g.fill(); outline(g, p, 1.6); g.stroke(); g.shadowBlur = 0;
      g.beginPath(); g.moveTo(224, 254); g.lineTo(257, 236); g.lineTo(290, 254); g.closePath(); g.fillStyle = dark ? '#5d6684' : '#6b7280'; g.fill();
      g.beginPath(); g.ellipse(300, 352, 46, 14, 0, 0, Math.PI * 2); g.fillStyle = '#9fc7b6'; g.fill(); outline(g, p, 1.4); g.stroke(); g.shadowBlur = 0;
      g.fillStyle = '#6e9e88'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(270 + rnd(61, i) * 60, 348 + rnd(63, i) * 8, 2, 0, Math.PI * 2); g.fill(); }
      g.restore();
      tag(g, p, 'treatment plant', 216, 304, 236, 276, k2, 'right');
      tag(g, p, 'sludge', 240, 384, 262, 358, k2, 'right');
    }
    // fish in the sound: they swim off while the water is bad, and come back once it is clean
    const away = k1 * (1 - k2);
    for (let i = 0; i < 4; i++) {
      const fx = 560 + i * 46 + Math.sin(t * 0.8 + i * 2) * 18 + away * 240, fy = 320 + (i % 2) * 34 + Math.sin(t * 1.3 + i) * 4;
      if (fx > W + 20) continue;
      g.save(); g.translate(fx, fy); g.scale(Math.cos(t * 0.8 + i * 2) > 0 ? -1 : 1, 1);
      g.fillStyle = dark ? '#c9d6ea' : '#e8eef5'; g.beginPath(); g.ellipse(0, 0, 13, 5.5, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(11, 0); g.lineTo(20, -6); g.lineTo(20, 6); g.closePath(); g.fill();
      g.fillStyle = '#1d2433'; circ(g, -7, -1, 1.4);
      g.restore();
    }
    text(g, 'Howe Sound', 650, H - 22, '#ffffff', 18, 700);
    tag(g, p, 'mine', 128, 128, 150, 152, 1, 'right');
  }

  global.StDraw6 = { znBeaker, znTank, znState: () => znSim.S, compare, halves, silverTree, rankLab, plate, rankHit, rankResult, reacts,
    RK_METALS, RK_IONS, RK_NAME, ACTIVITY, rust, boat, mine, metalAtom, electron };
})(window);
