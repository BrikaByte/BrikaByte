# Review reports

Three roles worked on this repository, each a separate Claude agent or session: a creative director (research and direction, see [design-research.md](design-research.md)), an implementation engineer, and an independent reviewer who could read the repository and drive the built site in a browser but not change it. Severity is critical, high, medium or low. No round found a critical problem.

Between rounds 1 and 2 the mascot was rebuilt from the logo artwork as a puppet with real joints, because swapping whole drawings did not look natural. Rounds 2 to 4 judged that version.

## Round 1

| ID | Severity | Where | Problem and why it mattered | Fix |
| --- | --- | --- | --- | --- |
| R1-01 | High | `Header.astro` | "Contact" in the header was cut off on phones | Header keeps only the links that fit |
| R1-02 | High | `Hero.astro` | The main button was cut by the bottom of the first screen at 1280x720 and 1366x768 | Type and spacing follow the window's height |
| R1-03 | High | `page.ts` | Pulling a corner with a finger worked once in six tries; the browser took the touch for scrolling | A pull along the fold moves the flap, any other direction scrolls |
| R1-04 | Medium | `Brik.astro` | Every corner showed the same egg | Each service has its own filling |
| R1-05 | Medium | `Services.astro` | On phones the brik was off screen when a row was tapped, so nothing seemed to happen | Each open row shows its own filling |
| R1-06 | Medium | `Mascot.astro` | The wave ended with a snap | Poses are joint angles with transitions between them |
| R1-07 | Medium | `Hero.astro` | The waving hand was cut on phones and the pause button sat on his arm | Stage and button moved |
| R1-08 | Medium | `Mascot.astro` | In "surprised" the brik floated beside the hand | Hand and brik share one joint |
| R1-09 | Medium | `Projects.astro` | The plate's heading ran into the rim at 320px | Smaller type and inset (finished in round 2) |
| R1-10 | Medium | `export-mascot.mjs` | `code.webp` had one frame, `wave.webp` cut his fingers | New frame and an export check that fails on a still loop |
| R1-11 | Medium | `site.ts` | The copy implied a licence the repository doesn't have, and GitHub was not linked | Copy corrected, link added |
| R1-12 | Medium | `global.css` | Section edges didn't line up on wide screens | One shared page width |
| R1-13 | Low | `page.ts` | "Open the brik" only scrolled | It opens the first corner |
| R1-14 | Low | `Mascot.astro`, `brand/rig` | Visible cut lines on the puppet | Layers repainted (finished in round 2) |
| R1-15 | Low | `export-mascot.mjs` | Emotes cropped badly | New crops |
| R1-16 | Low | `Approach.astro` | Nothing showed the drawings can be pressed | Folded red corner on each |
| R1-17 | Low | several | Footer tiles, a stray pixel, heading spacing, the plate in landscape | Fixed |
| R1-18 | Low | `Contact.astro` | Said a draft was open before it was, and long texts broke GitHub's address limit | Wording and a length check |

## Round 2

All of round 1 was fixed except parts of R1-09, R1-14 and R1-17, which came back as the items below. Verdict: do not ship yet.

| ID | Severity | Where | Problem and why it mattered | Fix |
| --- | --- | --- | --- | --- |
| R2-01 | High | `global.css` | The focus ring on the main buttons was dark on dark, so keyboard users lost their place | Cream ring on dark grounds, with a test |
| R2-02 | High | `brand/rig` | The sleeve in the eating pose looked like a cardboard flap | Sleeve redrawn with folds |
| R2-03 | Medium | `Mascot.astro` | One eye blinked alone in "surprised" | Both lids run on one clock |
| R2-04 | Medium | `pose.ts` | The hand dived for a new brik again whenever he scrolled into view | The dive plays once, on the change of pose |
| R2-05 | Medium | `Services.astro` | He celebrated off screen, and there was a hole under the brik | Brik and mascot hold to the bottom of the window; on phones he follows the last row. With a test |
| R2-06 | Medium | `404.astro` | He floated 34 to 147px above the counter; "This plate's empty." beside a full plate | Stands on the counter, new heading, with a test |
| R2-07 | Low | `brand/rig` | Cut marks at 2x on neck, plate and shoulder | Repainted |
| R2-08 | Low | `Hero.astro` | Tassel touched the headline on wide screens | Headline a little smaller |
| R2-09 | Low | `brand/rig` | The raised hand read as a mirrored fist | Open palm drawn in the logo's line style |
| R2-10 | Low | `Approach.astro` | Drawings touched each other | Gap between the steps |
| R2-11 | Low | `website/README.md` | Said every push publishes | Says which paths do |

