# Ice Cave Maths: Factors and Multiples

An interactive learning section built from *Factors and Multiples – LS.pdf* (135 pages). The learner builds factor pairs with ice cubes, checks them by division, collects common factors and multiples, and labels the two roles in 5 × 3 = 15. A separate **Fractions practice** path (F01–F10) sits alongside it; it opens from the end screen of the main lesson.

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

Learners never see these flags or the jump menu.

Progress saves in the browser (`localStorage`, key `icecave.factors-multiples.progress`). To begin again from the title, use **Start again** (shown there once a lesson is in progress).

## How a page works

- Each page follows the same sequence: enter → narration (captions reveal word by word) → demonstrate or wait for input → explicit **Check** → explanation → **Try again** or success → **Next**.
- The narration is the master clock. Each visual change is anchored to a word of the caption (see `docs/cue-manifest.md`).
- Controls stay visibly disabled until the question has been spoken. Once live, a tap is recorded immediately.
- Back and Next sit in a small panel pinned to the top-right corner (equal inset from the top and right edges) with the slide number and a progress bar. Back follows the learner's history. There is no replay, pause, sound or settings bar: narration pauses on its own when the tab is hidden, and a Resume button brings it back.
- A crystal is awarded once for each of the 10 milestones.
- A wrong answer shows the real result of the learner's own numbers (for example "2 × 2 = 4 ≠ 6"), and only that attempt shatters. The target, earlier pairs and valid choices are kept.
- There are no timers, lives or penalties.

## Source layout

```
index.html                 entry (classic scripts, so it also works from file://)
styles/                    stage, cubes (CSS 3D ice), controls, motion
core/                      config, math (pure), state (learner store), clock (narration), sfx (Web Audio), engine
effects/                   cube + scene lifecycle, transfer (arcs, swaps), fracture (Canvas2D debris)
views/                     pair-builder, division-table, shared-lists, products, labels, fraction-lab, screens
content/                   factors.js + factors-2.js (pages 001–135), fractions.js, voice-manifest.js, fixtures.js, assets.js
assets/background, guide   supplied cave image; guide bird extracted from the PDF
tests/                     math, flow, visual, sync (+ harness.js)
tools/build.mjs            single-file offline build  → dist/ice-cave-maths.html
tools/docs.mjs             regenerates docs/coverage.md and docs/cue-manifest.md
docs/                      coverage, cue manifest, reference notes, test report
```

## Build and test

Requires Node 18+ and, for the browser tests only, the `playwright` package with an installed Chrome. Tests launch `channel: 'chrome'`; set `ICM_BROWSER_CHANNEL=bundled` to use Playwright's own Chromium.

```
npm install            # dev-only: playwright
npm run build          # writes dist/ice-cave-maths.html (re-run after editing sources)
npm test               # math + flow + visual + sync (about 8 minutes)
npm run test:math      # maths and store only; no browser needed
node tools/docs.mjs    # regenerate coverage table and cue manifest
```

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
| Slide counter | Brief: source page numbers are never a progress denominator | Top-right panel: Back, "n / 135" with a thin progress bar, Next (fractions: "n / 10"). The number is the PDF slide shown, so feedback slides (e.g. 008) show their own number | Instruction from the product owner overrides the brief; matching PDF numbers lets reviewers compare slide by slide. Answer actions (Check, Try again, Add pair, Done, Start) stay at the bottom right. |
| Shell controls | Brief lists replay, pause, sound and settings controls | Removed from the screen. Saved preferences from earlier versions (mute, full captions, reduced motion) are ignored so nobody is stuck muted; the OS reduced-motion setting still applies | Instruction from the product owner. A hidden tab still pauses narration, with a Resume button. |
| Title screen | Brief: title with Start and the other path | One round play button (gold ring, blue disc, white triangle) centred below the cubes, with a slow pulse and halo (none under reduced motion) and a click on tap. No caption bubble and no "Fractions practice" link on the main title | Instruction from the product owner. The round button is not auto-focused, so no focus ring shows on arrival; Tab reaches it. The fractions title uses the same button. |

## Missing media and fallbacks

- **Voice-over:** none supplied, and no word timestamps. Captions and cues run on an estimated-onset clock. The browser's speech synthesis reads the lines as a **preview only**, and only at normal speed. Synchronisation with real recordings has **not** been tested. To add recordings, put the audio and word timestamps in `content/voice-manifest.js` (its format is described in that file). Then re-run `tests/sync.spec.js` against them.
- **Sound effects:** synthesised with Web Audio. There are no audio files.
- **Fonts:** no local font was supplied, so the system UI font stack is used. Glyph widths can therefore differ slightly between operating systems.
- **Background:** the supplied PNG is 1052 × 591 and is used as is. No higher-resolution version exists in the project.
- **Guide bird:** extracted from the PDF (image plus its transparency mask), 303 × 333.
