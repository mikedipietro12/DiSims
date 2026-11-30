// Guide 3 self-test (dev only): load dev/run.html?page=titration-curves.html&test=curves-test.js&selftest
// Every section loads on the stage (every tab, every step) with no script errors; the numbers in the plan
// (docs/designpowers/plans/2026-11-28-guide-3-plan.md) match the exact curves from AbChem.titration (booklet Ka);
// the volume slider moves along the curve by keyboard.
(function () {
  const errs = [];
  window.addEventListener('error', e => errs.push(e.message));
  window.addEventListener('load', () => setTimeout(run, 300));
  function run() {
    const out = [], ok = (n, c, x) => out.push((c ? 'PASS ' : 'FAIL ') + n + (c || x == null ? '' : '  ' + x));
    const G = window.__ab, CH = window.AbChem, KA = CH.KA;
    const ids = G.beats.map(b => b.id);
    ok('sections in plan order', ids.join(' ') === 'p3-brief p3-strong p3-weak p3-eqpH p3-half p3-buffer p3-base p3-identity p3-which p3-sim', ids.join(' '));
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
          c.canvases.forEach(cv => { cv.g.setTransform(2, 0, 0, 2, 0, 0); cv.draw(cv.g, cv.w, cv.h, 0, 0.016); if (c.anim) c.anim.f = c.anim.target; cv.draw(cv.g, cv.w, cv.h, 2, 0.016); });
          if (!['top', 'left', 'right'].some(id => document.getElementById(id).childElementCount)) bad.push(sb.id + (tab ? '/' + tab : '') + ': empty stage');
          if (/\bNaN\b|undefined/.test(document.getElementById('grid').textContent)) bad.push(sb.id + (tab ? '/' + tab : '') + ': NaN or undefined on the stage');
        });
      } catch (e) { bad.push(b.id + ': ' + e.message); }
    });
    ok('every section and tab loads, steps run', bad.length === 0, bad.join(' | '));

    // the curves (exact)
    const T = (an, Ka, c, V, ct) => CH.titration({ analyte: an, Ka, c, V, ct }), f2 = x => x.toFixed(2), f3 = x => x.toFixed(3);
    const hcl = T('acid', null, 0.100, 25, 0.100), ac = T('acid', KA.CH3COOH, 0.100, 25, 0.100), nh3 = T('base', KA.NH4, 0.100, 25, 0.100);
    ok('HCl: pH 1.00, 1.48, 2.69 at 24.00, 4.00 / 7.00 / 10.00 at 24.95 / 25.00 / 25.05, 12.52 at 50',
      [0, 12.5, 24, 24.95, 25, 25.05, 50].map(v => f2(hcl.phAt(v))).join(' ') === '1.00 1.48 2.69 4.00 7.00 10.00 12.52', [0, 12.5, 24, 24.95, 25, 25.05, 50].map(v => f2(hcl.phAt(v))).join(' '));
    ok('CH₃COOH: 2.88 start, 3.80 at 2.50, 4.75 at 12.50, 5.70 at 22.50, 7.44 / 8.72 / 10.00 around 25',
      [0, 2.5, 12.5, 22.5, 24.95, 25, 25.05].map(v => f2(ac.phAt(v))).join(' ') === '2.88 3.80 4.75 5.70 7.44 8.72 10.00', [0, 2.5, 12.5, 22.5, 24.95, 25, 25.05].map(v => f2(ac.phAt(v))).join(' '));
    ok('pH½ 4.75 gives Ka 1.8 × 10⁻⁵ (the booklet value)', CH.sci(Math.pow(10, -4.75)).m === '1.8' && CH.sci(Math.pow(10, -4.75)).e === -5);
    ok('NH₃: 11.12 start, 9.25 at 12.50 (pOH 4.75, Kb 1.8 × 10⁻⁵), 5.28 at 25', [0, 12.5, 25].map(v => f2(nh3.phAt(v))).join(' ') === '11.12 9.25 5.28' && CH.sci(Math.pow(10, -4.75)).m === '1.8');
    // the equivalence pH by hand (Part 2.3's method, with the assumption)
    const kb = CH.KW / KA.CH3COOH, x = Math.sqrt(0.0500 * 5.6e-10);
    ok('equivalence pH by hand: Kb 5.6 × 10⁻¹⁰, [OH⁻] 5.3 × 10⁻⁶ M, pOH 5.28, pH 8.72', CH.sci(kb).m === '5.6' && CH.sci(x).m === '5.3' && f2(-Math.log10(5.3e-6)) === '5.28');
    const xn = Math.sqrt(0.0500 * 5.6e-10);
    ok('Your turn: NH₄⁺ at its equivalence point pH 5.28', f2(-Math.log10(xn)) === '5.28');
    // the identity problems: our own data from booklet acids
    const hx = T('acid', KA.HCOOH, 0.07360, 25, 0.1), hy = T('acid', KA.HNO2, 0.1130, 20, 0.1), bz = T('base', KA.HCN, 0.0852, 25, 0.1);
    ok('HX data: pH 2.450 at the start, 3.750 at 9.20 mL, equivalence 18.40 mL', f3(hx.phAt(0)) === '2.450' && f3(hx.phAt(9.2)) === '3.750' && f2(hx.veq) === '18.40', [f3(hx.phAt(0)), f3(hx.phAt(9.2)), hx.veq].join(' '));
    const h0 = 3.55e-3, eq = h0 * h0 / 1.8e-4;
    ok('HX: Ka 1.8 × 10⁻⁴ (HCOOH); 0.07360 M from the volumes; 0.0700 + 0.00355 = 0.074 M from the pH', CH.sci(Math.pow(10, -3.75)).m === '1.8' && (18.40 * 0.1 / 25).toFixed(5) === '0.07360' && eq.toFixed(4) === '0.0700' && (eq + h0).toFixed(3) === '0.074');
    ok('HY data: pH 2.156, 3.348 at 11.30 mL → Ka 4.5 × 10⁻⁴ (HNO₂); 0.1130 M', f3(hy.phAt(0)) === '2.156' && f3(hy.phAt(11.3)) === '3.348' && CH.sci(Math.pow(10, -3.348)).m === '4.5' && f2(hy.veq) === '22.60');
    const hY = Math.pow(10, -2.156);
    ok('HY from the initial pH: 0.11 M', ((hY * hY / KA.HNO2) + hY).toFixed(2) === '0.11');
    ok('base data: pH 11.117, 9.309 at 10.65 mL → pOH 4.691, Kb 2.0 × 10⁻⁵, conjugate Ka 5.0 × 10⁻¹⁰ (HCN); 21.30 mL',
      f3(bz.phAt(0)) === '11.117' && f3(bz.phAt(10.65)) === '9.309' && CH.sci(Math.pow(10, -4.691)).m === '2.0' && CH.sci(CH.KW / 2.0e-5).m === '5.0' && f2(bz.veq) === '21.30');

    // the slider: arrow keys move 0.10 mL, Shift 1.00 mL, and the readout follows
    G.apply(document.getElementById('p3-half'), true);
    const sl = document.querySelector('#grid .ab-vol input');
    const key = (k, shift) => sl.dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey: !!shift, bubbles: true }));
    key('ArrowRight'); key('ArrowRight'); key('ArrowRight', true);
    ok('slider: two arrows and a Shift arrow = 1.20 mL', Math.abs(+sl.value - 1.2) < 1e-9, sl.value);
    // Next step at the half-volume point goes on to the equivalence point (V), then back to 12.50 mL (V½)
    const c = G.cur(); c.steps.reset(); c.steps.next(); c.anim.f = c.anim.target;
    const atV = c.anim.f; c.steps.next(); c.anim.f = c.anim.target;
    ok('Next step moves to 25.00 mL, then back to 12.50 mL', Math.abs(atV - 25) < 1e-9 && Math.abs(c.anim.f - 12.5) < 1e-9, atV + ' then ' + c.anim.f);

    ok('no script errors', errs.length === 0, errs.join(' | '));
    const box = document.createElement('pre'); box.id = 'selftest'; box.textContent = out.join('\n');
    document.body.prepend(box);
  }
})();
