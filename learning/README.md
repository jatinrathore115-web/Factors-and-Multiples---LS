# Ice Cave Maths: Factors and Multiples

An interactive learning section built from *Factors and Multiples – LS.pdf* (pages 1–133; the end recaps 134–135 were removed after the 23 Dec debrief). The learner builds factor pairs with ice cubes, checks them by division, collects common factors and multiples, and labels the two roles in 5 × 3 = 15. A separate **Fractions practice** path (F01–F10) sits alongside it; it opens from the end screen of the main lesson.

Everything runs locally in the browser. There is no server, no network access during play, and no build step needed to play.

## Launch

| Use | Open |
|---|---|
| Play (single file, works offline) | Double-click `dist/ice-cave-maths.html` |
| Play from source | Double-click `index.html` |
| QA: jump menu for every state and feedback fixture | `index.html?dev=1` |

Other URL flags, for QA only:
- `?voice=off`: silent narration clock (captions and cues still run).
- `?speed=N`: run narration and motion N times faster (1–40).
- `?motion=reduce`: reduced motion.
- `?state=021`: start at a given state.
- `?frames=off`: turn off the per-concept fit (see below), for layout QA.

Learners never see these flags or the jump menu.

Progress saves in the browser (`localStorage`, key `icecave.factors-multiples.progress`). To begin again from the title, use **Start again** (shown there once a lesson is in progress).

## Build review (Dec 2026)

Implemented from *Factors and Multiples – Learning Section Build Review.md*. Where it conflicts with earlier rows in the decisions table below, the review wins (it is later and follows the 23 Dec debrief). Checklist and decisions: `../progress.md`.

