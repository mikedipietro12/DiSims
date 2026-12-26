# CHECK-INS.md: question blueprints for the check-in rooms

Each unit gets two rooms: a **Pre-Knowledge Check-In** before the unit, and a **Post-Learning Check-In** (final practice)
before the in-class test. Every question is written and reviewed here before its page is built.

**This file is public.** Never put text, numbers or descriptions of real test questions in it. Those stay in `private/tests/`.

## Units

| Unit | Blueprint | Pre page | Post page |
|---|---|---|---|
| 11H Unit 1: Atomic Structure | | | |
| 11H Unit 2: Bonding (ends in a creative project, not a test) | | | |
| 11H Unit 3: IMF (ends in a creative project, not a test) | | | |
| 11H Unit 4: Stoichiometry & Solutions | | | |
| 11H Unit 5: Gas Chemistry | | | |
| **11H Unit 6: Thermochemistry** | Approved 2026-12-26 | Live from the unit page | Live from the unit page |
| AP 12 Unit 1: Kinetics | | | |
| AP 12 Unit 2: Equilibrium | | | |
| AP 12 Unit 3: Solubility | | | |
| AP 12 Unit 4: Acids and Bases | | | |
| AP 12 Unit 5: Electrochemistry | | | |

---

# 11H Unit 6: Thermochemistry

Numbers come from `docs/reference/thermo-data.md` and the Data Booklet's atomic masses. Links are relative to `chemistry-11h/`.

## Pre-Knowledge Check-In

**Opening text:** Before we start Thermochemistry, let’s see which tools from earlier units are ready to use. This isn’t for
marks. If you don’t know one, choose “I’m not sure yet”. That tells you more than a guess does.

Every question also has **I’m not sure yet**, which counts as not right yet. Answers are marked at the end.
Two right = **Ready** · one right = **Quick look** · none right = **Go back and redo**. One new question for each skill that isn't
ready can add one more right answer. “See my answers” sits under the results, with the worked steps (teacher, 2026-12-26).

**Built:** `check-in.html`, questions in `thermochemistry/assets/thermo-checkin-data.js`. The page's wording is the final one; some
choices are in a different order there.

### Skill 1: Grams to moles
*Why we need it: ΔH is per mole, but in the lab we measure grams.*

**1a (number).** How many moles are in 4.86 g of Mg?
- **Answer:** 4.86 g Mg × (1 mol Mg / 24.3 g Mg) = **0.200 mol Mg**
- **Common mistake:** 118 (multiplied by the molar mass, so the grams don’t cancel)
- **Link:** `stoichiometry/moles-reactions.html#p11-convert`

**1b (pick).** Which one finds the moles in 11.5 g of ethanol, C₂H₅OH?
- A. 11.5 g × (1 mol / 46.0 g) ← **answer** (0.250 mol)
- B. 11.5 g × (46.0 g / 1 mol): the fraction is upside down
- C. 11.5 g × (1 mol / 29.0 g): counts one of each atom and misses the subscripts
- **Link:** A or B confusion `#p11-convert` · C `#p11-molar`

**Try again:** How many moles are in 5.85 g of NaCl? **0.100 mol**

### Skill 2: Balancing and mole ratios
*Why we need it: ΔH goes with the moles in the balanced equation.*

**2a (fill in).** Balance: __ C₃H₈ + __ O₂ → __ CO₂ + __ H₂O
- **Answer:** **1, 5, 3, 4**
- **Common mistake:** O₂ balanced as 10 (counts O atoms, not O₂ molecules)
- **Link:** `stoichiometry/moles-reactions.html#p12-balance`

**2b (number).** 4 Al + 3 O₂ → 2 Al₂O₃. How many moles of Al₂O₃ form from 0.60 mol of Al?
- **Answer:** 0.60 mol Al × (2 mol Al₂O₃ / 4 mol Al) = **0.30 mol Al₂O₃**
- **Common mistakes:** 1.2 (ratio upside down) · 0.60 (coefficients not used)
- **Link:** `stoichiometry/moles-reactions.html#p12-bridge`

**Try again:** N₂ + 3 H₂ → 2 NH₃. How many moles of NH₃ form from 0.90 mol of H₂? **0.60 mol**

### Skill 3: Moles in a solution
*Why we need it: most of our calorimetry happens in solution.*

**3a (number).** How many moles of NaOH are in 25.0 mL of 2.00 mol/L NaOH?
- **Answer:** 25.0 mL × (1 L / 1000 mL) × (2.00 mol NaOH / 1 L) = **0.0500 mol NaOH**
- **Common mistake:** 50.0 (mL not changed to L)
- **Link:** `stoichiometry/solutions-dilutions.html#p13-stoich`

