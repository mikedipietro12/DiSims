# VOICE.md — how student-facing copy should sound

Read this before writing or editing any text a student will read (Guide sections, briefings, hints,
captions, cards). It is built from the teacher's own rewrites. AGENTS.md "Student-facing copy" rules
still apply on top of this.

**Grade 12 copy uses Hebden's terms.** For anything in `ap-chemistry-12/`, take definitions, terminology and
notation from the Hebden Chemistry 12 textbook (`private/HEBDEN/`, see AGENTS.md "Grade 12 content: follow
Hebden"). The wording stays in the teacher's voice below. Don't copy Hebden's sentences.

## Rules (confirmed)

A pattern moves here once it shows up in more than one edit and the teacher agrees.

1. **Teacher's "we"** (confirmed 2026-11-19). Talk as the class: "we learned", "we will review", "we write it",
   "one way we use Ksp". Not "you met these" or "you will see". Instructions to students can still say what to
   click ("Click the “Next step” button").

## Patterns seen so far (not yet rules)

2. **Ties to last year in plain words.** "Last year, we learned about..." rather than naming the course
   ("Chemistry 11").
3. **Says why the section matters.** An opening line names what we're doing and why: "...as they will be
   important tools moving forward."
4. **Labelled lines, not paragraphs.** Key ideas as a bold label and a colon, one idea per line:
   **Concentration:**, **Dilution:**, **Recall:**, then "For example:".
5. **Short definitions; the method lives in the sim.** States what the idea *is* in one sentence and leaves
   the how-to (e.g. unit-analysis instructions) to the stepped calculation on the stage.
6. **Tells students what to do with the sim.** Ends by pointing at the stage and the control to press:
   "Click the "Next step" button to see how the calculations occur as we go from grams, to moles, to
   concentration."
7. **Plain connectives.** "Therefore", "that means". Everyday wording over compact technical phrasing
   ("the litres change, but the moles don't").

## Before → after log

### 2026-11-18 · Solubility Guide, Part 1 "A quick look back: concentration and dilution"

Before:
> You met these in Chemistry 11. **Concentration** tells you how much solute is in each litre of solution,
> in mol/L (also written M). Work it out with unit analysis: write each value as a fraction with its units,
> and choose conversion factors so the units you don't want cancel.
>
> **Dilution** adds water but not solute. The moles stay the same but spread through more litres, so the
> concentration drops by the same factor the volume grows.
>
> One more idea you will need all unit. When an ionic compound dissolves, each ion's concentration depends
> on how many of that ion are in the formula. 0.10 M Pb(NO₃)₂ gives [Pb²⁺] = 0.10 M, but [NO₃⁻] = 0.20 M.

After:
> Last year, we learned about concentration and dilution. In this section, we will review both of those
> concepts, as they will be important tools moving forward.
>
> **Concentration:** tells you how much solute is dissolved in a given volume of water (mol/L).
>
> **Dilution:** adds water to a solution which already has something dissolved in it. Therefore the litres
> change, but the moles don't.
>
> **Recall:** When an ionic compound dissolves, each ion's concentration depends on how many of that ion are
> in the chemical formula.
> For example, in PbI₂: if we had a concentration of 0.1 M, that means we would have 0.1 M Pb²⁺ and 0.2 M I⁻.
>
> On the right, we will see a quick review of making a solution in the lab, as we did last year, as well as
> diluting a solution. Click the "Next step" button to see how the calculations occur as we go from grams,
> to moles, to concentration.

Light fixes made when applying it: "ions" → "ion's", "0.2M" → "0.2 M", sub/superscripts on formulas.
Then, with the teacher's OK: "volume of water" → "volume of solution"; PbI₂ example → Pb(NO₃)₂ (PbI₂ can't
reach 0.1 M); "On the right" → "In the simulation" (the stage is above the text on a portrait tablet);
the bullet list under the section was cut because the closing line already points to the sim.

Content checks to keep doing on the teacher's wording (fix with their OK, keep the voice):
- Chemistry has to be right for *this* unit: no example concentrations a salt can't reach.
- Concentration is per volume of **solution**, not water.
- Don't name screen positions ("on the right"); say "in the simulation".
- Use curly quotes “ ” in student text; straight " renders as a backwards opening quote in the site font.

### 2026-11-18 · Solubility Guide, Dilution tab (worked steps)

The teacher described the steps; I wrote the notes under each line in the patterns above (not yet reviewed):
> Cᵢ × Vᵢ gives us the moles of KI that we pour into the flask
> We add water, but the moles don't change. We divide the moles by the final volume
> CᵢVᵢ = C_fV_f, rearranged for C_f. Same answer in one step

