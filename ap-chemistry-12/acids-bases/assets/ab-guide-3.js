/* Guide 3 stage sections (titration-curves.html): Part 2.4, Weak Acid Titrations (Hebden IV.16, IV.18).
   Loads before ab-guide.js, which calls window.AbGuideMore(kit) and adds these to its sections.
   Plan: docs/designpowers/plans/2026-11-28-guide-3-plan.md. Visual primary (teacher, 2026-11-27): no sentences on the
   stage; the explaining is in the section text. Every curve is exact (AbChem.titration, booklet Ka); worked steps use
   Hebden's method and say so. A volume slider (and a drag on the curve) moves along any curve; Next step walks it. */
(function () {
  'use strict';
  window.AbGuideMore = function (K) {
    const { A, CH, UI, U, el, top, left, right, grid, footR } = K;
    const KA = CH.KA, clamp = A.clamp;

    // ---------- text helpers (as ab-guide-2.js) ----------
    const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−' };
    const h = s => String(s).replace(/[₀-₉]+/g, m => '<sub>' + m.split('').map(c => SUBS.indexOf(c)).join('') + '</sub>')
      .replace(/[⁰¹²³⁴-⁹⁺⁻]+/g, m => '<sup>' + m.split('').map(c => SUPS[c]).join('') + '</sup>');
    const fr = (a, b) => U.frac(h(a), h(b));
    const X = s => U.x(h(s));
    const opt = (labels, right) => labels.map((l, i) => [l, i === right]);
    const cards = (list, cols) => UI.cards(right, list.map(c => ({ prompt: h(c[0]), pic: c[3] || null, options: c[1].map(o => ({ label: h(o[0]), correct: !!o[1] })), why: c[2] })), { cols: cols || 1 });
    const narrow = () => grid.clientWidth > 0 && grid.clientWidth < 560;
    const picW = () => narrow() ? 520 : K.W;
    const KAh = 'K<sub>a</sub>', KBh = 'K<sub>b</sub>', pKa = 'pK<sub>a</sub>', pKb = 'pK<sub>b</sub>';
    const L1000 = U.frac('1 ' + U.x('L'), '1000 ' + U.x('mL')), M1000 = U.frac('1000 ' + U.x('mL'), '1 L');

    function stepper(lines, onStep, host, stack) {
      const c = K.cur(); c.lines = lines;
      const into = host || right;
      c.steps = UI.stepper(into, lines, { bar: footR, stack: !!stack, onStep: (i, ln, fwd) => {
        onStep(i, ln, fwd);
        // a worked problem in its own column (curve beside it): keep the newest line in view
        if (stack && fwd && into !== left && into.scrollHeight > into.clientHeight) requestAnimationFrame(() => { into.scrollTop = into.scrollHeight; });
      } });
      return c.steps;
    }
    // the answer at the end of a worked line never breaks across lines (as ab-guide.js work())
    function keepAns(lines) {
      lines.forEach(l => {
        if (!l.eqn) return;
        const k = l.eqn.lastIndexOf(' = ');
        if (k > 0 && l.eqn.indexOf('ua-', k) < 0) l.eqn = l.eqn.slice(0, k) + ' <span class="ab-ans">= ' + l.eqn.slice(k + 3) + '</span>';
      });
      return lines;
    }

    // ---------- the titrations (booklet Ka; volumes in mL) ----------
    const tit = (analyte, Ka, c, V, ct) => CH.titration({ analyte, Ka, c, V, ct });
    const TT = {
      hcl: tit('acid', null, 0.100, 25.00, 0.100),
      ch3cooh: tit('acid', KA.CH3COOH, 0.100, 25.00, 0.100),
      nh3: tit('base', KA.NH4, 0.100, 25.00, 0.100),
      hf: tit('acid', KA.HF, 0.100, 25.00, 0.100),
      hno2: tit('acid', KA.HNO2, 0.100, 25.00, 0.100),
      hcn: tit('acid', KA.HCN, 0.100, 25.00, 0.100),
      // the identity problems: our own data, made from booklet acids
      hx: tit('acid', KA.HCOOH, 0.07360, 25.00, 0.1000),      // HX is HCOOH
      hy: tit('acid', KA.HNO2, 0.1130, 20.00, 0.1000),        // HY is HNO₂
      bz: tit('base', KA.HCN, 0.0852, 25.00, 0.1000)          // the base is CN⁻
    };

    // ---------- the flask as particles: 6 formula units of the analyte (scaled) ----------
    const N = 6;
    const fill = (k, m) => Array(Math.max(0, m)).fill(k);
    const slots = (arr, len) => arr.concat(fill(null, len - arr.length)).slice(0, len);
    // a weak acid HA with NaOH: HA → A⁻ as OH⁻ goes in; Na⁺ comes in with it; OH⁻ builds up past the equivalence point.
    // A strong acid is H₃O⁺ (→ water) with Cl⁻.
    const lensAcid = (HA, Aq) => r => {
      const nN = Math.round(N * clamp(r, 0, 1)), nNa = Math.min(2 * N, Math.round(N * r)), nOH = Math.min(N, Math.round(N * Math.max(0, r - 1)));
      const a = HA ? Array.from({ length: N }, (_, i) => i < nN ? Aq : HA)
        : Array.from({ length: N }, (_, i) => i < N - nN ? 'H3O' : 'Wn').concat(fill('Cl', N));
      return a.concat(slots(fill('Na', nNa), 2 * N), slots(fill('OH', nOH), N));
    };
    // a weak base B with HCl: B → BH⁺; Cl⁻ comes in with it; H₃O⁺ builds up past the equivalence point
    const lensBase = (B, BH) => r => {
      const nN = Math.round(N * clamp(r, 0, 1)), nCl = Math.min(2 * N, Math.round(N * r)), nH = Math.min(N, Math.round(N * Math.max(0, r - 1)));
      return Array.from({ length: N }, (_, i) => i < nN ? BH : B).concat(slots(fill('Cl', nCl), 2 * N), slots(fill('H3O', nH), N));
    };
    // the reaction, each term sized by how much of it is in the flask (r = volume ÷ equivalence volume)
    const ex = r => Math.max(0, r - 1), done = r => Math.min(1, r);
    const eqStrong = r => [['H₃O⁺', 1 - r, 'acid'], '+', ['OH⁻', ex(r), 'base'], '→', ['2 H₂O', null, 'water']];
    const eqAcid = (HA, Aq) => r => [[HA, 1 - r, 'mol'], '+', ['OH⁻', ex(r), 'base'], '→', [Aq, done(r), 'anion'], '+', ['H₂O', null, 'water']];
    const eqBase = (B, BH) => r => [[B, 1 - r, B.indexOf('⁻') >= 0 ? 'anion' : 'mol'], '+', ['H₃O⁺', ex(r), 'acid'], '→', [BH, done(r), BH.indexOf('⁺') >= 0 ? 'cation' : 'mol'], '+', ['H₂O', null, 'water']];
    const REG = {
      strong: [['Initial', 0, 0.02], ['Acid left over', 0.02, 0.98], ['Equivalence point', 0.98, 1.02], ['Excess base', 1.02, 1e9]],
      weak: [['Initial', 0, 0.1], ['Buffer region', 0.1, 0.9], ['Equivalence point', 0.98, 1.02], ['Excess base', 1.02, 1e9]],
      base: [['Initial', 0, 0.1], ['Buffer region', 0.1, 0.9], ['Equivalence point', 0.98, 1.02], ['Excess acid', 1.02, 1e9]]
    };
    const regions = k => REG[k].map(([name, from, to]) => ({ name, from, to }));
    const SETUP = {
      hcl: { T: TT.hcl, titrant: 'NaOH', regions: regions('strong'), lens: lensAcid(null), eq: eqStrong, name: '0.100 M HCl' },
      ch3cooh: { T: TT.ch3cooh, titrant: 'NaOH', regions: regions('weak'), lens: lensAcid('CH3COOH', 'CH3COO'), eq: eqAcid('CH₃COOH', 'CH₃COO⁻'), name: '0.100 M CH₃COOH' },
      nh3: { T: TT.nh3, titrant: 'HCl', regions: regions('base'), lens: lensBase('NH3', 'NH4'), eq: eqBase('NH₃', 'NH₄⁺'), name: '0.100 M NH₃' },
      hf: { T: TT.hf, titrant: 'NaOH', regions: regions('weak'), lens: lensAcid('HF', 'F'), eq: eqAcid('HF', 'F⁻'), name: '0.100 M HF' },
      hcn: { T: TT.hcn, titrant: 'NaOH', regions: regions('weak'), lens: lensAcid('HCN', 'CN'), eq: eqAcid('HCN', 'CN⁻'), name: '0.100 M HCN' }
    };

    // ---------- a titration curve on the stage ----------
    // o: SETUP fields plus { vMax, v0, show, ghost: { T, label }, band, lens: false (the plot takes the width), aria, host }
    // Returns { st, apply(lines, i) }: a line's v moves along the curve (animated), its show turns markers on.
    let uid = 0;
    function curveStage(o) {
      const c = K.cur(), w = picW(), lay = A.tcurveLayout(w, o.lens ? true : false), T = o.T, vMax = o.vMax || 50;
      const st = { v: o.v0 || 0, target: o.v0 || 0, ph: T.phAt(o.v0 || 0), show: Object.assign({}, o.show) };
      const spec = { T, pts: T.curve(vMax, 500), vMax, titrant: o.titrant, regions: o.regions, lens: o.lens || null, eq: o.lens ? o.eq : null,
        band: o.band || null, ghost: o.ghost ? { pts: o.ghost.T.curve(vMax, 400), label: o.ghost.label } : null,
        lensKey: 'tc-' + c.id + '-' + (c.tab || '') + '-' + (uid++) };
      const host = o.host || left;
      let sl = null, sayT = 0;
      const live = el('p', 'sr-only'); live.setAttribute('aria-live', 'polite');
      const say = () => { clearTimeout(sayT); sayT = setTimeout(() => {
        live.textContent = st.v.toFixed(2) + ' mL of ' + o.titrant + ' added. pH ' + st.ph.toFixed(2) + ', ' + (st.ph < 6.995 ? 'acidic' : st.ph > 7.005 ? 'basic' : 'neutral') + '.';
      }, 300); };
      const cv = K.canvas(lay.H, (g, W, H, t, dt) => {
        if (st.v !== st.target) {   // move along the curve: quick over long stretches, never slower than 5 mL per second
          const d = st.target - st.v, sp = Math.max(5, Math.abs(d) * 2.4) * dt;
          st.v = Math.abs(d) <= sp ? st.target : st.v + Math.sign(d) * sp;
          st.ph = T.phAt(st.v);
          if (sl) sl.value = st.v;
          if (st.v === st.target) say();
        }
        A.tcurve(g, W, H, spec, st, t);
      }, () => {}, o.aria, w, host);
      function jump(v) { v = Math.round(clamp(v, 0, vMax) * 20) / 20; st.v = st.target = v; st.ph = T.phAt(v); if (sl) sl.value = v; say(); }
      // a press or drag on the plot moves to that volume
      const toV = e => { const r = cv.cv.getBoundingClientRect(), x = (e.clientX - r.left) * cv.w / r.width, y = (e.clientY - r.top) * cv.h / r.height, p = lay.plot;
        return { v: (x - p.x0) / (p.x1 - p.x0) * vMax, inside: x > p.x0 - 12 && x < p.x1 + 12 && y > p.y0 - 12 && y < p.y1 + 26 }; };
      let drag = false;
      cv.cv.style.touchAction = 'pan-y';
      cv.cv.addEventListener('pointerdown', e => { const q = toV(e); if (!q.inside) return; drag = true; try { cv.cv.setPointerCapture(e.pointerId); } catch (er) { /* old browser */ } jump(q.v); });
      cv.cv.addEventListener('pointermove', e => { if (drag) jump(toV(e).v); });
      ['pointerup', 'pointercancel'].forEach(k => cv.cv.addEventListener(k, () => { drag = false; }));
      // the slider: arrow keys move 0.10 mL, Shift + arrow 1.00 mL
      if (o.slider !== false) {
        const row = el('div', 'ab-vol'), id = 'vol' + uid;
        const lab = el('label', null, h(o.titrant) + ' added (mL)'); lab.htmlFor = id;
        sl = el('input'); sl.type = 'range'; sl.min = 0; sl.max = vMax; sl.step = 0.05; sl.value = st.v; sl.id = id;
        sl.addEventListener('input', () => jump(+sl.value));
        sl.addEventListener('keydown', e => {
          const d = e.shiftKey ? 1 : 0.1, k = e.key;
          if (k === 'ArrowRight' || k === 'ArrowUp') { e.preventDefault(); jump(st.target + d); }
          else if (k === 'ArrowLeft' || k === 'ArrowDown') { e.preventDefault(); jump(st.target - d); }
        });
        row.append(lab, sl, live); host.appendChild(row);
      } else host.appendChild(live);
      // Next step drives it; the dev hook (?steps=) and the self-test finish a move at once through cur.anim
      c.anim = { get target() { return st.target; }, get f() { return st.v; }, set f(x) { st.v = st.target; st.ph = T.phAt(st.v); if (sl) sl.value = st.v; } };
      function apply(lines, i) {
        let v = o.v0 || 0; const show = Object.assign({}, o.show);
        for (let k = 0; k <= i; k++) { if (lines[k].v != null) v = lines[k].v; if (lines[k].show) Object.assign(show, lines[k].show); }
        st.target = v; st.show = show;
      }
      return { st, apply, spec };
    }
    const ph = (T, v) => T.phAt(v).toFixed(2);

    // the booklet's table (p. 6), a slice around the answer, with one row lit
    function kaTable(rows, host) {
      const t = el('table', 'ab-table ab-ka');
      t.innerHTML = '<thead><tr><th>Acid</th><th></th><th>Base</th><th class="num">K<sub>a</sub></th></tr></thead><tbody>' +
        rows.map(r => '<tr data-id="' + r[0] + '"><td class="ka-a">' + h(r[1]) + '</td><td class="ka-arr">⇌ H<sup>+</sup> +</td><td class="ka-b">' + h(r[2]) + '</td><td class="num">' + h(r[3]) + '</td></tr>').join('') + '</tbody>';
      t.setAttribute('aria-label', 'Part of the table of relative strengths of acids and bases, Data Booklet page 6');
      host.appendChild(t);
      return (id, side) => {
        t.querySelectorAll('td').forEach(td => td.classList.remove('is-lit', 'is-lit-a', 'is-lit-b'));
        const tr = id && t.querySelector('tr[data-id="' + id + '"]'); if (!tr) return;
        const cell = tr.querySelector(side === 'base' ? '.ka-b' : '.ka-a');
        cell.classList.add('is-lit', side === 'base' ? 'is-lit-b' : 'is-lit-a');
        tr.querySelector('.num').classList.add('is-lit', 'is-lit-a');
      };
    }
    const KA_ROWS = [['HNO2', 'HNO₂', 'NO₂⁻', '4.6 × 10⁻⁴'], ['HF', 'HF', 'F⁻', '3.5 × 10⁻⁴'], ['HCOOH', 'HCOOH', 'HCOO⁻', '1.8 × 10⁻⁴'],
      ['C6H5COOH', 'C₆H₅COOH', 'C₆H₅COO⁻', '6.5 × 10⁻⁵'], ['CH3COOH', 'CH₃COOH', 'CH₃COO⁻', '1.8 × 10⁻⁵']];

    // ---------- a worked identity problem, or its Your turn: the curve with the readings the problem gives ----------
    // labels go below a rising curve (an acid) and above a falling one (a base), so they never sit on the line
    const reading = (T, vh, up = T.spec.analyte === 'acid') => [
      { v: 0, text: 'pH ' + T.phAt(0).toFixed(3), dy: up ? 20 : -12 },
      { v: vh, text: 'pH ' + T.phAt(vh).toFixed(3) + ' at ' + vh.toFixed(2) + ' mL', dy: up ? 22 : -14 },
      { v: 2 * vh, text: (2 * vh).toFixed(2) + ' mL' }
    ];

    return {
      // ================= Part 2.4: Weak Acid Titrations (Hebden IV.16, IV.18) =================
      'p24-strong': {
        load() {
          const s = curveStage(Object.assign({}, SETUP.hcl, { vMax: 50,
            aria: 'The titration curve of 25.00 mL of 0.100 M HCl with 0.100 M NaOH: pH against the volume of NaOH added, with the flask shown as particles.' }));
          const lines = [
            { v: 0, eqn: 'HCl + NaOH → NaCl + H<sub>2</sub>O' },
            { v: 12.50, eqn: h('H₃O⁺ + OH⁻ → 2 H₂O') },
            { v: 24.00 },
            { v: 25.00, show: { eq: true } },
            { v: 50.00 },
            { eqn: 'V<sub>NaOH</sub> = ' + U.chain('25.00 ' + U.x('mL'), L1000, U.frac('0.100 ' + U.x('mol HCl'), '1 ' + U.x('L')), U.frac('1 ' + U.x('mol NaOH'), '1 ' + U.x('mol HCl')),
              U.frac('1 ' + U.x('L'), '0.100 ' + U.x('mol NaOH')), U.frac('1000 mL', '1 ' + U.x('L'))) + ' = 25.0 mL' }
          ];
          stepper(lines, i => s.apply(lines, i));
          cards([['Before we start: where will the pH change the fastest?', opt(['At the start', 'Near 25 mL, the equivalence point', 'After the equivalence point'], 1),
            'The pH only goes from 1.00 to 2.69 in the first 24.00 mL, then from 4.00 to 10.00 in the two drops around 25.00 mL.']]);
        }
      },
      'p24-weak': {
        load() {
          const s = curveStage(Object.assign({}, SETUP.ch3cooh, { vMax: 50, ghost: { T: TT.hcl, label: '0.100 M HCl' },
            aria: 'The titration curve of 25.00 mL of 0.100 M CH₃COOH with 0.100 M NaOH, drawn over the faint curve for 0.100 M HCl.' }));
          const lines = [
            { v: 0 }, { v: 2.50 }, { v: 22.50 },
            { v: 25.00, show: { eq: true } },
            { v: 50.00 }
          ];
          stepper(lines, i => s.apply(lines, i));
          cards([['Before we start: which acid needs more NaOH to reach the equivalence point?', opt(['0.100 M HCl', '0.100 M CH₃COOH', 'The same'], 2),
            'Both flasks hold 2.50 × 10⁻³ mol of acid, and each reacts with OH⁻ 1 : 1. A weak acid barely ionizes in water, but it still reacts completely with OH⁻.']]);
        }
      },
      'p24-eqpH': {
        tabs: [['flasks', 'Three flasks'], ['calc', 'Finding the pH'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['What is the pH at the equivalence point when 25.00 mL of 0.100 M NH₃ is titrated with 0.100 M HCl?', opt(['5.28', '7.00', '8.72'], 0),
                'The flask holds 2.50 × 10⁻³ mol NH₄⁺ in 50.00 mL: 0.0500 M. NH₄⁺ is a weak acid (Ka 5.6 × 10⁻¹⁰), so [H₃O⁺] = √(0.0500 × 5.6 × 10⁻¹⁰) = 5.3 × 10⁻⁶ M and the pH is 5.28.'],
              ['At the equivalence point of HClO₄ + NaOH, the pH is…', opt(['below 7', '7.00', 'above 7'], 1), 'Na⁺ and ClO₄⁻ are both spectators, so the solution is neutral.'],
              ['At the equivalence point of HNO₂ + KOH, the pH is…', opt(['below 7', '7.00', 'above 7'], 2), 'K⁺ is a spectator, but NO₂⁻ is a weak base, so the solution is basic.'],
              ['At the equivalence point of NH₃ + HNO₃, the pH is…', opt(['below 7', '7.00', 'above 7'], 0), 'NO₃⁻ is a spectator, but NH₄⁺ is a weak acid, so the solution is acidic.']
            ]);
            return;
          }
          if (tab === 'calc') {
            const lines = keepAns([
              { eqn: h('CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O') },
              { eqn: 'mol CH<sub>3</sub>COO<sup>−</sup> = ' + U.chain('25.00 ' + U.x('mL'), L1000, U.frac('0.100 ' + X('mol CH₃COOH'), '1 ' + U.x('L')), U.frac('1 mol ' + h('CH₃COO⁻'), '1 ' + X('mol CH₃COOH'))) + ' = 2.50 × 10<sup>−3</sup> mol ' + h('CH₃COO⁻') },
              { eqn: 'V<sub>total</sub> = 25.00 mL + 25.00 mL = 50.00 mL' },
              { eqn: h('[CH₃COO⁻]') + ' = ' + U.chain(U.frac('2.50 × 10<sup>−3</sup> mol ' + h('CH₃COO⁻'), '50.00 ' + U.x('mL')), M1000) + ' = 0.0500 M' },
              { eqn: h('CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻') },
              { eqn: KBh + ' = ' + U.frac('K<sub>w</sub>', KAh + '(' + h('CH₃COOH') + ')') + ' = ' + U.frac('1.00 × 10<sup>−14</sup>', '1.8 × 10<sup>−5</sup>') + ' = 5.6 × 10<sup>−10</sup>' },
              { eqn: KBh + ' = ' + fr('[CH₃COOH][OH⁻]', '[CH₃COO⁻]') + ' = ' + U.frac('x<sup>2</sup>', '0.0500 − x') + ' = 5.6 × 10<sup>−10</sup>' },
              { eqn: 'Assume 0.0500 − x ≈ 0.0500' },
              { eqn: 'x = √(0.0500 × 5.6 × 10<sup>−10</sup>) = 5.3 × 10<sup>−6</sup> M = ' + h('[OH⁻]') },
              { eqn: 'pOH = −log(5.3 × 10<sup>−6</sup>) = 5.28' },
              { eqn: 'pH = 14.00 − 5.28 = 8.72' }
            ]);
            K.work(lines, null, 'What is the pH at the equivalence point when 25.00 mL of 0.100 M CH<sub>3</sub>COOH is titrated with 0.100 M NaOH?');
            grid.classList.add('is-ice');
            return;
          }
          // three flasks at their equivalence points (particles scaled; the pH under each is exact)
          const a = K.anim(); K.cur().anim = a;
          const F = [
            { title: 'HCl + NaOH', list: fill('Na', 5).concat(fill('Cl', 5)), note: 'Na⁺ and Cl⁻: spectators', ph: TT.hcl.phAt(25) },
            { title: 'CH₃COOH + NaOH', list: fill('Na', 5).concat(fill('CH3COO', 5)), note: 'CH₃COO⁻: a weak base', ph: TT.ch3cooh.phAt(25) },
            { title: 'NH₃ + HCl', list: fill('NH4', 5).concat(fill('Cl', 5)), note: 'NH₄⁺: a weak acid', ph: TT.nh3.phAt(25) }
          ];
          const w = picW();
          K.canvas(340, (g, W, H, t, dt) => {
            K.stepAnim(a, dt);
            const P = A.pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
            const gap = 14, ww = (W - 2 * 10 - 2 * gap) / 3;
            F.forEach((f, k) => {
              const x = 10 + k * (ww + gap), on = a.f >= k + 0.5;
              A.ftext(g, f.title, x + ww / 2, 26, P.ink, W < 600 ? 14 : 17, 700);
              A.solutionWindow(g, { x, y: 40, w: ww, h: 210 }, f.list, t, { key: 'eqf-' + k, size: W < 600 ? 10 : 12, water: 12 });
              g.globalAlpha = on ? 1 : 0;
              A.ftext(g, f.note, x + ww / 2, 276, P.dim, W < 600 ? 11 : 14, 700);
              A.text(g, 'pH ' + f.ph.toFixed(2), x + ww / 2, 316, f.ph < 6.995 ? A.roleText('acid', P) : f.ph > 7.005 ? A.roleText('base', P) : P.ink, W < 600 ? 22 : 28, 700);
              g.globalAlpha = 1;
            });
            A.text(g, 'scaled', W - 12, H - 6, P.dim, 11, 500, 'right');
          }, () => K.tap(a), 'Three flasks at their equivalence points: NaCl (Na⁺ and Cl⁻) at pH 7.00, NaCH₃COO (Na⁺ and CH₃COO⁻) at pH 8.72, NH₄Cl (NH₄⁺ and Cl⁻) at pH 5.28.', w);
          K.steps([
            { state: 1, eqn: 'HCl + NaOH → Na<sup>+</sup> + Cl<sup>−</sup> + H<sub>2</sub>O' },
            { state: 2, eqn: h('CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻') },
            { state: 3, eqn: h('NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺') }
          ], a);
        }
      },
      'p24-half': {
        load() {
          const s = curveStage(Object.assign({}, SETUP.ch3cooh, { vMax: 50,
            aria: 'The CH₃COOH titration curve. At 12.50 mL, half way to the equivalence point, the flask holds as much CH₃COOH as CH₃COO⁻, and the pH equals pKa.' }));
          const e3 = '× 10<sup>−3</sup>';
          const tbl = '<table class="ab-table ab-mini ab-rxn"><tr><th>mol</th><th>' + h('CH₃COOH') + '</th><th>+ ' + h('OH⁻') + '</th><th>→ ' + h('CH₃COO⁻') + '</th></tr>' +
            '<tr><th>Start</th><td>2.50 ' + e3 + '</td><td>1.25 ' + e3 + '</td><td>0</td></tr>' +
            '<tr><th>Change</th><td>−1.25 ' + e3 + '</td><td>−1.25 ' + e3 + '</td><td>+1.25 ' + e3 + '</td></tr>' +
            '<tr><th>End</th><td>1.25 ' + e3 + '</td><td>0</td><td>1.25 ' + e3 + '</td></tr></table>';
          const lines = keepAns([
            { v: 12.50, eqn: 'V<sub>½</sub> = 25.00 mL ÷ 2 = 12.50 mL' },
            { eqn: 'mol ' + h('CH₃COOH') + ' = ' + U.chain('25.00 ' + U.x('mL'), L1000, U.frac('0.100 mol ' + h('CH₃COOH'), '1 ' + U.x('L'))) + ' = 2.50 ' + e3 + ' mol ' + h('CH₃COOH') },
            { eqn: 'mol ' + h('OH⁻') + ' = ' + U.chain('12.50 ' + U.x('mL'), L1000, U.frac('0.100 mol ' + h('OH⁻'), '1 ' + U.x('L'))) + ' = 1.25 ' + e3 + ' mol ' + h('OH⁻') },
            { eqn: tbl },
            { eqn: KAh + ' = ' + fr('[H₃O⁺][CH₃COO⁻]', '[CH₃COOH]') },
            { eqn: KAh + ' = ' + h('[H₃O⁺]') + ' × ' + U.frac(X('[CH₃COO⁻]'), X('[CH₃COOH]')) + ' = ' + h('[H₃O⁺]') },
            { show: { half: true }, eqn: pKa + ' = pH<sub>½</sub> = ' + ph(TT.ch3cooh, 12.5) },
            { eqn: KAh + ' = 10<sup>−' + ph(TT.ch3cooh, 12.5) + '</sup> = 1.8 × 10<sup>−5</sup>' }
          ]);
          stepper(lines, i => s.apply(lines, i), right, true);
          grid.classList.add('is-side');
        }
      },
      'p24-buffer': {
        tabs: [['band', 'The buffer region'], ['read', 'Reading a curve']],
        load(tab) {
          if (tab === 'read') {
            curveStage(Object.assign({}, SETUP.ch3cooh, { vMax: 50, v0: 50, lens: false, slider: false,
              show: { cursor: false, letters: [['A', 0], ['B', 6], ['C', 12.5], ['D', 25], ['E', 40]] },
              aria: 'The CH₃COOH titration curve with five points marked: A at 0 mL, B at 6 mL, C at 12.50 mL, D at 25.00 mL and E at 40 mL.' }));
            const AE = ['A', 'B', 'C', 'D', 'E'], pick = (q, k, why) => [q, opt(AE, AE.indexOf(k)), why];
            cards([
              pick('Which point shows the pH of the acid before any base is added?', 'A', 'A is at 0 mL: only CH₃COOH in water.'),
              pick('Which point is in the buffer region, but is not the half-volume point?', 'B', 'B is on the flat stretch, with lots of both CH₃COOH and CH₃COO⁻ in the flask.'),
              pick('At which point is pH = pKa?', 'C', 'C is at 12.50 mL, half way to the equivalence point.'),
              pick('At which point have equal moles of acid and base been added?', 'D', 'D is the equivalence point, at 25.00 mL.'),
              pick('At which point is there OH⁻ left over in the flask?', 'E', 'E is past the equivalence point, so the extra NaOH has nothing left to react with.')
            ]);
            grid.classList.add('is-side');
            return;
          }
          const T = TT.ch3cooh;
          const s = curveStage(Object.assign({}, SETUP.ch3cooh, { vMax: 50, band: [2.5, 22.5],
            aria: 'The CH₃COOH titration curve with the buffer region shaded from 2.50 mL to 22.50 mL, where the pH changes slowly.' }));
          const lines = [
            { v: 2.50, show: { band: true }, eqn: '2.50 mL: pH ' + ph(T, 2.5) },
            { v: 12.50, eqn: '12.50 mL: pH ' + ph(T, 12.5) },
            { v: 22.50, eqn: '22.50 mL: pH ' + ph(T, 22.5) },
            { v: 25.00, show: { eq: true }, eqn: '25.00 mL: pH ' + ph(T, 25) }
          ];
          stepper(lines, i => s.apply(lines, i));
        }
      },
      'p24-base': {
        load() {
          const T = TT.nh3, ph2 = T.phAt(12.5);
          const s = curveStage(Object.assign({}, SETUP.nh3, { vMax: 50,
            aria: 'The titration curve of 25.00 mL of 0.100 M NH₃ with 0.100 M HCl: the pH starts high and falls, with the equivalence point below pH 7.' }));
          const lines = [
            { v: 0 },
            { v: 12.50, show: { half: true }, eqn: 'pOH<sub>½</sub> = 14.00 − ' + ph2.toFixed(2) + ' = ' + (14 - ph2).toFixed(2) },
            { eqn: pKb + ' = pOH<sub>½</sub> = ' + (14 - ph2).toFixed(2) },
            { eqn: KBh + ' = 10<sup>−' + (14 - ph2).toFixed(2) + '</sup> = 1.8 × 10<sup>−5</sup>' },
            { v: 25.00, show: { eq: true } },
            { v: 50.00 }
          ];
          stepper(lines, i => s.apply(lines, i));
          cards([['Before we start: will the equivalence point be above, below, or at pH 7?', opt(['above 7', 'at 7', 'below 7'], 2),
            'At the equivalence point, the flask holds NH₄⁺ and Cl⁻. Cl⁻ is a spectator, and NH₄⁺ is a weak acid, so the pH is below 7: 5.28.']]);
        }
      },
      'p24-identity': {
        tabs: [['work', 'Worked example'], ['acid', 'Your turn: an acid'], ['base', 'Your turn: a base']],
        load(tab) {
          grid.classList.add('is-side');
          if (tab === 'acid') {
            curveStage({ T: TT.hy, vMax: 45, v0: 45, titrant: 'NaOH', lens: false, slider: false, show: { cursor: false, readings: reading(TT.hy, 11.30) },
              aria: 'The titration curve of 20.00 mL of HY with 0.1000 M NaOH, with the initial pH, the pH at 11.30 mL and the equivalence point at 22.60 mL marked.' });
            cards([
              ['20.00 mL of a weak acid, HY, is titrated with 0.1000 M NaOH. The equivalence point is at 22.60 mL, and the pH is 3.348 after 11.30 mL. What is Ka?', opt(['4.5 × 10⁻⁴', '2.2 × 10⁻¹¹', '7.0 × 10⁻³'], 0),
                '11.30 mL is half of 22.60 mL, so pKa = pH½ = 3.348 and Ka = 10⁻³·³⁴⁸ = 4.5 × 10⁻⁴. 7.0 × 10⁻³ comes from the initial pH instead.'],
              ['Which acid is HY?', opt(['HNO₂', 'HF', 'HCOOH'], 0), 'In the Data Booklet, 4.5 × 10⁻⁴ is closest to HNO₂ (4.6 × 10⁻⁴). HF is 3.5 × 10⁻⁴.'],
              ['What is [HY], from the volumes?', opt(['0.1130 M', '0.0885 M', '0.2260 M'], 0),
                '22.60 mL × 0.1000 mol/L = 2.260 × 10⁻³ mol OH⁻, the same as the mol of HY. 2.260 × 10⁻³ mol ÷ 0.02000 L = 0.1130 M.'],
              ['The initial pH is 2.156. Using Ka = 4.6 × 10⁻⁴, what is [HY] at the start?', opt(['0.11 M', '7.0 × 10⁻³ M', '4.6 × 10⁻⁴ M'], 0),
                '[H₃O⁺] = 10⁻²·¹⁵⁶ = 6.98 × 10⁻³ M. [HY] at equilibrium = (6.98 × 10⁻³)² ÷ 4.6 × 10⁻⁴ = 0.106 M; add back the 0.00698 M that ionized: 0.11 M. It agrees with 0.1130 M.']
            ]);
            return;
          }
          if (tab === 'base') {
            curveStage({ T: TT.bz, vMax: 45, v0: 45, titrant: 'HCl', lens: false, slider: false, show: { cursor: false, readings: reading(TT.bz, 10.65) },
              aria: 'The titration curve of 25.00 mL of an unknown weak base with 0.1000 M HCl, with the initial pH, the pH at 10.65 mL and the equivalence point at 21.30 mL marked.' });
            cards([
              ['25.00 mL of a weak base is titrated with 0.1000 M HCl. The equivalence point is at 21.30 mL, and the pH is 9.309 after 10.65 mL. What is Kb?', opt(['2.0 × 10⁻⁵', '4.9 × 10⁻¹⁰', '1.0 × 10⁻⁷'], 0),
                'Change the pH to a pOH first: 14.000 − 9.309 = 4.691. pKb = pOH½, so Kb = 10⁻⁴·⁶⁹¹ = 2.0 × 10⁻⁵. 4.9 × 10⁻¹⁰ is 10⁻pH: that is the Ka of its conjugate acid, not Kb.'],
              ['Which base is it?', opt(['CN⁻', 'NH₃', 'HCOO⁻'], 0),
                'Ka of its conjugate acid = Kw ÷ 2.0 × 10⁻⁵ = 5.0 × 10⁻¹⁰. In the Data Booklet that is closest to HCN (4.9 × 10⁻¹⁰), so the base is CN⁻ (from NaCN, say). NH₄⁺ is 5.6 × 10⁻¹⁰.'],
              ['What is the concentration of the base, from the volumes?', opt(['0.0852 M', '0.1174 M', '0.0426 M'], 0),
                '21.30 mL × 0.1000 mol/L = 2.130 × 10⁻³ mol H₃O⁺, the same as the mol of base. 2.130 × 10⁻³ mol ÷ 0.02500 L = 0.0852 M.']
            ]);
            return;
          }
          const T = TT.hx;
          const q = '25.00 mL of a weak acid, HX, is titrated with 0.1000 M NaOH. The initial pH is 2.450, the pH after 9.20 mL is 3.750, and the equivalence point is at 18.40 mL. Find K<sub>a</sub> and identify HX. Then find [HX] two ways: from the volumes, and from the initial pH and K<sub>a</sub>.';
          left.appendChild(el('div', 'ab-calc-q', q));
          const tc = curveStage({ T, vMax: 40, v0: 40, titrant: 'NaOH', lens: false, slider: false, show: { cursor: false, readings: reading(T, 9.20) },
            aria: 'The titration curve of 25.00 mL of HX with 0.1000 M NaOH, with the initial pH 2.450, the pH 3.750 at 9.20 mL and the equivalence point at 18.40 mL marked.' });
          const light = kaTable(KA_ROWS, right);
          const lines = keepAns([
            { show: { half: true }, eqn: 'V<sub>½</sub> = 18.40 mL ÷ 2 = 9.20 mL' },
            { eqn: pKa + ' = pH<sub>½</sub> = 3.750' },
            { eqn: KAh + ' = 10<sup>−3.750</sup> = 1.8 × 10<sup>−4</sup>' },
            { lit: 'HCOOH', eqn: 'HX = HCOOH' },
            { eqn: h('HCOOH + OH⁻ → HCOO⁻ + H₂O') },
            { eqn: 'mol HCOOH = ' + U.chain('18.40 ' + U.x('mL'), L1000, U.frac('0.1000 ' + X('mol OH⁻'), '1 ' + U.x('L')), U.frac('1 mol HCOOH', '1 ' + X('mol OH⁻'))) + ' = 1.840 × 10<sup>−3</sup> mol HCOOH' },
            { eqn: '[HCOOH] = ' + U.chain(U.frac('1.840 × 10<sup>−3</sup> mol HCOOH', '25.00 ' + U.x('mL')), M1000) + ' = 0.07360 M' },
            { eqn: h('[H₃O⁺]') + ' = 10<sup>−2.450</sup> = 3.55 × 10<sup>−3</sup> M' },
            { eqn: KAh + ' = ' + U.frac(h('[H₃O⁺][HCOO⁻]'), '[HCOOH]<sub>eq</sub>') + ' = ' + U.frac(h('[H₃O⁺]') + '<sup>2</sup>', '[HCOOH]<sub>eq</sub>') },
            { eqn: '[HCOOH]<sub>eq</sub> = ' + U.frac(h('[H₃O⁺]') + '<sup>2</sup>', KAh) + ' = ' + U.frac('(3.55 × 10<sup>−3</sup>)<sup>2</sup>', '1.8 × 10<sup>−4</sup>') + ' = 0.0700 M' },
            { eqn: '[HCOOH] = 0.0700 M + 0.00355 M = 0.074 M' }
          ]);
          // the table row and the curve's half-volume marker follow the steps
          stepper(lines, i => {
            let lit = null; const show = { cursor: false, readings: reading(T, 9.20) };
            for (let k = 0; k <= i; k++) { if (lines[k].lit) lit = lines[k].lit; if (lines[k].show) Object.assign(show, lines[k].show); }
            light(lit);
            tc.st.show = show;
          }, right, true);
        }
      },
      'p24-which': {
        load() {
          const pts = T => T.curve(50, 240), mini = (...c) => A.miniCurve(c, 50);
          const nh3 = pts(TT.nh3);
          const WS = (k, why, pic) => ['Is the acid in this flask weak or strong?', opt(['weak', 'strong'], k), why, pic];
          cards([
            WS(1, 'It starts near pH 1, stays flat, then jumps straight up through pH 7, and the equivalence point is at pH 7. That is a strong acid.', mini([pts(TT.hcl)])),
            WS(0, 'It starts higher, rises quickly at first, then flattens into a buffer region, and the equivalence point is above pH 7. That is a weak acid.', mini([pts(TT.hf)])),
            ['What is in this flask?', opt(['an acid, titrated with a base', 'a base, titrated with an acid'], 1), 'The pH starts high and falls as the titrant goes in.', mini([nh3])],
            ['For the same flask, is the equivalence point above, below, or at pH 7?', opt(['above 7', 'at 7', 'below 7'], 2),
              'A weak base titrated with a strong acid leaves its conjugate acid at the equivalence point, so the pH is below 7.', mini([nh3])],
            ['Two weak acids at the same concentration. Which one has the larger Ka?', opt(['acid 1', 'acid 2', 'the same'], 0),
              'Acid 1 has the lower pH at the half-volume point, so a lower pKa and a bigger Ka.', mini([pts(TT.hno2), '1'], [pts(TT.ch3cooh), '2'])],
            ['At the half-volume point of a titration, the pH is 6.00. What is Ka for the acid?', opt(['1.0 × 10⁻⁶', '6.00', '1.0 × 10⁻⁸'], 0), 'pKa = pH½ = 6.00, so Ka = 10⁻⁶·⁰⁰ = 1.0 × 10⁻⁶.'],
            ['We add 25 mL of distilled water to the acid in the flask before we titrate. The volume of NaOH needed to reach the equivalence point…', opt(['goes up', 'goes down', 'stays the same'], 2),
              'Water does not change the moles of acid, and the moles of acid set the moles of NaOH needed.']
          ], 2);
        }
      },
      'p24-sim': {
        tabs: [['hcl', 'HCl'], ['hf', 'HF'], ['ch3cooh', 'CH₃COOH'], ['hcn', 'HCN'], ['nh3', 'NH₃']],
        load(tab) {
          const S = SETUP[tab], veq = S.T.veq;
          const s = curveStage(Object.assign({}, S, { vMax: 50,
            aria: 'The titration curve of 25.00 mL of ' + S.name + ' with 0.100 M ' + S.titrant + '. Drag along the curve, or use the slider, to see the flask at any volume.' }));
          const lines = [{ v: veq / 2, show: { half: true } }, { v: veq, show: { eq: true } }, { v: 50 }];
          stepper(lines, i => s.apply(lines, i));
        }
      }
    };
  };
})();
