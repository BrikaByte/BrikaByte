# BrikaByte design system

The tokens are in [`website/src/styles/global.css`](../website/src/styles/global.css). The research and rejected ideas are in [`design-research.md`](design-research.md).

**The idea: every square folds.** A brik is a square of thin pastry folded around something good. So corners open, squares are pixels, and nothing fades or floats.

## Logo

| File | Use it for |
|:--|:--|
| `assets/logo/logo.jpg` | The original. Never edit it |
| `assets/branding/logo-sticker.png` | The whole logo, transparent |
| `assets/branding/wordmark.png` | The name alone: headers, cards |
| `assets/icons/icon-512.png` | Avatars and app icons |

Keep the white sticker edge. Leave clear space as tall as the "B" is wide. Don't recolour, tilt, stretch or shadow it, and don't type the name in Dela Gothic One as a stand-in. Wordmark no narrower than 110px.

## Colour

Sampled from the logo.

| Token | Hex | Job |
|:--|:--|:--|
| `--ink` | `#020914` | Sticker outlines, rules |
| `--night` | `#021130` | Dark ground, text on light |
| `--cobalt` | `#214370` | Tile, links on porcelain |
| `--pixel` | `#4377c2` | Decoration only |
| `--sky` | `#79aded` | Links on night |
| `--porcelain` | `#f4f8fb` | Light ground |
| `--cream` | `#feefce` | Text on dark, never a page background |
| `--amber` | `#f89e1c` | Primary button, the approach section |
| `--pastry`, `--toast` | `#fab14c`, `#c96a12` | The brik and its shading |
| `--yolk` | `#fdb602` | The egg, and a hovered button |
| `--red` | `#cb1624` | Fez, pull tabs, errors on porcelain |

Safe text pairs: cream on night (16.4:1), night on porcelain (17.5:1), night on amber (8.8:1), cobalt on porcelain (9.4:1), sky on night (8.0:1), red on porcelain (5.3:1). Never set amber text on porcelain (2.0:1) or red text on night (3.3:1).

Selected text swaps colours: night on amber over dark grounds, amber on night over light ones and the amber section. Headings are set too tight for a highlight, so outside the amber section only their letters change: amber on dark, red on porcelain.

There is no theme switch. Dark and light grounds alternate down the page by design, and each has its own pairs above.

## Type

| Role | Face | Size |
|:--|:--|:--|
| Headings | Dela Gothic One, one weight | `--h1` 2.6 to 6rem, `--h2` 2 to 3.5rem, `--h3` 1.375 to 1.75rem |
| Everything else | Golos Text, 400 to 700 | `--text` 1.0625 to 1.1875rem |

Sentence case. No all caps labels, no small line above a heading, no single coloured word in a headline. Lines stay under 62 characters.

## Layout

- `--gutter` at the sides, `--section` above and below, `.wrap` caps width at 84rem.
- One main breakpoint: at 56rem two columns become one. Smaller ones (68, 40, 30 and 24rem) fix one component each and live in its file.
- On phones the brik comes before its list, because it's the thing to touch.
- Sections change ground colour. Text sits on the ground directly, not in cards.

## Parts

| Part | Rule |
|:--|:--|
| Button | Amber with a 3px border and a 5px solid edge below. Hover turns yolk, press pushes it down 5px. Night with cream text on light grounds |
| Focus | 3px outline, 3px away, cream on dark and night on light |
| Link | Underlined in text. Header links show the line on hover and focus |
| Field | 3px ink border, label above, error text below in red with the field marked invalid |
| Surface | Flat colour with an ink line. No soft shadows, gradients, blur or glass. Radius 6px at most |
| Tile | `--tile`, from the plate's rim. Behind the plate and once above the footer, nowhere else |

## Motion

1. Things fold or cut. They don't fade, float or drift in on scroll.
2. Motion answers an action. The hero wave is the exception and plays once.
3. Opening takes 420ms with `--snap`, closing 260ms.
4. Between poses only his joints turn, one after the other: head, sleeve, arm, wrist, 460 to 800ms. The face changes behind a blink. A limb is never swapped for another drawing.
5. Scrolling belongs to the visitor.
6. Idle motion (breathing, blinking) stops off screen, when the visitor presses Pause motion, and when their system asks for reduced motion. Everything still works without it.

## Mascot

He is the host, not an assistant. He reacts to what people do, never to where their cursor is. No speech bubbles, no corner of the screen, no begging for clicks, and never smiling beside an error.

| Pose | File name | Where he uses it |
|:--|:--|:--|
| `wink` | main | Hero, at rest |
| `wave` | greeting: he raises his brik and rocks it | Hero, on arrival |
| `think` | thinking | Services, waiting |
| `surprised` | surprised | First corner opened, the hero when poked, and the 404 page |
| `celebrate` | celebrating | All four corners open, or a draft is ready |
| `code` | coding | Projects |
| `eat` | brik-one | Contact, and the hero when poked twice |

- `assets/mascot/hero/`: large transparent stills.
- `assets/mascot/expressions/`: every pose at 900px.
- `assets/mascot/emotes/`: 256px squares for chat.
- `assets/mascot/animations/`: looping WebP.

He is always the drawing from the logo. `brand/rig/` cuts it into layers and repaints only what was hidden behind them. The hand with the brik is the original one. What the logo never shows is drawn by hand in the same line and colours: his second open eye, the closed smile and the small round mouth, the wrist inside the cuff, the sleeve below it and the near rim of the plate (`brand/rig/*.svg`, `build.py`). A new pose is a new set of joint angles and a face. Don't redraw him in another style, don't generate him again from a prompt, and show him once per screen.

## Voice

Short, plain and dry. Say what the thing does, then allow one joke. No clients, numbers or praise that aren't real. When there's nothing to show, say so.
