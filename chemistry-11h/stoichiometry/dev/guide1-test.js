/* Self-test for Guide 1 (moles-reactions.html). Run through dev/run.html?page=moles-reactions.html&test=guide1-test.js&selftest
   (.claude/scripts/run-page.sh prints the PASS / FAIL lines). Checks every answer on the page against the Data Booklet's
   one-decimal atomic masses, the answer checker (sig figs noted, never marked wrong), every section and tab, and that
   presentation view steps over the practice sections. */
(function () {
  'use strict';
  const out = [];
  const ok = (cond, msg) => out.push((cond ? 'PASS ' : 'FAIL ') + msg);
  const near = (a, b, tol) => Math.abs(a - b) <= (tol || 1e-9) * Math.max(1, Math.abs(b));
  function run() {
    const CH = window.StChem;
    // molar masses (booklet, one decimal)
    [['Ca3(PO4)2', 310.3], ['NaNO3', 85.0], ['BaCl2', 208.3], ['C2H6', 30.0], ['C3H8O3', 92.0], ['H2O', 18.0], ['NaOH', 40.0],
     ['CuSO4', 159.6], ['C6H12O6', 180.0], ['H2', 2.0], ['H2SO4', 98.1], ['CH3OH', 32.0], ['CO2', 44.0], ['C3H8', 44.0],
     ['Al2O3', 102.0], ['KClO3', 122.6], ['NaCl', 58.5], ['CaCO3', 100.1], ['MgO', 40.3], ['O2', 32.0]]
      .forEach(([f, m]) => ok(near(CH.molar(f), m, 1e-9), 'molar mass ' + f + ' = ' + CH.molar(f)));
    // answers, to the sig figs shown
    const ans = [
      ['1.00 g H₂O', CH.fmt(1.00 / 18.0, 3), '0.0556'], ['2.54 g NaOH', CH.fmt(2.54 / 40.0, 3), '0.0635'],
      ['50.0 g CuSO₄', CH.fmt(50.0 / 159.6, 3), '0.313'], ['200.0 g C₆H₁₂O₆', CH.fmt(200.0 / 180.0, 4), '1.111'],
      ['1.05 mol H₂', CH.fmt(1.05 * 2.0, 3), '2.10'], ['2.55 mol H₂SO₄', CH.fmt(2.55 * 98.1, 3), '2.50 × 10<sup>2</sup>'],
      ['60.0 mol Ag', CH.fmt(60.0 * 107.9, 3), '6.47 × 10<sup>3</sup>'], ['25.0 g NaCl', CH.fmt(25.0 / 58.5, 3), '0.427'],
      ['209 g CH₃OH → H₂O', CH.fmt(209 / 32.0 * 4 / 2 * 18.0, 3), '235'], ['209 g CH₃OH → CO₂', CH.fmt(209 / 32.0 * 44.0, 3), '287'],
      ['50.0 g C₃H₈ → CO₂', CH.fmt(50.0 / 44.0 * 3 * 44.0, 3), '1.50 × 10<sup>2</sup>'], ['10.0 g Al → Al₂O₃', CH.fmt(10.0 / 27.0 * 2 / 4 * 102.0, 3), '18.9'],
      ['25.0 g KClO₃ → O₂', CH.fmt(25.0 / 122.6 * 3 / 2 * 32.0, 3), '9.79'], ['0.250 mol CaCO₃', (0.250 * 100.1).toFixed(1), '25.0']
    ];
    ans.forEach(([what, got, want]) => ok(got === want, 'answer ' + what + ': ' + got));
    // the checker: a right value with the wrong sig figs is still right, with a note
    const c = (s, a, sig) => CH.check(s, { answer: a, sig }).state;
    ok(c('0.0556', 1 / 18, 3) === 'right', 'check 0.0556 right');
    ok(c('0.056', 1 / 18, 3) === 'sigfig', 'check 0.056: right value, sig fig note');
    ok(c('250', 250.155, 3) === 'sigfig', 'check 250 (2 s.f.): right value, sig fig note');
    ok(c('2.50e2', 250.155, 3) === 'right', 'check 2.50e2 right');
    ok(c('2.50 x 10^2', 250.155, 3) === 'right', 'check 2.50 x 10^2 right');
    ok(c('2.50×10²', 250.155, 3) === 'right', 'check 2.50×10² right');
    ok(c('6500', 6474, 3) === 'sigfig', 'check 6500: right value, sig fig note');
    ok(c('6470', 6474, 3) === 'right', 'check 6470 right');
    ok(c('0.06', 1 / 18, 3) === 'wrong', 'check 0.06 (two s.f. short) is not accepted');
    ok(c('0.0018', 1 / 18, 3) === 'wrong', 'check a molar mass upside down is wrong');
    ok(c('', 1, 3) === 'blank', 'check blank');
    ok(CH.countSig('60.0') === 3 && CH.countSig('250.') === 3 && CH.countSig('0.0050') === 2, 'sig fig counting');
    // every section and tab loads, with no error
    const AB = window.__ab;
    const ids = ['p11-mole', 'p11-molar', 'p11-convert', 'p11-practice', 'p12-language', 'p12-types', 'p12-balance', 'p12-moles', 'p12-bridge', 'p12-methanol', 'p12-practice'];
    ids.forEach(id => {
      const b = document.getElementById(id);
      try {
        AB.apply(b, true);
        const sec = AB.cur().sec;
        (sec && sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
          AB.load(id, tab);
          const cur = AB.cur();
          if (cur.steps) cur.steps.all();
          if (cur.anim) cur.anim.f = cur.anim.target;
          cur.canvases.forEach(c => c.draw(c.g, c.w, c.h, 2.5, 0.016));   // draw the finished picture once (throws if a scene is broken)
          ok(true, 'loads ' + id + (tab ? ' / ' + tab : '') + (cur.canvases.length ? ' (' + cur.canvases.length + ' picture)' : ''));
        });
      } catch (e) { ok(false, 'loads ' + id + ': ' + e.message); }
    });
    // teacher, 2026-12-02: no questions on Molar mass, Grams to moles or The language of a reaction; the language
    // section is a live reaction beside its equation; molar mass is worked on the picture
    ['p11-molar', 'p11-convert', 'p12-language', 'p12-moles', 'p12-bridge'].forEach(id => {
      AB.apply(document.getElementById(id), true);
      ok(!document.querySelector('#stage .ab-card'), id + ': no question cards');
    });
    // the methanol calculation, top to bottom: the problem with its equation, the unit analysis, then the bridge;
    // the mole ratio and the coefficients it uses are blue from the third step (teacher, 2026-12-02)
    AB.apply(document.getElementById('p12-methanol'), true); AB.load('p12-methanol', 'calc');
    (function () {
      const L = document.getElementById('left'), kids = [...L.children];
      const iq = kids.findIndex(e => e.classList.contains('st-calc-q')), ie = kids.findIndex(e => e.classList.contains('ab-eqn')),
        ic = kids.findIndex(e => e.querySelector && e.querySelector('canvas'));
      ok(iq === 0 && ie > iq && ic > ie, 'methanol calc: problem, then unit analysis, then the bridge (' + iq + ', ' + ie + ', ' + ic + ')');
      const st = AB.cur().steps, q = L.querySelector('.st-calc-q');
      st.reset(); st.next(); st.next();
      ok(!q.classList.contains('is-ratio') && !L.querySelector('.ab-eqn .st-bridge'), 'methanol calc: no mole ratio before its step');
      st.next();
      ok(q.classList.contains('is-ratio') && L.querySelector('.ab-eqn .st-bridge'), 'methanol calc: the mole ratio and its coefficients turn blue');
    })();
    AB.apply(document.getElementById('p12-language'), true);
    ok(document.querySelector('#stage .st-lang-row .ab-canvas') && document.querySelector('#stage .st-lang-row .st-lang-eq'), 'language: live reaction beside the equation');
    // Products step: the atoms rearrange first, then the products hold (teacher, 2026-12-02)
    (function () {
      const cv = document.createElement('canvas'); cv.width = 400; cv.height = 320; const g = cv.getContext('2d');
      const at = (t, lit) => { window.StDraw.liveReaction(g, 400, 320, t, lit); return g.getImageData(108, 77, 1, 1).data.join(); };
      const empty = (() => { g.fillStyle = window.StDraw.pal().stage; g.fillRect(0, 0, 1, 1); return g.getImageData(0, 0, 1, 1).data.join(); })();
      at(50, 'react');
      const justAfter = at(50.2, 'prod'), later = at(53.5, 'prod');
      ok(justAfter !== empty && later === empty, 'language: on Products the CH₄ is still there just after the click, and gone once the atoms rearrange');
      // Next step never restarts the loop: changing from Subscripts to States leaves the picture where it was
      const run = second => { at(80, 'prod'); at(83, 'prod'); let px; for (let t = 83.1; t < 85.4; t += 0.1) px = at(t, t > 84.5 ? second : 'sub'); return px + '|' + g.getImageData(292, 77, 1, 1).data.join(); };
      ok(run('state') === run('sub'), 'language: Next step (Subscripts to States) does not restart the animation');
    })();
    AB.apply(document.getElementById('p11-molar'), true);
    ok(!document.querySelector('#stage .ab-eqn'), 'molar mass: the working is on the picture, no lines under it');
    // the picture keeps its size as equations appear, in reading view and in presentation view (the headless window is
    // small, so a presentation-view picture can be 0 px tall here: only its staying the same is checked)
    function steady(view) {
      ['p11-convert', 'p12-bridge', 'p12-methanol'].forEach(id => {
        AB.apply(document.getElementById(id), true);
        const sec = AB.cur().sec;
        (sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
          if (tab) AB.load(id, tab);
          const cur = AB.cur(), cv = cur.canvases[0].cv, sizes = [];
          cur.steps.reset();
          for (let k = 0; k <= cur.steps.length; k++) { sizes.push(Math.round(cv.getBoundingClientRect().height)); cur.steps.next(); }
          ok(sizes.every(s => s === sizes[0]) && (sizes[0] > 0 || view !== 'reading view'), view + ': ' + id + (tab ? ' / ' + tab : '') + ' picture stays ' + sizes[0] + ' px tall (' + sizes.join(', ') + ')');
        });
      });
    }
    steady('reading view');
    document.getElementById('learnToggle').click();
    steady('presentation view');
    document.getElementById('learnToggle').click();
    // practice: a typed answer turns the box green, with the sig fig note when needed
    AB.load('p11-practice', 'm2g');
    const item = document.querySelectorAll('#right .st-item')[1];
    item.querySelector('.st-in').value = '250'; item.querySelector('.btn.primary').click();
    ok(item.classList.contains('is-right') && /significant figures/.test(item.textContent), 'practice: 250 g H₂SO₄ is green with a sig fig note');
    item.querySelector('.st-in').value = '25.0'; item.querySelector('.btn.primary').click();
    ok(item.classList.contains('is-wrong'), 'practice: 25.0 g H₂SO₄ is red');
    const show = item.querySelector('.st-show'); show.click(); show.click();
    ok(!item.querySelector('.st-work').hidden && item.querySelectorAll('.st-work .ab-calc-line').length === 2, 'practice: Show the answer, one line at a time');
    // the crossing out is the last check (teacher, 2026-12-03): one more click strikes the units that cancel
    const work = item.querySelector('.st-work'), before = !work.classList.contains('ua-checked') && /Cross out/.test(show.textContent) && !show.hidden;
    show.click();
    ok(before && work.classList.contains('ua-hold') && work.classList.contains('ua-checked') && show.hidden, 'practice: the units are crossed out only on the last click');
    AB.load('p12-practice', 'bal');
    const bal = document.querySelector('#right .st-item');
    const ins = bal.querySelectorAll('.st-coef'); ['2', '3', '2'].forEach((v, i) => { ins[i].value = v; });
    bal.querySelector('.st-type').value = 'synth'; bal.querySelector('.btn.primary').click();
    ok(bal.classList.contains('is-right'), 'practice: 2 Al + 3 Cl₂ → 2 AlCl₃, synthesis, is green');
    ['4', '6', '4'].forEach((v, i) => { ins[i].value = v; }); bal.querySelector('.btn.primary').click();
    ok(bal.classList.contains('is-wrong') && /smallest/.test(bal.textContent), 'practice: doubled coefficients ask for the smallest whole numbers');
    // presentation view steps over the practice sections
    document.getElementById('learnToggle').click();
    AB.apply(document.getElementById('p11-convert'), true);
    const seen = [];
    for (let i = 0; i < 60 && AB.active().id !== 'p12-methanol'; i++) { document.getElementById('learnNext').click(); seen.push(AB.active().id); }
    ok(seen.indexOf('p11-practice') >= 0, 'presentation view shows Part 1.1 practice');
    ok(seen.indexOf('p12-brief') >= 0, 'presentation view goes on to Part 1.2: Before we begin');
    document.getElementById('learnToggle').click();
    const pre = document.createElement('pre'); pre.textContent = out.join('\n'); document.body.appendChild(pre);
  }
  if (new URLSearchParams(location.search).has('selftest')) setTimeout(run, 400);
})();