Teaching order the teacher asked for: name the quantity (Cᵢ × Vᵢ **is** moles) before using the shortcut
equation; the equation comes last as "the same thing in one step".

### 2026-11-18 · Solubility Guide, "Soluble or not? The solubility rules"

Teacher's line for the stage (kept word for word): "Find the rules in your Chemistry Data Booklet on page 4."
Pattern: send students to their own **Chemistry Data Booklet** by name and page rather than copying the table
onto the screen.

Body line I rewrote to match the new cards (not yet reviewed by the teacher):
> Before: Predict each compound on the stage, then reveal. Use the table on page 4 of the booklet.
> After: In the simulation, choose soluble or low solubility for each compound. The card turns green if you are
> right and red if you are not. Find the rules in your Chemistry Data Booklet on page 4.

### 2026-11-19 · Solubility Guide, Part 1 Ksp section

Before:
> **Ksp: the same K, for a solid dissolving**
> A saturated solution is at equilibrium, so it has a K. For a solid dissolving, it is called the **solubility
> product constant**, **Ksp**.
> Write it like any K: products over reactants. The solid is left out, just as pure solids were left out of K
> before. That leaves only the ions, each raised to its coefficient.
> Three numbers describe how much dissolves. The **solubility** is the mass that dissolves, in g/L. The **molar
> solubility**, **s**, is the moles of compound that dissolve, in mol/L. **Ksp** comes from the ion concentrations.
> **Notice:** a small Ksp means only a little dissolves. Every Ksp in the booklet is much less than 1.

After:
> **What is Ksp?**
> A saturated solution is at equilibrium, so it has a K value associated with it. For solids dissolving, we have a
> specific K value, called Ksp, or “Solubility Product”.
> We write it like any K: products over reactants. As a reminder: the solid is left out, just as pure solids were
> left out of K before. That leaves only the ions, each raised to its coefficient, again, the PRODUCT of their
> SOLUBILITY.
> At this point, there are three numbers for us to derive the Ksp.
> Solubility (g/L)
> Molar Solubility of the salt (mol/L)
> Solubility of each Ion (mol/L)
> The HIGHER the Ksp, the more PRODUCTS are favored, therefore, the more soluble the salt is.
> The LOWER the Ksp, the more REACTANTS are favored, the less soluble the salt is.

Light fixes made when applying it: curly quotes, Ksp subscript, "favored" → "favoured" (the site uses Canadian
spelling), "Molar Solubility" / "Ion" lower-cased, list labels in bold to match the labelled-line pattern.
Kept as written: the CAPITALS for emphasis.

New patterns seen here (first time each): **question titles** ("What is Ksp?" over a statement title);
**CAPITALS for the key words** in a rule (HIGHER / PRODUCTS / LOWER / REACTANTS); **paired contrast lines**
(the HIGHER…, the LOWER…). Repeated from the first rewrite: teacher "we", labelled lines ("As a reminder:"
like "Recall:"), "therefore", the "Notice" bullet replaced by the teacher's own closing lines.

### 2026-11-19 · Solubility Guide, Ksp to solubility (ICE table notes)

The teacher asked for an ICE table that fills in first, with the equations then using the E row. I wrote the
notes under each row and the line in the body text (not yet reviewed by the teacher):
> I: Initial: pure water, so there are no ions yet. The solid gets a dash, because it is left out of Ksp
> C: Change: x mol/L of AgCl dissolves. Each AgCl gives one Ag⁺ and one Cl⁻, so each goes up by x
> E: Equilibrium: the solution is saturated, with x mol/L of each ion
> Equations: Fill in the E row of the ICE table
> Body: In the simulation, click the “Next step” button to fill in the ICE table one row at a time. Then we use
> the E row to fill in the Ksp expression and solve for x.

Teacher's rewrite of the AgCl body text (replaces both "Let x be the molar solubility…" and the line above):
> One way we use Ksp is to anticipate how much of a salt will dissolve. Follow similar ICE table steps to solve
> for solubility.

Pattern: opens with **why we use the idea** ("One way we use Ksp is to…"), like "as they will be important
tools moving forward" in the first rewrite. Short; the how-to stays in the sim's steps (pattern 5 again).

### 2026-11-19 · Solubility Guide, "you" → "we" sweep (rule 1)

