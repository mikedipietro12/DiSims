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
5. No hub wiring, stub pages or sitemap entries until the teacher says so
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
