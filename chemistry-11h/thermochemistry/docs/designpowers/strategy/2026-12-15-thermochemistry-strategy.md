# Design Strategy: Thermochemistry (Chemistry 11H, Unit 6)

**Date:** 2026-12-15
**Status:** Draft, for the teacher's review
**Brief:** `docs/designpowers/briefs/2026-12-15-thermochemistry.md` (§9 answered 2026-12-15)

---

## Design Principles

### 1. Energy moves; both sides always on show
**The principle:** The first law runs the whole unit. Whatever the system gives off, the surroundings take in.
**In practice:** Every scene where energy moves shows **the system and the surroundings together**, with the boundary
between them drawn, and the energy crossing it in one direction. **Heat is always red, drawn as heat waves that move
toward whatever absorbs it** (teacher, 2026-12-15): no second colour for "energy in"; the direction of the waves (each
with a small head) and a label ("heat: hand → pack") carry it. The calorimeter is this picture in the lab: the reaction is the system, the water is the
surroundings, and the thermometer reads the surroundings.
**We will NOT:** Show energy appearing or vanishing, show only one side, use blue for heat, or show heat without its direction.

### 2. Every ΔH has a place on an energy diagram
**The principle:** Up and over (plan). Reactants climb to the activated complex, then come down to products.
**In practice:** One diagram style for the unit: potential energy up the side, the path across, **reactants**,
**activated complex**, **products**, **Eₐ** and **ΔH** labelled the same way every time (Equilibrium's animated
diagram and the Kinetics labels as the base). Hess's law, bond energy and the direct method are drawn on the same
vertical energy axis as **ladders**, so students see they are all the same picture: a start level, an end level, and
ΔH as the difference.
**We will NOT:** Draw an energy diagram without its labels, flip the axis, or change how ΔH is marked between Parts.

### 3. Measure the water, sign for the reaction
**The principle:** The class's method (teacher, 2026-12-15): Q = mcΔT for the water, then ΔH = −Q ÷ mol.
**In practice:** Every calorimetry example reads the same way: the scene (solutions mixing, a bomb firing), the
temperature trace, then the working: Q = mcΔT substituted with units, the moles in unit analysis, ΔH = −Q ÷ mol.
The minus sign is tied to the picture: the water's bar goes up, the reaction's goes down by the same amount.
**We will NOT:** Write ΔH = Q, hide the moles step, or use n = cV as a shortcut.

### 4. Three roads, one answer
**The principle:** The unit's three sections are three ways to the same ΔH.
**In practice:** CH₄ combustion runs through the unit as the common thread: its energy diagram in 6.2, its
thermochemical equation in 6.3, its bond energy estimate in 6.7 (−808 kJ), its direct method value in 6.8 (−802.5 kJ),
compared side by side at the end. Magnesium oxide does the same for calorimetry → Hess's law (6.5 → 6.6, −601.8 kJ).
**We will NOT:** Present a method without saying how it compares to the others, or hide where the methods disagree.

