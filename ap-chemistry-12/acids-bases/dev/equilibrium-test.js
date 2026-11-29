// Guide 2 self-test (dev only): load dev/run.html?page=acid-base-equilibrium.html&test=equilibrium-test.js&selftest
// Every section loads on the stage (every tab, every step) with no script errors; the stage sits in its own Part's dock;
// the worked numbers on the stage match the Data Booklet values in AbChem.
(function () {
  const errs = [];
  window.addEventListener('error', e => errs.push(e.message));
  window.addEventListener('load', () => setTimeout(run, 300));
  function run() {
    const out = [], ok = (n, c, x) => out.push((c ? 'PASS ' : 'FAIL ') + n + (c || x == null ? '' : '  ' + x));
    const G = window.__ab, CH = window.AbChem, KA = CH.KA, pH = h => -Math.log10(h), near = (a, b, tol) => Math.abs(a - b) <= (tol || 5e-3);
    const parts = Array.from(document.querySelectorAll('.guide-part'));
    ok('three Parts, each with Before we begin above its own layout', parts.length === 3 && parts.every(p => p.firstElementChild.classList.contains('brief-beat') && p.querySelector(':scope > .guide-layout > .stage-dock')), parts.length);
    const ids = G.beats.map(b => b.id);
    ok('sections in plan order', ids.join(' ') === 'p21-brief p21-ka p21-strength p21-compete p21-cards p21-lab p22-brief p22-compare p22-ice p22-five p22-ka p22-conc p22-poly p22-which p23-brief p23-compare p23-kakb p23-kb p23-ph p23-kbfind p23-conc', ids.join(' '));
    let bad = [];
    G.beats.forEach(b => {
      try {
        G.apply(b, true);
        const sb = G.stageBeat(b), dock = sb.closest('.guide-part').querySelector('.stage-dock');
        const narrow = document.body.classList.contains('guide-inline');
        const home = narrow ? G.stage.parentNode.classList.contains('guide-slot') && G.stage.parentNode.previousElementSibling === sb : G.stage.parentNode === dock;
        if (!home) bad.push(b.id + ': stage not in its place');
        if (G.cur().id !== sb.id) bad.push(b.id + ': stage shows ' + G.cur().id);
        if (!b.classList.contains('brief-beat') && !G.cur().sec) bad.push(b.id + ': no stage section');
        const sec = G.cur().sec;
        (sec && sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
          if (tab) G.load(sb.id, tab);
          const c = G.cur();
          if (c.steps) { c.steps.all(); c.steps.reset(); c.steps.all(); }
          // draw every picture now, at the start and at its last state (the animation loop runs after this test)
          c.canvases.forEach(cv => { cv.g.setTransform(2, 0, 0, 2, 0, 0); cv.draw(cv.g, cv.w, cv.h, 0, 0.016); if (c.anim) c.anim.f = c.anim.target; cv.draw(cv.g, cv.w, cv.h, 2, 0.016); });
          const filled = ['top', 'left', 'right'].some(id => document.getElementById(id).childElementCount);
          if (!filled) bad.push(sb.id + (tab ? '/' + tab : '') + ': empty stage');
          if (/\bNaN\b|undefined/.test(document.getElementById('grid').textContent)) bad.push(sb.id + (tab ? '/' + tab : '') + ': NaN or undefined on the stage');
        });
      } catch (e) { bad.push(b.id + ': ' + e.message); }
    });
    ok('every section and tab loads, steps run, stage in its place', bad.length === 0, bad.join(' | '));
    // an ICE table fills one row at a time
    G.apply(document.getElementById('p22-ice'), true);
    const st = G.cur().steps, blank = () => document.querySelectorAll('#grid .ice td.ice-cell.is-blank').length, total = document.querySelectorAll('#grid .ice td.ice-cell').length;
    st.reset(); const b0 = blank(); st.next(); st.next(); const b1 = blank(); st.all(); const b2 = blank();
    ok('ICE table: blank at first, the I row after step 2, full at the end', b0 === total && b1 === total - 4 && b2 === 0, [b0, b1, b2, total].join(' '));

    // Part 2.1 numbers
    ok('0.10 M strength row: pH 2.18 (HNO₂), 2.88 (CH₃COOH), 5.15 (HCN), exact', near(pH(CH.weakH(KA.HNO2, 0.1)), 2.18) && near(pH(CH.weakH(KA.CH3COOH, 0.1)), 2.875, 0.006) && near(pH(CH.weakH(KA.HCN, 0.1)), 5.15));
    ok('bases row: 0.10 M NH₃ pH 11.12, NaF pH 8.23', near(14 + Math.log10(CH.weakOH(CH.kb(KA.NH4), 0.1)), 11.12) && near(14 + Math.log10(CH.weakOH(CH.kb(KA.HF), 0.1)), 8.23));
    ok('Kb(NH₃) = 1.8 × 10⁻⁵; Kb(HC₂O₄⁻) = 1.7 × 10⁻¹³; Kb(F⁻) 2.9 × 10⁻¹¹; Kb(CO₃²⁻) 1.8 × 10⁻⁴; Kb(CN⁻) 2.0 × 10⁻⁵',
      CH.sci(CH.kb(KA.NH4)).m === '1.8' && CH.sci(CH.kb(KA.H2C2O4)).m === '1.7' && CH.sci(CH.kb(KA.HF)).m === '2.9' && CH.sci(CH.kb(KA.HCO3)).m === '1.8' && CH.sci(CH.kb(KA.HCN)).m === '2.0');
    const kq = (a, b) => CH.sci(CH.keq(a, b)).m + 'e' + CH.sci(CH.keq(a, b)).e;
    ok('the plan mixes: Keq 8.2e5, 8.2e4, 8.5e-3, 4.0e1', [kq(KA.HNO2, KA.NH4), kq(KA.H3PO4, KA.H2S), kq(KA.HC2O4, KA.H3PO4), kq(KA.H2C6H5O7, KA.H2CO3)].join(' ') === '8.2e5 8.2e4 8.5e-3 4.0e1',
      [kq(KA.HNO2, KA.NH4), kq(KA.H3PO4, KA.H2S), kq(KA.HC2O4, KA.H3PO4), kq(KA.H2C6H5O7, KA.H2CO3)].join(' '));
    ok('cards: Keq 42, 1.4e-6, 67, 5.1e-4', [kq(KA.CH3COOH, KA.H2CO3), kq(KA.HCN, KA.HF), kq(KA.HSO4, KA.HCOOH), kq(KA.H2S, KA.HCOOH)].join(' ') === '4.2e1 1.4e-6 6.7e1 5.1e-4',
      [kq(KA.CH3COOH, KA.H2CO3), kq(KA.HCN, KA.HF), kq(KA.HSO4, KA.HCOOH), kq(KA.H2S, KA.HCOOH)].join(' '));
    // Part 2.2 numbers (Hebden's assumption)
    const xa = (K, c) => Math.sqrt(K * c);
    ok('0.200 M HF: x 8.4 × 10⁻³, pH 2.08, 4.2%', CH.sci(xa(KA.HF, 0.2)).m === '8.4' && pH(xa(KA.HF, 0.2)).toFixed(2) === '2.08' && (xa(KA.HF, 0.2) / 0.2 * 100).toFixed(1) === '4.2');
    ok('0.010 M HF: 19%; 0.15 M HCOOH pH 2.28 (3.5%)', (xa(KA.HF, 0.01) / 0.01 * 100).toFixed(0) === '19' && pH(xa(KA.HCOOH, 0.15)).toFixed(2) === '2.28' && (xa(KA.HCOOH, 0.15) / 0.15 * 100).toFixed(1) === '3.5');
    const h260 = Math.pow(10, -2.6);
    ok('find Ka: pH 2.60, 0.150 M → 2.51 × 10⁻³, Ka 4.3 × 10⁻⁵', CH.sci(h260, 3).m === '2.51' && CH.sci(2.51e-3 * 2.51e-3 / 0.147).m === '4.3' && CH.sci(h260 * h260 / (0.150 - h260)).m === '4.3');
    ok('your turn: 0.250 M HA pH 2.30 → Ka 1.0 × 10⁻⁴', CH.sci(Math.pow(10, -4.6) / (0.250 - Math.pow(10, -2.3))).m === '1.0');
    const cAc = 1e-6 / KA.CH3COOH, mAc = 0.2500 * cAc * CH.molarMass({ C: 2, H: 4, O: 2 });
    ok('mass of CH₃COOH for pH 3.00 in 250.0 mL: 0.0556 M, 0.83 g, 1.8%', cAc.toFixed(4) === '0.0556' && mAc.toFixed(2) === '0.83' && (1e-3 / cAc * 100).toFixed(1) === '1.8');
    ok('NH₄Cl for pH 5.00 in 500.0 mL: 4.8 g', (0.5000 * (1e-10 / KA.NH4) * CH.molarMass({ N: 1, H: 4, Cl: 1 })).toFixed(1) === '4.8');
    // Part 2.3 numbers
    const kbN = CH.kb(KA.NH4), xN = xa(kbN, 0.40);
    ok('0.40 M NH₃: Kb 1.79 × 10⁻⁵, x 2.7 × 10⁻³, pOH 2.57, pH 11.43 (with 2.7 × 10⁻³ too)', CH.sci(kbN, 3).m === '1.79' && CH.sci(xN).m === '2.7' && pH(xN).toFixed(2) === '2.57' && pH(2.7e-3).toFixed(2) === '2.57' && (14 - pH(xN)).toFixed(2) === '11.43');
    ok('0.50 M NaCH₃COO: pH 9.22', (14 - pH(xa(CH.kb(KA.CH3COOH), 0.5))).toFixed(2) === '9.22' && (14 - pH(xa(5.56e-10, 0.5))).toFixed(2) === '9.22');
    const oh = Math.pow(10, -3.8);
    ok('NaX pH 10.20: [OH⁻] 1.58 × 10⁻⁴, Kb 2.5 × 10⁻⁷, Ka 4.0 × 10⁻⁸', CH.sci(oh, 3).m === '1.58' && CH.sci(1.58e-4 * 1.58e-4 / 0.0998).m === '2.5' && CH.sci(CH.KW / 2.5e-7).m === '4.0');
    ok('trap card: 0.20 M HA, pOH 11.00 → Ka 5.0 × 10⁻⁶', CH.sci(1e-6 / (0.20 - 1e-3)).m === '5.0');
    const cNa = 1e-10 / CH.kb(KA.CH3COOH);
    ok('NaCH₃COO for pH 9.00 in 500.0 mL: 0.18 M, 7.4 g', cNa.toFixed(2) === '0.18' && (0.5000 * 0.18 * CH.molarMass({ Na: 1, C: 2, H: 3, O: 2 })).toFixed(1) === '7.4');
    const ohK = Math.pow(10, -5.8), cK = ohK * ohK / CH.kb(KA.HNO2);
    ok('KNO₂ for pH 8.20 in 250.0 mL: 2.5 g', (0.2500 * cK * CH.molarMass({ K: 1, N: 1, O: 2 })).toFixed(1) === '2.5', (0.2500 * cK * CH.molarMass({ K: 1, N: 1, O: 2 })));
    // cards check themselves
    G.apply(document.getElementById('p21-cards'), true);
    const first = document.querySelector('#right .ab-card .ab-opt'); first.click();
    ok('a card turns green or red with a reason', !!document.querySelector('#right .ab-card.is-correct, #right .ab-card.is-incorrect') && document.querySelector('#right .ab-card-why').textContent.length > 10);
    ok('no script errors', errs.length === 0, errs.join(' | '));
    const pre = document.createElement('pre'); pre.id = 'selftest'; pre.textContent = out.join('\n'); document.body.appendChild(pre);
    console.log(out.join('\n'));
  }
})();
