/* Self-test for Guide 5 (acids-bases.html). Run through
   dev/run.html?page=acids-bases.html&test=guide5-test.js&selftest (.claude/scripts/run-page.sh prints the PASS / FAIL
   lines). Checks the titration answers, that every equation balances (atoms and charge), that each conjugate pair is one
   H⁺ apart, that the right salt on each card balances its charges, that every section and tab loads and draws, that the
   teaching sections carry no question cards, and that the pictures keep their size as the steps go. */
(function () {
  'use strict';
  const out = [];
  const ok = (cond, msg) => out.push((cond ? 'PASS ' : 'FAIL ') + msg);

  // an equation, from HTML (<sub>, <sup>) or Unicode: atoms and charge on each side
  const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−' };
  function norm(s) {
    return String(s).replace(/<b class="st-ratio-coef">(\d+)<\/b>/g, '$1 ').replace(/<span class="ua-x">|<\/span>|<span[^>]*>|<\/?b[^>]*>/g, '')
      .replace(/<sub>(\d+)<\/sub>/g, '_$1').replace(/<sup>([^<]+)<\/sup>/g, '^$1')
      .replace(/[₀-₉]+/g, m => '_' + [...m].map(c => SUBS.indexOf(c)).join(''))
      .replace(/[⁰-⁹⁺⁻¹²³]+/g, m => '^' + [...m].map(c => SUPS[c]).join(''));
  }
  function term(t) {
    t = t.trim().replace(/\((aq|s|l|g)\)$/, '');
    const m = /^(\d+)\s+(.*)$/.exec(t); let n = 1; if (m) { n = +m[1]; t = m[2]; }
    let q = 0; const c = /\^(\d*)([+−-])$/.exec(t);
    if (c) { q = (c[1] ? +c[1] : 1) * (c[2] === '+' ? 1 : -1); t = t.slice(0, c.index); }
    let i = 0;
    function group() {
      const o = {};
      while (i < t.length) {
        if (t[i] === '(') { i++; const g = group(); i++; const k = num(); Object.keys(g).forEach(e => { o[e] = (o[e] || 0) + g[e] * k; }); }
        else if (t[i] === ')') return o;
        else { const e = /^[A-Z][a-z]?/.exec(t.slice(i)); if (!e) throw new Error('bad term ' + t); i += e[0].length; o[e[0]] = (o[e[0]] || 0) + num(); }
      }
      return o;
    }
    function num() { const d = /^_(\d+)/.exec(t.slice(i)); if (!d) return 1; i += d[0].length; return +d[1]; }
    const atoms = group(); Object.keys(atoms).forEach(e => { atoms[e] *= n; });
    return { atoms, q: q * n };
  }
  function balanced(eq) {
    try { return balanced0(eq); } catch (e) { return false; }
  }
  function balanced0(eq) {
    const [l, r] = norm(eq).split(/→|⇌/);
    const side = s => s.split(/\s\+\s/).map(term).reduce((a, t) => { Object.keys(t.atoms).forEach(e => { a[e] = (a[e] || 0) + t.atoms[e]; }); a.q += t.q; return a; }, { q: 0 });
    const L = side(l), R = side(r), keys = new Set(Object.keys(L).concat(Object.keys(R)));
    return [...keys].every(k => (L[k] || 0) === (R[k] || 0));
  }
  // two particles one H⁺ apart: the conjugate acid has one more H and one more + charge
  function oneProton(acid, base) {
    const a = term(norm(acid)), b = term(norm(base));
    const els = new Set(Object.keys(a.atoms).concat(Object.keys(b.atoms)));
    return [...els].every(e => (a.atoms[e] || 0) - (b.atoms[e] || 0) === (e === 'H' ? 1 : 0)) && a.q - b.q === 1;
  }

  function run() {
    const CH = window.StChem, AB = window.__ab, T = window.AbTitration;
    ok(T.C_NAOH === 0.1052, 'the calculation uses the demo\'s NaOH, 0.1052 M');
    const ans = [
      ['HCl: 23.17 mL of 0.1052 M NaOH into 25.00 mL', CH.fmt(0.02317 * 0.1052 / 0.025, 4), '0.09750'],
      ['H₂SO₄: 20.70 mL of 0.1052 M NaOH into 25.00 mL', CH.fmt(0.02070 * 0.1052 / 2 / 0.025, 4), '0.04355'],
      ['average of 23.15, 23.19 and 23.17', ((23.15 + 23.19 + 23.17) / 3).toFixed(2), '23.17'],
      ['average of 20.68, 20.72 and 20.70 (trial 2, 21.24, left out)', ((20.68 + 20.72 + 20.70) / 3).toFixed(2), '20.70'],
      ['HNO₃ practice: average of 15.46, 15.50 and 15.48', ((15.46 + 15.50 + 15.48) / 3).toFixed(2), '15.48'],
      ['average of 15.46 and 15.50', ((15.46 + 15.50) / 2).toFixed(2), '15.48']
    ];
    ans.forEach(([what, got, want]) => ok(got === want, 'answer ' + what + ': ' + got));

    // the worked calculation ends on the right answer, and its equation balances
    AB.apply(document.getElementById('p22-calc'), true);
    [['hcl', '0.09750'], ['h2so4', '0.04355']].forEach(([tab, want]) => {
      AB.load('p22-calc', tab);
      const L = AB.cur().lines, last = L[L.length - 1].eqn;
      ok(last.indexOf('<b>' + want + ' M') > 0, 'p22-calc/' + tab + ' ends at ' + want + ' M');
      const rxn = document.querySelector('#stage .st-rxn').innerHTML;
      ok(balanced(rxn), 'p22-calc/' + tab + ' balances: ' + norm(rxn));
    });

    // practice: the titration answers and their worked lines
    AB.apply(document.getElementById('p22-turn-titr'), true);
    const PT = AB.cur().pracTit;
    const want = ['0.07360', '0.07619', '40.0', '0.1548'];
    (PT || []).forEach((p, n) => {
      ok(CH.fmt(p.answer, p.sig) === want[n], 'titration practice ' + (n + 1) + ': ' + CH.fmt(p.answer, p.sig));
      ok(p.work[p.work.length - 1].indexOf(want[n]) > 0, 'titration practice ' + (n + 1) + ': the working ends at ' + want[n]);
      const eq = /<span class="st-eq">(.*?)<\/span>/.exec(p.q);
      ok(eq && balanced(eq[1]), 'titration practice ' + (n + 1) + ' balances');
    });
    // typed answers check themselves
    const inp = document.querySelector('#stage .st-in'), btn = inp && inp.parentNode.querySelector('.btn.primary');
    if (inp && btn) {
      inp.value = '0.07360'; btn.click(); const right = inp.closest('.st-item').classList.contains('is-right');
      inp.value = '0.0736'; btn.click(); const sig = inp.closest('.st-item').classList.contains('is-sig');
      inp.value = '0.1472'; btn.click(); const wrong = inp.closest('.st-item').classList.contains('is-wrong');
      ok(right && sig && wrong, 'practice 1: right, sig fig note, and wrong all show');
    } else ok(false, 'practice 1: no input');

    // practice: balancing neutralizations; the stored coefficients balance, typed ones check
    AB.load('p22-turn-neut', 'balance');
    const items = [...document.querySelectorAll('#stage .st-item')];
    ok(items.length === 6 && !document.querySelector('#stage .st-type'), 'balance it: six neutralizations, no type menu');
    items.forEach((it, n) => {
      const parts = [...it.querySelectorAll('.st-f')].map(f => f.innerHTML);
      const sol = it.querySelector('.st-work');
      it.querySelector('.st-show').click();
      const shown = it.querySelector('.st-work .ab-calc-line').innerHTML;
      ok(balanced(shown) && parts.length === 4, 'balance it ' + (n + 1) + ': ' + norm(shown) + (sol ? '' : ' (no answer)'));
    });
    const first = items[0], ins = first.querySelectorAll('.st-coef');
    ins.forEach(i => { i.value = ''; }); first.querySelector('.btn.primary').click();
    ok(first.classList.contains('is-right'), 'balance it 1: empty boxes (all 1) are right');

    // practice: which salt? the right answer's charges balance
    AB.load('p22-turn-neut', 'salt');
    const SALT_IONS = { 'KCl': [['K', 1, 1], ['Cl', -1, 1]], 'Na2SO4': [['Na', 1, 2], ['SO4', -2, 1]], 'Ca(NO3)2': [['Ca', 2, 1], ['NO3', -1, 2]],
      'K3PO4': [['K', 1, 3], ['PO4', -3, 1]], 'MgBr2': [['Mg', 2, 1], ['Br', -1, 2]], 'BaSO4': [['Ba', 2, 1], ['SO4', -2, 1]] };
    const saltCards = [...document.querySelectorAll('#stage .ab-card')];
    ok(saltCards.length === 6, 'which salt: six cards');
    saltCards.forEach(cd => {
      cd.querySelector('.ab-opt').click();
      const r = [...cd.querySelectorAll('.ab-opt')].find(b => b.classList.contains('is-right'));
      const f = r ? r.innerHTML.replace(/<sub>(\d+)<\/sub>/g, '$1') : '';
      const ions = SALT_IONS[f];
      ok(ions && ions.reduce((s, [, q, n]) => s + q * n, 0) === 0, 'which salt: ' + f + ' balances its charges');
    });

    // conjugate pairs: every equation balances, and each marked pair is one H⁺ apart
    const pairEqs = [];
    AB.apply(document.getElementById('p22-conj'), true);
    ['hf', 'nh3', 'more'].forEach(tab => {
      AB.load('p22-conj', tab); AB.cur().steps.all();
      document.querySelectorAll('#stage .st-cj').forEach(e => pairEqs.push([tab, e]));
    });
    ok(pairEqs.length === 6, 'conjugate pairs: six equations (' + pairEqs.length + ')');
    pairEqs.forEach(([tab, e]) => {
      const f = [...e.querySelectorAll('.st-cj-f')].map(x => x.innerHTML), ops = [...e.querySelectorAll('.st-cj-op')].map(x => x.textContent);
      const eq = f[0] + ' + ' + f[1] + ' ' + ops[1] + ' ' + f[2] + ' + ' + f[3];
      ok(balanced(eq), tab + ' balances: ' + norm(eq));
      const sp = [...e.querySelectorAll('.st-cj-sp')];
      [1, 2].forEach(p => {
        const two = sp.filter(s => s.classList.contains('p' + p));
        const acid = two.find(s => /\bacid\b/.test(s.querySelector('.st-cj-r').textContent)), base = two.find(s => /\bbase\b/.test(s.querySelector('.st-cj-r').textContent));
        ok(two.length === 2 && acid && base && oneProton(acid.querySelector('.st-cj-f').innerHTML, base.querySelector('.st-cj-f').innerHTML),
          tab + ' pair ' + p + ': ' + two.map(s => norm(s.querySelector('.st-cj-f').innerHTML)).join(' / ') + ' is one H⁺ apart, acid and base');
      });
    });
    // name the conjugate: the right answer is one H⁺ from the particle asked about
    AB.apply(document.getElementById('p22-turn-conj'), true); AB.load('p22-turn-conj', 'name');
    [...document.querySelectorAll('#stage .ab-card')].slice(0, 6).forEach(cd => {
      const q = cd.querySelector('.ab-card-q').innerHTML, m = /conjugate (acid|base) of (.*?) is/.exec(q);
      cd.querySelector('.ab-opt').click();
      const r = [...cd.querySelectorAll('.ab-opt')].find(b => b.classList.contains('is-right'));
      ok(m && r && (m[1] === 'base' ? oneProton(m[2], r.innerHTML) : oneProton(r.innerHTML, m[2])), 'name the conjugate: ' + norm(q) + ' ' + (r ? norm(r.innerHTML) : '?'));
    });

    // every section and tab loads and draws, with the picture finished
    const ids = [...document.querySelectorAll('.guide-beat')].map(b => b.id).filter(id => id !== 'p22-brief');
    ok(ids.length === 15, 'fifteen sections after Before we begin (' + ids.length + ')');
    ids.forEach(id => {
      try {
        AB.apply(document.getElementById(id), true);
        const sec = AB.cur().sec;
        ok(!!sec, id + ': has a stage');
        (sec && sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
          AB.load(id, tab);
          const cur = AB.cur();
          if (cur.steps) cur.steps.all();
          if (cur.anim) cur.anim.f = cur.anim.target;
          cur.canvases.forEach(c => { for (const t of [0, 0.4, 2.5, 9]) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, t, 0.016); } });
          ok(true, 'loads ' + id + (tab ? ' / ' + tab : '') + (cur.canvases.length ? ' (' + cur.canvases.length + ' picture)' : ''));
        });
      } catch (e) { ok(false, 'loads ' + id + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
    });
    // no question cards on the teaching sections (practice lives in Your turn)
    ids.filter(id => id.indexOf('turn') < 0).forEach(id => {
      const sec = (AB.apply(document.getElementById(id), true), AB.cur().sec);
      (sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => { AB.load(id, tab); ok(!document.querySelector('#stage .ab-card, #stage .st-item'), id + (tab ? '/' + tab : '') + ': no question cards'); });
    });
    // the teaching equations on the stage balance
    ['p22-arrhenius', 'p22-neut', 'p22-h3o', 'p22-bl', 'p22-strong'].forEach(id => {
      AB.apply(document.getElementById(id), true);
      const sec = AB.cur().sec;
      (sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
        AB.load(id, tab);
        (AB.cur().lines || []).forEach(l => { if (l.eqn && /→|⇌/.test(l.eqn) && l.eqn.indexOf('?') < 0) ok(balanced(l.eqn), id + (tab ? '/' + tab : '') + ' balances: ' + norm(l.eqn)); });
      });
    });

    // the picture keeps its size as the steps go
    ids.filter(id => id.indexOf('turn') < 0).forEach(id => {
      AB.apply(document.getElementById(id), true);
      const sec = AB.cur().sec;
      (sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
        AB.load(id, tab);
        const st = AB.cur().steps, boxes = [...document.querySelectorAll('#stage canvas, #stage .st-props, #stage .st-cj-list, #stage .st-big-table')];
        if (!st || !boxes.length) return;
        st.reset(); const h0 = boxes.map(c => c.getBoundingClientRect().height);
        let same = true; for (let i = 0; i < st.length; i++) { st.next(); boxes.forEach((c, k) => { if (Math.abs(c.getBoundingClientRect().height - h0[k]) > 1) same = false; }); }
        ok(same, id + (tab ? '/' + tab : '') + ': the picture keeps its size as the steps go');
      });
    });

    const r = document.createElement('pre'); r.textContent = out.join('\n'); document.body.prepend(r);
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(run, 400));
})();
