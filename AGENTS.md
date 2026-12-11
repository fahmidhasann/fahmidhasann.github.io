# Site map (Dec 2026 — Hub, Lab and Studio in one repo)

- `/` — **Hub** (`index.html`, `hub.css`, `hub.js`): big centred intro, two full-bleed photo doors (Studio, Lab), "Where they meet" cards (a swipeable row on phones) and a short "Say hello". `hub.js` forwards old one-page anchors (`/#projects`, `/#videos` …) to their new homes.
- `/lab/` — **Lab** (`lab/index.html`, `lab/lab.css`, `lab/lab.js`): global bar that scrolls away plus a sticky local bar ("The Lab" + section links, folding into a panel under 900px); hero with portrait and credential; Journey on a line that draws itself; AI education (dark course tile with the interactive attention SVG, stats that count up once) and the videos rail; side projects as a 2-column grid of `.pcard`s; contact with the Web3Forms form; Studio tile in the footer.
- **Motion (Dec 2026)** — one shared file, `assets/fx.js`, loaded with `defer` on both pages. `[data-reveal]` eases in once (`"fade"`, `"zoom"`, or `"lines"` for headings split on `<br>` into masked lines); `data-d="1…6"` staggers (no inline styles: the CSP has no `'unsafe-inline'`); `[data-parallax="k"]` drifts images, `[data-zoom]` scales .9→1. One rAF loop that only runs for on-screen movers and only writes `transform`. `html.m-on` gates all of it; reduced motion gets the still page. The attention SVG weights live in `initAttention()` in `lab/lab.js` and it works with reduced motion too. `lab/motion.css` / `lab/motion.js` were removed.
- `/v2/` — Terminal edition, kept as an easter egg linked from the Lab footer. Its "Classic" switch points to `/lab/`.
- `/studio/` — **Studio** (`studio/index.html`, `studio/studio.css`, `studio/script.js`, `studio/projects.js`): films, reels, motion, explainers, photos. Videos are HLS under `studio/assets/video/` played by `studio/vendor/hls.min.js`. Merged in from the old `video-editor-portfolio` repo (Dec 2026, full history kept); that repo now only redirects to `/studio/`. The whole published site must stay under GitHub Pages' 1 GB limit, so check `du -sh --exclude=.git .` before adding video.
- `assets/brand.css` — shared tokens and components: system type (SF Pro on Apple devices, Inter from Google Fonts elsewhere, Noto Sans Bengali for Bangla), `.display` / `.headline` / `.lead` / `.eyebrow`, pill `.btn` (`.btn-quiet`, `.btn-small`), `.more` chevron links (`.more.ext` for links that leave the site), the sticky translucent `.gnav`, the Hub · Studio · Lab switcher and the theme toggle. Each page sets `--accent` / `--accent-rgb` (Hub: ink, Lab: green).
- **Themes (Dec 2026):** Light is the default (`:root`); Dim is `:root[data-theme="dim"]`. Light: page `#fbfbfd`, band `#f2f2f5`, text `#1d1d1f`, muted `#6e6e73`, Studio amber `#9a5a12`, Lab green `#1d7a58`. Dim: `#0b0b0c` / `#f5f5f7`, Studio `#f2b45e`, Lab `#5ad6a0`. Use the tokens (`--ink-rgb`/`--paper-rgb` for hairlines and translucent bars). `assets/theme.js` (shared by all three pages) is loaded *without* defer right after `<meta name="theme-color">` so the theme lands before first paint; the choice is shared across all three under `localStorage['fh-theme']`.
- No inline scripts and no inline `style` attributes (Vercel CSP); no Font Awesome / GSAP / particles in Hub or Lab.

The sections below describe the retired classic edition and the Terminal edition; for the Lab, add project cards straight into `lab/index.html` inside `.pgrid`, copying an existing `.pcard` (`.pimg`, `.pbody`, `.pkicker`, `.pname`, `.pdesc`, `.tags`, `.actions` with `.more.ext` links).

# AGENTS.md

This file is the single source of truth for coding agents working in this repository. `CLAUDE.md` points here.

## Overview

