/* StBurger: the burger game for Guide 3, Excess and Limiting (excess-limiting.html, Chemistry 11H Unit 4).
   Students make the burgers themselves (teacher, 2026-12-02): click an ingredient to put one on the plate, click the plate
   to take the top piece back off, click Serve. A burger that matches the recipe goes to the tray; one that doesn't stays
   on the plate, with what to fix. Once the piles can't make another burger the kitchen is out of the limiting ingredient,
   and the piles show how many burgers each could make and what is left over. A clock times each round (best time kept
   until the page closes; nothing is saved).
   Next step builds the next burger for us (presentation view) and Back takes burgers off the tray; burgers made by hand
   move the step count too, so the two stay in step.
   The parts are illustrated after the teacher's reference picture (a sesame seed bun, a seared patty, melting cheese,
   tomato, lettuce): our own drawings, nothing taken from a show or a brand. */
(function (global) {
  'use strict';
  const A = global.AbDraw, D = global.StDraw;
  const { text, rrect, hexA, ease, clamp, rnd, circ } = A;
  const FONT = A.FONT;
  const { bg, lerp, pal } = D;

  // ---------- the parts, side on: (x, y) is the middle of the part's bottom edge ----------
  const lw = s => 0.9 + 0.35 * Math.min(s, 2.2);
  function edge(g, p, s) { g.strokeStyle = p.line; g.lineWidth = lw(s); g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  function bunBottom(g, p, x, y, s) {
    const w = 30 * s, h = 7 * s, r = 3 * s;
    g.save(); g.beginPath();
    g.moveTo(x - w / 2, y - h); g.lineTo(x + w / 2, y - h); g.lineTo(x + w / 2, y - r);
    g.quadraticCurveTo(x + w / 2, y, x + w / 2 - r * 1.4, y); g.lineTo(x - w / 2 + r * 1.4, y); g.quadraticCurveTo(x - w / 2, y, x - w / 2, y - r);
    g.closePath();
    const gr = g.createLinearGradient(0, y - h, 0, y);
    gr.addColorStop(0, '#f6dba6'); gr.addColorStop(0.36, '#efc882'); gr.addColorStop(0.44, '#dd9648'); gr.addColorStop(1, '#bd712a');
    g.fillStyle = gr; g.fill(); edge(g, p, s); g.restore();
  }
  // sesame seeds on the dome: [across (-0.5 … 0.5), how high up the dome (0 … 1), tilt]
  const SEEDS = [[-0.33, 0.3, 0.7], [-0.2, 0.62, -0.4], [-0.02, 0.82, 0.2], [0.17, 0.66, -0.7], [0.32, 0.36, 0.5], [0.06, 0.42, 1.2], [-0.14, 0.24, -1.1], [0.22, 0.14, 0.2]];
  function bunTop(g, p, x, y, s) {
    const w = 31 * s, h = 15 * s, c = 2.4 * s;
    g.save(); g.beginPath(); g.moveTo(x - w / 2, y - c);
    g.bezierCurveTo(x - w / 2, y - h * 1.28, x + w / 2, y - h * 1.28, x + w / 2, y - c);
    g.quadraticCurveTo(x + w / 2, y, x + w / 2 - c, y); g.lineTo(x - w / 2 + c, y); g.quadraticCurveTo(x - w / 2, y, x - w / 2, y - c);
    g.closePath();
    const gr = g.createLinearGradient(0, y - h, 0, y);
    gr.addColorStop(0, '#f0ad55'); gr.addColorStop(0.72, '#d98a37'); gr.addColorStop(1, '#bb6b25');
    g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    g.fillStyle = 'rgba(246,212,150,0.95)'; g.fillRect(x - w / 2, y - 1.7 * s, w, 1.7 * s);   // the soft underside
    g.restore();
    edge(g, p, s);
    SEEDS.forEach(([u, v, a]) => {
      const sx = x + u * w, sy = y - c - v * 0.9 * h * Math.pow(Math.max(0, 1 - 4 * u * u), 0.7) - 1.2 * s;
      g.beginPath(); g.ellipse(sx, sy, 1.75 * s, 0.9 * s, a, 0, Math.PI * 2);
      g.fillStyle = '#fff5dc'; g.fill(); g.strokeStyle = 'rgba(130,78,28,0.55)'; g.lineWidth = 0.45 * s; g.stroke();
    });
    g.restore();
  }
  function wholeBun(g, p, x, y, s) { bunBottom(g, p, x, y, s); bunTop(g, p, x, y - 7 * s, s); }
  function patty(g, p, x, y, s) {
    const w = 31 * s, h = 10 * s, r = h / 2, N = 12, j = i => (rnd(i, 3) - 0.5) * 1.1 * s;
    g.save(); g.beginPath();
    g.moveTo(x - w / 2 + r, y - h + j(0));
    for (let i = 1; i <= N; i++) g.lineTo(x - w / 2 + r + (w - 2 * r) * i / N, y - h + j(i));
    g.arc(x + w / 2 - r, y - r, r, -Math.PI / 2, Math.PI / 2);
    for (let i = N - 1; i >= 0; i--) g.lineTo(x - w / 2 + r + (w - 2 * r) * i / N, y + j(i + 20) * 0.6);
    g.arc(x - w / 2 + r, y - r, r, Math.PI / 2, Math.PI * 1.5);
    g.closePath();
    const gr = g.createLinearGradient(0, y - h, 0, y);
    gr.addColorStop(0, '#80452a'); gr.addColorStop(0.5, '#5e2f1a'); gr.addColorStop(1, '#44200f');
    g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    for (let i = 0; i < 18; i++) {   // a seared, crumbly surface
      g.fillStyle = i % 3 ? 'rgba(38,16,6,0.75)' : 'rgba(176,108,68,0.7)';
      circ(g, x - w / 2 + rnd(i, 5) * w, y - h + rnd(i, 6) * h, (0.5 + rnd(i, 7) * 0.7) * s);
    }
    g.strokeStyle = 'rgba(255,196,150,0.3)'; g.lineWidth = 0.9 * s;
    g.beginPath(); g.moveTo(x - w / 2 + r, y - h + 1.6 * s); g.lineTo(x + w / 2 - r, y - h + 1.6 * s); g.stroke();
    g.restore();
    edge(g, p, s); g.restore();
  }
  // a cheese slice: its corners hang down over the patty, with a drip in the middle
  function cheese(g, p, x, y, s) {
    const w = 34 * s, h = 3.2 * s, L = x - w / 2, R = x + w / 2, top = y - h;
    g.save(); g.beginPath();
    g.moveTo(L + s, top); g.lineTo(R - s, top);
    g.quadraticCurveTo(R + 0.6 * s, top + 0.4 * s, R, top + 1.4 * s);
    g.quadraticCurveTo(R + 0.4 * s, y + 4 * s, R - 2 * s, y + 5.4 * s);
    g.quadraticCurveTo(R - 4.6 * s, y + 5.6 * s, R - 6.2 * s, y);
    g.lineTo(x + 6 * s, y);
    g.quadraticCurveTo(x + 5.6 * s, y + 4.2 * s, x + 3.4 * s, y + 4.4 * s);
    g.quadraticCurveTo(x + 1.4 * s, y + 4.4 * s, x + 1 * s, y);
    g.lineTo(L + 6.2 * s, y);
    g.quadraticCurveTo(L + 4.6 * s, y + 5.6 * s, L + 2 * s, y + 5.4 * s);
    g.quadraticCurveTo(L - 0.4 * s, y + 4 * s, L, top + 1.4 * s);
    g.quadraticCurveTo(L - 0.6 * s, top + 0.4 * s, L + s, top);
    g.closePath();
    const gr = g.createLinearGradient(0, top, 0, y + 5 * s);
    gr.addColorStop(0, '#ffcd45'); gr.addColorStop(1, '#f39a1c');
    g.fillStyle = gr; g.fill(); edge(g, p, s);
    g.strokeStyle = 'rgba(255,244,190,0.85)'; g.lineWidth = 0.8 * s;
    g.beginPath(); g.moveTo(L + 3 * s, top + 1 * s); g.lineTo(R - 3 * s, top + 1 * s); g.stroke();
    g.restore();
  }
  function tomato(g, p, x, y, s) {
    const w = 28 * s, h = 5.2 * s, ih = h - 2.2 * s;
    g.save();
    rrect(g, x - w / 2, y - h, w, h, h / 2); g.fillStyle = '#d4392a'; g.fill(); edge(g, p, s);
    rrect(g, x - w / 2 + 2.2 * s, y - h + 1.1 * s, w - 4.4 * s, ih, ih / 2); g.fillStyle = '#ef5b43'; g.fill();
    [-0.27, 0, 0.27].forEach((a, i) => {
      g.fillStyle = '#fb9d74'; g.beginPath(); g.ellipse(x + a * w, y - h / 2, 2.7 * s, 1.15 * s, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff0c4'; circ(g, x + a * w - 0.9 * s, y - h / 2, 0.45 * s); circ(g, x + a * w + 0.9 * s, y - h / 2 + (i % 2 ? 0.2 : -0.2) * s, 0.45 * s);
    });
    g.restore();
  }
  // a lettuce leaf: a ruffled top, a frilly edge hanging down
  function lettuce(g, p, x, y, s) {
    const w = 35 * s, h = 4.6 * s, L = x - w / 2, N = 9;
    g.save(); g.beginPath(); g.moveTo(L, y - h * 0.4);
    for (let i = 0; i < N; i++) {
      const x0 = L + w * i / N, x1 = L + w * (i + 1) / N;
      g.quadraticCurveTo((x0 + x1) / 2, y - h - 1.8 * s * (i % 2 ? 1 : 0.4), x1, y - h * (i === N - 1 ? 0.4 : 0.85));
    }
    for (let i = N; i > 0; i--) {
      const x0 = L + w * i / N, x1 = L + w * (i - 1) / N;
      g.quadraticCurveTo((x0 + x1) / 2, y + 2.6 * s * (i % 2 ? 1 : 0.55), x1, y - 0.6 * s);
    }
    g.closePath();
    const gr = g.createLinearGradient(0, y - h - 2 * s, 0, y + 2.6 * s);
    gr.addColorStop(0, '#8ad75e'); gr.addColorStop(1, '#3d9934');
    g.fillStyle = gr; g.fill(); edge(g, p, s);
    g.strokeStyle = 'rgba(226,252,196,0.75)'; g.lineWidth = 0.6 * s;
    g.beginPath(); g.moveTo(L + 3 * s, y - h * 0.45); g.lineTo(L + w - 3 * s, y - h * 0.45);
    [0.2, 0.4, 0.6, 0.8].forEach(u => { g.moveTo(L + w * u, y - h * 0.45); g.lineTo(L + w * u + 2 * s, y - h * 0.85); });
    g.stroke(); g.restore();
  }
  const ITEM = { bun: wholeBun, patty, cheese, tomato, lettuce };
  const BUNB = 7;                                                          // the bottom bun's height (at s = 1)
  const THICK = { patty: 10, cheese: 3.4, tomato: 5.2, lettuce: 4.4 };   // how much each layer adds to the stack
  const TALL = { bun: 21.5, patty: 10, cheese: 3.4, tomato: 5.2, lettuce: 4.6 };
  const WIDE = { bun: 31, patty: 31, cheese: 34, tomato: 28, lettuce: 35 };
  const ROWNAME = { bun: 'Buns', patty: 'Patties', cheese: 'Cheese', tomato: 'Tomato', lettuce: 'Lettuce' };
  const NAME = { bun: ['bun', 'buns'], patty: ['patty', 'patties'], cheese: ['cheese slice', 'cheese slices'], tomato: ['tomato slice', 'tomato slices'], lettuce: ['lettuce leaf', 'lettuce leaves'] };
  const word = (k, n) => NAME[k][n === 1 ? 0 : 1];
  const nm = (k, n) => n + ' ' + word(k, n);
  // a finished burger; gap lifts the top bun off (it drops on as a burger is served)
  function burger(g, p, x, y, s, layers, gap) {
    bunBottom(g, p, x, y, s); let yy = y - BUNB * s;
    layers.forEach(k => { ITEM[k](g, p, x, yy, s); yy -= THICK[k] * s; });
    bunTop(g, p, x, yy - (gap || 0), s);
  }

  // what the recipe and the pile give: how many burgers each ingredient could make, the burgers made, what is left
  function burgerPlan(spec) {
    const can = spec.recipe.map(([k, n]) => Math.floor((spec.pile[k] || 0) / n));
    const made = Math.min.apply(null, can);
    const left = spec.recipe.map(([k, n]) => (spec.pile[k] || 0) - n * made);
    const lim = spec.recipe.filter((r, i) => can[i] === made).map(r => r[0]);
    return { can, made, left, lim };
  }
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const clock = secs => Math.floor(secs / 60) + ':' + String(Math.floor(secs % 60)).padStart(2, '0');

  // the recipe card across the top: 1 [bun] + 2 [patty] + 1 [cheese] → 1 [burger]
  function ticket(g, p, W, spec) {
    const y = 38, iw = 36, gap = 7, pieces = [];
    g.font = '700 20px ' + FONT;
    spec.recipe.forEach(([k, n], i) => {
      if (i) pieces.push({ s: '+', w: 16 });
      pieces.push({ s: String(n), w: g.measureText(String(n)).width + 4 }); pieces.push({ icon: k, w: WIDE[k] > 32 ? iw + 4 : iw });
    });
    pieces.push({ s: '→', w: 28 }); pieces.push({ s: '1', w: g.measureText('1').width + 4 }); pieces.push({ icon: 'burger', w: iw });
    const tw = pieces.reduce((s, q) => s + q.w + gap, -gap);
    let x = Math.max(124, W / 2 - tw / 2);
    g.save(); rrect(g, x - 14, y - 26, tw + 28, 46, 12); g.fillStyle = p.dark ? '#141f38' : '#ffffff'; g.fill();
    g.strokeStyle = p.dark ? '#7fb4ff' : p.line; g.lineWidth = p.dark ? 1.5 : 1.6; g.stroke(); g.restore();
    pieces.forEach(q => {
      const cx = x + q.w / 2;
      if (q.icon === 'burger') burger(g, p, cx, y + 13, 0.78, spec.layers);
      else if (q.icon === 'bun') wholeBun(g, p, cx, y + 10, 0.9);
      else if (q.icon) ITEM[q.icon](g, p, cx, y + 3, 0.95);
      else text(g, q.s, cx, y + 1, p.ink, 20, 700, 'center', 'middle');
      x += q.w + gap;
    });
  }

  // ---------- the game ----------
  // spec: { recipe: [[key, n]], layers: [keys, bottom to top, for burgers made by Next step], pile: { key: n } }
  // o: { h: canvas height, say(message), progress(step): burgers made by hand move the step count, aria(text),
  //      best: { key: seconds } shared between rounds, bestKey }
  const FLY = 0.32;
  function game(spec, o) {
    o = o || {};
    const rec = spec.recipe, keys = rec.map(r => r[0]), need = {};
    rec.forEach(([k, n]) => { need[k] = n; });
    const most = Object.keys(need).filter(k => k !== 'bun').reduce((s, k) => s + need[k], 0) + 2;   // the tallest stack the plate takes
    let P = burgerPlan(spec), made = P.made;
    const st = { now: 0, last: 0, L: null, plate: [], served: [], ret: [], queue: [], qEnd: 0, msg: null, hover: null, reject: -9, shake: null,
      lidY: null, overAt: null, revealWanted: false, revealAt: null, started: null, stopped: null, assisted: false, newBest: false };
    const onPlate = k => st.plate.filter(q => q.k === k).length;
    const pile = k => (spec.pile[k] || 0) - st.served.length * need[k] - onPlate(k);
    const over = () => st.served.length >= made;
    const busy = () => st.queue.length > 0;
    // the layout is set now (drawing sets it again if the picture's size differs), so a move before the first frame still works

    function layout(W, H) {
      const top = 80, bot = H - 42, rh = (bot - top) / rec.length;
      const bins = keys.map((k, i) => ({ k, x: 12, y: top + i * rh + 4, w: 318, h: rh - 8 }));
      const bx = 439, plateY = H - 112;
      return { W, H, bins, bx, plateY, S: 2.1, TS: 1.3, PS: rec.length <= 3 ? 1.3 : rec.length === 4 ? 1.15 : 1.1,
        serve: { x: bx - 62, y: H - 88, w: 124, h: 38 }, plate: { x: bx - 104, y: 96, w: 208, h: plateY - 82 },
        tray: { x: 550, y: top + 4, w: W - 562, h: bot - top - 8 } };
    }
    // where item j of a pile sits (spaced for the whole starting pile, so the last ones go first). A tall bin holds a
    // big pile in two rows, so every piece can be counted.
    function itemPos(b, j) {
      const L = st.L, n = spec.pile[b.k] || 0, iw = WIDE[b.k] * L.PS, ih = TALL[b.k] * L.PS, x0 = b.x + 116 + iw / 2, span = b.w - 124 - iw;
      const rows = n > 2 && span / (n - 1) < iw + 3 && b.h >= 2 * ih + 22 ? 2 : 1, per = Math.ceil(n / rows), r = Math.floor(j / per), c = j - r * per;
      const dx = per > 1 ? Math.min(iw + 4, span / (per - 1)) : 0, dy = rows === 2 ? (r - 0.5) * Math.max(ih + 10, 30) : 0;
      return [x0 + c * dx, b.y + b.h / 2 + ih / 2 + dy];
    }
    st.L = layout(760, o.h || 430);   // set now, so a move before the first frame still works; draw sets it again for its size
    const bin = k => st.L.bins[keys.indexOf(k)];
    // the bottom of piece j on the plate (0 is the bottom bun)
    function stackY(j) {
      const L = st.L; let y = L.plateY - 4;
      if (j === 0) return y;
      y -= BUNB * L.S;
      for (let q = 1; q < j; q++) y -= THICK[st.plate[q].k] * L.S;
      return y;
    }
    function slot(k) {
      const T = st.L.tray, per = 3, rows = Math.max(1, Math.ceil(made / per)), r = Math.floor(k / per), inRow = Math.min(per, made - r * per);
      const top = T.y + 40, hh = T.h - 48, rowH = Math.min(96, hh / rows), oy = top + (hh - rows * rowH) / 2;
      return [T.x + T.w / 2 + (k % per - (Math.max(1, inRow) - 1) / 2) * (T.w / per), oy + rowH * (r + 1) - 16];
    }
    const outOf = () => 'Out of ' + list(P.lim.map(k => NAME[k][1])) + '!';
    function say(m, kind) { st.msg = { m, kind, t: st.now }; if (o.say) o.say(m); }
    function begin(auto) { if (auto) st.assisted = true; else if (st.started == null) st.started = st.now; }
    function finished() {   // the last burger is served, or there was never enough for one
      if (made === 0) { st.revealWanted = true; if (o.progress) o.progress(1); return; }
      st.overAt = st.now + 0.7; st.stopped = st.now;
      if (!st.assisted && st.started != null && o.best && o.bestKey) {
        const secs = st.stopped - st.started, prev = o.best[o.bestKey];
        st.newBest = prev != null && secs < prev;
        if (prev == null || secs < prev) o.best[o.bestKey] = secs;
      }
    }

    // ---------- moves ----------
    function add(k, auto) {
      if (!auto && busy()) return;
      if (over()) { say(outOf(), 'bad'); if (made === 0 && !st.revealWanted) finished(); return; }
      if (pile(k) <= 0) { say('Out of ' + NAME[k][1] + '.', 'bad'); st.shake = { k, t: st.now }; return; }
      if (k === 'bun' && st.plate.length) { say('This burger already has a bun.', 'bad'); return; }
      if (k !== 'bun' && !st.plate.length) { say('Start with a bun.', 'bad'); st.shake = { k: 'bun', t: st.now }; return; }
      if (st.plate.length > most) { say('Too tall! Click the plate to take a piece off.', 'bad'); return; }
      begin(auto);
      const [fx, fy] = itemPos(bin(k), pile(k) - 1);
      st.plate.push({ k, t0: st.now, fx, fy });
    }
    function undo(auto) {
      if ((!auto && busy()) || !st.plate.length) return;
      const j = st.plate.length - 1, y = stackY(j), q = st.plate.pop();
      const [tx, ty] = itemPos(bin(q.k), pile(q.k) - 1);
      st.ret.push({ k: q.k, x: st.L.bx, y, tx, ty, t0: st.now });
      if (!st.plate.length) st.lidY = null;
    }
    function serve(auto) {
      if (!auto && busy()) return;
      if (over()) { say(outOf(), 'bad'); if (made === 0 && !st.revealWanted) finished(); return; }
      if (!st.plate.length) { say('Build a burger first. Start with a bun.', 'bad'); st.shake = { k: 'bun', t: st.now }; return; }
      const diff = keys.filter(k => k !== 'bun').map(k => [k, need[k] - onPlate(k)]).filter(d => d[1]);
      if (diff.length) {
        st.reject = st.now;
        say('Check the recipe: ' + diff.map(([k, d]) => d > 0 ? d + ' more ' + word(k, d) : -d + ' ' + word(k, -d) + ' too many').join(', ') + '.', 'bad');
        return;
      }
      begin(auto);
      st.served.push({ layers: st.plate.slice(1).map(q => q.k), t0: st.now, gap: st.lidY == null ? 0 : stackY(st.plate.length) - st.lidY });
      st.plate = []; st.lidY = null;
      say('Order up!', 'good');
      if (over()) finished();
      if (!auto && o.progress) o.progress(st.served.length + (over() ? 1 : 0));
      if (!auto && over()) st.revealWanted = true;
    }
    // Next step and Back: want burgers on the tray (made + 1: and show what each pile could make)
    function goto(want) {
      st.revealWanted = want > made;
      if (!st.revealWanted) st.revealAt = null;
      const ws = Math.min(want, made), pending = st.queue.filter(a => a.serve).length;
      if (want === 0 || ws < st.served.length + pending) {   // going back: settle at once
        st.queue = []; st.qEnd = 0; st.plate = []; st.ret = []; st.lidY = null;
        st.served.length = Math.min(st.served.length, ws);
        st.served.forEach(b => { b.t0 = -9; });
        if (!over()) { st.overAt = null; st.stopped = null; }
        if (want === 0) { st.msg = null; st.started = null; st.stopped = null; st.assisted = false; st.newBest = false; st.overAt = null; }
      }
      let more = ws - st.served.length - st.queue.filter(a => a.serve).length;
      if (more > 0) {
        let t = Math.max(st.now, st.qEnd);
        const gap = more > 1 || st.queue.length ? 0.12 : 0.22, push = (fn, isServe) => st.queue.push({ at: t, fn, serve: !!isServe });
        if (st.plate.length && !st.queue.length) { push(() => { while (st.plate.length) undo(true); }); t += 0.36; }
        while (more-- > 0) {
          push(() => add('bun', true)); t += gap + 0.08;
          spec.layers.forEach(k => { push(() => add(k, true)); t += gap; });
          t += 0.12; push(() => serve(true), true); t += 0.62;
        }
        st.qEnd = t;
      }
      if (made === 0 && st.revealWanted && st.revealAt == null) st.overAt = st.now;
    }
    function hit(x, y) {
      const L = st.L, inside = r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
      if (!L) return null;
      for (const b of L.bins) if (inside(b)) return 'bin:' + b.k;
      if (inside(L.serve)) return 'serve';
      if (st.plate.length && inside(L.plate)) return 'plate';
      return null;
    }
    function press(id) {
      if (!id) return;
      if (id === 'serve') serve(); else if (id === 'plate') undo(); else add(id.slice(4));
    }
    // keys on the focused picture: 1, 2, 3 … an ingredient, Enter serves, Backspace takes the top piece off
    function key(k) {
      const n = +k;
      if (n >= 1 && n <= keys.length) { add(keys[n - 1]); return true; }
      if (k === 'Enter') { serve(); return true; }
      if (k === 'Backspace' || k === 'Delete') { undo(); return true; }
      return false;
    }
    function aria() {
      let s = 'The burger game. Recipe: ' + rec.map(([k, n]) => nm(k, n)).join(' + ') + ' makes 1 burger. The pile: ' +
        rec.map(([k]) => nm(k, spec.pile[k] || 0)).join(', ') + '. Click an ingredient, or press 1 to ' + keys.length +
        ', to put one on the plate. Click the plate, or press Backspace, to take the top piece off. Click Serve, or press Enter, to serve the burger.';
      if (st.revealAt != null) s += ' We made ' + made + (made === 1 ? ' burger: ' : ' burgers: ') + rec.map(([k], i) => ROWNAME[k].toLowerCase() + ' could make ' + P.can[i]).join(', ') +
        '. Left over: ' + (rec.map(([k], i) => P.left[i] ? nm(k, P.left[i]) : null).filter(Boolean).join(', ') || 'nothing') + '.';
      return s;
    }

    // ---------- the picture ----------
    function draw(g, W, H, t) {
      const dt = clamp(t - st.last, 0, 0.1); st.last = t; st.now = t;
      if (!st.L || st.L.W !== W || st.L.H !== H) st.L = layout(W, H);
      const L = st.L, p = pal(), red = p.wrong, green = p.right;
      // Next step's moves keep their spacing even when frames come late (a busy or hidden tab)
      if (st.queue.length && st.queue[0].at < t - 0.1) { const d = t - st.queue[0].at; st.queue.forEach(a => { a.at += d; }); st.qEnd += d; }
      while (st.queue.length && st.queue[0].at <= t) st.queue.shift().fn();
      if (!st.queue.length) st.qEnd = 0;
      st.ret = st.ret.filter(r => t - r.t0 < FLY);
      if (st.revealWanted && st.revealAt == null && over() && !busy() && (made === 0 || (st.overAt != null && t >= st.overAt + 0.5))) {
        st.revealAt = t; if (o.aria) o.aria(aria());
      }
      const rv = st.revealAt == null ? 0 : ease(clamp((t - st.revealAt) / 0.6, 0, 1));
      const outNow = (made > 0 && st.overAt != null && t >= st.overAt - 0.3) || (made === 0 && st.revealWanted);
      bg(g, W, H, p);
      ticket(g, p, W, spec);

      // the clock: it starts with the first piece, and stops when the kitchen runs out
      if (!st.assisted) {
        const secs = st.started == null ? 0 : (st.stopped != null ? st.stopped : t) - st.started;
        g.save(); g.globalAlpha = st.started == null ? 0.55 : 1;
        g.strokeStyle = p.ink; g.lineWidth = 2; g.beginPath(); g.arc(26, 32, 9, 0, Math.PI * 2); g.stroke();
        g.fillStyle = p.ink; g.fillRect(23, 19, 6, 3);
        const a = -Math.PI / 2 + secs * Math.PI / 30; g.beginPath(); g.moveTo(26, 32); g.lineTo(26 + Math.cos(a) * 6.5, 32 + Math.sin(a) * 6.5); g.stroke();
        text(g, clock(secs), 42, 33, p.ink, 18, 700, 'left', 'middle');
        g.restore();
        const best = o.best && o.bestKey ? o.best[o.bestKey] : null;
        if (st.newBest && st.stopped != null) text(g, 'New best!', 16, 58, green, 13, 700, 'left', 'middle');
        else if (best != null) text(g, 'best ' + clock(best), 16, 58, p.dim, 13, 700, 'left', 'middle');
      }

      // the piles, one bin per ingredient
      const start = !st.plate.length && !st.served.length && !busy() && !outNow;
      L.bins.forEach((b, i) => {
        const k = b.k, n = pile(k), flying = st.ret.filter(r => r.k === k).length, shown = Math.max(0, n - flying);
        const lim = P.lim.indexOf(k) >= 0 && (outNow || rv > 0), hot = st.hover === 'bin:' + k && !busy() && !outNow;
        const sh = st.shake && st.shake.k === k ? clamp((t - st.shake.t) / 0.4, 0, 1) : 1, sx = sh < 1 ? Math.sin(sh * 26) * 5 * (1 - sh) : 0;
        g.save(); g.translate(sx, 0);
        rrect(g, b.x, b.y, b.w, b.h, 12);
        g.fillStyle = p.dark ? (hot ? '#1a2747' : '#111a30') : (hot ? '#ffffff' : '#f4f6f9'); g.fill();
        let ring = hot ? p.accent : hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.22), rw = hot ? 2.4 : 1.4;
        if (start && k === 'bun') { ring = hexA(p.accent, 0.45 + 0.4 * Math.sin(t * 4)); rw = 2.4; }   // where to begin
        if (lim) { ring = red; rw = 2.4; }
        g.strokeStyle = ring; g.lineWidth = rw; g.stroke();
        const cy = b.y + b.h / 2, two = rv > 0;
        text(g, ROWNAME[k], b.x + 12, cy - (two ? 9 : 0), lim ? red : p.ink, 17, 700, 'left', 'middle');
        text(g, String(n), b.x + 104, cy - (two ? 9 : 0), n === 0 || lim ? red : p.dim, 17, 700, 'right', 'middle');
        if (two) { g.save(); g.globalAlpha = rv; text(g, 'makes ' + P.can[i], b.x + 12, cy + 12, lim ? red : p.dim, 14, 700, 'left', 'middle'); g.restore(); }
        g.save(); rrect(g, b.x, b.y, b.w, b.h, 12); g.clip();
        for (let j = 0; j < shown; j++) {
          const [x, y] = itemPos(b, j);
          if (rv > 0) {   // left over
            g.save(); g.globalAlpha = rv; g.fillStyle = hexA(p.accent, p.dark ? 0.32 : 0.18);
            g.beginPath(); g.ellipse(x, y - TALL[k] * L.PS / 2, WIDE[k] * L.PS / 2 + 4, TALL[k] * L.PS / 2 + 6, 0, 0, Math.PI * 2); g.fill(); g.restore();
          }
          ITEM[k](g, p, x, y, L.PS);
        }
        g.restore(); g.restore();
      });

      // the plate, and the burger being built on it
      const rj = clamp((t - st.reject) / 0.45, 0, 1), jig = rj < 1 ? Math.sin(rj * 30) * 4 * (1 - rj) : 0, bx = L.bx + jig;
      const canUndo = st.hover === 'plate' && !busy();
      g.save();
      if (canUndo) { g.fillStyle = hexA(p.accent, p.dark ? 0.22 : 0.12); g.beginPath(); g.ellipse(L.bx, L.plateY - 2, 104, 20, 0, 0, Math.PI * 2); g.fill(); }
      g.beginPath(); g.ellipse(L.bx, L.plateY, 94, 15, 0, 0, Math.PI * 2); g.fillStyle = p.dark ? '#1c2747' : '#ffffff'; g.fill();
      g.strokeStyle = p.dark ? '#7fb4ff' : p.line; g.lineWidth = 1.8; g.stroke();
      g.beginPath(); g.ellipse(L.bx, L.plateY - 1.5, 72, 9, 0, 0, Math.PI * 2); g.strokeStyle = hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.25); g.lineWidth = 1.2; g.stroke();
      g.restore();
      st.plate.forEach((q, j) => {
        const e = ease(clamp((t - q.t0) / FLY, 0, 1)), x = lerp(q.fx, bx, e), y = lerp(q.fy, stackY(j), e) - Math.sin(Math.PI * e) * 44, s = lerp(L.PS, L.S, e);
        if (q.k === 'bun' && e < 1) wholeBun(g, p, x, y, s);
        else if (q.k === 'bun') bunBottom(g, p, x, y, s);
        else ITEM[q.k](g, p, x, y, s);
      });
      // the top bun waits above the stack until the burger is served
      if (st.plate.length && t >= st.plate[0].t0 + FLY) {
        const topY = stackY(st.plate.length), hover = topY - 26 + Math.sin(t * 3) * 2.5;
        if (st.lidY == null) st.lidY = stackY(1);
        st.lidY += (hover - st.lidY) * Math.min(1, dt * 10);
        const dip = rj < 1 ? Math.sin(Math.PI * rj) : 0;
        bunTop(g, p, bx, lerp(st.lidY, topY, dip * 0.9), L.S);
      }
      // returning pieces fly back to their pile
      st.ret.forEach(r => {
        const e = ease(clamp((t - r.t0) / FLY, 0, 1)), s = lerp(L.S, L.PS, e);
        const x = lerp(r.x, r.tx, e), y = lerp(r.y, r.ty, e) - Math.sin(Math.PI * e) * 40;
        (r.k === 'bun' ? wholeBun : ITEM[r.k])(g, p, x, y, s);
      });
      // Serve: green and pulsing once the burger matches the recipe
      (function () {
        const B = L.serve, ready = st.plate.length > 0 && keys.every(k => k === 'bun' || onPlate(k) === need[k]);
        const hot = st.hover === 'serve' && !busy() && !outNow, pulse = ready ? 0.5 + 0.5 * Math.sin(t * 5) : 0;
        g.save(); g.globalAlpha = outNow ? 0.4 : 1;
        if (ready) { g.shadowColor = green; g.shadowBlur = 8 + 10 * pulse; }
        rrect(g, B.x, B.y, B.w, B.h, 19);
        g.fillStyle = ready ? green : p.dark ? (hot ? '#22305a' : '#17213d') : (hot ? '#eef1ff' : '#ffffff'); g.fill(); g.shadowBlur = 0;
        g.strokeStyle = ready ? green : hot ? p.accent : p.dark ? '#7fb4ff' : p.line; g.lineWidth = hot ? 2.4 : 1.8; g.stroke();
        text(g, 'Serve', B.x + B.w / 2, B.y + B.h / 2 + 1, ready ? '#ffffff' : p.ink, 18, 700, 'center', 'middle');
        g.restore();
      })();

      // the tray of served burgers
      const T = L.tray;
      g.save(); rrect(g, T.x, T.y, T.w, T.h, 14); g.fillStyle = p.dark ? '#121a30' : '#f1f4f8'; g.fill();
      g.strokeStyle = p.dark ? '#7fb4ff' : p.line; g.lineWidth = p.dark ? 1.5 : 1.6; g.stroke(); g.restore();
      text(g, 'Served', T.x + 14, T.y + 20, p.ink, 16, 700, 'left', 'middle');
      text(g, String(st.served.length), T.x + T.w - 14, T.y + 20, p.ink, 20, 700, 'right', 'middle');
      if (made === 0 && rv > 0) { g.save(); g.globalAlpha = rv; text(g, 'no burgers', T.x + T.w / 2, T.y + T.h / 2, p.dim, 16, 700, 'center', 'middle'); g.restore(); }
      st.served.forEach((b, i) => {
        const [sx, sy] = slot(i), u1 = clamp((t - b.t0) / 0.18, 0, 1), u2 = clamp((t - b.t0 - 0.24) / 0.5, 0, 1);
        if (u2 <= 0) { burger(g, p, L.bx, L.plateY - 4, L.S, b.layers, (b.gap || 26) * (1 - ease(u1))); return; }
        const e = ease(u2);
        burger(g, p, lerp(L.bx, sx, e), lerp(L.plateY - 4, sy, e) - Math.sin(Math.PI * e) * 70, lerp(L.S, L.TS, e), b.layers);
        const sp = (t - b.t0 - 0.74) / 0.5;   // a little sparkle as it lands
        if (sp > 0 && sp < 1) {
          g.save(); g.globalAlpha = 1 - sp; g.strokeStyle = p.dark ? '#ffd257' : '#e0a100'; g.lineWidth = 2.2; g.lineCap = 'round';
          for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r0 = 26 + sp * 16; g.beginPath(); g.moveTo(sx + Math.cos(a) * r0, sy - 26 + Math.sin(a) * r0); g.lineTo(sx + Math.cos(a) * (r0 + 7), sy - 26 + Math.sin(a) * (r0 + 7)); g.stroke(); }
          g.restore();
        }
      });

      // out of the limiting ingredient
      if (outNow) {
        const k = made === 0 ? 1 : clamp((t - st.overAt + 0.3) / 0.3, 0, 1), s = outOf();
        let fs = 20; g.font = '700 20px ' + FONT;
        const tw = g.measureText(s).width; if (tw > 172) fs = Math.max(14, 20 * 172 / tw);
        g.save(); g.globalAlpha = k; g.font = '700 ' + fs + 'px ' + FONT;
        const w = g.measureText(s).width + 32, y = L.plateY - 120 - (1 - ease(k)) * 10;
        rrect(g, L.bx - w / 2, y - 20, w, 40, 20); g.fillStyle = red; g.fill();
        text(g, s, L.bx, y + 1, '#ffffff', fs, 700, 'center', 'middle');
        g.restore();
      }
      // the bottom line: a message, or once the round is over, what we made and what is left
      if (rv > 0) {
        const lefts = rec.map(([k], i) => P.left[i] ? nm(k, P.left[i]) : null).filter(Boolean);
        g.save(); g.globalAlpha = rv;
        text(g, made + (made === 1 ? ' burger' : ' burgers') + (lefts.length ? ' · left over: ' + lefts.join(', ') : ' · nothing left over'), W / 2, H - 18, p.ink, 15, 700, 'center', 'middle');
        g.restore();
      } else if (st.msg && t - st.msg.t < 2.6) {
        const a = clamp((2.6 - (t - st.msg.t)) / 0.4, 0, 1), col = st.msg.kind === 'good' ? green : red;
        g.save(); g.globalAlpha = a; g.font = '700 15px ' + FONT;
        const w = g.measureText(st.msg.m).width + 30;
        rrect(g, W / 2 - w / 2, H - 34, w, 30, 15); g.fillStyle = hexA(col, p.dark ? 0.2 : 0.1); g.fill(); g.strokeStyle = col; g.lineWidth = 1.6; g.stroke();
        text(g, st.msg.m, W / 2, H - 18, col, 15, 700, 'center', 'middle');
        g.restore();
      }
    }

    return {
      draw, hit, press, key, goto, aria,
      hover(x, y) { st.hover = hit(x, y); return !!st.hover && !busy(); },
      replan() { P = burgerPlan(spec); made = P.made; goto(0); },   // Your pile: the pile changed
      get made() { return made; }, get served() { return st.served.length; }, get plate() { return st.plate.map(q => q.k); },
      get busy() { return busy(); }, get revealed() { return st.revealAt != null; }, get over() { return over(); }
    };
  }

  global.StBurger = { game, burgerPlan, burger, ITEM, NAME, nm, parts: { bunTop, bunBottom, wholeBun, patty, cheese, tomato, lettuce } };
})(window);
