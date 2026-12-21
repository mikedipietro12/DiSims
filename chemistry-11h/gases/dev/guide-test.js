/* Self-test for the Gas Chemistry Guide (guide.html). Run through
   dev/run.html?page=guide.html&test=guide-test.js&selftest (.claude/scripts/run-page.sh prints the PASS / FAIL lines).
   Checks every worked and practice answer against the class constants (R = 0.08206, K = °C + 273, 1 atm = 101.3 kPa),
   that every scene draws at in-between states, that every section and tab loads, that no teaching section has question
   cards, that the experiments and the four laws (Part 5.3) work by hand and can be undone, that the laws' graphs take
   any pair of axes, and that presentation view reaches every practice section. */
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
      ['Boyle demo 60 → 20 mL', window.GasLaws.LAWS.boyle.levels.map(v => window.GasLaws.LAWS.boyle.at(v).P.toFixed(2)).join(' '), '1.00 1.20 1.50 2.00 3.00'],
      ['Boyle n', f3(window.GasLaws.LAWS.boyle.at(60).n), '0.00250'],
      ['Avogadro demo', window.GasLaws.LAWS.avogadro.levels.map(n => window.GasLaws.LAWS.avogadro.at(n).V.toFixed(1)).join(' '), '11.2 22.4 33.6 44.8'],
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
      ['u_rms', [[300, 28], [1200, 28], [300, 4], [300, 44], [300, 16]].map(([T, m]) => Math.round(GD.urms(T, m))).join(' '), '517 1034 1368 412 684'],
      ['u_rms four curves', [[300, 16], [1200, 16], [1200, 4], [1200, 131.3]].map(([T, m]) => Math.round(GD.urms(T, m))).join(' '), '684 1368 2735 477']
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
      ['together', 4, (f) => window.GasLaws.together(g, 760, window.GasLaws.TOGETHER_H, f)],
      ['stp', 1, (f, t, s) => GD.stpScene(g, 760, 330, f, t, s)],
      ...['bag', 'diver', 'freezer', 'can', 'weather'].map(k => ['stack ' + k, 5, (f, t, s) => GD.stackScene(g, 760, 290, f, t, s, { pic: k, consts: ['n'], result: k === 'bag' ? 'P₁V₁ = P₂V₂' : ['V₁', 'V₂', 'T₁', 'T₂'] })]),
      ['given', 1, (f, t, s) => GD.givenScene(g, 760, 320, f, t, s, { vars: [['P', '1 atm', null, 0.5], ['V', '1 L', null, 0.5], ['T', '1 K', null, 0.5], ['n', '?', '1 mol', 0.5]] })],
      ['mix', 1, (f, t, s) => GD.mixScene(g, 760, 300, f, t, s, { N2: 12, O2: Math.round(f * 6), Ar: 2 }, { hi: 'O2' })],
      ['real', 1, (f, t, s) => GD.realScene(g, 760, 340, f, t, s)],
      ['water collect', 3, (f, t, s) => GD.waterScene(g, 760, 350, f, t, s, 'collect')], ['water temp', 1, (f, t, s) => GD.waterScene(g, 760, 430, f, t, s, 'temp', { T: 15 + Math.round(f * 15) })],
      ['levels', 3, (f, t, s) => GD.levelsScene(g, 760, 440, f, t, s)], ['propane', 3, (f, t, s) => GD.propaneScene(g, 760, 275, f, t, s)], ['airbag', 3, (f, t, s) => GD.airbagScene(g, 760, 275, f, t, s)], ['kmt', 4, (f, t, s) => GD.kmtScene(g, 760, 360, f, t, s)],
      ['marks', 3, (f) => GD.marksScene(g, 760, 340, f)], ['energy', 1, (f, t, s) => GD.energyScene(g, 760, GD.KE.H, t, s, GD.KE.min + f * (GD.KE.max - GD.KE.min))],
      ['speed', 3, (f, t, s) => GD.speedScene(g, 760, 340, f, t, s, [{ g: 'CO2', T: 300 }, { g: 'N2', T: 300 }, { g: 'He', T: 300 }], { vmax: 3000 })],
      ['deviation', 2, (f, t, s) => GD.deviationScene(g, 760, 310, f, t, s)]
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
    // no question cards on any teaching section (teacher, 2026-12-08: the experiments and the four laws are simulation only)
    const withCards = () => false;
    ids.filter(id => prac.indexOf(id) < 0).forEach(id => {
      AB.apply(document.getElementById(id), true);
      const n = document.querySelectorAll('#stage .ab-card').length;
      ok(withCards(id) ? n > 0 : n === 0, id + ': ' + (withCards(id) ? n + ' prediction card(s)' : 'no question cards'));
    });
    // presentation view: no sentences on the teaching stages (only cards, controls, equations and the step bar)
    // the experiments (GasLab): discovery only (teacher, 2026-12-08): the rig and nothing else on the stage, and every
    // change can be undone: the release valve (A, C), the knob back down (B, D), the air valve (E)
    (function () {
      const run = (secs) => { const c = AB.cur().canvases[0]; for (let i = 0; i < secs * 60; i++) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, i / 60, 1 / 60); } };
      const bare = k => { const st = document.getElementById('stage'), sec = AB.cur().sec;
        ok(!st.querySelector('.ab-card, .gas-table, .gas-ctl, input[type=range]') && st.querySelectorAll('button.gas-reveal').length === 1 && !(sec && sec.tabs) && !AB.cur().exp.steps,
          'experiment ' + k + ': only the simulation (no readings, slider, Next step, questions or tabs)'); };
      const pumpOnce = (R, up, down) => { const G = window.GasLab.pumpGeo(640, R.S.hp);
        R.down(640, G.handleY); R.move(0, G.handleY + up); run(0.1); R.move(0, G.handleY + down); run(0.1); R.up(); run(1.6); };
      // a valve: find it by its hit area and click it
      const valve = R => { for (let y = 20; y < 360; y += 2) for (let x = 20; x < 740; x += 2) { R.S.hover = ''; R.move(x, y); if (R.S.hover === 'valve') return [x, y]; } return null; };
      AB.apply(document.getElementById('p2-expA'), true);
      let R = AB.cur().exp.rig; bare('A');
      ok(R.S.n === 4, 'experiment A: 4 strokes of gas (16 particles) at the start');
      const ex = AB.cur().exp, cvA = AB.cur().canvases[0];
      ok(!R.tiles && cvA.h === window.GasLab.H_BARE && /Show variables/.test(ex.btn.textContent), 'experiment A: the variable tiles start hidden, the picture cropped under the bench');
      ex.btn.click(); run(0.1);
      ok(R.tiles && cvA.h === window.GasLab.H && cvA.cv.height === 2 * window.GasLab.H && ex.btn.parentNode === cvA.cv.parentNode && /Hide variables/.test(ex.btn.textContent), 'experiment A: Show variables brings in the tiles and grows the picture');
      ex.btn.click();
      ok(!R.tiles && cvA.h === window.GasLab.H_BARE, 'experiment A: Hide variables hides them again');
      for (let i = 0; i < 4; i++) { pumpOnce(R, 0, 130); pumpOnce(R, 0, -130); }
      ok(R.S.n === 8 && Math.abs(R.S.needle - 2) < 0.02, 'experiment A: four strokes of the pump handle give 8 strokes of gas (32 particles) and the sensor settles on 2 atm (' + R.S.n + ', ' + R.S.needle.toFixed(3) + ')');
      for (let i = 0; i < 6; i++) { pumpOnce(R, 0, 130); pumpOnce(R, 0, -130); }
      ok(R.S.n === 12, 'experiment A: the pump stops adding at 48 particles, 3 atm (' + R.S.n + ')');
      let v = valve(R); ok(!!v, 'experiment A: the release valve can be found and clicked');
      R.down(...v); R.up(); run(0.7); R.down(...v); R.up(); const mid = R.S.n; run(2);
      ok(mid < 12 && mid > 4 && R.S.n === mid && !R.S.valve, 'experiment A: the release valve lets gas out while open and stops when clicked again (' + mid + ' strokes)');
      R.down(...v); R.up(); run(6);
      ok(R.S.n === 4 && !R.S.valve && Math.abs(R.S.needle - 1) < 0.02, 'experiment A: left open, the valve lets gas out until 1 atm, then closes');
      const cx = R.S.n; R.down(640, 250); run(3);
      ok(R.S.n === cx + 1, 'experiment A: a click on the pump is one stroke, four more particles');
      // B: the knob heats the gas a little at a time, and turned back down cools it
      AB.apply(document.getElementById('p2-expB'), true);
      R = AB.cur().exp.rig; bare('B'); run(0.2);
      const kn = R.S.kn; R.down(kn.x - 10, kn.y + 10); R.move(kn.x, kn.y - 20); R.move(kn.x + 10, kn.y + 14); R.up(); run(0.5);
      const midT = R.S.T; run(8);
      ok(R.S.knob === 1 && midT > 210 && midT < 590 && R.S.T === 600 && Math.abs(R.model().P - 3) < 1e-9, 'experiment B: the knob turned all the way warms the gas to 600 K over time (' + Math.round(midT) + ' K after half a second), 3 atm');
      R.down(kn.x + 10, kn.y + 14); R.move(kn.x, kn.y - 20); R.move(kn.x - 10, kn.y + 10); R.up(); run(8);
      ok(R.S.T === 200 && Math.abs(R.model().P - 1) < 1e-9, 'experiment B: the knob turned back down cools the gas to 200 K, 1 atm (' + Math.round(R.S.T) + ' K)');
      // C: the balloon grows with each stroke and shrinks through the release valve
      AB.apply(document.getElementById('p2-expC'), true);
      R = AB.cur().exp.rig; bare('C'); run(0.5); const r0 = R.S.r;
      for (let i = 0; i < 8; i++) { pumpOnce(R, 0, 130); pumpOnce(R, 0, -130); }
      run(2);
      ok(R.S.n === 12 && Math.abs(R.model().V - 3) < 1e-9 && R.S.r > 1.6 * r0, 'experiment C: pumping to 48 particles gives 3 units, and the balloon grows (' + r0.toFixed(0) + ' to ' + R.S.r.toFixed(0) + ' px)');
      v = valve(R); ok(!!v, 'experiment C: the release valve can be found');
      if (v) { R.down(...v); R.up(); run(6); }
      ok(R.S.n === 4 && Math.abs(R.model().V - 1) < 1e-9 && !R.S.valve, 'experiment C: the release valve lets the balloon back down to 1 unit');
      // D: up and back down
      AB.apply(document.getElementById('p2-expD'), true);
      R = AB.cur().exp.rig; bare('D'); R.setValue(400); run(8);
      ok(R.S.T === 400 && Math.abs(R.model().V - 2) < 1e-9, 'experiment D: heating the balloon to 400 K gives 2 units');
      // E: the electric pump's on / off button, then the air valve lets the room air back in
      AB.apply(document.getElementById('p2-expE'), true);
      R = AB.cur().exp.rig; bare('E'); run(0.2);
      const pw = R.S.pw; R.down(pw.x, pw.y); R.up(); run(0.6 * 6 + 0.1); R.down(pw.x, pw.y); R.up(); const nOff = R.S.nAir; run(2);
      ok(nOff < 12 && nOff > 4 && R.S.nAir === nOff && !R.S.motor, 'experiment E: the pump pulls air out while on and stops when turned off (' + nOff + ' strokes of air left)');
      R.down(pw.x, pw.y); R.up(); run(10);
      ok(R.S.nAir === 4 && R.S.motor && Math.abs(R.model().V - 3) < 1e-9, 'experiment E: left on, the pump stops taking air at 0.33 atm, 3 units (' + R.S.nAir + ')');
      R.down(pw.x, pw.y); R.up();
      v = valve(R); ok(!!v, 'experiment E: the air valve can be found');
      if (v) { R.down(...v); R.up(); run(6); }
      ok(R.S.nAir === 12 && Math.abs(R.S.needle - 1) < 0.02 && !R.S.valve, 'experiment E: the air valve lets the air back into the chamber, 1.00 atm, then closes');
    })();
    // Part 3: the four laws, worked by hand one reading at a time; the students pick the graph's axes (teacher, 2026-12-08)
    (function () {
      const LAWS = window.GasLaws.LAWS;
      const run = secs => { const c = AB.cur().canvases[0]; for (let i = 0; i < secs * 60; i++) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, i / 60, 1 / 60); } };
      [['boyle', 'V', 'P'], ['charles', 'T', 'V'], ['gay', 'T', 'P'], ['avogadro', 'n', 'V']].forEach(([k, ind, dep]) => {
        AB.apply(document.getElementById('p3-' + k), true);
        const cur = AB.cur(), R = cur.law, st = document.getElementById('stage');
        ok(!!R && !st.querySelector('.ab-card') && cur.steps && cur.steps.length === 1, k + ': the rig, no question cards, and Next step shows only the equation');
        const fwd = st.querySelector('.gas-law-move .btn.primary'), back = st.querySelector('.gas-law-move .btn:not(.primary)');
        run(0.1);
        ok(back.disabled && !fwd.disabled && R.readings().length === 1 && !R.S.ax.x && !R.S.ax.y, k + ': starts at the first reading with both axes empty');
        for (let i = 1; i < R.N; i++) { fwd.click(); run(1.2); }
        const rd = R.readings(), L = LAWS[k];
        ok(rd.length === R.N && fwd.disabled && rd.every((v, i) => Math.abs(v[ind] - L.levels[i]) < 1e-9), k + ': ' + R.N + ' readings, one per step (' + rd.map(v => +v[ind].toFixed(3)).join(', ') + ')');
        const vs = rd.map(v => v[dep]), con = ['P', 'V', 'T', 'n'].filter(s => s !== ind && s !== dep);
        ok(con.every(s => rd.every(v => Math.abs(v[s] - rd[0][s]) < 1e-12)) && vs.every((v, i) => !i || v > vs[i - 1]),
          k + ': ' + dep + ' changes with ' + ind + ' and ' + con.join(', ') + ' stay constant');
        // the axes: click the axis label on the graph, then pick from its menu (no axis rows under the picture)
        const AX = cur.axes, pick = (w, sym) => { AX.btn[w].click(); const it = AX.menu.querySelector('[data-sym="' + sym + '"]'); const shown = !AX.menu.hidden && AX.menu.children.length === 4; it.click(); return shown; };
        ok(!st.querySelector('.gas-law-axis') && AX.btn.x.closest('.ab-canvas-wrap') === cur.canvases[0].cv.parentNode && AX.menu.hidden, k + ': the axis buttons sit on the picture, menu closed');
        const shownX = pick('x', ind), shownY = pick('y', dep); run(0.1);
        ok(shownX && shownY && AX.menu.hidden && R.S.ax.x === ind && R.S.ax.y === dep && /pressure|volume|temperature|amount/.test(AX.btn.x.getAttribute('aria-label')), k + ': ' + dep + ' against ' + ind + ' picked from the axis menus');
        AX.btn.y.click(); const onY = AX.menu.querySelector('.is-on'); AX.btn.y.click();
        ok(onY && onY.dataset.sym === dep && AX.menu.hidden, k + ': the menu marks the variable on that axis, and the label closes it again');
        pick('y', ind); run(0.1);
        ok(R.S.ax.y === ind && R.S.ax.x === dep, k + ': the same variable on the other axis swaps them');
        pick('x', con[0]); run(0.1);
        ok(R.S.ax.x === con[0] && /against/.test(cur.canvases[0].cv.getAttribute('aria-label')), k + ': a constant variable can go on an axis too (' + R.S.ax.y + ' against ' + con[0] + ')');
        back.click(); run(1.2); st.querySelector('.gas-law-clear').click(); run(0.1);
        ok(R.level() === R.N - 2 && R.readings().length === 1, k + ': back one step, then Clear graph keeps only the reading we are at');
      });
      // the hands: the syringe's thumb press drags to the next mark; the knob turns to the next step; a click on the tank adds gas
      AB.apply(document.getElementById('p3-boyle'), true);
      let R = AB.cur().law; run(0.1);
      let px = null; for (let x = 200; x < 480 && px == null; x += 2) { R.S.hover = ''; R.move(x, 114); if (R.S.hover === 'press') px = x; }
      ok(px != null, 'boyle: the thumb press can be grabbed');
      if (px != null) { R.down(px + 10, 114); R.move(px + 10 - 3.2 * 20, 114); R.up(); run(2); }
      ok(R.level() === 2 && Math.abs(R.vars().V - 40) < 1e-9, 'boyle: dragging the plunger in by 20 mL goes to 40 mL (' + R.vars().V.toFixed(1) + ' mL)');
      AB.apply(document.getElementById('p3-charles'), true);
      R = AB.cur().law; run(0.1);
      const kn = R.hit.knob;
      ok(!!kn, 'charles: the hot plate knob is drawn');
      R.down(kn.x, kn.y - 10); R.move(kn.x + 20, kn.y + 20); run(0.1); const top = R.level(); R.move(kn.x - 20, kn.y + 20); R.up(); run(4);
      ok(top === R.N - 1 && R.level() === 0 && R.vars().T === 273, 'charles: the knob turned all the way up goes to 423 K, and back down to 273 K');
      AB.apply(document.getElementById('p3-avogadro'), true);
      R = AB.cur().law; run(0.1); R.down(60, 220); R.up(); run(1.2);
      ok(R.level() === 1 && Math.abs(R.vars().n - 1) < 1e-9, 'avogadro: a click on the tank adds 0.50 mol');
    })();
    // Part 2 around the experiments: the table to copy before them, the five rigs running on their own after them
    AB.apply(document.getElementById('p2-task'), true);
    ok(AB.cur().canvases.length === 1 && !document.querySelector('#stage .ab-card'), 'p2-task: the table to copy, no questions');
    AB.apply(document.getElementById('p2-summary'), true);
    (function () {
      const c = AB.cur().canvases[0];
      ok(!!c && c.h === window.GasLab.SUM_H, 'p2-summary: one picture, ' + window.GasLab.SUM_H + ' tall');
      let err = null; try { for (let i = 0; i < 12 * 60; i++) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, i / 60, 1 / 60); } } catch (e) { err = e; }
      ok(!err, 'p2-summary: the five rigs run back and forth for 12 seconds' + (err ? ' (' + err.message + ')' : ''));
      ok(/A, adding gas to a rigid flask: n independent, P dependent/.test(c.cv.getAttribute('aria-label')), 'p2-summary: the picture names each experiment\'s variables');
    })();
    // Part 6: adding gases updates the sum
    AB.apply(document.getElementById('p6-add'), true);
    (function () {
      const btns = document.querySelectorAll('#right .gas-add .btn'), sum = document.querySelector('#right .gas-sum');
      ok(AB.cur().mix.N2 === 12 && /0\.60 atm/.test(sum.textContent), 'partial pressures: the box starts with 12 N₂, 0.60 atm (no slide starts blank)');
      [...btns].find(b => /Empty/.test(b.textContent)).click();
      btns[0].click(); btns[0].click(); btns[1].click();
      ok(/0\.10 atm \+ 0\.05 atm = <b>0\.15 atm/.test(sum.innerHTML), 'partial pressures: 2 N₂ and 1 O₂ give 0.10 + 0.05 = 0.15 atm (' + sum.textContent + ')');
      AB.cur().steps.all();
      ok(/1\.00 atm/.test(sum.textContent) && AB.cur().mix.Ar === 2, 'partial pressures: Next step makes air, 1.00 atm');
    })();
    // Part 8: the energy curve keeps its area, and the slider and a drag both set the temperature
    AB.apply(document.getElementById('p8-energy'), true);
    (function () {
      const KE = GD.KE, E = AB.cur().energy, c = AB.cur().canvases[0];
      const area = kT => { let s = 0; for (let x = 0.005; x < KE.Emax; x += 0.01) s += KE.pdf(x, kT) * 0.01; return s; };
      ok([KE.min, KE.start, KE.max].every(k => Math.abs(area(k) - 1) < 0.01), 'energy curve: the same area at every temperature');
      ok(KE.mu(KE.max) > KE.mu(KE.min) && KE.pdf(KE.mu(KE.max), KE.max) < KE.pdf(KE.mu(KE.min), KE.min) * 0.5, 'energy curve: hotter moves the average right and lowers the peak');
      E.rng.value = 0; E.rng.dispatchEvent(new Event('input'));
      ok(Math.abs(E.o.kT - KE.min) < 1e-9, 'energy: the slider all the way left is the coldest');
      const r = c.cv.getBoundingClientRect(), ev = (type, px) => c.cv.dispatchEvent(new PointerEvent(type, { clientX: r.left + px / c.w * r.width, clientY: r.top + 150 / c.h * r.height, pointerId: 1, bubbles: true }));
      ev('pointerdown', 200); ev('pointermove', 400); ev('pointerup', 400);
      ok(E.o.kT > KE.min + 0.2 && +E.rng.value > 0, 'energy: dragging the curve right makes it hotter and moves the slider (' + E.o.kT.toFixed(2) + ')');
      let err = null; try { for (let i = 0; i < 120; i++) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, i / 60, 1 / 60); } } catch (e) { err = e; }
      ok(!err, 'energy: the molecules run under the curve' + (err ? ' (' + err.message + ')' : ''));
    })();
    // Part 8 u_rms: the sliders set T and M, the letters grow with their values, and u_rms is worked out from them
    AB.apply(document.getElementById('p8-urms'), true);
    (function () {
      const U = AB.cur().urms, fs = k => parseFloat(U.eq.querySelector('[data-v="' + k + '"]').style.fontSize);
      const stp = AB.cur().steps; ok(!!stp && stp.length === 3, 'u_rms: the first curve is there from the start, the other three come in on Next step');
      ok(/684 m\/s/.test(U.out.textContent), 'u_rms: CH₄ at 300 K starts at 684 m/s (' + U.out.textContent + ')');
      const t0 = fs('T'), u0 = fs('u');
      U.T.value = 1200; U.T.dispatchEvent(new Event('input'));
      ok(/1368 m\/s/.test(U.out.textContent) && fs('T') > t0 && fs('u') > u0, 'u_rms: 4 × T gives 2 × u_rms, 1368 m/s, and T and u_rms grow');
      const m0 = fs('M'), u1 = fs('u');
      U.M.value = 131.3; U.M.dispatchEvent(new Event('input'));
      ok(/477 m\/s/.test(U.out.textContent) && fs('M') > m0 && fs('u') < u1, 'u_rms: Xe at 1200 K is 477 m/s; M grows and u_rms shrinks');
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
