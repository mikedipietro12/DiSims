/* Dev check: draws every Guide 2 scene at in-between states (f = 0, 0.05, … past the last step) and several times t,
   the way the frame loop does while a picture moves. A throw here stops the shared frame loop, which freezes every
   picture on the page. Run:
   .claude/scripts/run-page.sh "chemistry-11h/stoichiometry/dev/run.html?page=solutions-dilutions.html&test=anim-check.js" */
(function () {
  'use strict';
  const out = [];
  const ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  function run() {
    const D2 = window.StDraw2, D = window.StDraw;
    const cv = document.createElement('canvas'); cv.width = 1520; cv.height = 800; const g = cv.getContext('2d');
    const scenes = [
      ['concBeakers', (f, t) => D2.concBeakers(g, 760, 370, f, t), 3],
      ['makeSolution', (f, t) => D2.makeSolution(g, 760, 360, f, t), 4],
      ['dilution', (f, t) => D2.dilution(g, 760, 410, f, t), 7],
      ['hydration', (f, t) => D2.hydration(g, 760, 340, f, t), 3],
      ['mgAcid', (f, t) => D2.mgAcid(g, 760, 414, f, t), 1]
    ].concat(['nacl', 'sugar', 'hcl', 'acetic'].map(k => ['electrolytes ' + k, (f, t) => D2.electrolytes(g, 760, 400, k, f, t), 2]));
    scenes.forEach(([name, draw, max]) => {
      let err = null, at = null;
      for (let f = 0; f <= max + 1e-9 && !err; f += 0.05) for (const t of [0, 0.37, 2.5, 11.2]) {
        g.setTransform(2, 0, 0, 2, 0, 0);
        try { draw(f, t); } catch (e) { err = e; at = 'f=' + f.toFixed(2) + ' t=' + t; break; }
      }
      ok(!err, name + ': draws at every in-between state' + (err ? ' (' + at + ': ' + err.message + ' ' + (err.stack || '').split('\n')[1] + ')' : ''));
    });
    const r = document.createElement('pre'); r.textContent = out.join('\n'); document.body.prepend(r);
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(run, 200));
})();
