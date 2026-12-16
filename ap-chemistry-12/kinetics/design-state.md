# Design State: Kinetics (AP Chem 12, Unit 1)

_Last updated: 2026-12-14 (Guide 1 live on the hub)_

## Brief
- **Problem:** rates as slopes, collision theory (energy + orientation), PE and KE diagrams, mechanisms, then rate laws,
  told as one story ("particles colliding, a few hard enough and lined up well enough to react")
- **Primary persona:** AP Chem 12 student at the start of the course. Secondary: the teacher presenting one Part per lesson
- **Brief document:** `docs/designpowers/briefs/2026-12-10-kinetics.md` (approved 2026-12-10)
- **Discovery notes:** `DISCOVERY.md` (decisions, Hebden coverage check, Hebden question numbers by lesson)
- **Source plan:** the teacher's "Kinetics Plan" PDF

## Structure
- Guide 1 "Rates and Collision Theory" (Parts 1.1 to 1.5) · Guide 2 "Rate Laws" (Parts 2.1 to 2.4) · Collision Theory
  Sandbox (replaces `collision-theory.html` at the same URL; keeps Water and Salt Dissolving as extra tabs)
- Maxwell–Boltzmann, Beer's law and the rate-laws suite fold into the Guides; retired with redirects at go-live
- **First build: Guide 1, dev-only**

## Design Principles (strategy, draft)
1. A rate is a slope you can watch being drawn
2. Every collision is counted, and most of them don't count
3. Two diagrams, one energy axis
4. Particles big, numbers real
5. Predict first, and the check comes with a reason
6. The teacher talks, the stage shows
7. Readable without colour, usable without a mouse

## Next
1. ~~Brief~~ approved 2026-12-10
2. ~~Strategy~~ drafted: `docs/designpowers/strategy/2026-12-10-kinetics-strategy.md`
3. ~~Taste~~ picks made 2026-12-10: flat particles; logger points, then the line fills in; hover a reading for average vs
   instantaneous rate; stretched KE curve. Page: `taste-directions.html` (round 2). Doc:
   `docs/designpowers/taste/2026-12-10-kinetics-taste.md`
4. ~~Guide 1 plan~~ `docs/designpowers/plans/2026-12-10-guide-1-plan.md`; go given 2026-12-10 ("build all of guide 1")
5. ~~Guide 1 built~~ 2026-12-10, **dev-only** (`guide-1.html`: noindex, no hub tile, not in the sitemap, no Analytics).
   Files: `assets/kin-chem.js` (models and numbers), `kin-lab.js` (particle engine), `kin-draw.js` (Part 1.1 drawings),
   `kin-draw-2.js` (Parts 1.2 to 1.4), `kin-guide.js` (sections), `kin.css`. Self-test `dev/guide-test.js` through
   `dev/run.html` (236 pass); consistency, narrow-screen and answer-keep (`?t=kin`) checks pass.
   ~~Waiting for the teacher's review~~
6. ~~Guide 1 live~~ 2026-12-14: public (Analytics, sitemap). Hub: Guide 1, Rate Laws, Sandboxes. `sandboxes.html`
   lists Collision Theory, KE Distribution (`maxwell-boltzmann.html`) and Beer's Law, all kept as they were
7. Guide 2 next

## Decisions Log

