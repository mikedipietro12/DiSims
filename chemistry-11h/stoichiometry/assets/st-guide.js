/* Guide 1 stage sections (moles-reactions.html): Part 1.1 Moles and Molar Mass, Part 1.2 Chemical Reactions and
   Stoichiometry. Loads before ap-chemistry-12/acids-bases/assets/ab-guide.js, which calls window.AbGuideMore(kit) and adds
   these to its sections (the same controller as the Acids and Bases Guides: scroll, tabs, steps, presentation view).
   Plan: docs/designpowers/plans/2026-12-01-guide-1-plan.md. Visual primary: no sentences on the stage; the explaining is
   in the section text. Every number comes from StChem (Data Booklet atomic masses, one decimal).
   Practice sections (.practice-beat) are shown in presentation view too (teacher, 2026-12-02). Each problem is typed and
   checked; a right value with the wrong significant figures is still right, with a note (teacher, 2026-12-01). */
(function () {
  'use strict';
  const CH = window.StChem, D = window.StDraw;
  window.AbGuideMore = function (K) {
    const { UI, U, el, top, left, right, footR } = K;
    const S = window.StKit(K);   // shared with the other Guides of the unit (assets/st-kit.js)
    const { h, M, x, fr, scene, steps, stepper, cards, opt, qty, molFrac, fmtH, practice, TYPE_NAMES } = S;
    const sub = s => String(s).replace(/[₀-₉]+/g, m => '<sub>' + m.split('').map(c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join('') + '</sub>');
    // grams of A → grams of B through the mole ratio a A : b B
    function massChain(gA, fA, fB, a, b, sig) {
      const ans = gA / M(fA) * b / a * M(fB);
      return { ans, html: U.chain(qty(gA, 'g', fA, true), molFrac(fA, false, true, true), fr(qty(b, 'mol', fB, true), qty(a, 'mol', fA, true)), molFrac(fB, true, false, true)) + ' = ' + fmtH(ans, sig) + ' g ' + h(fB) };
    }

    // ---------- data ----------
    const PRAC_MM = ['Ca3(PO4)2', 'NaNO3', 'BaCl2', 'C2H6', 'C3H8O3'].map(f => {
      const T = CH.tally(f);
      return { q: 'Molar mass of ' + h(f), unit: 'g/mol', answer: T.total, sig: null, tol: 0.002,
        hint: 'Count each element (multiply out any brackets), then add up count × atomic mass.',
        work: T.rows.map(r => r.el + ': ' + r.n + ' × ' + r.m.toFixed(1) + ' g/mol = ' + r.sub.toFixed(1) + ' g/mol')
          .concat([h(f) + ' = ' + T.rows.map(r => r.sub.toFixed(1)).join(' + ') + ' = ' + T.total.toFixed(1) + ' g/mol']) };
    });
    const g2m = (g, f, sig) => {
      const ans = (+g) / M(f);
      return { q: 'Moles in ' + g + ' g of ' + h(f), unit: 'mol ' + h(f), answer: ans, sig,
        hint: 'Find the molar mass, then write it with grams on the bottom so the grams cancel.',
        work: ['Molar mass of ' + h(f) + ' = ' + M(f).toFixed(1) + ' g/mol', U.chain(qty(g, 'g', f, true), molFrac(f, false, false, true)) + ' = ' + fmtH(ans, sig) + ' mol ' + h(f)] };
    };
    const m2g = (n, f, sig, name) => {
      const ans = (+n) * M(f);
      return { q: 'Mass of ' + n + ' mol of ' + (name || h(f)), unit: 'g ' + h(f), answer: ans, sig,
        hint: 'Find the molar mass, then write it with moles on the bottom so the moles cancel.',
        work: ['Molar mass of ' + h(f) + ' = ' + M(f).toFixed(1) + ' g/mol', U.chain(qty(n, 'mol', f, true), molFrac(f, true, false, true)) + ' = ' + fmtH(ans, sig) + ' g ' + h(f)] };
    };
    const PRAC_G2M = [g2m('1.00', 'H2O', 3), g2m('2.54', 'NaOH', 3), g2m('50.0', 'CuSO4', 3), g2m('200.0', 'C6H12O6', 4)];
    const PRAC_M2G = [m2g('1.05', 'H2', 3), m2g('2.55', 'H2SO4', 3), m2g('60.0', 'Ag', 3, 'silver (Ag)')];
    const mm = (q, eqn, gA, fA, fB, a, b, sig) => {
      const c = massChain(gA, fA, fB, a, b, sig);
      return { q: q + '<br><span class="st-eq">' + eqn + '</span>', unit: 'g ' + h(fB), answer: c.ans, sig,
        hint: 'grams ' + h(fA) + ' → moles ' + h(fA) + ' → moles ' + h(fB) + ' (mole ratio) → grams ' + h(fB) + '.',
        work: [eqn, c.html] };
    };
    const PRAC_MM2 = [
      mm('Using the same reaction as the example, what mass of CO<sub>2</sub> is produced from 209 g of methanol?', '2 CH<sub>3</sub>OH + 3 O<sub>2</sub> → 2 CO<sub>2</sub> + 4 H<sub>2</sub>O', 209, 'CH3OH', 'CO2', 2, 2, 3),
      mm('Propane burns in a barbecue. What mass of CO<sub>2</sub> is produced from 50.0 g of propane?', 'C<sub>3</sub>H<sub>8</sub> + 5 O<sub>2</sub> → 3 CO<sub>2</sub> + 4 H<sub>2</sub>O', 50.0, 'C3H8', 'CO2', 1, 3, 3),
      mm('Aluminum reacts with oxygen. What mass of aluminum oxide forms from 10.0 g of aluminum?', '4 Al + 3 O<sub>2</sub> → 2 Al<sub>2</sub>O<sub>3</sub>', 10.0, 'Al', 'Al2O3', 4, 2, 3),
      mm('Heating potassium chlorate releases oxygen. What mass of O<sub>2</sub> comes from 25.0 g of KClO<sub>3</sub>?', '2 KClO<sub>3</sub> → 2 KCl + 3 O<sub>2</sub>', 25.0, 'KClO3', 'O2', 2, 3, 3)
    ];
    const PRAC_BAL = [
      { parts: ['Al', 'Cl2', 'AlCl3'], split: 2, coefs: [2, 3, 2], type: 'synth', why: 'two elements make one compound.' },
      { parts: ['H2O2', 'H2O', 'O2'], split: 1, coefs: [2, 2, 1], type: 'decomp', why: 'one compound breaks into simpler substances.' },
      { parts: ['Zn', 'HCl', 'ZnCl2', 'H2'], split: 2, coefs: [1, 2, 1, 1], type: 'single', why: 'Zn takes the place of H in the compound.' },
      { parts: ['C2H6', 'O2', 'CO2', 'H2O'], split: 2, coefs: [2, 7, 4, 6], type: 'comb', why: 'a fuel burns in O₂ to make CO₂ and H₂O.' }
    ];
    const TYPE_SORT = [
      ['2 Na + Cl₂ → 2 NaCl', 'synth', 'Two elements make one compound.'],
      ['CaCO₃ → CaO + CO₂', 'decomp', 'One compound breaks into two simpler ones.'],
      ['Cu + 2 AgNO₃ → Cu(NO₃)₂ + 2 Ag', 'single', 'Cu takes the place of Ag in the compound.'],
      ['AgNO₃ + NaCl → AgCl + NaNO₃', 'double', 'The two compounds swap partners.'],
      ['CH₄ + 2 O₂ → CO₂ + 2 H₂O', 'comb', 'A fuel burns in O₂ to make CO₂ and H₂O.'],
      ['HCl + NaOH → NaCl + H₂O', 'neut', 'An acid and a base make a salt and water. It is also a double replacement.'],
      ['2 H₂O → 2 H₂ + O₂', 'decomp', 'One compound breaks into its elements.'],
      ['Pb(NO₃)₂ + 2 KI → PbI₂ + 2 KNO₃', 'double', 'The two compounds swap partners.']
    ];
    const EX_EQ = { synth: '2 Na + Cl₂ → 2 NaCl', decomp: '2 H₂O → 2 H₂ + O₂', single: 'Mg + 2 HCl → MgCl₂ + H₂',
      double: 'AgNO₃ + NaCl → AgCl + NaNO₃', comb: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O', neut: 'HCl + NaOH → NaCl + H₂O' };
    const CONVERT = {
      g2m: { dir: 'g2m', f: 'NaCl', lab: 'NaCl', col: '#eef1f6', mass: 25.0, mol: 25.0 / M('NaCl'), molText: CH.fmt(25.0 / M('NaCl'), 3) + ' mol', kind: 'salt', w: 66 },
      m2g: { dir: 'm2g', f: 'CaCO3', lab: 'CaCO₃', col: '#f3f1ea', mass: 0.250 * M('CaCO3'), mol: 0.250, molText: '0.250 mol', kind: 'powder', w: 70 }
    };

    return {
      'p11-mole': {
        load() {
          const a = scene(370, D.moleSamples, 'One mole each of water (18.0 g), sodium chloride (58.5 g), copper (63.5 g) and sugar (342.0 g) on balances. Zooming in shows each sample has 6.02 × 10²³ particles.');
          steps([{ state: 1 }], a);
          cards([['Which sample has the most particles?', opt(['Water', 'Salt', 'Copper', 'Sugar', 'All the same'], 4),
            'Each sample is one mole, and one mole is always 6.02 × 10²³ particles. Only the masses are different.']]);
        }
      },
      'p11-molar': {
        load() {
          // the unit analysis for each element sits under its atoms, on the picture; at the last step they add up
          const T = CH.tally('Ca3(PO4)2');
          const a = scene(350, (g, W, H, f, t) => D.molarTally(g, W, H, f, t, T.rows, T.total),
            'The formula Ca₃(PO₄)₂ breaks into its atoms. ' + T.rows.map(r => r.n + ' mol ' + r.el + ' × ' + r.m.toFixed(1) + ' g ' + r.el + ' / 1 mol ' + r.el + ' = ' + r.sub.toFixed(1) + ' g ' + r.el).join('; ') +
            '. Ca₃(PO₄)₂ = ' + T.rows.map(r => r.sub.toFixed(1)).join(' + ') + ' = ' + T.total.toFixed(1) + ' g/mol.');
          steps([1, 2, 3, 4, 5].map(s => ({ state: s })), a);   // 5: the units that cancel are crossed out
        }
      },
      'p11-convert': {
        tabs: [['g2m', 'Grams to moles'], ['m2g', 'Moles to grams']],
        load(tab) {
          const S = CONVERT[tab];
          const a = scene(330, (g, W, H, f, t) => D.convert(g, W, H, S, f, t),
            tab === 'g2m' ? '25.0 g of NaCl on a balance is 0.427 mol of NaCl: a tray of one mole, drawn as 12 particles, fills 5 places.' : '0.250 mol of CaCO₃ weighs 25.0 g on the balance.');
          const F = S.f;
          if (tab === 'g2m') steps([
            { state: 0, eqn: qty('25.0', 'g', F) },
            { state: 1, eqn: U.chain(qty('25.0', 'g', F, true), molFrac(F, false, false, true)) },
            { state: 2, eqn: U.chain(qty('25.0', 'g', F, true), molFrac(F, false, false, true)) + ' = <b>' + S.molText + ' ' + h(F) + '</b>' }
          ], a);
          else steps([
            { state: 0, eqn: qty('0.250', 'mol', F) },
            { state: 1, eqn: U.chain(qty('0.250', 'mol', F, true), molFrac(F, true, false, true)) },
            { state: 2, eqn: U.chain(qty('0.250', 'mol', F, true), molFrac(F, true, false, true)) + ' = <b>' + S.mass.toFixed(1) + ' g ' + h(F) + '</b>' }
          ], a);
        }
      },
      'p11-practice': {
        tabs: [['mm', 'Molar mass'], ['g2m', 'Grams to moles'], ['m2g', 'Moles to grams']],
        load(tab) { practice(tab === 'mm' ? PRAC_MM : tab === 'g2m' ? PRAC_G2M : PRAC_M2G); }
      },

      'p12-language': {
        load() {
          // a live reaction on the left; on the right the equation, with the part being named lit (teacher, 2026-12-02)
          const row = el('div', 'st-lang-row'), pic = el('div', 'st-lang-pic');
          row.appendChild(pic); left.appendChild(row);
          let lit = '';
          K.canvas(320, (g, W, H, t) => D.liveReaction(g, W, H, t, lit), null,
            'Methane and oxygen as particles: one CH₄ and two O₂ rearrange into one CO₂ and two H₂O, over and over.', 400, pic);
          const box = el('div', 'st-lang', '<div class="st-lang-eq">' +
            '<span class="g-react"><span>CH<sub class="g-sub">4</sub><span class="g-state">(g)</span></span> + <span><span class="g-coef">2</span> O<sub class="g-sub">2</sub><span class="g-state">(g)</span></span></span>' +
            ' <span class="g-arrow">→</span> ' +
            '<span class="g-prod"><span>CO<sub class="g-sub">2</sub><span class="g-state">(g)</span></span> + <span><span class="g-coef">2</span> H<sub class="g-sub">2</sub>O<span class="g-state">(l)</span></span></span>' +
            '</div><p class="st-lang-tag" aria-live="polite"></p>');
          row.appendChild(box);
          // order (teacher, 2026-12-02): reactants, the arrow (“produces”), then products, when the reaction plays
          const NAMES = [['react', 'Reactants'], ['arrow', 'Arrow: “produces”'], ['prod', 'Products'], ['coef', 'Coefficients'], ['sub', 'Subscripts'], ['state', 'States']];
          stepper(NAMES.map(n => ({ k: n[0] })), i => {
            lit = i >= 0 ? NAMES[i][0] : '';
            box.dataset.lit = lit;
            box.querySelector('.st-lang-tag').textContent = i >= 0 ? NAMES[i][1] : '';
          }, footR);
        }
      },
      'p12-types': {
        tabs: [['synth', 'Synthesis'], ['decomp', 'Decomposition'], ['single', 'Single replacement'], ['double', 'Double replacement'], ['comb', 'Combustion'], ['neut', 'Neutralization'], ['sort', 'Sort them']],
        load(tab) {
          if (tab === 'sort') {
            cards(TYPE_SORT.map(([eqn, k, why]) => [sub(eqn), TYPE_NAMES.map(([kk, t]) => [t, kk === k]), why]), 2);
            return;
          }
          const a = scene(340, (g, W, H, f, t) => D.reactionType(g, W, H, tab, f, t), (TYPE_NAMES.find(n => n[0] === tab)[1]) + ': ' + EX_EQ[tab]);
          steps([{ state: 1 }, { state: 2, eqn: sub(EX_EQ[tab]) }], a);
        }
      },
      'p12-balance': {
        load() {
          const a = scene(340, D.balancing, 'Balancing Mg + O₂ → MgO. An atom count under each side shows when Mg and O match.');
          const c = n => '<b class="ab-coef">' + n + '</b> ';
          steps([
            { state: 0, eqn: 'Mg + O<sub>2</sub> → MgO' },
            { state: 1, eqn: 'Mg + O<sub>2</sub> → ' + c(2) + 'MgO' },
            { state: 2, eqn: c(2) + 'Mg + O<sub>2</sub> → 2 MgO' }
          ], a);
        }
      },
      'p12-moles': {
        tabs: [['mg', '2 Mg + O₂'], ['h2', '2 H₂ + O₂']],
        load(tab) {
          const n = tab === 'mg' ? 4 : 3;
          const a = scene(tab === 'mg' ? 420 : 380, (g, W, H, f, t) => D.rows(g, W, H, tab, f, t), tab === 'mg'
            ? '2 Mg + O₂ → 2 MgO as atoms, as moles (2 mol + 1 mol → 2 mol) and as grams (48.6 g + 32.0 g → 80.6 g). It is NOT 2 g Mg + 1 g O₂ → 2 g MgO.'
            : '2 H₂ + O₂ → 2 H₂O as atoms, as moles (2 mol + 1 mol → 2 mol) and as grams (4.0 g + 32.0 g → 36.0 g).');
          steps(Array.from({ length: n }, (_, k) => ({ state: k + 1 })), a);
        }
      },
      'p12-bridge': {
        load() {
          const spec = { nodes: [['grams', 'g A'], ['moles', 'mol A'], ['moles', 'mol B'], ['grams', 'g B']],
            facs: [['1 mol A', 'molar mass g A', 'molar mass'], ['b mol B', 'a mol A', 'mole ratio'], ['molar mass g B', '1 mol B', 'molar mass']] };
          const a = scene(250, (g, W, H, f) => D.bridge(g, W, H, spec, f), 'The stoichiometry bridge: grams of A, to moles of A, to moles of B through the mole ratio, to grams of B.');
          const gA = 'g A', s1 = U.chain('given ' + x(gA), fr('1 ' + x('mol A'), 'molar mass ' + x(gA)));
          const s2 = U.chain('given ' + x(gA), fr('1 ' + x('mol A'), 'molar mass ' + x(gA)), fr('b ' + x('mol B'), 'a ' + x('mol A')));
          const s3 = U.chain('given ' + x(gA), fr('1 ' + x('mol A'), 'molar mass ' + x(gA)), fr('b ' + x('mol B'), 'a ' + x('mol A')), fr('molar mass g B', '1 ' + x('mol B'))) + ' = g B';
          steps([{ state: 1, eqn: s1 }, { state: 2, eqn: s2 }, { state: 3, eqn: s3 }], a);
        }
      },
      'p12-methanol': {
        tabs: [['burn', 'The reaction'], ['calc', 'The calculation']],
        load(tab) {
          if (tab === 'burn') {
            const a = scene(330, D.methanol, 'A spirit burner of methanol with a pale blue flame. Zooming in, 2 CH₃OH and 3 O₂ rearrange into 2 CO₂ and 4 H₂O; every atom is kept.');
            steps([{ state: 1, eqn: '2 CH<sub>3</sub>OH + 3 O<sub>2</sub>' }, { state: 2, eqn: '2 CH<sub>3</sub>OH + 3 O<sub>2</sub> → 2 CO<sub>2</sub> + 4 H<sub>2</sub>O' }], a);
            return;
          }
          // the calculation tab, top to bottom (teacher, 2026-12-02): the problem, the balanced equation, the unit analysis,
          // then the bridge following it. The mole ratio is blue in the chain, on the bridge, and on the coefficients it uses.
          const m = 209 / M('CH3OH'), w = m * 2, gw = w * M('H2O');
          const ratio = cancelTop => S.blue(fr(qty(4, 'mol', 'H2O', cancelTop), qty(2, 'mol', 'CH3OH', true)));
          S.calc({
            q: 'Methanol burns in air. If 209 g of methanol is used up, what mass of water is produced?',
            eqn: S.co(2) + 'CH<sub>3</sub>OH + 3 O<sub>2</sub> → 2 CO<sub>2</sub> + ' + S.co(4) + 'H<sub>2</sub>O',
            ratioStep: 2,
            lines: [
              { state: 0, eqn: qty(209, 'g', 'CH3OH') },
              { state: 1, eqn: U.chain(qty(209, 'g', 'CH3OH', true), molFrac('CH3OH', false, false, true)) },
              { state: 2, eqn: U.chain(qty(209, 'g', 'CH3OH', true), molFrac('CH3OH', false, true, true), ratio(false)) },
              { state: 3, eqn: U.chain(qty(209, 'g', 'CH3OH', true), molFrac('CH3OH', false, true, true), ratio(true), molFrac('H2O', true, false, true)) +
                ' = <b>' + CH.fmt(gw, 3) + ' g ' + h('H2O') + '</b>' }
            ],
            spec: { nodes: [['grams', '209 g CH₃OH'], ['moles', CH.fmt(m, 3) + ' mol CH₃OH'], ['moles', CH.fmt(w, 3) + ' mol H₂O'], ['grams', CH.fmt(gw, 3) + ' g H₂O']],
              caps: ['molar mass', 'mole ratio', 'molar mass'] },
            aria: 'The bridge for 209 g of methanol: 6.53 mol CH₃OH, then 13.1 mol H₂O through the mole ratio 4 mol H₂O over 2 mol CH₃OH, then 235 g H₂O.'
          });
        }
      },
      'p12-practice': {
        tabs: [['bal', 'Balance and classify'], ['mm', 'Mass to mass']],
        load(tab) { if (tab === 'bal') practice(PRAC_BAL, { balance: true }); else practice(PRAC_MM2); }
      }
    };
  };
})();
