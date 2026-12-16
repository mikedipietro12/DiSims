# Discovery: Electrochemistry (AP Chem 12, Unit 5)

> Capture answers here as we go. No engine or Guide content until the brief is approved.
> Designpowers lane: **Build** · Mode: **Direct** (run by hand in Claude Code, same as Kinetics and Acids and Bases).
> Source plan: the teacher's "Electrochem Plan" PDF (2026-12-14), with screenshots of the old AP framework (EK 3.B.3,
> EK 3.C.3) and two of the teacher's slides (the ΔG° / K / E°cell triangle; "Electrolysis and Mass Changes").
> Content source: Hebden Chemistry 12, **Unit V: Electrochemistry** (`private/HEBDEN/Hebden 12 (p101-226).pdf`, PDF pp. 89
> to 126 = book pp. 189 to 226; `(p227-336).pdf`, PDF pp. 1 to 20 = book pp. 227 to 246; answers further on in the same
> PDF; the Standard Reduction Potentials table is the last page, book p. 336).
> Hebden was OCR'd with macOS Vision into the session scratchpad (no poppler on this machine); text kept outside the repo.

---

## Known so far

- **Repo home:** `ap-chemistry-12/electrochemistry/` (new). The AP 12 hub already has a **"Unit 5 - Electrochemistry"**
  tile, marked *Coming soon* (`is-soon`, no link), with a small Zn | Cu cell animation (electrons along the wire). No unit
  hub, no pages, nothing in `sitemap.xml` yet.
- **Nothing built for this unit before the Guide.** (The plan's last two bullets, "use the Kinetics unit from Hebden" and
  "stuff built already in the kinetics folder", read as carried over from the Kinetics plan. Working reading: Hebden
  **Unit V** for practice, and there are no old electrochemistry pages to fold in.)
- **The 11H redox material to reuse** ("Re use materials from the aqueous solutions section"): Chemistry 11H Guide 6,
  `chemistry-11h/stoichiometry/redox.html` (Part 2.3), scenes in `assets/st-guide-6.js` and `assets/st-draw-6.js`:
  - Zn in CuSO₄ (macro, then particles; electrons moving Zn → Cu²⁺), the three ways to write it.
  - Half-reactions as particles, including Cu + 2 Ag⁺ (electrons doubled), the `halfRows` stepper.
  - Oxidizing and reducing agents; oxidation numbers (rules, H₂SO₄, Cr₂O₇²⁻ worked).
  - **The spot plate**: metals in 0.1 M ion solutions, click a well, count reactions, rank Ag⁺, Cu²⁺, Pb²⁺, Zn²⁺, Mg²⁺ in
    the Data Booklet's order. This is the natural "rediscover the table" opening.
  - Rust, sacrificial zinc on a hull, Britannia Mine (BC).
  - Conventions already set there: **electrons are small lemon-yellow spheres with a minus sign** (brighter and smaller
    than the anion yellow), what is oxidized orange (`--st-ox`), what is reduced teal (`--st-red`), always with the word.
- **Carried over from the other suites (plan, top bullets):** Presentation view, sections, navigation, dark mode (all
  shared now); predictions check themselves (green / red with the reason); high-quality animation that looks real;
  **show in presentation view, explain in the text**; particle sizes exaggerated, numbers always real.
- **Standing rules:** teacher's voice (`docs/VOICE.md`), no personified particles (electrons *move*, *flow*, are
  *transferred*; ions don't "want" electrons), no eyebrow labels, no dot grids, unit analysis for mole and mass work,
  Practice = questions + "Show the answer", worked steps without explanations by default, stack inside the stage
  (given on top, picture across the middle, working under it), 0.85 : 1.15 stage, glassware from `private/design-refs/`
  with no numbers on it, laptop + tablet first and Guides checked at 390 px.
- **Numbers:** the BC Chemistry 12 Data Booklet. Its **Standard Reduction Potentials table is not transcribed** in
  `docs/reference/chem12-data-booklet.md` yet ("not transcribed here"). Hebden prints the same table (book p. 336), with
  the two **overpotential effect** brackets. Transcribing it is the first build task. BC values differ a little from AP
  tables (e.g. Fe²⁺/Fe −0.45 V here, −0.44 V in AP tables; Ni²⁺/Ni −0.26 vs −0.25): **we use the BC values.**

---

## Plan structure as read from the PDF

