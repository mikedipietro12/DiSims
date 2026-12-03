/* Guide 2 stage sections (solutions-dilutions.html): Part 1.3 Solutions and Dilutions. Loads before
   ap-chemistry-12/acids-bases/assets/ab-guide.js, which calls window.AbGuideMore(kit) and adds these to its sections
   (the same controller as Guide 1 and the Acids and Bases Guides). Shared pieces come from StKit (assets/st-kit.js).
   Visual primary: no sentences on the stage. Every number comes from StChem (Data Booklet atomic masses, one decimal).
   Calculations are unit analysis. The dilution walkthrough is drawn on its stage instead (teacher, 2026-12-02): CᵢVᵢ = C_fV_f
   fills in as the picture goes, with the moles (Cᵢ × Vᵢ) and then C_f (the moles over V_f) worked beside the glassware.
   Practice (.practice-beat) is shown in presentation view too (teacher, 2026-12-02). */
(function () {
  'use strict';
  const CH = window.StChem, D2 = window.StDraw2;
  window.AbGuideMore = function (K) {
    const { U, el, left, footR, UI } = K;
    const S = window.StKit(K);
    const { h, M, x, fr, scene, steps, qty, molFrac, volFrac, concFrac, blue, co, fmtH, calc, practice } = S;
    const chain = U.chain;
    const Ci = 'C<sub>i</sub>', Vi = 'V<sub>i</sub>', Cf = 'C<sub>f</sub>', Vf = 'V<sub>f</sub>';
    const ans = (v, sig, unit, f) => ' = <b>' + fmtH(v, sig) + ' ' + unit + (f ? ' ' + h(f) : '') + '</b>';
    const plain = (v, sig, unit, f) => ' = ' + fmtH(v, sig) + ' ' + unit + (f ? ' ' + h(f) : '');

    // ---------- worked numbers ----------
    const AG = { V: 500.0, c: 0.105, f: 'AgNO3' }; AG.mol = AG.V / 1000 * AG.c; AG.g = AG.mol * M('AgNO3');
    const NA = { g: 250, V: 1.55, f: 'NaCl' }; NA.mol = NA.g / M('NaCl'); NA.c = NA.mol / NA.V;
    const MG = { V: 25.0, c: 1.00 }; MG.molH = MG.V / 1000 * MG.c; MG.molMg = MG.molH / 2; MG.g = MG.molMg * M('Mg');

    // ---------- practice (our own, the same shape as the plan's) ----------
    // mass from volume and concentration (numbers as strings, so their significant figures show)
    const massFrom = (q, mL, c, f, sig) => {
      const a = +mL / 1000 * +c * M(f);
      return { q, unit: 'g ' + h(f), answer: a, sig, hint: 'concentration → moles (times the volume, in litres) → grams (the molar mass).',
        work: [chain(concFrac(c, f, true, true, true), qty(mL, 'mL', null, true), volFrac(true, true, true), molFrac(f, true, false, true)) + plain(a, sig, 'g', f)] };
    };
    // concentration from a mass made up to a volume: one chain, the mass over the volume, then mL to L, then grams to moles
    // (inL: the volume is given in litres, so there is no mL to L step)
    const concFrom = (q, g, f, vol, sig, inL) => {
      const c = +g / M(f) / (inL ? +vol : +vol / 1000);
      const first = fr(qty(g, 'g', f, true), inL ? vol + ' L' : qty(vol, 'mL', null, true));
      return { q, unit: 'mol/L', answer: c, sig, hint: 'Write the mass over the volume of solution, then use the molar mass to change grams to moles.',
        work: [chain(first, ...(inL ? [] : [volFrac(false, true, false)]), molFrac(f, false, false, true)) + plain(c, sig, 'M', f)] };
    };
    const PRAC_CONC = [
      massFrom('What mass of NaOH do we need to make 250.0 mL of a 0.200 M solution?', '250.0', '0.200', 'NaOH', 3),
      concFrom('We dissolve 10.0 g of KCl and add water to make 500.0 mL of solution. What is the concentration?', '10.0', 'KCl', '500.0', 3),
      massFrom('What mass of CuSO<sub>4</sub> do we need to make 100.0 mL of a 0.150 M solution?', '100.0', '0.150', 'CuSO4', 3),
      concFrom('We dissolve 5.85 g of NaCl and add water to make 2.00 L of solution. What is the concentration?', '5.85', 'NaCl', '2.00', 3, true)
    ];
    // dilution: moles route first, then CᵢVᵢ = C_fV_f
    const dilCf = (q, f, ci, vi, vf, sig) => {
      const mol = +ci * +vi / 1000, cf = +ci * +vi / +vf;
      return { q, unit: 'mol/L', answer: cf, sig, hint: 'Find the moles in the volume we start with. The moles stay the same, so divide them by the new volume.',
        work: [chain(qty(vi, 'mL', null, true), volFrac(true, true, true), concFrac(ci, f, true, false, true)) + plain(mol, sig, 'mol', f),
          chain(fr(qty(fmtH(mol, sig), 'mol', f), qty(vf, 'mL', null, true)), volFrac(false, true, false)) + plain(cf, sig, 'M', f),
          Ci + Vi + ' = ' + Cf + Vf + ', so ' + Cf + ' = ' + fr(Ci + Vi, Vf) + ' = ' + fr(ci + ' M × ' + vi + ' ' + x('mL'), vf + ' ' + x('mL')) + plain(cf, sig, 'M')] };
    };
    const P_D2 = { q: 'What volume of 6.00 M NaOH do we need to make 1.00 L of 0.150 M NaOH?', unit: 'mL', answer: 25.0, sig: 3,
      hint: 'Find the moles the new solution needs. Then find the volume of the 6.00 M solution that holds those moles.',
      work: [chain('1.00 ' + x('L'), concFrac('0.150', 'NaOH', true, false, true)) + ' = 0.150 mol ' + h('NaOH'),
        chain(qty('0.150', 'mol', 'NaOH', true), concFrac('6.00', 'NaOH', false, true, true), volFrac(false, false, true)) + ' = 25.0 mL',
        Ci + Vi + ' = ' + Cf + Vf + ', so ' + Vi + ' = ' + fr(Cf + Vf, Ci) + ' = ' + fr('0.150 ' + x('M') + ' × 1.00 L', '6.00 ' + x('M')) + ' = 0.0250 L = 25.0 mL'] };
    const P_D4 = { q: 'We add water to 40.0 mL of 1.50 M HCl until its concentration is 0.250 M. What is the final volume?', unit: 'mL', answer: 240, sig: 3,
      hint: 'Find the moles of HCl. They stay the same, so find the volume of 0.250 M solution that holds them.',
      work: [chain(qty('40.0', 'mL', null, true), volFrac(true, true, true), concFrac('1.50', 'HCl', true, false, true)) + ' = 0.0600 mol ' + h('HCl'),
        chain(qty('0.0600', 'mol', 'HCl', true), concFrac('0.250', 'HCl', false, true, true), volFrac(false, false, true)) + ' = ' + fmtH(240, 3) + ' mL',
        Ci + Vi + ' = ' + Cf + Vf + ', so ' + Vf + ' = ' + fr(Ci + Vi, Cf) + ' = ' + fr('1.50 ' + x('M') + ' × 40.0 mL', '0.250 ' + x('M')) + ' = ' + fmtH(240, 3) + ' mL'] };
    const PRAC_DIL = [
      dilCf('We dilute 50.0 mL of 2.00 M HCl with water to 500.0 mL. What is the new concentration?', 'HCl', '2.00', '50.0', '500.0', 3),
      P_D2,
      dilCf('We dilute 25.0 mL of 0.800 M KNO<sub>3</sub> with water to 200.0 mL. What is the new concentration?', 'KNO3', '0.800', '25.0', '200.0', 3),
      P_D4
    ];
    // right after the dilution walkthrough: three more, different from the end-of-guide set. Their answers use
    // CᵢVᵢ = C_fV_f only (teacher, 2026-12-02): rearranged for the unknown, then the numbers with their units, the units
    // that cancel struck through. The third asks how much water was added: V_f from CᵢVᵢ = C_fV_f, then V_f − Vᵢ.
    const PRAC_DIL_NOW = [
      { q: 'We dilute 10.00 mL of 1.20 M NaCl with water to 100.0 mL. What is the new concentration?', unit: 'mol/L', answer: 0.12, sig: 3,
        hint: 'Rearrange ' + Ci + Vi + ' = ' + Cf + Vf + ' for ' + Cf + ', then put in the numbers with their units.',
        work: [Ci + Vi + ' = ' + Cf + Vf + ', so ' + Cf + ' = ' + fr(Ci + Vi, Vf),
          Cf + ' = ' + fr('1.20 M × 10.00 ' + x('mL'), '100.0 ' + x('mL')) + ' = 0.120 M']},
      { q: 'What volume of 3.00 M KOH do we need to make 250.0 mL of 0.150 M KOH?', unit: 'mL', answer: 12.5, sig: 3,
        hint: 'The 3.00 M KOH is the solution we start with, so we are looking for ' + Vi + '. Rearrange ' + Ci + Vi + ' = ' + Cf + Vf + ' for ' + Vi + '.',
        work: [Ci + Vi + ' = ' + Cf + Vf + ', so ' + Vi + ' = ' + fr(Cf + Vf, Ci),
          Vi + ' = ' + fr('0.150 ' + x('M') + ' × 250.0 mL', '3.00 ' + x('M')) + ' = 12.5 mL'] },
      { q: 'We have 25.0 mL of 1.20 M NaCl and add water until its concentration is 0.400 M. How much water did we add?', unit: 'mL', answer: 50.0, sig: 3,
        hint: 'Rearrange ' + Ci + Vi + ' = ' + Cf + Vf + ' for ' + Vf + ', the volume after the water is added. The water added is ' + Vf + ' − ' + Vi + '.',
        work: [Ci + Vi + ' = ' + Cf + Vf + ', so ' + Vf + ' = ' + fr(Ci + Vi, Cf),
          Vf + ' = ' + fr('1.20 ' + x('M') + ' × 25.0 mL', '0.400 ' + x('M')) + ' = 75.0 mL',
          'water added = ' + Vf + ' − ' + Vi + ' = 75.0 mL − 25.0 mL = 50.0 mL'] }
    ];
    // solution stoichiometry: volume × concentration onto the bridge
    const ratioF = (b, fB, a, fA, cancelTop) => blue(fr(qty(b, 'mol', fB, cancelTop), qty(a, 'mol', fA, true)));
    const PRAC_STO = [
      { q: 'What mass of magnesium reacts with 40.0 mL of 0.500 M HCl?<br><span class="st-eq">Mg + 2 HCl → MgCl<sub>2</sub> + H<sub>2</sub></span>',
        unit: 'g Mg', answer: 0.04 * 0.5 / 2 * M('Mg'), sig: 3, hint: 'mL HCl → L → mol HCl → mol Mg (the mole ratio) → g Mg.',
        work: [chain(qty('40.0', 'mL', null, true), volFrac(true, true, true), concFrac('0.500', 'HCl', true, true, true), ratioF(1, 'Mg', 2, 'HCl', true), molFrac('Mg', true, false, true)) + plain(0.04 * 0.5 / 2 * M('Mg'), 3, 'g', 'Mg')] },
      { q: 'What volume of 0.250 M HCl reacts with 1.00 g of CaCO<sub>3</sub>?<br><span class="st-eq">CaCO<sub>3</sub> + 2 HCl → CaCl<sub>2</sub> + H<sub>2</sub>O + CO<sub>2</sub></span>',
        unit: 'mL', answer: 1.00 / M('CaCO3') * 2 / 0.250 * 1000, sig: 3, hint: 'g CaCO₃ → mol CaCO₃ → mol HCl (the mole ratio) → L HCl (the concentration, upside down) → mL.',
        work: [chain(qty('1.00', 'g', 'CaCO3', true), molFrac('CaCO3', false, true, true), ratioF(2, 'HCl', 1, 'CaCO3', true), concFrac('0.250', 'HCl', false, true, true), volFrac(false, false, true)) + plain(1.00 / M('CaCO3') * 2 / 0.250 * 1000, 3, 'mL')] },
      { q: 'What mass of AgCl forms when 20.0 mL of 0.100 M AgNO<sub>3</sub> reacts with plenty of NaCl?<br><span class="st-eq">AgNO<sub>3</sub> + NaCl → AgCl + NaNO<sub>3</sub></span>',
        unit: 'g AgCl', answer: 0.02 * 0.1 * M('AgCl'), sig: 3, hint: 'mL AgNO₃ → L → mol AgNO₃ → mol AgCl (the mole ratio) → g AgCl.',
        work: [chain(qty('20.0', 'mL', null, true), volFrac(true, true, true), concFrac('0.100', 'AgNO3', true, true, true), ratioF(1, 'AgCl', 1, 'AgNO3', true), molFrac('AgCl', true, false, true)) + plain(0.02 * 0.1 * M('AgCl'), 3, 'g', 'AgCl')] },
      { q: 'What volume of 0.100 M NaOH reacts with 25.0 mL of 0.150 M H<sub>2</sub>SO<sub>4</sub>?<br><span class="st-eq">H<sub>2</sub>SO<sub>4</sub> + 2 NaOH → Na<sub>2</sub>SO<sub>4</sub> + 2 H<sub>2</sub>O</span>',
        unit: 'mL', answer: 75.0, sig: 3, hint: 'mL H₂SO₄ → L → mol H₂SO₄ → mol NaOH (the mole ratio) → L NaOH → mL.',
        work: [chain(qty('25.0', 'mL', null, true), volFrac(true, true, true), concFrac('0.150', 'H2SO4', true, true, true), ratioF(2, 'NaOH', 1, 'H2SO4', true), concFrac('0.100', 'NaOH', false, true, true), volFrac(false, false, true)) + ' = 75.0 mL'] }
    ];

    return {
      'p13-conc': {
        load() {
          const a = scene(410, D2.concBeakers, 'Three beakers of copper(II) sulfate solution. 0.30 mol in 1.00 L is 0.30 M; the same 0.30 mol in 2.00 L is 0.15 M and a paler blue; 0.60 mol in 1.00 L is 0.60 M and a deeper blue.');
          steps([
            { state: 1, eqn: fr(qty('0.30', 'mol', 'CuSO4'), '1.00 L') + ' = 0.30 M ' + h('CuSO4') },
            { state: 2, eqn: fr(qty('0.30', 'mol', 'CuSO4'), '2.00 L') + ' = 0.15 M ' + h('CuSO4') },
            { state: 3, eqn: fr(qty('0.60', 'mol', 'CuSO4'), '1.00 L') + ' = 0.60 M ' + h('CuSO4') }
          ], a);
        }
      },
      'p13-make': {
        load() {
          const a = scene(360, D2.makeSolution, 'Making 500.0 mL of 0.105 M silver nitrate: 8.92 g of AgNO₃ is weighed on a weighing boat, tipped through a funnel into a 500.0 mL volumetric flask and dissolved in some water, then water is added up to the line and the flask is stoppered. Zooming in, Ag⁺ and NO₃⁻ ions are spread through the water.', 1.8);
          steps([
            { state: 1, eqn: '8.92 g ' + h('AgNO3') },
            { state: 2, eqn: 'AgNO<sub>3</sub>(s) → Ag<sup>+</sup>(aq) + NO<sub>3</sub><sup>−</sup>(aq)' },
            { state: 3, eqn: '500.0 mL of solution' },
            { state: 4, eqn: '0.105 M ' + h('AgNO3') }
          ], a);
        }
      },
      'p13-mass': {
        load() {
          // concentration → moles (times the volume, in litres) → grams (the molar mass)
          const toMol = (cancelMol) => [concFrac('0.105', 'AgNO3', true, cancelMol, true), qty('500.0', 'mL', null, true), volFrac(true, true, true)];
          calc({
            q: 'What mass of AgNO<sub>3</sub> do we need to make 500.0 mL of a 0.105 M solution?',
            lines: [
              { state: 0, eqn: concFrac('0.105', 'AgNO3', true, false, false) },
              { state: 1, eqn: chain(...toMol(false)) + plain(AG.mol, 3, 'mol', 'AgNO3') },
              { state: 2, eqn: chain(...toMol(true), molFrac('AgNO3', true, false, true)) + ans(AG.g, 3, 'g', 'AgNO3') }
            ],
            spec: { ratio: -1, nodes: [['concentration', '0.105 M AgNO₃'], ['moles', CH.fmt(AG.mol, 3) + ' mol AgNO₃'], ['grams', CH.fmt(AG.g, 3) + ' g AgNO₃']],
              caps: ['× 0.5000 L of solution', 'molar mass'] },
            aria: 'The bridge for 500.0 mL of 0.105 M AgNO₃: 0.105 M AgNO₃, times 0.5000 L gives 0.0525 mol AgNO₃, then 8.92 g AgNO₃.'
          });
        }
      },
      'p13-molarity': {
        load() {
          // one chain, as in How much solid?: the mass over the volume, then the molar mass takes grams to moles
          const given = c => fr(qty(250, 'g', 'NaCl', c), '1.55 L'), toMol = chain(given(true), molFrac('NaCl', false, false, true));
          calc({
            q: 'We dissolve 250 g of sodium chloride and add water to make 1.55 L of solution. What is the concentration?',
            lines: [
              { state: 0, eqn: given(false) },
              { state: 0, eqn: toMol },
              { state: 1, eqn: toMol + ' = ' + fr(qty(CH.fmt(NA.c, 2), 'mol', 'NaCl'), '1 L') + ans(NA.c, 2, 'M', 'NaCl') }
            ],
            spec: { ratio: -1, nodes: [['grams per litre', '250 g NaCl in 1.55 L'], ['moles per litre', CH.fmt(NA.c, 2) + ' M NaCl']],
              caps: ['molar mass'] },
            aria: '250 g of NaCl in 1.55 L of solution; the molar mass of NaCl turns that into 2.8 mol NaCl per litre, 2.8 M NaCl.'
          });
        }
      },
      'p13-dilute': {
        load() {
          // the working is drawn on the stage (teacher, 2026-12-02): CᵢVᵢ = C_fV_f top left fills in as the picture
          // gives each value, so there are no lines under the picture. Steps with more in them run slower.
          const SLOW = [1.3, 1.3, 1.8, 1.3, 1.9, 2.1, 2.1];
          const a = K.anim(); K.cur().anim = a;
          K.canvas(410, (g, W, H, t, dt) => {
            const k = Math.max(0, Math.min(6, Math.floor(a.f > a.target ? a.f - 1e-6 : a.f)));
            K.stepAnim(a, dt / SLOW[k]); D2.dilution(g, W, H, a.f, t);
          }, () => K.tap(a),
            'CᵢVᵢ = C_fV_f fills in step by step. A beaker of 0.500 M copper(II) sulfate gives Cᵢ = 0.500 M. A pipette draws 25.00 mL, so Vᵢ = 25.00 mL. '
            + 'Between the glassware, 0.500 mol CuSO₄ per 1 L times 0.02500 L is 0.0125 mol CuSO₄, and the left side of the equation becomes 0.0125 mol CuSO₄. '
            + 'The pipette empties into a volumetric flask, and 0.0125 mol CuSO₄ is written under it. A wash bottle fills the flask to the line and it is swirled, '
            + 'so V_f = 250.0 mL and the blue pales. V_f becomes 0.2500 L, and C_f = 0.0125 mol CuSO₄ over 0.2500 L = 0.0500 M CuSO₄. '
            + 'Then the equation reads 0.500 M × 0.02500 L = 0.0500 M × 0.2500 L: each side is 0.0125 mol CuSO₄, crowded into 25.00 mL on the left and spread through 250.0 mL on the right.');
          steps([1, 2, 3, 4, 5, 6, 7].map(state => ({ state })), a);
        }
      },
      'p13-dil-practice': {
        load() { practice(PRAC_DIL_NOW); }
      },
      'p13-hydration': {
        load() {
          const a = scene(340, D2.hydration, 'A crystal of sodium chloride in water. A Na⁺ ion leaves the crystal and water molecules surround it with their oxygen ends toward it; then a Cl⁻ ion leaves and water surrounds it with the hydrogen ends toward it.');
          steps([
            { state: 1, eqn: 'NaCl(s) → Na<sup>+</sup>(aq)' },
            { state: 2, eqn: 'NaCl(s) → Na<sup>+</sup>(aq) + Cl<sup>−</sup>(aq)' },
            { state: 3, eqn: 'NaCl(s) → Na<sup>+</sup>(aq) + Cl<sup>−</sup>(aq)' }
          ], a);
        }
      },
      'p13-electrolytes': {
        tabs: [['nacl', 'NaCl'], ['sugar', 'Sugar'], ['hcl', 'HCl'], ['acetic', 'CH₃COOH']],
        load(tab) {
          const KIND = { nacl: 'Strong electrolyte', sugar: 'Nonelectrolyte', hcl: 'Strong electrolyte', acetic: 'Weak electrolyte' };
          const EQ = {
            nacl: 'NaCl(s) → Na<sup>+</sup>(aq) + Cl<sup>−</sup>(aq)',
            sugar: 'C<sub>12</sub>H<sub>22</sub>O<sub>11</sub>(s) → C<sub>12</sub>H<sub>22</sub>O<sub>11</sub>(aq)',
            hcl: 'HCl(g) + H<sub>2</sub>O(l) → H<sub>3</sub>O<sup>+</sup>(aq) + Cl<sup>−</sup>(aq)',
            acetic: 'CH<sub>3</sub>COOH(aq) + H<sub>2</sub>O(l) ⇌ H<sub>3</sub>O<sup>+</sup>(aq) + CH<sub>3</sub>COO<sup>−</sup>(aq)'
          };
          const BULB = { nacl: 'bright', sugar: 'off', hcl: 'bright', acetic: 'dim' };
          const a = scene(400, (g, W, H, f, t) => D2.electrolytes(g, W, H, tab, f, t),
            'A conductivity tester dipped into ' + D2.ELEC[tab].name + '. The bulb is ' + BULB[tab] + '. Zooming in shows ' +
            { nacl: 'Na⁺ and Cl⁻ ions between the − and + electrodes: the Na⁺ ions move toward the − electrode and the Cl⁻ ions toward the +',
              sugar: 'whole sugar molecules and no ions between the − and + electrodes: nothing moves toward either electrode',
              hcl: 'H₃O⁺ and Cl⁻ ions between the − and + electrodes: the H₃O⁺ ions move toward the − electrode and the Cl⁻ ions toward the +',
              acetic: 'mostly whole CH₃COOH molecules, which stay where they are, with one H₃O⁺ moving toward the − electrode and one CH₃COO⁻ toward the +' }[tab] + '.');
          steps([{ state: 1, eqn: KIND[tab] }, { state: 2, eqn: EQ[tab] }], a);
        }
      },
      'p13-stoich': {
        tabs: [['rxn', 'The reaction'], ['calc', 'The calculation']],
        load(tab) {
          if (tab === 'rxn') {
            // one picture at the scale of particles (teacher, 2026-12-02): the ribbon is a metallic crystal of Mg atoms
            const a = scene(414, D2.mgAcid, 'A beaker of 25.0 mL of 1.00 M hydrochloric acid, drawn as its particles: H₃O⁺ and Cl⁻ ions in water. ' +
              'A magnesium ribbon, 0.304 g, drawn as a strip of close-packed Mg atoms, drops in. Each H₃O⁺ that hits an Mg atom on the surface passes an H to it and is left as H₂O. ' +
              'An Mg atom with two H atoms becomes an Mg²⁺ ion and moves into the water, and the two H atoms join into an H₂ molecule in a bubble that rises out of the acid. ' +
              'The Cl⁻ ions do not change. The ribbon and the acid run out together, leaving Mg²⁺ and Cl⁻ ions in water.');
            steps([
              { state: 0, eqn: 'Mg(s) + 2 HCl(aq)' },
              { state: 1, eqn: 'Mg(s) + 2 HCl(aq) → MgCl<sub>2</sub>(aq) + H<sub>2</sub>(g)' }
            ], a);
            return;
          }
          const start = qty('25.0', 'mL', null, true);
          const ratio = cancelTop => blue(fr(qty(1, 'mol', 'Mg', cancelTop), qty(2, 'mol', 'HCl', true)));
          calc({
            q: 'What mass of magnesium reacts with 25.0 mL of 1.00 M HCl?',
            eqn: co('Mg') + ' + ' + co(2) + 'HCl → MgCl<sub>2</sub> + H<sub>2</sub>',   // Mg's coefficient is an unwritten 1: the formula is boxed
            ratioStep: 3,
            lines: [
              { state: 0, eqn: qty('25.0', 'mL') },
              { state: 1, eqn: chain(start, volFrac(true, false, true)) },
              { state: 2, eqn: chain(start, volFrac(true, true, true), concFrac('1.00', 'HCl', true, false, true)) },
              { state: 3, eqn: chain(start, volFrac(true, true, true), concFrac('1.00', 'HCl', true, true, true), ratio(false)) },
              { state: 4, eqn: chain(start, volFrac(true, true, true), concFrac('1.00', 'HCl', true, true, true), ratio(true), molFrac('Mg', true, false, true)) + ans(MG.g, 3, 'g', 'Mg') }
            ],
            spec: { ratio: 2, nodes: [['volume', '25.0 mL HCl'], ['volume', '0.0250 L HCl'], ['moles', CH.fmt(MG.molH, 3) + ' mol HCl'], ['moles', CH.fmt(MG.molMg, 3) + ' mol Mg'], ['grams', CH.fmt(MG.g, 3) + ' g Mg']],
              caps: ['1 L = 1000 mL', 'concentration', 'mole ratio', 'molar mass'] },
            aria: 'The bridge for 25.0 mL of 1.00 M HCl: 0.0250 L, then 0.0250 mol HCl, then 0.0125 mol Mg through the mole ratio 1 mol Mg over 2 mol HCl, then 0.304 g Mg.'
          });
        }
      },
      'p13-practice': {
        tabs: [['conc', 'Concentration'], ['dil', 'Dilution'], ['sto', 'Solution stoichiometry']],
        load(tab) { practice(tab === 'conc' ? PRAC_CONC : tab === 'dil' ? PRAC_DIL : PRAC_STO); }
      }
    };
  };
})();
