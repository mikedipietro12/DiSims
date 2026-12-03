/* Dev contact sheet: draws one Guide 2 scene at several states, in place of the page, for a screenshot. Run:
   .claude/scripts/run-page.sh "chemistry-11h/stoichiometry/dev/run.html?page=solutions-dilutions.html&test=sheet.js&scene=makeSolution&h=340&f=0,1,1.3,1.7,2,2.5,3,4" --shot out.png 1600x2000
   Add &theme=dark for the dark palette. Each picture is labelled with its f.
   Or &beat=<section id>&next=<n> (no --shot) to print a section's lines after n presses of Next step. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const name = q.get('scene') || 'makeSolution', H = +(q.get('h') || 340), W = 760;
  const fs = (q.get('f') || '0,1,2,3,4').split(',').map(Number), t = +(q.get('t') || 2.5);
  // &beat=p13-mass&next=2: open that section on the page and press its Next step button n times, instead of a sheet
  // &beat=p13-mass&next=2: open that section and press Next step n times, then print its lines (as PASS lines, so
  // run-page.sh shows them). The page reveals sections as they scroll in, which a headless screenshot never does.
  function beat(id, n) {
    const AB = window.__ab, sec = document.getElementById(id);
    AB.apply(sec, true);
    const st = AB.cur().steps; if (st) { st.reset(); for (let i = 0; i < n; i++) st.next(); }
    const lines = [...document.querySelectorAll('#stage .ab-eqn, #stage .st-calc-q')].map(e => 'PASS ' + e.textContent.replace(/\s+/g, ' ').trim());
    const r = document.createElement('pre'); r.textContent = lines.join('\n'); document.body.prepend(r);
  }
  function run() {
    if (q.get('beat')) return beat(q.get('beat'), +(q.get('next') || 0));
    const draw = (window.StDraw2 || {})[name] || window.StDraw[name];
    document.body.innerHTML = '';
    document.body.style.cssText = 'margin:0;padding:8px;display:grid;grid-template-columns:repeat(2,' + W + 'px);gap:8px;background:#888';
    fs.forEach(f => {
      const fig = document.createElement('figure'); fig.style.cssText = 'margin:0;font:12px sans-serif;color:#fff';
      const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; cv.style.cssText = 'width:' + W + 'px;height:' + H + 'px;display:block';
      const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0);
      if (q.get('key')) draw(g, W, H, q.get('key'), f, t); else draw(g, W, H, f, t);   // &key=nacl: a scene with tabs
      fig.appendChild(cv); fig.insertAdjacentHTML('beforeend', '<figcaption>f = ' + f + '</figcaption>');
      document.body.appendChild(fig);
    });
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(run, 400));
})();
