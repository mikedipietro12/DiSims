/* EcDraw: the pictures for the Electrochemistry Guide (guide.html). Drawn 760 wide (the stage's logical width);
   heights per scene. Same look as the rest of the suite (AbDraw / StDraw: ink outlines and flat fills in light mode, the
   night lab in dark mode), glassware after private/design-refs (StDraw.beaker). Particles from the Chemistry 11H redox
   Guide (StDraw6): electrons are small lemon-yellow spheres with a minus sign, metal atoms in the metal's own colour;
   ions are rose (cations) or yellow (anions) with their symbol and charge (AGENTS.md). Oxidation is orange and reduction
   teal, always with the word. Numbers come from EcChem (the Data Booklet). Particles never want or take anything.
   - table / growTable: the Standard Reduction Potentials table (the short version the Guide uses), with a reduction and
     an oxidation lit and the gap between them (E°cell).
   - acidScene: copper in HCl and in HNO₃ (Hebden V.1's question).
   - cellScene: a galvanic cell: two half-cells, the wire and a voltmeter, the salt bridge, electrons in the wire only,
     ions in the bridge, the anode thinning and the cathode growing, the half-reactions under each electrode.
   - zoomScene: the surface of one electrode as particles.
   - rundownScene: the two half-reactions moving toward each other on the table as a cell runs, and its voltage. */
