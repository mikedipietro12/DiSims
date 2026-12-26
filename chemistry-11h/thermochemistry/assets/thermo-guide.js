/* Thermochemistry Guide stage sections (guide.html): Chemistry 11H, Unit 6. Loads before
   ap-chemistry-12/acids-bases/assets/ab-guide.js, which calls window.AbGuideMore(kit) and adds these to its sections
   (the same controller as the Unit 4 and 5 Guides). Shared pieces from StKit (stoichiometry/assets/st-kit.js); pictures
   from ThermoDraw (assets/thermo-draw.js, thermo-draw-lab.js).
   Plan: the teacher's "Thermo Plan" (DISCOVERY.md); build plan docs/designpowers/plans/2026-12-16-guide-plan.md.
   Numbers: docs/reference/thermo-data.md. c = 4.18 J/(g·°C) and 1.00 g/mL for water and dilute solutions (teacher,
   2026-12-15). Q = mcΔT is a substitution (units struck as the last check); moles, mL → g and J → kJ are unit analysis;
   then ΔH = −Q ÷ mol on its own line. One extra digit is carried in Q so the answer rounds right.
   Section 1, Lab methods (6.1 to 6.5); section 2, Stoichiometry methods (6.6, 6.7); section 3, Theoretical methods (6.8). */