**3b (pick).** Which one holds the most moles of HCl?
- A. 100 mL of 0.50 mol/L (0.050 mol)
- B. 50 mL of 2.0 mol/L ← **answer** (0.10 mol)
- C. 250 mL of 0.20 mol/L (0.050 mol): the biggest volume, not the most moles
- **Link:** `stoichiometry/solutions-dilutions.html#p13-conc`

**Try again:** How many moles of HCl are in 50.0 mL of 0.400 mol/L HCl? **0.0200 mol**

### Skill 4: Lewis structures and bonds
*Why we need it: we find ΔH by counting the bonds that break and form.*

**4a (match).** Match each molecule to its bond: H₂, O₂, N₂ · single, double, triple.
- **Answer:** **H₂ single, O₂ double, N₂ triple**
- **Common mistake:** all single (the octets of O and N aren’t filled)
- **Link:** `bonding/guide.html#b12-multiple`

**4b (two numbers).** Draw C₂H₆. How many C–H bonds and how many C–C bonds does it have?
- **Answer:** **6 C–H and 1 C–C**
- **Common mistake:** 2 C–C (counts carbon atoms, not the bond between them)
- **Link:** `bonding/guide.html#b10-single`

**Try again:** Which bonds are in CO₂? **Two C=O double bonds**

### Skill 5: Forces between molecules and changes of state
*Why we need it: changes of state take heat in or give it off too.*

**5a (pick).** What is overcome when liquid water boils?
- A. The O–H bonds inside each molecule: this would make H and O atoms, not steam
- B. The attractions between the molecules ← **answer**
- C. Both
- **Link:** `imf/guide.html#beat-between`

**5b (read a graph).** The graph shows ice being heated steadily until it is all water, then warming. During the flat part,
the hot plate is still on. What is happening?
- A. No heat is going in: the hot plate is still on
- B. The heat is overcoming attractions between molecules as the ice melts ← **answer**
- C. The thermometer has stopped working
- **Link:** `imf/heat.html`

**Try again:** CH₄ boils at −161 °C and H₂O boils at 100 °C. What does this tell us? **The attractions between H₂O molecules
are stronger** (not “the O–H bonds are stronger than the C–H bonds”)

---

## Post-Learning Check-In

**Opening text:** This is our last practice before the test. Part A goes through the content, one skill at a time. Part B
practises the competencies: planning, analyzing, evaluating and communicating. Have a calculator, paper and your data tables ready.

**Built:** `final-practice.html`, tasks in `thermochemistry/assets/thermo-post-data.js`. The page's wording is the final one.

### Part A: content with a competency
Marked right away, with the worked steps.

**A1. System and surroundings (6.1) · Processing and analyzing.** We open a hand warmer packet. The iron inside reacts with
oxygen from the air, and our hands get warm. Choose the system, the surroundings, and the sign of ΔE for each.
- **Answer:** system: the iron and oxygen reacting · surroundings: our hands and the air · **ΔE system is negative, ΔE surroundings
  is positive** · exothermic
- **Common mistake:** “our hands get warm, so ΔE system is positive” (that is the surroundings)
- **Link:** `thermochemistry/guide.html#p1-first`

**A2. Energy diagram (6.2) · Processing and analyzing.** The diagram shows reactants at 80 kJ, the activated complex at 210 kJ
and products at 30 kJ. Find Eₐ and ΔH. Which side of the equation does the heat go on?
- **Answer:** Eₐ = 210 − 80 = **130 kJ** · ΔH = 30 − 80 = **−50 kJ** · heat goes on the **product side**
- **Common mistakes:** Eₐ = 210 (measured from zero, not from the reactants) · Eₐ = 180 (from the products) · ΔH = +50 (subtracted
  the wrong way)
- **Link:** `#p2-upover`; for the heat term `#p2-demo`

**A3. Formation equations (6.3) · Communicating.** Which is the formation equation for Al₂O₃(s)? Then find the heat released
when 0.250 mol of Al₂O₃ forms (ΔH°f = −1669.8 kJ/mol).
- A. 4 Al(s) + 3 O₂(g) → 2 Al₂O₃(s): makes 2 mol
- B. 2 Al(s) + 3/2 O₂(g) → Al₂O₃(s) ← **answer**
- C. 2 Al(s) + 3 O(g) → Al₂O₃(s): O(g) is not oxygen’s standard state
- **Answer:** 0.250 mol × (1669.8 kJ / 1 mol) = **417 kJ released**
- **Link:** `#p3-formation`

