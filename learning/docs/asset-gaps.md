# Asset gaps and fallbacks

| Asset | Status | Fallback in use | To finish |
|---|---|---|---|
| Voice-over recordings | **Missing.** None were supplied. | The silent clock estimates word onsets from the token length and punctuation. Captions reveal word by word and visual cues fire on their anchor words. With sound on, Settings → Voice preview can read lines with the browser's speech synthesis, at normal speed only. This is a **preview only**: voices differ by device, and boundary events are approximate. | Record one file per state from the lines in docs/coverage.md. |
| Word-level timestamps | **Missing.** | As above. | For each state, add `{ audio, duration, words: [{ t }] }` to `content/voice-manifest.js`. There must be one word time per displayed token; numbers and symbols are spoken as words, see `core/math.js` `speakToken`. Then run `tests/sync.spec.js` and review the drift log by ear. **Synchronisation with real recordings has not been tested.** |
| Sound effects | No files. | Synthesised with Web Audio: click, slide, chime, bell, crack, scatter, pop, crystal. Effects get quieter under speech. | Optional: replace with recorded effects. |
| Fonts | No local font supplied. | System UI font stack. Text widths can vary slightly by operating system; the layout tests ran on Windows Chrome only. | Optional: add a licensed WOFF2 to `assets/fonts/` and an `@font-face` rule. The build inlines `url()` assets. |
| Background | The supplied 1052 × 591 PNG. | Used as is, with `object-fit: cover` on a 16:9 stage. Fine detail is limited by this resolution. | Supply a larger version if one exists. |
| Guide (bird) | Extracted from the PDF: JPEG image plus soft mask, 303 × 333. | Used as is. | — |
| Aqua Escape screenshot (`.webp`) mentioned in the brief | Not present in the project. | The supplied PNG background is the only visual reference used. | — |
