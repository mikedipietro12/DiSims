# Discovery: Stoichiometry and Solutions (Chemistry 11H, Unit 4)

> Capture answers here as we go. No engine or room content until the brief is approved.
> Designpowers lane: **Build** · Mode: **Direct** (emulated in Claude Code, same as `acids-bases/` and `solubility/`).
> Source plan: the teacher's "Stoich_Solutions Plan" PDF (2026-12-01).

---

## Known so far

- **Repo home:** `chemistry-11h/stoichiometry/`. The 11H hub already has a "Coming soon" card for
  **Unit 4 - Stoichiometry & Solutions** ("Why do chemicals react?", 2 H₂ + O₂ animation). No pages yet.
- **Two main parts** (plan): **Part 1: Stoichiometry and concentration calculations**, **Part 2: Solution chemistry**.
- **Carried over from the other suites (plan, "things to maintain"):**
  - Presentation view, sub-sections, navigation and **dark mode**, all already built (shared `assets/suite.css` +
    `suite-chrome.js`; dark mode moved into `suite.css` during Acids and Bases).
  - **Predictions check themselves:** the card turns green, or shows the explanation (Solubility and Acids and Bases
    `AbUI.card`).
  - **Worked examples = animation + full step-by-step working, always unit analysis** (`SolUI.ua`: `frac`, `x`,
    `chain`, diagonal strike-through).
  - **Student practice sits in its own sections,** like the ICE Tables page (Example / Your turn), so presentation view
    stays mostly for the teacher's explanations.
  - **High-quality animation and realistic pictures; show, don't explain** in presentation view (memory: presentation
    view is visual primary, sim biggest, no explanatory text on the stage).
  - **Molecule sizes exaggerated for the picture; numbers always real.**
- **Reusable pieces:**
  - Equilibrium: ICE Tables stage frame (`equilibrium/assets/ice-ui.js`, `ice.css`, stepped working, Example / Your turn).
    The excess and limiting worked examples are meant to feel like this (plan).
  - Acids and Bases: `ab-draw.js` (particles as atoms, Lewis / ball and stick / space-filling, proton transfer),
    `ab-ui.js` (self-checking cards, matching game, stepper), the Part 1.3 classic titration demo, `ab-chem.js`.
  - `acids-bases/titration.html`: Weak Acid Titration Simulator (React, own styling, ~1950 lines). Already supports
    HCl as a strong acid as well as HF, CH₃COOH, HCOOH, HCN, NH₄⁺. Has a live graph pane (`GraphPane`).
  - Solubility: beaker, particle window, dissolving / precipitation pictures (`sol-draw.js`, `sol-pictures.js`),
    solubility rules review, qualitative analysis, the Dilution tab (the model for dilution walkthroughs).
- **Numbers:** BC Chemistry 12 Data Booklet (`docs/reference/chem12-data-booklet.md`): atomic masses to **one
  decimal**, solubility table, Ka table. Reduction potentials (p. 8) are not transcribed yet; Redox may need them.
- **Hebden rule:** AGENTS.md's Hebden rule covers grade 12 (`ap-chemistry-12/`). This unit is grade 11, so there is no
  set textbook check unless the teacher names one.
- **Standing rules:** teacher's voice (`docs/VOICE.md`, "we"), no personified particles, spheres not balls, no eyebrow
  labels, no dot grids, no em dashes in student copy, Canadian spelling, ion / acid / base colours from AGENTS.md,
  IBM Plex Sans for reading, laptop + tablet first, Guides checked at 390 px, Before we begin spans the full page.
- **Calculations:** unit analysis for every mole / mass / volume / concentration step. No `n = m ÷ M`, `c = n ÷ V`.
  Dilution: moles route first, then `CᵢVᵢ = C_fV_f` rearranged as the same answer (AGENTS.md exception; the plan's LI
  names CᵢVᵢ = C_fV_f).

---

## Plan structure as read from the PDF