(function () {
  'use strict';
  const TD = window.ThermoDraw;
  // dev hook: ?u=6 starts every picture's process 6 s in (screenshots of a scene part way through)
  const U0 = +new URLSearchParams(location.search).get('u') || 0;

  window.AbGuideMore = function (K) {
    const { U, el, left, right } = K;
    const S = window.StKit(K);
    const { h, x, fr, qty, molFrac, practice, opt } = S;
    const chain = U.chain;

    // ---------- a picture driven by Next step ----------
    // draw(g, W, H, k): k = { f, s, u, t } (thermo-draw.js). lines: a number of steps, or the lines themselves
    // onStep(s): called with the step reached whenever it changes (Next step or Back)
    function pic(hgt, draw, aria, onStep) {
      const a = K.anim(); K.cur().anim = a;
      let last = null, t0 = 0;
      K.canvas(hgt, (g, W, H, t, dt) => {
        K.stepAnim(a, dt);
        if (a.target !== last) { last = a.target; t0 = t; if (onStep) onStep(a.target); }
        draw(g, W, H, { f: a.f, s: a.target, u: t - t0 + U0, t });
      }, null, aria);
      return a;
    }
    function show(hgt, draw, lines, aria) {
      const a = pic(hgt, draw, aria);
      if (typeof lines === 'number') { const n = lines; lines = []; for (let s = 1; s <= n; s++) lines.push({ state: s }); }
      S.steps(lines, a);
      return a;
    }
    // a worked example: the problem across the top, the picture on the left and the working on the right, so every
    // line stays in view as it is written (teacher, 2026-12-16: all worked examples, in place of stacking the working
    // under the picture). Presentation view sets them side by side (.th-side in thermo.css); the page view and narrow
    // screens keep one column, the working under the picture.
    function example(o) {
      K.top.appendChild(el('div', 'ab-calc-q st-calc-q', nb(o.q)));   // a number never parts from its unit
      const a = pic(o.h, o.draw, o.aria, marks);
      K.work(o.lines, a);
      K.grid.classList.add('is-side', 'th-side');
      Array.from(left.children).filter(c => !c.classList.contains('ab-canvas-wrap')).forEach(c => right.appendChild(c));
      fitWork(o.lines);
    }
    // Hess's law step by step: the equation we want across the top, the given equations as the picture, Next step only
    // (no working lines). The highlights in the top strip follow the step (marks).
    function hess(draw, q, aria) {
      K.top.appendChild(el('div', 'ab-calc-q st-calc-q', nb(q)));
      const a = pic(Math.round(760 * draw.h0 / 800), draw, aria, marks);   // the scene's own shape, so it fills the stage's width
      const lines = []; for (let s = 1; s <= draw.steps; s++) lines.push({ state: s });
      S.steps(lines, a);
    }
    // The working as large as it can be with every line kept on one line (teacher, 2026-12-16): the largest font size
    // at which every line fits the column's width without wrapping and, in presentation view (where the column has a
    // fixed height), all of the lines fit its height. Measured on a hidden copy holding every line, so the size is set
    // once and doesn't change as the lines come in; measured again when the column changes size. If even the smallest
    // size can't keep a line whole (a phone), the lines wrap as usual.
    function fitWork(lines) {
      const box = right.querySelector('.ab-calc'); if (!box) return;
      const html = lines.filter(l => l.eqn).map(l => '<div class="ab-calc-line">' + l.eqn + '</div>').join('');
      let ro = null;
      const fit = () => {
        if (!box.isConnected) { if (ro) ro.disconnect(); return; }
        const w = box.clientWidth; if (!w) return;
        const learn = K.presenting(), side = learn && getComputedStyle(K.grid).display === 'grid';
        let availH = Infinity;
        if (side) { availH = right.clientHeight - 12; Array.from(right.children).forEach(c => { if (c !== box) availH -= c.offsetHeight; }); }
        const m = box.cloneNode(false);
        m.removeAttribute('style'); m.removeAttribute('aria-live'); m.classList.add('th-fit'); m.classList.remove('is-empty');
        Object.assign(m.style, { position: 'fixed', left: '0', top: '0', visibility: 'hidden', pointerEvents: 'none', width: w + 'px', height: 'auto', minHeight: '0', maxHeight: 'none', overflow: 'visible' });
        m.innerHTML = html; right.appendChild(m);
        const fits = fs => { m.style.fontSize = fs + 'px'; return m.scrollWidth <= m.clientWidth + 0.5 && m.offsetHeight <= availH; };
        let lo = 13, hi = learn ? 48 : 26;
        if (!fits(lo)) { m.remove(); box.style.fontSize = ''; box.classList.remove('th-fit'); return; }
        while (hi - lo > 0.25) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
        m.remove(); box.style.fontSize = lo.toFixed(2) + 'px'; box.classList.add('th-fit');
      };
      fit();
      if (window.ResizeObserver) { let lastW = -1, lastH = -1; ro = new ResizeObserver(es => { const r = es[0].contentRect; if (Math.round(r.width) === lastW && Math.round(r.height) === lastH) return; lastW = Math.round(r.width); lastH = Math.round(r.height); fit(); }); ro.observe(right); }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    }
    // an equation written with Unicode sub- and superscripts (CH₄, H⁺), as HTML
    const SUBD = '₀₁₂₃₄₅₆₇₈₉', SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    const u2h = s => s.replace(/[₀-₉]+/g, m => '<sub>' + [...m].map(c => SUBD.indexOf(c)).join('') + '</sub>')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, m => '<sup>' + [...m].map(c => c === '⁺' ? '+' : c === '⁻' ? '−' : SUPD.indexOf(c)).join('') + '</sup>');
    // a species that cancels in a Hess's law sum: struck on the last check, like a unit that cancels
    const X = sp => '<span class="ua-step">' + x(u2h(sp)) + '</span>';
    // Hess's law starts by finding what we need (teacher, 2026-12-22): the reactants (blue) and products (green) of the
    // equation we want are highlighted, then the same substances in the given equations, so one on the wrong side shows
    // which equation flips; before multiplying, the coefficients are checked the same way. HL(sp, 'r' or 'p', at): a
    // highlighted substance; with at, the highlight comes on at that step (marks()), without it, it is always on.
    // The colours are the stage's too (thermo-draw-paper.js HLC); .th-hl in thermo.css.
    const HL = (sp, kind, at) => '<span class="th-hl th-hl-' + kind + (at == null ? ' is-on' : '') + '"' + (at == null ? '' : ' data-at="' + at + '"') + '>' + u2h(sp) + '</span>';
    const need = (r, pr) => 'Reactants: ' + r.map(sp => HL(sp, 'r')).join(', ') + '&emsp;Product' + (pr.length > 1 ? 's' : '') + ': ' + pr.map(sp => HL(sp, 'p')).join(', ');
    function marks(st) {
      [K.top, left, right].forEach(r => r.querySelectorAll('.th-hl[data-at]').forEach(e => e.classList.toggle('is-on', st >= +e.dataset.at)));
    }

    // a number never parts from its unit at a line break
    const nb = q => q.replace(/(\d) (?=°C|mL\b|g\b|kJ|J\b|L\b|mol)/g, '$1&nbsp;');
    // ---------- pieces of working ----------
    const gC = 'J/(' + 'g·°C)';
    const cX = () => 'J/(' + x('g') + '·' + x('°C') + ')';
    // Q = mcΔT with the numbers: the g and °C cancel (struck on the last check)
    const Qsub = (m, c, dT, ans) => 'Q = <span class="ua-step">(' + m + ' ' + x('g') + ')(' + c + ' ' + cX() + ')(' + dT + ' ' + x('°C') + ')</span> = ' + ans;
    const toKJ = (v, ans) => chain(qty(v, 'J', null, true), fr('1 kJ', qty('1000', 'J', null, true))) + ' = ' + ans;
    const toJ = (v, ans) => chain(qty(v, 'kJ', null, true), fr('1000 J', qty('1', 'kJ', null, true))) + ' = ' + ans;
    const mlToG = (v, ans) => chain(qty(v, 'mL', null, true), fr('1.00 g', qty('1', 'mL', null, true))) + ' = ' + ans;
    const dH = (q, mol, ans) => 'ΔH = ' + fr('−Q', 'mol') + ' = ' + fr('−' + q, mol) + ' = <b>' + ans + '</b>';
    const sci = (m, e) => m + ' × 10<sup>' + String(e).replace('-', '−') + '</sup>';

    // ---------- section 1 practice (our own; answers checked in dev/guide-test.js) ----------
    const PRAC_1 = [
      { q: 'A 75.0 g sample of water warms from 21.0 °C to 68.0 °C. How much heat does it take in, in kJ?',
        work: ['ΔT = 68.0 °C − 21.0 °C = 47.0 °C', Qsub('75.0', '4.18', '47.0', sci('1.47', 4) + ' J'), toKJ(sci('1.47', 4), '<b>14.7 kJ</b>')] },
      { q: 'Some water takes in 8.36 kJ of heat and warms by 25.0 °C. What is the mass of the water?',
        work: [toJ('8.36', sci('8.36', 3) + ' J'), 'm = ' + fr('Q', 'cΔT'),
          'm = <span class="ua-step">' + fr(sci('8.36', 3) + ' ' + x('J'), '(4.18 ' + x('J') + '/(g·' + x('°C') + '))(25.0 ' + x('°C') + ')') + '</span> = <b>80.0 g</b>'] },
      { q: '2.09 kJ of heat goes into 50.0 g of water at 20.0 °C. What is the final temperature of the water?',
        work: [toJ('2.09', sci('2.09', 3) + ' J'), 'ΔT = ' + fr('Q', 'mc'),
          'ΔT = <span class="ua-step">' + fr(sci('2.09', 3) + ' ' + x('J'), '(50.0 ' + x('g') + ')(4.18 ' + x('J') + '/(' + x('g') + '·°C))') + '</span> = 10.0 °C',
          'final temperature = 20.0 °C + 10.0 °C = <b>30.0 °C</b>'] },
      { q: 'A 120.0 g block of metal takes in 1.62 kJ and warms by 15.0 °C. What is its specific heat? Is it aluminium (0.897 ' + gC + '), iron (0.449) or copper (0.385)?',
        work: [toJ('1.62', sci('1.62', 3) + ' J'), 'c = ' + fr('Q', 'mΔT'),
          'c = ' + fr(sci('1.62', 3) + ' J', '(120.0 g)(15.0 °C)') + ' = <b>0.900 ' + gC + '</b>', 'The closest is <b>aluminium</b>, 0.897 ' + gC + '.'] },
      { q: 'A 30.0 g iron nail at 95.0 °C is dropped into 50.0 g of water at 20.0 °C. What temperature do they both end at? (c of iron = 0.449 ' + gC + ')',
        work: ['heat lost by the iron = heat gained by the water',
          '(30.0 g)(0.449 ' + gC + ')(95.0 °C − T) = (50.0 g)(4.18 ' + gC + ')(T − 20.0 °C)',
          '13.47(95.0 − T) = 209.0(T − 20.0)', '1279.7 − 13.47T = 209.0T − 4180', '5459.7 = 222.5T, so T = <b>24.5 °C</b>'] },
      { q: 'In a coffee cup calorimeter, 50.0 mL of 1.00 mol/L HCl and 50.0 mL of 1.00 mol/L NaOH, both at 21.00 °C, are mixed. The temperature rises to 27.70 °C. What is ΔH per mole of water formed?',
        work: ['V = 50.0 mL + 50.0 mL = 100.0 mL', 'm = ' + mlToG('100.0', '100.0 g'), 'ΔT = 27.70 °C − 21.00 °C = 6.70 °C',
          Qsub('100.0', '4.18', '6.70', '2801 J'), toKJ('2801', '2.801 kJ'),
          'mol H<sub>2</sub>O = ' + chain(qty('50.0', 'mL', null, true), fr('1 L', qty('1000', 'mL', null, true)), fr(qty('1.00', 'mol', 'HCl', true), qty('1', 'L', null, true)), fr('1 mol ' + h('H2O'), qty('1', 'mol', 'HCl', true))) + ' = 0.0500 mol ' + h('H2O'),
          dH('2.801 kJ', '0.0500 mol ' + h('H2O'), '−56.0 kJ/mol ' + h('H2O'))] },
      { q: 'A cold pack holds 10.0 g of NH<sub>4</sub>NO<sub>3</sub> and 100.0 g of water at 22.0 °C. Dissolving NH<sub>4</sub>NO<sub>3</sub> has ΔH = +25.7 kJ/mol. What temperature does the pack reach? Use 100.0 g for m.',
        work: ['heat absorbed = ' + chain(qty('10.0', 'g', 'NH4NO3', true), molFrac('NH4NO3', false, true, true), fr('25.7 kJ', qty('1', 'mol', 'NH4NO3', true))) + ' = 3.21 kJ',
          'The water loses 3.21 kJ, so Q = −3.21 kJ = −' + sci('3.21', 3) + ' J', 'ΔT = ' + fr('Q', 'mc'),
          'ΔT = <span class="ua-step">' + fr('−' + sci('3.21', 3) + ' ' + x('J'), '(100.0 ' + x('g') + ')(4.18 ' + x('J') + '/(' + x('g') + '·°C))') + '</span> = −7.68 °C',
          'final temperature = 22.0 °C − 7.68 °C = <b>14.3 °C</b>'] },
      { q: 'A 0.500 g sample of sugar burns in a bomb calorimeter with C<sub>cal</sub> = 8.20 kJ/°C. The temperature rises by 1.00 °C. How much heat does the sugar release per gram?',
        work: ['Q = C<sub>cal</sub>ΔT = <span class="ua-step">(8.20 kJ/' + x('°C') + ')(1.00 ' + x('°C') + ')</span> = 8.20 kJ', 'heat per gram = ' + fr('8.20 kJ', '0.500 g') + ' = <b>16.4 kJ/g</b>'] },
      { q: 'Which of these is endothermic?', pick: ['Propane burning in a barbecue', 'Ice melting', 'HCl(aq) + NaOH(aq) → NaCl(aq) + H<sub>2</sub>O(l)'], correct: 1,
        why: 'Melting takes heat in from the surroundings: ΔH = +6.01 kJ/mol. Burning and neutralization release heat.' }
    ];

    // ---------- section 2 practice: Hess's law and bond energy (our own; answers checked in dev/guide-test.js) ----------
    const given = (eqs) => eqs.map((e, i) => '<br>(' + (i + 1) + ') ' + u2h(e[0]) + '&emsp;ΔH = ' + e[1]).join('');
    const PRAC_2 = [
      { q: 'Find ΔH for C(diamond) → C(graphite), using:' + given([['C(graphite) + O₂(g) → CO₂(g)', '−393.5 kJ'], ['C(diamond) + O₂(g) → CO₂(g)', '−395.4 kJ']]),
        work: [need(['C(diamond)'], ['C(graphite)']),
          HL('C(graphite)', 'p') + ' is a reactant in (1), so (1) flips. ' + HL('C(diamond)', 'r') + ' is a reactant in (2), as we need.',
          'The coefficients match, so nothing is multiplied.',
          '(2) as written: ' + u2h('C(diamond) + O₂(g) → CO₂(g)') + '&emsp;ΔH = −395.4 kJ',
          'Flip (1): ' + u2h('CO₂(g) → C(graphite) + O₂(g)') + '&emsp;ΔH = +393.5 kJ',
          u2h('O₂(g) and CO₂(g) are on both sides, so they cancel: C(diamond) → C(graphite)'),
          'ΔH = −395.4 kJ + 393.5 kJ = <b>−1.9 kJ</b>'] },
      { q: 'Find ΔH for ' + u2h('2 S(s) + 3 O₂(g) → 2 SO₃(g)') + ', using:' + given([['S(s) + O₂(g) → SO₂(g)', '−296.1 kJ'], ['2 SO₂(g) + O₂(g) → 2 SO₃(g)', '−198.2 kJ']]),
        work: [need(['2 S(s)', '3 O₂(g)'], ['2 SO₃(g)']),
          HL('S(s)', 'r') + ' is a reactant in (1) and ' + HL('SO₃(g)', 'p') + ' is a product in (2), so nothing flips. ' + HL('O₂(g)', 'r') + ' is in both equations, so we don’t use it to decide.',
          'We need ' + HL('2 S(s)', 'r') + ', but (1) has only ' + HL('S(s)', 'r') + '. ' + HL('2 SO₃(g)', 'p') + ' matches (2).',
          'Multiply (1) by 2: ' + u2h('2 S(s) + 2 O₂(g) → 2 SO₂(g)') + '&emsp;ΔH = 2 × (−296.1 kJ) = −592.2 kJ',
          '(2) as written: ΔH = −198.2 kJ',
          u2h('2 SO₂(g) cancels, and 2 O₂(g) + O₂(g) = 3 O₂(g): 2 S(s) + 3 O₂(g) → 2 SO₃(g)'),
          'ΔH = −592.2 kJ + (−198.2 kJ) = <b>−790.4 kJ</b>'] },
      { q: 'Find ΔH for ' + u2h('N₂(g) + 2 O₂(g) → 2 NO₂(g)') + ', using:' + given([['N₂(g) + O₂(g) → 2 NO(g)', '+180.8 kJ'], ['2 NO₂(g) → 2 NO(g) + O₂(g)', '+113.1 kJ']]),
        work: [need(['N₂(g)', '2 O₂(g)'], ['2 NO₂(g)']),
          HL('N₂(g)', 'r') + ' is a reactant in (1), as we need. ' + HL('NO₂(g)', 'p') + ' is a reactant in (2), so (2) flips. ' + HL('O₂(g)', 'r') + ' is in both equations, so we don’t use it to decide.',
          HL('N₂(g)', 'r') + ' and ' + HL('2 NO₂(g)', 'p') + ' match, so nothing is multiplied.',
          '(1) as written: ΔH = +180.8 kJ',
          'Flip (2): ' + u2h('2 NO(g) + O₂(g) → 2 NO₂(g)') + '&emsp;ΔH = −113.1 kJ',
          u2h('2 NO(g) cancels, and O₂(g) + O₂(g) = 2 O₂(g): N₂(g) + 2 O₂(g) → 2 NO₂(g)'),
          'ΔH = 180.8 kJ + (−113.1 kJ) = <b>+67.7 kJ</b>'] },
      { q: 'Find ΔH for ' + u2h('C₂H₄(g) + H₂(g) → C₂H₆(g)') + ', using:' + given([['C₂H₄(g) + 3 O₂(g) → 2 CO₂(g) + 2 H₂O(l)', '−1411.0 kJ'], ['C₂H₆(g) + 7/2 O₂(g) → 2 CO₂(g) + 3 H₂O(l)', '−1560.4 kJ'], ['H₂(g) + ½ O₂(g) → H₂O(l)', '−285.8 kJ']]),
        work: [need(['C₂H₄(g)', 'H₂(g)'], ['C₂H₆(g)']),
          HL('C₂H₄(g)', 'r') + ' is a reactant in (1) and ' + HL('H₂(g)', 'r') + ' is a reactant in (3), as we need. ' + HL('C₂H₆(g)', 'p') + ' is a reactant in (2), so (2) flips.',
          'The coefficients match, so nothing is multiplied.',
          '(1) and (3) as written: ΔH = −1411.0 kJ and −285.8 kJ',
          'Flip (2): ' + u2h('2 CO₂(g) + 3 H₂O(l) → C₂H₆(g) + 7/2 O₂(g)') + '&emsp;ΔH = +1560.4 kJ',
          u2h('Cancel 2 CO₂(g), 3 H₂O(l) (2 + 1) and 7/2 O₂(g) (3 + ½): C₂H₄(g) + H₂(g) → C₂H₆(g)'),
          'ΔH = −1411.0 kJ + (−285.8 kJ) + 1560.4 kJ = <b>−136.4 kJ</b>'] },
      { q: 'Use bond energies to estimate ΔH for ' + u2h('N₂(g) + 3 H₂(g) → 2 NH₃(g)') + '.',
        work: ['Bonds broken: 1 N≡N + 3 H–H = 946 kJ + 3(436 kJ) = 2254 kJ', 'Bonds formed: 6 N–H = 6(390 kJ) = 2340 kJ',
          'ΔH = 2254 kJ − 2340 kJ = <b>−86 kJ</b>'] },
      { q: 'Use bond energies to estimate ΔH for ' + u2h('2 H₂(g) + O₂(g) → 2 H₂O(g)') + '.',
        work: ['Bonds broken: 2 H–H + 1 O=O = 2(436 kJ) + 498 kJ = 1370 kJ', 'Bonds formed: 4 O–H = 4(464 kJ) = 1856 kJ',
          'ΔH = 1370 kJ − 1856 kJ = <b>−486 kJ</b>'] },
      { q: 'Breaking a chemical bond:', pick: ['releases energy', 'takes energy in'], correct: 1,
        why: 'Energy has to go in to pull the two atoms apart. Forming the same bond releases the same amount of energy.' }
    ];

    // ---------- section 3 practice: the direct method (our own; answers checked in dev/guide-test.js) ----------
    const dm = (r, pr, ans) => ['Σ nΔH°f(reactants) = ' + r, 'Σ nΔH°f(products) = ' + pr, 'ΔH° = Σ nΔH°f(products) − Σ nΔH°f(reactants) = ' + ans];
    const PRAC_3 = [
      { q: 'Use the direct method to find ΔH° for ' + u2h('2 CO(g) + O₂(g) → 2 CO₂(g)') + '.',
        work: dm('2(−110.5 kJ) + 0 kJ = −221.0 kJ', '2(−393.5 kJ) = −787.0 kJ', '−787.0 kJ − (−221.0 kJ) = <b>−566.0 kJ</b>') },
      { q: 'Use the direct method to find ΔH° for burning propane: ' + u2h('C₃H₈(g) + 5 O₂(g) → 3 CO₂(g) + 4 H₂O(l)') + '.',
        work: dm('(−103.8 kJ) + 5(0 kJ) = −103.8 kJ', '3(−393.5 kJ) + 4(−285.8 kJ) = −2323.7 kJ', '−2323.7 kJ − (−103.8 kJ) = <b>−2219.9 kJ</b>') },
      { q: 'Use the direct method to find ΔH° for ' + u2h('4 NH₃(g) + 5 O₂(g) → 4 NO(g) + 6 H₂O(g)') + '.',
        work: dm('4(−46.3 kJ) + 5(0 kJ) = −185.2 kJ', '4(90.4 kJ) + 6(−241.8 kJ) = −1089.2 kJ', '−1089.2 kJ − (−185.2 kJ) = <b>−904.0 kJ</b>') },
      { q: 'The thermite reaction welds railway tracks: ' + u2h('2 Al(s) + Fe₂O₃(s) → Al₂O₃(s) + 2 Fe(s)') + '. Find ΔH°.',
        work: dm('2(0 kJ) + (−824.2 kJ) = −824.2 kJ', '(−1669.8 kJ) + 2(0 kJ) = −1669.8 kJ', '−1669.8 kJ − (−824.2 kJ) = <b>−845.6 kJ</b>') },
      { q: 'Use the direct method to find ΔH° for burning methanol: ' + u2h('CH₃OH(l) + 3/2 O₂(g) → CO₂(g) + 2 H₂O(l)') + '.',
        work: dm('(−239.2 kJ) + 3/2(0 kJ) = −239.2 kJ', '(−393.5 kJ) + 2(−285.8 kJ) = −965.1 kJ', '−965.1 kJ − (−239.2 kJ) = <b>−725.9 kJ</b>') },
      { q: 'Find ΔH for ' + u2h('C₂H₄(g) + H₂(g) → C₂H₆(g)') + ' two ways: with the direct method, and with bond energies. Which answer is more reliable, and why?',
        work: ['Direct method: Σ nΔH°f(reactants) = 52.4 kJ + 0 kJ = 52.4 kJ, and Σ nΔH°f(products) = −84.0 kJ',
          'ΔH° = −84.0 kJ − 52.4 kJ = <b>−136.4 kJ</b>, the same as Hess’s law gave in Section 2',
          'Bonds broken: 1 C=C + 4 C–H + 1 H–H = 611 kJ + 4(415 kJ) + 436 kJ = 2707 kJ',
          'Bonds formed: 1 C–C + 6 C–H = 345 kJ + 6(415 kJ) = 2835 kJ',
          'ΔH = 2707 kJ − 2835 kJ = <b>−128 kJ</b>',
          'The direct method is more reliable: its ΔH°f values were measured for these compounds. Bond energies are averages over many molecules, so they give an estimate.'] },
      { q: 'Write the formation equation for ' + u2h('NH₃(g)') + '. Why is ΔH°f of ' + u2h('N₂(g)') + ' zero?',
        work: [u2h('½ N₂(g) + 3/2 H₂(g) → NH₃(g)') + '&emsp;ΔH°f = −46.3 kJ/mol',
          u2h('N₂(g)') + ' is an element in its standard state. Nothing has to form, so ΔH°f = 0.'] }
    ];

    // ---------- the first law ----------
    // ΔE(system) and ΔE(surroundings), each side in its colour on the stage (system indigo, surroundings teal), with a
    // small red heat arrow flowing over the = sign toward whichever side takes the heat in. Each side carries its sign
    // (teacher, 2026-12-16): the side that loses energy is negative, the side that gains it positive. into: the system
    // takes heat in (endothermic: +ΔE system = −ΔE surroundings); otherwise exothermic (−ΔE system = +ΔE surroundings).
    const flowEq = into => '<span class="th-flow ' + (into ? 'is-in' : 'is-out') + '">' +
      '<span class="th-sys">' + (into ? '+' : '−') + 'ΔE<sub>system</sub></span> <span class="th-flow-mid">' +
      '<svg class="th-flow-arrow" viewBox="0 0 64 16" aria-hidden="true" focusable="false">' +
      '<svg x="2" y="0" width="49" height="16" viewBox="0 0 49 16" overflow="hidden"><path class="th-flow-wave" d="M-16 8 q4 -5.5 8 0' + ' t8 0'.repeat(9) + '"/></svg>' +
      '<path class="th-flow-head" d="M51 2 L60 8 L51 14"/></svg>' +
      '=</span> <span class="th-sur">' + (into ? '−' : '+') + 'ΔE<sub>surroundings</sub></span>' +
      '<span class="sr-only">. Heat moves from the ' + (into ? 'surroundings into the system' : 'system into the surroundings') + '.</span></span>';
    const flowLines = (into, change) => '<span class="th-eq-lines"><span>' + flowEq(into) + '</span>' + (change ? '<span>' + change + '</span>' : '') + '</span>';

    // ---------- cards ----------
    const SYS = [['Open', 'Closed', 'Isolated']];
    const sysCard = (q, k, why) => [q, opt(SYS[0], k), why];
    const SIGN = ['ΔH > 0, endothermic', 'ΔH < 0, exothermic'];
    const signCard = (q, k, why) => [q, opt(SIGN, k), why];
    const FORMQ = ['Yes', 'No'];

    // ---------- the sections ----------
    return {
      // ===== Part 6.1 =====
      'p1-system': { load() {
        // the three systems are on the stage from the start; Next step brings the three practice cards
        pic(330, TD.systems, 'Three pots of hot soup. Open: heat leaves through the sides into the air, and steam (matter) leaves from the top. Closed: a lid keeps the steam in, but heat still leaves through the pot and the lid. Isolated: a thermos lets neither heat nor matter out.');
        S.cards([
          sysCard('A campfire', 0, 'Heat, smoke and gases all leave the fire.'),
          sysCard('A sealed bottle of cold water', 1, 'The water stays in, but heat moves through the plastic.'),
          sysCard('Hot soup in a capped thermos', 2, 'The cap keeps the soup in and the vacuum walls keep the heat in, at least for a while.')
        ], 3);
        const set = right.lastElementChild; set.hidden = true;
        const st = S.stepper([{}], i => { set.hidden = i < 0; });
        // answers kept from earlier (assets/answer-keep.js, played back once this load returns): show the cards again
        setTimeout(() => { if (set.isConnected && set.querySelector('.is-correct, .is-incorrect') && !st.index) st.next(); }, 0);
      } },
      'p1-first': {
        tabs: [['pack', 'Ice pack'], ['kettle', 'Kettle'], ['engine', 'Car engine']],
        load(tab) {
          if (tab === 'pack') show(380, TD.icePack, [{ state: 1, eqn: flowLines(true) }],
            'An open hand holds a cold pack. The pack is squeezed and its crystals dissolve; heat moves from the hand into the pack, and the pack frosts over. The pack is the system, the hand is the surroundings.');
          else if (tab === 'kettle') show(380, TD.kettle, [{ state: 1, eqn: flowLines(true, 'electrical energy → thermal energy') }],
            'A glass kettle plugged into the wall. Electrical energy comes along the cord; heat moves from the element into the water, which warms from 20 °C to 100 °C and boils. The water is the system; the element and the kettle are the surroundings.');
          else show(380, TD.engine, [{ state: 1, eqn: flowLines(false, 'chemical energy → thermal energy → motion') }],
            'A car engine cylinder cut open. A spark lights the fuel and air above the piston; the burning gas pushes the piston down and turns the flywheel. Heat moves out through the cylinder walls into the coolant: most of the energy leaves as heat. The fuel and air are the system; the cylinder and the coolant are the surroundings.');
        }
      },
      'p1-types': { load() { pic(330, TD.energyTypes, 'Five kinds of energy, side by side. Radiant: sunlight travelling to the leaves of a plant. Thermal: a pan on a gas burner, heat moving from the flames into the pan. Chemical: a burning match, heat moving out of the flame into the air. Nuclear: inside the Sun, two small nuclei join into a larger one with a flash, and a neutron flies off. Potential: water held behind a dam falls through a pipe and turns a turbine at the foot of the dam.'); } },
      'p1-focus': { load() { show(320, TD.focus, 2, 'Left: thermal energy. Water particles in a pan over a burner move faster as heat moves in, and the probe climbs from 20 °C to 60 °C. Right: chemical energy. A methane molecule and two oxygen molecules burn: their bonds break and new ones form, making carbon dioxide and two water molecules, and heat moves out into the air.'); } },

      // ===== Part 6.2 =====
      'p2-upover': {
        tabs: [['exo', 'Exothermic'], ['endo', 'Endothermic']],
        load(tab) {
          if (tab === 'exo') show(360, TD.upExo, 4, 'A potential energy diagram for H₂ + Cl₂ → 2 HCl. The molecules climb the curve, loosen into the activated complex at the top, then come down as two HCl molecules, lower than they started. Eₐ is the climb from the reactants to the top. ΔH = −184.6 kJ: heat released, exothermic.');
          else show(360, TD.upEndo, 4, 'A potential energy diagram for N₂ + O₂ → 2 NO. The molecules climb to the activated complex, then come down as two NO molecules, higher than they started. ΔH = +180.8 kJ: heat absorbed, endothermic.');
        }
      },
      'p2-demo': { load() {
        const a = pic(290, TD.demo, 'Two beakers. Left: magnesium ribbon fizzing in hydrochloric acid; heat moves from the reaction into the water and the probe climbs from 21.50 °C to 32.99 °C. Right: ammonium nitrate dissolving in water; heat moves from the water into the dissolving solid, the glass frosts and the probe falls from 22.0 °C to 6.6 °C.');
        K.work([
          { state: 1, eqn: 'Mg(s) + 2 HCl(aq) → MgCl<sub>2</sub>(aq) + H<sub>2</sub>(g)&emsp;<span class="th-nw">ΔH&nbsp;=&nbsp;−466.9&nbsp;kJ</span>' },
          { state: 1, eqn: 'Mg(s) + 2 HCl(aq) → MgCl<sub>2</sub>(aq) + H<sub>2</sub>(g) +&nbsp;<b class="th-heat">466.9&nbsp;kJ</b>' },
          { state: 2, eqn: 'NH<sub>4</sub>NO<sub>3</sub>(s) → <span class="th-nw">NH<sub>4</sub><sup>+</sup>(aq)</span> + <span class="th-nw">NO<sub>3</sub><sup>−</sup>(aq)</span>&emsp;<span class="th-nw">ΔH&nbsp;=&nbsp;+25.7&nbsp;kJ</span>' },
          { state: 2, eqn: 'NH<sub>4</sub>NO<sub>3</sub>(s) +&nbsp;<b class="th-heat">25.7&nbsp;kJ</b> → <span class="th-nw">NH<sub>4</sub><sup>+</sup>(aq)</span> + <span class="th-nw">NO<sub>3</sub><sup>−</sup>(aq)</span>' }
        ], a);
        // each reaction's two equations under its own beaker: two columns, filled top to bottom (thermo.css)
        const box = left.querySelector('.ab-calc');
        if (box) box.classList.add('th-pair');
      } },
      'p2-sign': { load() {
        S.cards([
          signCard('Li(s) → Li<sup>+</sup>(g) + e<sup>−</sup>', 0, 'The solid has to become a gas, then an electron is pulled off the atom. Both take energy in.'),
          signCard('CO<sub>2</sub>(g) → CO<sub>2</sub>(l)', 1, 'Condensing: the molecules come together and attractions form between them, so heat is released.'),
          signCard('C(s) + 2 H<sub>2</sub>(g) → CH<sub>4</sub>(g)', 1, 'Forming methane from its elements releases heat: ΔH°f of CH<sub>4</sub> is −74.6 kJ/mol.'),
          signCard('CsF(s) → Cs<sup>+</sup>(g) + F<sup>−</sup>(g)', 0, 'Pulling the ions of a solid apart into a gas takes energy in.')
        ], 2);
      } },

      // ===== Part 6.3 =====
      'p3-types': { load() { pic(320, TD.enthTypes, 'Five types of enthalpy change, side by side. Neutralization: H₃O⁺ and OH⁻ become two water molecules, −56.2 kJ/mol, heat released. Ionization of water: the reverse, +56.2 kJ/mol, heat absorbed. Fusion: an ice cube melts, +6.01 kJ/mol. Vaporization: water boils, +44.0 kJ/mol. A reaction: magnesium chloride and sodium in a crucible, −180.2 kJ, heat released.'); } },
      'p3-formation': {
        tabs: [['eqs', 'Formation equations'], ['check', 'Which is a formation equation?']],
        load(tab) {
          if (tab === 'eqs') { show(300, TD.formation, 4, 'Formation equations, one at a time, each with the atoms of the elements coming together into one unit of the compound while heat moves out. H₂ + ½ O₂ → H₂O(l), ΔH°f = −285.8 kJ/mol. C(graphite) + O₂ → CO₂(g), −393.5 kJ/mol. Ca(s) + C(graphite) + 3/2 O₂ → CaCO₃(s), −1206.9 kJ/mol. O₂(g) is already an element in its standard state: ΔH°f = 0.'); return; }
          S.cards([
            ['C(graphite) + O<sub>2</sub>(g) → CO<sub>2</sub>(g)', opt(FORMQ, 0), '1 mol of CO<sub>2</sub> from its elements in their standard states.'],
            ['2 H<sub>2</sub>(g) + O<sub>2</sub>(g) → 2 H<sub>2</sub>O(l)', opt(FORMQ, 1), 'It makes 2 mol of water. A formation equation makes 1 mol: H<sub>2</sub>(g) + ½ O<sub>2</sub>(g) → H<sub>2</sub>O(l).'],
            ['CaO(s) + CO<sub>2</sub>(g) → CaCO<sub>3</sub>(s)', opt(FORMQ, 1), 'CaO and CO<sub>2</sub> are compounds. A formation equation starts from elements.'],
            ['½ N<sub>2</sub>(g) + 3/2 H<sub>2</sub>(g) → NH<sub>3</sub>(g)', opt(FORMQ, 0), '1 mol of NH<sub>3</sub> from its elements in their standard states. Fractions are fine.']
          ], 2);
        }
      },

      // a whole reaction from formation enthalpies: break the reactant up (opposite sign), form the products, add up
      // the ladder is tall: in presentation view its picture fills the left half (loaded again on switching views)
      'p3-whole': { relayout: true, load() {
        example({ h: K.presenting() ? 680 : 440, draw: TD.wholeRxn, q: 'CaCO<sub>3</sub>(s) → CaO(s) + CO<sub>2</sub>(g)&emsp;ΔH = ?',
          aria: 'An enthalpy ladder. CaCO₃ sits low, at −1206.9 kJ; its elements sit at 0. Step 1: the CaCO₃ breaks up into Ca, C and O, rising to the elements\' level as heat moves in: +1206.9 kJ, the opposite sign of its enthalpy of formation. Step 2: Ca and O form CaO, dropping 635.6 kJ as heat moves out. Step 3: C and O₂ form CO₂, dropping 393.5 kJ more. Step 4: the products end 177.8 kJ above the CaCO₃: ΔH = +177.8 kJ, endothermic.',
          lines: [
            { state: 1, eqn: 'CaCO<sub>3</sub>(s) → Ca(s) + C(graphite) + 3/2 O<sub>2</sub>(g)&emsp;<span class="th-nw">ΔH = −(−1206.9 kJ)</span> = <b class="th-heat">+1206.9&nbsp;kJ</b>' },
            { state: 2, eqn: 'Ca(s) + ½ O<sub>2</sub>(g) → CaO(s)&emsp;<span class="th-nw">ΔH°<sub>f</sub> = <b class="th-heat">−635.6&nbsp;kJ</b></span>' },
            { state: 3, eqn: 'C(graphite) + O<sub>2</sub>(g) → CO<sub>2</sub>(g)&emsp;<span class="th-nw">ΔH°<sub>f</sub> = <b class="th-heat">−393.5&nbsp;kJ</b></span>' },
            { state: 4, eqn: 'ΔH = (+1206.9 kJ) + (−635.6 kJ) + (−393.5 kJ) = <b>+177.8 kJ</b>' }
          ] });
      } },

      // ===== Part 6.4 =====
      'p4-same': { load() {
        show(370, TD.sameHeat, 1,
          '100.0 g each of water, aluminium and copper on identical hot plates, each taking in 2.00 kJ of heat. Above each thermometer, its ΔT. The water warms from 20.0 °C to 24.8 °C, ΔT = 4.78 °C; the aluminium to 42.3 °C, ΔT = 22.3 °C; the copper to 71.9 °C, ΔT = 51.9 °C.');
      } },
      'p4-ex': {
        tabs: [['kettle', 'Heating water'], ['copper', 'A hot copper block']],
        load(tab) {
          if (tab === 'kettle') example({ h: 380, draw: TD.kettleEx, q: 'A kettle heats 1.50 L of water from 18.0 °C to 100.0 °C. How much heat does the water take in?',
            aria: 'The kettle heats 1.50 L of water; the probe climbs from 18.0 °C to 100.0 °C and the water boils.',
            lines: [
              { eqn: 'm = ' + chain(qty('1.50', 'L', null, true), fr(qty('1000', 'mL', null, true), qty('1', 'L', null, true)), fr('1.00 g', qty('1', 'mL', null, true))) + ' = ' + sci('1.50', 3) + ' g' },
              { state: 1, eqn: 'ΔT = 100.0 °C − 18.0 °C = 82.0 °C' },
              { eqn: 'Q = mcΔT' },
              { eqn: Qsub(sci('1.50', 3), '4.18', '82.0', sci('5.14', 5) + ' J') },
              { eqn: toKJ(sci('5.14', 5), '<b>514 kJ</b>') }
            ] });
          else example({ h: 300, draw: TD.copperBlock, q: 'A 50.0 g copper block at 100.00 °C is dropped into 100.0 g of water at 20.00 °C. Both end at 23.52 °C. What is the specific heat of copper?',
            aria: 'A hot copper block is lowered into a beaker of water. Heat moves from the block into the water: the block cools from 100.00 °C and the water warms from 20.00 °C until both read 23.52 °C.',
            lines: [
              { state: 1, eqn: 'ΔT<sub>water</sub> = 23.52 °C − 20.00 °C = 3.52 °C' },
              { eqn: Qsub('100.0', '4.18', '3.52', '1471 J') },
              { eqn: 'Q<sub>copper</sub> = −Q<sub>water</sub> = −1471 J' },
              { eqn: 'ΔT<sub>copper</sub> = 23.52 °C − 100.00 °C = −76.48 °C' },
              { eqn: 'c = ' + fr('Q', 'mΔT') + ' = ' + fr('−1471 J', '(50.0 g)(−76.48 °C)') + ' = <b>0.385 ' + gC + '</b>' }
            ] });
        }
      },
      'p4-find': {
        tabs: [['Q', 'Find Q'], ['m', 'Find m'], ['dT', 'Find ΔT']],
        load(tab) {
          if (tab === 'Q') example({ h: 270, draw: TD.findVar({ m: 250.0, Q: 26.1, T1: 20.0, T2: 45.0, unknown: 'Q' }),
            q: 'A heater warms 250.0 g of water from 20.0 °C to 45.0 °C. How much heat does the water take in?',
            aria: 'A beaker of water on a balance reading 250.0 g, with an immersion heater and a probe. The probe climbs from 20.0 °C to 45.0 °C; the energy meter shows a question mark.',
            lines: [{ state: 1, eqn: 'ΔT = 45.0 °C − 20.0 °C = 25.0 °C' }, { eqn: Qsub('250.0', '4.18', '25.0', sci('2.61', 4) + ' J') }, { eqn: toKJ(sci('2.61', 4), '<b>26.1 kJ</b>') }] });
          else if (tab === 'm') example({ h: 270, draw: TD.findVar({ m: 179, Q: 15.0, T1: 18.0, T2: 38.0, unknown: 'm' }),
            q: 'A heater puts 15.0 kJ into some water, and it warms from 18.0 °C to 38.0 °C. What is the mass of the water?',
            aria: 'A beaker of water on a balance that shows a question mark, with an immersion heater and a probe. The meter counts up to 15.0 kJ and the probe climbs from 18.0 °C to 38.0 °C.',
            lines: [{ state: 1, eqn: 'ΔT = 38.0 °C − 18.0 °C = 20.0 °C' }, { eqn: toJ('15.0', sci('1.50', 4) + ' J') }, { eqn: 'm = ' + fr('Q', 'cΔT') },
              { eqn: 'm = <span class="ua-step">' + fr(sci('1.50', 4) + ' ' + x('J'), '(4.18 ' + x('J') + '/(g·' + x('°C') + '))(20.0 ' + x('°C') + ')') + '</span> = <b>179 g</b>' }] });
          else example({ h: 270, draw: TD.findVar({ m: 500.0, Q: 31.4, T1: 21.0, T2: 36.0, unknown: 'dT' }),
            q: 'A heater puts 31.4 kJ into 500.0 g of water at 21.0 °C. What is the final temperature of the water?',
            aria: 'A beaker of water on a balance reading 500.0 g, with an immersion heater and a probe. The meter counts up to 31.4 kJ; the probe starts at 21.0 °C and its final reading is a question mark.',
            lines: [{ state: 1, eqn: toJ('31.4', sci('3.14', 4) + ' J') }, { eqn: 'ΔT = ' + fr('Q', 'mc') },
              { eqn: 'ΔT = <span class="ua-step">' + fr(sci('3.14', 4) + ' ' + x('J'), '(500.0 ' + x('g') + ')(4.18 ' + x('J') + '/(' + x('g') + '·°C))') + '</span> = 15.0 °C' },
              { eqn: 'final temperature = 21.0 °C + 15.0 °C = <b>36.0 °C</b>' }] });
        }
      },

      // ===== Part 6.5 =====
      'p5-cup': { load() {
        example({ h: 330, draw: TD.cupAgCl,
          q: '500.0 mL of 0.500 mol/L AgNO<sub>3</sub> and 500.0 mL of 0.500 mol/L NaCl, both at 22.50 °C, are mixed in a coffee cup calorimeter. A white solid forms and the temperature rises to 26.41 °C. What is ΔH per mole of AgCl?',
          aria: 'A coffee cup calorimeter: two nested foam cups with a lid, a stirrer and a probe. The NaCl solution is poured into the AgNO₃ solution; in a zoom of the water, Ag⁺ and Cl⁻ ions come together into solid AgCl and heat moves from the solid into the water. The temperature trace climbs from 22.50 °C to 26.41 °C, ΔT = 3.91 °C.',
          lines: [
            { state: 1, eqn: 'V = 500.0 mL + 500.0 mL = 1000.0 mL' },
            { eqn: 'm = ' + mlToG('1000.0', '1000.0 g') },
            { state: 2, eqn: 'ΔT = 26.41 °C − 22.50 °C = 3.91 °C' },
            { eqn: Qsub('1000.0', '4.18', '3.91', sci('1.634', 4) + ' J') },
            { eqn: toKJ(sci('1.634', 4), '16.34 kJ') },
            { eqn: 'mol AgCl = ' + chain(qty('500.0', 'mL', null, true), fr('1 L', qty('1000', 'mL', null, true)), fr(qty('0.500', 'mol', 'AgNO3', true), qty('1', 'L', null, true)), fr('1 mol AgCl', qty('1', 'mol', 'AgNO3', true))) + ' = 0.250 mol AgCl' },
            { eqn: dH('16.34 kJ', '0.250 mol AgCl', '−65.4 kJ/mol AgCl') }
          ] });
      } },
      'p5-bomb': { load() {
        example({ h: 360, draw: TD.bomb,
          q: 'A 1.000 g sample of benzoic acid, C<sub>7</sub>H<sub>6</sub>O<sub>2</sub>, burns in a bomb calorimeter with C<sub>cal</sub> = 10.0 kJ/°C. The temperature rises from 22.00 °C to 24.64 °C. What is ΔH per mole of benzoic acid?',
          aria: 'A bomb calorimeter: a steel bomb in a bucket of water inside an insulated jacket, with a stirrer and a probe. The sample is ignited with a flash; heat moves from the bomb into the water and the probe climbs from 22.00 °C to 24.64 °C.',
          lines: [
            { state: 1, eqn: 'ΔT = 24.64 °C − 22.00 °C = 2.64 °C' },
            { state: 2, eqn: 'Q = C<sub>cal</sub>ΔT = <span class="ua-step">(10.0 kJ/' + x('°C') + ')(2.64 ' + x('°C') + ')</span> = 26.4 kJ' },
            { eqn: 'mol = ' + chain(qty('1.000', 'g', 'C7H6O2', true), molFrac('C7H6O2', false, true, true)) + ' = ' + sci('8.197', -3) + ' mol ' + h('C7H6O2') },
            { eqn: dH('26.4 kJ', sci('8.197', -3) + ' mol ' + h('C7H6O2'), '−' + sci('3.22', 3) + ' kJ/mol') }
          ] });
      } },
      'p5-mg': {
        tabs: [['mg', 'Mg in HCl'], ['mgo', 'MgO in HCl']],
        load(tab) {
          if (tab === 'mg') example({ h: 330, draw: TD.cupMg,
            q: '0.250 g of Mg ribbon is added to 100.0 mL of 1.00 mol/L HCl (more than enough) at 21.50 °C. The temperature rises to 32.99 °C. What is ΔH per mole of Mg?',
            aria: 'Magnesium ribbon is dropped into hydrochloric acid in a coffee cup calorimeter. In a zoom of the water, the ribbon fizzes and gets shorter while heat moves into the water. The temperature trace climbs from 21.50 °C to 32.99 °C.',
            lines: [
              { state: 1, eqn: 'm = ' + mlToG('100.0', '100.0 g') },
              { state: 2, eqn: 'ΔT = 32.99 °C − 21.50 °C = 11.49 °C' },
              { eqn: Qsub('100.0', '4.18', '11.49', '4803 J') },
              { eqn: toKJ('4803', '4.803 kJ') },
              { eqn: 'mol Mg = ' + chain(qty('0.250', 'g', 'Mg', true), molFrac('Mg', false, true, true)) + ' = 0.01029 mol Mg' },
              { eqn: dH('4.803 kJ', '0.01029 mol Mg', '−467 kJ/mol Mg') }
            ] });
          else example({ h: 330, draw: TD.cupMgO,
            q: '1.00 g of MgO is added to 100.0 mL of 1.00 mol/L HCl (more than enough) at 21.50 °C. The temperature rises to 30.46 °C. What is ΔH per mole of MgO?',
            aria: 'White magnesium oxide powder is dropped into hydrochloric acid in a coffee cup calorimeter. In a zoom of the water, the grains shrink while heat moves into the water. The temperature trace climbs from 21.50 °C to 30.46 °C.',
            lines: [
              { state: 1, eqn: 'm = ' + mlToG('100.0', '100.0 g') },
              { state: 2, eqn: 'ΔT = 30.46 °C − 21.50 °C = 8.96 °C' },
              { eqn: Qsub('100.0', '4.18', '8.96', '3745 J') },
              { eqn: toKJ('3745', '3.745 kJ') },
              { eqn: 'mol MgO = ' + chain(qty('1.00', 'g', 'MgO', true), molFrac('MgO', false, true, true)) + ' = 0.02481 mol MgO' },
              { eqn: dH('3.745 kJ', '0.02481 mol MgO', '−151 kJ/mol MgO') }
            ] });
        }
      },
      's1-practice': { load() { practice(PRAC_1.map(it => Object.assign({}, it, { q: nb(it.q) })), { show: true }); } },

      // ===== Section 2, Part 6.6: Hess's law =====
      // why we need Hess's law (teacher, 2026-12-22: before the first example is solved). The reaction we want across the
      // top; carbon burns in a calorimeter and makes CO and CO₂ together, so the one heat reading holds two reactions.
      // The picture only, no lines under it (teacher, 2026-12-22).
      'p6-why': { load() {
        K.top.appendChild(el('div', 'ab-calc-q st-calc-q', u2h('C(graphite) + ½ O₂(g) → CO(g)') + '&emsp;ΔH = ?'));
        show(360, TD.whyCO, 3, 'A calorimeter: a sealed glass jar sits in the water, with a piece of graphite on a dish and five O₂ molecules. Step 1: the graphite burns until the O₂ is used up. Heat moves out of the jar into the water and the probe climbs from 22.00 °C to 27.40 °C. The O₂ is gone, and in its place are 4 CO and 3 CO₂ molecules. Step 2: one bar, the heat the water took in. Step 3: the bar is split between CO and CO₂, but the line between them keeps moving, with a question mark on each side.');
      } },
      // Hess's law step by step (teacher, 2026-12-22): the given equations are the whole picture, with no working beside
      // them. The equation we want is across the top, its reactants and products highlighted on step 1; the rest happens
      // on the stage (TD.hessSteps in thermo-draw-paper.js). ΔH°f of CO first; why we can't measure it is the slide
      // before (p6-why).
      'p6-co': { relayout: true, load() {
        hess(TD.hessCO, 'Find ΔH for ' + HL('C(graphite)', 'r', 1) + ' + ' + HL('½ O₂(g)', 'r', 1) + ' → ' + HL('CO(g)', 'p', 1),
          'Two equations, one under the other: (1) C(graphite) + O₂ → CO₂, and (2) CO + ½ O₂ → CO₂. Step 1 highlights the reactants and the product of the equation we want. Step 2 shows each ΔH at the side: −393.5 kJ and −283.0 kJ. Step 3 highlights C(graphite) in (1) and CO in (2), where CO is on the reactant side: it needs to be a product. Step 4 flips (2). Step 5 turns its ΔH over to +283.0 kJ: the sign changes, and it is now endothermic. Step 6 crosses out what is on both sides: CO₂, and ½ O₂, which leaves ½ O₂ of the O₂ in (1). Step 7 adds the ΔH values: −393.5 kJ + 283.0 kJ = −110.5 kJ. Step 8: what is left is C(graphite) + ½ O₂ → CO, ΔH = −110.5 kJ, the same as the equation we want.');
      } },
      // the same steps with a flip and a multiply, then one for the students to try before they click through
      'p6-paper': {
        tabs: [['ex', 'Example'], ['try', 'Your turn']], relayout: true,
        load(tab) {
          if (tab === 'ex') hess(TD.hessCH4, 'Find ΔH for ' + HL('C(graphite)', 'r', 1) + ' + ' + HL('2 H₂(g)', 'r', 1) + ' → ' + HL('CH₄(g)', 'p', 1),
            'Three equations: (1) C(graphite) + O₂ → CO₂, −393.5 kJ; (2) H₂ + ½ O₂ → H₂O(l), −285.8 kJ; (3) CH₄ + 2 O₂ → CO₂ + 2 H₂O(l), −890.5 kJ. The reactants and the product we want are highlighted, then the same substances in the given equations. CH₄ is on the reactant side of (3), so (3) flips and its ΔH becomes +890.5 kJ: now endothermic. We need 2 H₂ but (2) has 1, so (2) is multiplied by 2 and its ΔH becomes −571.6 kJ. CO₂, 2 H₂O and the O₂ are on both sides and are crossed out. ΔH = −393.5 kJ + (−571.6 kJ) + 890.5 kJ = −74.6 kJ. What is left is C(graphite) + 2 H₂ → CH₄, the same as the equation we want.');
          else hess(TD.hessC2H2, 'Find ΔH for ' + HL('2 C(graphite)', 'r', 1) + ' + ' + HL('H₂(g)', 'r', 1) + ' → ' + HL('C₂H₂(g)', 'p', 1),
            'Your turn. Three equations: (1) C(graphite) + O₂ → CO₂, −393.5 kJ; (2) H₂ + ½ O₂ → H₂O(l), −285.8 kJ; (3) C₂H₂ + 5/2 O₂ → 2 CO₂ + H₂O(l), −1300.2 kJ. Clicking through: C₂H₂ is on the reactant side of (3), so (3) flips and its ΔH becomes +1300.2 kJ. We need 2 C(graphite) but (1) has 1, so (1) is multiplied by 2: −787.0 kJ. 2 CO₂, H₂O and the O₂ cancel. ΔH = −787.0 kJ + (−285.8 kJ) + 1300.2 kJ = +227.4 kJ. What is left is 2 C(graphite) + H₂ → C₂H₂.');
        }
      },

      // ===== Part 6.7: Bond energy =====
      'p7-lewis': { load() {
        show(300, TD.lewisCH4, 2, 'Lewis structures for CH₄ + 2 O₂ → CO₂ + 2 H₂O. CH₄: carbon with four single bonds to hydrogen. O₂: a double bond, two lone pairs on each oxygen. CO₂: two double bonds, two lone pairs on each oxygen. H₂O: oxygen with two single bonds to hydrogen and two lone pairs. Step 1 counts the bonds broken: 4 C–H and 2 O=O. Step 2 counts the bonds formed: 2 C=O and 4 O–H.');
      } },
      'p7-bonds': {
        tabs: [['ch4', 'Burning methane'], ['hcl', 'Hydrogen chloride']], relayout: true,
        load(tab) {
          const h = K.presenting() ? 560 : 420;
          if (tab === 'ch4') example({ h, draw: TD.bondsCH4,
            q: 'Use bond energies to estimate ΔH for ' + u2h('CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(g)') + '. Use C=O = 804 kJ/mol for ' + u2h('CO₂') + '.',
            aria: 'CH₄ and two O₂ molecules. Step 1: heat moves into each bond as it breaks, four C–H and two O=O, and an energy staircase climbs 2656 kJ; the atoms drift apart. Step 2: the atoms move into CO₂ and two H₂O, and heat moves out of each new bond as it forms, two C=O and four O–H; the staircase drops 3464 kJ. Step 3: it ends 808 kJ below where it started, ΔH = −808 kJ.',
            lines: [
              { state: 1, eqn: 'Bonds broken: 4 C–H + 2 O=O = 4(415 kJ) + 2(498 kJ) = 2656 kJ' },
              { state: 2, eqn: 'Bonds formed: 2 C=O + 4 O–H = 2(804 kJ) + 4(464 kJ) = 3464 kJ' },
              { state: 3, eqn: 'ΔH = Σ broken − Σ formed = 2656 kJ − 3464 kJ = <b>−808 kJ</b>' }
            ] });
          else example({ h, draw: TD.bondsHCl,
            q: 'Use bond energies to estimate ΔH for ' + u2h('H₂(g) + Cl₂(g) → 2 HCl(g)') + '.',
            aria: 'H₂ and Cl₂. Step 1: heat moves into the H–H and Cl–Cl bonds as they break, and the staircase climbs 679 kJ. Step 2: the atoms pair up as two HCl molecules, and heat moves out of each H–Cl bond as it forms; the staircase drops 864 kJ. Step 3: ΔH = −185 kJ.',
            lines: [
              { state: 1, eqn: 'Bonds broken: 1 H–H + 1 Cl–Cl = 436 kJ + 243 kJ = 679 kJ' },
              { state: 2, eqn: 'Bonds formed: 2 H–Cl = 2(432 kJ) = 864 kJ' },
              { state: 3, eqn: 'ΔH = Σ broken − Σ formed = 679 kJ − 864 kJ = <b>−185 kJ</b>' }
            ] });
        }
      },
      'p7-estimate': { load() {
        show(300, TD.estimate, 2, 'ΔH for burning methane, as three bars. Bond energies with C=O in CO₂ = 804 kJ/mol: −808 kJ. Bond energies with the average C=O, 741 kJ/mol: −682 kJ. The formation tables: −802.5 kJ.');
      } },
      's2-practice': { load() { practice(PRAC_2.map(it => Object.assign({}, it, { q: nb(it.q) })), { show: true }); } },

      // ===== Section 3, Part 6.8: The direct method =====
      'p8-direct': {
        tabs: [['ch4', 'Burning methane'], ['caco3', 'Limestone to lime'], ['eth', 'Burning ethanol']], relayout: true,
        load(tab) {
          const h = K.presenting() ? 640 : 440;
          const rx = { ch4: ['CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(g)', TD.directCH4, '(−74.6 kJ) + 2(0 kJ) = −74.6 kJ', '(−393.5 kJ) + 2(−241.8 kJ) = −877.1 kJ', '−877.1 kJ − (−74.6 kJ) = <b>−802.5 kJ</b>'],
            caco3: ['CaCO₃(s) → CaO(s) + CO₂(g)', TD.directCaCO3, '−1206.9 kJ', '(−635.6 kJ) + (−393.5 kJ) = −1029.1 kJ', '−1029.1 kJ − (−1206.9 kJ) = <b>+177.8 kJ</b>'],
            eth: ['C₂H₅OH(l) + 3 O₂(g) → 2 CO₂(g) + 3 H₂O(l)', TD.directEthanol, '(−277.6 kJ) + 3(0 kJ) = −277.6 kJ', '2(−393.5 kJ) + 3(−285.8 kJ) = −1644.4 kJ', '−1644.4 kJ − (−277.6 kJ) = <b>−1366.8 kJ</b>'] }[tab];
          example({ h, draw: rx[1],
            q: 'Use the direct method to find ΔH° for ' + u2h(rx[0]) + '.',
            aria: 'An enthalpy ladder with the elements at 0 kJ. Step 1: the reactants are broken up into their elements, an arrow up. Step 2: the elements form the products, an arrow down. Step 3: the reactants\' level is carried across, and ΔH° is the arrow from the reactants to the products: ' + rx[4].replace(/<[^>]+>/g, '').split(' = ').pop() + '.',
            lines: [
              { state: 0, eqn: 'ΔH° = Σ nΔH°f(products) − Σ nΔH°f(reactants)' },
              { state: 1, eqn: 'Σ nΔH°f(reactants) = ' + rx[2] },
              { state: 2, eqn: 'Σ nΔH°f(products) = ' + rx[3] },
              { state: 3, eqn: 'ΔH° = ' + rx[4] }
            ] });
        }
      },
      'p8-compare': { load() {
        show(330, TD.compare, 2, 'Three cards. Calorimetry: Mg in HCl measured −467 kJ/mol, the table gives −466.9. Hess’s law: ΔH°f of CO from two reactions, −110.5 kJ/mol, the same as the table. Bond energy: burning CH₄, −808 kJ, against −802.5 kJ from the direct method.');
      } },
      's3-practice': { load() { practice(PRAC_3.map(it => Object.assign({}, it, { q: nb(it.q) })), { show: true }); } }
    };
  };
})();
