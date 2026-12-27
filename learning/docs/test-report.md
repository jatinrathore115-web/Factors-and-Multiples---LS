# Test report

Last runs: 2026-12-27 on Windows 11 with Chrome (stable channel, launched headless by Playwright 1.66) and Node 24.18.

Command: `node --test --test-concurrency=1` over the four spec files (`npm test`).

**Result: 50 tests, 50 passed, 0 failed**, across two runs after the last code change: visual + flow (33 tests, 8.2 minutes), then math + sync (17 tests, 2 minutes).

The full four-file run before that, on the same code apart from the caption fix, had 47 passed and 3 failed. All three failures were the layout checks at 1024×768, 844×390 and 667×375, with the same finding: "131: caption clipped". That line is long, and in its three-line fallback the last line was cut off. Fixed: the caption may use a fourth line before its text goes under 12 px, and wrapped captions are centred. Nothing clips now, and the text is at least 12 px at every tested size.

That run also had an unexplained stall. Two layout tests took 97 and 24 minutes, and a few later screenshot runs timed out once waiting for a page change, then passed on retry. Opening the audio device takes 13–30 ms, no test processes were left over, and the machine was busy with other work at the time. The harness now waits for a page change by polling on a timer (up to 60 s) instead of on animation frames. The rerun timings were normal (14–38 s per layout test). The cause is not established.

### What the visual upgrade and its follow-ups added to the tests

- The Start tap does not stall (under 250 ms), and the number cube carries from the title into 002 and lands.
- Recaps add one statement at a time.
- Panels inside a concept keep their row line, width and height. The table pairs 037/049 and 037/059, the 36 table 060/072, the multiples of 6 088/106 and 090/098, the multiples of 8 107/116, and the board 017/020 are checked.
- One concept, one screen: 057–059 share the division-table screen with 037; 071–072 share it with 060; 088, 089 and 100–106 share the multiples-of-6 screen with 090. The factor list and the pairs → factors card are built on 059.
- The narrator box and the screen content share the stage centre line (002, 037, 046, 059, 090, 104, 118 and 128 at 1366×768: the narrator within 2 px, the content within 12 stage units).
- Rapid page changes leave no unhandled rejections from cancelled animations.

A separate sweep of all 148 states at 1366×768 (not part of `npm test`) found every caption and every screen's content centred except the title (001), whose composition is intentionally offset. Captions stay on one line at that size; 63 shrink to fit, the smallest to 12.5 px.

| Suite | Tests | Pass | What it covers |
|---|---|---|---|
| math.spec.js | 12 | 12 | Every numerical acceptance test in the brief, in Node with no browser: pairs and factors of 6, 15, 24 and 36; all 24 discovery orders of the 24-pairs in both orientations; 24 ÷ 5 = 4 r 4 and 36 ÷ 5 = 7 r 1; common factors and multiples, including subsets and extraneous values; roles; fractions (2/4 = 1/2, 3/6 = 1/2, 5/4 > 1, 1/3 < 1/6 rejected, zero denominator rejected, exact form tested separately from equivalence); token-to-speech mapping; store credit-once. |
| flow.spec.js | 22 | 22 | All 148 states plus 4 named fixtures reach ready with no console errors. Journeys: clean (001 → END never visits an error state; 10 crystals, each once); wrong-first (every brief wrong example → its feedback state → retry of the origin → END); alternate (other orders, reversed orientations, early Done → 030 → 032); Done with zero pairs → "Find one together"; fractions clean and wrong-first. Guards: pickers inert before the question ends, empty Check, changed choice, duplicate pair, double tap on Check and on Next, 30 s of inactivity, replay (engine call) keeps a pending answer, no picker offers more than three choices, Back does not pay twice, 20 retries leave no running animations, debris or pickers, keyboard-only picker use, real pointer drag on 132 (including an outside drop), no replay / pause / sound / settings buttons, the panel's top and right insets equal, the pause veil's Resume on a late page, an old saved mute ignored, the title's round play button (centred below the cubes, pulsing, still under reduced motion, click scheduled on the first tap, starts 002; fractions practice opens from END), and the offline single file with the network disabled. |
| visual.spec.js | 11 | 11 | At 1920×1080, 1366×768, 1280×720, 1024×768, 844×390 and 667×375, 24 key states plus the open 24-picker: stage inside the viewport, nothing outside the work area, no text leaving its panel, captions not clipped, and every control's tap area hit-tested at ≥ 44 px. Also: portrait "Continue anyway"; selection survives a resize; mid-flight swap on 004 with no collision while × and = stay fixed; debris gone by about 1 s; reduced motion. |
| sync.spec.js | 5 | 5 | Silent-clock cue onsets at normal speed. Pause (engine call) holds cues and Resume on the veil keeps the clock. A hidden tab pauses. Replay (engine call) re-runs each cue once. Pages complete when no speech voice is available. |

## Cue timing (silent clock, normal speed)

The figures below are from the 2026-12-24 run. The 2026-12-27 run passed the same thresholds; its individual figures were not recorded.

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
- **Frame pacing of the new glides and carries on real hardware.** In headless Chrome, transitions ran at 72–73 frames per 1.2 s, with no frame over 100 ms across all 148 states. Real GPUs and phones were not profiled.
- **The deployed Vercel site after the fix.** It was checked with a local host simulation, not on Vercel.
- **The reference games other than Aqua Escape** (see reference-observations.md).

## Remaining risks

- Speech-synthesis timing varies by browser and voice. It is labelled a preview, and its caption pacing is corrected from boundary events, which some voices do not send.
- Older Safari may lack `@property` (cube colour transitions then snap rather than fade) and container-query units (the stage would mis-scale). Neither is tested.
- The single-file build is 1.3 MB, mostly the background PNG. First load on a slow connection takes a moment, with no loading screen.
- Progress is kept in `localStorage`. Private browsing modes that block storage fall back to an in-memory session.
