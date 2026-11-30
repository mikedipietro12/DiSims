/* Guide 4 stage sections (indicators-buffers.html): Part 4.1 Indicators, 4.2 Hydrolysis, 4.3 Buffers and Biological
   Systems, 4.4 Acid-Base Structures (Hebden IV.13, IV.15, IV.17, IV.18, IV.19, IV.20; 4.4 from LibreTexts 6.3.7).
   Loads before ab-guide.js, which calls window.AbGuideMore(kit) and adds these to its sections.
   Plan: docs/designpowers/plans/2026-11-29-guide-4-plan.md. Visual primary (teacher, 2026-11-27): no sentences on the
   stage; the explaining is in the section text. Every number is from AbChem (Data Booklet); worked steps use Hebden's
   method (the 5% assumption) and say so. Pictures use exact values (AbChem.solutionPH, AbChem.titration). */
(function () {
  'use strict';
  window.AbGuideMore = function (K) {
    const { A, CH, UI, U, el, top, left, right, grid, footR } = K;
    const KA = CH.KA, IND = CH.IND, clamp = A.clamp;

    // ---------- text helpers (as ab-guide-2.js and ab-guide-3.js) ----------
    const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−' };
    const h = s => String(s).replace(/[₀-₉]+/g, m => '<sub>' + m.split('').map(c => SUBS.indexOf(c)).join('') + '</sub>')
      .replace(/[⁰¹²³⁴-⁹⁺⁻]+/g, m => '<sup>' + m.split('').map(c => SUPS[c]).join('') + '</sup>');
    const fr = (a, b) => U.frac(h(a), h(b));
    const X = s => U.x(h(s));
    const opt = (labels, right) => labels.map((l, i) => [l, i === right]);
    const cards = (list, cols, host) => UI.cards(host || right, list.map(c => ({ prompt: h(c[0]), pic: c[3] || null, options: c[1].map(o => ({ label: h(o[0]), correct: !!o[1] })), why: c[2], onPick: c[4] || null })), { cols: cols || 1 });
    const narrow = () => grid.clientWidth > 0 && grid.clientWidth < 560;
    const picW = () => narrow() ? 520 : K.W;
    const KAh = 'K<sub>a</sub>', KBh = 'K<sub>b</sub>', KWh = 'K<sub>w</sub>', KSP = 'K<sub>sp</sub>', pKa = 'pK<sub>a</sub>';
    const L1000 = U.frac('1 ' + U.x('L'), '1000 ' + U.x('mL')), M1000 = U.frac('1000 ' + U.x('mL'), '1 L');
    const e = n => '10<sup>' + String(n).replace('-', '−') + '</sup>';
    const sci = (v, sig) => { const s = CH.sci(v, sig || 2); return s.m + ' × ' + e(s.e); };

    function stepper(lines, onStep, host, stack) {
      const c = K.cur(); c.lines = lines;
      const into = host || right;
      c.steps = UI.stepper(into, lines, { bar: footR, stack: !!stack, onStep: (i, ln, fwd) => {
        onStep(i, ln, fwd);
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
    // the newest value of a field across the lines shown so far
    const upto = (lines, i, key, dflt) => { let v = dflt; for (let k = 0; k <= i; k++) if (lines[k] && lines[k][key] != null) v = lines[k][key]; return v; };
    // a worked problem with no picture: a calculation slide (ab-guide.js work()); presentation view scrolls the working
    const work = (lines, q) => { const r = K.work(keepAns(lines), null, q); grid.classList.add('is-ice'); return r; };
    // an ICE table and its working (as Guide 2's iceWork, without a picture)
    function iceWork(o) {
      if (o.q) left.appendChild(el('div', 'ab-calc-q', o.q));
      const row = el('div', 'ab-icerow no-pic'); left.appendChild(row);
      const tb = IceUI.table({ unit: o.unit || 'M', split: o.split || 2, species: o.sp.map(h), rows: { I: o.rows.I.map(h), C: o.rows.C.map(h), E: o.rows.E.map(h) } }, 'walk');
      const tw = el('div', 'ab-ice'); tw.appendChild(tb.el); row.appendChild(tw);
      grid.classList.add('is-calc', 'is-ice');
      const n = o.sp.length, expand = k => k.length === 1 ? Array.from({ length: n }, (_, j) => k + j) : [k];
      const lines = keepAns(o.lines);
      stepper(lines, i => {
        const shown = new Set(), now = new Set();
        for (let k = 0; k <= i; k++) (lines[k].show || []).forEach(key => expand(key).forEach(x => { shown.add(x); if (k === i) now.add(x); }));
        tb.render(shown, now, i >= 0 ? lines[i].hl || null : null);
      }, left, true);
    }
    const ICE = (I, C, E) => ({ I, C, E });
    const rowI = { show: ['I'], hl: 'I' }, rowC = { show: ['C'], hl: 'C' }, rowE = { show: ['E'], hl: 'E' };
    // an eased value the canvas follows (pH, a fraction); Next step sets the target. The dev hook and the self-test
    // finish a move at once through cur.anim (f = target).
    function eased(v0, rate) {
      const st = { v: v0, target: v0 };
      st.step = dt => { st.v += (st.target - st.v) * Math.min(1, dt * (rate || 3)); if (Math.abs(st.target - st.v) < 1e-3) st.v = st.target; };
      K.cur().anim = { get target() { return st.target; }, get f() { return st.v; }, set f(x) { st.v = st.target; } };
      return st;
    }

    // ---------- 4.1: indicators ----------
    const BTB = IND.bromthymolBlue, PHTH = IND.phenolphthalein, MO = IND.methylOrange, MR = IND.methylRed;
    // a titration curve on the stage, drawn in an indicator's colours (Guide 3's tcurve, without the flask)
    let uid = 0;
    // o.T is the first curve; a line with T switches to another curve (the indicator by itself, then CH₃COOH), starting
    // again at v = 0 with the show flags reset
    function curveStage(o) {
      const c = K.cur(), w = picW(), vMax = o.vMax || 50;
      const lay = A.tcurveLayout(w, false);
      const spec = { T: o.T, pts: o.T.curve(vMax, 500), vMax, titrant: o.titrant, regions: o.regions || null, lens: null, eq: null,
        band: o.band || null, colAt: o.colAt || null, hband: o.hband || null, lensKey: 'tc4-' + (uid++) };
      const st = { v: o.v0 || 0, target: o.v0 || 0, ph: o.T.phAt(o.v0 || 0), show: Object.assign({}, o.show) };
      let sl = null;
      const cv = K.canvas(lay.H, (g, W, H, t, dt) => {
        const T = spec.T;
        if (st.v !== st.target) {   // move along the curve, slowly through the jump
          const d = st.target - st.v, slope = Math.abs(T.phAt(st.v + 0.02 * Math.sign(d)) - st.ph) / 0.02;
          const sp = Math.min(Math.max(2, Math.abs(d) * 0.6), Math.max(0.03, 2 / Math.max(slope, 1e-3))) * dt;
          st.v = Math.abs(d) <= sp ? st.target : st.v + Math.sign(d) * sp; st.ph = T.phAt(st.v); if (sl) sl.value = st.v;
        }
        A.tcurve(g, W, H, spec, st, t);
      }, () => {}, o.aria, w);
      const jump = v => { v = Math.round(clamp(v, 0, vMax) * 20) / 20; st.v = st.target = v; st.ph = spec.T.phAt(v); if (sl) sl.value = v; };
      const toV = ev => { const r = cv.cv.getBoundingClientRect(), x = (ev.clientX - r.left) * cv.w / r.width, p = lay.plot; return (x - p.x0) / (p.x1 - p.x0) * vMax; };
      let drag = false; cv.cv.style.touchAction = 'pan-y';
      cv.cv.addEventListener('pointerdown', ev => { drag = true; try { cv.cv.setPointerCapture(ev.pointerId); } catch (er) { /* old browser */ } jump(toV(ev)); });
      cv.cv.addEventListener('pointermove', ev => { if (drag) jump(toV(ev)); });
      ['pointerup', 'pointercancel'].forEach(k => cv.cv.addEventListener(k, () => { drag = false; }));
      if (o.slider !== false) {
        const row = el('div', 'ab-vol'), id = 'vol4-' + uid, lab = el('label', null, h(o.titrant) + ' added (mL)'); lab.htmlFor = id;
        sl = el('input'); sl.type = 'range'; sl.min = 0; sl.max = vMax; sl.step = 0.05; sl.value = st.v; sl.id = id;
        sl.addEventListener('input', () => jump(+sl.value));
        row.append(lab, sl); left.appendChild(row);
      }
      c.anim = { get target() { return st.target; }, get f() { return st.v; }, set f(x) { st.v = st.target; st.ph = spec.T.phAt(st.v); if (sl) sl.value = st.v; } };
      const apply = (lines, i) => { let v = o.v0 || 0, T = o.T, show = Object.assign({}, o.show);
        for (let k = 0; k <= i; k++) {
          if (lines[k].T) { T = lines[k].T; v = 0; show = Object.assign({}, o.show); }
          if (lines[k].v != null) v = lines[k].v; if (lines[k].show) Object.assign(show, lines[k].show);
        }
        if (T !== spec.T) { spec.T = T; spec.pts = T.curve(vMax, 500); jump(v); }   // a new curve starts where its step is, not part way
        st.target = v; st.show = show; };
      return { st, apply };
    }
    const AC = CH.titration({ analyte: 'acid', Ka: KA.CH3COOH, c: 0.100, V: 25.00, ct: 0.100 });
    // the line in the indicator's colour; in dark mode, lifted so it shows on the night stage
    const colAt = ind => ph => A.liquid(A.indHex(ind, ph), A.pal());

    // ---------- 4.2: salts at 0.10 M, for the shelf (exact pH from the charge balance) ----------
    const S = (strong, systems) => CH.solutionPH({ strong, systems });
    const many = (k, n) => Array(n).fill(k);
    const SALTS = [
      { id: 'naclo4', f: 'NaClO₄', ph: S(0, []), list: many('Na', 3).concat(many('ClO4', 3)), look: { Na: 'dull', ClO4: 'dull' }, v: 2,
        why: 'Na⁺ (Group 1) and ClO₄⁻ (the conjugate of a strong acid) are both spectators, so nothing reacts with water.' },
      { id: 'nh4br', f: 'NH₄Br', ph: S(-0.1, [{ C: 0.1, Ka: [KA.NH4], z0: 1 }]), list: many('NH4', 3).concat(many('Br', 3), ['H3O']), look: { Br: 'dull' }, v: 0,
        why: 'Br⁻ is a spectator. NH₄⁺ is on the acid side of the table: NH₄⁺ + H₂O ⇌ H₃O⁺ + NH₃.' },
      { id: 'k2co3', f: 'K₂CO₃', ph: S(0.2, [{ C: 0.1, Ka: [KA.H2CO3, KA.HCO3], z0: 0 }]), list: many('K', 6).concat(many('CO3', 3), ['OH', 'OH']), look: { K: 'dull' }, v: 1,
        why: 'K⁺ is a spectator. CO₃²⁻ is on the base side: CO₃²⁻ + H₂O ⇌ HCO₃⁻ + OH⁻.' },
      { id: 'nahso4', f: 'NaHSO₄', ph: S(0.1, [{ C: 0.1, Ka: [KA.HSO4], z0: -1 }]), list: many('Na', 3).concat(many('HSO4', 2), ['SO4', 'H3O', 'H3O']), look: { Na: 'dull' }, v: 0,
        why: 'Na⁺ is a spectator. HSO₄⁻ is NOT a spectator: it is a weak acid (Ka 1.2 × 10⁻²), and it is barely a base at all.' },
      { id: 'liac', f: 'LiCH₃COO', ph: S(0.1, [{ C: 0.1, Ka: [KA.CH3COOH], z0: 0 }]), list: many('Li', 3).concat(many('CH3COO', 3), ['OH']), look: { Li: 'dull' }, v: 1,
        why: 'Li⁺ is a spectator. CH₃COO⁻ is a weak base: CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻.' },
      { id: 'cr', f: 'Cr(H₂O)₆(NO₃)₃', ph: S(-0.3, [{ C: 0.1, Ka: [KA.CrH2O6], z0: 3 }]), list: many('Cr', 2).concat(many('NO3', 6), ['H3O', 'H3O']), look: { NO3: 'dull' }, v: 0,
        why: 'NO₃⁻ is a spectator. Cr(H₂O)₆³⁺ is on the acid side of the table (Ka 1.5 × 10⁻⁴).' },
      { id: 'nahco3', f: 'NaHCO₃', ph: S(0.1, [{ C: 0.1, Ka: [KA.H2CO3, KA.HCO3], z0: 0 }]), list: many('Na', 3).concat(many('HCO3', 3), ['OH']), look: { Na: 'dull' }, v: 1,
        why: 'HCO₃⁻ is amphiprotic: Ka = 5.6 × 10⁻¹¹, Kb = Kw ÷ 4.3 × 10⁻⁷ = 2.3 × 10⁻⁸. Kb is bigger, so it is basic.' },
      { id: 'nh4cn', f: 'NH₄CN', ph: S(0, [{ C: 0.1, Ka: [KA.NH4], z0: 1 }, { C: 0.1, Ka: [KA.HCN], z0: 0 }]), list: many('NH4', 3).concat(many('CN', 3), ['OH']), look: {}, v: 1,
        why: 'Both ions react. Ka(NH₄⁺) = 5.6 × 10⁻¹⁰, Kb(CN⁻) = Kw ÷ 4.9 × 10⁻¹⁰ = 2.0 × 10⁻⁵. Kb is bigger, so it is basic.' }
    ];
    const AON = ['acidic', 'basic', 'neutral'];

    // ---------- 4.3: the acetic acid buffer ----------
    const pKaAc = -Math.log10(KA.CH3COOH);
    // pH of 1.00 L holding 0.40 mol CH₃COOH and 0.40 mol CH₃COO⁻ (Na⁺) after n mol HCl, exact (pictures)
    const bufPH = n => S(0.40 - n, [{ C: 0.80, Ka: [KA.CH3COOH], z0: 0 }]);
    const PKA_ROWS = [
      ['HNO2', 'HNO₂', 'NO₂⁻', KA.HNO2], ['HF', 'HF', 'F⁻', KA.HF], ['HCOOH', 'HCOOH', 'HCOO⁻', KA.HCOOH], ['C6H5COOH', 'C₆H₅COOH', 'C₆H₅COO⁻', KA.C6H5COOH],
      ['CH3COOH', 'CH₃COOH', 'CH₃COO⁻', KA.CH3COOH], ['H2CO3', 'H₂CO₃', 'HCO₃⁻', KA.H2CO3], ['H2PO4', 'H₂PO₄⁻', 'HPO₄²⁻', KA.H2PO4], ['NH4', 'NH₄⁺', 'NH₃', KA.NH4],
      ['HCN', 'HCN', 'CN⁻', KA.HCN], ['HCO3', 'HCO₃⁻', 'CO₃²⁻', KA.HCO3], ['HPO4', 'HPO₄²⁻', 'PO₄³⁻', KA.HPO4]
    ];
    function pkaTable(host) {
      const t = el('table', 'ab-table ab-ka');
      t.innerHTML = '<thead><tr><th>Acid</th><th></th><th>Base</th><th class="num">K<sub>a</sub></th><th class="num">pK<sub>a</sub></th></tr></thead><tbody>' +
        PKA_ROWS.map(r => '<tr data-id="' + r[0] + '"><td class="ka-a">' + h(r[1]) + '</td><td class="ka-arr">⇌ H<sup>+</sup> +</td><td class="ka-b">' + h(r[2]) + '</td><td class="num">' + sci(r[3]) + '</td><td class="num">' + (-Math.log10(r[3])).toFixed(2) + '</td></tr>').join('') + '</tbody>';
      t.setAttribute('aria-label', 'Part of the table of relative strengths of acids and bases, Data Booklet page 6, with pKa worked out');
      host.appendChild(t);
      return id => {
        t.querySelectorAll('td').forEach(td => td.classList.remove('is-lit', 'is-lit-a', 'is-lit-b'));
        const tr = id && t.querySelector('tr[data-id="' + id + '"]'); if (!tr) return;
        tr.querySelectorAll('td').forEach(td => td.classList.add('is-lit', 'is-lit-a'));
      };
    }

    // ---------- 4.4: molecules ----------
    // binary hydrides across period 2 (H first: it is the one that would leave). Lone pairs where no bond is.
    const MOLS = {
      CH4: { atoms: [{ s: 'H', x: -52, y: 0 }, { s: 'C', x: 0, y: 0 }, { s: 'H', x: 30, y: -42 }, { s: 'H', x: 30, y: 42 }, { s: 'H', x: 48, y: 0 }], bonds: [[0, 1, 1], [1, 2, 1], [1, 3, 1], [1, 4, 1]] },
      NH3: { atoms: [{ s: 'H', x: -50, y: 10 }, { s: 'N', x: 0, y: 0, lp: [-90] }, { s: 'H', x: 30, y: 38 }, { s: 'H', x: 46, y: 2 }], bonds: [[0, 1, 1], [1, 2, 1], [1, 3, 1]] },
      H2O: { atoms: [{ s: 'H', x: -46, y: 22 }, { s: 'O', x: 0, y: 0, lp: [-115, -40] }, { s: 'H', x: 46, y: 22 }], bonds: [[0, 1, 1], [1, 2, 1]] },
      HF: A.BINARY('F')
    };
    // the pull, as chains of bonds the electrons are pulled along: [from, to, pull (0..1 in its row), order (1 first)]
    // toward(m, p): every H on the central atom (index 1, or the F of HF) gives its bonding electrons up to that atom
    const toward = (m, p) => m.atoms.map((a, i) => i).filter(i => m.atoms[i].s === 'H').map(i => [i, m.bonds.find(b => b[0] === i || b[1] === i).slice(0, 2).filter(v => v !== i)[0], p, 1]);
    // oxChain(p): H–O–X: X pulls electrons from the O (step 1), and the O pulls the O–H electrons closer (step 2)
    const oxChain = p => [[1, 2, p, 1], [0, 1, p, 2]];
    function structStage(items, lines, o) {
      o = o || {};
      const sw = el('div', 'ab-switch-row'); top.appendChild(sw);
      UI.modelSwitch(sw, K.model(), m => { K.model(m); });
      const st = eased(0, 2.2), view = { pull: 0, leave: 0, arrow: null };
      K.canvas(o.h || 340, (g, W, H, t, dt) => {
        st.step(dt);
        const k = st.v;   // 0 → 1 the pull (or the H⁺ leaving); the arrow once it is there
        A.structRow(g, W, H, items, K.model(), { pull: o.leave ? 0.6 : k, leave: o.leave ? k : 0, leaves: !!o.leave, arrow: view.arrow }, t);
      }, () => { st.v = st.target; }, o.aria, picW());
      stepper(lines, i => { st.target = upto(lines, i, 'k', 0); view.arrow = upto(lines, i, 'arrow', null); });
    }

    return {
      // ================= Part 4.1: Indicators (Hebden IV.17, IV.18) =================
      'p41-hin': {
        load() {
          const st = eased(7.0, 1.6); let dir = 0;
          K.canvas(narrow() ? 400 : 380, (g, W, H, t, dt) => { st.step(dt); A.indScene(g, W, H, BTB, { ph: st.v, dir }, t, { key: 'hin' }); },
            () => { st.v = st.target; }, 'Bromthymol blue in water: HIn (yellow) and In⁻ (blue). The equation, the particles and the faint colour of the solution behind them show which form there is more of as acid or base is added.', picW());
          const lines = [
            { ph: 7.0, dir: 0, eqn: h('HIn + H₂O ⇌ H₃O⁺ + In⁻') },
            { ph: 4.0, dir: -1, eqn: 'Add ' + h('H₃O⁺') },
            { ph: 7.0, dir: 1, eqn: 'Add ' + h('OH⁻') + ': ' + h('OH⁻ + H₃O⁺ → 2 H₂O') },
            { ph: 10.0, dir: 1, eqn: 'More ' + h('OH⁻') }
          ];
          stepper(lines, i => { st.target = upto(lines, i, 'ph', 7.0); dir = upto(lines, i, 'dir', 0); });
        }
      },
      'p41-end': {
        tabs: [['work', 'Worked example'], ['turn', 'Your turn'], ['colour', 'What colour is it?']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['Methyl red changes colour from pH 4.8 to 6.0. What is its Ka?', opt(['4 × 10⁻⁶', '5.4', '1 × 10⁻⁵'], 0), 'pKa is the middle of the range: (4.8 + 6.0) ÷ 2 = 5.4. Ka = 10⁻⁵·⁴ = 4 × 10⁻⁶ (one decimal place in the pH, so 1 significant figure).'],
              ['Thymolphthalein changes colour from pH 9.4 to 10.6. What is its Ka?', opt(['1 × 10⁻¹⁰', '1 × 10⁻⁴', '10.0'], 0), 'The middle is (9.4 + 10.6) ÷ 2 = 10.0, so Ka = 10⁻¹⁰·⁰ = 1 × 10⁻¹⁰.'],
              ['An indicator has Ka = 1 × 10⁻⁵. At pH 8, which form is there more of?', opt(['HIn', 'In⁻', 'the same'], 1), 'pKa = 5. pH 8 is above the pKa, so the indicator is mostly In⁻.']
            ]);
            return;
          }
          if (tab === 'colour') {
            cards([
              ['Phenol red (yellow to red, 6.6 to 8.0) is added to 1 × 10⁻⁵ M HCl. What colour is it?', opt(['yellow', 'orange', 'red'], 0), 'pH = −log(1 × 10⁻⁵) = 5.0, below 6.6, so it is the acid colour: yellow.'],
              ['Methyl orange (red to yellow, 3.2 to 4.4) is added to pure water. What colour is it?', opt(['red', 'orange', 'yellow'], 2), 'Pure water is pH 7, above 4.4, so it is the base colour: yellow. Yellow does not mean the water is basic.'],
              ['Bromcresol green (yellow to blue, 3.8 to 5.4) is in a solution at pH 4.6. What colour is it?', opt(['yellow', 'green', 'blue'], 1), '4.6 is the middle of the range: [HIn] = [In⁻], so half yellow and half blue looks green.'],
              ['Thymol blue changes from yellow to blue between pH 8.0 and 9.6. What colour is it in 0.010 M NaOH?', opt(['yellow', 'green', 'blue'], 2), 'pOH = 2.00, so pH = 12.00, above 9.6: blue.']
            ]);
            return;
          }
          const st = eased(5.0, 1.6); let mid = false;
          K.canvas(330, (g, W, H, t, dt) => { st.step(dt); A.endScene(g, W, H, BTB, { ph: st.v, mid }, t); },
            () => { st.v = st.target; }, 'Bromthymol blue on the pH scale: yellow below 6.0, blue above 7.6. At the middle of the range, pH 6.8, there is as much HIn as In⁻ and the beaker is green.', picW());
          const lines = keepAns([
            { ph: 5.0, eqn: 'Bromthymol blue: 6.0 to 7.6' },
            { ph: 6.8, mid: true, eqn: 'middle of the range: pH = (6.0 + 7.6) ÷ 2 = 6.8' },
            { eqn: KAh + ' = ' + h('[H₃O⁺]') + ' × ' + U.frac(U.x(h('[In⁻]')), U.x('[HIn]')) + ' = ' + h('[H₃O⁺]') },
            { eqn: pKa + ' = pH = 6.8' },
            { eqn: KAh + ' = 10<sup>−6.8</sup> = 2 × 10<sup>−7</sup>' }
          ]);
          stepper(lines, i => { st.target = upto(lines, i, 'ph', 5.0); mid = !!upto(lines, i, 'mid', false); }, right, true);
          grid.classList.add('is-side');
        }
      },
      'p41-real': {
        load() {
          const a = K.anim(); K.cur().anim = a;
          K.canvas(narrow() ? 360 : 380, (g, W, H, t, dt) => { K.stepAnim(a, dt); A.phenol(g, W, H, a.f, t); }, () => K.tap(a),
            'Phenolphthalein, simplified: in acid the central carbon is tetrahedral and the three rings point different ways (colourless). It loses two H⁺; after the second, the ring opens, the centre goes flat and two rings line up with it (pink).', picW());
          K.steps([
            { state: 0, eqn: h('H₂In') + ' (colourless)' },
            { state: 1, eqn: h('H₂In + H₂O ⇌ H₃O⁺ + HIn⁻') },
            { state: 2, eqn: h('HIn⁻ + H₂O ⇌ H₃O⁺ + In²⁻') + ' (pink)' }
          ], a);
        }
      },
      'p41-curve': {
        tabs: [['phth', 'Phenolphthalein'], ['btb', 'Bromthymol blue'], ['mo', 'Methyl orange'], ['choose', 'Choosing an indicator']],
        load(tab) {
          if (tab === 'choose') {
            cards([
              ['HNO₂ is titrated with KOH. Which indicator should we use?', opt(['methyl red (4.8 to 6.0)', 'bromthymol blue (6.0 to 7.6)', 'phenolphthalein (8.2 to 10.0)'], 2),
                'A weak acid with a strong base: K⁺ is a spectator and NO₂⁻ is a weak base, so the equivalence point is above 7. We want a change from about pH 8 to 10.'],
              ['NH₃ is titrated with HNO₃. Which indicator should we use?', opt(['methyl red (4.8 to 6.0)', 'bromthymol blue (6.0 to 7.6)', 'phenolphthalein (8.2 to 10.0)'], 0),
                'A weak base with a strong acid: NO₃⁻ is a spectator and NH₄⁺ is a weak acid, so the equivalence point is below 7. We want a change from about pH 4 to 6.'],
              ['HClO₄ is titrated with NaOH. Which indicator should we use?', opt(['methyl orange (3.2 to 4.4)', 'bromthymol blue (6.0 to 7.6)', 'alizarin yellow (10.1 to 12.0)'], 1),
                'Na⁺ and ClO₄⁻ are both spectators, so the equivalence point is at pH 7. Bromthymol blue changes around 7.'],
              ['An indicator changes colour well before the equivalence point. The volume we read at the end point is…', opt(['too small', 'too big', 'still right'], 0),
                'The colour changes before enough base is in, so we stop early and read a volume that is too small.']
            ], 1);
            return;
          }
          const ind = { phth: PHTH, btb: BTB, mo: MO }[tab];
          const eqPH = AC.phAt(25).toFixed(2), name = ind.name, pk = ind.pKa.toFixed(1), halfAc = AC.phAt(12.5).toFixed(2);
          // the indicator by itself: as if we had 25.00 mL of 0.100 M HIn to titrate, with Ka from the middle of its range
          const HI = CH.titration({ analyte: 'acid', Ka: Math.pow(10, -ind.pKa), c: 0.100, V: 25.00, ct: 0.100 });
          const s = curveStage({ T: HI, vMax: 50, titrant: 'NaOH', colAt: colAt(ind), band: [2.5, 22.5],
            hband: { lo: ind.lo, hi: ind.hi, col: A.icol(ind.base === 'pink' || ind.base === 'blue' ? ind.base : ind.acid), label: name + ': ' + ind.lo.toFixed(1) + ' to ' + ind.hi.toFixed(1) },
            aria: 'First, 0.100 M ' + name.toLowerCase() + ' by itself titrated with 0.100 M NaOH: it changes colour at its half-volume point, pH = pKa = ' + pk + '. Then the titration curve of 0.100 M CH₃COOH with 0.100 M NaOH, drawn in the colour ' + name.toLowerCase() + ' would be at each point, with its colour change range shaded.' });
          const verdict = { phth: 'the same place as the equivalence point', btb: 'before the equivalence point', mo: 'far before the equivalence point' }[tab];
          const lines = [
            { T: HI, v: 0, eqn: name + ' by itself: 0.100 M HIn + 0.100 M NaOH' },
            { v: 12.5, show: { band: true, half: { label: 'pH½ = pKa = ' + pk } }, eqn: 'half-volume point: [HIn] = ' + h('[In⁻]') + ', so pH = ' + pKa + ' = ' + pk },
            { v: 40.0 },
            { T: AC, v: 0, eqn: 'a few drops of ' + name.toLowerCase() + ' in 0.100 M ' + h('CH₃COOH') },
            { v: 12.5, show: { half: { label: 'pH½ = pKa of CH₃COOH = ' + halfAc } }, eqn: 'half-volume point: pH = ' + pKa + ' of ' + h('CH₃COOH') + ' = ' + halfAc },
            { v: 24.0 },
            { v: 25.0, show: { eq: true }, eqn: 'equivalence point: pH ' + eqPH },
            { v: 30.0, show: { endPt: { ph: ind.pKa, label: 'end point' } }, eqn: 'end point: pH ' + pk + ', ' + verdict }
          ];
          stepper(lines, i => s.apply(lines, i));
        }
      },
      'p41-universal': {
        tabs: [['mix', 'The mix'], ['range', 'Reading a pH range']],
        load(tab) {
          if (tab === 'range') {
            const tests = [{ ind: MO, said: 'yellow' }, { ind: MR, said: 'red' }];
            const st = eased(0, 2);
            K.canvas(240, (g, W, H, t, dt) => { st.step(dt); A.rangeLine(g, W, H, tests, Math.round(st.v)); }, () => { st.v = st.target; },
              'A number line from pH 0 to 14. Methyl orange is yellow, so the pH is above 4.4; methyl red is red, so it is below 4.8. The pH is between 4.4 and 4.8.', picW());
            const lines = [{ n: 1, eqn: 'methyl orange yellow: pH &gt; 4.4' }, { n: 2, eqn: 'methyl red red: pH &lt; 4.8' }];
            stepper(lines, i => { st.target = upto(lines, i, 'n', 0); });
            cards([['A solution turns bromthymol blue blue, phenolphthalein colourless and phenol red red. What is its pH range?', opt(['8.0 to 8.2', '7.6 to 8.2', '6.6 to 8.0'], 0),
              'Bromthymol blue blue: above 7.6. Phenolphthalein colourless: below 8.2. Phenol red red: above 8.0. All three together: 8.0 to 8.2.']]);
            return;
          }
          const inds = [MR, BTB, PHTH];
          const st = eased(7.0, 4);
          K.canvas(narrow() ? 330 : 310, (g, W, H, t, dt) => { st.step(dt); A.uniScene(g, W, H, inds, st.v); }, () => { st.v = st.target; },
            'Methyl red, bromthymol blue and phenolphthalein on the pH scale, each in its own colour, and the colour of all three mixed together at the chosen pH.', picW());
          const row = el('div', 'ab-ph-slider'), id = 'uph', lab = el('label', null, 'pH'); lab.htmlFor = id;
          const sl = el('input'); sl.type = 'range'; sl.min = 0; sl.max = 14; sl.step = 0.1; sl.value = 7; sl.id = id;
          const out = el('output', null, '7.0'); out.htmlFor = id;
          sl.addEventListener('input', () => { st.target = +sl.value; out.textContent = (+sl.value).toFixed(1); });
          row.append(lab, sl, out); left.appendChild(row);
          const lines = [{ ph: 3.0 }, { ph: 5.4 }, { ph: 7.0 }, { ph: 9.1 }, { ph: 11.0 }];
          stepper(lines, i => { const p = upto(lines, i, 'ph', 7.0); st.target = p; sl.value = p; out.textContent = p.toFixed(1); });
        }
      },

      // ================= Part 4.2: Hydrolysis (Hebden IV.13, IV.15) =================
      'p42-spect': {
        load() {
          const st = eased(7.0, 2); let salt = null, show = false;
          K.canvas(320, (g, W, H, t, dt) => { st.step(dt); A.saltScene(g, W, H, BTB, { ph: st.v, target: st.target, salt, show }, t, { key: 'spect' }); },
            () => { st.v = st.target; }, 'KNO₃ dissolved in water with bromthymol blue: K⁺ and NO₃⁻ ions, both spectators. The beaker stays green, pH 7.00.', picW());
          const KN = { list: many('K', 4).concat(many('NO3', 4)), look: null }, KNd = { list: KN.list, look: { K: 'dull', NO3: 'dull' } };
          const lines = [
            { salt: 1, eqn: h('KNO₃(s) → K⁺(aq) + NO₃⁻(aq)') },
            { salt: 2, eqn: h('K⁺') + ': Group 1, a spectator' },
            { salt: 2, eqn: h('NO₃⁻') + ': from ' + h('HNO₃') + ' (strong), a spectator' },
            { salt: 2, show: true, eqn: 'no hydrolysis: neutral, pH 7.00' }
          ];
          stepper(lines, i => { const k = upto(lines, i, 'salt', 0); salt = k === 1 ? KN : k === 2 ? KNd : null; show = !!upto(lines, i, 'show', false); });
        }
      },
      'p42-one': {
        tabs: [['work', 'Worked example'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['KF dissolves in water. The solution is…', opt(AON, 1), 'K⁺ is a spectator. F⁻ is on the base side of the table: F⁻ + H₂O ⇌ HF + OH⁻.'],
              ['SrBr₂ dissolves in water. The solution is…', opt(AON, 2), 'Sr²⁺ (Group 2) and Br⁻ are both spectators.'],
              ['K₂SO₃ dissolves in water. The solution is…', opt(AON, 1), 'K⁺ is a spectator. SO₃²⁻ is on the base side: SO₃²⁻ + H₂O ⇌ HSO₃⁻ + OH⁻.'],
              ['What is the pH of 0.10 M NH₄Cl?', opt(['5.13', '7.00', '8.87'], 0), 'Cl⁻ is a spectator. x = √(0.10 × 5.6 × 10⁻¹⁰) = 7.5 × 10⁻⁶ M = [H₃O⁺], so pH = 5.13.']
            ], 2);
            return;
          }
          iceWork({
            q: 'What is the pH of 0.20 M NH<sub>4</sub>NO<sub>3</sub>?',
            sp: ['NH₄⁺', 'H₂O', 'H₃O⁺', 'NH₃'], rows: ICE(['0.20', '', '0', '0'], ['−x', '', '+x', '+x'], ['0.20 − x', '', 'x', 'x']),
            lines: [
              { eqn: h('NH₄NO₃(s) → NH₄⁺ + NO₃⁻') },
              { eqn: h('NO₃⁻') + ': a spectator · ' + h('NH₄⁺ + H₂O ⇌ H₃O⁺ + NH₃') },
              rowI, rowC, rowE,
              { eqn: KAh + ' = ' + fr('[H₃O⁺][NH₃]', '[NH₄⁺]') + ' = ' + U.frac('x<sup>2</sup>', '0.20 − x') + ' = 5.6 × 10<sup>−10</sup>' },
              { eqn: 'Assume 0.20 − x ≈ 0.20' },
              { eqn: 'x = √(0.20 × 5.6 × 10<sup>−10</sup>) = 1.06 × 10<sup>−5</sup> M = ' + h('[H₃O⁺]') },
              { eqn: 'pH = −log(1.06 × 10<sup>−5</sup>) = 4.97' }
            ]
          });
        }
      },
      'p42-mass': {
        tabs: [['work', 'Worked example'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([['NH₄Cl is dissolved to make 250.0 mL of solution, and the pH is 4.90. What mass of NH₄Cl was dissolved?', opt(['3.8 g', '0.95 g', '15 g'], 0),
              '[H₃O⁺] = 10⁻⁴·⁹⁰ = 1.26 × 10⁻⁵ M. [NH₄⁺] = (1.26 × 10⁻⁵)² ÷ 5.6 × 10⁻¹⁰ = 0.283 M (x is too small to add). 0.2500 L × 0.283 mol/L × 53.5 g/mol = 3.8 g.']]);
            return;
          }
          work([
            { eqn: h('[H₃O⁺]') + ' = 10<sup>−5.10</sup> = 7.94 × 10<sup>−6</sup> M = x' },
            { eqn: KAh + ' = ' + U.frac('x<sup>2</sup>', h('[NH₄⁺]') + '<sub>eq</sub>') + ', so ' + h('[NH₄⁺]') + '<sub>eq</sub> = ' + U.frac('(7.94 × 10<sup>−6</sup>)<sup>2</sup>', '5.6 × 10<sup>−10</sup>') + ' = 0.113 M' },
            { eqn: h('[NH₄⁺]') + ' = 0.113 M + 0.0000079 M = 0.113 M' },
            { eqn: 'mass = ' + U.chain('250.0 ' + U.x('mL'), L1000, U.frac('0.113 ' + X('mol NH₄⁺'), '1 ' + U.x('L')), U.frac('1 ' + X('mol NH₄NO₃'), '1 ' + X('mol NH₄⁺')), U.frac('80.0 g ' + h('NH₄NO₃'), '1 ' + X('mol NH₄NO₃'))) + ' = 2.3 g ' + h('NH₄NO₃') }
          ], 'NH<sub>4</sub>NO<sub>3</sub> is dissolved in water to make 250.0 mL of solution. The pH is 5.10. What mass of NH<sub>4</sub>NO<sub>3</sub> was dissolved?');
        }
      },
      'p42-amph': {
        tabs: [['work', 'NaHCO₃'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['NaH₂PO₄: what is Ka for H₂PO₄⁻?', opt(['6.2 × 10⁻⁸', '7.5 × 10⁻³', '1.3 × 10⁻¹²'], 0), 'Find H₂PO₄⁻ on the acid side of the table: Ka = 6.2 × 10⁻⁸.'],
              ['What is Kb for H₂PO₄⁻?', opt(['1.3 × 10⁻¹²', '1.6 × 10⁻⁷', '6.2 × 10⁻⁸'], 0), 'Its conjugate acid is H₃PO₄ (Ka 7.5 × 10⁻³): Kb = 1.00 × 10⁻¹⁴ ÷ 7.5 × 10⁻³ = 1.3 × 10⁻¹².'],
              ['So a solution of NaH₂PO₄ is…', opt(AON, 0), 'Ka (6.2 × 10⁻⁸) is bigger than Kb (1.3 × 10⁻¹²), so H₂PO₄⁻ makes more H₃O⁺ than OH⁻.']
            ]);
            return;
          }
          const a = K.anim(); K.cur().anim = a;
          K.canvas(230, (g, W, H, t, dt) => { K.stepAnim(a, dt); A.kaKb(g, W, H, { ka: KA.HCO3, kb: CH.KW / KA.H2CO3, kaLab: 'Ka', kbLab: 'Kb' }, a.f); }, () => K.tap(a),
            'Ka and Kb for HCO₃⁻ on a log scale: Ka 5.6 × 10⁻¹¹, Kb 2.3 × 10⁻⁸. Kb is bigger.', picW());
          K.steps(keepAns([
            { state: 0, eqn: h('NaHCO₃(s) → Na⁺ + HCO₃⁻') },
            { state: 1, eqn: h('HCO₃⁻ + H₂O ⇌ H₃O⁺ + CO₃²⁻') + ' · ' + KAh + ' = 5.6 × 10<sup>−11</sup>' },
            { state: 2, eqn: h('HCO₃⁻ + H₂O ⇌ H₂CO₃ + OH⁻') + ' · ' + KBh + ' = ' + U.frac('1.00 × 10<sup>−14</sup>', '4.3 × 10<sup>−7</sup>') + ' = 2.3 × 10<sup>−8</sup>' },
            { state: 3, eqn: KBh + ' &gt; ' + KAh + ': basic' }
          ]), a);
        }
      },
      'p42-both': {
        tabs: [['work', 'NH₄CN'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['NH₄HCOO: compare Ka of NH₄⁺ with Kb of HCOO⁻. The solution is…', opt(AON, 0),
                'Ka(NH₄⁺) = 5.6 × 10⁻¹⁰. Kb(HCOO⁻) = 1.00 × 10⁻¹⁴ ÷ 1.8 × 10⁻⁴ = 5.6 × 10⁻¹¹. Ka is bigger, so it is acidic (only just).'],
              ['NH₄ClO₄ dissolves in water. The solution is…', opt(AON, 0), 'ClO₄⁻ is a spectator, so only NH₄⁺ reacts: acidic.']
            ]);
            return;
          }
          const a = K.anim(); K.cur().anim = a;
          K.canvas(230, (g, W, H, t, dt) => { K.stepAnim(a, dt); A.kaKb(g, W, H, { ka: KA.NH4, kb: CH.KW / KA.HCN, kaLab: 'Ka(NH₄⁺)', kbLab: 'Kb(CN⁻)' }, a.f); }, () => K.tap(a),
            'Ka of NH₄⁺ (5.6 × 10⁻¹⁰) against Kb of CN⁻ (2.0 × 10⁻⁵) on a log scale. Kb is bigger.', picW());
          K.steps(keepAns([
            { state: 0, eqn: h('NH₄CN(s) → NH₄⁺ + CN⁻') },
            { state: 1, eqn: h('NH₄⁺ + H₂O ⇌ H₃O⁺ + NH₃') + ' · ' + KAh + ' = 5.6 × 10<sup>−10</sup>' },
            { state: 2, eqn: h('CN⁻ + H₂O ⇌ HCN + OH⁻') + ' · ' + KBh + ' = ' + U.frac('1.00 × 10<sup>−14</sup>', '4.9 × 10<sup>−10</sup>') + ' = 2.0 × 10<sup>−5</sup>' },
            { state: 3, eqn: KBh + ' &gt; ' + KAh + ': basic' }
          ]), a);
        }
      },
      'p42-metal': {
        load() {
          const a = K.anim(); K.cur().anim = a;
          K.canvas(narrow() ? 380 : 360, (g, W, H, t, dt) => { K.stepAnim(a, dt); A.hydrated(g, W, H, a.f, t, { sym: 'Al' }); }, () => K.tap(a),
            'Al³⁺ with six water molecules bonded to it. The 3+ charge pulls electrons toward the metal, weakening the O–H bonds, and one H⁺ moves to a water outside, making H₃O⁺ and Al(H₂O)₅(OH)²⁺.', picW());
          K.steps(keepAns([
            { state: 0, eqn: h('Al(H₂O)₆(NO₃)₃(s) → Al(H₂O)₆³⁺ + 3 NO₃⁻') },
            { state: 1, eqn: h('NO₃⁻') + ': a spectator' },
            { state: 2, eqn: h('Al(H₂O)₆³⁺ + H₂O ⇌ H₃O⁺ + Al(H₂O)₅(OH)²⁺') },
            { state: 2, eqn: '0.10 M: ' + KAh + ' = 1.4 × 10<sup>−5</sup>, x = √(0.10 × 1.4 × 10<sup>−5</sup>) = 1.2 × 10<sup>−3</sup> M, pH = 2.93' }
          ]), a);
        }
      },
      'p42-ksp': {
        tabs: [['work', 'Saturated SrF₂'], ['turn', 'Your turn'], ['acid', 'In acid']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['The pH of saturated SrF₂ is 7.38. Working backwards, what is [OH⁻]?', opt(['2.4 × 10⁻⁷ M', '4.2 × 10⁻⁸ M', '7.38 M'], 0), 'pOH = 14.00 − 7.38 = 6.62, so [OH⁻] = 10⁻⁶·⁶² = 2.4 × 10⁻⁷ M.'],
              ['Then [F⁻] = [OH⁻]² ÷ Kb. What is it?', opt(['2.0 × 10⁻³ M', '2.4 × 10⁻⁷ M', '8.3 × 10⁻³ M'], 0), '(2.4 × 10⁻⁷)² ÷ 2.9 × 10⁻¹¹ = 2.0 × 10⁻³ M. x is far too small to add back.'],
              ['So what is Ksp for SrF₂?', opt(['3.9 × 10⁻⁹', '1.0 × 10⁻⁶', '2.0 × 10⁻⁹'], 0), '[Sr²⁺] = half of [F⁻] = 9.9 × 10⁻⁴ M. Ksp = [Sr²⁺][F⁻]² = (9.9 × 10⁻⁴)(2.0 × 10⁻³)² = 3.9 × 10⁻⁹, close to the booklet\'s 4.3 × 10⁻⁹ (the difference is rounding).'],
              ['What is the pH of saturated Mg(OH)₂ (Ksp 5.6 × 10⁻¹²)?', opt(['10.35', '10.05', '3.65'], 0), 'x = ∛(5.6 × 10⁻¹² ÷ 4) = 1.1 × 10⁻⁴ M, [OH⁻] = 2x = 2.2 × 10⁻⁴ M, pOH = 3.65, pH = 10.35. OH⁻ is a strong base, so no Kb is needed.']
            ], 2);
            return;
          }
          if (tab === 'acid') {
            const a = K.anim(); K.cur().anim = a;
            K.canvas(300, (g, W, H, t, dt) => { K.stepAnim(a, dt); A.tubes(g, W, H, clamp(a.f, 0, 1), t); }, () => K.tap(a),
              'Two test tubes: CaCO₃(s) and AgCl(s) in water. When HCl is added, the CaCO₃ dissolves and CO₂ bubbles off; the AgCl does not change.', picW());
            K.steps([
              { state: 0, eqn: h('CaCO₃(s) ⇌ Ca²⁺ + CO₃²⁻') },
              { state: 1, eqn: h('CO₃²⁻ + 2 H₃O⁺ → CO₂(g) + 3 H₂O') },
              { state: 1, eqn: h('AgCl(s) ⇌ Ag⁺ + Cl⁻') + ': ' + h('Cl⁻') + ' is a spectator' }
            ], a);
            return;
          }
          work([
            { eqn: h('SrF₂(s) ⇌ Sr²⁺ + 2 F⁻') },
            { eqn: KSP + ' = ' + h('[Sr²⁺][F⁻]²') + ' = (x)(2x)<sup>2</sup> = 4x<sup>3</sup> = 4.3 × 10<sup>−9</sup>' },
            { eqn: 'x = ∛(4.3 × 10<sup>−9</sup> ÷ 4) = 1.02 × 10<sup>−3</sup> M, so ' + h('[F⁻]') + ' = 2x = 2.05 × 10<sup>−3</sup> M' },
            { eqn: h('F⁻ + H₂O ⇌ HF + OH⁻') + ' · ' + KBh + ' = ' + U.frac('1.00 × 10<sup>−14</sup>', '3.5 × 10<sup>−4</sup>') + ' = 2.9 × 10<sup>−11</sup>' },
            { eqn: KBh + ' = ' + U.frac('x<sup>2</sup>', '2.05 × 10<sup>−3</sup> − x') + ' · Assume 2.05 × 10<sup>−3</sup> − x ≈ 2.05 × 10<sup>−3</sup>' },
            { eqn: 'x = √(2.05 × 10<sup>−3</sup> × 2.9 × 10<sup>−11</sup>) = 2.4 × 10<sup>−7</sup> M = ' + h('[OH⁻]') },
            { eqn: 'pOH = −log(2.4 × 10<sup>−7</sup>) = 6.62' },
            { eqn: 'pH = 14.00 − 6.62 = 7.38' }
          ], 'What is the pH of a saturated solution of SrF<sub>2</sub>? (K<sub>sp</sub> = 4.3 × 10<sup>−9</sup>)');
        }
      },
      'p42-predict': {
        tabs: [['shelf', 'Add a salt'], ['colour', 'Which colour?']],
        load(tab) {
          if (tab === 'colour') {
            cards([
              ['Bromthymol blue (yellow to blue, 6.0 to 7.6) in 0.10 M NH₄Br is…', opt(['yellow', 'green', 'blue'], 0), 'NH₄⁺ makes the solution acidic (pH 5.13), below 6.0: yellow.'],
              ['Phenolphthalein (colourless to pink, 8.2 to 10.0) in 0.10 M KCN is…', opt(['colourless', 'pink'], 1), 'CN⁻ is a weak base (Kb 2.0 × 10⁻⁵), so the pH is about 11.15, above 10.0: pink.'],
              ['Phenolphthalein in 0.10 M NaClO₄ is…', opt(['colourless', 'pink'], 0), 'Both ions are spectators, so the pH is 7.00, below 8.2: colourless.'],
              ['Methyl orange (red to yellow, 3.2 to 4.4) in 0.20 M NH₄NO₃ (pH 4.97) is…', opt(['red', 'orange', 'yellow'], 2), 'The solution is acidic, but 4.97 is above 4.4, so methyl orange is already yellow. An acidic solution does not always turn an indicator its acid colour.']
            ], 2);
            return;
          }
          const st = eased(7.0, 1.4); let salt = null, show = false;
          K.canvas(330, (g, W, H, t, dt) => { st.step(dt); A.saltScene(g, W, H, BTB, { ph: st.v, target: st.target, salt, show }, t, { key: 'shelf-' + (salt ? salt.id : 'none') }); },
            () => { st.v = st.target; }, 'A beaker of water with bromthymol blue. The salt chosen dissolves into its ions, and the beaker turns the colour of the solution\'s pH.', picW());
          const shelf = el('div', 'ab-shelf'); shelf.setAttribute('role', 'group'); shelf.setAttribute('aria-label', 'Salts to add (0.10 M)');
          right.appendChild(shelf);
          const slot = el('div', 'ab-shelf-card'); right.appendChild(slot);
          const btns = SALTS.map(sa => {
            const b = el('button', 'btn ab-salt', h(sa.f)); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
            b.addEventListener('click', () => {
              btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
              salt = null; show = false; st.target = 7.0;
              slot.innerHTML = '';
              cards([['0.10 M ' + sa.f + ' goes into the beaker. The solution will be…', opt(AON, sa.v), sa.why, null,
                () => { salt = sa; show = true; st.target = sa.ph; }]], 1, slot);
            });
            shelf.appendChild(b); return b;
          });
          K.cur().pickSalt = i => btns[i].click();   // dev: the self-test
        }
      },

      // ================= Part 4.3: Buffers and Biological Systems (Hebden IV.19, IV.20) =================
      'p43-what': {
        tabs: [['buffer', 'The buffer'], ['which', 'Is it a buffer?']],
        load(tab) {
          if (tab === 'which') {
            const YN = n => opt(['buffer', 'not a buffer'], n);
            cards([
              ['0.10 M HF mixed with 0.10 M NaF', YN(0), 'HF is a weak acid and F⁻ is its conjugate base.'],
              ['1.0 M HCl mixed with 1.0 M NaCl', YN(1), 'HCl is a strong acid, and Cl⁻ is a spectator, not a weak base.'],
              ['0.50 M NH₃ mixed with 0.50 M NH₄Br', YN(0), 'NH₃ is a weak base and NH₄⁺ is its conjugate acid.'],
              ['1.0 M HNO₂ mixed with 1.0 M HCOOH', YN(1), 'Two weak acids, but no conjugate base.'],
              ['0.20 M CH₃COOH by itself', YN(1), 'Lots of acid, but almost no CH₃COO⁻.'],
              ['0.10 M KH₂PO₄ mixed with 0.10 M K₂HPO₄', YN(0), 'H₂PO₄⁻ is a weak acid and HPO₄²⁻ is its conjugate base.']
            ], 2);
            return;
          }
          const list = many('CH3COOH', 8).concat(many('CH3COO', 8), many('Na', 8), ['H3O']);
          K.canvas(300, (g, W, H, t) => {
            const P = A.pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
            A.solutionWindow(g, { x: 12, y: 12, w: W - 24, h: H - 60 }, list, t, { key: 'buf-what', size: W < 600 ? 10 : 12, water: 16, look: { Na: 'dull' } });
            A.ftext(g, '0.40 M CH₃COOH + 0.40 M NaCH₃COO', 14, H - 20, P.ink, W < 600 ? 13 : 16, 700, 'left');
            A.text(g, 'pH ' + pKaAc.toFixed(2), W - 16, H - 16, A.roleText('acid', P), W < 600 ? 20 : 26, 700, 'right');
          }, () => {}, 'A buffer: as many CH₃COOH molecules as CH₃COO⁻ ions, Na⁺ spectators, and very little H₃O⁺. pH 4.74.', picW());
          stepper(keepAns([
            { eqn: h('NaCH₃COO(s) → Na⁺ + CH₃COO⁻') },
            { eqn: h('CH₃COOH + H₂O ⇌ H₃O⁺ + CH₃COO⁻') },
            { eqn: KAh + ' = ' + h('[H₃O⁺]') + ' × ' + U.frac(U.x(h('[CH₃COO⁻]')), U.x(h('[CH₃COOH]'))) + ' = ' + h('[H₃O⁺]') },
            { eqn: 'pH = ' + pKa + ' = −log(1.8 × 10<sup>−5</sup>) = 4.74' }
          ]), () => {});
        }
      },
      'p43-resist': {
        tabs: [['acid', 'Add HCl'], ['base', 'Add NaOH']],
        load(tab) {
          const acid = tab === 'acid';
          const spec = acid
            ? { add: 'acid', water: [7.00, 1.70], buffer: [+pKaAc.toFixed(2), +(-Math.log10(KA.CH3COOH * 0.42 / 0.38)).toFixed(2)], mol: [[0.40, 0.40], [0.42, 0.38]] }
            : { add: 'base', water: [7.00, 12.30], buffer: [+pKaAc.toFixed(2), +(-Math.log10(KA.CH3COOH * 0.38 / 0.42)).toFixed(2)], mol: [[0.40, 0.40], [0.38, 0.42]] };
          const st = eased(0, 2);
          K.canvas(narrow() ? 470 : 480, (g, W, H, t, dt) => { st.step(dt); A.bufferPair(g, W, H, spec, { k: st.v }, t, { key: 'resist-' + tab }); }, () => { st.v = st.target; },
            'Two beakers, 1.00 L of water and 1.00 L of the buffer, each given 0.020 mol of ' + (acid ? 'HCl' : 'NaOH') + '. The water\'s pH changes a lot; the buffer\'s barely moves, and its bars of CH₃COOH and CH₃COO⁻ change a little.', picW());
          const r = acid ? '0.42' : '0.38', q = acid ? '0.38' : '0.42', hh = KA.CH3COOH * (+r) / (+q);
          const lines = keepAns([
            { k: 1, eqn: 'Add 0.020 mol ' + (acid ? 'HCl' : 'NaOH') + ' to each' },
            { eqn: acid ? h('CH₃COO⁻ + H₃O⁺ → CH₃COOH + H₂O') : h('CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O') },
            { eqn: h('[H₃O⁺]') + ' = ' + KAh + ' × ' + fr('[CH₃COOH]', '[CH₃COO⁻]') + ' = 1.8 × 10<sup>−5</sup> × ' + U.frac(r, q) + ' = ' + sci(hh) + ' M' },
            { eqn: 'pH = ' + spec.buffer[1].toFixed(2) + ' (water: ' + spec.water[1].toFixed(2) + ')' }
          ]);
          stepper(lines, i => { st.target = upto(lines, i, 'k', 0); });
        }
      },
      'p43-limits': {
        tabs: [['cap', 'Capacity'], ['dil', 'Dilution']],
        load(tab) {
          if (tab === 'dil') {
            const a = K.anim(); K.cur().anim = a;
            const big = many('CH3COOH', 10).concat(many('CH3COO', 10)), small = many('CH3COOH', 2).concat(many('CH3COO', 2));
            K.canvas(300, (g, W, H, t, dt) => {
              K.stepAnim(a, dt);
              const P = A.pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
              const gap = 16, ww = (W - 3 * gap) / 2, on = a.f >= 0.5;
              A.ftext(g, '0.40 M of each', gap + ww / 2, 22, P.ink, 15, 700, 'center');
              A.solutionWindow(g, { x: gap, y: 32, w: ww, h: H - 100 }, big, t, { key: 'dil-a', size: 10, water: 12 });
              g.globalAlpha = on ? 1 : 0.25;
              A.ftext(g, 'diluted tenfold: 0.040 M of each', 2 * gap + ww + ww / 2, 22, P.ink, W < 600 ? 12 : 15, 700, 'center');
              A.solutionWindow(g, { x: 2 * gap + ww, y: 32, w: ww, h: H - 100 }, on ? small : [], t, { key: 'dil-b', size: 10, water: 16 });
              g.globalAlpha = 1;
              A.text(g, 'pH ' + pKaAc.toFixed(2), gap + ww / 2, H - 30, A.roleText('acid', P), 24, 700);
              if (on) A.text(g, 'pH ' + pKaAc.toFixed(2), 2 * gap + ww + ww / 2, H - 30, A.roleText('acid', P), 24, 700);
              A.text(g, 'scaled', W - 10, H - 6, P.dim, 11, 500, 'right');
            }, () => K.tap(a), 'The buffer, 0.40 M of each, beside the same buffer diluted tenfold, 0.040 M of each. The ratio is still 1 : 1, so both are pH 4.74.', picW());
            K.steps(keepAns([
              { state: 1, eqn: 'Dilute tenfold: 0.40 M → 0.040 M of each' },
              { state: 1, eqn: U.frac('0.40', '0.40') + ' = ' + U.frac('0.040', '0.040') + ' = 1' },
              { state: 1, eqn: 'pH = ' + pKaAc.toFixed(2) + ' before and after' }
            ]), a);
            return;
          }
          const pts = []; for (let n = 0; n <= 0.40 + 1e-9; n += 0.004) pts.push([n, bufPH(n)]);
          const st = eased(0, 1.5);
          K.canvas(330, (g, W, H, t, dt) => { st.step(dt); A.capacity(g, W, H, pts, st.v, 0.40); }, () => { st.v = st.target; },
            'The pH of the buffer as HCl is added: it stays near 4.74 at first, then drops quickly once most of the CH₃COO⁻ is used up. Bars show the moles of CH₃COOH and CH₃COO⁻ left.', picW());
          const ns = [0.10, 0.20, 0.30, 0.36, 0.39];
          const lines = ns.map(n => ({ n, eqn: n.toFixed(2) + ' mol HCl: pH ' + bufPH(n).toFixed(2) }));
          stepper(lines, i => { st.target = upto(lines, i, 'n', 0); });
        }
      },
      'p43-hh': {
        tabs: [['derive', 'Deriving it'], ['work', 'Worked example'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['A buffer holds 0.30 M NH₃ and 0.20 M NH₄Cl. What is its pH?', opt(['9.43', '9.07', '4.93'], 0), 'The acid is NH₄⁺: pKa = −log(5.6 × 10⁻¹⁰) = 9.25. pH = 9.25 + log(0.30 ÷ 0.20) = 9.25 + 0.18 = 9.43.'],
              ['A buffer holds 0.10 M HF and 0.30 M NaF. What is its pH?', opt(['3.94', '2.98', '3.46'], 0), 'pKa = −log(3.5 × 10⁻⁴) = 3.46. pH = 3.46 + log(0.30 ÷ 0.10) = 3.46 + 0.48 = 3.94.'],
              ['In a buffer, [A⁻] is smaller than [HA]. The pH is…', opt(['above pKa', 'equal to pKa', 'below pKa'], 2), 'The ratio is less than 1, so its log is negative and the pH is below pKa.']
            ]);
            return;
          }
          if (tab === 'derive') {
            work([
              { eqn: KAh + ' = ' + fr('[H₃O⁺][A⁻]', '[HA]') },
              { eqn: '−log ' + KAh + ' = −log ' + h('[H₃O⁺]') + ' − log ' + fr('[A⁻]', '[HA]') },
              { eqn: pKa + ' = pH − log ' + fr('[A⁻]', '[HA]') },
              { eqn: 'pH = ' + pKa + ' + log ' + fr('[A⁻]', '[HA]') }
            ], 'Starting from K<sub>a</sub>, find an equation for the pH of a buffer.');
            return;
          }
          work([
            { eqn: h('[CH₃COO⁻]') + ' = ' + U.chain(U.frac('8.20 ' + X('g NaCH₃COO'), '500.0 ' + U.x('mL')), U.frac('1 ' + X('mol NaCH₃COO'), '82.0 ' + X('g NaCH₃COO')), U.frac('1 mol ' + h('CH₃COO⁻'), '1 ' + X('mol NaCH₃COO')), M1000) + ' = 0.200 M' },
            { eqn: pKa + ' = −log(1.8 × 10<sup>−5</sup>) = 4.74' },
            { eqn: 'pH = 4.74 + log ' + U.frac('0.200', '0.100') + ' = 4.74 + 0.30' },
            { eqn: 'pH = 5.04' }
          ], '8.20 g of NaCH<sub>3</sub>COO is dissolved in 500.0 mL of 0.100 M CH<sub>3</sub>COOH. What is the pH of the buffer?');
        }
      },
      'p43-make': {
        load() {
          left.appendChild(el('div', 'ab-calc-q', 'We need a buffer at pH 5.00. Which weak acid should we use, and what ratio of [A<sup>−</sup>] to [HA]?'));
          const light = pkaTable(left);
          const box = el('div', 'ab-eqn ab-calc'); right.appendChild(box);
          grid.classList.add('is-side');
          const lines = keepAns([
            { lit: 'CH3COOH', eqn: 'closest ' + pKa + ': ' + h('CH₃COOH') + ', 4.74' },
            { eqn: 'log ' + fr('[A⁻]', '[HA]') + ' = 5.00 − 4.74 = 0.26' },
            { eqn: fr('[CH₃COO⁻]', '[CH₃COOH]') + ' = 10<sup>0.26</sup> = 1.8' },
            { eqn: 'e.g. 0.18 M ' + h('NaCH₃COO') + ' with 0.10 M ' + h('CH₃COOH') }
          ]);
          stepper(lines, i => light(upto(lines, i, 'lit', null)), right, true);
          // any pH: the closest pKa on the table and the ratio
          const row = el('div', 'ab-ph-in'), id = 'buf-ph', lab = el('label', null, 'Try a pH'); lab.htmlFor = id;
          const inp = el('input'); inp.type = 'number'; inp.min = 0; inp.max = 14; inp.step = 0.01; inp.id = id; inp.placeholder = '10.00';
          const out = el('p', 'ab-ph-out'); out.setAttribute('aria-live', 'polite');
          const go = () => {
            const p = parseFloat(inp.value); if (!(p >= 0 && p <= 14)) { out.textContent = 'Type a pH from 0 to 14.'; return; }
            const best = PKA_ROWS.reduce((b, r) => Math.abs(-Math.log10(r[3]) - p) < Math.abs(-Math.log10(b[3]) - p) ? r : b);
            const pk = -Math.log10(best[3]), ratio = Math.pow(10, p - pk);
            light(best[0]);
            out.innerHTML = 'Use ' + h(best[1]) + ' and ' + h(best[2]) + ' (pK<sub>a</sub> ' + pk.toFixed(2) + '): [A<sup>−</sup>] ÷ [HA] = 10<sup>' + (p - pk).toFixed(2) + '</sup> = ' + (ratio < 0.01 || ratio > 100 ? sci(ratio) : ratio.toFixed(2)) +
              (Math.abs(p - pk) > 1 ? '. More than 1 pH unit from pK<sub>a</sub>, so it would not buffer well.' : '');
          };
          inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); go(); } });
          inp.addEventListener('change', go);
          row.append(lab, inp); right.append(row, out);
        }
      },
      'p43-blood': {
        tabs: [['normal', 'Normal'], ['hold', 'Holding our breath'], ['hyper', 'Hyperventilating'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['We hold our breath, so CO₂ builds up in the blood. The pH of the blood…', opt(['goes up', 'goes down', 'stays the same'], 1), 'More CO₂(aq) shifts CO₂(aq) + 2 H₂O ⇌ H₃O⁺ + HCO₃⁻ right, so [H₃O⁺] goes up and the pH goes down, toward acidosis.'],
              ['Someone hyperventilates and breathes out a lot of CO₂. Their blood is heading toward…', opt(['acidosis', 'alkalosis'], 1), 'Less CO₂(aq) shifts the equilibrium left, using up H₃O⁺, so the pH goes up.'],
              ['A solution of HCO₃⁻ is injected into the blood. The pH…', opt(['goes up', 'goes down'], 0), 'Extra HCO₃⁻ shifts CO₂(aq) + 2 H₂O ⇌ H₃O⁺ + HCO₃⁻ left, using up H₃O⁺.'],
              ['In a cell, which part of the phosphate buffer uses up added H₃O⁺?', opt(['H₂PO₄⁻', 'HPO₄²⁻'], 1), 'The conjugate base does: HPO₄²⁻ + H₃O⁺ → H₂PO₄⁻ + H₂O.']
            ], 2);
            return;
          }
          const st = eased(0, 1.4);
          K.canvas(narrow() ? 290 : 290, (g, W, H, t, dt) => { st.step(dt); A.blood(g, W, H, { k: st.v, mode: tab }, t); }, () => { st.v = st.target; },
            'Three linked equilibria: CO₂(g) ⇌ CO₂(aq); CO₂(aq) + 2 H₂O ⇌ H₃O⁺ + HCO₃⁻; HHb + O₂ + H₂O ⇌ H₃O⁺ + HbO₂⁻, beside a pH gauge with acidosis below 7.20 and alkalosis above 7.50.', picW());
          if (tab === 'normal') {
            stepper(keepAns([
              { eqn: pKa + ' = −log(4.3 × 10<sup>−7</sup>) = 6.37' },
              { eqn: 'log ' + fr('[HCO₃⁻]', '[CO₂]') + ' = 7.35 − 6.37 = 0.98' },
              { eqn: fr('[HCO₃⁻]', '[CO₂]') + ' = 10<sup>0.98</sup> = 9.5' }
            ]), () => {}, right, true);
            return;
          }
          const hold = tab === 'hold';
          const lines = hold
            ? [{ k: 0.34, eqn: h('CO₂(aq)') + ' builds up' }, { k: 0.67, eqn: h('[H₃O⁺]') + ' goes up: the pH falls' }, { k: 1, eqn: 'acidosis: less ' + h('O₂') + ' binds' }]
            : [{ k: 0.34, eqn: h('CO₂(g)') + ' breathed out' }, { k: 0.67, eqn: h('[H₃O⁺]') + ' goes down: the pH rises' }, { k: 1, eqn: 'alkalosis: ' + h('O₂') + ' is not released' }];
          stepper(lines, i => { st.target = upto(lines, i, 'k', 0); });
        }
      },

      // ================= Part 4.4: Acid-Base Structures (LibreTexts 6.3.7; booklet Ka) =================
      'p44-bond': {
        load() {
          const a = K.transferScene('hf', null, { cloud: { s: 0.35 } });   // the same HF as in Binary acids
          K.steps([
            { state: 0, eqn: h('HF + H₂O') },
            { state: 1, eqn: h('HF + H₂O ⇌ F⁻ + H₃O⁺') },
            { state: 1, tags: true }
          ], a);
        }
      },
      'p44-binary': {
        tabs: [['group', 'Down a group'], ['period', 'Across a period']],
        load(tab) {
          if (tab === 'period') {
            structStage([
              { m: MOLS.CH4, name: 'CH₄', ka: 'not an acid', en: 2.5, pull: 0.1, s: 0.03, flow: toward(MOLS.CH4, 0.15) },
              { m: MOLS.NH3, name: 'NH₃', ka: 'very small', en: 3.0, pull: 0.35, s: 0.12, flow: toward(MOLS.NH3, 0.45) },
              { m: MOLS.H2O, name: 'H₂O', ka: '1.0 × 10⁻¹⁴', en: 3.5, pull: 0.65, s: 0.22, flow: toward(MOLS.H2O, 0.75) },
              { m: MOLS.HF, name: 'HF', ka: '3.5 × 10⁻⁴', en: 4.0, pull: 1, s: 0.35, flow: toward(MOLS.HF, 1) }
            ], [{ k: 1, eqn: 'more electronegative: the electrons are pulled away from the H' }, { arrow: 'stronger acid', eqn: h('CH₄ < NH₃ < H₂O < HF') }],
            { aria: 'CH₄, NH₃, H₂O and HF drawn side by side, with the electronegativity of C, N, O and F. The H becomes more positive (a red haze) from left to right.' });
            return;
          }
          // s: how strong an acid, animated (AbDraw structRow): the same HF as Across a period, then stronger as the bond gets longer
          const STR = { F: 0.35, Cl: 0.65, Br: 0.8, I: 0.95 };
          structStage(['F', 'Cl', 'Br', 'I'].map(x => ({ m: A.BINARY(x), name: 'H' + x, ka: x === 'F' ? '3.5 × 10⁻⁴' : 'strong', strong: x !== 'F', s: STR[x] })),
            [{ k: 1, eqn: 'bigger atom: a longer, weaker bond' }, { arrow: 'stronger acid', eqn: h('HF < HCl < HBr < HI') }],
            { aria: 'HF, HCl, HBr and HI drawn to scale: the halogen atom gets bigger and the bond longer from left to right. HF is weak; the others are strong.' });
        }
      },
      'p44-central': {
        load() {
          structStage([
            { m: A.HOX('Cl'), name: 'HOCl', ka: '4.0 × 10⁻⁸', en: 3.0, pull: 1, s: 0.4, flow: oxChain(1) },
            { m: A.HOX('Br'), name: 'HOBr', ka: '2.8 × 10⁻⁹', en: 2.8, pull: 0.65, s: 0.27, flow: oxChain(0.6) },
            { m: A.HOX('I'), name: 'HOI', ka: '3.2 × 10⁻¹¹', en: 2.5, pull: 0.3, s: 0.15, flow: oxChain(0.25) }
          ].reverse(), [{ eqn: 'Cl, Br or I pulls electrons away from the O' }, { k: 1, eqn: 'the O pulls the O–H electrons closer: the H is held less tightly' },
            { arrow: 'stronger acid', eqn: h('HOI < HOBr < HOCl') }],
          { aria: 'HOI, HOBr and HOCl side by side with the electronegativity of I, Br and Cl. The H on the O becomes more positive (a red haze) from HOI to HOCl.' });
        }
      },
      'p44-oxygens': {
        load() {
          const items = [1, 2, 3, 4].map(n => {
            const m = A.HCLO(n), oxy = m.atoms.map((a, i) => a.s === 'O' ? i : -1).filter(i => i >= 0);
            // each extra O pulls electrons from the Cl (step 1); then the Cl pulls on the O, and the O on the O–H (step 2)
            const pull = 0.25 + 0.25 * (n - 1), flow = oxy.slice(1).map(j => [2, j, 1, 1]).concat([[1, 2, pull, 2], [0, 1, pull, 2]]);
            return { m, flow, name: 'HClO' + (n > 1 ? '₂₃₄'[n - 2] : ''), ka: ['4.0 × 10⁻⁸', '1.1 × 10⁻²', 'strong', 'strong'][n - 1], strong: n > 2, spread: oxy, scale: 0.85, s: [0.4, 0.6, 0.8, 0.95][n - 1] };   // HClO is HOCl: the same s
          });
          structStage(items, [{ eqn: 'each extra O pulls electrons away from the Cl' }, { eqn: 'the Cl pulls on the O, and the O on the O–H bond' },
            { k: 1, eqn: 'the H⁺ leaves: the charge spreads over every O' }, { arrow: 'stronger acid', eqn: h('HClO < HClO₂ < HClO₃ < HClO₄') }],
            { leave: true, h: 360, aria: 'HClO, HClO₂, HClO₃ and HClO₄ side by side, with one, two, three and four O atoms on the Cl. When the H⁺ leaves, the negative charge spreads over every O (a yellow haze): further with more O atoms.' });
        }
      },
      'p44-poly': {
        tabs: [['phos', 'Phosphoric acid'], ['cit', 'Citric acid']],
        load(tab) {
          const steps = tab === 'cit'
            ? [{ from: 'H₃C₆H₅O₇', to: 'H₂C₆H₅O₇⁻', ka: KA.H3C6H5O7 }, { from: 'H₂C₆H₅O₇⁻', to: 'HC₆H₅O₇²⁻', ka: KA.H2C6H5O7 }, { from: 'HC₆H₅O₇²⁻', to: 'C₆H₅O₇³⁻', ka: KA.HC6H5O7 }]
            : [{ from: 'H₃PO₄', to: 'H₂PO₄⁻', ka: KA.H3PO4 }, { from: 'H₂PO₄⁻', to: 'HPO₄²⁻', ka: KA.H2PO4 }, { from: 'HPO₄²⁻', to: 'PO₄³⁻', ka: KA.HPO4 }];
          const st = eased(0, 2);
          K.canvas(260, (g, W, H, t, dt) => { st.step(dt); A.ladder4(g, W, H, steps, st.v); }, () => { st.v = st.target; },
            'Each H⁺ that ' + (tab === 'cit' ? 'citric acid' : 'phosphoric acid') + ' loses, with its Ka on a log scale: each one is much smaller than the last.', picW());
          const lines = steps.map((s, i) => ({ n: i + 1, eqn: h(s.from + ' + H₂O ⇌ H₃O⁺ + ' + s.to) + ' · ' + KAh + ' = ' + sci(s.ka) }));
          stepper(lines, i => { st.target = upto(lines, i, 'n', 0); });
        }
      },
      'p44-predict': {
        load() {
          cards([
            ['Which is the stronger acid?', opt(['HOCl', 'HOBr'], 0), 'Same shape. Cl (3.0) is more electronegative than Br (2.8), so it pulls harder on the O–H bond.'],
            ['Which is the stronger acid?', opt(['HBrO', 'HBrO₃'], 1), 'More O atoms on the Br pull more electrons from the O–H, and spread the conjugate base\'s charge further.'],
            ['Which is the stronger acid?', opt(['H₂O', 'H₂S'], 1), 'Down group 16, S is bigger than O, so the H–S bond is longer and weaker. The booklet agrees: H₂S 9.1 × 10⁻⁸, H₂O 1.0 × 10⁻¹⁴.'],
            ['Which is the stronger acid?', opt(['HF', 'HCl'], 1), 'Down a group, size matters most: the H–Cl bond is longer and weaker. HCl is strong; HF is weak.'],
            ['Which is the stronger acid?', opt(['NH₃', 'H₂O'], 1), 'Across a period, electronegativity matters most: O pulls harder than N, so the O–H bond is more polar.'],
            ['Which is the stronger acid?', opt(['H₂SO₄', 'HSO₄⁻'], 0), 'Each H⁺ is harder to remove than the last: HSO₄⁻ is already negative, so it attracts its H⁺ more strongly.'],
            ['Which is the stronger acid?', opt(['HNO₂', 'HNO₃'], 1), 'One more O on the N. The booklet agrees: HNO₃ is strong, HNO₂ is 4.6 × 10⁻⁴.']
          ], 2);
        }
      }
    };
  };
})();
