# AGENTS.md — DiSimulations (repo-wide conventions)

These rules apply to every sim in this repo. Project folders may add their own `AGENTS.md`
with more specific build rules; those add to this file, they don't replace it.

## Student-facing copy

- **Write in the teacher's voice: read `docs/VOICE.md` first.** It holds the confirmed voice rules and a
  before → after log of the teacher's own rewrites. When the teacher rewrites copy, add the pair to that log.

- **No personification of particles.** Atoms, ions, molecules, and electrons are not people.
  Don't give them wants, feelings, or agency.
  - "who sticks" → "what sticks"; "who pulls harder" → "which atom pulls the electrons more"
  - Avoid: *wants to*, *likes*, *is happy/greedy/hungry*, *steals*, *shares nicely*, *wins*.
  - Physical verbs are fine: *pulls*, *attracts*, *repels*, *shifts*, *bonds*.
- **Atoms are spheres, not balls**, when describing space-filling or model-kit atoms.

## Grade 12 content: follow Hebden

- **Check the Hebden Chemistry 12 textbook before building or editing anything for grade 12** (user, 2026-11-27).
  That covers everything in `ap-chemistry-12/`. The PDFs are in `private/HEBDEN/` (local only, see Folder layout):
  `Hebden 12 (p1-100).pdf`, `(p101-226).pdf`, `(p227-336).pdf`. Read the chapter for the topic first.
- **Match Hebden on content:** definitions, terms, symbols and notation, the order ideas are taught in, and how
  deep a topic goes. Don't add content past what Hebden covers unless the teacher asks for it.
- **This file still decides how things are shown.** Unit analysis, voice (`docs/VOICE.md`), colours and the other
  rules here apply even where Hebden lays something out differently. Numbers come from the Data Booklet
  (`docs/reference/chem12-data-booklet.md`).
- **Copyrighted: don't copy it into the site.** No pasted passages, figures, scans or textbook questions word for
  word. Write the sim's own copy and examples, consistent with Hebden.
- Reading the PDFs needs poppler (`brew install poppler`) for the Read tool, or `pdftotext`.

## Calculations

- **Show calculations as unit analysis** (user, 2026-11-18). Any calculation that isn't a K calculation
  (K, Ksp, Q, x² / 4x³, ICE tables) or a substitution straight into an expression is shown as unit
  analysis: the given value, then conversion factors written as fractions with the **numerator stacked
  over the denominator**, units (and the substance, e.g. `g NaCl`, `mol OH⁻`) on every value, units that
  cancel struck through with a diagonal line (user, 2026-11-27: a line through the middle hides parts of letters), factors joined by ×. Long chains wrap before a ×, never after it.
- **The crossing out is the last check** (user, 2026-12-03). While a calculation is built step by step, every unit
  stays visible; the units that cancel are struck only on one extra step at the very end. This is automatic for any
  stepper line holding a `SolUI.ua.chain` with struck units (`AbUI.stepper` in `ab-ui.js`, `SolUI.steps` in `sol-ui.js`:
  `.ua-hold` / `.ua-checked` in `ice.css` and `sol.css`), and for "Show the answer" in `StKit.practice` (a last
  "Cross out the units" click). Anything that draws its own working (Guide 3's limiting board, the two-part pH working
  in `ab-guide-3.js`, canvas drawings) adds its own last check. Crossing out in a K expression (algebra, not units) is
  not covered.
- **No formula shortcuts for mole and concentration work.** Don't write `n = m ÷ M`, `c = n ÷ V` or
  `c₁V₁ = c₂V₂`, in worked steps or in body copy. Dilution is a volume ratio inside the chain
  (`0.100 mol KI / 1 L × 50.0 mL / 250.0 mL`).
  - **Exception: dilution walkthroughs** (user, 2026-11-18). Show the moles route first, in unit analysis:
    Cᵢ × Vᵢ gives the moles moved, then those moles over the final volume. Then finish with
    `CᵢVᵢ = C_fV_f` rearranged and worked out, as the same answer in one step. Label the picture the same way
    (CᵢVᵢ and its values under the starting solution). The Solubility Guide's Dilution tab is the model.
  - **Dilution practice answers** (user, 2026-12-02): the "Practice: dilution" problems are answered with
    `CᵢVᵢ = C_fV_f` only: rearranged for the unknown, then the numbers with their units (cancelled units struck through),
    no moles route. A "how much water was added" problem finds V_f this way, then V_f − Vᵢ.
