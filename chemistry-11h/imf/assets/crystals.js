/* Crystal Structures Guide, the stage (Chem 11H Unit 3, user 2026-12-07: "brief, and SHOW the properties").

   One SVG picture of a crystal's particles, and the same four tests for every crystal:
     Hit it            a hammer: ionic shatters (a layer shifts, like charges line up), metals bend (layers slide),
                       molecular crumbles, covalent networks don't dent, glass cracks, alloys resist sliding
     Heat it           a thermometer climbs to the melting point; the crystal shakes harder, then comes apart.
                       Molecules stay whole (solid lines stay, dashed IMF lines go). Glass softens over a range.
     Test conductivity a battery, two electrodes and a bulb: moving charges light it (metal electrons always,
                       ions only once melted)
     Drop in water     the view zooms out until the water molecules round the crystal show: ions or molecules come
                       off with water molecules round them, or nothing comes off; ice floats and melts; Na reacts (WATER)
   The overview and summary sections show small crystals side by side instead (tiles).

   const stage = CrystalStage.create(svg, { onChange });
   stage.show(key)        load one crystal (a key of CrystalStage.SCENES); results are kept per crystal until reset()
   stage.tiles(items)     [{ key, title, lines: ['Label: text'] }]: small crystals side by side
   stage.hit() / heat() / conduct() / water() / reset()     water(): drop it in, or (once it has run) take it out
   stage.status()         { heat, conduct, wet (0 dry, 1 running, 2 done), busy, melted,
                            results: { hit, heat, solid, melted, water }, word }
   onChange()             called when a test starts, ends or gives a result

   Colours: cations rose and anions yellow (AGENTS.md ion colours), atoms in the IMF kit's model-kit hues,
   metals in their own colours. Labels are IBM Plex Sans; sub/superscripts are drawn as tspans here
   (assets/chem-text.js skips SVG). */
