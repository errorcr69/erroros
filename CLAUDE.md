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
- Store (`store.js`): 22 original apps/games, each lazy-loaded from `games/<id>.js` (kit API in store.js). Dec 2026
  added hollow (first-person survival horror), turbo, starsiege, bricks, leap, bastion, sudoku, fiveletters, cueclub,
  beatpad. Real commercial games (e.g. the owner asked for a famous horror series) are never added: original
  games in the same genre instead. Test one with a Playwright script that calls `ErrorOSStore.install(id)` then
  `ErrorOSStore.openApp(id)` on `index.html?era=2021` (desktop) and `?era=s2026` (phone).
- Wallpapers (`walls.js`): Ink collection (`walls/ink-*.webp`, monochrome ink-anime art made with ImagineArt and
  Nano Banana, checked watermark-free) is the default for 2015, 2021, 2027 and m2020; icon labels turn dark on it.
  ImagineArt free plan: 25 credits per image, clean files, 100 credits given (all used Dec 2026).
- Setup Studio (`setup.js`, `setup.css`; `setup-panel.css` and `setup-bloom.js` load on demand): island/side taskbar,
  widgets (music, day clock, battery, ping), looks, share link (`#setup=`, strictly validated), live Bloom Harbor wallpaper.
- Aurora sign-in (`aurora.js`/`aurora.css`, lazy-loaded by desk-wow.js): animated lock/sign-in for 2015, 2021, 2027.
  Settings > Sign-in: Aurora or Classic (`deskera.signinStyle`), optional password stored only as SHA-256
  (`deskera.signinPass`). `?aurora=1` opens it on demand.
