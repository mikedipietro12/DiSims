# Design Strategy: Stoichiometry and Solutions (Chemistry 11H, Unit 4)

**Date:** 2026-12-01
**Status:** Approved (2026-12-01)
**Brief:** `docs/designpowers/briefs/2026-12-01-stoichiometry-solutions.md` (approved 2026-12-01)

---

## Design Principles

### 1. Count in moles, weigh in grams
**The principle:** Coefficients count particles, so they count moles. Grams are how we measure in the lab, never what
the equation compares. Every stoichiometry picture keeps these two apart.
**In practice:** One look for "a mole of something" across the unit: a small labelled group of particles standing for
one mole (sizes exaggerated, "1 mol = 6.02 × 10²³" said once). **Only while teaching the idea** (the first couple of
examples in Part 1.2, e.g. 2 Mg + O₂ → 2 MgO), a balanced equation is shown three ways in a row: atoms, moles, grams.
The atom and mole rows match coefficient for coefficient; the gram row shows its real (unequal) masses, and only the
**totals** match. After that, equations appear on their own (teacher, 2026-12-01). Whenever a mass enters a problem, the picture changes it into moles before anything else
happens, and changes back only at the end.
**We will NOT:** Show coefficients as grams, compare reactants by mass to decide what runs out, or let a problem jump
from grams of one substance to grams of another without passing through moles in the picture and the working.

### 2. One bridge, every problem
**The principle:** grams → moles → mole ratio → moles → grams is the same route in every Guide. Molarity and volume
just add another way on or off the bridge.
**In practice:** The bridge is a picture (introduced in 1.2) that every worked example lights up as its unit analysis
chain grows: which on-ramp (grams, mol/L × L), the mole ratio, which off-ramp. Guide 2 adds the concentration ramps,
Guide 3 runs the bridge once per reactant to find which runs out, Guide 5's titration runs it with volumes. Every chain
is `SolUI.ua`: numerator over denominator, units and substance on every value, diagonal strike-through.
**We will NOT:** Teach a new method per Guide, use n = m ÷ M or c = n ÷ V shortcuts, or drop the substance from a
unit ("mol" alone).

### 3. Real things, honestly scaled
**The principle:** The plan asks for things that look real and for showing over explaining. Substances look like
themselves; particles are bigger than life; numbers are exact.
**In practice:** Real-looking samples (water in a cylinder, white salt crystals, copper shot, sugar, blue CuSO₄
solution, a methanol flame, copper coating zinc), glassware from the Solubility and Acids and Bases suites, and a
magnifier or particle window whenever we look inside. Particle counts in a window are representative and say so once
per Part; every number on the stage (masses, moles, concentrations, yields) comes from booklet masses and the unit
analysis. Colours follow AGENTS.md (cations rose, anions yellow, H₃O⁺ red, OH⁻ violet-blue, solids in their real
colours).
**We will NOT:** Draw a picture that disagrees with its numbers (a limiting reactant left over, a dilution that loses
particles), use cartoon faces or personify particles, or invent a value the booklet doesn't have.

### 4. Predict first; the check comes with a reason
**The principle:** Students commit before the stage answers, and every prediction checks itself (plan ask).
**In practice:** Choice cards (reaction type, coefficient or subscript, soluble or not, limiting reactant, what is
oxidized) turn green or red at once and give one line on why. In the burger game, students say how many burgers and
what is left before they build. In the spot-plate activities (solubility rules, oxidizing agents), students record
before the stage reveals the pattern. Nothing is saved, scored or gated.
**We will NOT:** Show the answer before the choice, mark wrong without a reason, keep a score, or lock the next section
behind a right answer.

### 5. The teacher shows in class; students practise on their own pages
**The principle:** Presentation view is the teacher's: mostly pictures and animation. Practice is the students':
separate sections, ICE Tables layout.
**In practice:** In presentation view the stage is the biggest thing; no step sentences or how-to lines on it, only an
equation or the unit analysis chain under the picture. Each problem type is an **Example** (teacher, stepped) followed
by a **Your turn** of the same type (student, Check, then Show the answer). Practice sections are skipped in
presentation view. Section copy is in the teacher's voice (`docs/VOICE.md`: "we", labelled lines, ends by pointing at
the simulation). Back / Next step stay fixed at the bottom right of the stage.
**We will NOT:** Put paragraphs on the stage, show practice in presentation view, or show all the steps before any
result.

