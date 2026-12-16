/* IMF Sandbox: the way into the hidden solubility lab (teacher, 2026-12-15).
 *
 * Everything on the Sandbox shakes, then sinks to the bottom of the screen and dissolves, the way the salt crystals
 * do in the lab beaker; then the lab fades in. sandbox.html runs window.imfDissolve(done) when the hidden square is
 * clicked, and done() swaps the pages.
 *
 * How: each word, each boxed control (pickers, nav pills, the stage) and each frame (the nav tray, the line under
 * the top nav) is copied onto a fixed layer at the same spot, and the real page is hidden under it. The copies
 * fall with the crystals' maths from mix-lab.js (a quick drop that settles into a steady sink, a sway and a slow
 * spin), shrink and fade where they land, and shed specks that drift up as they go. Everything is a pure function
 * of time, so a frame can be held for a screenshot.
 *
 * Dev: sandbox.html?dissolve=2.4 plays it on load and holds it at 2.4 s.
 */
(function () {
  var BLOCK = { CANVAS: 1, SELECT: 1, IMG: 1, SVG: 1, VIDEO: 1, BUTTON: 1, INPUT: 1, TEXTAREA: 1 };
  var running = false;

  // seeded so a held frame (?dissolve=) looks the same each time
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function ease(x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); }

  function clear(c) {
    return !c || c === 'transparent' || /,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
  }
  function hasBox(cs) {
    if (!clear(cs.backgroundColor) || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none') return true;
    return ['Top', 'Right', 'Bottom', 'Left'].some(function (s) {
      return parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none' &&
        !clear(cs['border' + s + 'Color']);
    });
  }
  function onScreen(r) {
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  }

  function copyStyle(src, dst) {
    var cs = getComputedStyle(src);
    for (var i = 0; i < cs.length; i++) dst.style.setProperty(cs[i], cs.getPropertyValue(cs[i]));
    dst.style.transition = 'none';
    dst.style.animation = 'none';
  }
  function place(el, r) {
    var s = el.style;
    s.position = 'absolute';
    s.left = r.left + 'px'; s.top = r.top + 'px';
    s.width = r.width + 'px'; s.height = r.height + 'px';
    s.margin = '0'; s.boxSizing = 'border-box';
    s.transform = 'none'; s.transformOrigin = '50% 100%';
    s.willChange = 'transform, opacity';
  }

  // a control or a filled box with nothing but text in it: one piece, an exact copy
  function blockPiece(src, r) {
    var dst = src.cloneNode(true);
    var a = [src].concat([].slice.call(src.querySelectorAll('*')));
    var b = [dst].concat([].slice.call(dst.querySelectorAll('*')));
    a.forEach(function (s, i) {
      var d = b[i];
      copyStyle(s, d);
      d.removeAttribute('id');
      if (s.tagName === 'CANVAS') {
        try { d.getContext('2d').drawImage(s, 0, 0); } catch (e) { /* tainted or empty: leave blank */ }
      }
      if (s.tagName === 'SELECT') d.selectedIndex = s.selectedIndex;
    });
    place(dst, r);
    dst.style.display = getComputedStyle(src).display === 'inline' ? 'inline-block' : dst.style.display;
    return { el: dst, r: r, ink: getComputedStyle(src).color };
  }
  // a frame around other pieces (the nav tray, the line under the top nav): its box only, the contents fall apart
  function framePiece(src, r) {
    var dst = document.createElement('div');
    copyStyle(src, dst);
    place(dst, r);
    dst.style.display = 'block';
    dst.style.padding = '0';
    var cs = getComputedStyle(src);
    return { el: dst, r: r, ink: clear(cs.borderBottomColor) ? cs.color : cs.borderBottomColor };
  }
  function wordPiece(text, r, cs) {
    var d = document.createElement('span');
    d.textContent = text;
    ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontVariant', 'fontFeatureSettings', 'letterSpacing',
      'textTransform', 'color', 'textShadow'].forEach(function (k) { d.style[k] = cs[k]; });
    d.style.whiteSpace = 'pre';
    d.style.lineHeight = r.height + 'px';
    place(d, r);
    d.style.width = 'auto';
    return { el: d, r: r, ink: cs.color };
  }

  function words(node, cs, out) {
    var text = node.nodeValue, re = /\S+/g, m;
    while ((m = re.exec(text))) {
      var range = document.createRange();
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      var rects = range.getClientRects();
      if (rects.length === 1) {
        if (onScreen(rects[0])) out.push(wordPiece(m[0], rects[0], cs));
      } else {
        // a word broken across lines: one piece per letter
        for (var i = 0; i < m[0].length; i++) {
          range.setStart(node, m.index + i);
          range.setEnd(node, m.index + i + 1);
          var lr = range.getBoundingClientRect();
          if (onScreen(lr) && /\S/.test(m[0][i])) out.push(wordPiece(m[0][i], lr, cs));
        }
      }
    }
  }

  function collect(el, out) {
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;
    var r = el.getBoundingClientRect();
    if (cs.display !== 'contents' && !(r.width && r.height)) return;
    var tag = el.tagName.toUpperCase();
    var boxed = hasBox(cs);
    if (BLOCK[tag] || (boxed && (!el.children.length || cs.overflow !== 'visible'))) {
      if (onScreen(r)) out.push(blockPiece(el, r));
      return;
    }
    if (boxed && onScreen(r)) out.push(framePiece(el, r));
    [].forEach.call(el.childNodes, function (n) {
      if (n.nodeType === 3) { if (/\S/.test(n.nodeValue)) words(n, cs, out); }
      else if (n.nodeType === 1) collect(n, out);
    });
  }

  /* Timing per piece, all from one seed: shake from the start, let go between 0.75 and 1.55 s, fall, land, then
     dissolve. Fall: d(s) = vt·(s − τ(1 − e^(−s/τ))): a quick drop that settles into a steady sink. */
  var TAU = 0.4;
  function fallDist(p, s) { return p.vt * (s - TAU * (1 - Math.exp(-s / TAU))); }

  function plan(pieces, floor) {
    var R = rng(20261215);
    pieces.forEach(function (p) {
      var r = p.r, h = r.height;
      p.rel = 0.75 + R() * 0.8;
      p.vt = 420 + R() * 280;
      p.restDy = Math.max(floor - Math.min(h, 90) * (0.86 + R() * 0.14) - r.top, 30 + R() * 20);
      var lo = 0, hi = 12;
      for (var i = 0; i < 40; i++) { var mid = (lo + hi) / 2; if (fallDist(p, mid) < p.restDy) lo = mid; else hi = mid; }
      p.land = hi;
      // words tip and sway like the crystals; wide pieces (the nav tray, the pickers, the stage) hardly turn
      var big = Math.min(1, 40 / Math.max(h, r.width * 0.5));
      p.sway = (1.5 + R() * 2) * (0.3 + 0.7 * big);
      p.spin = (R() - 0.5) * 1.1 * big;
      p.ph = R() * 6.3;
      p.j = [R() * 6.3, R() * 6.3, R() * 6.3, R() * 6.3];
      p.dis0 = p.rel + p.land + 0.05 + R() * 0.3;
      p.disLen = 0.8 + R() * 0.5;

      // specks shed while it dissolves, along the part of it still on screen
      var top = r.top + p.restDy, bot = Math.min(top + h, floor + 4);
      var n = Math.max(4, Math.min(40, Math.round(Math.sqrt(r.width * Math.max(bot - top, 4)) / 4)));
      p.specks = [];
      for (var k = 0; k < n; k++) {
        p.specks.push({
          x: r.left + R() * r.width, y: bot - R() * (bot - top) * 0.9,
          b: p.dis0 + R() * p.disLen * 0.9, life: 0.7 + R() * 0.9,
          vx: (R() - 0.5) * 30, vy: -(15 + R() * 45), rad: 0.8 + R() * 1.6, ph: R() * 6.3,
        });
      }
    });
  }

  function draw(pieces, g, t) {
    var dpr = g.canvas.width / innerWidth;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, innerWidth, innerHeight);
    var ramp = ease(t / 0.9);
    pieces.forEach(function (p) {
      var s = t - p.rel;
      var A = 2.6 * ramp * (s > 0 ? Math.max(0, 1 - s / 0.35) : 1);
      var jx = A * (Math.sin(t * 53 + p.j[0]) + 0.5 * Math.sin(t * 89 + p.j[1]));
      var jy = A * 0.6 * Math.sin(t * 61 + p.j[2]);
      var jr = A * 0.01 * Math.sin(t * 47 + p.j[3]);
      var dx = 0, dy = 0, rot = 0;
      if (s > 0) {
        var sf = Math.min(s, p.land);
        dy = s >= p.land ? p.restDy : fallDist(p, sf);
        dx = Math.sin(sf * 5 + p.ph) * p.sway * Math.min(1, sf / 0.5);
        rot = p.spin * sf;
      }
      var k = 1 - ease((t - p.dis0) / p.disLen);
      var st = p.el.style;
      if (k <= 0.01) { if (st.display !== 'none') st.display = 'none'; }
      else {
        var e = (1 - k) * k * 4 * Math.sin(t * 71 + p.j[0]);
        st.transform = 'translate3d(' + (dx + jx + e).toFixed(2) + 'px,' + (dy + jy).toFixed(2) + 'px,0) rotate(' +
          (rot + jr).toFixed(4) + 'rad) scale(' + (0.35 + 0.65 * k).toFixed(3) + ')';
        st.opacity = k < 1 ? Math.pow(k, 1.2).toFixed(3) : '';
        st.filter = k < 1 ? 'blur(' + ((1 - k) * 2.5).toFixed(2) + 'px)' : '';
      }
      g.fillStyle = p.ink;
      p.specks.forEach(function (q) {
        var age = t - q.b;
        if (age < 0 || age > q.life) return;
        g.globalAlpha = 0.65 * (1 - age / q.life) * Math.min(1, age / 0.1);
        g.beginPath();
        g.arc(q.x + q.vx * age + Math.sin(age * 4 + q.ph) * 3, q.y + q.vy * age, q.rad, 0, Math.PI * 2);
        g.fill();
      });
    });
    g.globalAlpha = 1;
  }

  window.imfDissolve = function (done) {
    if (running) return;
    var main = document.getElementById('sandboxMain');
    var box = document.getElementById('mixLab');
    if (!main) { done(); return; }
    running = true;
    if (window.__imfStage) window.__imfStage.stop();

    var pieces = [];
    collect(main, pieces);

    var layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:fixed;inset:0;z-index:60;overflow:hidden;pointer-events:none;';
    var cv = document.createElement('canvas');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
    // big pieces at the back, so words that land in front of the stage stay in sight
    pieces.slice().sort(function (a, b) { return b.r.width * b.r.height - a.r.width * a.r.height; })
      .forEach(function (p) { layer.appendChild(p.el); });
    layer.appendChild(cv);
    document.body.appendChild(layer);
    main.style.visibility = 'hidden';

    plan(pieces, innerHeight - 4);
    var g = cv.getContext('2d');
    var swapAt = 0, endAt = 0;
    pieces.forEach(function (p) {
      swapAt = Math.max(swapAt, p.dis0 + p.disLen);
      p.specks.forEach(function (q) { endAt = Math.max(endAt, q.b + q.life); });
    });
    swapAt = Math.max(1, swapAt - 0.25);
    endAt = Math.max(endAt, swapAt);

    var hold = parseFloat(new URLSearchParams(location.search).get('dissolve'));
    if (hold >= 0) { draw(pieces, g, hold); return; }
    var t0 = performance.now(), swapped = false;
    function tick(now) {
      var t = (now - t0) / 1000;
      draw(pieces, g, t);
      if (!swapped && t >= swapAt) {
        swapped = true;
        done();
        main.style.visibility = '';
        if (box && box.animate) box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' });
      }
      if (t < endAt) requestAnimationFrame(tick);
      else { layer.remove(); running = false; }
    }
    requestAnimationFrame(tick);
  };

  // dev: ?dissolve=<seconds> plays it once the page and its fonts are ready
  if (/[?&]dissolve=/.test(location.search)) {
    window.addEventListener('load', function () {
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
        setTimeout(function () { document.getElementById('mixHit').click(); }, 300);
      });
    });
  }
})();
