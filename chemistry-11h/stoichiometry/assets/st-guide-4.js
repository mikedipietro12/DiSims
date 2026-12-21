/* Guide 4 stage sections (solubility-net-ionic.html): Part 2.1 Solubility and Net Ionic Equations. Loads before
   ap-chemistry-12/acids-bases/assets/ab-guide.js, which calls window.AbGuideMore(kit) and adds these to its sections
   (the same controller as Guides 1 to 3). Shared pieces come from StKit (assets/st-kit.js); scenes from StDraw4.
   Visual primary: no sentences on the stage. Solubility follows the Data Booklet, page 4 (docs/reference/
   chem12-data-booklet.md). Gravimetric calculations are unit analysis, the mole ratio blue. Practice problems are our own.
   Practice (.practice-beat) is shown in presentation view too (teacher, 2026-12-02). */
(function () {
  'use strict';
  const CH = window.StChem, D4 = window.StDraw4;
  window.AbGuideMore = function (K) {
    const { U, el, left, right, footL } = K;
    const S = window.StKit(K);
    const { h, M, x, fr, scene, steps, cards, opt, qty, molFrac, volFrac, concFrac, blue, fmtH, calc, practice } = S;
    const chain = U.chain;

    // Unicode chemistry → HTML: H₂O → H<sub>2</sub>O, Pb²⁺ → Pb<sup>2+</sup>. [spectator] → struck through (x) or marked
    const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−' };
    const u2h = s => String(s).replace(/[₀-₉]+/g, m => '<sub>' + [...m].map(c => SUB.indexOf(c)).join('') + '</sub>')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, m => '<sup>' + [...m].map(c => SUP[c]).join('') + '</sup>');
    const eqS = s => u2h(s).replace(/\[(.*?)\]/g, (m, t) => x(t));                                   // spectators struck
    const eqM = s => u2h(s).replace(/\[(.*?)\]/g, (m, t) => '<span class="st-spec">' + t + '</span>');   // spectators marked
    const eqP = s => u2h(s).replace(/\[(.*?)\]/g, '$1');                                              // plain
    const ans = (v, sig, unit) => ' = <b>' + fmtH(v, sig) + ' ' + unit + '</b>';
    const plain = (v, sig, unit) => ' = ' + fmtH(v, sig) + ' ' + unit;
    const L = n => Array.from({ length: n }, (_, i) => ({ state: i + 1 }));

    // ---------- the solubility table, one row at a time (Data Booklet, page 4) ----------
    // row: the anion's row; sol / low: what is in each column; at: [column, index] of the cation's place in it ('all
    // others' gets the cation added beside it)
    const LOOK = {
      pbi2: { f: 'PbI₂', cat: 'Pb²⁺', an: 'I⁻', row: 'Chloride Cl⁻, bromide Br⁻, iodide I⁻', sol: ['all others'], low: ['Ag⁺', 'Pb²⁺', 'Cu⁺'], at: ['low', 1] },
      cuso4: { f: 'CuSO₄', cat: 'Cu²⁺', an: 'SO₄²⁻', row: 'Sulphate SO₄²⁻', sol: ['all others'], low: ['Ag⁺', 'Ca²⁺', 'Sr²⁺', 'Ba²⁺', 'Pb²⁺'], at: ['sol', 0] },
      mgoh: { f: 'Mg(OH)₂', cat: 'Mg²⁺', an: 'OH⁻', row: 'Hydroxide OH⁻', sol: ['alkali ions', 'H⁺', 'NH₄⁺', 'Sr²⁺'], low: ['all others'], at: ['low', 0] },
      nh4: { f: '(NH₄)₂CO₃', cat: 'NH₄⁺', an: 'CO₃²⁻', row: 'Phosphate PO₄³⁻, carbonate CO₃²⁻, sulphite SO₃²⁻', sol: ['alkali ions', 'H⁺', 'NH₄⁺'], low: ['all others'], at: ['sol', 2] }
    };
    function lookup(key) {
      const R = LOOK[key], low = R.at[0] === 'low';
      const box = el('div', 'st-look');
      const cell = (col, list) => list.map((s, i) => {
        const hit = R.at[0] === col && R.at[1] === i, other = s === 'all others';
        return '<span class="st-look-tok' + (hit ? ' is-hit' : '') + '">' + u2h(s) + (hit && other ? ' <span class="st-look-chip">' + u2h(R.cat) + '</span>' : '') + '</span>';
      }).join('<span class="st-look-sep">, </span>');
      box.innerHTML =
        '<div class="st-look-f">' + u2h(R.f) + '</div>' +
        '<div class="st-look-ions st-look-step" data-s="1"><span class="st-look-ion is-cat">' + u2h(R.cat) + '</span><span class="st-look-plus">+</span><span class="st-look-ion is-an' + (R.an === 'OH⁻' ? ' is-oh' : '') + '">' + u2h(R.an) + '</span></div>' +
        '<table class="st-look-table st-look-step is-on" data-s="0"><thead><tr><th scope="col">Negative ions (anions)</th><th scope="col">Soluble with</th><th scope="col">Low solubility with</th></tr></thead>' +
        '<tbody><tr><th scope="row">' + u2h(R.row) + '</th><td data-c="sol">' + cell('sol', R.sol) + '</td><td data-c="low">' + cell('low', R.low) + '</td></tr></tbody></table>' +
        '<div class="st-look-verdict st-look-step ' + (low ? 'is-low' : 'is-sol') + '" data-s="3">' + (low ? 'Low solubility' : 'Soluble') + '<span class="st-look-arrow">→</span>' + u2h(R.f) + (low ? '(s)' : '(aq)') + '</div>';
      left.appendChild(box);
      // the formula and its row of the table are there from the start (no slide starts blank, teacher 2026-12-16):
      // Next step splits it into ions, then finds the ion in the row, then gives the answer
      S.stepper(L(3), i => {
        const n = i + 1;
        box.querySelectorAll('.st-look-step').forEach(e => e.classList.toggle('is-on', +e.dataset.s <= n));
        box.classList.toggle('is-found', n >= 2);
      });
    }

    // ---------- practice: soluble or low solubility? (cards) ----------
    const SL = ['Soluble', 'Low solubility'];
    const RULES = [
      ['AgCl', 1, 'Cl⁻ has low solubility with Ag⁺, Pb²⁺ and Cu⁺.'],
      ['Na₃PO₄', 0, 'Na⁺ is an alkali ion: soluble with every anion.'],
      ['BaSO₄', 1, 'SO₄²⁻ has low solubility with Ag⁺, Ca²⁺, Sr²⁺, Ba²⁺ and Pb²⁺.'],
      ['Ca(NO₃)₂', 0, 'NO₃⁻ is soluble with every cation.'],
      ['CaCO₃', 1, 'CO₃²⁻ is soluble only with alkali ions, H⁺ and NH₄⁺. Ca²⁺ is one of “all others”.'],
      ['Sr(OH)₂', 0, 'OH⁻ is soluble with alkali ions, H⁺, NH₄⁺ and Sr²⁺. Sr²⁺ is on the list.'],
      ['PbBr₂', 1, 'Br⁻ is in the same row as Cl⁻ and I⁻: low solubility with Ag⁺, Pb²⁺ and Cu⁺.'],
      ['FeCl₃', 0, 'Fe³⁺ is one of “all others” in the Cl⁻ row: soluble.'],
      ['ZnS', 1, 'S²⁻ is soluble with alkali ions, H⁺, NH₄⁺, Be²⁺, Mg²⁺, Ca²⁺, Sr²⁺ and Ba²⁺. Zn²⁺ is one of “all others”.'],
      ['(NH₄)₃PO₄', 0, 'NH₄⁺ is soluble with every anion.'],
      ['Cu(OH)₂', 1, 'Cu²⁺ is one of “all others” in the OH⁻ row: low solubility.'],
      ['MgSO₄', 0, 'Mg²⁺ is not on the SO₄²⁻ low solubility list, so it is one of “all others”: soluble.'],
      ['CaS', 0, 'S²⁻ is soluble with Ca²⁺. Compare CaCO₃, which has low solubility.'],
      ['Ag₂SO₄', 1, 'Ag⁺ is on the SO₄²⁻ low solubility list.']
    ];

    // ---------- practice: will a solid form, and the net ionic equation (our own reactant pairs) ----------
    // a: the possible solids and the right one · ions: the four ions, spect: the spectators · net: three equations, the
    // right one · work: molecular, complete ionic ([spectators] struck), net ionic
    const NIE_PRAC = [
      { lead: 'We mix Ba(NO₃)₂(aq) and Na₂SO₄(aq).', a: ['BaSO₄', 'NaNO₃', 'No solid'], ai: 0,
        aWhy: 'SO₄²⁻ has low solubility with Ba²⁺. NaNO₃ is soluble: NO₃⁻ is soluble with every cation.',
        ions: ['Ba²⁺', 'NO₃⁻', 'Na⁺', 'SO₄²⁻'], spect: ['NO₃⁻', 'Na⁺'],
        net: ['Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)', 'Na⁺(aq) + NO₃⁻(aq) → NaNO₃(s)', 'Ba²⁺(aq) + 2 NO₃⁻(aq) → Ba(NO₃)₂(s)'], ni: 0,
        work: ['Ba(NO₃)₂(aq) + Na₂SO₄(aq) → BaSO₄(s) + 2 NaNO₃(aq)',
          'Ba²⁺(aq) + [2 NO₃⁻(aq)] + [2 Na⁺(aq)] + SO₄²⁻(aq) → BaSO₄(s) + [2 Na⁺(aq)] + [2 NO₃⁻(aq)]',
          'Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)'] },
      { lead: 'We mix CuCl₂(aq) and NaOH(aq).', a: ['Cu(OH)₂', 'NaCl', 'No solid'], ai: 0,
        aWhy: 'OH⁻ is soluble only with alkali ions, H⁺, NH₄⁺ and Sr²⁺, so Cu(OH)₂ is a solid. NaCl is soluble.',
        ions: ['Cu²⁺', 'Cl⁻', 'Na⁺', 'OH⁻'], spect: ['Cl⁻', 'Na⁺'],
        net: ['Cu²⁺(aq) + OH⁻(aq) → Cu(OH)₂(s)', 'Cu²⁺(aq) + 2 OH⁻(aq) → Cu(OH)₂(s)', 'Na⁺(aq) + Cl⁻(aq) → NaCl(s)'], ni: 1,
        work: ['CuCl₂(aq) + 2 NaOH(aq) → Cu(OH)₂(s) + 2 NaCl(aq)',
          'Cu²⁺(aq) + [2 Cl⁻(aq)] + [2 Na⁺(aq)] + 2 OH⁻(aq) → Cu(OH)₂(s) + [2 Na⁺(aq)] + [2 Cl⁻(aq)]',
          'Cu²⁺(aq) + 2 OH⁻(aq) → Cu(OH)₂(s)'] },
      { lead: 'We mix KCl(aq) and NaNO₃(aq).', a: ['KNO₃', 'NaCl', 'No solid'], ai: 2,
        aWhy: 'K⁺ and Na⁺ are alkali ions, so both possible products are soluble.',
        ions: ['K⁺', 'Cl⁻', 'Na⁺', 'NO₃⁻'], spect: ['K⁺', 'Cl⁻', 'Na⁺', 'NO₃⁻'],
        net: ['K⁺(aq) + NO₃⁻(aq) → KNO₃(s)', 'Na⁺(aq) + Cl⁻(aq) → NaCl(s)', 'No net ionic equation: no reaction'], ni: 2,
        work: ['KCl(aq) + NaNO₃(aq) → KNO₃(aq) + NaCl(aq)',
          '[K⁺(aq)] + [Cl⁻(aq)] + [Na⁺(aq)] + [NO₃⁻(aq)] → [K⁺(aq)] + [NO₃⁻(aq)] + [Na⁺(aq)] + [Cl⁻(aq)]',
          'No reaction: every ion is a spectator.'] },
      { lead: 'We mix Pb(NO₃)₂(aq) and NaCl(aq).', a: ['PbCl₂', 'NaNO₃', 'No solid'], ai: 0,
        aWhy: 'Cl⁻ has low solubility with Ag⁺, Pb²⁺ and Cu⁺.',
        ions: ['Pb²⁺', 'NO₃⁻', 'Na⁺', 'Cl⁻'], spect: ['NO₃⁻', 'Na⁺'],
        net: ['Pb²⁺(aq) + Cl⁻(aq) → PbCl(s)', 'Pb²⁺(aq) + 2 Cl⁻(aq) → PbCl₂(s)', 'Pb²⁺(aq) + Cl₂(aq) → PbCl₂(s)'], ni: 1,
        work: ['Pb(NO₃)₂(aq) + 2 NaCl(aq) → PbCl₂(s) + 2 NaNO₃(aq)',
          'Pb²⁺(aq) + [2 NO₃⁻(aq)] + [2 Na⁺(aq)] + 2 Cl⁻(aq) → PbCl₂(s) + [2 Na⁺(aq)] + [2 NO₃⁻(aq)]',
          'Pb²⁺(aq) + 2 Cl⁻(aq) → PbCl₂(s)'] },
      { lead: 'We mix K₂CO₃(aq) and MgCl₂(aq).', a: ['MgCO₃', 'KCl', 'No solid'], ai: 0,
        aWhy: 'CO₃²⁻ is soluble only with alkali ions, H⁺ and NH₄⁺, so MgCO₃ is a solid. KCl is soluble.',
        ions: ['K⁺', 'CO₃²⁻', 'Mg²⁺', 'Cl⁻'], spect: ['K⁺', 'Cl⁻'],
        net: ['K⁺(aq) + Cl⁻(aq) → KCl(s)', 'Mg²⁺(aq) + 2 Cl⁻(aq) → MgCl₂(s)', 'Mg²⁺(aq) + CO₃²⁻(aq) → MgCO₃(s)'], ni: 2,
        work: ['K₂CO₃(aq) + MgCl₂(aq) → MgCO₃(s) + 2 KCl(aq)',
          '[2 K⁺(aq)] + CO₃²⁻(aq) + Mg²⁺(aq) + [2 Cl⁻(aq)] → MgCO₃(s) + [2 K⁺(aq)] + [2 Cl⁻(aq)]',
          'Mg²⁺(aq) + CO₃²⁻(aq) → MgCO₃(s)'] },
      { lead: 'A tough one. We mix Na₃PO₄(aq) and AgNO₃(aq).', a: ['Ag₃PO₄', 'NaNO₃', 'No solid'], ai: 0,
        aWhy: 'PO₄³⁻ is soluble only with alkali ions, H⁺ and NH₄⁺, so Ag₃PO₄ is a solid. Three Ag⁺ balance the 3− charge.',
        ions: ['Na⁺', 'PO₄³⁻', 'Ag⁺', 'NO₃⁻'], spect: ['Na⁺', 'NO₃⁻'],
        net: ['Ag⁺(aq) + PO₄³⁻(aq) → AgPO₄(s)', '3 Ag⁺(aq) + PO₄³⁻(aq) → Ag₃PO₄(s)', 'Ag₃⁺(aq) + PO₄³⁻(aq) → Ag₃PO₄(s)'], ni: 1,
        work: ['Na₃PO₄(aq) + 3 AgNO₃(aq) → Ag₃PO₄(s) + 3 NaNO₃(aq)',
          '[3 Na⁺(aq)] + PO₄³⁻(aq) + 3 Ag⁺(aq) + [3 NO₃⁻(aq)] → Ag₃PO₄(s) + [3 Na⁺(aq)] + [3 NO₃⁻(aq)]',
          '3 Ag⁺(aq) + PO₄³⁻(aq) → Ag₃PO₄(s)'] }
    ];
    const say = (box, sayEl, ok, msg) => {
      box.classList.remove('is-right', 'is-wrong'); box.classList.add(ok ? 'is-right' : 'is-wrong');
      sayEl.innerHTML = (ok ? '<b>✓ Correct.</b> ' : '<b>✗ Not quite.</b> ') + msg;
    };
    // a choice that checks itself (one answer)
    function pick(lab, q, labels, right, why, hint) {
      const box = el('div', 'st-item st-pick');
      box.appendChild(el('p', 'st-item-q', lab + ' ' + q));
      const row = el('div', 'st-item-row'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', lab + ' ' + q.replace(/<[^>]+>/g, ''));
      const s = el('p', 'st-say'); s.setAttribute('aria-live', 'polite');
      labels.forEach((l, k) => {
        const b = el('button', 'btn btn-sm st-pick-opt', l); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => {
          row.querySelectorAll('.st-pick-opt').forEach(o => o.setAttribute('aria-pressed', o === b ? 'true' : 'false'));
          say(box, s, k === right, k === right ? why : hint);
        });
        row.appendChild(b);
      });
      box.append(row, s);
      return box;
    }
    // the spectator ions: pick every one, then Check
    function spectators(lab, P) {
      const box = el('div', 'st-item st-pick');
      box.appendChild(el('p', 'st-item-q', lab + ' Which ions are spectators? Choose every one.'));
      const row = el('div', 'st-item-row'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', lab + ' Which ions are spectators?');
      const s = el('p', 'st-say'); s.setAttribute('aria-live', 'polite');
      const btns = P.ions.map(ion => {
        const b = el('button', 'btn btn-sm st-pick-opt st-ion-opt', u2h(ion)); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); box.classList.remove('is-right', 'is-wrong'); s.innerHTML = ''; });
        row.appendChild(b); return b;
      });
      const bc = el('button', 'btn btn-sm primary', 'Check'); bc.type = 'button'; row.appendChild(bc);
      bc.addEventListener('click', () => {
        const got = P.ions.filter((_, k) => btns[k].getAttribute('aria-pressed') === 'true');
        const ok = got.length === P.spect.length && got.every(i => P.spect.indexOf(i) >= 0);
        const all = P.spect.length === P.ions.length;
        say(box, s, ok, ok ? (all ? 'No solid forms, so every ion is (aq) before and after: all four are spectators.' : u2h(P.spect.join(' and ')) + ' are (aq) on both sides of the equation.')
          : 'A spectator ion is (aq) on both sides: it is in the water before the reaction and still in the water after.');
      });
      box.append(row, s);
      return box;
    }
    function niePractice(list) {
      const host = el('div', 'st-prac'); right.appendChild(host);
      list.forEach((P, n) => {
        const grp = el('div', 'st-group');
        grp.appendChild(el('p', 'st-lead', (n + 1) + '. ' + u2h(P.lead)));
        grp.appendChild(pick('(a)', 'Which solid forms?', P.a.map(u2h), P.ai, u2h(P.aWhy), 'Swap the partners, then look up each new pair in the solubility table.'));
        grp.appendChild(spectators('(b)', P));
        grp.appendChild(pick('(c)', 'Which is the net ionic equation?', P.net.map(u2h), P.ni,
          P.ai === 2 ? 'With no solid, every ion is a spectator, so there is no net ionic equation.' : 'Only the ions that form the solid are left, and the charges balance.',
          'Cross out the spectators. Check that the formula of the solid is right and that the charges balance.'));
        // the three equations, one line at a time
        const work = el('div', 'st-work ab-calc'); work.hidden = true;
        const lines = ['<b>Molecular:</b> ' + eqP(P.work[0]), '<b>Complete ionic:</b> ' + eqS(P.work[1]), '<b>Net ionic:</b> ' + eqP(P.work[2])];
        const b = el('button', 'btn btn-sm st-show', 'Show the equations'); b.type = 'button';
        let k = 0;
        b.addEventListener('click', () => {
          work.hidden = false; k++;
          work.innerHTML = lines.slice(0, k).map(l => '<div class="ab-calc-line">' + l + '</div>').join('');
          if (k >= lines.length) b.hidden = true; else b.textContent = 'Next line';
        });
        const row = el('div', 'st-item-row st-show-row'); row.appendChild(b);
        grp.append(row, work);
        host.appendChild(grp);
      });
    }

    // ---------- worked: gravimetric analysis (seawater) ----------
    const SEA = { g: 1.96, mL: 25.00 }; SEA.mol = SEA.g / M('AgCl'); SEA.c = SEA.mol / (SEA.mL / 1000);
    // ---------- practice: gravimetric analysis (our own) ----------
    const ratio = (n1, f1, n2, f2, cancelTop) => blue(fr(qty(n1, 'mol', f1, cancelTop), qty(n2, 'mol', f2, true)));
    const molI = (ion, mass, cancelTop, cancelBottom) => fr(qty(mass, 'g', ion, cancelTop), qty(1, 'mol', ion, cancelBottom));   // the molar mass of an ion
    const PRAC_GRAV = [
      { q: 'We add excess Na<sub>2</sub>SO<sub>4</sub> to 50.0 mL of a solution of Ba<sup>2+</sup>. The dry BaSO<sub>4</sub> has a mass of 0.583 g. What is the concentration of Ba<sup>2+</sup>?<br><span class="st-eq">Ba<sup>2+</sup>(aq) + SO<sub>4</sub><sup>2−</sup>(aq) → BaSO<sub>4</sub>(s)</span>',
        unit: 'mol/L', answer: 0.583 / M('BaSO4') / 0.0500, sig: 3,
        hint: 'g BaSO₄ per mL → per L → mol BaSO₄ per L (the molar mass) → mol Ba²⁺ per L (the mole ratio).',
        work: [chain(fr(qty('0.583', 'g', 'BaSO4', true), qty('50.0', 'mL', null, true)), volFrac(false, true, false), molFrac('BaSO4', false, true, true), ratio(1, 'Ba²⁺', 1, 'BaSO4')) +
          ' = ' + fr(fmtH(0.583 / M('BaSO4') / 0.05, 3) + ' mol Ba²⁺', '1 L') + plain(0.583 / M('BaSO4') / 0.05, 3, 'M Ba²⁺')] },
      { q: 'Water from near an old mine is tested for lead. We add excess KI to 250.0 mL of the water and collect 0.0461 g of dry PbI<sub>2</sub>. What mass of Pb<sup>2+</sup> was in the sample?<br><span class="st-eq">Pb<sup>2+</sup>(aq) + 2 I<sup>−</sup>(aq) → PbI<sub>2</sub>(s)</span>',
        unit: 'g Pb<sup>2+</sup>', answer: 0.0461 / M('PbI2') * M('Pb'), sig: 3,
        hint: 'g PbI₂ → mol PbI₂ (the molar mass) → mol Pb²⁺ (the mole ratio) → g Pb²⁺ (207.2 g/mol, the same as Pb).',
        work: [chain(qty('0.0461', 'g', 'PbI2', true), molFrac('PbI2', false, true, true), ratio(1, 'Pb²⁺', 1, 'PbI2', true), molI('Pb²⁺', '207.2', false, true)) + plain(0.0461 / M('PbI2') * M('Pb'), 3, 'g Pb²⁺')] },
      { q: 'We add excess AgNO<sub>3</sub> to 20.0 mL of a CaCl<sub>2</sub> solution and collect 0.574 g of dry AgCl. What is the concentration of the CaCl<sub>2</sub>?<br><span class="st-eq">CaCl<sub>2</sub>(aq) + 2 AgNO<sub>3</sub>(aq) → 2 AgCl(s) + Ca(NO<sub>3</sub>)<sub>2</sub>(aq)</span>',
        unit: 'mol/L', answer: 0.574 / M('AgCl') / 2 / 0.0200, sig: 3,
        hint: 'Watch the mole ratio: each CaCl₂ gives 2 AgCl.',
        work: [chain(fr(qty('0.574', 'g', 'AgCl', true), qty('20.0', 'mL', null, true)), volFrac(false, true, false), molFrac('AgCl', false, true, true), ratio(1, 'CaCl2', 2, 'AgCl')) +
          ' = ' + fr(fmtH(0.574 / M('AgCl') / 2 / 0.02, 3) + ' mol ' + h('CaCl2'), '1 L') + plain(0.574 / M('AgCl') / 2 / 0.02, 3, 'M ' + h('CaCl2'))] },
      { q: 'We mix 25.0 mL of 0.150 M Pb(NO<sub>3</sub>)<sub>2</sub> with excess KI. What mass of PbI<sub>2</sub> should we collect?<br><span class="st-eq">Pb(NO<sub>3</sub>)<sub>2</sub>(aq) + 2 KI(aq) → PbI<sub>2</sub>(s) + 2 KNO<sub>3</sub>(aq)</span>',
        unit: 'g PbI<sub>2</sub>', answer: 0.0250 * 0.150 * M('PbI2'), sig: 3,
        hint: 'mL → L → mol Pb(NO₃)₂ (the concentration) → mol PbI₂ (the mole ratio) → g PbI₂.',
        work: [chain(qty('25.0', 'mL', null, true), volFrac(true, true, true), concFrac('0.150', 'Pb(NO3)2', true, true, true), ratio(1, 'PbI2', 1, 'Pb(NO3)2', true), molFrac('PbI2', true, false, true)) + plain(0.0250 * 0.150 * M('PbI2'), 3, 'g ' + h('PbI2'))] }
    ];

    return {
      'p21-precip': {
        load() {
          const a = scene(392, D4.precip, 'A beaker of colourless lead(II) nitrate solution, with a dropper of colourless potassium iodide solution above it. ' +
            'Where each drop lands, a bright yellow cloud forms and sinks, until the whole liquid is cloudy yellow. Then the yellow solid, PbI₂, settles to the bottom, under a clear liquid of KNO₃(aq).', 2.4);
          const full = 'Pb(NO₃)₂(aq) + 2 KI(aq) → PbI₂(s) + 2 KNO₃(aq)';
          steps([
            { state: 0, eqn: u2h('Pb(NO₃)₂(aq) + KI(aq)') },
            { state: 1, eqn: u2h(full) },
            { state: 2, eqn: u2h(full).replace('PbI<sub>2</sub>(s)', '<b class="st-hl">PbI<sub>2</sub>(s)</b>') }
          ], a);
        }
      },
      'p21-why': {
        tabs: [['solid', 'Pb(NO₃)₂ + KI'], ['none', 'NaCl + KNO₃']],
        load(tab) {
          const solid = tab === 'solid';
          const a = scene(400, (g, W, H, f, t) => D4.tank(g, W, H, tab, f, t), solid
            ? 'Two solutions as ions, with a glass divider between them: Pb²⁺ and NO₃⁻ on the left, K⁺ and I⁻ on the right. The divider lifts and the ions mix. ' +
              'When a Pb²⁺ meets an I⁻ they stay together; once a Pb²⁺ holds two I⁻, the group joins a pale yellow solid of PbI₂ on the bottom. The K⁺ and NO₃⁻ ions keep moving through the water.'
            : 'Two solutions as ions, with a glass divider between them: Na⁺ and Cl⁻ on the left, K⁺ and NO₃⁻ on the right. The divider lifts and the ions mix. ' +
              'Ions bump into each other and move apart again. Nothing stays together and no solid forms.', 1.4);
          steps(solid
            ? [{ state: 0, eqn: u2h('Pb(NO₃)₂(aq) + 2 KI(aq)') }, { state: 1, eqn: u2h('Pb(NO₃)₂(aq) + 2 KI(aq) → PbI₂(s) + 2 KNO₃(aq)') }]
            : [{ state: 0, eqn: u2h('NaCl(aq) + KNO₃(aq)') }, { state: 1, eqn: u2h('NaCl(aq) + KNO₃(aq) → no reaction') }], a);
        }
      },
      'p21-plate': {
        tabs: [['sol', 'Our solutions'], ['plate', 'The results']],
        load(tab) {
          if (tab === 'sol') {   // before the lab: the solutions we will test, no results
            const sol = D4.BOTTLES.map(r => r.map(b => b[0] + ' ' + b[1] + ' (' + b[2] + ')').join(', '));
            K.canvas(500, (g, W, H) => D4.bottles(g, W, H), null,
              'Plastic dropper bottles of the solutions for the spot plate, each 0.1 mol/L. Top shelf: ' + sol[0] + '. Bottom shelf: ' + sol[1] +
              '. Every solution is clear and colourless except copper(II) nitrate, which is blue.');
            return;
          }
          const st = { clicks: {} };
          let now = 0, hover = false;
          const a = K.anim(); K.cur().anim = a;
          // a click on a well mixes it (its own listener below); a click anywhere else settles the picture
          const c = K.canvas(474, (g, W, H, t, dt) => { now = t; K.stepAnim(a, dt * 0.8); D4.plate(g, W, H, a.f, t, st); }, null,
            'A spot plate: five anions down the side (NO₃⁻, Cl⁻, SO₄²⁻, OH⁻, CO₃²⁻) and six cations across the top (Na⁺, Mg²⁺, Ca²⁺, Cu²⁺, Ag⁺, Pb²⁺). ' +
            'Click a well to mix that pair, or use Next step to mix them all and then show the patterns.');
          const out = el('p', 'st-plate-say'); out.setAttribute('aria-live', 'polite'); left.appendChild(out);
          const at = e => { const r = c.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.w, (e.clientY - r.top) / r.height * c.h]; };
          c.cv.addEventListener('click', e => {
            const w = D4.plateHit(...at(e));
            if (!w) return;
            if (st.clicks[w.an + '|' + w.cat] == null) st.clicks[w.an + '|' + w.cat] = now;
            const sp = window.AbDraw.SPECIES;
            out.innerHTML = u2h(sp[w.cat].label + ' + ' + sp[w.an].label) + ': ' + D4.plateResult(w.an, w.cat);
          });
          c.cv.addEventListener('pointermove', e => { const on = !!D4.plateHit(...at(e)); if (on !== hover) { hover = on; c.cv.style.cursor = on ? 'pointer' : 'default'; } });
          const rule = (an, list) => u2h(an) + ': low solubility with ' + u2h(list);
          const lines = [
            { state: 1 },
            { state: 2, eqn: u2h('NO₃⁻ and Na⁺: soluble with all') },
            { state: 3, eqn: rule('Cl⁻', 'Ag⁺, Pb²⁺') },
            { state: 4, eqn: rule('SO₄²⁻', 'Ca²⁺, Ag⁺, Pb²⁺') },
            { state: 5, eqn: rule('OH⁻ and CO₃²⁻', 'all except Na⁺') }
          ];
          const cur = K.cur(); cur.lines = lines;   // reserve: the picture keeps its size as the rules appear
          cur.steps = K.UI.stepper(right, lines, { bar: K.footR, reserve: true, onStep: i => { a.target = i < 0 ? 0 : i + 1; } });
          const again = el('button', 'btn btn-sm st-plate-clear', 'Clear the plate'); again.type = 'button';
          again.addEventListener('click', () => { st.clicks = {}; out.innerHTML = ''; K.cur().steps.reset(); a.f = 0; });
          footL.appendChild(again);
          K.cur().plate = st;   // dev: dev/guide4-test.js
        }
      },
      'p21-rules': {
        tabs: [['pbi2', 'PbI₂'], ['cuso4', 'CuSO₄'], ['mgoh', 'Mg(OH)₂'], ['nh4', '(NH₄)₂CO₃']],
        load(tab) { lookup(tab); }
      },
      'p21-turn-rules': {
        load() { cards(RULES.map(([f, k, why]) => [u2h(f), opt(SL, k), why]), 2); }
      },
      'p21-predict': {
        tabs: [['agcl', 'AgNO₃ + NaCl'], ['caco3', 'CaCl₂ + Na₂CO₃'], ['none', 'Cu(NO₃)₂ + Na₂SO₄']],
        load(tab) {
          const R = { agcl: ['AgNO₃(aq) + NaCl(aq)', 'AgCl', 'NaNO₃', '(s)', '(aq)'], caco3: ['CaCl₂(aq) + Na₂CO₃(aq)', 'CaCO₃', '2 NaCl', '(s)', '(aq)'],
            none: ['Cu(NO₃)₂(aq) + Na₂SO₄(aq)', 'CuSO₄', '2 NaNO₃', '(aq)', '(aq)'] }[tab];
          const aria = {
            agcl: 'Two solutions as ions: Ag⁺ and NO₃⁻ on the left, Na⁺ and Cl⁻ on the right. The anions trade places, so the new pairs are AgCl on the left and NaNO₃ on the right. AgCl has low solubility: its ions pack together into a white solid. NaNO₃ is soluble: its ions stay apart in the water.',
            caco3: 'Two solutions as ions: Ca²⁺ and two Cl⁻ on the left, two Na⁺ and CO₃²⁻ on the right. The anions trade places, so the new pairs are CaCO₃ on the left and two NaCl on the right. CaCO₃ has low solubility: its ions pack together into a white solid. NaCl is soluble: its ions stay apart in the water.',
            none: 'Two solutions as ions: Cu²⁺ and two NO₃⁻ on the left, two Na⁺ and SO₄²⁻ on the right. The anions trade places, so the new pairs are CuSO₄ on the left and two NaNO₃ on the right. Both are soluble, so every ion stays apart in the water and no solid forms.'
          }[tab];
          const a = scene(300, (g, W, H, f, t) => D4.swap(g, W, H, tab, f, t), aria, 1.3);
          const lines = [
            { state: 0, eqn: u2h(R[0] + ' → ?') },
            { state: 1, eqn: u2h(R[0] + ' → ' + R[1] + ' + ' + R[2]) },
            { state: 2, eqn: u2h(R[0] + ' → ' + R[1] + R[3] + ' + ' + R[2] + R[4]) }
          ];
          if (tab === 'none') lines.push({ state: 2, eqn: u2h(R[0] + ' → no reaction') });
          steps(lines, a);
        }
      },
      'p21-nie': {
        tabs: [['pbi2', 'Pb(NO₃)₂ + KI'], ['caco3', 'CaCl₂ + Na₂CO₃']],
        load(tab) {
          const E = {
            pbi2: ['Pb(NO₃)₂(aq) + 2 KI(aq) → PbI₂(s) + 2 KNO₃(aq)',
              'Pb²⁺(aq) + [2 NO₃⁻(aq)] + [2 K⁺(aq)] + 2 I⁻(aq) → PbI₂(s) + [2 K⁺(aq)] + [2 NO₃⁻(aq)]',
              'Pb²⁺(aq) + 2 I⁻(aq) → PbI₂(s)'],
            caco3: ['CaCl₂(aq) + Na₂CO₃(aq) → CaCO₃(s) + 2 NaCl(aq)',
              'Ca²⁺(aq) + [2 Cl⁻(aq)] + [2 Na⁺(aq)] + CO₃²⁻(aq) → CaCO₃(s) + [2 Na⁺(aq)] + [2 Cl⁻(aq)]',
              'Ca²⁺(aq) + CO₃²⁻(aq) → CaCO₃(s)']
          }[tab];
          const a = scene(236, (g, W, H, f, t) => D4.nie(g, W, H, tab, f, t), tab === 'pbi2'
            ? 'The reaction drawn as particles. Molecular: one Pb(NO₃)₂ and two KI make one PbI₂ and two KNO₃, each drawn as a formula unit. Complete ionic: the dissolved compounds come apart into Pb²⁺, NO₃⁻, K⁺ and I⁻ ions, while PbI₂ stays a solid. The K⁺ and NO₃⁻ ions are the same on both sides and are struck through. Net ionic: they are removed, leaving Pb²⁺ and two I⁻ forming PbI₂(s).'
            : 'The reaction drawn as particles. Molecular: one CaCl₂ and one Na₂CO₃ make one CaCO₃ and two NaCl, each drawn as a formula unit. Complete ionic: the dissolved compounds come apart into Ca²⁺, Cl⁻, Na⁺ and CO₃²⁻ ions, while CaCO₃ stays a solid. The Na⁺ and Cl⁻ ions are the same on both sides and are struck through. Net ionic: they are removed, leaving Ca²⁺ and CO₃²⁻ forming CaCO₃(s).', 1.3);
          const box = el('div', 'st-nie');
          box.innerHTML = [['Molecular', eqP(E[0])], ['Complete ionic', eqM(E[1])], ['Net ionic', eqP(E[2])]]
            .map(([l, e], k) => '<div class="st-nie-row" data-k="' + k + '"><span class="st-nie-lab">' + l + '</span><span class="st-nie-eq">' + e + '</span></div>').join('');
          box.setAttribute('aria-live', 'polite');
          right.appendChild(box);
          S.stepper([{ state: 0 }, { state: 1 }, { state: 2 }, { state: 3 }], i => {
            a.target = Math.max(0, i);
            box.querySelectorAll('.st-nie-row').forEach(r => r.classList.toggle('is-on', +r.dataset.k <= (i >= 3 ? 2 : Math.min(i, 1))));
            box.querySelectorAll('.st-spec').forEach(s => s.classList.toggle('ua-x', i >= 2));
          });
        }
      },
      'p21-turn-nie': { load() { niePractice(NIE_PRAC); K.cur().niePrac = NIE_PRAC; } },   // dev: dev/guide4-test.js
      'p21-qual': {
        tabs: [['cl', 'Cl⁻ first'], ['so4', 'SO₄²⁻ first']],
        load(tab) {
          const cl = tab === 'cl';
          const a = scene(460, (g, W, H, f, t) => D4.qual(g, W, H, tab, f, t), cl
            ? 'A test tube of a solution with Ag⁺ and Ba²⁺ ions. Drops of NaCl solution make a white solid, AgCl. The tube is poured through filter paper in a funnel: the AgCl stays on the paper and the clear liquid with the Ba²⁺ runs into a second test tube. Then drops of Na₂SO₄ solution make a white solid, BaSO₄, in the second tube.'
            : 'A test tube of a solution with Ag⁺ and Ba²⁺ ions. Drops of Na₂SO₄ solution make a white solid that is both Ag₂SO₄ and BaSO₄. The tube is poured through filter paper in a funnel: both solids stay on the paper together, and the liquid that runs through has neither ion.', 2.2);
          steps(cl
            ? [{ state: 1, eqn: u2h('Ag⁺(aq) + Cl⁻(aq) → AgCl(s)') }, { state: 2 }, { state: 3, eqn: u2h('Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)') }]
            : [{ state: 1, eqn: u2h('2 Ag⁺(aq) + SO₄²⁻(aq) → Ag₂SO₄(s)') + '<br>' + u2h('Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)') }, { state: 2 }], a);
        }
      },
      'p21-grav': {
        tabs: [['lab', 'The lab'], ['calc', 'The calculation']],
        load(tab) {
          if (tab === 'lab') {
            const a = scene(392, (g, W, H, f, t) => D4.grav(g, W, H, f, t, SEA.g),
              'A beaker of 25.00 mL of seawater, with a dropper of silver nitrate solution above it. The drops make a white solid, AgCl, through the seawater. ' +
              'The solid is filtered and dried, then weighed on a watch glass: the balance reads 1.96 g.', 1.8);
            steps([{ state: 1, eqn: u2h('Ag⁺(aq) + Cl⁻(aq) → AgCl(s)') }, { state: 2, eqn: '1.96 g AgCl' }], a);
            return;
          }
          // one chain, as in Guide 2's "Finding the concentration": the mass over the volume, then to moles of Cl⁻ per litre
          const given = (cg, cv) => fr(qty('1.96', 'g', 'AgCl', cg), qty('25.00', 'mL', null, cv));
          const vol = volFrac(false, true, false);
          const rat = cancelTop => blue(fr(qty(1, 'mol', 'Cl⁻', cancelTop), qty(1, 'mol', 'AgCl', true)));
          const coef = s => '<b class="st-ratio-coef is-f">' + s + '</b>';
          calc({
            q: 'We add excess AgNO<sub>3</sub> to 25.00 mL of seawater. The dry AgCl has a mass of 1.96 g. What is the concentration of Cl<sup>−</sup> in the seawater?',
            eqn: 'Ag<sup>+</sup>(aq) + ' + coef('Cl<sup>−</sup>') + '(aq) → ' + coef('AgCl') + '(s)',
            ratioStep: 3,
            lines: [
              { state: 0, eqn: given(false, false) },
              { state: 1, eqn: chain(given(false, true), vol) },
              { state: 2, eqn: chain(given(true, true), vol, molFrac('AgCl', false, false, true)) },
              { state: 3, eqn: chain(given(true, true), vol, molFrac('AgCl', false, true, true), rat(false)) },
              { state: 3, eqn: chain(given(true, true), vol, molFrac('AgCl', false, true, true), rat(false)) + ' = ' + fr(fmtH(SEA.c, 3) + ' mol Cl<sup>−</sup>', '1 L') + ans(SEA.c, 3, 'M Cl<sup>−</sup>') }
            ],
            spec: { ratio: 2, nodes: [['mass per volume', '1.96 g AgCl in 25.00 mL'], ['grams per litre', fmtH(SEA.g / 0.025, 3) + ' g AgCl in 1 L'],
              ['moles per litre', fmtH(SEA.c, 3) + ' mol AgCl in 1 L'], ['moles per litre', fmtH(SEA.c, 3) + ' M Cl⁻']],
              caps: ['1 L = 1000 mL', 'molar mass', 'mole ratio'] },
            aria: '1.96 g of AgCl from 25.00 mL of seawater is 78.4 g of AgCl per litre; the molar mass of AgCl makes that 0.547 mol AgCl per litre, and one Cl⁻ for every AgCl makes it 0.547 M Cl⁻.'
          });
        }
      },
      'p21-turn-grav': { load() { practice(PRAC_GRAV); } }
    };
  };
})();
