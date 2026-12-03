/* StDraw3: canvas scenes for Guide 3, Excess and Limiting (excess-limiting.html, Chemistry 11H Unit 4).
   Same look as the rest of the unit (StDraw / AbDraw: ink outlines and flat fills in light mode, night lab in dark
   mode; taste approved 2026-12-01: Illustrated objects). Every scene is drawn from a state f (0, 1, 2, …) that the stage
   eases toward the step the teacher is on, so Back and Next step both work and a tap settles the picture.
   (The burger game is its own file: st-burger.js.)
   - mix: 6 H₂ + 5 O₂ as particles. The students drag them together: 2 H₂ + 1 O₂ become 2 H₂O, until the H₂ runs out
     and 2 O₂ are left.
   - thermite, mgJar: small cartoon scenes beside the first two worked examples (the worked examples themselves are unit
     analysis only, built in st-guide-3.js board()).
   - yieldLab (copper wire in silver nitrate, the silver weighed, theoretical vs actual), purity (a limestone sample
     heated, CO₂ given off, the CaCO₃ part of the sample), marble (marble chips in HCl on a balance; the mass lost is CO₂):
     cartoon scenes beside the last three worked examples, with their own cartoon beaker (cBeaker) and balance (cBalance).
   Particles never want or take anything (AGENTS.md). Numbers come from the Guide (StChem, Data Booklet masses). */
