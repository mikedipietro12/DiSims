/* IMF Sandbox, hidden section: the solubility lab, replayed (teacher, 2026-12-15).
 *
 * Opened by an invisible hitbox in the Sandbox's bottom-left corner (sandbox.html). Six demos of the mixtures from
 * the class's solubility lab. Each one has two views:
 *   - Macro: a beaker that plays what the class saw by itself (salt dissolving, layers forming, iodine colouring
 *     the paint thinner). Everything in it is a pure function of the demo clock, so Replay and ?t= are exact.
 *   - Zoomed: click a marked spot on the beaker and the whole stage zooms into the molecules there, with the
 *     forces between them drawn as dotted bridges and named once per kind (the answers).
 *
 * The zoomed views are a small overdamped charge-site model, like ImfEngine's (no momentum, capped steps and
 * spins, soft walls), with a lot of molecules instead of two. Dissolving crystals are choreographed: lattice
 * particles are pinned, and a surface particle is released every few seconds with a short push away from the
 * crystal; the attractions then decide how the water or decane gathers round it.
 *
 * Paint thinner is drawn as decane, C₁₀H₂₂ (it is a mixture of C₉–C₁₂ alkanes; teacher's pick).
 * Colours: atoms in the IMF kit's model-kit hues, ions rose (Na⁺) and yellow (Cl⁻) as everywhere in the repo,
 * δ+ red and δ− yellow for partial charges.
 *
 *   var lab = ImfMixLab.create({ canvas: el, onChange: fn });
 *   lab.setDemo(i)  lab.replay()  lab.zoomTo(key)  lab.zoomOut()  lab.start()  lab.stop()  lab.info()
 *   ImfMixLab.DEMOS: the six demos, with their copy and zoom spots.
 */
