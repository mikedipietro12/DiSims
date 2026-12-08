/* Answers that stay (user, 2026-12-07). A Guide clears its stage and builds it again every time a student moves to
   another section or tab, so typed answers, picked choices and "Show the answer" progress used to be lost. This file
   keeps them until the tab is closed (sessionStorage), so a refresh keeps them too, and the next student on a shared
   device starts fresh. Questions only: worked-example steppers start from the first step again.

   How: while a section is on the stage, the student's clicks, typing and Enter presses inside its question widgets
   are written down, in order. When the section is built again, they are played back through the widgets' own
   code, so every mark, reason and revealed line comes back exactly as the student left it.

   const keep = AnswerKeep.create({
     questions,   // optional selector: only what is inside a match counts (e.g. '.ab-card, .st-prac'); none: everything
     skip         // optional selector: never written down (e.g. a "Run it" button that starts a simulation)
   });
   keep.open(key, roots)   after a section is built: key names the section (and tab), roots are the elements that
                           hold its questions. Plays back what was saved, then starts writing down. key null: stop.
   keep.close()            before the stage is cleared (so nothing the rebuild does is written down)
   keep.reset()            forget the open section's answers (a Start over that builds the section again)
   keep.put(name, value) / keep.get(name)   a value of the section's own (e.g. how many answer lines are shown)
   keep.replaying()        true while answers are played back

   In a widget: data-keep="skip" on a control leaves it out; data-keep="reset" makes it a Start over (the saved
   answers go); data-keep="click" marks something clickable that is not a button (a card that goes back to the tray);
   data-keep-id="…" names an element whose place can change (shuffled tiles), so it is found by name.
   Only a real click or key press counts, so a widget's own clicks are not written down twice. Dev checks set
   AnswerKeep.untrusted = true so their scripted clicks count (assets/dev/answer-keep-check.html). */