| Plan row | Plan notes | LIs / CCs in the plan | Hebden |
|---|---|---|---|
| **A. Rediscover the Redox table** | Reuse the 11H aqueous solutions (redox) material | 2 LIs, 2 CCs (Q&P) | V.1 to V.5 (V.6, V.7 optional) |
| **B. Electrochemical Cells** | First sim: a "standard" Cu \| Zn cell showing electron flow, ion flow and voltage; **click a beaker to zoom in** to the particle view. Next sims: **students pick the cathode and anode**, with the **balanced half-reactions always under each electrode** | 4 LIs, 5 CCs | V.8, V.9 (and V.10) |
| **C. Electrolytic Cells** | "See all the inner workings"; nothing to change (the class does a lab IRL). An **electrolysis** example (aqueous **KI**) and an **electroplating** example. Key: **all possible half-reactions written out, with the two "closest" being the one that runs** | 3 LIs, **no CCs** | V.13 (V.10's method) |
| **D. Redox Applied** | ΔG and Faraday; **mass deposited on an electrode** (teacher's flowchart: A × s → C → mol e⁻ → mol metal → g or L); **corrosion**; **practical applications** | **none** | V.11, V.12, V.13 (refining, aluminum); ΔG / K / Faraday **not in Hebden** |

Things in the PDF to tidy at the brief:
- Row B's third LI ends with a sentence lifted from the AP framework ("Visual representations of galvanic and
  electrolytic cells are tools of analysis…"). Working fix: keep it as the LI's second sentence, or drop it.
- Row B's LIs mention **electrolytic** cells, **gas at an electrode** and **ΔG and K**. Row B's sims are galvanic only, so
  those ideas are introduced lightly in B and land in C and D.
- Typos to fix in the copy: "aqeous", "Farady", "look a the".

### The teacher's two slides (Row D)
- **Spontaneity of redox reactions:** ΔG = −nFE; ΔG° = −nFE°cell; F = 96 500 J/(V·mol) = 96 500 C/mol;
  ΔG° = −RT ln K = −nFE°cell; E°cell = (RT ÷ nF) ln K, with R = 8.314 J/(K·mol), T = 298 K; so E°cell = (0.0257 V ÷ n) ln K =
  (0.0592 V ÷ n) log K. The triangle ΔG° ↔ E°cell ↔ K.
- **Electrolysis and mass changes:** current (A) and time (s) → charge (C) = A × s → ÷ 96 500 C per mol e⁻ → moles of
  electrons → mole ratio from the half-reaction → moles of substance → grams (molar mass) or litres (gas). That is a unit
  analysis chain and fits the repo's calculation rule exactly.

---

## Hebden coverage check (Unit V, V.1 to V.13)

| Hebden | Topic (key ideas) | Plan |
|---|---|---|
| V.1 | Cu in HCl (nothing) vs Cu in HNO₃ (reacts): why?; electrochemistry defined; Cu coil in AgNO₃; the same reaction as a cell with a voltmeter and a KNO₃ salt bridge; half-cell, half-reaction; take the salt bridge out and it stops; oxidation / reduction (LEO says GER); oxidizing and reducing agents | A |
| V.2 | Oxidation numbers (rules; sum = charge; element = 0; monatomic ion = charge); oxygen count trick (more O attached = oxidation) | A (11H review) |
| V.3 | **The Standard Reduction Potentials table**, built like the acid table; reading it backwards for oxidation; species on both sides (Cu⁺, Sn²⁺, Fe²⁺, H₂O₂); **spontaneous iff the reactant to be reduced (left) is above the reactant to be oxidized (right)**; both on one side = no reaction; H⁺ as a reactant ("acidic"); ranking unknown metals from reaction data (Q14 to Q18 grids) | A |
| V.4 | Balancing half-reactions: **MAJOR OH⁻** (major atoms, O with H₂O, H with H⁺, charge with e⁻); basic solution by adding H₂O ⇌ H⁺ + OH⁻; ΔON equals the electrons | A |
| V.5 | Balancing redox with half-reactions (electrons lost = gained); basic solution at the end; disproportionation | A |
| V.6 | Balancing with oxidation numbers (Hebden: optional, "not required to learn both") | not in plan |
| V.7 | Redox titrations: acidic KMnO₄ (purple to colourless, end point a pale purple); I⁻ then S₂O₃²⁻ with starch; unit analysis in mmol | not in plan |
| V.8 | **The electrochemical cell:** electrode, anode (oxidation, anions travel to it), cathode (reduction, cations travel to it), "AN OX, RED CAT"; electrons flow anode → cathode **in the wire only**; ions in the salt bridge; why Cu²⁺ and anions migrate; electrode mass change; moles of electrons through the wire | B |
| V.9 | Voltage = work per electron; hydrogen half-cell defined as 0.00 V (Pt, 1 M H⁺, 1 atm H₂); standard state (25 °C, 101.3 kPa, 1 M); inert electrodes (Pt, C); reverse a half-reaction, reverse the sign; **E°cell = E°red − E°ox**; never multiply E° by the coefficient; E°cell > 0 spontaneous, < 0 not; E° says nothing about rate (Al and its oxide layer; cleaning silver with foil); neutral water at −0.41 V; **surface area doesn't change the voltage**; non-standard concentrations shift E (Le Châtelier); **a cell runs down to E = 0 at equilibrium** (why a flashlight dims) | B |
| V.10 | Selecting preferred reactions: list the species; highest reduction (look down the left), lowest oxidation (look up the right); spectator ions (Na⁺, K⁺, Ca²⁺, Mg²⁺, SO₄²⁻ in neutral solution, Cl⁻) | B or C |
| V.11 | Applied: breathalyser (Cr₂O₇²⁻ orange to Cr³⁺ green); lead-acid (discharge, recharge, density check); zinc-carbon dry cell; alkaline cell; H₂ / O₂ fuel cell | D |
| V.12 | Corrosion: the water drop (anode in the oxygen-poor centre, cathode at the edge, the rust ring); iron touching copper; prevention by isolating (paint, tin plating) or electrochemically (**cathodic protection**: zinc on hulls, galvanizing, Mg posts on buried tanks; impressed current); removing O₂ or raising pH | D |
| V.13 | **Electrolysis:** molten NaCl (no salt bridge needed; E°cell −4.07 V, so at least 4.07 V); **aqueous NaI** (the ladder of possible half-reactions with every voltage gap; **the pair needing the least voltage runs**: H₂O to H₂ + OH⁻ at the cathode, I⁻ to I₂ at the anode, −0.95 V); the water half-reactions in neutral (0.82, −0.41 V) and acidic (1.23, 0.00 V) solution; **overpotential exception** (Cl⁻ and Br⁻ give Cl₂ and Br₂, not O₂); **electroplating** (Ni on a copper medallion, Ni anode, nitrate solution); **electrorefining** (impure Cu anode, anode sludge of Ag, Au, Pt); **aluminum** (bauxite, cryolite flux, carbon anodes; Alcan at **Kitimat, BC**) | C, D |
| none | **ΔG° = −nFE°cell; ΔG° = −RT ln K; E°cell and K; Faraday's constant and mass from current × time** | D (AP only) |
| none | Nernst equation as a calculation | not in plan |

- **Hebden's KI.** Hebden's worked example is aqueous **NaI**; the plan's KI is the same chemistry (K⁺ and Na⁺ are both
  spectators). In the lab, the cathode side turns phenolphthalein **pink** (OH⁻ made with H₂) and the anode side goes
  **yellow-brown** (I₂), blue-black with starch. That is the "see the inner workings" moment, and pink still only means
  phenolphthalein.
- **The plan's "two closest options" is Hebden's ladder in V.13:** every possible reduction and oxidation is written out
  with the voltage gap between each pair, and the smallest gap is the reaction that runs. It also matches V.10's rule
  (highest reduction, lowest oxidation).
- **No electrode signs.** The AP framework screenshot says labelling electrodes + or − is beyond scope; Hebden doesn't
  label them either. The power supply's terminals keep their + and − in electrolysis drawings (Hebden does).
- **Hebden has no ΔG, K–E° link or Faraday mass work.** Row D's calculations follow the teacher's slides (AP depth).
  Do the students already know ΔG? There is no thermodynamics unit on the AP 12 hub, and Kinetics 1.3 stopped at ΔH. (Open
  question.)

### Hebden exercises by plan row (reference only, not copied into the site)
A: Q1 to Q25 (V.1 to V.6; skip the basic-solution parts of Q19, Q24 and Q25; Q14 to Q18 and the titrations Q26 to Q33
are out) · B: Q34 to Q46 (V.8, V.9), Q47 to Q48 (V.10) ·
C: Q64 to Q76 (molten, aqueous, plating) · D: Q49 to Q56 (V.11), Q57 to Q63 (V.12), Q77 to Q80 (refining, aluminum).

---

## Learning intentions and competencies

The plan's own wording for A and B (typos fixed). **Drafts, marked ✎, for C's competencies and all of D: for the
teacher to edit.** Written in the Kinetics Guide's form: "We will…", competencies named in full.

### A. Rediscover the Redox Table (plan)
LIs:
- We will review how we use the redox table to predict spontaneous vs. non-spontaneous reactions.
- We will review how we write half-reactions, balance half-reactions, and predict whether reactions will occur.
CCs:
- Questioning and Predicting: We will rediscover our curiosities about spontaneous and non-spontaneous reactions as they
  relate to small reactions.
- Questioning and Predicting: We will make observations of redox reactions to understand what we see when these types of
  reactions occur.

### B. Electrochemical Cells (plan)
LIs:
- We will explain the relationship between the physical components of an electrochemical cell and the overall operational
  principles of the cell.
- We will look at how each component of an electrochemical cell (electrodes, solutions in the half-cells, salt bridge,
  voltage / current measuring device) plays a specific role in the overall functioning of the cell.
- We will look at how the operational characteristics of the cell (galvanic vs. electrolytic, direction of electron flow,
  reactions occurring in each half-cell, change in electrode mass, evolution of a gas at an electrode, ion flow through the
  salt bridge) can be described at both the macroscopic and particulate levels.
- We will use our understanding of ΔG and K to see how galvanic (sometimes called voltaic) cells involve a
  thermodynamically favoured reaction, whereas electrolytic cells involve a thermodynamically unfavoured reaction.
CCs:
- Questioning and Predicting: We will formulate hypotheses and predict multiple outcomes as they pertain to the parts of an
  electrochemical cell.
- Planning and Conducting: We will collectively plan, select, and use appropriate investigation methods to learn about the
  inner workings of an electrochemical cell.
- Processing and Analyzing: We will construct, analyze and interpret models and diagrams of electrochemical cells.
- Processing and Analyzing: We will use our previous knowledge of scientific concepts to draw conclusions that are
  consistent with evidence in changing electrochemical cells.
- Applying and Innovating: We will implement multiple strategies to solve problems in real-life applications.

### C. Electrolytic Cells (plan LIs, ✎ CCs)
LIs:
- We will look at the chemical reactions which require energy to function.
- We will understand (using ΔG and K) why some reactions need to use electrical energy to run.
- We will look at the practical applications of using energy to “force” a reaction to happen.
CCs ✎:
- Questioning and Predicting: We will predict the products at each electrode of an electrolytic cell, using every
  half-reaction that could happen.
- Planning and Conducting: We will connect what we see in the electrolysis lab (colour changes, gas, a new coating on an
  electrode) to the half-reactions happening at each electrode.
- Processing and Analyzing: We will compare electrochemical and electrolytic cells and explain why one needs an outside
  source of energy.
- Applying and Innovating: We will design an electroplating cell for a real object.

### D. Redox Applied (✎ all)
LIs ✎:
- We will connect E°cell, ΔG° and K, and use each one to decide whether a redox reaction is thermodynamically favoured.
- We will calculate the mass of metal deposited (or the volume of gas made) at an electrode from the current and the time.
- We will explain corrosion as an electrochemical cell, and look at how we prevent it.
- We will look at how electrochemistry is used in batteries, fuel cells and industry, here in BC and around the world.
CCs ✎:
- Processing and Analyzing: We will use E°cell, ΔG° and K to analyze whether a reaction is thermodynamically favoured.
- Applying and Innovating: We will implement multiple strategies to solve problems in real-life applications.
- Evaluating: We will consider the social, ethical, and environmental implications of electrochemical technologies, such as
  batteries, corrosion and aluminum production.
- Communicating: We will communicate our calculations clearly using unit analysis.

---

## Open questions

### Decided (user, 2026-12-14)
- [x] **One Guide, four Parts** (`guide.html`, Parts 1 to 4 = plan rows A to D), each Part with its own Before we begin.
- [x] **The pick-your-electrodes cell lives in the Guide (Part 2) and as a stand-alone Cell Builder sandbox** on the unit
      hub. One engine for both.
- [x] **Row D at the depth of the teacher's slide:** a short ΔG introduction (the sign says favoured or not), then
      calculations with ΔG° = −nFE°cell, ΔG° = −RT ln K and E°cell = (0.0592 V ÷ n) log K, and the Faraday mass chain.
      **The Nernst equation stays qualitative**, as in Hebden (concentration shifts E; a cell runs down to 0 V at Q = K).
- [x] **No balancing sections (user, 2026-12-14, after Part 5.1 was built): "we actually don't need the balancing half reactions pages for AP Chemistry."** Hebden V.4 to V.6 are out (MAJOR OH⁻, balancing by half-reactions, the oxidation-number method), and so are their practice questions (Hebden Q19 to Q25). This replaces the V.6 extra chosen below. Writing an overall equation from two table half-reactions (matching the electrons) stays, as cells need it.
- [x] **Hebden extras: only V.6, balancing with oxidation numbers, is added.** Out: balancing in basic solution (Part 1 is
      acidic only), redox titrations (V.7), and the ranking-unknown-metals grids (Hebden Q14 to Q18). The 11H spot plate
      still opens Part 1 as review (the plan asks to reuse the 11H material), with no unknown-metal practice built on it.

### Still open
- Nothing. (Electroplating, answered 2026-12-14: "electroplate any metal with copper": a metal object as the cathode in
  CuSO₄(aq), a copper anode.)

### Defaults taken unless the teacher objects
- **Row A opens with the 11H spot plate,** ported into the Guide's look: the five metals and ions the class ranked last
  year, then the same order growing into the full Data Booklet table with E° values. Then reading the table (spontaneous
  iff the reduction on the left is above the oxidation on the right), then MAJOR OH⁻, then balancing with half-reactions.
- **Row B's first sim: Zn | Cu²⁺ ‖ Cu²⁺ | Cu** at standard conditions (1 M, 25 °C), 1.10 V on a generic voltmeter, a KNO₃
  salt bridge (K⁺ toward the cathode, NO₃⁻ toward the anode), electrons in the wire only, the Zn getting thinner and the
  Cu thicker, the blue fading on the Cu side. Click a beaker to zoom to the electrode surface (atoms leaving as ions,
  ions arriving and taking electrons). Then the **pick-your-electrodes** sim: any two metal half-cells from the table (plus
  the hydrogen half-cell on Pt), with the balanced half-reactions under each electrode, E°cell = E°red − E°ox worked out
  under them, and a cell that is set up "backwards" giving a negative E°cell and no reaction.
- Row B also covers, in Hebden's order: the standard hydrogen half-cell; never multiplying E°; E° says nothing about rate;
  surface area doesn't change the voltage; concentration shifts E and the cell runs down to 0 V at equilibrium (Q = K).
- **V.10 (preferred reactions)** opens Row C, because the plan's "closest two" ladder is the same method.
- **Row C:** molten NaCl first (no water, no salt bridge), then **aqueous KI** with the full ladder (KI's K⁺ in place of
  Hebden's Na⁺), then one **overpotential** case (e.g. aqueous NaCl or CuCl₂ gives Cl₂, not O₂), then electroplating.
  The "possible equations" ladder sits under the cell with every voltage gap drawn; the two closest light up.
- **Row D:** the ΔG° / K / E°cell triangle (the teacher's slide, redrawn); the Faraday mass problem as a unit analysis chain
  (`SolUI.ua`), with F = 96 500 C/mol as on the slide; corrosion (Hebden's water drop and rust ring, cathodic protection);
  applications (lead-acid, alkaline cell, H₂ / O₂ fuel cell, breathalyser, electrorefining copper, **aluminum at Kitimat**).
  ΔG°, K and E° work is substitution (as with K); the Faraday chain is unit analysis, crossed out as the last check.
- Practice problems are our own, in Hebden's shape; each Part cites the Hebden question numbers for homework.
- **Colours:** electrons lemon yellow with a minus sign (11H); oxidized orange, reduced teal (11H), always with the word;
  ions in the particle view: cations rose, anions yellow (AGENTS.md); solutions their real colours (Cu²⁺ blue, Zn²⁺ and
  Ag⁺ colourless, Ni²⁺ green, I₂ yellow-brown).
- **First build: the Guide, dev-only** (noindex, no hub tile link, no sitemap), as with Kinetics, Parts 1 and 2 first,
  then 3 and 4, then the Cell Builder. The AP 12 hub tile stays *Coming soon* until the teacher says.
- **Taste pass on the new visuals only** (the suite look is set): the galvanic cell (macro and zoomed), the
  possible-half-reactions ladder, the electrolysis cell.
