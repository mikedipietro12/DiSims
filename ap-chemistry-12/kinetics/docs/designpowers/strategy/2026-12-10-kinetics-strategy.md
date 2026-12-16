# Design Strategy: Kinetics (AP Chem 12, Unit 1)

**Date:** 2026-12-10
**Status:** Draft (the teacher said "move on" after the brief; principles open to change at the taste review)
**Brief:** `docs/designpowers/briefs/2026-12-10-kinetics.md` (approved 2026-12-10)

---

## Design Principles

### 1. A rate is a slope you can watch being drawn
**The principle:** Every rate in the unit is a change over time. Students should see the change happen and the graph
draw itself at the same moment, so "rate" always means "how steep".
**In practice:** Wherever a reaction runs on the stage, a graph beside it draws in step with it (the sensor bench, the
factor demos, the colorimeter run in Guide 2). Average rate is a secant between two points the student drags; an
instantaneous rate is a tangent at one point. The slope's value and units sit on the line itself (e.g. −0.0050 mol/L·s).
Rate stoichiometry turns one slope into another with the coefficients, in unit analysis.
**We will NOT:** Show a rate as a bare number with no graph or time behind it, snap a finished curve onto the axes, or
call a reaction "fast" without a slope or a time to back it up.

### 2. Every collision is counted, and most of them don't count
**The principle:** Collision theory is the spine of Guide 1. A reaction only happens when particles hit hard enough and
lined up well enough; each factor changes how many hits there are or how many succeed.
**In practice:** One particle engine runs Part 1.2 and the sandbox. Its readout always shows **collisions** and
**effective collisions** as separate counts, so a factor's effect is visible as a change in one or both. An effective
collision is marked by a flash and the product forming; an ineffective one bounces with no flash, and both are named in
the readout, not only coloured. Orientation and energy each get their own slow-motion close-up.
**We will NOT:** Let particles react on every contact, explain a factor without saying which count it changes, or draw
particles that seek each other out (no personification: particles *move*, *collide*, *bounce*; they don't *try*, *want*
or *find*).

### 3. Two diagrams, one energy axis
**The principle:** The PE diagram (how high the hill is) and the KE distribution (how many particles can get over it)
explain temperature and catalysts only when read together.
**In practice:** From Part 1.3 on, the KE curve is drawn on its side beside the PE diagram, sharing the energy axis, as
Hebden does. Ea is one line across both: on the PE side it is the top of the hill, on the KE side it is the threshold
with the particles past it shaded and counted (as a %). Raising the temperature changes only the KE side; adding a
catalyst lowers the hill and moves the line down on both. The shaded area is real (computed from the distribution), so
the 10 °C rule of thumb can be checked by eye.
**We will NOT:** Show a catalyst changing ΔH or the temperature changing the PE diagram, draw a KE curve whose area
changes with temperature, or label Ea as a distance from the bottom of the graph instead of from the reactants.

### 4. Particles big, numbers real
**The principle:** The plan asks for pictures that look real, with molecules scaled up to read and numbers exact.
**In practice:** Particle views are a zoomed window, with molecules several times larger than their spacing would
allow, labelled "particles drawn larger" once per Part. Speeds follow √T, so a 10 °C change looks small, as it should.
Every number on the stage (rates, masses, pH, absorbance, k, half-life) comes from a stated model with consistent units.
Demo curves (sensor graphs, factor runs) are made from real rate laws with plausible constants, not drawn by hand.
**We will NOT:** Show a picture that contradicts the numbers (a "doubled" rate that visibly triples, a cold run that
looks as busy as a hot one), or invent constants without noting them in the build doc.

### 5. Predict first, and the check comes with a reason
**The principle:** Students commit before the stage shows them. Every prediction checks itself and explains (plan ask).
**In practice:** Each factor opens with "which is faster?"; each graph question (reactant or product? rate graph or not?)
is a choice card that turns green or red at once with one line of reason. The 1.1b drawing is the one open prediction:
the student draws, then the true shape draws over theirs. Nothing is saved, scored or gated.
**We will NOT:** Run the demo before the student picks, mark wrong without a reason, keep a score, or block a section.

