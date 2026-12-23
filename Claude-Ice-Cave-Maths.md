# Claude Code build brief • Ice Cave Maths

Build the learning section in the current project. Work as a mathematics learning designer, a senior browser game engineer, a motion designer and a QA engineer. Carry the work through implementation, playtesting, corrections and a runnable local build. Express each idea through an action a child can see, try and explain. Keep the existing game and its entry points intact. Do not deploy, change unrelated levels or require a network connection during play.

## 1. Scope and source order

1. Read the attached **Factors and Multiples - LS(1).pdf** in order. Its 135 pages represent states, examples, conditional responses and recaps. Use the page ledger below for traceability. The brief mentions fractions, but no page in this export teaches fractions. Keep the main path faithful to the PDF. Build the separate Fractions practice path in §8 as an independently launchable addition with its own completion state. Keep it out of the main sequence. If a dedicated fraction storyboard is supplied, use it for that path and preserve the interaction rules below.
2. Use **Screenshot 2026-12-23 180153.webp** as the full scene on every screen, including the introductory and closing states. Keep its open centre, icy floor, edge crystals and cool colours. The PDF supplies curriculum and the small bird guide. Its flat dark backdrop and rectangular placeholders are wireframes. Extract or reuse the supplied bird with its transparency where available. Never invent a replacement character.
3. This export contains on-screen instructional and feedback text. There are no separate PDF annotation records. Check any separately supplied review files or project notes, and log actual conflicts by page. Inspect the embedded diagrams on 131–132 visually. Keep the multiplication, brackets and drop targets as live DOM. Do not rasterise the PDF as a slide show.
4. Treat reference games as research. Design original motion, UI and code. Use only the provided or properly licensed local assets. Preserve existing narration, font, routing and sound preferences where appropriate. Do not add a racing mode, timer, lives, an unrelated story, ABCD option prefixes, ticks, prominent crosses, constant particles or another game.
5. First inspect the project, available VO, current entry/exit contract and tests. Record missing assets and assumptions, then continue using the specified fallbacks. Create the smallest working end-to-end slice covering 002 → error → retry → 003 → swap → 006. Test it, then implement the rest without stopping for approval. Never declare a slice the finished lesson.

## 2. Research before polishing

