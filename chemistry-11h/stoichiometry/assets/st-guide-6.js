/* Guide 6 stage sections (redox.html): Part 2.3 Redox. Loads before ap-chemistry-12/acids-bases/assets/ab-guide.js, which
   calls window.AbGuideMore(kit) and adds these to its sections (the same controller as Guides 1 to 5). Shared pieces come
   from StKit (assets/st-kit.js); scenes from StDraw6 (assets/st-draw-6.js).
   The plan: lots of showing, all about the transfer of electrons, a small game ranking oxidizing agents (the class does it
   for real). Visual primary: no sentences on the stage. Electrons are yellow (--st-e), what is oxidized orange (--st-ox),
   what is reduced teal (--st-red), always with the word as well. The ranking follows the order of the Data Booklet's
   reduction table (Ag⁺, Cu²⁺, Pb²⁺, Zn²⁺, Mg²⁺). Question cards live only in the Your turn sections. Practice is our own. */
(function () {
  'use strict';
  const D6 = window.StDraw6;
  window.AbGuideMore = function (K) {
    const { UI, el, left, right, footL } = K;
    const S = window.StKit(K);
    const { x, scene, steps, cards, opt, practice } = S;

    // Unicode chemistry → HTML: H₂O → H<sub>2</sub>O, Cu²⁺ → Cu<sup>2+</sup>. {2e⁻} → an electron term (yellow)
    const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−' };
    const u2h = s => String(s).replace(/[₀-₉]+/g, m => '<sub>' + [...m].map(c => SUB.indexOf(c)).join('') + '</sub>')
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, m => '<sup>' + [...m].map(c => SUP[c]).join('') + '</sup>');
    const E = s => u2h(s).replace(/\{(.*?)\}/g, '<span class="st-e">$1</span>');
    const eqS = s => u2h(s).replace(/\[(.*?)\]/g, (m, t) => x(t));                                   // spectators struck
    const eqM = s => u2h(s).replace(/\[(.*?)\]/g, (m, t) => '<span class="st-spec">' + t + '</span>');   // spectators marked
    const eqP = s => u2h(s).replace(/\[(.*?)\]/g, '$1');
    const bold = (s, part) => u2h(s).replace(u2h(part), '<b class="st-hl">' + u2h(part) + '</b>');
    const L = n => Array.from({ length: n }, (_, i) => ({ state: i + 1 }));

    // ---------- half-reactions under the picture: one row each, the electrons struck once they cancel ----------
    // rows: [label, kind ('ox' | 'red' | 'all'), equation, doubled equation (or null)]. show(n, strike, doubled)
    function halfRows(rows) {
      const box = el('div', 'st-half'); box.setAttribute('aria-live', 'polite');
      box.innerHTML = rows.map(([lab, kind, eq, dbl], k) => '<div class="st-half-row is-' + kind + '" data-k="' + k + '"><span class="st-half-lab">' + lab + '</span>' +
        '<span class="st-half-eq"><span class="st-half-a">' + E(eq) + '</span>' + (dbl ? '<span class="st-half-b">' + E(dbl) + ' <span class="st-half-x2">× 2</span></span>' : '') + '</span></div>').join('');
      right.appendChild(box);
      return (n, strike, doubled) => {
        box.querySelectorAll('.st-half-row').forEach(r => r.classList.toggle('is-on', +r.dataset.k < n));
        box.querySelectorAll('.st-half-a, .st-half-b').forEach(s => s.classList.toggle('is-off', !!s.parentNode.querySelector('.st-half-b') && (s.classList.contains('st-half-a') === !!doubled)));
        box.querySelectorAll('.st-half-row:not(.is-all) .st-e').forEach(s => s.classList.toggle('ua-x', !!strike));
      };
    }

    // ---------- oxidizing and reducing agents, marked on an equation ----------
    // terms: [reactant 1, reactant 2, product 1, product 2]; giver: the reactant that loses electrons (0 or 1); n: '2e⁻'
    // show: 0 the equation · 1 the electrons moving (an arc from the giver to the other reactant) · 2 oxidized / reduced ·
    // 3 the agents. Every label is there from the start, hidden, so the size never changes.
    function agentEq(spec) {
      const wrap = el('div', 'st-ag-wrap');
      const role = (k, which) => {
        if (k > 1) return '<span class="st-ag-r is-off">&nbsp;</span>';
        const ox = k === spec.giver;
        return which === 0 ? '<span class="st-ag-r st-ag-r1 ' + (ox ? 'is-ox' : 'is-red') + '">' + (ox ? 'oxidized' : 'reduced') + '</span>'
          : '<span class="st-ag-r st-ag-r2 is-agent">' + (ox ? 'reducing agent' : 'oxidizing agent') + '</span>';
      };
      const cell = (f, k) => '<span class="st-ag-sp" data-k="' + k + '"><span class="st-ag-f">' + u2h(f) + '</span>' + role(k, 0) + role(k, 1) + '</span>';
      const op = s => '<span class="st-ag-op">' + s + '</span>';
      const t = spec.terms;
      wrap.innerHTML = '<span class="st-ag">' + cell(t[0], 0) + op('+') + cell(t[1], 1) + op('→') + cell(t[2], 2) + op('+') + cell(t[3], 3) + '</span>' +
        '<svg class="st-ag-svg" aria-hidden="true"><path class="st-ag-arc"/><path class="st-ag-head"/><text class="st-ag-arc-lab" text-anchor="middle"></text></svg>';
      left.appendChild(wrap);
      const svg = wrap.querySelector('svg'), arc = svg.querySelector('.st-ag-arc'), head = svg.querySelector('.st-ag-head'), lab = svg.querySelector('text');
      let shown = 0;
      function arcDraw() {
        const fs = wrap.querySelectorAll('.st-ag-f'), w = wrap.getBoundingClientRect();
        if (!w.width) return;
        const a = fs[spec.giver].getBoundingClientRect(), b = fs[1 - spec.giver].getBoundingClientRect();
        const x1 = a.left + a.width / 2 - w.left, x2 = b.left + b.width / 2 - w.left, y = Math.min(a.top, b.top) - w.top - 4, h = Math.max(26, Math.min(48, Math.abs(x2 - x1) * 0.3));
        const fz = parseFloat(getComputedStyle(wrap).fontSize);
        arc.setAttribute('d', 'M' + x1 + ',' + y + ' Q' + (x1 + x2) / 2 + ',' + (y - 2 * h) + ' ' + x2 + ',' + y);
        const dir = Math.sign(x2 - x1), ang = Math.atan2(2 * h, (x2 - x1) / 2 * dir) * dir;   // the arc's slope where it lands
        const hx = x2, hy = y, s = fz * 0.42, back = Math.atan2(-(2 * h) / 2, -(x2 - x1) / 2);
        head.setAttribute('d', 'M' + hx + ',' + hy + ' L' + (hx + Math.cos(back - 0.45) * s) + ',' + (hy + Math.sin(back - 0.45) * s) + ' L' + (hx + Math.cos(back + 0.45) * s) + ',' + (hy + Math.sin(back + 0.45) * s) + ' Z');
        lab.setAttribute('x', (x1 + x2) / 2); lab.setAttribute('y', y - h - fz * 0.25); lab.style.fontSize = (fz * 0.62) + 'px';
        lab.textContent = spec.n;
        void ang;
      }
      const ro = new ResizeObserver(arcDraw); ro.observe(wrap);
      const set = n => {
        shown = n;
        svg.classList.toggle('is-on', n >= 1);
        wrap.querySelectorAll('.st-ag-r1').forEach(r => r.classList.toggle('is-off', n < 2));
        wrap.querySelectorAll('.st-ag-r2').forEach(r => r.classList.toggle('is-off', n < 3));
        arcDraw();
      };
      set(0);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(arcDraw);
      return set;
    }
    const AGENTS = {
      zn: { terms: ['Zn(s)', 'Cu²⁺(aq)', 'Zn²⁺(aq)', 'Cu(s)'], giver: 0, n: '2e⁻' },
      ag: { terms: ['Cu(s)', '2 Ag⁺(aq)', 'Cu²⁺(aq)', '2 Ag(s)'], giver: 0, n: '2e⁻' },
      cl: { terms: ['Cl₂(aq)', '2 Br⁻(aq)', '2 Cl⁻(aq)', 'Br₂(aq)'], giver: 1, n: '2e⁻' },
      // more examples for the Chemistry 12 Electrochemistry Guide's review (ec-guide.js picks them)
      mg: { terms: ['Mg(s)', '2 H⁺(aq)', 'Mg²⁺(aq)', 'H₂(g)'], giver: 0, n: '2e⁻' },
      fe: { terms: ['2 Fe³⁺(aq)', 'Sn²⁺(aq)', '2 Fe²⁺(aq)', 'Sn⁴⁺(aq)'], giver: 1, n: '2e⁻' }
    };

    // ---------- oxidation numbers written over the elements ----------
    // a formula: [[element with its subscript, oxidation number], …] and its charge ('²⁻'); ops and coefficients are
    // tokens too, so everything sits on one baseline with the numbers above it. on: which numbers show (true: all)
    const tok = (top, body, cls) => '<span class="st-on' + (cls ? ' ' + cls : '') + '"><span class="st-on-n' + (top ? '' : ' is-blank') + '">' + (top || '&nbsp;') + '</span><span class="st-on-el">' + body + '</span></span>';
    function onF(parts, charge, on, mark) {
      return parts.map(([e, n], i) => tok(n, u2h(e), 'is-el' + (on === true || (on && on.indexOf(i) >= 0) ? '' : ' is-hid') + (mark && mark[e.replace(/[₀-₉]/g, '')] ? ' is-' + mark[e.replace(/[₀-₉]/g, '')] : '') + '" data-el="' + e.replace(/[₀-₉]/g, '')))
        .join('') + (charge ? tok('', '<sup>' + u2h(charge).replace(/<\/?sup>/g, '') + '</sup>', 'is-chg') : '');
    }
    // an equation: terms [coefficient, parts, charge, state]; split: the index of the first product
    function onEq(terms, split, showL, showR, mark) {
      return '<span class="st-on-line">' + terms.map(([c, parts, chg, st], i) => {
        const side = i < split ? showL : showR;
        return (i ? tok('', i === split ? '→' : '+', 'is-op') : '') + '<span class="st-on-term">' + (c ? tok('', c, 'is-co') : '') + onF(parts, chg, side ? true : [], side ? mark : null) + (st ? tok('', st, 'is-st') : '') + '</span>';
      }).join('') + '</span>';
    }
    // the rules, one at a time, each with its examples
    const RULES = [
      ['<b>An element on its own:</b> 0', [[[['Zn', '0']]], [[['O₂', '0']]], [[['Cu', '0']]]]],
      ['<b>A monatomic ion:</b> its charge', [[[['Zn', '+2']], '²⁺'], [[['Cl', '−1']], '⁻']]],
      ['<b>Oxygen:</b> −2 (−1 in a peroxide, such as H<sub>2</sub>O<sub>2</sub>)', [[[['C', ''], ['O₂', '−2']]], [[['H₂', ''], ['O₂', '−1']]]]],
      ['<b>Hydrogen:</b> +1 (−1 with a metal, as in NaH)', [[[['H₂', '+1'], ['O', '']]], [[['Na', ''], ['H', '−1']]]]],
      ['<b>Group 1 metals:</b> +1 · <b>Group 2 metals:</b> +2', [[[['Na', '+1'], ['Cl', '']]], [[['Mg', '+2'], ['O', '']]]]],
      ['<b>They add up to the charge:</b> 0 for a compound, the charge for a polyatomic ion', [[[['S', '+6'], ['O₄', '−2']], '²⁻']]]
    ];
    function rules() {
      const list = el('ol', 'st-rules');
      list.innerHTML = RULES.map(([t, exs], k) => '<li class="st-rule" data-k="' + k + '"><span class="st-rule-t">' + t + '</span><span class="st-rule-ex">' +
        exs.map(([parts, chg]) => '<span class="st-on-line">' + onF(parts.map(([e, n]) => [e, n]), chg, parts.map((q, i) => q[1] ? i : -1).filter(i => i >= 0)) + '</span>').join('') + '</span></li>').join('');
      left.appendChild(list);
      // every rule is on the stage from the start (no slide starts blank, teacher 2026-12-16); Next step outlines one at a time
      list.querySelectorAll('.st-rule').forEach(r => r.classList.add('is-on'));
      S.stepper(L(RULES.length), i => list.querySelectorAll('.st-rule').forEach(r => r.classList.toggle('is-now', +r.dataset.k === i)));
    }
    // a worked one: the numbers we know go up first, then the sum, then the one we were looking for
    const WORKED = {
      h2so4: { parts: [['H₂', '+1'], ['S', '+6'], ['O₄', '−2']], chg: '', find: 1,
        lines: ['2(+1) + S + 4(−2) = 0', 'S − 6 = 0', 'S = +6'] },
      cr2o7: { parts: [['Cr₂', '+6'], ['O₇', '−2']], chg: '²⁻', find: 0,
        lines: ['2 Cr + 7(−2) = −2', '2 Cr = +12', 'Cr = +6'] }
    };
    function worked(key) {
      const W = WORKED[key], known = W.parts.map((_, i) => i).filter(i => i !== W.find);
      const box = el('div', 'st-onw');
      const fEl = el('div', 'st-onw-f'), work = el('div', 'st-onw-lines');
      work.innerHTML = W.lines.map((l, k) => '<div class="st-onw-line" data-k="' + k + '">' + u2h(l).replace(/(Cr|S) = (\+\d+)$/, '$1 = <b>$2</b>') + '</div>').join('');
      box.append(fEl, work); left.appendChild(box);
      const draw = i => {
        fEl.innerHTML = '<span class="st-on-line">' + onF(W.parts, W.chg, i >= 0 ? (i >= 4 ? true : known) : [], i >= 4 ? { [W.parts[W.find][0].replace(/[₀-₉]/g, '')]: 'found' } : null) + '</span>';
        work.querySelectorAll('.st-onw-line').forEach(l => l.classList.toggle('is-on', +l.dataset.k < i));
      };
      draw(-1);
      S.stepper(L(5), draw);
    }
    // using them: an equation with every oxidation number, and what changed
    const USE = {
      mg: { terms: [['2', [['Mg', '0']], '', '(s)'], ['', [['O₂', '0']], '', '(g)'], ['2', [['Mg', '+2'], ['O', '−2']], '', '(s)']], split: 2,
        mark: { Mg: 'ox', O: 'red' }, say: [['ox', 'Mg: 0 → +2', 'oxidized'], ['red', 'O: 0 → −2', 'reduced']] },
      ch4: { terms: [['', [['C', '−4'], ['H₄', '+1']], '', '(g)'], ['2', [['O₂', '0']], '', '(g)'], ['', [['C', '+4'], ['O₂', '−2']], '', '(g)'], ['2', [['H₂', '+1'], ['O', '−2']], '', '(l)']], split: 2,
        mark: { C: 'ox', O: 'red' }, say: [['ox', 'C: −4 → +4', 'oxidized'], ['red', 'O: 0 → −2', 'reduced'], ['same', 'H: +1 → +1', 'no change']] },
      agcl: { terms: [['', [['Ag', '+1'], ['N', '+5'], ['O₃', '−2']], '', '(aq)'], ['', [['Na', '+1'], ['Cl', '−1']], '', '(aq)'], ['', [['Ag', '+1'], ['Cl', '−1']], '', '(s)'], ['', [['Na', '+1'], ['N', '+5'], ['O₃', '−2']], '', '(aq)']], split: 2,
        mark: {}, say: [['same', 'Every oxidation number stays the same', 'not redox']] }
    };
    function useOn(key) {
      const U0 = USE[key], box = el('div', 'st-onu');
      const eq = el('div', 'st-onu-eq'), say = el('div', 'st-onu-say');
      say.innerHTML = U0.say.map(([k, a, b]) => '<div class="st-onu-row is-' + k + '"><span class="st-onu-a">' + u2h(a) + '</span><span class="st-onu-b">' + b + '</span></div>').join('');
      box.append(eq, say); left.appendChild(box);
      const draw = i => {
        eq.innerHTML = onEq(U0.terms, U0.split, i >= 0, i >= 1, i >= 2 ? U0.mark : null);
        say.classList.toggle('is-on', i >= 2);
      };
      draw(-1);
      S.stepper(L(3), draw);
    }

    // ---------- the ranking: the half-reactions in the order of the Data Booklet's table ----------
    const LADDER = [['Ag', 'Ag⁺ + {e⁻}', 'Ag(s)'], ['Cu', 'Cu²⁺ + {2e⁻}', 'Cu(s)'], ['Pb', 'Pb²⁺ + {2e⁻}', 'Pb(s)'], ['Zn', 'Zn²⁺ + {2e⁻}', 'Zn(s)'], ['Mg', 'Mg²⁺ + {2e⁻}', 'Mg(s)']];
    function ladder() {
      const wrap = el('div', 'st-lad-wrap');
      wrap.innerHTML = '<div class="st-lad">' +
        '<span class="st-lad-h">Oxidizing agents</span><span></span><span class="st-lad-h">Reducing agents</span>' +
        LADDER.map(([k, l, r]) => '<span class="st-lad-c st-lad-l" data-k="' + k + '">' + E(l) + '</span><span class="st-lad-op">⇌</span><span class="st-lad-c st-lad-r" data-k="' + k + '">' + u2h(r) + '</span>').join('') +
        '<span class="st-lad-arr is-up" aria-hidden="true"><span>stronger</span></span><span class="st-lad-arr is-down" aria-hidden="true"><span>stronger</span></span></div>' +
        '<svg class="st-lad-svg" aria-hidden="true"><line/></svg>';
      left.appendChild(wrap);
      const ln = wrap.querySelector('line');
      let pair = null;
      const lineDraw = () => {
        if (!pair) { ln.setAttribute('class', ''); return; }
        const w = wrap.getBoundingClientRect(), a = wrap.querySelector('.st-lad-l[data-k="' + pair[0] + '"]').getBoundingClientRect(), b = wrap.querySelector('.st-lad-r[data-k="' + pair[1] + '"]').getBoundingClientRect();
        ln.setAttribute('x1', a.right - w.left - 4); ln.setAttribute('y1', a.top + a.height / 2 - w.top);
        ln.setAttribute('x2', b.left - w.left + 4); ln.setAttribute('y2', b.top + b.height / 2 - w.top);
        ln.setAttribute('class', pair[2] ? 'is-yes' : 'is-no');
      };
      new ResizeObserver(lineDraw).observe(wrap);
      const lines = [
        { state: 1 },
        { state: 2, eqn: '<b>Strongest oxidizing agent:</b> Ag<sup>+</sup>' },
        { state: 3, eqn: '<b>Strongest reducing agent:</b> Mg(s)' },
        { state: 4, eqn: E('Cu²⁺ is above Zn(s): Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)') },
        { state: 5, eqn: E('Zn²⁺ is below Cu(s): no reaction') }
      ];
      const cur = K.cur(); cur.lines = lines;
      cur.steps = UI.stepper(right, lines, { bar: K.footR, reserve: true, onStep: i => {
        const n = i + 1;
        wrap.classList.toggle('is-on', n >= 1);
        wrap.querySelector('.is-up').classList.toggle('is-lit', n >= 2);
        wrap.querySelector('.is-down').classList.toggle('is-lit', n >= 3);
        const hi = n === 2 ? [['l', 'Ag']] : n === 3 ? [['r', 'Mg']] : n === 4 ? [['l', 'Cu'], ['r', 'Zn']] : n === 5 ? [['l', 'Zn'], ['r', 'Cu']] : [];
        wrap.querySelectorAll('.st-lad-c').forEach(c => c.classList.toggle('is-hi', hi.some(([s, k]) => c.classList.contains('st-lad-' + s) && c.dataset.k === k)));
        pair = n === 4 ? ['Cu', 'Zn', true] : n === 5 ? ['Zn', 'Cu', false] : null;
        lineDraw();
      } });
    }

    // ---------- practice: oxidized or reduced? (grouped picks, StKit.practice) ----------
    const P1 = (lead, ox, agent, half) => [{ lead: E(lead) }].concat([ox, agent, half].map(([q, pick, correct, why, hint]) => ({ q, pick: pick.map(E), correct, why: E(why), hint: E(hint) })));
    const PRAC_AGENTS = [].concat(
      P1('Mg(s) + Cu²⁺(aq) → Mg²⁺(aq) + Cu(s)',
        ['Which is oxidized?', ['Mg', 'Cu²⁺'], 0, 'Mg loses two electrons and becomes Mg²⁺.', 'Look for the one that loses electrons: its charge goes up.'],
        ['Which is the oxidizing agent?', ['Mg', 'Cu²⁺'], 1, 'Cu²⁺ gains the electrons, so it is reduced. The one that is reduced is the oxidizing agent.', 'The oxidizing agent is the one that is reduced.'],
        ['Which is the reduction half-reaction?', ['Cu²⁺ + {2e⁻} → Cu', 'Mg → Mg²⁺ + {2e⁻}', 'Cu²⁺ → Cu + {2e⁻}'], 0, 'Reduction is a gain of electrons, so the electrons are on the left.', 'GER: the electrons are gained, so they go on the left side.']),
      P1('Zn(s) + 2 Ag⁺(aq) → Zn²⁺(aq) + 2 Ag(s)',
        ['Which is oxidized?', ['Zn', 'Ag⁺'], 0, 'Zn loses two electrons and becomes Zn²⁺.', 'Which one ends up with a higher charge?'],
        ['Which is the oxidizing agent?', ['Zn', 'Ag⁺'], 1, 'Ag⁺ is reduced to Ag, so it is the oxidizing agent.', 'The oxidizing agent is the one that is reduced.'],
        ['Which reduction half-reaction balances the electrons?', ['Ag⁺ + {e⁻} → Ag', '2 Ag⁺ + {2e⁻} → 2 Ag', '2 Ag⁺ → 2 Ag + {2e⁻}'], 1, 'Zn loses two electrons, so two Ag⁺ each gain one: the half-reaction is doubled.', 'Zn loses 2 e⁻. How many Ag⁺ does it take to gain 2 e⁻?']),
      P1('Fe(s) + Cu²⁺(aq) → Fe²⁺(aq) + Cu(s)',
        ['Which is reduced?', ['Fe', 'Cu²⁺'], 1, 'Cu²⁺ gains two electrons and becomes Cu.', 'Look for the one that gains electrons: its charge goes down.'],
        ['Which is the reducing agent?', ['Fe', 'Cu²⁺'], 0, 'Fe is oxidized, so it is the reducing agent.', 'The reducing agent is the one that is oxidized.'],
        ['Which is the oxidation half-reaction?', ['Fe → Fe²⁺ + {2e⁻}', 'Fe + {2e⁻} → Fe²⁺', 'Cu²⁺ + {2e⁻} → Cu'], 0, 'Oxidation is a loss of electrons, so the electrons are on the right.', 'LEO: the electrons are lost, so they go on the right side.']),
      P1('Br₂(aq) + 2 I⁻(aq) → 2 Br⁻(aq) + I₂(aq)',
        ['Which is oxidized?', ['Br₂', 'I⁻'], 1, 'Each I⁻ loses one electron, and two of them make I₂.', 'Not every reaction has a metal. Which one loses electrons?'],
        ['Which is the oxidizing agent?', ['Br₂', 'I⁻'], 0, 'Br₂ gains two electrons to make 2 Br⁻, so it is reduced: the oxidizing agent.', 'The oxidizing agent is the one that is reduced.'],
        ['Which is the oxidation half-reaction?', ['2 I⁻ → I₂ + {2e⁻}', 'I⁻ → I₂ + {e⁻}', 'Br₂ + {2e⁻} → 2 Br⁻'], 0, 'Two I⁻ lose one electron each. The atoms and the charge both balance.', 'Check the atoms: I₂ needs two I⁻.']),
      P1('A tough one. 2 Al(s) + 3 Cu²⁺(aq) → 2 Al³⁺(aq) + 3 Cu(s)',
        ['Which is the reducing agent?', ['Al', 'Cu²⁺'], 0, 'Al loses three electrons and becomes Al³⁺. It is oxidized, so it is the reducing agent.', 'The reducing agent is the one that is oxidized.'],
        ['Which is reduced?', ['Al', 'Cu²⁺'], 1, 'Cu²⁺ gains two electrons and becomes Cu.', 'Which one gains electrons?'],
        ['How many electrons move in all?', ['2', '3', '6'], 2, 'Two Al lose 3 e⁻ each (6), and three Cu²⁺ gain 2 e⁻ each (6). Electrons lost always equal electrons gained.', 'Count the electrons lost by both Al atoms.'])
    );

    // ---------- practice: oxidation numbers (typed: +6, 6 or −6) ----------
    const PRAC_ON = [
      ['S', 'SO₂', 4, ['S + 2(−2) = 0', 'S = +4']],
      ['N', 'NO₃⁻', 5, ['N + 3(−2) = −1', 'N = +5']],
      ['Fe', 'Fe₂O₃', 3, ['2 Fe + 3(−2) = 0', '2 Fe = +6', 'Fe = +3']],
      ['N', 'NH₄⁺', -3, ['N + 4(+1) = +1', 'N = −3']],
      ['C', 'CO₃²⁻', 4, ['C + 3(−2) = −2', 'C = +4']],
      ['Mn', 'MnO₄⁻', 7, ['Mn + 4(−2) = −1', 'Mn = +7']],
      ['P', 'H₃PO₄', 5, ['3(+1) + P + 4(−2) = 0', 'P = +5']],
      ['O', 'H₂O₂', -1, ['A peroxide: H is +1', '2(+1) + 2 O = 0', 'O = −1']]
    ];
    const readOn = s => { const t = String(s).trim().replace(/[−–]/g, '-').replace(/\s+/g, ''); return /^[+-]?\d+$/.test(t) ? +t : null; };
    const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
    function onPractice() {
      const list = el('div', 'st-prac'); right.appendChild(list);
      PRAC_ON.forEach(([elm, f, ans, work], i) => {
        const box = el('div', 'st-item');
        box.appendChild(el('p', 'st-item-q', (i + 1) + '. What is the oxidation number of ' + elm + ' in ' + u2h(f) + '?' + (elm === 'O' ? ' (a tough one)' : '')));
        const row = el('div', 'st-item-row');
        const inp = el('input', 'st-in st-in-on'); inp.type = 'text'; inp.autocomplete = 'off'; inp.spellcheck = false;
        inp.setAttribute('aria-label', 'Oxidation number of ' + elm + ' in ' + f);
        const bc = el('button', 'btn btn-sm primary', 'Check'); bc.type = 'button';
        const say = el('p', 'st-say'); say.setAttribute('aria-live', 'polite');
        const workEl = el('div', 'st-work ab-calc'); workEl.hidden = true;
        const bs = el('button', 'btn btn-sm st-show', 'Show the answer'); bs.type = 'button';
        let n = 0;
        bs.addEventListener('click', () => {
          workEl.hidden = false; n++;
          workEl.innerHTML = work.slice(0, n).map(l => '<div class="ab-calc-line">' + u2h(l) + '</div>').join('');
          if (n >= work.length) bs.hidden = true; else bs.textContent = 'Next line';
        });
        row.append(inp, bc, bs);
        box.append(row, say, workEl);
        const run = () => {
          const v = readOn(inp.value);
          box.classList.remove('is-right', 'is-wrong');
          if (v == null) { say.innerHTML = 'Type a whole number with its sign, e.g. +6 or −2.'; return; }
          const ok = v === ans;
          box.classList.add(ok ? 'is-right' : 'is-wrong');
          say.innerHTML = ok ? '<b>✓ Correct.</b> ' + elm + ' is ' + signed(ans) + ' in ' + u2h(f) + '.'
            : '<b>✗ Not quite.</b> ' + (v === -ans ? 'Check the sign.' : 'Write O as −2 and H as +1, then make the sum equal the charge' + (/[⁺⁻]/.test(f) ? ' of the ion.' : ', 0.'));
        };
        bc.addEventListener('click', run);
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
        list.appendChild(box);
      });
    }
    const REDOX_CARDS = [
      ['Zn(s) + 2 HCl(aq) → ZnCl₂(aq) + H₂(g)', 0, 'Zn goes from 0 to +2 (oxidized), and H from +1 to 0 (reduced).'],
      ['HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)', 1, 'H stays +1, O −2, Na +1 and Cl −1. A neutralization moves a proton, not electrons.'],
      ['Pb(NO₃)₂(aq) + 2 KI(aq) → PbI₂(s) + 2 KNO₃(aq)', 1, 'Every oxidation number stays the same. The ions only change partners.'],
      ['2 H₂(g) + O₂(g) → 2 H₂O(l)', 0, 'H goes from 0 to +1 (oxidized), and O from 0 to −2 (reduced).'],
      ['CaCO₃(s) → CaO(s) + CO₂(g)', 1, 'Ca is +2, C is +4 and O is −2 on both sides.'],
      ['2 Na(s) + Cl₂(g) → 2 NaCl(s)', 0, 'Na goes from 0 to +1 (oxidized), and Cl from 0 to −1 (reduced).'],
      ['C₃H₈(g) + 5 O₂(g) → 3 CO₂(g) + 4 H₂O(g)', 0, 'C goes up to +4 (oxidized), and O goes from 0 to −2 (reduced). Every combustion is redox.'],
      ['CuO(s) + H₂(g) → Cu(s) + H₂O(l)', 0, 'Cu goes from +2 to 0 (reduced), and H from 0 to +1 (oxidized).']
    ];

    // ---------- practice: rank them (a click puts a chip in the next place), then predict ----------
    function ranker(title, items, answer, why, hint) {
      const box = el('div', 'st-rank');
      box.appendChild(el('p', 'st-rank-q', title));
      const slotsEl = el('div', 'st-rank-slots'), pool = el('div', 'st-rank-pool'), say = el('p', 'st-say'); say.setAttribute('aria-live', 'polite');
      const bar = el('div', 'st-item-row');
      const bc = el('button', 'btn btn-sm primary', 'Check'), br = el('button', 'btn btn-sm', 'Start over'); bc.type = br.type = 'button';
      bar.append(bc, br);
      box.append(slotsEl, pool, bar, say);
      let order = [];
      const html = k => u2h(items[k]);
      function render() {
        slotsEl.innerHTML = '<span class="st-rank-end">strongest</span>' + answer.map((_, i) => (i ? '<span class="st-rank-gt">&gt;</span>' : '') +
          '<button type="button" class="st-rank-slot' + (order[i] ? ' is-full' : '') + '" data-i="' + i + '"' + (order[i] ? ' aria-label="Take ' + items[order[i]] + ' out"' : ' disabled aria-label="Empty place ' + (i + 1) + '"') + '>' + (order[i] ? html(order[i]) : i + 1) + '</button>').join('') +
          '<span class="st-rank-end">weakest</span>';
        pool.innerHTML = '';
        Object.keys(items).forEach(k => {
          const b = el('button', 'btn btn-sm st-pick-opt st-rank-chip', html(k)); b.type = 'button';
          b.disabled = order.indexOf(k) >= 0;
          b.addEventListener('click', () => { if (order.length < answer.length) { order.push(k); box.classList.remove('is-right', 'is-wrong'); say.innerHTML = ''; render(); } });
          pool.appendChild(b);
        });
        slotsEl.querySelectorAll('.st-rank-slot.is-full').forEach(s => s.addEventListener('click', () => { order.splice(+s.dataset.i, 1); box.classList.remove('is-right', 'is-wrong'); say.innerHTML = ''; render(); }));
      }
      bc.addEventListener('click', () => {
        box.classList.remove('is-right', 'is-wrong');
        if (order.length < answer.length) { say.innerHTML = 'Put every one in its place first.'; return; }
        const ok = order.every((k, i) => k === answer[i]);
        box.classList.add(ok ? 'is-right' : 'is-wrong');
        say.innerHTML = ok ? '<b>✓ Correct.</b> ' + why : '<b>✗ Not quite.</b> ' + hint;
      });
      br.addEventListener('click', () => { order = []; box.classList.remove('is-right', 'is-wrong'); say.innerHTML = ''; render(); });
      render();
      right.appendChild(box);
      return { box, set: o => { order = o.slice(); render(); }, check: () => bc.click() };
    }
    const PREDICT = [
      ['Zn(s) in Pb(NO₃)₂(aq)', 0, 'Pb²⁺ is above Zn(s) in our table: Zn(s) + Pb²⁺(aq) → Zn²⁺(aq) + Pb(s).'],
      ['Cu(s) in Mg(NO₃)₂(aq)', 1, 'Mg²⁺ is below Cu(s) in our table, so no reaction.'],
      ['Pb(s) in AgNO₃(aq)', 0, 'Ag⁺ is above Pb(s): Pb(s) + 2 Ag⁺(aq) → Pb²⁺(aq) + 2 Ag(s).'],
      ['Pb(s) in Zn(NO₃)₂(aq)', 1, 'Zn²⁺ is below Pb(s), so no reaction.'],
      ['Mg(s) in Cu(NO₃)₂(aq)', 0, 'Cu²⁺ is above Mg(s): Mg(s) + Cu²⁺(aq) → Mg²⁺(aq) + Cu(s).'],
      ['Cu(s) in Pb(NO₃)₂(aq)', 1, 'Pb²⁺ is below Cu(s), so no reaction.'],
      ['Ag(s) in Cu(NO₃)₂(aq)', 1, 'Cu²⁺ is below Ag(s), so no reaction. Copper in silver nitrate goes the other way.'],
      ['Zn(s) in Mg(NO₃)₂(aq)', 1, 'Mg²⁺ is at the bottom of the table: no metal in it reacts with it.']
    ];

    return {
      'p23-zn': {
        load() {
          const a = scene(400, D6.znBeaker, 'A beaker of blue copper(II) sulphate solution, with a strip of grey zinc held above it. The strip is lowered in, and a dark reddish-brown coat of copper grows where it is wet. ' +
            'A clock turns to show time passing: the blue colour fades until the solution is almost colourless zinc sulphate, the strip is thickly coated, and flakes of copper lie on the bottom.', 1.6);
          const full = 'Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s)';
          steps([{ state: 0, eqn: u2h('Zn(s) + CuSO₄(aq)') }, { state: 1, eqn: u2h(full) }, { state: 2, eqn: bold(full, 'Cu(s)') }], a);
        }
      },
      'p23-electrons': {
        load() {
          const a = scene(440, D6.znTank, 'The same reaction as particles. A strip of zinc, two rows of grey Zn atoms, drops into a solution of Cu²⁺ and SO₄²⁻ ions. ' +
            'Each time a Cu²⁺ reaches a Zn atom on the surface, two electrons, drawn as small yellow spheres, move from the Zn atom to the Cu²⁺. The Cu²⁺ becomes a copper-coloured Cu atom and takes the Zn atom\'s place in the metal; the Zn atom, now a smaller Zn²⁺ ion, moves off into the water. ' +
            'The SO₄²⁻ ions are not changed. As the Cu²⁺ is used up, the blue tint of the water fades, until the top of the strip is all copper.');
          steps([
            { state: 0, eqn: u2h('Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s)') },
            { state: 1, eqn: eqM('Zn(s) + Cu²⁺(aq) + [SO₄²⁻(aq)] → Zn²⁺(aq) + [SO₄²⁻(aq)] + Cu(s)') },
            { state: 1, eqn: eqS('Zn(s) + Cu²⁺(aq) + [SO₄²⁻(aq)] → Zn²⁺(aq) + [SO₄²⁻(aq)] + Cu(s)') },
            { state: 1, eqn: eqP('Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)') }
          ], a);
        }
      },
      'p23-compare': {
        load() {
          // all three panels from the start, no steps (no slide starts blank, teacher 2026-12-16)
          scene(290, (g, W, H, f, t) => D6.compare(g, W, H, 2, t), 'Three panels, each repeating. Precipitation: an Ag⁺ ion and a Cl⁻ ion come together and stay together as white solid AgCl; ions pair up. ' +
            'Acid-base: the H on an HF molecule moves to a water molecule, leaving F⁻ and H₃O⁺; a proton moves. Redox: two electrons move from a Zn atom to a Cu²⁺ ion, which leaves Zn²⁺ and a Cu atom; electrons move.');
        }
      },
      'p23-leo': {
        load() {
          const a = scene(230, (g, W, H, f, t) => D6.halves(g, W, H, 'zn', f, t), 'On the left, a Zn atom loses two electrons and is left as a Zn²⁺ ion: oxidation. ' +
            'Then the same two electrons move across to a Cu²⁺ ion on the right, which gains them and becomes a Cu atom: reduction.');
          const show = halfRows([['Oxidation', 'ox', 'Zn(s) → Zn²⁺(aq) + {2e⁻}'], ['Reduction', 'red', 'Cu²⁺(aq) + {2e⁻} → Cu(s)'], ['Overall', 'all', 'Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)']]);
          const st = [0, 1, 2, 2, 2];
          S.stepper(L(4), i => { a.target = st[i + 1]; show(i >= 2 ? (i >= 3 ? 3 : 2) : i + 1, i >= 2); });
        }
      },
      'p23-half': {
        tabs: [['lab', 'The reaction'], ['half', 'The half-reactions']],
        load(tab) {
          if (tab === 'lab') {
            const a = scene(420, D6.silverTree, 'A coil of copper wire is lowered into a beaker of colourless silver nitrate solution. Grey, sparkling crystals of silver grow out from the wire like the branches of a tree. ' +
              'A clock turns to show time passing: the crystals grow bigger and the solution turns blue, because Cu²⁺ ions are now in it.', 1.6);
            const full = 'Cu(s) + 2 AgNO₃(aq) → Cu(NO₃)₂(aq) + 2 Ag(s)';
            steps([{ state: 0, eqn: u2h('Cu(s) + AgNO₃(aq)') }, { state: 1, eqn: u2h(full) }, { state: 2, eqn: bold(full, '2 Ag(s)') }], a);
            return;
          }
          const a = scene(230, (g, W, H, f, t) => D6.halves(g, W, H, 'ag', f, t), 'A Cu atom between two Ag⁺ ions. The Cu atom loses two electrons and becomes Cu²⁺. One electron goes to the Ag⁺ on the left, which becomes an Ag atom; ' +
            'the second electron goes to the Ag⁺ on the right, which becomes an Ag atom too. Two Ag⁺ ions are needed for the two electrons.');
          const show = halfRows([['Oxidation', 'ox', 'Cu(s) → Cu²⁺(aq) + {2e⁻}'], ['Reduction', 'red', 'Ag⁺(aq) + {e⁻} → Ag(s)', '2 Ag⁺(aq) + {2e⁻} → 2 Ag(s)'], ['Overall', 'all', 'Cu(s) + 2 Ag⁺(aq) → Cu²⁺(aq) + 2 Ag(s)']]);
          const st = [0, 1, 2, 3, 3, 3];
          S.stepper(L(5), i => { a.target = st[i + 1]; show(i >= 4 ? 3 : Math.min(i + 1, 2), i >= 3, i >= 2); });
        }
      },
      'p23-agents': {
        tabs: [['zn', 'Zn + Cu²⁺'], ['ag', 'Cu + Ag⁺'], ['cl', 'Cl₂ + Br⁻']],
        load(tab) {
          const set = agentEq(AGENTS[tab]);
          S.stepper(L(3), i => set(i + 1));
        }
      },
      'p23-turn-agents': { load() { practice(PRAC_AGENTS); } },
      'p23-onum': {
        tabs: [['rules', 'The rules'], ['h2so4', 'H₂SO₄'], ['cr2o7', 'Cr₂O₇²⁻']],
        load(tab) { if (tab === 'rules') rules(); else worked(tab); }
      },
      'p23-onum-use': {
        tabs: [['mg', 'Mg + O₂'], ['ch4', 'CH₄ + O₂'], ['agcl', 'AgNO₃ + NaCl']],
        load(tab) { useOn(tab); }
      },
      'p23-turn-onum': {
        tabs: [['numbers', 'Oxidation numbers'], ['redox', 'Redox or not?']],
        load(tab) {
          if (tab === 'numbers') { onPractice(); K.cur().pracOn = PRAC_ON; return; }   // dev: dev/guide6-test.js
          cards(REDOX_CARDS.map(([q, k, why]) => [u2h(q), opt(['Redox', 'Not redox'], k), why]), 2);
          K.cur().redoxCards = REDOX_CARDS;
        }
      },
      'p23-rank': {
        tabs: [['lab', 'Our materials'], ['plate', 'The results'], ['ladder', 'The ranking']],
        load(tab) {
          if (tab === 'lab') {
            K.canvas(430, (g, W, H) => D6.rankLab(g, W, H), null, 'Plastic dropper bottles of five solutions, each 0.1 mol/L: magnesium nitrate, zinc nitrate, lead(II) nitrate, copper(II) nitrate and silver nitrate. ' +
              'Below them, small pieces of four metals on a white tile: magnesium ribbon, zinc, lead and copper.');
            return;
          }
          if (tab === 'ladder') { ladder(); return; }
          const st = { clicks: {} };
          let now = 0, hover = false;
          const a = K.anim(); K.cur().anim = a;
          const c = K.canvas(470, (g, W, H, t, dt) => { now = t; K.stepAnim(a, dt * 0.8); D6.plate(g, W, H, a.f, t, st); }, null,
            'A spot plate: four metals down the side (Mg, Zn, Pb, Cu) and five solutions across the top (Mg²⁺, Zn²⁺, Pb²⁺, Cu²⁺, Ag⁺). ' +
            'Click a well to drop the metal into that solution, or use Next step to do every well, then count the reactions. Mg reacts with 4 of the ions, Zn with 3, Pb with 2 and Cu with 1. Ag⁺ reacts with 4 of the metals, Cu²⁺ with 3, Pb²⁺ with 2, Zn²⁺ with 1 and Mg²⁺ with none.');
          const out = el('p', 'st-plate-say'); out.setAttribute('aria-live', 'polite'); left.appendChild(out);
          const at = e => { const r = c.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.w, (e.clientY - r.top) / r.height * c.h]; };
          c.cv.addEventListener('click', e => {
            const w = D6.rankHit(...at(e));
            if (!w) return;
            if (st.clicks[w.metal + '|' + w.ion] == null) st.clicks[w.metal + '|' + w.ion] = now;
            out.innerHTML = u2h(w.metal + ' in ' + window.AbDraw.SPECIES[w.ion].label) + ': ' + D6.rankResult(w.metal, w.ion);
          });
          c.cv.addEventListener('pointermove', e => { const on = !!D6.rankHit(...at(e)); if (on !== hover) { hover = on; c.cv.style.cursor = on ? 'pointer' : 'default'; } });
          const red = '<b>Reducing agents:</b> Mg &gt; Zn &gt; Pb &gt; Cu', oxi = '<b>Oxidizing agents:</b> ' + u2h('Ag⁺ &gt; Cu²⁺ &gt; Pb²⁺ &gt; Zn²⁺ &gt; Mg²⁺');
          const lines = [{ state: 1 }, { state: 2, eqn: red }, { state: 3, eqn: red + '<br>' + oxi }];
          const cur = K.cur(); cur.lines = lines;
          cur.steps = UI.stepper(right, lines, { bar: K.footR, reserve: true, onStep: i => { a.target = i < 0 ? 0 : i + 1; } });
          const again = el('button', 'btn btn-sm st-plate-clear', 'Clear the plate'); again.type = 'button';
          again.addEventListener('click', () => { st.clicks = {}; out.innerHTML = ''; K.cur().steps.reset(); a.f = 0; });
          footL.appendChild(again);
          cur.plate = st;   // dev: dev/guide6-test.js
        }
      },
      'p23-turn-rank': {
        tabs: [['rank', 'Rank them'], ['predict', 'Will it react?']],
        load(tab) {
          if (tab === 'rank') {
            const m = ranker('Rank the metals as reducing agents.', { Mg: 'Mg', Zn: 'Zn', Pb: 'Pb', Cu: 'Cu' }, ['Mg', 'Zn', 'Pb', 'Cu'],
              'Mg reacts with the most ions, so it gives up its electrons most easily. Cu reacts with only one.',
              'Count how many solutions each metal reacted with on the spot plate. The more reactions, the stronger the reducing agent.');
            const i = ranker('Rank the ions as oxidizing agents.', { Ag: 'Ag⁺', Cu: 'Cu²⁺', Pb: 'Pb²⁺', Zn: 'Zn²⁺', Mg: 'Mg²⁺' }, ['Ag', 'Cu', 'Pb', 'Zn', 'Mg'],
              'Ag⁺ reacts with every metal we tried, so it gains electrons most easily. Mg²⁺ reacts with none.',
              'Count how many metals reacted in each solution. The more reactions, the stronger the oxidizing agent.');
            K.cur().rankers = [m, i];   // dev: dev/guide6-test.js
            return;
          }
          cards(PREDICT.map(([q, k, why]) => [u2h(q), opt(['Reaction', 'No reaction'], k), u2h(why)]), 2);
        }
      },
      'p23-life': {
        tabs: [['rust', 'Rust'], ['boat', 'Zinc on a boat']],
        load(tab) {
          if (tab === 'rust') {
            const a = scene(330, D6.rust, 'A new, shiny iron nail lies in a white dish. A drop of salt water is added to the middle of it. Orange-brown rust forms around the edge of the drop, where the water meets the air. ' +
              'A clock turns to show time passing, and the rust grows thick and flakes into the dish.', 1.4);
            steps([{ state: 0 }, { state: 1, eqn: u2h('4 Fe(s) + 3 O₂(g) → 2 Fe₂O₃(s)') },
              { state: 2, eqn: onEq([['4', [['Fe', '0']], '', '(s)'], ['3', [['O₂', '0']], '', '(g)'], ['2', [['Fe₂', '+3'], ['O₃', '−2']], '', '(s)']], 2, true, true, { Fe: 'ox', O: 'red' }) }], a);
            return;
          }
          const a = scene(380, D6.boat, 'Under the water, the steel hull of a boat with a block of zinc bolted to it. A clock turns to show months passing. The zinc block wears down and becomes pitted, and Zn²⁺ ions drift away into the sea. ' +
            'Electrons move from the zinc into the steel. The steel stays clean.', 1.4);
          steps([{ state: 0 }, { state: 1, eqn: E('Zn(s) → Zn²⁺(aq) + {2e⁻}') }, { state: 1, eqn: E('Zn(s) → Zn²⁺(aq) + {2e⁻}') + '<br>' + E('O₂(g) + 2 H₂O(l) + {4e⁻} → 4 OH⁻(aq)') }], a);
        }
      },
      'p23-local': {
        load() {
          const a = scene(400, D6.mine, 'A mountainside above Howe Sound, with the entrance to an old mine and a creek running down to the sea. Fish swim in the sound. ' +
            'Then orange, metal-rich water runs out of the mine and down the creek, a blue-green plume spreads into the sea, and the fish swim away. ' +
            'Then a treatment plant beside the creek adds lime: the metals settle out into a pond of sludge, the water that runs on to the sea is clean, and the fish come back.', 1.4);
          steps([
            { state: 0 },
            { state: 1, eqn: '<b>Redox:</b> ' + u2h('2 FeS₂(s) + 7 O₂(g) + 2 H₂O(l) → 2 FeSO₄(aq) + 2 H₂SO₄(aq)') },
            { state: 2, eqn: '<b>Acid-base:</b> ' + u2h('H₂SO₄(aq) + Ca(OH)₂(s) → CaSO₄(s) + 2 H₂O(l)') },
            { state: 2, eqn: '<b>Precipitation:</b> ' + u2h('Cu²⁺(aq) + 2 OH⁻(aq) → Cu(OH)₂(s)') }
          ], a);
        }
      }
    };
  };
})();
