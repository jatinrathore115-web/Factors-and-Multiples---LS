# Claude Code • Factors & Multiples | Ice Cave learning section

Upgrade the learning section in the current repository. Work across interaction design, mathematics instruction, game art, front-end implementation and testing. **Implement the changes in the project, play through them, fix the issues and return a working build.** This is the complete brief for the Factors & Multiples learning section only. It supersedes earlier instructions about extra practice modules. Leave the rest of the game, existing save data, introduction, assessment and deployment settings intact.

The child should know what to look at, what to do, and why an answer works. Use one visual change to explain one mathematical relationship. Make collecting, matching and reorganising the numbers the enjoyable part of the game. A clean screen should remain understandable if paused halfway through an explanation or played without sound.

## 1. Read the project before changing it

- Locate the learning entry point, screen data, shared layout, sound manager, narrator cues, asset folders, transitions, navigation and tests. Preserve working mechanics and public interfaces. Fix repeated design problems in shared components. Keep unrelated user changes intact.
- Use **Factors and Multiples - LS(1).pdf** for concepts, prompts, feedback, example values and question order. Inspect embedded visuals, especially 131–132. The attached export has visible feedback but no separate comment annotations. If the repository contains newer review notes, reconcile them page by page. The 135 pages include examples and alternative outcomes. Do not force a child to watch mistakes they did not make.
- Use **Screenshot 2026-12-23 180153.webp** as the persistent background. Use **Factors & Multiples Ice Cave.png** for the introduction and **Ice cube factor pair challenge.png** for the question layout. If filenames differ, match by visible content. The first reference has the bird next to 6, 12, 18. The second has two cyan unknowns, a fixed gold 6 and a single Check button. Rebuild every interactive element separately. Avoid baking text or controls into the artwork.
- If a reference is missing, use the equivalent project asset and the layout rules below. Report the gap. Preserve the teal bird’s exact silhouette, colours and proportions. If only one pose is available, move the intact sprite slightly. Do not stretch its face, invent a new character or animate the entire screenshot.
- Capture the current versions of 001, 002, 018, 053, 079, 087, 118 and 132 at desktop and small landscape size. Identify the main visual problem on each. Implement 001–010 first to establish the design, test a correct answer, wrong answer, duplicate pair, swap and replay, then apply the components to every remaining state without waiting for approval.
- Use the ledger in §7 for complete page coverage. §8 specifies exactly how important transitions work. §9 defines when the build is ready. Deliver editable source and an offline build. Do not stop after a plan, a mood board, two polished pages or a list of proposed fixes.

## 2. Visual direction and game feel

### Establish a clear visual hierarchy

Treat the centre of the ice cave as the stage. The blue-violet crystal edges frame the work. The light horizon is behind the cubes, the teacher speaks from above, and the main action stays below the maths. Keep the open ice visible between those three regions. The learner’s eye should follow the narration to the object being discussed and then to the next available action.

Before adding any element, identify its job. Keep it if it explains the idea, accepts input, preserves previously discovered evidence or provides necessary navigation. Remove decorative duplicates. Do not add a dashboard, sidebars, running score, extra heading under the question, repeated progress text, timer, hearts, trophy shelf, permanent sparkles, hovering hint arrows, answer letters, tick marks or angry faces.

| Element | How to build it | What stays quiet |
|---|---|---|
| Cave | Mount once, match the supplied composition, use soft natural blues. If a pale patch reduces contrast, add one local gradient beneath the affected content. | No global blur, dark wash, falling snow, foreground objects or camera movement during calculations. |
| Bird | Anchor just over the left end of the narrator capsule, outside its text box. Face the working area. Give it a small anticipatory lean before a demonstration or one nod after a solution. | No constant bobbing while reading. No moving beak without appropriate frames and voice cues. |
| Narrator | One navy capsule, fine cyan edge, very soft underside. Use clear white rounded lettering. Emphasise a single current term in pale gold. | Never repeat the entire line in a second panel. Use the cue area again for feedback. |
| Ice | A translucent cyan shell with bright top-left highlights, darker lower-right bevel, thin rim, one corner glint and a clean front. Place the number on a stable separate layer. | No ice cracks, glare, opaque glare streaks, patterned texture or reflections across the digit. |
| Target | Keep a warm amber rim, gold interior and ink digit on the target while the child chooses. Confirm with a brief rim pulse. | The target is never a picker. It does not move or fracture after a mistake. |
| Controls | A gold primary button, dark readable text, restrained lower bevel and contact shadow. Round blue Back and Sound controls. Include a keyboard-accessible Replay action in the narrator area. | No extra submit button, duplicate arrows, perpetual pulse or icons inside every tile. |
| Evidence | A saved pair becomes a small, quieter pair of connected values on the ice. Confirmed rows retain readable text and a stable location. | No deep stacked panels. Keep solved evidence visible only while it helps the current step. |