(function (global) {
  'use strict';
  const A = global.AbDraw, D = global.StDraw;
  const { text, rrect, hexA, shade, ease, clamp, rnd, circ } = A;
  const FONT = A.FONT;
  const { bg, outline, seg, lerp, pal, atomSphere, build, drawAtoms, balance, beaker, arc } = D;

  // ---------- 6 H₂ + 5 O₂: the students drag molecules together to react them ----------
  // Nothing is grouped for them (teacher, 2026-12-02: picking is the point). A dropped molecule reacts only when the
  // molecules touching it (directly or through each other) hold 2 H₂ and 1 O₂. The Guide keeps the state; this draws it.
  const MIX_S = 1.3, LINK = 80;
  const MIX_START = [['H2', 115, 72], ['O2', 280, 88], ['H2', 455, 66], ['O2', 620, 80], ['O2', 170, 170], ['H2', 360, 165],
    ['O2', 530, 175], ['H2', 660, 180], ['H2', 100, 255], ['H2', 300, 250], ['O2', 470, 258]];
  const MIX_T = {};
  ['H2', 'O2', 'H2O'].forEach(f => { MIX_T[f] = build([[f, 0, 0]], [[f, 0, 0]], MIX_S); });
  const MIX_R = { H2: 26, O2: 34, H2O: 32 };   // how close a pointer must be to pick a molecule up
  const mixBox = (W, H) => ({ x0: 40, y0: 22, x1: W - 40, y1: H - 38 });
  const mix = {
    LINK,
    start: () => MIX_START.map(([f, x, y], i) => ({ id: i, f, x, y })),
    // keep a molecule inside the container
    keep(m, W, H) { const b = mixBox(W, H), r = MIX_R[m.f]; m.x = clamp(m.x, b.x0 + r + 4, b.x1 - r - 4); m.y = clamp(m.y, b.y0 + 24, b.y1 - 24); },
    // 2 H₂ + 1 O₂ → 2 H₂O where they meet: the atoms move from the reactants to the two waters
    react(set, W, H) {
      const b = mixBox(W, H);
      const cx = clamp(set.reduce((a, m) => a + m.x, 0) / set.length, b.x0 + 70, b.x1 - 70), cy = clamp(set.reduce((a, m) => a + m.y, 0) / set.length, b.y0 + 30, b.y1 - 30);
      const P = [['H2O', cx - 32, cy], ['H2O', cx + 32, cy]];
      return { B: build(set.map(m => [m.f, m.x, m.y]), P, MIX_S), prods: P.map(([f, x, y]) => ({ f, x, y })) };
    },
    // the molecule under a point, nearest first (or null)
    hit(mols, x, y) {
      let best = null, bd = Infinity;
      mols.forEach(m => { const d = Math.hypot(x - m.x, y - m.y); if (d <= MIX_R[m.f] && d < bd) { bd = d; best = m; } });
      return best;
    },
    // S: { mols (on screen), evs (reactions still moving: { B, k }), drag, hover, left (molecules left over), out, reveal }
    draw(g, W, H, S, t) {
      const p = pal(); bg(g, W, H, p);
      const b = mixBox(W, H);
      g.save(); rrect(g, b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, 18); g.fillStyle = p.air; g.fill(); outline(g, p, 1.8); g.stroke(); g.restore();
      const one = (m, lift) => {
        if (lift) { g.save(); g.globalAlpha = 0.18; g.fillStyle = p.accent; g.beginPath(); g.ellipse(m.x, m.y, MIX_R[m.f] + 10, 26, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
        g.save(); g.translate(m.x, m.y); drawAtoms(g, p, MIX_T[m.f], 0, t, 0); g.restore();
      };
      S.mols.forEach(m => { if (m !== S.drag) one(m, m === S.hover); });
      S.evs.forEach(e => drawAtoms(g, p, e.B, ease(clamp(e.k, 0, 1)), t));
      if (S.drag) one(S.drag, true);
      const rv = S.reveal || 0;
      if (rv > 0) {
        g.save(); g.globalAlpha = rv;
        (S.left || []).forEach(m => {
          g.save(); g.strokeStyle = p.accent; g.lineWidth = 2.4; g.setLineDash([5, 4]); g.beginPath(); g.ellipse(m.x, m.y, MIX_R[m.f] + 8, 26, 0, 0, Math.PI * 2); g.stroke(); g.restore();
          text(g, 'left over', m.x, m.y - 36, p.accent, 13, 700, 'center', 'middle');
        });
        text(g, S.out + ' was used up first', W / 2, H - 18, p.dark ? '#ff6b86' : '#c8233f', 16, 700, 'center', 'middle');
        g.restore();
      }
    }
  };

  // ---------- small scenes under the first two worked examples (teacher, 2026-12-02: cartoon style) ----------
  // Bold ink outlines, flat colours with one highlight, a comic starburst, star sparks, puffy smoke. Both run when the
  // limiting reactant is found. Small, beside the problem (teacher, 2026-12-02: the stoichiometry is what matters).
  // Logical size 340 × 220.
  const INK = p => p.dark ? '#d6def5' : '#1d2433';
  function inkS(g, p, w) { g.shadowBlur = 0; g.strokeStyle = INK(p); g.lineWidth = w || 3; g.lineJoin = 'round'; g.lineCap = 'round'; }
  const backOut = u => { if (u <= 0) return 0; if (u >= 1) return 1; const c = 1.9, v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; };
  const env = (k, a, b, c, d) => clamp((k - a) / (b - a), 0, 1) * (1 - clamp((k - c) / (d - c), 0, 1));   // up a→b, down c→d
  // a wooden bench top
  function table(g, p, W, y) {
    g.save(); rrect(g, 14, y, W - 28, 14, 6); g.fillStyle = p.dark ? '#7a5638' : '#d4a06c'; g.fill(); inkS(g, p, 2.6); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.28)'; rrect(g, 24, y + 3, W - 48, 3, 1.5); g.fill(); g.restore();
  }
  // a comic starburst
  function burst(g, x, y, r1, r0, n, rot) {
    g.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? r0 : r1; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    g.closePath();
  }
  // a four-point twinkle
  function star4(g, x, y, r, col) {
    g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r);
    g.fillStyle = col; g.fill();
  }
  // circles drawn as one blob with only its outside outlined (a cloud, a heap of powder)
  function blob(g, p, circles, col, a, w) {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a;
    const path = () => { g.beginPath(); circles.forEach(([x, y, r]) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); }); };
    path(); inkS(g, p, (w || 2.4) * 2); g.stroke(); path(); g.fillStyle = col; g.fill();
    g.restore();
  }
  const puff = (g, p, x, y, r, col, a) => blob(g, p, [[x, y, r], [x - 0.8 * r, y + 0.25 * r, 0.7 * r], [x + 0.8 * r, y + 0.2 * r, 0.75 * r], [x + 0.3 * r, y - 0.55 * r, 0.65 * r], [x - 0.4 * r, y - 0.45 * r, 0.6 * r]], col, a, 1.6);
  // a falling drop
  function drop(g, p, x, y, r, col) {
    g.save(); g.beginPath(); g.moveTo(x, y - r * 2.2);
    g.bezierCurveTo(x + r * 0.35, y - r * 1.3, x + r, y - r * 0.7, x + r, y); g.arc(x, y, r, 0, Math.PI);
    g.bezierCurveTo(x - r, y - r * 0.7, x - r * 0.35, y - r * 1.3, x, y - r * 2.2); g.closePath();
    g.fillStyle = col; g.fill(); inkS(g, p, 2); g.stroke(); g.restore();
  }
  // a label in an outlined tag that pops in, with a pointer to what it names
  function tag(g, p, x, y, txt, col, s, to) {
    if (s <= 0) return;
    g.save(); g.font = '700 17px ' + FONT;
    const w = g.measureText(txt).width + 20;
    if (to) { g.globalAlpha *= Math.min(1, s); g.strokeStyle = col; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(to[0], to[1]); g.stroke(); g.globalAlpha = 1; }
    g.translate(x, y); g.scale(s, s);
    rrect(g, -w / 2, -15, w, 30, 15); g.fillStyle = p.dark ? '#141f38' : '#ffffff'; g.fill(); g.strokeStyle = col; g.lineWidth = 2.6; g.stroke();
    text(g, txt, 0, 0.5, col, 17, 700, 'center', 'middle'); g.restore();
  }

  // thermite: f 0 the Al + Fe₂O₃ mixture in a flower pot on a ring stand, a fuse in the top · 0 → 1 the fuse burns down,
  // the mixture goes off (a starburst, sparks, the pot shakes), molten iron drips into the sand and cools to a lump, smoke
  // puffs away. The Fe₂O₃ is all used; some grey Al is left in the pot.
  function thermite(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const k = clamp(f, 0, 1), bench = 188, cx = 200, I = env(k, 0.1, 0.16, 0.68, 0.82);
    table(g, p, W, bench);
    // the stand and its ring
    g.save(); g.fillStyle = p.dark ? '#5d6b8a' : '#8b96a8';
    rrect(g, 18, bench - 9, 80, 9, 4); g.fill(); inkS(g, p, 2.4); g.stroke();
    rrect(g, 52, 20, 9, bench - 28, 4); g.fill(); g.stroke(); g.restore();
    g.save(); inkS(g, p, 7); g.beginPath(); g.moveTo(58, 100); g.lineTo(cx - 40, 100); g.stroke();
    g.strokeStyle = p.dark ? '#8f9bb8' : '#aab3c0'; g.lineWidth = 3.5; g.stroke(); g.restore();
    // the sand tray
    g.save(); rrect(g, cx - 86, bench - 18, 172, 18, 7); g.fillStyle = '#f2d797'; g.fill(); inkS(g, p, 2.6); g.stroke();
    g.fillStyle = '#d9b86a'; for (let i = 0; i < 14; i++) circ(g, cx - 76 + rnd(i, 21) * 152, bench - 13 + rnd(i, 22) * 9, 1.3); g.restore();
    // the iron: a hot puddle that cools to a shiny grey lump
    const lump = ease(clamp((k - 0.22) / 0.5, 0, 1)), cool = clamp((k - 0.7) / 0.25, 0, 1);
    if (lump > 0) {
      g.save(); g.beginPath(); g.ellipse(cx, bench - 18, 36 * lump, 12 * lump, 0, Math.PI, 2 * Math.PI); g.closePath();
      if (cool < 1) { g.shadowColor = '#ff8a2a'; g.shadowBlur = 22 * (1 - cool); }
      g.fillStyle = A.mix('#ff9f1c', '#a3aab4', cool); g.fill(); inkS(g, p, 2.6); g.stroke();
      g.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.4 * cool).toFixed(2) + ')'; g.beginPath(); g.ellipse(cx - 12 * lump, bench - 24 * lump, 9 * lump, 3 * lump, -0.2, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    // the starburst behind the pot
    if (I > 0) {
      const r = (78 + 7 * Math.sin(t * 13)) * backOut(I);
      g.save(); burst(g, cx, 44, r, r * 0.6, 13, t * 0.9); g.fillStyle = '#ffd23f'; g.fill(); inkS(g, p, 3); g.stroke();
      burst(g, cx, 44, r * 0.62, r * 0.38, 11, -t * 1.3); g.fillStyle = '#fff4b8'; g.fill(); g.restore();
    }
    // molten drops falling from the hole in the pot
    if (k > 0.18 && k < 0.72) {
      const a = env(k, 0.18, 0.24, 0.62, 0.72);
      for (let i = 0; i < 3; i++) { const u = (t * 1.5 + i / 3) % 1; g.save(); g.globalAlpha = a; drop(g, p, cx, 122 + u * (bench - 30 - 122), 5, '#ff9f1c'); g.restore(); }
    }
    // the pot (it shakes while the mixture burns)
    g.save(); g.translate(cx, 116); g.rotate(Math.sin(t * 31) * 0.045 * I); g.translate(Math.sin(t * 23) * 2 * I, 0);
    g.beginPath(); g.moveTo(-52, -56); g.lineTo(52, -56); g.lineTo(34, -2); g.quadraticCurveTo(32, 2, 26, 2); g.lineTo(-26, 2); g.quadraticCurveTo(-32, 2, -34, -2); g.closePath();
    g.fillStyle = '#de7b4c'; g.fill(); inkS(g, p, 3); g.stroke();
    g.save(); g.clip(); g.fillStyle = '#bf5f35'; g.beginPath(); g.moveTo(20, -56); g.lineTo(60, -56); g.lineTo(40, 4); g.lineTo(10, 4); g.closePath(); g.fill(); g.restore();
    g.fillStyle = 'rgba(255,255,255,0.35)'; rrect(g, -38, -46, 6, 34, 3); g.fill();
    rrect(g, -62, -70, 124, 16, 7); g.fillStyle = '#ea8d5f'; g.fill(); inkS(g, p, 3); g.stroke();
    // what is in it: red-brown and grey before, pale slag with a few silver Al bits after
    g.beginPath(); g.ellipse(0, -70, 54, 8, 0, 0, Math.PI * 2); g.fillStyle = A.mix('#8a3b20', '#efe6d4', ease(clamp((k - 0.3) / 0.5, 0, 1))); g.fill(); inkS(g, p, 2.2); g.stroke();
    g.save(); g.clip();
    for (let i = 0; i < 30; i++) {
      const al = rnd(i, 1) < 0.5, keep = al && rnd(i, 4) < 0.3, a = keep ? 1 : 1 - clamp(k * 2.5, 0, 1);
      if (a <= 0) continue;
      g.globalAlpha = a; g.fillStyle = al ? '#dfe3e8' : '#b5532d'; circ(g, (rnd(i, 2) - 0.5) * 100, -70 + (rnd(i, 3) - 0.5) * 12, al ? 2.6 : 2.4);
    }
    g.restore();
    if (k > 0.9) for (let i = 0; i < 3; i++) { g.save(); g.globalAlpha = clamp((k - 0.9) / 0.1, 0, 1) * (0.5 + 0.5 * Math.sin(t * 4 + i * 2)); star4(g, -24 + i * 22, -73 + (i % 2) * 4, 5, '#ffffff'); g.restore(); }
    // the fuse: it burns down into the mixture
    const fuse = 1 - clamp(k / 0.12, 0, 1);
    if (fuse > 0) {
      const fx = 14 + 10 * fuse, fy = -72 - 34 * fuse;
      g.save(); inkS(g, p, 6); g.beginPath(); g.moveTo(10, -70); g.lineTo(fx, fy); g.stroke(); g.strokeStyle = '#c9ced6'; g.lineWidth = 3; g.stroke(); g.restore();
      if (k > 0) { g.save(); star4(g, fx, fy, 9 + 3 * Math.sin(t * 40), '#ffe066'); star4(g, fx, fy, 4, '#ffffff'); g.restore(); }
    }
    g.restore();
    // sparks
    if (I > 0) for (let i = 0; i < 22; i++) {
      const u = (t * 0.85 + rnd(i, 5)) % 1, ang = -Math.PI / 2 + (rnd(i, 6) - 0.5) * 2.6, sp = 110 + rnd(i, 7) * 90;
      const x = cx + Math.cos(ang) * sp * u, y = 44 + Math.sin(ang) * sp * u + 120 * u * u;
      g.save(); g.globalAlpha = I * (1 - u * u); star4(g, x, y, 4 + rnd(i, 9) * 4, rnd(i, 8) > 0.5 ? '#ffe066' : '#ff9f1c'); g.restore();
    }
    // smoke
    const sm = env(k, 0.5, 0.62, 0.9, 1);
    for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; puff(g, p, cx - 30 + i * 30 + Math.sin(t + i) * 6, 30 - u * 40, 11 + u * 9, p.dark ? '#8e98ae' : '#e2e5ea', sm * (1 - u)); }
    // what is left
    const done = clamp((k - 0.86) / 0.14, 0, 1);
    tag(g, p, cx + 104, bench - 40, 'Fe', p.ink, backOut(done), [cx + 30, bench - 24]);
    tag(g, p, cx + 72, 20, 'Al left over', p.accent, backOut(clamp(done * 1.4 - 0.3, 0, 1)), [cx + 26, 44]);
    if (done > 0) { g.save(); g.globalAlpha = done; text(g, 'Fe₂O₃ used up', W / 2, H - 11, p.dim, 16, 700, 'center', 'middle'); g.restore(); }
  }
  thermite.h = 220; thermite.w = 340;

  // Mg ribbon in a closed jar of O₂: f 0 the ribbon on its clip, O₂ molecules in the jar · 0 → 1 a spark at the bottom,
  // then the ribbon burns upward in a white starburst, puffs of white MgO fill the jar and settle into a heap, the O₂
  // molecules go one by one; it stops when they are gone, with 24% of the ribbon left (2.4 g of 10.00 g) · 2 the Mg left
  // over is ringed
  function mgJar(g, W, H, f, t) {
    const p = pal(); bg(g, W, H, p);
    const k = clamp(f, 0, 1), mark = clamp(f - 1, 0, 1), bench = 188, cx = 150, x0 = cx - 62, x1 = cx + 62, y0 = 44;
    const I = env(k, 0.05, 0.1, 0.76, 0.86), kb = ease(clamp((k - 0.06) / 0.74, 0, 1));
    table(g, p, W, bench);
    // the jar
    g.save(); g.translate(Math.sin(t * 29) * 1.2 * I, 0);
    rrect(g, x0, y0, x1 - x0, bench - y0, 18); g.fillStyle = p.dark ? 'rgba(150,190,240,0.14)' : 'rgba(205,228,250,0.6)'; g.fill();
    const haze = 0.42 * env(k, 0.1, 0.5, 0.8, 1) + 0.1 * clamp((k - 0.8) / 0.2, 0, 1);
    if (haze > 0) { g.fillStyle = 'rgba(255,255,255,' + haze.toFixed(3) + ')'; g.fill(); }
    inkS(g, p, 3); g.stroke();
    // O₂ in the jar: each pair goes as the ribbon burns
    [[cx - 34, 70], [cx + 36, 96], [cx - 40, 128], [cx + 30, 150], [cx + 38, 64]].forEach(([x, y], i) => {
      const s = 1 - clamp((kb - i * 0.16) / 0.12, 0, 1);
      if (s <= 0) return;
      const dx = Math.sin(t * 1.3 + i * 2) * 4, dy = Math.cos(t * 1.1 + i) * 3;
      g.save(); g.translate(x + dx, y + dy); g.rotate(i * 0.8 + Math.sin(t + i) * 0.3); g.scale(s, s);
      [[-5.5, 0], [5.5, 0]].forEach(([ax]) => { g.beginPath(); g.arc(ax, 0, 7, 0, Math.PI * 2); g.fillStyle = '#f0525a'; g.fill(); inkS(g, p, 2); g.stroke(); });
      g.fillStyle = 'rgba(255,255,255,0.55)'; circ(g, -7, -2.5, 2); circ(g, 4, -2.5, 2);
      g.restore();
    });
    // the heap of white MgO on the bottom
    const pile = ease(clamp((k - 0.2) / 0.7, 0, 1));
    if (pile > 0) {   // on the floor of the jar, inside the glass
      g.save(); rrect(g, x0 + 2, y0, x1 - x0 - 4, bench - y0 - 3, 16); g.clip();
      blob(g, p, [-3, -2, -1, 0, 1, 2, 3].map(i => [cx + i * 11 * pile, bench - 3 - 8 * pile - (3 - Math.abs(i)) * 2.2 * pile, 8 * pile]), '#ffffff', 1, 1.6);
      g.restore();
      g.save(); rrect(g, x0, y0, x1 - x0, bench - y0, 18); inkS(g, p, 3); g.stroke(); g.restore();   // the glass in front of it
    }
    // the ribbon: it burns from the bottom up, 76% of it
    const top = 82, len = 94, front = top + len - len * 0.76 * kb;
    const rib = () => { g.beginPath(); for (let y = top; y <= front; y += 3) { const x = cx + Math.sin((y - top) / 8) * 4; y === top ? g.moveTo(x, y) : g.lineTo(x, y); } };
    g.save(); rib(); inkS(g, p, 11); g.stroke(); g.strokeStyle = '#c9ced6'; g.lineWidth = 6.5; g.stroke(); g.translate(-1.5, 0); rib(); g.strokeStyle = '#f2f4f7'; g.lineWidth = 1.6; g.stroke(); g.restore();
    // glass shine over everything inside
    g.save(); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0 + 14, y0 + 22); g.lineTo(x0 + 14, bench - 40); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + 24, y0 + 24); g.lineTo(x0 + 24, y0 + 54); g.stroke(); g.restore();
    // the lid, the rod and its clip
    g.save(); rrect(g, x0 - 14, y0 - 12, x1 - x0 + 28, 12, 6); g.fillStyle = p.dark ? 'rgba(180,205,245,0.45)' : '#e6eef7'; g.fill(); inkS(g, p, 2.6); g.stroke();
    g.fillStyle = p.dark ? '#7d8aa8' : '#aab3c0'; rrect(g, cx - 4, 10, 8, 66, 4); g.fill(); g.stroke();
    circ(g, cx, 10, 7); g.stroke(); rrect(g, cx - 10, 72, 20, 11, 4); g.fill(); g.stroke(); g.restore();
    // the spark that lights it, then the white starburst at the burning end, with puffs of MgO
    if (k > 0 && k < 0.09) { g.save(); star4(g, cx, top + len, 11 + 3 * Math.sin(t * 40), '#fff6c2'); star4(g, cx, top + len, 5, '#ffffff'); g.restore(); }
    if (I > 0) {
      const r = (30 + 5 * Math.sin(t * 15)) * backOut(I);
      g.save(); rrect(g, x0, y0, x1 - x0, bench - y0, 18); g.clip(); g.globalAlpha = 0.5 * I; g.fillStyle = '#e9f6ff'; g.beginPath(); g.arc(cx, front, r * 1.8, 0, Math.PI * 2); g.fill(); g.restore();
      g.save(); burst(g, cx, front, r, r * 0.55, 10, t * 1.2); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = '#7cc4ff'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); g.restore();
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.6 + i / 4) % 1;
        puff(g, p, cx + (i % 2 ? 1 : -1) * (10 + u * 26), front - u * 30, 6 + u * 8, '#ffffff', I * (1 - u));
      }
    }
    g.restore();
    // what is left
    const done = clamp((k - 0.86) / 0.14, 0, 1);
    tag(g, p, x1 + 50, bench - 26, 'MgO', p.ink, backOut(done), [cx + 30, bench - 14]);
    tag(g, p, x0 - 46, 58, 'O₂', '#e0434b', backOut(1 - clamp(k * 6, 0, 1)), [cx - 42, 70]);
    if (done > 0) { g.save(); g.globalAlpha = done; text(g, 'O₂ used up', W / 2, H - 11, p.dim, 16, 700, 'center', 'middle'); g.restore(); }
    if (mark > 0) {
      const my = (top + front) / 2, ry = (front - top) / 2 + 13, m = backOut(mark);
      g.save(); g.globalAlpha = Math.min(1, mark * 2); g.strokeStyle = p.accent; g.lineWidth = 3; g.setLineDash([6, 5]); g.lineDashOffset = -t * 12;
      g.beginPath(); g.ellipse(cx, my, 22 * m, ry * m, 0, 0, Math.PI * 2); g.stroke(); g.restore();
      tag(g, p, x1 + 60, my, 'Mg left over', p.accent, m, [cx + 22, my]);
    }
  }
  mgJar.h = 220; mgJar.w = 340;


  // ---------- cartoon lab pieces for the last three worked examples (teacher, 2026-12-02) ----------
  // Beside the problem, a little bigger than the thermite and Mg scenes. Logical size 420 × 260. They follow the lab
  // references (AGENTS.md): no numbers on glassware; the class balance is blue with an orange band and keys, a steel pan.
  const SW = 420, SH = 260, BENCH = 232;
  // a beaker: glass with a faint tint, rounded bottom corners, a rim with a spout, marks up one side, one shine, a bright
  // liquid with a lighter surface. inside(): drawn in the liquid (behind it, the liquid is see-through)
  function cBeaker(g, p, x, y, w, h, surf, col, inside) {
    const bot = y + h, body = () => { g.beginPath(); g.moveTo(x, y); g.lineTo(x, bot - 14); g.quadraticCurveTo(x, bot, x + 14, bot); g.lineTo(x + w - 14, bot); g.quadraticCurveTo(x + w, bot, x + w, bot - 14); g.lineTo(x + w, y); };
    g.save(); body(); g.closePath(); g.fillStyle = p.dark ? 'rgba(150,190,240,0.14)' : 'rgba(214,232,248,0.55)'; g.fill(); g.restore();
    if (inside) inside();
    if (col) {
      g.save(); body(); g.closePath(); g.clip();
      g.globalAlpha = 0.78; g.fillStyle = col; g.fillRect(x, surf, w, bot - surf);
      g.globalAlpha = 1; g.fillStyle = A.mix(col, '#ffffff', 0.45); g.beginPath(); g.ellipse(x + w / 2, surf, w / 2, 5, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    g.save(); inkS(g, p, 1.8); g.globalAlpha = 0.6;
    for (let i = 1; i <= 4; i++) { const yy = bot - (h - 20) * i / 5; g.beginPath(); g.moveTo(x + w - 4, yy); g.lineTo(x + w - (i % 2 ? 16 : 11), yy); g.stroke(); }
    g.restore();
    g.save(); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 9, y + 16); g.lineTo(x + 9, bot - 18); g.stroke(); g.restore();
    g.save(); body(); inkS(g, p, 3); g.stroke();
    g.beginPath(); g.ellipse(x + w / 2, y, w / 2, 5, 0, 0, Math.PI * 2); g.lineWidth = 2.4; g.stroke();
    g.beginPath(); g.moveTo(x + 2, y - 2); g.quadraticCurveTo(x - 6, y - 6, x - 9, y - 9); g.lineWidth = 3; g.stroke(); g.restore();
  }
  // the class balance: a body a little narrower at the top, an orange band along its base, a pale display with glare and
  // dark digits, two orange keys, a steel pan on a short post, dark feet and a soft shadow. Returns the top of the pan.
  function cBalance(g, p, cx, w, reading) {
    const b = BENCH, h = 50, top = b - 6 - h, tw = w * 0.84;
    g.save(); g.fillStyle = 'rgba(0,0,0,0.14)'; g.beginPath(); g.ellipse(cx, b + 1, w * 0.56, 5, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.save(); g.fillStyle = '#2a3140'; rrect(g, cx - w / 2 + 8, b - 7, 16, 7, 2); g.fill(); rrect(g, cx + w / 2 - 24, b - 7, 16, 7, 2); g.fill();
    g.beginPath(); g.moveTo(cx - tw / 2, top); g.lineTo(cx + tw / 2, top); g.lineTo(cx + w / 2, b - 6); g.lineTo(cx - w / 2, b - 6); g.closePath();
    g.fillStyle = '#3f7fd9'; g.fill(); g.save(); g.clip(); g.fillStyle = '#f08a24'; g.fillRect(cx - w / 2, b - 17, w, 11);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(cx - w / 2, top, w, 6); g.restore();
    inkS(g, p, 3); g.stroke();
    // the display and its keys, all inside the body (teacher, 2026-12-02: the display stuck out past the body's slanted
    // side and the glare ran through the digits). The glare stays in the display's left end; the digits sit to its right.
    const dw = w * 0.5, dx = cx - w * 0.37, dy = top + 9, kx = dx + dw + 13;
    rrect(g, dx, dy, dw, 22, 5); g.fillStyle = '#e6f2df'; g.fill();
    g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(dx + 3, dy + 17); g.lineTo(dx + 11, dy + 3); g.moveTo(dx + 9, dy + 19); g.lineTo(dx + 15, dy + 8); g.stroke(); g.restore();
    rrect(g, dx, dy, dw, 22, 5); inkS(g, p, 2.2); g.stroke();
    g.save(); g.font = '700 15px ' + FONT;
    const room = dw - 26, size = Math.min(15, 15 * room / g.measureText(reading).width); g.restore();
    text(g, reading, dx + dw - 7, dy + 11.5, '#1d2433', size, 700, 'right', 'middle');
    [0, 1].forEach(i => { g.beginPath(); g.arc(kx + i * 18, dy + 11, 6, 0, Math.PI * 2); g.fillStyle = '#f08a24'; g.fill(); inkS(g, p, 2); g.stroke(); });
    // the post and the pan
    rrect(g, cx - 6, top - 9, 12, 10, 2); g.fillStyle = '#8b95a5'; g.fill(); inkS(g, p, 2); g.stroke();
    rrect(g, cx - w * 0.36, top - 16, w * 0.72, 8, 4); g.fillStyle = '#c9d0da'; g.fill(); inkS(g, p, 2.4); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.6)'; rrect(g, cx - w * 0.3, top - 14, w * 0.3, 2.5, 1.2); g.fill();
    g.restore();
    return top - 16;
  }
  // a lump of rock with speckles
  function cRock(g, p, cx, cy, r, seed, col, sq) {
    g.save(); g.translate(cx, cy); g.scale(1 + (sq || 0), 1 - (sq || 0));
    g.beginPath();
    for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, rr = r * (0.84 + rnd(i % 12, seed) * 0.26), x = Math.cos(a) * rr * 1.2, y = Math.sin(a) * rr * 0.82; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath(); g.fillStyle = col || '#e7e0cf'; g.fill(); inkS(g, p, 2.6); g.stroke(); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.3, r * 0.4, r * 0.18, -0.4, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 10; i++) { g.fillStyle = 'rgba(120,104,84,0.6)'; circ(g, (rnd(i, seed + 1) - 0.5) * r * 2, (rnd(i, seed + 2) - 0.5) * r * 1.4, 1.4 + rnd(i, seed + 3)); }
    g.restore();
  }
  // a CO₂ molecule: O, C, O
  function cCO2(g, p, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    [[-13, '#f0525a', 7.5], [13, '#f0525a', 7.5], [0, '#6b7280', 8]].forEach(([dx, col, r]) => { g.beginPath(); g.arc(dx, 0, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); inkS(g, p, 2); g.stroke(); });
    g.fillStyle = 'rgba(255,255,255,0.5)'; circ(g, -15, -3, 2.2); circ(g, 11, -3, 2.2); circ(g, -2, -3, 2.2);
    g.restore();
  }
  // a bar with a value over it: dashed outline for what we calculate, solid for what we measure
  function cBar(g, p, x, base, w, h, col, solid, val, lab, k) {
    const hh = h * k;
    g.save(); rrect(g, x, base - hh, w, Math.max(hh, 0.1), 7);
    if (solid) { g.fillStyle = col; g.fill(); inkS(g, p, 2.6); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.45)'; rrect(g, x + 6, base - hh + 6, 5, Math.max(0, hh - 12), 2.5); g.fill(); }
    else { g.fillStyle = hexA(col, 0.25); g.fill(); inkS(g, p, 2.4); g.setLineDash([6, 5]); g.stroke(); }
    g.restore();
    g.save(); g.globalAlpha = k; text(g, val, x + w / 2, base - hh - 13, p.ink, 15, 700, 'center', 'middle'); g.restore();
    g.save(); g.globalAlpha = Math.min(1, k); text(g, lab, x + w / 2, base + 14, p.dim, 13, 700, 'center', 'middle'); g.restore();
  }

  // percentage yield. spec: { theo, actual, theoText, actualText, pct }. f: 0 a copper coil in colourless AgNO₃(aq) ·
  // 1 silver crystals grow on it and the solution turns blue · 2 the silver, dried on filter paper, hops onto the balance ·
  // 3 the beaker and the balance shrink to the sides to make room for two bars, theoretical (dashed) and actual (solid),
  // and the percentage. Nothing leaves (teacher, 2026-12-02: the students see where each number came from).
  const shrink = (g, ax, s) => { g.translate(ax, BENCH); g.scale(s, s); g.translate(-ax, -BENCH); };
  function yieldLab(g, W, H, spec, f, t) {
    const p = pal(); bg(g, W, H, p);
    const k1 = ease(seg(f, 0, 1)), k2 = seg(f, 1, 2), u3 = seg(f, 2, 3);
    const k3 = ease(clamp(u3 / 0.5, 0, 1)), kb = clamp((u3 - 0.45) / 0.55, 0, 1);   // the pieces move aside, then the bars grow
    table(g, p, W, BENCH);
    // the beaker and the coil (at the last step, smaller in the left corner)
    {
      g.save(); shrink(g, 16, 1 - 0.28 * k3);
      const x = 36, y = 104, w = 128, h = BENCH - 104, surf = 128, cx = x + w / 2;
      const turns = 5, top = surf + 22, bot = BENCH - 18, rx = 28, ry = 7;
      const coil = front => { for (let i = 0; i < turns; i++) { const yy = top + (bot - top) * (i + 0.5) / turns; g.beginPath(); g.ellipse(cx, yy, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : 2 * Math.PI); inkS(g, p, 7); g.stroke(); g.strokeStyle = front ? '#e0813f' : '#a9552a'; g.lineWidth = 4; g.stroke(); } };
      cBeaker(g, p, x, y, w, h, surf, A.mix('#eef4fa', '#3f8fdc', k1), () => coil(false));
      coil(true);
      g.save(); inkS(g, p, 7); g.beginPath(); g.moveTo(cx + rx, top + (bot - top) * 0.5 / turns); g.lineTo(cx + 4, y - 16); g.stroke(); g.strokeStyle = '#e0813f'; g.lineWidth = 4; g.stroke(); g.restore();
      g.save(); rrect(g, x - 16, y - 20, w + 32, 9, 4.5); g.fillStyle = p.dark ? 'rgba(190,210,245,0.5)' : '#e6eef7'; g.fill(); inkS(g, p, 2.4); g.stroke(); g.restore();
      // silver crystals: spiky tufts with a twinkle
      if (k1 > 0 && k2 < 0.3) for (let i = 0; i < 14; i++) {
        const tu = Math.floor(rnd(i, 7) * turns), a = rnd(i, 9) * Math.PI, x0 = cx + Math.cos(a) * rx, y0 = top + (bot - top) * (tu + 0.5) / turns + Math.sin(a) * ry;
        const s = k1 * (1 - clamp(k2 / 0.3, 0, 1));
        g.save(); g.translate(x0, y0); g.scale(s, s); g.strokeStyle = INK(p); g.lineWidth = 4.5; g.lineCap = 'round';
        const sp = [-2.2, -1.6, -1, -0.5];
        sp.forEach(an => { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * 10, Math.sin(an) * 10); g.stroke(); });
        g.strokeStyle = '#e8edf3'; g.lineWidth = 2.4; sp.forEach(an => { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * 10, Math.sin(an) * 10); g.stroke(); });
        g.restore();
        if (i % 4 === 0) { g.save(); g.globalAlpha = s * (0.5 + 0.5 * Math.sin(t * 5 + i)); star4(g, x0 + 6, y0 - 9, 5, '#ffffff'); g.restore(); }
      }
      tag(g, p, cx + 4, 56, 'Cu wire', '#c0632a', backOut(1 - clamp(k1 * 3, 0, 1)), [cx + 4, y - 18]);
      g.restore();
    }
    // the balance, and the silver on filter paper hopping onto it (at the last step, smaller on the right)
    const bx = 312;
    g.save(); g.translate(40 * k3, 0); shrink(g, bx, 1 - 0.2 * k3);
    const pan = cBalance(g, p, bx, 160, (spec.actual * ease(clamp((k2 - 0.6) / 0.4, 0, 1))).toFixed(2) + ' g');
    if (k2 > 0) {
      const u = ease(clamp(k2 / 0.7, 0, 1)), x = lerp(100, bx, u), y = lerp(150, pan, u) - Math.sin(Math.PI * u) * 80;
      const land = clamp((k2 - 0.68) / 0.12, 0, 1), sq = Math.sin(Math.PI * land) * 0.18;
      g.save(); g.translate(x, y); g.scale(1 + sq, 1 - sq);
      g.beginPath(); g.ellipse(0, -2, 44, 6, 0, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill(); inkS(g, p, 2.2); g.stroke();
      blob(g, p, [[-16, -8, 9], [-4, -12, 11], [10, -9, 10], [20, -6, 7]], '#b4bcc7', 1, 1.6);
      if (k2 > 0.8) { g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 5); star4(g, 12, -18, 5, '#ffffff'); }
      g.restore();
      tag(g, p, bx + 24, pan - 62, 'Ag, dried', p.ink, backOut(clamp((k2 - 0.75) / 0.25, 0, 1)), [bx + 8, pan - 16]);
    }
    g.restore();
    // theoretical and actual yield, between the beaker and the balance
    if (kb > 0) {
      const base = BENCH - 26, most = 120, m = backOut(kb);
      cBar(g, p, 154, base, 44, most, '#9aa3b0', false, spec.theoText, 'theoretical', m);
      cBar(g, p, 226, base, 44, most * spec.actual / spec.theo, '#c9d0da', true, spec.actualText, 'actual', m);
      tag(g, p, 212, 34, spec.pct + ' yield', p.accent, backOut(clamp(kb * 1.4 - 0.4, 0, 1)));
    }
  }
  yieldLab.h = SH; yieldLab.w = SW;

  // percentage purity. spec: { sample, sampleText, pure, pureText, otherText, gasText, pct }. f: 0 the limestone on the
  // balance · 1 it hops onto the gauze over the burner and CO₂ molecules rise off it · 2 the burner makes room for the
  // sample as a bar: the CaCO₃ part and the other minerals
  function purity(g, W, H, spec, f, t) {
    const p = pal(); bg(g, W, H, p);
    const k1 = ease(seg(f, 0, 1)), k2 = ease(seg(f, 1, 2));
    table(g, p, W, BENCH);
    const pan = cBalance(g, p, 96, 150, f < 0.3 ? spec.sampleText : '0.0 g');
    // the burner, a tripod and a gauze
    const bcx = 300, gy = 128;
    if (k2 < 1) {
      g.save(); g.globalAlpha = 1 - k2; g.translate(60 * k2, 0);
      const on = clamp((f - 0.35) / 0.25, 0, 1);
      g.save(); inkS(g, p, 6); g.beginPath(); g.moveTo(bcx - 56, BENCH); g.lineTo(bcx - 46, gy); g.moveTo(bcx + 56, BENCH); g.lineTo(bcx + 46, gy); g.stroke();
      g.strokeStyle = p.dark ? '#9aa6c2' : '#7d8797'; g.lineWidth = 3; g.stroke(); g.restore();
      g.save(); rrect(g, bcx - 32, BENCH - 10, 64, 10, 4); g.fillStyle = '#6b7a99'; g.fill(); inkS(g, p, 2.4); g.stroke();
      rrect(g, bcx - 9, BENCH - 66, 18, 58, 4); g.fillStyle = '#8fa0bf'; g.fill(); g.stroke();
      rrect(g, bcx - 12, BENCH - 40, 24, 8, 3); g.fillStyle = '#f08a24'; g.fill(); g.stroke(); g.restore();
      if (on > 0) {
        const fl = 1 + Math.sin(t * 11) * 0.07, ft = BENCH - 66;
        g.save(); g.globalAlpha *= on; g.beginPath(); g.moveTo(bcx - 10, ft); g.quadraticCurveTo(bcx - 14, ft - 26 * fl, bcx, ft - 50 * fl); g.quadraticCurveTo(bcx + 14, ft - 26 * fl, bcx + 10, ft); g.closePath();
        g.fillStyle = '#7fb4ff'; g.fill(); inkS(g, p, 2.2); g.stroke();
        g.beginPath(); g.moveTo(bcx - 5, ft); g.quadraticCurveTo(bcx - 6, ft - 14, bcx, ft - 26 * fl); g.quadraticCurveTo(bcx + 6, ft - 14, bcx + 5, ft); g.closePath(); g.fillStyle = '#e3f0ff'; g.fill(); g.restore();
      }
      g.save(); inkS(g, p, 7); g.beginPath(); g.moveTo(bcx - 62, gy); g.lineTo(bcx + 62, gy); g.stroke(); g.strokeStyle = '#9aa3b0'; g.lineWidth = 4; g.setLineDash([3, 3]); g.stroke(); g.restore();
      g.restore();
    }
    // the rock: on the pan, then a hop to the gauze (squash on landing)
    const mv = ease(clamp(f / 0.4, 0, 1)), land = clamp((f - 0.36) / 0.14, 0, 1), sq = Math.sin(Math.PI * land) * 0.16;
    const rx = lerp(96, bcx, mv) + 60 * k2, ry = lerp(pan - 18, gy - 18, mv) - Math.sin(Math.PI * mv) * 70;
    if (k2 < 1) { g.save(); g.globalAlpha = 1 - k2; cRock(g, p, rx, ry, 22, 3, '#e7e0cf', sq); g.restore(); }
    // CO₂ rising off it
    const gas = clamp((f - 0.45) / 0.3, 0, 1) * (1 - k2);
    if (gas > 0) for (let i = 0; i < 5; i++) {
      const u = (t * 0.3 + i / 5) % 1;
      g.save(); g.globalAlpha = gas * Math.min(1, (1 - u) * 1.8); cCO2(g, p, bcx + (i % 2 ? 1 : -1) * (14 + u * 40) + Math.sin(t * 1.4 + i) * 5, gy - 34 - u * 90, 0.8, Math.sin(t + i * 2) * 0.6); g.restore();
    }
    tag(g, p, bcx - 92, 40, spec.gasText, '#e0434b', backOut(clamp((f - 0.6) / 0.4, 0, 1)) * (1 - k2));
    // the sample as a bar: CaCO₃ at the bottom, the other minerals on top
    if (k2 > 0) {
      const x = 206, w = 64, top = 46, hh = BENCH - 18 - top, hp = hh * spec.pure / spec.sample, m = backOut(k2);
      g.save(); g.translate(x + w / 2, BENCH - 18); g.scale(1, m); g.translate(-(x + w / 2), -(BENCH - 18));
      rrect(g, x, top, w, hh, 9); g.fillStyle = '#c9b38c'; g.fill(); g.save(); g.clip(); g.fillStyle = '#f6f2e8'; g.fillRect(x, top + hh - hp, w, hp); g.restore();
      inkS(g, p, 2.8); rrect(g, x, top, w, hh, 9); g.stroke(); g.beginPath(); g.moveTo(x, top + hh - hp); g.lineTo(x + w, top + hh - hp); g.lineWidth = 2; g.stroke();
      g.restore();
      g.save(); g.globalAlpha = k2; text(g, spec.pct, x + w / 2, top + hh - hp / 2, '#1d2433', 16, 700, 'center', 'middle'); text(g, spec.sampleText + ' sample', x + w / 2, top - 14, p.dim, 14, 700, 'center', 'middle'); g.restore();
      tag(g, p, 340, top + hh - hp / 2, spec.pureText, p.ink, backOut(clamp(k2 * 1.3 - 0.3, 0, 1)), [x + w, top + hh - hp / 2]);
      tag(g, p, 340, top + (hh - hp) / 2 - 6, spec.otherText, p.dim, backOut(clamp(k2 * 1.3 - 0.3, 0, 1)), [x + w, top + (hh - hp) / 2]);
    }
  }
  purity.h = SH; purity.w = SW;

  // putting it together. spec: { start, end, answers: [[label, value] × 3] }. f: 0 marble chips in HCl on the balance ·
  // 1 they fizz for 5 minutes (stopwatch), CO₂ escapes and the reading drops · 2, 3, 4 the answers pop up in tags that
  // point at what they are about: (A) the CaCl₂ in the solution, (B) the chips left, (C) the CO₂ that escaped
  function marble(g, W, H, spec, f, t) {
    const p = pal(); bg(g, W, H, p);
    const k1 = seg(f, 0, 1), cx = 128, fizz = f > 0.02 && f < 1 ? 1 : 0, tt = fizz ? t : 0;
    table(g, p, W, BENCH);
    const pan = cBalance(g, p, cx, 176, lerp(spec.start, spec.end, ease(k1)).toFixed(2) + ' g');
    const bw = 104, bh = 104, bx = cx - bw / 2, by = pan - bh, surf = by + 30;
    const chips = [[-30, 0, 11], [-8, -2, 12], [14, 0, 10], [32, -1, 11], [-20, -15, 9], [4, -16, 10]];
    const sh = 1 - 0.3 * ease(k1);
    cBeaker(g, p, bx, by, bw, bh, surf, '#eef4fa', () => {
      chips.forEach(([dx, dy, r], i) => cRock(g, p, cx + dx, pan - 12 + dy, r * sh, 20 + i, '#f4f2ec'));
      for (let i = 0; i < 12; i++) {
        const u = ((tt * (0.6 + rnd(i, 2) * 0.4) + rnd(i, 3)) % 1), x = cx + (rnd(i, 4) - 0.5) * 80 + Math.sin(tt * 3 + i) * 2, y = pan - 20 - u * (pan - 20 - surf);
        g.save(); g.globalAlpha = (fizz ? 1 : 0.4) * (0.4 + 0.6 * (1 - u)); g.beginPath(); g.arc(x, y, 2.5 + rnd(i, 5) * 2.5, 0, Math.PI * 2);
        g.fillStyle = 'rgba(255,255,255,0.7)'; g.fill(); inkS(g, p, 1.4); g.stroke(); g.restore();
      }
    });
    // CO₂ leaving the top
    if (fizz) for (let i = 0; i < 3; i++) {
      const u = (t * 0.45 + i / 3) % 1;
      g.save(); g.globalAlpha = Math.min(1, (1 - u) * 1.6); cCO2(g, p, cx - 20 + i * 20 + Math.sin(t * 1.5 + i) * 6, by - 12 - u * 70, 0.62, Math.sin(t + i) * 0.7); g.restore();
    }
    // the stopwatch
    const sx = 382, sy = 40, r = 22, secs = Math.round(300 * ease(k1));
    g.save(); g.translate(sx, sy); g.rotate(fizz ? Math.sin(t * 18) * 0.04 : 0);
    rrect(g, -7, -r - 12, 14, 10, 3); g.fillStyle = '#f08a24'; g.fill(); inkS(g, p, 2.2); g.stroke();
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill(); inkS(g, p, 3); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); g.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); inkS(g, p, 1.6); g.stroke(); }
    const a = -Math.PI / 2 + Math.PI * 2 * (secs % 60) / 60;
    g.strokeStyle = '#e0434b'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); g.stroke();
    g.fillStyle = INK(p); circ(g, 0, 0, 3); g.restore();
    text(g, Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0'), sx, sy + r + 16, p.ink, 16, 700, 'center', 'middle');
    // the answers
    const ans = spec.answers.map(x => x[1]), pop = i => backOut(clamp(f - (i + 1), 0, 1));
    // top to bottom in the order of what they point at, so no pointer crosses a tag
    tag(g, p, 322, 116, '(C) ' + ans[2], '#e0434b', pop(2), [cx + 22, by - 26]);
    tag(g, p, 322, 158, '(A) ' + ans[0], p.ink, pop(0), [cx + 40, surf + 26]);
    tag(g, p, 322, 200, '(B) ' + ans[1] + ' left', p.accent, pop(1), [cx + 40, pan - 14]);
  }
  marble.h = SH; marble.w = SW;

  global.StDraw3 = { mix, thermite, mgJar, yieldLab, purity, marble };
})(window);
