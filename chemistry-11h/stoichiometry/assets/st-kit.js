/* StKit: the stage pieces every Stoichiometry and Solutions Guide shares (Chemistry 11H, Unit 4).
   A Guide's own file (st-guide.js, st-guide-2.js) calls StKit(K) inside window.AbGuideMore(K), where K is the Acids and
   Bases controller's kit (acids-bases/assets/ab-guide.js), and gets back:
   - scene / steps / stepper / cards / opt: a picture driven by Next step, and the stepper (the equation box keeps the
     height of its tallest line, so the picture never changes size as equations appear: teacher, 2026-12-02)
   - qty / molFrac / volFrac / concFrac / blue: unit analysis pieces (SolUI.ua): units and substance on every value, the
     units that cancel struck through. The crossing out is the last check (teacher, 2026-12-03): a worked calculation shows
     every unit as it is built, and UI.stepper adds one last step that strikes the ones that cancel (see ab-ui.js)
   - calc(o): a worked calculation laid out top to bottom (teacher, 2026-12-02): the problem, its balanced equation, the
     unit analysis growing one factor per step, then the bridge (StDraw.bridge) following it. The mole ratio is blue in
     the chain, on the bridge, and on the coefficients it uses.
   - practice(items, o): Your turn problems, typed and checked; a right value with the wrong significant figures is still
     right, with a note (teacher, 2026-12-01). "Show the answer" works through it one line at a time. o.show: questions
     and "Show the answer" only (see StPractice below). */
