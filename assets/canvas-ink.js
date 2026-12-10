/* Canvas colours that follow the light / dark theme (teacher, 2026-12-08: every Guide has a dark mode).
   For drawing code first written for a white stage (Equilibrium, ICE Tables, Solubility). Load it before the
   drawing files; on a page without assets/theme.js it always answers with the light colours.

   What changes in dark mode: ink (labels, outlines, axes, arrows) turns near-white, the dim grey lightens, and
   the white or pale panels a drawing paints on its canvas turn into dark panels. Model-kit atoms, ion colours,
   solid colours and solution colours never change: they carry chemistry, and they read on the dark stage.

     CanvasInk.dark()      true in dark mode
     CanvasInk.ink()       '#1d2433' → '#e8ecf6'
     CanvasInk.dim()       '#5b6474' → '#aeb5c4'
     CanvasInk.accent()    '#4152d9' → '#8f9bff'
     CanvasInk.inkA(a)     ink at alpha a: 'rgba(29,36,51,a)' → 'rgba(232,236,246,a)'
     CanvasInk.card()      a white panel drawn on the canvas → the dark stage
     CanvasInk.pale(hex)   a pale panel tint (#eef0f5, #f3f6fb, …) → a dark panel with the same hue
     CanvasInk.onText()    text on an ink fill: white → the dark stage
     CanvasInk.watch(fn)   run fn now and after every theme switch, before the redraw (refresh cached colours)

   After a switch it fires a resize on window, which every Guide already answers by redrawing its canvases. */
(function (global) {
  'use strict';
  var root = global.document.documentElement;
  var watchers = [];
  function dark() { return root.getAttribute('data-theme') === 'dark'; }

  function rgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  function hex(c) { return '#' + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); }

  var CI = {
    dark: dark,
    ink: function () { return dark() ? '#e8ecf6' : '#1d2433'; },
    dim: function () { return dark() ? '#aeb5c4' : '#5b6474'; },
    accent: function () { return dark() ? '#8f9bff' : '#4152d9'; },
    inkA: function (a) { return (dark() ? 'rgba(232,236,246,' : 'rgba(29,36,51,') + a + ')'; },
    card: function () { return dark() ? '#121829' : '#ffffff'; },
    onText: function () { return dark() ? '#0b1020' : '#ffffff'; },
    /* A pale tint keeps its hue and becomes a dark panel: the lighter the tint, the darker the panel */
    pale: function (c) {
      if (!dark()) return c;
      var v = rgb(c), base = [18, 24, 41];   // #121829, the card colour
      // how far the tint is from white, per channel, carried over onto the dark card (a faint wash of its hue)
      return hex(base.map(function (b, i) { return b + (255 - v[i]) * -0.35 + (v[i] - Math.min.apply(null, v)) * 0.5; }));
    },
    watch: function (fn) { watchers.push(fn); fn(); }
  };

  global.addEventListener('themechange', function () {
    watchers.forEach(function (fn) { fn(); });
    try { global.dispatchEvent(new Event('resize')); } catch (e) { /* old browser */ }
  });

  global.CanvasInk = CI;
})(window);
