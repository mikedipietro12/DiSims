# Build Plan: Gas Chemistry Guide (Chemistry 11H, Unit 5)

**Date:** 2026-12-07 · **Status:** built 2026-12-07, dev only (224/224 self-test, 7/7 narrow screen, 5/5 answers kept); see design-state.md for the changes made while building
**Page:** `chemistry-11h/gases/guide.html`, dev only (noindex, unlinked, not in the sitemap) until the teacher says to wire it.
**Built on:** the Acids and Bases controller (`ab-guide.js`, via `window.AbGuideMore`) and the Unit 4 kit (`st-kit.js`,
`st-chem.js`, `st-draw.js` for the bridge), loaded unchanged. New: `assets/gas-draw.js` (scenes), `assets/gas-guide.js`
(sections), `assets/gas.css`, `dev/run.html` + `dev/guide-test.js`.

## Decisions carried in
- One page, eight Parts. **Each Part keeps its own Before we begin** (full width, its own slide in presentation view), as
  in the Unit 4 Guides: on one long page each lesson then opens with its own intentions. (The brief had one block at the
  top; with eight lessons that block would be taller than a slide.) Parts 2 to 4 repeat the plan's shared LI and CCs.
- Practice sections show in presentation view (teacher, Unit 4, 2026-12-02), as in Unit 4.
- No question cards on teaching sections (teacher, Unit 4), **except** what the plan asks for: predict cards in the five
  experiments (Part 2) and "guess the graph" in Part 3.
- Taste picks: tiles with a small gauge each; single spheres while ideal; molecules in Part 6's real-gas section, Part 7
  and Part 8's deviations; no trails; smooth curves.
- The worksheet (POGIL "Gas Variables") sets Part 2: its models, experiments and numbers (V in units; 1, 2, 3 atm; 200,
  400, 600 K; 1, 0.50, 0.33 atm). Our own wording and questions; nothing copied.

## Numbers (R = 0.08206 L·atm/(mol·K), K = °C + 273, 1 atm = 101.3 kPa = 760 mmHg)
| Where | Problem | Answer |
|---|---|---|
| 1 Pressure | 83.1 kPa to atm | 0.820 atm |
| 3 Boyle | 60 → 20 mL, P = 60 mL·atm ÷ V | 1.00 to 3.00 atm |
| 3 Charles | 0.100 mol, 1.00 atm, 273 to 423 K | 2.24 to 3.47 L |
| 3 Gay-Lussac | 0.400 mol in 10.0 L, 250 to 400 K | 0.821 to 1.31 atm |
| 3 Avogadro | 273 K, 1 atm, 0.50 to 2.00 mol | 11.2 to 44.8 L |
| 4 STP | R = (1 atm)(22.4 L) ÷ (1 mol)(273 K) | 0.0821 L·atm/(mol·K) |
| 4 Ex Boyle | diver: 2.50 L at 3.00 atm to 1.00 atm | 7.50 L |
| 4 Ex Charles | balloon 2.00 L, 22.0 °C to −18.0 °C | 1.73 L |
| 4 Ex Gay-Lussac | can 152 kPa, 20.0 °C to 85.0 °C | 186 kPa |
| 4 Ex combined | weather balloon 5.00 L, 101.3 kPa, 15.0 °C to 30.5 kPa, −40.0 °C | 13.4 L |
| 4 Ex molar mass | 0.900 g in 0.500 L, 25.0 °C, 101.3 kPa | 0.0204 mol · 44.0 g/mol · CO₂ |
| 4 Your turn | the plan's five | 121.9 mL · 128.4 mL · 5.41 L · 27.9 g/mol N₂ · 20.2 g/mol, 9.64 × 10²² atoms, Ne |
| 5 Ex STP | 10.0 g C₃H₈ → L CO₂ at STP | 15.3 L |
| 5 Ex airbag | 65.0 g NaN₃ → N₂ at 25.0 °C, 1.00 atm | 1.50 mol · 36.7 L |
| 5 Your turn | 3.40 g H₂O₂ → O₂ STP · 25.0 g CaCO₃ → CO₂ 25.0 °C 1.00 atm · O₂ at STP for 8.00 g CH₄ · KClO₃ for 5.00 L O₂ STP | 1.12 L · 6.11 L · 22.4 L · 18.2 g |
| 6 | 24.5 L, 298 K: N₂ 0.60, O₂ 0.30, Ar 0.10 atm (12, 6, 2 particles) | 1.00 atm |
| 6 Your turn | 0.750 + 0.200 + 0.050 · 78.0 % of 1.00 atm · 0.200 mol He + 0.300 mol Ar, 10.0 L, 27.0 °C · 101.3 − 21.2 − 0.9 kPa | 1.000 atm · 0.780 atm · 1.23 atm, P(He) 0.492 atm · 79.2 kPa |
| 7 Example | 45.0 mL O₂ over water, 22 °C (2.64 kPa), room 100.5 kPa | 97.9 kPa · 1.80 × 10⁻³ mol |
| 7 Your turn | 62.5 mL at 25 °C (3.17 kPa), 101.8 kPa · P(O₂) at 18 °C, 99.8 kPa | 2.49 × 10⁻³ mol · 97.7 kPa |
| 8 | u_rms N₂ 300 K, 1200 K · He, N₂, CO₂ at 300 K · He vs CH₄ | 517, 1034 · 1368, 517, 412 · 2 × |

## Sections
**Part 1: States of Matter** · Solids, liquids and gases · What can we measure? · Pressure (wall hits; barometer;
atm, kPa, mmHg; 83.1 kPa → atm) · Temperature in kelvin · Practice (units).
**Part 2: Gas Variables** · How do gases behave? (latex and foil balloons, hot day, snowstorm) · Experiment A · B ·
What makes pressure? (how often, how hard; inside and outside pressure) · Experiment C · D · E (bell jar) · Direct or
inverse? · Where does the model break? · Practice (variables, direct or inverse, rank the temperatures).
**Part 3: The Gas Laws** · Boyle's · Charles's · Gay-Lussac's · Avogadro's (each: guess the graph, then points) ·
Putting them together: PV = nRT.
**Part 4: Using the Gas Laws** · STP and finding R · Two situations: stack the equations (Mile High) · Example:
Boyle's · Charles's · Gay-Lussac's · combined · finding a molar mass · Your turn: the plan's five.
**Part 5: Gas Stoichiometry** · The bridge with a gas ramp · Example: propane at STP · Example: an airbag · Your turn.
**Part 6: Partial Pressures** · Adding gases to one container (student adds) · Partial pressure and mole fraction ·
Real gases in the mix (molecules, IMFs) · Your turn.
**Part 7: Collecting Gas over Water** · Collecting a gas over water (H₂O₂ over MnO₂) · Two gases in the tube (student
sets the temperature) · Example · What can go wrong? · Your turn.
**Part 8: KMT of Gases** · The four ideas · One gas, two temperatures · Different gases, one temperature · The u_rms
equation · KMT explains the gas laws · Deviations from ideal behaviour · Your turn.

## Checks
`dev/run.html?page=guide.html&test=guide-test.js&selftest`: every section and tab loads and draws without errors; the
practice answers match the table above; tiles read PV = nRT at every state; no question cards on teaching sections
except the experiments and the four laws. Screenshots: light, dark, presentation, tablet portrait, 390 px.
