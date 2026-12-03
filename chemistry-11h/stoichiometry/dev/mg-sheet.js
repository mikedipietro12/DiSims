/* Dev contact sheet for the solution stoichiometry reaction (StDraw2.mgAcid), which keeps its own state between frames,
   so it can't be drawn at a single f like sheet.js does. This runs it from the start at 60 frames a second: f is 0 until
   1 s, then moves to 1 as the stage does after Next step (1.6 s per step), and it captures the picture at each time in
   &at (seconds). Run:
   .claude/scripts/run-page.sh "chemistry-11h/stoichiometry/dev/run.html?page=solutions-dilutions.html&test=mg-sheet.js&at=0.5,2,4,7,11,16,22,30" --shot out.png 1560x1700
   Add &theme=dark for the dark palette, &crop=x,y,w,h to show one part of the picture, scaled up to the full width. Also prints when the ribbon is gone and when the last H₃O⁺ is used up. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const crop = q.get('crop') ? q.get('crop').split(',').map(Number) : null;
  const W = 760, H = +(q.get('h') || 414), at = (q.get('at') || '0.5,2,4,7,11,16,22,30').split(',').map(Number);
  function run() {
    const D2 = window.StDraw2;
    document.body.innerHTML = '';
    document.body.style.cssText = 'margin:0;padding:8px;display:grid;grid-template-columns:repeat(2,' + W + 'px);gap:8px;background:#888';
    const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const g = cv.getContext('2d');
    const log = [];
    let f = 0, next = 0, gone = null;
    for (let fr = 0, t = 0; next < at.length && t < 120; fr++, t = fr / 60) {
      if (t > 1) f = Math.min(1, f + 1 / 60 / 1.6);
      g.setTransform(2, 0, 0, 2, 0, 0);
      D2.mgAcid(g, W, H, f, t);
      const S = D2.mgState();
      if (gone == null && S.atoms.every(a => a.st === 'gone')) { gone = t; log.push('PASS ribbon gone at ' + t.toFixed(1) + ' s (H3O+ left: ' + window.AbDraw.tank.count(S.b, 'H3O') + ', Mg2+: ' + window.AbDraw.tank.count(S.b, 'Mg') + ', H2: ' + S.made + ')'); }
      if (t >= at[next] - 1e-9) {
        const fig = document.createElement('figure'); fig.style.cssText = 'margin:0;font:12px sans-serif;color:#fff';
        const c2 = document.createElement('canvas'); c2.width = W * 2; c2.height = H * 2; c2.style.cssText = 'width:' + W + 'px;height:' + H + 'px;display:block';
        if (crop) { c2.height = Math.round(W * 2 * crop[3] / crop[2]); c2.style.height = c2.height / 2 + 'px'; c2.getContext('2d').drawImage(cv, crop[0] * 2, crop[1] * 2, crop[2] * 2, crop[3] * 2, 0, 0, c2.width, c2.height); }
        else c2.getContext('2d').drawImage(cv, 0, 0);
        fig.appendChild(c2); fig.insertAdjacentHTML('beforeend', '<figcaption>t = ' + at[next] + ' s, f = ' + f.toFixed(2) + '</figcaption>');
        document.body.appendChild(fig); next++;
      }
    }
    if (gone == null) log.push('FAIL the ribbon is not gone by ' + at[at.length - 1] + ' s');
    const r = document.createElement('pre'); r.style.cssText = 'grid-column:1/-1;color:#fff;margin:0'; r.textContent = log.join('\n'); document.body.prepend(r);
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(run, 400));
})();