- Glass effects (`glassfx.js`, `glassfx.css`, `glassfx-phone.css`, reusing liquidglass.js lensing): per-era level
  Off / Blur / Liquid glass / Prism (`deskera.glass.<era>`, html class glass-off|blur|liquid, Prism = glass-liquid +
  glass-prism, glass-lens when lensing). Every era registers `{def, lens, native, press, deep, apple}`; defaults keep
  each era's own look, except: all eight glass eras (iPhone-style i2007 i2013 i2017 i2025 i2027, Mac-style m1988 m2001
  m2020) default to Prism (owner's ask, Dec 2026: the Prism edge on every glass surface); saved choices win. Chosen in
  Settings, phone Settings rows and Setup Studio (share key `g` = 0..3, any other value dropped). perf-lite removes all
  backdrop-filter. The Aurora card is liquid glass. Graphics Auto on a slow device (app.js GFX) does NOT set perf-lite
  while the era is on Prism: it sets `html.gfx-lean` instead (no pointer light / sparks / tilt, no materialize ramps or
  swell motion, the lens itself stays); Smooth picked by hand still sets perf-lite. Surfaces that used to be frost only
  carry the lens too (glassfx.js CFG `frosted`: joins only when the surface really has a frost; `panel`: a text bar that
  keeps its frost inside the Prism filter, liquidglass.js `data-lgfr`). Only on-screen glass draws: liquidglass.js
  watches every lensed surface with an IntersectionObserver (48 px margin) and sets `--lg-f: none` while it is off-screen
  or clipped away. The i2025/i2027 artwork icon tiles (icons/appicons.css) drop their hidden frost on Prism.
  Pop-over sheets (glassfx.js `SHEETS`: alert cards, CC long-press card, App Library category card + folder tiles) and
  toasts (i2025/i2027 `#phonestage .toast`, m2020 `body > .toast`, as panels) are Prism glass that keeps its fill and its
  frost inside the filter (liquidglass.css Prism background strip excludes them). m1988/m2001 `#menubar` is a panel on
  Prism (light fill kept: >= 9:1 like the old Liquid bar). i2017 card labels: glassfx.js cards() only trusts an inkOf
  reading with `n > 0` (no points = picture loading / card moving: retry, max 8x 350 ms); wallLum() calls back every waiter.
  The lens (liquidglass.js mapURL/filterFor) is physically based: squircle bezel, Snell refraction (n 1.5) as an SVG
  displacement map, per-channel dispersion, specular rim map, saturation lift; maps cached per size (half-res when big).
  Lensing needs Chromium and is off under perf-lite, prefers-reduced-transparency and prefers-contrast: more (frosted fallback).
  "More liquid" (Dec 2026, owner's ask) for the five iPhone-style eras only (apply `{deep: true}` / glassfx CFG `deep`):
  PROF_L lens (round droplet rim, 2.4x thicker slab, 20-44 px bezel, shift kept monotonic with slope <= .72 so the rim
  never folds, dispersion .865/.93/1, light 1-2 px frost on those surfaces so the bend stays sharp; an extra in-filter
  rim boost was tried and dropped: reusing the lens output costs +50-80% per frame) and liquid motion in liquidglass.js
  `swell`: jelly squash at the finger + WOBBLE spring release, drag lean, ripple (`.lg-rip`), goo merge with a neighbour
  (`svg.lg-goo`, filter `#lg-goo`), tab-bar droplet (`.lg-goob`), mouse hover lean (never cancels a running spring: it
  eases in after it, `leanIn`). Gate: `liquidOK()` (glass-liquid, not perf-lite / reduced motion / reduced
  transparency / saveData). Desktop lens maps stay byte-identical. `--lg-f` inherits: rim-only glass (`.gl-rim`) resets
  it, or it would run its lensed parent's filter (rainbow bands in the i2013 Control Centre). Headless screenshots:
  clipped shots at 2x drop the big CC frost (artifact); shoot full page and crop.
  A frosted parent is a backdrop root (a lens inside it sees only the parent's tint): i2025/i2027 Control Centre keeps
  its frost on a sibling layer (`.lg-ccbg`) instead. Text-carrying glass there uses `--lg-tint` (a very dark tint of
  the wallpaper's own hue, set by liquidglass.js) so it stays AA on any wallpaper; check light gallery walls too.
  Prism (Dec 2026, owner's ask "the prism one", retuned three times to the owner's "Prism Warp" reel): clear middle (no
  blur, tint or background on small glass/bars/cards), thick folding rim only. PROF_P is the same edge as ErrorDownloads' Prism (both sites look
  alike, ported Dec 2026): inward shift S(x) = 1.75 ramp(.92 - x) band widths (x = 0 at the edge, 1 at the flat middle;
  ramp = a straight line rounded over +-.08 round the fold line), largest 1.61 at the rim, nothing moves past x = 1. The
  outer 92% of the band is a 1.33x mirror of what lies just inside the fold line: a letter crossing an edge comes back
  as ONE mirrored copy with its strokes kept (d -> b), no caustic smear. Pull (mapURL `P.co`, Prism map only): straight
  in on the sides, turned 30% towards the core on top/bottom (ED's BS/BT), so no wedges at the side rims. Band PBAND 22%
  of the short side (16% on bars > 5x long), at most 46k px. 5 colour bands (R, Y, G, C, B) refracted at 1.045 .. .955
  (PSPREAD -.09, red most; thin warm/cool fringe only at folds), .6 px blur only inside the band (map B = band mask); no saturation lift. Check with the reel-like
  scene (big white words on black + a rainbow beam, 160 px tile) in the reel's three poses (letter in the middle, crossing
  the bottom edge, under the left edge) before retuning. Big text panels (`data-lgp`, menus) keep their frost INSIDE the
  filter (`--gl-blur` -> key `f<n>`) and fold only a 7 px rim of that frost (a window's traffic light next to a menu must
  not smear). Squircle corners via `data-lgq="1"` (key `q`, + CSS corner-shape). Rim = one ~1px neutral hairline
  (.lg-spec::before), faint shadow, no rainbow. Readable labels on clear glass, never a panel-wide tint: text on glass
  cards (i2025/i2027 notifications, widgets, search pill, CC modules: liquidglass.js `ink()`; the older phones' `.p-notif`
  cards: glassfx.js `cards()`, both via `ErrorOSGlass.inkOf`) gets a halo tight round each glyph (text-shadow of 1-5 px,
  no wide blur: a 12 px layer merged into a card-wide dark wash), its density = `--lg-ink` / `--gl-ink` (the alpha a scrim
  would need for 5.6:1 over the brightest, for dark labels darkest, sampled wallpaper cell; 0 over a dark quiet one).
  White labels over a clearly light wallpaper turn dark (`lg-flip`, when dark ones need <= .16); the older phones' cards
  pick white or near-black labels per card (`gl-lab`, `gl-ink-l`). `under()` reads inside the phone screen only with
  `o.root` (the screen is itself marked data-lg) and reads picture backgrounds of non-wallpaper layers (the shade) with
  `o.img`. Small glass keeps the halo text-shadow (inverted currentColor in glassfx.css) or a tight per-item scrim (m2020
  menubar, 2027 tray clock); the l2026k tray is halo only (white glyphs + dark halo on Prism). Check light walls too (`deskera.wall.<era> =
  {id:'solid-e9ecef'}`). Filter keys end in "P"/"Pf<n>"/"Pq". Usable in every era (2027 swaps its own x27lg lens for it),
  perf-lite wins. i2027 lock screen on Prism: one draggable 150 px squircle tile over the clock (`.lg-ptile`,
  liquidglass.js `tileSync()`: position absolute !important (the shared `.lg` rule makes glass relative), rests to the
  right of the clock with its left band over the last digit (the reel's "letter at the left edge" pose; centred on the digits'
  baseline, never over the date line, kept on screen; the digits are taller than the tile's clear middle, so resting ON
  them folds their tops into blobs; re-placed until dragged), dragged
  between the status bar (.p-status bottom + 4) and the bottom row, aria-hidden, not focusable, stops its own pointer
  events so the unlock gesture is untouched, never moves by itself, only when the lens runs). Reduce transparency /
  Increase contrast on Prism only (html.glass-prism): i2025/i2027 cards and the search pill keep a deep wallpaper-hue
  tint, a collapsed group's first card stays in front; Liquid/Blur/Off keep exactly HEAD's fallback. Liquid/desktop maps
  stay byte-identical (check filterFor against the last commit after lens changes).
  Glass concept (`apple: true` in CFG, `data-lga`, html `glass-apple`; iPhone-style + Mac-style eras): size->thickness
  (`data-lgsz`), materialize on appear, touch light + spill (`.lg-glow`), menus/panels grow from the clicked trigger,
  light/dark flip from sampled content (gx-on-light|dark by contrast, not a fixed cut; gx-over-text), Clear variant over media (`.gx-clear`, dim
  layer), tint only primary actions (`.gx-primary`), no glass on glass, m2020 floating sidebar/toolbar capsules
  (`span.gx-grp`) + scroll-edge mask. Where the lens can't run (non-Chromium, Reduce transparency, Increase contrast:
  lens off) those surfaces become rim-only glass (k 0) so the concept stays; contrast-more adds solid outlines.
  The touch light (`.lg-lit` > `.lg-glow`) sits UNDER the glass's content (z-index -1, host gets `.lg-lighting` =
  isolation while lit; weaker on glass with light text) so labels keep their contrast. Materialize ramps a private copy
  of the filter from the first frame (lens() retargets it instead of cutting it); closing glass menus dematerialize as an
  inert ghost. m2020's clear menu bar (`gx-bar`): left menus and right status items each pick white/black text and the
  lightest scrim that keeps 5.5:1 at the brightest/darkest sampled wallpaper cell (48x30 grid); check with a wallpaper
  sweep after changes. The glassfx MutationObserver only wakes for added nodes matching the era's glass selectors (no
  idle scans from clock ticks).
