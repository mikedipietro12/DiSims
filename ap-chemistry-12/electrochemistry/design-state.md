# Design State: Electrochemistry (AP Chem 12, Unit 5)

_Last updated: 2026-12-15 (Parts 5.1 to 5.3 built, live: unit hub + Guide)_

## Brief
- **Problem:** predict redox from the table, build it into a cell, force it backwards with electricity, and put numbers on
  it (E°cell, ΔG°, K, mass plated), told as one story ("electrons flowing downhill through a wire, pushed uphill when we
  add energy")
- **Primary persona:** AP Chem 12 student at the end of the course. Secondary: the teacher presenting one Part per lesson
- **Brief document:** `docs/designpowers/briefs/2026-12-14-electrochemistry.md` (**approved 2026-12-14**)
- **Discovery notes:** `DISCOVERY.md` (decisions, Hebden coverage check, draft LIs and CCs, Hebden question numbers)
- **Source plan:** the teacher's "Electrochem Plan" PDF

## Structure
- One Guide (`guide.html`), four Parts: 1 Rediscover the Redox Table · 2 Electrochemical Cells · 3 Electrolytic Cells ·
  4 Redox Applied
- Cell Builder sandbox (`cell-builder.html`), same engine as Part 2's "Build a cell"
- **First build: the Guide, dev-only** (Parts 1 and 2, then 3 and 4), then the Cell Builder

## Built (dev-only, 2026-12-14)
- `guide.html`: Parts 5.1 and 5.2 (17 sections; the three balancing sections were dropped), noindex, no hub link, no sitemap, no Analytics
- `assets/ec-chem.js` (the Data Booklet table, predictions, cells, running down, ΔG and K), `assets/ec-draw.js` (table,
  spot plate to table, copper and acids, the cell, one beaker to two, up close, running down), `assets/ec-guide.js`,
  `assets/ec.css`. Part 5.1 reuses five sections of the 11H redox Guide (`st-guide-6.js`)
- Checks: `dev/run.html?page=guide.html&test=guide-test.js&selftest` (91 pass, including no question cards on teaching sections), guide-consistency-check (7 pass),
  guide-inline-check (7 pass), answer-keep-check `?t=ec` (5 pass)

- 2026-12-15: Part 5.3 (6 sections): Which reaction goes first? (V.10, three mixtures), molten NaCl in a crucible, aqueous KI
  (the cell with phenolphthalein and iodine, up close at each electrode, the ladder of every possible half-reaction), the
  Cl⁻ / Br⁻ exception (NaCl(aq)), copper plating onto a key, practice. `EcChem.electro(species)` picks the preferred pair
  (water's 10⁻⁷ M rows in neutral solution, 1 M H⁺ rows in acid, the overpotential exception). Self-test 126 pass.
- 2026-12-15 (later): Which reaction goes first? moved to Part 5.2; molten NaCl rebuilt with moving ions, in a split-layout trial. Self-test 127 pass.

## Next
1. The teacher looks at Parts 5.1 and 5.2 (this stands in for the taste pass: the cell, the zoom and the table are the
   three looks the taste page would have shown)
2. The teacher looks at Part 5.3
3. Part 5.4: ΔG°, K and E°cell; Faraday; corrosion; batteries, fuel cells and industry in BC
4. Cell Builder sandbox (`cell-builder.html`), from `buildCell` in `ec-guide.js`
5. ~~Go-live wiring~~ done 2026-12-15. Add the Cell Builder card to `index.html` (and the sitemap) when it is built

## Decisions Log

| Date | Agent | Decision | Rationale |
|------|-------|----------|-----------|
| 2026-12-14 | discovery | Designpowers run by hand, same artefacts as Kinetics | "use design powers as always to get this started" |
| 2026-12-14 | discovery | Hebden Unit V read in full (macOS Vision OCR, text kept outside the repo), book pp. 189 to 246 and the table on p. 336 | AGENTS.md: check Hebden first |
| 2026-12-14 | discovery | The plan's "Kinetics unit from Hebden" and "stuff in the kinetics folder" read as carried over from the Kinetics plan: Hebden Unit V, nothing old to fold in | Nothing electrochemistry-related exists in the repo besides the hub tile |
| 2026-12-14 | user | One Guide, four Parts | |
| 2026-12-14 | user | The pick-your-electrodes cell in the Guide and as a Cell Builder sandbox on the hub | |
| 2026-12-14 | user | Part 4 at the slide's depth: ΔG intro, ΔG° = −nFE°, ΔG° = −RT ln K, E° = (0.0592 V ÷ n) log K, Faraday chain; Nernst qualitative | |
| 2026-12-14 | user | Hebden extras: only V.6 (oxidation-number balancing). Basic solutions, redox titrations and ranking grids out | |
| 2026-12-14 | user | Brief approved; electroplating = copper onto any metal; "start building" | |
| 2026-12-14 | build | Taste pass folded into the review of Parts 5.1 and 5.2 | The teacher said go straight to building |
| 2026-12-14 | build | The Data Booklet's SRP table transcribed (57 rows) into `docs/reference/chem12-data-booklet.md` and `EcChem.TABLE` | Numbers from the Data Booklet |
| 2026-12-14 | user | Balancing sections dropped (half-reactions, redox by half-reactions, oxidation-number method) and their practice | "we actually don't need the balancing half reactions pages for AP Chemistry" |
| 2026-12-14 | user | No question cards under the simulations: removed from Copper and acid and The parts of a cell (now Next step names the electrodes, then turns the cell on). Predictions go in the body text | "remove all questions that appear at the bottom of the simulations" |
| 2026-12-14 | user | Beakers redrawn after beaker.jpg (taller, thick glass, front and back drawn separately); rods, the salt bridge and the thermometer stand behind the front glass and go into the solution (tinted and shifted under the surface, a meniscus where they enter) | "make the rods look like they are actually going behind the front of the beaker and INTO the solution" |
| 2026-12-14 | user | Start sits under the picture from the start (not on it), so the stage doesn't jump when it turns into Run again; the big zinc beaker in Redox: a quick review has no spout here (StDraw.beaker spout: false, StDraw6.znOpt; 11H unchanged) | "start button on the first sim is doing something funny"; "remove the spout lip for the second big beaker" |
| 2026-12-14 | user | From one beaker to two: on the last step the salt bridge is lifted out of both solutions and stays in view (it used to fade away). Wire and voltmeter moved up, bridge set a little lower, so the lifted bridge clears the meter | "the salt bridge just disappears" |
| 2026-12-14 | user | From one beaker to two ends on step 2 with the salt bridge in and the cell running at 1.10 V. The third step (bridge lifted out, 0.00 V) is gone: nothing on the page asked for it. Step 2 also now lowers the bridge all the way in, so the meter reads 1.10 V | "why is the salt bridge getting removed in the third step" |
| 2026-12-14 | user | Cathode up close: electrons from the wire sit on the outside of the copper; a Cu²⁺ ion moves in until it touches the surface, two of those electrons move onto it, and it turns into a Cu atom in that spot | "electrons hanging out on the outside of the copper rod … the ion should touch the rod when it changes into solid" |
| 2026-12-14 | user | Hydrogen half-cell stays in the right beaker on both tabs; only the other half-cell (Zn, then Cu) changes, so the electrons' direction flips | "keep the hydrogen half cell in the same spot" |
| 2026-12-14 | user | Build a cell: pickers are Half-cell 1 (left) and Half-cell 2 (right); the cell always runs the spontaneous way and the anode / cathode names follow the picks. Swap button gone | "don't label them cathode and anode, just have Cell 1 and Cell 2" |
| 2026-12-15 | build | Part 5.3's "Pushing a reaction uphill" not built: Part 5.2's last section (Electrochemical vs electrolytic) already shows the Zn \| Cu cell pushed backwards by a power supply | Avoids showing the same thing twice |
| 2026-12-15 | build | Part 5.3's CCs are the ✎ drafts from DISCOVERY.md (the plan had none for row C) | For the teacher to edit |
| 2026-12-15 | user | Redox: a quick review: the "2e⁻" labels and the arrow are gone from Oxidation and reduction; the same two electrons leave the Zn and go on to join the Cu²⁺ (StDraw6.halves, so 11H Guide 6 too). The agents tab has five examples to pick from | "just literally have the electrons leave, and join the copper"; "have a few examples available" |
| 2026-12-15 | user | Practice parts lettered past (h): StPractice's letters now run to (z) (st-kit.js, every Guide). Part 5.2's practice had 11 parts and showed "(undefined)" | "some of the questions are showing up as undefined" |
| 2026-12-15 | user | "Which reaction goes first?" moved from the start of Part 5.3 to Part 5.2, before Electrochemical vs electrolytic (now `p52-prefer`), with its two practice questions and Hebden Q47, 48 | "could be moved into the section before" |
| 2026-12-15 | user | Molten NaCl rebuilt (`EcDraw.moltenScene`): Na⁺ and Cl⁻ move freely in the melt; turned on, they drift to the electrodes, an electron comes down the carbon onto each Na⁺ (Na atoms rise and float on the melt), each Cl⁻ gives its electron up the carbon, and Cl atoms pair into Cl₂ bubbles. One electron in at the cathode for each one out at the anode | "I want to see what is happening in the molten cell, right now nothing is happening" |
| 2026-12-15 | user | Trial of the split layout on molten NaCl only: in presentation view the cell is on the left and the working builds down the right (`.is-side`); on the page it still stacks. AGENTS.md's "stack, don't split" unchanged until the teacher decides | "go back to the split screen … rebuild the NaCl (l) one first, and then we can decide" |
| 2026-12-15 | user | Cathode (−) and Anode (+) in the working for molten NaCl and KI (`elyLines(L, st, signs)`); the later examples keep plain names | "include (-) and (+) for the first couple examples on electrolysis" |
| 2026-12-15 | user | Every possible half-reaction is now a cut-down table (`ladderScene(g, W, H, L, f, rows)`): one row above the highest possible half-reaction to one below the lowest, candidates in dashed boxes, pair brackets right of E°, the least-voltage pair boxed. Long table entries shrink to fit their column (every table in the Guide) | "include the reactions around the ones we are dealing with … a truncated version of the table" |
| 2026-12-15 | user | Every possible half-reaction: steps 1 and 2 mark the candidates on the cut-down table; step 3 fades the table and the candidates slide out into the list of possible half-reactions (two oxidations, two reductions, each at its E°) with the pair brackets, as before | "fade the table away and just show the four reactions … keep that" |
| 2026-12-15 | user | The exception step now shows the overpotential effect moving: the Cl⁻ oxidation slides from +1.36 V to just under the water oxidation, a dashed "overpotential effect" outline stays where it was with an arrow down, the other brackets fade and Cl⁻ with water's reduction (1.77 V) lights up. Replaces crossing out O₂ | "SHOW how the over potential effect drops the chlorine half equation UNDER the water half equation" |
| 2026-12-15 | user | Every possible half-reaction split too (`.is-side`): the table / list on the left, every working line kept down the right, so the half-reactions and the overall equation are read together. In the split, working lines have a narrower label column and a hanging indent (ec.css) | "also split it, so the RHS is the steps being laid out … to make the overall especially" |
| 2026-12-15 | user | Molten NaCl: the Na atoms collect around the cathode on both sides of the carbon, from the top of the melt down (12 places; the oldest fades when all are taken), instead of a row floating on the surface. Once the carbon is covered, Na⁺ touching the sodium already there gains its electron | "have the sodiums surround the carbon plate rather than making a straight line" |
| 2026-12-15 | user | Gone live: unit hub `index.html` (one Guide card, the galvanic cell tile), the AP Chem 12 tile opens it (was Coming soon), the Guide gets canonical / Open Graph / JSON-LD / Analytics and loses noindex, back link goes to the unit hub, both pages in `sitemap.xml` | "wire in electrochemistry to the main page" |
