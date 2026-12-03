# Design Brief: Stoichiometry and Solutions (Chemistry 11H, Unit 4)

**Date:** 2026-12-01
**Status:** **Approved 2026-12-01**
**Approach:** Six Guides, one per lesson group, each lesson a Part with its own "Before we begin". No extra rooms: the
limiting-reactant game, the basic titration simulator and the oxidizing agent game live inside their Guides.
**Hub:** `chemistry-11h/index.html`, Unit 4 card (currently "Coming soon"). Unit hub `chemistry-11h/stoichiometry/index.html`
when the teacher says to wire it up.
**Sources:** the teacher's "Stoich_Solutions Plan" PDF (content and depth) · BC Chemistry 12 Data Booklet (every number;
atomic masses to one decimal) · `DISCOVERY.md` (decisions, answers to the plan's problems)
**First build:** Guide 1 (Parts 1.1 and 1.2). Guides 2 to 6 are outlined here and get their own detail pass before they
are built.

---

## 1. Problem statement

Students come into this unit able to name compounds, write formulas and balance simple equations, and with a fuzzy
memory of "the mole". This unit asks them to use the mole as a **tool**:

- **A balanced equation is a ratio of particles, so it is a ratio of moles, not of grams.** 2 Mg + O₂ → 2 MgO means
  2 mol + 1 mol → 2 mol, never 2 g + 1 g → 2 g. Every stoichiometry problem crosses that bridge: grams → moles →
  mole ratio → moles → grams.
- **Concentration is moles per litre of solution.** The same moles in more litres is a weaker solution; dilution
  changes the litres and never the moles.
- **Reactions stop when one reactant runs out.** The limiting reactant sets the theoretical yield, the other is left
  over, and real yields fall short.
- **In water, three kinds of reaction do the work:** ions pairing up into a solid (precipitation), protons moving
  (acids and bases), and electrons moving (redox).

Without pictures, this becomes a list of formulas to memorise. The suite should make it one story: **count particles
in moles, follow them through the balanced equation, and see what is in the beaker at the end**, with real numbers
written as unit analysis every time.

The Guides are the teacher's lessons in presentation view (showing, not explaining) and the students' notes and practice
afterwards.

---

## 2. Users

**Primary:** Chemistry 11 Honours students after the IMF unit. They know atoms, ions, bonding, polarity and IMFs. Moles,
reaction types and balancing are review from earlier years; limiting reactants, solution stoichiometry, net ionic
equations, Brønsted-Lowry and oxidation numbers are new or nearly new.

**Secondary:** the teacher, presenting one Part per lesson on a projector (clicker or arrow keys).

**Context of use:** in class through presentation view; on their own time on a laptop or tablet for notes and the
Your turn practice. Guides also checked at phone width (390 px), as all Guides are.

**Ability spectrum** (same commitments as the other suites):
- Every control works by keyboard; live values and verdicts are announced as text.
- Nothing is told apart by colour alone: every particle carries its formula and charge, verdicts use words and symbols.
- Worked steps reveal one line at a time.
- Animation is lively and interruptible: a tap or the next step settles it at once.
- Plain copy, units always written, the teacher's voice (`docs/VOICE.md`).

---

## 3. Structure

### Guides on the unit hub (in order)
**Part 1: Stoichiometry and concentration calculations**
1. **Guide 1: Moles and Reactions** (1.1 Moles review · 1.2 Types of reactions and stoichiometry)
2. **Guide 2: Solutions and Dilutions** (1.3)
3. **Guide 3: Excess and Limiting** (1.4, with the limiting-reactant game)

**Part 2: Solution chemistry**
4. **Guide 4: Solubility and Net Ionic Equations** (2.1)
5. **Guide 5: Acids and Bases** (2.2, with the basic titration simulator)
6. **Guide 6: Redox** (2.3, with the oxidizing agent game)

The plan's order is kept: moles and stoichiometry, a break for aqueous solutions, then excess and limiting.

### Every Guide works the same way
- Same layout as the other Guides: sections scroll beside a sticky stage; presentation view steps through them; dark
  mode; narrow screens alternate text and stage (`assets/guide-inline.js`).
- **Each Part opens with "Before we begin"**, full page width: learning intentions beside curricular competencies (the
  plan's success criteria and competencies, names spelled out; the drafts in `DISCOVERY.md` where the plan was thin).
  In presentation view it is the lesson's first slide.
- **Presentation view shows; the text explains.** The stage is the biggest thing; no step sentences or how-to lines on
  it. Explanations live in the section text.
- **Predictions check themselves.** Cards turn green for a correct answer and red otherwise, then show a short reason.
  Nothing is saved or scored.
- **Worked examples = an animation + the full working, one step at a time, always unit analysis** (`SolUI.ua`), with
  the picture marked as the steps go.
- **Practice lives in its own sections** at the end of each Part, with **Example / Your turn** (ICE Tables model): a
  Your turn problem of the same shape, a Check button, then "Show the answer". **Practice sections are skipped in
  presentation view.**
- Every practice problem is **our own, in the same shape as the plan's**. The plan's simple drills stay as written.

---

## 4. Guide 1 in detail: Moles and Reactions

### Part 1.1: Moles and Molar Mass

**Before we begin**
- LI: We will review the concepts of MOLES and MOLAR MASS.
- LI: We will link how MOLES and MOLAR MASS will become tools we use in the next unit.
- Planning and conducting: Use appropriate SI units to record data.
- (drafts) Processing and analyzing data and information · Communicating (see `DISCOVERY.md`).

**Sections**
1. **What is a mole?** A mole is a count: 6.02 × 10²³ particles (mentioned and shown; no particle-count conversions,
   teacher 2026-12-01). Stage: **one mole each of four real substances** on a
   balance, drawn to look real: 18.0 g of water in a graduated cylinder, 58.5 g of salt, 63.5 g of copper shot, 342.0 g
   of sugar. Same number of particles, four different masses. A magnifier over each pile shows its particles (sizes
   exaggerated).
2. **Molar mass.** The mass of one mole, from the Data Booklet's atomic masses. Stage: a formula breaks into its atoms
   and the masses add up as a tally; Ca₃(PO₄)₂ as the worked one (310.3 g/mol), brackets multiplied out.
3. **Grams to moles, moles to grams.** Two worked examples on the balance, as unit analysis: grams × (1 mol / g) and
   mol × (g / 1 mol). The fraction flips depending on what we want to cancel.
4. **Practice** (Your turn, not in presentation view): the plan's drills: molar masses of Ca₃(PO₄)₂, NaNO₃, BaCl₂,
   C₂H₆, C₃H₈O₃ · moles in 1.00 g H₂O, 2.54 g NaOH, 50.0 g CuSO₄, 200.0 g C₆H₁₂O₆ (C₆H₁₁O₅ fixed) · grams in 1.05 mol
   H₂, 2.55 mol H₂SO₄, 60.0 mol Ag. Answers in `DISCOVERY.md`.

### Part 1.2: Chemical Reactions and Stoichiometry

**Before we begin**
- LIs: the plan's five (language of reactions, types of reactions, why balancing matters, mass and moles to predict
  ratios, the importance of stoichiometry).
- Planning and conducting (PC) and Communicating (C): the plan's two success criteria.

**Sections**
1. **The language of a reaction.** Reactants, products, coefficients, subscripts, states (s), (l), (g), (aq), the
   arrow. Stage: one equation, large; each term lights up with its name as the steps go. Cards: "Is the 2 in 2 H₂O a
   coefficient or a subscript?" and similar.
2. **Types of reactions.** Synthesis, decomposition, single replacement, double replacement, combustion,
   neutralization. Stage: a short particle animation for each (A + B → AB and so on, then a real example for each,
   spheres in real atom colours). Sort cards: 8 equations to classify.
3. **Why we balance.** Atoms are not created or destroyed. Stage: 2 Mg + O₂ → 2 MgO atom by atom, with an atom tally
   under each side that only matches when the equation is balanced.
4. **Moles, not grams.** The same reaction scaled up: 2 mol Mg + 1 mol O₂ → 2 mol MgO. On the balance: 48.6 g + 32.0 g
   → 80.6 g. Mass is conserved in total, but the **ratio** is a mole ratio: "2 g + 1 g → 2 g" is shown and checked as
   wrong (card).
5. **The stoichiometry bridge.** grams A → moles A → (mole ratio) → moles B → grams B, as a picture the worked examples
   reuse.
6. **Worked example: burning methanol.** 2 CH₃OH + 3 O₂ → 2 CO₂ + 4 H₂O, 209 g of methanol, mass of water. Stage: a
   methanol flame, then the particle view of the reaction, then the chain:
   209 g CH₃OH × 1 mol CH₃OH / 32.0 g CH₃OH × 4 mol H₂O / 2 mol CH₃OH × 18.0 g H₂O / 1 mol H₂O = 235 g H₂O.
7. **Practice** (Your turn): balance and classify 4 equations; 3 mass-to-mass problems of our own (e.g. propane
   combustion, a synthesis and a decomposition).

---

## 5. Guides 2 to 6 (outline; each gets a detail pass before it is built)

### Guide 2: Solutions and Dilutions (1.3)
- **What concentration means.** Two particle windows: the same moles of solute in 1 L and in 2 L of solution; then
  more moles in the same litre. Concentration = moles per litre **of solution** (mol/L, M).
- **Making a solution.** Weigh, dissolve, fill the volumetric flask to the line (Solubility's Concentration tab is the
  model). Worked: mass of AgNO₃ for 500.0 mL of 0.105 M (8.92 g); concentration from 250 g NaCl made up to 1.55 L
  (2.8 M, wording fixed).
- **Dilution.** Pipette, flask, water to the line: the particles spread out, the count stays. Moles route first, then
  CᵢVᵢ = C_fV_f as the same answer in one step (AGENTS.md dilution exception; the Solubility Dilution tab is the model).
  Two new dilution problems.
- **Electrolytes and hydration.** Conductivity tester in NaCl(aq), sugar water, HCl(aq), CH₃COOH(aq): bright, off,
  bright, dim. Particle view: water molecules turn their δ− side to cations and δ+ side to anions (hydration shells).
- **Solution stoichiometry.** Molarity in the bridge: mol/L × L gives moles, then the mole ratio, as in 1.2.
- **Practice:** concentration, dilution, solution stoichiometry (our own).

### Guide 3: Excess and Limiting (1.4)
- **The game** (on the stage): a burger shop. A recipe (e.g. 2 buns + 1 patty + 2 cheese slices → 1 burger) and a
  pile of ingredients; students predict how many burgers and what is left, then build them and watch one ingredient run
  out first. Rounds get harder (more ingredients, uneven piles). Then the same thing with particles: H₂ and O₂ making
  water, one reactant left over.
- **Theoretical yield, limiting and excess.** Definitions; the "recipe" from the balanced equation.
- **Problem types**, each worked as animation + unit analysis, then Your turn:
  1. Two masses given, find the product (the Al + Fe₂O₃ shape).
  2. How much excess is left (the SO₂ + O₂ shape).
  3. Three reactants (the K₂Cr₂O₇ shape).
  4. Percentage yield (the FeCO₃ shape).
  5. Percentage purity (the blast furnace shape).
  6. Yield and leftover together (the SiO₂ + HF shape), and one tough multi-step (the malachite shape).
  Textbook-style problems rewritten with new substances / numbers (decided).
- **Layout like the ICE Tables page** (teacher, 2026-12-01: "closer to the ICE tables" means the layout): each problem
  type is a section with the teacher's **Example** (animation + unit analysis, one step at a time) and a **Your turn**
  of the same type for students. Worked as unit analysis chains; no Before / Change / After table.
- **Lab tie-in** (QP success criterion): predicting a lab's yield from the limiting reactant.

### Guide 4: Solubility and Net Ionic Equations (2.1)
- **Why some things precipitate.** Mixing two clear solutions: ions find partners that pull on each other more strongly
  than water pulls on them, and a solid forms (Solubility's precipitation pictures).
- **Building the rules ourselves** (the plan's "maybe"): a spot-plate grid of cations × anions; students mix, record
  which form solids, find the patterns, then compare with the Chemistry Data Booklet, page 4.
- **The rules:** big focus, cards to predict soluble / low solubility.
- **Three ways to write it:** molecular → complete ionic → net ionic, spectators crossed out, one step at a time, each
  matched to the particle picture.
- **Hints of qualitative analysis and gravimetric analysis** (E success criterion): removing one ion at a time;
  weighing a dried precipitate to find how much was there.
- **Practice:** net ionic equations for our own reactant pairs; predict precipitate or not.

### Guide 5: Acids and Bases (2.2)
- **Transfer of hydrogen** is the focus: the proton moving between molecules (Acids and Bases' proton-transfer engine:
  Lewis, ball and stick, space-filling), at grade 11 depth.
- Review and properties (litmus, Mg + acid, conductivity, sour / bitter / slippery; the Acids and Bases properties
  pictures), Arrhenius → Brønsted-Lowry, H₃O⁺, strong vs weak (unlabelled particle windows).
- **Conjugate pairs:** examples and the matching game.
- Risk with acids and bases (E competency).
- **Titration:** glassware and technique, then the **basic titration simulator** on the stage: a copy of
  `titration.html` without the graph pane, HCl or H₂SO₄ with NaOH and phenolphthalein (1:1 and 2:1). Worked titration
  calculation as unit analysis.
- **Practice:** conjugates, neutralization equations, titration calculations.

### Guide 6: Redox (2.3)
- **Transfer of electrons.** Zinc in copper(II) sulphate, drawn to look real: copper coats the zinc, the blue fades.
  Particle view: Cu²⁺ ions pick up 2 e⁻ at the surface, Zn atoms leave as Zn²⁺.
- **Oxidation and reduction** (memory aid: **LEO GER**, teacher 2026-12-01), oxidizing and reducing agents; how redox differs from precipitation (ions pair) and
  acid-base (protons move).
- **Oxidation numbers:** the rules, one at a time, then assigning them; cards.
- **Half-reactions** for the electron transfer.
- **The oxidizing agent game** (small): metals dropped into ion solutions on a spot plate; students record which react,
  rank the metals and ions, then predict new pairs.
- **Redox in real life and the local environment:** rusting, tarnish, batteries, and a local example (to choose with
  the teacher).
- **Practice:** oxidation numbers, identify what is oxidized / reduced and the agents, half-reactions.

---

## 6. Constraints

**Curriculum**
- Content and depth from the teacher's plan (no textbook check for grade 11, decided). The plan's order.
- Practice problems our own, same shape; the plan's simple drills as written.
- Free navigation, no gates, no scores, nothing saved.

**Numbers and calculations**
- Every number from the Data Booklet: atomic masses to one decimal, the solubility table (p. 4). The reduction table
  (p. 8) is transcribed into `docs/reference/chem12-data-booklet.md` if Guide 6 uses it.
- Unit analysis for every mole, mass, volume and concentration step (`SolUI.ua`): numerator over denominator, units
  and substance on every value, diagonal strike-through, wraps before ×. No n = m ÷ M or c = n ÷ V. Dilution: moles
  route, then CᵢVᵢ = C_fV_f.
- Significant figures follow the given data. Every compound used can reach the concentration used.

**Technical**
- Static on GitHub Pages, no build step. Shared chrome (`assets/suite.css`, `suite-chrome.js`, `guide-inline.js`,
  `chem-text.js`), dark mode on every page.
- Every page carries the full head (title, description, canonical, Open Graph, JSON-LD, favicon). **Dev-only (noindex,
  unlinked, not in the sitemap) until the teacher says to wire it up.**
- Checks through `.claude/scripts/run-page.sh` (self-tests, screenshots: light, dark, presentation view, tablet portrait,
  390 px).

**Visual**
- Fonts, colours and rules from AGENTS.md: Space Grotesk for titles and buttons only, IBM Plex Sans for everything
  students read and for labels in drawings; cations rose `#f06a84`, anions yellow `#ffd257`, H⁺ / H₃O⁺ red `#d62828`,
  OH⁻ violet-blue `#5b5fd6`, H₂O pale grey `#e4ebf3`; solids in their real colours.
- High-quality animation and real-looking glassware and substances; molecule sizes exaggerated, numbers exact.
- No dot grids, no eyebrow labels above headings, no em dashes in student copy, no personified particles, spheres not
  balls.

---

## 7. Reuse

- `assets/suite.css`, `suite-chrome.js`, `guide-inline.js`: Guide layout, presentation view, dark mode, narrow screens.
- `ap-chemistry-12/equilibrium/assets/ice-ui.js`, `ice.css`: stepped working and the Example / Your turn layout
  every Guide's practice uses (Guide 3 most of all).
- `ap-chemistry-12/solubility/assets/sol-ui.js` (`SolUI.ua`, cards, worked steps), `sol-draw.js` (beakers, flasks,
  glass), `sol-scene.js` / `sol-pictures.js` (particle windows, precipitation), the Concentration and Dilution tabs.
- `ap-chemistry-12/acids-bases/assets/ab-draw.js` (particles as atoms, proton transfer in three models, charge haze),
  `ab-ui.js` (self-checking cards, matching game, stepper), the properties pictures. **The Acids and Bases look**
  (light: ink and spheres; dark: night lab) is the unit's look (teacher, 2026-12-01).
- `ap-chemistry-12/acids-bases/titration.html`: copied into this folder for Guide 5, graph pane removed.
- `chemistry-11h/bonding/assets/draw-engine.js`: Lewis structures, if Guide 5 needs them at 11H's styling.

Shared code is **copied or loaded, not changed** where a change would alter a grade 12 page; anything changed in a
shared file is checked on the pages that use it.

---

## 8. Success criteria (for the suite)

- A student can find a molar mass and convert grams ↔ moles with unit analysis.
- A student can name the parts and type of a reaction, balance it, and explain why its coefficients are moles, not grams.
- A student can carry a mass of one substance to a mass of another through the mole ratio.
- A student can make and dilute a solution on paper (mass, moles, mol/L, CᵢVᵢ = C_fV_f) and explain what an electrolyte
  is.
- A student can find the limiting reactant, the theoretical yield, the excess left over, and percentage yield and purity.
- A student can predict a precipitate from the solubility table and write molecular, complete ionic and net ionic
  equations.
- A student can show a proton transfer, name conjugate pairs and work out a titration.
- A student can assign oxidation numbers, name what is oxidized and reduced, and predict a reaction from a ranking.
- The teacher can run each Part as one lesson in presentation view, mostly showing.

---

## 9. Answered at this brief (teacher, 2026-12-01)

1. **Look:** the Acids and Bases look for the whole unit, with a **small taste pass** only for the new scenes (the
   balance and real substances, the burger game, the methanol flame, the Zn in CuSO₄ beaker).
2. **Guide 3:** "closer to the ICE tables" means the **layout** (Example, then Your turn), not a table.
3. **1.1:** Avogadro's number mentioned and shown; grams ↔ moles conversions only.
4. **Guide 6:** LEO GER. The local environment example is chosen at Guide 6's detail pass.

---

## 10. Out of scope

Gas stoichiometry (Unit 5), thermochemistry (Unit 6), Ka / Kb / pH calculations and titration curves (grade 12),
electrochemical cells and E° calculations, empirical and molecular formulas (unless the teacher adds them), scores or
saved answers, changes to the grade 12 titration simulator.
