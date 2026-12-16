# Design State: Intermolecular Forces (Chem 11H)

_Last updated: 2026-12-15 (Sandbox hidden section: solubility lab)_

## Brief
- **Problem:** IMF-naive Chem 11H students need a clarity-first pre-load (Guide → Sandbox → Heat) that teaches force names and gives discussable observations - without runaway physics or a worksheet.
- **Primary persona:** Chem 11H student with intra/shape/EN/polarity only; laptop class pre-load before discussion.
- **Success metric:** Named forces from Guide; readable capped Sandbox; Heat individual→compare yields discussion fodder; LI/SC addressable.
- **Brief document:** `docs/designpowers/briefs/2026-10-16-intermolecular-forces.md`

## Personas
_Inclusive-personas not yet run - primary user captured in brief._
- Chem 11H pre-load student - IMF-naive, intra-ready, laptop-first

## Design Principles
1. Clarity over physics theatre - readable capped motion; no runaway MD
2. Name once, then go quiet - Guide names; Sandbox/Heat protect discovery
3. Pre-load, don’t pretend mastery - discussable experience; no gates/scores
4. One kit, three jobs - shared roster/clouds; three distinct rooms
5. Meaning without colour or pointer - signs, keyboard, reduced-motion

## Taste Profile
- **Direction:** Toy Box: squishy model-kit molecules on a bright studio tray; playful, tactile, game-like; stage is the hero
- **Quality level:** Production (class-ready pre-load)
- **Key references:** Apple-style product pages (pacing for Guide scroll); molecular model kits
- **Charge convention:** red = δ+ / positive, yellow = δ− / negative, for signs and clouds alike; reserved, never used for chrome
- **Atoms:** traditional model-kit hues, stylised (coral O, periwinkle N, slate C, white H…)
- **Type:** Space Grotesk (UI/display) + Space Mono (labels, formulas, numbers)
- **Aesthetic principles:** charge colour is sacred; toys not diagrams; stage brightest surface; tactile ink-on-white chrome; mono = measurement/name
- **Taste document:** `docs/designpowers/taste/2026-10-16-intermolecular-forces-taste.md`

## Decisions Log

