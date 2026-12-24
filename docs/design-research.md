# BrikaByte art direction

A decision memo, not a menu. The logo artwork is fixed; everything here serves it.

## 1. The concept: every square folds

A pixel is a square. A ceramic tile is a square. Fold a square of pastry and you get a brik. The artwork already holds all three: scattering pixels, the lozenge rim of the plate, the pastry. So the site has **one shape, a square, and one behaviour, the fold.**

Why the fold wins: *byte* and *tile* only give us texture, and *filling* only gives us copy jokes. The fold gives us a shape, an interaction, a process metaphor and a voice (thin outside, good inside).

**The memorable interaction: open the brik.** One large pastry sits on the table with its four corners folded to the centre. Each corner is a service. Pull a corner, tap it, or press its button, and it swings open to uncover a quarter of the egg. Open all four and the closed diamond has become a full square with a whole egg in the middle.

I prototyped the geometry in CSS before committing, and it reads immediately:

- Take a square of side `S`, rotated 45 degrees. It holds four triangular flaps, each hinged on an outer edge, `rotateX(0 → 180deg)`.
- The open footprint is `1.414 × S` square. Reserve it from the start so nothing shifts.
- Put `clip-path` on the flap's face, not on the element with `preserve-3d`, or the 3D flattens.
- Close the gaps in ink (`#020914`), add blister dots and a slightly scalloped edge. Without those it looks like an envelope.

Input rules:

- **One accessible control per service:** a real `<button aria-expanded>` in the list. The flap is a pointer-only duplicate, hidden from assistive tech.
- **Tap or click toggles. Dragging is a bonus.** WCAG 2.5.7 requires a non-drag pointer route, and keyboard support alone does not satisfy it [9].
- Release past 90 degrees completes the fold; before that it falls back. Set `touch-action: pan-y`, so a vertical swipe still scrolls the page.
- Every service name and one-line description is always visible. Opening a flap adds detail. Without JavaScript, all the detail shows.

**Red means pull.** Each flap has a small red tab, the colour of the fez, outlined in ink. Red appears nowhere else in the interface except errors.

## 2. Layout

Five sections and one pause. Services come straight after the hero; projects and open source merge, because there is one project and it is open; contact and footer merge.

| # | Section | Ground | Mascot |
|---|---|---|---|
| 1 | Hero | Night `#021130`, flat | Raises his brik, then idle/wink |
| 2 | Services: the brik | Porcelain `#F4F8FB` | Think, surprised, celebrate |
| 3 | Approach: six folds | Amber `#F89E1C` | None |
| 4 | Projects and open source: the plate | Cobalt `#214370`, tiled | Code |
| 5 | About | Porcelain | None |
| 6 | Contact and footer | Night | Eating, then celebrate |

About is the pause: one short statement. Section edges are hard, straight cuts. No waves, diagonals or gradients.

### Hero

The bottom of the hero is the edge of a table, which is the porcelain ground of the next section. The mascot stands behind it, so the table hides where the illustration is cropped. The headline is the largest thing on the page after him, and he may overlap its empty right side, never its letters.

```text
DESKTOP 1440 x 900
+----------------------------------------------------------------+
| [BrikaByte wordmark]          What we do  Projects  GitHub     |
|                                                                |
| We make software                              . ▪              |
| with a proper filling.                    ▪  ,-fez-,           |
|                                             (  wink )   ▪      |
| BrikaByte is a group of friends          ___/ hoodie \___      |
| who build apps, automate dull jobs      /   holding a    \     |
| and work in the open.                  |       brik       |    |
| [ Open the brik ]                      |                  |    |
|=========================================table edge=============|
|  porcelain: top corner of the big brik already peeking in      |

MOBILE 390 x 844
+---------------------------+
| [wordmark]        GitHub  |
| We make                   |
| software                  |
| with a proper             |
| filling.                  |
| Supporting text, 3 lines  |
| [ Open the brik ]         |
|            ,-fez-,        |
|           (  wink )       |
|=======table edge==========|
+---------------------------+
```

