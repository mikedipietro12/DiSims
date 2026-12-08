/* Self-test for Guide 6 (redox.html). Run through
   dev/run.html?page=redox.html&test=guide6-test.js&selftest (.claude/scripts/run-page.sh prints the PASS / FAIL lines).
   Checks that every equation and half-reaction balances (atoms and charge, electrons included), that the oxidation
   numbers on the stage add up to each particle's charge, the oxidation-number answers, the spot plate and the
   predictions against the activity order, the rankers, that every section and tab loads and draws, that the teaching
   sections carry no question cards, and that the pictures keep their size as the steps go. */
(function () {
  'use strict';
  const out = [];
  const ok = (cond, msg) => out.push((cond ? 'PASS ' : 'FAIL ') + msg);

  // an equation, from HTML (<sub>, <sup>) or Unicode: atoms and charge on each side; e⁻ counts as charge −1
  const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−' };
  function norm(s) {
    return String(s).replace(/<span class="st-half-x2">.*?<\/span>/g, '').replace(/<[^>]*>(?=\d|[A-Za-z(])?/g, m => /^<\/?(sub|sup)>$/.test(m) ? m : '')
      .replace(/<sub>(\d+)<\/sub>/g, '_$1').replace(/<sup>([^<]+)<\/sup>/g, '^$1')
      .replace(/[₀-₉]+/g, m => '_' + [...m].map(c => SUBS.indexOf(c)).join(''))
      .replace(/[⁰-⁹⁺⁻¹²³]+/g, m => '^' + [...m].map(c => SUPS[c]).join('')).replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function term(t) {
    t = t.trim().replace(/\((aq|s|l|g)\)$/, '');
    const e = /^(\d*)\s*e\^[−-]$/.exec(t);
    if (e) return { atoms: {}, q: -(e[1] ? +e[1] : 1) };
    const m = /^(\d+)\s+(.*)$/.exec(t); let n = 1; if (m) { n = +m[1]; t = m[2]; }
    let q = 0; const c = /\^(\d*)([+−-])$/.exec(t);
    if (c) { q = (c[1] ? +c[1] : 1) * (c[2] === '+' ? 1 : -1); t = t.slice(0, c.index); }
    let i = 0;
    function group() {
      const o = {};
      while (i < t.length) {
        if (t[i] === '(') { i++; const g = group(); i++; const k = num(); Object.keys(g).forEach(x => { o[x] = (o[x] || 0) + g[x] * k; }); }
        else if (t[i] === ')') return o;
        else { const x = /^[A-Z][a-z]?/.exec(t.slice(i)); if (!x) throw new Error('bad term ' + t); i += x[0].length; o[x[0]] = (o[x[0]] || 0) + num(); }
      }
      return o;
    }
    function num() { const d = /^_(\d+)/.exec(t.slice(i)); if (!d) return 1; i += d[0].length; return +d[1]; }
    const atoms = group(); Object.keys(atoms).forEach(x => { atoms[x] *= n; });
    return { atoms, q: q * n };
  }
  function balanced(eq) { try { return balanced0(eq); } catch (e) { return false; } }
  function balanced0(eq) {
    const [l, r] = norm(eq).split(/→|⇌/);
    const side = s => s.split(/\s\+\s/).map(term).reduce((a, t) => { Object.keys(t.atoms).forEach(x => { a[x] = (a[x] || 0) + t.atoms[x]; }); a.q += t.q; return a; }, { q: 0 });
    const L = side(l), R = side(r), keys = new Set(Object.keys(L).concat(Object.keys(R)));
    return [...keys].every(k => (L[k] || 0) === (R[k] || 0));
  }
  // every equation in a stepper line: split at <br>, drop a "Label:" in front, skip "no reaction"
  const eqsIn = html => String(html).split(/<br\s*\/?>/).map(s => s.replace(/^.*<\/b>\s*/, '').replace(/^[^:→]*:\s/, '')).filter(s => /→|⇌/.test(s));

  // the oxidation numbers written over a line add up to each particle's charge
  function onSums(line) {
    const toks = [...line.querySelectorAll('.st-on')], groups = [];
    let g = null;
    toks.forEach(tk => {
      if (tk.classList.contains('is-el')) { if (!g) { g = { sum: 0, q: 0 }; groups.push(g); } const n = tk.querySelector('.st-on-n').textContent.replace('−', '-'); const sub = tk.querySelector('sub'); g.sum += (+n) * (sub ? +sub.textContent : 1); }
      else if (tk.classList.contains('is-chg')) { const c = /(\d*)([+−-])/.exec(tk.textContent); g.q = (c[1] ? +c[1] : 1) * (c[2] === '+' ? 1 : -1); }
      else g = null;
    });
    return groups;
  }

  function run() {
    const AB = window.__ab, D6 = window.StDraw6;

    // ---------- the activity order: the spot plate and the ranking ----------
    const ORDER = ['Ag', 'Cu', 'Pb', 'Zn', 'Mg'];   // oxidizing agents, strongest first (Data Booklet order)
    const reacts = (m, ion) => ORDER.indexOf(ion) < ORDER.indexOf(m);
    let agree = true;
    D6.RK_METALS.forEach(m => D6.RK_IONS.forEach(i => { if (D6.reacts(m, i) !== reacts(m, i)) agree = false; }));
    ok(agree, 'the spot plate follows the Data Booklet order');
    ok(D6.RK_METALS.map(m => D6.RK_IONS.filter(i => reacts(m, i)).length).join() === '4,3,2,1', 'rows: Mg 4, Zn 3, Pb 2, Cu 1');
    ok(D6.RK_IONS.map(i => D6.RK_METALS.filter(m => reacts(m, i)).length).join() === '0,1,2,3,4', 'columns: Mg²⁺ 0, Zn²⁺ 1, Pb²⁺ 2, Cu²⁺ 3, Ag⁺ 4');
    ok(!D6.reacts('Zn', 'Zn') && !D6.reacts('Cu', 'Cu'), 'a metal in its own ion: no reaction');

    // ---------- every section and tab loads and draws ----------
    const ids = [...document.querySelectorAll('.guide-beat')].map(b => b.id).filter(id => id !== 'p23-brief');
    ok(ids.length === 14, 'fourteen sections after Before we begin (' + ids.length + ')');
    const tabsOf = id => { AB.apply(document.getElementById(id), true); const sec = AB.cur().sec; return sec && sec.tabs ? sec.tabs.map(t => t[0]) : [null]; };
    ids.forEach(id => {
      try {
        tabsOf(id).forEach(tab => {
          AB.load(id, tab);
          const cur = AB.cur();
          if (cur.steps) cur.steps.all();
          if (cur.anim) cur.anim.f = cur.anim.target;
          cur.canvases.forEach(c => { for (const t of [0, 0.4, 2.5, 9]) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, t, 0.016); } });
          // drawing at every state on the way, too
          if (cur.anim && cur.lines) for (let f = 0; f <= cur.lines.length + 0.01; f += 0.25) { cur.anim.f = f; cur.canvases.forEach(c => c.draw(c.g, c.w, c.h, 1.3, 0.016)); }
          ok(true, 'loads ' + id + (tab ? ' / ' + tab : '') + (cur.canvases.length ? ' (' + cur.canvases.length + ' picture)' : ''));
        });
      } catch (e) { ok(false, 'loads ' + id + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
    });

    // ---------- every equation on the teaching stages balances ----------
    ids.filter(id => id.indexOf('turn') < 0).forEach(id => {
      tabsOf(id).forEach(tab => {
        AB.load(id, tab);
        const cur = AB.cur(), name = id + (tab ? '/' + tab : '');
        if (cur.steps) cur.steps.all();
        (cur.lines || []).filter(l => !/st-on-line/.test(l.eqn || '')).forEach(l => eqsIn(l.eqn || '').forEach(e => { if (!/\?/.test(e)) ok(balanced(e), name + ' balances: ' + norm(e)); }));
        document.querySelectorAll('#stage .st-half-a, #stage .st-half-b').forEach(h => ok(balanced(h.innerHTML), name + ' half-reaction balances: ' + norm(h.innerHTML)));
        const ag = document.querySelector('#stage .st-ag');
        if (ag) {
          const f = [...ag.querySelectorAll('.st-ag-f')].map(x => x.innerHTML);
          ok(balanced(f[0] + ' + ' + f[1] + ' → ' + f[2] + ' + ' + f[3]), name + ' balances: ' + norm(f.join(' ')));
          // the reactant marked oxidized is the one whose charge goes up
          const ox = ag.querySelector('.st-ag-sp .is-ox').closest('.st-ag-sp').dataset.k;
          const q = k => term(norm(f[k])).q / (+(/^(\d+)\s/.exec(norm(f[k])) || [0, 1])[1]);
          const prod = { 0: 2, 1: 3 };   // Zn → Zn²⁺, Cu²⁺ → Cu: products are in the same order as the reactants...
          const same = (a, b) => { const A = Object.keys(term(norm(f[a])).atoms).join(), B = Object.keys(term(norm(f[b])).atoms).join(); return A === B; };
          const p = same(+ox, prod[ox]) ? prod[ox] : prod[1 - ox];   // ...or swapped (Cl₂ + 2 Br⁻ → 2 Cl⁻ + Br₂)
          ok(q(p) > q(+ox), name + ': the oxidized reactant ends with a higher charge');
        }
        document.querySelectorAll('#stage .st-on-line').forEach(line => {
          if (line.closest('.st-rule-ex')) return;   // the rules show one number each
          if (line.querySelector('.st-on.is-hid')) return;
          onSums(line).forEach(g => ok(g.sum === g.q, name + ': oxidation numbers add up to ' + g.q + ' (' + g.sum + ')'));
        });
      });
    });

    // the worked oxidation numbers: the last line is the number written over the element
    AB.apply(document.getElementById('p23-onum'), true);
    [['h2so4', '+6'], ['cr2o7', '+6']].forEach(([tab, want]) => {
      AB.load('p23-onum', tab); AB.cur().steps.all();
      const found = document.querySelector('#stage .st-on.is-found .st-on-n');
      const lines = [...document.querySelectorAll('#stage .st-onw-line')];
      ok(found && found.textContent === want && lines[lines.length - 1].textContent.endsWith(want), 'p23-onum/' + tab + ': ' + want);
    });
    // the rules: each worked line's sum is true
    ['2(+1) + 6 + 4(−2) = 0', '2(6) + 7(−2) = −2'].forEach(s => {
      const v = s.replace(/−/g, '-').split('=').map(x => Function('return ' + x.replace(/(\d)\(/g, '$1*('))());
      ok(v[0] === v[1], 'check: ' + s);
    });

    // ---------- practice: oxidation numbers ----------
    AB.apply(document.getElementById('p23-turn-onum'), true); AB.load('p23-turn-onum', 'numbers');
    const PO = AB.cur().pracOn || [];
    ok(PO.length === 8, 'eight oxidation-number problems');
    PO.forEach(([elm, f, ans]) => {
      const t = term(norm(f)), known = { O: elm === 'O' ? null : -2, H: +1 };
      let s = 0; Object.keys(t.atoms).forEach(x => { if (x !== elm) s += known[x] * t.atoms[x]; });
      const want = elm === 'O' ? -1 : (t.q - s) / t.atoms[elm];
      ok(want === ans, 'oxidation number of ' + elm + ' in ' + f + ': ' + ans);
    });
    const items = [...document.querySelectorAll('#stage .st-item')];
    const typed = (it, v) => { const i = it.querySelector('input'); i.value = v; it.querySelector('.btn.primary').click(); return it.classList.contains('is-right') ? 'right' : it.classList.contains('is-wrong') ? 'wrong' : 'none'; };
    ok(typed(items[1], '+5') === 'right' && typed(items[1], '5') === 'right' && typed(items[1], '−5') === 'wrong' && typed(items[1], 'five') === 'none', 'NO₃⁻: +5 and 5 are right, −5 is wrong, a word is not read');
    ok(/sign/.test((typed(items[1], '-5'), items[1].querySelector('.st-say').textContent)), 'NO₃⁻: −5 gets "check the sign"');
    ok(typed(items[3], '-3') === 'right', 'NH₄⁺: -3 (a hyphen) is right');
    items[0].querySelector('.st-show').click(); items[0].querySelector('.st-show').click();
    ok(items[0].querySelectorAll('.st-work .ab-calc-line').length === 2 && items[0].querySelector('.st-show').hidden, 'show the answer: one line a click, then the button goes');

    // redox or not: each card's equation balances, and its answer matches the oxidation numbers
    AB.load('p23-turn-onum', 'redox');
    const RC = AB.cur().redoxCards || [];
    const REDOX = { 'Zn(s) + 2 HCl(aq)': 1, 'HCl(aq) + NaOH(aq)': 0, 'Pb(NO₃)₂(aq)': 0, '2 H₂(g)': 1, 'CaCO₃(s)': 0, '2 Na(s)': 1, 'C₃H₈(g)': 1, 'CuO(s)': 1 };
    ok(RC.length === 8, 'eight redox or not cards');
    RC.forEach(([q, k]) => {
      ok(balanced(q), 'redox or not balances: ' + q);
      const key = Object.keys(REDOX).find(s => q.indexOf(s) === 0);
      ok(key && REDOX[key] === (k === 0 ? 1 : 0), 'redox or not: ' + q + ' is ' + (k === 0 ? 'redox' : 'not redox'));
    });

    // ---------- practice: oxidized or reduced (grouped) ----------
    AB.apply(document.getElementById('p23-turn-agents'), true);
    const leads = [...document.querySelectorAll('#stage .st-lead')];
    ok(leads.length === 5, 'five redox problems');
    leads.forEach(l => { const e = l.innerHTML.replace(/^\d+\.\s*/, '').replace(/^A tough one\.\s*/, ''); ok(balanced(e), 'problem balances: ' + norm(e)); });

    // ---------- practice: rank them, predict ----------
    AB.apply(document.getElementById('p23-turn-rank'), true); AB.load('p23-turn-rank', 'rank');
    const [rm, ri] = AB.cur().rankers || [];
    if (rm && ri) {
      rm.set(['Mg', 'Zn', 'Pb', 'Cu']); rm.check(); const r1 = rm.box.classList.contains('is-right');
      rm.set(['Cu', 'Pb', 'Zn', 'Mg']); rm.check(); const w1 = rm.box.classList.contains('is-wrong');
      ri.set(['Ag', 'Cu', 'Pb', 'Zn', 'Mg']); ri.check(); const r2 = ri.box.classList.contains('is-right');
      ri.set(['Ag', 'Cu']); ri.check(); const n2 = !ri.box.classList.contains('is-right') && !ri.box.classList.contains('is-wrong');
      ok(r1 && w1 && r2 && n2, 'rankers: the right order is right, a wrong order is wrong, a half-filled one is not checked');
      ok(D6.RK_METALS.join() === ['Mg', 'Zn', 'Pb', 'Cu'].join(), 'the metals ranker matches the plate rows');
    } else ok(false, 'rankers: none');
    AB.load('p23-turn-rank', 'predict');
    const cards = [...document.querySelectorAll('#stage .ab-card')];
    ok(cards.length === 8, 'eight predictions');
    cards.forEach(cd => {
      const q = cd.querySelector('.ab-card-q').textContent, m = /^([A-Z][a-z]?)\(s\) in ([A-Z][a-z]?)/.exec(q);
      cd.querySelector('.ab-opt').click();
      const r = [...cd.querySelectorAll('.ab-opt')].find(b => b.classList.contains('is-right'));
      ok(m && r && (r.textContent === 'Reaction') === reacts(m[1], m[2]), 'predict: ' + q + ' → ' + (r ? r.textContent : '?'));
    });

    // ---------- the spot plate: clicks and counts ----------
    AB.apply(document.getElementById('p23-rank'), true); AB.load('p23-rank', 'plate');
    const plate = AB.cur().plate;
    ok(plate && typeof D6.rankResult('Zn', 'Cu') === 'string' && D6.rankResult('Zn', 'Cu') !== D6.rankResult('Cu', 'Zn'), 'the plate: Zn in Cu²⁺ and Cu in Zn²⁺ read differently');
    AB.load('p23-rank', 'ladder'); AB.cur().steps.all();
    ok(document.querySelector('#stage .st-lad-svg line').getAttribute('class') === 'is-no', 'the ranking: the last step draws Cu + Zn²⁺ as no reaction');

    // ---------- no question cards on the teaching sections ----------
    ids.filter(id => id.indexOf('turn') < 0).forEach(id => {
      tabsOf(id).forEach(tab => { AB.load(id, tab); ok(!document.querySelector('#stage .ab-card, #stage .st-item, #stage .st-rank'), id + (tab ? '/' + tab : '') + ': no question cards'); });
    });

    // ---------- the picture keeps its size as the steps go ----------
    ids.filter(id => id.indexOf('turn') < 0).forEach(id => {
      tabsOf(id).forEach(tab => {
        AB.load(id, tab);
        const st = AB.cur().steps, boxes = [...document.querySelectorAll('#stage canvas, #stage .st-half, #stage .st-ag-wrap, #stage .st-rules, #stage .st-onw, #stage .st-onu, #stage .st-lad-wrap')];
        if (!st || !boxes.length) return;
        st.reset(); const h0 = boxes.map(c => c.getBoundingClientRect().height), w0 = boxes.map(c => c.getBoundingClientRect().width);
        let same = true, why = '';
        for (let i = 0; i < st.length; i++) { st.next(); boxes.forEach((c, k) => { const r = c.getBoundingClientRect(); if (Math.abs(r.height - h0[k]) > 1 || Math.abs(r.width - w0[k]) > 1) { same = false; why = c.className + ' ' + Math.round(h0[k]) + '→' + Math.round(r.height); } }); }
        ok(same, id + (tab ? '/' + tab : '') + ': the picture keeps its size as the steps go' + (why ? ' (' + why + ')' : ''));
      });
    });

    // ---------- student copy: no em dashes, no straight quotes in the text ----------
    const copy = [...document.querySelectorAll('.guide-beat, .guide-hero')].map(b => b.textContent).join(' ');
    ok(copy.indexOf('—') < 0, 'no em dashes in the copy');
    ok(!/"/.test(copy), 'curly quotes only in the copy');

    const r = document.createElement('pre'); r.textContent = out.join('\n'); document.body.prepend(r);
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(run, 400));
})();
