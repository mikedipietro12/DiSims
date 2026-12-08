# Design Brief: Gas Chemistry (Chemistry 11H, Unit 5)

**Date:** 2026-12-07
**Status:** **Approved 2026-12-07** (answers to §9 below)
**Approach:** One long Guide, like the Equilibrium intro: one "Before we begin" at the top, then eight Parts (one per
plan lesson) in one run of sections. Every simulation lives inside the Guide; no extra rooms.
**Page:** `chemistry-11h/gases/guide.html` (dev only until the teacher says to wire it up). Unit hub
`chemistry-11h/gases/index.html` and the 11H hub's Unit 5 card ("Gas Chemistry", currently Coming soon) later.
**Sources:** the teacher's "Gas Laws Plan" PDF (content, depth, order) · the linked worksheet "25 Gas Variables-S.pdf"
(Part 2, **not yet received**) · the class constants (below) · Data Booklet atomic masses (one decimal) · standard water
vapour pressures (to transcribe into `docs/reference/`) · `DISCOVERY.md` (decisions, answers to the plan's problems).

---

## 1. Problem statement

Students know the states of matter, KMT in outline, IMFs (Unit 3) and the mole as a tool (Unit 4). Gases are the first
place where they see **four variables tied together** (P, V, T, n) and have to decide, in every problem, which ones
stay the same and which ones move.

- **Four variables, one picture.** Pressure is particles hitting the walls; temperature is how fast they move; volume
  is the room they have; n is how many there are. Change one and at least one other has to change.
- **Locked and free.** In any experiment some variables are held constant. Seeing which are locked is the whole
  game: it decides the law (Boyle's, Charles's, Avogadro's) and which terms cancel.
- **One equation, PV = nRT.** Every law in the unit is PV = nRT with some variables locked. For two situations, write
  PV = nRT twice, one over the other, and cancel R and everything that did not change (the plan's key ask).
- **Mixtures and real gases.** Each gas in a mixture pushes on the walls as if it were alone (partial pressures);
  water vapour is one of those gases when we collect over water. Real gases fall short of ideal when the particles
  are crowded or slow enough for IMFs to matter.

The Guide is the teacher's lessons in presentation view (showing, not explaining) and the students' notes and practice
afterwards. The unit "really focuses on subbing in": every worked example is **equation → cancel → rearrange →
substitute with units → answer**, one step at a time.

---

## 2. Users

**Primary:** Chemistry 11 Honours students after Unit 4. They can convert grams ↔ moles in unit analysis and run the
stoichiometry bridge.

**Secondary:** the teacher, presenting one Part per lesson on a projector.

**Context of use:** in class through presentation view; at home on a laptop or tablet for notes and the Your turn
practice; checked at 390 px like every Guide.

**Ability spectrum** (same commitments as the other suites): every control and every experiment works by keyboard;
live readouts (P, V, T, n) are announced as text; nothing is told apart by colour alone (each gas carries its formula,
locked variables show a lock and the word "constant"); worked steps reveal one line at a time; animation is lively
and settles at once on a tap or the next step.

---

## 3. Constants and calculations (teacher, 2026-12-07)

| | Value |
|---|---|
| Gas constant | **R = 0.08206 L·atm/(mol·K)** |
| Pressure | atm, kPa, mmHg: **1 atm = 101.3 kPa = 760 mmHg** |
| Temperature | **K = °C + 273** |
| STP | **0 °C (273 K) and 1 atm** |
| Molar volume at STP | **22.4 L/mol** (a shortcut in gas stoichiometry) |
| Water vapour | standard table, 15 to 30 °C, transcribed into `docs/reference/` |

- **Gas law steps are substitutions** (exempt from the unit analysis layout, AGENTS.md): equation, cancel, rearrange,
  substitute **with units**, answer. Units that cancel in the substitution are struck through as the last step.
- **Two-situation problems keep their own units** (teacher, 2026-12-07): the pressures (and volumes) cancel, so kPa
  stays kPa and mL stays mL; only temperature must be in kelvin. Converting to atm is needed only for PV = nRT with R.
- **Conversions are unit analysis** (`SolUI.ua`): kPa → atm, mmHg → atm, mL → L, grams ↔ moles, and the 22.4 L/mol
  ramp. °C → K is written as an addition (K = °C + 273), not a fraction.
- **The stacked equations** (plan): for two situations, P₁V₁ = n₁RT₁ written over P₂V₂ = n₂RT₂ as one fraction; R
  is crossed out first, then each variable the problem says stays the same; what is left is the law for that problem.
  Shown on every two-situation Example.
- Significant figures follow the given data. No u_rms calculations, no van der Waals (decided).

---

## 4. Structure

### Before we begin (full page width, top of the Guide)
Learning intentions beside curricular competencies, one block per Part, Equilibrium intro layout. Parts 2, 3 and 4
share one LI and the same two CCs in the plan, so they share one block ("Parts 2 to 4") instead of repeating it.
Competencies with their names spelled out (Communicating, Applying and innovating, Evaluating, Processing and analyzing
data and information, Planning and conducting). Drafts from `DISCOVERY.md` for Parts 5 and 8, marked for review.

### Every Part works the same way (as in Unit 4)
- Sections scroll beside a sticky stage; presentation view steps through them; dark mode; narrow screens alternate
  text and stage (`guide-inline.js`); answers kept until the tab closes (`answer-keep.js`).
- **Presentation view shows; the text explains.** No step sentences on the stage.
- **Predictions check themselves:** cards turn green or red at once with a one-line reason. Nothing saved or scored.
- **Experiments are student-led:** the independent variable is a control the student moves; locked variables carry a
  lock and the word "constant"; the dependent variable is a live readout. A prediction card comes before each run.
- **Worked examples:** an animation of the situation, then the working one step at a time.
- **Practice** in its own sections (Example / Your turn, ICE Tables layout), skipped in presentation view.

---

## 5. The Parts

### Part 1: States of Matter recall
LIs: review KMT, IMF and how to picture particles; think about the experimental variables of each state. CC:
Communicating (formulate models).

1. **Three states of one substance.** Water as ice, liquid and steam in three sealed containers, a particle window on
   each (IMF's heat engine as the starting point): vibrating in place, sliding past, flying apart. IMFs named as what
   holds the particles close (Unit 3 link).
2. **What can we measure?** Solid first, then liquid, then gas, each with its measuring tools on the bench (balance,
   ruler or overflow, graduated cylinder, thermometer, pressure gauge). The variables light up as the steps go; the
   gas gets **all four**: P, V, T, n. Cards: "Does a gas have its own volume?" and similar.
3. **Measuring pressure and temperature.** Pressure as particles hitting a wall (a close view of one wall, hits
   counted); a barometer for atm, kPa and mmHg; kelvin from absolute zero. Conversions as unit analysis.
4. **Practice:** pressure conversions (atm, kPa, mmHg) and °C ↔ K.

### Part 2: Gas Variables (follows the worksheet)
LI: uncover the relationships between the variables we use to experiment with gases, and some practical uses. CCs:
Applying and innovating; Evaluating (validity and limits of a model).

- **Model 1: a rigid container** (a steel cylinder with a pressure gauge and a thermometer; volume locked).
  - **Experiment A: adding more gas.** Pump in gas: n ↑, P ↑ (V, T locked).
  - **Experiment B: heating the gas.** T ↑, P ↑ (V, n locked).
- **Model 2: a flexible container** (a cylinder with a free piston; outside pressure on the piston).
  - **Experiment C: adding more gas.** n ↑, V ↑ (P, T locked).
  - **Experiment D: heating the gas.** T ↑, V ↑ (P, n locked).
  - **Experiment E: lowering the outside pressure.** P ↓, V ↑ (T, n locked).
- Each experiment: predict (card) → run (student moves the control, a data table fills) → name the independent,
  dependent and locked variables (card).
- **Summary: directly or inversely proportional?** All five results side by side; sort them into "both go up" and "one
  up, one down".
- **Where the model breaks** (Evaluating): a real balloon is not perfectly flexible; a real tank can burst; cooling
  far enough turns a gas into a liquid.
- **To match to the worksheet once it arrives:** its wording of the models, any data tables or questions it asks
  (rewritten as our own, not copied).

### Part 3: The Gas Laws
Same LI and CCs as Part 2.

Four laws, each one of Part 2's experiments with a name:

1. **Boyle's law** (P and V, T and n locked): a syringe with its tip sealed; push in, the gauge climbs.
2. **Charles's law** (V and T, P and n locked): the piston rises as the gas warms; the line runs back to 0 K
   (−273 °C) when extended.
3. **Gay-Lussac's law** (P and T, V and n locked): Experiment B's rigid cylinder again, now named (teacher,
   2026-12-07).
4. **Avogadro's law** (V and n, P and T locked).
5. **Guess the graph** for each law before it is drawn: pick the shape (straight up, curve down, flat) and the axes,
   then the sim plots the points (plan ask).
6. **Putting them together:** V ∝ 1/P, V ∝ T, V ∝ n (P ∝ T follows from the first two) → V ∝ nT/P → **PV = nRT**, with R as the constant that makes it
   an equals sign.

### Part 4: Using the Gas Laws
Same LI and CCs as Part 2.

1. **STP**, and **finding R**: 1 mol at STP takes up 22.4 L, so R = PV ÷ nT = 0.0821 L·atm/(mol·K).
2. **Two situations, two equations:** the stacked PV = nRT, cancelling. Worked on the stage with an animation of the
   situation (a sealed bag swelling as it climbs to a lower pressure).
3. **Examples / Your turn, one per shape:** Boyle's · Charles's · combined (to STP) · molar mass from PV = nRT ·
   molar mass then number of atoms. **The plan's five problems are the Your turn set** (students do them, then the
   class takes them up with Show the answer); the Examples are our own of the same shapes. Typos fixed.

### Part 5: Gas Stoichiometry
LI (draft): use the ideal gas law with mole ratios to predict the volume of a gas made or used in a reaction. CC:
Applying and innovating.

- **The Unit 4 bridge with a gas ramp:** litres of gas ↔ moles by **22.4 L/mol at STP** (unit analysis) or by
  **PV = nRT** at any other conditions (substitution), then the mole ratio as before.
- **Two problems of our own** (plan): the volume of N₂ an airbag fills from 65.0 g of NaN₃ (2 NaN₃ → 2 Na + 3 N₂) at
  25 °C and 1.00 atm (36.7 L, PV = nRT); the volume of CO₂ at STP from burning 10.0 g of propane (15.3 L, 22.4 L/mol).
  Plus Your turn of each shape. No Mg + HCl here: that is the class lab (Part 7).

### Part 6: Partial Pressures
LI: see how mixtures of gases affect the total pressure. CC: Processing and analyzing (cause and effect in a mixture).

1. **Adding gases to one container:** students add N₂, O₂, Ar, CO₂ one at a time; each gets a bar on the gauge, and
   **P_total = P_A + P_B + …** fills in live (plan ask).
2. **Partial pressure and mole ratio:** P_A = (n_A ÷ n_total) × P_total, shown with the particle counts (air as the
   example).
3. **Extension: real gases in the mix.** Switch on IMFs (a polar gas such as NH₃ or H₂O vapour): particles pulled back
   from the wall hit it more softly, so the measured pressure falls below the ideal sum. Pictures, no equation.
4. **Your turn:** a couple of partial pressure problems of our own (plan ask).

### Part 7: Collecting Gas over Water
LI: consider how collecting gas over water changes the result of finding the volume of a gas. CC: Planning and
conducting.

- **The class does its own lab in class**, so the simulation uses a **different reaction** (teacher, 2026-12-07):
  hydrogen peroxide breaking down over a manganese(IV) oxide catalyst, 2 H₂O₂ → 2 H₂O + O₂, with O₂ bubbling into an
  upturned tube of water; the water levels matched so the gas is at room pressure. Same ideas as the lab, without
  giving away the lab's own numbers.
- **The gas in the tube is two gases:** P_room = P_O₂ + P_H₂O. A temperature control: as the water warms, its vapour
  takes a bigger share and the O₂ less (plan ask: partial pressures and temperature). The vapour pressure from
  the table shows beside the apparatus.
- **Worked example and Your turn:** the moles of O₂ from the simulation's readings, subtracting the vapour pressure first;
  sources of error (levels not matched, vapour not subtracted, bubbles on the tube).

### Part 8: Kinetic Molecular Theory of Gases
LI (draft): use KMT to explain the gas laws and why real gases are not ideal. CCs (drafts): Communicating; Evaluating.

1. **The four statements**, our own wording, each with its own animation (tiny particles far apart; constant random
   motion, elastic collisions; no attractions or repulsions; average kinetic energy ∝ kelvin temperature,
   KE = ½mv²).
2. **One gas, two temperatures:** number of molecules vs molecule speed; the curve flattens and shifts right as T
   rises (plan ask).
3. **Different gases, one temperature:** He, N₂, O₂, CO₂ on one graph; the lighter the gas, the faster and wider.
4. **u_rms = √(3RT/M)**, shown and compared, no calculations: 4 × the kelvin temperature doubles the speed; a gas 4 ×
   heavier moves at half the speed.
5. **KMT explains the laws:** back to Part 2's experiments, each one in KMT words.
6. **Deviations from ideal behaviour** (its own section, plan ask): high pressure (the particles' own volume
   matters), low temperature (IMFs matter, the gas condenses). Which gases come closest to ideal.

---

## 6. Constraints

**Curriculum:** content, depth and order from the plan (grade 11, no textbook check). Practice problems our own, same
shapes; the plan's problems as written, typos fixed. Free navigation, no gates, no scores, nothing saved past the tab.

**Numbers:** the constants in §3; Data Booklet atomic masses; standard vapour pressures. Every number on the stage
agrees with the working.

**Technical:** static on GitHub Pages; shared chrome (`assets/suite.css`, `suite-chrome.js`, `guide-inline.js`,
`answer-keep.js`, `chem-text.js`); full head on every page; dev only (noindex, unlinked, not in the sitemap) until the
teacher says to wire it up; checks through `.claude/scripts/run-page.sh` (self-test, screenshots light / dark /
presentation / tablet portrait / 390 px).

**Visual:** AGENTS.md fonts and colours; glassware after `private/design-refs/`, no numbers on glassware; no dot
grids, no eyebrow labels, no em dashes in student copy, no personified particles, spheres not balls.

---

## 7. Reuse

- **Unit 4 kit:** `st-kit.js` (stage helpers, unit analysis pieces, practice with Example / Your turn and Show the
  answer, sig fig notes), `st.css`, `StDraw` beaker and balance, `StDraw.bridge` (gains a gas ramp), and the Acids and
  Bases controller underneath (`ab-guide.js`, `ab-ui.js`, `ab-draw.js` for spheres and palette).
- **IMF:** `heat-engine.js` (sealed sample, temperature and pressure readouts) for Part 1 and as a starting point for
  the gas containers.
- **Grade 12 Kinetics:** `maxwell-boltzmann.html` drawing as a starting point for Part 8's speed graphs (new axis:
  speed, several gases).
- **Equilibrium intro:** the one-Guide layout and the combined Before we begin.
- **11H hub card:** the cylinder animation sets the look for "gas in a container".

Shared code is loaded unchanged or copied; any change to a shared file is checked on every page that uses it.

---

## 8. Success criteria (for the suite)

- A student can name the four gas variables, measure them, and convert pressure units and °C ↔ K.
- A student can say, for any experiment, which variables are locked, which is independent and which is dependent,
  and whether the relationship is direct or inverse.
- A student can sketch the graph for Boyle's, Charles's and Avogadro's laws and build PV = nRT from them.
- A student can stack two PV = nRT equations, cancel what stays the same, and solve a two-situation problem.
- A student can find a molar mass from PV = nRT and the volume of a gas made in a reaction.
- A student can add partial pressures, link them to mole fractions, and correct a gas collected over water.
- A student can explain the gas laws and the speed graphs with KMT, and say when a real gas is not ideal.
- The teacher can run each Part as one lesson in presentation view, mostly showing.

---

## 9. Answered at this brief (teacher, 2026-12-07)

1. **The plan's five problems** are the Your turn set (students first, then taken up with Show the answer); the
   Examples are our own of the same shapes.
2. **Gay-Lussac's law** is named, as the fourth law in Part 3.
3. **Collecting gas over water:** the class does its lab in class; the simulation uses a different reaction
   (H₂O₂ over MnO₂ → O₂). Part 5's problems avoid Mg + HCl for the same reason.
4. **Look:** the Unit 4 look (Acids and Bases look, Illustrated objects), with a **taste pass** for the new scenes.

---

## 10. Out of scope

u_rms calculations, the van der Waals equation (decided); Graham's law and effusion, real-gas corrections in calculations, thermochemistry (Unit 6), scores or saved answers.
