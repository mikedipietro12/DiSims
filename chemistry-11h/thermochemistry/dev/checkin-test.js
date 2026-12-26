/* Self-test for the Pre-Knowledge Check-In (check-in.html). Run through
   dev/run.html?page=check-in.html&test=checkin-test.js (.claude/scripts/run-page.sh prints the PASS / FAIL lines).
   Recalculates every number, plays all-right, all-wrong, not-sure and mixed runs by clicking and typing, and checks that every link
   opens a section that exists. With &shot=<question id | start | mixed | answers> it shows that screen instead (screenshots). */
(function () {
  'use strict';
  const C = window.checkIn, U = C.unit, M = window.StChem, host = document.getElementById('checkin');
  const all = [].concat(...U.skills.map(s => s.qs)), retry = U.skills.map(s => s.retry), every = all.concat(retry);
  const right = q => q.pick ? q.pick.findIndex(o => o.ok) : q.fields ? q.fields.map(f => f.sig ? M.fmt(f.answer, f.sig, 'text') : String(f.answer)) : q.balance ? q.balance.filter(Array.isArray).map(t => String(t[1])) : q.match.items.map(i => i[1]);
  const wrong = q => q.pick ? q.pick.findIndex(o => !o.ok) : q.fields ? q.fields.map(() => '7777') : q.balance ? ['1', '10', '3', '4'] : [0, 0, 0];
  const sets = { mixed: { '2b': wrong, '3a': wrong, '3b': wrong } };
  const mixed = () => Object.fromEntries(all.map(q => [q.id, (sets.mixed[q.id] || right)(q)]));

  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) {
    if (shot === 'start') C.set({});
    else if (shot === 'mixed' || shot === 'answers') {
      C.set({ view: 'results', a: Object.assign(mixed(), { '2b': ['1.2'], '3a': 'unsure' }), open: shot === 'answers' });
      const st = document.createElement('style'); st.textContent = '.tl-clip{transition:none !important}'; document.head.append(st);
      if (shot === 'answers') document.querySelectorAll('.ci-bench,.ci-todo,.ci-foot,.ci-note').forEach(n => n.remove());
    } else C.set({ view: 'ask', i: all.findIndex(q => q.id === shot) });
    return;
  }

  const out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m);
  const $ = s => host.querySelector(s), $$ = s => [...host.querySelectorAll(s)];
  const type = (n, v) => { n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); };
  const next = () => $('button[type=submit]').click();
  function fill(q, a) {
    if (a === 'unsure') $('.is-unsure input').click();
    else if (q.pick) $$('input[name=a]')[a].click();
    else if (q.match) a.forEach((v, i) => $$('input[name=m' + i + ']')[v].click());
    else $$('.ci-in').forEach((n, i) => type(n, a[i]));
  }
  function play(qs, f) { qs.forEach(q => { fill(q, f(q)); next(); }); }
  const begin = () => { C.set({}); $('[data-go]').click(); };
  const h1 = () => $('h1').textContent, got = () => U.skills.map(s => C.got(s)).join('');

  // numbers, from the Data Booklet's masses
  const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
  const F = Object.fromEntries(every.filter(q => q.fields).map(q => [q.id, q.fields.map(f => f.answer)]));
  ok(near(4.86 / M.molar('Mg'), F['1a'][0]) && near(5.85 / M.molar('NaCl'), F['1r'][0]) && near(11.5 / M.molar('C2H6O'), 0.25), 'grams to moles: 0.200, 0.100, 0.250');
  ok(near(0.6 * 2 / 4, F['2b'][0]) && near(0.9 * 2 / 3, F['2r'][0]), 'mole ratios: 0.30, 0.60');
  ok(near(0.025 * 2, F['3a'][0]) && near(0.05 * 0.4, F['3r'][0]) && 0.05 * 2 > 0.1 * 0.5 && 0.05 * 2 > 0.25 * 0.2, 'moles in solution: 0.0500, 0.0200, and 50 mL of 2.0 mol/L holds the most');
  const at = {}; all.find(q => q.balance).balance.reduce((side, t) => { if (t === '→') return -1; if (Array.isArray(t)) { const p = M.parse(t[0].replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d))); for (const e in p) at[e] = (at[e] || 0) + side * t[1] * p[e]; } return side; }, 1);
  ok(Object.values(at).every(v => v === 0), 'propane equation balances');
  every.forEach(q => { ok(CheckIn.mark(q, right(q)).ok && !CheckIn.mark(q, wrong(q)).ok && !CheckIn.mark(q, 'unsure').ok, q.id + ': right, wrong and not sure marked as they should be');
    if (q.pick) ok(q.pick.filter(o => o.ok).length === 1 && q.pick.every(o => o.ok || o.why), q.id + ': one right choice, a reason for every other');
    (q.fields || []).forEach((f, i) => (f.mistakes || []).forEach(m => { const a = q.fields.map(g => String(g.answer)); a[i] = String(m[0]); const r = CheckIn.mark(q, a); ok(!r.ok && r.why === m[1], q.id + ': mistake ' + m[0] + ' gets its reason'); })); });
  const bal = all.find(q => q.balance);
  ok(CheckIn.mark(bal, ['', '5', '3', '4']).ok && CheckIn.mark(bal, ['2', '10', '6', '8']).why && CheckIn.mark(bal, ['2', '10', '6', '8']).ok, 'balancing: empty counts as 1, a multiple is right with a note');
  ok(/significant/.test(CheckIn.mark(all[0], ['0.2']).why), 'right number, wrong significant figures: right, with a note');

  // runs
  C.set({}); ok($$('.ci-tool').length === 5 && $('[data-go]'), 'start: five tools and a Start button');
  begin();
  ok(!/right|wrong|correct/i.test($('form').textContent), 'no marks while answering');
  next(); ok($('.ci-msg').textContent && C.state().i === 0, 'an empty answer stays, with a message');
  type($('.ci-in'), 'abc'); next(); ok(/number only/.test($('.ci-msg').textContent), 'letters: asks for a number');
  type($('.ci-in'), '0.2'); $('.is-unsure input').click(); ok($('.ci-in').value === '', '“not sure” clears the box'); type($('.ci-in'), '0.200'); ok(!$('.is-unsure input').checked, 'typing clears “not sure”');
  next(); $('[data-back]').click(); ok($('.ci-in').value === '0.200', 'Back keeps the answer');
  begin(); play(all, right); ok(got() === '22222' && /^All five/.test(h1()) && !$$('.ci-todo li').length && !$('[data-retry]'), 'all right: ' + h1());
  begin(); play(all, wrong); ok(got() === '00000' && $$('.ci-todo li').length === 5, 'all wrong: ' + h1());
  ok(U.skills.every(s => C.links(s).length >= 1), 'all wrong: every skill has a section to redo');
  begin(); play(all, () => 'unsure'); ok(got() === '00000', 'all not sure: ' + h1());
  begin(); play(all, q => mixed()[q.id]);
  ok(got() === '21022' && /^Three/.test(h1()), 'mixed: ' + h1()); ok(/^Go back and redo: Moles in a solution/.test($('.ci-todo li').textContent), 'mixed: what needs the most work comes first');
  const todoLinks = $$('.ci-todo a').map(a => a.textContent).join(' | '); ok(todoLinks === 'Solution Stoichiometry | What Is Concentration? | The Stoichiometry Bridge', 'mixed: ' + todoLinks);
  const sum = C.summary(); ok(U.skills.every((s, i) => sum.includes(s.name + ': ' + $$('.ci-tool span')[i].textContent)) && !/<|undefined/.test(sum), 'the summary matches the screen');
  ok(!$('.ci-answers').open && $$('.ci-ans').length === 10, 'See my answers: closed at first, ten answers inside');
  $('[data-cross]').click(); ok($$('.ua-checked').length === 1, 'Cross out the units');
  const saved = JSON.stringify(C.state()); ok(JSON.stringify(AnswerKeep.load('checkin')) === saved, 'results are saved for the way back from a Guide');
  $('[data-retry]').click(); ok(/New question 1 of 2/.test($('.ci-prog').textContent), 'new questions only for the two that need them');
  play([retry[1], retry[2]], right); ok(got() === '22122' && !$('[data-retry]') && $$('.ci-ans').length === 12, 'new questions right: one more half each, ' + h1());
  $('[data-over]').click(); ok(!Object.keys(C.state().a).length && $('[data-go]'), 'Start over clears everything');

  // copy and layout
  const text = every.map(q => JSON.stringify(q)).join('') + U.intro.join('') + U.skills.map(s => s.why).join('');
  ok(!/—|"[^"]*\w'\w/.test(text), 'no em dashes or straight apostrophes in the copy');
  const wide = []; all.forEach((q, i) => { C.set({ view: 'ask', i }); if (document.documentElement.scrollWidth > innerWidth) wide.push(q.id); }); C.set({ view: 'results', a: mixed(), open: true }); if (document.documentElement.scrollWidth > innerWidth) wide.push('results');
  ok(!wide.length, 'no sideways scroll at ' + innerWidth + ' px ' + wide);

  const urls = new Map(); every.forEach(q => [q.link].concat((q.pick || []).map(o => o.link).filter(Boolean)).forEach(l => urls.set(l[1], l[0])));
  Promise.all([...urls].map(([u, label]) => { const a = document.createElement('a'); a.href = u; return fetch(a.href).then(r => r.text().then(t => ok(r.ok && (!a.hash || t.includes('id="' + a.hash.slice(1) + '"')), 'link: ' + label))); }))
    .then(() => {   // the animation, fed its frames by hand: headless Chrome's sped-up clock doesn't always draw any
      const real = window.requestAnimationFrame, stopReal = window.cancelAnimationFrame; let cb = null, stopped = false;
      window.requestAnimationFrame = f => { cb = f; return 1; }; window.cancelAnimationFrame = () => { stopped = true; };
      try {
        C.set({ view: 'ask', i: 9 }); const d = $('[data-dot]'), at = s => { cb(s * 1000 + 1); return [+d.getAttribute('cx'), +d.getAttribute('cy')]; };
        const a = at(0), b = at(3), c = at(6), e = at(10), ice = +$('[data-cubes] rect').getAttribute('width');
        ok(a[0] < b[0] && b[0] < c[0] && c[0] < e[0] && a[1] > 168 && b[1] === 168 && c[1] === 168 && e[1] < 168 && ice === 0, 'the graph runs: up, flat at 0 °C while the ice melts, then up');
        C.set({}); ok(stopped && !d.isConnected, 'the animation stops when the question closes');
      } finally { window.requestAnimationFrame = real; window.cancelAnimationFrame = stopReal; }
    })
    // the real page in a phone-sized frame: every screen fits 390 px
    .then(() => new Promise(r => { const f = document.createElement('iframe'); f.style.cssText = 'width:390px;height:800px'; f.src = 'check-in.html'; f.onload = () => {
      const w = f.contentWindow, c = w.checkIn, bad = [], see = n => { if (w.document.documentElement.scrollWidth > 390) bad.push(n); };
      c.set({}); see('start'); all.forEach((q, i) => { c.set({ view: 'ask', i }); see(q.id); }); c.set({ view: 'results', a: mixed(), open: true }); see('results');
      w.document.querySelectorAll('.ci-work > div').forEach((d, i) => { if (d.scrollWidth > d.clientWidth + 1) bad.push('working ' + i); });
      ok(!bad.length, 'fits a 390 px phone ' + bad); f.remove(); r(); }; document.body.append(f); }))
    .catch(e => ok(false, 'error ' + e.message)).then(() => { const p = document.createElement('pre'); p.textContent = out.join('\n'); document.body.append(p); });
})();
