# BrikaByte website

A static Astro site. No backend, no analytics, no cookies.

## Commands

You need Node 22.23.4 or newer. Run `npm ci` once first.

| Command | What it does |
|:--|:--|
| `npm run dev` | Local site at `http://localhost:4321/BrikaByte/` |
| `npm run build` | Type check, then build into `dist/` |
| `npm test` | Browser tests against the build. Run `npm run build` first, and `npx playwright install chromium` once |
| `npm run assets` | Redraw every mascot picture, icon, social card and README banner |

## Change the words, links or projects

Everything lives in [`src/data/site.ts`](src/data/site.ts). Components hold no copy of their own beyond small labels.

- **Add a project:** add an entry to `projects`. Another plate is laid on the page.
- **Change the email:** edit `site.email`. It appears in the contact form and at the foot of the page. The root README has its own copy.
- **Add a social account:** add it to `contactLinks`. It appears at the foot of the page. Only add links that work.
- **Change a service:** edit `services`. The brik has four corners, so keep four.

`README.md` in the root repeats the services and projects by hand. Update it too.

## Where things are

| Path | Job |
|:--|:--|
| `src/components/Mascot.astro` | The mascot puppet: layers, faces, poses and their CSS motion |
| `src/components/Brik.astro` | The pastry that opens |
| `src/scripts/page.ts` | All behaviour: when he changes pose, brik, steps, pause button, contact form |
| `src/scripts/pose.ts` | How he changes pose: the blink, the tassel, the way back to rest |
| `src/styles/global.css` | Tokens and shared styles |
| `src/dev/` | `/rig` and `/card`, used to photograph the mascot. Only exist in `npm run dev` |
| `../brand/rig/` | Cuts `assets/logo/logo.jpg` into the mascot's layers |

To see one pose: `npm run dev`, then open `/BrikaByte/rig?pose=wave`. Poses are `wink`, `wave`, `think`, `code`, `celebrate`, `surprised` and `eat`.

To recut the mascot: `uv run --with opencv-python-headless --with numpy --with pillow ../brand/rig/build.py`, then `npm run assets`. It needs `rsvg-convert`.

## Deployment

[`.github/workflows/pages.yml`](../.github/workflows/pages.yml) builds, tests and publishes every push to `main` that changes `website/`, `assets/` or the workflow. Pull requests are built and tested but not published.

**One-time setup, by the owner of the BrikaByte account:** open Settings, then Pages, and set Source to **GitHub Actions**. Then open Actions, choose Website and press Run workflow. The site appears at <https://brikabyte.github.io/BrikaByte/>.

**Moving to a custom domain, or to a repository with another name:** change `site` and `base` in `astro.config.mjs`, the address in `playwright.config.ts` and `tests/site.spec.ts`, and the link in the root `README.md`.
