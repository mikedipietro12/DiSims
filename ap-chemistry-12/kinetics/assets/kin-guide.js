/* Kinetics Guide 1 stage sections (guide-1.html): AP Chemistry 12, Unit 1, Parts 1.1 to 1.5 on one page. Loads before
   ap-chemistry-12/acids-bases/assets/ab-guide.js, which calls window.AbGuideMore(kit) and adds these to its sections
   (the same controller as the Acids and Bases and Gas Chemistry Guides).
   Plan: the teacher's "Kinetics Plan" (DISCOVERY.md); build plan docs/designpowers/plans/2026-12-10-guide-1-plan.md.
   Pictures: KinDraw (kin-draw.js, kin-draw-2.js), drawn 520 wide and scaled to the stage. Numbers: KinChem (kin-chem.js).
   Practice: questions and "Show the answer" only (StKit practice with show: true), our own problems in Hebden's shape. */
(function () {
  'use strict';
  const D = window.KinDraw, KC = window.KinChem;
  const PW = 520;   // every scene is drawn 520 wide
  const q = new URLSearchParams(location.search);

  window.AbGuideMore = function (K) {
    const { UI, U, el, top, left, right, footL } = K;
    const S = window.StKit(K);
    const { x, fr, blue, practice } = S;
    const chain = U.chain;
    const sci = (v, n) => KC.sciHTML(v, n);

    // ---------- a scene on the stage: drawn 520 wide, scaled to the stage's 760 ----------
    // draw(g, W, H, t, dt, c); host: the left column by default; pw: a wider picture than 520 (a wide slide)
    function pic(h, draw, aria, host, pw) {
      pw = pw || PW;
      const k = K.W / pw;
      const c = K.canvas(Math.round(h * k), (g, W, H, t, dt) => { g.scale(k, k); draw(g, pw, h, t, dt, c); }, null, aria, null, host);
      c.ph = h; c.pw = pw;
      // a point on the canvas in picture units
      c.at = e => { const r = c.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * pw, (e.clientY - r.top) / r.height * h]; };
      return c;
    }
    // a picture that plays each Next step once: draw(g, W, H, n, e, t), n the state, e seconds since it began
    // (stepping back shows a state as it ends, without playing it again). Set .n from the stepper.
    function playPic(h, draw, aria) {
      const st = { n: 0, at: 0, t0: -1e9 };
      st.c = pic(h, (g, W, H, t) => {
        if (st.n !== st.at) { st.t0 = st.n > st.at ? t : -1e9; st.at = st.n; }
        draw(g, W, H, st.at, t - st.t0, t);
      }, aria);
      return st;
    }
    // a picture driven by Next step (the newest line that names a state)
    // o: stepper options, and pw (the picture's width, as pic)
    function stepPic(h, draw, aria, lines, host, o) {
      const a = K.anim(); K.cur().anim = a;
      const { pw, ...so } = o || {};
      pic(h, (g, W, H, t, dt) => { K.stepAnim(a, dt); draw(g, W, H, a.f, t); }, aria, host, pw);
      if (lines) K.steps(lines, a, Object.assign({ reserve: true }, so));
      return a;
    }
    // a run the students start: "Start" (then "Run again") under the picture. u = seconds since Start, or null.
    // ?run in the address starts every run at once (screenshots, dev checks).
    // run.place(c, x, y, anchor): "Start" sits on the picture itself at (x, y) in picture units (anchor 'right' or
    // 'center'), where the picture is waiting to run; once started it leaves the picture and "Run again" is under it.
    function runner(label) {
      const run = { t0: q.has('run') ? 0 : null, last: 0, on: null };
      const b = el('button', 'btn primary kin-start', run.t0 == null ? (label || 'Start') : 'Run again'); b.type = 'button';
      b.setAttribute('data-keep', 'skip');
      run.start = () => {
        run.t0 = run.last; b.textContent = 'Run again'; b.hidden = false;
        if (run.on) { const f = document.activeElement === run.on; run.on.remove(); run.on = null; if (f) b.focus(); }
      };
      b.addEventListener('click', run.start);
      footL.appendChild(b);
      run.u = t => { run.last = t; return run.t0 == null ? null : t - run.t0; };
      run.btn = b;
      run.place = (c, x, y, anchor) => {
        if (run.t0 != null) return;
        const cv = c.cv, wrap = cv.parentNode, on = el('button', 'btn primary kin-start kin-start-on is-' + (anchor || 'center'), label || 'Start');
        on.type = 'button'; on.setAttribute('data-keep', 'skip'); on.addEventListener('click', run.start);
        wrap.classList.add('kin-has-start'); wrap.appendChild(on); run.on = on; b.hidden = true;
        const put = () => {
          if (!on.isConnected) { ro.disconnect(); return; }
          const cr = cv.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
          on.style.left = (cr.left - wr.left + x / c.pw * cr.width) + 'px';
          on.style.top = (cr.top - wr.top + y / c.ph * cr.height) + 'px';
        };
        const ro = new ResizeObserver(put); ro.observe(cv); put();
      };
      K.cur().run = run;   // dev: dev/guide-test.js
      return run;
    }
    // hover over, tap or arrow-key to a reading on a live graph; it.hover is the reading (s), it.si its series
    function liveGraph(c, it) {
      const cv = c.cv, live = el('p', 'sr-only'); live.setAttribute('aria-live', 'polite'); it.live = live;
      cv.parentNode.appendChild(live);
      cv.tabIndex = 0; cv.classList.add('kin-graph');
      cv.setAttribute('aria-label', (cv.getAttribute('aria-label') || '') + ' Use the left and right arrow keys to step through the readings.');
      const set = v => { it.hover = v ? v.t : null; it.si = v ? v.si : null; };
      cv.addEventListener('pointermove', e => { if (it.pinned || e.pointerType === 'touch') return; set(D.pick(it.gi, ...c.at(e))); });
      cv.addEventListener('pointerleave', () => { if (!it.pinned) set(null); });
      cv.addEventListener('click', e => {
        const v = D.pick(it.gi, ...c.at(e));
        if (!v) { it.pinned = false; set(null); return; }
        if (it.pinned && it.hover === v.t && it.si === v.si) { it.pinned = false; set(null); } else { it.pinned = true; set(v); }
      });
      cv.addEventListener('keydown', e => {
        const gi = it.gi; if (!gi || !gi.series.length) return;
        const si = it.si != null ? it.si : 0, ts = gi.series[si].ts, i = it.hover == null ? -1 : ts.indexOf(it.hover);
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault(); e.stopPropagation();
          const j = clamp(i + (e.key === 'ArrowRight' ? 1 : -1), 0, ts.length - 1);
          it.pinned = true; it.si = si; it.hover = ts[j];
        } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && gi.series.length > 1) {
          e.preventDefault(); e.stopPropagation();
          const s2 = (si + (e.key === 'ArrowDown' ? 1 : gi.series.length - 1)) % gi.series.length, t2 = gi.series[s2].ts;
          it.si = s2; it.hover = t2[Math.min(Math.max(0, i), t2.length - 1)]; it.pinned = true;
        } else if (e.key === 'Escape') { it.pinned = false; set(null); }
      });
      K.cur().graph = it;   // dev
      return it;
    }
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    // one prediction card on the right; pick: also start the run
    function card(prompt, opts, correct, why, onPick) {
      return UI.card(right, { prompt, options: opts.map((o, i) => ({ label: o, correct: i === correct })), why, onPick });
    }
    // a list of cards: [prompt, [labels], correct index, why]
    function cardList(list, cols) {
      return UI.cards(right, list.map(c => ({ prompt: c[0], options: c[1].map((o, i) => ({ label: o, correct: i === c[2] })), why: c[3] })), { cols: cols || 1 });
    }
    // the stage stacks top to bottom (teacher 2026-12-10): the given (a balanced equation, a problem) in the top strip,
    // the picture in the middle, the question card or the working under it. No picture-beside-cards split.
    // a worked problem's question moves up to the top strip, over the picture
    const qTop = () => { const q = left.querySelector('.ab-calc-q'); if (q) top.appendChild(q); };
    // a worked problem that keeps the size of all its lines from the first step, so it can sit centred on the stage
    // without moving as each line comes in. Measured again when the stage changes size (presentation view) and once
    // the fonts load.
    function holdWorking() {
      const box = left.querySelector('.ab-calc'), lines = K.cur().lines;
      if (!box || !lines) return;
      const measure = () => {
        if (!box.isConnected) { ro.disconnect(); return; }
        const ghost = box.cloneNode(false);
        ghost.innerHTML = lines.filter(l => l.eqn).map(l => '<div class="ab-calc-line">' + l.eqn + '</div>').join('');
        Object.assign(ghost.style, { position: 'absolute', visibility: 'hidden', minWidth: '', minHeight: '', width: 'max-content', maxWidth: box.parentNode.clientWidth + 'px' });
        ghost.removeAttribute('aria-live');
        box.parentNode.appendChild(ghost);
        box.style.minWidth = Math.min(ghost.offsetWidth, box.parentNode.clientWidth) + 'px';
        box.style.minHeight = ghost.offsetHeight + 'px';
        ghost.remove();
      };
      const ro = new ResizeObserver(measure); ro.observe(left);
      if (document.fonts) document.fonts.ready.then(measure);
    }

    // ---------- mechanisms: each step a row of species; species that cancel are struck; intermediates dashed ----------
    const sp = ([c, f], role) => '<span class="kin-sp' + (role ? ' is-' + role : '') + '" data-f="' + f + '">' + (c > 1 ? c + ' ' : '') + f +
      (role ? '<span class="kin-role">' + (role === 'inter' ? 'intermediate' : 'catalyst') + '</span>' : '') + '</span>';
    const side_ = (list, mark) => list.map(s => sp(s, mark ? mark(s[1]) : null)).join('<span class="kin-op"> + </span>');
    const eqHTML = (l, r, mark) => side_(l, mark) + '<span class="kin-arrow"> → </span>' + side_(r, mark);
    // o: { hide: a step shown as ??? until its reveal, show: rows shown from the start, overall: the given equation on top,
    //      seq: what each Next step adds: 'row' (the next step), 'reveal' (the hidden step), 'sum', 'strike', 'overall',
    //      'roles' (intermediates and catalysts marked), 'mark:<formula>' (one species marked in every step), 'cx' (complexes),
    //      'five' (a step for o.five's picture only); onStep(n): told each time the lines change }
    function mech(m, o) {
      o = o || {};
      const box = el('div', 'kin-mech'); left.appendChild(box);
      const R = KC.roles(m).roles, all = m.steps.length;
      function render(n) {
        const done = o.seq.slice(0, n);
        const rows = (o.show || 0) + done.filter(s => s === 'row').length, revealed = done.indexOf('reveal') >= 0;
        const sum = done.indexOf('sum') >= 0, strike = done.indexOf('strike') >= 0, over = done.indexOf('overall') >= 0, roles = done.indexOf('roles') >= 0;
        const marks = done.filter(s => /^mark:/.test(s)).map(s => s.slice(5)), cx = done.filter(s => s === 'cx').length;
        const role = f => roles && R[f] ? (R[f] === 'intermediate' ? 'inter' : 'cat') : marks.indexOf(f) >= 0 ? 'inter' : null;
        // o.five: { a: the picture's anim, its state the number of Next steps taken }
        if (o.onStep) o.onStep(n);
        if (o.five) o.five.a.target = n;
        // o.pic: a picture above the lines that hides once the steps are added; the lines take its room, much bigger
        if (o.pic) { o.pic.cv.parentNode.style.display = sum ? 'none' : ''; box.classList.toggle('is-big', sum); }   // the lines take the picture's room: much bigger (teacher 2026-12-14)
        let h = '';
        if (o.overall) h += '<div class="kin-mech-given">' + eqHTML(m.overall.l, m.overall.r) + '</div>';
        m.steps.forEach((s, i) => {
          if (i >= rows) return;
          const hidden = o.hide === i && !revealed;
          h += '<div class="kin-mech-row' + (hidden ? ' is-hidden' : '') + '"><span class="kin-mech-n">Step ' + (i + 1) + '</span><span class="kin-mech-eq">' +
            (hidden ? '<span class="kin-q">? ? ?</span>' : eqHTML(s.l, s.r, role)) + '</span>' +
            (s.tag ? '<span class="kin-tag is-' + s.tag + '">' + s.tag + '</span>' : '') +
            (s.cx && i < cx ? '<span class="kin-cx">activated complex: <b>' + s.cx + '</b></span>' : '') + '</div>';
        });
        if (sum) {
          const L = [], Rr = [];
          m.steps.forEach(s => { L.push(...s.l); Rr.push(...s.r); });
          const both = f => L.some(s => s[1] === f) && Rr.some(s => s[1] === f) && Math.abs(KC.roles(m).net[f] || 0) < 1e-9;
          const st = f => strike && both(f);
          const term = s => '<span class="kin-sp' + (st(s[1]) ? ' is-x' : '') + '">' + (s[0] > 1 ? s[0] + ' ' : '') + s[1] + '</span>';
          h += '<div class="kin-mech-sum"><span class="kin-mech-n">Add</span><span class="kin-mech-eq">' + L.map(term).join('<span class="kin-op"> + </span>') + '<span class="kin-arrow"> → </span>' + Rr.map(term).join('<span class="kin-op"> + </span>') + '</span></div>';
        }
        if (over) h += '<div class="kin-mech-over"><span class="kin-mech-n">Overall</span><span class="kin-mech-eq">' + eqHTML(m.overall.l, m.overall.r) + '</span></div>';
        box.innerHTML = h;
      }
      const lines = o.seq.map(() => ({}));
      K.cur().lines = lines;
      K.cur().steps = UI.stepper(left, lines, { bar: K.footR, onStep: i => render(i + 1) });
      K.cur().mech = { box, render };   // dev
      render(K.cur().steps.index);
      return box;
    }

    // ---------- Part 1.1 ----------
    const REVIEW_Q = ['What is a reaction? What are the different parts? Can you write one from memory?',
      'What is an example of a “fast” reaction? What about a “slow” reaction?',
      'What is a “rate”? What are some examples outside of chemistry?',
      'How and why do we need to measure rates in chemistry? Can you think of a practical example?'];
    const MG_Q = 'A 0.84 g strip of Mg reacts completely in HCl in 3.5 min. What is the rate of the reaction, in g Mg/min and in mol Mg/s?';
    const ZN_Q = 'Zn reacts with an acid at 0.150 g Zn/s. How long does it take 12.0 g of Zn to react?';

    // cu: the copper penny in HNO₃, measured every way (p11-copper), instead of a different reaction for each sensor
    function sensorSection(key, cu) {
      const Sn = cu ? KC.cuSensor(key) : KC.sensor(key), run = runner('Start'), it = { hover: null }, scene = cu ? D.copperScene : D.sensorScene;
      const c = pic(330, (g, W, H, t) => scene(g, W, H, key, run.u(t), it),
        Sn.name + ': ' + Sn.what + '. ' + Sn.rxn + '. The graph shows ' + Sn.yl + ' against time.');
      // no rates hover here: the graph only shows what each sensor reads (teacher 2026-12-10)
      run.place(c, D.GB.x + D.GB.w, D.GB.y - 22, 'right');   // over the empty graph's top right corner
      top.appendChild(el('div', 'kin-rxn', Sn.rxn));
      card('Before we run it: will the reading go up or down?', ['Up', 'Down'], Sn.up ? 0 : 1, Sn.why, () => { if (run.t0 == null) run.start(); });
    }

    // ---------- Part 1.2: one factor (a demo above its particles), with "Which is faster?" first ----------
    // the factor demos: no questions (teacher 2026-12-10). The balanced equation sits at the top, Start sits on the
    // picture between the two set-ups, and the class watches both the beakers and the particles react.
    // [equation, picture description, Start's place in picture units]
    const FACTOR = {
      surface: ['CaCO₃(s) + 2 HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)',
        'A sea shell and the same mass of CaCO₃ powder in HCl. The powder fizzes hard and is used up in about 18 s; the shell fizzes slowly and barely shrinks. Below, as particles: H₃O⁺ hits only the CaCO₃ on the outside of the solid; when a hit reacts, that CaCO₃ leaves the solid and a CO₂ molecule floats up and out.', [260, 80]],
      temp: ['HCO₃⁻(aq) + H₃O⁺(aq) → CO₂(g) + 2 H₂O(l)',
        'An Alka-Seltzer tablet in 10 °C water and in 40 °C water. The warm one fizzes faster and is used up first. Below, as particles: H₃O⁺ and HCO₃⁻ move faster when warm; when they collide hard enough they react, making H₂O and a CO₂ that floats out.', [260, 80]],
      pressure: ['H₂(g) + I₂(g) → 2 HI(g)',
        'The same H₂ and violet I₂ gas in a 100 mL syringe and pushed into 50 mL. The violet fades faster in the 50 mL syringe as the I₂ is used up. Below, as particles: in half the room they collide more often, and each hard enough collision of H₂ with I₂ makes two HI.', [260, 112]],
      conc: ['Mg(s) + 2 HCl(aq) → MgCl₂(aq) + H₂(g)',
        'Mg ribbon in 0.50 M and 2.0 M HCl. The ribbon in 2.0 M HCl fizzes harder and is used up first. Below, as particles: four times as many H₃O⁺ hit the Mg; when a hit reacts, that Mg leaves the metal and an H₂ floats up and out.', [260, 80]],
      cat: ['2 H₂O₂(aq) → 2 H₂O(l) + O₂(g)',
        'H₂O₂ alone and with a pinch of MnO₂. With MnO₂ it fizzes hard and the glowing splint bursts into flame. Below, as particles: H₂O₂ that hits the MnO₂ breaks down to H₂O and O₂ floats out; the MnO₂ is left as it was. Alone, none break down while we watch.', [260, 96]]
    };
    function factor(key) {
      const [rxn, aria, at] = FACTOR[key], run = runner('Start'), st = {};
      const c = pic(340, (g, W, H, t) => D.factorScene(g, W, H, key, run.u(t), st), aria);
      top.appendChild(el('div', 'kin-rxn', rxn));
      run.place(c, at[0], at[1]);
      K.cur().world = st;   // dev
    }
    const PHASE = [
      ['Zn(s) + HCl(aq)', 1, 'A solid and a solution: the reaction happens only on the surface of the zinc.'],
      ['H₂(g) + Cl₂(g)', 0, 'Both are gases, so they are mixed in one phase.'],
      ['Ag⁺(aq) + Cl⁻(aq)', 0, 'Both are dissolved in the same solution.'],
      ['C(s) + O₂(g)', 1, 'A solid and a gas: the reaction happens only on the surface of the carbon.'],
      ['CH₄(g) + O₂(g)', 0, 'Both are gases, so they are mixed in one phase.'],
      ['Fe(s) + S(s)', 1, 'Two solids: they react only where their surfaces touch.']
    ];

    // ---------- practice sets ----------
    const PRAC_11 = [
      { q: 'A 2.50 g piece of CaCO₃ reacts completely in 4.0 min. What is the average rate, in g CaCO₃/min and in mol CaCO₃/s?',
        work: ['rate = ' + fr('2.50 g CaCO₃', '4.0 min') + ' = <b>0.63 g CaCO₃/min</b>',
          chain(fr('0.63 ' + x('g CaCO₃'), '1 ' + x('min')), fr('1 mol CaCO₃', '100.1 ' + x('g CaCO₃')), fr('1 ' + x('min'), '60 s')) + ' = <b>1.0 × 10<sup>−4</sup> mol CaCO₃/s</b>'] },
      { q: 'Mg reacts at 0.0120 g Mg/s. How long does it take 1.50 g of Mg to react?',
        work: [chain('1.50 ' + x('g Mg'), fr('1 s', '0.0120 ' + x('g Mg'))) + ' = <b>125 s</b>'] },
      { q: 'N₂ + 3 H₂ → 2 NH₃. NH₃ is made at 0.024 mol NH₃/s. How fast is H₂ used?',
        work: [chain(fr('0.024 ' + x('mol NH₃'), '1 s'), blue(fr('3 mol H₂', '2 ' + x('mol NH₃')))) + ' = <b>0.036 mol H₂/s</b>'] },
      { q: 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O. Propane burns at 0.50 g C₃H₈/s. How many grams of CO₂ are made each second?',
        work: [chain(fr('0.50 ' + x('g C₃H₈'), '1 s'), fr('1 ' + x('mol C₃H₈'), '44.0 ' + x('g C₃H₈')), blue(fr('3 ' + x('mol CO₂'), '1 ' + x('mol C₃H₈'))), fr('44.0 g CO₂', '1 ' + x('mol CO₂'))) + ' = <b>1.5 g CO₂/s</b>'] },
      { q: '[N₂O₅] is 0.0200 mol/L at 0 s, 0.0169 mol/L at 100 s and 0.0142 mol/L at 200 s. What is the average rate between 100 s and 200 s?',
        work: ['rate = ' + fr('(0.0142 − 0.0169) mol/L', '(200 − 100) s') + ' = <b>−2.7 × 10<sup>−5</sup> mol/L·s</b>', 'The rate is negative because N₂O₅ is a reactant: it is used up.'] },
      { q: 'On a graph of [product] against time, the tangent at 30 s passes through (0 s, 0.10 mol/L) and (60 s, 0.46 mol/L). What is the instantaneous rate at 30 s?',
        work: ['rate = slope of the tangent = ' + fr('(0.46 − 0.10) mol/L', '(60 − 0) s') + ' = <b>0.0060 mol/L·s</b>'] }
    ];
    const PRAC_12 = [
      { lead: 'Zn(s) + 2 HCl(aq) → ZnCl₂(aq) + H₂(g). What happens to the rate, and why?' },
      { q: 'The acid is cooled.', pick: ['Faster', 'Slower', 'No change'], correct: 1, why: 'The particles move slower, so they collide less often and fewer collisions have enough energy.' },
      { q: 'More concentrated HCl is used.', pick: ['Faster', 'Slower', 'No change'], correct: 0, why: 'More H₃O⁺ in the same volume, so more hit the zinc each second.' },
      { q: 'The zinc is powdered.', pick: ['Faster', 'Slower', 'No change'], correct: 0, why: 'More surface area, so more of the zinc can be hit at once.' },
      { q: 'H₂ gas is taken away as it forms.', pick: ['Faster', 'Slower', 'No change'], correct: 2, why: 'H₂ is a product. Taking it away does not change how often the reactants collide.' },
      { q: 'Water is added to the acid.', pick: ['Faster', 'Slower', 'No change'], correct: 1, why: 'The acid is diluted: fewer H₃O⁺ in each litre, so fewer hit the zinc each second.' },
      { q: 'Rank from fastest to slowest at room temperature: C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O · H⁺(aq) + OH⁻(aq) → H₂O(l) · 2 NO(g) + O₂(g) → 2 NO₂(g)',
        work: ['<b>H⁺ + OH⁻</b> is fastest: oppositely charged ions in solution, with no bonds to break.', '<b>2 NO + O₂</b> is next: only a few bonds to break.', '<b>C₃H₈ + 5 O₂</b> is slowest: many strong bonds must break.'] },
      { q: 'Why does a pile of kindling catch fire faster than one log made of the same wood?',
        work: ['The kindling has far more surface area, so more O₂ can hit the wood each second.'] },
      { q: 'Raising the temperature speeds up a reaction mainly because…', pick: ['the particles collide more often', 'more collisions have at least the activation energy', 'the activation energy gets lower'], correct: 1,
        why: 'Collisions rise only a little; the share of collisions with enough energy rises a lot.' },
      { q: 'Is H₂(g) + Cl₂(g) → 2 HCl(g) homogeneous or heterogeneous? What about Fe(s) + S(s) → FeS(s)?',
        work: ['H₂ + Cl₂: <b>homogeneous</b> (one phase, both gases).', 'Fe + S: <b>heterogeneous</b> (two solids: surface area matters).'] }
    ];
    const PRAC_13 = [
      { q: 'Write ΔH for 2 H₂(g) + O₂(g) → 2 H₂O(g) + 484 kJ. Is it exothermic or endothermic?', work: ['ΔH = <b>−484 kJ</b>: the heat term is on the right, so heat is released. <b>Exothermic.</b>'] },
      { q: 'Rewrite with a heat term: CaCO₃(s) → CaO(s) + CO₂(g), ΔH = +178 kJ', work: ['<b>CaCO₃(s) + 178 kJ → CaO(s) + CO₂(g)</b>: ΔH is positive, so heat is taken in, on the left.'] },
      { q: 'An exothermic reaction happens in a beaker of water. The water gets…', pick: ['warmer', 'cooler'], correct: 0, why: 'Heat leaves the reaction (the system) and goes into the water (the surroundings).' },
      { q: 'A slow reaction has a rate of 4.0 × 10⁻³ mol/s at 25 °C. Estimate its rate at 45 °C and at 15 °C.',
        work: ['45 °C: two 10 °C rises, 4.0 × 10<sup>−3</sup> mol/s × 2 × 2 = <b>1.6 × 10<sup>−2</sup> mol/s</b>', '15 °C: one 10 °C drop, 4.0 × 10<sup>−3</sup> mol/s ÷ 2 = <b>2.0 × 10<sup>−3</sup> mol/s</b>'] },
      { q: 'On a PE diagram, the reactants are at 50 kJ, the activated complex at 130 kJ and the products at 20 kJ. Find Ea(forward), Ea(reverse) and ΔH.',
        work: ['Ea(forward) = 130 kJ − 50 kJ = <b>80 kJ</b>', 'Ea(reverse) = 130 kJ − 20 kJ = <b>110 kJ</b>', 'ΔH = 20 kJ − 50 kJ = <b>−30 kJ</b>'] },
      { q: 'Two particles collide with more than enough kinetic energy. Can they still not react?', work: ['<b>Yes.</b> If they hit with the wrong orientation, they bounce apart unchanged.'] },
      { q: 'A reaction has a high Ea and a large negative ΔH. It is…', pick: ['fast and exothermic', 'slow and exothermic', 'slow and endothermic'], correct: 1,
        why: 'A high Ea means few collisions get over the hill (slow); a negative ΔH means heat is released (exothermic).' }
    ];
    const PRAC_14 = [
      { lead: 'Step 1 (slow): NO₂ + NO₂ → NO₃ + NO · Step 2 (fast): NO₃ + CO → NO₂ + CO₂' },
      { q: 'What is the overall reaction?', work: ['NO₃ cancels, and one NO₂ cancels: <b>NO₂ + CO → NO + CO₂</b>'] },
      { q: 'Which species is an intermediate?', work: ['<b>NO₃</b>: made in step 1, then used in step 2.'] },
      { q: 'Which step is rate-determining?', work: ['<b>Step 1</b>, the slow step.'] },
      { q: 'What is the activated complex of each step?', work: ['Step 1: NO₂ + NO₂ → <b>N₂O₄</b>', 'Step 2: NO₃ + CO → <b>NCO₄</b>'] },
      { lead: 'Step 1: A + C → AC · Step 2: AC + B → AB + C' },
      { q: 'Which species is the catalyst, and which is the intermediate?', work: ['Catalyst: <b>C</b> (used in step 1, made again in step 2).', 'Intermediate: <b>AC</b> (made in step 1, used in step 2).'] },
      { q: 'What is the overall reaction?', work: ['<b>A + B → AB</b>'] },
      { q: '2 NO + Br₂ → 2 NOBr happens in two steps. Step 1 is NO + Br₂ → NOBr₂. What is step 2?', work: ['Step 2 must use NOBr₂ and the second NO: <b>NOBr₂ + NO → 2 NOBr</b>'] },
      { q: 'The catalyst is taken out of a catalyzed reaction. Does the reaction stop?', work: ['<b>No.</b> It goes back to the uncatalyzed path, with a higher Ea, so it is slower.'] },
      { q: 'A catalyst speeds up one of the fast steps of a mechanism, but not the slow step. The overall rate…', pick: ['goes up a lot', 'stays about the same'], correct: 1,
        why: 'The slow step still sets the overall rate.' },
      { q: 'Does a catalyst change ΔH?', work: ['<b>No.</b> The reactants and products have the same energies; only the path between them changes.'] }
    ];

    // ---------- the sections ----------
    return {
      // ===== Part 1.1 =====
      // the four questions alone on the stage; the first Next step fades them out and the sparkler and nail in,
      // then each step lights one part of the equation (state 1 = the examples, 2 to 6 = the parts)
      'p11-review': { load() {
        const ol = el('ol', 'kin-qs kin-review-qs');
        REVIEW_Q.forEach(s => ol.appendChild(el('li', '', s)));
        let wrap = null;
        const a = stepPic(330, (g, W, H, f, t) => {
          const e = clamp(f, 0, 1);
          ol.style.opacity = 1 - e; ol.style.visibility = e >= 1 ? 'hidden' : '';
          if (wrap) wrap.cv.style.opacity = e;
          D.reviewScene(g, W, H, t, Math.max(0, f - 1));
        }, 'A sparkler burning in seconds beside a nail rusting over weeks: both are iron reacting with oxygen. Then 4 Fe(s) + 3 O₂(g) → 2 Fe₂O₃(s), its parts lit one at a time: reactants, product, the arrow, the coefficients, the states.',
          [{ state: 1 }, { state: 2 }, { state: 3 }, { state: 4 }, { state: 5 }, { state: 6 }]);
        wrap = K.cur().canvases[K.cur().canvases.length - 1];
        wrap.cv.style.opacity = 0;
        wrap.cv.parentNode.classList.add('kin-review');
        wrap.cv.parentNode.appendChild(ol);
        K.cur().review = { a, ol };   // dev
      } },
      'p11-rate': {
        tabs: [['life', 'Everyday rates'], ['mg', 'Rate of a reaction'], ['zn', 'Time from a rate']],
        load(tab) {
          // the question alone, then one everyday rate around it per Next step, then four near-rates in the corners,
          // then a last step marks those four "not a rate". The question alone is the opening picture: it stays
          // (teacher 2026-12-16), an exception to "no slide starts blank"
          if (tab === 'life') {
            const rates = D.LIFE.filter(l => !l.not), nots = D.LIFE.filter(l => l.not), say = l => l.name + ' in ' + l.unit;
            stepPic(380, (g, W, H, f, t) => D.rateIntro(g, W, H, f, t), '“What is a rate?” in the middle, with rates from everyday life around it: ' +
              rates.map(say).join(', ') + '. Then, in the corners, four that are not rates: ' + nots.map(say).join(', ') + '.',
              D.LIFE.concat([0]).map((l, i) => ({ state: i + 1 })), null, { pw: D.LIFE_W });
            return;
          }
          const a = K.anim(); K.cur().anim = a;
          pic(290, (g, W, H, t, dt) => { K.stepAnim(a, dt); D.rateScene(g, W, H, a.f, tab); }, tab === 'zn' ? 'Zinc in acid with a stopwatch: 12.0 g used up in 80 s.' : 'A strip of Mg in HCl with a stopwatch: 0.84 g used up in 3.5 min.');
          if (tab === 'mg') K.work([
            { state: 0, eqn: 'rate = ' + fr('change in amount', 'change in time') },
            { state: 1, eqn: 'rate = ' + fr('0.84 g Mg', '3.5 min') + ' = 0.24 g Mg/min' },
            { state: 1, eqn: chain(fr('0.24 ' + x('g Mg'), '1 ' + x('min')), fr('1 mol Mg', '24.3 ' + x('g Mg')), fr('1 ' + x('min'), '60 s')) + ' = 1.6 × 10<sup>−4</sup> mol Mg/s' }
          ], a, MG_Q);
          else K.work([{ state: 1, eqn: chain('12.0 ' + x('g Zn'), fr('1 s', '0.150 ' + x('g Zn'))) + ' = 80.0 s' }], a, ZN_Q);
          qTop();
        }
      },
      'p11-stoich': {
        tabs: [['water', '2 H₂ + O₂ → 2 H₂O'], ['ammonia', 'N₂ + 3 H₂ → 2 NH₃']],
        // big type: the question on top, the balanced equation large and centred, the working centred in the space left
        load(tab) {
          K.grid.classList.add('kin-stoich');
          if (tab === 'water') K.work([
            { eqn: chain(fr('0.86 ' + x('mol H₂O'), '1 min'), blue(fr('1 mol O₂', '2 ' + x('mol H₂O')))) + ' = 0.43 mol O₂/min' }
          ], null, 'Water is made at 0.86 mol H₂O/min. How fast is O₂ used?<div class="ab-mini st-rxn">2 H₂ + O₂ → 2 H₂O</div>');
          else K.work([
            { eqn: chain(fr('0.090 ' + x('mol H₂'), '1 s'), blue(fr('2 mol NH₃', '3 ' + x('mol H₂')))) + ' = 0.060 mol NH₃/s' },
            { eqn: chain(fr('0.090 ' + x('mol H₂'), '1 s'), blue(fr('2 ' + x('mol NH₃'), '3 ' + x('mol H₂'))), fr('17.0 g NH₃', '1 ' + x('mol NH₃'))) + ' = 1.0 g NH₃/s' }
          ], null, 'H₂ is used at 0.090 mol H₂/s. How many grams of NH₃ are made each second?<div class="ab-mini st-rxn">N₂ + 3 H₂ → 2 NH₃</div>');
          holdWorking();
        }
      },
      'p11-graph': {
        tabs: [['data', 'The readings'], ['draw', 'Draw the other side']],
        load(tab) {
          // the question on top, the graph across the stage with its readings already on it (no slide starts blank,
          // teacher 2026-12-16); one Next step each: the line, the equation. Going back shows that step as it ends,
          // without playing it again.
          if (tab === 'data') {
            top.appendChild(el('p', 'kin-stage-q', 'Is this a graph of a reactant or a product?'));
            const it = { hover: null }, a = K.anim(), at = { n: 0, t0: -1e9 };
            K.cur().anim = a;
            pic(400, (g, W, H, t) => {
              if (a.target !== at.n) { at.t0 = a.target > at.n && a.f !== a.target ? t : -1e9; at.n = a.target; }   // a.f = target: a dev jump (?steps), no replay
              D.h2Steps(g, W, H, at.n + 1, t - at.t0, it, { still: true });   // no rates hover here: that is the next section
            }, '[H₂] against time: 2.45, 1.55, 1.00, 0.68, 0.47, 0.36 and 0.26 mol/L every 100 s from 0 to 600 s. Last, the equation H₂(g) + I₂(g) → 2 HI(g), with H₂ marked as a reactant: it is used up.', null, 680);
            K.steps([{ state: 1 }, { state: 2 }], a, { reserve: true });
            return;
          }
          // draw the other side: the students draw with a mouse or a finger, then the real shape draws in over theirs
          const st = { strokes: [], reveal: -1, t: 0 };
          const c = pic(320, (g, W, H, t) => { st.t = t; D.drawScene(g, W, H, st.strokes, st.reveal < 0 ? 0 : ease(clamp((t - st.reveal) / 1.6, 0, 1))); },
            'A blank graph of [HI] (0 to 5.0 mol/L) against time for drawing on. After “Show the real curve”, the real curve draws in: [HI] rises quickly from 0, then levels off near 4.4 mol/L at 600 s.');
          const cv = c.cv; cv.style.touchAction = 'none'; cv.classList.add('kin-draw');
          let cur = null;
          const inBox = ([px, py]) => { const b = D.H2G.b; return [clamp(px, b.x, b.x + b.w), clamp(py, b.y, b.y + b.h)]; };
          cv.addEventListener('pointerdown', e => { cur = [inBox(c.at(e))]; st.strokes.push(cur); try { cv.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ } e.preventDefault(); });
          cv.addEventListener('pointermove', e => { if (cur) cur.push(inBox(c.at(e))); });
          const up = () => { cur = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
          const bShow = el('button', 'btn primary', 'Show the real curve'), bMe = el('button', 'btn', 'Draw it for me'), bClr = el('button', 'btn', 'Clear');
          [bShow, bMe, bClr].forEach(b => { b.type = 'button'; b.setAttribute('data-keep', 'skip'); });
          bShow.addEventListener('click', () => { st.reveal = st.t; });
          bMe.addEventListener('click', () => {   // a guess: a curve that rises and levels off, roughly
            const b = D.H2G.b, s = []; for (let i = 0; i <= 40; i++) { const u = i / 40; s.push([b.x + u * b.w, b.y + b.h - b.h * 0.8 * (1 - Math.pow(1 - u, 2.2))]); }
            st.strokes.push(s);
          });
          bClr.addEventListener('click', () => { st.strokes.length = 0; st.reveal = -1; });
          const row = el('div', 'kin-btns'); row.append(bShow, bMe, bClr); footL.appendChild(row);
          K.cur().draw = st;   // dev
        }
      },
      'p11-inst': { load() {
        const a = K.anim(); K.cur().anim = a;
        const it = { hover: null, last: -1 }, PIN = [null, 100, 400, 600];
        // the graph across the stage; each Next step pins a reading, and the readout over the graph gives both rates there
        // (no side list: it only repeated that readout, teacher 2026-12-10)
        const c = pic(330, (g, W, H, t, dt) => {
          K.stepAnim(a, dt);
          if (a.target !== it.last) { it.last = a.target; it.hover = PIN[a.target]; it.pinned = it.hover != null; }
          D.h2Steps(g, W, H, 2, 99, it);
        }, '[H₂] against time, every reading and the line through them. Next step picks the readings at 100 s, 400 s and 600 s; each shows the average rate from 0 s and the instantaneous rate there.', null, 680);
        liveGraph(c, it);
        K.steps([{ state: 1 }, { state: 2 }, { state: 3 }], a, { reserve: true });
      } },
      'p11-four': {
        tabs: [['all', 'All four'], ['temp', 'Rate and temperature'], ['time', 'Rate and time'], ['table', 'Table 1'], ['vol', 'Volume of H₂']],
        load(tab) {
          const it = { hover: null };
          const c = pic(tab === 'all' ? 380 : 340, (g, W, H) => D.fourScene(g, W, H, tab, it),
            tab === 'all' ? 'Four data sets: reaction rate against temperature; rate against time; a table of [A] and [B] for A → B; volume of H₂ collected against time for three acid concentrations. Click one to make it larger.'
              : { temp: 'Reaction rate against temperature: about 12.5 at 18 °C, 17.5 at 28 °C, 31.5 at 42 °C and 50 at 49 °C.', time: 'Rate in cm³/s against time: 0 at 0 s, 9 from 10 to 30 s, then falling to 0 at 80 s.', table: 'Table 1, A → B: at 0.00, 1.00, 3.50, 7.00 and 12.00 min, [A] is 0.050, 0.040, 0.030, 0.020, 0.010 mol/L and [B] is 0.00, 0.010, 0.020, 0.030, 0.040 mol/L.', vol: 'Volume of H₂ collected against time for 0.750 M, 1.00 M and 1.50 M acid; each levels off near 42 mL, sooner in stronger acid.' }[tab]);
          if (tab === 'all') {
            c.cv.classList.add('is-tap');
            c.cv.addEventListener('click', e => { const [px, py] = c.at(e), b = (it.boxes || []).find(b => px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h); if (b) { const t = top.querySelector('[data-k="' + b.k + '"]'); if (t) t.click(); } });
          }
          if (tab === 'vol') liveGraph(c, it);
        }
      },
      'p11-measure': {
        // the teacher's order (2026-12-10); temperature, not in that list, stays last
        tabs: ['mass', 'co2', 'o2', 'cond', 'color', 'ph', 'temp'].map(k => [k, KC.sensor(k).name]),
        load(tab) { sensorSection(tab); }
      },
      'p11-copper': {
        // one reaction, every sensor that can follow it: a pressure sensor in place of CO₂ and O₂ (teacher 2026-12-14)
        tabs: KC.CU_SENSORS.map(S => [S.key, S.name]),
        load(tab) { sensorSection(tab, true); }
      },
      'p11-prac': { load() { practice(PRAC_11, { show: true }); } },

      // ===== Part 1.2 =====
      // the six factors, one per Next step, each with its small looping picture: it comes in large in the middle and stays
      // there; the next step sends it to its place (faded) as the next one comes in. A seventh step: all six at full
      // (teacher 2026-12-10).
      'p12-list': { load() {
        const T = [['p12-surface', 'Surface area', 'surface', 'One cube breaks into 8 cubes, then 27: more faces on the outside.'],
          ['p12-temp', 'Temperature', 'temp', 'Particles in a box shake harder and faster as a thermometer rises.'],
          ['p12-nature', 'Nature of the reactants', 'nature', 'Bohr diagrams of Li and K: one outer electron each, much farther from the nucleus in K.'],
          ['p12-pressure', 'Pressure', 'pressure', 'A piston pushes into a tube: the same particles zip around in less room.'],
          ['p12-conc', 'Concentration', 'conc', 'A beaker of water with more and more H⁺ ions.'],
          ['p12-cat', 'Catalysts', 'cat', 'A catalyst breaks a molecule apart and is left unchanged.']];
        const grid = el('div', 'kin-tiles'); grid.style.position = 'relative'; left.appendChild(grid);
        const tiles = T.map(([id, s, key, aria], i) => {
          const a = el('a', 'kin-tile has-pic is-off'); a.href = '#' + id; grid.appendChild(a);
          // drawn at twice the picture's size, so it stays sharp while it is shown large
          K.canvas(D.ICON_H * 2, (g, W, H, t) => { g.scale(2, 2); D.factorIcon(g, D.ICON_W, D.ICON_H, key, t); }, null, aria, D.ICON_W * 2, a);
          a.appendChild(el('span', 'kin-tile-lab', '<span class="kin-tile-n">' + (i + 1) + '</span>' + s));
          return a;
        });
        // step i (0 to 5): factor i large in the middle of the grid, the earlier ones in their places and faded;
        // the next step sends it to its place and brings the next one in. Step 6: all six in place, at full.
        // The first factor is there from the start (no slide starts blank, teacher 2026-12-16).
        // Tiles not yet shown keep their space (is-off), so the grid never moves.
        let cur = -1;
        const big = t => {
          const k = Math.min(grid.clientWidth * 0.62 / t.offsetWidth, grid.clientHeight * 0.92 / t.offsetHeight, 2.6);
          const dx = grid.clientWidth / 2 - (t.offsetLeft + t.offsetWidth / 2), dy = grid.clientHeight / 2 - (t.offsetTop + t.offsetHeight / 2);
          return 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')';
        };
        const show = (i, fwd) => {
          const all = i >= T.length;
          tiles.forEach((t, k) => {
            const on = k <= i, centre = k === i && !all;
            if (centre && t.classList.contains('is-off') && fwd) {   // comes in: fade up already large, no flight
              t.style.transition = 'none'; t.style.transform = big(t); t.classList.remove('is-off'); void t.offsetWidth; t.style.transition = '';
            }
            t.classList.toggle('is-off', !on);
            t.classList.toggle('is-dim', on && !all && k < i);
            t.classList.toggle('is-intro', centre);
            t.style.transform = centre ? big(t) : '';
          });
          cur = i;
        };
        new ResizeObserver(() => {
          if (!(cur >= 0 && cur < T.length && grid.isConnected)) return;
          const t = tiles[cur], tr = t.style.transition; t.style.transition = 'none'; t.style.transform = big(t); void t.offsetWidth; t.style.transition = tr;
        }).observe(grid);
        S.stepper(T.map(() => ({})), (i, ln, fwd) => show(i + 1, fwd || i < 0), left);
        K.cur().tiles = tiles;   // dev
      } },
      'p12-surface': {
        tabs: [['demo', 'Chunk or powder'], ['states', 'Which state is fastest?'], ['phase', 'Homogeneous or heterogeneous?']],
        load(tab) {
          if (tab === 'demo') {
            factor('surface');
            return;
          }
          if (tab === 'states') {   // (aq) > (g) > (l) > (s), one per Next step, fastest first (teacher 2026-12-10)
            top.appendChild(el('p', 'kin-stage-q', 'Which state reacts fastest?'));
            stepPic(300, (g, W, H, f, t) => D.statesScene(g, W, H, f, t),
              'Four states, fastest to slowest: ions in water (aq), then gases (g), then liquids (l), then solids (s). Each shows its particles moving: ions spread through water meeting often, gas molecules moving fast, liquid particles close and sliding slowly, solid particles locked in place with only the outside ones exposed.',
              [{ state: 1 }, { state: 2 }, { state: 3 }, { state: 4 }], null, { pw: 720 });
            return;
          }
          cardList(PHASE.map(([s, k, why]) => [s, ['Homogeneous', 'Heterogeneous'], k, why]), 2);
        }
      },
      'p12-temp': { load() { factor('temp'); } },
      'p12-nature': {
        tabs: [['metals', 'Li, Na and K'], ['bonds', 'Bonds to break']],
        load(tab) {
          if (tab === 'metals') {
            // no question (teacher 2026-12-10): the equation at the top, Start in the gap between the beakers and the atoms
            const run = runner('Start');
            const c = pic(330, (g, W, H, t) => D.factorScene(g, W, H, 'nature', run.u(t), {}), 'Li, Na and K in water: Li fizzes slowly, Na faster, K fastest and catches fire. Under each, its atom: the outer electron is farther from the nucleus in each one.');
            top.appendChild(el('div', 'kin-rxn', '2 M(s) + 2 H₂O(l) → 2 MOH(aq) + H₂(g)'));
            top.appendChild(el('p', 'kin-rxn-sub', 'M is Li, Na or K'));
            run.place(c, 260, 166);
          } else {
            const two = el('div', 'kin-rxn-two');
            two.append(el('div', 'kin-rxn', 'Fe²⁺(aq) + Ce⁴⁺(aq) → Fe³⁺(aq) + Ce³⁺(aq)'), el('div', 'kin-rxn', 'C₃H₈(g) + 5 O₂(g) → 3 CO₂(g) + 4 H₂O(g)'));
            top.appendChild(two);
            pic(270, (g, W, H, t) => D.bondsScene(g, W, H, t), 'Left: Fe²⁺ and Ce⁴⁺, one electron moves from Fe²⁺ to Ce⁴⁺: fast at room temperature. Right: C₃H₈ and 5 O₂, with 10 and 5 bonds to break: very slow at room temperature.');
          }
        }
      },
      'p12-pressure': { load() { factor('pressure'); } },
      'p12-conc': { load() { factor('conc'); } },
      'p12-cat': { load() { factor('cat'); } },
      'p12-collide': { load() {
        const run = runner('Start'), st = {};
        const c = pic(300, (g, W, H, t) => D.crowdScene(g, W, H, run.u(t), st, false), 'A box of H₂ and I₂ molecules at 300 K. Collisions and effective collisions are counted; a yellow flash marks each effective collision, which makes two HI.');
        run.place(c, D.BOX_MID[0], D.BOX_MID[1]);   // the middle of the particle box
        // no question here (teacher 2026-12-10): the class watches the counts
        K.cur().world = st;
      } },
      'p12-orient': {
        tabs: [['lined', 'Lined up'], ['not', 'Not lined up']],
        // three reactions colliding at once, with no caption (teacher 2026-12-10): lined up they react, not lined up they bounce
        load(tab) { pic(380, (g, W, H, t) => D.orientScene(g, W, H, t, tab === 'lined'), tab === 'lined' ? 'Three collisions at the same moment, each lined up with the right atoms touching: H₂ + I₂ → 2 HI, NO + O₃ → NO₂ + O₂ and CO + NO₂ → CO₂ + NO. Each one reacts and the products fly apart.' : 'The same three pairs collide at the same moment, but the wrong way round: H₂ end on to I₂, the O of NO into O₃, the O of CO into NO₂. They all bounce apart unchanged.', null, 640); }
      },
      'p12-energy': {
        tabs: [['lined', 'Hard enough'], ['slow', 'Too slow'], ['heat', 'Heated']],
        load(tab) {
          if (tab !== 'heat') { pic(290, (g, W, H, t) => D.closeScene(g, W, H, t, tab, true), tab === 'lined' ? 'H₂ and I₂ collide lined up with energy above Ea: they react.' : 'H₂ and I₂ collide lined up but slowly, with energy below Ea: they bounce apart.'); return; }
          const run = runner('Start'), st = {};
          const c = pic(300, (g, W, H, t) => D.crowdScene(g, W, H, run.u(t), st, true), 'H₂ and I₂ at 300 K, then heated to 600 K: collisions rise a little, effective collisions rise a lot.');
          run.place(c, D.BOX_MID[0], D.BOX_MID[1]);   // the middle of the particle box
          card('Heated from 300 K to 600 K: which goes up more?', ['Collisions per second', 'Effective collisions per second'], 1, 'Collisions go up by about 1.4 ×, but the share with enough energy goes from about 3% to 17%.', () => { if (run.t0 == null) run.start(); });
          K.cur().world = st;
        }
      },
      'p12-prac': { load() { practice(PRAC_12, { show: true }); } },

      // ===== Part 1.3 =====
      'p13-pe': { load() {
        stepPic(300, (g, W, H, f) => D.bondScene(g, W, H, f), 'Potential energy of two H atoms against the distance between them. As they come together the energy drops 436 kJ to the bond; pulling them apart takes 436 kJ back.',
          [{ state: 1, eqn: '2 H → H₂ + 436 kJ' }, { state: 2, eqn: 'H₂ + 436 kJ → 2 H' }]);
      } },
      'p13-dh': {
        tabs: [['exo', 'Exothermic'], ['endo', 'Endothermic']],
        load(tab) {
          const exo = tab === 'exo';
          stepPic(280, (g, W, H, f) => D.dhScene(g, W, H, tab, f), exo ? 'PE diagram for CH₄ + 2 O₂ → CO₂ + 2 H₂O: the products are 890 kJ lower; ΔH = −890 kJ; the surroundings get warmer.' : 'PE diagram for N₂ + O₂ → 2 NO: the products are 181 kJ higher; ΔH = +181 kJ; the surroundings get cooler.',
            exo ? [{ state: 1, eqn: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O + 890 kJ' }, { state: 1, eqn: 'ΔH = −890 kJ' }, { state: 2, eqn: 'surroundings: warmer' }]
              : [{ state: 1, eqn: 'N₂ + O₂ + 181 kJ → 2 NO' }, { state: 1, eqn: 'ΔH = +181 kJ' }, { state: 2, eqn: 'surroundings: cooler' }], null, { stack: true });
          // no question under it (teacher 2026-12-14)
        }
      },
      'p13-ke': { load() {
        const o = { T: 25 };
        const c = pic(300, (g, W, H) => D.keScene(g, W, H, o.T), 'The kinetic energy curve, stretched to show the tail past Ea. Moving the temperature from 25 °C to 35 °C moves the curve right and flattens it; the share past Ea doubles.');
        const ctl = el('div', 'gas-ctl kin-ctl'), lab = el('label', 'gas-ctl-lab', 'Temperature'), rng = el('input', 'gas-range'), out = el('output', 'gas-ctl-val');
        lab.htmlFor = rng.id = 'kin-ke-T'; rng.type = 'range'; rng.min = 25; rng.max = 35; rng.step = 1; rng.value = 25; out.htmlFor = 'kin-ke-T'; out.textContent = '25 °C';
        rng.addEventListener('input', () => { o.T = +rng.value; out.textContent = o.T + ' °C'; c.cv.setAttribute('aria-label', 'The kinetic energy curve at ' + o.T + ' °C; fraction with at least Ea: ' + KC.sci(KC.frac(KC.EA, o.T + 273)) + '.'); });
        ctl.append(lab, rng, out); left.appendChild(ctl);
        // no question under it (teacher 2026-12-14)
        K.cur().ke = { o, rng };   // dev
      } },
      'p13-ea': {
        tabs: [['bounce', 'Not enough energy'], ['just', 'Just enough'], ['extra', 'More than enough']],
        load(tab) {
          pic(300, (g, W, H, t) => D.eaScene(g, W, H, t, tab), { bounce: 'H₂ and I₂ climb the PE hill but run out of kinetic energy before the top, and roll back.', just: 'H₂ and I₂ have just enough energy to reach the activated complex at the top, then go on to make 2 HI.', extra: 'H₂ and I₂ have more than enough energy: they pass the top quickly and make 2 HI.' }[tab] + ' A bar shows KE and PE: the total stays the same.');
        }
      },
      'p13-side': { load() {
        stepPic(330, (g, W, H, f) => D.sideScene(g, W, H, clamp(f, 0, 1), 0), 'The KE curve on its side beside the PE diagram, on one energy axis. The Ea line runs across both. Heating from 25 °C to 35 °C moves only the KE curve: the share past Ea doubles.',
          [{ state: 0, eqn: '25 °C: Ea = 53 kJ' }, { state: 1, eqn: '35 °C: share past Ea × 2.0' }]);
      } },
      'p13-read': { load() {
        stepPic(290, (g, W, H, f) => D.readScene(g, W, H, f), 'A PE diagram: reactants at 40 kJ, activated complex at 110 kJ, products at 70 kJ.',
          [{ state: 1, eqn: 'Ea(forward) = 110 kJ − 40 kJ = 70 kJ' }, { state: 2, eqn: 'Ea(reverse) = 110 kJ − 70 kJ = 40 kJ' }, { state: 3, eqn: 'ΔH = 70 kJ − 40 kJ = +30 kJ' }], null, { stack: true });
        cardList([
          ['Ea(forward)?', ['110 kJ', '70 kJ', '30 kJ'], 1, 'From the reactants (40 kJ) up to the top (110 kJ): 70 kJ.'],
          ['Ea(reverse)?', ['40 kJ', '70 kJ', '110 kJ'], 0, 'From the products (70 kJ) up to the top (110 kJ): 40 kJ.'],
          ['ΔH?', ['−30 kJ', '+30 kJ', '+70 kJ'], 1, 'Products minus reactants: 70 kJ − 40 kJ = +30 kJ (endothermic).']
        ], 3);   // one row, so the diagram keeps the stage
      } },
      'p13-prac': { load() { practice(PRAC_13, { show: true }); } },

      // ===== Part 1.4 =====
      'p14-why': { load() {
        // the question on top, no answer card (teacher 2026-12-14): the class predicts, then Start shows the counts
        top.appendChild(el('p', 'kin-stage-q', 'Which happens more often: two particles colliding, or three particles colliding at once?'));
        const run = runner('Start'), st = {};
        const c = pic(300, (g, W, H, t) => D.whyScene(g, W, H, run.u(t), st), 'A box of particles A, B and C. Two-particle collisions are counted, and the rare three-particle collisions separately.');
        run.place(c, D.BOX_MID[0], D.BOX_MID[1]);   // the middle of the particle box
        K.cur().world = st;
      } },
      'p14-add': { load() {
        // the overall reaction first (teacher 2026-12-14): in one step all 5 molecules would collide at once, which is
        // impossible, so the picture shows that before the steps come in and add up to the same equation
        const m = KC.MECH.hbr, side = l => l.map(([n, f]) => (n > 1 ? n + ' ' : '') + f).join(' + ');
        top.appendChild(el('div', 'kin-rxn', side(m.overall.l) + ' → ' + side(m.overall.r)));
        // each Next step plays its part once; stepping back shows that part as it ends, without playing it again
        const a = K.anim(), at = { n: 0, t0: -1e9 }; K.cur().anim = a;
        const c = pic(270, (g, W, H, t) => {
          if (a.target !== at.n) { at.t0 = a.target > at.n ? t : -1e9; at.n = a.target; }
          D.fiveScene(g, W, H, at.n, t - at.t0, t);
        }, 'Four HBr molecules and one O₂ molecule. Next step brings all five together at the same moment; the next marks it with a red no sign: five molecules colliding at once is impossible. Then the same molecules react in three steps, each a collision of two molecules: HBr and O₂ make HOOBr; HOOBr and HBr make two HOBr; each HOBr and an HBr make H₂O and Br₂.');
        mech(m, { seq: ['five', 'five', 'row', 'row', 'row', 'sum', 'strike', 'overall'], five: { a }, pic: c });
      } },
      'p14-inter': { load() {
        mech(KC.MECH.hbr, { show: 3, seq: ['mark:HOOBr', 'mark:HOBr'] });
      } },
      'p14-rds': {
        tabs: [['base', 'Step 1 slow'], ['fast2', 'Step 2 faster'], ['fast1', 'Step 1 faster']],
        load(tab) {
          pic(260, (g, W, H, t) => D.rdsScene(g, W, H, t, tab), { base: 'Particles pass three steps in a row; step 1 is slow, so a queue builds before it. About 5 are made every 10 s.', fast2: 'Step 2 is made faster: nothing changes overall; still about 5 every 10 s.', fast1: 'Step 1 is made twice as fast: about 10 are made every 10 s.' }[tab]);
          // no question cards on the faster tabs (teacher 2026-12-14): the counts in the picture show it
        }
      },
      'p14-complex': { load() {
        // animated (teacher 2026-12-14): the step the lines are on plays over and over, atom by atom, its complex named
        // once its line names it. Before the first Next step, step 1's complex is "?"; answering the card plays step 3.
        const st = { n: 0, ans: false, key: '', t0: 0 };
        pic(250, (g, W, H, t) => {
          const k = st.ans ? 2 : Math.max(0, st.n - 1), key = k + (st.n || st.ans ? 'y' : 'n');
          if (key !== st.key) { st.key = key; st.t0 = t; }
          D.complexScene(g, W, H, k, t - st.t0, key.endsWith('y'));
        }, 'One step of the mechanism at a time, played over and over: the reactant molecules collide, their atoms bunch together into the activated complex (in a dashed box, with its formula), then move apart into the products.');
        mech(KC.MECH.hbr, { show: 3, seq: ['cx', 'cx'], onStep: n => { st.n = n; } });
        card('Step 3 is 2 HOBr + 2 HBr. What is its activated complex?', ['H₂O₂Br₂', 'H₄O₂Br₄', 'H₂OBr'], 1, 'Add every atom of the step’s reactants: 4 H, 2 O and 4 Br.', () => { st.ans = true; });
      } },
      'p14-pe': { load() {
        stepPic(290, (g, W, H, f) => D.mechPEScene(g, W, H, f), 'A PE diagram with three humps, one for each step. Step 1 has the highest Ea: it is the slow step.',
          [{ state: 1, eqn: 'step 1: HBr + O₂ → HOOBr (largest Ea: slow)' }, { state: 2, eqn: 'step 2: HOOBr + HBr → 2 HOBr' }, { state: 3, eqn: 'step 3: 2 HOBr + 2 HBr → 2 H₂O + 2 Br₂' }]);
      } },
      'p14-cat': {
        tabs: [['pe', 'PE beside KE'], ['ke', 'KE curve']],
        load(tab) {
          if (tab === 'pe') stepPic(330, (g, W, H, f) => D.sideScene(g, W, H, 0, clamp(f, 0, 1)), 'The PE diagram beside the KE curve. A catalyst gives a new path with a lower hill: Ea drops from 53 kJ to 30 kJ, ΔH stays −40 kJ, and the Ea line drops on both sides.',
            [{ state: 1, eqn: 'with a catalyst: Ea 53 kJ → 30 kJ, ΔH unchanged' }]);
          else pic(300, (g, W, H) => D.keScene(g, W, H, 25, { cat: true }), 'The KE curve with two Ea lines: without a catalyst (53 kJ) and with one (30 kJ). Far more particles have at least the lower Ea.');
        }
      },
      // step 1 is there from the start (no slide starts blank, teacher 2026-12-16); Next step adds steps 2 and 3, then the sum
      'p14-catmech': { load() { mech(KC.MECH.ocl, { show: 1, seq: ['row', 'row', 'sum', 'strike', 'overall', 'roles'] }); } },
      'p14-real': {
        tabs: [['ozone', 'Ozone'], ['converter', 'Catalytic converter'], ['enzyme', 'Enzymes'], ['so3', 'Sulfuric acid'], ['acid', 'Acid catalysis']],
        load(tab) {
          if (tab === 'converter') {
            pic(270, (g, W, H, t) => D.converterScene(g, W, H, t), 'Up close on the Pt surface: CO, O₂ and NO land and stick to the metal. The O₂ splits and each O joins a CO, and two CO₂ leave. Each NO splits into N and O; the two N join and leave as N₂, then the two O join and leave as O₂. The Pt is the same at the end.');
            left.appendChild(el('div', 'kin-mech', '<div class="kin-mech-over"><span class="kin-mech-eq">2 CO + O₂ → 2 CO₂</span></div><div class="kin-mech-over"><span class="kin-mech-eq">2 NO → N₂ + O₂</span></div>'));
            return;
          }
          if (tab === 'enzyme') {
            pic(270, (g, W, H, t) => D.enzymeScene(g, W, H, t), 'Maltose fits into a pocket of the enzyme maltase, its bond breaks, and two glucose leave. The enzyme is unchanged.');
            left.appendChild(el('div', 'kin-mech', '<div class="kin-mech-over"><span class="kin-mech-eq">maltose + H₂O → 2 glucose <span class="kin-tag">catalyst: maltase</span></span></div>'));
            return;
          }
          if (tab === 'acid') {   // each step played, H⁺ the catalyst picked out (teacher 2026-12-14)
            const sc = playPic(270, D.acidCatScene, 'Formic acid, HCOOH, and a red H⁺ marked as the catalyst. Step 1: the H⁺ bonds to the acid (HCOOH₂⁺). Step 2: an H₂O leaves, taking that H with it (HCO⁺ is left). Step 3: the H on the carbon leaves as a new H⁺, so CO, H₂O and H⁺ are left: H⁺ is used, then made again.');
            mech(KC.MECH.formic, { seq: ['row', 'row', 'row', 'sum', 'strike', 'overall', 'roles'], onStep: n => { sc.n = n; }, pic: sc.c });
            return;
          }
          mech(KC.MECH[{ ozone: 'ozone', so3: 'so3', acid: 'formic' }[tab]], { show: KC.MECH[{ ozone: 'ozone', so3: 'so3', acid: 'formic' }[tab]].steps.length, seq: ['sum', 'strike', 'overall', 'roles'] });
        }
      },
      'p14-turn': { load() { mech(KC.MECH.iodide, { show: 3, hide: 1, overall: true, seq: ['reveal', 'sum', 'strike', 'roles'] }); } },
      'p14-prac': { load() { practice(PRAC_14, { show: true }); } },

      // ===== Part 1.5 =====
      'p15-labs': { load() {
        const shelf = el('div', 'kin-shelf'); left.appendChild(shelf);
        const open = el('div', 'kin-open'); open.hidden = true; open.setAttribute('aria-live', 'polite');
        // past rate labs, names cut to initials (teacher 2026-12-14). The PDFs sit in rate-labs/<year>/.
        // Each folder opens to lists by lab type: carbonate & acid, then yeast, then other (only where a year has one).
        const LABS = {
          '2021–22': { acid: [['EG', 'Carbonate Compounds in HCl'], ['PS', 'Acid Strength and Rate']],
                       yeast: [['TB', 'Types of Sugar and Yeast']] },
          '2022–23': { acid: [['VV', 'HCl Concentration and Chalk']], yeast: [] },
          '2023–24': { acid: [['FB', 'Surface Area of Chalk in HCl']], yeast: [['NL', 'Salt and Yeast Fermentation']] },
          '2024–25': { acid: [], yeast: [['AA', 'Pure and Impure Sugars with Yeast'], ['CY', 'Types of Light and Yeast'],
                       ['MO', 'Caffeine and Yeast Fermentation'], ['SL', 'Measuring Wild Yeast'], ['SS', 'Light Wavelength and Yeast']] },
          '2025–26': { acid: [], yeast: [['HG', 'Mold and Yeast Fermentation'], ['PNO', 'Sugar Content from Fermentation Rate']] },
          '2026–27': { acid: [], yeast: [['JG', 'Caffeine Mass and Yeast Fermentation'], ['MX', 'Sound Frequency and Yeast']],
                       other: [['EG', 'Tannic Acid and Amylase'], ['NG & LZ', 'Yogurt Age and Milk Acidification']] }
        };
        const list = (y, items) => !items.length ? '<p class="kin-lab-none">None this year.</p>' :
          '<ul class="kin-lab-list">' + items.map(([ini, t]) => '<li><a href="rate-labs/' + y.replace('–', '-') + '/' +
            encodeURIComponent(ini + ' - ' + t + '.pdf') + '" target="_blank" rel="noopener">' + t + ' <span class="kin-lab-ini">(' + ini.replace('&', '&amp;') + ')</span></a></li>').join('') + '</ul>';
        Object.keys(LABS).forEach(y => {
          const n = LABS[y] ? LABS[y].acid.length + LABS[y].yeast.length + (LABS[y].other || []).length : 0;
          const b = el('button', 'kin-folder', '<span class="kin-folder-tab" aria-hidden="true"></span><span class="kin-folder-y">' + y + '</span><span class="kin-folder-n">' + (n ? n + ' rate lab' + (n > 1 ? 's' : '') : 'Rate labs') + '</span>');
          b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('data-keep', 'skip');
          b.addEventListener('click', () => {
            shelf.querySelectorAll('.kin-folder').forEach(f => f.setAttribute('aria-expanded', String(f === b)));
            open.hidden = false;
            open.innerHTML = !LABS[y] ? '<b>' + y + ':</b> this year\'s rate labs will go here.' :
              '<h3 class="kin-lab-h">Carbonate & Acid</h3>' + list(y, LABS[y].acid) + '<h3 class="kin-lab-h">Yeast</h3>' + list(y, LABS[y].yeast) +
              (LABS[y].other ? '<h3 class="kin-lab-h">Other</h3>' + list(y, LABS[y].other) : '');
          });
          shelf.appendChild(b);
        });
        left.appendChild(open);
      } }
    };
  };
  const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
})();
