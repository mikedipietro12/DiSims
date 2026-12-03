/* Self-test for Guide 3 (excess-limiting.html). Run through
   dev/run.html?page=excess-limiting.html&test=guide3-test.js&selftest (.claude/scripts/run-page.sh prints the PASS / FAIL
   lines). Checks every worked and practice answer against the Data Booklet's one-decimal atomic masses, that every scene
   draws at in-between states (a throw would freeze every picture on the page), that every section and tab loads, that
   the pictures keep their size as lines appear, that the practice checks itself, and that presentation view skips it. */
(function () {
  'use strict';
  const out = [];
  const ok = (cond, msg) => out.push((cond ? 'PASS ' : 'FAIL ') + msg);
  const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  function run() {
    const CH = window.StChem, M = CH.molar, D3 = window.StDraw3, SB = window.StBurger;
    const toP = (g, fA, a, fP, b) => g / M(fA) * b / a * M(fP), f3 = v => CH.fmt(v, 3);
    [['Fe2O3', 159.6], ['MgO', 40.3], ['KMnO4', 158.0], ['KI', 166.0], ['I2', 253.8], ['CaCO3', 100.1], ['CaCl2', 111.1], ['Fe(OH)3', 106.8],
     ['NaAl(OH)4', 118.0], ['KClO3', 122.6], ['ZnCO3', 125.4], ['ZnO', 81.4], ['Cu2S', 159.1], ['NaHCO3', 84.0], ['AlCl3', 133.5], ['MgCl2', 95.3]]
      .forEach(([f, m]) => ok(near(M(f), m), 'molar mass ' + f + ' = ' + M(f)));
    // the worked examples and practice answers, to the sig figs shown
    const ans = [
      ['thermite: Al could make', f3(toP(60, 'Al', 2, 'Fe', 2)), '124'],
      ['thermite: Fe₂O₃ could make (limiting)', f3(toP(150, 'Fe2O3', 1, 'Fe', 2)), '105'],
      ['Mg + O₂: Mg could make', f3(toP(10, 'Mg', 2, 'MgO', 2)), '16.6'],
      ['Mg + O₂: O₂ could make (limiting)', f3(toP(5, 'O2', 1, 'MgO', 2)), '12.6'],
      ['Mg + O₂: Mg used', f3(toP(5, 'O2', 1, 'Mg', 2)), '7.59'],
      ['three reactants: KMnO₄', f3(toP(10, 'KMnO4', 2, 'I2', 5)), '40.2'],
      ['three reactants: KI (limiting)', f3(toP(50, 'KI', 10, 'I2', 5)), '38.2'],
      ['three reactants: H₂SO₄', f3(toP(40, 'H2SO4', 8, 'I2', 5)), '64.7'],
      ['silver: theoretical yield', f3(toP(2, 'Cu', 1, 'Ag', 2)), '6.80'],
      ['silver: percentage yield', f3(6.12 / toP(2, 'Cu', 1, 'Ag', 2) * 100), '90.0'],
      ['silver: percentage yield from the rounded 6.80 g', f3(6.12 / 6.80 * 100), '90.0'],
      ['limestone: CaCO₃', f3(toP(18.5, 'CO2', 1, 'CaCO3', 1)), '42.1'],
      ['limestone: purity', f3(toP(18.5, 'CO2', 1, 'CaCO3', 1) / 50 * 100), '84.2'],
      ['marble: CaCl₂', f3(toP(2.7, 'CO2', 1, 'CaCl2', 1)), '6.82'],
      ['marble: CaCO₃ used', f3(toP(2.7, 'CO2', 1, 'CaCO3', 1)), '6.14'],
      ['marble: theoretical CO₂', f3(toP(10, 'CaCO3', 1, 'CO2', 1)), '4.40'],
      ['marble: yield (unrounded and from 4.40 g agree)', f3(2.7 / toP(10, 'CaCO3', 1, 'CO2', 1) * 100) + ' / ' + f3(2.7 / 4.40 * 100), '61.4 / 61.4'],
      ['N₂ + H₂: NH₃', f3(toP(28, 'N2', 1, 'NH3', 2)), '34.0'],
      ['Na + Cl₂: NaCl', f3(toP(10, 'Cl2', 1, 'NaCl', 2)), '16.5'],
      ['Cu + HNO₃: NO', f3(toP(125, 'HNO3', 8, 'NO', 2)), '14.9'],
      ['H₂ + O₂: H₂ used', f3(toP(32, 'O2', 1, 'H2', 2)), '4.00'],
      ['SO₂: H₂SO₄', f3(toP(40, 'SO2', 2, 'H2SO4', 2)), '61.2'],
      ['SO₂: O₂ used', f3(toP(40, 'SO2', 2, 'O2', 1)), '9.98'],
      ['rust: Fe(OH)₃', f3(toP(8, 'O2', 3, 'Fe(OH)3', 4)), '35.6'],
      ['drain cleaner: H₂', f3(toP(6, 'NaOH', 2, 'H2', 3)), '0.450'],
      ['drain cleaner: Al used', f3(toP(6, 'NaOH', 2, 'Al', 2)), '4.05'],
      ['KClO₃ yield', f3(4.5 / toP(12.25, 'KClO3', 2, 'O2', 3) * 100), '93.8'],
      ['Zn + CuSO₄ yield (unrounded and from 4.85 g agree)', f3(4.27 / toP(5, 'Zn', 1, 'Cu', 1) * 100) + ' / ' + f3(4.27 / 4.85 * 100), '88.0 / 88.0'],
      ['Mg hypothesis', f3(toP(1.5, 'Mg', 1, 'MgCl2', 1)) + ' / ' + f3(toP(1.5, 'Mg', 1, 'MgCl2', 1) * 0.95), '5.88 / 5.59'],
      ['Cu₂S purity', f3(toP(640, 'Cu', 2, 'Cu2S', 1)) + ' / ' + f3(toP(640, 'Cu', 2, 'Cu2S', 1) / 25), '802 / 32.1'],
      ['baking soda purity (unrounded and from 6.95 g agree)', f3(toP(1.82, 'CO2', 1, 'NaHCO3', 2)) + ' / ' + f3(toP(1.82, 'CO2', 1, 'NaHCO3', 2) / 8 * 100) + ' / ' + f3(6.95 / 8 * 100), '6.95 / 86.9 / 86.9'],
      ['Al + CuCl₂', f3(15 / 63.5 * 2 / 3 * M('AlCl3')) + ' / ' + (6.75 - +f3(15 / 63.5 * 2 / 3 * 27)).toFixed(2) + ' / ' + f3(15 / toP(6.75, 'Al', 2, 'Cu', 3) * 100) + ' / ' + f3(15 / 23.8 * 100), '21.0 / 2.50 / 63.0 / 63.0'],
      ['smithsonite A', f3(3000 * 0.065 / M('ZnCO3') * M('ZnO') * 0.85), '108'],
      ['smithsonite B', f3(50 / 0.9 / M('ZnO') * M('ZnCO3') / 0.048), '1.78 × 10<sup>3</sup>']
    ];
    ans.forEach(([what, got, want]) => ok(got === want, 'answer ' + what + ': ' + got));
    // the burger rounds
    const plan = (recipe, pile) => SB.burgerPlan({ recipe, pile });
    const p1 = plan([['bun', 1], ['patty', 2], ['cheese', 1]], { bun: 6, patty: 8, cheese: 5 });
    ok(p1.made === 4 && p1.lim.join() === 'patty' && p1.left.join() === '2,0,1', 'round 1: 4 burgers, the patties run out, 2 buns and 1 slice left');
    const p2 = plan([['bun', 1], ['patty', 1], ['cheese', 2], ['tomato', 2], ['lettuce', 1]], { bun: 6, patty: 7, cheese: 9, tomato: 10, lettuce: 5 });
    ok(p2.made === 4 && p2.lim.join() === 'cheese' && p2.left.join() === '2,3,1,2,1' && p2.can.join() === '6,7,4,5,5', 'round 2: 4 burgers, the cheese runs out');
    // the burger game, played on a made-up clock (st-burger.js)
    try { (function () {
      const cv0 = document.createElement('canvas'); cv0.width = 1520; cv0.height = 860; const g0 = cv0.getContext('2d');
      const R1 = { recipe: [['bun', 1], ['patty', 2], ['cheese', 1]], layers: ['patty', 'cheese', 'patty'] };
      const mk = pile => SB.game(Object.assign({ pile }, R1), { best: {}, bestKey: 'k', progress: n => { prog = n; } });
      let prog = 0, T = 0, err = null;
      const tick = (G, secs) => { for (let e = T + secs; T < e; T += 1 / 30) { g0.setTransform(2, 0, 0, 2, 0, 0); try { G.draw(g0, 760, 430, T); } catch (x) { err = err || x; } } };
      const G = mk({ bun: 6, patty: 8, cheese: 5 }); tick(G, 0.1);
      ok(G.hit(100, 130) === 'bin:bun' && G.hit(100, 240) === 'bin:patty' && G.hit(100, 340) === 'bin:cheese' && G.hit(439, 360) === 'serve' && G.hit(650, 200) === null,
        'game: clicks land on the bins and Serve (' + [G.hit(100, 130), G.hit(100, 240), G.hit(100, 340), G.hit(439, 360), G.hit(650, 200)].join() + ')');
      G.press('bin:patty'); ok(G.plate.length === 0, 'game: a patty with no bun stays in its pile');
      ['bin:bun', 'bin:patty', 'bin:cheese'].forEach(k => G.press(k)); G.press('serve');
      ok(G.served === 0 && G.plate.join() === 'bun,patty,cheese', 'game: a burger with 1 patty is not served, and stays on the plate');
      G.press('bin:bun'); ok(G.plate.length === 3, 'game: a second bun does not go on');
      G.press('plate'); ok(G.plate.join() === 'bun,patty', 'game: clicking the plate takes the top piece off');
      ['bin:cheese', 'bin:patty'].forEach(k => G.press(k)); tick(G, 0.5); G.press('serve');
      ok(G.served === 1 && G.plate.length === 0 && prog === 1, 'game: a burger that matches the recipe is served, and the step count moves to 1');
      for (let b = 0; b < 3; b++) { ['bin:bun', 'bin:patty', 'bin:cheese', 'bin:patty', 'serve'].forEach(k => G.press(k)); tick(G, 0.2); }
      ok(G.served === 4 && G.over && prog === 5, 'game: four burgers by hand finish the round (step ' + prog + ' of 5)');
      tick(G, 2); ok(G.revealed, 'game: then the piles show what each could make');
      G.press('bin:bun'); ok(G.plate.length === 0, 'game: once the patties run out, nothing more goes on the plate');
      G.goto(0); ok(G.served === 0 && !G.revealed, 'game: Start over empties the tray');
      G.goto(2); ok(G.busy, 'game: Next step builds burgers for us'); tick(G, 6); ok(G.served === 2 && !G.busy && !G.revealed, 'game: two Next steps, two burgers');
      G.goto(1); ok(G.served === 1 && !G.busy, 'game: Back takes a burger off the tray at once');
      G.goto(5); tick(G, 10); ok(G.served === 4 && G.revealed, 'game: Show all builds every burger, then the reveal');
      const Z = mk({ bun: 0, patty: 3, cheese: 10 }); tick(Z, 0.1);
      ok(Z.made === 0 && Z.over, 'game: no buns, no burgers'); Z.press('bin:patty'); tick(Z, 1); ok(Z.revealed && prog === 1, 'game: with no buns the first click shows why');
      const Two = SB.game(Object.assign({ pile: { bun: 6, patty: 7, cheese: 9, tomato: 10, lettuce: 5 } }, { recipe: [['bun', 1], ['patty', 1], ['cheese', 2], ['tomato', 2], ['lettuce', 1]], layers: ['patty', 'cheese', 'cheese', 'tomato', 'tomato', 'lettuce'] }));
      tick(Two, 0.1); Two.goto(5); tick(Two, 16); ok(Two.served === 4 && Two.revealed, 'game: round 2 by Next step: 4 burgers');
      ok(Two.key('1') && Two.key('Enter') && Two.key('Backspace') && !Two.key('x'), 'game: keys 1 to 5, Enter and Backspace play it');
      ok(!err, 'game: draws every frame' + (err ? ' (' + err.message + ')' : ''));
    })(); } catch (e) { ok(false, 'game: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
    // every scene draws at in-between states and several times
    const cv = document.createElement('canvas'); cv.width = 1520; cv.height = 1000; const g = cv.getContext('2d');
    const R1 = { recipe: [['bun', 1], ['patty', 2], ['cheese', 1]], layers: ['patty', 'cheese', 'patty'] };
    const spec2 = { rows: [{ nodes: [['given', '10.00 g Mg'], ['moles', '0.412 mol Mg'], ['moles', '0.412 mol MgO'], ['could make', '16.6 g MgO']] },
      { nodes: [['given', '5.00 g O₂'], ['moles', '0.156 mol O₂'], ['moles', '0.313 mol MgO'], ['could make', '12.6 g MgO']] }], win: 1,
      used: { nodes: [['l', 'a'], ['m', 'b'], ['m', 'c'], ['u', 'd']] }, bar: { name: '10.00 g Mg', have: 10, used: 7.59, usedText: 'x', leftText: 'y' } };
    const scenes = [
      ['h2o2', (f, t) => D3.h2o2(g, 760, 340, f, t), 4],
      ['limitRows', (f, t) => D3.limitRows(g, 760, D3.limitRows.height(spec2), spec2, f), 5],
      ['yieldLab', (f, t) => D3.yieldLab(g, 760, 330, { theo: 6.8, actual: 6.12, theoText: '6.80 g', actualText: '6.12 g', pct: '90.0%' }, f, t), 3],
      ['purity', (f, t) => D3.purity(g, 760, 330, { sample: 50, sampleText: '50.0 g', pure: 42.09, pureText: 'a', otherText: 'b', gasText: 'c', pct: '84.2%' }, f, t), 2],
      ['marble', (f, t) => D3.marble(g, 760, 330, { start: 162.4, end: 159.7, answers: [['A', '1'], ['B', '2'], ['C', '3']] }, f, t), 4]
    ];
    scenes.forEach(([name, draw, max]) => {
      let err = null, at = null;
      for (let f = 0; f <= max + 1e-9 && !err; f += 0.05) for (const t of [0, 0.37, 2.5, 11.2]) {
        g.setTransform(2, 0, 0, 2, 0, 0);
        try { draw(f, t); } catch (e) { err = e; at = 'f=' + f.toFixed(2) + ' t=' + t; break; }
      }
      ok(!err, name + ': draws at every in-between state' + (err ? ' (' + at + ': ' + err.message + ')' : ''));
    });
    // every section and tab loads, with no error
    const AB = window.__ab;
    const teach = ['p14-burger', 'p14-limiting', 'p14-ex-limit', 'p14-ex-excess', 'p14-ex-three', 'p14-ex-yield', 'p14-ex-purity', 'p14-ex-all'];
    const prac = ['p14-turn-limit', 'p14-turn-excess', 'p14-turn-three', 'p14-turn-yield', 'p14-turn-purity', 'p14-turn-all'];
    teach.concat(prac).forEach(id => {
      const b = document.getElementById(id);
      try {
        AB.apply(b, true);
        const sec = AB.cur().sec;
        (sec && sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
          AB.load(id, tab);
          const cur = AB.cur();
          if (cur.steps) cur.steps.all();
          if (cur.anim) cur.anim.f = cur.anim.target;
          cur.canvases.forEach(c => c.draw(c.g, c.w, c.h, 2.5, 0.016));
          ok(true, 'loads ' + id + (tab ? ' / ' + tab : '') + (cur.canvases.length ? ' (' + cur.canvases.length + ' picture)' : ''));
        });
      } catch (e) { ok(false, 'loads ' + id + ': ' + e.message); }
    });
    // question cards only in the burger game (the plan's game: predict, then build)
    teach.slice(1).forEach(id => { AB.apply(document.getElementById(id), true); ok(!document.querySelector('#stage .ab-card'), id + ': no question cards'); });
    AB.apply(document.getElementById('p14-burger'), true);
    ok(document.querySelectorAll('#stage .ab-card').length === 2 && AB.cur().steps.length === 5, 'burger round 1: two prediction cards, four burgers and a last step');
    // on the page: burgers made by hand move the step count; Back and Start over take them off the tray
    (function () {
      const cur = AB.cur(), G = cur.game, st = cur.steps;
      ['bin:bun', 'bin:patty', 'bin:cheese', 'bin:patty'].forEach(k => G.press(k));
      cur.canvases[0].draw(cur.canvases[0].g, 760, 430, 50, 0.016); G.press('serve');
      ok(G.served === 1 && st.index === 1, 'burger page: a burger made by hand moves Next step to 1 / 5 (' + st.index + ')');
      st.next(); ok(G.busy && st.index === 2, 'burger page: Next step then builds the second burger');
      st.back(); ok(G.served === 1 && !G.busy, 'burger page: Back stops it');
      document.querySelector('#footL .btn').click(); ok(G.served === 0 && st.index === 0, 'burger page: Start over');
    })();
    // Your pile: changing the pile changes the burgers
    AB.load('p14-burger', 'mine');
    (function () {
      const n0 = AB.cur().steps.length, plus = document.querySelectorAll('#right .st-pile-row')[1].querySelectorAll('button')[1];
      plus.click(); plus.click(); plus.click();
      ok(n0 === 4 && AB.cur().steps.length === 5, 'your pile: 5 buns, 7 patties, 4 slices make 3 burgers; 3 more patties make 4 (' + n0 + ' → ' + AB.cur().steps.length + ' steps)');
    })();
    // worked examples: problem, then unit analysis, then the picture; only the coefficients a line uses turn blue
    ['p14-ex-limit', 'p14-ex-excess', 'p14-ex-three', 'p14-ex-yield', 'p14-ex-purity', 'p14-ex-all'].forEach(id => {
      AB.apply(document.getElementById(id), true);
      const kids = [...document.getElementById('left').children];
      const iq = kids.findIndex(e => e.classList.contains('st-calc-q')), ie = kids.findIndex(e => e.classList.contains('ab-eqn')), ic = kids.findIndex(e => e.querySelector && e.querySelector('canvas'));
      ok(iq === 0 && ie > iq && ic > ie, id + ': problem, then unit analysis, then the picture');
    });
    AB.apply(document.getElementById('p14-ex-limit'), true);
    (function () {
      const st = AB.cur().steps, on = () => [...document.querySelectorAll('#left .st-ratio-coef.is-on')].map(b => b.dataset.co).join();
      st.reset(); st.next(); const a = on(); st.next(); const b = on(); st.next(); const c = on();
      ok(a === 'Al,Fe' && b === 'Fe2O3,Fe' && c === '', 'thermite: the coefficients each line uses turn blue (' + [a, b, c].join(' | ') + ')');
    })();
    // the picture keeps its size as lines appear
    function steady(view) {
      teach.forEach(id => {
        AB.apply(document.getElementById(id), true);
        const sec = AB.cur().sec;
        (sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
          if (tab) AB.load(id, tab);
          const cur = AB.cur(), cv2 = cur.canvases[0].cv, sizes = [];
          cur.steps.reset();
          for (let k = 0; k <= cur.steps.length; k++) { sizes.push(Math.round(cv2.getBoundingClientRect().height)); cur.steps.next(); }
          ok(sizes.every(s => s === sizes[0]) && (sizes[0] > 0 || view !== 'reading view'), view + ': ' + id + (tab ? ' / ' + tab : '') + ' picture stays ' + sizes[0] + ' px tall');
        });
      });
    }
    steady('reading view');
    document.getElementById('learnToggle').click();
    steady('presentation view');
    document.getElementById('learnToggle').click();
    // practice: the right choice and the right numbers turn green; Show the answer works through every line
    const RIGHT = {
      'p14-turn-limit': [0, '34.0', 1, '16.5', 1, '14.9'],
      'p14-turn-excess': [1, '36.0', '2.00', 0, '61.2', '2.02'],
      'p14-turn-three': [1, '35.6', 1, '0.450', '1.35'],
      'p14-turn-yield': ['4.796', '93.8%', '4.85', '88.0', '5.88', '5.59'],
      'p14-turn-purity': ['802', '32.1', '6.95', '86.9'],
      'p14-turn-all': ['21.0', '2.50', '63.0', '108', '1.78e3']
    };
    Object.keys(RIGHT).forEach(id => {
      AB.apply(document.getElementById(id), true);
      const items = document.querySelectorAll('#right .st-item');
      ok(items.length === RIGHT[id].length, id + ': ' + items.length + ' parts');
      RIGHT[id].forEach((v, i) => {
        const it = items[i]; if (!it) return;
        if (typeof v === 'number') it.querySelectorAll('.st-pick-opt')[v].click();
        else { it.querySelector('.st-in').value = v; it.querySelector('.btn.primary').click(); }
        ok(it.classList.contains('is-right') && !it.classList.contains('is-sig'), id + ' part ' + (i + 1) + ': ' + v + ' is green');
        const show = it.querySelector('.st-show');
        if (show) { for (let k = 0; k < 6; k++) if (!show.hidden) show.click(); ok(!it.querySelector('.st-work').hidden && show.hidden, id + ' part ' + (i + 1) + ': Show the answer'); }
      });
    });
    // a wrong choice and a wrong number turn red; a right value with extra sig figs is green with a note
    AB.apply(document.getElementById('p14-turn-limit'), true);
    (function () {
      const items = document.querySelectorAll('#right .st-item');
      items[0].querySelectorAll('.st-pick-opt')[1].click();
      ok(items[0].classList.contains('is-wrong'), 'a wrong choice is red');
      const n = items[1]; n.querySelector('.st-in').value = '51.0'; n.querySelector('.btn.primary').click();
      ok(n.classList.contains('is-wrong'), 'the excess reactant\'s product (51.0 g) is red');
      n.querySelector('.st-in').value = '34.00'; n.querySelector('.btn.primary').click();
      ok(n.classList.contains('is-sig'), '34.00 g is green with a sig fig note');
    })();
    // presentation view steps over the practice sections
    document.getElementById('learnToggle').click();
    AB.apply(document.getElementById('p14-burger'), true);
    const seen = [];
    for (let i = 0; i < 120; i++) { document.getElementById('learnNext').click(); seen.push(AB.active().id); }
    ok(prac.every(id => seen.indexOf(id) < 0) && seen.indexOf('p14-ex-all') >= 0, 'presentation view reaches Putting it together and skips every practice section');
    document.getElementById('learnToggle').click();
    const pre = document.createElement('pre'); pre.textContent = out.join('\n'); document.body.appendChild(pre);
  }
  if (new URLSearchParams(location.search).has('selftest')) setTimeout(() => {
    try { run(); } catch (e) { const pre = document.createElement('pre'); pre.textContent = out.concat(['FAIL the self-test stopped: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')]).join('\n'); document.body.appendChild(pre); }
  }, 400);
})();
