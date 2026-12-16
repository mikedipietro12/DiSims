# Design Brief: Thermochemistry (Chemistry 11H, Unit 6)

**Date:** 2026-12-15
**Status:** §9 answered 2026-12-15 (see below)
**Approach:** One long Guide in **three sections** (plan): 1. Lab methods (calorimetry) · 2. Stoichiometry methods
(Hess's law and bond energy) · 3. Theoretical methods (the direct method). Eight Parts, **6.1 to 6.8**, one per plan
lesson. Every simulation lives inside the Guide; no extra rooms.
**Page:** `chemistry-11h/thermochemistry/guide.html` (dev only until the teacher says to wire it up). The 11H hub's
Unit 6 card ("Thermochemistry", currently Coming soon, cup-and-thermometer animation) later.
**Sources:** the teacher's "Thermo Plan" PDF (content, depth, order) · `docs/reference/thermo-data.md` (every ΔH°f,
bond energy and constant; the plan's tables first, then OpenStax Chemistry 2e and one CO₂ value from Queen's) ·
`DISCOVERY.md` (decisions, answers to the plan's problems, drafted competencies).

---

## 1. Problem statement

Students have Q = mcΔT from grade 10, the mole as a tool (Unit 4) and Lewis structures (Unit 2). Thermochemistry asks
one question three ways: **how much energy does a reaction give off or take in?**

- **Energy moves; it isn't made or lost.** Whatever the system gives off, the surroundings take in (the first law).
  Every calorimetry answer rests on that: we measure the water, and the reaction is the same energy with the
  opposite sign.
- **Up and over.** Every reaction climbs to the activated complex before it comes down. Exothermic ends lower than it
  started, endothermic ends higher; ΔH is the difference, Eₐ is the climb.
- **Three ways to the same ΔH:** measure it (calorimetry), add up reactions we already know (Hess's law) or bonds we
  already know (bond energy), or calculate it from tables (the direct method). They agree, and where they don't, we can
  say why (bond energies are averages; real calorimeters lose heat).

The Guide is the teacher's lessons in presentation view (showing, not explaining) and the students' notes and
practice afterwards.

---

## 2. Users

**Primary:** Chemistry 11 Honours students in their last unit of the year. They can convert grams ↔ moles and
concentration ↔ moles in unit analysis, draw Lewis structures, and have seen Q = mcΔT.

**Secondary:** the teacher, presenting one Part per lesson on a projector; the class does the calorimetry and Hess's
law lab for real between Parts 6.5 and 6.6.

**Context of use:** in class through presentation view; at home on a laptop or tablet for notes and practice; checked
at 390 px like every Guide.

**Ability spectrum** (same commitments as the other suites): every control works by keyboard (the Lewis builder
included); live readouts (temperature, energy) are announced as text; nothing is told apart by colour alone (energy in
and energy out carry arrows and words as well as warm / cool colours; bonds broken and formed are labelled); worked
steps reveal one line at a time; animation is lively and settles at once on a tap or the next step.

---

## 3. Numbers and calculations (teacher, 2026-12-15)

| | Value |
|---|---|
| Specific heat of water | **c = 4.18 J/(g·°C)**; dilute solutions the same, density 1.00 g/mL |
| Calorimetry answer | **Q = mcΔT** for the water, then **ΔH = −Q ÷ mol** |
| ΔH°f, typical reactions | `docs/reference/thermo-data.md`: the plan's Tables 6.4 and 6.3 first, OpenStax for the rest |
| Bond energies | OpenStax average table; **C=O in CO₂ = 804 kJ/mol**, every other C=O 741 |

- **Q = mcΔT is a substitution** (exempt from the unit analysis layout, AGENTS.md): equation, rearrange if needed,
  substitute **with units**, answer. Units that cancel are struck through as the last step.
- **Moles are unit analysis** (`SolUI.ua`): grams → moles, and concentration × volume → moles
  (0.500 mol AgNO₃ / 1 L × 500.0 mL × 1 L / 1000 mL). No n = m ÷ M or n = cV.
- **ΔH = −Q ÷ mol** is written as its own line after Q, with the sign explained once ("the water gained it, so the
  reaction lost it"). J → kJ is a unit analysis factor.
- **ΔH as a conversion factor** in thermochemical stoichiometry (6.3): −802.5 kJ / 1 mol CH₄, inside a unit analysis
  chain, like a mole ratio.
- **Hess's law, bond energy and the direct method are sums**, laid out as tables or lined-up equations, not unit
  analysis: flip (change the sign), multiply (multiply ΔH), add; Σ broken − Σ formed; Σ nΔH°f(products) −
  Σ nΔH°f(reactants).
- Significant figures follow the given data.

---

## 4. Structure

### Before we begin, once per section
Learning intentions beside curricular competencies, full page width, one block at the start of each of the three
sections, listing every Part in it. Competencies with their names spelled out. The mapping from the plan's right-hand
column, and the drafts for 6.7 and 6.8, are in `DISCOVERY.md` (marked for review).

### Every Part works the same way (as in Units 4 and 5)
- Sections scroll beside a sticky stage; presentation view steps through them; dark mode; narrow screens alternate
  text and stage (`guide-inline.js`); answers kept until the tab closes (`answer-keep.js`).
- **Presentation view shows; the text explains.** No step sentences on the stage. Worked steps carry their notes
  behind "Show full explanation" (off by default).
- **Predictions check themselves:** cards turn green or show the explanation at once. Nothing saved or scored.
- **Not every section has a question** (plan). **Practice gets its own section at the end of each of the three
  sections**: questions with "Show the answer" (AGENTS.md practice rule), large enough to read from the back.

---

## 5. The Parts

### Section 1: Lab methods for calculating the change in energy

#### Part 6.1: Intro to thermo
LIs: system vs surroundings; types of energy; types of systems. CC: Processing and analyzing: I can analyze how
E_system and E_surroundings are related.

1. **System and surroundings.** A reaction in a beaker (the system) and everything around it (the water, the glass,
   the air): energy arrows cross the boundary one way or the other.
2. **Open, closed and isolated systems:** a pot of soup without a lid, with a lid, and in a thermos.
3. **The first law, three times** (plan): an **ice pack** (crushed, it pulls heat from your hand: the pack's ΔE up,
   the hand's down by the same amount); a **kettle boiling** (electrical → thermal, water to steam); a **car engine**
   (chemical → thermal → motion, most of it lost as heat). Each one an illustrated scene with an energy bar for the
   system and one for the surroundings that always add to the same total.
4. **Types of energy, an example each** (plan): radiant (sunlight on a leaf), thermal (a hot pan), chemical (a match,
   food), nuclear (the Sun's core), potential (water behind a dam). Then **the two we use all unit: thermal and
   chemical**, zoomed in as particles: thermal is particle motion; chemical is energy stored in bonds.

#### Part 6.2: Endo and exo graphs
LIs: graph reactions that involve heat; talk about heat stoichiometrically from demo reactions. CC: Processing and
analyzing: construct, analyze and interpret graphs, models and diagrams.

1. **Up and over** (plan): Equilibrium's animated potential energy diagram (`guide-pictures.js` `energy`), extended:
   the reacting particles climb the curve, loosen into the **activated complex** at the top, and come down as
   products. Labels added one at a time: reactants, products, activated complex, **Eₐ**, **ΔH**. Exo and endo.
2. **Two demo reactions** as real scenes with their diagrams: an exothermic one that warms its beaker, an endothermic
   one that frosts its beaker (e.g. Ba(OH)₂·8H₂O with NH₄Cl, to choose in the plan). Their thermochemical equations
   written both ways: ΔH beside the equation, and heat as a term (+ 802.5 kJ on the product side).
3. **Some thoughts and review: determine the sign** (plan): four prediction cards that check themselves:
   Li(s) → Li⁺(g) + e⁻ · CO₂(g) → CO₂(l) · C(s) + 2 H₂(g) → CH₄(g) · CsF(s) → Cs⁺(g) + F⁻(g).

#### Part 6.3: Types of enthalpy
Shares 6.2's LIs and CC (to confirm).

1. **Five types, an illustration each** (plan, its Table 6.3 values): neutralization (HCl + NaOH, −56.2 kJ/mol),
   ionization of water (+56.2), fusion (ice melting, +6.01), vaporization (water boiling, +44.0), a reaction
   (MgCl₂ + 2 Na, −180.2). Our own table and pictures; the values from the plan.
2. **Standard enthalpy of formation** (plan): what "standard" and "formation" mean (1 mol of the compound from its
   elements in their standard states, 25 °C and 1 atm); why an element in its standard state is 0. A few balanced
   formation equations, each with a picture of the elements combining: H₂O(l), CO₂(g), CaCO₃(s) (fractions allowed:
   H₂ + ½ O₂ → H₂O).

#### Part 6.4: Q = mcΔT review
LIs: Q = mcΔT for labs this year; specific heats differ, and water's is the one we use in calorimetry. CC: Planning
and conducting (reliable data).

1. **Same heat, different ΔT:** equal masses of water, aluminium and copper on identical hot plates; the metals climb
   much faster. Specific heat as "how much energy one gram needs for one degree". Water's 4.18 is large, which is why
   we use it to catch the heat.
2. **Two worked examples** with a picture (plan): heating water in a kettle; a hot metal block dropped into water.
3. **Find the missing variable** (plan): data shown on an illustrated set-up (a thermometer, a balance reading), solve
   for Q, m, c or ΔT. In the section 1 practice.

#### Part 6.5: Calorimetry
LIs: small scale calorimetry for the ΔE of a reaction; use those experiments for Hess's law. CC: Planning and
conducting (shared with 6.4).

1. **The coffee cup calorimeter:** two nested foam cups, a lid, a thermometer, a stirrer; the reaction is the system,
   the water is the surroundings. The temperature trace climbs as the solutions mix.
2. **Worked example: the precipitation of AgCl** (replaces the plan's BaSO₄ problem, teacher 2026-12-15): 500.0 mL of
   0.500 mol/L AgNO₃ at 22.50 °C and 500.0 mL of 0.500 mol/L NaCl at 22.50 °C; a white solid forms and the temperature
   rises to 26.41 °C. Q = 1000.0 g × 4.18 J/(g·°C) × 3.91 °C = 16.3 kJ; 0.250 mol AgCl (unit analysis); **ΔH = −65.4
   kJ/mol**, which matches the tables.
3. **The bomb calorimeter:** a steel bomb in a water bath, a sample burned in oxygen; the calorimeter's heat capacity
   (kJ/°C) replaces mc. One worked example.
4. **Towards Hess's law:** magnesium and magnesium oxide, each dropped into HCl in a coffee cup. The class's own
   NaOH + HCl lab stays out of the Guide (teacher, 2026-12-15), so the Guide doesn't give away its numbers.
5. **Section 1 practice:** find the missing variable (6.4), coffee cup problems, a bomb calorimeter problem.

### Section 2: Stoichiometry methods for calculating the change in energy

#### Part 6.6: Hess's law
SC: use the lab data to prove Hess's law works; rearrange equations to solve for ΔH. CC: Applying and innovating: I
can use multiple strategies to solve problems.

1. **Finding what we can't measure:** burning magnesium is too hot and bright for a calorimeter, so we find ΔH°f of
   MgO from three reactions we can: (1) Mg(s) + 2 HCl(aq) → MgCl₂(aq) + H₂(g), −466.9 kJ · (2) MgO(s) + 2 HCl(aq) →
   MgCl₂(aq) + H₂O(l), −150.9 kJ · (3) H₂(g) + ½ O₂(g) → H₂O(l), −285.8 kJ. (1) − (2) + (3) = **−601.8 kJ**, the
   value in the table. Shown as an energy ladder. Students then check their own NaOH lab data the same way in class.
2. **On paper** (plan): the rules as moves on the stage: flip an equation (ΔH changes sign), multiply it (ΔH
   multiplies), add them (cancel what appears on both sides). Worked examples where students watch the equations
   rearrange and cancel into the target.

#### Part 6.7: Bond energy
LIs: review Lewis structures and see how they tell us the energy of a reaction; use bond energy for ΔH. CCs (drafts):
Processing and analyzing; Applying and innovating.

1. **Build, commit, break, rebuild** (plan, the heaviest animation): students build the reactants' Lewis structures
   (the Bonding unit's Lewis builder as the starting point), **commit** them, then **break** every bond: each bond
   snaps with its energy flowing **in** to a running tally (energy required). The loose atoms **rearrange** into the
   products' structures; each new bond releases its energy **out** (energy released). ΔH = Σ broken − Σ formed, drawn
   as the two bars.
2. Worked with CH₄ combustion first (broken 2656, formed 3464, ΔH ≈ −808 kJ, using C=O in CO₂ = 804), then one
   or two more of our own.
3. **Why it's an estimate:** bond energies are averages over many molecules; compare −808 with the direct method's
   −802.5 later.
4. **Section 2 practice:** Hess's law problems and bond energy problems.

### Section 3: Theoretical methods for calculating the change in energy

#### Part 6.8: The direct method
LIs: the direct method; "standard enthalpy" and "standard enthalpy of formation". CCs (drafts): Processing and
analyzing; Communicating; Evaluating; Applying and innovating.

1. **Down to the elements and back up:** reactants broken down into their elements (−ΔH°f each), then built up into
   products (+ΔH°f each), as an energy ladder. That's ΔH° = Σ nΔH°f(products) − Σ nΔH°f(reactants).
2. Worked examples: CaCO₃ → CaO + CO₂ (+177.8 kJ, from the plan's table), CH₄ combustion (−802.5 kJ), one of our own.
3. **Three ways, one answer:** CH₄ combustion by bond energy (−808), the direct method (−802.5), and how a calorimeter
   would measure it; which is most reliable and why (the Evaluating draft).
4. **Section 3 practice:** direct method problems, and one problem solved two ways.

---

## 6. Constraints

**Curriculum:** content, depth and order from the plan (grade 11, no textbook check). Practice problems our own, same
shapes; the plan's problems as written, typos fixed, except the BaSO₄ problem (replaced by AgCl, decided). Free
navigation, no gates, no scores, nothing saved past the tab.

**Numbers:** `docs/reference/thermo-data.md` only. Every number on the stage agrees with the working. A substance not
in the file is looked up and added before it's used.

**Technical:** static on GitHub Pages; shared chrome (`assets/suite.css`, `suite-chrome.js`, `guide-inline.js`,
`answer-keep.js`, `chem-text.js`, `theme.js`); full head on every page; dev only (noindex, unlinked, not in the
sitemap) until the teacher says to wire it up; checks through `.claude/scripts/run-page.sh` (self-test, screenshots
light / dark / presentation / tablet portrait / 390 px).

**Visual:** AGENTS.md fonts and colours; glassware after `private/design-refs/` and the Unit 4 and 5 drawings, no
numbers on glassware; no dot grids, no eyebrow labels, no em dashes in student copy, no personified particles, spheres
not balls.

---

## 7. Reuse

- **Unit 4 and 5 kit:** `st-kit.js` (stage helpers, unit analysis pieces, practice with Show the answer), `st.css`,
  `StDraw` beaker and balance, `GasDraw` glassware and particle engine, the Acids and Bases controller underneath
  (`ab-guide.js`, `ab-ui.js`, `ab-draw.js`).
- **Equilibrium:** `guide-pictures.js` `energy`, the animated up-and-over diagram (6.2, extended with labels).
- **Kinetics:** the labelled PE diagrams in `kin-draw-2.js` (activated complex, Eₐ, ΔH).
- **Bonding:** the Lewis Structure Draw Lab (`lab.js`, `lewis-model.js`, `draw-engine.js`) for 6.7.
- **IMF:** `heat-engine.js` for fusion and vaporization (6.3).
- **Solubility / Unit 4 Guide 4:** the AgCl precipitate picture (6.5).

Shared code is loaded unchanged or copied; any change to a shared file is checked on every page that uses it.

---

## 8. Success criteria (for the suite)

- A student can tell the system from the surroundings and say where the energy went, with the sign.
- A student can draw and read an energy diagram (reactants, products, activated complex, Eₐ, ΔH) for exo and endo.
- A student can name the types of enthalpy and write a formation equation.
- A student can use Q = mcΔT for any one of its variables, and turn a calorimetry result into ΔH per mole.
- A student can rearrange and add equations to find ΔH (Hess's law), and show the lab data obey it.
- A student can count bonds broken and formed from Lewis structures and estimate ΔH from bond energies.
- A student can calculate ΔH° from ΔH°f values, and compare the methods.
- The teacher can run each Part as one lesson in presentation view, mostly showing.

---

## 9. Answered at this brief (teacher, 2026-12-15)

1. **The class's NaOH + HCl lab stays out of the Guide.** 6.5 and 6.6 use magnesium and magnesium oxide in HCl to
   find ΔH°f of MgO (values from `thermo-data.md`; Mg²⁺(aq) −466.9 from OpenStax).
2. **Before we begin once per section:** three blocks.
3. **Competency drafts used as written** (6.7, 6.8), and the column mapping as proposed.
4. **Look:** the Unit 4 / 5 look with a **taste pass** for the new scenes.

---

## 10. Out of scope

Entropy and Gibbs free energy, ΔH vs ΔE (pressure-volume work), heat capacity calculations past the bomb calorimeter's
constant, enthalpy of solution theory, scores or saved answers.