(function (global) {
  'use strict';
  const A = global.AbDraw, SD = global.StDraw, D6 = global.StDraw6, EC = global.EcChem;
  const { rrect, hexA, shade, mix, ease, clamp, rnd, circ } = A;
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

  // ---------- colours ----------
  function pal() {
    const p = SD.pal();
    p.ox = p.dark ? '#fb923c' : '#c2410c';           // oxidized (--st-ox)
    p.red = p.dark ? '#22d3ee' : '#0e7490';          // reduced (--st-red)
    p.e = p.dark ? '#ffe94a' : '#ffe14d';            // an electron
    p.eLine = p.dark ? '#ffe94a' : '#b88a00';        // its arrows and labels
    p.water = p.dark ? '#3a6aa8' : '#9cc6ea';
    p.wire = p.dark ? '#c9d3ea' : '#3a4150';
    p.panel = p.dark ? '#141c30' : '#f3f6fb';
    p.rowHi = p.dark ? 'rgba(34,211,238,0.16)' : 'rgba(14,116,144,0.10)';
    p.rowOx = p.dark ? 'rgba(251,146,60,0.16)' : 'rgba(194,65,12,0.09)';
    p.cation = A.C.cation; p.anion = A.C.anion;
    return p;
  }
  const bg = (g, W, H, p) => { g.fillStyle = p.stage; g.fillRect(0, 0, W, H); };

  // ---------- text: Unicode subscripts and superscripts drawn as smaller raised or lowered digits ----------
  const SUBS = '₀₁₂₃₄₅₆₇₈₉', SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻', SUPN = '0123456789+−';
  function runs(s) {
    const out = [];
    [...String(s)].forEach(c => {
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
    const w = measure(g, s, size, weight || 700); let cx = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    g.save(); g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = base || 'alphabetic';
    runs(s).forEach(q => {
      g.font = (weight || 700) + ' ' + (q.k ? size * 0.66 : size) + 'px ' + A.FONT;
      g.fillText(q.s, cx, q.k === 'sub' ? y + size * 0.2 : q.k === 'sup' ? y - size * 0.38 : y); cx += g.measureText(q.s).width;
    });
    g.restore(); return w;
  }
  // text with a plate behind it, so it reads over glass and liquid
  function label(g, p, s, x, y, col, size, align, weight) {
    const w = measure(g, s, size, weight || 700), x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    g.save(); g.fillStyle = hexA(p.dark ? '#0b1020' : '#ffffff', 0.86); rrect(g, x0 - 5, y - size * 0.95, w + 10, size * 1.38, 5); g.fill(); g.restore();
    text(g, s, x, y, col, size, weight || 700, align);
  }
  function arrowHead(g, x, y, ang, s, col) {
    g.save(); g.fillStyle = col; g.beginPath();
    g.moveTo(x, y); g.lineTo(x - Math.cos(ang - 0.45) * s, y - Math.sin(ang - 0.45) * s); g.lineTo(x - Math.cos(ang + 0.45) * s, y - Math.sin(ang + 0.45) * s);
    g.closePath(); g.fill(); g.restore();
  }
  function line(g, x1, y1, x2, y2, col, w, dash) {
    g.save(); g.strokeStyle = col; g.lineWidth = w || 2; g.lineCap = 'round'; if (dash) g.setLineDash(dash);
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore();
  }
  function arrow(g, x1, y1, x2, y2, col, w, head) {
    const ang = Math.atan2(y2 - y1, x2 - x1), s = head || 11;
    line(g, x1, y1, x2 - Math.cos(ang) * s * 0.6, y2 - Math.sin(ang) * s * 0.6, col, w || 2.4);
    arrowHead(g, x2, y2, ang, s, col);
  }

  // ---------- particles ----------
  const electron = (g, p, x, y, a, r) => D6.electron(g, p, x, y, a == null ? 1 : a, r);
  const metalAtom = (g, p, el, x, y, r, a) => D6.metalAtom(g, p, ATOM_AS[el] || el, x, y, r, a == null ? 1 : a);
  const ATOM_AS = { Sn: 'Zn', Ni: 'Fe', Al: 'Mg', H: 'Zn' };   // metals StDraw6 has no colours for: the nearest look
  // an ion: a flat sphere in its role colour, its symbol and charge on it
  function ion(g, p, lab, x, y, r, role, a) {
    if (a != null && a <= 0.01) return;
    const col = role === 'anion' ? p.anion : p.cation;
    g.save(); if (a != null) g.globalAlpha *= a;
    if (p.dark) { g.shadowColor = col; g.shadowBlur = 8; }
    A.ball(g, x, y, r, col, false); g.shadowBlur = 0;
    if (!p.dark) { g.strokeStyle = p.ink; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
    const sz = Math.max(8, Math.round(r * (lab.length > 4 ? 0.56 : lab.length > 3 ? 0.64 : 0.74)));
    text(g, lab, x, y + sz * 0.36, '#1d2433', sz, 700, 'center');
    g.restore();
  }

  // ---------- the table ----------
  // rows: EcChem rows, in order. o: { hl: { red: row, ox: row } (lit, the rest dimmed), gap: draw the gap as E°cell,
  //   x0 / top / rh (layout), E: show E° (default true), heads: column titles (default true), alpha(row) }
  const TB = { xL: 330, xA: 360, xR: 390, xE: 600, top: 40 };
  function rowY(o, i) { return (o.top || TB.top) + (i + 0.5) * o.rh; }
  function table(g, W, H, rows, o) {
    o = Object.assign({ E: true, heads: true }, o || {});
    const p = o.p || pal(), hl = o.hl || {}, lit = !!(hl.red || hl.ox);
    o.rh = o.rh || (H - (o.top || TB.top) - 10) / rows.length;
    const fs = Math.min(18, Math.max(11, Math.round(o.rh * 0.68)));
    if (o.heads) {
      text(g, 'Oxidizing agents', TB.xL - 70, 24, p.dim, 15, 700, 'center');
      text(g, 'Reducing agents', TB.xR + 70, 24, p.dim, 15, 700, 'center');
      if (o.E) text(g, 'E° (V)', TB.xE, 24, p.dim, 15, 700, 'right');
      line(g, 20, 33, W - 20, 33, hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.25), 1.2);
    }
    rows.forEach((r, i) => {
      if (!r) return;
      const y = rowY(o, i), isR = hl.red === r, isO = hl.ox === r, a = (o.alpha ? o.alpha(r, i) : 1) * (lit && !isR && !isO ? 0.4 : 1);
      if (a <= 0.01) return;
      g.save(); g.globalAlpha *= a;
      if (isR || isO) {
        g.fillStyle = isR ? p.rowHi : p.rowOx; rrect(g, 16, y - o.rh * 0.48, TB.xE + 14 - 16, o.rh * 0.96, 6); g.fill();
        g.strokeStyle = isR ? p.red : p.ox; g.lineWidth = 2; g.stroke();
        text(g, isR ? 'reduction' : 'oxidation', 26, y + fs * 0.34, isR ? p.red : p.ox, Math.round(fs * 0.82), 700, 'left');
      }
      if (i % 2 && !isR && !isO) { g.fillStyle = hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.035); g.fillRect(16, y - o.rh / 2, TB.xE + 14 - 16, o.rh); }
      // a long side (the water rows' 10⁻⁷ M) gets smaller rather than run into the tag or the E° column
      const fit = (str, max, wt) => { let z = fs; while (z > 9 && measure(g, str, z, wt) > max) z -= 0.5; return z; };
      const wt = isR || isO ? 700 : 500, fl = fit(r.l, TB.xL - 112, wt), fr = fit(r.r, TB.xE - 56 - TB.xR, wt);
      text(g, r.l, TB.xL, y + fl * 0.34, p.ink, fl, wt, 'right');
      if (isR) arrow(g, TB.xA - 14, y, TB.xA + 14, y, p.red, 2.4, 9);
      else if (isO) arrow(g, TB.xA + 14, y, TB.xA - 14, y, p.ox, 2.4, 9);
      else text(g, '⇌', TB.xA, y + fs * 0.34, p.dim, fs, 500, 'center');
      text(g, r.r, TB.xR, y + fr * 0.34, p.ink, fr, wt, 'left');
      if (o.E) { g.save(); g.globalAlpha *= o.Ea == null ? 1 : o.Ea; text(g, EC.volts(r.E, true).replace(' V', ''), TB.xE, y + fs * 0.34, p.ink, fs, isR || isO ? 700 : 500, 'right'); g.restore(); }
      g.restore();
    });
    // the gap: a bracket from the reduction down (or up) to the oxidation, with E°cell
    if (o.gap && hl.red && hl.ox) {
      const iR = rows.indexOf(hl.red), iO = rows.indexOf(hl.ox);
      if (iR >= 0 && iO >= 0) {
        const y1 = rowY(o, iR), y2 = rowY(o, iO), x = TB.xE + 34, E = EC.ecell(hl.red, hl.ox), good = E > 0;
        const col = good ? p.right : p.wrong;
        line(g, TB.xE + 18, y1, x, y1, col, 2); line(g, TB.xE + 18, y2, x, y2, col, 2);
        if (Math.abs(y2 - y1) > 8) arrow(g, x, y2, x, y1 + (y1 < y2 ? 2 : -2), col, 2.6, 10);
        const my = (y1 + y2) / 2;
        if (o.gapE === false) label(g, p, good ? 'spontaneous' : 'not spontaneous', x + 10, my + 6, col, 16, 'left');
        else {
          label(g, p, 'E°cell = ' + EC.volts(E, true), x + 10, my + 6, col, 17, 'left');
          text(g, good ? 'spontaneous' : 'not spontaneous', x + 10, my + 28, col, 14, 700, 'left');
        }
      }
    }
  }
  // the short table, in the stage's own scene (Will it react?, E°cell)
  function tableScene(g, W, H, hl, o) {
    const p = pal(); bg(g, W, H, p);
    table(g, W, H, (o && o.list) || EC.SHORT, Object.assign({ p, hl, gap: true }, o || {}));
  }

  // ---------- From a spot plate to a table ----------
  // f: 0 our spot plate's five ions, in the order we ranked them · 1 the rest of the table fills in around them ·
  //    2 the E° values · 3 the strength arrows · 4 the species found on both sides (Fe²⁺, Sn²⁺)
  const PLATE = ['Ag⁺ + e⁻', 'Cu²⁺ + 2e⁻', 'Pb²⁺ + 2e⁻', 'Zn²⁺ + 2e⁻', 'Mg²⁺ + 2e⁻'];
  function growTable(g, W, H, f) {
    const p = pal(); bg(g, W, H, p);
    const rows = EC.SHORT, top = 44, rh = (H - top - 12) / rows.length;
    const plateI = rows.map((r, i) => PLATE.indexOf(r.l) >= 0 && !(r.l === 'Cu²⁺ + 2e⁻' && r.r !== 'Cu(s)') ? i : -1).filter(i => i >= 0);
    const k = ease(seg(f, 0, 1)), Ea = ease(seg(f, 1, 2)), arr = ease(seg(f, 2, 3)), both = ease(seg(f, 3, 4));
    const fs = Math.round(rh * 0.68);
    // headings
    g.save(); g.globalAlpha = 1 - k; text(g, 'Our spot plate', W / 2 - 40, 26, p.dim, 16, 700, 'center'); g.restore();
    g.save(); g.globalAlpha = k;
    text(g, 'Oxidizing agents', TB.xL - 70, 26, p.dim, 15, 700, 'center'); text(g, 'Reducing agents', TB.xR + 70, 26, p.dim, 15, 700, 'center');
    g.restore();
    g.save(); g.globalAlpha = Ea; text(g, 'E° (V)', TB.xE, 26, p.dim, 15, 700, 'right'); g.restore();
    rows.forEach((r, i) => {
      const pi = plateI.indexOf(i), mine = pi >= 0;
      const yEnd = top + (i + 0.5) * rh, yStart = mine ? top + (pi + 0.5) * ((H - top - 12) / plateI.length) : yEnd;
      const y = lerp(yStart, yEnd, k), a = mine ? 1 : k, size = mine ? lerp(Math.min(24, fs * 1.5), fs, k) : fs;
      if (a <= 0.01) return;
      g.save(); g.globalAlpha = a;
      if (mine) { g.fillStyle = p.rowHi; rrect(g, 16, y - rh * 0.46 * lerp(1.5, 1, k), TB.xE + 14 - 16, rh * 0.92 * lerp(1.5, 1, k), 6); g.fill(); }
      text(g, r.l, TB.xL, y + size * 0.34, p.ink, size, mine ? 700 : 500, 'right');
      text(g, '⇌', TB.xA, y + size * 0.34, p.dim, size, 500, 'center');
      text(g, r.r, TB.xR, y + size * 0.34, p.ink, size, mine ? 700 : 500, 'left');
      g.save(); g.globalAlpha *= Ea; text(g, EC.volts(r.E, true).replace(' V', ''), TB.xE, y + size * 0.34, p.ink, size, mine ? 700 : 500, 'right'); g.restore();
      g.restore();
    });
    // strength arrows down each side
    if (arr > 0.01) {
      g.save(); g.globalAlpha = arr;
      const xL = 34, xR = W - 60, y1 = top + 6, y2 = H - 18;
      arrow(g, xL, y2, xL, y1, p.accent, 3, 13);
      arrow(g, xR, y1, xR, y2, p.accent, 3, 13);
      g.save(); g.translate(xL - 14, (y1 + y2) / 2); g.rotate(-Math.PI / 2); text(g, 'stronger oxidizing agent', 0, 0, p.accent, 15, 700, 'center'); g.restore();
      g.save(); g.translate(xR + 22, (y1 + y2) / 2); g.rotate(Math.PI / 2); text(g, 'stronger reducing agent', 0, 0, p.accent, 15, 700, 'center'); g.restore();
      g.restore();
    }
    // Fe²⁺ and Sn²⁺: on both sides of the table
    if (both > 0.01) {
      const ring = (txt, rowL, side) => {
        const i = rows.findIndex(r => r.l === rowL); if (i < 0) return;
        const y = top + (i + 0.5) * rh, w = measure(g, txt, fs, 500) + 10, x = side === 'L' ? TB.xL - measure(g, rows[i].l, fs, 500) - 5 : TB.xR - 5;
        g.save(); g.globalAlpha = both; g.strokeStyle = p.accent; g.lineWidth = 2.6; rrect(g, x, y - rh * 0.5, w, rh, 8); g.stroke(); g.restore();
      };
      ring('Fe²⁺', 'Fe³⁺ + e⁻', 'R'); ring('Fe²⁺', 'Fe²⁺ + 2e⁻', 'L'); ring('Sn²⁺', 'Sn⁴⁺ + 2e⁻', 'R'); ring('Sn²⁺', 'Sn²⁺ + 2e⁻', 'L');
    }
  }

  // ---------- glass and metal ----------
  // A beaker is drawn in two passes so things can stand in it (teacher 2026-12-14: the rods must go behind the front of
  // the beaker and into the solution). back(): the shadow, the back of the glass, the far half of the rim, the liquid
  // and its surface. Then the caller draws what stands in the beaker (rods, the salt bridge, a thermometer). front():
  // the water over whatever is under the surface, the near edge of the surface, then the front glass: the near half of
  // the rim, the walls (thick glass: an outer and an inner line), the heavy base, graduation marks and one shine.
  // After private/design-refs/beaker.jpg: taller than wide, clear glass with a faint tint, a bright liquid with a lighter
  // surface, no numbers on the glass.
  function glassInk(p) {
    return p.dark
      ? { line: '#7fb4ff', inner: 'rgba(127,180,255,0.38)', fill: 'rgba(150,185,235,0.07)', front: 'rgba(190,220,255,0.04)', shine: 'rgba(255,255,255,0.2)', tick: 'rgba(207,224,255,0.75)' }
      : { line: '#1d2433', inner: 'rgba(29,36,51,0.3)', fill: 'rgba(185,212,238,0.3)', front: 'rgba(255,255,255,0.08)', shine: 'rgba(255,255,255,0.8)', tick: 'rgba(29,36,51,0.7)' };
  }
  // x, y: the left wall and the rim; surf: the liquid's surface (null: empty); liq: { col, a }
  function beakerGeo(x, y, w, h, surf, liq) {
    return { x, y, w, h, surf, liq, x1: x + w, bot: y + h, cx: x + w / 2, rx: w / 2 + 3, ry: Math.max(5, w * 0.06), r: Math.min(18, w * 0.09), wall: 4.5, base: 10 };
  }
  // the outside of the glass (k = 0) or the inside (k = the wall), open at the top
  function bodyPath(g, B, k) {
    const x = B.x + k, x1 = B.x1 - k, bot = B.bot - (k ? B.base : 0), r = Math.max(4, B.r - k * 0.6);
    g.beginPath(); g.moveTo(x, B.y); g.lineTo(x, bot - r); g.quadraticCurveTo(x, bot, x + r, bot);
    g.lineTo(x1 - r, bot); g.quadraticCurveTo(x1, bot, x1, bot - r); g.lineTo(x1, B.y);
  }
  // the liquid: from the surface down, inside the glass
  function liquidPath(g, B, top) {
    const k = B.wall, x = B.x + k, x1 = B.x1 - k, bot = B.bot - B.base, r = Math.max(4, B.r - k * 0.6);
    g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot - r); g.quadraticCurveTo(x, bot, x + r, bot);
    g.lineTo(x1 - r, bot); g.quadraticCurveTo(x1, bot, x1, bot - r); g.lineTo(x1, top); g.closePath();
  }
  function beakerBack(g, p, B) {
    const G = glassInk(p);
    g.save();
    g.fillStyle = p.dark ? 'rgba(0,0,0,0.4)' : 'rgba(29,36,51,0.1)';
    g.beginPath(); g.ellipse(B.cx + 6, B.bot + 2, B.w * 0.55, 6, 0, 0, Math.PI * 2); g.fill();
    bodyPath(g, B, 0); g.closePath(); g.fillStyle = G.fill; g.fill();
    // the far half of the rim: the back of the glass we see through the mouth
    g.lineWidth = p.dark ? 1.6 : 2; g.strokeStyle = p.dark ? G.line : hexA('#1d2433', 0.75);
    g.beginPath(); g.ellipse(B.cx, B.y, B.rx, B.ry, 0, Math.PI, Math.PI * 2); g.stroke();
    g.lineWidth = 1.2; g.strokeStyle = G.inner;
    g.beginPath(); g.ellipse(B.cx, B.y + 1, B.rx - B.wall - 2, B.ry - 1.5, 0, Math.PI, Math.PI * 2); g.stroke();
    // the liquid and its surface
    if (B.liq && B.surf != null) {
      const L = B.liq, sry = B.ry * 0.85, srx = B.w / 2 - B.wall;
      liquidPath(g, B, B.surf);
      const gr = g.createLinearGradient(0, B.surf, 0, B.bot);
      gr.addColorStop(0, hexA(L.col, L.a * 0.75)); gr.addColorStop(1, hexA(shade(L.col, -0.18), Math.min(0.95, L.a)));
      g.fillStyle = gr; g.fill();
      g.beginPath(); g.ellipse(B.cx, B.surf, srx, sry, 0, 0, Math.PI * 2);
      g.fillStyle = hexA(mix(L.col, '#ffffff', p.dark ? 0.25 : 0.45), Math.min(0.9, L.a + 0.12)); g.fill();
    }
    g.restore();
  }
  // inside(): bubbles and particles in the liquid, drawn under the water's tint
  function beakerFront(g, p, B, inside) {
    const G = glassInk(p);
    g.save();
    if (B.liq && B.surf != null) {
      // the water over everything under the surface: rods and bridge legs look wet and a little darker
      g.save(); liquidPath(g, B, B.surf); g.clip();
      if (inside) inside();
      g.fillStyle = hexA(B.liq.col, B.liq.a * 0.55); g.fillRect(B.x, B.surf, B.w, B.h);
      g.restore();
      // the near edge of the surface
      g.lineWidth = 1.6; g.strokeStyle = p.dark ? 'rgba(220,235,255,0.45)' : 'rgba(255,255,255,0.85)';
      g.beginPath(); g.ellipse(B.cx, B.surf, B.w / 2 - B.wall, B.ry * 0.85, 0, 0.05, Math.PI - 0.05); g.stroke();
    }
    // the front glass, faintly lit
    bodyPath(g, B, 0); g.closePath(); g.fillStyle = G.front; g.fill();
    // graduation marks on the near left, no numbers
    g.strokeStyle = G.tick; g.lineWidth = 1.6; g.lineCap = 'round';
    const x0 = B.x + B.wall + 7, top = B.y + B.ry + 34, bot = B.bot - B.base - 18, step = Math.max(16, (bot - top) / 8);
    for (let i = 0, y = bot; y > top; i++, y -= step) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + (i % 2 ? 10 : 20), y); g.stroke(); }
    // the shine: one long streak by the right wall, one thin one beside it
    g.fillStyle = G.shine; rrect(g, B.x1 - 20, B.y + B.ry + 16, 6, B.h - B.ry - 44, 3); g.fill();
    g.globalAlpha *= 0.6; rrect(g, B.x1 - 29, B.y + B.ry + 30, 2.5, B.h * 0.45, 1.2); g.fill(); g.globalAlpha = 1;
    // the walls: outer and inner lines show the thickness of the glass; the heavy base
    if (p.dark) { g.shadowColor = '#6fa8e8'; g.shadowBlur = 7; }
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = G.line; g.lineWidth = p.dark ? 1.8 : 2.6; bodyPath(g, B, 0); g.stroke(); g.shadowBlur = 0;
    g.strokeStyle = G.inner; g.lineWidth = 1.3; bodyPath(g, B, B.wall); g.stroke();
    // the near half of the rim: a lip band
    g.strokeStyle = G.line; g.lineWidth = p.dark ? 1.8 : 2.6;
    g.beginPath(); g.ellipse(B.cx, B.y, B.rx, B.ry, 0, 0, Math.PI); g.stroke();
    g.strokeStyle = G.inner; g.lineWidth = 1.3;
    g.beginPath(); g.ellipse(B.cx, B.y + 1, B.rx - B.wall - 2, B.ry - 1.5, 0, 0.08, Math.PI - 0.08); g.stroke();
    g.restore();
  }

  const STRIP = {
    Zn: ['#7b879a', '#d9e0ea', '#aab5c5', '#6d798c'], Cu: ['#8a4522', '#eba57a', '#c06a3a', '#7a3c1c'],
    Ag: ['#9aa1ab', '#f6f8fb', '#cdd3db', '#8b929c'], Pb: ['#4f545d', '#a3aab6', '#7a808c', '#454a52'],
    Sn: ['#8c929a', '#eceff3', '#c2c7ce', '#80868e'], Ni: ['#7e7a6f', '#e2ded3', '#b7b2a5', '#716d63'],
    Fe: ['#52565d', '#c1c5cc', '#878c94', '#484c53'], Al: ['#98a0aa', '#f4f6f9', '#cdd3da', '#8b939d'],
    Mg: ['#8f97a3', '#f1f4f8', '#c9cfd8', '#838b97'], Pt: ['#8e959c', '#f0f2f5', '#c4c9cf', '#81888f']
  };
  // a flat piece of metal, lit from the left
  function strip(g, p, el, x, y, w, h) {
    if (h <= 0) return;
    const c = STRIP[el] || STRIP.Zn, gr = g.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, c[0]); gr.addColorStop(0.28, c[1]); gr.addColorStop(0.6, c[2]); gr.addColorStop(1, c[3]);
    g.save(); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.strokeStyle = p.dark ? '#cfd8f2' : '#1d2433'; g.lineWidth = p.dark ? 1.2 : 1.6; g.strokeRect(x, y, w, h); g.restore();
  }
  // an electrode standing in a beaker: its top edge shows its thickness; under the surface it can be thinner (an anode
  // being used up). The water over it is drawn by beakerFront
  function electrode(g, p, el, x, y, w, h, surf, o) {
    o = o || {};
    const c = STRIP[el] || STRIP.Zn, bot = y + h, wet = surf != null && bot > surf;
    const top = wet ? Math.min(surf, bot) : bot;
    // the top edge: a thin lighter band, so it reads as a plate and not a line
    strip(g, p, el, x, y, w, Math.max(0, top - y));
    g.save(); g.fillStyle = c[1]; g.fillRect(x + 1, y + 1, w - 2, 3); g.restore();
    if (wet) {
      const w2 = w * (1 - (o.shrink || 0)), x2 = x + (w - w2) / 2;
      strip(g, p, el, x2, Math.max(y, surf), w2, bot - Math.max(y, surf));
      if (o.coat) coat(g, p, o.coatEl || el, x, Math.max(y, surf) + 6, w, bot - Math.max(y, surf) - 10, o.coat, o.seed || 3);
    }
    return wet;
  }
  // a metal growing a coat of its own atoms (the cathode): fine bumps down both edges
  function coat(g, p, el, x, y, w, h, k, seed) {
    if (k <= 0.01 || h <= 0) return;
    const c = STRIP[el] || STRIP.Zn;
    g.save();
    for (let i = 0; i < 46; i++) {
      const side = i % 2, yy = y + rnd(seed, i) * h, r = (1.6 + rnd(seed + 1, i) * 2.6) * k;
      g.fillStyle = i % 3 ? c[2] : c[0];
      g.beginPath(); g.arc(side ? x + w + r * 0.4 : x - r * 0.4, yy, r, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  // the voltmeter (generic, no brand): a case, a pale display, dark digits; or a DC power supply
  function meter(g, p, cx, cy, reading, kind) {
    const w = 132, h = 66, x = cx - w / 2, y = cy - h / 2;
    g.save();
    g.fillStyle = p.dark ? 'rgba(0,0,0,0.35)' : 'rgba(29,36,51,0.12)'; rrect(g, x + 3, y + 5, w, h, 12); g.fill();
    g.fillStyle = kind === 'supply' ? (p.dark ? '#3b4a7a' : '#2e4fa3') : (p.dark ? '#2a3350' : '#f2c14e');
    rrect(g, x, y, w, h, 12); g.fill(); SD.outline(g, p, 2); g.stroke(); g.shadowBlur = 0;
    g.fillStyle = p.dark ? '#0f1a12' : '#dfe9d8'; rrect(g, x + 12, y + 10, w - 24, 34, 6); g.fill();
    g.strokeStyle = p.dark ? '#5c6b88' : '#1d2433'; g.lineWidth = 1.2; g.stroke();
    // glare streaks
    g.save(); rrect(g, x + 12, y + 10, w - 24, 34, 6); g.clip(); g.strokeStyle = p.dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.45)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(x + 12, y + 40); g.lineTo(x + 26, y + 12); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 22, y + 44); g.lineTo(x + 36, y + 14); g.stroke(); g.restore();
    text(g, reading, cx + 4, y + 35, p.dark ? '#7dff9a' : '#16202e', 23, 700, 'center');
    text(g, kind === 'supply' ? 'DC power supply' : 'voltmeter', cx, y + h - 7, kind === 'supply' || p.dark ? '#ffffff' : '#1d2433', 11.5, 700, 'center');
    g.restore();
  }
  function clip(g, p, x, y) {
    g.save(); g.fillStyle = p.dark ? '#c94a4a' : '#d64545'; rrect(g, x - 9, y - 7, 18, 13, 3); g.fill();
    g.strokeStyle = p.dark ? '#ffb3b3' : '#7a1f1f'; g.lineWidth = 1.2; g.stroke(); g.restore();
  }

  // ---------- the galvanic cell ----------
  // spec: { a, c: CELLS keys (anode on the left, cathode on the right, unless spec.swap draws them the other way),
  //   bridge 0 … 1 (lowered into the beakers), run: electrons and ions moving, k 0 … 1 (how far the reaction has gone:
  //   anode thins, cathode grows, colours change), reading (the meter), kind ('volt' | 'supply'), halves (the
  //   half-reactions under each beaker), names (anode / cathode), lift 0 … 1 (the anode raised out of its solution),
  //   ring: 'a' | 'c' (a lens on that electrode's surface), flow: −1 electrons the other way (electrolytic) }
  // Drawn 440 tall.
  const CL = { wireY: 36, mx: 380, bx: [80, 470], by: 166, bw: 210, bh: 200, sx: [136, 598], sw: 26, sTop: 100, sBot: 322, surf: 210, bridgeY: 144, bl: [250, 510] };
  function cellGeom(H) { return Object.assign({}, CL, { H }); }
  // the wire path from the anode's clip, up, across through the meter, down to the cathode's
  function wirePts(G, side0) {
    const xa = G.sx[side0] + G.sw / 2, xc = G.sx[1 - side0] + G.sw / 2;
    return [[xa, G.sTop - 6], [xa, G.wireY], [xc, G.wireY], [xc, G.sTop - 6]];
  }
  function along(pts, u) {
    const L = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
    let s = u * tot;
    for (let i = 0; i < L.length; i++) { if (s <= L[i]) { const k = s / L[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } s -= L[i]; }
    return pts[pts.length - 1];
  }
  function cellScene(g, W, H, spec, t) {
    const p = pal(); bg(g, W, H, p);
    const G = cellGeom(H), CS = EC.CELLS, ka = spec.k || 0;
    const sides = spec.swap ? [spec.c, spec.a] : [spec.a, spec.c];   // left beaker, right beaker
    const anodeSide = spec.swap ? 1 : 0;
    const flow = spec.flow == null ? 1 : spec.flow;
    const bridgeIn = clamp(spec.bridge == null ? 1 : spec.bridge, 0, 1);
    // bridgeUp: px the bridge is lifted (60 takes its ends just out of the solutions), bridgeA: how visible it is
    const bridgeA = spec.bridgeA != null ? spec.bridgeA : Math.min(1, bridgeIn * 3);
    const lift = clamp(spec.lift || 0, 0, 1);
    // each beaker: its solution's own colour. Cu²⁺ fades where it is used up (cathode)
    const Bs = [0, 1].map(s => {
      const key = sides[s], C = CS[key], isA = s === anodeSide;
      let a = C.col ? 0.55 : 0.34;
      if (C.col && !isA) a = lerp(0.55, 0.24, ka);
      return beakerGeo(G.bx[s], G.by, G.bw, G.bh, G.surf, { col: C.col || p.water, a: p.dark ? a * 1.15 : a });
    });
    Bs.forEach(B => beakerBack(g, p, B));
    // what stands in the beakers: the electrodes and the salt bridge, behind the front glass
    [0, 1].forEach(s => {
      const key = sides[s], C = CS[key], isA = s === anodeSide, sx = G.sx[s], up = isA ? lift * 150 : 0;
      if (C.gas) {
        // H₂ on Pt: a glass tube over a small platinum foil, H₂ fed in at the top
        const tx = sx - 8, tw = G.sw + 16, ty = G.sTop - 18, th = G.sBot - G.sTop + 4;
        g.save(); g.fillStyle = p.dark ? 'rgba(150,185,235,0.1)' : 'rgba(225,238,250,0.6)'; g.fillRect(tx, ty, tw, th);
        SD.outline(g, p, 1.6); g.strokeRect(tx, ty, tw, th); g.shadowBlur = 0; g.restore();
        line(g, sx + G.sw / 2, G.sTop - 6, sx + G.sw / 2, G.sBot - 30, p.wire, 2);
        strip(g, p, 'Pt', sx + 4, G.sBot - 34, G.sw - 8, 26);
      } else {
        electrode(g, p, key, sx, G.sTop - up, G.sw, G.sBot - G.sTop, G.surf, { shrink: isA ? ka * 0.42 : 0, coat: isA ? 0 : ka, seed: 7 + s });
      }
    });
    // the salt bridge: an upside-down U of glass tube, cotton plugs in its ends, dipping into both solutions
    let bridgeTop = G.bridgeY;
    if (bridgeA > 0.01) {
      const drop = spec.bridgeUp != null ? spec.bridgeUp : (1 - bridgeIn) * 90, y = G.bridgeY - drop, legB = G.surf + 56 - drop, [x1, x2] = G.bl, tw = 22;
      bridgeTop = y;
      g.save(); g.globalAlpha = bridgeA;
      const path = () => { g.beginPath(); g.moveTo(x1, legB); g.lineTo(x1, y + 16); g.quadraticCurveTo(x1, y, x1 + 16, y); g.lineTo(x2 - 16, y); g.quadraticCurveTo(x2, y, x2, y + 16); g.lineTo(x2, legB); };
      g.lineCap = 'butt'; g.lineJoin = 'round';
      path(); g.strokeStyle = p.dark ? '#7fb4ff' : '#1d2433'; g.lineWidth = tw + 3; g.stroke();
      path(); g.strokeStyle = p.dark ? '#1b2a4a' : '#eef5fc'; g.lineWidth = tw - 3; g.stroke();
      path(); g.strokeStyle = p.dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.9)'; g.lineWidth = 2.5; g.translate(-5, 0); g.stroke(); g.translate(5, 0);
      [x1, x2].forEach(xx => { g.fillStyle = '#f7f4ea'; rrect(g, xx - tw / 2 + 1, legB - 12, tw - 2, 14, 4); g.fill(); g.strokeStyle = '#b8b2a0'; g.lineWidth = 1; g.stroke(); });
      // K⁺ toward the cathode, NO₃⁻ toward the anode
      if (spec.run) {
        const bpts = [[x1, legB - 16], [x1, y + 4], [x2, y + 4], [x2, legB - 16]];
        for (let i = 0; i < 6; i++) {
          const cat = i % 2 === 0, base = ((t * 0.05 + i / 6) % 1);
          let u = cat ? base : 1 - base;          // cations run from the anode end to the cathode end
          if (anodeSide === 1) u = 1 - u;
          if (flow < 0) u = 1 - u;
          const q = along(bpts, u);
          ion(g, p, cat ? 'K⁺' : 'NO₃⁻', q[0], q[1], 9.5, cat ? 'cation' : 'anion');
        }
      }
      g.restore();
    }
    // the water over everything in it, then the front of each beaker
    Bs.forEach((B, s) => beakerFront(g, p, B, () => {
      const C = CS[sides[s]];
      if (C.gas) for (let i = 0; i < 14; i++) {   // hydrogen half-cell: bubbles rising from the platinum
        const u = ((t * 0.5 + rnd(3, i)) % 1), bx = G.sx[s] + G.sw / 2 + (rnd(4, i) - 0.5) * 22, by = lerp(G.sBot - 8, G.surf - 20, u);
        g.save(); g.strokeStyle = hexA(p.dark ? '#cfe3ff' : '#1d2433', 0.5); g.lineWidth = 1; g.beginPath(); g.arc(bx, by, 2 + rnd(5, i) * 2.5, 0, Math.PI * 2); g.stroke(); g.restore();
      }
    }));
    if (bridgeA > 0.01) { g.save(); g.globalAlpha = bridgeA; text(g, 'salt bridge (KNO₃)', (G.bl[0] + G.bl[1]) / 2, bridgeTop + 40, p.dim, 15, 700, 'center'); g.restore(); }
    // wires, the meter and the electrons in the wire (only when the cell runs): anode → cathode, or the other way when pushed
    const pts = wirePts(G, anodeSide), liftY = lift * 150;
    g.save(); g.strokeStyle = p.wire; g.lineWidth = 3.4; g.lineJoin = 'round'; g.beginPath();
    pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1] - liftY)); g.stroke(); g.restore();
    if (spec.run) {
      const n = 11, sp = 0.09 * (spec.speed || 1);
      for (let i = 0; i < n; i++) {
        let u = ((t * sp + i / n) % 1 + 1) % 1; if (flow < 0) u = 1 - u;
        const q = along(pts, u); electron(g, p, q[0], q[1], 1, 6);
      }
      // one arrow each side of the meter, the e⁻ label under the left one; pointing away from the anode's side
      const xm = (G.sx[0] + G.sw / 2 + G.mx - 66) / 2, dir = (anodeSide === 0 ? 1 : -1) * flow;
      arrow(g, xm - 24 * dir, G.wireY + 18, xm + 24 * dir, G.wireY + 18, p.eLine, 2.4, 9);
      text(g, 'e⁻', xm, G.wireY + 42, p.eLine, 16, 700, 'center');
      const xm2 = (G.sx[1] + G.sw / 2 + G.mx + 66) / 2;
      arrow(g, xm2 - 24 * dir, G.wireY + 18, xm2 + 24 * dir, G.wireY + 18, p.eLine, 2.4, 9);
    }
    meter(g, p, G.mx, G.wireY, spec.reading || '0.00 V', spec.kind);
    [0, 1].forEach(s => {
      const key = sides[s], C = CS[key], isA = s === anodeSide, sx = G.sx[s], up = isA ? lift * 150 : 0, B = Bs[s];
      clip(g, p, sx + G.sw / 2, G.sTop - 6 - up);
      if (C.gas) {
        const tx = sx - 8;
        arrow(g, tx - 34, G.sTop - 4, tx - 2, G.sTop - 4, p.ink, 2, 8);
        text(g, 'H₂(g)', tx - 38, G.sTop, p.ink, 15, 700, 'right');
      }
      // names: the metal by its clip, the solution on the glass
      text(g, C.gas ? 'Pt' : key + '(s)', s === 0 ? sx - 14 : sx + G.sw + 14, G.sTop + 22 - up, p.ink, 17, 700, s === 0 ? 'right' : 'left');
      label(g, p, '1.0 M ' + (C.gas ? 'H⁺' : C.sol), B.cx + (s === 0 ? 20 : -20), B.bot - B.base - 14, p.ink, 15, 'center');
      if (spec.ring === (isA ? 'a' : 'c')) {
        g.save(); g.strokeStyle = p.accent; g.lineWidth = 3; g.setLineDash([7, 5]);
        g.beginPath(); g.arc(sx + G.sw / 2, (G.surf + G.sBot) / 2, 34, 0, Math.PI * 2); g.stroke(); g.restore();
      }
    });
    // under each beaker: anode or cathode, oxidation or reduction, and its balanced half-reaction
    if (spec.names !== false) [0, 1].forEach(s => {
      const C = CS[sides[s]], isA = s === anodeSide, cx = G.bx[s] + G.bw / 2, y = G.by + G.bh + 32;
      const ox = flow < 0 ? !isA : isA;   // electrolytic: the roles swap with the electrons
      text(g, (ox ? 'Anode' : 'Cathode') + ': ', cx - 4, y, p.ink, 18, 700, 'right');
      text(g, ox ? 'oxidation' : 'reduction', cx - 2, y, ox ? p.ox : p.red, 18, 700, 'left');
      if (spec.halves !== false) text(g, EC.halfStr(C.row, ox ? 'ox' : 'red'), cx, y + 28, p.ink, 17, 600, 'center');
    });
  }

  // ---------- one beaker, then two (From one beaker to two) ----------
  // f: 0 zinc in copper(II) sulphate in one beaker: the electrons move straight across, the solution warms ·
  //    1 the halves apart, a wire and a voltmeter, no salt bridge: 0.00 V · 2 the salt bridge in: 1.10 V · 3 out again: 0.00 V
  function splitScene(g, W, H, f, t) {
    const one = 1 - ease(seg(f, 0, 0.6));
    if (one > 0.02) {
      const p = pal(); bg(g, W, H, p);
      g.save(); g.globalAlpha = one;
      const B = beakerGeo(260, 150, 240, 240, 200, { col: '#2f7fd8', a: p.dark ? 0.6 : 0.52 });
      beakerBack(g, p, B);
      electrode(g, p, 'Zn', 352, 70, 30, 280, B.surf, { coat: 1, coatEl: 'Cu', seed: 3 });
      // a thermometer: the solution warms up
      const tx = 444, tb = B.bot - B.base - 22, rise = 40 + 20 * ((t * 0.15) % 1);
      g.fillStyle = p.dark ? '#1b2a4a' : '#ffffff'; rrect(g, tx - 6, 74, 12, tb - 74, 6); g.fill(); SD.outline(g, p, 1.6); g.stroke(); g.shadowBlur = 0;
      g.fillStyle = '#e8590c'; g.fillRect(tx - 2.5, tb - rise - 60, 5, rise + 60); circ(g, tx, tb, 9);
      beakerFront(g, p, B, () => {
        for (let i = 0; i < 8; i++) {   // electrons crossing straight from the zinc to the Cu²⁺ next to it
          const u = (t * 0.7 + i / 8) % 1, yy = B.surf + 30 + (i * 19) % 130;
          electron(g, p, 384 + u * 26, yy, Math.sin(u * Math.PI), 4.5);
        }
      });
      text(g, 'Zn(s)', 340, 96, p.ink, 17, 700, 'right');
      label(g, p, 'CuSO₄(aq)', B.cx, B.bot - B.base - 14, p.ink, 15, 'center');
      g.restore();
      if (one > 0.98) return;
    }
    // the cell, fading in
    g.save(); g.globalAlpha = 1 - one;
    // step 1: two beakers and a wire, 0.00 V. Step 2: the salt bridge fades in above the beakers and is lowered into
    // both solutions; once it is in, the cell runs at 1.10 V.
    const fadeIn = ease(seg(f, 1.05, 1.35)), down = ease(seg(f, 1.25, 1.85));
    const up = (1 - down) * 60, on = down > 0.99;
    cellScene(g, W, H, { a: 'Zn', c: 'Cu', bridgeA: fadeIn, bridgeUp: up, run: on, reading: on ? '1.10 V' : '0.00 V', k: 0, names: on, halves: on }, t);
    g.restore();
  }

  // ---------- the electrode surface as particles ----------
  // st: { side: 'a' | 'c', el: metal, ion: label, anion: label }. Kept between frames in st.sim.
  const ZM = { rows: 7, cols: 5, R: 17, gap: 36, x0: 40, y0: 52 };
  function zoomInit(st) {
    const sim = { atoms: [], ions: [], t: 0, next: 0.8, moved: 0, ev: [], e: [], eNext: 0 };
    for (let c = 0; c < ZM.cols; c++) for (let r = 0; r < ZM.rows; r++) sim.atoms.push({ c, r, on: true, a: 1, rr: 1 });
    // the cathode: electrons from the wire wait on the outside of the metal, one beside each row of atoms
    if (st.side === 'c') for (let r = 0; r < ZM.rows; r++) { const [x, y] = eSlot(sim, r); sim.e.push({ x, y, slot: r, state: 'wait' }); }
    for (let i = 0; i < 9; i++) sim.ions.push({ x: 330 + rnd(1, i) * 380, y: 50 + rnd(2, i) * 250, vx: (rnd(3, i) - 0.5) * 30, vy: (rnd(4, i) - 0.5) * 30, kind: i < 5 && st.side === 'c' ? 'cat' : i < 2 ? 'cat' : 'an', state: 'free' });
    st.sim = sim; return sim;
  }
  function site(c, r) { return [ZM.x0 + c * ZM.gap + (r % 2) * ZM.gap * 0.5, ZM.y0 + r * ZM.gap * 0.87]; }
  // where an electron waits beside row r: just outside the last atom in that row
  function eSlot(sim, r) {
    let x = ZM.x0;
    sim.atoms.forEach(q => { if (q.on && q.r === r) x = Math.max(x, site(q.c, r)[0]); });
    return [x + ZM.R + 7, site(0, r)[1]];
  }
  function zoomScene(g, W, H, st, t, dt) {
    const p = pal(); bg(g, W, H, p);
    const sim = st.sim || zoomInit(st), A_ = st.side === 'a';
    dt = Math.min(dt || 0.016, 0.05); sim.t += dt;
    // the solution
    g.save(); g.fillStyle = hexA(st.col || p.water, p.dark ? 0.28 : 0.22); g.fillRect(0, 0, W, H - 54); g.restore();
    // surface column: the rightmost column with atoms in it (anode) or the next column to fill (cathode)
    const colsOn = c => sim.atoms.filter(q => q.c === c && q.on);
    let surfC = 0; for (let c = 0; c < 12; c++) if (colsOn(c).length) surfC = c;
    // events
    sim.next -= dt;
    if (sim.next <= 0 && !sim.ev.length) {
      sim.next = 1.7;
      if (A_) {
        const cand = colsOn(surfC);
        if (cand.length) { const q = cand[Math.floor(rnd(sim.moved + 5, 1) * cand.length)]; sim.ev.push({ type: 'leave', q, u: 0 }); }
      } else {
        const free = sim.ions.filter(i => i.kind === 'cat' && i.state === 'free');
        // the next spot to fill: the column after the surface, top to bottom
        let tc = surfC + 1, tr = 0;
        const half = colsOn(surfC).length < ZM.rows && surfC >= ZM.cols;
        if (half) { tc = surfC; tr = colsOn(surfC).length; } else tr = 0;
        const waiting = sim.e.filter(e => e.state === 'wait').length;
        if (free.length && waiting >= 2) { const i = free.slice().sort((u, v) => u.x - v.x)[0];   // the nearest ion goes first
          i.state = 'go'; i.to = site(tc, tr); sim.ev.push({ type: 'arrive', i, c: tc, r: tr, ph: 'move', k: 0 }); }
      }
    }
    // the metal: its atoms; the wire leaving from the top
    const wireX = ZM.x0 + 30;
    line(g, wireX, 0, wireX, ZM.y0 - 20, p.wire, 4);
    sim.atoms.forEach(q => { if (!q.on) return; const [x, y] = site(q.c, q.r); metalAtom(g, p, st.el, x, y, ZM.R * q.rr, q.a); });
    // ions move about
    sim.ions.forEach(i => {
      if (i.state === 'free') {
        i.x += i.vx * dt; i.y += i.vy * dt;
        i.vx += (rnd(i.x | 0, i.y | 0) - 0.5) * 40 * dt; i.vy += (rnd(i.y | 0, i.x | 0) - 0.5) * 40 * dt;
        const sp = Math.hypot(i.vx, i.vy); if (sp > 40) { i.vx *= 40 / sp; i.vy *= 40 / sp; }
        const minX = site(surfC, 0)[0] + 50;
        if (i.x < minX) { i.x = minX; i.vx = Math.abs(i.vx); } if (i.x > W - 20) { i.x = W - 20; i.vx = -Math.abs(i.vx); }
        if (i.y < 24) { i.y = 24; i.vy = Math.abs(i.vy); } if (i.y > H - 80) { i.y = H - 80; i.vy = -Math.abs(i.vy); }
      } else if (i.state === 'go') {
        // straight to the empty spot beside the metal, slowing as it gets there, until it touches the atoms around it
        const dx = i.to[0] - i.x, dy = i.to[1] - i.y, d = Math.hypot(dx, dy), v = Math.max(26, Math.min(110, d * 2.2)) * dt;
        if (d <= v) { i.x = i.to[0]; i.y = i.to[1]; i.state = 'there'; } else { i.x += dx / d * v; i.y += dy / d * v; }
      }
      if (i.state !== 'gone') ion(g, p, i.kind === 'cat' ? st.ion : st.anion, i.x, i.y, i.kind === 'cat' ? 14 : 16, i.kind === 'cat' ? 'cation' : 'anion', i.a);
    });
    // the event in progress
    const ev = sim.ev[0];
    if (ev) {
      ev.u += dt / 1.5;
      const [x, y] = ev.type === 'leave' ? site(ev.q.c, ev.q.r) : site(ev.c, ev.r);
      if (ev.type === 'leave') {
        // two electrons leave the atom into the metal and up toward the wire; the atom, now an ion, moves off
        const k = ease(clamp(ev.u / 0.55, 0, 1));
        [0, 1].forEach(j => { const ex = lerp(x, wireX, k), ey = lerp(y + (j ? 6 : -6), ZM.y0 - 24, k); electron(g, p, ex, ey, 1 - seg(ev.u, 0.6, 0.75), 5.5); });
        ev.q.rr = lerp(1, 0.82, k);
        if (ev.u >= 0.55 && ev.q.on) {
          ev.q.on = false;
          sim.ions.push({ x, y, vx: 34, vy: (rnd(ev.q.c, ev.q.r) - 0.5) * 30, kind: 'cat', state: 'free' });
        }
        if (ev.u >= 1) { sim.ev.shift(); sim.moved++; }
      } else {
        // the ion moves in until it touches the metal; the two electrons waiting nearest it move onto it; then it is a
        // Cu atom, part of the metal, in the same spot
        const i = ev.i;
        if (ev.ph === 'move' && i.state === 'there') {
          ev.es = sim.e.filter(e => e.state === 'wait').sort((a, b) => Math.hypot(a.x - i.x, a.y - i.y) - Math.hypot(b.x - i.x, b.y - i.y)).slice(0, 2);
          ev.es.forEach((e, j) => { e.state = 'take'; e.fx = e.x; e.fy = e.y; e.dy = j ? 5 : -5; });
          ev.ph = 'take'; ev.k = 0;
        } else if (ev.ph === 'take') {
          ev.k = Math.min(1, ev.k + dt / 0.7);
          const k = ease(ev.k);
          ev.es.forEach(e => { e.x = lerp(e.fx, i.x, k); e.y = lerp(e.fy, i.y + e.dy, k); e.a = 1 - seg(ev.k, 0.8, 1); });
          if (ev.k >= 1) {
            sim.e = sim.e.filter(e => ev.es.indexOf(e) < 0);
            let q = sim.atoms.find(a => a.c === ev.c && a.r === ev.r);
            if (!q) { q = { c: ev.c, r: ev.r }; sim.atoms.push(q); }
            Object.assign(q, { on: true, a: 0, rr: 14 / ZM.R, grow: true });
            ev.q = q; ev.ph = 'become'; ev.k = 0;
          }
        } else if (ev.ph === 'become') {
          ev.k = Math.min(1, ev.k + dt / 0.55);
          const k = ease(ev.k);
          ev.q.a = k; ev.q.rr = lerp(14 / ZM.R, 1, k); i.a = 1 - k;
          if (ev.k >= 1) {
            i.state = 'gone'; ev.q.a = 1; ev.q.rr = 1; ev.q.grow = false;
            // a new Cu²⁺ comes in from the right, so the solution never runs out in this small window
            sim.ions.push({ x: W - 20, y: 60 + rnd(sim.moved, 3) * 220, vx: -20, vy: 0, kind: 'cat', state: 'free' });
            sim.ev.shift(); sim.moved++;
          }
        }
      }
    }
    if (!A_) {
      sim.eNext -= dt;
      const used = new Set(sim.e.filter(e => e.state !== 'take').map(e => e.slot));
      if (sim.eNext <= 0 && used.size < ZM.rows) {
        // the next electron down the wire goes to an empty place on the surface, nearest the top first
        let r = 0; while (used.has(r)) r++;
        sim.e.push({ x: wireX, y: ZM.y0 - 24, fx: wireX, fy: ZM.y0 - 24, slot: r, state: 'come', k: 0 });
        sim.eNext = 0.5;
      }
      sim.e.forEach((e, n) => {
        const [sx, sy] = eSlot(sim, e.slot);
        if (e.state === 'come') {
          e.k = Math.min(1, e.k + dt / 1.1); const k = ease(e.k);
          e.x = lerp(e.fx, sx, k); e.y = lerp(e.fy, sy, k);
          if (e.k >= 1) e.state = 'wait';
        } else if (e.state === 'wait') {
          // stays at the surface; moves out with it as the metal grows
          e.x = lerp(e.x, sx, Math.min(1, dt * 5)); e.y = lerp(e.y, sy, Math.min(1, dt * 5));
        }
        const jig = e.state === 'wait' ? Math.sin(sim.t * 3 + n * 1.7) * 1.5 : 0;
        electron(g, p, e.x + jig, e.y, e.a == null ? 1 : e.a, 5.5);
      });
    }
    sim.atoms.forEach(q => { if (q.on && q.rr < 1 && !q.grow) q.rr = Math.min(1, q.rr + dt * 0.6); });
    sim.ions = sim.ions.filter(i => i.state !== 'gone' && i.x < W + 40);
    // too many: the anode's ions drift out of view; start again after three columns
    if (A_) { const cats = sim.ions.filter(i => i.kind === 'cat'); if (cats.length > 9) { const o = cats[0]; o.vx = 60; if (o.x > W - 24) sim.ions.splice(sim.ions.indexOf(o), 1); } }
    if (sim.moved >= ZM.rows * 3 && !sim.ev.length) zoomInit(st);
    // arrows and words at the top of the metal: electrons to or from the wire
    arrow(g, wireX + 18, A_ ? ZM.y0 - 22 : 8, wireX + 18, A_ ? 8 : ZM.y0 - 22, p.eLine, 2.4, 9);
    text(g, A_ ? 'e⁻ to the wire' : 'e⁻ from the wire', wireX + 32, 24, p.eLine, 15, 700, 'left');
    // the half-reaction, along the bottom
    g.save(); g.fillStyle = p.panel; g.fillRect(0, H - 54, W, 54); g.restore();
    const row = EC.CELLS[st.key].row;
    text(g, (A_ ? 'Anode: ' : 'Cathode: '), W / 2 - 150, H - 20, p.ink, 19, 700, 'right');
    text(g, A_ ? 'oxidation' : 'reduction', W / 2 - 150, H - 20, A_ ? p.ox : p.red, 19, 700, 'left');
    text(g, EC.halfStr(row, A_ ? 'ox' : 'red'), W / 2 - 40, H - 20, p.ink, 19, 700, 'left');
  }

  // ---------- copper and two acids (Hebden V.1) ----------
  // u: seconds since Start (null: not started). HCl: nothing. HNO₃: gas at the copper, brown above, green-blue solution.
  // Drawn 350 tall.
  function acidScene(g, W, H, u) {
    const p = pal(); bg(g, W, H, p);
    const k = u == null ? 0 : clamp(u / 9, 0, 1);
    [[120, 'HCl(aq)', false], [450, 'HNO₃(aq)', true]].forEach(([x, name, hot]) => {
      const w = 190, B = beakerGeo(x, 110, w, 220, 160, { col: hot ? mix(p.water, '#2a9d8f', k * 0.9) : p.water, a: hot ? lerp(0.34, 0.58, k) : 0.34 });
      const sx = B.cx - 30, bot = 282 - (hot ? k * 30 : 0);
      beakerBack(g, p, B);
      electrode(g, p, 'Cu', sx, 52, 28, bot - 52, B.surf);
      beakerFront(g, p, B, () => {
        if (hot && u != null) for (let i = 0; i < 26; i++) {   // bubbles from the copper
          const uu = ((u * 0.55 + rnd(9, i)) % 1), bx = sx + 15 + (rnd(8, i) - 0.5) * 36, by = lerp(bot - 6, B.surf, uu);
          g.save(); g.strokeStyle = hexA(p.dark ? '#cfe3ff' : '#1d2433', 0.55); g.lineWidth = 1; g.beginPath(); g.arc(bx, by, 1.6 + rnd(7, i) * 2.4, 0, Math.PI * 2); g.stroke(); g.restore();
        }
      });
      // brown gas over the HNO₃
      if (hot && k > 0.02) {
        g.save();
        for (let i = 0; i < 18; i++) {
          const uu = ((u * 0.12 + rnd(2, i)) % 1), gx = x + 20 + rnd(3, i) * (w - 40) + Math.sin(u + i) * 8, gy = B.surf - 10 - uu * 110;
          const gr = g.createRadialGradient(gx, gy, 0, gx, gy, 30);
          gr.addColorStop(0, hexA('#9a4a1c', 0.32 * k * (1 - uu))); gr.addColorStop(1, hexA('#9a4a1c', 0));
          g.fillStyle = gr; g.fillRect(gx - 30, gy - 30, 60, 60);
        }
        g.restore();
      }
      text(g, 'Cu(s)', sx - 10, 74, p.ink, 17, 700, 'right');
      label(g, p, name, B.cx + 26, B.bot - B.base - 18, p.ink, 17, 'center');
    });
  }

  // ---------- running down (Cells run down) ----------
  // s 0 … 1: the run. Left: an E° scale with the two half-reactions moving toward each other. Right: E against time.
  function rundownScene(g, W, H, s) {
    const p = pal(); bg(g, W, H, p);
    const r = EC.rundown(s);
    // the scale
    const x0 = 60, x1 = 330, yTop = 40, yBot = H - 40, Emax = 0.5, Emin = -1.0;
    const Y = E => lerp(yTop, yBot, (Emax - E) / (Emax - Emin));
    line(g, x0, yTop, x0, yBot, p.ink, 2);
    [0.4, 0, -0.4, -0.8].forEach(E => { line(g, x0 - 5, Y(E), x0, Y(E), p.ink, 1.6); text(g, EC.fix(E, 1), x0 - 9, Y(E) + 5, p.dim, 13, 600, 'right'); });
    text(g, 'E (V)', x0, yTop - 14, p.dim, 14, 700, 'center');
    const yR = Y(r.Ered), yO = Y(r.Eox);
    line(g, x0 + 10, yR, x1, yR, p.red, 3); line(g, x0 + 10, yO, x1, yO, p.ox, 3);
    text(g, 'Cu²⁺ + 2e⁻ → Cu', x0 + 16, yR - 8, p.red, 15, 700, 'left');
    text(g, 'Zn → Zn²⁺ + 2e⁻', x0 + 16, yO + (yO > yR ? 20 : -8), p.ox, 15, 700, 'left');
    if (yO - yR > 18) { arrow(g, x1 - 30, yO - 2, x1 - 30, yR + 2, p.ink, 2.4, 10); label(g, p, 'E = ' + EC.volts(r.E), x1 - 40, (yR + yO) / 2 + 6, p.ink, 16, 'right'); }
    // the graph
    const gx = 400, gw = 330, gy = 40, gh = H - 100;
    line(g, gx, gy, gx, gy + gh, p.ink, 2); line(g, gx, gy + gh, gx + gw, gy + gh, p.ink, 2);
    [0, 0.5, 1.0].forEach(E => { const yy = gy + gh - E / 1.2 * gh; line(g, gx - 5, yy, gx, yy, p.ink, 1.5); text(g, EC.fix(E, 1), gx - 9, yy + 5, p.dim, 13, 600, 'right'); });
    text(g, 'E (V)', gx, gy - 14, p.dim, 14, 700, 'center');
    text(g, 'time', gx + gw / 2, gy + gh + 30, p.dim, 14, 700, 'center');
    g.save(); g.strokeStyle = p.accent; g.lineWidth = 3; g.beginPath();
    const N = 120;
    for (let i = 0; i <= N; i++) { const ss = i / N * s, e = EC.rundown(ss).E, xx = gx + ss * gw, yy = gy + gh - e / 1.2 * gh; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
    g.stroke(); g.restore();
    const cx = gx + s * gw, cy = gy + gh - r.E / 1.2 * gh; g.fillStyle = p.accent; circ(g, cx, cy, 5);
    // the two concentrations
    text(g, '[Cu²⁺] = ' + (r.cu > 0.01 ? EC.fix(r.cu, 2) + ' M' : EC.sci(r.cu, 1) + ' M'), gx + gw, H - 32 + 22, p.red, 14, 700, 'right');
    text(g, '[Zn²⁺] = ' + EC.fix(r.zn, 2) + ' M', gx, H - 32 + 22, p.ox, 14, 700, 'left');
  }

  // ===================== Part 5.3: electrolytic cells =====================
  const noConc = s => String(s).replace(/\(10⁻⁷.M\)/g, '');   // water's rows: the 10⁻⁷ M is on the table, not in the working
  const PINK = '#ff3d9a', IODINE = '#b8741a', CHLORINE = '#c4d65a', I2MOL = '#7d4b8f';

  // ---------- Which reaction goes first? (Hebden V.10) ----------
  // L: EcChem.electro(species). f: 1 every species that could be reduced (left) or oxidized (right) is marked ·
  //    2 look down the left side: the first one is reduced · 3 look up the right side: the first one is oxidized ·
  //    4 the gap between them
  function preferScene(g, W, H, L, f, list) {
    const p = pal(); bg(g, W, H, p);
    const rows = list, top = TB.top, rh = (H - top - 10) / rows.length, fs = Math.min(18, Math.max(11, Math.round(rh * 0.68)));
    const mark = ease(seg(f, 0, 0.8)), down = ease(seg(f, 1, 1.85)), up = ease(seg(f, 2, 2.85));
    const hl = { red: f >= 1.85 ? L.red : null, ox: f >= 2.85 ? L.ox : null };
    table(g, W, H, rows, { p, hl, gap: f >= 3.5, gapE: false, alpha: (r) => hl.red || hl.ox ? 1 : 1 });
    const Y = i => top + (i + 0.5) * rh;
    // the candidates: a tint behind each species that could react, before either is picked
    if (mark > 0.01) rows.forEach((r, i) => {
      if (r === hl.red || r === hl.ox) return;
      const y = Y(i);
      if (L.reds.indexOf(r) >= 0) { const w = measure(g, r.l, fs, 500); g.save(); g.globalAlpha = mark * 0.9; g.strokeStyle = p.red; g.lineWidth = 2; g.setLineDash([5, 4]); rrect(g, TB.xL - w - 6, y - rh * 0.45, w + 12, rh * 0.9, 5); g.stroke(); g.restore(); }
      if (L.oxs.indexOf(r) >= 0) { const w = measure(g, r.r, fs, 500); g.save(); g.globalAlpha = mark * 0.9; g.strokeStyle = p.ox; g.lineWidth = 2; g.setLineDash([5, 4]); rrect(g, TB.xR - 6, y - rh * 0.45, w + 12, rh * 0.9, 5); g.stroke(); g.restore(); }
    });
    // look down the left side, then up the right
    const iR = rows.indexOf(L.red), iO = rows.indexOf(L.ox);
    if (down > 0.01 && iR >= 0) { const y2 = lerp(top + 4, Y(iR), down); if (y2 - top > 14) arrow(g, 8, top + 2, 8, y2, p.red, 3, 10); }
    if (up > 0.01 && iO >= 0) { const y2 = lerp(H - 8, Y(iO), up), x = TB.xE + 26; if (f < 3.5 && H - 8 - y2 > 14) arrow(g, x, H - 8, x, y2, p.ox, 3, 10); }
  }

  // ---------- every possible half-reaction, and the voltage each pair needs (Hebden V.13) ----------
  // Found on the table first (teacher, 2026-12-15): rows is the table from one row above the highest half-reaction that
  // could happen to one row below the lowest. L: EcChem.electro(species). Step 1 marks each species that could be
  // reduced (left, teal), step 2 each that could be oxidized (right, orange). Step 3 fades the table away and the
  // possible half-reactions slide out into a list of their own, each written the way it would run, at its E°: the
  // oxidations and the reductions, with a bracket for every pair and the voltage it needs. Step 4 lights the pair needing
  // the least. With L.exc (Cl⁻ or Br⁻ in water), step 5 shows the overpotential effect: the halide's oxidation drops from its E° to
  // just under water's oxidation (a dashed outline stays where it was), and its pair with water's reduction lights up.
  function ladderScene(g, W, H, L, f, rows) {
    const p = pal(); bg(g, W, H, p);
    const aRed = ease(seg(f, 0, 0.8)), aOx = ease(seg(f, 1, 1.8)), mv = ease(seg(f, 2, 2.55)), aPair = ease(seg(f, 2.45, 2.95));
    const aBest = ease(seg(f, 3, 3.8)), aExc = L.exc ? ease(seg(f, 4, 4.8)) : 0;
    const isRed = r => L.reds.indexOf(r) >= 0, isOx = r => L.oxs.indexOf(r) >= 0;
    const ttop = TB.top, rh = (H - ttop - 10) / rows.length, fs = Math.min(18, Math.max(11, Math.round(rh * 0.68))), TY = r => ttop + (rows.indexOf(r) + 0.5) * rh;
    // ---- the table, with the candidates marked; it fades as they move out ----
    if (mv < 0.999) {
      g.save(); g.globalAlpha = 1 - mv;
      table(g, W, H, rows, { p, rh, alpha: r => isRed(r) || isOx(r) ? 1 : lerp(1, 0.45, aRed) });
      rows.forEach(r => {
        const y = TY(r);
        if (isRed(r) && aRed > 0.01) { const w = Math.min(measure(g, r.l, fs, 500), TB.xL - 112); g.save(); g.globalAlpha *= aRed; g.strokeStyle = p.red; g.lineWidth = 2; g.setLineDash([5, 4]); rrect(g, TB.xL - w - 6, y - rh * 0.45, w + 12, rh * 0.9, 5); g.stroke(); g.restore(); }
        if (isOx(r) && aOx > 0.01) { const w = Math.min(measure(g, r.r, fs, 500), TB.xE - 56 - TB.xR); g.save(); g.globalAlpha *= aOx; g.strokeStyle = p.ox; g.lineWidth = 2; g.setLineDash([5, 4]); rrect(g, TB.xR - 6, y - rh * 0.45, w + 12, rh * 0.9, 5); g.stroke(); g.restore(); }
      });
      g.restore();
    }
    if (mv <= 0.001) return;
    // ---- the possible half-reactions on their own, at their E°, kept apart enough to read ----
    const items = L.oxs.map(r => ({ r, kind: 'ox' })).concat(L.reds.map(r => ({ r, kind: 'red' })))
      .sort((a, b) => b.r.E - a.r.E || (a.kind === 'ox' ? -1 : 1));
    const top = 64, bot = H - 34, sep = 44, Emax = items[0].r.E, Emin = items[items.length - 1].r.E;
    const ys = items.map(it => Emax === Emin ? top : top + (Emax - it.r.E) / (Emax - Emin) * (bot - top));
    for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + sep);
    if (ys[ys.length - 1] > bot) { ys[ys.length - 1] = bot; for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - sep); }
    // the pairs: every oxidation with every reduction, the least voltage first (nearest the rows)
    const pairs = [];
    items.forEach((a, i) => { if (a.kind !== 'ox') return; items.forEach((b, j) => { if (b.kind === 'red') pairs.push({ i, j, V: Math.round((a.r.E - b.r.E) * 100) / 100 }); }); });
    pairs.sort((a, b) => a.V - b.V);
    const best = pairs[0], chosen = L.exc ? pairs.find(q => items[q.i].r === L.ox && items[q.j].r === L.red) : best;
    const lit = aExc > 0.5 ? chosen : best;
    g.save(); g.globalAlpha = mv;
    text(g, 'Possible half-reactions', 24, 30, p.dim, 16, 700, 'left');
    text(g, 'E° (V)', 512, 30, p.dim, 16, 700, 'right');
    line(g, 16, 42, W - 16, 42, hexA(p.dark ? '#cfd8f2' : '#1d2433', 0.25), 1.2);
    g.restore();
    if (aPair > 0.01) { g.save(); g.globalAlpha = aPair; text(g, 'Voltage needed', 545 + Math.min(4, pairs.length) * 46 / 2, 30, p.dim, 16, 700, 'center'); g.restore(); }
    // where each row is now: sliding out of the table, then (the exception) Cl⁻'s oxidation dropping under water's
    const yNow = items.map((it, k) => lerp(TY(it.r), ys[k], mv));
    const kc = L.exc ? items.findIndex(it => it.r === L.ox && it.kind === 'ox') : -1, kw = L.exc ? items.findIndex(it => it.r === L.exc && it.kind === 'ox') : -1;
    if (kc >= 0 && kw >= 0 && aExc > 0) {
      const below = ys.filter((y, k) => k !== kc && y > ys[kw]), next = below.length ? Math.min(...below) : bot + sep;
      const to = Math.min(ys[kw] + sep + 4, (ys[kw] + next) / 2);
      yNow[kc] = lerp(ys[kc], to, ease(aExc));
      // where it was: a dashed outline, named, and an arrow down to where it acts
      g.save(); g.globalAlpha = Math.min(1, aExc * 1.5);
      g.strokeStyle = p.ox; g.lineWidth = 2; g.setLineDash([6, 5]); rrect(g, 16, ys[kc] - 17, 512, 34, 7); g.stroke(); g.setLineDash([]);
      text(g, 'overpotential effect', 272, ys[kc] + 7, p.ox, 18, 700, 'center');
      if (yNow[kc] - ys[kc] > 40) arrow(g, 538, ys[kc] + 4, 538, yNow[kc] - 4, p.ox, 3, 11);
      g.restore();
    }
    const order = items.map((it, k) => k).filter(k => k !== kc).concat(kc >= 0 ? [kc] : []);   // the moving row on top
    order.forEach(k => {
      const it = items[k], y = yNow[k], red = it.kind === 'red', col = red ? p.red : p.ox;
      const inBest = aBest > 0.01 && (k === lit.i || k === lit.j);
      const dim = aBest > 0.01 && !inBest ? lerp(1, 0.38, aBest) : 1;
      g.save(); g.globalAlpha = mv * dim;
      g.fillStyle = red ? p.rowHi : p.rowOx; rrect(g, 16, y - 17, 512, 34, 7); g.fill();
      if (k === kc && aExc > 0.01) { g.fillStyle = p.stage; g.globalAlpha = mv * dim * aExc; rrect(g, 16, y - 17, 512, 34, 7); g.fill(); g.globalAlpha = mv * dim; g.fillStyle = p.rowOx; g.fill(); }   // opaque as it passes the water row
      if (inBest) { g.strokeStyle = col; g.lineWidth = 2.4; g.stroke(); }
      text(g, red ? 'reduction' : 'oxidation', 26, y + 6, col, 16, 700, 'left');
      text(g, noConc(EC.halfStr(it.r, it.kind)), 122, y + 7, p.ink, 19, inBest ? 700 : 600, 'left');
      text(g, EC.volts(it.r.E, true).replace(' V', ''), 512, y + 7, p.ink, 19, inBest ? 700 : 600, 'right');
      g.restore();
    });
    // the brackets; in the exception, all but Cl⁻ with water's reduction fade away, and that one follows the Cl⁻ row
    if (aPair > 0.01) pairs.slice(0, 4).forEach((q, n) => {
      const x = 548 + n * 46, y1 = yNow[q.i], y2 = yNow[q.j], on = aBest > 0.01 && q === lit;
      let a = aPair * (aBest > 0.01 && !on ? lerp(1, 0.35, aBest) : 1);
      if (aExc > 0.01 && q !== chosen) a *= 1 - aExc * 0.85;
      const col = on ? p.accent : p.dim;
      g.save(); g.globalAlpha = a;
      line(g, x - 8, y1, x, y1, col, 2); line(g, x - 8, y2, x, y2, col, 2); line(g, x, y1, x, y2, col, on ? 3.2 : 2);
      label(g, p, EC.fix(q.V, 2), x, (y1 + y2) / 2 + 6, col, on ? 17 : 15, 'center');
      g.restore();
    });
  }

  // ---------- the electrolytic cell ----------
  // One container, two electrodes, a DC power supply pushing electrons from the anode round to the cathode.
  // spec: { vessel: 'beaker' | 'crucible' (molten salt), liq: { col, a }, sol: its label, cat / an: { el, label, key },
  //   ions: [cation, anion] moving toward the cathode and the anode, cp: what forms at the cathode ('H2', 'Na', 'Cu'),
  //   ap: at the anode ('I2', 'Cl2', 'O2', 'Cu'), pheno: the solution has phenolphthalein, u: seconds since the
  //   supply was turned on (null: off), reading }. The cathode is on the left. Drawn 440 tall.
  const EL = { wireY: 44, mx: 380, bx: 175, by: 168, bw: 410, bh: 204, surf: 214, ex: [230, 504], ew: 26, eTop: 108, eBot: 338 };
  STRIP.C = ['#24262b', '#7a7f89', '#4a4e57', '#1f2125'];
  const BRASS = ['#86661c', '#f3d98a', '#c9a43e', '#765816'];
  function bubbles(g, p, x, w, yBot, yTop, t, n, seed, col, a) {
    for (let i = 0; i < n; i++) {
      const u = ((t * 0.45 + rnd(seed, i)) % 1), bx = x + rnd(seed + 1, i) * w + Math.sin(t * 2 + i) * 2, by = lerp(yBot, yTop, u);
      g.save(); g.globalAlpha *= (a == null ? 1 : a) * Math.min(1, u * 6);
      g.strokeStyle = col || hexA(p.dark ? '#cfe3ff' : '#1d2433', 0.55); g.lineWidth = 1.2;
      g.beginPath(); g.arc(bx, by, 1.8 + rnd(seed + 2, i) * 2.6, 0, Math.PI * 2); g.stroke(); g.restore();
    }
  }
  // a key hanging from the clip on a short wire, its bow and blade under the surface; coat 0 … 1 turns it copper
  function key(g, p, x, top, surf, bot, coatK) {
    const cx = x + EL.ew / 2, by = surf + 34, br = 25, c = coatK > 0 ? BRASS.map(h => mix(h, STRIP.Cu[BRASS.indexOf(h)], Math.min(1, coatK * 1.4))) : BRASS;
    line(g, cx, top, cx, by - br, p.wire, 2.4);
    g.save();
    // the bow: a thick ring
    g.strokeStyle = c[2]; g.lineWidth = 12; g.beginPath(); g.arc(cx, by, br - 6, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = p.dark ? '#cfd8f2' : '#1d2433'; g.lineWidth = 1.4; g.beginPath(); g.arc(cx, by, br + 0.5, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(cx, by, br - 12.5, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = c[1]; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, by, br - 6, Math.PI * 0.9, Math.PI * 1.4); g.stroke();
    // the blade and its teeth
    const bw = 15, y0 = by + br - 2, y1 = bot + 14, gr = g.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0);
    gr.addColorStop(0, c[0]); gr.addColorStop(0.3, c[1]); gr.addColorStop(0.65, c[2]); gr.addColorStop(1, c[3]);
    g.fillStyle = gr; g.beginPath(); g.moveTo(cx - bw / 2, y0); g.lineTo(cx + bw / 2, y0);
    const teeth = [[0.58, 11], [0.7, 6], [0.8, 12]];
    teeth.forEach(([k, d]) => { const yy = lerp(y0, y1, k); g.lineTo(cx + bw / 2, yy - 6); g.lineTo(cx + bw / 2 + d, yy - 3); g.lineTo(cx + bw / 2 + d, yy + 3); g.lineTo(cx + bw / 2, yy + 6); });
    g.lineTo(cx + bw / 2, y1 - 6); g.lineTo(cx, y1); g.lineTo(cx - bw / 2, y1 - 6); g.closePath(); g.fill();
    g.strokeStyle = p.dark ? '#cfd8f2' : '#1d2433'; g.lineWidth = 1.4; g.stroke();
    g.restore();
    if (coatK > 0.02) coat(g, p, 'Cu', cx - bw / 2, y0 + 4, bw, (y1 - y0) * 0.45, coatK * 0.7, 11);
  }
  // a ceramic crucible, drawn cut in half so the molten salt and the electrodes show; heated from below
  function crucible(g, p, B, inside) {
    const x = B.x, y = B.y, w = B.w, h = B.h, wall = 16, taper = 22;
    const outer = () => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + taper, y + h); g.lineTo(x + w - taper, y + h); g.lineTo(x + w, y); };
    const inner = () => { g.beginPath(); g.moveTo(x + wall, y); g.lineTo(x + taper + wall * 0.7, y + h - wall); g.lineTo(x + w - taper - wall * 0.7, y + h - wall); g.lineTo(x + w - wall, y); g.closePath(); };
    // the heat under it
    const hg = g.createRadialGradient(x + w / 2, y + h + 18, 6, x + w / 2, y + h + 18, w * 0.5);
    hg.addColorStop(0, hexA('#ff7a1a', p.dark ? 0.55 : 0.45)); hg.addColorStop(1, hexA('#ff7a1a', 0));
    g.fillStyle = hg; g.fillRect(x - 20, y + h - 30, w + 40, 80);
    // the walls, the dark inside, the melt
    outer(); g.closePath(); g.fillStyle = p.dark ? '#cfc6b8' : '#ebe4d8'; g.fill();
    inner(); g.fillStyle = p.dark ? '#191512' : '#4a403a'; g.fill();
    g.save(); inner(); g.clip();
    const mg = g.createLinearGradient(0, B.surf, 0, y + h);
    mg.addColorStop(0, hexA('#ffe0a3', 0.95)); mg.addColorStop(1, hexA('#ff9d42', 0.95));
    g.fillStyle = mg; g.fillRect(x, B.surf, w, h);
    if (inside) inside();
    g.restore();
    g.save(); g.strokeStyle = p.dark ? '#cfd8f2' : '#1d2433'; g.lineWidth = 2.2; g.lineJoin = 'round'; outer(); g.stroke(); inner(); g.stroke(); g.restore();
  }
  function elyScene(g, W, H, spec, t) {
    const p = pal(); bg(g, W, H, p);
    const G = EL, on = spec.u != null, k = on ? clamp(spec.u / 14, 0, 1) : 0, xc = G.ex[0], xa = G.ex[1], ew = G.ew;
    const molten = spec.vessel === 'crucible';
    const B = beakerGeo(G.bx, G.by, G.bw, G.bh, G.surf, spec.liq || { col: p.water, a: p.dark ? 0.38 : 0.32 });
    const tt = on ? spec.u : 0;
    // what is in the liquid: ions moving to the electrodes, the products and their colours
    const inLiquid = () => {
      if (spec.pheno && k > 0) {
        const gr = g.createRadialGradient(xc + ew / 2, G.eBot - 50, 4, xc + ew / 2, G.eBot - 50, lerp(30, 150, k));
        gr.addColorStop(0, hexA(PINK, 0.62 * Math.min(1, k * 4))); gr.addColorStop(1, hexA(PINK, 0));
        g.fillStyle = gr; g.fillRect(G.bx, G.surf, G.bw, G.bh);
      }
      if (spec.ap === 'I2' && k > 0) {
        const gr = g.createRadialGradient(xa + ew / 2, G.eBot - 60, 4, xa + ew / 2, G.eBot - 60, lerp(26, 140, k));
        gr.addColorStop(0, hexA(IODINE, 0.75 * Math.min(1, k * 4))); gr.addColorStop(1, hexA(IODINE, 0));
        g.fillStyle = gr; g.fillRect(G.bx, G.surf, G.bw, G.bh);
        for (let i = 0; i < 5; i++) {   // brown streaks sinking from the anode
          const uu = ((tt * 0.18 + rnd(21, i)) % 1), sx = xa + ew + 4 + rnd(22, i) * 30;
          g.save(); g.globalAlpha = 0.5 * Math.min(1, k * 3) * (1 - uu); g.strokeStyle = IODINE; g.lineWidth = 3; g.lineCap = 'round';
          g.beginPath(); g.moveTo(sx, G.surf + 40 + uu * 80); g.lineTo(sx + 3, G.surf + 70 + uu * 80); g.stroke(); g.restore();
        }
      }
      if (on && spec.ions) for (let i = 0; i < 10; i++) {
        const cat = i % 2 === 0, u = ((t * 0.05 + rnd(31, i)) % 1);
        const x = cat ? lerp(xa - 18, xc + ew + 18, u) : lerp(xc + ew + 18, xa - 18, u), y = G.surf + 34 + rnd(32, i) * (G.eBot - G.surf - 60);
        ion(g, p, cat ? spec.ions[0] : spec.ions[1], x, y, 11, cat ? 'cation' : 'anion', Math.min(1, Math.min(u, 1 - u) * 8));
      }
      if (on) {
        const yb = G.eBot - 6, yt = G.surf + 2;
        if (spec.cp === 'H2') { bubbles(g, p, xc - 12, 12, yb, yt, t, 14, 3); bubbles(g, p, xc + ew, 12, yb, yt, t, 14, 5); }
        if (spec.ap === 'Cl2' || spec.ap === 'O2') {
          const col = spec.ap === 'Cl2' ? hexA(p.dark ? '#e3f08a' : '#7d8c16', 0.8) : null;
          bubbles(g, p, xa - 12, 12, yb, yt, t * 0.9, 12, 7, col); bubbles(g, p, xa + ew, 12, yb, yt, t * 0.9, 12, 9, col);
        }
        if (spec.cp === 'Na') for (let i = 0; i < Math.round(k * 22); i++) {   // beads of sodium on the cathode
          const yy = G.surf + 16 + rnd(41, i) * (G.eBot - G.surf - 24), side = i % 2, r = 2.5 + rnd(42, i) * 3;
          D6.metalAtom(g, p, 'Mg', side ? xc + ew + r * 0.6 : xc - r * 0.6, yy, r + 1, 1, 0);   // silvery, no label: too small
        }
      }
    };
    // the container, and what stands in it
    const stand = () => {
      [[xc, spec.cat, true], [xa, spec.an, false]].forEach(([x, e, isC]) => {
        if (e.key) { key(g, p, x, G.eTop - 6, G.surf, G.eBot, isC ? k : 0); return; }
        const plate = spec.cp === 'Cu' && isC, used = spec.ap === 'Cu' && !isC;
        electrode(g, p, e.el, x, G.eTop, ew, G.eBot - G.eTop, G.surf, { shrink: used ? k * 0.4 : 0, coat: plate ? k : 0, coatEl: 'Cu', seed: 4 });
      });
    };
    if (molten) {
      // the electrodes stand above the rim, so they are drawn over the cut-away crucible, then the melt over their lower ends
      crucible(g, p, B, null); stand();
      g.save(); g.beginPath(); g.moveTo(G.bx + 16, G.by); g.lineTo(G.bx + 22 + 11.2, G.by + G.bh - 16); g.lineTo(G.bx + G.bw - 22 - 11.2, G.by + G.bh - 16); g.lineTo(G.bx + G.bw - 16, G.by); g.closePath(); g.clip();
      g.beginPath(); g.rect(G.bx, G.surf, G.bw, G.bh); g.clip();   // the crucible's inside, below the surface
      g.fillStyle = hexA('#ffb45c', 0.38); g.fillRect(G.bx, G.surf, G.bw, G.bh); inLiquid(); g.restore();
    }
    else { beakerBack(g, p, B); stand(); beakerFront(g, p, B, inLiquid); }
    // gas over the anode: chlorine's pale green
    if (on && spec.ap === 'Cl2') {
      for (let i = 0; i < 10; i++) {
        const uu = ((tt * 0.1 + rnd(51, i)) % 1), gx = xa + ew / 2 + (rnd(52, i) - 0.5) * 70, gy = G.surf - 8 - uu * 70;
        const gr = g.createRadialGradient(gx, gy, 0, gx, gy, 26); gr.addColorStop(0, hexA(CHLORINE, 0.4 * Math.min(1, k * 4) * (1 - uu))); gr.addColorStop(1, hexA(CHLORINE, 0));
        g.fillStyle = gr; g.fillRect(gx - 26, gy - 26, 52, 52);
      }
    }
    // wires: the anode up to the supply's + side, the supply's − side down to the cathode
    const pA = [[xa + ew / 2, G.eTop - 6], [xa + ew / 2, G.wireY], [G.mx + 66, G.wireY]], pC = [[G.mx - 66, G.wireY], [xc + ew / 2, G.wireY], [xc + ew / 2, G.eTop - 6]];
    [pA, pC].forEach(pts => { g.save(); g.strokeStyle = p.wire; g.lineWidth = 3.4; g.lineJoin = 'round'; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.restore(); });
    if (on) {
      [pA, pC].forEach((pts, w) => { for (let i = 0; i < 6; i++) { const q = along(pts, ((t * 0.12 + i / 6) % 1)); electron(g, p, q[0], q[1], 1, 6); } });
      // beside the wires: up from the anode, down to the cathode
      arrow(g, xa + ew / 2 + 18, G.eTop - 14, xa + ew / 2 + 18, G.wireY + 14, p.eLine, 2.4, 9); text(g, 'e⁻', xa + ew / 2 + 30, G.wireY + 44, p.eLine, 16, 700, 'left');
      arrow(g, xc + ew / 2 - 18, G.wireY + 14, xc + ew / 2 - 18, G.eTop - 14, p.eLine, 2.4, 9); text(g, 'e⁻', xc + ew / 2 - 30, G.wireY + 44, p.eLine, 16, 700, 'right');
    }
    meter(g, p, G.mx, G.wireY, on ? spec.reading : '0.00 V', 'supply');
    text(g, '−', G.mx - 76, G.wireY - 10, p.ink, 20, 700, 'center'); text(g, '+', G.mx + 76, G.wireY - 10, p.ink, 20, 700, 'center');
    // clips and names
    [[xc, spec.cat, 'right'], [xa, spec.an, 'left']].forEach(([x, e, al]) => {
      clip(g, p, x + ew / 2, G.eTop - 6);
      text(g, e.label, al === 'right' ? x - 12 : x + ew + 12, G.eTop + 22, p.ink, 17, 700, al);
    });
    label(g, p, spec.sol, B.cx, B.bot - (molten ? 26 : B.base + 14), p.ink, 15, 'center');
    // under the container: which electrode is which
    const y = G.by + G.bh + 34;
    [[xc + ew / 2, 'Cathode: ', 'reduction', p.red], [xa + ew / 2, 'Anode: ', 'oxidation', p.ox]].forEach(([x, a, b, col]) => {
      const w1 = measure(g, a, 18, 700), w2 = measure(g, b, 18, 700), x0 = x - (w1 + w2) / 2;
      text(g, a, x0, y, p.ink, 18, 700, 'left'); text(g, b, x0 + w1, y, col, 18, 700, 'left');
    });
  }

  // ---------- molten NaCl: the whole cell with its ions (teacher, 2026-12-15: "see what is happening") ----------
  // Drawn 600 × 460, for a picture beside the working. Off: the Na⁺ and Cl⁻ ions move freely through the melt. On: Na⁺
  // ions move toward the cathode (left) and Cl⁻ toward the anode (right). At the cathode an electron comes down the
  // carbon and moves onto a Na⁺ ion touching it: it becomes a Na atom, which rises and gathers at the surface (sodium is
  // a liquid at this temperature and floats on the melt). At the anode a Cl⁻ ion touching the carbon loses its electron,
  // which moves up the carbon to the wire; two Cl atoms join as Cl₂ and rise out of the melt as a bubble of gas.
  // st: { u: seconds since the supply was turned on (null: off), reading }. st.sim holds the moving ions.
  const MO = { W: 600, wireY: 46, mx: 300, bx: 40, by: 168, bw: 520, bh: 236, surf: 204, xc: 110, xa: 460, ew: 30, eTop: 112, eBot: 370, r: 13 };
  const CL_ATOM = '#b9d65a', NA_UP = 1.4;   // seconds a new Na atom takes to reach its place on the cathode
  // the places Na atoms collect: hugging the carbon on both sides, from the top of the melt down (left, right, by row)
  const NA_SLOTS = (() => { const out = [], r = MO.r; for (let i = 0; i < 6; i++) { const y = MO.surf + r + 2 + i * (2 * r + 1); out.push([MO.xc - r - 1, y], [MO.xc + MO.ew + r + 1, y]); } return out; })();
  function moltenInit(sim) {
    let seed = 7;
    sim.rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    sim.ions = []; sim.ev = []; sim.na = []; sim.cl2 = []; sim.gas = []; sim.wait = null; sim.t = 0; sim.made = { Na: 0, Cl: 0, Cl2: 0 }; sim.started = { Na: 0, Cl: 0 };
    for (let i = 0; i < 16; i++) sim.ions.push(moltenIon(sim, i % 2 ? 'Cl' : 'Na', true));
  }
  // a new ion somewhere in the middle of the melt (at the start, anywhere between the electrodes)
  function moltenIon(sim, kind, anywhere) {
    const R = sim.rand, x0 = MO.xc + MO.ew + MO.r + 4, x1 = MO.xa - MO.r - 4;
    return { kind, x: anywhere ? lerp(x0, x1, R()) : lerp(x0 + 90, x1 - 90, R()), y: lerp(MO.surf + 20, MO.eBot - 6, R()), th: R() * Math.PI * 2, a: anywhere ? 1 : 0, busy: false };
  }
  function moltenStep(sim, on, dt) {
    const R = sim.rand, r = MO.r, x0 = MO.xc + MO.ew + r, x1 = MO.xa - r, y0 = MO.surf + r + 4, y1 = MO.eBot + 2;
    sim.t += dt;
    // the ions move: a random wander, and when the supply is on, a drift toward the electrode of the other charge
    sim.ions.forEach(q => {
      q.a = Math.min(1, q.a + dt * 1.5);
      if (q.busy) return;
      q.th += (R() - 0.5) * 5 * dt;
      const dir = q.kind === 'Na' ? -1 : 1, sp = 26;
      q.x += (Math.cos(q.th) * sp + (on ? dir * 34 : 0)) * dt; q.y += Math.sin(q.th) * sp * dt;
      if (q.y < y0) { q.y = y0; q.th = -q.th; } if (q.y > y1) { q.y = y1; q.th = -q.th; }
      if (q.x < x0) { q.x = x0; q.th = Math.PI - q.th; } if (q.x > x1) { q.x = x1; q.th = Math.PI - q.th; }
    });
    // they don't overlap
    for (let i = 0; i < sim.ions.length; i++) for (let j = i + 1; j < sim.ions.length; j++) {
      const a = sim.ions[i], b = sim.ions[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, m = 2 * r + 3;
      if (d < m) { const k = (m - d) / 2 / d; if (!a.busy) { a.x -= dx * k; a.y -= dy * k; } if (!b.busy) { b.x += dx * k; b.y += dy * k; } }
    }
    // nor do they pass through the atoms and bubbles made at the electrodes (positions from the last frame)
    const obs = [];
    sim.na.forEach(n => { if (n.px != null) obs.push([n.px, n.py, n.t < NA_UP ? 2 * r : 2 * r + 3]); });
    if (sim.wait) obs.push([sim.wait.x, sim.wait.y, 2 * r + 3]);
    sim.cl2.forEach(c => { if (c.cx != null) obs.push([c.cx, c.cy, r * 3.2]); });
    sim.ions.forEach(q => {
      if (q.busy) return;
      obs.forEach(([ox, oy, m]) => { const dx = q.x - ox, dy = q.y - oy, d = Math.hypot(dx, dy) || 0.01; if (d < m) { q.x += dx / d * (m - d); q.y += dy / d * (m - d); } });
      q.x = clamp(q.x, x0, x1); q.y = clamp(q.y, y0, y1);
    });
    // an ion touching its electrode reacts, one or two at a time on each electrode
    if (on) sim.ions.forEach(q => {
      if (q.busy || q.a < 1) return;
      const cat = q.kind === 'Na';
      const at = cat ? q.x <= x0 + 1 || sim.na.some(n => n.t >= NA_UP && !n.fade && Math.hypot(q.x - n.px, q.y - n.py) < 2 * r + 6) : q.x >= x1 - 1;
      if (!at || q.y > MO.eBot - r) return;
      const side = sim.ev.filter(e => e.cat === cat);
      if (side.length >= 2 || side.some(e => Math.abs(e.y - q.y) < 3 * r)) return;
      // the same current runs through both electrodes: one electron in at the cathode for each one out at the anode,
      // so neither side gets more than one electron ahead of the other
      const n = sim.started, mine = cat ? n.Na : n.Cl, other = cat ? n.Cl : n.Na;
      if (mine - other >= 1) return;
      if (cat) n.Na++; else n.Cl++;
      q.busy = true; sim.ev.push({ cat, q, y: q.y, t: 0 });
    });
    sim.ev = sim.ev.filter(e => {
      e.t += dt;
      if (e.cat && e.t >= 1.5 && !e.done) {   // Na⁺ + e⁻ → Na: the atom rises along the carbon to the surface
        e.done = true; sim.made.Na++;
        // its place: the first free one; when they are all taken, the oldest atom fades and the new one takes its place
        let k = NA_SLOTS.findIndex((_, i) => !sim.na.some(n => n.slot === i && !n.fade));
        if (k < 0) { const old = sim.na.filter(n => !n.fade)[0]; old.fade = 0.001; k = old.slot; }
        sim.na.push({ x: e.q.x, y: e.y, t: 0, slot: k });
      }
      if (!e.cat && e.t >= 1.2 && !e.done) {   // Cl⁻ → Cl + e⁻: the atom waits on the carbon for a second one
        e.done = true; sim.made.Cl++;
        const atom = { x: e.q.x, y: e.y };
        if (sim.wait) { sim.cl2.push({ a: sim.wait, b: atom, t: 0 }); sim.wait = null; } else sim.wait = atom;
      }
      if (e.done) {   // a new ion takes its place in the melt
        const i = sim.ions.indexOf(e.q); if (i >= 0) sim.ions[i] = moltenIon(sim, e.q.kind, false);
        return false;
      }
      return true;
    });
    sim.na.forEach(n => { n.t += dt; if (n.fade) n.fade += dt * 1.5; });
    sim.na = sim.na.filter(n => !n.fade || n.fade < 1);
    sim.cl2.forEach(c => { c.t += dt; if (c.t > 2.6 && !c.gone) { c.gone = true; sim.gas.push({ x: MO.xa - 34, t: 0 }); sim.made.Cl2++; } });
    sim.cl2 = sim.cl2.filter(c => !c.gone);
    sim.gas.forEach(gq => { gq.t += dt; }); sim.gas = sim.gas.filter(gq => gq.t < 3);
  }
  // a chlorine atom (no charge), and two joined as Cl₂
  function clAtom(g, p, x, y, r, a) {
    g.save(); g.globalAlpha *= a == null ? 1 : a;
    A.ball(g, x, y, r, CL_ATOM, false);
    g.strokeStyle = p.dark ? '#e9f5c4' : '#1d2433'; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    text(g, 'Cl', x, y + r * 0.27, '#1d2433', Math.round(r * 0.74), 700, 'center');
    g.restore();
  }
  function moltenScene(g, W, H, st, t, dt) {
    const p = pal(); bg(g, W, H, p);
    const G = MO, on = st.u != null, xc = G.xc, xa = G.xa, ew = G.ew, r = G.r;
    const sim = st.sim || (st.sim = {});
    if (!sim.ions) moltenInit(sim);
    if (on && sim.lastU != null && st.u < sim.lastU) { sim.ev.forEach(e => { e.q.busy = false; }); sim.ev = []; sim.na = []; sim.cl2 = []; sim.gas = []; sim.wait = null; sim.started = { Na: 0, Cl: 0 }; }   // Run again
    sim.lastU = on ? st.u : null;
    dt = Math.min(dt || 0.016, 0.05);
    moltenStep(sim, on, dt);
    const B = beakerGeo(G.bx, G.by, G.bw, G.bh, G.surf, null), cf = xc + ew, af = xa;
    // the crucible, the two carbon rods, then the melt drawn again over the rods' lower ends
    crucible(g, p, B, null);
    electrode(g, p, 'C', xc, G.eTop, ew, G.eBot - G.eTop, null); electrode(g, p, 'C', xa, G.eTop, ew, G.eBot - G.eTop, null);
    g.save();
    g.beginPath(); g.moveTo(G.bx + 16, G.by); g.lineTo(G.bx + 22 + 11.2, G.by + G.bh - 16); g.lineTo(G.bx + G.bw - 22 - 11.2, G.by + G.bh - 16); g.lineTo(G.bx + G.bw - 16, G.by); g.closePath(); g.clip();
    g.beginPath(); g.rect(G.bx, G.surf, G.bw, G.bh); g.clip();
    g.fillStyle = hexA('#ffb45c', 0.34); g.fillRect(G.bx, G.surf, G.bw, G.bh);
    // the ions; one that is reacting fades as it turns into an atom
    const turnOf = e => e.cat ? seg(e.t, 1.1, 1.5) : seg(e.t, 0.15, 0.55);
    sim.ions.forEach(q => {
      const e = q.busy && sim.ev.find(v => v.q === q), fade = e ? 1 - turnOf(e) : 1;
      ion(g, p, q.kind === 'Na' ? 'Na⁺' : 'Cl⁻', q.x, q.y, r, q.kind === 'Na' ? 'cation' : 'anion', q.a * fade);
    });
    // the electrons at the electrodes, drawn over the carbon (after the melt), so they show above the surface too
    const es = [];
    sim.ev.forEach(e => {
      const k = e.t, ix = e.q.x, iy = e.y, turn = turnOf(e);
      if (e.cat) {
        // at the cathode: an electron comes down the carbon and moves onto the Na⁺ ion; it turns into a Na atom
        const hop = ease(seg(k, 0.8, 1.15));
        const q = hop > 0 ? [lerp(cf - 6, ix, hop), iy] : along([[xc + ew / 2, G.eTop + 4], [xc + ew / 2, iy], [cf - 6, iy]], ease(seg(k, 0, 0.8)));
        es.push([q[0], q[1], 1 - seg(k, 1.1, 1.3)]);
        D6.metalAtom(g, p, 'Na', ix, iy, r, turn, turn);
      } else {
        // at the anode: the Cl⁻ ion's electron moves into the carbon and up toward the wire; it turns into a Cl atom
        const q = along([[ix, iy], [af + 6, iy], [xa + ew / 2, iy], [xa + ew / 2, G.eTop + 4]], ease(seg(k, 0, 1.2)));
        es.push([q[0], q[1], 1 - seg(k, 1.05, 1.2)]);
        clAtom(g, p, ix, iy, r, turn);
      }
    });
    // Cl atoms on the anode: one waiting, pairs joining and rising as a bubble of Cl₂
    if (sim.wait) clAtom(g, p, sim.wait.x, sim.wait.y, r);
    sim.cl2.forEach(c => {
      const j = ease(seg(c.t, 0, 0.5)), rise = ease(seg(c.t, 0.5, 2.6)), my = (c.a.y + c.b.y) / 2;
      const cx = af - r * 2.2, cy = lerp(my, G.surf - 4, rise);
      c.cx = cx; c.cy = cy;
      const ax = lerp(c.a.x, cx, j), ay = lerp(c.a.y, cy - r * 0.75, j), bx = lerp(c.b.x, cx, j), by = lerp(c.b.y, cy + r * 0.75, j);
      if (j >= 1) { g.save(); g.strokeStyle = hexA(p.dark ? '#e9f5c4' : '#5d6b12', 0.8); g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, r * 2.05, 0, Math.PI * 2); g.stroke(); g.restore(); }   // the bubble
      clAtom(g, p, ax, ay, r * 0.9); clAtom(g, p, bx, by, r * 0.9);
    });
    // Na atoms move to their place on the cathode and collect around the carbon, from the top of the melt down; one going
    // to the far side passes in front of the rod. The oldest fades when every place is taken
    sim.na.forEach(n => {
      const [sx, sy] = NA_SLOTS[n.slot], k = ease(seg(n.t, 0.15, NA_UP));
      if (sx > xc) { n.px = lerp(n.x, sx, k); n.py = lerp(n.y, sy, k); }
      else { const q = along([[n.x, n.y], [cf + r + 1, sy], [sx, sy]], k); n.px = q[0]; n.py = q[1]; }
      if (n.fade) n.py -= n.fade * 8;
      D6.metalAtom(g, p, 'Na', n.px, n.py, r, n.fade ? Math.max(0, 1 - n.fade) : 1, 1);
    });
    g.restore();
    es.forEach(([x, y2, a]) => electron(g, p, x, y2, a, 6));
    // chlorine gas leaving the surface over the anode
    sim.gas.forEach(gq => {
      const k = gq.t / 3, gx = gq.x + Math.sin(gq.t * 2) * 6, gy = G.surf - 10 - k * 80;
      const gr = g.createRadialGradient(gx, gy, 0, gx, gy, 30); gr.addColorStop(0, hexA(CHLORINE, 0.55 * (1 - k))); gr.addColorStop(1, hexA(CHLORINE, 0));
      g.fillStyle = gr; g.fillRect(gx - 30, gy - 30, 60, 60);
      if (k < 0.7) { g.save(); g.globalAlpha = 1 - k / 0.7; clAtom(g, p, gx - 6, gy - 5, 8); clAtom(g, p, gx + 6, gy + 5, 8); g.restore(); }
    });
    // the wires, and the electrons in them: up from the anode to +, down from − to the cathode
    const pA = [[xa + ew / 2, G.eTop - 6], [xa + ew / 2, G.wireY], [G.mx + 66, G.wireY]], pC = [[G.mx - 66, G.wireY], [xc + ew / 2, G.wireY], [xc + ew / 2, G.eTop - 6]];
    [pA, pC].forEach(pts => { g.save(); g.strokeStyle = p.wire; g.lineWidth = 3.4; g.lineJoin = 'round'; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.restore(); });
    if (on) {
      [pA, pC].forEach(pts => { for (let i = 0; i < 5; i++) { const q = along(pts, ((t * 0.12 + i / 5) % 1)); electron(g, p, q[0], q[1], 1, 6); } });
      arrow(g, xa + ew / 2 + 20, G.eTop - 14, xa + ew / 2 + 20, G.wireY + 14, p.eLine, 2.4, 9); text(g, 'e⁻', xa + ew / 2 + 32, G.wireY + 44, p.eLine, 17, 700, 'left');
      arrow(g, xc + ew / 2 - 20, G.wireY + 14, xc + ew / 2 - 20, G.eTop - 14, p.eLine, 2.4, 9); text(g, 'e⁻', xc + ew / 2 - 32, G.wireY + 44, p.eLine, 17, 700, 'right');
    }
    meter(g, p, G.mx, G.wireY, on ? st.reading : '0.00 V', 'supply');
    text(g, '−', G.mx - 76, G.wireY - 10, p.ink, 20, 700, 'center'); text(g, '+', G.mx + 76, G.wireY - 10, p.ink, 20, 700, 'center');
    clip(g, p, xc + ew / 2, G.eTop - 6); clip(g, p, xa + ew / 2, G.eTop - 6);
    text(g, 'C(s)', xc + ew + 10, G.eTop + 24, p.ink, 17, 700, 'left'); text(g, 'C(s)', xa - 10, G.eTop + 24, p.ink, 17, 700, 'right');
    const y = G.by + G.bh + 34;
    text(g, 'NaCl(l)', B.cx, y, p.ink, 18, 700, 'center');
    [[xc + ew / 2, 'Cathode: ', 'reduction', p.red], [xa + ew / 2, 'Anode: ', 'oxidation', p.ox]].forEach(([x, a, b, col]) => {
      const w1 = measure(g, a, 18, 700), w2 = measure(g, b, 18, 700), x0 = clamp(x - (w1 + w2) / 2, 8, W - 8 - w1 - w2);
      text(g, a, x0, y, p.ink, 18, 700, 'left'); text(g, b, x0 + w1, y, col, 18, 700, 'left');
    });
  }

  // ---------- up close: the electrodes of the KI cell ----------
  // st: { side: 'c' | 'a' }. The cathode: electrons from the wire wait on the carbon; two water molecules touch the
  // surface, each gains an electron, and they leave as H₂ and two OH⁻. The anode: two I⁻ ions touch the surface, each
  // loses an electron into the carbon (up to the wire), and they leave joined as I₂. K⁺ ions are spectators.
  const ZE = { sx: 120, period: 3.4 };
  function elyZoomScene(g, W, H, st, t, dt) {
    const p = pal(), P = A.pal(); bg(g, W, H, p);
    const sim = st.sim || (st.sim = { t: 0, n: 0, out: [] });
    dt = Math.min(dt || 0.016, 0.05); sim.t += dt;
    let u = (sim.t % ZE.period) / ZE.period; const n = Math.floor(sim.t / ZE.period);
    if (n !== sim.n) { sim.n = n; sim.out.push(...sim.made || []); sim.made = null; if (sim.out.length > 8) sim.out.splice(0, sim.out.length - 8); }
    const cat = st.side === 'c', sx = ZE.sx, base = H - 54;
    // the solution and the carbon
    g.save(); g.fillStyle = hexA(cat ? PINK : IODINE, p.dark ? 0.1 : 0.07); g.fillRect(sx, 0, W - sx, base); g.restore();
    const gr = g.createLinearGradient(0, 0, sx, 0); gr.addColorStop(0, STRIP.C[3]); gr.addColorStop(0.5, STRIP.C[2]); gr.addColorStop(1, STRIP.C[1]);
    g.fillStyle = gr; g.fillRect(0, 0, sx, base);
    g.strokeStyle = p.dark ? '#cfd8f2' : '#1d2433'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, base); g.stroke();
    text(g, 'C(s)', sx / 2, base - 14, '#e6e9ef', 16, 700, 'center');
    const wireX = sx / 2;
    // spectators and water drifting
    for (let i = 0; i < 12; i++) {
      const x = sx + 70 + ((rnd(61, i) * (W - sx - 90) + Math.sin(t * 0.4 + i) * 22) % (W - sx - 90)), y = 30 + rnd(62, i) * (base - 70) + Math.cos(t * 0.5 + i * 1.3) * 10;
      if (i < 3) ion(g, p, 'K⁺', x, y, 13, 'cation'); else if (!cat && i < 6) ion(g, p, 'I⁻', x, y, 15, 'anion'); else A.particle(g, 'Wn', x, y, 12, t * 0.3 + i, 0.9, P);
    }
    // what was made in earlier rounds drifts off to the right (and H₂ up)
    sim.out.forEach(o => {
      const age = sim.t - o.born; if (age > 7) return;
      const x = o.x + o.vx * age, y = o.y + o.vy * age, a = 1 - seg(age, 5, 7);
      g.save(); g.globalAlpha = a; zp(g, p, P, o.kind, x, y, t); g.restore();
    });
    const y0 = 90 + (n % 3) * 80, slots = [y0 - 18, y0 + 18];
    const go = ease(seg(u, 0.05, 0.38)), give = ease(seg(u, 0.4, 0.6)), turn = ease(seg(u, 0.58, 0.72)), away = ease(seg(u, 0.72, 1));
    if (cat) {
      // electrons from the wire, waiting along the surface
      for (let j = 0; j < 5; j++) { const yy = 50 + j * 64; if (Math.abs(yy - y0) > 40) electron(g, p, sx + 8, yy + Math.sin(t * 3 + j) * 1.5, 1, 5.5); }
      slots.forEach((yy, j) => {
        // a new electron comes down the wire to this spot; then it moves onto the water molecule
        const come = ease(seg(u, 0, 0.35));
        const ex = give > 0 ? lerp(sx + 8, sx + 30, give) : lerp(wireX, sx + 8, come), ey = give > 0 ? yy : lerp(-10, yy, come);
        if (turn < 0.3) electron(g, p, ex, ey, 1 - seg(u, 0.56, 0.6), 5.5);
        const mx = lerp(sx + 200 + j * 60, sx + 30, go), my = lerp(yy + (j ? 60 : -60), yy, go);
        if (turn < 1) { g.save(); g.globalAlpha = 1 - turn; A.particle(g, 'Wn', mx, my, 13, j ? Math.PI : 0, 1, P); g.restore(); }
      });
      if (turn > 0) {
        const hx = sx + 34 + away * 40, hy = y0 - away * 70, o1 = [sx + 40 + away * 140, slots[0] - away * 20], o2 = [sx + 40 + away * 150, slots[1] + away * 30];
        g.save(); g.globalAlpha = turn; zp(g, p, P, 'H2', hx, hy, t); zp(g, p, P, 'OH', o1[0], o1[1], t); zp(g, p, P, 'OH', o2[0], o2[1], t); g.restore();
        if (u > 0.97 && !sim.made) sim.made = [{ kind: 'H2', x: hx, y: hy, vx: 6, vy: -22, born: sim.t }, { kind: 'OH', x: o1[0], y: o1[1], vx: 18, vy: -3, born: sim.t }, { kind: 'OH', x: o2[0], y: o2[1], vx: 20, vy: 4, born: sim.t }];
      }
    } else {
      slots.forEach((yy, j) => {
        const ix = lerp(sx + 230 + j * 70, sx + 24, go), iy = lerp(yy + (j ? 70 : -70), yy, go);
        if (turn < 1) { g.save(); g.globalAlpha = 1 - turn * 0.9; ion(g, p, 'I⁻', ix, iy, 15, 'anion'); g.restore(); }
        // its extra electron moves into the carbon and up to the wire
        if (give > 0) { const pts = [[sx + 18, yy], [wireX, yy], [wireX, -10]], q = along(pts, ease(seg(u, 0.4, 0.95))); electron(g, p, q[0], q[1], 1, 5.5); }
      });
      if (turn > 0) {
        const ix = sx + 30 + away * 160, iy = y0 + away * 20;
        g.save(); g.globalAlpha = turn; zp(g, p, P, 'I2', ix, iy, t); g.restore();
        if (u > 0.97 && !sim.made) sim.made = [{ kind: 'I2', x: ix, y: iy, vx: 22, vy: 3, born: sim.t }];
      }
    }
    // electrons to or from the wire
    arrow(g, wireX + 22, cat ? 6 : 40, wireX + 22, cat ? 40 : 6, p.eLine, 2.4, 9);
    text(g, cat ? 'e⁻ from the wire' : 'e⁻ to the wire', wireX + 36, 26, p.eLine, 15, 700, 'left');
    // the half-reaction, along the bottom
    g.save(); g.fillStyle = p.panel; g.fillRect(0, base, W, 54); g.restore();
    const lab = cat ? 'Cathode: ' : 'Anode: ', role = cat ? 'reduction' : 'oxidation', eqn = cat ? '2 H₂O + 2e⁻ → H₂(g) + 2 OH⁻' : '2 I⁻ → I₂(s) + 2e⁻';
    const w1 = measure(g, lab, 19, 700), w2 = measure(g, role + '   ', 19, 700), w3 = measure(g, eqn, 19, 700), x0 = (W - w1 - w2 - w3) / 2;
    text(g, lab, x0, H - 20, p.ink, 19, 700, 'left'); text(g, role, x0 + w1, H - 20, cat ? p.red : p.ox, 19, 700, 'left'); text(g, eqn, x0 + w1 + w2, H - 20, p.ink, 19, 700, 'left');
  }
  // the particles made at the electrodes
  function zp(g, p, P, kind, x, y, t) {
    if (kind === 'OH') { A.particle(g, 'OH', x, y, 13, -0.6, 1, P); return; }
    if (kind === 'H2') {
      [[-7, 0], [7, 0]].forEach(([dx]) => { A.ball(g, x + dx, y, 9, '#ffffff', false); g.save(); g.strokeStyle = p.dark ? '#cfd8f2' : '#1d2433'; g.lineWidth = 1.3; g.beginPath(); g.arc(x + dx, y, 9, 0, Math.PI * 2); g.stroke(); g.restore(); });
      text(g, 'H₂', x, y + 26, p.ink, 13, 700, 'center'); return;
    }
    // I₂: two iodine atoms joined
    [[-10, 0], [10, 0]].forEach(([dx]) => { if (p.dark) { g.shadowColor = I2MOL; g.shadowBlur = 8; } A.ball(g, x + dx, y, 14, I2MOL, false); g.shadowBlur = 0; g.save(); g.strokeStyle = p.dark ? '#e6d4f0' : '#1d2433'; g.lineWidth = 1.3; g.beginPath(); g.arc(x + dx, y, 14, 0, Math.PI * 2); g.stroke(); g.restore(); });
    text(g, 'I₂', x, y + 5, '#ffffff', 13, 700, 'center');
  }

  global.EcDraw = { pal, bg, text, label, measure, arrow, line, table, tableScene, growTable, TB, cellScene, splitScene, zoomScene, zoomInit,
    acidScene, rundownScene, strip, electrode, beakerGeo, beakerBack, beakerFront, meter, electron, ion, CL,
    preferScene, ladderScene, elyScene, elyZoomScene, EL, noConc, moltenScene, MO };
})(window);
