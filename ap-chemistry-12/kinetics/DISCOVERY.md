# Discovery: Kinetics (AP Chem 12, Unit 1)

> Capture answers here as we go. No engine or Guide content until the brief is approved.
> Designpowers lane: **Build** · Mode: **Direct** (run by hand in Claude Code, same as Solubility and Acids and Bases).
> Source plan: the teacher's "Kinetics Plan" PDF (2026-12-10). Content source: Hebden Chemistry 12, Unit I
> (`private/HEBDEN/Hebden 12 (p1-100).pdf`, book pp. 1 to 36; answers in `(p227-336).pdf`, book pp. 249 to 256).
> Hebden was OCR'd with macOS Vision into the session scratchpad (no poppler on this machine); text kept outside the repo.

---

## Known so far

- **Repo home:** `ap-chemistry-12/kinetics/`. The hub (`index.html`, "Unit 1 - Kinetics", 4 Sims) links four older
  pages, all public and in `sitemap.xml`, all with old-URL redirects in `404.html`:
  - `collision-theory.html`: three.js, three scenes (Water, Salt Dissolving, Reaction rates). The Reaction rates scene
    is CaCO₃ blocks in acid with sliders for temperature, acid concentration, surface area and nature of reactant (HCl vs
    HF), CO₂ bubbles counted. Old look (own fonts, own dark mode button).
  - `maxwell-boltzmann.html`: canvas KE distribution, temperature slider, particles past a dashed Ea line turn red.
    **A small port in the new look already exists** in the Gas Chemistry Guide (`chemistry-11h/gases/assets/gas-guide.js`,
    teacher 2026-12-09).
  - `beers-law.html`: cuvette with a beam, four solutions (CuSO₄, KMnO₄, CoCl₂, Fe(SCN)²⁺), concentration, path length
    and wavelength sliders, A and %T readout, plot-a-point graph. Old "night lab" look, mono caps.
  - `rate-laws/` suite: hub + Part A (Method of Initial Rates, `path-a.html`) + Part B (Integrated Rate Laws,
    "straighten the curve", `path-b.html`), with its own `DESIGN.md`, `AGENTS.md`, `assets/` (datasets, lock, chrome).
    Old fonts (Archivo Black, Barlow, Plex Mono), AP CED codes in headings (5.2.A), a localStorage forward-lock,
    eyebrow labels. The trial-selection mechanic (student picks two trials; a bad pair explains why) is the part worth
    keeping. Its resume note: the k-units "drag to cancel" figure needed rework.
- **Carried over from the other suites (plan, top bullets):** Presentation view, sections, navigation, dark mode (all
  shared now: `suite.css`, `suite-chrome.js`, `theme.js`, `guide-inline.js`, `answer-keep.js`); predictions check
  themselves (green / red with the reason); high-quality animation that looks real; **show in presentation view, explain
  in the text**; particle sizes exaggerated for the picture, numbers always real; Hebden for practice problems.
- **Standing rules:** teacher's voice (`docs/VOICE.md`), no personified particles, no eyebrow labels, no dot grids,
  unit analysis for rate stoichiometry, Practice = questions + "Show the answer", worked steps without explanations by
  default, 0.85 : 1.15 stage, laptop + tablet first and Guides checked at 390 px.

---

## Plan structure as read from the PDF

| Plan | Lesson | Plan notes | Hebden |
|---|---|---|---|
| 1.1 | Reviewing "reactions" | One page of four discussion questions, no answers | I.1 |
| 1.1b | Graphing reactions | [H₂] vs time graph + 3 questions; a blank graph the student draws on, then the real curve; then one slide of four data sets (rate vs T, rate vs time, A → B table, volume of H₂ for 3 concentrations): rate graphs or not? average rate? | I.1, I.4 |
| 1.1c | Measuring rates | Little animations of a reaction + its graph for each school sensor: pH, CO₂, O₂, conductivity, digital scale, colorimeter, temperature | I.2 |
| 1.2 | Collision theory and factors | Factors first (surface area, temperature, nature, pressure, concentration, catalysts), each macro + micro; then collision theory: orientation, kinetic energy. Also a stand-alone **Collision Theory Sandbox** from the old page's mechanics | I.3, I.5 |
| 1.3 | Energy diagrams review | Fold the Maxwell–Boltzmann sim in; retire the page | I.6, I.7, I.8 |
| 1.4 | Reaction mechanisms | Steps cancel to the overall; intermediates (made, then used); catalysts (used, then remade); real-life mechanisms; practice: 2 I⁻ + H₂O₂ + 2 H⁺ → I₂ + 2 H₂O, step 2 missing | I.9 to I.13 |
| 1.5 | Rates labs | "Clickable folder archive" of past students' lab PDFs. **Placeholder for now**, to discuss | none |
| G2 2.1 | The rate constant | No notes | **not in Hebden** |
| G2 2.2 | Rate laws | Adapt `rate-laws/` Part A | **not in Hebden** |
| G2 2.3 | Beer's law | Adapt `beers-law.html` | I.2 mentions the spectrophotometer only |
| G2 2.4 | Integrated rate laws | Adapt `rate-laws/` Part B (plan row says "Guide 1. 1.4", read as Guide 2, 2.4) | **not in Hebden** |

