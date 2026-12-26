/* Thermochemistry Post-Learning Check-In: the tasks, from docs/CHECK-INS.md (reviewed by the teacher, 2026-12-26).
   Numbers from docs/reference/thermo-data.md; every answer is recalculated in dev/final-practice-test.js. */
(function (global) {
  'use strict';
  var ua = global.SolUI.ua, x = ua.x, fr = ua.frac, G = 'guide.html#';
  var L = {
    first: ['The First Law of Thermodynamics', G + 'p1-first'], over: ['Up and Over', G + 'p2-upover'], demo: ['Two Demo Reactions', G + 'p2-demo'],
    form: ['Standard Enthalpy of Formation', G + 'p3-formation'], same: ['Same Heat, Different ΔT', G + 'p4-same'], find: ['Find the Missing Variable', G + 'p4-find'],
    cup: ['The Coffee Cup Calorimeter', G + 'p5-cup'], bomb: ['The Bomb Calorimeter', G + 'p5-bomb'], mg: ['Magnesium and Magnesium Oxide', G + 'p5-mg'],
    hess: ['Hess’s Law on Paper', G + 'p6-paper'], lewis: ['Counting Bonds', G + 'p7-lewis'], bonds: ['Using Bond Energy', G + 'p7-bonds'],
    direct: ['The Direct Method', G + 'p8-direct'], three: ['Three Ways, One Answer', G + 'p8-compare'], sol: ['Solution Stoichiometry', '../stoichiometry/solutions-dilutions.html#p13-stoich']
  };
  var gC = 'J/(g·°C)', nb = function (s) { return '<span class="ua-step">' + s + '</span>'; };
  var svg = function (w, h, label, body) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '">' + body + '</svg>'; };
  var line = function (d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + (c || 'var(--ink)') + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
  var text = function (tx, ty, s, a, st) { return '<text x="' + tx + '" y="' + ty + '"' + (a ? ' text-anchor="' + a + '"' : '') + (st ? ' style="' + st + '"' : '') + '>' + s.replace(/[₀-₉ₐ]/g, function (c) { return '<tspan dy="5" font-size="75%">' + (c === 'ₐ' ? 'a' : '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)) + '</tspan><tspan dy="-5">​</tspan>'; }) + '</text>'; };
  var dash = function (d) { return '<path d="' + d + '" fill="none" stroke="var(--dim)" stroke-width="1.500" stroke-dasharray="4 5"/>'; };
  // a dot that travels along [data-path] on a loop; ?t=0.6 holds it part of the way (screenshots)
  var rider = function (secs) {
    return function (root) {
      var p = root.querySelector('[data-path]'), dot = root.querySelector('[data-dot]'), len = p.getTotalLength(), hold = new URLSearchParams(location.search).get('t'), t0 = null, id;
      function frame(now) {
        if (t0 === null) t0 = now;
        var u = hold !== null ? +hold : Math.min(1, ((now - t0) / 1000 % (secs + 1.5)) / secs), pt = p.getPointAtLength(len * u);
        dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); id = requestAnimationFrame(frame);
      }
      id = requestAnimationFrame(frame);
      return function () { cancelAnimationFrame(id); };
    };
  };
  var dot = '<circle data-dot r="8" fill="var(--ink)" stroke="var(--tray)" stroke-width="3"/>';
  var table = function (head, rows, cls) { return '<table class="ci-table"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r, i) { return '<tr' + (cls && cls[i] ? ' class="' + cls[i] + '"' : '') + '>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; };

  var warmer = svg(560, 200, 'A hand warmer packet of iron powder, with oxygen from the air around it', (function () {
    var o = function (cx, cy) { return '<circle cx="' + (cx - 9) + '" cy="' + cy + '" r="12" fill="#d8483b" stroke="#8f1c10" stroke-width="2.500"/><circle cx="' + (cx + 9) + '" cy="' + cy + '" r="12" fill="#d8483b" stroke="#8f1c10" stroke-width="2.500"/>'; }, s = '', i;
    for (i = 0; i < 60; i++) s += '<circle cx="' + (213 + (i * 37) % 134) + '" cy="' + (72 + (i * 23) % 76) + '" r="' + (3 + i % 3) + '" fill="#5b6474"/>';
    return '<rect x="190" y="40" width="180" height="136" rx="14" fill="#f08a2c" stroke="#a3560f" stroke-width="3"/><rect x="204" y="62" width="152" height="96" rx="8" fill="#ffe3c4" stroke="#a3560f" stroke-width="2.500"/>' + s +
      o(70, 60) + o(120, 140) + o(450, 50) + o(500, 130) + text(280, 194, 'iron powder', 'middle') + text(95, 106, 'O₂ from the air', 'middle') + text(478, 94, 'O₂ from the air', 'middle');
  })());
  var energy = { html: svg(620, 270, 'Energy diagram. Reactants at 80 kJ, the activated complex at 210 kJ and products at 30 kJ.',
      line('M90 20V240H590') + text(90, 14, 'Energy (kJ)', 'middle') + dash('M90 164H150M90 45H330M90 212H470') + text(80, 169, '80', 'end') + text(80, 50, '210', 'end') + text(80, 217, '30', 'end') +
      '<path data-path d="M130 164H200C270 164 280 45 340 45S410 212 480 212H560" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/>' + dot +
      text(165, 190, 'reactants', 'middle') + text(340, 32, 'activated complex', 'middle') + text(522, 202, 'products', 'middle')), run: rider(5) };
  var probe = { html: svg(620, 260, 'Temperature of the water against time. Flat at 20.0 °C, up to a peak of 32.0 °C, then slowly down to 31.2 °C.',
      line('M90 20V226H590') + text(90, 14, 'Temperature', 'middle') + text(590, 250, 'Time', 'end') + dash('M90 190H150M90 52H280') + text(80, 195, '20.0 °C', 'end') + text(80, 57, '32.0 °C', 'end') +
      '<path data-path d="M90 190H150C190 190 200 52 270 52C340 52 420 64 560 78" fill="none" stroke="var(--ci-heat)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' + dot + text(560, 104, '31.2 °C', 'middle')), run: rider(6) };
  var cup = '<div class="ci-eqline">Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)</div>' + svg(560, 190, 'A coffee cup calorimeter of blue copper sulfate solution with zinc in it. The probe goes from 21.0 °C to 31.2 °C.',
    '<path d="M200 38h160l-18 146H218z" fill="var(--tray)" stroke="var(--ci-glass)" stroke-width="3" stroke-linejoin="round"/><path d="M209 84h142l-11 92H220z" fill="#4d9de0"/>' +
    '<path d="M236 166l16-9 14 8 18-10 12 11 18-8 12 8v6H236z" fill="#aeb7c5" stroke="#5b6474" stroke-width="2" stroke-linejoin="round"/><path d="M246 162l8-4 8 5M290 160l6 5 8-4" stroke="#b5542a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<rect x="302" y="8" width="8" height="132" rx="4" fill="#dfe4ec" stroke="#5b6474" stroke-width="2"/><rect x="190" y="28" width="180" height="14" rx="6" fill="#f08a2c" stroke="#a3560f" stroke-width="2.500"/>' +
    text(184, 108, '50.0 mL of', 'end') + text(184, 134, '0.200 mol/L CuSO₄', 'end') + text(384, 108, 'before: 21.0 °C') + text(384, 134, 'after: 31.2 °C'));
  var cracker = svg(560, 230, 'A cracker burning under a can of water with a thermometer in it',
    '<path d="M214 40h132v98H214z" fill="#c9d0db" stroke="#5b6474" stroke-width="3" stroke-linejoin="round"/><path d="M217 66h126v69H217z" fill="var(--ci-water)"/><rect x="296" y="10" width="9" height="106" rx="4.500" fill="#fff" stroke="#5b6474" stroke-width="2"/><path d="M300.500 60v50" stroke="#e0301e" stroke-width="4" stroke-linecap="round"/>' +
    line('M160 60H214M346 60H400M160 60V222M400 60V222M130 222H430', 'var(--ci-glass)', 5) +
    '<path d="M280 150q20 20 8 36h-18q-14-16 10-36z" fill="#f59a2f" stroke="#c4560f" stroke-width="2"/><rect x="250" y="186" width="58" height="10" rx="3" fill="#e2b071" stroke="#8a5a23" stroke-width="2"/>' + line('M279 196V216', 'var(--ci-glass)', 4) + line('M256 218H302', 'var(--ci-glass)', 6) +
    text(150, 104, 'water', 'end') + text(150, 196, 'burning cracker', 'end') + dash('M156 99H216M156 191H246'));
  var twoGraphs = svg(760, 270, 'Two sketches. The energy diagram goes up and over and ends higher than it starts. The temperature falls until 40 seconds, then slowly rises.',
    line('M50 40V230H350') + text(50, 28, 'Energy', 'middle') + text(350, 254, 'Reaction progress', 'end') + '<path d="M66 190H110C150 190 160 66 200 66S250 120 290 120H336" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/>' + dash('M110 190H320') +
    line('M140 186V72M134 80l6-9 6 9') + text(128, 124, 'Eₐ', 'end') + line('M310 186V126M304 134l6-9 6 9') + text(320, 162, 'ΔH') +
    line('M450 40V230H740') + text(450, 28, 'Temperature', 'middle') + text(740, 254, 'Time', 'end') + '<path d="M450 80C480 80 490 196 524 196C590 192 650 172 730 160" fill="none" stroke="var(--ci-heat)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' + dash('M524 196V230') + text(524, 254, '40 s', 'middle'));

  global.ThermoPost = {
    name: 'Thermochemistry', title: 'Post-Learning Check-In',
    intro: ['This is our last practice before the test. Part A goes through the content, one skill at a time, and shows the working as soon as we check. Part B practises the competencies: planning, analyzing, evaluating and communicating.',
      'Have a calculator, paper and your data tables ready. We can stop at any time: our answers stay until the tab is closed.'],
    a: [
      { id: 'A1', name: 'System and surroundings', tool: 'warmer', tag: 'Practises Part 6.1, and processing and analyzing.', ask: 'Which is the system, and which way does the energy go?', lead: 'We open a hand warmer packet. The iron inside reacts with oxygen from the air, and our hands get warm.', pic: { html: warmer },
        parts: [{ link: L.first, match: { long: true, options: [], items: [['The iron and oxygen reacting', 0, '', ['System', 'Surroundings']], ['Our hands and the air', 1, '', ['System', 'Surroundings']], ['ΔE of the system', 1, '', ['Positive', 'Negative']], ['ΔE of the surroundings', 0, '', ['Positive', 'Negative']]],
            why: 'The system is the reaction we are studying. Our hands get warm because they gain the energy that the reaction loses.' },
          work: ['ΔE<sub>system</sub> is negative, ΔE<sub>surroundings</sub> is positive'], because: 'The iron and oxygen (the system) release heat into our hands and the air (the surroundings), so the reaction is exothermic.' }] },

      { id: 'A2', name: 'Energy diagrams', tool: 'curve', tag: 'Practises Part 6.2, and processing and analyzing.', ask: 'What does this energy diagram tell us?', pic: energy,
        parts: [{ say: 'Find the activation energy and the enthalpy change.', link: L.over, why: 'E<sub>a</sub> goes from the reactants up to the activated complex. ΔH goes from the reactants to the products.',
            fields: [{ label: 'E<sub>a</sub>', unit: 'kJ', answer: 130, mistakes: [[210, 'E<sub>a</sub> is measured from the reactants, not from zero.'], [180, 'That is the climb from the products. E<sub>a</sub> starts at the reactants.']] },
              { label: 'ΔH', unit: 'kJ', answer: -50, mistakes: [[50, 'ΔH is products minus reactants. The products are lower, so ΔH is negative.']] }],
            work: ['E<sub>a</sub> = 210 kJ − 80 kJ = 130 kJ', 'ΔH = 30 kJ − 80 kJ = −50 kJ'] },
          { say: 'Which side of the equation does the heat go on?', link: L.demo, pick: [{ t: 'The reactant side', why: 'That would mean heat is absorbed. Here the products end lower, so heat is released.' }, { t: 'The product side', ok: true }],
            keepWork: true, work: ['reactants → products + 50 kJ'], because: 'Heat is released, so we write it as a product.' }] },

      { id: 'A3', name: 'Formation equations', tool: 'cluster', tag: 'Practises Part 6.3, and communicating.', ask: 'How does Al₂O₃ form from its elements?',
        parts: [{ say: 'Which one is the formation equation for Al₂O₃(s)?', link: L.form,
            pick: [{ t: '4 Al(s) + 3 O₂(g) → 2 Al₂O₃(s)', why: 'This makes 2 mol. A formation equation makes exactly 1 mol of the compound.' }, { t: '2 Al(s) + 3/2 O₂(g) → Al₂O₃(s)', ok: true }, { t: '2 Al(s) + 3 O(g) → Al₂O₃(s)', why: 'Oxygen’s standard state is O₂(g), not O(g).' }],
            work: ['2 Al(s) + 3/2 O₂(g) → Al₂O₃(s)'], because: 'It starts from the elements in their standard states and makes 1 mol, so the fraction is fine.' },
          { say: 'ΔH°<sub>f</sub> of Al₂O₃ is −1669.8 kJ/mol. How much heat is released when 0.250 mol forms?', link: L.form, why: 'Use ΔH like a mole ratio: 1669.8 kJ is released for every 1 mol that forms.',
            fields: [{ label: 'Heat released', unit: 'kJ', signed: true, answer: 417.45, sig: 3, mistakes: [[-417.45, 'The size is right. “Released” already says the direction, so we give a positive amount of heat.'], [6679.2, 'This divides by the moles. Multiply, so that mol cancels.']] }],
            work: [ua.chain('0.250 ' + x('mol Al₂O₃'), fr('1669.8 kJ', '1 ' + x('mol Al₂O₃'))) + ' = 417 kJ'] }] },

      { id: 'A4', name: 'Q = mcΔT', tool: 'logger', tag: 'Practises Part 6.4, and processing and analyzing.', ask: 'What does the temperature graph tell us?', lead: 'A probe records 150.0 g of water in a calorimeter while a reaction runs. c = 4.18 ' + gC + '.', pic: probe,
        parts: [{ say: 'How much heat did the water take in by the peak?', link: L.find, why: 'Read ΔT from the flat start to the peak, then use Q = mcΔT for the water.',
            fields: [{ label: 'Q', unit: 'kJ', answer: 7.524, sig: 3, signed: true, mistakes: [[7.0224, 'This uses the last reading, 31.2 °C. We need the peak, 32.0 °C.'], [20.064, 'This uses 32.0 as ΔT. ΔT is the change: 32.0 − 20.0.'], [7524, 'That is in J. The question asks for kJ.'], [-7.524, 'The water warms up, so its Q is positive.']] }],
            work: ['ΔT = 32.0 °C − 20.0 °C = 12.0 °C', 'Q = ' + nb('(150.0 g)') + nb('(4.18 ' + gC + ')') + nb('(12.0 °C)') + ' = 7524 J', ua.chain('7524 ' + x('J'), fr('1 kJ', '1000 ' + x('J'))) + ' = 7.52 kJ'] },
          { say: 'Why does the line slowly drop at the end?', link: L.three, pick: [{ t: 'The reaction turned endothermic', why: 'The reaction is already over. A reaction doesn’t switch from exothermic to endothermic.' }, { t: 'The reaction is over, and heat is slowly leaving the calorimeter', ok: true }, { t: 'The water ran out of heat', why: 'The water is still warm. Its heat is moving out to the cooler air.' }],
            work: ['Heat is slowly leaving the calorimeter'], because: 'No calorimeter is perfect. Once the reaction stops, nothing replaces the heat that escapes.' }] },

      { id: 'A5', name: 'Calorimetry', tool: 'cup', tag: 'Practises Part 6.5, and processing and analyzing.', ask: 'What is ΔH per mole of CuSO₄?', lead: 'Extra zinc is added to the copper(II) sulfate solution in a coffee cup calorimeter. Use 1.00 g/mL and c = 4.18 ' + gC + ' for the solution.', pic: { html: cup },
        parts: [{ link: L.cup, why: 'Find Q for the solution, then the moles of CuSO₄, then ΔH = −Q ÷ mol.',
          fields: [{ label: 'ΔH', unit: 'kJ/mol', answer: -213.18, sig: 3, mistakes: [[213.18, 'The size is right. The water gained heat, so the reaction lost it, and ΔH is negative.'], [-2.1318, 'That is Q in kJ. Divide by the moles of CuSO₄ to get kJ/mol.'], [2.1318, 'That is Q for the water. Divide by the moles, then change the sign for the reaction.'], [-213180, 'That is in J/mol. Change J to kJ.']] }],
          work: ['Q = ' + nb('(50.0 g)') + nb('(4.18 ' + gC + ')') + nb('(10.2 °C)') + ' = 2132 J', ua.chain('2132 ' + x('J'), fr('1 kJ', '1000 ' + x('J'))) + ' = 2.132 kJ',
            ua.chain('50.0 ' + x('mL'), fr('1 ' + x('L'), '1000 ' + x('mL')), fr('0.200 mol CuSO₄', '1 ' + x('L'))) + ' = 0.0100 mol CuSO₄', 'ΔH = −2.132 kJ ÷ 0.0100 mol = −213 kJ/mol'], because: 'The formation tables give −218.7 kJ/mol, so our cup did well.' }] },

      { id: 'A6', name: 'Hess’s law', tool: 'cards', tag: 'Practises Part 6.6, and applying and innovating.', ask: 'What is ΔH for the reaction in a catalytic converter?', lead: 'A car’s catalytic converter turns two harmful gases into N₂ and CO₂. Use equations (1) and (2).',
        pic: { html: table(['Equation', 'ΔH'], [['2 CO(g) + 2 NO(g) → N₂(g) + 2 CO₂(g)', '?'], ['(1) CO(g) + ½ O₂(g) → CO₂(g)', '−283.0 kJ'], ['(2) N₂(g) + O₂(g) → 2 NO(g)', '+180.8 kJ']], ['is-want']) },
        parts: [{ link: L.hess, why: 'Find CO and NO in the given equations. Which one is on the wrong side, and which coefficient doesn’t match?',
          fields: [{ label: 'ΔH', unit: 'kJ', answer: -746.8, sig: 4, mistakes: [[-463.8, 'Equation (1) was multiplied by 2, so its ΔH has to be multiplied by 2 as well.'], [-385.2, 'Equation (2) was flipped, so the sign of its ΔH has to change.'], [-102.2, 'Equation (1) needs × 2, and equation (2) needs to be flipped.'], [746.8, 'The size is right. Check the signs: both steps release heat.']] }],
          work: ['(1) × 2: 2 CO(g) + O₂(g) → 2 CO₂(g), ' + nb('ΔH = −566.0 kJ'), '(2) flipped: 2 NO(g) → N₂(g) + O₂(g), ' + nb('ΔH = −180.8 kJ'), 'ΔH = −566.0 kJ + (−180.8 kJ) = −746.8 kJ'], because: 'O₂ is on both sides, so it cancels and leaves the equation we want.' }] },

      { id: 'A7', name: 'Bond energy', tool: 'model', tag: 'Practises Part 6.7, and processing and analyzing.', ask: 'What is ΔH for burning ethyne in a welding torch?', lead: 'Draw the Lewis structures, count the bonds, then estimate ΔH.',
        pic: { html: '<div class="ci-eqline">2 C₂H₂(g) + 5 O₂(g) → 4 CO₂(g) + 2 H₂O(g)</div>' + table(['Bond', 'kJ/mol', 'Bond', 'kJ/mol'], [['C–H', '415', 'O–H', '464'], ['C–C', '345', 'O=O', '498'], ['C=C', '611', 'C=O', '741'], ['C≡C', '837', 'C=O in CO₂', '804']]) },
        parts: [{ link: L.bonds, why: 'Count every bond in every molecule, using the coefficients. Then ΔH = Σ(bonds broken) − Σ(bonds formed).',
          fields: [{ label: 'ΔH', unit: 'kJ', answer: -2464, sig: 4, mistakes: [[2464, 'This is formed minus broken. ΔH is bonds broken minus bonds formed.'], [-1960, 'Use C=O = 804 kJ/mol for CO₂.'], [-371, 'The coefficients tell us how many of each molecule there are, so multiply the bonds by them.', L.lewis], [-2012, 'Each C₂H₂ has one C≡C triple bond.', L.lewis]] }],
          work: ['Broken: 4 C–H + 2 C≡C + 5 O=O', nb('4(415)') + ' + ' + nb('2(837)') + ' + ' + nb('5(498)') + ' = 5824 kJ', 'Formed: 8 C=O + 4 O–H', nb('8(804)') + ' + ' + nb('4(464)') + ' = 8288 kJ', 'ΔH = 5824 kJ − 8288 kJ = −2464 kJ'] }] },

      { id: 'A8', name: 'The direct method', tool: 'table', tag: 'Practises Part 6.8, and processing and analyzing.', ask: 'What is ΔH° for burning hydrogen sulfide?',
        pic: { html: '<div class="ci-eqline">2 H₂S(g) + 3 O₂(g) → 2 H₂O(l) + 2 SO₂(g)</div>' + table(['Substance', 'ΔH°<sub>f</sub> (kJ/mol)', 'Substance', 'ΔH°<sub>f</sub> (kJ/mol)'], [['H₂S(g)', '−20.15', 'SO₂(g)', '−296.1'], ['H₂O(l)', '−285.8', 'SO₃(g)', '−395.2'], ['H₂O(g)', '−241.8', 'O₂(g)', '0']]) },
        parts: [{ link: L.direct, why: 'ΔH° = Σ nΔH°<sub>f</sub> (products) − Σ nΔH°<sub>f</sub> (reactants), where n is the coefficient.',
          fields: [{ label: 'ΔH°', unit: 'kJ', answer: -1123.5, sig: 5, mistakes: [[-1204.1, 'The reactants were added. Subtract them: − (−40.30) becomes + 40.30.'], [-561.75, 'Multiply each ΔH°<sub>f</sub> by its coefficient.'], [-1035.5, 'Check the state: this equation makes H₂O(l), not H₂O(g).'], [1123.5, 'This is reactants minus products. It is products minus reactants.']] }],
          work: ['Products: ' + nb('2(−285.8)') + ' + ' + nb('2(−296.1)') + ' = −1163.8 kJ', 'Reactants: ' + nb('2(−20.15)') + ' + ' + nb('3(0)') + ' = −40.30 kJ', 'ΔH° = −1163.8 kJ − (−40.30 kJ) = −1123.5 kJ'] }] }
    ],
    b: [
      { id: 'B1', name: 'Planning and conducting', tool: 'clipboard', tag: 'Practises planning and conducting.', ask: 'How much of a cracker’s heat reaches the water?', pic: { html: cracker },
        lead: 'We burn a cracker under a can of water. The box says how much energy is in one cracker, but not all of it ends up in the water. Plan how to find the percent that does.',
        asks: ['What do we look up before the lab, and why?', 'What do we measure during the lab, and why?', 'How do we use the data to find the percent?'],
        sample: '<p><b>Before the lab:</b> we look up the energy per gram of cracker from the box, so we can find the heat released, and the specific heat of water, so we can use Q = mcΔT.</p><p><b>During the lab:</b> we measure the mass of the water, and its starting and highest temperatures, to find the heat it took in. We also measure the mass of the cracker before and after burning, since some of it is left over.</p>' +
          '<p><b>Using the data:</b> the grams burned times the energy per gram gives the heat released. Q = mcΔT gives the heat the water took in. Then the percent is the heat the water took in ÷ the heat released × 100.</p>',
        list: [['The energy per gram, looked up, to find the heat released', L.bomb], ['Water’s specific heat, looked up, for Q = mcΔT', L.same], ['The mass of the water, and its starting and highest temperatures', L.find], ['The mass of the cracker before and after burning', L.cup], ['A reason for each piece of data', L.cup], ['How the two heats are compared to get a percent', L.cup]] },

      { id: 'B2', name: 'Processing and analyzing', tool: 'bars', tag: 'Practises processing and analyzing.', ask: 'Which trial gets the warmest?', lead: 'HCl and NaOH are mixed in the same calorimeter. All of the solutions start at the same temperature. Put the four trials in order from warmest to coolest, and explain the order without calculating Q.',
        pic: { html: table(['Trial', 'HCl', 'NaOH'], [['1', '50 mL of 1.0 mol/L', '50 mL of 1.0 mol/L'], ['2', '100 mL of 1.0 mol/L', '100 mL of 1.0 mol/L'], ['3', '50 mL of 2.0 mol/L', '50 mL of 2.0 mol/L'], ['4', '100 mL of 1.0 mol/L', '50 mL of 1.0 mol/L']]) },
        sample: '<p><b>Trial 3, then trials 1 and 2 tied, then trial 4.</b></p><p><b>Trial 3</b> has twice the moles of trial 1 in the same total volume, so twice the heat warms the same mass.</p><p><b>Trial 2</b> releases twice the heat of trial 1, but has twice the mass to warm. Therefore ΔT is the same.</p>' +
          '<p><b>Trial 4:</b> the NaOH runs out, so it releases the same heat as trial 1, but into more solution.</p><p>For example, ΔT is about 13.4 °C for trial 3, 6.7 °C for trials 1 and 2, and 4.5 °C for trial 4.</p>',
        list: [['More moles reacting means more heat', L.demo], ['The same heat in more solution means a smaller ΔT', L.same], ['Trials 1 and 2 are tied, with a reason', L.same], ['NaOH runs out in trial 4', L.sol]] },

      { id: 'B3', name: 'Evaluating', tool: 'lens', tag: 'Practises evaluating.', ask: 'What went wrong in this student’s work?', lead: 'A student adds 0.486 g of Mg to 200.0 mL of HCl (more than enough). The temperature goes from 20.0 °C to 31.0 °C.',
        pic: { html: '<div class="ci-lines"><div>Step 1: Q = ' + nb('(200.0 g)') + nb('(4.18 ' + gC + ')') + nb('(11.0 °C)') + ' = ' + nb('9196 J') + ' = ' + nb('9.196 kJ') + '</div><div>Step 2: ' + ua.chain('0.486 g Mg', fr('1 mol Mg', '24.3 g Mg')) + ' ' + nb('= 0.0200 mol Mg') + '</div><div>Step 3: ΔH = 9.196 kJ ÷ 0.0200 mol ' + nb('= +460 kJ/mol') + '</div><q>“The table says 466.9, so I must be right.”</q></div>' },
        asks: ['What is the mistake, and why is it wrong?', 'What is the right answer?', 'How could the student have caught it?', 'The size is still a little less than the table value. Give one likely reason, and one way to improve the lab.'],
        sample: '<p><b>(a)</b> Step 3 is missing the minus sign. The water gained heat, so the reaction lost it.</p><p><b>(b)</b> ΔH = −460 kJ/mol.</p><p><b>(c)</b> The student only compared the size. The water got warmer, so the reaction is exothermic and ΔH has to be negative. The table value is −466.9 kJ/mol.</p>' +
          '<p><b>(d)</b> Some heat went into the cup and the air, so the water warmed a little less than it should have. A lid or a second cup would keep more of the heat in.</p>',
        list: [['The missing minus sign, in step 3', L.cup], ['The reason: the water gained the heat that the reaction lost', L.first], ['ΔH = −460 kJ/mol', L.mg], ['A check of the sign as well as the size', L.over], ['Heat that escapes makes the measured size too small', L.three], ['An improvement that matches the reason', L.cup]] },

      { id: 'B4', name: 'Communicating', tool: 'speech', tag: 'Practises communicating.', sketch: true, ask: 'Can we show one reaction with two graphs?', lead: 'A solid dissolves in water and the cup gets cold. Dissolving takes about 40 seconds, and the probe keeps recording for 3 minutes.',
        asks: ['Sketch the energy diagram.', 'Sketch the temperature of the water over time.', 'In two or three sentences, explain why one graph ends higher and the other goes down.'],
        sample: twoGraphs + '<p>The energy diagram ends higher than it starts, because the dissolving solid takes heat in (ΔH is positive). That heat comes from the water, so the water’s temperature drops.</p><p>After 40 seconds the solid has dissolved, and the line slowly climbs back toward room temperature as heat moves in from the air.</p>',
        list: [['Labels on both axes of both graphs', L.over], ['Products higher than reactants, with E<sub>a</sub> and ΔH marked', L.over], ['Temperature falling until about 40 s, then slowly rising', L.demo], ['The heat the solid takes in is the heat the water loses', L.first]] }
    ]
  };
})(window);