(function (global) {
  'use strict';
  // ---------- practice: typed answers that check themselves ----------
  // StPractice.render(host, items) needs only StChem (st-chem.js), so a Guide outside this unit can use it too (the
  // Solubility Guide, after its concentration and dilution review). StKit's practice() calls it; balanceItem uses shower.
  // item: { q (html), unit (html), answer, sig, work: [html lines], hint, sigNote (html: replaces the sig fig note) }
  // Problems with parts (Guide 3): an item { lead: html } starts problem 1, 2, …; the items after it are its parts
  // (a), (b), … A part can be a choice instead of a number: { pick: [labels], correct: index, q, why, hint }.
  // o.show (teacher, 2026-12-07): questions and "Show the answer" only, no answer box, Check or choice buttons. Students
  // work in their notebooks and the class checks on the board, so the list stays short and the answer reads from the
  // back of the room (.st-prac.is-show). Use it for a practice set that a teacher works through with the class.
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  function render(host, items, o) {
    const show = !!(o && o.show);
    const list = el('div', 'st-prac' + (show ? ' is-show' : '')); host.appendChild(list);
    const item = (it, i, lab) => show ? showItem(it, lab || (i + 1) + '.') : it.pick ? pickItem(it, lab) : numberItem(it, i, lab);
    if (items.some(it => it.lead)) {
      let n = 0, part = 0, grp = null;
      items.forEach(it => {
        if (it.lead) { n++; part = 0; grp = el('div', 'st-group'); grp.appendChild(el('p', 'st-lead', n + '. ' + it.lead)); list.appendChild(grp); return; }
        grp.appendChild(item(it, null, '(' + 'abcdefghijklmnopqrstuvwxyz'[part++] + ')'));
      });
      return list;
    }
    items.forEach((it, i) => list.appendChild(item(it, i)));
    return list;
  }
  // show mode: the question, then "Show the answer" under it. A choice shows the right one and its reason.
  function showItem(it, lab) {
    const box = el('div', 'st-item st-show-only');
    box.appendChild(el('p', 'st-item-q', lab + ' ' + it.q));
    if (it.pick) box.appendChild(el('p', 'st-opts', it.pick.map(o => '<span>' + o + '</span>').join(''))); // the choices, to pick from in the notebook
    const lines = it.work || (it.pick ? ['<b>' + it.pick[it.correct] + '</b>' + (it.why ? '. ' + it.why : '')] : []);
    const sh = shower(box, lines);
    box.append(sh.button, sh.work);
    return box;
  }
  // a choice that checks itself: green with the reason, or red with a hint
  function pickItem(it, lab) {
    const box = el('div', 'st-item st-pick');
    box.appendChild(el('p', 'st-item-q', lab + ' ' + it.q));
    const row = el('div', 'st-item-row'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', lab + ' ' + it.q.replace(/<[^>]+>/g, ''));
    const say = el('p', 'st-say'); say.setAttribute('aria-live', 'polite');
    it.pick.forEach((label, k) => {
      const b = el('button', 'btn btn-sm st-pick-opt', label); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        row.querySelectorAll('.st-pick-opt').forEach(q => q.setAttribute('aria-pressed', q === b ? 'true' : 'false'));
        const ok = k === it.correct;
        box.classList.remove('is-right', 'is-wrong'); box.classList.add(ok ? 'is-right' : 'is-wrong');
        say.innerHTML = ok ? '<b>✓ Correct.</b> ' + it.why : '<b>✗ Not quite.</b> ' + (it.hint || '');
      });
      row.appendChild(b);
    });
    box.append(row, say);
    return box;
  }
  // the crossing out is the last check (teacher, 2026-12-03): the working shows every unit, and when it has unit
  // analysis, one more click after the last line strikes the units that cancel
  function shower(box, lines) {
    const check = lines.some(l => /ua-step/.test(l) && /ua-x/.test(l));
    const work = el('div', 'st-work ab-calc' + (check ? ' ua-hold' : '')); work.hidden = true;
    const b = el('button', 'btn btn-sm st-show', 'Show the answer'); b.type = 'button';
    let n = 0;
    b.addEventListener('click', () => {
      work.hidden = false; n++;
      if (n > lines.length) { work.classList.add('ua-checked'); b.hidden = true; return; }
      work.innerHTML = lines.slice(0, n).map(l => '<div class="ab-calc-line">' + l + '</div>').join('');
      if (n < lines.length) b.textContent = 'Next line';
      else if (check) b.textContent = 'Cross out the units';
      else b.hidden = true;
    });
    return { button: b, work };
  }
  function numberItem(it, i, lab) {
    const box = el('div', 'st-item');
    lab = lab || (i + 1) + '.';
    box.appendChild(el('p', 'st-item-q', lab + ' ' + it.q));
    const row = el('div', 'st-item-row');
    const id = 'st-in-' + Math.random().toString(36).slice(2, 8);
    const inp = el('input', 'st-in'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.id = id;
    inp.setAttribute('aria-label', 'Answer to question ' + lab.replace(/\.$/, '') + (it.unit ? ', in ' + it.unit.replace(/<[^>]+>/g, '') : '')); // Q and Ksp have no unit
    const unit = el('span', 'st-unit', it.unit);
    const bc = el('button', 'btn btn-sm primary', 'Check'); bc.type = 'button';
    const say = el('p', 'st-say'); say.setAttribute('aria-live', 'polite');
    const sh = shower(box, it.work);
    row.append(inp, unit, bc, sh.button);
    box.append(row, say, sh.work);
    function run() {
      const r = global.StChem.check(inp.value, { answer: it.answer, sig: it.sig, tol: it.tol });
      box.classList.remove('is-right', 'is-wrong', 'is-sig');
      if (r.state === 'blank') { say.innerHTML = 'Type a number first, e.g. 0.0556 or 6.47e3.'; return; }
      if (r.state === 'right') { box.classList.add('is-right'); say.innerHTML = '<b>✓ Correct.</b>'; }
      else if (r.state === 'sigfig') {
        box.classList.add('is-right', 'is-sig');
        say.innerHTML = '<b>✓ Correct value.</b> ' + (it.sigNote || 'Check your significant figures: the given data has ' + it.sig + ', so we write ' + global.StChem.fmt(it.answer, it.sig) + ' ' + it.unit + '.');
      } else { box.classList.add('is-wrong'); say.innerHTML = '<b>✗ Not quite.</b> ' + (it.hint || ''); }
    }
    bc.addEventListener('click', run);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
    return box;
  }
  global.StPractice = { render };

  global.StKit = function (K) {
    const CH = global.StChem, D = global.StDraw;
    const { UI, U, el, left, right, footR } = K;
    const h = CH.html, M = CH.molar, x = U.x, fr = U.frac;

    // a picture driven by Next step: the line's state moves the picture (as the Acids and Bases Guides)
    // slow: how many times longer each step takes than usual (a scene with a lot happening in one step)
    function scene(hgt, draw, aria, slow) {
      const a = K.anim(); K.cur().anim = a;
      K.canvas(hgt, (g, W, H, t, dt) => { K.stepAnim(a, dt / (slow || 1)); draw(g, W, H, a.f, t); }, () => K.tap(a), aria);
      return a;
    }
    const steps = (lines, a) => K.steps(lines, a, { reserve: true });
    // a stepper with its own onStep
    // o: more UI.stepper options (e.g. { check: false }: the section strikes its own cancelled units)
    function stepper(lines, onStep, host, o) {
      const c = K.cur(); c.lines = lines;
      c.steps = UI.stepper(host || right, lines, Object.assign({ bar: footR, onStep }, o));
      return c.steps;
    }
    const cards = (list, cols) => UI.cards(right, list.map(c => ({ prompt: c[0], options: c[1].map(o => ({ label: o[0], correct: !!o[1] })), why: c[2] })), { cols: cols || 1 });
    const opt = (labels, k) => labels.map((l, i) => [l, i === k]);

    // ---------- unit analysis ----------
    // qty('25.0', 'g', 'NaCl') → "25.0 g NaCl"; with cancel: the unit and substance are struck through
    const qty = (n, unit, f, cancel) => n + ' ' + (cancel ? x(unit + (f ? ' ' + h(f) : '')) : unit + (f ? ' ' + h(f) : ''));
    // molar mass as a factor: grams on top (moles to grams) or moles on top (grams to moles)
    const molFrac = (f, gramsOnTop, cancelTop, cancelBottom) => {
      const g = qty(M(f).toFixed(1), 'g', f, gramsOnTop ? cancelTop : cancelBottom), m = qty('1', 'mol', f, gramsOnTop ? cancelBottom : cancelTop);
      return gramsOnTop ? fr(g, m) : fr(m, g);
    };
    // 1 L / 1000 mL (mL to L) or 1000 mL / 1 L (L to mL)
    const volFrac = (toL, cancelTop, cancelBottom) => toL ? fr(qty('1', 'L', null, cancelTop), qty('1000', 'mL', null, cancelBottom))
      : fr(qty('1000', 'mL', null, cancelTop), qty('1', 'L', null, cancelBottom));
    // a concentration as a factor: c mol f / 1 L (L to moles), or 1 L / c mol f (moles to L)
    const concFrac = (c, f, molOnTop, cancelTop, cancelBottom) => molOnTop ? fr(qty(c, 'mol', f, cancelTop), qty('1', 'L', null, cancelBottom))
      : fr(qty('1', 'L', null, cancelTop), qty(c, 'mol', f, cancelBottom));
    const blue = s => '<span class="st-bridge">' + s + '</span>';
    const co = n => '<b class="st-ratio-coef">' + n + '</b>';
    const fmtH = (v, sig) => CH.fmt(v, sig);

    // ---------- a worked calculation: problem, equation, unit analysis, then the bridge ----------
    // o: { q: html, eqn: html (coefficients the ratio uses wrapped with co()), lines: [{ state, eqn }], ratioStep: the
    //      line index where the mole ratio appears (the coefficients turn blue), spec: StDraw.bridge spec, h: canvas height,
    //      stack: keep every line on screen (a calculation in two lines), bridge: false for no bridge (the titration),
    //      draw: a picture of the problem instead of the bridge, draw(g, W, H, f, t) (Gas Chemistry Part 5.5), aria }
    function calc(o) {
      const q = el('div', 'ab-calc-q st-calc-q', o.q + (o.eqn ? '<div class="ab-mini st-rxn">' + o.eqn + '</div>' : ''));
      left.appendChild(q);
      const a = K.anim(); K.cur().anim = a;
      const c = K.cur(); c.lines = o.lines;
      c.steps = UI.stepper(left, o.lines, { bar: footR, reserve: true, stack: !!o.stack, onStep: i => {
        let st = 0;
        for (let k = 0; k <= i; k++) if (o.lines[k].state != null) st = o.lines[k].state;
        a.target = st;
        q.classList.toggle('is-ratio', o.ratioStep != null && i >= o.ratioStep);
      } });
      if (o.draw) K.canvas(o.h || 170, (g, W, H, t, dt) => { K.stepAnim(a, dt); o.draw(g, W, H, a.f, t); }, () => K.tap(a), o.aria);
      else if (o.bridge !== false) K.canvas(o.h || 170, (g, W, H, t, dt) => { K.stepAnim(a, dt); D.bridge(g, W, H, o.spec, a.f); }, () => K.tap(a), o.aria);
      return a;
    }

    // ---------- practice: typed answers that check themselves (StPractice, above; the Solubility Guide uses it too) ----------
    function practice(items, o) {
      if (!(o && o.balance)) { global.StPractice.render(right, items, o); return; }
      const list = el('div', 'st-prac'); right.appendChild(list);
      items.forEach((it, i) => list.appendChild(balanceItem(it, i)));
    }
    // balance and classify: a box before each formula, and the type of reaction (an item with no type: balance only)
    const TYPE_NAMES = [['synth', 'Synthesis'], ['decomp', 'Decomposition'], ['single', 'Single replacement'], ['double', 'Double replacement'], ['comb', 'Combustion'], ['neut', 'Neutralization']];
    function balanceItem(it, i) {
      const box = el('div', 'st-item');
      const typed = !!it.type;   // no type: balance only (Guide 5, where every reaction is a neutralization)
      box.appendChild(el('p', 'st-item-q', (i + 1) + '. ' + (it.q || (typed ? 'Balance, then name the type.' : 'Balance it.'))));
      const eq = el('div', 'st-baleq'), ins = [];
      it.parts.forEach((f, k) => {
        if (k === it.split) eq.appendChild(el('span', 'st-op', '→'));
        else if (k > 0) eq.appendChild(el('span', 'st-op', '+'));
        const inp = el('input', 'st-in st-coef'); inp.type = 'text'; inp.inputMode = 'numeric'; inp.autocomplete = 'off'; inp.maxLength = 2;
        inp.setAttribute('aria-label', 'Coefficient for ' + f); ins.push(inp);
        const w = el('span', 'st-term'); w.append(inp, el('span', 'st-f', h(f))); eq.appendChild(w);
      });
      const sel = el('select', 'st-type'); sel.setAttribute('aria-label', 'Type of reaction for question ' + (i + 1));
      sel.appendChild(el('option', '', 'Type of reaction…')); sel.firstChild.value = '';
      TYPE_NAMES.forEach(([k, t]) => { const o = el('option', '', t); o.value = k; sel.appendChild(o); });
      const row = el('div', 'st-item-row');
      const bc = el('button', 'btn btn-sm primary', 'Check'); bc.type = 'button';
      const balanced = it.coefs.map((c, k) => (c === 1 ? '' : c + ' ') + h(it.parts[k])).reduce((s, t, k) => s + (k === 0 ? '' : k === it.split ? ' → ' : ' + ') + t, '');
      const sh = shower(box, [balanced].concat(typed ? [TYPE_NAMES.find(t => t[0] === it.type)[1] + ': ' + it.why] : it.why ? [it.why] : []));
      if (typed) row.appendChild(sel);
      row.append(bc, sh.button);
      const say = el('p', 'st-say'); say.setAttribute('aria-live', 'polite');
      box.append(eq, row, say, sh.work);
      bc.addEventListener('click', () => {
        const got = ins.map(n => n.value.trim() === '' ? 1 : +n.value.trim());
        const coefOk = got.every((v, k) => v === it.coefs[k]);
        const multiple = !coefOk && got.every(v => v > 0 && Number.isInteger(v)) && (() => { const r = got[0] / it.coefs[0]; return r > 1 && got.every((v, k) => Math.abs(v / it.coefs[k] - r) < 1e-9); })();
        const typeOk = !typed || sel.value === it.type;
        box.classList.remove('is-right', 'is-wrong', 'is-sig');
        box.classList.add(coefOk && typeOk ? 'is-right' : 'is-wrong');
        say.innerHTML = coefOk && typeOk ? '<b>✓ Correct.</b>'
          : '<b>✗ Not quite.</b> ' + (coefOk ? 'The coefficients are right. Check the type.' : multiple ? 'It balances, but use the smallest whole numbers.' : (it.hint || 'Count each kind of atom on both sides.')) + (coefOk || typeOk || !sel.value ? '' : ' Check the type too.');
      });
      return box;
    }

    return { CH, D, h, M, x, fr, scene, steps, stepper, cards, opt, qty, molFrac, volFrac, concFrac, blue, co, fmtH, calc, practice, TYPE_NAMES };
  };
})(window);
