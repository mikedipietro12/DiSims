/* Electrochemistry Guide stage sections (guide.html): AP Chemistry 12, Unit 5, Parts 5.1 to 5.4 on one page. Loads before
   ap-chemistry-12/acids-bases/assets/ab-guide.js, which calls window.AbGuideMore(kit) and adds these to its sections
   (the same controller as the Kinetics, Acids and Bases and Gas Chemistry Guides).
   Plan: the teacher's "Electrochem Plan" (DISCOVERY.md); brief docs/designpowers/briefs/2026-12-14-electrochemistry.md.
   Content follows Hebden Chemistry 12, Unit V; Part 5.4's ΔG°, K and Faraday work follows the teacher's AP slides.
   Pictures: EcDraw (ec-draw.js), drawn 760 wide (the stage's own width). Numbers: EcChem (ec-chem.js, the Data Booklet).
   Part 5.1 reuses five sections of the Chemistry 11H redox Guide (st-guide-6.js, loaded just before this file): the
   electrons moving, oxidation and reduction, the agents, oxidation numbers and the spot plate. It defines
   window.AbGuideMore too, so this file keeps it as G6 and calls it for those sections.
   Practice: questions and "Show the answer" only (StKit practice with show: true), our own problems in Hebden's shape. */
(function () {
  'use strict';
  const D = window.EcDraw, EC = window.EcChem;
  const q = new URLSearchParams(location.search);
  const G6 = window.AbGuideMore;   // the 11H redox Guide's sections

  window.AbGuideMore = function (K) {
    const { UI, el, top, left, right, footL } = K;
    const S = window.StKit(K);
    const { x, practice } = S;
    const six = typeof G6 === 'function' ? G6(K) : {};
    if (window.StDraw6 && window.StDraw6.znOpt) window.StDraw6.znOpt.spout = false;   // the big zinc beaker: no spout here (teacher 2026-12-14)
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    // ---------- chemistry as HTML: H₂O → H<sub>2</sub>O; {2e⁻} an electron term (yellow); [x] struck (cancels) ----------
    const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−' };
    const u2h = s => String(s).replace(/[₀-₉]+/g, m => '<sub>' + [...m].map(c => SUB.indexOf(c)).join('') + '</sub>')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, m => '<sup>' + [...m].map(c => SUP[c]).join('') + '</sup>');
    const eq = s => u2h(s).replace(/\[(.*?)\]/g, (m, t) => x(t)).replace(/\{(.*?)\}/g, '<span class="st-e">$1</span>');
    const tag = (t, kind) => '<span class="ec-tag' + (kind ? ' is-' + kind : '') + '">' + t + '</span> ';

    // ---------- a picture on the stage (760 wide, the stage's own width) ----------
    function pic(h, draw, aria, onTap, host) {
      const c = K.canvas(h, draw, onTap ? e => onTap(c.at(e), e) : null, aria, null, host);
      c.at = e => { const r = c.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * K.W, (e.clientY - r.top) / r.height * h]; };
      return c;
    }
    // a picture driven by Next step (the newest line that names a state); draw(g, W, H, f, t, dt)
    function stepPic(h, draw, aria, lines, o) {
      const a = K.anim(); K.cur().anim = a;
      pic(h, (g, W, H, t, dt) => { K.stepAnim(a, dt); draw(g, W, H, a.f, t, dt); }, aria);
      if (lines) K.steps(lines, a, Object.assign({ reserve: true }, o));
      return a;
    }
    // a run the students start: "Start" on the picture, then "Run again" under it. u = seconds since Start, or null.
    // ?run in the address starts every run at once (screenshots, dev checks). Same as the Kinetics Guide's runner.
    function runner(label) {
      const run = { t0: q.has('run') ? 0 : null, last: 0, on: null };
      const b = el('button', 'btn primary ec-start', run.t0 == null ? (label || 'Start') : 'Run again'); b.type = 'button';
      b.setAttribute('data-keep', 'skip');
      run.start = () => {
        run.t0 = run.last; b.textContent = 'Run again'; b.hidden = false;
        if (run.on) { const f = document.activeElement === run.on; run.on.remove(); run.on = null; if (f) b.focus(); }
      };
      b.addEventListener('click', run.start);
      footL.appendChild(b);
      run.u = t => { run.last = t; return run.t0 == null ? null : t - run.t0; };
      run.btn = b;
      run.place = (c, px, py) => {
        if (run.t0 != null) return;
        const cv = c.cv, wrap = cv.parentNode, on = el('button', 'btn primary ec-start ec-start-on', label || 'Start');
        on.type = 'button'; on.setAttribute('data-keep', 'skip'); on.addEventListener('click', run.start);
        wrap.classList.add('ec-has-start'); wrap.appendChild(on); run.on = on; b.hidden = true;
        const put = () => {
          if (!on.isConnected) { ro.disconnect(); return; }
          const cr = cv.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
          on.style.left = (cr.left - wr.left + px / K.W * cr.width) + 'px';
          on.style.top = (cr.top - wr.top + py / c.h * cr.height) + 'px';
        };
        const ro = new ResizeObserver(put); ro.observe(cv); put();
      };
      K.cur().run = run;   // dev: dev/guide-test.js
      return run;
    }
    // the given, large and centred in the top strip
    const given = (s, cls) => { const d = el('div', 'ec-rxn' + (cls ? ' ' + cls : ''), eq(s)); top.appendChild(d); return d; };
    // a row of choices (the cell builder, Will it react?): one pressed at a time
    function chips(host, label, items, cur, onPick) {
      const row = el('div', 'ec-chips'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', label);
      row.appendChild(el('span', 'ec-chips-lab', label));
      const btns = items.map(([k, t]) => {
        const b = el('button', 'ec-chip', eq(t)); b.type = 'button'; b.setAttribute('data-keep', 'skip');
        b.setAttribute('aria-pressed', String(k === cur));
        b.addEventListener('click', () => { btns.forEach(x2 => x2.setAttribute('aria-pressed', String(x2 === b))); onPick(k); });
        row.appendChild(b); return b;
      });
      host.appendChild(row);
      return { set: k => btns.forEach((b, i) => b.setAttribute('aria-pressed', String(items[i][0] === k))) };
    }
    // the short table with any lit row that is not on it added in its place
    const rowsFor = extra => EC.TABLE.filter(r => EC.SHORT.indexOf(r) >= 0 || (extra || []).indexOf(r) >= 0);

    // ===================== Part 5.1 =====================
    // Will it react? (pick two species): what each pick puts in the mixture
    const PICK = EC.PICK, pickOf = k => PICK.find(p => p[0] === k)[1];
    const onlyOx = sp => sp.every(f => EC.TABLE.some(r => r.ox.indexOf(f) >= 0) && !EC.TABLE.some(r => !r.neutral && r.red.indexOf(f) >= 0) || f === 'H⁺');
    const onlyRed = sp => sp.every(f => EC.TABLE.some(r => !r.neutral && r.red.indexOf(f) >= 0) && !EC.TABLE.some(r => r.ox.indexOf(f) >= 0 && f !== 'H⁺'));
    function reactSection() {
      const st = { a: q.get('a') || 'Cu²⁺', b: q.get('b') || 'Zn' };
      const box = el('div', 'ec-picks'); top.appendChild(box);
      const sel = (lab, k) => {
        const l = el('label', 'ec-sel'), s = el('select'); s.setAttribute('data-keep', 'skip');
        PICK.forEach(([t]) => { const o = el('option', '', t); o.value = t; s.appendChild(o); });
        s.value = st[k]; s.addEventListener('change', () => { st[k] = s.value; show(); });
        l.append(el('span', 'ec-sel-lab', lab), s); box.appendChild(l); return s;
      };
      sel('Mix', 'a'); box.appendChild(el('span', 'ec-sel-plus', '+')); sel('with', 'b');
      const out = el('div', 'ec-result'); out.setAttribute('aria-live', 'polite'); right.appendChild(out);
      let res = null;
      function show() {
        const A = pickOf(st.a), B = pickOf(st.b);
        res = EC.predict(A, B);
        if (!res.possible) {
          const why = st.a === st.b ? 'the same species twice' : onlyOx(A) && onlyOx(B) ? 'both are oxidizing agents' : onlyRed(A) && onlyRed(B) ? 'both are reducing agents' : 'nothing here can be both reduced and oxidized';
          out.className = 'ec-result is-no'; out.innerHTML = '<b>No reaction:</b> ' + why;
        } else if (!res.spont) {
          out.className = 'ec-result is-no'; out.innerHTML = '<b>Not spontaneous:</b> the oxidizing agent is below the reducing agent';
        } else {
          out.className = 'ec-result is-yes'; out.innerHTML = '<b>Spontaneous:</b> ' + eq(EC.eqStr(res.eq));
        }
        K.cur().react = res;   // dev
      }
      show();
      pic(470, (g, W, H) => {
        const hl = res && res.possible ? { red: res.red, ox: res.ox } : {};
        D.tableScene(g, W, H, hl, { rows: undefined, gapE: false, list: rowsFor(res && res.possible ? [res.red, res.ox] : []) });
      }, 'The table of standard reduction potentials. The reduction that can happen is boxed in teal, and the oxidation in orange; if the reduction is above the oxidation, the reaction is spontaneous.');
    }

    // ===================== Part 5.2 =====================
    const ZN_CU = { a: 'Zn', c: 'Cu' };
    const ZOOM = {
      a: { side: 'a', el: 'Zn', ion: 'Zn²⁺', anion: 'NO₃⁻', key: 'Zn', col: null },
      c: { side: 'c', el: 'Cu', ion: 'Cu²⁺', anion: 'NO₃⁻', key: 'Cu', col: '#2f7fd8' }
    };
    // a cell's E°cell worked out: E°cell = E°red − E°ox
    const ecellLine = (red, ox) => 'E°cell = E°red − E°ox = (' + EC.volts(red.E, true) + ') − (' + EC.volts(ox.E, true) + ') = <b>' + EC.volts(EC.ecell(red, ox), true) + '</b>';
    const ECELL = {
      zn: ['Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)', EC.CELLS.Cu.row, EC.CELLS.Zn.row],
      al: ['Al(s) + 3 Ag⁺(aq) → Al³⁺(aq) + 3 Ag(s)', EC.CELLS.Ag.row, EC.CELLS.Al.row],
      fe: ['Ni(s) + Fe²⁺(aq) → ?', EC.CELLS.Fe.row, EC.CELLS.Ni.row]
    };
    const NAMES = EC.CELL_KEYS.map(k => [k, k === 'H' ? 'H₂' : k]);
    // two half-cells picked: 1 in the left beaker, 2 in the right. The cell always runs the spontaneous way, so which one is
    // the anode and which the cathode follows from the picks (teacher, 2026-12-14: no anode / cathode pickers, no backwards cells)
    function buildCell(o) {
      const st = { h1: q.get('h1') || (o && o.h1) || 'Zn', h2: q.get('h2') || (o && o.h2) || 'Cu' };
      const box = el('div', 'ec-build'); top.appendChild(box);
      chips(box, 'Half-cell 1', NAMES, st.h1, k => { st.h1 = k; show(); });
      chips(box, 'Half-cell 2', NAMES, st.h2, k => { st.h2 = k; show(); });
      const out = el('div', 'ec-result'); out.setAttribute('aria-live', 'polite'); right.appendChild(out);
      let cell = null, swap = false;
      function show() {
        const fwd = EC.cell(st.h1, st.h2);
        swap = !fwd.runs;                                  // half-cell 2 is the anode
        cell = swap ? EC.cell(st.h2, st.h1) : fwd;
        if (st.h1 === st.h2) { out.className = 'ec-result is-no'; out.innerHTML = 'Pick two different half-cells.'; }
        else { out.className = 'ec-result is-yes'; out.innerHTML = ecellLine(cell.C.row, cell.A.row); }
        K.cur().cell = cell; K.cur().swap = swap;   // dev
      }
      show();
      pic(440, (g, W, H, t) => {
        const same = st.h1 === st.h2;
        D.cellScene(g, W, H, { a: cell.a, c: cell.c, swap, run: !same, k: same ? 0 : 0.3, reading: same ? '0.00 V' : EC.volts(cell.E), names: !same }, t);
      }, 'An electrochemical cell built from the two half-cells picked: half-cell 1 on the left, half-cell 2 on the right. The one higher on the table is the cathode and the other the anode, each named under its beaker with its balanced half-reaction. Electrons move through the wire from the anode to the cathode and ions move through the salt bridge; the voltmeter shows E°cell.');
    }

    // ===================== Part 5.3 =====================
    const nc = D.noConc;
    const list = sp => sp.join(', ');
    // Which reaction goes first? Our own mixtures, in the shape of Hebden V.10's
    const PREFER = {
      ag: { given: 'Zn(s) in a solution of AgNO₃ and Cu(NO₃)₂', sp: ['Zn', 'Ag⁺', 'Cu²⁺', 'NO₃⁻', 'H₂O'] },
      mg: { given: 'Mg(s) and Fe(s) powders in CuSO₄(aq)', sp: ['Mg', 'Fe', 'Cu²⁺', 'SO₄²⁻', 'H₂O'] },
      cl: { given: 'Cl₂(g) bubbled into a solution of NaBr and NaI', sp: ['Cl₂', 'Na⁺', 'Br⁻', 'I⁻', 'H₂O'] }
    };
    // the electrolysis examples: the species present, and the cell as it looks in the lab
    const ELY = {
      molten: { sp: ['Na⁺', 'Cl⁻'], cell: { vessel: 'crucible', sol: 'NaCl(l)', cat: { el: 'C', label: 'C(s)' }, an: { el: 'C', label: 'C(s)' }, ions: ['Na⁺', 'Cl⁻'], cp: 'Na', ap: 'Cl2', reading: '5.00 V' } },
      ki: { sp: ['K⁺', 'I⁻', 'H₂O'], cell: { sol: '1.0 M KI(aq) + phenolphthalein', cat: { el: 'C', label: 'C(s)' }, an: { el: 'C', label: 'C(s)' }, ions: ['K⁺', 'I⁻'], cp: 'H2', ap: 'I2', pheno: true, reading: '1.50 V' } },
      nacl: { sp: ['Na⁺', 'Cl⁻', 'H₂O'], cell: { sol: '1.0 M NaCl(aq) + phenolphthalein', cat: { el: 'C', label: 'C(s)' }, an: { el: 'C', label: 'C(s)' }, ions: ['Na⁺', 'Cl⁻'], cp: 'H2', ap: 'Cl2', pheno: true, reading: '2.50 V' } },
      plate: { sp: ['Cu²⁺', 'SO₄²⁻', 'H₂O', 'Cu'], cell: { sol: '1.0 M CuSO₄(aq)', liq: { col: '#2f7fd8', a: 0.5 }, cat: { key: true, label: 'key' }, an: { el: 'Cu', label: 'Cu(s)' }, ions: ['Cu²⁺', 'SO₄²⁻'], cp: 'Cu', ap: 'Cu', reading: '0.50 V' } }
    };
    const elyOf = k => EC.electro(ELY[k].sp);
    // the working under a ladder or a cell: cathode, anode, overall, E°cell, the least voltage
    // signs: the electrode's charge after its name, Cathode (−) and Anode (+), on the first two electrolysis examples
    // (molten NaCl and KI: teacher, 2026-12-15)
    function elyLines(L, st, signs) {
      const out = [
        { state: st, eqn: tag(signs ? 'Cathode (−)' : 'Cathode', 'red') + eq(nc(EC.halfStr(L.red, 'red'))) + ' &nbsp; E° = ' + EC.volts(L.red.E, true) },
        { state: st, eqn: tag(signs ? 'Anode (+)' : 'Anode', 'ox') + eq(nc(EC.halfStr(L.ox, 'ox'))) + ' &nbsp; E° = ' + EC.volts(L.ox.E, true) }
      ];
      if (L.red !== L.ox) out.push({ state: st, eqn: tag('Overall') + eq(nc(EC.eqStr(L.eq))) });
      out.push({ state: st, eqn: ecellLine(L.red, L.ox) });
      out.push({ state: st, eqn: L.E < 0 ? 'The power supply has to give at least <b>' + EC.volts(-L.E) + '</b>.' : 'The same half-reaction runs both ways: only a small voltage is needed.' });
      return out;
    }
    // every possible half-reaction for one solution, stepped
    function ladder(k) {
      const L = elyOf(k), names = (rs, dir) => list(rs.map(r => EC.isWater(r) ? 'H₂O' : dir === 'red' ? r.ox[0] : r.red[0]));
      given('Species present: ' + list(ELY[k].sp));
      const pairs = []; L.oxs.forEach(o => L.reds.forEach(r => pairs.push(Math.round((o.E - r.E) * 100) / 100))); pairs.sort((a, b) => a - b);
      const lines = [
        { state: 1, eqn: tag('Reduction', 'red') + 'what could be reduced: ' + eq(names(L.reds, 'red')) },
        { state: 2, eqn: tag('Oxidation', 'ox') + 'what could be oxidized: ' + eq(names(L.oxs, 'ox')) },
        { state: 3, eqn: tag('Voltage') + 'needed for each pair: ' + pairs.map(v => EC.fix(v, 2) + ' V').join(', ') }
      ];
      if (L.exc) lines.push({ state: 4, eqn: tag('Least voltage') + 'H₂O at both electrodes, ' + EC.fix(pairs[0], 2) + ' V. <b>But Cl⁻ and Br⁻ are the exception:</b>' });
      lines.push(...elyLines(L, L.exc ? 5 : 4, k === 'ki'));
      const steps = lines.map(l => ({ state: l.state, eqn: l.eqn }));
      // a cut-down table: from one row above the highest half-reaction that could happen to one row below the lowest
      const rel = L.reds.concat(L.oxs), all = rowsFor(rel), at = all.map((r, i) => rel.indexOf(r) >= 0 ? i : -1).filter(i => i >= 0);
      const rows = all.slice(Math.max(0, Math.min(...at) - 1), Math.max(...at) + 2);
      // split, as molten NaCl (teacher, 2026-12-15): in presentation view every working line stays, down the right, so the
      // half-reactions and the overall equation are read together
      K.grid.classList.add('is-side');
      stepPic(500, (g, W, H, f) => D.ladderScene(g, W, H, L, f, rows), 'Part of the table of standard reduction potentials, from ' + rows[0].l + ' down to ' + rows[rows.length - 1].l + '. Next step marks each species in ' + list(ELY[k].sp) + ' that could be reduced (teal, on the left), then each that could be oxidized (orange, on the right). Then the table fades and those half-reactions are listed on their own, each as it would run, at its E°: the oxidations and the reductions, with a bracket for every pair showing the voltage it needs. Then the pair that needs the least voltage lights up: that is the reaction that happens.' + (L.exc ? ' Then the overpotential effect: the Cl⁻ oxidation drops from +1.36 V to just under the water oxidation, so Cl⁻ is oxidized at the anode instead of water, and its pair with the water reduction (1.77 V) lights up.' : ''), steps, { stack: true, reserve: false });
      K.cur().ladderRows = rows;   // dev
      K.cur().ely = L;   // dev
    }
    // the cell, turned on with a button; tap a side of the beaker to look at that electrode up close (KI only)
    function elyCell(k, zoom) {
      const spec = Object.assign({}, ELY[k].cell), run = runner('Turn on');
      const st = { view: q.get('zoom') || 'cell', z: null };
      let bs = [];
      const set = v => { st.view = v; st.z = v === 'cell' ? null : { side: v }; bs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); };
      if (zoom) {
        bs = [['cell', 'The whole cell'], ['c', 'Up close: the cathode'], ['a', 'Up close: the anode']].map(([v, t]) => {
          const b = el('button', 'btn btn-sm ec-view', t); b.type = 'button'; b.dataset.v = v; b.setAttribute('data-keep', 'skip');
          b.addEventListener('click', () => set(v)); footL.appendChild(b); return b;
        });
        set(st.view);
      }
      pic(440, (g, W, H, t, dt) => {
        if (st.view !== 'cell') { D.elyZoomScene(g, W, H, st.z, t, dt); return; }
        spec.u = run.u(t); D.elyScene(g, W, H, spec, t);
      }, ELY_ARIA[k], zoom ? at => set(st.view !== 'cell' ? 'cell' : at[0] < K.W / 2 ? 'c' : 'a') : null);
      K.cur().zoom = st;
    }
    const ELY_ARIA = {
      molten: 'Molten sodium chloride in a crucible, heated from below, with two carbon electrodes joined to a DC power supply. Before it is turned on, Na⁺ and Cl⁻ ions move freely through the melt. Once it is on, electrons move from the anode on the right, through the power supply, to the cathode on the left. Na⁺ ions move toward the cathode; when one touches it, an electron comes down the carbon and moves onto it, and it becomes a Na atom. The Na atoms collect around the carbon on both sides, from the top of the melt down; once the carbon is covered, Na⁺ ions gain their electrons where they touch the sodium already there. Cl⁻ ions move toward the anode; when one touches it, its electron moves into the carbon and up to the wire, and two Cl atoms join as Cl₂, which rises out of the melt as a gas.',
      ki: 'Potassium iodide solution with phenolphthalein, two carbon electrodes and a DC power supply. Once it is turned on, bubbles of hydrogen form at the cathode on the left and the solution around it turns pink; the solution around the anode on the right turns yellow-brown with iodine. K⁺ ions move toward the cathode and I⁻ ions toward the anode. Click a side of the beaker to look at that electrode up close.',
      nacl: 'Sodium chloride solution with phenolphthalein, two carbon electrodes and a DC power supply. Once it is turned on, bubbles of hydrogen form at the cathode and the solution around it turns pink; bubbles of pale green chlorine gas form at the anode.',
      plate: 'A brass key hangs in copper(II) sulphate as the cathode, with a copper strip as the anode, joined to a DC power supply. Once it is turned on, Cu²⁺ ions move to the key and a copper coat grows on it; the copper anode slowly gets thinner, and the blue of the solution stays the same.'
    };

    // ---------- practice sets ----------
    const PRAC_51 = [
      { lead: 'Use the table. Is each reaction spontaneous? If it is, write the balanced net ionic equation.' },
      { q: 'Cl₂(g) is bubbled into a solution of KI.', work: [eq('Cl₂ is above I⁻ on the table: <b>spontaneous</b>.'), eq('<b>Cl₂ + 2 I⁻ → 2 Cl⁻ + I₂</b>')] },
      { q: 'A piece of silver is placed in Pb(NO₃)₂(aq).', work: [eq('Pb²⁺ is below Ag: <b>not spontaneous</b>. No reaction.')] },
      { q: 'Fe³⁺(aq) is mixed with Sn²⁺(aq).', work: [eq('Fe³⁺ is above Sn²⁺ (on the right side, beside Sn⁴⁺): <b>spontaneous</b>.'), eq('<b>2 Fe³⁺ + Sn²⁺ → 2 Fe²⁺ + Sn⁴⁺</b>')] },
      { q: 'A strip of nickel is placed in Zn(NO₃)₂(aq).', work: [eq('Zn²⁺ is below Ni: <b>not spontaneous</b>. No reaction.')] },
      { q: 'Which is the strongest oxidizing agent: Ag⁺, Cu²⁺, Fe³⁺ or Zn²⁺?', work: [eq('<b>Ag⁺</b>: highest on the left side of the table (+0.80 V).')] },
      { q: 'Which is the strongest reducing agent: Cu, Pb, Fe or Zn?', work: [eq('<b>Zn</b>: lowest on the right side of the table.')] },
      { q: 'What is the oxidation number of Cr in Cr₂O₇²⁻, of Mn in MnO₄⁻, and of S in S₂O₃²⁻?', work: [eq('Cr₂O₇²⁻: 2 Cr + 7(−2) = −2, so Cr = <b>+6</b>'), eq('MnO₄⁻: Mn + 4(−2) = −1, so Mn = <b>+7</b>'), eq('S₂O₃²⁻: 2 S + 3(−2) = −2, so S = <b>+2</b>')] },
      { q: 'Is Cu⁺ stable in solution, or does it react with itself (2 Cu⁺ → Cu + Cu²⁺)?', work: [eq('Reduction: Cu⁺ + e⁻ → Cu (+0.52 V). Oxidation: Cu⁺ → Cu²⁺ + e⁻ (the row at +0.15 V).'), eq('The reduction is above the oxidation: <b>spontaneous</b>. Cu⁺ reacts with itself.')] }
    ];
    const PRAC_52 = [
      { lead: 'A cell is made from Ni in Ni(NO₃)₂(aq) and Ag in AgNO₃(aq), with a KNO₃ salt bridge.' },
      { q: 'Which electrode is the anode? Write the half-reaction at each electrode.', work: [eq('Anode (oxidation): <b>Ni → Ni²⁺ + 2e⁻</b>'), eq('Cathode (reduction): <b>Ag⁺ + e⁻ → Ag</b>')] },
      { q: 'What is E°cell?', work: [eq('E°cell = E°red − E°ox = (+0.80 V) − (−0.26 V) = <b>+1.06 V</b>')] },
      { q: 'Which way do electrons move in the wire? Which way do the NO₃⁻ ions move in the salt bridge?', work: [eq('Electrons: <b>from Ni to Ag</b>.'), eq('NO₃⁻: <b>toward the Ni half-cell</b> (the anode).')] },
      { q: 'Which electrode gains mass, and which loses mass?', work: [eq('Ag gains mass (Ag⁺ plates out as Ag). Ni loses mass (Ni goes into solution as Ni²⁺).')] },
      { q: 'Find E°cell for a cell made of Mg | Mg²⁺ and Cu | Cu²⁺.', work: [eq('Mg is the anode: E°cell = (+0.34 V) − (−2.37 V) = <b>+2.71 V</b>')] },
      { q: 'Find E°cell for a cell made of Pb | Pb²⁺ and Zn | Zn²⁺. Which is the cathode?', work: [eq('Pb²⁺ is higher, so <b>Pb is the cathode</b>.'), eq('E°cell = (−0.13 V) − (−0.76 V) = <b>+0.63 V</b>')] },
      { q: 'A hydrogen half-cell is joined to a Ag | Ag⁺ half-cell. What is E°cell, and which is the anode?', work: [eq('H₂ is oxidized: the <b>hydrogen half-cell is the anode</b>.'), eq('E°cell = (+0.80 V) − (0.00 V) = <b>+0.80 V</b>')] },
      { q: 'A cell has a copper anode and E°cell = +0.46 V. Which half-cell could be the cathode?', work: [eq('E°red = E°cell + E°ox = 0.46 V + 0.34 V = 0.80 V: <b>Ag⁺ + e⁻ → Ag</b>')] },
      { q: 'The salt bridge is taken out of a working cell. What happens to the voltage, and why?', work: [eq('It drops to <b>0 V</b>. Ions can no longer move between the half-cells, so charge builds up and the electrons stop.')] },
      { q: 'The zinc electrode in a Zn | Cu cell is swapped for one twice as large. What is the new voltage?', work: [eq('<b>Still 1.10 V.</b> The size of an electrode does not change the voltage.')] },
      { q: 'What is the voltage of a cell once its reaction reaches equilibrium?', work: [eq('<b>0 V.</b> The cell is “dead”.')] },
      { lead: 'Which reaction happens first? Write the overall equation.' },
      { q: 'A strip of nickel and a strip of zinc are placed in a solution of AgNO₃ and Pb(NO₃)₂.', work: [eq('Species: Ni, Zn, Ag⁺, Pb²⁺, NO₃⁻, H₂O'), eq('Highest reduction: Ag⁺ + e⁻ → Ag. Lowest oxidation: Zn → Zn²⁺ + 2e⁻'), eq('<b>Zn + 2 Ag⁺ → Zn²⁺ + 2 Ag</b>')] },
      { q: 'Cl₂(aq) is added to a solution of FeBr₂.', work: [eq('Species: Cl₂, Fe²⁺, Br⁻, H₂O'), eq('Highest reduction: Cl₂ + 2e⁻ → 2 Cl⁻'), eq('Lowest oxidation: Fe²⁺ → Fe³⁺ + e⁻ (0.77 V, below Br⁻ at 1.09 V)'), eq('<b>Cl₂ + 2 Fe²⁺ → 2 Cl⁻ + 2 Fe³⁺</b>')] }
    ];

    const PRAC_53 = [
      { lead: 'For each electrolysis, give the half-reaction at each electrode, the overall equation and the minimum voltage.' },
      { q: 'Molten MgCl₂, with carbon electrodes.', work: [eq('Cathode: Mg²⁺ + 2e⁻ → Mg. Anode: 2 Cl⁻ → Cl₂ + 2e⁻'), eq('<b>Mg²⁺ + 2 Cl⁻ → Mg + Cl₂</b>'), eq('E°cell = (−2.37 V) − (+1.36 V) = −3.73 V: at least <b>3.73 V</b>')] },
      { q: '1.0 M AgNO₃(aq), with inert electrodes.', work: [eq('Cathode: Ag⁺ + e⁻ → Ag'), eq('Anode: H₂O → ½ O₂ + 2 H⁺ + 2e⁻ (NO₃⁻ can’t be oxidized in a neutral solution)'), eq('<b>2 Ag⁺ + H₂O → 2 Ag + ½ O₂ + 2 H⁺</b>'), eq('E°cell = (+0.80 V) − (+0.82 V) = −0.02 V: at least <b>0.02 V</b>')] },
      { q: '1.0 M CuCl₂(aq), with inert electrodes.', work: [eq('Cathode: Cu²⁺ + 2e⁻ → Cu'), eq('Anode: 2 Cl⁻ → Cl₂ + 2e⁻ (the exception: Cl₂, not O₂)'), eq('<b>Cu²⁺ + 2 Cl⁻ → Cu + Cl₂</b>'), eq('E°cell = (+0.34 V) − (+1.36 V) = −1.02 V: at least <b>1.02 V</b>')] },
      { q: '1.0 M MgBr₂(aq), with inert electrodes.', work: [eq('Cathode: 2 H₂O + 2e⁻ → H₂ + 2 OH⁻ (water is above Mg²⁺)'), eq('Anode: 2 Br⁻ → Br₂ + 2e⁻ (the exception: Br₂, not O₂)'), eq('<b>2 H₂O + 2 Br⁻ → H₂ + 2 OH⁻ + Br₂</b>'), eq('E°cell = (−0.41 V) − (+1.09 V) = −1.50 V: at least <b>1.50 V</b>')] },
      { q: 'Phenolphthalein is added to Na₂SO₄(aq) before it is electrolyzed. Near which electrode does the solution turn pink? Why?', work: [eq('At the <b>cathode</b>. Water is reduced there (Na⁺ is below water on the table), and that makes OH⁻.')] },
      { q: 'Why can’t we make magnesium metal by electrolyzing MgSO₄(aq)?', work: [eq('Water is above Mg²⁺ on the table, so <b>water is reduced instead</b>: H₂ forms at the cathode, not Mg.'), eq('To make Mg, we electrolyze molten MgCl₂, where there is no water.')] },
      { lead: 'Electroplating' },
      { q: 'Design a cell to plate silver onto a brass ring. Name the cathode, the anode and the solution, and say which way the electrons and the ions move.', work: [eq('Cathode: <b>the ring</b>. Ag⁺ + e⁻ → Ag'), eq('Anode: <b>a strip of silver</b>. Ag → Ag⁺ + e⁻'), eq('Solution: <b>AgNO₃(aq)</b> (nitrates are always soluble)'), eq('Electrons: from the silver, through the power supply, to the ring. Ag⁺ moves toward the ring, NO₃⁻ toward the silver.')] },
      { q: 'While a key is plated with copper, why does the blue colour of the CuSO₄ solution stay the same?', work: [eq('The copper anode is oxidized to Cu²⁺ as fast as Cu²⁺ is reduced onto the key, so <b>[Cu²⁺] stays the same</b>.')] }
    ];

    // ===================== the sections =====================
    const sixLoad = (id, tab) => { if (six[id]) six[id].load(tab); };
    const AGENT_EX = [['cl', 'Cl₂ + Br⁻'], ['zn', 'Zn + Cu²⁺'], ['ag', 'Cu + Ag⁺'], ['mg', 'Mg + H⁺'], ['fe', 'Fe³⁺ + Sn²⁺']];   // the agents tab's examples (st-guide-6.js AGENTS)
    return {
      // ===== Part 5.1 =====
      'p51-copper': { load() {
        given('Cu(s) + HCl(aq) · Cu(s) + HNO₃(aq)');
        const run = runner('Start');
        pic(350, (g, W, H, t) => D.acidScene(g, W, H, run.u(t)), 'Two beakers, each with a copper strip: one in hydrochloric acid, one in nitric acid. Once started, nothing happens in the HCl. In the HNO₃, bubbles form on the copper, brown gas rises above it and the solution turns blue-green as the copper dissolves.');
      } },
      'p51-redox': {
        tabs: [['electrons', 'Electrons move'], ['leo', 'Oxidation and reduction'], ['agents', 'Oxidizing and reducing agents']],
        load(tab) {
          if (tab !== 'agents') { sixLoad({ electrons: 'p23-electrons', leo: 'p23-leo' }[tab]); return; }
          // a few examples to pick from: each rebuilds the equation and its Next step
          const show = k => { left.innerHTML = ''; right.innerHTML = ''; K.footR.innerHTML = ''; sixLoad('p23-agents', k); };
          const first = q.get('ex') || 'cl';
          chips(top, 'Example', AGENT_EX, first, show);
          show(first);
        }
      },
      'p51-onum': {
        tabs: [['rules', 'The rules'], ['cr2o7', 'Cr₂O₇²⁻'], ['ch4', 'CH₄ + O₂']],
        load(tab) { if (tab === 'ch4') sixLoad('p23-onum-use', 'ch4'); else sixLoad('p23-onum', tab); }
      },
      'p51-table': {
        tabs: [['plate', 'Our spot plate'], ['table', 'The table']],
        load(tab) {
          if (tab === 'plate') { sixLoad('p23-rank', 'plate'); return; }
          stepPic(470, (g, W, H, f) => D.growTable(g, W, H, f), 'Our five ions from the spot plate, Ag⁺, Cu²⁺, Pb²⁺, Zn²⁺ and Mg²⁺, in the order we ranked them. Next step moves them into the table of standard reduction potentials, with the other half-reactions filling in around them; then the E° values; then arrows: stronger oxidizing agents toward the top left, stronger reducing agents toward the bottom right; then Fe²⁺ and Sn²⁺ circled on both sides.',
            [{ state: 1 }, { state: 2 }, { state: 3 }, { state: 4 }]);
        }
      },
      'p51-react': { load() { reactSection(); } },
      'p51-back': {
        tabs: [['hcl', 'Cu + HCl'], ['hno3', 'Cu + HNO₃']],
        load(tab) {
          const res = EC.predict(['Cu'], tab === 'hcl' ? ['H⁺', 'Cl⁻'] : ['NO₃⁻', 'H⁺']);
          given(tab === 'hcl' ? 'Cu(s) + H⁺(aq) → no reaction' : EC.eqStr(res.eq));
          pic(470, (g, W, H) => D.tableScene(g, W, H, { red: res.red, ox: res.ox }, { gapE: false, list: rowsFor([res.red, res.ox]) }),
            tab === 'hcl' ? 'The table with H⁺ boxed for reduction and Cu boxed for oxidation. H⁺ is below Cu, so copper does not react with H⁺.'
              : 'The table with NO₃⁻ and H⁺ boxed for reduction and Cu boxed for oxidation. NO₃⁻ in acid is above Cu, so copper dissolves in nitric acid.');
          K.cur().react = res;
        }
      },
      'p51-prac': { load() { practice(PRAC_51, { show: true }); } },

      // ===== Part 5.2 =====
      'p52-split': { load() {
        given('Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)');
        stepPic(440, (g, W, H, f, t) => D.splitScene(g, W, H, f, t), 'Zinc in copper(II) sulphate in one beaker: copper coats the zinc and the solution warms up, but no current can be used. Next step: the zinc and the copper(II) solution in two beakers, joined by a wire through a voltmeter: 0.00 V. Next step: a salt bridge joins the two solutions and the meter reads 1.10 V; electrons move through the wire.',
          [{ state: 1 }, { state: 2 }]);
      } },
      'p52-parts': { load() {
        // Next step names the electrodes, then turns the cell on (no question cards on teaching sections: teacher 2026-12-14)
        stepPic(440, (g, W, H, f, t) => D.cellScene(g, W, H, Object.assign({ run: f >= 1.99, k: f >= 1.99 ? 0.3 : 0, reading: '1.10 V', names: f >= 0.99 }, ZN_CU), t),
          'A zinc strip in zinc nitrate and a copper strip in copper(II) nitrate, joined by a wire through a voltmeter reading 1.10 V and by a KNO₃ salt bridge. Next step names the electrodes: Zn is the anode (oxidation) and Cu the cathode (reduction), each with its half-reaction. Next step turns the cell on: electrons move through the wire from Zn to Cu; K⁺ moves through the salt bridge toward the copper and NO₃⁻ toward the zinc.',
          [{ state: 1 }, { state: 2 }]);
      } },
      'p52-zoom': { load() {
        const st = { view: q.get('zoom') || 'cell', z: null };
        const set = v => { st.view = v; st.z = v === 'cell' ? null : Object.assign({}, ZOOM[v]); bs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); };
        const bs = [['cell', 'The whole cell'], ['a', 'Up close: the anode'], ['c', 'Up close: the cathode']].map(([v, t]) => {
          const b = el('button', 'btn btn-sm ec-view', t); b.type = 'button'; b.dataset.v = v; b.setAttribute('data-keep', 'skip');
          b.addEventListener('click', () => set(v)); footL.appendChild(b); return b;
        });
        set(st.view);
        pic(440, (g, W, H, t, dt) => {
          if (st.view === 'cell') D.cellScene(g, W, H, Object.assign({ run: true, k: 0.35, reading: '1.10 V', ring: null }, ZN_CU), t);
          else D.zoomScene(g, W, H, st.z, t, dt);
        }, 'The zinc and copper cell. Click a beaker to look at its electrode up close. At the anode, a Zn atom on the surface loses two electrons, which move up into the wire, and leaves as a Zn²⁺ ion. At the cathode, electrons from the wire sit on the outside of the copper; a Cu²⁺ ion moves in until it touches the surface, two of those electrons move onto it, and it becomes a Cu atom in the metal. Click again to go back.',
        at => set(st.view !== 'cell' ? 'cell' : at[0] < K.W / 2 ? 'a' : 'c'));
        K.cur().zoom = st;
      } },
      'p52-she': {
        tabs: [['zn', 'Zn and the hydrogen half-cell'], ['cu', 'Cu and the hydrogen half-cell']],
        load(tab) {
          // the hydrogen half-cell stays in the right beaker; only the half-cell on the left changes, and with it the electrons' direction
          const zn = tab === 'zn', spec = zn ? { a: 'Zn', c: 'H', reading: '0.76 V' } : { a: 'H', c: 'Cu', swap: true, reading: '0.34 V' };
          given(zn ? 'Zn(s) + 2 H⁺(aq) → Zn²⁺(aq) + H₂(g)' : 'H₂(g) + Cu²⁺(aq) → 2 H⁺(aq) + Cu(s)');
          pic(440, (g, W, H, t) => D.cellScene(g, W, H, Object.assign({ run: true, k: 0.25 }, spec), t),
            zn ? 'A zinc half-cell on the left joined to a hydrogen half-cell on the right: H₂ gas bubbles over platinum in 1.0 M H⁺. Zn is the anode; electrons move through the wire from the zinc toward the hydrogen half-cell. The meter reads 0.76 V.'
              : 'A copper half-cell on the left joined to the same hydrogen half-cell on the right. Now H₂ is oxidized at the platinum (the anode) and Cu²⁺ is reduced at the copper: electrons move through the wire from the hydrogen half-cell toward the copper, the other way. The meter reads 0.34 V.');
        }
      },
      'p52-ecell': {
        tabs: [['zn', 'Zn + Cu²⁺'], ['al', 'Al + Ag⁺'], ['fe', 'Ni + Fe²⁺']],
        load(tab) {
          const [rx, red, ox] = ECELL[tab];
          given(rx);
          const lines = [
            { state: 1, eqn: tag('Reduction', 'red') + eq(EC.halfStr(red, 'red')) + ' &nbsp; E° = ' + EC.volts(red.E, true) },
            { state: 2, eqn: tag('Oxidation', 'ox') + eq(EC.halfStr(ox, 'ox')) + ' &nbsp; E° = ' + EC.volts(ox.E, true) },
            { state: 3, eqn: ecellLine(red, ox) }
          ];
          if (tab === 'al') lines.push({ state: 3, eqn: eq('3 Ag⁺ + Al → 3 Ag + Al³⁺ &nbsp; E°cell = <b>+2.46 V</b> (E° is not multiplied by 3)') });
          if (tab === 'fe') lines.push({ state: 3, eqn: eq('E°cell is negative: <b>not spontaneous</b>. No reaction.') });
          stepPic(440, (g, W, H, f) => D.tableScene(g, W, H, { red: f >= 0.99 ? red : null, ox: f >= 1.99 ? ox : null }, { gap: f >= 2.99, list: rowsFor([red, ox]) }),
            'The table of standard reduction potentials. Next step boxes the reduction, then the oxidation, then marks the gap between them: E°cell.', lines);
        }
      },
      'p52-build': { load() { buildCell(); } },
      'p52-limits': {
        tabs: [['size', 'Electrode size'], ['rate', 'How fast']],
        load(tab) {
          if (tab === 'size') {
            stepPic(440, (g, W, H, f, t) => D.cellScene(g, W, H, Object.assign({ run: true, k: 0.3, reading: '1.10 V', lift: clamp(f, 0, 1) * 0.45 }, ZN_CU), t),
              'The zinc and copper cell reading 1.10 V. Next step lifts the zinc strip so less of it is in the solution: the meter still reads 1.10 V.', [{ state: 1 }]);
            return;
          }
          const red = EC.CELLS.Cu.row, ox = EC.CELLS.Al.row;
          given('2 Al(s) + 3 Cu²⁺(aq) → 2 Al³⁺(aq) + 3 Cu(s)');
          pic(440, (g, W, H) => D.tableScene(g, W, H, { red, ox }, { gap: true, list: rowsFor([red, ox]) }),
            'The table with Cu²⁺ boxed for reduction and Al boxed for oxidation, 2.00 V apart: spontaneous, even though aluminum foil in copper(II) solution barely reacts for minutes.');
        }
      },
      'p52-rundown': { load() {
        const run = runner('Start');
        pic(330, (g, W, H, t) => D.rundownScene(g, W, H, run.u(t) == null ? 0 : clamp(run.u(t) / 16, 0, 1)),
          'On the left, the two half-reactions of the zinc and copper cell drawn as lines on an E scale, 1.10 V apart. As the cell runs, [Cu²⁺] falls and [Zn²⁺] rises, so the lines move toward each other. On the right, the voltage against time: it falls slowly, then drops to 0 V at equilibrium, when the lines meet.');
      } },
      'p52-types': {
        tabs: [['gal', 'Electrochemical cell'], ['ely', 'Electrolytic cell']],
        load(tab) {
          const gal = tab === 'gal';
          given(gal ? 'Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s) &nbsp; E°cell = +1.10 V' : 'Cu(s) + Zn²⁺(aq) → Cu²⁺(aq) + Zn(s) &nbsp; E°cell = −1.10 V');
          pic(440, (g, W, H, t) => D.cellScene(g, W, H, Object.assign(gal ? { run: true, k: 0.3, reading: '1.10 V' } : { run: true, k: 0, flow: -1, kind: 'supply', reading: '1.50 V' }, ZN_CU), t),
            gal ? 'The zinc and copper cell runs on its own and makes 1.10 V: electrons move from Zn to Cu.' : 'The same cell with a DC power supply in place of the voltmeter, set to 1.50 V. It pushes electrons the other way, from Cu to Zn: Cu is now the anode and Zn²⁺ is reduced at the zinc.');
        }
      },
      'p52-prac': { load() { practice(PRAC_52, { show: true }); } },

      // ===== Part 5.3 =====
      'p52-prefer': {
        tabs: [['ag', 'Zn in Ag⁺ and Cu²⁺'], ['mg', 'Mg and Fe in Cu²⁺'], ['cl', 'Cl₂ in Br⁻ and I⁻']],
        load(tab) {
          const P = PREFER[tab], L = EC.electro(P.sp), rows = rowsFor(L.reds.concat(L.oxs));
          given(P.given);
          stepPic(470, (g, W, H, f) => D.preferScene(g, W, H, L, f, rows),
            'The table of standard reduction potentials. Next step marks every species in the beaker that could be reduced (left side) or oxidized (right side); then looks down the left side from the top: the first one found is reduced; then up the right side from the bottom: the first one found is oxidized.',
            [{ state: 1, eqn: tag('Species') + eq(list(P.sp)) },
              { state: 2, eqn: tag('Reduction', 'red') + eq(EC.halfStr(L.red, 'red')) },
              { state: 3, eqn: tag('Oxidation', 'ox') + eq(EC.halfStr(L.ox, 'ox')) },
              { state: 4, eqn: tag('Overall') + eq(EC.eqStr(L.eq)) + ' &nbsp; E°cell = ' + EC.volts(L.E, true) }]);
          K.cur().ely = L;   // dev
        }
      },
      'p53-molten': { load() {
        // a trial of the split layout (teacher, 2026-12-15): in presentation view the cell sits on the left and the
        // working builds down the right (.is-side, ab.css); on the page the stage stacks as usual
        const L = elyOf('molten'), run = runner('Turn on'), st = { u: null, reading: '5.00 V' };
        given('NaCl(l)');
        K.grid.classList.add('is-side');
        K.canvas(460, (g, W, H, t, dt) => { st.u = run.u(t); D.moltenScene(g, W, H, st, t, dt); }, null, ELY_ARIA.molten, D.MO.W);
        if (q.has('pre')) {   // dev (screenshots): ?run&pre=12&t=12 runs the melt for 12 s before the first frame
          const g = document.createElement('canvas').getContext('2d'), n = +q.get('pre') * 60;
          for (let i = 0; i < n; i++) { st.u = i / 60; D.moltenScene(g, D.MO.W, 460, st, i / 60, 1 / 60); }
        }
        K.steps([{ state: 1, eqn: tag('Species') + eq('Na⁺, Cl⁻ (no water)') }].concat(elyLines(L, 2, true)), null, { stack: true });
        K.cur().ely = L; K.cur().molten = st;   // dev
      } },
      'p53-water': {
        tabs: [['cell', 'In the lab'], ['ladder', 'Every possible half-reaction']],
        load(tab) { if (tab === 'ladder') ladder('ki'); else { given('KI(aq) + phenolphthalein'); elyCell('ki', true); } }
      },
      'p53-exc': {
        tabs: [['ladder', 'Every possible half-reaction'], ['cell', 'In the lab']],
        load(tab) { if (tab === 'ladder') ladder('nacl'); else { given('NaCl(aq) + phenolphthalein'); elyCell('nacl'); } }
      },
      'p53-plate': {
        tabs: [['cell', 'Copper onto a key'], ['ladder', 'Every possible half-reaction']],
        load(tab) { if (tab === 'ladder') ladder('plate'); else { given('Plating copper onto a key'); elyCell('plate'); } }
      },
      'p53-prac': { load() { practice(PRAC_53, { show: true }); } }
    };
  };
})();
