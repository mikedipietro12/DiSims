/* KinDraw: the kinetics pictures (Guide 1, guide-1.html). Part 1.1 here (live graphs with the rate hover, the sensor
   bench, the review and rate pictures, the four data sets); Parts 1.2 to 1.4 in kin-draw-2.js.
   Every scene is drawn 520 wide (kin-guide.js scales it to the stage); heights per scene.
   Look (taste, teacher 2026-12-10): flat particles; logger readings drop in one at a time, then the line draws through
   them; hover over, tap or arrow-key to a reading for the average rate from t = 0 and the instantaneous rate there.
   Numbers come from KinChem (kin-chem.js). Glassware after private/design-refs (StDraw.beaker, StDraw.balance). */
(function (global) {
  'use strict';
  const A = global.AbDraw, SD = global.StDraw, KC = global.KinChem;
  const { ball, ring, rrect, hexA, shade, ease, clamp, rnd, circ } = A;
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

  // ---------- colours ----------
  function pal() {
    const p = A.pal();
    p.line = p.dark ? '#cfd8f2' : '#1d2433';
    p.accent = p.dark ? '#8f9bff' : '#4152d9';
    p.grid = p.dark ? 'rgba(207,216,242,0.10)' : 'rgba(29,36,51,0.08)';
    p.flash = '#ffd257';
    p.air = p.dark ? '#0e1630' : '#f4f7fb';
    p.solid = p.dark ? '#d9d4c8' : '#ebe7dc';
    p.solidEdge = p.dark ? '#7d7768' : '#8a8475';
    p.cv = p.dark ? '#b98cff' : '#6a2fb0';
    p.hot = p.dark ? '#ff8a6a' : '#d9480f';
    p.cat = p.dark ? '#3fd6bd' : '#0b8a78';
    p.acidL = p.dark ? '#5d86c9' : '#bcdcf2';      // a clear solution in a beaker
    p.metal = p.dark ? '#aab3c2' : '#9aa3b2';
    p.panel = p.dark ? '#141c30' : '#eef2f7';
    return p;
  }
  const bg = (g, W, H, p) => { g.fillStyle = p.stage; g.fillRect(0, 0, W, H); };
  const COL = { H: '#f4f6f8', I: '#8a4fc8', O: '#e8503a', Br: '#a2402a', N: '#4a6fd8', C: '#3a3f47', Cl: '#5cc46a', H3O: A.C.acid };

  // ---------- text: Unicode subscripts and superscripts drawn as smaller digits ----------
  const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻', SUPN = '0123456789+−';
  function runs(s) {
    const out = [];
    [...s].forEach(c => {
      const d = SUBS.indexOf(c), e = SUPS.indexOf(c), k = d >= 0 ? 'sub' : e >= 0 ? 'sup' : '';
      const ch = d >= 0 ? String(d) : e >= 0 ? SUPN[e] : c, l = out[out.length - 1];
      if (l && l.k === k) l.s += ch; else out.push({ s: ch, k });
    });
    return out;
  }
  function measure(g, s, size, w) {
    g.save(); let W = 0;
    runs(s).forEach(q => { g.font = (w || 700) + ' ' + (q.k ? size * 0.66 : size) + 'px ' + A.FONT; W += g.measureText(q.s).width; });
    g.restore(); return W;
  }
  function text(g, s, x, y, col, size, weight, align, base) {
    s = String(s);
    const w = measure(g, s, size, weight || 700); let cx = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    g.save(); g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = base || 'alphabetic';
    runs(s).forEach(q => {
      g.font = (weight || 700) + ' ' + (q.k ? size * 0.66 : size) + 'px ' + A.FONT;
      g.fillText(q.s, cx, q.k === 'sub' ? y + size * 0.2 : q.k === 'sup' ? y - size * 0.38 : y); cx += g.measureText(q.s).width;
    });
    g.restore(); return w;
  }
  // text with a plate behind it, so it reads over a picture
  function label(g, p, s, x, y, col, size, align) {
    const w = measure(g, s, size, 700), x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    g.save(); g.fillStyle = hexA(p.stage === '#ffffff' ? '#ffffff' : '#0b1020', 0.85); rrect(g, x0 - 4, y - size * 0.95, w + 8, size * 1.35, 4); g.fill(); g.restore();
    text(g, s, x, y, col, size, 700, align);
  }

  // ---------- particles (flat: the house look) ----------
  function sphere(g, p, x, y, r, col, lab, labCol) {
    g.save();
    if (p.dark) {
      g.shadowColor = col; g.shadowBlur = 8;
      const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, 0, x, y, r);
      gr.addColorStop(0, shade(col, 0.5)); gr.addColorStop(0.7, col); gr.addColorStop(1, shade(col, -0.25));
      g.fillStyle = gr; circ(g, x, y, r);
    } else { ball(g, x, y, r, col, false); ring(g, x, y, r, p.ink, 1.2); }
    g.restore();
    if (lab) text(g, lab, x, y + 0.5, labCol || '#1d2433', Math.max(7, Math.round(r * 0.8)), 700, 'center', 'middle');
  }
  // small molecules as joined spheres, along angle ang. at: atoms; r: radii; d: spacing (× k)
  const MOL = {
    H2: { at: ['H', 'H'], r: [6, 6], d: 9 },
    I2: { at: ['I', 'I'], r: [10, 10], d: 15 },
    HI: { at: ['H', 'I'], r: [6, 10], d: 12 },
    HBr: { at: ['H', 'Br'], r: [6, 9.5], d: 11 },
    O2: { at: ['O', 'O'], r: [7, 7], d: 10 },
    H2O2: { at: ['H', 'O', 'O', 'H'], r: [4.5, 6.5, 6.5, 4.5], d: 7.5 },
    H2O: { at: ['H', 'O', 'H'], r: [4.5, 6.5, 4.5], d: 6.5, bent: true },
    CO2: { at: ['O', 'C', 'O'], r: [6, 6.5, 6], d: 11 }
  };
  function molecule(g, p, x, y, kind, ang, k) {
    const m = MOL[kind], s = k || 1, c = Math.cos(ang || 0), sn = Math.sin(ang || 0), n = m.at.length;
    let pts = m.at.map((el, i) => {
      const o = (i - (n - 1) / 2) * m.d * s, lift = m.bent && i !== 1 ? 4 * s : 0;
      return { el, x: x + c * o - sn * lift, y: y + sn * o + c * lift, r: m.r[i] * s };
    });
    if (n === 2 && m.at[0] !== m.at[1]) pts = pts.slice().sort((a, b) => b.r - a.r);   // the bigger atom behind
    pts.forEach(q => sphere(g, p, q.x, q.y, q.r, COL[q.el]));
  }
  // an effective collision: a yellow burst
  function flashAt(g, x, y, a, r) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.strokeStyle = '#ffd257'; g.lineWidth = 2.4; g.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 + 0.2, r1 = r * 0.55, r2 = r * (1.05 + (1 - a) * 0.5); g.beginPath(); g.moveTo(x + Math.cos(q) * r1, y + Math.sin(q) * r1); g.lineTo(x + Math.cos(q) * r2, y + Math.sin(q) * r2); g.stroke(); }
    g.fillStyle = hexA('#ffe9a8', 0.6); circ(g, x, y, r * 0.42); g.restore();
  }
  // a plain hit (not effective): a faint ring
  function tapAt(g, p, x, y, a, r) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a * 0.7; g.strokeStyle = p.dim; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r * (1 + (1 - a) * 0.6), 0, Math.PI * 2); g.stroke(); g.restore();
  }

  // ---------- bubbles rising from a band at the bottom, `rate` per second, deterministic in t ----------
  // keep(born) (0 to 1): the share of bubbles kept, so the fizzing can slow as the reaction slows
  function bubbles(g, p, t, o) {
    const life = (o.yBot - o.ySurf) / o.speed, i0 = Math.max(0, Math.floor((t - life * 1.3) * o.rate)), i1 = Math.floor(t * o.rate);
    g.save(); g.strokeStyle = p.dark ? 'rgba(220,235,255,0.75)' : 'rgba(29,36,51,0.55)'; g.lineWidth = 1.1;
    g.fillStyle = p.dark ? 'rgba(220,235,255,0.12)' : 'rgba(255,255,255,0.7)';
    for (let i = i0; i <= i1; i++) {
      const born = i / o.rate; if (born < (o.from || 0)) continue;
      if (o.keep && rnd(i, o.seed + 3) > o.keep(born)) continue;
      const age = t - born; if (age < 0) continue;
      const y = o.yBot - age * o.speed * (0.8 + rnd(i, o.seed) * 0.4); if (y < o.ySurf + 3) continue;
      const x = lerp(o.x0, o.x1, rnd(i, o.seed + 1)) + Math.sin(age * 5 + i) * 1.5, r = (o.size || 1) * (1.6 + rnd(i, o.seed + 2) * 1.9);
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.restore();
  }

  // ---------- small lab pieces ----------
  // CaCO₃ chips: rough white lumps (k: how much is left, 0 to 1)
  function chips(g, p, cx, by, n, k, seed, size) {
    g.save(); g.fillStyle = p.solid; g.strokeStyle = p.solidEdge; g.lineWidth = 1;
    for (let i = 0; i < n; i++) {
      const r = (size || 7.5) * (0.75 + rnd(i, seed) * 0.4) * Math.sqrt(Math.max(0, k)); if (r < 0.6) continue;
      const x = cx + (rnd(i, seed + 1) - 0.5) * n * 9, y = by - r * 0.6 - rnd(i, seed + 2) * 3;
      g.beginPath(); for (let a = 0; a < 7; a++) { const q = a / 7 * Math.PI * 2, rr = r * (0.8 + rnd(i, a + seed) * 0.35); a ? g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr * 0.75) : g.moveTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr * 0.75); }
      g.closePath(); g.fill(); g.stroke();
    }
    g.restore();
  }
  // a coiled strip of Mg ribbon lying on the bottom; k: how much is left
  function ribbon(g, p, cx, by, len, k) {
    const L = len * clamp(k, 0, 1); if (L < 1) return;
    g.save(); g.strokeStyle = p.dark ? '#c9d0dc' : '#8d96a5'; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath();
    for (let s = 0; s <= L; s += 1) { const x = cx - len / 2 + s, y = by - 4 - Math.sin(s / 7) * 2.5; s ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1; g.stroke(); g.restore();
  }
  // a hand-held data interface: a body, a pale display with the reading, the unit under it
  function meter(g, p, x, y, w, h, val, unit) {
    g.save(); g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.1)'; rrect(g, x + 3, y + 4, w, h, 10); g.fill();
    rrect(g, x, y, w, h, 10); g.fillStyle = p.dark ? '#2a3550' : '#3a4560'; g.fill();
    rrect(g, x + 7, y + 7, w - 14, h - 22, 5); g.fillStyle = p.dark ? '#a9d6e6' : '#d6eef6'; g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 12, y + h - 20); g.lineTo(x + 24, y + 10); g.stroke();
    g.restore();
    text(g, val, x + w - 12, y + (h - 22) / 2 + 13, '#12293a', 15, 700, 'right');
    text(g, unit, x + w / 2, y + h - 5, '#e8ecf6', 9.5, 600, 'center');
  }
  function cable(g, p, x1, y1, x2, y2) {
    g.save(); g.strokeStyle = p.dark ? '#5b6a8f' : '#2b2f38'; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.bezierCurveTo(x1, y1 - 30, x2 - 30, y2, x2, y2); g.stroke(); g.restore();
  }
  // probes, standing in a beaker: tip at (x, y1), top at y0
  function probe(g, p, kind, x, y0, y1) {
    g.save();
    if (kind === 'ph') {   // glass body, a bulb at the tip, a dark cap
      rrect(g, x - 6, y0 + 16, 12, y1 - y0 - 24, 5); g.fillStyle = p.dark ? 'rgba(150,185,235,0.18)' : 'rgba(170,198,228,0.45)'; g.fill();
      g.strokeStyle = p.line; g.lineWidth = 1.4; g.stroke();
      g.beginPath(); g.arc(x, y1 - 7, 7, 0, Math.PI * 2); g.fillStyle = p.dark ? 'rgba(150,185,235,0.25)' : 'rgba(170,198,228,0.6)'; g.fill(); g.stroke();
      rrect(g, x - 7, y0, 14, 20, 3); g.fillStyle = '#2b2f38'; g.fill();
    } else if (kind === 'cond') {   // a dark body with a slot at the tip
      rrect(g, x - 8, y0, 16, y1 - y0, 4); g.fillStyle = '#2b2f38'; g.fill();
      g.fillStyle = p.dark ? '#101c34' : '#dfe8f2'; g.fillRect(x - 3, y1 - 22, 6, 18);
      g.fillStyle = '#c9a227'; g.fillRect(x - 6, y1 - 20, 2, 14); g.fillRect(x + 4, y1 - 20, 2, 14);
    } else {   // temperature: a steel rod with a dark handle
      g.fillStyle = p.dark ? '#c9d0dc' : '#aab3c2'; rrect(g, x - 2.5, y0 + 26, 5, y1 - y0 - 26, 2.5); g.fill();
      g.strokeStyle = p.dark ? '#7d8799' : '#6b7383'; g.lineWidth = 1; g.stroke();
      rrect(g, x - 6, y0, 12, 30, 4); g.fillStyle = '#2b2f38'; g.fill();
    }
    g.restore();
  }

  // ---------- a graph with titled axes ----------
  // ax: { x0, x1, y0, y1, xt, yt, yf, xl, yl, ylOff, noY }  noY: no numbers on the y axis (the drawing: shape only)
  function axes(g, p, b, ax, size) {
    const fs = size || 1;
    const X = v => b.x + (v - ax.x0) / (ax.x1 - ax.x0) * b.w, Y = v => b.y + b.h - (v - ax.y0) / (ax.y1 - ax.y0) * b.h;
    g.save(); g.strokeStyle = p.grid; g.lineWidth = 1;
    if (!ax.noY) ax.yt.forEach(v => { g.beginPath(); g.moveTo(b.x, Y(v)); g.lineTo(b.x + b.w, Y(v)); g.stroke(); });
    g.strokeStyle = p.line; g.lineWidth = 1.6; g.beginPath(); g.moveTo(b.x, b.y - 4); g.lineTo(b.x, b.y + b.h); g.lineTo(b.x + b.w + 4, b.y + b.h); g.stroke();
    g.restore();
    ax.xt.forEach(v => { text(g, ax.xf ? ax.xf(v) : String(v), X(v), b.y + b.h + 13 * fs, p.dim, 10 * fs, 500, 'center'); });
    if (!ax.noY) ax.yt.forEach(v => { text(g, ax.yf ? ax.yf(v) : String(v), b.x - 5, Y(v) + 3.5 * fs, p.dim, 10 * fs, 500, 'right'); });
    text(g, ax.xl, b.x + b.w / 2, b.y + b.h + 28 * fs, p.ink, 11.5 * fs, 600, 'center');
    g.save(); g.translate(b.x - (ax.ylOff || 40) * fs, b.y + b.h / 2); g.rotate(-Math.PI / 2); text(g, ax.yl, 0, 0, p.ink, 11.5 * fs, 600, 'center'); g.restore();
    return { X, Y };
  }
  // a series of readings: points at ts (those up to tNow), and the line through them drawn to lineK of the way
  function series(g, p, f, ts, tNow, M, col, lineK, r) {
    g.save();
    if (lineK > 0) {
      const tEnd = ts[ts.length - 1] * lineK;
      g.strokeStyle = hexA(col, 0.8); g.lineWidth = 2.2; g.lineJoin = 'round'; g.beginPath();
      const n = 140; for (let i = 0; i <= n; i++) { const t = ts[0] + (tEnd - ts[0]) * i / n; i ? g.lineTo(M.X(t), M.Y(f(t))) : g.moveTo(M.X(t), M.Y(f(t))); }
      g.stroke();
    }
    g.fillStyle = col;
    const rr = r == null ? 3.1 : r;
    if (rr > 0) ts.forEach(t => { if (t <= tNow + 1e-6) circ(g, M.X(t), M.Y(f(t)), rr); });
    g.restore();
  }
  const timesOf = (every, span) => { const out = []; for (let t = 0; t <= span + 1e-6; t += every) out.push(Math.round(t * 1000) / 1000); return out; };

  // average vs instantaneous rate at the picked reading: a dashed line from t = 0 (average rate up to it) and the
  // tangent there (instantaneous rate). Readout above the graph, right-aligned to it; also sent to a live region.
  function rateOverlay(g, p, it, S, M, b, unit, tSpan, fs) {
    const th = it.hover; if (th == null) return;
    const f = S.f, df = S.df, k = fs || 1;
    g.save(); g.beginPath(); g.rect(b.x, b.y - 6, b.w + 6, b.h + 6); g.clip();
    if (th > S.ts[0]) {
      g.strokeStyle = p.hot; g.lineWidth = 1.8; g.setLineDash([6, 4]);
      g.beginPath(); g.moveTo(M.X(S.ts[0]), M.Y(f(S.ts[0]))); g.lineTo(M.X(th), M.Y(f(th))); g.stroke(); g.setLineDash([]);
    }
    const d = tSpan * 0.2, m = df(th);
    g.strokeStyle = p.cat; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(M.X(th - d), M.Y(f(th) - m * d)); g.lineTo(M.X(th + d), M.Y(f(th) + m * d)); g.stroke();
    g.restore();
    ring(g, M.X(th), M.Y(f(th)), 6.5, p.ink, 2);
    const avg = th > S.ts[0] ? (f(th) - f(S.ts[0])) / (th - S.ts[0]) : null;
    const tt = v => String(+v.toFixed(2)) + ' s';
    const l1 = avg == null ? 'average rate: needs two readings' : 'average rate, ' + tt(S.ts[0]) .replace(' s', '') + ' to ' + tt(th) + ': ' + KC.sig(avg) + ' ' + unit;
    const l2 = 'instantaneous rate at ' + tt(th) + ': ' + KC.sig(m) + ' ' + unit;
    text(g, l1, b.x + b.w, b.y - 30 * k, avg == null ? p.dim : p.hot, 12 * k, 700, 'right');
    text(g, l2, b.x + b.w, b.y - 13 * k, p.cat, 12 * k, 700, 'right');
    const say = (S.lab ? S.lab + ': ' : '') + l1 + '. ' + l2 + '.';
    if (it.live && it.live.dataset.said !== say) { it.live.dataset.said = say; it.live.textContent = say; }
  }
  function hint(g, p, b, a, fs) { if (a > 0) { g.save(); g.globalAlpha = a; text(g, 'hover over or tap a reading', b.x + b.w, b.y - 14 * (fs || 1), p.dim, 11 * (fs || 1), 600, 'right'); g.restore(); } }

  // a live graph: G = { b, ax, f, df, ts, col, unit, span }; s: the reaction time reached (readings up to it);
  // it: the hover state (it.hover, it.live); o: { lineK, hintA, fs }. Leaves it.gi for picking.
  function plot(g, p, G, s, it, o) {
    o = o || {};
    const M = axes(g, p, G.b, G.ax, o.fs);
    series(g, p, G.f, G.ts, s, M, G.col, o.lineK || 0, 3.1 * (o.fs || 1));
    const vis = G.ts.filter(t => t <= s + 1e-6);
    it.gi = { b: G.b, series: [{ M, ts: vis, f: G.f, S: G }] };
    if (it.hover != null && vis.indexOf(it.hover) < 0) it.hover = null;
    rateOverlay(g, p, it, G, M, G.b, G.unit, G.span, o.fs);
    if (it.hover == null) hint(g, p, G.b, o.hintA || 0, o.fs);
    return M;
  }
  // the reading nearest a point (picture units), or null: { si, t }
  function pick(gi, x, y) {
    if (!gi) return null;
    const b = gi.b;
    if (x < b.x - 14 || x > b.x + b.w + 14 || y < b.y - 14 || y > b.y + b.h + 14) return null;
    let best = null, bd = Infinity;
    gi.series.forEach((S, si) => S.ts.forEach(t => {
      const dx = S.M.X(t) - x, dy = S.M.Y(S.f(t)) - y, d = gi.series.length > 1 ? Math.hypot(dx, dy) : Math.abs(dx);
      if (d < bd) { bd = d; best = { si, t }; }
    }));
    return best && (gi.series.length === 1 || bd < 40) ? best : null;
  }

  // ---------- Part 1.1: the [H₂] readings ----------
  const H2G = {
    b: { x: 72, y: 62, w: 412, h: 206 }, f: KC.H2.f, df: KC.H2.df, ts: KC.H2.ts, span: 600, unit: 'mol/L·s', lab: '[H₂]',
    ax: { x0: 0, x1: 600, y0: 0, y1: 2.5, xt: [0, 100, 200, 300, 400, 500, 600], yt: [0, 0.5, 1.0, 1.5, 2.0, 2.5], yf: v => v.toFixed(1), xl: 'Time (s)', yl: '[H₂] (mol/L)', ylOff: 40 }
  };
  // u: seconds since the run started (null: not started). full: every reading and the line at once.
  function h2Scene(g, W, H, u, it, full) {
    const p = pal(); bg(g, W, H, p); H2G.col = p.accent;
    if (full) { plot(g, p, H2G, 600, it, { lineK: 1, hintA: 1 }); return; }
    const v = u == null ? 0 : u, s = seg(v, 0.5, 7.5) * 600;
    plot(g, p, H2G, s, it, { lineK: ease(seg(v, 7.6, 8.8)), hintA: seg(v, 8.8, 9.4) });
  }
  // the same readings step by step, on a wide slide (Graphing reactions, first tab): n = the step reached, u = seconds
  // since it was reached. 0: the empty axes; 1: the readings drop in one at a time; 2: the line draws through them;
  // 3: the balanced equation comes in under the graph, H₂ marked as the reactant we measured.
  const H2_RXN = [['H₂(g)', 'm'], ['    +   ', ''], ['I₂(g)', 'r'], ['    →    ', ''], ['2 HI(g)', 'p']];
  // o.still: no hover (no rates readout, no "hover over or tap a reading")
  function h2Steps(g, W, H, n, u, it, o) {
    const still = !!(o && o.still);
    const p = pal(); bg(g, W, H, p);
    const G = Object.assign({}, H2G, { b: { x: 72, y: 54, w: W - 72 - 34, h: 220 }, col: p.accent });
    H2G.wide = G;   // dev: dev/guide-test.js picks a reading on it
    const s = n <= 0 ? -1 : n === 1 ? seg(u, 0.2, 4.4) * 600 : 600;
    plot(g, p, G, s, it, { lineK: n < 2 ? 0 : n === 2 ? ease(seg(u, 0, 1.3)) : 1, hintA: still || n < 2 ? 0 : n === 2 ? seg(u, 1.3, 1.9) : 1 });
    if (n < 3) return;
    // the equation: H₂ boxed in the graph's colour; reactants and product named under each side
    const e = ease(seg(u, 0, 0.8)), size = 26, y = H - 50;
    const parts = H2_RXN.map(([s, k]) => ({ s, k, w: measure(g, s, size, 700) })), tot = parts.reduce((a, q) => a + q.w, 0);
    let x = W / 2 - tot / 2;
    parts.forEach(q => { q.x = x; x += q.w; });
    g.save(); g.globalAlpha = e;
    const m = parts[0], r = parts[2], pr = parts[4];
    g.fillStyle = hexA(p.accent, 0.16); rrect(g, m.x - 8, y - size * 0.95, m.w + 16, size * 1.45, 7); g.fill();
    g.strokeStyle = p.accent; g.lineWidth = 2.2; g.stroke();
    parts.forEach(q => text(g, q.s, q.x, y, q.k === 'm' ? p.accent : p.ink, size, 700, 'left'));
    const under = (x0, x1, lab, col) => {
      const yb = y + 14; g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x0, yb); g.lineTo(x0, yb + 5); g.lineTo(x1, yb + 5); g.lineTo(x1, yb); g.stroke();
      text(g, lab, (x0 + x1) / 2, yb + 23, col, 14, 700, 'center');
    };
    under(m.x - 6, r.x + r.w, 'reactants: used up', p.accent);
    under(pr.x, pr.x + pr.w, 'product: made', p.dim);
    g.restore();
  }
  // the [HI] graph the students draw on: strokes (picture units); reveal (0 to 1) draws the real curve over them
  // [HI] from H₂(g) + I₂(g) → 2 HI(g), the equation the readings tab ends on: 2 mol HI for each mol H₂ used
  const PRODUCT = t => 2 * (KC.H2.f(0) - KC.H2.f(t));
  function drawScene(g, W, H, strokes, reveal) {
    const p = pal(); bg(g, W, H, p);
    const b = H2G.b, ax = { x0: 0, x1: 600, y0: 0, y1: 5, xt: [0, 100, 200, 300, 400, 500, 600], yt: [0, 1, 2, 3, 4, 5], yf: v => v.toFixed(1), xl: 'Time (s)', yl: '[HI] (mol/L)', ylOff: 40 };
    const M = axes(g, p, b, ax);
    g.save(); g.strokeStyle = p.accent; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round';
    strokes.forEach(s => { if (s.length < 2) return; g.beginPath(); s.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); });
    g.restore();
    if (reveal > 0) {
      g.save(); g.strokeStyle = p.hot; g.lineWidth = 3.2; g.lineJoin = 'round'; g.beginPath();
      const n = 140, tEnd = 600 * reveal; for (let i = 0; i <= n; i++) { const t = tEnd * i / n, y = M.Y(PRODUCT(t)); i ? g.lineTo(M.X(t), y) : g.moveTo(M.X(t), y); }
      g.stroke(); g.restore();
      if (reveal >= 1) text(g, 'the real curve', M.X(600), M.Y(PRODUCT(600)) - 12, p.hot, 12, 700, 'right');
    }
    if (!strokes.length && reveal <= 0) text(g, 'draw here', b.x + b.w / 2, b.y + b.h / 2, hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.35), 16, 600, 'center');
    return { b, M };
  }

  // ---------- Part 1.1: the sensor bench ----------
  // a sealed plastic bottle with depth: a tinted body shaded darker at its edges, rib lines that curve round it, one
  // shine streak, petal feet. inside(): what is in it, drawn clipped to the bottle. The sensor fills the neck.
  const BOTTLE_NECK = 17;
  function bottlePath(g, cx, hw, top, bot) {
    const nw = BOTTLE_NECK, x0 = cx - hw, x1 = cx + hw;
    g.beginPath(); g.moveTo(cx - nw, top - 32); g.lineTo(cx - nw, top - 4);
    g.bezierCurveTo(cx - nw, top + 16, x0, top + 16, x0, top + 54);
    g.lineTo(x0, bot - 22); g.bezierCurveTo(x0, bot - 8, x0 + 6, bot, x0 + 18, bot); g.lineTo(x0 + 30, bot);
    g.quadraticCurveTo((x0 + 30 + cx - 12) / 2, bot - 9, cx - 12, bot); g.lineTo(cx + 12, bot);
    g.quadraticCurveTo((cx + 12 + x1 - 30) / 2, bot - 9, x1 - 30, bot); g.lineTo(x1 - 18, bot);
    g.bezierCurveTo(x1 - 6, bot, x1, bot - 8, x1, bot - 22); g.lineTo(x1, top + 54);
    g.bezierCurveTo(x1, top + 16, cx + nw, top + 16, cx + nw, top - 4); g.lineTo(cx + nw, top - 32); g.closePath();
  }
  function bottle(g, p, cx, hw, top, bot, inside) {
    const nw = BOTTLE_NECK, x0 = cx - hw, x1 = cx + hw, tint = p.dark ? '150,185,235' : '120,160,205';
    g.save();
    g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.12)'; g.beginPath(); g.ellipse(cx + 5, bot + 2, hw + 6, 6, 0, 0, Math.PI * 2); g.fill();
    // the body: clear plastic, darker at the edges where we look through more of it
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, 'rgba(' + tint + ',0.30)'); gr.addColorStop(0.22, 'rgba(' + tint + ',0.07)'); gr.addColorStop(0.62, 'rgba(' + tint + ',0.10)'); gr.addColorStop(1, 'rgba(' + tint + ',0.36)');
    bottlePath(g, cx, hw, top, bot); g.fillStyle = gr; g.fill();
    g.save(); bottlePath(g, cx, hw, top, bot); g.clip(); inside(); 
    // ribs round the body, the front half of each showing
    g.strokeStyle = p.dark ? 'rgba(200,220,255,0.22)' : 'rgba(29,36,51,0.16)'; g.lineWidth = 1.4;
    [top + 66, top + 74, bot - 52].forEach(y => { g.beginPath(); g.ellipse(cx, y, hw, 4.5, 0, 0, Math.PI); g.stroke(); });
    // the base, seen from a little above: the back of the bottom edge
    g.beginPath(); g.ellipse(cx, bot - 6, hw - 8, 5, 0, Math.PI, Math.PI * 2); g.stroke();
    // shine: one long streak down the left of the body and round the shoulder, a thin one on the right
    g.strokeStyle = 'rgba(255,255,255,' + (p.dark ? 0.28 : 0.75) + ')'; g.lineCap = 'round';
    g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + 13, top + 62); g.lineTo(x0 + 13, bot - 34); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(cx - nw - 6, top + 14); g.quadraticCurveTo(x0 + 16, top + 20, x0 + 13, top + 48); g.stroke();
    g.lineWidth = 2; g.beginPath(); g.moveTo(x1 - 10, top + 64); g.lineTo(x1 - 10, bot - 40); g.stroke();
    g.restore();
    g.strokeStyle = p.line; g.lineWidth = 2.2; g.lineJoin = 'round'; bottlePath(g, cx, hw, top, bot); g.stroke();
    // the neck ring and the thread
    g.fillStyle = p.dark ? '#8a9ab8' : '#d5dde8'; rrect(g, cx - nw - 5, top - 12, 2 * nw + 10, 5, 2); g.fill(); g.lineWidth = 1.4; g.stroke();
    g.restore();
  }
  // liquid in the bottle: shaded like the body, with its surface a lighter ellipse
  function liquid(g, p, cx, hw, surf, bot, col) {
    const gr = g.createLinearGradient(cx - hw, 0, cx + hw, 0);
    gr.addColorStop(0, hexA(shade(col, -0.25), 0.8)); gr.addColorStop(0.3, hexA(col, 0.6)); gr.addColorStop(0.7, hexA(col, 0.6)); gr.addColorStop(1, hexA(shade(col, -0.3), 0.8));
    g.fillStyle = gr; g.fillRect(cx - hw, surf, 2 * hw, bot - surf);
    g.fillStyle = hexA(shade(col, 0.35), 0.75); g.beginPath(); g.ellipse(cx, surf, hw, 5, 0, 0, Math.PI * 2); g.fill();
  }
  // an Alka-Seltzer-style tablet seen a little from above: a thick white disc with a score line and fine speckle
  // (quarter: the quarter tablet the CO₂ lab uses, its corner toward us). No lettering on it.
  function tablet(g, cx, cy, r, o) {
    if (r < 1.2) return;
    const q = o && o.quarter, ry = r * (q ? 0.5 : 0.34), t = Math.max(2, r * (q ? 0.2 : 0.24));
    const face = y => { g.beginPath(); if (q) { g.moveTo(cx, y + ry * 0.55); g.ellipse(cx, y + ry * 0.55, r, ry, 0, -Math.PI * 0.75, -Math.PI * 0.25); g.closePath(); } else g.ellipse(cx, y, r, ry, 0, 0, Math.PI * 2); };
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.18)'; face(cy + t + 1.5); g.fill();
    for (let i = t; i > 0; i -= 0.75) { g.fillStyle = i > t * 0.5 ? '#cfccbf' : '#dedbd0'; face(cy + i); g.fill(); }
    g.fillStyle = '#f8f7f1'; face(cy); g.fill();
    g.strokeStyle = '#a9a699'; g.lineWidth = 1; face(cy); g.stroke();
    g.save(); face(cy); g.clip();
    for (let i = 0; i < Math.round(r * 1.2); i++) { g.fillStyle = 'rgba(150,146,130,0.45)'; circ(g, cx + (rnd(i, 31) - 0.5) * 2 * r, cy + (rnd(i, 32) - 0.5) * 2 * ry + (q ? ry * 0.3 : 0), 0.6); }
    g.strokeStyle = '#c4c1b3'; g.lineWidth = 1.3;
    if (q) { g.beginPath(); g.moveTo(cx, cy + ry * 0.55); g.lineTo(cx, cy - ry * 0.45); g.stroke(); }   // what is left of the score line
    else { g.beginPath(); g.moveTo(cx - r * 0.92, cy); g.lineTo(cx + r * 0.92, cy); g.stroke(); }
    g.restore(); g.restore();
  }
  // a colorimeter: a light, the beam through a cuvette of the solution (col, colA: how deep its colour is) to the detector,
  // dimmer after it as the absorbance Av rises; the reading on a pale display, the wavelength under it
  function colorimeter(g, p, x0, y0, w, h, Av, reading, col, colA, beam, nm) {
    g.save(); g.fillStyle = p.dark ? 'rgba(0,0,0,0.4)' : 'rgba(29,36,51,0.1)'; g.beginPath(); g.ellipse(x0 + w / 2 + 4, y0 + h + 3, w * 0.52, 5, 0, 0, Math.PI * 2); g.fill();
    rrect(g, x0, y0, w, h, 14); g.fillStyle = p.dark ? '#1c2742' : '#e6ebf2'; g.fill(); g.strokeStyle = p.line; g.lineWidth = 2; g.stroke();
    rrect(g, x0 + 14, y0 + 18, w - 28, 52, 8); g.fillStyle = p.dark ? '#070b16' : '#2a3142'; g.fill(); g.restore();
    const cy = y0 + 44, cux = x0 + w / 2 - 13, cuw = 26, after = Math.pow(10, -Av);
    g.save(); g.fillStyle = beam; g.shadowColor = beam; g.shadowBlur = 12; circ(g, x0 + 30, cy, 6); g.restore();
    g.save(); g.fillStyle = hexA(beam, 0.75); g.fillRect(x0 + 36, cy - 4, cux - x0 - 36, 8);
    g.fillStyle = hexA(beam, 0.75 * after + 0.04); g.fillRect(cux + cuw, cy - 4, x0 + w - 40 - cux - cuw, 8); g.restore();
    g.save(); g.fillStyle = p.dark ? '#5b6a8f' : '#8d97aa'; rrect(g, x0 + w - 40, cy - 12, 12, 24, 3); g.fill(); g.restore();
    const ct = y0 - 52, cb = y0 + 66;
    g.save(); rrect(g, cux, ct, cuw, cb - ct, 3); g.fillStyle = p.dark ? 'rgba(150,185,235,0.08)' : 'rgba(170,198,228,0.18)'; g.fill();
    g.fillStyle = hexA(col, 0.08 + 0.78 * colA); g.fillRect(cux + 3, ct + 14, cuw - 6, cb - ct - 17);
    g.strokeStyle = p.line; g.lineWidth = 1.6; rrect(g, cux, ct, cuw, cb - ct, 3); g.stroke(); g.restore();
    g.save(); g.fillStyle = p.dark ? '#1c2742' : '#e6ebf2'; g.fillRect(cux - 4, y0 - 1, cuw + 8, 4); g.restore();
    g.save(); rrect(g, x0 + 40, y0 + 82, w - 80, 34, 6); g.fillStyle = p.dark ? '#a9d6e6' : '#d6eef6'; g.fill(); g.restore();
    text(g, 'A', x0 + 52, y0 + 104, '#12293a', 13, 700, 'left'); text(g, reading, x0 + w - 50, y0 + 104, '#12293a', 15, 700, 'right');
    text(g, nm, x0 + w / 2, y0 + h + 20, p.dim, 11, 600, 'center');
  }
  const N0 = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ');
  const READ = { ph: v => v.toFixed(2), co2: v => N0(Math.round(v / 10) * 10), o2: v => v.toFixed(1), cond: v => N0(Math.round(v / 10) * 10), mass: v => v.toFixed(2), color: v => v.toFixed(3), temp: v => v.toFixed(1) };
  const UNIT = { ph: 'pH', co2: 'CO₂ (ppm)', o2: 'O₂ (%)', cond: 'µS/cm', mass: 'g', color: 'A', temp: '°C' };
  const FIZZ = { ph: 0.008, co2: 0.020, o2: 0.010, cond: 0.010, mass: 0.012, color: 0, temp: 0.015 };
  const GB = { x: 318, y: 66, w: 182, h: 204 };
  const sensorGraph = S => ({ b: GB, f: S.f, df: S.df, ts: timesOf(S.every, S.span), span: S.span, unit: S.rate, lab: S.name,
    ax: { x0: 0, x1: S.span, y0: S.y[0], y1: S.y[1], xt: [0, S.span / 2, S.span], yt: S.yt, yf: S.key === 'co2' || S.key === 'cond' ? (v => v ? N0(v) : '0') : S.yf, xl: 'Time (s)', yl: S.yl, ylOff: S.key === 'co2' || S.key === 'cond' ? 46 : 36 } });
  // u: seconds since Start (null: not started). The run lasts 12 s for the whole span, then the line draws in.
  function sensorScene(g, W, H, key, u, it) {
    const p = pal(); bg(g, W, H, p);
    const S = KC.sensor(key), v = u == null ? 0 : u, s = seg(v, 0.6, 12.6) * S.span, running = u != null && v < 12.6;
    const k = FIZZ[key], fizz = born => { const sb = seg(born, 0.6, 12.6) * S.span; return born < 12.6 ? Math.exp(-k * sb) : 0; };
    const val = S.f(s);
    const bub = (x0, x1, yBot, ySurf, rate) => { if (u != null) bubbles(g, p, v, { x0, x1, yBot, ySurf, speed: 38, rate, seed: 3, from: 0.6, keep: fizz }); };
    if (key === 'ph' || key === 'cond' || key === 'temp') {
      const bx = 34, bt = 150, bw = 134, bh = 130, surf = bt + 34;
      SD.beaker(g, p, bx, bt, bw, bh, surf, { col: p.acidL, a: 0.55 }, { ticks: false, inside: () => {
        if (key === 'ph') chips(g, p, bx + 52, bt + bh - 8, 6, 1, 4);
        else ribbon(g, p, bx + 58, bt + bh - 8, 70, key === 'temp' ? 1 - (1 - Math.exp(-0.015 * s)) : 1);
        bub(bx + 16, bx + 100, bt + bh - 12, surf, 22);
        if (key === 'temp' && s > 0) { g.save(); g.globalAlpha = clamp((val - 21) / 23, 0, 1) * 0.25; g.fillStyle = p.hot; g.fillRect(bx, surf, bw, bh); g.restore(); }
      } });
      const px = bx + bw - 26;
      probe(g, p, key, px, 64, bt + bh - 16);
      cable(g, p, px, 64, 176, 64);
      meter(g, p, 176, 40, 96, 66, READ[key](val), UNIT[key]);
    } else if (key === 'co2' || key === 'o2') {
      // a sealed plastic bottle (a pop bottle: neck, ring, rounded shoulder, ribbed body, petal feet); the sensor in its neck
      const cx = 106, hw = 62, top = 112, bot = 290;
      bottle(g, p, cx, hw, top, bot, () => {
        if (key === 'co2') {   // water, and a quarter tablet getting smaller as it fizzes
          const surf = bot - 62;
          liquid(g, p, cx, hw, surf, bot, p.acidL);
          const left = Math.exp(-0.020 * s);
          tablet(g, cx, bot - 22, 34 * Math.sqrt(left), { quarter: true });
          bub(cx - 30, cx + 30, bot - 14, surf, 30);
        } else {               // bleach, pale yellow-green; the cobalt catalyst makes fine black specks; O₂ bubbles
          const surf = bot - 70;
          liquid(g, p, cx, hw, surf, bot, p.dark ? '#7f8f5a' : '#e6edbf');
          for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(30,30,34,0.8)'; circ(g, cx + (rnd(i, 51) - 0.5) * (2 * hw - 18), surf + 10 + rnd(i, 52) * (bot - surf - 18), 0.9 + rnd(i, 53) * 0.8); }
          bub(cx - hw + 12, cx + hw - 12, bot - 8, surf, 26);
        }
      });
      // the sensor in the neck
      const nw = BOTTLE_NECK;
      g.save(); rrect(g, cx - nw + 2, top - 80, 2 * nw - 4, 64, 6); g.fillStyle = p.dark ? '#5b6a8f' : '#cfd6e2'; g.fill(); g.strokeStyle = p.line; g.lineWidth = 1.4; g.stroke();
      g.fillStyle = '#2b2f38'; for (let i = 0; i < 3; i++) g.fillRect(cx - 7 + i * 6, top - 26, 3, 8);
      g.restore();
      cable(g, p, cx, top - 80, 184, 70);
      meter(g, p, 184, 40, 88, 66, READ[key](val), UNIT[key]);
    } else if (key === 'mass') {
      const cx = 140, by = 292, panY = SD.balance(g, p, cx, by, 176, READ.mass(val) + ' g');
      const bx = 88, bw = 104, bh = 104, bt = panY - bh, surf = bt + 40;
      SD.beaker(g, p, bx, bt, bw, bh, surf, { col: p.acidL, a: 0.55 }, { ticks: false, shadow: false, inside: () => {
        chips(g, p, bx + bw / 2, bt + bh - 8, 5, 1 - (1 - Math.exp(-0.012 * s)) * 0.95, 1);
        bub(bx + 16, bx + bw - 16, bt + bh - 12, surf, 26);
      } });
    } else if (key === 'color') {
      colorimeter(g, p, 30, 132, 210, 128, val, READ.color(val), p.cv, clamp(val / 0.8, 0, 1), '#ffb000', '590 nm');
    }
    // the reaction, under the picture
    { let fs = 11; while (fs > 9 && measure(g, S.what, fs, 600) > 266) fs -= 0.5; text(g, S.what, 140, H - 12, p.dim, fs, 600, 'center'); }
    // the graph
    // no reading on the graph until Start: even the first one hints which way it goes (teacher 2026-12-10)
    plot(g, p, Object.assign(sensorGraph(S), { col: key === 'color' ? p.cv : p.accent }), u == null ? -1 : s, it,
      { lineK: ease(seg(v, 12.7, 13.9)), hintA: 0 });
  }

  // ---------- Part 1.1: one reaction measured every way: a copper penny in concentrated HNO₃ ----------
  // The penny shrinks, the acid turns blue-green as Cu²⁺ is made, and brown NO₂ comes off: out of an open beaker as
  // fumes, or filling a sealed flask (the pressure sensor). Same run, graph and Start as the sensor bench.
  const CU_SOLN = '#2a9d8f', NO2 = '#a4521f';
  // a penny lying flat on the bottom, seen a little from above; k: how much is left (0 to 1)
  function penny(g, cx, by, r0, k) {
    const r = r0 * Math.sqrt(clamp(k, 0, 1)); if (r < 1) return;
    const ry = r * 0.32, th = 1 + 2.2 * k, cy = by - ry - th;
    g.save();
    g.fillStyle = '#7a3f1a'; g.beginPath(); g.ellipse(cx, cy + th, r, ry, 0, 0, Math.PI * 2); g.fill();
    const gr = g.createLinearGradient(cx - r, cy - ry, cx + r, cy + ry);
    gr.addColorStop(0, '#e0995e'); gr.addColorStop(0.5, '#c0703a'); gr.addColorStop(1, '#94511f');
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, r, ry, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(122,63,26,0.7)'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, r * 0.78, ry * 0.78, 0, 0, Math.PI * 2); g.stroke();
    g.restore();
  }
  // brown NO₂ rising out of an open vessel from y: puffs born `rate` per second, fewer as the reaction slows (keep)
  function fumes(g, p, t, o) {
    const life = 2.8, i0 = Math.max(0, Math.floor((t - life) * o.rate)), i1 = Math.floor(t * o.rate), col = p.dark ? '#c9733a' : NO2;
    g.save();
    for (let i = i0; i <= i1; i++) {
      const born = i / o.rate; if (born < o.from) continue;
      if (rnd(i, 61) > o.keep(born)) continue;
      const age = t - born; if (age < 0 || age > life) continue;
      const k = age / life, x = o.cx + (rnd(i, 62) - 0.5) * o.w * (1 + k * 0.6) + Math.sin(age * 1.6 + i) * 6 * k;
      // a soft puff: dense in the middle, fading to nothing at its edge
      const a = (p.dark ? 0.5 : 0.52) * (1 - k) * Math.min(1, age * 3), y = o.y - age * 26, r = 8 + k * 20, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, hexA(col, a)); gr.addColorStop(0.55, hexA(col, a * 0.55)); gr.addColorStop(1, hexA(col, 0));
      g.fillStyle = gr; circ(g, x, y, r);
    }
    g.restore();
  }
  // an Erlenmeyer flask, mouth at (cx, top), flat base at bot; returns the half width at height y
  function erlenPath(g, cx, hw, nw, top, bot) {
    const sh = top + 34;
    g.beginPath(); g.moveTo(cx - nw, top); g.lineTo(cx - nw, sh); g.lineTo(cx - hw, bot - 12); g.quadraticCurveTo(cx - hw - 1, bot, cx - hw + 12, bot);
    g.lineTo(cx + hw - 12, bot); g.quadraticCurveTo(cx + hw + 1, bot, cx + hw, bot - 12); g.lineTo(cx + nw, sh); g.lineTo(cx + nw, top);
  }
  const erlenW = (hw, nw, top, bot, y) => y <= top + 34 ? nw : nw + (hw - nw) * (y - top - 34) / (bot - 12 - top - 34);
  function copperScene(g, W, H, key, u, it) {
    const p = pal(); bg(g, W, H, p);
    const S = KC.cuSensor(key), v = u == null ? 0 : u, s = seg(v, 0.6, 12.6) * S.span;
    const x = KC.CU.x(s), left = 1 - x, val = S.f(s);
    const keep = born => born < 12.6 ? Math.exp(-KC.CU.k * seg(born, 0.6, 12.6) * S.span) : 0;
    const sol = A.mix(p.acidL, CU_SOLN, x), liq = { col: sol, a: 0.55 + 0.3 * x };
    const bub = (x0, x1, yBot, ySurf, rate) => { if (u != null) bubbles(g, p, v, { x0, x1, yBot, ySurf, speed: 38, rate, seed: 5, from: 0.6, keep }); };
    const fume = (cx, y, w) => { if (u != null) fumes(g, p, v, { cx, y, w, rate: 9, from: 0.6, keep }); };
    if (key === 'ph' || key === 'cond' || key === 'temp') {
      const bx = 34, bt = 150, bw = 134, bh = 130, surf = bt + 34;
      SD.beaker(g, p, bx, bt, bw, bh, surf, liq, { ticks: false, inside: () => {
        penny(g, bx + 52, bt + bh - 8, 26, left);
        bub(bx + 30, bx + 76, bt + bh - 14, surf, 22);
        if (key === 'temp' && s > 0) { g.save(); g.globalAlpha = clamp((val - 21) / 10, 0, 1) * 0.2; g.fillStyle = p.hot; g.fillRect(bx, surf, bw, bh); g.restore(); }
      } });
      fume(bx + 54, surf - 4, 40);
      const px = bx + bw - 26;
      probe(g, p, key, px, 64, bt + bh - 16);
      cable(g, p, px, 64, 176, 64);
      meter(g, p, 176, 40, 96, 66, S.read(val), S.unit);
    } else if (key === 'pres') {
      // a sealed flask: the NO₂ stays in, so the air over the acid turns browner as the pressure rises
      const cx = 104, hw = 74, nw = 14, top = 128, bot = 290, surf = bot - 36;
      g.save(); g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.1)'; g.beginPath(); g.ellipse(cx + 5, bot + 1.5, hw + 4, 4.5, 0, 0, Math.PI * 2); g.fill(); g.restore();
      g.save(); erlenPath(g, cx, hw, nw, top, bot); g.closePath(); g.fillStyle = p.dark ? 'rgba(150,185,235,0.06)' : 'rgba(170,198,228,0.16)'; g.fill(); g.clip();
      g.fillStyle = hexA(p.dark ? '#c9733a' : NO2, 0.05 + 0.55 * x); g.fillRect(cx - hw - 2, top, 2 * hw + 4, surf - top);
      const lw = erlenW(hw, nw, top, bot, surf), gr = g.createLinearGradient(0, surf, 0, bot);
      gr.addColorStop(0, hexA(sol, liq.a * 0.85)); gr.addColorStop(1, hexA(shade(sol, -0.15), Math.min(0.95, liq.a * 1.15)));
      g.fillStyle = gr; g.fillRect(cx - hw - 2, surf, 2 * hw + 4, bot - surf + 2);
      penny(g, cx - 6, bot - 6, 26, left);
      bub(cx - 32, cx + 20, bot - 12, surf, 22);
      g.fillStyle = hexA(shade(sol, 0.4), Math.min(0.9, liq.a * 0.7)); g.beginPath(); g.ellipse(cx, surf, lw, 4, 0, 0, Math.PI * 2); g.fill();
      // shine
      g.strokeStyle = p.dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.8)'; g.lineCap = 'round'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(cx + nw + 10, top + 52); g.lineTo(cx + hw - 16, bot - 26); g.stroke();
      g.restore();
      g.save(); g.strokeStyle = p.line; g.lineWidth = 2.2; g.lineJoin = 'round'; erlenPath(g, cx, hw, nw, top, bot); g.stroke();
      g.lineWidth = 1.4; rrect(g, cx - nw - 3, top - 4, 2 * nw + 6, 6, 2); g.fillStyle = p.dark ? '#22304d' : '#e3eaf2'; g.fill(); g.stroke();
      // the rubber stopper, a tube up through it to the pressure sensor
      g.beginPath(); g.moveTo(cx - nw - 6, top - 14); g.lineTo(cx + nw + 6, top - 14); g.lineTo(cx + nw - 2, top + 14); g.lineTo(cx - nw + 2, top + 14); g.closePath();
      g.fillStyle = p.dark ? '#4a4f5c' : '#5b616e'; g.fill();
      g.fillStyle = p.dark ? '#8a9ab8' : '#c9d2de'; g.fillRect(cx - 2.5, top - 46, 5, 34);
      rrect(g, cx - 20, top - 92, 40, 48, 7); g.fillStyle = p.dark ? '#5b6a8f' : '#cfd6e2'; g.fill(); g.strokeStyle = p.line; g.lineWidth = 1.4; g.stroke();
      g.fillStyle = '#2b2f38'; rrect(g, cx - 8, top - 50, 16, 6, 2); g.fill();
      g.restore();
      cable(g, p, cx, top - 92, 184, 70);
      meter(g, p, 184, 40, 88, 66, S.read(val), S.unit);
    } else if (key === 'mass') {
      const cx = 140, by = 292, panY = SD.balance(g, p, cx, by, 176, S.read(val) + ' g');
      const bx = 88, bw = 104, bh = 104, bt = panY - bh, surf = bt + 40;
      SD.beaker(g, p, bx, bt, bw, bh, surf, liq, { ticks: false, shadow: false, inside: () => {
        penny(g, bx + bw / 2, bt + bh - 8, 24, left);
        bub(bx + bw / 2 - 22, bx + bw / 2 + 22, bt + bh - 14, surf, 22);
      } });
      fume(bx + bw / 2, surf - 4, 36);
    } else if (key === 'color') {
      // made up (teacher 2026-12-14): the beaker beside the colorimeter, a sample of it in the cuvette, read in red light
      const bx = 12, bt = 180, bw = 82, bh = 92, surf = bt + 30;
      SD.beaker(g, p, bx, bt, bw, bh, surf, liq, { ticks: false, inside: () => {
        penny(g, bx + bw / 2, bt + bh - 7, 20, left);
        bub(bx + bw / 2 - 18, bx + bw / 2 + 18, bt + bh - 12, surf, 18);
      } });
      fume(bx + bw / 2, surf - 4, 30);
      colorimeter(g, p, 104, 132, 164, 128, val, S.read(val), CU_SOLN, clamp(val / 0.8, 0, 1), '#ff4a3a', '635 nm');
    }
    { let fs = 11; while (fs > 9 && measure(g, S.what, fs, 600) > 266) fs -= 0.5; text(g, S.what, 140, H - 12, p.dim, fs, 600, 'center'); }
    plot(g, p, Object.assign(sensorGraph(S), { col: key === 'color' ? p.cat : p.accent }), u == null ? -1 : s, it,
      { lineK: ease(seg(v, 12.7, 13.9)), hintA: 0 });
  }

  // ---------- Part 1.1: a fast and a slow reaction, then the parts of an equation ----------
  // the same reaction both times: iron and oxygen (a sparkler's iron filings, and a nail left out in the rain)
  const EQ = [['4', 'coef'], [' ', ''], ['Fe', 'reac'], ['(s)', 'state'], [' + ', ''], ['3', 'coef'], [' ', ''], ['O₂', 'reac'], ['(g)', 'state'],
    [' → ', 'arrow'], ['2', 'coef'], [' ', ''], ['Fe₂O₃', 'prod'], ['(s)', 'state']];
  const EQ_STEP = ['', 'reac', 'prod', 'arrow', 'coef', 'state'];
  const EQ_NAME = { reac: 'reactants', prod: 'product', arrow: 'yields', coef: 'coefficients', state: 'states' };
  function reviewScene(g, W, H, t, f) {
    const p = pal(); bg(g, W, H, p);
    // a sparkler: a wire with a burning tip and sparks
    const sx = 130, sy = 118;
    g.save(); g.strokeStyle = p.dark ? '#7d8799' : '#6b7383'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx - 70, sy + 70); g.lineTo(sx, sy); g.stroke();
    g.strokeStyle = p.dark ? '#4a4f57' : '#3a3f47'; g.lineWidth = 6; g.beginPath(); g.moveTo(sx - 30, sy + 30); g.lineTo(sx + 4, sy - 4); g.stroke(); g.restore();
    g.save(); g.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const ph = ((t * 1.7 + rnd(i, 1)) % 1), a = rnd(i, 2) * Math.PI * 2, L = 18 + rnd(i, 3) * 52, r0 = ph * L, r1 = r0 + 7;
      g.globalAlpha = 1 - ph; g.strokeStyle = i % 3 ? '#ffd257' : '#ffb000'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(sx + 4 + Math.cos(a) * r0, sy - 4 + Math.sin(a) * r0 + ph * ph * 8); g.lineTo(sx + 4 + Math.cos(a) * r1, sy - 4 + Math.sin(a) * r1 + ph * ph * 8); g.stroke();
    }
    g.globalAlpha = 1; g.fillStyle = '#fff6c8'; g.shadowColor = '#ffd257'; g.shadowBlur = 18; circ(g, sx + 4, sy - 4, 5); g.restore();
    text(g, 'a sparkler: seconds', sx, 222, p.ink, 13, 700, 'center');
    // a nail rusting, sped up: rust spots grow over weeks
    const nx = 300, ny = 120, wk = (t % 8) / 8;
    g.save(); g.fillStyle = p.metal; rrect(g, nx, ny - 5, 150, 10, 3); g.fill();
    g.beginPath(); g.moveTo(nx + 150, ny - 5); g.lineTo(nx + 172, ny); g.lineTo(nx + 150, ny + 5); g.closePath(); g.fill();
    rrect(g, nx - 8, ny - 14, 10, 28, 3); g.fill(); g.strokeStyle = p.line; g.lineWidth = 1.2; rrect(g, nx, ny - 5, 150, 10, 3); g.stroke();
    for (let i = 0; i < 16; i++) { const r = (2 + rnd(i, 4) * 5) * ease(seg(wk, rnd(i, 5) * 0.6, rnd(i, 5) * 0.6 + 0.35)); if (r < 0.3) continue;
      g.fillStyle = hexA(i % 2 ? '#a0522d' : '#8b3a1a', 0.85); g.beginPath(); g.ellipse(nx + 6 + rnd(i, 6) * 140, ny - 3 + rnd(i, 7) * 6, r, r * 0.7, 0, 0, Math.PI * 2); g.fill(); }
    g.restore();
    text(g, 'week ' + (1 + Math.floor(wk * 8)), nx + 80, ny + 40, p.dim, 11.5, 600, 'center');
    text(g, 'a rusting nail: weeks', nx + 80, 222, p.ink, 13, 700, 'center');
    // the equation, its parts lit one at a time
    const size = 26, parts = EQ.map(([s, k]) => ({ s, k, w: measure(g, s, size, 700) })), tot = parts.reduce((a, q) => a + q.w, 0);
    let x = W / 2 - tot / 2; const y = H - 50, on = EQ_STEP[Math.round(clamp(f, 0, 5))];
    parts.forEach(q => {
      const lit = on && (q.k === on);
      text(g, q.s, x, y, lit ? p.accent : p.ink, size, 700, 'left');
      if (lit) { // a bar under the lit part, trimmed to its glyphs so it never runs into the next part
        const lead = q.s.length - q.s.trimStart().length ? measure(g, ' ', size, 700) : 0, trail = q.s.length - q.s.trimEnd().length ? measure(g, ' ', size, 700) : 0;
        g.save(); g.fillStyle = p.accent; rrect(g, x + lead + 1, y + 8, q.w - lead - trail - 2, 3.5, 1.75); g.fill(); g.restore();
      }
      q.x = x; x += q.w;
    });
    if (on) {
      const lit = parts.filter(q => q.k === on), cx = lit.reduce((a, q) => a + q.x + q.w / 2, 0) / lit.length;
      text(g, EQ_NAME[on], cx, y + 34, p.accent, 15, 700, 'center');
    }
  }

  // ---------- Part 1.1: "What is a rate?" with rates from everyday life around it, one per Next step ----------
  // Drawn 640 × 380 (a wide slide). f: 0 to 11. 1 to 6: the six rates come in around the question; 7 to 10: four units
  // that look like rates but are not (not: true) come into the corners, in a dashed box; 11: each of those is marked
  // "not a rate". Each one slides out from behind the question to its place. Reasons are in the guide text.
  const LIFE_W = 640;
  const LIFE = [
    { k: 'salary', name: 'salary', unit: '$/year', x: 240, y: 46 },
    { k: 'rpm', name: 'wheel speed', unit: 'rev/min (RPM)', x: 400, y: 46 },
    { k: 'kmh', name: 'driving speed', unit: 'km/h', x: 560, y: 168 },
    { k: 'wage', name: 'hourly wage', unit: '$/hour', x: 400, y: 300 },
    { k: 'tap', name: 'water from a tap', unit: 'L/min', x: 240, y: 300 },
    { k: 'tree', name: 'tree circumference', unit: 'cm/year', x: 80, y: 168 },
    { k: 'price', name: 'price', unit: '$/kg', x: 80, y: 46, not: true },
    { k: 'points', name: 'basketball scoring', unit: 'points/game', x: 560, y: 46, not: true },
    { k: 'people', name: 'population density', unit: 'people/km²', x: 560, y: 300, not: true },
    { k: 'pace', name: 'running pace', unit: 'min/km', x: 80, y: 300, not: true }
  ];
  function lifeIcon(g, p, k, t) {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const edge = p.line;
    if (k === 'salary') {          // a banknote
      const note = p.dark ? '#3f8f5a' : '#9fd8a8', dk = p.dark ? '#bfe8c8' : '#2f7a45';
      g.fillStyle = note; rrect(g, -30, -17, 60, 34, 4); g.fill(); g.strokeStyle = dk; g.lineWidth = 1.6; g.stroke();
      rrect(g, -25, -12, 50, 24, 3); g.stroke();
      g.fillStyle = p.dark ? '#2c6e43' : '#c9ebcd'; circ(g, 0, 0, 9); g.strokeStyle = dk; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.stroke();
      g.restore(); text(g, '$', 0, 0.5, dk, 13, 700, 'center', 'middle'); return;
    }
    if (k === 'rpm') {             // a wheel, turning
      const a = t * 5;
      g.strokeStyle = edge; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 19, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = p.metal; g.lineWidth = 2.6;
      for (let i = 0; i < 5; i++) { const b = a + i / 5 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(b) * 4, Math.sin(b) * 4); g.lineTo(Math.cos(b) * 15.5, Math.sin(b) * 15.5); g.stroke(); }
      g.fillStyle = p.metal; circ(g, 0, 0, 4.5);
      g.restore(); return;
    }
    if (k === 'kmh') {             // a speedometer, its needle steady near 100
      const a0 = Math.PI * 0.8, span = Math.PI * 1.4, R = 21;
      g.translate(0, 6);
      g.strokeStyle = edge; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R, a0, a0 + span); g.stroke();
      g.lineWidth = 1.6; g.strokeStyle = p.dim;
      for (let i = 0; i <= 6; i++) { const b = a0 + span * i / 6; g.beginPath(); g.moveTo(Math.cos(b) * (R - 6), Math.sin(b) * (R - 6)); g.lineTo(Math.cos(b) * (R - 2), Math.sin(b) * (R - 2)); g.stroke(); }
      const b = a0 + span * (0.62 + 0.04 * Math.sin(t * 1.7));
      g.strokeStyle = p.hot; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(b) * (R - 5), Math.sin(b) * (R - 5)); g.stroke();
      g.fillStyle = edge; circ(g, 0, 0, 3);
      g.restore(); return;
    }
    if (k === 'wage') {            // a clock, its minute hand going round, and a coin
      const cx = -8;
      g.fillStyle = p.panel; circ(g, cx, 0, 18); g.strokeStyle = edge; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, 0, 18, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = p.dim; g.lineWidth = 1.4;
      for (let i = 0; i < 12; i++) { const b = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(b) * 13.5, Math.sin(b) * 13.5); g.lineTo(cx + Math.cos(b) * 16, Math.sin(b) * 16); g.stroke(); }
      const m = t * 1.2 - Math.PI / 2, h = t * 0.1 - Math.PI / 3;
      g.strokeStyle = edge; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx + Math.cos(h) * 8, Math.sin(h) * 8); g.stroke();
      g.lineWidth = 1.8; g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx + Math.cos(m) * 12.5, Math.sin(m) * 12.5); g.stroke();
      g.fillStyle = '#f2c14e'; circ(g, 17, 9, 10); g.strokeStyle = '#a8801f'; g.lineWidth = 1.4; g.beginPath(); g.arc(17, 9, 10, 0, Math.PI * 2); g.stroke();
      g.restore(); text(g, '$', 17, 9.5, '#6b4f0f', 11, 700, 'center', 'middle'); return;
    }
    if (k === 'tap') {             // a tap filling a glass
      g.fillStyle = p.metal; g.strokeStyle = edge; g.lineWidth = 1.4;
      rrect(g, -30, -20, 28, 8, 2); g.fill(); g.stroke();
      rrect(g, -6, -20, 9, 14, 2); g.fill(); g.stroke();
      rrect(g, -17, -27, 2, 7, 1); g.fill(); rrect(g, -22, -29, 12, 3, 1.5); g.fill();
      const water = p.dark ? '#5d9bff' : '#3a86e0';
      g.fillStyle = water;
      for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1, y = -4 + u * 22; g.globalAlpha = 1 - u * 0.4; g.beginPath(); g.ellipse(-1.5, y, 1.8, 2.6, 0, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1;
      const lv = 0.35 + 0.45 * ((t * 0.12) % 1);
      g.fillStyle = hexA(water, 0.55); g.fillRect(-12, 26 - 14 * lv, 21, 14 * lv);
      g.strokeStyle = edge; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-13, 10); g.lineTo(-12, 26); g.lineTo(9, 26); g.lineTo(10, 10); g.stroke();
      g.restore(); return;
    }
    if (k === 'tree') {            // a trunk cut across, its rings, and a tape around it
      const bark = p.dark ? '#7a5232' : '#6b4423', wood = p.dark ? '#b88457' : '#dcae7a', ringC = p.dark ? '#8a5f39' : '#a87543';
      g.fillStyle = wood; circ(g, 0, 0, 19);
      g.strokeStyle = ringC; g.lineWidth = 1.2; [4.5, 9, 13.5].forEach(r => { g.beginPath(); g.arc(0.8, -0.6, r, 0, Math.PI * 2); g.stroke(); });
      g.strokeStyle = bark; g.lineWidth = 3.5; g.beginPath(); g.arc(0, 0, 19, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = p.accent; g.lineWidth = 2.6; g.beginPath(); g.arc(0, 0, 24.5, -Math.PI * 0.35, Math.PI * 1.55); g.stroke();
      g.lineWidth = 1.2; for (let i = 0; i <= 16; i++) { const b = -Math.PI * 0.35 + i / 16 * Math.PI * 1.9; g.beginPath(); g.moveTo(Math.cos(b) * 21.5, Math.sin(b) * 21.5); g.lineTo(Math.cos(b) * 23.2, Math.sin(b) * 23.2); g.stroke(); }
      g.fillStyle = p.accent; rrect(g, 17, -26, 11, 8, 2); g.fill();
      g.restore(); return;
    }
    if (k === 'price') {           // a price tag on a string
      g.strokeStyle = p.dim; g.lineWidth = 1.4; g.beginPath(); g.moveTo(18, 0); g.quadraticCurveTo(30, -16, 22, -24); g.stroke();
      g.fillStyle = p.dark ? '#e9dcb8' : '#fbf1d3'; g.strokeStyle = edge; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(-26, -14); g.lineTo(12, -14); g.lineTo(26, 0); g.lineTo(12, 14); g.lineTo(-26, 14); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = p.stage; circ(g, 15, 0, 3); g.beginPath(); g.arc(15, 0, 3, 0, Math.PI * 2); g.stroke();
      g.restore(); text(g, '$', -7, 0.5, '#1d2433', 15, 700, 'center', 'middle'); return;
    }
    if (k === 'points') {          // a basketball
      g.fillStyle = '#e8833a'; circ(g, 0, 0, 19);
      g.strokeStyle = '#5a2c0c'; g.lineWidth = 1.6;
      g.beginPath(); g.arc(0, 0, 19, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(0, -19); g.lineTo(0, 19); g.moveTo(-19, 0); g.lineTo(19, 0); g.stroke();
      g.beginPath(); g.arc(-25, 0, 18, -0.82, 0.82); g.stroke(); g.beginPath(); g.arc(25, 0, 18, Math.PI - 0.82, Math.PI + 0.82); g.stroke();
      g.restore(); return;
    }
    if (k === 'people') {          // people spread over a square of land
      g.fillStyle = p.dark ? '#22324f' : '#e4eedb'; g.strokeStyle = edge; g.lineWidth = 1.8; rrect(g, -26, -20, 52, 40, 3); g.fill(); g.stroke();
      g.fillStyle = edge;
      [[-15, -8], [0, -10], [15, -6], [-8, 9], [8, 10], [-19, 10], [19, 11]].forEach(([x, y]) => { circ(g, x, y - 4.5, 2.6); rrect(g, x - 3, y - 1, 6, 7, 2.5); g.fill(); });
      g.restore(); return;
    }
    if (k === 'pace') {            // a stopwatch beside a 1 km marker
      const cx = -10, cy = 3;
      g.fillStyle = p.panel; circ(g, cx, cy, 16); g.strokeStyle = edge; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy, 16, 0, Math.PI * 2); g.stroke();
      g.fillStyle = edge; rrect(g, cx - 3.5, cy - 23, 7, 5, 1.5); g.fill();
      const b = t * 2 - Math.PI / 2; g.strokeStyle = p.hot; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(b) * 11, cy + Math.sin(b) * 11); g.stroke();
      g.strokeStyle = edge; g.lineWidth = 2.2; g.beginPath(); g.moveTo(22, 20); g.lineTo(22, -6); g.stroke();
      g.fillStyle = p.dark ? '#3f8f5a' : '#2f7a45'; rrect(g, 11, -21, 22, 15, 2.5); g.fill();
      g.restore(); text(g, 'km', 22, -13, '#ffffff', 9, 700, 'center', 'middle'); return;
    }
    g.restore();
  }
  function rateIntro(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const cx = W / 2, cy = H / 2, mark = ease(clamp(f - LIFE.length, 0, 1));
    LIFE.forEach((it, i) => {
      const e = clamp(f - i, 0, 1); if (e <= 0) return;
      const k = ease(e), x = lerp(cx, it.x, k), y = lerp(cy, it.y, k), s = 0.55 + 0.45 * k;
      g.save(); g.globalAlpha = Math.min(1, e * 1.6); g.translate(x, y); g.scale(s, s);
      if (it.not) {   // a dashed box; on the last step it turns orange and gets its "not a rate" tag on top
        const bw = 150, col = mark > 0 ? p.hot : p.dim;
        g.save(); g.strokeStyle = col; g.lineWidth = 1.8 + mark; g.setLineDash([6, 5]); rrect(g, -bw / 2, -32, bw, 104, 10); g.stroke(); g.restore();
        if (mark > 0) {
          const tag = 'not a rate', tw = measure(g, tag, 13, 700) + 18;
          g.save(); g.globalAlpha *= mark; g.fillStyle = p.hot; rrect(g, -tw / 2, -32 - 11, tw, 22, 11); g.fill();
          text(g, tag, 0, -32 + 0.5, '#ffffff', 13, 700, 'center', 'middle'); g.restore();
        }
      }
      lifeIcon(g, p, it.k, t);
      text(g, it.name, 0, 44, p.dim, 13, 600, 'center');
      text(g, it.unit, 0, 64, it.not ? p.ink : p.accent, 18, 700, 'center');
      g.restore();
    });
    // the question last, on a plate, so the examples slide out from behind it
    const qs = 'What is a rate?', size = 34, w = measure(g, qs, size, 700);
    g.save(); g.fillStyle = p.stage; rrect(g, cx - w / 2 - 14, cy - size * 0.75, w + 28, size * 1.5, 8); g.fill(); g.restore();
    text(g, qs, cx, cy + size * 0.36, p.ink, size, 700, 'center');
  }

  // ---------- Part 1.1: a rate measured (Mg in acid; Zn used up at a known rate) ----------
  // f: 0 to 1, the reaction from start to finish
  function rateScene(g, W, H, f, kind) {
    const p = pal(); bg(g, W, H, p);
    const zn = kind === 'zn', bx = 70, bt = 60, bw = 170, bh = 170, surf = bt + 40, k = clamp(f, 0, 1);
    SD.beaker(g, p, bx, bt, bw, bh, surf, { col: p.acidL, a: 0.55 }, { ticks: false, inside: () => {
      if (zn) chips(g, p, bx + bw / 2, bt + bh - 8, 7, 1 - k, 9, 9);
      else ribbon(g, p, bx + bw / 2, bt + bh - 8, 110, 1 - k);
      if (k > 0 && k < 1) bubbles(g, p, k * 12, { x0: bx + 20, x1: bx + bw - 20, yBot: bt + bh - 12, ySurf: surf, speed: 40, rate: 24, seed: 5 });
    } });
    const mass = zn ? 12.0 * (1 - k) : 0.84 * (1 - k);
    text(g, (zn ? 'Zn: ' : 'Mg: ') + mass.toFixed(2) + ' g', bx + bw / 2, bt + bh + 30, p.ink, 15, 700, 'center');
    // a stopwatch
    const cx = 380, cy = 150, R = 62, frac = zn ? k * 80 / 60 : k * 3.5 / 5;
    g.save(); g.fillStyle = p.dark ? '#1c2742' : '#eef2f7'; circ(g, cx, cy, R); ring(g, cx, cy, R, p.line, 3);
    g.fillStyle = p.line; rrect(g, cx - 8, cy - R - 16, 16, 12, 3); g.fill();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.strokeStyle = p.dim; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.sin(a) * (R - 10), cy - Math.cos(a) * (R - 10)); g.lineTo(cx + Math.sin(a) * (R - 4), cy - Math.cos(a) * (R - 4)); g.stroke(); }
    if (frac > 0) { g.fillStyle = hexA(p.accent, 0.2); g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R - 12, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); g.closePath(); g.fill(); }
    const a = -Math.PI / 2 + (frac % 1) * Math.PI * 2; g.strokeStyle = p.hot; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (R - 14), cy + Math.sin(a) * (R - 14)); g.stroke(); g.fillStyle = p.hot; circ(g, cx, cy, 4); g.restore();
    text(g, zn ? Math.round(k * 80) + ' s' : (k * 3.5).toFixed(1) + ' min', cx, cy + R + 30, p.ink, 15, 700, 'center');
  }

  // ---------- Part 1.1: the plan's four data sets ----------
  function fourPanel(g, p, key, b, fs, it) {
    const F = KC.FOUR;
    if (key === 'temp') {
      const S = KC.curve(F.temp.xs, F.temp.ys), M = axes(g, p, b, { x0: 10, x1: 50, y0: 0, y1: 50, xt: [10, 20, 30, 40, 50], yt: [0, 10, 20, 30, 40, 50], xl: 'Temperature (°C)', yl: 'Reaction rate (/s)', ylOff: 30 }, fs);
      series(g, p, S.f, F.temp.xs, 99, M, p.accent, 1, 3.4 * fs);
    } else if (key === 'time') {
      const M = axes(g, p, b, { x0: 0, x1: 80, y0: 0, y1: 10, xt: [0, 20, 40, 60, 80], yt: [0, 2, 4, 6, 8, 10], xl: 'Time (s)', yl: 'Rate (cm³/s)', ylOff: 26 }, fs);
      g.save(); g.strokeStyle = p.accent; g.lineWidth = 2.2 * fs; g.beginPath(); F.time.xs.forEach((x, i) => i ? g.lineTo(M.X(x), M.Y(F.time.ys[i])) : g.moveTo(M.X(x), M.Y(F.time.ys[i]))); g.stroke(); g.restore();
      F.time.xs.forEach((x, i) => { g.fillStyle = p.accent; circ(g, M.X(x), M.Y(F.time.ys[i]), 3.2 * fs); });
    } else if (key === 'table') {
      const cols = ['Time (min)', '[A] (mol/L)', '[B] (mol/L)'], cw = b.w / 3, rh = b.h / 7;
      text(g, 'Table 1: A → B', b.x + b.w / 2, b.y + rh * 0.65, p.ink, 13 * fs, 700, 'center');
      cols.forEach((c, i) => text(g, c, b.x + cw * (i + 0.5), b.y + rh * 1.7, p.ink, 11.5 * fs, 700, 'center'));
      g.save(); g.strokeStyle = p.line; g.lineWidth = 1.4; g.beginPath(); g.moveTo(b.x, b.y + rh * 2); g.lineTo(b.x + b.w, b.y + rh * 2); g.stroke(); g.restore();
      F.table.t.forEach((t, r) => [t, F.table.A[r], F.table.B[r]].forEach((v, i) => text(g, v, b.x + cw * (i + 0.5), b.y + rh * (2.75 + r), p.ink, 12 * fs, 500, 'center')));
    } else if (key === 'vol') {
      const M = axes(g, p, b, { x0: 0, x1: 300, y0: 0, y1: 45, xt: [0, 50, 100, 150, 200, 250, 300], yt: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45], xl: 'Time (s)', yl: 'Volume of H₂ (mL)', ylOff: 30 }, fs);
      const cols = [p.accent, p.cat, p.hot], shapes = ['circle', 'square', 'tri'];
      it.gi = { b, series: [] };
      F.vol.forEach((S, i) => {
        series(g, p, S.f, S.ts, 999, M, cols[i], 1, 0);
        S.ts.forEach(t => { const x = M.X(t), y = M.Y(S.f(t)), r = 3.2 * fs; g.fillStyle = cols[i];
          if (shapes[i] === 'circle') circ(g, x, y, r); else if (shapes[i] === 'square') g.fillRect(x - r, y - r, 2 * r, 2 * r);
          else { g.beginPath(); g.moveTo(x, y - r * 1.2); g.lineTo(x + r * 1.1, y + r * 0.8); g.lineTo(x - r * 1.1, y + r * 0.8); g.closePath(); g.fill(); } });
        it.gi.series.push({ M, ts: S.ts, f: S.f, S: Object.assign({ unit: 'mL/s', span: 300 }, S) });
      });
      // the key: a shape and a colour for each (never colour alone)
      F.vol.forEach((S, i) => { const y = b.y + 8 + i * 16 * fs, x = b.x + b.w - 70 * fs, r = 3.2 * fs; g.fillStyle = cols[i];
        if (i === 0) circ(g, x, y - 4 * fs, r); else if (i === 1) g.fillRect(x - r, y - 4 * fs - r, 2 * r, 2 * r); else { g.beginPath(); g.moveTo(x, y - 4 * fs - r * 1.2); g.lineTo(x + r * 1.1, y - 4 * fs + r * 0.8); g.lineTo(x - r * 1.1, y - 4 * fs + r * 0.8); g.closePath(); g.fill(); }
        text(g, S.lab + ' HCl', x + 9 * fs, y, p.ink, 11 * fs, 600, 'left'); });
      if (it.hover != null && it.si != null) {
        const S = it.gi.series[it.si];
        if (S && S.ts.indexOf(it.hover) >= 0) rateOverlay(g, p, it, Object.assign({ lab: S.S.lab + ' HCl' }, S.S), S.M, b, 'mL/s', 140, fs);
      } else if (fs > 1.2) hint(g, p, b, 1, fs * 0.9);
    }
  }
  const FOUR_KEYS = ['temp', 'time', 'table', 'vol'];
  // key 'all': the four small, each one a tap target (returned as boxes); otherwise the one, large
  function fourScene(g, W, H, key, it) {
    const p = pal(); bg(g, W, H, p);
    if (key === 'all') {
      const boxes = [];
      FOUR_KEYS.forEach((k, i) => {
        const cx = (i % 2) * W / 2, cy = Math.floor(i / 2) * H / 2, b = { x: cx + 62, y: cy + 22, w: W / 2 - 84, h: H / 2 - 74 };
        g.save(); g.strokeStyle = p.grid; g.lineWidth = 1.5; rrect(g, cx + 6, cy + 6, W / 2 - 12, H / 2 - 12, 10); g.stroke(); g.restore();
        fourPanel(g, p, k, b, 0.82, { gi: null });
        boxes.push({ k, x: cx, y: cy, w: W / 2, h: H / 2 });
      });
      it.gi = null; it.boxes = boxes;
      return;
    }
    it.boxes = null;
    fourPanel(g, p, key, { x: 82, y: 64, w: W - 110, h: H - 116 }, 1.25, it);
  }

  global.KinDraw = { pal, bg, text, label, measure, sphere, molecule, MOL, COL, flashAt, tapAt, bubbles, chips, ribbon, meter, cable, probe,
    axes, series, plot, pick, rateOverlay, hint, timesOf, lerp, seg,
    H2G, GB, tablet, h2Scene, h2Steps, drawScene, PRODUCT, sensorScene, sensorGraph, copperScene, READ, reviewScene, EQ_STEP, rateIntro, LIFE, LIFE_W, rateScene, fourScene, FOUR_KEYS };
})(window);
