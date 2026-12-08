/* Self-test for the Gas Chemistry Guide (guide.html). Run through
   dev/run.html?page=guide.html&test=guide-test.js&selftest (.claude/scripts/run-page.sh prints the PASS / FAIL lines).
   Checks every worked and practice answer against the class constants (R = 0.08206, K = °C + 273, 1 atm = 101.3 kPa),
   that every scene draws at in-between states, that every section and tab loads, that question cards appear only in the
   experiments and the four laws, that the experiment slider and Next step agree, and that presentation view reaches
   every practice section. */
(function () {
  'use strict';
  const out = [];
  const ok = (cond, msg) => out.push((cond ? 'PASS ' : 'FAIL ') + msg);
  function run() {
    const CH = window.StChem, GD = window.GasDraw, R = 0.08206, f3 = v => CH.fmt(v, 3, 'text');
    ok(CH.molar('NaN3') === 65.0 && CH.molar('C3H8') === 44.0 && CH.molar('KClO3') === 122.6 && CH.molar('Ne') === 20.2, 'molar masses: NaN₃ 65.0, C₃H₈ 44.0, KClO₃ 122.6, Ne 20.2');
    const ans = [
      ['83.1 kPa to atm', f3(83.1 / 101.3), '0.820'], ['83.1 kPa to mmHg', f3(83.1 / 101.3 * 760), '623'],
      ['745 mmHg', f3(745 / 760), '0.980'], ['2.50 atm', f3(2.5 * 101.3), '253'], ['98.1 kPa to mmHg', f3(98.1 / 101.3 * 760), '736'],
      ['R at STP', CH.fmt(22.4 / 273, 3, 'text'), '0.0821'],
      ['Boyle demo 60 → 20 mL', [60, 45, 30, 20].map(v => (60 / v).toFixed(2)).join(' '), '1.00 1.33 2.00 3.00'],
      ['Charles demo', [273, 423].map(T => (0.1 * R * T).toFixed(2)).join(' '), '2.24 3.47'],
      ['Gay-Lussac demo', [250, 400].map(T => f3(0.4 * R * T / 10)).join(' '), '0.821 1.31'],
      ['diver', f3(3 * 2.5 / 1), '7.50'], ['freezer', f3(2 * 255 / 295), '1.73'], ['can', f3(152 * 358 / 293), '186'],
      ['weather balloon', f3(101.3 * 5 * 233 / (30.5 * 288)), '13.4'],
      ['molar mass example', f3(0.5 / (R * 298)) + ' / ' + f3(0.9 / (0.5 / (R * 298))), '0.0204 / 44.0'],
      ['plan 1 Mile High', (101.3 * 100 / 83.1).toFixed(1), '121.9'], ['plan 2 windowsill', (121.9 * 307.5 / 292).toFixed(1), '128.4'],
      ['plan 3 anesthetic', f3(44.4 * 18 * 273 / (101.3 * 398)), '5.41'],
      ['plan 4 molar mass', f3(3.26 / (98.1 / 101.3 * 3 / (R * 303))), '27.9'],
      ['plan 5 molar mass and atoms', f3(3.23 / (5.6 / (R * 426))) + ' / ' + f3(5.6 / (R * 426) * 6.02e23), '20.2 / 9.64 × 10²²'],
      ['propane', f3(10 / 44 * 3 * 22.4), '15.3'], ['airbag', f3(65 / 65 * 1.5 * R * 298), '36.7'],
      ['H₂O₂', f3(3.4 / 34 / 2 * 22.4), '1.12'], ['CaCO₃', f3(25 / 100.1 * R * 298), '6.11'], ['CH₄', f3(8 / 16 * 2 * 22.4), '22.4'], ['KClO₃', f3(5 / 22.4 * 2 / 3 * 122.6), '18.2'],
      ['air in the box', [12, 6, 2].map(n => (n * 0.05 * R * 298 / 24.5).toFixed(2)).join(' ') + ' / ' + (20 * 0.05 * R * 298 / 24.5).toFixed(2), '0.60 0.30 0.10 / 1.00'],
      ['He + Ar', f3(0.5 * R * 300 / 10) + ' / ' + f3(0.4 * 0.5 * R * 300 / 10), '1.23 / 0.492'],
      ['water example', f3(100.5 - 2.64) + ' / ' + f3(97.86 / 101.3 * 0.045 / (R * 295)) + ' / ' + f3(0.966 * 0.045 / (R * 295)), '97.9 / 0.00180 / 0.00180'],
      ['water your turn', f3(98.63 / 101.3 * 0.0625 / (R * 298)), '0.00249'],
      ['u_rms', [[300, 28], [1200, 28], [300, 4], [300, 44], [300, 16]].map(([T, m]) => Math.round(GD.urms(T, m))).join(' '), '517 1034 1368 412 684']
    ];
    ans.forEach(([what, got, want]) => ok(got === want, 'answer ' + what + ': ' + got));
    ok(GD.VAP[22] === 2.64 && GD.VAP[25] === 3.17 && GD.VAP[18] === 2.06, 'vapour pressures match docs/reference/water-vapour-pressure.md');

    // every scene draws at in-between states and several times
    const cv = document.createElement('canvas'); cv.width = 1520; cv.height = 900; const g = cv.getContext('2d');
    const scenes = [
      ['states', 3, (f, t, s) => GD.states(g, 760, 300, f, t, s)], ['measure', 3, (f, t, s) => GD.measureScene(g, 760, 450, f, t, s)],
      ['pressure', 6, (f, t, s) => GD.pressureScene(g, 760, 370, f, t, s)], ['kelvin', 3, (f, t, s) => GD.kelvinScene(g, 760, 340, f, t, s)], ['mile high', 1, (f, t, s) => GD.mileHighScene(g, 760, 700, f, t, s)],
      ['why', 2, (f, t, s) => GD.whyScene(g, 760, 340, f, t, s)],
      ['hits', 2, (f, t, s) => GD.hitsScene(g, 760, 320, f, t, s)], ['five', 5, (f, t, s) => GD.fiveScene(g, 760, 300, f, t, s)],
      ['limits', 3, (f, t, s) => GD.limitsScene(g, 760, 320, f, t, s)],
      ...['boyle', 'charles', 'gay', 'avogadro'].map(k => ['law ' + k, 4, (f, t, s) => GD.lawScene(g, 760, 390, f, t, s, k)]),
      ['stp', 1, (f, t, s) => GD.stpScene(g, 760, 330, f, t, s)],
      ...['bag', 'diver', 'freezer', 'can', 'weather'].map(k => ['stack ' + k, 5, (f, t, s) => GD.stackScene(g, 760, 290, f, t, s, { pic: k, consts: ['n'], result: k === 'bag' ? 'P₁V₁ = P₂V₂' : ['V₁', 'V₂', 'T₁', 'T₂'] })]),
      ['given', 1, (f, t, s) => GD.givenScene(g, 760, 320, f, t, s, { vars: [['P', '1 atm', null, 0.5], ['V', '1 L', null, 0.5], ['T', '1 K', null, 0.5], ['n', '?', '1 mol', 0.5]] })],
      ['mix', 1, (f, t, s) => GD.mixScene(g, 760, 300, f, t, s, { N2: 12, O2: Math.round(f * 6), Ar: 2 }, { hi: 'O2' })],
      ['real', 1, (f, t, s) => GD.realScene(g, 760, 340, f, t, s)],
      ['water collect', 3, (f, t, s) => GD.waterScene(g, 760, 350, f, t, s, 'collect')], ['water temp', 1, (f, t, s) => GD.waterScene(g, 760, 350, f, t, s, 'temp', { T: 15 + Math.round(f * 15) })],
      ['levels', 1, (f, t, s) => GD.levelsScene(g, 760, 360, f, t, s)], ['kmt', 4, (f, t, s) => GD.kmtScene(g, 760, 360, f, t, s)],
      ['speed', 3, (f, t, s) => GD.speedScene(g, 760, 340, f, t, s, [{ g: 'CO2', T: 300 }, { g: 'N2', T: 300 }, { g: 'He', T: 300 }], { vmax: 3000 })],
      ['kmt laws', 4, (f, t, s) => GD.kmtLawsScene(g, 760, 360, f, t, s)], ['deviation', 2, (f, t, s) => GD.deviationScene(g, 760, 310, f, t, s)]
    ];
    scenes.forEach(([name, max, draw]) => {
      let err = null, at = null; const s = GD.state();
      for (let f = 0; f <= max + 1e-9 && !err; f += 0.1) for (const t of [0, 0.37, 2.5, 11.2]) {
        g.setTransform(2, 0, 0, 2, 0, 0);
        try { draw(f, t + f * 13, s); } catch (e) { err = e; at = 'f=' + f.toFixed(2) + ' t=' + t; break; }
      }
      ok(!err, name + ': draws at every in-between state' + (err ? ' (' + at + ': ' + err.message + ')' : ''));
    });
    // particles stay inside their container
    (function () {
      const s = GD.state(), b = { type: 'rect', x: 10, y: 10, w: 100, h: 80 }, G = GD.group(s, 'k', 'gas', 10, b, 3, 7);
      for (let i = 0; i < 600; i++) { s.clock += 0.02; GD.move(s, G, b, 0.02, 10, { T: 900, r: 7 }); }
      const r = 7 * GD.SZ, e = 1e-6;
      ok(G.every(q => q.x >= 10 + r - e && q.x <= 110 - r + e && q.y >= 10 + r - e && q.y <= 90 - r + e), 'particles stay inside a box');
      ok(G.every(q => q.z >= -1 && q.z <= 1 && q.px >= 10 + r * q.ps - e && q.px <= 110 - r * q.ps + e && q.py >= 10 && q.py <= 90), 'particles stay inside a box in depth, and are drawn inside it');
      ok(new Set(G.map(q => Math.round(q.z * 10))).size > 3, 'particles spread through the depth of the box');
      const c = { type: 'circle', cx: 100, cy: 100, R: 50 }, Gc = GD.group(s, 'c', 'gas', 10, c, 5, 7);
      for (let i = 0; i < 600; i++) { s.clock += 0.02; GD.move(s, Gc, c, 0.02, 10, { T: 900, r: 7 }); }
      ok(Gc.every(q => Math.hypot(q.x - 100, q.y - 100) <= 50 - r + 1e-6), 'particles stay inside a round flask');
      ok(Gc.every(q => Math.hypot(q.px - 100, q.py - 100) <= 50 - r * q.ps + 1e-6), 'particles are drawn inside a round flask');
    })();

    // the hit counters count, and more particles or a hotter gas hit more often: 60 frames a second for 12 s
    const hits = (k, f) => { const s = GD.state(); for (let i = 0; i <= 720; i++) { g.setTransform(2, 0, 0, 2, 0, 0); GD[k](g, 760, 350, f, i / 60, s); } return GD.hitRate(s, 5); };
    const h0 = hits('hitsScene', 0), h1 = hits('hitsScene', 1), h2 = hits('hitsScene', 2), hp = hits('pressureScene', 0);
    ok(hp >= 10, 'pressure: the wall is hit ' + hp + ' times in 5 s');
    (function () {   // the barometers: more air at sea level, so more hits on the mercury than high on a mountain
      const s = GD.state(); for (let i = 0; i <= 720; i++) { g.setTransform(2, 0, 0, 2, 0, 0); GD.pressureScene(g, 760, 370, 2, i / 60, s); }
      const sea = GD.hitRate(s.baro0, 5), hill = GD.hitRate(s.baro1, 5);
      ok(sea > 1.2 * hill && hill >= 10, 'barometers: hits on the mercury in 5 s, sea level ' + sea + ', mountain ' + hill);
    })();
    (function () {   // kelvin: at 0 K the particles stop on the floor; at 373 K they move again, faster than at 298 K
      const s = GD.state(), run = (f, n) => { for (let i = 0; i < n; i++) { g.setTransform(2, 0, 0, 2, 0, 0); GD.kelvinScene(g, 760, 340, f, (s.n = (s.n || 0) + 1) / 60, s); } };
      const G = () => s.groups.k, ys = () => G().map(q => q.y).join();
      run(2, 240); const a = ys(); run(2, 60);
      ok(a === ys() && G().every(q => Math.abs(q.y - (50 + 250 - 8 * GD.SZ)) < 1e-6), 'kelvin: at 0 K every particle rests on the floor');
      run(3, 30); ok(a !== ys(), 'kelvin: at 373 K the particles move again');
    })();
    ok(h0 >= 3 && h1 > 1.8 * h0 && h2 > 1.4 * h0, 'what makes pressure: hits in 5 s with 4 particles ' + h0 + ', 12 particles ' + h1 + ', 4 particles at 800 K ' + h2);
    // every section and tab loads, with no error
    const AB = window.__ab;
    const ids = AB.beats.map(b => b.id).filter(id => !/-brief$/.test(id));
    const prac = AB.beats.filter(b => b.classList.contains('practice-beat')).map(b => b.id);
    ids.forEach(id => {
      try {
        AB.apply(document.getElementById(id), true);
        const sec = AB.cur().sec;
        ok(!!sec, id + ': has a stage section');
        (sec && sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
          AB.load(id, tab);
          const cur = AB.cur();
          if (cur.steps) cur.steps.all();
          if (cur.anim) cur.anim.f = cur.anim.target;
          cur.canvases.forEach(c => { c.draw(c.g, c.w, c.h, 2.5, 0.016); c.draw(c.g, c.w, c.h, 2.6, 0.016); });
          ok(true, 'loads ' + id + (tab ? ' / ' + tab : '') + (cur.canvases.length ? ' (' + cur.canvases.length + ' picture)' : ''));
        });
      } catch (e) { ok(false, 'loads ' + id + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
    });
    // question cards only where the plan asks: guess the graph (teacher, 2026-12-07: the experiments are simulation only;
    // their questions are on the Name the variables tab)
    const withCards = id => /^p3-(boyle|charles|gay|avogadro)$/.test(id);
    ids.filter(id => prac.indexOf(id) < 0).forEach(id => {
      AB.apply(document.getElementById(id), true);
      const n = document.querySelectorAll('#stage .ab-card').length;
      ok(withCards(id) ? n > 0 : n === 0, id + ': ' + (withCards(id) ? n + ' prediction card(s)' : 'no question cards'));
    });
    // presentation view: no sentences on the teaching stages (only cards, controls, equations and the step bar)
    // the experiments (GasLab): the students' pump, knob and slider, Next step and the readings all agree
    (function () {
      const run = (secs) => { const E = AB.cur().exp, c = AB.cur().canvases[0]; for (let i = 0; i < secs * 60; i++) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, i / 60, 1 / 60); } return E; };
      const rows = E => [...E.tbl.tBodies[0].rows].filter(r => !r.classList.contains('is-blank')).length;
      const pumpOnce = (R, up, down) => { const G = window.GasLab.pumpGeo(R.kind === 'E' ? 668 : 640, R.S.hp);
        R.down(R.kind === 'E' ? 668 : 640, G.handleY); R.move(0, G.handleY + up); run(0.1); R.move(0, G.handleY + down); run(0.1); R.up(); run(1.6); };
      AB.apply(document.getElementById('p2-expA'), true);
      let E = AB.cur().exp, R = E.rig;
      ok(document.querySelectorAll('#stage .ab-card').length === 0, 'experiment A: no question on the stage, only the simulation');
      ok(rows(E) === 1 && E.steps.index === 0 && R.S.n === 4, 'experiment A: one reading and 4 particles at the start');
      for (let i = 0; i < 4; i++) { pumpOnce(R, 0, 130); pumpOnce(R, 0, -130); }
      ok(R.S.n === 8 && E.steps.index === 1 && rows(E) === 2 && /2\.00 atm/.test(E.tbl.textContent), 'experiment A: four strokes of the pump handle give 8 particles, 2.00 atm, Next step 1 and two readings (' + R.S.n + ' particles)');
      ok(Math.abs(R.S.needle - 2) < 0.02, 'experiment A: the gauge needle settles on 2 atm (' + R.S.needle.toFixed(3) + ')');
      E.rng.value = 12; E.rng.dispatchEvent(new Event('input')); run(12);
      ok(R.S.n === 12 && E.steps.index === 2 && rows(E) === 3 && /3\.00 atm/.test(E.tbl.textContent) && !R.busy, 'experiment A: the slider to 12 particles runs the pump to 12, Next step 2, three readings');
      E.steps.back(); run(6);
      ok(R.S.n === 8 && +E.rng.value === 8 && rows(E) === 3 && E.steps.index === 1, 'experiment A: Back lets gas out through the valve to 8 particles; the slider follows and the readings taken stay');
      const cx = R.S.n; R.down(640, 250); run(3);
      ok(R.S.n === cx + 1, 'experiment A: a click on the pump is one stroke, one more particle');
      // B: the knob heats the gas a little at a time
      AB.apply(document.getElementById('p2-expB'), true);
      E = AB.cur().exp; R = E.rig; run(0.2);
      const kn = R.S.kn; R.down(kn.x - 10, kn.y + 10); R.move(kn.x, kn.y - 20); R.move(kn.x + 10, kn.y + 14); R.up(); run(0.5);
      const midT = R.S.T; run(8);
      ok(R.S.knob === 1 && midT > 210 && midT < 590 && R.S.T === 600 && E.steps.index === 2 && rows(E) === 3, 'experiment B: the knob turned all the way warms the gas to 600 K over time (' + Math.round(midT) + ' K after half a second), three readings');
      E.steps.back(); run(8);
      ok(R.S.T === 400 && Math.abs(R.model().P - 2) < 1e-9 && E.steps.index === 1, 'experiment B: Back turns the knob down to 400 K, 2.00 atm');
      // C: the balloon grows with each stroke, the air outside bounces off it
      AB.apply(document.getElementById('p2-expC'), true);
      E = AB.cur().exp; R = E.rig; run(0.5); const r0 = R.S.r;
      E.steps.all(); run(12);
      ok(R.S.n === 12 && Math.abs(R.model().V - 3) < 1e-9 && R.S.r > 1.6 * r0 && rows(E) === 3, 'experiment C: Show all pumps to 12 particles, 3 units, and the balloon grows (' + r0.toFixed(0) + ' to ' + R.S.r.toFixed(0) + ' px)');
      // D, E
      AB.apply(document.getElementById('p2-expD'), true);
      E = AB.cur().exp; R = E.rig; E.steps.next(); run(8);
      ok(R.S.T === 400 && Math.abs(R.model().V - 2) < 1e-9 && E.steps.index === 1, 'experiment D: Next step heats the balloon to 400 K, 2 units');
      AB.apply(document.getElementById('p2-expE'), true);
      E = AB.cur().exp; R = E.rig; run(0.2);
      for (let i = 0; i < 6; i++) { pumpOnce(R, 0, -130); pumpOnce(R, 0, 130); }
      ok(R.S.nAir === 6 && E.steps.index === 1 && /0\.50 atm/.test(E.tbl.textContent) && Math.abs(R.model().V - 2) < 1e-9, 'experiment E: six strokes of the vacuum pump leave 6 particles of air, 0.50 atm, 2 units (' + R.S.nAir + ')');
      E.steps.next(); run(10);
      ok(R.S.nAir === 4 && E.steps.index === 2 && rows(E) === 3, 'experiment E: Next step pumps on to 0.33 atm');
      E.steps.reset(); run(10);
      ok(R.S.nAir === 12 && Math.abs(R.S.needle - 1) < 0.02, 'experiment E: back to the start lets the air back into the jar, 1.00 atm');
    })();
    // Part 6: adding gases updates the sum
    AB.apply(document.getElementById('p6-add'), true);
    (function () {
      const btns = document.querySelectorAll('#right .gas-add .btn'), sum = document.querySelector('#right .gas-sum');
      btns[0].click(); btns[0].click(); btns[1].click();
      ok(/0\.10 atm \+ 0\.05 atm = <b>0\.15 atm/.test(sum.innerHTML), 'partial pressures: 2 N₂ and 1 O₂ give 0.10 + 0.05 = 0.15 atm (' + sum.textContent + ')');
      AB.cur().steps.all();
      ok(/1\.00 atm/.test(sum.textContent) && AB.cur().mix.Ar === 2, 'partial pressures: Next step makes air, 1.00 atm');
    })();
    // the practice checks itself
    AB.apply(document.getElementById('p4-turn'), true);
    (function () {
      const items = document.querySelectorAll('#right .st-item');
      const n = items[0]; n.querySelector('.st-in').value = '121.9'; n.querySelector('.btn.primary').click();
      ok(n.classList.contains('is-right') && /122 mL/.test(n.querySelector('.st-say').textContent), 'Mile High: 121.9 mL is green, with the note that 3 sig figs give 122 mL');
      n.querySelector('.st-in').value = '82.0'; n.querySelector('.btn.primary').click();
      ok(n.classList.contains('is-wrong'), 'Mile High: 82.0 mL (P upside down) is red');
      const a5 = items[6]; a5.querySelector('.st-in').value = '9.64e22'; a5.querySelector('.btn.primary').click();
      ok(a5.classList.contains('is-right'), 'plan 5b: 9.64e22 atoms is right');
      const pick = [...items].find(i => i.classList.contains('st-pick')); pick.querySelector('.st-pick-opt').click();
      ok(pick.classList.contains('is-right'), 'plan 4: N₂ is right');
    })();
    // the last check: units in a gas law substitution are crossed out only on the last step
    AB.apply(document.getElementById('p4-ex-boyle'), true);
    (function () {
      const st = AB.cur().steps, grid = document.getElementById('grid');
      st.reset(); for (let i = 0; i < 7; i++) st.next();
      const held = grid.classList.contains('ua-hold') && !grid.classList.contains('ua-checked');
      st.next();
      ok(held && grid.classList.contains('ua-checked') && st.index === st.length, 'diver: atm stays visible until the last step crosses it out (' + st.length + ' steps)');
    })();
    // presentation view steps over every section, practice included
    document.getElementById('learnToggle').click();
    AB.apply(document.getElementById('p1-brief'), true);
    const seen = [];
    for (let i = 0; i < 400; i++) { document.getElementById('learnNext').click(); seen.push(AB.active().id); }
    ok(prac.every(id => seen.indexOf(id) >= 0) && seen.indexOf('p8-dev') >= 0, 'presentation view reaches every section and every practice section');
    document.getElementById('learnToggle').click();
    const pre = document.createElement('pre'); pre.textContent = out.join('\n'); document.body.appendChild(pre);
  }
  if (new URLSearchParams(location.search).has('selftest')) setTimeout(() => {
    try { run(); } catch (e) { const pre = document.createElement('pre'); pre.textContent = out.concat(['FAIL the self-test stopped: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')]).join('\n'); document.body.appendChild(pre); }
  }, 400);
})();
