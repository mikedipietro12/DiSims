/**
 * Intro to Equilibrium - Rates Sandbox (rate-sandbox.html).
 *
 *   The lava lamp from the Guide beat "Speeding up one direction" (eq-lava.js), as a sandbox. Students set up
 *   a generic reaction aA ⇌ bB in a settings pop-up (K_eq, ΔH, the state and coefficient of each side, the two
 *   colours), then change the equilibrium and watch the forward and reverse rates move apart and meet again.
 *
 * Changes (Hebden II.4, II.7): add or remove A or B (a little … a huge amount), temperature, volume, catalyst.
 * Colours: forward rate in the reactant's colour (solid), reverse in the product's colour (dashed), on the graph
 * and on the stage arrows.
 *
 * Model (not shown to students; no counts on the stage):
 *   rate_f = k_f × amount term of A,   rate_r = k_r × amount term of B
 *   amount term: (s) or (l) → a constant (adding or removing a pure solid or liquid changes no rate);
 *                (aq) → the amount; (g) → the amount × (1 / V)^coefficient, so a smaller volume raises the
 *                rate of the side with more gas moles more.
 *   k_f / k_r = √K_eq(T): the square root keeps both blobs on the stage across K_eq = 0.01 … 100.
 *   K_eq(T) = K_eq(298 K) × e^(−ΔH/R × (1/T − 1/298)), so a bigger ΔH gives a bigger shift for the same
 *   temperature change, and only temperature changes K_eq.
 *   Both k's grow with temperature; the endothermic direction grows more (Hebden: heat is a "reactant" there).
 *   A catalyst multiplies both k's by the same factor.
 *   Rates are shown as R0 × (rate / R0)^0.75 (graph, arrows and the amounts all follow the shown rates), which
 *   keeps the big jumps on the screen. Equal rates stay equal, so the equilibrium is the same.
 *
 * Exposes window.RateSandbox = { init }. Dev hook window.__rateSandbox (design-state DD-4).
 */
