/* Thermochemistry Pre-Knowledge Check-In: the questions, from docs/CHECK-INS.md (reviewed by the teacher, 2026-12-26).
   Atomic masses from the Data Booklet. Answers are recalculated in dev/checkin-test.js. */
(function (global) {
  'use strict';
  var ua = global.SolUI.ua, x = ua.x, fr = ua.frac, G = '../stoichiometry/', B = '../bonding/guide.html', I = '../imf/';
  var L = {
    convert: ['Grams to Moles, and Back', G + 'moles-reactions.html#p11-convert'], molar: ['Molar Mass', G + 'moles-reactions.html#p11-molar'],
    balance: ['Why We Balance', G + 'moles-reactions.html#p12-balance'], bridge: ['The Stoichiometry Bridge', G + 'moles-reactions.html#p12-bridge'],
    conc: ['What Is Concentration?', G + 'solutions-dilutions.html#p13-conc'], sol: ['Solution Stoichiometry', G + 'solutions-dilutions.html#p13-stoich'],
    single: ['Single bonds', B + '#b10-single'], multi: ['When the count runs short', B + '#b12-multiple'],
    between: ['Between molecules', I + 'guide.html#beat-between'], heat: ['Heating and Boiling Lab', I + 'heat.html']
  };
  var S = 'stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" stroke=';
  var svg = function (w, h, label, body) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + '>' + body + '</svg>'; };
  var ball = function (cx, cy, r, f, s) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '" ' + S + '"' + s + '"/><path d="M' + (cx - r * .5) + ' ' + (cy - r * .35) + 'q' + r * .15 + ' ' + -r * .3 + ' ' + r * .45 + ' ' + -r * .35 +
      '" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="' + Math.max(2, r * .16) + '" stroke-linecap="round"/>';
  };
  var H = ['#f3f5f9', '#8e98a8'], O = ['#d8483b', '#8f1c10'], N = ['#4668d8', '#26329a'];
  var pair = function (c, r) { return svg(64, 40, '', ball(32 - r * .8, 20, r, c[0], c[1]) + ball(32 + r * .8, 20, r, c[0], c[1])); };
  // a beaker, filled to level (0 to 1)
  var beaker = function (level) {
    var y = 122 - level * 88;
    return svg(150, 134, '', '<path d="M27 ' + y + 'h96v84q0 10-10 10H37q-10 0-10-10z" transform="translate(0 0)" fill="none"/>' +
      '<path d="M27 ' + y + 'H123V' + Math.max(y, 116) + 'Q123 126 113 126H37Q27 126 27 ' + Math.max(y, 116) + 'z" fill="var(--ci-water)"/>' +
      '<path d="M18 12q8 2 8 11v93q0 11 11 11h76q11 0 11-11V23q0-9 8-11" fill="none" stroke="var(--ci-glass)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M112 36h11M116 56h7M112 76h11M116 96h7" stroke="var(--ci-glass)" stroke-width="2"/>');
  };
  // the class balance with a curl of magnesium ribbon
  var balance = svg(420, 200, 'Magnesium ribbon on a balance that reads 4.86 g',
    '<path d="M176 62c-14-26 18-40 26-18s-22 26-14 6 36-24 44-2-22 24-12 4 26-10 22 8" fill="none" stroke="#5b6474" stroke-width="9" stroke-linecap="round"/><path d="M176 62c-14-26 18-40 26-18s-22 26-14 6 36-24 44-2-22 24-12 4 26-10 22 8" fill="none" stroke="#c9d0db" stroke-width="5" stroke-linecap="round"/>' +
    '<rect x="198" y="78" width="24" height="16" fill="#aeb7c5" ' + S + '"#5b6474"/><path d="M124 66h172l-9 13H133z" fill="#dfe4ec" ' + S + '"#5b6474"/>' +
    '<path d="M136 92h148l22 92H114z" fill="#3f7fc9" ' + S + '"#23507f"/><path d="M118.300 166h183.400l4.300 18H114z" fill="#f08a2c" ' + S + '"#a3560f"/><path d="M130 185h24v7h-24zM266 185h24v7h-24z" fill="#3d4658" ' + S + '"#3d4658"/>' +
    '<rect x="150" y="108" width="84" height="40" rx="5" fill="#dcebdc" ' + S + '"#23507f"/><text x="192" y="135" text-anchor="middle" style="fill:#1d2433;font-size:20px;font-weight:600">4.86 g</text>' +
    '<circle cx="252" cy="128" r="7" fill="#f08a2c" ' + S + '"#a3560f"/><circle cx="273" cy="128" r="7" fill="#f08a2c" ' + S + '"#a3560f"/>');
  // two water molecules: the bonds inside, the attraction between
  var waters = (function () {
    var bond = function (a, b, c, d) { return '<path d="M' + a + ' ' + b + 'L' + c + ' ' + d + '" stroke="#8e98a8" stroke-width="10" stroke-linecap="round"/>'; };
    var line = function (d) { return '<path d="' + d + '" fill="none" stroke="var(--dim)" stroke-width="1.5"/>'; };
    return svg(620, 220, 'Two water molecules. The O–H bonds are inside each molecule, and a dashed line shows the attraction between the molecules.',
      bond(170, 104, 236, 104) + bond(170, 104, 148, 160) + bond(398, 104, 440, 62) + bond(398, 104, 440, 148) +
      '<path d="M266 104H352" stroke="var(--accent)" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round"/>' +
      ball(170, 104, 32, O[0], O[1]) + ball(238, 104, 20, H[0], H[1]) + ball(146, 164, 20, H[0], H[1]) + ball(398, 104, 32, O[0], O[1]) + ball(444, 58, 20, H[0], H[1]) + ball(444, 152, 20, H[0], H[1]) +
      line('M210 96V44') + '<text x="210" y="34" text-anchor="middle">O–H bond</text>' + line('M309 114V186') + '<text x="309" y="208" text-anchor="middle" style="fill:var(--accent);font-weight:600">attraction between molecules</text>');
  })();

  // ice on a hot plate beside its graph: the dot, the ice and the water share one 12 s clock. ?t=5 holds it (screenshots)
  var melting = {
    two: true,
    html: svg(196, 178, 'A beaker of ice melting on a hot plate, with heat moving up into the beaker', '<g transform="translate(-12 -58)"><rect x="22" y="196" width="176" height="10" rx="4" fill="var(--ci-steel)"/><path d="M32 206h156l8 26H24z" fill="var(--ci-steel-2)"/>' +
        '<circle cx="110" cy="219" r="6" fill="var(--ci-heat)"/><rect data-water x="62" width="96" fill="var(--ci-water)"/><g data-cubes fill="var(--ci-ice)" stroke="var(--ci-ice-line)" stroke-width="2"><rect rx="6"/><rect rx="6"/><rect rx="6"/></g>' +
        '<path d="M54 72q6 2 6 10v102q0 10 10 10h80q10 0 10-10V82q0-8 6-10" fill="none" stroke="var(--ci-glass)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M146 100h12M150 120h8M146 140h12M150 160h8" stroke="var(--ci-glass)" stroke-width="2"/>' +
        '<g data-waves fill="none" stroke="var(--ci-heat)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path/><path/><path/></g></g>') +
      svg(470, 256, 'Graph of temperature against time. The line rises to 0 °C, stays flat for a while, then rises again.', '<path d="M66 26V226H452" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"/><path d="M66 168H134" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 5"/>' +
        '<path d="M66 210L136 168M290 168L418 42" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><path d="M136 168H290" stroke="var(--accent)" stroke-width="6" stroke-linecap="round"/><circle data-dot r="8" fill="var(--ink)" stroke="var(--tray)" stroke-width="3"/>' +
        '<text x="66" y="16">Temperature</text><text x="452" y="248" text-anchor="end">Time</text><text x="56" y="174" text-anchor="end">0 °C</text><text x="213" y="198" text-anchor="middle" style="fill:var(--accent);font-weight:600">flat part</text>'),
    run: function (root) {
      var $ = function (s) { return root.querySelector(s); }, dot = $('[data-dot]'), water = $('[data-water]'), cubes = $('[data-cubes]').children, waves = $('[data-waves]').children;
      var CUBES = [[84, 176, 32, 80], [122, 176, 34, 141], [102, 141, 32, 110]], hold = new URLSearchParams(location.search).get('t'), id, t0 = null;
      function frame(now) {
        if (t0 === null) t0 = now;
        var ms = hold !== null ? hold * 1000 : now - t0, t = Math.min((ms / 1000) % 12, 11), m = Math.max(0, Math.min(1, (t - 2.2) / 4.8)), i, k;
        dot.setAttribute('cx', t < 2.2 ? 66 + t / 2.2 * 70 : t < 7 ? 136 + (t - 2.2) / 4.8 * 154 : 290 + (t - 7) / 4 * 128);
        dot.setAttribute('cy', t < 2.2 ? 210 - t / 2.2 * 42 : t < 7 ? 168 : 168 - (t - 7) / 4 * 126);
        var top = 193 - m * 76, go = Math.min(1, m * 2); water.setAttribute('y', top); water.setAttribute('height', 193 - top);
        for (i = 0; i < 3; i++) {
          var c = CUBES[i], s = c[2] * Math.sqrt(1 - m), cy = c[1] + (Math.min(top + s * 0.35, 193 - s / 2) - c[1]) * go;
          cubes[i].setAttribute('x', c[0] + (c[3] - c[0]) * go - s / 2); cubes[i].setAttribute('y', cy - s / 2);
          cubes[i].setAttribute('width', s); cubes[i].setAttribute('height', s); cubes[i].style.opacity = m > 0.98 ? 0 : 1;
          var u = (ms / 1600 + i / 3) % 1, x0 = 82 + i * 28, y0 = 206 - u * 40, hy = y0 - 40, d = '';
          for (k = 0; k <= 40; k++) d += (k ? 'L' : 'M') + (x0 + Math.sin(k / 40 * Math.PI * 4) * 4.5).toFixed(1) + ' ' + (y0 - k * 0.95).toFixed(1);
          waves[i].setAttribute('d', d + 'M' + (x0 - 5) + ' ' + (hy + 6) + 'L' + x0 + ' ' + hy + 'L' + (x0 + 5) + ' ' + (hy + 6)); waves[i].style.opacity = Math.min(1, u * 5, (1 - u) * 4);
        }
        id = requestAnimationFrame(frame);
      }
      id = requestAnimationFrame(frame);
      return function () { cancelAnimationFrame(id); };
    }
  };

  global.ThermoCheckIn = {
    name: 'Thermochemistry', title: 'Pre-Knowledge Check-In',
    intro: ['Before we start Thermochemistry, let’s see which tools from earlier units are ready to use. There are ten questions, two for each tool. Have your calculator and Chemistry Data Booklet ready.',
      'This isn’t for marks. If you don’t know one, choose “I’m not sure yet”. That tells you more than a guess does.'],
    outro: 'This isn’t for marks. We can start the unit at any time.',
    skills: [
      { id: 'moles', name: 'Grams to moles', tool: 'balance', why: 'ΔH is per mole, but in the lab we measure grams.',
        qs: [
          { id: '1a', ask: 'How many moles are in 4.86 g of Mg?', pic: { html: balance }, link: L.convert,
            fields: [{ label: 'Moles', unit: 'mol Mg', answer: 0.200, sig: 3, mistakes: [[118.1, 'This multiplies by the molar mass, so the grams don’t cancel. Grams go on the bottom.']] }],
            work: [ua.chain('4.86 ' + x('g Mg'), fr('1 mol Mg', '24.3 ' + x('g Mg'))) + ' = 0.200 mol Mg'] },
          { id: '1b', ask: 'Which one finds the moles in 11.5 g of ethanol, C₂H₅OH?', link: L.convert,
            pick: [{ t: ua.chain('11.5 g', fr('1 mol', '46.0 g')), ok: true },
              { t: ua.chain('11.5 g', fr('46.0 g', '1 mol')), why: 'The fraction is upside down, so the grams don’t cancel.' },
              { t: ua.chain('11.5 g', fr('1 mol', '29.0 g')), why: 'The molar mass counts only one of each atom. The subscripts tell us how many there are.', link: L.molar }],
            work: ['2(12.0) + 6(1.0) + 16.0 = 46.0 g/mol', ua.chain('11.5 ' + x('g C₂H₅OH'), fr('1 mol C₂H₅OH', '46.0 ' + x('g C₂H₅OH'))) + ' = 0.250 mol C₂H₅OH'] }],
        retry: { id: '1r', ask: 'How many moles are in 5.85 g of NaCl?', link: L.convert,
          fields: [{ label: 'Moles', unit: 'mol NaCl', answer: 0.100, sig: 3, mistakes: [[342.2, 'This multiplies by the molar mass, so the grams don’t cancel. Grams go on the bottom.']] }],
          work: ['23.0 + 35.5 = 58.5 g/mol', ua.chain('5.85 ' + x('g NaCl'), fr('1 mol NaCl', '58.5 ' + x('g NaCl'))) + ' = 0.100 mol NaCl'] } },

      { id: 'ratios', name: 'Balancing and mole ratios', tool: 'beam', why: 'ΔH goes with the moles in the balanced equation.',
        qs: [
          { id: '2a', ask: 'Balance the equation for burning propane', link: L.balance, balance: [['C₃H₈', 1], '+', ['O₂', 5], '→', ['CO₂', 3], '+', ['H₂O', 4]],
            why: 'Count each kind of atom on both sides. O₂ has two O atoms in every molecule.',
            work: ['C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O'], because: 'Each side has 3 C, 8 H and 10 O.' },
          { id: '2b', ask: 'How many moles of Al₂O₃ form from 0.60 mol of Al?', pic: { eqn: true, html: '4 Al + 3 O₂ → 2 Al₂O₃' }, link: L.bridge,
            fields: [{ label: 'Moles', unit: 'mol Al₂O₃', answer: 0.30, sig: 2, mistakes: [[1.2, 'The mole ratio is upside down. What we want goes on top.'], [0.60, 'The coefficients tell us the ratio is 4 mol of Al to 2 mol of Al₂O₃, not 1 to 1.']] }],
            work: [ua.chain('0.60 ' + x('mol Al'), fr('2 mol Al₂O₃', '4 ' + x('mol Al'))) + ' = 0.30 mol Al₂O₃'] }],
        retry: { id: '2r', ask: 'How many moles of NH₃ form from 0.90 mol of H₂?', pic: { eqn: true, html: 'N₂ + 3 H₂ → 2 NH₃' }, link: L.bridge,
          fields: [{ label: 'Moles', unit: 'mol NH₃', answer: 0.60, sig: 2, mistakes: [[1.35, 'The mole ratio is upside down. What we want goes on top.'], [0.90, 'The coefficients tell us the ratio is 3 mol of H₂ to 2 mol of NH₃, not 1 to 1.']] }],
          work: [ua.chain('0.90 ' + x('mol H₂'), fr('2 mol NH₃', '3 ' + x('mol H₂'))) + ' = 0.60 mol NH₃'] } },

      { id: 'solution', name: 'Moles in a solution', tool: 'flask', why: 'Most of our calorimetry happens in solution, so we need the moles from a volume and a concentration.',
        qs: [
          { id: '3a', ask: 'How many moles of NaOH are in 25.0 mL of 2.00 mol/L NaOH?', link: L.sol,
            fields: [{ label: 'Moles', unit: 'mol NaOH', answer: 0.0500, sig: 3, mistakes: [[50, 'The mL still need to be changed to L, because the concentration is per litre.']] }],
            work: [ua.chain('25.0 ' + x('mL'), fr('1 ' + x('L'), '1000 ' + x('mL')), fr('2.00 mol NaOH', '1 ' + x('L'))) + ' = 0.0500 mol NaOH'] },
          { id: '3b', ask: 'Which one holds the most moles of HCl?', link: L.conc,
            pick: [{ t: '100 mL of 0.50 mol/L', pic: beaker(0.36), why: 'This holds 0.050 mol. A smaller volume of a more concentrated solution can hold more.' },
              { t: '50 mL of 2.0 mol/L', pic: beaker(0.18), ok: true },
              { t: '250 mL of 0.20 mol/L', pic: beaker(0.9), why: 'This is the biggest volume, but it holds only 0.050 mol. We need the concentration too.' }],
            work: [['0.100', '0.50', '0.050 mol HCl'], ['0.050', '2.0', '0.10 mol HCl, the most'], ['0.250', '0.20', '0.050 mol HCl']].map(function (r) { return ua.chain(r[0] + ' ' + x('L'), fr(r[1] + ' mol HCl', '1 ' + x('L'))) + ' = ' + r[2]; }) }],
        retry: { id: '3r', ask: 'How many moles of HCl are in 50.0 mL of 0.400 mol/L HCl?', link: L.sol,
          fields: [{ label: 'Moles', unit: 'mol HCl', answer: 0.0200, sig: 3, mistakes: [[20, 'The mL still need to be changed to L, because the concentration is per litre.']] }],
          work: [ua.chain('50.0 ' + x('mL'), fr('1 ' + x('L'), '1000 ' + x('mL')), fr('0.400 mol HCl', '1 ' + x('L'))) + ' = 0.0200 mol HCl'] } },

      { id: 'lewis', name: 'Lewis structures and bonds', tool: 'model', why: 'We find ΔH by counting the bonds that break and form.',
        qs: [
          { id: '4a', ask: 'Which kind of bond holds each molecule together?', link: L.multi,
            match: { items: [['H₂', 0, pair(H, 12)], ['O₂', 1, pair(O, 15)], ['N₂', 2, pair(N, 15)]], options: ['Single', 'Double', 'Triple'],
              why: 'Draw each Lewis structure and check that every O and N atom has a full octet.' },
            work: ['H–H single, O=O double, N≡N triple'] },
          { id: '4b', ask: 'Draw the Lewis structure of C₂H₆ in your notebook. How many of each bond does it have?', short: 'How many C–H and C–C bonds are in C₂H₆?', link: L.single,
            fields: [{ label: 'C–H bonds', unit: '', answer: 6, mistakes: [[3, 'Each C atom has 3 H atoms, so there are 6 C–H bonds in all.']] },
              { label: 'C–C bonds', unit: '', answer: 1, mistakes: [[2, 'There are two C atoms, but only one bond between them.']] }],
            work: ['CH₃–CH₃: 6 C–H bonds and 1 C–C bond'] }],
        retry: { id: '4r', ask: 'Which bonds are in CO₂?', link: L.multi,
          pick: [{ t: 'Two C–O single bonds', why: 'With single bonds only, the C atom doesn’t have a full octet.' }, { t: 'One C–O single bond and one O–O single bond', why: 'The C atom is in the middle, bonded to both O atoms.' }, { t: 'Two C=O double bonds', ok: true }],
          work: ['O=C=O: two C=O double bonds'] } },

      { id: 'state', name: 'Changes of state', tool: 'ice', why: 'Changes of state take heat in or give it off too.',
        qs: [
          { id: '5a', ask: 'What is overcome when liquid water boils?', pic: { html: waters }, link: L.between,
            pick: [{ t: 'The O–H bonds inside each molecule', why: 'Breaking the O–H bonds would leave separate H and O atoms. Steam is still H₂O.' }, { t: 'The attractions between the molecules', ok: true }, { t: 'Both', why: 'Steam is still H₂O, so the O–H bonds inside each molecule haven’t broken.' }],
            work: ['The attractions between the molecules'], because: 'The molecules move apart, but each one is still H₂O.' },
          { id: '5b', ask: 'What is happening during the flat part of the graph?', lead: 'We heat some ice steadily until it is all water, then keep going. The hot plate is on the whole time.', pic: melting, link: L.heat,
            pick: [{ t: 'No heat is going into the beaker', why: 'The hot plate is still on, so heat is still going in.' }, { t: 'The thermometer has stopped working', why: 'The temperature really does stay at 0 °C until all of the ice has melted.' }, { t: 'The heat is overcoming attractions between molecules as the ice melts', ok: true }],
            work: ['The heat is overcoming attractions between molecules'], because: 'While the ice melts, the heat doesn’t raise the temperature. Once it is all water, the temperature rises again.' }],
        retry: { id: '5r', ask: 'CH₄ boils at −161 °C and H₂O boils at 100 °C. Which is the best reason?', link: L.between,
          pick: [{ t: 'The attractions between H₂O molecules are stronger', ok: true }, { t: 'The O–H bonds are stronger than the C–H bonds', why: 'The bonds inside the molecules don’t break when a liquid boils.' }, { t: 'H₂O molecules are a little heavier', why: 'They are, but 18.0 and 16.0 g/mol are too close to explain a 261 °C difference.' }],
          work: ['The attractions between H₂O molecules are stronger'], because: 'It takes more energy to move the H₂O molecules apart, so water boils at a higher temperature.' } }
    ]
  };
})(window);
