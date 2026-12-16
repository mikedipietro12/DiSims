/* Thermochemistry Guide stage sections (guide.html): Chemistry 11H, Unit 6. Loads before
   ap-chemistry-12/acids-bases/assets/ab-guide.js, which calls window.AbGuideMore(kit) and adds these to its sections
   (the same controller as the Unit 4 and 5 Guides). Shared pieces from StKit (stoichiometry/assets/st-kit.js); pictures
   from ThermoDraw (assets/thermo-draw.js, thermo-draw-lab.js).
   Plan: the teacher's "Thermo Plan" (DISCOVERY.md); build plan docs/designpowers/plans/2026-12-16-guide-plan.md.
   Numbers: docs/reference/thermo-data.md. c = 4.18 J/(g·°C) and 1.00 g/mL for water and dilute solutions (teacher,
   2026-12-15). Q = mcΔT is a substitution (units struck as the last check); moles, mL → g and J → kJ are unit analysis;
   then ΔH = −Q ÷ mol on its own line. One extra digit is carried in Q so the answer rounds right.
   This pass: section 1, Lab methods (Parts 6.1 to 6.5). */
(function () {
  'use strict';
  const TD = window.ThermoDraw;
  // dev hook: ?u=6 starts every picture's process 6 s in (screenshots of a scene part way through)
  const U0 = +new URLSearchParams(location.search).get('u') || 0;

  window.AbGuideMore = function (K) {
    const { U, el, left } = K;
    const S = window.StKit(K);
    const { h, x, fr, qty, molFrac, practice, opt } = S;
    const chain = U.chain;

    // ---------- a picture driven by Next step ----------
    // draw(g, W, H, k): k = { f, s, u, t } (thermo-draw.js). lines: a number of steps, or the lines themselves
    function pic(hgt, draw, aria) {
      const a = K.anim(); K.cur().anim = a;
      let last = null, t0 = 0;
      K.canvas(hgt, (g, W, H, t, dt) => {
        K.stepAnim(a, dt);
        if (a.target !== last) { last = a.target; t0 = t; }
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
    // a worked example, stacked: the problem, the picture, then the working one line at a time
    function example(o) {
      left.appendChild(el('div', 'ab-calc-q st-calc-q', nb(o.q)));   // a number never parts from its unit
      const a = pic(o.h, o.draw, o.aria);
      K.work(o.lines, a);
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
        show(330, TD.systems, 3, 'Three pots of hot soup. Open: heat leaves through the sides into the air, and steam (matter) leaves from the top. Closed: a lid keeps the steam in, but heat still leaves through the pot and the lid. Isolated: a thermos lets neither heat nor matter out.');
        S.cards([
          sysCard('A campfire', 0, 'Heat, smoke and gases all leave the fire.'),
          sysCard('A sealed bottle of cold water', 1, 'The water stays in, but heat moves through the plastic.'),
          sysCard('Hot soup in a capped thermos', 2, 'The cap keeps the soup in and the vacuum walls keep the heat in, at least for a while.')
        ], 3);
      } },
      'p1-first': {
        tabs: [['pack', 'Ice pack'], ['kettle', 'Kettle'], ['engine', 'Car engine']],
        load(tab) {
          if (tab === 'pack') show(380, TD.icePack, [{ state: 1, eqn: 'ΔE<sub>system</sub> = −ΔE<sub>surroundings</sub>' }],
            'An open hand holds a cold pack. The pack is squeezed and its crystals dissolve; heat moves from the hand into the pack, and the pack frosts over. The pack is the system, the hand is the surroundings.');
          else if (tab === 'kettle') show(380, TD.kettle, [{ state: 1, eqn: 'electrical energy → thermal energy' }],
            'A glass kettle plugged into the wall. Electrical energy comes along the cord; heat moves from the element into the water, which warms from 20 °C to 100 °C and boils. The water is the system.');
          else show(380, TD.engine, [{ state: 1, eqn: 'chemical energy → thermal energy → motion' }],
            'A car engine cylinder cut open. A spark lights the fuel and air above the piston; the burning gas pushes the piston down and turns the flywheel. Heat moves out through the cylinder walls into the coolant: most of the energy leaves as heat.');
        }
      },
      'p1-types': { load() { show(300, TD.energyTypes, 5, 'Five kinds of energy, one at a time: radiant, sunlight reaching a leaf; thermal, a hot pan on a burner; chemical, a burning match; nuclear, two small nuclei joining in the Sun with a flash; potential, water held behind a dam falling through it.'); } },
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
          { state: 1, eqn: 'Mg(s) + 2 HCl(aq) → MgCl<sub>2</sub>(aq) + H<sub>2</sub>(g)&emsp;ΔH = −466.9 kJ' },
          { state: 1, eqn: 'Mg(s) + 2 HCl(aq) → MgCl<sub>2</sub>(aq) + H<sub>2</sub>(g) + <b class="th-heat">466.9 kJ</b>' },
          { state: 2, eqn: 'NH<sub>4</sub>NO<sub>3</sub>(s) → NH<sub>4</sub><sup>+</sup>(aq) + NO<sub>3</sub><sup>−</sup>(aq)&emsp;ΔH = +25.7 kJ' },
          { state: 2, eqn: 'NH<sub>4</sub>NO<sub>3</sub>(s) + <b class="th-heat">25.7 kJ</b> → NH<sub>4</sub><sup>+</sup>(aq) + NO<sub>3</sub><sup>−</sup>(aq)' }
        ], a);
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
      'p3-types': { load() { show(320, TD.enthTypes, 5, 'Five types of enthalpy change, one at a time. Neutralization: H₃O⁺ and OH⁻ become two water molecules, −56.2 kJ/mol, heat released. Ionization of water: the reverse, +56.2 kJ/mol, heat absorbed. Fusion: an ice cube melts, +6.01 kJ/mol. Vaporization: water boils, +44.0 kJ/mol. A reaction: magnesium chloride and sodium in a crucible, −180.2 kJ, heat released.'); } },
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

      // ===== Part 6.4 =====
      'p4-same': { load() {
        show(330, TD.sameHeat, [{ state: 1, eqn: 'ΔT: water 4.78 °C · aluminium 22.3 °C · copper 51.9 °C' }],
          '100.0 g each of water, aluminium and copper on identical hot plates, each taking in 2.00 kJ of heat. The water warms from 20.0 °C to 24.8 °C, the aluminium to 42.3 °C and the copper to 71.9 °C.');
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
      's1-practice': { load() { practice(PRAC_1.map(it => Object.assign({}, it, { q: nb(it.q) })), { show: true }); } }
    };
  };
})();
