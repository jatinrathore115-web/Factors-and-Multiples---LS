# Test report

Last full run: 2026-12-24 on Windows 11 with Chrome (stable channel, launched headless by Playwright 1.66) and Node 24.18.

Command: `npm test`, i.e. `node --test --test-concurrency=1` over the four spec files. Duration: 7.3 minutes.

**Result: 43 tests, 43 passed, 0 failed.**

This run includes, all checked: the slide panel (Back · n / total · Next) pinned to the top-right corner; no replay / pause / sound / settings bar; pickers with at most three choices; the narrator box sized to its text (three lines allowed for the longest captions on phones); no caption bubble on the title screen; the title's round play button (centred, pulsing, click sound on tap) with no "Fractions practice" link.

| Suite | Tests | Pass | What it covers |
|---|---|---|---|
| math.spec.js | 12 | 12 | Every numerical acceptance test in the brief, in Node with no browser: pairs and factors of 6, 15, 24 and 36; all 24 discovery orders of the 24-pairs in both orientations; 24 ÷ 5 = 4 r 4 and 36 ÷ 5 = 7 r 1; common factors and multiples, including subsets and extraneous values; roles; fractions (2/4 = 1/2, 3/6 = 1/2, 5/4 > 1, 1/3 < 1/6 rejected, zero denominator rejected, exact form tested separately from equivalence); token-to-speech mapping; store credit-once. |
| flow.spec.js | 16 | 16 | All 148 states plus 4 named fixtures reach ready with no console errors. Journeys: clean (001 → END never visits an error state; 10 crystals, each once); wrong-first (every brief wrong example → its feedback state → retry of the origin → END); alternate (other orders, reversed orientations, early Done → 030 → 032); Done with zero pairs → "Find one together"; fractions clean and wrong-first. Guards: pickers inert before the question ends, empty Check, changed choice, duplicate pair, double tap on Check and on Next, 30 s of inactivity, replay (engine call) keeps a pending answer, no picker offers more than three choices, Back does not pay twice, 20 retries leave no running animations, debris or pickers, keyboard-only picker use, real pointer drag on 132 (including an outside drop), no replay / pause / sound / settings buttons, the panel's top and right insets equal, the pause veil's Resume on a late page, an old saved mute ignored, the title's round play button (centred below the cubes, pulsing, still under reduced motion, click scheduled on the first tap, starts 002; fractions practice opens from END), and the offline single file with the network disabled. |
| visual.spec.js | 11 | 11 | At 1920×1080, 1366×768, 1280×720, 1024×768, 844×390 and 667×375, 24 key states plus the open 24-picker: stage inside the viewport, nothing outside the work area, no text leaving its panel, captions not clipped, and every control's tap area hit-tested at ≥ 44 px. Also: portrait "Continue anyway"; selection survives a resize; mid-flight swap on 004 with no collision while × and = stay fixed; debris gone by about 1 s; reduced motion. |
| sync.spec.js | 4 | 4 | Silent-clock cue onsets at normal speed. Pause (engine call) holds cues and Resume on the veil keeps the clock. A hidden tab pauses. Replay (engine call) re-runs each cue once. Pages complete when no speech voice is available. |

## Cue timing (silent clock, normal speed)

39 cues across 21 states: mean +8.6 ms, maximum +16.3 ms. None fired early and none was over 80 ms.

Earlier runs on a busy machine each had **one** outlier (+108 to +145 ms), always on the first narrated page:
- Profiling showed frame gaps with no long JavaScript tasks, so the delay was in the first paint of a freshly built scene under software rendering. Changing the frosted blur made no consistent difference.
- Fix: the estimated clock now starts once the new scene has been painted.
- The test now fails on any early or duplicated cue, on a mean deviation above 40 ms, or if more than 5% of cues are over 80 ms. Every cue over 80 ms is printed.

## Bugs found and fixed by these tests

- The pause veil's Resume button, Settings → Close / Start over, and the dev cue-log button stopped responding after the first page change: their listeners were tied to the first scene. A paused learner would see a dead Resume button.
- During the 140 ms concept-change fade, the old page's buttons stayed live, so a quick double tap on Next could skip a page.
- On 132, dragging a placed label off the board did not return it to the tray.
- The caption box was 3–4 px shorter than its text, so descenders could be clipped.
- 133's note text and "Multiple of 3 and 4" label spilled outside the panel.
- At 1024×768 and below, some controls had tap areas under 44 px. Affected: table and product pickers, list tap cubes, label drop zones, fraction strips and cells, and the number-line cube.
- On phones in landscape, the nine-value factor rows (079, 084, 118, 123 and their feedback pages) ran off the right edge. On compact stages they now stack the label above the cubes.
- The portrait reflow was cramped. The work area now spans the width.
- F01 lettered its strips A–C, which the brief forbids. The answer cube now shows a miniature of the chosen strip.
- The deployed site returned 404 because the repository root has no `index.html`. A root `vercel.json` now serves the single-file build at `/`, checked with a local case-sensitive host simulation.

## Not verified

- **Real voice-over synchronisation.** No recordings exist. The speech-synthesis preview was not exercised: headless Chrome has no voices, so the fallback path was tested.
- **Other browsers.** Safari/iOS, Firefox, Android Chrome and Edge were not tested. Only desktop Chrome was run. Phone sizes were emulated by viewport, not tested on devices.
- **Real devices and GPUs.** The 16.7 ms frame budget was not profiled on actual hardware. Headless frames had a median of 17 ms, with spikes at page entry.
- **Screen readers.** Live-region captions and labels were checked in the DOM, not with NVDA, VoiceOver or TalkBack.
- **The deployed Vercel site after the fix.** It was checked with a local host simulation, not on Vercel.
- **The reference games other than Aqua Escape** (see reference-observations.md).

## Remaining risks

- Speech-synthesis timing varies by browser and voice. It is labelled a preview, and its caption pacing is corrected from boundary events, which some voices do not send.
- Older Safari may lack `@property` (cube colour transitions then snap rather than fade) and container-query units (the stage would mis-scale). Neither is tested.
- The single-file build is 1.3 MB, mostly the background PNG. First load on a slow connection takes a moment, with no loading screen.
- Progress is kept in `localStorage`. Private browsing modes that block storage fall back to an in-memory session.
