/**
 * Intro to Equilibrium - the "lava lamp" look, shared by the Guide beat "Speeding up one direction"
 * (eq-exchange.js) and the Rates Sandbox (rate-sandbox.js).
 *
 *   Two liquid blobs (reactants left, products right) and the orbs that cross between them. The blobs are
 *   metaballs drawn by a WebGL 2 shader on one offscreen canvas, then copied onto the page's 2D canvas, so the
 *   picture follows the page's own canvas size, dark mode and Presentation view. Without WebGL 2 it falls back
 *   to plain shaded circles.
 *
 *     EqLava.body(balls, cx, cy, r, t, side, still)   push a blob body (a core and five drifting lobes)
 *     EqLava.orb(balls, o, pathPt, R, travR)          push one orb on its way; returns [x, y, colourT]
 *     EqLava.render(ctx, canvas, w, h, balls, colA, colB, fallback)
 *                                                     draw the balls; fallback() draws plain circles instead
 *     EqLava.mixRGB(colA, colB, t)                    the orb colour part way across (as the shader mixes it)
 *     EqLava.ball(ctx, x, y, r, col)                  a plain shaded circle (for the fallback)
 *
 *   A ball is [x, y, r, w], logical units. w packs the colour and the softness: w = colour (0 = colA,
 *   1 = colB, < 1) + 2 × round(soft × 50). Soft balls (blob bodies, orbs still inside a blob) get a
 *   flat-topped falloff, so nothing inside a blob leaves a pit or a nub; sharp balls are true spheres.
 */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function smooth(e0, e1, x) { var t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
  function hexRGB(h) {
    return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  }
  function mixRGB(colA, colB, t) {
    var A = hexRGB(colA), B = hexRGB(colB), lift = 0.16 * Math.sin(Math.PI * t);   // as the shader: no muddy middle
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
    this.gl = gl; this.canvas = c; this.arr = new Float32Array(MAXB * 4); this.ok = true;
  }
  // balls in logical units; scale = device px per logical unit
  GLLayer.prototype.render = function (balls, W, H, scale, colA, colB) {
    var gl = this.gl, c = this.canvas, u = this.u, n = Math.min(balls.length, MAXB);
    var cw = Math.max(1, Math.round(W * scale)), ch = Math.max(1, Math.round(H * scale));
    if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    gl.viewport(0, 0, cw, ch);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (var i = 0; i < n; i++) {
      var b = balls[i];
      this.arr[i * 4] = b[0] * scale; this.arr[i * 4 + 1] = b[1] * scale; this.arr[i * 4 + 2] = b[2] * scale; this.arr[i * 4 + 3] = b[3];
    }
    gl.uniform3fv(u.uCA, hexRGB(colA)); gl.uniform3fv(u.uCB, hexRGB(colB));
    gl.uniform2f(u.uRes, cw, ch);
    gl.uniform1f(u.uPx, scale);
    gl.uniform4fv(u.uB, this.arr);
    gl.uniform1i(u.uN, n);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return c;
  };
  var layer = null;   // one offscreen WebGL context for the whole page
  function getLayer() { if (!layer) layer = new GLLayer(); return layer; }

  /* ---------- pieces of the picture ---------- */
  // A blob body: a core and five drifting lobes, all soft. still = true holds the lobes in place (a solid).
  function body(balls, cx, cy, rc, t, side, still) {
    var wv = side + 100, T = still ? 0 : t;
    balls.push([cx, cy, rc * 0.98, wv]);
    for (var k = 0; k < 5; k++) {
      var ang = k * 1.2566 + 0.55 * Math.sin(T * 0.31 + k * 1.7 + side * 2) + T * (side ? -0.09 : 0.11);
      var dd = rc * 0.58 * (1 + 0.22 * Math.sin(T * 0.71 + k * 2.1 + side * 3));
      var lr = rc * 0.36 * (1 + 0.2 * Math.sin(T * 0.93 + k * 1.3 + side));
      balls.push([cx + Math.cos(ang) * dd, cy + Math.sin(ang) * dd, lr, wv]);
    }
  }
  // One orb: buds off inside its source blob, follows the path, finishes inside the destination.
  // o = { from: 0|1, p: 0…1, sx, sy, ex, ey } (start and end offsets as fractions of the blob radius)
  function orb(balls, o, pathPt, R, travR) {
    var p = o.p, pe = 0.35 * p + 0.65 * (0.5 - 0.5 * Math.cos(Math.PI * p));
    var src = o.from, dst = 1 - src, a = pathPt(src, pe);
    var inS = 1 - smooth(0, 0.22, pe), inD = smooth(0.78, 1, pe);
    var x = a[0] + o.sx * R[src] * inS + o.ex * R[dst] * inD;
    var y = a[1] + o.sy * R[src] * inS + o.ey * R[dst] * inD;
    var c = smooth(0.18, 0.92, pe), tc = src === 0 ? c : 1 - c;
    var soft = Math.max(1 - smooth(0.04, 0.26, pe), smooth(0.74, 0.96, pe));   // soft while inside a blob
    balls.push([x, y, travR, Math.min(tc, 0.999) + 2 * Math.round(soft * 50)]);
    return [x, y, tc];
  }
  function ball(ctx, x, y, r, col) {
    var g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.06, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, col); g.addColorStop(1, 'rgba(40,48,66,0.55)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Draw the balls onto a 2D canvas whose logical size is w × h. Returns false if it had to fall back.
  function render(ctx, canvas, w, h, balls, colA, colB, fallback) {
    var L = getLayer();
    if (!L.ok) { if (fallback) fallback(); return false; }
    var img = L.render(balls, w, h, canvas.width / w, colA, colB);
    ctx.drawImage(img, 0, 0, w, h);
    return true;
  }

  global.EqLava = { MAXB: MAXB, body: body, orb: orb, render: render, mixRGB: mixRGB, ball: ball, smooth: smooth, clamp: clamp };
})(window);
