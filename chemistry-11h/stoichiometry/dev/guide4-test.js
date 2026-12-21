/* Self-test for Guide 4 (solubility-net-ionic.html). Run through
   dev/run.html?page=solubility-net-ionic.html&test=guide4-test.js&selftest (.claude/scripts/run-page.sh prints the PASS /
   FAIL lines). Checks the answers against the Data Booklet's one-decimal atomic masses, the spot plate and the practice
   cards against the booklet's solubility table (page 4), that every equation balances (atoms and charge), that the
   particle tank ends with the right counts, and that every section and tab loads and draws at in-between states. */
(function () {
  'use strict';
  const out = [];
  const ok = (cond, msg) => out.push((cond ? 'PASS ' : 'FAIL ') + msg);
  const near = (a, b, tol) => Math.abs(a - b) <= (tol || 1e-9) * Math.max(1, Math.abs(b));

  // the booklet's solubility table (docs/reference/chem12-data-booklet.md), written out on its own
  const ALKALI = ['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'];
  function soluble(cat, an) {
    if (ALKALI.indexOf(cat) >= 0 || cat === 'H' || cat === 'NH4') return true;
    if (an === 'NO3') return true;
    if (['Cl', 'Br', 'I'].indexOf(an) >= 0) return ['Ag', 'Pb', 'Cu+'].indexOf(cat) < 0;
    if (an === 'SO4') return ['Ag', 'Ca', 'Sr', 'Ba', 'Pb'].indexOf(cat) < 0;
    if (an === 'S') return ['Be', 'Mg', 'Ca', 'Sr', 'Ba'].indexOf(cat) >= 0;
    if (an === 'OH') return cat === 'Sr';
    if (['PO4', 'CO3', 'SO3'].indexOf(an) >= 0) return false;
    throw new Error('no rule for ' + an);
  }

  // an equation, from HTML (<sub>, <sup>) or Unicode: atoms and charge on each side
  const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−' };
  function norm(s) {
    return String(s).replace(/<span class="ua-x">|<\/span>|<span[^>]*>|<\/?b[^>]*>/g, '')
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
    const [l, r] = norm(eq).split('→');
    const side = s => s.split(/\s\+\s/).map(term).reduce((a, t) => { Object.keys(t.atoms).forEach(e => { a[e] = (a[e] || 0) + t.atoms[e]; }); a.q += t.q; return a; }, { q: 0 });
    const L = side(l), R = side(r), keys = new Set(Object.keys(L).concat(Object.keys(R)));
    return [...keys].every(k => (L[k] || 0) === (R[k] || 0));
  }

  function run() {
    const CH = window.StChem, M = CH.molar, D4 = window.StDraw4;
    [['AgCl', 143.4], ['BaSO4', 233.4], ['PbI2', 461.0], ['Pb', 207.2]].forEach(([f, m]) => ok(near(M(f), m), 'molar mass ' + f + ' = ' + M(f)));
    const ans = [
      ['seawater: 1.96 g AgCl from 25.00 mL', CH.fmt(1.96 / M('AgCl') / 0.025, 3), '0.547'],
      ['0.583 g BaSO₄ from 50.0 mL', CH.fmt(0.583 / M('BaSO4') / 0.05, 3), '0.0500'],
      ['0.0461 g PbI₂, mass of Pb²⁺', CH.fmt(0.0461 / M('PbI2') * M('Pb'), 3), '0.0207'],
      ['0.574 g AgCl from 20.0 mL of CaCl₂', CH.fmt(0.574 / M('AgCl') / 2 / 0.02, 3), '0.100'],
      ['PbI₂ from 25.0 mL of 0.150 M Pb(NO₃)₂', CH.fmt(0.025 * 0.15 * M('PbI2'), 3), '1.73']
    ];
    ans.forEach(([what, got, want]) => ok(got === want, 'answer ' + what + ': ' + got));

    // the spot plate matches the booklet
    let plateOk = true;
    D4.PL_ANS.forEach(an => D4.PL_CATS.forEach(cat => { if (!!D4.PLATE[an][cat] === soluble(cat, an)) { plateOk = false; ok(false, 'spot plate ' + cat + ' + ' + an); } }));
    ok(plateOk, 'spot plate: every well matches the solubility table');
    // the solutions for the lab: a nitrate for each cation column, a sodium compound for each anion row
    const fml = { Na: 'NaNO₃', Mg: 'Mg(NO₃)₂', Ca: 'Ca(NO₃)₂', Cu: 'Cu(NO₃)₂', Ag: 'AgNO₃', Pb: 'Pb(NO₃)₂', NO3: 'NaNO₃', Cl: 'NaCl', SO4: 'Na₂SO₄', OH: 'NaOH', CO3: 'Na₂CO₃' };
    ok(D4.BOTTLES[0].map(b => b[2]).join() === D4.PL_CATS.map(k => fml[k]).join() && D4.BOTTLES[1].map(b => b[2]).join() === D4.PL_ANS.map(k => fml[k]).join(),
      'our solutions match the plate\'s columns and rows');
    // the swap and particle-equation scenes: their solids are the low solubility pairs
    ok(D4.SWAP.agcl.P1[1] && D4.SWAP.caco3.P1[1] && !D4.SWAP.none.P1[1] && !D4.SWAP.none.P2[1] && !soluble('Ag', 'Cl') && !soluble('Ca', 'CO3') && soluble('Cu', 'SO4') && soluble('Na', 'NO3'),
      'will a solid form: AgCl and CaCO₃ are solids, CuSO₄ and NaNO₃ are not');

    const AB = window.__ab;
    // practice cards: the right answer is the booklet's (click one option on each card, then read which is marked right)
    AB.apply(document.getElementById('p21-turn-rules'), true);
    const CARD_IONS = { 'AgCl': ['Ag', 'Cl'], 'Na3PO4': ['Na', 'PO4'], 'BaSO4': ['Ba', 'SO4'], 'Ca(NO3)2': ['Ca', 'NO3'], 'CaCO3': ['Ca', 'CO3'],
      'Sr(OH)2': ['Sr', 'OH'], 'PbBr2': ['Pb', 'Br'], 'FeCl3': ['Fe', 'Cl'], 'ZnS': ['Zn', 'S'], '(NH4)3PO4': ['NH4', 'PO4'], 'Cu(OH)2': ['Cu', 'OH'],
      'MgSO4': ['Mg', 'SO4'], 'CaS': ['Ca', 'S'], 'Ag2SO4': ['Ag', 'SO4'] };
    const cardsEls = [...document.querySelectorAll('#stage .ab-card')];
    ok(cardsEls.length === 14, 'soluble or low solubility: 14 cards');
    cardsEls.forEach(cd => {
      const f = cd.querySelector('.ab-card-q').innerHTML.replace(/<sub>(\d+)<\/sub>/g, '$1');
      const ions = CARD_IONS[f];
      cd.querySelector('.ab-opt').click();
      const right = [...cd.querySelectorAll('.ab-opt')].find(b => b.classList.contains('is-right'));
      ok(ions && right && (right.textContent === 'Soluble') === soluble(ions[0], ions[1]), 'card ' + f + ': ' + (right && right.textContent));
    });

    // every section and tab loads and draws, with the picture finished
    const ids = ['p21-precip', 'p21-why', 'p21-plate', 'p21-rules', 'p21-turn-rules', 'p21-predict', 'p21-nie', 'p21-turn-nie', 'p21-qual', 'p21-grav', 'p21-turn-grav'];
    ids.forEach(id => {
      const b = document.getElementById(id);
      try {
        AB.apply(b, true);
        const sec = AB.cur().sec;
        (sec && sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
          AB.load(id, tab);
          const cur = AB.cur();
          if (cur.steps) cur.steps.all();
          if (cur.anim) cur.anim.f = cur.anim.target;
          cur.canvases.forEach(c => c.draw(c.g, c.w, c.h, 2.5, 0.016));
          ok(true, 'loads ' + id + (tab ? ' / ' + tab : '') + (cur.canvases.length ? ' (' + cur.canvases.length + ' picture)' : ''));
        });
      } catch (e) { ok(false, 'loads ' + id + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
    });
    // no question cards on the teaching sections
    ids.filter(id => id.indexOf('turn') < 0).forEach(id => { AB.apply(document.getElementById(id), true); ok(!document.querySelector('#stage .ab-card'), id + ': no question cards'); });

    // every equation on the stage balances: the steps of each section and tab, the three ways to write it
    const eqs = [];
    ['p21-precip', 'p21-why', 'p21-predict', 'p21-qual', 'p21-grav'].forEach(id => {
      AB.apply(document.getElementById(id), true);
      const sec = AB.cur().sec;
      (sec && sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
        AB.load(id, tab);
        (AB.cur().lines || []).forEach(l => { if (l.eqn) l.eqn.split('<br>').forEach(e => { if (e.indexOf('→') > 0 && !/\?|no reaction|g AgCl/.test(e)) eqs.push([id + (tab ? '/' + tab : ''), e]); }); });
      });
    });
    AB.apply(document.getElementById('p21-nie'), true);
    ['pbi2', 'caco3'].forEach(tab => { AB.load('p21-nie', tab); document.querySelectorAll('#stage .st-nie-eq').forEach(e => eqs.push(['p21-nie/' + tab, e.innerHTML])); });
    AB.apply(document.getElementById('p21-grav'), true); AB.load('p21-grav', 'calc');
    eqs.push(['p21-grav/calc', document.querySelector('#stage .st-rxn').innerHTML]);
    eqs.forEach(([where, e]) => { let r = false, err = ''; try { r = balanced(e); } catch (x) { err = x.message; } ok(r, where + ' balances: ' + norm(e) + (err ? ' (' + err + ')' : '')); });

    // net ionic practice: six problems; each right net ionic equation balances, has the solid from (a), and leaves out
    // exactly the spectators; every molecular and complete ionic equation balances
    AB.apply(document.getElementById('p21-turn-nie'), true);
    const P = AB.cur().niePrac;
    ok(P && P.length === 6 && document.querySelectorAll('#stage .st-group').length === 6, 'net ionic practice: six problems');
    (P || []).forEach((p, n) => {
      const w = 'problem ' + (n + 1) + ' ';
      if (p.ai !== 2) {
        const net = p.net[p.ni];
        ok(balanced(net), w + 'net ionic balances: ' + net);
        ok(net.indexOf(p.a[p.ai] + '(s)') > 0, w + 'net ionic makes ' + p.a[p.ai] + '(s)');
        ok(p.ions.every(i => (p.spect.indexOf(i) >= 0) === (net.indexOf(i) < 0)), w + 'spectators are the ions left out');
        ok(p.net.filter((e, k) => k !== p.ni).every(e => { try { return !balanced(e) || e.indexOf(p.a[p.ai] + '(s)') < 0; } catch (x) { return true; } }), w + 'the other choices are wrong');
        ok(balanced(p.work[0]) && balanced(p.work[1].replace(/[[\]]/g, '')) && p.work[2] === net, w + 'worked equations balance');
      } else ok(p.spect.length === 4 && balanced(p.work[0]), w + 'no solid: every ion a spectator');
      // (a): the solid is the pair with low solubility
      const pair = { 'BaSO₄': ['Ba', 'SO4'], 'Cu(OH)₂': ['Cu', 'OH'], 'PbCl₂': ['Pb', 'Cl'], 'MgCO₃': ['Mg', 'CO3'], 'Ag₃PO₄': ['Ag', 'PO4'],
        'NaNO₃': ['Na', 'NO3'], 'NaCl': ['Na', 'Cl'], 'KCl': ['K', 'Cl'], 'KNO₃': ['K', 'NO3'] };
      ok(p.a.slice(0, 2).every((f, k) => (k === p.ai) === !soluble(...pair[f])), w + '(a) matches the solubility table');
    });

    // reading the table: the row is there from the start; the ions, then the cation found, then the answer
    AB.apply(document.getElementById('p21-rules'), true);
    ['pbi2', 'cuso4', 'mgoh', 'nh4'].forEach(tab => {
      AB.load('p21-rules', tab); const st = AB.cur().steps; st.reset();
      const box = document.querySelector('#stage .st-look'), table = box.querySelector('.st-look-table'), verdict = box.querySelector('.st-look-verdict');
      const start = table.classList.contains('is-on') && !box.classList.contains('is-found');
      st.next(); const before = !box.classList.contains('is-found'); st.next();
      const found = box.classList.contains('is-found') && box.querySelector('.st-look-tok.is-hit') && !verdict.classList.contains('is-on'); st.next();
      ok(start && before && found && verdict.classList.contains('is-on'), 'reading the table / ' + tab + ': the row from the start, found on the second step, the answer on the third');
    });

    // the particle tank: run it for 40 s; every Pb²⁺ ends up in the solid with two I⁻
    const cv = document.createElement('canvas'); cv.width = 1520; cv.height = 800; const g = cv.getContext('2d');
    ['solid', 'none'].forEach(kind => {
      for (let t = 0; t < 40; t += 1 / 30) { g.setTransform(2, 0, 0, 2, 0, 0); D4.tank(g, 760, 400, kind, Math.min(1, t / 2), t); }
      const s = D4.tankState(kind);
      if (kind === 'solid') ok(s.placed === 5 && s.Pb === 0 && s.I === 0 && s.K === 10 && s.NO3 === 10, 'tank: 5 PbI₂ in the solid, 10 K⁺ and 10 NO₃⁻ left (' + JSON.stringify(s) + ')');
      else ok(s.units === 0, 'tank: NaCl + KNO₃ makes no solid');
    });

    // every scene draws at in-between states (a throw would stop every picture on the page)
    const scenes = [
      ['precip', (f, t) => D4.precip(g, 760, 360, f, t), 2],
      ['plate', (f, t) => D4.plate(g, 760, 474, f, t, { clicks: { 'Cl|Ag': 0.2 } }), 5],
      ['bottles', () => D4.bottles(g, 760, 500), 0],
      ['grav', (f, t) => D4.grav(g, 760, 370, f, t, 1.96), 2]
    ].concat(['agcl', 'caco3', 'none'].map(k => ['swap ' + k, (f, t) => D4.swap(g, 760, 300, k, f, t), 2]))
      .concat(['pbi2', 'caco3'].map(k => ['nie ' + k, (f, t) => D4.nie(g, 760, 236, k, f, t), 3]))
      .concat([['qual cl', (f, t) => D4.qual(g, 760, 460, 'cl', f, t), 3], ['qual so4', (f, t) => D4.qual(g, 760, 460, 'so4', f, t), 2]]);
    scenes.forEach(([name, draw, max]) => {
      let err = null, at = null;
      for (let f = 0; f <= max + 1e-9 && !err; f += 0.05) for (const t of [0, 0.37, 2.5, 11.2]) {
        g.setTransform(2, 0, 0, 2, 0, 0);
        try { draw(f, t); } catch (e) { err = e; at = 'f=' + f.toFixed(2) + ' t=' + t; break; }
      }
      ok(!err, name + ': draws at every in-between state' + (err ? ' (' + at + ': ' + err.message + ' ' + (err.stack || '').split('\n')[1] + ')' : ''));
    });

    // the picture keeps its size as lines appear
    ['p21-precip', 'p21-why', 'p21-plate', 'p21-predict', 'p21-nie', 'p21-qual', 'p21-grav'].forEach(id => {
      AB.apply(document.getElementById(id), true);
      if (id === 'p21-plate') AB.load(id, 'plate');   // its first tab is the solutions, with no steps
      const st = AB.cur().steps, cvs = [...document.querySelectorAll('#stage canvas')];
      if (!st || !cvs.length) return;
      st.reset(); const h0 = cvs.map(c => c.getBoundingClientRect().height);
      let same = true; for (let i = 0; i < st.length; i++) { st.next(); cvs.forEach((c, k) => { if (Math.abs(c.getBoundingClientRect().height - h0[k]) > 1) same = false; }); }
      ok(same, id + ': the picture keeps its size as the steps go');
    });

    const r = document.createElement('pre'); r.textContent = out.join('\n'); document.body.prepend(r);
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(run, 400));
})();
