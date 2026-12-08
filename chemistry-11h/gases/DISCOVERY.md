# Discovery: Gas Chemistry (Chemistry 11H, Unit 5)

> Capture answers here as we go. No engine or room content until the brief is approved.
> Designpowers lane: **Build** · Mode: **Direct** (emulated in Claude Code, same as `stoichiometry/`, `acids-bases/`
> and `solubility/`).
> Source plan: the teacher's "Gas Laws Plan" PDF (2026-12-07). It links a worksheet, "25 Gas Variables-S.pdf", for the
> Gas Variables lesson: **not yet received**.

---

## Known so far

- **Repo home:** `chemistry-11h/gases/` (folder name proposed). The 11H hub already has a "Coming soon" card for
  **Unit 5 - Gas Chemistry** with a gas-in-a-cylinder animation (piston down, particles crowd, piston up). No pages yet.
- **Carried over from the other suites (plan, first block):**
  - Presentation view, sub-sections, navigation and dark mode, all already built (`assets/suite.css`, `suite-chrome.js`).
  - **Predictions check themselves:** the card turns green, or shows the explanation.
  - **Worked examples = animation + full step-by-step working.** This unit "really focuses on subbing in" for an
    equation.
  - **Practice in its own sections** (ICE Tables model: Example / Your turn), presentation view mostly for the
    teacher's explanations.
  - **New for this unit:** when conditions change between two situations, show **two PV = nRT equations stacked one on
    top of the other**, cancelling what stays the same, to get the combined law for that problem.
  - High-quality animation, things that look real, show over explain in presentation view.
  - Molecule sizes exaggerated; numbers exact.
- **Calculations and AGENTS.md:** a substitution straight into an expression is exempt from the unit analysis layout,
  so the gas law steps are **equation → rearranged → numbers with units substituted → answer**. Any grams ↔ moles step
  (molar mass problems, gas stoichiometry) is still **unit analysis** (`SolUI.ua`, crossing out as the last check), the
  same bridge as Unit 4.
