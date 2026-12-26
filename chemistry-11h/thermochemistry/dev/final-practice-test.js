/* Self-test for the Post-Learning Check-In (final-practice.html). Run through
   dev/run.html?page=final-practice.html&test=final-practice-test.js. Recalculates every number from docs/reference/thermo-data.md, plays
   whole runs, opens every link, checks 390 px. &shot=<task id | start | mixed | answers>, with &done to show it marked. */
(function () {
  'use strict';
  const C = window.checkIn, U = C.unit, K = window.CheckIn, host = document.getElementById('checkin'), all = U.a.concat(U.b), par = new URLSearchParams(location.search);
  const right = q => q.pick ? q.pick.findIndex(o => o.ok) : q.fields ? q.fields.map(f => f.sig ? String(+f.answer.toPrecision(f.sig)) : String(f.answer)) : q.match.items.map(i => i[1]);
  const wrong = q => q.pick ? q.pick.findIndex(o => !o.ok) : q.fields ? q.fields.map(() => '7777') : q.match.items.map(i => 1 - i[1]);
  const full = (f = right) => ({ a: Object.fromEntries(U.a.map(t => [t.id, t.parts.map(f)])), done: Object.fromEntries(all.map(t => [t.id, true])), text: Object.fromEntries(U.b.map(t => [t.id, 'Our answer'])), ticks: Object.fromEntries(U.b.map(t => [t.id, t.list.map(() => true)])) });
  const mixed = () => { const s = full(); s.view = 'results'; s.a.A5 = [['213']]; s.a.A7 = [['55']]; s.a.A8 = 'unsure'; s.ticks.B1 = [true, true, true, false, true, false]; s.ticks.B3 = [true, false, false, false, false, false]; delete s.done.B4; return s; };
  const shot = par.get('shot'), T0 = id => all.find(t => t.id === id);
  if (shot) {
    const st = document.createElement('style'); st.textContent = '.tl-clip,.ci-opt{transition:none !important}'; document.head.append(st);
    if (shot === 'start') C.set({}); else if (shot === 'mixed') C.set(mixed()); else if (shot === 'answers') { C.set(Object.assign(mixed(), { open: true })); document.querySelectorAll('.ci-bench,.ci-todo,.ci-foot,.ci-note,.ci > h2').forEach(n => n.remove()); }
    else { const s = full(); s.view = 'task'; s.i = all.findIndex(t => t.id === shot); if (!par.has('done')) s.done = {}, s.a = {}, s.text = {}; if (shot === 'A5') s.a.A5 = [['213']]; if (par.has('unsure')) s.a[shot] = 'unsure'; if (par.has('wrong')) s.a[shot] = T0(shot).parts.map(wrong); C.set(s); }
    return;
  }
  const out = [], ok = (c, m) => out.push((c ? 'PASS ' : 'FAIL ') + m), $ = s => host.querySelector(s), $$ = s => [...host.querySelectorAll(s)];
  const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), c = 4.18, T = id => all.find(t => t.id === id), F = (id, p = 0, i = 0) => T(id).parts[p].fields[i].answer;
  const Hf = { H2S: -20.15, SO2: -296.1, Wl: -285.8, Wg: -241.8, CO: -110.5, CO2: -393.5, NO: 90.4 }, E = { CH: 415, CCt: 837, OO: 498, COd: 804, OH: 464 };
  ok(F('A2') === 210 - 80 && F('A2', 0, 1) === 30 - 80, 'A2: 130, −50');
  ok(near(F('A3', 1), 0.25 * 1669.8), 'A3: 417'); ok(near(F('A4'), 150 * c * 12 / 1000), 'A4: 7.52');
  ok(near(F('A5'), -50 * c * 10.2 / 1000 / (0.05 * 0.2)), 'A5: −213'); ok(near(-153.9 - 64.77, -218.67), 'A5: the tables give −218.7');
  ok(near(F('A6'), 2 * -283.0 - 180.8) && near(F('A6'), 2 * Hf.CO2 - 2 * Hf.CO - 2 * Hf.NO), 'A6: −746.8, by Hess’s law and from the tables');
  ok(near(F('A7'), 4 * E.CH + 2 * E.CCt + 5 * E.OO - 8 * E.COd - 4 * E.OH), 'A7: −2464'); ok(near(F('A8'), 2 * Hf.Wl + 2 * Hf.SO2 - 2 * Hf.H2S), 'A8: −1123.5');
  const dT = (n, v) => (n * 56200 / (v * c)).toFixed(1); ok([dT(.1, 100), dT(.05, 100), dT(.1, 200), dT(.05, 150)].join() === '13.4,6.7,6.7,4.5', 'B2: 13.4, 6.7, 6.7, 4.5');
  ok((200 * c * 11).toFixed(0) === '9196' && near(0.486 / 24.3, 0.02) && (9.196 / 0.02).toFixed(0) === '460', 'B3: 9196 J, 0.0200 mol, 460');
  U.a.forEach(t => t.parts.forEach((q, p) => { const n = t.id + (t.parts.length > 1 ? ' part ' + (p + 1) : '');
    const w = K.mark(q, wrong(q)); ok(K.mark(q, right(q)).ok && !w.ok && w.why, n + ': right and wrong marked, with a reason');
    if (q.pick) ok(q.pick.filter(o => o.ok).length === 1 && q.pick.every(o => o.ok || o.why), n + ': one right choice, a reason for every other');
    (q.fields || []).forEach((f, i) => (f.mistakes || []).forEach(m => { const a = q.fields.map(g => String(g.answer)); a[i] = String(m[0]); const r = K.mark(q, a); ok(!r.ok && r.near && r.why === m[1], n + ': mistake ' + m[0] + ' gets its reason'); })); }));

  // whole runs, by clicking and typing
  const type = (n, v) => { n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); }, submit = () => $('button[type=submit]').click(), S = () => C.state(), lv = () => all.map(t => { const l = C.result(t).level; return l === null ? '-' : l; }).join('');
  const fillA = (t, f) => t.parts.forEach((q, p) => { const r = $('[data-part="' + p + '"]'), a = f(q); if (q.pick) r.querySelectorAll('input')[a].click(); else if (q.match) a.forEach((v, i) => r.querySelectorAll('input[name=p' + p + 'm' + i + ']')[v].click()); else r.querySelectorAll('.ci-in').forEach((n, i) => type(n, a[i])); });
  C.set({}); ok($$('.ci-tool').length === 12, 'start: eight skills and four competencies'); $('[data-a]').click();
  submit(); ok($('.ci-msg').textContent && !S().done.A1, 'an empty task stays, with a message');
  U.a.forEach((t, i) => { fillA(t, right); if (i === 1) ok($('.ci-in').inputMode === 'decimal' && !$$('.ci-in')[1].inputMode, 'a negative answer gets the full keyboard'); submit(); if (i === 0) ok($$('.ci-mark').length === 1 && /Right/.test($('.ci-mark').textContent) && $$('.ci-part input').every(n => n.disabled), 'marked right away, then locked'); submit(); });
  ok(S().i === 8 && /Part B/.test($('.ci-prog').textContent), 'Part A leads into Part B');
  submit(); ok($('.ci-msg').textContent && !$('.ci-sample'), 'Part B: something is written before the sample shows');
  U.b.forEach((t, i) => { if (i % 2) $('input[name=how]').click(); else type($('.ci-text'), 'Our <b>answer</b>'); submit(); $$('input[name=tick]').forEach(n => n.click()); submit(); });
  ok(S().view === 'results' && lv() === '222222222222' && /^Every/.test($('h1').textContent) && !$('.ci-todo'), 'all right: ' + $('h1').textContent);
  ok(!$('.ci-ans-text b') && /<b>answer/.test($('.ci-ans-text').textContent), 'written answers show as plain text');
  $('[data-over]').click(); $('[data-a]').click(); U.a.forEach(t => { fillA(t, wrong); submit(); submit(); }); U.b.forEach(() => { $$('input[name=how]')[1].click(); submit(); ok(!$('input[name=tick]'), 'not sure: the sample shows, with nothing to tick'); submit(); });
  ok(lv() === '000000000000' && $$('.ci-todo li').length === 12 && all.every(t => C.result(t).links.length), 'all wrong: ' + $('h1').textContent);
  C.set({}); $('[data-b]').click(); ok(S().i === 8, 'Part B can be opened first'); $('[data-res]').click(); ok(/Nothing/.test($('h1').textContent) && !$('.ci-answers'), 'results before trying anything');
  U.a.filter(t => t.parts.some(q => q.pick || q.match)).forEach(t => ['unsure', 'wrong', 'right'].forEach(how => {
    C.set({ view: 'task', i: all.indexOf(t), done: { [t.id]: true }, a: { [t.id]: how === 'unsure' ? how : t.parts.map(how === 'wrong' ? wrong : right) } });
    t.parts.forEach((q, p) => { if (q.fields) return; const r = $('[data-part="' + p + '"]'), g = q.pick ? [[...r.querySelectorAll('.ci-opt')]] : [...r.querySelectorAll('fieldset')].map(f => [...f.querySelectorAll('.ci-opt')]), want = [].concat(right(q)), bad = r.querySelectorAll('.is-wrong').length;
      ok(g.every((o, i) => o.every((l, j) => l.classList.contains('is-right') === (j === want[i]))) && bad === (how === 'wrong' ? g.length : 0) && (how !== 'right' || g.every((o, i) => getComputedStyle(o[want[i]]).borderTopColor === getComputedStyle($('.ci-opt.is-right')).borderTopColor)) && (q.keepWork || !r.querySelector('.ci-work')), t.id + ' part ' + (p + 1) + ', ' + how + ': the right choice is highlighted, not written below'); });
  }));
  C.set(mixed()); ok(lv() === '22221200' + '120-', 'mixed: ' + $('h1').textContent + ' (' + lv() + ')');
  ok(/^Go back/.test($('.ci-todo li').textContent) && /Still to include: the mass of the cracker/.test($('.ci-todo').textContent), 'mixed: most work first, and what was missing');
  const sum = C.summary(); ok(all.every((t, i) => sum.includes(t.name + ': ' + $$('.ci-tool span')[i].textContent)) && !/<|undefined/.test(sum), 'the summary matches the screen');
  $('[data-rest]').click(); ok(S().i === 11, 'goes to the task not tried yet'); $('[data-res]').click();
  $('[data-again="A5"]').click(); ok(S().i === 4 && !S().done.A5 && !$('.ci-in').value, 'Try this task again: a fresh start'); type($('.ci-in'), '−213'); submit(); submit(); ok(S().view === 'results' && C.result(T('A5')).level === 2, 'then back to the results, now ready');
  ok(JSON.stringify(AnswerKeep.load('post')) === JSON.stringify(S()), 'answers are saved for the way back from the Guide');
  const real = window.requestAnimationFrame; let cb; window.requestAnimationFrame = f => { cb = f; return 1; };
  try { ['A2', 'A4'].forEach(id => { C.set({ view: 'task', i: all.indexOf(T(id)) }); const d = $('[data-dot]'); cb(1); const a = +d.getAttribute('cx'); cb(2001); ok(+d.getAttribute('cx') > a, id + ': the dot moves along the graph'); }); } finally { window.requestAnimationFrame = real; }
  const copy = JSON.stringify(U); ok(!/—|\w'\w/.test(copy.replace(/font-family[^;]*/g, '')), 'no em dashes or straight apostrophes in the copy');

  const urls = new Map(); all.forEach(t => (t.list ? t.list.map(l => l[1]) : t.parts.flatMap(q => [q.link].concat((q.fields || []).flatMap(f => (f.mistakes || []).map(m => m[2]).filter(Boolean))))).forEach(l => urls.set(l[1], l[0])));
  const pages = {}; const get = u => pages[u] || (pages[u] = fetch(u).then(r => r.ok ? r.text() : ''));
  Promise.all([...urls].map(([u, label]) => { const a = document.createElement('a'); a.href = u; return get(a.pathname).then(t => { const i = t.indexOf('id="' + a.hash.slice(1) + '"'), h = /<h[23][^>]*>([\s\S]*?)<\/h[23]>/.exec(t.slice(i)); ok(i > 0 && h && h[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() === label, 'link: ' + label + (h ? '' : ' (no heading)')); }); }))
    .then(() => new Promise(r => { const f = document.createElement('iframe'); f.style.cssText = 'width:390px;height:800px'; f.src = 'final-practice.html'; f.onload = () => {
      const w = f.contentWindow, p = w.checkIn, bad = [], see = n => { if (w.document.documentElement.scrollWidth > 390) bad.push(n); w.document.querySelectorAll('.ci-work > div,.ci-pic,.ci-sample').forEach(d => { if (d.scrollWidth > d.clientWidth + 1) bad.push(n + ' ' + d.className + d.textContent.slice(0, 20)); }); w.document.querySelectorAll('.ci-pic svg text,.ci-sample svg text').forEach(x => { const b = x.getBoundingClientRect(), v = x.ownerSVGElement.getBoundingClientRect(); if (b.left < v.left - 1 || b.right > v.right + 1) bad.push(n + ' label cut off: ' + x.textContent); }); };
      p.set({}); see('start'); all.forEach((t, i) => { p.set(Object.assign(full(), { view: 'task', i })); see(t.id); }); p.set(Object.assign(mixed(), { open: true })); see('results'); const todo = [...w.document.querySelectorAll('.ci-todo li')]; ok(todo.every(l => l.querySelectorAll('.ci-links a').length <= 2) && !/[δσ]|naOH/.test(todo.map(l => l.textContent).join()), 'results: at most two links each, ΔH and formulas keep their capitals'); ok(!bad.length, 'fits a 390 px phone ' + bad.join(' | ')); f.remove(); r(); }; document.body.append(f); }))
    .catch(e => ok(false, 'error ' + e.message)).then(() => { C.set({}); const p = document.createElement('pre'); p.textContent = out.join('\n'); document.body.append(p); });
})();
