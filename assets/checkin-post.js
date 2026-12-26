/* CheckInPost: the Post-Learning Check-In, the last practice before a test (docs/CHECK-INS.md). Uses the answer boxes, the marking
   and the tools of assets/checkin.js.

   CheckInPost.mount(host, unit)
   unit: { name, title, intro: [html], a: [task], b: [task] }
   a task (Part A, content): { id, name, tool, tag, ask, lead, pic, parts: [q] }   q: as in checkin.js, plus `say`, its own line
   b task (Part B, competency): { id, name, tool, tag, ask, lead, pic, asks: [html], sketch, sample: html, list: [[text, link]] }

   Part A is marked as soon as it is checked, with the working. Ready = every part right; Quick look = some parts right, or a
   mistake we know; Go back and redo = the rest. Part B: write (here or in a notebook), compare with a sample answer, tick what was
   included. Ready = everything ticked; Quick look = at least half. Any task can be tried again from the results. */
(function (global) {
  'use strict';
  var C = global.CheckIn, WORD = C.WORD, CLS = C.CLS, NEW = 'Not tried yet';
  var NUM = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var plain = function (h) { var d = document.createElement('div'); d.innerHTML = h; return d.textContent; };

  function mount(host, unit) {
    var all = unit.a.concat(unit.b), nA = unit.a.length;
    var fresh = function () { return { view: 'start', i: 0, a: {}, done: {}, text: {}, how: {}, ticks: {}, again: false, open: false }; };
    var S = global.AnswerKeep.load('post') || fresh(), stop = null;
    var save = function () { global.AnswerKeep.save('post', S); };
    var isA = function (t) { return unit.a.indexOf(t) >= 0; };
    function go(view, extra) { S.view = view; Object.assign(S, extra || {}); save(); render(true); }

    // how a task went: { level: null (not tried), 0, 1, 2; links; why: [html] }
    function result(t) {
      if (!S.done[t.id]) return { level: null, links: [], why: [] };
      var links = [], why = [], add = function (l) { if (!links.some(function (o) { return o[1] === l[1]; })) links.push(l); };
      if (isA(t)) {
        var a = S.a[t.id], ms = t.parts.map(function (q, i) { return C.mark(q, a === 'unsure' ? a : a[i]); });
        ms.forEach(function (m, i) { if (!m.ok) { add(m.link || t.parts[i].link); if (m.why) why.push(m.why); } });
        var right = ms.filter(function (m) { return m.ok; }).length;
        return { level: right === ms.length ? 2 : right || ms.some(function (m) { return m.near; }) ? 1 : 0, links: links, why: a === 'unsure' ? ['We weren’t sure about this one yet.'] : why, marks: ms };
      }
      var tk = S.how[t.id] === 'unsure' ? [] : S.ticks[t.id] || [], n = 0;
      t.list.forEach(function (l, i) { if (tk[i]) n++; else { add(l[1]); why.push(l[0]); } });
      return { level: n === t.list.length ? 2 : n * 2 >= t.list.length ? 1 : 0, links: links.slice(0, 2), why: S.how[t.id] === 'unsure' ? ['We weren’t sure about this one yet.'] : why.length ? ['Still to include: ' + why.map(function (w) { return w.replace(/^(A|[A-Z][a-z]+)(?=[\s:’])/, function (m) { return m.toLowerCase(); }); }).join('; ') + '.'] : [] };
    }

    function bench(tasks, show) {
      return '<ul class="ci-bench is-four">' + tasks.map(function (t) {
        var g = show ? result(t).level : null, y = function (n) { return n ? 140 - n * 71 : 145; };
        return '<li class="ci-tool"><div class="ci-tool-pic"><svg viewBox="0 0 140 141" aria-hidden="true"><defs><clipPath id="ci-' + t.id + '"><rect class="tl-clip" data-y="' + y(g) + '" x="-10" y="0" width="160" height="300" style="transform:translateY(145px)"/></clipPath></defs>' +
          '<g class="tl-out">' + global.CheckInTools[t.tool] + '</g>' + (show ? '<g clip-path="url(#ci-' + t.id + ')">' + global.CheckInTools[t.tool] + '</g>' : '') + '</svg></div><div><b>' + t.name + '</b>' +
          (show ? '<span class="' + (g === null ? '' : CLS[g]) + '">' + (g === null ? NEW : WORD[g]) + '</span>' : '') + '</div></li>';
      }).join('') + '</ul>';
    }

    function start() {
      host.innerHTML = '<h1 tabindex="-1">' + unit.title + '</h1>' + unit.intro.map(function (p) { return '<p class="ci-lead">' + p + '</p>'; }).join('') +
        '<div class="ci-foot" style="margin:0 0 2rem"><button type="button" class="btn primary" data-a>Start Part A</button><button type="button" class="btn" data-b>Go to Part B</button></div>' +
        '<h2>Part A: content</h2>' + bench(unit.a) + '<h2>Part B: competencies</h2>' + bench(unit.b);
      host.querySelector('[data-a]').onclick = function () { go('task', { i: 0 }); };
      host.querySelector('[data-b]').onclick = function () { go('task', { i: nA }); };
    }

    function work(q) {
      return '<div class="ci-work">' + q.work.map(function (l) { return '<div>' + l.replace(/ (= [^=<]*)$/, ' <span class="ua-step">$1</span>') + '</div>'; }).join('') + '</div>' + (q.because ? '<p class="ci-why">' + q.because + '</p>' : '') +
        (/ua-x/.test(q.work.join('')) ? '<button type="button" class="btn" data-cross>Cross out the units</button>' : '');
    }
    // on the task, the right choice is highlighted in the list (teacher, 2026-12-26), so it isn't written again below; keepWork: a line that adds something
    function verdict(q, a, full) {
      var m = C.mark(q, a), un = a === undefined || a === 'unsure', lit = !full && (q.pick || q.match);
      if (lit && un) return below(q);
      return '<p>' + (un ? (full ? '<b>' + C.UNSURE + '</b>' : '<b>Here is the working</b>') : '<b class="' + (m.ok ? 'is-ready">Right' : 'is-redo">Not yet') + (full ? ':</b> ' + C.said(q, a) : '</b>')) + '</p>' + (m.why ? '<p class="ci-why">' + m.why + '</p>' : '') + (lit ? below(q) : work(q));
    }
    function below(q) { return q.keepWork ? work(q) : '<p class="ci-why">' + q.because + '</p>'; }
    function crossing(root) { root.querySelectorAll('[data-cross]').forEach(function (b) { b.onclick = function () { b.parentElement.classList.add('ua-checked'); b.remove(); }; }); }

    function task() {
      var t = all[S.i], A = isA(t), done = !!S.done[t.id], last = S.i === all.length - 1;
      var next = S.again || last ? 'See my results' : S.i === nA - 1 ? 'Go to Part B' : 'Next';
      var a = S.a[t.id], un = a === 'unsure', body;
      if (A) {
        body = t.parts.map(function (q, i) {
          return '<div class="ci-part" data-part="' + i + '">' + (q.say ? '<p class="ci-part-ask">' + q.say + '</p>' : '') + C.answerBox(q, un || !a ? undefined : a[i], 'p' + i, true) + (done ? '<div class="ci-mark ua-hold" role="group">' + verdict(q, un ? 'unsure' : a[i]) + '</div>' : '') + '</div>';
        }).join('') + '<label class="ci-opt is-unsure"' + (done && !un ? ' hidden' : '') + '><input type="checkbox" name="unsure"' + (un ? ' checked' : '') + '><span>' + C.UNSURE + '. Show me the working</span></label>';
      } else {
        var how = S.how[t.id], tk = S.ticks[t.id] || [], box = function (v, s) { return '<label class="ci-opt is-unsure"' + (done && how !== v ? ' hidden' : '') + '><input type="checkbox" name="how" value="' + v + '"' + (how === v ? ' checked' : '') + (done ? ' disabled' : '') + '><span>' + s + '</span></label>'; };
        body = (t.asks ? '<ol class="ci-asks" type="a">' + t.asks.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' : '') +
          '<label><b>' + (t.sketch ? 'Sketch on paper, then explain here' : 'Your answer') + '</b><textarea class="ci-text"' + (done ? ' readonly' : '') + '>' + esc(S.text[t.id] || '') + '</textarea></label><div class="ci-pair">' +
          box('paper', 'I wrote my answer in my notebook') + box('unsure', C.UNSURE + '. Show me a sample answer') + '</div>' +
          (done ? '<div class="ci-sample"><h2 tabindex="-1">A sample answer</h2>' + t.sample + '</div>' + (how === 'unsure' ? '<h2>What a full answer includes</h2><ul class="ci-asks">' + t.list.map(function (l) { return '<li>' + l[0] + '</li>'; }).join('') + '</ul>' :
            '<h2>Did your answer include these?</h2><p class="ci-help" style="margin-top:0">Tick each one that is in your answer. Different words are fine.</p><div class="ci-ticks">' + t.list.map(function (l, i) { return '<label class="ci-opt"><input type="checkbox" name="tick" value="' + i + '"' + (tk[i] ? ' checked' : '') + '><span>' + l[0] + '</span></label>'; }).join('') + '</div>') : '');
      }
      host.innerHTML = '<div class="ci-prog"><span>' + (A ? 'Part A, task ' + (S.i + 1) + ' of ' + nA : 'Part B, task ' + (S.i - nA + 1) + ' of ' + unit.b.length) + '</span><ol class="ci-bar is-parts" aria-hidden="true">' +
        all.map(function (x, i) { return '<li class="' + (i === S.i ? 'is-now' : S.done[x.id] ? 'is-done' : '') + '"></li>'; }).join('') + '</ol></div>' +
        '<h1 id="ciTitle" tabindex="-1">' + t.ask + '</h1><p class="ci-lead">' + (t.lead || '') + '</p><p class="ci-tags">' + t.tag + '</p>' +
        (t.pic ? '<div class="ci-pic">' + t.pic.html + '</div>' : '') + '<form novalidate class="' + (done ? 'is-checked' : '') + '">' + body +
        '<div class="ci-foot"><button type="button" class="btn" data-back>Back</button><button type="button" class="btn" data-res' + (done && next === 'See my results' ? ' style="display:none"' : '') + '>My results</button><span class="ci-msg" role="alert"></span>' +
        '<button type="submit" class="btn primary is-end">' + (done ? next : A ? 'Check' : 'Compare with a sample answer') + '</button></div></form>';
      if (!t.lead) host.querySelector('.ci-lead').remove(), host.querySelector('.ci-tags').style.marginTop = '0.5rem';
      if (t.pic && t.pic.run) stop = t.pic.run(host.querySelector('.ci-pic'));
      var f = host.querySelector('form'), msg = f.querySelector('.ci-msg');
      crossing(f);
      if (A && done) {
        f.querySelectorAll('.ci-part input, input[name=unsure]').forEach(function (x) { x.disabled = true; });
        t.parts.forEach(function (q, i) {   // highlight the right choice, and mark a wrong one
          var root = f.querySelector('[data-part="' + i + '"]');
          if (q.pick) root.querySelectorAll('.ci-opt').forEach(function (l, j) { if (q.pick[j].ok) l.classList.add('is-right'); else if (!un && j === a[i]) l.classList.add('is-wrong'); });
          if (q.match) root.querySelectorAll('fieldset').forEach(function (fs, r) { fs.querySelectorAll('.ci-opt').forEach(function (l, j) { if (j === q.match.items[r][1]) l.classList.add('is-right'); else if (!un && j === a[i][r]) l.classList.add('is-wrong'); }); });
        });
      }
      function keep() {   // reads everything on the form; returns what is missing
        if (done && A) return '';
        if (A) {
          if (f.elements.unsure.checked) { S.a[t.id] = 'unsure'; save(); return ''; }
          var rs = t.parts.map(function (q, i) { return C.read(f.querySelector('[data-part="' + i + '"]'), q, 'p' + i); });
          S.a[t.id] = rs.map(function (r) { return r.a === undefined ? null : r.a; }); save();
          return (rs.filter(function (r) { return r.msg; })[0] || {}).msg || '';
        }
        S.text[t.id] = f.querySelector('.ci-text').value;
        if (!done) { var h = f.querySelector('input[name=how]:checked'); S.how[t.id] = h ? h.value : ''; }
        else if (S.how[t.id] !== 'unsure') S.ticks[t.id] = [].map.call(f.querySelectorAll('input[name=tick]'), function (x) { return x.checked; });
        save();
        return S.text[t.id].trim() || S.how[t.id] ? '' : 'Write your answer first, even a few points, or tick one of the boxes';
      }
      f.addEventListener('input', function (e) {
        msg.textContent = '';
        var u = f.elements.unsure, x = e.target;
        if (u && x === u) { if (u.checked) f.querySelectorAll('.ci-part input').forEach(function (n) { if (n.type === 'radio') n.checked = false; else n.value = ''; }); }
        else if (u) u.checked = false;
        if (x.name === 'how' && x.checked) f.querySelectorAll('input[name=how]').forEach(function (n) { if (n !== x) n.checked = false; });
        keep();
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var m = keep(); if (m && !done) { msg.textContent = m; return; }
        if (!done) {
          S.done[t.id] = true; save(); render(false);
          var n = host.querySelector(A ? '.ci-mark' : '.ci-sample h2'); if (A) n.tabIndex = -1;
          n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        } else if (S.again || last) go('results', { again: false }); else go('task', { i: S.i + 1 });
      });
      f.querySelector('[data-back]').onclick = function () { keep(); if (S.again) go('results', { again: false }); else if (S.i) go('task', { i: S.i - 1 }); else go('start'); };
      f.querySelector('[data-res]').onclick = function () { keep(); go('results', { again: false }); };
    }

    function answers() {
      return all.filter(function (t) { return S.done[t.id]; }).map(function (t) {
        if (isA(t)) return '<h3>' + t.name + '</h3>' + t.parts.map(function (q, i) {
          return '<div class="ci-ans ci-mark ua-hold"><p class="ci-ans-q">' + (q.say || t.ask) + '</p>' + verdict(q, S.a[t.id] === 'unsure' ? 'unsure' : S.a[t.id][i], true) + '</div>'; }).join('');
        var tk = S.how[t.id] === 'unsure' ? [] : S.ticks[t.id] || [];
        return '<h3>' + t.name + '</h3><div class="ci-ans"><p class="ci-ans-q">' + t.ask + '</p><p class="ci-ans-you ci-ans-text">' + (esc((S.text[t.id] || '').trim()) || (S.how[t.id] === 'paper' ? 'In my notebook' : C.UNSURE)) + '</p><ul>' +
          t.list.map(function (l, i) { return '<li>' + (tk[i] ? '<b>Included:</b> ' : '<b class="is-redo">Still to include:</b> ') + l[0] + '</li>'; }).join('') + '</ul></div>';
      }).join('');
    }
    function results() {
      var R = all.map(function (t) { return { t: t, r: result(t) }; }), ready = function (list) { return R.filter(function (x) { return list.indexOf(x.t) >= 0 && x.r.level === 2; }).length; };
      var ra = ready(unit.a), rb = ready(unit.b), tried = R.filter(function (x) { return x.r.level !== null; }).length, untried = R.filter(function (x) { return x.r.level === null; });
      var todo = R.filter(function (x) { return x.r.level === 0 || x.r.level === 1; }).sort(function (p, q) { return p.r.level - q.r.level; });
      host.innerHTML = '<h1 tabindex="-1">' + (ra + rb === all.length ? 'Every skill and competency is ready' : !tried ? 'Nothing to show yet' : NUM[ra] + ' of ' + NUM[nA].toLowerCase() + ' skills and ' + NUM[rb].toLowerCase() + ' of ' + NUM[unit.b.length].toLowerCase() + ' competencies are ready') + '</h1>' +
        '<p class="ci-lead">A full picture is ready. Half a picture needs a quick look.</p>' +
        (untried.length ? '<div class="ci-foot" style="margin:0 0 2rem"><button type="button" class="btn primary" data-rest>' + (tried ? 'Do the tasks we haven’t tried' : 'Start Part A') + '</button></div>' : '') +
        '<h2>Part A: content</h2>' + bench(unit.a, true) + '<h2>Part B: competencies</h2>' + bench(unit.b, true) +
        (todo.length ? '<h2>Before the test</h2><ul class="ci-todo">' + todo.map(function (x) {
          return '<li><div><b>' + WORD[x.r.level] + ': ' + x.t.name + '</b>' + x.r.why.map(function (w) { return '<p>' + w + '</p>'; }).join('') + '</div><div class="ci-links">' + x.r.links.map(function (l) { return '<a class="btn" href="' + l[1] + '">' + l[0] + '</a>'; }).join('') +
            '<button type="button" class="btn is-again" data-again="' + x.t.id + '">Try this task again</button></div></li>'; }).join('') + '</ul>' : '') +
        '<div class="ci-foot ci-end"><button type="button" class="btn" data-copy>Copy summary</button><button type="button" class="btn" data-print>Print</button><button type="button" class="btn" data-over>Start over</button><span role="status"></span></div>' +
        '<p class="ci-note">This isn’t for marks. Part B depends on our own ticks, so be honest with them.</p>' +
        (tried ? '<details class="ci-answers"><summary><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M6 3l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>See my answers</summary>' + answers() + '</details>' : '');
      var on = function (sel, fn) { var b = host.querySelector(sel); if (b) b.onclick = fn; }, status = host.querySelector('[role=status]'), det = host.querySelector('.ci-answers');
      if (det) { det.open = !!S.open; det.addEventListener('toggle', function () { S.open = det.open; save(); }); crossing(det); }
      on('[data-rest]', function () { go('task', { i: all.indexOf(untried[0].t), again: false }); });
      on('[data-over]', function () { S = fresh(); go('start'); });
      on('[data-print]', function () { global.print(); });
      on('[data-copy]', function () { C.copy(summary(), function (ok) { status.textContent = ok ? 'Summary copied' : 'Copying is blocked here. Use Print'; }); });
      host.querySelectorAll('[data-again]').forEach(function (b) { b.onclick = function () {
        var id = b.dataset.again; ['a', 'done', 'how', 'ticks'].forEach(function (k) { delete S[k][id]; });   // the written answer stays, to build on
        go('task', { i: all.findIndex(function (t) { return t.id === id; }), again: true }); }; });
      var tm = setTimeout(function () { host.querySelectorAll('.tl-clip').forEach(function (r, i) { r.style.transitionDelay = i * 90 + 'ms'; r.style.transform = 'translateY(' + r.dataset.y + 'px)'; }); }, 80);
      stop = function () { clearTimeout(tm); };
    }
    function summary() {
      var line = function (t) { var r = result(t); return t.name + ': ' + (r.level === null ? NEW : WORD[r.level]) + (r.links.length ? ' (' + r.links.map(function (l) { return plain(l[0]); }).join(', ') + ')' : ''); };
      return [unit.name + ', ' + unit.title, new Date().toLocaleDateString('en-CA'), '', 'Part A: content'].concat(unit.a.map(line), ['', 'Part B: competencies'], unit.b.map(line)).join('\n');
    }

    function render(moved) {
      if (stop) { stop(); stop = null; }
      ({ start: start, task: task, results: results })[S.view]();
      if (moved) { global.scrollTo(0, 0); host.querySelector('h1').focus({ preventScroll: true }); }
    }
    render(false);
    return { unit: unit, state: function () { return S; }, set: function (s) { S = Object.assign(fresh(), s); save(); render(false); }, result: result, summary: summary };
  }
  global.CheckInPost = { mount: mount };
})(window);