### State changes the child can recognise

- **Available** — cyan face with dark number or a clear question mark. Only editable sockets get a small down-chevron. Before the question ends, omit the chevron and disable input.
- **Selected** — thin dark-blue inset outline, a slight lift and a definite press response. Reserve green for checked, correct work. Avoid using gold selection styling that could be mistaken for the target.
- **Correct** — the actual selected answer becomes emerald, the narrator confirms the fact and the result remains visible. Subsequent saved copies can settle to a quieter mint tint.
- **Incorrect** — show what the attempt actually produced. Then break only the submitted answer shell or its temporary copy. Keep the proof readable. Incorrect feedback must feel brief and supportive.
- **Already found** — connect the attempt to the matching saved pair, once. It is mathematically valid. No fracture or second reward.
- **Incomplete** — retain valid work. Ask the child to look for another match without disclosing its position. If there is no input, keep Check unavailable.
- **Demonstration** — show plain values without chevrons. A nonfactor discovered through a correct calculation is a valid finding. Give it a clear label rather than an error effect.

### Reward an understanding of the concept

Make a discovery physically change the scene. A factor pair takes its place in the collection. A shared factor creates one new tile from two matching occurrences. Each new multiple extends a trail by one equal jump. A successful role match closes a bracket over the correct numbers. The collection itself shows progress.

At most once at the end of a major concept, let an existing edge crystal catch a short reflection and let the guide nod. Keep both effects outside the equation. Never interrupt a question with a reward modal. Do not deduct lives, award points for repeating a fact or make failure more spectacular than understanding.