(function (global) {
  'use strict';

  var STORE = 'answer-keep:' + location.pathname;
  var all = {};
  try { all = JSON.parse(global.sessionStorage.getItem(STORE)) || {}; } catch (e) { all = {}; }
  function write() {
    try { global.sessionStorage.setItem(STORE, JSON.stringify(all)); } catch (e) { /* private window or full */ }
  }

  var CLICKABLE = 'button, [role="button"], input[type="checkbox"], input[type="radio"], [data-keep="click"]';
  var TYPED = 'input, select, textarea';

  function create(o) {
    o = o || {};
    var key = null, roots = [], playing = false;

    function entry(make) {
      if (!key) return null;
      if (!all[key] && make) all[key] = { log: [], data: {} };
      return all[key] || null;
    }
    function rootOf(n) {
      for (var i = 0; i < roots.length; i++) if (roots[i] && roots[i].contains(n)) return i;
      return -1;
    }
    // where n is: its root, then each step down (a child's index, or its data-keep-id)
    function pathOf(n) {
      var r = rootOf(n); if (r < 0) return null;
      var p = [];
      for (var x = n; x !== roots[r]; x = x.parentElement) {
        if (!x || !x.parentElement) return null;
        var id = x.getAttribute('data-keep-id');
        p.unshift(id != null ? '#' + id : Array.prototype.indexOf.call(x.parentElement.children, x));
      }
      p.unshift(r);
      return p;
    }
    function find(p) {
      var x = roots[p[0]];
      for (var i = 1; x && i < p.length; i++) {
        var s = p[i];
        if (typeof s === 'string') {
          var kids = x.children, hit = null;
          for (var k = 0; k < kids.length; k++) if (kids[k].getAttribute('data-keep-id') === s.slice(1)) { hit = kids[k]; break; }
          x = hit;
        } else x = x.children[s];
      }
      return x || null;
    }
    // the control an event belongs to, if it is one we keep
    function control(e, sel) {
      if (!key || playing || !(e.isTrusted || global.AnswerKeep.untrusted) || !e.target || !e.target.closest) return null;
      var t = e.target.closest(sel);
      if (!t || rootOf(t) < 0) return null;
      if (o.questions && !t.closest(o.questions)) return null;
      if (t.closest('[data-keep="skip"]') || (o.skip && t.closest(o.skip))) return null;
      return t;
    }
    function add(rec) {
      var en = entry(true), log = en.log, last = log[log.length - 1];
      // typing: one record per box until something else happens
      if (rec.t === 'v' && last && last.t === 'v' && String(last.p) === String(rec.p)) last.v = rec.v;
      else log.push(rec);
      write();
    }

    function onClick(e) {
      var t = control(e, CLICKABLE); if (!t) return;
      if (t.closest('[data-keep="reset"]')) { reset(); return; }
      var p = pathOf(t); if (p) add({ t: 'c', p: p });
    }
    function onType(e) {
      var t = control(e, TYPED); if (!t || t.type === 'checkbox' || t.type === 'radio') return;
      var p = pathOf(t); if (!p) return;
      // a change event after typing (or after Enter) repeats the value: played back, it would clear the box's mark
      var log = (entry(false) || { log: [] }).log;
      for (var i = log.length - 1; i >= 0; i--) if (log[i].t === 'v' && String(log[i].p) === String(p)) { if (log[i].v === t.value) return; break; }
      add({ t: 'v', p: p, v: t.value });
    }
    // Enter in a box checks it; Enter or Space on a control that is not a real button (an SVG label) picks it.
    // A real button turns its keys into a click, which is written down already.
    function onKey(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var t = control(e, TYPED + ', [role="button"]'); if (!t || t.tagName === 'BUTTON') return;
      var typed = /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
      if (typed && e.key !== 'Enter') return;
      var p = pathOf(t); if (!p) return;
      if (typed) add({ t: 'v', p: p, v: t.value });
      add({ t: 'k', p: p, k: e.key });
    }
    document.addEventListener('click', onClick, true);
    document.addEventListener('input', onType, true);
    document.addEventListener('change', onType, true);
    document.addEventListener('keydown', onKey, true);

    function play() {
      var en = entry(false); if (!en || !en.log.length) return;
      playing = true;
      try {
        en.log.forEach(function (r) {
          var n = find(r.p); if (!n) return;
          try {
            if (r.t === 'c') {
              if (typeof n.click === 'function') n.click();
              else n.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
            } else if (r.t === 'v') {
              n.value = r.v;
              n.dispatchEvent(new Event('input', { bubbles: true }));
              n.dispatchEvent(new Event('change', { bubbles: true }));
            } else if (r.t === 'k') {
              n.dispatchEvent(new KeyboardEvent('keydown', { key: r.k, bubbles: true, cancelable: true }));
            }
          } catch (err) { /* a widget that changed since: skip that answer */ }
        });
      } finally { playing = false; }
    }

    function open(k, r) {
      key = k || null;
      roots = (r || []).filter(Boolean);
      if (key) play();
    }
    function close() { key = null; roots = []; }
    function reset() {
      if (!key) return;
      delete all[key]; write();
    }
    function put(name, value) {
      var en = entry(true); if (!en) return;
      en.data[name] = value; write();
    }
    function get(name) {
      var en = entry(false);
      return en && en.data ? en.data[name] : undefined;
    }
    return { open: open, close: close, reset: reset, put: put, get: get, replaying: function () { return playing; } };
  }

  // a whole object saved as one value (a Guide that already keeps its answers in memory across sections)
  function load(name) {
    try { return JSON.parse(global.sessionStorage.getItem('answer-keep:' + location.pathname + ':' + name)); } catch (e) { return null; }
  }
  function save(name, value) {
    try { global.sessionStorage.setItem('answer-keep:' + location.pathname + ':' + name, JSON.stringify(value)); } catch (e) { /* private window */ }
  }

  global.AnswerKeep = { create: create, load: load, save: save };
})(window);
