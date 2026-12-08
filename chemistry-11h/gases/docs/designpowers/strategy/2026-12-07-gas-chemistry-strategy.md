# Design Strategy: Gas Chemistry (Chemistry 11H, Unit 5)

**Date:** 2026-12-07
**Status:** Draft, for the teacher's review
**Brief:** `docs/designpowers/briefs/2026-12-07-gas-chemistry.md` (approved 2026-12-07)

---

## Design Principles

### 1. Four variables, always on show
**The principle:** A gas is described by P, V, T and n. Every gas scene in the unit shows all four, every time, so
students never lose track of what is changing.
**In practice:** One **variables panel** under every gas container, in the same order (P, V, T, n), with a live value
and unit on each. Each variable is in one of three states, shown by an icon **and** a word: **constant** (a lock),
**you change** (the control, the independent variable), **changes** (the dependent variable, highlighted as it moves).
Each tile carries a small gauge whose needle follows its value (taste pick); a locked dial is grey and still. The same
panel runs from Part 2's experiments through the gas laws, the worked examples and KMT.
**We will NOT:** Show a gas without its four values, change a "locked" value even slightly, or tell the three states
apart by colour alone.

### 2. One equation, locks decide the law
**The principle:** Every law is PV = nRT with some variables locked. For two situations, the two equations are stacked
and the locked variables cancel (plan).
**In practice:** Boyle's, Charles's, Gay-Lussac's and Avogadro's laws each appear first as an experiment with two
locks, then as PV = nRT with the same two terms struck through. Every two-situation Example starts from
P₁V₁ = n₁RT₁ stacked over P₂V₂ = n₂RT₂: R is struck first, then each variable the problem says stays the same, and
what is left is rearranged and substituted with units. The locks on the stage and the strikes in the equation match.
**We will NOT:** Hand students a separate formula per law to memorise, skip the stacking step in an Example, or
strike a variable the problem does not hold constant.

