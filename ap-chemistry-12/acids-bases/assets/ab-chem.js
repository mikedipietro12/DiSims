/* AbChem: the numbers behind the Acids and Bases Guides. Every value is from the BC Chemistry 12 Data Booklet
   (docs/reference/chem12-data-booklet.md): Ka from the table on p. 6, atomic masses to one decimal.
   Kw = 1.00 × 10⁻¹⁴ at 25 °C (Hebden IV.7). Pictures use the exact quadratic; worked steps use Hebden's
   assumption ([HA] − x ≈ [HA]) and say so. */
(function (global) {
  'use strict';
  const KW = 1.00e-14;
  // Ka (booklet p. 6). Strong acids have no Ka: they are 100% ionized.
  const KA = {
    HIO3: 1.7e-1, H2C2O4: 5.9e-2, H2SO3: 1.5e-2, HSO4: 1.2e-2, H3PO4: 7.5e-3, FeH2O6: 6.0e-3, H3C6H5O7: 7.1e-4,
    HNO2: 4.6e-4, HF: 3.5e-4, HCOOH: 1.8e-4, CrH2O6: 1.5e-4, C6H5COOH: 6.5e-5, HC2O4: 6.4e-5, CH3COOH: 1.8e-5,
    H2C6H5O7: 1.7e-5, AlH2O6: 1.4e-5, H2CO3: 4.3e-7, HC6H5O7: 4.1e-7, HSO3: 1.0e-7, H2S: 9.1e-8, H2PO4: 6.2e-8,
    H3BO3: 7.3e-10, NH4: 5.6e-10, HCN: 4.9e-10, C6H5OH: 1.3e-10, HCO3: 5.6e-11, H2O2: 2.4e-12, HPO4: 2.2e-13
  };
  const STRONG_ACIDS = ['HClO₄', 'HI', 'HBr', 'HCl', 'HNO₃', 'H₂SO₄'];
  const MASS = { H: 1.0, Li: 6.9, C: 12.0, N: 14.0, O: 16.0, F: 19.0, Na: 23.0, Mg: 24.3, Al: 27.0, P: 31.0, S: 32.1, Cl: 35.5, K: 39.1, Ca: 40.1, Cr: 52.0, Br: 79.9, Sr: 87.6, Ba: 137.3 };

  // exact [H₃O⁺] from a weak acid HA of starting concentration c: x² / (c − x) = Ka
  const weakH = (Ka, c) => (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2;
  const ionizedFraction = (Ka, c) => weakH(Ka, c) / c;
  const pH = h => -Math.log10(h);
  const fromP = p => Math.pow(10, -p);

  // Kb of a base from the Ka of its conjugate acid (Hebden IV.9): Ka × Kb = Kw
  const kb = KaConj => KW / KaConj;
  // proton competition (Hebden IV.10): Keq = Ka(reactant acid) ÷ Ka(product acid)
  const keq = (KaReactantAcid, KaProductAcid) => KaReactantAcid / KaProductAcid;
  // exact [OH⁻] from a weak base of starting concentration c: x² / (c − x) = Kb
  const weakOH = (Kb, c) => weakH(Kb, c);

  // formula mass from an element count, e.g. { Na: 1, O: 1, H: 1 }
  const molarMass = counts => Object.keys(counts).reduce((s, k) => s + MASS[k] * counts[k], 0);

  // n.nn × 10^e for display: { m: '4.2', e: -3 }
  function sci(v, sig) {
    sig = sig || 2;
    const e = Math.floor(Math.log10(Math.abs(v)) + 1e-12);
    let m = (v / Math.pow(10, e)).toFixed(sig - 1);
    if (+m >= 10) return sci(v * 1.0000001, sig);
    return { m, e };
  }

  // A titration curve, exact at every volume (Guide 3, Hebden IV.18). The charge balance is solved for [H₃O⁺]:
  //   acid in the flask, NaOH added:  [H₃O⁺] + [Na⁺] = [A⁻] + [OH⁻]
  //   base in the flask, HCl added:   [H₃O⁺] + [BH⁺] = [Cl⁻] + [OH⁻]
  // spec: { analyte: 'acid' | 'base', Ka (the weak acid's Ka, or for a base the Ka of its conjugate acid; null when
  // strong), c (mol/L) and V (mL) in the flask, ct (mol/L) of the titrant }. Volumes in mL.
  function titration(spec) {
    const { analyte, Ka, c, V, ct } = spec, veq = c * V / ct;
    function phAt(v) {
      const Vt = V + v, A = c * V / Vt, T = ct * v / Vt;   // the analyte and the titrant ion, both diluted
      const f = p => {
        const h = Math.pow(10, -p), oh = KW / h;
        if (analyte === 'acid') return h + T - (Ka == null ? A : A * Ka / (Ka + h)) - oh;
        return h + (Ka == null ? A : A * h / (h + Ka)) - T - oh;
      };
      let lo = -2, hi = 16;                                   // f falls as the pH rises
      for (let i = 0; i < 64; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
      return (lo + hi) / 2;
    }
    // points for drawing: even steps, with extra ones around the equivalence point where the pH jumps
    function curve(vMax, n) {
      const out = [];
      for (let i = 0; i <= n; i++) out.push(vMax * i / n);
      for (let d = -0.6; d <= 0.6; d += 0.01) if (veq + d > 0 && veq + d < vMax) out.push(veq + d);
      return out.sort((a, b) => a - b).map(v => [v, phAt(v)]);
    }
    return { spec, veq, phAt, curve };
  }

  // ---------- Guide 4 ----------
  // Acid-base indicators (booklet p. 7): the pH range of the colour change and the colour on each side. The end point is
  // the middle of the range (Hebden IV.17), so pKa = (lo + hi) ÷ 2. Thymol blue changes twice; each change has its own row.
  const IND = {
    methylViolet: { name: 'Methyl violet', lo: 0.0, hi: 1.6, acid: 'yellow', base: 'blue' },
    thymolBlueA: { name: 'Thymol blue', lo: 1.2, hi: 2.8, acid: 'red', base: 'yellow' },
    orangeIV: { name: 'Orange IV', lo: 1.4, hi: 2.8, acid: 'red', base: 'yellow' },
    methylOrange: { name: 'Methyl orange', lo: 3.2, hi: 4.4, acid: 'red', base: 'yellow' },
    bromcresolGreen: { name: 'Bromcresol green', lo: 3.8, hi: 5.4, acid: 'yellow', base: 'blue' },
    methylRed: { name: 'Methyl red', lo: 4.8, hi: 6.0, acid: 'red', base: 'yellow' },
    chlorophenolRed: { name: 'Chlorophenol red', lo: 5.2, hi: 6.8, acid: 'yellow', base: 'red' },
    bromthymolBlue: { name: 'Bromthymol blue', lo: 6.0, hi: 7.6, acid: 'yellow', base: 'blue' },
    phenolRed: { name: 'Phenol red', lo: 6.6, hi: 8.0, acid: 'yellow', base: 'red' },
    neutralRed: { name: 'Neutral red', lo: 6.8, hi: 8.0, acid: 'red', base: 'amber' },
    thymolBlueB: { name: 'Thymol blue', lo: 8.0, hi: 9.6, acid: 'yellow', base: 'blue' },
    phenolphthalein: { name: 'Phenolphthalein', lo: 8.2, hi: 10.0, acid: 'colourless', base: 'pink' },
    thymolphthalein: { name: 'Thymolphthalein', lo: 9.4, hi: 10.6, acid: 'colourless', base: 'blue' },
    alizarinYellow: { name: 'Alizarin yellow', lo: 10.1, hi: 12.0, acid: 'yellow', base: 'red' },
    indigoCarmine: { name: 'Indigo carmine', lo: 11.4, hi: 13.0, acid: 'blue', base: 'yellow' }
  };
  Object.keys(IND).forEach(k => { IND[k].key = k; IND[k].pKa = (IND[k].lo + IND[k].hi) / 2; });
  // the share of the indicator in its base form (In⁻) at a pH: [In⁻] ÷ ([HIn] + [In⁻]) from Ka, with pKa the middle
  // of the range. It is 0.1 to 0.9 across about 2 pH units, as the booklet's ranges are
  const indFrac = (ind, ph) => 1 / (1 + Math.pow(10, ind.pKa - ph));
  // What we see: below the range the acid colour, above it the base colour (Hebden IV.17)
  const indSide = (ind, ph) => ph < ind.lo ? ind.acid : ph > ind.hi ? ind.base : 'between';

  // Ksp (booklet p. 5), the ones Part 4.2 uses
  const KSP = { SrF2: 4.3e-9, MgOH2: 5.6e-12, FeOH3: 2.6e-39, CaCO3: 5.0e-9, AgCl: 1.8e-10 };

  // The exact pH of a solution of ions and weak acid systems, from the charge balance (pictures only; worked steps use
  // Hebden's method). spec: { strong: the net charge of the spectator ions (mol/L, cations +, anions −),
  //   systems: [{ C (mol/L), Ka: [Ka1, Ka2, ...] (booklet), z0: the charge of the most protonated form }] }
  function solutionPH(spec) {
    const sys = spec.systems || [], strong = spec.strong || 0;
    const f = p => {
      const h = Math.pow(10, -p);
      let q = h - KW / h + strong;
      sys.forEach(s => {
        const n = s.Ka.length, terms = [1];   // the share of each form: H_nA, H_(n−1)A, ... A
        for (let i = 0; i < n; i++) terms.push(terms[i] * s.Ka[i] / h);
        const sum = terms.reduce((a, b) => a + b, 0);
        terms.forEach((tm, i) => { q += s.C * (tm / sum) * (s.z0 - i); });
      });
      return q;
    };
    let lo = -2, hi = 16;                     // the charge falls as the pH rises
    for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  global.AbChem = { KW, KA, STRONG_ACIDS, MASS, weakH, weakOH, ionizedFraction, kb, keq, pH, fromP, molarMass, sci, titration,
    IND, indFrac, indSide, KSP, solutionPH };
})(window);
