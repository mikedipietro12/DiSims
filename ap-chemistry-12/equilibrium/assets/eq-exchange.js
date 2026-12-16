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
  function hexRGB(h) {
    return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  }
  function mixRGB(t) {
    var A = hexRGB(COL_A), B = hexRGB(COL_B), lift = 0.16 * Math.sin(Math.PI * t);   // as the shader: no muddy middle
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(clamp(A[i] + (B[i] - A[i]) * t + lift, 0, 1) * 255); }).join(',') + ')';
  }

  /* ---------- WebGL metaballs ---------- */
  var MAXB = 64;
  var VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    '#version 300 es',
    'precision highp float;',
    'uniform vec2 uRes;uniform float uPx;uniform vec4 uB[' + MAXB + '];uniform int uN;uniform vec3 uCA,uCB;',
    'out vec4 o;',
    'void main(){',
    '  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);',
    '  float f=0.;vec2 g=vec2(0.);float tw=0.;',
    // w packs colour and softness: w = colour (0..1) + 2q, softness = q/50. Soft = flat-topped falloff with the
    // same edge (blob bodies, and orbs still inside a blob), so nothing inside a blob leaves a pit or a nub;
    // sharp = a true sphere (orbs out in the open).
    '  for(int i=0;i<' + MAXB + ';i++){ if(i>=uN) break; vec4 b=uB[i]; vec2 d=p-b.xy;',
    '    float r2=b.z*b.z; float q=floor(b.w*0.5); float soft=q/50.; float tc=b.w-2.*q;',
    '    float d2=dot(d,d)+1.+soft*0.6*r2; float k=1.+soft*0.6;',
    '    float c=k*r2/d2; f+=c; g+=-2.*k*r2*d/(d2*d2); tw+=c*tc; }',
    '  if(f<0.3){o=vec4(0.);return;}',
    '  float t=clamp(tw/f,0.,1.);',
    '  float dist=(f-1.)/clamp(length(g),1e-6,0.5);',          // ≈ device px inside the edge (for the edge only)
    '  float a=clamp(dist/uPx+0.5,0.,1.);',
    '  vec3 base=mix(uCA,uCB,t)+vec3(0.16)*sin(3.14159*t);',
    // Height from the field itself: h = sqrt(1 − 1/f) is an exact sphere for one ball and a smooth surface where
    // balls merge. Slope from the analytic gradient; light from the top left.
    '  float h=sqrt(clamp(1.-1./f,0.,1.));',
    '  vec2 dh=g/(2.*max(h,0.05)*f*f);',
    '  vec3 n=normalize(vec3(-dh*26.*uPx,1.));',
    '  vec3 L=normalize(vec3(-0.45,-0.6,0.8));',
    '  float di=max(dot(n,L),0.);',
    '  float sp=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),16.);',
    '  vec3 col=base*(0.5+0.6*di)+vec3(1.)*sp*0.32;',
    '  col=mix(col,base*0.72,smoothstep(1.8*uPx,0.,dist)*0.4);',
    '  o=vec4(col*a,a);',
    '}'
  ].join('\n');

  function GLLayer() {
    var c = document.createElement('canvas');
    var gl = null;
    try { gl = c.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true }); } catch (e) { gl = null; }
    this.ok = false;
    if (!gl) return;
    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    try {
      var pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pr); gl.useProgram(pr);
      var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    } catch (e) { return; }
    this.u = {};
    ['uRes', 'uPx', 'uB', 'uN', 'uCA', 'uCB'].forEach(function (k) { this.u[k] = gl.getUniformLocation(pr, k); }, this);
    gl.uniform3fv(this.u.uCA, hexRGB(COL_A)); gl.uniform3fv(this.u.uCB, hexRGB(COL_B));
    this.gl = gl; this.canvas = c; this.arr = new Float32Array(MAXB * 4); this.ok = true;
  }
  // balls in logical units; scale = device px per logical unit
  GLLayer.prototype.render = function (balls, W, H, scale) {
    var gl = this.gl, c = this.canvas, u = this.u, n = Math.min(balls.length, MAXB);
    var cw = Math.max(1, Math.round(W * scale)), ch = Math.max(1, Math.round(H * scale));
    if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    gl.viewport(0, 0, cw, ch);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (var i = 0; i < n; i++) {
      var b = balls[i];
      this.arr[i * 4] = b[0] * scale; this.arr[i * 4 + 1] = b[1] * scale; this.arr[i * 4 + 2] = b[2] * scale; this.arr[i * 4 + 3] = b[3];
    }
    gl.uniform2f(u.uRes, cw, ch);
    gl.uniform1f(u.uPx, scale);
    gl.uniform4fv(u.uB, this.arr);
    gl.uniform1i(u.uN, n);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return c;
  };
  var layer = null;   // one offscreen WebGL context, shared by every visit to the beat
  function getLayer() { if (!layer) layer = new GLLayer(); return layer; }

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
      // Blob bodies: a core and five drifting lobes, all soft
      for (side = 0; side < 2; side++) {
        var rc = R[side], wv = side + 100;
        balls.push([cx[side], cy, rc * 0.98, wv]);
        for (var k = 0; k < 5; k++) {
          var ang = k * 1.2566 + 0.55 * Math.sin(T * 0.31 + k * 1.7 + side * 2) + T * (side ? -0.09 : 0.11);
          var dd = rc * 0.58 * (1 + 0.22 * Math.sin(T * 0.71 + k * 2.1 + side * 3));
          var lr = rc * 0.36 * (1 + 0.2 * Math.sin(T * 0.93 + k * 1.3 + side));
          balls.push([cx[side] + Math.cos(ang) * dd, cy + Math.sin(ang) * dd, lr, wv]);
        }
      }
      // Orbs: bud off inside the source, follow the path, finish inside the destination
      var orbs = [];
      trav.forEach(function (t) {
        var p = t.p, pe = 0.35 * p + 0.65 * (0.5 - 0.5 * Math.cos(Math.PI * p));
        var src = t.from, dst = 1 - src, a = pathPt(src, pe);
        var inS = 1 - smooth(0, 0.22, pe), inD = smooth(0.78, 1, pe);
        var x = a[0] + t.sx * R[src] * inS + t.ex * R[dst] * inD;
        var y = a[1] + t.sy * R[src] * inS + t.ey * R[dst] * inD;
        var c = smooth(0.18, 0.92, pe), tc = src === 0 ? c : 1 - c;
        var soft = Math.max(1 - smooth(0.04, 0.26, pe), smooth(0.74, 0.96, pe));   // soft while inside a blob
        balls.push([x, y, travR, Math.min(tc, 0.999) + 2 * Math.round(soft * 50)]);
        orbs.push([x, y, tc]);
      });

      var L = getLayer();
      if (L.ok) {
        var scale = canvas.width / w;
        var img = L.render(balls, w, h, scale);
        ctx.drawImage(img, 0, 0, w, h);
      } else {
        // No WebGL 2: plain shaded circles
        for (side = 0; side < 2; side++) U.ball(ctx, cx[side], cy, R[side] * 1.12, side ? COL_B : COL_A);
        orbs.forEach(function (o) { U.ball(ctx, o[0], o[1], travR, mixRGB(o[2])); });
      }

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
