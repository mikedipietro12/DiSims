/* Dev contact sheet for the Guide 3 lab scenes (StDraw3.yieldLab, purity, marble), which take a spec as well as f. Run:
   .claude/scripts/run-page.sh "chemistry-11h/stoichiometry/dev/run.html?page=excess-limiting.html&test=d3-sheet.js&scene=yieldLab&f=0,1,2,3" --shot out.png 1780x1200
   Add &theme=dark for the dark palette, &zoom=2 to draw each picture bigger. Each picture is labelled with its f. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const name = q.get('scene') || 'yieldLab', z = +(q.get('zoom') || 2), t = +(q.get('t') || 2.5);
  const fs = (q.get('f') || '0,1,2,3').split(',').map(Number);
  const SPEC = {
    yieldLab: { theo: 6.80, actual: 6.12, theoText: '6.80 g', actualText: '6.12 g', pct: '90.0%' },
    purity: { sample: 50, sampleText: '50.0 g', pure: 42.09, pureText: '42.1 g CaCO₃', otherText: '7.9 g other', gasText: '18.5 g CO₂', pct: '84.2%' },
    marble: { start: 162.40, end: 159.70, answers: [['A', '6.82 g CaCl₂'], ['B', '3.86 g CaCO₃'], ['C', '61.4% CO₂']] }
  };
  function run() {
    const D3 = window.StDraw3, draw = D3[name], W = draw.w, H = draw.h;
    if (q.get('theme') === 'dark') document.documentElement.dataset.theme = 'dark';
    document.body.innerHTML = '';
    document.body.style.cssText = 'margin:0;padding:8px;display:grid;grid-template-columns:repeat(2,' + W * z + 'px);gap:8px;background:#888';
    fs.forEach(f => {
      const fig = document.createElement('figure'); fig.style.cssText = 'margin:0;font:12px sans-serif;color:#fff';
      const cv = document.createElement('canvas'); cv.width = W * z * 2; cv.height = H * z * 2; cv.style.cssText = 'width:' + W * z + 'px;height:' + H * z + 'px;display:block';
      const g = cv.getContext('2d'); g.setTransform(2 * z, 0, 0, 2 * z, 0, 0);
      draw(g, W, H, SPEC[name], f, t);
      fig.appendChild(cv); fig.insertAdjacentHTML('beforeend', '<figcaption>f = ' + f + '</figcaption>');
      document.body.appendChild(fig);
    });
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(run, 400));
})();
