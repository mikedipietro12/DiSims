/* GasLaws: Part 5.3 of the Gas Chemistry Guide (guide.html), the four gas laws as rigs the students work, and the
   laws sliding together into PV = nRT.
   Teacher, 2026-12-08: no guess-the-graph questions; the simulation is dynamic, as the Part 5.2 experiments, so the class
   decides together what will happen before each change. The change still comes in fixed increments (the rig snaps to
   the next reading), so the readings graph properly:
     boyle     drag the syringe's thumb press: 60, 50, 40, 30, 20 mL at 293 K (P = 1.00 to 3.00 atm)
     charles   turn the hot plate knob: 273, 323, 373, 423 K at 1.00 atm, 0.100 mol (V = 2.24 to 3.47 L)
     gay       turn the hot plate knob: 250, 300, 350, 400 K in a rigid 10.0 L vessel, 0.400 mol (P = 0.821 to 1.31 atm)
     avogadro  click the gas tank: 0.50, 1.00, 1.50, 2.00 mol at 273 K and 1.00 atm (V = 11.2 to 44.8 L)
   The graph is the students' to set up: any of P, V, T or n on either axis (rig.setAxis). Every reading taken is kept
   with all four values, so a new pair of axes re-plots the same readings at once, and the class can see what a wrong
   pair would look like (a flat line for a variable that stays constant). Both axes start empty.
   Drawn with GasDraw (gas-draw.js) and the big hot plate from GasLab (gas-lab.js). Every rig is 760 × H. */