### 6. The teacher talks, the stage shows
**The principle:** The Guides are presented live (standing preference: show, don't explain, in presentation view).
**In practice:** The stage carries the demo, the particles, the graph and the working lines, never paragraphs. Each Part's
discussion slides (1.1's four questions, 1.1b's four data sets) are clean single pictures meant to talk over.
Explanations sit in the section text and behind "Show full explanation". Back / Next step buttons stay at the bottom right
of the stage. Copy is in the teacher's voice (`docs/VOICE.md`).
**We will NOT:** Fill the stage with sentences, show every step of a mechanism at once, or move the step buttons between
sections.

### 7. Readable without colour, usable without a mouse
**The principle:** Colour helps, but every reactant, product, verdict and threshold is also named.
**In practice:** Particles carry formulas; "effective" and "ineffective" are words in the readout; Ea and ΔH are labelled
arrows; sensor graphs have titled axes with units. Every slider, drag point and drawing has a keyboard path (arrow keys
move the drag points; the 1.1b drawing has a "draw for me" option for students who can't draw). Live values go to a
polite live region. Reduced motion gives still frames and step buttons.
**We will NOT:** Make drag or freehand drawing the only way to do anything, or use colour alone for "reacted".

---

## Family Position

| Reference | Role | Our differentiation |
|---|---|---|
| Acids and Bases, Solubility Guides | Guide pattern: Parts with Before we begin, worked steps, unit analysis, choice cards, practice with "Show the answer" | Same behaviour and chrome. New: graphs that draw alongside the reaction, a particle collision engine, PE and KE diagrams on a shared axis |
| Gas Chemistry Guide (`chemistry-11h/gases/`) | Particle boxes with T and pressure; the small Maxwell–Boltzmann port | Its particle and KE pieces are the starting point for 1.2 and 1.3; we add effective collisions and the Ea threshold |
| Old `collision-theory.html` | Reaction scene (CaCO₃ blocks, acid, bubbles), surface area, nature; Water and Salt scenes | Mechanics carried into the sandbox and 1.2, in the suite look; adds orientation and energy close-ups and separate collision counts |
| Old `maxwell-boltzmann.html`, `beers-law.html`, `rate-laws/` | Working mechanics: T slider with Ea line, cuvette beam, trial selection, straighten the curve | Folded into the Guides; old fonts, eyebrow labels, AP codes and the forward-lock dropped |
| Stoichiometry Unit 4 drawings (`st-draw*.js`) | Beaker, balance, flask, dropper bottles | Reused on the sensor bench and the factor demos |
| PhET "Reactions & Rates" (general reference) | Collision sandbox with PE diagram | We tie the sandbox to the Guide's factor demos, Hebden's terms and the KE curve beside the PE diagram |

---

## Experience Map

| Lesson | Guide Part | Stage moments | Then | Emotional state |
|---|---|---|---|---|
| 1.1 | **Reactions and Rates** | A fast and a slow reaction side by side; the [H₂] curve; drawing the other side, then the reveal; secant and tangent on one curve; the four data sets; the sensor bench (seven reactions, seven graphs) | Hebden Q1 to Q9, Q17 to Q19 | "Fast and slow, I know that" (confident) → "the rate changes while it runs?" (surprise) → "every sensor gives a slope" (aha) |
| 1.2 | **Collision Theory and Factors** | Six factor demos, each macro beside micro with collision counts; orientation close-up; gentle vs hard hit | Q10 to Q16, Q20 to Q22; sandbox | "Heat makes it faster" (known) → "only some hits count" (aha) → "every factor is about the hits" (in control) |
| 1.3 | **Energy Diagrams** | Exo / endo diagrams; the KE curve with a T slider and the Ea line; particles climbing the hill and rolling back; KE on its side beside PE | Q23 to Q45 | "Hills again" (familiar) → "why does 10 °C double it?" (friction, then the shaded area) → "the hill and the crowd" (aha) |
| 1.4 | **Reaction Mechanisms** | Steps sliding together and cancelling; intermediates made then used; the bottleneck; humps per step; a catalyst path; real-life cases; the iodide practice | Q46 to Q63 | "Why not in one go?" (curious) → "it cancels" (satisfying) → "catalyst in, catalyst out" (aha) |
| 1.5 | **Rate Labs** | Folder archive (placeholder) | The rate lab | "What did other students do?" |
| 2.1 to 2.4 | **Rate Laws** (outline) | k and its units; trial selection; the Beer's law cuvette feeding the colorimeter run; straighten the curve; half-life | Detail pass later | "Hidden exponent" (provoked) → "pick the right two trials" (method) → "the straight one names the order" (aha) |

**Entry:** AP 12 hub → Unit 1 hub → the Guide for this lesson (wiring later, when the teacher says).
**Likely friction (Guide 1):** rate units and signs (a reactant's slope is negative); average vs instantaneous rate;
pressure as concentration; "nature of reactants" vs phase; why temperature matters more than collision count; Ea from the
reactants, not the bottom of the graph; activated complex vs intermediate; catalyst vs intermediate. Each gets its own
section, card or worked line.
**Exit:** each Part ends with "Practice in Hebden"; Guide 1 ends at the rate lab; the sandbox is linked from 1.2.

---

## Success Metrics

- Students give a rate with units and the right sign, and turn one species' rate into another's with the coefficients.
- Students find an average rate between two points and an instantaneous rate from a tangent.
- Students explain each factor by which count it changes (collisions per second, or the fraction that are effective).
- Students say the temperature effect comes mainly from more particles past Ea, not more collisions.
- Students read Ea forward, Ea reverse and ΔH off a PE diagram and show a catalyst on both diagrams.
- Students add mechanism steps and name the intermediates, the catalyst and the rate-determining step.
- **Accessibility:** every task works by keyboard; every verdict and readout is available as text.
- **Teacher:** each Part runs as one lesson in presentation view with no scrolling or setup.

---

## Constraints and Trade-offs

| Trade-off | Choice | Why |
|---|---|---|
| Real collision counts vs something visible | Particle window scaled and slowed; counts shown as relative ("×2.0 the collisions") alongside real-unit rates | Real gases collide about 10⁹ to 10¹⁰ times a second per molecule |
| Realistic temperature effect vs a visible one | Speeds follow √T (small change); the KE curve's shaded area carries the big change | That contrast is the lesson (Hebden I.7, note 2) |
| 2D vs 3D particles | Decided at the taste pass | The old collision page was three.js; the Guides are 2D canvas |
| One reaction for every sensor vs one each | One small reaction per sensor (teacher) | Each sensor needs a property that changes |
| Hebden's depth vs AP rate laws | Guide 1 Hebden; Guide 2 AP Unit 5 | Teacher's call; Hebden has no rate laws |
