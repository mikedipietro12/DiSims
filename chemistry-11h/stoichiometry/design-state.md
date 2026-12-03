# Design State: Stoichiometry and Solutions (Chemistry 11H, Unit 4)

_Last updated: 2026-12-02 (Guides 1 and 2 wired into the hubs and sitemap)_

## Brief
- **Problem:** use the mole as a tool: balanced equations as mole ratios (not grams), concentration as moles per litre
  of solution, limiting reactants and yield, and the three reactions in water (precipitation, proton transfer, electron
  transfer), told as one story with real numbers in unit analysis
- **Primary persona:** Chemistry 11H student after IMF. Secondary: the teacher presenting one Part per lesson
- **Brief document:** `docs/designpowers/briefs/2026-12-01-stoichiometry-solutions.md` (approved 2026-12-01)
- **Discovery notes:** `DISCOVERY.md` (decisions, plan read-through, answers to the plan's problems, drafted competencies)
- **Source plan:** the teacher's "Stoich_Solutions Plan" PDF

## Structure
- Six Guides: 1 Moles and Reactions (1.1, 1.2) · 2 Solutions and Dilutions (1.3) · 3 Excess and Limiting (1.4) ·
  4 Solubility and Net Ionic Equations (2.1) · 5 Acids and Bases (2.2) · 6 Redox (2.3)
- No extra rooms: the burger game, the basic titration simulator and the oxidizing agent game live inside Guides 3, 5, 6
- **First build: Guide 1**

## Next
1. ~~Brief~~ approved 2026-12-01
2. ~~Strategy~~ approved 2026-12-01: `docs/designpowers/strategy/2026-12-01-stoichiometry-solutions-strategy.md`
3. ~~Taste~~ approved 2026-12-01: Illustrated objects, tray of particles (12). `docs/designpowers/taste/2026-12-01-stoichiometry-solutions-taste.md`
4. **Guide 1 built** (`moles-reactions.html`): plan `docs/designpowers/plans/2026-12-01-guide-1-plan.md`. Self-test: `dev/run.html?page=moles-reactions.html&test=guide1-test.js&selftest`. Reviewed by the teacher 2026-12-02.
5. **Guide 2 built** (`solutions-dilutions.html`, Part 1.3). Self-test:
   `dev/run.html?page=solutions-dilutions.html&test=guide2-test.js&selftest`. Sections: What is concentration? (three
   CuSO₄ beakers) · Making a solution (8.92 g AgNO₃ to 500.0 mL) · Worked example: how much solid? (plan's AgNO₃
   problem) · Worked example: finding the concentration (plan's 250 g NaCl, "made up to 1.55 L of solution") · Dilution
   (25.00 mL of 0.500 M CuSO₄ to 250.0 mL; moles route, then CᵢVᵢ = C_fV_f) · Dissolving and hydration · Electrolytes
   (NaCl, sugar, HCl, CH₃COOH) · Solution stoichiometry (Mg + 25.0 mL of 1.00 M HCl → 0.304 g) · Practice (concentration,
   dilution, solution stoichiometry; our own). **Waiting for the teacher's review.**
6. **Guide 3 built** (`excess-limiting.html`, Part 1.4). Self-test:
   `dev/run.html?page=excess-limiting.html&test=guide3-test.js&selftest`. Scenes in `st-draw-3.js`, sections in
   `st-guide-3.js`. Sections: The burger game (Round 1, Round 2, Your pile; prediction cards kept here, the plan asks
   for them. Since 2026-12-02 a game the students play, `st-burger.js`: click ingredients onto a plate, Serve checks the
   recipe, a clock and best time; Next step builds the next burger for the class. Round 2 adds lettuce. Contact sheet:
   `dev/run.html?page=excess-limiting.html&test=burger-sheet.js`) · Limiting and excess (6 H₂ + 5 O₂) · then Example / Your turn pairs: which reactant runs out (Al +
   Fe₂O₃) · how much is left over (Mg + O₂) · three reactants (KMnO₄ + KI + H₂SO₄) · percent yield (Cu + AgNO₃) ·
   percent purity (limestone) · putting it together (marble chips + HCl on a balance). One method throughout: every
   reactant crosses the bridge to the product. Practice problems our own. **Waiting for the teacher's review.**

## Hard rules (from discovery)
1. Content and depth from the plan; no textbook check for grade 11
2. Practice problems our own, same shape; the plan's simple drills as written
3. Data Booklet numbers (atomic masses to one decimal)
4. Unit analysis for every mole / mass / volume / concentration step; dilution moles route then CᵢVᵢ = C_fV_f
5. Practice sections (Example / Your turn) skipped in presentation view
6. Hub wired 2026-12-02 (teacher's go-ahead): `index.html` is the Unit 4 hub, Guides 3 to 6 sit there as Coming soon
   tiles. Each new Guide: drop its noindex, turn its tile into a link, add it to `sitemap.xml`
7. Repo rules: teacher's voice, no personification, no eyebrow labels, no dot grids, no em dashes in student copy,
   laptop + tablet (Guides at 390 px too), dark mode on every page

## Decisions Log

| Date | Agent | Decision | Rationale |
|------|-------|----------|-----------|
| 2026-12-01 | discovery | Plan PDF read; every plan problem solved with booklet masses (all solvable; HNO₃ limiting in the Cu problem by a small margin) | Check numbers before building |
| 2026-12-01 | user | Grouped Guides; practice problems our own in the same shape; titration = copy without graph, class lab reagents; content from the plan alone | Discovery round 1 |
| 2026-12-01 | user | Six Guides (Acids and Bases and Redox separate); games and titration live inside their Guides; Example / Your turn practice skipped in presentation view; six reaction types; redox includes oxidation numbers; fill in thin competencies; no hub wiring; Guide 1 first | Discovery round 2 |
| 2026-12-01 | user | Look = Acids and Bases + small taste pass for new scenes; Guide 3 "like ICE tables" = Example / Your turn layout, no table; Avogadro's number mentioned only; LEO GER | Brief questions |
| 2026-12-01 | discovery | Plan's success criteria fill the competency column (as Bonding shows "I can" lines under Curricular competencies); drafts added for 1.1 and 2.3 only | 11H convention |
| 2026-12-01 | user | Brief approved | |
| 2026-12-01 | design-strategy | Six principles (count in moles, weigh in grams · one bridge · real things honestly scaled · predict first · teacher shows, students practise · colour and mouse optional), family position, experience map (Guide 1 detailed), metrics, trade-offs | Brief |
| 2026-12-01 | user | Principle 1: the atoms / moles / grams rows only in the first couple of examples while teaching the idea (1.2), not on every equation | Strategy review |
| 2026-12-01 | user | Strategy approved | |
| 2026-12-01 | design-taste | Taste page: six new scenes in the Acids and Bases look (loads `ab-draw.js`), Illustrated / Rendered object switch, tray / bag mole switch, light + dark; checked by screenshot at three moments and both themes | Small taste pass (brief §9) |
| 2026-12-01 | user | Taste: Illustrated objects; mole = tray with more particles (12); burger game a great start, rework at Guide 3's pass | Taste round 1 |
| 2026-12-01 | design-plan | Guide 1 plan: `moles-reactions.html`, sections per Part, own examples and practice with answers, ICE Tables Your turn layout, practice skipped in presentation view | Plan |
| 2026-12-01 | user | Sig figs: a right value with the wrong sig figs gets a note, never marked wrong; build Guide 1 | Plan go-ahead |
| 2026-12-01 | build | Guide 1 built on the Acids and Bases controller (`AbGuideMore`), loading `ab.css`, `ab-draw.js`, `ab-ui.js`, `ice.css`, `sol-ui.js` unchanged; new `st-chem.js`, `st-draw.js`, `st-guide.js`, `st.css`. Shared change: `ab-guide.js` presentation view skips `.practice-beat` (AB self-tests pass) | Plan |
| 2026-12-02 | user | Guide 1 review round 2: no question on Moles, not grams (a NOT 2 g Mg + 1 g O₂ → 2 g MgO row instead) or the bridge; the methanol calculation reads top to bottom: problem, balanced equation, unit analysis, then the bridge boxes following it; the mole ratio blue in the chain, on the bridge (arc and both mole boxes) and on the coefficients it uses; arrowheads follow the curve | Teacher review |
| 2026-12-02 | build | Shared `assets/st-kit.js` (stage helpers, unit analysis pieces, `calc()` for problem → equation → chain → bridge, practice) used by both Guides; `StDraw.bridge` takes 3 to 5 boxes and any (or no) mole ratio step. Guide 2 scenes in `st-draw-2.js`, sections in `st-guide-2.js` | Guide 2 build |
| 2026-12-02 | user | Review round 1: Molar mass worked as unit analysis under each element on the picture (3 mol Ca × 40.1 g Ca / 1 mol Ca = 120.3 g Ca), adding to the molar mass; no questions on Molar mass, Grams to moles or The language of a reaction; the language section is a live reaction (CH₄ + 2 O₂) on the left, the equation and its lit part on the right. The picture must not change size as equations appear: `AbUI.stepper` option `reserve` keeps the equation box at its tallest line from the start (on for every Guide 1 stepper; off elsewhere until asked) | Teacher review |
| 2026-12-02 | build | Wired in: Unit 4 hub `index.html` (Guides 1, 2 open; 3 to 6 Coming soon, pictures reused from other hubs, Guide 2 a new dilution tile `anim-dil` in `assets/courses.css`); 11H hub Unit 4 tile opens it; both Guides lose noindex, back link goes to the Unit 4 hub; three `sitemap.xml` entries | Teacher asked to wire the new Guides in |
| 2026-12-02 | build | Fix: "What is concentration?" threw while its first beaker was a sliver deep (negative particle box), which stopped the shared frame loop, so no picture on the page moved. `dev/anim-check.js` now draws every Guide 2 scene at in-between states | Teacher: nothing animating |
| 2026-12-02 | user | "What is concentration?": real glass beakers (rim and base ellipses, glass thickness, lip, graduations every 0.25 L, shine, shadow, curved liquid surface), 2.5 times the particles (one Cu²⁺ + SO₄²⁻ pair = 0.030 mol: 10, 10, 20 pairs), moving with the Acids and Bases tank (`AbDraw.tank`, after Le Chatelier: depth, collisions, steady speed) | Teacher asked for more real beakers and equilibrium-style motion |
| 2026-12-02 | user | "How much solid?" starts from the concentration: 0.105 mol AgNO₃ / 1 L × 500.0 mL × 1 L / 1000 mL → mol → g (bridge: concentration → moles → grams); the mass practice questions use the same order | Teacher asked |
| 2026-12-02 | user | Lab equipment redrawn after the teacher's references (`private/design-refs/`, AGENTS.md): one shared beaker (tint, rim ellipse and spout, rounded base, marks with no numbers, shine) for every Unit 4 beaker; a flat balance (teal at first, then the lab's blue and orange with two orange keys); a tall teardrop volumetric flask with a ground-glass collar and ball stopper; a capsule-bulb pipette 150 px tall (the dilution's pipette no longer leaves the stage). Making a solution: funnel, weighing boat tipped in, wash bottle rinse and fill, stopper; runs 1.8× slower per step (`StKit.scene` slow) | Teacher: no numbers on glassware, so the drawings work anywhere |
| 2026-12-02 | user | "Finding the concentration" is one chain, like How much solid?: 250 g NaCl / 1.55 L × 1 mol NaCl / 58.5 g NaCl = 2.8 mol NaCl / 1 L = 2.8 M (bridge: grams per litre → moles per litre); the concentration practice questions use the same one line | Teacher asked |
| 2026-12-02 | user | "Solution stoichiometry" reaction is one picture at the scale of particles, after Le Chatelier's PbI₂ tank (no beaker plus zoom): the ribbon is a metallic crystal, 14 close-packed silver Mg atoms (two rows); an H₃O⁺ that hits a surface atom passes its H across (red hop) and is left as H₂O; an atom holding two H becomes the smaller rose Mg²⁺ and moves into the water, the two H join into an H₂ molecule inside a bubble that rises and pops. Counts exact for 1 : 2 (14 Mg, 28 H₃O⁺, 28 Cl⁻), so the ribbon and the acid run out together (about 21 s). Two steps (before, reacting). Solvent water drifts outside the tank, because two waters that bump in `AbDraw.tank` flash a proton hop. Time-lapse check: `dev/mg-sheet.js` | Teacher asked |
| 2026-12-02 | user | No counters beside the reaction: the tally is gone and the beaker is wider (640 px), centred on the stage | Teacher asked |
| 2026-12-02 | user | Practice: dilution answers use CᵢVᵢ = C_fV_f only (rearrange, then substitute with units), no moles route; a third problem, "how much water did we add?" (25.0 mL of 1.20 M NaCl to 0.400 M: V_f = 75.0 mL, so 50.0 mL added, V_f − Vᵢ); section copy says so. The end-of-guide Dilution tab is unchanged | Teacher asked |
| 2026-12-02 | build | Guide 3 (`excess-limiting.html`) built and wired in: Unit 4 hub tile opens it, `sitemap.xml` entry, no noindex. `st-kit.js` practice gains grouped multi-part problems and pick-one items; `StChem.readNumber` accepts a trailing % | Teacher: build Guide 3 |
