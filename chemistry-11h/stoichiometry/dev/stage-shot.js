/* Dev: opens one Guide section on its stage, presses Next step n times and lets the pictures settle, for a screenshot. Run:
   .claude/scripts/run-page.sh "chemistry-11h/stoichiometry/dev/run.html?page=excess-limiting.html&test=stage-shot.js&beat=p14-ex-yield&next=3" --shot out.png 1440x1000
   The stage is shown on its own (the rest of the page is hidden), so the screenshot doesn't depend on scrolling. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  function run() {
    const AB = window.__ab, sec = document.getElementById(q.get('beat') || 'p14-ex-yield'), n = +(q.get('next') || 0);
    AB.apply(sec, true);
    const cur = AB.cur(), st = cur.steps;
    if (st) { st.reset(); for (let i = 0; i < n; i++) st.next(); }
    if (cur.anim) cur.anim.f = cur.anim.target;
    // hide everything that isn't the stage or one of its ancestors (the stage keeps the page's styles)
    const stage = document.getElementById('stage');
    for (let e = stage; e && e !== document.body; e = e.parentElement) {
      [...e.parentElement.children].forEach(s => { if (s !== e && s.tagName !== 'SCRIPT') s.style.display = 'none'; });
      e.style.position = 'static'; e.style.top = 'auto'; e.style.transform = 'none';
    }
    stage.style.maxHeight = 'none'; stage.style.height = 'auto'; stage.style.width = (q.get('w') || 1000) + 'px';
    window.scrollTo(0, 0);
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(run, 600));
})();
