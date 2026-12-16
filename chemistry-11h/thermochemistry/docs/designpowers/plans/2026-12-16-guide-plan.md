# Build plan: Thermochemistry Guide (Chemistry 11H, Unit 6)

**Date:** 2026-12-16 · **Brief:** `../briefs/2026-12-15-thermochemistry.md` · **Strategy:** `../strategy/2026-12-15-thermochemistry-strategy.md`
**Taste:** `../taste/2026-12-15-thermochemistry-taste.md` (scenes in `taste-directions.html`) · **Numbers:** `docs/reference/thermo-data.md`

Built in three passes, one per section of the Guide. Each pass ends with the checks below and a report to the teacher.

## Files

| File | What it holds |
|---|---|
| `guide.html` | The page: three `guide-part`s (one per section), each with its Before we begin, then a rail of sections per Part. Dev only: noindex, no Analytics, unlinked, not in the sitemap |
| `assets/thermo-draw.js` | `ThermoDraw`: the taste page's helpers (text with subscripts, `heatWave`, probe, arrows, ladder, equation rows, card flip) and every scene, each drawn from a state `f` and a clock |
| `assets/thermo-guide.js` | `window.AbGuideMore(K)`: the sections, on StKit (worked steps, unit analysis, practice with Show the answer) |
| `assets/thermo.css` | The few pieces the Unit 4 look doesn't have (the Part headings in the rail, the enthalpy table) |
| `dev/run.html`, `dev/guide-test.js` | Self-test: every section loads, steps run to the end, no errors |

Scripts load in the Gas Guide's order (shared kit, then `thermo-draw.js`, `thermo-guide.js`, `ab-guide.js`, `chem-text.js`).

## Rules for every scene

- **Heat is always red waves moving toward what absorbs it** (AGENTS.md). No blue for energy in.
- **Digital probe** for every temperature. No numbers on glassware.
- **Next step drives the picture.** A scene gets its state and the seconds since the last step, so a process (the pack
  getting cold, the water boiling) plays when its step is reached and then holds. Nothing advances on a click.
- **Labels on the picture are short** (system, surroundings, heat, the reading). Sentences stay in the text column.
- **Calculations:** Q = mcΔT is a substitution with units, the units that cancel struck as the last check. Moles,
  mL → g and J → kJ are unit analysis chains. ΔH = −Q ÷ mol is its own line. One extra digit is carried in Q so the
  final answer rounds correctly (16.34 kJ, not 16.3).

## Section 1: Lab methods (Parts 6.1 to 6.5)

Before we begin (`s1-brief`): the LIs of 6.1 to 6.5 and the three competencies (Processing and analyzing ×2,
Planning and conducting), full width.