- Solubility builds these with `SolUI.ua` (`frac`, `x`, `chain`) in `ap-chemistry-12/solubility/assets/sol-ui.js`, styled
  by `.ua-*` in `sol.css`. Reuse it rather than writing fractions by hand.

## Visual

- **Fonts for the suites** (user, 2026-11-28). Space Grotesk only on titles, buttons, tabs and section pills
  (`--font-display`); everything students read (explanations, equations, formulas, hints, readouts) is IBM Plex Sans
  (`--font-body`, and `--font-mono`, which is no longer monospace). Set in `assets/suite.css`. Don't switch the
  reading font to Inter: its l and I are identical, so Cl reads as CI. Every page using `suite.css` also loads
  `assets/chem-text.js`, which redraws Unicode sub/superscripts (H₂O, Pb²⁺) in the page font. Labels drawn inside
  a sim (SVG / canvas: atom symbols, beaker marks, axis numbers, readouts) are IBM Plex Sans too, named directly
  in the drawing code; no Space Mono anywhere. It is proportional, so measure label widths
  (`getComputedTextLength`, `measureText`) instead of counting letters. `assets/dev/font-options.html` (opened with
  `assets/dev/open-font-options.command`) compares the options that were tried.
- **No dotted or dot-grid backgrounds** on stages, trays, canvases or pages (user preference, 2026-11-10).
  Plain surfaces only.
- **Learning intentions and curricular competencies span the full page** (user, 2026-11-27). Any Before we begin /
  briefing block that lists them runs the full width of the page, with the two lists side by side, and the
  simulation stage only starts below it, beside the first section after it. While scrolling, the block hands the stage
  to that first section so it is already loaded. Presentation view still shows the block as its own slide.
  Solubility's Guide and the Acids and Bases review are the models.