### 6. Readable without colour, usable without a mouse
**The principle:** Colour helps; names carry the meaning.
**In practice:** Every particle carries its formula (and charge for ions); verdicts use words and symbols ("Al is
limiting"); solid colours are named in text ("a white solid", "copper-coloured coating"). Every control works by
keyboard, including the burger game and spot plates; live values go to a polite live region. Animations are lively but
a tap or the next step settles them at once.
**We will NOT:** Use colour alone for a verdict or a species, make drag the only way to do anything, or leave a game
that only works with a mouse.

---

## Family Position

| Reference | Role | Our differentiation |
|---|---|---|
| Acids and Bases Guides (`ap-chemistry-12/acids-bases/`) | **The look** (light: ink and spheres; dark: night lab), proton-transfer engine, self-checking cards, matching game, stepper, properties pictures | Same look and behaviour at grade 11 depth. Adds stoichiometry scenes (balance, mole groups, the bridge), the burger game and redox |
| Equilibrium ICE Tables (`equilibrium/ice-tables.html`) | Example / Your turn layout and stepped working | The layout for every practice section, most of all Guide 3. No ICE tables in this unit |
| Solubility Guide (`ap-chemistry-12/solubility/`) | Unit analysis (`SolUI.ua`), Concentration and Dilution tabs, beakers, precipitation pictures, solubility rules, qualitative analysis | Concentration and dilution at grade 11 depth (no Ksp); rules discovered from a spot plate before the booklet |
| Weak Acid Titration Simulator (`titration.html`) | Copied for Guide 5 | Graph removed, class lab reagents only (HCl or H₂SO₄ with NaOH, phenolphthalein); lives on Guide 5's stage |
| Bonding (`chemistry-11h/bonding/`) | 11H Guide conventions ("I can" competencies), Lewis structures | Same Before we begin layout |
| PhET "Reactants, Products and Leftovers" (general reference) | Recipe and leftover idea | We tie the recipe to real masses and unit analysis, and add yield and purity |

---

## Experience Map

Each Part is one lesson, presented by the teacher and reread at home. Guide 1 is detailed; Guides 2 to 6 are outline
level until their detail pass.

| Lesson | Guide Part | Stage moments | Then | Emotional state |
|---|---|---|---|---|
| 1.1 | **Moles and Molar Mass** | One mole each of water, salt, copper and sugar on a balance, magnifier on each; a formula breaking into atoms with a running mass tally; grams ↔ moles on the balance | Practice: molar masses, grams → moles, moles → grams | "I remember the mole" (confident) → "same count, different mass?" (surprise) → "the fraction flips to cancel grams" (in control) |
| 1.2 | **Chemical Reactions and Stoichiometry** | Labelled equation; six reaction types animated; 2 Mg + O₂ balanced atom by atom; atoms / moles / grams rows; the bridge; methanol flame and the 209 g chain | Practice: classify and balance; mass to mass | "Balancing is a puzzle" → "why don't the grams match?" (friction) → "the equation counts moles" (aha) → "every problem is the bridge" (ready) |
| 1.3 | **Solutions and Dilutions** | Same moles in 1 L and 2 L; volumetric flask filled to the line; dilution keeps the count; conductivity tester; hydration shells | Practice: concentration, dilution, solution stoichiometry | "Concentration is moles per litre of solution" → "dilution: litres change, moles don't" (aha) |
| 1.4 | **Excess and Limiting** | The burger game; H₂ + O₂ with one left over; problem types as Example / Your turn | Practice per type; yield lab | "The buns ran out first" (fun) → "compare moles made, not grams given" (aha) → "why is my yield under 100%?" (lab link) |
| 2.1 | **Solubility and Net Ionic Equations** | Two clear solutions make a solid; spot plate to build the rules; molecular → complete ionic → net ionic matched to the picture | Practice: predict precipitates, write net ionic equations | "Why did it go cloudy?" (curious) → "I found the pattern myself" (pride) → "spectators don't change" (aha) |
| 2.2 | **Acids and Bases** | Proton moving between molecules; strong vs weak windows; conjugate matching game; basic titration simulator | Practice: conjugates, neutralization, titration calculations; class titration lab | "Acids start with H" → "it's a proton moving" (aha) → "I can find the endpoint" (ready for the lab) |
| 2.3 | **Redox** | Zn in CuSO₄, copper coating, blue fading; electrons moving in the particle view; oxidation numbers; spot-plate ranking game | Practice: oxidation numbers, agents, half-reactions | "Precipitate? Proton? No, electrons" (contrast) → "LEO GER" → "I can predict which metal reacts" (pride) |

**Entry:** 11H hub → Unit 4 hub → the Guide for this lesson (wiring later, when the teacher says).
**Likely friction (Guide 1):** coefficient vs subscript; brackets in molar mass (Ca₃(PO₄)₂); which way the molar mass
fraction goes; expecting the grams to balance like the coefficients; using the mole ratio upside down; dropping the
substance from units. Each gets its own card or worked line.
**Exit:** each Part ends with its practice sections; 1.4 ties to the yield lab, 2.2 to the titration lab.

---

## Success Metrics

- Students find molar masses with brackets correctly and choose the right way up for the molar mass fraction.
- Students say why "2 g + 1 g → 2 g" is wrong: coefficients are moles.
- Students write a full mass-to-mass chain with units and substance on every value.
- Students classify reactions into the six types and balance them.
- Guides 2 to 6: metrics follow the brief's success criteria and get sharpened at each detail pass.
- **Accessibility:** every task (games included) works by keyboard; every verdict is available as text.
- **Teacher:** each Part runs as one lesson in presentation view with no scrolling or setup, and the stage mostly shows.

---

## Constraints and Trade-offs

| Trade-off | Choice | Why |
|---|---|---|
| Real particle counts vs a visible picture | A mole is drawn as a small labelled group; windows are representative and say so once; numbers exact | 6.02 × 10²³ can't be drawn; the plan asks for exaggerated pictures with accurate numbers |
| Molecule sizes | Exaggerated so formulas read from the back row; real atom colours in the reaction types, role colours (AGENTS.md) for ions in water | Plan: "scale proportions to emphasize things visually" |
| Unit analysis vs the dilution equation | Moles route first, then CᵢVᵢ = C_fV_f as the same answer (AGENTS.md exception) | The plan's LI names CᵢVᵢ = C_fV_f |
| A full titration simulator vs a Guide stage | The copied simulator sits on Guide 5's stage (embedded), with its own controls; graph removed | Teacher: it lives inside its Guide; basic version, no graph |
| Game fun vs pace | The burger game is short (three rounds), then straight to particles | It opens 1.4; the plan's main weight is the problem types |
| Discovering the solubility rules vs time | A small spot plate (about 4 cations × 4 anions), then the booklet | Plan: "maybe" an introduction to building the rules, big focus on the rules themselves |
| New look vs family | Acids and Bases look reused; small taste pass only for new scenes | Teacher, brief §9 |
| Copied code vs shared code | Copy or load grade 12 code without changing it; any shared-file change checked on its grade 12 pages | Grade 12 pages are live |