| Date | Agent | Decision | Rationale |
|------|-------|----------|-----------|
| 2026-12-10 | discovery | Designpowers process run by hand, same artefacts as Acids and Bases | "use design powers to start the process" |
| 2026-12-10 | discovery | Hebden Unit I read in full (macOS Vision OCR, text kept outside the repo); book pp. 8–9 and 24–25 missing from the scan, filled from the answer key | AGENTS.md: check Hebden first |
| 2026-12-10 | user | Two Guides; sandbox keeps the old URL; other old pages retired with redirects at go-live | |
| 2026-12-10 | user | Sandbox keeps the Water and Salt Dissolving scenes as tabs | |
| 2026-12-10 | user | Taste pass on the new visuals only | Suite look already set |
| 2026-12-10 | user | 1.1b draw-then-reveal is shape only | |
| 2026-12-10 | user | Sensor pairings and factor demos as proposed | |
| 2026-12-10 | user | Lab archive placeholder; hosting later | |
| 2026-12-10 | user | Guide 2 at AP Unit 5 depth incl. rate law from the slow step; 2.1 = intro to k | Hebden has no rate laws |
| 2026-12-10 | user | Guide 2 LIs and CCs from the built pages (`path-a.js`, `path-b.js`) | |
| 2026-12-10 | user | Guide 1 first, dev-only | |
| 2026-12-10 | user | Taste: flat particles; logger points then the line; stretched KE curve | "I like the live pass" |
| 2026-12-10 | user | Hover a reading on any live graph: average rate (secant from 0) and instantaneous rate (tangent) | Teacher's ask at the taste pass |
| 2026-12-10 | build | Heated crowd stops at 12 s and shows 300 K and 600 K averages side by side | A live 3 s window drained to near 0 as H₂ and I₂ ran out, hiding the point |
| 2026-12-10 | build | Mechanism strike lines in the accent colour, as unit analysis uses | One meaning for a struck line across the site |
| 2026-12-10 | build | Thermometer liquid in the warm orange, not acid red | Acid red is kept for H⁺ / H₃O⁺ |
| 2026-12-10 | user | Reviewing reactions opens on the four questions alone; the first Next step fades them out and the sparkler and nail in | Review of Guide 1, part by part |
| 2026-12-10 | user | "What is a rate?" opens on an Everyday rates tab: the question alone, then one everyday rate per Next step around it (salary, RPM, km/h, wage, L/min, tree trunk cm/year), each with a small picture | Teacher’s usual class examples |
| 2026-12-10 | user | Everyday rates add four near-rates in the corners ($/kg, points/game, people/km², min/km), in a dashed box; one last step marks them "not a rate"; reasons in the guide text | Teacher picked the four and "after the six" |
| 2026-12-10 | user | Rates and stoichiometry: bigger type, the balanced equation large and centred, the working centred on the stage and held at its full size so it never moves | |
| 2026-12-10 | user | Graphing reactions, first tab: the question over a full-width graph, no answer card; Next step gives the readings, then the line, then H₂(g) + I₂(g) → 2 HI(g) with H₂ boxed as the reactant measured | |
| 2026-12-10 | user | Average vs instantaneous: no side list (it repeated the readout over the graph); the graph runs the full width | |
| 2026-12-10 | user | Draw the other side gets y-axis numbers: it is now the [HI] graph (0 to 5.0 mol/L) for H₂(g) + I₂(g) → 2 HI(g), and the real curve is [HI] = 2 × (2.45 − [H₂]). Replaces "shape only" | Numbers asked for; the curve must match them |
| 2026-12-10 | user | The stage stacks: equation or problem in the top strip, the picture across the middle, the question or working under it. No picture-beside-cards split anywhere in Guide 1 (`side()` removed); rule added to AGENTS.md | "equation at the top, animation in the middle, question at the bottom" |
| 2026-12-10 | user | "Start" sits on the picture where it waits to run (over the sensor graph’s top right corner, in the middle of the particle box), replacing the drawn "click Start to run"; once started, "Run again" is under the picture | |
| 2026-12-10 | user | Measuring rates: no rates hover on the sensor graphs; tabs in the order digital balance, CO₂, O₂, conductivity, colorimeter, pH (temperature kept last, not in the list) | |
| 2026-12-10 | user | O₂ sensor: steel wool rusting in a sealed bottle (4 Fe + 3 O₂ → 2 Fe₂O₃), O₂ falls 20.9 → 13 % over 10 min, not H₂O₂ and yeast. Sensor bottles redrawn as plastic pop bottles with depth; Alka-Seltzer drawn as a thick white scored, speckled tablet (a quarter in the CO₂ bottle), no lettering | Ties to the rusting nail in Reviewing reactions; gives one sensor that goes down among the gas sensors |
| 2026-12-10 | user | O₂ sensor changed again: bleach with a Co(NO₃)₂ catalyst, 2 NaOCl → 2 NaCl + O₂, 20.9 → 27.2 % O₂ (replaces steel wool: the teacher wants a reaction that gives off O₂) | |
| 2026-12-10 | user | Sensor graphs start empty: no reading plotted until Start (the first point gave away the direction) | |
| 2026-12-10 | user | What could change a rate: each factor tile has a small looping picture (cubes breaking into 8 then 27; particles shaking faster with a thermometer; Li and K Bohr diagrams; a piston squeezing particles; more and more H⁺ in a beaker; a catalyst breaking a molecule apart). Each comes in large in the middle, shrinks to its place, earlier ones fade back; a 7th step shows all six at full | |
| 2026-12-10 | user | Factor tiles: each stays large in the middle until the next click, which sends it to its place (faded) as the next comes in; unshown tiles keep their space so the grid never moves | Replaces the timed shrink |
| 2026-12-10 | user | Factor icons: the surface-area cube cracks into 8 pieces that fill the old cube, then each piece cracks into 8 (64), instead of new cubes appearing. The catalyst has a smaller notch; a triangle joined to a square slides in (the triangle is the notch's shape), the square breaks off, then the triangle leaves | |
| 2026-12-10 | user | Surface area: no question; CaCO₃(s) + 2 HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g) at the top, Start on the picture. The chunk is a scallop shell that barely shrinks; the powder grains disappear by about 18 s. Particles: about 1 hit in 7 reacts, that CaCO₃ shrinks away and a CO₂ floats up and out; the powder is 20 single grains; a key (H₃O⁺, CaCO₃, CO₂) replaces the hit counter | Teacher wants to see the reaction, not a count |
| 2026-12-10 | user | Surface area gets a middle tab, "Which state is fastest?": (aq) > (g) > (l) > (s), one animated panel per Next step (ions meeting in water, fast gas, slow liquid, vibrating solid with its surface outlined); reasons in the guide text. Order from the teacher; not yet checked against Hebden (poppler not installed) | |
| 2026-12-10 | user | Every factor demo works like Surface area: no question, the balanced equation at the top (nature: 2 M + 2 H₂O → 2 MOH + H₂ with "M is Li, Na or K"; bonds: both equations side by side), Start on the picture, a key instead of a counter, and particles that react: temperature H₃O⁺ + HCO₃⁻ → H₂O + CO₂ (vn > 125); pressure H₂ + I₂ → 2 HI (vn > 3.2σ) with the syringe violet fading; concentration Mg leaves and H₂ floats out (1 hit in 3); catalyst H₂O₂ → H₂O at the MnO₂, an O₂ for every two | |
| 2026-12-10 | user | Nature (Li, Na and K): Start no longer covers the Na beaker; the picture is 330 tall, the atoms moved down, and Start sits in the gap between the beakers and the atoms | |
| 2026-12-10 | user | Pressure: detailed syringes (capped tip, glass shine, flange, ridged stopper, rod and thumb press; the rod is the same length at 100 and 50 mL); the violet fades in about 10 s at 50 mL and slowly at 100 mL, with an "I₂ left" bar under each | The colour alone did not show the faster change |
| 2026-12-10 | user | Collision theory: no question (Start on the box). Correct orientation: no caption; three reactions collide at the same moment (H₂ + I₂ → 2 HI, NO + O₃ → NO₂ + O₂, CO + NO₂ → CO₂ + NO), each reacting on "Lined up" and bouncing on "Not lined up" | |
| 2026-12-10 | user | Correct orientation: rows spaced further apart (picture 380 tall); each pair pauses 1.3 s as it touches, with the touching atoms circled (teal lined up, red not), before reacting or bouncing | |
| 2026-12-10 | user | Correct orientation: no circles on "Lined up" (the pause stays); red circles stay on "Not lined up" | |
| 2026-12-14 | user | Guide 1 goes live and replaces the old hub cards; Rate Laws stays on the hub | "wire in the new kinetics module" |
| 2026-12-14 | user | `collision-theory.html` and `beers-law.html` stay as they are, as the unit's sandboxes (hub cards "Collision Theory Sandbox", "Beer's Law Sandbox"). Replaces the plan to rebuild the sandbox and retire Beer's law | |
| 2026-12-14 | user | `maxwell-boltzmann.html` is kept too, as a third sandbox ("KE Distribution"); no page is retired. The three sandboxes share one sub page, `sandboxes.html`, with one Sandboxes card on the hub | "put all three sandboxes in one sub page" |
| 2026-12-14 | user | Why steps?: no answer card; the question sits in the top strip and Start on the box | |
| 2026-12-14 | user | Steps add up opens on the overall equation (top strip) and a picture: 4 HBr + O₂ as 5 molecules, Next step brings all 5 together at once, then a red no sign ("impossible, it has to happen in steps") | |
| 2026-12-14 | user | Steps add up: each step is animated with the same molecules, every one a collision of 2 (HBr + O₂ → HOOBr; HOOBr + HBr → 2 HOBr; HOBr + HBr → H₂O + Br₂ twice, side by side), yellow burst on each. The picture hides when the steps are added, so the sum fits a 1280 × 720 projector | "animate each step as well" |
| 2026-12-14 | user | Steps add up: once the picture hides, the step lines get much bigger (`.kin-mech.is-big`) | |
| 2026-12-14 | user | Intermediates: the amount-against-time graph removed; the stage is the mechanism with the intermediates marked | |
| 2026-12-14 | user | The rate-determining step: no question cards on the Step 2 faster and Step 1 faster tabs | |
| 2026-12-14 | user | The activated complex of a step: animated atom by atom (`complexScene`): the step the lines are on plays over and over, its atoms bunch into the complex (dashed box, formula), then part into the products; answering the step 3 card plays step 3. In presentation view the complex sits at the end of its step's line | |
| 2026-12-14 | user | Catalytic converter: up close on the Pt surface; CO, O₂ and NO land and stick (dashed lines to the metal), bonds break, atoms slide and join, CO₂, N₂ and O₂ leave | "show the gases actually attaching and rearranging on the Pt plate" |
| 2026-12-14 | user | Acid catalysis: the steps come in one per Next step, each played (`acidCatScene`); H⁺ in acid red with a ring and "catalyst" while free; the H it brings goes white in the H₂O, the carbon's H turns red as it leaves as H⁺. The picture hides when the steps are added (as in Steps add up) | "emphasizing which molecule is the catalyst" |
