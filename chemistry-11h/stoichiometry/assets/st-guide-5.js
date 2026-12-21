/* Guide 5 stage sections (acids-bases.html): Part 2.2 Acids and Bases. Loads before
   ap-chemistry-12/acids-bases/assets/ab-guide.js, which calls window.AbGuideMore(kit) and adds these to its sections
   (the same controller as Guides 1 to 4). The plan asks to borrow the Acids and Bases visuals, so most pictures are that
   suite's own sections (K.preset: Arrhenius, neutralization, H₃O⁺, Brønsted-Lowry, the conjugate matching game, the
   titration glassware and the classic titration with the class lab's solutions). New here: the properties, conjugate
   pairs marked on the equations, strong and weak without question cards, risk, and the titration calculation as unit
   analysis (StKit.calc with no bridge, the mole ratio blue). Question cards live only in the Your turn sections
   (teacher, 2026-12-02). Practice problems are our own. */
(function () {
  'use strict';
  window.AbGuideMore = function (K) {
    const { A, U, el, left, grid } = K;
    const S = window.StKit(K);
    const { h, fr, cards, opt, qty, volFrac, concFrac, blue, co, fmtH, calc, practice } = S;
    const chain = U.chain, AC = window.AbChem, CH5 = window.StChem, P = K.preset;
    const coF = s => '<b class="st-ratio-coef is-f">' + s + '</b>';   // the mole ratio's unwritten 1: the formula is boxed

    // Unicode chemistry → HTML: H₂O → H<sub>2</sub>O, SO₄²⁻ → SO<sub>4</sub><sup>2−</sup>
    const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−' };
    const u2h = s => String(s).replace(/[₀-₉]+/g, m => '<sub>' + [...m].map(c => SUB.indexOf(c)).join('') + '</sub>')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, m => '<sup>' + [...m].map(c => SUP[c]).join('') + '</sup>');
    const ucards = (list, cols) => cards(list.map(([q, labels, k, why]) => [u2h(q), opt(labels.map(u2h), k), why]), cols);
    const ans = (v, sig, unit) => ' = <b>' + fmtH(v, sig) + ' ' + unit + '</b>';
    const plain = (v, sig, unit) => ' = ' + fmtH(v, sig) + ' ' + unit;

    // ---------- the properties we already know (pictures from the Acids and Bases Guide) ----------
    const PROPS = [
      ['Turns blue litmus red', 'acid', 'litmusRed'],
      ['Turns red litmus blue', 'base', 'litmusBlue'],
      ['Tastes sour', 'acid', 'lemon'],
      ['Feels slippery', 'base', 'soap'],
      ['Reacts with magnesium to make H₂ gas', 'acid', 'mg'],
      ['Conducts electricity in water', 'both', 'bulb']
    ];
    const KIND = { acid: 'Acid', base: 'Base', both: 'Both' };
    function properties() {
      const box = el('div', 'st-props');
      box.innerHTML = PROPS.map(([p, k, pic], i) =>
        '<div class="st-prop" data-i="' + i + '"><div class="st-prop-pic" aria-hidden="true">' + K.propPic[pic] + '</div>' +
        '<div class="st-prop-text">' + u2h(p) + '</div><div class="st-prop-kind is-' + k + '">' + KIND[k] + '</div></div>').join('');
      left.appendChild(box);
      grid.classList.add('is-calc');
      S.stepper(PROPS.map((_, i) => ({ state: i + 1 })), i => {
        box.querySelectorAll('.st-prop').forEach(p => p.classList.toggle('is-on', +p.dataset.i <= i));
      });
    }

    // ---------- conjugate pairs marked on an equation ----------
    // sp: [formula, role, pair] (pair 1 or 2; role 'acid', 'base', 'conjugate acid', 'conjugate base'); arrow: → or ⇌
    // show: 0 the equation · 1 the roles · 2 the roles and the two pairs
    // A 7-column grid (formula, op, formula, op, formula, op, formula) with a bracket row above and below: pair 1
    // (1st and 3rd formula) is bracketed underneath, pair 2 (2nd and 4th) over the top, each in its pair's colour.
    // The brackets are hidden, not missing, so the size never changes.
    function pairEq(sp, arrow, show) {
      const cell = ([f, role, pair]) => '<span class="st-cj-sp' + (show >= 2 ? ' p' + pair : '') + '"><span class="st-cj-f">' + u2h(f) + '</span>' +
        '<span class="st-cj-r' + (show >= 1 ? '' : ' is-off') + '">' + role + '</span></span>';
      const op = s => '<span class="st-cj-op">' + s + '</span>';
      // one bracket row: columns a..b (1-based, formula columns) get start · middle · end pieces
      const brackets = (pair, side) => {
        const a = 2 * sp.findIndex(s => s[2] === pair) + 1, b = 2 * sp.map(s => s[2]).lastIndexOf(pair) + 1;
        return Array.from({ length: 7 }, (_, i) => {
          const c = i + 1, k = c === a ? ' is-a' : c === b ? ' is-b' : c > a && c < b ? ' is-m' : '';
          return '<span class="st-cj-br ' + side + (k ? ' p' + pair + k : '') + (show >= 2 ? '' : ' is-off') + '"></span>';
        }).join('');
      };
      return '<div class="st-cj-fit"><span class="st-cj">' + brackets(2, 'is-top') +
        cell(sp[0]) + op('+') + cell(sp[1]) + op(arrow) + cell(sp[2]) + op('+') + cell(sp[3]) +
        brackets(1, 'is-bot') + '</span></div>';
    }
    const CONJ = {
      hf: { sp: [['HF', 'acid', 1], ['H₂O', 'base', 2], ['F⁻', 'conjugate base', 1], ['H₃O⁺', 'conjugate acid', 2]], arrow: '⇌' },
      nh3: { sp: [['NH₃', 'base', 1], ['H₂O', 'acid', 2], ['NH₄⁺', 'conjugate acid', 1], ['OH⁻', 'conjugate base', 2]], arrow: '⇌' }
    };
    const MORE = [
      { sp: [['CH₃COOH', 'acid', 1], ['NH₃', 'base', 2], ['CH₃COO⁻', 'conjugate base', 1], ['NH₄⁺', 'conjugate acid', 2]], arrow: '⇌' },
      { sp: [['HCO₃⁻', 'acid', 1], ['OH⁻', 'base', 2], ['CO₃²⁻', 'conjugate base', 1], ['H₂O', 'conjugate acid', 2]], arrow: '⇌' },
      { sp: [['CO₃²⁻', 'base', 1], ['H₂O', 'acid', 2], ['HCO₃⁻', 'conjugate acid', 1], ['OH⁻', 'conjugate base', 2]], arrow: '⇌' },
      { sp: [['H₂SO₄', 'acid', 1], ['H₂O', 'base', 2], ['HSO₄⁻', 'conjugate base', 1], ['H₃O⁺', 'conjugate acid', 2]], arrow: '→' }
    ];
    function morePairs() {
      const list = el('div', 'st-cj-list');
      left.appendChild(list);
      grid.classList.add('is-calc');
      // all four equations from the start, so students can try them first; then two steps per equation, one
      // equation at a time: its roles, then its pairs
      const draw = i => {
        list.innerHTML = MORE.map((E, k) => {
          const show = i < 2 * k ? 0 : i === 2 * k ? 1 : 2;
          return '<div class="st-cj-row">' + pairEq(E.sp, E.arrow, show) + '</div>';
        }).join('');
      };
      draw(-1);
      S.stepper(Array.from({ length: MORE.length * 2 }, (_, i) => ({ state: i + 1 })), draw);
    }

    // ---------- strong and weak, shown (the question cards are in Your turn) ----------
    function strongWindows() {
      const fHF = AC.ionizedFraction(AC.KA.HF, 0.10);
      const beakers = [
        { list: Array(7).fill(0).flatMap(() => ['H3O', 'Cl']), name: '0.10 M HCl', sub: 'strong: 100% ionized', seed: 0 },
        { list: Array(16).fill('HF').concat(['H3O', 'F']), name: '0.10 M HF', sub: 'weak: about ' + Math.round(fHF * 100) + '% ionized', seed: 1 }
      ];
      K.canvas(340, (g, W, H, t) => {
        const Pl = A.pal(); g.fillStyle = Pl.stage; g.fillRect(0, 0, W, H);
        const ww = W / 2 - 30;
        beakers.forEach((b, k) => {
          const bx = 20 + k * (ww + 20);
          A.text(g, b.name, bx + ww / 2, 26, Pl.ink, 18, 700);
          A.solutionWindow(g, { x: bx, y: 40, w: ww, h: H - 86 }, b.list, t, { key: 'st5strong' + k, size: 15, water: 40, seed: b.seed });
          A.text(g, b.sub, bx + ww / 2, H - 18, Pl.dim, 16, 700);
        });
        A.text(g, 'scaled', W - 14, H - 4, Pl.dim, 11, 500, 'right');
      }, null, 'Two beakers at the same concentration, as particles. 0.10 M HCl is all H₃O⁺ and Cl⁻ ions: 100% ionized. 0.10 M HF is mostly whole HF molecules, with only a few H₃O⁺ and F⁻ ions: about ' + Math.round(fHF * 100) + '% ionized.');
      K.steps([
        { eqn: 'HCl(aq) + H<sub>2</sub>O(l) → H<sub>3</sub>O<sup>+</sup>(aq) + Cl<sup>−</sup>(aq)' },
        { eqn: 'HF(aq) + H<sub>2</sub>O(l) ⇌ F<sup>−</sup>(aq) + H<sub>3</sub>O<sup>+</sup>(aq)' }
      ], null, { reserve: true });
    }
    function strongConc() {
      const hW = c => AC.weakH(AC.KA.CH3COOH, c);
      const rows = [
        ['1.0 M HCl', 'concentrated', 'strong', 1.0],
        ['0.010 M HCl', 'dilute', 'strong', 0.010],
        ['1.0 M CH<sub>3</sub>COOH', 'concentrated', 'weak', hW(1.0)],
        ['0.010 M CH<sub>3</sub>COOH', 'dilute', 'weak', hW(0.010)]
      ];
      const t = el('table', 'ab-table st-big-table');
      t.innerHTML = '<thead><tr><th>Solution</th><th>Concentrated or dilute?</th><th>Strong or weak?</th><th>[H<sub>3</sub>O<sup>+</sup>]</th></tr></thead><tbody>' +
        rows.map((r, i) => '<tr data-i="' + i + '"><th>' + r[0] + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td><td class="num">' +
          (r[3] >= 0.01 ? r[3].toFixed(r[3] >= 1 ? 1 : 3) + ' M' : K.sciHTML(r[3], 2, 'M')) + '</td></tr>').join('') + '</tbody>';
      left.appendChild(t);
      grid.classList.add('is-calc', 'st-mid');
      S.stepper(rows.map((_, i) => ({ state: i + 1 })), i => t.querySelectorAll('tbody tr').forEach(r => r.classList.toggle('is-hidden', +r.dataset.i > i)));
    }
    function strongSix() {
      const S6 = [['HClO₄', 'ClO₄⁻'], ['HI', 'I⁻'], ['HBr', 'Br⁻'], ['HCl', 'Cl⁻'], ['HNO₃', 'NO₃⁻'], ['H₂SO₄', 'HSO₄⁻']];
      const box = el('table', 'ab-strong-eqs');
      box.innerHTML = '<thead><tr><th>Strong acid</th><th></th><th></th><th></th><th>Conjugate base</th><th></th><th></th></tr></thead><tbody>' +
        S6.map(([acid, cb]) => '<tr><td class="sa">' + u2h(acid) + '</td><td class="op">+</td><td>H<sub>2</sub>O</td><td class="arr">→</td>' +
          '<td class="cb">' + u2h(cb) + '</td><td class="op">+</td><td class="h3o">H<sub>3</sub>O<sup>+</sup></td></tr>').join('') + '</tbody>';
      box.setAttribute('aria-label', 'The six strong acids, each reacting with water in one direction only to give its conjugate base and H₃O⁺');
      left.appendChild(box);
      const bases = el('div', 'ab-eqn st-bases', 'Strong bases: LiOH, NaOH, KOH, Ca(OH)₂, Sr(OH)₂, Ba(OH)₂ · Weak base: NH₃');
      bases.innerHTML = u2h(bases.innerHTML);
      left.appendChild(bases);
      grid.classList.add('is-calc', 'st-mid');
    }

    // ---------- risk: strength, concentration and the substance ----------
    const RISK = [
      ['0.10 M HCl (our titration)', 'strong acid', 'dilute', 'low: stings cuts and eyes'],
      ['6.0 M HCl (the stock bottle)', 'strong acid', 'concentrated', 'high: burns skin, and its fumes sting the nose and lungs'],
      ['Vinegar, about 0.8 M CH₃COOH', 'weak acid', 'dilute', 'low: we put it on our food'],
      ['0.10 M NaOH (our titration)', 'strong base', 'dilute', 'low on skin, but serious in the eyes'],
      ['Drain cleaner (solid NaOH)', 'strong base', 'concentrated', 'very high: burns skin and eyes'],
      ['Household ammonia, NH₃', 'weak base', 'dilute', 'medium: its fumes sting the eyes and nose'],
      ['HF, any concentration', 'weak acid', 'any', 'very high: passes through skin and attacks bone']
    ];
    function risk() {
      const t = el('table', 'ab-table st-big-table st-risk');
      t.innerHTML = '<thead><tr><th>Solution</th><th>Strong or weak?</th><th>Concentrated or dilute?</th><th>Risk</th></tr></thead><tbody>' +
        RISK.map((r, i) => '<tr data-i="' + i + '"><th>' + u2h(r[0]) + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>').join('') + '</tbody>';
      left.appendChild(t);
      grid.classList.add('is-calc', 'st-mid');
      // every solution is listed from the start (no slide starts blank, teacher 2026-12-16); each step fills in one row
      S.stepper(RISK.map((_, i) => ({ state: i + 1 })), i => t.querySelectorAll('tbody tr').forEach(r => r.classList.toggle('is-open', +r.dataset.i > i)));
    }

    // ---------- the titration calculation (the demo's NaOH: AbTitration.C_NAOH, 0.1052 M) ----------
    // Not every titration has a trial to leave out (teacher, 2026-12-03): HCl averages all three trials. In H₂SO₄,
    // trial 2 went well past the end point, so it is left out and a fourth trial is done.
    // Laid out as two parts, no bridge boxes (teacher, 2026-12-03): the average first, then one long unit analysis
    // chain from mL NaOH to the acid's concentration, one factor per Next step.
    const NAOH = window.AbTitration.C_NAOH;
    const TIT = {
      hcl: { acid: 'HCl', start: [0.35, 1.10, 0.62], trials: ['23.15', '23.19', '23.17'], out: [], ratio: [1, 1],
        eqn: coF('HCl') + ' + ' + coF('NaOH') + ' → NaCl + H<sub>2</sub>O' },
      h2so4: { acid: 'H2SO4', start: [0.35, 1.10, 0.62, 0.18], trials: ['20.68', '21.24', '20.72', '20.70'], out: [1], ratio: [1, 2],
        eqn: coF('H<sub>2</sub>SO<sub>4</sub>') + ' + ' + co(2) + 'NaOH → Na<sub>2</sub>SO<sub>4</sub> + 2 H<sub>2</sub>O' }
    };
    Object.keys(TIT).forEach(k => {
      const T = TIT[k];
      T.keep = T.trials.map((v, i) => i).filter(i => T.out.indexOf(i) < 0);
      T.v = T.keep.reduce((s, i) => s + +T.trials[i], 0) / T.keep.length;
      T.molB = T.v / 1000 * NAOH; T.molA = T.molB * T.ratio[0] / T.ratio[1]; T.c = T.molA / 0.02500;
    });
    // the trials as they are written in the lab: the burette's initial and final readings, then the volume added
    // (final − initial). A trial left out is struck through, every reading in it.
    const trialTable = (start, v, out, f) => {
      const row = (label, vals, cls) => '<tr' + (cls ? ' class="' + cls + '"' : '') + '><th>' + label + '</th>' +
        vals.map((t, i) => '<td' + (out.indexOf(i) >= 0 ? ' class="is-out"' : '') + '>' + t + '</td>').join('') + '</tr>';
      return '<table class="ab-table ab-mini st-trials"><tr><th>Trial</th>' + v.map((_, i) => '<th>' + (i + 1) + '</th>').join('') + '</tr>' +
        row('Initial burette reading (mL)', start.map(x => x.toFixed(2))) +
        row('Final burette reading (mL)', start.map((x, i) => (x + +v[i]).toFixed(2))) +
        row('Volume of ' + h(f || 'NaOH') + ' added (mL)', v, 'is-vol') + '</table>';
    };
    const andList = n => n.length < 3 ? n.join(' and ') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
    function titCalc(key) {
      const T = TIT[key], A_ = h(T.acid), aU = T.acid.replace(/(\d)/g, d => SUB[+d]);
      const avg = '<div class="st-ti-avg">' +
        (T.out.length ? '<div>Trial ' + andList(T.out.map(i => i + 1)) + ' went past the end point, so we leave it out.</div>' : '') +
        '<div>average of trials ' + andList(T.keep.map(i => i + 1)) + ' = ' + fr(T.keep.map(i => T.trials[i] + ' mL').join(' + '), T.keep.length) +
        ' <span class="st-nowrap">= ' + T.v.toFixed(2) + ' mL NaOH</span></div></div>';
      const ratio = c => blue(fr(qty(T.ratio[0], 'mol', T.acid), qty(T.ratio[1], 'mol', 'NaOH', c)));
      const start = c => qty(T.v.toFixed(2), 'mL', 'NaOH', c);
      const perV = c => fr('1', qty('25.00', 'mL', null, c));
      // one factor per step; each unit is struck through once the factor that cancels it is there
      const chains = [
        chain(start(false)),
        chain(start(true), volFrac(true, false, true)),
        chain(start(true), volFrac(true, true, true), concFrac(NAOH.toFixed(4), 'NaOH', true, false, true)),
        chain(start(true), volFrac(true, true, true), concFrac(NAOH.toFixed(4), 'NaOH', true, true, true), ratio(true)),
        chain(start(true), volFrac(true, true, true), concFrac(NAOH.toFixed(4), 'NaOH', true, true, true), ratio(true), perV(false)),
        chain(start(true), volFrac(true, true, true), concFrac(NAOH.toFixed(4), 'NaOH', true, true, true), ratio(true), perV(true), volFrac(false, true, false)) +
          ans(T.c, 4, 'M ' + A_)
      ];
      calc({
        q: '<span class="ab-q-text">25.00 mL samples of ' + A_ + ' are titrated with ' + NAOH.toFixed(4) + ' M NaOH. What is the concentration of the ' + A_ + '?</span>' +
          trialTable(T.start, T.trials, T.out),
        eqn: T.eqn,
        ratioStep: 4,
        bridge: false,
        lines: [{ eqn: avg }].concat(chains.map(c => ({ eqn: avg + '<div class="st-ti-chain">' + c + '</div>' }))),
        aria: 'The titration calculation: the average volume of NaOH is ' + T.v.toFixed(2) + ' mL. ' + T.v.toFixed(2) + ' mL NaOH, times 1 L over 1000 mL, times ' +
          NAOH.toFixed(4) + ' mol NaOH per litre, times the mole ratio ' + T.ratio[0] + ' mol ' + aU + ' over ' + T.ratio[1] + ' mol NaOH, over the 25.00 mL of acid, times 1000 mL over 1 L, gives ' +
          CH5.fmt(T.c, 4) + ' M ' + aU + '.'
      });
      grid.classList.add('st-ti-grid');
    }

    // ---------- practice: neutralization (our own) ----------
    const SALT = [
      ['HCl + KOH → ? + H₂O', ['KCl', 'KH', 'ClOH'], 0, 'K⁺ from the base and Cl⁻ from the acid make KCl.'],
      ['H₂SO₄ + NaOH → ? + H₂O', ['NaSO₄', 'Na₂SO₄', 'Na(SO₄)₂'], 1, 'Two Na⁺ balance the 2− charge on SO₄²⁻.'],
      ['HNO₃ + Ca(OH)₂ → ? + H₂O', ['CaNO₃', 'Ca₂NO₃', 'Ca(NO₃)₂'], 2, 'Two NO₃⁻ balance the 2+ charge on Ca²⁺.'],
      ['H₃PO₄ + KOH → ? + H₂O', ['K₃PO₄', 'KPO₄', 'K(PO₄)₃'], 0, 'Three K⁺ balance the 3− charge on PO₄³⁻.'],
      ['HBr + Mg(OH)₂ → ? + H₂O', ['MgBr', 'MgBr₂', 'Mg₂Br'], 1, 'Two Br⁻ balance the 2+ charge on Mg²⁺.'],
      ['H₂SO₄ + Ba(OH)₂ → ? + H₂O', ['BaSO₄', 'Ba₂SO₄', 'Ba(SO₄)₂'], 0, 'Ba²⁺ and SO₄²⁻: one of each. BaSO₄ has low solubility, so it also forms a precipitate (Guide 4).']
    ];
    const BAL = [
      { parts: ['HCl', 'KOH', 'KCl', 'H2O'], coefs: [1, 1, 1, 1], split: 2, why: 'One H⁺ and one OH⁻ make one H₂O.' },
      { parts: ['H2SO4', 'NaOH', 'Na2SO4', 'H2O'], coefs: [1, 2, 1, 2], split: 2, why: 'H₂SO₄ has two H⁺, so it needs two NaOH, and two H₂O form.' },
      { parts: ['HNO3', 'Ca(OH)2', 'Ca(NO3)2', 'H2O'], coefs: [2, 1, 1, 2], split: 2, why: 'Ca(OH)₂ has two OH⁻, so it needs two HNO₃, and two H₂O form.' },
      { parts: ['H3PO4', 'KOH', 'K3PO4', 'H2O'], coefs: [1, 3, 1, 3], split: 2, why: 'H₃PO₄ has three H⁺, so it needs three KOH, and three H₂O form.' },
      { parts: ['HBr', 'Mg(OH)2', 'MgBr2', 'H2O'], coefs: [2, 1, 1, 2], split: 2, why: 'Mg(OH)₂ has two OH⁻, so it needs two HBr, and two H₂O form.' },
      { parts: ['H3PO4', 'Ca(OH)2', 'Ca3(PO4)2', 'H2O'], coefs: [2, 3, 1, 6], split: 2, q: 'A tough one. Balance it.',
        why: 'Ca₃(PO₄)₂ needs three Ca²⁺ and two PO₄³⁻: 2 H₃PO₄ (6 H⁺) and 3 Ca(OH)₂ (6 OH⁻), so six H₂O form.' }
    ].map(b => ({ ...b, hint: 'Match the H⁺ from the acid with the OH⁻ from the base first, then count each kind of atom.', why: u2h(b.why) }));

    // ---------- practice: conjugates (our own) ----------
    const CONJ_CARDS = [
      ['The conjugate base of H₂SO₄ is…', ['HSO₄⁻', 'SO₄²⁻', 'H₃SO₄⁺'], 0, 'Take one H⁺ away: H₂SO₄ becomes HSO₄⁻.'],
      ['The conjugate acid of NH₃ is…', ['NH₂⁻', 'NH₄⁺', 'H₃O⁺'], 1, 'Add one H⁺: NH₃ becomes NH₄⁺.'],
      ['The conjugate base of H₂O is…', ['H₃O⁺', 'O²⁻', 'OH⁻'], 2, 'Take one H⁺ away: H₂O becomes OH⁻.'],
      ['The conjugate acid of H₂O is…', ['H₃O⁺', 'OH⁻', 'H₂O₂'], 0, 'Add one H⁺: H₂O becomes H₃O⁺.'],
      ['The conjugate acid of CO₃²⁻ is…', ['H₂CO₃', 'HCO₃⁻', 'CO₂'], 1, 'Add one H⁺: CO₃²⁻ becomes HCO₃⁻. Adding the H⁺ also takes one away from the 2− charge.'],
      ['The conjugate base of HPO₄²⁻ is…', ['PO₄³⁻', 'H₂PO₄⁻', 'HPO₄⁻'], 0, 'Take one H⁺ away: HPO₄²⁻ becomes PO₄³⁻, one more negative charge.'],
      ['In HCN + H₂O ⇌ CN⁻ + H₃O⁺, the conjugate pairs are…', ['HCN and H₂O, CN⁻ and H₃O⁺', 'HCN and CN⁻, H₂O and H₃O⁺', 'HCN and H₃O⁺, H₂O and CN⁻'], 1,
        'Each pair is one H⁺ apart: HCN and CN⁻, H₂O and H₃O⁺.'],
      ['In NH₃ + HF ⇌ NH₄⁺ + F⁻, the acid on the left is…', ['NH₃', 'HF'], 1, 'HF loses an H⁺ to become F⁻, so HF is the proton donor.']
    ];

    // ---------- practice: strong, weak and risk (our own) ----------
    const RISK_CARDS = [
      ['Which is the bigger risk if it spills on skin?', ['6.0 M HCl', '0.10 M HCl'], 0, 'The same strong acid, but 60 times more H₃O⁺ in each litre.'],
      ['Which is the bigger risk if it spills on skin?', ['1.0 M HCl', '1.0 M CH₃COOH'], 0, 'Same concentration, but HCl is strong: 100% ionized. Less than 1% of the CH₃COOH ionizes.'],
      ['To dilute a concentrated acid, we add…', ['the water to the acid', 'the acid to the water'], 1, 'Mixing them releases a lot of heat. A little acid into a lot of water spreads the heat out, so it does not boil and splash.'],
      ['NaOH solution splashes on our hand and feels slippery. We…', ['wipe it off and keep working', 'neutralize it with an acid', 'rinse it with lots of water right away'], 2,
        'Slippery means the base is already reacting with the oils on our skin. Water washes it away. Adding an acid would release heat on the skin.'],
      ['Is a weak acid always safe?', ['Yes', 'No'], 1, 'HF is a weak acid, but it passes through skin and is extremely dangerous. The risk depends on the substance and its concentration, not only its strength.'],
      ['Why do we wear goggles even with 0.10 M NaOH?', ['Bases damage eyes quickly', 'NaOH gives off fumes', 'The solution is hot'], 0, 'Even a dilute base can damage the eye in seconds, so goggles stay on for the whole lab.']
    ];

    // ---------- practice: titration calculations (our own) ----------
    const L1 = c => volFrac(true, true, c == null ? true : c);
    const PRAC_TIT = [
      { q: '25.00 mL samples of HCl are titrated with 0.1000 M NaOH. The average volume of NaOH is 18.40 mL. What is the concentration of the HCl?<br><span class="st-eq">HCl + NaOH → NaCl + H<sub>2</sub>O</span>',
        unit: 'mol/L', answer: 0.01840 * 0.1000 / 0.02500, sig: 4,
        hint: 'mL NaOH → L → mol NaOH (the concentration) → mol HCl (the mole ratio), then over the 25.00 mL of HCl.',
        work: [chain(qty('18.40', 'mL', 'NaOH', true), L1(), concFrac('0.1000', 'NaOH', true, true, true), blue(fr(qty(1, 'mol', 'HCl'), qty(1, 'mol', 'NaOH', true)))) + plain(0.00184, 4, 'mol HCl'),
          chain(fr(fmtH(0.00184, 4) + ' mol HCl', qty('25.00', 'mL', null, true)), volFrac(false, true, false)) + plain(0.0736, 4, 'M HCl')] },
      { q: '20.00 mL of H<sub>2</sub>SO<sub>4</sub> needs 24.38 mL of 0.1250 M NaOH to reach the end point. What is the concentration of the H<sub>2</sub>SO<sub>4</sub>?<br><span class="st-eq">H<sub>2</sub>SO<sub>4</sub> + 2 NaOH → Na<sub>2</sub>SO<sub>4</sub> + 2 H<sub>2</sub>O</span>',
        unit: 'mol/L', answer: 0.02438 * 0.1250 / 2 / 0.02000, sig: 4,
        hint: 'Watch the mole ratio: 1 mol H₂SO₄ for every 2 mol NaOH.',
        work: [chain(qty('24.38', 'mL', 'NaOH', true), L1(), concFrac('0.1250', 'NaOH', true, true, true), blue(fr(qty(1, 'mol', 'H2SO4'), qty(2, 'mol', 'NaOH', true)))) + plain(0.02438 * 0.125 / 2, 4, 'mol ' + h('H2SO4')),
          chain(fr(fmtH(0.02438 * 0.125 / 2, 4) + ' mol ' + h('H2SO4'), qty('20.00', 'mL', null, true)), volFrac(false, true, false)) + plain(0.02438 * 0.125 / 2 / 0.02, 4, 'M ' + h('H2SO4'))] },
      { q: 'What volume of 0.150 M NaOH do we need to neutralize 30.0 mL of 0.200 M HCl?<br><span class="st-eq">HCl + NaOH → NaCl + H<sub>2</sub>O</span>',
        unit: 'mL', answer: 40.0, sig: 3,
        hint: 'mL HCl → L → mol HCl → mol NaOH (the mole ratio) → L NaOH (the concentration, upside down) → mL.',
        work: [chain(qty('30.0', 'mL', 'HCl', true), L1(), concFrac('0.200', 'HCl', true, true, true), blue(fr(qty(1, 'mol', 'NaOH', true), qty(1, 'mol', 'HCl', true))),
          concFrac('0.150', 'NaOH', false, true, true), volFrac(false, false, true)) + plain(40.0, 3, 'mL NaOH')] },
      { q: 'A tough one. 10.00 mL samples of HNO<sub>3</sub> are titrated with 0.05000 M Ba(OH)<sub>2</sub>. What is the concentration of the HNO<sub>3</sub>?<br><span class="st-eq">2 HNO<sub>3</sub> + Ba(OH)<sub>2</sub> → Ba(NO<sub>3</sub>)<sub>2</sub> + 2 H<sub>2</sub>O</span>' +
          trialTable([0.20, 0.85, 1.32], ['15.46', '15.50', '15.48'], [], 'Ba(OH)2'),
        unit: 'mol/L', answer: 0.01548 * 0.05 * 2 / 0.01, sig: 4,
        hint: 'The three trials agree, so average all three. Then watch the mole ratio: 2 mol HNO₃ for every 1 mol Ba(OH)₂.',
        work: ['average of trials 1, 2 and 3 = ' + fr('15.46 mL + 15.50 mL + 15.48 mL', 3) + ' = 15.48 mL Ba(OH)<sub>2</sub>',
          chain(qty('15.48', 'mL', 'Ba(OH)2', true), L1(), concFrac('0.05000', 'Ba(OH)2', true, true, true), blue(fr(qty(2, 'mol', 'HNO3'), qty(1, 'mol', 'Ba(OH)2', true)))) + plain(0.01548 * 0.1, 4, 'mol ' + h('HNO3')),
          chain(fr(fmtH(0.01548 * 0.1, 4) + ' mol ' + h('HNO3'), qty('10.00', 'mL', null, true)), volFrac(false, true, false)) + plain(0.1548, 4, 'M ' + h('HNO3'))] }
    ];

    return {
      'p22-props': { load: properties },
      'p22-arrhenius': { tabs: [['acid', 'An acid'], ['base', 'A base']], load(tab) { P('p11-arrhenius').load(tab); } },
      'p22-neut': { load() { P('p11-neut').load('balance'); } },
      'p22-turn-neut': {
        tabs: [['sort', 'Acid, base or salt?'], ['salt', 'Which salt?'], ['balance', 'Balance it']],
        load(tab) {
          if (tab === 'sort') P('p11-arrhenius').load('sort');
          else if (tab === 'salt') ucards(SALT, 2);
          else practice(BAL, { balance: true });
        }
      },
      'p22-h3o': { load() { P('p11-h3o').load(); } },
      'p22-bl': { tabs: [['nh3', 'NH₃ + H₂O'], ['hf', 'HF + H₂O']], load(tab) { P('p11-bl').load(tab); } },
      'p22-conj': {
        tabs: [['hf', 'HF + H₂O'], ['nh3', 'NH₃ + H₂O'], ['more', 'More pairs']],
        load(tab) {
          if (tab === 'more') { morePairs(); return; }
          const E = CONJ[tab], a = K.transferScene(tab);
          K.steps([
            { state: 0, eqn: pairEq(E.sp, E.arrow, 0) },
            { state: 1 },
            { state: 1, tags: true, eqn: pairEq(E.sp, E.arrow, 1) },
            { state: 1, tags: true, eqn: pairEq(E.sp, E.arrow, 2) }
          ], a, { reserve: true });
        }
      },
      'p22-turn-conj': {
        tabs: [['match', 'Match the pairs'], ['name', 'Name the conjugate']],
        load(tab) { if (tab === 'match') P('p11-conj').load(); else ucards(CONJ_CARDS, 2); }
      },
      'p22-strong': {
        tabs: [['which', 'Strong and weak'], ['conc', 'Strong or concentrated?'], ['six', 'The strong acids']],
        load(tab) { if (tab === 'which') strongWindows(); else if (tab === 'conc') strongConc(); else strongSix(); }
      },
      'p22-risk': { load: risk },
      'p22-turn-strong': {
        tabs: [['which', 'Which is strong?'], ['conc', 'Strong or concentrated?'], ['risk', 'Risk']],
        load(tab) { if (tab === 'risk') ucards(RISK_CARDS, 2); else P('p11-strong').load(tab); }
      },
      'p22-glass': { load() { P('p13-glass').load(); } },
      'p22-titrate': { load() { P('p13-equiv').load(); } },
      'p22-calc': { tabs: [['hcl', 'HCl (1 : 1)'], ['h2so4', 'H₂SO₄ (1 : 2)']], load: titCalc },
      'p22-turn-titr': {
        tabs: [['calc', 'Calculations'], ['error', 'Sources of error']],
        load(tab) { if (tab === 'error') P('p13-error').load(); else { practice(PRAC_TIT); K.cur().pracTit = PRAC_TIT; } }   // dev: dev/guide5-test.js
      }
    };
  };
})();
