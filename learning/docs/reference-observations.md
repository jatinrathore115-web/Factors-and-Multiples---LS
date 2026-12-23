# Reference observations

## Aqua Escape: played

Played on 2026-12-23 in headless Chrome at 1280 × 720. The full segment-by-segment notes are in [research-aqua-escape.md](research-aqua-escape.md).

**Verified:**
- the opening and its narrative;
- the factor-pair task for 12, with both a wrong outcome (2 × 5 → 10 ≠ 12) and correct outcomes;
- collecting all three pairs and building the "Factors of 12" row;
- the same task for 18 (correct pairs only);
- the compare-rows step for common factors of 12 and 18;
- the highest-common-factor choice (wrong, then right);
- reaching the algebra step 8a.

**Unverified:**
- **Audio.** The run was headless, so voice, effects and their timing against the captions were never heard.
- **The 8a answer picker** and everything after it.
- **A mismatched pair** in the compare-rows step.
- **A wrong pair** at target 18.

What was taken from it, and how it changed here:

| Observed | Applied in this lesson |
|---|---|
| The caption reveals word by word; spoken numbers are highlighted as they appear. | Same approach: narration is the master clock, numbers highlight gold as they are revealed, and visual cues are anchored to words. |
| The wrong pair shows the true product, then "≠ 12"; the choices come back. | The wrong pair shows "a × b = p ≠ t" in a stable line. Only the submitted attempt shatters. The target, shelf and valid choices are kept. |
| Correct pairs turn green, then shrink into a list. | A mint sweep turns the pair green, and a copy flies to the shelf. The factor list is derived from the shelf by moving copies of the operands. |
| Taps were silently dropped during captions and transitions, with no locked-state cue. **This is the main flaw observed.** | Pickers and buttons are visibly disabled until the question has been spoken. Once live, a tap is recorded synchronously before any animation. The page being left locks its input immediately, so a double tap cannot skip a page (tested). |
| An idle hint (glow and pointing hand) appeared after about 6 s. | Deliberately **not** copied: the brief rules out idle hints and blinking prompts. The 30-second inactivity test confirms that nothing changes on its own. |
| HCF step. | Not taught: HCF and LCM are outside the PDF's objectives. |

## Other references: not visited

The other references listed in the brief were **not opened or played in this session**:
- Mathigon (Factors and Multiples, How Many Rectangles?)
- Math Playground
- NRICH
- Toy Theater
- Math Learning Center
- Mathsframe Crystal Crash
- Topmarks
- Prime Climb
- Slice Fractions
- PhET
- the Battleship Numberline guide
- the IES fraction guide

No motion, timing or feedback behaviour is claimed from any of them. Where the brief's "design exercise" for a reference shaped a decision, the decision rests on the brief's own wording:

| Brief's design exercise | Where it appears |
|---|---|
| Keep the target in one place while the inputs change (Factor Pair Up) | The target cube is pinned on every pair question. Only the sockets change. |
| Always highlight the specific socket the student controls (Missing Multiplier) | The active socket shows a gold rim and a caret. Table and product questions show a single socket in the row being asked. |
| Reuse the same spacing for every +6 or +8 within a scale (Number Line) | The hop panel on the product pages draws every +6 or +8 step as the same fixed-length jump (one jump per step, not a full number line). |
| Remove speed pressure; reserve the crystal effect for a submitted choice (Crystal Crash) | No timers. A fracture happens only after Check. Crystals are milestone rewards, never error effects. |
| Use bracket position and labels as well as colour (Prime Climb) | Pages 127–133 use an SVG bracket over the factors and a stem to the multiple, each with a text label. |
| Equal cuts versus irregular debris (Slice Fractions) | Fraction cells are always mathematically equal. The only irregular pieces are fracture debris from a wrong answer, and F01's deliberately unequal strip. |
| Equal intervals, labelled endpoints and exact placement (Battleship Numberline, IES) | F05 and F09 use equal intervals with labelled whole-number endpoints, and snap to an exact tick index. |
| Make a 2-by-3 array become 3-by-2 while preserving six units (How Many Rectangles?) | Not built as an array. The swap on 004 makes the same point with the operands, and the product cube stays put. |
