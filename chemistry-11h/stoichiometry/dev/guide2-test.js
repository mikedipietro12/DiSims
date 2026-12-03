/* Self-test for Guide 2 (solutions-dilutions.html). Run through
   dev/run.html?page=solutions-dilutions.html&test=guide2-test.js&selftest (.claude/scripts/run-page.sh prints the PASS /
   FAIL lines). Checks every worked and practice answer against the Data Booklet's one-decimal atomic masses, that every
   section and tab loads, that the picture keeps its size as lines appear, and that presentation view shows practice. */
(function () {
  'use strict';
  const out = [];
  const ok = (cond, msg) => out.push((cond ? 'PASS ' : 'FAIL ') + msg);
  const near = (a, b, tol) => Math.abs(a - b) <= (tol || 1e-9) * Math.max(1, Math.abs(b));
  function run() {
    const CH = window.StChem, M = CH.molar;
    [['AgNO3', 169.9], ['NaCl', 58.5], ['CuSO4', 159.6], ['NaOH', 40.0], ['KCl', 74.6], ['HCl', 36.5], ['KNO3', 101.1],
     ['Mg', 24.3], ['CaCO3', 100.1], ['AgCl', 143.4], ['H2SO4', 98.1]]
      .forEach(([f, m]) => ok(near(M(f), m), 'molar mass ' + f + ' = ' + M(f)));
    // worked examples and practice answers, to the sig figs shown
    const ans = [
      ['500.0 mL of 0.105 M AgNO₃', CH.fmt(0.5 * 0.105 * M('AgNO3'), 3), '8.92'],
      ['250 g NaCl in 1.55 L', CH.fmt(250 / M('NaCl') / 1.55, 2), '2.8'],
      ['250 g NaCl in moles', CH.fmt(250 / M('NaCl'), 3), '4.27'],
      ['25.00 mL of 0.500 M CuSO₄, moles', CH.fmt(0.025 * 0.5, 3), '0.0125'],
      ['dilution to 250.0 mL', CH.fmt(0.5 * 25 / 250, 3), '0.0500'],
      ['Mg for 25.0 mL of 1.00 M HCl', CH.fmt(0.025 * 1.00 / 2 * M('Mg'), 3), '0.304'],
      ['NaOH for 250.0 mL of 0.200 M', CH.fmt(0.25 * 0.2 * M('NaOH'), 3), '2.00'],
      ['10.0 g KCl in 500.0 mL', CH.fmt(10 / M('KCl') / 0.5, 3), '0.268'],
      ['CuSO₄ for 100.0 mL of 0.150 M', CH.fmt(0.1 * 0.15 * M('CuSO4'), 3), '2.39'],
      ['5.85 g NaCl in 2.00 L', CH.fmt(5.85 / M('NaCl') / 2, 3), '0.0500'],
      ['50.0 mL of 2.00 M HCl to 500.0 mL', CH.fmt(2 * 50 / 500, 3), '0.200'],
      ['6.00 M NaOH for 1.00 L of 0.150 M', CH.fmt(0.15 * 1 / 6 * 1000, 3), '25.0'],
      ['25.0 mL of 0.800 M KNO₃ to 200.0 mL', CH.fmt(0.8 * 25 / 200, 3), '0.100'],
      ['40.0 mL of 1.50 M HCl to 0.250 M', CH.fmt(1.5 * 40 / 0.25, 3), '2.40 × 10<sup>2</sup>'],
      ['Mg for 40.0 mL of 0.500 M HCl', CH.fmt(0.04 * 0.5 / 2 * M('Mg'), 3), '0.243'],
      ['0.250 M HCl for 1.00 g CaCO₃', CH.fmt(1 / M('CaCO3') * 2 / 0.25 * 1000, 3), '79.9'],
      ['AgCl from 20.0 mL of 0.100 M AgNO₃', CH.fmt(0.02 * 0.1 * M('AgCl'), 3), '0.287'],
      ['0.100 M NaOH for 25.0 mL of 0.150 M H₂SO₄', CH.fmt(0.025 * 0.15 * 2 / 0.1 * 1000, 3), '75.0']
    ];
    ans.forEach(([what, got, want]) => ok(got === want, 'answer ' + what + ': ' + got));
    // every section and tab loads, with no error
    const AB = window.__ab;
    const ids = ['p13-conc', 'p13-make', 'p13-mass', 'p13-molarity', 'p13-dilute', 'p13-dil-practice', 'p13-hydration', 'p13-electrolytes', 'p13-stoich', 'p13-practice'];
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
    // no question cards on the teaching sections
    ids.slice(0, -1).forEach(id => { AB.apply(document.getElementById(id), true); ok(!document.querySelector('#stage .ab-card'), id + ': no question cards'); });
    // the worked calculations: problem, then the unit analysis, then the bridge
    ['p13-mass', 'p13-molarity'].forEach(id => {
      AB.apply(document.getElementById(id), true);
      const kids = [...document.getElementById('left').children];
      const iq = kids.findIndex(e => e.classList.contains('st-calc-q')), ie = kids.findIndex(e => e.classList.contains('ab-eqn')), ic = kids.findIndex(e => e.querySelector && e.querySelector('canvas'));
      ok(iq === 0 && ie > iq && ic > ie, id + ': problem, then unit analysis, then the bridge');
    });
    AB.apply(document.getElementById('p13-stoich'), true); AB.load('p13-stoich', 'calc');
    (function () {
      const L = document.getElementById('left'), st = AB.cur().steps, q = L.querySelector('.st-calc-q');
      st.reset(); st.next(); st.next(); st.next();
      ok(!q.classList.contains('is-ratio'), 'solution stoichiometry: no blue before the mole ratio');
      st.next();
      ok(q.classList.contains('is-ratio') && L.querySelector('.ab-eqn .st-bridge'), 'solution stoichiometry: the mole ratio and its coefficients turn blue');
    })();
    // dilution: the working is drawn on the stage (teacher, 2026-12-02), so no lines under the picture; seven steps
    AB.apply(document.getElementById('p13-dilute'), true);
    (function () {
      const st = AB.cur().steps; st.all();
      ok(st.length === 7 && !document.querySelector('#stage .ab-eqn'), 'dilution: seven steps, no working under the picture');
    })();
    // the picture keeps its size as lines appear
    function steady(view) {
      ['p13-conc', 'p13-make', 'p13-mass', 'p13-molarity', 'p13-dilute', 'p13-stoich'].forEach(id => {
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
    // practice: each tab's answers check green, and Show the answer works through every line
    AB.apply(document.getElementById('p13-practice'), true);
    [['conc', ['2.00', '0.268', '2.39', '0.0500']], ['dil', ['0.200', '25.0', '0.100', '240']], ['sto', ['0.243', '79.9', '0.287', '75.0']]].forEach(([tab, vals]) => {
      AB.load('p13-practice', tab);
      const items = document.querySelectorAll('#right .st-item');
      vals.forEach((v, i) => {
        const it = items[i]; it.querySelector('.st-in').value = v; it.querySelector('.btn.primary').click();
        ok(it.classList.contains('is-right'), 'practice ' + tab + ' ' + (i + 1) + ': ' + v + ' is green' + (it.classList.contains('is-sig') ? ' (sig fig note)' : ''));
        const show = it.querySelector('.st-show'); for (let k = 0; k < 4; k++) if (!show.hidden) show.click();
        ok(!it.querySelector('.st-work').hidden && it.querySelectorAll('.st-work .ab-calc-line').length >= 1, 'practice ' + tab + ' ' + (i + 1) + ': Show the answer');
      });
    });
    // the practice right after the dilution walkthrough
    AB.apply(document.getElementById('p13-dil-practice'), true);
    (function () {
      const items = document.querySelectorAll('#right .st-item');
      ok(items.length === 3, 'dilution practice: three problems (' + items.length + ')');
      ['0.120', '12.5', '50.0'].forEach((v, i) => {
        const it = items[i]; it.querySelector('.st-in').value = v; it.querySelector('.btn.primary').click();
        ok(it.classList.contains('is-right') && !it.classList.contains('is-sig'), 'dilution practice ' + (i + 1) + ': ' + v + ' is green');
        const show = it.querySelector('.st-show'); for (let k = 0; k < 4; k++) if (!show.hidden) show.click();
        const n = [2, 2, 3][i], work = it.querySelector('.st-work').textContent;
        ok(it.querySelectorAll('.st-work .ab-calc-line').length === n, 'dilution practice ' + (i + 1) + ': Show the answer has ' + n + ' lines');
        ok(!/mol/.test(work), 'dilution practice ' + (i + 1) + ': worked with CiVi = CfVf only (no moles route)');
      });
    })();
    // presentation view steps over the practice sections
    document.getElementById('learnToggle').click();
    AB.apply(document.getElementById('p13-conc'), true);
    const seen = [];
    for (let i = 0; i < 60; i++) { document.getElementById('learnNext').click(); seen.push(AB.active().id); }
    ok(seen.indexOf('p13-practice') >= 0 && seen.indexOf('p13-dil-practice') >= 0 && seen.indexOf('p13-stoich') >= 0, 'presentation view reaches Solution stoichiometry and shows the practice sections');
    document.getElementById('learnToggle').click();
    const pre = document.createElement('pre'); pre.textContent = out.join('\n'); document.body.appendChild(pre);
  }
  if (new URLSearchParams(location.search).has('selftest')) setTimeout(run, 400);
})();