**A4. A temperature graph and Q = mcΔT (6.4) · Processing and analyzing.** A probe records 150.0 g of water in a calorimeter while
a reaction runs. The line is flat at 20.0 °C, climbs to 32.0 °C, then slowly drops to 31.2 °C. (i) How much heat did the water
take in by the peak? (ii) Why does the line drop at the end?
- **Answer:** (i) ΔT = 32.0 − 20.0 = 12.0 °C. Q = (150.0 g)(4.18 J/(g·°C))(12.0 °C) = 7524 J = **7.52 kJ** · (ii) **the reaction is over,
  and heat is slowly leaving the calorimeter**
- **Common mistakes:** 7.02 kJ (used the last reading, 31.2 °C, instead of the peak) · 20.1 kJ (used 32.0 as ΔT) · “the reaction
  turned endothermic”
- **Link:** `#p4-find`

**A5. Calorimetry to ΔH (6.5) · Processing and analyzing.** Extra zinc is added to 50.0 mL of 0.200 mol/L CuSO₄ in a coffee cup
calorimeter. The temperature goes from 21.0 °C to 31.2 °C. What is ΔH per mole of CuSO₄?
Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)
- **Answer:** Q = (50.0 g)(4.18 J/(g·°C))(10.2 °C) = 2132 J = 2.132 kJ · 50.0 mL × (1 L / 1000 mL) × (0.200 mol / 1 L) = 0.0100 mol ·
  ΔH = −2.132 kJ ÷ 0.0100 mol = **−213 kJ/mol**
- **Common mistakes:** +213 (the sign belongs to the water, not the reaction) · −2.13 (stopped at Q, not per mole)
- **Check:** the formation tables give −218.7, so a cup reading of −213 is realistic
- **Link:** `#p5-cup`

**A6. Hess’s law (6.6) · Applying and innovating.** A car’s catalytic converter runs this reaction: 2 CO(g) + 2 NO(g) → N₂(g) + 2 CO₂(g).
Find ΔH using:
(1) CO(g) + ½ O₂(g) → CO₂(g) ΔH = −283.0 kJ
(2) N₂(g) + O₂(g) → 2 NO(g) ΔH = +180.8 kJ
- **Answer:** (1) × 2: −566.0 kJ · flip (2): −180.8 kJ · sum: **−746.8 kJ** (O₂ cancels)
- **Common mistakes:** −463.8 (equation multiplied, ΔH not) · −385.2 (flipped, sign not changed)
- **Link:** `#p6-paper`

**A7. Bond energy (6.7) · Processing and analyzing.** A welding torch burns ethyne: 2 C₂H₂(g) + 5 O₂(g) → 4 CO₂(g) + 2 H₂O(g).
Draw the Lewis structures, count the bonds, then estimate ΔH.
- **Answer:** broken: 4 C–H + 2 C≡C + 5 O=O = 1660 + 1674 + 2490 = 5824 kJ · formed: 8 C=O + 4 O–H = 6432 + 1856 = 8288 kJ ·
  ΔH = 5824 − 8288 = **−2464 kJ**
- **Common mistakes:** +2464 (formed − broken) · −1960 (used 741 for C=O, not the CO₂ value) · −371 (coefficients not used)
- **Link:** counting `#p7-lewis` · calculating `#p7-bonds`

**A8. The direct method (6.8) · Processing and analyzing.** Use the formation table to find ΔH° for
2 H₂S(g) + 3 O₂(g) → 2 H₂O(l) + 2 SO₂(g).
- **Answer:** products: 2(−285.8) + 2(−296.1) = −1163.8 kJ · reactants: 2(−20.15) + 3(0) = −40.30 kJ ·
  ΔH° = −1163.8 − (−40.30) = **−1123.5 kJ**
- **Common mistakes:** −1204.1 (added the reactants) · −561.8 (coefficients not used) · −1035.5 (used H₂O(g))
- **Link:** `#p8-direct`

### Part B: competency practice
Students write an answer, open the sample answer, then tick what theirs included. Each item left unticked recommends its section.

**B1. Planning and conducting: how much heat reaches the water?** We burn a cracker under a can of water. The box says how much
energy is in one cracker, but not all of it ends up in the water. Plan how to find the **percent** that does. What do we look up
before we start, what do we measure during the lab, and why do we need each one?

*Sample answer:* Before the lab, we look up the energy per gram of cracker from the box, and the specific heat of water. During the
lab, we measure the mass of the water, its starting and highest temperatures, and the mass of the cracker before and after burning,
since some is left over. The grams burned times the energy per gram gives the heat released. Q = mcΔT gives the heat the water took in.
Percent = heat the water took in ÷ heat released × 100.

