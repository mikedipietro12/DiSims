/* Hub tile animations drawn frame by frame (course pages).
   The simpler tiles are CSS keyframes in courses.css. These ones move several particles on one timeline
   (approach, morph, colour change, proton hop), which CSS keyframes can't keep in step smoothly.

   Markup: an empty <svg class="hub-anim" data-tile="NAME"> inside .mod-anim (each tile sets its own viewBox).
     eqm     an "artistic" reversible reaction: two molecules meet, morph into one, change colour, then reverse
     proton  H₃O⁺ and OH⁻ (space-filling) trade a proton and become two waters, then the reverse, waters behind
     hbond   water molecules in a loose network; hydrogen bonds (dotted) form and break as they move
   data-freeze="SECONDS" draws one still frame at that time instead (assets/dev/hub-tiles-strip.html uses it).
   Like the CSS tiles these always run (user preference, 2026-11-10); they pause while off screen. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#1d2433', RIM = 'rgba(29,36,51,0.38)';
  const FONT = 'IBM Plex Sans, Helvetica, Arial, sans-serif';
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  let uid = 0;

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);   // cubic in-out
  const seg = (t, a, b) => ease(clamp((t - a) / (b - a)));
  const f2 = n => (Math.round(n * 100) / 100).toString();
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function mix(a, b, k) {
    const A = rgb(a), B = rgb(b);
    return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')';
  }
  // a wobble that loops cleanly: n whole cycles per loop of length L
  const wave = (t, L, n, ph) => Math.sin(TAU * (n * t / L) + (ph || 0));

  // a shaded sphere: its own radial gradient (highlight, body, shadow) so its colour can change
  function sphere(defs, parent, cols, rim) {
    const id = 'htg' + (uid++);
    const g = el('radialGradient', { id, cx: '36%', cy: '30%', r: '74%' }, defs);
    const stops = [0, 0.55, 1].map(o => el('stop', { offset: o }, g));
    const c = el('circle', { fill: 'url(#' + id + ')', stroke: rim || RIM, 'stroke-width': 1 }, parent);
    let last = '';
    const api = {
      c,
      at(x, y, r) { c.setAttribute('cx', f2(x)); c.setAttribute('cy', f2(y)); if (r != null) c.setAttribute('r', f2(r)); },
      paint(a, b, k) {
        const key = b ? a[0] + b[0] + Math.round((k || 0) * 200) : a[0];
        if (key === last) return;
        last = key;
        stops.forEach((s, i) => s.setAttribute('stop-color', b ? mix(a[i], b[i], k) : a[i]));
      }
    };
    api.paint(cols);
    return api;
  }
  // a soft glow disc (radial fade to nothing)
  function glow(defs, parent, col) {
    const id = 'htg' + (uid++);
    const g = el('radialGradient', { id }, defs);
    el('stop', { offset: 0, 'stop-color': col, 'stop-opacity': 0.55 }, g);
    el('stop', { offset: 0.6, 'stop-color': col, 'stop-opacity': 0.22 }, g);
    el('stop', { offset: 1, 'stop-color': col, 'stop-opacity': 0 }, g);
    return el('circle', { fill: 'url(#' + id + ')', opacity: 0 }, parent);
  }

  const TILES = {};

  /* ---------- eqm: an artistic reversible reaction ----------
     Two diatomic molecules (warm, cool) drift together and touch, then morph into one new molecule as it
     glides right, then change colour. A hold, then the whole thing runs in reverse. The ⇌ pair under it
     lights the direction that is running; data-arrows="off" leaves it out (the main page's AP Chemistry 12 tile). */
  TILES.eqm = function (svg) {
    const F = 4.6, H = 1.4, L = 2 * F + 2 * H;
    const WARM = ['#ffd0a8', '#ec8a45', '#b9530f'], COOL = ['#a8ecea', '#2aa8a4', '#0b605e'];
    const P_END = ['#f1fbc9', '#b5dc5a', '#6b9a1f'], P_MID = ['#b8f0cc', '#3fb06e', '#1d6b40'];
    svg.setAttribute('viewBox', '24 10 176 112');
    const defs = el('defs', {}, svg);
    const halo = glow(defs, svg, '#5cc184');
    const atoms = [0, 1, 2, 3].map(i => sphere(defs, svg, i < 2 ? WARM : COOL));
    const arrows = svg.dataset.arrows !== 'off';
    const ar = arrows && el('g', { fill: 'none', stroke: INK, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    const fwd = arrows && el('path', { d: 'M93,106 H127 M121,100.5 L127,106' }, ar);
    const rev = arrows && el('path', { d: 'M127,113 H93 M99,118.5 L93,113' }, ar);
    // local positions (about the molecule's centre): reactants stacked, product a fused cross
    const RX = [[-8.5, -12], [8.5, -12], [-8.5, 12], [8.5, 12]];
    const PX = [[-18, 0], [18, 0], [0, -7], [0, 7]];

    function draw(t) {
      let u;
      if (t < F) u = t / F; else if (t < F + H) u = 1; else if (t < 2 * F + H) u = 1 - (t - F - H) / F; else u = 0;
      const s1 = seg(u, 0, 0.3), s2 = seg(u, 0.26, 0.8), s3 = seg(u, 0.72, 1);
      const touch = Math.sin(Math.PI * clamp((u - 0.22) / 0.16));     // a small squeeze as they meet
      // apart: each molecule bobs and tumbles; together: one molecule breathes and rocks
      const free = 1 - s1;
      const A = { x: lerp(54, 74, s1) + 2.2 * free * wave(t, L, 2, 0.4), y: lerp(38, 50, s1) + 2.4 * free * wave(t, L, 3, 1.1), a: (-20 + 14 * wave(t, L, 2, 0.2)) * free * DEG };
      const B = { x: lerp(54, 74, s1) + 2.2 * free * wave(t, L, 2, 2.6), y: lerp(86, 74, s1) + 2.4 * free * wave(t, L, 3, 3.9), a: (24 + 14 * wave(t, L, 2, 1.9)) * free * DEG };
      const cx = lerp(74, 160, s2), cy = 62 - 9 * Math.sin(Math.PI * s2) + 1.6 * s2 * wave(t, L, 3, 0.7);
      const spin = Math.PI * s2 + 5 * DEG * s2 * wave(t, L, 2, 0.3);
      atoms.forEach((p, i) => {
        // reactant position: its own molecule's centre plus its tumble
        const M = i < 2 ? A : B, side = i % 2 ? 1 : -1;
        const rx = M.x + side * 8.5 * Math.cos(M.a), ry = M.y + side * 8.5 * Math.sin(M.a);
        // product position: the cross, spun about the travelling centre
        const lx = lerp(RX[i][0], PX[i][0], s2), ly = lerp(RX[i][1], PX[i][1], s2);
        const px = cx + lx * Math.cos(spin) - ly * Math.sin(spin), py = cy + lx * Math.sin(spin) + ly * Math.cos(spin);
        const x = s2 > 0 ? lerp(rx, px, Math.min(1, s2 * 4)) : rx;            // hand over from reactant to product frame
        const y = s2 > 0 ? lerp(ry, py, Math.min(1, s2 * 4)) : ry;
        const r = (i < 2 ? lerp(12, 10, s2) : lerp(12, 13, s2)) * (1 - 0.045 * touch) * (1 + 0.018 * s3 * wave(t, L, 4, i));
        p.at(x, y, r);
        p.paint(i < 2 ? WARM : COOL, i < 2 ? P_END : P_MID, s3);
      });
      halo.setAttribute('cx', f2(cx)); halo.setAttribute('cy', f2(cy));
      halo.setAttribute('r', f2(40 + 3 * wave(t, L, 4, 0)));
      halo.setAttribute('opacity', f2(s3 * 0.9));
      // the arrow for the direction that is running is dark; the other stays faint
      const on = (a, b) => seg(t, a, a + 0.5) - seg(t, b - 0.5, b);
      if (!arrows) return;
      fwd.setAttribute('stroke-opacity', f2(0.22 + 0.78 * on(0, F)));
      rev.setAttribute('stroke-opacity', f2(0.22 + 0.78 * on(F + H, 2 * F + H)));
    }
    return { L, draw };
  };

  /* ---------- proton: H₃O⁺ + OH⁻ ⇌ 2 H₂O, space-filling, with water behind ----------
     Colours from AGENTS.md: H₃O⁺ red, OH⁻ violet-blue, water pale grey. The H that moves carries a red ring,
     as in the acids and bases sims. Forward: the pair meets, the proton crosses, both turn grey and part.
     Reverse: two waters meet, a proton crosses back, the colours return and they part. */
  TILES.proton = function (svg) {
    const L = 10;
    const ACID = ['#f4a0a0', '#d62828', '#8f1414'], BASE = ['#c3c5f4', '#5b5fd6', '#34379a'];
    const WAT = ['#ffffff', '#e4ebf3', '#a9b4c4'], HYD = ['#ffffff', '#f3f5f9', '#c9cfda'];
    const RO = 15, RH = 8.2, DOH = 16, Y = 62, BS = 0.56;   // BS: background water scale
    svg.setAttribute('viewBox', '0 0 220 124');
    const defs = el('defs', {}, svg);
    // a pale water panel, as in the solubility tile, so the waters behind read as water
    const panel = { x: 4, y: 4, width: 212, height: 116, rx: 14 };
    el('rect', Object.assign({ fill: '#e3f1fb', stroke: '#7fb3d9', 'stroke-width': 1.6 }, panel), svg);
    const clipId = 'htc' + (uid++);
    el('rect', Object.assign({ x: 5, y: 5, width: 210, height: 114, rx: 13 }), el('clipPath', { id: clipId }, defs));

    // background water: smaller, faded, drifting slowly
    const back = el('g', { opacity: 0.8, 'clip-path': 'url(#' + clipId + ')' }, svg);
    const BG = [[20, 22, 30], [62, 16, 200], [108, 20, 80], [156, 15, 250], [200, 26, 140], [16, 100, 300],
      [58, 106, 110], [104, 104, 230], [150, 108, 20], [198, 98, 170], [22, 62, 60], [200, 62, 280]];
    const bg = BG.map(([x, y, a], i) => {
      const g = el('g', {}, back);
      const h1 = sphere(defs, g, HYD, 'rgba(29,36,51,0.2)'), h2 = sphere(defs, g, HYD, 'rgba(29,36,51,0.2)');
      const o = sphere(defs, g, WAT, 'rgba(29,36,51,0.22)');
      return { x, y, a: a * DEG, i, h1, h2, o };
    });

    // the pair in front
    const front = el('g', {}, svg);
    const mk = () => ({ o: null, hs: [] });
    const Lm = mk(), Rm = mk();
    Lm.hs = [sphere(defs, front, HYD), sphere(defs, front, HYD)];
    Rm.hs = [sphere(defs, front, HYD)];
    Lm.o = sphere(defs, front, ACID, 'rgba(29,36,51,0.55)');
    Rm.o = sphere(defs, front, BASE, 'rgba(29,36,51,0.55)');
    const txt = (s) => el('text', { 'font-family': FONT, 'font-weight': 700, 'font-size': 19, fill: '#ffffff', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, front);
    const plus = txt('+'); plus.textContent = '+';
    const minus = txt('−'); minus.textContent = '−';
    const proton = sphere(defs, front, HYD);
    const pring = el('circle', { fill: 'none', stroke: '#d62828', 'stroke-width': 2.4, r: RH + 2.6, opacity: 0 }, front);

    function draw(t) {
      // forward (0–5 s) then reverse (5–10 s): meet, proton crosses, colours change, part
      const near = seg(t, 0.6, 2.0) - seg(t, 3.3, 4.7) + seg(t, 5.6, 7.0) - seg(t, 8.3, 9.7);
      const hop = seg(t, 1.95, 2.85) - seg(t, 6.95, 7.85);                 // 0: proton on the left, 1: on the right
      const ionic = 1 - seg(t, 2.55, 3.35) + seg(t, 7.55, 8.35);           // 1: H₃O⁺ and OH⁻, 0: two waters
      const ring = seg(t, 1.6, 2.0) - seg(t, 2.9, 3.4) + seg(t, 6.6, 7.0) - seg(t, 7.9, 8.4);
      const free = 1 - near;

      // background
      bg.forEach(w => {
        const x = w.x + 4 * wave(t, L, 1, w.i * 1.7), y = w.y + 3 * wave(t, L, 1, w.i * 2.3 + 1);
        const a = w.a + 26 * DEG * wave(t, L, w.i % 2 ? 1 : 2, w.i);
        const s = BS;
        w.h1.at(x + Math.cos(a + 52 * DEG) * DOH * s, y + Math.sin(a + 52 * DEG) * DOH * s, RH * s);
        w.h2.at(x + Math.cos(a - 52 * DEG) * DOH * s, y + Math.sin(a - 52 * DEG) * DOH * s, RH * s);
        w.o.at(x, y, RO * s);
      });

      // front pair
      const lx = lerp(54, 85, near), rx = lerp(166, 135, near);
      const ly = Y + 2.5 * free * wave(t, L, 2, 0.3), ry = Y + 2.5 * free * wave(t, L, 2, 2.2);
      const la = 12 * DEG * free * wave(t, L, 2, 1.0), ra = 12 * DEG * free * wave(t, L, 2, 3.1);
      // left: H₃O⁺ (Hs at 120° and 240°, the proton at 0°) relaxes to a water's 104.5° once the proton leaves
      const sp = lerp(120, 127.75, hop) * DEG;
      [sp, -sp].forEach((d, i) => Lm.hs[i].at(lx + Math.cos(la + d) * DOH, ly + Math.sin(la + d) * DOH, RH));
      Lm.o.at(lx, ly, RO);
      // right: its own H sits 104.5° from where the proton lands
      Rm.hs[0].at(rx + Math.cos(ra + 75.5 * DEG) * DOH, ry + Math.sin(ra + 75.5 * DEG) * DOH, RH);
      Rm.o.at(rx, ry, RO);
      // the proton: bonded to the left O at 0°, crosses on a shallow arc to the right O at 180°
      const sx = lx + Math.cos(la) * DOH, sy = ly + Math.sin(la) * DOH;
      const ex = rx + Math.cos(ra + Math.PI) * DOH, ey = ry + Math.sin(ra + Math.PI) * DOH;
      const px = lerp(sx, ex, hop), py = lerp(sy, ey, hop) - 7 * Math.sin(Math.PI * hop);
      proton.at(px, py, RH);
      pring.setAttribute('cx', f2(px)); pring.setAttribute('cy', f2(py));
      pring.setAttribute('opacity', f2(ring));
      Lm.o.paint(WAT, ACID, ionic);
      Rm.o.paint(WAT, BASE, ionic);
      plus.setAttribute('x', f2(lx)); plus.setAttribute('y', f2(ly + 0.5)); plus.setAttribute('opacity', f2(ionic));
      minus.setAttribute('x', f2(rx)); minus.setAttribute('y', f2(ry + 0.5)); minus.setAttribute('opacity', f2(ionic));
    }
    return { L, draw };
  };

  /* ---------- hbond: water molecules with hydrogen bonds ----------
     Space-filling water (O red, H white, as in Chemistry 11H). Each molecule rocks and drifts a little;
     a dotted hydrogen bond shows between an H and the O of another molecule while the H points at it
     and is close enough, so bonds fade out and back in as the molecules move. */
  TILES.hbond = function (svg) {
    const L = 9;
    const OX = ['#ffc2ae', '#f0664a', '#b33a24'], HY = ['#ffffff', '#f1f3f7', '#c7ccd8'];
    const RO = 12, RH = 7, DOH = 13.5, HALF = 52.25 * DEG;
    svg.setAttribute('viewBox', '12 18 196 104');
    const defs = el('defs', {}, svg);
    // centres, and which molecule's O the first H points at (-1: none)
    const W = [[32, 72, 1], [80, 40, 2], [130, 64, 3], [186, 44, -1], [96, 102, 2], [184, 98, 3]];
    const cx0 = W.reduce((s, w) => s + w[0], 0) / W.length, cy0 = W.reduce((s, w) => s + w[1], 0) / W.length;
    const bonds = el('g', { fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': '0.01 5' }, svg);
    const mols = W.map(([x, y, to], i) => {
      const g = el('g', {}, svg);
      // the first H points at its partner's O; the second H goes on whichever side faces out of the network
      let a0 = to >= 0 ? Math.atan2(W[to][1] - y, W[to][0] - x) : Math.atan2(y - cy0, x - cx0) + 50 * DEG;
      const out = Math.atan2(y - cy0, x - cx0);
      const sideA = Math.cos(a0 + 2 * HALF - out), sideB = Math.cos(a0 - 2 * HALF - out);
      const centre = a0 + (sideA > sideB ? HALF : -HALF);       // the bisector of the two O–H bonds
      const hs = [sphere(defs, g, HY), sphere(defs, g, HY)];
      const o = sphere(defs, g, OX);
      return { x, y, i, centre, flip: sideA > sideB ? -1 : 1, hs, o, H: [{}, {}] };
    });
    const lines = [];
    mols.forEach(() => { lines.push(el('line', { opacity: 0 }, bonds), el('line', { opacity: 0 }, bonds)); });

    function draw(t) {
      mols.forEach(m => {
        const k = m.i;
        m.X = m.x + 3.2 * wave(t, L, 1, k * 1.9) + 1.2 * wave(t, L, 3, k);
        m.Y = m.y + 2.6 * wave(t, L, 1, k * 2.7 + 1.3);
        const a = m.centre + 17 * DEG * wave(t, L, k % 2 ? 2 : 1, k * 1.3);
        [a + m.flip * HALF, a - m.flip * HALF].forEach((d, j) => {
          const h = m.H[j];
          h.x = m.X + Math.cos(d) * DOH; h.y = m.Y + Math.sin(d) * DOH; h.ux = Math.cos(d); h.uy = Math.sin(d);
          m.hs[j].at(h.x, h.y, RH);
        });
        m.o.at(m.X, m.Y, RO);
      });
      let n = 0;
      mols.forEach(m => m.H.forEach(h => {
        let best = 0, bx = 0, by = 0, bux = 0, buy = 0;
        mols.forEach(o => {
          if (o === m) return;
          const dx = o.X - h.x, dy = o.Y - h.y, d = Math.hypot(dx, dy);
          const ux = dx / d, uy = dy / d, cos = ux * h.ux + uy * h.uy;
          const s = clamp((cos - 0.9) / 0.07) * clamp((52 - d) / 9);
          if (s > best) { best = s; bx = o.X; by = o.Y; bux = ux; buy = uy; }
        });
        const ln = lines[n++];
        if (best > 0.01) {
          ln.setAttribute('x1', f2(h.x + bux * (RH + 3.5))); ln.setAttribute('y1', f2(h.y + buy * (RH + 3.5)));
          ln.setAttribute('x2', f2(bx - bux * (RO + 3.5))); ln.setAttribute('y2', f2(by - buy * (RO + 3.5)));
        }
        ln.setAttribute('opacity', f2(ease(best)));
      }));
    }
    return { L, draw };
  };

  // ---------- run ----------
  const live = [];
  document.querySelectorAll('svg[data-tile]').forEach(svg => {
    const make = TILES[svg.dataset.tile];
    if (!make) return;
    const tile = make(svg);
    const frozen = svg.dataset.freeze;
    if (frozen != null && frozen !== '') { tile.draw(((+frozen % tile.L) + tile.L) % tile.L); return; }
    tile.on = true;
    tile.draw(0);
    live.push(tile);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(e => { tile.on = e.isIntersecting; }), { rootMargin: '80px' }).observe(svg);
    }
  });
  if (!live.length) return;
  const t0 = performance.now();
  (function frame(now) {
    const t = (now - t0) / 1000;
    live.forEach(tile => { if (tile.on) tile.draw(t % tile.L); });
    requestAnimationFrame(frame);
  })(t0);
})();