(function (global) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const W = 640, H = 400;
  const BOX = { x: 26, y: 88, w: 456, h: 294 };        // where a crystal sits
  const TH = { x: 568, top: 58, bot: 332, lo: -200, hi: 4000 };   // thermometer
  const RATE = 900;                                     // °C per second while heating
  const FONT = "'IBM Plex Sans', Helvetica, sans-serif";
  const MINUS = '−';

  // ?frames=timer (dev screenshots only): headless Chrome's virtual time barely runs requestAnimationFrame, so step on a timer
  const nextFrame = /[?&]frames=timer\b/.test(global.location.search)
    ? cb => setTimeout(() => cb(performance.now()), 16)
    : cb => global.requestAnimationFrame(cb);
  const reducedMQ = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reduced = () => !!(reducedMQ && reducedMQ.matches);

  function mk(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const seg = (t, a, b) => clamp01((t - a) / (b - a));
  const ease = s => (s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2);
  const easeOut = s => 1 - Math.pow(1 - s, 3);
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const fmtT = v => (v < 0 ? MINUS + Math.abs(Math.round(v)) : String(Math.round(v))) + ' °C';

  /* ---------- colours: [highlight, edge, label ink] ---------- */
  const COL = {
    cat: ['#ffb4c2', '#f06a84', '#1d2433'],   // cation rose
    an: ['#ffeeb5', '#ffd257', '#1d2433'],    // anion yellow
    C: ['#545b6e', '#23272f', '#ffffff'],
    O: ['#ff8a6a', '#e0503a', '#1d2433'],
    Si: ['#f4dfb4', '#c99b55', '#1d2433'],
    I: ['#b893e6', '#6c3fae', '#ffffff'],
    Na: ['#f6f8fb', '#aab2c0', '#1d2433'],
    Cu: ['#f8c4a0', '#c46a3c', '#1d2433'],
    Zn: ['#e6ecf5', '#8d9bb4', '#1d2433'],
    Fe: ['#cdd3de', '#737c8f', '#1d2433'],
    W: ['#bfc6d2', '#5f687a', '#ffffff'],
    H: ['#ffffff', '#c3cad6', '#1d2433'],
    OH: ['#a9abf0', '#5b5fd6', '#ffffff'],   // OH⁻: bases violet-blue (AGENTS.md)
  };
  // Gradients live in their own hidden <svg>, so a still copy of the stage (guide-inline.js strips ids) keeps its fills
  let defsDone = false;
  function ensureDefs() {
    if (defsDone) return;
    defsDone = true;
    const svg = mk('svg', { class: 'cr-defs', 'aria-hidden': 'true', focusable: 'false', width: 0, height: 0 });
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    const defs = mk('defs', null, svg);
    Object.keys(COL).forEach(k => {
      const g = mk('radialGradient', { id: 'crg-' + k, cx: '35%', cy: '30%', r: '75%' }, defs);
      mk('stop', { offset: 0, 'stop-color': COL[k][0] }, g);
      mk('stop', { offset: 1, 'stop-color': COL[k][1] }, g);
    });
    // the sea of electrons in a metal: a soft yellow haze behind the ions (electron yellow, as for negative charge)
    const hz = mk('radialGradient', { id: 'crg-haze' }, defs);
    [[0, 0.5], [0.55, 0.26], [1, 0]].forEach(([o, a]) => mk('stop', { offset: o, 'stop-color': '#ffd257', 'stop-opacity': a }, hz));
    document.body.appendChild(svg);
  }

  /* ---------- formula text in SVG: ₂ and ⁺ as real sub/superscripts ---------- */
  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻';
  function plain(ch) {
    let i = SUB.indexOf(ch);
    if (i >= 0) return String(i);
    i = SUP.indexOf(ch);
    return i < 10 ? String(i) : i === 10 ? '+' : MINUS;
  }
  // parts: [[text, bold]]; each run of sub/superscript characters becomes a smaller, shifted tspan
  function setChem(t, str, size) {
    while (t.firstChild) t.removeChild(t.firstChild);
    const parts = Array.isArray(str) ? str : [[str, false]];
    let cur = 0;
    parts.forEach(([s, bold]) => {
      const re = /([₀-₉]+)|([⁰¹²³⁴-⁹⁺⁻]+)|([^₀-₉⁰¹²³⁴-⁹⁺⁻]+)/g;
      let m;
      while ((m = re.exec(s))) {
        const sp = mk('tspan', null, t);
        if (bold) sp.setAttribute('font-weight', '700');
        const target = m[1] ? size * 0.28 : m[2] ? -size * 0.42 : 0;
        if (target !== cur) sp.setAttribute('dy', (target - cur).toFixed(2));
        cur = target;
        if (m[3]) sp.textContent = m[3];
        else {
          sp.setAttribute('font-size', (size * 0.68).toFixed(1));
          sp.textContent = m[0].split('').map(plain).join('');
        }
      }
    });
  }

  /* ---------- the crystals ---------- */
  const SCENES = {
    nacl: { type: 'ionic', formula: 'NaCl', cat: 'Na⁺', an: 'Cl⁻', rc: 16, ra: 24, mp: 801 },
    mgo: { type: 'ionic', formula: 'MgO', cat: 'Mg²⁺', an: 'O²⁻', rc: 15, ra: 23, mp: 2852 },
    diamond: { type: 'diamond', formula: 'C (diamond)', mp: 3550 },
    graphite: { type: 'graphite', formula: 'C (graphite)', mp: 3650, about: true, sublime: true },
    quartz: { type: 'silica', formula: 'SiO₂ (quartz)', mp: 1713 },
    glass: { type: 'silica', glass: true, formula: 'SiO₂ (glass)', soften: [1200, 1700] },
    i2: { type: 'molecular', mol: 'I2', formula: 'I₂', mp: 114 },
    ice: { type: 'ice', formula: 'H₂O (ice)', mp: 0, start: -20 },
    sugar: { type: 'molecular', mol: 'SUGAR', formula: 'C₁₂H₂₂O₁₁ (sugar)', mp: 186 },
    na: { type: 'metal', el: 'Na', formula: 'Na', mp: 98 },
    cu: { type: 'metal', el: 'Cu', formula: 'Cu', mp: 1085 },
    w: { type: 'metal', el: 'W', formula: 'W', mp: 3422 },
    brass: { type: 'metal', el: 'Cu', alloy: 'sub', formula: 'Brass: Cu with Zn', mp: 930, about: true },
    steel: { type: 'metal', el: 'Fe', alloy: 'int', formula: 'Steel: Fe with C', mp: 1450, about: true },
  };
  function hitKind(c) {
    if (c.type === 'ionic') return 'shatter';
    if (c.type === 'molecular' || c.type === 'ice') return 'crumble';
    if (c.type === 'metal') return c.alloy ? 'snag' : 'slide';
    if (c.type === 'silica' && c.glass) return 'crack';
    if (c.type === 'graphite') return 'flake';
    return 'hard';
  }
  /* Some solids take more than one hit, and each hit adds to the damage (st.dmg) instead of starting again:
     a salt cleaves, then every piece cleaves again; a metal bends a little, then more, then more; a molecular solid
     loses another chunk each time. MAX_HITS: how many hits each takes before Reset */
  const MAX_HITS = { shatter: 2, slide: 3, crumble: 4 };
  const BEND_E = [0.55, 0.95, 1.3];          // how far a metal is bent after each hit (see bendXY)
  const CRUMBLE_AT = [0.3, 0.72, 0.5, 0.12, 0.88];   // where along the top each hit on a molecular solid lands
  const HIT_TEXT = {
    shatter: 'Brittle: shatters', hard: 'Very hard: no dent', crumble: 'Soft: crumbles',
    slide: 'Malleable: bends', snag: 'Harder: layers don’t slide', crack: 'Brittle: cracks',
    flake: 'Soft: layers slide apart',
  };

  /* Drop it in water: the view zooms out from the crystal (to WZ) until the water molecules round it show. A smaller
     piece of the same crystal (wetBox) meets the water, particle by particle. WATER: what each one does
       ions       ions come off one at a time, corners and edges first; water molecules gather round each one, the O end
                  toward a + ion and an H toward a − ion (NaCl)
       slight     water molecules line up on the surface ions the same way, and only one + and one − ion come off
                  (MgO: really it barely dissolves at all; one pair shows the idea)
       molecules  whole molecules come off, each held to water molecules by hydrogen bonds (sugar)
       melt       the ice floats, about a tenth of it above the surface, and its molecules come off into the liquid
       react      Na atoms leave as Na⁺ ions; the water gives OH⁻ ions and H₂ molecules, which rise away (2Na + 2H₂O)
       none       the water molecules move round the crystal and nothing comes off (networks, metals, glass) */
  const WATER = { nacl: 'ions', mgo: 'slight', sugar: 'molecules', ice: 'melt', na: 'react' };
  const WATER_TEXT = {
    ions: 'Dissolves: the ions separate', molecules: 'Dissolves: the molecules separate', slight: 'Only a little dissolves',
    melt: 'Floats, then melts', react: 'Reacts: gives off H₂ gas', none: 'Does not dissolve',
  };
  const WZ = 0.75;
  function wetBox(c) {
    const s = c.type === 'ionic' ? [250, 170] : c.mol === 'SUGAR' ? [330, 240] : c.type === 'ice' ? [320, 290]
      : c.type === 'diamond' || c.type === 'graphite' ? [380, 280] : c.type === 'silica' ? [360, 240] : [300, 200];
    // ice floats at the surface, so it sits higher, leaving more of the liquid under it in view
    return { x: W / 2 - s[0] / 2, y: H / 2 - s[1] / 2 - (c.type === 'ice' ? 70 : 0), w: s[0], h: s[1] };
  }

  function newScene(key, mini) {
    return { key, cfg: SCENES[key], mini, parts: [], bodies: [], bonds: [], order: {}, imf: [], stubs: [], electrons: [], obstacles: [] };
  }
  function addP(S, p) {
    p.i = S.parts.length;
    S.parts.push(p);
    return p.i;
  }
  function addBody(S, x, y, ids, rel) {
    S.bodies.push({ x, y, ids, rel });
    ids.forEach(i => (S.parts[i].b = S.bodies.length - 1));
  }
  const solo = (S, i) => addBody(S, S.parts[i].x, S.parts[i].y, [i], [[0, 0]]);

  function buildIonic(S, b) {
    const c = S.cfg, d = 56, m = c.ra;
    // four rows on the stage, so the block the hammer pushes down by one ion still fits in the picture
    const cols = Math.max(2, Math.floor((b.w - 2 * m) / d) + 1), rows = Math.min(S.mini ? 99 : 4, Math.max(2, Math.floor((b.h - 2 * m) / d) + 1));
    const x0 = b.x + (b.w - (cols - 1) * d) / 2, y0 = b.y + (b.h - (rows - 1) * d) / 2;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const cat = (r + k) % 2 === 0;
      solo(S, addP(S, { x: x0 + k * d, y: y0 + r * d, r: cat ? c.rc : c.ra, col: cat ? 'cat' : 'an', label: cat ? c.cat : c.an, q: cat ? 1 : -1, row: r, ck: k }));
    }
    S.d = d;
    // the crack runs up and down, in the direction of the hammer: the hammer lands on the block right of slipX
    S.cols = cols;
    S.slipCol = Math.max(1, cols - 3);
    S.slipX = x0 + (S.slipCol - 0.5) * d;
    S.hitX = x0 + (S.slipCol + 0.5) * d;
    S.meltW = d * 0.34;
    S.liquid = !S.mini;   // melted, the ions flow past each other (liquidStep)
  }

  /* Diamond and graphite are drawn from real 3D positions, turned to a viewing angle and flattened: atoms further
     back are smaller and paler, so the shape of the network reads. Each is a compact piece of crystal (a cube of
     diamond, three plates of graphite) that students can turn by dragging it (see create(): turnable).
     pts: [{ x, y, z, nb: [[dx, dy, dz]…], layer }], the lattice; nb: the offsets to its bonded neighbours;
     keep(p): inside the piece drawn. opt: { r0, dr (radius, back to front), noLabel, view: { ax, ay } } */
  function rotator(ax, ay, az) {
    const ca = Math.cos(ax), sa = Math.sin(ax), cb = Math.cos(ay), sb = Math.sin(ay), cz = Math.cos(az), sz = Math.sin(az);
    return (x, y, z) => {
      let x1 = x * cz - y * sz, y1 = x * sz + y * cz, z1 = z;                 // about z
      const x2 = x1 * cb + z1 * sb, z2 = -x1 * sb + z1 * cb;                   // about y
      return [x2, y1 * ca - z2 * sa, y1 * sa + z2 * ca];                      // about x: [x, y, depth (bigger = nearer)]
    };
  }
  function buildNet3D(S, b, pts, keep, opt) {
    const key = (x, y, z) => Math.round(x * 4) + ',' + Math.round(y * 4) + ',' + Math.round(z * 4);
    // trim the corners: an atom with fewer than two bonds inside the piece would look like it floats on its own
    let kept = pts.filter(keep);
    for (;;) {
      const has = new Set(kept.map(p => key(p.x, p.y, p.z)));
      const next = kept.filter(p => p.nb.filter(([dx, dy, dz]) => has.has(key(p.x + dx, p.y + dy, p.z + dz))).length >= 2);
      if (next.length === kept.length || !next.length) break;
      kept = next;
    }
    let mx = 0, my = 0, mz = 0;
    kept.forEach(p => { mx += p.x; my += p.y; mz += p.z; });
    mx /= kept.length; my /= kept.length; mz /= kept.length;
    let rb = 1;
    kept.forEach(p => { rb = Math.max(rb, Math.hypot(p.x - mx, p.y - my, p.z - mz)); });
    // on the stage the piece sits a little left, so the panel showing one carbon fits top right (see create(): cell)
    S.c3 = { x0: b.x + b.w / 2, x: b.x + b.w / 2 - (S.mini ? 0 : 36), y: b.y + b.h / 2 - (S.mini ? 0 : 12), off: [mx, my, mz], rb, r0: opt.r0, dr: opt.dr };
    S.view = { ax: opt.view.ax, ay: opt.view.ay };
    S.view0 = { ax: opt.view.ax, ay: opt.view.ay };
    S.turnable = !S.mini;
    const index = new Map();
    kept.forEach(p => {
      const i = addP(S, { x: 0, y: 0, r: opt.r0, col: 'C', label: opt.noLabel ? '' : 'C', layer: p.layer, l3: [p.x, p.y, p.z], p3: [p.x - mx, p.y - my, p.z - mz] });
      solo(S, i);
      index.set(key(p.x, p.y, p.z), i);
    });
    kept.forEach(p => {
      const i = index.get(key(p.x, p.y, p.z));
      p.nb.forEach(([dx, dy, dz]) => {
        const j = index.get(key(p.x + dx, p.y + dy, p.z + dz));
        if (j != null) { if (j > i) S.bonds.push([i, j]); return; }
        // a bond to an atom outside the piece: drawn part way, so every carbon keeps all its bonds
        S.stubs.push({ i, v3: [dx, dy, dz] });
      });
    });
    project3D(S);
    if (!S.mini && opt.cell) {
      // the carbon the panel shows: one with all its bonds inside the piece, near the middle and to the front
      const cut = new Set(S.stubs.map(t => t.i));
      let best = -1, bs = -Infinity;
      S.parts.forEach((p, i) => {
        if (cut.has(i)) return;
        const sc = p.zv - 1.5 * Math.hypot(p.x - S.c3.x, p.y - S.c3.y);
        if (sc > bs) { bs = sc; best = i; }
      });
      const P = S.parts[best], nb = [];
      S.bonds.forEach(([a, c]) => { if (a === best || c === best) nb.push(S.parts[a === best ? c : a].p3.map((t, k) => t - P.p3[k])); });
      S.focus = best;
      S.cell = Object.assign({ nb }, opt.cell);
    }
    return index;
  }
  // place the piece at its current turn (S.view): positions, sizes and paleness by depth, stubs, and drawing order
  function project3D(S) {
    const R = rotator(S.view.ax, S.view.ay, 0), C = S.c3;
    S.rot3 = R;
    S.parts.forEach(p => {
      const v = R(p.p3[0], p.p3[1], p.p3[2]);
      p.x = C.x + v[0]; p.y = C.y + v[1]; p.zv = v[2];
      p.zn = clamp01((v[2] + C.rb) / (2 * C.rb));
      p.r = C.r0 + C.dr * p.zn;
      p.fade = 0.55 + 0.45 * p.zn;
    });
    S.bodies.forEach(B => { const p = S.parts[B.ids[0]]; B.x = p.x; B.y = p.y; });
    S.stubs.forEach(st => {
      const w = R(st.v3[0], st.v3[1], st.v3[2]), len = Math.hypot(w[0], w[1]);
      st.dx = len ? w[0] / len : 0; st.dy = len ? w[1] / len : 0; st.len = len > 6 ? len * 0.42 : 0;
    });
    S.bondBase = S.bonds.map(([a, b]) => 0.45 + 0.55 * Math.min(S.parts[a].zn, S.parts[b].zn));
    if (S.sheet) S.sheet.rot = R;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    S.parts.forEach(p => { x0 = Math.min(x0, p.x - p.r); y0 = Math.min(y0, p.y - p.r); x1 = Math.max(x1, p.x + p.r); y1 = Math.max(y1, p.y + p.r); });
    S.bx = { x0, y0, x1, y1 };
    // lengths as drawn now (a bond seen end-on is short; at least 8, so a stretched bond never divides by nearly 0)
    const len = ([a, b]) => Math.max(8, Math.hypot(S.parts[a].x - S.parts[b].x, S.parts[a].y - S.parts[b].y));
    S.rest = S.bonds.map(len);
    S.imfRest = S.imf.map(len);
    if (!S.partEls) return;
    const covered = p => S.parts.some(q => q.zv > p.zv && Math.hypot(q.x - p.x, q.y - p.y) < q.r * 0.9);
    S.parts.map((p, i) => i).sort((a, b) => S.parts[a].zv - S.parts[b].zv).forEach(i => {
      const p = S.parts[i], g = S.partEls[i], l = S.labEls[i];
      g.firstChild.setAttribute('r', p.r.toFixed(1));
      g.setAttribute('opacity', p.fade.toFixed(2));
      g.parentNode.appendChild(g);                       // back first, so nearer atoms cover them
      if (l) {
        l.setAttribute('opacity', p.fade.toFixed(2));
        l.style.display = p.zn > 0.6 && !covered(p) ? '' : 'none';   // only the nearest atoms are labelled: all carbon
        l.parentNode.appendChild(l);
      }
    });
  }

  // diamond: every carbon bonded to four others, pointing to the corners of a tetrahedron (sp³)
  function buildDiamond(S, b) {
    // the tiles show the same piece as the stage, drawn smaller (a smaller cut of the lattice would trim away to nothing)
    const hs = Math.min(b.w, b.h) * (S.mini ? 0.36 : 0.355), L = S.mini ? hs / 2.36 : 44, k = L / 44;
    const a = L / 0.4330127, q = a / 4, N = 3;
    const A = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(v => v.map(t => t * q));
    const Bn = A.map(v => v.map(t => -t));
    const pts = [];
    for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) for (let k = -N; k <= N; k++)
      [[0, 0, 0], [0, 2, 2], [2, 0, 2], [2, 2, 0]].forEach(f => {
        const x = i * a + f[0] * q, y = j * a + f[1] * q, z = k * a + f[2] * q;
        pts.push({ x, y, z, nb: A }, { x: x + q, y: y + q, z: z + q, nb: Bn });
      });
    // a cube of crystal, first seen nearly down a face diagonal, tipped a little: the six-carbon rings and the open
    // channels between them show, and the tip shows they are puckered
    buildNet3D(S, b, pts, p => Math.abs(p.x) <= hs && Math.abs(p.y) <= hs && Math.abs(p.z) <= hs,
      { r0: 9 * k, dr: 5.5 * k, view: { ax: -0.77, ay: 1.585 }, cell: { name: 'tetrahedral', angle: '109.5°', view: { ax: -0.28, ay: 0.35 } } });
    S.d = L;
    S.meltW = L * 0.45;
  }

  // graphite: flat sheets of carbon, each bonded to three others (sp²), stacked in layers held only by London forces
  function buildGraphite(S, b) {
    // the gap between sheets is drawn wider than it is (3.8 bond lengths, not 2.36), as diagrams do, so the rings
    // of each sheet show between the others
    const L = 24, c = L * 3.8, s3 = Math.sqrt(3) * L, layers = 3;
    const hx = Math.min(b.w * 0.24, 108), hz = Math.min(b.h * 0.28, 80);
    const n0 = [[0, 0, L], [-s3 / 2, 0, -L / 2], [s3 / 2, 0, -L / 2]], n1 = n0.map(v => v.map(t => -t));
    const pts = [];
    for (let l = 0; l < layers; l++) {
      const y = (l - (layers - 1) / 2) * c, shift = l % 2 ? L : 0;
      for (let i = -14; i <= 14; i++) for (let j = -8; j <= 8; j++) {
        const x = i * s3 + j * s3 / 2, z = j * 1.5 * L + shift;
        pts.push({ x, y, z, nb: n0, layer: l }, { x, y, z: z + L, nb: n1, layer: l });
      }
    }
    const zc = l => (l % 2 ? L / 2 : 0);
    buildNet3D(S, b, pts, p => Math.abs(p.x) < hx && Math.abs(p.z - zc(p.layer)) < hz,
      { r0: 6, dr: 3, noLabel: true, view: { ax: -0.4, ay: 0.5 }, cell: { name: 'trigonal planar', angle: '120°', flat: true, view: { ax: -0.95, ay: 0.25 } } });
    // London forces between the sheets: a dashed line from an atom to the atom straight above it, around the edges
    // of the plates (all of them would crowd the picture)
    S.parts.forEach((P, i) => {
      if (!P.layer) return;
      const [x, y, z] = P.l3;
      if (Math.abs(x) < hx - L * 1.3 && Math.abs(z - zc(P.layer)) < hz - L * 1.3) return;
      const up = S.parts.findIndex(Q => Q.layer === P.layer - 1 && Math.abs(Q.l3[0] - x) < 0.5 && Math.abs(Q.l3[2] - z) < 0.5);
      if (up >= 0) S.imf.push([i, up]);
    });
    // one electron from each carbon moves along its sheet
    S.layerY = [];
    for (let l = 0; l < layers; l++) S.layerY.push((l - (layers - 1) / 2) * c);
    S.sheet = { x0: -hx, x1: hx, z0: -hz, z1: hz, zs: L / 2, rot: S.rot3 };
    const R = rng(41), ne = Math.round(S.parts.length * 0.3);
    for (let e = 0; e < ne; e++) {
      const ang = R() * 6.283, sp = 20 + 22 * R();
      S.electrons.push({ layer: e % layers, x: -hx + R() * 2 * hx, z: -hz + R() * 2 * hz, vx: Math.cos(ang) * sp, vz: Math.sin(ang) * sp * 0.5, ph: [R() * 6.3, R() * 6.3] });
    }
    S.d = L * 1.6;
    S.meltW = L * 0.5;
    S.graphite = true;
  }

  /* SiO₂: Si at the corners of a Voronoi network, O halfway along each Si–Si link. Seeds on a triangular lattice
     give the honeycomb of quartz; scattered seeds, relaxed to even bond lengths and angles, give glass. */
  function circum(P, a, b, c) {
    const A = P[a], B = P[b], C = P[c];
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    const a2 = A.x * A.x + A.y * A.y, b2 = B.x * B.x + B.y * B.y, c2 = C.x * C.x + C.y * C.y;
    const x = (a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / d;
    const y = (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / d;
    return { v: [a, b, c], x, y, r2: (A.x - x) * (A.x - x) + (A.y - y) * (A.y - y) };
  }
  function delaunay(pts) {
    const P = pts.map(p => ({ x: p.x, y: p.y })), n = P.length;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    P.forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
    const dm = Math.max(x1 - x0, y1 - y0) || 1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    P.push({ x: mx - 20 * dm, y: my - dm }, { x: mx, y: my + 20 * dm }, { x: mx + 20 * dm, y: my - dm });
    let tris = [circum(P, n, n + 1, n + 2)];
    for (let i = 0; i < n; i++) {
      const p = P[i], keep = [], edges = new Map();
      tris.forEach(t => {
        if ((p.x - t.x) * (p.x - t.x) + (p.y - t.y) * (p.y - t.y) < t.r2) {
          [[t.v[0], t.v[1]], [t.v[1], t.v[2]], [t.v[2], t.v[0]]].forEach(e => {
            const k = Math.min(e[0], e[1]) + ',' + Math.max(e[0], e[1]);
            edges.set(k, edges.has(k) ? null : e);
          });
        } else keep.push(t);
      });
      edges.forEach(e => { if (e) keep.push(circum(P, e[0], e[1], i)); });
      tris = keep;
    }
    return tris;
  }
  function voronoi(seeds, inside) {
    const tris = delaunay(seeds), emap = new Map(), keepIdx = new Map(), verts = [];
    tris.forEach((t, ti) => {
      [[t.v[0], t.v[1]], [t.v[1], t.v[2]], [t.v[2], t.v[0]]].forEach(e => {
        const k = Math.min(e[0], e[1]) + ',' + Math.max(e[0], e[1]);
        if (!emap.has(k)) emap.set(k, []);
        emap.get(k).push(ti);
      });
      if (inside(t.x, t.y)) { keepIdx.set(ti, verts.length); verts.push({ x: t.x, y: t.y }); }
    });
    const links = [];
    emap.forEach(list => {
      if (list.length !== 2) return;
      const a = keepIdx.get(list[0]), b = keepIdx.get(list[1]);
      if (a != null && b != null) links.push([a, b]);
    });
    return { verts, links };
  }
  function spring(A, B, len, k) {
    const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1e-6, f = ((d - len) / d) * k * 0.5;
    A.x += dx * f; A.y += dy * f; B.x -= dx * f; B.y -= dy * f;
  }
  function relax(verts, links, L, iters) {
    const nb = verts.map(() => []);
    links.forEach(([a, b]) => { nb[a].push(b); nb[b].push(a); });
    const home = verts.map(v => ({ x: v.x, y: v.y }));
    for (let it = 0; it < iters; it++) {
      links.forEach(([a, b]) => spring(verts[a], verts[b], L, 0.3));
      nb.forEach(list => {
        for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) spring(verts[list[i]], verts[list[j]], L * 1.732, 0.08);
      });
      for (let a = 0; a < verts.length; a++) for (let b = a + 1; b < verts.length; b++) {
        if (nb[a].indexOf(b) >= 0) continue;
        const A = verts[a], B = verts[b], d = Math.hypot(B.x - A.x, B.y - A.y);
        if (d < L * 1.35) spring(A, B, L * 1.35, 0.1);
      }
      verts.forEach((v, i) => {
        if (nb[i].length < 3) { v.x += (home[i].x - v.x) * 0.06; v.y += (home[i].y - v.y) * 0.06; }
      });
    }
    return nb;
  }
  function buildSilica(S, b) {
    const c = S.cfg, L = 60, A = L * Math.sqrt(3), R = rng(c.glass ? 71 : 5);
    const seeds = [], ex = { x0: b.x - A, y0: b.y - A, x1: b.x + b.w + A, y1: b.y + b.h + A };
    if (!c.glass) {
      const rh = (A * Math.sqrt(3)) / 2;
      for (let r = 0, y = ex.y0; y <= ex.y1; r++, y += rh)
        for (let x = ex.x0 + (r % 2) * (A / 2); x <= ex.x1; x += A) seeds.push({ x: x + (R() - 0.5) * 0.02, y: y + (R() - 0.5) * 0.02 });
    } else {
      const rmin = A * 0.9;
      for (let tries = 0; tries < 9000; tries++) {
        const p = { x: ex.x0 + R() * (ex.x1 - ex.x0), y: ex.y0 + R() * (ex.y1 - ex.y0) };
        if (seeds.every(q => (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y) > rmin * rmin)) seeds.push(p);
      }
    }
    const pad = S.mini ? 22 : 30;
    const net = voronoi(seeds, (x, y) => x > b.x + pad && x < b.x + b.w - pad && y > b.y + pad && y < b.y + b.h - pad);
    const nb = relax(net.verts, net.links, L, c.glass ? 260 : 0);
    // every Si keeps three links in the picture: at the edge, the missing ones carry on out of it
    const siIdx = net.verts.map((v, i) => {
      if (!nb[i].length) return -1;
      const k = addP(S, { x: v.x, y: v.y, r: 13, col: 'Si', label: 'Si' });
      solo(S, k);
      return k;
    });
    net.links.forEach(([a, b2]) => {
      const A2 = net.verts[a], B2 = net.verts[b2];
      const o = addP(S, { x: (A2.x + B2.x) / 2, y: (A2.y + B2.y) / 2, r: 9.5, col: 'O', label: 'O' });
      solo(S, o);
      S.bonds.push([siIdx[a], o], [o, siIdx[b2]]);
    });
    net.verts.forEach((v, i) => {
      const n = nb[i].length;
      if (!n || n >= 3) return;
      const u = nb[i].map(j => {
        const dx = net.verts[j].x - v.x, dy = net.verts[j].y - v.y, d = Math.hypot(dx, dy) || 1;
        return [dx / d, dy / d];
      });
      let dirs;
      if (n === 2) {
        const sx = -(u[0][0] + u[1][0]), sy = -(u[0][1] + u[1][1]), d = Math.hypot(sx, sy) || 1;
        dirs = [[sx / d, sy / d]];
      } else {
        const a0 = Math.atan2(u[0][1], u[0][0]);
        dirs = [[Math.cos(a0 + 2.094), Math.sin(a0 + 2.094)], [Math.cos(a0 - 2.094), Math.sin(a0 - 2.094)]];
      }
      dirs.forEach(([dx, dy]) => {
        const o = addP(S, { x: v.x + dx * L / 2, y: v.y + dy * L / 2, r: 9.5, col: 'O', label: 'O' });
        solo(S, o);
        S.bonds.push([siIdx[i], o]);
        S.stubs.push({ i: o, dx, dy, len: L * 0.3 });
      });
    });
    S.d = L;
    S.meltW = L * 0.38;
  }

  /* Molecules: atoms [element, x, y, radius], bonds [a, b, order]. dx, dy: the spacing of the grid they sit on;
     ang: neighbours turn opposite ways by this many degrees; flip: every other one is mirrored instead; mx, my: room
     left at the edges; hb: the dashed lines between molecules are hydrogen bonds (H of one to O of the other) */
  // sucrose: a six-ring (glucose) and a five-ring (fructose) joined through an O. Only the H atoms of the O–H groups
  // are drawn: they are the ones that hydrogen bond
  const SUC = [
    ['C', -36, -19], ['O', -19.5, -9.5], ['C', -19.5, 9.5], ['C', -36, 19], ['C', -52.5, 9.5], ['C', -52.5, -9.5],
    ['O', -36, 37], ['H', -26, 44], ['O', -68, 18.5], ['H', -74, 28.5], ['O', -68, -18.5], ['H', -74, -28.5],
    ['C', -36, -37], ['O', -22, -48], ['H', -11, -52], ['O', -4, 18.5],
    ['C', 13, 10], ['C', 24.75, -6.2], ['C', 43.75, 0], ['C', 43.75, 20], ['O', 24.75, 26.2],
    ['C', 4, -5.6], ['O', 4, -22.6], ['H', 8, -31], ['O', 26.75, -24.2], ['H', 34.75, -32.2],
    ['O', 60.9, -5.6], ['H', 68, -13], ['C', 57.75, 31], ['O', 70.75, 25], ['H', 78.75, 33],
  ];
  const SUC_B = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6], [6, 7], [4, 8], [8, 9], [5, 10], [10, 11], [0, 12],
    [12, 13], [13, 14], [2, 15], [15, 16], [16, 17], [17, 18], [18, 19], [19, 20], [20, 16], [16, 21], [21, 22], [22, 23],
    [17, 24], [24, 25], [18, 26], [26, 27], [19, 28], [28, 29], [29, 30]];
  const MOLS = {
    I2: { atoms: [['I', -21, 0, 15], ['I', 21, 0, 15]], bonds: [[0, 1, 1]], dx: 88, dy: 66, ang: 38 },
    SUGAR: {
      atoms: SUC.map(([el, x, y]) => [el, (x - 2) * 0.85, (y + 4) * 0.85, el === 'H' ? 3.8 : 6.2]),
      bonds: SUC_B.map(([p, q]) => [p, q, 1]), dx: 152, dy: 118, ang: 6, flip: true, mx: 150, my: 100, hb: true,
    },
  };
  function buildMolecular(S, b) {
    const M = MOLS[S.cfg.mol];
    const mx = M.mx || 70, my = M.my || 54;
    const cols = Math.max(2, Math.floor((b.w - mx) / M.dx) + 1), rows = Math.max(2, Math.floor((b.h - my) / M.dy) + 1);
    const x0 = b.x + (b.w - (cols - 1) * M.dx) / 2, y0 = b.y + (b.h - (rows - 1) * M.dy) / 2;
    const mols = [];
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const odd = (r + k) % 2, cx = x0 + k * M.dx, cy = y0 + r * M.dy, a = ((odd ? 1 : -1) * M.ang * Math.PI) / 180;
      const ids = [], rel = [];
      M.atoms.forEach(([el, x, y, rad]) => {
        const fx = M.flip && odd ? -x : x;
        const ox = Math.cos(a) * fx - Math.sin(a) * y, oy = Math.sin(a) * fx + Math.cos(a) * y;
        // small H spheres in sugar go unlabelled: a letter would not fit
        ids.push(addP(S, { x: cx + ox, y: cy + oy, r: rad, col: el, label: rad < 5 ? '' : el }));
        rel.push([ox, oy]);
      });
      M.bonds.forEach(([p, q, o]) => { S.bonds.push([ids[p], ids[q]]); S.order[S.bonds.length - 1] = o; });
      addBody(S, cx, cy, ids, rel);
      mols.push({ r, k, ids });
    }
    // dashed IMF lines to the neighbours on the right and below, between the closest atoms (for sugar: an H and an O)
    const at = (r, k) => mols.find(m => m.r === r && m.k === k);
    const ok = (i, j) => !M.hb || (S.parts[i].col === 'H' && S.parts[j].col === 'O') || (S.parts[i].col === 'O' && S.parts[j].col === 'H');
    mols.forEach(m => {
      [at(m.r, m.k + 1), at(m.r + 1, m.k)].forEach(n => {
        if (!n) return;
        let best = null, bd = Infinity;
        m.ids.forEach(i => n.ids.forEach(j => {
          if (!ok(i, j)) return;
          const d = Math.hypot(S.parts[i].x - S.parts[j].x, S.parts[i].y - S.parts[j].y);
          if (d < bd) { bd = d; best = [i, j]; }
        }));
        if (best) S.imf.push(best);
      });
    });
    S.d = Math.max(M.dx, M.dy);
    S.meltW = M.dx * (M.hb ? 0.12 : 0.22);
    S.spin = M.hb ? 0.3 : 0.55;
    S.molecular = true;
  }

  /* Ice: water molecules on an open hexagonal pattern, each O joined to its neighbours by hydrogen bonds (dashed, from
     an H of one molecule to the O of the next). Seen from above, every link between two O atoms holds one H. Half the
     molecules have both H atoms in the picture; the other half have one in it and one pointing up out of it, drawn
     short, the way it looks from above */
  function buildIce(S, b) {
    const L = 52, rOH = 19, h = Math.sqrt(3) / 2;
    const u = [[0, L], [h * L, -L / 2], [-h * L, -L / 2]];
    const t1 = [u[0][0] - u[1][0], u[0][1] - u[1][1]], t2 = [u[0][0] - u[2][0], u[0][1] - u[2][1]];
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, pad = 10;
    const inside = (x, y) => Math.abs(x - cx) < b.w / 2 - pad && Math.abs(y - cy) < b.h / 2 - pad;
    const key = (x, y) => Math.round(x) + ',' + Math.round(y);
    const Os = [], at = new Map();
    for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) {
      const ax = cx + i * t1[0] + j * t2[0], ay = cy - L / 2 + i * t1[1] + j * t2[1];
      [[ax, ay, 'A'], [ax + u[0][0], ay + u[0][1], 'B']].forEach(([x, y, sub]) => {
        if (inside(x, y) && !at.has(key(x, y))) { at.set(key(x, y), Os.length); Os.push({ x, y, sub }); }
      });
    }
    const links = [];
    Os.forEach(O => {
      const own = O.sub === 'A' ? [u[0], u[1]] : [[-u[2][0], -u[2][1]]];
      const ids = [addP(S, { x: O.x, y: O.y, r: 11, col: 'O', label: 'O' })], rel = [[0, 0]];
      own.forEach(([dx, dy]) => {
        const hx = (dx / L) * rOH, hy = (dy / L) * rOH;
        const hi = addP(S, { x: O.x + hx, y: O.y + hy, r: 6, col: 'H', label: 'H' });
        ids.push(hi); rel.push([hx, hy]);
        links.push([hi, key(O.x + dx, O.y + dy)]);
      });
      if (O.sub === 'B') {
        // the H pointing up toward us: foreshortened
        const hx = (u[1][0] / L) * rOH * 0.62, hy = (u[1][1] / L) * rOH * 0.62;
        ids.push(addP(S, { x: O.x + hx, y: O.y + hy, r: 6, col: 'H', label: 'H' })); rel.push([hx, hy]);
      }
      ids.forEach((id, n) => { if (n) S.bonds.push([ids[0], id]); });
      O.ids = ids;
      addBody(S, O.x, O.y, ids, rel);
    });
    links.forEach(([hi, k]) => { const j = at.get(k); if (j != null) S.imf.push([hi, Os[j].ids[0]]); });
    S.d = L;
    S.meltW = L * 0.22;
    S.spin = 0.6;
    S.molecular = true;
  }

  function buildMetal(S, b) {
    const c = S.cfg, r = 22, d = 46, rh = (d * Math.sqrt(3)) / 2, R = rng(c.alloy === 'sub' ? 19 : 23);
    const cols = Math.max(2, Math.floor((b.w - 2 * r - d / 2) / d) + 1), rows = Math.max(2, Math.floor((b.h - 2 * r) / rh) + 1);
    const x0 = b.x + (b.w - ((cols - 1) * d + d / 2)) / 2, y0 = b.y + (b.h - (rows - 1) * rh) / 2;
    const grid = [];
    for (let rr = 0; rr < rows; rr++) {
      const row = [];
      for (let k = 0; k < cols; k++) {
        const zn = c.alloy === 'sub' && R() < 0.3;
        row.push(addP(S, { x: x0 + (rr % 2) * (d / 2) + k * d, y: y0 + rr * rh, r: zn ? 25 : r, col: zn ? 'Zn' : c.el, label: zn ? 'Zn' : c.el, metal: true, row: rr }));
      }
      grid.push(row);
    }
    const metals = S.parts.slice();
    if (c.alloy === 'sub') {
      // the bigger zinc atoms push their neighbours out of line, so the layers are no longer smooth
      metals.filter(p => p.col === 'Zn').forEach(z => metals.forEach(p => {
        if (p === z || p.col === 'Zn') return;
        const dx = p.x - z.x, dy = p.y - z.y, dd = Math.hypot(dx, dy);
        if (dd < d * 1.1) { p.x += (dx / dd) * 2.5; p.y += (dy / dd) * 2.5; }
      }));
      S.obstacles = metals.filter(p => p.col === 'Zn' && (p.row === 1 || p.row === 2)).map(p => p.i);
    }
    metals.forEach(p => solo(S, p.i));
    if (c.alloy === 'int') {
      // small carbon atoms sit in the gaps between three iron atoms; some right on the plane the layers would slide along
      for (let rr = 0; rr < rows - 1; rr++) for (let k = 0; k < cols - 1; k++) {
        const A = S.parts[grid[rr][k]], B = S.parts[grid[rr][k + 1]];
        const ck = rr % 2 === 0 ? k : k + 1;
        if (ck >= cols) continue;
        const C = S.parts[grid[rr + 1][ck]];
        const pick = rr === 1 ? k % 2 === 1 : R() < 0.22;
        if (!pick) continue;
        const i = addP(S, { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3, r: 9, col: 'C', label: 'C' });
        solo(S, i);
        if (rr === 1) S.obstacles.push(i);
      }
    }
    const bx0 = x0 - r, bx1 = x0 + (cols - 1) * d + d / 2 + r, by0 = y0 - r, by1 = y0 + (rows - 1) * rh + r;
    // the sea of electrons: each one wanders the whole crystal in a straight line, leaving one edge and coming back in
    // at the other, over a yellow haze
    S.eBox = { x0: bx0 + 3, x1: bx1 - 3, y0: by0 + 3, y1: by1 - 3 };
    const ne = Math.round(cols * rows * 1.2);
    for (let e = 0; e < ne; e++) {
      const ang = R() * 6.283, sp = 22 + 26 * R();
      S.electrons.push({ x: bx0 + R() * (bx1 - bx0), y: by0 + R() * (by1 - by0), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, ph: [R() * 6.3, R() * 6.3] });
    }
    S.haze = [];
    for (let hy = by0 + 28; hy < by1 - 10; hy += 58) for (let hx = bx0 + 28; hx < bx1 - 10; hx += 58) S.haze.push({ x: hx, y: hy, ph: [R() * 6.3, R() * 6.3] });
    S.d = d;
    S.slipY = y0 + rh * 1.5;
    S.meltW = d * 0.4;
  }

  function build(key, box, mini) {
    const S = newScene(key, mini), t = S.cfg.type;
    if (t === 'ionic') buildIonic(S, box);
    else if (t === 'diamond') buildDiamond(S, box);
    else if (t === 'graphite') buildGraphite(S, box);
    else if (t === 'silica') buildSilica(S, box);
    else if (t === 'molecular') buildMolecular(S, box);
    else if (t === 'ice') buildIce(S, box);
    else buildMetal(S, box);
    const R = rng(key.length * 97 + 3);
    S.bodies.forEach(B => {
      B.ph = [0, 1, 2, 3, 4, 5].map(() => R() * 6.283);
      B.jx = R() * 2 - 1; B.jy = R() * 2 - 1; B.jr = (R() * 2 - 1) * 0.9;
      B.q = S.parts[B.ids[0]].q || 0;
    });
    // where each molecule drifts as a gas (sublimation): spread over the stage, one to a cell, so none land on another
    const nb = S.bodies.length, gc = Math.ceil(Math.sqrt(nb * 1.5)), gr = Math.ceil(nb / gc);
    const cells = S.bodies.map((B, i) => i).sort(() => R() - 0.5);
    S.bodies.forEach((B, i) => {
      const cell = cells[i], cx = cell % gc, cy = Math.floor(cell / gc);
      B.gx = 50 + ((cx + 0.5) / gc) * 410 + (R() - 0.5) * 10;
      B.gy = 70 + ((cy + 0.5) / gr) * 280 + (R() - 0.5) * 10;
    });
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    S.parts.forEach(p => { x0 = Math.min(x0, p.x - p.r); y0 = Math.min(y0, p.y - p.r); x1 = Math.max(x1, p.x + p.r); y1 = Math.max(y1, p.y + p.r); });
    S.bx = { x0, y0, x1, y1 };
    S.pos = new Float32Array(S.parts.length * 2);
    S.rest = S.bonds.map(([a, b]) => Math.hypot(S.parts[a].x - S.parts[b].x, S.parts[a].y - S.parts[b].y));
    S.imfRest = S.imf.map(([a, b]) => Math.hypot(S.parts[a].x - S.parts[b].x, S.parts[a].y - S.parts[b].y));
    if (S.c3) project3D(S);   // diamond and graphite: their own bounds and lengths (lines added after the first pass)
    return S;
  }

  /* ---------- drawing a crystal ---------- */
  function draw(S, parent) {
    S.g = mk('g', { class: 'cr-crystal' }, parent);
    if (S.haze) {
      const gh = mk('g', { class: 'cr-haze' }, S.g);
      S.hazeEls = S.haze.map(() => mk('circle', { r: 50, fill: 'url(#crg-haze)' }, gh));
    }
    const gi = mk('g', { class: 'cr-imfs' }, S.g), gb = mk('g', { class: 'cr-bonds' }, S.g), gs = mk('g', { class: 'cr-bonds' }, S.g);
    // spheres, then the electrons, then the labels: an electron passing over a metal ion never hides its symbol
    const gp = mk('g', null, S.g), ge = mk('g', { class: 'cr-electrons' }, S.g), gl = mk('g', null, S.g);
    S.imfEls = S.imf.map(() => mk('line', { class: 'cr-imf' }, gi));
    S.bondEls = S.bonds.map((bd, k) => mk('path', { class: S.order[k] === 2 ? 'cr-bond is-double' : 'cr-bond' }, gb));
    S.stubEls = S.stubs.map(() => mk('line', { class: 'cr-bond cr-stub' }, gs));
    S.partEls = S.parts.map(p => {
      const g = mk('g', p.fade ? { opacity: p.fade.toFixed(2) } : null, gp);
      mk('circle', { r: p.r, fill: 'url(#crg-' + p.col + ')', class: 'cr-ball' }, g);
      return g;
    });
    S.labEls = S.mini ? [] : S.parts.map(p => {
      const g = mk('g', p.fade ? { opacity: p.fade.toFixed(2) } : null, gl);
      const fs = p.metal ? p.r * 0.6 : p.label.length > 2 || p.r < 12 ? Math.max(9, p.r * 0.72) : Math.max(10, p.r * 0.8);
      const t = mk('text', { class: 'cr-lab', 'font-size': fs.toFixed(1), fill: COL[p.col][2], y: (p.metal ? fs * 0.36 - 4 : fs * 0.36).toFixed(1), 'text-anchor': 'middle' }, g);
      if (p.label) setChem(t, p.label, fs);
      if (p.metal) {
        // a metal ion: its symbol, with the + under it (beside it, it would read as an ion's charge, Cu⁺)
        const pl = mk('text', { class: 'cr-lab', 'font-size': 12, fill: COL[p.col][2], y: (p.r * 0.72).toFixed(1), 'text-anchor': 'middle' }, g);
        pl.textContent = '+';
      }
      return g;
    });
    S.eEls = S.electrons.map(() => mk('circle', { r: S.mini ? 3 : 3.6, class: 'cr-e' }, ge));
    if (S.focus != null) S.focusEl = mk('circle', { class: 'cr-focus' }, S.g);
  }

  /* Melted (or sublimed) particles each jiggle on their own path, so two of them could land on the same spot and hide
     each other's labels. Push apart any particles of different bodies that overlap, moving whole bodies so molecules
     stay whole, and keep every body inside its room (the crystal's box, or the stage for a gas). k: 0 to 1, how much */
  function spread(S, k, room) {
    const P = S.parts, pos = S.pos, nb = S.bodies.length, n = P.length;
    const mx = new Float32Array(nb), my = new Float32Array(nb);
    for (let it = 0; it < 5; it++) {
      mx.fill(0); my.fill(0);
      for (let a = 0; a < n; a++) {
        const ba = P[a].b, ax = pos[a * 2], ay = pos[a * 2 + 1], ra = P[a].r;
        for (let b = a + 1; b < n; b++) {
          const bb = P[b].b;
          if (ba === bb) continue;
          const x = pos[b * 2] - ax, y = pos[b * 2 + 1] - ay, min = ra + P[b].r + 1;
          const d2 = x * x + y * y;
          if (d2 >= min * min) continue;
          const d = Math.sqrt(d2) || 0.01, f = ((min - d) * 0.5 * k) / d;
          mx[ba] -= x * f; my[ba] -= y * f; mx[bb] += x * f; my[bb] += y * f;
        }
      }
      S.bodies.forEach((B, bi) => {
        let dx = mx[bi], dy = my[bi], x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        B.ids.forEach(id => {
          const x = pos[id * 2] + dx, y = pos[id * 2 + 1] + dy, r = P[id].r;
          x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r);
        });
        if (x0 < room.x0) dx += room.x0 - x0; else if (x1 > room.x1) dx -= x1 - room.x1;
        if (y0 < room.y0) dy += room.y0 - y0; else if (y1 > room.y1) dy -= y1 - room.y1;
        B.ids.forEach(id => { pos[id * 2] += dx; pos[id * 2 + 1] += dy; });
      });
    }
  }

  /* A melted salt is a liquid: each ion keeps its own place and velocity (S.liq: x, y, vx, vy per ion), wanders,
     turning a little at random, bounces off the walls, and slides past the ions it meets (place() feeds the overlap
     push from spread() back into it). In the circuit, + ions drift toward the − electrode and − ions toward the +, while
     still jostling. The picture blends from the lattice to these places as it melts */
  const LIQ_V = 60;
  function liquidRoom(S) {
    const b = S.bx;
    return { x0: b.x0 - 4, y0: b.y0 - 10, x1: b.x1 + 4, y1: b.y1 + 4 };
  }
  function liquidStep(S, st, room) {
    const nb = S.bodies.length;
    if (!S.liq) S.liq = new Float32Array(nb * 4);
    const L = S.liq;
    if (!S.liqOn) {
      S.bodies.forEach((B, i) => {
        const a = Math.random() * 6.283;
        L[i * 4] = B.x; L[i * 4 + 1] = B.y; L[i * 4 + 2] = Math.cos(a) * LIQ_V; L[i * 4 + 3] = Math.sin(a) * LIQ_V;
      });
      S.liqOn = true;
      S.liqT = st.t;
    }
    const dt = Math.min(0.05, Math.max(0, st.t - S.liqT));
    S.liqT = st.t;
    // like charges push apart and opposite charges pull together, at short range: the liquid stays mixed, each ion
    // mostly beside ions of the other charge, as in the crystal
    const ax = new Float32Array(nb), ay = new Float32Array(nb), RANGE = 90, K = 900;
    for (let i = 0; i < nb; i++) for (let j = i + 1; j < nb; j++) {
      const dx = L[j * 4] - L[i * 4], dy = L[j * 4 + 1] - L[i * 4 + 1], d = Math.hypot(dx, dy);
      if (d > RANGE || d < 1) continue;
      const f = (S.bodies[i].q * S.bodies[j].q * K * (1 - d / RANGE)) / d;    // > 0: like charges, apart
      ax[i] -= dx * f; ay[i] -= dy * f; ax[j] += dx * f; ay[j] += dy * f;
    }
    S.bodies.forEach((B, i) => {
      const r = S.parts[B.ids[0]].r, k = i * 4;
      let vx = L[k + 2] + ax[i] * dt, vy = L[k + 3] + ay[i] * dt;
      const turn = (Math.random() - 0.5) * 7 * dt, cs = Math.cos(turn), sn = Math.sin(turn);
      const tx = vx * cs - vy * sn;
      vy = vx * sn + vy * cs; vx = tx;
      if (st.flow) vx -= B.q * 120 * st.flow * dt;            // + ions to the left (− electrode), − ions to the right
      const sp = Math.hypot(vx, vy) || 1, f = 1 + (LIQ_V / sp - 1) * Math.min(1, dt * 2.5);
      vx *= f; vy *= f;
      let x = L[k] + vx * dt, y = L[k + 1] + vy * dt;
      if (x < room.x0 + r) { x = room.x0 + r; vx = Math.abs(vx); } else if (x > room.x1 - r) { x = room.x1 - r; vx = -Math.abs(vx); }
      if (y < room.y0 + r) { y = room.y0 + r; vy = Math.abs(vy); } else if (y > room.y1 - r) { y = room.y1 - r; vy = -Math.abs(vy); }
      L[k] = x; L[k + 1] = y; L[k + 2] = vx; L[k + 3] = vy;
    });
  }

  // where every particle is now (state: vib, m, hit, flow…)
  function place(S, st) {
    const tw = st.tw, pos = S.pos, m = st.m, c = S.cfg;
    const wrapX = x => {
      const x0 = S.bx.x0 + 6, w = S.bx.x1 - S.bx.x0 - 12;
      return x0 + ((((x - x0) % w) + w) % w);
    };
    const flowing = S.liquid && m > 0 && !reduced();
    if (flowing) liquidStep(S, st, liquidRoom(S));
    else if (m === 0) S.liqOn = false;
    const D = st.dmg, [gx, gy] = viewShift(st), be = bendE(S, st), hc = st.hit && st.hit.kind === 'crumble' ? st.hit : null;
    if (S.molecular) S.alpha = S.alpha || new Float32Array(S.bodies.length);
    S.bodies.forEach((B, bi) => {
      let x = B.x + gx, y = B.y + gy, rot = 0;
      if (D) { x += D.off[bi * 3]; y += D.off[bi * 3 + 1]; rot += D.off[bi * 3 + 2]; }
      if (S.alpha) S.alpha[bi] = D && D.gone[bi] ? 0 : hc && hc.vec[bi] ? 1 - seg(st.t - hc.t0 - 0.33, 0.75, 1.15) : 1;
      const v = st.vib, ph = B.ph;
      if (v) {
        x += (v * (Math.sin(tw * 11.3 + ph[0]) + 0.6 * Math.sin(tw * 17.9 + ph[1]))) / 1.6;
        y += (v * (Math.sin(tw * 12.1 + ph[2]) + 0.6 * Math.sin(tw * 16.3 + ph[3]))) / 1.6;
      }
      if (m > 0) {
        if (flowing) {
          x += m * (S.liq[bi * 4] - B.x);
          y += m * (S.liq[bi * 4 + 1] - B.y);
        } else if (c.sublime) {
          x += m * (B.gx - B.x + 7 * Math.sin(tw * 0.7 + ph[4]));
          y += m * (B.gy - B.y + 7 * Math.sin(tw * 0.8 + ph[5]));
          rot += m * (B.jr * 3 + tw * 0.35 * (B.jr > 0 ? 1 : -1));
        } else if (c.glass) {
          // softening glass: the network stays joined but sags and spreads, slowly, like warm toffee
          const b = S.bx, f = (B.y - b.y0) / (b.y1 - b.y0), cx = (b.x0 + b.x1) / 2;
          y += m * 0.3 * (b.y1 - B.y);
          x += m * 0.2 * (B.x - cx) * f;
          x += m * 0.1 * S.d * Math.sin(tw * 0.9 + ph[4]);
          y += m * 0.1 * S.d * Math.sin(tw * 1.1 + ph[5]);
        } else {
          const w = S.meltW;
          x += m * (B.jx * w + 0.38 * w * Math.sin(tw * 1.1 + ph[4]));
          y += m * (B.jy * w + 0.38 * w * Math.sin(tw * 1.3 + ph[5]));
          rot += m * (S.spin || 1) * (B.jr + 0.5 * Math.sin(tw * 0.8 + ph[1]));
        }
      }
      if (st.hit) {
        const h = hitXf(S, st, bi, x, y);
        x = h.x; y = h.y; rot += h.rot;
      }
      if (be) [x, y] = bendXY(S, be, x, y);
      if (B.q && st.ionD && !flowing) x = wrapX(x - B.q * st.ionD);   // melted ions: + to the − electrode (left), − to the + electrode
      const cs = Math.cos(rot), sn = Math.sin(rot);
      B.ids.forEach((id, j) => {
        const [ox, oy] = B.rel[j];
        pos[id * 2] = x + ox * cs - oy * sn;
        pos[id * 2 + 1] = y + ox * sn + oy * cs;
      });
    });
    if (m > 0 && !c.glass && !st.hit) {
      // a liquid takes a little more room than its solid; a gas fills the stage left of the thermometer
      const room = c.sublime ? { x0: 34, y0: 64, x1: 500, y1: 392 } : liquidRoom(S);
      const before = flowing && m > 0.5 ? Float32Array.from(pos) : null;
      spread(S, m, room);
      if (before) S.bodies.forEach((B, bi) => {
        // the push that kept two ions apart becomes part of where they are going: they slide past each other
        const id = B.ids[0], cx = (pos[id * 2] - before[id * 2]) / m, cy = (pos[id * 2 + 1] - before[id * 2 + 1]) / m, k = bi * 4;
        S.liq[k] += cx; S.liq[k + 1] += cy;
        S.liq[k + 2] += cx * 4; S.liq[k + 3] += cy * 4;
      });
    }
    // electrons: a metal's wander the whole crystal; graphite's stay in their own sheet. Each fades out at the edge it
    // leaves by and back in at the other, and drifts toward the + electrode while the circuit runs (st.eD)
    const wrapR = (v, a, b) => a + ((((v - a) % (b - a)) + (b - a)) % (b - a));
    const edge = (v, a, b) => clamp01(Math.min(v - a, b - v) / 10);
    const so = slideOff(S, st), fo = flakeOff(S, st), eD = st.eD || 0;
    S.eOp = [];
    S.ePos = S.electrons.map((e, k) => {
      if (S.sheet) {
        const sh = S.sheet, zc = e.layer % 2 ? sh.zs : 0;
        const ex = wrapR(e.x + e.vx * tw + eD, sh.x0, sh.x1), ez = wrapR(e.z + e.vz * tw, sh.z0, sh.z1);
        const o = S.c3.off, v = sh.rot(ex - o[0], S.layerY[e.layer] - o[1], ez + zc - o[2]);
        S.eOp[k] = edge(ex, sh.x0, sh.x1) * clamp01(Math.min(ez - sh.z0, sh.z1 - ez) / 6) * (1 - m);
        return [S.c3.x + v[0] + (e.layer === 0 ? fo[0] : 0), S.c3.y + v[1] + (e.layer === 0 ? fo[1] : 0)];
      }
      const E = S.eBox;
      const x = wrapR(e.x + e.vx * tw + 4 * Math.sin(tw * 2.3 + e.ph[0]) + eD, E.x0, E.x1);
      const y = wrapR(e.y + e.vy * tw + 4 * Math.sin(tw * 2.7 + e.ph[1]), E.y0, E.y1);
      S.eOp[k] = edge(x, E.x0, E.x1) * edge(y, E.y0, E.y1);
      return bendXY(S, be, x + (so && y < S.slipY ? so : 0), y);   // the electrons move with the layers
    });
    if (S.haze) S.hPos = S.haze.map(hz => {
      const y = hz.y + 12 * Math.sin(tw * 0.6 + hz.ph[1]);
      return bendXY(S, be, hz.x + 16 * Math.sin(tw * 0.5 + hz.ph[0]) + (so && hz.y < S.slipY ? so : 0), y);
    });
  }

  function render(S, st) {
    const pos = S.pos, m = st.m;
    const A = S.alpha, al = i => (A ? A[S.parts[i].b] : 1);
    S.partEls.forEach((g, i) => {
      const tf = 'translate(' + pos[i * 2].toFixed(1) + ' ' + pos[i * 2 + 1].toFixed(1) + ')';
      g.setAttribute('transform', tf);
      if (S.labEls[i]) S.labEls[i].setAttribute('transform', tf);
      if (A) {
        g.setAttribute('opacity', al(i).toFixed(2));
        if (S.labEls[i]) S.labEls[i].setAttribute('opacity', al(i).toFixed(2));
      }
    });
    if (S.focusEl) {
      const i = S.focus;
      S.focusEl.setAttribute('cx', pos[i * 2].toFixed(1)); S.focusEl.setAttribute('cy', pos[i * 2 + 1].toFixed(1));
      S.focusEl.setAttribute('r', (S.parts[i].r + 4).toFixed(1));
      S.focusEl.setAttribute('opacity', (1 - m).toFixed(2));
    }
    const line = (el, a, b, op) => {
      el.setAttribute('x1', pos[a * 2].toFixed(1)); el.setAttribute('y1', pos[a * 2 + 1].toFixed(1));
      el.setAttribute('x2', pos[b * 2].toFixed(1)); el.setAttribute('y2', pos[b * 2 + 1].toFixed(1));
      el.setAttribute('opacity', op.toFixed(2));
    };
    const stretch = (a, b, rest) => Math.hypot(pos[a * 2] - pos[b * 2], pos[a * 2 + 1] - pos[b * 2 + 1]) / rest;
    S.bondEls.forEach((el, k) => {
      const [a, b] = S.bonds[k];
      // a bond inside a molecule never breaks; a network bond breaks once it is pulled well past its length
      const op = S.molecular ? 1 : S.cfg.glass ? (st.hit ? clamp01(1 - (stretch(a, b, S.rest[k]) - 1.15) * 5) : 1) * (1 - 0.25 * m)
        : clamp01(1 - (stretch(a, b, S.rest[k]) - 1.15) * 5) * (1 - 0.85 * m);
      const x1 = pos[a * 2], y1 = pos[a * 2 + 1], x2 = pos[b * 2], y2 = pos[b * 2 + 1];
      let d;
      if (S.order[k] === 2) {
        // a double bond: two lines side by side
        const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = (-(y2 - y1) / len) * 3.4, ny = ((x2 - x1) / len) * 3.4;
        d = 'M' + (x1 + nx).toFixed(1) + ' ' + (y1 + ny).toFixed(1) + ' L' + (x2 + nx).toFixed(1) + ' ' + (y2 + ny).toFixed(1) +
          ' M' + (x1 - nx).toFixed(1) + ' ' + (y1 - ny).toFixed(1) + ' L' + (x2 - nx).toFixed(1) + ' ' + (y2 - ny).toFixed(1);
      } else d = 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1);
      el.setAttribute('d', d);
      el.setAttribute('opacity', (op * (S.bondBase ? S.bondBase[k] : 1) * Math.min(al(a), al(b))).toFixed(2));
    });
    S.imfEls.forEach((el, k) => {
      const [a, b] = S.imf[k];
      line(el, a, b, clamp01(1 - (stretch(a, b, S.imfRest[k]) - 1.12) * 6) * (1 - m) * Math.min(al(a), al(b)));
    });
    S.stubEls.forEach((el, k) => {
      const s = S.stubs[k], x = pos[s.i * 2], y = pos[s.i * 2 + 1];
      el.setAttribute('x1', x.toFixed(1)); el.setAttribute('y1', y.toFixed(1));
      el.setAttribute('x2', (x + s.dx * s.len).toFixed(1)); el.setAttribute('y2', (y + s.dy * s.len).toFixed(1));
      el.setAttribute('opacity', (1 - m).toFixed(2));
    });
    S.eEls.forEach((el, k) => {
      el.setAttribute('cx', S.ePos[k][0].toFixed(1));
      el.setAttribute('cy', S.ePos[k][1].toFixed(1));
      el.setAttribute('opacity', S.eOp[k].toFixed(2));
    });
    if (S.hazeEls) S.hazeEls.forEach((el, k) => {
      el.setAttribute('cx', S.hPos[k][0].toFixed(1));
      el.setAttribute('cy', S.hPos[k][1].toFixed(1));
    });
  }

  /* ---------- the hammer ---------- */
  function startHit(S, st, t) {
    const D = st.dmg, n = D ? D.n : 0, nb = S.bodies.length;
    const kind = hitKind(S.cfg), R = rng(S.key.length * 31 + 7 + n * 13);
    // where each body and atom is now: the damage of earlier hits, the view as it was left, a metal's bend
    const gx0 = D ? D.gx : 0, gy0 = D ? D.gy : 0, be0 = D ? D.bend : 0;
    const bx = bi => S.bodies[bi].x + (D ? D.off[bi * 3] : 0) + gx0;
    const by = bi => S.bodies[bi].y + (D ? D.off[bi * 3 + 1] : 0) + gy0;
    const intact = bi => !(D && D.gone[bi]);
    const partAt = i => {
      const p = S.parts[i], B = S.bodies[p.b], j = B.ids.indexOf(i), a = D ? D.off[p.b * 3 + 2] : 0;
      const [ox, oy] = B.rel[j], c = Math.cos(a), sn = Math.sin(a);
      let x = bx(p.b) + ox * c - oy * sn, y = by(p.b) + ox * sn + oy * c;
      if (be0) [x, y] = bendXY(S, be0, x, y);
      return [x, y];
    };
    const topAt = x0 => {
      let top = Infinity;
      S.parts.forEach(p => {
        if (!intact(p.b)) return;
        const [x, y] = partAt(p.i);
        if (Math.abs(x - x0) < 34) top = Math.min(top, y - p.r);
      });
      return top;
    };
    // a pure metal is hit in the middle, so it bends evenly; a molecular solid at a new place each time
    const w = S.bx.x1 - S.bx.x0;
    let ix = kind === 'slide' ? S.bx.x0 + 0.5 * w : S.hitX != null ? S.hitX : S.bx.x0 + 0.3 * w;
    if (kind === 'crumble') {
      for (let k = 0; k < CRUMBLE_AT.length; k++) {
        const x = S.bx.x0 + CRUMBLE_AT[(n + k) % CRUMBLE_AT.length] * w;
        if (isFinite(topAt(x))) { ix = x; break; }
      }
    }
    let top = topAt(ix);
    if (!isFinite(top)) top = S.bx.y0;
    const h = { kind, t0: t, ix, top, grp: new Int8Array(nb), vec: [], gx0, gx1: gx0, gy0, gy1: gy0, n };
    if (kind === 'flake') S.bodies.forEach((B, bi) => { h.grp[bi] = S.parts[B.ids[0]].layer === 0 ? 1 : 0; });
    if (kind === 'snag') {
      S.bodies.forEach((B, bi) => { h.grp[bi] = B.y < S.slipY ? 1 : 0; });
      h.px = S.bx.x1; h.py = S.slipY;
    }
    if (kind === 'shatter') {
      // the block right of the crack drops by one ion: then each ion beside the crack faces an ion with the same charge
      const pairAt = c => S.parts.filter(p => p.ck === c - 1).forEach(p => {
        const q = S.parts.find(o => o.ck === c && o.row === p.row - 1);
        if (q) h.pairs.push([p.i, q.i]);
      });
      h.pairs = [];
      if (!n) {
        S.bodies.forEach((B, bi) => { h.grp[bi] = B.x > S.slipX ? 1 : 0; });
        h.px = S.bx.x1; h.py = S.bx.y1 + S.d;
        pairAt(S.slipCol);
        h.pieces = [[0, S.slipCol - 1], [S.slipCol, S.cols - 1]];
      } else {
        // one hammer, on the widest piece; the blow splits every piece two or more ions wide, each down its middle
        h.mv = new Int8Array(nb);
        h.pieces = [];
        h.strikes = [];
        D.pieces.forEach(([c0, c1]) => {
          if (c1 <= c0) { h.pieces.push([c0, c1]); return; }
          const c = c0 + Math.floor((c1 - c0 + 1) / 2);
          h.pieces.push([c0, c - 1], [c, c1]);
          let sx = 0, sn = 0, tp = Infinity;
          S.bodies.forEach((B, bi) => {
            const p = S.parts[B.ids[0]];
            if (p.ck < c0 || p.ck > c1) return;
            h.mv[bi] = p.ck < c ? -1 : 1;
            if (p.ck === c) { sx += bx(bi); sn++; tp = Math.min(tp, by(bi) - p.r); }
          });
          h.strikes.push({ ix: sx / sn, top: tp, w: c1 - c0 });
          pairAt(c);
        });
      }
      // the pieces stay in the picture: if they would go past the bottom or into the thermometer, the whole view moves
      // up or left while the hammer is raised (never so far up that the hammer leaves the top)
      let lo = Infinity, hi = -Infinity, le = Infinity, ri = -Infinity;
      S.bodies.forEach((B, bi) => {
        const r = S.parts[B.ids[0]].r, k = n ? h.mv[bi] : h.grp[bi] ? 1 : 0, drop = k === 1 ? S.d + 8 : 0;
        const sx = n ? k * 14 : k ? 34 : 0;
        lo = Math.min(lo, by(bi) - r); hi = Math.max(hi, by(bi) + drop + r);
        le = Math.min(le, bx(bi) + sx - r); ri = Math.max(ri, bx(bi) + sx + r);
      });
      let dy = 0, dx = 0;
      if (hi > 394) dy = 394 - hi;
      if (lo + dy < 52) dy = 52 - lo;
      if (ri > 506) dx = 506 - ri;
      if (le + dx < 8) dx = 8 - le;
      h.gx1 = gx0 + dx; h.gy1 = gy0 + dy;
      h.ix += dx; h.top += dy;
      if (h.py != null) { h.px += dx; h.py += dy; }
      if (h.strikes) {
        h.strikes.forEach(k => { k.ix += dx; k.top += dy; });
        h.strikes = [h.strikes.reduce((a, b) => (b.w > a.w ? b : a))];
      }
    }
    if (kind === 'slide') { h.e0 = be0; h.e1 = BEND_E[Math.min(n, BEND_E.length - 1)]; }
    if (kind === 'crumble') {
      // the molecules nearest the hammer break away, about a ninth of the crystal each hit (one sugar molecule, a
      // handful of iodine): thrown up and out, they fall out of the picture (px per second)
      const near = S.bodies.map((B, bi) => bi).filter(intact)
        .map(bi => ({ bi, dx: bx(bi) - ix, d: Math.hypot(bx(bi) - ix, by(bi) - top) })).sort((a, b) => a.d - b.d);
      const k = Math.min(near.length, Math.max(1, Math.round(nb * 0.11)));
      near.slice(0, k).forEach(({ bi, dx }, j) => {
        const f = 1 - j / k;
        h.vec[bi] = { x: (dx >= 0 ? 1 : -1) * (60 + 90 * f) + (R() - 0.5) * 40, y: -(190 + 120 * f) - R() * 60, r: (R() - 0.5) * 5 };
      });
    }
    if (kind === 'crack') {
      const pts = [[ix, top]], n = 7;
      let x = ix;
      for (let k = 1; k <= n; k++) {
        x += (R() - 0.45) * 34;
        pts.push([x, top + ((S.bx.y1 + 6 - top) * k) / n]);
      }
      h.crack = pts;
      const xAt = y => {
        for (let k = 1; k < pts.length; k++) if (y <= pts[k][1]) {
          const s = (y - pts[k - 1][1]) / (pts[k][1] - pts[k - 1][1]);
          return pts[k - 1][0] + s * (pts[k][0] - pts[k - 1][0]);
        }
        return pts[pts.length - 1][0];
      };
      S.bodies.forEach((B, bi) => { h.grp[bi] = B.x < xAt(B.y) ? -1 : 1; });
      h.px = pts[pts.length - 1][0]; h.py = pts[pts.length - 1][1];
    }
    h.dur = { shatter: 1.7, hard: 1.3, crumble: 1.5, slide: 1.4, snag: 1.3, crack: 1.4, flake: 1.3 }[kind];
    if (!h.strikes) h.strikes = [{ ix: h.ix, top: h.top }];
    h.broken = kind === 'shatter' || kind === 'slide' || kind === 'crumble' || kind === 'crack' || kind === 'flake';
    return h;
  }
  // how far an alloy's top layers have moved (snag: a little, and back), and graphite's top sheet (flake)
  function slideOff(S, st) {
    const h = st.hit;
    if (!h || h.kind !== 'snag') return 0;
    return 0.28 * S.d * Math.sin(Math.PI * seg(Math.min(st.t - h.t0, h.dur + 1), 0.33, 0.95));
  }
  /* A pure metal bends under the hammer: the crystal curves into an arc, middle down. Each layer keeps its spacing
     along its own curve, so neighbouring layers slide a little past each other: the slip that lets a metal bend
     without breaking. e: 0 (straight) to 1 (bent); everything in the metal, ions, electrons and haze, goes through it */
  const BEND_R = 430;
  function bendE(S, st) {
    const h = st.hit;
    if (h && h.kind === 'slide') return h.e0 + (h.e1 - h.e0) * ease(seg(Math.min(st.t - h.t0, h.dur + 1), 0.33, 0.9));
    return st.dmg ? st.dmg.bend : 0;
  }
  // how far the whole view has moved (up, left) to keep a broken salt in the picture (see startHit): [x, y]
  function viewShift(st) {
    const h = st.hit;
    if (h) { const e = ease(seg(st.t - h.t0, 0, 0.3)); return [h.gx0 + (h.gx1 - h.gx0) * e, h.gy0 + (h.gy1 - h.gy0) * e]; }
    return st.dmg ? [st.dmg.gx, st.dmg.gy] : [0, 0];
  }
  function bendXY(S, e, x, y) {
    if (!e) return [x, y];
    const b = S.bx, xc = (b.x0 + b.x1) / 2, yn = (b.y0 + b.y1) / 2, R = BEND_R / e;
    const rho = R + (y - yn), th = (x - xc) / rho;
    return [xc + rho * Math.sin(th), yn - R + rho * Math.cos(th) + 16 * e];
  }
  function flakeOff(S, st) {
    const h = st.hit;
    if (!h || h.kind !== 'flake') return [0, 0];
    const e = ease(seg(Math.min(st.t - h.t0, h.dur + 1), 0.33, 0.9));
    return [-44 * e, -16 * e];   // to the left: the panel showing one carbon is top right
  }
  function rotAbout(x, y, px, py, a) {
    const c = Math.cos(a), s = Math.sin(a), dx = x - px, dy = y - py;
    return { x: px + dx * c - dy * s, y: py + dx * s + dy * c };
  }
  function hitXf(S, st, bi, x, y) {
    const h = st.hit, tau = Math.min(st.t - h.t0, h.dur + 1), g = h.grp[bi];
    let rot = 0;
    if (h.kind === 'shatter' && h.mv) {
      // a later hit: each struck half drops by one ion, then the halves of each piece push apart
      const k = h.mv[bi];
      if (k === 1) y += S.d * ease(seg(tau, 0.33, 0.62));
      if (k) x += k * 14 * ease(seg(tau, 0.95, 1.55));
    } else if (h.kind === 'shatter' && g) {
      // pushed down by one ion, then like charges push the block away and it tips off
      y += S.d * ease(seg(tau, 0.33, 0.62));
      const e = ease(seg(tau, 0.95, 1.55));
      x += 30 * e;
      const r = rotAbout(x, y, h.px, h.py, 0.07 * e);
      x = r.x; y = r.y; rot = 0.07 * e;
    } else if (h.kind === 'snag' && g) {
      x += slideOff(S, st);
    } else if (h.kind === 'flake' && g) {
      const o = flakeOff(S, st);
      x += o[0]; y += o[1];
    } else if (h.kind === 'hard' && tau > 0.33) {
      x += 2.6 * Math.sin((tau - 0.33) * 75) * Math.exp(-(tau - 0.33) * 8);
    } else if (h.kind === 'crumble' && h.vec[bi]) {
      const v = h.vec[bi], T = Math.max(0, tau - 0.33);
      x += v.x * T; y += v.y * T + 450 * T * T; rot = v.r * T;
    } else if (h.kind === 'crack') {
      const e = ease(seg(tau, 0.45, 1.05));
      x += g * 11 * e; y += 2 * e;
      const r = rotAbout(x, y, h.px, h.py, g * 0.035 * e);
      x = r.x; y = r.y; rot = g * 0.035 * e;
    }
    return { x, y, rot };
  }

  /* ---------- drop it in water: water molecules, and the order pieces come off ---------- */
  const f1 = v => v.toFixed(1);
  // a water molecule: its O at (0, 0), its two H atoms toward +x (H–O–H 104.5°), the sizes of the ice model
  const RO = 11, RH = 6, ROH = 19, HA = (52.25 * Math.PI) / 180;
  function waterEl(parent, cls) {
    const g = mk('g', { class: cls }, parent);
    const hx = f1(ROH * Math.cos(HA)), hy = f1(ROH * Math.sin(HA));
    mk('path', { d: 'M0 0 L' + hx + ' ' + hy + ' M0 0 L' + hx + ' -' + hy, class: 'cr-bond cr-h2o-bond' }, g);
    mk('circle', { cx: hx, cy: hy, r: RH, fill: 'url(#crg-H)', class: 'cr-ball' }, g);
    mk('circle', { cx: hx, cy: '-' + hy, r: RH, fill: 'url(#crg-H)', class: 'cr-ball' }, g);
    mk('circle', { r: RO, fill: 'url(#crg-O)', class: 'cr-ball' }, g);
    return g;
  }
  /* The order pieces come off: always one with the fewest neighbours still in the crystal (corners, then edges), the
     furthest out first. bias(body): added to its count, to hold some back. Returns [{ bi, nx, ny }], nx, ny: the way
     out, away from what is left */
  function peelOrder(S, n, bias) {
    const B = S.bodies, lim = S.d * 1.08, left = new Set(B.map((b, i) => i));
    const nb = B.map((b, i) => B.map((c, j) => j).filter(j => j !== i && Math.hypot(B[j].x - b.x, B[j].y - b.y) < lim));
    const out = [];
    while (out.length < n && left.size) {
      let cx = 0, cy = 0;
      left.forEach(i => { cx += B[i].x; cy += B[i].y; });
      cx /= left.size; cy /= left.size;
      let best = -1, bs = Infinity;
      left.forEach(i => {
        const sc = nb[i].filter(j => left.has(j)).length + (bias ? bias(B[i]) : 0) - Math.hypot(B[i].x - cx, B[i].y - cy) / 1000;
        if (sc < bs) { bs = sc; best = i; }
      });
      left.delete(best);
      // the way out: away from the middle of what is left
      let mx = 0, my = 0;
      left.forEach(i => { mx += B[i].x; my += B[i].y; });
      const k = left.size || 1, dx = B[best].x - (left.size ? mx / k : cx), dy = B[best].y - (left.size ? my / k : cy), d = Math.hypot(dx, dy);
      out.push({ bi: best, nx: d > 1 ? dx / d : 0, ny: d > 1 ? dy / d : -1 });
    }
    return out;
  }

  /* ---------- the stage ---------- */
  function create(svg, opts) {
    opts = opts || {};
    ensureDefs();
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.classList.add('cr-svg');
    const gTiles = mk('g', null, svg), gMain = mk('g', null, svg);
    const gCell = mk('g', { class: 'cr-cell' }, svg);
    const gCircuit = mk('g', { class: 'cr-circuit', opacity: 0 }, svg);
    const gThermo = mk('g', { class: 'cr-thermo' }, svg);
    const gFx = mk('g', null, svg);
    const gHammer = mk('g', { class: 'cr-hammer', opacity: 0 }, svg);
    // drop it in water: the view zooms out until the water molecules round the crystal show (startWet)
    const gWet = mk('g', { class: 'cr-wet' }, svg);
    gWet.style.display = 'none';
    let WS = null;

    // hammer: drawn at rest with its face on (0, 0); a wooden handle to the left
    // the hammer (hammerEl can make more, though every hit now uses one)
    const hammers = [];
    function hammerEl(k) {
      while (hammers.length <= k) {
        const g = mk('g', null, gHammer);
        mk('rect', { x: -112, y: -24, width: 100, height: 9, rx: 4, class: 'cr-ham-handle' }, g);
        mk('rect', { x: -16, y: -40, width: 32, height: 40, rx: 5, class: 'cr-ham-head' }, g);
        mk('rect', { x: -16, y: -6, width: 32, height: 6, rx: 2, class: 'cr-ham-face' }, g);
        hammers.push(g);
      }
      return hammers[k];
    }
    hammerEl(0);

    // thermometer
    const yOf = T => TH.bot - ((T - TH.lo) / (TH.hi - TH.lo)) * (TH.bot - TH.top);
    mk('rect', { x: TH.x - 9, y: TH.top - 8, width: 18, height: TH.bot - TH.top + 20, rx: 9, class: 'cr-th-glass' }, gThermo);
    mk('circle', { cx: TH.x, cy: TH.bot + 18, r: 17, class: 'cr-th-glass' }, gThermo);
    mk('circle', { cx: TH.x, cy: TH.bot + 18, r: 11.5, class: 'cr-th-fill' }, gThermo);
    const thFill = mk('rect', { x: TH.x - 4.5, width: 9, rx: 4.5, class: 'cr-th-fill' }, gThermo);
    [0, 1000, 2000, 3000, 4000].forEach(T => {
      mk('line', { x1: TH.x - 15, x2: TH.x - 9, y1: yOf(T), y2: yOf(T), class: 'cr-th-tick' }, gThermo);
      const t = mk('text', { x: TH.x - 19, y: yOf(T) + 4, 'text-anchor': 'end', 'font-size': 11, class: 'cr-th-num' }, gThermo);
      t.textContent = String(T);
    });
    const thUnit = mk('text', { x: TH.x, y: TH.top - 16, 'text-anchor': 'middle', 'font-size': 11, class: 'cr-th-num' }, gThermo);
    thUnit.textContent = '°C';
    const mpMark = mk('g', { opacity: 0 }, gThermo);
    const mpLine = mk('line', { x1: TH.x - 12, x2: TH.x + 14, class: 'cr-th-mp' }, mpMark);
    const mpText = mk('text', { x: TH.x + 17, 'text-anchor': 'start', 'font-size': 11, class: 'cr-th-mptext' }, mpMark);
    const thRead = mk('text', { x: TH.x, y: H - 12, 'text-anchor': 'middle', 'font-size': 16, class: 'cr-th-read' }, gThermo);

    // circuit: − electrode on the left, battery, bulb, + electrode on the right
    const cWire = mk('path', { class: 'cr-wire' }, gCircuit);
    const elL = mk('rect', { width: 9, rx: 2, class: 'cr-electrode' }, gCircuit), elR = mk('rect', { width: 9, rx: 2, class: 'cr-electrode' }, gCircuit);
    const sgnL = mk('text', { 'text-anchor': 'middle', 'font-size': 17, class: 'cr-sign' }, gCircuit), sgnR = mk('text', { 'text-anchor': 'middle', 'font-size': 17, class: 'cr-sign' }, gCircuit);
    sgnL.textContent = MINUS; sgnR.textContent = '+';
    const batt = mk('g', null, gCircuit);
    mk('rect', { x: -8, y: -14, width: 16, height: 28, class: 'cr-batt-gap' }, batt);
    mk('line', { x1: -5, x2: -5, y1: -8, y2: 8, class: 'cr-batt-neg' }, batt);
    mk('line', { x1: 5, x2: 5, y1: -15, y2: 15, class: 'cr-batt-pos' }, batt);
    const bulb = mk('g', null, gCircuit);
    const glow = mk('circle', { r: 26, class: 'cr-glow', opacity: 0 }, bulb);
    const rays = mk('g', { class: 'cr-rays', opacity: 0 }, bulb);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      mk('line', { x1: Math.cos(a) * 19, y1: Math.sin(a) * 19, x2: Math.cos(a) * 26, y2: Math.sin(a) * 26 }, rays);
    }
    const glass = mk('circle', { r: 13, class: 'cr-bulb' }, bulb);
    mk('path', { d: 'M-5 6 L-5 -1 Q0 -8 5 -1 L5 6', class: 'cr-filament' }, bulb);

    const fx = {
      crack: mk('path', { class: 'cr-crack', opacity: 0 }, gFx),
      arrows: mk('g', { class: 'cr-push', opacity: 0 }, gFx),
      flash: mk('g', { class: 'cr-flash', opacity: 0 }, gFx),
    };

    let S = null, minis = [], view = 'none';

    /* Diamond and graphite turn: drag them (mouse or pen; a finger turns them side to side, so the page still
       scrolls), or the arrow keys once the picture has focus */
    let turnDrag = null, turnDirty = false;
    function turnBy(dax, day) {
      S.view.ay += day;
      S.view.ax = Math.max(-1.5, Math.min(1.5, S.view.ax + dax));
      turnDirty = true;
    }
    svg.addEventListener('pointerdown', e => {
      if (view !== 'one' || !S || !S.turnable) return;
      turnDrag = { x: e.clientX, y: e.clientY, id: e.pointerId };
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
      svg.classList.add('is-turning');
    });
    svg.addEventListener('pointermove', e => {
      if (!turnDrag || e.pointerId !== turnDrag.id || !S || !S.turnable) return;
      const k = 3.4 / Math.max(240, svg.getBoundingClientRect().width);   // across the whole picture: about half a turn
      turnBy(-(e.clientY - turnDrag.y) * k, (e.clientX - turnDrag.x) * k);
      turnDrag.x = e.clientX; turnDrag.y = e.clientY;
    });
    const endTurn = e => {
      if (!turnDrag || (e && e.pointerId !== turnDrag.id)) return;
      turnDrag = null;
      svg.classList.remove('is-turning');
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => svg.addEventListener(t, endTurn));
    svg.addEventListener('keydown', e => {
      if (view !== 'one' || !S || !S.turnable || e.altKey || e.ctrlKey || e.metaKey) return;
      const d = 0.15, mv = { ArrowLeft: [0, -d], ArrowRight: [0, d], ArrowUp: [d, 0], ArrowDown: [-d, 0] }[e.key];
      if (!mv) return;
      e.preventDefault();
      e.stopPropagation();   // in presentation view the arrows would otherwise change section
      turnBy(mv[0], mv[1]);
    });
    function setTurnable(on) {
      svg.classList.toggle('is-turnable', on);
      if (on) svg.setAttribute('tabindex', '0'); else svg.removeAttribute('tabindex');
      endTurn();
    }
    const cache = {};
    let st = fresh();
    let tw = 0, last = 0;

    function fresh(start) {
      return { T: start == null ? 25 : start, m: 0, heat: 0, conduct: false, cOn: 0, lit: 0, flow: 0, ionD: 0, eD: 0, hit: null, vib: 0.9, t: 0, tw: 0, heldOn: 0, wet: 0 };
    }
    function startT() { return S && S.cfg.start != null ? S.cfg.start : 25; }
    function res() { return S ? (cache[S.key] = cache[S.key] || {}) : {}; }
    function changed() { if (opts.onChange) opts.onChange(); }
    function word() { return S && S.cfg.sublime ? 'Gas' : S && S.cfg.glass ? 'Softened' : 'Melted'; }

    /* Diamond and graphite: a panel top right shows one carbon (ringed in the crystal) and the carbons bonded to it,
       turned with the crystal, so the shape around every carbon shows: tetrahedral (sp³) or trigonal planar (sp²).
       It starts from its own view (one bond straight up; the sheet seen from above), the one that shows the shape
       best, and turns by as much as the crystal does */
    const CELL = { x: 378, y: 10, w: 140, h: 182, len: 46 };
    let cellEls = null, cellLeft = false;
    function clearCell() {
      while (gCell.firstChild) gCell.removeChild(gCell.firstChild);
      gCell.removeAttribute('transform');
      cellEls = null;
      cellLeft = false;
    }
    // On a wide stage (presentation view, a big screen) the picture leaves empty bands left and right: the panel moves
    // to the far left, half way down, and the crystal goes back to the middle of its box
    function placeCell() {
      if (!cellEls || !S || !S.c3) return;
      const r = svg.getBoundingClientRect();
      let left = false, x0 = 0;
      if (r.width > 0 && r.height > 0) {
        const vw = (r.width * H) / r.height;               // the width that shows, in picture units (meet: height fits)
        x0 = -(vw - W) / 2;
        // it may reach into the picture as far as x 84, the space left of the crystal's − electrode
        left = x0 + 16 + CELL.w <= 84;
      }
      gCell.setAttribute('transform', left ? 'translate(' + (x0 + 16 - CELL.x).toFixed(1) + ' ' + ((H - CELL.h) / 2 - CELL.y).toFixed(1) + ')' : '');
      if (left === cellLeft) return;
      cellLeft = left;
      S.c3.x = S.c3.x0 - (left ? 0 : 36);
      project3D(S);
      layoutCircuit();
    }
    function cellAtom(parent, r) {
      const g = mk('g', null, parent);
      mk('circle', { r, fill: 'url(#crg-C)', class: 'cr-ball' }, g);
      const t = mk('text', { class: 'cr-lab', 'font-size': 11, y: 4, 'text-anchor': 'middle', fill: COL.C[2] }, g);
      t.textContent = 'C';
      return g;
    }
    function buildCell() {
      clearCell();
      if (!S || !S.cell) return;
      const c = S.cell;
      mk('rect', { x: CELL.x, y: CELL.y, width: CELL.w, height: CELL.h, rx: 12, class: 'cr-tile' }, gCell);
      // the shape the outer carbons mark out: a flat triangle (graphite), or the edges of a tetrahedron (diamond)
      const shape = mk(c.flat ? 'polygon' : 'g', { class: 'cr-cell-shape' }, gCell);
      const edges = c.flat ? [] : [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(e => ({ e, el: mk('line', null, shape) }));
      const arms = c.nb.map(() => {
        const g = mk('g', null, gCell);
        return { g, bond: mk('line', { class: 'cr-bond cr-cell-bond' }, g), atom: cellAtom(g, 9.5) };
      });
      const mid = cellAtom(gCell, 12);
      const arc = mk('path', { class: 'cr-cell-arc' }, gCell);
      const ang = mk('text', { class: 'cr-cell-angle', 'font-size': 12, 'text-anchor': 'middle' }, gCell);
      ang.textContent = c.angle;
      const px = svg.getBoundingClientRect().width / W || 1;
      let fs = Math.min(16, Math.max(13, 9 / px));
      const name = mk('text', { class: 'cr-cell-name', x: CELL.x + CELL.w / 2, y: CELL.y + CELL.h - 12, 'text-anchor': 'middle', 'font-size': fs }, gCell);
      name.textContent = c.name;
      const tw0 = name.getComputedTextLength ? name.getComputedTextLength() : 0;
      if (tw0 > CELL.w - 14) name.setAttribute('font-size', (fs * (CELL.w - 14) / tw0).toFixed(1));
      const k3 = Math.sqrt(8 / 9), turn = f => [0, 1, 2].map(n => f((n * 2 * Math.PI) / 3));
      const u = c.flat ? turn(a => [Math.cos(a), 0, Math.sin(a)])
        : [[0, -1, 0]].concat(turn(a => [k3 * Math.cos(a), 1 / 3, k3 * Math.sin(a)]));
      cellEls = { shape, edges, arms, mid, arc, ang, u, pair: null };
      paintCell();
      placeCell();
    }
    function paintCell() {
      if (!cellEls || !S || !S.cell) return;
      const c = S.cell, E = cellEls;
      const R = rotator(Math.max(-1.5, Math.min(1.5, c.view.ax + S.view.ax - S.view0.ax)), c.view.ay + S.view.ay - S.view0.ay, 0);
      const cx = CELL.x + CELL.w / 2, cy = CELL.y + 84;
      const w = E.u.map(v => R(v[0], v[1], v[2]));             // turned: [x, y, depth], length 1
      const at = (v, s) => [cx + v[0] * s, cy + v[1] * s];
      const P = w.map(v => at(v, CELL.len * (1 + 0.18 * v[2])));   // a little perspective: nearer bonds look longer
      if (c.flat) E.shape.setAttribute('points', P.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '));
      E.edges.forEach(({ e, el }) => {
        el.setAttribute('x1', P[e[0]][0].toFixed(1)); el.setAttribute('y1', P[e[0]][1].toFixed(1));
        el.setAttribute('x2', P[e[1]][0].toFixed(1)); el.setAttribute('y2', P[e[1]][1].toFixed(1));
      });
      E.mid.setAttribute('transform', 'translate(' + cx + ' ' + cy + ')');
      // back carbons first, then the middle one, then the front carbons (their bonds cross over it)
      const order = w.map((v, k) => k).sort((a, b) => w[a][2] - w[b][2]);
      order.forEach(k => {
        const A = E.arms[k], z = w[k][2];
        A.bond.setAttribute('x1', cx); A.bond.setAttribute('y1', cy);
        A.bond.setAttribute('x2', P[k][0].toFixed(1)); A.bond.setAttribute('y2', P[k][1].toFixed(1));
        A.atom.setAttribute('transform', 'translate(' + P[k][0].toFixed(1) + ' ' + P[k][1].toFixed(1) + ')');
        A.atom.firstChild.setAttribute('r', (9.5 + 2.5 * z).toFixed(1));
        A.g.setAttribute('opacity', (0.7 + 0.3 * z).toFixed(2));
        gCell.appendChild(A.g);
      });
      // the middle carbon goes between the back and front ones
      const front = order.filter(k => w[k][2] >= 0);
      if (front.length) gCell.insertBefore(E.mid, E.arms[front[0]].g); else gCell.appendChild(E.mid);
      gCell.appendChild(E.arc); gCell.appendChild(E.ang);
      // the angle: between the two bonds lying flattest to the screen; kept until another pair shows it much better
      const pairs = [];
      for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) pairs.push([i, j]);
      const q = ([i, j]) => Math.sqrt(Math.max(0, (1 - w[i][2] * w[i][2]) * (1 - w[j][2] * w[j][2])));
      const best = pairs.reduce((a, b) => (q(b) > q(a) ? b : a));
      if (!E.pair || q(E.pair) < 0.75 * q(best)) E.pair = best;
      const [i, j] = E.pair, a = E.u[i], b = E.u[j];
      const th = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))), sn = Math.sin(th);
      const slerp = t => { const ka = Math.sin((1 - t) * th) / sn, kb = Math.sin(t * th) / sn; return R(a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb); };
      let d = '';
      for (let n = 0; n <= 16; n++) { const p = at(slerp(n / 16), 21); d += (n ? ' L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
      E.arc.setAttribute('d', d);
      const m = slerp(0.5), ml = Math.hypot(m[0], m[1]) || 1, lp = [cx + (m[0] / ml) * 36, cy + (m[1] / ml) * 36];
      E.ang.setAttribute('x', lp[0].toFixed(1)); E.ang.setAttribute('y', (lp[1] + 4).toFixed(1));
      E.ang.setAttribute('opacity', (0.35 + 0.65 * q(E.pair)).toFixed(2));
    }

    function clearMain() {
      clearCell();
      while (gMain.firstChild) gMain.removeChild(gMain.firstChild);
      while (gTiles.firstChild) gTiles.removeChild(gTiles.firstChild);
      minis = [];
      S = null;
    }

    function show(key) {
      if (view === 'one' && S && S.key === key) return;
      clearMain();
      view = 'one';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      S = build(key, BOX, false);
      draw(S, gMain);
      if (S.c3) project3D(S);
      buildCell();
      st = fresh(startT());
      setWet(false);
      layoutCircuit();
      frame(performance.now(), true);
      changed();
    }
    function ariaOne() {
      svg.setAttribute('aria-label', st.wet
        ? 'A piece of ' + S.cfg.formula + ' in water, zoomed in to show its particles and the water molecules round it.'
        : 'Crystal of ' + S.cfg.formula + '. Use the buttons to hit it, heat it, test its conductivity, or drop it in water.' +
          (S.turnable ? ' Drag it, or use the arrow keys, to turn it.' : ''));
    }

    /* ---------- drop it in water ---------- */
    // the water view takes the place of the crystal, its thermometer and its circuit (on), or gives it back (off)
    function setWet(on) {
      gWet.style.display = on ? '' : 'none';
      if (!on) { while (gWet.firstChild) gWet.removeChild(gWet.firstChild); WS = null; }
      [gMain, gCell, gThermo, gCircuit, gFx, gHammer].forEach(g => { g.style.display = on ? 'none' : ''; });
      if (S) { setTurnable(!on && !!S.turnable); ariaOne(); }
    }
    // the part of the picture on screen, in picture units (a wide or tall stage shows more than 640 × 400)
    function shown() {
      const r = svg.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return { x0: 0, y0: 0, x1: W, y1: H };
      const k = Math.min(r.width / W, r.height / H), vw = r.width / k, vh = r.height / k;
      return { x0: (W - vw) / 2, y0: (H - vh) / 2, x1: (W + vw) / 2, y1: (H + vh) / 2 };
    }
    /* WS: the water view. C: the piece of crystal; bulk: the water molecules all round; ps: what comes off (or, for
       MgO, the surface ions the water lines up on), each { kind: body / oh / h2, x, y, vx, vy, R (room it takes, with
       its water molecules), shell: [water molecules held round it] }. Everything is in world units: the view is
       drawn at WZ of its size, centred on the stage */
    function startWet() {
      const key = S.key, mode = WATER[key] || 'none', R = rng(key.length * 53 + 11);
      while (gWet.firstChild) gWet.removeChild(gWet.firstChild);
      const v = shown(), toW = (x, y) => [W / 2 + (x - W / 2) / WZ, H / 2 + (y - H / 2) / WZ];
      const [x0, y0] = toW(v.x0, v.y0), [x1, y1] = toW(v.x1, v.y1);
      const C = build(key, wetBox(S.cfg), false);
      if (C.c3) { C.c3.x = C.c3.x0; project3D(C); }
      C.focus = null;
      const g = mk('g', null, gWet);
      // ice floats: about a tenth of it sits above the surface, with air over it
      const surf = mode === 'melt' ? C.bx.y0 + 0.12 * (C.bx.y1 - C.bx.y0) : y0 - 60;
      const bg = mk('rect', { x: f1(x0 - 60), y: f1(surf), width: f1(x1 - x0 + 120), height: f1(y1 - surf + 60), class: 'cr-wet-bg' }, g);
      if (mode === 'melt') mk('line', { x1: f1(x0 - 60), x2: f1(x1 + 60), y1: f1(surf), y2: f1(surf), class: 'cr-wet-surf' }, g);
      const gBulk = mk('g', null, g);
      draw(C, g);
      const gTop = mk('g', null, g);
      const P = { C, mode, g, bg, gBulk, surf, room: { x0, y0, x1, y1 }, t: 0, tw: 0, ps: [], bulk: [], gone: new Uint8Array(C.bodies.length), tR: 2.8 };
      // the water all round: a loose, jittered grid; those where the crystal is stay hidden until it has gone
      const sp = 56, rh = sp * 0.87;
      for (let row = 0, y = y0 - 24; y < y1 + 34; row++, y += rh)
        for (let x = x0 - 24 + (row % 2) * sp / 2; x < x1 + 34; x += sp) {
          const hx = x + (R() - 0.5) * 14, hy = y + (R() - 0.5) * 14;
          if (hy < surf + 18) continue;
          const near = [];
          C.parts.forEach((q, i) => { if (Math.hypot(q.x - hx, q.y - hy) < q.r + 32) near.push(i); });
          P.bulk.push({ hx, hy, ph: [R() * 6.3, R() * 6.3, R() * 6.3, R() * 6.3], a0: R() * 6.283, spin: (R() - 0.5) * 1.2, near, op: near.length ? 0 : 1, el: waterEl(gBulk, 'cr-h2o') });
        }
      const add = o => { const p = Object.assign({ free: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0, spin: (R() - 0.5) * 0.7, shell: [], op: 1 }, o); P.ps.push(p); return p; };
      // water molecules held round an ion: the O end toward a + ion, an H toward a − ion. Before the ion comes off they
      // gather on its outside (fan); once it is free they spread all round it (even)
      const ionShell = (p, n, cat) => {
        const q = C.parts[C.bodies[p.bi].ids[0]], d = q.r + (cat ? RO + 3 : RH + 3);
        for (let k = 0; k < n; k++) p.shell.push({ el: waterEl(gTop, 'cr-h2o'), cat, d,
          fan: n > 1 ? ((-48 + 32 * k) * Math.PI) / 180 : 0, even: ((-135 + 90 * k) * Math.PI) / 180 });
        p.R = d + (cat ? ROH + RH : ROH + RO) + 2;
        p.core = q.r;
      };
      const isCat = bi => (C.parts[C.bodies[bi].ids[0]].q || 1) > 0;
      const body = (o, t) => Object.assign(add({ kind: 'body', bi: o.bi, nx: o.nx, ny: o.ny, base: Math.atan2(o.ny, o.nx), tRel: t }), {});
      if (mode === 'ions') {
        const order = peelOrder(C, C.bodies.length);
        order.forEach((o, i) => { const p = body(o, 1.4 + 0.45 * i); p.tShell = p.tRel - 0.55; ionShell(p, 4, isCat(o.bi)); });
        P.tR = 1.4 + 0.45 * (order.length - 1) + 1.8;
      } else if (mode === 'slight') {
        // every surface ion: one water molecule lined up on it, pointing out. The first + ion and the first − ion in
        // line come off, with water molecules all round them; the rest stay
        const out = { true: 2, false: 3.4 };
        peelOrder(C, C.bodies.length).forEach((o, i) => {
          const B = C.bodies[o.bi], cat = isCat(o.bi), k = C.bodies.filter(c => Math.hypot(c.x - B.x, c.y - B.y) < C.d * 1.08).length - 1;
          if (out[cat]) {
            const p = body(o, out[cat]);
            p.tShell = p.tRel - 0.55;
            ionShell(p, 4, cat);
            out[cat] = 0;
            return;
          }
          if (k >= 4) return;
          // it stays, so its water molecule points straight out of the crystal: away from all its neighbours
          let nx = 0, ny = 0;
          C.bodies.forEach(c => {
            const dx = B.x - c.x, dy = B.y - c.y, d = Math.hypot(dx, dy);
            if (d > 1 && d < C.d * 1.08) { nx += dx / d; ny += dy / d; }
          });
          const p = body({ bi: o.bi, nx, ny }, Infinity);
          p.anchored = true; p.tShell = 1 + 0.06 * i;
          ionShell(p, 1, cat);
        });
        P.tR = 5.2;
      } else if (mode === 'molecules') {
        // sugar: whole molecules, each held to water molecules by hydrogen bonds (an O–H of the sugar to a water O)
        const order = peelOrder(C, C.bodies.length);
        order.forEach((o, i) => {
          const p = body(o, 1.4 + 1.1 * i), hs = C.bodies[o.bi].ids.filter(id => C.parts[id].col === 'H');
          p.tShell = p.tRel + 0.15; p.R = 96; p.core = 70;
          hs.filter((id, k) => k % 2 === 0).forEach(h => p.shell.push({ el: waterEl(gTop, 'cr-h2o'), hb: h, line: mk('line', { class: 'cr-imf' }, gTop) }));
        });
        P.tR = 1.4 + 1.1 * (order.length - 1) + 2.2;
      } else if (mode === 'melt') {
        // the ice melts from its edges under the water first; the part above the surface goes last
        const order = peelOrder(C, C.bodies.length, B => (B.y < surf ? 50 : 0));
        order.forEach((o, i) => { const p = body(o, 1.4 + 0.24 * i); p.R = 30; p.core = 24; });
        P.tR = 1.4 + 0.24 * (order.length - 1) + 1.4;
      } else if (mode === 'react') {
        // 2Na + 2H₂O → 2Na⁺ + 2OH⁻ + H₂: for each Na⁺ an OH⁻, and an H₂ for every two
        const order = peelOrder(C, 8);
        order.forEach((o, i) => {
          const p = body(o, 1.4 + 0.65 * i);
          p.tShell = p.tRel - 0.55;
          ionShell(p, 4, true);
          const B = C.bodies[o.bi], side = i % 2 ? 1 : -1;
          const oh = add({ kind: 'oh', tRel: p.tRel + 0.25, x: B.x + o.nx * 62 - o.ny * 34 * side, y: B.y + o.ny * 62 + o.nx * 34 * side, nx: o.nx, ny: o.ny, R: 30, core: 17 });
          oh.el = mk('g', { opacity: 0 }, gTop);
          mk('circle', { r: 17, fill: 'url(#crg-OH)', class: 'cr-ball' }, oh.el);
          setChem(mk('text', { class: 'cr-lab', 'font-size': 12, fill: COL.OH[2], y: 4.3, 'text-anchor': 'middle' }, oh.el), 'OH⁻', 12);
          if (i % 2) {
            const h2 = add({ kind: 'h2', tRel: p.tRel + 0.35, x: B.x + o.nx * 52, y: B.y + o.ny * 52, nx: 0, ny: -1, R: 22, core: 14 });
            h2.el = mk('g', { opacity: 0 }, gTop);
            mk('line', { x1: -9, x2: 9, y1: 0, y2: 0, class: 'cr-bond' }, h2.el);
            [-9, 9].forEach(hx => {
              mk('circle', { cx: hx, r: 7, fill: 'url(#crg-H)', class: 'cr-ball' }, h2.el);
              mk('text', { class: 'cr-lab', x: hx, y: 3.4, 'font-size': 9.5, fill: COL.H[2], 'text-anchor': 'middle' }, h2.el).textContent = 'H';
            });
          }
        });
        P.tR = 1.4 + 0.65 * (order.length - 1) + 1.8;
      }
      WS = P;
    }
    // where a body of the crystal sits now (its middle), and which way out
    function bodyAt(P, p) {
      if (p.free) return [p.x, p.y];
      const B = P.C.bodies[p.bi];
      return [B.x, B.y];
    }
    function stepWet(dt) {
      const P = WS, C = P.C, rm = P.room;
      P.t += dt;
      if (!reduced()) P.tw += dt;
      const t = P.t;
      P.ps.forEach(p => {
        if (p.free || p.anchored || t < p.tRel) return;
        p.free = true;
        if (p.kind === 'body') {
          const B = C.bodies[p.bi];
          p.x = B.x; p.y = B.y;
          P.gone[p.bi] = 1;
        }
        const v0 = p.kind === 'h2' ? 40 : 120;
        p.vx = p.nx * v0; p.vy = p.ny * v0;
      });
      const free = P.ps.filter(p => p.free && !p.out);
      // each drifts through the liquid, turning a little at random; H₂ rises
      free.forEach(p => {
        if (p.kind === 'h2') {
          p.vx += (-p.vx * 2 + (Math.random() - 0.5) * 60) * dt;
          p.vy += (-120 - p.vy) * Math.min(1, dt * 1.6);
        } else {
          const turn = (Math.random() - 0.5) * 5 * dt, cs = Math.cos(turn), sn = Math.sin(turn);
          const vx = p.vx * cs - p.vy * sn;
          p.vy = p.vx * sn + p.vy * cs; p.vx = vx;
          const spd = Math.hypot(p.vx, p.vy) || 1, f = 1 + (16 / spd - 1) * Math.min(1, dt * 1.1);
          p.vx *= f; p.vy *= f;
          if (P.mode === 'melt' && p.y < P.surf + 70) p.vy += 220 * dt;    // melted water runs down into the liquid
        }
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
      });
      // they keep their room: from each other, and from what is left of the crystal
      // (a gentle push at longer range too, so what has dissolved spreads through all the water)
      const k = Math.min(1, dt * 6);
      for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) {
        const a = free[i], b = free[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = (a.R + b.R) * 0.82;
        if (d < min * 2.2 && a.kind !== 'h2' && b.kind !== 'h2') {
          const g = (40 * (1 - d / (min * 2.2)) * dt) / d;
          a.vx -= dx * g; a.vy -= dy * g; b.vx += dx * g; b.vy += dy * g;
        }
        if (d >= min) continue;
        const f = ((min - d) / d) * 0.5 * k;
        a.x -= dx * f; a.y -= dy * f; b.x += dx * f; b.y += dy * f;
      }
      free.forEach(p => {
        C.parts.forEach(q => {
          if (P.gone[q.b]) return;
          const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 0.01, min = p.R * 0.8 + q.r;
          if (d < min) { const f = ((min - d) / d) * k; p.x += dx * f; p.y += dy * f; }
        });
        const m = p.R * 0.6;
        if (p.x < rm.x0 + m) { p.x = rm.x0 + m; p.vx = Math.abs(p.vx); } else if (p.x > rm.x1 - m) { p.x = rm.x1 - m; p.vx = -Math.abs(p.vx); }
        if (p.y > rm.y1 - m) { p.y = rm.y1 - m; p.vy = -Math.abs(p.vy); }
        if (p.kind === 'h2') { if (p.y < rm.y0 - 40) p.out = true; }
        else if (p.y < rm.y0 + m) { p.y = rm.y0 + m; p.vy = Math.abs(p.vy); }
      });
      if (st.wet === 1 && t >= P.tR) {
        st.wet = 2;
        res().water = WATER_TEXT[P.mode];
        changed();
      }
    }
    function paintWet(dt) {
      const P = WS, C = P.C, t = P.t, tw = P.tw, snap = reduced() || !dt;
      // zooming out from the crystal, as the water comes into view
      const z = 1 + (WZ - 1) * ease(seg(t, 0, 0.9)), fade = snap ? 1 : seg(t, 0.1, 0.8);
      P.g.setAttribute('transform', 'translate(' + f1((W / 2) * (1 - z)) + ' ' + f1((H / 2) * (1 - z)) + ') scale(' + z.toFixed(4) + ')');
      P.gBulk.setAttribute('opacity', (0.72 * fade).toFixed(2));
      P.bg.setAttribute('opacity', fade.toFixed(2));
      // the crystal, with what has come off moved to where it is now
      const ms = { m: 0, vib: reduced() ? 0 : 0.9, tw, t: tw, hit: null, ionD: 0, eD: 0 };
      place(C, ms);
      P.ps.forEach(p => {
        if (p.kind !== 'body' || !p.free) return;
        const B = C.bodies[p.bi], cs = Math.cos(p.rot), sn = Math.sin(p.rot);
        const jx = reduced() ? 0 : 1.3 * Math.sin(tw * 9.1 + B.ph[0]), jy = reduced() ? 0 : 1.3 * Math.sin(tw * 8.3 + B.ph[2]);
        B.ids.forEach((id, j) => {
          const [ox, oy] = B.rel[j];
          C.pos[id * 2] = p.x + jx + ox * cs - oy * sn;
          C.pos[id * 2 + 1] = p.y + jy + ox * sn + oy * cs;
        });
      });
      if (P.mode === 'react' && C.ePos) {
        // the electrons go with the Na atoms that react (each Na gives one to the water)
        const left = 1 - P.gone.reduce((a, b) => a + b, 0) / C.bodies.length, n = Math.round(C.electrons.length * left);
        C.eOp = C.eOp.map((o, i) => (i < n ? o : 0));
      }
      render(C, ms);
      // the water molecules held round what comes off, and the things that block the water all round
      const obst = [];
      P.ps.forEach(p => {
        if (p.out) return;
        const sop = p.tShell == null ? 0 : snap ? (t >= p.tShell ? 1 : 0) : seg(t, p.tShell, p.tShell + 0.5);
        if (p.kind === 'body') {
          C.bodies[p.bi].ids.forEach(id => { if (p.free) obst.push([C.pos[id * 2], C.pos[id * 2 + 1], C.parts[id].r]); });
          const [cx, cy] = p.free ? [p.x, p.y] : [C.pos[C.bodies[p.bi].ids[0] * 2], C.pos[C.bodies[p.bi].ids[0] * 2 + 1]];
          const spread = p.anchored ? 0 : ease(seg(t, p.tRel + 0.05, p.tRel + 1.2));
          p.shell.forEach((sh, k) => {
            let ox, oy, phi;
            if (sh.hb != null) {
              // a hydrogen bond (dashed) from an H of the sugar to the O of a water molecule
              const hx = C.pos[sh.hb * 2], hy = C.pos[sh.hb * 2 + 1], ux = hx - cx, uy = hy - cy, d = Math.hypot(ux, uy) || 1;
              ox = hx + (ux / d) * (RH + RO + 9); oy = hy + (uy / d) * (RH + RO + 9); phi = Math.atan2(uy, ux);
              sh.line.setAttribute('x1', f1(hx)); sh.line.setAttribute('y1', f1(hy));
              sh.line.setAttribute('x2', f1(ox)); sh.line.setAttribute('y2', f1(oy));
              sh.line.setAttribute('opacity', (sop * 0.9).toFixed(2));
            } else {
              const a = p.base + p.rot * spread + sh.fan + (sh.even - sh.fan) * spread, ux = Math.cos(a), uy = Math.sin(a);
              if (sh.cat) { ox = cx + ux * sh.d; oy = cy + uy * sh.d; phi = a; }
              else { ox = cx + ux * (sh.d + ROH); oy = cy + uy * (sh.d + ROH); phi = a + Math.PI - HA; }
            }
            const wob = reduced() ? 0 : 0.12 * Math.sin(tw * 3.1 + k * 1.9);
            sh.el.setAttribute('transform', 'translate(' + f1(ox) + ' ' + f1(oy) + ') rotate(' + f1(((phi + wob) * 180) / Math.PI) + ')');
            sh.el.setAttribute('opacity', sop.toFixed(2));
            if (sop > 0.3) obst.push([ox, oy, 20]);
          });
        } else {
          const op = !p.free ? 0 : snap ? 1 : seg(t, p.tRel, p.tRel + 0.4);
          p.el.setAttribute('opacity', op.toFixed(2));
          p.el.setAttribute('transform', 'translate(' + f1(p.x) + ' ' + f1(p.y) + ') rotate(' + f1((p.rot * 180) / Math.PI) + ')');
          if (op > 0.2) obst.push([p.x, p.y, p.core]);
        }
      });
      if (P.mode === 'react') P.ps.forEach(p => { if (p.out && p.el) p.el.setAttribute('opacity', 0); });
      // the water all round: hidden where the crystal still is, or where something has come off and taken the room
      const ks = snap ? 1 : Math.min(1, dt * 5);
      P.bulk.forEach(w => {
        const x = w.hx + 7 * Math.sin(tw * 0.6 + w.ph[0]) + 2 * Math.sin(tw * 4.7 + w.ph[1]);
        const y = w.hy + 7 * Math.sin(tw * 0.5 + w.ph[2]) + 2 * Math.sin(tw * 5.3 + w.ph[3]);
        let goal = w.near.some(i => !P.gone[C.parts[i].b]) ? 0 : 1;
        for (let n = 0; goal > 0 && n < obst.length; n++) {
          const o = obst[n], d = Math.hypot(o[0] - x, o[1] - y) - o[2];
          if (d < 30) goal = Math.min(goal, clamp01((d - 20) / 10));
        }
        w.op += (goal - w.op) * ks;
        if (w.op < 0.02) { if (w.vis !== false) { w.el.setAttribute('visibility', 'hidden'); w.vis = false; } return; }
        if (w.vis === false) { w.el.removeAttribute('visibility'); w.vis = true; }
        w.el.setAttribute('opacity', w.op.toFixed(2));
        w.el.setAttribute('transform', 'translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(((w.a0 + w.spin * tw + 0.3 * Math.sin(tw * 2.1 + w.ph[1])) * 180) / Math.PI) + ')');
      });
    }
    function water() {
      if (view !== 'one' || st.wet === 1) return;
      if (st.wet === 2) { st.wet = 0; setWet(false); changed(); return; }
      if (st.heat !== 0 || st.m > 0 || (st.hit && !st.hit.done)) return;
      clearHit();
      st.conduct = false; st.cOn = 0; st.lit = 0; st.flow = 0;
      st.wet = 1;
      setWet(true);
      startWet();
      if (reduced()) { for (let n = 0; n < 900 && st.wet === 1; n++) stepWet(1 / 30); }
      paintWet(0);
      changed();
    }

    // tiles fill the stage: on a tall stage the picture grows taller instead of leaving bands above and below
    let tileItems = null, tileH = H, tileW = 0, retile = 0;
    function tallH() {
      const r = svg.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? Math.round(Math.min(W * 1.2, Math.max(H, (W * r.height) / r.width))) : H;
    }
    if (global.ResizeObserver) new ResizeObserver(() => {
      if (view === 'one') placeCell();
      if (view !== 'tiles') return;
      clearTimeout(retile);
      retile = setTimeout(() => {
        if (view !== 'tiles') return;
        const w = svg.getBoundingClientRect().width;
        if (Math.abs(tallH() - tileH) > 12 || Math.abs(w - tileW) > 24) tiles(tileItems);
      }, 120);
    }).observe(svg);

    function tiles(items) {
      clearMain();
      view = 'tiles';
      tileItems = items;
      tileH = tallH();
      tileW = svg.getBoundingClientRect().width;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + tileH);
      st = fresh();
      setWet(false);
      gThermo.style.display = 'none';
      gCircuit.style.display = 'none';
      setTurnable(false);
      gHammer.setAttribute('opacity', 0);
      Object.values(fx).forEach(n => n.setAttribute('opacity', 0));
      // on a narrow stage (a phone) the picture is drawn small, so the text grows to stay readable: about 10 px on screen
      const sr = svg.getBoundingClientRect(), px = sr.width > 0 ? sr.width / W : 1, narrow = px < 0.75;
      const cols = items.length <= 4 || narrow ? 2 : 3, rows = Math.ceil(items.length / cols), pad = 10;
      const tw2 = (W - pad * (cols + 1)) / cols, th2 = (tileH - pad * (rows + 1)) / rows;
      const s0 = cols === 2 ? (narrow && items.length > 4 ? 0.36 : 0.5) : 0.4;
      const lineParts = ln => { const i = ln.indexOf(': '); return i > 0 ? [[ln.slice(0, i + 2), true], [ln.slice(i + 2), false]] : ln; };
      let fs = Math.min(20, Math.max(11.5, 10 / px));
      const probe = mk('text', { 'font-size': fs, class: 'cr-tile-line' }, gTiles);
      let widest = 0;
      items.forEach(it => (it.lines || []).forEach(ln => { setChem(probe, lineParts(ln), fs); widest = Math.max(widest, probe.getComputedTextLength()); }));
      gTiles.removeChild(probe);
      if (widest > tw2 - 22) fs *= (tw2 - 22) / widest;
      const fsT = Math.max(15, fs * 1.25), lh = fs * 1.3;
      items.forEach((it, n) => {
        const tx = pad + (n % cols) * (tw2 + pad), ty = pad + Math.floor(n / cols) * (th2 + pad);
        const g = mk('g', { transform: 'translate(' + tx + ' ' + ty + ')' }, gTiles);
        mk('rect', { width: tw2, height: th2, rx: 12, class: 'cr-tile' }, g);
        const title = mk('text', { x: 12, y: 8 + fsT, 'font-size': fsT.toFixed(1), class: 'cr-tile-title' }, g);
        title.textContent = it.title;
        const lines = it.lines || [], foot = lines.length * lh + 8;
        lines.forEach((ln, k) => {
          const t2 = mk('text', { x: 12, y: (th2 - foot + 8 + (k + 0.75) * lh).toFixed(1), 'font-size': fs.toFixed(1), class: 'cr-tile-line' }, g);
          setChem(t2, lineParts(ln), fs);
        });
        const ay = 16 + fsT, s = it.scale ? it.scale * (s0 / 0.4) : s0;
        const ax = 8, aw = tw2 - 16, ah = th2 - ay - foot - 4;
        const inner = mk('g', { transform: 'translate(' + ax + ' ' + ay + ') scale(' + s + ')' }, g);
        const M = build(it.key, { x: 0, y: 0, w: aw / s, h: ah / s }, true);
        draw(M, inner);
        minis.push(M);
      });
      svg.setAttribute('aria-label', items.map(it => it.title + ': ' + (it.lines || []).join(', ')).join('. '));
      frame(performance.now(), true);
      changed();
    }

    function layoutCircuit() {
      const b = S.bx, xl = b.x0 - 22, xr = b.x1 + 13, y0 = b.y0 - 4, y1 = b.y1 + 4, wy = 40;
      elL.setAttribute('x', xl); elL.setAttribute('y', y0); elL.setAttribute('height', y1 - y0);
      elR.setAttribute('x', xr); elR.setAttribute('y', y0); elR.setAttribute('height', y1 - y0);
      sgnL.setAttribute('x', xl + 4.5 - 14); sgnL.setAttribute('y', y0 - 6);
      sgnR.setAttribute('x', xr + 4.5 + 14); sgnR.setAttribute('y', y0 - 6);
      const bx = xl + 4 + (xr - xl) * 0.25, ux = xl + 4 + (xr - xl) * 0.62;
      batt.setAttribute('transform', 'translate(' + bx + ' ' + wy + ')');
      bulb.setAttribute('transform', 'translate(' + ux + ' ' + wy + ')');
      cWire.setAttribute('d', 'M' + (xl + 4.5) + ' ' + y0 + ' V' + wy + ' H' + (bx - 8) + ' M' + (bx + 8) + ' ' + wy + ' H' + (ux - 13) + ' M' + (ux + 13) + ' ' + wy + ' H' + (xr + 4.5) + ' V' + y0);
    }

    function hideHitFx() {
      fx.crack.setAttribute('opacity', 0);
      fx.arrows.setAttribute('opacity', 0);
      fx.flash.setAttribute('opacity', 0);
      gHammer.setAttribute('opacity', 0);
    }
    // back to a whole crystal: before heating it or testing its conductivity, and on Reset
    function clearHit() {
      st.dmg = null;
      if (!st.hit) return;
      st.hit = null;
      hideHitFx();
    }
    // the last hit is over: keep what it did as the starting point for the next one (st.dmg)
    function settleHit() {
      const h = st.hit, nb = S.bodies.length;
      const D = st.dmg || (st.dmg = { n: 0, off: new Float32Array(nb * 3), gone: new Uint8Array(nb), pieces: null, bend: 0, gx: 0, gy: 0 });
      if (h.kind === 'slide') D.bend = h.e1;
      else {
        const end = { hit: h, t: h.t0 + h.dur + 1 };
        S.bodies.forEach((B, bi) => {
          if (D.gone[bi]) return;
          const r = hitXf(S, end, bi, B.x + D.off[bi * 3] + h.gx1, B.y + D.off[bi * 3 + 1] + h.gy1);
          D.off[bi * 3] = r.x - h.gx1 - B.x; D.off[bi * 3 + 1] = r.y - h.gy1 - B.y; D.off[bi * 3 + 2] += r.rot;
          if (h.vec[bi]) D.gone[bi] = 1;
        });
      }
      if (h.pieces) D.pieces = h.pieces;
      D.gx = h.gx1; D.gy = h.gy1;
      D.n++;
      st.hit = null;
      hideHitFx();
    }
    function hitsLeft() {
      const max = MAX_HITS[hitKind(S.cfg)];
      return max ? max - (st.dmg ? st.dmg.n : 0) - (st.hit ? 1 : 0) : 1;
    }

    function hit() {
      if (view !== 'one' || st.wet || st.heat !== 0 || st.m > 0) return;
      if (!MAX_HITS[hitKind(S.cfg)]) clearHit();
      else {
        if (st.hit && !st.hit.done) return;
        if (st.hit) settleHit();
        if (hitsLeft() <= 0) return;
      }
      st.conduct = false; st.cOn = 0; st.lit = 0; st.flow = 0;
      st.hit = startHit(S, st, st.t);
      st.hit.reported = false;
      if (reduced()) st.hit.t0 = st.t - 10;
      // the crack and the arrows are drawn once, then fade in and out with the timeline
      if (st.hit.crack) fx.crack.setAttribute('d', 'M' + st.hit.crack.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'));
      while (fx.arrows.firstChild) fx.arrows.removeChild(fx.arrows.firstChild);
      (st.hit.pairs || []).forEach(() => { mk('path', null, fx.arrows); mk('path', null, fx.arrows); });
      while (fx.flash.firstChild) fx.flash.removeChild(fx.flash.firstChild);
      if (st.hit.kind === 'snag') S.obstacles.forEach(i => mk('circle', { r: S.parts[i].r + 5 }, fx.flash));
      changed();
    }

    function heat() {
      if (view !== 'one' || st.wet) return;
      if (st.heat === 0 && st.m === 0) { clearHit(); st.heat = 1; }
      else if (st.heat === 2) st.heat = -1;
      else return;
      if (reduced()) {
        if (st.heat === 1) finishHeat();
        else coolDone();
      }
      changed();
    }
    function finishHeat() {
      const c = S.cfg;
      st.T = c.glass ? c.soften[1] + 50 : c.mp;
      st.m = 1;
      st.heat = 2;
      res().heat = c.glass ? 'Softens gradually' : (c.sublime ? 'Sublimes at ' : 'Melts at ') + (c.about ? 'about ' : '') + fmtT(c.mp);
      st.heldOn = 0;
      changed();
    }
    function coolDone() {
      st.m = 0; st.T = startT(); st.heat = 0; st.ionD = 0; st.heldOn = 0;
      changed();
    }

    function conduct() {
      if (view !== 'one' || st.wet) return;
      if (!st.conduct) clearHit();
      st.conduct = !st.conduct;
      st.heldOn = 0;
      if (reduced()) st.cOn = st.conduct ? 1 : 0;
      changed();
    }

    function reset() {
      if (view !== 'one') return;
      clearHit();
      st = fresh(startT());
      delete cache[S.key];   // the results under the buttons and the melting point mark go too
      if (S.liq) S.liqOn = false;
      setWet(false);
      changed();
    }

    function mobile() {
      if (!S) return false;
      if (S.cfg.type === 'metal') return true;
      if (S.graphite) return st.m < 0.02;
      return S.cfg.type === 'ionic' && st.m > 0.98;
    }

    function step(dt) {
      const c = S.cfg, red = reduced();
      st.t += dt;
      if (!red) st.tw += dt;
      // heating and cooling
      if (st.heat === 1) {
        if (c.glass) {
          st.T += RATE * dt;
          st.m = seg(st.T, c.soften[0], c.soften[1]);
          if (st.T >= c.soften[1] + 50) finishHeat();
        } else if (st.T < c.mp) st.T = Math.min(c.mp, st.T + RATE * dt);
        else {
          st.m = Math.min(1, st.m + dt / 1.1);
          if (st.m >= 1) finishHeat();
        }
      } else if (st.heat === -1) {
        if (st.conduct) st.conduct = false;
        if (st.ionD) {
          // melted ions slide back to their own places before the crystal forms again
          const w = S.bx.x1 - S.bx.x0 - 12, d = ((st.ionD % w) + w) % w, goal = d > w / 2 ? w : 0;
          const nd = d + Math.sign(goal - d) * Math.min(Math.abs(goal - d), 600 * dt);
          st.ionD = Math.abs(goal - nd) < 0.5 ? 0 : nd;
        } else if (c.glass) {
          st.T = Math.max(startT(), st.T - RATE * 1.6 * dt);
          st.m = seg(st.T, c.soften[0], c.soften[1]);
          if (st.T <= startT()) coolDone();
        } else if (st.m > 0) st.m = Math.max(0, st.m - dt / 0.9);
        else {
          st.T = Math.max(startT(), st.T - RATE * 1.6 * dt);
          if (st.T <= startT()) coolDone();
        }
      }
      const top = c.glass ? c.soften[0] : c.mp, s0 = startT();
      st.vib = red ? 0 : 0.9 + 3.4 * clamp01((st.T - s0) / Math.max(1, top - s0));
      // conductivity
      const k = red ? 1 : Math.min(1, dt * 5);
      st.cOn += ((st.conduct ? 1 : 0) - st.cOn) * k;
      const go = st.conduct && st.cOn > 0.9 && mobile();
      st.lit += ((go ? 1 : 0) - st.lit) * k;
      st.flow += ((go ? 1 : 0) - st.flow) * k;
      if (!red && st.flow > 0.01) {
        if (c.type === 'metal' || S.graphite) st.eD += 40 * st.flow * dt;
        else if (!S.liquid) st.ionD += 24 * st.flow * dt;
      }
      if (st.conduct && st.cOn > 0.9 && st.heat !== 1 && st.heat !== -1) {
        st.heldOn += dt;
        if (st.heldOn > (red ? 0 : 0.7)) {
          const r = res(), yes = mobile();
          if (st.m < 0.02 && r.solid == null) { r.solid = yes; changed(); }
          if (st.m > 0.98 && r.melted == null) { r.melted = yes; changed(); }
        }
      } else st.heldOn = 0;
      // the hammer's result shows as it lands
      if (st.hit && !st.hit.reported && st.t - st.hit.t0 >= 0.9) {
        st.hit.reported = true;
        res().hit = HIT_TEXT[st.hit.kind];
        changed();
      }
      if (st.hit && !st.hit.done && st.t - st.hit.t0 >= st.hit.dur) {
        st.hit.done = true;
        if (!st.hit.broken) clearHit();
        changed();
      }
    }

    function paintOverlays() {
      // thermometer
      const T = st.T;
      const y = Math.min(TH.bot + 8, yOf(T));
      thFill.setAttribute('y', y.toFixed(1));
      thFill.setAttribute('height', Math.max(0, TH.bot + 14 - y).toFixed(1));
      thRead.textContent = fmtT(T);
      const r = res(), c = S.cfg;
      if (r.heat) {
        const my = yOf(c.glass ? c.soften[0] : c.mp);
        mpLine.setAttribute('y1', my); mpLine.setAttribute('y2', my);
        mpText.setAttribute('y', my + 4);
        mpText.textContent = c.glass ? 'softens' : fmtT(c.mp);
        mpMark.setAttribute('opacity', 1);
      } else mpMark.setAttribute('opacity', 0);
      // circuit
      gCircuit.setAttribute('opacity', st.cOn.toFixed(2));
      glow.setAttribute('opacity', (st.lit * 0.9).toFixed(2));
      rays.setAttribute('opacity', st.lit.toFixed(2));
      glass.classList.toggle('is-lit', st.lit > 0.5);
      // hammer
      const h = st.hit;
      if (h) {
        const tau = st.t - h.t0;
        let a;
        if (tau < 0.33) a = -0.75 * (1 - ease(seg(tau, 0, 0.33)));
        else a = -(h.kind === 'hard' ? 0.5 : 0.32) * Math.sin(Math.PI * 0.5 * seg(tau, 0.33, 0.7));
        const op = tau < 0.08 ? tau / 0.08 : 1 - seg(tau, 0.85, 1.2);
        gHammer.setAttribute('opacity', op.toFixed(2));
        h.strikes.forEach((k, j) => hammerEl(j).setAttribute('transform', 'translate(' + k.ix.toFixed(1) + ' ' + (k.top - 1).toFixed(1) + ') rotate(' + ((a * 180) / Math.PI).toFixed(1) + ' -112 -19)'));
        hammers.forEach((g, j) => { g.style.display = j < h.strikes.length ? '' : 'none'; });
        if (h.crack) fx.crack.setAttribute('opacity', seg(tau, 0.33, 0.45).toFixed(2));
        if (h.pairs) {
          fx.arrows.setAttribute('opacity', seg(tau, 0.6, 0.72).toFixed(2));
          const pos = S.pos, kids = fx.arrows.childNodes;
          h.pairs.forEach(([a1, b1], n) => {
            const x1 = pos[a1 * 2], y1 = pos[a1 * 2 + 1], x2 = pos[b1 * 2], y2 = pos[b1 * 2 + 1];
            const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
            // two arrows from the middle: like charges push apart
            [[x1, y1], [x2, y2]].forEach(([px, py], j) => {
              const dx = px - mx, dy = py - my, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
              const ex = mx + ux * 15, ey = my + uy * 15, sx = mx + ux * 3, sy = my + uy * 3;
              kids[n * 2 + j].setAttribute('d', 'M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' L' + ex.toFixed(1) + ' ' + ey.toFixed(1) +
                ' M' + (ex - ux * 5 - uy * 4).toFixed(1) + ' ' + (ey - uy * 5 + ux * 4).toFixed(1) + ' L' + ex.toFixed(1) + ' ' + ey.toFixed(1) +
                ' L' + (ex - ux * 5 + uy * 4).toFixed(1) + ' ' + (ey - uy * 5 - ux * 4).toFixed(1));
            });
          });
        }
        if (h.kind === 'snag') {
          fx.flash.setAttribute('opacity', Math.sin(Math.PI * seg(tau, 0.45, 1.1)).toFixed(2));
          const pos = S.pos;
          S.obstacles.forEach((i, n) => {
            const cEl = fx.flash.childNodes[n];
            cEl.setAttribute('cx', pos[i * 2].toFixed(1)); cEl.setAttribute('cy', pos[i * 2 + 1].toFixed(1));
          });
        }
      }
    }

    function frame(now, once) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (view === 'one' && S) {
        if (turnDirty && S.turnable) { project3D(S); layoutCircuit(); paintCell(); }
        turnDirty = false;
        step(dt);
        if (st.wet && WS) { stepWet(dt); paintWet(dt); }
        else {
          place(S, st);
          render(S, st);
          paintOverlays();
        }
      } else if (view === 'tiles') {
        if (!reduced()) tw += dt;
        const ms = { m: 0, vib: reduced() ? 0 : 0.8, tw, t: tw, hit: null, ionD: 0, eD: 0 };
        minis.forEach(M => { place(M, ms); render(M, ms); });
      }
      if (!once) nextFrame(frame);
    }
    nextFrame(frame);

    return {
      show, tiles, hit, heat, conduct, water, reset,
      status() {
        const r = res();
        return {
          view, heat: st.heat, conduct: st.conduct, wet: st.wet, busy: !!(st.hit && !st.hit.done), melted: st.m > 0.5,
          hitsLeft: S && view === 'one' ? hitsLeft() : 1, hitAgain: !!(st.dmg || (st.hit && MAX_HITS[st.hit.kind])),
          hitBlocked: st.heat !== 0 || st.m > 0, results: r, word: word(),
        };
      },
    };
  }

  /* A small picture of one crystal, its particles gently moving: the summary chart at the end of the Guide.
     scale: how big the particles are drawn (the stage's tiles use 0.4) */
  const pics = [];
  let picT = 0, picLast = 0, picRunning = false;
  const picSeen = global.IntersectionObserver ? new IntersectionObserver(es => es.forEach(e => {
    const p = pics.find(q => q.svg === e.target);
    if (p) p.seen = e.isIntersecting;
  })) : null;
  function picFrame(now) {
    const dt = picLast ? Math.min(0.05, (now - picLast) / 1000) : 0;
    picLast = now;
    if (!reduced()) picT += dt;
    const ms = { m: 0, vib: reduced() ? 0 : 0.8, tw: picT, t: picT, hit: null, ionD: 0, eD: 0 };
    pics.forEach(p => { if (p.seen) { place(p.M, ms); render(p.M, ms); } });
    nextFrame(picFrame);
  }
  function picture(svg, key, scale) {
    ensureDefs();
    const w = 200, h = 120, s = scale || 0.4;
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.classList.add('cr-svg', 'cr-pic');
    const M = build(key, { x: 0, y: 0, w: w / s, h: h / s }, true);
    draw(M, mk('g', { transform: 'scale(' + s + ')' }, svg));
    const p = { M, svg, seen: !picSeen };
    pics.push(p);
    const ms = { m: 0, vib: 0, tw: 0, t: 0, hit: null, ionD: 0, eD: 0 };
    place(M, ms); render(M, ms);
    if (picSeen) picSeen.observe(svg);
    if (!picRunning) { picRunning = true; nextFrame(picFrame); }
  }

  global.CrystalStage = { create, picture, SCENES };
})(window);