Use the opening activity in [Aqua Escape](https://lsaquaescape.vercel.app/) as an optional reference for transferring a choice into an equation, displaying the actual product on a miss and retaining discovered pairs. Use this project's own bird, cave, colours, inputs and progression. Work offline if the reference cannot be opened.

## 3. Layout system and alignment

Use these coordinates as starting values on a **1600 × 900 landscape design surface**. Reflow responsively using CSS Grid, container queries and safe-area insets. Reserve space using the largest expected content in each state family. The screenshot is approximately 16:9. Preserve aspect ratio and both crystal edges. Small letterboxing on a wider display is acceptable. Keep all text and controls live and sharp at actual screen resolution.

| Region | Desktop starting geometry | Alignment rule |
|---|---|---|
| Question | x 250–1340, y 64–182 | Reserve about 105 logical px inside the left edge for the guide overlap. Centre the text in the remaining area. Allow two lines and split long cues at natural clauses. |
| Guide and sound | Guide centre near (265,120), sound near (1480,122) | Give these independent boxes and enough separation from the sentence. Never hide the final word under a control. |
| Short task cue | y 234–300 | Use only for a new interaction, such as “Tap each cube to choose a number.” Remove it once the child knows the action. Reuse its space for feedback or a diagram. |
| First equation | Centre y 458. Operand centres x 474 and 800. Product centre x 1126. Operators x 637 and 963. | Align the digit centres with the visual centres of the operators. Use equally sized slots about 202 px wide. A bottom chevron or shadow must not shift the digit. |
| Supporting work | y 590–700 on a simple screen | Use one of a picker, checked equation, array or earlier pair row at a time in this band. A view requiring two of them must use its own layout template. |
| Main action | Centre x 800, y 775. Suggested 290 × 98. | The slot is shared by Start, Check, Add pair, Next, Try again and Finish. Keep it still through state changes. For the 24 task, put a visually quieter Done beside Add pair. |
| Back | Around (82,775) | Keep away from the answer area and retain its alignment across lessons. |

### Layout templates

1. **Title, 001.** Large white-to-cyan title on two lines. Gold ampersand. One short subtitle. Group the bird with 6, 12 and 18 on a shared ground plane. Centre the group as a whole. Match the visual reference's golden Start button. Leave a clear gap between title, subtitle, character, number row and action.
2. **Single fact, 002–016, 021–035 and 128–133.** Use five grid tracks for value, operator, value, relation and result. Keep the centre line fixed through question, answer and retry. For two equations, stack them with one shared set of column widths. Never make the entire row slide when a digit changes.
3. **Division history, 036–056 and 060–070.** Use one softly translucent slate only if needed for contrast. Align Division and Factor pair headings with the columns. Fix row heights and operator columns. Use a full-size active row, compact previous rows and a labelled remainder. Make the current row and its corresponding pair visible together. On short screens, collapse earlier history behind a compact, accessible review control. Keep comparison rows visible together for 055.
4. **Lists, 017–020, 057–059, 071–086 and 117–125.** Use one row per number with a common left edge, stable label width, uniform value spacing and a reserved result row. Use small cubes, restrained depth and no container per row unless contrast requires one. Do not align matching answers in advance. A centred row of eight tiles may become two groups of four on compact layouts. Preserve the row label and order.
5. **Growing products, 088–116.** Keep the base in the same column, each multiplier in its track, and products vertically aligned. Place the current new group or hop where it can be seen without covering prior results. Collapse the worked list to an ordered sequence only when the narration names the products.
6. **Recaps, 087, 126, 134 and 135.** Retain one live example and one sentence at a time. Use Next or an equivalent accessible step control to move between the existing recap points. Show the corresponding number, interval or bracket as evidence. Retain the full set of recap points in the data. Never fit the whole checklist by shrinking text.

### Optical and responsive checks

- Start with an 8 px spacing scale, 20–32 px between adjacent objects and 36–56 px between concept groups. At each breakpoint check actual painted bounds, including rims, controls, shadows and moving layers. Compare visual centres, not just outer DOM rectangles.
- Use a locally available rounded sans serif with tabular numerals. At the design size start with 76–100 px for large digits, 36–44 px for narration, 34–48 px for compact values, and 30–38 px for button text. Avoid faux bold, condensed text and stroked body copy. Keep the symbols ×, ÷, =, ≠ and … distinct and upright.
- Suggested colours are #0A2E5C ink, #103568 speech background, #EEFCFF white frost, #84DFFF ice, #2379BE bevel, #FFD24D target, #6BE7A5 checked answer, and #FFAF8D correction accent. Test contrast on the actual composited background. Aim for at least 4.5:1 for ordinary text and 3:1 for large text and meaningful control boundaries. Use position, labels and shape as secondary cues.
- Keep touch targets at least 44 × 44 actual CSS pixels, preferably 48 × 48. Use responsive values for text with a readable floor of 16 CSS pixels for ordinary instructions. Reflow when space runs out. A uniformly scaled desktop canvas cannot meet these conditions on every phone. Reduce decorations first, then collapse history and wrap lists. Recheck at 200% zoom.
- On phones, turn the 24-choice grid into a labelled sheet with a fixed header and scrollable choices. Keep the active operand and target visible. Return focus to the edited cube after selection. In portrait offer rotate guidance with a usable continue option. Restore the same mathematical state after resize.
- Each layer gets a job. Put scenery behind shadows, then mathematical objects, then explanatory braces, temporary transfers, the narrator and navigation, and finally active menus. Clip particles to a safe local region. Keep decorative layers out of hit testing.

## 4. Browser implementation

Use semantic HTML, modular plain JavaScript and CSS. Preserve an existing project framework only when integration requires it. Use a local GSAP core timeline if the project already bundles it, otherwise use the Web Animations API with paused animations and a single clock driving currentTime. Choose one owner per property. Use SVG for braces, connectors, number lines, equal partitions and crack masks. Use a single transparent Canvas2D overlay only for debris if appropriate. Avoid WebGL for simple cubes. Never use a remote CDN at runtime.

Suggested responsibilities, adaptable to the repository

    learning/index.html
    learning/styles/{stage,cubes,controls,motion}.css
    learning/content/{factors,voice-manifest}.js
    learning/core/{state,math,clock,progress}.js
    learning/views/{pair-builder,division-table,shared-lists,products,labels}.js
    learning/effects/{cube,fracture,transfer}.js
    learning/assets/{background,guide,vo,sfx,fonts}/
    learning/tests/{math,flow,visual,sync}.spec.js

Ship a local offline bundle or a single HTML export alongside editable sources. Ensure the double-click build works without fetch, remote modules, a service worker or missing media. Keep a development-only jump menu for every page and feedback fixture. Do not expose debug shortcuts in the learner UI.

Each state has a stable ID, sourcePage, concept, view, required state, spoken line, displayed line, cue IDs, retained object IDs, legal inputs, validator, feedback routes, completion rule and exit policy. Store attempts, discoveredPairsByTarget, selectedValues, completedChecks, currentCue, originQuestionId and earnedMilestones separately from the DOM. Reconstruct from data. Back and replay must be idempotent. A transition aborts old listeners, pointer capture, scheduled sound, RAF and animations via a scene token or AbortController.

### Interaction rules

- Flow is enter → narrate → demonstrate or await input → explicit submit → explain → retry or success → Next. Explanation pages use Next after the final cue. Page 004 flows to 005 as a single action. No navigation through a fabricated mistake. No timeouts that move a learner on. Support replay without losing a pending answer or paying twice.
- On a question, render context first. Reveal or enable the picker only after its spoken question is complete. Use native select or an accessible button/listbox. Show selected values inside CSS cubes. Provide keyboard arrows, Enter, Escape, clear, focus return and outside dismissal. Show just one picker, anchored in the reserved space without covering the active cube, question or main action. Don't tint a selected answer green until checked.
- Pair pickers offer all positive integers 1 through target, with both positions independent. For 24 offer a compact scrollable grid. Preserve a selected first factor when choosing the second. Product and quotient tasks use three to five plausible, unique choices including the correct result exactly once. Keep the set stable during a retry. Include 10 for 24 ÷ 2. A broad picker may replace a shortlist. Use Add pair only during the open search on 021–028. Use Check for the other questions, including division by factors of 24. Never prefilter to factors.
- Before validation show a question mark over the relation or an explicit target, so an untested claim never reads as a true equality. Compute the real result on submission. Correct response names the actual fact. For an invalid pair, the two-number attempt can break together. A number such as 2 is still a factor of 6 even if 2 × 2 missed 6. Preserve the target, known facts and underlying choices.
- Duplicate pairs receive a neutral “You found that pair already. Try a different pair.” Pulse the saved row, keep it intact and let the learner edit. Early Done with zero pairs offers “Try one pair, or let’s find one together.” A guided choice goes to 032 with honest wording and no discovery credit. With 1–3 pairs use 030. With four use 031. Both join at 032.
- On common-value tasks track a Set of numeric values. Mark only the tapped occurrence before submission. Follow §8.7 for switching or undoing a selection. After Check compare exact sets. Keep all valid selections. For extra values give one concrete explanation at a time and break only the submitted wrong copies. If the learner has missed values, say “There’s another match. Compare both rows.” No shattering when every selected value is true. Let the learner complete the set. With the correct set, link both occurrences and move one copy into the summary.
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

Use one IceCube component for integers, placeholders and selections. Render numbers in live HTML. The cube is a three-dimensional shell with a stable, legible front. Use a perspective ancestor, preserve-3d, a shallow rotated body, front, top and right faces with matching origins and backface hiding. Position the printed value on a separate front-facing layer that follows translation but stays upright. Keep clipping, filters and group opacity outside preserve-3d ancestors where flattening would occur. Provide a flat bevel fallback.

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
```

This is a starting geometry. Inspect face joins, fill gaps with a back rim, put thin frost along edges, two irregular catchlights at the corners and a soft elliptical contact shadow below. Keep the optical centre clear. Use compact variants for tables and bigger fronts for active questions. Do not apply blur to digits. Crossfade two surface layers to animate colour consistently. The learner must recognise translucent ice at rest.

| Motion | Proposed timing | What to implement |
|---|---|---|
| Enter | 320–440 ms | Rise 12–20 px with opacity and a 0.96→1 scale. Ease out. A single 1.025 overshoot is enough. |
| Choose | 90 ms down, 150 ms release | Give tactile press, return to baseline and show a dark inset rim. Lock the choice in data immediately. |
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
4. For elapsed seconds t, use x = x0 + vx·t and y = y0 + vy·t + 0.5·g·t². For a cube width W in pixels, try horizontal speeds between −1.5W and +1.5W pixels per second, vertical speeds from −2.2W to −0.4W pixels per second and gravity around 9W pixels per second squared. Spin each shard at a different signed rate. Use a local ground plane about 0.8 cube heights below centre, restitution 0.2–0.3, tangential damping near 0.65 and at most one small bounce. Clip debris away from adjacent answers and UI. Fade over the last 180 ms. Remove all fragments by about 950 ms after release.
5. Layer a quiet brittle onset with one short scatter sound. Lower SFX under speech, cap simultaneous shatters and pool objects. For reduced motion use a still crack outline and 150 ms dissolve. Never make incorrect answers more rewarding than correct ones.

## 6. Narration is the master clock

Use recorded voice when available. Inspect the project for recordings and word-level marks before assuming any are missing. Supply editable scripts, cue data, captions, a working silent path and an asset-gap report. Treat synthetic speech as a preview only. Never claim final voice synchronisation until it has been tested against the intended recording.

- Give each spoken variant an ID such as p041.wrong.10, a transcript, audio path, duration and word or phrase timestamps measured against the decoded file. Keep on-screen symbols and spoken text separate. Read 6 × 4 = 24 as “Six times four equals twenty-four.” For variable answers, use approved complete variants or a generic recorded sentence with an accurate equation. Never play a recording about a different attempted value.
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

## 7. Source ledger • all 135 pages

Each row gives the PDF narration or heading and its implementation. Page numbers are source IDs, never a progress denominator. Use the actual submitted values in spoken and visual feedback. Treat all factor and multiple claims within the positive whole-number domain specified here. The sample wrong responses are test fixtures. Use the same interaction pattern for other wrong answers even when the PDF has no separate example. Keep all unique instructional states. Consecutive explanations may share one mounted scene. Respect the indicated Next points and keep replay available.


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
| 083 | Explain | 1 is a common factor of any two positive whole numbers. | Trace the shared 1 in the two rows and the result. Generalise to any two positive whole numbers. |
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

## 8. Motion direction by teaching moment

Use the same motion language across the lesson. Let each movement answer a question about the maths. The times below are starting values for motion, not timings for an unseen recording. Sync the key visual event to its spoken anchor. If a recorded sentence is faster, remove a flourish or group related items. Never rush the mathematical explanation.

### 8.1 Transition engine

- Keep the cave, guide anchor, caption container and navigation mounted. Within a concept, transform only the parts whose meaning changes. Between concepts, carry one familiar object forward. Use a short dissolve only for unrelated objects. Avoid slide-deck wipes, full-screen flashes, constant zooming and changing the whole colour scheme.
- Give repeated values separate visual identities. For example, the two operands in 6 × 6 have different IDs. A common-factor entry has its own ID plus references to both source tiles. Indexing all objects by number alone will lose duplicates and break the proof.
- Measure the starting and ending rectangles after fonts and layout are ready. Reserve destination space before movement. Use FLIP or a temporary, aria-hidden copy in stage coordinates. Transform that copy from its original position to its destination. At the landing frame reveal the destination and remove the copy. Keep a source visible if it remains part of a true equation.
- Use nested elements so layout translation, the 3D shell angle, the pressed state and the glint never compete for the same transform. Use one stage-to-viewport conversion for pointer hits, CSS motion, SVG overlays and the canvas. Respect letterboxing, scroll offsets, resize and device pixel ratio. Recalculate on resize and settle safely if the old route is no longer valid.
- Use cubic-bezier(.2,.75,.25,1) for arrival, cubic-bezier(.45,0,.25,1) for a transfer and cubic-bezier(.4,0,1,1) for a short exit. Use linear time for physically calculated trajectories. Keep digit rotation at zero. Shorten or remove decorative animation with reduced motion, keeping all causal steps visible.
- In any one beat use one main movement with one small supporting cue. An entrance, a spoken definition, a menu and a celebration must never compete. A finished visual remains still until the next meaningful event. Do not start a new instructional beat because a particle effect finished.
- Before anything moves, identify the invariant, the change, the reason and the final still frame. If a movement obscures the invariant, change the movement.

### 8.2 Opening and first choice • 001 → 002

| Event | Motion | Purpose |
|---|---|---|
| First paint | Draw the complete cave without a white flash. Settle the title from 0.97 to 1 over 380 ms. Bring the subtitle in over 180 ms. | Establish the subject before the controls. |
| Illustrate | Give 6, 12 and 18 a short 16 px rise in order with 90 ms separation. Ground each cube with its shadow. Let the bird look along the row once. | Present the sequence as a preview. Do not ask the learner to interpret it yet. |
| Ready | The Start button settles at its permanent centre. Allow an immediate Start click even if the intro flourish has not finished. Cancel unfinished decorative motion cleanly. | Avoid a forced wait. |
| Start pressed | Compress Start over 80 ms. Fade title, subtitle, 12 and 18 over 150–200 ms. Carry the original 6 to the gold result position in about 520 ms. Keep its number readable throughout the colour change. | Preserve the identity of the number the child will make. |
| Next beat | With the target in place, dock the bird at the left of the narrator and introduce the capsule in about 320 ms. Speak the question once. On “two numbers” reveal two empty front faces. On “multiply” reveal ×. On “six” brighten the target edge. | Give the sentence a visible structure. |
| Question ends | Reveal the chevrons and enable both sockets together. The action slot shows Check in a quiet disabled state. Show the short instruction once. | Make the next action unambiguous without exposing any answer. |

Tap a socket to show a compact grid of legal values with a 140–180 ms reveal. Lightly lift the active cube by 3–5 px. The other operand stays visible. On value selection, update data immediately and settle the new numeral in 160–220 ms. Do not rotate a live digit through its back face. Keep the first selection editable. Enable Check only when both choices are present. Selection itself never evaluates the answer.

### 8.3 Proof, swap and recovery • 003–016

**Example A — 2 × 3.** Check locks the pending submission synchronously. Confirm the relationship without moving the equation. The two inputs change to green over 380–500 ms. Land one short light sweep on the gold 6. When useful, show six small unnumbered ice units below as two groups of three. Let the learner see the fact before enabling Next.

For the swap, make the first operand follow an upper arc and the second a lower arc over 780–880 ms. Keep ×, the relation and 6 fixed. Use enough vertical separation that their full bounds do not touch. If the stage is too short, temporarily reduce only the moving copies and use a shorter safe curve. At the end, present 3 × 2 = 6. Use the same six unit IDs to re-form three groups of two. Never add, lose or duplicate a unit. When both equations appear, put a single brace next to them and save just one pair. Use the actual submitted order, including 1 × 6 or 6 × 1.

**Example B — 2 × 2 against 6.** The top line can say “Two times two makes four. We need six.” Put the true equation 2 × 2 = 4 in the proof region. Then append ≠ 6. Outline the shortfall using four filled units and two empty spaces if the hint is needed. After the spoken comparison, fracture the attempted pair’s temporary shell together. Neither 2 is being labelled a nonfactor of 6. Preserve the true proof, the target and any saved pair. Try again rebuilds the two sockets and restores focus. Do not show the wrong numerical equality, even for one animation frame.

**Example C — 3 × 2 after 2 × 3.** Show the correct product, then align small copies with the saved pair. Explain “You found this pair in the other order. Can you find a different pair?” Keep the shelf count unchanged. Never classify it as wrong.

### 8.4 Discovering and naming factors • 017–031, 057–059

- With one target at a time, activate a pair and highlight an individual operand. Draw a faint destination outline only after the narration has introduced collection. Travel to the sorted list in about 460 ms. Briefly align the two rim highlights at landing. Use a matching source and destination cue instead of motion when reduced motion is on.
- Walk through the first pair slowly. Group later transfers into short, readable sets, leaving time between groups. Remove each trail immediately. Never launch eight crossing paths together. After the last landing, say what the new list represents.
- For 24, reserve space for four compact saved pairs. Each accepted pair moves into the next place with its original operand order. An early Done preserves exactly what was found. When presenting the complete worked solution, order pairs by the smaller factor and distinguish newly demonstrated pairs from the learner’s discoveries.
- Explicitly contrast four pairs and eight distinct factors of 24. Show both counts on successive narration cues. Keep the outer bound of the shelf fixed while cards are added.

### 8.5 Multiplication and division • 032–056

Keep 2 × 12 = 24 on the upper baseline. A copy of the product becomes the dividend below on “twenty-four”. A copy of 2 lands after ÷ on “divided by two”. Only reveal 12 when the quotient is spoken. A small arrangement of 24 units in two equal rows of 12 shows that nothing is left. Use a static caption and a single highlight on the empty remainder region. A plain multiplication sign must never be animated into a division sign in a way that temporarily makes the old line false.

For each new divisor, preserve the finished rows. Introduce only the new row and its corresponding unknown partner. On a correct Check, let the quotient settle. On the transfer cue, send a copy from the quotient to the matching partner. Avoid highlighting the completed partner before the child has answered. For a wrong quotient of 10, keep the division as a question and use 2 × 10 = 20 ≠ 24 to explain it.

**Remainder demonstration.** Use the same 24 unnumbered units. Move 20 into four groups of five, leaving four clearly separate. Cue “four left over” only on the remaining four. Show 24 = 5 × 4 + 4. Explain “We can make four groups of five, but four are left. So five is not a factor of twenty-four.” Keep the model and its equation readable. If necessary, temporarily collapse old table rows while demonstrating, then restore the table. Use a similar layout for seven groups of five and one left when dividing 36.

**Stopping point.** When 6 × 4 appears, connect it to the earlier 4 × 6, confirming exact division but no new pair. Show the reason using 5 × 5 = 25, which already exceeds 24. Any pair with both numbers at least 5 would be too large. This makes the stopping rule visible without requiring square-root notation or claiming every larger divisor works.

### 8.6 The square case • 060–077

For 36, reuse the established table rather than teaching the UI again. At 6 × 6 show two separate sixes beside a 6-by-6 unit square. The two operand copies approach the same destination from opposite sides and resolve to one list tile in 500–650 ms. Keep both original operands visible. Say “We use six twice in the multiplication, but list it once as a factor.” Show five pairs, then nine distinct factors. An incorrect “ten factors” count should never appear as a frame during the animation.

When deriving general rules, use one sweep for the first entries of the 6, 15 and 24 lists. Pause. Use a separate sweep for the last entries. Use the examples to illustrate the principle, then explain it using a positive whole-number partner of at least 1. Avoid treating three examples alone as proof for every number.

### 8.7 Common factors and common multiples • 078–086, 117–125

The challenge is to notice equality of values in independent rows. Never pre-connect them, sort them into matching columns, or use the same bright colour to identify the correct matches before Check. Store each selected number once, even when it appears in two places. Before Check mark only the tapped occurrence. If the other occurrence is tapped, move the selection indicator there without adding a second answer. Tapping the currently marked occurrence deselects it. Explain this in accessible control labels.

After Check, compare exact sets. For a missing match, let the child continue. For a wrong inclusion, keep all valid selections, show a proof for that specific number and break just its selected overlay. A wrong choice in a shared-list task can still be a true member of one source list. Neither source list may lose a number.

When complete, use one pair of matching rim highlights at a time. Bring two copies to one destination in the result row with no more than one short connector visible. A child should be able to trace 12 from two different positions in the 24 and 36 lists to one common value. In the multiples task, 24 and 48 are the only matches within the two displayed lists. Extend the common row to 72 and 96 with a separate cue to establish that the sequence continues beyond the examples.

### 8.8 Changing the role of 6 • 088–116

For a moment, spotlight the output 6 in 2 × 3 = 6. Let a copy become the repeated base in 6 × 1. Allow time to see what changed. Say “Before, we made six. Now let’s start with six and make equal groups.” Keep the old equation valid until it leaves. Introduce the new multiplication on a separate baseline.

Use six unnumbered mini-units per group. Add one group and one corresponding jump on different beats if showing both. The completed hop and its product appear together. Withhold the destination on active questions. After an error on 6 × 3, anchor the last confirmed value 12 and cue “Add six to twelve.” Let the child make the final step. If the next attempt fails, offer an optional visual count in groups without auto-selecting a value. For 8 × 3, use 16 + 8. Never reuse a +6 visual on the 8 sequence.

When converting the product column to a row, move only the result tiles into ordered positions. Preserve the order. For a proportional number line, keep distances proportional within the active scale. For an ordinary list, use equal tile spacing and do not imply it is a measured line. Reveal one ellipsis at the end. Stop the effect after a single extension. Do not write “all multiples start at the number” without the word “positive”.

### 8.9 The two roles and final recap • 127–135

- Build 6 × 4 = 24 once. As “factors” is spoken, draw one bracket spanning exactly the two inputs using a 340–450 ms SVG stroke reveal. Label it “Factors of 24”. On “multiple”, emphasise 24 and label it “Multiple of 6 and 4”. The line must not re-centre between the two explanations.
- Transfer to the unsolved 5 × 3 = 15 task. Remove teaching labels first. Make the two empty target regions large and neutral. Display the two draggable terms in a separate tray. A 100 ms lift and a small shadow show pickup. On a valid geometric drop, settle into the selected region over 150–200 ms. A snap means placement only. Grade after Check. A missed drop returns to the tray without a mathematical penalty.
- Confirm 5 × 3 = 15 before introducing 3 × 4 = 12 as a new example. Do not silently replace a learner’s successful answer. Page 133 advances to both recaps. Place Finish only after the last cue of 135. Call the existing completion callback once and return control to the parent game.
- In each recap, combine one sentence, one worked example and a single highlight. The last action may create a gentle reflection on the side crystals. Hold the completed example in place through the end of its narration.

### 8.10 Choose the right level of help

| Situation | Narrator example | Visual response |
|---|---|---|
| Valid pair with a new order | “That makes six. We’ve counted this pair already.” | Match the saved pair and allow editing. |
| Wrong factor pair | “Three times four gives twelve. We need fifteen.” | Hold 3 × 4 = 12 ≠ 15, then fracture the submitted shell. |
| Wrong quotient | “Two groups of ten make twenty. We need twenty-four.” | Outline four empty units. Let the student adjust the quotient. |
| Missing common value | “Your choices work. Can you find another match?” | Preserve valid selections. Leave undiscovered values neutral. |
| One extra value | “Eight divides twenty-four exactly. It leaves four when we divide thirty-six by eight.” | Show 36 = 8 × 4 + 4 for the correction. |
| Wrong next product | “Start at sixteen. Add another eight.” | Draw one unfinished hop. Do not reveal the answer or move on. |
| Labels reversed | “Which numbers do we multiply? Which number do we get?” | Indicate the two bracket regions in sequence, then return the misplaced labels. |
| Repeated difficulty | “Let’s look at the groups.” | Offer a learner-triggered visual hint for the current item, then hand control back. No timed hint or forced solution. |

Use the existing script where it fits. The examples above are conditional variants. Bind all numbers and singular/plural wording to the actual state. Never praise a wrong answer or tell the learner a result different from the one shown.

## 9. Navigation and QA contract

Correct paths below give the essential branch routes. All unlisted sequential teaching steps follow the ledger. Back follows the visited history. Retry restores the originating interactive state, its evidence and valid selections. Store attempts separately from the route. Page 041 is a feedback pattern for a bad quotient. Pages 093 and 112 generalise to other terms by substituting the actual base and previous product. At the first term use one group instead of referring to an unseen previous row. On the fourth pair, 028 goes directly to 031. On the early path, 030 goes directly to 032. Neither branch plays the other.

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

### Playwright and manual review

- Write deterministic maths tests and a route crawler. Give every source ID an automated fixture, including conditional errors and both Done routes. Run clean, alternate, wrong-first and repeated-retry journeys. Include wrong examples 2 × 2, 3 × 4, 3 × 6, quotient 10, extraneous 8, 5, 30 and 9 in their proper contexts. Assert a clean path never visits error states and all valid paths finish.
- Test each question before narration ends, after it ends, with empty selection, with double taps, with changed choices and on retry. Verify no auto-check on selection, no duplicate awards, no lost validity and no unrequested input changes after 30 seconds of inactivity. Test both input orders for an already-found pair and repeated equal factors.
- Check 1920 × 1080, 1366 × 768, 1280 × 720, 1024 × 768, 844 × 390, 667 × 375 and portrait fallback. Inspect word wrapping, long captions, dropdown clipping, dense rows, role brackets, wrong-product widths and finger occlusion. Compare measured bounds at rest and mid-animation, especially 004, 018, 053, 070, 079, 087, 105, 122, 131 and 132. Check keyboard-only play and reduced motion.
- Capture before, midpoint and settled frames for the first swap, collection, fracture, remainder grouping and label drop. At 60 Hz aim for a 16.7 ms frame budget on an integrated GPU. Profile actual devices when available. Degrade glints, shadows and fragment count before sacrificing text or input. Verify no orphaned animation, media playback, accumulating RAF loops, invisible focus targets or console errors after 20 retries and repeated restarts.
- Run the offline build with network disabled. Check recorded, absent and interrupted audio. Test suspended tabs and resume. Verify every timecoded file against its transcript and collect drift logs. Manually review the relationship between the spoken word and the visual in addition to automated checks.
- Fix issues and rerun the affected tests, then run the whole suite. Return the working build, source, local launch instructions, a page-to-state coverage table, before-and-after images, cue manifest and a concise test report with actual pass/fail counts, missing media, unverified browsers and remaining risks. Do not assert flawless sync, zero bugs or tested devices without evidence.

### Visual evidence and final review

Create a local QA page or test-only route to jump directly to source states and sample wrong answers. Keep it out of the learner build. Use deterministic values, the real bundled fonts and the saved user background. Record actual browser, device size, motion mode and audio availability.

| Review | Evidence to return | What must pass |
|---|---|---|
| Composition | Contact sheet of all states with page IDs outside the scene | One legible focal point per step. No clipped content, accidental scroll, redundant prompts or unnecessary HUD. |
| Alignment | Bounds for the two operands, operators, target, narration, evidence area and action on the same viewport | At rest, aim for no more than 2 CSS px of accidental shift in fixed slots. Compare centres of the glyphs, not shadows. |
| Movement | Freeze critical transitions at 0%, 25%, 50%, 75% and 100%. Inspect real-time playback too. | No collision between moving digits, captions, controls or unrelated values. Allow an intentional merge only at the designated landing. No ghost copies left behind. |
| Recap accuracy | Check the five pairs and nine factors of 36, shared-value rows and the two role labels | Every spoken statement matches its current evidence. Both final recap pages remain reachable. |
| Interaction | Tap, drag, keyboard, touch cancellation, resize during a transfer, rapid Check, Back during feedback, Replay twice and mute mid-line | No lost input, duplicated feedback, wrong restoration, second award, hidden focus or stale voice. |
| Continuity | Compare the last stable frame of each state with the first frame of its successor | Shared objects keep their positions unless the specified motion moves them. There is no blank frame between screens. |

Run a final review as a learner with the sound muted. Can I see what to do? Can I tell what changed? Can I explain the answer from what is still on screen? If a screen fails, simplify its competing elements or improve the visual evidence before adding another effect.

Return a concise handover listing changed files, launch instructions, page coverage, corrected issues, test results and remaining gaps. Clearly distinguish real browser checks from code-only tests and confirmed voice synchronisation from preview timing. Finish the implementation and rerun tests after fixes. Do not modify or publish the rest of the game.
