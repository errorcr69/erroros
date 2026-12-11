# ErrorOS: notes for Claude

Free static website (plain HTML/CSS/JS, no build step) that recreates desktop and phone OS eras in the browser.

## Where it runs
- GitHub Pages: https://errorcr69.github.io/erroros/ (deploys from `main`, legacy build).
- Cloudflare Pages: https://erroros.pages.dev (project `erroros`). This one does NOT auto-deploy from GitHub:
  it is uploaded with the Pages "direct upload" API (`wrangler pages deploy . --project-name erroros` works too,
  after `wrangler login`). `_headers` holds its security headers.
- Preview locally: `python -m http.server 8731` in this folder, then open http://localhost:8731/

## Layout
- `index.html` + `app.js`: era picker, window manager, shared apps (`ERAS`, `DESK_CFG`, `PHONE_CFG`;
  `window.ErrorOS` / `window.DeskEra` API). `eras/<id>.css|js` load on demand and hook in via `window.DeskEraHooks`.
- 27 eras. Desktop: 1995 2001 2007 2015 2021 2027 m1988 m2001 m2020 l2008 l2026g l2026k.
  Phone: p2009 p2011 p2014 p2023 s2026 n2026 g2026 o2026 v2026 x2026 i2007 i2013 i2017 i2025 i2027.
- Shared modules: sfx.js desk-wow.js mac-wow.js ioswow.js liquidglass.js calls.js store.js device.js studio.js
  warp.js picker-fx.js ring.js startfx.js phonefx.js walls.js animfx.js intro.js linux.js track.js.
- `run.html`/`run.js`: v86 emulator booting real free OSes from `os/` (catalog in `os/catalog.json`; ReactOS is
  streamed in 1 MB zstd parts from `os/reactos/`). `install.html`, `ios-on-android.html`: guides.
- `dl/`: redirect to ErrorDownloads (https://errordownloads.uhackederror.workers.dev/).
- `track.js`: one visitor ping per session, sent to the front-door Worker (`/__v`), which forwards it to the
  owner's private ntfy topic. Never put ntfy topic names, tokens or keys in this public repo.

## Rules
- Original names and art only: no real OS/brand names, logos, wallpapers, icons, sounds or proprietary fonts on screen.
- Performance: animate only transform and opacity; no infinite animations; respect `html.perf-lite`,
  `body.no-motion` and `prefers-reduced-motion`.
- Code Pad preview iframe stays `sandbox="allow-scripts"` only. Text from URLs/share links goes in as text, never HTML.

## ErrorDownloads (separate repo: errorcr69/errordownloads)
- `server.py` (stdlib server, yt-dlp + ffmpeg) runs on an old Android phone in Termux (`phone/run.sh`), reached
  through a Cloudflare quick tunnel. The phone publishes its tunnel URL (+ its Worker key, RSA-encrypted to the
  Worker) to the `tunnel` branch, file `tunnel.txt`. `run.sh` runs `git pull` on every start, so pushes to `main`
  reach the phone at its next restart.
- Cloudflare Worker `errordownloads` (account uhackederror) is the fixed front door. Its code (with its private
  key and the private alert topic) lives only in Cloudflare: edit it in the dashboard, never commit it.
- Security: yt-dlp traffic goes through a built-in egress proxy that blocks LAN/private addresses; the server only
  trusts X-ED-Client and /api/visit with the Worker's X-ED-Key.
