/* EcChem: the numbers for the Electrochemistry Guide (guide.html, AP Chemistry 12 Unit 5).
   - TABLE: the Data Booklet's Standard Reduction Potentials, all 57 rows in the booklet's order (transcribed from Hebden
     p. 336 into docs/reference/chem12-data-booklet.md). Each row is parsed into terms, so half-reactions can be reversed,
     multiplied and added, and a reaction between two species can be predicted the way Hebden V.3 does it:
     spontaneous only if the species to be reduced (left side) is above the species to be oxidized (right side).
   - E°cell = E°red − E°ox, never multiplied by a coefficient (Hebden V.9).
   - Part 4 (AP, past Hebden; the teacher's slide): ΔG° = −nFE°, E° = (0.0592 V ÷ n) log K, F = 96 500 C/mol.
   Plain data and functions only: no drawing, no DOM. */
(function (global) {
  'use strict';
  const NB = ' ';   // a space inside one formula ("H⁺(10⁻⁷ M)"), so splitting terms on spaces leaves it whole
  // left side (with the electrons) | right side | E° in volts. † = the booklet's overpotential effect bracket.
  const RAW = [
    ['F₂(g) + 2e⁻', '2 F⁻', 2.87], ['S₂O₈²⁻ + 2e⁻', '2 SO₄²⁻', 2.01], ['H₂O₂ + 2 H⁺ + 2e⁻', '2 H₂O', 1.78],
    ['MnO₄⁻ + 8 H⁺ + 5e⁻', 'Mn²⁺ + 4 H₂O', 1.51], ['Au³⁺ + 3e⁻', 'Au(s)', 1.50], ['BrO₃⁻ + 6 H⁺ + 5e⁻', '½ Br₂(l) + 3 H₂O', 1.48],
    ['ClO₄⁻ + 8 H⁺ + 8e⁻', 'Cl⁻ + 4 H₂O', 1.39], ['Cl₂(g) + 2e⁻', '2 Cl⁻', 1.36], ['Cr₂O₇²⁻ + 14 H⁺ + 6e⁻', '2 Cr³⁺ + 7 H₂O', 1.23],
    ['½ O₂(g) + 2 H⁺ + 2e⁻', 'H₂O', 1.23], ['MnO₂(s) + 4 H⁺ + 2e⁻', 'Mn²⁺ + 2 H₂O', 1.22], ['IO₃⁻ + 6 H⁺ + 5e⁻', '½ I₂(s) + 3 H₂O', 1.20],
    ['Br₂(l) + 2e⁻', '2 Br⁻', 1.09], ['AuCl₄⁻ + 3e⁻', 'Au(s) + 4 Cl⁻', 1.00], ['NO₃⁻ + 4 H⁺ + 3e⁻', 'NO(g) + 2 H₂O', 0.96],
    ['Hg²⁺ + 2e⁻', 'Hg(l)', 0.85], ['½ O₂(g) + 2 H⁺(10⁻⁷' + NB + 'M) + 2e⁻', 'H₂O', 0.82, 'op'],
    ['2 NO₃⁻ + 4 H⁺ + 2e⁻', 'N₂O₄(g) + 2 H₂O', 0.80], ['Ag⁺ + e⁻', 'Ag(s)', 0.80], ['½ Hg₂²⁺ + e⁻', 'Hg(l)', 0.80],
    ['Fe³⁺ + e⁻', 'Fe²⁺', 0.77], ['O₂(g) + 2 H⁺ + 2e⁻', 'H₂O₂', 0.70], ['MnO₄⁻ + 2 H₂O + 3e⁻', 'MnO₂(s) + 4 OH⁻', 0.60],
    ['I₂(s) + 2e⁻', '2 I⁻', 0.54], ['Cu⁺ + e⁻', 'Cu(s)', 0.52], ['H₂SO₃ + 4 H⁺ + 4e⁻', 'S(s) + 3 H₂O', 0.45],
    ['Cu²⁺ + 2e⁻', 'Cu(s)', 0.34], ['SO₄²⁻ + 4 H⁺ + 2e⁻', 'H₂SO₃ + H₂O', 0.17], ['Cu²⁺ + e⁻', 'Cu⁺', 0.15],
    ['Sn⁴⁺ + 2e⁻', 'Sn²⁺', 0.15], ['S(s) + 2 H⁺ + 2e⁻', 'H₂S(g)', 0.14], ['2 H⁺ + 2e⁻', 'H₂(g)', 0.00],
    ['Pb²⁺ + 2e⁻', 'Pb(s)', -0.13], ['Sn²⁺ + 2e⁻', 'Sn(s)', -0.14], ['Ni²⁺ + 2e⁻', 'Ni(s)', -0.26],
    ['H₃PO₄ + 2 H⁺ + 2e⁻', 'H₃PO₃ + H₂O', -0.28], ['Co²⁺ + 2e⁻', 'Co(s)', -0.28], ['Se(s) + 2 H⁺ + 2e⁻', 'H₂Se', -0.40],
    ['Cr³⁺ + e⁻', 'Cr²⁺', -0.41], ['2 H₂O + 2e⁻', 'H₂(g) + 2 OH⁻(10⁻⁷' + NB + 'M)', -0.41, 'op'], ['Fe²⁺ + 2e⁻', 'Fe(s)', -0.45],
    ['Ag₂S(s) + 2e⁻', '2 Ag(s) + S²⁻', -0.69], ['Cr³⁺ + 3e⁻', 'Cr(s)', -0.74], ['Zn²⁺ + 2e⁻', 'Zn(s)', -0.76],
    ['Te(s) + 2 H⁺ + 2e⁻', 'H₂Te', -0.79], ['2 H₂O + 2e⁻', 'H₂(g) + 2 OH⁻', -0.83], ['Mn²⁺ + 2e⁻', 'Mn(s)', -1.19],
    ['Al³⁺ + 3e⁻', 'Al(s)', -1.66], ['Mg²⁺ + 2e⁻', 'Mg(s)', -2.37], ['Na⁺ + e⁻', 'Na(s)', -2.71], ['Ca²⁺ + 2e⁻', 'Ca(s)', -2.87],
    ['Sr²⁺ + 2e⁻', 'Sr(s)', -2.89], ['Ba²⁺ + 2e⁻', 'Ba(s)', -2.91], ['K⁺ + e⁻', 'K(s)', -2.93], ['Rb⁺ + e⁻', 'Rb(s)', -2.98],
    ['Cs⁺ + e⁻', 'Cs(s)', -3.03], ['Li⁺ + e⁻', 'Li(s)', -3.04]
  ];
  // "2 H⁺" → [2, 'H⁺']; "½ O₂(g)" → [0.5, 'O₂(g)']; "2e⁻" → [2, 'e⁻']
  function term(s) {
    s = s.trim();
    let m = s.match(/^(\d*)e⁻$/);
    if (m) return [m[1] ? +m[1] : 1, 'e⁻'];
    m = s.match(/^(\d+|½) (.+)$/);
    return m ? [m[1] === '½' ? 0.5 : +m[1], m[2]] : [1, s];
  }
  const side = s => s.split(' + ').map(term);
  // the species a formula names, without its state or concentration: "Au(s)" → "Au", "H⁺(10⁻⁷ M)" → "H⁺"
  const bare = f => f.replace(/\((s|l|g|aq)\)$/, '').replace(/\(10⁻⁷.M\)$/, '');
  const ignore = f => f === 'e⁻' || f === 'H⁺' || f === 'H₂O' || f === 'OH⁻';
  const TABLE = RAW.map((r, i) => {
    const L = side(r[0]), R = side(r[1]);
    return {
      i, l: r[0], r: r[1], E: r[2], op: r[3] === 'op', L, R,
      n: L.find(t => t[1] === 'e⁻')[0],
      // what is reduced (the oxidizing agents on the left). 2 H⁺ + 2e⁻ ⇌ H₂ is the one row where H⁺ alone is reduced.
      ox: (o => o.length ? o : L.some(t => bare(t[1]) === 'H⁺') && !/10⁻⁷/.test(r[0]) && r[1] === 'H₂(g)' ? ['H⁺'] : o)(L.map(t => bare(t[1])).filter(f => !ignore(f))),
      red: R.map(t => bare(t[1])).filter(f => !ignore(f)),   // what is oxidized (the reducing agents on the right)
      acid: L.some(t => bare(t[1]) === 'H⁺') && !/10⁻⁷/.test(r[0]),
      neutral: /10⁻⁷/.test(r[0] + r[1]),
      basic: /OH⁻/.test(r[0] + r[1]) && !/10⁻⁷/.test(r[0] + r[1])
    };
  });
  const row = (l, r) => TABLE.find(t => t.l === l && (r == null || t.r === r));
  // the half-reaction with this oxidizing agent on the left, reducing agent on the right: rowOf('Cu²⁺', 'Cu')
  const rowOf = (ox, red) => TABLE.find(t => t.ox[0] === ox && t.red.indexOf(red) >= 0 && !t.neutral);

  // ---------- numbers ----------
  const MINUS = '−';
  const fix = (v, d) => { const s = (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d); return s.replace('-', MINUS); };
  const volts = (v, signed) => (signed && v > 0.004 ? '+' : '') + fix(v, 2) + ' V';
  const ecell = (red, ox) => Math.round((red.E - ox.E) * 100) / 100;

  // ---------- equations as terms: [[coef, formula], …] ----------
  const lcm = (a, b) => { const g = (x, y) => y ? g(y, x % y) : x; return a * b / g(a, b); };
  const scale = (T, k) => T.map(([c, f]) => [c * k, f]);
  // a half-reaction as written: reduction (left → right) or oxidation (right → left)
  const half = (r, dir) => dir === 'ox' ? { L: r.R, R: r.L } : { L: r.L, R: r.R };
  // add a reduction and an oxidation so the electrons match, cancel what is on both sides (Hebden V.5)
  function combine(red, ox) {
    const a = half(red, 'red'), b = half(ox, 'ox'), m = lcm(red.n * 2, ox.n * 2) / 2;   // ×2 keeps ½ coefficients whole
    let ka = m / red.n, kb = m / ox.n;
    // fractions (½ O₂): double both until every coefficient is whole
    const whole = T => T.every(([c]) => Math.abs(c - Math.round(c)) < 1e-9);
    while (!(whole(scale(a.L.concat(a.R), ka)) && whole(scale(b.L.concat(b.R), kb)))) { ka *= 2; kb *= 2; }
    const net = {}, order = [];
    const add = (T, s) => T.forEach(([c, f]) => { if (!(f in net)) { net[f] = 0; order.push(f); } net[f] += s * c; });
    add(scale(a.L, ka), 1); add(scale(b.L, kb), 1); add(scale(a.R, ka), -1); add(scale(b.R, kb), -1);
    const L = order.filter(f => net[f] > 1e-9).map(f => [net[f], f]), R = order.filter(f => net[f] < -1e-9).map(f => [-net[f], f]);
    return { L, R, ka, kb, e: red.n * ka };
  }
  const tstr = ([c, f]) => (c === 0.5 ? '½ ' : c !== 1 ? c + (f === 'e⁻' ? '' : ' ') : '') + f;   // 2e⁻, as the table writes it
  const str = T => T.map(tstr).join(' + ');
  const eqStr = (e, arrow) => str(e.L) + (arrow || ' → ') + str(e.R);
  // a half-reaction as a string, as a reduction or an oxidation, times k
  const halfStr = (r, dir, k) => { const h = half(r, dir); return eqStr({ L: scale(h.L, k || 1), R: scale(h.R, k || 1) }); };

  // ---------- will it react? (Hebden V.3) ----------
  // A mixture of species. A row can reduce if every species on its left is there (H⁺ only if the mixture is acidic);
  // it can oxidize if every species on its right is there. Water is left out in Part 1 (Hebden adds it in V.9 and V.10).
  function can(present, r, dir) {
    const need = dir === 'red' ? r.ox : r.red;
    if (r.neutral || !need.length) return false;
    if (r.basic && present.indexOf('OH⁻') < 0) return false;   // a row with OH⁻ in it needs a basic solution
    if (!need.every(f => present.indexOf(f) >= 0)) return false;
    if (dir === 'red' && r.acid && present.indexOf('H⁺') < 0) return false;
    return true;
  }
  // a: what is mixed with b, each a list of species: ['Cu²⁺'], ['MnO₄⁻', 'H⁺']. The reduction must come from one of
  // them and the oxidation from the other. Returns the best pair: the highest reduction and the lowest oxidation.
  function predict(a, b) {
    const tries = [];
    [[a, b], [b, a]].forEach(([p, q]) => {
      const present = a.concat(b);
      const reds = TABLE.filter(r => can(present, r, 'red') && r.ox.some(f => p.indexOf(f) >= 0) && !r.ox.some(f => q.indexOf(f) >= 0 && p.indexOf(f) < 0));
      const oxs = TABLE.filter(r => can(present, r, 'ox') && r.red.some(f => q.indexOf(f) >= 0));
      if (reds.length && oxs.length) tries.push({ red: reds[0], ox: oxs[oxs.length - 1] });
    });
    if (!tries.length) return { possible: false, spont: false, why: 'side' };
    tries.sort((x, y) => (y.red.E - y.ox.E) - (x.red.E - x.ox.E));
    const t = tries[0], E = ecell(t.red, t.ox);
    // a reduction above the oxidation on the table: spontaneous. Equal E° (0.80 and 0.80): no.
    const spont = t.red.i < t.ox.i && E > 0;
    return { possible: true, spont, red: t.red, ox: t.ox, E, eq: spont ? combine(t.red, t.ox) : null };
  }

  // ---------- the species students pick from (Part 1, Will it react?) ----------
  // label, the species it puts in the mixture
  const PICK = [
    ['F₂', ['F₂']], ['Cl₂', ['Cl₂']], ['Br₂', ['Br₂']], ['I₂', ['I₂']], ['Ag⁺', ['Ag⁺']], ['Fe³⁺', ['Fe³⁺']], ['Cu²⁺', ['Cu²⁺']],
    ['H⁺', ['H⁺']], ['Pb²⁺', ['Pb²⁺']], ['Sn²⁺', ['Sn²⁺']], ['Ni²⁺', ['Ni²⁺']], ['Fe²⁺', ['Fe²⁺']], ['Zn²⁺', ['Zn²⁺']],
    ['Al³⁺', ['Al³⁺']], ['Mg²⁺', ['Mg²⁺']], ['Na⁺', ['Na⁺']],
    ['acidic MnO₄⁻', ['MnO₄⁻', 'H⁺']], ['acidic Cr₂O₇²⁻', ['Cr₂O₇²⁻', 'H⁺']], ['acidic NO₃⁻', ['NO₃⁻', 'H⁺']],
    ['Au', ['Au']], ['Ag', ['Ag']], ['Cu', ['Cu']], ['H₂', ['H₂']], ['Pb', ['Pb']], ['Sn', ['Sn']], ['Ni', ['Ni']], ['Fe', ['Fe']],
    ['Zn', ['Zn']], ['Al', ['Al']], ['Mg', ['Mg']], ['Na', ['Na']], ['Li', ['Li']], ['I⁻', ['I⁻']], ['Br⁻', ['Br⁻']], ['Cl⁻', ['Cl⁻']]
  ];
  // the short table drawn on the stage: the rows the Guide uses, in the booklet's order
  const SHORT = [['F₂(g) + 2e⁻'], ['MnO₄⁻ + 8 H⁺ + 5e⁻'], ['Cl₂(g) + 2e⁻'], ['Cr₂O₇²⁻ + 14 H⁺ + 6e⁻'], ['Br₂(l) + 2e⁻'],
    ['NO₃⁻ + 4 H⁺ + 3e⁻'], ['Ag⁺ + e⁻'], ['Fe³⁺ + e⁻'], ['I₂(s) + 2e⁻'], ['Cu²⁺ + 2e⁻', 'Cu(s)'], ['Sn⁴⁺ + 2e⁻'], ['2 H⁺ + 2e⁻'],
    ['Pb²⁺ + 2e⁻'], ['Sn²⁺ + 2e⁻'], ['Ni²⁺ + 2e⁻'], ['Fe²⁺ + 2e⁻'], ['Zn²⁺ + 2e⁻'], ['Al³⁺ + 3e⁻'], ['Mg²⁺ + 2e⁻'], ['Na⁺ + e⁻'], ['Li⁺ + e⁻']]
    .map(([l, r]) => row(l, r));

  // ---------- half-cells for a cell (Part 2) ----------
  // metal (or H₂ on Pt): its row, the solution in its beaker, the solution's colour (null: colourless), the anion
  const CELLS = {
    Ag: { row: rowOf('Ag⁺', 'Ag'), ion: 'Ag⁺', sol: 'AgNO₃', anion: 'NO₃⁻', col: null, name: 'silver' },
    Cu: { row: rowOf('Cu²⁺', 'Cu'), ion: 'Cu²⁺', sol: 'Cu(NO₃)₂', anion: 'NO₃⁻', col: '#2f7fd8', name: 'copper' },
    H: { row: rowOf('H⁺', 'H₂'), ion: 'H⁺', sol: 'HCl', anion: 'Cl⁻', col: null, name: 'hydrogen', gas: true },
    Pb: { row: rowOf('Pb²⁺', 'Pb'), ion: 'Pb²⁺', sol: 'Pb(NO₃)₂', anion: 'NO₃⁻', col: null, name: 'lead' },
    Sn: { row: rowOf('Sn²⁺', 'Sn'), ion: 'Sn²⁺', sol: 'SnSO₄', anion: 'SO₄²⁻', col: null, name: 'tin' },
    Ni: { row: rowOf('Ni²⁺', 'Ni'), ion: 'Ni²⁺', sol: 'Ni(NO₃)₂', anion: 'NO₃⁻', col: '#3fae6a', name: 'nickel' },
    Fe: { row: rowOf('Fe²⁺', 'Fe'), ion: 'Fe²⁺', sol: 'FeSO₄', anion: 'SO₄²⁻', col: '#a9cf8a', name: 'iron' },
    Zn: { row: rowOf('Zn²⁺', 'Zn'), ion: 'Zn²⁺', sol: 'Zn(NO₃)₂', anion: 'NO₃⁻', col: null, name: 'zinc' },
    Al: { row: rowOf('Al³⁺', 'Al'), ion: 'Al³⁺', sol: 'Al(NO₃)₃', anion: 'NO₃⁻', col: null, name: 'aluminum' },
    Mg: { row: rowOf('Mg²⁺', 'Mg'), ion: 'Mg²⁺', sol: 'Mg(NO₃)₂', anion: 'NO₃⁻', col: null, name: 'magnesium' }
  };
  const CELL_KEYS = ['Ag', 'Cu', 'H', 'Pb', 'Sn', 'Ni', 'Fe', 'Zn', 'Al', 'Mg'];
  // a cell set up with anode a and cathode c: E°cell as set up, and whether it runs that way
  function cell(a, c) {
    const A = CELLS[a], C = CELLS[c], E = ecell(C.row, A.row);
    return { a, c, A, C, E, runs: E > 0, eq: combine(E >= 0 ? C.row : A.row, E >= 0 ? A.row : C.row) };
  }

  // ---------- the preferred reactions in a mixture (Part 3: Hebden V.10, V.13) ----------
  // species: what is in the beaker, ionic compounds as their ions: ['K⁺', 'I⁻', 'H₂O']. H₂O in the list: an aqueous
  // solution, so water can be reduced and oxidized too: neutral (the 10⁻⁷ M rows) unless H⁺ is in the list (acidic:
  // 1.23 V and 0.00 V). No H₂O: a molten salt. Every possible reduction is listed from the top of the table down, every
  // possible oxidation from the bottom up; the preferred pair is the highest reduction and the lowest oxidation (in an
  // electrolytic cell, the pair that needs the least voltage). Left out, as Hebden leaves them out: rows through Cu⁺
  // (unless Cu⁺ is there), SO₄²⁻ to S₂O₈²⁻ (SO₄²⁻ is a spectator in neutral solution), and oxidations that need water and
  // make H⁺ (Cl⁻ to ClO₄⁻).
  // Overpotential (the Data Booklet's bracket): with Cl⁻ or Br⁻ there, Cl₂ or Br₂ forms at the anode instead of O₂.
  const W_RED_N = row('2 H₂O + 2e⁻', 'H₂(g) + 2 OH⁻(10⁻⁷' + NB + 'M)'), W_OX_N = TABLE.find(r => r.op && r.E === 0.82);
  const W_RED_A = row('2 H⁺ + 2e⁻'), W_OX_A = row('½ O₂(g) + 2 H⁺ + 2e⁻');
  const isWater = r => r === W_RED_N || r === W_OX_N || r === W_RED_A || r === W_OX_A;
  function electro(species) {
    const aq = species.indexOf('H₂O') >= 0, acid = species.indexOf('H⁺') >= 0;
    const skip = r => (/Cu⁺/.test(r.l + r.r) && species.indexOf('Cu⁺') < 0) || r.l === 'S₂O₈²⁻ + 2e⁻';
    let reds = TABLE.filter(r => !skip(r) && !isWater(r) && can(species, r, 'red'));
    let oxs = TABLE.filter(r => !skip(r) && !isWater(r) && !r.acid && can(species, r, 'ox'));   // not Cl⁻ to ClO₄⁻ and the like
    if (aq) {
      reds.push(acid ? W_RED_A : W_RED_N); oxs.push(acid ? W_OX_A : W_OX_N);
      reds.sort((a, b) => a.i - b.i); oxs.sort((a, b) => a.i - b.i);
    }
    if (!reds.length || !oxs.length) return { reds, oxs, possible: false };
    const red = reds[0];
    let ox = oxs[oxs.length - 1], exc = null;
    if (isWater(ox)) {
      const hal = oxs.filter(r => r.l === 'Cl₂(g) + 2e⁻' || r.l === 'Br₂(l) + 2e⁻');
      if (hal.length) { exc = ox; ox = hal[hal.length - 1]; }
    }
    const E = ecell(red, ox);
    return { reds, oxs, red, ox, exc, E, possible: true, spont: red.i < ox.i && E > 0, eq: combine(red, ox), water: aq, acid };
  }

  // ---------- running down (Part 2): the cell's voltage as [Cu²⁺] falls and [Zn²⁺] rises ----------
  // Qualitative in the Guide (Hebden); computed here with the Nernst equation so the curve is real.
  // s 0 … 1: the run. Most of it uses up Cu²⁺ steadily (1 M → 0.01 M); the end follows it down to equilibrium.
  // at equilibrium E = 0: 0.34 + 0.0296 log[Cu²⁺] = −0.76 + 0.0296 log 2 (all the Cu²⁺ used, [Zn²⁺] = 2 M)
  const EQ_LOG_CU = (-0.76 + 0.0592 / 2 * Math.log10(2) - 0.34) / (0.0592 / 2);
  function rundown(s) {
    const k = Math.max(0, Math.min(1, s));
    let cu, x;
    if (k < 0.7) { x = 0.99 * k / 0.7; cu = 1 - x; }
    else { cu = Math.pow(10, -2 + (k - 0.7) / 0.3 * (EQ_LOG_CU + 2)); x = 1 - cu; }
    const zn = 1 + x, n = 2;
    const Ered = 0.34 + 0.0592 / n * Math.log10(cu), Eox = -0.76 + 0.0592 / n * Math.log10(zn);
    return { cu, zn, Ered, Eox, E: Math.max(0, Ered - Eox) };
  }

  // ---------- Part 4 (AP): ΔG°, K, mass plated ----------
  const F = 96500, R = 8.314, T = 298;
  const dG = (n, E) => -n * F * E;                      // J
  const logK = (n, E) => n * E / 0.0592;
  const sci = (v, sig) => {
    if (v === 0) return '0';
    const e = Math.floor(Math.log10(Math.abs(v)) + 1e-12); let m = v / Math.pow(10, e);
    let ms = m.toFixed((sig || 2) - 1);
    if (Math.abs(+ms) >= 10) { ms = (m / 10).toFixed((sig || 2) - 1); return (ms + ' × 10' + sup(e + 1)).replace('-', MINUS); }
    return (ms + ' × 10' + sup(e)).replace('-', MINUS);
  };
  const sup = e => String(e).split('').map(c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');

  // ---------- molar masses (Data Booklet) ----------
  const MASS = { Cu: 63.5, Ag: 107.9, Zn: 65.4, Ni: 58.7, Fe: 55.8, Pb: 207.2, Al: 27.0, Mg: 24.3, Sn: 118.7 };

  global.EcChem = { TABLE, row, rowOf, SHORT, PICK, predict, combine, half, halfStr, eqStr, str, tstr, scale, ecell, volts, fix,
    CELLS, CELL_KEYS, cell, rundown, F, R, T, dG, logK, sci, MASS, MINUS, electro, isWater, W_RED_N, W_OX_N, W_RED_A, W_OX_A };
})(window);
