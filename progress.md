# Build review implementation: progress

Source: `Factors and Multiples – Learning Section Build Review.md` (sections 1–10, 13 images extracted to `.review/`).
Reference for feel: https://lsaquaescape.vercel.app/ (notes already in `learning/docs/research-aqua-escape.md`).

Legend: [ ] to do · [~] in progress · [x] done and verified in the browser

## Decisions taken (review left these open)
- **Wrong-answer rule (#3, open decision):** the review's recommended rule. 1st wrong try → storyboard feedback, then Try again. 2nd wrong try on the same check → the feedback, then a correct answer shown with its model, then Next. Applies to every Check screen. Needs Simran's sign-off.
- **First pair picker (2, 13, 21):** Yogeeta's comment was not available. Implemented the debrief plan: the tray offers the target's factors plus near misses (6: 1–6; 15: 1, 2, 3, 4, 5, 15; 24: 1–6, 8, 12, 24), so the learner can start from any factor, including 6 × 1.
- **Navigation (rule 6 + Mockups 1 and 6):** one action button, bottom-right (Check → Next, Try again, Finish). The top-right counter becomes the section progress bar; Back stays as a small icon beside it.
- **36 check lines** (Yogeeta to add): written in the style of the 24 lines ("Your turn. 36 divided by 1 equals what?"). Replace if the storyboard notes differ.
- **132 hint (1st wrong):** "Which numbers did we multiply?" style hint; 2nd wrong shows the answer.

## Phase 0 · Setup
- [x] Read the review in chunks; extract the 13 images
- [x] Read the source (engine, views, content, styles, tests)
- [x] Test environment (C: is full: temp + npm cache redirected to D:\icm-tmp; Playwright installed)

## Phase 1 · Shell (rules 1, 6, 7, 9)
- [x] R1 Dim the background (~35% dark layer)
- [x] R6 One action button, bottom-right; Next removed from the top-right
- [x] R7 Section progress bar (Factors · Pairs · Properties · Multiples · Connect); feedback states never move it; recaps advance it
- [x] R9 Bubble text at one fixed size, two lines at most (131 fits)
- [x] 132-build `user-select: none` on the stage

## Phase 2 · Number tray (rule 5, fix-first #5, #8)
- [x] Bottom number tray replaces the pop-up picker (targets ≥ 56 px); active slot outlined
- [x] Single-answer pickers: answer position mixed across items (not always the middle)
- [x] Pair trays offer factors + near misses (2, 13, 21)

## Phase 3 · Feedback rules (fix-first #3, 7, 8, 109, 132)
- [x] Two-tries rule on every check
- [x] 7: feedback clears as soon as a slot changes
- [x] 8: Try again returns straight to the task (no intro replay)
- [x] 109: Try again clears the wrong answer from the slot
- [x] 8: feedback lives in the bubble only ("Not quite! 2 × 2 gives 4. Try a different pair.")

## Phase 4 · Factor pairs 2–31
- [x] 6: both orders stacked, note inside the panel
- [x] 8 / Mockup 2: Pairs found shelf inside the panel
- [x] 17: panel hugs the pair groups
- [x] 19, 58, 87: factor lists one colour (green) everywhere (rule 4)

## Phase 5 · Division table for 24 (32–59)
- [x] Plain numbers in the table (rule 3); slot only where the learner answers
- [x] Cube model in a side panel that hugs it (Mockup 3); remainder cubes coral
- [x] 56: remove the extra sentence; keep the repeat list and the storyboard line
- [x] 57–59: collected list in the factor-list colour

## Phase 6 · 36 interactive (60–72, fix-first #1)
- [x] Rows 1, 2, 3, 4 and 6 asked with the tray; pair appears after Check
- [x] Row 5 shown (7 r 1, leftover cube, Not a factor)
- [x] 36's wrong-answer state stays on the 36 screen
- [x] 70: factor list inside the panel under the table

## Phase 7 · Properties and common factors (73–87)
- [x] 74: proof equation at the end of each row, inside the panel
- [x] 76, 77: reasoning line inside the panel
- [x] 80: wrong chip stays in place in coral; equation inside the panel
- [x] 82, 85: long row labels above the row
- [x] 87: visual recap cards (Mockup 6)

## Phase 8 · Multiples (88–126)
- [x] Mockup 5: rows stay visible, tiles grow beside each row, list forms inside the panel
- [x] Products purple throughout; yellow highlight on the newest only
- [x] 103, 106: statements inside the panel
- [x] 122: 72 and 96 same chip size; equations inside the panel
- [x] 125: line inside the panel
- [x] 126: visual recap cards

## Phase 9 · Connect (127–133) and ending
- [x] 131: line fits on two lines at the fixed size
- [x] 132: hint first, answer second; brackets neutral until Check; bigger drop zones; feedback clears when a label moves
- [x] 134, 135 removed; section ends on 133 (Finish)

## Phase 10 · Motion polish and QA
- [x] Motion added: tray rises in with staggered numbers; a tapped number flies into its slot; the active slot breathes; action buttons rise in and pulse when they become live; duplicate pairs lean towards their shelf chip; product tiles copy down from the row above and one more group pops in ("add 6 more"); the cube model regroups per divisor; remainder cubes shake; panels grow smoothly between screens of a concept; recap cards rise and light up; reveal answers build into the model; section label and segments animate.
- [x] Tests updated (tray, bottom-right actions, section progress, 36 checks, two-tries rule, recap cards, 133 ending, bubble rules); frames regenerated; dist rebuilt; docs/coverage.md regenerated (pages 1–133 all mapped, every state ready)
- [x] QA: `npm test` equivalent run in parts: maths 12/12, flow 26/26 (two tests timed out once under load and passed on re-run), visual 11/11 (6 viewports + portrait), sync 5/5. Automated sweep of every state at 1280×720: no text on the ice, no caption over two lines, no panel outside the stage, no console errors (title lettering and the end screen are the only text outside panels: title by design, end screen now on a panel). Contact sheets of all screens reviewed by eye.

## Phase 11 · UI/UX alignment pass (28 Dec)
- [x] Guide bird removed from every screen: no element, no styles, no motion; success moments lift the caption bubble once with a warm rim instead (`cheer`). The bird image stays in the asset bundle (shared asset).
- [x] Caption bubble centred on the stage axis (measured 0 px off), text centred inside it, sized to the line, two balanced lines at most at the fixed size, final size reserved before the words appear. A two-line caption top-aligns with the progress panel so it never crowds the content. 131 fits on two lines (slimmer progress segments).
- [x] Spacing scale: `--sp-1…--sp-6` (8–48 stage units) in stage.css; the same steps drive the JS layouts (pair panel, summaries, roles, lists).
- [x] Every screen centres vertically between the caption and the controls (per-screen `frameY`); concepts whose panel fills in place (division tables, products run, board) keep one placement, as the review asks.
- [x] Panels hug their content with even padding: pair screens (no dead band above Pairs found), retry, both orders, summaries, roles 127–133, lists (rows centred, label column no longer pushes them right), 056 side card.
- [x] Title screens: cube row centred; F00 caption that repeated its heading removed (as on 001); play button no longer lifts into the cubes.
- [x] 001 start screen is the supplied thumbnail (assets/title/title.webp, 147 KB, embedded in the build), on screen from the first frame; the round play button is unchanged. Live: slow breathing, pointer parallax, a sheen across the heading, glints on each painted cube, twinkles on the crystals, light snow; hovering a cube lights it, a tap gives a sparkle burst and a soft pop. Reduced motion: still. The 6 still carries into 002 (a latent cube over the painted 6). No back button or progress pill over the picture.
- [x] List rows (073–125) are sized to their content: label, cube and count columns are shared across the rows of a screen so they still line up, and the block sits centred inside the work area (no full-width row boxes hanging past its edge).
- [x] Every number cube is the supplied ice-cube artwork: cyan (default), mint green (correct), golden (product / highlight); lilac (common multiples) and coral (a wrong try) are the cyan sprite with its hue shifted, so all five share the gloss and snow cap. The sprites are framed alike so the cube body fills the old cube's box exactly (layouts, carries, swaps and the shatter effect unchanged); the number stays live text. Answer slots carry no outlines or rings on the artwork: an empty slot is the cyan cube faded back; the slot being answered is full strength with a frost aura that follows the cube's shape, floats gently (the tap target stays still), with nothing drawn inside it while empty (the blinking caret was dropped); a chosen number sits on the full cube. Keyboard focus is the same aura in white. Reduced motion: no float. The CSS-drawn 3D shell is removed.
- [x] New background on every screen: the supplied ice-lake cave (assets/background/ice-lake.webp, 50 KB from a 1.46 MB PNG), under the same readability dimming; the earlier cave.png stays in the assets, unused.
- [x] No question mark over the equals sign on any screen (the pair questions 002–016 / 021–031 and the division tables): the marker and its class are removed.
- [x] Crystal column (earned milestones down the right edge) removed from every screen: no element, no styles. A milestone still awards its crystal once (store, screen-reader message): it pops up mid-screen, then rises and fades instead of flying to the column.
- [x] 004 swap keeps 002's frame (`frameOf`), so × and = stay put while the cubes trade places.
- [x] Every Next and Check button (and the other gold actions: Try again, Finish, Resume, Close) is the supplied button artwork: its lettering removed (assets/ui/pill.webp), the rounded ends drawn whole and only the middle stretched, transparent around the pill. The label is live text matching the artwork: Nunito Black (bundled, OFL), navy #032134, 71% of the pill height, centred. Check and Next are one size and sit in the same place; the action row is compact (70 stage units high, was 84: 84 px at 1920×1080, 56 px at 1280×720, never under 48 px). Hover brightens it; held down it sinks; every click springs it back with a shine sweep, carried onto the next screen's button so the feedback shows even when the click changes screen. Reduced motion: no spring or shine.
- [x] Supplied panel, keypad and Done artwork on every screen. Panels and recap cards: the faceted ice panel as a nine-slice (assets/ui/panel.webp; cut corners at the artwork's proportions, pointed ends standing slightly outside the box so content padding clears the facets, side-by-side panels keep a gap); (first shipped with its inside deepened; now the artwork exactly as drawn, see below). Number tray: navy label pill with lines either side over a navy bar with cyan rim; keys are the artwork's key tile (number erased, live Nunito Black digits; gold tile when chosen). Done and the other quieter actions: the navy pill (lettering erased, white label), sharing the gold pill's press, spring and shine; its rim glows on hover. Recap cards still to come show as faint panel outlines; the card being read glows gold.
- [x] Pair screens (002–016, 021–031) rebuilt after the reference mockup (Cornflower cave factor puzzle): the supplied panel at its full proportions (pointed ends ~210 units deep), 180-unit cubes, a light divider, then one Pairs found row (navy label | navy rule | pairs and a dashed navy slot); the number tray centred under the panel at the mockup's size (88-unit keys, navy label pill with lines) and the actions centred under the tray (Done 264, Add pair 337 units wide). The panel art is now the PNG exactly as drawn (no colour change); light text on every panel keeps a navy edge and halo, pair-panel notes are navy. A pill that is not ready is the same artwork in light grey (opaque, as in the mockup); a second layer under each pill hides the hairline seam where its slices meet.
- [x] Top-right corner: Back and Next as two pills (navy Back, gold Next) in place of the Back icon and section progress bar. Next left the bottom action slot; it is always in the corner, greyed until the screen lets the learner move on, and pulses once when it opens. The section progress is a screen-reader status line only. The corner keeps a fixed width so the caption always measures its room against it.
- [x] Check (and Add pair on the explore screens) appears only once the answer is complete, rising in with a swish; before that there is no grey button.
- [x] Sound: background music and effects, all synthesised (no files): right answer (rising mallet arpeggio), wrong answer (two soft falling notes), tray and Check swish, answer boxes and shelved pairs pop, Next glints when it opens, concept change whoosh, plus the existing click, slide, crack, scatter and crystal. Music is a quiet generative loop that ducks under the voice and stops while paused.
- [x] Division tables (036–072) build step by step: no faint rows for divisions still to check; only the rows checked so far and the current one show, the panel grows by one row from the same top edge and the new row slides in (with a soft pop).
- [x] Division-table screens laid out after the reference: the table and its cube panel side by side at one height (at least 336 units, so a short table reads as a full card), the number tray centred right under them, the three centred as one block between the caption and the foot of the stage; rows of 1 show as a block six across, cubes a size larger. From four rows the panels grow and the block glides to stay centred. Check stays bottom-right, clear of the tray.
- [x] Back and Next always live (free navigation): Next takes the screen's own next step when ready (glowing then), otherwise moves on (a question records its answer as if shown, a feedback screen continues past its question); Back follows the history, or the lesson order after a jump. Double taps count once. QA hook: Next carries data-ready.
- [x] QA: every state at 1920×1080, 1600×900, 1536×864, 1366×768, 1280×720, 1024×768, 1180×820 (touch) and 844×390 (touch); checks for bubble centring, clipped or lone-word captions, overlaps with the progress panel, panels and tray, anything outside the stage, vertical balance, console errors; screenshots reviewed by eye.

## Still open (needs the team)
- Simran: sign-off on the two-tries rule (implemented as the review recommends).
- Yogeeta: the comment on screens 2/13/21 and the storyboard lines for the 36 checks (placeholder lines written in the style of 24).
- Phone sizes pass the layout tests; real-device check on tablet and phone still to do (review section 2).
