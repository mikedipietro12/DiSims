/* Guide 2 stage sections (acid-base-equilibrium.html): Parts 2.1 (IV.8, IV.10), 2.2 (IV.14) and 2.3 (IV.9, IV.15).
   Loads before ab-guide.js, which calls window.AbGuideMore(kit) and adds these to its sections.
   Plan: docs/designpowers/plans/2026-11-28-guide-2-plan.md. Visual primary (teacher, 2026-11-27): no sentences on the
   stage; the explaining is in the section text. Numbers from AbChem (Data Booklet). Pictures use the exact ionization;
   worked steps use Hebden's assumption ([HA] − x ≈ [HA]), stated every time, and Ka answers to 2 significant figures. */
(function () {
  'use strict';
  window.AbGuideMore = function (K) {
    const { A, CH, UI, U, el, top, left, right, grid, footR } = K;
    const KA = CH.KA;

    // ---------- text helpers ----------
    // "H₂C₂O₄⁻" → H<sub>2</sub>C<sub>2</sub>O<sub>4</sub><sup>−</sup>
    const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−' };
    const h = s => String(s).replace(/[₀-₉]+/g, m => '<sub>' + m.split('').map(c => SUBS.indexOf(c)).join('') + '</sub>')
      .replace(/[⁰¹²³⁴-⁹⁺⁻]+/g, m => '<sup>' + m.split('').map(c => SUPS[c]).join('') + '</sup>');
    const sci = (v, sig) => { const s = CH.sci(v, sig); return s.m + ' × 10<sup>' + String(s.e).replace('-', '−') + '</sup>'; };
    const sciU = (v, sig) => A.sci2(v, sig);      // the same, as plain text for canvas labels
    const fr = (a, b) => U.frac(h(a), h(b));
    const Ka = s => 'K<sub>a</sub>' + (s ? '(' + h(s) + ')' : ''), Kb = s => 'K<sub>b</sub>' + (s ? '(' + h(s) + ')' : '');
    const KWH = '1.00 × 10<sup>−14</sup>';
    const pHtext = v => 'pH ' + v.toFixed(2);
    const exactF = (Kx, c) => CH.weakH(Kx, c) / c;

    // a card set, and a card whose answer reveals the picture
    const cards = (list, cols) => UI.cards(right, list.map(c => ({ prompt: h(c[0]), options: c[1].map(o => ({ label: h(o[0]), correct: !!o[1] })), why: c[2] })), { cols: cols || 2 });
    const opt = (labels, right) => labels.map((l, i) => [l, i === right]);

    // a stepper with its own onStep (steps on the stage drive the picture or the table)
    function stepper(lines, onStep, host, stack) {
      const c = K.cur(); c.lines = lines;
      c.steps = UI.stepper(host || right, lines, { bar: footR, stack: !!stack, onStep });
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

    // ---------- ICE tables beside the picture (reused from the equilibrium unit: IceUI.table) ----------
    // o: { q, sp: [species], split, rows: { I, C, E }, lines: [{ eqn, show: ['I'], hl, state }], pic: one ionGrid column }
    // The table fills one row at a time; every worked line stays under it, newest last (a worked problem).
    function iceWork(o) {
      const c = K.cur();
      if (o.q) left.appendChild(el('div', 'ab-calc-q', o.q));
      const row = el('div', 'ab-icerow' + (o.pic ? '' : ' no-pic')); left.appendChild(row);
      let a = null;
      if (o.pic) {
        a = K.anim(); c.anim = a;
        // the grid alone beside an ICE table, no lens (teacher, 2026-11-28)
        const G = { compact: true };
        K.canvas(A.ionGridH(300, 1, G), (g, W, H, t, dt) => { K.stepAnim(a, dt); A.ionGrid(g, W, H, [o.pic], a.f, Object.assign({ legend: o.pic.legend, t }, G)); },
          () => K.tap(a), o.pic.title + ': 1000 squares, one for each formula unit; the ones that ionized are coloured.', 300, row);
      }
      const tb = IceUI.table({ unit: 'M', split: o.split || 2, species: o.sp.map(h), rows: { I: o.rows.I.map(h), C: o.rows.C.map(h), E: o.rows.E.map(h) } }, 'walk');
      const tw = el('div', 'ab-ice'); tw.appendChild(tb.el); row.appendChild(tw);
      if (!c.canvases.length) grid.classList.add('is-calc');
      grid.classList.add('is-ice');   // presentation view: the table stays put and the working scrolls under it
      const n = o.sp.length, expand = k => k.length === 1 ? Array.from({ length: n }, (_, j) => k + j) : [k];
      const lines = keepAns(o.lines);
      stepper(lines, i => {
        const shown = new Set(), now = new Set(); let st = 0;
        for (let k = 0; k <= i; k++) {
          (lines[k].show || []).forEach(key => expand(key).forEach(x => { shown.add(x); if (k === i) now.add(x); }));
          if (lines[k].state != null) st = lines[k].state;
        }
        tb.render(shown, now, i >= 0 ? lines[i].hl || null : null);
        if (a) a.target = st;
      }, left, true);
    }
    // a worked problem with no picture (ab-guide.js work()); in presentation view its working scrolls, newest last
    const work = (lines, a, q) => { const r = K.work(lines, a, q); grid.classList.add('is-ice'); return r; };
    // a narrow stage (a phone, or a narrow window): pictures are drawn at a smaller logical width so their labels stay readable
    const narrow = () => grid.clientWidth > 0 && grid.clientWidth < 560;   // the grid: the columns are hidden while empty
    const picW = () => narrow() ? 520 : K.W;
    const ICE = (I, C, E) => ({ I, C, E });
    const rowI = { show: ['I'], hl: 'I' }, rowC = { show: ['C'], hl: 'C' }, rowE = { show: ['E'], hl: 'E' };

    // ---------- two solutions side by side, each with a mini ICE table (Part 2.1, Ka and Kb: teacher, 2026-11-28) ----------
    // sols: [{ title, sp, split, oneWay (a strong acid or base: → in the table), rows, before, after (particle lists, one per
    // slot), aria }]. One stepper fills both tables a row at a time; a line's state turns the particles from before to after.
    function pairWork(sols, lines) {
      const c = K.cur(), a = K.anim(); c.anim = a;
      const wrap = el('div', 'ab-pair'); left.appendChild(wrap);
      grid.classList.add('is-pair');
      const tables = sols.map((sol, i) => {
        const col = el('div', 'ab-pair-col'); wrap.appendChild(col);
        col.appendChild(el('div', 'ab-pair-title', h(sol.title)));
        K.canvas(210, (g, W, H, t, dt) => {
          if (i === 0) K.stepAnim(a, dt);
          const P = A.pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
          A.solutionWindow(g, { x: 6, y: 6, w: W - 12, h: H - 12 }, a.f > 0.5 ? sol.after : sol.before, t, { key: 'pair-' + c.tab + i, size: 14, water: 24 });
          A.text(g, 'scaled', W - 14, H - 12, P.dim, 11, 500, 'right');
        }, () => K.tap(a), sol.aria, 380, col);
        const tb = IceUI.table({ unit: 'M', split: sol.split || 2, species: sol.sp.map(h), rows: { I: sol.rows.I.map(h), C: sol.rows.C.map(h), E: sol.rows.E.map(h) } }, 'walk');
        if (sol.oneWay) tb.el.querySelectorAll('th.ice-op').forEach(th => { if (th.textContent === '⇌') th.textContent = '→'; });
        const tw = el('div', 'ab-ice ab-ice-mini'); tw.appendChild(tb.el); col.appendChild(tw);
        return { tb, n: sol.sp.length };
      });
      stepper(lines, i => {
        let st = 0;
        tables.forEach(({ tb, n }) => {
          const expand = k => k.length === 1 ? Array.from({ length: n }, (_, j) => k + j) : [k];
          const shown = new Set(), now = new Set();
          for (let k = 0; k <= i; k++) (lines[k].show || []).forEach(key => expand(key).forEach(x => { shown.add(x); if (k === i) now.add(x); }));
          tb.render(shown, now, i >= 0 ? lines[i].hl || null : null);
        });
        for (let k = 0; k <= i; k++) if (lines[k].state != null) st = lines[k].state;
        a.target = st;
      });
    }

    // ---------- a slice of the Data Booklet's table (p. 6), with the acid side or the base side lit ----------
    // rows: [[id, acid, base, Ka text]] or null for a gap
    function kaTable(rows) {
      const t = el('table', 'ab-table ab-ka');
      t.innerHTML = '<thead><tr><th>Acid</th><th></th><th>Base</th><th class="num">K<sub>a</sub></th></tr></thead><tbody>' +
        rows.map(r => r ? '<tr data-id="' + r[0] + '"><td class="ka-a">' + h(r[1]) + '</td><td class="ka-arr">⇌ H<sup>+</sup> +</td><td class="ka-b">' + h(r[2]) + '</td><td class="num">' + h(r[3]) + '</td></tr>'
          : '<tr class="ka-gap"><td colspan="4">⋮</td></tr>').join('') + '</tbody>';
      t.setAttribute('aria-label', 'Part of the table of relative strengths of acids and bases, Data Booklet page 6');
      left.appendChild(t);
      return lit => {
        t.querySelectorAll('td').forEach(td => td.classList.remove('is-lit', 'is-lit-a', 'is-lit-b'));
        (lit || []).forEach(([id, side]) => {
          const tr = t.querySelector('tr[data-id="' + id + '"]'); if (!tr) return;
          tr.querySelector(side === 'acid' ? '.ka-a' : '.ka-b').classList.add('is-lit', side === 'acid' ? 'is-lit-a' : 'is-lit-b');
          if (side === 'acid' || side === 'ka') tr.querySelector('.num').classList.add('is-lit', 'is-lit-a');
        });
      };
    }
    function tableSteps(rows, lines) {
      const light = kaTable(rows);
      stepper(lines, i => { let lit = null; for (let k = 0; k <= i; k++) if (lines[k].lit) lit = lines[k].lit; light(lit); });
    }

    // ---------- the lens on a grid: 12 of the 1000 squares, drawn underneath as particles ----------
    // One formula unit as particles, before and after it ionizes (ab-draw-2.js ionGrid). NaOH is ions from the start.
    const UNITS = {
      HCl: { off: ['HCl', null], on: ['Cl', 'H3O'] }, HNO2: { off: ['HNO2', null], on: ['NO2', 'H3O'] },
      CH3COOH: { off: ['CH3COOH', null], on: ['CH3COO', 'H3O'] }, HCN: { off: ['HCN', null], on: ['CN', 'H3O'] },
      HF: { off: ['HF', null], on: ['F', 'H3O'] }, NaOH: { off: ['Na', 'OH'], on: ['Na', 'OH'] },
      NH3: { off: ['NH3', null], on: ['NH4', 'OH'] }, NaF: { off: ['F', null, 'Na'], on: ['HF', 'OH', 'Na'] }
    };
    // every place the lens can go, in a fixed shuffled order, for "Move the lens"
    const PLACES = (() => { const a = []; for (let by = 0; by < 8; by++) for (let bx = 0; bx < 10; bx++) a.push({ bx, by }); let sd = 11;
      for (let i = a.length - 1; i > 0; i--) { sd = (sd * 9301 + 49297) % 233280; const j = Math.floor(sd / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
    function lens(cols) {
      const c = K.cur(), z = { key: 'lens-' + c.id + '-' + c.tab + '-', lens: cols.map(col => A.ionLens(col.f)), hits: [], step: 0 };
      // a click on a grid moves that grid's lens there; a click anywhere else finishes or replays the move (as every picture)
      z.tap = (e, cv, a) => {
        const r = cv.cv.getBoundingClientRect(), x = (e.clientX - r.left) * cv.w / r.width, y = (e.clientY - r.top) * cv.h / r.height;
        const hit = z.hits.find(hh => x >= hh.x && x < hh.x + hh.w && y >= hh.y && y < hh.y + hh.h);
        if (!hit) { if (a) K.tap(a); return; }
        z.lens[hit.i] = { bx: Math.min(9, Math.floor((x - hit.x) / hit.cell / A.LENS.w)), by: Math.min(7, Math.floor((y - hit.y) / hit.cell / A.LENS.h)) };
      };
      let row = top.querySelector('.ab-tab-row'); if (!row) { row = el('div', 'ab-tab-row'); top.appendChild(row); }
      const b = el('button', 'btn btn-sm ab-lens-btn', 'Move the lens'); b.type = 'button';
      b.addEventListener('click', () => { z.step++; z.lens = z.lens.map((_, i) => PLACES[(z.step * 7 + i * 23) % PLACES.length]); });
      row.appendChild(b);
      return z;
    }

    // ---------- the 1000-square picture, revealed by a card or by Next step ----------
    function gridReveal(cols, legend, cardsSpec) {
      const a = K.anim(); K.cur().anim = a;
      const per = narrow() ? 2 : cols.length, w = picW(), z = lens(cols), G = { perRow: per, zoom: z };
      const cv = K.canvas(A.ionGridH(w, cols.length, G), (g, W, H, t, dt) => { K.stepAnim(a, dt); A.ionGrid(g, W, H, cols, a.f, { legend, perRow: per, zoom: z, hits: z.hits, t }); },
        e => z.tap(e, cv, a),
        cols.map(c => c.title).join(', ') + ': 1000 squares each, one for each formula unit; the ones that ionized are coloured. Under each grid, the 12 squares in its lens are drawn as particles.', w);
      // cardsSpec: prediction cards under the picture (the first one's answer fills the grids); none: the picture alone
      if (cardsSpec) UI.cards(right, cardsSpec.map((c, i) => ({ prompt: h(c[0]), options: c[1].map(o => ({ label: h(o[0]), correct: !!o[1] })), why: c[2],
        onPick: i === 0 ? () => { a.target = 1; } : null })), { cols: 1 });
      stepper([{ state: 1 }], i => { a.target = i >= 0 ? 1 : 0; });
    }
    const LEG_A = ['not ionized', 'ionized: H₃O⁺ formed'], LEG_B = ['not ionized', 'ionized: OH⁻ formed'];
    const acidCol = (title, ka, c, strong, u) => {
      const f = strong ? 1 : exactF(ka, c), hh = strong ? c : CH.weakH(ka, c);
      return { title, sub: strong ? 'strong acid' : 'Ka = ' + sciU(ka), f, kind: 'acid', ph: pHtext(CH.pH(hh)), units: UNITS[u] };
    };
    const baseCol = (title, kb, c, strong, u, sub) => {
      const f = strong ? 1 : exactF(kb, c), oh = strong ? c : CH.weakOH(kb, c);
      return { title, sub: sub || (strong ? 'strong base' : 'Kb = ' + sciU(kb)), f, kind: 'base', ph: pHtext(14 + Math.log10(oh)), units: UNITS[u] };
    };

    // ---------- proton competition (Hebden IV.10): the plan's four mixes (teacher, 2026-11-28) ----------
    const MIXES = {
      m1: { r: ['HNO₂', 'NH₃'], acid: 0, p: ['NO₂⁻', 'NH₄⁺'], kaR: KA.HNO2, kaP: KA.NH4, nR: 'HNO₂', nP: 'NH₄⁺' },
      m2: { r: ['HS⁻', 'H₃PO₄'], acid: 1, p: ['H₂S', 'H₂PO₄⁻'], kaR: KA.H3PO4, kaP: KA.H2S, nR: 'H₃PO₄', nP: 'H₂S' },
      m3: { r: ['H₂PO₄⁻', 'HC₂O₄⁻'], acid: 1, p: ['H₃PO₄', 'C₂O₄²⁻'], kaR: KA.HC2O4, kaP: KA.H3PO4, nR: 'HC₂O₄⁻', nP: 'H₃PO₄', amph: [KA.H2PO4, KA.HC2O4] },
      m4: { r: ['HCO₃⁻', 'H₂C₆H₅O₇⁻'], acid: 1, p: ['H₂CO₃', 'HC₆H₅O₇²⁻'], kaR: KA.H2C6H5O7, kaP: KA.H2CO3, nR: 'H₂C₆H₅O₇⁻', nP: 'H₂CO₃', amph: [KA.HCO3, KA.H2C6H5O7] }
    };

    return {
      // ================= Part 2.1: Ka, Kb and Strength (Hebden IV.8 to IV.10) =================
      'p21-ka': {
        tabs: [['ka', 'Ka'], ['kb', 'Kb'], ['check', 'Check yourself']],
        load(tab) {
          if (tab === 'check') {
            cards([
              ['The Ka expression for HCOOH is…', [[fr('[H₃O⁺][HCOO⁻]', '[HCOOH]'), 1], [fr('[HCOOH]', '[H₃O⁺][HCOO⁻]')], [fr('[H₃O⁺][HCOO⁻]', '[HCOOH][H₂O]')]],
                'HCOOH + H₂O ⇌ HCOO⁻ + H₃O⁺. Products over reactants, and H₂O is left out.'],
              ['The Kb expression for NO₂⁻ is…', [[fr('[HNO₂][OH⁻]', '[NO₂⁻]'), 1], [fr('[H₃O⁺][NO₂⁻]', '[HNO₂]')], [fr('[NO₂⁻]', '[HNO₂][OH⁻]')]],
                'As a base, NO₂⁻ + H₂O ⇌ HNO₂ + OH⁻. The middle one is Ka for HNO₂.'],
              ['The Ka expression for HSO₄⁻ is…', [[fr('[H₃O⁺][SO₄²⁻]', '[HSO₄⁻]'), 1], [fr('[H₃O⁺][HSO₄⁻]', '[H₂SO₄]')], [fr('[H₂SO₄][OH⁻]', '[HSO₄⁻]')]],
                'As an acid, HSO₄⁻ + H₂O ⇌ SO₄²⁻ + H₃O⁺. The last one is its Kb.'],
              ['The Kb expression for CO₃²⁻ is…', [[fr('[HCO₃⁻][OH⁻]', '[CO₃²⁻]'), 1], [fr('[H₂CO₃][OH⁻]', '[CO₃²⁻]')], [fr('[H₃O⁺][CO₃²⁻]', '[HCO₃⁻]')]],
                'CO₃²⁻ + H₂O ⇌ HCO₃⁻ + OH⁻. Only one proton moves at a time.'],
              ['Why does HCl have no Ka?', [['It is 100% ionized, so no HCl is left in the denominator', 1], ['It does not react with water'], ['Its Ka is 0']],
                'A strong acid is 100% ionized, so [HCl] at equilibrium is 0 and the expression has no value.'],
              ['A bigger Ka means…', [['a stronger acid', 1], ['a weaker acid'], ['a more concentrated acid']],
                'More of the acid ionizes, so there are more products on top of the expression.']
            ]);
            return;
          }
          // two 1.00 M solutions side by side, each with a mini ICE table (teacher, 2026-11-28): the strong one all
          // turns into ions, the weak one barely does. Weak numbers are exact (from Ka or Kb); the particles are scaled.
          const X = s => U.x(h(s)), noK = (k, top, bot) => k + ' = ' + fr(top, bot) + ' = ' + U.frac('(1.00)(1.00)', '0') + ': no ' + k.replace(/\(.*\)/, '');
          const n16 = (k, n) => Array(n).fill(k);
          if (tab === 'ka') pairWork([
            { title: 'Solution A: 1.00 M HCl', sp: ['HCl', 'H₂O', 'H₃O⁺', 'Cl⁻'], oneWay: true,
              rows: ICE(['1.00', '', '0', '0'], ['−1.00', '', '+1.00', '+1.00'], ['0', '', '1.00', '1.00']),
              before: n16('HCl', 8).concat(n16(null, 8)), after: n16('Cl', 8).concat(n16('H3O', 8)), aria: '1.00 M HCl: every HCl molecule ionizes into H₃O⁺ and Cl⁻.' },
            { title: 'Solution B: 1.00 M HF', sp: ['HF', 'H₂O', 'H₃O⁺', 'F⁻'],
              rows: ICE(['1.00', '', '0', '0'], ['−0.0185', '', '+0.0185', '+0.0185'], ['0.981', '', '0.0185', '0.0185']),
              before: n16('HF', 16).concat([null]), after: n16('HF', 15).concat(['F', 'H3O']), aria: '1.00 M HF: most of the HF stays as molecules; only a few ionize into H₃O⁺ and F⁻.' }
          ], [
            Object.assign({ state: 0 }, rowI), Object.assign({ state: 1 }, rowC), rowE,
            { eqn: noK(Ka('HCl'), '[H₃O⁺][Cl⁻]', '[HCl]') },
            { eqn: Ka('HF') + ' = ' + U.frac(h('[H₃O⁺][F⁻]'), '[HF][' + X('H₂O') + ']') },
            { eqn: Ka('HF') + ' = ' + fr('[H₃O⁺][F⁻]', '[HF]') + ' = ' + U.frac('(0.0185)<sup>2</sup>', '0.981') + ' = 3.5 × 10<sup>−4</sup>' }
          ]);
          else pairWork([
            { title: 'Solution A: 1.00 M NaOH', sp: ['NaOH', 'Na⁺', 'OH⁻'], split: 1, oneWay: true,
              rows: ICE(['1.00', '0', '0'], ['−1.00', '+1.00', '+1.00'], ['0', '1.00', '1.00']),
              before: n16(null, 16), after: n16('Na', 8).concat(n16('OH', 8)), aria: '1.00 M NaOH: all of it separates into Na⁺ and OH⁻.' },
            { title: 'Solution B: 1.00 M NH₃', sp: ['NH₃', 'H₂O', 'NH₄⁺', 'OH⁻'],
              rows: ICE(['1.00', '', '0', '0'], ['−0.00422', '', '+0.00422', '+0.00422'], ['0.996', '', '0.00422', '0.00422']),
              before: n16('NH3', 16).concat([null]), after: n16('NH3', 15).concat(['NH4', 'OH']), aria: '1.00 M NH₃: most of the NH₃ stays as molecules; only a few react with water to make NH₄⁺ and OH⁻.' }
          ], [
            Object.assign({ state: 0 }, rowI), Object.assign({ state: 1 }, rowC), rowE,
            { eqn: noK(Kb('NaOH'), '[Na⁺][OH⁻]', '[NaOH]') },
            { eqn: Kb('NH₃') + ' = ' + U.frac(h('[NH₄⁺][OH⁻]'), h('[NH₃]') + '[' + X('H₂O') + ']') },
            { eqn: Kb('NH₃') + ' = ' + fr('[NH₄⁺][OH⁻]', '[NH₃]') + ' = ' + U.frac('(0.00422)<sup>2</sup>', '0.996') + ' = 1.8 × 10<sup>−5</sup>' }
          ]);
        }
      },
      'p21-strength': {
        // picture-only tabs, so the grids get the stage; the questions are their own tab (teacher, 2026-11-28)
        tabs: [['acids', 'Acids'], ['bases', 'Bases'], ['practice', 'Practice']],
        load(tab) {
          if (tab === 'acids') gridReveal([
            acidCol('0.10 M HCl', null, 0.10, true, 'HCl'), acidCol('0.10 M HNO₂', KA.HNO2, 0.10, false, 'HNO2'),
            acidCol('0.10 M CH₃COOH', KA.CH3COOH, 0.10, false, 'CH3COOH'), acidCol('0.10 M HCN', KA.HCN, 0.10, false, 'HCN')
          ], LEG_A);
          else if (tab === 'bases') {
            const kbNH3 = CH.kb(KA.NH4), kbF = CH.kb(KA.HF);
            gridReveal([
              baseCol('0.10 M NaOH', null, 0.10, true, 'NaOH'), baseCol('0.10 M NH₃', kbNH3, 0.10, false, 'NH3'),
              baseCol('0.10 M NaF', kbF, 0.10, false, 'NaF', 'Kb of F⁻ = ' + sciU(kbF))
            ], LEG_B);
          } else cards([
            ['At 0.10 M, which acid solution has the least H₃O⁺?', opt(['HCl', 'HNO₂', 'CH₃COOH', 'HCN'], 3), 'HCN has the smallest Ka, so the least of it ionizes: fewer than 1 in 1000.'],
            ['Of the three weak acids, which has the most H₃O⁺?', opt(['HNO₂', 'CH₃COOH', 'HCN'], 0), 'HNO₂ has the biggest Ka of the three: about 66 in 1000 ionize.'],
            ['At 0.10 M, which solution has the least OH⁻?', opt(['NaOH', 'NH₃', 'NaF'], 2), 'F⁻ has the smallest Kb, so the least of it reacts with water.'],
            ['Which weak base has the bigger Kb?', opt(['NH₃', 'F⁻'], 0), 'NH₃: 1.8 × 10⁻⁵ against 2.9 × 10⁻¹¹ for F⁻. The bigger the Kb, the more OH⁻.'],
            ['In 0.10 M CH₃COOH, which particle is there the most of, apart from water?', opt(['CH₃COOH', 'H₃O⁺', 'CH₃COO⁻'], 0),
              'Only 13 in 1000 ionize, so almost all of it stays as whole CH₃COOH molecules. H₃O⁺ and CH₃COO⁻ are equal, and both small.'],
            ['At the same concentration, acid X is 5% ionized and acid Y is 0.5% ionized. Which has the bigger Ka?', opt(['X', 'Y', 'We can\'t tell'], 0),
              'More of X ionizes, so more products sit on top of its Ka expression: X has the bigger Ka, and it is the stronger acid.'],
            ['We add water to a weak acid solution. Its Ka…', opt(['goes up', 'goes down', 'stays the same'], 2),
              'Ka is an equilibrium constant: only temperature changes it. Diluting changes the concentrations, not Ka.'],
            ['Which solution conducts electricity better: 0.10 M HCl or 0.10 M HNO₂?', opt(['HCl', 'HNO₂', 'The same'], 0),
              'HCl is 100% ionized, so it has far more ions to carry the current. Only 6.6% of the HNO₂ ionizes.']
          ]);
        }
      },
      'p21-compete': {
        // all four mixes on the stage together (teacher, 2026-11-28): students copy them down and predict, then Next step
        // works through them one at a time, five steps each: the acid, the products, the two Ka, the favoured side, Keq
        load() {
          const list = ['m1', 'm2', 'm3', 'm4'].map(k => MIXES[k]), a = K.anim(), RH = 162; K.cur().anim = a;
          // steps per row: 5, or 6 for an amphiprotic pair (both Ka first); OFF: where each row's steps start
          const NS = list.map(mx => mx.amph ? 6 : 5), OFF = NS.map((_, m) => NS.slice(0, m).reduce((x, y) => x + y, 0)), TOTAL = NS.reduce((x, y) => x + y, 0);
          K.canvas(RH * 4 + 8, (g, W, H, t, dt) => {
            if (a.target - a.f > 1.2) a.f = a.target - 1; else if (a.f - a.target > 1.2) a.f = a.target + 1;   // Show all: no long replay
            K.stepAnim(a, dt);
            const P = A.pal(); g.fillStyle = P.stage; g.fillRect(0, 0, W, H);
            const now = a.target > 0 ? Math.max(0, OFF.findIndex((o, m) => a.target <= o + NS[m])) : -1;
            list.forEach((mx, m) => {
              g.save(); g.translate(0, 4 + m * RH);
              if (m === now && a.target < TOTAL) { g.fillStyle = P.dark ? 'rgba(127,180,255,0.07)' : 'rgba(65,82,217,0.05)'; A.rrect(g, 6, 2, W - 12, RH - 4, 12); g.fill(); }
              A.compete(g, W, RH, mx, A.clamp(a.f - OFF[m], 0, NS[m]), t, { compact: true, num: m + 1, noFill: true });
              g.restore();
              if (m) { g.strokeStyle = P.dark ? '#26304d' : '#e3e7ee'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(14, 4 + m * RH); g.lineTo(W - 14, 4 + m * RH); g.stroke(); }
            });
          }, () => K.tap(a), 'Four proton competitions: ' + list.map(mx => mx.r.join(' + ') + ' ⇌ ' + mx.p.join(' + ') + ', ' + (mx.kaR > mx.kaP ? 'products' : 'reactants') + ' favoured').join('; ') + '.', picW());
          const lines = [];
          list.forEach((mx, m) => {
            for (let st = 1; st < NS[m]; st++) lines.push({ state: OFF[m] + st });
            lines.push({ state: OFF[m] + NS[m], eqn: (m + 1) + '.&ensp;K<sub>eq</sub> = ' + U.frac(Ka(mx.nR), Ka(mx.nP)) + ' = ' + U.frac(sci(mx.kaR), sci(mx.kaP)) + ' = ' + sci(CH.keq(mx.kaR, mx.kaP)) });
          });
          K.steps(lines, a);
        }
      },
      'p21-cards': {
        load() {
          const RP = n => opt(['Reactants', 'Products'], n);
          cards([
            ['CH₃COOH + HCO₃⁻ ⇌ CH₃COO⁻ + H₂CO₃', RP(1), 'CH₃COOH (Ka 1.8 × 10⁻⁵) is a stronger acid than H₂CO₃ (4.3 × 10⁻⁷), so it pushes the reaction to the products. Keq = 42.'],
            ['HCN + F⁻ ⇌ CN⁻ + HF', RP(0), 'HF (3.5 × 10⁻⁴) is a stronger acid than HCN (4.9 × 10⁻¹⁰), and it is on the product side, so it pushes the reaction back. Keq = 1.4 × 10⁻⁶.'],
            ['HSO₄⁻ + HCOO⁻ ⇌ SO₄²⁻ + HCOOH', RP(1), 'HSO₄⁻ (1.2 × 10⁻²) is a stronger acid than HCOOH (1.8 × 10⁻⁴). Keq = 67.'],
            ['H₂S + HCOO⁻ ⇌ HS⁻ + HCOOH', RP(0), 'HCOOH (1.8 × 10⁻⁴) is a stronger acid than H₂S (9.1 × 10⁻⁸), and it is on the product side. Keq = 5.1 × 10⁻⁴.'],
            ['HA + B⁻ ⇌ A⁻ + HB has Keq = 25. The stronger acid is…', opt(['HA', 'HB'], 0), 'Keq > 1, so products are favoured: the stronger acid, HA, is on the reactant side, pushing the reaction away from it.'],
            ['When H₂PO₄⁻ and HCO₃⁻ are mixed, which one acts as the acid?', opt(['H₂PO₄⁻', 'HCO₃⁻'], 0), 'Both are amphiprotic. H₂PO₄⁻ is higher on the table (Ka 6.2 × 10⁻⁸ against 5.6 × 10⁻¹¹), so it gives up the proton.']
          ]);
        }
      },
      'p21-lab': {
        load() {
          K.canvas(350, (g, W, H, t) => A.labFlasks(g, W, H, t), null, 'Three flasks of weak acid, HA, HB and HC, each with a made-up indicator that shifts back and forth between two colours.', picW());
        }
      },

      // ================= Part 2.2: pH of Weak Acids (Hebden IV.14) =================
      'p22-compare': {
        load() {
          gridReveal([acidCol('0.10 M HCl', null, 0.10, true, 'HCl'), acidCol('0.10 M CH₃COOH', KA.CH3COOH, 0.10, false, 'CH3COOH')], LEG_A, [
            ['Which solution has the higher pH?', opt(['0.10 M HCl', '0.10 M CH₃COOH', 'The same'], 1), 'Only about 1.3% of the CH₃COOH ionizes, so it has much less H₃O⁺ and a higher pH: 2.88 against 1.00.'],
            ['About how many times more H₃O⁺ is in the HCl?', opt(['about 2', 'about 75', 'about 1000'], 1), '[H₃O⁺] is 0.10 M in HCl and 1.3 × 10⁻³ M in CH₃COOH: 0.10 ÷ 1.3 × 10⁻³ is about 75.']
          ]);
        }
      },
      'p22-ice': {
        tabs: [['work', 'Worked example'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['What is the pH of 0.15 M HCOOH?', opt(['2.28', '4.57', '0.82'], 0), 'x² ÷ 0.15 = 1.8 × 10⁻⁴, so x = [H₃O⁺] = 5.2 × 10⁻³ M and pH = 2.28. 4.57 forgets the square root; 0.82 treats HCOOH as a strong acid.'],
              ['What is [HCOO⁻] at equilibrium?', opt(['5.2 × 10⁻³ M', '0.15 M', '2.7 × 10⁻⁵ M'], 0), 'Each HCOOH that ionizes makes one H₃O⁺ and one HCOO⁻, so [HCOO⁻] = x = 5.2 × 10⁻³ M.'],
              ['Is the 5% assumption OK for 0.15 M HCOOH?', opt(['Yes', 'No'], 0), '5.2 × 10⁻³ ÷ 0.15 × 100% = 3.5%, which is not more than 5%.']
            ], 1);
            return;
          }
          const x = Math.sqrt(KA.HF * 0.200);
          iceWork({
            q: 'What is the pH of 0.200 M HF?',
            sp: ['HF', 'H₂O', 'H₃O⁺', 'F⁻'], rows: ICE(['0.200', '', '0', '0'], ['−x', '', '+x', '+x'], ['0.200 − x', '', 'x', 'x']),
            pic: { title: '0.200 M HF', sub: 'Ka = 3.5 × 10⁻⁴', f: x / 0.200, kind: 'acid', ph: 'pH 2.08', legend: LEG_A, units: UNITS.HF },
            lines: [
              { eqn: h('HF + H₂O ⇌ H₃O⁺ + F⁻') }, rowI, rowC, rowE,
              { eqn: Ka() + ' = ' + fr('[H₃O⁺][F⁻]', '[HF]') + ' = ' + U.frac('x<sup>2</sup>', '0.200 − x') + ' = 3.5 × 10<sup>−4</sup>' },
              { eqn: 'Assume 0.200 − x ≈ 0.200' },
              { eqn: U.frac('x<sup>2</sup>', '0.200') + ' = 3.5 × 10<sup>−4</sup>' },
              { eqn: 'x = √(0.200 × 3.5 × 10<sup>−4</sup>) = 8.4 × 10<sup>−3</sup> M = ' + h('[H₃O⁺]'), state: 1 },
              { eqn: 'pH = −log(8.4 × 10<sup>−3</sup>) = 2.08' }
            ]
          });
        }
      },
      'p22-five': {
        tabs: [['ok', '0.200 M HF'], ['bad', '0.010 M HF'], ['check', 'Check yourself']],
        load(tab) {
          if (tab === 'check') {
            const YN = n => opt(['Yes', 'No'], n);
            cards([
              ['0.30 M CH₃COOH: does the assumption hold?', YN(0), 'x = √(0.30 × 1.8 × 10⁻⁵) = 2.3 × 10⁻³ M: 0.77%.'],
              ['0.0050 M HNO₂: does the assumption hold?', YN(1), 'x = √(0.0050 × 4.6 × 10⁻⁴) = 1.5 × 10⁻³ M: 30%. A dilute solution of a fairly strong weak acid ionizes too much.'],
              ['1.0 M HCN: does the assumption hold?', YN(0), 'x = √(1.0 × 4.9 × 10⁻¹⁰) = 2.2 × 10⁻⁵ M: 0.0022%.'],
              ['0.020 M H₂C₂O₄: does the assumption hold?', YN(1), 'Ka is 5.9 × 10⁻², which is close to the concentration itself. Far more than 5% ionizes.']
            ]);
            return;
          }
          const c = tab === 'ok' ? 0.200 : 0.010, x = Math.sqrt(KA.HF * c), pct = x / c * 100;
          const spec = { name: 'HF', c, x, cText: c.toFixed(3) + ' M', xText: sciU(x) + ' M', pctText: pct.toFixed(pct < 10 ? 1 : 0) + '%', kind: 'acid' };
          const a = K.anim(); K.cur().anim = a;
          K.canvas(260, (g, W, H, t, dt) => { K.stepAnim(a, dt); A.fiveRule(g, W, H, spec, a.f); }, () => K.tap(a),
            c + ' M HF: x is ' + spec.pctText + ' of the starting concentration. ' + (pct <= 5 ? 'The assumption holds.' : 'The assumption does not hold.'), picW());
          K.steps([
            { state: 0 }, { state: 1 }, { state: 2 },
            { state: 3, eqn: '% dissociation = ' + U.frac(sci(x) + ' M', c.toFixed(3) + ' M') + ' × 100% = ' + spec.pctText }
          ], a);
        }
      },
      'p22-ka': {
        tabs: [['work', 'Worked example'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['A 0.250 M solution of HA has a pH of 2.30. What is Ka?', opt(['1.0 × 10⁻⁴', '2.0 × 10⁻²', '5.0 × 10⁻³'], 0),
                '[H₃O⁺] = 10⁻²·³⁰ = 5.0 × 10⁻³ M. The E row for HA is 0.250 − 0.0050 = 0.245 M. Ka = (5.0 × 10⁻³)² ÷ 0.245 = 1.0 × 10⁻⁴.']
            ], 1);
            return;
          }
          iceWork({
            q: 'A 0.150 M solution of a weak acid, HX, has a pH of 2.60. What is K<sub>a</sub> for HX?',
            sp: ['HX', 'H₂O', 'H₃O⁺', 'X⁻'],
            rows: ICE(['0.150', '', '0', '0'], ['−2.51 × 10⁻³', '', '+2.51 × 10⁻³', '+2.51 × 10⁻³'], ['0.147', '', '2.51 × 10⁻³', '2.51 × 10⁻³']),
            lines: [
              { eqn: h('[H₃O⁺]') + ' = 10<sup>−2.60</sup> = 2.51 × 10<sup>−3</sup> M' }, rowI, rowC, rowE,
              { eqn: '[HX] = 0.150 − 2.51 × 10<sup>−3</sup> = 0.147 M' },
              { eqn: Ka() + ' = ' + fr('[H₃O⁺][X⁻]', '[HX]') + ' = ' + U.frac('(2.51 × 10<sup>−3</sup>)<sup>2</sup>', '0.147') + ' = 4.3 × 10<sup>−5</sup>' }
            ]
          });
        }
      },
      'p22-conc': {
        tabs: [['work', 'Worked example'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['What mass of NH₄Cl makes 500.0 mL of solution with a pH of 5.00?', opt(['4.8 g', '9.6 g', '0.48 g'], 0),
                'NH₄Cl → NH₄⁺ + Cl⁻, and Cl⁻ is a spectator. [NH₄⁺] = (1.0 × 10⁻⁵)² ÷ 5.6 × 10⁻¹⁰ = 0.18 M. 0.5000 L × 0.18 mol NH₄Cl per L × 53.5 g per mol = 4.8 g.']
            ], 1);
            return;
          }
          const AC = 'CH<sub>3</sub>COOH';
          iceWork({
            q: 'What mass of CH<sub>3</sub>COOH is needed to make 250.0 mL of solution with a pH of 3.00?',
            sp: ['CH₃COOH', 'H₂O', 'H₃O⁺', 'CH₃COO⁻'],
            rows: ICE(['x', '', '0', '0'], ['−1.0 × 10⁻³', '', '+1.0 × 10⁻³', '+1.0 × 10⁻³'], ['x − 1.0 × 10⁻³', '', '1.0 × 10⁻³', '1.0 × 10⁻³']),
            lines: [
              { eqn: h('[H₃O⁺]') + ' = 10<sup>−3.00</sup> = 1.0 × 10<sup>−3</sup> M' }, rowI, rowC, rowE,
              { eqn: 'Assume x − 1.0 × 10<sup>−3</sup> ≈ x' },
              { eqn: Ka() + ' = ' + U.frac('(1.0 × 10<sup>−3</sup>)<sup>2</sup>', 'x') + ' = 1.8 × 10<sup>−5</sup>' },
              { eqn: 'x = ' + U.frac('(1.0 × 10<sup>−3</sup>)<sup>2</sup>', '1.8 × 10<sup>−5</sup>') + ' = 0.0556 M = [' + AC + ']' },
              { eqn: 'mass ' + AC + ' = ' + U.chain('250.0 ' + U.x('mL'), U.frac('1 ' + U.x('L'), '1000 ' + U.x('mL')), U.frac('0.0556 ' + U.x('mol ' + AC), '1 ' + U.x('L')),
                U.frac('60.0 g ' + AC, '1 ' + U.x('mol ' + AC))) + ' = 0.83 g ' + AC },
              { eqn: '% dissociation = ' + U.frac('1.0 × 10<sup>−3</sup> M', '0.0556 M') + ' × 100% = 1.8%' }
            ]
          });
        }
      },
      'p22-poly': {
        tabs: [['poly', 'First proton only'], ['co2', '“H₂CO₃”']],
        load(tab) {
          if (tab === 'co2') {
            work([
              { eqn: h('CO₂(aq) + 2 H₂O(l) ⇌ HCO₃⁻(aq) + H₃O⁺(aq)') },
              { eqn: h('“H₂CO₃”(aq) + H₂O(l) ⇌ HCO₃⁻(aq) + H₃O⁺(aq)') + '&emsp;&emsp;' + Ka() + ' = 4.3 × 10<sup>−7</sup>' },
              { eqn: h('SO₂(aq) + 2 H₂O(l) ⇌ HSO₃⁻(aq) + H₃O⁺(aq)') },
              { eqn: h('“H₂SO₃”(aq) + H₂O(l) ⇌ HSO₃⁻(aq) + H₃O⁺(aq)') + '&emsp;&emsp;' + Ka() + ' = 1.5 × 10<sup>−2</sup>' }
            ], null, h('CO₂ and SO₂ in water: what are “H₂CO₃” and “H₂SO₃”?'));
            return;
          }
          const spec = { steps: [['H₃PO₄', KA.H3PO4], ['H₂PO₄⁻', KA.H2PO4], ['HPO₄²⁻', KA.HPO4]], last: 'PO₄³⁻' };
          const a = K.anim(); K.cur().anim = a;
          K.canvas(330, (g, W, H, t, dt) => { K.stepAnim(a, dt); A.ladder(g, W, H, spec, a.f); }, () => K.tap(a),
            'H₃PO₄ gives up its protons one at a time: Ka 7.5 × 10⁻³, then 6.2 × 10⁻⁸, then 2.2 × 10⁻¹³. Only the first step counts.', picW());
          K.steps([{ state: 1 }, { state: 2 }, { state: 3 }, { state: 4, eqn: h('H₃PO₄ + H₂O ⇌ H₂PO₄⁻ + H₃O⁺') + '&emsp;&emsp;' + Ka() + ' = 7.5 × 10<sup>−3</sup>' }], a);
        }
      },
      'p22-which': {
        load() {
          const T3 = n => opt(['Find [H₃O⁺] or pH', 'Find Ka', 'Find [HA]'], n);
          cards([
            ['What is [H₃O⁺] in 0.50 M HCN?', T3(0), 'We have [HA] and Ka (from the table), so we find [H₃O⁺].'],
            ['A 0.020 M solution of an acid has a pH of 3.25. What is its Ka?', T3(1), 'We have [HA] and the pH, so we find Ka.'],
            ['What concentration of HNO₂ has a pH of 2.50?', T3(2), 'We have the pH and Ka (from the table), so we find [HA].'],
            ['What mass of C₆H₅COOH is dissolved in 200.0 mL of a solution with a pH of 3.10?', T3(2), 'We have the pH and Ka, so we find [HA] first, then the mass by unit analysis.'],
            ['What is the pH of vinegar that is 0.83 M CH₃COOH?', T3(0), 'We have [HA] and Ka, so we find [H₃O⁺], then the pH.'],
            ['0.10 M lactic acid has a pH of 2.43. What is its Ka?', T3(1), 'Lactic acid is not in the table, but we have [HA] and the pH, so we can find Ka.']
          ]);
        }
      },

      // ================= Part 2.3: pH of Weak Bases (Hebden IV.15) =================
      'p23-compare': {
        load() {
          gridReveal([baseCol('0.10 M NaOH', null, 0.10, true, 'NaOH'), baseCol('0.10 M NH₃', CH.kb(KA.NH4), 0.10, false, 'NH3')], LEG_B, [
            ['Which solution has the lower pH?', opt(['0.10 M NaOH', '0.10 M NH₃', 'The same'], 1), 'Only about 1.3% of the NH₃ reacts with water, so it makes much less OH⁻: pH 11.12 against 13.00.'],
            ['About how many times more OH⁻ is in the NaOH?', opt(['about 2', 'about 75', 'about 1000'], 1), '[OH⁻] is 0.10 M in NaOH and 1.3 × 10⁻³ M in NH₃: about 75 times more.']
          ]);
        }
      },
      // Ka × Kb = Kw (Hebden IV.9): in Part 2.3, where weak base problems first need Kb (teacher, 2026-11-28)
      'p23-kakb': {
        tabs: [['derive', 'Ka × Kb = Kw'], ['table', 'Reading the table'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'derive') {
            const X = s => U.x(h(s));
            work([
              { eqn: 'NH<sub>4</sub><sup>+</sup> + H<sub>2</sub>O ⇌ NH<sub>3</sub> + H<sub>3</sub>O<sup>+</sup>&emsp;&emsp;' + Ka('NH₄⁺') + ' = ' + fr('[NH₃][H₃O⁺]', '[NH₄⁺]') },
              { eqn: 'NH<sub>3</sub> + H<sub>2</sub>O ⇌ NH<sub>4</sub><sup>+</sup> + OH<sup>−</sup>&emsp;&emsp;' + Kb('NH₃') + ' = ' + fr('[NH₄⁺][OH⁻]', '[NH₃]') },
              { eqn: Ka() + ' × ' + Kb() + ' = ' + U.frac('[' + X('NH₃') + ']' + h('[H₃O⁺]'), '[' + X('NH₄⁺') + ']') + ' × ' + U.frac('[' + X('NH₄⁺') + ']' + h('[OH⁻]'), '[' + X('NH₃') + ']') },
              { eqn: Ka() + ' × ' + Kb() + ' = ' + h('[H₃O⁺][OH⁻]') + ' = K<sub>w</sub>' },
              { eqn: Kb('NH₃') + ' = ' + U.frac('K<sub>w</sub>', Ka('NH₄⁺')) + ' = ' + U.frac(KWH, '5.6 × 10<sup>−10</sup>') + ' = 1.8 × 10<sup>−5</sup>' }
            ], null, h('NH₄⁺ and NH₃ are a conjugate pair. How are their Ka and Kb related?'));
            return;
          }
          if (tab === 'table') {
            tableSteps([
              ['H2C2O4', 'H₂C₂O₄', 'HC₂O₄⁻', '5.9 × 10⁻²'], ['H2SO3', 'H₂SO₃', 'HSO₃⁻', '1.5 × 10⁻²'], null,
              ['C6H5COOH', 'C₆H₅COOH', 'C₆H₅COO⁻', '6.5 × 10⁻⁵'], ['HC2O4', 'HC₂O₄⁻', 'C₂O₄²⁻', '6.4 × 10⁻⁵'], ['CH3COOH', 'CH₃COOH', 'CH₃COO⁻', '1.8 × 10⁻⁵']
            ], [
              { lit: [['HC2O4', 'acid']], eqn: Ka('HC₂O₄⁻') + ' = 6.4 × 10<sup>−5</sup>' },
              { lit: [['H2C2O4', 'base']], eqn: h('HC₂O₄⁻') + ' as a base: its conjugate acid is ' + h('H₂C₂O₄') },
              { lit: [['H2C2O4', 'base'], ['H2C2O4', 'ka']], eqn: Ka('H₂C₂O₄') + ' = 5.9 × 10<sup>−2</sup>' },
              { lit: [['H2C2O4', 'base'], ['H2C2O4', 'ka']], eqn: Kb('HC₂O₄⁻') + ' = ' + U.frac('K<sub>w</sub>', Ka('H₂C₂O₄')) + ' = ' + U.frac(KWH, '5.9 × 10<sup>−2</sup>') + ' = 1.7 × 10<sup>−13</sup>' }
            ]);
            return;
          }
          cards([
            ['Kb for F⁻ is…', opt(['2.9 × 10⁻¹¹', '3.5 × 10⁻⁴', '2.9 × 10³'], 0), 'F⁻ is on the right, beside HF (Ka 3.5 × 10⁻⁴). Kb = 1.00 × 10⁻¹⁴ ÷ 3.5 × 10⁻⁴ = 2.9 × 10⁻¹¹.'],
            ['Kb for CO₃²⁻ is…', opt(['1.8 × 10⁻⁴', '2.3 × 10⁻⁸', '5.6 × 10⁻¹¹'], 0), 'CO₃²⁻ is on the right beside HCO₃⁻ (Ka 5.6 × 10⁻¹¹), not H₂CO₃. Kb = 1.00 × 10⁻¹⁴ ÷ 5.6 × 10⁻¹¹ = 1.8 × 10⁻⁴.'],
            ['HNO₂ is a stronger acid than HCN. Which is the stronger base?', opt(['NO₂⁻', 'CN⁻'], 1), 'The weaker the acid, the stronger its conjugate base: Kb of CN⁻ is 2.0 × 10⁻⁵, Kb of NO₂⁻ is 2.2 × 10⁻¹¹.'],
            ['Ka × Kb for HCOOH and HCOO⁻ is…', opt(['1.00 × 10⁻¹⁴', '1', '1.8 × 10⁻⁴'], 0), 'They are a conjugate pair, so Ka × Kb = Kw.']
          ]);
        }
      },
      'p23-kb': {
        tabs: [['table', 'Kb from the table'], ['salt', 'Salts as bases'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'table') {
            tableSteps([
              ['H3BO3', 'H₃BO₃', 'H₂BO₃⁻', '7.3 × 10⁻¹⁰'], ['NH4', 'NH₄⁺', 'NH₃', '5.6 × 10⁻¹⁰'], ['HCN', 'HCN', 'CN⁻', '4.9 × 10⁻¹⁰'],
              ['C6H5OH', 'C₆H₅OH', 'C₆H₅O⁻', '1.3 × 10⁻¹⁰'], ['HCO3', 'HCO₃⁻', 'CO₃²⁻', '5.6 × 10⁻¹¹']
            ], [
              { lit: [['HCN', 'base']], eqn: h('CN⁻') + ': on the base side, beside HCN' },
              { lit: [['HCN', 'base'], ['HCN', 'ka']], eqn: Ka('HCN') + ' = 4.9 × 10<sup>−10</sup>' },
              { lit: [['HCN', 'base'], ['HCN', 'ka']], eqn: Kb('CN⁻') + ' = ' + U.frac('K<sub>w</sub>', Ka('HCN')) + ' = ' + U.frac(KWH, '4.9 × 10<sup>−10</sup>') + ' = 2.0 × 10<sup>−5</sup>' }
            ]);
            return;
          }
          if (tab === 'salt') {
            work([
              { eqn: h('NaCN(s) → Na⁺(aq) + CN⁻(aq)') },
              { eqn: h('Na⁺') + ': spectator ion' },
              { eqn: h('CN⁻(aq) + H₂O(l) ⇌ HCN(aq) + OH⁻(aq)') },
              { eqn: Kb('CN⁻') + ' = ' + fr('[HCN][OH⁻]', '[CN⁻]') + ' = 2.0 × 10<sup>−5</sup>' }
            ], null, 'NaCN dissolves in water. Which ion is the weak base?');
            return;
          }
          cards([
            ['Kb for CH₃COO⁻ is…', opt(['5.6 × 10⁻¹⁰', '1.8 × 10⁻⁵', '1.8 × 10⁹'], 0), 'CH₃COO⁻ is on the right beside CH₃COOH (Ka 1.8 × 10⁻⁵). Kb = 1.00 × 10⁻¹⁴ ÷ 1.8 × 10⁻⁵ = 5.6 × 10⁻¹⁰.'],
            ['Which is the stronger base?', opt(['F⁻', 'CN⁻'], 1), 'CN⁻ is lower on the base side: HCN is a much weaker acid than HF, so CN⁻ is the stronger base.'],
            ['In a solution of NaNO₂, the weak base is…', opt(['Na⁺', 'NO₂⁻', 'H₂O'], 1), 'Na⁺ is a spectator. NO₂⁻ is the conjugate base of HNO₂, a weak acid.']
          ]);
        }
      },
      'p23-ph': {
        tabs: [['work', 'Worked example'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['What is the pH of 0.50 M NaCH₃COO?', opt(['9.22', '4.78', '11.22'], 0), 'Kb = 5.56 × 10⁻¹⁰. x = [OH⁻] = √(0.50 × 5.56 × 10⁻¹⁰) = 1.7 × 10⁻⁵ M, so pOH = 4.78 and pH = 14.00 − 4.78 = 9.22. 4.78 is the pOH.'],
              ['What is [CH₃COOH] at equilibrium?', opt(['1.7 × 10⁻⁵ M', '0.50 M', '5.6 × 10⁻¹⁰ M'], 0), 'Each CH₃COO⁻ that reacts with water makes one CH₃COOH and one OH⁻, so [CH₃COOH] = x.']
            ], 1);
            return;
          }
          const kb = CH.kb(KA.NH4), x = Math.sqrt(kb * 0.40);
          iceWork({
            q: 'What is the pH of 0.40 M NH<sub>3</sub>?',
            sp: ['NH₃', 'H₂O', 'NH₄⁺', 'OH⁻'], rows: ICE(['0.40', '', '0', '0'], ['−x', '', '+x', '+x'], ['0.40 − x', '', 'x', 'x']),
            pic: { title: '0.40 M NH₃', sub: 'Kb = 1.79 × 10⁻⁵', f: x / 0.40, kind: 'base', ph: 'pH 11.43', legend: LEG_B, units: UNITS.NH3 },
            lines: [
              { eqn: h('NH₃ + H₂O ⇌ NH₄⁺ + OH⁻') },
              { eqn: Kb('NH₃') + ' = ' + U.frac('K<sub>w</sub>', Ka('NH₄⁺')) + ' = ' + U.frac(KWH, '5.6 × 10<sup>−10</sup>') + ' = 1.79 × 10<sup>−5</sup>' },
              rowI, rowC, rowE,
              { eqn: Kb() + ' = ' + fr('[NH₄⁺][OH⁻]', '[NH₃]') + ' = ' + U.frac('x<sup>2</sup>', '0.40 − x') + ' = 1.79 × 10<sup>−5</sup>' },
              { eqn: 'Assume 0.40 − x ≈ 0.40' },
              { eqn: 'x = √(0.40 × 1.79 × 10<sup>−5</sup>) = 2.7 × 10<sup>−3</sup> M = ' + h('[OH⁻]'), state: 1 },
              { eqn: 'pOH = −log(2.7 × 10<sup>−3</sup>) = 2.57' },
              { eqn: 'pH = 14.00 − 2.57 = 11.43' }
            ]
          });
        }
      },
      'p23-kbfind': {
        tabs: [['work', 'Worked example'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['The pOH of 0.20 M HA, a weak acid, is 11.00. To find Ka, we first find…', opt(['[H₃O⁺], from pH = 3.00', '[OH⁻], from pOH = 11.00', 'Kb, from the table'], 0),
                'HA is an acid, so its ICE table uses H₃O⁺. pH = 14.00 − 11.00 = 3.00, so [H₃O⁺] = 1.0 × 10⁻³ M.'],
              ['Then Ka for HA is…', opt(['5.0 × 10⁻⁶', '1.0 × 10⁻³', '5.0 × 10⁻²²'], 0), 'Ka = (1.0 × 10⁻³)² ÷ (0.20 − 0.0010) = 5.0 × 10⁻⁶. 5.0 × 10⁻²² comes from using the [OH⁻] by mistake.']
            ], 1);
            return;
          }
          iceWork({
            q: 'A 0.100 M solution of NaX has a pH of 10.20. What is K<sub>b</sub> for X<sup>−</sup>, and K<sub>a</sub> for HX?',
            sp: ['X⁻', 'H₂O', 'HX', 'OH⁻'],
            rows: ICE(['0.100', '', '0', '0'], ['−1.58 × 10⁻⁴', '', '+1.58 × 10⁻⁴', '+1.58 × 10⁻⁴'], ['0.0998', '', '1.58 × 10⁻⁴', '1.58 × 10⁻⁴']),
            lines: [
              { eqn: 'pOH = 14.00 − 10.20 = 3.80' },
              { eqn: h('[OH⁻]') + ' = 10<sup>−3.80</sup> = 1.58 × 10<sup>−4</sup> M' }, rowI, rowC, rowE,
              { eqn: Kb() + ' = ' + fr('[HX][OH⁻]', '[X⁻]') + ' = ' + U.frac('(1.58 × 10<sup>−4</sup>)<sup>2</sup>', '0.0998') + ' = 2.5 × 10<sup>−7</sup>' },
              { eqn: Ka('HX') + ' = ' + U.frac(KWH, '2.5 × 10<sup>−7</sup>') + ' = 4.0 × 10<sup>−8</sup>' }
            ]
          });
        }
      },
      'p23-conc': {
        tabs: [['work', 'Worked example'], ['turn', 'Your turn']],
        load(tab) {
          if (tab === 'turn') {
            cards([
              ['What mass of KNO₂ makes 250.0 mL of solution with a pH of 8.20?', opt(['2.5 g', '9.8 g', '0.25 g'], 0),
                'pOH = 5.80, so [OH⁻] = 1.6 × 10⁻⁶ M. Kb of NO₂⁻ = 2.2 × 10⁻¹¹. [NO₂⁻] = (1.6 × 10⁻⁶)² ÷ 2.2 × 10⁻¹¹ = 0.12 M. 0.2500 L × 0.12 mol per L × 85.1 g per mol = 2.5 g.']
            ], 1);
            return;
          }
          const NA = 'NaCH<sub>3</sub>COO', AC = 'CH<sub>3</sub>COO<sup>−</sup>';
          iceWork({
            q: 'What mass of NaCH<sub>3</sub>COO is needed to make 500.0 mL of solution with a pH of 9.00?',
            sp: ['CH₃COO⁻', 'H₂O', 'CH₃COOH', 'OH⁻'],
            rows: ICE(['x', '', '0', '0'], ['−1.0 × 10⁻⁵', '', '+1.0 × 10⁻⁵', '+1.0 × 10⁻⁵'], ['x − 1.0 × 10⁻⁵', '', '1.0 × 10⁻⁵', '1.0 × 10⁻⁵']),
            lines: [
              { eqn: h('NaCH₃COO(s) → Na⁺(aq) + CH₃COO⁻(aq)') },
              { eqn: 'pOH = 14.00 − 9.00 = 5.00' },
              { eqn: h('[OH⁻]') + ' = 10<sup>−5.00</sup> = 1.0 × 10<sup>−5</sup> M' },
              { eqn: Kb('CH₃COO⁻') + ' = ' + U.frac(KWH, '1.8 × 10<sup>−5</sup>') + ' = 5.56 × 10<sup>−10</sup>' },
              rowI, rowC, rowE,
              { eqn: 'Assume x − 1.0 × 10<sup>−5</sup> ≈ x' },
              { eqn: 'x = ' + U.frac('(1.0 × 10<sup>−5</sup>)<sup>2</sup>', '5.56 × 10<sup>−10</sup>') + ' = 0.18 M = [' + AC + ']' },
              { eqn: 'mass ' + NA + ' = ' + U.chain('500.0 ' + U.x('mL'), U.frac('1 ' + U.x('L'), '1000 ' + U.x('mL')), U.frac('0.18 ' + U.x('mol ' + AC), '1 ' + U.x('L')),
                U.frac('1 ' + U.x('mol ' + NA), '1 ' + U.x('mol ' + AC)), U.frac('82.0 g ' + NA, '1 ' + U.x('mol ' + NA))) + ' = 7.4 g ' + NA }
            ]
          });
        }
      }
    };
  };
})();