One button, no badge, no second button. A dozen flat square pixels at most, on an 8px grid and static. On mobile the nav is the wordmark plus one link; no hamburger for a one-page site.

### Services: the brik

```text
DESKTOP
+----------------------------------------------------------------+
| What's inside                                                  |
|                                                                |
|   +-------/\-------+      App development                 [+]  |
|   | open /  \      |      One line, always visible.            |
|   |     /    \     |      ----------------------------------   |
|   |    / egg  \    |      Automation                      [-]  |
|   |   <  (o)   >   |      One line, always visible.            |
|   |    \      /    |        Detail, shown while open.          |
|   |     \    / red |      ----------------------------------   |
|   |      \  /  tab |      Digital services                [+]  |
|   +-------\/-------+      ----------------------------------   |
|  mascot at table's        Open source                     [+]  |
|  corner, thinking                                              |
+----------------------------------------------------------------+
 brik: 5 columns, sticky      list: 6 columns, rules, no cards

MOBILE
+---------------------------+
| What's inside             |
|      [ brik, 300px ]      |  tap flaps directly
|   status line     mascot  |
| App development       [+] |  same state as the flaps
| One line.                 |
| ------------------------- |
| Automation            [+] |
+---------------------------+
```

Flap order is clockwise from top left and matches the list. Hover or focus on a list row lifts its flap 12 degrees, which teaches the link between them. Several flaps can be open at once.

### Approach: six folds

This is a real sequence, so numbers are allowed. Six flat diagrams, drawn like origami instructions in ink on amber, share a baseline and touch at the corners: plain sheet, creased sheet, filling added, corners in, finished triangle being poked, triangle with a bite out. Six across on desktop; on mobile, a vertical list with an 88px diagram at left. Static.

### Projects and open source: the plate

```text
DESKTOP
+----------------------------------------------------------------+
|<><><><><><><><><><> lozenge tiles, cobalt <><><><><><><><><><><|
|<><>    .-""""""""""""""""""-.          On the plate        <><>|
|<>    /  lozenge rim          \                             <><>|
|<>   |    This website         |        Just this for now.  <><>|
|<>   |    what it is, 2 lines  |        Supporting text.    <><>|
|<>    \   Read the code       /         mascot, coding      <><>|
|<><>    '-..................-'                              <><>|
+----------------------------------------------------------------+

MOBILE
+---------------------------+
| <><><> tile band, 48px <> |
| On the plate              |
| Just this for now.        |
|  ( full-width plate,      |
|    rim cropped at both    |
|    sides, one entry )     |
|        mascot, coding     |
+---------------------------+
```

One plate, one project. No empty slots marked "coming soon". When there is a second project, set a second plate.

**The tile** comes from the plate in the artwork: a white pointed lozenge with curved sides on cobalt, a four-petal cobalt flower inside, a tiny white star in each gap. Draw one SVG symbol and repeat it. Use it here and as a single row above the footer, nowhere else. Tunisian tiles were painted in blue, green and ochre [5], with dark lines separating the colours [6], which is also how the sticker art works. Blue and white is Nabeul's most common modern colouring [7].

### About, contact and footer

About is one large paragraph in the display face, about 9 columns wide, left aligned, with two sentences of body text. No photos or roles.

Contact is a short order form: which filling (four radio buttons), what you need (textarea), and a button that opens a pre-filled issue (`github.com/BrikaByte/BrikaByte/issues/new?title=…&body=…`). It says plainly that issues are public and need an account. A normal link is the fallback. The footer is one tile row, one line of text and the GitHub link.

## 3. Type

| Role | Face | Fontsource | Use |
|---|---|---|---|
| Display | **Dela Gothic One** 400, OFL | `@fontsource/dela-gothic-one` | h1, h2, service names, About. 24px and up |
| Body and UI | **Golos Text** variable 400 to 900, OFL | `@fontsource-variable/golos-text` | Everything else |