| Did your answer include… | If not |
|---|---|
| The energy per gram, looked up, to find the heat released | `#p5-bomb` |
| Water’s specific heat, looked up, for Q = mcΔT | `#p4-same` |
| The mass of the water, and its starting and highest temperatures | `#p4-find` |
| The mass of the cracker before and after | `#p5-cup` |
| A reason for each piece of data | `#p5-cup` |
| How the two heats are compared to get a percent | `#p5-cup` |

**B2. Processing and analyzing: which cup gets the warmest?** HCl and NaOH are mixed in the same calorimeter. All of the solutions start
at the same temperature. Put the four trials in order from warmest to coolest. Explain your order without calculating Q.

| Trial | HCl | NaOH |
|---|---|---|
| 1 | 50 mL of 1.0 mol/L | 50 mL of 1.0 mol/L |
| 2 | 100 mL of 1.0 mol/L | 100 mL of 1.0 mol/L |
| 3 | 50 mL of 2.0 mol/L | 50 mL of 2.0 mol/L |
| 4 | 100 mL of 1.0 mol/L | 50 mL of 1.0 mol/L |

*Sample answer:* **3, then 1 and 2 tied, then 4.** Trial 3 has twice the moles of trial 1 in the same total volume, so twice the heat
warms the same mass. Trial 2 has twice the heat of trial 1, but twice the mass to warm, so ΔT is the same. In trial 4 the NaOH runs
out, so it releases the same heat as trial 1, but into more solution. (ΔT is about 13.4, 6.7, 6.7 and 4.5 °C.)

| Did your answer include… | If not |
|---|---|
| More moles reacting means more heat | `#p2-demo` |
| The same heat in more solution means a smaller ΔT | `#p4-same` |
| Trials 1 and 2 are tied, with a reason | `#p4-same` |
| NaOH runs out in trial 4 | `stoichiometry/solutions-dilutions.html#p13-stoich` |

**B3. Evaluating: find the mistake.** A student adds 0.486 g of Mg to 200.0 mL of HCl (more than enough). The temperature goes from
20.0 °C to 31.0 °C. Their work:
Step 1: Q = (200.0 g)(4.18 J/(g·°C))(11.0 °C) = 9196 J = 9.196 kJ
Step 2: 0.486 g Mg × (1 mol Mg / 24.3 g Mg) = 0.0200 mol Mg
Step 3: ΔH = 9.196 kJ ÷ 0.0200 mol = +460 kJ/mol
“The table says 466.9, so I must be right.”
(a) What is the mistake, and why is it wrong? (b) What is the right answer? (c) How could the student have caught it?
(d) The size is still a little less than the table value. Give one likely reason, and one way to improve the lab.

*Sample answer:* (a) Step 3 is missing the minus sign. The water gained heat, so the reaction lost it. (b) ΔH = **−460 kJ/mol**. (c) They
only compared the size. The water got warmer, so the reaction is exothermic and ΔH has to be negative. The table value is −466.9.
(d) Some heat went into the cup and the air, so the water warmed a little less than it should have. A lid or a second cup would keep
more of the heat in.

| Did your answer include… | If not |
|---|---|
| The missing minus sign, in step 3 | `#p5-cup` |
| Why: the water gained the heat that the reaction lost | `#p1-first` |
| −460 kJ/mol | `#p5-mg` |
| A check of the sign as well as the size | `#p2-upover` |
| Heat lost makes the measured size too small | `#p8-compare` |
| An improvement that matches the reason | `#p5-cup` |

**B4. Communicating: two graphs, one reaction.** A solid dissolves in water and the cup gets cold. Dissolving takes about 40 seconds, and
the probe keeps recording for 3 minutes. Sketch (i) the energy diagram and (ii) the temperature of the water over time. Then explain
in two or three sentences why one graph ends higher and the other goes down.

*Sample answer (with both graphs drawn):* The energy diagram ends higher than it starts, because the dissolving solid takes heat in (ΔH is
positive). That heat comes from the water, so the water’s temperature drops. After 40 seconds the solid has dissolved, and the line slowly
climbs back toward room temperature as heat moves in from the air.

| Did your answer include… | If not |
|---|---|
| Labels on both axes of both graphs | `#p2-upover` |
| Products higher than reactants, with Eₐ and ΔH marked | `#p2-upover` |
| Temperature falling until about 40 s, then slowly rising | `#p2-demo` |
| The heat the solid takes in is the heat the water loses | `#p1-first` |

## Results and links
- Part A shows results by skill (6.1 to 6.8). Part B shows them by competency.
- Links that start with `#` open `thermochemistry/guide.html`.