(function (global) {
  'use strict';

  var W = 800, H = 450;          // logical stage; drawn letterboxed into the canvas
  var Z = 1.2;                   // zoomed-view scale on the kit's geometry
  var STEP = 1 / 60;

  /* ---------- colours ---------- */
  var POS_RGB = '232,38,79', NEG_RGB = '255,194,26', NEU_RGB = '150,160,200';
  var POS = '#e8264f', NEG = '#ffc21a';
  function kitEl(k, fallback) {
    var E = global.ImfEngine && global.ImfEngine.THEME && global.ImfEngine.THEME.el;
    return (E && E[k]) || fallback;
  }
  var ATOM_COL = {
    H: kitEl('H', ['#ffffff', '#d5d9e3']),
    C: kitEl('C', ['#545b6e', '#23272f']),
    O: kitEl('O', ['#ff8a6a', '#e0503a']),
    I: ['#b893e6', '#6c3fae'],          // as in the Crystal Structures room
    Na: ['#ffb4c2', '#f06a84'],         // cation rose (AGENTS.md ion colours)
    Cl: ['#ffeeb5', '#ffd257'],         // anion yellow
  };
  var LIQ = {
    water: '150,200,238',
    thinner: '246,239,206',
    gly: '186,212,240',
    iodineThin: '138,52,166',           // I₂ dissolved in an alkane: violet
    iodineWater: '214,160,48',          // a little I₂ in water: pale yellow-brown
  };

  function isDark() { return global.document.documentElement.getAttribute('data-theme') === 'dark'; }
  var T = null;
  function refreshTheme() {
    T = global.ImfEngine ? global.ImfEngine.pageTheme() : {
      text: '#1d2433', inkRgb: '29,36,51', paperRgb: '255,255,255', rim: 'rgba(40,48,66,0.55)', gloss: 0.18,
      halo: 'rgba(255,255,255,0.96)', pullGlowRgb: '255,255,255', paintBg: null, bg: ['#ffffff', '#e6eaf1'],
    };
  }
  function ink(a) { return 'rgba(' + T.inkRgb + ',' + (a == null ? 1 : a) + ')'; }
  function paper(a) { return 'rgba(' + T.paperRgb + ',' + (a == null ? 1 : a) + ')'; }
  var FONT = '"IBM Plex Sans", Helvetica, sans-serif';

  /* ---------- small maths ---------- */
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ease(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function ramp(t, t0, t1) { return ease((t - t0) / (t1 - t0)); }
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      var r = Math.imul(s ^ (s >>> 15), 1 | s);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(R) { return (R() + R() + R() - 1.5) * 1.15; }
  function prefersReduced() {
    return global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ==========================================================================================
     Zoomed view: molecules
     Atom fields: el, x, y (local), r (drawn), pr (contact radius), q (charge), pol (polarizability),
     phys (takes part in forces), z (−1 behind, 1 in front), ion (label for an ion).
     ========================================================================================== */
  function atom(el, x, y, r, o) {
    o = o || {};
    return {
      el: el, x: x * Z, y: y * Z, r: r * Z, pr: (o.pr || r) * Z, q: o.q || 0, pol: o.pol || 0,
      phys: o.phys !== false, z: o.z || 0, ion: o.ion || null,
    };
  }
  function finish(g) {
    var R = 0, I = 0, n = 0;
    g.atoms.forEach(function (a) {
      R = Math.max(R, Math.hypot(a.x, a.y) + a.pr);
      if (a.phys) { I += a.x * a.x + a.y * a.y; n++; }
    });
    g.R = R; g.inertia = I + 200; g.n = n;
    g.order = g.atoms.map(function (a, i) { return i; }).sort(function (i, j) { return g.atoms[i].z - g.atoms[j].z; });
    return g;
  }

  function decane() {
    // zigzag of ten carbons; each carbon's two H point away from the bend (one in front of the page, one behind)
    var atoms = [];
    for (var i = 0; i < 10; i++) {
      var x = (i - 4.5) * 12.6, up = i % 2 === 0, y = up ? -3.6 : 3.6, s = up ? -1 : 1;
      atoms.push(atom('H', x - 4.5, y + s * 10.5, 9.5, { phys: false, z: -1 }));
      atoms.push(atom('C', x, y, 12, { pr: 15.5, pol: 0.7 }));
      atoms.push(atom('H', x + 4.5, y + s * 11.5, 9.5, { phys: false, z: 1 }));
      if (i === 0) atoms.push(atom('H', x - 12.5, y + 2, 9.5, { phys: false, z: 1 }));
      if (i === 9) atoms.push(atom('H', x + 12.5, y - 2, 9.5, { phys: false, z: 1 }));
    }
    return finish({ atoms: atoms, polar: false, label: 'C₁₀H₂₂' });
  }

  function glycerol() {
    // HOCH₂–CH(OH)–CH₂OH: three carbons, each with an O–H group
    return finish({
      atoms: [
        atom('H', -23, 17, 9, { phys: false, z: -1 }),
        atom('H', 23, 17, 9, { phys: false, z: -1 }),
        atom('C', -19, 5, 12, { pr: 14, pol: 0.7 }),
        atom('C', 0, -4, 12, { pr: 14, pol: 0.7 }),
        atom('C', 19, 5, 12, { pr: 14, pol: 0.7 }),
        atom('H', -11, 16, 9, { phys: false, z: 1 }),
        atom('H', 11, 16, 9, { phys: false, z: 1 }),
        atom('H', 0, 8, 9, { phys: false, z: 1 }),
        atom('O', -33, -6, 14, { q: -0.7, pol: 0.6 }),
        atom('O', 0, -21, 14, { q: -0.7, pol: 0.6 }),
        atom('O', 33, -6, 14, { q: -0.7, pol: 0.6 }),
        atom('H', -46, -1, 9.5, { q: 0.4 }),
        atom('H', 10, -31, 9.5, { q: 0.4 }),
        atom('H', 46, -1, 9.5, { q: 0.4 }),
      ],
      polar: true, label: 'C₃H₈O₃',
    });
  }

  var GEO = {
    h2o: finish({
      // the IMF kit's water (ImfEngine.GEOM.h2o): O r15, H r10
      atoms: [
        atom('O', 0, -3, 15, { q: -0.8, pol: 0.6 }),
        atom('H', -13.4, 7.5, 10, { q: 0.4 }),
        atom('H', 13.4, 7.5, 10, { q: 0.4 }),
      ],
      polar: true, label: 'H₂O',
    }),
    na: finish({ atoms: [atom('Na', 0, 0, 12, { q: 1, ion: 'Na⁺' })], ion: true, polar: true }),
    cl: finish({ atoms: [atom('Cl', 0, 0, 19, { q: -1, ion: 'Cl⁻' })], ion: true, polar: true }),
    i2: finish({
      atoms: [atom('I', -13, 0, 18, { pol: 1.6 }), atom('I', 13, 0, 18, { pol: 1.6 })],
      polar: false, label: 'I₂',
    }),
    decane: decane(),
    gly: glycerol(),
  };
  // footprint (logical units²) each molecule needs in a liquid, for filling a region
  var ROOM = { h2o: 1400, decane: 5300, gly: 3200, i2: 2600, na: 1300, cl: 2000 };

  /* ---------- forces (per 1/60 s step) ---------- */
  var PAD = 6 * Z;       // atoms of different molecules keep this gap: the clouds touch, the bridges show
  var K_REP = 0.32;
  var K_Q = 0.55, K_QL = 0.28, Q_RANGE = 26 * Z;
  var K_L = 0.085, L_RANGE = 16 * Z;
  var K_I = 0.1;
  var K_WALL = 0.15;
  var MAX_F = 2.4, MAX_STEP = 1.6, MAX_SPIN = 0.055;
  var MOB = 0.5, ROT = 2.2;
  var NOISE = 0.22, NOISE_ROT = 0.012;
  var BR = PAD + 10 * Z; // gap under which an attraction is drawn as a bridge

  function makeMol(S, kind, x, y, a) {
    var g = GEO[kind];
    var m = {
      id: S.nextId++, kind: kind, g: g, x: x, y: y, a: a || 0, vx: 0, vy: 0, va: 0,
      nx: 0, ny: 0, na: 0, fx: 0, fy: 0, tq: 0, pinned: false, region: null,
      wx: new Float64Array(g.atoms.length), wy: new Float64Array(g.atoms.length),
    };
    S.mols.push(m);
    world(m);
    return m;
  }
  function world(m) {
    var c = Math.cos(m.a), s = Math.sin(m.a), A = m.g.atoms;
    for (var i = 0; i < A.length; i++) {
      m.wx[i] = m.x + A[i].x * c - A[i].y * s;
      m.wy[i] = m.y + A[i].x * s + A[i].y * c;
    }
  }
  function push(m, px, py, fx, fy) {
    if (m.pinned) return;
    m.fx += fx; m.fy += fy;
    m.tq += (px - m.x) * fy - (py - m.y) * fx;
  }

  function pairForces(A, B) {
    var GA = A.g.atoms, GB = B.g.atoms;
    // a particle released from a crystal is only weakly held by the crystal it left (teaching override: the
    // liquid around it does the pulling)
    var xtal = (A.pinned || B.pinned) && (A.g.ion && B.g.ion || A.kind === B.kind) ? 0.12 : 1;
    for (var i = 0; i < GA.length; i++) {
      var a = GA[i];
      if (!a.phys) continue;
      var ax = A.wx[i], ay = A.wy[i];
      for (var j = 0; j < GB.length; j++) {
        var b = GB[j];
        if (!b.phys) continue;
        var dx = B.wx[j] - ax, dy = B.wy[j] - ay;
        var d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        var gap = d - a.pr - b.pr;
        if (gap > PAD + Q_RANGE) continue;
        var f = 0;   // > 0: pulls the two atoms together
        if (gap < PAD) f -= K_REP * (PAD - gap);
        var w = gap <= PAD ? 1 : Math.pow(1 - (gap - PAD) / Q_RANGE, 2);
        var qq = a.q * b.q;
        if (qq < 0) {
          var ia = Math.abs(a.q) >= 1, ib = Math.abs(b.q) >= 1;
          // ion–dipole a little stronger than a hydrogen bond, as in ImfEngine's BOOST
          f += K_Q * -qq * w * (ia && ib ? xtal : ia || ib ? 1.5 : 1);
        }
        else if (qq > 0) f -= K_QL * qq * w;
        if (a.q && !b.q) f += K_I * Math.abs(a.q) * b.pol * w;
        else if (b.q && !a.q) f += K_I * Math.abs(b.q) * a.pol * w;
        else if (!a.q && !b.q && gap < PAD + L_RANGE) {
          f += K_L * a.pol * b.pol * (gap <= PAD ? 1 : 1 - (gap - PAD) / L_RANGE) * xtal;
        }
        if (!f) continue;
        f = clamp(f, -MAX_F, MAX_F);
        var fx = dx / d * f, fy = dy / d * f;
        push(A, ax, ay, fx, fy);
        push(B, B.wx[j], B.wy[j], -fx, -fy);
      }
    }
  }

  function near(A, B, extra) {
    var dx = B.x - A.x, dy = B.y - A.y, lim = A.g.R + B.g.R + extra;
    return dx * dx + dy * dy < lim * lim;
  }

  function physics(S, noise) {
    var ms = S.mols, n = ms.length, i, j;
    for (i = 0; i < n; i++) { var m = ms[i]; m.fx = m.fy = m.tq = 0; }
    for (i = 0; i < n; i++) {
      for (j = i + 1; j < n; j++) {
        var A = ms[i], B = ms[j];
        if (A.pinned && B.pinned) continue;
        if (!near(A, B, PAD + Q_RANGE)) continue;
        pairForces(A, B);
      }
    }
    for (i = 0; i < n; i++) {
      var M = ms[i];
      if (M.pinned) {
        // lattice particles vibrate in place
        var ph = M.id * 1.7;
        M.x = M.hx + Math.sin(S.t * 7.1 + ph) * 0.9;
        M.y = M.hy + Math.cos(S.t * 6.3 + ph * 1.3) * 0.9;
        M.a = M.ha + Math.sin(S.t * 5.2 + ph) * 0.02;
        world(M);
        continue;
      }
      // soft walls: the region this molecule belongs to
      var r = M.region, GA = M.g.atoms;
      if (r) {
        for (var k = 0; k < GA.length; k++) {
          if (!GA[k].phys) continue;
          var px = M.wx[k], py = M.wy[k], pr = GA[k].pr, fx = 0, fy = 0;
          if (px - pr < r.x0) fx = (r.x0 - px + pr) * K_WALL;
          else if (px + pr > r.x1) fx = (r.x1 - px - pr) * K_WALL;
          if (py - pr < r.y0) fy = (r.y0 - py + pr) * K_WALL;
          else if (py + pr > r.y1) fy = (r.y1 - py - pr) * K_WALL;
          if (fx || fy) push(M, px, py, fx, fy);
        }
      }
      // a particle just released from a crystal is towed out into the liquid, then left to wander
      if (M.bias && S.t < M.bias.until) {
        var left = Math.min(1, (M.bias.until - S.t) / 1.2);
        M.fx += clamp((M.bias.tx - M.x) * 0.05, -2, 2) * left;
        M.fy += clamp((M.bias.ty - M.y) * 0.05, -2, 2) * left;
      }
      var mob = MOB / Math.sqrt(M.g.n);
      if (noise) {
        M.nx = M.nx * 0.9 + gauss(S.R) * NOISE * 0.45 * mob * 2;
        M.ny = M.ny * 0.9 + gauss(S.R) * NOISE * 0.45 * mob * 2;
        M.na = M.na * 0.9 + gauss(S.R) * NOISE_ROT * 0.45 * (300 / Math.sqrt(M.g.inertia)) * 0.15;
      }
      var sx = clamp(M.fx * mob + M.nx, -MAX_STEP, MAX_STEP);
      var sy = clamp(M.fy * mob + M.ny, -MAX_STEP, MAX_STEP);
      var sa = clamp(M.tq * ROT / M.g.inertia + M.na, -MAX_SPIN, MAX_SPIN);
      M.vx = M.vx * 0.45 + sx * 0.55;
      M.vy = M.vy * 0.45 + sy * 0.55;
      M.va = M.va * 0.45 + sa * 0.55;
      M.x += M.vx; M.y += M.vy; M.a += M.va;
      world(M);
    }
  }

  /* ---------- bridges: which attractions to draw, and their kind ---------- */
  function bridges(S) {
    var out = [], ms = S.mols, n = ms.length;
    var bestH = {};   // one hydrogen bond per donor H
    for (var i = 0; i < n; i++) {
      for (var j = i + 1; j < n; j++) {
        var A = ms[i], B = ms[j];
        if (A.pinned && B.pinned && (A.g.polar || B.g.polar)) continue;   // the ionic bonds in NaCl are not IMFs
        if (!near(A, B, BR)) continue;
        var best = null;   // the one bridge per molecule pair, for every kind but hydrogen bonds
        for (var p = 0; p < A.g.atoms.length; p++) {
          var a = A.g.atoms[p];
          if (!a.phys) continue;
          for (var q = 0; q < B.g.atoms.length; q++) {
            var b = B.g.atoms[q];
            if (!b.phys) continue;
            var d = Math.hypot(B.wx[q] - A.wx[p], B.wy[q] - A.wy[p]);
            var gap = d - a.pr - b.pr;
            if (gap > BR) continue;
            var kind = null;
            var ionA = Math.abs(a.q) >= 1, ionB = Math.abs(b.q) >= 1;
            if (ionA && ionB) continue;    // the ionic bond in the crystal is not an IMF
            if ((ionA || ionB) && a.q * b.q < 0) kind = 'iondip';
            else if (a.q * b.q < 0) {
              // H (δ+) on one molecule to O (δ−) on the other
              var h = a.q > 0 ? [A, p, a] : [B, q, b], o = a.q > 0 ? [B, q, b] : [A, p, a];
              if (h[2].el === 'H' && o[2].el === 'O') {
                var key = h[0].id + ':' + h[1];
                if (!bestH[key] || gap < bestH[key].gap) {
                  bestH[key] = { kind: 'hbond', A: h[0], ai: h[1], B: o[0], bi: o[1], gap: gap };
                }
              }
              continue;
            } else if ((a.q && !b.q && !B.g.polar) || (b.q && !a.q && !A.g.polar)) kind = 'dipind';
            else if (!A.g.polar && !B.g.polar) kind = 'ldf';
            if (!kind) continue;
            if (!best || gap < best.gap) best = { kind: kind, A: A, ai: p, B: B, bi: q, gap: gap };
          }
        }
        if (best) out.push(best);
      }
    }
    Object.keys(bestH).forEach(function (k) { out.push(bestH[k]); });
    out.forEach(function (b) { b.s = clamp(1 - b.gap / BR, 0, 1); b.key = b.kind + ':' + b.A.id + ':' + b.ai + ':' + b.B.id + ':' + b.bi; });
    return out;
  }

  /* ==========================================================================================
     Zoomed scenes
     ========================================================================================== */
  var ALL = { x0: -24, y0: -24, x1: W + 24, y1: H + 24 };
  function band(y0, y1) { return { x0: -24, y0: y0, x1: W + 24, y1: y1 }; }

  var TAG_TEXT = {
    iondip: 'Ion–dipole',
    hbond: 'Hydrogen bond',
    ldf: 'London dispersion',
    dipind: 'Dipole–induced dipole',
  };

  /* Each scene: liquids to fill (region, mix of kinds by share of the room, extras placed first), an optional
     lattice, releases, which forces get a named tag and where that tag sits, and pale region washes. */
  var BOUND = 222;
  var SCENES = {
    saltEdge: {
      lattice: 'nacl',
      fill: [{ region: ALL, mix: { h2o: 1 }, extra: { na: 3, cl: 3 }, extraBand: [24, 250] }],
      release: { first: 0.5, every: 1.5, max: 40 },
      tags: [['iondip', 560, 40]],
      inset: true,
    },
    saltWater: {
      fill: [{ region: ALL, mix: { h2o: 1 }, extra: { na: 3, cl: 3 } }],
      tags: [['iondip', 340, 36], ['hbond', 650, 414]],
    },
    i2WaterEdge: {
      lattice: 'i2',
      fill: [{ region: ALL, mix: { h2o: 1 } }],
      release: { first: 9, every: 14, max: 2 },
      tags: [['ldf', 650, 418], ['hbond', 320, 36], ['dipind', 620, 36]],
    },
    i2Water: {
      fill: [{ region: ALL, mix: { h2o: 1 }, extra: { i2: 1 } }],
      tags: [['dipind', 400, 40], ['hbond', 150, 418]],
      focus: 'i2',
    },
    i2ThinEdge: {
      lattice: 'i2',
      fill: [{ region: ALL, mix: { decane: 1 }, extra: { i2: 4 }, extraBand: [24, 210] }],
      release: { first: 0.5, every: 1.6, max: 40 },
      tags: [['ldf', 340, 36]],
      wash: [[ALL, LIQ.iodineThin, 0.06]],
    },
    i2Thin: {
      fill: [{ region: ALL, mix: { decane: 1 }, extra: { i2: 5 } }],
      tags: [['ldf', 340, 36]],
      wash: [[ALL, LIQ.iodineThin, 0.1]],
    },
    thinner: {
      fill: [{ region: ALL, mix: { decane: 1 } }],
      tags: [['ldf', 340, 36]],
      wash: [[ALL, LIQ.thinner, 0.1]],
    },
    water: {
      fill: [{ region: ALL, mix: { h2o: 1 } }],
      tags: [['hbond', 340, 36]],
      wash: [[ALL, LIQ.water, 0.12]],
    },
    boundary: {
      fill: [{ region: band(-24, BOUND + 8), mix: { decane: 1 } }, { region: band(BOUND - 8, H + 24), mix: { h2o: 1 } }],
      tags: [['ldf', 340, 36], ['dipind', 660, 160], ['hbond', 150, 420]],
      wash: [[band(-24, BOUND), LIQ.thinner, 0.1], [band(BOUND, H + 24), LIQ.water, 0.12]],
      layers: ['Paint thinner', 'Water'],
    },
    glyWater: {
      fill: [{ region: ALL, mix: { h2o: 0.72, gly: 0.28 } }],
      tags: [['hbond', 340, 36]],
      tagPrefer: 'gly',
      wash: [[ALL, LIQ.gly, 0.12]],
    },
    glyBoundary: {
      fill: [{ region: band(-24, BOUND + 8), mix: { decane: 1 } }, { region: band(BOUND - 8, H + 24), mix: { h2o: 0.72, gly: 0.28 } }],
      tags: [['ldf', 340, 36], ['dipind', 660, 160], ['hbond', 150, 420]],
      tagPrefer: 'gly',
      wash: [[band(-24, BOUND), LIQ.thinner, 0.1], [band(BOUND, H + 24), LIQ.gly, 0.12]],
      layers: ['Paint thinner', 'Water + glycerin'],
    },
    i2Boundary: {
      fill: [{ region: band(-24, BOUND + 8), mix: { decane: 1 }, extra: { i2: 3 } }, { region: band(BOUND - 8, H + 24), mix: { h2o: 0.72, gly: 0.28 } }],
      tags: [['ldf', 340, 36], ['dipind', 660, 160], ['hbond', 150, 420]],
      wash: [[band(-24, BOUND), LIQ.iodineThin, 0.1], [band(BOUND, H + 24), LIQ.gly, 0.12]],
      layers: ['Paint thinner + iodine', 'Water + glycerin'],
      ldfPrefer: 'i2',
    },
    i2Bottom: {
      fill: [{ region: ALL, mix: { h2o: 0.72, gly: 0.28 }, extra: { i2: 1 } }],
      tags: [['dipind', 400, 40], ['hbond', 150, 418]],
      focus: 'i2',
      wash: [[ALL, LIQ.gly, 0.12]],
    },
  };

  function overlaps(S, kind, x, y, a, slack) {
    var g = GEO[kind], c = Math.cos(a), s = Math.sin(a);
    for (var k = 0; k < g.atoms.length; k++) {
      var at = g.atoms[k];
      if (!at.phys) continue;
      var px = x + at.x * c - at.y * s, py = y + at.x * s + at.y * c;
      for (var i = 0; i < S.mols.length; i++) {
        var m = S.mols[i];
        var dx = m.x - px, dy = m.y - py, lim = m.g.R + at.pr + PAD;
        if (dx * dx + dy * dy > lim * lim) continue;
        for (var j = 0; j < m.g.atoms.length; j++) {
          var b = m.g.atoms[j];
          if (!b.phys) continue;
          var d = Math.hypot(m.wx[j] - px, m.wy[j] - py);
          if (d < at.pr + b.pr + slack) return true;
        }
      }
    }
    return false;
  }

  /* Candidate spots for a liquid: a jittered hex grid over the region, shuffled. Filling from a grid packs a
     liquid far closer than random tries do. */
  function gridSpots(S, region, room) {
    var sp = Math.sqrt(room) * 0.9, out = [], R = S.R, row = 0;
    for (var y = Math.max(region.y0, -8) + sp * 0.4; y < Math.min(region.y1, H + 8); y += sp * 0.87, row++) {
      for (var x = Math.max(region.x0, -8) + (row % 2) * sp / 2; x < Math.min(region.x1, W + 8); x += sp) {
        out.push({ x: x + (R() - 0.5) * sp * 0.3, y: y + (R() - 0.5) * sp * 0.3 });
      }
    }
    for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; }
    return out;
  }
  function placeGrid(S, kind, region, spots) {
    for (var i = 0; i < spots.length; i++) {
      var p = spots[i];
      if (p.used) continue;
      for (var k = 0; k < 4; k++) {
        var a = kind === 'decane' ? (S.R() - 0.5) * 2 + (S.R() < 0.5 ? 0 : Math.PI) : S.R() * Math.PI * 2;
        if (!overlaps(S, kind, p.x, p.y, a, -PAD * 0.9)) {   // a little overlap is fine: the settling steps push them apart
          p.used = true;
          var m = makeMol(S, kind, p.x, p.y, a);
          m.region = region;
          return m;
        }
      }
    }
    return null;
  }

  function place(S, kind, region, tries, focus) {
    var R = S.R, pad = GEO[kind].R * 0.3;
    for (var t = 0; t < tries; t++) {
      var x = focus ? focus.x + (R() - 0.5) * 60 : lerp(Math.max(region.x0, 0) + pad, Math.min(region.x1, W) - pad, R());
      var y = focus ? focus.y + (R() - 0.5) * 40 : lerp(Math.max(region.y0, 0) + pad, Math.min(region.y1, H) - pad, R());
      var a = R() * Math.PI * 2;
      if (kind === 'decane') a = (R() - 0.5) * 1.3 + (R() < 0.5 ? 0 : Math.PI);
      if (!overlaps(S, kind, x, y, a, PAD * 0.4)) {
        var m = makeMol(S, kind, x, y, a);
        m.region = region;
        return m;
      }
    }
    return null;
  }

  function buildLattice(S, type) {
    var out = [];
    if (type === 'nacl') {
      var a = (GEO.na.atoms[0].pr + GEO.cl.atoms[0].pr) + 2;
      var cols = Math.ceil((W + 40) / a);
      for (var c = 0; c < cols; c++) {
        // a stepped crystal face: corners and edges are where ions leave first
        var rows = c < cols * 0.45 ? 5 : c < cols * 0.72 ? 4 : 3;
        for (var r = 0; r < rows; r++) {
          var kind = (c + r) % 2 === 0 ? 'na' : 'cl';
          var m = makeMol(S, kind, -12 + c * a, H + 4 - r * a, 0);
          pin(m, c, r);
          out.push(m);
        }
      }
      S.latticeStep = a;
    } else {
      var dx = 79, dy = 51;   // the closest atoms of neighbouring molecules sit PAD apart
      for (var row = 0; row < 4; row++) {
        var n = Math.ceil((W + 80) / dx);
        for (var i = 0; i < n; i++) {
          if (row === 3 && i > n * 0.55) continue;
          if (row === 2 && i > n * 0.8) continue;
          var x = -20 + i * dx + (row % 2) * dx / 2;
          var y = H + 2 - row * dy;
          var m2 = makeMol(S, 'i2', x, y, (row % 2 ? 1 : -1) * 0.61);
          pin(m2, i, row);
          out.push(m2);
        }
      }
      S.latticeStep = Math.hypot(dx / 2, dy) * 1.05;
    }
    S.lattice = out;
    function pin(m, c, r) { m.pinned = true; m.hx = m.x; m.hy = m.y; m.ha = m.a; m.cell = [c, r]; }
  }

  function buildScene(key, seed) {
    var spec = SCENES[key];
    var S = { key: key, spec: spec, mols: [], nextId: 1, t: 0, R: rng(seed), released: 0, nextRelease: 0, examples: {}, fade: 0 };
    if (spec.lattice) buildLattice(S, spec.lattice);
    spec.fill.forEach(function (f) {
      var reg = f.region;
      var area = (Math.min(reg.x1, W + 10) - Math.max(reg.x0, -10)) * (Math.min(reg.y1, H + 10) - Math.max(reg.y0, -10));
      if (spec.lattice) area *= spec.lattice === 'nacl' ? 0.66 : 0.7;
      var extras = f.extra || {};
      Object.keys(extras).forEach(function (k) {
        for (var e = 0; e < extras[k]; e++) {
          var focus = spec.focus === k && e === 0 ? { x: W * 0.5, y: H * 0.52 } : null;
          // already dissolved: kept up in the liquid, away from the crystal
          var r2 = f.extraBand ? { x0: 60, y0: f.extraBand[0], x1: W - 60, y1: f.extraBand[1] } : reg;
          var m = place(S, k, r2, 300, focus);
          if (m) m.region = reg;
          if (m) area -= ROOM[k];
        }
      });
      var kinds = Object.keys(f.mix);
      var spots = gridSpots(S, reg, Math.min.apply(null, kinds.map(function (k) { return ROOM[k]; })));
      var counts = kinds.map(function (k) { return Math.round(area * f.mix[k] / ROOM[k]); });
      // interleave kinds so a mix starts mixed
      var left = counts.slice(), more = true;
      while (more) {
        more = false;
        for (var i = 0; i < kinds.length; i++) {
          if (left[i] > 0) { left[i]--; more = true; placeGrid(S, kinds[i], reg, spots); }
        }
      }
    });
    S.nextRelease = spec.release ? spec.release.first : Infinity;
    // settle before the first frame, so the view opens on a liquid, not a scatter
    for (var k = 0; k < 140; k++) { S.t += STEP; physics(S, k > 90); }
    S.t = 0;
    S.bridges = bridges(S);
    return S;
  }

  function release(S) {
    var spec = S.spec.release, lat = S.lattice.filter(function (m) { return m.pinned; });
    if (!lat.length) return;
    var step = S.latticeStep * 1.08;
    // the most exposed particle on the visible part of the face: fewest crystal neighbours left
    var scored = lat.filter(function (m) { return m.hx > 30 && m.hx < W - 30; }).map(function (m) {
      var nb = 0, covered = false;
      lat.forEach(function (o) {
        if (o === m) return;
        if (Math.hypot(o.hx - m.hx, o.hy - m.hy) < step) nb++;
        if (o.hy < m.hy - 5 && m.hy - o.hy < step * 1.3 && Math.abs(o.hx - m.hx) < step * 0.75) covered = true;
      });
      return { m: m, nb: nb + (covered ? 10 : 0) };
    });
    if (!scored.length) return;
    var min = Math.min.apply(null, scored.map(function (s) { return s.nb; }));
    var pick = scored.filter(function (s) { return s.nb === min; });
    var m = pick[Math.floor(S.R() * pick.length)].m;
    // push it away from the crystal: up, and out from the neighbours it still has
    var bx = 0, by = -1;
    lat.forEach(function (o) {
      var dx = m.hx - o.hx, dy = m.hy - o.hy, d = Math.hypot(dx, dy);
      if (o !== m && d < step) { bx += dx / d; by += dy / d * 0.5; }
    });
    var bl = Math.hypot(bx, by) || 1;
    m.pinned = false;
    m.region = ALL;
    m.bias = {
      tx: clamp(m.hx + bx / bl * 140, 70, W - 70), ty: clamp(m.hy + by / bl * 140, 60, H - 80), until: S.t + 3.2,
    };
    S.released++;
    S.nextRelease = S.released >= spec.max ? Infinity : S.t + spec.every;
  }

  function advance(S, dt) {
    S.acc = (S.acc || 0) + Math.min(dt, 0.1);
    var n = 0;
    while (S.acc >= STEP && n < 3) {
      S.acc -= STEP; n++;
      S.t += STEP;
      if (S.t >= S.nextRelease) release(S);
      physics(S, true);
    }
    if (S.acc > STEP) S.acc = 0;
    if (n) S.bridges = bridges(S);
  }

  /* ==========================================================================================
     Macro view: the beaker
     ========================================================================================== */
  var BX = 285, BY = 66, BW = 230, BH = 326;
  var SCOOP_X = 392;   // where the scoopula's tip sits while it pours

  /* One beaker shape for the big beaker and the small one poured from, after private/design-refs/beaker.jpg (as
     StDraw.beaker in Unit 4): clear glass with a faint blue-grey tint, straight walls, rounded base corners, thick glass
     at the base, a lip band round the mouth drawn out on the left into a pouring spout, graduations on a spine with no
     numbers, one white shine streak. x, y: left edge and rim of the glass. */
  function beakerGeom(x, y, w, h) {
    var big = w > 120;
    var B = {
      x: x, y: y, w: w, h: h, x1: x + w, bot: y + h, cx: x + w / 2,
      ry: clamp(w * 0.042, 3, 9.5), r: clamp(w * 0.12, 7, 28), wall: big ? 5 : 3, base: big ? 12 : 6,
      L: Math.max(2, w * 0.022), sp: Math.max(6, w * 0.062), lip: Math.max(3, w * 0.026),
    };
    B.xl = x + B.wall; B.xr = B.x1 - B.wall; B.fl = B.bot - B.base; B.ri = Math.max(3, B.r - B.wall);
    return B;
  }
  var BK = beakerGeom(BX, BY, BW, BH);
  var XL = BK.xl, XR = BK.xr, YB = BK.fl, CR = BK.ri;
  function lvl(h) { return YB - h; }

  // a point on the rim: k = how far in from the outer edge of the lip band
  function rimPt(B, th, k) {
    var d = Math.atan2(Math.sin(th - Math.PI), Math.cos(th - Math.PI)), b = Math.exp(-(d / 0.42) * (d / 0.42));
    return [B.cx + (B.w / 2 + B.L - k) * Math.cos(th) - (B.sp - k * 0.5) * b, B.y + Math.max(1, B.ry - k * 0.45) * Math.sin(th) - B.sp * 0.42 * b];
  }
  function rimPath(g, B, k, rev) {
    for (var i = 0; i <= 96; i++) {
      var q = rimPt(B, (rev ? -1 : 1) * i / 96 * 2 * Math.PI, k);
      if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]);
    }
    g.closePath();
  }
  // the outside of the glass: the left wall curves out under the spout, the right wall flares to the lip
  function bodyPath(g, B) {
    var tip = rimPt(B, Math.PI, 0);
    g.beginPath();
    g.moveTo(tip[0], tip[1]); g.quadraticCurveTo(B.x - 1, B.y + 1, B.x, B.y + B.sp * 1.3);
    g.lineTo(B.x, B.bot - B.r); g.quadraticCurveTo(B.x, B.bot, B.x + B.r, B.bot);
    g.lineTo(B.x1 - B.r, B.bot); g.quadraticCurveTo(B.x1, B.bot, B.x1, B.bot - B.r);
    g.lineTo(B.x1, B.y + B.ry + 4); g.quadraticCurveTo(B.x1, B.y + B.ry * 0.4, B.x1 + B.L, B.y);
  }
  // the inside, from y = top down: what liquids are clipped to
  function innerPath(g, B, top) {
    g.beginPath();
    g.moveTo(B.xl, top);
    g.lineTo(B.xl, B.fl - B.ri); g.quadraticCurveTo(B.xl, B.fl, B.xl + B.ri, B.fl);
    g.lineTo(B.xr - B.ri, B.fl); g.quadraticCurveTo(B.xr, B.fl, B.xr, B.fl - B.ri);
    g.lineTo(B.xr, top);
    g.closePath();
  }
  function interior(g) { innerPath(g, BK, BY + BK.ry); }

  // behind the liquid: the glass body, faintly tinted, a touch deeper at the walls (a cylinder, not a flat pane)
  function glassBack(g, B) {
    var D = isDark();
    g.save();
    bodyPath(g, B); g.closePath();
    var gr = g.createLinearGradient(B.x, 0, B.x1, 0);
    var edge = D ? 'rgba(150,185,235,0.13)' : 'rgba(150,180,214,0.26)', mid = D ? 'rgba(150,185,235,0.04)' : 'rgba(190,210,232,0.1)';
    gr.addColorStop(0, edge); gr.addColorStop(0.18, mid); gr.addColorStop(0.82, mid); gr.addColorStop(1, edge);
    g.fillStyle = gr; g.fill();
    g.restore();
  }

  // in front of the liquid: the heavy base, the inner wall line, graduations, the shine, the outline and the lip
  function glassFront(g, B, o) {
    o = o || {};
    var D = isDark(), big = B.w > 120;
    g.save();
    // the thick glass base: a band under the floor with a bright line along the floor's edge
    g.beginPath();
    g.moveTo(B.x + B.r * 0.6, B.fl); g.lineTo(B.x1 - B.r * 0.6, B.fl);
    g.lineTo(B.x1 - B.r, B.bot - 1.5); g.lineTo(B.x + B.r, B.bot - 1.5); g.closePath();
    g.fillStyle = D ? 'rgba(160,190,235,0.14)' : 'rgba(176,200,228,0.32)'; g.fill();
    g.strokeStyle = D ? 'rgba(220,235,255,0.35)' : 'rgba(255,255,255,0.95)'; g.lineWidth = big ? 2 : 1.2;
    g.beginPath(); g.moveTo(B.xl + B.ri, B.fl + 2.5); g.lineTo(B.xr - B.ri, B.fl + 2.5); g.stroke();
    // the inner surface of the glass: a faint line down each wall and across the floor
    g.strokeStyle = D ? 'rgba(169,198,242,0.35)' : 'rgba(29,36,51,0.22)'; g.lineWidth = 1;
    g.beginPath();
    g.moveTo(B.xl, B.y + B.sp * 1.3); g.lineTo(B.xl, B.fl - B.ri); g.quadraticCurveTo(B.xl, B.fl, B.xl + B.ri, B.fl);
    g.lineTo(B.xr - B.ri, B.fl); g.quadraticCurveTo(B.xr, B.fl, B.xr, B.fl - B.ri); g.lineTo(B.xr, B.y + B.ry + 4);
    g.stroke();
    // graduations up the left: a spine with ticks off it, every other one longer; no numbers (AGENTS.md)
    if (o.ticks !== false) {
      var step = B.h / 9, sx = B.xl + Math.max(5, B.w * 0.06), last = B.bot;
      g.strokeStyle = D ? 'rgba(207,216,242,0.7)' : 'rgba(29,36,51,0.7)'; g.lineCap = 'round';
      for (var k = 1; B.bot - step * k > B.y + B.h * 0.16; k++) {
        var ty = B.bot - step * k, major = k % 2 === 0; last = ty;
        g.lineWidth = big ? (major ? 2 : 1.4) : 1;
        g.beginPath(); g.moveTo(sx, ty); g.lineTo(sx + B.w * (major ? 0.12 : 0.07), ty); g.stroke();
      }
      g.lineWidth = big ? 1.6 : 1; g.beginPath(); g.moveTo(sx, B.bot - step * 0.5); g.lineTo(sx, last); g.stroke();
    }
    // one white shine streak down the right, and a short thin one beside it
    g.lineCap = 'round';
    g.strokeStyle = D ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.9)'; g.lineWidth = Math.max(2.5, B.w * 0.034);
    g.beginPath(); g.moveTo(B.x1 - B.w * 0.11, B.y + B.ry + B.h * 0.1); g.lineTo(B.x1 - B.w * 0.11, B.bot - B.r - B.h * 0.1); g.stroke();
    g.lineWidth = Math.max(1.2, B.w * 0.012);
    g.beginPath(); g.moveTo(B.x1 - B.w * 0.17, B.y + B.ry + B.h * 0.14); g.lineTo(B.x1 - B.w * 0.17, B.y + B.h * 0.38); g.stroke();
    // the outline, then the lip band round the mouth with the spout drawn out of it
    g.lineJoin = 'round';
    g.strokeStyle = ink(D ? 0.8 : 0.88); g.lineWidth = big ? 2.6 : 1.8;
    bodyPath(g, B); g.stroke();
    g.beginPath(); rimPath(g, B, 0, false); rimPath(g, B, B.lip, true);
    g.fillStyle = D ? 'rgba(190,210,245,0.18)' : 'rgba(228,237,247,0.96)'; g.fill();
    g.beginPath(); rimPath(g, B, 0, false); g.stroke();
    g.lineWidth = big ? 1.4 : 1; g.strokeStyle = ink(D ? 0.55 : 0.6);
    g.beginPath(); rimPath(g, B, B.lip, false); g.stroke();
    g.restore();
  }

  /* Crystals: seeded, falling from the spatula tip, sinking through the liquid, settling in a heap.
     Pure function of t: position from the fall maths, size from each crystal's own dissolving window. */
  function crystalSet(seed, n, t0, landX, opts) {
    var R = rng(seed), list = [];
    for (var i = 0; i < n; i++) {
      var s = (opts.size[0] + R() * (opts.size[1] - opts.size[0]));
      var x = landX + gauss(R) * opts.spread;
      var restY = YB - s * 0.5 - 1;
      list.forEach(function (o) {
        if (Math.abs(o.x - x) < (o.s + s) * 0.55) restY = Math.min(restY, o.restY - (o.s + s) * 0.42);
      });
      list.push({
        x: x, s: s, restY: restY, t0: t0 + i * opts.gap, rot: R() * Math.PI,
        dis0: opts.dis ? opts.dis[0] + R() * opts.dis[1] : Infinity, disLen: opts.dis ? opts.dis[2] + R() * opts.dis[3] : 1,
        ph: R() * 6.3,
      });
    }
    return list;
  }
  function crystalAt(c, t, surfaces) {
    if (t < c.t0) return null;
    var y0 = 46, g = 900, v = 85;
    var surf = surfaces[0];
    var dt = t - c.t0;
    var ta = Math.sqrt(2 * Math.max(0, surf - y0) / g);
    var y;
    var x = c.x;
    if (dt < ta) { y = y0 + 0.5 * g * dt * dt; x = lerp(SCOOP_X + (c.x - 400) * 0.15, c.x, dt / ta); }
    else y = Math.min(c.restY, surf + v * (dt - ta));
    var k = 1 - ease((t - c.dis0) / c.disLen);
    if (k <= 0.02) return null;
    var falling = y < c.restY;
    return { x: x + (falling ? Math.sin(dt * 6 + c.ph) * 2 : 0), y: y + (k < 1 ? c.s * (1 - k) * 0.4 : 0), s: c.s * k, rot: c.rot + (falling ? dt * 2.5 : 0), landed: !falling, k: k };
  }

  var SALT = crystalSet(11, 16, 1.25, 402, { size: [7, 11], spread: 22, gap: 0.05, dis: [3.2, 3, 5.5, 4] });
  var IOD_W = crystalSet(23, 12, 1.25, 398, { size: [7, 10], spread: 20, gap: 0.06 });
  var IOD_T = crystalSet(23, 12, 1.25, 398, { size: [7, 10], spread: 20, gap: 0.06, dis: [3.2, 3, 5, 4] });
  var IOD_6 = crystalSet(31, 12, 1.25, 398, { size: [7, 10], spread: 20, gap: 0.06, dis: [7.5, 3, 6, 5] });

  /* The six demos. Copy follows docs/VOICE.md: teacher's "we", labelled lines, no personified particles. */
  var DEMOS = [
    {
      key: 'salt', tab: 'Water + salt',
      saw: '<p><b>What we saw:</b> the salt crystals sank to the bottom and slowly disappeared. The water stayed clear.</p>',
      spots: [
        { key: 'edge', scene: 'saltEdge', label: 'Edge of the crystal', side: 'r',
          text: '<p><b>Ion–dipole:</b> the δ− oxygen end of a water molecule attracts Na⁺ ions, and the δ+ hydrogen end attracts Cl⁻ ions.</p>' +
                '<p><b>Why it dissolves:</b> an ion on a corner or edge of the crystal has fewer ions around it holding it in place. The water molecules around it pull it off into the water, one ion at a time.</p>' },
        { key: 'water', scene: 'saltWater', label: 'The salt water', side: 'l',
          text: '<p><b>Ion–dipole:</b> each dissolved ion stays surrounded by water molecules: oxygen ends toward Na⁺, hydrogen ends toward Cl⁻.</p>' +
                '<p><b>Hydrogen bonds:</b> the rest of the water molecules are still held to each other by hydrogen bonds.</p>' },
      ],
    },
    {
      key: 'iodWater', tab: 'Water + iodine',
      saw: '<p><b>What we saw:</b> the iodine crystals sat on the bottom and the water stayed mostly clear. After a while, a little iodine dissolved and the water turned a pale yellow-brown.</p>',
      spots: [
        { key: 'edge', scene: 'i2WaterEdge', label: 'Edge of the crystal', side: 'r',
          text: '<p><b>London dispersion:</b> holds the I₂ molecules together in the crystal.</p>' +
                '<p><b>Hydrogen bonds:</b> hold the water molecules to each other. They are much stronger than the weak attraction between water and I₂, so the water molecules stay together and very few I₂ molecules leave the crystal.</p>' },
        { key: 'water', scene: 'i2Water', label: 'The water', side: 'l',
          text: '<p><b>Dipole–induced dipole:</b> the δ+ or δ− end of a water molecule shifts the big electron cloud of a nearby I₂ molecule. That gives the I₂ a temporary dipole, and the two attract.</p>' +
                '<p><b>Why only a little dissolves:</b> this attraction is weak, so only a few I₂ molecules end up in the water. That is why the water only turned pale.</p>' },
      ],
    },
    {
      key: 'iodThin', tab: 'Paint thinner + iodine',
      saw: '<p><b>What we saw:</b> purple streaks rose from the iodine crystals until the whole paint thinner was purple and the crystals were gone.</p>' +
           '<p><b>Paint thinner:</b> a mixture of nonpolar alkanes. We show it as decane, C₁₀H₂₂.</p>',
      spots: [
        { key: 'edge', scene: 'i2ThinEdge', label: 'Edge of the crystal', side: 'r',
          text: '<p><b>London dispersion:</b> holds the I₂ molecules together in the crystal, and also attracts I₂ to the decane molecules around it.</p>' +
                '<p><b>Why it dissolves:</b> the attractions are the same kind and about the same strength on both sides, so I₂ molecules can leave the crystal and mix in among the decane.</p>' },
        { key: 'sol', scene: 'i2Thin', label: 'The purple solution', side: 'l',
          text: '<p><b>London dispersion:</b> the only force between these molecules. I₂ and decane are both nonpolar, so the I₂ spreads all through the paint thinner. Dissolved iodine is purple.</p>' },
      ],
    },
    {
      key: 'layers', tab: 'Water + paint thinner',
      saw: '<p><b>What we saw:</b> the paint thinner did not mix with the water. It floated on top, with a clear line where the two liquids touch.</p>',
      spots: [
        { key: 'top', scene: 'thinner', label: 'Paint thinner', side: 'r',
          text: '<p><b>London dispersion:</b> holds the decane molecules together. Decane is nonpolar, so this is the only force between them.</p>' },
        { key: 'line', scene: 'boundary', label: 'Where they touch', side: 'l',
          text: '<p><b>Where the layers touch:</b> water and decane only attract each other weakly (dipole–induced dipole). Water molecules attract each other much more strongly with hydrogen bonds, so the water stays together and the decane stays out.</p>' +
                '<p><b>Why the thinner is on top:</b> it is less dense than water.</p>' },
        { key: 'bottom', scene: 'water', label: 'Water', side: 'r',
          text: '<p><b>Hydrogen bonds:</b> hold the water molecules together. Each water molecule forms hydrogen bonds with the molecules around it.</p>' },
      ],
    },
    {
      key: 'glycerin', tab: 'Water + glycerin + paint thinner',
      saw: '<p><b>What we saw:</b> the glycerin sank to the bottom, then mixed into the water. The paint thinner still floated on top.</p>' +
           '<p><b>Glycerin:</b> C₃H₈O₃, a molecule with three O–H groups.</p>',
      spots: [
        { key: 'top', scene: 'thinner', label: 'Paint thinner', side: 'r',
          text: '<p><b>London dispersion:</b> holds the decane molecules together. Decane is nonpolar, so this is the only force between them.</p>' },
        { key: 'line', scene: 'glyBoundary', label: 'Where they touch', side: 'l',
          text: '<p><b>Where the layers touch:</b> water and glycerin are both polar and held together by hydrogen bonds. Decane only attracts them weakly, so the paint thinner stays in its own layer on top.</p>' },
        { key: 'bottom', scene: 'glyWater', label: 'Water + glycerin', side: 'r',
          text: '<p><b>Hydrogen bonds:</b> glycerin’s O–H groups form hydrogen bonds with water molecules, the same way water molecules do with each other. That is why glycerin dissolves in water.</p>' },
      ],
    },
    {
      key: 'iodine', tab: 'Water + glycerin + paint thinner + iodine',
      saw: '<p><b>What we saw:</b> the iodine crystals fell through to the bottom. Once we stirred, the paint thinner layer turned purple and the water layer stayed almost clear.</p>',
      spots: [
        { key: 'top', scene: 'i2Thin', label: 'Purple top layer', side: 'r',
          text: '<p><b>London dispersion:</b> I₂ is nonpolar, like decane, so it dissolves in the paint thinner layer. That is where the purple colour is.</p>' },
        { key: 'line', scene: 'i2Boundary', label: 'Where they touch', side: 'l',
          text: '<p><b>Where the layers touch:</b> in the top layer, I₂ and decane attract each other with London dispersion forces of about the same strength. For I₂ to move into the bottom layer, hydrogen bonds between water and glycerin molecules would have to break, and I₂ is only weakly attracted to those molecules (dipole–induced dipole). So the I₂ stays in the top layer.</p>' },
        { key: 'bottom', scene: 'i2Bottom', label: 'Water + glycerin', side: 'r',
          text: '<p><b>Hydrogen bonds:</b> hold the water and glycerin molecules together.</p>' +
                '<p><b>Dipole–induced dipole:</b> the odd I₂ molecule here is only weakly attracted, which is why the bottom layer stays almost clear.</p>' },
      ],
    },
  ];

  /* Each demo's beaker at time t: liquid layers (top to bottom), crystals, and extras. */
  function macroState(di, t) {
    var st = { layers: [], crystals: [], spots: [], extras: {} };
    var d = DEMOS[di];
    function cr(list, surf) {
      list.forEach(function (c) { var p = crystalAt(c, t, surf); if (p) st.crystals.push(p); });
    }
    // the scoopula: slides in, tips, and the heap on it empties as each crystal falls; then it goes
    function spatula(t0, list) {
      if (t > t0 - 0.9 && t < t0 + 1.9) {
        st.extras.spatula = {
          k: ramp(t, t0 - 0.9, t0 - 0.25) * (1 - ramp(t, t0 + 1.2, t0 + 1.9)),
          tip: ramp(t, t0 - 0.3, t0 + 0.25),
          left: list.filter(function (c) { return c.t0 > t; }).length, n: list.length,
        };
      }
    }
    var anyLeft = function () { return st.crystals.length > 0; };

    if (d.key === 'salt') {
      var w = lvl(170);
      st.layers.push({ top: w, rgb: LIQ.water, a: 0.32 });
      spatula(1.25, SALT);
      cr(SALT, [w]);
      st.extras.shimmer = st.crystals.filter(function (c) { return c.landed && c.k < 1; });
      st.spots.push({ key: 'edge', x: 402, y: YB - 22, on: t > 3.2 && anyLeft() });
      st.spots.push({ key: 'water', x: 345, y: w + 70, on: t > 3.2 });
    } else if (d.key === 'iodWater') {
      var w2 = lvl(170);
      var tint = ramp(t, 7, 24);
      st.layers.push({ top: w2, rgb: LIQ.water, a: 0.32, tint: { rgb: LIQ.iodineWater, a: 0.2 * tint, rise: tint } });
      spatula(1.25, IOD_W);
      cr(IOD_W, [w2]);
      st.spots.push({ key: 'edge', x: 398, y: YB - 22, on: t > 3.2 });
      st.spots.push({ key: 'water', x: 345, y: w2 + 70, on: t > 3.2 });
    } else if (d.key === 'iodThin') {
      var w3 = lvl(170);
      var tt = ramp(t, 3.2, 12.5);
      st.layers.push({ top: w3, rgb: LIQ.thinner, a: 0.42, tint: { rgb: LIQ.iodineThin, a: 0.78 * tt, rise: Math.min(1, tt * 1.6) } });
      spatula(1.25, IOD_T);
      cr(IOD_T, [w3]);
      st.extras.wisps = st.crystals.filter(function (c) { return c.landed; });
      st.extras.wispK = 1 - ramp(t, 10.5, 15);
      st.spots.push({ key: 'edge', x: 398, y: YB - 22, on: t > 3.2 && anyLeft() });
      st.spots.push({ key: 'sol', x: 345, y: w3 + 60, on: t > 3.2 });
    } else if (d.key === 'layers') {
      var pour = ramp(t, 1.2, 5);
      var wTop = lvl(130);
      var thick = 75 * pour;
      if (thick > 0.5) st.layers.push({ top: wTop - thick, rgb: LIQ.thinner, a: 0.42, edge: true });
      st.layers.push({ top: wTop, rgb: LIQ.water, a: 0.32 });
      pourer(st, t, 1.2, 5, LIQ.thinner, wTop - thick);
      st.extras.drops = dropsAt(t, 1.4, 4.6, wTop, 18);
      var on4 = t > 5.4;
      st.spots.push({ key: 'top', x: 450, y: wTop - 38, on: on4 });
      st.spots.push({ key: 'line', x: 345, y: wTop, on: on4 });
      st.spots.push({ key: 'bottom', x: 450, y: wTop + 70, on: on4 });
    } else if (d.key === 'glycerin') {
      var gp = ramp(t, 1.2, 4.2), mix = ramp(t, 4.8, 11.5);
      var water = 110, gly = 30 * gp;
      var bTop = lvl(water + gly);
      var thin = 70 * ramp(t, 12, 15.5);
      if (thin > 0.5) st.layers.push({ top: bTop - thin, rgb: LIQ.thinner, a: 0.42, edge: true });
      st.layers.push({ top: bTop, rgb: LIQ.water, a: 0.32 });
      if (gly > 0.5) st.extras.gly = { h: gly, mix: mix, t: t };
      pourer(st, t, 1.2, 4.2, LIQ.gly, YB - gly, true);
      pourer(st, t, 12, 15.5, LIQ.thinner, bTop - thin, false, 1);
      st.spots.push({ key: 'bottom', x: 450, y: bTop + 70, on: t > 11.5 });
      st.spots.push({ key: 'top', x: 450, y: bTop - 36, on: t > 15.8 });
      st.spots.push({ key: 'line', x: 345, y: bTop, on: t > 15.8 });
    } else {
      var b6 = lvl(140), top6 = b6 - 70;
      var stir = t > 3.6 && t < 7.4 ? { k: ramp(t, 3.6, 4.1) * (1 - ramp(t, 6.9, 7.4)), t: t } : null;
      var purple = ramp(t, 5, 14);
      st.layers.push({ top: top6, rgb: LIQ.thinner, a: 0.42, edge: true, tint: { rgb: LIQ.iodineThin, a: 0.8 * purple, rise: 1 } });
      st.layers.push({ top: b6, rgb: LIQ.water, a: 0.32, tint: { rgb: LIQ.iodineWater, a: 0.08 * purple, rise: 0.6 } });
      spatula(1.25, IOD_6);
      cr(IOD_6, [top6]);
      st.extras.trails = IOD_6.map(function (c) {
        var p = crystalAt(c, Math.min(t, c.t0 + 3), [top6]);
        // a trail through the thinner, from its surface down to the crystal (none while it is still in the air)
        if (!p || p.y < top6 + 3) return null;
        return { x: p.x, y0: top6, y1: Math.min(p.y, b6), a: 0.3 * (1 - ramp(t, c.t0 + 1, c.t0 + 4)) };
      }).filter(Boolean);
      st.extras.rod = stir;
      st.spots.push({ key: 'top', x: 450, y: top6 + 34, on: t > 9 });
      st.spots.push({ key: 'line', x: 345, y: b6, on: t > 9 });
      st.spots.push({ key: 'bottom', x: 450, y: b6 + 70, on: t > 9 });
    }
    st.spots.forEach(function (s) {
      var sp = d.spots.filter(function (x) { return x.key === s.key; })[0];
      s.label = sp.label; s.side = sp.side; s.scene = sp.scene;
    });
    return st;
  }

  function pourer(st, t, t0, t1, rgb, surf, dense, which) {
    var k = ramp(t, t0 - 0.8, t0 - 0.1) * (1 - ramp(t, t1 + 0.1, t1 + 0.8));
    if (k <= 0.01) return;
    var flowing = t > t0 && t < t1;
    (st.extras.pour = st.extras.pour || []).push({
      k: k, rgb: rgb, surf: surf, flowing: flowing, dense: dense, t: t, n: which || 0,
      started: t > t0 - 0.1, prog: clamp((t - t0) / (t1 - t0), 0, 1),
    });
  }
  function dropsAt(t, t0, t1, wTop, n) {
    var R = rng(5), out = [];
    for (var i = 0; i < n; i++) {
      var ts = lerp(t0, t1, R()), dx = (R() - 0.5) * 50, depth = 18 + R() * 30, r = 2.5 + R() * 3.5;
      var u = (t - ts) / 1.8;
      if (u < 0 || u > 1) continue;
      var y = u < 0.25 ? wTop + depth * (u / 0.25) : wTop + depth * (1 - ease((u - 0.25) / 0.75));
      out.push({ x: 455 + dx + Math.sin(u * 6 + i) * 3, y: y + r, r: r });
    }
    return out;
  }

  /* ---------- macro drawing ---------- */
  function drawBench(g) {
    g.save();
    var sh = g.createRadialGradient(400, BK.bot + 2, 10, 400, BK.bot + 2, 190);
    sh.addColorStop(0, isDark() ? 'rgba(0,0,0,0.45)' : 'rgba(29,36,51,0.16)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh;
    g.beginPath(); g.ellipse(404, BK.bot + 2, 170, 12, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = ink(0.18); g.lineWidth = 2;
    g.beginPath(); g.moveTo(40, BK.bot + 2); g.lineTo(W - 40, BK.bot + 2); g.stroke();
    g.restore();
  }

  function drawLiquids(g, st) {
    g.save();
    interior(g);
    g.clip();
    var L = st.layers;
    for (var i = 0; i < L.length; i++) {
      var top = L[i].top, bot = i + 1 < L.length ? L[i + 1].top : YB + 2;
      var lg = g.createLinearGradient(0, top, 0, bot);
      lg.addColorStop(0, 'rgba(' + L[i].rgb + ',' + L[i].a * 0.82 + ')');
      lg.addColorStop(1, 'rgba(' + L[i].rgb + ',' + Math.min(0.95, L[i].a * 1.2) + ')');
      g.fillStyle = lg;
      g.fillRect(XL, top, XR - XL, bot - top);
      var tn = L[i].tint;
      if (tn && tn.a > 0.005) {
        var gr = g.createLinearGradient(0, bot, 0, top);
        gr.addColorStop(0, 'rgba(' + tn.rgb + ',' + tn.a + ')');
        gr.addColorStop(clamp(tn.rise, 0.05, 1), 'rgba(' + tn.rgb + ',' + tn.a * 0.65 + ')');
        gr.addColorStop(1, 'rgba(' + tn.rgb + ',' + tn.a * (tn.rise >= 1 ? 0.7 : 0) + ')');
        g.fillStyle = gr;
        g.fillRect(XL, top, XR - XL, bot - top);
      }
    }
    // glycerin: a denser, syrupy pool that swirls up into the water as it mixes
    var gl = st.extras.gly;
    if (gl) {
      var poolTop = YB - gl.h * (1 - gl.mix);
      var a = 0.32 * (1 - gl.mix);
      g.fillStyle = 'rgba(' + LIQ.gly + ',' + a + ')';
      g.fillRect(XL, poolTop, XR - XL, YB - poolTop + 2);
      g.lineWidth = 1.6;
      for (var s = 0; s < 4; s++) {
        var yy = lerp(poolTop, L[0] ? L[L.length - 1].top + 12 : poolTop, gl.mix * (s + 1) / 4);
        var al = (s === 0 ? 0.5 : 0.3) * (1 - gl.mix) * (s === 0 ? 1 : ease(gl.mix * 3));
        if (al < 0.01) continue;
        g.strokeStyle = 'rgba(255,255,255,' + al + ')';
        g.beginPath();
        for (var x = XL; x <= XR; x += 6) {
          var yv = yy + Math.sin(x * 0.045 + gl.t * 1.3 + s * 2) * (2 + gl.mix * 9) + Math.sin(x * 0.11 - gl.t * 0.8) * gl.mix * 4;
          if (x === XL) g.moveTo(x, yv); else g.lineTo(x, yv);
        }
        g.stroke();
        g.strokeStyle = ink(al * 0.35);
        g.stroke();
      }
    }
    // the round sides of the liquid: a little deeper at each wall
    if (L.length) {
      var sg = g.createLinearGradient(XL, 0, XR, 0), dk = isDark() ? '0,0,0' : '29,36,51';
      sg.addColorStop(0, 'rgba(' + dk + ',0.1)'); sg.addColorStop(0.16, 'rgba(' + dk + ',0)');
      sg.addColorStop(0.84, 'rgba(' + dk + ',0)'); sg.addColorStop(1, 'rgba(' + dk + ',0.1)');
      g.fillStyle = sg;
      g.fillRect(XL, L[0].top, XR - XL, YB - L[0].top + 2);
    }
    drawExtrasInLiquid(g, st);
    g.restore();
    // the surface of the top liquid: a lighter ellipse; between layers, a meniscus line (front half crisp, back faint)
    var rx = (XR - XL) / 2, cx = (XL + XR) / 2, ry = BK.ry * 0.85;
    g.save();
    for (var j = 0; j < L.length; j++) {
      var y = L[j].top, c = L[j].rgb, tn2 = L[j].tint;
      if (j === 0) {
        g.fillStyle = 'rgba(' + c + ',' + Math.min(0.9, L[0].a + 0.28) + ')';
        g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
        if (tn2 && tn2.a > 0.01 && tn2.rise >= 1) {
          g.fillStyle = 'rgba(' + tn2.rgb + ',' + tn2.a * 0.55 + ')';
          g.fill();
        }
        g.fillStyle = 'rgba(255,255,255,' + (isDark() ? 0.12 : 0.38) + ')';
        g.beginPath(); g.ellipse(cx - rx * 0.12, y - ry * 0.15, rx * 0.72, ry * 0.42, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = ink(isDark() ? 0.35 : 0.3); g.lineWidth = 1.1;
        g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2); g.stroke();
      } else {
        g.strokeStyle = ink(0.16); g.lineWidth = 1;
        g.beginPath(); g.ellipse(cx, y, rx, ry * 0.8, 0, Math.PI, Math.PI * 2); g.stroke();
        g.strokeStyle = ink(0.5); g.lineWidth = 1.6;
        g.beginPath(); g.ellipse(cx, y, rx, ry * 0.8, 0, 0, Math.PI); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,' + (isDark() ? 0.3 : 0.75) + ')'; g.lineWidth = 1.2;
        g.beginPath(); g.ellipse(cx, y + 2.5, rx - 4, ry * 0.7, 0, 0.25, Math.PI - 0.25); g.stroke();
      }
    }
    g.restore();
  }

  function drawExtrasInLiquid(g, st) {
    var E = st.extras;
    // salt dissolving: faint shimmer rising from the crystals (denser salt water refracting the light)
    if (E.shimmer && E.shimmer.length) {
      g.lineWidth = 1.2;
      E.shimmer.forEach(function (c, i) {
        g.strokeStyle = 'rgba(255,255,255,' + 0.5 * c.k + ')';
        g.beginPath();
        for (var s = 0; s < 40; s += 4) {
          var x = c.x + Math.sin(s * 0.25 + i + performanceNow() * 0.002) * 3;
          if (s === 0) g.moveTo(x, c.y - s); else g.lineTo(x, c.y - s);
        }
        g.stroke();
      });
    }
    // iodine in paint thinner: purple streaks rising from each crystal
    if (E.wisps && E.wispK > 0) {
      E.wisps.forEach(function (c, i) {
        for (var k = 0; k < 2; k++) {
          var len = 60 + 50 * c.k + k * 25;
          var gr = g.createLinearGradient(0, c.y, 0, c.y - len);
          gr.addColorStop(0, 'rgba(' + LIQ.iodineThin + ',' + 0.45 * E.wispK + ')');
          gr.addColorStop(1, 'rgba(' + LIQ.iodineThin + ',0)');
          g.strokeStyle = gr; g.lineWidth = 2 + c.s * 0.12;
          g.lineCap = 'round';
          g.beginPath();
          for (var s = 0; s <= len; s += 5) {
            var x = c.x + (k ? 4 : -3) + Math.sin(s * 0.07 + performanceNow() * 0.0016 + i * 1.7 + k) * (3 + s * 0.08);
            if (s === 0) g.moveTo(x, c.y); else g.lineTo(x, c.y - s);
          }
          g.stroke();
        }
      });
    }
    if (E.trails) {
      g.lineCap = 'round';
      E.trails.forEach(function (tr) {
        if (tr.a <= 0.01) return;
        g.strokeStyle = 'rgba(' + LIQ.iodineThin + ',' + tr.a + ')';
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(tr.x, tr.y0 + 4); g.lineTo(tr.x, tr.y1); g.stroke();
      });
    }
    if (E.drops) {
      E.drops.forEach(function (d) {
        g.fillStyle = 'rgba(' + LIQ.thinner + ',0.85)';
        g.strokeStyle = ink(0.35); g.lineWidth = 1;
        g.beginPath(); g.arc(d.x, d.y, d.r, 0, Math.PI * 2); g.fill(); g.stroke();
      });
    }
    if (E.rod) {
      // swirl lines while stirring
      var k = E.rod.k;
      g.strokeStyle = 'rgba(255,255,255,' + 0.5 * k + ')';
      g.lineWidth = 1.4;
      for (var i = 0; i < 3; i++) {
        var cy = lvl(40 + i * 45), ph = E.rod.t * 5 + i;
        g.beginPath(); g.ellipse(400, cy, 70 + i * 6, 6, 0, ph % (Math.PI * 2), ph % (Math.PI * 2) + 2.2); g.stroke();
      }
    }
  }

  // one crystal: salt as a small white cube (three faces), iodine as a shiny blue-black flake
  function crystal(g, salt, x, y, s, rot) {
    g.save();
    g.translate(x, y);
    g.rotate(salt ? rot * 0.3 : rot);
    g.lineJoin = 'round';
    if (salt) {
      var h = s / 2, d = s * 0.3;
      g.strokeStyle = isDark() ? 'rgba(10,14,22,0.6)' : 'rgba(29,36,51,0.5)'; g.lineWidth = 0.9;
      g.fillStyle = '#ffffff';
      g.beginPath(); g.moveTo(-h, -h); g.lineTo(-h + d, -h - d); g.lineTo(h + d, -h - d); g.lineTo(h, -h); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#c9d4e3';
      g.beginPath(); g.moveTo(h, -h); g.lineTo(h + d, -h - d); g.lineTo(h + d, h - d); g.lineTo(h, h); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#eef3f9';
      g.beginPath(); g.rect(-h, -h, s, s); g.fill(); g.stroke();
    } else {
      var gr = g.createLinearGradient(-s * 0.5, -s * 0.5, s * 0.5, s * 0.5);
      gr.addColorStop(0, '#5b4f86'); gr.addColorStop(0.55, '#2b2440'); gr.addColorStop(1, '#17121f');
      g.fillStyle = gr;
      g.strokeStyle = isDark() ? 'rgba(210,200,255,0.5)' : 'rgba(14,10,24,0.85)'; g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(-s * 0.62, s * 0.05); g.lineTo(-s * 0.2, -s * 0.45); g.lineTo(s * 0.5, -s * 0.3); g.lineTo(s * 0.62, s * 0.12); g.lineTo(s * 0.1, s * 0.45);
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(200,188,255,0.8)';
      g.beginPath(); g.moveTo(-s * 0.32, -s * 0.06); g.lineTo(-s * 0.12, -s * 0.32); g.lineTo(s * 0.28, -s * 0.22); g.lineTo(-s * 0.05, -s * 0.12); g.closePath(); g.fill();
    }
    g.restore();
  }
  function drawCrystals(g, st, di) {
    var salt = DEMOS[di].key === 'salt';
    st.crystals.forEach(function (c) { crystal(g, salt, c.x, c.y, c.s, c.rot); });
  }

  /* The small beaker being poured from, tipped over the big one's rim. Its liquid stays level as it tips (clipped to
     the inside of the glass in the beaker's own frame, filled below a level in the stage's frame), and runs out of
     the spout in a stream. */
  var PV = beakerGeom(0, 0, 60, 74);
  var PV_TIP = rimPt(PV, Math.PI, 0);
  function drawPour(g, st) {
    (st.extras.pour || []).forEach(function (p) {
      var sx = 452, sy = 42;
      var ang = p.k < 1 && !p.started ? lerp(-0.15, -0.95, p.k) : lerp(-0.95, -1.38, p.prog);
      var off = 1 - p.k;
      var world = g.getTransform();
      g.save();
      g.globalAlpha = Math.min(1, p.k * 1.6);
      // the stream: out of the spout, curving down to the liquid (or to the bottom, for syrupy glycerin)
      if (p.flowing) {
        var bottom = p.dense ? YB - 4 : p.surf;
        var sw = lerp(6, 3.5, p.prog);
        g.strokeStyle = 'rgba(' + p.rgb + ',0.95)'; g.lineWidth = sw + 2; g.lineCap = 'round';
        var path = function () {
          g.beginPath(); g.moveTo(sx, sy);
          g.quadraticCurveTo(sx - 9, sy + 6, sx - 10, sy + 22);
          for (var y = sy + 30; y <= bottom; y += 8) g.lineTo(sx - 10 + Math.sin(y * 0.08 + p.t * 9) * (y > p.surf ? 2.5 : 0.6), y);
        };
        g.strokeStyle = ink(isDark() ? 0.35 : 0.3); path(); g.stroke();
        g.strokeStyle = 'rgba(' + p.rgb + ',1)'; g.lineWidth = sw; path(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1.2; path(); g.stroke();
      }
      // the beaker, in its own frame: pivot on the spout's tip
      g.translate(sx + off * 150, sy - off * 70);
      g.rotate(ang);
      g.translate(-PV_TIP[0], -PV_TIP[1]);
      glassBack(g, PV);
      // its liquid: level in the stage's frame
      g.save();
      innerPath(g, PV, PV.y + PV.ry);
      g.clip();
      var lp = function (lx, ly) {   // a point of the beaker → the stage's y
        var c = Math.cos(ang), s2 = Math.sin(ang);
        return sy - off * 70 + (lx - PV_TIP[0]) * s2 + (ly - PV_TIP[1]) * c;
      };
      // while it pours, the liquid stands level with the spout (tipping further empties it); after, a little is left
      var level = p.flowing ? sy + 3 : p.started ? lp(PV.cx, PV.fl - 7) : lp(PV.cx, PV.y + PV.h * 0.38);
      g.setTransform(world);
      g.globalAlpha = Math.min(1, p.k * 1.6);
      g.fillStyle = 'rgba(' + p.rgb + ',' + (p.rgb === LIQ.thinner ? 0.75 : 0.6) + ')';
      g.fillRect(sx - 120 + off * 150, level, 300, 200);
      g.strokeStyle = ink(0.35); g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(sx - 120 + off * 150, level); g.lineTo(sx + 180 + off * 150, level); g.stroke();
      g.restore();
      glassFront(g, PV, { ticks: true });
      g.restore();
    });
  }

  /* A steel scoopula, side on: a long flat handle and a half-round scoop at the end, holding a little heap of crystals
     that empties as it tips (one crystal leaves the heap each time one falls). */
  function drawSpatula(g, st, di) {
    var s = st.extras.spatula;
    if (!s || s.k <= 0.01) return;
    var salt = DEMOS[di].key === 'salt', D = isDark();
    var off = 1 - s.k;
    g.save();
    g.globalAlpha = Math.min(1, s.k * 1.5);
    g.translate(SCOOP_X + off * 190, 42 - off * 60);
    g.rotate(lerp(-0.1, -0.58, s.tip));
    g.scale(1.25, 1.25);
    g.lineJoin = 'round';
    var steel = g.createLinearGradient(0, -6, 0, 12);
    steel.addColorStop(0, D ? '#dfe4ec' : '#fbfcfd');
    steel.addColorStop(0.45, D ? '#9aa3b4' : '#cdd3dd');
    steel.addColorStop(1, D ? '#5d6576' : '#8a93a5');
    // handle: a flat bar from the scoop back off the stage, with a shine along it
    g.fillStyle = steel; g.strokeStyle = ink(0.85); g.lineWidth = 1.7;
    g.beginPath();
    g.moveTo(40, -1); g.quadraticCurveTo(50, -3.6, 64, -3.6); g.lineTo(300, -3.6); g.lineTo(300, 3.6); g.lineTo(64, 3.6);
    g.quadraticCurveTo(52, 3.6, 42, 8); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,' + (D ? 0.55 : 0.95) + ')'; g.lineWidth = 1.3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(68, -1.5); g.lineTo(296, -1.5); g.stroke();
    // the scoop: straight rim on top, rounded underneath
    g.fillStyle = steel; g.strokeStyle = ink(0.85); g.lineWidth = 1.7;
    g.beginPath();
    g.moveTo(-3, -1); g.lineTo(46, -1); g.bezierCurveTo(48, 9, 40, 13, 30, 13); g.lineTo(8, 13); g.bezierCurveTo(-1, 13, -5, 7, -3, -1);
    g.closePath(); g.fill(); g.stroke();
    // inside of the scoop, seen over its near rim
    g.fillStyle = D ? 'rgba(20,24,32,0.55)' : 'rgba(70,80,98,0.32)';
    g.beginPath(); g.ellipse(21.5, -1, 24, 3.2, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = ink(0.7); g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,' + (D ? 0.4 : 0.85) + ')'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(4, 9.5); g.quadraticCurveTo(18, 11.5, 34, 9.5); g.stroke();
    // the heap still on it
    var R = rng(salt ? 3 : 4), shown = s.left;
    for (var i = 0; i < s.n; i++) {
      var hx = 6 + R() * 32, hy = -2 - (1 - Math.abs(hx - 22) / 18) * 7 * R() - 1, sz = 4.5 + R() * 2, rt = R() * 3;
      if (i < shown) crystal(g, salt, hx, hy, sz, rt);
    }
    g.restore();
  }

  function drawRod(g, st) {
    var r = st.extras.rod;
    if (!r || r.k <= 0.01) return;
    var u = (r.t - 3.6) * 4.2;
    var xb = 400 + Math.sin(u) * 70, yb = YB - 26 - Math.cos(u) * 6;
    g.save();
    g.globalAlpha = r.k;
    g.lineCap = 'round';
    g.strokeStyle = ink(0.75); g.lineWidth = 9;
    g.beginPath(); g.moveTo(xb + 70, 10); g.lineTo(xb, yb); g.stroke();
    g.strokeStyle = isDark() ? 'rgba(205,220,240,0.95)' : 'rgba(232,240,248,1)'; g.lineWidth = 5.5;
    g.stroke();
    g.restore();
  }

  function drawSpots(g, st, hover, pulse) {
    st.spots.forEach(function (s) {
      if (!s.on) return;
      var hot = hover === s.key;
      g.save();
      g.fillStyle = paper(0.55);
      g.strokeStyle = ink(0.9); g.lineWidth = hot ? 3 : 2.2;
      g.beginPath(); g.arc(s.x, s.y, 15, 0, Math.PI * 2); g.fill(); g.stroke();
      g.strokeStyle = ink(0.35 * (1 - pulse)); g.lineWidth = 2;
      g.beginPath(); g.arc(s.x, s.y, 15 + pulse * 9, 0, Math.PI * 2); g.stroke();
      // a plus inside: zoom in here
      g.strokeStyle = ink(0.9); g.lineWidth = 2.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(s.x - 6, s.y); g.lineTo(s.x + 6, s.y); g.moveTo(s.x, s.y - 6); g.lineTo(s.x, s.y + 6); g.stroke();
      // label outside the beaker, with a leader line
      g.font = '600 14px ' + FONT;
      var tw = g.measureText(s.label).width;
      var lx = s.side === 'l' ? BX - 26 - tw : BX + BW + 26;
      var ex = s.side === 'l' ? BX - 18 : BX + BW + 18;
      g.strokeStyle = ink(0.4); g.lineWidth = 1.4; g.setLineDash([2, 3]);
      g.beginPath(); g.moveTo(s.side === 'l' ? s.x - 16 : s.x + 16, s.y); g.lineTo(ex, s.y); g.stroke();
      g.setLineDash([]);
      g.fillStyle = hot ? ink(1) : ink(0.85);
      g.textBaseline = 'middle';
      g.fillText(s.label, lx, s.y);
      g.restore();
    });
  }

  function drawMacro(g, di, t, opt) {
    var st = macroState(di, t);
    drawBench(g);
    glassBack(g, BK);
    drawLiquids(g, st);
    g.save(); interior(g); g.clip(); drawCrystals(g, st, di); g.restore();
    glassFront(g, BK);
    drawCrystalsAboveLiquid(g, st, di);
    drawPour(g, st);
    drawSpatula(g, st, di);
    drawRod(g, st);
    if (!opt || !opt.noSpots) drawSpots(g, st, opt && opt.hover, opt && opt.pulse || 0);
    return st;
  }
  // crystals still falling above the rim are drawn outside the beaker's clip
  function drawCrystalsAboveLiquid(g, st, di) {
    var above = { crystals: st.crystals.filter(function (c) { return c.y < BY + 4; }) };
    if (above.crystals.length) drawCrystals(g, above, di);
  }

  var perfStart = Date.now();
  function performanceNow() { return (global.performance && global.performance.now) ? global.performance.now() : Date.now() - perfStart; }

  /* ==========================================================================================
     Zoomed drawing
     ========================================================================================== */
  function spriteCache() { return {}; }

  function create(opts) {
    var canvas = opts.canvas, ctx = canvas.getContext('2d');
    var onChange = opts.onChange || function () {};
    refreshTheme();
    var dpr = 1, view = { s: 1, ox: 0, oy: 0 }, cssW = 0, cssH = 0;
    var sprites = spriteCache();
    var demo = 0, clock = 0, running = false, raf = 0, last = 0;
    var zoom = null;   // { key, scene, S, p (0..1), dir, spot }
    var hover = null, lastState = null, frozen = false;
    var reduced = prefersReduced();

    function resize() {
      var r = canvas.getBoundingClientRect();
      cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      var s = Math.min(cssW / W, cssH / H);
      view = { s: s, ox: (cssW - W * s) / 2, oy: (cssH - H * s) / 2 };
      sprites = spriteCache();
    }

    /* atom and halo sprites, drawn once per size at the current pixel scale */
    function atomSprite(el, r, behind) {
      var px = view.s * dpr;
      var key = el + '|' + r.toFixed(1) + '|' + (behind ? 1 : 0) + '|' + T.rim;
      var sp = sprites[key];
      if (sp) return sp;
      var size = Math.ceil((r * 2 + 4) * px);
      var c = global.document.createElement('canvas');
      c.width = c.height = size;
      var g = c.getContext('2d');
      g.scale(px, px);
      var cx = r + 2, cy = r + 2, col = ATOM_COL[el] || ATOM_COL.C;
      var gr = g.createRadialGradient(cx - r * 0.38, cy - r * 0.42, r * 0.06, cx, cy, r);
      gr.addColorStop(0, col[0]); gr.addColorStop(0.7, col[1]); gr.addColorStop(1, T.rim);
      g.globalAlpha = behind ? 0.9 : 1;
      g.fillStyle = gr;
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      if (!behind) {
        g.fillStyle = 'rgba(255,255,255,' + (T.gloss || 0.18) + ')';
        g.beginPath(); g.ellipse(cx - r * 0.36, cy - r * 0.44, r * 0.26, r * 0.16, -0.6, 0, Math.PI * 2); g.fill();
      }
      sp = { c: c, half: r + 2 };
      sprites[key] = sp;
      return sp;
    }
    function haloSprite(rgb, a, R) {
      var px = view.s * dpr;
      var key = 'h|' + rgb + '|' + a.toFixed(2) + '|' + R.toFixed(1);
      var sp = sprites[key];
      if (sp) return sp;
      var size = Math.ceil(R * 2 * px) + 2;
      var c = global.document.createElement('canvas');
      c.width = c.height = size;
      var g = c.getContext('2d');
      g.scale(px, px);
      var gr = g.createRadialGradient(R, R, 0, R, R, R);
      gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')');
      gr.addColorStop(0.55, 'rgba(' + rgb + ',' + a * 0.6 + ')');
      gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, R * 2, R * 2);
      sp = { c: c, half: R };
      sprites[key] = sp;
      return sp;
    }
    function blit(sp, x, y) { ctx.drawImage(sp.c, x - sp.half, y - sp.half, sp.half * 2, sp.half * 2); }

    function paintBg() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (T.paintBg) T.paintBg(ctx, cssW, cssH);
      else { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cssW, cssH); }
    }
    function toView() { ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.ox, dpr * view.oy); }

    /* ---------- zoomed scene ---------- */
    function chooseExamples(S) {
      var spec = S.spec, br = S.bridges;
      spec.tags.forEach(function (tg) {
        var kind = tg[0], ax = tg[1], ay = tg[2];
        var cur = S.examples[kind];
        var list = br.filter(function (b) { return b.kind === kind; });
        if (cur) {
          var still = list.filter(function (b) { return b.key === cur.key; })[0];
          if (still && still.gap < BR * 0.8 && onStage(still)) { S.examples[kind] = still; return; }
        }
        var bestB = null, bestD = Infinity;
        list.forEach(function (b) {
          if (!onStage(b)) return;
          var mx = (b.A.wx[b.ai] + b.B.wx[b.bi]) / 2, my = (b.A.wy[b.ai] + b.B.wy[b.bi]) / 2;
          // near the tag, but not under it
          var d = Math.abs(Math.hypot(mx - ax, my - ay) - 120);
          if (Math.abs(mx - ax) < 110 && Math.abs(my - ay) < 26) d += 1000;
          if (spec.layers && mx < 250 && Math.abs(my - BOUND) < 36) d += 1000;
          // prefer the scene's own story: glycerin's H-bonds, I₂ in the thinner, the I₂ in the water
          var pref = spec.tagPrefer && kind === 'hbond' && (b.A.kind === spec.tagPrefer || b.B.kind === spec.tagPrefer);
          var pref2 = spec.ldfPrefer && kind === 'ldf' && (b.A.kind === spec.ldfPrefer || b.B.kind === spec.ldfPrefer);
          var pref3 = spec.focus && (b.A.kind === spec.focus || b.B.kind === spec.focus);
          if (pref || pref2 || pref3) d -= 400;
          if (d < bestD) { bestD = d; bestB = b; }
        });
        S.examples[kind] = bestB;
      });
    }
    function onStage(b) {
      var mx = (b.A.wx[b.ai] + b.B.wx[b.bi]) / 2, my = (b.A.wy[b.ai] + b.B.wy[b.bi]) / 2;
      return mx > 40 && mx < W - 40 && my > 40 && my < H - 40;
    }

    function drawScene(S) {
      var spec = S.spec;
      (spec.wash || []).forEach(function (w) {
        var r = w[0];
        ctx.fillStyle = 'rgba(' + w[1] + ',' + w[2] * (isDark() ? 1.6 : 1) + ')';
        ctx.fillRect(Math.max(r.x0, 0), Math.max(r.y0, 0), Math.min(r.x1, W) - Math.max(r.x0, 0), Math.min(r.y1, H) - Math.max(r.y0, 0));
      });
      chooseExamples(S);
      // temporary and induced charges on the named examples
      var tint = {};   // mol id → atom index → rgb
      var flick = Math.floor(S.t / 1.6) % 2;
      Object.keys(S.examples).forEach(function (k) {
        var b = S.examples[k];
        if (!b) return;
        if (k === 'ldf') {
          setT(tint, b.A, b.ai, flick ? POS_RGB : NEG_RGB);
          setT(tint, b.B, b.bi, flick ? NEG_RGB : POS_RGB);
        } else if (k === 'dipind') {
          var pol = b.A.g.atoms[b.ai].q ? [b.A, b.ai] : [b.B, b.bi], np = b.A.g.atoms[b.ai].q ? [b.B, b.bi] : [b.A, b.ai];
          var q = pol[0].g.atoms[pol[1]].q;
          setT(tint, np[0], np[1], q > 0 ? NEG_RGB : POS_RGB);
          if (np[0].kind === 'i2') setT(tint, np[0], 1 - np[1], q > 0 ? POS_RGB : NEG_RGB);
        }
      });
      // halos: δ− yellow, δ+ red, nonpolar a soft neutral (or the tint it has right now)
      S.mols.forEach(function (m) {
        var A = m.g.atoms;
        for (var i = 0; i < A.length; i++) {
          var a = A[i];
          if (a.ion) continue;
          var t = tint[m.id] && tint[m.id][i];
          var rgb, al;
          if (t) { rgb = t; al = 0.5; }
          else if (a.q < 0) { rgb = NEG_RGB; al = (isDark() ? 0.4 : 0.32) * Math.min(1, -a.q / 0.7); }
          else if (a.q > 0) { rgb = POS_RGB; al = isDark() ? 0.3 : 0.2; }
          else { if (!a.phys) continue; rgb = NEU_RGB; al = isDark() ? 0.16 : 0.13; }
          blit(haloSprite(rgb, al, a.r + 9 * Z), m.wx[i], m.wy[i]);
        }
      });
      // atoms, back to front within each molecule
      S.mols.forEach(function (m) {
        var o = m.g.order;
        for (var k = 0; k < o.length; k++) {
          var i = o[k], a = m.g.atoms[i];
          blit(atomSprite(a.el, a.r, a.z < 0), m.wx[i], m.wy[i]);
        }
      });
      // ion labels: symbol + charge
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      S.mols.forEach(function (m) {
        var a = m.g.atoms[0];
        if (!a.ion) return;
        ctx.font = '700 ' + Math.round(a.r * 0.78) + 'px ' + FONT;
        ctx.fillStyle = '#1d2433';
        ctx.fillText(a.ion, m.x, m.y + 0.5);
      });
      drawBridges(S);
      drawExamples(S);
      drawLayerNames(S);
    }
    function setT(tint, m, i, rgb) { (tint[m.id] = tint[m.id] || {})[i] = rgb; }

    function ends(b) {
      var a = b.A.g.atoms[b.ai], c = b.B.g.atoms[b.bi];
      var x1 = b.A.wx[b.ai], y1 = b.A.wy[b.ai], x2 = b.B.wx[b.bi], y2 = b.B.wy[b.bi];
      var d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      var ra = a.pr - 1, rb = c.pr - 1;
      if (d < ra + rb + 4) { var mid = (ra + d - rb) / 2; ra = mid - 2; rb = d - mid - 2; }
      return { x1: x1 + ux * ra, y1: y1 + uy * ra, x2: x2 - ux * rb, y2: y2 - uy * rb, mx: (x1 + ux * ra + x2 - ux * rb) / 2, my: (y1 + uy * ra + y2 - uy * rb) / 2 };
    }
    var STYLE = {
      iondip: { w: 3.2, a: 0.95 },
      hbond: { w: 2.7, a: 0.85 },
      dipind: { w: 2.2, a: 0.6 },
      ldf: { w: 1.8, a: 0.42 },
    };
    function drawBridges(S) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.setLineDash([0.5, 4.6]);
      S.bridges.forEach(function (b) {
        var st = STYLE[b.kind], e = ends(b);
        ctx.lineWidth = st.w;
        ctx.strokeStyle = 'rgba(' + T.inkRgb + ',' + st.a * (0.35 + 0.65 * b.s) + ')';
        ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(e.x2, e.y2); ctx.stroke();
      });
      ctx.restore();
    }

    function pill(x, y, text, fill, txt, size) {
      ctx.font = '700 ' + size + 'px ' + FONT;
      var w = ctx.measureText(text).width + size * 0.8, h = size + 6, r = h / 2;
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + r, y - h / 2);
      ctx.arcTo(x + w / 2, y - h / 2, x + w / 2, y + h / 2, r);
      ctx.arcTo(x + w / 2, y + h / 2, x - w / 2, y + h / 2, r);
      ctx.arcTo(x - w / 2, y + h / 2, x - w / 2, y - h / 2, r);
      ctx.arcTo(x - w / 2, y - h / 2, x + w / 2, y - h / 2, r);
      ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
      ctx.lineWidth = 1.4; ctx.strokeStyle = ink(0.9); ctx.stroke();
      ctx.fillStyle = txt; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y + 0.5);
      return { w: w, h: h };
    }
    // a δ pill beside an atom: outward from its own molecule's centre, turned toward the side of the bridge
    // (n: the bridge's upper normal), so it never sits between two atoms of one molecule
    function delta(m, i, sign, n) {
      var a = m.g.atoms[i];
      var ox = m.wx[i] - m.x, oy = m.wy[i] - m.y, ol = Math.hypot(ox, oy);
      var dx = n.x, dy = n.y;
      if (ol > 4) { dx = ox / ol + n.x * 0.6; dy = oy / ol + n.y * 0.6; var dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl; }
      var x = m.wx[i] + dx * (a.r + 4), y = m.wy[i] + dy * (a.r + 4);
      pill(x, y, sign > 0 ? 'δ+' : 'δ−', sign > 0 ? POS : NEG, sign > 0 ? '#ffffff' : '#1d2433', 11);
    }

    function drawExamples(S) {
      var flick = Math.floor(S.t / 1.6) % 2;
      S.spec.tags.forEach(function (tg) {
        var kind = tg[0], b = S.examples[kind];
        if (!b) return;
        var e = ends(b);
        // the named bridge: drawn bolder, with a leader line to its tag
        ctx.save();
        ctx.lineCap = 'round';
        ctx.setLineDash([0.5, 4.6]);
        ctx.lineWidth = STYLE[kind].w + 2.4;
        ctx.strokeStyle = ink(1);
        ctx.shadowColor = 'rgba(' + T.pullGlowRgb + ',0.95)'; ctx.shadowBlur = 6;
        ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(e.x2, e.y2); ctx.stroke();
        ctx.restore();
        var tx = tg[1], ty = tg[2];
        ctx.save();
        ctx.strokeStyle = ink(0.7); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(e.mx, e.my); ctx.stroke();
        ctx.fillStyle = ink(0.9);
        ctx.beginPath(); ctx.arc(e.mx, e.my, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // partial charges on the two ends, on the upper side of the bridge
        var a = b.A.g.atoms[b.ai], c = b.B.g.atoms[b.bi];
        var bl = Math.hypot(e.x2 - e.x1, e.y2 - e.y1) || 1;
        var n = { x: -(e.y2 - e.y1) / bl, y: (e.x2 - e.x1) / bl };
        if (n.y > 0 || (n.y === 0 && n.x > 0)) { n.x = -n.x; n.y = -n.y; }
        if (kind === 'hbond' || kind === 'iondip') {
          if (!a.ion) delta(b.A, b.ai, a.q, n);
          if (!c.ion) delta(b.B, b.bi, c.q, n);
        } else if (kind === 'dipind') {
          var polA = !!a.q;
          var pm = polA ? b.A : b.B, pi = polA ? b.ai : b.bi, nm = polA ? b.B : b.A, ni = polA ? b.bi : b.ai;
          var q = pm.g.atoms[pi].q;
          delta(pm, pi, q, n);
          delta(nm, ni, -q, n);
          if (nm.kind === 'i2') delta(nm, 1 - ni, q, n);
        } else if (kind === 'ldf') {
          delta(b.A, b.ai, flick ? 1 : -1, n);
          delta(b.B, b.bi, flick ? -1 : 1, n);
        }
        ctx.save();
        pill(tx, ty, TAG_TEXT[kind], paper(0.96), T.text || '#1d2433', 15);
        ctx.restore();
      });
    }

    function drawLayerNames(S) {
      var L = S.spec.layers;
      if (!L) return;
      ctx.save();
      ctx.font = '600 14px ' + FONT;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      [[L[0], BOUND - 16], [L[1], BOUND + 18]].forEach(function (p) {
        var w = ctx.measureText(p[0]).width;
        ctx.fillStyle = paper(0.85);
        ctx.fillRect(10, p[1] - 11, w + 16, 22);
        ctx.fillStyle = ink(0.85);
        ctx.fillText(p[0], 18, p[1]);
      });
      ctx.strokeStyle = ink(0.35); ctx.lineWidth = 1.2; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(10, BOUND); ctx.lineTo(230, BOUND); ctx.stroke();
      ctx.restore();
    }

    // a small copy of the beaker in the corner of a zoomed view, with the spot ringed: where we are
    function drawInset(spot) {
      var x = 14, y = 14, w = 108, h = 132;
      ctx.save();
      ctx.fillStyle = paper(0.94);
      ctx.strokeStyle = ink(0.85); ctx.lineWidth = 2;
      roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
      roundRect(x, y, w, h, 12); ctx.clip();
      var k = 0.3;
      ctx.translate(x + w / 2 - 400 * k, y + 8 - (BY - 30) * k);
      ctx.scale(k, k);
      drawMacro(ctx, demo, clock, { noSpots: true });
      ctx.strokeStyle = ink(1); ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(spot.x, spot.y, 26, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }

    /* ---------- frame ---------- */
    function frame(now) {
      raf = 0;
      if (!running) return;
      var dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      if (zoom) {
        zoom.p = clamp(zoom.p + dt / (reduced ? 0.01 : 0.7) * zoom.dir, 0, 1);
        if (zoom.p > 0.15) advance(zoom.S, dt);
        if (zoom.dir < 0 && zoom.p <= 0) { zoom = null; emit(); }
      } else if (!frozen) {
        clock += dt;
      }
      draw();
      raf = global.requestAnimationFrame(frame);
    }

    function draw() {
      paintBg();
      toView();
      var pulse = (performanceNow() / 1400) % 1;
      if (!zoom || zoom.p < 1) {
        ctx.save();
        if (zoom) {
          var e = ease(zoom.p), sc = 1 + e * 7;
          ctx.translate(lerp(zoom.spot.x, W / 2, e), lerp(zoom.spot.y, H / 2, e));
          ctx.scale(sc, sc);
          ctx.translate(-zoom.spot.x, -zoom.spot.y);
        }
        lastState = drawMacro(ctx, demo, clock, { hover: zoom ? null : hover, pulse: pulse, noSpots: !!zoom });
        ctx.restore();
      }
      if (zoom && zoom.p > 0) {
        var k = ease(zoom.p);
        ctx.save();
        var cx = lerp(zoom.spot.x, W / 2, k), cy = lerp(zoom.spot.y, H / 2, k);
        var rad = lerp(15, Math.hypot(W, H) * 0.6, k);
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.clip();
        if (T.paintBg) { ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); T.paintBg(ctx, cssW, cssH); ctx.restore(); }
        drawScene(zoom.S);
        if (zoom.S.spec.inset !== false) drawInset(zoom.spot);
        ctx.restore();
        if (k < 1) {
          ctx.save();
          ctx.strokeStyle = ink(0.8); ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
      }
    }

    /* ---------- input ---------- */
    function toLogical(ev) {
      var r = canvas.getBoundingClientRect();
      return { x: (ev.clientX - r.left - view.ox) / view.s, y: (ev.clientY - r.top - view.oy) / view.s };
    }
    function spotAt(p) {
      if (zoom || !lastState) return null;
      var hit = null;
      lastState.spots.forEach(function (s) {
        if (!s.on) return;
        if (Math.hypot(p.x - s.x, p.y - s.y) < 24) hit = s;
        // the label is a target too
        var lx0 = s.side === 'l' ? 0 : BX + BW + 10, lx1 = s.side === 'l' ? BX - 10 : W;
        if (p.x > lx0 && p.x < lx1 && Math.abs(p.y - s.y) < 13) hit = s;
      });
      return hit;
    }
    canvas.addEventListener('pointermove', function (ev) {
      var s = spotAt(toLogical(ev));
      hover = s ? s.key : null;
      canvas.style.cursor = s ? 'pointer' : 'default';
    });
    canvas.addEventListener('pointerleave', function () { hover = null; });
    canvas.addEventListener('click', function (ev) {
      var s = spotAt(toLogical(ev));
      if (s) zoomTo(s.key);
    });

    /* ---------- API ---------- */
    function emit() { onChange(info()); }
    function info() {
      var st = lastState || macroState(demo, clock);
      return {
        demo: demo,
        d: DEMOS[demo],
        zoom: zoom && zoom.dir > 0 ? zoom.key : null,
        spots: st.spots.map(function (s) { return { key: s.key, label: s.label, on: s.on }; }),
      };
    }
    var seedN = 1;
    function zoomTo(key) {
      var st = macroState(demo, clock);
      var spot = st.spots.filter(function (s) { return s.key === key; })[0];
      if (!spot || !spot.on) return;
      zoom = { key: key, spot: spot, S: buildScene(spot.scene, 1000 + seedN++), p: 0, dir: 1 };
      emit();
    }
    function zoomOut() {
      if (!zoom) return;
      zoom.dir = -1;
      emit();
    }
    function setDemo(i) {
      demo = clamp(i | 0, 0, DEMOS.length - 1);
      clock = 0; zoom = null;
      lastState = macroState(demo, clock);
      emit();
    }
    function start() {
      if (running) return;
      running = true; last = 0;
      resize();
      raf = global.requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (raf) global.cancelAnimationFrame(raf);
      raf = 0;
    }

    global.addEventListener('resize', function () { if (running) resize(); });
    global.addEventListener('themechange', function () { refreshTheme(); sprites = spriteCache(); });

    // spots turn on as the demo plays: tell the page when the set changes
    var lastSig = '';
    setInterval(function () {
      if (!running) return;
      var sig = demo + '|' + (lastState ? lastState.spots.map(function (s) { return s.on ? 1 : 0; }).join('') : '');
      if (sig !== lastSig) { lastSig = sig; emit(); }
    }, 250);

    lastState = macroState(demo, clock);
    return {
      setDemo: setDemo,
      replay: function () { setDemo(demo); },
      zoomTo: zoomTo,
      zoomOut: zoomOut,
      start: start,
      stop: stop,
      info: info,
      // dev checks: jump the clock, skip transitions
      _seek: function (t) { clock = t; lastState = macroState(demo, clock); emit(); },
      _freeze: function (on) { frozen = !!on; },
      _settle: function (sec) { if (zoom) { zoom.p = 1; for (var i = 0; i < sec * 60; i++) advance(zoom.S, STEP); } },
      _scene: function () { return zoom && zoom.S; },
    };
  }

  global.ImfMixLab = {
    create: create,
    DEMOS: DEMOS,
    SCENES: SCENES,
    _build: buildScene,
    _drawMacro: function (g, di, t) { if (!T) refreshTheme(); return drawMacro(g, di, t, { pulse: 0 }); },
    _advance: advance,
  };
})(window);
