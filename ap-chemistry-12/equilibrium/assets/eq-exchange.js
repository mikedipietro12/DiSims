/**
 * Intro to Equilibrium - "Speed up one direction" (Guide beat #beat-exchange, between "When the rates meet"
 * and "Equilibrium is all around you"). Taste pass: rate-exchange-taste.html, look A "Lava lamp" (2026-12-16).
 *
 *   Two liquid blobs, reactants (blue, left) and products (red, right), swap orbs. Forward orbs arc over the
 *   top, reverse orbs under the bottom, like the two halves of ⇌, and each one shifts colour on the way.
 *   A slider under the picture sits on "Equal rates". Push it right to increase the forward rate (or left
 *   for the reverse); let go and it glides back to the middle, and the blobs hold their new sizes.
 *
 *   The blobs are metaballs drawn by a WebGL 2 shader on an offscreen canvas, then copied onto the Guide's
 *   picture canvas (2D), so the scene fits the same stage, Presentation view and dark mode as the others.
 *   Without WebGL 2 it falls back to plain shaded circles.
 *
 *   Counts: an orb counts toward the blob it is heading to from the moment it leaves. At equal rates one orb
 *   leaves each blob at the same moment, so the numbers never flicker, and they freeze the moment the slider
 *   is back on "Equal rates" (orbs still landing from a push are already counted).
 *
 * The blobs, orbs and shader live in eq-lava.js (shared with the Rates Sandbox); load it first.
 * Registers itself as EqScenes 'exchange'. Scene API as in eq-scenes.js, plus mount(el) for its own slider.
 */
