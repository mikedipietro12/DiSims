/* Gas Chemistry Guide stage sections (guide.html): Chemistry 11H, Unit 5, eight Parts on one page. Loads before
   ap-chemistry-12/acids-bases/assets/ab-guide.js, which calls window.AbGuideMore(kit) and adds these to its sections (the
   same controller as the Unit 4 Guides). Shared pieces come from StKit (chemistry-11h/stoichiometry/assets/st-kit.js);
   pictures from GasDraw (assets/gas-draw.js); the bridge from StDraw.
   Plan: the teacher's "Gas Laws Plan" (DISCOVERY.md); build plan docs/designpowers/plans/2026-12-07-guide-plan.md.
   Constants (teacher, 2026-12-07): R = 0.08206 L·atm/(mol·K), K = °C + 273, 1 atm = 101.3 kPa = 760 mmHg, STP 273 K and
   1 atm, 22.4 L/mol. Two-situation problems keep their units (kPa stays kPa); atm only when R is used.
   Part 2 follows the worksheet's models (V in units; 1 to 3 atm; 200 to 600 K); the wording is our own. */
(function () {
  'use strict';
  const GD = window.GasDraw, CH = window.StChem;
  // gases this unit needs (Data Booklet, one decimal; docs/reference/chem12-data-booklet.md)
  Object.assign(CH.MASS, { He: 4.0, Ne: 20.2, Ar: 39.9 });

  window.AbGuideMore = function (K) {
    const { U, el, left, right } = K;
    const S = window.StKit(K);
    const { h, M, x, fr, qty, molFrac, blue, co, practice } = S;
    const chain = U.chain, F = (v, s) => CH.fmt(v, s);
    const T_ = (c, k) => c + ' °C + 273 = ' + k + ' K';
    // a substitution whose units cancel: wrapped as a step so the units are crossed out on the last check
    const subst = (num, den, ans) => '<span class="ua-step">' + fr(num, den) + '</span> = <b>' + ans + '</b>';
    const R_ = (L, atm, mol, Kk) => '0.08206 ' + (L ? x('L') : 'L') + '·' + (atm ? x('atm') : 'atm') + '/(' + (mol ? x('mol') : 'mol') + '·' + (Kk ? x('K') : 'K') + ')';
    const kPa2atm = (v, out) => chain(qty(v, 'kPa', null, true), fr('1 atm', qty('101.3', 'kPa', null, true))) + ' = ' + out + ' atm';
    const mL2L = (v, out) => chain(qty(v, 'mL', null, true), fr('1 L', qty('1000', 'mL', null, true))) + ' = ' + out + ' L';

    // ---------- a picture driven by Next step (state lines only: presentation view shows the picture, not sentences) ----------
    function show(hgt, draw, n, aria, eqns, o) {
      const st = GD.state();
      const a = S.scene(hgt, (g, W, H, f, t) => draw(g, W, H, f, t, st), aria, o && o.slow);
      const lines = [];
      for (let s = 1; s <= n; s++) lines.push(eqns && eqns[s - 1] ? { state: s, eqn: eqns[s - 1] } : { state: s });
      S.steps(lines, a);
      return a;
    }

    // ---------- Part 2: an experiment the students run with their own hands (GasLab, gas-lab.js) ----------
    // Teacher, 2026-12-08: discovery only. The stage is the rig and nothing else (no readings table, slider, Next step or
    // Name the variables tab): the students pump, turn the knob or open a valve for as long as they like, and every
    // change can be undone (gas-lab.js). The variable tiles start hidden (teacher, 2026-12-08: the students work out
    // the variables from the rig); "Show variables" in the picture's corner brings them in and grows the picture to fit them.
    function experiment(k) {
      const R = window.GasLab.rig(k), LAB = window.GasLab;
      let said = '';
      const c = K.canvas(LAB.H_BARE, (g, W, H, t, dt) => {
        R.draw(g, W, H, t, dt);
        const say = R.readout(); if (say !== said) { said = say; c.cv.setAttribute('aria-label', R.aria()); }
      }, null, R.aria());
      const cv = c.cv; cv.style.touchAction = 'none'; cv.style.cursor = 'default';
      const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.w, (e.clientY - r.top) / r.height * c.h]; };
      cv.addEventListener('pointerdown', e => {
        if (!R.down(...at(e))) return;
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
        e.preventDefault(); cv.style.cursor = R.move(...at(e));
      });
      cv.addEventListener('pointermove', e => { cv.style.cursor = R.move(...at(e)); });
      const up = () => { R.up(); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('pointerleave', () => R.leave());
      const btn = el('button', 'gas-reveal', 'Show variables');
      btn.type = 'button'; btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => {
        R.tiles = !R.tiles; c.h = R.tiles ? LAB.H : LAB.H_BARE; cv.height = c.h * 2;
        btn.textContent = R.tiles ? 'Hide variables' : 'Show variables'; btn.setAttribute('aria-pressed', String(R.tiles));
      });
      c.cv.parentNode.classList.add('gas-reveal-host'); c.cv.parentNode.appendChild(btn);   // in the picture's bottom corner
      K.cur().exp = { rig: R, btn };   // dev: dev/guide-test.js
    }
    const expSection = k => ({ load() { experiment(k); } });

    // ---------- Part 3: a law the students work with their own hands (GasLaws, gas-laws.js) ----------
    // Teacher, 2026-12-08: no guess-the-graph questions. The rig moves one reading at a time (drag the plunger, turn the
    // knob, click the tank, or the two buttons under the picture) so the class decides together what will happen before
    // each change. The students pick the graph's axes (any of P, V, T, n on either: click the axis label on the graph)
    // and every reading re-plots at once.
    // Next step only shows the law's equation, once the class has worked it out.
    function law(key, eqn) {
      const R = window.GasLaws.rig(key), btns = {};
      let said = '';
      const c = K.canvas(R.H, (g, W, H, t) => {
        R.draw(g, W, H, t);
        const say = R.aria(); if (say !== said) { said = say; c.cv.setAttribute('aria-label', say); }
        btns.back.disabled = R.level() === 0; btns.fwd.disabled = R.level() === R.N - 1;
        if (c.fit) c.fit();
      }, null, R.aria());
      const cv = c.cv; cv.style.touchAction = 'none';
      const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.w, (e.clientY - r.top) / r.height * c.h]; };
      cv.addEventListener('pointerdown', e => {
        if (!R.down(...at(e))) return;
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
        e.preventDefault(); cv.style.cursor = R.move(...at(e));
      });
      cv.addEventListener('pointermove', e => { cv.style.cursor = R.move(...at(e)); });
      const up = () => R.up(); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('pointerleave', () => R.leave());
      // under the picture: the change (both ways), the two axes, and a fresh graph
      const ctl = el('div', 'gas-law-ctl');
      const move = el('div', 'gas-law-move');
      btns.back = el('button', 'btn btn-sm', R.L.ctl[0]); btns.fwd = el('button', 'btn btn-sm primary', R.L.ctl[1]);
      btns.back.type = btns.fwd.type = 'button';
      btns.back.addEventListener('click', () => R.back()); btns.fwd.addEventListener('click', () => R.forward());
      const clr = el('button', 'btn btn-sm gas-law-clear', 'Clear graph'); clr.type = 'button';
      clr.addEventListener('click', () => R.clear());
      move.append(btns.back, btns.fwd, clr); ctl.appendChild(move);
      axisMenus(R, c);
      left.appendChild(ctl);
      S.steps([{ eqn }], null);
      K.cur().law = R;   // dev: dev/guide-test.js
    }

    // the graph's axes: click the axis label itself and pick a variable from a menu (teacher, 2026-12-08).
    // A real button lies over each label the picture draws (GasLaws.AXIS_HIT), on a layer kept over the canvas, so the
    // keyboard works too: Enter opens the menu, the arrow keys move through it, Escape closes it.
    const AXIS_NAMES = { P: 'pressure', V: 'volume', T: 'temperature', n: 'amount' };
    function axisMenus(R, c) {
      const cv = c.cv, wrap = cv.parentNode, layer = el('div', 'gas-axis-layer'), H = R.AXIS_HIT;
      wrap.classList.add('gas-reveal-host'); wrap.appendChild(layer);
      const pct = (v, of) => (v / of * 100) + '%';
      let open = null, last = '';
      c.fit = () => {   // the layer follows the canvas (presentation view centres it inside its frame)
        const k = [cv.offsetLeft, cv.offsetTop, cv.offsetWidth, cv.offsetHeight].join();
        if (k === last) return; last = k;
        Object.assign(layer.style, { left: cv.offsetLeft + 'px', top: cv.offsetTop + 'px', width: cv.offsetWidth + 'px', height: cv.offsetHeight + 'px' });
      };
      const btn = {};
      ['x', 'y'].forEach(w => {
        const h = H[w], b = el('button', 'gas-axis-btn'); b.type = 'button';
        b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
        Object.assign(b.style, { left: pct(h.cx - h.w / 2, c.w), top: pct(h.cy - h.h / 2, c.h), width: pct(h.w, c.w), height: pct(h.h, c.h) });
        b.addEventListener('click', e => { e.stopPropagation(); open === w ? close() : show(w); });
        layer.appendChild(b); btn[w] = b;
      });
      const menu = el('div', 'gas-axis-menu'); menu.setAttribute('role', 'menu'); menu.hidden = true; layer.appendChild(menu);
      function label() { ['x', 'y'].forEach(w => btn[w].setAttribute('aria-label', w + '-axis: ' + (R.S.ax[w] ? AXIS_NAMES[R.S.ax[w]] : 'none picked') + '. Pick a variable')); }
      function show(w) {
        open = w; R.S.menu = w; menu.hidden = false; menu.dataset.axis = w;
        menu.innerHTML = '';
        menu.setAttribute('aria-label', w + '-axis');
        ['P', 'V', 'T', 'n'].forEach(sym => {
          const on = R.S.ax[w] === sym, it = el('button', 'gas-axis-item' + (on ? ' is-on' : ''),
            '<i>' + sym + '</i><span>' + AXIS_NAMES[sym] + ' (' + R.unit[sym] + ')</span>');
          it.type = 'button'; it.dataset.sym = sym; it.setAttribute('role', 'menuitemradio'); it.setAttribute('aria-checked', String(on));
          it.addEventListener('click', e => { e.stopPropagation(); R.setAxis(w, sym); label(); close(); btn[w].focus(); });
          menu.appendChild(it);
        });
        // beside its label: above the x-axis label, to the right of the y-axis label
        const h = H[w];
        if (w === 'x') Object.assign(menu.style, { left: pct(h.cx - 80, c.w), top: '', bottom: pct(c.h - (h.cy - h.h / 2) + 4, c.h) });
        else Object.assign(menu.style, { left: pct(h.cx + h.w / 2 + 4, c.w), bottom: '', top: pct(h.cy - 80, c.h) });
        btn[w].setAttribute('aria-expanded', 'true'); btn[w === 'x' ? 'y' : 'x'].setAttribute('aria-expanded', 'false');
        (menu.querySelector('.is-on') || menu.firstChild).focus();
      }
      function close() { open = null; R.S.menu = null; menu.hidden = true; btn.x.setAttribute('aria-expanded', 'false'); btn.y.setAttribute('aria-expanded', 'false'); }
      menu.addEventListener('keydown', e => {
        const items = [...menu.children], i = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus(); }
        else if (e.key === 'Escape') { const w = open; close(); btn[w].focus(); }
        else if (e.key === 'Tab') close();
      });
      const away = e => { if (!layer.isConnected) { document.removeEventListener('pointerdown', away); return; } if (open && !layer.contains(e.target)) close(); };
      document.addEventListener('pointerdown', away);
      label();
      K.cur().axes = { btn, menu, close };   // dev: dev/guide-test.js
    }

    // ---------- Part 4: two situations, the two PV = nRT stacked ----------
    // q: the problem; spec: GasDraw.stackScene spec; lines: the working after the stack (rearrange, convert, substitute)
    function stackExample(o) {
      left.appendChild(el('div', 'ab-calc-q st-calc-q', o.q + (o.given ? '<div class="ab-mini gas-given">' + o.given + '</div>' : '')));
      const st = GD.state(), a = K.anim(); K.cur().anim = a;
      K.canvas(290, (g, W, H, t, dt) => { K.stepAnim(a, dt); GD.stackScene(g, W, H, a.f, t, st, o.spec); }, null, o.aria);
      const lines = [1, 2, 3, 4, 5].map(s => ({ state: s })).concat(o.lines.map(e => ({ state: 5, eqn: e })));
      K.work(lines, a);
    }
    // one situation: PV = nRT with the given values as tiles
    // the problem with its picture beside it, then the working at full width (as Unit 4's Guide 3 Examples)
    function oneExample(o) {
      const head = el('div', 'st-bd-head'); head.appendChild(el('div', 'ab-calc-q st-calc-q', o.q)); left.appendChild(head);
      K.grid.classList.add('is-calc');
      const st = GD.state(), a = K.anim(); K.cur().anim = a;
      const pc = K.canvas(o.h || 320, (g, W, H, t, dt) => { K.stepAnim(a, dt); o.draw(g, W, H, a.f, t, st); }, null, o.aria, null, head);
      pc.cv.parentNode.classList.add('st-bd-pic', 'st-ex-pic');
      K.work(o.lines, a);
    }

    // ---------- Part 6: adding gases to one container ----------
    const PER = 0.05 * GD.R * 298 / 24.5;   // atm from one sphere (0.0500 mol in 24.5 L at 298 K)
    const GASN = { N2: 'N<sub>2</sub>', O2: 'O<sub>2</sub>', Ar: 'Ar' };
    function mixLine(c) {
      const ks = ['N2', 'O2', 'Ar'].filter(k => c[k]);
      if (!ks.length) return '<i>P</i><sub>total</sub> = 0 atm';
      const tot = ks.reduce((s, k) => s + c[k] * PER, 0);
      return '<i>P</i><sub>total</sub> = ' + ks.map(k => '<i>P</i><sub>' + GASN[k] + '</sub>').join(' + ') + '<br>= ' +
        ks.map(k => (c[k] * PER).toFixed(2) + ' atm').join(' + ') + ' = <b>' + tot.toFixed(2) + ' atm</b>';
    }

    // ---------- practice ----------
    const PRAC_UNITS = [
      { q: 'A weather report gives the air pressure as 745 mmHg. What is that in atm?', unit: 'atm', answer: 745 / 760, sig: 3,
        work: [chain(qty('745', 'mmHg', null, true), fr('1 atm', qty('760', 'mmHg', null, true))) + ' = <b>0.980 atm</b>'] },
      { q: 'A car tire is filled to 2.50 atm. What is that in kPa?', unit: 'kPa', answer: 2.5 * 101.3, sig: 3,
        work: [chain(qty('2.50', 'atm', null, true), fr('101.3 kPa', qty('1', 'atm', null, true))) + ' = <b>253 kPa</b>'] },
      { q: 'The pressure in the lab is 98.1 kPa. What is that in mmHg?', unit: 'mmHg', answer: 98.1 / 101.3 * 760, sig: 3,
        work: [chain(qty('98.1', 'kPa', null, true), fr(qty('1', 'atm', null, true), qty('101.3', 'kPa', null, true)), fr('760 mmHg', qty('1', 'atm', null, true))) + ' = <b>736 mmHg</b>'] },
      { q: 'Room temperature is 22.0 °C. What is that in kelvin?', unit: 'K', answer: 295, sig: 3, tol: 0.001, work: [T_('22.0', '<b>295</b>')] },
      { q: 'A gas is at 350 K. What is that in °C?', unit: '°C', answer: 77, sig: 2, tol: 0.001, work: ['350 K − 273 = <b>77 °C</b>'] },
      { q: 'A winter night reaches −40.0 °C. What is that in kelvin?', unit: 'K', answer: 233, sig: 3, tol: 0.001, work: [T_('−40.0', '<b>233</b>')] }
    ];
    const PK = (q, labels, k, why, hint) => ({ pick: labels, correct: k, q, why, hint });
    const PV4 = ['<i>P</i>', '<i>V</i>', '<i>T</i>', '<i>n</i>'];
    const PRAC_VARS = [
      { lead: 'A sealed, rigid steel tank of gas sits in the sun all afternoon.' },
      PK('Which variable is the independent variable?', PV4, 2, 'The sun changes the temperature.', 'What does the sun change?'),
      PK('Which variable is the dependent variable?', PV4, 0, 'The pressure rises as the gas warms.', 'The tank can’t stretch. What changes inside it?'),
      PK('Which two variables stay constant?', ['<i>V</i> and <i>n</i>', '<i>P</i> and <i>T</i>', '<i>P</i> and <i>V</i>'], 0, 'The tank is rigid and sealed: its volume and the amount of gas stay the same.', 'Can the tank stretch? Can gas get in or out?'),
      { lead: 'Directly or inversely proportional?' },
      PK('The pressure and the amount of gas in a rigid container (<i>T</i> constant)', ['Directly', 'Inversely'], 0, 'Both go up together: twice the gas, twice the pressure.', 'Think of Experiment A.'),
      PK('The volume of a balloon and the pressure outside it (<i>T</i> and <i>n</i> constant)', ['Directly', 'Inversely'], 1, 'One goes up as the other goes down: half the pressure, twice the volume.', 'Think of Experiment E.'),
      PK('The volume of a balloon and its kelvin temperature (<i>P</i> and <i>n</i> constant)', ['Directly', 'Inversely'], 0, 'Both go up together: twice the kelvin temperature, twice the volume.', 'Think of Experiment D.'),
      { lead: 'Three balloons hold the same amount of gas, all at 1 atm. Balloon X is 2.0 L, balloon Y is 3.0 L and balloon Z is 1.0 L.' },
      PK('Which balloon holds the hottest gas?', ['X', 'Y', 'Z'], 1, 'At the same pressure and amount, volume goes up with temperature, so the biggest balloon is the hottest.', 'Volume and kelvin temperature are directly proportional.'),
      PK('Which balloon holds the coldest gas?', ['X', 'Y', 'Z'], 2, 'The smallest balloon holds the coldest gas.', 'Volume and kelvin temperature are directly proportional.'),
      { lead: 'Our model and its limits.' },
      PK('Why do we use a rigid container to study how temperature changes the pressure of a gas?', ['So the pressure inside can become different from the pressure outside', 'So the gas can’t get any hotter', 'So the particles move more slowly'], 0,
        'A flexible container stretches until the pressure inside matches the outside. A rigid one can’t, so the pressure inside can change.', 'What does a balloon do when the pressure inside rises?'),
      PK('A real balloon is heated far past room temperature. What does our model miss?', ['The balloon can only stretch so far, then it pops', 'The volume would go down', 'Nothing: real balloons stretch forever'], 0,
        'Real containers have limits: rubber stops stretching and pops, and a rigid tank can burst.', 'Is a real balloon perfectly flexible?')
    ];
    // the plan's five problems (teacher, as written; typos fixed). 1 to 3 keep kPa; 4 and 5 change to atm for R
    const PRAC_PLAN = [
      { lead: 'If 100.0 mL of air was sealed inside a bag of Cheetos at sea level (101.3 kPa), what volume will the air occupy at the same temperature at Mile High Stadium? The pressure at Mile High Stadium is 83.1 kPa. Assume the bag would not limit the gas expansion.' },
      { q: 'What volume will the air occupy?', unit: 'mL', answer: 101.3 * 100 / 83.1, sig: 3,
        sigNote: '83.1 kPa has three significant figures, so we write 122 mL. Problem 2 starts from 121.9 mL, as the plan has it.',
        work: ['<i>n</i> and <i>T</i> are constant: P<sub>1</sub>V<sub>1</sub> = P<sub>2</sub>V<sub>2</sub>', 'V<sub>2</sub> = ' + fr('P<sub>1</sub>V<sub>1</sub>', 'P<sub>2</sub>'),
          'V<sub>2</sub> = ' + subst('(101.3 ' + x('kPa') + ')(100.0 mL)', '83.1 ' + x('kPa'), '121.9 mL')] },
      { lead: 'Zach places a bag of Cheetos on the windowsill in the sun. Over a period of time, the temperature of the bag increases from 19.0 °C to 34.5 °C. If the volume of the bag is 121.9 mL when they are placed on the windowsill, what will the volume be after warming?' },
      { q: 'What will the volume be?', unit: 'mL', answer: 121.9 * 307.5 / 292, sig: 4,
        work: ['<i>P</i> and <i>n</i> are constant: ' + fr('V<sub>1</sub>', 'T<sub>1</sub>') + ' = ' + fr('V<sub>2</sub>', 'T<sub>2</sub>'), 'T<sub>1</sub> = ' + T_('19.0', '292.0') + ' · T<sub>2</sub> = ' + T_('34.5', '307.5'),
          'V<sub>2</sub> = ' + fr('V<sub>1</sub>T<sub>2</sub>', 'T<sub>1</sub>'), 'V<sub>2</sub> = ' + subst('(121.9 mL)(307.5 ' + x('K') + ')', '292.0 ' + x('K'), '128.4 mL')] },
      { lead: 'Doctors use a gaseous anesthetic to prepare for an operation. This gas, a nitrogen compound, occupies a volume of 18.0 L at a pressure of 44.4 kPa and a temperature of 125 °C. What would its volume be at STP?' },
      { q: 'What would its volume be at STP?', unit: 'L', answer: 44.4 * 18 * 273 / (101.3 * 398), sig: 3,
        work: ['<i>n</i> is constant: ' + fr('P<sub>1</sub>V<sub>1</sub>', 'T<sub>1</sub>') + ' = ' + fr('P<sub>2</sub>V<sub>2</sub>', 'T<sub>2</sub>'), 'T<sub>1</sub> = ' + T_('125', '398') + ' · STP: P<sub>2</sub> = 101.3 kPa, T<sub>2</sub> = 273 K',
          'V<sub>2</sub> = ' + fr('P<sub>1</sub>V<sub>1</sub>T<sub>2</sub>', 'P<sub>2</sub>T<sub>1</sub>'), 'V<sub>2</sub> = ' + subst('(44.4 ' + x('kPa') + ')(18.0 L)(273 ' + x('K') + ')', '(101.3 ' + x('kPa') + ')(398 ' + x('K') + ')', '5.41 L')] },
      { lead: 'At 30.0 °C and 98.1 kPa, a 3.26 g sample of an unknown, unreactive gas has a volume of 3.00 L. What is the molar mass of the gas? Assume it is diatomic and identify it.' },
      { q: 'What is the molar mass of the gas?', unit: 'g/mol', answer: 3.26 / (98.1 / 101.3 * 3 / (0.08206 * 303)), sig: 3,
        work: ['P = ' + kPa2atm('98.1', '0.9684') + ' · T = ' + T_('30.0', '303'), 'PV = nRT, so n = ' + fr('PV', 'RT'),
          'n = ' + subst('(0.9684 ' + x('atm') + ')(3.00 ' + x('L') + ')', '(' + R_(true, true, false, true) + ')(303 ' + x('K') + ')', '0.1168 mol'),
          'molar mass = ' + fr('3.26 g', '0.1168 mol') + ' = <b>27.9 g/mol</b>'] },
      PK('Which diatomic gas is it?', ['N<sub>2</sub> (28.0 g/mol)', 'O<sub>2</sub> (32.0 g/mol)', 'F<sub>2</sub> (38.0 g/mol)', 'Cl<sub>2</sub> (71.0 g/mol)'], 0, 'N<sub>2</sub>: 2 × 14.0 = 28.0 g/mol, the closest to 27.9 g/mol. It is also unreactive.', 'Which one has a molar mass closest to our answer?'),
      { lead: 'For an unknown gaseous element, 3.23 g occupy 5.60 L at 153 °C and 101.3 kPa.' },
      { q: 'What is the molar mass of the element?', unit: 'g/mol', answer: 3.23 / (5.6 / (0.08206 * 426)), sig: 3,
        work: ['P = ' + kPa2atm('101.3', '1.000') + ' · T = ' + T_('153', '426'), 'n = ' + fr('PV', 'RT'),
          'n = ' + subst('(1.000 ' + x('atm') + ')(5.60 ' + x('L') + ')', '(' + R_(true, true, false, true) + ')(426 ' + x('K') + ')', '0.1602 mol'),
          'molar mass = ' + fr('3.23 g', '0.1602 mol') + ' = <b>20.2 g/mol</b>'] },
      { q: 'How many atoms are contained in 3.23 g of this element?', unit: 'atoms', answer: 5.6 / (0.08206 * 426) * 6.02e23, sig: 3,
        work: [chain(qty('0.1602', 'mol', null, true), fr('6.02 × 10<sup>23</sup> atoms', qty('1', 'mol', null, true))) + ' = <b>9.64 × 10<sup>22</sup> atoms</b>'] },
      PK('What is the identity of this element?', ['He (4.0 g/mol)', 'Ne (20.2 g/mol)', 'Ar (39.9 g/mol)', 'F (19.0 g/mol)'], 1, 'Neon: 20.2 g/mol, a noble gas, so it exists as single atoms.', 'Find 20.2 g/mol in the Data Booklet.')
    ];
    // Part 5: four of our own, one of each shape (Data Booklet masses)
    const PRAC_STOICH = [
      { q: 'Hydrogen peroxide breaks down: 2 H<sub>2</sub>O<sub>2</sub> → 2 H<sub>2</sub>O + O<sub>2</sub>. What volume of O<sub>2</sub> at STP comes from 3.40 g of H<sub>2</sub>O<sub>2</sub>?', unit: 'L O<sub>2</sub>', answer: 3.4 / 34 / 2 * 22.4, sig: 3,
        work: [chain(qty('3.40', 'g', 'H2O2', true), molFrac('H2O2', false, true, true), blue(fr(qty('1', 'mol', 'O2', true), qty('2', 'mol', 'H2O2', true))), fr(qty('22.4', 'L', 'O2'), qty('1', 'mol', 'O2', true))) + ' = <b>1.12 L ' + h('O2') + '</b>'] },
      { q: 'Limestone breaks down when heated: CaCO<sub>3</sub> → CaO + CO<sub>2</sub>. What volume of CO<sub>2</sub> forms from 25.0 g of CaCO<sub>3</sub> at 25.0 °C and 1.00 atm?', unit: 'L CO<sub>2</sub>', answer: 25 / 100.1 * 0.08206 * 298, sig: 3,
        work: [chain(qty('25.0', 'g', 'CaCO3', true), molFrac('CaCO3', false, true, true), blue(fr(qty('1', 'mol', 'CO2'), qty('1', 'mol', 'CaCO3', true)))) + ' = 0.2498 mol ' + h('CO2'),
          'T = ' + T_('25.0', '298') + ' · V = ' + fr('nRT', 'P'),
          'V = ' + subst('(0.2498 ' + x('mol') + ')(' + R_(false, true, true, true) + ')(298 ' + x('K') + ')', '1.00 ' + x('atm'), '6.11 L ' + h('CO2'))] },
      { q: 'Methane burns: CH<sub>4</sub> + 2 O<sub>2</sub> → CO<sub>2</sub> + 2 H<sub>2</sub>O. What volume of O<sub>2</sub> at STP does it take to burn 8.00 g of CH<sub>4</sub>?', unit: 'L O<sub>2</sub>', answer: 8 / 16 * 2 * 22.4, sig: 3,
        work: [chain(qty('8.00', 'g', 'CH4', true), molFrac('CH4', false, true, true), blue(fr(qty('2', 'mol', 'O2', true), qty('1', 'mol', 'CH4', true))), fr(qty('22.4', 'L', 'O2'), qty('1', 'mol', 'O2', true))) + ' = <b>22.4 L ' + h('O2') + '</b>'] },
      { q: 'Potassium chlorate breaks down: 2 KClO<sub>3</sub> → 2 KCl + 3 O<sub>2</sub>. What mass of KClO<sub>3</sub> is needed to make 5.00 L of O<sub>2</sub> at STP?', unit: 'g KClO<sub>3</sub>', answer: 5 / 22.4 * 2 / 3 * 122.6, sig: 3,
        work: [chain(qty('5.00', 'L', 'O2', true), fr(qty('1', 'mol', 'O2', true), qty('22.4', 'L', 'O2', true)), blue(fr(qty('2', 'mol', 'KClO3', true), qty('3', 'mol', 'O2', true))), molFrac('KClO3', true, false, true)) + ' = <b>18.2 g ' + h('KClO3') + '</b>'] }
    ];
    const PRAC_PARTIAL = [
      { q: 'A tank holds N<sub>2</sub> at 0.750 atm, O<sub>2</sub> at 0.200 atm and CO<sub>2</sub> at 0.050 atm. What is the total pressure?', unit: 'atm', answer: 1.000, sig: 4,
        work: ['<i>P</i><sub>total</sub> = 0.750 atm + 0.200 atm + 0.050 atm = <b>1.000 atm</b>'] },
      { q: 'Dry air is 78.0% N<sub>2</sub> by moles. What is the partial pressure of N<sub>2</sub> when the air is at 1.00 atm?', unit: 'atm', answer: 0.78, sig: 3,
        work: ['mole fraction of N<sub>2</sub> = 0.780', '<i>P</i><sub>N<sub>2</sub></sub> = 0.780 × 1.00 atm = <b>0.780 atm</b>'] },
      { q: 'A 10.0 L flask at 27.0 °C holds 0.200 mol of He and 0.300 mol of Ar. What is the total pressure?', unit: 'atm', answer: 0.5 * 0.08206 * 300 / 10, sig: 3,
        work: ['n<sub>total</sub> = 0.200 mol + 0.300 mol = 0.500 mol · T = ' + T_('27.0', '300'), 'P = ' + fr('nRT', 'V'),
          'P = ' + subst('(0.500 ' + x('mol') + ')(' + R_(true, false, true, true) + ')(300 ' + x('K') + ')', '10.0 ' + x('L'), '1.23 atm')] },
      { q: 'In the same flask, what is the partial pressure of He?', unit: 'atm', answer: 0.2 / 0.5 * 0.5 * 0.08206 * 300 / 10, sig: 3,
        work: ['mole fraction of He = ' + fr('0.200 ' + x('mol'), '0.500 ' + x('mol')) + ' = 0.400', '<i>P</i><sub>He</sub> = 0.400 × 1.231 atm = <b>0.492 atm</b>'] },
      { q: 'Air at 101.3 kPa holds O<sub>2</sub> at 21.2 kPa and Ar at 0.9 kPa. Treat the rest as N<sub>2</sub>. What is the partial pressure of N<sub>2</sub>?', unit: 'kPa', answer: 79.2, sig: 3,
        work: ['<i>P</i><sub>N<sub>2</sub></sub> = 101.3 kPa − 21.2 kPa − 0.9 kPa = <b>79.2 kPa</b>'] }
    ];
    const PRAC_WATER = [
      { lead: 'In the lab, 62.5 mL of O<sub>2</sub> is collected over water at 25 °C. The levels are matched, and the room pressure is 101.8 kPa. The vapour pressure of water at 25 °C is 3.17 kPa.' },
      { q: 'What is the partial pressure of the O<sub>2</sub>?', unit: 'kPa', answer: 98.63, sig: 4,
        work: ['<i>P</i><sub>O<sub>2</sub></sub> = 101.8 kPa − 3.17 kPa = <b>98.6 kPa</b> (98.63 kPa)'] },
      { q: 'How many moles of O<sub>2</sub> were collected?', unit: 'mol', answer: 98.63 / 101.3 * 0.0625 / (0.08206 * 298), sig: 3,
        work: ['P = ' + kPa2atm('98.63', '0.9736') + ' · V = ' + mL2L('62.5', '0.0625') + ' · T = ' + T_('25', '298'), 'n = ' + fr('PV', 'RT'),
          'n = ' + subst('(0.9736 ' + x('atm') + ')(0.0625 ' + x('L') + ')', '(' + R_(true, true, false, true) + ')(298 ' + x('K') + ')', '2.49 × 10<sup>−3</sup> mol')] },
      { lead: 'A gas is collected over water at 18 °C, where the vapour pressure of water is 2.06 kPa. The room pressure is 99.8 kPa.' },
      { q: 'What is the partial pressure of the gas?', unit: 'kPa', answer: 97.74, sig: 3,
        work: ['<i>P</i><sub>gas</sub> = 99.8 kPa − 2.06 kPa = <b>97.7 kPa</b>'] },
      { lead: 'Sources of error.' },
      PK('A student forgets to subtract the vapour pressure of water. Their moles of gas will be:', ['Too high', 'Too low', 'Correct'], 0, 'They use the whole room pressure for the gas, which is too big, so n = PV ÷ RT comes out too big.', 'Is the room pressure bigger or smaller than the pressure of the gas alone?'),
      PK('The water inside the tube is higher than the water outside when the volume is read. The gas pressure is:', ['Below room pressure', 'Above room pressure', 'Equal to room pressure'], 0, 'The room pressure holds that extra water up, so the gas is pushing with less than the room pressure.', 'What holds the extra water up inside the tube?')
    ];
    const PRAC_KMT = [
      { lead: 'The speed graph.' },
      PK('N<sub>2</sub> is heated from 300 K to 1200 K. What happens to its speed curve?', ['It shifts right and gets lower and wider', 'It shifts left and gets taller', 'It stays the same'], 0, 'Hotter molecules move faster on average, and their speeds spread out more.', 'Do hotter molecules move faster or slower?'),
      PK('By how much does u<sub>rms</sub> change from 300 K to 1200 K?', ['It doubles', 'It becomes 4 times as large', 'It halves'], 0, 'u<sub>rms</sub> follows √T: 4 times the kelvin temperature gives √4 = 2 times the speed.', 'u<sub>rms</sub> = √(3RT ÷ M)'),
      PK('At 300 K, which gas has the fastest molecules?', ['He (4.0 g/mol)', 'N<sub>2</sub> (28.0 g/mol)', 'CO<sub>2</sub> (44.0 g/mol)'], 0, 'At the same temperature, the lightest gas moves the fastest.', 'Same temperature: what decides the speed?'),
      PK('He is 4 times lighter than CH<sub>4</sub>. At the same temperature, the He molecules move:', ['2 times as fast', '4 times as fast', 'At the same speed'], 0, 'u<sub>rms</sub> follows 1 ÷ √M: a gas 4 times lighter moves √4 = 2 times as fast.', 'u<sub>rms</sub> = √(3RT ÷ M)'),
      { lead: 'KMT explains the gas laws.' },
      PK('We heat a gas in a rigid container. Why does the pressure go up?', ['The particles move faster, so they hit the walls more often and harder', 'The particles get bigger', 'The particles attract the walls'], 0, 'Average kinetic energy follows the kelvin temperature: faster particles, more and harder hits.', 'What does temperature do to the speed of the particles?'),
      PK('We push a syringe in, so the gas has half the room. Why does the pressure double?', ['The particles hit the walls twice as often', 'The particles move twice as fast', 'There are twice as many particles'], 0, 'Same particles, same speed, half the room: they reach a wall twice as often.', 'Did the temperature or the amount of gas change?'),
      { lead: 'Real gases.' },
      PK('Which conditions make a real gas behave most like an ideal gas?', ['High temperature and low pressure', 'Low temperature and high pressure', 'Low temperature and low pressure'], 0, 'Fast molecules far apart: attractions hardly matter and the molecules’ own volume is tiny compared with the container.', 'When do attractions and the molecules’ own size matter least?'),
      PK('Which gas is the furthest from ideal at room temperature?', ['He', 'N<sub>2</sub>', 'NH<sub>3</sub>'], 2, 'NH<sub>3</sub> is polar and forms hydrogen bonds, so its molecules attract each other the most.', 'Which one has the strongest intermolecular forces?')
    ];

    // ---------- the sections ----------
    return {
      // Part 1
      // all three states on show from the start, no Next step (teacher, 2026-12-07)
      'p1-states': { load() { const st = GD.state(); S.scene(300, (g, W, H, f, t) => GD.states(g, W, H, f, t, st), 'Water in three sealed containers. As ice, the spheres vibrate in place in a pattern. As a liquid, they slide past one another at the bottom. As steam, they fly apart and fill the whole container.'); } },
      'p1-measure': { load() { show(450, GD.measureScene, 3, 'A solid ice cube on a balance, water in a graduated cylinder, and a gas in a sealed box with a pressure sensor and a temperature probe. Step 1, the solid: mass, volume, temperature, density, colour, smell, hardness, melting point, and its shape is fixed. Step 2, the liquid: mass, volume, temperature, density, colour, smell, viscosity, boiling point, and it takes the shape of its container. Step 3, the gas: four tiles, P 1.00 atm, V 1.00 L, T 298 K, n 0.0409 mol, then density, colour and smell.'); } },
      'p1-pressure': {
        tabs: [['hits', 'Hits on a wall'], ['units', 'atm, kPa, mmHg']],
        load(tab) {
          if (tab === 'hits') { show(370, GD.pressureScene, 6, 'Gas particles in a box; each hit on the right-hand wall flashes, and a counter shows the hits in the last 5 seconds. Beside it, P = F / A: F is the push of the hits, A is the area of the wall. ' +
            'Then the box slides away and two mercury barometers come in. Each is a tube of mercury standing in a dish, with a vacuum above the column. Air particles above each dish hit the mercury, and each hit flashes. At sea level, more air particles hit the mercury and hold up a column 760 mm tall, 760 mmHg = 1 atm. High on a mountain, at 3000 m, there are fewer air particles and fewer hits, and the column is only 526 mm tall, 526 mmHg. ' +
            'Then four manometers, one at a time, each a bulb of gas joined to a U-tube of mercury, with small particles that travel down the tubes and flash when they hit the mercury. First a closed-end manometer: the other arm is sealed with a vacuum above its mercury, the mercury is 120 mm higher on the vacuum side, so the gas is at 120 mmHg. Then three open-end manometers, the other arm open to the air at 760 mmHg. Levels equal: the gas is at 760 mmHg. Mercury 50 mm lower on the gas side: the gas pushes harder, 810 mmHg. Mercury 50 mm higher on the gas side: the gas pushes less, 710 mmHg.'); return; }
          // the picture on one half, the question and working on the other (teacher, 2026-12-07: the working is short)
          const st = GD.state(), a = S.scene(700, (g, W, H, f, t) => GD.mileHighScene(g, W, H, f, t, st),
            'Two scenes with the same space of air above each. At sea level, 101.3 kPa, there are 120 air particles. At Mile High Stadium, on top of a mountain, 83.1 kPa, there are only 84.');
          K.grid.classList.add('is-side', 'gas-half');
          K.work([
            { eqn: '1 atm = 101.3 kPa = 760 mmHg' },
            { eqn: kPa2atm('83.1', '<b>0.820</b>') },
            { eqn: chain(qty('0.820', 'atm', null, true), fr('760 mmHg', qty('1', 'atm', null, true))) + ' = <b>623 mmHg</b>' }
          ], a, 'The air pressure at Mile High Stadium is 83.1 kPa. What is that in atm, and in mmHg?');
          Array.from(left.children).filter(c => !c.classList.contains('ab-canvas-wrap')).forEach(c => right.appendChild(c));
        }
      },
      'p1-kelvin': { load() { show(340, GD.kelvinScene, 3, 'A box of gas beside a °C scale and a kelvin scale. As the temperature drops from 25 °C (298 K) to 0 °C (273 K) to −273 °C (0 K), the particles slow down; at 0 K they stop moving and fall to the floor of the box. Then the gas is heated to 100 °C (373 K) and the particles move faster than they did at 25 °C.', ['0 °C + 273 = 273 K', '−273 °C + 273 = 0 K', '100 °C + 273 = 373 K']); } },
      'p1-practice': { load() { practice(PRAC_UNITS); } },
      // Part 2
      'p2-why': { load() { show(340, GD.whyScene, 2, 'A latex balloon and a foil balloon, both full of helium. On a hot day the helium particles in both move faster: the latex balloon stretches and grows, and the foil balloon stays the same size while its particles hit the foil harder. In a snowstorm the particles slow down: the latex balloon shrinks and the foil balloon goes soft and wrinkles.'); } },
      'p2-task': { load() { S.scene(window.GasLab.TASK_H, (g, W, H) => window.GasLab.taskScene(g, W, H), 'A table to copy: one row for each experiment, A to E, with columns for the independent, dependent and controlled variables, and a blank graph for each.'); } },
      'p2-expA': expSection('A'),
      'p2-expB': expSection('B'),
      'p2-expC': expSection('C'),
      'p2-expD': expSection('D'),
      'p2-expE': expSection('E'),
      'p2-summary': { load() { const draw = window.GasLab.summary(); K.canvas(window.GasLab.SUM_H, (g, W, H, t, dt) => draw(g, W, H, t, dt), null,
        'The five experiments, small, each running on its own. A, adding gas to a rigid flask: n independent, P dependent, V and T controlled. B, heating a rigid flask: T independent, P dependent, V and n controlled. C, adding gas to a balloon: n independent, V dependent, P and T controlled. D, heating a balloon: T independent, V dependent, P and n controlled. E, lowering the pressure outside a balloon: P independent, V dependent, T and n controlled.'); } },
      // Experiment A's line is there from the start (no slide starts blank, teacher 2026-12-16)
      'p2-five': { load() { show(300, (g, W, H, f, t, st) => GD.fiveScene(g, W, H, f + 1, t, st), 4, 'Five small graphs, one per experiment, each line after the first drawn on its own step. A: P against n, a straight line up, direct. B: P against T, direct. C: V against n, direct. D: V against T, direct. E: V against P, a curve down, inverse.'); } },
      'p2-limits': { load() { show(320, GD.limitsScene, 3, 'Where the model breaks: a balloon given too much gas pops; a gas cooled far enough turns into a liquid; a gas squeezed hard leaves its particles taking up much of the space.'); } },
      'p2-practice': { load() { practice(PRAC_VARS); } },
      // Part 3
      'p3-boyle': { load() { law('boyle', '<i>PV</i> = constant, so P<sub>1</sub>V<sub>1</sub> = P<sub>2</sub>V<sub>2</sub>'); } },
      'p3-charles': { load() { law('charles', fr('<i>V</i>', '<i>T</i>') + ' = constant, so ' + fr('V<sub>1</sub>', 'T<sub>1</sub>') + ' = ' + fr('V<sub>2</sub>', 'T<sub>2</sub>')); } },
      'p3-gay': { load() { law('gay', fr('<i>P</i>', '<i>T</i>') + ' = constant, so ' + fr('P<sub>1</sub>', 'T<sub>1</sub>') + ' = ' + fr('P<sub>2</sub>', 'T<sub>2</sub>')); } },
      'p3-avogadro': { load() { law('avogadro', fr('<i>V</i>', '<i>n</i>') + ' = constant, so ' + fr('V<sub>1</sub>', 'n<sub>1</sub>') + ' = ' + fr('V<sub>2</sub>', 'n<sub>2</sub>')); } },
      // teacher, 2026-12-08: show how the laws go together, the letters sliding into PV = nRT (GasLaws.together)
      'p3-ideal': { load() { show(window.GasLaws.TOGETHER_H, (g, W, H, f) => window.GasLaws.together(g, W, H, f), 4,
        'Four cards: Boyle’s law, PV = k, with T and n constant; Charles’s law, V over T = k, with P and n constant; Gay-Lussac’s law, P over T = k, with V and n constant; Avogadro’s law, V over n = k, with P and T constant. Each becomes a proportion: V ∝ 1 over P, V ∝ T, P ∝ T, V ∝ n. The three V laws slide together into V ∝ nT over P. The ∝ becomes an equals sign and R slides in: V = nRT over P. Then P slides up beside V: PV = nRT, the ideal gas law.'); } },
      // teacher, 2026-12-08: STP and finding R straight after PV = nRT (it was the first section of Part 5.4)
      'p3-stp': { load() {
        const st = GD.state(), a = S.scene(330, (g, W, H, f, t) => GD.stpScene(g, W, H, f, t, st), 'A cube 28.2 cm on each side holds 1 mol of gas at STP: 1 atm, 22.4 L, 273 K (0 °C), 1.00 mol.');
        K.steps([{ eqn: '<i>PV</i> = <i>nRT</i>' }, { eqn: '<i>R</i> = ' + fr('<i>PV</i>', '<i>nT</i>') }, { eqn: '<i>R</i> = ' + fr('(1 atm)(22.4 L)', '(1 mol)(273 K)') }, { eqn: '<i>R</i> = <b>0.0821 L·atm/(mol·K)</b>' }], a, { reserve: true, stack: true });
      } },
      // Part 4
      'p4-stack': { load() { show(290, (g, W, H, f, t, st) => GD.stackScene(g, W, H, f, t, st, { pic: 'bag', consts: ['n', 'T'], result: 'P₁V₁ = P₂V₂', s1: 'sea level', s2: 'Mile High' }), 5,
        'A sealed bag of chips at sea level, with many air particles around it, then at Mile High Stadium on top of a mountain, with fewer air particles around it: the bag puffs up. Beside it, P₁V₁ = n₁RT₁ over P₂V₂ = n₂RT₂. Fraction bars join them, R is crossed out, then n and T (both constant), leaving P₁V₁ = P₂V₂.'); } },
      'p4-ex-boyle': { load() { stackExample({
        q: 'A diver at 20 m breathes out a bubble of 2.50 L, where the pressure is 3.00 atm. What is the volume of the bubble when it reaches the surface, at 1.00 atm? The temperature stays the same.',
        given: 'P<sub>1</sub> = 3.00 atm · V<sub>1</sub> = 2.50 L · P<sub>2</sub> = 1.00 atm · V<sub>2</sub> = ?',
        spec: { pic: 'diver', consts: ['n', 'T'], result: 'P₁V₁ = P₂V₂', s1: '20 m down', s2: 'the surface' },
        lines: ['V<sub>2</sub> = ' + fr('P<sub>1</sub>V<sub>1</sub>', 'P<sub>2</sub>'), 'V<sub>2</sub> = ' + subst('(3.00 ' + x('atm') + ')(2.50 L)', '1.00 ' + x('atm'), '7.50 L')],
        aria: 'An air bubble rises from 20 m down, at 3.00 atm, to the surface, at 1.00 atm, and grows from 2.50 L to 7.50 L. The two PV = nRT are stacked; R, n and T are crossed out, leaving P₁V₁ = P₂V₂.' }); } },
      'p4-ex-charles': { load() { stackExample({
        q: 'A 2.00 L balloon at 22.0 °C is put in a freezer at −18.0 °C. What is its new volume? The pressure stays the same.',
        given: 'V<sub>1</sub> = 2.00 L · T<sub>1</sub> = 22.0 °C · T<sub>2</sub> = −18.0 °C · V<sub>2</sub> = ?',
        spec: { pic: 'freezer', consts: ['P', 'n'], result: ['V₁', 'V₂', 'T₁', 'T₂'], s1: 'room', s2: 'freezer' },
        lines: ['T<sub>1</sub> = ' + T_('22.0', '295') + ' · T<sub>2</sub> = ' + T_('−18.0', '255'), 'V<sub>2</sub> = ' + fr('V<sub>1</sub>T<sub>2</sub>', 'T<sub>1</sub>'), 'V<sub>2</sub> = ' + subst('(2.00 L)(255 ' + x('K') + ')', '295 ' + x('K'), '1.73 L')],
        aria: 'A balloon shrinks in a freezer, from 2.00 L at 22.0 °C to 1.73 L at −18.0 °C. The two PV = nRT are stacked; R, P and n are crossed out, leaving V₁ over V₂ equals T₁ over T₂.' }); } },
      'p4-ex-gay': { load() { stackExample({
        q: 'An aerosol can is at 152 kPa at 20.0 °C. It is left near a fire and heats to 85.0 °C. What is the pressure inside?',
        given: 'P<sub>1</sub> = 152 kPa · T<sub>1</sub> = 20.0 °C · T<sub>2</sub> = 85.0 °C · P<sub>2</sub> = ?',
        spec: { pic: 'can', consts: ['V', 'n'], result: ['P₁', 'P₂', 'T₁', 'T₂'], s1: '20.0 °C', s2: '85.0 °C' },
        lines: ['T<sub>1</sub> = ' + T_('20.0', '293') + ' · T<sub>2</sub> = ' + T_('85.0', '358'), 'P<sub>2</sub> = ' + fr('P<sub>1</sub>T<sub>2</sub>', 'T<sub>1</sub>'), 'P<sub>2</sub> = ' + subst('(152 kPa)(358 ' + x('K') + ')', '293 ' + x('K'), '186 kPa')],
        aria: 'An aerosol can on a hot plate; its pressure sensor climbs from 152 kPa to 186 kPa as it heats from 20.0 °C to 85.0 °C. The two PV = nRT are stacked; R, V and n are crossed out, leaving P₁ over P₂ equals T₁ over T₂.' }); } },
      'p4-ex-combined': { load() { stackExample({
        q: 'A weather balloon holds 5.00 L of helium at 101.3 kPa and 15.0 °C. It rises to where the pressure is 30.5 kPa and the temperature is −40.0 °C. What is its volume there?',
        given: 'P<sub>1</sub> = 101.3 kPa · V<sub>1</sub> = 5.00 L · T<sub>1</sub> = 15.0 °C · P<sub>2</sub> = 30.5 kPa · T<sub>2</sub> = −40.0 °C · V<sub>2</sub> = ?',
        spec: { pic: 'weather', consts: ['n'], result: ['P₁V₁', 'P₂V₂', 'T₁', 'T₂'], s1: 'the ground', s2: 'high up' },
        lines: ['T<sub>1</sub> = ' + T_('15.0', '288') + ' · T<sub>2</sub> = ' + T_('−40.0', '233'), 'V<sub>2</sub> = ' + fr('P<sub>1</sub>V<sub>1</sub>T<sub>2</sub>', 'P<sub>2</sub>T<sub>1</sub>'),
          'V<sub>2</sub> = ' + subst('(101.3 ' + x('kPa') + ')(5.00 L)(233 ' + x('K') + ')', '(30.5 ' + x('kPa') + ')(288 ' + x('K') + ')', '13.4 L')],
        aria: 'A weather balloon rises into a darker sky and grows from 5.00 L to 13.4 L. The two PV = nRT are stacked; R and n are crossed out, leaving P₁V₁ over P₂V₂ equals T₁ over T₂.' }); } },
      'p4-ex-molar': { load() { oneExample({
        q: 'A 0.500 L flask holds 0.900 g of an unknown gas at 25.0 °C and 101.3 kPa. What is its molar mass? Which gas could it be?',
        draw: (g, W, H, f, t, st) => GD.givenScene(g, W, H, f, t, st, { T: 298, vars: [['P', '101.3 kPa', null, 0.5], ['V', '0.500 L', null, 0.3], ['T', '25.0 °C', null, 0.6], ['n', '?', '0.02045 mol', 0.4]] }),
        lines: [
          { eqn: 'P = ' + kPa2atm('101.3', '1.000') },
          { eqn: 'T = ' + T_('25.0', '298') },
          { eqn: '<i>PV</i> = <i>nRT</i>, so n = ' + fr('PV', 'RT') },
          { state: 1, eqn: 'n = ' + subst('(1.000 ' + x('atm') + ')(0.500 ' + x('L') + ')', '(' + R_(true, true, false, true) + ')(298 ' + x('K') + ')', '0.02045 mol') },
          { eqn: 'molar mass = ' + fr('0.900 g', '0.02045 mol') + ' = <b>44.0 g/mol</b>' },
          { eqn: 'CO<sub>2</sub>: 12.0 + 2(16.0) = 44.0 g/mol' }
        ],
        aria: 'A flask of an unknown gas with its four values as tiles: P 101.3 kPa, V 0.500 L, T 25.0 °C, n unknown. The amount fills in: 0.02045 mol.' }); } },
      'p4-turn': { load() { practice(PRAC_PLAN); } },
      // Part 5
      'p5-bridge': { load() { show(170, (g, W, H, f) => S.D.bridge(g, W, H, { nodes: [['grams', 'g A'], ['moles', 'mol A'], ['moles', 'mol B'], ['litres', 'L B']], caps: ['molar mass', 'mole ratio', '22.4 L/mol or PV = nRT'] }, f), 3,
        'The stoichiometry bridge: grams of A, moles of A, moles of B, litres of gas B. Molar mass, then the mole ratio, then 22.4 L/mol at STP or PV = nRT at other conditions.'); } },
      'p5-ex-propane': { load() {
        const n = 10 / 44, nc = n * 3, v = nc * 22.4;
        const c1 = qty('10.0', 'g', 'C3H8', true), c2 = molFrac('C3H8', false, true, true), c3 = blue(fr(qty('3', 'mol', 'CO2', true), qty('1', 'mol', 'C3H8', true))), c4 = fr(qty('22.4', 'L', 'CO2'), qty('1', 'mol', 'CO2', true));
        S.calc({ q: 'Propane burns in a barbecue. What volume of CO<sub>2</sub> at STP forms when 10.0 g of propane burns?',
          eqn: h('C3H8') + ' + 5 ' + h('O2') + ' → ' + co('3') + ' ' + h('CO2') + ' + 4 ' + h('H2O'), ratioStep: 1, h: 275, draw: GD.propaneScene,
          lines: [{ state: 1, eqn: chain(c1, c2) + ' = ' + F(n, 3) + ' mol ' + h('C3H8') }, { state: 2, eqn: chain(c1, c2, c3) + ' = ' + F(nc, 3) + ' mol ' + h('CO2') }, { state: 3, eqn: chain(c1, c2, c3, c4) + ' = <b>' + F(v, 3) + ' L ' + h('CO2') + '</b>' }],
          spec: { nodes: [['grams', '10.0 g C₃H₈'], ['moles', '0.227 mol C₃H₈'], ['moles', '0.682 mol CO₂'], ['litres', '15.3 L CO₂']], caps: ['molar mass', 'mole ratio', '22.4 L/mol'] },
          aria: 'A propane tank feeds a barbecue burner. 10.0 g of propane is 0.227 mol; as it burns, each propane particle becomes three CO₂ particles, 0.682 mol of CO₂, which a hood and tube carry into a bag. At STP the bag holds 15.3 L of CO₂.' });
      } },
      'p5-ex-airbag': { load() {
        S.calc({ q: 'An airbag fills with N<sub>2</sub> from 65.0 g of sodium azide. What volume of N<sub>2</sub> forms at 25.0 °C and 1.00 atm?',
          eqn: co('2') + ' ' + h('NaN3') + ' → 2 Na + ' + co('3') + ' ' + h('N2'), ratioStep: 0, h: 275, stack: true, draw: GD.airbagScene,
          lines: [
            { state: 2, eqn: chain(qty('65.0', 'g', 'NaN3', true), molFrac('NaN3', false, true, true), blue(fr(qty('3', 'mol', 'N2'), qty('2', 'mol', 'NaN3', true)))) + ' = 1.50 mol ' + h('N2') },
            { state: 3, eqn: 'T = ' + T_('25.0', '298') + ' · <i>PV</i> = <i>nRT</i>, so V = ' + fr('nRT', 'P') },
            { state: 3, eqn: 'V = ' + subst('(1.50 ' + x('mol') + ')(' + R_(false, true, true, true) + ')(298 ' + x('K') + ')', '1.00 ' + x('atm'), '36.7 L ' + h('N2')) }
          ],
          spec: { nodes: [['grams', '65.0 g NaN₃'], ['moles', '1.00 mol NaN₃'], ['moles', '1.50 mol N₂'], ['litres', '36.7 L N₂']], caps: ['molar mass', 'mole ratio', 'PV = nRT'] },
          aria: 'A steering wheel with the airbag inflator cut open. 65.0 g of sodium azide pellets is 1.00 mol; a spark sets them off and every two pellets leave two sodium and make three N₂ particles, 1.50 mol of N₂, which fill the bag. At 25.0 °C and 1.00 atm the bag holds 36.7 L of N₂.' });
      } },
      'p5-turn': { load() { practice(PRAC_STOICH); } },
      // Part 6
      'p6-add': { load() {
        const st = GD.state(), a = K.anim(); K.cur().anim = a;
        const c = { N2: 0, O2: 0, Ar: 0 };
        K.canvas(300, (g, W, H, t, dt) => { K.stepAnim(a, dt); GD.mixScene(g, W, H, a.f, t, st, c); }, null,
          'A 24.5 L box at 298 K. N₂, O₂ and Ar are added; each gas gets its own part of a stacked pressure bar, and the total is the sum.');
        K.grid.classList.add('is-side');
        const row = el('div', 'gas-add'); right.appendChild(row);
        const eq = el('div', 'ab-mini gas-sum'); eq.setAttribute('aria-live', 'polite'); right.appendChild(eq);
        const draw = () => { eq.innerHTML = mixLine(c); };
        [['N2', 'Add N<sub>2</sub>'], ['O2', 'Add O<sub>2</sub>'], ['Ar', 'Add Ar']].forEach(([k, l]) => {
          const b = el('button', 'btn btn-sm', l); b.type = 'button';
          b.addEventListener('click', () => { if (c[k] < 20) c[k]++; draw(); }); row.appendChild(b);
        });
        const e = el('button', 'btn btn-sm', 'Empty the box'); e.type = 'button'; e.addEventListener('click', () => { c.N2 = c.O2 = c.Ar = 0; draw(); }); row.appendChild(e);
        // the box starts with N₂ in it (no slide starts blank, teacher 2026-12-16); Next step adds O₂, then Ar
        const AIR = [{ N2: 12, O2: 0, Ar: 0 }, { N2: 12, O2: 6, Ar: 0 }, { N2: 12, O2: 6, Ar: 2 }];
        Object.assign(c, AIR[0]);
        S.stepper([{ state: 1 }, { state: 2 }], i => { Object.assign(c, AIR[i + 1]); a.target = i + 1; draw(); });
        K.cur().mix = c;   // dev
        draw();
      } },
      'p6-fraction': { load() {
        const st = GD.state(), a = K.anim(); K.cur().anim = a;
        K.canvas(300, (g, W, H, t, dt) => { K.stepAnim(a, dt); GD.mixScene(g, W, H, a.f, t, st, { N2: 12, O2: 6, Ar: 2 }, { hi: a.f > 0.5 ? 'O2' : null }); }, null,
          'The box of air: 60 N₂, 30 O₂ and 10 Ar particles, 0.0100 mol each. The O₂ part of the pressure bar is outlined: 0.30 atm of the 1.00 atm total.');
        K.steps([
          { state: 1, eqn: 'n<sub>total</sub> = 0.600 mol + 0.300 mol + 0.100 mol = 1.000 mol' },
          { state: 1, eqn: 'mole fraction of O<sub>2</sub> = ' + fr('0.300 ' + x('mol'), '1.000 ' + x('mol')) + ' = 0.300' },
          { state: 1, eqn: '<i>P</i><sub>O<sub>2</sub></sub> = 0.300 × 1.00 atm = <b>0.300 atm</b>' }
        ], a, { reserve: true, stack: true });
      } },
      'p6-real': { load() { show(340, GD.realScene, 1, 'Two boxes with the same number of particles at the same temperature. An ideal gas reads 1.00 atm. Beside it, NH₃ molecules attract one another (dashed lines), hit the walls more softly and read below 1.00 atm.'); } },
      'p6-turn': { load() { practice(PRAC_PARTIAL); } },
      // Part 7
      'p7-collect': { load() { show(350, (g, W, H, f, t, st) => GD.waterScene(g, W, H, f, t, st, 'collect'), 3, 'Hydrogen peroxide over black manganese(IV) oxide bubbles O₂ through a tube into an upturned gas tube in a trough of water. The tube fills with gas, then it is moved until the water inside and outside are level. A close-up shows O₂ and a few water molecules in the tube; a bar splits the 100.5 kPa room pressure into O₂ and water vapour.', null, { slow: 1.4 }); } },
      'p7-temp': { load() {
        // teacher, 2026-12-08: the picture takes the whole stage; the sum of the pressures sits above it, the slider under it
        const st = GD.state(), o = { T: 15 }, a = K.anim(); K.cur().anim = a;
        const eq = el('div', 'ab-mini gas-sum gas-sum-top'); eq.setAttribute('aria-live', 'polite'); left.appendChild(eq);
        K.canvas(430, (g, W, H, t, dt) => { K.stepAnim(a, dt); GD.waterScene(g, W, H, 3, t, st, 'temp', o); }, null,
          'N₂ collected in a tube in a trough of water on a hot plate, with a temperature probe in the water. As the water warms, more water molecules are in the gas tube and the water vapour takes a bigger share of the room pressure; a bar splits the 100.5 kPa room pressure into N₂ and water vapour.');
        const ctl = el('div', 'gas-ctl'); left.appendChild(ctl);
        const id = 'gas-wt'; const lab = el('label', 'gas-ctl-lab', 'Water temperature'); lab.htmlFor = id;
        const rng = el('input', 'gas-range'); rng.type = 'range'; rng.min = 15; rng.max = 30; rng.step = 1; rng.value = 15; rng.id = id;
        const out = el('output', 'gas-ctl-val'); out.setAttribute('aria-live', 'polite');
        ctl.append(lab, rng, out);
        const set = T => { o.T = T; rng.value = T; out.textContent = T + ' °C'; const pv = GD.VAP[T]; eq.innerHTML = '<i>P</i><sub>room</sub> = <i>P</i><sub>N<sub>2</sub></sub> + <i>P</i><sub>H<sub>2</sub>O</sub> &nbsp;·&nbsp; 100.5 kPa = ' + (100.5 - pv).toFixed(2) + ' kPa + <b>' + pv.toFixed(2) + ' kPa</b>'; };
        const PRE = [15, 22, 30];
        const steps = S.stepper([{ state: 1 }, { state: 2 }], i => set(PRE[i + 1]));
        rng.addEventListener('input', () => set(+rng.value));
        void steps;
        set(15);
      } },
      'p7-example': { load() { oneExample({
        q: 'In the simulation, we collected 45.0 mL of O<sub>2</sub> over water at 22 °C, with the levels matched. The room pressure is 100.5 kPa. How many moles of O<sub>2</sub> did we collect?', h: 350,
        draw: (g, W, H, f, t, st) => GD.waterScene(g, W, H, f, t, st, 'collect'),
        lines: [
          { state: 3, eqn: '<i>P</i><sub>O<sub>2</sub></sub> = 100.5 kPa − 2.64 kPa = 97.9 kPa' },
          { eqn: 'P = ' + kPa2atm('97.9', '0.966') },
          { eqn: 'V = ' + mL2L('45.0', '0.0450') + ' · T = ' + T_('22', '295') },
          { eqn: 'n = ' + fr('PV', 'RT') },
          { eqn: 'n = ' + subst('(0.966 ' + x('atm') + ')(0.0450 ' + x('L') + ')', '(' + R_(true, true, false, true) + ')(295 ' + x('K') + ')', '1.80 × 10<sup>−3</sup> mol O<sub>2</sub>') }
        ],
        aria: 'The gas collection set-up at 22 °C with the levels matched: the room pressure, 100.5 kPa, is O₂ at 97.86 kPa plus water vapour at 2.64 kPa.' }); } },
      'p7-wrong': { load() { show(440, GD.levelsScene, 3, 'A gas tube upturned in a trough of water, room air pushing down on the open water. That push travels through the water, under the mouth of the tube, and pushes up on the water inside the tube. Step 1: the tube is lifted; the water inside rises above the outside level, the gas spreads out, and its pressure is below room pressure. Step 2: the tube is pushed down; the water inside falls below the outside level, the gas is squeezed, and its pressure is above room pressure. Step 3: the levels are matched again and the gas is at room pressure. Bars show the room pressure against the gas pressure, with the water column making up the difference.', null, { slow: 1.3 }); } },
      'p7-turn': { load() { practice(PRAC_WATER); } },
      // Part 8
      'p8-ideas': { load() { const st = GD.state(); S.scene(360, (g, W, H, f, t) => GD.kmtScene(g, W, H, f, t, st), 'Four panels. 1: tiny particles far apart in a big box. 2: two particles collide and bounce apart at the same speed. 3: two particles pass close by on straight paths. 4: cold and hot gases side by side, the hot particles faster.'); } },
      'p8-marks': { load() { show(340, GD.marksScene, 3, 'A bell-shaped distribution curve of first-year calculus marks: number of students against mark, peaking near 65 %. Step 1 shades a thin band at the peak, 62 to 68 %: the average. Step 2 shades the few who aced the exam, 90 % and up. Step 3 shades some of the students who struggled, 45 % and under.'); } },
      // teacher, 2026-12-09: a small Maxwell-Boltzmann (ap-chemistry-12/kinetics/maxwell-boltzmann.html) in this Guide's look,
      // no activation energy. Drag the curve, or the slider under it, to change the temperature.
      'p8-energy': { load() {
        const KE = GD.KE, st = GD.state(), o = { kT: KE.start };
        const c = K.canvas(KE.H, (g, W, H, t) => GD.energyScene(g, W, H, t, st, o.kT), null,
          'Number of molecules against kinetic energy, with the molecules drawn under the curve. Drag the curve or move the temperature slider: hotter, the bell moves right to a higher average energy, spreads out and its peak is lower, and the molecules move faster; colder, it is narrow and tall at a lower average energy.');
        const ctl = el('div', 'gas-ctl'); left.appendChild(ctl);
        const id = 'gas-ke'; const lo = el('label', 'gas-ctl-lab', 'Lower temperature'); lo.htmlFor = id;
        const rng = el('input', 'gas-range'); rng.type = 'range'; rng.min = 0; rng.max = 1000; rng.id = id;
        const hi = el('span', 'gas-ctl-lab', 'Higher temperature');
        ctl.append(lo, rng, hi);
        const set = k => { o.kT = Math.max(KE.min, Math.min(KE.max, k)); rng.value = Math.round((o.kT - KE.min) / (KE.max - KE.min) * 1000); };
        rng.addEventListener('input', () => { o.kT = KE.min + rng.value / 1000 * (KE.max - KE.min); });
        set(KE.start);
        // drag the curve: right is hotter, left is colder
        const cv = c.cv; cv.style.touchAction = 'none';
        const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.w, (e.clientY - r.top) / r.height * c.h]; };
        let drag = null;
        cv.addEventListener('pointerdown', e => {
          const [px, py] = at(e); if (!KE.hit(px, py, c.w, c.h)) return;
          drag = { x: px, kT: o.kT }; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
          cv.style.cursor = 'grabbing'; e.preventDefault();
        });
        cv.addEventListener('pointermove', e => {
          const [px, py] = at(e);
          if (drag) set(drag.kT + (px - drag.x) * KE.perPx(c.w));
          else cv.style.cursor = KE.hit(px, py, c.w, c.h) ? 'grab' : 'default';
        });
        const up = () => { drag = null; cv.style.cursor = 'grab'; };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
        K.cur().energy = { o, set, rng };   // dev: dev/guide-test.js
      } },
      'p8-temp': { load() { show(340, (g, W, H, f, t, st) => GD.speedScene(g, W, H, f, t, st, [{ g: 'N2', T: 300, lab: 'N₂ at 300 K' }, { g: 'N2', T: 1200, lab: 'N₂ at 1200 K', col: '#d9480f' }], { from: -1 }), 1,
        'Number of molecules against molecule speed for N₂. At 300 K the curve peaks near 420 m/s, u_rms 517 m/s. At 1200 K it is lower, wider and shifted right, u_rms 1034 m/s.'); } },
      'p8-gases': { load() { show(340, (g, W, H, f, t, st) => GD.speedScene(g, W, H, f, t, st, [{ g: 'CO2', T: 300 }, { g: 'N2', T: 300 }, { g: 'He', T: 300 }], { vmax: 3000, from: -1 }), 2,
        'Number of molecules against molecule speed at 300 K. CO₂ is narrowest and slowest, u_rms 412 m/s; N₂ 517 m/s; He is the widest and fastest, u_rms 1368 m/s.'); } },
      // teacher, 2026-12-09: four curves on the left (CH₄ cold and hot, then He and Xe at the hot temperature); on the
      // right the equation with a temperature and a molar mass slider, T, M and u_rms growing and shrinking with their values
      'p8-urms': { load() {
        const st = GD.state();
        const SETS = [{ g: 'CH4', T: 300, col: '#7a5cc7', lab: 'CH₄ at 300 K' }, { g: 'CH4', T: 1200, col: '#d9480f', lab: 'CH₄ at 1200 K' },
          { g: 'He', T: 1200, lab: 'He at 1200 K' }, { g: 'Xe', T: 1200, lab: 'Xe at 1200 K' }];
        // teacher, 2026-12-09: the curves come in one at a time, on Next step. The first is there from the start
        // (no slide starts blank, teacher 2026-12-16), so three steps bring the other three
        const a = S.scene(360, (g, W, H, f, t) => GD.speedScene(g, W, H, f, t, st, SETS, { vmax: 5000, scaleSets: SETS, from: -1 }),
          'Number of molecules against molecule speed, four curves: the first from the start, then one per step. CH₄ at 300 K, u_rms 684 m/s. CH₄ at 1200 K, four times the temperature: lower, wider, u_rms 1368 m/s, twice as fast. At 1200 K, He (4.0 g/mol) is the lowest and widest, u_rms 2735 m/s, and Xe (131.3 g/mol) is the tallest and narrowest, u_rms 477 m/s.');
        S.steps([{ state: 1 }, { state: 2 }, { state: 3 }], a);
        K.grid.classList.add('is-side');
        const box = el('div', 'gas-urms'); right.appendChild(box);
        const v = k => '<span class="gas-v" data-v="' + k + '">';
        const eq = el('div', 'gas-urms-eq', v('u') + 'u<sub>rms</sub></span><span class="gas-eqs">=</span>' +
          // a root sign that stretches to the fraction's height, its bar running over the whole fraction
          '<span class="gas-rad"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 62 L18 54 L42 100 L100 0" vector-effect="non-scaling-stroke"/></svg>' +
          '<span class="gas-rad-in">' + fr('3<i>R</i>' + v('T') + '<i>T</i></span>', v('M') + '<i>M</i></span>') + '</span></span>');
        eq.setAttribute('aria-hidden', 'true');
        const out = el('div', 'gas-urms-out'); out.setAttribute('aria-live', 'polite');
        box.append(eq, out);
        const NAMES = { '4.0': 'He', '16.0': 'CH₄', '28.0': 'N₂', '32.0': 'O₂', '39.9': 'Ar', '44.0': 'CO₂', '131.3': 'Xe' };
        const o = { T: 300, M: 16.0 };
        const slider = (id, label, min, max, step, key, fmt) => {
          const ctl = el('div', 'gas-ctl'); box.appendChild(ctl);
          const lab = el('label', 'gas-ctl-lab', label); lab.htmlFor = id;
          const rng = el('input', 'gas-range'); rng.type = 'range'; rng.id = id; rng.min = min; rng.max = max; rng.step = step; rng.value = o[key];
          const val = el('output', 'gas-ctl-val'); val.htmlFor = id;
          ctl.append(lab, rng, val);
          rng.addEventListener('input', () => { o[key] = +rng.value; draw(); });
          return { rng, val, fmt };
        };
        const sT = slider('gas-urms-T', 'Temperature', 100, 1200, 10, 'T', T => T + ' K');
        const sM = slider('gas-urms-M', 'Molar mass', 4.0, 131.3, 0.1, 'M', M => { const k = M.toFixed(1); return k + ' g/mol' + (NAMES[k] ? ' (' + NAMES[k] + ')' : ''); });
        // each letter's size follows its value: from 0.6 × at the smallest to 2 × at the largest
        const size = (x, lo, hi) => (0.6 + 1.4 * (x - lo) / (hi - lo)).toFixed(3) + 'em';
        const U_LO = GD.urms(100, 131.3), U_HI = GD.urms(1200, 4.0);
        function draw() {
          const u = GD.urms(o.T, o.M);
          eq.querySelector('[data-v="T"]').style.fontSize = size(o.T, 100, 1200);
          eq.querySelector('[data-v="M"]').style.fontSize = size(o.M, 4.0, 131.3);
          eq.querySelector('[data-v="u"]').style.fontSize = size(u, U_LO, U_HI);
          sT.val.textContent = sT.fmt(o.T); sM.val.textContent = sM.fmt(o.M);
          out.innerHTML = 'u<sub>rms</sub> = <b>' + Math.round(u) + ' m/s</b>';
        }
        draw();
        K.cur().urms = { o, T: sT.rng, M: sM.rng, eq, out };   // dev: dev/guide-test.js
      } },
      'p8-dev': { load() { show(310, GD.deviationScene, 2, 'Two boxes of real gases. At high pressure, crowded N₂ molecules take up a real share of the space. At low temperature, slow water molecules attract one another and clump together.'); } },
      'p8-turn': { load() { practice(PRAC_KMT); } }
    };
  };
})();