### 3. Particles make the numbers
**The principle:** Every reading on a gauge has a particle reason: pressure is hits on the wall, temperature is how
fast the particles move, volume is the room they have, n is how many there are.
**In practice:** Particle speed follows √T (and 1/√M for different gases), so a hotter gas visibly moves faster;
particle count follows n; wall hits flash on the container wall, and the gauge follows from P = nRT ÷ V. Sizes are
exaggerated; numbers are exact (R = 0.08206, K = °C + 273, 1 atm = 101.3 kPa = 760 mmHg). Gases wear real atom
colours (N blue, O red, C slate, He mint, Ar sky blue) with their formula on the panel and legend. **Single spheres
while a gas is treated as ideal**; molecule shapes only once it is not (Part 6's real-gas extension, Part 7's O₂ and
H₂O over water, Part 8's deviations). No speed trails (taste picks).
**We will NOT:** Show a gauge moving with no change in the particles, let a picture disagree with its numbers (a
hotter gas moving slower, a bigger n with the same particle count), or draw particles as touching in a gas.

### 4. Predict, run, name
**The principle:** The plan wants Part 2 student-led. Every experiment follows the same three beats.
**In practice:** **Predict** (a self-checking card: "What will happen to the pressure?"), **run** (the student moves
the one control; a data table fills with each reading), **name** (cards: which is independent, which is dependent,
which are constant; direct or inverse). Part 3 adds **guess the graph** (shape and axes) before the points are
plotted. Cards turn green or red at once with a one-line reason. Nothing scored, saved past the tab, or gated.
**We will NOT:** Reveal the result before the prediction, plot the graph before the guess, or mark wrong without a
reason.

### 5. The teacher shows in class; students practise on their own sections
**The principle:** As in Unit 4: presentation view is pictures and animation; practice is separate.
**In practice:** One Guide, eight Parts, one Before we begin at the top. In presentation view the stage is the
biggest thing: the container, the panel, a graph, or the stacked equation, never step sentences. Examples (stepped)
then Your turn (Check, then Show the answer) in practice sections, skipped in presentation view. The plan's five
problems are the Your turn set for Part 4. Copy in the teacher's voice (`docs/VOICE.md`).
**We will NOT:** Put paragraphs on the stage, show practice in presentation view, or show all steps at once.

### 6. Readable without colour, usable without a mouse
**The principle:** Colour helps; words carry the meaning.
**In practice:** Every control is a real button or slider with arrow-key steps; the variables panel and gauges are
text first (values announced to a polite live region); gases carry their formula; verdicts say "directly
proportional" or "inversely proportional" in words; graphs have labelled axes with units and a text summary.
Animations settle at once on a tap or the next step; reduced motion slows the particles and keeps the numbers.
**We will NOT:** Use colour alone for a gas, a lock or a verdict, or make dragging the only way to change a variable.

---

## Family Position

| Reference | Role | Our differentiation |
|---|---|---|
| Stoichiometry Guides (Unit 4) | **The look** (Acids and Bases look, Illustrated objects), `st-kit.js` practice, unit analysis, the bridge | Same look and kit; the bridge gains a gas ramp (22.4 L/mol or PV = nRT) |
| Equilibrium intro (`equilibrium/guide.html`) | One long Guide, one Before we begin for every Part | Eight Parts; Parts 2 to 4 share one block |
| IMF Heat (`imf/heat.html`) | Sealed sample with temperature and pressure | Part 1's states of matter; the gas containers get the variables panel and locks |
| Grade 12 Maxwell-Boltzmann (`kinetics/maxwell-boltzmann.html`) | A distribution graph | Speed on the x-axis (not energy), several gases at once |
| 11H hub card (Unit 5) | The cylinder animation | The Guide's containers are its full-size version |
| PhET "Gas Properties" (general reference) | Hold-constant controls on a box of particles | Our locks are tied to the stacked PV = nRT; every reading is a real value in atm, L, K, mol |

---

## Experience Map

One Guide; each Part is one lesson, presented by the teacher and reread at home.

| Lesson | Part | Stage moments | Then | Emotional state |
|---|---|---|---|---|
| 1 | **States of Matter recall** | Ice, water, steam side by side, particles moving; the measuring tools for each state; the gas gets all four variables; a wall hit by particles; a barometer | Practice: pressure units, °C ↔ K | "I know this" (confident) → "a gas has no volume of its own?" (surprise) → "four things to measure" (ready) |
| 2 | **Gas Variables** | Rigid cylinder: pump in gas, heat it. Piston: add gas, heat, lower the outside pressure. Locks on the panel, a table filling | Summary: direct vs inverse | "I'll change this one" (in control) → "the locked ones never move" (aha) → "two go up together, or one up one down" (pattern) |
| 3 | **The Gas Laws** | Boyle's, Charles's, Gay-Lussac's, Avogadro's; guess the graph, then points plot; the line runs back to 0 K; the four become PV = nRT | | "I can guess the shape" (pride) → "it's all one equation" (aha) |
| 4 | **Using the Gas Laws** | STP and finding R; two PV = nRT stacked, R and the locked variables struck; a sealed bag swelling at altitude | Your turn: the plan's five problems | "Which ones cancel?" (friction) → "strike what doesn't change" (in control) |
| 5 | **Gas Stoichiometry** | The Unit 4 bridge with a gas ramp; an airbag filling; propane burning | Your turn of each shape | "It's the bridge again" (familiar) |
| 6 | **Partial Pressures** | Gases added to one box, each with its own bar; the sum fills in; IMFs switched on and the measured pressure falls short | Your turn: a couple of problems | "Each gas pushes on its own" (aha) → "real gases pull on each other" (extension) |
| 7 | **Collecting Gas over Water** | H₂O₂ on MnO₂ bubbling O₂ into an upturned tube; the tube holds O₂ and water vapour; warmer water, more vapour | Your turn; sources of error | "I did this in the lab" (link) → "subtract the water vapour" (aha) |
| 8 | **KMT of Gases** | Four statements animated; speed curves for one gas at two temperatures and for several gases; u_rms compared; back to Part 2 in KMT words; real gases at high pressure and low temperature | | "Why the laws work" (closure) → "ideal is a model, and models have limits" (evaluating) |

**Entry:** 11H hub → Unit 5 hub → the Guide (wiring later, when the teacher says).
**Likely friction:** forgetting kelvin; kPa left in PV = nRT with R in atm; striking a variable that does change;
inverse vs direct; mL vs L; subtracting vapour pressure. Each gets its own card or worked line.

---

## Success Metrics

- Students name the locked, independent and dependent variables for each of Experiments A to E.
- Students sketch the right graph shape and axes for each of the four laws before it is plotted.
- Students stack two PV = nRT equations and strike only what stays the same.
- Students convert to atm, L and K before substituting, every time.
- Students subtract the water vapour pressure and add partial pressures correctly.
- Students explain the speed curves (temperature, molar mass) in KMT words.
- **Accessibility:** every experiment works by keyboard; every reading and verdict is available as text.
- **Teacher:** each Part runs as one lesson in presentation view with no scrolling or setup.

---

## Constraints and Trade-offs

| Trade-off | Choice | Why |
|---|---|---|
| Real particle counts and speeds vs a visible picture | 10 to 40 particles per container, speeds scaled (√T, 1/√M kept), sizes exaggerated; numbers exact | Plan: exaggerate proportions, numbers accurate |
| One long Guide vs page weight | One page, sections built when they scroll near (the Guide controller already does this) | Teacher: one Guide like the Equilibrium intro |
| Student-led vs presentable | Each experiment's control is on the stage for students; in presentation view Next step runs it for the class | Both uses in one section |
| Stacked equations vs space on the stage | The stacked fraction is its own stage view in each Example, then the substitution below it | Plan's key ask; must read from the back row |
| Non-ideal gases in Parts 6 and 8 | Pictures only (IMFs and molecule volume), no equation | Decided at discovery |
| u_rms | The equation and ratio comparisons, no calculations | Decided at discovery |
| The class lab vs the simulation | The sim uses H₂O₂ → O₂, not the lab's reaction | Teacher: the lab stays the students' own |