| Part | Lesson | What the plan asks to SHOW | LIs / CCs / SC |
|---|---|---|---|
| 1 | **1.1 Moles review** | Pictures of substances measured in grams | 2 LIs · CC: P&C SI units |
| 1 | **1.2 Types of reactions and stoichiometry** | Balanced reactions that balance atom by atom and **mole by mole, but not gram by gram** (2 mol Mg + 1 mol O₂ → 2 mol MgO, not 2 g + 1 g → 2 g); worked example: 209 g methanol burned, mass of water | 5 LIs · SC: PC, C |
| 1 | **1.3 Making solutions and dilutions** | What concentration means; how dilution works; CᵢVᵢ = C_fV_f; electrolytes and hydration | 4 LIs · SC: PC, PAI |
| 1 | **1.4 Excess and limiting** | A "fun" mini game where one ingredient runs out first (burgers, pizza); several *types* of limiting problems for the teacher to explain, then practice, close to the ICE Tables page | 3 LIs · SC: QP, PC, PAI |
| 2 | **2.1 Solubility and net ionic equations** | Borrow from Solubility: why some things precipitate and some don't, what precipitating means, hints of qualitative analysis, **big focus on the rules**; maybe students build the rules themselves | 4 LIs · SC: PAI, E, C |
| 2 | **2.2 Acids and bases** | Lots of showing, borrow from Acids and Bases, focus on **transfer of hydrogen**; bring over the **entire titration simulator, basic version, no graphs**; conjugate pair examples | 5 LIs · CC: PAI, E, E, P&C + "add titration competencies from Chemistry 12" |
| 2 | **2.3 Redox** | Lots of showing, borrow from Solubility and Acids and Bases, all about **transfer of electrons**; maybe a small game ranking oxidizing agents (small, the class does it for real) | 3 LIs · CC: PAI, PAI |

Order note: the plan teaches moles and stoichiometry, then takes a break for aqueous solutions, **then** excess and
limiting. The table order above follows that.

### Things in the PDF to tidy at the brief
- **1.1 and 1.2 share one row** with two LI blocks. Read as two lessons (1.1 has the CC, 1.2 has the SC).
- **Missing pieces:** no SC for 1.1; no CC for 1.2, 1.3, 1.4, 2.1; no SC for 2.2 and 2.3; no practice listed for
  1.2's types of reactions, 2.2 or 2.3; 2.1 says "write net ionic equations for… (think of some reactant pairs)";
  1.3 says "add a dilution question or two".
- **Titration competencies from Chemistry 12** (Acids and Bases Part 1.3), to add to 2.2:
  - Planning and conducting: We will analyze cause-and-effect relationships of neutralization reactions.
  - Planning and conducting: We will apply the concepts of accuracy and precision in the titration lab.
  - Processing and analyzing data and information: We will analyze the cause-and-effect relationship of mono and
    diprotic acids on a titration.
  - Evaluating: You will evaluate your methods and identify sources of error.
- **C₆H₁₁O₅ (moles practice) isn't a real compound.** Likely C₆H₁₂O₆ (glucose) or C₆H₁₀O₅ (a starch unit).
- **"250 g of sodium chloride into 1.55 L of water":** the volume of water isn't the volume of solution, and 250 g
  has 2 significant figures. Possible rewording: "to make 1.55 L of solution".
- **The SO₂ problem has no equation.** Working equation: 2 SO₂ + 2 H₂O + O₂ → 2 H₂SO₄.
- **The SiO₂ + HF problem** has a "small excess of HF" but only 34% of the SiO₂ reacts. That's consistent (the yield
  is low), but worth a sentence in the worked solution.
- **Some boxed problems read like published textbook problems** (the blast furnace one, the SiO₂ + HF one). The repo's
  copyright rule names Hebden only; need the teacher's call on using these word for word on a public page.

### Answers to the plan's problems (booklet masses, one decimal)
Worked out 2026-12-01 to check every problem is solvable. Final sig figs to be set in the worked steps.

| Problem | Answer |
|---|---|
| Molar masses | Ca₃(PO₄)₂ 310.3 · NaNO₃ 85.0 · BaCl₂ 208.3 · C₂H₆ 30.0 · C₃H₈O₃ 92.0 g/mol |
| Grams → moles | 1.00 g H₂O 0.0556 mol · 2.54 g NaOH 0.0635 mol · 50.0 g CuSO₄ 0.313 mol · 200.0 g C₆H₁₂O₆ 1.111 mol (C₆H₁₁O₅ as written: 1.227 mol) |
| Moles → grams | 1.05 mol H₂ 2.10 g · 2.55 mol H₂SO₄ 250. g · 60.0 mol Ag 6.47 × 10³ g |
| 209 g CH₃OH burned | 235 g H₂O |
| 500.0 mL of 0.105 M AgNO₃ | 8.92 g |
| 250 g NaCl, 1.55 L | 2.8 M (2 sig figs) |
| 124 g Al + 601 g Fe₂O₃ | Al limiting · 234 g Al₂O₃ |
| 50.0 g SO₂ + 15.0 g O₂ | SO₂ limiting · 76.5 g H₂SO₄ · 2.52 g O₂ left |
| 87.0 g Cu + 225 g HNO₃ | **HNO₃ limiting** (close: needs 3.65 mol, has 3.57) · 26.8 g NO · 1.96 g Cu left |
| K₂Cr₂O₇ + KBr + H₂SO₄ | KBr limiting · 36.9 g Br₂ · 2.34 g K₂Cr₂O₇ and 7.10 g H₂SO₄ left (two excess reactants) |
| Blast furnace | 89.5% Fe₂O₃ |
| FeCO₃ roasting | theoretical 24.1 g · 93.3% yield |
| SiO₂ + HF | 7.23 g SiF₄ · 8.03 g SiO₂ left · 34.2% yield |
| Malachite (tough one) | A: 130. g CuO · B: 4.32 × 10³ g ore (4.32 kg) |

