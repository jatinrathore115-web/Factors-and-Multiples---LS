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

## Still open (needs the team)
- Simran: sign-off on the two-tries rule (implemented as the review recommends).
- Yogeeta: the comment on screens 2/13/21 and the storyboard lines for the 36 checks (placeholder lines written in the style of 24).
- Phone sizes pass the layout tests; real-device check on tablet and phone still to do (review section 2).
