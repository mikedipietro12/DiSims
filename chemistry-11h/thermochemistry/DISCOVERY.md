# Discovery: Thermochemistry (Chemistry 11H, Unit 6)

> Capture answers here as we go. No engine or room content until the brief is approved.
> Designpowers lane: **Build** · Mode: **Direct** (emulated in Claude Code, same as `gases/`, `stoichiometry/`,
> `acids-bases/` and `solubility/`).
> Source plan: the teacher's "Thermo Plan" PDF (2026-12-15). The last unit of Chemistry 11H.

---

## Known so far

- **Repo home:** `chemistry-11h/thermochemistry/` (folder name proposed). The 11H hub already has a "Coming soon" card
  for **Unit 6 - Thermochemistry** with a cup-and-thermometer animation (a reaction in a cup gives off heat, the reading
  climbs, then resets). No pages yet.
- **One Guide, three sections** (plan). There is a bit of overlap between calorimetry and Hess's law, because the class
  uses a calorimetry lab to "prove" Hess's law:
  1. **Lab methods** for the change in energy: calorimetry (Parts 1 to 5)
  2. **Stoichiometry methods**: Hess's law and bond energy (Parts 6, 7)
  3. **Theoretical methods**: the direct method (Part 8)
  The gas unit's layout fits: one long Guide, a Before we begin per Part, Parts numbered **6.1 to 6.8**.
- **Carried over from the other suites (plan, first block):**
  - Presentation view, sub-sections, navigation and dark mode, all already built (`assets/suite.css`, `suite-chrome.js`,
    `theme.js`).
  - **Predictions check themselves:** the card turns green, or shows the explanation.
  - **High-quality animation and realistic pictures; show, don't explain** in presentation view. Beakers and equipment
    from the Acids and Bases unit and the Gas unit are the reference (`StDraw.beaker`, `StDraw.balance`, `StDraw2.flask`,
    `GasDraw` glassware; AGENTS.md lab equipment rules: no numbers on glassware).
  - **Molecule sizes exaggerated; numbers exact.**
  - **Not every slide needs a question.** Practice problems get their own section at the end of every section
    (end of section 1, 2 and 3), not after every Part.
- **Reusable pieces:**
  - **Energy diagrams (Part 6.2):** `ap-chemistry-12/equilibrium/assets/guide-pictures.js` `energy`: an animated
    potential energy diagram, exo or endo, where A₂ + B₂ climb, the atoms loosen into the activated complex at the top,
    then come down as products. That's the plan's "actually have a sample reaction go up and over". The kinetics
    drawings (`kinetics/assets/kin-draw-2.js`, Parts 1.3 and 1.4) already label the activated complex, Eₐ and ΔH.
  - **Lewis structures (Part 6.7):** `chemistry-11h/bonding/` has the Lewis Structure Draw Lab (`lab.html`,
    `lab.js`, `lewis-model.js`, `draw-engine.js`). The plan wants students to build the Lewis structures, "commit"
    them, then **break** the bonds (energy in) and watch the atoms **rearrange** into products (energy out). The plan
    calls this the heaviest animation of the unit.
  - **Guide kit:** `StKit` (`stoichiometry/assets/st-kit.js`): worked calculations, unit analysis, the bridge, practice
    with "Show the answer". The gas unit runs on it through `AbGuideMore`.
  - **Heat:** IMF `heat.html` / `heat-engine.js` (heating curve, phase changes) for heat of fusion and vaporization.
- **Calculations and AGENTS.md:**
  - `Q = mcΔT` is a substitution straight into an expression, so it's exempt from the unit analysis layout: equation →
    rearranged → numbers with units → answer (like the gas laws).
  - Every moles step (c × V for a solution, grams → moles) and every "kJ per mol" step is **unit analysis**, with
    ΔH as a conversion factor (e.g. −890 kJ / 1 mol CH₄). Crossing out is the last check.
  - Hess's law, bond energy and the direct method are **sums**, not unit analysis: Σ bonds broken − Σ bonds formed;
    Σ nΔH°f(products) − Σ nΔH°f(reactants).
- **Numbers:** the BC Data Booklet has **no enthalpy data** (no ΔH°f, no bond energies, no specific heats). The
  plan includes two tables (below). The values need a home in `docs/reference/` before the build.
- **Standing rules:** teacher's voice (`docs/VOICE.md`), no personified particles, spheres not balls, no eyebrow labels,
  no dot grids, no em dashes in student copy, Canadian spelling, IBM Plex Sans for reading, laptop + tablet first,
  Guides checked at 390 px, Before we begin spans the full page, answers stay until the tab closes, practice sets are
  questions + "Show the answer".
- **Hebden rule:** grade 12 only. This unit is grade 11: content and depth from the plan.

---

## Plan structure as read from the PDF

