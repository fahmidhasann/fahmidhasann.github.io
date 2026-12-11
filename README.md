# Fahmid Hasan — Portfolio

One repository for the whole site, served by GitHub Pages from the `main`
branch root at **https://fahmidhasann.github.io/**.

| Part       | Path        | What it is                                                        |
| ---------- | ----------- | ----------------------------------------------------------------- |
| **Hub**    | `/`         | The front door: who I am, with one door to the Studio and one to the Lab. |
| **Studio** | `/studio/`  | Films, client reels, motion design, explainers in Bangla, photographs.     |
| **Lab**    | `/lab/`     | AI education, side projects, the journey, contact.                 |
| Terminal   | `/v2/`      | An older terminal-style edition, kept as an easter egg.            |

## Layout

```
index.html  hub.css  hub.js     Hub
lab/                            Lab (index.html, lab.css, lab.js)
studio/                         Studio (index.html, studio.css, script.js, projects.js)
  assets/                       Studio images and videos (HLS in assets/video/)
  vendor/hls.min.js             Video playback library
v2/                             Terminal edition
assets/                         Shared by all three: brand.css, fx.js, theme.js,
                                plus Hub and Lab images and the CV
sitemap.xml  robots.txt
```

`assets/brand.css`, `assets/fx.js` and `assets/theme.js` are the single copies
used by the Hub, the Lab and the Studio. Change them in one place only.

## Preview

There is no build step. Serve the repository root:

```bash
python3 -m http.server 4173     # http://127.0.0.1:4173
```

Then open `/`, `/lab/` and `/studio/`.

## Size

GitHub Pages publishes at most 1 GB per site. The Studio's videos take most
of that (about 870 MB in `studio/assets/video/`), so check the total before
adding a video:

```bash
du -sh --exclude=.git .
```

## History

The Studio used to live in its own repo, `video-editor-portfolio`. Its full
history was merged here under `studio/` in December 2026. The old repo now
only redirects visitors to `/studio/`.

More notes for coding agents are in [AGENTS.md](AGENTS.md).
