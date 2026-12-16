# Taste: Thermochemistry (Chemistry 11H, Unit 6)

**Date:** 2026-12-15
**Status:** Picks made 2026-12-15; round 2 on the page
**Comparison page:** `taste-directions.html` (dev only, noindex, not linked from the hub). Dev hooks
`?theme=light|dark`, `?flow=packets|bars`, `?ride=mol|dot`, `?thermo=probe|glass`, `?tally=stairs|bars`, `?t=seconds`
(every scene frozen at that moment, for screenshots).
**Base:** the Unit 4 / 5 look, unchanged (teacher, 2026-12-15). Loads `ab-draw.js` (spheres, palette, font) and
`stoichiometry/assets/st-draw.js` (beaker, spheres, atom colours).

## Scope

Taste pass for the scenes this unit adds.

| Scene | Part | What it tests | Numbers |
|---|---|---|---|
| An ice pack in your hand | 6.1 | System and surroundings, the boundary, energy in | none |
| A kettle boiling | 6.1 | Electrical → thermal; energy along the cord into the water | 20 → 100 °C |
| Up and over | 6.2 | Molecules (or a dot) ride the curve; labels arrive one by one | H₂ + Cl₂ → 2 HCl, ΔH = −184.6 kJ; Eₐ unnumbered |
| Coffee cup calorimeter | 6.5 | Nested foam cups, lid, stirrer, thermometer; the AgCl zoom; the temperature trace | 22.50 → 26.41 °C, Q = 16.3 kJ, ΔH = −65.4 kJ/mol |
| Bomb calorimeter | 6.5 | Jacket, water bucket, steel bomb with a window, ignition, heat rings | 1.000 g benzoic acid, 10.0 kJ/°C, ΔT = 2.64 °C |
| Hess's law ladder | 6.6 | Equations flip, strike and add; staggered ladder | Mg / MgO, −601.8 kJ |
| Bond energy | 6.7 | Bonds snap (energy in), atoms rearrange, bonds form (energy out); the tally | CH₄ + 2 O₂: 2656 in, 3464 out, −808 kJ |
| Direct method ladder | 6.8 | Down to the elements and back up | CaCO₃ → CaO + CO₂, +177.8 kJ |

## Choices on the page

1. **Energy crossing the boundary:** glowing packets, or a pair of bars (system, surroundings, total unchanged).
2. **Up and over:** the molecules ride the curve, or a dot rides and the molecules sit at reactants / top / products.
3. **Thermometer:** digital probe with a reader, or a glass thermometer with a readout tag.
4. **Bond tally:** a staircase (lands on ΔH like an energy diagram), or two bars (in, out).
5. **Energy colours:** released = warm orange (light #e8590c, dark #ff8f4d), absorbed = cool blue (light #0a8fc7, dark
   #5fd0ff), always with an arrow and a word. Neither is used for anything else in the unit (acids red, bases
   violet-blue, the Unit 4 mole ratio #1a73d1 stays off these pages' energy arrows).
6. **Ladders:** staggered level segments so each arrow has its own column; the two ladder scenes stack (equations on
   top, ladder underneath), per AGENTS.md "stack, don't split".

## Picks

Teacher, 2026-12-15:
1. **The hand looked awful:** redrawn as an open hand, palm up, seen from above (five fingers spread, one outline, joint
   and palm creases), the cold pack lying across the palm. (A gripping hand was tried first and dropped.)
2. **Heat is always red, drawn as heat waves**, not packets or bars. The waves always move **toward what absorbs the
   heat**: hand → pack, element → water, solid → water, bomb → water, into a bond as it breaks, out of a bond as it
   forms. **No blue for "energy in"**: one heat colour (light #e0301e, dark #ff5a3c), and the waves' direction (each has
   a small head, so it reads in a still frame) carries in or out. Ladder and staircase arrows are the same red.
3. **Up and over:** the molecules ride the curve.
4. **Thermometer:** digital probe.
5. **Bond energy:** the break, rearrange, form animation with the staircase.
6. **Hess's law:** a ladder for the **first example only** (MgO). Every example after: the flipped equation **actually
   flips** (its two sides swap past each other), then its ΔH turns over like a card to the new sign; a doubled equation
   gets "2 ×", its terms make room and each coefficient changes in place, and its ΔH doubles. Then what is on both sides
   is struck. Shown with ΔH°f of CH₄ (−74.6 kJ).

Round 3 (teacher, 2026-12-15): the hand's perspective is right but the fingers were too stubby: palm made smaller,
fingers longer (the middle finger about as long as the palm), slimmer and tapered to the tip, the thumb longer and
angled up. **The kettle gets a triangular spout** off the top of the right wall, its point out and a little up
(the curved spout looked wrong); steam leaves from its point.

Switches removed from the page (the picks are now the only version). Benzoic acid's 26.43 kJ/g confirmed (NIST) and
added to `docs/reference/thermo-data.md`.