- **Reusable pieces:**
  - Stoichiometry (Unit 4): the whole Guide kit (`st-kit.js`, `st.css`, practice with Example / Your turn and "Show
    the answer", the bridge picture, balance, flasks, `answer-keep.js` hooks). Gas stoichiometry extends its bridge with
    a gas ramp (PV = nRT or molar volume).
  - IMF (Unit 3): `heat.html` / `heat-engine.js` heats a sealed sample and reads out temperature and pressure:
    a starting point for the States of Matter recall and the gas container scenes.
  - Grade 12 Kinetics: `maxwell-boltzmann.html` plots **number of particles vs kinetic energy**. The plan wants
    **number of molecules vs molecule speed**, for one gas at two temperatures and for different gases at one
    temperature: a new graph, the M-B sim's drawing as the starting point.
  - Hub card: the cylinder animation sets the look for "a gas in a container".
- **Numbers:** the BC Data Booklet has atomic masses (one decimal) but **no gas constants, STP or water vapour
  pressures**. Those need the teacher's values (see Open questions), then go in `docs/reference/`.
- **Standing rules:** teacher's voice (`docs/VOICE.md`), no personified particles, spheres not balls, no eyebrow labels,
  no dot grids, no em dashes in student copy, Canadian spelling, IBM Plex Sans for reading, laptop + tablet first,
  Guides checked at 390 px, Before we begin spans the full page, answers stay until the tab closes.
- **Hebden rule:** grade 12 only. This unit is grade 11: content and depth from the plan.

---

## Plan structure as read from the PDF

| # | Lesson | What the plan asks to SHOW | LIs / CCs |
|---|---|---|---|
| 1 | **States of Matter recall** | The variables we can measure for each state. Solids, then liquids, then the gas variables, leading into lesson 2 | 2 LIs (KMT, IMF, visualizing particles; experimental variables) · C |
| 2 | **Gas Variables** | Small student-led sims following the linked worksheet: change a variable, see which are **locked (constant)** and which change (independent vs dependent). Model 1, rigid container: A add gas, B heat. Model 2, flexible container: C add gas, D heat, E lower the outside pressure. Summary: directly vs inversely proportional | 1 LI · AI, E |
| 3 | **Gas Law Summary** | Boyle's, Charles's, Avogadro's laws in sims; **guess the graph shape and the axes**; combine them into the ideal gas law | same LI · AI, E |
| 4 | **Gas law variables practice** | STP; rearranging PV = nRT to find R; five problems taken up together (below) | same LI · AI, E |
| 5 | **Gas stoichiometry** | "LIs and CCs similar to the above"; **come up with two problems** | to draft |
| 6 | **Partial Pressures** | A sim showing the partial pressure equation as ideal gases are added; partial pressure and mole ratio; **extension: non-ideal gases, IMFs changing the pressure**; a couple of questions | 1 LI · PAI |
| 7 | **Collecting gas over water** | Extension of the class lab, to look back on. A sim on partial pressures over water and temperature | 1 LI · P&C |
| 8 | **Kinetic Molecular Theory of Gases** | The four KMT statements (from the plan's slide); number of molecules vs speed for one gas at different temperatures, and for different gases at one temperature; the u_rms equation and how speed changes with T and M; **deviations from ideal behaviour on their own slide** | none given |

### Things in the PDF to tidy at the brief
- **Missing pieces:** no CC for lesson 8 (KMT); no LIs / CCs for lesson 5 (gas stoich, "similar to above"); lessons 2,
  3 and 4 share one LI. Drafts below.
- **Lesson order:** KMT comes last in the plan, after the gas laws, but lesson 1 already reviews KMT. Keep the plan's
  order (KMT of gases as the "why" at the end) unless the teacher wants it earlier.
- **Typos in the problems:** "98,1 kPa" → 98.1 kPa; "34.50C" → 34.5 °C; "125⁰C" / "153ᵒC" written with a proper °.
- **Brand names in problems:** "a bag of Cheetos", "Mile High stadium". The plan's simple problems were kept as written
  in Unit 4; same here unless the teacher says otherwise.
- **The KMT box in the plan** reads like a textbook figure. Write our own four statements with the same meaning.
- **The worksheet** ("25 Gas Variables-S.pdf") is likely a published activity. We build our own sims that follow its
  models and experiments, without copying its text or questions.

### Answers to the plan's problems
Worked out 2026-12-07 with the class constants (decided below): R = 0.08206 L·atm/(mol·K), K = °C + 273,
1 atm = 101.3 kPa (sea level), STP = 273 K and 1 atm. Every kPa is converted to atm before PV = nRT.

| Problem | Law | Answer |
|---|---|---|
| 100.0 mL of air at sea level → Mile High, 83.1 kPa | Boyle's (P₁V₁ = P₂V₂) | **121.9 mL** (and 121.9 mL is the next problem's starting volume) |
| 121.9 mL, 19.0 °C → 34.5 °C | Charles's (V₁/T₁ = V₂/T₂) | **128.4 mL** |
| 18.0 L, 44.4 kPa, 125 °C → STP | Combined | **5.41 L** |
| 3.26 g, 3.00 L, 30.0 °C, 98.1 kPa (0.968 atm), diatomic | PV = nRT, then g ÷ mol | 0.1168 mol · **27.9 g/mol → N₂** |
| 3.23 g, 5.60 L, 153 °C, 101.3 kPa | PV = nRT | a. 0.1602 mol · **20.2 g/mol** · b. **9.64 × 10²² atoms** · c. **neon** |
| Finding R (lesson 4) | PV = nRT at STP | 1 atm × 22.4 L ÷ (1 mol × 273 K) = **0.0821 L·atm/(mol·K)** |

---

## Drafts to fill the gaps (my wording, for the teacher to review)
- **Lesson 5 Gas stoichiometry:**
  - LI: We will use the ideal gas law with mole ratios to predict the volume of a gas made or used in a reaction.
  - Applying and innovating: Implement multiple strategies to solve problems in real-life, applied, and conceptual
    situations (the plan's AI line, carried over).
  - Two problems of our own (e.g. the volume of H₂ from Mg + HCl at room conditions; the volume of CO₂ from burning
    propane).
- **Lesson 8 KMT of gases:**
  - LI: We will use the kinetic molecular theory to explain the gas laws and why real gases are not ideal.
  - Questioning and predicting / Communicating: Formulate physical or mental theoretical models to describe a
    phenomenon (the lesson 1 C line, carried over).
  - Evaluating: Evaluate the validity and limitations of a model or analogy in relation to the phenomenon modelled
    (fits the deviations slide).

---

## Decided (teacher, 2026-12-07)
- **One long Guide**, like the Equilibrium intro (`ap-chemistry-12/equilibrium/guide.html`): one "Before we begin" at
  the top listing every Part's learning intentions and competencies, then the sections in one run. Each plan lesson
  is a Part.
- **Constants:** R = **0.08206 L·atm/(mol·K)**. Pressure in **atm, kPa and mmHg**, 1 atm = 101.3 kPa = 760 mmHg;
  conversions to atm are unit analysis. **K = °C + 273.** **STP = 0 °C (273 K) and 1 atm.** **Molar volume 22.4 L/mol**
  at STP, taught as a shortcut in gas stoichiometry.
- **Extensions:** u_rms = √(3RT/M) shown and compared (how speed changes with T and M, e.g. 4 × the kelvin temperature
  doubles the speed), **no u_rms calculations**. Non-ideal gases and deviations from ideal behaviour with pictures (IMFs,
  molecule volume), **no van der Waals equation**.
- **Gas Variables experiments live inside the Guide**, one small sim per experiment, no separate lab page.
- **Water vapour pressures:** standard values (15 to 30 °C) transcribed into `docs/reference/`, shown beside the
  apparatus on the stage.

## Still open
1. **The Gas Variables worksheet** ("25 Gas Variables-S.pdf"): needed to follow Models 1 and 2 closely. Until it
   arrives, the brief follows the plan's list (Models 1 and 2, Experiments A to E).
2. Same as Unit 4 unless the teacher says otherwise: no hub wiring, stub pages or sitemap entries until asked;
   practice problems our own, plan's problems as written (typos fixed).