(function (global) {
  'use strict';

  var EL = global.EqLava, clamp = EL.clamp;
  var INK, DIM, CARD, HEAT, GRID;
  CanvasInk.watch(function () {
    var dk = CanvasInk.dark();
    INK = CanvasInk.ink(); DIM = CanvasInk.dim(); CARD = CanvasInk.card(); GRID = CanvasInk.inkA(0.14);
    HEAT = dk ? '#ff5a3c' : '#e0301e';    // heat is always red (AGENTS.md)
  });
  var FONT = '"IBM Plex Sans", Helvetica, sans-serif';

  var SWATCHES = [
    ['#3b7ddd', 'blue'], ['#dd4a3d', 'red'], ['#2f9e5b', 'green'], ['#8a55d6', 'purple'],
    ['#e8892b', 'orange'], ['#14918f', 'teal'], ['#e3b021', 'gold'], ['#8892a6', 'grey']
  ];
  var STATES = [['s', 'solid'], ['l', 'liquid'], ['aq', 'aqueous'], ['g', 'gas']];
  var DEFAULTS = { K: 1, dH: -40, a: 'g', an: 2, b: 'g', bn: 1, ac: 0, bc: 1 };

  /* ---------- model constants ---------- */
  var T0 = 298, TMIN = 273, TMAX = 373, RGAS = 8.314;
  var EB = 12000;       // J: how much both rates grow with temperature, before the ΔH part
  var CAT = 3;          // a catalyst multiplies both k's by this
  var START = 46;       // total amount when the reaction starts (blob sizes)
  var MAXTOT = 150, FLOOR = 0.3;
  // How much Add / Remove moves (the starting total is 46)
  var AMOUNTS = [[4, 'a little'], [10, 'some'], [20, 'a lot'], [35, 'a large amount'], [60, 'a huge amount']];
  var AREF = START / 2, SOLID_MIN = 2;
  var R0 = 1.25;        // shown rate each way at the start (orbs per second)
  var POW = 0.75;       // shown rate = R0 × (rate / R0)^POW
  var KAPPA = 8;        // how fast the amounts follow the rates
  var TRAVEL = 2.4, ORB_MAX = 9;
  var VOLS = [0.5, 1, 2];
  var HIST = 30;        // seconds on the graph

  // A swatch colour as text or a thin line on the stage: a little darker on white, a little lighter on the dark stage
  function inkOf(hex) {
    var c = [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }), dk = CanvasInk.dark();
    return 'rgb(' + c.map(function (v) { return Math.round(dk ? v + (255 - v) * 0.25 : v * 0.78); }).join(',') + ')';
  }
  function isPure(st) { return st === 's' || st === 'l'; }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ---------- the reaction ---------- */
  function Reaction(cfg) {
    var self = this;
    this.cfg = cfg;
    var kick = false, x, T, vi, cat, k0, time, hist, events, trav, acc, thr, heatDir, heatAt, lastEvAt, sampleAt, shown;

    function tau(t) { return (1 / T0 - 1 / t) / RGAS; }
    function ks(t, c, k) {
      var u = tau(t), dH = cfg.dH * 1000, q = Math.pow(cfg.K, 0.25), f = (c ? CAT : 1) * k;
      return [f * q * Math.exp(EB * u + Math.max(dH, 0) / 2 * u), f / q * Math.exp(EB * u + Math.max(-dH, 0) / 2 * u)];
    }
    function term(side, amt, v) {
      var st = side ? cfg.b : cfg.a, n = side ? cfg.bn : cfg.an;
      if (isPure(st)) return AREF * clamp((amt - SOLID_MIN) / 2, 0, 1);
      return st === 'g' ? amt * Math.pow(1 / v, n) : amt;
    }
    function trueRates(xs, t, v, c, k) {
      var kk = ks(t, c, k);
      return [kk[0] * term(0, xs[0], v), kk[1] * term(1, xs[1], v)];
    }
    function show(r) { return R0 * Math.pow(Math.max(r, 0) / R0, POW); }
    // The equilibrium split of a total amount (bisection: the forward rate grows as A grows, the reverse shrinks)
    function settle(total, t, v, c, k) {
      var lo = FLOOR, hi = total - FLOOR;
      function g(a) { var r = trueRates([a, total - a], t, v, c, k); return r[0] - r[1]; }
      if (g(lo) >= 0) return lo;
      if (g(hi) <= 0) return hi;
      for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (g(m) > 0) hi = m; else lo = m; }
      return (lo + hi) / 2;
    }

    this.reset = function () {
      T = T0; vi = 1; cat = false; time = 0;
      var a = settle(START, T0, 1, false, 1);
      x = [a, START - a];
      var r = trueRates(x, T0, 1, false, 1);
      k0 = R0 / Math.max(r[0], 1e-9);     // shown rates start at R0 each way
      hist = []; events = []; trav = []; acc = [rand(0, 0.5), rand(0.3, 0.8)]; thr = [1, 1];
      heatDir = 0; heatAt = -99; lastEvAt = {}; sampleAt = 0;
      shown = self.rates();
      // Start mid-exchange: each path already carries its share of orbs, in pairs
      var inFlight = Math.round(orbRate(shown[0]) * TRAVEL);
      for (var i = 0; i < inFlight; i++) { var p = (i + 0.5) / inFlight; spawn(0, TRAVEL).p = p; spawn(1, TRAVEL).p = p; }
      for (i = HIST * 10; i > 0; i--) hist.push({ t: -i * 0.1, f: shown[0], r: shown[1] });   // it has been at equilibrium all along
    };
    this.rates = function () { var r = trueRates(x, T, VOLS[vi], cat, k0); return [show(r[0]), show(r[1])]; };
    this.Keq = function (t) { return cfg.K * Math.exp(cfg.dH * 1000 * tau(t === undefined ? T : t)); };
    this.state = function () {
      return { x: x.slice(), T: T, V: VOLS[vi], vi: vi, cat: cat, time: time, rates: self.rates(), K: self.Keq(), inFlight: trav.length };
    };
    this.history = function () { return hist; };
    this.events = function () { return events; };
    this.time = function () { return time; };
    this.heat = function () { return { dir: heatDir, age: time - heatAt }; };
    this.orbs = function () { return trav; };

    function mark(key, label) {
      // one mark per change; a slider drag only marks once every 2 s
      if (lastEvAt[key] !== undefined && time - lastEvAt[key] < 2) return;
      lastEvAt[key] = time;
      events.push({ t: time, label: label });
    }
    // amt: how much Add / Remove moves (one of AMOUNTS); Remove can take a side down to almost nothing
    this.act = function (what, amt) {
      var tot = x[0] + x[1], d = amt || AMOUNTS[2][0];
      if (what === 'addA' && tot < MAXTOT) { x[0] += Math.min(d, MAXTOT - tot); mark('a' + time, 'add A'); }
      else if (what === 'remA' && x[0] > FLOOR + 0.2) { x[0] = Math.max(FLOOR, x[0] - d); mark('r' + time, 'remove A'); }
      else if (what === 'addB' && tot < MAXTOT) { x[1] += Math.min(d, MAXTOT - tot); mark('b' + time, 'add B'); }
      else if (what === 'remB' && x[1] > FLOOR + 0.2) { x[1] = Math.max(FLOOR, x[1] - d); mark('s' + time, 'remove B'); }
      else if (what === 'volDown' && vi > 0) { vi--; mark('v' + time, 'smaller V'); }
      else if (what === 'volUp' && vi < VOLS.length - 1) { vi++; mark('w' + time, 'larger V'); }
      else if (what === 'cat') { cat = !cat; mark('c' + time, cat ? 'catalyst' : 'no catalyst'); }
      else return false;
      kick = true;
      return true;
    };
    this.setT = function (t) {
      t = clamp(t, TMIN, TMAX);
      if (t === T) return;
      heatDir = t > T ? 1 : -1; heatAt = time; kick = true;
      mark(heatDir > 0 ? 'heat' : 'cool', heatDir > 0 ? 'heat' : 'cool');
      T = t;
    };

    /* orbs: decoration that follows the shown rates (the amounts follow the rates themselves).
       The two streams exaggerate the difference between the rates, so a change reads at a glance: the faster
       direction sends more orbs, bigger and quicker; the slower one thins out to a few small, slow orbs. */
    function streams(r) {
      var m = Math.max((r[0] + r[1]) / 2, 0.05);
      var base = clamp(R0 * Math.pow(m / R0, 0.75), 0.7, 4);      // both busier when both rates go up (catalyst, heat)
      return [0, 1].map(function (side) {
        var q = r[side] / m;                                    // 0 … 2; 1 = equal rates
        return { rate: clamp(base * Math.pow(q, 4), 0.1, ORB_MAX), size: clamp(1 + 0.8 * (q - 1), 0.6, 1.6),
          dur: clamp(TRAVEL / Math.pow(Math.max(q, 0.05), 0.35), 1.6, 3.6) };
      });
    }
    function orbRate(r) { return streams([r, r])[0].rate; }
    function spawn(side, dur, size) {
      var ea = rand(0, Math.PI * 2), er = Math.sqrt(Math.random()) * 0.2;
      var o = { from: side, p: 0, dur: dur, size: size || 1,
        sx: (side === 0 ? 0.3 : -0.3) + Math.cos(ea) * er, sy: (side === 0 ? -0.3 : 0.3) + Math.sin(ea) * er,
        ex: (side === 0 ? -0.25 : 0.25) + rand(-0.15, 0.15), ey: rand(-0.2, 0.2) };
      trav.push(o);
      return o;
    }

    this.step = function (dt) {
      time += dt;
      var v = VOLS[vi];
      // amounts: x_A falls at (shown forward − shown reverse) × KAPPA; small steps when the rates are steep
      var r = self.rates();
      var stiff = KAPPA * POW / Math.pow(Math.max((r[0] + r[1]) / (2 * R0), 1), 0.5) * ((isPure(cfg.a) ? 0 : r[0] / Math.max(x[0], FLOOR)) + (isPure(cfg.b) ? 0 : r[1] / Math.max(x[1], FLOOR)));
      var nSub = Math.min(400, Math.max(1, Math.ceil(dt * stiff / 0.4))), h = dt / nSub;
      for (var i = 0; i < nSub; i++) {
        var rr = trueRates(x, T, v, cat, k0), sf = show(rr[0]), sr = show(rr[1]);
        // Faster rates settle faster (a catalyst gets there sooner), but only by the square root, so even a big
        // temperature jump takes a few seconds to settle and the graph can show the two rates meeting
        var flow = KAPPA * (sf - sr) / Math.pow(Math.max((sf + sr) / (2 * R0), 1), 0.5) * h;
        flow = clamp(flow, -(x[1] - FLOOR), x[0] - FLOOR);
        x[0] -= flow; x[1] += flow;
      }
      r = self.rates();
      for (var sd = 0; sd < 2; sd++) shown[sd] += (r[sd] - shown[sd]) * Math.min(1, dt * 6);
      // orbs
      var sm = streams(r);
      if (kick) {   // the faster direction answers a change straight away
        kick = false;
        var fast = r[0] >= r[1] ? 0 : 1;
        if (Math.abs(r[0] - r[1]) > 0.02 * Math.max(r[0], r[1])) acc[fast] = Math.max(acc[fast], thr[fast]);
      }
      if (Math.abs(r[0] - r[1]) <= 0.02 * Math.max(r[0], r[1])) {
        // equal rates: one clock, so an orb leaves each blob at the same moment
        acc[0] += (sm[0].rate + sm[1].rate) / 2 * dt;
        if (acc[0] >= thr[0]) {
          acc[0] -= thr[0]; thr[0] = rand(0.88, 1.12);
          var dur = TRAVEL * rand(0.95, 1.05);
          if (x[0] > 0.6 && x[1] > 0.6 && trav.length < EL.MAXB - 14) { spawn(0, dur); spawn(1, dur); }
        }
        acc[1] = acc[0];
      } else {
        sm.forEach(function (o, side) {
          acc[side] += o.rate * dt;
          if (acc[side] >= thr[side]) {
            acc[side] -= thr[side]; thr[side] = rand(0.88, 1.12);
            if (x[side] > 0.6 && trav.length < EL.MAXB - 13) spawn(side, o.dur * rand(0.95, 1.05), o.size);
          }
        });
      }
      for (i = trav.length - 1; i >= 0; i--) { trav[i].p += dt / trav[i].dur; if (trav[i].p >= 1) trav.splice(i, 1); }
      // graph samples
      if (time - sampleAt >= 0.1) {
        sampleAt = time;
        hist.push({ t: time, f: r[0], r: r[1] });
        while (hist.length && hist[0].t < time - HIST - 1) hist.shift();
        while (events.length && events[0].t < time - HIST - 1) events.shift();
      }
    };
    this.shownRates = function () { return shown; };
    this.reset();
  }

  /* ---------- drawing ---------- */
  function fit(canvas, baseW, baseH) {
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var cw = canvas.clientWidth || 400, ch = canvas.clientHeight || 300;
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    }
    var k = Math.max(1, Math.min(cw / baseW, ch / baseH));
    var w = cw / k, h = ch / k, ctx = canvas.getContext('2d');
    ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
    ctx.fillStyle = CARD; ctx.fillRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h };
  }

  // A red heat wave with a small head, moving from (x1, y1) toward (x2, y2) (thermochemistry taste-directions.html)
  function heatWave(g, x1, y1, x2, y2, t, a, off, sc) {
    if (a <= 0) return;
    var n = 2, sp = 0.6, L = 30 * sc, A = 4 * sc, lam = 10 * sc;
    var dx = x2 - x1, dy = y2 - y1, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D, nx = -uy, ny = ux;
    for (var i = 0; i < n; i++) {
      var f = ((t * sp + i / n + off) % 1 + 1) % 1, cx = x1 + dx * f, cy = y1 + dy * f, al = a * Math.sin(Math.PI * f);
      if (al <= 0.02) continue;
      g.save(); g.globalAlpha *= al; g.strokeStyle = HEAT; g.lineWidth = 2.8 * sc; g.lineCap = 'round'; g.lineJoin = 'round';
      if (CanvasInk.dark()) { g.shadowColor = HEAT; g.shadowBlur = 6; }
      g.beginPath();
      for (var k = 0; k <= L; k++) {
        var wv = A * Math.sin((k / lam) * Math.PI * 2 - t * 9) * Math.pow(Math.sin(Math.PI * k / L), 0.5);
        var px = cx + ux * (k - L / 2) + nx * wv, py = cy + uy * (k - L / 2) + ny * wv;
        if (k) g.lineTo(px, py); else g.moveTo(px, py);
      }
      g.stroke();
      var hx = cx + ux * (L / 2 + 2), hy = cy + uy * (L / 2 + 2), hl = 7 * sc, hw = 5.5 * sc;
      g.beginPath(); g.moveTo(hx - ux * hl + nx * hw, hy - uy * hl + ny * hw); g.lineTo(hx, hy); g.lineTo(hx - ux * hl - nx * hw, hy - uy * hl - ny * hw); g.stroke();
      g.restore();
    }
  }

  function drawStage(canvas, rx) {
    var cfg = rx.cfg, st = rx.state(), f = fit(canvas, 560, 380), ctx = f.ctx, w = f.w, h = f.h;
    var S = Math.min(w / 560, h / 380), F = Math.max(S, 0.95), T = st.time;
    var colA = SWATCHES[cfg.ac][0], colB = SWATCHES[cfg.bc][0];
    var cy = h * 0.5, cx = [w * 0.27, w * 0.73], mx = w * 0.5;
    var R = [6.2 * S * Math.sqrt(Math.max(st.x[0], 0.05)), 6.2 * S * Math.sqrt(Math.max(st.x[1], 0.05))];
    var shown = rx.shownRates();

    // ⇌ with live half-arrows: each length follows its rate
    var my = 34 * F, base = 34 * F, per = 15 * F;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (var side = 0; side < 2; side++) {
      var len = clamp(base + per * Math.log(Math.max(shown[side], 0.01) / R0) / Math.LN2, 12 * F, w * 0.3);
      var yy = my + (side === 0 ? -5 : 5) * F, d2 = side === 0 ? 1 : -1;
      var xs = mx - d2 * len, xe = mx + d2 * len;
      ctx.strokeStyle = inkOf(side ? colB : colA); ctx.lineWidth = 2.8 * F;
      ctx.beginPath(); ctx.moveTo(xs, yy); ctx.lineTo(xe, yy); ctx.lineTo(xe - d2 * 9 * F, yy + (side === 0 ? -7 : 7) * F); ctx.stroke();
      ctx.fillStyle = inkOf(side ? colB : colA); ctx.font = '700 ' + Math.round(13 * F) + 'px ' + FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = side === 0 ? 'bottom' : 'top';
      ctx.fillText(side === 0 ? 'forward' : 'reverse', mx, yy + (side === 0 ? -10 : 10) * F);
    }

    // Blobs and orbs: forward arcs over the top, reverse under the bottom
    var arcH = h * 0.36;
    function pathPt(from, p) {
      var x0 = cx[from], x2 = cx[1 - from], ctrlY = from === 0 ? cy - arcH : cy + arcH, q = 1 - p;
      return [q * q * x0 + 2 * q * p * mx + p * p * x2, q * q * cy + 2 * q * p * ctrlY + p * p * cy];
    }
    var balls = [], travR = 9 * S;
    EL.body(balls, cx[0], cy, R[0], T, 0, cfg.a === 's');
    EL.body(balls, cx[1], cy, R[1], T, 1, cfg.b === 's');
    var orbs = rx.orbs().map(function (o) { return EL.orb(balls, o, pathPt, R, travR * o.size).concat(o.size); });
    EL.render(ctx, canvas, w, h, balls, colA, colB, function () {
      EL.ball(ctx, cx[0], cy, R[0] * 1.12, colA); EL.ball(ctx, cx[1], cy, R[1] * 1.12, colB);
      orbs.forEach(function (o) { EL.ball(ctx, o[0], o[1], travR * o[3], EL.mixRGB(colA, colB, o[2])); });
    });

    // Heat flows in toward the blobs while the temperature goes up, out of them while it goes down
    var hk = rx.heat();
    if (hk.dir && hk.age < 2.2) {
      var a = 1 - EL.smooth(1.2, 2.2, hk.age);
      var spots = [[0.04, 0.3, 0.15, 0.42], [0.04, 0.74, 0.15, 0.6], [0.96, 0.3, 0.85, 0.42], [0.96, 0.74, 0.85, 0.6]];
      spots.forEach(function (sp, i) {
        var p1 = [sp[0] * w, sp[1] * h], p2 = [sp[2] * w, sp[3] * h];
        if (hk.dir > 0) heatWave(ctx, p1[0], p1[1], p2[0], p2[1], T, a, i * 0.27, F);
        else heatWave(ctx, p2[0], p2[1], p1[0], p1[1], T, a, i * 0.27, F);
      });
    }

    // Names under the blobs
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    for (side = 0; side < 2; side++) {
      var ly = h - 14 * F;
      ctx.fillStyle = INK; ctx.font = '700 ' + Math.round(22 * F) + 'px ' + FONT;
      ctx.fillText(species(cfg, side, false), cx[side], ly - 18 * F);
      ctx.fillStyle = DIM; ctx.font = '600 ' + Math.round(13 * F) + 'px ' + FONT;
      ctx.fillText(side === 0 ? 'reactant' : 'product', cx[side], ly);
    }
  }

  function drawGraph(canvas, rx, scale) {
    var f = fit(canvas, 420, 200), ctx = f.ctx, w = f.w, h = f.h;
    var hist = rx.history(), now = rx.time(), padL = 14, padR = 92, padT = 22, padB = 22;
    var gx = padL, gw = w - padL - padR, gy = padT, gh = h - padT - padB;
    var t0 = now - HIST;
    var top = 0.1;
    hist.forEach(function (p) { if (p.t >= t0) top = Math.max(top, p.f, p.r); });
    scale.v += (top * 1.25 - scale.v) * (top * 1.25 > scale.v ? 0.35 : 0.04);   // grows at once, shrinks slowly
    var ym = scale.v;
    function X(t) { return gx + (t - t0) / HIST * gw; }
    function Y(v) { return gy + gh - v / ym * gh; }
    // axes
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(gx, gy - 6); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
    ctx.fillStyle = DIM; ctx.font = '600 11px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillText('rate', gx + 4, gy - 6);
    ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('time', gx + gw, gy + gh + 4);
    // change marks
    ctx.save(); ctx.beginPath(); ctx.rect(gx, 0, gw, h); ctx.clip();
    rx.events().forEach(function (e) {
      if (e.t < t0) return;
      var ex = X(e.t);
      ctx.strokeStyle = GRID; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(ex, gy); ctx.lineTo(ex, gy + gh); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = e.label === 'heat' || e.label === 'cool' ? HEAT : DIM;
      ctx.font = '600 11px ' + FONT; ctx.textBaseline = 'top';
      var right = ex + 3 + ctx.measureText(e.label).width > gx + gw;
      ctx.textAlign = right ? 'right' : 'left';
      ctx.fillText(e.label, right ? ex - 3 : ex + 3, gy + 2);
    });
    // lines: forward solid ink, reverse dashed tide (as in eq-charts.js)
    // forward in the reactant colour (solid), reverse in the product colour (dashed)
    var cf = inkOf(SWATCHES[rx.cfg.ac][0]), cr = inkOf(SWATCHES[rx.cfg.bc][0]);
    [['f', cf, []], ['r', cr, [8, 5]]].forEach(function (L) {
      ctx.strokeStyle = L[1]; ctx.lineWidth = 3; ctx.setLineDash(L[2]); ctx.lineJoin = 'round';
      ctx.beginPath();
      var started = false;
      hist.forEach(function (p) {
        if (p.t < t0 - 0.2) return;
        var px = X(p.t), py = Y(p[L[0]]);
        if (started) ctx.lineTo(px, py); else { ctx.moveTo(px, py); started = true; }
      });
      ctx.stroke(); ctx.setLineDash([]);
    });
    ctx.restore();
    // labels at the line ends
    var last = hist[hist.length - 1];
    if (last) {
      var yf = Y(last.f), yr = Y(last.r), gap = 15;
      if (Math.abs(yf - yr) < gap) { var mid = (yf + yr) / 2, up = last.f >= last.r; yf = mid + (up ? -gap / 2 : gap / 2); yr = mid + (up ? gap / 2 : -gap / 2); }
      ctx.font = '700 12px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = cf; ctx.fillText('→ forward', gx + gw + 6, clamp(yf, gy, gy + gh));
      ctx.fillStyle = cr; ctx.fillText('← reverse', gx + gw + 6, clamp(yr, gy, gy + gh));
    }
  }

  /* ---------- words ---------- */
  function species(cfg, side, coef) {
    var n = side ? cfg.bn : cfg.an, st = side ? cfg.b : cfg.a;
    return (coef && n > 1 ? n + ' ' : '') + (side ? 'B' : 'A') + '(' + st + ')';
  }
  // Hebden writes the heat term into the equation: exothermic on the product side, endothermic on the reactant side
  function equationHTML(cfg, dots) {
    var dot = function (side) { return dots ? '<span class="rs-dot" style="background:' + SWATCHES[side ? cfg.bc : cfg.ac][0] + '"></span>' : ''; };
    var heat = Math.abs(cfg.dH) + ' kJ';
    var L = dot(0) + species(cfg, 0, true), R = dot(1) + species(cfg, 1, true);
    if (cfg.dH > 0) L += ' + ' + heat;
    if (cfg.dH < 0) R += ' + ' + heat;
    return '<span class="rs-side-l">' + L + '</span> <span class="rs-arrow" aria-label="is in equilibrium with">⇌</span> <span class="rs-side-r">' + R + '</span>';
  }
  function fmtK(k) {
    if (k >= 1000 || k < 0.01) {
      var e = Math.floor(Math.log10(k)), m = k / Math.pow(10, e);
      if (m >= 9.95) { m = 1; e++; }
      var sup = String(e).replace('-', '⁻').replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]; });
      return m.toFixed(1) + ' × 10' + sup;
    }
    if (k >= 10) return String(Math.round(k));
    if (k >= 1) return k.toFixed(1);
    return k.toPrecision(2);
  }
  function fmtH(dH) { return 'ΔH = ' + (dH > 0 ? '+' : dH < 0 ? '−' : '') + Math.abs(dH) + ' kJ'; }
  /* Can this reaction be an equilibrium? (Hebden II.3) Two tendencies: minimum enthalpy favours the side with the
     heat term; maximum entropy favours the side with the most particles of the most random phase
     (gases >> solutions > liquids >> solids). They can't both favour the same side (user, 2026-12-16); a side
     that neither favours (equally random, or ΔH = 0) is fine.
     Returns null when the reaction is fine, or the message to show in the settings pop-up. */
  var RANDOM = { s: 0, l: 1, aq: 2, g: 3 };
  var FIX = ' To get an equilibrium, we need the two tendencies to oppose each other: change a state or a coefficient, or the sign of ΔH.';
  function problem(c) {
    if (isPure(c.a) && isPure(c.b)) return 'Pick (aq) or (g) for at least one side. With only solids and liquids, there is no equilibrium to watch.';
    var ent = RANDOM[c.a] !== RANDOM[c.b] ? (RANDOM[c.b] > RANDOM[c.a] ? 1 : 0) : c.an !== c.bn ? (c.bn > c.an ? 1 : 0) : -1;
    var enth = c.dH < 0 ? 1 : c.dH > 0 ? 0 : -1;
    if (ent === 1 && enth === 1) return 'This reaction goes to completion (100%). Both tendencies favour the products: the product side is more random (maximum entropy), and the heat term is on the product side (minimum enthalpy).' + FIX;
    if (ent === 0 && enth === 0) return 'This reaction won\'t occur. Both tendencies favour the reactants: the reactant side is more random (maximum entropy), and the heat term is on the reactant side (minimum enthalpy).' + FIX;
    return null;
  }
  function heatWord(dH) { return dH > 0 ? 'endothermic' : dH < 0 ? 'exothermic' : 'no heat term'; }

  /* ---------- settings in the address bar ---------- */
  function fromUrl() {
    var q = new URLSearchParams(global.location.search), c = {};
    Object.keys(DEFAULTS).forEach(function (k) { c[k] = DEFAULTS[k]; });
    var num = function (k, lo, hi) { var v = parseFloat(q.get(k)); if (isFinite(v)) c[k] = clamp(v, lo, hi); };
    num('K', 0.01, 100); num('dH', -200, 200); num('an', 1, 4); num('bn', 1, 4); num('ac', 0, SWATCHES.length - 1); num('bc', 0, SWATCHES.length - 1);
    c.dH = Math.round(c.dH / 10) * 10; c.an = Math.round(c.an); c.bn = Math.round(c.bn); c.ac = Math.round(c.ac); c.bc = Math.round(c.bc);
    ['a', 'b'].forEach(function (k) { var v = q.get(k); if (STATES.some(function (s) { return s[0] === v; })) c[k] = v; });
    if (c.ac === c.bc) c.bc = (c.ac + 1) % SWATCHES.length;
    if (problem(c)) Object.keys(DEFAULTS).forEach(function (k) { c[k] = DEFAULTS[k]; });   // a link that can't be an equilibrium starts from the defaults
    return c;
  }
  function toUrl(c) {
    var q = new URLSearchParams(global.location.search);
    Object.keys(DEFAULTS).forEach(function (k) { q.set(k, k === 'K' ? String(+c.K.toPrecision(3)) : String(c[k])); });
    try { global.history.replaceState(null, '', '?' + q.toString()); } catch (e) { /* file:// */ }
  }

  /* ---------- the page ---------- */
  function init() {
    var $ = function (id) { return document.getElementById(id); };
    var stage = $('rsStage'), graph = $('rsGraph'), dlg = $('rsDialog');
    var cfg = fromUrl(), draft = null, rx = null, running = true, gscale = { v: 2 }, started = false;

    /* settings pop-up */
    var sidesHost = $('rsSides');
    sidesHost.innerHTML = [0, 1].map(function (side) {
      var key = side ? 'b' : 'a', nm = side ? 'Product B' : 'Reactant A';
      return '<fieldset class="rs-side" data-side="' + side + '"><legend>' + nm + '</legend>' +
        '<span class="rs-sub" id="rsSt' + key + '">State</span>' +
        '<div class="seg rs-states" role="group" aria-labelledby="rsSt' + key + '">' +
        STATES.map(function (s) { return '<button type="button" class="btn" data-state="' + s[0] + '" aria-label="' + s[1] + '">(' + s[0] + ')</button>'; }).join('') +
        '</div>' +
        '<span class="rs-sub" id="rsCo' + key + '">Coefficient</span>' +
        '<div class="rs-coef" role="group" aria-labelledby="rsCo' + key + '">' +
        '<button type="button" class="btn" data-coef="-1" aria-label="One less">−</button><output aria-live="polite">1</output>' +
        '<button type="button" class="btn" data-coef="1" aria-label="One more">+</button></div>' +
        '<span class="rs-sub" id="rsCol' + key + '">Colour</span>' +
        '<div class="rs-swatches" role="group" aria-labelledby="rsCol' + key + '">' +
        SWATCHES.map(function (s, i) { return '<button type="button" class="rs-swatch" data-col="' + i + '" style="--sw:' + s[0] + '" aria-label="' + s[1] + '"></button>'; }).join('') +
        '</div></fieldset>';
    }).join('');

    function paintDialog() {
      var d = draft;
      $('rsK').value = Math.log10(d.K).toFixed(1);
      $('rsKOut').innerHTML = 'K<sub>eq</sub> = ' + fmtK(d.K);
      $('rsH').value = d.dH;
      $('rsHOut').textContent = fmtH(d.dH) + ' (' + heatWord(d.dH) + ')';
      $('rsPreview').innerHTML = equationHTML(d, true);
      sidesHost.querySelectorAll('.rs-side').forEach(function (fs) {
        var side = +fs.dataset.side, st = side ? d.b : d.a, n = side ? d.bn : d.an, col = side ? d.bc : d.ac, other = side ? d.ac : d.bc;
        fs.querySelectorAll('[data-state]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.state === st)); });
        fs.querySelector('.rs-coef output').textContent = n;
        fs.querySelector('[data-coef="-1"]').disabled = n <= 1;
        fs.querySelector('[data-coef="1"]').disabled = n >= 4;
        fs.querySelectorAll('[data-col]').forEach(function (b) {
          var i = +b.dataset.col;
          b.setAttribute('aria-pressed', String(i === col));
          b.disabled = i === other;
        });
      });
      var bad = problem(d);
      $('rsWarn').hidden = !bad;
      if (bad) $('rsWarn').textContent = bad;
      $('rsGo').disabled = bad;
    }
    $('rsK').addEventListener('input', function () { draft.K = Math.pow(10, +this.value); paintDialog(); });
    $('rsH').addEventListener('input', function () { draft.dH = +this.value; paintDialog(); });
    sidesHost.addEventListener('click', function (e) {
      var fs = e.target.closest('.rs-side'); if (!fs) return;
      var side = +fs.dataset.side, b;
      if ((b = e.target.closest('[data-state]'))) draft[side ? 'b' : 'a'] = b.dataset.state;
      else if ((b = e.target.closest('[data-coef]'))) { var k = side ? 'bn' : 'an'; draft[k] = clamp(draft[k] + (+b.dataset.coef), 1, 4); }
      else if ((b = e.target.closest('[data-col]'))) draft[side ? 'bc' : 'ac'] = +b.dataset.col;
      else return;
      paintDialog();
    });
    function openSettings() {
      draft = JSON.parse(JSON.stringify(cfg));
      $('rsGo').textContent = started ? 'Start over with these' : 'Start';
      $('rsCancel').hidden = !started;
      paintDialog();
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    }
    function closeSettings() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
    $('rsForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (problem(draft)) return;
      cfg = draft; toUrl(cfg); start(); closeSettings();
    });
    $('rsCancel').addEventListener('click', closeSettings);
    dlg.addEventListener('cancel', function (e) { if (!started) { e.preventDefault(); } });
    $('rsOpen').addEventListener('click', openSettings);

    /* the reaction */
    function start() {
      started = true;
      rx = new Reaction(cfg);
      gscale.v = 2;
      $('rsEqn').innerHTML = equationHTML(cfg, true);
      $('rsT').value = T0;
      $('lblA').textContent = 'Reactant ' + species(cfg, 0, false);
      $('lblB').textContent = 'Product ' + species(cfg, 1, false);
      stage.setAttribute('aria-label', 'Two blobs, reactant ' + species(cfg, 0, false) + ' on the left and product ' +
        species(cfg, 1, false) + ' on the right, trading orbs both ways.');
      paintControls(); setRunning(true);
    }
    function paintControls() {
      var st = rx.state();
      $('rsTOut').textContent = Math.round(st.T) + ' K (' + Math.round(st.T - 273) + ' °C)';
      $('rsKNow').innerHTML = 'K<sub>eq</sub> = ' + fmtK(st.K) + ' at ' + Math.round(st.T) + ' K';
      $('rsVol').textContent = ['half', 'normal', 'double'][st.vi];
      $('rsVolDown').disabled = st.vi === 0;
      $('rsVolUp').disabled = st.vi === VOLS.length - 1;
      $('rsCat').setAttribute('aria-pressed', String(st.cat));
      $('rsCat').textContent = st.cat ? 'Remove catalyst' : 'Add catalyst';
    }

    var lastSay = '', sayAt = 0;
    function say() {
      var r = rx.state().rates, d = r[0] - r[1], m = Math.max(r[0], r[1]);
      var msg = Math.abs(d) <= 0.03 * m ? 'The forward and reverse rates are equal.' :
        d > 0 ? 'The forward rate is faster than the reverse rate.' : 'The reverse rate is faster than the forward rate.';
      var now = performance.now();
      if (msg !== lastSay && now - sayAt > 2000) { lastSay = msg; sayAt = now; $('rsLive').textContent = msg; }
    }

    document.querySelector('.rs-controls').addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b || !rx) return;
      if (rx.act(b.dataset.act, AMOUNTS[+$('rsAmt').value][0])) { paintControls(); if (!running) draw(); }
    });
    function showAmt() { $('rsAmtOut').textContent = AMOUNTS[+$('rsAmt').value][1]; }
    $('rsAmt').addEventListener('input', showAmt); showAmt();
    $('rsT').addEventListener('input', function () { if (!rx) return; rx.setT(+this.value); paintControls(); if (!running) draw(); });
    function setRunning(on) {
      running = on;
      $('rsPause').textContent = on ? '❚❚ Pause' : '▶ Play';
      $('rsPause').setAttribute('aria-pressed', String(!on));
    }
    $('rsPause').addEventListener('click', function () { setRunning(!running); });
    $('rsReset').addEventListener('click', function () { if (rx) start(); });

    function draw() { if (!rx) return; drawStage(stage, rx); drawGraph(graph, rx, gscale); }
    var last = performance.now(), paintedAt = 0;
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (rx && running) { rx.step(dt); say(); }
      if (rx && now - paintedAt > 250) { paintedAt = now; paintControls(); }
      draw();
      global.requestAnimationFrame(frame);
    }
    global.addEventListener('resize', draw);

    // Dev hook for headless checks (remove before ship: design-state DD-4)
    global.__rateSandbox = {
      cfg: function () { return cfg; }, rx: function () { return rx; }, open: openSettings,
      start: function (c) { Object.keys(c || {}).forEach(function (k) { cfg[k] = c[k]; }); start(); closeSettings(); },
      run: function (sec) { for (var t = 0; t < sec; t += 1 / 60) rx.step(1 / 60); draw(); return rx.state(); }
    };

    start(); started = false;     // a picture behind the pop-up
    openSettings();
    global.requestAnimationFrame(frame);
  }

  global.RateSandbox = { init: init, Reaction: Reaction, fmtK: fmtK, problem: problem };
})(window);
