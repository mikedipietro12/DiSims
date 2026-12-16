/* Kinetics, Guide 1 (guide-1.html): every model and number in one place, so dev/guide-test.js can check them.
   Build plan: docs/designpowers/plans/2026-12-10-guide-1-plan.md (sensor models, worked answers, data sets).
   Molar masses from the Data Booklet (docs/reference/chem12-data-booklet.md), one decimal. */
(function (global) {
  'use strict';
  const LN10 = Math.log(10);

  // ---------- numbers as they are written ----------
  // two significant figures, a trailing zero kept (−0.0090), a real minus sign
  const sig = (v, n) => (v < 0 ? '−' : '') + Math.abs(v).toPrecision(n || 2).replace(/e\+?(-?\d+)$/, (m, e) => ' × 10' + sup(e));
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = e => String(e).replace('-', '⁻').replace(/\d/g, d => SUP[d]);
  // scientific notation with Unicode powers: 2.7 × 10⁻⁹
  function sci(v, n) {
    if (v === 0) return '0';
    let e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    let s = Math.abs(m).toFixed((n || 2) - 1);
    if (+s >= 10) { e++; s = (Math.abs(m) / 10).toFixed((n || 2) - 1); }
    return (v < 0 ? '−' : '') + s + ' × 10' + sup(e);
  }
  // the same, as HTML (10<sup>−9</sup>)
  const sciHTML = (v, n) => sci(v, n).replace(/10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (m, p) => '10<sup>' + [...p].map(c => c === '⁻' ? '−' : SUP.indexOf(c)).join('') + '</sup>');

  // ---------- a smooth curve through readings: monotone cubic (Fritsch–Carlson) ----------
  // The line passes through every reading and never overshoots, so a tangent at a reading is the curve's own slope there.
  function curve(ts, ys) {
    const n = ts.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (ts[i + 1] - ts[i]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
    for (let i = 0; i < n - 1; i++) {   // keep it monotone
      if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
    }
    const seg = t => { let i = 0; while (i < n - 2 && t > ts[i + 1]) i++; return i; };
    function f(t) {
      t = Math.max(ts[0], Math.min(ts[n - 1], t));
      const i = seg(t), h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * m[i + 1];
    }
    function df(t) {
      t = Math.max(ts[0], Math.min(ts[n - 1], t));
      const i = seg(t), h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u;
      return ((6 * u2 - 6 * u) * ys[i] + (3 * u2 - 4 * u + 1) * h * m[i] + (-6 * u2 + 6 * u) * ys[i + 1] + (3 * u2 - 2 * u) * h * m[i + 1]) / h;
    }
    return { f, df, ts, ys };
  }

  // ---------- Part 1.1: the [H₂] readings (the teacher's plan, 1.1b) ----------
  const H2 = { ts: [0, 100, 200, 300, 400, 500, 600], ys: [2.45, 1.55, 1.00, 0.68, 0.47, 0.36, 0.26] };
  Object.assign(H2, curve(H2.ts, H2.ys));
  H2.avg = (a, b) => (H2.f(b) - H2.f(a)) / (b - a);   // mol/L·s

  // ---------- Part 1.1: the plan's four data sets ("Are these rate graphs?") ----------
  const FOUR = {
    temp: { xs: [18, 28, 42, 49], ys: [12.5, 17.5, 31.5, 50] },                        // reaction rate (/s) vs °C
    time: { xs: [0, 10, 20, 30, 40, 50, 60, 70, 80], ys: [0, 9, 9, 9, 6, 4, 5, 3, 0] },  // rate (cm³/s) vs time (s)
    table: { t: ['0.00', '1.00', '3.50', '7.00', '12.00'], A: ['0.050', '0.040', '0.030', '0.020', '0.010'], B: ['0.00', '0.010', '0.020', '0.030', '0.040'] },
    vol: [   // volume of H₂ collected (mL) vs time (s), three acid concentrations
      { lab: '0.750 M', ts: [0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260], ys: [0, 6, 12, 18, 24, 29.5, 34, 37, 38.5, 40, 40.5, 41, 41.5, 42] },
      { lab: '1.00 M', ts: [0, 20, 40, 60, 80, 100, 120], ys: [0, 13, 24, 33.5, 38.5, 40.5, 42.5] },
      { lab: '1.50 M', ts: [0, 20, 40, 60], ys: [0, 19.5, 36.5, 39.5] }
    ]
  };
  FOUR.vol.forEach(s => Object.assign(s, curve(s.ts, s.ys)));

  // ---------- Part 1.1: the sensor bench (plan: "Sensor models") ----------
  // span: the reaction time the run shows (s), every: one reading per `every` s. f(t) the reading, df(t) its slope.
  const ex = (k, t) => Math.exp(-k * t);
  const SENSORS = [
    { key: 'ph', name: 'pH probe', rxn: 'CaCO₃(s) + 2 HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)', what: 'CaCO₃ chips in 0.100 M HCl',
      // first order in H₃O⁺: [H₃O⁺] = 0.100 e^(−0.008t), so pH = 1.00 + 0.008t ÷ ln 10 (a straight line)
      f: t => -Math.log10(0.100 * ex(0.008, t)), df: () => 0.008 / LN10, span: 300, every: 15, unit: 'pH', rate: 'pH units/s',
      y: [0.8, 2.2], yt: [1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 2.2], yf: v => v.toFixed(1), yl: 'pH', up: true,
      why: 'H₃O⁺ is used up, so [H₃O⁺] falls and the pH goes up.' },
    { key: 'co2', name: 'CO₂ sensor', rxn: 'H⁺(aq) + HCO₃⁻(aq) → H₂O(l) + CO₂(g)', what: '¼ Alka-Seltzer tablet, sealed 2.0 L bottle',
      // citric acid limits: 0.0039 mol CO₂ (0.096 L) into 2.0 L of air, from 400 ppm to 48 000 ppm
      f: t => 400 + 47600 * (1 - ex(0.020, t)), df: t => 47600 * 0.020 * ex(0.020, t), span: 240, every: 12, unit: 'ppm', rate: 'ppm/s',
      y: [0, 50000], yt: [0, 10000, 20000, 30000, 40000, 50000], yf: v => (v / 1000) + 'k', yl: 'CO₂ (ppm)', up: true,
      why: 'CO₂ gas is made and fills the bottle, so the CO₂ reading goes up.' },
    { key: 'o2', name: 'O₂ sensor', rxn: '2 NaOCl(aq) → 2 NaCl(aq) + O₂(g)', what: '5.0 mL bleach with Co(NO₃)₂ catalyst, sealed 1.0 L bottle',
      // the bleach kinetics lab (teacher 2026-12-10: not H₂O₂ and yeast): 5.0 mL × 0.70 M NaOCl → 0.0035 mol O₂ (0.086 L)
      // into 1.0 L of air: (0.209 + 0.086) ÷ 1.086 = 27.2 % O₂
      f: t => 20.9 + 6.3 * (1 - ex(0.010, t)), df: t => 6.3 * 0.010 * ex(0.010, t), span: 300, every: 15, unit: '% O₂', rate: '% O₂/s',
      y: [20, 30], yt: [20, 22, 24, 26, 28, 30], yf: v => String(v), yl: 'O₂ (%)', up: true,
      why: 'The bleach breaks down and gives off O₂ gas, which fills the bottle, so the O₂ reading goes up.' },
    { key: 'cond', name: 'Conductivity probe', rxn: 'Mg(s) + 2 HCl(aq) → MgCl₂(aq) + H₂(g)', what: 'Mg ribbon (in excess) in 0.050 M HCl',
      // 0.050 M HCl × 426 S·cm²/mol = 21 300 µS/cm; all used: 0.025 M MgCl₂ × 258 = 6 450 µS/cm
      f: t => 6450 + 14850 * ex(0.010, t), df: t => -14850 * 0.010 * ex(0.010, t), span: 300, every: 15, unit: 'µS/cm', rate: 'µS/cm·s',
      y: [0, 24000], yt: [0, 4000, 8000, 12000, 16000, 20000, 24000], yf: v => (v / 1000) + 'k', yl: 'Conductivity (µS/cm)', up: false,
      why: 'H₃O⁺ ions are used up and fewer ions are left (and Mg²⁺ carries less current than H₃O⁺), so the conductivity goes down.' },
    { key: 'mass', name: 'Digital balance', rxn: 'CaCO₃(s) + 2 HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)', what: '2.00 g CaCO₃ in 50.0 mL of 1.0 M HCl',
      // 0.0200 mol CaCO₃ → 0.0200 mol CO₂ × 44.0 g/mol = 0.879 g lost
      f: t => 152.40 - 0.879 * (1 - ex(0.012, t)), df: t => -0.879 * 0.012 * ex(0.012, t), span: 300, every: 15, unit: 'g', rate: 'g/s',
      y: [151.4, 152.5], yt: [151.4, 151.6, 151.8, 152.0, 152.2, 152.4], yf: v => v.toFixed(1), yl: 'Mass (g)', up: false,
      why: 'CO₂ gas escapes into the air, so the mass on the balance goes down.' },
    { key: 'color', name: 'Colorimeter', rxn: 'crystal violet⁺(aq) + OH⁻(aq) → colourless product', what: 'crystal violet in 0.020 M NaOH',
      // pseudo-first order: A = 0.800 e^(−0.0040t)
      f: t => 0.800 * ex(0.0040, t), df: t => -0.800 * 0.0040 * ex(0.0040, t), span: 600, every: 30, unit: '', rate: '/s',
      y: [0, 0.9], yt: [0, 0.2, 0.4, 0.6, 0.8], yf: v => v.toFixed(1), yl: 'Absorbance', up: false,
      why: 'The violet colour fades, so less light is absorbed and the absorbance goes down.' },
    { key: 'temp', name: 'Temperature probe', rxn: 'Mg(s) + 2 HCl(aq) → MgCl₂(aq) + H₂(g) + heat', what: '0.50 g Mg in 100 mL of 1.0 M HCl',
      // 0.0206 mol Mg × 467 kJ/mol = 9.6 kJ into 100 g of water (no heat lost): +23.0 °C
      f: t => 21.0 + 23.0 * (1 - ex(0.015, t)), df: t => 23.0 * 0.015 * ex(0.015, t), span: 300, every: 15, unit: '°C', rate: '°C/s',
      y: [15, 50], yt: [15, 20, 25, 30, 35, 40, 45, 50], yf: v => String(v), yl: 'Temperature (°C)', up: true,
      why: 'The reaction is exothermic: it releases heat into the water, so the temperature goes up.' }
  ];
  const sensor = k => SENSORS.find(s => s.key === k);

  // ---------- Part 1.1: one reaction measured every way (the teacher's old lesson: Cu + HNO₃, DISCOVERY.md I.2) ----------
  // A 2.50 g copper penny in 20.0 mL of 15.8 M (concentrated) HNO₃. Fraction reacted x = 1 − e^(−0.012t): 97% in 300 s.
  // Cu 63.5, NO₂ 46.0 g/mol: 0.0394 mol Cu uses 0.157 mol HNO₃ (of 0.316) and makes 0.0787 mol NO₂.
  // The colorimeter is made up (teacher 2026-12-14: "fake the colorimeter one"); the pressure sensor replaces the CO₂ and
  // O₂ sensors, which have nothing to read here (teacher 2026-12-14).
  const CU = { k: 0.012, mol: 2.50 / 63.5 };
  CU.x = t => 1 - ex(CU.k, t); CU.dx = t => CU.k * ex(CU.k, t);
  CU.h3o = t => 15.8 - 4 * CU.mol / 0.0200 * CU.x(t);   // mol/L, the volume taken as 20.0 mL throughout
  const CU_RXN = 'Cu(s) + 4 HNO₃(aq) → Cu(NO₃)₂(aq) + 2 NO₂(g) + 2 H₂O(l)', CU_WHAT = 'a 2.50 g copper penny in 20.0 mL of 15.8 M HNO₃';
  const cuS = (o, m) => Object.assign({ rxn: CU_RXN, what: CU_WHAT, span: 300, every: 15, f: t => o.f0 + m * CU.x(t), df: t => m * CU.dx(t) }, o);
  const CU_SENSORS = [
    // beaker 32.00 g + acid 20.0 mL × 1.41 g/mL + penny 2.50 g = 62.70 g; NO₂ lost: 0.0787 mol × 46.0 g/mol = 3.62 g
    cuS({ key: 'mass', name: 'Digital balance', f0: 62.70, rate: 'g/s', y: [58, 64], yt: [58, 59, 60, 61, 62, 63, 64], yf: v => String(v), yl: 'Mass (g)',
      read: v => v.toFixed(2), unit: 'g', up: false,
      why: 'NO₂ gas escapes into the air, so the mass goes down. The copper does not leave: it dissolves as Cu²⁺ ions.' }, -2 * CU.mol * 46.0),
    // sealed 2.0 L flask, 1.98 L of air over the acid, 25 °C: 0.0787 mol × 8.314 × 298 ÷ 1.98 L = 98.5 kPa more
    cuS({ key: 'pres', name: 'Pressure sensor', what: CU_WHAT + ', sealed 2.0 L flask', f0: 101.3, rate: 'kPa/s', y: [0, 250], yt: [0, 50, 100, 150, 200, 250], yf: v => String(v), yl: 'Pressure (kPa)',
      read: v => v.toFixed(1), unit: 'kPa', up: true,
      why: 'NO₂ gas is made inside a sealed flask, so the pressure goes up.' }, 2 * CU.mol * 8.314 * 298 / 1.98),
    // the ions model: each Cu uses 4 H₃O⁺ and 2 NO₃⁻ and makes 1 Cu²⁺. 15.8 M × 421 S·cm²/mol → 7.9 M × 421 + 1.97 M × 250,
    // a 42% drop, set at 520 mS/cm to start
    cuS({ key: 'cond', name: 'Conductivity probe', f0: 520, rate: 'mS/cm·s', y: [0, 600], yt: [0, 100, 200, 300, 400, 500, 600], yf: v => String(v), yl: 'Conductivity (mS/cm)',
      read: v => v.toFixed(0), unit: 'mS/cm', up: false,
      why: 'For each Cu that reacts, 4 H₃O⁺ and 2 NO₃⁻ ions are used up and only 1 Cu²⁺ ion is made. Fewer ions are left, so the conductivity goes down.' }, -520 * 0.42),
    // made up: the solution turns blue-green, read in red light
    cuS({ key: 'color', name: 'Colorimeter', f0: 0.030, rate: '/s', y: [0, 0.9], yt: [0, 0.2, 0.4, 0.6, 0.8], yf: v => v.toFixed(1), yl: 'Absorbance',
      read: v => v.toFixed(3), unit: 'A', up: true,
      why: 'Blue Cu²⁺ ions are made, so the solution turns blue-green and absorbs more light: the absorbance goes up.' }, 0.720),
    // H₃O⁺ from 15.8 M to 7.9 M: pH −1.20 → −0.90 (a very strong acid: its pH is below 0)
    { key: 'ph', name: 'pH probe', rxn: CU_RXN, what: CU_WHAT, span: 300, every: 15,
      f: t => -Math.log10(CU.h3o(t)), df: t => 4 * CU.mol / 0.0200 * CU.dx(t) / (CU.h3o(t) * LN10), rate: 'pH units/s',
      y: [-1.3, -0.8], yt: [-1.3, -1.2, -1.1, -1.0, -0.9, -0.8], yf: v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(1), yl: 'pH',
      read: v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2), unit: 'pH', up: true,
      why: 'H₃O⁺ is used up, so [H₃O⁺] falls and the pH goes up. This acid is so concentrated that its pH is below 0.' },
    // ΔH ≈ −30 kJ per mol Cu: 0.0394 mol × 30 kJ = 1.2 kJ into 28 g of acid (4.18 J/g·°C, no heat lost): about +10 °C
    cuS({ key: 'temp', name: 'Temperature probe', f0: 21.0, rate: '°C/s', y: [15, 35], yt: [15, 20, 25, 30, 35], yf: v => String(v), yl: 'Temperature (°C)',
      read: v => v.toFixed(1), unit: '°C', up: true,
      why: 'The reaction is exothermic: it releases heat into the acid, so the temperature goes up.' }, 10.0)
  ];
  const cuSensor = k => CU_SENSORS.find(s => s.key === k);

  // ---------- Part 1.1: worked answers ----------
  const MG = 24.3, NH3 = 17.0;
  const WORK = {
    mgRate: 0.84 / 3.5,                         // g Mg/min
    mgMolS: 0.84 / 3.5 / MG / 60,               // mol Mg/s
    znTime: 12.0 / 0.150,                       // s
    o2Rate: 0.86 / 2,                           // mol O₂/min
    nh3Rate: 0.090 * 2 / 3 * NH3,               // g NH₃/s
    h2Whole: (0.26 - 2.45) / 600                // mol/L·s
  };

  // ---------- Parts 1.3, 1.4: the share of particles with at least Ea ----------
  // 3D Maxwell–Boltzmann energies: F(x) = erfc(√x) + 2√(x/π) e^(−x), x = Ea ÷ RT
  function erfc(z) {
    if (z > 3) { const z2 = z * z; return Math.exp(-z2) / (z * Math.sqrt(Math.PI)) * (1 - 1 / (2 * z2) + 3 / (4 * z2 * z2)); }
    const t = 1 / (1 + 0.3275911 * z);
    return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z);
  }
  const frac = (Ea, T) => { const x = Ea * 1000 / (8.314 * T); return erfc(Math.sqrt(x)) + 2 * Math.sqrt(x / Math.PI) * Math.exp(-x); };
  const EA = 53, EA_CAT = 30, DH = -40;      // kJ: a 10 °C rise from 25 °C doubles the share past Ea

  // ---------- Part 1.3: reading a PE diagram (our own) ----------
  const READ = { react: 40, top: 110, prod: 70 };   // kJ
  READ.eaF = READ.top - READ.react; READ.eaR = READ.top - READ.prod; READ.dH = READ.prod - READ.react;

  // ---------- Part 1.4: mechanisms ----------
  // a species: [coefficient, formula]. Steps add; a species on both sides cancels.
  const MECH = {
    hbr: { steps: [
      { l: [[1, 'HBr'], [1, 'O₂']], r: [[1, 'HOOBr']], tag: 'slow' },
      { l: [[1, 'HOOBr'], [1, 'HBr']], r: [[2, 'HOBr']], tag: 'fast' },
      { l: [[2, 'HOBr'], [2, 'HBr']], r: [[2, 'H₂O'], [2, 'Br₂']], tag: 'fast' }
    ], overall: { l: [[4, 'HBr'], [1, 'O₂']], r: [[2, 'H₂O'], [2, 'Br₂']] } },
    ocl: { steps: [
      { l: [[1, 'OCl⁻'], [1, 'H₂O']], r: [[1, 'HOCl'], [1, 'OH⁻']] },
      { l: [[1, 'HOCl'], [1, 'I⁻']], r: [[1, 'HOI'], [1, 'Cl⁻']] },
      { l: [[1, 'HOI'], [1, 'OH⁻']], r: [[1, 'OI⁻'], [1, 'H₂O']] }
    ], overall: { l: [[1, 'OCl⁻'], [1, 'I⁻']], r: [[1, 'OI⁻'], [1, 'Cl⁻']] } },
    iodide: { steps: [
      { l: [[1, 'H₂O₂'], [1, 'I⁻']], r: [[1, 'HOI'], [1, 'OH⁻']], tag: 'slow' },
      { l: [[1, 'HOI'], [1, 'I⁻']], r: [[1, 'I₂'], [1, 'OH⁻']], tag: 'fast' },
      { l: [[2, 'OH⁻'], [2, 'H⁺']], r: [[2, 'H₂O']], tag: 'fast' }
    ], overall: { l: [[2, 'I⁻'], [1, 'H₂O₂'], [2, 'H⁺']], r: [[1, 'I₂'], [2, 'H₂O']] } },
    ozone: { steps: [
      { l: [[1, 'Cl'], [1, 'O₃']], r: [[1, 'ClO'], [1, 'O₂']] },
      { l: [[1, 'ClO'], [1, 'O']], r: [[1, 'Cl'], [1, 'O₂']] }
    ], overall: { l: [[1, 'O₃'], [1, 'O']], r: [[2, 'O₂']] } },
    so3: { steps: [
      { l: [[2, 'SO₂'], [2, 'V₂O₅']], r: [[2, 'SO₃'], [2, 'V₂O₄']] },
      { l: [[2, 'V₂O₄'], [1, 'O₂']], r: [[2, 'V₂O₅']] }
    ], overall: { l: [[2, 'SO₂'], [1, 'O₂']], r: [[2, 'SO₃']] } },
    formic: { steps: [
      { l: [[1, 'HCOOH'], [1, 'H⁺']], r: [[1, 'HCOOH₂⁺']] },
      { l: [[1, 'HCOOH₂⁺']], r: [[1, 'HCO⁺'], [1, 'H₂O']] },
      { l: [[1, 'HCO⁺']], r: [[1, 'CO'], [1, 'H⁺']] }
    ], overall: { l: [[1, 'HCOOH']], r: [[1, 'CO'], [1, 'H₂O']] } },
    no2: { steps: [
      { l: [[1, 'NO₂'], [1, 'NO₂']], r: [[1, 'NO₃'], [1, 'NO']], tag: 'slow' },
      { l: [[1, 'NO₃'], [1, 'CO']], r: [[1, 'NO₂'], [1, 'CO₂']], tag: 'fast' }
    ], overall: { l: [[1, 'NO₂'], [1, 'CO']], r: [[1, 'NO'], [1, 'CO₂']] } }
  };
  // what each species does across the steps: made first then used (intermediate), used first then made (catalyst)
  function roles(m) {
    const first = {}, net = {};
    m.steps.forEach((s, i) => {
      s.l.forEach(([c, f]) => { net[f] = (net[f] || 0) - c; if (!(f in first)) first[f] = 'used'; });
      s.r.forEach(([c, f]) => { net[f] = (net[f] || 0) + c; if (!(f in first)) first[f] = 'made'; });
    });
    const out = {};
    Object.keys(net).forEach(f => { if (Math.abs(net[f]) < 1e-9) out[f] = first[f] === 'made' ? 'intermediate' : 'catalyst'; });
    return { roles: out, net };
  }
  // the overall equation the steps add up to, as { l, r } in the order the species first appear
  function overall(m) {
    const { net } = roles(m), l = [], r = [];
    Object.keys(net).forEach(f => { if (net[f] < -1e-9) l.push([-net[f], f]); else if (net[f] > 1e-9) r.push([net[f], f]); });
    return { l, r };
  }
  // the activated complex of a step holds every atom of the step's reactants. Its formula is written the way Hebden
  // writes it (stored with the step as cx); atoms() lets the self-test check that the atoms add up.
  function atoms(f, c, tot) {
    tot = tot || {};
    const s = f.replace(/[⁺⁻]/g, '').replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d));
    s.replace(/([A-Z][a-z]?)(\d*)/g, (m, e, n) => { tot[e] = (tot[e] || 0) + (n ? +n : 1) * (c || 1); return m; });
    return tot;
  }
  const stepAtoms = step => step.l.reduce((tot, [c, f]) => atoms(f, c, tot), {});
  const sameAtoms = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => a[k] === b[k]);
  MECH.hbr.steps[0].cx = 'HO₂Br'; MECH.hbr.steps[1].cx = 'H₂O₂Br₂'; MECH.hbr.steps[2].cx = 'H₄O₂Br₄';
  MECH.no2.steps[0].cx = 'N₂O₄'; MECH.no2.steps[1].cx = 'NCO₄';

  global.KinChem = { sig, sci, sciHTML, curve, H2, FOUR, SENSORS, sensor, CU, CU_SENSORS, cuSensor, WORK, erfc, frac, EA, EA_CAT, DH, READ, MECH, roles, overall, atoms, stepAtoms, sameAtoms, MG, NH3 };
})(window);