While fixing these, the engineer also found that a raised arm made the page 7px wider than a phone. The width test missed it because it measured too early; both are fixed.

## Round 3

R2-01 to R2-11 were confirmed fixed, with small cosmetic leftovers on the mascot. Verdict: do not ship until R3-01 and R3-02 are fixed.

| ID | Severity | Where | Problem and why it mattered | Fix |
| --- | --- | --- | --- | --- |
| R3-01 | High | `Hero.astro` | The intro text ran over his tassel on windows 900 to 1180px wide | Narrower text column, with a test at seven sizes |
| R3-02 | Medium | `pose.ts` | Poked quickly, his arm jumped up to 279px in one frame | Movements under way are measured apart and never added twice, with a test |
| R3-03 | Low | `page.ts` | Pause let movements already under way finish, for up to 1.5s | Pause ends them at once |
| R3-04 | Low | `brand/rig` | A flat dark patch where the arm had been, and a small notch in the white outline at the jaw | Patch repainted as a sleeve; notch left |
| R3-05 | Low | `Services.astro` | On phones his reaction to the first corner is below the screen | Left: each open row shows its own filling there |
| R3-06 | Low | `Services.astro` | In tall windows the brik slid under the pointer as rows opened | It stays put in tall windows |
| R3-07 | Low | `Mascot.astro` | The celebration plays again when he scrolls back into view | Left on purpose: he celebrates when you can see him |
| R3-08 | Low | this file | Quoted a private remark | Removed |

## Round 4

The round 3 fixes were confirmed: with 150 to 1300ms between pokes, his arm never moved more than 19px in a frame. Verdict: ship once R4-01 is fixed.

| ID | Severity | Where | Problem and why it mattered | Fix |
| --- | --- | --- | --- | --- |
| R4-01 | High | `Hero.astro` | In wide, short windows such as 1366x700 the headline fell onto two lines and ran over the tassel | Always three lines above 56rem, with these sizes in the test |
| R4-02 | Low | `Services.astro` | In some tall windows he celebrated below the screen | He holds to the bottom of the window there too, with two of these sizes in the test |

The engineer checked these two fixes on the final build, with the reviewer's remedy, the tests and a sweep of window sizes. The reviewer did not run a fifth round.

## Mascot rework

The four rounds passed the mascot too easily. The engineer went over every pose again beside the logo. No separate reviewer has checked this part.

| Problem | Fix |
| --- | --- |
| The hand-drawn arm and open palm did not look like the logo | Removed. He raises his own brik instead, with the arm and hand from the logo |
| His open eye, closed smile and surprised mouth did not match his face | Redrawn to match the original eye and line weight. Every other face part is cut straight from the logo |
| Stray lines at the eyelids and brows, a notch at his jaw, a dash on the sleeve | Cleaned in `build.py` and the rig drawings |
| The bitten brik missed his mouth | Arm and head angles changed so the bite meets it |
| Raised, the brik came close to the text, the share card headline and the phone edge | Lower arm, narrower paragraph, new card layout, and a test |
| When he raised the brik, his wrist lay on top of the cuff and showed where it was cut. The hand's outline was ragged and bits of neck clung to the brik | The wrist now runs on inside the sleeve and the cuff lies over it. Clean ink line around the hand and the brik |
| On phones he can be just below the screen when the fourth corner opens. The test passed by luck of scrolling | Left: his celebration waits until he is seen. The test now says so |

## Results on the final build

- `npm run build`: type check with 0 errors, 0 warnings and 0 hints.
- `npm test`: 22 of 22 browser tests pass, in Chromium only.
- Hero sweep, 779 window sizes from 897x560 to 2560x1100: with the brik raised, no text comes closer than 35px to the brik or the tassel. On 25 widths from 320 to 896 he is never cut at the left edge.
- Lighthouse on mobile, measured in round 3 and not repeated since: 99 performance, 100 accessibility, 100 best practices, 100 SEO.

## Not tested, and known limits

- Real phones, Safari, Firefox and screen readers.
- The laptop he codes on is a flat drawing, simpler than the rest of him.
- `npm audit` lists advisories in Astro's build-time SVG tools. They don't reach the published page, and the only offered fix is a downgrade.
- The repository has no licence, so others may read the code but not reuse it until the owners add one.