This is a static portfolio website with no build process — plain HTML, CSS, and JavaScript, no frameworks and no compilation step. It ships two editions of the same content:

- **Classic** at `/` — `index.html`, `styles.css`, `script.js`
- **Terminal** at `/v2/` — `v2/index.html`, `v2/styles.css`, `v2/script.js`

Visitors choose an edition on first visit; the choice is stored in `localStorage` under `portfolioEdition` and both editions redirect accordingly.

## Development

There is no build step and no package manager. Preview with any static server:

```bash
python3 -m http.server 4173
```

This repository carries **no linters, tests, or CI** — they were deliberately removed. Nothing checks your work automatically, so before you consider a change done:

1. Load `/` and `/v2/` and watch the browser console for errors.
2. Open devtools **Network**, filter to `Img`/`Media`, and confirm no `404`s.
3. Exercise what you touched: filters, carousels, demo popups, the terminal prompt, the contact form.
4. Check both themes and a narrow (~375px) viewport.

If you reintroduce tooling, `git log -- package.json` recovers the old setup.

## Architecture

Each edition is three files:

- [index.html](index.html) — Single-page markup with all sections (hero, journey, projects, videos, contact, command palette)
- [styles.css](styles.css) — All styles using CSS custom properties for theming
- [script.js](script.js) — All interactivity, wrapped in an IIFE and initialized via a sequence of `initialize*()` functions called on `DOMContentLoaded`. Each initializer runs inside a `runInit()` wrapper so one failure cannot take down the rest of the page. `v2/script.js` follows the same shape with shorter `init*()` names and a `boot()` wrapper.

Patterns both scripts share, and that new code should follow:

- **Scroll and resize work goes through `onScroll()` / `onResize()`**, not a fresh `addEventListener`. They batch every subscriber into one animation frame.
- **Storage goes through the preference helpers** (`readPreference`/`writePreference`, or `readStored`/`writeStored` in v2). Touching `localStorage` directly throws in some privacy modes.
- **Anything that covers the page calls `setPageInert()`** and pairs it with `clearPageInert()` on the way out. A Tab trap alone still leaves the background reachable by pointer and screen reader.
- **Per-element state lives in a `WeakMap`**, not as a custom property on the DOM node — see `carouselControllers`.

**External dependencies** are loaded via CDN (no local install needed):
- `particles.js` — hero background animation
- `GSAP` + `ScrollTrigger` — scroll-triggered card animations
- `Font Awesome` — icons
- `Google Fonts` — Cormorant Garamond (headings), Inter (body)

CDN `<script>` and `<link rel="stylesheet">` tags carry `integrity` + `crossorigin` attributes. **If you change a CDN URL or version, you must regenerate its Subresource Integrity hash**, otherwise the browser will refuse to load it:
```bash
curl -sL <url> | openssl dgst -sha384 -binary | openssl base64 -A
```
The `Content-Security-Policy` in `vercel.json` also allowlists the CDN hosts — add any new host there too.

**Inline scripts are allowlisted by hash**, not by `'unsafe-inline'`. If you edit the inline `<script>` in either `index.html` or `v2/index.html`, its `sha256-` entry in `script-src` **must** be regenerated or the browser silently refuses to run it — the edition redirect and theme setup break in production while looking fine locally, because the local server does not apply the policy.

There is no longer a test guarding this. Recompute both hashes by hand and compare them against `vercel.json`:

```bash
node <<'JS'
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
for (const page of ['index.html', 'v2/index.html']) {
  const html = readFileSync(page, 'utf8');
  for (const m of html.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    const type = /\stype\s*=\s*["']([^"']+)["']/.exec(m[1])?.[1];
    if (type && !/^(module|text\/javascript|application\/javascript)$/i.test(type)) continue;
    console.log(page, 'sha256-' + createHash('sha256').update(m[2]).digest('base64'));
  }
}
JS
```

## Theming

CSS variables are defined at the `:root` level and overridden via `[data-theme="dark"]` on the `<html>` element (the terminal edition inverts this: dark is its default and `[data-theme="light"]` is the override). Theme preference is shared between the editions under the `theme` key in `localStorage`.