| Section | Picture (steps) | Under it |
|---|---|---|
| **6.1** `p1-system` System and surroundings | Three pots of soup: open (steam and heat leave), lidded (heat leaves), thermos (nothing leaves). 3 steps | Cards: open, closed or isolated? (a campfire, a sealed water bottle, a hot-water thermos) |
| `p1-first` The first law (tabs: ice pack · kettle · car engine) | Taste scenes, stepped: the pack is squeezed, heat hand → pack; the kettle switches on, heat element → water, boils; a new engine cylinder: spark, the burning fuel pushes the piston, heat walls → coolant | Lines: what each system gains and its surroundings lose |
| `p1-types` Types of energy | Five panels, one per step: radiant (sunlight on a leaf), thermal (a hot pan), chemical (a match), nuclear (the Sun's core), potential (water behind a dam) | |
| `p1-focus` Thermal and chemical | Thermal: particles in a pan move faster as heat moves in. Chemical: a methane molecule's bonds; it burns and heat moves out. 2 steps | |
| **6.2** `p2-upover` Up and over (tabs: exothermic · endothermic) | H₂ + Cl₂ → 2 HCl, −184.6 kJ; N₂ + O₂ → 2 NO, +180.8 kJ (plan's table: 2 × 90.4). Molecules ride the curve. Steps: reactants, the climb to the activated complex, down to products, Eₐ, ΔH | |
| `p2-demo` Two reactions in a beaker | Mg ribbon in HCl warms its beaker (−466.9 kJ); NH₄NO₃ dissolving cools its beaker (+25.7 kJ, the cold pack). Heat out of the reaction into the water, or out of the water into the dissolving crystals | Lines: each equation with ΔH, then with heat written as a term |
| `p2-sign` Determine the sign | (no picture) | The plan's four sign questions as cards that check themselves |
| **6.3** `p3-types` Types of enthalpy | Five panels, one per step, with the plan's Table 6.3 values: neutralization (H₃O⁺ + OH⁻), ionization, fusion (ice), vaporization (boiling), the MgCl₂ + Na reaction | The table is in the text |
| `p3-formation` Standard enthalpy of formation (tabs: equations · which is a formation equation?) | The elements in their standard states combine into 1 mol of the compound, heat out: H₂O(l) −285.8, CO₂(g) −393.5, CaCO₃(s) −1206.9, then O₂(g): 0 | Tab 2: cards |
| **6.4** `p4-same` Same heat, different ΔT | 100.0 g of water, aluminium and copper each take in 2.00 kJ: 24.8, 42.3, 71.9 °C | Lines: the three c values |
| `p4-ex` Worked examples (tabs: kettle · copper block) | Kettle 1.50 L, 18.0 → 100.0 °C: 514 kJ. Copper block 50.0 g at 100.00 °C into 100.0 g water at 20.00 °C, final 23.52 °C: c = 0.385 | Working |
| `p4-find` Find the missing variable (tabs: Q · m · ΔT) | Water on a balance, an immersion heater with an energy readout, a probe; the unknown shows "?" | Working |
| **6.5** `p5-cup` Coffee cup calorimeter | Taste scene, stepped: pour, mix, the trace climbs 22.50 → 26.41 °C; AgCl forms in the zoom, heat solid → water | Working: m, ΔT, Q = 16.34 kJ, mol AgCl = 0.250, ΔH = −65.4 kJ/mol |
| `p5-bomb` Bomb calorimeter | Taste scene, stepped: ignite, heat bomb → water, 22.00 → 24.64 °C | Working: Q = CΔT = 26.4 kJ, 8.197 × 10⁻³ mol, ΔH = −3.22 × 10³ kJ/mol |
| `p5-mg` Mg and MgO in HCl (tabs: Mg · MgO) | The cup, a ribbon or a spoon of white powder dropped in | Working: −467 and −151 kJ/mol. The text sets up 6.6: burning Mg is too hot and bright for a cup |
| `s1-practice` | Practice, Show the answer: 9 problems | |

### Section 1 practice (our own)
1. Q: 75.0 g of water warms from 21.0 to 68.0 °C. Q = 14.7 kJ.
2. m: 8.36 kJ warms water by 25.0 °C. m = 80.0 g.
3. ΔT: 2.09 kJ into 50.0 g of water at 20.0 °C. ΔT = 10.0 °C, so 30.0 °C.
4. c: 120.0 g of a metal takes in 1.62 kJ and warms by 15.0 °C. c = 0.900 J/(g·°C), aluminium.
5. A 30.0 g iron nail at 95.0 °C into 50.0 g of water at 20.0 °C. Final T = 24.5 °C (heat lost by the iron = heat gained by the water).
6. Coffee cup: 50.0 mL of 1.00 mol/L HCl and 50.0 mL of 1.00 mol/L NaOH, 21.0 → 27.7 °C. ΔH = −56.0 kJ/mol (table −56.2).
7. Cold pack: 10.0 g NH₄NO₃ in 100.0 g water at 22.0 °C. Use 100.0 g as m. Q = 3.21 kJ, ΔT = −7.69 °C, so 14.3 °C.
8. Bomb: 0.500 g of sucrose in a calorimeter of 8.20 kJ/°C, ΔT = 1.00 °C. Q = 8.20 kJ, 16.4 kJ/g.
9. Sign: which are endothermic (melting ice, burning propane, the cold pack, neutralization)?

(Answers worked in `thermo-guide.js`, checked with python before they go in.)

## Section 2 (Parts 6.6 and 6.7) and Section 3 (Part 6.8): next passes
- 6.6: the MgO ladder (taste scene), then flip and double rows (CH₄ from three combustions), then one more of our own.
- 6.7: build Lewis structures (Bonding unit's builder), commit, break (heat in), form (heat out), staircase tally.
- 6.8: the CaCO₃ ladder, CH₄ combustion, three ways compared.

## Checks after each pass
- `dev/run.html?page=guide.html&test=guide-test.js&selftest`: every section and tab loads and steps to the end, no errors
- Screenshots: light, dark, presentation view, 768 px, 390 px (several sections each)
- `assets/dev/guide-consistency-check.html`, `guide-inline-check.html`, `answer-keep-check.html` on the page
- Every number on the stage agrees with the working and with `thermo-data.md`