(function (global) {
  'use strict';
  const GD = global.GasDraw, A = global.AbDraw, LAB = global.GasLab;
  const { rrect, hexA, clamp, ease, circ } = A;
  const text = GD.text, R = GD.R;
  const lerp = (a, b, k) => a + (b - a) * k;
  const H = 430, TY = H - 82;                        // canvas height; the tiles' top
  const AX = { x: 506, y: 292, w: 226, h: 236 };     // the graph's bottom-left corner and size
  // the two axis labels are buttons (teacher, 2026-12-08: click the axis itself and pick a variable from a menu):
  // the guide lays a real button over each of these boxes (centre and size, in the picture's own px)
  const AXIS_HIT = { x: { cx: AX.x + AX.w / 2, cy: AX.y + 39, w: 170, h: 36 }, y: { cx: AX.x - 56, cy: AX.y - AX.h / 2, w: 36, h: 170 } };
  const NAMES = { P: 'pressure', V: 'volume', T: 'temperature', n: 'amount' };
  const SYMS = ['P', 'V', 'T', 'n'];

  // each law: the levels of the variable the students change (in the order the forward control takes them), the four
  // values at any level u, their units, and what each variable does (ind: changed, dep: changes, lock: constant)
  const LAWS = {
    boyle: { levels: [60, 50, 40, 30, 20], at: u => ({ P: 60 / u, V: u, T: 293, n: 1.00 * 0.060 / (R * 293) }),
      unit: { P: 'atm', V: 'mL', T: 'K', n: 'mol' }, role: { P: 'dep', V: 'ind', T: 'lock', n: 'lock' }, ctl: ['Pull out', 'Push in'] },
    charles: { levels: [273, 323, 373, 423], at: u => ({ P: 1.00, V: 0.100 * R * u / 1.00, T: u, n: 0.100 }),
      unit: { P: 'atm', V: 'L', T: 'K', n: 'mol' }, role: { P: 'lock', V: 'dep', T: 'ind', n: 'lock' }, ctl: ['Cool', 'Heat'] },
    gay: { levels: [250, 300, 350, 400], at: u => ({ P: 0.400 * R * u / 10.0, V: 10.0, T: u, n: 0.400 }),
      unit: { P: 'atm', V: 'L', T: 'K', n: 'mol' }, role: { P: 'dep', V: 'lock', T: 'ind', n: 'lock' }, ctl: ['Cool', 'Heat'] },
    avogadro: { levels: [0.50, 1.00, 1.50, 2.00], at: u => ({ P: 1.00, V: 22.4 * u, T: 273, n: u }),
      unit: { P: 'atm', V: 'L', T: 'K', n: 'mol' }, role: { P: 'lock', V: 'dep', T: 'lock', n: 'ind' }, ctl: ['Let gas out', 'Add gas'] }
  };
  const sig3 = v => { const s = Number(v).toPrecision(3); return s.indexOf('e') < 0 ? s : String(Number(s)); };

  // a tidy axis: 0 to a round number past vmax, with 3 to 5 ticks
  function nice(vmax) {
    const raw = vmax / 4, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    let step = mag;
    for (const m of [1, 2, 2.5, 5, 10]) { step = m * mag; if (step >= raw) break; }
    const max = Math.ceil(vmax * 1.08 / step) * step, dec = Math.max(0, -Math.floor(Math.log10(step) + 1e-9) + (Math.abs(step / mag - 2.5) < 1e-9 ? 1 : 0));
    const ticks = []; for (let v = 0; v <= max + step * 1e-6; v += step) ticks.push(+v.toFixed(dec));
    return { max, ticks, dec };
  }
  // the axis for each variable in one law: a variable that stays constant sits halfway up its axis
  function scales(L) {
    const out = {};
    SYMS.forEach(s => {
      const vs = L.levels.map(u => L.at(u)[s]), hi = Math.max(...vs), lo = Math.min(...vs);
      out[s] = nice(hi - lo < 1e-9 * hi ? hi * 2 : hi);
    });
    return out;
  }

  function rig(key) {
    const L = LAWS[key], N = L.levels.length, SC = scales(L), st = GD.state();
    const S = { k: 0, goal: 0, got: [0], ax: { x: null, y: null }, menu: null, drag: null, hover: '', hint: 1, t: 0 };
    const uAt = k => { const i = clamp(Math.floor(k), 0, N - 2); return lerp(L.levels[i], L.levels[i + 1], ease(clamp(k - i, 0, 1))); };
    const vars = () => L.at(uAt(S.k));
    let hit = {};   // where the controls were drawn this frame

    // the rig moves to the next reading at a steady pace; a reading is taken when it gets there
    function step(dt) {
      if (S.k !== S.goal) { const d = 1.3 * dt; S.k = S.goal > S.k ? Math.min(S.goal, S.k + d) : Math.max(S.goal, S.k - d); }
      if (S.k === S.goal && S.got.indexOf(S.goal) < 0) S.got.push(S.goal);
    }
    function go(k) { k = clamp(Math.round(k), 0, N - 1); if (k !== S.goal) { S.goal = k; S.hint = 0; } }

    // ----- the apparatus, left -----
    function apparatus(g, p, dt, t, v) {
      const glow = S.hover || S.drag;
      if (key === 'boyle') {
        const x0 = 84, y0 = 84, bh = 60, L0 = 200, ROD = 140, gl = v.V * 3.2, my = y0 + bh / 2;
        GD.syringe(g, p, x0, y0, bh, L0, gl, { rod: ROD, grab: !!glow, read: v.P.toFixed(2) + ' atm', inner: () => {
          const b = { type: 'rect', x: x0, y: y0, w: gl, h: bh, axis: 'x' }, G = GD.group(st, 's', 'gas', 90, { type: 'rect', x: x0, y: y0, w: 190, h: bh }, 141, 7);
          GD.move(st, G, b, dt, 90, { T: 293, r: 7, hits: true }); GD.drawParticles(g, p, G, 90, { r: 7 }); GD.drawHits(g, p, st);
        } });
        const px = x0 + gl + 10 + ROD + 4.5;
        hit = { press: { x: px, y: my, x0: x0, rod: ROD } };
        hintArrows(g, p, px, my - 44, t);
      } else if (key === 'charles' || key === 'avogadro') {
        const cx = key === 'charles' ? 190 : 230, w = 150, bot = key === 'charles' ? 274 : 300, full = key === 'charles' ? 4.5 : 55;
        const top = bot - 205 * v.V / full - 10, n = Math.round(v.n * (key === 'avogadro' ? 60 : 800));
        const inlet = { x: cx - w / 2 + 10, y: bot - 14, dx: 1, dy: -0.3 };
        GD.pistonCyl(g, p, cx, w, bot, top, 44, { marks: true, inner: () => {
          const b = { type: 'rect', x: cx - w / 2, y: top + 10, w, h: bot - top - 10, axis: 'y', floor: true }, G = GD.group(st, 'c', 'gas', 130, { type: 'rect', x: cx - w / 2, y: 160, w, h: 100 }, 151, 7);
          GD.move(st, G, b, dt, n, { T: v.T, r: 7, hits: true, enter: key === 'avogadro' ? inlet : null }); GD.drawParticles(g, p, G, n, { r: 7 }); GD.drawHits(g, p, st);
        } });
        GD.arrow(g, cx - 40, 14, cx - 40, top - 40, p.dim, 2, 8); GD.arrow(g, cx + 40, 14, cx + 40, top - 40, p.dim, 2, 8);
        text(g, '1.00 atm', cx + 56, 26, p.dim, 12, 600, 'left');
        if (key === 'charles') hotPlate(g, p, cx, bot + 1, v.T, t);
        else tank(g, p, cx - w / 2, bot - 14, t);
      } else {   // gay: a rigid vessel on the hot plate, a pressure sensor on its lid
        const b0 = { type: 'rect', x: 115, y: 78, w: 150, h: 180, axis: 'y', floor: true };
        GD.cleanTube(g, p, [[235, 66], [235, 44], [282, 44]], 7);
        GD.rigidCyl(g, p, b0.x, b0.y, b0.w, b0.h, { port: 45, inner: () => {
          const G = GD.group(st, 'g', 'gas', 100, b0, 161, 7); GD.move(st, G, b0, dt, 100, { T: v.T, r: 7, hits: true }); GD.drawParticles(g, p, G, 100, { r: 7 }); GD.drawHits(g, p, st);
        } });
        GD.sensor(g, p, 282, 24, 124, 40, sig3(v.P) + ' atm', 'P');
        hotPlate(g, p, 190, b0.y + b0.h + 9, v.T, t);
      }
    }
    // the hot plate: its knob clicks between the readings (0 to 1 over the levels); a thermometer reading beside it
    function hotPlate(g, p, cx, y, T, t) {
      const knob = S.goal / (N - 1), heat = (T - L.levels[0]) / (L.levels[N - 1] - L.levels[0]);
      LAB.shimmer(g, cx - 90, cx + 90, y - 2, 40, heat, t);
      const kn = LAB.plate(g, p, cx, y, 250, heat, knob, !!(S.hover || S.drag), y + 46);
      hit = { knob: kn };
      GD.sensor(g, p, cx + 140, y - 6, 92, 34, Math.round(T) + ' K', 'T');
      LAB.turnNudge(g, p, kn.x, kn.y, kn.r + 14, t, S.hint);
    }
    // a small gas tank on its side of the cylinder, joined by a hose to the inlet; click it to add gas
    function tank(g, p, inX, inY, t) {
      const C = GD.KIT(p), x = 34, y = 150, w = 52, h = 148, on = !!S.hover;
      GD.cleanTube(g, p, [[x + w / 2, y - 10], [x + w / 2, y - 26], [inX - 30, y - 26], [inX - 30, inY], [inX, inY]], 7);
      g.save(); if (on) { g.shadowColor = p.accent; g.shadowBlur = 14; }
      rrect(g, x, y, w, h, 18); const gr = g.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, A.shade(C.body, -0.15)); gr.addColorStop(0.35, A.shade(C.body, 0.25)); gr.addColorStop(1, A.shade(C.body, -0.3));
      g.fillStyle = gr; g.fill(); g.restore();
      g.save(); rrect(g, x, y, w, h, 18); g.strokeStyle = p.line; g.lineWidth = p.dark ? 1.2 : 1.8; g.stroke(); g.restore();
      g.save(); g.fillStyle = C.band; g.fillRect(x + 2, y + h - 26, w - 4, 8); g.restore();
      GD.stopcock(g, p, x + w / 2, y - 6, S.goal > S.k ? 1 : 0);
      text(g, 'gas', x + w / 2, y + 60, '#ffffff', 14, 700);
      hit = { tank: { x0: x - 8, y0: y - 30, x1: x + w + 8, y1: y + h } };
      pulse(g, p, x + w / 2, y + h / 2 + 20, 36, t);
    }
    // a soft ring that invites the first click or drag, gone once the rig is used
    function pulse(g, p, x, y, r, t) {
      if (S.hint <= 0.01) return;
      const k = 0.5 + 0.5 * Math.sin(t * 4);
      g.save(); g.globalAlpha = S.hint * (0.35 + 0.4 * k); g.strokeStyle = p.accent; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + 4 * k, 0, Math.PI * 2); g.stroke(); g.restore();
    }
    function hintArrows(g, p, x, y, t) {
      if (S.hint <= 0.01) return;
      const k = 0.5 + 0.5 * Math.sin(t * 4), d = 20 + 4 * k;
      g.save(); g.globalAlpha = S.hint * (0.55 + 0.45 * k); g.strokeStyle = p.accent; g.fillStyle = p.accent; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - d + 6, y); g.lineTo(x + d - 6, y); g.stroke();
      [-1, 1].forEach(s => { g.beginPath(); g.moveTo(x + s * d, y); g.lineTo(x + s * (d - 8), y - 6); g.lineTo(x + s * (d - 8), y + 6); g.closePath(); g.fill(); });
      g.restore();
    }

    // ----- the graph, right: the students pick both axes -----
    const lab = s => s + ' (' + L.unit[s] + ')';
    function graph(g, p, v) {
      const xs = S.ax.x, ys = S.ax.y, sx = xs ? SC[xs] : null, sy = ys ? SC[ys] : null;
      const ax = GD.axes(g, p, { x: AX.x, y: AX.y, w: AX.w, h: AX.h, xmax: sx ? sx.max : 1, ymax: sy ? sy.max : 1,
        xt: sx ? sx.ticks : [], yt: sy ? sy.ticks : [] });
      pill(g, p, xs ? lab(xs) : 'x-axis', AXIS_HIT.x, false, !xs, S.menu === 'x');
      pill(g, p, ys ? lab(ys) : 'y-axis', AXIS_HIT.y, true, !ys, S.menu === 'y');
      if (!xs || !ys) return;
      const pt = q => [ax.X(q[xs]), ax.Y(q[ys])];
      const got = S.got.slice().sort((a, b) => a - b), at = L.levels.map(u => L.at(u));
      const varies = s => Math.abs(at[0][s] - at[N - 1][s]) > 1e-9 * Math.abs(at[0][s]);
      if (got.length > 1 && (varies(xs) || varies(ys))) {
        const u0 = L.levels[got[0]], u1 = L.levels[got[got.length - 1]];
        g.save(); g.strokeStyle = hexA(p.accent, 0.85); g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath();
        for (let i = 0; i <= 60; i++) { const [X, Y] = pt(L.at(lerp(u0, u1, i / 60))); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
        g.stroke();
        // a direct proportion runs back to the origin (dashed); 0 K when one axis is temperature
        const r0 = at[0][ys] / at[0][xs], r1 = at[N - 1][ys] / at[N - 1][xs];
        if (varies(xs) && varies(ys) && Math.abs(r0 - r1) < 1e-6 * Math.abs(r0)) {
          const [X, Y] = pt(L.at(Math.min(u0, u1)));   // both grow with u, so the lowest reading is nearest the origin
          g.setLineDash([5, 5]); g.globalAlpha = 0.8; g.beginPath(); g.moveTo(X, Y); g.lineTo(ax.X(0), ax.Y(0)); g.stroke();
          g.restore();
          if (xs === 'T' || ys === 'T') text(g, '0 K (−273 °C)', ax.X(0) + 6, ax.Y(0) - 10, p.dim, 11, 700, 'left');
        } else g.restore();
      }
      got.forEach(k => { const [X, Y] = pt(at[k]); GD.dot(g, p, X, Y); });
      // where the gas is right now
      const [X, Y] = pt(v);
      g.save(); g.strokeStyle = p.accent; g.lineWidth = 2.2; g.beginPath(); g.arc(X, Y, 8, 0, Math.PI * 2); g.stroke(); g.restore();
    }

    // an axis label drawn as a button: the variable (or "x-axis" / "y-axis" before one is picked) and a small ▾
    function pill(g, p, s, at, up, empty, open) {
      const size = 15, tw = GD.measure(g, s, size, 700), w = tw + 38, h = 28;
      g.save(); g.translate(at.cx, at.cy); if (up) g.rotate(-Math.PI / 2);
      rrect(g, -w / 2, -h / 2, w, h, h / 2);
      g.fillStyle = hexA(p.accent, open ? 0.22 : empty ? 0.12 : 0.07); g.fill();
      g.strokeStyle = hexA(p.accent, open || empty ? 0.9 : 0.5); g.lineWidth = 1.5; if (empty && !open) g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]);
      text(g, s, -w / 2 + 13, 5.2, empty ? p.accent : p.ink, size, 700, 'left');
      const cx = w / 2 - 14; g.fillStyle = p.accent; g.beginPath(); g.moveTo(cx - 5, -2.5); g.lineTo(cx + 5, -2.5); g.lineTo(cx, 3.8); g.closePath(); g.fill();
      g.restore();
    }

    function draw(g, W, Hh, t) {
      const p = LAB.pal(); g.fillStyle = p.stage; g.fillRect(0, 0, W, Hh);
      const dt = GD.tick(st, t); S.t = t; step(dt);
      const v = vars();
      apparatus(g, p, dt, t, v);
      graph(g, p, v);
      GD.tiles(g, p, 20, TY, W - 40, 68, SYMS.map(s => ({ sym: s, name: NAMES[s], st: L.role[s], dir: 1, f: v[s] / SC[s].max,
        val: (s === 'T' || (key === 'boyle' && s === 'V') ? String(Math.round(v[s])) : sig3(v[s])) + ' ' + L.unit[s] })), t);
    }

    // ----- the students' hands -----
    function what(x, y) {
      if (hit.press && Math.abs(x - hit.press.x) < 26 && Math.abs(y - hit.press.y) < 34) return 'press';
      if (hit.knob && Math.hypot(x - hit.knob.x, y - hit.knob.y) < hit.knob.r + 16) return 'knob';
      const T = hit.tank; if (T && x > T.x0 && x < T.x1 && y > T.y0 && y < T.y1) return 'tank';
      return '';
    }
    function dragTo(x, y) {
      if (S.drag === 'press') {
        const V = (x - S.grab - hit.press.x0 - 10 - hit.press.rod - 4.5) / 3.2;
        let best = 0; L.levels.forEach((u, i) => { if (Math.abs(u - V) < Math.abs(L.levels[best] - V)) best = i; });
        go(best);
      } else if (S.drag === 'knob') {
        let rel = Math.atan2(y - hit.knob.y, x - hit.knob.x) * 180 / Math.PI + 90; if (rel > 180) rel -= 360;
        go(clamp((rel + 135) / 270, 0, 1) * (N - 1));
      }
    }
    const api = {
      key, S, N, L, H, AXIS_HIT, unit: L.unit,
      draw, vars, go,
      level: () => S.goal,
      get hit() { return hit; },   // dev: where the controls are (dev/guide-test.js)
      busy: () => S.k !== S.goal,
      readings: () => S.got.slice().sort((a, b) => a - b).map(k => L.at(L.levels[k])),
      forward() { go(S.goal + 1); }, back() { go(S.goal - 1); },
      clear() { S.got = S.k === S.goal ? [S.goal] : []; },
      setAxis(which, sym) {
        const other = which === 'x' ? 'y' : 'x';
        if (sym && S.ax[other] === sym) S.ax[other] = S.ax[which];   // the same variable on both axes: swap them
        S.ax[which] = sym || null;
      },
      down(x, y) {
        const w = what(x, y); if (!w) return false;
        if (w === 'tank') { go(S.goal + 1); return true; }
        S.drag = w; S.hint = 0;   // grabbing moves nothing yet: the drag does
        if (w === 'press') S.grab = x - hit.press.x;
        return true;
      },
      move(x, y) {
        if (S.drag) dragTo(x, y); else S.hover = what(x, y);
        return S.drag ? 'grabbing' : S.hover === 'tank' ? 'pointer' : S.hover ? 'grab' : 'default';
      },
      up() { S.drag = null; },
      leave() { if (!S.drag) S.hover = ''; },
      aria() {
        const v = vars(), u = s => (s === 'T' ? Math.round(v[s]) : sig3(v[s])) + ' ' + L.unit[s];
        const how = { boyle: 'A sealed plastic syringe joined to a digital pressure sensor. Drag the plunger to push it in or pull it out, one mark at a time.',
          charles: 'A clear barrel with a free plunger on a hot plate, with 1.00 atm of air pushing down on the plunger. Turn the hot plate knob to heat or cool the gas one step at a time.',
          gay: 'A rigid sealed vessel on a hot plate, with a pressure sensor on its lid. Turn the hot plate knob to heat or cool the gas one step at a time.',
          avogadro: 'A clear barrel with a free plunger at 273 K and 1.00 atm, joined by a hose to a gas tank. Click the tank to add 0.50 mol of gas at a time.' }[key];
        const gr = S.ax.x && S.ax.y ? ' The graph shows ' + S.ax.y + ' against ' + S.ax.x + ' for ' + S.got.length + ' reading' + (S.got.length === 1 ? '' : 's') + '.' : ' Pick a variable for each axis of the graph.';
        return how + ' Now: P ' + u('P') + ', V ' + u('V') + ', T ' + u('T') + ', n ' + u('n') + '.' + gr;
      }
    };
    return api;
  }

  // ---------- Putting them together: the four laws slide into PV = nRT ----------
  // f: 0 the four laws as we wrote them · 1 each as a proportion · 2 the three V laws slide into one line · 3 ∝ becomes
  // "= R" (the constant slides in) · 4 P slides up beside V: PV = nRT. Gay-Lussac's law stays on its card: P ∝ T is
  // already inside V ∝ nT/P.
  const TOGETHER_H = 400;
  const TXT = { eq: '=', pr: '∝', k: 'k', one: '1', R: 'R' };
  const CARDS = [['b', 'Boyle’s law', 'T, n constant'], ['c', 'Charles’s law', 'P, n constant'], ['g', 'Gay-Lussac’s law', 'V, n constant'], ['a', 'Avogadro’s law', 'P, T constant']];
  const CW = 172, CG = 16, CX0 = (760 - 4 * CW - 3 * CG) / 2, CY = 22, CHt = 152, CB = CY + 82;
  const cardX = i => CX0 + CW / 2 + i * (CW + CG);
  // the tokens in each step: a row of entries, each a token id or { frac: [[top ids], [bottom ids]], bar: id }; "~" before
  // an id sets it right against the one before (PV, nRT)
  const ROWS = [
    { b: ['P_b', '~V_b', 'eq_b', 'k_b'], c: [{ frac: [['V_c'], ['T_c']], bar: 'bar_c' }, 'eq_c', 'k_c'], g: [{ frac: [['P_g'], ['T_g']], bar: 'bar_g' }, 'eq_g', 'k_g'], a: [{ frac: [['V_a'], ['n_a']], bar: 'bar_a' }, 'eq_a', 'k_a'] },
    { b: ['V_b', 'pr_b', { frac: [['one_b'], ['P_b']], bar: 'bar_b' }], c: ['V_c', 'pr_c', 'T_c'], g: ['P_g', 'pr_g', 'T_g'], a: ['V_a', 'pr_a', 'n_a'] },
    { big: ['V_c', 'pr_c', { frac: [['n_a', '~T_c'], ['P_b']], bar: 'bar_c' }], g: ['P_g', 'pr_g', 'T_g'] },
    { big: ['V_c', 'eq_big', { frac: [['n_a', '~R', '~T_c'], ['P_b']], bar: 'bar_c' }], g: ['P_g', 'pr_g', 'T_g'] },
    { big: ['P_b', '~V_c', 'eq_big', 'n_a', '~R', '~T_c'], g: ['P_g', 'pr_g', 'T_g'] }
  ];
  // tokens that merge into another as they move (the three V become one, and so on)
  const MERGE = [[2, { V_b: 'V_c', V_a: 'V_c', pr_b: 'pr_c', pr_a: 'pr_c', bar_b: 'bar_c', bar_a: 'bar_c', one_b: 'n_a' }], [3, { pr_c: 'eq_big' }]];
  const tokText = id => { const b = id.split('_')[0]; return TXT[b] || b; };
  const tokSize = (id, size) => (id.split('_')[0] === 'pr' ? size * 1.45 : size);   // the font's ∝ is small: drawn larger
  function layoutStep(g, s) {
    const out = {};
    const place = (entries, cx, y, size) => {
      const gap = size * 0.32, items = entries.map(e => {
        if (typeof e === 'string') { const tight = e[0] === '~', id = tight ? e.slice(1) : e; return { ids: [id], w: GD.measure(g, tokText(id), tokSize(id, size), 700), tight }; }
        const row = r => r.map(x => ({ id: x.replace('~', ''), tight: x[0] === '~', w: GD.measure(g, tokText(x.replace('~', '')), size, 700) }));
        const top = row(e.frac[0]), bot = row(e.frac[1]), wid = r => r.reduce((a, q, i) => a + q.w + (i && !q.tight ? gap : i ? 1 : 0), 0);
        return { frac: { top, bot, bar: e.bar }, w: Math.max(wid(top), wid(bot)) + size * 0.3, wid };
      });
      const total = items.reduce((a, it, i) => a + it.w + (i ? (it.tight ? 1 : gap) : 0), 0);
      let x = cx - total / 2;
      items.forEach((it, i) => {
        if (i) x += it.tight ? 1 : gap;
        if (it.ids) out[it.ids[0]] = { x: x + it.w / 2, y, size };
        else {
          const f = it.frac, put = (r, yy) => { let xx = x + (it.w - it.wid(r)) / 2; r.forEach((q, j) => { if (j) xx += q.tight ? 1 : gap; out[q.id] = { x: xx + q.w / 2, y: yy, size }; xx += q.w; }); };
          put(f.top, y - size * 0.62); put(f.bot, y + size * 0.62);
          out[f.bar] = { x: x + it.w / 2, y, size, bar: it.w };
        }
        x += it.w;
      });
    };
    const R0 = ROWS[s];
    CARDS.forEach(([c], i) => { if (R0[c]) place(R0[c], cardX(i), CB, 30); });
    if (R0.big) place(R0.big, 380, 296, 64);
    return out;
  }
  function together(g, W, Hh, f) {
    const p = GD.pal(); g.fillStyle = p.stage; g.fillRect(0, 0, W, Hh);
    const s0 = clamp(Math.floor(f), 0, 4), s1 = Math.min(4, s0 + 1), k = ease(clamp(f - s0, 0, 1));
    const L0 = layoutStep(g, s0), L1 = layoutStep(g, s1);
    // the cards: the three V laws dim once their letters have moved out (their own copy stays, faint)
    CARDS.forEach(([c, name, held], i) => {
      const used = c !== 'g', dimA = used ? 1 - 0.55 * clamp(f - 1, 0, 1) : 1, x = cardX(i) - CW / 2;
      g.save(); g.globalAlpha = dimA; rrect(g, x, CY, CW, CHt, 12);
      g.fillStyle = p.dark ? '#10172a' : '#f6f8fb'; g.fill(); g.strokeStyle = p.dark ? '#2a3554' : '#c9d0db'; g.lineWidth = 1.5; g.stroke();
      text(g, name, cardX(i), CY + 26, p.ink, 15, 700);
      text(g, held, cardX(i), CY + CHt - 14, p.dim, 12, 600);
      g.restore();
    });
    if (f > 1) {   // the faint copies left on the cards
      const L1s = layoutStep(g, 1), a = 0.3 * clamp(f - 1, 0, 1);
      Object.keys(L1s).forEach(id => { if (/_(b|c|a)$/.test(id)) drawTok(g, p, id, L1s[id], a); });
    }
    // every token: from its place in this step to its place in the next (or where it merges)
    const ids = new Set(Object.keys(L0).concat(Object.keys(L1)).concat(['R']));
    const mergeAt = (id, s) => { let to = null; MERGE.forEach(([ms, m]) => { if (ms === s && m[id]) to = m[id]; }); return to; };
    ids.forEach(id => {
      let a = L0[id], b = L1[id], a0 = 1, a1 = 1;
      if (a && !b) { const m = mergeAt(id, s1); b = m && L1[m] ? L1[m] : a; a1 = 0; }   // leaving: into its merge, or fading in place
      if (!a && b) { a = id === 'R' ? Object.assign({}, b, { y: b.y - 90 }) : b; a0 = 0; }   // arriving: R drops in from above
      if (!a || !b) return;
      // P leaves the bottom of the fraction on a dip under the line, clear of the = and the V
      const dip = s0 === 3 && id === 'P_b' ? Math.sin(Math.PI * k) * 40 : 0;
      const q = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) + dip, size: lerp(a.size, b.size, k), bar: a.bar != null && b.bar != null ? lerp(a.bar, b.bar, k) : a.bar || b.bar };
      drawTok(g, p, id, q, lerp(a0, a1, k));
    });
    // the ideal gas law named, at the end
    const fin = clamp(f - 3.6, 0, 0.4) / 0.4;
    if (fin > 0) { g.save(); g.globalAlpha = fin; text(g, 'the ideal gas law', 380, 362, p.dim, 16, 700); g.restore(); }
  }
  function drawTok(g, p, id, q, alpha) {
    if (alpha <= 0.01) return;
    g.save(); g.globalAlpha *= alpha;
    if (q.bar != null && /^bar/.test(id)) { g.strokeStyle = p.ink; g.lineWidth = Math.max(1.6, q.size * 0.06); g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x - q.bar / 2, q.y); g.lineTo(q.x + q.bar / 2, q.y); g.stroke(); }
    else { const sz = tokSize(id, q.size); text(g, tokText(id), q.x, q.y + sz * (sz !== q.size ? 0.22 : 0.36), id === 'R' ? p.accent : p.ink, sz, 700); }
    g.restore();
  }

  global.GasLaws = { LAWS, rig, H, AX, AXIS_HIT, nice, together, TOGETHER_H };
})(window);
