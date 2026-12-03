/* Guide 3 stage sections (excess-limiting.html): Part 1.4 Excess and Limiting. Loads before
   ap-chemistry-12/acids-bases/assets/ab-guide.js, which calls window.AbGuideMore(kit) and adds these to its sections
   (the same controller as Guides 1 and 2). Shared pieces come from StKit (assets/st-kit.js); pictures from StDraw3.
   One method all the way through (strategy, approved 2026-12-01): every reactant crosses the stoichiometry bridge to the
   product. The one that makes the least product is the limiting reactant, and that least amount is the theoretical
   yield. The excess used comes from the limiting reactant, and what is left is what we had minus what we used.
   Layout like the ICE Tables page (teacher, 2026-12-01): each problem type is a worked Example (picture + unit analysis,
   one step at a time) followed by a Your turn practice section (.practice-beat, skipped in presentation view).
   Problems are our own, the same shape as the plan's (DISCOVERY.md). Every number: StChem (Data Booklet masses). */
(function () {
  'use strict';
  const CH = window.StChem, D3 = window.StDraw3;
  window.AbGuideMore = function (K) {
    const { U, el, left, right, footL, footR, UI } = K;
    const S = window.StKit(K);
    const { h, M, x, fr, steps, qty, molFrac, blue, fmtH, practice, cards, opt } = S;
    const chain = U.chain, uni = CH.uni, F = (v, s) => CH.fmt(v, s, 'text');

    // ---------- the bridge from one reactant to the product ----------
    const toP = (g, fA, a, fP, b) => +g / M(fA) * b / a * M(fP);
    // g A × 1 mol A / g A × b mol P / a mol A × g P / 1 mol P = … g P (bold: the answer to the question)
    const gChain = (g, fA, a, fP, b, sig, bold) => {
      const v = fmtH(toP(g, fA, a, fP, b), sig) + ' g ' + h(fP);
      return chain(qty(g, 'g', fA, true), molFrac(fA, false, true, true), blue(fr(qty(b, 'mol', fP, true), qty(a, 'mol', fA, true))), molFrac(fP, true, false, true)) +
        ' = ' + (bold ? '<b>' + v + '</b>' : v);
    };
    // the same crossing as a row of boxes on the picture: given → moles → moles of product → grams of product
    const rowOf = (g, fA, a, fP, b, sig) => {
      const mA = +g / M(fA), mP = mA * b / a;
      return { nodes: [['given', g + ' g ' + uni(fA)], ['moles', F(mA, sig) + ' mol ' + uni(fA)], ['moles', F(mP, sig) + ' mol ' + uni(fP)], ['could make', F(mP * M(fP), sig) + ' g ' + uni(fP)]] };
    };
    // a balanced equation whose coefficients can turn blue: terms [[coefficient, formula]], split = first product.
    // An unwritten 1 boxes the formula instead (as Guide 2).
    const coK = (s, k, boxed) => '<b class="st-ratio-coef' + (boxed ? ' is-f' : '') + '" data-co="' + k + '">' + s + '</b>';
    const eqn = (terms, split) => terms.map(([c, f], i) => (i === 0 ? '' : i === split ? ' → ' : ' + ') + (c === 1 ? coK(h(f), f, true) : coK(c, f) + h(f))).join('');
    const plainEq = (terms, split) => terms.map(([c, f], i) => (i === 0 ? '' : i === split ? ' → ' : ' + ') + (c === 1 ? '' : c + ' ') + h(f)).join('');
    const pct = (num, den, unit, res) => fr(num + ' ' + x(unit), den + ' ' + x(unit)) + ' × 100% = ' + res;

    // a worked example: the problem and its equation, the unit analysis (one line per step: the newest line holds
    // the newest calculation; the picture keeps every result), then the picture. A line's `blue` lists the
    // coefficients its mole ratio uses; they turn blue with it.
    function example(o) {
      const q = el('div', 'ab-calc-q st-calc-q', o.q + (o.eqn ? '<div class="ab-mini st-rxn">' + o.eqn + '</div>' : ''));
      left.appendChild(q);
      const a = K.anim(), c = K.cur(); c.anim = a; c.lines = o.lines;
      c.steps = UI.stepper(left, o.lines, { bar: footR, reserve: true, onStep: i => {
        let st = 0;
        for (let k = 0; k <= i; k++) if (o.lines[k].state != null) st = o.lines[k].state;
        a.target = st;
        const on = i >= 0 ? o.lines[i].blue || [] : [];
        q.querySelectorAll('[data-co]').forEach(b => b.classList.toggle('is-on', on.indexOf(b.dataset.co) >= 0));
      } });
      K.canvas(o.h, (g, W, H, t, dt) => { K.stepAnim(a, dt / (o.slow || 1)); o.draw(g, W, H, a.f, t); }, () => K.tap(a), o.aria);
      return a;
    }

    // ---------- the burger game (StBurger: assets/st-burger.js) ----------
    // The students make the burgers (teacher, 2026-12-02). Next step builds the next one for us: one step per burger, then a
    // step that shows what each pile could make and what is left. Burgers made by hand move the step count with them.
    const SB = window.StBurger, GAME_H = 430;
    const R1 = { recipe: [['bun', 1], ['patty', 2], ['cheese', 1]], layers: ['patty', 'cheese', 'patty'] };
    const R2 = { recipe: [['bun', 1], ['patty', 1], ['cheese', 2], ['tomato', 2], ['lettuce', 1]], layers: ['patty', 'cheese', 'cheese', 'tomato', 'tomato', 'lettuce'] };
    const ROUNDS = {
      r1: Object.assign({ pile: { bun: 6, patty: 8, cheese: 5 } }, R1),
      r2: Object.assign({ pile: { bun: 6, patty: 7, cheese: 9, tomato: 10, lettuce: 5 } }, R2)
    };
    const MINE = Object.assign({ pile: { bun: 5, patty: 7, cheese: 4 } }, R1);
    const MAX = { bun: 10, patty: 12, cheese: 10 };
    const BEST = {};   // best times, until the page closes (nothing is saved)
    const PREDICT = {
      r1: [['How many burgers can we make?', opt(['4', '5', '6', '8'], 0),
        'Each burger needs 2 patties, so 8 patties make only 4 burgers. The 6 buns could make 6 and the 5 cheese slices could make 5.'],
      ['Which ingredient runs out first?', opt(['Buns', 'Patties', 'Cheese'], 1),
        'The patties run out first, even though we have more patties than anything else: each burger uses 2 of them.']],
      r2: [['How many burgers can we make?', opt(['4', '5', '6', '7'], 0),
        'Each burger needs 2 cheese slices, so 9 slices make only 4 burgers (with 1 slice left). The tomato and the lettuce make 5, the buns 6 and the patties 7.'],
      ['Which ingredient runs out first?', opt(['Buns', 'Patties', 'Cheese', 'Tomato', 'Lettuce'], 2),
        'The cheese runs out first. 9 slices looks like plenty, but each burger uses 2 of them.']]
    };
    function burgerGame(s, bestKey) {
      let sync = false, st = null;
      const live = el('p', 'st-sr'); live.setAttribute('aria-live', 'polite');
      const game = SB.game(s, { best: BEST, bestKey,
        say: m => { live.textContent = m; },
        progress: n => { if (!st) return; sync = true; while (st.index < n) st.next(); sync = false; },
        aria: txt => c.cv.setAttribute('aria-label', txt) });
      const at = e => { const r = c.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.w, (e.clientY - r.top) / r.height * c.h]; };
      const c = K.canvas(GAME_H, (g, W, H, t) => game.draw(g, W, H, t), e => game.press(game.hit(...at(e))), game.aria());
      c.cv.parentNode.appendChild(live);
      c.cv.tabIndex = 0; c.cv.style.touchAction = 'manipulation';
      c.cv.addEventListener('pointermove', e => { c.cv.style.cursor = game.hover(...at(e)) ? 'pointer' : 'default'; });
      c.cv.addEventListener('pointerleave', () => game.hover(-1, -1));
      c.cv.addEventListener('keydown', e => { if (!e.altKey && !e.ctrlKey && !e.metaKey && game.key(e.key)) { e.preventDefault(); e.stopPropagation(); } });
      const stepUp = () => { footR.innerHTML = ''; st = S.stepper(Array.from({ length: game.made + 1 }, () => ({})), i => { if (!sync) game.goto(i + 1); }); };
      stepUp();
      const again = el('button', 'btn btn-sm', 'Start over'); again.type = 'button';
      again.addEventListener('click', () => st.reset());
      footL.appendChild(again);
      K.cur().game = game;   // dev: dev/guide3-test.js
      return { game, c, replan() { game.replan(); c.cv.setAttribute('aria-label', game.aria()); stepUp(); } };
    }

    // ---------- worked examples (our own, the plan's shapes) ----------
    const EX1 = { rows: [rowOf('60.0', 'Al', 2, 'Fe', 2, 3), rowOf('150.0', 'Fe2O3', 1, 'Fe', 2, 3)], win: 1 };
    const EX2 = {
      rows: [rowOf('10.00', 'Mg', 2, 'MgO', 2, 3), rowOf('5.00', 'O2', 1, 'MgO', 2, 3)], win: 1,
      used: { nodes: [['limiting', '5.00 g O₂'], ['moles', F(5 / M('O2'), 3) + ' mol O₂'], ['moles', F(5 / M('O2') * 2, 3) + ' mol Mg'], ['used', F(toP(5, 'O2', 1, 'Mg', 2), 3) + ' g Mg']] },
      bar: { name: '10.00 g Mg', have: 10, used: toP(5, 'O2', 1, 'Mg', 2), usedText: F(toP(5, 'O2', 1, 'Mg', 2), 3) + ' g used', leftText: (10 - +F(toP(5, 'O2', 1, 'Mg', 2), 3)).toFixed(2) + ' g left over' }
    };
    const EX3 = { rows: [rowOf('10.0', 'KMnO4', 2, 'I2', 5, 3), rowOf('50.0', 'KI', 10, 'I2', 5, 3), rowOf('40.0', 'H2SO4', 8, 'I2', 5, 3)], win: 1 };
    const AG = { theo: toP(2.00, 'Cu', 1, 'Ag', 2), actual: 6.12 };
    const LS = { sample: 50.0, co2: 18.5 }; LS.pure = toP(LS.co2, 'CO2', 1, 'CaCO3', 1);
    const MC = { start: 162.40, end: 159.70, chips: 10.00 }; MC.co2 = +(MC.start - MC.end).toFixed(2);
    MC.cacl2 = toP(MC.co2, 'CO2', 1, 'CaCl2', 1); MC.used = toP(MC.co2, 'CO2', 1, 'CaCO3', 1); MC.theo = toP(MC.chips, 'CaCO3', 1, 'CO2', 1);

    // ---------- practice (Your turn: our own, the same shapes) ----------
    // which reactant is limiting: a choice, then the product; the answer works every reactant across the bridge
    const limitQ = (reacts, prod, sig) => {
      // reacts: [[g, f, coef]]; prod: [f, coef]
      const made = reacts.map(([g, f, a]) => toP(g, f, a, prod[0], prod[1]));
      const k = made.indexOf(Math.min.apply(null, made));
      const names = reacts.map(r => uni(r[1]));
      return {
        k, made,
        pick: { q: 'Which reactant is limiting?', pick: names, correct: k,
          why: reacts.map(([g, f], i) => uni(f) + ' could make ' + F(made[i], sig) + ' g ' + uni(prod[0])).join(', ') + '. ' + names[k] + ' makes the least, so it is the limiting reactant.',
          hint: 'Find the mass of ' + uni(prod[0]) + ' each reactant could make on its own. The one that makes the least is limiting.' },
        num: { q: 'What mass of ' + h(prod[0]) + ' forms?', unit: 'g ' + h(prod[0]), answer: made[k], sig,
          hint: 'Each reactant crosses the bridge: grams → moles → moles of ' + uni(prod[0]) + ' (the mole ratio) → grams of ' + uni(prod[0]) + '. The smaller answer is the theoretical yield.',
          work: reacts.map(([g, f, a]) => gChain(g, f, a, prod[0], prod[1], sig)).concat(['limiting reactant: ' + h(reacts[k][1]) + ' · theoretical yield: <b>' + fmtH(made[k], sig) + ' g ' + h(prod[0]) + '</b>']) }
      };
    };
    // how much of an excess reactant is left: the limiting reactant crosses the bridge to it
    const leftQ = (have, fE, lim, sig, dp) => {
      // lim: [g, f, coef of limiting], fE: [f, coef]
      const used = toP(lim[0], lim[1], lim[2], fE[0], fE[1]), usedR = +fmtH(used, sig).replace(/<[^>]+>/g, ''), left = +have - usedR;
      return { q: 'How much ' + h(fE[0]) + ' is left over?', unit: 'g ' + h(fE[0]), answer: +have - used, sig, tol: 0.012,
        sigNote: 'Check your significant figures: when we subtract, we keep the fewest decimal places, so we write ' + left.toFixed(dp) + ' g ' + h(fE[0]) + '.',
        hint: 'The limiting reactant crosses the bridge to ' + uni(fE[0]) + ': that is how much is used. Then subtract it from what we had.',
        work: [gChain(lim[0], lim[1], lim[2], fE[0], fE[1], sig) + ' used', have + ' g ' + h(fE[0]) + ' − ' + fmtH(used, sig) + ' g ' + h(fE[0]) + ' = <b>' + left.toFixed(dp) + ' g ' + h(fE[0]) + '</b> left over'] };
    };
    const lead = (s, terms, split) => ({ lead: s + '<br><span class="st-eq">' + plainEq(terms, split) + '</span>' });

    const T1a = limitQ([['28.0', 'N2', 1], ['9.00', 'H2', 3]], ['NH3', 2], 3);
    const T1b = limitQ([['10.0', 'Na', 2], ['10.0', 'Cl2', 1]], ['NaCl', 2], 3);
    const T1c = limitQ([['50.0', 'Cu', 3], ['125', 'HNO3', 8]], ['NO', 2], 3);
    const PRAC_LIMIT = [
      lead('Nitrogen and hydrogen make ammonia. 28.0 g of N<sub>2</sub> reacts with 9.00 g of H<sub>2</sub>.', [[1, 'N2'], [3, 'H2'], [2, 'NH3']], 2), T1a.pick, T1a.num,
      lead('Sodium burns in chlorine gas. 10.0 g of Na reacts with 10.0 g of Cl<sub>2</sub>.', [[2, 'Na'], [1, 'Cl2'], [2, 'NaCl']], 2), T1b.pick, T1b.num,
      lead('Copper reacts with nitric acid. 50.0 g of Cu reacts with 125 g of HNO<sub>3</sub>.', [[3, 'Cu'], [8, 'HNO3'], [3, 'Cu(NO3)2'], [2, 'NO'], [4, 'H2O']], 2), T1c.pick, T1c.num
    ];
    const T2a = limitQ([['6.00', 'H2', 2], ['32.0', 'O2', 1]], ['H2O', 2], 3);
    const T2b = limitQ([['40.0', 'SO2', 2], ['12.00', 'O2', 1]], ['H2SO4', 2], 3);
    const PRAC_EXCESS = [
      lead('Hydrogen burns in oxygen. 6.00 g of H<sub>2</sub> reacts with 32.0 g of O<sub>2</sub>.', [[2, 'H2'], [1, 'O2'], [2, 'H2O']], 2), T2a.pick, T2a.num,
      leftQ('6.00', ['H2', 2], ['32.0', 'O2', 1], 3, 2),
      lead('Sulfur dioxide, oxygen and plenty of water make sulfuric acid. 40.0 g of SO<sub>2</sub> reacts with 12.00 g of O<sub>2</sub>.', [[2, 'SO2'], [1, 'O2'], [2, 'H2O'], [2, 'H2SO4']], 3), T2b.pick, T2b.num,
      leftQ('12.00', ['O2', 1], ['40.0', 'SO2', 2], 3, 2)
    ];
    const T3a = limitQ([['20.0', 'Fe', 4], ['8.00', 'O2', 3], ['10.0', 'H2O', 6]], ['Fe(OH)3', 4], 3);
    const T3b = limitQ([['5.40', 'Al', 2], ['6.00', 'NaOH', 2], ['20.0', 'H2O', 6]], ['H2', 3], 3);
    const PRAC_THREE = [
      lead('Iron rusts in oxygen and water. 20.0 g of Fe, 8.00 g of O<sub>2</sub> and 10.0 g of H<sub>2</sub>O react.', [[4, 'Fe'], [3, 'O2'], [6, 'H2O'], [4, 'Fe(OH)3']], 3), T3a.pick, T3a.num,
      lead('Some drain cleaners hold aluminum and sodium hydroxide. With water they give off hydrogen gas. 5.40 g of Al, 6.00 g of NaOH and 20.0 g of H<sub>2</sub>O react.', [[2, 'Al'], [2, 'NaOH'], [6, 'H2O'], [2, 'NaAl(OH)4'], [3, 'H2']], 3), T3b.pick, T3b.num,
      leftQ('5.40', ['Al', 2], ['6.00', 'NaOH', 2], 3, 2)
    ];
    // percentage yield: the theoretical yield first, then actual ÷ theoretical
    const theoQ = (g, fA, a, fP, b, sig) => ({ q: 'What is the theoretical yield of ' + h(fP) + '?', unit: 'g ' + h(fP), answer: toP(g, fA, a, fP, b), sig, sigAlt: [3],
      hint: 'grams ' + uni(fA) + ' → moles ' + uni(fA) + ' → moles ' + uni(fP) + ' (the mole ratio) → grams ' + uni(fP) + '.',
      work: [gChain(g, fA, a, fP, b, sig, true)] });
    const yieldQ = (actual, theo, sigT, fP) => ({ q: 'What is the percentage yield?', unit: '%', answer: actual / theo * 100, sig: 3,
      hint: 'Percentage yield = actual yield ÷ theoretical yield × 100%.',
      work: ['percentage yield = ' + pct(actual.toFixed(2), fmtH(theo, sigT), 'g ' + h(fP), '<b>' + fmtH(actual / theo * 100, 3) + '%</b>')] });
    const KCL = toP(12.25, 'KClO3', 2, 'O2', 3), ZN = toP(5.00, 'Zn', 1, 'Cu', 1), MGC = toP(1.50, 'Mg', 1, 'MgCl2', 1);
    const PRAC_YIELD = [
      lead('Heating potassium chlorate gives off oxygen. We heat 12.25 g of KClO<sub>3</sub> and collect 4.50 g of O<sub>2</sub>.', [[2, 'KClO3'], [2, 'KCl'], [3, 'O2']], 1),
      theoQ('12.25', 'KClO3', 2, 'O2', 3, 4), yieldQ(4.50, KCL, 4, 'O2'),
      lead('We put 5.00 g of zinc into excess copper(II) sulfate solution and collect 4.27 g of copper.', [[1, 'Zn'], [1, 'CuSO4'], [1, 'ZnSO4'], [1, 'Cu']], 2),
      theoQ('5.00', 'Zn', 1, 'Cu', 1, 3), yieldQ(4.27, ZN, 3, 'Cu'),
      lead('Before a lab, we plan to react 1.50 g of magnesium ribbon with excess HCl.', [[1, 'Mg'], [2, 'HCl'], [1, 'MgCl2'], [1, 'H2']], 2),
      Object.assign(theoQ('1.50', 'Mg', 1, 'MgCl2', 1, 3), { q: 'What is the theoretical yield of MgCl<sub>2</sub>? This is our hypothesis for the lab.', sigAlt: null }),
      { q: 'If we expect a 95.0% yield, what mass of MgCl<sub>2</sub> should we collect?', unit: 'g ' + h('MgCl2'), answer: MGC * 0.95, sig: 3,
        hint: '95.0% yield means 95.0 g collected for every 100 g of theoretical yield.',
        work: [chain(fmtH(MGC, 3) + ' ' + x('g ' + h('MgCl2') + ' theoretical'), fr('95.0 g ' + h('MgCl2') + ' actual', '100 ' + x('g ' + h('MgCl2') + ' theoretical'))) + ' = <b>' + fmtH(MGC * 0.95, 3) + ' g ' + h('MgCl2') + '</b>'] }
    ];
    // percentage purity
    const CUS = toP(640, 'Cu', 2, 'Cu2S', 1), NAH = toP(1.82, 'CO2', 1, 'NaHCO3', 2);
    const PRAC_PURITY = [
      lead('Copper can be made by roasting chalcocite ore, which contains Cu<sub>2</sub>S. A 2.50 kg sample of ore gives 0.640 kg of Cu. All of the Cu<sub>2</sub>S reacts.', [[1, 'Cu2S'], [1, 'O2'], [2, 'Cu'], [1, 'SO2']], 2),
      { q: 'What mass of Cu<sub>2</sub>S was in the sample?', unit: 'g ' + h('Cu2S'), answer: CUS, sig: 3,
        hint: 'Change kg of Cu to g first, then cross the bridge from Cu back to Cu₂S.',
        work: [chain('0.640 ' + x('kg Cu'), fr('1000 ' + x('g Cu'), '1 ' + x('kg Cu')), molFrac('Cu', false, true, true), blue(fr(qty(1, 'mol', 'Cu2S', true), qty(2, 'mol', 'Cu', true))), molFrac('Cu2S', true, false, true)) + ' = <b>' + fmtH(CUS, 3) + ' g ' + h('Cu2S') + '</b>'] },
      { q: 'What is the percentage purity of Cu<sub>2</sub>S in the ore?', unit: '%', answer: CUS / 2500 * 100, sig: 3,
        hint: 'Percentage purity = mass of Cu₂S ÷ mass of the sample × 100%. Use the same units for both.',
        work: ['2.50 kg = 2500 g', 'percentage purity = ' + pct(fmtH(CUS, 3), '2500', 'g', '<b>' + fmtH(CUS / 25, 3) + '%</b>')] },
      lead('Baking soda breaks down when it is heated. An 8.00 g sample of impure baking soda gives off 1.82 g of CO<sub>2</sub>.', [[2, 'NaHCO3'], [1, 'Na2CO3'], [1, 'H2O'], [1, 'CO2']], 1),
      { q: 'What mass of NaHCO<sub>3</sub> was in the sample?', unit: 'g ' + h('NaHCO3'), answer: NAH, sig: 3,
        hint: 'Cross the bridge from the CO₂ back to NaHCO₃.', work: [gChain('1.82', 'CO2', 1, 'NaHCO3', 2, 3, true)] },
      { q: 'What is the percentage purity of the baking soda?', unit: '%', answer: NAH / 8 * 100, sig: 3,
        hint: 'Percentage purity = mass of NaHCO₃ ÷ mass of the sample × 100%.',
        work: ['percentage purity = ' + pct(fmtH(NAH, 3), '8.00', 'g', '<b>' + fmtH(NAH / 8 * 100, 3) + '%</b>')] }
    ];
    // putting it together: a reaction that stops early, then the tough one
    const AL = { cu: 15.0 }; AL.mol = AL.cu / M('Cu'); AL.alcl3 = AL.mol * 2 / 3 * M('AlCl3'); AL.used = AL.mol * 2 / 3 * M('Al'); AL.theo = toP(6.75, 'Al', 2, 'Cu', 3);
    const ZA = 3000 * 0.065 / M('ZnCO3') * M('ZnO') * 0.85, ZB = 50.0 / 0.9 / M('ZnO') * M('ZnCO3') / 0.048;
    const g_ = (n, lab, c) => n + ' ' + (c ? x(lab) : lab);
    const PRAC_ALL = [
      lead('We put 6.75 g of aluminum foil into a small excess of copper(II) chloride solution. When we take the foil out, 15.0 g of copper has formed.', [[2, 'Al'], [3, 'CuCl2'], [2, 'AlCl3'], [3, 'Cu']], 2),
      { q: 'What mass of AlCl<sub>3</sub> formed?', unit: 'g ' + h('AlCl3'), answer: AL.alcl3, sig: 3,
        hint: 'The copper tells us how far the reaction got. Cross the bridge from Cu to AlCl₃.', work: [gChain('15.0', 'Cu', 3, 'AlCl3', 2, 3, true)] },
      { q: 'What mass of Al is left?', unit: 'g Al', answer: 6.75 - AL.used, sig: 3,
        hint: 'Cross the bridge from Cu to Al to find the Al used, then subtract it from 6.75 g.',
        work: [gChain('15.0', 'Cu', 3, 'Al', 2, 3) + ' used', '6.75 g Al − ' + fmtH(AL.used, 3) + ' g Al = <b>' + (6.75 - +fmtH(AL.used, 3)).toFixed(2) + ' g Al</b> left'] },
      { q: 'What is the percentage yield of Cu?', unit: '%', answer: AL.cu / AL.theo * 100, sig: 3,
        hint: 'The theoretical yield comes from all 6.75 g of Al. Then actual ÷ theoretical × 100%.',
        work: [gChain('6.75', 'Al', 2, 'Cu', 3, 3) + ' theoretical', 'percentage yield = ' + pct('15.0', fmtH(AL.theo, 3), 'g Cu', '<b>' + fmtH(AL.cu / AL.theo * 100, 3) + '%</b>')] },
      lead('Tough one! Zinc oxide is made by heating smithsonite ore, which contains zinc carbonate.', [[1, 'ZnCO3'], [1, 'ZnO'], [1, 'CO2']], 1),
      { q: 'A 3.00 kg sample of ore contains 6.50% ZnCO<sub>3</sub>. If the reaction has an 85.0% yield, what mass of ZnO forms?', unit: 'g ' + h('ZnO'), answer: ZA, sig: 3,
        hint: 'kg ore → g ore → g ZnCO₃ (6.50 g in every 100 g of ore) → mol ZnCO₃ → mol ZnO → g ZnO, then 85.0 g actual for every 100 g theoretical.',
        work: [chain(g_('3.00', 'kg ore', true), fr(g_('1000', 'g ore', true), g_('1', 'kg ore', true)), fr(g_('6.50', 'g ' + h('ZnCO3'), true), g_('100', 'g ore', true)), molFrac('ZnCO3', false, true, true),
          blue(fr(qty(1, 'mol', 'ZnO', true), qty(1, 'mol', 'ZnCO3', true))), molFrac('ZnO', true, false, true), fr('85.0 g ' + h('ZnO') + ' actual', g_('100', 'g ' + h('ZnO') + ' theoretical', true))) + ' = <b>' + fmtH(ZA, 3) + ' g ' + h('ZnO') + '</b>'],
        sigNote: 'Check your significant figures: 3.00 kg, 6.50% and 85.0% each have 3, so we write ' + fmtH(ZA, 3) + ' g ZnO.' },
      { q: 'With a 90.0% yield, what mass of ore containing 4.80% ZnCO<sub>3</sub> do we need to make 50.0 g of ZnO?', unit: 'g ore', answer: ZB, sig: 3,
        hint: 'Work backwards: g ZnO collected → g ZnO theoretical (100 g for every 90.0 g) → mol ZnO → mol ZnCO₃ → g ZnCO₃ → g ore (100 g for every 4.80 g of ZnCO₃).',
        work: [chain(g_('50.0', 'g ' + h('ZnO') + ' actual', true), fr(g_('100', 'g ' + h('ZnO') + ' theoretical', true), g_('90.0', 'g ' + h('ZnO') + ' actual', true)), molFrac('ZnO', false, true, true),
          blue(fr(qty(1, 'mol', 'ZnCO3', true), qty(1, 'mol', 'ZnO', true))), molFrac('ZnCO3', true, true, true), fr('100 g ore', g_('4.80', 'g ' + h('ZnCO3'), true))) + ' = <b>' + fmtH(ZB, 3) + ' g ore</b> (' + fmtH(ZB / 1000, 3) + ' kg)'] }
    ];

    return {
      'p14-burger': {
        tabs: [['r1', 'Round 1'], ['r2', 'Round 2'], ['mine', 'Your pile']],
        load(tab) {
          const s = tab === 'mine' ? MINE : ROUNDS[tab];
          const G = burgerGame(s, tab === 'mine' ? null : tab);
          if (tab !== 'mine') { cards(PREDICT[tab], 2); return; }
          // Your pile: choose how many of each ingredient, then build
          const box = el('div', 'st-pile'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Your pile');
          right.appendChild(box);
          s.recipe.forEach(([k]) => {
            const row = el('div', 'st-pile-row');
            const lab = el('span', 'st-pile-lab', SB.NAME[k][1].replace(/^./, m => m.toUpperCase()));
            const minus = el('button', 'btn btn-sm', '−'), plus = el('button', 'btn btn-sm', '+'), n = el('output', 'st-pile-n', String(s.pile[k]));
            minus.type = plus.type = 'button';
            minus.setAttribute('aria-label', 'One fewer ' + SB.NAME[k][0]); plus.setAttribute('aria-label', 'One more ' + SB.NAME[k][0]);
            n.setAttribute('aria-live', 'polite');
            const set = v => { s.pile[k] = Math.max(0, Math.min(MAX[k], v)); n.textContent = String(s.pile[k]); minus.disabled = s.pile[k] === 0; plus.disabled = s.pile[k] === MAX[k]; G.replan(); };
            minus.addEventListener('click', () => set(s.pile[k] - 1)); plus.addEventListener('click', () => set(s.pile[k] + 1));
            minus.disabled = s.pile[k] === 0; plus.disabled = s.pile[k] === MAX[k];
            row.append(lab, minus, n, plus); box.appendChild(row);
          });
        }
      },
      'p14-limiting': {
        load() {
          const a = S.scene(340, D3.h2o2, 'A container of 6 H₂ molecules and 5 O₂ molecules. Each Next step: three times, 2 H₂ and 1 O₂ rearrange into 2 H₂O. ' +
            'Then the H₂ has run out: 6 H₂O have formed and 2 O₂ molecules are left over.', 1.25);
          const mol = (n, f, c) => qty(n, n === 1 ? 'molecule' : 'molecules', f, c);
          steps([
            { state: 0, eqn: '2 H<sub>2</sub> + O<sub>2</sub> → 2 H<sub>2</sub>O' },
            { state: 0, eqn: chain(mol(6, 'H2', true), blue(fr(mol(2, 'H2O'), mol(2, 'H2', true)))) + ' = 6 molecules ' + h('H2O') },
            { state: 0, eqn: chain(mol(5, 'O2', true), blue(fr(mol(2, 'H2O'), mol(1, 'O2', true)))) + ' = 10 molecules ' + h('H2O') },
            { state: 3, eqn: '6 H<sub>2</sub> + 3 O<sub>2</sub> → 6 H<sub>2</sub>O' },
            { state: 4, eqn: 'limiting: H<sub>2</sub> · excess: O<sub>2</sub> (2 left over) · theoretical yield: 6 H<sub>2</sub>O' }
          ], a);
        }
      },
      'p14-ex-limit': {
        load() {
          const T = [[2, 'Al'], [1, 'Fe2O3'], [1, 'Al2O3'], [2, 'Fe']];
          example({
            q: 'In a thermite reaction, 60.0 g of Al reacts with 150.0 g of Fe<sub>2</sub>O<sub>3</sub>. What mass of iron forms?',
            eqn: eqn(T, 2), h: D3.limitRows.height(EX1), slow: 1.4, draw: (g, W, H, f) => D3.limitRows(g, W, H, EX1, f),
            lines: [
              { state: 1, blue: ['Al', 'Fe'], eqn: gChain('60.0', 'Al', 2, 'Fe', 2, 3) },
              { state: 2, blue: ['Fe2O3', 'Fe'], eqn: gChain('150.0', 'Fe2O3', 1, 'Fe', 2, 3) },
              { state: 3, eqn: 'limiting reactant: Fe<sub>2</sub>O<sub>3</sub> · theoretical yield: <b>' + fmtH(toP(150, 'Fe2O3', 1, 'Fe', 2), 3) + ' g Fe</b>' }
            ],
            aria: 'Each reactant crosses the bridge to iron. 60.0 g Al is 2.22 mol Al, which could make 2.22 mol Fe, 124 g Fe. 150.0 g Fe₂O₃ is 0.940 mol Fe₂O₃, which could make 1.88 mol Fe, 105 g Fe. ' +
              'Fe₂O₃ makes less, so Fe₂O₃ is the limiting reactant, Al is the excess reactant, and the theoretical yield is 105 g Fe.'
          });
        }
      },
      'p14-turn-limit': { load() { practice(PRAC_LIMIT); } },
      'p14-ex-excess': {
        load() {
          const T = [[2, 'Mg'], [1, 'O2'], [2, 'MgO']];
          const used = toP(5, 'O2', 1, 'Mg', 2);
          example({
            q: '10.00 g of Mg burns in 5.00 g of O<sub>2</sub>. What mass of MgO forms, and how much of the excess reactant is left over?',
            eqn: eqn(T, 2), h: D3.limitRows.height(EX2), slow: 1.4, draw: (g, W, H, f) => D3.limitRows(g, W, H, EX2, f),
            lines: [
              { state: 1, blue: ['Mg', 'MgO'], eqn: gChain('10.00', 'Mg', 2, 'MgO', 2, 3) },
              { state: 2, blue: ['O2', 'MgO'], eqn: gChain('5.00', 'O2', 1, 'MgO', 2, 3) },
              { state: 3, eqn: 'limiting reactant: O<sub>2</sub> · theoretical yield: <b>' + fmtH(toP(5, 'O2', 1, 'MgO', 2), 3) + ' g MgO</b>' },
              { state: 4, blue: ['O2', 'Mg'], eqn: gChain('5.00', 'O2', 1, 'Mg', 2, 3) + ' used' },
              { state: 5, eqn: '10.00 g Mg − ' + fmtH(used, 3) + ' g Mg = <b>' + (10 - +fmtH(used, 3)).toFixed(2) + ' g Mg</b> left over' }
            ],
            aria: '10.00 g Mg could make 16.6 g MgO; 5.00 g O₂ could make 12.6 g MgO. O₂ makes less, so O₂ is the limiting reactant and the theoretical yield is 12.6 g MgO. ' +
              'Then 5.00 g O₂ crosses the bridge to Mg: 0.156 mol O₂, 0.313 mol Mg, 7.59 g Mg used. A bar for the 10.00 g of Mg: 7.59 g used, 2.41 g left over.'
          });
        }
      },
      'p14-turn-excess': { load() { practice(PRAC_EXCESS); } },
      'p14-ex-three': {
        load() {
          const T = [[2, 'KMnO4'], [10, 'KI'], [8, 'H2SO4'], [2, 'MnSO4'], [5, 'I2'], [6, 'K2SO4'], [8, 'H2O']];
          example({
            q: '10.0 g of KMnO<sub>4</sub>, 50.0 g of KI and 40.0 g of H<sub>2</sub>SO<sub>4</sub> react. What mass of I<sub>2</sub> forms?',
            eqn: eqn(T, 3), h: D3.limitRows.height(EX3), slow: 1.4, draw: (g, W, H, f) => D3.limitRows(g, W, H, EX3, f),
            lines: [
              { state: 1, blue: ['KMnO4', 'I2'], eqn: gChain('10.0', 'KMnO4', 2, 'I2', 5, 3) },
              { state: 2, blue: ['KI', 'I2'], eqn: gChain('50.0', 'KI', 10, 'I2', 5, 3) },
              { state: 3, blue: ['H2SO4', 'I2'], eqn: gChain('40.0', 'H2SO4', 8, 'I2', 5, 3) },
              { state: 4, eqn: 'limiting reactant: KI · excess: KMnO<sub>4</sub> and H<sub>2</sub>SO<sub>4</sub> · theoretical yield: <b>' + fmtH(toP(50, 'KI', 10, 'I2', 5), 3) + ' g I<sub>2</sub></b>' }
            ],
            aria: 'Each of the three reactants crosses the bridge to I₂. 10.0 g KMnO₄ could make 40.2 g I₂; 50.0 g KI could make 38.2 g I₂; 40.0 g H₂SO₄ could make 64.7 g I₂. ' +
              'KI makes the least, so KI is the limiting reactant; KMnO₄ and H₂SO₄ are both in excess. The theoretical yield is 38.2 g I₂.'
          });
        }
      },
      'p14-turn-three': { load() { practice(PRAC_THREE); } },
      'p14-ex-yield': {
        load() {
          const T = [[1, 'Cu'], [2, 'AgNO3'], [1, 'Cu(NO3)2'], [2, 'Ag']];
          const spec = { theo: AG.theo, actual: AG.actual, theoText: F(AG.theo, 3) + ' g', actualText: AG.actual.toFixed(2) + ' g', pct: F(AG.actual / AG.theo * 100, 3) + '%' };
          example({
            q: 'We put 2.00 g of copper wire into excess silver nitrate solution. We collect and dry 6.12 g of silver. What is the percentage yield?',
            eqn: eqn(T, 2), h: 330, slow: 1.6, draw: (g, W, H, f, t) => D3.yieldLab(g, W, H, spec, f, t),
            lines: [
              { state: 1, blue: ['Cu', 'Ag'], eqn: 'theoretical yield = ' + gChain('2.00', 'Cu', 1, 'Ag', 2, 3) },
              { state: 2, eqn: 'actual yield = 6.12 g Ag' },
              { state: 3, eqn: 'percentage yield = ' + pct('6.12', fmtH(AG.theo, 3), 'g Ag', '<b>' + fmtH(AG.actual / AG.theo * 100, 3) + '%</b>') }
            ],
            aria: 'A coil of copper wire in a beaker of colourless silver nitrate solution. Silver crystals grow on the wire and the solution turns blue. ' +
              'The silver, dried on filter paper, reads 6.12 g on the balance. A bar for the theoretical yield, 6.80 g, beside a shorter bar for the actual yield, 6.12 g: 90.0%.'
          });
        }
      },
      'p14-turn-yield': { load() { practice(PRAC_YIELD); } },
      'p14-ex-purity': {
        load() {
          const T = [[1, 'CaCO3'], [1, 'CaO'], [1, 'CO2']];
          const spec = { sample: LS.sample, sampleText: '50.0 g', pure: LS.pure, pureText: F(LS.pure, 3) + ' g CaCO₃', otherText: (50 - +F(LS.pure, 3)).toFixed(1) + ' g other', gasText: '18.5 g CO₂', pct: F(LS.pure / LS.sample * 100, 3) + '%' };
          example({
            q: 'We heat a 50.0 g sample of limestone until all of its CaCO<sub>3</sub> breaks down. It gives off 18.5 g of CO<sub>2</sub>. What is the percentage purity of the CaCO<sub>3</sub>?',
            eqn: eqn(T, 1), h: 330, slow: 1.5, draw: (g, W, H, f, t) => D3.purity(g, W, H, spec, f, t),
            lines: [
              { state: 1, blue: ['CO2', 'CaCO3'], eqn: gChain('18.5', 'CO2', 1, 'CaCO3', 1, 3) },
              { state: 2, eqn: 'percentage purity = ' + fr(F(LS.pure, 3) + ' ' + x('g') + ' ' + h('CaCO3'), '50.0 ' + x('g') + ' sample') + ' × 100% = <b>' + F(LS.pure / LS.sample * 100, 3) + '%</b>' }
            ],
            aria: 'A 50.0 g lump of limestone on a balance moves onto a gauze over a Bunsen burner. CO₂ molecules leave as it heats: 18.5 g of CO₂. ' +
              'A bar for the 50.0 g sample: 42.1 g of it is CaCO₃, 84.2%, and 7.9 g is other minerals.'
          });
        }
      },
      'p14-turn-purity': { load() { practice(PRAC_PURITY); } },
      'p14-ex-all': {
        load() {
          const T = [[1, 'CaCO3'], [2, 'HCl'], [1, 'CaCl2'], [1, 'H2O'], [1, 'CO2']];
          const left = (MC.chips - +F(MC.used, 3)).toFixed(2), yld = fmtH(MC.co2 / MC.theo * 100, 3);
          const spec = { start: MC.start, end: MC.end, answers: [['(A) CaCl₂ formed', F(MC.cacl2, 3) + ' g CaCl₂'], ['(B) CaCO₃ left', left + ' g CaCO₃'], ['(C) percentage yield', yld + '% CO₂']] };
          example({
            q: '10.00 g of marble chips (CaCO<sub>3</sub>) sit in a small excess of HCl on a balance for 5 minutes, then we take them out. The reading drops from 162.40 g to 159.70 g as CO<sub>2</sub> bubbles out. ' +
              '(A) What mass of CaCl<sub>2</sub> forms? (B) What mass of CaCO<sub>3</sub> is left? (C) What is the percentage yield of CO<sub>2</sub>?',
            eqn: eqn(T, 2), h: 330, slow: 1.4, draw: (g, W, H, f, t) => D3.marble(g, W, H, spec, f, t),
            lines: [
              { state: 1, eqn: '162.40 g − 159.70 g = ' + MC.co2.toFixed(2) + ' g ' + h('CO2') },
              { state: 2, blue: ['CO2', 'CaCl2'], eqn: '(A) ' + gChain('2.70', 'CO2', 1, 'CaCl2', 1, 3, true) },
              { state: 3, blue: ['CO2', 'CaCO3'], eqn: '(B) ' + gChain('2.70', 'CO2', 1, 'CaCO3', 1, 3) + ' used' },
              { state: 3, eqn: '(B) 10.00 g ' + h('CaCO3') + ' − ' + F(MC.used, 3) + ' g ' + h('CaCO3') + ' = <b>' + left + ' g ' + h('CaCO3') + '</b> left' },
              { state: 4, blue: ['CaCO3', 'CO2'], eqn: '(C) ' + gChain('10.00', 'CaCO3', 1, 'CO2', 1, 3) + ' theoretical' },
              { state: 4, eqn: '(C) percentage yield = ' + pct('2.70', fmtH(MC.theo, 3), 'g ' + h('CO2'), '<b>' + yld + '%</b>') }
            ],
            aria: 'A beaker of hydrochloric acid with marble chips on the bottom, on a balance, and a stopwatch. For 5 minutes the chips fizz and the reading drops from 162.40 g to 159.70 g: 2.70 g of CO₂. ' +
              'Beside it the answers fill in: (A) 6.82 g CaCl₂, (B) 3.86 g CaCO₃ left, (C) 61.4% yield of CO₂.'
          });
        }
      },
      'p14-turn-all': { load() { practice(PRAC_ALL); } }
    };
  };
})();
