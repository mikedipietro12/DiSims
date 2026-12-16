# Design Brief: Electrochemistry (AP Chem 12, Unit 5)

**Date:** 2026-12-14
**Status:** **Approved 2026-12-14** ("those look great … go for it, start building"). Electroplating: copper onto any metal.
**Approach:** One Guide (`guide.html`) with four Parts, one per row of the plan, plus a stand-alone **Cell Builder**
sandbox that shares the Guide's cell engine.
**Hub:** `ap-chemistry-12/electrochemistry/index.html` (new). The AP 12 hub's Unit 5 tile stays *Coming soon* until go-live.
**Sources:** the teacher's "Electrochem Plan" PDF and its two slides · Hebden Chemistry 12, Unit V (content, terms, depth,
order) · AP Chemistry (ΔG°, K and Faraday, past Hebden) · Chemistry 11H Guide 6, Redox (scenes to reuse) · `DISCOVERY.md`
**First build:** the Guide, dev-only: Parts 1 and 2, then Parts 3 and 4, then the Cell Builder.

---

## 1. Problem statement

Students arrive having met redox in Chemistry 11H: electrons move from one particle to another, LEO says GER, oxidation
numbers, and a spot plate that ranked five metals and their ions. This unit asks them to **predict** redox, **build** it into
a working cell, **force** it backwards with electricity, and **put numbers** on all of it:

- **The table predicts the reaction.** The Standard Reduction Potentials table is the spot plate's ranking grown up. A
  reaction is spontaneous only if the species to be reduced (left side) is above the species to be oxidized (right side).
- **Half-reactions balance like accounts.** Major atoms, O with H₂O, H with H⁺, charge with electrons; then the electrons
  lost equal the electrons gained.
- **A cell is that reaction pulled apart.** Separate the two halves and the electrons have to go through a wire, where we
  can measure them. Every part has a job: the electrodes, the solutions, the salt bridge, the voltmeter.
- **E°cell is the gap on the table.** E°cell = E°red − E°ox. Positive means spontaneous (a galvanic cell); negative means
  we have to push it with a power supply (an electrolytic cell).
- **(AP) E°cell, ΔG° and K tell the same story three ways,** and the current and time tell us how much metal plates out.

Without pictures this unit becomes bookkeeping: arrows on a table and signs to remember. The Guide should make it one
story: **electrons flowing downhill through a wire, from the species lower on the table to the species higher on it, and
being pushed uphill when we add energy.** It is the teacher's lessons in presentation view (showing, not explaining) and
the students' notes afterwards.

---

## 2. Users

**Primary:** AP Chemistry 12 students at the end of the course (Unit 5). They know redox basics and oxidation numbers (11H
Guide 6), equilibrium and Le Châtelier (Unit 2), the acid table (Unit 4), ΔH (Kinetics 1.3) and unit analysis. **ΔG is new
to them.**

**Secondary:** the teacher presenting one Part per lesson (or over two) on a projector, and running the electrolysis lab
alongside Part 3.

**Context of use:** in class through presentation view; at home on a laptop or tablet for notes and practice; Guides
checked at 390 px.

**Ability spectrum** (same commitments as the other suites): every control works by keyboard; voltages, electrode masses
and verdicts are announced as text; nothing is told apart by colour alone (oxidation and reduction carry the words;
electrons carry a minus sign; anode and cathode are labelled); animation settles at once on a tap or the next step;
reduced motion gives still frames.

---

## 3. Structure

### On the unit hub (in order, when it goes live)
1. **Electrochemistry Guide** (`guide.html`, Parts 1 to 4)
2. **Cell Builder** (`cell-builder.html`, sandbox)

### Every Part works the same way
- Before we begin (LIs beside CCs, full page width), sections beside a sticky stage at 0.85 : 1.15, Presentation view on
  P, dark mode, narrow screens alternate text and stage, answers kept until the tab closes.
- **Presentation view shows; the text explains.** No step sentences on the stage. Inside the stage: the given (equation or
  problem) large on top, the picture across the middle, the working or question under it.
- **Predictions check themselves:** the card turns green or red at once, with a one-line reason.
- **Worked examples:** working lines only, one click at a time; explanations behind "Show full explanation".
- **Practice:** questions + "Show the answer" only, skipped in presentation view; each Part cites its Hebden questions.