| Date | Agent | Decision | Rationale |
|------|-------|----------|-----------|
| 2026-10-16 | user + discovery | Approach B: three rooms, shared kit | Guide teaching ≠ Sandbox quiet ≠ Heat properties |
| 2026-10-16 | user + discovery | Free hub navigation, no gates | Pre-load flexibility |
| 2026-10-16 | user + discovery | Sim carries teaching | No companion worksheet |
| 2026-10-16 | user + discovery | 2D + fake-depth space-filling; no orbit camera | Prior 3D camera failed |
| 2026-10-16 | user + discovery | Soft capped dynamics; LDF = pulse | Prior build flew off-screen; clarity > MD |
| 2026-10-16 | user + discovery | Roster locked (Ne…glucose + octane + CH₃OH…) | Cover all IMF types + bulk stories |
| 2026-10-16 | user + discovery | Heat: individual then compare | Discovery then contrast |
| 2026-10-16 | user + discovery | Chem 11H hub; fresh visual identity | Course placement; not clone prior sims |
| 2026-10-16 | design-discovery | Brief approved end-to-end | Section-by-section sign-off |
| 2026-10-16 | design-strategist | Five principles + experience map + trade-offs approved | Guides all later craft |
| 2026-10-16 | writing-design-plans | 9-task plan approved | Ready to execute; taste optional before Guide UI |
| 2026-10-16 | design-builder | Task 1: suite hub, room stubs, Chem 11H link, starter chrome | Structure before kit/engine |
| 2026-10-16 | user + builder | Kit options A3/B3/C3/D2 | Hybrid pairs; LDF tiers; simplified vs heatRich; two files |
| 2026-10-16 | design-builder | Task 2: molecules.js + pairs.js | Shared roster + resolve() for all rooms |
| 2026-10-16 | design-builder | Task 3: imf-engine.js + sandbox wire-up | Soft capped 2D; drag + keyboard buttons; no force labels in Sandbox |
| 2026-10-16 | user + builder | Divergent void-lab look; fix approach lerp; tetrahedral H₂O clouds | Break from DiPietro chrome; interactions were too weak |
| 2026-10-16 | design-builder | Engine rebuilt on charge sites (δ+ atoms, δ− lone pairs, ion charge) | Old spring had inverted sign (pushed pairs to corners); no real repulsion or orientation dependence |
| 2026-10-16 | design-builder | Overdamped motion (no momentum) + speed/spin caps + walls; repulsion twists more than it travels | Like charges visibly push, then the pair turns and re-meets - never flies off (max push 8 units across 78 pairs × 8 poses) |
| 2026-10-16 | design-builder | LDF = atom–atom contact pull (polarizability-weighted); fluctuating δ± cloud that falls into step when two nonpolar molecules touch | Contact area + size drive strength; LDF reads as distinct from fixed polarity |
| 2026-10-16 | design-builder | Induced dipole = per-atom pull toward stronger field; partner's cloud shifts colour + faint δ± | Dipole–induced and ion–induced read without labels |
| 2026-10-16 | design-builder | H-bonds one-to-one per acceptor atom; H₂O lone pairs drawn as projected tetrahedral pair (front + back lobe up the bisector) | Produces textbook linear O–H···O instead of a 2D "double handshake" |
| 2026-10-16 | design-builder | Teaching overrides on top of site model: ion–dipole ×1.6, H-bond ×1.7 attraction; polar pairs' LDF fades when dipoles push | Keeps median strength order ion–dipole > H-bond > ion–induced > dipole–dipole > dipole–induced > LDF |
| 2026-10-16 | design-builder | Sandbox feedback: dotted pull bridges, dashed push arrows, cloud lean, plain-language live status ("Pulling together" / "Pushing apart") - no force names | Visible interaction feedback without breaking principle 2 |
| 2026-10-16 | design-builder | Sandbox: Turn A / Turn B quarter-turn buttons | Keyboard path to test orientation |
| 2026-10-16 | design-builder | pairs.js: ion + nonpolar → "Ion–induced dipole"; Na⁺ + Na⁺ → "Like charges repel" | Previous rule mislabelled both as London dispersion |
| 2026-10-16 | user | Next step = taste pass before Task 4; Ion–induced dipole gets its own Guide beat | Lock the identity before building Guide UI |
| 2026-10-16 | user + design-taste | Toy Box direction chosen over Arcade and Keynote (live comparison page) | Playful/tactile, stage as hero, technical type |
| 2026-10-16 | user | Charge colours: red = δ+, yellow = δ−, same rule for signs and clouds | One convention everywhere; replaces coral/teal |
| 2026-10-16 | user | Atom colours: traditional model-kit hues in stylised "trendy" versions | Familiar from kits, fresher look |
| 2026-10-16 | design-taste | δ signs drawn as ink-outlined pills; O shifted to coral; pull/push feedback in ink (shape-coded) | Yellow text is unreadable on white; O must not read as δ+ red; keep red/yellow reserved for charge |
| 2026-10-16 | user + builder | H-bond donors dock onto the acceptor's lone pair, not its O/N/F atom: δ− charge moved out into each lobe; along a lone-pair direction the lobe is the contact surface (LOBE_REACH 8); front lobes drawn over atoms in yellow with gold Lewis electron-pair dots | "H is attracted to the valence electrons that make the O δ−." Measured: donor H settles within ~2–14° of the lone-pair axis; 78 pairs × 8 contact-gap poses all touch except Na⁺–Na⁺ (repels); strength order unchanged |
| 2026-10-16 | user + builder | Two small H-bonders (water, NH₃, HF, CH₃OH) form ONE H-bond: the strongest H···acceptor link is primary (sticky); once it is nearly docked, ring (reverse) links and second-H links drop to 10%; glucose (several acceptor atoms) exempt; one bridge line per H–acceptor pair | Water had settled into a two-H "bifurcated" contact with the oxygens 7–12 units apart. Now 1 H-bond in 8/8 poses, O–O clearance ~20; all 78 pairs × 8 poses touch except Na⁺–Na⁺; strength order unchanged |
| 2026-10-16 | user | No δ+/δ− tags in the Sandbox (engine `showDeltas` option / `setShowDeltas`, default on for Guide); clouds, lobes and charge colours still carry polarity | Tags belong to Part 1 teaching; Sandbox stays observational. Ion "+" on Na⁺ kept (real charge, not δ) |
| 2026-10-16 | design-builder | Engine default theme = Toy Box (`DEFAULT_THEME`, `opts.theme`, `setTheme`); suite.css rewritten to Toy Box tokens; fonts Space Grotesk + Space Mono on all rooms | Identity applied suite-wide |
| 2026-10-16 | design-builder | Guide Tasks 4–5: scroll beats + sticky stage; force labels on (except intro); δ signs on; CH₄↔Br₂ LDF compare; ion–induced Na⁺·CH₄ override | Name once in Guide; Apple-style pacing |
| 2026-10-16 | design-builder | pairs.js teaching overrides for `ch4\|na` and `na\|ne` → Ion–induced dipole | Guide beat 3 canonical demos |
| 2026-10-29 | user + builder | Heat solo (Task 7): sealed particle jar, pressure gauge = vapour pressure in the jar, heat/cool hot-plate slider (fixed power, so melting/boiling plateaus show), curated roster Ar · CH₄ · HCl · Br₂ · H₂O · octane | Real mp/bp/ΔHfus/ΔHvap in molecules.js `heat`; one heat capacity for all; Clausius–Clapeyron vapour; jar sized so liquid is gone at bp (1 atm). Particles picture the state, not MD |
| 2026-10-29 | user + builder | Water lone pairs as tetrahedral "rabbit ears" with depth (90° ± 40°: left one into the page, smaller and behind O; right one out of the page, larger) instead of both up the bisector; lone-pair molecules get a lobed cloud (soft union of atom + lone-pair lobes) instead of the teardrop | Reads as a tetrahedron. Measured: H₂O·H₂O still docks in 8/8 poses (O–O ≈ 62, H ≈ 23° off the lone-pair axis, was 18°); every H₂O pairing still settles touching |
| 2026-12-04 | user + builder | Dark mode on all four rooms via the shared `assets/theme.js` keycap: `ImfEngine` follows the page (`DARK_THEME`: dark tray, white ink and bridges, pale atom rim so C stays visible); Heat jar / plate / gauges / graph have dark palettes; hub tile art moved to classes | Students asked for dark mode site-wide; atom and δ± charge colours never change between themes |
| 2026-12-04 | user + builder | Guide: P toggles presentation view (button renamed "Presentation view", as in the other Guides); stage takes the larger column (0.85fr text : 1.15fr stage, `.imf-guide` in `assets/suite.css`) and grows to fit the screen, up to 520 px tall | Matches the newer Guides; molecules read about 1.7× larger beside the text |
| 2026-12-07 | user + builder | Room 4, Crystal Structures Guide (`crystals.html`, `assets/crystals.js` stage, `assets/crystals-guide.js`, `assets/crystals.css`): ionic, covalent, molecular, metallic, alloys (substitutional / interstitial), glass, then a comparison. Brief text; every crystal gets the same three tests on the stage: **Hit it** (hammer), **Heat it** (thermometer to the melting point), **Test conductivity** (battery, electrodes, bulb), each result shown on its button | User: "brief, and SHOW the properties more than anything else". Same tests everywhere so students compare like with like |
| 2026-12-07 | builder | What each test shows: ionic layer shifts by one ion so like charges line up (push arrows), then splits; covalent no dent; molecular crumbles; metal layers slide (bends); alloys snag (Zn bigger, C in the gaps). Melting: molecules stay whole (solid lines stay, dashed IMF lines go); CO₂ sublimes at −78 °C; glass sags over 1200–1700 °C, quartz melts at 1713 °C. Ionic conducts only once melted (ions drift to the electrodes); metal electrons drift as a solid | The property, and the reason for it, is visible without reading |
| 2026-12-07 | builder | Ions rose / yellow (AGENTS ion colours), metals in their own colours with the + under the symbol (beside it read as an ion charge, Cu⁺), atoms in the kit's model-kit hues. Quartz and glass are one Voronoi network generator (lattice seeds → honeycomb, scattered seeds → rings of 5–8) | One picture language with the rest of the suite; glass is visibly "the same network, jumbled" |
| 2026-12-07 | builder | IMF hub now four tiles (`.path.path-4`: four across ≥ 1100 px, two below, one on phones); Crystal Structures added to every room's switcher and to `sitemap.xml` | Fourth room |
| 2026-12-07 | builder | Crystal Structures refinements: melted and sublimed particles are pushed apart each frame (whole bodies, so molecules stay whole) and kept inside the crystal's box, so NaCl / I₂ / CO₂ / metal labels never hide under each other and molten ions stay off the electrodes; labels drawn above the electron dots; tile text grows on narrow stages (about 10 px on screen, two columns, fitted to the widest line); Covalent, Molecular, Metallic and Glass text follow the Ionic section's pattern (Particles / Held together by / Why… / Conducts / In the simulation…) | User liked the start of the Guide (overview + Ionic): "keep refining" |
| 2026-12-15 | user + builder | Sandbox hidden section: the solubility lab, replayed (`assets/mix-lab.js`, `assets/mix-lab.css`, markup + controller in `sandbox.html`). An invisible 56 px square in the bottom-left corner opens it (no icon, not in the tab order); six mixtures (water + salt, water + iodine, paint thinner + iodine, water + paint thinner, + glycerin, + iodine). Each beaker plays by itself; marked spots zoom the whole stage into the molecules, forces drawn as dotted bridges and named once per kind with δ labels. Paint thinner = decane (teacher's pick). The screen "dissolve" on the way in is the teacher's own animation, still to come: `window.imfDissolve(done)` hook. `dev/mix-lab-check.html` (scenes + page flow), `dev/mix-lab-sheet.html` (beaker contact sheet); `sandbox.html?lab=N&t=s&still&zoom=key&settle=s` for screenshots | Answers for the class's solubility lab, out of sight of the Sandbox's no-force-names rule. Zoomed views: a many-molecule version of ImfEngine's overdamped charge-site model; crystals pinned, a surface particle towed out every few seconds. Demo 6 stirs with a rod so the iodine (denser than both liquids) reaches the thinner layer: check against the lab |
| 2026-12-15 | user + builder | Solubility lab refinements: zoomed crystal views open with some ions / I₂ already dissolved and release a particle every ~1.5 s (was 2.6–2.8 s); salt and iodine-in-thinner beakers finish in ~15 s (was ~25 s); beakers redrawn after the reference (lip band and spout, heavy base, spine graduations, cylinder shading, surface ellipse and meniscus), shared by the big beaker and the one poured from (its liquid stays level as it tips); a steel scoopula whose heap empties crystal by crystal; salt as small cubes, iodine as shiny flakes; paint thinner tint cut to the faintest yellow | Teacher: "it all needs to be happening a bit quicker", "the beakers and scoopulas can look way better", thinner "way too yellow" |
| 2026-12-07 | user + builder | Crystal Structures, round 2. **Ionic:** the cleavage runs up and down under the hammer: the hammered block drops by one ion, like charges face across the crack (push arrows), the block tips away; the stage crystal is 4 rows so the dropped block fits. **Covalent:** diamond and graphite are drawn from real 3D positions, turned and flattened, further atoms smaller and paler (diamond: sp³ tetrahedral network seen along a cube diagonal; graphite: three sp² sheets tipped toward us, the gap between them drawn over twice its real size so rings show, dashed London lines for the nearest row, no letters on its small atoms, electrons moving within each sheet, hit = top sheet slides off, sublimes at about 3650 °C, conducts as a solid). Quartz unchanged. **Molecular:** ice (hexagonal, every O–O link holds one H; half the molecules have one H pointing up out of the picture, drawn short; starts at −20 °C) and sugar (sucrose: glucose six-ring + fructose five-ring, only O–H hydrogens drawn, H-bond dashes H to O, melts at 186 °C). **Metallic:** electrons yellow (negative-charge yellow) with a dark rim, each wandering straight across the whole crystal and wrapping, over a drifting yellow haze behind the ions; dots and haze move with the layers that slide | User asked for each, 2026-12-07 |
| 2026-12-07 | user + builder | Crystal Structures, round 3. **Molten salt is a liquid:** once melted, each ion has its own place and velocity (`liquidStep`), wanders, bounces off the walls and slides past the ions it meets (the overlap push from `spread` is fed back into its path); like charges push apart and opposite charges pull together at short range, so the melt stays mixed; in the circuit + ions drift toward the − electrode and − ions toward the + (no wrap-around, which had put Na⁺ by the + electrode); cooling blends back to the lattice. **Pure metals bend:** the hammer lands in the middle and the crystal curves into an arc; each layer keeps its spacing along its own curve, so neighbouring layers slip past each other; electrons and haze bend with it. Alloys keep the snag | User: salt should be “even more liquid… sliding past one another”; metal should “show more of a bend than a slide” |
| 2026-12-07 | user + builder | Diamond and graphite turn: drag (mouse or pen; a finger turns side to side so the page still scrolls, `touch-action: pan-y`) or arrow keys when the picture has focus (the keys don't reach the presentation-view handler). Each is now a compact piece so it fits at any angle: a cube of diamond (bond 44 px) and three graphite plates (sheet gap drawn 3.8 bond lengths, not 2.36), centred 12 px above the box middle; `project3D` re-places, re-sizes, re-fades and re-orders the atoms on each turn; only the nearest diamond atoms carry a C. Reset clears a crystal's results too | User asked for both, 2026-12-07 |
| 2026-12-07 | user + builder | Diamond and graphite get a one-carbon panel, top right of the stage (the piece moves 36 px left to make room): the carbon circled in the crystal and the carbons bonded to it, with the angle (109.5° / 120°) and the shape's name (tetrahedral / trigonal planar). Diamond shows the tetrahedron's edges; graphite fills the flat triangle. The panel starts from its own clearest view (one bond straight up; the sheet seen from above, a little perspective) and turns by as much as the crystal. Not called a unit cell: the true unit cell is the repeating box, this is the bonding around one atom. On a wide stage (full screen, presentation view) the panel sits in the empty band left of the picture, half way down, and the crystal moves back to the middle (`placeCell`, on show and on resize; it may reach into the picture up to x 84, so a laptop's narrower bands are enough). Atoms with fewer than two bonds inside the piece are trimmed, so no corner carbon floats on its own. The overview and Compare tiles show the same diamond piece as the stage, scaled down (a smaller cut trimmed away to nothing). Diamond's start view is down the six-carbon-ring channels; a label hidden behind a nearer atom no longer shows (two overlapping C's read as €) | User asked for a “unit cell” view to show tetrahedral vs trigonal planar, 2026-12-07 |

## Open Questions
- [x] Part 1 Guide beat list per force type
- [ ] Heat: when does Compare appear (always vs after first sample)? - user
- [ ] Phase-change / vapor-pressure visual language in Heat - strategist / lead
- [x] Fonts - Space Grotesk + Space Mono (taste pass)
- [x] Look approval - Toy Box locked (taste pass)
- [x] Ion–induced dipole - own Guide beat (user)
- [ ] Inclusive personas formal pass - optional later
- [ ] Guide playtest / designpowers critique - optional before Sandbox polish

## Artefact Index

| Artefact | Path | Status |
|----------|------|--------|
| Discovery notes | `DISCOVERY.md` | Complete |
| Brief | `docs/designpowers/briefs/2026-10-16-intermolecular-forces.md` | Approved |
| Strategy | `docs/designpowers/strategy/2026-10-16-intermolecular-forces-strategy.md` | Approved |
| Personas | - | Pending |
| Plan | `docs/designpowers/plans/2026-10-16-intermolecular-forces-plan.md` | Approved |
| Taste | `docs/designpowers/taste/2026-10-16-intermolecular-forces-taste.md` | Approved |
| Taste comparison (dev page) | `taste-directions.html` | Reference only - not linked from hub |
| Crystal Structures screenshot harness (dev) | `dev/crystals-check.html` | Dev only: opens the Guide at a section, presses its buttons, `?frames=timer` so animations run headless |

## Design Debt Register

_Items: 6 | Critical: 0 | Oldest: 2026-10-16_

| ID | Date | Source | Severity | What | Who is affected | Suggested fix | Status | Notes |
|----|------|--------|----------|------|----------------|---------------|--------|-------|
| DD-1 | 2026-10-16 | builder | Minor | Sandbox exposes `window.__imfStage` and engine has `debugRun` test hook | None (dev only) | Remove `__imfStage` before ship; keep `debugRun` or move to a test page | Open | Used for the 78-pair stress test |
| DD-2 | 2026-10-16 | builder | Minor | Engine geometry lives in imf-engine.js, not molecules.js `layout.simplified` | Future maintainers | Fold GEOM into the kit when Heat needs heatRich drawings | Open | Principle 4 (one kit) - data duplicated |
| DD-3 | 2026-10-16 | builder | Minor | δ labels can still collide with each other (not with atoms) in tight poses | Low-vision readers | Label-vs-label avoidance pass | Open | Seen briefly in HCl head-to-head |
| DD-4 | 2026-10-16 | builder | Minor | HCl–HCl pull (0.22) < Br₂–Br₂ (0.35) - matches real BPs but may surprise if Guide says "dipole–dipole > LDF" | Guide copy | Guide wording: "for molecules of similar size" | Open | Not a bug - copy guard |
| DD-5 | 2026-10-16 | builder | Minor | Na⁺–H₂O and NH₃–NH₃ can stall in one exactly-symmetric pose without jitter | Reduced-motion users | Seeded tiny angle offset on Bring together | Open | 1 of 8 test poses; live jitter resolves it |
| DD-6 | 2026-10-16 | design-taste | Minor | `taste-directions.html` still carries its own Toy Box theme override (old yellow-button chrome, CPK reds) and the Arcade/Keynote themes | None (dev only) | Delete the page before ship, or keep it as an archived reference | Open | Real rooms use the engine default |

## Handoff Chain

### 2026-10-16 design-discovery → design-strategist
> "Brief is approved - Approach B, Chem 11H pre-load, sim-as-teacher, shared roster, 2D fake-depth clouds with LDF pulse, Heat individual→compare. Prior MD failure is a hard anti-goal. Need principles, journey map, and explicit trade-offs before we plan rooms."

### 2026-10-16 design-strategist → writing-design-plans
> "Principles locked: clarity over physics, name-once-then-quiet, pre-load not mastery, one kit three jobs, a11y without colour/pointer. Journey is hub → Guide → Sandbox → Heat solo → compare → class talk. Break that into a buildable plan - Guide beats per force, shared molecule engine, Heat compare - without sneaking MD back in."

### 2026-10-16 writing-design-plans → (execution)
> "Plan approved. Next: Task 1 suite hub + Chem 11H link, or optional design-taste before Guide UI (Task 5). User steers."

### 2026-10-16 Task 1 complete → Task 2
> "Hub + Guide/Sandbox/Heat stubs live under intermolecular-forces/; Chem 11H lists IMF. Starter cool-mist tokens in suite.css (replaceable at taste). Next: shared molecule kit data + render contract."

### 2026-10-16 Task 2 complete → Task 3
> "Roster of 12 in molecules.js with simplified/heatRich layouts and LDF tiers. pairs.js hybrid resolve() + teaching overrides. Rooms load both scripts. Next: soft 2D capped interaction engine consuming ImfPairs.resolve."

### 2026-10-16 Task 3 complete → Task 4
> "Engine is live in Sandbox: soft spring attraction, damped overlap, walls, reorient, LDF pulse, reduced-motion settle, Bring together/Separate. Force labels API exists but Sandbox keeps them off. Next: Guide beat list per force type."

### 2026-10-16 Task 3 rework → (user choice: taste pass or Task 4)
> "Engine rebuilt on charge sites: like charges push, opposite pull, torque reorients; H-bonds linear and one-to-one; LDF fluctuates and syncs on contact; induced dipoles shift partner clouds. Stress test: 78 pairs × 8 poses, nothing leaves stage, strength order holds. Sandbox has bridges/push arrows, live status, Turn buttons. Look still unapproved. Next: user picks design-taste pass or Task 4 Guide beats."

### 2026-10-16 design-taste → Task 4 (Guide beat list)
> "Toy Box is locked and applied: white tray, matte stylised model-kit atoms, keycap ink chrome, Space Grotesk + Space Mono. Charge colours are red = δ+, yellow = δ− everywhere (signs as pills, clouds, lobes, ion glow); never use them for chrome. Guide beats: London dispersion → dipole–induced dipole → ion–induced dipole (own beat) → dipole–dipole → ion–dipole → hydrogen bonding. Use the Apple-style scroll pacing for Guide."

### 2026-10-16 Tasks 4–5 complete → Task 6 (Sandbox polish)
> "Guide ships with 8 scroll beats (Between → LDF → dipole–induced → ion–induced → dipole–dipole → ion–dipole → H-bond → Names wrap), sticky Toy Box stage, labels/δ on for force beats, CH₄/Br₂ LDF compare, keyboard Bring/Separate/Turn. Next: Sandbox Task 6 polish (picker/HUD already live - verify principle 2, quiet HUD, reduced-motion), then Heat solo (Task 7)."
| 2026-12-07 | user + builder | Hits add up (`st.dmg`, kept until Reset, heating or a conductivity test). **Salt:** the first hit cleaves as before; a second hit cleaves every piece two or more ions wide down its middle, from one hammer on the widest piece (user: one hammer, not one per piece), the struck half dropping one ion with the push arrows; the view slides up or left while the hammers rise so every piece stays in the picture; 2 hits. **Pure metal:** each hit bends it further (BEND_E 0.55, 0.95, 1.3; the layers slip more each time); 3 hits. **Molecular:** each hit lands somewhere new along the top and about a ninth of the molecules (the nearest; one sugar molecule) are thrown up and fall out of the picture; 4 hits. The button reads “Hit it again”, then is disabled (“Reset to start again”). Diamond, quartz, alloys, glass and graphite still take one hit at a time, each from a whole crystal. Graphite's top sheet now slides left, clear of the one-carbon panel | User asked for a script of several hits, 2026-12-07 |
| 2026-12-07 | user + builder | Comparing Crystals is now a summary chart: its own full-width section under the stage (`.cr-chart-beat`, outside the rail), a table with one row per type of solid (ionic, covalent network, molecular, metallic, alloy, glass) and columns Particles, Held together by, Hammer, Melting point, Conducts electricity, Examples; each row has a small moving picture of the crystal (`CrystalStage.picture`, paused when off screen). On narrow screens each row is a card with labelled lines. Presentation view: the last slide, the chart in the stage's place, sized to fit the screen. The stage keeps the last crystal (Glass) when the chart is reached; the old summary tiles on the stage are gone | User asked for the summary chart to show visibly at the end, all types on one page, 2026-12-07 |
