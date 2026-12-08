/* Guide 3 stage sections (titration-curves.html): Part 3, Weak Acid Titrations (Hebden IV.16, IV.18).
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
    const N0 = 6;   // 20 on the wide presentation-view flask (AbDraw.tcurveLayout lens.n)
    const fill = (k, m) => Array(Math.max(0, m)).fill(k);
    const slots = (arr, len) => arr.concat(fill(null, len - arr.length)).slice(0, len);
    // a weak acid HA with NaOH: HA → A⁻ as OH⁻ goes in; Na⁺ comes in with it; OH⁻ builds up past the equivalence point.
    // HA and A⁻ are counted straight from the moles, so the half-volume point shows as many HA as A⁻.
    // H₃O⁺ and OH⁻ come from the pH (ions below): an acidic flask always shows some H₃O⁺, a basic one some OH⁻. At the
    // start, the A⁻ that ionized comes with its H₃O⁺ (2 of each in 20); once base is in, the A⁻ it made covers that.
    // A strong acid is H₃O⁺ (→ water) with Cl⁻, on a softened scale: the fraction left (or the excess OH⁻) to the power
    // 0.6, so a few H₃O⁺ are still there at pH 2.69 (3 of 20 at 24.00 mL). The charges still balance: Cl⁻ = H₃O⁺ + Na⁺
    // before the equivalence point, Na⁺ = Cl⁻ + OH⁻ after it.
    const soft = f => Math.pow(clamp(f, 0, 1), 0.6);
    // H₃O⁺ and OH⁻ from the pH: N × √(concentration ÷ the analyte's), the same softened scale as the strong acid;
    // at least 1 whenever the flask is clearly acidic (pH below 6.5) or basic (above 7.5)
    const ions = (T, r, N) => {
      const ph = T.phAt(r * T.veq), h = Math.pow(10, -ph), oh = 1e-14 / h;
      const n = (x, on) => on ? Math.max(1, Math.round(N * Math.sqrt(Math.min(1, x / T.spec.c)))) : 0;
      return { h: n(h, ph < 6.5), oh: n(oh, ph > 7.5) };
    };
    const lensAcid = (HA, Aq, T) => (r, N = N0) => {
      if (!HA) {
        const left = Math.round(N * soft(1 - r)), nOH = Math.round(N * soft(r - 1));
        return Array.from({ length: N }, (_, i) => i < left ? 'H3O' : 'Wn').concat(fill('Cl', N),
          slots(fill('Na', N - left + nOH), 2 * N), slots(fill('OH', nOH), N));
      }
      // at the equivalence point (within 1 %), the OH⁻ comes from A⁻ + H₂O → HA + OH⁻, not from NaOH: one A⁻ is HA again
      const io = ions(T, r, N), win = Math.abs(r - 1) <= 0.01, nOHw = r <= 1.01 ? io.oh : 0;
      const nN = Math.min(N, Math.max(Math.round(N * clamp(r, 0, 1)), io.h)) - (win ? nOHw : 0), nNa = Math.min(2 * N, Math.round(N * r));
      const nOH = r > 1.01 ? Math.min(N, Math.max(Math.round(N * (r - 1)), io.oh)) : 0;
      return Array.from({ length: N }, (_, i) => i < nN ? Aq : HA).concat(slots(fill('Na', nNa), 2 * N), slots(fill('OH', nOH), N),
        slots(fill('H3O', io.h), N), slots(fill('OHw', nOHw), N));
    };
    // a weak base B with HCl: B → BH⁺; Cl⁻ comes in with it; H₃O⁺ builds up past the equivalence point.
    // As for the weak acid, flipped: a basic flask shows some OH⁻ (with the BH⁺ it made at the start), an acidic one H₃O⁺.
    const lensBase = (B, BH, T) => (r, N = N0) => {
      // at the equivalence point, the H₃O⁺ comes from BH⁺ + H₂O → B + H₃O⁺, not from HCl: one BH⁺ is B again
      const io = ions(T, r, N), win = Math.abs(r - 1) <= 0.01, nHw = r <= 1.01 ? io.h : 0;
      const nN = Math.min(N, Math.max(Math.round(N * clamp(r, 0, 1)), io.oh)) - (win ? nHw : 0), nCl = Math.min(2 * N, Math.round(N * r));
      const nH = r > 1.01 ? Math.min(N, Math.max(Math.round(N * (r - 1)), io.h)) : 0;
      return Array.from({ length: N }, (_, i) => i < nN ? BH : B).concat(slots(fill('Cl', nCl), 2 * N), slots(fill('H3O', nH), N),
        slots(fill('OH', io.oh), N), slots(fill('H3Ow', nHw), N));
    };
    // the reaction, each term sized by how much of it is in the flask (r = volume ÷ equivalence volume)
    const ex = r => Math.max(0, r - 1), done = r => Math.min(1, r);
    const eqStrong = r => [['H₃O⁺', soft(1 - r), 'acid'], '+', ['OH⁻', soft(r - 1), 'base'], '→', ['2 H₂O', null, 'water']];   // the flask's softened scale
    const eqAcid = (HA, Aq) => r => [[HA, 1 - r, 'mol'], '+', ['OH⁻', ex(r), 'base'], '→', [Aq, done(r), 'anion'], '+', ['H₂O', null, 'water']];
    const eqBase = (B, BH) => r => [[B, 1 - r, B.indexOf('⁻') >= 0 ? 'anion' : 'mol'], '+', ['H₃O⁺', ex(r), 'acid'], '→', [BH, done(r), BH.indexOf('⁺') >= 0 ? 'cation' : 'mol'], '+', ['H₂O', null, 'water']];
    const REG = {
      // [name, from, to, at]: the region runs from..to (fractions of the equivalence volume); a click goes to at
      strong: [['Initial', 0, 0.02, 0], ['Acid left over', 0.02, 0.98, 0.5], ['Equivalence point', 0.98, 1.02, 1], ['Excess base', 1.02, 1e9, 2]],
      weak: [['Initial', 0, 0.1, 0], ['Buffer region', 0.1, 0.9, 0.5], ['Equivalence point', 0.98, 1.02, 1], ['Excess base', 1.02, 1e9, 2]],
      base: [['Initial', 0, 0.1, 0], ['Buffer region', 0.1, 0.9, 0.5], ['Equivalence point', 0.98, 1.02, 1], ['Excess acid', 1.02, 1e9, 2]]
    };
    const regions = k => REG[k].map(([name, from, to, at]) => ({ name, from, to, at }));
    // the flask: the titrant's ions fall in from the top, and its reacting ion travels to what it reacts with;
    // spectator ions are dull, the reacting ion rich, so the reaction is what stands out
    const naoh = (from, to) => ({ drop: { ion: 'OH', spect: ['Na'], from, to, hyd: 'OHw' }, look: { Na: 'dull', Cl: 'dull', OH: 'rich' } });
    const hcl = (from, to) => ({ drop: { ion: 'H3O', spect: ['Cl'], from, to, hyd: 'H3Ow' }, look: { Cl: 'dull', Na: 'dull', H3O: 'rich' } });
    const SETUP = {
      hcl: Object.assign({ T: TT.hcl, titrant: 'NaOH', regions: regions('strong'), lens: lensAcid(null), eq: eqStrong, name: '0.100 M HCl' }, naoh('H3O', 'Wn')),
      ch3cooh: Object.assign({ T: TT.ch3cooh, titrant: 'NaOH', regions: regions('weak'), lens: lensAcid('CH3COOH', 'CH3COO', TT.ch3cooh), eq: eqAcid('CH₃COOH', 'CH₃COO⁻'), name: '0.100 M CH₃COOH' }, naoh('CH3COOH', 'CH3COO')),
      nh3: Object.assign({ T: TT.nh3, titrant: 'HCl', regions: regions('base'), lens: lensBase('NH3', 'NH4', TT.nh3), eq: eqBase('NH₃', 'NH₄⁺'), name: '0.100 M NH₃' }, hcl('NH3', 'NH4')),
      hf: Object.assign({ T: TT.hf, titrant: 'NaOH', regions: regions('weak'), lens: lensAcid('HF', 'F', TT.hf), eq: eqAcid('HF', 'F⁻'), name: '0.100 M HF' }, naoh('HF', 'F')),
      hcn: Object.assign({ T: TT.hcn, titrant: 'NaOH', regions: regions('weak'), lens: lensAcid('HCN', 'CN', TT.hcn), eq: eqAcid('HCN', 'CN⁻'), name: '0.100 M HCN' }, naoh('HCN', 'CN'))
    };

    // ---------- a titration curve on the stage ----------
    // o: SETUP fields plus { vMax, v0, show, ghost: { T, label }, band, lens: false (the plot takes the width), aria, host }
    // Returns { st, apply(lines, i) }: a line's v moves along the curve (animated), its show turns markers on.
    let uid = 0;
    function curveStage(o) {
      // presentation view, full width: the wide picture (curve left, flask filling the right half)
      const wide = o.lens && o.wide !== false && K.presenting() && !narrow();
      const c = K.cur(), w = wide ? 1100 : picW(), T = o.T, vMax = o.vMax || 50;
      let lay = A.tcurveLayout(w, o.lens ? true : false);
      const st = { v: o.v0 || 0, target: o.v0 || 0, ph: T.phAt(o.v0 || 0), show: Object.assign({}, o.show) };
      const spec = { T, pts: T.curve(vMax, 500), vMax, titrant: o.titrant, regions: o.regions, lens: o.lens || null, eq: o.lens ? o.eq : null,
        paint: !!o.paint, drop: o.drop || null, look: o.look || null, band: o.band || null, ghost: o.ghost ? { pts: o.ghost.T.curve(vMax, 400), label: o.ghost.label } : null,
        lensKey: 'tc-' + c.id + '-' + (c.tab || '') + '-' + (uid++) };
      const host = o.host || left;
      let sl = null, sayT = 0;
      const live = el('p', 'sr-only'); live.setAttribute('aria-live', 'polite');
      const say = () => { clearTimeout(sayT); sayT = setTimeout(() => {
        live.textContent = st.v.toFixed(2) + ' mL of ' + o.titrant + ' added. pH ' + st.ph.toFixed(2) + ', ' + (st.ph < 6.995 ? 'acidic' : st.ph > 7.005 ? 'basic' : 'neutral') + '.';
      }, 300); };
      const cv = K.canvas(lay.H, (g, W, H, t, dt) => {
        if (st.v !== st.target) {   // move along the curve, easing in; never faster than 2 pH units a second, so the jump is slow
          const d = st.target - st.v, slope = Math.abs(T.phAt(st.v + 0.02 * Math.sign(d)) - st.ph) / 0.02;
          const sp = Math.min(Math.max(2, Math.abs(d) * 0.6), Math.max(0.03, 2 / Math.max(slope, 1e-3))) * dt;
          st.v = Math.abs(d) <= sp ? st.target : st.v + Math.sign(d) * sp;
          st.ph = T.phAt(st.v);
          if (sl) sl.value = st.v;
          if (st.v === st.target) say();
        }
        if (o.onFrame) o.onFrame(st);   // something on the stage that follows the volume (the live ICE table)
        A.tcurve(g, W, H, spec, st, t);
      }, () => {}, o.aria, w, host);
      // the wide picture takes the shape of the space it has: as wide as the stage allows at its height
      if (wide) {
        const wrap = cv.cv.parentElement;
        const fit = () => {
          if (!K.presenting() || !wrap.isConnected) return;
          const r = wrap.getBoundingClientRect(); if (r.height < 80 || r.width < 200) return;
          const nw = Math.round(clamp(lay.H * r.width / r.height, 1000, 1800));
          if (Math.abs(nw - cv.w) < 16) return;
          cv.w = nw; cv.cv.width = nw * 2; lay = A.tcurveLayout(nw, true);
        };
        if (window.ResizeObserver) new ResizeObserver(fit).observe(wrap);
        requestAnimationFrame(fit);
      }
      function jump(v) { v = Math.round(clamp(v, 0, vMax) * 20) / 20; st.v = st.target = v; st.ph = T.phAt(v); if (sl) sl.value = v; say(); }
      // a press or drag on the plot moves to that volume
      const toV = e => { const r = cv.cv.getBoundingClientRect(), x = (e.clientX - r.left) * cv.w / r.width, y = (e.clientY - r.top) * cv.h / r.height, p = lay.plot;
        return { v: (x - p.x0) / (p.x1 - p.x0) * vMax, inside: x > p.x0 - 12 && x < p.x1 + 12 && y > p.y0 - 12 && y < p.y1 + 26 }; };
      let drag = false;
      cv.cv.style.touchAction = 'pan-y';
      const pillAt = e => { const r = cv.cv.getBoundingClientRect(), x = (e.clientX - r.left) * cv.w / r.width, y = (e.clientY - r.top) * cv.h / r.height;
        return st.show.cursor === false ? null : (st.pills || []).find(p => x >= p.x && x <= p.x + p.w && y >= p.y - 4 && y <= p.y + p.h + 4); };
      cv.cv.addEventListener('pointermove', e => { if (!drag) cv.cv.style.cursor = pillAt(e) ? 'pointer' : ''; });
      cv.cv.addEventListener('pointerdown', e => {
        const pill = pillAt(e);   // a region's name: move along the curve to that point
        if (pill) { st.target = Math.round(clamp(pill.v, 0, vMax) * 20) / 20; return; }
        const q = toV(e); if (!q.inside) return; drag = true; try { cv.cv.setPointerCapture(e.pointerId); } catch (er) { /* old browser */ } jump(q.v); });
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
      return { st, apply, spec, onFrame: f => { o.onFrame = f; } };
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


    // ---------- the pH at the equivalence point, in two parts (teacher, 2026-11-29) ----------
    // Step 1 fills the stage: a moles ICE table (the acid and the OH⁻ both go to zero, leaving the conjugate base), the
    // total volume, then [CH₃COO⁻]. Step 2 replaces it: Step 1 fades out and the concentration travels into the I row of
    // the next ICE table, which is solved as in Part 2.3. One Next step walks both steps; Back returns to Step 1.
    function twoPartPH() {
      const c = K.cur(), e3 = '2.50 × 10⁻³';
      left.appendChild(el('div', 'ab-calc-q', 'What is the pH at the equivalence point when 25.00 mL of 0.100 M CH<sub>3</sub>COOH is titrated with 0.100 M NaOH?'));
      const part = (title, tb) => {
        const p = el('div', 'ab-part'), body = el('div', 'ab-part-body'); p.append(el('div', 'ab-part-title', title), body);
        const tw = el('div', 'ab-ice'); tw.appendChild(tb.el); body.appendChild(tw);   // presentation view: table left, working right
        const box = el('div', 'ab-eqn ab-calc ua-hold'); body.appendChild(box);
        left.appendChild(p); return { p, tb, box };
      };
      // the table's head is the equation (H₂O, a liquid, left out of the moles table)
      const t1 = IceUI.table({ unit: 'mol', split: 2, species: ['CH₃COOH', 'OH⁻', 'CH₃COO⁻'].map(h),
        rows: { I: [e3, e3, '0'].map(h), C: ['−' + e3, '−' + e3, '+' + e3].map(h), E: ['0', '0', e3].map(h) } }, 'walk');
      t1.el.querySelectorAll('th.ice-op').forEach(th => { if (th.textContent === '⇌') th.textContent = '→'; });   // it goes to completion
      const t2 = IceUI.table({ unit: 'M', split: 2, species: ['CH₃COO⁻', 'H₂O', 'CH₃COOH', 'OH⁻'].map(h),
        rows: { I: ['0.0500', '', '0', '0'], C: ['−x', '', '+x', '+x'], E: ['0.0500 − x', '', 'x', 'x'] } }, 'walk');
      const P1 = part('Step 1: Finding ' + h('[CH₃COO⁻]') + ' at the equivalence point', t1);
      const P2 = part('Step 2: Finding the pH', t2);
      P2.p.hidden = true;
      grid.classList.add('is-ice', 'is-parts');   // not is-calc: its rules would stop each part's working scrolling in place
      const fly = '<span class="ab-fly-src">0.0500 M</span>';
      const lines = keepAns([
        { part: 1, show: ['I0'], hl: 'I', eqn: 'mol ' + h('CH₃COOH') + ' = ' + U.chain('25.00 ' + U.x('mL'), L1000, U.frac('0.100 mol ' + h('CH₃COOH'), '1 ' + U.x('L'))) + ' = 2.50 × 10<sup>−3</sup> mol ' + h('CH₃COOH') },
        { part: 1, show: ['I1', 'I2'], hl: 'I', eqn: 'mol ' + h('OH⁻') + ' = ' + U.chain('25.00 ' + U.x('mL'), L1000, U.frac('0.100 mol ' + h('OH⁻'), '1 ' + U.x('L'))) + ' = 2.50 × 10<sup>−3</sup> mol ' + h('OH⁻') },
        { part: 1, show: ['C'], hl: 'C' },
        { part: 1, show: ['E'], hl: 'E' },
        { part: 1, eqn: 'V<sub>total</sub> = 25.00 mL ' + h('CH₃COOH') + ' + 25.00 mL NaOH = 50.00 mL' },
        { part: 1, eqn: h('[CH₃COO⁻]') + ' = ' + U.chain(U.frac('2.50 × 10<sup>−3</sup> mol ' + h('CH₃COO⁻'), '50.00 ' + U.x('mL')), M1000) + ' = ' + fly },
        { part: 1, check: true },   // the last step of Step 1 crosses out its units (teacher, 2026-12-03)
        { part: 2, show: ['I'], hl: 'I', fly: true },
        { part: 2, show: ['C'], hl: 'C' },
        { part: 2, show: ['E'], hl: 'E' },
        { part: 2, eqn: KBh + ' = ' + U.frac('K<sub>w</sub>', KAh + '(' + h('CH₃COOH') + ')') + ' = ' + U.frac('1.00 × 10<sup>−14</sup>', '1.8 × 10<sup>−5</sup>') + ' = 5.6 × 10<sup>−10</sup>' },
        { part: 2, eqn: KBh + ' = ' + fr('[CH₃COOH][OH⁻]', '[CH₃COO⁻]') + ' = ' + U.frac('x<sup>2</sup>', '0.0500 − x') + ' = 5.6 × 10<sup>−10</sup>' },
        { part: 2, eqn: 'Assume 0.0500 − x ≈ 0.0500' },
        { part: 2, eqn: 'x = √(0.0500 × 5.6 × 10<sup>−10</sup>) = 5.3 × 10<sup>−6</sup> M = ' + h('[OH⁻]') },
        { part: 2, eqn: 'pOH = −log(5.3 × 10<sup>−6</sup>) = 5.28' },
        { part: 2, eqn: 'pH = 14.00 − 5.28 = 8.72' }
      ]);
      const still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      let showing = 1, token = 0;
      // one part's table and working, up to line i (hold: keys kept blank for now, the travelling value's cell)
      function draw(P, n, i, fwd, hold) {
        const sh = new Set(), now = new Set(), keys = k => k.length === 1 ? [0, 1, 2, 3].map(j => k + j) : [k];
        const mine = []; let hl = null;
        for (let k = 0; k <= i; k++) {
          if (lines[k].part !== n) continue;
          (lines[k].show || []).forEach(key => keys(key).forEach(x => { if (!hold || !hold.has(x)) { sh.add(x); if (k === i) now.add(x); } }));
          if (lines[k].eqn) mine.push(lines[k].eqn);
          if (k === i) hl = lines[k].hl || null;
        }
        P.tb.render(sh, now, hl);
        const newest = lines[i] && lines[i].part === n && lines[i].eqn;
        P.box.innerHTML = mine.map((e, k) => '<div class="ab-calc-line' + (k === mine.length - 1 && newest && fwd ? ' is-new' : '') + '">' + e + '</div>').join('');
        P.box.classList.toggle('is-empty', !mine.length);
        // the crossing out is the last check: struck only from that part's check line on, after the lines are laid out
        P.box.classList.remove('ua-checked');
        if (lines.slice(0, i + 1).some(l => l.check && l.part === n)) { void P.box.offsetWidth; P.box.classList.add('ua-checked'); }
        if (fwd) { P.box.scrollTop = P.box.scrollHeight; requestAnimationFrame(() => { P.box.scrollTop = P.box.scrollHeight; }); }   // the newest line stays in view
      }
      function show(n) { P1.p.hidden = n !== 1; P2.p.hidden = n !== 2; P1.p.classList.remove('is-out'); P2.p.classList.remove('is-in'); showing = n; }
      c.lines = lines;
      // the stepper only counts the steps (its lines carry no text); the two parts draw their own working
      c.steps = UI.stepper(left, lines.map(() => ({})), { bar: footR, onStep: (i, ln, fwd) => {
        const my = ++token, n = i >= 0 ? lines[i].part : 1;
        if (!(n === 2 && showing === 1 && fwd && lines[i].fly) || still) {
          document.querySelectorAll('.ab-fly').forEach(f => f.remove());
          show(n); draw(P1, 1, i, fwd); draw(P2, 2, i, fwd); return;
        }
        // into Step 2: Step 1 fades out, Step 2 fades in, and the concentration travels into the new table's I row
        const src = P1.box.querySelector('.ab-fly-src'), from = src && src.getBoundingClientRect();
        P1.p.classList.add('is-out');
        setTimeout(() => {
          if (my !== token) return;
          show(2); P2.p.classList.add('is-in');
          draw(P2, 2, i, fwd, new Set(['I0']));
          const cell = t2.cells.I0.td, to = cell.getBoundingClientRect();
          if (!from || !to.width) { draw(P2, 2, i, fwd); return; }
          const f = el('span', 'ab-fly', '0.0500 M'); document.body.appendChild(f);
          const fs = getComputedStyle(src), ts = getComputedStyle(cell);
          Object.assign(f.style, { left: from.left + 'px', top: from.top + 'px', fontSize: fs.fontSize });
          requestAnimationFrame(() => requestAnimationFrame(() => {
            Object.assign(f.style, { left: (to.left + to.width / 2) + 'px', top: (to.top + to.height / 2) + 'px', fontSize: ts.fontSize, transform: 'translate(-50%, -50%)' });
          }));
          setTimeout(() => { f.remove(); if (my === token) draw(P2, 2, i, false); }, 1300);
        }, 550);
      } });
    }

    return {
      // ================= Part 3: Weak Acid Titrations (Hebden IV.16, IV.18) =================
      'p3-strong': {
        relayout: true,   // presentation view draws the wide curve
        load() {
          const s = curveStage(Object.assign({}, SETUP.hcl, { vMax: 50,
            aria: 'The titration curve of 25.00 mL of 0.100 M HCl with 0.100 M NaOH: pH against the volume of NaOH added, with the flask shown as particles.' }));
          const lines = [
            { v: 0 },        // no written equation here: the one on the curve, sized by what is in the flask, is the focus
            { v: 12.50 },
            { v: 24.00 },
            { v: 25.00, show: { eq: true } },
            { v: 50.00 }
          ];
          // the question to think about goes once the titration starts (Next step), and comes back at the start
          const ask = el('p', 'ab-ask', 'What do you think this curve will look like as the titration goes on?');
          stepper(lines, i => { s.apply(lines, i); ask.hidden = i >= 0; });
          right.appendChild(ask);
        }
      },
      'p3-weak': {
        relayout: true,   // presentation view draws the wide curve
        load() {
          const s = curveStage(Object.assign({}, SETUP.ch3cooh, { vMax: 50, paint: true, ghost: { T: TT.hcl, label: '0.100 M HCl' },
            aria: 'The titration curve of 25.00 mL of 0.100 M CH₃COOH with 0.100 M NaOH, drawn over the faint curve for 0.100 M HCl.' }));
          const lines = [
            { v: 0 }, { v: 2.50 }, { v: 22.50 },
            { v: 25.00, show: { eq: true } },
            { v: 50.00 }
          ];
          let pre = null;   // the Before we start question goes once the titration starts, and comes back at the start
          stepper(lines, i => { s.apply(lines, i); if (pre) pre.hidden = i >= 0; });
          cards([['Before we start: which acid needs more NaOH to reach the equivalence point?', opt(['0.100 M HCl', '0.100 M CH₃COOH', 'The same'], 2),
            'Both flasks hold 2.50 × 10⁻³ mol of acid, and each reacts with OH⁻ 1 : 1. A weak acid barely ionizes in water, but it still reacts completely with OH⁻.']]);
          pre = right.lastElementChild;
        }
      },
      'p3-eqpH': {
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
          if (tab === 'calc') { twoPartPH(); return; }
          // three flasks at their equivalence points (particles scaled; the pH under each is exact)
          const a = K.anim(); K.cur().anim = a;
          const F = [
            { title: 'HCl + NaOH', list: fill('Na', 5).concat(fill('Cl', 5)), note: 'Na⁺ and Cl⁻: spectators', ph: TT.hcl.phAt(25) },
            // a CH₃COO⁻ has taken H⁺ from water (CH₃COOH + OH⁻), and an NH₄⁺ has given H⁺ to water (NH₃ + H₃O⁺); every few
            // seconds the H⁺ goes back and another one reacts with water (AbDraw hydStep), so it is that ion making the pH
            { title: 'CH₃COOH + NaOH', list: fill('Na', 5).concat(fill('CH3COO', 4), ['CH3COOH', 'OHw']), note: 'CH₃COO⁻: a weak base', ph: TT.ch3cooh.phAt(25),
              drop: { from: 'CH3COOH', to: 'CH3COO', hyd: 'OHw' } },
            { title: 'NH₃ + HCl', list: fill('NH4', 4).concat(['NH3', 'H3Ow'], fill('Cl', 5)), note: 'NH₄⁺: a weak acid', ph: TT.nh3.phAt(25),
              drop: { from: 'NH3', to: 'NH4', hyd: 'H3Ow' } }
          ];
          const w = picW();
          K.canvas(340, (g, W, H, t, dt) => {
            K.stepAnim(a, dt);
            const P = A.pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
            const gap = 14, ww = (W - 2 * 10 - 2 * gap) / 3;
            F.forEach((f, k) => {
              const x = 10 + k * (ww + gap), on = a.f >= k + 0.5;
              A.ftext(g, f.title, x + ww / 2, 26, P.ink, W < 600 ? 14 : 17, 700);
              A.solutionWindow(g, { x, y: 40, w: ww, h: 210 }, f.list, t, { key: 'eqf-' + k, size: W < 600 ? 10 : 12, water: 12, drop: f.drop || null, look: { Na: 'dull', Cl: 'dull' } });
              g.globalAlpha = on ? 1 : 0;
              A.ftext(g, f.note, x + ww / 2, 276, P.dim, W < 600 ? 11 : 14, 700);
              A.text(g, 'pH ' + f.ph.toFixed(2), x + ww / 2, 316, f.ph < 6.995 ? A.roleText('acid', P) : f.ph > 7.005 ? A.roleText('base', P) : P.ink, W < 600 ? 22 : 28, 700);
              g.globalAlpha = 1;
            });
            A.text(g, 'scaled', W - 12, H - 6, P.dim, 11, 500, 'right');
          }, () => K.tap(a), 'Three flasks at their equivalence points: NaCl (Na⁺ and Cl⁻) at pH 7.00; NaCH₃COO (Na⁺ and CH₃COO⁻, with a CH₃COOH and an OH⁻ made from water) at pH 8.72; NH₄Cl (NH₄⁺ and Cl⁻, with an NH₃ and an H₃O⁺ made from water) at pH 5.28.', w);
          K.steps([
            { state: 1, eqn: 'HCl + NaOH → Na<sup>+</sup> + Cl<sup>−</sup> + H<sub>2</sub>O' },
            { state: 2, eqn: h('CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻') },
            { state: 3, eqn: h('NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺') }
          ], a);
        }
      },
      'p3-half': {
        load() {
          const s = curveStage(Object.assign({}, SETUP.ch3cooh, { vMax: 50, wide: false,
            aria: 'The CH₃COOH titration curve. At 12.50 mL, half way to the equivalence point, the flask holds as much CH₃COOH as CH₃COO⁻, and the pH equals pKa.' }));
          // the moles ICE table fills in live as the line is drawn (o.onFrame), ending with equal moles of CH₃COOH and CH₃COO⁻.
          // CH₃COOH is marked grey and CH₃COO⁻ yellow (their particles' colours) in the table and in the equations.
          const HA = x => '<span class="ab-sp-ha">' + h(x) + '</span>', AM = x => '<span class="ab-sp-a">' + h(x) + '</span>';
          const n0 = 2.50e-3, mol = x => { if (x < 1e-9) return '0'; const q = CH.sci(x, 3); return q.m + ' × 10<sup>' + String(q.e).replace('-', '−') + '</sup>'; };
          const tb = IceUI.table({ unit: 'mol', split: 2, species: [HA('CH₃COOH'), h('OH⁻'), AM('CH₃COO⁻')], preshown: true,
            rows: { I: [mol(n0), '0', '0'], C: ['0', '0', '0'], E: [mol(n0), '0', '0'] } }, 'walk');
          tb.el.querySelectorAll('th.ice-op').forEach(th => { if (th.textContent === '⇌') th.textContent = '→'; });
          const tw = el('div', 'ab-ice ab-live'); tw.appendChild(tb.el); right.appendChild(tw);
          tb.render(new Set(), null, null);
          const set = (k, html) => { if (tb.cells[k].val.innerHTML !== html) tb.cells[k].val.innerHTML = html; };
          let lastV = -1;
          const live = st => {
            if (st.v === lastV) return; lastV = st.v;
            const add = st.v * 0.100 / 1000, r = Math.min(add, n0), sg = (c, x) => x < 1e-9 ? '0' : c + mol(x);
            set('I1', mol(add)); set('C0', sg('−', r)); set('C1', sg('−', r)); set('C2', sg('+', r));
            set('E0', '<span class="ab-sp-ha">' + mol(n0 - r) + '</span>'); set('E1', mol(add - r)); set('E2', '<span class="ab-sp-a">' + mol(r) + '</span>');
            tw.classList.toggle('is-equal', Math.abs(st.v - 12.5) < 0.03);   // the two marked amounts are equal
          };
          s.onFrame(live);
          const lines = keepAns([
            // on to the equivalence point first, to show V, then back to half of it
            { v: 25.00, show: { eq: true }, eqn: 'V = 25.00 mL' },
            { v: 12.50, eqn: 'V<sub>½</sub> = 25.00 mL ÷ 2 = 12.50 mL' },
            { eqn: 'mol ' + HA('CH₃COOH') + ' = mol ' + AM('CH₃COO⁻') + ', so ' + HA('[CH₃COOH]') + ' = ' + AM('[CH₃COO⁻]') },
            { eqn: KAh + ' = ' + U.frac(h('[H₃O⁺]') + AM('[CH₃COO⁻]'), HA('[CH₃COOH]')) },
            { eqn: KAh + ' = ' + h('[H₃O⁺]') + ' × ' + U.frac(U.x(AM('[CH₃COO⁻]')), U.x(HA('[CH₃COOH]'))) + ' = ' + h('[H₃O⁺]') },
            { show: { half: true }, eqn: pKa + ' = pH<sub>½</sub> = ' + ph(TT.ch3cooh, 12.5) },
            { eqn: KAh + ' = 10<sup>−' + ph(TT.ch3cooh, 12.5) + '</sup> = 1.8 × 10<sup>−5</sup>' }
          ]);
          stepper(lines, i => s.apply(lines, i), right, true);
          grid.classList.add('is-side');
        }
      },
      'p3-buffer': {
        relayout: true,   // presentation view draws the wide curve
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
      'p3-base': {
        relayout: true,   // presentation view draws the wide curve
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
          let pre = null;   // as in A weak acid curve: the question goes once the titration starts
          stepper(lines, i => { s.apply(lines, i); if (pre) pre.hidden = i >= 0; });
          cards([['Before we start: will the equivalence point be above, below, or at pH 7?', opt(['above 7', 'at 7', 'below 7'], 2),
            'At the equivalence point, the flask holds NH₄⁺ and Cl⁻. Cl⁻ is a spectator, and NH₄⁺ is a weak acid, so the pH is below 7: 5.28.']]);
          pre = right.lastElementChild;
        }
      },
      'p3-identity': {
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
      'p3-which': {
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
      'p3-sim': {
        relayout: true,   // presentation view draws the wide curve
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