### One picture language for the whole unit
- **The table is the backbone.** A slim Standard Reduction Potentials table (Data Booklet values) appears whenever a
  prediction is made, with the two half-reactions in play lit: the reduction on the left side (teal, "reduced"), the
  oxidation read backwards on the right side (orange, "oxidized"), and the gap between them drawn as E°cell.
- **Cells look like the lab:** two beakers (`private/design-refs/beaker.jpg` style, no numbers), metal strips, a U-tube
  salt bridge with cotton plugs, a generic voltmeter or DC supply, wires. Electrons are lemon-yellow spheres with a minus
  sign, **in the wire only**; ions move in the solutions and the salt bridge.
- **Zoom on click:** any beaker opens a particle view of the electrode surface (particles drawn larger, numbers real).

---

## 4. The Guide in detail

### Part 1: Rediscover the Redox Table (Hebden V.1 to V.3; V.4 to V.6, balancing, dropped by the teacher 2026-12-14)
LIs and CCs from the plan (`DISCOVERY.md`).

1. **Why doesn't copper dissolve in HCl?** Two beakers: Cu in HCl (nothing), Cu in HNO₃ (red-brown gas, the solution goes
   green-blue). Prediction card first. Left as a question; answered in section 6.
2. **Redox, quickly.** Zn in CuSO₄ and Cu in AgNO₃ as particles (11H scenes): oxidation, reduction, half-reactions,
   electrons lost = electrons gained, oxidizing and reducing agents.
3. **Oxidation numbers, quickly.** The 11H rules and one worked example; Hebden's tip (more O attached: oxidized).
4. **From a spot plate to a table.** The 11H spot plate results (Ag⁺, Cu²⁺, Pb²⁺, Zn²⁺, Mg²⁺) stand in a column, then
   the column grows into the full Data Booklet table with its E° values. How it is built (like the acid table): oxidizing
   agents on the left, strongest at the top; reducing agents on the right, strongest at the bottom; reading a row
   backwards is an oxidation; some species sit on both sides (Cu⁺, Fe²⁺, Sn²⁺, H₂O₂).
5. **Will it react?** Pick any two species; the table lights where each one sits. Spontaneous only if the one to be
   reduced (left) is above the one to be oxidized (right); both on the same side, no reaction. H⁺ counts as a reactant
   ("acidic"). Prediction cards check themselves.