| # | Part | What the plan asks to SHOW | LIs / CCs |
|---|---|---|---|
| 6.1 | **Intro to thermo** | The first law of thermodynamics with illustrated examples: an **ice pack**, a **kettle boiling**, a **car engine**. The types of energy with an example each: **radiant, thermal, chemical, nuclear, potential**. Then focus on the two we use most: **thermal and chemical** | 3 LIs (system vs surroundings; types of energy; types of systems) · PAI: I can analyze how E_system and E_surroundings are related |
| 6.2 | **Endo and exo graphs** | The graphs from the other Guides, with the nuance added: **activated complex, activation energy**. A sample reaction actually goes up and over. "Some thoughts and review": determine the sign for four changes (below) | 2 LIs (graph reactions with heat; demo reactions, talking about heat stoichiometrically) · PAI: construct, analyze and interpret graphs, models and diagrams |
| 6.3 | **Types of enthalpy** | A table of typical reactions (neutralization, ionization, fusion, vaporization, reaction), **an illustration of each**. Then straight into **standard enthalpy of formation**: a description, a few balanced examples, a few illustrations | none of its own (reads as sharing 6.2's) |
| 6.4 | **Q = mcΔT review** | Grade 10 review: a couple of examples with an illustrated example, then problems where students see data (and a picture) and solve for **one of the variables** | 2 LIs (Q = mcΔT for labs this year; specific heats differ, and water's is the one we use in calorimetry) · PC: plan, select and use investigation methods, including lab experiments, to collect reliable data |
| 6.5 | **Calorimetry** | **Coffee cup and bomb calorimetry.** The plan's BaSO₄ precipitation problem | 2 LIs (small scale calorimetry to find ΔE for a reaction; use those experiments for Hess's law, in real life and on paper) · (PC above) |
| 6.6 | **Hess's law** | The class does the lab for real; the Guide covers the **"on paper" side**: rearranging equations (flip, multiply) to solve for the final ΔH | SC: use the lab data to prove Hess's law works; rearrange equations to solve for ΔH · AI: I can use multiple strategies to solve problems |
| 6.7 | **Bond energy** | Reuse the Lewis work: students **build Lewis structures**, **commit** them, **break** the bonds (energy required), then see the atoms **rearranged** into products (energy released) | 2 LIs (review Lewis structures and how they tell us the energy in a reaction; use bond energy for ΔH) · **no CC** |
| 6.8 | **Direct method** | (nothing written beyond the LIs) | 2 LIs (direct method; "standard enthalpy" and "standard enthalpy of formation") · **no CC** ("Hope you can help write Curricular competencies for the last section") |

### Things in the PDF to tidy at the brief
- **Section numbering:** "1. Lab methods / 1. Stoichiometry methods / 2. Theoretical methods" → sections 1, 2, 3.
- **The right-hand column doesn't line up with the left.** Read as: block 1 (system and surroundings) → 6.1; block 2
  (graphs, stoichiometric heat) → 6.2 and 6.3; block 3 (Q = mcΔT, specific heat, the PC competency) → 6.4; block 4
  (small scale calorimetry, BaSO₄ problem) → 6.5, sharing the PC competency. To confirm at the brief.
- **Sign questions, typos:** "Li (s) --> Li⁺ + e-" has no states (write Li(s) → Li⁺(g) + e⁻); "C (s) + H₂ (g) --> CH₄
  (g)" isn't balanced (C(s) + 2 H₂(g) → CH₄(g)). "Q= mcT" → Q = mcΔT. "hesses" → Hess's.
- **The two tables are textbook figures** (Table 6.3, "Heats of some typical reactions", and Table 6.4, "Standard
  enthalpies of formation of some inorganic substances at 25 °C"). The **values** are standard data and fine to use;
  we draw our own tables and illustrations, not a copy of the figures.
- **Table 6.4 is inorganic only.** It has no CH₄, C₃H₈, CH₃OH, C₂H₅OH or C₆H₁₂O₆, which most direct method and
  combustion examples need. The reference table needs a few organic compounds added (standard values).
- **The BaSO₄ problem** (as written):
  - **2.00 mol/L Ba(NO₃)₂ can't be made at 22.5 °C.** Barium nitrate dissolves to only about 0.4 mol/L at room
    temperature. Na₂SO₄ at 2.00 mol/L is fine.
  - **Its answer is half the real value:** the data give −13.0 kJ/mol; standard values give about −26 kJ/mol for
    Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s).
  - The plan's own problems have been kept as written in Units 4 and 5. It works as a calculation; the teacher decides
    whether to keep it, change the numbers, or swap the salt.
- **Bond energies:** no table in the plan. Average bond energies differ between sources by a few kJ/mol, so the class's
  table decides the answers.

### Answers to the plan's problems
Worked out 2026-12-15. Density 1.00 g/mL, c = 4.18 J/(g·°C) (or 4.184, see Open questions).

| Problem | Working | Answer |
|---|---|---|
| BaSO₄ precipitation, 500.0 mL + 500.0 mL, 22.50 → 25.60 °C | m = 1000.0 g · ΔT = 3.10 °C · Q = 1000.0 g × 4.18 J/(g·°C) × 3.10 °C = 12 958 J = 12.96 kJ (4.184: 12.97 kJ) · moles BaSO₄ = 0.5000 L × 2.00 mol/L = 1.00 mol (1 : 1, neither in excess) | **ΔH = −13.0 kJ/mol** BaSO₄ (3 sig figs from ΔT) |
| Li(s) → Li⁺(g) + e⁻ | solid to gas, then an electron removed: energy in | **ΔH > 0**, endothermic (about +680 kJ/mol: sublimation + first ionization energy) |
| CO₂(g) → CO₂(l) | condensing: particles come together, IMFs form | **ΔH < 0**, exothermic |
| C(s) + 2 H₂(g) → CH₄(g) | formation of methane | **ΔH < 0**, exothermic (ΔH°f = −74.8 kJ/mol) |
| CsF(s) → Cs⁺(g) + F⁻(g) | pulling an ionic lattice apart | **ΔH > 0**, endothermic (lattice energy, about +740 kJ/mol) |
| Table 6.3 heat of reaction, MgCl₂(s) + 2 Na(l) → 2 NaCl(s) + Mg(s) | direct method with Table 6.4 values: 2(−411.0) − (−641.8) | **−180.2 kJ** (matches the table) |
| Direct method check, CaCO₃(s) → CaO(s) + CO₂(g) | −635.6 + (−393.5) − (−1206.9) | **+177.8 kJ** (a good worked example from Table 6.4 alone) |

---

## Drafts to fill the gaps (my wording, for the teacher to review)
- **6.7 Bond energy:**
  - Processing and analyzing data and information: I can use Lewis structures to count the bonds broken and the bonds
    formed in a reaction.
  - Applying and innovating: I can use bond energies to estimate ΔH for a reaction, and explain why it is an estimate.
- **6.8 Direct method (the plan asks for these):**
  - Processing and analyzing data and information: I can use standard enthalpies of formation to calculate ΔH°
    for a reaction.
  - Communicating: I can write the formation equation for a compound and explain why an element in its standard state
    has ΔH°f = 0.
  - Evaluating: I can compare the ΔH found by calorimetry, Hess's law, bond energy and the direct method, and explain
    which is most reliable and why.
  - Applying and innovating: I can use multiple strategies to solve problems (6.6's line, carried over: the direct
    method is a third strategy).

---

## Decided (teacher, 2026-12-15, round 1)
- **Hess's law lab:** NaOH and HCl, three reactions: (1) NaOH(s) → NaOH(aq), (2) NaOH(aq) + HCl(aq) → NaCl(aq) + H₂O(l),
  (3) NaOH(s) + HCl(aq) → NaCl(aq) + H₂O(l). (1) + (2) = (3). Part 6.5's coffee cup calorimetry builds toward it;
  Part 6.6 opens with the lab's data adding up, then goes on paper.
- **Enthalpy numbers looked up online:** `docs/reference/thermo-data.md`. The plan's Table 6.4 and 6.3 values first,
  gaps from OpenStax Chemistry 2e (CC BY 4.0): organics, aqueous ions, BaSO₄, and the bond energy table.
- **Specific heat of water: 4.18 J/(g·°C).**
- **Calorimetry answer:** Q = mcΔT for the water, then **ΔH = −Q ÷ mol** (the minus sign says the energy came from
  the reaction). The moles step is unit analysis.

## Decided (teacher, 2026-12-15, round 2)
- **C=O in CO₂ gets its own bond energy: 804 kJ/mol** (Queen's University appendix, looked up online); every other
  C=O stays at the OpenStax average, 741. CH₄ combustion: −808 kJ by bond energies, −802.5 kJ by the direct method.
- **The BaSO₄ problem uses another salt.** Replaced by **AgCl**, which students know from Unit 4 Guide 4: 500.0 mL of
  0.500 mol/L AgNO₃ and 500.0 mL of 0.500 mol/L NaCl, both at 22.50 °C, rise to 26.41 °C. Q = 16.3 kJ, 0.250 mol AgCl,
  **ΔH = −65.4 kJ/mol**, the same as the formation tables give (−127.0 − (105.6 − 167.2)). Real concentrations, a
  real-sized rise.

## Status
Discovery done. Brief drafted: `docs/designpowers/briefs/2026-12-15-thermochemistry.md` (questions in its §9).

## Assumed unless the teacher says otherwise (same as Units 4 and 5)
- One long Guide, Parts 6.1 to 6.8, practice at the end of each of the three sections.
- Plan's problems as written (typos fixed); our own examples and extra practice.
- No hub wiring, stub pages or sitemap entries until asked.