- **Every Guide has the same three basics** (user, 2026-12-08). Presentation view on the P key (and the "Presentation
  view" toggle in the top nav), a dark mode (`assets/theme.js` and its sun / moon keycap), and a simulation stage wider
  than the text: 0.85 : 1.15, set once for every Guide on `.guide-layout` in `assets/suite.css` (Solubility's
  `.part-body` matches it). Don't narrow the stage in a suite's own CSS. Canvas drawings first made for a white stage
  take their ink and panel colours from `assets/canvas-ink.js`; ink drawn on a light object (an ion's label, a mark on
  the glass) stays dark in both themes. Check a Guide with
  `assets/dev/guide-consistency-check.html?page=<guide path>` through `.claude/scripts/run-page.sh`.
- **Inside the stage: stack, don't split, except worked examples** (user, 2026-12-10; worked examples 2026-12-16).
  A Guide's stage reads top to bottom: the given (the balanced equation, the problem) large and centred in the top
  strip, the picture in the middle across the full width, then the question cards, choices or demo equations under it.
  Short questions under a picture sit in one row (`cols-2`, `cols-3`) so the picture keeps the room. Kinetics Guide 1
  is the model.
  - **Worked examples happen on the side.** A worked calculation that fills in line by line puts the question across
    the top, the picture on the left and the working on the right, so every line stays in view as it is written
    (stacked under the picture, the first lines scrolled away in presentation view). The Thermochemistry Guide's
    `example()` (`chemistry-11h/thermochemistry/assets/thermo-guide.js`, `.th-side` in `thermo.css`) is the model: it
    adds `is-side` to the grid and moves the working into the right column. The page view and narrow screens still
    stack. Older Guides that still stack their worked examples change when the teacher asks.
  - Everything else stays stacked: no picture beside a column of question cards or choices.
- **Guides on narrow screens alternate text and simulation** (user, 2026-11-27). At 860 px and under (phones and
  tablet portrait) each section's text is followed by its stage, then the next section's text, instead of the stage
  sitting at the top while the text scrolls under or away from it. `assets/guide-inline.js` does this for every
  Guide: it moves the one stage into a slot under the section in view and leaves a still copy in the slot it left.
  A new Guide hooks into it the same way (see the comment at the top of the file); check it with
  `assets/dev/guide-inline-check.html?page=<guide path>` through `.claude/scripts/run-page.sh`.
- **No slide starts blank** (user, 2026-12-16, first asked for Thermochemistry, then every Guide). When a Guide section
  opens, its stage already shows its picture: the systems, beakers, graphs with their readings, the table, the first
  item of a list. Next step only adds to it (an animation, a label, the next item, the answer); it never brings in the
  picture itself. Where items come in one at a time, the first is there from the start. A worked calculation that
  shows only its question until Next step is fine (see below), and so is a blank drawing pad. Kept as they were
  (user, 2026-12-16): Kinetics "What is a rate?" opens on the question alone, and the AP Acids and Bases charts
  (the Ka ladders, the Ka against Kb bars) start empty and fill in by step.
- **Worked steps: no explanations by default** (user, 2026-12-07). Clicking through a worked example fills the ICE
  table and the working lines only; the teacher explains in class. Each step's note sits behind a "Show full
  explanation" checkbox under the stage (off by default, in both views, remembered in the browser), for students
  working on their own. The ICE Tables page (`equilibrium/assets/ice-guide.js`) and the Solubility Guide (`setFull` in
  `solubility/assets/guide.js`) are the models.
- **Practice sets: questions and "Show the answer" only** (user, 2026-12-07). A practice section lists its questions,
  each with a "Show the answer" button under it: no answer boxes, Check buttons or choice buttons. Students work in
  their notebooks and the class checks the answer together. The typed version was hard to read and too busy. The answer
  must read from the back of the room in Presentation view: large type, full-size fractions, set apart from the
  question. `StPractice.render(host, items, { show: true })` (or `practice(items, { show: true })` in StKit) does this,
  styled by `.st-prac.is-show` in `st.css` and `sol.css`. The answer still opens one line at a time and ends with the
  "Cross out the units" click. A choice question lists its choices as plain text and the answer names the right one with
  its reason. Every practice set in the Solubility Guide works this way (1.2 and the four Your turn sections are the
  models). The Chemistry 11H Guides still have typed answers until the teacher asks to switch them.
- **Answers stay until the tab is closed** (user, 2026-12-07). A student who answers a question, moves to another
  section and comes back (or refreshes) finds their answers, marks and "Show the answer" lines as they left them.
  Questions only: worked-example steppers start from the first step again. `assets/answer-keep.js` does this with
  sessionStorage, so the next student on a shared device starts fresh. A Guide that rebuilds its stage calls
  `keep.close()` before clearing it and `keep.open(sectionKey, roots)` after building it (see the comment at the top
  of the file); every Guide in the repo is hooked in. Check it with `assets/dev/answer-keep-check.html?t=<guide>`.
- **No "AI-tell" eyebrow labels** (user, 2026-11-17; students noticed it). Don't put a small capitalised,
  letter-spaced or mono label directly above a regular heading (e.g. a `.beat-kicker` / `.mod-num` /
  `.briefing-num` line over an `h2`). Students read this as AI-generated. If the label carries information,
  fold it into the heading ("Part 2: Q vs Ksp"), the body, or the navigation chrome instead.
  All suites were cleaned on 2026-11-17 (hub card labels, Guide section labels, briefing titles).
  Small labels over a *list or paragraph* (e.g. "Learning intentions" in a briefing) are a separate case, left as is.
- **Ion, acid and base colours** (user, 2026-11-17). Cations rose `#f06a84`, anions yellow `#ffd257`, each
  labelled with symbol + charge. Acids (H⁺ / H₃O⁺) red `#d62828` (user 2026-11-27, was magenta `#c2347a`: changed so
  pink only ever means phenolphthalein), bases (OH⁻) violet-blue `#5b5fd6`:
  they never use the plain cation / anion colours. Neutral products such as H₂O are pale grey `#e4ebf3`.
  Ions inside a solid take the solid's real colour; a yellow solid is a paler yellow than the anion yellow
  (PbI₂ `#f6e39a`, user 2026-11-20), so solid and dissolved never look alike. Tokens live in `ap-chemistry-12/solubility/assets/sol.css`; the
  acids and bases unit reuses them.
- **Heat is always red** (user, 2026-12-15, Thermochemistry). Heat is drawn as red heat waves (light `#e0301e`, dark
  `#ff5a3c`) that always move **toward whatever absorbs it**; each wave has a small head so the direction reads in a
  still frame. No blue for "energy in": one heat colour, the direction carries in or out. `chemistry-11h/thermochemistry/
  taste-directions.html` (`heatWave`) is the model.
- **Lab equipment references** (user, 2026-12-02). Look at `private/design-refs/` before drawing glassware or a
  balance in a sim. The images are the teacher's picks from the web: reference only, never copy them, trace them or
  put their branding (LabSolv) into the site. What to take from each:
  - `beaker.jpg`: clear glass with a faint blue-grey tint and a dark outline, rounded bottom corners, a rim ellipse
    with a pouring spout, graduations with numbers up one side, one white shine streak, a brightly coloured liquid
    whose surface is a lighter ellipse.
  - `volumetric-pipette.png`: simple and clean. A straight top tube with one mark line, an oval bulb, a long stem
    tapering to a point.
  - `balance.jpg`: take the shape, not the colours. A flat, friendly look: a body a little narrower at the top with a
    band along its base, a light flat pan on a short post, a pale display with diagonal glare streaks and dark digits,
    dark feet, a soft shadow on the bench. Colours are the class lab's balance (user, 2026-12-02): a blue body, an orange
    base band and two orange keys beside the display, a steel pan.
  - `volumetric-flask.png`: tall and slender. A teardrop bulb, widest near the flat base, that narrows smoothly into
    a long neck with no shoulder corner. One ring mark on the neck, a ground-glass collar at the top, a round
    stopper. (The reference has the volume printed on the bulb; ours doesn't, see below.)
  - `dropper-bottle.png` (user, 2026-12-03): the class's plastic dropper bottles, used for the solutions in a lab. A
    frosted white plastic cylinder with rounded shoulders, the solution showing through it, a white screw cap with fine
    vertical ridges and a short tapered nozzle. Not glass and no rubber bulb. `StDraw4.bottles` (`st-draw-4.js`) draws it.
  - **No numbers on glassware** (user, 2026-12-02): graduation marks only, no printed volumes, so one drawing works in
    any sim. A volume the students need goes in a caption under the glassware.
  - The Unit 4 drawings follow these: `StDraw.beaker` and `StDraw.balance` (`chemistry-11h/stoichiometry/assets/st-draw.js`),
    `StDraw2.flask` and `StDraw2.pipette` (`st-draw-2.js`). Reuse them, or copy them as the starting point.

## Check-in rooms

Each unit gets a Pre-Knowledge Check-In and a Post-Learning Check-In (user, 2026-12-25). Questions are written and reviewed in
`docs/CHECK-INS.md` before a page is built. That file is public: nothing from a real test goes in it (tests stay in `private/tests/`).

- **One engine, one data file per unit.** `assets/checkin.js` and `checkin.css` run every room; `assets/checkin-tools.js` holds the drawn
  tools. The Thermochemistry Pre check-in (`check-in.html`, `assets/thermo-checkin-data.js`) is the model.
- **Answer boxes and choices are allowed here.** This is the one exception to "Practice sets: questions and 'Show the answer' only":
  the rooms need answers to recommend what to redo. Guides stay as they are.
- **Pre check-in:** nothing is marked until the end, every question has “I’m not sure yet”, it isn't for marks and it never locks the
  unit. Results are a bench of tools, each coloured in by half for every right answer (user, 2026-12-26), then the exact Guide
  sections to redo, then “See my answers”. Results stay with the student: Copy and Print, no names, nothing sent.
- **Post check-in:** `assets/checkin-post.js`; `final-practice.html` with `assets/thermo-post-data.js` is the model. Part A is marked on
  Check, with the working. In multiple choice the right option is highlighted in the list, not written below (user, 2026-12-26). Part B is written (or done in a notebook), compared with a sample answer and ticked off by the student;
  nothing written is marked for them. Results give at most two links per competency.
- **Bonding and IMF end in a creative project, not a test** (user, 2026-12-26), so their Post rooms get ready for the project.
- Eₐ is `E<sub>a</sub>` in page text: the fonts have no subscript a.
- **Check** with `dev/run.html?page=check-in.html&test=checkin-test.js` (Post: `page=final-practice.html&test=final-practice-test.js`) through `.claude/scripts/run-page.sh`: every answer
  recalculated, whole runs played through, every link opened, 390 px.

## Folder layout

The folders mirror the site (user, 2026-11-25): one folder per course hub, one subfolder per unit, sims inside.

- `ap-chemistry-12/` → `kinetics/` (hub + `guide-1.html`, `rate-laws/`, and `sandboxes.html`, which lists the three sandboxes:
  collision theory, the KE distribution (`maxwell-boltzmann.html`) and Beer's law),
  `equilibrium/` (intro suite + `le-chatelier.html`; `sandboxes.html` lists the two sandboxes, `sandbox.html` (vessel) and
  `rate-sandbox.html` (rates, the lava lamp shared with the Guide through `assets/eq-lava.js`)), `solubility/`, `acids-bases/` (hub + `titration.html`),
  `electrochemistry/` (hub + `guide.html`).
- `chemistry-11h/` → `atomic-structure/` (Unit 1), `bonding/` (Unit 2), `imf/` (Unit 3), `stoichiometry/` (Unit 4), `gases/` (Unit 5, one
  Guide), `thermochemistry/` (Unit 6: hub with `check-in.html`, `guide.html`, `final-practice.html`).
- `other/` → sims outside a course (`bc-tides.html`).
- `assets/` at the root holds files several suites share: `suite.css` and `suite-chrome.js` (the shared suite
  chrome), `courses.css`, `home.css`, `section-jump.js`, `guide-inline.js` (Guides on narrow screens), `answer-keep.js` (answers that stay), `theme.js` (dark mode) and
  `canvas-ink.js` (canvas colours that follow it). A suite's own `assets/` holds only its own files.
- `private/` is git-ignored and local only (e.g. `private/HEBDEN/`, the Hebden 12 textbook PDFs). Use it for
  reference while writing content (see "Grade 12 content: follow Hebden"), but never link to it, copy files out of it into the site, or un-ignore it.
- A new unit or sim goes in its course folder, gets a card on that hub, and an entry in `sitemap.xml`.
- **Moving a public page changes its URL.** Update every link to it, its canonical / `og:url` / JSON-LD URLs and
  `sitemap.xml`, and add the old path to the redirect list in `404.html` so old links and bookmarks still work.

## Hosting & search

- The site is served by **GitHub Pages** at `https://atomicsimulations.ca/` (see `CNAME`). No build step.
- Every public page's `<head>` carries: a descriptive `<title>` (`Topic Simulation | Course`),
  `meta description`, an absolute `canonical` URL, Open Graph / Twitter tags, and a JSON-LD
  `LearningResource` block. Copy them from an existing sim when adding a page.
- **Google Analytics** (user, 2026-12-09; property G-R43GYK8H48). Every public page carries the Analytics snippet
  just above the tab-icon links: copy it from `index.html`. It loads only when the hostname is atomicsimulations.ca,
  so local copies and dev checks aren't counted. Dev-only (noindex) pages don't get it.
- Every page (public or dev-only) links the water-molecule tab icon just before `</head>`:
  `/assets/icons/favicon.svg`, with `/assets/icons/favicon-32.png` and `/assets/icons/apple-touch-icon.png` as fallbacks.
- Add each new public page to `sitemap.xml`. Dev-only pages (taste passes, screenshot harnesses)
  get `<meta name="robots" content="noindex, nofollow">` instead.
