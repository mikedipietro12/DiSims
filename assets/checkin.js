/* CheckIn: the engine for the check-in rooms (docs/CHECK-INS.md). One data file per unit holds the questions.

   CheckIn.mount(host, unit)
   unit: { name, title, intro: [html], outro, skills: [{ id, name, tool, why, qs: [q, q], retry: q }] }
     tool: a key of CheckInTools (assets/checkin-tools.js). Every right answer colours in half of it.
   q: { id, ask, lead, pic, link: [label, href], work: [html lines], ...one kind of answer }
     pick:   [{ t: html, ok: true, why, link, pic: svg }]
     fields: [{ label, unit, answer, sig, mistakes: [[value, why, link]] }]
     balance: [['C₃H₈', 1], '+', ['O₂', 5], '→', ...]     an empty box counts as 1; any multiple is right, with a note
     match:  { items: [[label, right option index, svg]], options: [...] }, why
     pic: { html, two: true (picture and graph side by side), run(root) → stop() }

   Nothing is marked until the end, and "I'm not sure yet" counts as not right yet (teacher, 2026-12-25). Two right =
   Ready, one = Quick look, none = Go back and redo. One fresh question for each skill that isn't ready can colour in
   one more half. Answers stay until the tab is closed (AnswerKeep). Needs StChem, SolUI, AnswerKeep, CheckInTools. */
