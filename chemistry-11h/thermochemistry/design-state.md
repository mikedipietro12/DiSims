# Design State: Thermochemistry (Chemistry 11H, Unit 6)

_Last updated: 2026-12-16 (section 1 built: Parts 6.1 to 6.5; 6.1 review changes made)_

## Brief
- **Problem:** how much energy does a reaction give off or take in, found three ways: measured (calorimetry), added
  up (Hess's law, bond energy) and calculated (the direct method); energy moves between system and surroundings
- **Primary persona:** Chemistry 11H student in the last unit of the year. Secondary: the teacher presenting one Part per lesson
- **Brief document:** `docs/designpowers/briefs/2026-12-15-thermochemistry.md` (§9 answered 2026-12-15)
- **Discovery notes:** `DISCOVERY.md`
- **Data:** `docs/reference/thermo-data.md` (plan's tables first, OpenStax Chemistry 2e, C=O in CO₂ from Queen's)
- **Source plan:** the teacher's "Thermo Plan" PDF

## Structure
- One long Guide (`guide.html`), three sections (Lab methods · Stoichiometry methods · Theoretical methods), Parts 6.1 to 6.8
- Practice at the end of each section

## Next
1. ~~Discovery~~ 2026-12-15 (two rounds)
2. ~~Brief~~ questions answered 2026-12-15
3. **Strategy** drafted: `docs/designpowers/strategy/2026-12-15-thermochemistry-strategy.md` (waiting for the teacher)
4. ~~Taste~~ picks made 2026-12-15: `taste-directions.html` round 2, notes in `docs/designpowers/taste/2026-12-15-thermochemistry-taste.md`
5. ~~Plan~~ 2026-12-16: `docs/designpowers/plans/2026-12-16-guide-plan.md`
6. **Build**
   - ~~Section 1 (Parts 6.1 to 6.5)~~ 2026-12-16, waiting for the teacher's review. Files: `guide.html`,
     `assets/thermo-draw.js` (6.1 to 6.3 scenes, shared helpers), `assets/thermo-draw-lab.js` (6.4 and 6.5),
     `assets/thermo-guide.js`, `assets/thermo.css`, `dev/guide-test.js` (55 checks). Shared checks: consistency 7/7,
     inline 7/7, answer-keep `?t=thermo` 7/7 (test added)
   - Section 2 (6.6 Hess's law, 6.7 bond energy) · Section 3 (6.8 direct method)

## Hard rules (from discovery)
1. Content, depth and order from the plan; no textbook check for grade 11
2. c = 4.18 J/(g·°C); Q = mcΔT, then ΔH = −Q ÷ mol; numbers only from `docs/reference/thermo-data.md`
3. Q = mcΔT is a substitution; moles and J → kJ are unit analysis; Hess / bond energy / direct method are sums
4. Practice problems our own, the plan's as written (typos fixed), BaSO₄ replaced by AgCl
5. No hub wiring, stub pages or sitemap entries until the teacher says so (said so 2026-12-26: live)
6. Repo rules: teacher's voice, no personification, no eyebrow labels, no dot grids, no em dashes in student copy,
   laptop + tablet (Guides at 390 px too), dark mode on every page

## Decisions Log

| Date | Agent | Decision | Rationale |
|------|-------|----------|-----------|
| 2026-12-15 | discovery | Plan PDF read; sign questions, BaSO₄ problem and Table 6.3's MgCl₂ value checked | Check numbers before building |
| 2026-12-15 | user | Hess lab = NaOH + HCl, three reactions; numbers looked up online; c = 4.18; Q then ΔH = −Q ÷ mol | Discovery round 1 |
| 2026-12-15 | user | C=O in CO₂ = 804 (others 741); BaSO₄ problem replaced with another salt (AgCl, −65.4 kJ/mol) | Discovery round 2 |
| 2026-12-15 | design-brief | Brief drafted: one Guide, three sections, Parts 6.1 to 6.8 | Brief |
| 2026-12-15 | user | NaOH lab kept out of the Guide (Mg / MgO in HCl → ΔH°f MgO instead); Before we begin once per section; competency drafts as written; Unit 4/5 look + taste pass | Brief questions |
| 2026-12-15 | design-strategy | Six principles (energy moves, both sides on show · every ΔH on an energy diagram · measure the water, sign for the reaction · three roads, one answer · teacher shows, practice per section · colour and mouse optional); CH₄ and MgO as threads | Brief |
| 2026-12-15 | design-taste | Taste page: 8 new scenes, 4 switches (energy flow, up and over, thermometer, bond tally), energy colours orange out / blue in; checked by screenshot in light and dark at several moments | Taste pass (brief §9) |
| 2026-12-15 | user | Taste: hand redrawn; heat always red, as heat waves moving toward the absorber (no blue); molecules ride the curve; digital probe; bond staircase; Hess ladder for the first example only, then equations that flip (sign turns over) and double (ΔH doubles) | Taste round 1 |
| 2026-12-15 | user | Hand: longer, slimmer, tapered fingers, longer thumb; kettle: triangular spout | Taste round 2 |
| 2026-12-16 | design-plan | Build plan written: section 1 scene by scene, practice list, sections 2 and 3 outlined | Plan |
| 2026-12-16 | data | NH₄NO₃ dissolving = +25.7 kJ/mol (measured, CRC 25.69), not from the formation table (OpenStax NO₃⁻ would give +28.1); metals' c from OpenStax Table 5.1 (Al 0.897, Fe 0.449, Cu 0.385) | Numbers only from thermo-data.md |
| 2026-12-16 | design-lead | Section 1 built: worked examples stack problem → picture → working; Q carries one extra digit (16.34 kJ) so ΔH rounds right; numbers never break from their units; 6.1 opens on the soup pot with system and surroundings named | Build |
| 2026-12-16 | user | 6.1 review: no slide starts blank (soup systems all loaded, Next step brings the practice cards; Types of energy all loaded, no steps); first law equation coloured like the stage (system indigo, surroundings teal, `p.sys` / `p.surr`, `.th-sys` / `.th-sur`) with a red heat arrow flowing over the = toward the absorber; kettle and engine name their system and surroundings; Types of energy redrawn as shaded scene cards, a turbine in the dam | Teacher review of section 1 |
| 2026-12-16 | user | First law signs: the side that loses energy is negative, the side that gains it positive. Exothermic (engine) −ΔE system = +ΔE surroundings; endothermic (ice pack, kettle) +ΔE system = −ΔE surroundings | Teacher review of 6.1 |
| 2026-12-22 | user | 6.6's first Hess example is now ΔH°f of CO (−110.5 kJ), not MgO: the stage opens on why it can't be measured (carbon burning in a little O₂ makes CO and CO₂ together), beside a two-rung ladder. Mg / MgO in HCl stays in 6.5 as calorimetry only; the 6.8 card shows CO | "Why can't we measure it" had no picture, and a bomb calorimeter undercut the MgO reason |
| 2026-12-22 | user | Hess's law solutions start by finding what we need: step 1 highlights the reactants (blue) and products (green) of the equation we want, step 2 the same substances in the given equations, so one on the wrong side shows what flips; before multiplying, the coefficients are checked the same way ("need n" labels on the stage, "We need 2 H₂(g), but (2) has only H₂(g)"). Both 6.6 examples and the Section 2 practice answers; `HL` / `marks` in thermo-guide.js, `HLC` in thermo-draw-paper.js, `.th-hl` in thermo.css | Teacher request |
| 2026-12-22 | user | 6.6 opens on its own slide, "Why we need Hess's law" (p6-why, whyCO): graphite burns in a sealed jar in a calorimeter until the O₂ runs out, making CO and CO₂ together; the one heat reading is split between them with a line that won't settle. The burning jar left the worked example, so its ladder gets the whole picture | Show why before solving the first example |
| 2026-12-22 | user | Hess's law is shown as the equations themselves, filling the stage, no working beside them and no ladder (TD.hessSteps): the equation we want highlighted · ΔH at the side · the same substances lit in the givens, the wrong-side one labelled · flip · sign turns over ("now endothermic") · coefficient check and multiply if needed · cancel (a part cancel says what is left over) · ΔH values add · what is left equals the equation we want. 6.6 on paper: the CH₄ example, then a Your turn tab (2 C + H₂ → C₂H₂, +227.4 kJ) to solve before clicking through | Teacher: keep it visual |
| 2026-12-22 | user | Hess cancelling, one substance at a time: marked with a pale red highlighter (on both sides), grows, shrinks back, crossed out; when all are crossed out they go with the + and → signs, leaving the blue and green (and any part left over, e.g. ½ O₂). Last step: they slide down and join into the equation we want | Teacher's animation |
| 2026-12-26 | user | Gone live: unit hub `index.html` (Pre-Knowledge Check-In, Guide, Post-Learning Check-In), the 11H Unit 6 tile opens it (was Coming soon), Guide and check-ins public (Analytics, search tags, `sitemap.xml`, home page list) | 'add both, and wire thermo in and remove the coming soon' |
