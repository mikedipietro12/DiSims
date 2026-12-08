# Design State: Gas Chemistry (Chemistry 11H, Unit 5)

_Last updated: 2026-12-07 (build done; dev only, waiting for the teacher's review)_

## Brief
- **Problem:** four gas variables tied together (P, V, T, n): see which are locked and which move, build every law
  from PV = nRT, stack two PV = nRT equations for two situations, then mixtures, gas over water, and KMT as the why
- **Primary persona:** Chemistry 11H student after Unit 4. Secondary: the teacher presenting one Part per lesson
- **Brief document:** `docs/designpowers/briefs/2026-12-07-gas-chemistry.md` (approved 2026-12-07)
- **Discovery notes:** `DISCOVERY.md` (decisions, plan read-through, answers to the plan's problems, drafted competencies)
- **Source plan:** the teacher's "Gas Laws Plan" PDF; its worksheet "25 Gas Variables-S.pdf" received 2026-12-07 (Part 2 follows its order; none of its text copied)

## Structure
- One long Guide (`guide.html`), Equilibrium intro layout: a Before we begin per Part, eight Parts, numbered 5.1 to 5.8 like the other units (States of matter ·
  Gas variables · The gas laws · Using the gas laws · Gas stoichiometry · Partial pressures · Collecting gas over
  water · KMT of gases)
- Every simulation lives inside the Guide
- Files: `assets/gas-draw.js` (`GasDraw`: particle engine, tiles with gauges, glassware, every scene),
  `assets/gas-lab.js` (`GasLab`: the five Part 2 experiments as hands-on rigs: pump, hot plate knob, vacuum pump),
  `assets/gas-guide.js` (the sections, hooked into `ab-guide.js` through `AbGuideMore`, and `StKit` for the
  worked calculations and practice), `assets/gas.css` (slider, readings table, add-gas buttons)
- Checks: `dev/run.html?page=guide.html&test=guide-test.js&selftest` (230 checks: every answer, every scene, every
  section and tab, particle walls, hit counts, practice marking, presentation view), the `gas` test in
  `assets/dev/answer-keep-check.html`, and `assets/dev/guide-inline-check.html?page=chemistry-11h/gases/guide.html`; `dev/scene-shot.html?scene=<GasDraw scene>&f=<step>&h=<height>[&dark=1]` draws one scene for a screenshot (`?rig=A&f=1&s=8` for an experiment)

## Next
1. ~~Discovery~~ 2026-12-07 (two rounds of questions)
2. ~~Brief~~ approved 2026-12-07
3. **Strategy** drafted: `docs/designpowers/strategy/2026-12-07-gas-chemistry-strategy.md` (waiting for the teacher)
4. ~~Taste~~ picks made 2026-12-07: tiles with a small gauge each, single spheres while ideal (molecules for gas over
   water and real gases), no trails, smooth curves. `taste-directions.html` shows round 2
5. ~~Plan~~ and ~~build~~ 2026-12-07: all eight Parts built and checked (224/224 self-test, 7/7 narrow screen,
   5/5 answers kept)
6. Teacher review of `guide.html`; then hub card, `sitemap.xml` entry and the robots tag removed, when asked

## Hard rules (from discovery)
1. Content, depth and order from the plan; no textbook check for grade 11
2. Constants: R = 0.08206 L·atm/(mol·K); 1 atm = 101.3 kPa = 760 mmHg; K = °C + 273; STP 273 K and 1 atm; 22.4 L/mol
3. Gas law steps are substitutions (equation, cancel, rearrange, substitute with units); conversions are unit analysis
4. Two situations: two PV = nRT stacked, R and the constant variables crossed out
4b. Two-situation problems keep their units (kPa stays kPa); atm only for PV = nRT with R
4a. Gay-Lussac's law named (fourth law, Part 3); the over-water sim uses H₂O₂ → O₂, not the class lab's reaction
5. u_rms shown and compared, not calculated; deviations and non-ideal gases in pictures, no van der Waals
6. Practice problems our own, the plan's as written. Practice sections show in presentation view too (changed in the
   build, see the log)
7. No hub wiring, stub pages or sitemap entries until the teacher says so
8. Repo rules: teacher's voice, no personification, no eyebrow labels, no dot grids, no em dashes in student copy,
   laptop + tablet (Guides at 390 px too), dark mode on every page

## Decisions Log

| Date | Agent | Decision | Rationale |
|------|-------|----------|-----------|
| 2026-12-07 | discovery | Plan PDF read; the plan's five problems solved (121.9 mL, 128.4 mL, 5.41 L, N₂ at 27.9 g/mol, Ne at 20.2 g/mol and 9.64 × 10²² atoms) | Check numbers before building |
| 2026-12-07 | user | One long Guide like the Equilibrium intro; R = 0.08206 L·atm/(mol·K); u_rms shown not calculated, no van der Waals; Gas Variables experiments inside the Guide | Discovery round 1 |
| 2026-12-07 | user | atm, kPa, mmHg (1 atm = 101.3 kPa = 760 mmHg); K = °C + 273; STP 0 °C and 1 atm; 22.4 L/mol taught; standard vapour pressure table transcribed | Discovery round 2 |
| 2026-12-07 | design-brief | Brief drafted: eight Parts, one shared Before we begin block for Parts 2 to 4 (same LI and CCs in the plan) | Brief |
| 2026-12-07 | user | Brief answers: plan's five problems are the Your turn set, our own Examples; Gay-Lussac's law named; the class lab stays in class, the sim uses another reaction (H₂O₂ over MnO₂ → O₂; Part 5 uses an airbag and propane, no Mg + HCl); Unit 4 look with a taste pass. Brief approved | Brief questions |
| 2026-12-07 | design-strategy | Six principles (four variables always on show · one equation, locks decide the law · particles make the numbers · predict, run, name · teacher shows, students practise · colour and mouse optional), family position, experience map, metrics, trade-offs | Brief |
| 2026-12-07 | design-taste | Taste page: seven new scenes in the Unit 4 look; switches for variables (tiles / instruments), particles (molecules / spheres), trails, speed graph (curves / bars); light + dark checked by screenshot | Teacher asked for a taste pass |
| 2026-12-07 | user | Taste picks: tiles, each with a small gauge (needle follows the value, locked dials grey and still); single spheres while the gas is ideal, molecules only for gas over water (O₂, H₂O) and deviations / real gases; no trails; smooth curves; colours approved; two-situation problems keep kPa | Taste round 1 |
| 2026-12-07 | build | A Before we begin block per Part (the plan's LI and CCs for each lesson; Parts 5 and 8 drafted) instead of one shared block | Each Part is one lesson; the teacher opens the Part being taught |
| 2026-12-07 | build | Experiments A to E: picture left, prediction card, slider and readings table right (`is-side`); slider and Next step stay in sync | Canvases were too small in presentation view |
| 2026-12-07 | build | Wall hits counted over the last 5 seconds, faster particles in the pressure scenes | A per-second count read 0 to 2 and jumped around |
| 2026-12-07 | build | One-situation examples: problem with the picture beside it, working at full width below (`st-bd-head`, `is-calc`); stacked steps for STP, mole fraction and u_rms | The working ran off the stage in presentation view at 1280 × 800 |
| 2026-12-07 | build | The stacked PV = nRT demo uses the Mile High bag but stops at P₁V₁ = P₂V₂; Your turn 1 is still the students' to finish | Shows the method on the plan's own example without giving the answer away |
| 2026-12-07 | build | Mile High answer marked to 3 sig figs (122 mL) with a note that 121.9 mL is also accepted, since problem 2 uses 121.9 mL | The plan carries 121.9 mL into the next problem |
| 2026-12-07 | build | Practice sections show in presentation view, Part 2 practice uses picks (which variable is locked) | The teacher can run practice from the board |
| 2026-12-07 | user | Parts numbered 5.1 to 5.8 ("Part 5.1: States of Matter"), matching the Unit 4 suites' Part 1.1 style | Teacher review |
| 2026-12-07 | user | Balances and hot plates follow the class balance from Unit 4: the ice cube sits on `StDraw.balance`; `GasDraw.hotplate` redrawn in the same family (blue body narrower at the top, orange band, dark feet, steel plate that glows, indicator light, two orange knobs, the right one turns with the heat), 31 px tall | Teacher review: start of the animation pass |
| 2026-12-07 | user | Gas particles smaller and in depth, after the Le Chatelier vessel: each particle has z from the back wall (−1) to the front glass (+1) and moves in and out; drawn pulled toward the container's middle (back wall 0.62 × the front), smaller and fainter at the back, nearest last. Boxes get a floor, ceiling, side walls and back wall with soft floor shadows; flasks and balloons a shaded far side. Particles drawn at 0.7 × their old size (`SZ`). The states scene keeps full size so the liquid's particles still touch; the STP cube drawn in the same one-point perspective (no oblique lines) | Teacher review |
| 2026-12-07 | user | Pressure section: P = F/A beside the wall on step 1; "760 mmHg = 1 atm" on the barometer; then three open-end manometers (steps 3 to 5), our own drawing and numbers: air at 760 mmHg, 50 mm difference, so 760, 810 and 710 mmHg. Copy adds P = F/A and a Manometer definition | Teacher sent a manometer diagram to fold in after the barometer |
| 2026-12-07 | user | States of matter: all three containers on show from the start, no Next step. What can we measure: all three samples on show from the start; each Next step brings in one state's list (solid, liquid, then gas), now with density, colour, smell, hardness, melting point, viscosity, boiling point and shape; the gas keeps P, V, T, n as tiles, then density, colour, smell | Teacher review |
| 2026-12-07 | user | Pressure: the wall box slides away and two barometers come in, sea level (760 mmHg = 1 atm) and high on a mountain (3000 m, 526 mmHg, standard atmosphere 70.1 kPa), each with air particles hitting the mercury in the dish (hits flash and are counted), a vacuum at the top of the tube, and the column falling to its height | Teacher: sell mmHg as the air pushing down on the mercury |
| 2026-12-07 | user | On-screen speeds follow T, not √T (speed graphs keep the true curves); the kelvin scene goes as T^1.5 and has a third step, 373 K; at 0 K its particles stop and fall to the floor. The latex and foil balloons are exaggerated (size and speed) so the change shows; the foil's particles flash on the hot day and it creases in the cold (no captions under the balloons) | Teacher: a temperature change must be visible |
| 2026-12-07 | user | Mile High stacked example: sea level, then a stadium on top of a mountain, with fewer air particles around the bag (24 to 17, exaggerated from 0.82) | Teacher review |
| 2026-12-07 | user | Pressure, "atm, kPa, mmHg" tab: the Mile High conversion has a picture, sea level beside Mile High Stadium on a mountain, the same space of air above each, 28 air particles against 20 (`mileHighScene`) | Teacher: the stadium request was for this conversion |
| 2026-12-07 | user | Mile High conversion: picture and working half and half in presentation view (`is-side gas-half`, larger working text); the picture drawn tall (760 × 700, 40 against 28 air particles); outside presentation view it is capped in height above the working | Teacher: the working is short, so the picture can be much bigger |
| 2026-12-07 | user | Mile High picture redrawn (`mountainStadium`, also in the stacked bag picture): far peaks with snow, a lit and a shaded face, a flat top, a switchback road, trees, and a stadium with a columned outer wall, two tiers of seats, a striped field with lines and four light towers; labels on pale plates | Teacher: a better drawing of the stadium on a mountain |
| 2026-12-07 | user | Manometers: small particles that travel through the tubes (`pipe`, `pipeMove`): the gas from the bulb goes down the left arm and the air from above goes down the open right arm, and each hit on the mercury flashes. Gas green, air blue, as their P labels; the push arrows dropped. The barometer tube stays sealed (vacuum), so no air goes in there | Teacher: the particles should fit in the tube and hit the mercury |
| 2026-12-07 | user | Hits on a wall: the manometers come in one at a time, each alone and bigger, with its lines beside it (no faded neighbours). A closed-end manometer comes first (vacuum in the sealed arm, mercury 120 mm higher there, P_gas = h = 120 mmHg), then the three open-end ones; six steps in all. Copy adds Closed-end and Open-end lines | Teacher review |
| 2026-12-07 | user | Experiments A to E: the prediction card is gone, simulation only (the Name the variables tab keeps its questions). Each is a lab bench the students work (`GasLab`, gas-lab.js): a bench, ring stands and clamps, glass with shine, a rubber stopper, a Bourdon gauge whose needle swings on a spring, a glossy latex balloon that thins as it stretches. A, C: a hand pump on a clear hose; drag the handle (or click the pump) and each push sends one particle down the hose. B, D: turn the hot plate knob; the gas warms toward it a little at a time, with heat shimmer and a glass thermometer. E: a hand vacuum pump; each up-stroke pulls one particle of air out of the bell jar, with a vacuum gauge. Grey air particles from the room bounce off the balloons (the 1 atm outside). The slider and Next step run the same pump or knob; each reading fills in as the rig passes it | Teacher: more dynamic, more interactive, more real; a pump the students can pump |