Things in the PDF to tidy at the brief:
- The plan's right column has two LI blocks on page 1: the first for 1.1, the second (rates and rate stoichiometry,
  instantaneous vs average) with two PAI competencies for 1.1b. 1.1c has none.
- **Guide 2 has no LIs or competencies.**
- 1.2's competencies run onto page 5 ("AI: implement multiple strategies…", "C: formulate a mental or theoretical model").

---

## Hebden coverage check (Unit I, I.1 to I.13)

| Hebden | Topic (key ideas) | Plan |
|---|---|---|
| I.1 | Exothermic "brick wall" puzzle (N₂ + O₂ + H₂O → HNO₃ doesn't happen); kinetics defined; rate = Δamount ÷ Δtime; rate stoichiometry (mol H₂O/min → mol O₂/min) | 1.1, 1.1b |
| I.2 | Measuring rates: Alka-Seltzer mass loss graph (slope = rate); Cu + HNO₃ four ways: colour (spectrophotometer), temperature, pressure, mass (why not on a balance) | 1.1c |
| I.3 | Factors: temperature, concentration, pressure (= concentration), nature of reactants (bond strength, number of bonds; oxalate + MnO₄⁻ slow vs Fe²⁺ + Ce⁴⁺ fast; Li vs K in water), surface area and phase, **homogeneous vs heterogeneous** (surface area only matters for heterogeneous), catalysts; everyday control of rates; reactant / product / rate vs time graphs (Q17) | 1.2 (1.1b for Q17) |
| I.4 | [reactant] vs time curve; instantaneous rate = slope of the tangent; average rate between two times | 1.1b |
| I.5 | Collision theory: no reaction without a collision; concentration → more collisions; temperature → more and harder collisions ("only part of the reason") | 1.2 |
| I.6 | PE vs KE; bond energy; enthalpy, ΔH = H(prod) − H(react); heat term on the left (ΔH +) or right (ΔH −); system and surroundings feel cooler / warmer | 1.3 |
| I.7 | KE distributions; higher T moves the curve right and flattens it; minimum energy line; rate rises mainly from more molecules past the line, not more collisions; **10 °C doubles a slow reaction's rate** (Q31, Q32) | 1.3 |
| I.8 | Activation energy; activated complex; KE → PE on approach; three cases (ineffective, just enough, extra); **KE curve on its side beside the PE diagram**; PE + KE constant; sufficient KE and correct alignment (H₂ + Br₂ parallel); Ea forward and reverse, ΔH from a PE diagram (Q40 to Q45) | 1.2 (orientation, KE), 1.3 |
| I.9 | Mechanisms: 3-particle collisions 1000× less likely; HBr + O₂ in three steps; elementary process; rate-determining step; intermediates; activated complex formula = sum of the step's reactants | 1.4 |
| I.10 | PE diagram of a mechanism: one hump per step; Ea of a step from that step's reactants | 1.4 |
| I.11 | Catalyst = alternative mechanism with a lower Ea; ΔH unchanged; forward and reverse rates both rise; KE curve with two thresholds (U and C) | 1.3 / 1.4 |
| I.12 | Catalyst in a mechanism: OCl⁻ + I⁻ with water as the catalyst (3 steps); catalyst used then regenerated; intermediates made then used | 1.4 |
| I.13 | Uses: enzymes (maltase), H₂SO₄ with V₂O₅, ozone with UV, Cl atoms and ozone, catalytic converters, H⁺ as a catalyst (ester) | 1.4 "real life" |

- **Missing from the scan:** book pp. 8–9 and 24–25 aren't in the PDF. The answer key shows what was there: pp. 8–9
  are phase / homogeneous vs heterogeneous and catalysts as a factor (Q12 to Q16); pp. 24–25 are reading Ea(f), Ea(r) and
  ΔH off PE diagrams (Q40 to Q45).
- **Guide 2 is past Hebden.** Hebden Unit I has no rate constant, rate laws, orders, integrated rate laws or Beer's law
  (BC Chem 12 stops at mechanisms). Guide 2 content needs another source for depth (the old rate-laws suite used the AP
  CED, Unit 5).

### Hebden exercises by lesson (reference only, not copied into the site)
1.1: Q1 to Q5 · 1.1b: Q6, Q17 to Q19 · 1.1c: Q7 to Q9 · 1.2: Q10 to Q16, Q20 to Q22 · 1.3: Q23 to Q45 ·
1.4: Q46 to Q63.

---

## Open questions

### Decided (user, 2026-12-10)

**Architecture**
- [x] **Two Guides.** Guide 1 "Rates and Collision Theory" (Parts 1.1 to 1.5) and Guide 2 "Rate Laws" (Parts 2.1 to 2.4).
      Each lesson is a Part with its own Before we begin, as in Acids and Bases.
- [x] **Old pages:** the new **Collision Theory Sandbox replaces `collision-theory.html` at the same URL** (it's
      indexed). `maxwell-boltzmann.html`, `beers-law.html` and the `rate-laws/` suite are retired and their URLs redirect
      (`404.html`) into the right Guide section. **Old pages stay live until the Guides go live.**
- [x] **The sandbox keeps the Water and Salt Dissolving scenes as extra tabs**, restyled, beside the reaction scenes.
- [x] **Taste pass on the new visuals only.** The suite look is kept. A dev-only `taste-directions.html` shows 2 or 3
      directions for the sensor bench with its live graph, the collision scene, and the PE / KE diagrams.
- [x] **Guide 1 first, dev-only** (noindex, not on the hub, not in the sitemap), then the sandbox, then Guide 2. Nothing
      changes on the live hub until the teacher says.

**Guide 1 content**
- [x] **1.1b draw-then-reveal is shape only.** Students draw any product curve on the blank axes; the reveal draws a
      generic rising curve that levels off, with proper axis titles, over theirs. Not tied to the equation they wrote.
- [x] **1.1c sensor pairings** (one small reaction + live graph each; generic probes, no Vernier branding):
      pH probe = CaCO₃ chips + HCl (pH climbs) · CO₂ sensor = Alka-Seltzer in water · O₂ sensor = H₂O₂ with yeast ·
      conductivity = Mg + HCl (falls as H⁺ is used) · digital scale = CaCO₃ + HCl (mass falls as CO₂ escapes) ·
      colorimeter = crystal violet + NaOH fading (sets up Beer's law) · temperature = Mg + HCl (warms).
- [x] **1.2 factor demos** (macro beside micro): surface area = CaCO₃ chunk vs powder in HCl (homogeneous vs
      heterogeneous introduced here) · temperature = Alka-Seltzer in cold vs hot water · nature = Li vs Na vs K in water ·
      pressure = a gas syringe pushed in · concentration = Mg ribbon in dilute vs concentrated HCl · catalyst = H₂O₂ with
      and without MnO₂.
- [x] **1.5 Rate lab archive: placeholder now, hosting decided later.** Folder look with empty sample folders only.
      (Flag for later: anything in the repo is public; student work needs names removed and permission, or a link out.)

**Guide 2 content**
- [x] **Depth: AP Unit 5.** Rate law and orders (0, 1, 2) from initial rates, units of k, integrated rate laws by
      straightening the graph ([A], ln[A], 1/[A] vs t), first-order half-life, and the rate law from a mechanism's slow
      step (ties back to 1.4).
- [x] **2.1 The Rate Constant = intro to k.** Rate ∝ concentration, so rate = k[A]ᵐ[B]ⁿ; what k means; each temperature
      has its own k (back to the KE curve); k's units from the overall order. Sets up 2.2.
- [x] **Guide 2 LIs and CCs come from the pages already built:** `rate-laws/assets/path-a.js` (DEBRIEF: rate law, orders,
      k and its units, initial rates) for 2.1 and 2.2, and `path-b.js` (integrated rate laws, half-life) for 2.4. Reworded
      to the plan's "We will…" form. `beers-law.html` has none, so **2.3's are drafted and marked for review**.

### Defaults taken unless the teacher objects
- 1.1, 1.1b and 1.1c are three sections of Part 1.1, with one Before we begin listing both of the plan's LI blocks.
- The plan's five 1.1b graphs are redrawn in the suite style with the plan's numbers (the [H₂] curve: 2.45, 1.55, 1.00,
  0.68, 0.47, 0.36, 0.26 M at 0 to 600 s).
- 1.3 includes Hebden I.6 (ΔH and heat terms) and the 10 °C rule of thumb, in Hebden's order (I.6, I.7, I.8).
- 1.4 uses Hebden's mechanisms as the model (HBr + O₂; OCl⁻ + I⁻ with water); "real life" = ozone and Cl atoms,
  catalytic converters, enzymes, the V₂O₅ step in making H₂SO₄, H⁺ as a catalyst.
- Practice problems are our own, in Hebden's shape; each Part cites the Hebden question numbers for homework.
- Rate stoichiometry (mol H₂O/min → mol O₂/min, g → mol per second) is unit analysis (`SolUI.ua`). Rate law and integrated
  rate law work is substitution (like K).
- The rate-laws trial-selection mechanic is kept; "Part A / Part B", the AP code headings, the forward-lock and the eyebrow
  labels are dropped.