When adding new components, always use the existing CSS variables rather than hardcoded colors — including the `--z-*` stacking scale near the top of each stylesheet instead of ad-hoc `z-index` numbers.

## Projects

Software projects are split by audience into three sections. Business Automation and Side Projects are horizontal peek carousels; AI Education is a single wide featured card (`.project-card-featured` / `.proj-featured`) with no carousel. There are no filter buttons.

| Section | Classic (`index.html`) | Terminal (`v2/index.html`) | What belongs there |
| --- | --- | --- | --- |
| **AI Education** | `#ai-education` | `#education` | Teaching material, such as the Bangla Transformer course |
| **Side Projects** | `#side-projects` → `#sideProjectsGrid` | `#side-projects` → `#sideProjectsList` | Personal projects built to learn |
| **Business Automation** | `#projects` → `#projectsGrid` | `#automation` → `#automationList` | Systems built for a business or client (ordering bots, support bots, outreach) |

Adding a project means adding the card to the matching track in **both** editions. Each card has a plain-language description for any visitor, followed by a short "How it works" line for developers (`.project-how` in classic, `.proj-how` in terminal). Keep the `data-category` attribute (`ai`, `automation`, `data`) — the terminal edition prints it in `ls`. In the terminal edition, also bump the static `total N` line above the carousel. No JS changes are needed: `ls automation` / `ls side-projects` read the cards from the DOM.

## Journey

`#journey` sits right after the hero in both editions and tells the short story from agriculture to AI. Each step is an `<li>` in `ol.journey` (classic) or `ol.journeylog` (terminal); the terminal's `cat journey.txt` prints the same steps straight from the markup, so edit the HTML only. In classic, `initializeJourney()` draws the line once on first view; the finished state is the CSS default, so it is fully shown without JS or with reduced motion. The per-step delays are `nth-child` rules in `styles.css` — keep them in step with the number of steps.

## Creative Work

The `#videos` section has three subsections in `index.html`, each in its own peek carousel:
- **Tech & AI Explainers** — `#youtubeExplainersGrid`
- **Personal Projects** — `#personalVideosGrid` (`.video-grid` / `.video-card-link`)
- **Client Projects** — `#client-projects` → `#clientVideosGrid` (`.reel-grid` / `.reel-card`). In the terminal edition this is the `#client` subblock inside `#creative`.

Add new video cards to the matching track. Project media lives under `assets/project/`, client reel thumbnails under `assets/client/`. Carousel chrome (edge fades, prev/next arrows, keyboard) is initialized by `initializeCarousels()` for every `[data-carousel]` shell.

## Command Palette

Accessible via `Cmd+K` / `Ctrl+K`. Commands are the `<li data-action>` items inside `#commandList` in `index.html`. An action that matches a section `id` just scrolls there; anything special (theme, call booking, aliases) is handled in `executeCommand()` in `script.js`.

## CV / Résumé

The downloadable CV is `assets/fahmid-hasan-cv.pdf`. To update it, overwrite that file **keeping the exact same name** and push — every download link (classic hero pill + contact card, terminal `resume` rows, `cv`/`resume` commands, ⌘K palette) points at that one path. `vercel.json` gives this file `max-age=0, must-revalidate` (the rule sits after the `/assets/` immutable rule so it wins); keep that rule if you rename the file, or visitors will get a stale copy for a year.

## Repository hygiene

- `graphify-out/`, `.firecrawl/`, and `tasks/` are deliberately untracked. The knowledge graph is regenerated with `graphify update .`, never committed — re-adding it puts 90+ generated files back into every diff.
- `node_modules/`, `package.json`, the linter configs, `tests/`, and `.github/` were intentionally deleted. Do not recreate them unless asked.
- Assets are lowercase kebab-case with no spaces or `&`. Project media lives in `assets/project/`, client reels in `assets/client/`; everything else sits at the `assets/` root.

## graphify

`graphify-out/` is not checked in and is absent by default. Generate it on demand with `graphify update .` to get a knowledge graph with god nodes, community structure, and cross-file relationships; the rules below apply only once it exists.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