Both confirmed through the Fontsource API [10]. I set 14 candidates beside the wordmark. Dela won: upright and wide where the logo is slanted and compact, equally heavy, with blunt wedge cuts that suggest hand-cut shop lettering. That is my reading; I found no good source on Tunisian street signage, so do not claim it as heritage. Golos is plain and sturdy at small sizes.

- h1 `clamp(2.75rem, 6.2vw, 6rem)`, line height 1. h2 `clamp(2rem, 4vw, 3.5rem)`, 1.05. Body 18 to 19px, 1.55, max 62 characters.
- Dela has one weight: set `font-synthesis: none`, never bold or italicise it.
- Latin subset only, `font-display: swap`, preload Dela. Never set the brand name in Dela as a fake logo; use the artwork.

## 4. Colour

Sampled from `logo.jpg` (JPEG medians, so rounded sensibly). The artwork's amber is hotter, its navy darker and its red deeper than the starting values. The plate's cobalt replaces deep blue.

| Token | Hex | Job |
|---|---|---|
| ink | `#020914` | Sticker outlines |
| night | `#021130` | Dark ground, text on light |
| cobalt | `#214370` | Tiles, links on porcelain |
| pixel | `#4377C2` | Pixels, decoration, never small text |
| sky | `#79ADED` | Links on night |
| porcelain | `#F4F8FB` | Light ground. Cool, so we avoid the cream page |
| cream | `#FEEFCE` | Text on dark only |
| amber | `#F89E1C` | Approach ground, primary button |
| pastry | `#FAB14C` | Brik face |
| yolk | `#FDB602` | The egg, only |
| fez red | `#CB1624` | Pull tabs, errors |

| Pairing | Ratio | Verdict |
|---|---|---|
| cream / night | 16.40 | Body |
| night / porcelain | 17.47 | Body |
| cobalt / porcelain | 9.36 | Body, links |
| cream / cobalt | 8.78 | Body |
| night / amber | 8.80 | Body, button label |
| sky / night | 8.01 | Links |
| night / pastry | 10.18 | Labels |
| red / porcelain | 5.34 | Error text |
| amber / cobalt | 4.71 | Large text only, by choice |
| sky / cobalt | 4.29 | Large text only. Use cream links |
| pixel / night | 4.14 | Decoration only |
| red / night | 3.27 | Never text |
| red / amber | 2.69 | Tab needs its ink outline |
| amber / porcelain | 1.99 | Never |

Focus: 3px outline, offset 3px, night on light grounds and cream on dark. Primary button: amber with night text on dark grounds, night with cream text on light ones.

## 5. The mascot

He is the host, not an assistant. He reacts to what visitors *do*, never to where their cursor happens to be. Clippy's reported failures were unsolicited interruptions, watchful eyes and jokes that wore out [4]; Ribbit's characters work because they own sections and move the interface itself [1].

| Place | Resting pose | Change |
|---|---|---|
| Hero | Raises his brik for 2.6s on first load | Settles to the original wink |
| Services | Think | First flap: surprised for 1.2s. All four: celebrate, and he stays that way |
| Projects | Code | None |
| Contact | Eating brik | Draft opens: celebrate |
| 404 | Surprised | None |

