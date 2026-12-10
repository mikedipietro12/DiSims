/* Crystal Structures Guide: scroll sections, the sticky stage, presentation view (P) and the test buttons.
   The scroll, presentation and narrow-screen handling follow the IMF Introduction (guide.html).
   Each section names its crystals in data-options="Label: key; Label: key" (keys: CrystalStage.SCENES), or shows
   tiles with data-view="overview". The last section, Comparing Crystals, is a full-width chart under the stage
   (.cr-chart-beat), with a small moving picture of each crystal (CrystalStage.picture). */
(function () {
  'use strict';

  const TILES = {
    overview: [
      { key: 'nacl', title: 'Ionic', lines: ['Particles: + and − ions', 'Held by: ionic bonds'] },
      { key: 'diamond', title: 'Covalent', lines: ['Particles: atoms', 'Held by: covalent bonds'] },
      { key: 'i2', title: 'Molecular', lines: ['Particles: molecules', 'Held by: intermolecular forces'] },
      { key: 'cu', title: 'Metallic', lines: ['Particles: metal ions, electrons', 'Held by: metallic bonds'] },
    ],
  };

  const beats = Array.prototype.slice.call(document.querySelectorAll('.guide-beat'));
  const badge = document.getElementById('forceBadge');
  const formulas = document.getElementById('pairFormulas');
  const altRow = document.getElementById('altPairRow');
  const controls = document.getElementById('guideControls');
  const panel = document.querySelector('.guide-stage-panel');
  const live = document.getElementById('crLive');
  const btn = {
    hit: document.getElementById('tHit'), heat: document.getElementById('tHeat'),
    conduct: document.getElementById('tConduct'), water: document.getElementById('tWater'), reset: document.getElementById('tReset'),
  };
  const out = { hit: document.getElementById('oHit'), heat: document.getElementById('oHeat'), conduct: document.getElementById('oConduct'), water: document.getElementById('oWater') };
  const names = { hit: document.querySelector('#tHit .cr-test-name'), heat: document.getElementById('nHeat'), conduct: document.getElementById('nConduct'), water: document.getElementById('nWater') };
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeBeat = null, activeId = null, optionIdx = 0, sceneKey = null;

  // Narrow screens: each section's text, then the stage under it (assets/guide-inline.js)
  const inline = GuideInline.attach({
    stage: panel, beats,
    skip: b => b.classList.contains('cr-chart-beat'),   // the summary chart has no stage under it
    current: () => activeBeat,
    activate: b => applyBeat(b),
    presenting: () => document.body.classList.contains('learn-mode'),
  });

  const stage = CrystalStage.create(document.getElementById('crStage'), { onChange: syncButtons });
  // the summary chart's pictures, one crystal of each type
  document.querySelectorAll('.cr-chart-pic').forEach(svg => CrystalStage.picture(svg, svg.dataset.key, +svg.dataset.scale || 0.4));

  function measureControls() { panel.style.setProperty('--controls-h', controls.offsetHeight + 'px'); }
  measureControls();
  if (window.ResizeObserver) new ResizeObserver(measureControls).observe(controls);

  function swapText(el, text) {
    if (el.dataset.next === text || (!el.dataset.next && el.textContent === text)) return;
    el.dataset.next = text;
    clearTimeout(el._swapTimer);
    if (reduced) { el.textContent = text; delete el.dataset.next; return; }
    el.classList.add('is-swapping');
    el._swapTimer = setTimeout(() => { el.textContent = text; delete el.dataset.next; el.classList.remove('is-swapping'); }, 140);
  }

  // data-options="NaCl: nacl; MgO: mgo" → [{ label, key }]
  function sceneOptions(el) {
    return (el.dataset.options || '').split(';').map(part => {
      const i = part.indexOf(':');
      return i < 0 ? null : { label: part.slice(0, i).trim(), key: part.slice(i + 1).trim() };
    }).filter(Boolean);
  }
  const beatTitle = el => (el.querySelector('h2') ? el.querySelector('h2').textContent : 'Crystal Structures');

  /* ---------- the test buttons ---------- */
  let lastSaid = '';
  function syncButtons() {
    const s = stage.status(), r = s.results;
    // a salt, a metal and a molecular solid take more than one hit (each adds to the last), up to a limit
    const spent = s.hitsLeft <= 0, wet = s.wet > 0;
    btn.hit.disabled = s.hitBlocked || s.busy || spent || wet;
    btn.hit.title = wet ? 'Take it out of the water first' : s.hitBlocked ? 'Cool it first' : spent ? 'Reset to start again' : '';
    names.hit.textContent = s.hitAgain && !spent ? 'Hit it again' : 'Hit it';
    out.hit.textContent = r.hit || '';

    const heating = s.heat === 1 || s.heat === -1;
    names.heat.textContent = s.heat === 1 ? 'Heating…' : s.heat === -1 ? 'Cooling…' : s.heat === 2 ? 'Cool it' : 'Heat it';
    btn.heat.setAttribute('aria-pressed', s.heat === 2 || s.heat === 1 ? 'true' : 'false');
    btn.heat.disabled = heating || s.busy || wet;
    btn.heat.title = wet ? 'Take it out of the water first' : '';
    out.heat.textContent = r.heat || '';

    names.conduct.textContent = s.conduct ? 'Stop the test' : 'Test conductivity';
    btn.conduct.setAttribute('aria-pressed', s.conduct ? 'true' : 'false');
    btn.conduct.disabled = s.busy || s.heat === -1 || wet;
    btn.conduct.title = wet ? 'Take it out of the water first' : '';
    const yn = v => (v ? 'yes' : 'no');
    const parts = [];
    if (r.solid != null) parts.push('Solid: ' + yn(r.solid));
    if (r.melted != null) parts.push(s.word + ': ' + yn(r.melted));
    out.conduct.textContent = parts.join(' · ');

    // drop a piece in water (a zoomed-out view), then take it out to go back to the crystal
    names.water.textContent = s.wet === 2 ? 'Take it out' : 'Drop in water';
    btn.water.setAttribute('aria-pressed', wet ? 'true' : 'false');
    btn.water.disabled = s.wet === 1 || s.busy || s.heat !== 0 || s.melted;
    btn.water.title = s.heat !== 0 || s.melted ? 'Cool it first' : '';
    out.water.textContent = r.water || '';
    if (sceneKey) swapText(formulas, CrystalStage.SCENES[sceneKey].formula + (wet ? ' in water' : ''));

    btn.reset.disabled = s.busy || heating || s.wet === 1;

    // say each new result once, for screen readers
    const said = [r.hit, r.heat, out.conduct.textContent, r.water].filter(Boolean).join('. ');
    if (said !== lastSaid) { lastSaid = said; live.textContent = said; }
  }
  btn.hit.addEventListener('click', () => stage.hit());
  btn.heat.addEventListener('click', () => stage.heat());
  btn.conduct.addEventListener('click', () => stage.conduct());
  btn.water.addEventListener('click', () => stage.water());
  btn.reset.addEventListener('click', () => stage.reset());

  /* ---------- sections ---------- */
  function applyBeat(el, opts) {
    if (!el) return;
    inline.place(el);
    opts = opts || {};
    activeBeat = el;
    activeId = el.id;
    // the summary chart is a section of its own, not on the stage: the stage keeps the last crystal
    const chart = el.classList.contains('cr-chart-beat');
    document.body.classList.toggle('cr-chart-on', chart);   // presentation view: the chart takes the stage's place
    if (chart) {
      swapText(badge, beatTitle(el));
      beats.forEach(b => b.classList.toggle('is-active', b === el));
      return;
    }
    optionIdx = opts.option || 0;
    const view = el.dataset.view;
    const options = sceneOptions(el);

    panel.classList.toggle('is-intro', !!view);
    controls.inert = !!view;
    if (view) {
      sceneKey = null;
      stage.tiles(TILES[view]);
      swapText(formulas, '');
    } else {
      const opt = options[optionIdx] || options[0];
      sceneKey = opt.key;
      stage.show(opt.key);
      swapText(formulas, CrystalStage.SCENES[opt.key].formula);
    }
    swapText(badge, beatTitle(el));
    beats.forEach(b => b.classList.toggle('is-active', b === el));

    const hasAlt = options.length > 1 && !view;
    altRow.classList.toggle('is-off', !hasAlt);
    altRow.inert = !hasAlt;
    altRow.textContent = '';
    if (hasAlt) options.forEach((o, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.textContent = o.label;
      b.setAttribute('aria-pressed', i === optionIdx ? 'true' : 'false');
      b.addEventListener('click', () => { if (i !== optionIdx) applyBeat(activeBeat, { option: i }); });
      altRow.appendChild(b);
    });
    syncButtons();
  }

  /* ---------- scrolling picks the section (wide screens) ---------- */
  let pinUntil = 0;
  const HYSTERESIS = 56;
  function pickBeatFromScroll() {
    if (Date.now() < pinUntil || inline.on()) return;
    const mid = window.innerHeight * 0.38;
    let best = null, bestDist = Infinity, activeDist = Infinity;
    beats.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 80 || r.top > window.innerHeight - 80) return;
      const dist = Math.abs((r.top + r.bottom) / 2 - mid);
      if (el.id === activeId) activeDist = dist;
      if (dist < bestDist) { bestDist = dist; best = el; }
    });
    const lastBeat = beats[beats.length - 1];
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom && lastBeat.getBoundingClientRect().top < window.innerHeight - 80) { best = lastBeat; bestDist = -Infinity; }
    if (best && best.id !== activeId && bestDist + HYSTERESIS < activeDist) applyBeat(best);
  }
  let scrollTick = 0;
  window.addEventListener('scroll', () => {
    if (scrollTick) return;
    scrollTick = requestAnimationFrame(() => { scrollTick = 0; pickBeatFromScroll(); });
  }, { passive: true });

  function goToBeat(id) {
    const el = document.getElementById(id);
    if (!el) return;
    pinUntil = Date.now() + 700;
    applyBeat(el);
  }
  document.querySelectorAll('.guide-toc a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => goToBeat((link.getAttribute('href') || '').slice(1)));
  });
  window.addEventListener('hashchange', () => {
    const id = (location.hash || '').slice(1);
    if (id) goToBeat(id);
  });

  /* ---------- presentation view ---------- */
  const learnToggle = document.getElementById('learnToggle');
  const LEARN_KEY = 'imf-crystals-learn';
  function scrollToBeat(el, smooth) {
    if (inline.on()) { inline.scrollTo(el, smooth); return; }
    const r = el.getBoundingClientRect();
    const top = window.scrollY + r.top + r.height / 2 - window.innerHeight * 0.38;
    window.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduced ? 'smooth' : 'auto' });
  }
  function stepBeat(dir) {
    const i = beats.indexOf(activeBeat) + dir;
    if (i < 0 || i >= beats.length) return;
    goToBeat(beats[i].id);
    scrollToBeat(beats[i], true);
  }
  SectionJump.attach({
    badge, beats,
    current: () => activeBeat,
    go: el => { goToBeat(el.id); scrollToBeat(el, true); },
  });
  function setLearn(on) {
    document.body.classList.toggle('learn-mode', on);
    inline.sync();
    learnToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    try { localStorage.setItem(LEARN_KEY, on ? '1' : '0'); } catch (e) { /* private window */ }
    if (activeBeat) { pinUntil = Date.now() + 300; scrollToBeat(activeBeat, false); }
  }
  learnToggle.addEventListener('click', () => setLearn(!document.body.classList.contains('learn-mode')));
  document.getElementById('learnPrev').addEventListener('click', () => stepBeat(-1));
  document.getElementById('learnNext').addEventListener('click', () => stepBeat(1));

  // P turns presentation view on and off. In it, arrow keys, Page Up/Down and clickers step one section; Esc leaves
  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.key === 'p' || e.key === 'P') && !e.altKey && !e.ctrlKey && !e.metaKey && !typing) {
      e.preventDefault();
      setLearn(!document.body.classList.contains('learn-mode'));
      return;
    }
    if (!document.body.classList.contains('learn-mode') || e.altKey || e.ctrlKey || e.metaKey) return;
    const onControl = /^(BUTTON|SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName);
    const k = e.key;
    if (k === 'Escape') setLearn(false);
    else if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !onControl && !e.shiftKey)) { e.preventDefault(); stepBeat(1); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && !onControl && e.shiftKey)) { e.preventDefault(); stepBeat(-1); }
  });

  const startId = (location.hash || '').slice(1);
  const startEl = startId ? document.getElementById(startId) : null;
  // opened at the summary chart: the stage still needs a crystal, the one from the section before it
  if (startEl && startEl.classList.contains('cr-chart-beat')) applyBeat(beats[beats.indexOf(startEl) - 1]);
  applyBeat(startEl || beats[0]);
  let learnSaved = false;
  try { learnSaved = localStorage.getItem(LEARN_KEY) === '1'; } catch (e) { /* private window */ }
  if (learnSaved) setLearn(true);

})();
