/* Dev contact sheet for the burger game (st-burger.js): plays a round on a made-up clock and draws it at set moments,
   in place of the page, for a screenshot (headless screenshots catch a live game at random moments). Run:
   .claude/scripts/run-page.sh "chemistry-11h/stoichiometry/dev/run.html?page=excess-limiting.html&test=burger-sheet.js" --shot out.png 1560x1500
   Add &theme=dark for the dark palette. */
(function () {
  'use strict';
  const W = 760;
  const R1 = { recipe: [['bun', 1], ['patty', 2], ['cheese', 1]], layers: ['patty', 'cheese', 'patty'] };
  const R2 = { recipe: [['bun', 1], ['patty', 1], ['cheese', 2], ['tomato', 2], ['lettuce', 1]], layers: ['patty', 'cheese', 'cheese', 'tomato', 'tomato', 'lettuce'] };
  const r1 = () => Object.assign({ pile: { bun: 6, patty: 8, cheese: 5 } }, R1);
  const r2 = () => Object.assign({ pile: { bun: 6, patty: 7, cheese: 9, tomato: 10, lettuce: 5 } }, R2);
  // each shot: a round, a script of moves ([time, move]), the time to draw at
  const B = 'bin:';
  const build = (t0, keys) => keys.map((k, i) => [t0 + i * 0.5, k]);
  const SHOTS = [
    ['Round 1: two served, the third half built', r1, [].concat(build(0, [B + 'bun', B + 'patty', B + 'cheese', B + 'patty', 'serve', B + 'bun', B + 'patty', B + 'cheese', B + 'patty', 'serve', B + 'bun', B + 'patty'])), 8],
    ['Round 1: a burger with one patty, served (rejected)', r1, build(0, [B + 'bun', B + 'patty', B + 'cheese', 'serve']), 1.72],
    ['Round 1: a piece in flight', r1, build(0, [B + 'bun', B + 'patty', B + 'cheese']), 1.12],
    ['Round 1: all four served, then the reveal', r1, [].concat(...[0, 1, 2, 3].map(b => build(b * 3, [B + 'bun', B + 'patty', B + 'cheese', B + 'patty', 'serve']))), 16],
    ['Round 2: one served, the next ready to serve', r2, [].concat(build(0, [B + 'bun', B + 'patty', B + 'cheese', B + 'cheese', B + 'tomato', B + 'tomato', B + 'lettuce', 'serve']),
      build(5, [B + 'bun', B + 'patty', B + 'cheese', B + 'cheese', B + 'tomato', B + 'tomato', B + 'lettuce'])), 10],
    ['Round 2: Next step to the end (reveal)', r2, 'all', 14]
  ];
  function run() {
    document.body.innerHTML = '';
    document.body.style.cssText = 'margin:0;padding:8px;display:grid;grid-template-columns:repeat(2,' + W + 'px);gap:8px;background:#888';
    SHOTS.forEach(([label, mk, script, at]) => {
      const spec = mk(), H = 430, game = window.StBurger.game(spec, { best: {}, bestKey: 'x' });
      const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; cv.style.cssText = 'width:' + W + 'px;height:' + H + 'px;display:block';
      const g = cv.getContext('2d');
      const frame = t => { g.setTransform(2, 0, 0, 2, 0, 0); game.draw(g, W, H, t); };
      frame(0);
      if (script === 'all') game.goto(game.made + 1);
      const moves = script === 'all' ? [] : script.slice();
      for (let t = 0; t <= at + 1e-9; t += 1 / 60) {
        while (moves.length && moves[0][0] <= t) game.press(moves.shift()[1]);
        frame(t);
      }
      const fig = document.createElement('figure'); fig.style.cssText = 'margin:0;font:12px sans-serif;color:#fff';
      fig.appendChild(cv); fig.insertAdjacentHTML('beforeend', '<figcaption>' + label + ' · t = ' + at + '</figcaption>');
      document.body.appendChild(fig);
    });
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(run, 400));
})();
