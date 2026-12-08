# Design State: Stoichiometry and Solutions (Chemistry 11H, Unit 4)

_Last updated: 2026-12-03 (Guide 6 built and wired in: all six Guides built)_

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
7. **Guide 4 built** (`solubility-net-ionic.html`, Part 2.1). Self-test:
   `dev/run.html?page=solubility-net-ionic.html&test=guide4-test.js&selftest`. Scenes in `st-draw-4.js`, sections in
   `st-guide-4.js`. Sections: What is a precipitate? (Pb(NO₃)₂ + KI, yellow PbI₂) · Why does a solid form? (ions in two
   beakers, the divider lifts; Pb(NO₃)₂ + KI against NaCl + KNO₃) · Finding the rules ourselves (spot plate, 6 cations ×
   5 anions; click a well or step through the patterns) · Reading the solubility table (one booklet row on the stage:
   PbI₂, CuSO₄, Mg(OH)₂, (NH₄)₂CO₃) · Your turn: soluble or low solubility? (14 compounds) · Will a solid form? (the ions
   swap partners) · Three ways to write it (molecular, complete ionic, net ionic, matched to the particles; spectators
   struck) · Your turn: net ionic equations (6 pairs: the solid, the spectators, the net ionic equation) · One ion at a
   time (Ag⁺ and Ba²⁺: Cl⁻ first works, SO₄²⁻ first takes both) · Weighing the solid (Cl⁻ in seawater from 1.96 g AgCl,
   unit analysis with the bridge) · Your turn: gravimetric analysis (4). Practice problems our own.
   **Waiting for the teacher's review.**
8. **Guide 5 built** (`acids-bases.html`, Part 2.2). Self-test:
   `dev/run.html?page=acids-bases.html&test=guide5-test.js&selftest`. Sections in `st-guide-5.js` (no new scene file:
   the plan asks to borrow the Acids and Bases visuals, so most stages are that suite's own sections, reused through
   `K.preset`). Sections: What do we already know? (six properties with their pictures; Next step shows acid, base or
   both) · The Arrhenius theory (HCl and NaOH in water, three models) · Neutralization (2 HNO₃ + Sr(OH)₂ as ions) · Your
   turn: acids, bases and salts (sort cards, which salt?, balance it) · What is H⁺, really? · The Brønsted-Lowry theory
   (NH₃ and HF with water; Arrhenius's limit with NH₃ for the Evaluating competency) · Conjugate pairs (HF and NH₃ with
   the proton moving, then four more equations; each pair underlined in its own colour) · Your turn: conjugate pairs
   (matching game, name the conjugate) · Strong and weak (0.10 M HCl beside 0.10 M HF, strong or concentrated?, the six
   strong acids) · Working safely (strength, concentration, the substance: a table one row at a time) · Your turn:
   strong, weak and safe · The glassware · Doing a titration (the Part 1.3 classic titration: NaOH 0.1052 M into HCl or
   H₂SO₄ with phenolphthalein, no graph) · The titration calculation (HCl 1 : 1 and H₂SO₄ 1 : 2: the average, then one unit analysis
   chain one factor per step, no bridge) · Your turn: titrations (4 calculations, sources of error). Practice problems our own.
   **Waiting for the teacher's review.**
