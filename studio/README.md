# Studio

Short films, client reels, motion design, explainers in Bangla and photographs.

**Live:** https://fahmidhasann.github.io/studio/

## Files

- `index.html` — the page.
- `projects.js` — every film, reel, explainer and photo. Order here is order on the page.
- `script.js` — draws the cards, the video player, the photo viewer, the section menu and the reels row.
- `studio.css` — Studio styles, built on the shared `../assets/brand.css`.
- `assets/` — Studio images; `assets/video/` holds each video as HLS (`<name>/master.m3u8`) plus a short `<name>-preview.mp4` loop for its card.
- `vendor/hls.min.js` — plays the HLS videos in browsers without native HLS.

The shared `brand.css`, `fx.js` and `theme.js` live in the root `assets/` folder.

Preview from the repository root (`python3 -m http.server 4173`), then open `/studio/`.