- One mascot in view at a time. Hide the services one on short screens before shrinking the text.
- **Changed since:** hard cuts and swapped drawings looked unnatural on screen, so the site now turns the joints of one jointed figure. The rules in use are in [`design-system.md`](design-system.md#motion). The next two points and motion rules 4 and 7 below are kept as a record.
- Swap poses with stacked, pre-decoded images and a hard cut. Ribbit dropped WebGL and spritesheets for toggled PNG frames because it was smoother [2]. Never crossfade: he turns into a ghost.
- Match canvas size, baseline and head size across poses, or he will jump.
- The sticker outline vanishes on porcelain, so he needs his ink line intact outside the figure there; add no drop shadow.
- He never follows the cursor, pops up, floats in a corner, plays sound, blocks text, begs for a click, speaks dialect for laughs or appears next to an error looking pleased.
- He has no speech bubbles. A plain status line under the brik speaks (`aria-live="polite"`). Hero alt text describes him; the rest use empty alt.

## 6. Motion

About 70% of the effort goes to the fold, 20% to pose changes, 10% to everything else.

1. Things fold or cut. They do not fade, float or drift.
2. Motion answers an action. The hero wave is the single exception, and it plays once.
3. Pastry is crisp: 420ms open with a small overshoot at the end, 260ms close.
4. A pose change is a hard cut with a 120ms squash to 96% height.
5. Scrolling is the visitor's. No smooth-scroll library, pinning, parallax or scroll reveals.
6. Buttons move 2px on press, like a sticker being pushed down.
7. With reduced motion, flaps switch straight to open and poses cut without the squash. Everything still works.

## 7. Copy

**Headline options**

1. **We make software with a proper filling.** (chosen: says what we do, sets up the brik, promises substance without a claim we can't prove)
2. All filling, no filler.
3. Software with something in it.
4. Small studio, crisp software.

**Hero:** BrikaByte is a group of friends who build apps, automate dull jobs and work in the open. We're named after brik, a Tunisian pastry: thin crisp sheet, good things folded inside.
Button: Open the brik. Nav: What we do, Projects, GitHub.

**What's inside**
Intro: Four corners, four things we do. Pull one open.

| Service | Always visible | When open |
|---|---|---|
| App development | We build apps for the web and for phones. | Tell us what people need to get done and we'll work out the screens, the code and the bits nobody sees. If a simple web page would do the job, we'll say so. |
| Automation | We get computers to do the boring bits. | Copying between spreadsheets, renaming files, sending the same message every Monday. If you do it the same way every time, a script can probably do it for you. |
| Digital services | We set up and tidy the tools around your work. | Websites, domains, hosting, and getting one tool to talk to another. The useful, unglamorous stuff. |
| Open source | We share code where we can. | Read it, use it as its licence allows, or tell us what we got wrong. Bug reports are a form of friendship. |

Status line: closed "Go on, pull a corner." / one open "Careful, there's an egg in there." / all open "That's everything. No secret menu."

**How we fold it**
Intro: Good brik takes a few steps in the right order. So does software.

1. **Understand.** You explain the problem. We ask questions, including the obvious ones.
2. **Explore.** We try a few ideas while they're still cheap to throw away.
3. **Design.** We choose one and work out how it looks, reads and behaves.
4. **Build.** We make it in small pieces, so you can see it taking shape.
5. **Test.** We poke it until it leaks, then fix the leak.
6. **Release.** We put it out there, watch how it holds up and mend what needs mending.

**On the plate**
Just this for now. We're a new studio, so the first thing on the plate is the website you're reading.
Entry: **This website.** One page, one moustache and a pastry that opens. Link: Read the code. (Desktop side text: More plates when there's something worth serving.)

**Who's at the table**
Large: We're friends who like making things with computers, so we gave the habit a name.
Body: BrikaByte is where we build apps, try odd ideas and learn in public. The brik is Tunisian, the bytes go anywhere.

**Got something to fill?**
Tell us what you're trying to make, fix or stop doing by hand. A rough idea is fine.
Labels: What kind of thing is it? / What do you need? Extra option: Not sure yet. Button: Write it up on GitHub.
Note: This opens a draft issue on GitHub. You'll need an account, and issues are public. No account, or something private? Email brikabyte@gmail.com.
Empty error: Add a few words first, even rough ones. Fallback: Open a blank issue instead.
After opening: Your draft is open on GitHub. It isn't sent until you submit it there.

**Footer:** BrikaByte. Made by friends, best served warm. / BrikaByte on GitHub
**404:** Nobody folded this page. The page you wanted isn't here. / Back to the table

**Truth check:** the repository has no licence file yet. Do not call the *site* open source until one is added; "Read the code" is true today.

## 8. I will reject

- A centred hero with badge, subtitle and two buttons; text left and mascot in a circle on the right.
- Services as four matching cards, in any arrangement, or icons in tinted squares.
- Glass, glows, gradients or blur, including the blue halo from the logo background.
- Uppercase eyebrows, a coloured headline word, terminal-style labels, pills, arrows on links, or numbers outside the approach.
- Fade-up on scroll, cursor trails, tilt, marquees, floating pixels.
- Porcelain replaced by cream, or red used because a section "needed something".
- Tiles, zigzags or arches as general Tunisian wallpaper. Two uses, one tile.
- "Coming soon" projects, fake counts, "trusted by", or a "team" of silhouettes.
- A fold that only works by dragging, or that looks like an envelope.
- More than one food joke in a paragraph. Service text must work with every pastry reference removed.

## References

Opened and read:

1. [Ribbit case study, Awwwards](https://www.awwwards.com/ribbit-case-study.html): a studio of friends used five characters that own sections and push the interface into view. Footer characters stay hidden until the button is hovered. We take the first idea and skip the second, since hover does nothing on touch.
2. [A look behind ribbit.dk, DEV](https://dev.to/iliketoplay/a-look-behind-ribbitdk-29na): toggled PNG frames beat WebGL and spritesheets for smoothness.
3. [Joguman Studio, LottieFiles](https://lottiefiles.com/case-studies/joguman-studio): the site is the character's room and its objects respond to clicks. Give the character a place, not a slot. (Vendor case study.)
4. [Clippy history, Mental Floss](https://www.mentalfloss.com/technology/computers/tragic-life-clippy-worlds-most-hated-virtual-assistant): interruptions, "leering" eyes and persistence. See also [Smashing Magazine on disliked mascots](https://smashingmagazine.com/2020/02/people-hate-brand-mascot-guide): too much screen space and misjudged humour. Both are commentary, not controlled studies.
5. [Qallalin tiles, Wikipedia](https://en.wikipedia.org/wiki/Qallalin_tiles): blue, green and ochre; vases, plants, arches.
6. [Study of 18th century Qallaline tiles, MDPI Minerals](https://www.mdpi.com/2075-163X/15/8/865): dark lines keep glazes apart; painted designs inspired by zellij. (Read most, not all.)
7. [Tunisia's center of ceramics, Aramco World](https://archive.aramcoworld.com/issue/200302/tunisia.s.center.of.ceramics.htm): Nabeul's blue and white, geometric and star designs.
8. [Tunisian brik, Carthage Magazine](https://carthagemagazine.com/tunisian-brik/): triangle, egg added just before folding, eaten by hand from the edge. [Roads & Kingdoms](https://roadsandkingdoms.com/2016/brik/) describes a half-moon, and says the wrapper's other name, *warqa*, means paper. Folds vary, so ours is a stylised one.
9. [WCAG 2.2, Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements).
10. Fontsource API: [Dela Gothic One](https://api.fontsource.org/v1/fonts/dela-gothic-one), [Golos Text](https://api.fontsource.org/v1/fonts/golos-text).
11. [page-mascot README](https://raw.githubusercontent.com/nilbuild/page-mascot/main/README.md): cursor tracking has to be switched off without a fine pointer, so it cannot be our main idea.
12. [60 signs of AI slop, Supercharge](https://supercharge.design/blog/60-signs-of-ai-slop-in-ui-design): badge heroes, matching cards, eyebrows, decorative numbers, cream grounds.

Seen only as a search snippet:

- [Vincci recipe](https://www.vinccihoteles.com/blog/eng/vincci-recipes-pasta-brik-with-egg/): fold the four borders in to make a square, then fold diagonally. This supports the four-corner fold, but the page now redirects, so treat it as unconfirmed.
- [Joguman on Awwwards](https://www.awwwards.com/sites/joguman-studio): honourable mention, August 2025.
