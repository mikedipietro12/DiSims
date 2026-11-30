// Guide 4 self-test (dev only): load dev/run.html?page=indicators-buffers.html&test=guide4-test.js&selftest
// Every section loads on the stage (every tab, every step) with no script errors and no NaN; the numbers in the plan
// (docs/designpowers/plans/2026-11-29-guide-4-plan.md) match AbChem (booklet values); the salt shelf works.
(function () {
  const errs = [];
  window.addEventListener('error', e => errs.push(e.message));
  window.addEventListener('load', () => setTimeout(run, 300));
  function run() {
    const out = [], ok = (n, c, x) => out.push((c ? 'PASS ' : 'FAIL ') + n + (c || x == null ? '' : '  ' + x));
    const G = window.__ab, CH = window.AbChem, KA = CH.KA, f2 = x => x.toFixed(2);
    const ids = G.beats.map(b => b.id);
    const want = 'p41-brief p41-hin p41-end p41-real p41-curve p41-universal p42-brief p42-spect p42-one p42-mass p42-amph p42-both p42-metal p42-ksp p42-predict p43-brief p43-what p43-resist p43-limits p43-hh p43-make p43-blood p44-brief p44-bond p44-binary p44-central p44-oxygens p44-poly p44-predict';
    ok('sections in plan order', ids.join(' ') === want, ids.join(' '));
    const bad = [];
    G.beats.forEach(b => {
      try {
        G.apply(b, true);
        const sb = G.stageBeat(b), sec = G.cur().sec;
        if (G.cur().id !== sb.id) bad.push(b.id + ': stage shows ' + G.cur().id);
        if (!b.classList.contains('brief-beat') && !sec) bad.push(b.id + ': no stage section');
        (sec && sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
          if (tab) G.load(sb.id, tab);
          const c = G.cur();
          if (c.steps) { c.steps.all(); c.steps.reset(); c.steps.all(); }
          ['lewis', 'ball', 'fill'].forEach(m => {
            c.canvases.forEach(cv => { cv.g.setTransform(2, 0, 0, 2, 0, 0); cv.draw(cv.g, cv.w, cv.h, 0, 0.016); if (c.anim) c.anim.f = c.anim.target; cv.draw(cv.g, cv.w, cv.h, 2, 0.016); });
            const sw = document.querySelector('#top .ab-seg button[data-k="' + m + '"]'); if (sw) sw.click();
          });
          if (!['top', 'left', 'right'].some(id => document.getElementById(id).childElementCount)) bad.push(sb.id + (tab ? '/' + tab : '') + ': empty stage');
          if (/\bNaN\b|undefined|Infinity/.test(document.getElementById('grid').textContent)) bad.push(sb.id + (tab ? '/' + tab : '') + ': NaN or undefined on the stage');
        });
      } catch (e) { bad.push(b.id + ': ' + e.message); }
    });
    ok('every section and tab loads, steps run, all three models draw', bad.length === 0, bad.join(' | '));

    // 4.1 indicators (booklet p. 7): the end point is the middle of the range
    const I = CH.IND;
    ok('bromthymol blue 6.0 to 7.6: pKa 6.8, Ka 2 × 10⁻⁷', f2(I.bromthymolBlue.pKa) === '6.80' && CH.sci(Math.pow(10, -6.8), 1).m === '2');
    ok('methyl red pKa 5.4 (Ka 4 × 10⁻⁶), thymolphthalein 10.0 (1 × 10⁻¹⁰)', f2(I.methylRed.pKa) === '5.40' && CH.sci(Math.pow(10, -5.4), 1).m === '4' && f2(I.thymolphthalein.pKa) === '10.00');
    ok('an indicator titrated by itself (0.100 M) changes colour at its half-volume point: pH½ ≈ pKa', ['methylOrange', 'bromthymolBlue', 'phenolphthalein'].every(k => {
      const T = CH.titration({ analyte: 'acid', Ka: Math.pow(10, -I[k].pKa), c: 0.100, V: 25.00, ct: 0.100 });
      return Math.abs(T.phAt(12.5) - I[k].pKa) < 0.05;
    }));
    ok('half way through the change, [HIn] = [In⁻]', Math.abs(CH.indFrac(I.bromthymolBlue, 6.8) - 0.5) < 1e-9);
    ok('colours: phenol red yellow at pH 5, methyl orange yellow at 7, thymol blue blue at 12', CH.indSide(I.phenolRed, 5) === 'yellow' && CH.indSide(I.methylOrange, 7) === 'yellow' && CH.indSide(I.thymolBlueB, 12) === 'blue');
    const ac = CH.titration({ analyte: 'acid', Ka: KA.CH3COOH, c: 0.100, V: 25, ct: 0.100 });
    ok('CH₃COOH curve: equivalence pH 8.72', f2(ac.phAt(25)) === '8.72');

    // 4.2 salts (exact charge balance, 0.10 M) and the worked numbers (Hebden's assumption)
    const S = (st, sys) => CH.solutionPH({ strong: st, systems: sys });
    const shelf = [
      ['NaClO₄', S(0, []), '7.00'], ['NH₄Br', S(-0.1, [{ C: 0.1, Ka: [KA.NH4], z0: 1 }]), '5.13'],
      ['K₂CO₃', S(0.2, [{ C: 0.1, Ka: [KA.H2CO3, KA.HCO3], z0: 0 }]), '11.62'], ['NaHSO₄', S(0.1, [{ C: 0.1, Ka: [KA.HSO4], z0: -1 }]), '1.54'],
      ['LiCH₃COO', S(0.1, [{ C: 0.1, Ka: [KA.CH3COOH], z0: 0 }]), '8.87'], ['Cr(H₂O)₆(NO₃)₃', S(-0.3, [{ C: 0.1, Ka: [KA.CrH2O6], z0: 3 }]), '2.42'],
      ['NaHCO₃', S(0.1, [{ C: 0.1, Ka: [KA.H2CO3, KA.HCO3], z0: 0 }]), '8.31'], ['NH₄CN', S(0, [{ C: 0.1, Ka: [KA.NH4], z0: 1 }, { C: 0.1, Ka: [KA.HCN], z0: 0 }]), '9.28']
    ];
    ok('salt shelf pH: ' + shelf.map(s => s[0] + ' ' + s[2]).join(', '), shelf.every(s => f2(s[1]) === s[2]), shelf.map(s => s[0] + ' ' + f2(s[1])).join(', '));
    const x1 = Math.sqrt(0.20 * KA.NH4);
    ok('0.20 M NH₄NO₃: x = 1.06 × 10⁻⁵ M, pH 4.97', CH.sci(x1, 3).m === '1.06' && f2(-Math.log10(1.06e-5)) === '4.97');
    const h5 = Math.pow(10, -5.10), nh4 = h5 * h5 / KA.NH4;
    ok('NH₄NO₃ from pH 5.10 in 250.0 mL: 0.113 M, 2.3 g', nh4.toFixed(3) === '0.113' && (0.113 * 0.2500 * 80.0).toFixed(1) === '2.3', nh4.toFixed(4));
    const h49 = Math.pow(10, -4.90), nh4b = h49 * h49 / KA.NH4;
    ok('Your turn: NH₄Cl at pH 4.90: 0.283 M, 3.8 g', nh4b.toFixed(3) === '0.283' && (nh4b * 0.25 * 53.5).toFixed(1) === '3.8', nh4b.toFixed(4));
    ok('NaHCO₃: Ka 5.6 × 10⁻¹¹ < Kb 2.3 × 10⁻⁸; NaH₂PO₄: Kb 1.3 × 10⁻¹²', CH.sci(CH.KW / KA.H2CO3).m === '2.3' && CH.sci(CH.KW / KA.H3PO4).m === '1.3');
    ok('NH₄CN: Kb(CN⁻) 2.0 × 10⁻⁵ > Ka(NH₄⁺); NH₄HCOO: Kb(HCOO⁻) 5.6 × 10⁻¹¹ < 5.6 × 10⁻¹⁰', CH.sci(CH.KW / KA.HCN).m === '2.0' && CH.sci(CH.KW / KA.HCOOH).m === '5.6' && CH.sci(CH.KW / KA.HCOOH).e === -11);
    ok('0.10 M Al(H₂O)₆³⁺: pH 2.93', f2(-Math.log10(Math.sqrt(0.10 * KA.AlH2O6))) === '2.93');
    const s = Math.cbrt(CH.KSP.SrF2 / 4);
    ok('saturated SrF₂: x 1.02 × 10⁻³ M, [F⁻] 2.05 × 10⁻³, Kb 2.9 × 10⁻¹¹, [OH⁻] 2.4 × 10⁻⁷, pH 7.38',
      CH.sci(s, 3).m === '1.02' && CH.sci(2 * s, 3).m === '2.05' && CH.sci(CH.KW / KA.HF).m === '2.9' && CH.sci(Math.sqrt(2.05e-3 * 2.9e-11)).m === '2.4' && f2(14 - (-Math.log10(2.4e-7))) === '7.38');
    const mg = Math.cbrt(CH.KSP.MgOH2 / 4);
    ok('saturated Mg(OH)₂: pH 10.35', f2(14 + Math.log10(2 * mg)) === '10.35');

    // 4.3 buffers
    const pk = -Math.log10(KA.CH3COOH);
    ok('acetic buffer: pKa 4.74; +0.020 mol HCl 4.70, +0.020 mol NaOH 4.79', f2(pk) === '4.74' && f2(-Math.log10(KA.CH3COOH * 0.42 / 0.38)) === '4.70' && f2(-Math.log10(KA.CH3COOH * 0.38 / 0.42)) === '4.79');
    const bp = n => S(0.40 - n, [{ C: 0.80, Ka: [KA.CH3COOH], z0: 0 }]);
    ok('capacity (exact): 4.74, 4.52, 4.27, 3.90, 3.47, 2.90', [0, 0.1, 0.2, 0.3, 0.36, 0.39].map(n => f2(bp(n))).join(' ') === '4.74 4.52 4.27 3.90 3.47 2.90', [0, 0.1, 0.2, 0.3, 0.36, 0.39].map(n => f2(bp(n))).join(' '));
    ok('Henderson-Hasselbalch: 8.20 g NaCH₃COO in 500.0 mL is 0.200 M; with 0.100 M CH₃COOH, pH 5.04', (8.20 / 82.0 / 0.5000).toFixed(3) === '0.200' && f2(4.74 + 0.30) === '5.04' && Math.log10(2).toFixed(2) === '0.30');
    ok('Your turn: NH₃ / NH₄Cl 9.43; HF / NaF 3.94', f2(9.25 + Math.log10(1.5)) === '9.43' && f2(3.46 + 0.48) === '3.94' && Math.log10(3).toFixed(2) === '0.48');
    ok('making a buffer at pH 5.00: CH₃COOH, ratio 1.8; pH 10.00: HCO₃⁻, ratio 0.56', (Math.pow(10, 0.26)).toFixed(1) === '1.8' && Math.pow(10, 10 - (-Math.log10(KA.HCO3))).toFixed(2) === '0.56');
    ok('blood: pKa 6.37, ratio 10^0.98 = 9.5', f2(-Math.log10(KA.H2CO3)) === '6.37' && Math.pow(10, 0.98).toFixed(1) === '9.5');

    // the salt shelf: pick a salt, predict, and the beaker turns
    try {
      G.apply(document.getElementById('p42-predict'), true);
      const c = G.cur(); c.pickSalt(1);
      const card = document.querySelector('#right .ab-shelf-card .ab-opt'); card.click();
      ok('salt shelf: NH₄Br picked, the card answers, the pH moves to 5.13', c.anim.target.toFixed(2) === '5.13', c.anim.target);
    } catch (e) { ok('salt shelf', false, e.message); }

    ok('no script errors', errs.length === 0, errs.join(' | '));
    document.body.innerHTML = '<pre id="out" style="font:14px monospace;padding:1rem">' + out.join('\n') + '</pre>';
    out.forEach(l => console.log(l));
  }
})();