6. **Back to copper and acid.** H⁺ sits below Cu²⁺, so HCl can't oxidize Cu; NO₃⁻ with H⁺ sits above it, so HNO₃ can.
7. **Balancing half-reactions** (MAJOR OH⁻, acidic solution only). Worked steps; ΔON equals the electrons.
8. **Balancing redox equations with half-reactions.** Multiply to match the electrons, add, cancel. Disproportionation.
9. **Balancing with oxidation numbers** (Hebden V.6, the teacher's one extra). The same equation done both ways.
10. **Practice** (Hebden Q1 to Q13). Sections 7 to 9 (balancing) were built, then dropped: not needed for AP Chemistry (teacher, 2026-12-14).

### Part 2: Electrochemical Cells (Hebden V.8, V.9)
LIs and CCs from the plan.

1. **From one beaker to two.** Zn in Cu²⁺ in one beaker warms up: the electrons move straight across, and the energy is
   lost as heat. Pull the halves apart into two beakers with a wire and a voltmeter: nothing. Add the salt bridge: 1.10 V.
   Take it out: 0 V.
2. **The parts of a cell.** Click each part (electrode, solution, salt bridge, voltmeter, wire) to name its job. Prediction
   cards: which is the anode? Which way do the electrons go? Which way do K⁺ and NO₃⁻ go in the salt bridge?
3. **Inside each beaker.** Click a beaker to zoom: at the Zn surface, atoms leave as Zn²⁺ and their electrons stay in the
   metal; at the Cu surface, Cu²⁺ ions take electrons and become part of the metal. The Zn strip thins, the Cu strip
   thickens, the blue fades. K⁺ moves toward the cathode, NO₃⁻ toward the anode. The balanced half-reactions sit under
   each electrode the whole time (plan).
4. **The hydrogen half-cell and standard conditions.** Pt, 1 M H⁺, H₂ at 101.3 kPa, 25 °C: defined as 0.00 V. Every E° on
   the table is measured against it.
5. **Calculating E°cell.** E°cell = E°red − E°ox (or reverse the oxidation's sign and add). Never multiply E° by a
   coefficient (Hebden's Ag⁺ and Al example). Substitution, worked steps.
6. **Build a cell** (plan: students pick the cathode and anode). Any two metal half-cells from the table, plus the
   hydrogen half-cell. The balanced half-reactions under each electrode, E°cell worked out under them, the electrons and
   ions flowing. Set it up "backwards" and E°cell comes out negative: no reaction until we push it (sets up Part 3).
7. **What E° doesn't tell us.** Rate: Al and Ag⁺ should react but the oxide layer stops them (cleaning silver with foil
   and baking soda). Size: pulling an electrode partway out doesn't change the voltage (a bigger electrode only lasts
   longer).
8. **Cells run down.** As the cell runs, [Cu²⁺] falls and [Zn²⁺] rises, the two half-reactions move toward each other on
   the table, and the voltage drops to 0.00 V at equilibrium. A voltage-against-time graph draws as it runs. Why a
   flashlight dims. (Qualitative, as in Hebden; no Nernst calculation.)
9. **Galvanic vs electrolytic, a first look.** E°cell > 0: the reaction runs on its own and gives us energy (galvanic, or
   voltaic). E°cell < 0: we have to add energy (electrolytic). The ΔG and K side of this is in Part 4.
10. **Practice** (Hebden Q34 to Q46).

### Part 3: Electrolytic Cells (Hebden V.10, V.13)
LIs from the plan; CCs drafted (✎, `DISCOVERY.md`).

1. **Which reaction goes first?** Hebden V.10: list the species present; the highest reduction on the left and the lowest
   oxidation on the right are the ones that run. Spectator ions (Na⁺, K⁺, Ca²⁺, Mg²⁺, SO₄²⁻, Cl⁻).
2. **Pushing a reaction uphill.** The Zn | Cu cell from Part 2 with a DC supply in place of the voltmeter, run backwards:
   at least 1.10 V. Galvanic and electrolytic side by side: the same parts, electrons going the other way.
3. **Molten NaCl.** No water and no salt bridge. Na at the cathode, Cl₂ at the anode; E°cell −4.07 V, so at least 4.07 V.
4. **Aqueous KI** (plan). **Every possible half-reaction is written out** (K⁺ and H₂O could be reduced; I⁻ and H₂O could
   be oxidized), with the voltage needed for each pair drawn between them. **The two closest light up** (H₂O to H₂ and
   OH⁻ at the cathode, I⁻ to I₂ at the anode, at least 0.95 V). The cell shows what the lab shows: bubbles and
   phenolphthalein turning pink at the cathode, yellow-brown I₂ at the anode. Zoom on either electrode.
5. **The overpotential exception.** Aqueous NaCl: the ladder says O₂ at the anode, but we get Cl₂ (the bracket on the Data
   Booklet table). Same for Br⁻.
6. **Electroplating** (plan). A cell to plate a metal onto an object: the object is the cathode, the anode is the plating
   metal so the solution never runs out of its ions, cations to the cathode, anions to the anode. The ladder under it.
   (Example open: default copper onto a key.)
7. **Practice** (Hebden Q64 to Q76).

### Part 4: Redox Applied (Hebden V.11 to V.13; AP for ΔG°, K and Faraday)
LIs and CCs drafted (✎).

1. **ΔG in one idea.** ΔG < 0: the reaction is thermodynamically favoured (it runs on its own). ΔG > 0: it needs energy
   put in. Tied back to E°cell from Parts 2 and 3.
2. **The triangle** (the teacher's slide, redrawn). ΔG° = −nFE°cell; ΔG° = −RT ln K; E°cell = (0.0592 V ÷ n) log K. Click
   any corner to see the other two worked from it, for a cell picked from Part 2 (Zn | Cu: n = 2, E°cell = 1.10 V,
   ΔG° = −212 kJ, K = 1.5 × 10³⁷). F = 96 500 C/mol, as on the slide. Substitution, worked steps. One route for K
   throughout (the 0.0592 form), since the ln form gives 1.6 × 10³⁷ from rounding.
3. **How much metal plates out?** The teacher's flowchart as one unit analysis chain: current and time → coulombs →
   mol e⁻ → mol metal → grams (e.g. 2.00 A for 30.0 min plates 1.18 g Cu). A cathode on a balance gains mass as the
   current runs. Units struck as the last check. A gas version gives litres at STP.
4. **Corrosion.** Hebden's water drop: the iron oxidizes in the oxygen-poor centre, O₂ is reduced at the edge, Fe(OH)₂
   forms where they meet and leaves a rust ring. Iron touching copper rusts faster.
5. **Stopping corrosion.** Cover it (paint, tin plating); cathodic protection (a zinc block on a hull, galvanized iron, a
   magnesium post on a buried tank; a current from a generator); change the surroundings (remove O₂, raise the pH).
6. **Batteries and fuel cells.** Lead-acid (discharge and recharge, checking the acid's density), the alkaline cell, the
   H₂ / O₂ fuel cell, each with its anode and cathode reactions.
7. **Electrochemistry in industry, here in BC.** Electrorefining copper (anode sludge of Ag, Au and Pt), aluminum from
   alumina at Kitimat, the breathalyser (orange Cr₂O₇²⁻ to green Cr³⁺).
8. **Practice** (Hebden Q49 to Q63, Q77 to Q80, plus our own ΔG°, K and Faraday problems: Hebden has none).

---

## 5. Cell Builder (sandbox) outline
Stand-alone, open-ended, from Part 2's engine. Pick any two half-cells from the table (metals, the hydrogen half-cell, an
inert electrode for ion pairs); the cell sets itself up with the right anode and cathode, half-reactions, E°cell, ΔG° and
K, electrons and ions flowing; swap them and add a power supply to run it as an electrolytic cell. Zoom on either
beaker. Detail pass after the Guide.

---

## 6. Constraints
- Hebden Unit V sets content, terms, depth and order; Part 4's ΔG°, K and Faraday follow the teacher's slides (AP).
- **Numbers from the BC Data Booklet table** (transcribed into `docs/reference/chem12-data-booklet.md` as the first build
  task, from Hebden p. 336). Not AP table values.
- Our own problems and numbers, in Hebden's shape; Hebden question numbers cited; no Hebden text, figures or questions on
  the site.
- Unit analysis for every mole, mass and charge step (Faraday chain, moles of electrons); E°cell, ΔG° and K work as
  substitution.
- **No + or − on electrodes** (beyond scope in the AP framework; Hebden doesn't). A DC supply's terminals keep theirs.
- Particles drawn larger than real; every voltage, mass and constant real.
- Repo rules: teacher's voice, no personification, no eyebrow labels, no dot grids, no em dashes in student copy,
  glassware from `private/design-refs/` with no numbers on it, generic meters (no brands).
- Dev-only until the teacher says: noindex, no hub tile link, no sitemap entry.

## 7. Reuse
- Suite chrome and Guide layout: `assets/suite.css`, `suite-chrome.js`, `theme.js`, `canvas-ink.js`, `guide-inline.js`,
  `answer-keep.js`, `section-jump.js`, `chem-text.js`.
- Redox scenes and conventions: `chemistry-11h/stoichiometry/assets/st-guide-6.js`, `st-draw-6.js` (particles, electrons,
  half-reaction rows, spot plate); `StKit`.
- Worked steps and practice: `AbUI.stepper` / `SolUI.steps`, `SolUI.ua`, `StPractice` with `show: true`.
- Glassware and balance: `StDraw.beaker`, `StDraw.balance` (Part 4's plating mass).
- Kinetics' live graph (Part 2's voltage running down).

## 8. Taste pass (next, after approval)
A dev-only `taste-directions.html` (noindex, not linked) with 2 or 3 directions for the **new pictures only**, each in
light and dark: the galvanic cell (glass, salt bridge, meter, how electrons and ions move), the zoom into a beaker (an inset
lens vs the stage zooming in), and the possible-half-reactions ladder under the KI cell.

## 9. Success criteria
- A student can use the table to predict whether two species react, and write the balanced equation if they do.
- A student can label any galvanic cell (anode, cathode, electron flow, ion flow, mass changes) and calculate E°cell.
- A student can predict the products of an electrolysis, including water and the Cl⁻ / Br⁻ exception, and the minimum
  voltage.
- A student can move between E°cell, ΔG° and K, and find the mass plated from a current and a time.
- The teacher can run each Part in presentation view without needing the text on screen.

## 10. Out of scope
- Balancing in basic solution; redox titrations; ranking unknown metals from reaction grids (teacher, 2026-12-14).
- Nernst equation calculations; concentration cells; electrode signs (+ / −).
- Lithium-ion and other batteries past Hebden's list (unless the teacher asks).