The teacher asked to change every line that talks directly to students to "we". Done across the Guide text and
the stage questions. Examples:
> the same dynamic equilibrium you met with K → the same dynamic equilibrium we saw with K
> In the lab you measure something → In the lab, we measure something
> Your Ksp lab starts next. → Our Ksp lab starts next.
> Before you begin → Before we begin (navigation and Part openers)
> The card turns green if you are right → The card turns green for a correct answer

Kept on purpose (the student's own work, or a fixed phrase):
- "your Chemistry Data Booklet", "write one question of your own … in your notebook", "Write it in your notebook"
- "What do you notice?" / "What do you wonder?" (classroom routine) and "What question would you ask them?"
- "Your turn: the Qual Lab", "say which stress you used" (instructions for what each student does)
- "Concentration: tells you how much solute…" (teacher's own wording)

### 2026-11-19 · Solubility Guide, Concentration tab (worked step notes)

Steps reordered to the lab order the teacher's intro names ("from grams, to moles, to concentration"). Notes I wrote
(not yet reviewed by the teacher):
> We weigh 2.00 g of NaCl. Molar mass from the Data Booklet. Grams cancel
> We dissolve the solid, then add water up to the line. The volume of solution is 250.0 mL
> We divide the moles by the volume of solution

### 2026-11-19 · Solubility Guide, Strategy 3 as a pH probe (my wording, not yet reviewed)

> **Strategy 3: a pH probe.** We add Mg(OH)₂ to neutral water a little at a time and watch the pH. Once the pH
> stops rising, the solution is saturated. From the pH we find [OH⁻], and [Mg²⁺] is half of that. (pH and pOH are
> next unit. This is a preview.)
Step notes: "We read the pH once it stops rising (saturated). At 25 °C, pH + pOH = 14.000. A preview of next unit" ·
"pOH to [OH⁻]: 10 to the power of −pOH".

### 2026-11-19 · Solubility Guide, "Mixing two solutions? Dilute first" (my wording, not yet reviewed)

The teacher gave the eight-step flow; I wrote the body line and the step notes:
> In the simulation, 50.0 mL of 0.010 M Pb(NO₃)₂ is mixed with 50.0 mL of 0.020 M KI. Click the “Next step” button to pour
> them together, write the net ionic equation, and build Q one step at a time. Then we compare Q with Ksp to see if a solid forms.
Step notes: "We pour the two solutions together. Each compound splits into its ions. K⁺ and NO₃⁻ are on both sides and stay
dissolved: they are spectator ions. Crossing them out leaves the net ionic equation" · "Under each ion: its concentration and its
volume before mixing…" · "Mixing dilutes both solutions, so we need two C_f values: one for Pb²⁺ and one for I⁻…" · "Each bracket
is one ion’s C_f…" · "Q is about 60 times Ksp, so a yellow solid of PbI₂ forms. Ions join the solid until Q falls to Ksp".

### 2026-11-20 · Solubility Guide, Part 3 section title (`p3-stress`)

Before:
> Pushing on a saturated solution

After:
> Stressing a Saturated Solution

Uses the class's Le Châtelier word ("stress") rather than an everyday stand-in ("pushing on"). Title case as the
teacher wrote it; the other Guide headings are sentence case, so watch whether this becomes a pattern.

### 2026-11-20 · Solubility Guide, Part 3 "The Common Ion Effect" (`p3-common`)

Before:
> **The common ion effect**
>
> Add KI to saturated PbI₂. KI is soluble, so it adds lots of I⁻. That raises Q above Ksp, and the equilibrium
> shifts left. Yellow PbI₂ forms until Q = Ksp again.
>
> An ion that is already part of the equilibrium is called a **common ion**. Adding a common ion always makes a
> salt **less** soluble. This is the **common ion effect**.
> ...
> How much less soluble? Work out the molar solubility of PbI₂ in 0.10 M KI.

After:
> **The Common Ion Effect**
>
> An ion that is already part of the equilibrium is called a **common ion**.
> Adding a **common ion** always makes a salt **less** soluble.
> This is the **common ion effect**.
>
> Often, that common ion is added in the form of a salt that is very soluble (e.g. KI).
> ...
> How much less soluble? We can calculate the new solubility using the same ICE table principles from before.

The mechanism paragraph went (the Watch lines and the sim carry it); definition first, one idea per line
(pattern 4); "we can calculate" (rule 1); points back to the method already learned (ICE table) instead of an
instruction. Title case again (second time, after "Stressing a Saturated Solution"): likely a pattern for
section headings. Light fixes: "eg." → "e.g.", "ice table principals" → "ICE table principles". The worked steps
gained an ICE table (I row: 0 and 0.10) so the copy's promise is true.

### 2026-11-20 · Solubility Guide, Part 3 "Removing an ion: acid" (`p3-acid`), opening paragraph

Before:
> Some anions react with H⁺. OH⁻ and H⁺ make water. CO₃²⁻ and H⁺ make HCO₃⁻. If acid removes the anion from a
> saturated solution, Q drops below Ksp. The equilibrium shifts right and more solid dissolves.

After:
> Some anions react with H⁺.
> **Recall that:** OH⁻ and H⁺ make water. CO₃²⁻ and H⁺ make HCO₃⁻.
> If acid removes the anion from a saturated solution, Q drops below Ksp.
> The equilibrium shifts right and more solid dissolves. We saw this during our kinetics lab when we reacted
> seashells with hydrochloric acid, making the seashells much more soluble.

One idea per line again, with a "Recall that:" label (pattern 4). New: ties the idea to a lab the class has
already done ("We saw this during our kinetics lab"), like pattern 2 ties to last year. Second time (after the
Common Ion rewrite) the teacher breaks a dense paragraph into one sentence per line.

### 2026-11-24 · Solubility Guide, Part 4 “Reading the experiment” (`p4-scheme`) opening (my wording, not yet reviewed)

The teacher asked for the task to be set up first: what ions could be there, why we remove them, how. I wrote it in the
labelled-line pattern (4):
> In our lab, each group gets an **unknown**: a colourless solution that may contain any mix of Pb²⁺, Sr²⁺ and Mg²⁺, or none
> of them. Our task is to find out which of these ions are in it.
> **The problem:** one reagent can make a solid with more than one ion. Na₂SO₄ gives a white solid with Pb²⁺ and with Sr²⁺. If
> both are still in the tube, a white solid doesn't tell us which one is there.
> **The solution:** we test for one ion at a time, and remove each ion before the next test. We add a reagent that makes only one
> ion precipitate, then filter the solid out. That ion is now gone, so it can't form a solid in a later test.
> **The order:** KI tests for Pb²⁺ · Na₂SO₄ tests for Sr²⁺ · NaOH tests for Mg²⁺ (each with the solid and its colour)
Then the filter / filtrate steps as one line, and the closing “Click the “Next step” button…” line (pattern 6).

### 2026-11-28 · Acids and Bases Guide 2, Part 2.1 “Proton Competition” (`p21-compete`)

The teacher's own way of teaching it, given before the build:
> the strong acid pushes the reaction away from it, as its more likely to lose the H

Used as the rule in the section text (and in the card reasons in `p21-cards`):
> **The rule:** the stronger acid pushes the reaction away from it, as it is more likely to lose the H⁺. Therefore the side
> with the WEAKER acid is favoured.

Light fixes: "strong" → "stronger" (both acids in the mix are weak; it is the stronger of the two), "its" → "it is",
H → H⁺. The teacher asked to keep Hebden's Keq = Ka(reactant acid) ÷ Ka(product acid) too, so it follows the rule as the
second way to see it. Pattern: a **physical picture first, the formula after** (like CᵢVᵢ named as moles before the
dilution equation, 2026-11-18). "Pushes" is a physical verb, so it stays within the no-personification rule.

### 2026-11-28 · Acids and Bases Guide 2, “Reactants or Products?” (`p21-cards`)

Before:
> Now it is our turn to predict.

After (teacher):
> Now it is your turn to predict.

An exception to rule 1 ("we"), like "Your turn" on the practice tabs: when students do the work on their own (predict,
write it down), the teacher says "your". Explaining stays "we".

### 2026-12-03 · Chem 11H Unit 4 Guide 4, "Finding the rules ourselves"

The teacher asked for the section to open with the lab question, so the class does the spot plate lab first and the
sim's results come after. Teacher's line (kept close to word for word, as a labelled line):
> **Our question:** given these solutions, are there any patterns and trends we can find with solubility?

Pattern: **the question before the answer.** When the class does a lab, the section poses the question and shows the
materials (full names, e.g. silver nitrate) first; the results and patterns sit on a later tab.

### 2026-12-04 · Solubility Guide 1.8, the titration (my wording, not yet reviewed)

Replaced the three strategy paragraphs with labelled lines in the patterns above: **Our solid:**, then
**Saturate:** / **Filter:** / **Sample:** / **Titrate:** as one line each, **What can go wrong:** with one cause and
its effect on Ksp per line, and **Why our Ksp is bigger than the published one:** (activities, in plain words, no
particle agency: "each ion is attracted by the oppositely charged ions around it, so the solution behaves as if it
held fewer ions"). Closes by pointing at the “Next step” button.