(function (global) {
  'use strict';

  var U = global.EqPictures.util;
  var INK, DIM;
  CanvasInk.watch(function () { INK = U.INK; DIM = U.DIM; });

  var COL_A = '#3b7ddd', COL_B = '#dd4a3d';   // reactants blue, products red (user, 2026-12-16)

  /* ---------- model ---------- */
  var TOTAL = 46, START_A = 16;
  var R0 = 1.25;        // orbs per second each way at equal rates (about two out in the open on each path)
  var GAIN = 3.5;       // slider at the end: that rate × (1 + GAIN)
  var TRAVEL = 2.4;     // seconds per crossing
  var MIN_KEEP = 3;     // a blob never empties: there has to be something left to react
  var TAU = 1.5;        // glide back to the middle (s)
  var IDLE = 0.45;      // pause after letting go before the glide starts
  var EQ = 0.04;        // slider this close to the middle reads as equal rates

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function smooth(e0, e1, x) { var t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
  /* ---------- the scene ---------- */
  function exchange(canvas) {
    var n, trav, acc, thr, s, held, idle, rateVis, time, lastPush, pushed;
    var input = null, ends = null, mid = null;

    function reset() {
      n = [START_A, TOTAL - START_A];
      trav = []; acc = [rand(0, 0.5), rand(0.3, 0.8)]; thr = [rand(0.88, 1.12), rand(0.88, 1.12)];
      s = 0; held = false; idle = 99; rateVis = [R0, R0]; time = 0; lastPush = -99; pushed = false;
      vis = n.slice();
      // Start mid-exchange: each path already carries its steady share of orbs, in pairs
      var inFlight = Math.round(R0 * TRAVEL);
      for (var i = 0; i < inFlight; i++) {
        var dur = TRAVEL, p = (i + 0.5) / inFlight;
        spawn(0, dur).p = p; spawn(1, dur).p = p;
      }
      vis = n.slice();
      if (input) syncSlider();
    }
    var vis;

    function avail(side) { return clamp((n[side] - MIN_KEEP) / 3, 0, 1); }
    function rates() {
      return [R0 * (1 + GAIN * Math.max(s, 0) * avail(0)), R0 * (1 + GAIN * Math.max(-s, 0) * avail(1))];
    }
    function spawn(side, dur) {
      n[side]--;
      var ea = rand(0, Math.PI * 2), er = Math.sqrt(Math.random()) * 0.2;
      var t = { from: side, p: 0, dur: dur,
        sx: (side === 0 ? 0.3 : -0.3) + Math.cos(ea) * er, sy: (side === 0 ? -0.3 : 0.3) + Math.sin(ea) * er,
        ex: (side === 0 ? -0.25 : 0.25) + rand(-0.15, 0.15), ey: rand(-0.2, 0.2) };
      trav.push(t);
      return t;
    }
    function shown(side) {   // the count for a side: its blob plus the orbs on their way to it
      var c = n[side];
      for (var i = 0; i < trav.length; i++) if (trav[i].from !== side) c++;
      return c;
    }

    function update(dt) {
      time += dt;
      if (!held) {
        idle += dt;
        if (idle > IDLE && s !== 0) {
          var ds = s * dt / TAU + Math.sign(s) * 0.025 * dt;
          s = Math.abs(ds) >= Math.abs(s) ? 0 : s - ds;
        }
      }
      if (Math.abs(s) > EQ) { pushed = true; lastPush = time; }
      var r = rates();
      for (var side = 0; side < 2; side++) rateVis[side] += (r[side] - rateVis[side]) * Math.min(1, dt * 4);
      if (s === 0) {
        // Equal rates: one shared clock, so an orb leaves each blob at the same moment and both land together
        acc[0] += R0 * dt;
        if (acc[0] >= thr[0]) {
          acc[0] -= thr[0]; thr[0] = rand(0.88, 1.12);
          if (n[0] > MIN_KEEP && n[1] > MIN_KEEP) { var dur = TRAVEL * rand(0.95, 1.05); spawn(0, dur); spawn(1, dur); }
        }
        acc[1] = acc[0];
      } else {
        for (side = 0; side < 2; side++) {
          acc[side] += r[side] * dt;
          if (acc[side] >= thr[side]) {
            acc[side] -= thr[side]; thr[side] = rand(0.88, 1.12);
            if (n[side] > MIN_KEEP) spawn(side, TRAVEL * rand(0.95, 1.05));
          }
        }
      }
      for (var i = trav.length - 1; i >= 0; i--) {
        var t = trav[i];
        t.p += dt / t.dur;
        if (t.p >= 1) { n[1 - t.from]++; trav.splice(i, 1); }
      }
      for (side = 0; side < 2; side++) vis[side] += (n[side] - vis[side]) * Math.min(1, dt * 2.6);
      if (input) syncSlider();
    }

    function draw() {
      var f = U.fit(canvas), ctx = f.ctx, w = f.w, h = f.h;
      var S = Math.min(w / 520, h / 380), F = Math.max(S, 0.95);
      var cy = h * 0.52, cx = [w * 0.27, w * 0.73];
      var R = [7.2 * S * Math.sqrt(Math.max(vis[0], 0.5)), 7.2 * S * Math.sqrt(Math.max(vis[1], 0.5))];
      var T = time;

      // ⇌ with live half-arrows at the top: each length follows its rate
      var mx = w * 0.5, my = 40 * F, base = 34 * F, per = 15 * F;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var side = 0; side < 2; side++) {
        var len = clamp(base + per * (rateVis[side] - R0) / R0 * 1.4, 18 * F, w * 0.42);
        var yy = my + (side === 0 ? -5 : 5) * F, d2 = side === 0 ? 1 : -1;
        var xs = mx - d2 * len, xe = mx + d2 * len;
        ctx.strokeStyle = INK; ctx.lineWidth = 2.4 * F;
        ctx.beginPath(); ctx.moveTo(xs, yy); ctx.lineTo(xe, yy); ctx.lineTo(xe - d2 * 9 * F, yy + (side === 0 ? -7 : 7) * F); ctx.stroke();
        ctx.fillStyle = DIM; ctx.font = '600 ' + Math.round(13 * F) + 'px "IBM Plex Sans", Helvetica, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = side === 0 ? 'bottom' : 'top';
        ctx.fillText(side === 0 ? 'forward' : 'reverse', mx, yy + (side === 0 ? -10 : 10) * F);
      }

      // Paths: forward arcs over the top, reverse under the bottom
      var arcH = h * 0.36;
      function pathPt(from, p) {
        var x0 = cx[from], x2 = cx[1 - from], ctrlY = from === 0 ? cy - arcH : cy + arcH, q = 1 - p;
        return [q * q * x0 + 2 * q * p * mx + p * p * x2, q * q * cy + 2 * q * p * ctrlY + p * p * cy];
      }
      var balls = [], travR = 9.5 * S;
      for (side = 0; side < 2; side++) EqLava.body(balls, cx[side], cy, R[side], T, side, false);
      var orbs = trav.map(function (t) { return EqLava.orb(balls, t, pathPt, R, travR); });
      EqLava.render(ctx, canvas, w, h, balls, COL_A, COL_B, function () {
        // No WebGL 2: plain shaded circles
        for (side = 0; side < 2; side++) EqLava.ball(ctx, cx[side], cy, R[side] * 1.12, side ? COL_B : COL_A);
        orbs.forEach(function (o) { EqLava.ball(ctx, o[0], o[1], travR, EqLava.mixRGB(COL_A, COL_B, o[2])); });
      });

      // Amounts under each blob
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      for (side = 0; side < 2; side++) {
        var lx = cx[side], ly = h - 16 * F;
        ctx.fillStyle = INK; ctx.font = '700 ' + Math.round(26 * F) + 'px "Space Grotesk", Helvetica, sans-serif';
        ctx.fillText(String(shown(side)), lx, ly - 18 * F);
        ctx.fillStyle = DIM; ctx.font = '600 ' + Math.round(13 * F) + 'px "IBM Plex Sans", Helvetica, sans-serif';
        ctx.fillText(side === 0 ? 'reactants' : 'products', lx, ly);
      }
    }

    function describe() {
      var a = shown(0), b = shown(1), now = ' Now: ' + a + ' reactant orbs and ' + b + ' product orbs.';
      if (s > EQ) return 'Forward rate is faster: more orbs cross to the right than come back, so the products grow and the reactants shrink.' + now;
      if (s < -EQ) return 'Reverse rate is faster: more orbs cross to the left than go right, so the reactants grow and the products shrink.' + now;
      if (pushed && time - lastPush < 6) return 'The rates are equal again. Orbs still cross both ways, but the amounts have stopped changing at their new sizes.' + now;
      return 'Equal rates: for every orb that crosses to the right, one crosses back to the left, so neither blob changes size.' + now;
    }

    /* ---------- slider: springs back to "Equal rates" ---------- */
    function syncSlider() {
      var pct = 50 + s * 50;
      if (!held) input.value = Math.round(s * 100);
      input.style.setProperty('--lo', Math.min(50, pct) + '%');
      input.style.setProperty('--hi', Math.max(50, pct) + '%');
      ends[0].classList.toggle('on', s < -EQ);
      mid.classList.toggle('on', Math.abs(s) <= EQ);
      ends[1].classList.toggle('on', s > EQ);
      var vt = Math.abs(s) <= EQ ? 'Equal rates' : (s > 0 ? 'Forward rate increased' : 'Reverse rate increased');
      if (input.getAttribute('aria-valuetext') !== vt) input.setAttribute('aria-valuetext', vt);
    }
    function mount(el) {
      el.innerHTML =
        '<div class="rate-ctl">' +
        '  <span class="rate-mid" aria-hidden="true">Equal rates</span>' +
        '  <input type="range" min="-100" max="100" step="1" value="0" aria-label="Rate balance. The middle is equal rates. Right increases the forward rate, left increases the reverse rate. Goes back to the middle on its own.">' +
        '  <div class="rate-ends" aria-hidden="true"><span>← Increase reverse rate</span><span>Increase forward rate →</span></div>' +
        '</div>' +
        '<button type="button" class="btn" data-act="reset">Start over</button>';
      input = el.querySelector('input');
      ends = el.querySelectorAll('.rate-ends span');
      mid = el.querySelector('.rate-mid');
      function letGo() { if (held) { held = false; idle = 0; } }
      input.addEventListener('pointerdown', function () { held = true; });
      ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(function (ev) { input.addEventListener(ev, letGo); });
      global.addEventListener('pointerup', letGo);
      input.addEventListener('input', function () { s = input.value / 100; idle = 0; });
      syncSlider();
    }

    reset();
    return {
      controls: [],
      mount: mount,
      get: function () { return null; },
      set: function () {},
      action: function (k) { if (k === 'reset') reset(); },
      // dev / headless checks: push(v) holds the slider at v (−1 … 1); release() lets it glide back
      push: function (v) { s = clamp(v, -1, 1); held = true; if (input) input.value = Math.round(s * 100); },
      release: function () { held = false; idle = 0; },
      stats: function () { return { reactants: shown(0), products: shown(1), s: s, inFlight: trav.length }; },
      update: update, draw: draw, describe: describe,
    };
  }

  global.EqScenes.register('exchange', exchange);
})(window);