Play [Aqua Escape](https://lsaquaescape.vercel.app/) if browser access is available. Follow the narrative into the first task, test both outcomes, finish collecting the pairs, then continue through the later concept changes. Record the visible interaction, what changes first, what stays fixed, how control returns, and which misconception is addressed. Check audio separately if audible. Mark inaccessible segments as unverified. Avoid guessing a library, easing curve or audio offset from a screenshot.

The following observations come from the opening, the factor-pair interaction for 12 and the transition to 18. They do not establish what happens in every later level.

| Observed in Aqua Escape | Learning purpose | Translate to the ice cave |
|---|---|---|
| A circular Dive control gives way to a submarine facing a gate. A short top line presents a reason to find factors. The submarine clears the work area. | Give the operation a purpose and remove scenery from the task area. | Let the bird indicate the three opening cubes. The first touch starts the lesson. Move the bird to the narrator strip before input. |
| A question about making 12 becomes a direct instruction to pop two numbered bubbles. The heading reveals words progressively, with the target in gold. | Separate the mathematical question from the physical action. | Ask the question first. On its last word reveal two selectable cube sockets. Introduce “Tap each cube to choose a number” only on the first encounter. |
| A selected bubble bursts into small bubbles. The number travels into a dotted equation slot. | Preserve the identity of a chosen object as it becomes a symbol. | Carry an intact miniature cube into the answer position. Reserve breaking for an incorrect, submitted answer. |
| With 2 and 5, the tray showed 10, highlighted it, then compared it to 12 with ≠. The choices returned. | Show the result of the learner’s reasoning. | Hold the true product in a stable line. Compare to the pinned target before a local fracture and deliberate retry. |
| Correct 2 × 6 and 3 × 4 results turned green. Solved equations became smaller saved rows while another pair was requested. | Externalise memory and build a collection instead of requiring recall. | Keep the pairs on a shelf, then derive the factor list by moving copies of their operands. |
| The game named the completed collection as factors of 12, then used the familiar bubble action with a new target of 18. | Give a name to something learners have built, then test transfer without introducing another control. | Preserve the pickers from 6 to 15 and reuse the same two-column scaffold for 24 and 36. |
| After three pairs, a bracket grouped the equations with 12. A gold ring linked an operand to its new position in a growing sorted list. | Show where each factor came from. | On 018 and 058 illuminate a source and its landing slot together, then repeat with the next value. |
| Some early taps did not appear in the active slots during transitions in the test session. | An object that looks actionable should respond. | Show disabled styling until input is live. Once live, record a tap synchronously before animating it. Never silently drop an accepted tap. |

### Additional references to investigate

Search for further relevant games, including accessible alternatives to gated titles, before settling the visual treatment. Prioritise the first six for the PDF and the fraction sources for the independent module. These are link-based research leads and proposed adaptations. Verify motion directly before describing it as observed. For each accessible example, try a legal move and a misconception, note the recovery and choose one transferable idea. When only a description is available, label it accordingly. Research must not block implementation.

| Reference | Specific design exercise |
|---|---|
| [Mathigon • Factors and Multiples](https://mathigon.org/course/divisibility/factors-and-multiples) | Study the way paired factors meet in the middle. Animate the distinction between crossing on 24 and meeting at 6 on 36. |
| [Mathigon • How Many Rectangles?](https://static.mathigon.org/lessons/how-many-rectangles.pdf) | Test equal-area arrays. Make a 2-by-3 array become 3-by-2 while preserving six units. |
| [Math Playground • Factor Pair Up](https://www.mathplayground.com/blog-strategic-multiplication.html) | Study reasoning backwards from products. Keep the target in one place while the inputs change. |
| [NRICH • Factors and Multiples Game for Two](https://nrich.maths.org/games/factors-and-multiples-game-two) | Test adjacent number relationships. Translate the decision into the two role labels in 132. |
| [Toy Theater • Missing Multiplier](https://toytheater.com/missing-multiplier/) and [Missing Divisor](https://toytheater.com/missing-divisor/) | Compare unknown positions. Always highlight the specific socket the student controls. |
| [Math Learning Center • Number Line](https://www.mathlearningcenter.org/apps/number-line) and [Number Frames](https://www.mathlearningcenter.org/apps/number-frames) | Try equal jumps and organised groups. Reuse the same spacing for every +6 or +8 within a scale. |
| [Mathsframe • Crystal Crash](https://mathsframe.co.uk/en/resources/resource/279/Multiples-Factors-Prime-Square-Cube) | Study target recognition against distractors. Remove speed pressure and reserve the crystal effect for a submitted choice. |
| [Topmarks • Multiples and Factors](https://www.topmarks.co.uk/blog/2018/08/brand-new-maths-game-multiples-and-factors/) | Compare the two modes and their feedback. Keep HCF and LCM outside the supplied objectives. |
| [Prime Climb](https://mathforlove.com/games/prime-climb/) and [Toy Theater • Multiplication Chart](https://toytheater.com/multiplication-chart/) | Study stable visual encoding of relationships. Use bracket position and labels as well as colour. |
| [Slice Fractions](https://ululab.com/press-kit-slice-fractions/) and [Slice Fractions 2](https://ululab.com/press-kit-slice-fractions-2/) | Look for visual cause and effect before symbolic explanations. Distinguish equal mathematical cuts from irregular debris. |
| [PhET • Fractions Intro](https://phet.colorado.edu/en/simulations/fractions-intro), [Build a Fraction](https://phet.colorado.edu/en/simulations/build-a-fraction) and [Fraction Matcher](https://phet.colorado.edu/en/simulations/fraction-matcher) | Inspect representation changes, building towards a target and comparing unlike representations. Preserve the same whole and show the matching endpoint. |
| [Toy Theater • Fraction Strips](https://toytheater.com/fraction-strips/) and [Fraction Circles](https://toytheater.com/fraction-circles/) | Compare equal wholes. Use fixed lengths first and introduce a second model only after the initial match is clear. |
| [Battleship Numberline • educator guide](https://educators.brainpop.com/wp-content/uploads/2014/01/Battleship-Numberline-Game-Guide.pdf) and [IES fraction teaching guide](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/fractions_pg_093010.pdf) | Plan magnitude estimation and exact placement. Use equal intervals, labelled endpoints and a distance-based hint. |

## 3. Visual direction and layout

Design in a 1600 × 900 logical landscape scene. The image is 1052 × 591, almost 16:9. Contain the full composition within the viewport with a matching deep-blue surround, centring the insignificant aspect mismatch. Do not stretch it, crop the crystals on tablets or promise detail beyond the supplied resolution. Use a full-resolution replacement only if the project already provides one. Keep the background mounted. All maths, labels, symbols and controls should stay sharp at device resolution.

| Region | Starting geometry in the logical scene | Behaviour |
|---|---|---|
| Narrator | x 225–1375, y 38–178 | Deep ink-blue 92% opaque capsule with a thin glacial rim. Bird anchored just to its left. One sentence, at most two lines per cue. Allow a longer cue to split at a clause. |
| Work area | x 205–1395, y 194–690 | Centre single equations at x 800. Horizon near y 483. Keep important digits against a stable frosted surface instead of directly over bright reflections. |
| Retained work | y 609–752 when free | Previous pairs, hint or common row. Allocate its height before the transition. Dense tables use this space instead of an extra shelf. |
| Navigation | y 776–870 | One strong action at lower right. Secondary Done beside Add pair. Sound and Replay stay in consistent locations. Protect touch insets. |

- Use CSS Grid with named tracks, logical spacing and container queries. In tight landscapes reduce spacing and decorative depth first. Never shrink a control below 44 CSS pixels, target 48–56. For nine items allow a compact row, or wrap to two carefully aligned rows with a persistent label. For tall tables show active row plus recent history and an accessible earlier-rows view. In portrait offer rotation and Continue anyway with a reflowed, scrollable layout. Preserve selection on resize.
- Set the main equation in tabular, rounded bold digits at approximately 76–96 logical px. Narrator 36–44, row values 40–52, controls 30–36. Use a local rounded family or a system fallback. Keep text at readable CSS sizes after fitting, at least 16 px for body copy. Use true ×, ÷, =, ≠, … and baseline-aligned operators. Operators float between cubes. Reserve the width of the longest value, including a three-digit wrong product.
- Palette starting points are ink #092849, frost #E8FCFF, cyan #76DDFF, rim #BFF8FF, deep bevel #287ACA, warm focus #FFDA69, success #56E6A4 and error accent #FF987B. Set ink on bright faces and white on dark panels. Aim for 4.5:1 body-text contrast and 3:1 large text/control boundaries. Always pair colour with text, position, outline or motion.
- One teaching action at a time. Use the smallest supporting visual that proves the point. Keep the rest legible and still. The bird can look at the next object or react briefly after a solution. No idle advancing, repeated blinking prompts, directional hints that reveal an answer or distracting camera motion.
- Gamification comes from discovering unique pairs, completing a row, joining matching values and earning a small crystal at the end of each concept. Give credit once per objective. Show earned crystals discreetly at transitions. An error costs no lives, stars or earlier work.

## 4. Browser implementation

Use semantic HTML, modular plain JavaScript and CSS. Preserve an existing project framework only when integration requires it. Use a local GSAP core timeline if the project already bundles it, otherwise use the Web Animations API with paused animations and a single clock driving currentTime. Choose one owner per property. Use SVG for braces, connectors, number lines, equal partitions and crack masks. Use a single transparent Canvas2D overlay only for debris if appropriate. Avoid WebGL for simple cubes. Never use a remote CDN at runtime.

Suggested responsibilities, adaptable to the repository

    learning/index.html
    learning/styles/{stage,cubes,controls,motion}.css
    learning/content/{factors,fractions,voice-manifest}.js
    learning/core/{state,math,clock,progress}.js
    learning/views/{pair-builder,division-table,shared-lists,products,labels,fraction-lab}.js
    learning/effects/{cube,fracture,transfer}.js
    learning/assets/{background,guide,vo,sfx,fonts}/
    learning/tests/{math,flow,visual,sync}.spec.js

Ship a local offline bundle or a single HTML export alongside editable sources. Ensure the double-click build works without fetch, remote modules, a service worker or missing media. Keep a development-only jump menu for every page and feedback fixture. Do not expose debug shortcuts in the learner UI.

Each state has a stable ID, sourcePage, concept, view, required state, spoken line, displayed line, cue IDs, retained object IDs, legal inputs, validator, feedback routes, completion rule and exit policy. Store attempts, discoveredPairsByTarget, selectedValues, completedChecks, currentCue, originQuestionId and earnedMilestones separately from the DOM. Reconstruct from data. Back and replay must be idempotent. A transition aborts old listeners, pointer capture, scheduled sound, RAF and animations via a scene token or AbortController.

### Interaction rules

- Flow is enter → narrate → demonstrate or await input → explicit submit → explain → retry or success → Next. Explanation pages use Next after the final cue. Page 004 flows to 005 as a single action. No navigation through a fabricated mistake. No timeouts that move a learner on. Support replay without losing a pending answer or paying twice.
- On a question, render context first. Reveal or enable the picker only after its spoken question is complete. Use native select or an accessible button/listbox. Show selected values inside CSS cubes. Provide keyboard arrows, Enter, Escape, clear, focus return and outside dismissal. Keep the menu within the viewport above the active cube. Don't tint a selected answer green until checked.
- Pair pickers offer all positive integers 1 through target, with both positions independent. For 24 offer a compact scrollable grid. Preserve a selected first factor when choosing the second. Product and quotient tasks use three to five plausible, unique choices including the correct result exactly once. Keep the set stable during a retry. Include 10 for 24 ÷ 2. A broad picker may replace a shortlist. Use Check except Add pair for 24. Never prefilter to factors.
- Before validation show a question mark over the relation or an explicit target, so an untested claim never reads as a true equality. Compute the real result on submission. Correct response names the actual fact. For an invalid pair, the two-number attempt can break together. A number such as 2 can still be a factor even if 2 × 2 missed 6. Preserve the target, known facts and underlying choices.
- Duplicate pairs receive a neutral “You found that pair already. Try a different pair.” Pulse the saved row, keep it intact and let the learner edit. Early Done with zero pairs offers “Try one pair, or let’s find one together.” A guided choice goes to 032 with honest wording and no discovery credit. With 1–3 pairs use 030. With four use 031. Both join at 032.
- On common-value tasks track a Set of numeric values. Either occurrence toggles membership. Give a small neutral selection indicator without connecting matching copies before submission. A second tap can undo. After Check compare exact sets. Keep all valid selections. For extra values give one concrete explanation at a time and break only the submitted wrong copies. If the learner has missed values, say “There’s another match. Compare both rows.” No shattering when every selected value is true. Let the learner complete the set. With the correct set, link both occurrences and move one copy into the summary.
- On 132 use pointer capture and a ghost label with touch-action restricted to the draggable. Support tap label then tap target, keyboard selection and destination buttons. Provide undo and swap. Outside drop returns home. Enable Check only after both labels are placed. An incorrect label’s ice casing cracks and returns to its tray. Leave the true equation in place. Confirm roles on 5 × 3 = 15 before transferring to 3 × 4 = 12.
- Provide sound, captions, replay, pause/resume, visible focus rings and a text equivalent for every diagram. Speak one complete caption through an appropriate live region only when necessary. Mark decorative duplicates and shards aria-hidden. Never send individual animated words repeatedly to a screen reader. Update focus after state changes. Persist only local progress with a schema version. Handle unavailable storage gracefully.

### Maths helpers and invariants

Use integer arithmetic. Validate positive safe integers for whole-number tasks. Keep positive multiples distinct from all multiples. Zero is a multiple of a positive integer, but it is excluded when listing positive multiples. Do not call 1 prime, teach new prime topics or treat a displayed finite list of multiples as exhaustive.

```js
const key = (a, b) => [Math.min(a,b), Math.max(a,b)].join("x")
function pairs(n) {
  if (!Number.isSafeInteger(n) || n < 1) throw new RangeError("positive integer")
  const out = []
  for (let d = 1; d*d <= n; d++) if (n % d === 0) out.push([d, n/d])
  return out
}
const factors = n => [...new Set(pairs(n).flat())].sort((a,b) => a-b)
const multiples = (n,k) => Array.from({length:k}, (_,i) => n*(i+1))
const shared = (a,b) => [...new Set(a)].filter(x => b.includes(x))
const sameSet = (a,b) => a.size === b.size && [...a].every(x => b.has(x))
```

Compute the canonical key only for storage. Retain chosen orientation for the swap demonstration. An exact division gives a pair only if the remainder is zero. For positive N and divisor d display N = d × q + r with 0 ≤ r < d. In 056 explain that two partners both above the crossing point would give too large a product. In 070 merging two 6s in a set does not remove either operand in 6 × 6.

## 5. CSS ice and motion specification

Use one IceCube component for integers, stacked fractions, placeholders and selections. Render numbers in live HTML. The cube is a three-dimensional shell with a stable, legible front. Use a perspective ancestor, preserve-3d, a shallow rotated body, front, top and right faces with matching origins and backface hiding. Position the printed value on a separate front-facing layer that follows translation but stays upright. Keep clipping, filters and group opacity outside preserve-3d ancestors where flattening would occur. Provide a flat bevel fallback.

```css
.ice { --s:clamp(62px,8.8cqw,148px); --d:calc(.18 * var(--s));
  position:relative; inline-size:var(--s); aspect-ratio:1; perspective:850px;
  --light:#edfdff; --core:#8addff; --edge:#378aca; color:#092849 }
.ice[data-state="right"] { --light:#ecfff4; --core:#64e5a6; --edge:#168462 }
.ice__body { position:absolute; inset:6%; transform-style:preserve-3d;
  transform:rotateX(-9deg) rotateY(-12deg) }
.ice__face { position:absolute; inset:0; backface-visibility:hidden;
  border:2px solid #e5fcff; border-radius:14%;
  background:linear-gradient(145deg,var(--light),var(--core) 54%,var(--edge));
  box-shadow:inset 3px 4px 6px #ffffff9c,inset -4px -5px 9px #084f9926 }
.ice__front { transform:translateZ(calc(var(--d)/2)) }
.ice__top { height:var(--d); bottom:auto; top:calc(-.5 * var(--d)); transform:rotateX(90deg) }
.ice__right { width:var(--d); left:auto; right:calc(-.5 * var(--d)); transform:rotateY(90deg) }
.ice__value { position:absolute; inset:8%; display:grid; place-content:center;
  font-variant-numeric:tabular-nums; font-weight:850; line-height:1; pointer-events:none }
.frac { display:grid; grid-template-rows:1fr auto 1fr; justify-items:stretch;
  text-align:center; min-inline-size:1.12em; gap:.08em }
.frac__rule { height:max(2px,.075em); background:currentColor; border-radius:1em }
```

This is a starting geometry. Inspect face joins, fill gaps with a back rim, put thin frost along edges, two irregular catchlights at the corners and a soft elliptical contact shadow below. Keep the optical centre clear. Use compact variants for tables and bigger fronts for stacked values. Do not apply blur to digits. Crossfade two surface layers to animate colour consistently. The learner must recognise translucent ice at rest.

| Motion | Proposed timing | What to implement |
|---|---|---|
| Enter | 320–440 ms | Rise 12–20 px with opacity and a 0.96→1 scale. Ease out. A single 1.025 overshoot is enough. |
| Choose | 90 ms down, 150 ms release | Give tactile press, return to baseline and show a gold rim. Lock the choice in data immediately. |
| Swap | 720–900 ms | Two opposing quadratic arcs with about 0.7 cube height clearance. Anchor ×, = and product. Verify no collision at halfway. |
| Collect | 420–620 ms per group | Measure source and destination once, move a duplicate using transform and let the destination settle. Stagger 70–95 ms only inside a narrated group. |
| Correct | 380–550 ms | A mint sweep crosses the answer, edges become emerald, one soft glint and a bell on landing. Hold the result. The saved copy then moves to the shelf. |
| Concept change | 380–550 ms | Reposition persistent objects first. Fade unrelated controls out over 140 ms, then bring in only new content. Keep the cave stable. |
| Retry | 300–420 ms | On Try again, grow a translucent rim, restore a fresh face and return focus to the first repairable input. |

Translate motion with transforms, preserve layout boxes and avoid cumulative scaling. On resize or interruption snap to the current teaching state and recompute paths. Keep just one main moving idea per narrated clause. Never let a visual timer cut a spoken sentence short.

### Realistic, local fracture

1. Once per failed submission, freeze the attempted value and show a true explanatory line. Keep it visible through retry. If narration reads the attempt, preserve it until the relevant word has passed. Fracture only the failed answer shell or a temporary copy. The proof must survive.
2. At the correction cue allow a 70–100 ms compression to 0.98, then 120–180 ms of two or three branching hairline cracks growing from an off-centre impact. Use pale edges and narrow blue undersides. No full-screen flash or camera shake.
3. Generate 14–22 contiguous irregular polygons in cube-local coordinates, with fewer on small devices. A seeded Voronoi partition or triangulated grid works. Reuse the face gradient in each clipped shard and draw thin bright and dark edges. Release small chips slightly earlier than heavy pieces. Hide the intact front at release. Do not duplicate whole numerals on debris.
4. For elapsed seconds t, use x = x0 + vx·t and y = y0 + vy·t + 0.5·g·t². With cube width s, try vx within ±1.5s/s, vy from −2.2s/s to −0.4s/s and g around 9s/s². Spin each shard at a different signed rate. Use a local ground plane about 0.8 cube heights below centre, restitution 0.2–0.3, tangential damping near 0.65 and at most one small bounce. Clip debris away from adjacent answers and UI. Fade over the last 180 ms. Remove all fragments by about 950 ms after release.
5. Layer a quiet brittle onset with one short scatter sound. Lower SFX under speech, cap simultaneous shatters and pool objects. For reduced motion use a still crack outline and 150 ms dissolve. Never make incorrect answers more rewarding than correct ones.

## 6. Narration is the master clock

Use recorded voice when available. No final recordings or word-level marks are attached here. Supply editable scripts, cue data, captions, a working silent path and an asset-gap report. Treat synthetic speech as a preview only. Never claim final voice synchronisation until it has been tested against the intended recording.

- Give each spoken variant an ID such as p041.wrong.10, a transcript, audio path, duration and word or phrase timestamps measured against the decoded file. Keep on-screen symbols and spoken text separate. Read 6 × 4 = 24 as “Six times four equals twenty-four.” Read fractions naturally, including one half, three quarters and five fourths. For variable answers, use approved complete variants or a generic recorded sentence with an accurate equation. Never play a recording about a different attempted value.
- Prepare clips before activation. Use a user gesture to unlock audio. Use HTMLMediaElement.currentTime or an AudioContext playback anchor as the sole time source. Create paused timelines. On each animation frame seek the current visual to the media clock, reveal the words that have begun, and derive the persistent state from all cues at or before this position. Crossed one-shot cues have unique keys so a frame drop, pause or rerender cannot trigger duplicate credit or sound.
- Bind visual emphasis to meaning. If a number is mentioned before its result, highlight the inputs individually and withhold the outcome until the result word. Lay out the complete caption invisibly first so words never shift mid-sentence. Provide a static complete-caption mode. Let the last visual settle and the final word finish before enabling an action.
- Pause both media and motion on hidden tabs. Resume deliberately from the stored position, including after audio stalls. Muting recorded VO retains its timebase. Replay stops previous media and resets only the current explanation. On seek or Back rebuild visual state, suppress past sound effects and ignore stale event callbacks. On missing media use a labelled preview clock, phrase cues, captions, and user-paced Next. Never trap a learner waiting for an unavailable ended event.
- Use one narrator. No overlapping clips. Duck music before speech, restore after, and honour mute for effects. Use a soft click for selection, airy slide for a transfer, a short chime for confirmation and a restrained crack on error. Keep background ambience optional and low.
- For final QA record target cue, actual rendered onset, deviation and playback mode. Aim for ≤80 ms at normal speed for key word-to-action onsets. Investigate outliers above 120 ms. Test slow load, buffering, skipped frames, muted audio, replay and tab changes. Report actual results and any missing audio separately.

### Cue examples

| State | Spoken anchor | Visible action |
|---|---|---|
| 004–005 | “swap” → “two numbers” → “same” | Lift the operands, exchange along separated paths, then pulse the unchanged product once. |
| 008 | “two times two” → “four” → “we need six” | Highlight attempted operands, print 4, restore focus to 6 and show ≠. Fracture the answer only after the contrast is legible. |
| 033 | “twenty-four” → “divided by two” → “twelve” | Move copies to dividend, divisor and quotient positions. Preserve the original multiplication above. |
| 051 | “groups of five” → “four left over” | Form four complete groups. Outline four ungrouped units as the remainder. |
| 069–070 | “both” → “the same” → “once” | Outline both 6s, align their copies and merge them into one list entry. |
| 105 | “adding six” → “thirty-six” → “forty-two” | Draw one equal hop per result. Reveal each new cube only upon landing. |
| 129–131 | “factors” → “multiple” → “both” | Bracket the inputs, then outline the product, then show both relationships simultaneously. |
| F03 | “four equal parts” → “three” → “three quarters” | Show four equal intervals, fill three and then assemble the stacked symbol. |

## 7. Source ledger • all 135 pages

Each row gives the PDF narration or heading and its implementation. Page numbers are source IDs, never a progress denominator. Use the actual submitted values in spoken and visual feedback. The sample wrong responses are test fixtures. Use the same interaction pattern for other wrong answers even when the PDF has no separate example. Keep all unique instructional states. Consecutive explanations may share one mounted scene. Respect the indicated Next points and keep replay available.


### Making 6 and 15

| Page | State | Source cue | Direction and feedback |
|---|---|---|---|
| 001 | Title | Factors and Multiples • Discover factor pairs and build multiples. | Set 6, 12, 18 on the ice. Let the bird glance along them. Start unlocks audio and enters 002. |
| 002 | Choose | Find two numbers that multiply to give 6. | Pin target 6. Open two independent cube pickers after “6”. Check accepts either order of either pair. |
| 003 | Confirm | That's right! | Show the submitted pair, illustrated by 2 × 3 = 6. Green runs through the operands and stops at 6. |
| 004 | Swap | Let's swap the two numbers. | Lift the first cube over × and send the second beneath. Preserve their identities. Continue into 005 on landing. |
| 005 | Explain | The product stays the same. | Settle 3 × 2 = 6 for the sample. The product never moves. Use the learner’s actual reversal. |
| 006 | Compare | Both orders give the same pair. | Stack original over reversed equation. Collapse to one saved pair on “same pair”. Count it once. |
| 007 | Choose | Find another pair of numbers that multiply to give 6. | Keep the first pair. Seek the other. A reversed repeat points to the saved pair and earns no second credit. |
| 008 | Retry | Not quite! 2 × 2 gives 4. | Example 2 × 2 = 4 ≠ 6. Preserve the previous pair. Explain, fracture the attempt and return to the originating question. |
| 009 | Confirm | That's right! | For the illustrated path, 1 × 6 completes the set. Reverse the examples if it was found first. |
| 010 | Summary | We've found both ways to make 6. | Show 1 × 6 and 2 × 3 in order, with a shared 6 target. Count two distinct pairs. |
| 011 | Choose | Now find two numbers that multiply to give 15. | Move the target to 15. Reset only the working shelf. Accept 1 × 15 or 3 × 5 in either order. |
| 012 | Confirm | That's right! | Show the learner’s first pair, e.g. 3 × 5 = 15. Let its smaller copy settle on the shelf. |
| 013 | Choose | Find another way to make 15. | Leave that copy visible. Clear both selectors. Seek a distinct pair. |
| 014 | Retry | Not quite! 3 × 4 gives 12. | Example 3 × 4 = 12 ≠ 15. Keep 15 visible while the submitted attempt cracks. Retry the same slot. |
| 015 | Confirm | That's right! | Example 1 × 15 = 15. Show whichever legal pair completes the set. |
| 016 | Summary | We've found both ways to make 15. | Align 1 × 15 above 3 × 5. Allow inspection of both ways to make 15. |

### From pairs to factors

| Page | State | Source cue | Direction and feedback |
|---|---|---|---|
| 017 | Compare | Look at the numbers we used to make 6 and 15. | Restore both targets with two pair chips each. Keep a clear gutter between 6 and 15. |
| 018 | Collect | Let's collect the numbers from each pair. | Copy individual operands along short paths into sorted lists for 6 and 15. Never mix the two collections. |
| 019 | Name | These numbers are called factors. | Label the rows Factors of 6 and Factors of 15. Reveal 1,2,3,6 and 1,3,5,15 in sync. |
| 020 | Name | Two factors that multiply to give a number form a factor pair. | Bracket both operands of each multiplication. Say “factor pair” as a single bracket closes under each pair. |

### Find pairs of 24

| Page | State | Source cue | Direction and feedback |
|---|---|---|---|
| 021 | Explore | Find as many factor pairs of 24 as you can. | Target 24. Offer Add pair and Done. Keep candidate choices broad. Do not give away the four correct pairs. |
| 022 | Confirm | That's right! | First distinct pair. Sample 2 × 12. Save one copy, then Next opens 023. |
| 023 | Explore | Find another factor pair. | Keep one saved pair visible. Add another, or take the early Done branch. |
| 024 | Confirm | That's another factor pair! | Second distinct pair. Sample 3 × 8. Preserve the learner’s actual order of discovery. |
| 025 | Explore | Find one more factor pair. | Keep two saved pairs. Another pair is requested, with Done still available. |
| 026 | Confirm | That's another factor pair! | Third distinct pair. Sample 4 × 6. Show progress without implying the list is complete. |
| 027 | Explore | Try finding the last pair. | Ask for the last pair only when three unique pairs exist. Offer Done as before. |
| 028 | Confirm | That's right! | Fourth distinct pair. Sample 1 × 24. Freeze collection. Next leads to 031. |
| 029 | Retry | Try again. 3 × 6 gives 18. | Any unsuccessful Add pair. Example 3 × 6 = 18 ≠ 24. Retain the shelf, retry the exact originating state. |
| 030 | Branch | You found some pairs. Let's check for more. | Early Done with 1–3 pairs displays just those pairs. Use singular if needed. Next goes to 032, skipping 031. |
| 031 | Branch | You found all four pairs! Let's check them. | All four found. Align 1 × 24, 2 × 12, 3 × 8, 4 × 6. Next goes to 032. |

### Check by division

| Page | State | Source cue | Direction and feedback |
|---|---|---|---|
| 032 | Model | We can check a factor pair using division. | Isolate 2 × 12 = 24 as a worked example, even if undiscovered. Introduce division as a way to check. |
| 033 | Transform | 24 divided by 2 equals 12. | Keep the original line. Copy 24 down first, then 2, then 12 to form 24 ÷ 2 = 12. |
| 034 | Explain | There is no remainder. | Arrange 24 little units in two equal rows of 12. Sweep the empty leftover area once. Both numbers are factors. |
| 035 | Name | A factor divides a number exactly. | Retain division and the phrase “No remainder”. Give the exact-division definition for positive whole numbers. |
| 036 | Setup | Let's check each number in order. Start with 1. | Pin Division and Factor pair column headers. Cue the first empty row. Begin with divisor 1. |
| 037 | Choose | 24 divided by 1 equals what? | Ask 24 ÷ 1. Right side shows 1 × ? = 24. No quotient or pair reveal before Check. |
| 038 | Confirm | 24 divided by 1 equals 24. | Fill 24 in the quotient cube. Keep the partner as ? until the next beat. |
| 039 | Transfer | So 1 × 24 is a factor pair. | Copy 24 to the partner socket. Read 1 × 24 = 24 and register the pair once. |
| 040 | Choose | 24 divided by 2 equals what? | Add the second row for 24 ÷ 2. Keep row 1 still. Check the chosen quotient. |
| 041 | Retry | Not quite! 2 × 10 gives 20. | For 10 show 2 × 10 = 20 ≠ 24. Never render 24 ÷ 2 = 10 as fact. Break only the submitted 10. |
| 042 | Confirm | 24 divided by 2 equals 12. | Settle quotient 12. Leave 2 × ? = 24 unresolved for the transfer. |
| 043 | Transfer | So 2 × 12 is a factor pair. | Copy 12 across. Read 2 × 12. Link divisor and partner to the exact division. |
| 044 | Choose | 24 divided by 3 equals what? | Add 24 ÷ 3. Keep the two verified rows available. |
| 045 | Confirm | 24 divided by 3 equals 8. | Verify 8 and cue the right-hand placeholder. |
| 046 | Transfer | So 3 × 8 is a factor pair. | Move a copy of 8 across and register 3 × 8. |
| 047 | Choose | 24 divided by 4 equals what? | Add 24 ÷ 4. Display 4 × ? = 24 beside it. |
| 048 | Confirm | 24 divided by 4 equals 6. | Settle 6 as the quotient. Hold the left side steady. |
| 049 | Transfer | So 4 × 6 is a factor pair. | Land 6 next to 4. Register 4 × 6 once. |
| 050 | Model | Next, let's divide by 5. | Treat the PDF’s Next plus empty picker as a prediction pause. Show a noninteractive ? and Next for the demonstration. |
| 051 | Model | 24 divided by 5 leaves a remainder of 4. | Group 24 into four groups of five with four left. Show 24 = 5 × 4 + 4 and “4 remainder 4”. |
| 052 | Explain | So 5 is not a factor of 24. | Mark the row “Not a factor” because four are left. Do not punish a correctly demonstrated remainder. |
| 053 | Choose | Let's check 6. | Try 24 ÷ 6. Retain the nonfactor row. Do not confuse a missing pair with a missing calculation. |
| 054 | Confirm | 24 divided by 6 equals 4. | Settle quotient 4, then show 6 × 4. It divides exactly. |
| 055 | Compare | 6 × 4 is the same pair as 4 × 6. | Connect 6 × 4 to 4 × 6. Swap a ghost copy to show coincidence. Credit stays at four pairs. |
| 056 | Explain | From here, the pairs only repeat. No new pairs remain. | For 24 the larger partner is now first. Further exact pairs reverse earlier ones. Avoid claiming that all later divisors work. |
| 057 | Summary | Here are all four factor pairs of 24. | Keep just the four unique pairs of 24, sorted by smaller factor. |
| 058 | Collect | Collect each number from the pairs. | Copy all eight operands to ordered sockets. Keep the source pairs until the last landing. |
| 059 | Summary | 24 has eight factors. | Show 1, 2, 3, 4, 6, 8, 12, 24. Count eight factors, distinct from four pairs. |

### A square number

| Page | State | Source cue | Direction and feedback |
|---|---|---|---|
| 060 | Setup | Now let’s use the same method to find the factors of 36. | Replace 24 with 36 while retaining the two-column scaffold. Fade previous rows only. |
| 061 | Model | 36 ÷ 1 = 36. | 36 ÷ 1 = 36. Move quotient across to 1 × 36. |
| 062 | Model | 36 ÷ 2 = 18. | 36 ÷ 2 = 18. Add 2 × 18 without moving row 1. |
| 063 | Model | 36 ÷ 3 = 12. | 36 ÷ 3 = 12. Add 3 × 12. |
| 064 | Model | 36 ÷ 4 = 9. | 36 ÷ 4 = 9. Add 4 × 9. |
| 065 | Model | 5 leaves a remainder of 1. | Make seven groups of five and one leftover. Show 36 = 5 × 7 + 1. |
| 066 | Explain | 5 is not a factor of 36. | Leave the one unit distinct. Mark 5 as a nonfactor of 36. |
| 067 | Choose | Now check 6. | Ask 36 ÷ 6. Use the same accessible picker as 053. Allow 6 as an answer. |
| 068 | Confirm | 36 divided by 6 equals 6. | Settle quotient 6. Display 6 × 6 as two separate operand positions. |
| 069 | Explain | Sometimes both numbers in a pair are the same. | Highlight both sixes together. A repeated operand still makes a valid pair. |
| 070 | Collect | Write 6 only once in the factor list. | Let two copies meet at one 6 in the destination list. Keep both sixes in the equation. |
| 071 | Summary | Here are all the factor pairs of 36. | Show five pairs, 1 × 36, 2 × 18, 3 × 12, 4 × 9 and 6 × 6. |
| 072 | Summary | 6 appears just once among the factors of 36. | List 1, 2, 3, 4, 6, 9, 12, 18, 36. Accent just one 6 among nine factors. |

### Factor properties and common factors

| Page | State | Source cue | Direction and feedback |
|---|---|---|---|
| 073 | Compare | Look at these three lists of factors. | Stack lists for 6, 15 and 24. Align their starting positions. Leave room at right for counts. |
| 074 | Explain | 1 is a factor of every positive whole number. | Highlight the three leading 1s and connect each to 1 × n = n. |
| 075 | Explain | Every positive whole number is a factor of itself. | Highlight 6, 15 and 24 at the ends of their own rows. Link each to its row heading. |
| 076 | Explain | No factor is greater than the number itself. | Sweep up to each row’s last value. A positive integer partner is at least 1, so the factor cannot exceed the product. |
| 077 | Explain | A positive whole number has a limited number of factors. | Add counts 4, 4 and 8. A factor must lie between 1 and its positive whole number, inclusive. |
| 078 | Compare | Here are the factors of 24 and the factors of 36. | Show the complete ordered factor rows of 24 and 36. Preserve natural order, even when columns differ. |
| 079 | Select | Some numbers are in both lists. Tap them. | Tap every shared value. A tap marks a value once. Use Check for set equality. No automatic hints on selection. |
| 080 | Retry | Not quite! 8 is a factor of 24, but not of 36. | 8 divides 24 but leaves 4 when dividing 36. Break only a wrong selection copy. Preserve valid selections. |
| 081 | Confirm | That's right! 1, 2, 3, 4, 6 and 12 are in both lists. | Link matching 1, 2, 3, 4, 6 and 12 across rows. Both instances become green on success. |
| 082 | Collect | These are the common factors of 24 and 36. | Bring one copy of each shared value into a third row. Name common factors as the row settles. |
| 083 | Explain | 1 is a common factor of any two numbers. | Trace the shared 1 in the two rows and the result. Generalise to any two positive whole numbers. |
| 084 | Select | Here are the factors of 12 and 15. Tap the common factors. | Reset for 12 and 15. Show full factor lists and ask for every common factor. |
| 085 | Retry | Not quite! 5 is a factor of 15, but not of 12. | 5 divides 15, but 12 = 5 × 2 + 2. Retry with valid work retained. |
| 086 | Confirm | That's right! 1 and 3 are the common factors of 12 and 15. | Accept precisely 1 and 3. Show them once each in the common row. |
| 087 | Recap | Let's recap what we've learned about factors. | Use 24. Pace six statements on exact division, 1, itself, upper bound, finite count and shared factors. Tie each to a visual. |

### Build positive multiples of 6

| Page | State | Source cue | Direction and feedback |
|---|---|---|---|
| 088 | Bridge | We found numbers that multiply to give 6. | Recall 1 × 6 = 6 and 2 × 3 = 6. Focus attention on the product 6. |
| 089 | Transform | Now let's multiply 6 by other numbers. | Move a copy of 6 into the first operand position. Preview 6 × 1 and 6 × 2 with results, then isolate row 1. |
| 090 | Model | 6 multiplied by 1 gives 6. | Reveal one group of six and 6 × 1 = 6. The repeated group remains the same size. |
| 091 | Model | 6 multiplied by 2 gives 12. | Add another six. Show 6 × 2 = 12. Keep the first row. |
| 092 | Choose | Complete the next product. | Ask for 6 × 3. Keep 6 and 12 visible. Reveal the result picker after the question. |
| 093 | Retry | Not quite! Add 6 to 12. | Return to 12. Trace a +6 jump without printing its endpoint. Return to 092. |
| 094 | Confirm | 6 multiplied by 3 gives 18. | Settle 18. Show three equal groups and the product on the same cue. |
| 095 | Choose | Find the next product. | Add 6 × 4 = ?. Retain previous products. |
| 096 | Confirm | 6 multiplied by 4 gives 24. | Settle 24. Touch the preceding 18 and trace one more +6 hop. |
| 097 | Choose | Find one more product. | Ask for 6 × 5. Keep the answer position fixed. |
| 098 | Confirm | 6 multiplied by 5 gives 30. | Show 30. A fifth group joins the previous four. |
| 099 | Collect | Look at the products we got. | Emphasise only products 6, 12, 18, 24 and 30 down the result column. |
| 100 | Name | These are the positive multiples of 6. | Move the five products into one row. Add an ellipsis and name positive multiples of 6. |
| 101 | Explain | Multiply by 1, 2, 3, and so on to get positive multiples. | Link 1, 2, 3, … to 6, 12, 18, … one calculation at a time. Keep the rule aligned with its examples. |
| 102 | Explain | 6 is the first positive multiple of 6. | Return focus to the first 6. Show 6 × 1 = 6 below. |
| 103 | Explain | Every positive whole number is a multiple of itself. | Generalise using n × 1 = n in speech as “any positive whole number times one is itself”. |
| 104 | Explain | No positive multiple of a number is smaller than the number itself. | Start at 6. Trace forward only. The multiplier is at least 1 for a positive multiple of a positive whole number. |
| 105 | Extend | We can keep adding 6 to get more multiples of 6. | Add 6 to 30 to reach 36 and again to reach 42. Move the ellipsis right after each landing. |
| 106 | Explain | Positive multiples never end. | Show one last outward ripple on the ellipsis. A further +6 is always possible. Stop motion. |

### Transfer to 8

| Page | State | Source cue | Direction and feedback |
|---|---|---|---|
| 107 | Choose | Find the first four positive multiples of 8. | New base 8. Request four products one at a time. Ask 8 × 1 first. |
| 108 | Confirm | 8 multiplied by 1 gives 8. | Show 8 as first positive multiple. Keep the multiplier 1 distinct from the result. |
| 109 | Choose | Complete the next product. | Ask 8 × 2. Retain 8 × 1. |
| 110 | Confirm | 8 multiplied by 2 gives 16. | Settle 16. Trace one +8 hop. |
| 111 | Choose | Complete the next product. | Ask 8 × 3. Retain 8 and 16. |
| 112 | Retry | Not quite! Add 8 to 16. | Show the hint 16 + 8 with the endpoint hidden. Return to 111. Never award a point for the hint. |
| 113 | Confirm | 8 multiplied by 3 gives 24. | Settle 24. Reinforce the relationship between 16 + 8 and 8 × 3. |
| 114 | Choose | Complete the next product. | Ask 8 × 4. Keep three prior results. |
| 115 | Confirm | 8 multiplied by 4 gives 32. | Settle 32 and show one more group of eight. |
| 116 | Collect | These are the first four positive multiples of 8. | Move 8, 16, 24 and 32 into one ordered row. The requested first four are complete. |

### Common multiples

| Page | State | Source cue | Direction and feedback |
|---|---|---|---|
| 117 | Compare | Here are the first eight positive multiples of 6 and of 8. | Build two rows of eight positive multiples each, for 6 and 8. Do not pre-highlight common entries. |
| 118 | Select | Some numbers are in both lists. Tap them. | Ask for all shared values in these displayed rows. Compare values, never column indices. |
| 119 | Retry | Not quite! 30 is a multiple of 6, but not of 8. | 30 = 6 × 5, but it lies between 8 × 3 and 8 × 4. Preserve valid selections. |
| 120 | Confirm | That's right! 24 and 48 are in both lists. | Green 24 and 48 in both rows. Show 6 × 4 = 8 × 3 and 6 × 8 = 8 × 6 on separate beats. |
| 121 | Collect | These are common multiples of 6 and 8. | Move copies of 24 and 48 into a third row. Say these are common multiples, leaving room for more. |
| 122 | Extend | We can keep going: 72, 96, … Common multiples never end. | Append 72 then 96 then …. Verify 72 = 6 × 12 = 8 × 9 and 96 = 6 × 16 = 8 × 12. These are beyond the displayed rows. |
| 123 | Select | Here are multiples of 3 and 4. Tap the common multiples. | Show eight positive multiples of 3 and eight of 4. Ask which displayed values occur in both rows. |
| 124 | Retry | Not quite! 9 is a multiple of 3, but not of 4. | 9 = 3 × 3, between 4 × 2 and 4 × 3. Retry only the mistaken or missing selection. |
| 125 | Confirm | That's right! 12 and 24 are common multiples of 3 and 4. | Collect 12 and 24. Clarify these are the matches shown, not the entire infinite sequence. |
| 126 | Recap | Let's recap what we've learned about multiples. | Use 6, 12, 18, 24, 30, 36, …. Pace the rule, itself, lower bound, continuation and shared multiples. |

### Connect the two roles

| Page | State | Source cue | Direction and feedback |
|---|---|---|---|
| 127 | Bridge | We've explored factors and multiples. Let's see how they're connected. | Clear the lists and centre the single transition line. Carry a 6 forward into the next fact. |
| 128 | Model | One multiplication connects factors and multiples. | Build 6 × 4 = 24 on a fixed baseline. Avoid role labels until the next cues. |
| 129 | Explain | 6 and 4 multiply to give 24. So, both are factors of 24. | On “6 and 4” highlight the two inputs. Close one bracket over both and name them factors of 24. |
| 130 | Explain | 24 is a multiple of both 6 and 4. | Shift focus to 24 without moving the line. Label it a multiple of both 6 and 4. |
| 131 | Name | The numbers we multiply are factors of the product, and the product is a multiple of both numbers. | Rebuild the embedded diagram as live elements. Show both brackets together with Factors of 24 and Multiple of 6 and 4. |
| 132 | Drag | Drag the labels to the correct numbers. | Use the embedded 5 × 3 = 15. Factors goes over 5 and 3. Multiple goes over 15. Validate both before Next. |
| 133 | Transfer | Factors and multiples are connected. | After confirming 5 × 3, explicitly introduce a new fact, 3 × 4 = 12. Label both roles. Change premature Finish to Next. |
| 134 | Recap | Let's recap factors. | Factors of 12 are 1, 2, 3, 4, 6, 12. Review exact division, ordered search, endpoints, maximum, finite list and common factors. |
| 135 | Finish | Let's recap multiples. | Show 12, 24, 36, 48, 60, …. Review positive multipliers, itself, lower bound, endless continuation and shared multiples. Finish once. |

## 8. Fractions • separate original practice path

This is an original design extension requested in the written brief. The source PDF supplies no fraction syllabus, grade, assessment order or narration. Keep these F IDs separate and configurable. Use the same cave, feedback, Check, Next and replay system. A child should be able to describe the whole, read a fraction, construct it, locate it, recognise an equivalent amount and compare two fractions of the same whole.

Every symbolic fraction shown as a task, option, answer or worked value occupies one CSS 3D ice cube. Stack live numerator, a centred horizontal rule wide enough for the longer number and denominator inside the front face. Keep the glyphs frontal throughout. Use an accessible label such as “three quarters” and hide decorative duplicates. Narration can spell out the value. Use the neighbouring bar or number line to show quantity. The cube is a holder for the symbol. Its 3D perspective, apparent volume and random fragments never encode quantity.

| ID | Spoken line | Build, interaction and success | Corrective response |
|---|---|---|---|
| F01 | “This strip of ice is one whole. Which strip shows four equal parts?” | Show three equal-length strips with four equal pieces, four unequal pieces, or three equal pieces. Tap a strip, then Check. A small answer cube records the choice. | Align the widths from the same starting edge. Four pieces alone are insufficient. Break the answer copy only. |
| F02 | “Divide one whole into four equal parts. One part is one quarter.” | Draw three cuts, then fill one interval. Form the denominator on “four” and the numerator on “one part”. Let the learner match the strip to 1/4, 1/3 or 4/1 in cubes. | “Count all the equal parts first. Then count the part we used.” |
| F03 | “Make three quarters. Tap three of the four equal parts.” | Anchor 3/4 in a cube. Four toggleable equal cells, any three accepted. The answer cube reflects the current count over 4. Green on Check only. | If two are filled, show 2/4 beside the target and say “You chose two parts. We need three.” Keep the fill editable. |
| F04 | “Which fraction shows the blue part?” | Show five equal cells with two shaded, including a non-adjacent example. Choices 5/2, 2/3, 2/5. Correct 2/5. Align the numerator to selected pieces and denominator to the whole partition. | “There are five parts altogether. Three is the number left unshaded.” Use the second sentence only for 2/3. |
| F05 | “Place three quarters between zero and one.” | Morph a strip into a line of four equal intervals with five ticks. Snap the 3/4 cube to a tick by touch, drag or arrow keys. Start unplaced. Correct at index 3 from 0. | Show the number of completed intervals from zero to the attempted tick. Count spaces, not marks. |
| F06 | “Can two fractions name the same amount?” | Stack equal-length halves and quarters aligned at zero. Fill one half. Choose the matching cube among 1/4, 2/4, 3/4. On Check, extend a vertical guide between equal endpoints. Keep 1/2 and 2/4 visible. | Maintain the same whole. Show whether the chosen bar ends too early or too late. |
| F07 | “Which is greater, one third or one sixth?” | Show two equal wholes. Let the learner choose 1/3 or 1/6. After Check superimpose lengths with a shared left edge. | “When we divide the same whole into more equal pieces, each piece gets smaller.” |
| F08 | “Which is greater, three fifths or four fifths?” | Keep fifths equal. Choose 4/5. Slide the extra fifth into view after Check. | “Both use fifths. Count how many fifths each has.” |
| F09 | “Four quarters make one whole. Where would one more quarter land?” | Provide a line from 0 to 2 in quarters. Place the 5/4 cube at tick 5. Join four quarters, then add one. | “One whole is four quarters. Start there and take one more quarter step.” |
| F10 | “Build a fraction equal to one half using sixths.” | Six equal cells, any three accepted. Connect 3/6 and 1/2 to the same point. Finish with two learner-controlled recap cues about equal parts and equal amounts. | Keep chosen pieces. Compare their endpoint with the halfway mark. Offer another attempt without an automatic solve. |

A numeric fraction object stores raw integer numerator and strictly positive denominator. Keep unsimplified forms for teaching. For these small values use a.n × b.d versus b.n × a.d for magnitude. Use equality of both raw fields for an exact representation prompt, equal cross products for an equivalence prompt, and an exact tick index for placement. A task asking for three sixths must not accept one half when the required representation is sixths. Accept zero selected cells as a mathematical zero in a building task. Distinguish no submission from an intentional zero. Never use floating point string comparison. Never create a zero denominator, unequal mathematical parts, unequal wholes for an unqualified comparison or a misleading 3D foreshortened bar.

## 9. Navigation and QA contract

Correct paths below give the essential branch routes. All unlisted sequential teaching steps follow the ledger. Back follows the visited history. Retry restores the originating interactive state, its evidence and valid selections. Store attempts separately from the route. Page 041 is a feedback pattern for a bad quotient. Pages 093 and 112 generalise to other terms by substituting the actual base and previous product. At the first term use one group instead of referring to an unseen previous row.

| Question states | Success | Failure |
|---|---|---|
| 002, 007, 011, 013 | 003, 009, 012, 015 respectively | 008 or 014 variant → originating state |
| 021, 023, 025, 027 | 022, 024, 026, 028 respectively | 029 → originating state. Done follows §4. |
| 037, 040, 044, 047, 053, 067 | 038, 042, 045, 048, 054, 068 | 041 template with current operand and choice → retry |
| 079, 084 | 081, 086 | 080, 085 respectively → retry |
| 092, 095, 097 | 094, 096, 098 | 093 template → retry |
| 107, 109, 111, 114 | 108, 110, 113, 115 | 112 template → retry |
| 118, 123 | 120, 125 | 119, 124 respectively → retry |
| 132 | Confirm current example, then 133 → 134 → 135 → Finish | Keep correct work. Restore failed label and retry 132. |

### Numerical acceptance tests

| Test | Required result |
|---|---|
| 6 and 15 | Two unique pairs each. Reversal never duplicates. Check either valid first choice. |
| 24 | Four pairs, eight factors. Confirm all 24 discovery orders and both orientations. 24 ÷ 5 gives quotient 4 remainder 4. |
| 36 | Five pairs, nine factors. 36 ÷ 5 gives quotient 7 remainder 1. 6 × 6 contributes one distinct 6. |
| Common factors | (24,36) → {1,2,3,4,6,12}. (12,15) → {1,3}. Correct subsets are incomplete. |
| Positive multiples | First eight for 6 are 6,12,18,24,30,36,42,48. For 8 they are 8,16,24,32,40,48,56,64. |
| Common multiples | Displayed intersections are {24,48} and {12,24}. 72 and 96 extend the first. For 3 and 4 the next common multiple after 24 is 36. |
| Roles | Inputs 5 and 3 are factors of 15. 15 is a multiple of each. Recheck new roles for 3 × 4 = 12. |
| Fractions | Accept 2/4 = 1/2, 3/6 = 1/2 and 5/4 > 1. Reject 1/3 < 1/6. Reject denominator zero. Test exact-form and equivalence validators independently. |

### Playwright and manual review

- Write deterministic maths tests and a route crawler. Give every source ID an automated fixture, including conditional errors and both Done routes. Run clean, alternate, wrong-first and repeated-retry journeys. Include wrong examples 2 × 2, 3 × 4, 3 × 6, quotient 10, extraneous 8, 5, 30 and 9 in their proper contexts. Assert a clean path never visits error states and all valid paths finish.
- Test each question before narration ends, after it ends, with empty selection, with double taps, with changed choices and on retry. Verify no auto-check on selection, no duplicate awards, no lost validity and no unrequested input changes after 30 seconds of inactivity. Test both input orders for an already-found pair and repeated equal factors.
- Check 1920 × 1080, 1366 × 768, 1280 × 720, 1024 × 768, 844 × 390, 667 × 375 and portrait fallback. Inspect word wrapping, long captions, dropdown clipping, dense rows, role brackets, wrong-product widths and finger occlusion. Compare measured bounds at rest and mid-animation, especially 004, 018, 053, 070, 079, 087, 105, 122, 131, 132 and F05. Check keyboard-only play and reduced motion.
- Capture before, midpoint and settled frames for the first swap, collection, fracture, equal-parts build and label drop. At 60 Hz aim for a 16.7 ms frame budget on an integrated GPU. Profile actual devices when available. Degrade glints, shadows and fragment count before sacrificing text or input. Verify no orphaned animation, media playback, accumulating RAF loops, invisible focus targets or console errors after 20 retries and repeated restarts.
- Run the offline build with network disabled. Check recorded, absent and interrupted audio. Test suspended tabs and resume. Verify every timecoded file against its transcript and collect drift logs. Manually review the relationship between the spoken word and the visual in addition to automated checks.
- Fix issues and rerun the affected tests, then run the whole suite. Return the working build, source, local launch instructions, a page-to-state coverage table, reference observations, cue manifest and a concise test report with actual pass/fail counts, missing media, unverified browsers and remaining risks. Do not assert flawless sync, zero bugs or tested devices without evidence.