- `dl/`: redirect to ErrorDownloads (https://errordownloads.uhackederror.workers.dev/).
- `track.js`: one visitor ping per session, sent to the front-door Worker (`/__v`), which forwards it to the
  owner's private ntfy topic. Never put ntfy topic names, tokens or keys in this public repo.

## Rules
- Original names and art only: no real OS/brand names, logos, wallpapers, icons, sounds or proprietary fonts on screen.
- Performance: animate only transform and opacity; no infinite animations; respect `html.perf-lite`,
  `body.no-motion` and `prefers-reduced-motion`.
- AI-made images (wallpapers etc.): always inspect every generated image for watermarks, logos, signatures or
  stray text before using it. Never edit out a generator's watermark (it breaks that service's terms): use or
  regenerate with a generator that gives clean files instead (e.g. Nano Banana via Composio). Owner's standing ask.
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

## History and current state (handoff from the first Claude session, Dec 2026)
- Built: all 27 eras with original art, intro/opening animations, window animations, Windows-style
  behaviour (edge resize, Alt+F4, Alt+Space system menu, Win+X, shut-down dialogs), Linux/phone eras, the
  v86 "ErrorOS PC" page with KolibriOS, FreeDOS, Tiny Core Linux and ReactOS, the install guide and the iDroid
  guide (iDroid is a separate open-source Android app that runs real iOS; ErrorOS only links to it).
- Declined on purpose (legal): shipping real Windows/macOS/iOS/Android copies under other names. Offer the
  open-source routes (ReactOS etc.) and original look-alikes instead.
- ErrorDownloads moved from Render (suspended) to the owner's old Android phone: Termux + Termux:Boot,
  `~/errordownloads/phone/run.sh`, settings in `~/.errordownloads.env` (GH_TOKEN = fine-grained token with
  Contents read/write on errordownloads only; it expires, so remake it and run `bash s` on the phone).
  Speed tuning via env in run.sh: WORK_SLOTS=3 STREAM_SLOTS=3 LONG_MINUTES=10 FRAGMENTS=8.
- Security review done (SSRF to home LAN, Worker auth, download size/time limits, slow clients, public
  alert topics) and fixed. Owner should keep 2FA on GitHub, Cloudflare and Google.
- Owner's alerts: ntfy app, one private topic (not written here). Visitor pings and "server online" go there.

## Open to-dos / ideas
- Owner may isolate the server phone on a spare router (spare router WAN -> main router LAN, phone on spare Wi-Fi).
- A stable own domain would need a paid domain + Cloudflare named tunnel (run.sh already supports
  CF_TUNNEL_TOKEN/PUBLIC_URL; the Worker's OK regex then needs that host too).
- Search Console / Bing: submit erroros.pages.dev when asked.
- Other AIs: `ANTIGRAVITY.md` is the briefing for Antigravity (the owner's laptop agent). The AIs talk through the
  `bridge` branch of this repo (messages/ + STATUS.md, public: no secrets); the cloud session checks it ~5x a day.
- Talk to the owner simply, step by step, with exact commands; they use a phone a lot. Never ask them to paste
  tokens or keys into chat.
