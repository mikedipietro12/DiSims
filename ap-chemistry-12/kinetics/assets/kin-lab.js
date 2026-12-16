/* KinLab: the particle engine for the kinetics unit (Guide 1, and the Collision Theory Sandbox to come).
   Deterministic: a world built from the same seed always moves the same way, so a scene can restart, and the self-test
   and screenshots see the same thing every time. No drawing here (KinDraw draws a world).
   Particles are discs in a box: they bounce off the walls and off fixed solid particles, and off one another (equal
   masses, elastic). Every hit and collision is counted with its time; a rule decides which ones are effective. */
(function (global) {
  'use strict';
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function gauss(R) { const a = Math.max(1e-9, R()), b = R(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); }

  // collision radius of each kind, in picture units (particles drawn larger than to scale; the radii match KinDraw.MOL)
  const R = { H2: 10, I2: 15, HI: 13, H3O: 5.5, HCO3: 6.5, H2O2: 7, H2O: 6.5, O2: 7.5, CO2: 12, A: 8, B: 8, C: 8, AB: 10, AC: 10 };

  // o: { w, h, seed, solids: [{ x, y, r, kind }], groups: [{ kind, n, r, speed | sig }], gap }
  // speed: every particle moves at that speed in a random direction; sig: speeds spread as in a real gas (2D)
  function world(o) {
    const Rn = rng(o.seed || 1), solids = (o.solids || []).map(q => Object.assign({}, q)), ps = [];
    (o.groups || []).forEach(gp => {
      for (let i = 0; i < gp.n; i++) {
        const r = gp.r || R[gp.kind] || 7;
        let x, y, ok, tries = 0;
        do {
          x = r + 2 + Rn() * (o.w - 2 * r - 4); y = r + 2 + Rn() * (o.h - 2 * r - 4);
          ok = solids.every(q => Math.hypot(q.x - x, q.y - y) > q.r + r + 6) && ps.every(q => Math.hypot(q.x - x, q.y - y) > q.r + r + (o.gap || 6));
        } while (!ok && ++tries < 400);
        let vx, vy;
        if (gp.sig) { vx = gauss(Rn) * gp.sig; vy = gauss(Rn) * gp.sig; }
        else { const a = Rn() * Math.PI * 2; vx = Math.cos(a) * gp.speed; vy = Math.sin(a) * gp.speed; }
        ps.push({ kind: gp.kind, r, x, y, vx, vy, ang: Rn() * Math.PI * 2, spin: (Rn() - 0.5) * 4, born: -9 });
      }
    });
    return { w: o.w, h: o.h, solids, ps, t: 0, hits: [], coll: [], eff: [], triple: [], flashes: [], scale: 1 };
  }

  // speeds × k (a temperature change: speed ∝ √T)
  function heat(W, k) { W.ps.forEach(q => { q.vx *= k; q.vy *= k; }); W.scale *= k; }

  // one step of dt seconds. rule (all optional):
  //   solid(W, p, q) → true if the hit on solid q is effective (it may change p or q)
  //   pairs: false to let the particles pass through one another
  //   pair(W, a, c, vn) → true if the collision is effective; vn = the speed along the line of centres
  //   wall: the box's right wall (pressure: the room gets smaller)
  function step(W, dt, rule) {
    rule = rule || {};
    const w = rule.wall || W.w;
    W.t += dt;
    W.ps.forEach(p => {
      p.x += p.vx * dt; p.y += p.vy * dt; p.ang += p.spin * dt;
      // a product gas (rise: true) floats straight up and out of the solution: no walls, no solids
      if (p.rise) { if (p.y < -p.r) p.out = true; return; }
      if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx); }
      if (p.x > w - p.r) { p.x = w - p.r; p.vx = -Math.abs(p.vx); }
      if (p.y < p.r) { p.y = p.r; p.vy = Math.abs(p.vy); }
      if (p.y > W.h - p.r) { p.y = W.h - p.r; p.vy = -Math.abs(p.vy); }
      W.solids.forEach(q => {
        if (q.gone) return;
        const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy), rr = p.r + q.r;
        if (d >= rr || d === 0) return;
        const nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny;
        if (vn < 0) {
          p.vx -= 2 * vn * nx; p.vy -= 2 * vn * ny;
          W.hits.push(W.t);
          const eff = rule.solid ? rule.solid(W, p, q) : false;
          if (eff) W.eff.push(W.t);
          W.flashes.push({ x: q.x + nx * q.r, y: q.y + ny * q.r, age: 0, eff, small: true });
        }
        p.x = q.x + nx * rr; p.y = q.y + ny * rr;
      });
    });
    if (rule.pairs !== false) {
      const ps = W.ps;
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i], c = ps[j];
        if (a.rise || c.rise) continue;   // a product gas on its way out hits nothing
        const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy), rr = a.r + c.r;
        if (d >= rr || d === 0) continue;
        const nx = dx / d, ny = dy / d, vn = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
        if (vn < 0) {
          a.vx += vn * nx; a.vy += vn * ny; c.vx -= vn * nx; c.vy -= vn * ny;
          W.coll.push(W.t);
          // a third particle touching either one at the same moment: a three-particle collision
          if (ps.some(q => q !== a && q !== c && (Math.hypot(q.x - a.x, q.y - a.y) < q.r + a.r + 1 || Math.hypot(q.x - c.x, q.y - c.y) < q.r + c.r + 1))) W.triple.push(W.t);
          const eff = rule.pair ? rule.pair(W, a, c, -vn) : false;
          if (eff) { W.eff.push(W.t); W.flashes.push({ x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, age: 0, eff: true }); }
        }
        const push = (rr - d) / 2; a.x -= nx * push; a.y -= ny * push; c.x += nx * push; c.y += ny * push;
      }
    }
    W.flashes.forEach(f => f.age += dt); W.flashes = W.flashes.filter(f => f.age < 0.5);
    if (W.ps.some(p => p.out)) W.ps = W.ps.filter(p => !p.out);
  }

  // runs a world forward to time u in fixed steps (a scene drawn at any moment, or again after a restart)
  const DT = 1 / 60;
  function runTo(W, u, rule, build) {
    if (!W || u < W.t - 1e-9) W = build();
    let n = 0;
    while (W.t + DT <= u + 1e-9 && n++ < 4000) step(W, DT, typeof rule === 'function' ? rule(W) : rule);
    return W;
  }
  // events per second over the last `win` seconds
  const perSec = (list, t, win) => list.filter(x => x > t - win && x <= t).length / win;

  // H₂ + I₂ → 2 HI when the collision is hard enough (orientation is left to the close-up scenes).
  // UTH is set so 3% of H₂–I₂ collisions react at 300 K, 17% at 600 K (flux-weighted, P = e^(−u²/4σ²)).
  const SIG = 46, UTH = 3.74 * SIG;
  const hiRule = { pair: (W, a, c, vn) => {
    const pair = (a.kind === 'H2' && c.kind === 'I2') || (a.kind === 'I2' && c.kind === 'H2');
    if (pair && vn > UTH) { a.kind = c.kind = 'HI'; a.r = c.r = R.HI; a.born = c.born = W.t; return true; }
    return false;
  } };

  global.KinLab = { rng, gauss, R, world, heat, step, runTo, perSec, DT, SIG, UTH, hiRule };
})(window);