9. **Guide 6 built** (`redox.html`, Part 2.3). Self-test:
   `dev/run.html?page=redox.html&test=guide6-test.js&selftest`. Scenes in `st-draw-6.js`, sections in `st-guide-6.js`.
   Sections: What happens when we put zinc in copper(II) sulphate? (the strip coats with copper, the blue fades) · Where
   did the copper come from? (the same reaction as particles: two electrons move from a Zn atom to each Cu²⁺; molecular →
   complete ionic → net ionic) · How is redox different? (precipitation, acid-base, redox side by side) · Oxidation and
   reduction (LEO GER, half-reactions, electrons cancel) · What if the electrons don't match? (copper wire in AgNO₃, the
   reduction doubled) · Oxidizing and reducing agents (Zn + Cu²⁺, Cu + Ag⁺, Cl₂ + Br⁻: an electron arc, then the roles) ·
   Your turn: oxidized or reduced? (5) · Oxidation numbers (six rules; H₂SO₄ and Cr₂O₇²⁻ worked) · Using oxidation
   numbers (Mg + O₂, CH₄ combustion, AgNO₃ + NaCl as not redox) · Your turn: oxidation numbers (8 typed, 8 redox or not)
   · Which metals and ions react? (the oxidizing agent game: materials, a 4 × 5 spot plate to click or step through,
   counts by row and column, then the ranking in the Data Booklet's order) · Your turn: rank and predict (two rankers,
   8 predictions) · Redox in real life (rust, sacrificial zinc on a hull) · Redox in our environment (Britannia Mine on
   Howe Sound: pyrite oxidized to sulphuric acid, then the lime treatment plant: acid-base and precipitation clean it
   up). Practice problems our own. **Waiting for the teacher's review**, in particular the local example and the
   three drafted competencies.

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
| 2026-12-02 | build | Guide 4 (`solubility-net-ionic.html`) built and wired in: hub tile opens it, `sitemap.xml` entry, no noindex. Learning intentions and success criteria from the plan, with "double displacement" written as "double replacement"; "sulphate" spelled as in the Data Booklet. Spot plate uses Ca²⁺ (not Ba²⁺, which the booklet lists as low solubility with OH⁻); AgOH shown as a brown solid. White solids drawn light grey on a light stage, and the spot plate is white porcelain in both themes. `ab.css`: on narrow screens the stage is no longer capped at one screen height, so a long practice set no longer spills over the next section (all Guides on `ab.css`) | Teacher: build Guide 4 |
| 2026-12-03 | build | Guide 5 (`acids-bases.html`) built and wired in: hub tile opens it, `sitemap.xml` entry, no noindex. The titration on the stage is the Acids and Bases Part 1.3 classic titration (`AbTitration.demo`), not a copy of `titration.html`: that simulator is a weak-acid pH-curve tool with its own colours and fonts, and the demo is already the basic version decided in discovery (HCl or H₂SO₄ with NaOH and phenolphthalein, no graph, the class lab's glassware). Shared changes: `ab-guide.js` hands `preset(id)` and `propPic` to `AbGuideMore` (additive; Acids and Bases self-tests pass); `st-kit.js` balance items with no `type` skip the type menu (Guides 1 to 4 self-tests pass). Question cards from the grade 12 sections (sort, properties, which is strong, sources of error) moved into the Your turn sections. The four Chemistry 12 titration competencies written as "I can", like the rest of the column | Teacher: build Guide 5 |
| 2026-12-03 | user | Titration data: not every problem has a trial to leave out. HCl averages three trials; H₂SO₄ has trial 2 past the end point and a fourth trial (also in AP Acids and Bases Part 1.3). Guide 5's titration calculation drops the bridge boxes: the average, then one long unit analysis chain, a factor per click | Guide 5 review |
| 2026-12-03 | build | Guide 6 (`redox.html`) built and wired in: hub tile opens it, `sitemap.xml` entry, no noindex. Electrons drawn cyan (`--st-e`, light #0a93cf, dark #62d8ff: no ion, acid or base uses it); what is oxidized orange (`--st-ox`) and what is reduced teal (`--st-red`), always with the word as well. The ranking uses Mg, Zn, Pb, Cu and their nitrates plus AgNO₃, in the Data Booklet's reduction-table order. Local example: Britannia Mine on Howe Sound (dates left out of the copy). The plan's two competencies written as "I can" plus the three drafted in discovery (half-reactions, oxidation numbers, ranking). Shared: `st-draw-4.js` exports `bottle` (Guide 4 loads it at `?v=7`); `dev/stage-shot.js` turns off CSS fades, which headless Chrome leaves half done | Teacher: build the last Guide |
| 2026-12-03 | user | Electrons are yellow: spheres lemon yellow (#ffe14d light, #ffe94a dark) with a dark minus sign, smaller and brighter than the anion yellow (#ffd257); electron text and arrows (`--st-e`) a darker gold (#b88a00) on a light stage so they stay readable | Teacher asked |
| 2026-12-07 | build | Wiring check for Guides 4 to 6: hub tiles, sitemap, back links, head tags and shared scripts were already in place. Fixed the hub's leftover "6 Guides · 3 open" counter (now "6 Guides") and its meta / Open Graph / JSON-LD description, which only covered Guides 1 and 2; sitemap hub date bumped. Self-tests 4 to 6 (134, 146, 170) and the narrow-screen check pass | Teacher: wire in Guides 4 to 6 |