(function (global) {
  'use strict';
  var WORD = ['Go back and redo', 'Quick look', 'Ready'], CLS = ['is-redo', '', 'is-ready'];
  var NUM = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
  var UNSURE = 'I’m not sure yet';
  var strip = function (h) { var d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var kind = function (q) { return q.pick ? 'pick' : q.fields ? 'fields' : q.balance ? 'balance' : 'match'; };
  var coefs = function (q) { return q.balance.filter(Array.isArray); };

  // an answer: undefined (none yet), 'unsure', an option index (pick), or a list of strings / indexes
  function mark(q, a) {
    if (a === undefined || a === 'unsure') return { ok: false, unsure: true, why: '' };
    var k = kind(q);
    if (k === 'pick') return { ok: !!q.pick[a].ok, why: q.pick[a].why || '', link: q.pick[a].link };
    if (k === 'match') return { ok: q.match.items.every(function (it, i) { return +a[i] === it[1]; }), why: q.match.items.every(function (it, i) { return +a[i] === it[1]; }) ? '' : q.match.why };
    if (k === 'balance') {
      var c = coefs(q), n = a.map(function (s) { return s.trim() === '' ? 1 : +s; }), r = n[0] / c[0][1];
      var ok = r > 0 && c.every(function (x, i) { return Math.abs(n[i] - x[1] * r) < 1e-9; });
      return { ok: ok, why: ok ? (r === 1 ? '' : 'It is balanced. We usually write the lowest whole numbers.') : q.why || '' };
    }
    var res = q.fields.map(function (f, i) { return global.StChem.check(a[i], { answer: f.answer, sig: f.sig }); });
    var right = res.every(function (r) { return r.state === 'right' || r.state === 'sigfig'; }), why = '', link;
    if (right) { if (res.some(function (r) { return r.state === 'sigfig'; })) why = 'The number is right. Check the significant figures.'; }
    else q.fields.forEach(function (f, i) {
      (f.mistakes || []).forEach(function (m) { if (!why && /right|sigfig/.test(global.StChem.check(a[i], { answer: m[0], sig: f.sig }).state)) { why = m[1]; link = m[2]; } });
    });
    return { ok: right, near: !right && !!why, why: why || (right ? '' : q.why || ''), link: link };
  }
  function said(q, a) {
    if (a === undefined || a === 'unsure') return UNSURE;
    var k = kind(q);
    if (k === 'pick') return q.pick[a].t;
    if (k === 'match') return q.match.items.map(function (it, i) { return it[0] + ': ' + (it[3] || q.match.options)[a[i]].toLowerCase(); }).join('; ');
    if (k === 'balance') return a.map(function (s) { return esc(s.trim() || '1'); }).join(', ');
    return q.fields.map(function (f, i) { return esc(a[i].trim().replace(/^-/, '−')) + ' ' + (f.unit || f.label); }).join(' and ');
  }

  // p: a prefix for the input names, so one form can hold several questions; bare: leaves out “I'm not sure yet”
  function answerBox(q, a, p, bare) {
    p = p || '';
    var k = kind(q), un = a === 'unsure', opt = function (name, v, on, html, cls) {
      return '<label class="ci-opt ' + (cls || '') + '"><input type="radio" name="' + name + '" value="' + v + '"' + (on ? ' checked' : '') + '>' + html + '</label>';
    };
    if (k === 'pick') {
      var pics = q.pick.some(function (o) { return o.pic; });
      return '<fieldset class="ci-opts' + (pics ? ' is-pics' : '') + '" aria-labelledby="ciTitle">' + q.pick.map(function (o, i) { return opt(p + 'a', i, a === i, (o.pic || '') + '<span>' + o.t + '</span>'); }).join('') +
        (bare ? '' : opt(p + 'a', 'unsure', un, '<span>' + UNSURE + '</span>', 'is-unsure')) + '</fieldset>';
    }
    var v = Array.isArray(a) ? a : [], unsure = bare ? '' : '<label class="ci-opt is-unsure"><input type="checkbox" name="unsure"' + (un ? ' checked' : '') + '><span>' + UNSURE + '</span></label>';
    if (k === 'fields') return '<div class="ci-fields">' + q.fields.map(function (f, i) {
      return '<label class="ci-field"><span>' + f.label + '</span><input class="ci-in" type="text"' + (f.answer < 0 || f.signed ? '' : ' inputmode="decimal"') + ' autocomplete="off" spellcheck="false" value="' + esc(v[i] || '') + '">' + (f.unit ? '<span>' + f.unit + '</span>' : '') + '</label>';
    }).join('') + '</div>' + unsure;
    if (k === 'balance') { var n = -1; return '<div class="ci-pic ci-eqn">' + q.balance.map(function (t) {
      if (!Array.isArray(t)) return ' ' + t + ' ';
      n++; return '<span class="ci-term"><input class="ci-in" type="text" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="Coefficient of ' + t[0] + '" value="' + esc(v[n] || '') + '">' + t[0] + '</span>';
    }).join('') + '</div><p class="ci-help">Leave a box empty for 1.</p>' + unsure; }
    return '<div class="ci-match' + (q.match.long ? ' is-long' : '') + '">' + q.match.items.map(function (it, i) {
      return '<fieldset><legend>' + (it[2] || '') + '<span>' + it[0] + '</span></legend>' + (it[3] || q.match.options).map(function (o, j) { return opt(p + 'm' + i, j, v[i] === j, '<span>' + o + '</span>'); }).join('') + '</fieldset>';
    }).join('') + '</div>' + unsure;
  }
  // reads the form: { a, msg }. msg: what is missing, if anything
  function read(f, q, p) {
    p = p || '';
    var k = kind(q), or = ', or “' + UNSURE + '”';
    if (k === 'pick') { var c = f.querySelector('input[name=' + p + 'a]:checked'); return c ? { a: c.value === 'unsure' ? 'unsure' : +c.value } : { msg: 'Choose an answer' + or }; }
    var un = f.querySelector('input[name=unsure]');
    if (un && un.checked) return { a: 'unsure' };
    if (k === 'match') {
      var m = q.match.items.map(function (it, i) { var x = f.querySelector('input[name=' + p + 'm' + i + ']:checked'); return x ? +x.value : null; });
      return { a: m.some(function (x) { return x !== null; }) ? m : undefined, msg: m.indexOf(null) >= 0 ? 'Choose one for each row' + or : '' };
    }
    var vals = [].map.call(f.querySelectorAll('.ci-in'), function (x) { return x.value; }), empty = vals.every(function (x) { return !x.trim(); }), msg = '';
    if (k === 'balance') { if (empty) msg = 'Type the coefficients' + or; else if (vals.some(function (x) { return x.trim() && !/^[1-9]\d*$/.test(x.trim()); })) msg = 'Use whole numbers only'; }
    else if (vals.some(function (x) { return !x.trim(); })) msg = (vals.length > 1 ? 'Type both numbers' : 'Type a number') + or;
    else if (vals.some(function (x) { return !global.StChem.readNumber(x); })) msg = 'Type the number only, for example 0.25 or 2.5e-1';
    return { a: empty ? undefined : vals, msg: msg };
  }

  function copy(text, done) {
    function old() {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = 0; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* blocked */ } ta.remove(); done(ok);
    }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { done(true); }, old); else old();
  }

  function mount(host, unit) {
    var fresh = function () { return { view: 'start', phase: 'main', i: 0, a: {}, retried: false }; };
    var S = global.AnswerKeep.load('checkin') || fresh(), stop = null;
    var save = function () { global.AnswerKeep.save('checkin', S); };
    var mainQs = [].concat.apply([], unit.skills.map(function (s) { return s.qs; }));
    var base = function (s) { return s.qs.filter(function (q) { return mark(q, S.a[q.id]).ok; }).length; };
    var got = function (s) { return Math.min(2, base(s) + (S.retried && base(s) < 2 && mark(s.retry, S.a[s.retry.id]).ok ? 1 : 0)); };
    var retryQs = function () { return unit.skills.filter(function (s) { return base(s) < 2; }).map(function (s) { return s.retry; }); };
    var list = function () { return S.phase === 'main' ? mainQs : retryQs(); };
    function go(view, extra) { S.view = view; if (extra) Object.keys(extra).forEach(function (k) { S[k] = extra[k]; }); save(); render(true); }

    function bench(from, to) {
      return '<ul class="ci-bench">' + unit.skills.map(function (s, i) {
        var g = to ? to(s) : 0, y = function (n) { return n ? 140 - n * 71 : 145; };
        return '<li class="ci-tool"><div class="ci-tool-pic"><svg viewBox="0 0 140 141" aria-hidden="true"><defs><clipPath id="ci-c' + i + '"><rect class="tl-clip" data-y="' + y(g) +
          '" x="-10" y="0" width="160" height="300" style="transform:translateY(' + y(from ? from(s) : 0) + 'px)"/></clipPath></defs><g class="tl-out">' + global.CheckInTools[s.tool] + '</g>' +
          (to ? '<g clip-path="url(#ci-c' + i + ')">' + global.CheckInTools[s.tool] + '</g>' : '') + '</svg></div><div><b>' + s.name + '</b>' +
          (to ? '<span class="' + CLS[g] + '">' + WORD[g] + '</span>' : '') + '</div></li>';
      }).join('') + '</ul>';
    }

    function start() {
      host.innerHTML = '<h1 tabindex="-1">' + unit.title + '</h1>' + unit.intro.map(function (p) { return '<p class="ci-lead">' + p + '</p>'; }).join('') +
        bench() + '<div class="ci-foot"><button type="button" class="btn primary" data-go>Start</button></div>';
      host.querySelector('[data-go]').onclick = function () { go('ask', { i: 0 }); };
    }

    function ask() {
      var qs = list(), q = qs[S.i], last = S.i === qs.length - 1, retry = S.phase === 'retry';
      host.innerHTML = '<div class="ci-prog"><span>' + (retry ? 'New question ' : 'Question ') + (S.i + 1) + ' of ' + qs.length + '</span><ol class="ci-bar' + (retry ? '' : ' is-pairs') + '" aria-hidden="true">' +
        qs.map(function (x, i) { return '<li class="' + (i < S.i ? 'is-done' : i === S.i ? 'is-now' : '') + '"></li>'; }).join('') + '</ol></div>' +
        '<h1 id="ciTitle" tabindex="-1">' + q.ask + '</h1><p class="ci-lead">' + (q.lead || '') + '</p>' +
        (q.pic ? '<div class="ci-pic' + (q.pic.two ? ' is-two' : '') + (q.pic.eqn ? ' ci-eqn' : '') + '">' + q.pic.html + '</div>' : '') +
        '<form novalidate>' + answerBox(q, S.a[q.id]) + '<div class="ci-foot"><button type="button" class="btn" data-back>Back</button><span class="ci-msg" role="alert"></span>' +
        '<button type="submit" class="btn primary is-end">' + (last ? 'See my results' : 'Next') + '</button></div></form>';
      if (!q.lead) host.querySelector('.ci-lead').innerHTML = '&nbsp;', host.querySelector('.ci-lead').style.marginTop = '-0.75rem';
      if (q.pic && q.pic.run) stop = q.pic.run(host.querySelector('.ci-pic'));
      var f = host.querySelector('form'), msg = f.querySelector('.ci-msg');
      function keep() { var r = read(f, q); if (r.a === undefined) delete S.a[q.id]; else S.a[q.id] = r.a; save(); return r; }
      function touched(e) {
        msg.textContent = '';
        var u = f.elements.unsure;
        if (u && e.target === u) { if (u.checked) f.querySelectorAll('input').forEach(function (x) { if (x === u) return; if (x.type === 'radio') x.checked = false; else x.value = ''; }); }
        else if (u && (e.target.type === 'radio' || e.target.value)) u.checked = false;
        keep();
      }
      f.addEventListener('input', touched);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var r = keep();
        if (r.msg) { msg.textContent = r.msg; return; }
        if (!last) go('ask', { i: S.i + 1 }); else go('results', retry ? { retried: true, phase: 'main' } : {});
      });
      f.querySelector('[data-back]').onclick = function () {
        keep();
        if (S.i) go('ask', { i: S.i - 1 }); else if (retry) go('results', { phase: 'main' }); else go('start');
      };
    }

    // the sections to revisit: those of the questions that were missed, each once
    function links(s) {
      var out = [];
      s.qs.forEach(function (q) {
        var m = mark(q, S.a[q.id]); if (m.ok) return;
        var l = m.link || q.link;
        if (!out.some(function (o) { return o[1] === l[1]; })) out.push(l);
      });
      return out;
    }
    function answers() {
      return unit.skills.map(function (s) {
        var qs = s.qs.concat(S.retried && base(s) < 2 ? [s.retry] : []);
        return '<h3>' + s.name + '</h3>' + qs.map(function (q) {
          var a = S.a[q.id], m = mark(q, a), chain = /ua-x/.test(q.work.join(''));
          return '<div class="ci-ans ua-hold" data-q="' + q.id + '"><p class="ci-ans-q">' + (q.short || q.ask) + '</p><p class="ci-ans-you">' +
            (m.unsure ? '<b class="is-unsure">' + UNSURE + '</b>' : (m.ok ? '<b class="is-ready">Right:</b> ' : '<b>Not yet:</b> ') + said(q, a)) + '</p>' +
            (m.why ? '<p class="ci-why">' + m.why + '</p>' : '') +
            // a right choice isn't written out twice, and a result never breaks from its units
            (m.ok && q.because && kind(q) === 'pick' ? '' : '<div class="ci-work">' + q.work.map(function (l) { return '<div>' + l.replace(/ (= [^=<]*)$/, ' <span class="ua-step">$1</span>') + '</div>'; }).join('') + '</div>') +
            (q.because ? '<p class="ci-why">' + q.because + '</p>' : '') +
            (chain ? '<button type="button" class="btn" data-cross>Cross out the units</button>' : '') + '</div>';
        }).join('');
      }).join('');
    }
    function results() {
      var ready = unit.skills.filter(function (s) { return got(s) === 2; }).length, N = unit.skills.length, n = NUM[N].toLowerCase();
      var todo = unit.skills.filter(function (s) { return got(s) < 2; }).sort(function (a, b) { return got(a) - got(b); });
      host.innerHTML = '<h1 tabindex="-1">' + (ready === N ? 'All ' + n + ' tools are ready' : ready === 0 ? 'Our tools need some work first' : NUM[ready] + ' of our ' + n + ' tools ' + (ready === 1 ? 'is' : 'are') + ' ready') + '</h1>' +
        '<p class="ci-lead">These are the tools we will use in ' + unit.name + '. Each right answer fills in half of the tool.</p>' + bench(S.retried ? base : function () { return 0; }, got) +
        '<h2>' + (todo.length ? 'Before we start the unit' : 'We are ready to start the unit') + '</h2><ul class="ci-todo">' + todo.map(function (s) {
          return '<li><div><b>' + WORD[got(s)] + ': ' + s.name + '</b><p>' + s.why + '</p></div><div class="ci-links">' + links(s).map(function (l) { return '<a class="btn" href="' + l[1] + '">' + l[0] + '</a>'; }).join('') + '</div></li>';
        }).join('') + '</ul><div class="ci-foot ci-end">' +
        (todo.length && !S.retried ? '<button type="button" class="btn primary" data-retry>' + (todo.length === 1 ? 'Try a new question' : 'Try a new question for each') + '</button>' : '') +
        '<button type="button" class="btn" data-copy>Copy summary</button><button type="button" class="btn" data-print>Print</button><button type="button" class="btn" data-over>Start over</button><span role="status"></span></div>' +
        '<p class="ci-note">' + unit.outro + '</p>' +
        '<details class="ci-answers"><summary><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M6 3l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>See my answers</summary>' + answers() + '</details>';
      var on = function (sel, fn) { var b = host.querySelector(sel); if (b) b.onclick = fn; }, status = host.querySelector('[role=status]');
      var det = host.querySelector('.ci-answers'); det.open = !!S.open; det.addEventListener('toggle', function () { S.open = det.open; save(); });
      on('[data-retry]', function () { go('ask', { phase: 'retry', i: 0, open: false }); });
      on('[data-over]', function () { S = fresh(); go('start'); });
      on('[data-print]', function () { global.print(); });
      on('[data-copy]', function () { copy(summary(), function (ok) { status.textContent = ok ? 'Summary copied' : 'Copying is blocked here. Use Print'; }); });
      host.querySelectorAll('[data-cross]').forEach(function (b) { b.onclick = function () { b.parentElement.classList.add('ua-checked'); b.remove(); }; });
      var t = setTimeout(function () { host.querySelectorAll('.tl-clip').forEach(function (r, i) { r.style.transitionDelay = i * 160 + 'ms'; r.style.transform = 'translateY(' + r.dataset.y + 'px)'; }); }, 80);
      stop = function () { clearTimeout(t); };
    }
    function summary() {
      return [unit.name + ', ' + unit.title, new Date().toLocaleDateString('en-CA')].concat(unit.skills.map(function (s) {
        return s.name + ': ' + WORD[got(s)] + (got(s) < 2 ? ' (' + links(s).map(function (l) { return strip(l[0]); }).join(', ') + ')' : '');
      })).join('\n');
    }
    function render(moved) {
      if (stop) { stop(); stop = null; }
      ({ start: start, ask: ask, results: results })[S.view]();
      if (moved) { global.scrollTo(0, 0); host.querySelector('h1').focus({ preventScroll: true }); }
    }
    if (S.view === 'ask' && !list()[S.i]) S = fresh();
    render(false);
    return { unit: unit, state: function () { return S; }, set: function (s) { S = Object.assign(fresh(), s); save(); render(false); }, summary: summary, got: got, links: links };
  }
  global.CheckIn = { mount: mount, mark: mark, said: said, answerBox: answerBox, read: read, copy: copy, WORD: WORD, CLS: CLS, UNSURE: UNSURE };
})(window);
