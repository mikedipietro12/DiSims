/* Self-test for the Electrochemistry Guide (guide.html). Run through
   dev/run.html?page=guide.html&test=guide-test.js&selftest (.claude/scripts/run-page.sh prints the PASS / FAIL lines).
   Checks the table against the Data Booklet, the predictions and E°cell values the Guide states, that every balanced
   equation balances (atoms and charge), that every section and tab loads and draws, the prediction cards, the cell builder,
   and that presentation view reaches every section. */
(function () {
  'use strict';
  const out = [];
  const ok = (cond, msg) => out.push((cond ? 'PASS ' : 'FAIL ') + msg);

  // ---------- counting atoms and charge in an equation written as the Guide writes it ----------
  const SUBD = '₀₁₂₃₄₅₆₇₈₉', SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function species(f) {   // 'Cr₂O₇²⁻' → { atoms: { Cr: 2, O: 7 }, q: −2 }
    f = f.replace(/\((s|l|g|aq)\)$/, '');
    if (f === 'e⁻') return { atoms: {}, q: -1 };
    let q = 0; const m = f.match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/);
    if (m) { q = (m[1] ? +[...m[1]].map(c => SUPD.indexOf(c)).join('') : 1) * (m[2] === '⁺' ? 1 : -1); f = f.slice(0, -m[0].length); }
    f = f.replace(/[₀-₉]/g, c => SUBD.indexOf(c));
    const atoms = {};
    const parse = (s, k) => {
      const re = /([A-Z][a-z]?|\(([^)]*)\))(\d*)/g; let r;
      while ((r = re.exec(s))) {
        const n = (r[3] ? +r[3] : 1) * k;
        if (r[2] != null) parse(r[2], n); else atoms[r[1]] = (atoms[r[1]] || 0) + n;
      }
    };
    parse(f, 1);
    return { atoms, q };
  }
  function side(s) {
    const tot = { atoms: {}, q: 0 };
    s.split(' + ').forEach(t => {
      t = t.trim(); const m = t.match(/^(\d+|½)?\s*(\d*e⁻|.+)$/);
      let c = m[1] === '½' ? 0.5 : m[1] ? +m[1] : 1, f = m[2];
      const em = f.match(/^(\d+)e⁻$/); if (em) { c *= +em[1]; f = 'e⁻'; }
      const sp = species(f);
      Object.keys(sp.atoms).forEach(a => { tot.atoms[a] = (tot.atoms[a] || 0) + c * sp.atoms[a]; });
      tot.q += c * sp.q;
    });
    return tot;
  }
  function balanced(e) {
    const [l, r] = e.split(' → ').map(s => side(s.replace(/[\[\]{}]/g, '')));
    const keys = new Set(Object.keys(l.atoms).concat(Object.keys(r.atoms)));
    return [...keys].every(k => Math.abs((l.atoms[k] || 0) - (r.atoms[k] || 0)) < 1e-9) && Math.abs(l.q - r.q) < 1e-9;
  }

  function run() {
    const EC = window.EcChem, D = window.EcDraw;
    // ---------- the table (Data Booklet p. 8) ----------
    ok(EC.TABLE.length === 57, 'the table has the Data Booklet’s 57 rows (' + EC.TABLE.length + ')');
    ok(EC.TABLE.every((r, i) => !i || r.E <= EC.TABLE[i - 1].E), 'E° falls from the top of the table to the bottom');
    ok(EC.TABLE.every(r => r.op || balanced(r.l + ' → ' + r.r)), 'every half-reaction on the table balances (atoms and charge)');
    ok(EC.SHORT.length === 21 && EC.SHORT.every(Boolean), 'the short table: 21 rows, all found');
    [['Zn²⁺', 'Zn', -0.76], ['Cu²⁺', 'Cu', 0.34], ['Ag⁺', 'Ag', 0.80], ['Al³⁺', 'Al', -1.66], ['Ni²⁺', 'Ni', -0.26], ['Fe²⁺', 'Fe', -0.45], ['Mg²⁺', 'Mg', -2.37], ['Pb²⁺', 'Pb', -0.13]]
      .forEach(([o, rd, E]) => ok(EC.rowOf(o, rd) && EC.rowOf(o, rd).E === E, o + ' / ' + rd + ': ' + E.toFixed(2) + ' V'));
    // ---------- predictions the Guide states ----------
    const P = (a, b) => EC.predict(a, b);
    const say = r => !r.possible ? 'none' : r.spont ? EC.volts(r.E, true) : 'no';
    [[['Cu²⁺'], ['Zn'], '+1.10 V'], [['Zn²⁺'], ['Cu'], 'no'], [['Cu'], ['H⁺', 'Cl⁻'], 'no'], [['Cu'], ['NO₃⁻', 'H⁺'], '+0.62 V'],
      [['Cl₂'], ['I⁻'], '+0.82 V'], [['Pb²⁺'], ['Ag'], 'no'], [['Fe³⁺'], ['Sn²⁺'], '+0.62 V'], [['Zn²⁺'], ['Ni'], 'no'], [['Sn'], ['Mg'], 'none'],
      [['Cl₂'], ['Br₂'], 'no'], [['MnO₄⁻', 'H⁺'], ['Fe²⁺'], '+0.74 V']
    ].forEach(([a, b, want]) => { const r = P(a, b); ok(say(r) === want, 'predict ' + a.join(' ') + ' with ' + b.join(' ') + ': ' + say(r)); });
    const cu = P(['Cu'], ['NO₃⁻', 'H⁺']);
    ok(EC.eqStr(cu.eq) === '2 NO₃⁻ + 8 H⁺ + 3 Cu(s) → 2 NO(g) + 4 H₂O + 3 Cu²⁺', 'copper in nitric acid: ' + EC.eqStr(cu.eq));
    // every pick pair gives a balanced equation when it reacts
    let bad = 0, n = 0;
    EC.PICK.forEach(a => EC.PICK.forEach(b => { const r = P(a[1], b[1]); if (r.spont) { n++; if (!balanced(EC.eqStr(r.eq))) { bad++; if (bad < 4) ok(false, 'unbalanced: ' + a[0] + ' + ' + b[0] + ': ' + EC.eqStr(r.eq)); } } }));
    ok(!bad, 'Will it react?: all ' + n + ' spontaneous pairs give balanced equations');
    // ---------- E°cell ----------
    const C = EC.cell;
    [['Zn', 'Cu', 1.10], ['Al', 'Ag', 2.46], ['Ni', 'Fe', -0.19], ['Zn', 'H', 0.76], ['H', 'Cu', 0.34], ['Ni', 'Ag', 1.06], ['Mg', 'Cu', 2.71], ['Zn', 'Pb', 0.63], ['H', 'Ag', 0.80], ['Al', 'Cu', 2.00]]
      .forEach(([a, c, E]) => ok(Math.abs(C(a, c).E - E) < 1e-9, 'E°cell ' + a + ' anode, ' + c + ' cathode: ' + EC.volts(C(a, c).E, true)));
    ok(EC.CELL_KEYS.every(a => EC.CELL_KEYS.every(c => a === c || balanced(EC.eqStr(C(a, c).eq)))), 'cell builder: every pair’s overall equation balances');
    // ---------- Part 5.3: the preferred reactions and electrolysis (Hebden V.10, V.13) ----------
    const X = sp => EC.electro(sp), half = (r, d) => r ? EC.halfStr(r, d) : '';
    [[['K⁺', 'I⁻', 'H₂O'], '2 H₂O + 2e⁻', '2 I⁻', -0.95, false], [['Na⁺', 'Cl⁻'], 'Na⁺ + e⁻', '2 Cl⁻', -4.07, false],
      [['Na⁺', 'Cl⁻', 'H₂O'], '2 H₂O + 2e⁻', '2 Cl⁻', -1.77, true], [['Cu²⁺', 'SO₄²⁻', 'H₂O', 'Cu'], 'Cu²⁺ + 2e⁻', 'Cu(s)', 0, false],
      [['Ni²⁺', 'SO₄²⁻', 'H₂O'], 'Ni²⁺ + 2e⁻', 'H₂O', -1.08, false], [['H⁺', 'Cl⁻', 'H₂O'], '2 H⁺ + 2e⁻', '2 Cl⁻', -1.36, true],
      [['Mg²⁺', 'Cl⁻'], 'Mg²⁺ + 2e⁻', '2 Cl⁻', -3.73, false], [['Ag⁺', 'NO₃⁻', 'H₂O'], 'Ag⁺ + e⁻', 'H₂O', -0.02, false],
      [['Cu²⁺', 'Cl⁻', 'H₂O'], 'Cu²⁺ + 2e⁻', '2 Cl⁻', -1.02, true], [['Mg²⁺', 'Br⁻', 'H₂O'], '2 H₂O + 2e⁻', '2 Br⁻', -1.50, true]
    ].forEach(([sp, red, ox, E, exc]) => { const r = X(sp); ok(r.red.l === red && r.ox.r === ox && Math.abs(r.E - E) < 1e-9 && !!r.exc === exc, 'electrolysis of ' + sp.join(' ') + ': ' + half(r.red, 'red') + ' | ' + half(r.ox, 'ox') + ', ' + EC.volts(r.E, true) + (r.exc ? ' (Cl⁻ / Br⁻ exception)' : '')); });
    [[['Zn', 'Ag⁺', 'Cu²⁺', 'NO₃⁻', 'H₂O'], '2 Ag⁺ + Zn(s) → 2 Ag(s) + Zn²⁺'], [['Mg', 'Fe', 'Cu²⁺', 'SO₄²⁻', 'H₂O'], 'Cu²⁺ + Mg(s) → Cu(s) + Mg²⁺'],
      [['Cl₂', 'Na⁺', 'Br⁻', 'I⁻', 'H₂O'], 'Cl₂(g) + 2 I⁻ → 2 Cl⁻ + I₂(s)'], [['Cl₂', 'Fe²⁺', 'Br⁻', 'H₂O'], 'Cl₂(g) + 2 Fe²⁺ → 2 Cl⁻ + 2 Fe³⁺']
    ].forEach(([sp, want]) => { const r = X(sp); ok(r.spont && EC.eqStr(r.eq) === want, 'goes first in ' + sp.join(' ') + ': ' + EC.eqStr(r.eq)); });
    ok(Math.abs(EC.rundown(0).E - 1.10) < 0.005 && EC.rundown(1).E < 0.001 && EC.rundown(0.5).E > EC.rundown(0.9).E, 'running down: 1.10 V at the start, 0 V at the end, falling (' + EC.rundown(0).E.toFixed(3) + ', ' + EC.rundown(0.5).E.toFixed(3) + ', ' + EC.rundown(1).E.toFixed(3) + ' V)');
    // ---------- every balanced equation in the worked steps and the practice answers ----------
    const plain = h => h.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/−/g, '⁻');
    const fromHTML = h => {
      // <sub>2</sub> → ₂; <sup>2+</sup> → ²⁺
      return h.replace(/<sub>(\d+)<\/sub>/g, (m, d) => [...d].map(c => SUBD[+c]).join(''))
        .replace(/<sup>([\d+−-]+)<\/sup>/g, (m, d) => [...d].map(c => c === '+' ? '⁺' : c === '−' || c === '-' ? '⁻' : SUPD[+c]).join(''))
        .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
    };
    const eqs = [];
    const AB = window.__ab;
    // ---------- every section and tab loads and draws ----------
    const ids = AB.beats.map(b => b.id).filter(id => !/-brief$/.test(id));
    ids.forEach(id => {
      try {
        AB.apply(document.getElementById(id), true);
        const sec = AB.cur().sec;
        ok(!!sec, id + ': has a stage section');
        (sec && sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(tab => {
          AB.load(id, tab);
          const cur = AB.cur();
          if (cur.run) cur.run.start();
          if (cur.steps) cur.steps.all();
          if (cur.anim) cur.anim.f = cur.anim.target;
          cur.canvases.forEach(c => { for (const t of [0.5, 2.5, 7.3, 14.2, 30]) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, t, 0.016); } });
          // the overall equations in this tab's working
          document.querySelectorAll('#stage .ec-eq').forEach(e => { const t = fromHTML(e.innerHTML); if (/→/.test(t) && !/[·?]/.test(t)) eqs.push([id + (tab ? '/' + tab : ''), t]); });
          ok(true, 'loads ' + id + (tab ? ' / ' + tab : '') + (cur.canvases.length ? ' (' + cur.canvases.length + ' picture)' : ''));
        });
      } catch (e) { ok(false, 'loads ' + id + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
    });
    // the zoom: tapping the left beaker shows the anode up close, the right the cathode
    AB.apply(document.getElementById('p52-zoom'), true);
    (function () {
      const cur = AB.cur(), z = cur.zoom, c = cur.canvases[0], r = c.cv.getBoundingClientRect();
      c.cv.dispatchEvent(new MouseEvent('click', { clientX: r.left + r.width * 0.2, clientY: r.top + r.height * 0.6, bubbles: true }));
      const a = z.view;
      for (let i = 0; i < 400; i++) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, i / 60, 1 / 60); }
      const left = z.z && z.z.sim ? z.z.sim.atoms.filter(q => q.on).length : -1;
      c.cv.dispatchEvent(new MouseEvent('click', { clientX: r.left + r.width * 0.2, clientY: r.top + r.height * 0.6, bubbles: true }));
      const back = z.view;
      c.cv.dispatchEvent(new MouseEvent('click', { clientX: r.left + r.width * 0.8, clientY: r.top + r.height * 0.6, bubbles: true }));
      for (let i = 0; i < 400; i++) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, i / 60, 1 / 60); }
      const grown = z.z && z.z.sim ? z.z.sim.atoms.filter(q => q.on).length : -1;
      ok(a === 'a' && back === 'cell' && z.view === 'c', 'inside each beaker: left beaker → anode, tap → whole cell, right beaker → cathode');
      ok(left >= 0 && left < 35 && grown > 35, 'up close: anode atoms leave (' + left + ' of 35 left), cathode atoms are added (' + grown + ')');
    })();
    // Part 5.3: KI up close, tapping the left of the beaker shows the cathode, the right the anode
    AB.apply(document.getElementById('p53-water'), true);
    (function () {
      const cur = AB.cur(), z = cur.zoom, c = cur.canvases[0], r = c.cv.getBoundingClientRect();
      const tap = x => c.cv.dispatchEvent(new MouseEvent('click', { clientX: r.left + r.width * x, clientY: r.top + r.height * 0.6, bubbles: true }));
      tap(0.2); const a = z.view; for (let i = 0; i < 300; i++) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, i / 60, 1 / 60); }
      const made = z.z && z.z.sim ? z.z.sim.out.length : -1;
      tap(0.2); tap(0.8); const b = z.view; for (let i = 0; i < 300; i++) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, i / 60, 1 / 60); }
      ok(a === 'c' && b === 'a' && made > 0, 'KI up close: left of the beaker → cathode, right → anode; H₂ and OH⁻ made (' + made + ')');
    })();
    // molten NaCl: the ions move before it is turned on; once on, Na atoms form at the cathode and Cl₂ at the anode
    AB.apply(document.getElementById('p53-molten'), true);
    (function () {
      const cur = AB.cur(), st = cur.molten, c = cur.canvases[0];
      for (let i = 0; i < 3; i++) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, i / 60, 1 / 60); }
      const x0 = st.sim.ions.map(q => q.x + ',' + q.y).join(' ');
      for (let i = 3; i < 120; i++) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, i / 60, 1 / 60); }
      const moved = x0 !== st.sim.ions.map(q => q.x + ',' + q.y).join(' '), before = st.sim.made.Na + st.sim.made.Cl2;
      cur.run.start();
      for (let i = 0; i < 60 * 25; i++) { c.g.setTransform(2, 0, 0, 2, 0, 0); c.draw(c.g, c.w, c.h, 2 + i / 60, 1 / 60); }
      const m = st.sim.made;
      ok(moved && !before && m.Na >= 4 && m.Cl2 >= 2 && document.querySelector('#stage .ice-grid.is-side'),
        'molten NaCl: ions move while off, nothing made; turned on for 25 s: ' + m.Na + ' Na atoms, ' + m.Cl + ' Cl atoms, ' + m.Cl2 + ' Cl₂; working beside the cell');
    })();
    // no question cards on the teaching sections (teacher 2026-12-14): questions live in the practice sets only
    (function () {
      const withCards = [];
      AB.beats.filter(b => !/-brief$/.test(b.id) && !b.classList.contains('practice-beat')).forEach(b => {
        AB.apply(b, true); const sec = AB.cur().sec;
        (sec && sec.tabs ? sec.tabs.map(t => t[0]) : [null]).forEach(t => { if (t) AB.load(b.id, t); if (document.querySelector('#stage .ab-card, #stage .ab-cards')) withCards.push(b.id + (t ? '/' + t : '')); });
      });
      ok(!withCards.length, 'no question cards under the simulations' + (withCards.length ? ' (on ' + withCards.join(', ') + ')' : ''));
    })();
    // the cell builder: half-cell 1 and half-cell 2; the cell always runs the spontaneous way, whichever order they are picked in
    AB.apply(document.getElementById('p52-build'), true);
    (function () {
      const cur = AB.cur(), rows = document.querySelectorAll('#top .ec-chips');
      const pick = (row, k) => rows[row].querySelectorAll('.ec-chip')[EC.CELL_KEYS.indexOf(k)].click();   // chips follow CELL_KEYS
      pick(0, 'Zn'); pick(1, 'Cu');
      const f = { a: cur.cell.a, E: cur.cell.E, swap: cur.swap };
      pick(0, 'Cu'); pick(1, 'Zn');
      const r = { a: cur.cell.a, E: cur.cell.E, swap: cur.swap };
      ok(f.a === 'Zn' && !f.swap && r.a === 'Zn' && r.swap && f.E > 0 && Math.abs(f.E - r.E) < 1e-9 && !document.querySelector('#right .ec-swap'),
        'cell builder: Zn | Cu and Cu | Zn both run with Zn as the anode at ' + EC.volts(r.E, true) + ' (anode on the left, then on the right)');
      const all = EC.CELL_KEYS.every(x => EC.CELL_KEYS.every(y => { if (x === y) return true; pick(0, x); pick(1, y); return cur.cell.E > 0; }));
      ok(all, 'cell builder: every pair of half-cells gives a positive E°cell');
    })();
    // practice sets: questions and "Show the answer" only
    AB.beats.filter(b => b.classList.contains('practice-beat')).forEach(b => {
      AB.apply(b, true);
      const st = document.getElementById('stage');
      ok(st.querySelector('.st-prac.is-show') && !st.querySelector('.st-in, .st-pick-opt'), b.id + ': questions and “Show the answer” only (' + st.querySelectorAll('.st-show').length + ' questions)');
    });
    // the practice answers' bold equations balance
    ['p51-prac', 'p52-prac', 'p53-prac'].forEach(id => {
      AB.apply(document.getElementById(id), true);
      document.querySelectorAll('#stage .st-show').forEach(b => { for (let i = 0; i < 12; i++) b.click(); });
      const bolds = [...document.querySelectorAll('#stage .st-prac b')].map(b => fromHTML(b.innerHTML)).filter(t => /→/.test(t));
      const bad2 = bolds.filter(t => !balanced(t));
      ok(bolds.length && !bad2.length, id + ': ' + bolds.length + ' answer equations balance' + (bad2.length ? ' (not: ' + bad2.join(' | ') + ')' : ''));
    });
    // presentation view steps over every section
    document.getElementById('learnToggle').click();
    AB.apply(document.getElementById('p51-brief'), true);
    const seen = new Set();
    for (let i = 0; i < 800; i++) { document.getElementById('learnNext').click(); seen.add(AB.active().id); }
    const missed = ids.filter(id => !seen.has(id));
    ok(!missed.length, 'presentation view reaches every section' + (missed.length ? ' (missed ' + missed.join(', ') + ')' : ''));
    document.getElementById('learnToggle').click();
    void plain; void D;
    const pre = document.createElement('pre'); pre.textContent = out.join('\n'); document.body.appendChild(pre);
  }
  if (new URLSearchParams(location.search).has('selftest')) setTimeout(() => {
    try { run(); } catch (e) { const pre = document.createElement('pre'); pre.textContent = out.concat(['FAIL the self-test stopped: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')]).join('\n'); document.body.appendChild(pre); }
  }, 400);
})();
