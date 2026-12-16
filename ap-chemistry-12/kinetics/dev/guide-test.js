/* Self-test for Kinetics Guide 1 (guide-1.html). Run through
   dev/run.html?page=guide-1.html&test=guide-test.js&selftest (.claude/scripts/run-page.sh prints the PASS / FAIL lines).
   Checks every worked answer and model number against the build plan, the mechanisms (overall equations, intermediates,
   catalysts, activated complexes), that every scene draws, that the particle demos show what they teach, that every
   section and tab loads, that the rate hover reads out, and that presentation view reaches every section. */
(function () {
  'use strict';
  const out = [];
  const ok = (cond, msg) => out.push((cond ? 'PASS ' : 'FAIL ') + msg);
  function run() {
    const KC = window.KinChem, D = window.KinDraw, KL = window.KinLab, W = KC.WORK;
    const s2 = v => KC.sig(v, 2), s3 = v => KC.sig(v, 3);
    // ---------- worked answers ----------
    [['Mg rate g/min', s2(W.mgRate), '0.24'], ['Mg rate mol/s', KC.sci(W.mgMolS), '1.6 × 10⁻⁴'], ['Zn time', s3(W.znTime), '80.0'],
      ['O₂ rate', s2(W.o2Rate), '0.43'], ['NH₃ rate', s2(W.nh3Rate), '1.0'], ['[H₂] whole run', s2(W.h2Whole), '−0.0037'],
      ['practice CaCO₃', s2(2.50 / 4.0) + ' / ' + KC.sci(0.63 / 100.1 / 60), '0.63 / 1.0 × 10⁻⁴'], ['practice Mg time', s3(1.50 / 0.0120), '125'],
      ['practice H₂ rate', s2(0.024 * 3 / 2), '0.036'], ['practice CO₂ g/s', s2(0.50 / 44.0 * 3 * 44.0), '1.5'],
      ['practice N₂O₅', KC.sci((0.0142 - 0.0169) / 100), '−2.7 × 10⁻⁵'], ['practice tangent', s2((0.46 - 0.10) / 60), '0.0060'],
      ['practice 10 °C', KC.sci(4.0e-3 * 4) + ' / ' + KC.sci(4.0e-3 / 2), '1.6 × 10⁻² / 2.0 × 10⁻³'],
      ['reading a PE diagram', [KC.READ.eaF, KC.READ.eaR, KC.READ.dH].join(' '), '70 40 30']
    ].forEach(([what, got, want]) => ok(got === want, 'answer ' + what + ': ' + got));
    // ---------- the [H₂] curve passes through every reading ----------
    ok(KC.H2.ts.every((t, i) => Math.abs(KC.H2.f(t) - KC.H2.ys[i]) < 1e-9), '[H₂] curve passes through the plan’s readings');
    ok(KC.H2.df(100) < KC.H2.df(400) && KC.H2.df(400) < 0, '[H₂] tangent at 100 s (' + s2(KC.H2.df(100)) + ') is steeper than at 400 s (' + s2(KC.H2.df(400)) + ')');
    KC.FOUR.vol.forEach(S => ok(S.ts.every((t, i) => Math.abs(S.f(t) - S.ys[i]) < 1e-9), 'H₂ volume curve ' + S.lab + ' passes through its readings'));
    // ---------- sensor models (plan's table) ----------
    const Sn = k => KC.sensor(k);
    [['pH', Sn('ph').f(0).toFixed(2) + ' → ' + Sn('ph').f(300).toFixed(2), '1.00 → 2.04'],
      ['CO₂', Math.round(Sn('co2').f(0)) + ' → ' + Math.round(Sn('co2').f(1e4)), '400 → 48000'],
      ['O₂', Sn('o2').f(0).toFixed(1) + ' → ' + Sn('o2').f(1e4).toFixed(1), '20.9 → 27.2'],
      ['conductivity', Math.round(Sn('cond').f(0)) + ' → ' + Math.round(Sn('cond').f(1e4)), '21300 → 6450'],
      ['balance', Sn('mass').f(0).toFixed(2) + ' → ' + Sn('mass').f(300).toFixed(2), '152.40 → 151.55'],
      ['colorimeter', Sn('color').f(0).toFixed(3) + ' → ' + Sn('color').f(600).toFixed(3), '0.800 → 0.073'],
      ['temperature', Sn('temp').f(0).toFixed(1) + ' → ' + Sn('temp').f(1e4).toFixed(1), '21.0 → 44.0'],
      ['CO₂ end (0.0039 mol in 2.0 L)', String(Math.round(0.0039 * 24.5 / 2.0 * 1e6 / 1000)), '48'],
      ['temperature rise (9.6 kJ into 100 g)', (0.50 / 24.3 * 467 * 1000 / (100 * 4.18)).toFixed(1), '23.0'],
      ['CO₂ lost on the balance', (2.00 / 100.1 * 44.0).toFixed(3), '0.879']
    ].forEach(([what, got, want]) => ok(got === want, 'sensor ' + what + ': ' + got));
    ok(KC.SENSORS.every(S => S.up === S.f(S.span) > S.f(0)), 'every sensor’s “up or down” card matches its curve');
    // the copper penny in concentrated HNO₃, measured every way
    const Cu = k => KC.cuSensor(k), end = (k, d) => Cu(k).f(0).toFixed(d) + ' → ' + Cu(k).f(1e4).toFixed(d);
    [['balance', end('mass', 2), '62.70 → 59.08'], ['pressure', end('pres', 1), '101.3 → 199.8'], ['conductivity', end('cond', 0), '520 → 302'],
      ['colorimeter', end('color', 3), '0.030 → 0.750'], ['pH', end('ph', 2), '-1.20 → -0.90'], ['temperature', end('temp', 1), '21.0 → 31.0'],
      ['NO₂ lost on the balance', (2 * 2.50 / 63.5 * 46.0).toFixed(2), '3.62'], ['HNO₃ used (mol)', (4 * 2.50 / 63.5).toFixed(3), '0.157']
    ].forEach(([what, got, want]) => ok(got === want, 'copper ' + what + ': ' + got));
    ok(KC.CU_SENSORS.map(S => S.key).join(' ') === 'mass pres cond color ph temp', 'copper: balance, pressure, conductivity, colorimeter, pH, temperature (no CO₂ or O₂ sensor)');
    ok(KC.CU_SENSORS.every(S => S.up === S.f(S.span) > S.f(0)), 'every copper sensor’s “up or down” card matches its curve');
    KC.CU_SENSORS.forEach(S => { const h = 1e-3, t = S.span / 3; ok(Math.abs((S.f(t + h) - S.f(t - h)) / (2 * h) - S.df(t)) < 1e-4 * Math.max(1, Math.abs(S.df(t))), 'copper ' + S.name + ': slope df matches the curve'); });
    KC.SENSORS.forEach(S => { const h = 1e-3, t = S.span / 3; ok(Math.abs((S.f(t + h) - S.f(t - h)) / (2 * h) - S.df(t)) < 1e-4 * Math.max(1, Math.abs(S.df(t))), S.name + ': slope df matches the curve'); });
    // ---------- the share past Ea ----------
    ok(KC.sci(KC.frac(53, 298)) === '2.7 × 10⁻⁹' && KC.sci(KC.frac(53, 308)) === '5.4 × 10⁻⁹', 'share past Ea: ' + KC.sci(KC.frac(53, 298)) + ' at 25 °C, ' + KC.sci(KC.frac(53, 308)) + ' at 35 °C');
    ok((KC.frac(53, 308) / KC.frac(53, 298)).toFixed(1) === '2.0', '10 °C from 25 °C doubles the share past Ea');
    ok(Math.abs(Math.sqrt(308 / 298) - 1) < 0.02, 'collisions rise by less than 2% from 25 to 35 °C');
    // ---------- mechanisms ----------
    const eqStr = e => e.l.map(s => s.join(' ')).sort().join(' + ') + ' → ' + e.r.map(s => s.join(' ')).sort().join(' + ');
    Object.keys(KC.MECH).forEach(k => { const m = KC.MECH[k]; ok(eqStr(KC.overall(m)) === eqStr(m.overall), 'mechanism ' + k + ': the steps add up to ' + eqStr(m.overall)); });
    const R = k => KC.roles(KC.MECH[k]).roles, names = (k, r) => Object.keys(R(k)).filter(f => R(k)[f] === r).sort().join(', ');
    [['hbr', 'intermediate', 'HOBr, HOOBr'], ['ocl', 'catalyst', 'H₂O'], ['ocl', 'intermediate', 'HOCl, HOI, OH⁻'], ['iodide', 'intermediate', 'HOI, OH⁻'],
      ['ozone', 'catalyst', 'Cl'], ['ozone', 'intermediate', 'ClO'], ['so3', 'catalyst', 'V₂O₅'], ['formic', 'catalyst', 'H⁺'], ['no2', 'intermediate', 'NO₃']
    ].forEach(([k, r, want]) => ok(names(k, r) === want, k + ' ' + r + 's: ' + names(k, r)));
    KC.MECH.hbr.steps.concat(KC.MECH.no2.steps).forEach(s => ok(KC.sameAtoms(KC.atoms(s.cx), KC.stepAtoms(s)), 'activated complex ' + s.cx + ' has every atom of its step'));
    ok(KC.sameAtoms(KC.atoms('H₄O₂Br₄'), KC.stepAtoms(KC.MECH.hbr.steps[2])), 'step 3 card: H₄O₂Br₄');
    // ---------- every scene draws ----------
    const cv = document.createElement('canvas'); cv.width = 1040; cv.height = 700; const g = cv.getContext('2d');
    const it = { hover: null };
    const scenes = [
      ['h2 run', t => D.h2Scene(g, 520, 320, t, it)], ['h2 full', () => D.h2Scene(g, 520, 320, null, it, true)], ...[0, 1, 2, 3].map(n => ['h2 step ' + n, t => D.h2Steps(g, 680, 400, n, t, it)]), ['draw', t => D.drawScene(g, 520, 320, [[[80, 200], [200, 120]]], t / 12)],
      ...KC.SENSORS.map(S => ['sensor ' + S.key, t => D.sensorScene(g, 520, 330, S.key, t, it)]),
      ...KC.CU_SENSORS.map(S => ['copper ' + S.key, t => D.copperScene(g, 520, 330, S.key, t, it)]),
      ['review', (t, f) => D.reviewScene(g, 520, 330, t, f * 5)], ['rate intro', (t, f) => D.rateIntro(g, 640, 380, f * 11, t)], ['rate mg', (t, f) => D.rateScene(g, 520, 290, f, 'mg')], ['rate zn', (t, f) => D.rateScene(g, 520, 290, f, 'zn')],
      ...['all', 'temp', 'time', 'table', 'vol'].map(k => ['four ' + k, () => D.fourScene(g, 520, 340, k, it)]),
      ...['surface', 'temp', 'nature', 'pressure', 'conc', 'cat'].map(k => ['factor ' + k, (t) => D.factorScene(g, 520, 340, k, t, {})]),
      ['bonds', t => D.bondsScene(g, 520, 270, t)], ...['lined', 'not', 'slow'].map(k => ['close ' + k, t => D.closeScene(g, 520, 290, t, k, true)]), ...[true, false].map(k => ['orient ' + k, t => D.orientScene(g, 640, 380, t, k)]),
      ['crowd', t => D.crowdScene(g, 520, 300, t, {}, true)], ['bond', (t, f) => D.bondScene(g, 520, 300, f * 2)],
      ['dh exo', (t, f) => D.dhScene(g, 520, 280, 'exo', f * 2)], ['dh endo', (t, f) => D.dhScene(g, 520, 280, 'endo', f * 2)],
      ['ke', (t, f) => D.keScene(g, 520, 300, 25 + f * 10)], ['ke cat', () => D.keScene(g, 520, 300, 25, { cat: true })], ...[53, 40, 30, 20].map(ea => ['ke Ea ' + ea, () => D.keScene(g, 520, 300, 25, { cat: ea, drag: {} })]),
      ...['bounce', 'just', 'extra'].map(k => ['ea ' + k, t => D.eaScene(g, 520, 300, t, k)]), ['side', (t, f) => D.sideScene(g, 520, 330, f, f)], ['read', (t, f) => D.readScene(g, 520, 290, f * 3)],
      ['why', t => D.whyScene(g, 520, 300, t, {})], ...['base', 'fast2', 'fast1'].map(k => ['rds ' + k, t => D.rdsScene(g, 520, 260, t, k)]), ['mech PE', (t, f) => D.mechPEScene(g, 520, 290, f * 3)],
      ['enzyme', t => D.enzymeScene(g, 520, 270, t)], ...[0, 1, 2, 3, 4].map(n => ['states ' + n, t => D.statesScene(g, 720, 300, n, t)]), ...['surface', 'temp', 'nature', 'pressure', 'conc', 'cat'].map(k => ['tile ' + k, t => D.factorIcon(g, D.ICON_W, D.ICON_H, k, t)]), ['converter', t => D.converterScene(g, 520, 270, t)]
    ];
    scenes.forEach(([name, draw]) => {
      let err = null, at = '';
      for (let f = 0; f <= 1.0001 && !err; f += 0.25) for (const t of [0, 0.4, 3.3, 9.1, 14.6]) {
        g.setTransform(2, 0, 0, 2, 0, 0);
        try { draw(t, f); } catch (e) { err = e; at = 'f=' + f + ' t=' + t; break; }
      }
      ok(!err, name + ': draws' + (err ? ' (' + at + ': ' + err.message + ')' : ''));
    });
    // the rate hover: a picked reading gives both rates, with units, to the live region
    (function () {
      const h = { hover: 100, live: document.createElement('p') };
      g.setTransform(2, 0, 0, 2, 0, 0); D.h2Scene(g, 520, 320, null, h, true);
      ok(/average rate, 0 to 100 s: −0\.0090 mol\/L·s/.test(h.live.textContent) && /instantaneous rate at 100 s: −0\.00\d\d mol\/L·s/.test(h.live.textContent), 'rate hover at 100 s: “' + h.live.textContent + '”');
      const p = D.pick(h.gi, D.H2G.b.x + D.H2G.b.w * 4 / 6 + 3, 150);
      ok(p && p.t === 400, 'picking near 400 s on the graph finds the 400 s reading');
    })();
    // ---------- the particle demos show what they teach (12 s of each) ----------
    (function () {
      const FK = D.FACT, runW = (key, k) => KL.runTo(null, 12, typeof FK[key].rule === 'function' ? FK[key].rule(k) : FK[key].rule, () => FK[key].build(k));
      const cmp = (key, get, msg) => { const a = get(runW(key, 0)), b = get(runW(key, 1)); ok(b > a, msg + ': ' + a + ' → ' + b); };
      cmp('surface', W => W.hits.length, 'surface area: hits on CaCO₃ in 12 s, chunk → powder');
      cmp('surface', W => W.solids.filter(q => q.gone).length, 'surface area: CaCO₃ particles reacted in 12 s, chunk → powder');
      (function () { const W = runW('surface', 0), left = W.solids.filter(q => !q.gone).length;
        ok(left >= 10 && W.eff.length === 20 - left, 'surface area: the chunk keeps at least half its CaCO₃ at 12 s (' + left + ' of 20), one reacted particle per effective hit'); })();
      cmp('temp', W => W.eff.length, 'temperature: effective collisions in 12 s, 10 °C → 40 °C');
      cmp('pressure', W => W.coll.length, 'pressure: collisions in 12 s, 100 mL → 50 mL');
      cmp('conc', W => W.hits.length, 'concentration: hits on Mg in 12 s, 0.50 M → 2.0 M');
      cmp('cat', W => W.eff.length, 'catalyst: H₂O₂ broken down in 12 s, alone → with MnO₂');
      ok(runW('cat', 0).eff.length === 0, 'catalyst: without MnO₂, none break down in the picture');
      // the particles react: products appear, faster on the faster side
      const made = kind => W => W.ps.filter(q => q.kind === kind).length;
      cmp('temp', made('H2O'), 'temperature: H₂O made in 12 s, 10 °C → 40 °C');
      cmp('pressure', made('HI'), 'pressure: HI made in 12 s, 100 mL → 50 mL');
      cmp('conc', W => W.solids.filter(q => q.gone).length, 'concentration: Mg atoms reacted in 12 s, 0.50 M → 2.0 M');
      cmp('cat', made('H2O'), 'catalyst: H₂O made in 12 s, alone → with MnO₂');
      const st = {}; for (let t = 0; t <= 14; t += 0.5) { g.setTransform(2, 0, 0, 2, 0, 0); D.crowdScene(g, 520, 300, t, st, true); }
      const Wd = st.W, before = Wd.coll.filter(x => x > 1 && x <= 5).length / 4, after = Wd.coll.filter(x => x > 7 && x <= 12).length / 5;
      const eB = Wd.eff.filter(x => x <= 5).length / 5, eA = Wd.eff.filter(x => x > 6.5 && x <= 12).length / 5.5;
      ok(Wd.T === 600 && after > 1.2 * before && eA > 3 * eB, 'crowd heated to 600 K: collisions ' + before.toFixed(1) + ' → ' + after.toFixed(1) + ' per s, effective ' + eB.toFixed(2) + ' → ' + eA.toFixed(2) + ' per s');
      const rd = k => { const EV = D.gates(D.GATES[k], 140); return EV.filter(e => e.e[2] > 20 && e.e[2] <= 30).length; };
      ok(rd('base') === 5 && rd('fast2') === 5 && rd('fast1') === 10, 'rate-determining step: made in 10 s, base ' + rd('base') + ', step 2 faster ' + rd('fast2') + ', step 1 faster ' + rd('fast1'));
    })();
    // ---------- every section and tab loads ----------
    const AB = window.__ab;
    const ids = AB.beats.map(b => b.id).filter(id => !/-brief$/.test(id));
    ids.forEach(id => {
      try {
        AB.apply(document.getElementById(id), true);
        const sec = AB.cur().sec;
        ok(!!sec, id + ': has a stage section');
        (sec && sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
          AB.load(id, tab);
          const cur = AB.cur();
          if (cur.run) cur.run.start();
          if (cur.steps) cur.steps.all();
          if (cur.anim) cur.anim.f = cur.anim.target;
          cur.canvases.forEach(c => { for (const t of [0.5, 2.5, 7.3, 14.2]) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, t, 0.016); } });
          ok(true, 'loads ' + id + (tab ? ' / ' + tab : '') + (cur.canvases.length ? ' (' + cur.canvases.length + ' picture)' : ''));
        });
      } catch (e) { ok(false, 'loads ' + id + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
    });
    // practice sets: questions and "Show the answer" only
    AB.beats.filter(b => b.classList.contains('practice-beat')).forEach(b => {
      AB.apply(b, true);
      const st = document.getElementById('stage');
      ok(st.querySelector('.st-prac.is-show') && !st.querySelector('.st-in, .st-pick-opt'), b.id + ': questions and “Show the answer” only (' + st.querySelectorAll('.st-show').length + ' questions)');
    });
    // the mechanism stepper cancels and marks
    AB.apply(document.getElementById('p14-catmech'), true);
    (function () {
      const cur = AB.cur(); cur.steps.all();
      const plain = t => t.replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/[⁻−‑-]/g, '-').replace(/\s+/g, '');
      const box = cur.mech.box, struck = [...box.querySelectorAll('.kin-mech-sum .is-x')].map(e => plain(e.textContent)).sort().join(' ');
      const cat = [...box.querySelectorAll('.kin-sp.is-cat')].map(e => e.dataset.f), inter = new Set([...box.querySelectorAll('.kin-sp.is-inter')].map(e => e.dataset.f));
      ok(struck === ['H2O', 'H2O', 'HOCl', 'HOCl', 'HOI', 'HOI', 'OH-', 'OH-'].sort().join(' '), 'water mechanism: the species that cancel are struck (' + struck + ')');
      ok(cat.length === 2 && cat.every(f => f === 'H₂O') && [...inter].sort().join(' ') === 'HOCl HOI OH⁻', 'water mechanism: H₂O marked catalyst, HOCl, HOI and OH⁻ intermediate');
    })();
    AB.apply(document.getElementById('p14-turn'), true);
    (function () {
      const cur = AB.cur(), box = cur.mech.box, hidden = !!box.querySelector('.kin-q');
      cur.steps.next();
      ok(hidden && !box.querySelector('.kin-q') && /HOI/.test(box.querySelectorAll('.kin-mech-row')[1].textContent), 'your turn: step 2 shows ? ? ? until Next step, then HOI + I⁻ → I₂ + OH⁻');
    })();
    // a sensor's card starts its run
    AB.apply(document.getElementById('p11-measure'), true);
    (function () { const cur = AB.cur(); document.querySelector('#right .ab-opt').click(); ok(cur.run.t0 != null, 'sensor bench: answering the card starts the run'); })();
    AB.apply(document.getElementById('p11-copper'), true);
    (function () { const cur = AB.cur(); document.querySelector('#right .ab-opt').click(); ok(cur.run.t0 != null, 'copper bench: answering the card starts the run'); })();
    // the last check: units in the Mg example are crossed out only on the last step
    AB.apply(document.getElementById('p11-rate'), true);
    AB.load('p11-rate', 'mg');
    (function () {
      const st = AB.cur().steps, grid = document.getElementById('grid');
      st.reset(); for (let i = 0; i < 3; i++) st.next();
      const held = grid.classList.contains('ua-hold') && !grid.classList.contains('ua-checked');
      st.next();
      ok(held && grid.classList.contains('ua-checked'), 'Mg rate: g Mg and min stay visible until the last step crosses them out');
    })();
    // presentation view steps over every section
    document.getElementById('learnToggle').click();
    AB.apply(document.getElementById('p11-brief'), true);
    const seen = new Set();
    for (let i = 0; i < 600; i++) { document.getElementById('learnNext').click(); seen.add(AB.active().id); }
    const missed = ids.filter(id => !seen.has(id));
    ok(!missed.length, 'presentation view reaches every section' + (missed.length ? ' (missed ' + missed.join(', ') + ')' : ''));
    document.getElementById('learnToggle').click();
    const pre = document.createElement('pre'); pre.textContent = out.join('\n'); document.body.appendChild(pre);
  }
  if (new URLSearchParams(location.search).has('selftest')) setTimeout(() => {
    try { run(); } catch (e) { const pre = document.createElement('pre'); pre.textContent = out.concat(['FAIL the self-test stopped: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')]).join('\n'); document.body.appendChild(pre); }
  }, 400);
})();
