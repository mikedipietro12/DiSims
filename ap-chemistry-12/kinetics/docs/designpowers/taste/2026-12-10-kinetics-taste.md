# Taste: Kinetics (AP Chem 12, Unit 1)

**Date:** 2026-12-10
**Status:** Picks made 2026-12-10 (round 2 on the page)
**Comparison page:** `taste-directions.html` (dev only, noindex, not linked from the hub). Dev hooks `?theme=light|dark`,
`?t=seconds` (every scene frozen at that moment, for screenshots), `?hover=seconds` (a reading pinned on both sensor
graphs); round 1's other options: `?parts=3d`, `?graph=line`, `?ke=scale`.
**Base:** the suite look, unchanged (teacher, 2026-12-10: taste the new visuals only). The page loads
`acids-bases/assets/ab-draw.js` (spheres, palette, IBM Plex Sans) and `chemistry-11h/stoichiometry/assets/st-draw.js`
(beaker and balance from the design refs).

## Scope

| Scene | Part | What it tests | Numbers |
|---|---|---|---|
| Digital scale | 1.1 sensor bench | Glassware on the class balance; bubbles that thin out; a live mass graph; the average rate as a dashed secant with its value | 2.00 g CaCO₃ (0.0200 mol) + 50.0 mL 1.0 M HCl; 0.879 g CO₂ lost; mass lost = 0.879(1 − e^(−0.012t)); average over 300 s = −0.0028 g/s |
| Colorimeter | 1.1 sensor bench (→ 2.3) | A generic colorimeter with a cut-away beam; the cuvette fading; absorbance graph | Crystal violet in 0.020 M NaOH, k′ = 4.0 × 10⁻³ s⁻¹, A₀ = 0.800 at 590 nm, 1.00 cm |
| Surface area, both scales | 1.2 (model for all six factors) | Two beakers (chunk vs powder) above two particle windows; hits on the solid counted; a self-checking card | Same 20 CaCO₃ particles and 9 H₃O⁺ in each window; hits come out about 3× higher for the powder |
| Collisions up close | 1.2 orientation and energy | H₂ + I₂ → 2 HI in three cases (lined up and hard: reacts; not lined up: bounces; too slow: bounces); a collision-energy bar against Ea; counts in words | Illustrative energies |
| A crowd of collisions, heated | 1.2 temperature; sandbox | A box of H₂ and I₂ at 300 K then 600 K; collisions and effective collisions per second as bars; HI formed | Speeds ∝ √T; threshold set so 3% of H₂–I₂ collisions react at 300 K, 17% at 600 K (flux-weighted, e^(−u²/4σ²)); same mass in the picture |
| PE beside KE | 1.3, 1.4 | Hebden's KE curve on its side sharing the energy axis with the PE diagram; 25 → 35 °C; then a catalyst | Ea = 53 kJ, ΔH = −40 kJ, catalysed Ea = 30 kJ; fraction past Ea from 3D Maxwell–Boltzmann energies: 2.7 × 10⁻⁹ (25 °C) → 5.4 × 10⁻⁹ (35 °C, ×2.0) → 3.3 × 10⁻⁵ with the catalyst (about 12 000×) |

## Choices on the page

1. **Particles: flat (house look) or shaded 3D** (glossy, soft shadow, nearer particles a little larger; closer to the old
   three.js page).
2. **Live graphs: a line that draws itself (pen dot) or logger points** (one reading at a time, like the class sensors).
3. **KE curve: stretched (Hebden's way, labelled, real numbers in the readout) or to scale + a magnifier on the tail.**

## Questions raised (in the page's "What to decide")

- Effective collision = yellow flash and the products forming; ineffective = plain bounce; both counted in words.
- Colours: H white, I violet, H₃O⁺ acid red, CaCO₃ off-white, crystal violet its own colour, graphs accent blue-violet.

## Picks

Teacher, 2026-12-10 ("I like the live pass"):
1. **Flat particles** (the house look).
2. **Logger points, then the line fills in.** Readings drop in one at a time as the sensor records them; when the run
   ends, the line draws through them.
3. **Add average vs instantaneous rate where students can hover over points** (teacher's ask). Built on both sensor graphs:
   hover over or tap a reading (arrow keys step through them, Escape clears). A dashed secant from t = 0 gives the
   **average rate** up to that reading; the tangent at the reading gives the **instantaneous rate**; both values, with
   units and two significant figures, sit top left of the stage and go to a live region. Tap pins a reading (tablets).
   Every live sensor graph in the Guide works this way, and it is the mechanic for Part 1.1's "Average vs instantaneous
   rate" section.
4. **Stretched KE curve** (Hebden's way), labelled "stretched to show the tail", real fractions in the readout.
5. Effective collisions (yellow flash, new HI) and the colours: no change asked, kept as shown.
