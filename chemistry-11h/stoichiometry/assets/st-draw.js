/* StDraw: canvas scenes for the Stoichiometry and Solutions Guides (Chemistry 11H, Unit 4).
   Look (taste, approved 2026-12-01): the Acids and Bases look (AbDraw: ink and spheres in light mode, night lab in dark
   mode) with Illustrated objects: ink outlines and flat fills on glass, balances and samples. A mole is a tray of 12
   particles. Sizes are exaggerated for the picture; every number is real (booklet masses, StChem).
   Every scene is drawn from a state f (0, 1, 2, …): the stage eases f toward the step the teacher is on, so Back and
   Next step both work and a tap settles the picture at once. Particles never want or take anything (AGENTS.md). */
(function (global) {
  'use strict';
  const A = global.AbDraw;
  const { ball, text, ring, rrect, hexA, shade, mix, ease, clamp, rnd, circ, C } = A;
  const FONT = A.FONT;
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

  // real atom colours (space-filling convention), and a few metals
  const AT = { H: '#f4f6f8', C: '#4a4f57', N: '#3f6fe0', O: '#e5533d', Na: '#a98bd6', Mg: '#7fc75a', Al: '#b9a6a6',
    P: '#f08a2c', S: '#e3c03a', Cl: '#3fbf5f', K: '#8f6fd1', Ca: '#58b4a0', Cu: '#c8743f', Zn: '#a8b2bf', Ag: '#c0c6cf',
    pA: '#7aa6e8', pB: '#f2a65a', pC: '#9ccf6e', pD: '#c58fe0' };
  const RAD = { H: 9, C: 13, N: 13, O: 13, Na: 16, Mg: 15, Al: 15, P: 15, S: 15, Cl: 16, K: 17, Ca: 16, Cu: 14, Zn: 14, Ag: 15,
    pA: 15, pB: 15, pC: 15, pD: 15 };
  const LAB = { pA: 'A', pB: 'B', pC: 'C', pD: 'D' };
  const WHITE_LAB = { C: 1, N: 1, K: 1 };
  const CU = '#c8743f';

  function pal() {
    const p = A.pal();
    p.line = p.dark ? '#cfd8f2' : '#1d2433';
    p.accent = p.dark ? '#8f9bff' : '#4152d9';
    p.air = p.dark ? '#0e1630' : '#f4f7fb';
    p.bridge = p.dark ? '#5cb3ff' : '#1a73d1';        // the mole ratio, moles of A to moles of B (matches --st-bridge in st.css)
    p.right = p.dark ? '#4fe08a' : '#1f8a5b';
    p.wrong = p.dark ? '#ff6b86' : '#c8233f';
    return p;
  }
  function bg(g, W, H, p) { g.fillStyle = p.stage; g.fillRect(0, 0, W, H); }

  // an atom or ion sphere (ink ring in light mode, a glow in dark mode)
  function sphere(g, p, x, y, r, col, lab, labCol, glow) {
    g.save();
    if (p.dark) {
      if (glow !== false) { g.shadowColor = col; g.shadowBlur = glow ? 18 : 8; }
      const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, 0, x, y, r);
      gr.addColorStop(0, shade(col, 0.5)); gr.addColorStop(0.7, col); gr.addColorStop(1, shade(col, -0.25));
      g.fillStyle = gr; circ(g, x, y, r); g.shadowBlur = 0;
    } else { ball(g, x, y, r, col, false); ring(g, x, y, r, p.ink, r < 6 ? 1 : 1.5); }
    if (lab) text(g, lab, x, y + 0.5, labCol || C.ink, Math.max(7, Math.round(r * (lab.length > 3 ? 0.6 : lab.length > 2 ? 0.66 : 0.78))), 700, 'center', 'middle');
    g.restore();
  }
  const atomSphere = (g, p, el, x, y, s, alpha) => {
    g.save(); g.globalAlpha *= alpha == null ? 1 : alpha;
    sphere(g, p, x, y, RAD[el] * (s || 1), AT[el], LAB[el] || el, WHITE_LAB[el] ? '#ffffff' : C.ink, false);
    g.restore();
  };
  function outline(g, p, w) {
    if (p.dark) { g.strokeStyle = '#7fb4ff'; g.lineWidth = 1.5; g.shadowColor = '#6fa8e8'; g.shadowBlur = 7; }
    else { g.strokeStyle = p.line; g.lineWidth = w || 2.2; }
    g.lineJoin = 'round'; g.lineCap = 'round';
  }
  function arrow(g, p, x1, y, x2, alpha, col) {
    g.save(); g.globalAlpha *= alpha == null ? 1 : alpha; g.strokeStyle = col || p.ink; g.fillStyle = col || p.ink; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(x1, y); g.lineTo(x2 - 8, y); g.stroke();
    g.beginPath(); g.moveTo(x2, y); g.lineTo(x2 - 11, y - 6); g.lineTo(x2 - 11, y + 6); g.closePath(); g.fill(); g.restore();
  }
  function plus(g, p, x, y, alpha) { g.save(); g.globalAlpha *= alpha == null ? 1 : alpha; text(g, '+', x, y + 7, p.ink, 22, 700); g.restore(); }
  function zoomRing(g, p, cx, cy, r) {
    g.save(); g.lineWidth = 2.2; g.strokeStyle = p.dark ? '#7fb4ff' : p.line;
    if (p.dark) { g.shadowColor = '#6fa8e8'; g.shadowBlur = 8; }
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); g.restore();
  }
  function connector(g, p, x1, y1, x2, y2, alpha) {
    g.save(); g.globalAlpha *= alpha == null ? 1 : alpha; g.strokeStyle = hexA(p.dark ? '#7fb4ff' : '#1d2433', 0.3); g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore();
  }

  // ---------- glassware and the lab balance ----------
  // Drawn after the teacher's reference pictures (AGENTS.md, Lab equipment references): clear glass with a faint tint and
  // an ink outline, a lip band round the rim that is drawn out into the spout (reworked 2026-12-02), rounded bottom corners, plain graduation marks (no numbers, so the same
  // beaker works in any sim), one white shine; a flat teal balance with a pale display.
  // A beaker: x, y = left edge and rim (top) of the glass; surf = y of the liquid surface (null: empty); liq = { col, a }.
  // o: { inside(): particles, clipped to the liquid · tick: px between graduation marks (default h / 8) · ticks: false for none ·
  //      shadow: false · spout: false for a plain round rim }
  function beaker(g, p, x, y, w, h, surf, liq, o) {
    o = o || {};
    const x1 = x + w, bot = y + h, cx = x + w / 2, ry = clamp(w * 0.055, 3, 10), r = Math.min(18, w * 0.13);
    const wall = w > 80 ? 3.5 : 2.5, bi = Math.max(4, Math.min(8, h * 0.035));   // the glass's thickness: walls, then a heavier base
    const L = Math.max(2, w * 0.025), sp = o.spout === false ? 0 : Math.max(6, w * 0.06), lipW = Math.max(2.5, w * 0.028);   // lip overhang, spout, lip band
    const faint = hexA(p.dark ? '#a9c6f2' : '#1d2433', p.dark ? 0.35 : 0.3);
    const glass = p.dark ? 'rgba(150,185,235,0.06)' : 'rgba(170,198,228,0.16)';
    // the rim: an ellipse round the mouth, a little wider than the walls, drawn out on the left into the pouring spout.
    // k: how far in from the outer edge of the lip (the lip is a band lipW wide)
    const rimPt = (th, k) => {
      const d = Math.atan2(Math.sin(th - Math.PI), Math.cos(th - Math.PI)), b = Math.exp(-((d / 0.42) ** 2));
      return [cx + (w / 2 + L - k) * Math.cos(th) - (sp - k * 0.5) * b, y + Math.max(1, ry - k * 0.45) * Math.sin(th) - sp * 0.42 * b];
    };
    const rim = k => { g.beginPath(); for (let i = 0; i <= 96; i++) { const q = rimPt(i / 96 * 2 * Math.PI, k); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.closePath(); };
    const tipP = rimPt(Math.PI, 0);
    // the body: straight walls and rounded base corners; the right wall flares out to the lip, the left curves out under the spout
    const body = () => {
      g.beginPath(); g.moveTo(tipP[0], tipP[1]); g.quadraticCurveTo(x - 1, y + 1, x, y + sp * 1.3);
      g.lineTo(x, bot - r); g.quadraticCurveTo(x, bot, x + r, bot); g.lineTo(x1 - r, bot); g.quadraticCurveTo(x1, bot, x1, bot - r);
      g.lineTo(x1, y + ry + 4); g.quadraticCurveTo(x1, y + ry * 0.4, x1 + L, y);
    };
    if (o.shadow !== false) {
      g.save(); g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.1)';
      g.beginPath(); g.ellipse(cx + 5, bot + 1, w * 0.53, Math.max(3, ry * 0.8), 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
    // the glass, faintly tinted
    g.save(); body(); g.closePath(); g.fillStyle = glass; g.fill(); g.restore();
    // the liquid inside the glass, the particles in it, then its surface (a lighter ellipse)
    const ri = Math.max(2, r - wall), xl = x + wall, xr = x1 - wall, fl = bot - bi, rxi = w / 2 - wall;
    if (liq && surf != null && surf < fl - 1) {
      g.save(); g.beginPath(); g.moveTo(xl, surf); g.lineTo(xl, fl - ri); g.quadraticCurveTo(xl, fl, xl + ri, fl);
      g.lineTo(xr - ri, fl); g.quadraticCurveTo(xr, fl, xr, fl - ri); g.lineTo(xr, surf);
      g.ellipse(cx, surf, rxi, ry * 0.85, 0, 0, Math.PI, true); g.closePath();
      const gr = g.createLinearGradient(0, surf, 0, bot);
      gr.addColorStop(0, hexA(liq.col, liq.a * 0.85)); gr.addColorStop(1, hexA(shade(liq.col, -0.15), Math.min(0.95, liq.a * 1.15)));
      g.fillStyle = gr; g.fill(); g.clip();
      if (o.inside) o.inside();
      g.restore();
      g.save(); g.beginPath(); g.ellipse(cx, surf, rxi, ry * 0.85, 0, 0, Math.PI * 2);
      g.fillStyle = hexA(shade(liq.col, 0.4), Math.min(0.9, liq.a * 0.7)); g.fill();
      g.strokeStyle = hexA(p.dark ? '#cfe3ff' : shade(liq.col, -0.35), 0.55); g.lineWidth = 1.1; g.stroke(); g.restore();
    }
    // graduation marks up the left side: a spine with ticks off it, every other one longer; no numbers
    if (o.ticks !== false && h > 70) {
      const step = o.tick || h / 8, sx = xl + Math.max(6, w * 0.06), ink = hexA(p.dark ? '#cfd8f2' : '#1d2433', p.dark ? 0.7 : 0.75);
      let k = 1, last = bot;
      g.save(); g.strokeStyle = ink; g.lineCap = 'round';
      for (; bot - step * k > y + h * 0.14 - 0.5; k++) {
        const ty = bot - step * k, major = k % 2 === 0; last = ty;
        g.lineWidth = major ? 2 : 1.4; g.beginPath(); g.moveTo(sx, ty); g.lineTo(sx + w * (major ? 0.13 : 0.075), ty); g.stroke();
      }
      g.lineWidth = 1.6; g.beginPath(); g.moveTo(sx, bot - step * 0.5); g.lineTo(sx, last); g.stroke();
      g.restore();
    }
    // the glass has thickness: an inner line down each wall and across the base
    g.save(); g.strokeStyle = faint; g.lineWidth = 1;
    g.beginPath(); g.moveTo(xl, y + sp * 1.3); g.lineTo(xl, fl - ri); g.quadraticCurveTo(xl, fl, xl + ri, fl);
    g.lineTo(xr - ri, fl); g.quadraticCurveTo(xr, fl, xr, fl - ri); g.lineTo(xr, y + ry + 4); g.stroke();
    g.restore();
    // one white shine streak down the right
    g.save(); g.lineCap = 'round'; g.strokeStyle = p.dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.85)'; g.lineWidth = Math.max(3, w * 0.035);
    g.beginPath(); g.moveTo(x1 - w * 0.1, y + ry + h * 0.1); g.lineTo(x1 - w * 0.1, bot - r - h * 0.08); g.stroke();
    g.restore();
    // the front: walls and the rounded base, then the rim, a lip band all the way round with the spout drawn out of it
    g.save(); outline(g, p, 2.2); body(); g.stroke(); g.restore();
    g.save(); rim(0); g.save(); rim(lipW); g.restore();
    g.beginPath(); for (const k of [0, lipW]) { for (let i = 0; i <= 96; i++) { const q = rimPt((k ? -1 : 1) * i / 96 * 2 * Math.PI, k); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.closePath(); }
    g.fillStyle = p.dark ? 'rgba(190,210,245,0.16)' : 'rgba(222,232,244,0.95)'; g.fill();
    outline(g, p, p.dark ? 1.8 : 2.4); rim(0); g.stroke();
    g.lineWidth = p.dark ? 1.1 : 1.4; g.globalAlpha *= 0.8; rim(lipW); g.stroke();
    g.restore();
  }
  // a top-loading balance, in the lab's blue and orange (the shape after the teacher's reference: flat, no outline):
  // a blue body a little narrower at the top, an orange band along its base, a pale display with a glare and two orange
  // keys beside it, a steel pan on a short post, dark feet, a soft shadow. by = the bench; returns the y of the pan's top.
  function balance(g, p, cx, by, w, reading) {
    const D = p.dark, fh = 5, bh = 34, bot = by - fh, top = bot - bh, inset = 9, x0 = cx - w / 2, x1 = cx + w / 2;
    const C2 = D ? { body: '#2b5fae', base: '#d9731c', pan: '#6b7390', panEdge: '#4b5270', post: '#3c4460', lcd: '#a9d6e6', digit: '#0f2433', key: '#e8862a', foot: '#04070d' }
      : { body: '#2f6fd0', base: '#f28c28', pan: '#e3e7ee', panEdge: '#b9c1ce', post: '#9aa3b2', lcd: '#d6eef6', digit: '#12293a', key: '#f28c28', foot: '#2b2f38' };
    g.save(); g.fillStyle = D ? 'rgba(0,0,0,0.4)' : 'rgba(29,36,51,0.1)';
    g.beginPath(); g.ellipse(cx, by + 1, w * 0.52, 3.5, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.save(); g.fillStyle = C2.foot; rrect(g, x0 + 10, bot - 3, 24, fh + 3, 3); g.fill();
    rrect(g, x1 - 34, bot - 3, 24, fh + 3, 3); g.fill(); g.restore();
    // the body: a little narrower at the top, rounded corners; the orange band along the base
    const bodyPath = () => { g.beginPath(); g.moveTo(cx, top); g.arcTo(x1 - inset, top, x1, bot, 7); g.arcTo(x1, bot, x0, bot, 5);
      g.arcTo(x0, bot, x0 + inset, top, 5); g.arcTo(x0 + inset, top, cx, top, 7); g.closePath(); };
    g.save(); bodyPath(); g.fillStyle = C2.body; g.fill(); g.clip(); g.fillStyle = C2.base; g.fillRect(x0, bot - 7, w, 7); g.restore();
    // the display (left of centre), with two glare streaks, and two orange keys to its right
    const dw = Math.min(w * 0.5, 96), dh = 19, dx = cx - dw / 2 - w * 0.07, dy = top + 5;
    g.save(); rrect(g, dx, dy, dw, dh, 2.5); g.fillStyle = C2.lcd; g.fill(); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.5)';
    [[0.18, 10], [0.34, 5]].forEach(([u, sw]) => { const gx = dx + dw * u; g.beginPath(); g.moveTo(gx, dy + dh); g.lineTo(gx + sw, dy + dh); g.lineTo(gx + sw + dh * 0.7, dy); g.lineTo(gx + dh * 0.7, dy); g.closePath(); g.fill(); });
    g.restore();
    if (reading) text(g, reading, dx + dw - 6, dy + dh / 2 + 0.5, C2.digit, 13.5, 700, 'right', 'middle');
    g.save(); g.fillStyle = C2.key;
    [0, 1].forEach(i => { rrect(g, dx + dw + 7 + i * 15, dy + 4, 11, 11, 3); g.fill(); });
    g.restore();
    // the post and the steel pan
    g.save(); g.fillStyle = C2.post; g.fillRect(cx - w * 0.17, top - 6, w * 0.34, 6);
    rrect(g, cx - w * 0.45, top - 12, w * 0.9, 6, 1.5); g.fillStyle = C2.pan; g.fill();
    g.fillStyle = C2.panEdge; g.fillRect(cx - w * 0.45 + 1.5, top - 7.5, w * 0.9 - 3, 1.5); g.restore();
    return top - 12;
  }
  function weighBoat(g, p, cx, y, w) {
    g.save(); g.beginPath(); g.moveTo(cx - w / 2 - 7, y - 8); g.lineTo(cx + w / 2 + 7, y - 8); g.lineTo(cx + w / 2, y); g.lineTo(cx - w / 2, y); g.closePath();
    g.fillStyle = p.dark ? '#22304d' : '#eef2f7'; g.fill(); outline(g, p, 1.5); g.stroke(); g.restore();
  }
  // a heap of a solid: 'salt' (white cubes), 'sugar' / 'powder' (fine white grains), 'cu' (copper shot)
  function heap(g, p, cx, baseY, w, h, kind, seed) {
    const base = kind === 'cu' ? '#a9592b' : kind === 'salt' ? '#f4f6f9' : '#faf8f1';
    g.save(); g.beginPath();
    g.moveTo(cx - w / 2, baseY); g.bezierCurveTo(cx - w * 0.32, baseY - h * 0.25, cx - w * 0.2, baseY - h, cx, baseY - h);
    g.bezierCurveTo(cx + w * 0.2, baseY - h, cx + w * 0.32, baseY - h * 0.25, cx + w / 2, baseY); g.closePath();
    g.fillStyle = p.dark && kind !== 'cu' ? '#dfe5f0' : base; g.fill();
    outline(g, p, 1.6); g.stroke(); g.shadowBlur = 0;
    g.clip();
    const n = Math.round(w * h / (kind === 'cu' ? 14 : 9));
    for (let i = 0; i < n; i++) {
      const x = cx - w / 2 + rnd(i, seed) * w, y = baseY - rnd(i, seed + 1) * h;
      if (kind === 'cu') { const r = 2.8 + rnd(i, seed + 2) * 0.9; g.fillStyle = CU; circ(g, x, y, r); ring(g, x, y, r, 'rgba(29,36,51,0.55)', 0.8); }
      else {
        const s = kind === 'salt' ? 2.6 : 1.8;
        g.save(); g.translate(x, y); g.rotate(rnd(i, seed + 3) * 1.5);
        g.fillStyle = rnd(i, seed + 4) > 0.5 ? '#ffffff' : (kind === 'salt' ? '#d7dde6' : '#e6e0cf'); g.fillRect(-s / 2, -s / 2, s, s); g.restore();
      }
    }
    g.restore();
  }

  // ---------- a mole: a tray of 12 particles ----------
  // n: how many of the 12 places hold a particle (a fraction of a mole fills fewer); big: the large tray in 1.1
  function moleTray(g, p, x, y, col, o) {
    o = o || {};
    const big = !!o.big, cols = 4, rows = 3, sp = big ? 46 : 12, r = big ? 17 : 4.6;
    const w = cols * sp + (big ? 26 : 10), h = rows * sp + (big ? 26 : 8);
    const n = o.n == null ? 12 : o.n, alpha = o.alpha == null ? 1 : o.alpha;
    g.save(); g.globalAlpha *= alpha;
    rrect(g, x - w / 2, y - h / 2, w, h, big ? 16 : 8);
    g.fillStyle = p.dark ? '#141f38' : '#f1f4f8'; g.fill(); outline(g, p, big ? 2 : 1.6); g.stroke(); g.shadowBlur = 0;
    for (let k = 0; k < 12; k++) {
      const px = x - (cols - 1) * sp / 2 + (k % cols) * sp, py = y - (rows - 1) * sp / 2 + Math.floor(k / cols) * sp;
      const fill = clamp(n - k, 0, 1);
      if (fill < 1) { g.save(); g.strokeStyle = hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.18); g.lineWidth = 1.3; g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.stroke(); g.restore(); }
      if (fill > 0) {
        g.save(); g.globalAlpha *= fill; const s = 0.6 + 0.4 * fill;
        if (Array.isArray(col)) { const rr = r * s * 0.74; sphere(g, p, px - rr * 0.62, py, rr, col[0], '', '', false); sphere(g, p, px + rr * 0.62, py, rr, col[1], '', '', false); }
        else sphere(g, p, px, py, r * s, col, big ? o.lab : '', o.labCol || C.ink, false);
        g.restore();
      }
    }
    g.restore();
    return { w, h };
  }

  // ---------- atoms that rearrange: every atom has a start and an end place ----------
  // templates: [element, dx, dy] for each atom of one particle
  const TPL = {
    Na: [['Na', 0, 0]], Mg: [['Mg', 0, 0]], Cl2: [['Cl', -13, 0], ['Cl', 13, 0]], O2: [['O', -11, 0], ['O', 11, 0]], H2: [['H', -8, 0], ['H', 8, 0]],
    NaCl: [['Na', -14, 0], ['Cl', 15, 0]], MgO: [['Mg', -13, 0], ['O', 13, 0]], H2O: [['H', -15, 8], ['H', 15, 8], ['O', 0, -3]],
    HCl: [['H', -15, 0], ['Cl', 6, 0]], MgCl2: [['Cl', -26, 0], ['Cl', 26, 0], ['Mg', 0, 0]],
    CH4: [['H', -14, -12], ['H', 14, -12], ['H', -14, 12], ['H', 14, 12], ['C', 0, 0]],
    CO2: [['O', -24, 0], ['O', 24, 0], ['C', 0, 0]], NaOH: [['Na', -20, 0], ['H', 21, -8], ['O', 6, 0]],
    AgNO3: [['Ag', -26, 0], ['O', 12, -19], ['O', 28, 9], ['O', -2, 11], ['N', 12, 0]],
    NaNO3: [['Na', -26, 0], ['O', 12, -19], ['O', 28, 9], ['O', -2, 11], ['N', 12, 0]],
    AgCl: [['Ag', -14, 0], ['Cl', 16, 0]],
    CH3OH: [['H', 21, -9], ['H', -18, -11], ['H', -19, 10], ['H', -5, 15], ['C', -8, 0], ['O', 12, 0]],
    pA: [['pA', 0, 0]], pB: [['pB', 0, 0]], pAB: [['pA', -14, 0], ['pB', 14, 0]], pBC: [['pB', -14, 0], ['pC', 14, 0]],
    pAC: [['pA', -14, 0], ['pC', 14, 0]], pCD: [['pC', -14, 0], ['pD', 14, 0]], pAD: [['pA', -14, 0], ['pD', 14, 0]], pCB: [['pC', -14, 0], ['pB', 14, 0]]
  };
  // R, P: [[template, x, y, scale?]]. Each reactant atom is matched to the nearest free product place of the same element.
  function build(R, P, s) {
    s = s || 1;
    const place = list => [].concat(...list.map(([k, x, y]) => TPL[k].map(([el, dx, dy]) => ({ el, x: x + dx * s, y: y + dy * s }))));
    const from = place(R), to = place(P), atoms = [];
    from.forEach(a => {
      let bi = -1, bd = Infinity;
      to.forEach((b, i) => { if (b.used || b.el !== a.el) return; const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2; if (d < bd) { bd = d; bi = i; } });
      if (bi < 0) throw new Error('atoms do not balance: ' + a.el);
      to[bi].used = true; atoms.push({ el: a.el, x0: a.x, y0: a.y, x1: to[bi].x, y1: to[bi].y });
    });
    if (to.some(b => !b.used)) throw new Error('atoms do not balance');
    return { atoms, s };
  }
  // k: 0 reactants, 1 products. Hydrogens first so the bigger atoms sit over them.
  function drawAtoms(g, p, B, k, t, lift) {
    const pos = B.atoms.map((a, i) => ({ el: a.el, x: lerp(a.x0, a.x1, k) + Math.sin(t * 1.6 + i) * 0.8,
      y: lerp(a.y0, a.y1, k) - Math.sin(Math.PI * k) * (lift == null ? 10 + (i % 3) * 7 : lift) + Math.cos(t * 1.3 + i) * 0.8 }));
    pos.filter(a => a.el === 'H').forEach(a => atomSphere(g, p, a.el, a.x, a.y, B.s));
    pos.filter(a => a.el !== 'H').forEach(a => atomSphere(g, p, a.el, a.x, a.y, B.s));
  }

  // ---------- 1.1 One mole, four substances ----------
  // Sample sizes follow each real volume: water 18.0 mL, NaCl ≈ 27 cm³, Cu ≈ 7.1 cm³, sucrose ≈ 215 cm³ (width ∝ ∛V)
  const SAMPLES = [
    { key: 'water', f: 'H₂O', mass: 18.0, vol: 18 }, { key: 'salt', f: 'NaCl', mass: 58.5, vol: 27 },
    { key: 'cu', f: 'Cu', mass: 63.5, vol: 7.1 }, { key: 'sugar', f: 'C₁₂H₂₂O₁₁', mass: 342.0, vol: 215 }
  ];
  function zoomParticles(g, p, key, cx, cy, r, t) {
    const k = r / 40;
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = key === 'water' ? p.water : p.air; g.fill(); g.clip();
    if (key === 'water') {
      [[-16, -14], [14, -10], [-8, 16], [18, 16], [0, -2]].forEach(([dx, dy], i) => {
        const x = cx + (dx + Math.sin(t * 1.3 + i * 2) * 3) * k, y = cy + (dy + Math.cos(t * 1.1 + i) * 3) * k, a = t * 0.6 + i * 1.7;
        [38, 142].forEach(d => { const q = a + d * Math.PI / 180; sphere(g, p, x + Math.cos(q) * 7 * k, y + Math.sin(q) * 7 * k, 4.2 * k, AT.H, '', '', false); });
        sphere(g, p, x, y, 7 * k, AT.O, '', '', false);
      });
    } else if (key === 'salt') {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const na = (i + j) % 2 === 0, x = cx + ((i - 1) * 21 + Math.sin(t * 7 + i + j) * 0.6) * k, y = cy + (j - 1) * 21 * k;
        sphere(g, p, x, y, (na ? 8.5 : 11.5) * k, na ? '#eef1f6' : '#dfe4ec', na ? 'Na⁺' : 'Cl⁻', C.ink, false);
      }
    } else if (key === 'cu') {
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const x = cx + ((i - 1.5) * 21 + (j % 2) * 10.5 - 5) * k, y = cy + ((j - 1.5) * 18 + Math.sin(t * 6 + i * 2 + j) * 0.5) * k;
        sphere(g, p, x, y, 10.5 * k, CU, 'Cu', '#ffffff', false);
      }
    } else { // one sucrose molecule, simplified: two rings joined by an O, with OH groups
      const rot = t * 0.25, pts = [];
      for (let q = 0; q < 6; q++) pts.push({ s: q === 0 ? 'O' : 'C', a: q / 6 * Math.PI * 2, R: 11, ox: -13, oy: 1 });
      for (let q = 0; q < 5; q++) pts.push({ s: q === 0 ? 'O' : 'C', a: q / 5 * Math.PI * 2 + 0.6, R: 10, ox: 15, oy: -2 });
      pts.push({ s: 'O', a: 0, R: 0, ox: 1, oy: -4 });
      [[-27, -13], [-28, 13], [-12, 18], [29, -13], [27, 12], [12, -18]].forEach(([x, y]) => pts.push({ s: 'O', a: 0, R: 0, ox: x, oy: y, oh: true }));
      const cr = Math.cos(rot * 0.3), sr = Math.sin(rot * 0.3);
      const pos = pts.map(q => { const x0 = q.ox + Math.cos(q.a + rot) * q.R, y0 = q.oy + Math.sin(q.a + rot) * q.R; return { s: q.s, oh: q.oh, x: cx + (x0 * cr - y0 * sr * 0.3) * k, y: cy + (y0 + x0 * sr * 0.15) * k }; });
      pos.filter(q => q.oh).forEach(q => sphere(g, p, q.x + (q.x > cx ? 5 : -5) * k, q.y - 4 * k, 3.6 * k, AT.H, '', '', false));
      pos.forEach(q => sphere(g, p, q.x, q.y, (q.s === 'C' ? 6.2 : 5.6) * k, AT[q.s], '', '', false));
    }
    g.restore();
    zoomRing(g, p, cx, cy, r);
  }
  // f: 0 the four samples weighed · 1 the zooms open, "6.02 × 10²³ particles"
  function moleSamples(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const colW = W / 4, z = ease(clamp(f, 0, 1));
    SAMPLES.forEach((s, i) => {
      const cx = colW * (i + 0.5), by = H - 42, t0 = 0.2 + i * 0.45;
      const drop = ease(seg(t, t0, t0 + 0.45)), count = ease(seg(t, t0 + 0.45, t0 + 1.2));
      const panY = balance(g, p, cx, by, 140, (s.mass * count).toFixed(1) + ' g');
      const off = (1 - drop) * -60;
      if (drop > 0) {
        if (s.key === 'water') beaker(g, p, cx - 23, panY - 48 + off, 46, 48, panY - 48 + off + 18, { col: p.dark ? '#3a6aa8' : '#7fb3d9', a: p.dark ? 0.55 : 0.45 });
        else {
          const w = 18 * Math.cbrt(s.vol), h = w * (s.key === 'cu' ? 0.42 : 0.48);
          weighBoat(g, p, cx, panY + off, w); heap(g, p, cx, panY - 7 + off, w, h, s.key, 10 + i * 7);
        }
      }
      if (z > 0.02) {
        g.save(); g.globalAlpha = z; const zr = 62, zy = 92;
        connector(g, p, cx, zy + zr, cx, panY - 40);
        zoomParticles(g, p, s.key, cx, zy, zr, t); g.restore();
      }
      text(g, '1 mol ' + s.f, cx, H - 14, p.ink, 15, 700);
    });
    g.save(); g.globalAlpha = z; text(g, 'Each sample: 6.02 × 10²³ particles', W / 2, 18, p.ink, 15, 700); g.restore();
  }

  // ---------- unit analysis drawn on a canvas (the stage's .ua-* look: fractions stacked, cancelled units struck
  // with a diagonal line, corner to corner). items: 'text', { x: 'mol Ca' } struck through, { f: [top], b: [bottom] }
  // xk: 0 … 1, how far the strokes have drawn in (the crossing out is the last check, teacher 2026-12-03); default 1
  function uaPiece(g, it, size) {
    if (typeof it === 'string' || it.x != null) { g.font = '600 ' + size + 'px ' + FONT; return g.measureText(typeof it === 'string' ? it : it.x).width; }
    const fs = size * 0.9, pad = size * 0.3;
    return Math.max(uaWidth(g, it.f, fs), uaWidth(g, it.b, fs)) + pad * 2;
  }
  function uaWidth(g, items, size) { return items.reduce((s, it) => s + uaPiece(g, it, size), 0); }
  function uaRun(g, p, items, x, y, size, col, xk) {   // x: left edge, y: baseline
    const k = xk == null ? 1 : xk;
    items.forEach(it => {
      const w = uaPiece(g, it, size);
      if (typeof it === 'string' || it.x != null) {
        text(g, typeof it === 'string' ? it : it.x, x, y, col, size, 600, 'left');
        if (it.x != null && k > 0) {
          const y0 = y + size * 0.16, y1 = y - size * 0.74;
          g.save(); g.strokeStyle = p.accent; g.lineWidth = Math.max(1.6, size * 0.11); g.lineCap = 'round';
          g.beginPath(); g.moveTo(x, y0); g.lineTo(x + w * k, y0 + (y1 - y0) * k); g.stroke(); g.restore();
        }
      } else {
        const fs = size * 0.9, mid = y - size * 0.33, tw = uaWidth(g, it.f, fs), bw = uaWidth(g, it.b, fs);
        uaRun(g, p, it.f, x + (w - tw) / 2, mid - size * 0.22, fs, col, k);
        uaRun(g, p, it.b, x + (w - bw) / 2, mid + size * 0.88, fs, col, k);
        g.save(); g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x + size * 0.12, mid); g.lineTo(x + w - size * 0.12, mid); g.stroke(); g.restore();
      }
      x += w;
    });
  }
  // centred on cx; shrinks to fit maxW
  function ua(g, p, items, cx, y, size, maxW, col, xk) {
    let w = uaWidth(g, items, size);
    if (maxW && w > maxW) { size *= maxW / w; w = uaWidth(g, items, size); }
    uaRun(g, p, items, cx - w / 2, y, size, col || p.ink, xk);
  }

  // ---------- 1.1 Molar mass: Ca₃(PO₄)₂ breaks into its atoms ----------
  // f: 0 the formula · 1 3 Ca · 2 2 P · 3 8 O (brackets multiplied out) · 4 all counted · 5 the units that cancel are
  // crossed out, the last check (teacher, 2026-12-03).
  // Under each group, its unit analysis (3 mol Ca × 40.1 g Ca / 1 mol Ca = 120.3 g Ca); at 4 they add to the molar mass.
  // rows: StChem.tally() rows ({ el, n, m, sub }); total: the molar mass
  function molarTally(g, W, H, f, t, rows, total) {
    const p = pal(); bg(g, W, H, p);
    text(g, 'Ca₃(PO₄)₂', W / 2, 56, p.ink, 38, 700);
    const colW = W / 3;
    const lay = { Ca: k => [(k - 1) * 40, 0], P: k => [(k - 0.5) * 38, 0], O: k => [((k % 4) - 1.5) * 32, (Math.floor(k / 4) - 0.5) * 32] };
    const AY = 140, CY = 226, RY = 272;   // atoms, the unit analysis, its result
    rows.forEach((r, gi) => {
      const a = ease(seg(f, gi, gi + 1)); if (a <= 0) return;
      const gx = colW * (gi + 0.5);
      for (let k = 0; k < r.n; k++) {
        const [dx, dy] = lay[r.el](k), x = lerp(W / 2 + (gi - 1) * 60, gx + dx, a), y = lerp(56, AY + dy, a);
        atomSphere(g, p, r.el, x, y, 1.15, a);
      }
      const c = seg(f, gi + 0.45, gi + 1); if (c <= 0) return;
      g.save(); g.globalAlpha = c;
      ua(g, p, [r.n + ' ', { x: 'mol ' + r.el }, ' × ', { f: [r.m.toFixed(1) + ' g ' + r.el], b: ['1 ', { x: 'mol ' + r.el }] }], gx, CY, 18, colW - 24, null, ease(seg(f, 4, 4.7)));
      text(g, '= ' + r.sub.toFixed(1) + ' g ' + r.el, gx, RY, p.ink, 19, 700);
      g.restore();
    });
    const b = seg(f, 2.3, 3); // the bracket: 4 O × 2
    if (b > 0) { g.save(); g.globalAlpha = b * (1 - 0.6 * seg(f, 3.5, 4)); text(g, '(PO₄)₂: 4 × 2 = 8 O', W / 2, 96, p.accent, 15, 700); g.restore(); }
    const all = ease(seg(f, 3, 4));
    if (all > 0) {
      const y0 = RY + 14, y1 = RY + 26, l = colW * 0.5 - 70, rr = W - colW * 0.5 + 70;
      g.save(); g.globalAlpha = all; g.strokeStyle = p.accent; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(l, y0); g.quadraticCurveTo(l, y1, l + 20, y1); g.lineTo(W / 2 - 14, y1); g.lineTo(W / 2, y1 + 12); g.lineTo(W / 2 + 14, y1);
      g.lineTo(rr - 20, y1); g.quadraticCurveTo(rr, y1, rr, y0); g.stroke();
      text(g, 'Ca₃(PO₄)₂ = ' + rows.map(r => r.sub.toFixed(1)).join(' + ') + ' = ' + total.toFixed(1) + ' g/mol', W / 2, y1 + 44, p.accent, 22, 700);
      g.restore();
    }
  }

  // ---------- 1.2 The language of a reaction: a live reaction ----------
  // CH₄ + 2 O₂ → CO₂ + 2 H₂O, played over and over: the reactants drift, rearrange, the products drift, then it
  // starts again. lit: the part of the equation lit beside it. 'react' and 'arrow' hold the reactants (steps 1 and 2,
  // teacher 2026-12-02). 'prod' (step 3) first plays the
  // rearranging from wherever the atoms are, then holds the products (teacher, 2026-12-02). On every other step the
  // loop runs on its own clock: Next step never restarts it (teacher, 2026-12-02); after Products it goes on from there.
  let LIVE = null;
  const LOOP = 5.8;   // 1.6 s reactants · 1.6 s rearranging · 2 s products · 0.6 s fade back
  function loopAt(u) {
    const k = u < 1.6 ? 0 : u < 3.2 ? ease((u - 1.6) / 1.6) : 1;
    const fade = u > LOOP - 0.6 ? 1 - (u - (LOOP - 0.6)) / 0.6 : u < 0.3 ? u / 0.3 : 1;
    return { k, fade };
  }
  function liveReaction(g, W, H, t, lit) {
    const p = pal(); bg(g, W, H, p);
    if (!LIVE || LIVE.W !== W) {
      const L = W * 0.27, R = W * 0.73;
      LIVE = { W, B: build([['CH4', L, H * 0.24], ['O2', L, H * 0.5], ['O2', L, H * 0.74]], [['CO2', R, H * 0.24], ['H2O', R, H * 0.5], ['H2O', R, H * 0.76]], 1.5),
        lit: lit, since: t, last: t, u: 0, k: 0, k0: 0 };
    }
    const S = LIVE;
    if (t < S.last) { S.u = 0; S.since = t; S.k = 0; }       // the picture started again (a new load, or a tap)
    const step = Math.min(0.5, t - S.last); S.last = t;
    if (lit !== S.lit) {                                     // only Reactants, Arrow and Products change what the atoms do
      if (lit === 'react' || lit === 'arrow' || lit === 'prod') { S.k0 = S.k; S.since = t; }
      S.lit = lit;
    }
    const dt = t - S.since;
    let k, fade = 1;
    if (lit === 'react' || lit === 'arrow') { k = 0; S.u = 0.3; if (S.k0 > 0) fade = Math.min(1, dt / 0.3); }
    else if (lit === 'prod') { k = S.k0 >= 1 ? 1 : lerp(S.k0, 1, ease(clamp((dt - 0.4) / 1.8, 0, 1))); S.u = 3.2; }
    else { S.u = (S.u + step) % LOOP; const L = loopAt(S.u); k = L.k; fade = L.fade; }
    S.k = k;
    g.save(); g.globalAlpha = fade;
    drawAtoms(g, p, S.B, k, t);
    g.restore();
    const lab = (s, x, on) => text(g, s, x, H - 12, on ? p.accent : p.dim, 14, on ? 700 : 600);
    lab('reactants', W * 0.27, lit === 'react'); lab('products', W * 0.73, lit === 'prod');
  }

  // ---------- 1.1 Grams ↔ moles: the balance and a tray ----------
  // spec: { dir: 'g2m' | 'm2g', f: 'NaCl', lab, col, mass, mol, kind, w }
  // f: 0 the given amount · 1 the conversion (an arrow) · 2 the answer appears
  function convert(g, W, H, spec, f, t) {
    const p = pal(); bg(g, W, H, p);
    const bx = 200, by = H - 50, tx = 545, ty = 128, n12 = spec.mol * 12;
    const m2g = spec.dir === 'm2g';
    const showMass = m2g ? ease(seg(f, 1.2, 2)) : 1, count = m2g ? showMass : ease(seg(t, 0.2, 1.0));
    const panY = balance(g, p, bx, by, 180, (spec.mass * count).toFixed(1) + ' g');
    if (showMass > 0) {
      const off = (1 - (m2g ? ease(seg(f, 1.2, 1.6)) : 1)) * -60;
      weighBoat(g, p, bx, panY + off, spec.w); heap(g, p, bx, panY - 7 + off, spec.w, spec.w * 0.46, spec.kind, 21);
    }
    text(g, spec.mass.toFixed(1) + ' g ' + spec.lab, bx, H - 12, p.ink, 16, 700);
    const fill = Math.round(n12) * (m2g ? 1 : ease(seg(f, 1.2, 2)));
    moleTray(g, p, tx, ty, spec.col, { big: true, n: fill, lab: spec.lab });
    text(g, '1 mol, scaled to 12', tx, ty + 96, p.dim, 12.5, 600);
    const ans = m2g ? 1 : seg(f, 1.6, 2);
    if (ans > 0) { g.save(); g.globalAlpha = ans; text(g, spec.molText + ' ' + spec.lab, tx, H - 12, p.ink, 16, 700); g.restore(); }
    const ar = ease(seg(f, 0.2, 1));
    if (ar > 0) {
      g.save(); g.globalAlpha = ar; g.strokeStyle = p.accent; g.fillStyle = p.accent; g.lineWidth = 3;
      const x1 = m2g ? tx - 150 : bx + 110, x2 = m2g ? bx + 110 : tx - 150, y = 150;
      g.beginPath(); g.moveTo(x1, y); g.quadraticCurveTo((x1 + x2) / 2, y - 50, x2, y); g.stroke();
      const dir = x2 > x1 ? 1 : -1; g.beginPath(); g.moveTo(x2, y); g.lineTo(x2 - dir * 13, y - 10); g.lineTo(x2 - dir * 4, y - 14); g.closePath(); g.fill();
      g.restore();
    }
  }

  // ---------- 1.2 Types of reactions ----------
  // pattern row (letters) and a real example (real atom colours). f: 0 reactants · 1 the pattern reacts · 2 the example
  const CHIP = (g, p, x, y, s, alpha) => {
    g.save(); g.globalAlpha *= alpha; g.font = '700 17px ' + FONT; const w = g.measureText(s).width + 26;
    rrect(g, x - w / 2, y - 18, w, 36, 18); g.fillStyle = p.dark ? '#141f38' : '#f1f4f8'; g.fill(); outline(g, p, 1.8); g.stroke(); g.shadowBlur = 0;
    text(g, s, x, y + 6, p.ink, 17, 700); g.restore();
  };
  const TYPES = {
    synth: { pat: { R: [['pA', 120], ['pB', 260]], P: [['pAB', 560]], plus: [190], plusP: [], eq: 'A + B → AB' },
             ex: { R: [['Na', 80], ['Na', 135], ['Cl2', 270]], P: [['NaCl', 520], ['NaCl', 650]], plus: [200], plusP: [585] } },
    decomp: { pat: { R: [['pAB', 190]], P: [['pA', 520], ['pB', 650]], plus: [], plusP: [585], eq: 'AB → A + B' },
              ex: { R: [['H2O', 130], ['H2O', 240]], P: [['H2', 480], ['H2', 560], ['O2', 670]], plus: [185], plusP: [520, 615] } },
    single: { pat: { R: [['pA', 110], ['pBC', 260]], P: [['pAC', 530], ['pB', 670]], plus: [180], plusP: [605], eq: 'A + BC → AC + B' },
              ex: { R: [['Mg', 70], ['HCl', 190], ['HCl', 290]], P: [['MgCl2', 530], ['H2', 670]], plus: [125], plusP: [605] } },
    double: { pat: { R: [['pAB', 130], ['pCD', 280]], P: [['pAD', 530], ['pCB', 670]], plus: [205], plusP: [600], eq: 'AB + CD → AD + CB' },
              ex: { R: [['AgNO3', 110], ['NaCl', 280]], P: [['AgCl', 520], ['NaNO3', 660]], plus: [200], plusP: [585] } },
    comb: { chips: { R: ['fuel', 'O₂'], P: ['CO₂', 'H₂O'] },
            ex: { R: [['CH4', 80], ['O2', 205], ['O2', 290]], P: [['CO2', 500], ['H2O', 610], ['H2O', 690]], plus: [140], plusP: [555] } },
    neut: { chips: { R: ['acid', 'base'], P: ['salt', 'water'] },
            ex: { R: [['HCl', 110], ['NaOH', 270]], P: [['NaCl', 530], ['H2O', 660]], plus: [190], plusP: [595] } }
  };
  const BUILT = {};
  function typeRow(key, row, y) {
    const id = key + row + y;
    if (!BUILT[id]) { const s = TYPES[key][row]; BUILT[id] = build(s.R.map(([k, x]) => [k, x, y]), s.P.map(([k, x]) => [k, x, y]), 1.25); }
    return BUILT[id];
  }
  function reactionType(g, W, H, key, f, t) {
    const p = pal(); bg(g, W, H, p);
    const T = TYPES[key], y1 = 92, y2 = 250, ax1 = 365, ax2 = 425;
    text(g, 'Pattern', 16, 30, p.dim, 13, 700, 'left'); text(g, 'Example', 16, 188, p.dim, 13, 700, 'left');
    g.save(); g.strokeStyle = p.dark ? '#26304d' : '#e3e7ee'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(14, 168); g.lineTo(W - 14, 168); g.stroke(); g.restore();
    const k1 = ease(seg(f, 0, 1)), k2 = ease(seg(f, 1, 2));
    arrow(g, p, ax1, y1, ax2); arrow(g, p, ax1, y2, ax2);
    if (T.chips) {
      [[T.chips.R[0], 120], [T.chips.R[1], 270]].forEach(([s, x]) => CHIP(g, p, x, y1, s, 1));
      plus(g, p, 195, y1);
      [[T.chips.P[0], 530], [T.chips.P[1], 670]].forEach(([s, x]) => CHIP(g, p, x, y1, s, k1));
      plus(g, p, 600, y1, k1);
    } else {
      T.pat.plus.forEach(x => plus(g, p, x, y1, 1 - k1)); T.pat.plusP.forEach(x => plus(g, p, x, y1, k1));
      drawAtoms(g, p, typeRow(key, 'pat', y1), k1, t, 20);
      text(g, T.pat.eq, W / 2, y1 + 54, p.dim, 15, 700);
    }
    T.ex.plus.forEach(x => plus(g, p, x, y2, 1 - k2)); T.ex.plusP.forEach(x => plus(g, p, x, y2, k2));
    drawAtoms(g, p, typeRow(key, 'ex', y2), k2, t);
  }

  // ---------- 1.2 Why we balance: Mg + O₂ → MgO ----------
  // f: 0 Mg + O₂ → MgO · 1 … → 2 MgO · 2 2 Mg + O₂ → 2 MgO
  function balancing(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const s = Math.round(clamp(f, 0, 2));
    const app = at => clamp(f - at + 1, 0, 1);         // a particle that first appears at state `at`
    const ay = 104;
    arrow(g, p, 360, ay, 420);
    // left: Mg atoms (the second appears at state 2), one O₂
    [[0, 0], [1, 2]].forEach(([i, at]) => { const a = app(at); if (a > 0) atomSphere(g, p, 'Mg', 120, ay + (i - 0.5) * 48 * (app(2)) , 1.3, a); });
    plus(g, p, 195, ay);
    atomSphere(g, p, 'O', 255, ay, 1.3); atomSphere(g, p, 'O', 289, ay, 1.3);
    // right: MgO units (the second appears at state 1)
    [[0, 0], [1, 1]].forEach(([i, at]) => {
      const a = app(at); if (a <= 0) return;
      const y = ay + (i - 0.5) * 50 * app(1);
      atomSphere(g, p, 'Mg', 540, y, 1.3, a); atomSphere(g, p, 'O', 576, y, 1.3, a);
    });
    // the atom tally
    const L = { Mg: [1, 1, 2][s], O: 2 }, R = { Mg: [1, 2, 2][s], O: [1, 2, 2][s] };
    g.save(); g.strokeStyle = p.dark ? '#26304d' : '#e3e7ee'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(14, 192); g.lineTo(W - 14, 192); g.stroke(); g.restore();
    text(g, 'Reactants', 220, 220, p.dim, 13, 700); text(g, 'Products', 560, 220, p.dim, 13, 700);
    [['Mg', 256], ['O', 306]].forEach(([el, y]) => {
      text(g, el, 40, y + 6, p.ink, 17, 700, 'left');
      for (let i = 0; i < L[el]; i++) atomSphere(g, p, el, 180 + i * 34, y, 0.95);
      for (let i = 0; i < R[el]; i++) atomSphere(g, p, el, 520 + i * 34, y, 0.95);
      const ok = L[el] === R[el];
      text(g, ok ? '✓' : '✗', 700, y + 8, ok ? p.right : p.wrong, 24, 700);
      text(g, L[el] + '', 330, y + 6, p.ink, 17, 700); text(g, R[el] + '', 650, y + 6, p.ink, 17, 700);
    });
  }

  // ---------- 1.2 Atoms, moles, grams (only the first couple of examples: strategy principle 1) ----------
  // f: 0 the reactant atoms · 1 the atoms rearrange · 2 the moles · 3 the grams · 4 (Mg only) NOT 2 g Mg + 1 g O₂ → 2 g MgO
  const ROWS = {
    mg: { eq: '2 Mg + O₂ → 2 MgO', R: [['Mg', 170], ['Mg', 225], ['O2', 360]], P: [['MgO', 585], ['MgO', 670]],
          mol: [[[170, 230], AT.Mg, '2 mol Mg', 200], [[360], [AT.O, AT.O], '1 mol O₂', 360], [[590, 668], [AT.Mg, AT.O], '2 mol MgO', 628]],
          grams: [[200, 48.6, AT.Mg], [360, 32.0, AT.O], [628, 80.6, '#cdd3dc']], wrong: '2 g Mg + 1 g O₂ → 2 g MgO' },
    h2: { eq: '2 H₂ + O₂ → 2 H₂O', R: [['H2', 170], ['H2', 230], ['O2', 360]], P: [['H2O', 585], ['H2O', 670]],
          mol: [[[170, 230], [AT.H, AT.H], '2 mol H₂', 200], [[360], [AT.O, AT.O], '1 mol O₂', 360], [[590, 668], [AT.O, AT.H], '2 mol H₂O', 628]],
          grams: [[200, 4.0, '#dfe4ec'], [360, 32.0, AT.O], [628, 36.0, '#cdd3dc']] }
  };
  function rows(g, W, H, key, f, t) {
    const p = pal(); bg(g, W, H, p);
    const S = ROWS[key], Y = { at: 92, mol: 186, gr: 282 };
    text(g, S.eq, W / 2, 34, p.ink, 22, 700);
    [['Atoms', Y.at], ['Moles', Y.mol], ['Grams', Y.gr]].forEach(([s, y]) => text(g, s, 18, y + 5, p.dim, 14, 700, 'left'));
    if (!BUILT['rows' + key]) BUILT['rows' + key] = build(S.R.map(([k, x]) => [k, x, Y.at]), S.P.map(([k, x]) => [k, x, Y.at]), 1.15);
    const k = ease(seg(f, 0, 1));
    plus(g, p, 295, Y.at, 1 - k * 0.6); arrow(g, p, 450, Y.at, 515);
    drawAtoms(g, p, BUILT['rows' + key], k, t);
    const m = ease(seg(f, 1, 2));
    if (m > 0) {
      plus(g, p, 295, Y.mol, m); arrow(g, p, 450, Y.mol, 515, m);
      S.mol.forEach(([xs, col, lab, lx]) => { xs.forEach(x => moleTray(g, p, x, Y.mol - 8, col, { alpha: m })); g.save(); g.globalAlpha = m; text(g, lab, lx, Y.mol + 42, p.ink, 15, 700); g.restore(); });
    }
    const gm = ease(seg(f, 2, 3));
    if (gm > 0) {
      plus(g, p, 295, Y.gr, gm); arrow(g, p, 450, Y.gr, 515, gm);
      S.grams.forEach(([x, mass, col]) => {
        const w = Math.max(2, mass * 1.9 * gm), y = Y.gr - 18;
        g.save(); rrect(g, x - w / 2, y, w, 20, 10);
        const gr = g.createLinearGradient(0, y, 0, y + 20); gr.addColorStop(0, shade(col, 0.3)); gr.addColorStop(1, col); g.fillStyle = gr;
        if (p.dark) { g.shadowColor = col; g.shadowBlur = 10; } g.fill(); g.restore();
        g.save(); g.globalAlpha = gm; text(g, mass.toFixed(1) + ' g', x, Y.gr + 26, p.ink, 15, 700); g.restore();
      });
      g.save(); g.globalAlpha = seg(f, 2.6, 3);
      const [a, b, c] = S.grams.map(x => x[1].toFixed(1));
      text(g, a + ' g + ' + b + ' g = ' + c + ' g', W / 2, Y.gr + 62, p.dim, 15, 600); g.restore();
    }
    // the mistake the coefficients invite, as its own row: NOT 2 g Mg + 1 g O₂ → 2 g MgO, struck through (teacher, 2026-12-02)
    const w = seg(f, 3.2, 4);
    if (S.wrong && w > 0) {
      const y = Y.gr + 112, s = S.wrong;
      g.save(); g.globalAlpha = w;
      text(g, 'NOT', 18, y + 5, p.wrong, 16, 700, 'left');
      text(g, s, W / 2, y + 5, p.ink, 19, 700);
      g.font = '700 19px ' + FONT; const tw = g.measureText(s).width, x0 = W / 2 - tw / 2;
      g.strokeStyle = p.wrong; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x0 - 4, y); g.lineTo(x0 + tw + 4, y); g.stroke();
      text(g, '✗', x0 + tw + 22, y + 7, p.wrong, 22, 700); g.restore();
    }
  }

  // a curved arrow from (x0, y0) to its tip (x2, y2), bending toward (cx, cy). The head points along the curve's end
  // and the line stops at the head's base, so a see-through stroke never doubles up under it. Stroke style set by the caller.
  function arc(g, x0, y0, cx, cy, x2, y2, hl) {
    const dx = x2 - cx, dy = y2 - cy, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
    const bx = x2 - ux * hl * 0.85, by = y2 - uy * hl * 0.85;   // the head's base, where the line ends
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx + (bx - x2) * 0.5, cy + (by - y2) * 0.5, bx, by); g.stroke();
    const hw = hl * 0.5;
    g.fillStyle = g.strokeStyle; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x2, y2);
    g.lineTo(x2 - ux * hl - uy * hw, y2 - uy * hl + ux * hw);
    g.lineTo(x2 - ux * hl * 0.78, y2 - uy * hl * 0.78);
    g.lineTo(x2 - ux * hl + uy * hw, y2 - uy * hl - ux * hw);
    g.closePath(); g.fill();
  }

  // ---------- 1.2 The stoichiometry bridge ----------
  // spec: { nodes: [[title, value], …], facs: [[num, den, caption], …] } draws each factor over its arc;
  // or { nodes, caps: [caption, …] } for a short bridge with captions only (the unit analysis is above it, in the page).
  // 3 to 5 nodes. spec.ratio: the arc that is the mole ratio (default 1; -1 for none). It is blue: its arc, its factor and
  // the mole boxes at both ends (teacher, 2026-12-02). f: the token sits at node f.
  function bridge(g, W, H, spec, f) {
    const p = pal(); bg(g, W, H, p);
    const n = spec.nodes.length, short = !spec.facs, oy = short ? -50 : 0, ri = spec.ratio == null ? 1 : spec.ratio;
    const gap = (W - 20) / n, xs = spec.nodes.map((_, k) => 10 + gap * (k + 0.5));
    const ny = 168 + oy, bw = Math.min(168, gap - 22), bh = 60, ctl = 78 + oy, top = ny - bh / 2, inset = Math.min(36, bw * 0.24);
    const blueBox = k => ri >= 0 && (k === ri || k === ri + 1);
    for (let k = 0; k < n - 1; k++) {
      const x1 = xs[k] + inset, x2 = xs[k + 1] - inset, mx = (x1 + x2) / 2, ratio = k === ri, col = ratio ? p.bridge : p.ink;
      g.save(); g.strokeStyle = ratio ? p.bridge : hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.5); g.lineWidth = ratio ? 3.5 : 2.4;
      arc(g, x1, top - 3, mx, ctl, x2, top - 4, ratio ? 15 : 12); g.restore();
      if (short) { text(g, spec.caps[k], mx, 26, ratio ? p.bridge : p.dim, n > 4 ? 13 : 14, ratio ? 700 : 600); continue; }
      const [num, den, cap] = spec.facs[k], fy = 34;
      g.font = '700 14px ' + FONT; const fw = Math.max(g.measureText(num).width, g.measureText(den).width) + 10;
      text(g, num, mx, fy - 5, col, 14, 700);
      g.save(); g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.moveTo(mx - fw / 2, fy); g.lineTo(mx + fw / 2, fy); g.stroke(); g.restore();
      text(g, den, mx, fy + 16, col, 14, 700);
      text(g, cap, mx, fy + 38, ratio ? p.bridge : p.dim, 12.5, 600);
    }
    xs.forEach((x, k) => {
      const on = f >= k - 0.02, b = blueBox(k), last = k === n - 1;
      g.save(); rrect(g, x - bw / 2, top, bw, bh, 12);
      g.fillStyle = on ? (b ? hexA(p.bridge, p.dark ? 0.18 : 0.1) : (p.dark ? '#141f38' : '#ffffff')) : (p.dark ? '#0e1630' : '#f4f6f9'); g.fill();
      g.strokeStyle = on ? (b ? p.bridge : last ? p.accent : p.line) : (b ? hexA(p.bridge, 0.45) : hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.25)); g.lineWidth = on ? 2.2 : 1.5;
      if (p.dark && on) { g.shadowColor = b ? p.bridge : '#6fa8e8'; g.shadowBlur = 8; } g.stroke(); g.restore();
      text(g, spec.nodes[k][0], x, ny - 8, b ? p.bridge : p.dim, 12.5, 600);
      // the value shrinks to fit its box
      const v = spec.nodes[k][1]; let size = 16; g.font = '700 16px ' + FONT;
      const tw = g.measureText(v).width; if (tw > bw - 14) size = Math.max(11, 16 * (bw - 14) / tw);
      g.save(); g.globalAlpha = on ? 1 : 0; text(g, v, x, ny + 16, last ? p.accent : p.ink, size, 700); g.restore();
    });
    const k = Math.floor(clamp(f, 0, n - 1.001)), e = ease(f - k);
    if (f > 0.02 && f < n - 1.02 && e > 0.02 && e < 0.98) {
      const x1 = xs[k] + inset, x2 = xs[k + 1] - inset, mx = (x1 + x2) / 2, col = k === ri ? p.bridge : p.accent;
      const x = (1 - e) * (1 - e) * x1 + 2 * (1 - e) * e * mx + e * e * x2, y = (1 - e) * (1 - e) * top + 2 * (1 - e) * e * ctl + e * e * top;
      g.save(); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 14; circ(g, x, y, 7); g.restore();
    }
  }

  // ---------- 1.2 Burning methanol: a spirit burner, then the same atoms rearranging ----------
  const METH = (function () {
    const s = 1.3, cx = 545, cy = 160;
    const R = [['CH3OH', -48, -42], ['CH3OH', -48, 40], ['O2', 38, -58], ['O2', 46, 0], ['O2', 36, 58]];
    const P = [['CO2', -42, -40], ['CO2', -42, 44], ['H2O', 30, -64], ['H2O', 52, -18], ['H2O', 52, 28], ['H2O', 28, 70]];
    const place = L => L.map(([k, x, y]) => [k, cx + x * s, cy + y * s]);
    return { B: build(place(R), place(P), s * 0.82), cx, cy, r: 140, s,
      rl: R.map(([k, x, y]) => [{ CH3OH: 'CH₃OH', O2: 'O₂' }[k], cx + x * s, cy + y * s + 30]),
      pl: P.map(([k, x, y]) => [{ CO2: 'CO₂', H2O: 'H₂O' }[k], cx + x * s, cy + y * s + 28]) };
  })();
  function flame(g, p, x, y, t) {
    const fl = Math.sin(t * 9) * 3 + Math.sin(t * 13.7) * 2, h = 82 + Math.sin(t * 7.3) * 5, w = 18;
    const path = (hh, ww) => { g.beginPath(); g.moveTo(x - ww, y); g.bezierCurveTo(x - ww * 1.1, y - hh * 0.45, x + fl * 0.5 - ww * 0.3, y - hh * 0.8, x + fl, y - hh);
      g.bezierCurveTo(x + fl * 0.5 + ww * 0.3, y - hh * 0.8, x + ww * 1.1, y - hh * 0.45, x + ww, y); g.quadraticCurveTo(x, y + ww * 0.5, x - ww, y); g.closePath(); };
    g.save(); if (p.dark) g.globalCompositeOperation = 'lighter';
    path(h, w); g.fillStyle = p.dark ? 'rgba(111,168,255,0.45)' : '#d4e7ff'; g.fill();
    path(h * 0.45, w * 0.55); g.fillStyle = p.dark ? 'rgba(80,130,255,0.7)' : '#8fbaf3'; g.fill(); g.restore();
  }
  function burner(g, p, cx, by) {
    const x = cx - 64, y = by - 82, w = 128, h = 82;
    g.save(); g.beginPath();
    g.moveTo(cx - 17, y - 7); g.lineTo(cx - 17, y + 5); g.quadraticCurveTo(x, y + 7, x, y + 30); g.lineTo(x, by - 9); g.quadraticCurveTo(x, by, x + 9, by);
    g.lineTo(x + w - 9, by); g.quadraticCurveTo(x + w, by, x + w, by - 9); g.lineTo(x + w, y + 30); g.quadraticCurveTo(x + w, y + 7, cx + 17, y + 5); g.lineTo(cx + 17, y - 7);
    g.save(); g.clip(); g.fillStyle = hexA(p.dark ? '#3a6aa8' : '#9cc6ea', p.dark ? 0.35 : 0.3); g.fillRect(x, y + 38, w, h); g.restore();
    outline(g, p); g.stroke(); g.restore();
    g.save(); rrect(g, cx - 21, y - 17, 42, 12, 3); g.fillStyle = p.dark ? '#5a6884' : '#c9d0d8'; g.fill(); outline(g, p, 1.6); g.stroke(); g.restore();
    g.save(); g.fillStyle = p.dark ? '#e8e2cf' : '#f1ead6'; g.fillRect(cx - 4, y - 29, 8, 12); g.strokeStyle = p.line; g.lineWidth = 1.2; g.strokeRect(cx - 4, y - 29, 8, 12); g.restore();
    return y - 29;
  }
  // f: 0 the burner · 1 the zoom on the reactants · 2 the atoms rearranged into products
  function methanol(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const top = burner(g, p, 160, H - 52);
    flame(g, p, 160, top, t);
    text(g, 'methanol, CH₃OH(l)', 160, H - 16, p.dim, 14, 600);
    const z = ease(seg(f, 0, 1)), k = ease(seg(f, 1, 2));
    if (z <= 0.01) return;
    g.save(); g.globalAlpha = z;
    connector(g, p, 180, top - 52, METH.cx - METH.r + 8, METH.cy - 30);
    g.save(); g.beginPath(); g.arc(METH.cx, METH.cy, METH.r, 0, Math.PI * 2); g.fillStyle = p.air; g.fill(); g.clip();
    drawAtoms(g, p, METH.B, k, t);
    g.save(); g.globalAlpha *= 1 - seg(f, 1, 1.3); METH.rl.forEach(([s, x, y]) => text(g, s, x, y, p.ink, 13, 700)); g.restore();
    g.save(); g.globalAlpha *= seg(f, 1.7, 2); METH.pl.forEach(([s, x, y]) => text(g, s, x, y, p.ink, 13, 700)); g.restore();
    g.restore();
    zoomRing(g, p, METH.cx, METH.cy, METH.r);
    g.restore();
  }

  global.StDraw = { bg, outline, arrow, plus, zoomRing, connector, beaker, balance, weighBoat, heap, arc, seg, lerp, CU,
    pal, sphere, atomSphere, moleTray, build, drawAtoms, ua, moleSamples, molarTally, liveReaction, convert, reactionType, balancing,
    rows, bridge, methanol, TYPES, ROWS, AT };
})(window);