### 5. The teacher shows in class; students practise at the end of each section
**The principle:** As in Units 4 and 5: presentation view is pictures and animation; practice is separate.
**In practice:** One Guide, three sections, a Before we begin at the start of each. Questions only where the plan
asks (6.2's sign cards); practice sets at the end of each section, questions with "Show the answer", large enough to
read from the back. Worked steps without explanations by default ("Show full explanation" under the stage). Copy in
the teacher's voice (`docs/VOICE.md`).
**We will NOT:** Put paragraphs on the stage, add a question to every section, or show all steps at once.

### 6. Readable without colour, usable without a mouse
**The principle:** Colour helps; words carry the meaning.
**In practice:** Energy in / out carry arrows and words; temperatures and energy totals are text (announced to a polite
live region); the Lewis builder in 6.7 works by keyboard (Bonding lab's keyboard support); every graph has labelled
axes with units. Animations settle at once on a tap or the next step.
**We will NOT:** Use colour alone for energy direction, or make dragging the only way to build a structure.

---

## Family Position

| Reference | Role | Our differentiation |
|---|---|---|
| Stoichiometry and Gas Guides (Units 4, 5) | **The look** (Acids and Bases look, Illustrated objects), `st-kit.js`, unit analysis | Same look and kit; adds the energy colours and the ladder |
| Equilibrium `guide-pictures.js` `energy` | The animated up-and-over diagram | Labels added one by one; real reactions on the curve |
| Kinetics Guide 1 (`kin-draw-2.js`) | Labelled PE diagrams, activated complex | Same labels; ΔH in kJ from our data |
| Bonding Lewis Structure Draw Lab | Building Lewis structures | Commit → break → rearrange, with an energy tally |
| IMF Heat (`heat-engine.js`) | Heating curve, phase changes | Fusion and vaporization in 6.3 |
| 11H hub card (Unit 6) | The cup-and-thermometer animation | The Guide's coffee cup is its full-size version |

---

## Experience Map

One Guide; each Part is one lesson, presented by the teacher and reread at home.

| Lesson | Part | Stage moments | Then | Emotional state |
|---|---|---|---|---|
| 1 | **Intro to thermo** | System and surroundings; open, closed, isolated; ice pack, kettle, car engine with energy crossing the boundary; five types of energy; thermal and chemical as particles | | "Energy goes somewhere" (aha) → "these are the two we'll use" (focus) |
| 2 | **Endo and exo graphs** | A reaction rides up and over; labels arrive one by one; an exo beaker warms, an endo beaker frosts | Sign cards (plan) | "It has to climb first" (surprise) → "I can read the sign" (confident) |
| 3 | **Types of enthalpy** | Five types, a picture each; formation equations as elements combining | | "Each one has a name" (order) |
| 4 | **Q = mcΔT review** | Water, aluminium, copper on the same hot plate; a kettle; a block in water | | "I know this from last year" (familiar) |
| 5 | **Calorimetry** | AgCl forming in a coffee cup, the trace climbing; a bomb firing; Mg and MgO in HCl | Section 1 practice | "The water tells us" (aha) → "the minus sign" (friction, then in control) |
| 6 | **Hess's law** | Three Mg equations flip, add and cancel into Mg + ½ O₂ → MgO on a ladder | | "We found what we couldn't measure" (pride) |
| 7 | **Bond energy** | Build CH₄ and O₂, commit, bonds snap (energy in), atoms rearrange, bonds form (energy out); the staircase lands at −808 | Section 2 practice | "Breaking costs, forming pays" (aha) |
| 8 | **Direct method** | Down to the elements, up to the products; three methods side by side | Section 3 practice | "Three roads, one answer" (closure) |

**Likely friction:** the sign of ΔH vs Q; mass of solution vs mass of solute; forgetting to flip the sign when an
equation is reversed; multiplying ΔH with the coefficients; broken − formed (not formed − broken); ΔH°f of elements.
Each gets its own line in a worked example or a practice question.

---

## Success Metrics

- Students say where the energy went, with the sign, for any change shown.
- Students label an energy diagram (reactants, products, activated complex, Eₐ, ΔH) for exo and endo.
- Students find ΔH per mole from calorimetry data with the right sign, every time.
- Students flip, multiply and add equations to reach a target ΔH.
- Students count bonds broken and formed from Lewis structures and estimate ΔH.
- Students calculate ΔH° from ΔH°f and compare the methods.
- **Accessibility:** every interactive works by keyboard; every reading is available as text.
- **Teacher:** each Part runs as one lesson in presentation view with no scrolling or setup.

---

## Constraints and Trade-offs

| Trade-off | Choice | Why |
|---|---|---|
| Real molecule sizes vs a visible picture | Sizes exaggerated; numbers exact (`thermo-data.md`) | Plan |
| Eₐ values | Eₐ drawn and labelled, no number unless a source gives one | Numbers must be accurate |
| The class lab vs the Guide | Mg and MgO in HCl, not the NaOH lab | Teacher: the lab stays the students' own |
| Bond energies are averages | C=O in CO₂ at 804, others 741; the estimate compared with the direct method | Teacher, 2026-12-15 |
| Heavy 6.7 animation | The Bonding lab's model and drawing, extended; the build step skippable (Next step builds it for the class) | Plan: the heaviest animation |
| One long Guide vs page weight | Sections built when they scroll near (the Guide controller already does this) | Plan: one Guide |
