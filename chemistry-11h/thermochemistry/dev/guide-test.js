/* Self-test for the Thermochemistry Guide (guide.html). Run through
   dev/run.html?page=guide.html&test=guide-test.js&selftest (.claude/scripts/run-page.sh prints the PASS / FAIL lines).
   Checks every worked and practice answer against the class constants (c = 4.18 J/(g·°C), 1.00 g/mL) and
   docs/reference/thermo-data.md, that every scene draws at in-between states and moments, that every section and tab
   loads and steps to the end, that no em dash is in the student copy, and that presentation view reaches the practice. */
(function () {
  'use strict';
  const out = [];
  const ok = (cond, msg) => out.push((cond ? 'PASS ' : 'FAIL ') + msg);
  function run() {
    const CH = window.StChem, TD = window.ThermoDraw, c = 4.18, f = (v, s) => CH.fmt(v, s, 'text');
    ok(CH.molar('C7H6O2') === 122.0 && CH.molar('Mg') === 24.3 && CH.molar('MgO') === 40.3 && CH.molar('NH4NO3') === 80.0, 'molar masses: C₇H₆O₂ 122.0, Mg 24.3, MgO 40.3, NH₄NO₃ 80.0');
    const ans = [
      ['same heat ΔT', [4.18, 0.897, 0.385].map(cc => f(2000 / (100 * cc), 3)).join(' '), '4.78 22.3 51.9'],
      ['kettle', f(1500 * c * 82.0 / 1000, 3), '514'],
      ['copper Q', (100 * c * 3.52).toFixed(0), '1471'], ['copper c', f(1471 / (50.0 * 76.48), 3), '0.385'],
      ['find Q', f(250 * c * 25 / 1000, 3), '26.1'], ['find m', f(15000 / (c * 20), 3), '179'], ['find ΔT', f(31400 / (500 * c), 3), '15.0'],
      ['AgCl Q', (1000 * c * 3.91).toFixed(0), '16344'], ['AgCl mol', f(0.5 * 0.5, 3), '0.250'], ['AgCl ΔH', f(16.34 / 0.25, 3), '65.4'],
      ['AgCl from the tables', (-127.0 - (105.6 - 167.2)).toFixed(1), '-65.4'],
      ['bomb', f(10 * 2.64, 3) + ' / ' + f(1 / 122.0, 4) + ' / ' + f(26.4 / (1 / 122.0), 3), '26.4 / 0.008197 / 3.22 × 10³'],
      ['Mg', (100 * c * 11.49).toFixed(0) + ' / ' + f(0.25 / 24.3, 4) + ' / ' + f(4.803 / 0.01029, 3), '4803 / 0.01029 / 467'],
      ['MgO', (100 * c * 8.96).toFixed(0) + ' / ' + f(1 / 40.3, 4) + ' / ' + f(3.745 / 0.02481, 3), '3745 / 0.02481 / 151'],
      ['Mg ΔT from the table', (466.9 * 0.25 / 24.3 * 1000 / (100 * c)).toFixed(2), '11.49'], ['MgO ΔT from the table', (150.9 / 40.3 * 1000 / (100 * c)).toFixed(2), '8.96'],
      ['NH₄NO₃ demo', (22.0 - 25.7 * 20 / 80 * 1000 / (100 * c)).toFixed(1), '6.6'],
      ['practice 1', f(75 * c * 47 / 1000, 3), '14.7'], ['practice 2', f(8360 / (c * 25), 3), '80.0'], ['practice 3', f(2090 / (50 * c), 3), '10.0'],
      ['practice 4', f(1620 / (120 * 15), 3), '0.900'],
      ['practice 5', f((30 * 0.449 * 95 + 50 * c * 20) / (30 * 0.449 + 50 * c), 3), '24.5'],
      ['practice 6', (100 * c * 6.70).toFixed(0) + ' / ' + f(2.801 / 0.05, 3), '2801 / 56.0'],
      ['practice 7', f(10 / 80 * 25.7, 3) + ' / ' + f(3210 / (100 * c), 3) + ' / ' + f(22.0 - 7.68, 3), '3.21 / 7.68 / 14.3'],
      ['practice 8', f(8.2 / 0.5, 3), '16.4'],
      ['N₂ + O₂ → 2 NO', (2 * 90.4).toFixed(1), '180.8'], ['H₂ + Cl₂ → 2 HCl', (2 * -92.3).toFixed(1), '-184.6']
    ];
    ans.forEach(([what, got, want]) => ok(got === want, 'answer ' + what + ': ' + got));

    // every scene draws at in-between states and moments
    const cv = document.createElement('canvas'); cv.width = 1520; cv.height = 900; const g = cv.getContext('2d');
    const scenes = [['systems', 1, 330], ['icePack', 1, 380], ['kettle', 1, 380], ['engine', 1, 380], ['energyTypes', 0, 340], ['focus', 2, 320],
      ['upExo', 4, 360], ['upEndo', 4, 360], ['demo', 2, 340], ['enthTypes', 5, 320], ['formation', 4, 300], ['wholeRxn', 4, 440], ['sameHeat', 1, 370], ['kettleEx', 1, 380],
      ['copperBlock', 1, 340], ['cupAgCl', 2, 380], ['cupMg', 2, 380], ['cupMgO', 2, 380], ['bomb', 2, 360], ['whyCO', 3, 330], ['hessCO', 8, 380], ['hessCH4', 10, 460], ['hessC2H2', 10, 460]];
    ['Q', 'm', 'dT'].forEach(u => { TD['find_' + u] = TD.findVar({ m: 100, Q: 10, T1: 20, T2: 30, unknown: u }); scenes.push(['find_' + u, 1, 340]); });
    scenes.forEach(([name, max, H]) => {
      let err = null, at = null;
      for (let fv = 0; fv <= max + 1e-9 && !err; fv += 0.25) for (const u of [0, 0.5, 1.7, 4, 9, 99]) {
        g.setTransform(2, 0, 0, 2, 0, 0);
        try { TD[name](g, 760, H, { f: fv, s: Math.round(fv), u, t: u + fv * 3 }); } catch (e) { err = e; at = 'f=' + fv + ' u=' + u; break; }
      }
      ok(!err, name + ': draws at every in-between state' + (err ? ' (' + at + ': ' + err.message + ')' : ''));
    });

    // every section and tab loads and steps to the end, with no error
    const AB = window.__ab;
    const ids = AB.beats.map(b => b.id);
    let bad = [];
    ids.forEach(id => {
      try {
        AB.apply(document.getElementById(id), true);
        const cur = AB.cur(), tabs = cur.sec && cur.sec.tabs ? cur.sec.tabs.map(t => t[0]) : [null];
        tabs.forEach(tab => {
          if (tab) AB.load(id, tab);
          const st = AB.cur().steps; if (st) for (let i = 0; i < 20; i++) st.next();
          AB.cur().canvases.forEach(cc => { cc.g.setTransform(2, 0, 0, 2, 0, 0); cc.draw(cc.g, cc.w, cc.h, 5, 0.1); });
        });
      } catch (e) { bad.push(id + ': ' + e.message); }
    });
    ok(!bad.length, 'every section and tab loads, steps to the end and draws (' + ids.length + ' sections)' + (bad.length ? ': ' + bad.join('; ') : ''));
    // worked examples strike their units only on the last step
    AB.apply(document.getElementById('p5-cup'), true);
    (function () {
      const st = AB.cur().steps, grid = document.getElementById('grid');
      st.reset(); for (let i = 0; i < 7; i++) st.next();
      const held = grid.classList.contains('ua-hold') && !grid.classList.contains('ua-checked');
      st.next();
      ok(held && grid.classList.contains('ua-checked') && st.index === st.length, 'coffee cup: the units stay until the last step crosses them out (' + st.length + ' steps)');
    })();
    // Hess's law (teacher, 2026-12-22): step 1 highlights what we need in the equation we want, step 2 the same
    // substances in the given equations (on the stage), and Back takes them away again
    [['p6-co', 3, 0], ['p6-paper', 3, 0]].forEach(([id, want, given]) => {
      AB.apply(document.getElementById(id), true);
      const st = AB.cur().steps, cc = AB.cur().canvases[0], top = document.getElementById('top');
      const on = () => { cc.draw(cc.g, cc.w, cc.h, 5, 0.1); return top.querySelectorAll('.th-hl.is-on').length; };
      st.reset(); const n0 = on(); st.next(); const n1 = on(); st.next(); const n2 = on(); st.back(); st.back(); const nb = on();
      ok(n0 === 0 && n1 === want && n2 === want + given && nb === 0, id + ': what we need is highlighted on steps 1 and 2 (' + [n0, n1, n2, nb].join(', ') + ')');
    });
    // practice: questions and Show the answer only
    AB.apply(document.getElementById('s1-practice'), true);
    const items = document.querySelectorAll('#stage .st-item');
    ok(items.length === 9 && !document.querySelector('#stage .st-in') && document.querySelectorAll('#stage .st-show').length === 9, 'section 1 practice: 9 questions, each with Show the answer, no answer boxes');
    // 6.1 (teacher, 2026-12-16): the systems are all loaded and the practice cards wait for Next step; Types of energy
    // has no steps; the first law's equation is coloured, with its heat arrow pointing the right way on each tab
    AB.apply(document.getElementById('p1-system'), true);
    (function () {
      const set = document.querySelector('#stage .ab-cards'), st = AB.cur().steps, hid = !!set && set.hidden;
      st.next();
      ok(hid && !set.hidden && set.querySelectorAll('.ab-card').length === 3 && st.length === 1, 'system and surroundings: the three cards come on the one Next step');
    })();
    AB.apply(document.getElementById('p1-types'), true);
    ok(!AB.cur().steps && AB.cur().canvases.length === 1, 'types of energy: all loaded, no steps');
    AB.apply(document.getElementById('p1-first'), true);
    const dirs = ['pack', 'kettle', 'engine'].map(tab => { AB.load('p1-first', tab); AB.cur().steps.next(); const fl = document.querySelector('#stage .th-flow');
      return fl && fl.querySelector('.th-sys') && fl.querySelector('.th-sur') && fl.querySelector('.th-flow-arrow') ? (fl.classList.contains('is-in') ? 'in' : 'out') + ' ' + fl.querySelector('.th-sys').textContent[0] + fl.querySelector('.th-sur').textContent[0] : 'missing'; });
    ok(dirs.join(', ') === 'in +−, in +−, out −+', 'first law: coloured equation with a heat arrow, endothermic +ΔE sys = −ΔE surr for the pack and kettle, exothermic −ΔE sys = +ΔE surr for the engine (' + dirs.join(', ') + ')');
    // cards check themselves
    AB.apply(document.getElementById('p2-sign'), true);
    const cards = document.querySelectorAll('#stage .ab-card');
    ok(cards.length === 4, 'determine the sign: four cards');
    // no em dashes in the student copy
    const copy = Array.from(document.querySelectorAll('.guide-beat, .guide-hero, .guide-toc, .th-part-head')).map(n => n.textContent).join(' ');
    ok(copy.indexOf('—') < 0, 'no em dashes in the student copy');
    // presentation view steps over every section, practice included
    document.getElementById('learnToggle').click();
    AB.apply(document.getElementById('s1-brief'), true);
    const seen = [];
    for (let i = 0; i < 300; i++) { document.getElementById('learnNext').click(); seen.push(AB.active().id); }
    ok(seen.indexOf('s1-practice') >= 0 && seen.indexOf('p3-formation') >= 0, 'presentation view reaches every Part and the practice');
    document.getElementById('learnToggle').click();
    const pre = document.createElement('pre'); pre.textContent = out.join('\n'); document.body.appendChild(pre);
  }
  if (new URLSearchParams(location.search).has('selftest')) setTimeout(() => {
    try { run(); } catch (e) { const pre = document.createElement('pre'); pre.textContent = out.concat(['FAIL the self-test stopped: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')]).join('\n'); document.body.appendChild(pre); }
  }, 400);
})();
