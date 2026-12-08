/* Self-test for Guide 3 (excess-limiting.html). Run through
   dev/run.html?page=excess-limiting.html&test=guide3-test.js&selftest (.claude/scripts/run-page.sh prints the PASS / FAIL
   lines). Checks every worked and practice answer against the Data Booklet's one-decimal atomic masses, that every scene
   draws at in-between states (a throw would freeze every picture on the page), that every section and tab loads, that
   the pictures keep their size as lines appear, that the practice checks itself, and that presentation view shows it. */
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
      ['Mg + O₂: Mg left over, from 16.6 − 12.6 = 4.0 g MgO backwards (2 sig figs)', CH.fmt(4.0 / M('MgO') * 2 / 2 * M('Mg'), 2, 'text'), '2.4'],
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
    const scenes = [
      ['thermite', (f, t) => D3.thermite(g, 340, 220, f, t), 1],
      ['mgJar', (f, t) => D3.mgJar(g, 340, 220, f, t), 2],
      ['mix', (f, t) => { const ms = D3.mix.start(); D3.mix.draw(g, 760, 340, { mols: ms, evs: [D3.mix.react(ms.slice(0, 3), 760, 340)].map(e => (e.k = f / 4, e)), drag: ms[4], hover: ms[5], reveal: f / 4, left: ms.slice(6, 8), out: 'H₂' }, t); }, 4],
      ['yieldLab', (f, t) => D3.yieldLab(g, 420, 260, { theo: 6.8, actual: 6.12, theoText: '6.80 g', actualText: '6.12 g', pct: '90.0%' }, f, t), 3],
      ['purity', (f, t) => D3.purity(g, 420, 260, { sample: 50, sampleText: '50.0 g', pure: 42.09, pureText: 'a', otherText: 'b', gasText: 'c', pct: '84.2%' }, f, t), 2],
      ['marble', (f, t) => D3.marble(g, 420, 260, { start: 162.4, end: 159.7, answers: [['A', '1'], ['B', '2'], ['C', '3']] }, f, t), 4]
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
    // 2 H₂ + O₂: the students drag molecules together. Only 2 H₂ + 1 O₂ touching react; that moves Next step; once the H₂
    // is used up the limiting and excess show
    AB.apply(document.getElementById('p14-limiting'), true);
    (function () {
      const cur = AB.cur(), st = cur.steps, X = cur.mix, out = document.querySelector('#right .st-lim-out'), say = document.querySelector('#right .st-lim-say');
      const eqFirst = document.querySelector('#right .st-lim').firstElementChild.classList.contains('st-lim-eq');
      ok(eqFirst && out && out.classList.contains('is-off') && st.index === 0, 'H₂ + O₂: the balanced equation shows, the limiting and excess stay hidden at first');
      // nothing starts touching: no ready-made groups
      const ms = X.mols, near = ms.some((a, i) => ms.some((b, j) => j > i && Math.hypot(a.x - b.x, a.y - b.y) < D3.mix.LINK));
      ok(!near && ms.length === 11, 'H₂ + O₂: 11 molecules, none touching at the start');
      ok(D3.mix.hit(ms, ms[0].x + 5, ms[0].y) === ms[0] && D3.mix.hit(ms, 720, 300) === null, 'H₂ + O₂: a pointer on a molecule picks it up, empty space picks nothing');
      const H = X.free('H2'), O = X.free('O2'), put = (m, x, y) => { m.x = x; m.y = y; X.drop(m); };
      put(O[0], 600, 275); put(H[0], 550, 275);
      ok(st.index === 0 && /Not yet/.test(say.textContent), 'H₂ + O₂: 1 H₂ beside 1 O₂ does not react (' + say.textContent + ')');
      put(H[1], 650, 275);
      ok(st.index === 1 && X.free('H2').length === 4 && X.free('O2').length === 4, 'H₂ + O₂: a second H₂ dropped on the O₂ reacts all three and moves Next step to 1 / 3');
      put(H[2], 200, 280); put(H[3], 250, 280);
      ok(st.index === 1, 'H₂ + O₂: 2 H₂ with no O₂ do not react');
      st.next();
      ok(st.index === 2 && X.evs.length === 2, 'H₂ + O₂: Next step reacts the next set');
      st.next();
      cur.anim.f = 0;
      ok(st.index === 3 && X.free('H2').length === 0 && X.free('O2').length === 2 && !out.classList.contains('is-off') && /0 H/.test(document.querySelector('#right .st-lim-count').textContent),
        'H₂ + O₂: once the H₂ is used up, 2 O₂ are left and the limiting and excess show');
      st.back();
      ok(out.classList.contains('is-off') && X.evs.length === 2 && X.free('H2').length === 2, 'H₂ + O₂: Back takes the last reaction back');
      document.querySelector('#footL .btn').click();
      ok(st.index === 0 && X.evs.length === 0 && X.mols[0].x === 115, 'H₂ + O₂: Start over puts every molecule back');
      // a real drag with the pointer: the molecule follows it, in the picture's own units
      const cv = cur.canvases[0].cv, r = cv.getBoundingClientRect(), m = X.mols[1];
      const ev = (type, x, y) => cv.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX: r.left + x / 760 * r.width, clientY: r.top + y / 340 * r.height }));
      ev('pointerdown', 280, 88); ev('pointermove', 330, 120); ev('pointermove', 380, 140); ev('pointerup', 380, 140);
      ok(r.width > 0 && Math.abs(m.x - 380) < 1.5 && Math.abs(m.y - 140) < 1.5, 'H₂ + O₂: dragging with the pointer moves the O₂ (' + m.x.toFixed(1) + ', ' + m.y.toFixed(1) + ')');
    })();
    // the last three worked examples: the problem with its scene beside it (a little bigger than the first two's), then
    // the unit analysis at full width
    ['p14-ex-yield', 'p14-ex-purity', 'p14-ex-all'].forEach(id => {
      AB.apply(document.getElementById(id), true);
      const kids = [...document.getElementById('left').children], head = kids[0], pic = head && head.querySelector('.st-ex-pic'), q = head && head.querySelector('.st-calc-q');
      const ok1 = q && pic && kids[1] && kids[1].classList.contains('ab-eqn') && pic.getBoundingClientRect().left > q.getBoundingClientRect().left;
      const w = pic ? pic.getBoundingClientRect().width : 0, wl = document.getElementById('left').getBoundingClientRect().width;
      ok(ok1 && w > 0.3 * wl && w < 0.5 * wl, id + ': the problem with the scene beside it (' + Math.round(w) + ' of ' + Math.round(wl) + ' px), then the unit analysis');
      // every line of working stays as the next one comes in (teacher, 2026-12-02: students see where each number came from)
      const st = AB.cur().steps; st.reset(); st.next(); st.next();
      const shown = document.querySelectorAll('#left .ab-eqn .ab-calc-line').length;
      const grid = document.getElementById('grid'), held = grid.classList.contains('ua-hold') && !grid.classList.contains('ua-checked');
      st.all();
      const all = document.querySelectorAll('#left .ab-eqn .ab-calc-line').length;
      ok(shown === 2 && all === st.length - 1, id + ': each line stays on the page (' + shown + ' after 2 steps, ' + all + ' lines and the check of ' + st.length + ' steps at the end)');
      // the crossing out is the last check (teacher, 2026-12-03)
      const checked = grid.classList.contains('ua-checked'); st.back();
      ok(held && checked && !grid.classList.contains('ua-checked'), id + ': the units are crossed out only on the last step (' + [held, checked, grid.className] + ')');
    });
    // the first two worked examples are unit analysis only (teacher, 2026-12-02): no boxes and arrows, one factor per step
    const txt = () => document.querySelector('#left .st-board').textContent.replace(/\s+/g, ' ');
    const coOn = () => [...document.querySelectorAll('#left .st-ratio-coef.is-on')].map(b => b.dataset.co).join();
    AB.apply(document.getElementById('p14-ex-limit'), true);
    (function () {
      const cur = AB.cur(), st = cur.steps, kids = [...document.getElementById('left').children];
      const pic = kids[0].querySelector('.st-bd-pic'), qb = kids[0].querySelector('.st-calc-q');
      ok(cur.canvases.length === 1 && qb && pic && kids[1].classList.contains('st-board') && st.length === 8 &&
        pic.getBoundingClientRect().left > qb.getBoundingClientRect().left && pic.getBoundingClientRect().width < kids[1].getBoundingClientRect().width * 0.45,
        'thermite: the problem with a small scene beside it, then the unit analysis at full width; 8 steps (' + st.length + ')');
      const bd = document.querySelector('#left .st-board');
      st.reset(); st.all();
      const rows = bd.querySelector('.st-bd-rows');
      const rb = rows.getBoundingClientRect(), bb = bd.getBoundingClientRect();
      ok(Math.abs((rb.left - bb.left) - (bb.right - rb.right)) < 2, 'thermite: the unit analysis is centred (' + Math.round(rb.left - bb.left) + ' / ' + Math.round(bb.right - rb.right) + ')');
      ok(cur.anim.target === 1, 'thermite: the scene runs at the limiting step');
      st.reset(); st.next();
      ok(document.querySelectorAll('#left .st-board .ua-step').length === 1 && coOn() === '', 'thermite step 1: 60.0 g Al and the first factor only');
      st.next();
      ok(document.querySelectorAll('#left .st-board .ua-step').length === 2 && coOn() === 'Al,Fe', 'thermite step 2: the mole ratio, and its coefficients turn blue');
      st.next();
      ok(/=\s?124 g Fe/.test(txt()), 'thermite step 3: Al could make 124 g Fe (' + txt().slice(-30) + ')');
      st.next(); st.next(); st.next();
      const res = [...document.querySelectorAll('#left .st-bd-res')];
      const above = res.length === 2 && res[0].offsetTop + res[0].offsetHeight <= res[1].offsetTop + 1 && Math.abs(res[0].offsetLeft - res[1].offsetLeft) < 1;   // layout, not the slide in progress
      ok(above && /105 g Fe/.test(res[1].textContent) && coOn() === 'Fe2O3,Fe', 'thermite step 6: both chains end at g Fe, one result above the other');
      ok(!document.querySelector('#left .st-bd-res.is-limit'), 'thermite: nothing is marked limiting yet');
      st.next();
      const lim = document.querySelector('#left .st-bd-res.is-limit');
      ok(lim && /105 g Fe/.test(lim.textContent) && /limiting: Fe/.test(lim.textContent) && /excess: Al/.test(document.querySelector('#left .st-bd-res.is-excess').textContent),
        'thermite step 7: 105 g Fe changes colour, limiting: Fe₂O₃; Al is excess');
      ok(bd.classList.contains('ua-hold') && !bd.classList.contains('ua-checked'), 'thermite: no units crossed out before the last step');
      st.next();
      ok(bd.classList.contains('ua-checked') && bd.querySelectorAll('.ua-x').length > 0, 'thermite step 8: the last check crosses out the units that cancel');
    })();
    AB.apply(document.getElementById('p14-ex-three'), true);
    (function () {
      const cur = AB.cur(), st = cur.steps;
      ok(!cur.canvases.length && document.querySelector('#left .st-board') && st.length === 11, 'three reactants: unit analysis only, no picture, 11 steps (' + st.length + ')');
      st.reset(); st.all();
      const res = [...document.querySelectorAll('#left .st-bd-res')], lim = document.querySelectorAll('#left .st-bd-res.is-limit'), exc = document.querySelectorAll('#left .st-bd-res.is-excess');
      const col = res.length === 3 && res.every(r => Math.abs(r.offsetLeft - res[0].offsetLeft) < 1) && res[0].offsetTop < res[1].offsetTop && res[1].offsetTop < res[2].offsetTop;
      ok(col && lim.length === 1 && /38\.2 g I/.test(lim[0].textContent) && /limiting: KI/.test(lim[0].textContent) && exc.length === 2,
        'three reactants: three results in a column; 38.2 g I₂ is limiting (KI), the other two are excess');
    })();
    AB.apply(document.getElementById('p14-ex-excess'), true);
    (function () {
      const st = AB.cur().steps;
      ok(st.length === 13, 'Mg + O₂: 13 steps (' + st.length + ')');
      const bd = document.querySelector('#left .st-board');
      st.reset(); st.all(); ok(AB.cur().anim.target === 2, 'Mg + O₂: the scene rings the Mg left over at the last step'); st.reset();
      st.reset(); for (let i = 0; i < 7; i++) st.next();
      ok(/limiting: O/.test(document.querySelector('#left .st-bd-res.is-limit').textContent) && !bd.classList.contains('ua-checked'), 'Mg + O₂ step 7: O₂ is limiting, nothing crossed out yet');
      st.next();
      ok(bd.classList.contains('ua-checked') && document.querySelector('#left .st-bd-rows'), 'Mg + O₂ step 8: the last check of the two chains crosses out their units');
      st.next();
      const sub = document.querySelector('#left .st-bd-sub'), vals = sub ? [...sub.querySelectorAll('.st-bd-val')].map(v => v.textContent).join(' | ') : '';
      ok(!document.querySelector('#left .st-bd-rows') && vals === '16.6 g MgO | 12.6 g MgO | 4.0 g MgO', 'Mg + O₂ step 9: the chains go; 16.6 g MgO − 12.6 g MgO = 4.0 g MgO (' + vals + ')');
      st.next(); st.next();
      ok(coOn() === 'Mg,MgO', 'Mg + O₂ step 11: backwards, the mole ratio is MgO to Mg');
      st.next();
      ok(/=\s?2\.4 g Mg\s?left over/.test(txt()) && !bd.classList.contains('ua-checked'), 'Mg + O₂ step 12: 4.0 g MgO backwards is 2.4 g Mg left over, its units not crossed out yet (' + txt().slice(-40) + ')');
      st.next();
      ok(bd.classList.contains('ua-checked'), 'Mg + O₂ step 13: the last check crosses out its units');
      st.reset(); for (let i = 0; i < 9; i++) st.next(); st.back();
      ok(document.querySelector('#left .st-bd-rows') && document.querySelectorAll('#left .st-bd-chain').length === 2, 'Mg + O₂: Back from the subtraction brings both chains back');
    })();
    // the picture keeps its size as lines appear
    function steady(view) {
      teach.forEach(id => {
        AB.apply(document.getElementById(id), true);
        const sec = AB.cur().sec;
        (sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
          if (tab) AB.load(id, tab);
          // the picture keeps its size; the first two worked examples have no picture, so their board keeps its size
          const cur = AB.cur(), cv2 = cur.canvases.length ? cur.canvases[0].cv : document.querySelector('#left .st-board'), sizes = [];
          cur.steps.reset();
          for (let k = 0; k <= cur.steps.length; k++) { sizes.push(Math.round(cv2.getBoundingClientRect().height)); cur.steps.next(); }
          ok(sizes.every(s => s === sizes[0]) && (sizes[0] > 0 || view !== 'reading view'), view + ': ' + id + (tab ? ' / ' + tab : '') + (cur.canvases.length ? ' picture' : ' unit analysis') + ' stays ' + sizes[0] + ' px tall');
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
    ok(prac.every(id => seen.indexOf(id) >= 0) && seen.indexOf('p14-ex-all') >= 0, 'presentation view reaches Putting it together and shows every practice section');
    document.getElementById('learnToggle').click();
    const pre = document.createElement('pre'); pre.textContent = out.join('\n'); document.body.appendChild(pre);
  }
  if (new URLSearchParams(location.search).has('selftest')) setTimeout(() => {
    try { run(); } catch (e) { const pre = document.createElement('pre'); pre.textContent = out.concat(['FAIL the self-test stopped: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')]).join('\n'); document.body.appendChild(pre); }
  }, 400);
})();