- **Shell.** The ice is dimmed by a dark layer and every line of text sits in a panel or the bubble. The bubble is the guide's speech bubble, beside the guide, at one fixed size (two balanced lines at most; the font never shrinks). One action button, always bottom-right (Check → Next, Try again, Add pair, Finish). The top-right panel holds Back and a **section progress bar** (Factors · Pairs · Properties · Multiples · Connect): feedback states count as the question they answer, so it never jumps on a wrong answer, and recaps advance it card by card.
- **Bottom number tray** replaces the pop-up picker. The active slot is outlined in gold; a tapped number flies up into it; a factor pair moves on to its second box by itself. Pair trays offer the target's factors plus near misses (6: 1–6, 15: 1–5 and 15, 24: 1–6, 8, 12, 24), so 6 × 1 can be built. Single-answer trays keep three choices, with the answer's position varied item to item. It is the supplied keypad: a navy label pill with a line either side, over a navy bar with a cyan rim holding ice keys (the chosen key turns gold). On phones the tray wraps to rows of five, bottom-left.
- **Two-tries rule** on every check: first wrong try → the storyboard feedback and Try again (straight back to the task, instruction in the bubble, slot cleared); second wrong try → the answer is shown with its model, then Next (the question's "That's right!" confirmation is skipped). 132 gives a hint first ("Which numbers did we multiply?"). Feedback in the bubble returns to the instruction as soon as the answer changes.
- **Screens.** 006 both orders inside the panel; Pairs found shelf inside the panel with a landing slot; 017 panel hugs then grows; factor lists green, products and multiples purple, yellow only to highlight, coral for wrong. Division tables use plain numbers, a cube model beside the table regroups for each divisor (remainders in coral), and the factor list has its own panel. 056 keeps only the repeat list. **36 is interactive**: rows 1–4 and 6 are asked (061–064, 067, each with a short confirmation 061c–064c), row 5 is shown; its wrong answers use 067w on the 36 table. 074 proofs sit at the end of each row; long row labels sit above their row; 080 keeps the wrong number in coral. **Recaps 087 and 126 are cards**, one per property with a small picture. **Multiples (088–116)** follow Mockup 5: each product row keeps its own groups beside it, the newest row is highlighted, the +6 / +8 number line and the statements sit in the panel's side column, and the list of multiples grows under a divider. 132 brackets stay white until Check; drop zones are larger; the stage has no text selection. **134 and 135 are removed**: 133 ends the lesson (Finish, last crystal).

## How a page works

- Each page follows the same sequence: enter → narration (captions reveal word by word) → demonstrate or wait for input → explicit **Check** → explanation → **Try again** or success → **Next**.
- The narration is the master clock. Each visual change is anchored to a word of the caption (see `docs/cue-manifest.md`).
- Captions are set at one fixed size and wrap into two balanced lines when a line is long (build review, rule 9). Each word rises and fades in as it is spoken: with recorded audio on its measured timestamp, with the speech preview on the voice's own word-boundary event (the clock waits for the voice to start), and otherwise on the estimated clock.
- Controls stay visibly disabled until the question has been spoken. Once live, a tap is recorded immediately.
- Back and Next sit side by side in the top-right corner, as two pills (Back navy, Next gold), on every screen; both are always live, so the learner can move on or go back at any moment: Next takes the screen's own next step when it is ready (and glows then); at any other moment it moves on (a question records its answer as if shown and continues, a feedback screen continues past its question). Back walks the history, or the lesson order after a jump. A double tap counts once. Every other action (Check, Try again, Add pair, Done) sits bottom-right; Check and Add pair appear only once there is a complete answer to check, or centred under the number tray on the pair screens. Back follows the learner's history. The section progress is announced to screen readers, not drawn. There is no replay, pause, sound or settings bar: narration pauses on its own when the tab is hidden, and a Resume button brings it back.
- A crystal is awarded once for each of the 10 milestones: it pops up mid-screen, then rises and fades. There is no crystal column on screen.
- A wrong answer shows the real result of the learner's own numbers (for example "2 × 2 = 4 ≠ 6"), and only that attempt shatters. The target, earlier pairs and valid choices are kept.
- There are no timers, lives or penalties.

## Layout and motion system (visual upgrade)

Implemented from `Claude-Ice-Cave-Visual-Upgrade.md`, screen by screen across all 135 pages:

- **One concept, one screen.** A concept is taught on one screen that grows step by step; Next adds the next step in place instead of opening a new layout. The pairs of 24 become its factor list on the division-table screen (057–059: the pair rows light up, their numbers fly down into the list, a side card reads "4 pairs → 8 factors"); the same happens for 36 (071–072, where 6 × 6 gives one 6). The multiples of 6 (088–106) are one screen: the recalled products 1 × 6 and 2 × 3 give way to 6 × 1, 6 × 2, …, the equal groups fill the right panel, the list of multiples grows along the floor, and the rules ("Smallest: 6", "+ 6 each time", "There is always another + 6") appear in that panel. The multiples of 8 (107–116) and the roles of numbers (127–133) were already single screens. The recaps (087, 126, 134, 135) stay separate review screens on purpose.
- **Centred on the stage.** The narrator box sits on the stage's centre line, and so does each screen's content. Zoom and height come from the concept (`content/frames.js`, generated by `tools/frames.mjs`); the horizontal centre is measured per screen (`ICM.frameX`). When a step adds width on one side, the content glides to its new centre over 460 ms instead of jumping. Phones in compact mode, the portrait reflow and the title keep the base layout. Run `node tools/frames.mjs` again after changing a view's layout. Long captions shrink to fit (one line, never wrapped) between the bird and the top-right panel; the smallest is about 12.5 px at 1366 × 768.
- **Panels keep their full size from the first screen of a concept.** Work still to come waits as faint dashed slots: product rows and equal groups (090–116) and the collection tray on the factor board (017–020). The division tables (036–072) are the exception: they build step by step, showing only the divisions checked so far and the one being checked; the table and its cube panel share one height (a short table keeps a full card's height) with the number tray centred right under them, the three centred as one block; from four rows the panels grow by a row and the block glides to stay centred, so nothing waits ahead of the learner.
- **Carries.** Elements with the same `data-carry` key fly from one screen to the next (560 ms) instead of fading or jumping: the gold 6 from the title lands as 002's target, and 127's 6 flies into 128's equation while its panel opens out to the new size (`data-carry-box` panels stretch; objects keep their shape and arc). Across concepts, unmatched content fades as one layer in 140 ms; inside a concept, only elements that actually move are carried.
- **Recaps** (087, 126, 134, 135) sit on one frosted card. A strip of crystals counts the ideas; each statement joins the card as it is said, so no half-visible text sits over the cave.
- **Worked feedback.** 006 keeps both orders with a gold bracket and moves one chip to the shelf; 034's unit rows and the empty leftover box sit together under the equations; wrong attempts leave a dashed frost outline where the cube shattered.
- **Performance.** Frosted panels use a flat tint instead of a backdrop blur (the blur was redrawn on every frame of a transition and stalled weaker GPUs). The audio device opens once the title has painted, so the Start tap does not stall (it took 2–2.7 s on the test machine when opened on tap). Cancelled animations on page change are handled, so fast navigation logs no errors.

## Source layout

```
index.html                 entry (classic scripts, so it also works from file://)
styles/                    stage, cubes (CSS 3D ice), controls, motion
core/                      config, math (pure), state (learner store), clock (narration), sfx (Web Audio), engine
effects/                   cube + scene lifecycle, transfer (arcs, swaps), fracture (Canvas2D debris)
views/                     pair-builder, division-table, shared-lists, products, labels, fraction-lab, screens
content/                   factors.js + factors-2.js (pages 001–135), fractions.js, voice-manifest.js, fixtures.js, frames.js, assets.js
assets/background, guide   supplied ice-lake background (ice-lake.webp; the earlier cave.png is kept, unused); guide bird extracted from the PDF (kept as a shared asset, not shown)
assets/title               supplied start-screen thumbnail (WebP), animated on 001 by views/screens.js + styles/stage.css
assets/cubes               supplied ice-cube sprites (cyan, mint green, golden), framed alike; lilac and coral derived from the cyan one by a hue shift (styles/cubes.css)
assets/ui/pill.webp        supplied Next button with its lettering removed: the skin of every gold action pill (styles/controls.css)
assets/ui/pill-navy.webp   supplied Done button with its lettering removed: the skin of every quieter pill (Done, Find one together, Start again, Start over)
assets/ui/panel.webp       supplied faceted ice panel exactly as drawn (cropped, WebP): nine-slice skin of every panel (.slab) and recap card; full proportions on the pair screens
assets/ui/key*.webp        a key tile from the supplied keypad, number removed (key-gold: the chosen number); the tray bar is CSS in the keypad's colours
assets/fonts               Nunito Black (SIL OFL, licence beside it): pill labels and tray numbers, matching the supplied artwork
tests/                     math, flow, visual, sync (+ harness.js)
tools/build.mjs            single-file offline build  → dist/ice-cave-maths.html
tools/docs.mjs             regenerates docs/coverage.md and docs/cue-manifest.md
tools/frames.mjs           measures each concept group's content bounds → content/frames.js
docs/                      coverage, cue manifest, reference notes, test report
```

## Build and test

Requires Node 18+ and, for the browser tests only, the `playwright` package with an installed Chrome. Tests launch `channel: 'chrome'`; set `ICM_BROWSER_CHANNEL=bundled` to use Playwright's own Chromium.

```
npm install            # dev-only: playwright
npm run build          # writes dist/ice-cave-maths.html (re-run after editing sources)
npm test               # math + flow + visual + sync (about 8 minutes), then the dist check below
npm run check:dist     # fails if dist/ice-cave-maths.html is out of date with the sources
npm run test:math      # maths and store only; no browser needed
node tools/docs.mjs    # regenerate coverage table and cue manifest
```

**Deploying.** The live link (https://factors-multiples-learning.vercel.app/) is Vercel serving `learning/dist/ice-cave-maths.html`
from the `main` branch as committed (`vercel.json` rewrites `/` to it; there is no build step on Vercel). A change reaches
the live site only when both are true: the bundle was rebuilt (`npm run build`) and committed, and that commit is on
`main` (`git push origin HEAD:main`, a fast-forward from the working branch). Committing on `build-review-fixes` alone,
or committing sources without the rebuilt bundle, leaves the live site unchanged. Add `?dev=1` to the link for the QA
jump menu, and `&state=037` to open one screen.

Screenshots from the visual tests go to `tests/.shots/`, or to `$ICM_SHOTS` if set.

## Decisions where the brief or PDF conflicted

| Where | PDF / brief | Implemented | Why |
|---|---|---|---|
| Correct answers | PDF shows ✓ ticks | Mint sweep, green cube and crystal markers | The brief forbids ticks and prominent crosses. |
| 041 | PDF shows a ✗ beside the wrong quotient | Proof line "d × c = p ≠ n" and the attempt shatters; no ✗ | Same rule. The attempt is never shown as a fact. |
| 133 / 135 | PDF button labels are 133 "Finish" and 135 "Next" | 133 Next, 135 Finish | The lesson continues after 133 and ends at 135. |
| Recaps | "every number" | "every positive whole number" | Mathematical accuracy (zero and negatives are excluded). |
| 050 | Empty picker in the PDF | Treated as a prediction pause, then revealed | No answer is collected there in the source. |
| F01 answer cube | Brief: a small answer cube records the choice; options carry no ABCD prefixes | The cube shows a miniature of the chosen strip's parts; strips have no letters | Satisfies both rules. |
| Pickers | Brief: pair pickers offer every number 1 to the target; quotient/product pickers offer 3–5 choices | **At most three choices in any picker** (product owner's instruction). Each pair cube offers 3 numbers that keep a valid pair open plus the brief's wrong examples (2 × 2, 3 × 4, 3 × 6); the 24 sets follow the pairs not yet found, in the PDF's sample order. Quotient and product pickers: the answer plus two distractors (10 for 24 ÷ 2, 16 for 6 × 3, 9 for 8 × 1 kept). | Instruction from the product owner overrides the brief. Sets are stable on retry and Back. |
| Slide counter | Brief: source page numbers are never a progress denominator | Top-right panel: Back, "n / 135" with a thin progress bar, Next (fractions: "n / 10"). The number is the PDF slide shown, so feedback slides (e.g. 008) show their own number | Instruction from the product owner overrides the brief; matching PDF numbers lets reviewers compare slide by slide. Answer actions (Check, Try again, Add pair, Done) are centred at the bottom of the stage. |
| Shell controls | Brief lists replay, pause, sound and settings controls | Removed from the screen. Saved preferences from earlier versions (mute, full captions, reduced motion) are ignored so nobody is stuck muted; the OS reduced-motion setting still applies | Instruction from the product owner. A hidden tab still pauses narration, with a Resume button. |
| Title screen | Brief: title with Start and the other path | One round play button (gold ring, blue disc, white triangle) centred below the cubes, with a slow pulse and halo (none under reduced motion) and a click on tap. No caption bubble, no subtitle and no "Fractions practice" link on the main title | Instruction from the product owner. The round button is not auto-focused, so no focus ring shows on arrival; Tab reaches it. The fractions title uses the same button. |
| Visual-upgrade brief vs earlier instructions | Brief: replay / sound / pause controls, a Start button, an answer bar | Kept the product owner's chat instructions: no replay, sound or pause controls; Back / Next in the top-right panel; round blue play button with no subtitle; at most three picker choices; captions on one line. Answer actions (Check, Try again, Done, Add pair) are centred at the bottom | Later instructions in the conversation are explicit and were not withdrawn. |
| Fractions practice | Brief: "supersedes earlier instructions about extra practice modules" and covers Factors & Multiples only | The Fractions path (F00–F10) is unchanged and still opens from the END screen; it did not get the visual upgrade beyond shared components. Its title's play button now sits clear of the text button below it | The brief limits its own scope; it does not say to delete the module. Remove the END link if the module should go. |
| Reference images | Brief names *Screenshot 2026-12-23 180153.webp*, *Factors & Multiples Ice Cave.png* and *Ice cube factor pair challenge.png* | Not in the repository. Used the project's background and the layouts the brief describes (bird beside 6, 12, 18; two cyan unknowns, a fixed gold 6, one Check) | Gap reported as the brief asks. |

## Missing media and fallbacks

- **Voice-over:** none supplied, and no word timestamps. Captions and cues run on an estimated-onset clock. The browser's speech synthesis reads the lines as a **preview only**, and only at normal speed. Captions follow its word-boundary events; this was tested with a stand-in speech engine (headless browsers have no audible voice), not with a real voice, and some browser voices do not report word boundaries (those fall back to the estimated clock). Synchronisation with real recordings has **not** been tested. To add recordings, put the audio and word timestamps in `content/voice-manifest.js` (its format is described in that file). Then re-run `tests/sync.spec.js` against them.
- **Sound effects and music:** synthesised with Web Audio (core/sfx.js); there are no audio files. A right answer plays a rising mallet arpeggio, a wrong one two soft falling notes (never a buzzer); the attempt's ice cracks and scatters; the tray and Check swish in, the answer boxes and shelved pairs pop, Next glints once when it opens, a new concept whooshes in, crystals chime. Quiet background music (soft pads, a low root and a music-box melody on C, A minor, F and G at 70 beats a minute) starts with the Start tap, sits well under the voice and dips further while it speaks, and fades out while the lesson is paused or the tab hidden. ?music=off turns it off for QA.
- **Fonts:** no local font was supplied, so the system UI font stack is used. Glyph widths can therefore differ slightly between operating systems.
- **Background:** the supplied PNG is 1052 × 591 and is used as is. No higher-resolution version exists in the project.
- **Guide bird:** extracted from the PDF (image plus its transparency mask), 303 × 333.