---

## Open questions

### Decided (user, 2026-12-01)
- **About five Guides, lessons grouped:** Guide 1: Moles + Reactions and stoichiometry (1.1, 1.2) · Guide 2: Solutions
  and dilutions (1.3) · Guide 3: Excess and limiting (1.4) · Guide 4: Solubility and net ionic equations (2.1) ·
  Guide 5: Acids and bases + Redox (2.2, 2.3), or Redox on its own (to settle at the brief). Each lesson is a Part
  with its own Before we begin.
- **Practice problems are our own, in the same shape as the plan's.** The plan's simple ones (molar masses, moles,
  grams, 209 g methanol, 500.0 mL AgNO₃) stay as written, with C₆H₁₁O₅ and the "1.55 L of water" wording fixed. The
  textbook-style ones (blast furnace, SiO₂ + HF, malachite, K₂Cr₂O₇, etc.) are rewritten with new substances / numbers
  and our own wording, same type and difficulty.
- **Titration simulator:** a copy of `titration.html` in this folder, **graph pane removed**, set to the class lab's
  reagents: **HCl or H₂SO₄ titrated with NaOH, phenolphthalein** (1:1 and 2:1 ratios). The grade 12 sim stays as is.
- **Content source: the plan alone.** No textbook check; numbers from the Data Booklet (atomic masses to one decimal).

### Decided (user, 2026-12-01, round 2)
- **Six Guides:** Acids and bases and Redox are separate. Guide 5: Acids and bases (2.2) · Guide 6: Redox (2.3).
- **No extra rooms.** The limiting-reactant game, the basic titration simulator and the oxidizing agent game each live
  inside their own Guide (Guide 3, Guide 5, Guide 6), not as hub tiles.
- **Practice sections:** Example / Your turn, as on the ICE Tables page; practice sections are skipped in
  presentation view.
- **1.2 types of reactions:** synthesis, decomposition, single replacement, double replacement, combustion,
  neutralization.
- **Redox includes oxidation numbers.**
- **Missing competencies / criteria: fill them in** (drafts below, for the teacher to review).
- **No hub wiring, stub pages or sitemap entries** until the teacher says so. **Guide 1 (1.1 + 1.2) first.**

### Competency column, read again
The 11H Guides (Bonding) show "I can" statements under **Curricular competencies**, competency names spelled out. The
plan's success criteria are already tagged with competencies (PC, C, PAI, QP, E), so they fill that column for 1.2,
1.3, 1.4 and 2.1. The real gaps were 1.1 (one competency) and 2.3 (two, both PAI, no success criteria).

**Drafts to fill them in (my wording, not yet reviewed by the teacher):**
- **1.1 Moles review**, after the plan's "Planning and conducting: Use appropriate SI units to record data":
  - Processing and analyzing data and information: I can convert between mass and moles using molar mass, writing
    every value with its unit and its substance.
  - Communicating: I can explain what a mole and molar mass are, and why we count particles in moles.
- **2.3 Redox**, after the plan's two PAI lines:
  - Communicating: I can assign oxidation numbers and use them to identify what is oxidized, what is reduced, the
    oxidizing agent and the reducing agent.
  - Questioning and predicting: I can rank metals and their ions as reducing and oxidizing agents from observations,
    and use that ranking to predict whether a reaction will occur.
  - Communicating: I can write half-reactions that show the transfer of electrons.
- **2.2 Acids and bases** keeps the plan's four plus the four Chemistry 12 titration competencies (listed above).

### Decided at the brief (user, 2026-12-01)
- Look: reuse Acids and Bases (light A / dark C), small taste pass for the new scenes only.
- Guide 3: "closer to the ICE tables" = the layout (Example / Your turn), not a Before / Change / After table.
- 1.1: Avogadro's number mentioned, no particle-count conversions.
- Guide 6: LEO GER.

### Status
All discovery questions are answered (two rounds above). Next: the brief,
`docs/designpowers/briefs/2026-12-01-stoichiometry-solutions.md`.
